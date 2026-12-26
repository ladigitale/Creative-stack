/**
 * AudioEngine : un seul AudioContext par page, partagé par tous les addons
 * (et par tous les bundles autonomes, via un singleton sur `window`).
 *
 * - créé et repris dans le geste utilisateur lui-même (exigence iOS Safari) ;
 * - master : volume → limiteur (toujours actif) → sortie ;
 * - suspendu quand l'onglet est caché, sauf `background` ;
 * - état publié dans le DataProvider `audio`.
 */
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";

export type AudioEngineState = {
  supported: boolean;
  /** Le navigateur a autorisé le son. */
  ready: boolean;
  state: string;
  sampleRate: number;
  /** Latence de sortie estimée en s (pour caler un visuel sur le son entendu). */
  latencyS: number;
  volume: number;
  muted: boolean;
};

type ContextFactory = () => BaseAudioContext;
type Listener = (engine: AudioEngine) => void;

const GLOBAL_KEY = "__creativeStackAudioEngine";
const GESTURES = ["pointerdown", "keydown", "touchend"] as const;
export const AUDIO_DP = "audio";

function nativeCtor(): (new (options?: AudioContextOptions) => AudioContext) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    AudioContext?: new (options?: AudioContextOptions) => AudioContext;
    webkitAudioContext?: new (options?: AudioContextOptions) => AudioContext;
  };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

function native(wish: AudioContextOptions): AudioContext {
  const Ctor = nativeCtor()!;
  try {
    return new Ctor(wish);
  } catch {
    // fréquence refusée par l'appareil
    return new Ctor({ latencyHint: wish.latencyHint });
  }
}

export class AudioEngine {
  private static factory: ContextFactory | null = null;
  private static wish: AudioContextOptions = { latencyHint: "interactive" };

  /** Réglages du contexte, à donner avant le premier geste ; sans effet une fois le son lancé. */
  static prefer(options: AudioContextOptions): void {
    AudioEngine.wish = { ...AudioEngine.wish, ...options };
  }

  /** Moteur de la page (créé au premier appel). */
  static get(): AudioEngine {
    const w = (typeof window !== "undefined" ? window : globalThis) as unknown as Record<string, AudioEngine | undefined>;
    let engine = w[GLOBAL_KEY];
    if (!engine) {
      engine = new AudioEngine();
      w[GLOBAL_KEY] = engine;
    }
    return engine;
  }

  /** Tests : impose une fabrique de contexte (OfflineAudioContext, faux contexte…). */
  static setContextFactory(factory: ContextFactory | null): void {
    AudioEngine.factory = factory;
  }

  /** Tests : détruit le moteur courant. */
  static reset(): void {
    const w = (typeof window !== "undefined" ? window : globalThis) as unknown as Record<string, AudioEngine | undefined>;
    w[GLOBAL_KEY]?.dispose();
    delete w[GLOBAL_KEY];
  }

  private ac: BaseAudioContext | null = null;
  private masterIn: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private listeners = new Set<Listener>();
  private unlocked = false;
  private volume = 0.8;
  private muted = false;
  private keep = false;

  private constructor() {
    if (typeof window === "undefined") return;
    for (const ev of GESTURES) window.addEventListener(ev, this.onGesture, { capture: true, passive: true });
    document.addEventListener("visibilitychange", this.onVisibility);
    this.publish();
  }

  /** Le son continue page cachée ou écran éteint. */
  get background(): boolean {
    return this.keep;
  }
  set background(on: boolean) {
    this.keep = on;
    if (typeof document !== "undefined" && document.hidden) this.onVisibility();
  }

  get supported(): boolean {
    return Boolean(AudioEngine.factory || nativeCtor());
  }

  get ready(): boolean {
    return this.unlocked;
  }

  /** Contexte audio (null avant le premier geste). */
  get context(): BaseAudioContext | null {
    return this.ac;
  }

  /** Entrée du master (null avant le premier geste). */
  get master(): AudioNode | null {
    return this.masterIn;
  }

  /** Sortie finale (après le limiteur) : à brancher sur un enregistreur pour capter ce qu'on entend. */
  get output(): AudioNode | null {
    return this.limiter;
  }

  /** Appelé à chaque changement (déverrouillage, état, volume). Retourne la désinscription. */
  onChange(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Crée et reprend le contexte. À appeler depuis un geste utilisateur. */
  unlock(): Promise<void> {
    if (!this.ac) {
      const make = AudioEngine.factory ?? (() => native(AudioEngine.wish));
      if (!AudioEngine.factory && !nativeCtor()) return Promise.resolve();
      this.ac = make();
      this.buildMaster();
      (this.ac as AudioContext).onstatechange = () => this.refresh();
    }
    const ac = this.ac as AudioContext;
    // resume() appelé de façon synchrone dans le geste (iOS).
    const resumed =
      ac.state !== "running" && typeof ac.resume === "function" && !(typeof document !== "undefined" && document.hidden)
        ? ac.resume().catch(() => undefined)
        : Promise.resolve();
    return resumed.then(() => this.refresh());
  }

  setMaster(opts: { volume?: number; muted?: boolean }): void {
    if (typeof opts.volume === "number" && Number.isFinite(opts.volume)) {
      this.volume = Math.min(1, Math.max(0, opts.volume));
    }
    if (typeof opts.muted === "boolean") this.muted = opts.muted;
    this.applyMaster();
    this.emit();
  }

  /* ---------------------------------------------------------------- */
  /* AudioWorklet (modules de patch phase 6)                           */
  /* ---------------------------------------------------------------- */

  private static workletUrl: string | null = null;
  /** Délai maximal de chargement des processeurs AudioWorklet avant repli natif (ms). */
  static workletTimeoutMs = 4000;
  private worklet: { ctx: BaseAudioContext; state: "loading" | "ready" | "failed"; promise: Promise<boolean>; error: string | null } | null = null;

  /** URL du fichier de processeurs (posée par l'addon audio ; surchargeable : CDN, hôte propre). */
  static setWorkletUrl(url: string | null): void {
    AudioEngine.workletUrl = url;
  }

  /** État des processeurs AudioWorklet pour le contexte courant. */
  get workletState(): "idle" | "loading" | "ready" | "failed" {
    if (!this.ac || !this.worklet || this.worklet.ctx !== this.ac) return "idle";
    return this.worklet.state;
  }

  get workletError(): string | null {
    return this.worklet?.ctx === this.ac ? (this.worklet?.error ?? null) : null;
  }

  /**
   * Charge les processeurs dans le contexte (une fois). Résout false si impossible
   * (navigateur sans AudioWorklet, CSP qui refuse le fichier…) : les modules
   * passent alors sur leur version native approchée.
   */
  loadWorklets(): Promise<boolean> {
    const ac = this.ac;
    if (!ac) return Promise.resolve(false);
    if (this.worklet?.ctx === ac) return this.worklet.promise;
    const override = typeof window !== "undefined" ? (window as unknown as { __creativeStackWorkletUrl?: string }).__creativeStackWorkletUrl : undefined;
    const url = override || AudioEngine.workletUrl;
    const entry: { ctx: BaseAudioContext; state: "loading" | "ready" | "failed"; promise: Promise<boolean>; error: string | null } = {
      ctx: ac,
      state: "loading",
      error: null,
      promise: Promise.resolve(false),
    };
    const worklet = (ac as AudioContext).audioWorklet;
    if (!worklet || typeof worklet.addModule !== "function" || !url) {
      entry.state = "failed";
      entry.error = !url ? "processeurs AudioWorklet introuvables" : "AudioWorklet non disponible dans ce navigateur";
    } else {
      // Un chargement qui ne répond pas (fichier bloqué sans erreur, contexte figé…) ne doit pas
      // laisser les instruments muets : au-delà du délai, repli natif ; un chargement tardif reste ignoré.
      let timer: ReturnType<typeof setTimeout> | undefined;
      const timeout = new Promise<"timeout">((resolve) => {
        timer = setTimeout(() => resolve("timeout"), AudioEngine.workletTimeoutMs);
      });
      entry.promise = Promise.race([worklet.addModule(url).then(() => "ok" as const), timeout]).then(
        (r) => {
          clearTimeout(timer);
          if (r === "timeout") {
            entry.state = "failed";
            entry.error = `AudioWorklet : pas de réponse après ${AudioEngine.workletTimeoutMs} ms`;
          } else {
            entry.state = "ready";
          }
          this.emit();
          return entry.state === "ready";
        },
        (e: unknown) => {
          clearTimeout(timer);
          entry.state = "failed";
          entry.error = `AudioWorklet refusé (${e instanceof Error ? e.message : String(e)})`;
          this.emit();
          return false;
        },
      );
    }
    this.worklet = entry;
    return entry.promise;
  }

  /** Écart lissé performance.now − currentTime (ms) : correspondance stable entre les deux horloges. */
  private perfOffset: number | null = null;

  private clockOffset(): number | null {
    const ac = this.ac as AudioContext | null;
    if (!ac) return null;
    const ts = typeof ac.getOutputTimestamp === "function" ? ac.getOutputTimestamp() : null;
    // instant où sort l'échantillon `contextTime` : la latence de sortie est comprise
    const raw =
      ts && ts.contextTime && ts.performanceTime
        ? ts.performanceTime - ts.contextTime * 1000
        : performance.now() - ac.currentTime * 1000 + this.getState().latencyS * 1000;
    // lissage : les relevés tremblent d'environ 1 ms ; un saut net (changement de sortie) est repris tel quel
    if (this.perfOffset === null || Math.abs(raw - this.perfOffset) > 15) this.perfOffset = raw;
    else this.perfOffset += (raw - this.perfOffset) * 0.02;
    return this.perfOffset;
  }

  /**
   * Instant audio (currentTime) dont le son est entendu à l'instant `perfMs`
   * (horloge performance.now, celle des messages MIDI). Sert à caler le son
   * sur un appareil externe. null sans contexte.
   */
  ctxTimeAtPerf(perfMs: number): number | null {
    const off = this.clockOffset();
    return off === null ? null : (perfMs - off) / 1000;
  }

  /** Inverse de `ctxTimeAtPerf` : instant performance.now où le son programmé à `when` sera entendu. */
  perfAtCtxTime(when: number): number | null {
    const off = this.clockOffset();
    return off === null ? null : when * 1000 + off;
  }

  getState(): AudioEngineState {
    const ac = this.ac as AudioContext | null;
    return {
      supported: this.supported,
      ready: this.unlocked,
      state: ac?.state ?? "closed",
      sampleRate: ac?.sampleRate ?? 0,
      latencyS: (ac?.outputLatency || 0) + (ac?.baseLatency || 0),
      volume: this.volume,
      muted: this.muted,
    };
  }

  private buildMaster(): void {
    const ac = this.ac!;
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.001;
    limiter.release.value = 0.1;
    limiter.connect(ac.destination);
    const master = ac.createGain();
    master.connect(limiter);
    this.limiter = limiter;
    this.masterIn = master;
    this.applyMaster(true);
  }

  private applyMaster(immediate = false): void {
    const g = this.masterIn?.gain;
    if (!g || !this.ac) return;
    const target = this.muted ? 0 : this.volume;
    if (immediate) g.setValueAtTime(target, this.ac.currentTime);
    else g.setTargetAtTime(target, this.ac.currentTime, 0.02);
  }

  private refresh(): void {
    const running = (this.ac as AudioContext | null)?.state === "running" || (this.ac !== null && !("resume" in this.ac));
    if (running && !this.unlocked) {
      this.unlocked = true;
      if (typeof window !== "undefined") {
        for (const ev of GESTURES) window.removeEventListener(ev, this.onGesture, { capture: true });
      }
    }
    this.emit();
  }

  private emit(): void {
    for (const l of [...this.listeners]) {
      try {
        l(this);
      } catch (e) {
        console.warn("[creative-stack] AudioEngine listener", e);
      }
    }
    this.publish();
  }

  private publish(): void {
    try {
      set(AUDIO_DP, this.getState());
    } catch {
      /* DataProvider indisponible (tests purs) */
    }
  }

  private onGesture = (): void => {
    void this.unlock();
  };

  private onVisibility = (): void => {
    const ac = this.ac as AudioContext | null;
    if (!ac || typeof ac.suspend !== "function") return;
    if (document.hidden && !this.keep) void ac.suspend().then(() => this.emit());
    else if (this.unlocked) void ac.resume().then(() => this.emit());
  };

  private dispose(): void {
    if (typeof window !== "undefined") {
      for (const ev of GESTURES) window.removeEventListener(ev, this.onGesture, { capture: true });
      document.removeEventListener("visibilitychange", this.onVisibility);
    }
    const ac = this.ac as AudioContext | null;
    if (ac && typeof ac.close === "function") void ac.close().catch(() => undefined);
    this.limiter?.disconnect();
    this.ac = null;
    this.masterIn = null;
    this.limiter = null;
    this.listeners.clear();
  }
}

/** Résout une référence de flux : `master`, `#id` (élément exposant getAudioInput/getAudioOutput). */
export function resolveAudioElement(host: Element, ref: string): Element | null {
  const id = ref.trim().replace(/^#/, "");
  if (!id || id === "master") return null;
  const root = host.getRootNode() as Document | ShadowRoot;
  return (root.getElementById?.(id) ?? document.getElementById(id)) as Element | null;
}

/**
 * Sortie d'un nœud vers UNE destination, changeable sans toucher aux autres
 * branchements du nœud (un analyseur ou un enregistreur peut s'y être abonné :
 * `node.disconnect()` sans argument les couperait aussi).
 */
export class AudioRoute {
  private dest: AudioNode | null = null;

  constructor(readonly node: AudioNode) {}

  to(dest: AudioNode | null): void {
    if (dest === this.dest) return;
    if (this.dest) {
      try {
        this.node.disconnect(this.dest);
      } catch {
        /* déjà débranché */
      }
    }
    this.dest = dest;
    if (dest) this.node.connect(dest);
  }
}
