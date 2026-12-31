/** Logique pure du rack modulaire : lecture du patch, graphe envoyé au processeur, rangement des façades. */
import { nodeOf, readLinks, type CableLink } from "../../interactive";
import { readMacros, wire, type Macro, type MacroTarget } from "./macro";
import { handOf, lifeOf, pitched } from "./life";
import { TEXT_MAX } from "./speech";
import { DEF, MAX_IMAGES, MAX_MODULES, type ModuleDef } from "./defs";

/** `p` réglages entendus, `base` réglages propres (sans macro), `by` macro qui tient chaque potard. */
export type RackModule = { id: string; def: ModuleDef; p: number[]; base: number[]; by: ({ x: Macro; t: MacroTarget } | undefined)[]; text?: string };
/** Horloge MIDI suivie par les modules CLOCK, et appareils choisis (noms, `all` ou `first` ; micro : identifiant). */
export type RackPorts = { sync: boolean; in: string; out: string; mic: string };
export type Rack = { modules: RackModule[]; cables: CableLink[]; playing: boolean; selected: string; macros: Macro[]; ports: RackPorts; take: string;
  /** Petites variations de tous les réglages : vide, aucune ; sinon le module dont la première sortie dit l'intensité du morceau (ou `on`). */
  life: string };
export type Graph = {
  k: "graph";
  mods: { id: string; t: string; p: number[]; v: number; h?: number[]; s?: [number, number] }[];
  /** [module source, sortie, module cible, entrée] */
  cab: [string, number, string, number][];
  /** Prise : quand elle change, aucun module ne garde sa mémoire. */
  take: string;
  life: string;
};

const ID = /^[a-z0-9_-]{1,24}$/i;

/**
 * Patch lu dans un DataProvider : `{modules: [{id, type, p: {potard: valeur}}], cables: [{from: "id.sortie", to: "id.entrée"}], playing, selected}`.
 * `take` (texte ou nombre) : quand il change, tout repart de zéro (compteurs, échos), même les modules de même identifiant.
 * `life` (true, ou l'identifiant d'un module) : tous les réglages continus bougent un tout petit peu, tout le temps, en suivant l'arc du morceau (voir life.ts).
 * Types, prises et potards inconnus ignorés ; valeurs bornées ; une entrée ne garde que son dernier câble.
 */
export function readRack(v: unknown): Rack {
  const r = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const seen = new Set<string>();
  const modules: RackModule[] = [];
  let images = 0;
  for (const raw of Array.isArray(r.modules) ? r.modules : []) {
    const m = (raw && typeof raw === "object" ? raw : {}) as { id?: unknown; type?: unknown; p?: unknown };
    const id = String(m.id ?? "");
    const def = DEF.get(String(m.type));
    if (!def || !ID.test(id) || seen.has(id) || modules.length >= MAX_MODULES) continue;
    if (def.image && ++images > MAX_IMAGES) continue;
    seen.add(id);
    const p = (m.p && typeof m.p === "object" ? m.p : {}) as Record<string, unknown>;
    const base = def.knobs.map((k) => {
      const n = p[k.id];
      return typeof n === "number" && Number.isFinite(n) ? Math.min(k.max, Math.max(k.min, n)) : k.def;
    });
    const text = def.text === undefined ? undefined : typeof p.text === "string" && p.text.trim() ? p.text.slice(0, TEXT_MAX) : def.text;
    modules.push({ id, def, p: [...base], base, by: [], ...(text === undefined ? {} : { text }) });
  }
  const byId = new Map(modules.map((m) => [m.id, m]));
  const last = new Map<string, CableLink>();
  for (const c of readLinks(r.cables)) {
    const out = byId.get(nodeOf(c.from))?.def.outs.find((o) => o.id === part(c.from));
    const to = byId.get(nodeOf(c.to))?.def.ins.find((o) => o.id === part(c.to));
    if (!out || !to || (out.kind === "image") !== (to.kind === "image")) continue;
    last.set(c.to, c);
  }
  const macros = readMacros(r.macros);
  wire(macros, modules);
  const io = (r.ports && typeof r.ports === "object" ? r.ports : {}) as Record<string, unknown>;
  const text = (x: unknown, or: string) => (typeof x === "string" && x ? x.slice(0, 200) : or);
  const ports = { sync: io.sync === true, in: text(io.in, "all"), out: text(io.out, "all"), mic: text(io.mic, "") };
  return { ports, modules, macros, cables: [...last.values()], playing: r.playing !== false, selected: String(r.selected ?? ""), take: String(r.take ?? ""), life: r.life === true ? "on" : typeof r.life === "string" ? r.life.slice(0, 24) : "" };
}

const part = (jack: string) => jack.slice(nodeOf(jack).length + 1);
const indexOut = (m: RackModule | undefined, jack: string) => (m ? m.def.outs.findIndex((o) => o.id === part(jack)) : -1);
const indexIn = (m: RackModule | undefined, jack: string) => (m ? m.def.ins.findIndex((o) => o.id === part(jack)) : -1);

/** Graphe pour le processeur : modules triés de la source vers la sortie (les boucles retardent d'un échantillon). */
export function toGraph(rack: Rack): Graph {
  const byId = new Map(rack.modules.map((m) => [m.id, m]));
  const before = new Map<string, string[]>();
  for (const c of rack.cables) before.set(nodeOf(c.to), [...(before.get(nodeOf(c.to)) ?? []), nodeOf(c.from)]);
  const done = new Set<string>();
  const sorted: RackModule[] = [];
  const visit = (id: string) => {
    if (done.has(id)) return;
    done.add(id);
    for (const b of before.get(id) ?? []) visit(b);
    sorted.push(byId.get(id)!);
  };
  for (const m of rack.modules) visit(m.id);
  const cab = rack.cables
    .filter((c) => !isImage(byId, c))
    .map((c): Graph["cab"][number] => {
      const a = byId.get(nodeOf(c.from))!;
      const b = byId.get(nodeOf(c.to))!;
      return [a.id, indexOut(a, c.from), b.id, indexIn(b, c.to) - b.def.ins.filter((j) => j.kind === "image").length];
    });
  const tuned = rack.life ? pitched(rack.modules, rack.cables) : new Set<string>();
  return {
    k: "graph",
    take: rack.take,
    life: rack.life,
    // l'écran de façade montre la première sortie branchée ; un module d'image n'a ici que ses tensions
    mods: sorted.map((m) => ({
      id: m.id, t: m.def.image && m.def.type !== "luma" ? "img" : m.def.type, p: m.def.image ? [] : m.p,
      v: cab.filter((c) => c[0] === m.id).reduce((x, c) => Math.min(x, c[1]), 9) % 9,
      h: rack.life ? lifeOf(m, tuned) : undefined,
      s: rack.life ? handOf(m, byId, rack.cables) : undefined,
    })),
    cab,
  };
}
const isImage = (byId: Map<string, RackModule>, c: CableLink) => byId.get(nodeOf(c.to))?.def.ins.find((j) => j.id === part(c.to))?.kind === "image";

/** Longueur totale des câbles quand les façades (largeur `w`) remplissent des rangées de largeur `width`. */
export function cableLength(order: readonly string[], w: ReadonlyMap<string, number>, links: readonly [string, string][], width: number, rowH: number): number {
  const pos = new Map<string, { x: number; y: number }>();
  let x = 0;
  let y = 0;
  for (const id of order) {
    const k = w.get(id) ?? 1;
    if (x > 0 && x + k > width + 0.5) {
      x = 0;
      y += rowH;
    }
    pos.set(id, { x: x + k / 2, y });
    x += k;
  }
  let sum = 0;
  for (const [a, b] of links) {
    const p = pos.get(a);
    const q = pos.get(b);
    if (p && q) sum += Math.hypot(p.x - q.x, p.y - q.y);
  }
  return sum;
}

/**
 * Ordre des façades qui raccourcit les câbles : part de l'ordre actuel et déplace un module à la fois tant que
 * le total baisse. `last` (la sortie) reste à la fin. Déterministe.
 */
export function arrange(order: readonly string[], w: ReadonlyMap<string, number>, links: readonly [string, string][], width: number, rowH: number, last = ""): string[] {
  let cur = order.filter((id) => id !== last);
  const tail = order.includes(last) ? [last] : [];
  const pairs = links.filter(([a, b]) => a !== b);
  const cost = (o: string[]) => cableLength([...o, ...tail], w, pairs, width, rowH);
  let best = cost(cur);
  const linked = new Set(pairs.flat());
  // grand rack : un module n'essaie que les places voisines de ceux qu'un câble lui relie
  const large = cur.length > 60;
  const near = new Map<string, Set<string>>();
  if (large) for (const [a, b] of [...pairs, ...pairs.map(([a, b]): [string, string] => [b, a])]) near.set(a, (near.get(a) ?? new Set()).add(b));
  let budget = large ? 2500 : 24000;
  for (let pass = 0; pass < 8 && budget > 0; pass++) {
    const start = best;
    for (const id of [...cur]) {
      if (!linked.has(id)) continue;
      const rest = cur.filter((x) => x !== id);
      let at = -1;
      const beside = large ? new Set(rest.flatMap((x, k) => (near.get(id)?.has(x) ? [k, k + 1] : []))) : null;
      for (let k = 0; k <= rest.length && budget > 0; k++) {
        if (beside && !beside.has(k)) continue;
        budget--;
        const c = cost([...rest.slice(0, k), id, ...rest.slice(k)]);
        if (c < best - 1) {
          best = c;
          at = k;
        }
      }
      if (at >= 0) cur = [...rest.slice(0, at), id, ...rest.slice(at)];
    }
    if (best > start - 1) break;
  }
  return [...cur, ...tail];
}

/** Premier ordre : de la source vers la sortie. */
export function flowOrder(rack: Rack): string[] {
  return toGraph(rack).mods.map((m) => m.id);
}

/** Appareils Apple : fréquence imposée par la sortie, changée au branchement d'un casque ; on n'y touche pas. */
export function steadyOptions(nav: Navigator | undefined = globalThis.navigator, touch = !!globalThis.matchMedia?.("(pointer: coarse)").matches): AudioContextOptions {
  if (!touch) return { latencyHint: 0.09 };
  const apple = /iPhone|iPad|Macintosh/.test(nav?.userAgent ?? "");
  return apple ? { latencyHint: 0.12 } : { latencyHint: 0.12, sampleRate: 32000 };
}
