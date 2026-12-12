# Addon `solid` — objets 3D à imprimer

`sonic-solid` calcule un objet 3D décrit en JSON : boîtes, cylindres, sphères, formes 2D extrudées ou tournées, répétitions, et les opérations qui les combinent (union, différence, intersection, enveloppe). Le résultat est un **solide étanche** (manifold-3d, WebAssembly) : volume exact, encombrement, et fichiers **STL** et **3MF** prêts pour un logiciel d'impression 3D. Le même état donne un **GLB** pour l'aperçu dans `sonic-3d` et, si on le demande, une **coupe SVG** pour la découpe laser (`sonic-gcode`).

Unités : millimètres. Repère : Z vers le haut, le plan XY est le plateau de l'imprimante.

```json
{ "tagName": "sonic-solid", "attributes": {
  "model": "{\"parts\": [{\"name\": \"support\", \"color\": \"#d9822b\", \"shape\": {\"difference\": [{\"box\": [60, 40, 8]}, {\"repeat\": {\"node\": {\"cylinder\": {\"h\": 10, \"d\": 4}, \"at\": [8, 8, -1]}, \"count\": 4, \"step\": [14, 0, 0]}}]}}]}",
  "name": "support",
  "out-data-provider": "piece"
} }
{ "tagName": "sonic-3d", "attributes": { "dataProvider": "piece", "out-data-provider": "vue", "style": "display: block; height: 360px" } }
{ "tagName": "sonic-media-download", "attributes": { "source": "piece.stl", "filename": "support", "label": "Télécharger le STL" } }
{ "tagName": "sonic-media-download", "attributes": { "source": "piece.threemf", "filename": "support", "label": "Télécharger le 3MF" } }
```

`sonic-3d` lit la clé `asset` (`{kind: "glb", url}`) du DataProvider nommé par son attribut `dataProvider` et recharge l'aperçu à chaque nouveau calcul. Toujours lui donner un `out-data-provider` à lui : sans, il écrit son propre `status` et sa caméra dans l'état de `sonic-solid`.

| Attribut | Rôle |
|---|---|
| `model` | Modèle JSON (voir plus bas) |
| `model-from` | DataProvider qui tient le modèle, ou `{model, name}` (état d'un `sonic-store`, sortie d'un `sonic-jsonata`) : prioritaire sur `model`, recalculé à chaque changement ; `name` y remplace l'attribut `name`. Les curseurs d'un formulaire font ainsi un objet paramétrique (un réducteur JSONata compose le modèle) |
| `svg-from` | DataProvider d'un SVG : texte, `{svg}`, fichier `.svg` ouvert (`ref-provider` de `sonic-file-open`), état d'un dessin. Utilisé par la forme `{"svg": {}}` |
| `section` | Hauteur en mm d'une coupe horizontale (`"0.5"`) ou `project` (contour vu de dessus) : `section` et `sectionFile` dans l'état |
| `name` | Nom des fichiers produits (défaut `objet`) |
| `formats` | Fichiers à produire en plus du GLB : `stl`, `3mf` (défaut : les deux) |
| `debounce` | Délai de regroupement des changements, en ms (défaut 120) |

État : `{ status: idle | loading | working | ready | error, error, warnings, volume (mm³), area (mm²), size [x, y, z], bbox, triangles, genus, parts [{name, color, volume, triangles, size}], asset, minDistance, glb, stl, threemf, section, sectionFile, ms, runs, engine }`. `stl`, `threemf`, `glb` et `sectionFile` sont des SonicMediaRef (`{url: "blob:…", name, mime, size}`) pour `sonic-media-download` ou `sonic-share`. `genus` compte les trous traversants. `asset` et `minDistance` (distance mini de la caméra, adaptée à la taille de l'objet) sont lus par `sonic-3d`. Une erreur nomme le nœud fautif : `parts[0].shape.difference[1].cylinder : r (ou d, r1 / r2) manquant`.

## Modèle

Racine : un nœud seul, ou `{ "parts": [{ "name", "color", "shape" }], "defs": { "nom": nœud }, "segments": 48 }`. Chaque pièce garde son nom et sa couleur dans le 3MF et l'aperçu (32 pièces au plus) ; elle accepte aussi les transformations 3D (`"at": [0, 60, 0]` pour la poser à côté des autres).

### Nœuds 3D

| Nœud | Forme |
|---|---|
| `{"box": [x, y, z]}` (ou un nombre), `"center": true` | Pavé, coin à l'origine (centré avec `center`) |
| `{"sphere": r}` ou `{"sphere": {"d": 20}}` | Sphère centrée |
| `{"cylinder": {"h", "r" \| "d" \| "r1", "r2", "center"}}` | Cylindre ou cône sur le plateau (`r2: 0` : pointe) |
| `{"extrude": {"shape": forme2D, "h", "twist", "scaleTop", "center"}}` | Forme 2D montée en hauteur ; `twist` en degrés, `scaleTop` rétrécit le haut |
| `{"revolve": {"shape": forme2D, "degrees"}}` | Profil tourné autour de l'axe vertical : x = rayon (x ≥ 0), y = hauteur |
| `{"repeat": {"node", "count", "step": [x, y, z], "rotate": [x, y, z]}}` | Copies décalées de `step` et tournées de `rotate` à chaque pas (500 au plus) |
| `{"union": [...]}`, `{"difference": [...]}`, `{"intersection": [...]}`, `{"hull": [...]}` | Opérations : `difference` retire tous les suivants du premier ; `hull` est l'enveloppe convexe |
| `{"use": "nom"}` | Nœud de `defs` |

Transformations, sur tout nœud, appliquées dans cet ordre : `scale` (nombre ou `[x, y, z]`), `mirror` (normale `[x, y, z]`), `rotate` (`[x, y, z]` en degrés), `at` (`[x, y, z]`). `segments` règle la finesse des courbes du nœud (3 à 256, défaut 48 ou celui de la racine).

### Formes 2D (dans `extrude` et `revolve`)

| Forme | |
|---|---|
| `{"rect": [w, h]}`, `"center": true` | Rectangle |
| `{"circle": r}` ou `{"circle": {"d": 10}}` | Disque |
| `{"polygon": [[x, y], …]}` ou `[[[x, y], …], [[x, y], …]]` | Polygone ; plusieurs contours : règle pair-impair (un contour dans un autre est un trou) |
| `{"path": "M0 0 L40 0 … Z"}` | Chemin SVG (courbes comprises), retourné pour rester à l'endroit vu de dessus ; `"center": true` le centre |
| `{"svg": {"fit": [w, h], "colors": ["#000000"]}}` | Formes pleines du SVG de `svg-from`, à leur taille réelle (mm du document) ou ajustées dans `fit` ; `colors` garde certains calques |
| `{"slice": {"node", "z"}}`, `{"project": {"node"}}` | Coupe ou ombre d'un nœud 3D |
| `union`, `difference`, `intersection`, `hull`, `use` | Comme en 3D |

Transformations 2D, dans cet ordre : `offset` (élargit ou rétrécit le contour, `join`: `round` \| `square` \| `miter` \| `bevel`), `scale`, `mirror` (`[x, y]`), `rotate` (degrés), `at` (`[x, y]`).

## Exemples

Boîte à couvercle (deux pièces, jeu de 0,3 mm) :

```json
{ "parts": [
  { "name": "boite", "shape": { "difference": [
    { "extrude": { "h": 30, "shape": { "rect": [60, 40], "center": true, "offset": 3 } } },
    { "extrude": { "h": 30, "shape": { "rect": [60, 40], "center": true } }, "at": [0, 0, 2] }
  ] } },
  { "name": "couvercle", "color": "#4c8bf5", "shape": { "union": [
    { "extrude": { "h": 2, "shape": { "rect": [60, 40], "center": true, "offset": 3 } } },
    { "extrude": { "h": 4, "shape": { "difference": [{ "rect": [59.4, 39.4], "center": true }, { "rect": [56, 36], "center": true }] } }, "at": [0, 0, 2] }
  ] }, "at": [0, 60, 0] }
] }
```

Vase torsadé : `{"extrude": {"shape": {"circle": 30, "segments": 6}, "h": 120, "twist": 90, "scaleTop": 0.7}}`.

Dessin en relief (tampon, porte-clés) : un `sonic-sketch` ou un fichier SVG dans `svg-from`, puis `{"union": [{"extrude": {"shape": {"rect": [50, 50], "center": true}, "h": 2}}, {"extrude": {"shape": {"svg": {"fit": [44, 44]}, "center": true}, "h": 2}, "at": [0, 0, 2]}]}`.

## Chargement et limites

Au premier usage, manifold-3d (version épinglée, environ 1 Mo) se télécharge depuis jsDelivr, une fois pour toute la page. Le calcul se fait sur la page : quelques millisecondes pour un objet simple, plus pour des milliers de répétitions ou de gros SVG. Limites : 2 000 nœuds, 3 millions de triangles, 200 000 points de contour ; pas de 3MF au-delà de 400 000 triangles (le STL reste).
