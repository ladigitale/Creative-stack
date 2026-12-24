import { afterEach, describe, expect, it } from "vitest";
import { dp, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import "./index";
import { Rng } from "../../shared/rng";
import type { SonicCluster } from "./cluster";
import { ClusterRun, encodeCluster, parseFields, place, prepareCluster, type ClusterOptions } from "./cluster-core";

const OPTS: ClusterOptions = { groups: 0, map: "umap", neighbors: 8, spread: 0.3, seed: 1 };

/** Trois nuages nets dans cinq dimensions. */
function blobs(n = 20): { id: string; v: number[]; kind: number; size: number }[] {
  const r = new Rng(3);
  return Array.from({ length: n * 3 }, (_, i) => ({ id: `r${i}`, kind: i % 3, size: (i % 3) * 100 + r.normal(), v: Array.from({ length: 5 }, (_, d) => (d === i % 3 ? 10 : 0) + r.normal()) }));
}
const solve = (rows: Record<string, unknown>[], o: Partial<ClusterOptions> = {}, fields = "v") => {
  const run = new ClusterRun(prepareCluster(rows, fields, "id"), { ...OPTS, ...o });
  while (!run.done) run.step();
  return run.result;
};
/** Part des lignes dont le plus proche voisin sur la carte est du même nuage. */
function kept(rows: { kind: number }[], pos: Float64Array): number {
  const p = place(pos);
  return p.filter((a, i) => {
    let best = -1, d = Infinity;
    p.forEach((b, j) => { const e = Math.hypot(a.x - b.x, a.y - b.y); if (j !== i && e < d) { d = e; best = j; } });
    return rows[best].kind === rows[i].kind;
  }).length / p.length;
}

describe("cluster-core", () => {
  it("retrouve seul trois groupes nets, et la carte garde les voisinages", () => {
    const rows = blobs();
    for (const map of ["umap", "pca"] as const) {
      const r = solve(rows, { map });
      expect(r.k).toBe(3);
      expect(r.quality!).toBeGreaterThan(0.5);
      for (let k = 0; k < 3; k++) expect(new Set(rows.flatMap((x, i) => (x.kind === k ? [r.group[i]] : []))).size).toBe(1);
      expect(kept(rows, r.pos)).toBe(1);
    }
  });

  it("grande table aux lignes alternées : les groupes sont vus", () => {
    const r = new Rng(4), rows = Array.from({ length: 1600 }, (_, i) => ({ v: Array.from({ length: 6 }, () => r.next() + (i % 4) * 2) }));
    expect(solve(rows, { map: "pca" }).k).toBe(4);
  });

  it("n'invente pas de groupes dans un nuage uni ; nombre imposé respecté", () => {
    const r = new Rng(5), rows = Array.from({ length: 80 }, (_, i) => ({ id: i, v: Array.from({ length: 12 }, () => r.normal()) }));
    expect(solve(rows).k).toBe(1);
    expect(solve(rows, { groups: 5 }).k).toBe(5);
  });

  it("signale la ligne à l'écart", () => {
    const rows = [...blobs(), { id: "x", kind: 9, size: 0, v: [30, 30, -30, 30, 30] }];
    const { outlier } = solve(rows);
    expect(outlier.indexOf(Math.max(...outlier))).toBe(60);
    expect(outlier[60]).toBeGreaterThan(2);
  });

  it("même graine, même carte ; très petites tables et doublons acceptés", () => {
    expect(solve(blobs()).pos).toEqual(solve(blobs()).pos);
    for (const n of [0, 1, 2, 3, 5]) expect([...solve(blobs(4).slice(0, n)).pos].every(Number.isFinite)).toBe(true);
    const same = Array.from({ length: 30 }, (_, i) => ({ id: i, a: i < 28 ? 1 : 2 }));
    const r = solve(same, {}, "a");
    expect([...r.pos, ...r.outlier].every(Number.isFinite)).toBe(true);
  });

  it("colonnes : nombres et vecteurs d'office, texte s'il est nommé, poids", () => {
    const rows = [{ id: 1, a: 1, t: "x", v: [1, 2], c: 3 }, { id: 2, a: "2,5", t: "y", v: [3, 4], c: 3 }];
    const auto = prepareCluster(rows, "", "id");
    expect(auto.fields.map((f) => f.name)).toEqual(["a", "v"]);
    expect(auto.ignored.map((f) => f.name)).toEqual(["t", "c"]);
    expect(parseFields("v*3, a ,b * 0.5,z*0")).toEqual([{ name: "v", weight: 3 }, { name: "a", weight: 1 }, { name: "b", weight: 0.5 }]);
    const named = prepareCluster(rows, "t, a*2", "id");
    expect(named.dim).toBe(3);
    const q = new Float64Array(3);
    expect(encodeCluster(named.fields, { t: "x" }, q)).toBe(1);
    expect([...q]).toEqual([1, 0, 0]);
    expect(() => prepareCluster([{ t: "x" }], "", "id")).toThrow("aucune colonne");
  });
});

describe("sonic-cluster", () => {
  afterEach(() => { document.body.innerHTML = ""; });
  const until = async (ok: () => boolean) => { for (let i = 0; i < 400 && !ok(); i++) await new Promise((r) => setTimeout(r, 10)); expect(ok()).toBe(true); };
  const mount = (attrs: Record<string, string>) => {
    const el = document.createElement("sonic-cluster") as SonicCluster;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.appendChild(el);
    return el;
  };
  type Item = { id: string; x: number; y: number; group: number; kind: number };
  const items = (p: string) => (dp(p) as unknown as { get(): Item[] }).get();
  const get = <T,>(p: string) => (dp(p) as unknown as { get(): T }).get();

  it("range un DataProvider, situe un point et une ligne nouvelle", async () => {
    set("c1", blobs());
    const el = mount({ "data-provider": "c1", fields: "v", keep: "kind", "out-data-provider": "c1o", "state-provider": "c1s", "point-from": "c1p", "near-provider": "c1n" });
    const el2 = mount({ "data-provider": "c1", fields: "v", "input-from": "c1i", "near-provider": "c1m" });
    await until(() => el.getState().status === "done" && el2.getState().status === "done");
    expect(items("c1o")).toHaveLength(60);
    expect(el.getState()).toMatchObject({ groupCount: 3, count: 60, error: null, fields: ["v"] });
    const t = items("c1o")[7];
    set("c1p", { x: t.x, y: t.y });
    expect(get<object>("c1n")).toMatchObject({ id: "r7", count: 1, distance: 0, group: t.group });
    set("c1p", { x: t.x, y: t.y, n: 1 });
    set("c1p", { x: t.x, y: t.y, n: 2 });
    expect(get<object>("c1n")).toMatchObject({ id: "r7", count: 2, events: [{ sample: "r7" }] });
    set("c1i", { v: [0, 10, 0, 0, 0] });
    const m = get<{ group: number; isolated: number }>("c1m");
    expect(m.group).toBe(el2.getItems()[1].group);
    expect(m.isolated).toBe(0);
    set("c1i", { v: [90, 90, -90, 0, 0] });
    expect(get<object>("c1m")).toMatchObject({ isolated: 1 });
  });

  it("ajouter une ligne garde la carte en place et les numéros de groupe", async () => {
    const rows = blobs();
    set("c2", rows.slice(0, 54));
    const el = mount({ "data-provider": "c2", fields: "v", keep: "kind", "out-data-provider": "c2o" });
    await until(() => el.getState().status === "done");
    const before = el.getItems() as unknown as Item[];
    set("c2", rows);
    await until(() => el.getState().status === "done" && el.getItems().length === 60);
    const after = el.getItems() as unknown as Item[];
    expect(before.every((b, i) => after[i].group === b.group)).toBe(true);
    expect(before.reduce((s, b, i) => s + Math.hypot(b.x - after[i].x, b.y - after[i].y), 0) / before.length).toBeLessThan(0.2);
  });

  it("réglages en direct, traits des groupes, erreur lisible puis reprise", async () => {
    set("c3", blobs().map(({ id, size, v }) => ({ id, size, a: v[0], b: v[1], c: v[2] })));
    const el = mount({ "data-provider": "c3", control: "c3c", params: "c3q", map: "pca" });
    await until(() => el.getState().status === "done");
    expect(el.getState().groups.every((g) => g.traits.length > 0)).toBe(true);
    set("c3c", { run: 0, groups: 5 });
    await until(() => el.getState().groupCount === 5 && el.getState().status === "done");
    set("c3q", { groups: 2 });
    await until(() => el.getState().groupCount === 2 && el.getState().status === "done");
    set("c3", [{ t: "abc" }]);
    await until(() => el.getState().status === "error");
    expect(el.getState().error).toContain("aucune colonne");
    expect(el.getItems()).toEqual([]);
    set("c3", "a;b\n1;2\n2;3\n9;8\n9;9");
    await until(() => el.getState().status === "done" && el.getItems().length === 4);
    set("c3", []);
    await until(() => el.getState().status === "empty");
  });
});
