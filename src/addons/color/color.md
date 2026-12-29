# Addon `color` — palettes d'harmonie

`sonic-palette` calcule un nombre fixé de couleurs à partir d'une couleur de base et d'une **règle de théorie des couleurs**, et les affiche en pastilles cliquables. Le calcul se fait en **OKLCH** : les teintes tournent autour du cercle chromatique à clarté et saturation constantes, si bien que toutes les couleurs paraissent aussi claires que la base. Une couleur hors du gamut sRGB perd un peu de saturation, jamais sa teinte ni sa clarté.

```json
{ "tagName": "sonic-palette", "attributes": { "base": "#c2410c", "rule": "triadic", "count": 6, "target": "pinceau", "payload": "{\"tool\":\"paint\"}", "selected": "0", "out-data-provider": "palette" } }
```

## Règles

| `rule` | Teintes (° depuis la base) | Usage |
|---|---|---|
| `mono` | 0 (nuances seulement) | sobre, une seule couleur |
| `analogous` | 0, −s, +s, −2s, +2s | doux, voisin |
| `complementary` | 0, 180 | contraste fort |
| `split` | 0, 180−s, 180+s | contraste plus nuancé |
| `triadic` | 0, 120, 240 | équilibré, vif |
| `tetradic` | 0, 2s, 180, 180+2s (rectangle) | riche |
| `square` | 0, 90, 180, 270 | riche, très contrasté |

`custom` (alias `perso`, `libre`) : **palette libre**, les couleurs de `colors` telles quelles (attribut : liste JSON ou `#a, #b…` ; ou `params.colors`, tableau ; 12 au plus, doublons et valeurs invalides écartés). Sans couleurs, retombe sur l'harmonie complémentaire de la base. `random` / `rotate` tournent alors la teinte de toutes ses couleurs (OKLCH) ; avec `write-base`, les couleurs tournées sont écrites dans `params` (clé `colors`). Une palette libre peut venir d'un échantillonnage du dessin (`sonic-sketch`, commande `samplePalette`).

`s` = `spread` (défaut 30°). `count` (1..12) : au-delà du nombre de teintes de la règle, la palette ajoute des **nuances** plus claires et plus sombres de ces mêmes teintes (écart `step`, défaut 0,14 de clarté, resserré au besoin). `count` = 0 : autant de couleurs que de teintes (5 en monochrome).

## Choisir une couleur

Clic (ou flèches au clavier) sur une pastille : action `{ type: action, payload: { ...payload, [key]: "#rrggbb" } }` vers le store `target` (défauts : `set`, `color`). Avec un réducteur `$merge([$state, $action.payload])`, le store `pinceau` d'un `sonic-sketch brush-from="pinceau"` change de couleur.

`selected` : rang choisi au départ. `follow` (défaut vrai) : quand la palette change (base, règle, `random`…), la couleur au même rang est renvoyée au store.

## Pilotage et état

`params` : DP `{ base, rule, colors, count, spread, step, selected }` prioritaire sur les attributs. `control` : `{ random, rotate }` compteurs (teinte de base au hasard, rotation de 30°). `headless` : pas de pastilles, calcul et état seulement (par exemple pour colorer un shader).

État (`out-data-provider`) : `{ status, base, rule, count, spread, step, colors: ["#…"], items: [{ hex, hue, l, c, role: base|harmony|shade|custom }], selected, selectedIndex }`.

Variables CSS : `--palette-gap`. Les pastilles suivent `--sc-base`, `--sc-base-content` et `--sc-primary` (anneau du choix, focus).

## sonic-palette-editor

Éditeur de palette pour une modale de configuration : bande des couleurs (clic : sélection ; cadenas : verrou ; `+` : ajouter), carré clarté × saturation en OKLCH à la teinte courante (les zones hors gamut sRGB sont grisées : la couleur retenue est la plus proche affichable), bande des teintes, code hex, nombre de couleurs (1..12), nom.

**Aide d'harmonie** : une règle (`mono`, `analogous`, `complementary`, `split`, `triadic`, `tetradic`, `square`) et « Proposer les couleurs libres » : les couleurs verrouillées restent ; la première verrouillée sert de base (sans verrou, la couleur sélectionnée) ; les autres verrouillées retirent de la proposition les teintes qu'elles occupent déjà ; les couleurs libres reçoivent les teintes de la règle puis leurs nuances. Chaque nouvelle demande donne une variante (écarts de teinte et de clarté, petites variations). Ajouter une couleur la propose aussi selon la règle.

| Attribut | Rôle |
| --- | --- |
| `params` | `dp` ou `dp.clé` d'un objet `{ id, name, colors, locked, rule }` : palette chargée, rechargée quand l'objet change |
| `colors`, `name`, `rule` | Valeurs de départ sans `params` |
| `control` | DP de commandes, compteurs `{ suggest, save, add, remove }` |
| `save-to`, `save-action` | Enregistrer envoie `{ type: save-action (défaut savePalette), payload: { id, name, colors } }` à ce store |
| `out-data-provider` | État `{ id, name, colors, locked, count, selected, rule, lockedCount }` |

Les boutons Enregistrer / Annuler restent ceux de la modale (`control.save`).

```html
<sonic-palette-editor params="harmonie.edit" control="palCtl" save-to="harmonie" out-data-provider="palEditeur"></sonic-palette-editor>
```

`suggestPalette({ colors, locked, rule, anchor, variant })` (export de l'addon) fait le même calcul hors composant.

## sonic-theme-colors — thème d'interface depuis une couleur de fond

Une seule couleur choisie, une interface lisible et harmonieuse. `sonic-theme-colors` calcule en OKLCH tout un thème `--sc-*` depuis un fond et un mode (sombre ou clair) et le publie dans `out-data-provider` ; `sonic-css-vars source="…"` (addon `interactive`) l'applique à toute l'interface.

```html
<sonic-theme-colors params="reglages" out-data-provider="themeP"></sonic-theme-colors>
<sonic-css-vars source="themeP"> … toute l'interface … </sonic-css-vars>
```

`reglages` est un store `{ mode: "dark", baseDark: "#150a2e", baseLight: "#fff7ee" }` : deux boutons radio `mode`, un `sonic-input type="color"` par mode (`baseDark`, `baseLight`) ; chaque mode garde son fond. Sans `params` : attributs `mode`, `base`, `base-dark`, `base-light`, `rule`.

| Variable | Calcul |
|---|---|
| `--sc-base` | le fond choisi, ramené dans la plage du mode (sombre : clarté 0,12 à 0,30 ; clair : 0,92 à 0,975) et saturation plafonnée |
| `--sc-base-content` | teinte du fond, clarté poussée jusqu'à 7:1 sur le fond (AAA) |
| `--sc-primary`, `--sc-secondary` | harmonie de la teinte du fond (`rule`, `split` par défaut : ±150°), clarté poussée jusqu'à 4,5:1 sur le fond |
| `--sc-*-content` | presque noir ou presque blanc teinté : au moins 4,5:1 sur la couleur |
| `--sc-info`, `-success`, `-warning`, `-danger` | teintes fixes (230°, 145°, 85°, 25°), au moins 3:1 sur le fond |
| `--sc-base-50` … `-900` | du fond vers le texte, interpolé en OKLCH |
| `color-scheme` | `dark` ou `light` |

Les contrastes sont vérifiés par les tests sur un jeu de fonds (noir, blanc, gris, primaires, pastels, sombres saturés), dans les deux modes et les quatre règles. Fonctions pures exportées : `deriveTheme({ base, mode, rule })` (résultat : `mode`, `base` effectif, `vars`, `ratios`), `contrastRatio(a, b)`, `luminance(hex)`. Pour un outil de dessin, `deriveTheme` donne aussi les couleurs de l'interface (barres, boutons, états) à partir du fond de la toile.

### Thème depuis un DESIGN.md

Un `DESIGN.md` décrit l'identité visuelle d'une marque ; son en-tête YAML porte les jetons (`colors`, `typography`, `rounded`, `components`). Donné en `design` (ou `params.design`), il remplace le fond et la règle :

```html
<sonic-textarea formDataProvider="reglages" name="design" label="DESIGN.md"></sonic-textarea>
<sonic-theme-colors params="reglages" out-data-provider="themeP"></sonic-theme-colors>
<sonic-css-vars source="themeP"> … </sonic-css-vars>
```

| Jeton lu (premier trouvé) | Variable |
|---|---|
| `canvas`, `background`, `base`, `surface`, `neutral`, sinon `canvas-light` puis `canvas-dark` | `--sc-base`, repris tel quel |
| `ink`, `on-background`, `on-canvas`, `on-surface`, `base-content`, `foreground`, `text` | `--sc-base-content` (7:1) |
| `primary`, `accent`, `brand` ; `on-primary` | `--sc-primary` (`contrast`, 4,5:1 par défaut) ; `--sc-primary-content` (4,5:1) |
| `secondary`, `accent` ; `on-secondary` | `--sc-secondary`, `--sc-secondary-content` |
| `info`, `success`, `warning`, `danger` ou `error` (préfixe `semantic-` admis) | états (3:1) |
| `rounded.md`, `rounded.lg`, `components.button-primary.rounded` | `--sc-rounded`, `--sc-rounded-lg`, `--sc-btn-rounded` |

- **Lisibilité d'abord** : une couleur qui n'atteint pas le contraste garde sa teinte et change de clarté. Chaque retouche est listée dans `design.adjusted` (`{ token, from, to }`). `contrast="3"` garde plus souvent l'accent exact, à réserver aux aplats et aux grands titres.
- **Couleurs absentes** : calculées comme sans DESIGN.md, à partir du fond.
- **Mode opposé** à celui de la marque : sa surface alternative (`surface-dark`, `canvas-light`, `inverse-canvas`…), sinon un fond dérivé de sa teinte.
- **Polices** : `design.fonts` donne les noms (`headings`, `body`, `mono`) sans les charger ni les appliquer ; beaucoup sont propriétaires. Déclarer la police, ou une proche, dans `fonts` ou `fontFiles` du document.
- **Lecture** : couleurs `#rgb` ou `#rrggbb`, renvois `{colors.primary}`, clés en `kebab-case` ou `camelCase` ; un groupe par thème : le premier est pris. Un DESIGN.md en prose, sans en-tête de jetons, donne `design.status: "error"` et `design.error` ; le thème reste alors celui du fond.

Fonctions pures : `parseDesignMd(texte)` puis `themeFromDesign(jetons, { mode, contrast })`.

## Texte lisible sur un fond (`$contrastColor`, `$contrastRatio`)

Dans toute expression JSONata (`sonic-jsonata`, réducteurs de `sonic-store`), l'équivalent de la fonction CSS
`contrast-color()`, qui n'existe pas encore dans tous les navigateurs :

- `$contrastColor(fond)` : `#000000` ou `#ffffff`, le plus contrasté sur `fond` ;
- `$contrastColor(fond, ["#d7f23f", "#3b2a8c"], 4.5)` : la première couleur de la liste qui atteint le rapport
  minimal (défaut 4,5, WCAG AA ; 7 pour AAA ; 3 pour un grand titre), sinon la plus contrastée de la liste ;
- `$contrastRatio(a, b)` : rapport de contraste WCAG (1 à 21, deux décimales).

Couleurs acceptées : `#rgb`, `#rrggbb`, `#rrggbbaa` (alpha ignoré), `rgb(r, g, b)`.

```json
{ "tagName": "sonic-jsonata", "attributes": { "inputProvider": "carte", "outputProvider": "style",
  "expression": "{\"fond\": couleur, \"texte\": $contrastColor(couleur), \"lisible\": $contrastRatio(couleur, \"#ffffff\") >= 4.5}" } }
```
