# Index des scans 3D d'Objaverse

Branche de données (sans code de l'application) : `objaverse-scans.parquet` recense les **77 879 modèles 3D issus de
photogrammétrie, de scans 3D ou de LiDAR** parmi les 798 759 objets d'[Objaverse 1.0](https://huggingface.co/datasets/allenai/objaverse).
Il est lu tel quel par `sonic-sql` (DuckDB-wasm) depuis `raw.githubusercontent.com` (CORS ouvert, 9,8 Mo).

## Colonnes

| colonne | contenu |
| --- | --- |
| `uid` | identifiant Objaverse / Sketchfab |
| `nom`, `auteur` | titre du modèle et nom affiché de son auteur |
| `licence` | CC BY, CC BY-SA, CC BY-NC, CC BY-NC-SA ou CC0 : **la licence propre à chaque modèle** |
| `categorie` | première catégorie Sketchfab, en français (« Autre » si aucune) |
| `tags` | étiquettes Sketchfab, séparées par des espaces (tronquées à 400 caractères) |
| `faces`, `textures`, `taille_mo` | complexité et poids du GLB |
| `annee`, `vues`, `likes` | année de publication et popularité au moment de la collecte d'Objaverse |
| `vignette` | chemin d'une vignette sous `https://media.sketchfab.com/` |
| `glb` | chemin du GLB sous `https://huggingface.co/datasets/allenai/objaverse/resolve/main/` |

## Sélection

Un objet est retenu si une de ses étiquettes ou son nom évoque la capture du réel (photogrammetry, photoscan, 3dscan,
scanned, reality capture, Metashape, Agisoft, Polycam, LiDAR, KIRI Engine, Meshroom, Artec, Scaniverse…), s'il n'est
pas marqué « réservé aux adultes », et s'il a un GLB et une vignette. La sélection par mots-clés laisse passer
quelques faux positifs.

## Licences

Les métadonnées d'Objaverse sont publiées sous ODC-BY 1.0 par l'Allen Institute for AI. Chaque modèle garde la
licence choisie par son auteur sur Sketchfab : citer l'auteur, et ne pas faire d'usage commercial des modèles NC.

## Reconstruire

```bash
python3 scripts/build_objaverse_scans.py <dossier contenant les 000-*.json.gz de metadata/ et object-paths.json.gz> objaverse-scans.parquet
```

(dépendance : `duckdb` ; les 160 lots de métadonnées et `object-paths.json.gz` se téléchargent depuis le dépôt Hugging Face d'Objaverse).
