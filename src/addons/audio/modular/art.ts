/**
 * Tableaux du module ART : des œuvres du domaine public, une vingtaine par jour tirée d'une liste choisie (d'abord
 * des œuvres de femmes et de l'art engagé ; ni portraits ni scènes de mort). Les images viennent de Wikimedia Commons ; auteur et licence sont gardés.
 */
export type Photo = { title: string; by: string; license: string; url: string; src: string };
export type Frame = Photo & { image: ImageData };

/** Œuvres proposées par jour, donc valeurs utiles du potard. */
export const ART_COUNT = 24;
const API = "https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*";
const DAY = 864e5;
/** Largeur demandée, une de celles que Wikimedia garde prêtes. */
const WIDTH = 960;

/** D'abord : œuvres de femmes et art engagé. « File: » nomme une image de Commons, sinon l'article de Wikipédia sur l'œuvre. */
export const FIRST: readonly string[] = [
  "File:Hilma af Klint 1907 - The key to the work up to this point.jpg",
  "File:Hilma af Klint - 1920 - Buddha's Standpoint in the Earthly Life - No 3a.jpg",
  "File:Tree of Knowledge No. 1, Hilma af Klint, 1913-1915, Glenstone 2023.jpg",
  "File:10 hilma af klint, no 98 group III, 1916.jpg",
  "File:Painterly Architectonic (Lyubov Popova, 1917).jpg",
  "File:Lyubov Popova, Space-Force Construction (1921).jpg",
  "File:Lyubov Popova, Composition, 1921.jpg",
  "File:'Architectonic Painting' by Lyubov Popova, 1917, LACMA.JPG",
  "File:Factory and Bridge (Rozanova, 1913).jpg",
  "File:Flight of Airplane (Rozanova, 1916).jpg",
  "File:Fire in the city (Rozanova, 1914).jpeg",
  "File:Cityscape (Rozanova, 1914).jpg",
  "File:Suprematism (Rozanova, 1916).jpg",
  "File:Marianne von Werefkin - Rote Stadt 1909.jpg",
  "File:Marianne von Werefkin Polizeiposten Wilna 1914.jpg",
  "File:Marianne von Werefkin, Herbst (Schule), 1907.jpg",
  "File:Marianne von Werefkin - In die Nacht hinein (ca.1911).jpg",
  "File:Marianne von Werefkin - Phantastische Nacht (1917).jpg",
  "File:Marianne von Werefkin - The Storm.jpg",
  "File:Sophie Taeuber-Arp Vertical-Horizontal Composition 1916.jpg",
  "File:Sophie Taeuber-Arp, Composition désaxée à lignes blanches.jpg",
  "File:Alexandra Exter - Carnival in Venice.jpg",
  "File:Dynamics of color by Alexandra Exter (1882-1949).jpg",
  "File:Käthe Kollwitz (German, 1867-1945) - Beim Dengeln, Part 3 of the series \"Peasants' War\" (Beim Dengeln, Blatt 3 aus dem Zyklus \"Bauernkrieg\"), - 2014.348 - Cleveland Museum of Art.jpg",
  "File:Etching No 5 of \"War of Farmers\" by Käthe Kollwitz.jpg",
  "File:Passion Leidenschaft-Kollwitz-Aufruhr DSC7510.jpg",
  "File:Käthe Kollwitz (1867-1945), Plakat »Nie wieder Krieg«, 1924.jpg",
  "File:\"Die Mütter\" - Käthe Kollwitz ; Felsing (printer). LCCN2009630850.jpg",
  "File:The Storm Spirits, by Evelyn De Morgan.jpg",
  "File:Evelyn de Morgan - The Captives.jpg",
  "File:Evelyn de Morgan - Port After Stormy Seas.jpg",
  "File:Anna Ancher - Harvesters - Google Art Project.jpg",
  "File:Anna Ancher - Sunlight in the blue room - Google Art Project.jpg",
  "File:Harriet Backer - Blue Interior - Google Art Project.jpg",
  "File:Harriet Backer-Ved lampelys.jpg",
  "File:Helene Schjerfbeck - Clothes Drying.jpg",
  "File:Helene Schjerfbeck - Shadow on the Wall II (Green Bench) - A-2002-454 - Finnish National Gallery.jpg",
  "File:Amrita Sher-Gil Elephants Bathing in a Green Pool 1938 Saraya.jpg",
  "File:Amrita Sher-Gil painting South Indian Villagers Going to Market 1937 Simla.jpg",
  "File:Amrita Sher-Gil Village Scene 1938 Simla.jpg",
  "File:Amrita Sher-Gil Hill Scene 1938 Simla.jpg",
  "File:Suzanne Valadon Le Sacré-Cœur de Montmartre 1917.jpg",
  "File:Yoshiwara Kōshisaki no zu by Katsushika Ōi.jpg",
  "File:Mary Cassatt - The Boating Party - Google Art Project.jpg",
  "File:Mary Cassatt - Summertime - 1894.jpg",
  "File:Cassatt - In the Omnibus, 41.805.jpg",
  "File:Berthe Morisot The Harbor at Lorient.jpg",
  "File:Berthe Morisot - Jour d'été, 1879.jpg",
  "File:Berthe Morisot - Woman in a Garden - 1999.363 - Art Institute of Chicago.jpg",
  "File:Emily Carr (1939) Odds and Ends.jpg",
  "File:Stumps and Sky - Emily Carr.jpg",
  "File:Emily Carr Indian Church.jpg",
  "File:Anna Atkins, Ferns. Specimen of Cyanotype, 1840s, NGA 136477.jpg",
  "File:Anna Atkins - Pteris aquilina - Google Art Project.jpg",
  "File:Anna Atkins Cystoseira granulata.jpg",
  "File:Modersohn-Becker - Mond über Landschaft.jpeg",
  "File:Modersohn-Becker - Graue Landschaft mit Moorkanal.jpeg",
  "File:Paula Modersohn-Becker Landschaft mit drei Birkenstämmen 1901.jpg",
  "File:Maria Sibylla Merian Banana Flower and Fruit, from Metamorphosis insectorum Surinamensium 1705.jpg",
  "File:Maria Sibylla Merian-Metamorphosis-Uni bib Utrecht MAG AB 352 Rariora 19.jpg",
  "File:Rosa Bonheur - Ploughing in Nevers - Google Art Project.jpg",
  "File:Rosa Bonheur, The Horse Fair, 1852–55.jpg",
  "File:Marianne North (1830-1890) - View in a Redwood Forest, California - MN204 - Marianne North Gallery, Royal Botanic Gardens, Kew.jpg",
  "File:Marianne North (1830-1890) - View on the Kowie River with Trumpet Flower in Front - MN439 - Marianne North Gallery, Royal Botanic Gardens, Kew.jpg",
  "File:Rachel Ruysch Flowers on a Tree Trunk.jpg",
  "File:Harriet Powers - Pictorial quilt - Google Art Project.jpg",
  "File:PowersBibleQuilt 1886.jpg",
  "File:Votes for Women poster (9555971897).jpg",
  "File:Votes for Women, Equality is the Sacred Law of Humanity (14995172029).jpg",
  "File:Votes for Women A Success. Imitation is the Sincerest Flattery!! (9558719010).jpg",
  "File:Votes for Women a Success NAWSA 1912 hand-colored map.jpg",
  "File:What breaks up the home? What will save the home? Votes for Women (circa 1917).jpg",
  "File:1905 - Almanach - de la - Révolution - impression photomécanique - Steinlen - btv1b53188744t.jpg",
  "File:Walter-crane-1889-solidiarty-of-labour.jpg",
  "File:Walter Crane - A Garland for May Day 1895, original relief print.jpg",
  "File:Maximilien LUCE, Fonderie à Charleroi, la coulée, 1896, musée de l'hôtel-Dieu, inv. 98.04.06.JPG",
  "File:Maximilien Luce. 1858-1941. Hauts Fourneaux à Charleroi. Blast Furnaces in Charleroi. 1896. Musée des Beaux Arts de Charleroi.jpg",
  "File:Klinom Krasnim by El Lisitskiy (1920).jpg",
  "Liberty Leading the People", "The Fourth Estate (painting)", "The Gleaners", "The Stone Breakers", "The Third-Class Carriage", "Barge Haulers on the Volga",
];

/** Ensuite, une œuvre sur six : articles de Wikipédia. */
export const WORKS: readonly string[] = [
  "The Great Wave off Kanagawa", "Fine Wind, Clear Morning", "Sudden Shower over Shin-Ōhashi Bridge and Atake", "Plum Park in Kameido",
  "Along the River During the Qingming Festival", "The Garden of Earthly Delights", "The Hunters in the Snow", "The Tower of Babel (Bruegel)",
  "Netherlandish Proverbs", "Children's Games (Bruegel)", "The Peasant Wedding", "The Harvesters (painting)",
  "Landscape with the Fall of Icarus", "The Battle of San Romano", "The Hunt in the Forest", "The School of Athens",
  "Primavera (Botticelli)", "View of Toledo", "View of Delft", "Wanderer Above the Sea of Fog",
  "The Monk by the Sea", "The Sea of Ice", "Moonrise by the Sea", "The Fighting Temeraire",
  "Rain, Steam and Speed – The Great Western Railway", "Snow Storm: Steam-Boat off a Harbour's Mouth", "The Oxbow", "The Heart of the Andes",
  "Niagara (Frederic Edwin Church)", "Aurora Borealis (painting)", "Nocturne in Black and Gold – The Falling Rocket", "Impression, Sunrise",
  "Paris Street; Rainy Day", "Bal du moulin de la Galette", "A Sunday Afternoon on the Island of La Grande Jatte", "The Circus (Seurat)",
  "The Starry Night", "Starry Night Over the Rhône", "Wheatfield with Crows", "Café Terrace at Night",
  "Island of the Dead (paintings)", "Tiger in a Tropical Storm", "The Sleeping Gypsy", "The Dream (Rousseau)",
  "The Snake Charmer (Rousseau)", "The Kiss (Klimt)", "Fate of the Animals", "Composition VII",
  "The Blue Rider (Kandinsky)", "Twittering Machine", "The Ninth Wave", "The City Rises",
  "Dynamism of a Dog on a Leash", "The Lady and the Unicorn", "The Unicorn Tapestries", "Vision After the Sermon",
  "Where Do We Come From? What Are We? Where Are We Going?", "The Lady of Shalott", "Bacchus and Ariadne", "Arearea",
];

type Info = { width?: number; height?: number; mime?: string; thumburl?: string; descriptionurl?: string; extmetadata?: Record<string, { value: string }> };
type Page = { title: string; pageimage?: string; imagerepository?: string; imageinfo?: Info[] };

/** Les œuvres d'un jour, battues autrement chaque jour : cinq de la première liste pour une de la seconde, avec de la réserve. */
export function worksOf(day: number, count = 44): string[] {
  let seed = (day * 7919 + 17) % 2147483647 || 1;
  const [first, then] = [FIRST, WORKS].map((list) => {
    const all = [...list];
    for (let i = all.length - 1; i > 0; i--) {
      seed = (seed * 48271) % 2147483647;
      const j = seed % (i + 1);
      [all[i], all[j]] = [all[j], all[i]];
    }
    return all;
  });
  return Array.from({ length: count }, (_, i) => (i % 6 === 5 ? then : first).shift()!);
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

const KEY = "oleg-art-2";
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
  const file = (t: string) => t.startsWith("File:");
  const pages = await ask({ titles: works.filter((t) => !file(t)).join("|"), redirects: "1", prop: "pageimages", piprop: "name", pilicense: "free", pilimit: "50" });
  const image = new Map(pages.map((p) => [p.title, p.pageimage]));
  // l'ordre du jour, et non celui de la réponse
  const names = works.flatMap((t) => (file(t) ? t.slice(5) : (image.get(t) ?? [])));
  // articles renommés depuis : en réserve
  names.push(...pages.flatMap((p) => (p.pageimage && !works.includes(p.title) ? p.pageimage : [])));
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
