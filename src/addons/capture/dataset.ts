import type { ZipEntry } from "./zip";

export type MetaValue = string | number | boolean;

/** Photo telle qu'elle est décrite dans l'état et dans l'archive (sans les octets). */
export type FrameInfo = {
  id: string;
  seq: number;
  url: string;
  mime: string;
  width: number;
  height: number;
  bytes: number;
  /** Prise de vue, en millisecondes depuis 1970. */
  t: number;
  heading: number | null;
  pitch: number | null;
  roll: number | null;
  lat: number | null;
  lon: number | null;
  accuracy: number | null;
  sharpness: number | null;
  level: number | null;
  blurry: boolean;
  meta: Record<string, MetaValue>;
};

export const MAX_META_KEYS = 16;
export const MAX_META_TEXT = 200;
const RESERVED = new Set(["file_name", "id", "seq", "url", "mime", "width", "height", "bytes", "t", "taken_at"]);

/** Ne garde de `v` que des paires courtes et sûres : textes ≤ 200, nombres finis, booléens ; 16 clés. */
export function cleanMeta(v: unknown): Record<string, MetaValue> {
  const out: Record<string, MetaValue> = {};
  if (!v || typeof v !== "object" || Array.isArray(v)) return out;
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
    if (Object.keys(out).length >= MAX_META_KEYS) break;
    if (!/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(k) || RESERVED.has(k)) continue;
    if (typeof x === "string") out[k] = x.slice(0, MAX_META_TEXT);
    else if (typeof x === "number" && Number.isFinite(x)) out[k] = x;
    else if (typeof x === "boolean") out[k] = x;
  }
  return out;
}

/** Morceau de chemin lisible : minuscules sans accents, chiffres, tirets. */
export function slug(s: string, fallback = "capture"): string {
  const t = s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
  return t || fallback;
}

export function extensionOf(mime: string): string {
  if (/png/.test(mime)) return "png";
  if (/webp/.test(mime)) return "webp";
  return "jpg";
}

export type DatasetOptions = {
  name: string;
  /** Clé de `meta` qui range les photos en sous-dossiers (classification « imagefolder ») ; vide : à plat. */
  labelKey: string;
  includeBlurry: boolean;
  created: Date;
};

/** Chemin de chaque photo dans l'archive, relatif à la racine du jeu. */
export function fileNames(frames: FrameInfo[], opt: DatasetOptions): string[] {
  const base = slug(opt.name);
  const width = Math.max(4, String(frames.length).length);
  return frames.map((f, i) => {
    const label = opt.labelKey && f.meta[opt.labelKey] !== undefined && f.meta[opt.labelKey] !== "" ? slug(String(f.meta[opt.labelKey]), "sans-etiquette") : "";
    const n = String(i + 1).padStart(width, "0");
    return `images/${label ? label + "/" : ""}${base}-${n}.${extensionOf(f.mime)}`;
  });
}

function round(v: number | null, d: number): number | null {
  if (v == null || !Number.isFinite(v)) return null;
  const k = 10 ** d;
  return Math.round(v * k) / k;
}

/** Ligne de `metadata.jsonl` (format imagefolder de Hugging Face : `file_name` + colonnes). */
export function metadataRow(f: FrameInfo, file: string): Record<string, unknown> {
  const row: Record<string, unknown> = { file_name: file, ...f.meta };
  row.taken_at = new Date(f.t).toISOString();
  row.width = f.width;
  row.height = f.height;
  if (f.heading != null) row.heading = round(f.heading, 1);
  if (f.pitch != null) row.pitch = round(f.pitch, 1);
  if (f.roll != null) row.roll = round(f.roll, 1);
  if (f.lat != null && f.lon != null) {
    row.latitude = round(f.lat, 6);
    row.longitude = round(f.lon, 6);
    if (f.accuracy != null) row.gps_accuracy_m = round(f.accuracy, 0);
  }
  if (f.sharpness != null) row.sharpness = round(f.sharpness, 1);
  row.blurry = f.blurry;
  return row;
}

export function readme(opt: DatasetOptions, count: number, labels: string[]): string {
  const name = slug(opt.name);
  const lines = [
    `# ${opt.name || name}`,
    "",
    `${count} photo${count > 1 ? "s" : ""} prise${count > 1 ? "s" : ""} le ${opt.created.toISOString().slice(0, 10)}, avec l'orientation du téléphone et une mesure de netteté.`,
    "",
    "- `images/` : les photos" + (labels.length ? `, rangées par étiquette (${labels.slice(0, 12).join(", ")}${labels.length > 12 ? "…" : ""})` : "") + ".",
    "- `metadata.jsonl` : une ligne par photo (`file_name`, cap `heading`, inclinaison `pitch`, roulis `roll`, netteté `sharpness`, `blurry`, position si elle a été demandée, champs saisis).",
    "- `capture.json` : les mêmes informations en un seul document.",
    "",
    "## Entraîner un modèle (Hugging Face)",
    "",
    "```python",
    "from datasets import load_dataset",
    `ds = load_dataset("imagefolder", data_dir="${name}")`,
    "```",
    "",
    "Les sous-dossiers de `images/` deviennent la colonne `label` ; les colonnes de `metadata.jsonl` s'ajoutent.",
    "",
    "## Reconstruire l'objet en 3D (photogrammétrie, Gaussian splats)",
    "",
    "```bash",
    "colmap automatic_reconstructor --workspace_path . --image_path images",
    "ns-process-data images --data images --output-dir nerfstudio",
    "```",
    "",
    "COLMAP calcule la position de chaque prise ; nerfstudio (`ns-train splatfacto`) ou Postshot en tirent des Gaussian splats.",
    "L'orientation du téléphone n'est qu'indicative : elle aide à vérifier qu'on a fait le tour de l'objet.",
  ];
  return lines.join("\n") + "\n";
}

/** Fichiers de l'archive (les octets des photos sont fournis à part, dans le même ordre que `frames`). */
export function datasetEntries(frames: FrameInfo[], data: Uint8Array[], opt: DatasetOptions): ZipEntry[] {
  const keep = frames.map((f, i) => ({ f, d: data[i] })).filter((x) => x.d && (opt.includeBlurry || !x.f.blurry));
  const kept = keep.map((x) => x.f);
  const names = fileNames(kept, opt);
  const root = slug(opt.name);
  const enc = new TextEncoder();
  const rows = kept.map((f, i) => metadataRow(f, names[i]));
  const labels = opt.labelKey ? [...new Set(kept.map((f) => f.meta[opt.labelKey]).filter((v) => v !== undefined && v !== "").map(String))] : [];
  const entries: ZipEntry[] = keep.map((x, i) => ({ name: `${root}/${names[i]}`, data: x.d, date: new Date(x.f.t) }));
  entries.push({ name: `${root}/metadata.jsonl`, data: enc.encode(rows.map((r) => JSON.stringify(r)).join("\n") + (rows.length ? "\n" : "")), date: opt.created });
  entries.push({
    name: `${root}/capture.json`,
    data: enc.encode(JSON.stringify({ format: "sonic-capture/1", name: opt.name || root, created: opt.created.toISOString(), count: kept.length, labels, frames: rows }, null, 1)),
    date: opt.created,
  });
  entries.push({ name: `${root}/README.md`, data: enc.encode(readme(opt, kept.length, labels)), date: opt.created });
  return entries;
}
