import { LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { dp, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp, plain } from "../../shared/audio/dp";
import { CounterTrigger } from "../../shared/media/control";
import { ReconstructApiError, ReconstructClient, type ReconstructionStatus } from "./client";

export const DEFAULT_POLL_MS = 3000;
const MAX_ZIP_BYTES = 160 * 1024 * 1024;
const SLUG = /^[a-z0-9][a-z0-9-]{2,63}$/;
const ID = /^[a-f0-9]{32}$/;

export type ReconstructPhase = "idle" | "uploading" | "queued" | "running" | "done" | "failed" | "expired" | "error";

export type ReconstructOutState = {
  status: ReconstructPhase;
  /** Étape du worker : photos, points, appariement, reconstruction, export, done. */
  step: string | null;
  /** Libellé de l'étape, en français. */
  label: string;
  /** Avancement global 0..1 (envoi compris). */
  progress: number;
  /** Part du ZIP envoyée 0..1. */
  uploaded: number;
  position: number | null;
  images: number | null;
  placed: number | null;
  stats: Record<string, unknown> | null;
  error: string | null;
  id: string | null;
  expiresAt: string | null;
  /** Nuage de points coloré (petits splats), prêt pour sonic-3d (dataProvider) ; flip : repère COLMAP (Y vers le bas). */
  asset: { kind: "splat"; format: "ply"; url: string; name: string; flip: true } | null;
  /** Jeu COLMAP (images + sparse/0) pour sonic-splat-train ou sonic-media-download : {url, name, mime}. */
  dataset: { url: string; name: string; mime: string } | null;
  points: { url: string; name: string; mime: string } | null;
};

const LABELS: Record<string, string> = {
  idle: "Prêt",
  uploading: "Envoi des photos",
  queued: "En file d’attente",
  start: "Démarrage",
  photos: "Préparation des photos",
  points: "Recherche des points d’intérêt",
  appariement: "Appariement des photos",
  reconstruction: "Placement des photos en 3D",
  export: "Export des résultats",
  done: "Reconstruction terminée",
  failed: "Échec de la reconstruction",
  expired: "Résultat expiré",
  error: "Erreur",
};

export function labelOf(status: ReconstructPhase, step: string | null): string {
  if (status === "running" && step && LABELS[step]) return LABELS[step];
  return LABELS[status] ?? status;
}

/** Avancement global : 15 % pour l'envoi, le reste pour le calcul. */
export function overallProgress(status: ReconstructPhase, uploaded: number, worker: number): number {
  if (status === "done") return 1;
  if (status === "uploading") return 0.15 * uploaded;
  if (status === "queued") return 0.15;
  if (status === "running") return 0.15 + 0.85 * Math.max(0, Math.min(1, worker));
  return 0;
}

function emptyState(): ReconstructOutState {
  return {
    status: "idle", step: null, label: LABELS.idle, progress: 0, uploaded: 0, position: null, images: null, placed: null,
    stats: null, error: null, id: null, expiresAt: null, asset: null, dataset: null, points: null,
  };
}

/**
 * Reconstruction photogrammétrique sur le serveur Tadaaa : envoie le ZIP d'un jeu de photos (export de
 * sonic-capture-set, ou tout ZIP d'images) au worker COLMAP, suit la tâche et publie le nuage de points
 * (pour sonic-3d) et le jeu COLMAP (pour sonic-splat-train). `artifact`, `api` et `link-token` sont imposés
 * par le viewer. L'envoi ne part que sur commande (`control.send`) : les photos quittent alors l'appareil
 * et sont supprimées du serveur au bout de 24 h. Une tâche en cours est reprise au rechargement de la page.
 */
@customElement("sonic-reconstruct")
export class SonicReconstruct extends LitElement {
  @property({ type: String }) api = "";
  @property({ type: String }) artifact = "";
  @property({ type: String, attribute: "link-token" }) linkToken = "";
  /** DP (chemin pointé) d'un SonicMediaRef {url, blob?, name} : le ZIP à envoyer (export-provider de sonic-capture-set). */
  @property({ type: String }) source = "";
  /** DP {send: n, forget: n} (compteurs). */
  @property({ type: String }) control = "";
  /** Envoie automatiquement chaque nouveau ZIP publié dans source. */
  @property({ type: Boolean, attribute: "auto-send" }) autoSend = false;
  @property({ type: Number }) poll = DEFAULT_POLL_MS;
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";

  private state: ReconstructOutState = emptyState();
  private zip: { url: string; blob: Blob | null; name: string } | null = null;
  private seenZip = new Set<string>();
  private unsubs: (() => void)[] = [];
  private triggers = { send: new CounterTrigger(), forget: new CounterTrigger() };
  private timer: ReturnType<typeof setTimeout> | null = null;
  private abort: AbortController | null = null;
  private busy = false;

  createRenderRoot(): HTMLElement | ShadowRoot { return this; }

  private get out(): string {
    return this.outDataProvider || `${this.id || "reconstruct"}State`;
  }

  private get storageKey(): string {
    return `sonic-reconstruct:${this.artifact}:${this.id || "reconstruct"}`;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.style.display = "none";
    this.listen();
    this.publish();
    queueMicrotask(() => this.resume());
  }

  disconnectedCallback(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
    this.stopPolling();
    this.abort?.abort();
    this.abort = null;
    super.disconnectedCallback();
  }

  protected updated(c: Map<string | number | symbol, unknown>): void {
    if (c.has("source") || c.has("control")) this.listen();
    if ((c.has("artifact") || c.has("api")) && c.get("artifact") !== undefined) this.resume();
  }

  private client(): ReconstructClient | null {
    if (!SLUG.test(this.artifact)) return null;
    if (this.api && !/^https?:\/\//i.test(this.api)) return null;
    return new ReconstructClient({ api: this.api, artifact: this.artifact, linkToken: this.linkToken || undefined });
  }

  private listen(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
    if (this.source) {
      const cur = plain<{ url?: string } | null>((dp(this.source) as unknown as { get?: () => unknown }).get?.());
      if (cur && typeof cur === "object" && typeof cur.url === "string") this.onSource(cur, false);
      this.unsubs.push(listenDp(this.source, (v) => this.onSource(v, true)));
    }
    if (this.control) {
      this.triggers.send.reset();
      this.triggers.forget.reset();
      this.unsubs.push(listenDp(this.control, (v) => this.onControl(v)));
    }
  }

  private onSource(v: unknown, fresh: boolean): void {
    const ref = (v && typeof v === "object" ? v : null) as { url?: unknown; blob?: unknown; name?: unknown } | null;
    const url = ref && typeof ref.url === "string" ? ref.url : "";
    if (!url) return;
    // la valeur brute du DP garde le Blob quand il y en a un (plain() le perd)
    const raw = (dp(this.source) as unknown as { get?: () => unknown }).get?.() as { blob?: unknown } | undefined;
    const blob = raw?.blob instanceof Blob ? raw.blob : ref?.blob instanceof Blob ? ref.blob : null;
    this.zip = { url, blob, name: typeof ref?.name === "string" ? ref.name : "photos.zip" };
    if (fresh && this.autoSend && !this.seenZip.has(url)) void this.send();
    this.seenZip.add(url);
  }

  private onControl(v: unknown): void {
    const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
    if (this.triggers.send.feed(o.send)) void this.send();
    if (this.triggers.forget.feed(o.forget)) this.forget();
  }

  /** Envoie le ZIP courant de `source`. */
  async send(): Promise<void> {
    if (this.busy || this.state.status === "uploading") return;
    const client = this.client();
    if (!client) { this.fail("envoi indisponible ici (aperçu, ou artefact non publié)"); return; }
    if (!this.zip) { this.fail("aucun ZIP à envoyer : exportez d’abord le jeu de photos"); return; }
    if (!/^(blob:|data:application\/zip)/.test(this.zip.url) && !this.zip.blob) { this.fail("source : seul un ZIP produit dans la page est envoyé"); return; }
    this.busy = true;
    this.stopPolling();
    this.abort?.abort();
    const abort = new AbortController();
    this.abort = abort;
    try {
      const blob = this.zip.blob ?? (await (await fetch(this.zip.url)).blob());
      if (blob.size > MAX_ZIP_BYTES) throw new Error(`ZIP trop lourd (${Math.round(blob.size / 1e6)} Mo, 160 Mo au plus) : moins de photos`);
      this.state = { ...emptyState(), status: "uploading", label: LABELS.uploading };
      this.publish();
      const st = await client.upload(blob, (r) => {
        this.state = { ...this.state, uploaded: r, progress: overallProgress("uploading", r, 0) };
        this.publish();
      }, abort.signal);
      this.remember(st.id);
      this.apply(client, st);
    } catch (e) {
      if (!abort.signal.aborted) this.fail(e instanceof Error ? e.message : String(e));
    } finally {
      this.busy = false;
    }
  }

  /** Oublie la tâche suivie (le serveur la supprime de lui-même à expiration). */
  forget(): void {
    this.stopPolling();
    this.abort?.abort();
    this.remember(null);
    this.state = emptyState();
    this.publish();
  }

  private resume(): void {
    if (this.state.id || this.busy) return;
    let id: string | null = null;
    try { id = globalThis.localStorage?.getItem(this.storageKey) ?? null; } catch { id = null; }
    const client = this.client();
    if (!id || !ID.test(id) || !client) return;
    this.state = { ...this.state, id, status: "queued", label: LABELS.queued };
    this.publish();
    void this.refresh(client, id);
  }

  private remember(id: string | null): void {
    try {
      if (id) globalThis.localStorage?.setItem(this.storageKey, id);
      else globalThis.localStorage?.removeItem(this.storageKey);
    } catch { /* stockage indisponible : pas de reprise */ }
  }

  private async refresh(client: ReconstructClient, id: string): Promise<void> {
    try {
      this.apply(client, await client.status(id));
    } catch (e) {
      if (e instanceof ReconstructApiError && e.status === 404) {
        this.remember(null);
        this.state = { ...emptyState(), status: "expired", label: LABELS.expired, error: e.message };
        this.publish();
        return;
      }
      // erreur réseau passagère : on réessaie plus tard
      this.schedule(client, id, Math.max(DEFAULT_POLL_MS, this.pollMs() * 3));
    }
  }

  private apply(client: ReconstructClient, st: ReconstructionStatus): void {
    const status: ReconstructPhase = st.state;
    const step = st.step ?? null;
    const uploaded = status === "uploading" ? (st.parts ? (st.received ?? 0) / st.parts : 0) : 1;
    const done = status === "done";
    const files = new Set(st.files ?? []);
    const pointsUrl = done && files.has("points.ply") ? client.fileUrl(st.id, "points.ply") : "";
    const datasetUrl = done && files.has("dataset.zip") ? client.fileUrl(st.id, "dataset.zip") : "";
    const short = st.id.slice(0, 8);
    this.state = {
      status,
      step,
      label: labelOf(status, step),
      progress: overallProgress(status, uploaded, st.progress ?? 0),
      uploaded,
      position: st.position ?? null,
      images: st.images ?? null,
      placed: st.placed ?? null,
      stats: st.stats ?? null,
      error: st.error ?? null,
      id: st.id,
      expiresAt: st.expiresAt ?? null,
      asset: pointsUrl ? { kind: "splat", format: "ply", url: pointsUrl, name: `reconstruction-${short}-points.ply`, flip: true } : null,
      points: pointsUrl ? { url: pointsUrl, name: `reconstruction-${short}-points.ply`, mime: "application/octet-stream" } : null,
      dataset: datasetUrl ? { url: datasetUrl, name: `reconstruction-${short}-colmap.zip`, mime: "application/zip" } : null,
    };
    this.publish();
    if (status === "queued" || status === "running" || status === "uploading") this.schedule(client, st.id, this.pollMs());
    else this.stopPolling();
  }

  private pollMs(): number {
    return Math.max(1000, Math.min(60000, Number(this.poll) || DEFAULT_POLL_MS));
  }

  private schedule(client: ReconstructClient, id: string, ms: number): void {
    this.stopPolling();
    if (!this.isConnected) return;
    this.timer = setTimeout(() => { this.timer = null; void this.refresh(client, id); }, ms);
  }

  private stopPolling(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private fail(message: string): void {
    this.state = { ...this.state, status: "error", label: LABELS.error, error: message };
    this.publish();
  }

  private publish(): void {
    set(this.out, { ...this.state });
  }
}
