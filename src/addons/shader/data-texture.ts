/**
 * Texture de données venue d'un DataProvider : `channelN` = `{ width, height, data | hex | nibbles, channels? }`.
 *
 * Évite de passer par une image (data-URI SVG/PNG) pour donner au shader une grille d'état (carte d'un jeu,
 * tableau de valeurs) : pas de décodage d'image, filtrage NEAREST, mise à jour sur place de la texture.
 *
 * - `data` : tableau de nombres 0…255, `channels` valeurs par texel (défaut 4 : R, G, B, A).
 * - `hex` : chaîne, 2 chiffres hexadécimaux par valeur (`"ff0080…"`).
 * - `nibbles` : chaîne, 1 chiffre hexadécimal par valeur, étiré sur 0…255 (`f` → 255, `1` → 17) :
 *   `floor(texel * 15.0 + 0.5)` relit la valeur 0…15 dans le shader.
 * Sans canal alpha fourni, alpha = 255. Valeurs manquantes : 0 ; en trop : ignorées.
 * La ligne 0 des données est en haut, comme pour une image : `texelFetch(iChannel0, ivec2(x, H - 1 - ligne), 0)`.
 */

export type DataTexture = { width: number; height: number; bytes: Uint8Array };

/** Côté maximal accepté (les documents sont écrits par un LLM : borne la mémoire allouée). */
export const DATA_TEXTURE_MAX_SIDE = 1024;

const HEX = /^[0-9a-fA-F]*$/;

function side(v: unknown): number {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  if (!Number.isInteger(n) || n < 1 || n > DATA_TEXTURE_MAX_SIDE) return 0;
  return n;
}

/** Objet de données reconnu ? (sans le décoder) */
export function isDataTextureValue(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const o = value as Record<string, unknown>;
  if (!side(o.width) || !side(o.height)) return false;
  return Array.isArray(o.data) || typeof o.hex === "string" || typeof o.nibbles === "string";
}

/** Décode la valeur DP en octets RGBA (ligne 0 en premier), ou null si ce n'est pas une texture de données. */
export function parseDataTexture(value: unknown): DataTexture | null {
  if (!isDataTextureValue(value)) return null;
  const o = value as Record<string, unknown>;
  const width = side(o.width);
  const height = side(o.height);
  const chRaw = Number(o.channels ?? 4);
  const channels = Number.isInteger(chRaw) && chRaw >= 1 && chRaw <= 4 ? chRaw : 4;
  const count = width * height * channels;
  const values = new Uint8Array(count);
  if (Array.isArray(o.data)) {
    const src = o.data;
    const n = Math.min(count, src.length);
    for (let i = 0; i < n; i++) {
      const v = Number(src[i]);
      values[i] = Number.isFinite(v) ? Math.max(0, Math.min(255, Math.round(v))) : 0;
    }
  } else if (typeof o.hex === "string") {
    const s = o.hex;
    if (!HEX.test(s)) return null;
    const n = Math.min(count, Math.floor(s.length / 2));
    for (let i = 0; i < n; i++) values[i] = parseInt(s.substr(i * 2, 2), 16);
  } else {
    const s = o.nibbles as string;
    if (!HEX.test(s)) return null;
    const n = Math.min(count, s.length);
    for (let i = 0; i < n; i++) values[i] = parseInt(s[i], 16) * 17;
  }
  const bytes = new Uint8Array(width * height * 4);
  for (let t = 0; t < width * height; t++) {
    for (let c = 0; c < 4; c++) {
      bytes[t * 4 + c] = c < channels ? values[t * channels + c] : c === 3 ? 255 : 0;
    }
  }
  return { width, height, bytes };
}

/** Même taille et mêmes octets ? */
export function sameDataTexture(a: DataTexture, b: DataTexture): boolean {
  if (a.width !== b.width || a.height !== b.height || a.bytes.length !== b.bytes.length) return false;
  for (let i = 0; i < a.bytes.length; i++) if (a.bytes[i] !== b.bytes[i]) return false;
  return true;
}

/** Préfixe des clés de canal qui désignent une texture de données (`dp-data:channel0`). */
export const DATA_CHANNEL_PREFIX = "dp-data:";

export function isDataChannelKey(v: unknown): boolean {
  return typeof v === "string" && v.startsWith(DATA_CHANNEL_PREFIX);
}
