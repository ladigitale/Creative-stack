/** Démo locale : la même boucle sur une bande (vitesse = hauteur) et dans sonic-stretch (vitesse et hauteur séparées). Boucle synthétisée pour la démo (demo/assets/boucle.mp3, CC0). */
import "@supersoniks/concorde/core/components/ui/theme/theme";
import "../src/addons/tape";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const merge = (dp: string, v: Record<string, unknown>) => set(dp, { ...(get(dp) ?? {}), ...v });

set("bandeCtl", { rate: 1, play: false });
set("etireCtl", { rate: 1, semitones: 0, play: false });

const slider = (id: string, dp: string, key: string) => {
  const input = el<HTMLInputElement>(id);
  input.addEventListener("input", () => {
    el<HTMLOutputElement>(`${id}-v`).value = input.value;
    merge(dp, { [key]: Number(input.value) });
  });
};
slider("bande-rate", "bandeCtl", "rate");
slider("etire-rate", "etireCtl", "rate");
slider("etire-semi", "etireCtl", "semitones");

const toggle = (id: string, dp: string) => {
  const button = el<HTMLButtonElement>(id);
  button.addEventListener("click", () => {
    const play = !get(dp)?.play;
    merge(dp, { play });
    button.textContent = play ? "Pause" : "Lecture";
  });
};
toggle("bande-play", "bandeCtl");
toggle("etire-play", "etireCtl");

const etat = el<HTMLParagraphElement>("etat");
setInterval(() => {
  const b = get("bandeEtat") ?? {};
  const s = get("etireEtat") ?? {};
  etat.textContent = `Bande : ${b.status ?? "…"} · Étirement : ${s.status ?? "…"}${s.duration ? ` · ${Number(s.time ?? 0).toFixed(1)} / ${Number(s.duration).toFixed(1)} s` : ""}`;
}, 250);
(window as any).__get = (k: string) => JSON.parse(JSON.stringify(get(k) ?? null));
