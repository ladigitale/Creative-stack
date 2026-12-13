/**
 * Chargement de Brush (entraînement de Gaussian splats en WebGPU, Rust/Burn compilé en WebAssembly,
 * Apache-2.0, https://github.com/ArthurBrussee/brush). Le glue JS généré par wasm-bindgen est embarqué
 * (`vendor/brush_js.js`) ; le binaire, trop lourd pour le dépôt, est téléchargé depuis une adresse
 * épinglée et vérifié (SHA-256) avant d'être instancié.
 */
import { BRUSH_WASM } from "./build-info";

/** Sous-ensemble de l'API brush-js utilisé par sonic-splat-train. */
export interface BrushMessageLike {
  readonly kind: number;
  readonly iter?: number;
  readonly numSplats?: number;
  readonly elapsedMs?: number;
  readonly psnr?: number;
  readonly ssim?: number;
  readonly trainViews?: number;
  readonly evalViews?: number;
  readonly text?: string;
  free?(): void;
}

export interface BrushSplatsLike {
  readonly numSplats: number;
  exportPly(): Promise<Uint8Array>;
  free?(): void;
}

export interface TrainingLike {
  trainSteps(steps: number): Promise<BrushMessageLike[]>;
  currentSplats(): BrushSplatsLike | undefined | null;
  free?(): void;
}

export interface BrushAppLike {
  init(): Promise<void>;
  startTrainingFromUrl(url: string, config: (initial: Record<string, unknown>) => Promise<Record<string, unknown> | null>): TrainingLike;
}

export interface BrushModule {
  BrushApp: new () => BrushAppLike;
  /** Valeurs de l'énumération BrushMessageKind. */
  BrushMessageKind: Record<string, number | string>;
}

export type BrushLoader = (onProgress?: (loaded: number, total: number) => void) => Promise<BrushModule>;

async function sha256Hex(bytes: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function download(url: string, onProgress?: (loaded: number, total: number) => void): Promise<ArrayBuffer> {
  const res = await fetch(url, { mode: "cors", credentials: "omit" });
  if (!res.ok) throw new Error(`moteur Brush indisponible (${res.status})`);
  const total = Number(res.headers.get("Content-Length")) || BRUSH_WASM.downloadBytes || BRUSH_WASM.bytes;
  if (!res.body) return res.arrayBuffer();
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onProgress?.(loaded, total);
  }
  const out = new Uint8Array(loaded);
  let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.byteLength; }
  return out.buffer;
}

/** Décompresse un binaire servi en `.gz` (sans Content-Encoding : le navigateur ne le fait pas). */
async function gunzip(bytes: ArrayBuffer): Promise<ArrayBuffer> {
  if (typeof DecompressionStream === "undefined") throw new Error("navigateur trop ancien pour décompresser le moteur Brush");
  const view = new Uint8Array(bytes);
  // Déjà décompressé en route (serveur qui ajouterait Content-Encoding) : en-tête gzip absent.
  if (view[0] !== 0x1f || view[1] !== 0x8b) return bytes;
  const stream = new Blob([view]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).arrayBuffer();
}

let cached: Promise<BrushModule> | null = null;

/** Charge Brush une fois par page : glue embarqué + binaire épinglé, vérifié par empreinte. */
export const loadBrush: BrushLoader = (onProgress) => {
  if (!cached) {
    cached = (async () => {
      let bytes: ArrayBuffer | null = null;
      let lastError: unknown = null;
      for (const url of BRUSH_WASM.urls) {
        try {
          const raw = await download(url, onProgress);
          const b = /\.gz(?:$|\?)/.test(url) ? await gunzip(raw) : raw;
          if ((await sha256Hex(b)) !== BRUSH_WASM.sha256) throw new Error("empreinte du moteur Brush incorrecte");
          bytes = b;
          break;
        } catch (e) {
          lastError = e;
        }
      }
      if (!bytes) throw lastError instanceof Error ? lastError : new Error("moteur Brush indisponible");
      const glue = (await import("./vendor/brush_js.js")) as unknown as BrushModule & { default: (opts: { module_or_path: BufferSource }) => Promise<unknown> };
      await glue.default({ module_or_path: bytes });
      return glue;
    })();
    cached.catch(() => { cached = null; });
  }
  return cached;
};
