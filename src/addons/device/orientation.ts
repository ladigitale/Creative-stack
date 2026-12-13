import { customElement, property } from "lit/decorators.js";
import { listenDp } from "../../shared/audio/dp";
import { num } from "../../shared/media/control";
import { DeviceElement, policyAllows, type CommandMap, type DeviceBaseState } from "../../shared/device/base";

const tagName = "sonic-orientation";

export type OrientationState = DeviceBaseState & {
  /** Orientation de l'écran : `portrait-primary`, `landscape-secondary`… */
  type: string | null;
  /** Rotation de l'écran en degrés (0, 90, 180, 270). */
  angle: number | null;
  /** Orientation verrouillée par `lock`. */
  locked: boolean;
  /** Capteurs de mouvement en écoute. */
  sensors: boolean;
  /** Permission des capteurs : `n/a` (pas de demande nécessaire), `prompt` (pas encore tranchée : les capteurs écoutent quand même), `granted`, `denied`. */
  permission: "n/a" | "prompt" | "granted" | "denied";
  /** Au moins une mesure est arrivée depuis le démarrage des capteurs (faux sur un appareil sans capteur ou capteurs coupés). */
  receiving: boolean;
  /** Orientation de l'appareil (degrés) : alpha 0..360 (boussole), beta -180..180 (avant/arrière), gamma -90..90 (gauche/droite). */
  alpha: number | null;
  beta: number | null;
  gamma: number | null;
  /** Accélération avec gravité (m/s²). */
  ax: number | null;
  ay: number | null;
  az: number | null;
  /** Vitesse de rotation (°/s). */
  ra: number | null;
  rb: number | null;
  rg: number | null;
  /** Lissage effectif 0..0.95 (attribut, puis `control`). */
  smoothing: number;
};

type PermissionApi = { requestPermission?: () => Promise<"granted" | "denied"> };
type LockableOrientation = ScreenOrientation & { lock?: (type: string) => Promise<void>; unlock?: () => void };

const VALID_LOCKS = ["any", "natural", "landscape", "portrait", "portrait-primary", "portrait-secondary", "landscape-primary", "landscape-secondary"];
const SENSOR_KEYS = ["alpha", "beta", "gamma", "ax", "ay", "az", "ra", "rb", "rg"] as const;

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Délai sans aucune mesure avant de signaler l'absence de capteur (ms). */
export const NO_DATA_MS = 2500;
export const NO_DATA_ERROR = "aucune mesure des capteurs : appareil sans gyroscope, ou capteurs de mouvement coupés dans les réglages du navigateur pour ce site";
/** Permission pas encore accordée et plus aucune mesure : le navigateur n'a envoyé que la valeur de départ. */
export const WAITING_ERROR = "capteurs en attente d'autorisation : toucher l'écran pour les activer";

/**
 * Orientation de l'écran (lecture, verrouillage) et capteurs de mouvement (inclinaison, accélération).
 *
 * - `sensors` : écoute les capteurs dès que possible. Sous iOS, la permission exige un geste : utiliser
 *   `for="bouton"` (clic direct) ou le compteur `control.sensors`.
 * - `smoothing` : lissage 0..0.95 des valeurs des capteurs (0 = brut).
 * - `control` (DP) : compteurs `{ lock: { n, type }, unlock: n, sensors: n, stop: n }`
 *   (`type` : `landscape`, `portrait`, `natural`, `any`…) ; clé de réglage `smoothing` (0..0.95), appliquée
 *   en direct et prioritaire sur l'attribut tant qu'elle est présente.
 * - État `<id>State` : `{ status, error, supported, allowed, active, type, angle, locked, sensors, permission, receiving,
 *   alpha, beta, gamma, ax, ay, az, ra, rb, rg, smoothing }`, plafonné à `rate` publications par seconde. Valeurs `null`
 *   tant que l'appareil n'en envoie pas (ordinateur de bureau).
 *
 * Le verrouillage d'orientation exige souvent le plein écran sur mobile (`sonic-fullscreen`). Dans une iframe,
 * l'hôte doit autoriser `accelerometer; gyroscope; magnetometer`.
 *
 * Flux continu : tant que la permission n'est pas accordée (`prompt`, ou demande hors geste), le prochain toucher
 * n'importe où sur la page la redemande. Chrome n'envoie sinon que la valeur de départ, et la mesure reste figée.
 * Les écouteurs sont rebranchés au retour sur la page (onglet, écran verrouillé, dialogue de permission) et
 * l'écoute reprend après un retrait puis une réinsertion du composant.
 */
@customElement(tagName)
export class SonicOrientation extends DeviceElement<OrientationState> {
  @property({ type: Boolean }) sensors = false;
  @property({ type: Number }) smoothing = 0;

  protected feature = "gyroscope";
  protected readonly defaultCommand: string = "sensors";
  protected state: OrientationState = {
    status: "idle", error: null, supported: false, allowed: "unknown", active: false,
    type: null, angle: null, locked: false, sensors: false, permission: "n/a", receiving: false,
    alpha: null, beta: null, gamma: null, ax: null, ay: null, az: null, ra: null, rb: null, rg: null, smoothing: 0,
  };
  /** `smoothing` lu dans `control` (clé retirée : retour à l'attribut). */
  private controlSmoothing: number | undefined;
  private unlistenSettings: (() => void) | null = null;

  private listening = false;
  private noDataTimer: ReturnType<typeof setTimeout> | null = null;
  /** Capteurs demandés (attribut, commande ou clic) et pas arrêtés : l'écoute reprend après une réinsertion. */
  private wanted = false;
  /** Demande en cours : un clic `for` et le toucher de reprise partent dans le même geste, une seule demande. */
  private starting: Promise<boolean> | null = null;
  private retryArmed = false;
  private lastEventAt = 0;
  private stallTimer: ReturnType<typeof setInterval> | null = null;

  protected commands(): CommandMap {
    return {
      lock: (a) => this.lock(typeof a.type === "string" ? a.type : "landscape"),
      unlock: () => this.unlock(),
      sensors: () => this.startSensors(),
      stop: () => this.stopSensors(),
    };
  }

  connectedCallback(): void {
    super.connectedCallback();
    const so = this.screenOrientation();
    so?.addEventListener?.("change", this.onScreenChange);
    const supported = !!so || typeof window.DeviceOrientationEvent !== "undefined";
    this.patch({ supported, allowed: this.sensorsAllowed(), status: supported ? "idle" : "unsupported", type: so?.type ?? null, angle: so?.angle ?? null });
    document.addEventListener("visibilitychange", this.onVisible);
    window.addEventListener("pageshow", this.onVisible);
    if ((this.sensors || this.wanted) && supported) void this.startSensors();
  }

  disconnectedCallback(): void {
    this.screenOrientation()?.removeEventListener?.("change", this.onScreenChange);
    document.removeEventListener("visibilitychange", this.onVisible);
    window.removeEventListener("pageshow", this.onVisible);
    this.detach();
    this.disarmRetry();
    // état honnête : plus d'écoute (la reprise se fera à la réinsertion, `wanted` est gardé)
    if (this.state.sensors) this.patch({ sensors: false, receiving: false, active: this.state.locked, status: this.state.locked ? "ready" : "idle" });
    this.unlistenSettings?.();
    this.unlistenSettings = null;
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string | number | symbol, unknown>): void {
    // Réglage lu avant les compteurs du socle : `{ toggle: n, <réglage> }` écrit d'un coup s'applique à cette commande.
    if (changed.has("control")) this.listenSettings();
    super.updated(changed);
    if (changed.has("smoothing")) this.patch({ smoothing: this.effectiveSmoothing() });
  }

  /** Lissage effectif : `control.smoothing`, sinon l'attribut, borné 0..0.95. */
  effectiveSmoothing(): number {
    const s = this.controlSmoothing ?? this.smoothing;
    return Number.isFinite(s) ? Math.min(0.95, Math.max(0, s)) : 0;
  }

  /** Réglage `smoothing` du DP `control` (les compteurs restent gérés par le socle). */
  private listenSettings(): void {
    this.unlistenSettings?.();
    this.unlistenSettings = null;
    this.controlSmoothing = undefined;
    if (this.control) {
      this.unlistenSettings = listenDp(this.control, (v) => {
        this.controlSmoothing = v && typeof v === "object" ? num((v as Record<string, unknown>).smoothing, 0, 0.95) : undefined;
        this.patch({ smoothing: this.effectiveSmoothing() });
      });
    }
    this.patch({ smoothing: this.effectiveSmoothing() });
  }

  async lock(type = "landscape"): Promise<boolean> {
    const so = this.screenOrientation() as LockableOrientation | null;
    if (!so || typeof so.lock !== "function") {
      this.patch({ status: "unsupported", error: "verrouillage d'orientation non disponible ici" });
      return false;
    }
    if (!VALID_LOCKS.includes(type)) {
      this.patch({ status: "error", error: `orientation « ${type} » inconnue (${VALID_LOCKS.join(", ")})` });
      return false;
    }
    try {
      await so.lock(type);
      this.patch({ locked: true, status: "ready", error: null, active: true });
      return true;
    } catch (e) {
      const name = (e as { name?: string })?.name;
      // Sur mobile le verrou n'est accordé qu'en plein écran : message dédié.
      if (name === "SecurityError" || name === "NotAllowedError") {
        this.patch({ status: "denied", error: "verrouillage d'orientation refusé : passer en plein écran d'abord (sonic-fullscreen), ou interdit par la page hôte", locked: false });
      } else {
        this.fail(e, "verrouillage d'orientation");
      }
      return false;
    }
  }

  unlock(): boolean {
    const so = this.screenOrientation() as LockableOrientation | null;
    try {
      so?.unlock?.();
      this.patch({ locked: false, active: this.state.sensors, status: this.state.sensors ? "ready" : "idle" });
      return true;
    } catch (e) {
      this.fail(e, "déverrouillage d'orientation");
      return false;
    }
  }

  /** Permissions Policy de la page : capteurs interdits si gyroscope et accéléromètre le sont tous deux. */
  private sensorsAllowed(): boolean | "unknown" {
    const g = policyAllows("gyroscope");
    const a = policyAllows("accelerometer");
    if (g === true || a === true) return true;
    if (g === false && a === false) return false;
    return "unknown";
  }

  /**
   * Démarre les capteurs. Sous iOS, à appeler directement dans un geste (la demande de permission passe en premier).
   *
   * `requestPermission` existe sous iOS Safari, et aussi dans Chrome récent où elle peut répondre `prompt`
   * (permission pas encore tranchée) : seul un `denied` explicite est un refus ; sinon on écoute, et l'absence de
   * mesures est signalée à part (`receiving`, erreur au bout de NO_DATA_MS). Tant que la permission n'est pas
   * accordée, chaque nouvel appel (dans un geste) la redemande, même si l'écoute est déjà en place.
   */
  startSensors(): Promise<boolean> {
    if (typeof window.DeviceOrientationEvent === "undefined" && typeof window.DeviceMotionEvent === "undefined") {
      this.patch({ status: "unsupported", error: "capteurs de mouvement non disponibles ici", supported: !!this.screenOrientation() });
      return Promise.resolve(false);
    }
    this.wanted = true;
    if (this.listening && this.state.permission !== "prompt") return Promise.resolve(true);
    if (this.starting) return this.starting;
    this.starting = this.requestAndListen().finally(() => {
      this.starting = null;
    });
    return this.starting;
  }

  private async requestAndListen(): Promise<boolean> {
    const allowed = this.sensorsAllowed();
    if (allowed === false) {
      this.patch({ allowed, status: "denied", error: "capteurs de mouvement interdits par la page hôte (Permissions Policy : accelerometer, gyroscope)", sensors: false });
      return false;
    }
    try {
      const doe = window.DeviceOrientationEvent as unknown as PermissionApi | undefined;
      const dme = window.DeviceMotionEvent as unknown as PermissionApi | undefined;
      // Les deux demandes partent dans la même pile d'appels que le geste (contrainte iOS).
      const asks: Promise<string>[] = [];
      for (const api of [doe, dme]) {
        if (typeof api?.requestPermission === "function") {
          try {
            asks.push(Promise.resolve(api.requestPermission.call(api)));
          } catch (e) {
            asks.push(Promise.reject(e));
          }
        }
      }
      if (asks.length) {
        const settled = await Promise.allSettled(asks);
        const answers = settled.map((r) => (r.status === "fulfilled" ? String(r.value) : "error"));
        if (answers.includes("denied")) {
          this.detach();
          this.disarmRetry();
          this.patch({ permission: "denied", status: "denied", error: "capteurs de mouvement refusés (réglages du navigateur pour ce site)", sensors: false, receiving: false });
          return false;
        }
        if (answers.every((a) => a === "error")) {
          // Hors geste : le prochain toucher sur la page redemande.
          this.armRetry();
          if (this.listening) return true;
          const first = settled.find((r): r is PromiseRejectedResult => r.status === "rejected");
          const name = (first?.reason as { name?: string } | undefined)?.name;
          this.patch({
            permission: "prompt",
            status: "denied",
            sensors: false,
            error: name === "NotAllowedError" || name === "SecurityError"
              ? "capteurs : la permission se demande au toucher d'un bouton (attribut for ou compteur control.sensors)"
              : "capteurs : la demande de permission a échoué",
          });
          return false;
        }
        const granted = answers.includes("granted");
        this.patch({ permission: granted ? "granted" : "prompt" });
        if (granted) this.disarmRetry();
        else this.armRetry();
      }
      const wasListening = this.listening;
      // (re)branchement : après un accord, Chrome ne relance le flux que pour un nouvel écouteur
      this.attach();
      this.patch({ sensors: true, active: true, status: "ready", error: null, ...(wasListening ? {} : { receiving: false }) });
      if (!wasListening) this.armNoData();
      return true;
    } catch (e) {
      this.fail(e, "capteurs");
      return false;
    }
  }

  private attach(): void {
    window.removeEventListener("deviceorientation", this.onDeviceOrientation);
    window.removeEventListener("devicemotion", this.onDeviceMotion);
    window.addEventListener("deviceorientation", this.onDeviceOrientation);
    window.addEventListener("devicemotion", this.onDeviceMotion);
    this.listening = true;
    this.lastEventAt = performance.now();
    if (!this.stallTimer) this.stallTimer = setInterval(this.checkStall, 1000);
  }

  /** Permission pas accordée : le prochain toucher (dans le geste, donc accepté par le navigateur) la redemande. */
  private armRetry(): void {
    if (this.retryArmed) return;
    this.retryArmed = true;
    document.addEventListener("click", this.onRetryGesture, true);
  }

  private disarmRetry(): void {
    if (!this.retryArmed) return;
    this.retryArmed = false;
    document.removeEventListener("click", this.onRetryGesture, true);
  }

  private onRetryGesture = (): void => {
    this.disarmRetry();
    if (this.wanted) void this.startSensors();
  };

  /** Retour sur la page : écouteurs rebranchés (certains navigateurs coupent le flux pendant l'absence). */
  private onVisible = (): void => {
    if (document.visibilityState === "visible" && this.listening) this.attach();
  };

  /**
   * Permission non accordée et plus aucune mesure depuis NO_DATA_MS : le navigateur n'a envoyé que la valeur de
   * départ. `receiving` repasse à faux et le prochain toucher redemande la permission.
   */
  private checkStall = (): void => {
    if (!this.listening || this.state.permission !== "prompt" || !this.state.receiving) return;
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
    if (performance.now() - this.lastEventAt < NO_DATA_MS) return;
    this.armRetry();
    this.patch({ receiving: false, error: WAITING_ERROR });
  };

  /** Signale l'absence de mesure si rien n'arrive dans NO_DATA_MS. */
  private armNoData(): void {
    if (this.noDataTimer) clearTimeout(this.noDataTimer);
    this.noDataTimer = setTimeout(() => {
      this.noDataTimer = null;
      if (this.listening && !this.state.receiving) this.patch({ error: NO_DATA_ERROR });
    }, NO_DATA_MS);
  }

  /** Première mesure réelle : `receiving` et retrait du message d'absence de capteur. */
  private markReceiving(values: (number | null)[]): Partial<OrientationState> {
    if (!values.some((v) => v !== null)) return {};
    this.lastEventAt = performance.now();
    if (this.state.receiving) return {};
    if (this.noDataTimer) clearTimeout(this.noDataTimer);
    this.noDataTimer = null;
    return this.state.error === NO_DATA_ERROR || this.state.error === WAITING_ERROR ? { receiving: true, error: null } : { receiving: true };
  }

  stopSensors(): boolean {
    this.wanted = false;
    this.disarmRetry();
    this.detach();
    const nulls = Object.fromEntries(SENSOR_KEYS.map((k) => [k, null])) as Partial<OrientationState>;
    this.patch({ ...nulls, sensors: false, receiving: false, active: this.state.locked, status: this.state.locked ? "ready" : "idle", error: this.state.error === NO_DATA_ERROR || this.state.error === WAITING_ERROR ? null : this.state.error });
    return true;
  }

  private detach(): void {
    window.removeEventListener("deviceorientation", this.onDeviceOrientation);
    window.removeEventListener("devicemotion", this.onDeviceMotion);
    this.listening = false;
    if (this.noDataTimer) clearTimeout(this.noDataTimer);
    this.noDataTimer = null;
    if (this.stallTimer) clearInterval(this.stallTimer);
    this.stallTimer = null;
  }

  private screenOrientation(): ScreenOrientation | null {
    return typeof screen !== "undefined" && screen.orientation ? screen.orientation : null;
  }

  private onScreenChange = (): void => {
    const so = this.screenOrientation();
    this.patch({ type: so?.type ?? null, angle: so?.angle ?? null });
  };

  /** Lissage exponentiel ; la première valeur passe telle quelle. Les angles ne sont pas lissés à travers 0/360 (alpha). */
  private smooth(key: (typeof SENSOR_KEYS)[number], value: number | null | undefined): number | null {
    if (typeof value !== "number" || !Number.isFinite(value)) return null;
    const prev = this.state[key];
    const s = this.effectiveSmoothing();
    if (typeof prev !== "number" || s === 0) return r1(value);
    if (key === "alpha") {
      // Plus court chemin sur le cercle.
      let d = value - prev;
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      return r1((prev + d * (1 - s) + 360) % 360);
    }
    return r1(prev + (value - prev) * (1 - s));
  }

  private onDeviceOrientation = (e: DeviceOrientationEvent): void => {
    const next = { alpha: this.smooth("alpha", e.alpha), beta: this.smooth("beta", e.beta), gamma: this.smooth("gamma", e.gamma) };
    const first = this.markReceiving(Object.values(next));
    this.patch({ ...next, ...first }, "receiving" in first);
  };

  private onDeviceMotion = (e: DeviceMotionEvent): void => {
    const a = e.accelerationIncludingGravity;
    const r = e.rotationRate;
    const next = {
      ax: this.smooth("ax", a?.x), ay: this.smooth("ay", a?.y), az: this.smooth("az", a?.z),
      ra: this.smooth("ra", r?.alpha), rb: this.smooth("rb", r?.beta), rg: this.smooth("rg", r?.gamma),
    };
    const first = this.markReceiving(Object.values(next));
    this.patch({ ...next, ...first }, "receiving" in first);
  };
}

export default SonicOrientation;
