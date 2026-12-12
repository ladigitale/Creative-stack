import { num } from "../../shared/media/control";
import { parse } from "./parse";
import { playback } from "./playback";
import { reload } from "./reload";
import type { FormBindHost } from "./form-params";

/** Applique les scalaires / flags form → propriétés host. */
function applyScalars(host: FormBindHost, data: Record<string, unknown>) {
  if ("fov" in data) host.fov = parse.toNum(data.fov, host.fov);
  if ("exposure" in data) {
    host.exposure = parse.toNum(data.exposure, host.exposure);
  }
  if ("minDistance" in data) {
    host.minDistance = parse.toNum(data.minDistance, host.minDistance);
  }
  if ("maxDistance" in data) {
    host.maxDistance = parse.toNum(data.maxDistance, host.maxDistance);
  }
  if ("minPolar" in data) {
    host.minPolar = parse.toNum(data.minPolar, host.minPolar);
  }
  if ("maxPolar" in data) {
    host.maxPolar = parse.toNum(data.maxPolar, host.maxPolar);
  }
  if ("autoRotate" in data) {
    host.autoRotate = parse.isFormFlagOn(data.autoRotate);
  }
  if ("camera" in data && typeof data.camera === "string") {
    host.camera = parse.cameraMode(data.camera);
  }
  // `updated()` relaie play → boucle RAF, damping → OrbitControls
  if ("play" in data && data.play !== undefined && data.play !== null) {
    host.play = parse.isFormFlagOn(data.play);
  }
  if ("damping" in data) host.damping = num(data.damping, 0, 1) ?? host.damping;
}

function sameAsset(a: FormBindHost["asset"], b: NonNullable<FormBindHost["asset"]>): boolean {
  if (!a) return false;
  return (
    a.kind === b.kind &&
    (a.url ?? "") === (b.url ?? "") &&
    (a.glb ?? "") === (b.glb ?? "") &&
    a.blob === b.blob &&
    JSON.stringify(a.morphTargets ?? null) === JSON.stringify(b.morphTargets ?? null)
  );
}

/** Asset / src → host ; retourne true si reload requis. */
function applyAsset(
  host: FormBindHost,
  data: Record<string, unknown>,
): boolean {
  let reload = false;
  if ("asset" in data) {
    const a = parse.asset(data.asset);
    // Un DP republié avec le même asset (état d'un autre composant) ne recharge pas la scène.
    if (a && !sameAsset(host.asset, a)) {
      host.asset = a;
      reload = true;
    }
  }
  if ("glb" in data && typeof data.glb === "string") {
    const glb = parse.glb(data.glb);
    if (host.glb !== glb) {
      host.glb = glb;
      reload = true;
    }
  }
  if (
    "src" in data &&
    typeof data.src === "string" &&
    !("asset" in data) &&
    !("glb" in data)
  ) {
    if (host.src !== data.src) {
      host.src = data.src;
      reload = true;
    }
  }
  return reload;
}

/**
 * Clé DP `nodes` → surcharges de nœuds. Idempotent (comparaison par valeur) ;
 * ignoré tant que la scène n'est pas prête (réappliqué après chaque load).
 */
function applyNodes(host: FormBindHost, data: Record<string, unknown>) {
  if (!("nodes" in data) || !host.runtime?.ready) return;
  const spec = data.nodes;
  if (!spec || typeof spec !== "object") return;
  let json: string;
  try {
    json = JSON.stringify(spec);
  } catch {
    return;
  }
  if (json === host.lastNodesJson) return;
  host.lastNodesJson = json;
  const animate = host.raf !== 0;
  if (host.runtime.applyNodes(spec as never, animate)) host.runtime.render();
}

function orbitLimitsTouched(data: Record<string, unknown>): boolean {
  return (
    "minDistance" in data ||
    "maxDistance" in data ||
    "minPolar" in data ||
    "maxPolar" in data ||
    "camera" in data
  );
}

/** Pousse les champs déjà appliqués vers le runtime live. */
function pushToRuntime(host: FormBindHost, data: Record<string, unknown>) {
  if (!host.runtime) return;
  if ("exposure" in data) host.runtime.setExposure(host.exposure);
  if ("fov" in data) host.runtime.setFov(host.fov);
  if ("camera" in data) {
    host.runtime.applyCameraMode(parse.cameraMode(host.camera));
  }
  if (orbitLimitsTouched(data)) reload.applyOrbitLimits(host as never);
  if ("autoRotate" in data) playback.syncAutoRotate(host as never);
  if ("lookAt" in data) applyLookAt(host, data.lookAt);
}

/** `lookAt: [x, y, z]` : la caméra glisse vers ce point quand il change (le glisser de l'utilisateur reste sinon). */
function applyLookAt(host: FormBindHost, v: unknown) {
  if (!Array.isArray(v) || v.length < 3 || !v.slice(0, 3).every((n) => typeof n === "number" && Number.isFinite(n))) return;
  const h = host as FormBindHost & { lastLookAt?: string; raf?: number };
  const sig = v.slice(0, 3).join(",");
  if (h.lastLookAt === sig) return;
  const first = h.lastLookAt === undefined;
  h.lastLookAt = sig;
  h.runtime?.setLookAt(v[0] as number, v[1] as number, v[2] as number, first || !h.raf);
}

export const formFields = {
  applyScalars,
  applyAsset,
  applyNodes,
  pushToRuntime,
} as const;
