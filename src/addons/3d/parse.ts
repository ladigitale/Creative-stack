import { Sonic3dCameraMode } from "./constants";
import type { Sonic3dAsset, Sonic3dAssetKind } from "./types";
import { toMediaUrl } from "../../shared/mediaRef";
import { splats } from "./splats";

const ASSET_KINDS: readonly Sonic3dAssetKind[] = [
  "gltf",
  "glb",
  "obj",
  "ply",
  "splat",
  "url",
];

function guessKind(url: string): Sonic3dAssetKind {
  const path = url.split("?")[0].toLowerCase();
  if (path.endsWith(".glb")) return "glb";
  if (path.endsWith(".gltf")) return "gltf";
  if (path.endsWith(".obj")) return "obj";
  // un PLY est lu comme des Gaussian splats (les maillages PLY ne sont pas pris en charge)
  if (splats.formatOf(path)) return "splat";
  return "url";
}

/** Parse `camera` attr → mode connu ou Orbit. */
function parseCameraMode(
  value: string | null | undefined,
): Sonic3dCameraMode {
  const s = (value ?? "").trim().toLowerCase();
  if (
    s === Sonic3dCameraMode.Perspective ||
    s === Sonic3dCameraMode.Ortho ||
    s === Sonic3dCameraMode.Orbit ||
    s === Sonic3dCameraMode.Map ||
    s === Sonic3dCameraMode.Eye
  ) {
    return s;
  }
  if (s === "eye" || s === "eyes" || s === "first-person") return Sonic3dCameraMode.Eye;
  return Sonic3dCameraMode.Orbit;
}

const GLB_DATA_URI = /^data:model\/gltf-binary(?:;[^,]*)?;base64,/i;

/** `data:model/gltf-binary;base64,XXX` → `XXX` ; sinon chaîne vide. */
function parseGlbDataUri(value: string): string {
  const m = GLB_DATA_URI.exec(value);
  return m ? value.slice(m[0].length).trim() : "";
}

/** Accepte base64 brut ou data URI ; retire espaces / retours ligne. */
function normalizeGlb(value: string): string {
  const v = value.trim();
  return (parseGlbDataUri(v) || v).replace(/\s+/g, "");
}

/** Normalise une valeur DP / attr en `Sonic3dAsset | null`. */
function parseAsset(value: unknown): Sonic3dAsset | null {
  if (value == null || value === "") return null;
  if (typeof value === "string") {
    const url = value.trim();
    const embedded = parseGlbDataUri(url);
    if (embedded) return { kind: "glb", glb: embedded };
    return url ? { kind: guessKind(url), url } : null;
  }
  if (typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const fromMedia = toMediaUrl(record);
  const urlFromField =
    typeof record.url === "string" ? record.url.trim() : "";
  const url = urlFromField || fromMedia || "";
  const blob = record.blob instanceof Blob ? record.blob : undefined;
  const glb =
    typeof record.glb === "string" ? normalizeGlb(record.glb) : "";
  if (!url && !blob && !glb) return null;
  const kindRaw =
    typeof record.kind === "string" ? record.kind.trim().toLowerCase() : "";
  // nom du fichier d'origine (`sonic-file-open`) : une URL blob: n'a pas d'extension
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const formatRaw = typeof record.format === "string" ? record.format.trim().toLowerCase() : "";
  const format = splats.formatOf(`.${formatRaw}`) ?? (name ? splats.formatOf(name) : null);
  let kind: Sonic3dAssetKind;
  if (ASSET_KINDS.includes(kindRaw as Sonic3dAssetKind)) {
    kind = kindRaw as Sonic3dAssetKind;
  } else if (format) {
    kind = "splat";
  } else if (url) {
    kind = guessKind(url);
  } else {
    kind = "url";
  }
  const asset: Sonic3dAsset = { kind };
  if (format) asset.format = format;
  if (record.flip === true) asset.flip = true;
  if (glb) {
    asset.kind = "glb";
    asset.glb = glb;
  }
  if (url) asset.url = url;
  if (blob) asset.blob = blob;
  if (record.morphTargets && typeof record.morphTargets === "object") {
    asset.morphTargets = record.morphTargets as Record<string, number>;
  }
  return asset;
}

function toNum(v: unknown, fallback: number): number {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

/**
 * Flag form type checkbox unique : uniquement les valeurs explicitement vraies.
 * `null` / absent / `"false"` → false (pas de fallback « garder l’ancien »).
 */
function isFormFlagOn(v: unknown): boolean {
  return v === true || v === 1 || v === "1" || v === "true" || v === "on";
}

/** Parse / coerce helpers for sonic-3d attrs & form DP. */
export const parse = {
  cameraMode: parseCameraMode,
  asset: parseAsset,
  glb: normalizeGlb,
  guessKind,
  toNum,
  isFormFlagOn,
} as const;
