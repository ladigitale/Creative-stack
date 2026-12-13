import { customElement, property } from "lit/decorators.js";
import { get } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { DeviceElement, type CommandMap, type DeviceBaseState } from "../../shared/device/base";
import { listenDp, plain } from "../../shared/audio/dp";
import { svgRefOf, svgTextOf } from "../vectorize";
import { svgToMonde, type AssemblyItem } from "./solid3d";

const tagName = "sonic-laser-3d";

export type Laser3dState = DeviceBaseState & {
  /** Monde 3D (`sonic-3d data-provider="<id>State"` le lit par sa clé `monde`), `null` sans dessin. */
  monde: Record<string, unknown> | null;
  /** Pièces montrées, pièces montées (assemblage connu et mode `monte`). */
  pieces: number;
  assembled: boolean;
  /** L'assemblage est possible (le modèle sait où va chaque pièce). */
  canAssemble: boolean;
  thicknessMm: number;
  notes: string[];
  seq: number;
};

type Source = { svg: string; assembly: AssemblyItem[] | null; thickness: number | null };

/**
 * Aperçu 3D d'un plan de découpe laser : lit un SVG (texte, `{svg}`, fichier SVG ouvert, ou l'état d'un
 * `sonic-laser-pattern`) et publie un monde 3D à donner à `sonic-3d` : pièces découpées dans l'épaisseur de la matière,
 * trous, traits gravés et marqués en sillons, aplats gravés sombres. Les boîtes de `sonic-laser-pattern` (état `assembly`)
 * sont montées en volume en mode `monte` ; tout le reste est posé à plat comme sur la planche.
 *
 * - `svg-from` : DP du dessin ; `mode` : `monte` (défaut) ou `plat` ; `thickness` : épaisseur en mm (0 : celle du modèle,
 *   sinon 3) ; `color` : teinte de la matière (#rrggbb, défaut bois clair veiné).
 * - `control` : `{ mode, thickness }` en direct (prioritaire), et `build: n` pour recalculer.
 */
@customElement(tagName)
export class SonicLaser3d extends DeviceElement<Laser3dState> {
  @property({ type: String, attribute: "svg-from" }) svgFrom = "";
  @property({ type: String }) mode = "monte";
  @property({ type: Number }) thickness = 0;
  @property({ type: String }) color = "";

  protected feature = null;
  protected readonly defaultCommand = "build";
  protected state: Laser3dState = {
    status: "idle", error: null, supported: true, allowed: "unknown", active: false,
    monde: null, pieces: 0, assembled: false, canAssemble: false, thicknessMm: 3, notes: [], seq: 0,
  };

  private source: Source | null = null;
  private live: { mode?: string; thickness?: number } = {};
  private offs: (() => void)[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;
  private lastKey = "";
  private lastSvg = "";
  private fetchSeq = 0;

  protected commands(): CommandMap {
    return { build: () => this.build(true) };
  }

  disconnectedCallback(): void {
    this.offs.forEach((o) => o());
    this.offs = [];
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string | number | symbol, unknown>): void {
    super.updated(changed);
    if (changed.has("svgFrom") || changed.has("control")) {
      this.offs.forEach((o) => o());
      this.offs = [];
      if (this.svgFrom) {
        const read = (v: unknown) => this.readSource(v);
        read(plain(get(this.svgFrom)));
        this.offs.push(listenDp(this.svgFrom, read));
      } else this.source = null;
      if (this.control) {
        const read = (v: unknown) => {
          const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
          this.live = { mode: typeof o.mode === "string" ? o.mode : undefined, thickness: Number.isFinite(Number(o.thickness)) && o.thickness !== null && o.thickness !== "" ? Number(o.thickness) : undefined };
          this.schedule();
        };
        read(plain(get(this.control)));
        this.offs.push(listenDp(this.control, read));
      }
    }
    if (["svgFrom", "mode", "thickness", "color"].some((k) => changed.has(k))) this.schedule();
  }

  private readSource(v: unknown): void {
    const o = v && typeof v === "object" ? (v as Record<string, unknown>) : null;
    const assembly = Array.isArray(o?.assembly) ? (o!.assembly as AssemblyItem[]) : null;
    const thickness = Number(o?.thicknessMm) > 0 ? Number(o!.thicknessMm) : null;
    const text = svgTextOf(v);
    if (text) {
      this.source = { svg: text, assembly, thickness };
      this.schedule();
      return;
    }
    const ref = svgRefOf(v);
    if (!ref) {
      this.source = null;
      this.schedule();
      return;
    }
    // Fichier SVG ouvert (URL blob: locale) : lu en texte.
    const seq = ++this.fetchSeq;
    fetch(ref.url)
      .then((r) => r.text())
      .then((t) => {
        if (seq !== this.fetchSeq) return;
        const svg = svgTextOf(t);
        this.source = svg ? { svg, assembly: null, thickness: null } : null;
        this.schedule();
      })
      .catch(() => {
        if (seq === this.fetchSeq) this.patch({ status: "error", error: "fichier SVG illisible" });
      });
  }

  /** Recalcul groupé : un curseur qui glisse ne reconstruit pas le monde à chaque pas. */
  private schedule(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = null;
      this.build(false);
    }, 120);
  }

  build(force: boolean): boolean {
    const src = this.source;
    const mode = (this.live.mode ?? this.mode) === "plat" ? "plat" : "monte";
    const t = (this.live.thickness ?? this.thickness) > 0 ? (this.live.thickness ?? this.thickness) : src?.thickness ?? 3;
    if (!src) {
      this.lastKey = "";
      this.patch({ status: "idle", error: null, active: false, monde: null, pieces: 0, assembled: false, canAssemble: false, notes: [] });
      return false;
    }
    const key = JSON.stringify([src.assembly, mode, t, this.color]);
    if (!force && key === this.lastKey && src.svg === this.lastSvg) return true;
    this.lastKey = key;
    this.lastSvg = src.svg;
    try {
      const res = svgToMonde(src.svg, { t, mode, assembly: src.assembly, color: this.color || undefined });
      if (!res) {
        this.patch({ status: "error", error: "aucun contour ni trait lisible dans ce SVG", active: false, monde: null, pieces: 0, assembled: false, canAssemble: !!src.assembly, notes: [] });
        return false;
      }
      this.patch({
        status: "ready", error: null, active: true, monde: res.monde, pieces: res.pieces, assembled: res.assembled, canAssemble: !!src.assembly?.some((a) => a.place),
        thicknessMm: Math.round(t * 100) / 100, notes: res.notes, seq: this.state.seq + 1,
      });
      return true;
    } catch (e) {
      this.patch({ status: "error", error: e instanceof Error ? e.message : "aperçu 3D impossible" });
      return false;
    }
  }
}

export default SonicLaser3d;
