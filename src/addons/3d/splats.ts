/**
 * Gaussian splats dans `sonic-3d` : Spark (MIT, World Labs), chargé au premier splat (morceau séparé du bundle,
 * même instance three que la scène). Un `SparkRenderer` par scène trie et dessine tous les `SplatMesh`.
 * Formats : PLY (3DGS), SPZ, SPLAT, KSPLAT, SOG (PlayCanvas).
 */
import type * as THREE from "three";
import type { Sonic3dSplatFormat } from "./types";
import type { DynoModule } from "./splat-fx";

type SparkModule = Pick<typeof import("@sparkjsdev/spark"), "SparkRenderer" | "SplatMesh"> &
  Partial<Pick<typeof import("@sparkjsdev/spark"), "dyno">>;
export type SparkLoader = () => Promise<SparkModule>;

const defaultLoader: SparkLoader = () => import("@sparkjsdev/spark");
let loader: SparkLoader = defaultLoader;
let shared: Promise<SparkModule> | null = null;
/** Module chargé (pour les effets, qui le lisent à chaque image). */
let loaded: SparkModule | null = null;

/** Module Spark de la page (chargé une fois). */
function loadSpark(): Promise<SparkModule> {
  shared ??= loader().then(
    (m) => (loaded = m),
    (e) => {
      shared = null;
      throw new Error(`chargement du moteur de splats impossible : ${String((e as Error)?.message ?? e)}`);
    },
  );
  return shared;
}

/** Remplace le chargeur (tests : faux module). */
function setLoader(l: SparkLoader | null): void {
  loader = l ?? defaultLoader;
  shared = null;
  loaded = null;
}

export const SPLAT_FORMATS: readonly Sonic3dSplatFormat[] = ["ply", "spz", "splat", "ksplat", "sog"];

/** Format de splat d'après l'extension d'un chemin ou d'un nom de fichier ; `null` sinon. */
function formatOf(path: string): Sonic3dSplatFormat | null {
  const ext = /\.([a-z0-9]+)$/i.exec(path.split(/[?#]/)[0])?.[1]?.toLowerCase() ?? "";
  return (SPLAT_FORMATS as readonly string[]).includes(ext) ? (ext as Sonic3dSplatFormat) : null;
}

/** Nom du type de fichier côté Spark (le SOG de PlayCanvas est une archive zip). */
function sparkFileType(f: Sonic3dSplatFormat): string {
  return f === "sog" ? "pcsogszip" : f;
}

export type SplatCtx = {
  scene?: THREE.Scene;
  renderer?: THREE.WebGLRenderer;
  render?: () => void;
  /** `SparkRenderer` de la scène, créé au premier splat. */
  sparkRenderer?: THREE.Object3D | null;
};

/** Plafond de splats d'un fichier (protège la mémoire graphique). */
export const MAX_SPLATS = 4_000_000;

/**
 * Crée le `SplatMesh` d'une URL (http(s) ou blob:) et attend son décodage. `flip` retourne la scène (convention
 * OpenCV des PLY issus de l'entraînement 3DGS, tête en bas dans three).
 */
async function create(ctx: SplatCtx, url: string, opts: { format?: Sonic3dSplatFormat | null; flip?: boolean }): Promise<THREE.Object3D> {
  if (!ctx.scene || !ctx.renderer) throw new Error("splats : scène 3D indisponible");
  const spark = await loadSpark();
  if (!ctx.sparkRenderer) {
    let queued = false;
    const sr = new spark.SparkRenderer({
      renderer: ctx.renderer,
      // le tri des splats finit hors de la boucle : un rendu de plus, même en pause
      onDirty: () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          ctx.render?.();
        });
      },
    });
    ctx.scene.add(sr);
    ctx.sparkRenderer = sr;
  }
  const format = opts.format ?? formatOf(url);
  const mesh = new spark.SplatMesh({
    url,
    ...(format ? { fileType: sparkFileType(format) as never } : {}),
    maxSplats: MAX_SPLATS,
  });
  if (opts.flip) mesh.quaternion.set(1, 0, 0, 0);
  mesh.userData.splat = true;
  try {
    await mesh.initialized;
  } catch (e) {
    mesh.dispose?.();
    throw new Error(`splats illisibles (${format ?? "format inconnu"}) : ${String((e as Error)?.message ?? e)}`);
  }
  return mesh;
}

/** Boîte englobante (repère monde) des splats d'un objet, ou `null` si ce n'en est pas. */
function boundingBox(obj: THREE.Object3D): THREE.Box3 | null {
  const m = obj as THREE.Object3D & { getBoundingBox?: (centersOnly?: boolean) => THREE.Box3 };
  if (!m.userData?.splat || typeof m.getBoundingBox !== "function") return null;
  m.updateWorldMatrix(true, false);
  return m.getBoundingBox(true).clone().applyMatrix4(m.matrixWorld);
}

/** Libère un `SplatMesh` (textures, workers). */
function dispose(obj: THREE.Object3D): void {
  if (obj.userData?.splat) (obj as THREE.Object3D & { dispose?: () => void }).dispose?.();
}

/** Retire le `SparkRenderer` de la scène (fin du composant). */
function disposeRenderer(ctx: SplatCtx): void {
  const sr = ctx.sparkRenderer as (THREE.Object3D & { dispose?: () => void }) | null | undefined;
  if (!sr) return;
  sr.removeFromParent();
  sr.dispose?.();
  ctx.sparkRenderer = null;
}

/** Graphe de shaders de Spark (`dyno`) une fois le moteur chargé ; `null` avant (ou avec un faux moteur sans `dyno`). */
function dynoModule(): DynoModule | null {
  return (loaded?.dyno as unknown as DynoModule | undefined) ?? null;
}

export const splats = { create, formatOf, boundingBox, dispose, disposeRenderer, loadSpark, setLoader, dynoModule } as const;
