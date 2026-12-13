/**
 * Binaire WebAssembly de Brush (généré par scripts/build-brush-wasm.sh, voir splat-train.md) :
 * adresses épinglées sur un commit de la branche de données `donnees/brush-wasm`, fichier gzip,
 * empreinte SHA-256 du WebAssembly décompressé vérifiée avant instanciation.
 */
const DATA_COMMIT = "3ca94d94f76848c984021f44f781beee7978c874";

export const BRUSH_WASM = {
  sha256: "892aece163dff1801c9836a94b3778f8784f3090e67425d1755b44207e8c58db",
  bytes: 24_703_365,
  downloadBytes: 8_011_168,
  urls: [
    `https://cdn.jsdelivr.net/gh/ladigitale/creative-stack@${DATA_COMMIT}/brush_js_bg.wasm.gz`,
    `https://raw.githubusercontent.com/ladigitale/creative-stack/${DATA_COMMIT}/brush_js_bg.wasm.gz`,
  ] as readonly string[],
} as const;
