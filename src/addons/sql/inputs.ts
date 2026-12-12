/**
 * Sources des tables de `sonic-sql` : ce qu'un DataProvider ou une adresse apporte, ramené à une entrée que le
 * moteur sait charger (lignes, texte CSV / JSON, octets Parquet…). Fonctions pures, sauf `fetchBytes`.
 */
import { isTableName } from "./guard";

export type TableFormat = "csv" | "tsv" | "json" | "parquet";

export type TableInput =
  | { kind: "rows"; rows: Record<string, unknown>[] }
  | { kind: "text"; text: string; format: TableFormat }
  | { kind: "bytes"; bytes: Uint8Array; format: TableFormat };

/** Une table déclarée : d'où viennent ses données. */
export type TableSpec = { name: string; dp?: string; url?: string; format?: TableFormat; rows?: Record<string, unknown>[] };

/** Ce qu'il faut aller chercher pour une valeur de DataProvider (fichier ouvert, adresse). */
export type Fetchable = { url: string; format: TableFormat | null; name: string };

export const FORMATS: readonly TableFormat[] = ["csv", "tsv", "json", "parquet"];

/** Taille maximale d'une source téléchargée ou ouverte (octets). */
export const DEFAULT_MAX_BYTES = 50 * 1024 * 1024;
export const HARD_MAX_BYTES = 200 * 1024 * 1024;
/** Nombre maximal de lignes passées depuis un DataProvider. */
export const MAX_DP_ROWS = 200_000;
export const MAX_TABLES = 16;

/**
 * Lit l'attribut `tables` : `{"ventes": "cheminDp", "pop": {"url": "https://…", "format": "parquet"},
 * "notes": {"rows": [...]}}`. Les noms invalides sont signalés.
 */
export function parseTables(raw: unknown): { specs: TableSpec[]; errors: string[] } {
  const errors: string[] = [];
  let value = raw;
  if (typeof value === "string") {
    const s = value.trim();
    if (!s) return { specs: [], errors };
    try {
      value = JSON.parse(s);
    } catch {
      return { specs: [], errors: ["tables : JSON invalide ({\"nom\": \"cheminDataProvider\"})"] };
    }
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return { specs: [], errors: value == null ? errors : ["tables : objet attendu ({\"nom\": source})"] };
  const specs: TableSpec[] = [];
  for (const [name, src] of Object.entries(value as Record<string, unknown>)) {
    if (specs.length >= MAX_TABLES) {
      errors.push(`tables : ${MAX_TABLES} au plus`);
      break;
    }
    if (!isTableName(name)) {
      errors.push(`table « ${name} » : nom invalide (lettres, chiffres, _)`);
      continue;
    }
    if (typeof src === "string" && src.trim()) {
      specs.push({ name, dp: src.trim() });
      continue;
    }
    if (Array.isArray(src)) {
      specs.push({ name, rows: src.filter(isRow).slice(0, MAX_DP_ROWS) });
      continue;
    }
    if (src && typeof src === "object") {
      const o = src as Record<string, unknown>;
      const format = typeof o.format === "string" && (FORMATS as readonly string[]).includes(o.format.toLowerCase()) ? (o.format.toLowerCase() as TableFormat) : undefined;
      const dp = typeof o.dp === "string" ? o.dp.trim() : typeof o.from === "string" ? o.from.trim() : "";
      const url = typeof o.url === "string" ? o.url.trim() : "";
      if (dp) specs.push({ name, dp, format });
      else if (url) {
        if (!isHttpsUrl(url)) errors.push(`table « ${name} » : seules les adresses https sont acceptées`);
        else specs.push({ name, url, format });
      } else if (Array.isArray(o.rows)) specs.push({ name, rows: o.rows.filter(isRow).slice(0, MAX_DP_ROWS), format });
      else errors.push(`table « ${name} » : source attendue (chemin de DataProvider, {url}, {rows})`);
      continue;
    }
    errors.push(`table « ${name} » : source attendue (chemin de DataProvider, {url}, {rows})`);
  }
  return { specs, errors };
}

const isRow = (r: unknown): r is Record<string, unknown> => !!r && typeof r === "object" && !Array.isArray(r);

export function isHttpsUrl(u: string): boolean {
  try {
    const url = new URL(u);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** Format d'après un nom de fichier, un type MIME ou une adresse. */
export function formatOf(name = "", mime = ""): TableFormat | null {
  const m = mime.toLowerCase();
  if (m.includes("parquet")) return "parquet";
  if (m.includes("tab-separated")) return "tsv";
  if (m.includes("csv")) return "csv";
  if (m.includes("json")) return "json";
  const path = name.split(/[?#]/)[0].toLowerCase();
  const ext = /\.([a-z0-9]+)$/.exec(path)?.[1] ?? "";
  if (ext === "parquet" || ext === "pq") return "parquet";
  if (ext === "tsv" || ext === "tab") return "tsv";
  if (ext === "csv" || ext === "txt") return "csv";
  if (ext === "json" || ext === "jsonl" || ext === "ndjson" || ext === "geojson") return "json";
  return null;
}

/** Devine CSV / JSON d'après le début d'un texte. */
export function sniffText(text: string): TableFormat {
  const t = text.trimStart();
  if (t.startsWith("[") || t.startsWith("{")) return "json";
  const line = t.split(/\r?\n/, 1)[0] ?? "";
  return (line.match(/\t/g)?.length ?? 0) > (line.match(/,/g)?.length ?? 0) && (line.match(/\t/g)?.length ?? 0) > (line.match(/;/g)?.length ?? 0) ? "tsv" : "csv";
}

/**
 * Valeur d'un DataProvider → entrée de table, ou fichier à aller chercher.
 * Accepte : tableau de lignes ; `{rows | items | data}` ; état de `sonic-file-open` (`{name, text}`) ;
 * SonicMediaRef (`{url, name, mime}`, `blob:` ou https) ; texte CSV / JSON.
 */
export function inputOf(v: unknown, format?: TableFormat): { input: TableInput } | { fetch: Fetchable } | { error: string } | null {
  if (v == null || v === "") return null;
  if (Array.isArray(v)) return { input: { kind: "rows", rows: v.filter(isRow).slice(0, MAX_DP_ROWS) } };
  if (typeof v === "string") {
    if (!v.trim()) return null;
    const f = format ?? sniffText(v);
    if (f === "parquet") return { error: "un texte ne peut pas être lu comme Parquet" };
    return { input: { kind: "text", text: v, format: f } };
  }
  if (typeof v !== "object") return { error: "source illisible (lignes, texte CSV / JSON ou fichier attendus)" };
  const o = v as Record<string, unknown>;
  if (!Object.keys(o).length) return null; // DataProvider jamais écrit
  for (const k of ["rows", "items", "data"]) {
    if (Array.isArray(o[k])) return { input: { kind: "rows", rows: (o[k] as unknown[]).filter(isRow).slice(0, MAX_DP_ROWS) } };
  }
  const name = typeof o.name === "string" ? o.name : "";
  const mime = typeof o.mime === "string" ? o.mime : "";
  const fmt = format ?? formatOf(name, mime);
  if (typeof o.text === "string" && o.text.trim() && fmt !== "parquet") {
    return { input: { kind: "text", text: o.text, format: fmt ?? sniffText(o.text) } };
  }
  const url = typeof o.url === "string" ? o.url : typeof o.blobUrl === "string" ? o.blobUrl : "";
  if (url && (url.startsWith("blob:") || isHttpsUrl(url))) {
    return { fetch: { url, name, format: fmt ?? formatOf(url) } };
  }
  if (url) return { error: "adresse refusée : blob: ou https seulement" };
  if (o.name === null && o.text === null) return null; // `sonic-file-open` sans fichier
  return { error: "source illisible (lignes, texte CSV / JSON ou fichier attendus)" };
}

/** Télécharge une source (https ou `blob:`) en vérifiant sa taille. */
export async function fetchBytes(url: string, maxBytes: number, signal?: AbortSignal): Promise<{ bytes: Uint8Array; mime: string }> {
  const res = await fetch(url, { signal, credentials: "omit", redirect: "follow" });
  if (!res.ok) throw new Error(`source ${res.status} ${res.statusText || ""}`.trim());
  const declared = Number(res.headers.get("content-length") ?? NaN);
  if (Number.isFinite(declared) && declared > maxBytes) throw new Error(`source trop lourde (${Math.round(declared / 1e6)} Mo, ${Math.round(maxBytes / 1e6)} Mo au plus)`);
  const reader = res.body?.getReader();
  if (!reader) {
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.byteLength > maxBytes) throw new Error(`source trop lourde (${Math.round(maxBytes / 1e6)} Mo au plus)`);
    return { bytes: buf, mime: res.headers.get("content-type") ?? "" };
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error(`source trop lourde (${Math.round(maxBytes / 1e6)} Mo au plus)`);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) {
    bytes.set(c, at);
    at += c.byteLength;
  }
  return { bytes, mime: res.headers.get("content-type") ?? "" };
}
