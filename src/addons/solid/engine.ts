/**
 * Moteur géométrique de `sonic-solid` : manifold-3d (WebAssembly), version exacte servie par jsDelivr, chargé au
 * premier usage (environ 1 Mo) et partagé par tous les composants de la page.
 */
import type { ManifoldModule } from "./model";

export const MANIFOLD_VERSION = "4.0.0";
const BASE = `https://cdn.jsdelivr.net/npm/manifold-3d@${MANIFOLD_VERSION}/`;
export const MANIFOLD_MODULE = `${BASE}manifold.js`;

type Factory = (opts: { locateFile(path: string): string }) => Promise<ManifoldModule & { setup?: () => void }>;
export type ManifoldLoader = () => Promise<ManifoldModule>;

const cdnLoader: ManifoldLoader = async () => {
  const mod = (await import(/* @vite-ignore */ MANIFOLD_MODULE)) as { default: Factory };
  const wasm = await mod.default({ locateFile: (path) => `${BASE}${path}` });
  wasm.setup?.();
  return wasm;
};

let loader: ManifoldLoader = cdnLoader;
let shared: Promise<ManifoldModule> | null = null;

/** Module manifold de la page (chargé une fois). */
export function loadManifold(): Promise<ManifoldModule> {
  shared ??= loader().catch((e) => {
    shared = null;
    throw new Error(`chargement du moteur 3D impossible (réseau ou CSP) : ${String((e as Error)?.message ?? e)}`);
  });
  return shared;
}

/** Remplace le chargeur (tests : module local). */
export function setManifoldLoader(l: ManifoldLoader | null): void {
  loader = l ?? cdnLoader;
  shared = null;
}
