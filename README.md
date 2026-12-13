# Moteur Brush compilé en WebAssembly

`brush_js_bg.wasm.gz` : le moteur d'entraînement de splats gaussiens [Brush](https://github.com/ArthurBrussee/brush) (Arthur Brussee et contributeurs), compilé pour le navigateur (WebGPU). L'addon `splat-train` de la creative-stack (composant `sonic-splat-train`) le télécharge à la demande, le décompresse et vérifie son empreinte avant de l'instancier.

Licence : **Apache-2.0** (voir `LICENSE-brush`). Ce binaire est une œuvre modifiée : voir le correctif ci-dessous.

| | |
|---|---|
| Source | `ArthurBrussee/brush`, commit `d43bd1e6b232c4d85112bdf7ad1c317b3973915e` |
| Correctif | `scripts/brush/brush-js.patch` |
| WebAssembly décompressé | 24 703 365 octets, SHA-256 `892aece163dff1801c9836a94b3778f8784f3090e67425d1755b44207e8c58db` |
| Fichier gzip | 8 011 168 octets |

## Modifications

- `apps/brush-js` : `startTrainingFromUrl(url, config)` lance l'entraînement depuis une archive ZIP (format COLMAP) donnée par URL `https:` ou `blob:` ; `BrushSplats.exportPly()` renvoie les splats au format PLY.
- `crates/brush-vfs` : les URL `blob:` sont acceptées telles quelles.
- `crates/brush-process` : remplacement de `Option::map_or_default`, encore instable sur Rust 1.97.

## Reconstruire

Depuis la branche principale de la creative-stack, avec Rust stable (cible `wasm32-unknown-unknown`), wasm-pack 0.13 et Node (pour binaryen 132) :

```bash
scripts/build-brush-wasm.sh
gzip -9 -k dist-brush/brush_js_bg.wasm
```

Le script compile avec le profil compact (LTO complet, une unité de code, `opt-level=s`, `panic=abort`) puis optimise avec `wasm-opt -Oz`. Le code JavaScript d'amorçage correspondant est dans `src/addons/splat-train/vendor/` de la branche principale.
