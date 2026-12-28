/**
 * Compatibilité SDUI avec Concorde classique (5.x).
 *
 * La branche `4.9.98-visual-stack.*` de Concorde ajoutait au cœur trois comportements
 * utilisés par les artefacts déclaratifs. Concorde 5.x ne les a pas ; on les ajoute ici
 * **sans fork ni redéfinition** : les classes enregistrées par Concorde sont complétées
 * au chargement (prototype), et rien ne change quand les nouveaux attributs sont absents.
 *
 * - `sonic-if` : mode attributs `dataProvider` + `key` + `equals` / `not` / `truthy` / `gt` / `lt`.
 * - `sonic-value` : `format="00000"` (pad) ou `format="intl:fr-FR[:currency:EUR|:percent]"`.
 * - `sonic-value` : une valeur texte qui commence par `[` ou `{` sans être du JSON
 *   (« [Espace] pause ») ne fait plus planter le setter `props` du Subscriber.
 * - `sonic-states` : le contenu affiché n'est plus recréé à chaque rendu (clé stable, assignation
 *   d'une valeur identique ignorée) ; défilement, focus et saisie sont conservés.
 * - Remplissage des propriétés par un DataProvider (Subscriber : `sonic-subscriber`, `sonic-value`…) :
 *   une clé de la donnée ne remplace plus une méthode de l'élément (`render`, `update`, `focus`…).
 * - `sonic-progress` : la barre glisse d'une valeur à la suivante (transition de ~180 ms, réglable par
 *   `--sc-progress-transition`, aucune si l'utilisateur réduit les animations).
 *
 * Les classes sont lues dans `customElements` (pas via l'import) : en mode bundle autonome,
 * c'est la classe de Concorde core de la page qui est complétée, pas la copie embarquée.
 */
import { css, html, nothing, type CSSResult, type ReactiveController, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { templateContent } from "lit/directives/template-content.js";
import { HTML } from "@supersoniks/concorde/utils";
import Objects from "@supersoniks/concorde/core/utils/Objects";
import UrlPattern from "@supersoniks/concorde/core/utils/url-pattern";
import { PublisherProxy } from "@supersoniks/concorde/core/utils/PublisherProxy";
import "@supersoniks/concorde/if";
import "@supersoniks/concorde/value";
import { publisherAt } from "./dp-path";

const PATCHED_IF = Symbol.for("creative-stack.compat.if");
const PATCHED_VALUE = Symbol.for("creative-stack.compat.value");
const FORMAT_PROP = Symbol("sonicValueFormat");
const PATCHED_PROPS = Symbol.for("creative-stack.compat.props");

type Publisher = {
  get(): unknown;
  onAssign(handler: (v: unknown) => void, directHandlerCall?: boolean): void;
  offAssign(handler: (v: unknown) => void): void;
  onInternalMutation(handler: VoidFunction): void;
  offInternalMutation(handler: VoidFunction): void;
};

type LitHost = HTMLElement & {
  requestUpdate(): void;
  render(): unknown;
};

/** Lecture d'un chemin `a.b.c` (tolère les valeurs manquantes). */
export function pathGet(obj: unknown, path: string): unknown {
  if (!path) return obj;
  let cur: unknown = obj;
  for (const p of path.split(".").filter(Boolean)) {
    if (cur == null) return undefined;
    cur = (cur as Record<string, unknown>)[p];
  }
  return cur;
}

// ---------------------------------------------------------------------------
// sonic-if
// ---------------------------------------------------------------------------

export type IfRule = {
  key: string;
  equals: string;
  not: string;
  truthy: boolean;
  gt: string;
  lt: string;
};

/** Même sémantique que visual-stack : la première règle renseignée l'emporte. */
export function evaluateIf(root: unknown, rule: IfRule): boolean {
  const value = pathGet(root, rule.key);
  if (rule.equals !== "") return String(value) === rule.equals;
  if (rule.not !== "") return String(value) !== rule.not;
  if (rule.gt !== "") return Number(value) > Number(rule.gt);
  if (rule.lt !== "") return Number(value) < Number(rule.lt);
  return Boolean(value);
}

const IF_ATTRS = ["dataprovider", "key", "equals", "not", "truthy", "gt", "lt"];

type IfState = {
  rule: IfRule | null;
  publisher: Publisher | null;
  update: VoidFunction;
  observer: MutationObserver | null;
  /** Dernier résultat rendu : une mutation du DataProvider qui ne change pas la condition ne redessine rien. */
  last: boolean | null;
};

const ifStates = new WeakMap<HTMLElement, IfState>();

function readIfRule(el: HTMLElement): IfRule {
  return {
    key: el.getAttribute("key") ?? "",
    equals: el.getAttribute("equals") ?? "",
    not: el.getAttribute("not") ?? "",
    truthy: el.hasAttribute("truthy"),
    gt: el.getAttribute("gt") ?? "",
    lt: el.getAttribute("lt") ?? "",
  };
}

function resolveDataProvider(el: HTMLElement): string | null {
  const own = el.getAttribute("dataProvider");
  if (own) return own;
  const inherited = HTML.getAncestorAttributeValue(el, "dataProvider");
  return inherited || null;
}

function bindIf(el: LitHost): void {
  let state = ifStates.get(el);
  if (!state) {
    state = {
      rule: null,
      publisher: null,
      update: () => {
        const st = ifStates.get(el);
        if (st?.rule && st.publisher && st.last !== null && evaluateIf(st.publisher.get(), st.rule) === st.last) return;
        el.requestUpdate();
      },
      observer: null,
      last: null,
    };
    ifStates.set(el, state);
  }
  unbindPublisher(state);
  state.last = null;

  const rule = readIfRule(el);
  const hasRule =
    rule.key !== "" ||
    rule.truthy ||
    rule.equals !== "" ||
    rule.not !== "" ||
    rule.gt !== "" ||
    rule.lt !== "";
  const dataProvider = hasRule ? resolveDataProvider(el) : null;

  if (dataProvider) {
    const publisher = publisherAt(dataProvider) as unknown as Publisher;
    state.rule = rule;
    state.publisher = publisher;
    publisher.onAssign(state.update, false);
    publisher.onInternalMutation(state.update);
  } else {
    state.rule = null;
  }

  if (!state.observer && typeof MutationObserver !== "undefined") {
    state.observer = new MutationObserver(() => {
      bindIf(el);
      el.requestUpdate();
    });
    state.observer.observe(el, { attributes: true, attributeFilter: IF_ATTRS });
  }
}

function unbindPublisher(state: IfState): void {
  if (!state.publisher) return;
  state.publisher.offAssign(state.update);
  state.publisher.offInternalMutation(state.update);
  state.publisher = null;
}

function unbindIf(el: HTMLElement): void {
  const state = ifStates.get(el);
  if (!state) return;
  unbindPublisher(state);
  state.observer?.disconnect();
  state.observer = null;
}

const withController = new WeakSet<HTMLElement>();

function attachIfController(el: LitHost): void {
  if (withController.has(el)) return;
  withController.add(el);
  const host = el as LitHost & { addController(c: ReactiveController): void };
  // addController appelle hostConnected tout de suite si l'élément est déjà connecté.
  host.addController({
    hostConnected: () => bindIf(el),
    hostDisconnected: () => unbindIf(el),
  });
}

function patchIf(ctor: CustomElementConstructor): void {
  const proto = ctor.prototype as LitHost & { [PATCHED_IF]?: boolean };
  if (Object.prototype.hasOwnProperty.call(proto, PATCHED_IF)) return;
  proto[PATCHED_IF] = true;

  const render = proto.render;

  // connectedCallback / disconnectedCallback sont capturés par customElements.define :
  // les remplacer sur le prototype après coup n'aurait aucun effet. On passe donc par un
  // ReactiveController Lit, ajouté au premier rendu (render, lui, est relu à chaque appel).
  proto.render = function (this: LitHost) {
    attachIfController(this);
    const state = ifStates.get(this);
    if (!state?.rule || !state.publisher) return render.call(this);
    const on = evaluateIf(state.publisher.get(), state.rule);
    state.last = on;
    return on ? html`<slot></slot>` : nothing;
  };
}

// ---------------------------------------------------------------------------
// sonic-value
// ---------------------------------------------------------------------------

/** Formatage de `sonic-value` (`""` = pas de format, valeur brute). */
export function formatValue(raw: unknown, format: string): string {
  const s = String(raw);
  if (!format) return s;
  if (format.startsWith("intl:")) {
    const [locale = "fr-FR", style, currency = "EUR"] = format.slice(5).split(":");
    const n = Number(raw);
    if (!Number.isFinite(n)) return s;
    if (style === "currency") {
      return new Intl.NumberFormat(locale || "fr-FR", { style: "currency", currency }).format(n);
    }
    if (style === "percent") {
      return new Intl.NumberFormat(locale || "fr-FR", { style: "percent" }).format(n);
    }
    return new Intl.NumberFormat(locale || "fr-FR").format(n);
  }
  if (/^0+$/.test(format)) {
    const n = Math.floor(Number(raw));
    if (!Number.isFinite(n)) return s;
    return String(n).padStart(format.length, "0");
  }
  return s;
}

type SubscriberHost = LitHost & {
  props: unknown;
  _props: unknown;
  publisher: { get(): unknown; set(v: unknown): void } | null;
};

/** Vrai si `v` ferait échouer le `JSON.parse` du setter `props` de Concorde. */
export function isUnparsableJsonLike(v: unknown): v is string {
  if (typeof v !== "string") return false;
  const first = v.trim().charAt(0);
  if (first !== "{" && first !== "[") return false;
  try {
    JSON.parse(v);
    return false;
  } catch {
    return true;
  }
}

function findAccessor(proto: object, name: string): { owner: object; desc: PropertyDescriptor } | null {
  let cur: object | null = proto;
  while (cur) {
    const desc = Object.getOwnPropertyDescriptor(cur, name);
    if (desc && (desc.get || desc.set)) return { owner: cur, desc };
    cur = Object.getPrototypeOf(cur);
  }
  return null;
}

/**
 * Le setter `props` du mixin Subscriber fait `JSON.parse` sans garde sur toute chaîne
 * commençant par `{` ou `[`. Pour ces chaînes-là seulement, on garde la valeur brute
 * en reprenant le reste du setter d'origine à l'identique.
 */
export function guardSubscriberProps(ctor: CustomElementConstructor): void {
  const found = findAccessor(ctor.prototype, "props");
  if (!found?.desc.set) return;
  const { owner, desc } = found;
  const marked = owner as { [PATCHED_PROPS]?: boolean };
  if (Object.prototype.hasOwnProperty.call(marked, PATCHED_PROPS)) return;
  marked[PATCHED_PROPS] = true;
  const originalSet = desc.set as (this: SubscriberHost, v: unknown) => void;
  Object.defineProperty(owner, "props", {
    ...desc,
    set(this: SubscriberHost, value: unknown) {
      if (!isUnparsableJsonLike(value)) {
        originalSet.call(this, value);
        return;
      }
      if (value == this._props) return;
      this._props = value;
      if (this.publisher && this.publisher.get() != value) this.publisher.set(value);
      this.requestUpdate();
    },
  });
}

function patchValue(ctor: CustomElementConstructor): void {
  guardSubscriberProps(ctor);
  const proto = ctor.prototype as SubscriberHost & { [PATCHED_VALUE]?: boolean };
  if (Object.prototype.hasOwnProperty.call(proto, PATCHED_VALUE)) return;
  proto[PATCHED_VALUE] = true;
  // `format` aussi en propriété : une liaison de gabarit (`"::format": "intl:fr-FR"`) écrit la
  // propriété, pas l'attribut ; sans accesseur, la valeur restait brute et rien ne se redessinait.
  if (!Object.prototype.hasOwnProperty.call(proto, "format")) {
    Object.defineProperty(proto, "format", {
      configurable: true,
      get(this: SubscriberHost & { [FORMAT_PROP]?: string }) {
        return this[FORMAT_PROP] ?? this.getAttribute("format") ?? "";
      },
      set(this: SubscriberHost & { [FORMAT_PROP]?: string }, value: unknown) {
        const next = value == null ? undefined : String(value);
        if (next === this[FORMAT_PROP]) return;
        this[FORMAT_PROP] = next;
        this.requestUpdate();
      },
    });
  }
  const render = proto.render;
  proto.render = function (this: SubscriberHost) {
    const format = this.getAttribute("format") ?? (this as SubscriberHost & { [FORMAT_PROP]?: string })[FORMAT_PROP] ?? "";
    const raw = this.props;
    if (!format || typeof raw === "object" || raw === undefined) return render.call(this);
    // Texte, jamais du HTML : une valeur non numérique (saisie d'un visiteur…) revient telle quelle.
    return html`${formatValue(raw, format)}<slot name="prefix"></slot><slot></slot
      ><slot name="suffix"></slot>` as TemplateResult;
  };
}

// ---------------------------------------------------------------------------
// sonic-pop imbriqués : `data-on-select` résolu POUR CHAQUE pop.
//
// Concorde lit `data-on-select` sur l'ancêtre le plus proche de la cible, une seule fois pour tous les pops
// ouverts : une liste de choix (pop) posée dans un panneau `data-on-select="keep"` reste alors ouverte après
// le choix, et la passer en "close" referme aussi le panneau. Ici chaque pop ne regarde que le chemin entre
// la cible et SON contenu : le panneau garde "keep", la liste imbriquée se ferme au choix.

type PopLike = HTMLElement & { open?: boolean; hide?: () => void };
type PopCtor = CustomElementConstructor & { pops?: Set<PopLike>; prototype: { _handleClosePop?: (e: Event) => void } };

/** Décision d'un pop ouvert pour un clic ou un appui (exportée pour les tests). */
export function popShouldClose(pop: HTMLElement, path: EventTarget[], type: string): boolean {
  const popContainsTarget = path.includes(pop);
  if (type === "pointerdown") return !popContainsTarget;
  if (type !== "click") return false;
  const content = pop.querySelector(":scope > [slot=\"content\"]");
  const idx = content ? path.indexOf(content) : -1;
  // Clic hors du contenu : la fermeture « en dehors » se fait au pointerdown.
  if (idx === -1) return false;
  for (let i = 0; i <= idx; i++) {
    const el = path[i];
    if (!(el instanceof Element)) continue;
    const v = el.getAttribute("data-on-select");
    if (v === "keep") return false;
    if (v) return true;
  }
  return true;
}

function patchPop(ctor: PopCtor): void {
  const proto = ctor.prototype;
  const old = proto._handleClosePop;
  if (!old || (proto as { __sonicNestedPop?: boolean }).__sonicNestedPop) return;
  (proto as { __sonicNestedPop?: boolean }).__sonicNestedPop = true;
  const handler = (e: Event): void => {
    const pops = ctor.pops;
    if (!pops) return;
    const path = e.composedPath();
    for (const pop of [...pops]) {
      if (!pop.open) continue;
      if (popShouldClose(pop, path, e.type)) pop.hide?.();
    }
  };
  proto._handleClosePop = handler;
  // Écouteurs déjà posés par un pop connecté avant le correctif : on les remplace.
  if (ctor.pops && ctor.pops.size > 0 && typeof document !== "undefined") {
    document.removeEventListener("pointerdown", old);
    document.removeEventListener("click", old);
    document.addEventListener("pointerdown", handler);
    document.addEventListener("click", handler);
  }
}

// ---------------------------------------------------------------------------
// sonic-states : ne plus recréer le contenu affiché à chaque rendu.
//
// Concorde 5.1.3 / 6.0.0 (`src/core/components/functional/states/states.ts`) :
// - `onStateAssign` appelle `requestUpdate()` à chaque assignation du publisher de `data-path`,
//   même quand la valeur n'a pas changé (une assignation du parent notifie aussi l'enfant) ;
// - `render()` passe à `repeat` la clé `index + new Date().getTime()` : la clé change à chaque
//   rendu, Lit détruit et recrée tout le contenu des templates (champs, listes, sonic-sdui…) :
//   défilement remis à 0, focus et saisie perdus. Le Subscriber re-rend aussi l'élément à chaque
//   assignation de son dataProvider, donc à chaque frappe dans un champ du même DataProvider.
// Correctif : garde d'égalité sur l'assignation et clé stable (template + état). Le contenu n'est
// recréé que si l'état ou le template retenu change (comme avant dans ce cas). Appliqué seulement
// tant que le `render` d'origine contient la clé horodatée : une correction amont le désactive.

const PATCHED_STATES = Symbol.for("creative-stack.compat.states");
const GUARDED_ASSIGN = Symbol("guardedStateAssign");

type StatesHost = LitHost & {
  state: unknown;
  inverted: boolean;
  states?: unknown;
  statePath: string;
  statePublisher?: Publisher;
  onStateAssign: ((value: unknown) => void) & { [GUARDED_ASSIGN]?: true };
  templatePartsList: HTMLTemplateElement[];
  templateValueAttribute: string;
  handleStates(state: string): unknown[];
};

/** Vrai si l'assignation `next` ne change rien à l'état affiché `current` (exportée pour les tests). */
export function sameStateValue(current: unknown, next: unknown): boolean {
  if (current === next) return true;
  const primitive = (v: unknown) => v == null || (typeof v !== "object" && typeof v !== "function");
  // Objets : toujours une mise à jour (deux objets distincts donneraient le même String()).
  if (!primitive(current) || !primitive(next)) return false;
  if (current == null || next == null) return false;
  return String(current) === String(next);
}

/** Le `render` d'origine utilise-t-il encore la clé horodatée ? (sinon : corrigé en amont). */
export function statesRenderNeedsStableKey(render: unknown): boolean {
  if (typeof render !== "function") return false;
  const src = Function.prototype.toString.call(render);
  // Tolère la sortie des compilateurs : `(/* @__PURE__ */ new Date()).getTime()`.
  return /new Date\(\)[\s\S]{0,4}\.getTime\(\)|Date\.now\(\)/.test(src);
}

const templateIds = new WeakMap<HTMLTemplateElement, number>();
let nextTemplateId = 0;
function templateId(t: HTMLTemplateElement): number {
  let id = templateIds.get(t);
  if (id === undefined) {
    id = ++nextTemplateId;
    templateIds.set(t, id);
  }
  return id;
}

/** Remplace (une fois par instance) `onStateAssign` par une version qui ignore les valeurs inchangées. */
function guardStateAssign(el: StatesHost): void {
  const original = el.onStateAssign;
  if (typeof original !== "function" || original[GUARDED_ASSIGN]) return;
  const guarded = ((value: unknown) => {
    if (sameStateValue(el.state, value)) return;
    original(value);
  }) as StatesHost["onStateAssign"];
  guarded[GUARDED_ASSIGN] = true;
  // Même référence pour l'offAssign de disconnectedCallback et les reconnexions suivantes.
  el.onStateAssign = guarded;
  // connectedCallback (capturé par customElements.define) a déjà abonné l'original : on échange.
  const pub = el.statePublisher;
  if (el.statePath && pub && el.isConnected) {
    pub.offAssign(original);
    pub.onAssign(guarded, false);
  }
}

/**
 * Copie fidèle de `SonicStates.render()` (Concorde 5.1.3 / 6.0.0) ; seule la clé de `repeat`
 * change : `template + état` au lieu de `index + new Date().getTime()`.
 */
function renderStatesStable(this: StatesHost): unknown {
  let state = this.state as string;
  if ((!Array.isArray(state) && Objects.isObject(state)) || state == null) {
    state = "";
  }

  const programmaticTemplates = this.handleStates(state);
  if (programmaticTemplates.length > 0) {
    return html`${programmaticTemplates}`;
  }

  const templates: HTMLTemplateElement[] = [];
  for (const t of this.templatePartsList) {
    let path = t.getAttribute(this.templateValueAttribute) as string;
    let stateToMatch = state;
    if (this.inverted) {
      stateToMatch = path;
      path = state;
    }
    if (path == "") path = this.inverted ? ".*?" : "^$";
    const regexp = new RegExp(path);
    if (regexp.test(stateToMatch + "")) {
      templates.push(t);
      t.removeAttribute("mode");
    } else {
      const urlPattern = new UrlPattern(path) as UrlPattern & { names: string[] };
      if (urlPattern.names.length > 0 && urlPattern.match(stateToMatch)) {
        t.setAttribute("mode", "patternMatching");
        templates.push(t);
      }
    }
  }

  const stateKey = String(state);
  return html`${repeat(
    templates,
    (template) => templateId(template) + "\u0001" + stateKey,
    (template) => {
      if (template?.hasAttribute("dataProviderExpression")) {
        const dataProviderExpression = template.getAttribute("dataProviderExpression") as string;
        let dataProvider = "";
        let stateToMatch = state;
        let path: string = template.getAttribute(this.templateValueAttribute) as string;
        if (this.inverted) {
          stateToMatch = path;
          path = state;
        }
        if (path == "") path = this.inverted ? "*" : "^$";
        if (template.getAttribute("mode") == "patternMatching") {
          const matcher = new UrlPattern(path);
          const filler = new UrlPattern(dataProviderExpression);
          dataProvider = filler.stringify(matcher.match(stateToMatch));
        } else {
          const regexp = new RegExp(path);
          const match = (stateToMatch + "").match(regexp);
          if (match) {
            dataProvider = match.shift()?.replace(regexp, dataProviderExpression) as string;
          }
        }
        return html`<div style="display:contents" dataProvider="${dataProvider}">
          ${templateContent(template)}
        </div>`;
      }
      return templateContent(template);
    },
  )}`;
}

function patchStates(ctor: CustomElementConstructor): void {
  const proto = ctor.prototype as StatesHost & { [PATCHED_STATES]?: boolean };
  if (Object.prototype.hasOwnProperty.call(proto, PATCHED_STATES)) return;
  proto[PATCHED_STATES] = true;
  if (!statesRenderNeedsStableKey(proto.render)) return;
  proto.render = function (this: StatesHost) {
    guardStateAssign(this);
    return renderStatesStable.call(this);
  };
}

// ---------------------------------------------------------------------------
// Remplissage des propriétés : une clé de donnée ne remplace pas une méthode.
//
// Le Subscriber se fait remplir par son publisher (`startTemplateFilling` puis `_publishTemplateFilling_`) :
// toute clé de la donnée qui existe déjà sur l'élément y est assignée. Une donnée qui a une clé `render` (état de
// `sonic-sketch`), `update`, `focus`… écrasait alors la méthode de l'élément par un objet (« this.render is not a
// function » au rendu suivant). Une donnée n'est jamais une fonction : ces clés-là sont ignorées, les autres
// sont remplies comme avant. Copie fidèle des deux méthodes de PublisherProxy (Concorde 5 à 7), garde en plus ;
// rien n'est fait si leur code ne ressemble plus à celui attendu (correction ou refonte en amont).

const PATCHED_FILL = Symbol.for("creative-stack.compat.fill");

type FillHandler = Record<string, unknown> & { propertyMap?: Record<string, string> | null };
type FillProto = {
  _templateFillListeners_: Set<FillHandler>;
  _value_: unknown;
  startTemplateFilling(handler: FillHandler): void;
  _publishTemplateFilling_(key: string, value: unknown): void;
  [PATCHED_FILL]?: boolean;
};

/** Vrai si remplir `handler[key]` avec `value` remplacerait une méthode par une donnée. */
export function fillShadowsMethod(handler: object, key: string, value: unknown): boolean {
  if (typeof (handler as Record<string, unknown>)[key] === "function" && typeof value !== "function") return true;
  // propriété en lecture seule (`style` au rendu serveur, `children`…) : l'écrire lèverait une erreur
  for (let o: object | null = handler; o; o = Object.getPrototypeOf(o)) {
    const d = Object.getOwnPropertyDescriptor(o, key);
    if (d) return !!d.get && !d.set;
  }
  return false;
}

/** Le code de cette méthode est-il celui, sans garde, que l'on sait compléter ? */
export function fillNeedsGuard(fn: unknown): boolean {
  if (typeof fn !== "function") return false;
  const src = Function.prototype.toString.call(fn);
  return src.includes("_templateFillListeners_") && !/["']function["']/.test(src);
}

/** Complète le prototype de PublisherProxy (idempotent). Vrai s'il est (ou était déjà) complété. */
export function guardTemplateFilling(proto: object | null | undefined): boolean {
  const p = proto as FillProto | null | undefined;
  if (!p || typeof p !== "object") return false;
  if (Object.prototype.hasOwnProperty.call(p, PATCHED_FILL)) return true;
  if (!fillNeedsGuard(p.startTemplateFilling) || !fillNeedsGuard(p._publishTemplateFilling_)) return false;
  p[PATCHED_FILL] = true;
  p.startTemplateFilling = function (this: FillProto, handler: FillHandler) {
    this._templateFillListeners_.add(handler);
    if (typeof this._value_ != "object") return;
    const v = this._value_ as Record<string, unknown>;
    for (const z in v) {
      let valueKey = z;
      const value = v[z];
      if (handler.propertyMap && handler.propertyMap[z]) valueKey = handler.propertyMap[z];
      if (fillShadowsMethod(handler, valueKey, value)) continue;
      if (typeof handler[z] != "undefined" && handler[z] !== value) handler[valueKey] = value;
    }
  };
  p._publishTemplateFilling_ = function (this: FillProto, key: string, value: unknown) {
    this._templateFillListeners_.forEach((handler) => {
      const desc = Object.getOwnPropertyDescriptor(handler, key);
      if (desc && !desc.set && !desc.writable) return;
      const k = handler.propertyMap && handler.propertyMap[key] ? handler.propertyMap[key] : key;
      if (fillShadowsMethod(handler, k, value)) return;
      if (typeof handler[k] != "undefined" && handler[k] !== value) handler[k] = value;
    });
  };
  return true;
}

const PATCHED_SUB = Symbol.for("creative-stack.compat.subscriber");

/**
 * Le publisher d'un élément de la page peut venir d'une autre copie de Concorde que celle importée ici (bundle
 * autonome) : son prototype est complété juste avant le premier remplissage (`startPublisher`).
 */
function patchSubscriberFill(ctor: CustomElementConstructor): void {
  const proto = ctor.prototype as { startPublisher?: () => void; publisher?: unknown; [PATCHED_SUB]?: boolean };
  if (typeof proto.startPublisher !== "function" || Object.prototype.hasOwnProperty.call(proto, PATCHED_SUB)) return;
  proto[PATCHED_SUB] = true;
  const start = proto.startPublisher;
  proto.startPublisher = function (this: { publisher?: unknown }) {
    if (this.publisher && typeof this.publisher === "object") guardTemplateFilling(Object.getPrototypeOf(this.publisher));
    return start.call(this);
  };
}

const FILLED_TAGS = ["sonic-subscriber", "sonic-value", "sonic-states", "sonic-list", "sonic-if"];

// --------------------------------------------------------------------------- sonic-progress : transition

/**
 * `sonic-progress` est un `<progress>` natif dans son shadow DOM, sans transition : publiée par paliers (calcul
 * en worker, ~120 ms), la barre saute. Les artefacts ne peuvent pas la styler (pas de `::part`), d'où cette
 * feuille ajoutée aux styles de la classe. Durée : `--sc-progress-transition` (180 ms par défaut, `0s` pour
 * aucune) ; rien si l'utilisateur réduit les animations. Règles séparées : un sélecteur inconnu (pseudo-élément
 * d'un autre moteur) invaliderait toute la règle.
 */
export const PROGRESS_TRANSITION: CSSResult = css`
  @media (prefers-reduced-motion: no-preference) {
    progress::-webkit-progress-value {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
    progress::-moz-progress-bar {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
  }
`;

/** Vrai si les styles donnent déjà une transition à la valeur de la barre (Concorde l'a fait en amont). */
export function progressHasTransition(styles: unknown): boolean {
  const list = (Array.isArray(styles) ? styles.flat(Infinity) : [styles]) as unknown[];
  return list.some((st) => {
    if (st === PROGRESS_TRANSITION) return true;
    let text = "";
    try {
      text = typeof (st as { cssText?: unknown })?.cssText === "string" ? (st as { cssText: string }).cssText
        : typeof CSSStyleSheet !== "undefined" && st instanceof CSSStyleSheet ? [...st.cssRules].map((r) => r.cssText).join("\n") : "";
    } catch { /* feuille illisible */ }
    return /(-webkit-progress-value|-moz-progress-bar)[^{]*\{[^}]*transition/.test(text);
  });
}

const PATCHED_PROGRESS = Symbol.for("creative-stack.compat.progress");

/** Ajoute la transition aux styles de la classe (éléments à venir) et aux éléments déjà rendus du document. */
export function patchProgress(ctor: CustomElementConstructor, tag = "sonic-progress"): void {
  const c = ctor as unknown as { elementStyles?: unknown[]; [PATCHED_PROGRESS]?: boolean };
  if (Object.prototype.hasOwnProperty.call(c, PATCHED_PROGRESS)) return;
  c[PATCHED_PROGRESS] = true;
  if (!Array.isArray(c.elementStyles) || progressHasTransition(c.elementStyles)) return;
  c.elementStyles.push(PROGRESS_TRANSITION);
  // rendu serveur : le DOM de substitution a un `document` sans `querySelectorAll`
  if (typeof document === "undefined" || typeof document.querySelectorAll !== "function") return;
  for (const el of document.querySelectorAll(tag)) {
    const root = el.shadowRoot;
    const sheet = PROGRESS_TRANSITION.styleSheet;
    if (!root) continue;
    if (sheet && "adoptedStyleSheets" in root) {
      if (!root.adoptedStyleSheets.includes(sheet)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    } else if (!root.querySelector("style[data-progress-transition]")) {
      const st = document.createElement("style");
      st.setAttribute("data-progress-transition", "");
      st.textContent = PROGRESS_TRANSITION.cssText;
      root.append(st);
    }
  }
}

// ---------------------------------------------------------------------------

let installed = false;

/** Installe les compléments (idempotent). Appelé à l'import de ce module. */
export function installConcordeCompat(): void {
  if (installed || typeof customElements === "undefined") return;
  installed = true;
  const ifCtor = customElements.get("sonic-if");
  if (ifCtor) patchIf(ifCtor);
  else void customElements.whenDefined("sonic-if").then((c) => patchIf(c));
  const valueCtor = customElements.get("sonic-value");
  if (valueCtor) patchValue(valueCtor);
  else void customElements.whenDefined("sonic-value").then((c) => patchValue(c));
  const popCtor = customElements.get("sonic-pop");
  if (popCtor) patchPop(popCtor as PopCtor);
  else void customElements.whenDefined("sonic-pop").then((c) => patchPop(c as PopCtor));
  guardTemplateFilling(PublisherProxy.prototype);
  for (const tag of FILLED_TAGS) {
    const c = customElements.get(tag);
    if (c) patchSubscriberFill(c);
    else void customElements.whenDefined(tag).then((d) => patchSubscriberFill(d));
  }
  const statesCtor = customElements.get("sonic-states");
  if (statesCtor) patchStates(statesCtor);
  else void customElements.whenDefined("sonic-states").then((c) => patchStates(c));
  const progressCtor = customElements.get("sonic-progress");
  if (progressCtor) patchProgress(progressCtor);
  else void customElements.whenDefined("sonic-progress").then((c) => patchProgress(c));
}

installConcordeCompat();
