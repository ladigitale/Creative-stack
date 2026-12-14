/** Modes caméra V1 (défaut : Orbit). */
export const Sonic3dCameraMode = {
  Orbit: "orbit",
  Perspective: "perspective",
  Ortho: "ortho",
  /** Vue de carte : un doigt / clic gauche fait glisser sur le sol, pincement / molette zoome, pas de rotation. */
  Map: "map",
  /**
   * À hauteur d'yeux, dans la pièce d'un monde : glisser = regarder autour, tap sur le sol = y aller, molette /
   * flèches = avancer, reculer, tourner (voir eye.ts).
   */
  Eye: "yeux",
} as const;
export type Sonic3dCameraMode =
  (typeof Sonic3dCameraMode)[keyof typeof Sonic3dCameraMode];

/** Seuil de changement form→orbit (évite de combattre autoRotate). */
export const ORBIT_CHANGE_EPSILON = 1e-4;

export const DEFAULT_OUT_INTERVAL_MS = 80;
export const MIN_OUT_INTERVAL_MS = 16;
/** Throttle capture canvas → `frameUrl` / `snapshot` (plus lourd que la télémétrie). */
export const DEFAULT_SNAPSHOT_INTERVAL_MS = 250;
export const MIN_SNAPSHOT_INTERVAL_MS = 80;
/** MIME / qualité JPEG pour `canvas.toBlob` (frameUrl / snapshot). */
export const SNAPSHOT_JPEG_MIME = "image/jpeg";
export const SNAPSHOT_JPEG_QUALITY = 0.85;

export const DEFAULT_FOV = 45;
export const DEFAULT_EXPOSURE = 1;
export const DEFAULT_MIN_DISTANCE = 0.5;
export const DEFAULT_MAX_DISTANCE = 50;
/** GLB base64 : plafond par défaut (octets décodés) et plafond dur. */
export const DEFAULT_MAX_GLB_BYTES = 512 * 1024;
export const HARD_MAX_GLB_BYTES = 2 * 1024 * 1024;
/** Tap (vs drag d'orbite) : déplacement max en px et durée max en ms. */
export const TAP_MAX_MOVE_PX = 6;
export const TAP_MAX_MS = 400;
/** Polar Lit attrs (degrés). */
export const DEFAULT_MIN_POLAR_DEG = 8;
export const DEFAULT_MAX_POLAR_DEG = 172;
/** Polar runtime avant apply des attrs (= DEFAULT_MIN_POLAR_DEG). */
export const DEFAULT_MIN_POLAR_RAD =
  (DEFAULT_MIN_POLAR_DEG * Math.PI) / 180;

/**
 * Champs form → viewer (auto via `dataProvider` / ancêtre `formDataProvider`).
 */
export const FORM_CONTROL_KEYS = [
  "src",
  "asset",
  "glb",
  "nodes",
  "camera",
  "fov",
  "exposure",
  "autoRotate",
  "minDistance",
  "maxDistance",
  "minPolar",
  "maxPolar",
  "distance",
  "yaw",
  "pitch",
  "play",
  "damping",
  "lookAt",
  "splatFx",
] as const;

/**
 * Entrées « pures » : ne jamais les réécrire en out si form et out partagent le DP.
 * (`yaw` / `pitch` / `distance` restent publiables — télémétrie / two-way).
 */
export const FORM_INPUT_ONLY_KEYS = [
  "src",
  "asset",
  "glb",
  "nodes",
  "camera",
  "fov",
  "exposure",
  "autoRotate",
  "minDistance",
  "maxDistance",
  "minPolar",
  "maxPolar",
  "play",
  "damping",
  "lookAt",
  "splatFx",
] as const;

/**
 * Clés qui comptent comme consommateurs out (gate publication paresseuse).
 * yaw / pitch / distance exclus : un `sonic-input name="yaw"` ne doit pas
 * activer la pub télémétrie (sinon boucle form ↔ out).
 */
export const OUT_CONSUMER_KEYS = [
  "time",
  "frame",
  "ready",
  "loading",
  "status",
  "error",
  "hovering",
  "pointerX",
  "pointerY",
  "camX",
  "camY",
  "camZ",
  "targetX",
  "targetY",
  "targetZ",
  "zoom",
  "hitX",
  "hitY",
  "hitZ",
  "hitObjectId",
  /** Canvas → ObjectURL (SonicMediaRef) pour chaînage shader. */
  "frameUrl",
  "snapshot",
  /** Pont live → sonic-shader (`{ element }`), publié une fois au ready. */
  "frameSource",
  "moving",
] as const;

export type Sonic3dFormControlKey = (typeof FORM_CONTROL_KEYS)[number];
