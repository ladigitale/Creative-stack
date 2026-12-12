import { readFileSync } from "fs";
import path from "path";
import jsonata from "jsonata";
import { beforeAll, describe, expect, it } from "vitest";
import { registerCreativeJsonataHelpers } from "../../shared/jsonata-helpers";
import { evaluate, loadManifold, readModel, setManifoldLoader, type ManifoldModule } from "./index";

// Modèles paramétriques de la bibliothèque : chaque expression doit donner un solide valide avec ses réglages par
// défaut et à chaque extrême de chaque réglage (les autres par défaut), comme dans un artefact.
type Param = { name: string; min?: number; max?: number; options?: { value: string }[] };
type Entry = { file: string; id: string };
type Modele = { params: Param[]; defaults: Record<string, unknown>; expression: string };

const dir = path.join(__dirname, "library");
const entries = (JSON.parse(readFileSync(path.join(dir, "library.json"), "utf8")) as { entries: Entry[] }).entries;

let M: ManifoldModule;
beforeAll(async () => {
  setManifoldLoader(async () => {
    const mod = (await import("manifold-3d")) as unknown as { default: () => Promise<ManifoldModule & { setup(): void }> };
    const w = await mod.default();
    w.setup();
    return w;
  });
  M = await loadManifold();
});

function cases(m: Modele): [string, Record<string, unknown>][] {
  const out: [string, Record<string, unknown>][] = [["défaut", m.defaults]];
  for (const p of m.params) {
    if (p.options) for (const o of p.options) out.push([`${p.name}=${o.value}`, { ...m.defaults, [p.name]: o.value }]);
    else for (const v of [p.min, p.max]) out.push([`${p.name}=${v}`, { ...m.defaults, [p.name]: v }]);
  }
  return out;
}

describe("bibliothèque de modèles paramétriques", () => {
  it.each(entries.map((e) => [e.id, e.file]))("%s", async (_id, file) => {
    const m = JSON.parse(readFileSync(path.join(dir, file), "utf8")) as Modele;
    expect(m.expression.length).toBeLessThan(7500);
    for (const p of m.params) expect(m.defaults[p.name], p.name).toBeDefined();
    const expr = registerCreativeJsonataHelpers(jsonata(m.expression));
    for (const [label, input] of cases(m)) {
      const out = JSON.parse(JSON.stringify(await expr.evaluate({}, { input }))) as { name: string; model: unknown };
      expect(out.name, label).toMatch(/^[a-z0-9-]+$/);
      const read = readModel(out.model);
      if (!read || "error" in read) throw new Error(`${label} : ${read ? read.error : "modèle vide"}`);
      let parts;
      try {
        parts = evaluate(M, read.model).parts;
      } catch (e) {
        throw new Error(`${label} : ${(e as Error).message}`);
      }
      for (const p of parts) {
        expect(p.shape.volume(), `${label} ${p.name}`).toBeGreaterThan(0);
        expect(p.shape.status(), `${label} ${p.name}`).toBe("NoError");
        p.shape.delete();
      }
    }
  }, 60000);
});
