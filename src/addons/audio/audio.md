# Audio (SDUI)

Addon `@supersoniks/creative-stack/audio` : synthèse modulaire déclarative. Un instrument est un **patch**, un arbre SDUI de petits modules câblés entre eux comme un modulaire. Aucun fichier audio, aucun JS : tout se pilote par DataProvider.

Le moteur audio est **partagé** : un seul `AudioContext` par page (y compris avec l'addon `sound`), déverrouillé au premier geste, master avec limiteur toujours actif. Son état est publié dans le DataProvider `audio` : `{ supported, ready, state, sampleRate, latencyS, volume, muted }`.

## Composants

| Tag | Rôle |
|---|---|
| `sonic-patch` | Instrument : compile ses modules (ou un preset), une voix WebAudio par note |
| `sonic-voice` | Portée « par note » ; plusieurs `sonic-voice` avec `sample` / `note` = un kit |
| `sonic-osc` `sonic-noise` `sonic-karplus` `sonic-grain` `sonic-sample-osc` | Sources (oscillateur, bruit, corde pincée, granulaire, sample transposé) |
| `sonic-mixer` `sonic-filter` `sonic-vca` `sonic-shaper` `sonic-pan` | Traitements |
| `sonic-env` `sonic-lfo` | Modulations (enveloppe 0..1, LFO -1..1) |
| `sonic-ladder` `sonic-fold` `sonic-resonator` | Filtre ladder, wavefolder, résonateur |
| `sonic-delay` `sonic-reverb` `sonic-chorus` `sonic-comp` | Effets |
| `sonic-mod` | Câble de modulation |
| `sonic-param` | Paramètre lu dans un DataProvider, ou exposé au preset |
| `sonic-sequencer` | Horloge musicale : motifs en mini-notation joués sur des instruments, ou pas envoyés à un store |
| `sonic-sampler` | Joue des samples (URL, enregistrement en DataProvider), par nom ou chromatiquement |
| `sonic-audio-describe` | Découpe des sons et les décrit par des nombres (timbre, brillance, hauteur…) pour les ranger, les chercher, les jouer |
| `sonic-audio-analyser` | Niveaux, bandes, attaques, hauteur (note), tempo en DataProvider + texture pour `sonic-shader` |
| `sonic-mic` | Micro : source pour l'analyseur, un patch, un enregistreur (jamais vers les haut-parleurs sauf `monitor`) |
| `sonic-audio-input` | Module de patch : entrée externe (micro, vidéo, sampler…) ; un patch sans voix devient une chaîne d'effets |
| `sonic-midi` | Web MIDI : claviers et contrôleurs MPE en entrée, notes / CC / horloge vers des appareils |
| `sonic-audio-recorder` | Enregistre une source en prise (SonicMediaRef) rejouable par le sampler, téléchargeable |
| `sonic-audio-player` | Lecteur : lecture/pause, forme d'onde où l'on se déplace, temps |
| `sonic-audio-unlock` | Bouton « Activer le son » (caché une fois actif) ; `start="mic"` démarre aussi le micro |
| `sonic-audio-master` | Volume / muet du master |
| `sonic-modular` | Synthé modulaire : VCO, VCF, VCA, enveloppes, logique… reliés par des câbles |
| `sonic-modular-rack` | Façades du synthé modulaire : écrans, potards, prises et câbles |
| `sonic-modular-macros` | Macros du synthé modulaire : un potard ou un contrôle MIDI règle plusieurs potards (min, max, courbe). `focus` : une seule à la fois, en grand, entre ses deux extrêmes (sourd, clair) ; à ouvrir dans un `sonic-pop` plutôt qu'à laisser en permanence |
| `sonic-modular-ports` | Branchements du module choisi : appareil MIDI, machine Elektron, entrée audio, horloge suivie |
| `sonic-modular-screen` | Écran du synthé modulaire : ses modules d'image, commandés par les mêmes tensions que le son. DP `<id>State` : `{slow: true}` une seule fois, quand l'appareil rame encore à la définition la plus basse. Fond d'écran : `control="fond"`, DP `{photo: n}` : à chaque nouveau `n`, l'image en cours est recalculée aux pixels de l'écran (ou `width` × `height`) et publiée en PNG dans `<id>Photo` `{url, mime, width, height, n}` (pour `sonic-still`, `sonic-media-download`, `sonic-share`) ; rien pendant un enregistrement. Potard VIEW des dessins nés sans image : échelle (0,2 à 8), redessinée sans flou. Module SCREEN : palette accordée (PALETTE 1 à 6, 0 = couleurs d'origine, puis 48 palettes sous huit formes ; « encres » : trois encres tramées sur un papier, « indexées » : cinq couleurs, à préférer pour une image riche en teintes). Particules : GRAINS, FLOW, SWARM (nuée en formes 3D), SPARKS, RELIEF 3D, des filtres qui redessinent l’image reçue en grains. WORDS et SIGNS : un mot, ou un symbole ancien ou de lutte (paix, trois flèches, triskèle, labyrinthe, ouroboros…), choisi par la tension (huit pas par volt) et posé chaque fois ailleurs dans le cadre, à passer dans les autres modules. `life` dans le patch (true, ou l'identifiant d'un module dont la première sortie donne l'intensité du morceau, 0 à 1) : tous les réglages continus varient de quelques pour cent, sans arrêt, en suivant l'arc des phrases ; jamais la hauteur, les temps ni ce qui les commande. Chaque note a aussi sa force (donc l'ouverture du filtre) et sa durée, piquée, posée ou liée, pour les enveloppes et instruments déclenchés par NOTE : un motif de huit notes qui revient et se retouche. SECTION : SURPRISE pose des accidents sur les phrases (trou, voix seule, arrêt net, entrée en avance, écart par KEY, tempo retenu par TEMPO) ; relier TICK à la double croche et BAR à la mesure. JET : TINT et DRY BP font passer l'écho ou le coup dans un passe-bande tiré à chaque frappe. SCRATCH et PLATINE : HAND libre et TICK relié enchaînent des gestes variés sans rien dans MOVE. ART : un tableau du domaine public, choisi par la tension (huit pas par volt) : vingt-quatre œuvres par jour, tirées d'une liste (paysages, scènes, abstractions), prises sur Wikimedia Commons. À créditer : `photos` (title, by, license, url) dans la DP `<id>State` du `sonic-modular`. Hors ligne, des nuages la remplacent. Aiguillages d'image : SELECT IMG, SWITCH IMG, MATRIX IMG ; seule la branche choisie est calculée |
| `sonic-audio-load` | Charge du moteur audio (Render Capacity) en DataProvider |

## Le plus court : un preset

```json
{ "tagName": "sonic-patch", "attributes": {
  "id": "lead", "preset": "synth/lead", "params": "{\"cutoff\":1100}",
  "events": "game.notes", "trigger": "game.tick" } }
```

| Preset | Son | `params` |
|---|---|---|
| `synth/lead` | 2 scies désaccordées, filtre à enveloppe, délai | `cutoff`, `reso` |
| `synth/bass` | scie + sous-oscillateur, filtre résonant | `cutoff`, `reso` |
| `synth/pad` | nappe lente, LFO, chorus, réverb | `cutoff`, `attack` |
| `synth/pluck` | corde pincée | `cutoff`, `decay` |
| `synth/fm-bell` | cloche FM 2 opérateurs | `level` |
| `synth/chip` | impulsion 25 %, son 8 bits | `pw` |
| `synth/string` | corde Karplus-Strong (suit le bend MPE) | `decay`, `damp` |
| `synth/sync-lead` | synchro dure balayée par enveloppe (et par la pression), ladder | `sweep`, `cutoff` |
| `synth/acid` | scie dans un ladder résonant, enveloppe courte | `cutoff`, `reso`, `accent` |
| `drums/kick` `drums/snare` `drums/hat` | batterie de synthèse | — |
| `drums/kit` | `kick` (C2) `snare` (D2) `clap` (D#2) `hat` (F#2) `openhat` (A#2) | — |

## Jouer des notes

`events` désigne un DataProvider contenant une **liste d'événements** :

```json
[{ "note": "C4", "vel": 0.8, "durS": 0.4 }, { "note": "E4" }, { "sample": "kick" }]
```

| Champ | Rôle |
|---|---|
| `note` | `"A4"`, `"C#3"`, `"Bb2"` ou numéro MIDI |
| `sample` | Nom de pad (`drums/kit`, ou `sonic-voice sample="…"`) |
| `vel` | 0..1 (défaut 0.8) |
| `durS` | Durée en s (défaut : attribut `dur-s` du patch, 0.3) |
| `type` | `note` (défaut), `noteOn` (tenue jusqu'au `noteOff`), `noteOff`, `param` (`path`, `value`, `rampS`), `expr` (expressions d'une note tenue), `cc` (vers un appareil MIDI : `cc`, `value` 0..1) |
| `bend`, `pressure`, `timbre` | Expressions : bend en demi-tons, pression et timbre 0..1 (valeurs initiales d'un `noteOn`, ou mises à jour avec `type: "expr"`) |
| `ch` | Canal MIDI 1..16 (entrée MIDI, ou sortie vers un appareil) |
| `id` | Dédoublonnage : un id déjà joué est ignoré |
| `when` | Instant audio précis (séquenceur) ; passé de plus de 50 ms = ignoré |

**Quand la liste est-elle jouée ?**
- Avec `trigger` (recommandé avec un `sonic-store`) : à chaque changement de la valeur de `trigger`. Un compteur incrémenté par le reducer suffit, même si la liste est identique (deux fois la même note).
- Sans `trigger` : quand le contenu de la liste change.

Reducer type :

```jsonata
$merge([$state, {"notes": [{"note": "C4"}], "tick": $state.tick + 1}])
```

La note jouée au moment même où l'utilisateur active le son n'est pas perdue : elle part dès que le moteur est prêt.

## Écrire un patch

```json
{ "tagName": "sonic-patch", "attributes": { "id": "warm", "events": "game.notes", "trigger": "game.tick" },
  "nodes": [
    { "tagName": "sonic-voice", "nodes": [
      { "tagName": "sonic-osc",    "attributes": { "name": "o1", "wave": "sawtooth", "detune": "-8" } },
      { "tagName": "sonic-osc",    "attributes": { "name": "o2", "wave": "square", "octave": "-1" } },
      { "tagName": "sonic-mixer",  "attributes": { "name": "mix", "in": "o1 o2", "levels": "0.5 0.35" } },
      { "tagName": "sonic-env",    "attributes": { "name": "fenv", "a": "0.01", "d": "0.4", "s": "0.2", "r": "0.4" } },
      { "tagName": "sonic-filter", "attributes": { "name": "flt", "in": "mix", "type": "lowpass", "freq-hz": "900", "q": "5" } },
      { "tagName": "sonic-env",    "attributes": { "name": "aenv", "a": "0.01", "d": "0.3", "s": "0.6", "r": "0.5" } },
      { "tagName": "sonic-vca",    "attributes": { "name": "amp", "in": "flt", "gain": "aenv" } },
      { "tagName": "sonic-mod",    "attributes": { "from": "fenv", "to": "flt.freq-hz", "amount": "2400" } },
      { "tagName": "sonic-mod",    "attributes": { "from": "voice.vel", "to": "flt.freq-hz", "amount": "600" } }
    ]},
    { "tagName": "sonic-lfo",    "attributes": { "name": "wob", "rate-hz": "0.4" } },
    { "tagName": "sonic-mod",    "attributes": { "from": "wob", "to": "o1.detune", "amount": "10" } },
    { "tagName": "sonic-delay",  "attributes": { "name": "dly", "time": "3/16", "feedback": "0.35", "mix": "0.25" } },
    { "tagName": "sonic-reverb", "attributes": { "name": "rev", "size-s": "2.2", "mix": "0.25" } },
    { "tagName": "sonic-param",  "attributes": { "to": "flt.freq-hz", "source": "game.cutoff", "ramp-s": "0.08", "min": "150", "max": "8000" } }
  ]}
```

### Règles

- **Dans `sonic-voice`** : modules recréés à chaque note. Sources implicites : `voice.pitch` (Hz de la note), `voice.gate` (0/1), `voice.vel`, `voice.note` (MIDI), `voice.rand` (0..1 tiré à chaque note), et les **expressions** qui bougent pendant la note : `voice.bend` (demi-tons), `voice.pressure` (0..1, aftertouch), `voice.timbre` (0..1, CC74 en MPE). Le bend s'applique tout seul aux oscillateurs qui suivent la note ; pression et timbre se branchent avec `sonic-mod` (`from="voice.pressure" to="flt.freq-hz" amount="2000"`).
- **Hors de `sonic-voice`** : modules créés une fois (LFO communs, effets). `voices` = somme des voix ; le premier effet global la reçoit automatiquement.
- **Audio** : `in="o1 o2"` (plusieurs = somme). Sans `in` : entrée = module audio précédent. Un `sonic-mixer` sans `in` prend toutes les sources précédentes non utilisées.
- **Sortie** : dernier module audio de la voix (ou `out` sur `sonic-voice`) ; dernier module global (ou `out` sur le patch).
- **Modulation** : `sonic-mod from="fenv" to="flt.freq-hz" amount="2400"` ajoute `source × amount` à la valeur du paramètre, dans ses unités (Hz, cents…). `curve="exp"` (vers `freq-hz` d'un oscillateur, d'un filtre, d'un ladder ou d'une corde Karplus) : `amount` en demi-tons. Raccourci : un paramètre modulable peut recevoir un nom (`gain="aenv"`) ou `freq-hz="voice.pitch"`.
- Un module global peut moduler une voix (LFO commun), pas l'inverse.
- **Boucles** autorisées seulement à travers un `sonic-delay`.
- **Noms** (`name`) locaux au patch ; seul le patch a un `id`.
- **Kit** : plusieurs `sonic-voice`, chacun avec `sample="kick"` et/ou `note="C2"` ; un seul peut rester sans clé (voix par défaut). Une voix à clé garde sa propre hauteur (`freq-hz` fixe).

### Modules

| Module | Paramètres (défaut) — *modulables en italique* |
|---|---|
| `sonic-osc` | `wave` (sawtooth : sine square sawtooth triangle pulse), *`freq-hz`* (voice.pitch), *`detune`* (0, cents), `octave`, `semi`, `pw` (0.5, pulse), `harmonics` (`"1 0.5 0.33"` → forme sur mesure), *`level`* (1), `fm` (module modulateur), `fm-amount` (200 Hz), `sync` (nom d'un autre `sonic-osc` : synchro dure ¹) |
| `sonic-noise` | `color` (white pink brown), *`level`* |
| `sonic-mixer` | `levels` (`"0.6 0.4"`) |
| `sonic-filter` | `type` (lowpass highpass bandpass notch lowshelf highshelf peaking allpass), *`freq-hz`* (1200), *`q`* (1), *`gain-db`* |
| `sonic-vca` | *`gain`* (1) |
| `sonic-env` | `a` `d` `s` `r` (0.005, 0.1, 0.7, 0.2) |
| `sonic-lfo` | `wave`, *`rate-hz`* (2), `sync` (`1/8` : calé sur `bpm` du patch) |
| `sonic-shaper` | `curve` (soft hard fold bit), `drive` (2), `oversample` |
| `sonic-pan` | *`pan`* (-1..1) |
| `sonic-delay` | *`time`* (0.25 s ou `3/16`), *`feedback`* (0.35), `mix` (0.3), `tone` (6000 Hz) |
| `sonic-reverb` | `size-s` (2), `damp` (0.5), `mix` (0.25) |
| `sonic-chorus` | *`rate-hz`* (0.8), `depth` (3 ms), `delay` (12 ms), `mix` (0.5) |
| `sonic-comp` | *`threshold-db`* (-18), *`ratio`* (4), *`knee`*, *`attack`*, *`release`* |
| `sonic-ladder` ¹ | *`freq-hz`* (1000), *`res`* (0.3 ; auto-oscillation vers 1), *`drive`* (1), *`detune`* |
| `sonic-fold` ¹ | *`amount`* (2, 0..12), *`bias`* (0), `mix` (1) |
| `sonic-karplus` ¹ | *`freq-hz`* (voice.pitch), *`detune`*, `decay` (1.5 s), `damp` (0.4), *`level`* |
| `sonic-resonator` ¹ | *`freq-hz`* (voice.pitch), *`detune`*, `q` (40), `partials` (`"1 2 3 4 5 6"`, jusqu'à 32), `gains` (défaut 1/√rang), `jitter` (0 cent : désaccord aléatoire de chaque partiel, tiré à chaque note), *`level`* — à exciter : bruit, `sonic-audio-input`… `partials`, `gains` et `q` se changent **pendant le jeu** (`sonic-param source="…"` avec une liste ou une chaîne `"1 2.76 5.4"`) sans recompiler : changer de corps (corde → cloche) ne reconstruit pas le patch |
| `sonic-grain` | `sample` (URL ou chemin DP d'une prise), `position` (0.5), `spread` (0.05), `size-s` (0.08), `density` (24 grains/s), `pitch` (0), `jitter` (0 demi-ton), *`level`* |
| `sonic-sample-osc` | `sample` (URL ou chemin DP d'une prise), `root` (C4 : note jouée à la vitesse d'origine), `freq-hz` (voice.pitch, ou Hz fixe), `semi` (0), *`detune`* (0, cents), `start` (0 s), `loop` (off ; présent, `on`), `loop-start` (0 s), `loop-end` (0 = fin), *`level`* |

¹ Processeur **AudioWorklet**, chargé une fois par page avant le premier son (le patch reste `idle` le temps du chargement). S'il est indisponible (navigateur, CSP), le module passe sur une version native approchée et l'état du patch le dit (`warnings`). Les modules qui suivent la note (`freq-hz="voice.pitch"`) suivent aussi le bend MPE.

**Granulaire** : `sonic-grain` découpe un son (URL `https:` / `blob:`, ou chemin DP d'un SonicMediaRef, par exemple une prise `takes.voix` de `sonic-audio-recorder` : une nouvelle prise remplace le son) en grains de `size-s` secondes, `density` fois par seconde, autour de `position` (0..1, ± `spread`). Dans une voix, la hauteur suit la note (C4 = vitesse d'origine). Tous ses réglages se changent pendant le jeu avec `sonic-param source="dp.pos"` ; le son est chargé une fois par page, partagé entre voix.

**Sample en oscillateur** : `sonic-sample-osc` joue un son entier (mêmes sources que `sonic-grain` : URL `https:` / `blob:` / `data:audio`, ou chemin DP d'un SonicMediaRef — une prise de `sonic-audio-recorder`, le même `ref` qu'un pad de `sonic-sampler`) à la vitesse qui donne la note de la voix : vitesse = fréquence de la note / fréquence de `root` (un sample enregistré en A4 joué en A5 va deux fois plus vite, une octave plus haut). Il se branche comme un oscillateur : filtre, enveloppe, LFO sur `detune` (vibrato), bend MPE. `loop` boucle entre `loop-start` et `loop-end` tant que la note est tenue (sinon le sample s'arrête à sa fin) ; `loop`, `loop-start` et `loop-end` se changent pendant le jeu (`sonic-param`). Le son est chargé une fois par page ; une note jouée avant la fin du chargement reste muette. Dans une voix à clé (`sample=` / `note=` sur `sonic-voice`), la note vaut C4 : garder `root="C4"` pour la vitesse d'origine.

```json
{ "tagName": "sonic-patch", "attributes": { "id": "voixpiano", "events": "jeu" }, "nodes": [
  { "tagName": "sonic-voice", "nodes": [
    { "tagName": "sonic-sample-osc", "attributes": { "name": "s", "sample": "takes.voix", "root": "A3", "loop": "on", "loop-start": "0.2", "loop-end": "0.6" } },
    { "tagName": "sonic-env", "attributes": { "name": "e", "a": "0.01", "r": "0.4" } },
    { "tagName": "sonic-vca", "attributes": { "gain": "e" } } ] } ] }
```

**Fichier des processeurs** : avec un bundler (le viewer Artefacts), il est servi à côté du code. Avec les bundles autonomes (`dist/creative-stack-audio.*.js`) il est embarqué en `data:` ; sous une CSP stricte (`script-src` sans `data:`), servir `dist/creative-stack-audio-worklet.js` (ou `src/addons/audio/worklet/processors.js` via jsDelivr) et appeler `AudioEngine.setWorkletUrl(url)` (ou `window.__creativeStackWorkletUrl = url` avant le chargement).
| `sonic-audio-input` | `source` (`#mic` : `#id` d'une source audio ; `in` : reçoit ce qui est routé vers le patch), *`level`* (1). Hors de `sonic-voice` uniquement |

**Traiter une entrée** : un patch peut n'avoir **aucun** `sonic-voice` s'il contient un `sonic-audio-input`. Il devient une chaîne d'effets toujours active (micro nettoyé avant enregistrement, voix passée dans un délai…). Avec des voix, l'entrée se mélange aux notes (`sonic-mixer` sans `in` prend `voices` et l'entrée). L'entrée se branche dès que la source est prête (micro activé, vidéo chargée) ; l'état du patch l'indique : `inputs: { "voix": true }`. `source="master"` est refusé (boucle). Un autre élément peut aussi envoyer son son au patch : `output="#fx"` (premier `sonic-audio-input` du patch).

```json
{ "tagName": "sonic-patch", "attributes": { "id": "clean", "output": "none" }, "nodes": [
  { "tagName": "sonic-audio-input", "attributes": { "name": "voix", "source": "#mic" } },
  { "tagName": "sonic-filter", "attributes": { "type": "highpass", "freq-hz": "110" } },
  { "tagName": "sonic-comp", "attributes": { "threshold-db": "-24" } } ] }
```

Micro + `output` autre que `none` = risque de Larsen sans casque : préférer `output="none"` et enregistrer / analyser `#clean`.

### `sonic-patch`

| Attribut | Rôle |
|---|---|
| `preset`, `params` | Patch de la bibliothèque et valeurs de ses paramètres exposés |
| `events`, `trigger` | DataProviders d'événements (voir plus haut) |
| `poly` (8), `steal` (oldest quietest same-note) | Polyphonie **stricte** : les voix en relâchement comptent. Une note déjà jouée qui revient relance sa voix (pas de doublon) ; au-delà de `poly`, la voix relâchée la plus ancienne part d'abord, puis une voix tenue selon `steal`. Les voix libérées s'éteignent en 12 ms (sans clic). Un événement en retard (fil principal occupé) est joué tout de suite jusqu'à 1 s de retard ; les `noteOff` sont toujours appliqués |
| `vel-sense` (0.6) | Part de la vélocité dans le volume |
| `gain` (0.6) | Volume du patch |
| `gain-ramp` (0.045) | Durée en secondes d'un changement de volume en direct (≈ 95 % atteint au bout de ce temps) : `8` fait monter un instrument doucement pendant 8 s |
| `bpm` (120) | Pour `time="3/16"` et `sync="1/8"` |
| `dur-s` (0.3) | Durée d'une note sans `durS` |
| `output` | `master` (défaut), `#id` d'un élément qui reçoit du son, `none` |
| `notes-map` | `{"kick": 36}` : noms → notes pour les événements `sample` |
| `prune` | Élagage par note des branches muettes (voir « Gros patches ») |
| `seed` | Graine des tirages aléatoires (`random`, `voice.rand`, `jitter`) |
| `control` | DP `{ preset, gain, gainRamp, bpm, params }` : prioritaire sur les attributs (clé absente = attribut). `gain` (0..4) s'applique en direct, sans couper les notes, en `gainRamp` secondes (0..120, sinon l'attribut `gain-ramp`) : une montée lente et une baisse rapide se choisissent à chaque écriture ; `preset` et `bpm` (1..999) recompilent ; `params` (`{ "cutoff": 900 }`) complète l'attribut `params` et s'applique en direct |
| `out-data-provider` | État publié (défaut `<id>State`) |

```json
{ "tagName": "sonic-patch", "attributes": { "id": "lead", "preset": "synth/lead", "control": "game.lead", "events": "game.notes" } }
```

```json
{ "game": { "lead": { "preset": "synth/pad", "gain": 0.4, "bpm": 96, "params": { "cutoff": 1200 } } } }
```

**État publié** : `{ status: "idle" | "ready" | "error" | "unsupported", error, preset, gain, bpm, params, voices, played, inputs, errors, warnings }`. `error` est la première erreur (`null` sans erreur) ; `preset`, `gain`, `bpm`, `params` sont les valeurs effectives. `idle` = en attente du premier geste. Les erreurs (module inconnu, paramètre inexistant, boucle sans délai…) rendent le patch muet ; les avertissements (valeur invalide, attribut inconnu) sont ignorés et le patch joue.

### `sonic-param`

`to="flt.freq-hz"` + au choix `source="game.cutoff"` (DP, rampe `ramp-s`, bornes `min` / `max`), `expose="cutoff"` (réglable par `params` du patch), `value="900"`. Un paramètre non modulable (`a`, `d`, `wave`…) s'applique aux notes suivantes.

Cibles particulières :
- `to="vib.amount"` / `to="vib.depth"` : un **câble nommé** (`sonic-mod name="vib"`). `amount` remplace la quantité (mêmes unités, demi-tons en `curve="exp"`), `depth` la multiplie (défaut 1). Plusieurs câbles peuvent porter le même nom : un seul `depth` règle tout le groupe (matrice d'expression : une case = un nom). Suivi pendant les notes tenues, sans nœud supplémentaire.
- **Câble multi-source** : `sonic-mod name="cBr" from="sV sZ sY" to="of.freq-hz" amount="48" curve="exp"` crée un câble par source (même cible, même `amount`) ; `sonic-param to="cBr.depth" source="jeu.cBr"` avec une **liste** `[0.5, 0, 0.3]` dose chaque source (rang absent = 0, élagué avec `prune`), un nombre seul les dose toutes. Une ligne de matrice d'expression (un paramètre × tous les gestes) tient en deux nœuds.
- `to="flt.active"` : `false` / `0` retire le module **et tout ce qui ne nourrit que lui** des notes suivantes (aucun calcul). Aussi en attribut : `<sonic-filter active="false">`. Modules de `sonic-voice`.

**Aléa par note** : `random="0.1"` (±10 % de la valeur) et/ou `random-abs="15"` (± 15 unités : cents, Hz…), tirés à chaque note, pour chaque voix, et gardés pendant la note (un réglage changé pendant la note garde l'écart de la voix). Marche sur les paramètres modulables comme sur les autres (`a`, `d`, `q`…). Avec `seed` sur le patch, la suite de tirages est reproductible. Sans `source` ni `value`, la valeur de base reste celle du module :

```json
{ "tagName": "sonic-param", "attributes": { "to": "env.d", "random": "0.2" } }
```

## Gros patches : graphe construit à la note

Une voix est un graphe WebAudio **créé à chaque note** : son coût (temps de création, calcul audio) est celui des modules qui atteignent la sortie de la voix. Les modules débranchés ne sont jamais construits. Pour un patch très paramétrable (sources au choix, matrice de modulation, plusieurs corps) :

- `sonic-patch prune` : un `sonic-vca` dont le `gain`, ou une source dont le `level`, vaut 0 sans modulation, et un câble nommé de `depth` (ou `amount`) 0 ne sont pas construits, ni ce qui ne nourrit qu'eux. Une valeur remontée pendant une note tenue vaut pour la note suivante.
- Choisir une branche avec `active` plutôt qu'avec un gain à 0 quand elle doit disparaître même sans `prune`.
- Matrice de modulation : `sonic-mod name="pz"` + `sonic-param to="pz.depth"` au lieu d'un `sonic-vca` par case.
- Changer de corps par `partials` / `gains` du résonateur plutôt que par des gabarits de patch.
- `sonic-audio-load` pour mesurer le résultat.

## Séquenceur (`sonic-sequencer`)

Horloge calée sur l'audio (ordonnancement anticipé : précision à l'échantillon, mesurée à 0,1 ms près). Deux usages, cumulables :

**Direct** — `pattern` joue des lignes sur des instruments désignés par leur `id` (`sonic-patch`, `sonic-sampler`) :

```json
{ "tagName": "sonic-sequencer", "attributes": {
  "id": "seq", "bpm": "112", "swing": "0.1", "control": "game.transport",
  "pattern": "{\"kit\":{\"kick\":\"x...x...x...x...\",\"snare\":\"....x.......x...\",\"hat\":\"[..x.]*4\"},\"bass\":{\"notes\":\"0 ~ 0 [2 4]\",\"scale\":\"a2:minor-pentatonic\"},\"lead\":\"<c5 e5 g5 [a5 g5]>\"}" } }
```

- Clé de premier niveau = `id` de l'instrument.
- Valeur chaîne = ligne de notes. Valeur objet : `notes` (ligne de notes) et/ou des lignes de pads (`"kick": "x..."` envoie `{ sample: "kick" }`), plus `scale` (`"a:minor-pentatonic"`, `"c3:dorian"`…), `octave`, `vel` (0.8), `gate` (part de la case tenue, 0.9), `transpose`.

**Store** — `store="life"` envoie à chaque pas, en avance de `lookahead-ms` (100), l'action `{ type: "step", payload: { step, beat, bar, phase, when, bpm } }`. Le reducer écrit des notes avec ce `when` dans un DataProvider lu par un instrument (`events`) : la musique calculée tombe exactement sur le temps. Le reducer doit répondre en moins de `lookahead-ms` (augmenter `budget-ms` du store et `lookahead-ms` pour un reducer lourd).

**Horloge externe** : `sync="#midi"` (un `sonic-midi`) : Start / Continue / Stop, tempo mesuré et phase viennent de l'appareil (Elektron, DAW…). La phase est recalée à chaque temps ; l'état publie `sync: { source, locked, driftMs }`. Sans horloge reçue, `playing` / `control` marchent comme d'habitude.

**Pilotage** : `control` (DP) `{ playing, bpm, swing, seed, pattern, beats, stepsPerBeat }` ; attributs `playing`, `bpm`, `swing`, `seed`, `beats` (4), `steps-per-beat` (4). Le tempo change sans saut. Le séquenceur démarre au premier geste si `playing` est vrai. `beats` (1..16) et `stepsPerBeat` (1..12) de `control` recouvrent les attributs tant que la clé est présente (clé retirée : retour à l'attribut).

**État** (`out-data-provider`, défaut `<id>State`) : `{ status, playing, bpm, swing, seed, beats, stepsPerBeat, step, beat, bar, phase, sync, errors, warnings }`, publié quand le pas est **entendu** (latence de sortie comprise).

### Mini-notation

Une ligne décrit **une mesure** ; ses éléments se partagent le temps.

| Écriture | Sens |
|---|---|
| `x...x...x...x...` | grille : un caractère par pas (`x` frappe, `X` accent, `.` silence) |
| `c4 e4 g4 b4` | 4 notes réparties sur la mesure |
| `c4 [e4 g4]` | sous-division |
| `~` ou `.` | silence |
| `c4 - e4 _` | `-` / `_` prolongent l'élément précédent |
| `<c4 e4 g4>` | alternance : un élément par mesure |
| `x*4` `[x .]*2` | répétition dans la case |
| `c4!3` | duplication en 3 cases |
| `c4@3 e4` | poids (c4 dure 3 fois plus) |
| `x?0.3` | probabilité (défaut 0.5), tirage déterministe : même `seed`, même musique |
| `x(3,8)` `x(3,8,2)` | rythme euclidien (k frappes sur n pas, rotation à gauche) |
| `[c4, e4, g4]` ou `c4+e4+g4` | accord |
| `0 2 4 7` | degrés de `scale` (sinon notes MIDI) |

Une grille plus courte que la mesure ne se répète pas (`..x.` = une frappe au 3e quart) ; pour répéter : `[..x.]*4`.

## Sampler (`sonic-sampler`)

```json
{ "tagName": "sonic-sampler", "attributes": {
  "id": "drums",
  "samples": "{\"kick\":\"https://exemple.org/kick.wav\",\"snare\":{\"url\":\"https://exemple.org/snare.wav\",\"gain\":0.8},\"voix\":{\"ref\":\"rec.last\",\"root\":\"C4\"}}",
  "choke": "[[\"hat\",\"openhat\"]]" } }
```

- Sources : URL `https:`, `blob:`, `data:audio/…` ou relative ; ou `ref` = DataProvider contenant un `SonicMediaRef` (`{ url }`), par exemple un enregistrement.
- Par sample : `gain`, `pan`, `pitch` (demi-tons), `root` (note de référence pour jouer chromatiquement), `start`, `end` (s), `loop`, `reverse`, `gate` (couper à la fin de la note ; sinon le sample est joué en entier).
- Événements : `{ sample: "kick" }`, ou `{ note: "E4" }` (sample `chromatic`, sinon le premier qui a un `root` ; `notes-map` pour associer des notes à des noms).
- `choke` : groupes où jouer un sample coupe les autres (charleston ouvert / fermé).
- `control` (DP) `{ gain, choke, chromatic }` : prioritaire sur les attributs (clé retirée : retour à l'attribut). `gain` (0..4) s'applique en direct sans couper les voix ; `choke` remplace les groupes de l'attribut ; `chromatic` choisit le sample joué par `{ note }`.
- Mêmes `events` / `trigger` / `output` que `sonic-patch`. État : `{ status, error, loaded, total, samples, empty, voices, played, errors, gain, choke, chromatic }` (`error` : première erreur ou `null`, liste complète dans `errors` ; `gain`, `choke`, `chromatic` : réglages effectifs) ; `empty` liste les samples `ref` encore vides (pad pas encore enregistré, sans bloquer `ready`). Les samples sont décodés avant même le premier geste ; une nouvelle prise écrite dans le `ref` remplace le son du pad.

## Décrire des sons (`sonic-audio-describe`)

```json
{ "tagName": "sonic-audio-describe", "attributes": { "source": "depart, fichier", "add": true, "slice": "onset", "out-data-provider": "sons", "samples-provider": "morceaux", "state-provider": "analyse" } }
{ "tagName": "sonic-sampler", "attributes": { "id": "joueur", "samples-provider": "morceaux" } }
```

- `source` : DataProviders séparés par des virgules (adresse, `{ url, name }` d'un fichier ouvert ou d'une prise, liste). `add` garde les sons déjà reçus.
- `slice` : `none` (un son par fichier), `onset` (un par attaque, `threshold` 1,5 : plus haut = moins de morceaux), `fixed` (réguliers). `slice-s` : longueur (`fixed`) ou plafond (`onset`), 1 s. `max-sounds` 300 (1000 au plus).
- Lignes : `{ id, name, url, start, end, duration, loudness (dB), brightness 0..1, noise 0..1, tonal 0..1, pitch (MIDI ou null), attack (s), timbre [12] }`, à donner à `sonic-cluster` (addon predict).
- `samples-provider` : `{ id: { url, start, end } }`, à jouer par `{ "sample": id }`.
- `control` : compteurs `undo` (dernier fichier), `clear`, et les réglages ; `params` : `{ slice, sliceS, threshold, maxSounds }`.

## Analyseur (`sonic-audio-analyser`)

```json
{ "tagName": "sonic-audio-analyser", "attributes": { "id": "spectre", "source": "master", "bands": "16", "rate": "30" } }
```

- `source` : `master` (défaut) ou `#id` d'un patch / sampler (suivi même si le patch est recompilé).
- État (`out-data-provider`, défaut `<id>State`) : `status` (`idle | waiting-source | ready | unsupported | error`), `error`, `rms`, `peak`, `db`, `bands` (0..1, échelle log 40 Hz – 16 kHz), `centroidHz`, `onset` (attaque à cette mise à jour), `onsetCount` (compteur, utilisable comme `trigger`), `pitchHz` (avec l'attribut `pitch`), `settings` (réglages effectifs).
- **Texture** : `sonic-shader channel0="#spectre"` reçoit une image de 512 × 2 (ligne du haut : spectre, ligne du bas : forme d'onde). Dans le shader : `texture(iChannel0, vec2(x, 0.25)).r` pour le spectre, `vec2(x, 0.75)` pour l'onde.
- `fft` (2048), `smoothing` (0.7), `onset-threshold` (1.5).
- **Réglages en direct** : `params="ana"` (DP) `{ bands, fft, smoothing, pitch, onsetThreshold, rate }`, prioritaire sur les attributs (clé absente = attribut). L'analyseur est reconfiguré sans être recréé : la source reste branchée et le son n'est pas touché. Bornes : `bands` 1..64, `fft` 256..8192 (arrondi à une puissance de 2), `smoothing` 0..0.99, `onsetThreshold` 0.1..20, `rate` 1..120.

```json
{ "tagName": "sonic-audio-analyser", "attributes": { "id": "spectre", "source": "#lead", "params": "reglages.analyse", "out-data-provider": "spectreState" } }
```

### Analyse musicale (`features`)

Désactivée par défaut (rien n'est calculé) ; `features="pitch onset tempo"` (une, deux ou les trois) ajoute à l'état :

- **`pitch`** : `{ hz, note, midi, cents, clarity }` (ex. `{ hz: 440, note: "A4", midi: 69, cents: 0, clarity: 0.98 }`), ou `null` en silence, sur du bruit ou un son peu net (`clarity` < 0,6). Algorithme YIN sur la forme d'onde, 50 Hz – 2 kHz, une estimation par publication (`rate`). Une voix seule, pas un accord. `pitchHz` reprend `pitch.hz` (sauf avec l'attribut historique `pitch`, qui garde son estimateur).
- **`attack`** : `{ count, lastOnsetAt, strength }` — attaques par flux spectral (hausse du spectre d'une image à l'autre) au-dessus d'un seuil adaptatif : médiane des 500 dernières ms × `onset-threshold` (1.5), 80 ms au moins entre deux attaques. `count` sert de `trigger`, `lastOnsetAt` est en ms (horloge `performance.now`, comme le `t` des actions de store), `strength` 0..1 (0,5 = deux fois le seuil). Analysé à chaque image, pas seulement aux publications. Chaque attaque part aussi en action `{ type: "audio:onset", payload: { count, strength, at } }` vers le store `target`. (`onset` / `onsetCount` historiques restent calculés à part, au rythme des publications.)
- **`tempo`** : `{ bpm, confidence, beat, phase }` — autocorrélation de la fonction d'attaque sur les 8 dernières secondes (60..200 BPM ; quand la pulsation deux fois plus rapide est aussi nette, elle l'emporte), réestimée toutes les 250 ms. `bpm` reste `null` les ~3 premières secondes ; `confidence` 0..1 (sous 0,1 le tempo n'est pas mis à jour) ; `beat` compte les temps, `phase` 0..1 avance dans le temps courant (0 = sur le temps). Chaque temps part en action `{ type: "audio:beat", payload: { beat, bpm, confidence, at } }` vers `target`.

```json
{ "tagName": "sonic-audio-analyser", "attributes": { "id": "oreille", "source": "#mic", "features": "pitch onset tempo", "target": "jeu" } }
```

Lecture : `oreilleState.pitch.note`, `oreilleState.tempo.bpm`, `oreilleState.attack.count`. Testé sur signaux synthétiques (sinus, clics) uniquement, pas sur de la musique réelle ni un vrai micro : tempo et attaques dépendent du mixage (une batterie nette marche mieux qu'une nappe).

## Micro (`sonic-mic`)

```json
{ "tagName": "sonic-mic", "attributes": { "id": "mic", "control": "game.mic" } }
```

- Démarrage : un clic sur `sonic-audio-unlock start="mic"` (active le son **et** le micro en un geste), `sonic-media-start for="mic"`, `autostart` (premier geste), `active` ou DP `control` `{ active, monitor, gain, deviceId, echoCancellation, noiseSuppression, autoGain, rate }`. Jamais au chargement.
- Les réglages de `control` recouvrent les attributs tant que la clé est présente (clé retirée : retour à l'attribut). `gain` (0..4), `monitor` et `rate` (0..60) s'appliquent en direct ; `deviceId`, `echoCancellation`, `noiseSuppression`, `autoGain` rouvrent le flux proprement s'il est actif (une seule réouverture par écriture), sinon sont gardés pour la prochaine ouverture.
- `monitor` : écouter le micro dans les haut-parleurs (risque de Larsen sans casque). Par défaut, le micro ne sort **pas** vers le master : il sert de source (`sonic-audio-analyser source="#mic"`, futur enregistreur).
- `echo-cancellation`, `noise-suppression`, `auto-gain` : désactivés par défaut (son brut, pour la création) ; `gain` ; `device-id`.
- État (`<id>State`) : `{ status: idle | requesting | ready | denied | error | unsupported, error, active, rms, peak, db, monitor, deviceId, devices, settings }` (`settings` : réglages effectifs `{ monitor, gain, deviceId, echoCancellation, noiseSuppression, autoGain, rate }`). `rms` / `db` à `rate` mises à jour par seconde (15).
- Avec l'analyseur : `pitchHz` (attribut `pitch`) pour un accordeur ou un jeu chanté, `onsetCount` pour des claquements de mains.

## MIDI (`sonic-midi`)

```json
{ "tagName": "sonic-midi", "attributes": { "id": "midi", "mpe": "", "target": "#voix", "store": "jam", "output": "digitone", "clock-out": "#seq" } }
```

Accès demandé **sur geste** seulement (`sonic-media-start for="midi"`, `sonic-audio-unlock start="midi"`, `autostart`, `active`, DP `control`), jamais de SysEx. Le document déclare `"capabilities": ["midi"]`.

### MIDI et entrée audio

```json
{ "tagName": "sonic-midi", "attributes": { "id": "midi" } },
{ "tagName": "sonic-mic", "attributes": { "id": "mic" } },
{ "tagName": "sonic-modular", "attributes": { "id": "moteur", "rack": "rack", "midi": "#midi", "input": "#mic" } },
{ "tagName": "sonic-modular-ports", "attributes": { "engine": "#moteur", "midi": "#midi", "mic": "#mic", "target": "rack", "notice-provider": "info" } }
```

Vidéo d'un morceau : `sonic-media-recorder video-source="#ecran" audio-source="master" container="mp4" control="film" id="camera"`, où `film` = `{recording: true, width: 720, height: 1280, maxS: 30}` ; l'écran tient cette taille pendant la prise. `sonic-audio-recorder source="master" format="wav"` pour le son seul.

Autre langue : `words="mots"` sur `sonic-modular-rack`, `sonic-modular-macros` et `sonic-modular-ports` nomme un DataProvider `{"texte français": "traduction"}` (`{"Filtre": "Filter", "Bruit": "Noise", "Piste %": "Track %"}`, `%` = valeur). Clés : noms et descriptions des modules (`defs.ts`), noms des macros, boutons et messages (`macros.ts`, `ports.ts`). Un texte absent reste en français ; vider le DataProvider revient au français, sans toucher au son.

Famille `io` : `ain` (AUDIO IN), `nin`, `cin`, `bin`, `kin` (notes, contrôle, molettes, horloge reçus), `nout`, `cout`, `bout`, `pout`, `kout` (envoyés).

- Le store range l'action `ports` dans `rack.ports` : `{ sync, in, out, mic }`. `sync: true` : les modules CLOCK suivent l'horloge MIDI reçue (départ, tempo, arrêt) ; tant qu'aucun départ n'est reçu, ils gardent leur tempo. L'action `knobs` `{ id, p }` complète les réglages d'un module.
- NOTE OUT joue une note à chaque porte ; porte tenue, il suit la hauteur. CC OUT n'envoie que les changements, une valeur toutes les 8 ms au plus ; `msb` ≥ 0 : NRPN. CLOCK OUT part sur un premier temps, après avoir mesuré le tempo.
- NOTE IN : `of` voix jouées à tour de rôle, le module rend la voix `v`. Un accord de trois notes demande trois modules (`v` 1, 2, 3 ; `of` 3).
- Les messages partent à l'instant où le son correspondant s'entend, retard de l'appareil compris.
- Machines Elektron (`modular/elektron-data.ts`) : tables de [midi.guide](https://midi.guide), Pencil Research et contributeurs, adaptées, sous licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Citer la source là où elles sont montrées ; `sonic-modular-ports` le fait.

**Entrée**
- `input` : `all` (défaut), `none`, `first` ou un morceau de nom (`linnstrument`) ; `channel` : `all` ou `1..16` ; `transpose`.
- `target="#voix #kit"` : les notes jouent directement sur ces instruments (`noteOn` / `noteOff`, sans passer par un store : latence minimale). Pitch bend, pression (canal ou polyphonique) et CC74 arrivent en événements `expr` : dans un patch, `voice.bend`, `voice.pressure`, `voice.timbre` ; dans un sampler, le bend désaccorde la lecture.
- `in-map="jeu.carte"` : DP d'un tableau de 128 entrées qui remplace chaque note reçue (après `transpose`) par la note jouée : un numéro, une liste (`[62, 65]` : note aimantée + harmonie) ou `-1` / `null` (ignorée, par exemple une zone d'accords traitée par le store). Une entrée absente joue la note telle quelle. Les notes jouées sont retenues au noteOn : noteOff, bend, pression et timbre de chaque doigt suivent la même note même si la carte change (accord suivant) pendant qu'elle est tenue. Un réducteur peut ainsi corriger les notes sans perdre l'expression MPE par note : il calcule la carte, `sonic-midi` joue.
- `mpe` : un canal par note (zone basse, canal maître 1 ; `mpe-master="16"` pour la zone haute) ; bend ±48 demi-tons par note (`bend-range`), ±2 sur le canal maître. Sans `mpe`, bend / pression d'un canal touchent toutes ses notes (`bend-range` 2).
- `store="jam"` : chaque message devient `{ type: "midi" (action-type), payload: { kind: "noteOn" | "noteOff" | "cc" | "program" | "start" | "stop" | "beat", ch, note, name, vel, cc, value, beat, bpm } }`. Pas d'horloge à 24 ppq dans le store : un `beat` par noire.
- État (`<id>State`) : `{ status, error, inputs, outputs, input, output, held: [{ note, name, ch, vel, bend, pressure, timbre }], last, notes (compteur), sent, cc: { "74": 0.5 }, bend, pressure, program, clock: { running, bpm, ticks, beat }, settings: { transpose, bendRange, offsetMs, durS } }`. Valeurs continues publiées au plus `rate` fois par seconde (30).

**Sortie** — `output` : vide (aucune, défaut), `first`, `all` ou morceau de nom ; `out-channel` (1).
- C'est un **instrument** : `sonic-sequencer pattern='{"midi": "c3 ~ e3 g3"}'` joue sur l'appareil, horodaté au son près (même ancre que l'audio) ; ou `events` / `trigger` comme un patch. `ch` dans un événement choisit le canal, `notes-map` associe des pads à des notes.
- `cc-out="knobs"` : DP `{ "74": 0.5, "71": 0.2 }`, chaque valeur changée (0..1) part en CC (pas les valeurs initiales).
- `clock-out="#seq"` : horloge 24 ppq + Start / Stop calée sur le séquenceur (la machine suit le tempo et la mesure de la page). `offset-ms` compense la latence d'un appareil.
- `control` (DP) : `{ active, input, output, channel, outChannel, program, panic: compteur, transpose, bendRange, offsetMs, durS }` — `panic` coupe toutes les notes (CC 123 sur les 16 canaux). `transpose` (-48..48), `bendRange` (0..96, 0 = automatique), `offsetMs` (-1000..1000) et `durS` (0.01..60, durée des notes envoyées sans `durS`) recouvrent les attributs tant que la clé est présente (clé retirée : retour à l'attribut) ; une note tenue garde la note jouée à son noteOn.

## Lecteur (`sonic-audio-player`)

Pour écouter un son enregistré ou reçu (vocal, prise, fichier) : bouton lecture / pause, forme d'onde dessinée à partir du son (la partie jouée prend la couleur d'accent), déplacement en touchant ou en glissant sur l'onde (le défilement vertical de la page reste possible) ou aux flèches du clavier, temps écoulé puis durée. Le moteur audio est déverrouillé au clic sur lecture ; lancer un lecteur met les autres en pause.

```json
{"tagName": "sonic-audio-player", "attributes": {"src-from": "prises.voix", "label": "Ta prise"}}
```

Dans une liste (un lecteur par message) : `{"tagName": "sonic-audio-player", "attributes": {"data-bind": "", "::media": "$url", "label": "Vocal"}}`. Couleurs : `--sonic-player-accent` (partie jouée et bouton), `--sonic-player-wave` (reste de l'onde), `--sonic-player-ink` (icône), `--sonic-player-text` (temps), dans `style`.

## Enregistreur (`sonic-audio-recorder`)

```json
{ "tagName": "sonic-audio-recorder", "attributes": { "id": "rec", "source": "#mic", "control": "poche.rec", "max-s": "6" } }
```

- `source` : `#mic` (défaut), `#id` d'une source audio (patch, sampler, vidéo `audio-out`) ou `master` (tout ce qu'on entend).
- Pilotage : DP `control` `{ recording: true | false, target: "takes.A" }`. Passer `recording` à `true` démarre une prise (dès que la source est prête : `sonic-mic control` peut lire le même DP avec `active`, un seul bouton suffit), `false` l'arrête ; `max-s` (30) l'arrête de lui-même. Chaque prise est écrite dans `target` (sinon `take-provider`).
- Prise = SonicMediaRef `{ url, mime, durS, size }` (WebM/Opus, ou MP4 sur Safari) : rejouable par `sonic-sampler` (`{"A": {"ref": "takes.A"}}`), téléchargeable avec `sonic-media-download source="recState.last"`.
- `max-takes` (8) : prises gardées en mémoire, les plus anciennes sont libérées.
- État (`<id>State`) : `{ status: idle | waiting-source | ready | recording | error | unsupported, error, recording, elapsedS, last, takes }`.
- Avec un store qui inverse `recording` à chaque clic : si `max-s` a coupé la prise, le clic suivant remet `false` (sans effet) ; prévoir un `max-s` confortable.

## Synthé modulaire (`sonic-modular`, `sonic-modular-rack`)

Des modules élémentaires, une fonction chacun, reliés par des câbles. Tout est calculé échantillon par échantillon
dans un seul AudioWorklet : changer un câble ou un potard ne coupe pas le son, et les boucles sont permises
(un échantillon de retard). 128 modules au plus.

Pour composer : `chord` donne la basse et trois notes d'un accord de la gamme (voix serrées dans une même octave,
elles bougent peu d'un accord à l'autre) ; `near` pose une mélodie sur ces notes, à chaque top (`FREE` : part laissée
libre) ; `form` ouvre et ferme quatre voies, étape par étape. Exemple : `clock.obar` → `count` → `seq` → `chord`.

```json
{ "tagName": "sonic-modular", "attributes": { "id": "moteur", "rack": "rack" } },
{ "tagName": "sonic-modular-rack", "attributes": { "engine": "#moteur", "rack": "rack", "target": "rack", "arrange": true } }
```

Le DataProvider `rack` est un store :

```json
{ "modules": [ { "id": "1", "type": "vco", "p": { "freq": -12 } }, { "id": "2", "type": "out", "p": {} } ],
  "cables": [ { "from": "1.osaw", "to": "2.l" } ],
  "playing": true, "selected": "" }
```

- Sons du dehors : `smp` (coupé sur ses attaques ; sans câble sur TRIG il tourne en boucle, et sous 50 ms (LEN jusqu'à 2 ms) la boucle devient un oscillateur accordé, à niveau égal : 0,00382 s = do du VCO à 0 V), `cloud` (grains stéréo), `scrat` (la tension MOVE tient le disque). Réglages `kind` (famille, 0..12 : voix, cloches, oiseaux, trains, marché, machines, rue, jeux, matières, bêtes, eau, 78 tours, discours) et `n` (prise, 0..999) : le composant prend un enregistrement du domaine public sur archive.org, en garde 12 s, mono, à niveau égal, et l'envoie au processeur. Prises 0..899 : liste vérifiée (`takes.ts`), quelques secondes ; 900..999 : recherche en direct, plus lente ; muet en attendant ou hors ligne. L'état publie `samples` (`[{ title, by, url }]`, à créditer) et `loading` (sons en route). Un instrument enregistré : `play` (JOUÉ, en tête de la famille) : batteries, basse, guitare, piano électrique, piano droit, vibraphone, saxophone ; TRIG frappe, V/OCT choisit la prise la plus proche (sans câble, la prise telle quelle), VEL ou FORCE sa force, HUMAN l'écart d'une frappe à l'autre. Sources et licences dans `modular/played.ts`.
- `chant` : fait chanter une voix parlée (mêmes `kind` et `n` que `smp`, discours par défaut). Un front sur TRIG chante la syllabe suivante, étirée jusqu'au coup d'après (HOLD), à la hauteur de V/OCT repliée dans la voix ; SING haut laisse partir les phrases ; une phrase commencée va toujours au bout (`robot` aussi). VIBRATO amène vibrato et tremolo sur les notes tenues. AUTOTUNE va de la voix parlée à la note tenue droite, GLIDE lisse les passages. `robot` : une voix calculée dit un texte (`p.text`, 200 caractères, français ou anglais selon `lang`), une syllabe par front sur TRIG, à la hauteur de V/OCT ; sans câble sur TRIG elle parle seule à RATE syllabes par seconde. `canto` : le phrasé d'une voix (CLK en doubles croches, BAR, trois notes d'accord) ; attend WAIT mesures, lance une phrase au premier temps d'un groupe de TURN mesures, laisse répondre les instruments, joue des rythmes écrits selon STYLE ; LEN donne la durée de la note à `robot` et `chant`. `hands` : claps, claquements de doigts ou guiro, refaits à chaque coup ; HANDS compte les mains (ou serre les encoches du guiro). `ride` : cinq sons, chacun ramené lentement au volume voulu (en dB), mesuré seulement quand il joue.
- De vrais chanteurs : cinq femmes et cinq hommes, cinq voyelles tenues chacun (VocalSet, Wilkins, Seetharaman, Wahl et Pardo 2018, CC BY 4.0, à créditer). `vocal` (VOCALISE) a les mêmes prises que `chant` (TRIG, V/OCT, SING, LEN) et chante une syllabe par coup (MOT : Ah, Ma no, Ya yo, Wa, Ouh, Libre) à l’octave où la VOIX choisie est chez elle. `choeur` (CHŒUR) reçoit les notes d’un accord (A, B, C, LOW) et une porte (ON, ouverte si rien n’y est branché) : quatre pupitres, chacun va à la note la plus proche ; sorties OUT (mono), L et R. Sons chargés au premier usage (220 Ko par banque), refaits par `scripts/bake-voix.py`.
- Voix générée à partir d'un texte : `voice="voix-legere voix"` sur `sonic-modular` donne un ou plusieurs raccourcis (le suivant prend le relais si le premier ne marche pas sur l'appareil) de modèle `text-to-speech` du service `hugging-face-infer` (Supertonic 2, français et anglais). ROBOT avec un réglage VOIX autre que Robot, et les phrases de synthèse de SINGER, sont alors chantés par cette voix. Rien ne se télécharge sans accord : `voice-control` est un DataProvider `{yes, no}` de compteurs, et l'état publie `voice: {phase, percent, mb, wanted, busy, round, why}` (`off`, `ask`, `no`, `get`, `wake`, `ready`, `error`). Sans accord, pendant le téléchargement ou en cas de panne, le robot et les phrases enregistrées chantent.
- `grano` : le son qui entre est écrit sur cinq secondes, relu par vingt grains stéréo au plus. POS recule dans le passé, SHAPE va de l'attaque franche au grain renversé, JUMP saute d'octave ou de quinte, FDBK réinjecte, GEL arrête l'écriture, TRIG lance un grain par front (DENS ne compte plus). `tie` : lie une partie des notes d'une boucle à la suivante (porte tenue, sans nouvelle attaque) ; mettre une enveloppe à palier derrière. `glide` : certaines notes de la boucle partent de la hauteur précédente et glissent vers la leur, l'attaque reste. `platin` : grave le son qui entre ; MAIN haute, MOVE (-1 à 1) fait avancer et reculer le disque, CUT ferme le fondu.
- Prises : `id.entrée` (`voct`, `in`, `gate`…) et `id.osortie` (sorties préfixées par `o`). Une entrée n'a qu'un câble ; mélanger = `mix` ou `sum`.
- Un potard absent de `p` prend sa valeur par défaut. Types, prises et potards inconnus sont ignorés.
- Signaux : audio et tensions entre −1 et 1 ; hauteur en octaves, 0 = do4 (261,6 Hz) ; porte haute au-dessus de 0,5.
- Le rack n'écrit pas le patch : il envoie `plug` `{from, to, moved?}`, `unplug` `{from, to}`, `knob` `{id, k, v}` et `select` `{id}` à `target`.
- `arrange` range les façades pour raccourcir les câbles.
- Sources sans filtre ni oscillateur classique : `modal` (corps frappé : bois, verre, cloche, bol, peau, corde ; IN l'entretient), `reed` (tuyau soufflé ou corde frottée, PRESS est le souffle), `pulsar` (formants : hauteur et timbre séparés), `phased` (distorsion de phase), `table` (timbres fondus par POS). `smp` avec TEMPO « Calé » fait repartir un discours sur la croche après chaque silence.
- `scrat` avec HAND « Libre » et BAR câblé : une ou deux mesures de gestes sur le premier mot d'une phrase, puis le disque est lâché sur un premier temps et la phrase entière s'entend.
- Voix de synthèse : `chant` avec SOUND « Synthèse » dit une des phrases de `modular/paroles.ts` (TAKE en choisit une), DICTION « Chantée » (une syllabe par coup, sur l'air) ou « Parlée » (le débit de la parole, calé sur la double croche : le plus compréhensible). `robot` reste la seule voix au texte libre. `iparo` (LYRICS) montre le texte mot après mot, câblé sur POS.
- Musique écrite d'un seul geste : `score` (CHEF) reçoit les doubles croches (CLK), la mesure (BAR), l'accord (A B C), sa basse (LOW), la tonique (KEY) et la grosse caisse (KICK). Il écrit huit mesures où chaque partie tient compte des autres : le thème (LEAD, V/OCT : un motif repris, varié, conclu), la réponse dans ses silences (REPLY, V/OCT2), les accords là où le thème respire (COMP), la basse posée sur la grosse caisse (BASS, V/OCT3) et la courbe de tension de la phrase (ARC). TIRAGE change la partition, STYLE le vocabulaire rythmique.
- Récit du morceau : `story` (RÉCIT) reçoit l’horloge (CLK) et la mesure (BAR) et raconte SECTIONS fois BARS mesures : une montée (riser, roulement, trou) menée selon KIND (Électro, Chanson, Groove, Calme), un SOMMET, puis une vraie fin (ralenti, accord de tonique, note tenue, silence) avant de rejouer. L'horloge, `chord`, `form` et `score` le suivent d'eux-mêmes. `<id>State.ends` compte les fins : une radio peut attendre celle du morceau pour passer au suivant. `touch` GRAIN ajoute un souffle, un frémissement et une légère saturation propres à chaque note.
- Gestes d'instrumentiste : `jeu` (JEU) joue l'accord (A B C, basse LOW) avec un instrument enregistré (SOUND : guitare, piano, Rhodes), au pas de CLK et de BAR, tant que ON est haut ou libre. GESTE 1 à 10, guitare : vrai doigté sur six cordes, allers et retours, cordes étouffées, paume, arpèges, contretemps ; 11 à 16, clavier : main gauche et main droite (ballade, stride, Alberti, montuno, plaqués, jazz). La quatrième mesure varie ; DRAW tire ces variations. Mesures à 12 pas comprises.
- Liste des types, potards et prises : `modular/defs.ts` (`MODULAR_DEFS`, `MODULAR_FAMILIES`).

Une prise vide a parfois un rôle : `sh.in` sans câble échantillonne du bruit, `flip.d` sans câble fait une bascule.

### Macros et MIDI

```json
{ "tagName": "sonic-midi", "attributes": { "id": "midi" } },
{ "tagName": "sonic-modular-macros", "attributes": { "engine": "#moteur", "midi": "#midi", "target": "rack", "notice-provider": "info" } }
```

Le document déclare `"capabilities": ["midi"]`. Le store range la liste reçue par l'action `macros` dans `rack.macros` ; le moteur et le rack la lisent là. Une macro : `{ v, auto, midi, on }`. `on` : `{ m: module, t: son type, k: potard, a, b, s, c }` ; `a` et `b` sont les positions du potard (0..1) quand la macro est à 0 et à 1 (`a` > `b` : sens inverse), `s` la forme (0 courbe, 1 en S, 2 aller-retour, 3 marches), `c` la pente (-1..1). `midi` : `cc.canal.numéro`, `note.canal.numéro`, `bend.canal` ou `press.canal`. `auto: true` : potards choisis selon le patch, 0,5 = réglage d'origine.

### Image sur un autre écran

`cast` publie le circuit d'image et ses tensions ; `remote` les rejoue. L'autre page calcule l'image elle-même, à sa propre définition.

```json
{ "tagName": "sonic-modular", "attributes": { "id": "moteur", "rack": "rack", "cast": "image" } },
{ "tagName": "sonic-p2p", "attributes": { "artifact": "…", "api": "…", "room": "code", "share": "image" } }
```

```json
{ "tagName": "sonic-p2p", "attributes": { "id": "net", "artifact": "…", "api": "…", "room": "code" } },
{ "tagName": "sonic-modular", "attributes": { "id": "moteur", "remote": "netPeers" } },
{ "tagName": "sonic-modular-screen", "attributes": { "engine": "#moteur", "style": "position:fixed;inset:0" } }
```

Typographie, en CSS sur un parent : la police des façades et des macros est celle du conteneur, `--sonic-text-scale` agrandit leurs textes (`1.25` pour une police étroite). Mots dessinés par WORDS : `--sonic-word-poster`, `--sonic-word-serif` et `--sonic-word-machine`, en raccourci CSS `font` à la taille `1px` (`400 1px "Bangers"`).

## Charge audio (`sonic-audio-load`)

```json
{ "tagName": "sonic-audio-load", "attributes": { "id": "load", "interval": "1" } }
```

Publie dans `<id>State` (défaut `audioLoad`) `{ status, error, average, peak, underrun, updates }` : charge moyenne et maximale du rendu audio (0..1 ; vers 1 le son craque), part des blocs rendus en retard. Mesure du navigateur (Render Capacity, Chrome) ; `status: "unsupported"` ailleurs, `"error"` si la mesure ne démarre pas ; `error` en donne la raison (`null` sinon). Démarre avec le moteur audio (premier geste).

## Master (`sonic-audio-master`)

```json
{ "tagName": "sonic-audio-master", "attributes": { "id": "master", "control": "reglages.master", "out-data-provider": "masterState" } }
```

- `volume` (0..1), `muted` en attributs, ou DP `control` `{ volume, muted }`.
- État (`out-data-provider`, défaut `<id>State`) : `{ status: idle | ready | suspended | unsupported, error, ready, volume, muted }`. `idle` = son pas encore autorisé (premier geste attendu), `suspended` = onglet caché. Le DP `audio` garde l'état complet du moteur.

## Démo

- `examples/premier-son.sdui.json` : clavier (`sonic-keyboard`) → `sonic-store` → `synth/lead`, un patch écrit à la main avec filtre piloté par le store, et `drums/kit`.
- `examples/nuage.sdui.json` : instrument granulaire sur un son d'exemple ou sur sa voix (prise de 4 s), position / taille / densité réglées par le store, `sonic-fold` et `sonic-ladder` modulés en direct, basse `synth/acid` au séquenceur.
- `examples/jam-midi.sdui.json` : `sonic-midi mpe` → voix expressive (bend, pression → filtre et désaccord, timbre → filtre), pads de secours sans appareil ; batterie `sync="#midi"` qui suit l'horloge d'une machine, « Horloge sortante » qui pilote les machines depuis la page ; panique. Demande `"capabilities": ["midi"]`.
- `examples/sampler-de-poche.sdui.json` : micro nettoyé par un patch d'effets (`sonic-audio-input`) → `sonic-audio-recorder` vers 4 pads (`takes.A`…) → `sonic-sampler` joué à la main et par le séquenceur ; fond `sonic-shader` (spectre du master + onde du micro) ; export vidéo du visuel avec le son (`sonic-media-recorder`) et téléchargement (`sonic-media-download`). Demande `"capabilities": ["microphone"]`.
- `examples/vie-sonore.sdui.json` : jeu de la vie dans un `sonic-store` lu par le séquenceur en mode store (une colonne par pas, une génération par mesure), `synth/pluck`, `drums/kit` en mode direct, fond `sonic-shader` nourri par l'analyseur.

## API JS

```ts
import { AudioEngine, compilePatch, PATCH_LIBRARY } from "@supersoniks/creative-stack/audio";

document.querySelector("sonic-patch#lead").schedule([{ note: "C4", durS: 0.5 }]);
document.querySelector("sonic-midi#midi").send([0xb0, 74, 64]); // message brut vers la sortie
const { errors, warnings } = compilePatch(tree); // pur : validation côté serveur possible
yinPitch(buffer, 48000); // { hz, note: "A4", midi, cents, clarity } | null ; estimateTempo(env, fps), OnsetDetector : purs
```
