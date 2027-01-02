import { LitElement, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { AudioEngine, AudioRoute, resolveAudioElement } from "../../../shared/audio/engine";
import { isAudioSink, type SonicAudioSource } from "../../../shared/audio/contracts";
import { listenDp } from "../../../shared/audio/dp";
import { BackgroundAudio } from "../../../shared/audio/background";
import { dispatch, nodeOf } from "../../interactive";
import { SonicMidi } from "../midi";
import { encode, type MidiMessage } from "../midi/core";
import { readRack, toGraph, type Rack, steadyOptions } from "./core";
import { syllables } from "./speech";
import { loadSung, loadTake, SPOKEN, sungKey, takeKey, type Take } from "./bank";
import { Speaker, type VoiceState } from "./diseur";
import { SAID } from "./paroles";
import { loadPlayed, playedKey, type Played } from "./played";
import { loadVoices, voiceKey, voicesOf } from "./voix";
import { macroValue, type Macro } from "./macro";
import "../patch";

export type ModularState = {
  status: "idle" | "ready" | "error" | "unsupported";
  error: string | null;
  modules: number;
  cables: number;
  playing: boolean;
  /** Sons chargés pour ce patch (modules SAMPLE, GRAINS SON, SCRATCH) : à citer. */
  samples: { title: string; by: string; url: string; kind: SoundKind }[];
  /** Tableaux montrés par le module ART : auteur et licence à citer. */
  photos: { title: string; by: string; license: string; url: string }[];
  /** Sons encore en route. */
  loading: number;
  /** Fins entendues depuis le début de ce morceau (module RÉCIT) : 0 tant qu'il n'est pas fini. */
  ends: number;
  /** Voix générée à partir d'un texte : accord, téléchargement (pour cent, Mo), et si le patch en a l'usage. */
  voice: VoiceState;
};

/** D'où vient un son : pour ranger les crédits. */
export type SoundKind = "voix" | "parole" | "musique" | "nature" | "lieu" | "instrument";
export const soundKind = (key: number): SoundKind => {
  if (key >= voiceKey(0)) return "voix";
  if (key >= playedKey(0)) return "instrument";
  const k = Math.floor((key % 100_000) / 1000);
  if (k === SPOKEN) return "parole";
  return [0, 12].includes(k) ? "voix" : [1, 6, 11].includes(k) ? "musique" : [2, 9, 10].includes(k) || k >= 13 ? "nature" : "lieu";
};

const SCOPE = 64;
/** Message du processeur vers le MIDI : nature, module, échantillon dans le bloc, puis trois ou quatre valeurs (voir `emit`). */
type Emitted = [kind: number, id: string, at: number, a: number, b: number, c: number, d: number];

/**
 * Synthé modulaire : jusqu'à 128 modules élémentaires (VCO, VCF, VCA, ADSR, S&H, horloges, logique…) reliés par
 * des câbles, calculés échantillon par échantillon dans un seul processeur audio. Le patch vient du
 * DataProvider `rack` ; le changer (câble, module, potard) ne coupe jamais le son, et les boucles sont permises.
 */
@customElement("sonic-modular")
export class SonicModular extends LitElement implements SonicAudioSource {
  static styles = css`
    :host { display: none; }
  `;

  /** DataProvider du patch `{modules, cables, playing}`. */
  @property({ type: String }) rack = "";
  /** `master` (défaut), `none` ou `#id` d'un composant qui reçoit du son. */
  @property({ type: String }) output = "master";
  @property({ type: Number }) gain = 0.8;
  /** Un circuit qui gagne ou perd des modules attend la fin de la mesure (premier module CLOCK). */
  @property({ type: Boolean }) quantize = false;
  /** Le son passe avant la réactivité : plus de réserve contre les craquements, et calcul allégé sur écran tactile. */
  @property({ type: Boolean }) steady = false;
  /** Titre montré sur l'écran verrouillé : le son continue page cachée ou écran éteint. */
  @property({ type: String }) background = "";
  /** Actions envoyées au store `rack` par l'écran verrouillé : lecture ou pause, et suivant. */
  @property({ type: String, attribute: "background-play" }) backgroundPlay = "";
  @property({ type: String, attribute: "background-next" }) backgroundNext = "";
  /** DataProvider où publier l'image à distance (`share` d'un `sonic-p2p`) : circuit d'image et tensions, ~20 fois par seconde. */
  @property({ type: String }) cast = "";
  /** Images reçues d'un autre `sonic-modular` (`<id>Peers` d'un `sonic-p2p`) : pas de son, `rack` ignoré. */
  @property({ type: String }) remote = "";
  /** `#id` d'un `sonic-midi` : modules NOTE, CC, BEND, CLOCK, PATT. */
  @property({ type: String }) midi = "";
  /** `#id` d'un `sonic-mic` (ou d'une autre source) : module AUDIO IN. */
  @property({ type: String }) input = "";
  /**
   * Raccourcis de modèles de voix (`hugging-face-infer`), du préféré au dernier recours, séparés par des espaces : ROBOT (VOIX autre que Robot) et les phrases de synthèse de SINGER
   * sont alors chantés par une voix générée, si l'utilisateur accepte le téléchargement (`voice-control`).
   */
  @property({ type: String }) voice = "";
  /** DataProvider `{yes, no}` : compteurs, l'utilisateur accepte ou refuse la voix générée. */
  @property({ type: String, attribute: "voice-control" }) voiceControl = "";
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";

  private speaker: Speaker | null = null;
  private offVoice: (() => void) | null = null;
  /** Phrases générées demandées : clé de la banque, ce qui est dit, et la prise quand elle est là. */
  private real = new Map<number | string, { want: string; take?: Take }>();
  private port: SonicMidi | null = null;
  private offClock: (() => void) | null = null;
  /** Source audio branchée sur le processeur. */
  private feed: AudioNode | null = null;
  /** Notes envoyées, pas encore relâchées, par module. */
  private sounding = new Map<string, Set<string>>();
  /** Modules CLOCK OUT dont l'horloge est partie. */
  private ticking = new Set<string>();
  private starts = 0;

  private patch: Rack = readRack(null);
  private node: AudioWorkletNode | null = null;
  private out: GainNode | null = null;
  private route: AudioRoute | null = null;
  private stop: (() => void) | null = null;
  private unsubscribe: (() => void) | null = null;
  private wired = "";
  private params = "";
  private error: string | null = null;
  /** Numéro du dernier circuit envoyé et du dernier que le processeur dit avoir reçu. */
  private sent = 0;
  private heard = 0;
  private behind: BackgroundAudio | null = null;
  private watch: ReturnType<typeof setTimeout> | null = null;
  private restarts = 0;
  private lastState = "";
  /** Sons envoyés au processeur, et ceux qui arrivent, par prise. */
  private photos: ModularState["photos"] = [];
  private ends = 0;
  private bank = new Map<number, Take | null>();
  private said = new Map<string, string>();
  private asking: ReturnType<typeof setTimeout> | null = null;
  private speaking: ReturnType<typeof setTimeout> | null = null;
  private tensions = new Map<string, Float32Array>();
  /** Potard tenu, pas encore dans le patch. */
  private held = new Map<string, number[]>();
  /** Écrans de façade à remplir par `sonic-modular-screen` (modules d'image visibles). */
  readonly faces = new Map<string, HTMLCanvasElement>();
  /** Macro bougée (geste, MIDI) ; appelé aussi quand `picking` ou `focus` change. */
  readonly onMacro = new Set<(moved: Macro | null) => void>();
  /** Choix d'un potard en cours : le prochain touché dans le rack est donné ici. */
  picking: ((id: string, index: number) => void) | null = null;
  /** Macro ouverte : ses potards sont marqués dans le rack. */
  focused = "";
  /** Macros bougées, pas encore dans le patch. */
  private moved = new Map<string, number>();
  /** `now: true` dans le patch : demandé par un geste, il n'attend pas la mesure malgré `quantize`. */
  private hurry = false;
  private casting: { last: number; full: number; n: number; key: string; timer: ReturnType<typeof setInterval> | null } = { last: 0, full: 0, n: 0, key: "", timer: null };
  /** Tensions reçues à distance : glissent de l'une à l'autre entre deux messages. */
  private glide: { from: Map<string, number[]>; to: Map<string, number[]>; at: number; gap: number; n: number } | null = null;
  private traces = new Map<string, Float32Array>();
  /** Appelé à chaque relevé des écrans (~25 fois par seconde). */
  readonly onTraces = new Set<() => void>();

  connectedCallback(): void {
    super.connectedCallback();
    if (this.steady) AudioEngine.prefer(steadyOptions());
    this.bind();
    this.startCast();
    this.stayAwake();
    this.unsubscribe = AudioEngine.get().onChange(() => this.ensure());
    this.ensure();
    this.reachVoice();
  }

  disconnectedCallback(): void {
    this.stop?.();
    this.stop = null;
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.behind?.dispose();
    this.behind = null;
    this.mute();
    this.drop();
    this.hold(null);
    if (this.casting.timer) clearInterval(this.casting.timer);
    this.casting.timer = null;
    this.out?.disconnect();
    this.out = this.route = null;
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string, unknown>): void {
    if ((changed.has("rack") && changed.get("rack") !== undefined) || (changed.has("remote") && changed.get("remote") !== undefined)) {
      if (this.remote) this.drop();
      this.bind();
      this.ensure();
    }
    if (changed.has("cast")) this.startCast();
    if (changed.has("voice") || changed.has("voiceControl")) this.reachVoice();
    if (changed.has("output")) this.connectOutput();
    if (changed.has("midi") || changed.has("input")) this.reach();
    if (changed.has("gain") && this.out) this.out.gain.setTargetAtTime(this.level(), this.out.context.currentTime, 0.02);
  }

  getAudioOutput(): AudioNode | null {
    return this.out;
  }

  /** Trace d'écran d'un module (64 points), null sans son. */
  trace(id: string): Float32Array | null {
    return this.traces.get(id) ?? null;
  }

  /** Règle un potard sans attendre le DataProvider (geste en cours). `index` : rang du potard. */
  turn(id: string, index: number, value: number): void {
    this.node?.port.postMessage({ k: "param", id, i: index, v: value });
    this.params = "";
    const m = this.patch.modules.find((x) => x.id === id);
    if (m?.def.family === "smp" && index < 2) {
      m.p[index] = value;
      this.fetchBank(350);
    }
    if (m?.def.image) this.held.set(id, (this.held.get(id) ?? m.p).map((v, i) => (i === index ? value : v)));
  }

  /** Bouge une macro (0..1) : ses potards suivent tout de suite ; l'enregistrer dans le patch revient à l'appelant. */
  moveMacro(id: string, v: number): void {
    const x = this.patch.macros.find((m) => m.id === id);
    if (!x) return;
    x.v = Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000;
    this.moved.set(id, x.v);
    this.applyMacro(x);
    for (const f of this.onMacro) f(x);
  }

  private applyMacro(x: Macro): void {
    for (const m of this.patch.modules)
      m.by.forEach((b, i) => {
        if (b?.x !== x) return;
        const n = macroValue(x, b.t, m.def.knobs[i], m.base[i]);
        if (n === m.p[i]) return;
        m.p[i] = n;
        if (!m.def.image) this.node?.port.postMessage({ k: "param", id: m.id, i, v: n });
        this.params = "";
      });
  }

  /** Prévient rack et macros d'un changement de choix ou de macro ouverte. */
  mark(focused: string, picking: ((id: string, index: number) => void) | null): void {
    this.focused = focused;
    this.picking = picking;
    for (const f of this.onMacro) f(null);
  }

  /** Patch lu (nouvel objet à chaque changement). */
  getRack(): Rack {
    return this.patch;
  }

  /** Réglages d'un module d'image, potard tenu compris. */
  knobs(id: string): number[] | null {
    return this.held.get(id) ?? null;
  }

  /** Tensions reçues par un module d'image. */
  tension(id: string): ArrayLike<number> {
    const g = this.glide;
    if (g) {
      const b = g.to.get(id);
      const a = g.from.get(id);
      if (!b || !a) return b ?? [];
      const t = Math.min(1, (performance.now() - g.at) / g.gap);
      return b.map((v, i) => (a[i] ?? v) + (v - (a[i] ?? v)) * t);
    }
    return this.tensions.get(id) ?? [];
  }

  /** Tensions rendues par le module EYE. */
  sense(id: string, values: number[]): void {
    this.node?.port.postMessage({ k: "sense", id, v: values });
  }

  /** Photos montrées par l'écran, à créditer. */
  cite(photos: readonly { title: string; by: string; license: string; url: string }[]): void {
    const list = [...new Map(photos.map((p) => [p.url, p])).values()].map(({ title, by, license, url }) => ({ title, by, license, url })).sort((a, b) => (a.title < b.title ? -1 : 1));
    if (list.length === this.photos.length && list.every((p, i) => p.url === this.photos[i].url)) return;
    this.photos = list;
    this.publish();
  }

  getState(): ModularState {
    const engine = AudioEngine.get();
    return {
      status: !engine.supported ? "unsupported" : this.error ? "error" : this.node ? "ready" : "idle",
      error: engine.supported ? this.error : "WebAudio indisponible dans ce navigateur",
      modules: this.patch.modules.length,
      cables: this.patch.cables.length,
      playing: this.patch.playing,
      samples: [
        ...[...this.bank].filter((x): x is [number, Take] => !!x[1]?.url && !this.real.get(x[0])?.take).map(([key, { title, by, url }]) => ({ title, by, url, kind: soundKind(key) })),
        ...[...new Map([...this.real.values()].flatMap(({ take }) => (take ? [[take.url, take] as const] : []))).values()].map(({ title, by, url }) => ({ title, by, url, kind: "parole" as const })),
      ],
      voice: this.speaker?.state(this.phrases().length > 0) ?? { phase: "off", percent: 0, mb: 0, wanted: false, busy: false, round: 0, why: "" },
      photos: this.photos,
      loading: [...this.bank.values()].filter((t) => t === null).length,
      ends: this.ends,
    };
  }

  /** Branche le modèle de voix et le DataProvider où l'utilisateur répond. */
  private reachVoice(): void {
    this.mute();
    if (!this.voice.trim() || this.remote.trim()) return;
    this.speaker = new Speaker(this.voice.trim(), () => {
      if (this.speaker?.ready) this.sayReal();
      else if (this.speaker?.state(false).phase === "no") this.hush();
      this.publish();
    });
    let seen: { yes?: unknown; no?: unknown } | null = null;
    if (this.voiceControl.trim())
      this.offVoice = listenDp(this.voiceControl.trim(), (v) => {
        const now = (v ?? {}) as { yes?: unknown; no?: unknown };
        // la valeur présente au chargement n'est pas une réponse
        if (seen && now.yes !== seen.yes && now.yes) this.speaker?.accept();
        else if (seen && now.no !== seen.no && now.no) this.speaker?.decline();
        seen = { yes: now.yes, no: now.no };
      });
    this.sayReal();
    this.publish();
  }

  private mute(): void {
    this.offVoice?.();
    this.offVoice = null;
    this.speaker?.dispose();
    this.speaker = null;
    this.real.clear();
  }

  /** L'utilisateur revient au robot : les phrases générées sont rendues. */
  private hush(): void {
    if (!this.real.size) return;
    const sung = [...this.real.keys()].filter((key): key is number => typeof key === "number");
    for (const key of this.real.keys()) this.node?.port.postMessage({ k: "bank", key });
    this.real.clear();
    for (const key of sung) this.bank.delete(key);
    if (sung.length) this.fetchBank();
  }

  /** Ce que le patch fait dire à une voix de synthèse. */
  private phrases(): { key: number | string; text: string; english: boolean; voice: number }[] {
    return this.patch.modules.flatMap((m): ReturnType<SonicModular["phrases"]> => {
      if (m.def.type === "robot" && m.p[9] > 0.5 && m.text?.trim()) return [{ key: `v${m.id}`, text: m.text, english: m.p[0] > 0.5, voice: m.p[9] }];
      if (m.def.type !== "chant" || Math.round(m.p[0]) !== SPOKEN) return [];
      const [lang, text] = SAID[Math.round(m.p[1]) % SAID.length];
      return [{ key: sungKey(m.p[0], m.p[1]), text, english: lang === 1, voice: 1 + (Math.round(m.p[1]) % 10) }];
    });
  }

  /** Demande les phrases du patch au modèle ; chacune remplace le robot ou la phrase enregistrée dès qu'elle est prête. */
  private sayReal(): void {
    const s = this.speaker;
    const node = this.node;
    if (!s || !node) return;
    const list = this.phrases();
    for (const key of this.real.keys())
      if (!list.some((x) => x.key === key)) {
        this.real.delete(key);
        if (typeof key === "string") node.port.postMessage({ k: "bank", key });
      }
    if (!list.length) return;
    if (!s.ready) return s.wake();
    for (const { key, text, english, voice } of list) {
      const want = `${english}/${voice}/${text}`;
      if (this.real.get(key)?.want === want) continue;
      const mine: { want: string; take?: Take } = { want };
      this.real.set(key, mine);
      s.sung(text, english, voice, node.context).then(
        (take) => {
          if (this.node !== node || this.real.get(key) !== mine) return;
          mine.take = take;
          const { data, cuts, f0, hop, mid, notes, tail } = take;
          node.port.postMessage({ k: "bank", key, data, cuts, f0, hop, mid, notes, tail });
          this.publish();
        },
        // panne : le robot garde sa place ; la phrase est redemandée si un autre modèle prend le relais
        () => {
          if (this.real.get(key) === mine && !s.ready) this.real.delete(key);
          this.publish();
        },
      );
    }
  }

  private stayAwake(): void {
    const title = this.background.trim();
    if (!title || this.behind || this.remote.trim()) return;
    const send = (type: string) => (type ? () => void dispatch(this.rack.trim(), { type }) : undefined);
    this.behind = new BackgroundAudio(title, { toggle: send(this.backgroundPlay), next: send(this.backgroundNext) });
    this.behind.play(this.patch.playing);
  }

  private level(): number {
    return Number.isFinite(this.gain) ? Math.min(2, Math.max(0, this.gain)) : 0.8;
  }

  private bind(): void {
    this.stop?.();
    this.stop = null;
    this.glide = null;
    if (this.remote.trim()) {
      this.stop = listenDp(this.remote.trim(), (v) => this.receive(v));
      return;
    }
    if (!this.rack.trim()) return;
    this.stop = listenDp(this.rack.trim(), (v) => {
      this.patch = readRack(v);
      this.hurry = (v as { now?: unknown } | null)?.now === true;
      this.held.clear();
      // geste en cours : le patch relu ne ramène pas la macro en arrière
      for (const [id, v] of this.moved) {
        const x = this.patch.macros.find((m) => m.id === id);
        if (!x || x.v === v) this.moved.delete(id);
        else {
          x.v = v;
          this.applyMacro(x);
        }
      }
      this.push();
    });
  }

  /* ---------------------------------------------------------------- */
  /* Image à distance                                                  */
  /* ---------------------------------------------------------------- */

  private startCast(): void {
    if (this.casting.timer) clearInterval(this.casting.timer);
    this.casting.timer = this.cast.trim() && this.isConnected ? setInterval(() => this.emit(), 500) : null;
  }

  /** Publie tensions et réglages ; le circuit d'image quand il change, puis toutes les deux secondes (nouvel écran, message perdu). */
  private emit(): void {
    const out = this.cast.trim();
    const now = performance.now();
    const c = this.casting;
    if (!out || now - c.last < 48) return;
    c.last = now;
    const { modules, cables } = this.patch;
    const image = new Set(modules.filter((m) => m.def.image).map((m) => m.id));
    const near = cables.filter((x) => image.has(nodeOf(x.to)));
    const feeds = new Set(near.map((x) => nodeOf(x.from)));
    const rack = { modules: modules.filter((m) => image.has(m.id) || feeds.has(m.id)).map((m) => ({ id: m.id, type: m.def.type })), cables: near };
    const key = JSON.stringify(rack);
    if (key !== c.key) {
      c.key = key;
      c.n++;
      c.full = now;
    }
    // un message peut en remplacer un autre avant l'envoi : le circuit reste joint un moment
    const full = now - c.full < 600;
    if (now - c.full > 2500) c.full = now;
    const cv: Record<string, number[]> = {};
    const k: Record<string, number[]> = {};
    for (const m of modules) {
      if (!m.def.image) continue;
      const t = this.tensions.get(m.id);
      if (t) cv[m.id] = Array.from(t, (v) => Math.round(v * 1000) / 1000);
      k[m.id] = this.held.get(m.id) ?? m.p;
    }
    set(out, { n: c.n, cv, k, ...(full ? { rack } : {}) });
  }

  private receive(peers: unknown): void {
    type Cast = { n: number; cv: Record<string, number[]>; k: Record<string, number[]>; rack?: unknown };
    const all = peers && typeof peers === "object" ? (Object.values(peers) as Cast[]) : [];
    const d = all.find((x) => x && typeof x === "object" && x.cv && x.k);
    if (!d) return;
    if (d.rack && d.n !== this.glide?.n) {
      this.patch = readRack(d.rack);
      this.held.clear();
      this.glide = { from: new Map(), to: new Map(), at: 0, gap: 50, n: d.n };
      this.publish();
    }
    const g = this.glide;
    if (!g || g.n !== d.n) return;
    const nums = (o: Record<string, number[]>) => new Map(Object.entries(o).filter(([, v]) => Array.isArray(v) && v.every(Number.isFinite)));
    const now = performance.now();
    const from = new Map([...g.to.keys()].map((id) => [id, Array.from(this.tension(id))]));
    const gap = Math.min(250, Math.max(30, now - g.at));
    this.glide = { from, to: nums(d.cv), at: now, gap: g.at ? g.gap + (gap - g.gap) * 0.2 : 50, n: d.n };
    for (const m of this.patch.modules) {
      const k = d.k[m.id];
      if (m.def.image && Array.isArray(k)) m.def.knobs.forEach((x, i) => Number.isFinite(k[i]) && (m.p[i] = Math.min(x.max, Math.max(x.min, k[i]))));
    }
  }

  /* ---------------------------------------------------------------- */
  /* MIDI et entrée audio                                              */
  /* ---------------------------------------------------------------- */

  /** Rejoint le MIDI et la source audio, qui peuvent arriver ou changer après le moteur. */
  private reach(): void {
    const el = this.midi && this.isConnected ? resolveAudioElement(this, this.midi) : null;
    this.hold(el instanceof SonicMidi ? el : null);
    const src = this.input && this.node && this.patch.modules.some((m) => m.def.type === "ain") ? resolveAudioElement(this, this.input) : null;
    const from = src && "getAudioOutput" in src ? (src as unknown as SonicAudioSource).getAudioOutput() : null;
    if (from === this.feed) return;
    this.unfeed();
    if (!from || from.context !== this.node?.context) return;
    from.connect(this.node);
    this.feed = from;
  }

  private unfeed(): void {
    try {
      if (this.feed && this.node) this.feed.disconnect(this.node);
    } catch {
      /* source déjà fermée */
    }
    this.feed = null;
  }

  private hold(port: SonicMidi | null): void {
    if (port === this.port) return;
    this.release();
    this.port?.onInput.delete(this.onMidi);
    this.port?.onTick.delete(this.onTick);
    this.offClock?.();
    this.offClock = null;
    this.port = port;
    if (!port) return;
    port.onInput.add(this.onMidi);
    port.onTick.add(this.onTick);
    this.offClock = port.onClock(({ type, perf, ticks, bpm }) => {
      if (type === "beat") return;
      if (type !== "stop") this.starts++;
      this.link({ run: type !== "stop", seen: true, starts: this.starts, ...(type === "stop" ? {} : { fresh: true, ...this.place(ticks, perf, bpm) }) });
    });
  }

  private link(v: Record<string, unknown>): void {
    this.node?.port.postMessage({ k: "link", v });
  }

  private onTick = (e: { running: boolean; ticks: number; bpm: number; perf: number }): void => {
    if (e.running) this.link({ run: true, seen: true, ...this.place(e.ticks, e.perf, e.bpm) });
  };

  /** Position en noires : le top qui suit le départ est le premier temps. */
  private place(ticks: number, perf: number, bpm: number) {
    return { beat: (ticks - 1) / 24, at: AudioEngine.get().ctxTimeAtPerf(perf) ?? 0, ...(bpm >= 20 && bpm <= 400 ? { bpm } : {}) };
  }

  private onMidi = (m: MidiMessage): void => {
    const e =
      m.kind === "noteOn" ? [1, m.ch, m.note, m.vel]
      : m.kind === "noteOff" ? [0, m.ch, m.note, 0]
      : m.kind === "cc" ? [m.cc === 120 || m.cc === 123 ? 5 : 2, m.ch, m.cc, m.value]
      : m.kind === "bend" ? [3, m.ch, 0, m.value]
      : m.kind === "pressure" ? [4, m.ch, 0, m.value]
      : null;
    if (e) this.node?.port.postMessage({ k: "midi", e });
  };

  /** Envoie au MIDI ce que les modules ont émis, à l'instant où le son correspondant s'entend. */
  private emitMidi(list: Emitted[], t: number, sr: number): void {
    const port = this.port;
    if (!port || !this.patch.playing) return;
    const engine = AudioEngine.get();
    for (const [kind, id, at, a, b, c, d] of list) {
      const when = engine.perfAtCtxTime(t + (at + (kind >= 7 ? a : 0)) / sr) ?? undefined;
      if (kind < 2) {
        const on = this.sounding.get(id) ?? new Set<string>();
        this.sounding.set(id, on);
        if (kind) on.add(`${a}.${b}`);
        else on.delete(`${a}.${b}`);
        port.send(kind ? encode.noteOn(a, b, c) : encode.noteOff(a, b), when);
      } else if (kind === 2) port.send(encode.cc(a, b, c / 127), when);
      else if (kind === 3) {
        const v = Math.min(16383, c);
        for (const [n, x] of [[99, d], [98, b], [6, v >> 7], [38, v & 127]]) port.send(encode.cc(a, n, x / 127), when);
      } else if (kind === 4) port.send(encode.bend(a, b), when);
      else if (kind === 5) port.send(encode.pressure(a, b), when);
      else if (kind === 6) port.send(encode.program(a, b), when);
      else {
        if (kind === 9) this.ticking.delete(id);
        else this.ticking.add(id);
        port.send(kind === 7 ? encode.start() : kind === 8 ? encode.clock() : encode.stop(), when);
      }
    }
  }

  /** Relâche notes et horloge des modules qui ne jouent plus (`keep` : modules toujours là). */
  private release(keep?: Set<string>): void {
    // les messages déjà datés partent d'abord
    const engine = AudioEngine.get();
    const when = Math.max(performance.now(), engine.perfAtCtxTime(engine.context?.currentTime ?? 0) ?? 0) + 40;
    for (const [id, notes] of this.sounding) {
      if (keep?.has(id)) continue;
      for (const n of notes) {
        const [ch, note] = n.split(".").map(Number);
        this.port?.send(encode.noteOff(ch, note), when);
      }
      this.sounding.delete(id);
    }
    for (const id of this.ticking) {
      if (keep?.has(id)) continue;
      this.port?.send(encode.stop(), when);
      this.ticking.delete(id);
    }
  }

  private ensure(): void {
    if (this.remote.trim()) return this.publish();
    const engine = AudioEngine.get();
    const ac = engine.context;
    if (this.node || !this.isConnected || !ac || !engine.master) return this.publish();
    const ws = engine.workletState;
    if (ws === "idle" || ws === "loading") {
      void engine.loadWorklets().then(() => this.ensure());
      return this.publish();
    }
    try {
      if (ws === "failed") throw new Error(engine.workletError ?? "AudioWorklet indisponible");
      this.node = new AudioWorkletNode(ac, "cs-modular", {
        numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2],
        processorOptions: { graph: { ...toGraph(this.patch), n: ++this.sent } },
      });
      this.error = null;
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
      return this.publish();
    }
    this.node.onprocessorerror = () => {
      this.drop();
      if (this.restarts++ < 5) return this.ensure();
      this.error = "le processeur audio s'est arrêté";
      this.publish();
    };
    this.node.port.onmessage = (e: MessageEvent<{ ids: string[]; data: Float32Array; cv?: Float32Array; n?: number; ev?: Emitted[]; t?: number; sr?: number; end?: number }>) => {
      if (e.data.end !== undefined) {
        this.ends = e.data.end;
        return this.publish();
      }
      if (e.data.ev) return this.emitMidi(e.data.ev, e.data.t ?? 0, e.data.sr ?? 48000);
      const cv = e.data.cv;
      if (cv) {
        this.tensions = new Map(e.data.ids.map((id, i) => [id, cv.subarray(i * 4, i * 4 + 4)]));
        this.emit();
        return;
      }
      this.heard = e.data.n ?? this.sent;
      if (this.heard === this.sent) this.restarts = 0;
      this.traces = new Map(e.data.ids.map((id, i) => [id, e.data.data.subarray(i * SCOPE, (i + 1) * SCOPE)]));
      this.reach();
      for (const f of this.onTraces) f();
    };
    if (!this.out || this.out.context !== ac) {
      this.out = ac.createGain();
      this.out.gain.value = this.level();
      this.route = new AudioRoute(this.out);
      this.connectOutput();
    }
    this.node.connect(this.out);
    this.wired = this.params = "";
    this.push();
  }

  /** Arrête le processeur : débranché, il n'est plus calculé, même s'il ne lit plus ses messages. */
  private drop(): void {
    if (this.watch) clearTimeout(this.watch);
    this.watch = null;
    if (!this.node) return;
    this.node.port.onmessage = this.node.onprocessorerror = null;
    this.node.port.postMessage("stop");
    this.release();
    this.unfeed();
    this.node.disconnect();
    this.node = null;
    this.bank.clear();
    this.said.clear();
    this.real.clear();
  }

  /**
   * Un processeur en retard sur le temps réel peut ne plus lire ses messages et jouer l'ancien circuit sans fin.
   * Sans accusé de réception après deux secondes de son, il est remplacé par un neuf qui démarre sur le circuit voulu.
   */
  private expect(again = false): void {
    if (this.watch) clearTimeout(this.watch);
    const ac = this.node?.context;
    const from = ac?.currentTime ?? 0;
    this.watch = setTimeout(() => {
      this.watch = null;
      if (!this.node || this.heard === this.sent) return;
      const running = ac?.state === "running" && ac.currentTime > from + (again ? 0.1 : 0.5);
      if (!running || !this.patch.playing) return this.patch.playing ? this.expect() : undefined;
      // page figée par un gros travail : la réponse attend peut-être derrière ce minuteur, on lui laisse un tour
      if (!again) return this.expect(true);
      if (this.restarts >= 5) return;
      this.restarts++;
      this.drop();
      this.ensure();
    }, again ? 600 : 2000);
  }

  private connectOutput(): void {
    const master = AudioEngine.get().master;
    if (!this.route || !master) return;
    const ref = (this.output || "master").trim();
    const el = ref === "master" || ref === "none" ? null : resolveAudioElement(this, ref);
    this.route.to(ref === "none" ? null : ((isAudioSink(el) ? el.getAudioInput() : null) ?? master));
  }

  /** Envoie au processeur les syllabes des textes changés. */
  private speak(port: MessagePort): void {
    const now = new Map(this.patch.modules.filter((m) => m.text !== undefined && !m.def.image).map((m) => [m.id, `${m.p[0]}${m.text}`]));
    for (const id of this.said.keys()) if (!now.has(id)) port.postMessage({ k: "bank", key: `t${id}` });
    for (const m of this.patch.modules)
      if (m.text !== undefined && !m.def.image && this.said.get(m.id) !== now.get(m.id)) port.postMessage({ k: "bank", key: `t${m.id}`, data: syllables(m.text, m.p[0]) });
    this.said = now;
    if (this.speaking) clearTimeout(this.speaking);
    // on écrit peut-être encore : la phrase attend que le texte se pose
    this.speaking = setTimeout(() => this.sayReal(), 700);
  }

  /** Demande les sons du patch, oublie les autres. Attend un instant : un potard qui tourne traverse beaucoup de prises. */
  private fetchBank(wait = 0): void {
    if (this.asking) clearTimeout(this.asking);
    this.asking = setTimeout(() => {
      this.asking = null;
      const node = this.node;
      const ac = node?.context as BaseAudioContext;
      const want = new Map(
        this.patch.modules
          .filter((m) => m.def.family === "smp")
          .flatMap((m): [number, () => Promise<Take | Played>][] => {
            const [a, b] = m.p;
            const type = m.def.type;
            if (type === "choeur" || type === "vocal") return voicesOf(type, a).map((n) => [voiceKey(n), () => loadVoices(n, ac)]);
            if (type === "play" || type === "jeu") return [[playedKey(a), () => loadPlayed(a, ac)]];
            if (type === "chant") return [[sungKey(a, b), () => loadSung(a, b, ac)]];
            return [[takeKey(a, b), () => loadTake(a, b, ac)]];
          }),
      );
      if (!node) return;
      for (const key of this.bank.keys())
        if (!want.has(key)) {
          this.bank.delete(key);
          node.port.postMessage({ k: "bank", key });
        }
      for (const [key, load] of want) {
        if (this.bank.has(key)) continue;
        this.bank.set(key, null);
        load().then(
          (t) => {
            if (this.node !== node || !this.bank.has(key)) return;
            this.bank.set(key, t);
            // la voix générée est arrivée avant : elle reste
            if (this.real.get(key)?.take) return this.publish();
            const { f0, hop, mid, notes, tail } = t as Take;
            const sung = f0 ? { f0, hop, mid, notes, tail } : {};
            node.port.postMessage({ k: "bank", key, data: t.data, cuts: t.cuts, ...sung });
            this.publish();
          },
          () => {
            // pas de réseau, son illisible : le module reste muet, le prochain changement de patch réessaie
            if (this.node === node) this.bank.delete(key);
            this.publish();
          },
        );
      }
      this.publish();
    }, wait);
  }

  /** Envoie au processeur ce qui a changé : seulement les potards, ou tout le graphe. */
  private push(): void {
    this.behind?.play(this.patch.playing);
    const port = this.node?.port;
    if (port) {
      const g = toGraph(this.patch);
      const wired = JSON.stringify([g.mods.map((m) => [m.id, m.t, m.v]), g.cab, g.take, g.life]);
      const params = JSON.stringify(g.mods.map((m) => m.p));
      if (wired !== this.wired || params !== this.params) {
        port.postMessage({ ...g, bar: this.quantize && !this.hurry, n: ++this.sent });
        this.expect();
      }
      this.fetchBank();
      this.speak(port);
      port.postMessage({ k: "play", v: this.patch.playing });
      this.release(this.patch.playing ? new Set(this.patch.modules.filter((m) => m.def.family === "io").map((m) => m.id)) : new Set());
      this.reach();
      this.link({ on: this.patch.ports.sync });
      this.wired = wired;
      this.params = params;
    }
    this.publish();
  }

  private publish(): void {
    const out = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
    const state = this.getState();
    const json = JSON.stringify(state);
    if (!out || json === this.lastState) return;
    this.lastState = json;
    queueMicrotask(() => set(out, state));
  }

  render() {
    return html``;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sonic-modular": SonicModular;
  }
}
