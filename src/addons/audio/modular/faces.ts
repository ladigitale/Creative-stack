/**
 * Cherche des visages dans une image en gris, sans modèle à télécharger ailleurs : cascade d'arbres de décision
 * de la bibliothèque pico (Nenad Markuš, licence MIT, https://github.com/nenadmarkus/picojs), réécrite en TypeScript.
 */
type Cascade = { depth: number; trees: number; codes: Int8Array; leaves: Float32Array; limits: Float32Array };
/** Un visage : centre et taille en pixels, `q` la certitude. */
export type Face = { x: number; y: number; size: number; q: number };

export function readCascade(bytes: Uint8Array): Cascade {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const depth = v.getInt32(8, true);
  const trees = v.getInt32(12, true);
  const n = 1 << depth;
  const codes = new Int8Array(trees * 4 * n);
  const leaves = new Float32Array(trees * n);
  const limits = new Float32Array(trees);
  let p = 16;
  for (let t = 0; t < trees; t++) {
    codes.set(new Int8Array(bytes.buffer, bytes.byteOffset + p, 4 * n - 4), t * 4 * n + 4);
    p += 4 * n - 4;
    for (let i = 0; i < n; i++, p += 4) leaves[t * n + i] = v.getFloat32(p, true);
    limits[t] = v.getFloat32(p, true);
    p += 4;
  }
  return { depth, trees, codes, leaves, limits };
}

/** Certitude qu'un visage de taille `s` soit centré en (x, y) ; −1 : non. */
function look({ depth, trees, codes, leaves, limits }: Cascade, gray: Uint8Array, w: number, x: number, y: number, s: number): number {
  const n = 1 << depth;
  const [r, c] = [y * 256, x * 256];
  let sum = 0;
  for (let t = 0, root = 0; t < trees; t++, root += 4 * n) {
    let i = 1;
    for (let d = 0; d < depth; d++) {
      const k = root + 4 * i;
      const a = gray[((r + codes[k] * s) >> 8) * w + ((c + codes[k + 1] * s) >> 8)];
      const b = gray[((r + codes[k + 2] * s) >> 8) * w + ((c + codes[k + 3] * s) >> 8)];
      i = 2 * i + (a <= b ? 1 : 0);
    }
    sum += leaves[n * t + i - n];
    if (sum <= limits[t]) return -1;
  }
  return sum - limits[trees - 1];
}

/** Visages d'au moins `min` pixels ; les réponses qui se recouvrent n'en font qu'un, leurs certitudes s'ajoutent. */
export function findFaces(cascade: Cascade, gray: Uint8Array, w: number, h: number, min: number): Face[] {
  const hits: Face[] = [];
  for (let s = Math.max(20, Math.round(min)); s <= Math.min(w, h); s = Math.ceil(s * 1.1)) {
    const step = Math.max(1, Math.floor(s * 0.1));
    const edge = Math.floor(s / 2) + 1;
    for (let y = edge; y <= h - edge; y += step)
      for (let x = edge; x <= w - edge; x += step) {
        const q = look(cascade, gray, w, x, y, s);
        if (q > 0) hits.push({ x, y, size: s, q });
      }
  }
  hits.sort((a, b) => b.q - a.q);
  const faces: Face[] = [];
  for (const d of hits) {
    const same = faces.find((f) => Math.hypot(f.x - d.x, f.y - d.y) < 0.45 * Math.max(f.size, d.size));
    if (same) same.q += d.q;
    else faces.push({ ...d });
  }
  return faces;
}

let ready: Promise<Cascade> | null = null;
/** Le détecteur, chargé au premier besoin. */
export function loadCascade(): Promise<Cascade> {
  ready ??= import("./faces-data").then((m) => readCascade(Uint8Array.from(atob(m.default), (c) => c.charCodeAt(0))));
  ready.catch(() => (ready = null));
  return ready;
}
