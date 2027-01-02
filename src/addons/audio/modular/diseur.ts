/**
 * Voix générées à partir d'un texte, pour les modules ROBOT (VOIX autre que Robot) et SINGER (phrases de synthèse).
 *
 * Le modèle tourne dans la page, par le service de l'addon `hugging-face-infer` (raccourci de modèle donné par
 * l'attribut `voice`). Rien ne se télécharge sans accord. Sans accord, sans modèle ou en cas de panne, rien ne
 * change : le robot et les phrases enregistrées chantent comme avant.
 */
import { prepare, voiceNotes, voicePitch, type Take } from "./bank";

type Phase = "idle" | "checking" | "awaiting-consent" | "declined" | "downloading" | "loading" | "ready" | "error" | "unsupported";
type ModelState = { phase: Phase; size: { totalBytes: number | null } | null; progress?: { percent: number }; error?: { code: string; message: string } };
/** Ce qu'on utilise du registre de `hugging-face-infer` (déposé sur `globalThis`, jamais embarqué ici). */
export type Registry = {
  hasModel(alias: string): boolean;
  model(alias: string): { repo: string; revision: string; sizeBytes?: number };
  state(alias: string): ModelState;
  subscribe(alias: string, f: (s: ModelState) => void): () => void;
  storedConsent(alias: string): "accepted" | "declined" | null;
  accept(alias: string): void;
  decline(alias: string): void;
  ensureLoaded(alias: string, policy: "manual" | "first-use"): Promise<void>;
  run(request: { alias: string; inputs: unknown[]; call: Record<string, unknown>; batch: boolean }, timeoutMs: number): Promise<unknown[]>;
};
type Shared = { getHuggingFaceRegistry(): Registry | null; onHuggingFaceConfig(f: () => void): () => void };

/** Choix du module ROBOT, puis rang de la voix dans le modèle. */
export const VOICES = ["Robot", "Femme 1", "Femme 2", "Femme 3", "Femme 4", "Femme 5", "Homme 1", "Homme 2", "Homme 3", "Homme 4", "Homme 5"];
const PRESET = ["F1", "F2", "F3", "F4", "F5", "M1", "M2", "M3", "M4", "M5"];

/** `off` : pas de modèle dans cette page ; `ask` : accord à demander ; `no` : refusé ; `get` : téléchargement ; `wake` : mise en route. */
export type VoicePhase = "off" | "ask" | "no" | "get" | "wake" | "ready" | "error";
export type VoiceState = { phase: VoicePhase; percent: number; mb: number; wanted: boolean; busy: boolean };

const KEEP = 16;

export class Speaker {
  private registry: Registry | null = null;
  private off: (() => void)[] = [];
  private made = new Map<string, Promise<Take>>();
  /** Phrases en cours de calcul. */
  busy = 0;

  constructor(
    private readonly alias: string,
    private readonly changed: () => void,
    shared: Shared | undefined = (globalThis as { __creativeStackHuggingFace?: Shared }).__creativeStackHuggingFace,
  ) {
    const reach = () => {
      const r = shared?.getHuggingFaceRegistry() ?? null;
      if (!r || r === this.registry || !r.hasModel(alias)) return;
      this.registry = r;
      this.off.push(r.subscribe(alias, () => this.changed()));
    };
    if (shared) this.off.push(shared.onHuggingFaceConfig(reach));
    reach();
  }

  dispose(): void {
    for (const f of this.off) f();
    this.off = [];
    this.registry = null;
  }

  state(wanted: boolean): VoiceState {
    const r = this.registry;
    const s = r?.state(this.alias);
    const bytes = s?.size?.totalBytes ?? r?.model(this.alias).sizeBytes ?? 0;
    const kept = r?.storedConsent(this.alias);
    const phase: VoicePhase = !r || !s ? "off" : s.phase === "ready" ? "ready" : s.phase === "error" || s.phase === "unsupported" ? "error" : s.phase === "downloading" ? "get" : s.phase === "loading" ? "wake" : s.phase === "declined" || kept === "declined" ? "no" : kept === "accepted" ? "wake" : "ask";
    return { phase, percent: Math.round(s?.progress?.percent ?? 0), mb: Math.round(bytes / 1e6), wanted, busy: this.busy > 0 };
  }

  get ready(): boolean {
    return this.registry?.state(this.alias).phase === "ready";
  }

  /** L'utilisateur accepte : le modèle se télécharge maintenant. */
  accept(): void {
    this.registry?.accept(this.alias);
    this.registry?.ensureLoaded(this.alias, "manual").catch(() => undefined);
    this.changed();
  }

  /** L'utilisateur refuse : retenu, plus rien n'est demandé. */
  decline(): void {
    this.registry?.decline(this.alias);
    this.changed();
  }

  /** Accord déjà donné une autre fois : le modèle se remet en route tout seul quand un morceau en a besoin. */
  wake(): void {
    const r = this.registry;
    if (r && r.storedConsent(this.alias) === "accepted" && ["idle", "checking"].includes(r.state(this.alias).phase)) r.ensureLoaded(this.alias, "first-use").catch(() => undefined);
  }

  /** Le texte dit par la voix demandée, prêt à être chanté. `voice` : 1 à 10, rang dans `VOICES`. */
  sung(text: string, english: boolean, voice: number, ac: BaseAudioContext): Promise<Take> {
    const preset = PRESET[(((Math.round(voice) - 1) % 10) + 10) % 10];
    const key = `${ac.sampleRate}/${english}/${preset}/${text}`;
    let p = this.made.get(key);
    if (!p) {
      this.busy++;
      this.changed();
      p = this.make(text, english, preset, ac.sampleRate).finally(() => {
        this.busy--;
        this.changed();
      });
      p.catch(() => this.made.delete(key));
      if (this.made.size >= KEEP) this.made.delete(this.made.keys().next().value!);
    } else this.made.delete(key);
    this.made.set(key, p);
    return p;
  }

  private async make(text: string, english: boolean, preset: string, sr: number): Promise<Take> {
    const r = this.registry;
    if (!r) throw new Error("pas de modèle de voix");
    const { repo, revision } = r.model(this.alias);
    const lang = english ? "en" : "fr";
    // une ponctuation finale : sans elle, la dernière syllabe est avalée
    const said = `<${lang}>${text.replace(/[<>]/g, " ").trim().replace(/([^.!?…])$/, "$1.")}</${lang}>`;
    // un peu plus lent que la parole : les syllabes ont le temps d'être chantées
    const call = { speaker_embeddings: `https://huggingface.co/${repo}/resolve/${revision}/voices/${preset}.bin`, num_inference_steps: 8, speed: 0.92 };
    const [out] = (await r.run({ alias: this.alias, inputs: [said], call, batch: false }, 120_000)) as [{ audio: Float32Array; sampling_rate: number }];
    return takeOf(out.audio, out.sampling_rate, sr, `Supertonic 2 · Supertone, OpenRAIL-M`, `https://huggingface.co/${repo}`);
  }
}

/** Une phrase générée devient une prise à chanter : hauteur mesurée, une note par voyelle. */
export function takeOf(audio: Float32Array, from: number, sr: number, title: string, url: string): Take {
  let top = 0;
  for (const v of audio) {
    if (!Number.isFinite(v)) throw new Error("voix illisible");
    top = Math.max(top, Math.abs(v));
  }
  if (audio.length < from * 0.2 || top < 0.01) throw new Error("voix muette");
  const x = resample(audio, from, sr);
  const { data, cuts } = prepare([x], sr, [0, x.length / sr]);
  const heard = voicePitch(data, sr);
  const notes = voiceNotes(data, cuts, heard, sr);
  if (!notes.length) throw new Error("aucune syllabe entendue");
  return { data, cuts, ...heard, notes, tail: true, title, by: "", url };
}

/** Changement de cadence, interpolation de degré 3 (la voix n'a presque rien au-delà de 16 kHz). */
export function resample(x: Float32Array, from: number, to: number): Float32Array {
  if (from === to) return x;
  const k = from / to;
  const out = new Float32Array(Math.floor(x.length / k));
  for (let i = 0; i < out.length; i++) {
    const p = i * k;
    const j = Math.floor(p);
    const t = p - j;
    const a = x[j - 1] ?? 0;
    const b = x[j] ?? 0;
    const c = x[j + 1] ?? 0;
    const d = x[j + 2] ?? 0;
    out[i] = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  }
  return out;
}
