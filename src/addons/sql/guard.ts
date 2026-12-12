/**
 * Garde-fou des requêtes de `sonic-sql`, en fonctions pures.
 *
 * La requête est écrite par l'agent (ou réglée par un visiteur via un DataProvider) : elle ne doit lire que les
 * tables déclarées par le composant. On l'analyse sans l'exécuter : une seule instruction de lecture, pas de
 * commande qui touche au moteur (ATTACH, COPY, INSTALL, SET…), pas de fonction qui lit un fichier ou une URL,
 * pas de chaîne qui ressemble à une adresse. Les paramètres `$nom` sont remplacés par des littéraux échappés.
 */

export type Token = { kind: "word" | "string" | "quoted" | "param" | "symbol" | "number"; text: string; start: number; end: number };

/** Mots qui ouvrent une requête de lecture. */
const STARTERS = new Set(["select", "with", "from", "values", "pivot", "unpivot", "summarize", "describe", "show", "table"]);

/** Mots refusés partout (hors chaînes et identifiants entre guillemets). */
const FORBIDDEN = new Set([
  "attach", "detach", "copy", "install", "load", "export", "import", "pragma", "set", "reset", "call", "checkpoint",
  "create", "drop", "alter", "insert", "update", "delete", "truncate", "vacuum", "use", "begin", "commit", "rollback",
  "prepare", "execute", "deallocate", "secret", "macro", "update_extensions", "force",
]);

/** Fonctions qui lisent un fichier, une URL ou l'environnement. */
const FORBIDDEN_FN = /^(read_\w+|\w+_scan|parquet_\w+|glob|sniff_csv|getenv|query_table|query|duckdb_secrets|duckdb_settings|duckdb_extensions|load_extension|current_setting|which_secret|iceberg_\w+|delta_\w+|postgres_\w+|mysql_\w+|sqlite_\w+)$/i;

/** Longueur maximale d'une requête (caractères). */
export const MAX_SQL_CHARS = 20_000;

/** Découpe en jetons (commentaires retirés). `null` si une chaîne ou un commentaire n'est pas fermé. */
export function tokenize(sql: string): Token[] | null {
  const out: Token[] = [];
  let i = 0;
  const n = sql.length;
  while (i < n) {
    const c = sql[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === "-" && sql[i + 1] === "-") {
      while (i < n && sql[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && sql[i + 1] === "*") {
      const end = sql.indexOf("*/", i + 2);
      if (end < 0) return null;
      i = end + 2;
      continue;
    }
    if (c === "'" || c === "\"") {
      const start = i;
      let text = "";
      i++;
      let closed = false;
      while (i < n) {
        if (sql[i] === c) {
          if (sql[i + 1] === c) { text += c; i += 2; continue; }
          closed = true;
          i++;
          break;
        }
        text += sql[i++];
      }
      if (!closed) return null;
      out.push({ kind: c === "'" ? "string" : "quoted", text, start, end: i });
      continue;
    }
    if (c === "$" && /[A-Za-z_]/.test(sql[i + 1] ?? "")) {
      const start = i;
      i++;
      while (i < n && /\w/.test(sql[i])) i++;
      out.push({ kind: "param", text: sql.slice(start + 1, i), start, end: i });
      continue;
    }
    if (c === "$" && sql[i + 1] === "$") return null; // chaînes dollar : refusées (rares, et difficiles à analyser)
    if (/[A-Za-z_]/.test(c)) {
      const start = i;
      while (i < n && /[\w$]/.test(sql[i])) i++;
      out.push({ kind: "word", text: sql.slice(start, i), start, end: i });
      continue;
    }
    if (/\d/.test(c) || (c === "." && /\d/.test(sql[i + 1] ?? ""))) {
      const start = i;
      while (i < n && /[\d._eE]/.test(sql[i])) i++;
      out.push({ kind: "number", text: sql.slice(start, i), start, end: i });
      continue;
    }
    out.push({ kind: "symbol", text: c, start: i, end: i + 1 });
    i++;
  }
  return out;
}

export type CheckResult = { ok: true; tokens: Token[]; params: string[] } | { ok: false; error: string };

const URLISH = /^[a-z][a-z0-9+.-]*:\/\/|^(s3|gcs|gs|r2|az|azure|abfss|hf|http|https|file|md|motherduck):/i;

/** Vérifie qu'une requête est une seule lecture sans accès au disque, au réseau ni aux réglages du moteur. */
export function checkQuery(sql: string): CheckResult {
  if (typeof sql !== "string" || !sql.trim()) return { ok: false, error: "requête vide" };
  if (sql.length > MAX_SQL_CHARS) return { ok: false, error: `requête trop longue (${MAX_SQL_CHARS} caractères au plus)` };
  const tokens = tokenize(sql);
  if (!tokens) return { ok: false, error: "chaîne ou commentaire non fermé" };
  // Un seul `;`, et seulement à la fin.
  const semis = tokens.filter((t) => t.kind === "symbol" && t.text === ";");
  if (semis.length > 1 || (semis.length === 1 && tokens[tokens.length - 1] !== semis[0])) {
    return { ok: false, error: "une seule instruction par requête" };
  }
  const body = semis.length ? tokens.slice(0, -1) : tokens;
  const first = body.find((t) => !(t.kind === "symbol" && t.text === "("));
  if (!first || first.kind !== "word" || !STARTERS.has(first.text.toLowerCase())) {
    return { ok: false, error: "seules les lectures sont acceptées (SELECT, WITH, FROM, PIVOT, SUMMARIZE, DESCRIBE…)" };
  }
  const params = new Set<string>();
  for (let k = 0; k < body.length; k++) {
    const t = body[k];
    if (t.kind === "word") {
      const w = t.text.toLowerCase();
      // `set` reste permis comme nom de colonne (`t.set`) ou après `AS` ; refusé comme commande.
      const prev = body[k - 1];
      const asName = prev && ((prev.kind === "symbol" && prev.text === ".") || (prev.kind === "word" && prev.text.toLowerCase() === "as"));
      if (FORBIDDEN.has(w) && !asName) return { ok: false, error: `« ${t.text.toUpperCase()} » n'est pas permis : la requête ne fait que lire les tables déclarées` };
      const next = body[k + 1];
      if (next && next.kind === "symbol" && next.text === "(" && FORBIDDEN_FN.test(t.text)) {
        return { ok: false, error: `fonction « ${t.text} » non permise : les tables viennent de l'attribut tables` };
      }
    } else if (t.kind === "string") {
      if (URLISH.test(t.text.trim())) return { ok: false, error: "adresse ou chemin de fichier interdit dans la requête : déclarer la source dans tables" };
      if (/\.(csv|tsv|parquet|json|jsonl|ndjson|xlsx|db|duckdb|sqlite|arrow)(\W|$)/i.test(t.text) && isTablePosition(body, k)) {
        return { ok: false, error: "lecture d'un fichier interdite dans la requête : déclarer la source dans tables" };
      }
    } else if (t.kind === "param") {
      params.add(t.text);
    }
  }
  return { ok: true, tokens, params: [...params] };
}

/** Une chaîne placée là où l'on attend une table (`FROM 'x.csv'`, `JOIN 'x.csv'`). */
function isTablePosition(tokens: Token[], k: number): boolean {
  const prev = tokens[k - 1];
  return !!prev && prev.kind === "word" && ["from", "join", "table", "describe", "summarize", "pivot", "unpivot"].includes(prev.text.toLowerCase());
}

/** Littéral SQL d'une valeur de paramètre. */
export function sqlLiteral(v: unknown, depth = 0): string {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "NULL";
  if (typeof v === "bigint") return v.toString();
  if (Array.isArray(v)) {
    if (depth > 2) return "NULL";
    return `[${v.slice(0, 10_000).map((x) => sqlLiteral(x, depth + 1)).join(", ")}]`;
  }
  if (typeof v === "object") return sqlLiteral(JSON.stringify(v));
  return `'${String(v).replace(/'/g, "''").replace(/\u0000/g, "")}'`;
}

/**
 * Remplace les `$nom` par leur valeur échappée. Un paramètre absent vaut `NULL`.
 * Retourne aussi la liste des paramètres manquants (pour le signaler sans bloquer).
 */
export function bindParams(sql: string, tokens: Token[], values: Record<string, unknown>): { sql: string; missing: string[] } {
  let out = "";
  let at = 0;
  const missing = new Set<string>();
  for (const t of tokens) {
    if (t.kind !== "param") continue;
    out += sql.slice(at, t.start);
    const has = Object.prototype.hasOwnProperty.call(values, t.text);
    if (!has) missing.add(t.text);
    out += sqlLiteral(has ? values[t.text] : null);
    at = t.end;
  }
  out += sql.slice(at);
  return { sql: out, missing: [...missing] };
}

/** Nom de table accepté : lettres, chiffres, `_`, ne commence pas par un chiffre. */
export function isTableName(name: string): boolean {
  return /^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(name) && !FORBIDDEN.has(name.toLowerCase()) && !STARTERS.has(name.toLowerCase());
}
