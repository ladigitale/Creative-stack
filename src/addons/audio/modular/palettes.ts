/**
 * Palettes de l'écran : cinq couleurs, dont `paletteTones` tire les trois (ou deux) tons d'une image ; six par famille :
 * pastels, bonbons, affiches, nuit, terres, encres, jardin, froids.
 */
export const PALETTES: readonly string[] = `
Dragée fbeff3 f4bfd2 a9cdea 7f8fd1 3b3566
Sorbet fff3dc ffc9a8 f59bb0 8fcbb8 2f5061
Menthe eaf8ef a8e0c6 f6d98b f08a7c 27424b
Lilas f3effb cdbdf0 f7c6d9 8bb8e0 40346b
Guimauve fde9e4 f9b8b8 fbe08f 94cfe0 55467e
Brume e9eff2 bccfd8 e8c7b7 8ea7a3 3a4650
Bonbon 5a12c9 ff2e88 ff8a1f ffe03b 28e0c5
Berlingot e6004c ff7ac0 fff0d0 19c3e6 2430b5
Arcade 14106b 4d2bff ff2fa4 ffcf1a f4fff0
Grenadine ffdf3d ff7a2e f0245f 8c1fb0 1c1560
Confetti fff6e6 ffcb1f ff4f5e 1fa7ff 2b1d8f
Soda 00c2a8 b6f23c fff5c7 ff5b8a 6a1bd1
Affiche f3e6c8 f2b51d df3b26 1d5fa8 16181f
Cirque c8102e f26430 ffd35c f6f1e1 123a6b
Mécano ffd100 ff5a1f fffbea 0a7d5c 10243f
Cobalt 0f3bd1 5f8bff f5f0e6 ff6a3d 2a0f1f
Tomate ff4a2b ffb59e fff2df 4fa3a0 12313a
Citron f4ff52 a6e22e 1fae7a 14597a 1a1433
Néon 0a0618 4417b8 ff2a9d 3df0ff f6ffd0
Acide 07130c 0f5c3a b8ff2e ff4fd8 fdfde8
Laser 120010 8a0038 ff3b1f ffb000 b8fff0
Méduse 03122b 0c4c8f 14d1c4 c58bff ffe3f4
Tokyo 0d0b2b 5b1fa6 ff5577 ffc24b e8fbff
Ultra 10002e 5d00ff b455ff ff9be8 f3ffe0
Argile 2a1a14 8a3f25 d98b4f ecd2a4 5f8577
Désert f3dfc1 e3a56b c25b3c 7a2f3a 22202e
Mousse 141c12 3f5a2a 9aa545 e6c66a f4ead1
Ocre 1b1a24 5a4a78 c98a3c f0c987 f7efe2
Safran 3b0d1f 9c1f3b ee8a1d f8c85a fbf0d6
Canyon f6e9d7 f0a58f b4566b 54406f 171a33
Papier f4efe4 d5cdbd 8d8a86 e2452f 1b1b1f
Encre f2f4f0 b5c7e6 4569c9 1d2a7a 0b0f2e
Sanguine fbeee3 f0b79f d2563a 7c2422 240c12
Riso fdf4e3 ff8fab ff5a4f 2f6fd0 1f2a55
Cyanotype 06182f 0f3e6e 3d82b4 a9d0de f5f3e6
Sérigraphie 101010 6b6b6b ff5c00 ffd9c2 fafafa
Pastèque 0d3b2e 2f9e62 ff5d6c ffb3b5 fff6ea
Figue 23122e 6a2a5f c2506e eea27f e9e8b4
Kiwi eef5c4 a7cf4a 5c8f2f 7a4a2b 231a15
Agrumes fff8d6 ffd23c ff8f1c f0483e 0f5a55
Pivoine 3a0a26 b01e5b ff7fa0 ffd5cf cdeccf
Lavande 1c1a3a 5548a0 a893e6 f3d0e6 f7f3b8
Lagon 042a3a 08788c 3fd0c0 d6f5dc ff8a73
Glacier edf7fa b4e0ec 5aa7d6 2a4f9e 161a3f
Aurore 0a1330 1f4e79 2fc49a c7f08a f7a6e0
Banquise f7f9fb cfe0ea f7b5a5 6b8fb8 1f3350
Orage 14161f 3c4663 7f93b8 f0d264 fbf7ee
Minuit 0b1026 2b2f77 8b5bd6 ff9bb8 fff0dc
`.trim().split("\n");
/** Premier rang des palettes au bouton PALETTE ; en dessous, les accords calculés. */
export const FIRST_PALETTE = 7;
/** Chaque palette trois fois : trois tons, « 2 » (un autre choix de tons), « duo » (deux tons). */
export const PALETTE_NAMES = ["Origine", "Une teinte", "Voisines", "Opposées", "Fendue", "Triade", "Carré", ...PALETTES.map((p) => p.split(" ")[0]), ...PALETTES.map((p) => `${p.split(" ")[0]} 2`), ...PALETTES.map((p) => `${p.split(" ")[0]} duo`)];

/** OKLab, avec le gamma 2,2 du shader (fonction `lab` de image.ts). */
function oklab(hex: string): [number, number, number] {
  const [r, g, b] = [0, 2, 4].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b);
  const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b);
  const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s];
}

const known = new Map<number, Float32Array>();
/** Les cinq couleurs du rang `mode`, à plat (L, a, b), ou null si ce rang est un accord calculé. */
export function paletteLab(mode: number): Float32Array | null {
  const rank = Math.round(mode) - FIRST_PALETTE;
  if (!(rank >= 0 && rank < 3 * PALETTES.length)) return null;
  const at = rank % PALETTES.length;
  let p = known.get(at);
  if (!p) known.set(at, (p = Float32Array.from(PALETTES[at].split(" ").slice(1).flatMap(oklab))));
  return p;
}

const tones = new Map<number, Float32Array>();
const chroma = (x: readonly number[]) => Math.hypot(x[1], x[2]);
/**
 * Les trois tons du rang `mode`, à plat (L, a, b), du sombre au clair. Premier tirage : le plus sombre, le plus vif du
 * milieu, le plus clair ; « 2 » : deux autres couleurs, les plus éloignées l'une de l'autre ; « duo » : le sombre et la
 * plus vive des claires, sans troisième couleur. Un bout sans teinte en prend un peu au ton le plus vif : ni noir ni
 * blanc étranger à la palette.
 */
export function paletteTones(mode: number): Float32Array | null {
  const five = paletteLab(mode);
  if (!five) return null;
  const rank = Math.round(mode);
  let t = tones.get(rank);
  if (t) return t;
  const c = [0, 3, 6, 9, 12].map((i) => [five[i], five[i + 1], five[i + 2]]).sort((a, b) => a[0] - b[0]);
  const vividest = (l: number[][]) => [...l].sort((a, b) => chroma(b) - chroma(a))[0];
  const vivid = vividest(c.slice(1, 4));
  const tint = (x: number[], by: number[]) => {
    const k = Math.max(0, 1 - chroma(x) / 0.045);
    const f = (0.045 / Math.max(0.045, chroma(by))) * k;
    return [x[0], x[1] * (1 - k) + by[1] * f, x[2] * (1 - k) + by[2] * f];
  };
  let [mid, light] = [vivid, c[4]];
  const kind = Math.floor((rank - FIRST_PALETTE) / PALETTES.length);
  if (kind === 1) {
    const rest = c.slice(1).filter((x) => x !== vivid);
    const pairs = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => [rest[i], rest[j]]);
    const gap = ([a, b]: number[][]) => Math.hypot(a[1] - b[1], a[2] - b[2]) + 0.6 * Math.min(0.25, b[0] - a[0]);
    [mid, light] = pairs.sort((a, b) => gap(b) - gap(a))[0];
  } else if (kind === 2) light = vividest(c.slice(2));
  // le clair reste clair, le milieu entre les deux
  light = [Math.max(light[0], 0.8), light[1], light[2]];
  const dark = tint([Math.min(c[0][0], 0.42), c[0][1], c[0][2]], vivid);
  if (kind === 2) mid = dark.map((x, i) => (x + light[i]) / 2);
  mid = [Math.min(Math.max(mid[0], dark[0] + 0.12), light[0] - 0.1), mid[1], mid[2]];
  if (kind === 1) mid = tint(mid, vivid);
  tones.set(rank, (t = Float32Array.from([...dark, ...mid, ...tint(light, vivid)])));
  return t;
}
