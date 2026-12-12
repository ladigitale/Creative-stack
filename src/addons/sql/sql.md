# Addon `sql` — requêtes SQL dans le navigateur

`sonic-sql` est une petite base de données locale (DuckDB en WebAssembly, dans un worker) : on lui déclare des tables, on écrit une requête, le résultat arrive en lignes JSON dans un DataProvider, prêt pour `sonic-list`, `sonic-plot`, `sonic-map` ou un réducteur. Rien n'est envoyé : la requête tourne sur l'appareil.

```json
{ "tagName": "sonic-sql", "attributes": {
  "tables": "{\"ventes\": \"ventes\"}",
  "query": "SELECT region, sum(montant) AS total, count(*) AS n FROM ventes WHERE annee = $annee GROUP BY region ORDER BY total DESC",
  "params": "filtres",
  "out-data-provider": "parRegion"
} }
{ "tagName": "sonic-plot", "attributes": { "data-provider": "parRegion", "type": "bar", "x": "region", "y": "total" } }
```

Ici `ventes` est un DataProvider qui tient un tableau de lignes, et `filtres` un DataProvider `{ "annee": 2024 }` (des boutons radio Concorde peuvent l’écrire) : changer l'année relance la requête.

| Attribut | Rôle |
|---|---|
| `tables` | JSON `{"nom": source}`. Source : chemin d'un DataProvider, `{"url": "https://…", "format": "parquet"}` ou `{"rows": [...]}` (16 tables au plus, noms en lettres, chiffres et `_`) |
| `query` | Une requête de lecture → `rows`, `columns`, `count`, `truncated` |
| `query-from` | DataProvider d'une requête saisie par le visiteur (texte, ou `{query}` / `{sql}`, par exemple la clé d'un `sonic-textarea`) : remplace `query` tant qu'elle n'est pas vide, sous le même garde (lecture seule des tables déclarées) |
| `queries` | JSON `{"nom": "SELECT …"}` → `results.nom` (12 au plus) ; avec ou sans `query` |
| `params` | DataProvider `{nom: valeur}` : chaque `$nom` de la requête est remplacé par la valeur échappée (texte, nombre, booléen, liste ; absente : `NULL`, nom listé dans `missing`) |
| `manual` | Ne relance que sur `control` (sinon : à chaque changement d'une table, d'une requête ou d'un paramètre) |
| `control` | DataProvider `{ n }` : une hausse de `n` relance |
| `max-rows` | Lignes rendues au plus (défaut 1000, 50 000 au plus) ; `truncated` dit s'il en restait |
| `max-bytes` | Taille maximale d'un fichier ou d'une adresse (défaut 50 Mo, 200 Mo au plus) |
| `timeout-ms` | Durée maximale d'une passe (défaut 20 s) : au-delà, le moteur est arrêté puis rechargé à la passe suivante |

État : `{ status: idle | loading | running | ready | error, error, step, rows, columns [{name, type}], count, truncated, results, tables {nom: {rows, columns, error, empty}}, missing, ms, runs, engine }`.

## Sources

Un DataProvider de table peut tenir :
- un tableau de lignes (`[{...}, {...}]`) ou `{rows | items | data: [...]}` ;
- un texte CSV, TSV ou JSON (format deviné ; forcer avec `{"dp": "chemin", "format": "tsv"}`) ;
- l'état de `sonic-file-open` (`{name, text}`, fichiers texte) ou son `ref-provider` (`{url: "blob:…", name}`, tous formats, Parquet compris).

```json
{ "tagName": "sonic-file-open", "attributes": { "accept": ".csv,.parquet", "ref-provider": "fichier" } }
{ "tagName": "sonic-sql", "attributes": { "tables": "{\"t\": \"fichier\"}", "query": "SUMMARIZE t", "out-data-provider": "resume" } }
```

Une adresse (`{"url": …}`) doit être en https et autoriser CORS. Le format vient de `format`, sinon de l'extension ou du type renvoyé.

Les types sont devinés (nombres, dates, booléens). Dans le résultat, les entiers sont des nombres (texte au-delà de 2^53), les décimaux des nombres, les dates et horodatages du texte (`2024-03-01`, `2024-03-01 10:00:00`), les listes et structures des tableaux et objets.

## Ce qu'une requête peut faire

Toute la lecture de DuckDB : `WHERE`, jointures, `GROUP BY`, `HAVING`, fenêtres (`row_number() OVER (…)`), `QUALIFY`, CTE (`WITH`), `PIVOT` / `UNPIVOT`, `SUMMARIZE t` (statistiques par colonne), `DESCRIBE t`, fonctions de texte, de date (`date_trunc('month', d)`, `strftime`), statistiques (`median`, `quantile_cont`, `corr`, `regr_slope`), `histogram`, `list`…

Refusé (la requête ne lit que les tables déclarées) : plusieurs instructions, écritures (`CREATE`, `INSERT`, `UPDATE`…), commandes du moteur (`ATTACH`, `COPY`, `INSTALL`, `LOAD`, `SET`, `PRAGMA`…), fonctions qui lisent un fichier ou une adresse (`read_csv`, `read_parquet`, `…_scan`, `glob`), chaînes qui ressemblent à une adresse ou à un fichier en position de table. Un nom de colonne réservé (`set`, `load`…) s'écrit entre guillemets doubles.

## Chargement

Au premier usage, le moteur (version épinglée, environ 7 Mo compressés) se télécharge depuis jsDelivr puis reste en cache. Lire du Parquet ou employer des fonctions JSON (`json_extract`…) charge en plus l'extension officielle correspondante depuis `extensions.duckdb.org`. CSV, TSV et lignes de DataProvider n'en ont pas besoin. Chaque `sonic-sql` a son propre moteur : ses tables ne sont pas visibles des autres.
