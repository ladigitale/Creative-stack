# Addon `capture` — fabriquer un jeu de photos dans le navigateur (caméra ou vidéo)

`sonic-capture-set` garde les photos prises dans la page avec ce qui en fait un **jeu de données** : orientation du téléphone, position (si on la demande), netteté, étiquette ou autres champs saisis. Il guide le tour d'un objet et exporte une archive ZIP prête pour l'entraînement d'un modèle (Hugging Face) ou pour la photogrammétrie (COLMAP, nerfstudio, Gaussian splats). Rien n'est envoyé nulle part : l'archive se télécharge.

```json
{ "tagName": "sonic-camera", "attributes": { "id": "cam", "facing": "environment", "control": "camCtl", "snapshot-provider": "photo" } }
{ "tagName": "sonic-orientation", "attributes": { "out-data-provider": "orient" } }
{ "tagName": "sonic-capture-set", "attributes": { "source": "photo", "orientation-from": "orient", "meta-from": "saisie", "camera-control": "camCtl", "control": "jeuCtl", "out-data-provider": "jeu", "export-provider": "archive", "name": "vase-bleu" } }
{ "tagName": "sonic-media-download", "attributes": { "source": "archive", "auto": true } }
```

## Prendre des photos

- `source` : chemin d'un DataProvider qui reçoit des SonicMediaRef. Chaque **nouvelle** url ajoute une photo (la photo déjà présente au branchement est ignorée). Seules les images produites dans la page sont acceptées (`blob:` ou `data:image`, JPEG, PNG ou WebP) : `camState.snapshot` ou le `snapshot-provider` d'une `sonic-camera`, une image de `sonic-file-open`.
- La photo est **copiée** tout de suite : la caméra peut libérer ses anciennes prises (`max-snapshots`).
- `meta-from` : champs ajoutés à chaque photo, figés au moment de la prise (`{ "label": "chat", "objet": "vase" }` ; textes ≤ 200 caractères, nombres, booléens, 16 clés). `label-key` (défaut `label`) range l'export en sous-dossiers : c'est la classe d'un jeu de classification.
- `orientation-from` (état de `sonic-orientation`) : `heading` (cap, d'après alpha), `pitch` (beta : 90 = téléphone vertical), `roll` (gamma). `geo-from` (état de `sonic-geolocation`) ajoute latitude, longitude et précision : seulement si l'artefact en a besoin.

## Partir d'une vidéo

`sonic-video-frames` tire d'une vidéo les images qui font un bon jeu pour la photogrammétrie : on filme en tournant lentement autour de l'objet (ou en traversant la pièce) au lieu de prendre 100 photos.

```json
{ "tagName": "sonic-file-open", "attributes": { "accept": "video/*", "ref-provider": "film" } }
{ "tagName": "sonic-video-frames", "attributes": { "id": "decoupe", "source": "film", "auto": true, "count": "120", "frame-provider": "cadre" } }
{ "tagName": "sonic-capture-set", "attributes": { "source": "cadre", "control": "jeuCtl", "out-data-provider": "jeu", "export-provider": "archive", "name": "salon" } }
{ "tagName": "sonic-reconstruct", "attributes": { "id": "reco", "source": "archive", "control": "recoCtl" } }
{ "tagName": "sonic-splat-train", "attributes": { "id": "train", "source": "recoState.dataset", "auto": true, "flip": true } }
```

- `source` : SonicMediaRef de la vidéo (`blob:` : `sonic-file-open accept="video/*"`, ou le `take-provider` d'un `sonic-media-recorder` qui filme la caméra). MP4 H.264 et WebM se lisent partout ; la vidéo HEVC d'un iPhone selon l'appareil.
- Choix des images : `count` × `density` instants sont mesurés (netteté à 256 px, vignette 48 px), la plus nette de chaque tranche de temps est gardée ; une tranche toute floue (`min-sharpness`) est sautée, une image presque identique à la précédente (`min-change` : écart moyen sur la vignette, la caméra n'a pas bougé) est écartée. `start` / `end` (s) limitent la partie utile.
- Les images retenues sont extraites en JPEG (`max-width`, défaut 1600 : la taille que garde le worker COLMAP) et publiées **une à une** dans `frame-provider` : le `sonic-capture-set` branché dessus les copie, les nomme dans l'ordre du film (le worker apparie alors les images voisines, ce qui va vite) et fait l'archive.
- `control` : `{ "extract": n, "stop": n, "clear": n }` ; `auto` extrait dès qu'une vidéo arrive.
- État (`<id>State` ou `out-data-provider`) : `status` (`idle`, `loading`, `scanning`, `extracting`, `done`, `stopped`, `error`), `error`, `progress` (0..1), `video` (`name`, `duration`, `width`, `height`), `candidates`, `scanned`, `picked`, `blurry` (tranches floues sautées), `still` (images sans mouvement écartées), `extracted`, `frames` (`url`, `name`, `t`, `sharpness`), `last`.

Bien filmer : lentement (une pleine rotation en 30 à 60 s), lumière égale, sans zoom ni changement d'exposition ; 30 s à 2 min suffisent. `sonic-reconstruct` accepte 200 images au plus : garder `count` en dessous.

## Qualité

Chaque photo reçoit `sharpness` (variance du laplacien sur l'image réduite à 256 px : sous 40, elle est probablement floue) et `level` (luminosité moyenne 0..255). `blurry` vaut vrai sous `min-sharpness`. `reject-blurry` écarte ces photos à la prise (le message dans `error` invite à tenir le téléphone immobile) ; sinon elles sont gardées mais pas exportées, sauf `include-blurry`.

## Faire le tour d'un objet

`coverage` range les photos nettes par **secteur de cap** (`sectors`, défaut 24, soit 15°) et par **anneau d'inclinaison** : `hauteur` (regard horizontal), `plongee`, `haut` (au-dessus). Chaque anneau donne `filled` (photos par secteur), `count`, `ratio` ; `coverage.ratio` est la part des cases remplies, `here` le secteur où l'on se trouve et `next` le prochain secteur vide de l'anneau courant dans le sens du tour. De quoi afficher une jauge ou une couronne (`sonic-plot`, `sonic-matrix`) et dire « tournez encore ».

**Mode automatique** : `camera-control` (le DataProvider `control` de la `sonic-camera`), `auto-step` (degrés, défaut 15) et `auto` (ou `control.auto`) : une photo part chaque fois que le cap a tourné d'autant (au plus une toutes les 450 ms, jamais pendant l'analyse de la précédente). On marche autour de l'objet, le téléphone vise, les photos se prennent.

## Commandes

`control` : `{ "clear": n, "remove": { "n": n, "id": "…" }, "export": n, "auto": true }` (compteurs : la commande part quand `n` augmente).

## Export

L'archive `<nom>-<date>.zip` contient :

- `<nom>/images/[étiquette/]<nom>-0001.jpg` ;
- `<nom>/metadata.jsonl` : une ligne par photo, `file_name` puis les colonnes (`taken_at`, `width`, `height`, `heading`, `pitch`, `roll`, `latitude`, `longitude`, `gps_accuracy_m`, `sharpness`, `blurry`, champs saisis) : le format **imagefolder** de Hugging Face (`load_dataset("imagefolder", data_dir="<nom>")`) ;
- `<nom>/capture.json` : les mêmes informations en un document (`format: "sonic-capture/1"`) ;
- `<nom>/README.md` : comment charger le jeu, et comment reconstruire l'objet (`colmap automatic_reconstructor`, `ns-process-data images` puis `ns-train splatfacto`).

Elle est publiée en SonicMediaRef `{ url, name, mime }` dans `export-provider` : `sonic-media-download source="archive" auto` la télécharge. L'archive est « stockée » (sans compression : les photos sont déjà compressées).

## État

`out-data-provider` : `status` (`idle`, `busy` pendant l'analyse, `ready`, `exporting`, `error`), `error`, `count`, `bytes`, `sharp`, `blurry`, `frames` (`url` affichable dans une `sonic-list`, `id` pour `remove`), `last`, `coverage`, `pose` (`heading`, `pitch`, `ring`, `sector` courants), `auto`, `exports`, `export` (`name`, `bytes`, `files`), `limits`.

## Limites

300 photos et 400 Mo par défaut (`max-frames` jusqu'à 2 000, `max-bytes` jusqu'à 1 Go) : tout tient en mémoire, rien n'est gardé si la page se recharge — exporter avant. L'orientation du téléphone n'est qu'indicative (pas de position de la caméra) : c'est COLMAP qui calcule les poses à partir des photos. Les caps viennent de `alpha`, relatif sur certains appareils : la couverture compte les secteurs parcourus, pas le nord.
