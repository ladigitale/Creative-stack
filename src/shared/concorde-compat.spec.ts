import { describe, expect, it, beforeEach, vi } from "vitest";
import { PublisherManager } from "@supersoniks/concorde/utils";
import {
  evaluateIf,
  formatValue,
  isUnparsableJsonLike,
  pathGet,
  popShouldClose,
  fillNeedsGuard,
  fillShadowsMethod,
  installConcordeCompat,
  patchProgress,
  progressHasTransition,
  PROGRESS_TRANSITION,
} from "./concorde-compat";
import jsonata from "./jsonata-shim";
import { css } from "lit";
import "@supersoniks/concorde/progress";

type LitEl = HTMLElement & { updateComplete: Promise<boolean> };

const tick = () => new Promise((r) => setTimeout(r, 0));

async function mount(html: string): Promise<LitEl> {
  const host = document.createElement("div");
  host.innerHTML = html;
  document.body.appendChild(host);
  const el = host.firstElementChild as LitEl;
  await el.updateComplete;
  await tick();
  await el.updateComplete;
  return el;
}

const showsSlot = (el: HTMLElement) => !!el.shadowRoot?.querySelector("slot");

describe("règles sonic-if", () => {
  const rule = { key: "", equals: "", not: "", truthy: false, gt: "", lt: "" };
  it("chemins et comparaisons", () => {
    expect(pathGet({ a: { b: 3 } }, "a.b")).toBe(3);
    expect(pathGet({ a: null }, "a.b")).toBeUndefined();
    expect(evaluateIf({ s: "over" }, { ...rule, key: "s", equals: "over" })).toBe(true);
    expect(evaluateIf({ s: false }, { ...rule, key: "s", equals: "false" })).toBe(true);
    expect(evaluateIf({ s: "x" }, { ...rule, key: "s", not: "x" })).toBe(false);
    expect(evaluateIf({ n: 5 }, { ...rule, key: "n", gt: "4" })).toBe(true);
    expect(evaluateIf({ n: 5 }, { ...rule, key: "n", lt: "4" })).toBe(false);
    expect(evaluateIf({ n: 0 }, { ...rule, key: "n", truthy: true })).toBe(false);
  });
});

describe("sonic-if (Concorde classique complété)", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("sans attributs : garde le mode .condition de Concorde", async () => {
    const el = (await mount("<sonic-if></sonic-if>")) as LitEl & { condition: boolean };
    expect(showsSlot(el)).toBe(false);
    el.condition = true;
    await el.updateComplete;
    expect(showsSlot(el)).toBe(true);
  });

  it("dataProvider + key + equals, et suit les changements du DataProvider", async () => {
    const pub = PublisherManager.get("compatIf1");
    pub.set({ game: { status: "play" } });
    const el = await mount(
      '<sonic-if dataProvider="compatIf1" key="game.status" equals="over">Game over</sonic-if>',
    );
    expect(showsSlot(el)).toBe(false);
    pub.set({ game: { status: "over" } });
    await tick();
    await el.updateComplete;
    expect(showsSlot(el)).toBe(true);
    pub.set({ game: { status: "play" } });
    await tick();
    await el.updateComplete;
    expect(showsSlot(el)).toBe(false);
  });

  it("dataProvider hérité d'un ancêtre", async () => {
    PublisherManager.get("compatIf2").set({ paused: true });
    const host = document.createElement("div");
    host.setAttribute("dataProvider", "compatIf2");
    host.innerHTML = '<sonic-if key="paused" truthy>Pause</sonic-if>';
    document.body.appendChild(host);
    const el = host.firstElementChild as LitEl;
    await el.updateComplete;
    await tick();
    await el.updateComplete;
    expect(showsSlot(el)).toBe(true);
  });

  it("une mutation qui ne change pas la condition ne redessine pas", async () => {
    const pub = PublisherManager.get("compatIf4");
    pub.set({ phase: "play", t: 0 });
    const el = (await mount('<sonic-if dataProvider="compatIf4" key="phase" equals="play">Jeu</sonic-if>')) as LitEl & { render(): unknown };
    let renders = 0;
    const render = el.render.bind(el);
    el.render = () => (renders++, render());
    for (let t = 1; t <= 5; t++) pub.set({ phase: "play", t });
    await tick();
    await el.updateComplete;
    expect(renders).toBe(0);
    expect(showsSlot(el)).toBe(true);
    pub.set({ phase: "over", t: 6 });
    await tick();
    await el.updateComplete;
    expect(renders).toBe(1);
    expect(showsSlot(el)).toBe(false);
  });

  it("réagit à un changement d'attribut", async () => {
    PublisherManager.get("compatIf3").set({ lvl: 3 });
    const el = await mount('<sonic-if dataProvider="compatIf3" key="lvl" gt="5"></sonic-if>');
    expect(showsSlot(el)).toBe(false);
    el.setAttribute("gt", "2");
    await tick();
    await el.updateComplete;
    expect(showsSlot(el)).toBe(true);
  });
});

describe("sonic-value (Concorde classique complété)", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("formatValue", () => {
    expect(formatValue(42.7, "00000")).toBe("00042");
    expect(formatValue("abc", "00000")).toBe("abc");
    expect(formatValue(1234.5, "intl:fr-FR")).toBe(new Intl.NumberFormat("fr-FR").format(1234.5));
    expect(formatValue(0.25, "intl:fr-FR:percent")).toBe(
      new Intl.NumberFormat("fr-FR", { style: "percent" }).format(0.25),
    );
    expect(formatValue(7, "")).toBe("7");
  });

  it("format=00000 dans le rendu", async () => {
    PublisherManager.get("compatVal1").set({ score: 42 });
    const el = await mount('<sonic-value dataProvider="compatVal1" key="score" format="00000"></sonic-value>');
    expect(el.shadowRoot?.textContent?.trim()).toBe("00042");
  });

  it("format en propriété (liaison ::format d'un gabarit de liste)", async () => {
    PublisherManager.get("compatVal4").set({ total: 1234.5 });
    const el = await mount('<sonic-value dataProvider="compatVal4" key="total"></sonic-value>');
    (el as unknown as { format: string }).format = "intl:fr-FR";
    await tick();
    await el.updateComplete;
    expect(el.shadowRoot?.textContent?.trim()).toBe(new Intl.NumberFormat("fr-FR").format(1234.5));
  });

  it("valeur formatée rendue en texte, jamais en HTML", async () => {
    PublisherManager.get("compatVal5").set({ name: "<b>gras</b>" });
    const el = await mount('<sonic-value dataProvider="compatVal5" key="name" format="000"></sonic-value>');
    expect(el.shadowRoot?.querySelector("b")).toBeNull();
    expect(el.shadowRoot?.textContent?.trim()).toBe("<b>gras</b>");
  });

  it("sans format : rendu Concorde inchangé", async () => {
    PublisherManager.get("compatVal2").set({ label: "Niveau 3" });
    const el = await mount('<sonic-value dataProvider="compatVal2" key="label"></sonic-value>');
    expect(el.shadowRoot?.textContent?.trim()).toBe("Niveau 3");
  });

  it("une valeur « [Espace] pause » ne fait plus planter le Subscriber", async () => {
    expect(isUnparsableJsonLike("[Espace] pause")).toBe(true);
    expect(isUnparsableJsonLike("[1,2]")).toBe(false);
    expect(isUnparsableJsonLike("pause")).toBe(false);
    const pub = PublisherManager.get("compatVal3");
    pub.set({ hint: "ok" });
    const el = await mount('<sonic-value dataProvider="compatVal3" key="hint"></sonic-value>');
    expect(() => pub.set({ hint: "[Espace] pause" })).not.toThrow();
    await tick();
    await el.updateComplete;
    expect(el.shadowRoot?.textContent?.trim()).toBe("[Espace] pause");
  });
});

describe("fonctions JSONata creative-stack", () => {
  it("$cosine, $rankBySimilarity, $mediaUrl via le remplaçant de jsonata", async () => {
    expect(await jsonata("$cosine([1,0],[1,0])").evaluate({})).toBeCloseTo(1);
    expect(await jsonata('$mediaUrl({"url":"blob:x"})').evaluate({})).toBe("blob:x");
    const ranked = (await jsonata(
      '$rankBySimilarity(["a","b"], [[1,0],[0,1]], [0,1], 1)',
    ).evaluate({})) as unknown;
    expect(JSON.stringify(ranked)).toContain("b");
  });
});

describe("sonic-pop imbriqués : data-on-select par pop", () => {
  function build() {
    const host = document.createElement("div");
    host.innerHTML = `<div id="outer"><button>panneau</button><div slot="content" data-on-select="keep">
      <div id="inner"><button>liste</button><div slot="content"><button id="opt">choix</button></div></div>
      <button id="free">ailleurs</button></div></div>`;
    document.body.appendChild(host);
    const q = (s: string) => host.querySelector(s) as HTMLElement;
    const pathOf = (el: HTMLElement) => { const p: EventTarget[] = []; for (let n: HTMLElement | null = el; n; n = n.parentElement) p.push(n); p.push(document, window); return p; };
    return { outer: q("#outer"), inner: q("#inner"), opt: q("#opt"), free: q("#free"), pathOf };
  }
  it("un choix dans la liste ferme la liste, pas le panneau", () => {
    const { outer, inner, opt, pathOf } = build();
    expect(popShouldClose(inner, pathOf(opt), "click")).toBe(true);
    expect(popShouldClose(outer, pathOf(opt), "click")).toBe(false);
  });
  it("clic hors de la liste dans le panneau : le panneau reste ; appui hors de la liste la ferme", () => {
    const { outer, inner, free, pathOf } = build();
    expect(popShouldClose(outer, pathOf(free), "click")).toBe(false);
    expect(popShouldClose(inner, pathOf(free), "click")).toBe(false);
    expect(popShouldClose(inner, pathOf(free), "pointerdown")).toBe(true);
    expect(popShouldClose(outer, pathOf(free), "pointerdown")).toBe(false);
  });
  it("data-on-select=close explicite dans le panneau : le panneau se ferme", () => {
    const { outer, free, pathOf } = build();
    free.setAttribute("data-on-select", "close");
    expect(popShouldClose(outer, pathOf(free), "click")).toBe(true);
  });
});

describe("remplissage par un DataProvider : une clé ne remplace pas une méthode", () => {
  it("startTemplateFilling et les mises à jour ignorent `render` (donnée), remplissent le reste", () => {
    const pub = PublisherManager.get("compatFillRender") as unknown as {
      set(v: unknown): void;
      startTemplateFilling(h: object): void;
      stopTemplateFilling(h: object): void;
    };
    pub.set({ render: { engine: "gl" }, label: "a", focus: 3 });
    const handler = { render() { return "ok"; }, focus() { return 1; }, label: "", propertyMap: null };
    pub.startTemplateFilling(handler);
    expect(typeof handler.render).toBe("function");
    expect(typeof handler.focus).toBe("function");
    expect(handler.label).toBe("a");
    pub.set({ render: { engine: "2d" }, label: "b", focus: 4 });
    expect(typeof handler.render).toBe("function");
    expect(handler.label).toBe("b");
    pub.stopTemplateFilling(handler);
    expect(fillShadowsMethod({ render() {} }, "render", { a: 1 })).toBe(true);
    expect(fillShadowsMethod({ label: "x" }, "label", "y")).toBe(false);
  });

  it("sonic-subscriber branché sur un état avec une clé `render` (sonic-sketch) se rend toujours", async () => {
    await import("@supersoniks/concorde/subscriber");
    PublisherManager.get("compatSubRender").set({ render: { mode: "auto", engine: "gl" }, strokes: 3 });
    const el = await mount(`<sonic-subscriber dataProvider="compatSubRender"><span>x</span></sonic-subscriber>`);
    expect(typeof (el as unknown as { render: unknown }).render).toBe("function");
    PublisherManager.get("compatSubRender").set({ render: { mode: "cpu" }, strokes: 4 });
    (el as unknown as { requestUpdate(): void }).requestUpdate();
    await expect(el.updateComplete).resolves.toBeDefined();
    expect(typeof (el as unknown as { render: unknown }).render).toBe("function");
    expect(el.textContent).toContain("x");
    el.parentElement?.remove();
  });

  it("ne complète pas un code qui a déjà sa garde", () => {
    expect(fillNeedsGuard(function (this: { _templateFillListeners_: unknown }) { return typeof this._templateFillListeners_ === "function"; })).toBe(false);
    expect(fillNeedsGuard(() => 1)).toBe(false);
  });
});

describe("remplissage : propriété en lecture seule", () => {
  it("une donnée du même nom est ignorée, une propriété réglable est remplie", () => {
    class Host {
      stored = "";
      get style() { return {}; }
      get title() { return this.stored; }
      set title(v: string) { this.stored = v; }
    }
    class Child extends Host {}
    const h = new Child();
    expect(fillShadowsMethod(h, "style", "Râga")).toBe(true);
    expect(fillShadowsMethod(h, "title", "Râga")).toBe(false);
    expect(fillShadowsMethod(h, "stored", "Râga")).toBe(false);
    expect(fillShadowsMethod(h, "absent", "Râga")).toBe(false);
  });
});

describe("sonic-progress : la barre glisse d'une valeur à la suivante", () => {
  type ProgressCtor = CustomElementConstructor & { elementStyles: unknown[] };
  const ctor = () => customElements.get("sonic-progress") as ProgressCtor;

  it("la transition (180 ms, variable, sans animation si mouvement réduit) est ajoutée une fois aux styles de la classe", async () => {
    await customElements.whenDefined("sonic-progress");
    await tick();
    const styles = ctor().elementStyles;
    expect(styles.filter((st) => st === PROGRESS_TRANSITION)).toHaveLength(1);
    installConcordeCompat();
    expect(ctor().elementStyles.filter((st) => st === PROGRESS_TRANSITION)).toHaveLength(1);
    const text = PROGRESS_TRANSITION.cssText;
    expect(text).toMatch(/prefers-reduced-motion: no-preference/);
    expect(text).toMatch(/::-webkit-progress-value\s*\{[^}]*transition: width var\(--sc-progress-transition, 180ms\)/);
    expect(text).toMatch(/::-moz-progress-bar\s*\{[^}]*transition: width var\(--sc-progress-transition, 180ms\)/);
  });

  it("un élément rendu porte la feuille ; Concorde d'origine n'a pas de transition (sinon rien n'est ajouté)", async () => {
    const el = await mount(`<sonic-progress value="40" max="100"></sonic-progress>`);
    const root = el.shadowRoot!;
    const adopted = (root as ShadowRoot & { adoptedStyleSheets?: CSSStyleSheet[] }).adoptedStyleSheets ?? [];
    const inStyle = [...root.querySelectorAll("style")].some((st) => /progress-value[^{]*\{[^}]*transition/.test(st.textContent ?? ""));
    expect(inStyle || adopted.includes(PROGRESS_TRANSITION.styleSheet!)).toBe(true);
    expect(progressHasTransition(ctor().elementStyles.filter((st) => st !== PROGRESS_TRANSITION))).toBe(false);
    expect(progressHasTransition([css`progress::-webkit-progress-value { transition: width 0.3s; }`])).toBe(true);
    expect(progressHasTransition([css`progress::-webkit-progress-value { background: red; }`])).toBe(false);
    el.parentElement!.remove();
  });

  it("rendu serveur : un `document` sans querySelectorAll n'arrête pas le chargement", () => {
    class Fresh extends HTMLElement {
      static elementStyles: unknown[] = [];
    }
    vi.stubGlobal("document", {});
    try {
      expect(() => patchProgress(Fresh)).not.toThrow();
      expect(Fresh.elementStyles).toHaveLength(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
