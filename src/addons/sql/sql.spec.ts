import { afterEach, describe, expect, it } from "vitest";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import "./index";
import {
  bindParams, castFor, checkQuery, inputOf, isSemicolonCsv, readExpr, parseQueries, parseTables, plainValue, setSqlEngineFactory, sqlLiteral, wrapQuery,
  type SqlEngine, type TableInput,
} from "./index";
import type { SonicSql, SqlState } from "./sql";

describe("garde-fou", () => {
  const ok = (sql: string) => expect(checkQuery(sql).ok, sql).toBe(true);
  const ko = (sql: string, re?: RegExp) => {
    const r = checkQuery(sql);
    expect(r.ok, sql).toBe(false);
    if (re && !r.ok) expect(r.error).toMatch(re);
  };

  it("accepte les lectures", () => {
    ok("SELECT * FROM t");
    ok("select a, count(*) from t group by 1;");
    ok("WITH x AS (SELECT 1) SELECT * FROM x");
    ok("FROM t WHERE a > 2");
    ok("SUMMARIZE t");
    ok("DESCRIBE t");
    ok("PIVOT t ON annee USING sum(v)");
    ok("(SELECT 1)");
    ok("SELECT t.set, x AS load FROM t -- ATTACH dans un commentaire\n");
    ok("SELECT 'a;b' AS s, 'C:/dossier' AS chemin_texte");
    ok("SELECT * FROM t WHERE nom = 'fichier.csv'");
  });

  it("refuse le reste", () => {
    ko("", /vide/);
    ko("ATTACH 'x.db'", /lectures/);
    ko("SELECT 1; SELECT 2", /une seule/);
    ko("SELECT 1; ATTACH 'x'", /une seule/);
    ko("COPY t TO 'x.csv'", /lectures/);
    ko("SELECT * FROM read_csv('x.csv')", /read_csv/);
    ko("SELECT * FROM parquet_scan('x')", /parquet_scan/);
    ko("SELECT * FROM 'https://exemple.org/x.csv'", /adresse/);
    ko("SELECT * FROM 's3://b/x.parquet'", /adresse/);
    ko("SELECT * FROM 'donnees.parquet'", /fichier/);
    ko("SELECT * FROM t JOIN 'autre.csv' USING (id)", /fichier/);
    ko("WITH a AS (SELECT 1) INSERT INTO t SELECT * FROM a", /INSERT/);
    ko("SELECT getenv('HOME')", /getenv/);
    ko("SELECT * FROM t WHERE x = 'non fermé", /non fermé/);
    ko("SELECT $$ x $$");
    ko("SELECT 1 /* jamais fermé");
  });

  it("relève les paramètres", () => {
    const r = checkQuery("SELECT * FROM t WHERE a = $annee AND b IN $choix AND c = '$pas_un_param'");
    expect(r.ok && r.params).toEqual(["annee", "choix"]);
  });
});

describe("paramètres", () => {
  it("échappe les valeurs", () => {
    expect(sqlLiteral("l'été")).toBe("'l''été'");
    expect(sqlLiteral(3.5)).toBe("3.5");
    expect(sqlLiteral(Number.NaN)).toBe("NULL");
    expect(sqlLiteral(true)).toBe("TRUE");
    expect(sqlLiteral(null)).toBe("NULL");
    expect(sqlLiteral(["a", 2])).toBe("['a', 2]");
    expect(sqlLiteral({ a: 1 })).toBe("'{\"a\":1}'");
  });

  it("remplace hors des chaînes, absents en NULL", () => {
    const sql = "SELECT * FROM t WHERE a = $a AND n = '$a' AND b = $b";
    const r = checkQuery(sql);
    if (!r.ok) throw new Error(r.error);
    const b = bindParams(sql, r.tokens, { a: "x' OR 1=1 --" });
    expect(b.sql).toBe("SELECT * FROM t WHERE a = 'x'' OR 1=1 --' AND n = '$a' AND b = NULL");
    expect(b.missing).toEqual(["b"]);
    // La valeur injectée reste une chaîne : la requête liée est toujours une seule lecture.
    expect(checkQuery(b.sql).ok).toBe(true);
  });
});

describe("tables et sources", () => {
  it("lit l'attribut tables", () => {
    const { specs, errors } = parseTables(JSON.stringify({
      ventes: "ventes",
      pop: { url: "https://exemple.org/pop.parquet", format: "parquet" },
      note: { rows: [{ a: 1 }, 2, null] },
      fichier: { dp: "f", format: "tsv" },
      "1mauvais": "x",
      select: "x",
      http: { url: "http://exemple.org/x.csv" },
    }));
    expect(specs).toEqual([
      { name: "ventes", dp: "ventes" },
      { name: "pop", url: "https://exemple.org/pop.parquet", format: "parquet" },
      { name: "note", rows: [{ a: 1 }], format: undefined },
      { name: "fichier", dp: "f", format: "tsv" },
    ]);
    expect(errors.length).toBe(3);
    expect(parseTables("{pas du json").errors[0]).toMatch(/JSON/);
    expect(parseTables("").specs).toEqual([]);
  });

  it("reconnaît les valeurs de DataProvider", () => {
    expect(inputOf([{ a: 1 }, "x"])).toEqual({ input: { kind: "rows", rows: [{ a: 1 }] } });
    expect(inputOf({ items: [{ a: 1 }] })).toEqual({ input: { kind: "rows", rows: [{ a: 1 }] } });
    expect(inputOf("a,b\n1,2")).toEqual({ input: { kind: "text", text: "a,b\n1,2", format: "csv" } });
    expect(inputOf("a\tb\n1\t2")).toMatchObject({ input: { format: "tsv" } });
    expect(inputOf("[{\"a\":1}]")).toMatchObject({ input: { format: "json" } });
    expect(inputOf({ name: "x.csv", text: "a;b\n1;2" })).toMatchObject({ input: { kind: "text", format: "csv" } });
    expect(inputOf({ url: "blob:https://site/abc", name: "d.parquet" })).toEqual({ fetch: { url: "blob:https://site/abc", name: "d.parquet", format: "parquet" } });
    expect(inputOf({ url: "http://exemple.org/x.csv" })).toMatchObject({ error: expect.stringMatching(/https/) });
    expect(inputOf({ name: null, text: null, kind: null })).toBeNull();
    expect(inputOf(null)).toBeNull();
    expect(inputOf(42)).toMatchObject({ error: expect.any(String) });
  });

  it("lit l'attribut queries", () => {
    expect(parseQueries({ top: "SELECT 1", "x-y": "SELECT 2", vide: "" })).toEqual({ list: [["top", "SELECT 1"]], errors: [expect.any(String), expect.any(String)] });
  });
});

describe("résultats", () => {
  it("convertit décimaux et dates dans la requête finale", () => {
    expect(castFor("DECIMAL(10,2)")).toBe("DOUBLE");
    expect(castFor("HUGEINT")).toBe("DOUBLE");
    expect(castFor("TIMESTAMP WITH TIME ZONE")).toBe("VARCHAR");
    expect(castFor("DATE")).toBe("VARCHAR");
    expect(castFor("BIGINT")).toBeNull();
    expect(castFor("VARCHAR[]")).toBeNull();
    const sql = wrapQuery("SELECT * FROM t;", [{ name: "d", type: "DATE" }, { name: "n\"x", type: "BIGINT" }], 10);
    expect(sql).toBe("SELECT CAST(__q.\"d\" AS VARCHAR) AS \"d\", __q.\"n\"\"x\" FROM (SELECT * FROM t) AS __q LIMIT 11");
  });

  it("lit les CSV à point-virgule avec la virgule décimale", () => {
    expect(isSemicolonCsv("\uFEFFnom;note\nA;12,5")).toBe(true);
    expect(isSemicolonCsv("a,b\n1,2")).toBe(false);
    expect(readExpr("f.csv", "csv", true)).toBe("read_csv_auto('f.csv', delim = ';', decimal_separator = ',')");
    expect(readExpr("f'x.parquet", "parquet")).toBe("read_parquet('f''x.parquet')");
  });

  it("rend des valeurs JSON simples", () => {
    expect(plainValue(5n)).toBe(5);
    expect(plainValue(2n ** 60n)).toBe("1152921504606846976");
    expect(plainValue(new Date(Date.UTC(2024, 0, 2)))).toBe("2024-01-02T00:00:00.000Z");
    expect(plainValue(new Int32Array([1, 2]))).toEqual([1, 2]);
    expect(plainValue({ toArray: () => [1n, { toJSON: () => ({ a: 2n }) }] })).toEqual([1, { a: 2 }]);
    expect(plainValue(Number.POSITIVE_INFINITY)).toBeNull();
  });
});

/* ------------------------------------------------------------------ composant (moteur factice) */

type Call = { op: "load" | "drop" | "query"; name?: string; input?: TableInput; sql?: string };

function fakeEngine(calls: Call[], opts: { slow?: number; failLoad?: string } = {}): SqlEngine {
  const tables = new Map<string, Record<string, unknown>[]>();
  return {
    async load(name, input) {
      calls.push({ op: "load", name, input });
      if (name === opts.failLoad) throw new Error("Failed to fetch");
      const rows = input.kind === "rows" ? input.rows : [{ texte: input.kind === "text" ? input.text : "" }];
      tables.set(name, rows);
      return { rows: rows.length, columns: Object.keys(rows[0] ?? {}).map((k) => ({ name: k, type: "VARCHAR" })) };
    },
    async drop(name) {
      calls.push({ op: "drop", name });
      tables.delete(name);
    },
    async query(sql, maxRows) {
      calls.push({ op: "query", sql });
      if (opts.slow) await new Promise((r) => setTimeout(r, opts.slow));
      if (/boum/.test(sql)) throw new Error("Error: Binder Error: colonne inconnue\n    at x");
      const m = /FROM (\w+)/.exec(sql);
      if (m && !tables.has(m[1])) throw new Error(`Catalog Error: Table with name ${m[1]} does not exist!`);
      const rows = (m && tables.get(m[1])) || [];
      return { columns: [{ name: "a", type: "INTEGER" }], rows: rows.slice(0, maxRows), count: Math.min(rows.length, maxRows), truncated: rows.length > maxRows };
    },
    async terminate() { /* rien */ },
  };
}

const wait = (ms = 80) => new Promise((r) => setTimeout(r, ms));

async function mount(attrs: Record<string, string | boolean | number>, calls: Call[], opts?: { slow?: number; failLoad?: string }): Promise<SonicSql> {
  setSqlEngineFactory(async () => fakeEngine(calls, opts));
  const el = document.createElement("sonic-sql") as SonicSql;
  for (const [k, v] of Object.entries(attrs)) {
    if (v === true) el.setAttribute(k, "");
    else if (v !== false) el.setAttribute(k, String(v));
  }
  document.body.append(el);
  await el.updateComplete;
  await wait();
  return el;
}

describe("sonic-sql", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    setSqlEngineFactory(null);
  });

  it("charge les tables d'un DataProvider et publie le résultat", async () => {
    const calls: Call[] = [];
    set("sqlVentes", [{ a: 1 }, { a: 2 }, { a: 3 }]);
    const el = await mount({ tables: "{\"ventes\": \"sqlVentes\"}", query: "SELECT * FROM ventes", "max-rows": 2, "out-data-provider": "sqlOut1" }, calls);
    const s = el.stateValue;
    expect(s.status).toBe("ready");
    expect(s.rows).toEqual([{ a: 1 }, { a: 2 }]);
    expect(s.truncated).toBe(true);
    expect(s.tables.ventes).toMatchObject({ rows: 3, error: null });
    expect(calls.filter((c) => c.op === "load").length).toBe(1);

    // Les données changent : la table est rechargée, la requête relancée.
    set("sqlVentes", [{ a: 9 }]);
    await wait();
    expect(el.stateValue.rows).toEqual([{ a: 9 }]);
    expect(calls.filter((c) => c.op === "load").length).toBe(2);
    expect(el.stateValue.runs).toBe(2);
  });

  it("remplace les paramètres et relance quand ils changent", async () => {
    const calls: Call[] = [];
    set("sqlP", { annee: 2024 });
    const el = await mount({ tables: "{\"t\": {\"rows\": [{\"a\": 1}]}}", query: "SELECT * FROM t WHERE annee = $annee AND r = $region", params: "sqlP" }, calls);
    expect(calls.filter((c) => c.op === "query").at(-1)?.sql).toBe("SELECT * FROM t WHERE annee = 2024 AND r = NULL");
    expect(el.stateValue.missing).toEqual(["region"]);
    set("sqlP", { annee: 2025, region: "Bretagne" });
    await wait();
    expect(calls.filter((c) => c.op === "query").at(-1)?.sql).toBe("SELECT * FROM t WHERE annee = 2025 AND r = 'Bretagne'");
    expect(el.stateValue.missing).toEqual([]);
    // Pas de rechargement de table pour un paramètre.
    expect(calls.filter((c) => c.op === "load").length).toBe(1);
  });

  it("refuse une requête interdite sans toucher au moteur", async () => {
    const calls: Call[] = [];
    const el = await mount({ tables: "{\"t\": {\"rows\": [{\"a\": 1}]}}", query: "SELECT * FROM read_parquet('x')" }, calls);
    expect(el.stateValue.status).toBe("error");
    expect(el.stateValue.error).toMatch(/read_parquet/);
    expect(calls.some((c) => c.op === "query")).toBe(false);
  });

  it("rend les erreurs du moteur lisibles et plusieurs résultats nommés", async () => {
    const calls: Call[] = [];
    const el = await mount({ tables: "{\"t\": {\"rows\": [{\"a\": 1}]}}", queries: "{\"ok\": \"SELECT * FROM t\", \"ko\": \"SELECT boum FROM t\"}" }, calls);
    const s: SqlState = el.stateValue;
    expect(s.results.ok.rows).toEqual([{ a: 1 }]);
    expect(s.results.ko.error).toBe("Binder Error: colonne inconnue");
    expect(s.status).toBe("error");
    expect(s.error).toBe("ko : Binder Error: colonne inconnue");
  });

  it("lit la requête saisie dans query-from, sous le même garde", async () => {
    const calls: Call[] = [];
    set("sqlSaisie", { sql: "" });
    const el = await mount({ tables: "{\"t\": {\"rows\": [{\"a\": 1}]}}", query: "SELECT 1 FROM t", "query-from": "sqlSaisie.sql" }, calls);
    // Saisie vide : la requête de l'attribut.
    expect(calls.filter((c) => c.op === "query").at(-1)?.sql).toMatch(/SELECT 1 FROM t/);
    set("sqlSaisie", { sql: "SELECT a FROM t" });
    await wait();
    expect(calls.filter((c) => c.op === "query").at(-1)?.sql).toMatch(/SELECT a FROM t/);
    const before = calls.length;
    set("sqlSaisie", { sql: "DROP TABLE t" });
    await wait();
    expect(el.stateValue.status).toBe("error");
    expect(calls.length).toBe(before);
    set("sqlSaisie", { sql: { query: "x" } });
    set("sqlTexte", "SELECT a, a FROM t");
    el.setAttribute("query-from", "sqlTexte");
    await el.updateComplete;
    await wait();
    expect(calls.filter((c) => c.op === "query").at(-1)?.sql).toMatch(/SELECT a, a FROM t/);
  });

  it("une table encore vide attend sans mettre la passe en erreur", async () => {
    const calls: Call[] = [];
    const el = await mount({ tables: "{\"t\": {\"rows\": [{\"a\": 1}]}, \"f\": \"sqlFichierVide\"}", query: "SELECT * FROM t" }, calls);
    expect(el.stateValue.error).toBe(null);
    expect(el.stateValue.status).toBe("ready");
    expect(el.stateValue.tables.f).toMatchObject({ rows: 0, error: null, empty: true });
    expect(calls.some((c) => c.op === "load" && c.name === "f")).toBe(false);
  });

  it("une table qui n'a pas pu se charger est nommée dans l'erreur", async () => {
    const calls: Call[] = [];
    const el = await mount({ tables: "{\"co2\": {\"rows\": [{\"a\": 1}]}, \"f\": \"sqlFichierVide2\"}", query: "SELECT * FROM co2" }, calls, { failLoad: "co2" });
    expect(el.stateValue.status).toBe("error");
    expect(el.stateValue.error).toBe("table co2 : chargement impossible (Failed to fetch)");
    expect(el.stateValue.tables.co2.error).toMatch(/Failed to fetch/);
  });

  it("en mode manuel, n'exécute que sur control", async () => {
    const calls: Call[] = [];
    set("sqlCtl", { n: 0 });
    const el = await mount({ tables: "{\"t\": {\"rows\": [{\"a\": 1}]}}", query: "SELECT * FROM t", manual: true, control: "sqlCtl" }, calls);
    expect(calls.length).toBe(0);
    set("sqlCtl", { n: 1 });
    await wait();
    expect(el.stateValue.status).toBe("ready");
    expect(calls.filter((c) => c.op === "query").length).toBe(1);
  });

  it("arrête une passe trop longue", async () => {
    const calls: Call[] = [];
    const el = await mount({ tables: "{\"t\": {\"rows\": [{\"a\": 1}]}}", query: "SELECT * FROM t", "timeout-ms": 1000 }, calls, { slow: 1500 });
    await wait(1200);
    expect(el.stateValue.status).toBe("error");
    expect(el.stateValue.error).toMatch(/trop longue/);
    await wait(400);
  });

  it("lit un texte CSV publié par sonic-file-open", async () => {
    const calls: Call[] = [];
    set("sqlFichier", { name: "notes.csv", text: "nom;note\nA;12", kind: "text" });
    await mount({ tables: "{\"notes\": \"sqlFichier\"}", query: "SELECT * FROM notes" }, calls);
    expect(calls.find((c) => c.op === "load")?.input).toEqual({ kind: "text", text: "nom;note\nA;12", format: "csv" });
  });
});
