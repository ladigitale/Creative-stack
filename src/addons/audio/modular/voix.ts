/**
 * De vrais chanteurs pour les modules CHŒUR et VOCALISE : cinq femmes, cinq hommes, cinq voyelles tenues chacun.
 * Le son est dans `voix/<fichier>.ts` (mp3 en base64, chargé au premier usage), fabriqué par `scripts/bake-voix.py`.
 *
 * Source : VocalSet, Wilkins, Seetharaman, Wahl et Pardo (2018), licence CC BY 4.0 : prises coupées, ramenées à une
 * période exacte, mises au même niveau et compressées.
 */
import { click, type Played } from "./played";

/** Ordre de la banque : ne rien déplacer, le rang est enregistré dans les patchs. */
export const SINGERS = ["Soprano 1", "Soprano 2", "Soprano 3", "Mezzo 1", "Mezzo 2", "Ténor 1", "Ténor 2", "Baryton 1", "Baryton 2", "Basse"];

const SR = 32000;
const LEN = 35136;
/** Une période, en échantillons à 32 kHz : do 5 pour les femmes, do 4 pour les hommes. */
const PERIOD = [61, 122];
const FILES = [() => import("./voix/femmes"), () => import("./voix/hommes")];

/** Clé d'une banque dans le moteur : 0 les femmes, 1 les hommes. */
export const voiceKey = (n: number): number => 950_000 + n;

/** Banques utiles à un module : les deux pour le chœur, celle de la voix choisie pour la vocalise. */
export const voicesOf = (type: string, who: number): number[] => (type === "choeur" ? [0, 1] : [who > 4 ? 1 : 0]);

const loaded = new Map<string, Promise<Played>>();

/** `cuts` = [début, longueur, période]…, cinq voyelles par chanteur, en échantillons de la sortie. */
export function loadVoices(n: number, ac: BaseAudioContext): Promise<Played> {
  const key = `${n}/${ac.sampleRate}`;
  let p = loaded.get(key);
  if (!p) {
    p = (async () => {
      const text = atob((await FILES[n]()).default);
      const b = await ac.decodeAudioData(Uint8Array.from(text, (c) => c.charCodeAt(0)).buffer);
      const data = new Float32Array(b.getChannelData(0));
      const k = b.sampleRate / SR;
      const from = click(data, b.sampleRate) + 0.15 * b.sampleRate;
      const each = LEN + 6 * PERIOD[n];
      const cuts = new Float32Array(25 * 3);
      for (let i = 0; i < 25; i++) cuts.set([from + i * each * k, LEN * k, PERIOD[n] * k], i * 3);
      return { data, cuts, title: n ? "Voix d’hommes" : "Voix de femmes", by: "VocalSet (Wilkins, Seetharaman, Wahl, Pardo)", url: "https://doi.org/10.5281/zenodo.1442513" };
    })();
    loaded.set(key, p);
    p.catch(() => loaded.delete(key));
  }
  return p;
}
