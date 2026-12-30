/** Macros : un geste (ou un contrôle MIDI) règle plusieurs potards, chacun avec son minimum, son maximum et sa courbe. */
import { DEF, fromTurn, toTurn, type Knob } from "./defs";
import type { RackModule } from "./core";

/** `m` module, `t` son type, `k` potard ; `a` → `b` course (0..1) ; `s` forme de la courbe, `c` courbure (-1..1). */
export type MacroTarget = { m: string; t: string; k: string; a: number; b: number; s: number; c: number };
/** `auto` : potards choisis selon le patch, autour de leur réglage (0,5 = réglage d'origine). */
export type Macro = { id: string; v: number; auto: boolean; midi: string; on: MacroTarget[] };

export const MACROS = 9;
export const MAX_MACROS = 16;
export const MAX_TARGETS = 12;
export const CURVES = ["Courbe", "En S", "Aller-retour", "Marches"] as const;
/** Étendue d'une macro automatique, en part de la course du potard. */
const SPAN = 0.7;

const num = (v: unknown, min: number, max: number, def: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def);
export const MIDI_REF = /^(cc|note)\.\d{1,2}\.\d{1,3}$|^(bend|press)\.\d{1,2}$/;

/** Position 0..1 → 0..1 selon la forme et la courbure. */
export function curve(x: number, s: number, c: number): number {
  const g = Math.pow(2, -3 * c);
  if (s === 1) {
    const p = Math.pow(2, 1 + 2 * c);
    return x < 0.5 ? 0.5 * Math.pow(2 * x, p) : 1 - 0.5 * Math.pow(2 - 2 * x, p);
  }
  if (s === 2) return Math.pow(1 - Math.abs(2 * x - 1), g);
  if (s === 3) return Math.pow(Math.min(4, Math.floor(x * 5)) / 4, g);
  return Math.pow(x, g);
}

export function readMacros(v: unknown): Macro[] {
  const out: Macro[] = [];
  for (const raw of Array.isArray(v) ? v.slice(0, MAX_MACROS) : []) {
    const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const on: MacroTarget[] = [];
    for (const x of Array.isArray(r.on) ? r.on.slice(0, MAX_TARGETS) : []) {
      const t = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
      if (!DEF.get(String(t.t))?.knobs.some((k) => k.id === t.k)) continue;
      on.push({ m: String(t.m), t: String(t.t), k: String(t.k), a: num(t.a, 0, 1, 0), b: num(t.b, 0, 1, 1), s: Math.round(num(t.s, 0, 3, 0)), c: num(t.c, -1, 1, 0) });
    }
    out.push({ id: String(out.length + 1), v: num(r.v, 0, 1, 0.5), auto: r.auto === true, midi: MIDI_REF.test(String(r.midi)) ? String(r.midi) : "", on });
  }
  while (out.length < MACROS) out.push({ id: String(out.length + 1), v: 0.5, auto: true, midi: "", on: [] });
  return out;
}

const GROUPS: { name: string; find: (m: RackModule) => string }[] = [
  { name: "Filtre", find: ({ def: d }) => (["vcf", "ladder", "acid", "sallen", "pole", "phaser", "comb"].includes(d.type) ? "freq" : { vowel: "v", lpg: "ofs" }[d.type] ?? "") },
  { name: "Mordant", find: ({ def: d }) => (["vcf", "ladder", "acid", "sallen"].includes(d.type) ? "res" : ["fold", "tfold", "wrap", "sat", "diode"].includes(d.type) ? "amt" : d.type === "op" ? "idx" : "") },
  { name: "Durée", find: ({ def: d }) => ({ adsr: "d", ad: "d", ahd: "d", ar: "r", lpg: "dec", gate: "len" })[d.type] ?? "" },
  { name: "Espace", find: ({ def: d }) => (["verb", "delay", "ping"].includes(d.type) ? "mix" : "") },
  { name: "Vitesse", find: ({ def: d }) => (["lfo", "quad", "rnd", "chaos"].includes(d.type) ? "rate" : d.image && d.knobs.some((k) => k.id === "speed") ? "speed" : "") },
  { name: "Motif", find: ({ def: d }) => (d.image && !d.ins.some((j) => j.kind === "image") ? d.knobs.find((k) => k.id !== "speed")?.id ?? "" : "") },
  { name: "Matière", find: ({ def: d }) => (d.image && d.type !== "screen" && d.outs.length && !["isel", "imtx", "iharm"].includes(d.type) && d.ins.some((j) => j.kind === "image") ? d.knobs[0]?.id ?? "" : "") },
  { name: "Couleur", find: ({ def: d }) => (["screen", "iharm"].includes(d.type) ? "hue" : "") },
  { name: "Liberté", find: ({ def: d }) => ({ turing: "p", near: "free" })[d.type] ?? "" },
];

/** Ce que donne une macro à chaque bout, pour la vue concentrée. */
export const ENDS: Record<string, [low: string, high: string]> = {
  Filtre: ["Sourd", "Clair"],
  Mordant: ["Doux", "Rugueux"],
  Durée: ["Sec", "Long"],
  Espace: ["Proche", "Loin"],
  Vitesse: ["Lent", "Vif"],
  Motif: ["Vide", "Chargé"],
  Matière: ["Lisse", "Brut"],
  Liberté: ["Sage", "Libre"],
};

/** Potards d'une macro automatique. */
function suggest(i: number, modules: RackModule[]): MacroTarget[] {
  const out: MacroTarget[] = [];
  for (const m of modules) {
    const k = GROUPS[i]?.find(m);
    const j = k ? m.def.knobs.findIndex((x) => x.id === k) : -1;
    if (j < 0 || out.length >= 6) continue;
    const t = toTurn(m.def.knobs[j], m.base[j]);
    out.push({ m: m.id, t: m.def.type, k: k!, a: t - SPAN / 2, b: t + SPAN / 2, s: 0, c: 0 });
  }
  return out;
}

/** Relie les macros au patch : complète les automatiques, note qui règle quoi et applique les valeurs. */
export function wire(macros: Macro[], modules: RackModule[]): void {
  macros.forEach((x, i) => {
    if (x.auto) x.on = suggest(i, modules);
    for (const t of x.on) {
      const m = modules.find((y) => y.id === t.m && y.def.type === t.t);
      const k = m ? m.def.knobs.findIndex((y) => y.id === t.k) : -1;
      if (!m || k < 0 || (m.by[k] && x.auto)) continue;
      m.by[k] = { x, t };
      m.p[k] = macroValue(x, t, m.def.knobs[k], m.base[k]);
    }
  });
}

export function macroValue(x: Macro, t: MacroTarget, k: Knob, base: number): number {
  if (x.auto && x.v === 0.5) return base;
  return fromTurn(k, t.a + (t.b - t.a) * curve(x.v, t.s, t.c));
}

/** Réglage propre du potard pour que, macro automatique comprise, il vaille `v`. */
export function unmacro(x: Macro, k: Knob, v: number): number {
  return x.v === 0.5 ? v : fromTurn(k, toTurn(k, v) - (x.v - 0.5) * SPAN);
}

export function macroName(x: Macro): string {
  if (x.auto) return GROUPS[Number(x.id) - 1]?.name ?? "";
  const t = x.on[0];
  const d = t && DEF.get(t.t);
  return d ? `${d.knobs.find((k) => k.id === t.k)?.label ?? ""}${x.on.length > 1 ? ` +${x.on.length - 1}` : ""}` : "Libre";
}

export function midiName(ref: string, t: (text: string) => string = (x) => x): string {
  const [k, ch, n] = ref.split(".");
  return { cc: `CC ${n} · ${ch}`, note: `Note ${n} · ${ch}`, bend: `Bend · ${ch}`, press: `${t("Pression")} · ${ch}` }[k] ?? "";
}
