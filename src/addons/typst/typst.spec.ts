import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { loadTypst, setTypstLoader } from "./engine";
import { describeDiagnostic, fileUrlOf, safeBaseName, safeFilePath, typstTextOf, type SonicTypst, type TypstState } from "./typst";
import "./index";

const require = createRequire(import.meta.url);
const wasm = (pkg: string, file: string) => readFileSync(path.join(path.dirname(require.resolve(`${pkg}/package.json`)), "pkg", file));

const blobs = new Map<string, Blob>();
beforeAll(() => {
  // Sans police (pas de réseau en test) : le texte est composé sans glyphes, la structure du document reste juste.
  setTypstLoader(async () => ({
    compiler: wasm("@myriaddreamin/typst-ts-web-compiler", "typst_ts_web_compiler_bg.wasm"),
    renderer: wasm("@myriaddreamin/typst-ts-renderer", "typst_ts_renderer_bg.wasm"),
    fonts: [],
  }));
  let n = 0;
  URL.createObjectURL = vi.fn((b: Blob) => {
    const u = `blob:typst/${++n}`;
    blobs.set(u, b);
    return u;
  }) as unknown as typeof URL.createObjectURL;
  URL.revokeObjectURL = vi.fn((u: string) => void blobs.delete(u)) as typeof URL.revokeObjectURL;
});
afterAll(() => setTypstLoader(null));
afterEach(() => {
  document.body.innerHTML = "";
});

const json = <T>(v: unknown) => JSON.parse(JSON.stringify(v)) as T;
const state = (dp: string) => json<TypstState>(get(dp));

async function until<T>(read: () => T, ok: (v: T) => boolean, ms = 30000): Promise<T> {
  const t0 = Date.now();
  for (;;) {
    const v = read();
    if (ok(v)) return v;
    if (Date.now() - t0 > ms) throw new Error(`délai dépassé : ${JSON.stringify(v)?.slice(0, 400)}`);
    await new Promise((r) => setTimeout(r, 20));
  }
}

function mount(attrs: Record<string, string>): SonicTypst {
  const el = document.createElement("sonic-typst") as SonicTypst;
  el.debounce = 0;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
}

const text = (url: string) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsBinaryString(blobs.get(url)!);
  });

describe("utilitaires", () => {
  it("lit le texte d'un DataProvider", () => {
    expect(typstTextOf("= Titre")).toBe("= Titre");
    expect(typstTextOf({ text: "= A" })).toBe("= A");
    expect(typstTextOf({ typst: "= B" })).toBe("= B");
    expect(typstTextOf({ url: "blob:x" })).toBeNull();
    expect(typstTextOf("   ")).toBeNull();
  });

  it("n'accepte que des URL de données et des chemins sûrs", () => {
    expect(fileUrlOf({ url: "blob:abc" })).toBe("blob:abc");
    expect(fileUrlOf("https://exemple.fr/logo.png")).toBe("https://exemple.fr/logo.png");
    expect(fileUrlOf("javascript:alert(1)")).toBeNull();
    expect(fileUrlOf("http://exemple.fr/x.png")).toBeNull();
    expect(safeFilePath("img/logo.png")).toBe("img/logo.png");
    expect(safeFilePath("/logo.png")).toBe("logo.png");
    expect(safeFilePath("../secret")).toBeNull();
    expect(safeFilePath("a/../../b")).toBeNull();
    expect(safeBaseName("Facture n°12 — Été")).toBe("Facture-n-12-Ete");
    expect(safeBaseName("")).toBe("document");
    expect(describeDiagnostic({ severity: "error", line: 3, column: 5, message: "oups", path: "" })).toBe("ligne 3, colonne 5 : oups");
  });
});

describe("moteur", () => {
  it("compile en PDF et en SVG, avec des données et des fichiers", async () => {
    const engine = await loadTypst();
    const out = await engine.compile({
      source: '#set document(title: "Essai")\n#set page(width: 10cm, height: 6cm)\n= Bonjour #sys.inputs.nom\n#pagebreak()\n#read("note.txt")\n#image("logo.svg", width: 1cm)',
      inputs: { nom: "Julie" },
      files: {
        "note.txt": new TextEncoder().encode("une note"),
        "logo.svg": new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><rect width="4" height="4"/></svg>'),
      },
    });
    expect(out.diagnostics.filter((d) => d.severity === "error")).toEqual([]);
    expect(new TextDecoder("latin1").decode(out.pdf!.slice(0, 5))).toBe("%PDF-");
    expect(out.pages).toBe(2);
    expect(out.title).toBe("Essai");
    expect(out.svg).toMatch(/^<svg/);
    expect(out.svg).not.toMatch(/<script/i);
  });

  it("recale les diagnostics sur le texte de l'auteur", async () => {
    const engine = await loadTypst();
    const out = await engine.compile({ source: "= Titre\n\n#let x = \n", prelude: "#let a = 1\n#let b = 2\n" });
    expect(out.pdf).toBeNull();
    const err = out.diagnostics.find((d) => d.severity === "error")!;
    expect(err.line).toBe(3);
    expect(err.message).toMatch(/expected expression/);
  });

  it("refuse les paquets et les fichiers absents sans planter", async () => {
    const engine = await loadTypst();
    const pkg = await engine.compile({ source: '#import "@preview/cetz:0.3.0": *\nx' });
    expect(pkg.diagnostics.some((d) => d.severity === "error")).toBe(true);
    const missing = await engine.compile({ source: '#image("absent.png")' });
    expect(missing.diagnostics.some((d) => d.severity === "error")).toBe(true);
    const ok = await engine.compile({ source: "Encore là" });
    expect(ok.pdf).not.toBeNull();
  });
});

describe("sonic-typst", () => {
  it("compile le texte, lit les données et publie le PDF", async () => {
    set("facture", { numero: 42, client: "Atelier", lignes: [{ nom: "Pain", prix: 2.5 }, { nom: "Café", prix: 4 }] });
    const el = mount({
      data: '#set document(title: "Facture du jour")\n= Facture #data.numero\n#for l in data.lignes [- #l.nom : #str(l.prix)\n]',
      inputs: "facture",
      "out-data-provider": "t1",
    });
    const s = await until(() => state("t1"), (v) => v?.status === "ready" || v?.status === "error");
    expect(s.error).toBeNull();
    expect(s.status).toBe("ready");
    expect(s.title).toBe("Facture du jour");
    expect(s.pages).toBe(1);
    expect(s.pdf).toMatchObject({ name: "Facture-du-jour.pdf", mime: "application/pdf" });
    expect(await text(s.pdf!.url)).toMatch(/^%PDF-/);
    await el.updateComplete;
    const img = el.shadowRoot!.querySelector("img")!;
    expect(img.getAttribute("src")).toMatch(/^blob:typst\//);
    expect(img.getAttribute("alt")).toBe("Facture du jour");
    expect(blobs.get(img.getAttribute("src")!)!.type).toBe("image/svg+xml");
  });

  it("recompile quand la source change et garde la dernière version valide en cas d'erreur", async () => {
    set("src2", { text: "= Un" });
    mount({ source: "src2", name: "mon doc", "out-data-provider": "t2" });
    let s = await until(() => state("t2"), (v) => v?.status === "ready");
    expect(s.pdf!.name).toBe("mon-doc.pdf");
    const first = s.pdf!.url;
    set("src2", { text: "= Un\n#let = \n" });
    s = await until(() => state("t2"), (v) => v?.status === "error");
    expect(s.error).toMatch(/^ligne 2, colonne \d+ : /);
    expect(s.stale).toBe(true);
    expect(s.pdf!.url).toBe(first);
    set("src2", "= Deux\n#pagebreak()\nSuite");
    s = await until(() => state("t2"), (v) => v?.status === "ready" && v.pages === 2);
    expect(s.stale).toBe(false);
    expect(s.pdf!.url).not.toBe(first);
    expect(blobs.has(first)).toBe(false);
  });

  it("donne les fichiers annexes au document", async () => {
    set("fichiers", { "notes.csv": { text: "nom,age\nAna,7\nLéo,9\n" }, "../x": { text: "non" } });
    mount({ data: '#let t = csv("notes.csv")\n#table(columns: 2, ..t.flatten())\n#t.len()', files: "fichiers", "out-data-provider": "t3" });
    const s = await until(() => state("t3"), (v) => v?.status === "ready" || v?.status === "error");
    expect(s.error).toBeNull();
    expect(s.warnings.some((w) => w.includes("fichier ignoré"))).toBe(true);
  });

  it("revient à l'état de repos sans texte", async () => {
    set("src4", { text: "= A" });
    const el = mount({ source: "src4", "out-data-provider": "t4" });
    await until(() => state("t4"), (v) => v?.status === "ready");
    set("src4", { text: "" });
    const s = await until(() => state("t4"), (v) => v?.status === "idle");
    expect(s.pdf).toBeNull();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("img")).toBeNull();
  });
});
