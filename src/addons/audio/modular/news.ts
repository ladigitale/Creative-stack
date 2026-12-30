/**
 * Photos de l'actualité pour le module ACTU : les événements du jour selon Wikipédia, et les photos récentes de leurs
 * articles. Toutes viennent de Wikimedia Commons, qui n'accepte que des images libres ; auteur et licence sont gardés.
 * Écartés : cartes et logos, portraits (cadrage en hauteur, titre, puis recherche de visages), corps et nudité.
 */
import { findFaces, loadCascade } from "./faces";

export type Photo = { title: string; by: string; license: string; url: string; src: string };
export type Frame = Photo & { image: ImageData };

/** Photos gardées par jour, donc valeurs utiles du potard. */
export const NEWS_COUNT = 24;
const API = "https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*";
const MONTHS = "January February March April May June July August September October November December".split(" ");
const DAY = 864e5;
/** Largeur demandée, une de celles que Wikimedia garde prêtes. */
const WIDTH = 960;
/** Côté d'un visage, en part du petit côté de la photo, au-delà duquel c'est un portrait. */
const PORTRAIT = 0.15;

const NOT_PHOTO = /\b(map|maps|locator|logo|flag of|coat of arms|chart|graph|diagram|poster|screenshot|truth social|signature|infographic|path|forecast|outlook)\b/i;
const PERSON = /\b(portraits?|headshots?|cropped|official photo|mugshot|selfie|identity of|births)\b/i;
const HARD = /\b(corpses?|dead (people|bod(y|ies)|children)|bodies of|cadavers?|human remains|casualt(y|ies)|fallen|nud(e|ity)|executions?|funerals?|coffins?)\b/i;

type Info = { timestamp?: string; width?: number; height?: number; mime?: string; thumburl?: string; descriptionurl?: string; extmetadata?: Record<string, { value: string }> };
type Page = { title: string; imagerepository?: string; links?: { title: string }[]; imageinfo?: Info[] };

/** Articles d'événements en cours : l'année dans le titre, ou un mot d'événement ; jamais une personne ni un pays. */
export function eventsOf(titles: readonly string[], now: Date): string[] {
  const y = now.getUTCFullYear();
  const years = now.getUTCMonth() < 2 ? [y, y - 1] : [y];
  const dated = (t: string) => years.some((n) => t.includes(String(n)) || t.includes(`–${String(n).slice(2)} `));
  const live = (t: string) => /\b(war|crisis|conflict|protests?|insurgency|offensive|strike on|attack|hurricane|cyclone|typhoon|earthquake|wildfires?|floods?|eruption|epidemic|outbreak)\b/i.test(t);
  const all = [...new Set(titles)].filter((t) => !/^(Deaths in|List of|T:|Timeline of)/.test(t));
  return [...all.filter(dated), ...all.filter((t) => !dated(t) && live(t))].slice(0, 24);
}

/** Photos récentes, les plus fraîches d'abord : des vues larges, pas des portraits ni des cartes. */
export function recent(pages: readonly Page[], now: number): string[] {
  const kept = pages.flatMap(({ title, imagerepository, imageinfo }) => {
    const i = imageinfo?.[0];
    // hors de Commons, une image peut n'être que tolérée
    if (!i || imagerepository !== "shared" || i.mime !== "image/jpeg" || !i.width || !i.height) return [];
    const wide = i.width / i.height;
    if (i.width < 700 || wide < 1.15 || wide > 2.6 || [NOT_PHOTO, PERSON, HARD].some((r) => r.test(title))) return [];
    return [{ title, age: now - Date.parse(i.timestamp ?? "") }];
  });
  kept.sort((a, b) => a.age - b.age);
  const fresh = kept.filter((k) => k.age < 45 * DAY);
  return (fresh.length >= 8 ? fresh : kept.filter((k) => k.age < 400 * DAY)).slice(0, 48).map((k) => k.title);
}

const plain = (s: string | undefined) => (s ?? "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&[#\w]+;/g, " ").replace(/\s+/g, " ").trim();

/** Fiches complètes : adresse, auteur, licence ; dans l'ordre demandé. */
export function photosOf(pages: readonly Page[], order: readonly string[]): Photo[] {
  const by = new Map(pages.map((p) => [p.title, p.imageinfo?.[0]]));
  return order.flatMap((title) => {
    const i = by.get(title);
    const meta = i?.extmetadata ?? {};
    const tags = (meta.Categories?.value ?? "").replaceAll("|", " | ");
    if (!i?.thumburl || !meta.LicenseShortName?.value || PERSON.test(tags) || HARD.test(tags)) return [];
    if (!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(i.thumburl)) return [];
    return [{ title: title.replace(/^File:|\.jpe?g$/gi, "").replaceAll("_", " ").slice(0, 90), by: plain(meta.Artist?.value).slice(0, 60), license: plain(meta.LicenseShortName.value), url: i.descriptionurl ?? "", src: i.thumburl }];
  });
}

async function ask(params: Record<string, string>): Promise<Page[]> {
  const stop = AbortSignal.timeout?.(15000);
  const r = await fetch(`${API}&${new URLSearchParams(params)}`, { signal: stop });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return ((await r.json()) as { query?: { pages?: Page[] } }).query?.pages ?? [];
}

const KEY = "oleg-actu-1";
let list: { at: number; photos: Promise<Photo[]> } | null = null;

/** Photos du jour : redemandées toutes les six heures, gardées dans le navigateur entre deux visites. */
export function newsPhotos(now = Date.now()): Promise<Photo[]> {
  if (list && now - list.at < DAY / 4) return list.photos;
  const read = (): { at: number; photos: Photo[] } | null => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as { at: number; photos: Photo[] } | null;
      return v && Array.isArray(v.photos) && v.photos.length ? v : null;
    } catch {
      return null;
    }
  };
  const old = read();
  const photos = old && now - old.at < DAY / 4 ? Promise.resolve(old.photos) : fresh(now).then((p) => {
    if (!p.length) return old?.photos ?? [];
    try {
      localStorage.setItem(KEY, JSON.stringify({ at: now, photos: p }));
    } catch {
      /* navigation privée */
    }
    return p;
  }, () => old?.photos ?? []);
  const mine = { at: now, photos };
  list = mine;
  // rien reçu : nouvel essai dans cinq minutes
  void photos.then((p) => !p.length && (mine.at = now - DAY / 4 + 3e5));
  return photos;
}

async function fresh(now: number): Promise<Photo[]> {
  const days = [0, 1, 2].map((d) => new Date(now - d * DAY)).map((d) => `Portal:Current events/${d.getUTCFullYear()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`);
  const pages = await ask({ titles: ["Template:In the news", ...days].join("|"), prop: "links", plnamespace: "0", pllimit: "max" });
  const events = eventsOf(pages.flatMap((p) => (p.links ?? []).map((l) => l.title)), new Date(now));
  const halves = [events.slice(0, 12), events.slice(12)].filter((e) => e.length);
  const found = await Promise.all(halves.map((e) => ask({ titles: e.join("|"), generator: "images", gimlimit: "max", prop: "imageinfo", iiprop: "timestamp|size|mime" })));
  const order = recent([...new Map(found.flat().map((p) => [p.title, p])).values()], now);
  if (!order.length) return [];
  return photosOf(await ask({ titles: order.join("|"), prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: String(WIDTH), iiextmetadatafilter: "Artist|LicenseShortName|Categories" }), order);
}

/** Étale les gris du plus sombre au plus clair : une photo terne garde du relief une fois passée en trois couleurs. */
export function stretch(px: Uint8ClampedArray): void {
  const bins = new Uint32Array(256);
  const n = px.length / 4;
  for (let i = 0; i < px.length; i += 4) bins[(px[i] * 77 + px[i + 1] * 150 + px[i + 2] * 29) >> 8]++;
  const at = (share: number) => {
    let v = 0;
    for (let sum = bins[0]; sum < share * n && v < 255; ) sum += bins[++v];
    return v;
  };
  const [lo, hi] = [at(0.01), at(0.99)];
  const gain = Math.min(3, 255 / Math.max(1, hi - lo));
  for (let i = 0; i < px.length; i++) if (i % 4 < 3) px[i] = (px[i] - lo) * gain;
}

/** Un grand visage y est-il ? La recherche se fait sur une copie réduite. */
export async function isPortrait(px: Uint8ClampedArray, w: number, h: number): Promise<boolean> {
  const cascade = await loadCascade();
  const cut = Math.max(1, Math.floor(Math.min(w, h) / 200));
  const [W, H] = [Math.floor(w / cut), Math.floor(h / cut)];
  const gray = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let sum = 0;
      for (let j = 0; j < cut; j++)
        for (let i = 0; i < cut; i++) {
          const k = ((y * cut + j) * w + x * cut + i) * 4;
          sum += px[k] * 77 + px[k + 1] * 150 + px[k + 2] * 29;
        }
      gray[y * W + x] = sum / (256 * cut * cut);
    }
  return findFaces(cascade, gray, W, H, PORTRAIT * Math.min(W, H)).some((f) => f.q > 4);
}

async function open(photo: Photo): Promise<Frame | null> {
  const r = await fetch(photo.src, { signal: AbortSignal.timeout?.(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const bitmap = await createImageBitmap(await r.blob());
  const zoom = Math.min(1, WIDTH / bitmap.width);
  const [w, h] = [Math.round(bitmap.width * zoom), Math.round(bitmap.height * zoom)];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return null;
  g.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const image = g.getImageData(0, 0, w, h);
  if (await isPortrait(image.data, w, h)) return null;
  stretch(image.data);
  return { ...photo, image };
}

const frames = new Map<number, Promise<Frame | null>>();
const taken = new Set<string>();
/** Photos gardées en mémoire. */
const KEEP = 8;
const refused = new Set<string>();
let queue: Promise<unknown> = Promise.resolve();

/** Photo d'un numéro : la suivante prend la place d'un portrait ou d'une image illisible. Une à la fois. */
export function newsFrame(n: number): Promise<Frame | null> {
  let p = frames.get(n);
  if (p) {
    // la dernière demandée sera la dernière oubliée
    frames.delete(n);
    frames.set(n, p);
  } else {
    p = queue.then(async () => {
      const photos = await newsPhotos();
      for (let i = 0; i < Math.min(photos.length, 12); i++) {
        const photo = photos[(n + i * (i ? 5 : 1)) % photos.length];
        if (refused.has(photo.src) || taken.has(photo.src)) continue;
        try {
          const f = await open(photo);
          if (f) {
            taken.add(photo.src);
            return f;
          }
        } catch {
          /* photo injoignable : la suivante */
        }
        refused.add(photo.src);
      }
      return null;
    });
    queue = p.catch(() => null);
    frames.set(n, p);
    if (frames.size > KEEP) {
      const [old, gone] = frames.entries().next().value!;
      frames.delete(old);
      void gone.then((f) => f && taken.delete(f.src), () => null);
    }
    // rien trouvé : le numéro pourra être redemandé plus tard
    void p.then((f) => !f && setTimeout(() => frames.delete(n), 60000), () => frames.delete(n));
  }
  return p;
}
