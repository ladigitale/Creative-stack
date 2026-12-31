/**
 * Jeu : de très petites variations de tous les réglages continus, tout le temps, comme sous une main. Le processeur les
 * calcule (voir `breathe`) ; ici, quels réglages peuvent bouger et dans quel sens ils suivent l'arc du morceau.
 * Jamais la hauteur des notes, les temps, les pas, ni ce qui commande une hauteur : le morceau reste juste et en place.
 */
import type { CableLink } from "../../interactive";
import { nodeOf } from "../../interactive";
import type { RackModule } from "./core";

const FAMILIES = new Set(["src", "smp", "lfo", "env", "mix", "flt", "shp", "fx", "dig"]);
/** Sorties de réglages exacts : niveau général, transposition, lecture d'un son, durée des échos (elle ferait glisser la hauteur). */
const FIXED = new Set(["out", "ofs", "dc", "sh", "th", "asr", "quant", "near", "stair", "adc", "dac", "comp", "bits", "strum", "slfo", "ride", "pitch", "fshift", "saws"]);
const STILL = new Set(["semi", "pos", "start", "len", "size", "win", "t", "vel", "ratio"]);
/** Part de l'arc : positive, le réglage monte quand le morceau s'intensifie. */
const ARC: Record<string, number> = { freq: 1, tone: 1, hz: 0.6, cv: 0.7, idx: 0.8, shape: 0.6, amt: 0.6, d: 0.7, r: 0.5, a: -0.6, res: 0.3, depth: 0.5, fb: 0.4, lvl: 0.25 };
/** Au milieu d'une phrase, les autres réglages bougent chacun dans leur sens, toujours le même pour un même potard. */
const own = (s: string) => ([...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 200) / 200 - 0.5;

/** Modules qui commandent, de près ou de loin, une hauteur. */
export function pitched(modules: readonly RackModule[], cables: readonly CableLink[]): Set<string> {
  const byId = new Map(modules.map((m) => [m.id, m]));
  const found = new Set<string>();
  const climb = (id: string): void => {
    const m = byId.get(id);
    if (!m || found.has(id) || m.def.family === "src" || m.def.family === "smp") return;
    found.add(id);
    for (const c of cables) if (nodeOf(c.to) === id) climb(nodeOf(c.from));
  };
  for (const c of cables) if (/\.(voct|fm|sync)$/.test(c.to)) climb(nodeOf(c.from));
  return found;
}

/** Pour chaque potard : 0 il ne bouge pas, sinon 2 + sa part de l'arc (1 à 3). */
export function lifeOf(m: RackModule, tuned: ReadonlySet<string>): number[] | undefined {
  if (m.def.image || !FAMILIES.has(m.def.family) || FIXED.has(m.def.type) || tuned.has(m.id)) return undefined;
  const h = m.def.knobs.map((k) => {
    if (k.step || k.names || k.hide || STILL.has(k.id) || k.unit === "½t") return 0;
    return 2 + (ARC[k.id] ?? own(m.id + k.id));
  });
  return h.some(Boolean) ? h : undefined;
}

const seed = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
const STRUCK = new Set(["ad", "adsr", "touch", "play", "chant", "robot"]);

/**
 * Main : les enveloppes, TOUCH et JOUÉ qu'une même frappe déclenche partagent la même force et la même durée, note par note.
 * [graine de la frappe, part de l'enveloppe qui suit la force] ; seulement pour les notes tenues par un module NOTE, donc jamais la batterie.
 */
export function handOf(m: RackModule, modules: ReadonlyMap<string, RackModule>, cables: readonly CableLink[]): [number, number] | undefined {
  if (!STRUCK.has(m.def.type)) return undefined;
  let from = cables.find((c) => c.to === `${m.id}.trig` || c.to === `${m.id}.gate`)?.from;
  // un accord égrené : la frappe passe par un petit retard
  for (let k = 0; k < 4 && from && modules.get(nodeOf(from))?.def.type === "tdel"; k++) {
    const id: string = nodeOf(from);
    from = cables.find((c) => nodeOf(c.to) === id)?.from;
  }
  if (!from || modules.get(nodeOf(from))?.def.type !== "note") return undefined;
  const goals = cables.filter((c) => nodeOf(c.from) === m.id).map((c) => modules.get(nodeOf(c.to))?.def);
  const opens = goals.some((d) => d?.family === "flt");
  // une enveloppe qui n'ouvre que le filtre suit franchement la force ; celle du volume, un peu
  return [seed(from), opens ? (goals.every((d) => d?.family === "flt") ? 0.55 : 0.3) : 0.2];
}
