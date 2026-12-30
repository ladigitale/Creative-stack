import { LitElement, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import type jsonata from "jsonata";
import { PublisherManager, get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { StrictGetMode, getStrictGetMode } from "@supersoniks/concorde/utils/strictGet";
import { compileReducer } from "./reducer";
import { ReducerWorker, merge } from "./store-worker";
import { perfMark } from "../../shared/perf";
import {
  dispatch as registryDispatch,
  registerStore,
  unregisterStore,
  type SonicActionMessage,
  type StoreHandle,
} from "./registry";

const tagName = "sonic-store";

const DEFAULT_MAX_STATE_BYTES = 256 * 1024;
const DEFAULT_BUDGET_MS = 8;
/**
 * Premières évaluations : JSONata et le moteur JS sont froids (compilation, JIT), un
 * réducteur de 1 ms en prend vite 20 à 40. Sans cette marge, la toute première action
 * (« start » d'un jeu) était rejetée sans bruit et la page semblait figée.
 */
const WARMUP_EVALS = 5;
const WARMUP_BUDGET_MS = 60;
/** Au-delà, une action se calcule dans un Worker les fois suivantes ; une action de `latest` d'un gros réducteur, dès la première. */
const AWAY_MS = 50;
const AWAY_CHARS = 32_768;

type HistoryEntry = unknown;

/** Laisse la page se dessiner une fois ; page cachée : sans attendre. */
const frame = (): Promise<void> =>
  new Promise((done) => {
    if (typeof document === "undefined" || document.hidden) return done();
    const timer = setTimeout(done, 60);
    requestAnimationFrame(() => setTimeout(() => (clearTimeout(timer), done())));
  });

/**
 * Store déclaratif : state' = reducer($state, $action, $env) via JSONata.
 * Opt-in : `@supersoniks/concorde/interactive`.
 */
@customElement(tagName)
export class SonicStore extends LitElement {
  static styles = css`
    :host {
      display: contents;
    }
  `;

  /** Identifiant du store (obligatoire pour dispatch). */
  @property({ type: String })
  id = "";

  /** DataProvider où publier l’état (défaut = id). */
  @property({ type: String })
  dataProvider = "";

  /** État initial (JSON attribut / objet). */
  @property({ type: Object })
  initial: unknown = null;

  /** Expression JSONata du reducer. */
  @property({ type: String })
  reducer = "";

  @property({ type: Number, attribute: "max-state-bytes" })
  maxStateBytes = DEFAULT_MAX_STATE_BYTES;

  @property({ type: Number, attribute: "budget-ms" })
  budgetMs = DEFAULT_BUDGET_MS;

  /** Taille max de l’historique undo (0 = off). */
  @property({ type: Number })
  history = 0;

  /**
   * Clé de sauvegarde locale (navigateur) : l’état est repris au démarrage s’il a été sauvegardé sous cette clé,
   * puis enregistré après chaque publication. `@reset` revient toujours à `initial` (et l’enregistre).
   */
  @property({ type: String })
  persist = "";

  /** Types d’action qui n’entrent pas dans l’historique d’annulation (séparés par des virgules : `select,hover`). */
  @property({ type: String, attribute: "history-skip" })
  historySkip = "";

  /** Types d’action dont seule la dernière compte (`hasard,tick`) : répétée avant son calcul, elle ne s’exécute qu’une fois. */
  @property({ type: String })
  latest = "";

  /** DataProvider mis à `{ on: true }` pendant le calcul d’une action de `latest` (bouton en attente), puis `{ on: false }`. */
  @property({ type: String })
  pending = "";

  private isLatest(type: string): boolean {
    return this.latest.split(",").some((x) => x.trim() === type);
  }

  private skipsHistory(type: string): boolean {
    return !!this.historySkip && this.historySkip.split(",").some((t) => t.trim() === type);
  }

  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  /** Désabonnement de l'écoute des écritures externes (formulaires, sonic-jsonata) d'un store persistant. */
  private unwatchWrites: (() => void) | null = null;

  private state: unknown = null;
  private queue: SonicActionMessage[] = [];
  private evals = 0;
  /** Calcul hors de la page, et types d'action assez longs pour y aller. */
  private away: ReducerWorker | null = null;
  private slow = new Set<string>();
  /** Change à chaque remise à zéro : un calcul en route est alors abandonné. */
  private epoch = 0;
  private draining = false;
  private compiled: ReturnType<typeof jsonata> | null = null;
  private historyStack: HistoryEntry[] = [];
  private lastError: string | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    this.bootstrap();
  }

  disconnectedCallback(): void {
    this.unwatchWrites?.();
    this.unwatchWrites = null;
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
      this.save();
    }
    this.away?.close();
    this.away = null;
    if (this.id) unregisterStore(this.id);
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string | number | symbol, unknown>): void {
    if (
      changed.has("id") ||
      changed.has("reducer") ||
      changed.has("initial") ||
      changed.has("dataProvider")
    ) {
      const prevId = changed.get("id");
      if (typeof prevId === "string" && prevId && prevId !== this.id) {
        unregisterStore(prevId);
      }
      this.bootstrap();
    }
  }

  private dpId(): string {
    return (this.dataProvider || this.id || "").trim();
  }

  /** Action optionnelle après bootstrap (ex. `view` pour peindre la grille). */
  @property({ type: String, attribute: "boot-action" })
  bootAction = "";

  private bootstrap(): void {
    if (!this.id) return;
    this.compileReducer();
    this.state = own(this.restore() ?? this.clone(this.initial));
    this.historyStack = [];
    this.lastError = null;
    this.publish();
    this.watchExternalWrites();
    const handle: StoreHandle = {
      id: this.id,
      dispatch: (action) => this.enqueue(action),
      getState: () => {
        this.syncFromProvider();
        return this.state;
      },
      reset: () => this.reset(),
    };
    registerStore(handle);
    const boot = (this.bootAction || "").trim();
    if (boot) this.enqueue({ type: boot, t: performance.now() });
  }

  private compileReducer(): void {
    this.compiled = null;
    this.away?.close();
    this.away = null;
    this.slow.clear();
    const src = (this.reducer || "").trim();
    if (!src) return;
    if (src.length > 196_608) {
      this.fail("reducer trop long (max 192 Ko)");
      return;
    }
    try {
      this.compiled = compileReducer(src);
    } catch (err) {
      this.fail(errorMessage(err));
    }
  }

  private enqueue(action: SonicActionMessage): void {
    if (action.type === "@reset") {
      this.reset();
      return;
    }
    if (action.type === "@undo") {
      this.undo();
      return;
    }
    const last = this.queue[this.queue.length - 1];
    if (last?.type === action.type && this.isLatest(action.type)) this.queue[this.queue.length - 1] = action;
    else this.queue.push(action);
    void this.drain();
  }

  private async drain(): Promise<void> {
    if (this.draining) return;
    this.draining = true;
    try {
      while (this.queue.length) {
        const wait = this.pending.trim() && this.isLatest(this.queue[0].type) ? this.pending.trim() : "";
        // l'attente se voit avant que le calcul n'occupe la page
        if (wait) {
          set(wait, { on: true });
          await frame();
        }
        const action = this.queue.shift()!;
        await this.apply(action);
        if (wait) set(wait, { on: false });
      }
    } finally {
      this.draining = false;
    }
  }

  /**
   * L'état d'un store est aussi son DataProvider : des composants de formulaire (radios, cases, bascules avec
   * `formDataProvider` = ce store) y écrivent directement. On repart donc de la valeur publiée avant chaque action,
   * sinon la première action suivante (tick, pick, clic carte) écraserait ces choix avec l'état interne.
   */
  private syncFromProvider(): void {
    const id = this.dpId();
    if (!id) return;
    try {
      this.state = syncedState(this.state, get(id));
    } catch {
      /* DataProvider indisponible : on garde l'état interne */
    }
  }

  private async apply(action: SonicActionMessage): Promise<void> {
    if (!this.compiled) return;
    this.syncFromProvider();
    const started = performance.now();
    const env = {
      width: typeof window !== "undefined" ? window.innerWidth : 0,
      height: typeof window !== "undefined" ? window.innerHeight : 0,
      now: action.t ?? started,
    };
    const bindings = {
      state: this.state,
      action: {
        type: action.type,
        payload: action.payload ?? null,
        t: action.t ?? started,
        dt: action.dt ?? null,
        repeat: action.repeat === true,
      },
      env,
    };
    try {
      // Bindings → $state, $action, $env (purs ; pas de $random / $now / $shuffle)
      const { result, away } = await this.reduce(action.type, bindings);
      const elapsed = performance.now() - started;
      perfMark(`store:${this.id || "?"}`, elapsed);
      const budget = this.evals++ < WARMUP_EVALS ? Math.max(this.budgetMs, WARMUP_BUDGET_MS) : this.budgetMs;
      if (elapsed > AWAY_MS && this.budgetMs > AWAY_MS && this.reducer.length > AWAY_CHARS / 4) this.slow.add(action.type);
      if (elapsed > budget && !away) {
        this.fail(`budget ${budget}ms dépassé (${elapsed.toFixed(1)}ms) : action « ${action.type} » ignorée, augmenter budget-ms`);
        return;
      }
      if (result === undefined) return;
      // partage structurel : seuls les nœuds neufs du résultat sont normalisés (sémantique JSON) et gelés
      const next = own(result);
      if (jsonSize(next) > this.maxStateBytes) {
        this.fail(`état trop gros (max ${this.maxStateBytes} octets)`);
        return;
      }
      if (this.history > 0 && !this.skipsHistory(action.type)) {
        // états immuables : l'historique garde les références
        this.historyStack.push(this.state);
        if (this.historyStack.length > this.history) this.historyStack.shift();
      }
      this.state = next;
      this.lastError = null;
      this.publish();
    } catch (err) {
      this.fail(errorMessage(err));
    }
  }

  /** Dans un Worker si l'action est longue, sinon (ou s'il n'y en a pas) dans la page. */
  private async reduce(type: string, bindings: { state: unknown; action: unknown; env: unknown }): Promise<{ result: unknown; away: boolean }> {
    const long = this.slow.has(type) || (this.reducer.length > AWAY_CHARS && this.isLatest(type));
    if (long && ReducerWorker.available()) {
      const before = this.state;
      const epoch = this.epoch;
      const { state, ...rest } = bindings;
      const back = await (this.away ??= new ReducerWorker(this.reducer.trim())).run(state, rest);
      if (epoch !== this.epoch) return { result: undefined, away: true };
      if (back) {
        this.syncFromProvider();
        return { result: back.result === undefined ? undefined : merge(back.result, before, this.state), away: true };
      }
    }
    return { result: await this.compiled!.evaluate(this.state, bindings), away: false };
  }

  private reset(): void {
    this.epoch++;
    this.state = own(this.clone(this.initial));
    this.historyStack = [];
    this.lastError = null;
    this.publish();
  }

  private undo(): void {
    if (!this.historyStack.length) return;
    this.epoch++;
    this.state = this.historyStack.pop();
    this.publish();
  }

  private publish(): void {
    const id = this.dpId();
    if (!id) return;
    // racine gelée : Concorde ne clone pas, et les sous-arbres inchangés (même référence) ne notifient personne
    const payload = Object.freeze(
      this.state && typeof this.state === "object"
        ? { ...(this.state as object), lastError: this.lastError }
        : { value: this.state, lastError: this.lastError },
    );
    set(id, payload as never);
    this.scheduleSave();
  }

  /** État sauvegardé sous `persist`, s’il existe et a la même forme que `initial` (objet / tableau). */
  private restore(): unknown {
    const key = this.persist.trim();
    if (!key) return undefined;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return undefined;
      const saved = JSON.parse(raw) as unknown;
      const kind = (v: unknown) => (Array.isArray(v) ? "array" : v === null ? "null" : typeof v);
      return kind(saved) === kind(this.initial) ? saved : undefined;
    } catch {
      return undefined;
    }
  }

  /**
   * Store persistant : ce que d'autres composants écrivent dans son DataProvider (champ de formulaire,
   * sonic-jsonata `outputProvider="store.cle"`) est aussi enregistré, sans attendre la prochaine action.
   */
  private watchExternalWrites(): void {
    this.unwatchWrites?.();
    this.unwatchWrites = null;
    const id = this.dpId();
    if (!id || !this.persist.trim()) return;
    try {
      const provider = PublisherManager.get(id);
      let first = true;
      const onWrite = () => {
        // appel immédiat à l'abonnement : rien de neuf
        if (first) {
          first = false;
          return;
        }
        this.scheduleSave();
      };
      provider.onInternalMutation(onWrite);
      this.unwatchWrites = () => provider.offInternalMutation(onWrite);
    } catch {
      /* DataProvider indisponible : seules les actions enregistrent */
    }
  }

  private scheduleSave(): void {
    if (!this.persist.trim()) return;
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.save();
    }, 300);
  }

  private save(): void {
    const key = this.persist.trim();
    if (!key) return;
    try {
      this.syncFromProvider();
      const raw = JSON.stringify(this.state);
      // même plafond que l’état lui-même
      if (raw.length <= this.maxStateBytes) localStorage.setItem(key, raw);
    } catch {
      /* stockage plein, refusé ou indisponible : l’état reste en mémoire */
    }
  }

  private fail(message: string): void {
    // Visible en console (et donc dans render_artifact) : sinon l'action disparaît sans trace.
    if (message !== this.lastError) console.warn(`[sonic-store ${this.id || "?"}] ${message}`);
    this.lastError = message;
    this.dispatchEvent(
      new CustomEvent("error", {
        detail: { message },
        bubbles: true,
        composed: true,
      }),
    );
    this.publish();
  }

  private clone(v: unknown): unknown {
    if (v === null || typeof v !== "object") return v;
    try {
      return JSON.parse(JSON.stringify(v));
    } catch {
      return v;
    }
  }

  /** API élément : dispatch manuel. */
  dispatchAction(action: SonicActionMessage): void {
    registryDispatch(this.id, action);
  }

  render() {
    return html``;
  }
}

export default SonicStore;

/** Message lisible d'une erreur levée par le réducteur (les erreurs JSONata sont des objets {code, message, position}). */
export function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (err && typeof err === "object") {
    const e = err as { message?: unknown; code?: unknown; position?: unknown };
    if (typeof e.message === "string") {
      const where = typeof e.position === "number" ? ` (position ${e.position})` : "";
      return `${typeof e.code === "string" ? e.code + " : " : ""}${e.message}${where}`;
    }
    try {
      return JSON.stringify(err);
    } catch {
      /* objet circulaire */
    }
  }
  return String(err);
}

/**
 * État à réduire : la valeur courante du DataProvider (sans `lastError`) quand l'état et cette valeur sont des
 * objets ; sinon l'état interne. Les valeurs publiées sont gelées : elles sont partagées telles quelles (JSONata ne
 * modifie pas son entrée). Avec le radar `strictGet` de Concorde (proxys de lecture), copie JSON simple : pas de
 * proxy de DataProvider dans l'évaluation.
 */
export function syncedState(state: unknown, current: unknown): unknown {
  if (!state || typeof state !== "object" || Array.isArray(state)) return state;
  if (!current || typeof current !== "object" || Array.isArray(current)) return state;
  const rest = { ...(current as Record<string, unknown>) };
  delete rest.lastError;
  if (getStrictGetMode() !== StrictGetMode.Off) return JSON.parse(JSON.stringify(rest));
  return own(rest);
}

function isPlain(v: object): boolean {
  if (Array.isArray(v)) return true;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

/**
 * Valeur d'état possédée par le store : mêmes règles qu'un aller-retour JSON (clés `undefined` ou fonctions
 * retirées, `undefined` → `null` dans un tableau, nombres non finis → `null`, objets non simples sérialisés), puis
 * gel. Les sous-arbres déjà gelés (état précédent, valeurs publiées) sont repris tels quels : le coût est
 * proportionnel aux nœuds neufs. Les nœuds neufs sont ceux que JSONata vient de construire : ils sont normalisés
 * sur place.
 */
export function own<T>(v: T): T {
  if (v === null || typeof v !== "object") {
    if (typeof v === "number") return (Number.isFinite(v) ? (v === 0 ? 0 : v) : null) as T;
    return v;
  }
  if (Object.isFrozen(v)) return v;
  if (!isPlain(v)) return own(JSON.parse(JSON.stringify(v)) as T);
  if (Array.isArray(v)) {
    for (let i = 0; i < v.length; i++) {
      const x = v[i];
      v[i] = x === undefined || typeof x === "function" || typeof x === "symbol" ? null : own(x);
    }
  } else {
    const o = v as Record<string, unknown>;
    for (const k of Object.keys(o)) {
      const x = o[k];
      if (x === undefined || typeof x === "function" || typeof x === "symbol") delete o[k];
      else o[k] = own(x);
    }
  }
  return Object.freeze(v);
}

const SIZE = new WeakMap<object, number>();

/** Longueur de `JSON.stringify(v)` (valeur déjà passée par `own`), mise en cache par sous-arbre gelé. */
export function jsonSize(v: unknown): number {
  if (v === null || v === undefined) return 4;
  if (typeof v === "string") return JSON.stringify(v).length;
  if (typeof v !== "object") return String(JSON.stringify(v)).length;
  const hit = SIZE.get(v);
  if (hit !== undefined) return hit;
  let n = 2;
  if (Array.isArray(v)) {
    for (let i = 0; i < v.length; i++) n += (i ? 1 : 0) + jsonSize(v[i]);
  } else {
    let first = true;
    for (const k of Object.keys(v)) {
      n += (first ? 0 : 1) + JSON.stringify(k).length + 1 + jsonSize((v as Record<string, unknown>)[k]);
      first = false;
    }
  }
  if (Object.isFrozen(v)) SIZE.set(v, n);
  return n;
}
