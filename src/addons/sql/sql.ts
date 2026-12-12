import { LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp, plain } from "../../shared/audio/dp";
import { CounterTrigger } from "../../shared/media/control";
import { bindParams, checkQuery, isTableName } from "./guard";
import { createSqlEngine, DUCKDB_VERSION, type SqlColumn, type SqlEngine } from "./engine";
import { DEFAULT_MAX_BYTES, fetchBytes, formatOf, HARD_MAX_BYTES, inputOf, parseTables, sniffText, type TableFormat, type TableInput, type TableSpec } from "./inputs";

export type SqlResult = { rows: Record<string, unknown>[]; columns: SqlColumn[]; count: number; truncated: boolean; error: string | null };
/** `empty` : source pas encore disponible (fichier à ouvrir, DataProvider vide) ; la table n'existe pas encore. */
export type SqlTableInfo = { rows: number; columns: SqlColumn[]; error: string | null; empty?: boolean };

export type SqlState = {
  status: "idle" | "loading" | "running" | "ready" | "error";
  error: string | null;
  /** Étape en cours : `moteur`, `table <nom>`, `requête`. */
  step: string;
  /** Résultat de `query`. */
  rows: Record<string, unknown>[];
  columns: SqlColumn[];
  count: number;
  /** Il restait des lignes au-delà de `max-rows`. */
  truncated: boolean;
  /** Résultats de `queries`, par nom. */
  results: Record<string, SqlResult>;
  /** Tables chargées : lignes, colonnes, erreur de chargement. */
  tables: Record<string, SqlTableInfo>;
  /** Paramètres `$nom` employés mais absents de `params` (remplacés par NULL). */
  missing: string[];
  ms: number;
  runs: number;
  engine: string;
};

const IDLE: SqlState = {
  status: "idle", error: null, step: "", rows: [], columns: [], count: 0, truncated: false, results: {}, tables: {}, missing: [], ms: 0, runs: 0,
  engine: `duckdb-wasm@${DUCKDB_VERSION}`,
};
export const MAX_ROWS_LIMIT = 50_000;
export const MAX_QUERIES = 12;

/** `queries` : `{"nom": "SELECT …"}` (12 au plus, noms valides). */
export function parseQueries(raw: unknown): { list: [string, string][]; errors: string[] } {
  let v = raw;
  if (typeof v === "string") {
    if (!v.trim()) return { list: [], errors: [] };
    try {
      v = JSON.parse(v);
    } catch {
      return { list: [], errors: ["queries : JSON invalide ({\"nom\": \"SELECT …\"})"] };
    }
  }
  if (!v || typeof v !== "object" || Array.isArray(v)) return { list: [], errors: v == null ? [] : ["queries : objet attendu ({\"nom\": \"SELECT …\"})"] };
  const list: [string, string][] = [];
  const errors: string[] = [];
  for (const [k, sql] of Object.entries(v as Record<string, unknown>)) {
    if (list.length >= MAX_QUERIES) { errors.push(`queries : ${MAX_QUERIES} au plus`); break; }
    if (!isTableName(k)) { errors.push(`queries : nom « ${k} » invalide`); continue; }
    if (typeof sql !== "string" || !sql.trim()) { errors.push(`queries : « ${k} » sans requête`); continue; }
    list.push([k, sql]);
  }
  return { list, errors };
}

class Timeout extends Error {}

/**
 * Requêtes SQL (DuckDB, dans le navigateur) sur des tables déclarées : lignes d'un DataProvider, fichier ouvert
 * (CSV, TSV, JSON, Parquet), adresse https. `query` (un résultat : `rows`, `columns`) et / ou `queries`
 * (`{nom: sql}` → `results.nom`). Paramètres `$nom` pris dans le DataProvider `params` (valeurs échappées).
 * Tout changement d'une table, d'une requête ou d'un paramètre relance les requêtes (sauf `manual` : seulement
 * sur `control` `{n}` en hausse). Seules les lectures sont acceptées ; la requête ne lit ni fichier ni adresse.
 */
@customElement("sonic-sql")
export class SonicSql extends LitElement {
  /** `{"nom": "cheminDataProvider" | {"url": "https://…", "format": "parquet"} | {"rows": [...]}}`. */
  @property({ type: String }) tables = "";
  @property({ type: String }) query = "";
  /** DataProvider d'une requête saisie (texte, ou `{query}` / `{sql}`) : remplace `query` quand elle n'est pas vide. */
  @property({ type: String, attribute: "query-from" }) queryFrom = "";
  /** `{"nom": "SELECT …"}` : plusieurs résultats nommés. */
  @property({ type: String }) queries = "";
  /** DataProvider des valeurs des paramètres `$nom`. */
  @property({ type: String }) params = "";
  /** DataProvider de pilotage : `{ n }` (la hausse de `n` relance). */
  @property({ type: String }) control = "";
  /** Ne relance que sur `control`. */
  @property({ type: Boolean }) manual = false;
  @property({ type: Number, attribute: "max-rows" }) maxRows = 1000;
  /** Taille maximale d'un fichier ou d'une adresse (octets). */
  @property({ type: Number, attribute: "max-bytes" }) maxBytes = DEFAULT_MAX_BYTES;
  /** Durée maximale d'une passe (chargements et requêtes), en ms. */
  @property({ type: Number, attribute: "timeout-ms" }) timeoutMs = 20_000;
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";

  stateValue: SqlState = { ...IDLE };
  private engine: SqlEngine | null = null;
  private enginePromise: Promise<SqlEngine> | null = null;
  private specs: TableSpec[] = [];
  private specErrors: string[] = [];
  /** Dernière valeur vue par table (DataProvider) ; `undefined` = pas encore lue. */
  private values = new Map<string, unknown>();
  /** Tables à (re)charger. */
  private dirty = new Set<string>();
  /** Tables présentes dans le moteur. */
  private loaded = new Set<string>();
  private paramValues: Record<string, unknown> = {};
  private unsubs: Array<() => void> = [];
  private ctrlUnsub: (() => void) | null = null;
  private queryUnsub: (() => void) | null = null;
  /** Dernière requête lue dans `query-from`. */
  private liveQuery = "";
  private trigger = new CounterTrigger();
  private busy = false;
  private again = false;
  private pending: ReturnType<typeof setTimeout> | null = null;
  private gone = false;
  private runs = 0;
  private abort: AbortController | null = null;
  private tableInfo: Record<string, SqlTableInfo> = {};

  createRenderRoot(): HTMLElement | ShadowRoot { return this; }

  connectedCallback(): void {
    super.connectedCallback();
    this.style.display = "none";
    this.gone = false;
  }

  disconnectedCallback(): void {
    this.gone = true;
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    this.ctrlUnsub?.();
    this.ctrlUnsub = null;
    this.queryUnsub?.();
    this.queryUnsub = null;
    if (this.pending) clearTimeout(this.pending);
    this.pending = null;
    this.abort?.abort();
    this.dropEngine();
    super.disconnectedCallback();
  }

  protected updated(c: Map<string | number | symbol, unknown>): void {
    if (c.has("tables") || c.has("params")) this.listenSources();
    if (c.has("control")) this.listenControl();
    if (c.has("queryFrom")) this.listenQuery();
    if (["query", "queries", "maxRows", "manual"].some((k) => c.has(k))) this.schedule();
    if (c.has("maxBytes")) {
      for (const s of this.specs) if (s.url) this.dirty.add(s.name);
      this.schedule();
    }
  }

  private listenSources(): void {
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    const { specs, errors } = parseTables(this.tables);
    // Tables retirées : à supprimer du moteur.
    const names = new Set(specs.map((s) => s.name));
    for (const n of this.loaded) if (!names.has(n)) this.dirty.add(n);
    this.specs = specs;
    this.specErrors = errors;
    this.values.clear();
    for (const s of specs) {
      this.dirty.add(s.name);
      if (!s.dp) continue;
      this.values.set(s.name, plain(get(s.dp)));
      this.unsubs.push(listenDp(s.dp, (v) => {
        const key = safeKey(v);
        if (key === safeKey(this.values.get(s.name))) return;
        this.values.set(s.name, v);
        this.dirty.add(s.name);
        this.schedule();
      }));
    }
    this.paramValues = {};
    if (this.params) {
      const read = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
      this.paramValues = read(plain(get(this.params)));
      this.unsubs.push(listenDp(this.params, (v) => {
        const next = read(v);
        if (safeKey(next) === safeKey(this.paramValues)) return;
        this.paramValues = next;
        this.schedule();
      }));
    }
    this.schedule();
  }

  private listenControl(): void {
    this.ctrlUnsub?.();
    this.ctrlUnsub = null;
    this.trigger.reset();
    if (!this.control) return;
    this.ctrlUnsub = listenDp(this.control, (v) => {
      if (this.trigger.feed(v)) this.schedule(true);
    });
  }

  private listenQuery(): void {
    this.queryUnsub?.();
    this.queryUnsub = null;
    this.liveQuery = "";
    if (!this.queryFrom) return;
    const read = (v: unknown): string => {
      const o = plain(v);
      if (typeof o === "string") return o;
      if (o && typeof o === "object") {
        const r = o as Record<string, unknown>;
        const q = typeof r.query === "string" ? r.query : r.sql;
        if (typeof q === "string") return q;
      }
      return "";
    };
    this.liveQuery = read(get(this.queryFrom));
    this.queryUnsub = listenDp(this.queryFrom, (v) => {
      const next = read(v);
      if (next === this.liveQuery) return;
      this.liveQuery = next;
      this.schedule();
    });
    this.schedule();
  }

  /** Relance après un court délai (changements groupés). `force` : même en mode `manual`. */
  schedule(force = false): void {
    if (this.gone || !this.isConnected) return;
    if (this.manual && !force) {
      this.publish({ tables: this.tableInfo });
      return;
    }
    if (this.busy) { this.again = true; return; }
    if (this.pending) clearTimeout(this.pending);
    this.pending = setTimeout(() => {
      this.pending = null;
      void this.run();
    }, 40);
  }

  /** Lance une passe tout de suite (chargements en attente puis requêtes). */
  async run(): Promise<void> {
    if (this.gone) return;
    if (this.busy) { this.again = true; return; }
    const queries = parseQueries(this.queries);
    const main = (this.liveQuery.trim() || this.query).trim();
    if (!main && !queries.list.length) {
      this.publish({ ...IDLE, error: this.specErrors[0] ?? queries.errors[0] ?? null, status: this.specErrors.length || queries.errors.length ? "error" : "idle", tables: this.tableInfo, runs: this.runs });
      return;
    }
    // Vérification avant tout téléchargement.
    const checks = new Map<string, ReturnType<typeof checkQuery>>();
    if (main) checks.set("", checkQuery(main));
    for (const [k, sql] of queries.list) checks.set(k, checkQuery(sql));
    this.busy = true;
    const t0 = performance.now();
    const abort = new AbortController();
    this.abort = abort;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const timeout = new Promise<never>((_, reject) => {
      const ms = Math.max(1000, Math.min(600_000, Number(this.timeoutMs) || 20_000));
      timer = setTimeout(() => reject(new Timeout(`passe trop longue (plus de ${Math.round(ms / 1000)} s)`)), ms);
    });
    try {
      await Promise.race([this.pass(main, queries.list, checks, abort.signal, t0, [...this.specErrors, ...queries.errors]), timeout]);
    } catch (e) {
      if (e instanceof Timeout) {
        abort.abort();
        this.dropEngine(); // seule façon d'arrêter une requête en cours
      }
      if (!this.gone) this.publish({ status: "error", step: "", error: String((e as Error)?.message ?? e), ms: Math.round(performance.now() - t0), tables: this.tableInfo });
    } finally {
      if (timer) clearTimeout(timer);
      this.busy = false;
      if (this.abort === abort) this.abort = null;
      if (this.again && !this.gone) {
        this.again = false;
        this.schedule(true);
      }
    }
  }

  private async pass(main: string, queries: [string, string][], checks: Map<string, ReturnType<typeof checkQuery>>, signal: AbortSignal, t0: number, warnings: string[]): Promise<void> {
    const engine = await this.ensureEngine();
    if (this.gone) return;
    // 1. Tables
    const maxBytes = Math.max(1024, Math.min(HARD_MAX_BYTES, Number(this.maxBytes) || DEFAULT_MAX_BYTES));
    const specByName = new Map(this.specs.map((s) => [s.name, s]));
    for (const name of [...this.dirty]) {
      if (signal.aborted || this.gone) return;
      const spec = specByName.get(name);
      if (!spec) {
        await engine.drop(name);
        this.loaded.delete(name);
        delete this.tableInfo[name];
        this.dirty.delete(name);
        continue;
      }
      this.publish({ status: "loading", step: `table ${name}`, error: null });
      try {
        const input = await this.inputFor(spec, maxBytes, signal);
        if (!input) {
          await engine.drop(name);
          this.loaded.delete(name);
          this.tableInfo[name] = { rows: 0, columns: [], error: null, empty: true };
        } else {
          const info = await engine.load(name, input);
          this.loaded.add(name);
          this.tableInfo[name] = { ...info, error: null };
        }
      } catch (e) {
        if (signal.aborted) throw e;
        this.tableInfo[name] = { rows: 0, columns: [], error: String((e as Error)?.message ?? e) };
        this.loaded.delete(name);
        try { await engine.drop(name); } catch { /* table absente */ }
      }
      this.dirty.delete(name);
    }
    // 2. Requêtes
    const maxRows = Math.max(1, Math.min(MAX_ROWS_LIMIT, Math.floor(Number(this.maxRows) || 1000)));
    const missing = new Set<string>();
    const exec = async (key: string, sql: string): Promise<SqlResult> => {
      const check = checks.get(key);
      if (!check || !check.ok) return { rows: [], columns: [], count: 0, truncated: false, error: check && !check.ok ? check.error : "requête vide" };
      const bound = bindParams(sql, check.tokens, this.paramValues);
      bound.missing.forEach((m) => missing.add(m));
      try {
        const r = await engine.query(bound.sql, maxRows);
        return { ...r, error: null };
      } catch (e) {
        return { rows: [], columns: [], count: 0, truncated: false, error: this.emptyTableError(cleanError(e)) };
      }
    };
    this.publish({ status: "running", step: "requête", error: null, tables: this.tableInfo });
    const results: Record<string, SqlResult> = {};
    for (const [k, sql] of queries) {
      if (signal.aborted || this.gone) return;
      results[k] = await exec(k, sql);
    }
    const first = main ? await exec("", main) : null;
    if (signal.aborted || this.gone) return;
    this.runs++;
    const tableErr = Object.entries(this.tableInfo).find(([, t]) => t.error);
    const error = first?.error ?? Object.entries(results).map(([k, r]) => (r.error ? `${k} : ${r.error}` : "")).find(Boolean)
      ?? (tableErr ? `table ${tableErr[0]} : ${tableErr[1].error}` : null) ?? warnings[0] ?? null;
    this.publish({
      status: error ? "error" : "ready",
      error,
      step: "",
      rows: first?.rows ?? [],
      columns: first?.columns ?? [],
      count: first?.count ?? 0,
      truncated: first?.truncated ?? false,
      results,
      tables: { ...this.tableInfo },
      missing: [...missing],
      ms: Math.round(performance.now() - t0),
      runs: this.runs,
    });
  }

  /** « Table with name x does not exist » sur une table déclarée encore vide ou qui n'a pas pu se charger : le dire simplement. */
  private emptyTableError(msg: string): string {
    const m = /Table with name ("?)(\w+)\1 does not exist/i.exec(msg);
    const t = m ? this.tableInfo[m[2]] : undefined;
    if (t?.empty) return `table ${m![2]} : pas encore de données (fichier à ouvrir ou DataProvider vide)`;
    if (t?.error) return `table ${m![2]} : chargement impossible (${t.error})`;
    return msg;
  }

  private async inputFor(spec: TableSpec, maxBytes: number, signal: AbortSignal): Promise<TableInput | null> {
    if (spec.rows) return { kind: "rows", rows: spec.rows };
    if (spec.url) return this.fetched(spec.url, spec.format ?? formatOf(spec.url), maxBytes, signal);
    const got = inputOf(this.values.get(spec.name), spec.format);
    if (!got) return null;
    if ("error" in got) throw new Error(got.error);
    if ("input" in got) return got.input;
    return this.fetched(got.fetch.url, got.fetch.format, maxBytes, signal);
  }

  private async fetched(url: string, format: TableFormat | null | undefined, maxBytes: number, signal: AbortSignal): Promise<TableInput> {
    const { bytes, mime } = await fetchBytes(url, maxBytes, signal);
    const f = format ?? formatOf("", mime);
    if (f === "parquet") return { kind: "bytes", bytes, format: "parquet" };
    const text = new TextDecoder().decode(bytes);
    return { kind: "text", text, format: f ?? sniffText(text) };
  }

  private ensureEngine(): Promise<SqlEngine> {
    if (this.engine) return Promise.resolve(this.engine);
    if (!this.enginePromise) {
      this.publish({ status: "loading", step: "moteur", error: null });
      // Nouveau moteur : toutes les tables sont à recharger.
      this.loaded.clear();
      for (const s of this.specs) this.dirty.add(s.name);
      this.enginePromise = createSqlEngine((step) => !this.gone && step && this.publish({ step })).then(
        (e) => {
          if (this.gone) { void e.terminate(); throw new Error("composant retiré"); }
          this.engine = e;
          return e;
        },
        (e) => {
          this.enginePromise = null;
          throw e;
        },
      );
    }
    return this.enginePromise;
  }

  private dropEngine(): void {
    const e = this.engine;
    this.engine = null;
    this.enginePromise = null;
    this.loaded.clear();
    for (const s of this.specs) this.dirty.add(s.name);
    if (e) void e.terminate().catch(() => undefined);
  }

  private publish(s: Partial<SqlState>): void {
    this.stateValue = { ...this.stateValue, ...s };
    if (this.outDataProvider) set(this.outDataProvider, this.stateValue);
    this.dispatchEvent(new CustomEvent("sql-state", { detail: this.stateValue, bubbles: true, composed: true }));
  }
}

function safeKey(v: unknown): string {
  try {
    return JSON.stringify(v) ?? "";
  } catch {
    return String(Math.random());
  }
}

/** Message d'erreur DuckDB sans la pile ni le décor. */
export function cleanError(e: unknown): string {
  const msg = String((e as Error)?.message ?? e);
  return msg.replace(/^Error:\s*/, "").split("\n").filter((l) => l.trim() && !/^\s*at /.test(l)).slice(0, 4).join("\n").slice(0, 600);
}
