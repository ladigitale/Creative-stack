/**
 * Moteur SQL de `sonic-sql` : DuckDB-wasm, version exacte servie par jsDelivr, dans un worker. Chargé au premier
 * usage (environ 7 Mo compressés), une instance par composant : chaque requête ne voit que ses propres tables, et
 * une requête trop longue arrête le worker sans toucher aux autres.
 *
 * Les tables sont chargées par le composant (lignes, CSV, Parquet) puis interrogées ; les résultats reviennent en
 * lignes JSON simples (entiers 64 bits en nombres, dates en texte ISO, décimaux en nombres).
 */
import type { TableFormat, TableInput } from "./inputs";

export const DUCKDB_VERSION = "1.32.0";
const BASE = `https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@${DUCKDB_VERSION}`;
export const DUCKDB_MODULE = `${BASE}/+esm`;
const DIST = `${BASE}/dist/`;

export type SqlColumn = { name: string; type: string };
export type SqlRows = { columns: SqlColumn[]; rows: Record<string, unknown>[]; count: number; truncated: boolean };

export type SqlEngine = {
  /** Charge (ou remplace) une table. */
  load(name: string, input: TableInput): Promise<{ rows: number; columns: SqlColumn[] }>;
  drop(name: string): Promise<void>;
  /** Exécute une lecture (déjà vérifiée) et rend au plus `maxRows` lignes. */
  query(sql: string, maxRows: number): Promise<SqlRows>;
  terminate(): Promise<void>;
};

export type SqlEngineFactory = (onStatus: (step: string) => void) => Promise<SqlEngine>;

/* ------------------------------------------------------------------ DuckDB (navigateur) */

type ArrowField = { name: string; type: unknown };
type ArrowTable = { numRows: number; schema: { fields: ArrowField[] }; toArray(): Array<{ toJSON(): Record<string, unknown> }> };
type Conn = {
  query(sql: string): Promise<ArrowTable>;
  insertJSONFromPath(path: string, opts: { name: string }): Promise<void>;
  close(): Promise<void>;
};
type AsyncDb = {
  instantiate(module: string): Promise<unknown>;
  connect(): Promise<Conn>;
  registerFileText(name: string, text: string): Promise<void>;
  registerFileBuffer(name: string, buf: Uint8Array): Promise<void>;
  dropFile(name: string): Promise<void>;
  terminate(): Promise<void>;
};
type DuckModule = {
  AsyncDuckDB: new (logger: unknown, worker: Worker) => AsyncDb;
  VoidLogger: new () => unknown;
  selectBundle(b: Record<string, { mainModule: string; mainWorker: string }>): Promise<{ mainModule: string; mainWorker: string }>;
};

let modulePromise: Promise<DuckModule> | null = null;

function loadModule(): Promise<DuckModule> {
  modulePromise ??= (import(/* @vite-ignore */ DUCKDB_MODULE) as Promise<DuckModule>).catch((e) => {
    modulePromise = null;
    throw new Error(`chargement du moteur SQL impossible (réseau ou CSP) : ${String((e as Error)?.message ?? e)}`);
  });
  return modulePromise;
}

const q = (name: string): string => `"${name.replace(/"/g, "\"\"")}"`;
const lit = (s: string): string => `'${s.replace(/'/g, "''")}'`;

/** Lecture d'un fichier enregistré selon son format. */
export function readExpr(file: string, format: TableFormat, csvSemicolon = false): string {
  switch (format) {
    case "parquet": return `read_parquet(${lit(file)})`;
    case "tsv": return `read_csv(${lit(file)}, delim = '\t', header = true)`;
    case "json": return `read_json_auto(${lit(file)})`;
    default: return csvSemicolon ? `read_csv_auto(${lit(file)}, delim = ';', decimal_separator = ',')` : `read_csv_auto(${lit(file)})`;
  }
}

/** CSV « à la française » : `;` entre les champs (la virgule sert alors de séparateur décimal). */
export function isSemicolonCsv(text: string): boolean {
  const line = text.replace(/^\uFEFF/, "").split(/\r?\n/, 1)[0] ?? "";
  const semi = (line.match(/;/g) ?? []).length;
  return semi > 0 && semi >= (line.match(/,/g) ?? []).length;
}

/** Types DuckDB rendus autrement que tels quels : décimaux en DOUBLE, le reste en texte. */
export function castFor(type: string): "DOUBLE" | "VARCHAR" | null {
  const t = type.toUpperCase();
  if (/^(DECIMAL|NUMERIC|HUGEINT|UHUGEINT|INT128|UINT128)/.test(t)) return "DOUBLE";
  if (/^(DATE|TIME|TIMESTAMP|INTERVAL|UUID|BLOB|BYTEA|BIT|ENUM|UNION|VARINT|BIGNUM)/.test(t)) return "VARCHAR";
  return null;
}

/** Requête finale : colonnes converties, lignes limitées (une de plus pour savoir s'il en reste). */
export function wrapQuery(sql: string, columns: SqlColumn[], maxRows: number): string {
  const inner = sql.trim().replace(/;\s*$/, "");
  const list = columns.length
    ? columns.map((c) => {
      const cast = castFor(c.type);
      return cast ? `CAST(__q.${q(c.name)} AS ${cast}) AS ${q(c.name)}` : `__q.${q(c.name)}`;
    }).join(", ")
    : "*";
  return `SELECT ${list} FROM (${inner}) AS __q LIMIT ${Math.max(0, Math.floor(maxRows)) + 1}`;
}

/** Valeur Arrow → JSON simple. */
export function plainValue(v: unknown, depth = 0): unknown {
  if (v === null || v === undefined) return null;
  if (typeof v === "bigint") {
    const n = Number(v);
    return Number.isSafeInteger(n) ? n : v.toString();
  }
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "object") return v;
  if (depth > 8) return null;
  if (v instanceof Date) return v.toISOString();
  if (ArrayBuffer.isView(v)) {
    if (v instanceof BigInt64Array || v instanceof BigUint64Array) return Array.from(v as unknown as bigint[], (x) => plainValue(x, depth + 1));
    if (v instanceof DataView) return null;
    return Array.from(v as unknown as ArrayLike<number>);
  }
  const o = v as { toJSON?: () => unknown; toArray?: () => unknown[] };
  if (typeof o.toArray === "function" && !Array.isArray(v)) return o.toArray().map((x) => plainValue(x, depth + 1));
  if (Array.isArray(v)) return v.map((x) => plainValue(x, depth + 1));
  if (typeof o.toJSON === "function") {
    const j = o.toJSON();
    if (j !== v) return plainValue(j, depth + 1);
  }
  const out: Record<string, unknown> = {};
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) out[k] = plainValue(x, depth + 1);
  return out;
}

export function tableRows(t: ArrowTable, maxRows: number): SqlRows {
  const columns = t.schema.fields.map((f) => ({ name: f.name, type: String(f.type) }));
  const all = t.toArray();
  const truncated = all.length > maxRows;
  const rows = all.slice(0, maxRows).map((r) => {
    const o = r.toJSON();
    const out: Record<string, unknown> = {};
    for (const c of columns) out[c.name] = plainValue(o[c.name]);
    return out;
  });
  return { columns, rows, count: rows.length, truncated };
}

let fileSeq = 0;

const duckFactory: SqlEngineFactory = async (onStatus) => {
  onStatus("moteur");
  const duck = await loadModule();
  const bundle = await duck.selectBundle({
    mvp: { mainModule: `${DIST}duckdb-mvp.wasm`, mainWorker: `${DIST}duckdb-browser-mvp.worker.js` },
    eh: { mainModule: `${DIST}duckdb-eh.wasm`, mainWorker: `${DIST}duckdb-browser-eh.worker.js` },
  });
  // Worker d'une autre origine : passer par un worker blob: qui importe le script épinglé.
  const workerUrl = URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(bundle.mainWorker)});`], { type: "text/javascript" }));
  const worker = new Worker(workerUrl);
  const db = new duck.AsyncDuckDB(new duck.VoidLogger(), worker);
  try {
    await db.instantiate(bundle.mainModule);
  } catch (e) {
    worker.terminate();
    URL.revokeObjectURL(workerUrl);
    throw e;
  }
  URL.revokeObjectURL(workerUrl);
  const conn = await db.connect();
  onStatus("");

  return {
    async load(name, input) {
      const file = `__src_${++fileSeq}`;
      await conn.query(`DROP TABLE IF EXISTS ${q(name)}`);
      if (input.kind === "rows") {
        // Lecteur JSON intégré (Arrow) : pas d'extension à télécharger.
        await db.registerFileText(`${file}.json`, JSON.stringify(input.rows, (_k, v) => (typeof v === "bigint" ? v.toString() : v)));
        try {
          if (input.rows.length) await conn.insertJSONFromPath(`${file}.json`, { name });
          else await conn.query(`CREATE TABLE ${q(name)} (vide INTEGER)`);
        } finally {
          await db.dropFile(`${file}.json`);
        }
      } else {
        const path = `${file}.${input.format}`;
        if (input.kind === "text") await db.registerFileText(path, input.text);
        else await db.registerFileBuffer(path, input.bytes);
        try {
          const semi = input.format === "csv" && isSemicolonCsv(input.kind === "text" ? input.text : new TextDecoder().decode(input.bytes.subarray(0, 4096)));
          await conn.query(`CREATE TABLE ${q(name)} AS SELECT * FROM ${readExpr(path, input.format, semi)}`);
        } finally {
          await db.dropFile(path);
        }
      }
      const info = await conn.query(`SELECT count(*) AS n FROM ${q(name)}`);
      const n = Number(plainValue(info.toArray()[0]?.toJSON().n) ?? 0);
      const desc = await conn.query(`DESCRIBE ${q(name)}`);
      const columns = desc.toArray().map((r) => {
        const o = r.toJSON();
        return { name: String(o.column_name), type: String(o.column_type) };
      });
      return { rows: n, columns };
    },
    async drop(name) {
      await conn.query(`DROP TABLE IF EXISTS ${q(name)}`);
    },
    async query(sql, maxRows) {
      const inner = sql.trim().replace(/;\s*$/, "");
      let columns: SqlColumn[] = [];
      try {
        // En sous-requête : marche aussi pour SUMMARIZE, DESCRIBE, PIVOT, SHOW.
        const d = await conn.query(`DESCRIBE SELECT * FROM (${inner}) AS __q`);
        columns = d.toArray().map((r) => {
          const o = r.toJSON();
          return { name: String(o.column_name), type: String(o.column_type) };
        });
      } catch {
        // Forme qui ne passe pas en sous-requête : telle quelle.
        return tableRows(await conn.query(inner), maxRows);
      }
      const res = tableRows(await conn.query(wrapQuery(inner, columns, maxRows)), maxRows);
      // Types d'origine (plus parlants que ceux d'Arrow après conversion).
      return { ...res, columns: res.columns.map((c, i) => ({ name: c.name, type: columns[i]?.type ?? c.type })) };
    },
    async terminate() {
      try {
        await conn.close();
      } catch { /* worker déjà arrêté */ }
      await db.terminate();
    },
  };
};

let factory: SqlEngineFactory = duckFactory;

/** Remplace le moteur (tests, autre implémentation fournie par l'application). */
export function setSqlEngineFactory(f: SqlEngineFactory | null): void {
  factory = f ?? duckFactory;
}

export function createSqlEngine(onStatus: (step: string) => void): Promise<SqlEngine> {
  return factory(onStatus);
}
