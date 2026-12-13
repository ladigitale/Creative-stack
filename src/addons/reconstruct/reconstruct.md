# Photogrammétrie sur le serveur (SDUI)

Addon `@supersoniks/creative-stack/reconstruct` : `sonic-reconstruct` envoie le ZIP d'un jeu de photos au worker COLMAP de Tadaaa (calcul sur CPU, une tâche à la fois), suit la tâche et publie le résultat :

- `asset` : nuage de points coloré (PLY) à afficher dans `sonic-3d` ;
- `dataset` : jeu COLMAP (`images/` + `sparse/0/*.bin`) à donner à `sonic-splat-train` (Gaussian splats entraînés dans le navigateur) ou à télécharger.

```json
{ "tagName": "sonic-capture-set", "attributes": { "id": "jeu", "source": "camState.snapshot", "export-provider": "archive", "control": "jeuCtl" } },
{ "tagName": "sonic-reconstruct", "attributes": { "id": "reco", "source": "archive", "control": "recoCtl" } },
{ "tagName": "sonic-3d", "attributes": { "dataProvider": "recoState", "out-data-provider": "vue3d" } }
```

| Attribut | Rôle |
|---|---|
| `source` | DP du ZIP `{url, name}` (export de `sonic-capture-set`) |
| `control` | `{send: n, forget: n}` : une hausse de `send` envoie le ZIP courant ; `forget` oublie la tâche |
| `auto-send` | Envoie chaque nouveau ZIP sans attendre `send` |
| `poll` | Intervalle de suivi (ms, défaut 3000) |
| `out-data-provider` | État (défaut `<id>State`) |
| `artifact`, `api`, `link-token` | Imposés par le viewer Artefacts (jamais écrits par le document) |

## État

`{ status, step, label, progress, uploaded, position, images, placed, stats, error, id, expiresAt, asset, dataset, points }`

- `status` : `idle` → `uploading` → `queued` → `running` → `done` (ou `failed`, `expired`, `error`).
- `step` (pendant `running`) : `photos`, `points` (SIFT), `appariement`, `reconstruction` (`placed` photos placées), `export` ; `label` le dit en français.
- `stats` : `images`, `registered` (photos placées), `points`, `reprojectionError` (px), `trackLength`, `seconds`, `bytes`.

## Limites

8 à 200 photos, ZIP de 160 Mo au plus (envoyé en morceaux de 16 Mo), 4 envois par heure et par adresse, 5 tâches en attente au plus sur le serveur. Les photos sont réduites à 1600 px, sans métadonnées (EXIF, GPS), et tout est supprimé au bout de 24 h. Une tâche en cours est reprise au rechargement de la page (même navigateur).

## Bonnes photos

Tourner autour de l'objet en gardant la même distance, une photo tous les 10 à 15 degrés, sur deux hauteurs ; objet texturé, lumière égale, pas de reflets. Les photos floues repérées par `sonic-capture-set` sont écartées.
