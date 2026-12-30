/**
 * Tableaux du module ART : des œuvres du domaine public, une vingtaine par jour tirée d'une liste choisie (paysages,
 * scènes, abstractions ; ni portraits ni scènes de mort). L'image vient de l'article de Wikipédia sur l'œuvre, donc de
 * Wikimedia Commons ; auteur et licence sont gardés.
 */
export type Photo = { title: string; by: string; license: string; url: string; src: string };
export type Frame = Photo & { image: ImageData };

/** Œuvres proposées par jour, donc valeurs utiles du potard. */
export const ART_COUNT = 24;
const API = "https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*";
const DAY = 864e5;
/** Largeur demandée, une de celles que Wikimedia garde prêtes. */
const WIDTH = 960;

/** Articles de Wikipédia sur les œuvres. */
export const WORKS: readonly string[] = [
  "The Great Wave off Kanagawa", "Fine Wind, Clear Morning", "Sudden Shower over Shin-Ōhashi Bridge and Atake", "Plum Park in Kameido",
  "Along the River During the Qingming Festival", "The Garden of Earthly Delights", "The Hunters in the Snow", "The Tower of Babel (Bruegel)",
  "Netherlandish Proverbs", "Children's Games (Bruegel)", "The Peasant Wedding", "The Harvesters (painting)",
  "Landscape with the Fall of Icarus", "The Battle of San Romano", "The Hunt in the Forest", "The School of Athens",
  "Primavera (Botticelli)", "View of Toledo", "View of Delft", "Wanderer Above the Sea of Fog",
  "The Monk by the Sea", "The Sea of Ice", "Moonrise by the Sea", "The Fighting Temeraire",
  "Rain, Steam and Speed – The Great Western Railway", "Snow Storm: Steam-Boat off a Harbour's Mouth", "The Oxbow", "The Heart of the Andes",
  "Niagara (Frederic Edwin Church)", "Aurora Borealis (painting)", "Liberty Leading the People", "The Fourth Estate (painting)",
  "The Gleaners", "Nocturne in Black and Gold – The Falling Rocket", "Impression, Sunrise", "Paris Street; Rainy Day",
  "Bal du moulin de la Galette", "A Sunday Afternoon on the Island of La Grande Jatte", "The Circus (Seurat)", "The Starry Night",
  "Starry Night Over the Rhône", "Wheatfield with Crows", "Café Terrace at Night", "Island of the Dead (paintings)",
  "Tiger in a Tropical Storm", "The Sleeping Gypsy", "The Dream (Rousseau)", "The Snake Charmer (Rousseau)",
  "The Kiss (Klimt)", "Fate of the Animals", "Composition VII", "The Blue Rider (Kandinsky)",
  "Twittering Machine", "The Ninth Wave", "The City Rises", "Dynamism of a Dog on a Leash",
  "The Lady and the Unicorn", "The Unicorn Tapestries", "Vision After the Sermon", "Where Do We Come From? What Are We? Where Are We Going?",
  "The Lady of Shalott", "Bacchus and Ariadne", "Arearea",
];

type Info = { width?: number; height?: number; mime?: string; thumburl?: string; descriptionurl?: string; extmetadata?: Record<string, { value: string }> };
type Page = { title: string; pageimage?: string; imagerepository?: string; imageinfo?: Info[] };

/** Les œuvres d'un jour : la liste battue autrement chaque jour, avec de la réserve pour celles qui manqueraient. */
export function worksOf(day: number, count = 44): string[] {
  const all = [...WORKS];
  let seed = (day * 7919 + 17) % 2147483647 || 1;
  for (let i = all.length - 1; i > 0; i--) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, count);
}

const plain = (s: string | undefined) => (s ?? "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&[#\w]+;/g, " ").replace(/\s+/g, " ").trim();

/** Fiches complètes : adresse, auteur, licence ; dans l'ordre demandé. Hors de Commons, une image peut n'être que tolérée. */
export function photosOf(pages: readonly Page[], order: readonly string[]): Photo[] {
  const by = new Map(pages.map((p) => [p.title.replaceAll("_", " "), p]));
  return order.flatMap((name) => {
    const page = by.get(`File:${name.replaceAll("_", " ")}`);
    const i = page?.imageinfo?.[0];
    const meta = i?.extmetadata ?? {};
    if (!i?.thumburl || page?.imagerepository !== "shared" || !/^image\/(jpeg|png)$/.test(i.mime ?? "") || !meta.LicenseShortName?.value) return [];
    // un rouleau ou une frise ne montrerait qu'un bout
    if (!i.width || !i.height || i.width / i.height > 3.2 || i.width / i.height < 0.45) return [];
    if (!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(i.thumburl)) return [];
    const title = plain(meta.ObjectName?.value) || name.replace(/\.\w+$/, "").replaceAll("_", " ");
    return [{ title: title.slice(0, 90), by: plain(meta.Artist?.value).slice(0, 60), license: plain(meta.LicenseShortName.value), url: i.descriptionurl ?? "", src: i.thumburl }];
  });
}

async function ask(params: Record<string, string>): Promise<Page[]> {
  const stop = AbortSignal.timeout?.(15000);
  const r = await fetch(`${API}&${new URLSearchParams(params)}`, { signal: stop });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return ((await r.json()) as { query?: { pages?: Page[] } }).query?.pages ?? [];
}

const KEY = "oleg-art-1";
let list: { at: number; photos: Promise<Photo[]> } | null = null;

/** Tableaux du jour : redemandés une fois par jour, gardés dans le navigateur entre deux visites. */
export function artPhotos(now = Date.now()): Promise<Photo[]> {
  if (list && now - list.at < DAY) return list.photos;
  const read = (): { at: number; photos: Photo[] } | null => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as { at: number; photos: Photo[] } | null;
      return v && Array.isArray(v.photos) && v.photos.length ? v : null;
    } catch {
      return null;
    }
  };
  const old = read();
  const photos = old && now - old.at < DAY ? Promise.resolve(old.photos) : fresh(now).then((p) => {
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
  void photos.then((p) => !p.length && (mine.at = now - DAY + 3e5));
  return photos;
}

async function fresh(now: number): Promise<Photo[]> {
  const works = worksOf(Math.floor(now / DAY));
  const pages = await ask({ titles: works.join("|"), redirects: "1", prop: "pageimages", piprop: "name", pilicense: "free", pilimit: "50" });
  // l'ordre du jour, et non celui de la réponse
  const at = (t: string) => (works.indexOf(t) + 1 || 99);
  const names = [...pages].sort((a, b) => at(a.title) - at(b.title)).flatMap((p) => (p.pageimage ? [p.pageimage] : []));
  if (!names.length) return [];
  return photosOf(await ask({ titles: names.map((n) => `File:${n}`).join("|"), prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: String(WIDTH), iiextmetadatafilter: "Artist|LicenseShortName|ObjectName" }), names).slice(0, ART_COUNT);
}

/** Étale les gris du plus sombre au plus clair : un tableau terne garde du relief une fois passée en trois couleurs. */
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
  stretch(image.data);
  return { ...photo, image };
}

const frames = new Map<number, Promise<Frame | null>>();
const taken = new Set<string>();
/** Tableaux gardés en mémoire. */
const KEEP = 8;
const refused = new Set<string>();
let queue: Promise<unknown> = Promise.resolve();

/** Tableau d'un numéro : le suivant prend la place d'une image illisible. Un à la fois. */
export function artFrame(n: number): Promise<Frame | null> {
  let p = frames.get(n);
  if (p) {
    // la dernière demandée sera la dernière oubliée
    frames.delete(n);
    frames.set(n, p);
  } else {
    p = queue.then(async () => {
      const photos = await artPhotos();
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
          /* image injoignable : la suivante */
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
