# Addon `predict` — créer un modèle de prédiction, puis l'utiliser

`sonic-train` entraîne un modèle **dans le navigateur** à partir d'un tableau : à partir d'une colonne à prédire, il choisit tout seul entre **régression** (une quantité : prix, durée…) et **classification** (une catégorie : oui / non, type…), sépare des lignes de test, entraîne, mesure et explique. `sonic-predict` utilise ensuite le modèle sur une saisie ou un tableau. Rien n'est envoyé nulle part.

```json
{ "tagName": "sonic-file-open", "attributes": { "accept": ".csv", "out-data-provider": "fichier" } }
{ "tagName": "sonic-train", "attributes": { "data-provider": "fichier.text", "target": "prix", "control": "entrCtl", "model-data-provider": "modele", "out-data-provider": "entr" } }
{ "tagName": "sonic-predict", "attributes": { "model-from": "modele", "input-from": "saisie", "out-data-provider": "pred" } }
```

## Données

`data-provider` : un tableau d'objets `[{ "surface": 45, "ville": "Tours", "prix": 120000 }, …]`, un objet `{ rows | items | data }`, ou un **texte CSV** (en-tête obligatoire ; séparateur `,` `;` tabulation ou `|` détecté ; nombres à la française acceptés). Au plus 50 000 lignes et 200 colonnes.

Chaque colonne est rangée automatiquement :
- **nombres** (au moins 90 % des valeurs) : standardisés, manquants remplacés par la moyenne ;
- **catégories** (30 valeurs distinctes au plus) : une colonne 0/1 par valeur ;
- **ignorées**, avec la raison dans `ignored` : presque vides, constantes, identifiants ou texte libre (trop de valeurs distinctes).

La cible est `target` (par défaut la **dernière colonne**). `task="auto"` choisit : classification si la cible n'est pas numérique ou n'a que quelques valeurs entières (0/1, 1 à 5), régression sinon. Les lignes sans cible valide sont écartées (`droppedRows`).

## Entraîner

| Attribut | Rôle |
|---|---|
| `kind` | `mlp` (petit réseau, défaut) ou `linear` (régression linéaire / logistique : plus simple, plus lisible) |
| `hidden-units` | Neurones de la couche cachée (1 à 128, défaut 16) |
| `epochs` | Passages sur les données (1 à 2000, défaut 150) |
| `learning-rate` | Pas d'apprentissage (défaut 0,02) |
| `test-split` | Part de lignes gardées pour tester (0,05 à 0,5, défaut 0,2) |
| `seed` | Graine : même données et mêmes réglages donnent le même modèle |
| `features` | Variables à utiliser, séparées par des virgules (défaut : toutes) |
| `auto-train` | Entraîne dès que les données arrivent |
| `control` | `{ train: n, stop: n, …réglages }` : compteurs (la commande part quand `n` augmente) ; les réglages présents valent pour le prochain entraînement |
| `params` | DP de réglages `{ target, features, task, kind, hiddenUnits, epochs, learningRate, testSplit, seed }` (clés en tirets acceptées : `hidden-units`, `learning-rate`, `test-split`) |

L'entraînement avance par tranches de 12 ms : la page reste fluide. `stop` garde le modèle à l'époque atteinte.

### Réglages par DataProvider

Les réglages se lisent dans les attributs, puis dans `control`, puis dans `params` : le dernier l'emporte. Les valeurs sont bornées comme les attributs ; une valeur hors liste (`task`, `kind`) ou non numérique est ignorée. `features` : tableau ou texte séparé par des virgules. Ils sont lus **au lancement** de l'entraînement : les changer ne relance rien. Avant l'entraînement, l'état « prêt » suit la cible et la tâche demandées ; un entraînement en cours ou terminé garde ses résultats et les réglages qu'il a utilisés jusqu'au lancement suivant.

```json
{ "tagName": "sonic-train", "attributes": { "data-provider": "fichier.text", "params": "reglages", "control": "entrCtl", "out-data-provider": "entr" } }
```

avec `reglages` = `{ "target": "prix", "kind": "linear", "epochs": 300 }` (un formulaire, des curseurs…).

## Lire le résultat

`out-data-provider` reçoit `status` (`empty`, `ready`, `training`, `done`, `error`), `epoch`, `progress` (0 à 1) et :
- `curve` : `[{ epoch, train, test }]` — la courbe d'apprentissage, à donner à `sonic-plot type="line" x="epoch" y="train,test"` ; si `test` remonte pendant que `train` descend, le modèle apprend les données par cœur ;
- `metrics` — **régression** : `r2`, `rmse`, `mae` et `baselineRmse` (l'erreur qu'on ferait en prédisant toujours la moyenne : le modèle doit faire nettement mieux) ; **classification** : `accuracy`, `baselineAccuracy` (toujours la classe majoritaire), `macroF1`, `confusion` ;
- `importance` : `[{ name, importance }]` triées, parts de 0 à 1 — baisse de qualité quand on mélange une variable (importance par permutation) ;
- `confusion` : `[{ reel, predit, n }]` à plat, pour `sonic-plot type="heatmap" x="predit" y="reel" value="n"` ;
- `ignored`, `features`, `droppedRows`, `columns`, `task`, `target` ;
- `settings` : réglages effectifs `{ target, features, task, kind, hiddenUnits, epochs, learningRate, testSplit, seed }` — ceux de l'entraînement en cours ou terminé, sinon ceux du prochain (`target` et `features` tels que demandés, vides = par défaut ; les valeurs retenues sont `target` et `features` de l'état).

Le **modèle** (JSON, format `sonic-model/1`) est dans `state.model` et dans `model-data-provider` : il contient les poids et l'encodage, pas les données.

## Prédire

`sonic-predict` : `model-from` (DP du modèle), `input-from` : un objet `{ colonne: valeur }` (formulaire, curseurs) ou un tableau de lignes (5 000 au plus). État : `inputs` (variables attendues, avec les valeurs possibles des catégories : de quoi bâtir le formulaire), `prediction` — `{ value }` en régression, `{ label, confidence, probabilities }` en classification —, `predictions` pour un tableau, `missing` (valeurs absentes ou jamais vues à l'entraînement, traitées comme neutres), `metrics`. Un modèle invalide est refusé avec la raison dans `error`.

## Limites

Données tabulaires de quelques milliers de lignes : un petit réseau entraîné sur le processeur du navigateur, pas de l'apprentissage profond. Le découpage test est un tirage au hasard (pas de séparation par date : une série temporelle donnera des mesures trop optimistes). Les modèles ne sont pas des preuves : avec peu de lignes, la mesure sur le test est elle-même incertaine. Pas de validation croisée, pas de réglage automatique des paramètres.

## `sonic-neural` — apprendre par l'exemple, répondre en continu

`sonic-train` apprend un tableau vers **une** colonne, une fois pour toutes. `sonic-neural` relie des **entrées en direct** (une main, un curseur, un capteur, le niveau d'un son) à **plusieurs sorties continues** (réglages d'un synthé, d'un shader, d'une scène) : on montre quelques paires « cette pose → ces réglages », il apprend en une fraction de seconde et glisse entre elles. Tout entre et sort par DataProvider.

```json
{ "tagName": "sonic-neural", "attributes": {
  "input-from": "main", "inputs": "right.x, right.y, right.openness", "when": "right.present",
  "target-from": "curseurs", "outputs": "cutoff, reverb, volume",
  "control": "ctl", "auto-train": true,
  "out-data-provider": "son", "state-provider": "reseau" } }
```

Avec `ctl` = `{ "record": 0 }` : chaque hausse de `record` retient l'entrée et les valeurs de `curseurs` du moment. Les sorties arrivent dans `son.cutoff`, `son.reverb`, `son.volume`.

Pour reconnaître une pose parmi d'autres (« geste A » ou « geste B »), préférer `sonic-example-classifier` (addon vision).

### Entrées et sorties

| Attribut | Rôle |
|---|---|
| `input-from` | DP des entrées. **Vide** : chaque champ de `inputs` est un chemin complet, ce qui mêle plusieurs DP (`main.right.x, micro.level`) |
| `inputs` / `outputs` | Champs séparés par des virgules, chemins pointés acceptés (64 au plus). Vides : ceux du premier exemple. Nombres, textes numériques et booléens (0 / 1) |
| `when` | Champ à vrai quand l'entrée est valable (`right.present`) ; sinon la dernière réponse est gardée |
| `target-from` | DP des valeurs voulues, lu à l'enregistrement d'un exemple |
| `out-data-provider` | Reçoit les sorties, **fusionnées** (les autres clés restent). Peut être le même DP que `target-from` : les curseurs bougent alors avec l'entrée ; mettre `play` à faux le temps de les régler |
| `examples` | DP **lu et écrit** : `[{ "input": {…}, "output": {…} }]`. En lecture, aussi des lignes à plat ou un CSV (renseigner alors `inputs` et `outputs`) |
| `model` | DP **lu et écrit** : modèle JSON `sonic-neural/1`. Un modèle rechargé répond aussitôt, sans exemple ni apprentissage |
| `export-provider` | DP qui reçoit `{ name, onnx }` à chaque hausse de `control.export`, à donner à `sonic-media-download` |
| `state-provider` | État (voir plus bas), dix fois par seconde au plus |
| `storage` | Clé de mémoire locale : exemples et modèle retrouvés à la visite suivante ; ils remplacent alors la valeur de départ de `examples` et `model` |

### Commandes (`control`)

Compteurs (la première valeur vue sert de référence, une hausse agit) : `record` (retient un exemple), `undo` (retire le dernier), `clear` (efface exemples et modèle), `train`, `stop`, `reset` (oublie l'appris, garde les exemples), `export`. Bascules : `recording` (retient un exemple toutes les `sample-ms`, pour montrer un mouvement), `play` (faux : les sorties ne sont plus écrites). Avec `auto-train`, chaque changement d'exemple relance l'apprentissage, en repartant de ce qui est déjà su.

### Réglages (attributs, puis `control`, puis `params` : le dernier l'emporte)

| Clé (attribut) | Rôle |
|---|---|
| `hiddenUnits` (`hidden-units`) | Neurones par couche, 1 à 64 (16) |
| `layers` | Couches cachées, 1 à 3 (1). Avec moins de dix exemples, une seule donne les passages les plus réguliers |
| `activation` | `tanh` (passages doux, défaut) ou `relu` (passages plus droits) |
| `learningRate` (`learning-rate`) | 0,0001 à 0,2 (0,02) |
| `epochs` | 1 à 5000 (400) ; s'arrête avant si l'écart devient négligeable |
| `seed` | Graine de départ : une autre donne une autre façon de relier les mêmes exemples |
| `smoothMs` (`smooth-ms`) | Temps de glissement des sorties, 0 à 5000 ms (0) |
| `margin` | Dépassement permis hors des valeurs montrées, 0 à 1 fois l'étendue de chaque côté (0 : jamais) |
| `sampleMs` (`sample-ms`) | Écart entre deux exemples de `recording` (100) |

Changer la forme (`hiddenUnits`, `layers`, `activation`, `seed`) réapprend de zéro avec `auto-train` ; sinon l'ancien modèle répond jusqu'au prochain `train`.

### État

`status` (`empty`, `ready`, `training`, `done`, `error`), `error`, `count` (exemples), `stale` (exemples changés depuis l'apprentissage), `present`, `playing`, `recording`, `epoch`, `epochs`, `progress`, `loss`, `precision` (0 à 1, sur les exemples), `curve` `[{ epoch, loss }]` (pour `sonic-plot type="line" x="epoch" y="loss"`), `inputs` `[{ name, value, min, max, active }]` (`active` 0 : entrée jamais variée dans les exemples, sans effet), `outputs` `[{ name, value, min, max }]`, `size` (poids et biais), `settings`.

### Export ONNX

```json
{ "tagName": "sonic-media-download", "attributes": { "source": "fichierOnnx", "filename": "mon-reseau", "wait": true } }
```

Le fichier prend `x` `[N, entrées]` et rend `y` `[N, sorties]`, dans l'ordre de `inputs` et `outputs` et dans les unités d'origine (mise à l'échelle comprise). `smooth-ms` et `when` n'y sont pas. L'import d'un fichier ONNX n'existe pas : pour recharger un réseau, garder le JSON de `model`.

Limites : 5 000 exemples, calcul sur le processeur (prévu pour de petits réseaux ; une image ou des milliers de points se font plutôt dans `sonic-shader`).

## `sonic-cluster` — ranger sans étiquettes

Aucun exemple à donner : ce qui se ressemble est **regroupé** et posé côte à côte sur une **carte**, ce qui ne ressemble à rien est signalé. Sons, clients, mesures, vecteurs d'images (`sonic-image-embedder`) : toute colonne de nombres ou de tableaux de nombres.

```json
{ "tagName": "sonic-audio-describe", "attributes": { "source": "fichier", "slice": "onset", "out-data-provider": "sons", "samples-provider": "morceaux" } }
{ "tagName": "sonic-cluster", "attributes": { "data-provider": "sons", "fields": "timbre*3, brightness, noise", "out-data-provider": "carte", "point-from": "doigt", "near-provider": "proche" } }
```

| Attribut | Rôle |
|---|---|
| `data-provider` | Lignes `[{…}]`, `{ rows }` ou CSV, 3000 au plus (1000 lignes : environ une seconde, sans bloquer la page) |
| `fields` | Colonnes comparées, avec un poids : `timbre*3, prix`. Chaque colonne pèse autant, un vecteur aussi. Vide : toutes celles de nombres ou de vecteurs ; une colonne de texte compte si elle est nommée |
| `id-field` | Identifiant de ligne (`id`, sinon le rang). S'il est stable, la carte et les numéros de groupe restent en place quand des lignes arrivent |
| `keep` | Colonnes recopiées dans la sortie |
| `out-data-provider` | `[{ id, x, y, group, outlier, isolated, …keep }]`, `x` et `y` de 0 à 1, publié pendant que la carte se forme |
| `point-from` | `{ x, y }` sur la carte : `near-provider` reçoit la ligne la plus proche |
| `input-from` | Ligne nouvelle : `near-provider` reçoit sa place, son groupe, ses voisins, sans refaire le calcul (l'emporte sur `point-from`) |
| `near-provider` | `{ id, count, events, group, distance, x, y, outlier, isolated, items }` ; `count` monte à chaque changement de `id`, ou quand `n` monte dans `point-from` (même endroit frappé deux fois). Pour jouer un son : `sonic-sampler events="proche.events" trigger="proche.count"` |
| `control` | Compteurs `run` (tout refaire), `stop` ; et les réglages |
| `state-provider` | `{ status, error, count, stage, progress, fields, ignored, groupCount, groups, isolated, quality, settings }` ; `groups[].traits` dit ce qui distingue chaque groupe |

Réglages (attributs, puis `control`, puis `params`) : `groups` (0 : choisi tout seul, un seul groupe si rien ne se détache), `map` (`umap` garde les voisinages, `pca` projette, instantané), `neighbors` (12 ; peu = détail, beaucoup = vue d'ensemble), `spread` (0,3), `isolation` (1,6 : seuil des cas isolés), `seed`, `nearest` (5), `reach`.

À savoir : les axes de la carte n'ont pas de sens propre, seule la proximité compte ; les groupes sont calculés sur les données, pas sur la carte, et peuvent donc s'y toucher ; `quality` sous 0,25 : groupes peu marqués.
