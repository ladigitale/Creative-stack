# Ventes immobilières 2019 en région Sud (extrait DVF)

`dvf-sud-2019-ventes.parquet` : une ligne par vente d'une maison ou d'un appartement en 2019 dans les Alpes-de-Haute-Provence, les Hautes-Alpes, les Alpes-Maritimes, les Bouches-du-Rhône, le Var et le Vaucluse. Il sert de jeu d'entraînement aux démos `sonic-sql` + `sonic-train` des artefacts.

Source : [Demandes de valeurs foncières géolocalisées](https://www.data.gouv.fr/fr/datasets/demandes-de-valeurs-foncieres-geolocalisees/) (Etalab, DGFiP), fichier `dvf-geoloc-2019-regionsud.parquet`, **Licence Ouverte 2.0**.

## Colonnes

| Colonne | Contenu |
|---|---|
| `id` | identifiant de la mutation DVF |
| `date` | date de la vente |
| `departement`, `commune` | nom du département et de la commune |
| `type` | `Maison` ou `Appartement` |
| `surface` | surface réelle bâtie (m²) |
| `pieces` | nombre de pièces principales |
| `terrain` | surface de terrain cumulée (m², plafonnée à 20 000) |
| `dependances` | nombre de dépendances vendues avec (garage, cave…) |
| `lat`, `lon` | position arrondie à 3 décimales (une centaine de mètres) |
| `prix`, `prix_k` | valeur foncière en euros et en milliers d'euros |
| `reserve_jeu` | 1 vente sur 20, tirée par hachage de l'identifiant : à ne pas utiliser pour l'entraînement |

## Sélection

Mutations de nature « Vente » qui portent sur exactement un logement (maison ou appartement) et aucun local commercial, de 15 à 300 m² et 1 à 10 pièces, entre 20 000 € et 3 M€, entre 500 et 20 000 €/m², géolocalisées. Les adresses ne sont pas reprises : la position arrondie suffit à situer le quartier. Comme le rappellent les conditions de réutilisation de DVF, ces données ne doivent pas servir à réidentifier des personnes.

## Reconstruire

```bash
pip install duckdb
python scripts/build_dvf_sud.py dvf-geoloc-2019-regionsud.parquet dvf-sud-2019-ventes.parquet
```
