#!/usr/bin/env bash
# Construit le moteur Brush (brush-js, WebAssembly) utilisé par sonic-splat-train.
#
# Brush : https://github.com/ArthurBrussee/brush (Apache-2.0), épinglé sur BRUSH_COMMIT, avec
# scripts/brush/brush-js.patch : startTrainingFromUrl (jeu COLMAP en ZIP depuis une URL https ou blob:),
# BrushSplats.exportPly (splats en .ply) et une ligne rendue compilable en Rust stable.
#
# Prérequis : rustup (cible wasm32-unknown-unknown), wasm-pack 0.13.
# Sortie : src/addons/splat-train/vendor/brush_js.js (glue, versionné) et dist-brush/brush_js_bg.wasm
# (binaire, publié sur la branche de données donnees/brush-wasm, jamais dans main). Le script affiche
# l'empreinte et la taille à reporter dans src/addons/splat-train/build-info.ts.
set -euo pipefail

BRUSH_COMMIT=d43bd1e6b232c4d85112bdf7ad1c317b3973915e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORK="${BRUSH_WORK:-$ROOT/.brush-build}"
OUT="$ROOT/dist-brush"

rustup target add wasm32-unknown-unknown >/dev/null
if [[ ! -d "$WORK/.git" ]]; then
  git clone --filter=blob:none https://github.com/ArthurBrussee/brush.git "$WORK"
fi
git -C "$WORK" fetch --quiet origin "$BRUSH_COMMIT" || true
git -C "$WORK" checkout --quiet --force "$BRUSH_COMMIT"
git -C "$WORK" apply "$ROOT/scripts/brush/brush-js.patch"

# Profil compact (LTO complet, optimisation taille) ; wasm-opt récent (binaryen >= 120) appliqué ensuite :
# celui que télécharge wasm-pack 0.13 (version 117) ou celui d'Ubuntu (108) abîme la table externref.
(cd "$WORK/apps/brush-js" && CARGO_PROFILE_RELEASE_LTO=fat CARGO_PROFILE_RELEASE_CODEGEN_UNITS=1 \
  CARGO_PROFILE_RELEASE_OPT_LEVEL=s CARGO_PROFILE_RELEASE_PANIC=abort \
  wasm-pack build . --release --no-opt --target web --out-dir "$OUT")
npx --yes -p binaryen@132 wasm-opt "$OUT/brush_js_bg.wasm" -Oz --strip-debug --strip-producers \
  --enable-bulk-memory --enable-nontrapping-float-to-int --enable-sign-ext --enable-mutable-globals \
  --enable-reference-types --enable-multivalue -o "$OUT/brush_js_bg.opt.wasm"
mv "$OUT/brush_js_bg.opt.wasm" "$OUT/brush_js_bg.wasm"

# Le binaire est toujours fourni par loadBrush (octets vérifiés) : pas de chargement implicite à côté du glue.
sed "s#        module_or_path = new URL('brush_js_bg.wasm', import.meta.url);#        throw new Error('brush-js : binaire WebAssembly à fournir (module_or_path)');#" \
  "$OUT/brush_js.js" > "$ROOT/src/addons/splat-train/vendor/brush_js.js"
cp "$OUT/brush_js.d.ts" "$ROOT/src/addons/splat-train/vendor/brush_js.d.ts"
echo "sha256: $(sha256sum "$OUT/brush_js_bg.wasm" | cut -d' ' -f1)"
echo "bytes:  $(stat -c %s "$OUT/brush_js_bg.wasm")"
