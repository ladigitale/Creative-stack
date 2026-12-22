# Gaussian splats entraînés dans le navigateur (SDUI)

Addon `@supersoniks/creative-stack/splat-train` : `sonic-splat-train` entraîne une scène en Gaussian splats sur la carte graphique de l'appareil, avec [Brush](https://github.com/ArthurBrussee/brush) (Rust / Burn compilé en WebAssembly, WebGPU, Apache-2.0). Rien n'est envoyé : les photos et le calcul restent dans le navigateur.

Entrée : un jeu COLMAP en ZIP (`images/` + `sparse/0/*.bin`), typiquement le `dataset` de `sonic-reconstruct`, ou un `.ply` de splats à affiner. Sortie : des aperçus `.ply` réguliers pour `sonic-3d` et le fichier final.

```json
{ "tagName": "sonic-reconstruct", "attributes": { "id": "reco", "source": "archive", "control": "recoCtl" } },
{ "tagName": "sonic-splat-train", "attributes": { "id": "train", "source": "recoState.dataset", "control": "trainCtl", "iterations": "3000", "flip": "" } },
{ "tagName": "sonic-3d", "attributes": { "dataProvider": "trainState", "out-data-provider": "vueSplats" } },
{ "tagName": "sonic-media-download", "attributes": { "source": "trainState.ply" } }
```

| Attribut | Rôle |
|---|---|
| `source` | DP d'une URL `https://` ou `blob:` (ou `{url}`) : ZIP COLMAP ou `.ply` |
| `control` | `{start: n, stop: n, export: n, pause: bool}` (compteurs ; `pause` booléen) |
| `auto` | Démarre dès qu'une source arrive |
| `iterations` | Itérations (défaut 3000 ; 100 à 30000) |
| `max-resolution` | Côté maximal des photos à l'entraînement (défaut 640) |
| `sh-degree` | Harmoniques sphériques 0 à 3 (défaut 1) |
| `max-splats` | Plafond de splats (défaut 300 000) |
| `preview-every` | Itérations entre deux aperçus (défaut 500 ; 0 : à la fin) |
| `flip` | Retourne la scène dans `sonic-3d` (jeux COLMAP : axe Y vers le bas) |
| `name` | Préfixe du fichier `.ply` |
| `out-data-provider` | État (défaut `<id>State`) |

## État

`{ status, phase, error, engine, iter, total, progress, splats, psnr, ssim, views, elapsedMs, stepsPerSecond, previews, asset, ply, bytes }`

- `status` : `idle`, `unsupported` (pas de WebGPU, ou carte graphique trop limitée ; la raison est dans `error`), `loading` (`phase` : `moteur` puis `donnees`), `training`, `paused`, `done`, `stopped`, `error`.
- `engine` : téléchargement du moteur (0..1), une fois par page.
- `asset` : `{kind: "splat", format: "ply", url, name}` à donner à `sonic-3d` ; `ply` : `{url, name, mime}` pour `sonic-media-download`.

## Navigateurs

WebGPU : Chrome et Edge récents sur ordinateur, Chrome Android récent. Ailleurs `status` vaut `unsupported` : prévoir un message (`sonic-if`, ou un `sonic-notify` sur `error`). Avant de télécharger le moteur, le composant vérifie que l'adaptateur WebGPU offre au moins 12 tampons de stockage par étage de calcul (`maxStorageBuffersPerShaderStage`, ce que demande Brush) : WebGPU logiciel et certains GPU mobiles n'en ont que 8 ou 10. Comptez quelques minutes pour 3 000 itérations sur un ordinateur portable ; la mémoire graphique limite le nombre de splats.

## Moteur

Le glue JS de wasm-bindgen est versionné (`vendor/brush_js.js`) ; le binaire WebAssembly est publié sur la branche de données `donnees/brush-wasm` et téléchargé à la demande depuis une adresse épinglée sur un commit, compressé en gzip (8 Mo, 25 Mo une fois décompressé), puis vérifié (SHA-256, `build-info.ts`) avant d'être instancié. Pour le reconstruire : `scripts/build-brush-wasm.sh` (Brush épinglé + `scripts/brush/brush-js.patch`).
