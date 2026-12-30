/**
 * Instruments joués et enregistrés, pour le module JOUÉ : batteries, basse, guitare, claviers, vibraphone, saxophone.
 * Le son est dans `played/<fichier>.ts` (mp3 en base64, chargé au premier usage) ; ici, où commence chaque prise.
 * Fabriqué par `scripts/bake-played.py`.
 *
 * Sources, domaine public (CC0) : Big Rusty Drums, Swirly Drums, Growlybass, Emilyguitar (Karoryfer Samples) ;
 * piano droit, vibraphone et saxophone ténor (Versilian Community Sample Library).
 * Piano électrique : jRhodes3d, Jeff Learman, licence CC BY 4.0 (prises coupées et compressées).
 */

/** Prise : début et durée (s), hauteur (note MIDI, décimale), force (0..1). */
type Zone = [at: number, len: number, root: number, force: number];
/** Ajouter à la fin : le rang est enregistré dans les patchs. */
export const PLAYED: [name: string, file: string, drum: 0 | 1, zones: Zone[]][] = [
  ["Grosse caisse", "batterie", 1, [[0.15,0.55,60,0.45],[0.73,0.55,60,0.45],[1.31,0.55,60,0.75],[1.89,0.55,60,0.75],[2.47,0.55,60,1],[3.05,0.55,60,1]]],
  ["Caisse claire", "batterie", 1, [[3.63,0.6,60,0.4],[4.26,0.6,60,0.4],[4.89,0.6,60,0.75],[5.52,0.6,60,0.75],[6.15,0.6,60,1],[6.78,0.6,60,1]]],
  ["Cercle", "batterie", 1, [[7.41,0.3,60,1],[7.74,0.3,60,1],[8.07,0.3,60,1]]],
  ["Charley", "batterie", 1, [[8.4,0.2,60,0.5],[8.63,0.2,60,0.5],[8.86,0.2,60,0.5],[9.09,0.2,60,1],[9.32,0.2,60,1],[9.55,0.2,60,1]]],
  ["Charley ouvert", "batterie", 1, [[9.78,0.9,60,1],[10.71,0.9,60,1]]],
  ["Ride", "batterie", 1, [[11.64,1.3,60,1],[12.97,1.3,60,1],[14.3,1.3,60,1]]],
  ["Crash", "batterie", 1, [[15.63,2.4,60,1]]],
  ["Tom", "batterie", 1, [[18.06,0.9,60,1],[18.99,0.9,60,1]]],
  ["Cajon grave", "cajon", 1, [[0.15,0.5,60,0.5],[0.68,0.5,60,0.5],[1.21,0.5,60,1],[1.74,0.5,60,1],[2.27,0.5,60,1]]],
  ["Claire sèche", "cajon", 1, [[2.8,0.5,60,0.4],[3.33,0.5,60,0.4],[3.86,0.5,60,0.75],[4.39,0.5,60,0.75],[4.92,0.5,60,1],[5.45,0.5,60,1]]],
  ["Charley sec", "cajon", 1, [[5.98,0.18,60,0.5],[6.19,0.18,60,0.5],[6.4,0.18,60,0.5],[6.61,0.18,60,1],[6.82,0.18,60,1],[7.03,0.18,60,1]]],
  ["Charley sec ouvert", "cajon", 1, [[7.24,0.8,60,1],[8.07,0.8,60,1]]],
  ["Basse", "basse", 0, [[0.15,2.2,25.06,1],[2.38,2.2,28.24,1],[4.61,2.2,30.08,1],[6.84,2.2,33,1],[9.07,2.2,35.94,1],[11.3,2.2,38.98,1],[13.53,2.2,42.02,1],[15.76,2.2,45.02,1],[17.99,2.2,48.1,1],[20.22,2.2,53.92,1]]],
  ["Guitare", "guitare", 0, [[0.15,2.2,40,0.55],[2.38,2.2,40.12,1],[4.61,2.2,45.08,0.55],[6.84,2.2,45.12,1],[9.07,2.2,50.98,0.55],[11.3,2.2,51.04,1],[13.53,2.2,57.04,0.55],[15.76,2.2,57.04,1],[17.99,2.2,63.04,0.55],[20.22,2.2,63,1],[22.45,2.2,69.08,0.55],[24.68,2.2,68.98,1],[26.91,2.2,75.1,0.55],[29.14,2.2,74.94,1]]],
  ["Piano électrique", "rhodes", 0, [[0.15,2.6,35.04,0.6],[2.78,2.6,34.98,1],[5.41,2.6,45.02,0.6],[8.04,2.6,45.06,1],[10.67,2.6,50.04,0.6],[13.3,2.6,50.06,1],[15.93,2.6,55.04,0.6],[18.56,2.6,55.02,1],[21.19,2.6,62.04,0.6],[23.82,2.6,62.06,1],[26.45,2.6,65,0.6],[29.08,2.6,65,1],[31.71,2.6,71.04,0.6],[34.34,2.6,71.04,1],[36.97,2.6,76.04,0.6],[39.6,2.6,76.04,1],[42.23,2.6,81.04,0.6],[44.86,2.6,81.04,1]]],
  ["Piano droit", "piano", 0, [[0.15,2.6,34.96,1],[2.78,2.6,43.02,1],[5.41,2.6,51.1,1],[8.04,2.6,59.06,1],[10.67,2.6,67.06,1],[13.3,2.6,75.04,1],[15.93,2.6,83.06,1],[18.56,2.6,91.1,1]]],
  ["Vibraphone", "vibra", 0, [[0.15,2.4,57,1],[2.58,2.4,64,1],[5.01,2.4,67,1],[7.44,2.4,74,1],[9.87,2.4,81,1],[12.3,2.4,88,1]]],
  ["Saxophone", "sax", 0, [[0.15,2.2,45.9,1],[2.38,2.2,50.06,1],[4.61,2.2,59.98,1],[6.84,2.2,62.04,1],[9.07,2.2,65.9,1],[11.3,2.2,71.92,1],[13.53,2.2,74.08,1],[15.76,2.2,81.98,1]]],
];

const FILES: Record<string, () => Promise<{ default: string }>> = {
  batterie: () => import("./played/batterie"),
  cajon: () => import("./played/cajon"),
  basse: () => import("./played/basse"),
  guitare: () => import("./played/guitare"),
  rhodes: () => import("./played/rhodes"),
  piano: () => import("./played/piano"),
  vibra: () => import("./played/vibra"),
  sax: () => import("./played/sax"),
};

/** Clé d'un instrument dans la banque du moteur, hors de celles des prises. */
export const playedKey = (n: number): number => 900_000 + Math.round(n);

export type Played = { data: Float32Array; cuts: Float32Array; title: string; by: string; url: string };

const files = new Map<string, Promise<{ data: Float32Array; sr: number; from: number }>>();

function decode(file: string, ac: BaseAudioContext): Promise<{ data: Float32Array; sr: number; from: number }> {
  let p = files.get(file);
  if (!p) {
    p = (async () => {
      const text = atob((await FILES[file]()).default);
      const bytes = Uint8Array.from(text, (c) => c.charCodeAt(0));
      const b = await ac.decodeAudioData(bytes.buffer);
      const data = b.getChannelData(0);
      return { data, sr: b.sampleRate, from: click(data, b.sampleRate) };
    })();
    files.set(file, p);
    p.catch(() => files.delete(file));
  }
  return p;
}

/** Le déclic du début : le décodeur mp3 décale le son de quelques millisecondes, pas toujours les mêmes. */
export function click(data: Float32Array, sr: number): number {
  const end = Math.min(data.length, Math.round(sr * 0.15));
  let top = 0;
  for (let i = 0; i < end; i++) top = Math.max(top, Math.abs(data[i]));
  for (let i = 0; i < end; i++) if (Math.abs(data[i]) > top * 0.5) return i;
  return 0;
}

/** Un instrument prêt à jouer : ses prises bout à bout, et `cuts` = [début, longueur, hauteur en octaves depuis do 4, force]… */
export async function loadPlayed(n: number, ac: BaseAudioContext): Promise<Played> {
  const [title, file, , zones] = PLAYED[Math.min(PLAYED.length - 1, Math.max(0, Math.round(n)))];
  const { data, sr, from } = await decode(file, ac);
  const size = zones.map((z) => Math.round(z[1] * sr));
  const out = new Float32Array(size.reduce((a, b) => a + b, 0));
  const cuts = new Float32Array(zones.length * 4);
  let at = 0;
  zones.forEach(([start, , root, force], i) => {
    const s = Math.max(0, from + Math.round(start * sr));
    out.set(data.subarray(s, s + size[i]), at);
    cuts.set([at, size[i], (root - 60) / 12, force], i * 4);
    at += size[i];
  });
  return { data: out, cuts, title, by: "", url: "" };
}
