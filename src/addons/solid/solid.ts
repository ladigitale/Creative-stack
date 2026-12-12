import { LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp, plain } from "../../shared/audio/dp";
import { svgRefOf, svgTextOf } from "../vectorize/index";
import { loadManifold, MANIFOLD_VERSION } from "./engine";
import { meshOf, polygonsToSvg, to3mf, toGlb, toStl, type ExportPart } from "./export";
import { evaluate, readModel, type ManifoldModule, type SolidInputs, type SolidPart } from "./model";
import { svgLayers } from "./svg";

export type SolidFile = { url: string; name: string; mime: string; size: number };
export type SolidPartInfo = { name: string; color: string; volume: number; triangles: number; size: [number, number, number] };

export type SolidState = {
  status: "idle" | "loading" | "working" | "ready" | "error";
  error: string | null;
  warnings: string[];
  /** mm³ et mm² de l'ensemble. */
  volume: number;
  area: number;
  /** Encombrement [x, y, z] en mm, et boîte englobante. */
  size: [number, number, number];
  bbox: { min: [number, number, number]; max: [number, number, number] } | null;
  triangles: number;
  /** Nombre de trous traversants (anses, perçages) de l'ensemble. */
  genus: number;
  parts: SolidPartInfo[];
  /** Pour `sonic-3d data-provider="…"` : `{kind: "glb", url}`. */
  asset: { kind: "glb"; url: string } | null;
  /** Pour `sonic-3d` : distance mini de la caméra (m) adaptée à l'objet, sinon un objet de 5 cm reste un point au fond de l'aperçu. */
  minDistance: number;
  stl: SolidFile | null;
  threemf: SolidFile | null;
  glb: SolidFile | null;
  /** Coupe ou projection (`section`) : SVG en mm, pour `sonic-gcode svg-from` ou un aperçu. */
  section: { svg: string; width: number; height: number; area: number } | null;
  sectionFile: SolidFile | null;
  ms: number;
  runs: number;
  engine: string;
};

const IDLE: SolidState = {
  status: "idle", error: null, warnings: [], volume: 0, area: 0, size: [0, 0, 0], bbox: null, triangles: 0, genus: 0, parts: [], asset: null, minDistance: 0.02,
  stl: null, threemf: null, glb: null, section: null, sectionFile: null, ms: 0, runs: 0, engine: `manifold-3d@${MANIFOLD_VERSION}`,
};
/** Au-delà, pas de 3MF (fichier texte trop lourd) : le STL reste. */
export const MAX_3MF_TRIANGLES = 400_000;

const round = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
const safeName = (s: string) => (s.trim().replace(/[^\p{L}\p{N}_-]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "objet");

/**
 * Objet 3D décrit en JSON (boîtes, cylindres, sphères, extrusions de formes 2D ou de SVG, révolutions,
 * répétitions, union / différence / intersection / enveloppe), calculé en solide étanche par manifold-3d :
 * volume, encombrement, fichiers STL et 3MF prêts à imprimer, GLB pour l'aperçu dans `sonic-3d`, coupe SVG
 * pour la découpe laser. Modèle en attribut (`model`) ou en DataProvider (`model-from`, recalculé en direct).
 */
@customElement("sonic-solid")
export class SonicSolid extends LitElement {
  /** Modèle JSON (voir solid.md). */
  @property({ type: String }) model = "";
  /** DataProvider qui tient le modèle (prioritaire sur `model`). */
  @property({ type: String, attribute: "model-from" }) modelFrom = "";
  /** DataProvider d'un SVG (texte, `{svg}`, fichier ouvert, état d'un dessin) : forme `{"svg": {}}` du modèle. */
  @property({ type: String, attribute: "svg-from" }) svgFrom = "";
  /** Coupe à publier : hauteur en mm (`"0.2"`), ou `project` (contour vu de dessus). Vide : aucune. */
  @property({ type: String }) section = "";
  /** Nom des fichiers produits (sans extension). */
  @property({ type: String }) name = "objet";
  /** Fichiers à produire en plus du GLB : `stl`, `3mf` (défaut : les deux). */
  @property({ type: String }) formats = "stl 3mf";
  /** Délai de regroupement des changements (ms). */
  @property({ type: Number }) debounce = 120;
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";

  stateValue: SolidState = { ...IDLE };
  private unsubs: Array<() => void> = [];
  private fromDp: unknown = undefined;
  private svgText: string | null = null;
  private svgSeq = 0;
  private urls: string[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;
  private busy = false;
  private again = false;
  private gone = false;
  private runs = 0;
  private lastSig = "";
  private fileName = "objet";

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
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.revoke();
    this.lastSig = "";
    super.disconnectedCallback();
  }

  protected updated(c: Map<string | number | symbol, unknown>): void {
    if (c.has("modelFrom") || c.has("svgFrom")) this.listen();
    if (["model", "section", "name", "formats"].some((k) => c.has(k))) this.schedule();
  }

  private listen(): void {
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    this.fromDp = undefined;
    if (this.modelFrom) {
      this.fromDp = plain(get(this.modelFrom));
      this.unsubs.push(listenDp(this.modelFrom, (v) => {
        this.fromDp = v;
        this.schedule();
      }));
    }
    this.svgText = null;
    if (this.svgFrom) {
      const read = (v: unknown) => void this.readSvg(v);
      read(plain(get(this.svgFrom)));
      this.unsubs.push(listenDp(this.svgFrom, read));
    }
    this.schedule();
  }

  private async readSvg(v: unknown): Promise<void> {
    const seq = ++this.svgSeq;
    let text = svgTextOf(v);
    const ref = text ? null : svgRefOf(v);
    if (ref) {
      try {
        text = await (await fetch(ref.url)).text();
      } catch {
        text = null;
      }
    }
    if (seq !== this.svgSeq || this.gone) return;
    if (text === this.svgText) return;
    this.svgText = text;
    this.schedule();
  }

  schedule(): void {
    if (this.gone || !this.isConnected) return;
    if (this.busy) { this.again = true; return; }
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = null;
      void this.run();
    }, Math.max(0, Math.min(5000, Number(this.debounce) || 0)));
  }

  /** Calcule tout de suite. */
  async run(): Promise<void> {
    if (this.gone) return;
    if (this.busy) { this.again = true; return; }
    const source = this.modelFrom ? modelOfDp(this.fromDp) : this.model;
    const read = readModel(source);
    if (!read) {
      this.lastSig = "";
      this.revoke();
      this.publish({ ...IDLE, runs: this.runs });
      return;
    }
    if ("error" in read) {
      this.publish({ status: "error", error: read.error });
      return;
    }
    const fileName = (this.modelFrom && nameOfDp(this.fromDp)) || this.name;
    const sig = JSON.stringify([read.model, this.svgText?.length ?? 0, this.svgSeq, this.section, fileName, this.formats]);
    this.fileName = fileName;
    if (sig === this.lastSig && this.stateValue.status === "ready") return;
    this.busy = true;
    const t0 = performance.now();
    let parts: SolidPart[] = [];
    try {
      if (!wasmReady) this.publish({ status: "loading", error: null });
      const m = await loadManifold();
      wasmReady = true;
      if (this.gone) return;
      this.publish({ status: "working", error: null });
      // Laisse le navigateur peindre l'état avant un calcul qui peut prendre un moment.
      await new Promise((r) => setTimeout(r, 0));
      const inputs: SolidInputs = { svg: this.svgText ? svgLayers(this.svgText) : null };
      const res = evaluate(m, read.model, inputs);
      parts = res.parts;
      this.finish(m, res.parts, res.warnings, t0);
      this.lastSig = sig;
    } catch (e) {
      this.lastSig = "";
      if (!this.gone) this.publish({ status: "error", error: String((e as Error)?.message ?? e), ms: Math.round(performance.now() - t0) });
    } finally {
      for (const p of parts) {
        try { p.shape.delete(); } catch { /* déjà libéré */ }
      }
      this.busy = false;
      if (this.again && !this.gone) {
        this.again = false;
        this.schedule();
      }
    }
  }

  private finish(m: ManifoldModule, parts: SolidPart[], warnings: string[], t0: number): void {
    const exportParts: ExportPart[] = parts.map((p) => ({ name: p.name, color: p.color, mesh: meshOf(p.shape.getMesh()) }));
    const infos: SolidPartInfo[] = parts.map((p, i) => {
      const b = p.shape.boundingBox();
      return {
        name: p.name, color: p.color, volume: round(p.shape.volume()), triangles: exportParts[i].mesh.indices.length / 3,
        size: p.shape.isEmpty() ? [0, 0, 0] : [round(b.max[0] - b.min[0]), round(b.max[1] - b.min[1]), round(b.max[2] - b.min[2])],
      };
    });
    const all = parts.length === 1 ? parts[0].shape : m.Manifold.union(parts.map((p) => p.shape));
    const owned = all !== parts[0]?.shape;
    try {
      const b = all.boundingBox();
      const empty = all.isEmpty();
      const bbox = empty ? null : { min: b.min.map((x) => round(x)) as [number, number, number], max: b.max.map((x) => round(x)) as [number, number, number] };
      const triangles = infos.reduce((s, p) => s + p.triangles, 0);
      const base = safeName(this.fileName);
      this.revoke();
      const file = (data: Uint8Array, ext: string, mime: string): SolidFile => {
        const url = URL.createObjectURL(new Blob([data as BlobPart], { type: mime }));
        this.urls.push(url);
        return { url, name: `${base}.${ext}`, mime, size: data.byteLength };
      };
      const formats = this.formats.toLowerCase().split(/[\s,]+/);
      const glb = file(toGlb(exportParts), "glb", "model/gltf-binary");
      const stl = formats.includes("stl") ? file(toStl(exportParts, base), "stl", "model/stl") : null;
      let threemf: SolidFile | null = null;
      if (formats.includes("3mf")) {
        if (triangles <= MAX_3MF_TRIANGLES) threemf = file(to3mf(exportParts), "3mf", "model/3mf");
        else warnings.push(`3MF non produit au-delà de ${MAX_3MF_TRIANGLES} triangles : STL seulement`);
      }
      let section: SolidState["section"] = null;
      let sectionFile: SolidFile | null = null;
      const sec = this.section.trim().toLowerCase();
      if (sec && !empty) {
        const z = sec === "project" ? null : Number(sec);
        if (z === null || Number.isFinite(z)) {
          const cs = z === null ? all.project() : all.slice(z);
          try {
            const polys = cs.toPolygons();
            if (polys.length) {
              const out = polygonsToSvg(polys);
              section = { ...out, width: round(out.width), height: round(out.height), area: round(cs.area()) };
              sectionFile = file(new TextEncoder().encode(out.svg), "svg", "image/svg+xml");
              sectionFile.name = `${base}-coupe.svg`;
            } else warnings.push(z === null ? "projection vide" : `coupe vide à z = ${z} mm`);
          } finally {
            cs.delete();
          }
        } else warnings.push("section : hauteur en mm ou project");
      }
      this.runs++;
      this.publish({
        status: "ready", error: null, warnings,
        volume: round(all.volume()), area: round(all.surfaceArea()),
        size: bbox ? [round(bbox.max[0] - bbox.min[0]), round(bbox.max[1] - bbox.min[1]), round(bbox.max[2] - bbox.min[2])] : [0, 0, 0],
        bbox, triangles, genus: totalGenus(all), parts: infos,
        asset: { kind: "glb", url: glb.url }, minDistance: previewMinDistance(bbox), glb, stl, threemf, section, sectionFile,
        ms: Math.round(performance.now() - t0), runs: this.runs,
      });
    } finally {
      if (owned) all.delete();
    }
  }

  private revoke(): void {
    for (const u of this.urls) {
      try { URL.revokeObjectURL(u); } catch { /* rien */ }
    }
    this.urls = [];
  }

  private publish(s: Partial<SolidState>): void {
    this.stateValue = { ...this.stateValue, ...s };
    if (this.outDataProvider) set(this.outDataProvider, this.stateValue);
    this.dispatchEvent(new CustomEvent("solid-state", { detail: this.stateValue, bubbles: true, composed: true }));
  }
}

/** L'aperçu est en mètres : laisser la caméra s'approcher à la moitié de la plus grande dimension (2 cm au moins). */
function previewMinDistance(bbox: { min: number[]; max: number[] } | null): number {
  if (!bbox) return 0.02;
  const d = Math.max(bbox.max[0] - bbox.min[0], bbox.max[1] - bbox.min[1], bbox.max[2] - bbox.min[2]) / 1000;
  return Math.round(Math.max(0.02, d * 0.5) * 1000) / 1000;
}

/** Somme des genres des corps séparés : `genus()` d'un maillage à n corps vaut cette somme moins n - 1. */
function totalGenus(m: { genus(): number; decompose(): { delete(): void }[] }): number {
  const bodies = m.decompose();
  bodies.forEach((b) => b.delete());
  return m.genus() + Math.max(0, bodies.length - 1);
}

let wasmReady = false;

/** Nom de fichier donné avec le modèle : `{model, name}` (prioritaire sur l'attribut `name`). */
function nameOfDp(v: unknown): string {
  const n = v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>).name : undefined;
  return typeof n === "string" ? n.trim() : "";
}

/** Valeur de `model-from` : le modèle lui-même, ou `{model}` (état d'un store). */
function modelOfDp(v: unknown): unknown {
  if (v && typeof v === "object" && !Array.isArray(v) && "model" in (v as Record<string, unknown>)) return (v as Record<string, unknown>).model;
  return v;
}
