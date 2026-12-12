# Addon `score` — partitions

`sonic-score` grave une partition dans le navigateur avec [Verovio](https://www.verovio.org) (LGPL-3.0, WebAssembly, chargé depuis jsDelivr au premier usage, environ 2,5 Mo compressés ; il n'est pas empaqueté dans creative-stack). Formats : **ABC** (le plus simple à écrire), MusicXML, MEI, Humdrum, Plaine & Easie ; Verovio reconnaît le format seul.

```json
{ "tagName": "sonic-score", "attributes": { "id": "air", "data": "X:1\nT:Au clair de la lune\nM:4/4\nL:1/4\nQ:1/4=100\nK:C\nCCCD|E2D2|CEDD|C4|]", "target": "#piano", "control": "lecture", "out-data-provider": "airState" } }
```

La gravure est affichée en image SVG (`<img>`) à la largeur du bloc, l'encre prend la couleur du texte : aucun balisage n'est injecté dans la page.

| Attribut | Rôle |
|---|---|
| `data` | Texte de la partition |
| `source` | DataProvider : texte, `{ text }`, ou fichier ouvert `{ url }` (`sonic-file-open accept=".abc,.musicxml,.xml,.mei,.krn"`) ; prioritaire sur `data` |
| `page` | Page affichée (1..n) ; 0 = toutes, l'une sous l'autre |
| `scale` | Taille de la gravure en % (10..200, défaut 40) ; la mise en page suit la largeur du bloc |
| `transpose` | Demi-tons (−24..24) : la gravure (armure, notes) et la lecture |
| `tempo` | Multiplicateur du tempo de la partition (0.25..4) |
| `loop`, `vel` | Lecture en boucle ; vélocité des notes (0..1) |
| `follow`, `highlight` | Notes jouées en couleur (défaut : oui, couleur primaire du thème) |
| `target` | `#id` des instruments qui jouent les notes : `sonic-patch`, `sonic-sampler`, `sonic-midi` (vers un appareil) |
| `control` | DP : réglages ci-dessus (prioritaires sur les attributs) et commandes `play` (booléen) et `time` (s), appliquées quand leur valeur change ; les booléens écrits par des `sonic-button` radio (`"true"` / `"false"`) sont acceptés |

État (`out-data-provider`) : `{ status: idle | loading | ready | error, error, warnings, format, pages, page, duration, time, playing, sounding (ids des notes en cours), notes: [{ t, d, midi, id }] (500 premières), count, settings, engine }`.

## Jouer la partition

```json
[
  { "tagName": "sonic-patch", "attributes": { "id": "piano", "preset": "synth/pluck" } },
  { "tagName": "sonic-score", "attributes": { "data": "…", "target": "#piano", "control": "lecture" } },
  { "tagName": "sonic-group", "attributes": { "formDataProvider": "lecture" }, "nodes": [
    { "tagName": "sonic-button", "attributes": { "radio": true, "name": "play", "value": "true" }, "textContent": "Jouer" },
    { "tagName": "sonic-button", "attributes": { "radio": true, "name": "play", "value": "false" }, "textContent": "Stop" }
  ] }
]
```

Les notes partent en avance (250 ms) avec leur instant audio exact : la lecture reste régulière même si la page est occupée. Le premier clic sur Jouer débloque le son.

## ABC en bref

```
X:1                 numéro (obligatoire)
T:Titre
M:3/4               mesure
L:1/8               durée de base
Q:1/4=90            tempo
K:G                 tonalité (K:Am, K:Dmix…)
GA B2 d2 | c2 A2 F2 | G6 |]
```

`C D E` = do ré mi de l'octave du milieu, `c d e` une octave au-dessus, `C, D,` en dessous, `^F` dièse, `_B` bémol, `=F` bécarre ; durée en multiple de `L` (`A2`, `A/2`, `A3/2`), `z` silence, `[CEG]` accord, `|` barre, `|:` `:|` reprises, `"Am"` accord chiffré au-dessus, `w:` paroles sous la portée. Plusieurs voix : `V:1` puis `V:2`.

En fin de lecture (sans `loop`), le composant réécrit `play: "false"` dans `control` : les boutons radio reviennent sur « Stop » et un nouveau clic relance depuis le début. Un changement de `tempo` pendant la lecture garde la position.

## Limites

- Le tempo vient de la partition (`Q:` en ABC, indications MusicXML / MEI) ; Verovio signale en `warnings` ce qu'il n'a pas compris.
- Pas de nuances ni d'articulations à la lecture : toutes les notes ont la même vélocité.
- MusicXML compressé (`.mxl`) non lu : exporter en `.musicxml`.
- Verovio 6.4 garde en mémoire globale l'armure ABC de la pièce précédente ; le moteur charge les pièces en do majeur / la mineur dans un module WebAssembly sain (un second module au plus, environ 20 Mo de mémoire). Un changement de tonalité vers do majeur au milieu d'une pièce ABC garde, lui, les altérations précédentes.
