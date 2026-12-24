/** Préréglages des machines Elektron pour les modules MIDI du rack. */
import type { RackModule } from "./core";
import { ELEKTRON_DATA } from "./elektron-data";

/** `msb` ≥ 0 : NRPN (msb, cc), sinon contrôle continu `cc`. */
export type MachineParam = { name: string; cc: number; min: number; max: number; msb: number; centered: boolean };
export type MachineSection = { name: string; channel: number; params: MachineParam[] };
export type Machine = { name: string; tracks: number; sections: MachineSection[] };

export const MACHINES: readonly string[] = ELEKTRON_DATA.map((m) => m[0]);
const cache = new Map<number, Machine>();

/** Machine `n` (1 = première), null sinon ; lue à la première demande. */
export function machine(n: number): Machine | null {
  const raw = ELEKTRON_DATA[n - 1];
  if (!raw) return null;
  let m = cache.get(n);
  if (!m) {
    const sections = raw[2].map(([title, list]): MachineSection => {
      const [name, channel] = title.split("@");
      return { name, channel: Number(channel ?? 0), params: list.split("~").map(param) };
    });
    cache.set(n, (m = { name: raw[0], tracks: raw[1], sections }));
  }
  return m;
}

function param(raw: string): MachineParam {
  const [name, cc, range, msb, centered] = raw.split("|");
  const [min, max] = range ? range.split("-").map(Number) : [0, 127];
  return { name, cc: Number(cc), min, max, msb: msb ? Number(msb) : -1, centered: centered === "c" };
}

const knob = (m: RackModule, id: string) => m.base[m.def.knobs.findIndex((k) => k.id === id)] ?? 0;

/** Réglage de machine envoyé par un module CC OUT ; null si ses potards n'en suivent aucun. */
export function paramOf(m: RackModule): MachineParam | null {
  if (m.def.type !== "cout") return null;
  const s = machine(knob(m, "dev"))?.sections[knob(m, "sec")];
  return s?.params.find((p) => p.cc === knob(m, "cc") && p.msb === knob(m, "msb")) ?? null;
}
