# Interactive (SDUI)

Addon opt-in `@supersoniks/creative-stack/interactive` for **declarative** playable UIs under a strict CSP (no `eval`, no inline script, no `on*` handlers).

## Components

| Tag | Role |
|---|---|
| `sonic-store` | State + JSONata reducer (`$state`, `$action`, `$env`) |
| `sonic-keyboard` | Keymap → actions — see below |
| `sonic-gamepad` | Standard gamepad buttons → actions (for analog sticks, triggers, several pads: `sonic-controller`) — see below |
| `sonic-gesture` | Tap / swipe / long-press, drag, pan, pinch (multipoint), wheel — see below |
| `sonic-action` | click (default, like a Concorde button: tabs, details, filters, commands; does not fire when a finger starts scrolling) or `trigger="pointerdown"` (games, touch d-pads; implied by `hold-repeat`) → action ; any other `trigger` is an event name emitted by a direct child (captured, even if it does not bubble): `trigger="hide"` around a `sonic-modal` tells a store it was closed (close button, backdrop, Escape) `payload-from="<DP path>"`: the DataProvider's current value is merged into the payload when the action fires (an object over `payload`, anything else in `payload.value`) — to send a store what it cannot read (a field, a choice, a transform such as today's date) |
| `sonic-ticker` | Clock `tick` with `dt`. `patient`: long waits counted in elapsed time, paused with the store, caught up after sleep; `since` restarts the count |
| `sonic-trigger` | Sensor → action: watches a DataProvider value and dispatches an action to a store, or plays a MIDI note — see below |
| `sonic-motion` | Speed / acceleration / peak speed of a sensor value (velocity for MIDI) — see below |
| `sonic-matrix` | 2D grid canvas from DataProvider ; optionnellement interactif (clic ou peinture au doigt → `matrix:cell`) — see below |

Also: `sonic-if` accepts `dataProvider` + `key` + `equals`/`not`/`truthy`/`gt`/`lt` for SDUI. `sonic-value` accepts `format="00000"` or `format="intl:fr-FR"`.

These two come from `src/shared/concorde-compat.ts`, loaded by this addon: they complete the `sonic-if` / `sonic-value` classes of **classic Concorde 5.x** (no fork, no redefinition; nothing changes when the attributes are absent). `sonic-value` also tolerates text values starting with `[` or `{` that are not JSON (the classic Subscriber would throw). `sonic-states` keeps the content it shows (no re-creation on every render: scroll, focus and typed text survive) until the state or the matching template changes. `sonic-progress` slides from one value to the next (180 ms transition on the native bar's value: `::-webkit-progress-value`, checked in Chromium, and `::-moz-progress-bar`; set `--sc-progress-transition` on the element to change it, `0s` for none; no transition when the user asks for reduced motion).

## `sonic-trigger`

Watches one value of a DataProvider (tracker output, microphone, another store…) and, when the condition holds long enough, dispatches an action to a `sonic-store`. It is the missing link between a **sensor** and a **reaction**: the store decides what happens (counter, alert, journal, `outbox` for a collection).

```json
{ "tagName": "sonic-trigger", "attributes": {
  "source": "objs", "key": "labels.person", "gt": "0",
  "hold-ms": "800", "cooldown-ms": "5000",
  "target": "watch", "type": "seen", "payload": "{\"what\":\"person\"}",
  "end-type": "gone" } }
```

| Attribute | Role | Default |
|---|---|---|
| `source` | DataProvider watched (a tracker's `outputProvider` or id, `sonic-mic` `out-data-provider`, a store id…) | required |
| `key` | Dotted path inside the value: `labels.person`, `right.gesture`, `db`, `faces.0.blend.jawOpen`. Empty: the whole value | — |
| `equals`, `not`, `gt`, `gte`, `lt`, `lte`, `truthy` | Condition on the value (several = all must hold, e.g. `gt="0.2" lt="0.8"`). No operator: the value must be truthy (`"false"`, `"0"`, empty and missing are false). Numeric operators ignore non-numeric or missing values | truthy |
| `hold-ms` | The condition must stay true this long before firing (filters false positives) | `0` |
| `cooldown-ms` | Minimum time between two firings; a crossing that comes too early is delayed, not lost | `1000` |
| `mode` | `edge`: one firing per crossing (must go false to re-arm); `repeat`: fires at each cooldown while true | `edge` |
| `target` | Id of the `sonic-store` receiving the action | required |
| `type` | Action type sent on firing | `trigger` |
| `payload` | Fixed JSON object merged into the payload; the component adds `value` (value read) and `count` (rank of the firing) | — |
| `end-type` | Action type sent when the condition goes false after a firing (payload `{value}`); empty: none | — |
| `disabled` | Suspends watching | `false` |
| `params` | DataProvider of live settings `{equals, not, gt, gte, lt, lte, truthy, holdMs, cooldownMs, mode, disabled}`; each key present overrides the attribute (absent key: attribute applies). Operators accept strings or numbers (`""` / `null` removes the operator), durations are clamped to 0..1 h. A change is evaluated at once | — |
| `state-provider` | DataProvider of the state (see below) for the UI | — |
| `out-data-provider` | Same state as `state-provider` (usual name across components); both may be set | — |

State: `{ status: idle | ready | error, error, disabled, active, armed, count, value, note, vel, settings }`. `idle`: no `source` or suspended (`disabled`); `error`: invalid setting (non-numeric threshold, unknown `mode`, refused `params` value, unreadable `payload`), with a readable message in `error`; `settings`: effective values (attributes, then `params`).

```json
{ "tagName": "sonic-trigger", "attributes": { "source": "micState", "key": "db", "gt": "-30", "params": "ui.seuil", "target": "watch", "type": "noise", "out-data-provider": "noiseTrigger" } }
```

```json
{ "ui": { "seuil": { "gt": -20, "holdMs": 300, "cooldownMs": 2000, "disabled": false } } }
```

The hold and cooldown are confirmed by a 100 ms loop, so timings are accurate to about 0.1 s. No code is evaluated: only the fixed operators above.

Typical sources: `sonic-object-detector` (`labels.person`, `count`), `sonic-face-tracker` (`present`, `smile`, `mouthOpen`), `sonic-hand-tracker` (`right.gesture`), `sonic-mic` (`db`), `sonic-audio-analyser` (`onset`, `rms`).

### Direct MIDI output (`emit`)

Besides (or instead of) the store action, a firing can play a note through a `sonic-midi` (or any instrument fed by an events DataProvider), with no store in between:

```json
{ "tagName": "sonic-motion", "attributes": { "source": "hands", "keys": "right.x,right.y", "speed-max": "2", "out-data-provider": "hand-speed" } }
{ "tagName": "sonic-trigger", "attributes": {
  "source": "hand-speed", "key": "moving", "emit": "noteOn",
  "emit-provider": "midi-ev", "emit-trigger": "midi-go",
  "note-key": "value", "note-range": "48,72", "scale": "0,2,4,7,9",
  "vel-source": "hand-speed", "vel-key": "peakVel", "vel-min": "0.2" } }
{ "tagName": "sonic-midi", "attributes": { "events": "midi-ev", "trigger": "midi-go", "out-channel": "1" } }
```

| Attribute | Role | Default |
|---|---|---|
| `emit` | `note` (duration `dur-s`) or `noteOn` (held until the condition goes false, then `noteOff`; also released when disabled or removed). Empty: no MIDI | — |
| `emit-provider` | DataProvider receiving the event list → `events` of `sonic-midi` | — |
| `emit-trigger` | DataProvider counter bumped after each emission → `trigger` of `sonic-midi` (starts at 0 so the first message is not swallowed) | — |
| `note` | Fixed note (`C4` or MIDI number) when `note-key` is empty | `60` |
| `note-key` | Path of a 0..1 value in `source` choosing the pitch | — |
| `note-range` | `low,high` MIDI notes for `note-key` | `48,72` |
| `scale` | Semitone offsets from the low note (`0,2,4,7,9`); empty: chromatic | — |
| `vel-source`, `vel-key` | DataProvider and path (0..1) giving the velocity (e.g. `sonic-motion` `vel` or `peakVel`) | `vel` |
| `vel-min` | Velocity floor (and the velocity without `vel-source`) | `0.3` |
| `dur-s`, `ch` | Note duration (`note` only), MIDI channel 1..16 (0: sonic-midi's) | `0.25`, `0` |

The velocity is read **at the instant of firing**: use `peakVel` (strongest speed of the last `peak-ms`) to play "how hard the gesture was" rather than the instantaneous speed.

**Latency.** Camera-driven MIDI cannot be tighter than the camera frame period plus inference and the worker transfer (tens of ms, see `latencyMs` on the trackers). The hold/cooldown loop adds up to 100 ms only when `hold-ms` is used; a firing triggered by a new value is immediate.

## `sonic-motion`

Publishes the speed of one or several values of a DataProvider (`keys="x"` or `keys="x,y"`: with several, the norm of the displacement).

| Attribute | Role | Default |
|---|---|---|
| `source`, `keys` | DataProvider and dotted paths (comma-separated) | required |
| `smooth-ms` | Time constant of the speed smoothing (0: raw) | `60` |
| `speed-max` | Speed (units/s) giving `vel = 1`; normalized positions typically need 1–4 | `2` |
| `idle-ms` | Without a new value for this long, the speed decays toward 0 | `120` |
| `peak-ms` | Window of the peak speed | `150` |
| `params` | DataProvider of live settings `{smoothMs, speedMax, idleMs, peakMs}`; each key present overrides the attribute (absent, `null` or `""`: attribute applies). Durations clamped to 0..60 s, `speedMax` to 0.001..1e6 | — |
| `out-data-provider` | `{status, error, value, values, speed, accel, vel, peak, peakVel, moving, settings}` (published at mount, then on each measure) | — |

`status`: `idle` (no `source` or `keys`), `ready`, `error` (refused `params` value, named in `error`); `settings`: effective values.

```json
{ "tagName": "sonic-motion", "attributes": { "source": "hands", "keys": "right.x,right.y", "params": "ui.motion", "out-data-provider": "hand-speed" } }
```

A gap longer than 0.5 s between two values restarts the measure with a speed of 0 (no spike when a hand reappears).

## `sonic-keyboard`

```json
{ "tagName": "sonic-keyboard", "attributes": {
  "target": "game", "keyup": "", "params": "ui.keys", "out-data-provider": "kbState",
  "keymap": "{\"ArrowLeft\":\"left\",\"ArrowRight\":\"right\",\"Space\":{\"type\":\"jump\",\"payload\":1}}",
  "repeat": "{\"left\":[170,50],\"right\":[170,50]}" } }
```

| Attribute | Role | Default |
|---|---|---|
| `target` | Id of the `sonic-store` receiving the actions | — |
| `keymap` | `KeyboardEvent.code` (or `key`) → `"type"` or `{type, payload}` | `{}` |
| `repeat` | `{ type: [delayMs, intervalMs] }`: auto-repeat while held | `{}` |
| `keyup` | Also sends `<type>:up` on release | `false` |
| `scope` | `document` or `focus` (only when the element has focus) | `document` |
| `disabled` | Suspends listening (held keys are released) | `false` |
| `control`, `params` | DataProviders of live settings `{keymap, repeat, keyup, disabled}` (`keymap` / `repeat` as object or JSON string); priority attributes < `control` < `params`, absent key: back to the lower level | — |
| `out-data-provider` | State `{status, error, held, last, count, keys}` | — |

State: `status` `idle` (empty keymap or disabled) / `ready` / `error` (refused `control` / `params` value, named in `error`); `held`: codes currently held, in press order; `last`: `{code, type, payload, phase: down | repeat | up}` of the last action; `count`: actions sent; `keys`: codes of the effective keymap. Keys typed in a field (`input`, `textarea`, `contenteditable`) are ignored.

## `sonic-gamepad`

Standard-layout buttons of the first pad (`dpad-up|down|left|right`, `a b x y start select`, and the left stick pushed: `ls-x-`, `ls-x+`, `ls-y-`, `ls-y+`) → actions. For **analog** axes and triggers, releases, several pads or rumble, use `sonic-controller` (addon `controller`).

| Attribute | Role | Default |
|---|---|---|
| `target`, `keymap`, `repeat` | As `sonic-keyboard`, with button names as keys | tetris-like keymap |
| `deadzone` | Stick threshold (0..0.95) for `ls-*` | `0.25` |
| `params` | DataProvider of live settings `{deadzone, keymap, repeat}`; absent key: attribute applies | — |
| `dataProvider`, `out-data-provider` | State `{status: idle \| ready \| error \| unsupported, error, connected, id, deadzone, rumble: {supported, active}}` (both may be set) | — |
| `control` | DP de pilotage par compteurs : `{rumble: {n, duration, strong, weak, pad}}` fait vibrer, `{stopRumble: n}` arrête | — |

Vibration (`control`) : `duration` en ms (≤ 5000, défaut 200), `strong` / `weak` 0..1 (moteurs lourd / léger, défauts 0.8 / 0.5), `pad` = index de la manette (défaut 0 : la première visible). `vibrationActuator.playEffect("dual-rumble")`, sinon `hapticActuators[0].pulse` (ancien Firefox). `rumble.supported` dit si la manette 0 sait vibrer, `rumble.active` est vrai pendant l'effet. Impossible (pas de manette à cet index, manette muette, refus du navigateur) : message en français dans `error`, `status` inchangé ; un essai réussi efface le message. Non testé sur matériel.

```json
{ "tagName": "sonic-gamepad", "attributes": { "target": "game", "control": "game.pad", "out-data-provider": "padState" } }
```

Le reducer incrémente le compteur : `$merge([$state, {"pad": {"rumble": {"n": $state.pad.rumble.n + 1, "duration": 150, "strong": 1, "weak": 0.3}}}])`.

## `sonic-gesture`

Pointer area (touch, mouse, pen) dispatching actions to `target`. Coordinates are px relative to the area; `u`, `v` are fractions (0..1).

| Option | Actions |
|---|---|
| always | `tap`, `double-tap`, `long-press` with `{x, y, u, v, nx, ny}` (`nx`, `ny` : fraction bornée 0..1) ; `swipe-up|down|left|right` (one finger) `{x, y, nx, ny, dx, dy, start, end}` : `x, y, nx, ny` = point de départ, `dx, dy` en px, `start` / `end` = `{x, y, nx, ny}` |
| `drag-events` | glisser continu d'un doigt : `drag:start {x, y, nx, ny}` (point d'appui, après 10 px de mouvement), `drag:move {x, y, nx, ny, dx, dy, vx, vy}` (position courante ; `dx, dy` en px depuis l'appui ; `vx, vy` en px/s sur les 100 dernières ms), au plus `rate` par seconde (défaut 30, 1..120), `drag:end {x, y, nx, ny, dx, dy, vx, vy, start, cancelled?}` (`cancelled: true` quand un deuxième doigt se pose ou que le geste est annulé). Le dernier mouvement retenu par la cadence part avant `drag:end`. Un geste qui a glissé ne finit pas en swipe ; un tap reste un tap. Indépendant de `drag` (sens historique ci-dessous). |
| `drag` | `drag {dx, dy}` = **cumulative fraction** of the area since the start (historical meaning) ; `drag-end {dx, dy, x, y, u, v}` |
| `pan` | `pan {dx, dy, x, y}` = **px delta** since the previous action (centre of the fingers) ; `pan-end {dx, dy, vx, vy}` (total px, px/s). No swipe when `pan` is on. |
| `pinch` | `pinch-start {cx, cy}`, `pinch {scale, dScale, rotation, dRotation, cx, cy}` (two fingers; `scale` cumulative, `dScale` since the previous action, radians), `pinch-end {scale, rotation}` |
| `wheel` | mouse wheel / trackpad → `pinch {source: "wheel", scale, dScale, cx, cy}` (page scroll blocked on the area) |
| `passthrough` | zone **traversante** : aucune capture de pointeur ; seuls les gestes à deux doigts ou plus (`pan`, `pinch-start`, `pinch` avec `rotation` / `dRotation`, `pinch-end`, `pan-end`) et la molette sont émis. Un doigt seul va aux éléments dessous : autour d'une `sonic-paint`, on dessine d'un doigt et on déplace / zoome / tourne à deux (la toile abandonne alors le trait commencé) |
| `state-provider="nom"` | DataProvider `{active, pointers, scale, rotation, panX, panY, x, y, drag: {active, x, y, nx, ny, dx, dy, vx, vy}}` (`drag` suivi avec `drag-events`) |
| `scroll="y"` (ou `x`) | la page peut encore défiler dans ce sens depuis la zone (`touch-action: pan-y`) : les gestes horizontaux restent à la zone (glisser une barre, swipe gauche / droite), le navigateur prend les verticaux (le geste en cours est alors annulé). Sans `scroll`, la zone garde tous les gestes tactiles (comportement historique) |
| `params="ui.geste"` | DataProvider of live settings `{swipeThreshold (px, 1..2000), longPressMs (50..10000), doubleTapMs (0..2000), drag, pan, pinch, wheel, press, dragEvents, rate (1..120)}`, read at each pointer event; each key present overrides the attribute, absent key: attribute applies; unreadable values are ignored |

Continuous actions (`drag`, `drag:move`, `pan`, `pinch`) are coalesced: at most one of each per animation frame (`pan` deltas summed, `dScale` multiplied). A gesture with two fingers never ends in `tap` or `swipe`, nor does a fired long press.

Camera reducer example (zoom around the fingers, pan in px):

```jsonata
$action.type = 'pinch' ? $merge([$state, {'zoom': $clamp($state.zoom * $action.payload.dScale, 0.5, 4)}])
: $action.type = 'pan' ? $merge([$state, {'x': $state.x - $action.payload.dx / $state.zoom, 'y': $state.y - $action.payload.dy / $state.zoom}])
: $state
```

## Local persistence

`persist="<key>"` on `sonic-store` keeps the state in the browser (`localStorage`): it is restored at startup when a save exists under that key (and has the same shape as `initial`), and saved 300 ms after each publication. `@reset` always goes back to `initial` (and saves it). A full or refused storage is ignored: the state stays in memory. In Artefacts, declare `data.persist` in the document rather than writing the key yourself.

`history-skip="select,hover"`: these action types are not recorded in the undo history (`@undo` skips over them), e.g. selecting an object in an editor.

`latest="hasard,tick"`: for these action types only the last one counts: repeated before it is computed, it runs once. `pending="busy"`: DataProvider set to `{ "on": true }` while such an action is computed, then `{ "on": false }` (bind it to a button's `loading`).

## World editing helpers

`$mondePlace(monde, placed)`, `$mondeAdd(monde, entry, [x, z]?)`, `$mondeRemove(monde, name, src?)`, `$mondeParams(monde, name, params, src?)` and `$mondeTurn(monde, name, degrees?, src?)` edit the JSON of a `monde` (sonic-3d / sonic-2d world format): keep a dragged pose, add an object at the nearest free spot, remove an object and what stands on it. See `../3d/monde.md`, « Édition ». `$mondeAdd` and `$mondeTurn` read the whole world (lazy-loaded, 15–60 ms): give the store `budget-ms="200"`.

## Reducer purity

Injected: `$rand`, `$randInt`, `$clamp`, `$range`, `$set`, `$matrix`, `$rotate`, and the game algorithms of [algo.md](algo.md) (grids, A*, flow fields, field of view, flood fill, mazes, caves, dungeons, noise, seeded shuffle / pick / bag / dice, easing, state machines, hex grids, graphs).  
`$action.repeat` is `true` when the action comes from a held press repeating (sonic-action `hold-repeat`, `repeat` of sonic-keyboard / sonic-controller), `false` for a fresh press: a reducer can ignore repeats while a card or dialog is open, so the player has to release and press again.  
`$random`, `$now` and `$shuffle` throw — use `$rand(seed)` (or `$shuffled(list, seed)`) and `$action.t`. `$rand(seed)` returns `{value, seed}`: keep `seed` in the state for the next draw (mulberry32, period 2^32, same sequence as `$shuffled` / `$pick` / `$bag` / `$roll`).

## CDN

```html
<script src="concorde-core.bundle.js"></script>
<script src="creative-stack-interactive.bundle.js"></script>
```

## sonic-css-vars — thème de l'artefact

Applique à ses enfants des variables `--sc-*` (couleurs) lues dans un DataProvider, par héritage CSS (le composant est `display: contents`). Un `sonic-jsonata` compose l'objet depuis des réglages (thème sombre, clair, ou couleurs choisies) :

```html
<sonic-css-vars source="themeP"> … toute l'interface … </sonic-css-vars>
```

`themeP` vaut par exemple `{"--sc-base": "#150a2e", "--sc-base-content": "#fff3e4", "--sc-primary": "#ff7a1a", "--sc-base-100": "color-mix(in srgb,var(--sc-base) 88%,var(--sc-base-content))", "color-scheme": "dark"}`. Seuls les noms `--sc-*` et `color-scheme` sont appliqués, avec des valeurs de couleur (#hex, `rgb()`, `hsl()`, nom, `var(--sc-*)`, `color-mix(in srgb, …)`) ; tout le reste (URL, dégradé, `;`, accolades) est ignoré. Une clé retirée de l'objet est retirée des enfants.

## sonic-slider — curseur de réglage

Une valeur continue (luminosité, puissance, vitesse, tolérance…) se règle à la glissière plutôt qu'avec des boutons −/+ :

```json
{ "tagName": "sonic-slider", "attributes": { "formDataProvider": "job", "name": "photo.lum", "label": "Luminosité", "min": "-100", "max": "100", "step": "5", "unit": "%" } }
```

- Écrit un **nombre** (pas une chaîne comme `sonic-input type="range"`) au chemin `formDataProvider.name` : réducteurs et JSONata calculent dessus sans `$number()`.
- Suit la valeur si elle change ailleurs (préréglage, annulation) ; borne à `min..max`.
- Libellé à gauche, valeur (format français, décimales du pas, `unit`) à droite, glissière pleine largeur aux couleurs `--sc-primary`.
- `no-grouping` : valeur affichée sans séparateur de milliers (une année : 2024, pas 2 024).
- `display-factor` / `display-offset` : **affichage seulement**, valeur montrée = valeur × facteur + décalage. Une fraction 0..1 se montre en pour cent (`"display-factor": "100", "unit": "%"` → « 35 % »), un réglage −1..1 qui vaut un quart de tour en degrés (`"90"`, `"unit": "°"` → « −27° »). La valeur écrite, `min`, `max` et `step` restent dans l'unité du DataProvider : rien à convertir dans le réducteur ni dans les états enregistrés. Décimales par défaut : celles de `step × display-factor` (0,05 × 100 → 0).
- `unit` est séparée du nombre par une espace insécable fine (« 10 % », « 6,0 têtes ») et collée pour `°`, `′`, `″`.
- Événement `sonic-slider` `{value}` à chaque mouvement.

## Out of scope (this pass)

Multiplayer, persistence. Pour le son, voir l’addon `sound` (`sonic-sound` piloté par une sous-clé du store).

## sonic-notify — toast au bon moment

Montre un toast Concorde quand une valeur de DataProvider change, au lieu d'un texte gris affiché en permanence :

```html
<sonic-notify watch="poseState.error" status="error"></sonic-notify>
<sonic-notify watch="jeu.notice"></sonic-notify> <!-- {text, label, status, preserve} écrit par le réducteur -->
```

La valeur présente au chargement n'est pas montrée ; une même valeur non plus tant qu'elle n'a pas changé (le réducteur
la remet à `""` ou en écrit une autre). Le texte est affiché tel quel (jamais interprété comme du HTML).

## `sonic-matrix`

Dessine une grille (`key` : chemin d'une matrice `number[][]` dans le DataProvider, ou tableau plat + `cols`) ; `palette` associe valeur → couleur, `ghost-key` une couche fantôme, `label-key` le texte d'accessibilité.

| Attribut | Rôle |
|---|---|
| `target` | Store qui reçoit `matrix:cell` |
| `emit="cell"` | un **clic** sur une case envoie `matrix:cell {row, col, value, index, stroke, first}` (`value` = valeur actuelle de la case, `index` = `row × largeur + col`, `stroke` = n° du geste). Clic : la page défile normalement depuis la grille |
| `paint` | appuyer puis glisser **peint** : une action `matrix:cell` par case nouvelle du geste (aucun doublon, cases sautées par un mouvement rapide comblées), `first: true` pour la première. Capture du pointeur et `touch-action: none` seulement dans ce mode. Implique `emit="cell"` |
| `paint-value` | recopié dans `payload.paint` (nombre si possible) |
| `dispatch-event` | émet aussi l'événement DOM `sonic-action` |

Reducer (peindre la valeur choisie, ou basculer au clic) :

```jsonata
$action.type = "matrix:cell"
  ? $set($state, "grid." & $action.payload.row & "." & $action.payload.col,
      $exists($action.payload.paint) ? $action.payload.paint : ($action.payload.value = 0 ? 1 : 0))
  : $state
```

## sonic-cables / sonic-jack — câbles à tirer entre des modules

```html
<sonic-cables group="synth" links="vue.cables" target="rack" acyclic flow>
  <div>Oscillateur <sonic-jack group="synth" kind="out" jack-id="osc" label="Oscillateur"></sonic-jack></div>
  <div>Filtre
    <sonic-jack group="synth" kind="in" jack-id="vcf.in" label="Filtre, entrée">in</sonic-jack>
    <sonic-jack group="synth" kind="in" jack-id="vcf.cutoff" label="Filtre, fréquence">fréq</sonic-jack>
  </div>
</sonic-cables>
```

- `links` : DP de la liste `[{from, to, color?}]` (`from` : `jack-id` d'une sortie, `to` : d'une entrée). Le composant la lit, ne l'écrit jamais.
- Actions vers `target` : `plug` `{from, to, moved?}` et `unplug` `{from, to}`. `moved` : entrée que le câble vient de quitter, à vider dans la même action. Réducteur type, une liaison par entrée :
  `$action.type="plug" ? $merge([$state, {"cables": $append($state.cables[$not(to in [$action.payload.to, $action.payload.moved])], [{"from": $action.payload.from, "to": $action.payload.to}])}])`
- Glisser dans un sens ou dans l'autre ; depuis une entrée branchée, le câble se débranche (lâché ailleurs : déplacé ; dans le vide : `unplug`). Toucher une prise puis l'autre marche aussi. Clavier : Entrée sur chaque prise, Suppr débranche, Échap abandonne.
- `acyclic` : refuse une boucle entre modules (partie de `jack-id` avant le premier point) et le dit au bout du câble.
- `jack-id` vide : la prise garde sa place sans s'afficher (alignement dans une liste).
- La page ne défile pas depuis une prise (`touch-action: none` sur elle seule) ; près des bords, défilement automatique.
- Événements `sonic-plug` / `sonic-unplug` avec le même contenu.

## sonic-page-title — le titre de l'onglet suit une valeur

```html
<sonic-page-title from="titre.nom" name="Oleg Tintamarre"></sonic-page-title>
```

« Bossa · filtre — Oleg Tintamarre ». Une seule fois par page ; l'ancien titre revient au retrait.

## sonic-split-view — visuel et édition : les deux, ou l'un seul

```html
<sonic-split-view id="vue" mode-from="pref.vue" flash-from="titre.nom">
  <sonic-shader slot="visual" style="position:absolute;inset:0"></sonic-shader>
  <h1 slot="title" style="position:absolute;left:14px;bottom:60px"><sonic-value dataProvider="titre" key="nom"></sonic-value></h1>
  <div slot="tools" style="display:flex;gap:6px;padding:8px">
    <sonic-pop>
      <sonic-button size="sm">Vue</sonic-button>
      <div slot="content" formDataProvider="pref">
        <sonic-button radio name="vue" value="split">Les deux</sonic-button>
        <sonic-button radio name="vue" value="edit">Édition</sonic-button>
        <sonic-button radio name="vue" value="visual">Visuel</sonic-button>
      </div>
    </sonic-pop>
  </div>
  <div slot="head">outils d'édition</div>
  <div>édition</div>
</sonic-split-view>
```

- Le mode est distinct du plein écran : `sonic-fullscreen` (sans `target`, donc toute la page) s'ajoute dans les trois.
- `visual` : titre et outils s'effacent après `idle-ms` et reviennent à l'appui ; ils restent tant qu'un `sonic-pop` y est ouvert. Un changement de `flash-from` remontre le titre seul pendant `flash-ms`.
- `edit` : le visuel reste monté, à sa taille, caché. Rien n'est recréé d'un mode à l'autre.
- Retour de `visual` : la position de défilement de l'édition est rendue.
- `size-from="pref.part"` : une poignée sépare visuel et édition. La tirer règle la place du visuel ; jusqu'en bas, visuel seul ; jusqu'en haut, édition seule ; elle reste au bord pour revenir. Flèches au clavier, double appui pour la taille de départ. Plus parlant qu'un menu de modes ; un bouton « cacher l'édition » suffit à côté.
- Hauteur du visuel partagé : `--split-height` ; empilement : `--split-z`.
