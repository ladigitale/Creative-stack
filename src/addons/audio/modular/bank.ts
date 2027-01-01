/**
 * Sons du dehors pour les modules SAMPLE, GRAINS et SCRATCH : enregistrements du domaine public d'archive.org,
 * cherchés, coupés et préparés à la demande. Une prise = une famille (`kind`) et un numéro (`n`) : le patch ne
 * porte que ces deux nombres, et retrouve le même son partout. Jusqu'à 899, la prise vient de la liste vérifiée
 * (`takes.ts`, un seul téléchargement) ; au-delà, d'une recherche en direct dans toute la collection.
 */

import { loadSaid, SAID } from "./paroles";
import { TAKEN, type Listed } from "./takes";

const FIELD = "collection:radio-aporee-maps AND licenseurl:*publicdomain* AND title:";
/** Familles de sons : nom de façade et recherche. Ajouter à la fin : le rang est enregistré dans les patchs. */
export const KINDS: [name: string, query: string][] = [
  ["Voix", `${FIELD}(voices OR voice OR voix OR speaking OR singing OR choir OR prayer OR speech)`],
  ["Cloches", `${FIELD}(bells OR bell OR cloches OR glocken OR carillon OR chimes)`],
  ["Oiseaux", `${FIELD}(birds OR bird OR blackbird OR nightingale OR owl OR crows OR geese)`],
  ["Trains", `${FIELD}(train OR metro OR subway OR tram OR railway OR trains)`],
  ["Marché", `${FIELD}(market OR cafe OR bar OR restaurant OR crowd)`],
  ["Machines", `${FIELD}(machine OR factory OR engine OR workshop OR escalator OR construction OR elevator)`],
  ["Rue", `${FIELD}(accordion OR musicians OR busker OR orchestra OR band OR piano OR violin OR guitar OR music OR drums)`],
  ["Jeux", `${FIELD}(playground OR children OR school OR football)`],
  ["Matières", `${FIELD}(metal OR gate OR door OR fence OR footsteps OR steps OR ice OR glass)`],
  ["Bêtes", `${FIELD}(crickets OR frogs OR cicadas OR frog OR bees)`],
  ["Eau", `${FIELD}(fountain OR dripping OR drops OR boat OR harbour OR stream)`],
  ["78 tours", "collection:78rpm AND licenseurl:*publicdomain* AND year:[1900 TO 1925]"],
  ["Discours", "collection:librivoxaudio AND licenseurl:*publicdomain* AND title:(speeches OR orations OR eloquence OR suffrage)"],
  ["Nature", `${FIELD}(wolf OR owl OR sheep OR deer OR seals OR thunder OR toads OR cranes OR ravens OR hive OR nightingale OR woodpecker)`],
  ["Animaux", `${FIELD}(wolves OR deer OR stag OR fox OR cows OR horse OR horses OR donkey OR sheep OR goats OR pigs OR monkeys OR howler OR lion OR elephant OR squirrel OR bats OR boar)`],
  ["Oiseaux d'eau", `${FIELD}(swans OR swan OR ducks OR loon OR gulls OR geese OR flamingos OR penguins OR herons OR cormorants OR terns OR seagulls OR kittiwakes)`],
  ["Insectes", `${FIELD}(insects OR insect OR grasshoppers OR grasshopper OR cicada OR katydid OR bumblebee OR beehive OR ants OR flies OR mosquito OR crickets)`],
  ["Tropiques", `${FIELD}(jungle OR rainforest OR amazon OR amazonia OR borneo OR tropical OR mangrove OR savanna OR "cloud forest" OR parrots OR toucan OR gibbons)`],
  ["Orages", `${FIELD}(thunder OR volcano OR geyser OR glacier OR hail OR avalanche OR lava OR "ice cracking" OR icicles OR "frozen lake" OR mud)`],
  ["Sous l'eau", `${FIELD}(hydrophone OR underwater OR whales OR whale OR dolphins OR seals OR shrimp OR "sea lions" OR fish)`],
  ["Forêt", `${FIELD}(woodpecker OR nightingale OR owl OR cuckoo OR forest OR woodland OR dawn OR ravens OR jay OR wren OR robin OR thrush)`],
];
/** Après les familles d'archive.org : les phrases d'une voix de synthèse (`paroles.ts`). */
export const SPOKEN = KINDS.length;
export const SPOKEN_NAME = "Synthèse";
export const TAKES = 999;
/** Premières prises : la liste vérifiée. */
const LISTED = 900;
/** Durée gardée, en secondes. */
export const SECONDS = 12;
/** Phrase entière : jusqu'à cette durée. */
export const PHRASE = 20;

export type Take = { data: Float32Array; cuts: Float32Array; title: string; by: string; url: string; f0?: Float32Array; hop?: number; mid?: number; notes?: Float32Array; tail?: boolean };
export const takeKey = (kind: number, n: number): number => Math.round(kind) * 1000 + Math.round(n);
/** La même prise, avec sa hauteur mesurée pas à pas : pour la faire chanter. */
export const sungKey = (kind: number, n: number): number => 500000 + takeKey(kind, n);

type Found = { numFound: number; docs: { identifier: string; title?: string; creator?: string | string[] }[] };
type FileInfo = { name: string; format?: string; size?: string };

async function json<T>(url: string): Promise<T> {
  const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return (await r.json()) as T;
}

const totals = new Map<number, number>();
async function find(kind: number, n: number): Promise<Found["docs"][number] | null> {
  const page = async (p: number): Promise<Found> => {
    const q = new URLSearchParams([["q", KINDS[kind][1]], ["fl[]", "identifier"], ["fl[]", "title"], ["fl[]", "creator"], ["sort[]", "identifier asc"], ["rows", "1"], ["page", String(p)], ["output", "json"]]);
    return (await json<{ response: Found }>(`https://archive.org/advancedsearch.php?${q}`)).response;
  };
  const known = totals.get(kind);
  const first = await page((known ? n % known : n % 300) + 1);
  totals.set(kind, first.numFound);
  if (first.docs[0] || !first.numFound) return first.docs[0] ?? null;
  return (await page((n % first.numFound) + 1)).docs[0] ?? null;
}

/**
 * On arrête de lire dès qu'on en a assez (l'image d'en-tête ne compte pas). `from` : premier octet gardé, pour
 * un passage choisi (archive.org ne sert pas de morceau : le début est lu puis jeté).
 */
async function read(url: string, enough: number, from = 0): Promise<ArrayBuffer> {
  const stop = new AbortController();
  // réseau lent : on renonce, le son suivant est tenté
  const late = setTimeout(() => stop.abort(), 15000);
  const r = await fetch(url, { signal: stop.signal });
  if (!r.ok || !r.body) throw new Error(`HTTP ${r.status}`);
  const reader = r.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  let need = from + enough;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!from && !size && value.length > 10 && value[0] === 0x49 && value[1] === 0x44 && value[2] === 0x33)
      need += (value[6] << 21) | (value[7] << 14) | (value[8] << 7) | value[9];
    parts.push(value);
    size += value.length;
    if (size >= need) break;
    if (need > 4e6) break;
  }
  clearTimeout(late);
  stop.abort();
  if (need > 4e6) throw new Error("en-tête trop lourd");
  const all = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.length;
  }
  return all.slice(from).buffer;
}

/**
 * Prépare un son : une voix, graves inutiles ôtés, le passage le plus vivant, niveau égal d'un son à l'autre,
 * bords adoucis, et les attaques (`cuts`, en échantillons) où SAMPLE se cale. `asIs` : passage déjà choisi, pris
 * depuis son début, ou phrase bornée en secondes.
 */
export function prepare(channels: Float32Array[], sr: number, asIs: boolean | [start: number, end: number] = false): { data: Float32Array; cuts: Float32Array } {
  const first = Array.isArray(asIs) ? Math.round(asIs[0] * sr) : 0;
  const total = channels[0]?.length ?? 0;
  const len = Math.max(0, (Array.isArray(asIs) ? Math.min(total, Math.round(asIs[1] * sr)) : total) - first);
  const mono = new Float32Array(len);
  const k = 1 - Math.exp((-2 * Math.PI * 110) / sr);
  let low = 0;
  let low2 = 0;
  for (let i = 0; i < len; i++) {
    let v = 0;
    for (const c of channels) v += c[i + first];
    v = Number.isFinite(v) ? v / channels.length : 0;
    low += (v - low) * k;
    low2 += (v - low - low2) * k;
    mono[i] = v - low - low2;
  }
  // force par tranches de 20 ms
  const step = Math.max(1, Math.round(sr * 0.02));
  const frames = Math.floor(len / step);
  const e = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let s = 0;
    for (let i = f * step; i < (f + 1) * step; i++) s += mono[i] * mono[i];
    e[f] = Math.sqrt(s / step);
  }
  // le passage le plus vivant : là où la force monte et descend le plus, sans le début (manipulation du micro)
  const span = Math.min(frames, Math.round((Array.isArray(asIs) ? PHRASE : SECONDS) * 50));
  let from = 0;
  let best = -1;
  for (let f = Math.min(25, frames - span); !asIs && f + span <= frames; f += 25) {
    let up = 0;
    let sum = 0;
    for (let j = f + 1; j < f + span; j++) {
      up += Math.max(0, e[j] - e[j - 1]);
      sum += e[j];
    }
    const life = up / (sum + 1e-6) + Math.min(0.2, sum / span);
    if (life > best) {
      best = life;
      from = f;
    }
  }
  const data = mono.slice(from * step, (from + span) * step);
  const part = Array.from(e.subarray(from, from + span)).sort((a, b) => a - b);
  const loud = part[Math.floor(part.length * 0.92)] || 0;
  const gain = loud > 1e-5 ? Math.min(60, 0.22 / loud) : 0;
  const fade = Math.min(Math.round(sr * 0.01), data.length >> 1);
  for (let i = 0; i < data.length; i++) {
    const v = data[i] * gain;
    data[i] = (v / (1 + Math.abs(v) * 0.35)) * Math.min(1, i / fade, (data.length - 1 - i) / fade);
  }
  const cuts: number[] = [];
  let last = -99;
  for (let j = 2; j < span; j++) {
    const a = e[from + j];
    const before = (e[from + j - 1] + e[from + j - 2]) / 2;
    if (a > before * 1.5 && a > loud * 0.35 && j - last >= 7) {
      cuts.push(Math.max(0, (j - 1) * step));
      last = j;
    }
  }
  // une phrase se reprend à son premier mot
  if (Array.isArray(asIs)) cuts.unshift(0);
  // un son sans attaque se découpe à parts égales
  if (cuts.length < 4) for (let j = 0; j < 12; j++) cuts.push(Math.floor((j * data.length) / 12));
  return { data, cuts: Float32Array.from(cuts.sort((a, b) => a - b).slice(0, 64)) };
}

const cache = new Map<number, Promise<Take>>();

async function fetchTake([id, file, title, from, size, start, end]: Listed, by: string, ac: BaseAudioContext): Promise<Take> {
  const b = await ac.decodeAudioData(await read(`https://archive.org/cors/${encodeURIComponent(id)}/${file.split("/").map(encodeURIComponent).join("/")}`, size ?? 600_000, from));
  return { ...prepare(Array.from({ length: b.numberOfChannels }, (_, c) => b.getChannelData(c)), b.sampleRate, start !== undefined && end !== undefined ? [start, end] : from !== undefined), title, by, url: `https://archive.org/details/${id}` };
}

async function load(kind: number, n: number, ac: BaseAudioContext): Promise<Take> {
  if (kind === SPOKEN) {
    const { data, sr, notes, said } = await loadSaid(n % SAID.length, ac);
    return {
      data,
      cuts: Float32Array.from(notes, (s) => Math.round(s[0] * sr)),
      notes: Float32Array.from(notes.flatMap(([a, b, c, v, r]) => [Math.round(a * sr), Math.round(b * sr), Math.round(c * sr), v, r])),
      tail: true,
      title: said[0] ? "LJ Speech · Piper" : "SIWIS, Université d'Édimbourg · Piper, CC BY 4.0",
      by: "",
      url: said[0] ? "https://github.com/OHF-Voice/piper1-gpl" : "https://datashare.ed.ac.uk/handle/10283/2353",
    };
  }
  const list = TAKEN[kind];
  if (n >= LISTED) {
    try {
      const doc = await find(kind, n * 137);
      const { files } = doc ? await json<{ files: FileInfo[] }>(`https://archive.org/metadata/${encodeURIComponent(doc.identifier)}`) : { files: [] };
      const mp3 = files.filter((f) => /\.mp3$/i.test(f.name)).sort((a, b) => Number(a.size ?? 9e9) - Number(b.size ?? 9e9))[0];
      if (doc && mp3) return await fetchTake([doc.identifier, mp3.name, doc.title ?? doc.identifier], [doc.creator ?? []].flat().join(", "), ac);
    } catch {
      // introuvable ou illisible : la liste prend le relais
    }
  }
  try {
    return await fetchTake(list[n % list.length], "", ac);
  } catch {
    return fetchTake(list[(n + 1) % list.length], "", ac);
  }
}

/** Une prise prête à jouer ; gardée en mémoire (les 16 dernières). Un échec n'est pas retenu. */
export function loadTake(kind: number, n: number, ac: BaseAudioContext): Promise<Take> {
  const key = takeKey(kind, n);
  const old = cache.get(key);
  if (old) {
    cache.delete(key);
    cache.set(key, old);
    return old;
  }
  const p = load(Math.min(SPOKEN, Math.max(0, Math.round(kind))), Math.round(n), ac);
  cache.set(key, p);
  p.catch(() => cache.delete(key));
  if (cache.size > 16) cache.delete(cache.keys().next().value!);
  return p;
}

/** Pas de la mesure de hauteur, en secondes. */
const VOICE_HOP = 0.008;

/**
 * Hauteur d'une voix, pas à pas (Hz ; 0 : consonne ou silence), et sa hauteur moyenne. Autocorrélation sur le son
 * ramené vers 8 kHz ; la hauteur la plus courte presque aussi bonne l'emporte, contre les sauts à l'octave du dessous.
 */
export function voicePitch(data: Float32Array, sr: number): { f0: Float32Array; hop: number; mid: number } {
  const by = Math.max(1, Math.round(sr / 8000));
  const rate = sr / by;
  const x = new Float32Array(Math.floor(data.length / by));
  for (let i = 0; i < x.length; i++) {
    let v = 0;
    for (let j = 0; j < by; j++) v += data[i * by + j];
    x[i] = v / by;
  }
  const hop = Math.round(sr * VOICE_HOP);
  const size = Math.round(rate * 0.03);
  const low = Math.floor(rate / 420);
  const high = Math.ceil(rate / 70);
  const f0 = new Float32Array(Math.ceil(data.length / hop));
  const score = new Float32Array(high + 2);
  for (let k = 0; k < f0.length; k++) {
    const at = Math.max(0, Math.round((k * hop) / by) - (size >> 1));
    if (at + size + high + 1 >= x.length) break;
    let e0 = 0;
    for (let i = 0; i < size; i++) e0 += x[at + i] ** 2;
    if (e0 / size < 4e-5) continue;
    let best = 0;
    for (let lag = low; lag <= high; lag++) {
      let c = 0;
      let e = 0;
      for (let i = 0; i < size; i++) {
        const y = x[at + i + lag];
        c += x[at + i] * y;
        e += y * y;
      }
      score[lag] = c / Math.sqrt(e0 * e + 1e-9);
      if (score[lag] > best) best = score[lag];
    }
    if (best < 0.6) continue;
    for (let lag = low + 1; lag < high; lag++) {
      const [a, b, c] = [score[lag - 1], score[lag], score[lag + 1]];
      if (b < best * 0.88 || b < a || b < c) continue;
      f0[k] = rate / (lag + (a - c) / (2 * (a - 2 * b + c) || 1));
      break;
    }
  }
  // un pas isolé au milieu d'autres : la valeur du milieu de trois
  const flat = f0.map((v, k) => (k && k < f0.length - 1 ? [f0[k - 1], v, f0[k + 1]].sort((a, b) => a - b)[1] : v));
  const heard = flat.filter((v) => v > 0).sort();
  return { f0: flat, hop, mid: heard[heard.length >> 1] || 160 };
}

/** Une prise et sa hauteur ; la mesure prend un instant, elle n'est faite que pour un module CHANT. */
export async function loadSung(kind: number, n: number, ac: BaseAudioContext): Promise<Take> {
  const t = await loadTake(kind, n, ac);
  const heard = voicePitch(t.data, ac.sampleRate);
  return { ...t, ...heard, notes: t.notes ?? voiceNotes(t.data, t.cuts, heard, ac.sampleRate) };
}

/**
 * Les notes possibles d'une voix, cinq valeurs chacune (échantillons) : début de la consonne, début et fin de la voyelle,
 * volume à lui donner, 1 si un silence suit (fin de phrase). Une voyelle est un passage voisé ; une attaque franche le coupe.
 */
export function voiceNotes(data: Float32Array, cuts: Float32Array, { f0, hop }: { f0: Float32Array; hop: number }, sr: number): Float32Array {
  const runs: [number, number][] = [];
  const least = Math.round((0.045 * sr) / hop);
  for (let k = 0, from = -1; k <= f0.length; k++) {
    const on = k < f0.length && (f0[k] > 0 || (from >= 0 && f0[k + 1] > 0));
    if (on && from < 0) from = k;
    if (on || from < 0) continue;
    const marks = [...cuts].map((c) => Math.round(c / hop)).filter((c) => c > from + least && c < k - least);
    let a = from;
    for (const c of [...marks, k]) {
      if (c - a >= least) runs.push([a * hop, c * hop]);
      a = c;
    }
    from = -1;
  }
  const out: number[] = [];
  runs.forEach(([a, b], j) => {
    const before = j ? runs[j - 1][1] : 0;
    let e = 0;
    for (let i = a; i < b; i++) e += data[i] ** 2;
    const rms = Math.sqrt(e / (b - a));
    const last = j === runs.length - 1 || runs[j + 1][0] - b > 0.3 * sr;
    out.push(Math.max(before, a - 0.16 * sr), a, b, Math.min(8, 0.16 / Math.max(1e-4, rms)), last ? 1 : 0);
  });
  return Float32Array.from(out);
}
