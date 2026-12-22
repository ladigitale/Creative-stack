import { num } from "../../shared/media/control";
import type { ShaderErrorItem } from "./errors";
import {
  parseBufferFormat,
  type ShaderBufferFormat,
  type ShaderMouseMode,
  type ShaderPassId,
} from "./types";

/**
 * État publié par `sonic-shader` dans son DP de sortie (à côté de `time`, `frame`, `mouseX`…).
 * - `idle` : pas de programme (pas de source `image`, pas encore monté, hors écran avec
 *   `release-offscreen`, contexte WebGL perdu) ;
 * - `compiling` : compilation en cours ;
 * - `ready` : toutes les passes compilées, rendu actif ;
 * - `error` : compilation, édition de liens ou WebGL indisponible (`error`, `errors`).
 */
export type SonicShaderState = {
  status: "idle" | "compiling" | "ready" | "error";
  /** Premier message, lisible (`image, ligne 12 : 'foo' : undeclared identifier`), sinon `null`. */
  error: string | null;
  /** Détail : une entrée par erreur, passe et ligne de la source de l'utilisateur. */
  errors: ShaderErrorItem[];
  /** Passes compilées, dans l'ordre de rendu (vide hors `ready`). */
  passes: ShaderPassId[];
  /** Format réellement utilisé pour les buffers A–D (après repli éventuel). */
  activeBufferFormat: ShaderBufferFormat;
  /** Vrai si la boucle d'animation tourne (`play`, visibilité, survol, mouvement réduit). */
  playing: boolean;
  /** Dernier enregistrement (`control.save`) : PNG à brancher sur `sonic-media-download source="…last"`. */
  last?: { url: string; mime: string; width: number; height: number; size: number } | null;
  /** Dernière lecture de valeurs (`control.read`, zone `read-region`). */
  read?: ShaderReadValues | null;
};

/** Rectangle de texels d'une passe (origine en bas à gauche, repère de `gl_FragCoord`). */
export type ShaderReadZone = { pass: ShaderPassId; x: number; y: number; width: number; height: number };

/**
 * Valeurs lues, sans arrondi, une entrée par zone demandée : `values[(y * width + x) * 4 + canal]`, ligne 0 en bas.
 * Buffers flottants : float32 tel quel (`null` si non fini) ; sinon octets ramenés à 0…1.
 */
export type ShaderReadValues = {
  /** Numéro de lecture : change à chaque demande, même si les valeurs sont identiques. */
  seq: number;
  zones: (ShaderReadZone & { values: (number | null)[] })[];
};

/** Nombre maximal de texels d'une lecture (4 valeurs chacun). */
export const READ_MAX_TEXELS = 65536;

const READ_PASSES: Record<string, ShaderPassId> = {
  image: "image",
  "buffer-a": "bufferA",
  "buffer-b": "bufferB",
  "buffer-c": "bufferC",
  "buffer-d": "bufferD",
};

/** Nombre maximal de zones d'une lecture. */
export const READ_MAX_ZONES = 64;

/**
 * `read-region="buffer-a 0 0 8 32; buffer-a 9 0 8 32"` : zones « passe x y largeur hauteur » en texels, séparées
 * par `;`. `null` si une zone est invalide ou si l'ensemble est trop grand.
 */
export function parseReadRegion(raw: string): ShaderReadZone[] | null {
  const parts = raw.split(";").map((p) => p.trim()).filter(Boolean);
  if (!parts.length || parts.length > READ_MAX_ZONES) return null;
  const zones: ShaderReadZone[] = [];
  let texels = 0;
  for (const part of parts) {
    const [name, ...rest] = part.split(/[\s,]+/);
    const pass = READ_PASSES[name.toLowerCase()];
    const [x, y, width, height] = rest.map(Number);
    if (!pass || rest.length !== 4 || ![x, y, width, height].every(Number.isInteger)) return null;
    if (x < 0 || y < 0 || width < 1 || height < 1) return null;
    texels += width * height;
    zones.push({ pass, x, y, width, height });
  }
  return texels <= READ_MAX_TEXELS ? zones : null;
}

export const SHADER_STATE_KEYS = [
  "status",
  "error",
  "errors",
  "passes",
  "activeBufferFormat",
  "playing",
] as const;

export const SHADER_IDLE: SonicShaderState = {
  status: "idle",
  error: null,
  errors: [],
  passes: [],
  activeBufferFormat: "rgba8",
  playing: false,
};

/** Sources GLSL pilotables par `params` (recompilation). */
export const SOURCE_KEYS = ["image", "bufferA", "bufferB", "bufferC", "bufferD", "common"] as const;
export type ShaderSourceKey = (typeof SOURCE_KEYS)[number];

/** Taille maximale acceptée pour une source reçue par DataProvider (caractères). */
export const MAX_SOURCE_CHARS = 200_000;

/** Réglages en direct lus dans le DP `params` (prioritaires sur les attributs). */
export type ShaderLiveParams = Partial<Record<ShaderSourceKey, string>> & {
  play?: boolean;
  playOnHover?: boolean;
  mouse?: boolean;
  mouseMode?: ShaderMouseMode;
  mouseSpeed?: number;
  hoverSpeed?: number;
  dprMax?: number;
  /** Plafond d'images par seconde (0 : pas de plafond). */
  maxFps?: number;
  /** Zones lues par `control.read` (voir `parseReadRegion`). */
  readRegion?: string;
  bufferFormat?: ShaderBufferFormat;
  /** `uParam0…3` venus d'un second DP (par ex. le pointeur quand `dataProvider` suit le défilement). */
  param0?: number;
  param1?: number;
  param2?: number;
  param3?: number;
};

/** Booléen tolérant : `true/false`, `1/0`, `"true"/"false"`. Sinon `undefined`. */
export function flag(v: unknown): boolean | undefined {
  if (typeof v === "boolean") return v;
  if (typeof v === "number" && Number.isFinite(v)) return v !== 0;
  if (v === "true") return true;
  if (v === "false") return false;
  return undefined;
}

/**
 * Lit le DP `params` : `{ play, playOnHover, mouse, mouseMode, mouseSpeed, hoverSpeed, dprMax, param0…3,
 * image, bufferA…bufferD, common, bufferFormat }`. Les valeurs sont bornées ; les valeurs invalides
 * sont ignorées (l'attribut reste en vigueur) et listées dans `invalid`.
 */
export function readShaderParams(v: unknown): { live: ShaderLiveParams; invalid: string[] } {
  const p = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const live: ShaderLiveParams = {};
  const invalid: string[] = [];
  const has = (k: string) => p[k] !== undefined && p[k] !== null;

  for (const k of ["play", "playOnHover", "mouse"] as const) {
    if (!has(k)) continue;
    const b = flag(p[k]);
    if (b === undefined) invalid.push(k);
    else live[k] = b;
  }
  if (has("mouseMode")) {
    if (p.mouseMode === "direct" || p.mouseMode === "target") live.mouseMode = p.mouseMode;
    else invalid.push("mouseMode");
  }
  const ranges = { mouseSpeed: [0, 100], hoverSpeed: [0, 100], dprMax: [0.25, 4], maxFps: [0, 240] } as const;
  for (const k of Object.keys(ranges) as (keyof typeof ranges)[]) {
    if (!has(k)) continue;
    const n = num(p[k], ranges[k][0], ranges[k][1]);
    if (n === undefined) invalid.push(k);
    else live[k] = n;
  }
  for (const k of ["param0", "param1", "param2", "param3"] as const) {
    if (!has(k)) continue;
    const n = typeof p[k] === "number" ? (p[k] as number) : typeof p[k] === "string" && p[k] !== "" ? Number(p[k]) : NaN;
    if (Number.isFinite(n)) live[k] = n;
    else invalid.push(k);
  }
  if (has("readRegion")) {
    if (typeof p.readRegion === "string" && parseReadRegion(p.readRegion)) live.readRegion = p.readRegion;
    else invalid.push("readRegion");
  }
  if (has("bufferFormat")) {
    const raw = String(p.bufferFormat).trim().toLowerCase();
    const fmt = parseBufferFormat(raw);
    // parseBufferFormat replie tout inconnu sur rgba8 : n'accepter que les valeurs reconnues.
    if (fmt !== "rgba8" || raw === "rgba8" || raw === "") live.bufferFormat = fmt;
    else invalid.push("bufferFormat");
  }
  for (const k of SOURCE_KEYS) {
    if (!has(k)) continue;
    const s = p[k];
    if (typeof s !== "string" || s.length > MAX_SOURCE_CHARS) invalid.push(k);
    // `image` vide (champ de saisie pas encore rempli) : l'attribut reste en vigueur.
    // Une passe buffer / `common` vide, elle, retire la passe.
    else if (k === "image" && !s.trim()) continue;
    else live[k] = s;
  }
  return { live, invalid };
}
