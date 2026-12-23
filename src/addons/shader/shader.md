# Shader

`sonic-shader` — renderer WebGL2 **compatible ShaderToy** (pass `Image` + buffers `A–D` + `Common`).

For WGSL / WebGPU (1 pass, same DP glue): [`sonic-webgpu`](#core/components/functional/webgpu/webgpu.md/webgpu).

Import opt-in (hors bundle `functional`) :

<sonic-code language="javascript">
  <template>
import "@supersoniks/creative-stack/shader";
import type {
  SonicShaderConfig,
  SonicShaderOutput,
  ShaderExtractOutput,
  ShaderRoi,
  ShaderMouseMode,
  ShaderHoverParam,
} from "@supersoniks/creative-stack/shader";
  </template>
</sonic-code>

CDN (after the core): `creative-stack-shader.bundle.js` — see [CDN addons](#docs/_getting-started/cdn-addons.md/cdn-addons).

Uniforms supportés : `iResolution`, `iTime`, `iTimeDelta`, `iFrame`, `iFrameRate`, `iMouse`, `iDate`, `iChannel0–3`, `iChannelResolution`, `iChannelTime`, `iSampleRate`, `uParam0–3`.

Textures `channel0–3` : images, vidéos (`.webm` / `.mp4` / …), éléments page via `#id` (`<img>`, `<video>`, `<canvas>`, `sonic-3d` / `sonic-webgpu` / `sonic-shader`), **ou** texture de données venue du DataProvider (voir « Texture de données »).

## Multipass sur une photo

Buffer A simule une height-map d’ondes (ripple) ; Image réfracte la photo via le gradient — **sans teinte**. Glisser la souris pour faire des vagues.

<docs-lit-demo for="docs-shader-multipass-demo"></docs-lit-demo>

Photo + depth parallax (HF): [Visual stack](#docs/_misc/visual-stack.md/visual-stack).

Live 3D → shader (no JPEG): [Visual stack](#docs/_misc/visual-stack.md/visual-stack).

## Chaînage d’effets (officiel)

**Règle :** brancher des passes dans **un** `sonic-shader` (buffers `A–D` → `Image`), pas deux composants via dataProvider — **sauf** pont live `#élément` (copie canvas chaque frame).

| Besoin | Mécanisme |
|--------|-----------|
| Sortie d’un effet → entrée du suivant | `image-ch0="buffer-a"` (ou `buffer-b`… / `self`) — **même contexte GPU**, FBO ping-pong |
| Scene 3D / autre canvas → post | `channel0="#plateau"` — copie `texImage2D` chaque `frameSeq` |
| Params / sync UI | `dataProvider` → `uParam0…3` **et** canaux (`channel0`, `bufferACh0`…) — string URL, `#id`, `SonicMediaRef` (`url` / `element`) ou texture de données `{ width, height, nibbles }`. Changer un canal ne recompile pas (rebind). |
| Grille d'état d'un jeu, tableau de valeurs → shader | texture de données dans le DP (`channel0 = { width, height, nibbles }`) : mise à jour sur place, pas d'image à encoder ni à décoder |
| Hors viewport | `release-offscreen` : `auto` (défaut) libère sauf si une passe lit `self` ; `true` / `false` forcent |

Les passes intermédiaires sont **déjà offscreen** (FBO). Pas besoin d’un second `sonic-shader` invisible pour du multipass interne.

Deux instances séparées ne partagent pas leurs textures WebGL (contextes distincts). Le pont live `#id` **copie** le canvas source ; `frame-out` JPEG reste pour export / freeze.
Démo pédagogique : Buffer&nbsp;A = Sobel → Image = overlay + `param0`.

<docs-lit-demo for="docs-shader-chain-demo"></docs-lit-demo>

Exemple de câblage :

<sonic-code language="html">
  <template>
&lt;sonic-shader
  play
  buffer-a-ch0="/photo.jpg"
  image-ch0="buffer-a"
  image-ch1="/photo.jpg"
&gt;&lt;/sonic-shader&gt;
&lt;!-- .bufferA = effet A ; .image = effet B qui lit iChannel0 = buffer A --&gt;
  </template>
</sonic-code>

## Couleurs du thème (`colors`)

Un shader peut suivre le thème de la page au lieu de couleurs écrites en dur : `colors` liste des jetons du design system (ou des couleurs), lus là où le shader est posé, et rendus en `uColor0`…`uColor7` (`vec4`, RGBA 0..1, sRGB). Ils sont relus au plus deux fois par seconde : changer de thème (Affiche → Nuit…) met le shader à jour sans le recompiler.

```json
{ "tagName": "sonic-shader", "attributes": {
  "colors": "--sc-base-50 --sc-base-content --sc-accent --sc-deco-2",
  "image": "void mainImage(out vec4 o, vec2 f){ vec2 uv = f / iResolution.xy; o = vec4(mix(uColor0.rgb, uColor3.rgb, uv.y), 1.0); }"
} }
```

- Jetons utiles : `--sc-base` / `--sc-base-50` (fonds), `--sc-base-content` (encre), `--sc-primary`, `--sc-accent`, `--sc-deco-1`…`--sc-deco-4` (aplats décoratifs des thèmes d'Artefacts).
- Un jeton absent donne la couleur héritée du texte ; sans attribut, `uColorN` vaut `(0, 0, 0, 0)`.
- Les valeurs sont en sRGB, comme dans la page : à mélanger directement, sans conversion.

## Rollover / roll-out (`hover-param`)

Au survol, le composant anime un `uParamN` de `0` → `1` (et l’inverse au leave), avec easing `hover-speed`. Le shader lit ce param pour mixer l’effet on/off (zoom, aberration, ripple…). `play-on-hover` n’anime que pendant le hover / la transition.

Type : `ShaderHoverParam` = `0` | `1` | `2` | `3` | `"param0"`…`"param3"` | `""`.

<docs-lit-demo for="docs-shader-hover-demo"></docs-lit-demo>

## Sortie / sampling (`sample` + dataProvider)

`dataProvider` est **bidirectionnel** : `param0…` en entrée ; en sortie `mouseX` / `mouseY` / `hovering` / `frame` (+ `param0…` si `out-data-provider` est séparé, ou le slot `hover-param` seul si le DP est partagé avec le formulaire). Avec `sample`, lit la couleur sous le curseur → `sampleR/G/B/A` + `sampleLuma` (`SonicShaderOutput`). Event `out` (payload complet, y compris les params). Optionnel : `out-data-provider` pour séparer l’écriture.

**Publication paresseuse** : rien n’est écrit (ni `readPixels`) tant qu’aucun champ méta/sample n’a de lecteur DP (`@handle(frame)` / `@subscribe` / `sonic-value`…) et qu’aucun listener `out` n’est branché. Un `sonic-input name="param0"` ne compte **pas** comme consommateur out (évite le write-back qui remettait les champs à 0). Dès qu’un vrai consommateur apparaît, les maj partent au rythme de `out-interval`. Avec `sample`, le `readPixels` suit le même gate.

Pattern typique — écoute `frame` + lecture massive :

<sonic-code language="typescript">
  <template>
@handle(shaderOutKey.frame)
onFrame() {
  const snap = get(shaderOutKey); // mouseX/Y, sampleR/G/B, luma…
}
  </template>
</sonic-code>

<docs-lit-demo for="docs-shader-out-demo"></docs-lit-demo>

## Extraction patches / singularities (`extract`)

A GPU pass writes a **score mask** (R channel) into a buffer; `extract` scans it, crops **patches** around peaks, and publishes scalars + `blobUrl` for downstream use.

```mermaid
flowchart LR
  Src[source] --> BufA[BufferA feature map]
  BufA --> BufB[BufferB blur / refine]
  BufB --> BufC[BufferC score mask]
  BufB --> Image[Image overlay]
  Src --> Image
  BufC --> Extract[extract findPeaks]
  Image --> Extract
  Extract --> Patches[blobUrl patches]
```

| Input | Role |
|-------|------|
| `rois` (DP) | Optional manual ROIs `{ x, y, w?, h?, patch? }` |
| `extract-mask` | Score buffer (R channel) — e.g. `buffer-c` |
| `extract-source` | Color pass to crop (`image` by default) |

`detect` scores: mask R channel (prefer a soft map, not hard-clipped), then **renormalized** to the best peak in the batch (`1` = strongest). `findPeaks` sorts and keeps the top ones (NMS ≈ `min(patch/3, 16)` px).

| Output | Role |
|--------|------|
| `extracts` / `extractCount` / `extractSeq` | Items + count + sequence |
| Event `extract` | `ShaderExtractOutput` |
| `readRegion` / `extractNow()` | On-demand API |

**Lazy**: no `readPixels` without a DP reader / `extract` event listener.

<sonic-code language="typescript">
  <template>
@handle(extractKey.extractSeq)
onExtract() {
  const extracts = get(extractKey.extracts) ?? [];
}
  </template>
</sonic-code>

Live Harris → patches → WebGPU: [Visual stack](#docs/_misc/visual-stack.md/visual-stack).

## Précision des buffers (`buffer-format`)

Par défaut, les buffers A–D sont en **RGBA8** (unsigned). Un tenseur Harris naïf (`Ix*Ix`, `Iy*Iy`, `Ix*Iy`) **perd le signe** de `IxIy` et sature les carrés → bords au lieu de coins.

| Valeur | Usage |
|--------|--------|
| `rgba8` (défaut) | Couleur / masques 0–1 |
| `rgba16f` | Calculs signés (Harris, gradients) — recommandé |
| `rgba32f` | Haute précision ; filtrage `NEAREST` si `OES_texture_float_linear` manque |

Repli auto en `rgba8` si `EXT_color_buffer_float` est absent (`console.warn` une fois). L’attribut reflété `active-buffer-format` indique le format réellement utilisé. La passe Image reste le canvas RGBA8.

```html
<sonic-shader buffer-format="rgba16f" buffer-a="…" …></sonic-shader>
```

## API typée (`SonicShaderConfig`)

| Champ / attribut | Type | Rôle |
|------------------|------|------|
| `image` | `string` | GLSL pass Image (**requis**, propriété JS) |
| `bufferA`…`bufferD` / `buffer-a`… | `string` | Passes multipass |
| `common` | `string` | GLSL partagé |
| `bufferFormat` / `buffer-format` | `rgba8` \| `rgba16f` \| `rgba32f` | Format buffers A–D (défaut `rgba8`) ; `active-buffer-format` reflète le format réellement utilisé |
| `channel0`…`channel3` | `string` | URLs, `#id` élément, ou refs buffers (toutes passes) |
| `imageCh0`… / `image-ch0`… | `string` | Override canal : URL, `#id`, `self`, `buffer-a`…, `none` |
| `play` | `boolean` | Boucle RAF (défaut `true`) |
| `playOnHover` / `play-on-hover` | `boolean` | Anime seulement au hover / transition |
| `mouse` | `boolean` | Pointeur → `iMouse` (défaut `true`) |
| `mouseMode` / `mouse-mode` | `ShaderMouseMode` | `direct` \| `target` |
| `mouseSpeed` / `mouse-speed` | `number` | Poursuite target (1/s, défaut `8`) |
| `hoverParam` / `hover-param` | `ShaderHoverParam` | Slot `uParamN` on/off rollover |
| `hoverSpeed` / `hover-speed` | `number` | Easing hover (1/s, défaut `10`) |
| `param0`…`param3` | `number` | → `uParam0`…`uParam3` |
| `colors` | `string` | Jetons CSS (`--sc-accent`) ou couleurs (`#ff0080`), séparés par des espaces, 8 au plus → `uColor0`…`uColor7` (`vec4` RGBA 0..1, sRGB). Relus quand le thème change |
| `dataProvider` | `string` | Publisher entrée (`param0`…) + sortie par défaut |
| `params` | `string` | DP de réglages en direct (voir « État et pilotage par DataProvider ») |
| `outDataProvider` / `out-data-provider` | `string` | Publisher de sortie (défaut = `dataProvider`) |
| `sample` | `boolean` | Lit la couleur sous le pointeur → `sampleR…` / `sampleLuma` |
| `outInterval` / `out-interval` | `number` | Intervalle publication + event `out` (ms, défaut `80`) |
| `extract` | `boolean` | Active extraction patches / singularités |
| `extractInterval` / `extract-interval` | `number` | Throttle extract ms (défaut = out-interval) |
| `extractSource` / `extract-source` | `string` | Pass couleur : `image` \| `buffer-a`… |
| `extractMask` / `extract-mask` | `string` | Pass mask : `none` \| `buffer-a`… |
| `extractThreshold` / `extract-threshold` | `number` | Seuil peaks 0–1 (défaut `0.5`) |
| `extractMax` / `extract-max` | `number` | Cap détection (défaut `8`) |
| `extractPatch` / `extract-patch` | `number` | Patch px par défaut (défaut `16`, max 128) |
| `extractBitmaps` / `extract-bitmaps` | `boolean` | Génère `blobUrl` par item |
| `extractDataProvider` / `extract-data-provider` | `string` | Publisher extract (défaut = out) |
| `aspectRatio` / `aspect-ratio` | `string` | Ratio CSS forcé ; vide : celui de `channel0` (image par URL, ou source d'images de la page `#id`) |
| `dprMax` / `dpr-max` | `number` | Plafond DPR (défaut `2`) |
| `maxFps` / `max-fps` | `number` | Plafond d'images par seconde (défaut `0` : chaque image de l'écran) ; aussi `maxFps` dans `params`. `30` divise par deux le travail du GPU d'un shader plein écran sur mobile |
| `releaseOffscreen` / `release-offscreen` | `boolean` \| `"auto"` | Hors viewport : libère textures/FBO (garde le contexte). `auto` (défaut) : ne libère pas si une passe lit `self`. `dispose` + loseContext au disconnect |

## Taille de rendu et enregistrement (`render-size`, `control.save`)

- `render-size="2048x2048"` : le canvas est rendu à cette taille (16 à 8192 px de côté), indépendamment de sa taille d'affichage. Il reste affiché à la taille de l'élément.
- `render-size="channel0"` : il prend la taille de l'image branchée sur channel0, et la suit quand elle change. La source peut être un élément (`#id`) ou une SonicMediaRef `{url, width, height}` venue d'un DP, par exemple le `last` d'un export `sonic-sketch` / `sonic-paint`.

On s'en sert pour post-traiter une image en pleine résolution (voir les shaders de bibliothèque `finition`, un effet à la fois, et `pile-effets`, 31 effets cumulables choisis par deux masques `param0` et `param2`, grain et teinte réunis dans `param3`) ou pour fournir une source nette à `sonic-vectorize`.

`control="dp.fxCtl"` : `{ save: n }` enregistre l'image rendue en PNG dans l'état, sous `last` (`{url, mime, width, height, size}`), à brancher sur `sonic-media-download source="fxState.last"`.

### Relire des valeurs (`control.read`)

`{ read: n }` lit les valeurs exactes des zones `read-region="buffer-a 0 0 8 32; buffer-a 9 0 8 32"` (passe, x, y, largeur, hauteur en texels, zones séparées par `;` ; 64 zones et 65 536 texels au plus ; aussi `readRegion` dans `params`) et les publie dans l'état, sous `read` : `{ seq, zones: [{ pass, x, y, width, height, values }] }`. `values[(y * width + x) * 4 + canal]`, ligne 0 **en bas** comme `gl_FragCoord`. Buffers `rgba16f` / `rgba32f` : flottants sans arrondi (`null` si non fini) ; sinon octets ramenés à 0…1. `seq` change à chaque demande ; `read` repasse à `null` quand le shader est recompilé. La lecture attend le GPU : à la demande, pas en boucle.

Découper en zones plutôt qu'en JSONata : `$valeurs[$i]` y parcourt tout le tableau à chaque accès. Une matrice de 32 × 32 rangée 4 colonnes par texel se lit d'un bloc avec une zone de 8 × 32.

Usage type : un réseau de neurones entraîné dans les buffers, dont les poids partent en GLSL (`{text, mime: "text/x-glsl"}`) ou en ONNX (`{onnx: {…}}`) par `sonic-media-download`.

Avec des buffers flottants, les canaux sont lus en `highp` : un état relu d'une image à l'autre garde ses 32 bits, y compris sur un GPU mobile.

## État et pilotage par DataProvider

**État publié** dans le DP de sortie (`out-data-provider`, sinon `dataProvider`), à chaque changement seulement (pas à chaque frame), fusionné avec le reste du DP (rien n'est écrasé) ; aussi en event `shader-state` :

| Clé | Rôle |
|-----|------|
| `status` | `idle` (pas de source `image`, pas encore monté, hors écran avec `release-offscreen`, contexte perdu) · `compiling` · `ready` · `error` |
| `error` | Premier message, lisible : `image, ligne 12 : 'foo' : undeclared identifier` (`null` sinon) |
| `errors[]` | `{ pass, line, column, message }` pour **chaque** erreur de **chaque** passe fautive (toutes les passes sont compilées avant d'échouer). `pass` : `image`, `bufferA`…`bufferD`, `common` (l'erreur est dans le code partagé), `prelude`, `vertex`, `runtime` (WebGL2 absent, texture…). `line` est la ligne **de la source de l'utilisateur** (prélude ShaderToy et `common` décomptés), `null` si le pilote ne la donne pas |
| `passes` | Passes compilées, dans l'ordre de rendu (`["bufferA", "image"]`) |
| `activeBufferFormat` | Format réel des buffers A–D après repli |
| `playing` | La boucle d'animation tourne (dépend de `play`, `play-on-hover`, visibilité, `prefers-reduced-motion`) |

Les champs `time`, `frame`, `mouseX/Y`, `hovering`, `sample*` gardent leur publication paresseuse (voir plus haut). Sur un DP partagé avec un formulaire, les clés d'état s'ajoutent aux champs du formulaire ; utiliser `out-data-provider` pour les séparer.

**Réglages en direct** : `params="<DP>"`, prioritaires sur les attributs (une clé absente ou invalide rend la main à l'attribut ; l'attribut n'est jamais réécrit). Valeurs bornées :

| Clé | Valeurs | Effet |
|-----|---------|-------|
| `play`, `playOnHover`, `mouse` | booléen (`true/false`, `1/0`, `"true"/"false"`) | immédiat |
| `mouseMode` | `direct` \| `target` | immédiat |
| `mouseSpeed`, `hoverSpeed` | 0..100 (1/s) | immédiat |
| `dprMax` | 0.25..4 | redimensionne le canvas |
| `maxFps` | 0..240 | plafond d'images par seconde (0 : aucun) |
| `image`, `bufferA`…`bufferD`, `common` | chaîne GLSL (200 000 caractères au plus) ; `image` vide = l'attribut reste en vigueur, un buffer ou `common` vide retire la passe | **recompile** ; une rafale (saisie clavier) est regroupée sur ~120 ms ; l'erreur éventuelle arrive dans `status` / `errors` et le rendu précédent s'arrête, comme avec l'attribut |
| `readRegion` | zones de `control.read` | immédiat |
| `bufferFormat` | `rgba8` \| `rgba16f` \| `rgba32f` | recompile |
| `param0`…`param3` | nombre | remplace l'uniforme `uParamN` venu de l'attribut ou du `dataProvider` ; pratique pour mêler deux sources (défilement sur `dataProvider`, pointeur sur `params`) |

Le `dataProvider` historique (`param0…3`, canaux, `mouseSpeed`, `hoverSpeed`, `extract*`, `rois`) fonctionne comme avant ; `params` ne le remplace pas (priorité : attributs < `dataProvider` < `params`).

Exemple SDUI complet : éditeur GLSL en direct avec affichage de l'erreur et bouton pause.

```json
{ "tagName": "sonic-shader", "attributes": {
    "image": "void mainImage(out vec4 c, in vec2 p){ vec2 uv = p / iResolution.xy; c = vec4(uv, 0.5 + 0.5 * sin(iTime), 1.0); }",
    "params": "fxReglages", "out-data-provider": "fxEtat", "style": "height:240px" } }
{ "tagName": "div", "attributes": { "formDataProvider": "fxReglages" }, "nodes": [
  { "tagName": "sonic-select", "attributes": { "name": "play", "options": [ { "value": "true", "wording": "Animer" }, { "value": "false", "wording": "Pause" } ] } },
  { "tagName": "sonic-textarea", "attributes": { "name": "image", "rows": 6, "placeholder": "void mainImage(out vec4 c, in vec2 p){ … }" } }
] }
{ "tagName": "p", "nodes": [ "État : ", { "tagName": "sonic-value", "attributes": { "dataProvider": "fxEtat", "key": "status" } } ] }
{ "tagName": "pre", "nodes": [ { "tagName": "sonic-value", "attributes": { "dataProvider": "fxEtat", "key": "error" } } ] }
```

## État et visibilité

Un shader qui garde un état via `self` (feedback frame précédente) n’est plus réinitialisé quand il sort de l’écran : avec `release-offscreen="auto"` (défaut), seuls le RAF et les vidéos sont mis en pause ; les FBO restent. Forcer `release-offscreen` (attribut booléen / `true`) restaure l’ancien comportement (libération hors viewport même avec `self`).

Changer `channel0…3` / `*-ch*` re-lie les textures **sans** recompiler ni vider les buffers.

## Effet sur un visage (caméra + tracker + shader)

Recette complète : `sonic-camera` → `sonic-face-tracker` → `sonic-frame-sync` → `sonic-shader`. Exemple : `media/examples/synchro-visage.sdui.json`. Explication de la synchronisation et des trois modes (`sync`, `delay-ms`, `live`) : `media.md`.

1. **Une seule image de référence.** Le shader lit `channel0="#synced"` (le `sonic-frame-sync`), jamais `#cam` directement, sinon l'effet est en avance sur la vidéo de la latence du tracker. Sans `sonic-frame-sync`, le repli est un retard fixe ou le direct (l'effet traîne).
2. **Miroir.** `mirror="true"` sur la caméra (les images envoyées au shader sont retournées) **et** sur le tracker (ses `x` sont retournés pareil). Ne jamais retourner à nouveau dans le shader.
3. **Passer les données au shader.** Seuls `uParam0–3` (4 flottants) viennent du DataProvider (`param0..param3`). Les remplir avec `map` du tracker : `map="param0=x; param1=y; param2=present; param3=size"`, et `dataProvider="<id du tracker>"` sur le shader. Pas de `smooth` plus haut que nécessaire : un lissage ajoute du retard que l'image synchronisée ne compense pas.
4. **Plus de 4 valeurs.** Un flottant 32 bits représente exactement tout entier jusqu'à 2²⁴ : on y loge deux valeurs 0..1 quantifiées sur 12 bits, `p = $floor(a*4095)*4096 + $floor(b*4095)` côté `map`, puis dans le GLSL `float hi = floor(p/4096.); float lo = p - hi*4096.; a = hi/4095.; b = lo/4095.;`. Quatre uniformes portent ainsi huit valeurs de 12 bits. Au-delà, passer une texture de données par le DataProvider (section « Texture de données »).
5. **Points du visage** (MediaPipe, 478 points, repère image 0..1, y vers le bas) : iris gauche/droit 468 / 473, bouche 13 (haut) 14 (bas) 61 / 291 (coins), menton 152, joues 234 / 454, front 10, nez 1, sourcils 105 / 334, paupières 159 / 145 (œil gauche) et 386 / 374 (œil droit). « Gauche/droite » = côté du sujet ; avec le miroir, le côté **écran** est inversé : les clés `blinkLeft/blinkRight` du tracker sont déjà exprimées côté écran.
6. **Pièges JSONata dans `map`** : pas de trigonométrie (calculer les angles dans le shader, à partir de `x`, `y`, `size`, `yaw`, `pitch`, `roll`) ; comparer une valeur absente (`undefined`) donne `undefined`, pas `false` : écrire `present = 1 ? … : 0`, ou `$exists(x)` ; une division par zéro lève une erreur (protéger : `size > 0.001 ? a / size : 0`) ; les clés d'un `formData` sont exposées en `$clé`, l'entrée s'appelle `$input` (pas `$$`).
7. **Vérifier** : lire le DP d'état de `sonic-frame-sync` (`matched` doit être `true` en `sync`, `delayMs` ≈ latence du tracker) et celui du tracker (`latencyMs`, `fps`). `matched: false` en continu = `for` différent entre tracker et synchroniseur, ou `history` trop petit.

## Texture de données

Un canal (`channel0…3`, `imageCh0`, `bufferACh1`…) lu dans le `dataProvider` peut être un objet de données plutôt qu'une image : une grille d'état (carte d'un jeu, cases, compteurs) arrive au shader sans data-URI à encoder côté JSONata ni image à décoder côté navigateur. La texture est mise à jour sur place à chaque changement (pas de recompilation ni de rebind), en filtrage NEAREST, à lire avec `texelFetch`. La première ligne des données est en haut, comme sur une image : `texelFetch(iChannel0, ivec2(x, height - 1 - ligne), 0)`.

```json
{ "channel0": { "width": 16, "height": 33, "channels": 3, "nibbles": "4003104…" } }
```

- `width`, `height` : 1 à 1024.
- Valeurs, rangées texel par texel puis ligne par ligne, `channels` valeurs par texel (1 à 4, défaut 4 ; alpha absent = 255) :
  - `nibbles` : chaîne, un chiffre hexadécimal par valeur, étiré sur 0…255 (`f` → 255). Le shader relit l'entier 0…15 par `floor(texel * 15.0 + 0.5)`. Le plus simple à produire en JSONata (`$substring`, `$join`, `$pad`).
  - `hex` : deux chiffres hexadécimaux par valeur (0…255).
  - `data` : tableau de nombres 0…255.
  - Valeurs manquantes : 0 ; en trop : ignorées.
- La ligne 0 des données est **en haut**, comme une image : `texelFetch(iChannel0, ivec2(x, H - 1 - ligne), 0)`.
- Côté JSONata, construire la chaîne par lignes (`$join`) et ne recalculer que ce qui change ; pour une grille de 16 × 16 cases, une chaîne de 768 chiffres suffit.

## Markup

<sonic-code language="html">
  <template>
&lt;sonic-shader
  mouse
  mouse-mode="target"
  mouse-speed="6"
  hover-param="0"
  hover-speed="12"
  play
  play-on-hover
  release-offscreen="auto"
  channel0="/docs/shader-samples/color.jpg"
&gt;&lt;/sonic-shader&gt;
  </template>
</sonic-code>

Assigne le GLSL via `.image` (et `.bufferA`, …) depuis JS / Lit.

## Events

`error` — compile / link / WebGL (`detail.message`, `detail.pass`, `detail.infoLog`, `detail.errors` = même détail que l'état).

`shader-state` — `SonicShaderState` à chaque changement d'état (`status`, `error`, `errors`, `passes`, `activeBufferFormat`, `playing`).

`out` — snapshot `SonicShaderOutput` (throttlé par `out-interval`, **seulement s’il y a un listener**) : souris, params, samples.

`extract` — snapshot `ShaderExtractOutput` (throttlé, paresseux) : patches manuels + détectés.

## Notes

- WebGL2 requis. Hors viewport (`release-offscreen`) : textures/FBO libérés, contexte conservé (évite loseContext sur le même canvas). Slot navigateur (~8–16) libéré au disconnect.
- **Chaînage d’effets** : multipass dans un seul composant (`buffer-a`… → `image-chN`). Pas de bus texture entre deux `sonic-shader` via dataProvider (une texture de données vient du DP, pas d'un autre shader).
- Vidéos : lecture auto muted + loop.
- Hors scope : Sound, Cubemap, VR ; chaînage multi-instances / contexte GPU partagé.
- Pas d’import dans le bundle `functional` core.

## Bibliothèque de shaders de base

`src/addons/shader/library/` : shaders prêts à l'emploi, un fichier `.glsl` par shader et un index `library.json` (`id`, `title`, `description`, `tags`, `channels` = ce qu'il attend sur `iChannel0…`, `params` = réglages `uParam0…3` avec `min` / `max` / `default`, `version`, `license`). **Les utiliser avant d'en écrire un nouveau** : copier le source dans l'attribut `image` de `sonic-shader`, relier `param0..3` à un store avec les bornes de l'index, et brancher `channel0="#cam"` pour les effets d'image. Disponibles : `plasma`, `kaleidoscope`, `thermal`, `pixelate`, `pixel-art` (voir plus bas), `glitch`, `smoke` (fonds et effets ; `glitch` = rafale ou fond animé, quantité à 0 pour une image propre ; `smoke` = fumée grise sur noir, à poser en `mix-blend-mode: screen`) ; `sobel`, `harris`, `dither-bayer`, `halftone` (traitement d’image) ; `hough-lines`, `hough-circles` (accumulateurs de Hough). Aussi : `transition` (passage du canal 0 au canal 1 piloté par `param0` 0..1 : fondu, volet, cercle, dissolution, pixels, glissement, zoom, losanges — animer `param0` avec une `sonic-timeline` ou un store), `bloom` (halo des zones claires d'une image, d'une scène `sonic-3d` / `sonic-2d`), `degrade` (fond « mesh gradient » aux couleurs du thème : `colors="--sc-base-50 --sc-accent --sc-deco-1 --sc-deco-2"`), `feu` (flammes sur fond noir, en `mix-blend-mode: screen`). Le masque d'un `sonic-motion-detector` (addon media) se branche en canal comme une caméra : effets qui ne touchent que ce qui bouge.

**Chaîner pour la vision** : `sonic-shader id="contours"` (sobel, mode 0, `channel0="#cam"`) puis `sonic-shader channel0="#contours"` (hough-lines ou hough-circles). Les Hough sont en force brute, une passe : afficher l’accumulateur en petit (≈ 360 × 240) et sans détection de pics (il faudrait un second passage). Ces shaders ne sont pas calibrés sur une vraie caméra ; les gains et seuils par défaut sont un point de départ. Un shader ajouté doit être testé (`shader-library.spec.ts` vérifie `mainImage`, 4 réglages au plus, bornes cohérentes) ; changer son comportement incrémente `version`.

## Pixel art (`pixel-art`)

Redessine n'importe quelle source d'images (photo, vidéo, caméra, `sonic-3d`, `sonic-2d`, autre `sonic-shader`) en pixel art à palette limitée. Réglages : `param0` lignes de pixels (hauteur de l'image d'art) ; `param1` palette **et** lissage : partie entière = palette (0 = couleurs de l'attribut `colors`, 8 au plus, sinon niveaux automatiques ; 1 pico8, 2 gameboy, 3 braise, 4 ocean, 5 terre, 6 pastel, 7 nord, 8 cga, 9 zx, 10 mac), décimales = lissage 0..0,99 (`3.5` = braise, lissage 50 %) ; `param2` tramage et son moment : `0..1` après le Kuwahara (tramage final en motifs 2×2), `2..3` avant (la source est pré-tramée, le Kuwahara fond la trame en taches orientées le long des formes), `4..5` les deux ; la force est ce qui dépasse 0, 2 ou 4 (`2.6` = avant, 60 %) ; le **type de trame** s'ajoute par pas de 6 : `0` Knoll 2×2 (défaut, pixel art), `6` Bayer 4×4, `12` Bayer 8×8 (dégradés fins), `18` bruit bleu (grain régulier sans motif), `24` lignes (balayage horizontal), `30` damier (50 % seulement) — `12.6` = Bayer 8×8 après le Kuwahara, 60 % ; `param3` contours.

Ordre du traitement : la couleur cible de chaque pixel d'art est calculée d'abord (échantillon le plus proche de la moyenne de la cellule, mêlé selon le lissage à un Kuwahara anisotrope orienté le long des bords, puis étalonnage OKLab), ensuite tout se décide sur les couleurs de la palette : index, nettoyage des pixels isolés sur les index, contour d'un cran plus sombre dans la palette, tramage à deux couleurs : motif de Knoll 2×2, ou, pour les autres types, part de la seconde couleur tirée de la projection de la cible entre les deux couleurs et seuillée par le motif (Bayer, bruit bleu, lignes, damier ; le même motif sert au pré-tramage). Le même calcul est refait pour les quatre voisins : nettoyage et contours voient les couleurs réellement affichées.

**Toujours le rendre à la résolution d'art** : `render-size` = taille de l'image d'art (même rapport que l'affichage) et `param0` = sa hauteur, agrandi par le navigateur avec `image-rendering: pixelated`. Chaque pixel du canvas est alors un pixel d'art : des dizaines de fois moins de calcul qu'en pleine résolution, et l'agrandissement reste net.

```json
{ "tagName": "sonic-3d", "attributes": { "id": "scene", "dataProvider": "jeu", "style": "position:absolute;inset:0;opacity:0" } }
{ "tagName": "sonic-shader", "attributes": { "dataProvider": "pixels", "image": "<pixel-art.glsl>", "channel0": "#scene",
  "render-size": "192x108", "param0": 108, "param1": 3.3, "param2": 0.6, "param3": 0.6,
  "style": "display:block;width:100%;aspect-ratio:16/9;image-rendering:pixelated" } }
```

- Lissage : presque inutile sur une scène 3D propre, utile sur une photo ou une caméra (grain, bruit, textures fines) ; il efface aussi les détails d'un pixel, à doser.
- Palette du document : `param1: 0.3` (palette 0, lissage 30 %) et `colors="#1a1c2c #5d275d …"` (jetons du thème acceptés).
- Le tramage ne touche que les dégradés (pente qui continue dans le même sens des deux côtés) : un aplat reste uni, un bord ne fait pas de halo, le bruit d'une photo n'est pas tramé ; deux couleurs trop différentes ne sont jamais mélangées.
- Caméra en mouvement : la grille est fixe à l'écran, les bords scintillent comme dans tout pixel art en mouvement ; une caméra 3D qui se déplace par pas d'un pixel d'art l'évite.

## Économie de rendu et robustesse

Un shader sans uniforme de temps (`iTime`, `iFrame`, `iDate`…), sans passe tampon ni vidéo donne une image fixe pour des entrées fixes : il n'est redessiné que lorsqu'un réglage, la souris, la taille ou une source vivante (`#id` dont le `frameSeq` avance) change. La taille de rendu est bornée aux limites du GPU (côté ≤ 8192 et aux maxima du contexte, aire ≤ 4096²), `render-size` compris. Si le contexte WebGL est perdu et que le navigateur ne le rend pas, le composant repart d'une toile neuve (trois essais) ; un composant débranché puis rebranché retrouve aussi un contexte.
