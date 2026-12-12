import { LitElement, css, html } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp, plain } from "../../shared/audio/dp";
import { CounterTrigger } from "../../shared/media/control";
import type { SonicFrameConsumerHost, SonicFrameSource } from "../../shared/mediaRef";
import { BRUSH_DEFAULTS, Stabilizer, Trembler, sanitizeBrush, type BrushSettings } from "../paint/brush";
import { MAX_GESTURE_FILE, densify, fitFrame, gesturesKey, gesturesUrl, readGestures, type GestureStroke, type Gestures } from "./gestures";
import { tipFromValue, tipGeometry } from "../paint/tip";
import { exportSvg, type SvgSource } from "./export";
import { decodeSource, encodeSource, svgText } from "./source";
import {
  Doc, MAX_POINTS_PER_STROKE, MAX_ZOOM, MIN_ZOOM, compactStroke, contentBBox, fitCurvePoints, strokePath, fitView, makeBrush, sanitizeView, strokeBBox, strokeHit, strokeMargin,
  toScreen, toWorld, visibleRect, sanitizeBlend, DEFAULT_VIEW, type BlendMode, type Stroke, type StrokeBrush, type View,
} from "./model";
import { blitBlend, clearDisc, compositeOf, fillDisc, drawStamp, drawStroke, drawStrokes, punch, scratchFor, shareStamps, type Surface } from "./render";
import { intersects } from "../vector/geometry";
import { LayerWorker, sameView, type LayerResult } from "./layer-worker";
import { StrokeStamper } from "./stamps";
import { parseSettingsRefs, readSettings, settingsKey, snapshotSettings, type SettingsRef, type SettingsSnapshot } from "./settings";
import { ROTATE_STEP, ViewGestures, invert, multiply, viewMatrix } from "../../shared/view2d";
import { isSolid, shapeHit, solidRadius, strokeOutline } from "./merge";
import { FLAT_EDITS, MAX_FLAT_VERTICES, deleteFlat, editFlat, recolorManyFlat, eraseFlat, fadeFlat, flatBBox, flatVertices, paintFlat, recolorFlat, safeBoolean, type Backdrop, type FlatEdit, type Region } from "./flat";
import { allRegions, regionAt, selectionInfo, similarRegions, type SelectionInfo } from "./select";
import {
  PAPER_TOLERANCE, coverage, coverageOutline, inkWeight, isPainted, isPaper, paintedAt, recolorStrokes, referenceStroke, similarStrokes, strokeColor, visibleCells,
} from "./paint-select";
import { PassDetector, splitPasses } from "./turns";
import { HEAVY_VERTICES, PIECE_BUDGET_MS, StrokeFlattener, capDisc, type Joint, type Target } from "./flatten-inc";
import { deriveColor, parseColor, toCss, type Rgba } from "./flat-color";
import { colorMap, samplePalette, type ColorMapMode } from "./colormap";
import { dispatch } from "../interactive";
import { PalmGuard, VelocityPressure, pressureCurve, readPen, sanitizeTouchMode } from "../../shared/pen";
import {
  IdbBackend, cleanName, isDrawingId, isReserved, listDrawings, newDrawingId, readCurrent, readPrefs, readStrokes, readView, writeCurrent, writePrefs, writeStrokes,
  type DrawingBackend, type DrawingMeta, type DrawingRecord,
} from "./store";
import { ViewSync } from "../../shared/view-sync";
import { pickColorAt, readCanvasPixel, type Pixel } from "../../shared/pick";
import { safeMediaUrl } from "../../shared/media/urls";
import { centerline, multiArea, multiBBox, pathToMulti, simplifyMulti, type BBox, type Multi, type Pt, unionBBox } from "../vector";
import { applyAffine } from "../../shared/frame-geometry";

/** Exports dont l’URL `blob:` reste valide (`last` et les précédents). */
const EXPORT_KEEP = 4;
const MAX_SIDE = 4096;
/** Le cumul des passes ne se voit qu'avec un mode de fusion ou une opacité partielle. */
/** Morceau d'aplatissement progressif : au moins tant de points et tant de diamètres de long. */
const CHUNK_POINTS = 48;
const CHUNK_DIAMETERS = 6;
/** Tranche de temps de l'aplatissement progressif pendant le geste (ms). */
const FLAT_SLICE_MS = 6;
/** Délai d'enregistrement des préférences après un changement (ms). */
const PREFS_SAVE_MS = 800;
const multiPass = (b: { blend?: string; opacity: number }) => (!!b.blend && b.blend !== "normal") || b.opacity < 0.999;
/** Pause sans trait avant l'enregistrement automatique ; intervalle minimal entre deux vignettes. */
const SAVE_IDLE_MS = 2000;
const THUMB_EVERY_MS = 30_000;

/** Retouches : formes (flat.ts) et conversions de couleurs vers la palette (colormap.ts). */
export type SketchEdit = FlatEdit | "palette" | "levels" | "gradient" | "centerline";
export const SKETCH_EDITS: readonly SketchEdit[] = [...FLAT_EDITS, "palette", "levels", "gradient", "centerline"];
const COLOR_EDIT_MODE: Record<"palette" | "levels" | "gradient", ColorMapMode> = { palette: "nearest", levels: "levels", gradient: "gradient" };
const isColorEdit = (op: SketchEdit): op is "palette" | "levels" | "gradient" => op in COLOR_EDIT_MODE;

/** Rendu de la couche : moteur du dernier rendu et sa durée (ms), mode demandé. */
/**
 * Rendu de la couche. `ms` : durée dans le worker (ou sur le fil principal en `direct`). Détail (moteur `gl`) :
 * `jsMs` préparation en JavaScript (traits, empreintes, appels WebGL), `gpuMs` temps de la carte graphique
 * (`null` si le navigateur ne sait pas la chronométrer, absent tant que la mesure n'est pas arrivée),
 * `latencyMs` délai entre la demande et l'arrivée de l'image (transferts et attente compris), `applyMs` temps
 * pour la poser sur la page, `stamps` empreintes dessinées.
 */
/** Partie visible des traits peints sélectionnés : aire visible par trait (cases), contour, couleurs dominantes. */
type PaintedSelection = { cells: Map<number, number>; cellArea: number; bbox: BBox; outline: [number, number][][]; colors: string[] };

export type SketchRenderState = {
  mode: RenderMode; live: boolean; engine: string; ms: number;
  batches?: number; switches?: number; msaa?: boolean;
  jsMs?: number; gpuMs?: number | null; latencyMs?: number; applyMs?: number; stamps?: number;
  /** Dernier redessin partiel (recoloration, annulation) : durée (ms) et traits redessinés dans la zone. */
  patch?: { ms: number; strokes: number };
};
/** `auto` : worker + carte graphique (2D si indisponible) ; `gpu` : idem ; `cpu` : worker en 2D ; `direct` : fil principal. */
export type RenderMode = "auto" | "gpu" | "cpu" | "direct";
const RENDER_MODES: readonly RenderMode[] = ["auto", "gpu", "cpu", "direct"];

export type GesturesState = { playing: boolean; done: number; total: number; truncated: boolean; loading: boolean; stopped: boolean; error: string | null };

/** Intervalle minimal entre deux publications de l'état pendant un jeu de gestes (ms). */
export const REPLAY_PUBLISH_MS = 150;

export type SketchState = {
  status: "ready" | "error";
  error: string | null;
  zoom: number;
  x: number;
  y: number;
  /** Rotation de la vue (radians). */
  rotation: number;
  strokes: number;
  /** Plafond de traits (`max-strokes`, 0 = aucun) et plafond atteint. */
  maxStrokes: number;
  full: boolean;
  /** Points de tous les traits (après simplification), et ceux du dernier trait avant / après. */
  points: number;
  lastStroke: { before: number; after: number };
  /** Régions d'aplat (une par couleur et par carte), couleurs distinctes, cartes, masques de gomme, aplatissements. */
  regions: number;
  colors: number;
  flats: number;
  masks: number;
  flattened: number;
  drawing: boolean;
  canUndo: boolean;
  canRedo: boolean;
  /** Le dessin a changé depuis le dernier import (`import`) : retouché à la main, retouche appliquée, effacé… */
  modified: boolean;
  tool: string;
  color: string;
  size: number;
  blend: BlendMode;
  /** Dernière couleur prélevée à la pipette (`tool="pick"` ou Alt + clic), même absente de la palette. */
  picked: string | null;
  /** Dernier échantillonnage de palette (`samplePalette`) : couleurs dominantes et leur provenance. */
  sampled: { colors: string[]; from: "selection" | "drawing" } | null;
  /** Dernier import de formes (`import-from`) : `{ layers, regions, ms }` ou `{ error }`. */
  imported: { layers: number; regions: number; ms: number } | { error: string } | null;
  /** Dernier SVG rouvert (`open-from`) : nombre de traits, ou l'erreur. */
  opened: { strokes: number } | { error: string } | null;
  /**
   * Gestes rejoués (`gestures-from`) : en cours ou dernier jeu joué ; `null` avant tout jeu. `stopped` : le jeu a été
   * interrompu (commande `stopGestures`, annulation, nouveau jeu) après `done` traits.
   */
  gestures: GesturesState | null;
  /** Régions d'aplat sélectionnées (`tool="select"` / `"select-color"`) : nombre, couleurs, boîte, aire. */
  selection: SelectionInfo;
  bbox: { x: number; y: number; w: number; h: number } | null;
  /** Dernier export (`control.save` / `savePng`) : à brancher sur `sonic-media-download source="…last"`. */
  last: { url: string; mime: string; width: number; height: number; size: number } | null;
  /** Retouche de la sélection en aperçu (`control.edit`) : opération, aperçu affiché, erreur. */
  edit: { op: SketchEdit | null; preview: boolean; error: string | null; scope: "selection" | "all" };
  render: SketchRenderState;
  /** Carnet (`persist`) : état, dessin ouvert, dessins enregistrés (vignette = URL `blob:`), le plus récent d'abord. */
  library: {
    enabled: boolean;
    status: "off" | "loading" | "saving" | "saved" | "error";
    id: string | null;
    name: string;
    /** Changements non enregistrés ; progression du dernier enregistrement (0..100) ; mode d'enregistrement. */
    dirty: boolean;
    progress: number;
    mode: "auto" | "manual";
    drawings: { id: string; name: string; created: number; updated: number; strokes: number; thumb: string; current: boolean }[];
  };
};

/**
 * Toile de dessin vectoriel à zoom infini. Les traits sont gardés en coordonnées du monde (points, pression,
 * pinceau, graine) et redessinés nets à chaque zoom ; export SVG.
 *
 * Navigation (la même que `sonic-paint navigable`) : molette = zoom sous le curseur (Ctrl + molette /
 * pincement du pavé aussi), glisser avec Espace, bouton du milieu ou `tool="hand"` = déplacer, deux doigts =
 * déplacer, zoomer et tourner ; clavier + − 0, R / Maj+R (tourner de 15°). Pinceau : tout
 * ce que sait faire `sonic-paint` (pointes personnalisées par `tip` / `tip-from`, angle, dispersion…).
 * `tool="pick"` (ou Alt + clic) est une pipette : la couleur vue sous le point, même née d'une fusion, devient
 * celle du pinceau (écrite aussi dans `brush-from`). `tool="select"` sélectionne la région d'aplat sous le point (Maj :
 * ajouter / retirer), `tool="select-color"` toutes les régions de cette couleur (`tolerance`, `contiguous`) ; sur un
 * dessin peint, les traits de la couleur vue (reliés au point avec `select`, voir paint-select.ts) ; une couleur
 * choisie ensuite (`brush-from.color`) recolore la sélection (relativement pour les traits peints : le modelé
 * reste), Suppr la retire, Échap la vide.
 * `tool="erase"` est une gomme au pinceau courant (trou exact ou estompé dans les aplats, masque sur les traits non aplatis ; en empreintes pour une pointe ou un bord doux). Commandes par `control` (compteurs) : `undo`, `redo`, `clear`,
 * `save` (SVG), `savePng`, `fit`, `reset`, `zoomIn`, `zoomOut`, `rotateLeft`, `rotateRight`, `straighten`, `stopGestures`.
 * Vue pilotée par `view-from` ({x, y, zoom, rotation}).
 */
/** Pipette (pointe en bas à gauche, trait sombre bordé de clair) ; croix si le navigateur refuse l'image. */
const PICK_CURSOR = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
  '<g stroke="#fff" stroke-width="4"><path d="M3 21l2-.5L15 10.5 13.5 9 3.5 19z"/><path d="M13 7.5l3.5 3.5M15 6l2.5-2.5a2.1 2.1 0 0 1 3 3L18 9"/></g>' +
  '<g stroke="#111" stroke-width="1.6"><path d="M3 21l2-.5L15 10.5 13.5 9 3.5 19z"/><path d="M13 7.5l3.5 3.5M15 6l2.5-2.5a2.1 2.1 0 0 1 3 3L18 9"/></g></svg>',
)}") 3 21, crosshair`;
/** Au-delà de ce nombre de traits visibles, la couche est redessinée par tranches après un geste de vue. */
const PROGRESSIVE_MIN = 400;
/** Durée d'une tranche du rendu étalé (ms) : laisse respirer l'interface entre deux images. */
const PROGRESSIVE_SLICE_MS = 10;
/** Au-delà de ce nombre de traits visibles, la couche est rendue dans le worker (arrière-plan). */
const WORKER_MIN = 150;
/** Rendu par la carte graphique plus rapide que ça (ms) : la vue est aussi refaite pendant les gestes. */
const LIVE_GL_MS = 150;

/** Distance (px d'écran) au-delà de laquelle un appui qui ferme un menu devient un geste d'outil. */
const DISMISS_SLOP = 12;

/** Un sonic-pop (Concorde) est-il ouvert ? L'appui extérieur qui le ferme ne doit pas tracer. */
function popOpen(): boolean {
  const ctor = typeof customElements !== "undefined" ? (customElements.get("sonic-pop") as unknown as { pops?: Set<{ open?: boolean }> } | undefined) : undefined;
  if (!ctor?.pops) return false;
  for (const pop of ctor.pops) if (pop.open) return true;
  return false;
}

@customElement("sonic-sketch")
export class SonicSketch extends LitElement implements SonicFrameSource, SonicFrameConsumerHost {
  static styles = css`
    :host { display: block; position: relative; line-height: 0; touch-action: none; }
    :host([hidden-preview]) { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; overflow: hidden; }
    canvas { display: block; width: 100%; height: auto; touch-action: none; outline: none; }
    :host([auto-size]) { overflow: hidden; }
    :host([auto-size]) canvas { height: 100%; }
    /* --sketch-overlay-z : place la sélection et le curseur-pinceau au-dessus d'une couche posée sur la toile (ex. effets). */
    canvas.overlay { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: var(--sketch-overlay-z, auto); }
  `;

  @property({ type: Number }) width = 800;
  @property({ type: Number }) height = 600;
  /**
   * La toile prend la taille de l'élément (sa boîte CSS, à donner : `width:100%;height:100%`, plein écran…) au lieu
   * de `width` × `height`. Avec un cadre (`page-width` × `page-height`), le cadre reste fixe : la vue d'origine
   * l'ajuste à l'écran, à l'ouverture et à chaque redimensionnement tant que la vue n'a pas été déplacée.
   */
  @property({ type: Boolean, attribute: "auto-size" }) autoSize = false;
  /**
   * Cadre (« page », en unités du dessin, centré sur l'origine) : photo de fond (`backdrop-from`), export
   * `export-area="page"` et vue d'origine (`reset`, « tout voir »). 0 = la toile à la vue d'origine (width × height).
   */
  /**
   * Export SVG (`save`) avec les traits d'origine embarqués (`<metadata>`, gzip) : le rendu reste un SVG ordinaire,
   * et `open-from` sait le rouvrir trait par trait plus tard.
   */
  @property({ type: Boolean, attribute: "export-source" }) exportSource = false;
  /**
   * DP portant un SVG exporté avec `export-source` (texte, `data:image/svg+xml`, `blob:` ou `{url}`) : à chaque
   * nouvelle valeur, le dessin est remplacé par ses traits (historique neuf, vue d'origine). Un SVG sans source
   * est ignoré (`opened: {error}` dans l'état).
   */
  @property({ type: String, attribute: "open-from" }) openFrom = "";
  @property({ type: Number, attribute: "page-width" }) pageWidth = 0;
  @property({ type: Number, attribute: "page-height" }) pageHeight = 0;
  /**
   * Vue d'origine du cadre : `contain` (défaut) le montre en entier ; `cover` remplit la toile comme une vidéo
   * plein écran (le cadre déborde, on zoome et on se déplace dedans). La photo de fond suit toujours la vue.
   */
  @property({ type: String, attribute: "page-fit" }) pageFit: "contain" | "cover" = "contain";
  @property({ type: String }) background = "#ffffff";
  /**
   * Photo de fond (DP : URL ou `{url}` d'une image — data:image, blob:, https) posée sous le dessin dans le cadre
   * de la toile (width × height à la vue d'origine), qui suit le zoom et la rotation. Jamais exportée ; avec
   * `background="transparent"`, pour dessiner calé sur une prise de vue.
   */
  @property({ type: String, attribute: "backdrop-from" }) backdropFrom = "";
  /** Nombre de traits au plus (0 = sans limite) : au-delà, un nouveau trait est refusé (`full` dans l'état) ; la gomme reste permise. */
  @property({ type: Number, attribute: "max-strokes" }) maxStrokes = 0;
  /**
   * Damier sous le dessin quand le fond est transparent (`background="transparent"`), pour voir ce qui n'est pas
   * dessiné ou à moitié effacé : vide = aucun ; sinon deux couleurs (`"#f4f1ea #e7e1d4"`) ou `true` (gris clairs).
   * Affichage seulement : ni dans les exports, ni dans la toile comme source d'images. Côté en px d'écran :
   * `checker-size` (défaut 8).
   */
  @property({ type: String }) checker = "";
  /**
   * Réglages du dessin pris dans d'autres DataProviders (fond, palette, guides, effets…), enregistrés avec chaque
   * dessin du carnet (`persist`) et remis en place à son ouverture. Liste séparée par des espaces de `store`
   * (tout son état) ou `store.clé1,clé2` (ces clés seulement). Les changer rend le dessin « non enregistré ».
   */
  @property({ type: String, attribute: "settings-from" }) settingsFrom = "";
  /**
   * Préférences de l'utilisateur prises dans d'autres DataProviders (pinceau, outil…), gardées dans le carnet
   * d'une session à l'autre quel que soit le dessin ouvert. Même syntaxe que `settings-from`.
   */
  @property({ type: String, attribute: "prefs-from" }) prefsFrom = "";
  /**
   * Échantillonnage d'une palette (commande `samplePalette` du DP `control`, avec `sampleCount`, défaut 6) : les
   * couleurs dominantes du dessin — de la sélection s'il y en a une —, pondérées par leur surface, sans le fond,
   * sont publiées dans l'état (`sampled`) et envoyées en action `{type: sample-action, payload: {colors, from}}`
   * au store `sample-to` (s'il est donné).
   */
  @property({ type: String, attribute: "sample-to" }) sampleTo = "";
  /**
   * Curseur en forme de pinceau : au-dessus de la toile, à la souris ou au stylet (survol compris), le curseur
   * natif laisse place au contour de l'empreinte qui sera posée (forme, taille au zoom courant, angle,
   * aplatissement ; une croix quand elle est trop petite). Crayon et gomme seulement.
   */
  @property({ type: Boolean, attribute: "brush-cursor" }) brushCursor = false;
  private cursorAt: { x: number; y: number; p: number; a: number } | null = null;
  /** Bout gomme du stylet : `erase` (défaut) le trait devient une gomme ; `none` il dessine. */
  @property({ type: String, attribute: "pen-eraser" }) penEraser = "erase";
  /** Bouton latéral du stylet : `pick` (défaut) pipette, `pan` déplace la vue, `none` dessine. */
  @property({ type: String, attribute: "pen-barrel" }) penBarrel = "pick";
  /** Inclinaison / rotation du stylet : `angle` (défaut) oriente la pointe ; `none` l'ignore. */
  @property({ type: String, attribute: "pen-tilt" }) penTilt = "angle";
  /** Doigt : `auto` (défaut, dessine tant qu'aucun stylet n'a servi, puis déplace la vue), `draw`, `navigate`. */
  @property({ type: String, attribute: "touch" }) touchMode = "auto";
  /** Courbe de pression : exposant (> 1 plus doux, < 1 plus ferme) et pression minimale (0..0,95). */
  @property({ type: Number, attribute: "pressure-curve" }) pressureGamma = 1;
  @property({ type: Number, attribute: "pressure-min" }) pressureMin = 0;
  /** Pression simulée par la vitesse pour la souris et le doigt (lent = appuyé). */
  @property({ type: Boolean, attribute: "simulate-pressure" }) simulatePressure = false;
  private palm = new PalmGuard("auto");
  private velocity = new VelocityPressure();
  /** Orientation (°, monde) donnée par le stylet au début du trait en cours. */
  private penAngle: number | null = null;
  private overlayRaf = 0;
  @property({ type: String, attribute: "sample-action" }) sampleAction = "sampled";
  /**
   * Chaque export (`control.save` / `savePng`) est aussi envoyé en action `{type: export-action (défaut
   * "exported"), payload: {url, mime, width, height, size}}` au store `export-to` (s'il est donné) : un réducteur
   * peut ainsi garder le fichier produit (sortie d'un artefact-outil, envoi, galerie). Les URL `blob:` des
   * EXPORT_KEEP derniers exports restent valides.
   */
  @property({ type: String, attribute: "export-to" }) exportTo = "";
  @property({ type: String, attribute: "export-action" }) exportAction = "exported";
  private sampled: { colors: string[]; from: "selection" | "drawing" } | null = null;
  private settingsVals: Record<string, unknown> = {};
  /** Réglages du dessin actuels et tels qu'enregistrés (instantanés sérialisés). */
  private settingsNow = "";
  private savedSettings = "";
  private prefsReady = false;
  private prefsTimer = 0;
  @property({ type: Number, attribute: "checker-size" }) checkerSize = 8;
  private checkerCache: { key: string; pattern: CanvasPattern } | null = null;
  @property({ type: String }) color = BRUSH_DEFAULTS.color;
  /** Diamètre du pinceau : en pixels d'écran (`size-space="screen"`, défaut) ou en unités du monde. */
  @property({ type: Number }) size = BRUSH_DEFAULTS.size;
  @property({ type: String, attribute: "size-space" }) sizeSpace: "screen" | "world" = "screen";
  @property({ type: Number }) hardness = 1;
  @property({ type: Number }) opacity = BRUSH_DEFAULTS.opacity;
  @property({ type: Number }) spacing = BRUSH_DEFAULTS.spacing;
  @property({ type: Number }) smoothing = 0.3;
  /** Tremblement du tracé 0..1 (contours vivants ; voir `BrushSettings.tremble`). Aussi en direct dans `brush-from`. */
  @property({ type: Number }) tremble = 0;
  /**
   * `paint`, `erase` (gomme au pinceau courant), `pick` (pipette), `select` (région d'aplat au clic, ou traits peints
   * reliés de la couleur vue), `select-color` (régions ou traits peints d'une couleur) ou `hand` (déplacer la vue).
   */
  @property({ type: String }) tool = "paint";
  /** Sélection par couleur : écart de couleur accepté (OKLab ×100 ; 0 = couleur exacte, ~2 à peine visible). */
  @property({ type: Number }) tolerance = 0;
  /** Sélection par couleur : seulement les régions reliées à celle cliquée (sinon tout le dessin). */
  @property({ type: Boolean }) contiguous = false;
  @property({ type: Boolean }) pressure = true;
  @property({ type: String }) tip = "";
  @property({ type: Number }) angle = 0;
  @property({ type: Boolean, attribute: "angle-follow" }) angleFollow = false;
  @property({ type: Number, attribute: "angle-jitter" }) angleJitter = 0;
  @property({ type: Number, attribute: "size-jitter" }) sizeJitter = 0;
  @property({ type: Number }) scatter = 0;
  @property({ type: Number }) roundness = 1;
  /** Mode de fusion des nouveaux traits (`normal`, `multiply`, `screen`, `overlay`… noms CSS `mix-blend-mode`). */
  @property({ type: String }) blend: string = "normal";
  @property({ type: String, attribute: "tip-from" }) tipFrom = "";
  @property({ type: String, attribute: "brush-from" }) brushFrom = "";
  /** DP de la vue `{ x, y, zoom, rotation }` (écrit la vue quand elle diffère de l'actuelle). */
  @property({ type: String, attribute: "view-from" }) viewFrom = "";
  /**
   * Import de formes : DP d'état de `sonic-vectorize` (`paths[{color, d}]`, `width`, `height`, `frame`). Les
   * couches deviennent des aplats (une étape d'annulation) à la commande `import` (DP `control`) ou, avec
   * `import-auto`, à chaque nouveau résultat. Pour retravailler en vectoriel une esquisse pixel, une photo
   * ou l'image d'un shader générateur.
   */
  @property({ type: String, attribute: "import-from" }) importFrom = "";
  @property({ type: Boolean, attribute: "import-auto" }) importAuto = false;
  /**
   * Gestes à rejouer (DP d'un jeu `{width, height, strokes: [{color, size, hardness, opacity, blend, tip…, pts}]}`,
   * voir `gestures.ts`) : chaque nouveau jeu est dessiné trait par trait par la même chaîne qu'un stylet
   * (pression, passes, fusion, aplatissement, gomme), cadre ajusté à la toile. Tout le jeu est UNE étape
   * d'annulation (les traits déjà posés d'un jeu interrompu aussi). Le jeu déjà là au branchement n'est pas rejoué.
   * Pendant le jeu, la toile ne prend pas de nouveau trait ; `control.stopGestures` (compteur) l'arrête, comme
   * `undo`, `redo` et `clear`. L'état est publié au plus toutes les 150 ms pendant le jeu.
   */
  @property({ type: String, attribute: "gestures-from" }) gesturesFrom = "";
  /**
   * Placement : `screen` (là où la source apparaît à l'écran : calque pixel ou shader posé sur le dessin),
   * `view` (ajusté dans la vue courante), `auto` (défaut : `screen` si la source était visible sur la toile).
   */
  @property({ type: String, attribute: "import-place" }) importPlace: "auto" | "screen" | "view" = "auto";
  /**
   * Couleurs ignorées à l'import, séparées par des virgules ; `background` (défaut) = la couleur de fond de
   * la toile (le papier vectorisé ne devient pas une forme) ; vide = tout garder.
   */
  @property({ type: String, attribute: "import-skip" }) importSkip = "background";
  /**
   * L'import remplace tout le dessin (une seule étape d'annulation) au lieu de se poser par-dessus : un import
   * redemandé ne s'empile pas sur le précédent. Aussi `importReplace: true` dans `control`, pour un seul import.
   */
  @property({ type: Boolean, attribute: "import-replace" }) importReplace = false;
  /** Document et révision juste après le dernier import (état `modified`). */
  private importMark = { serial: -1, rev: 0 };
  /**
   * Précision de l'import en pixels de la source (ex. 0,1 pour un tracé au trait fin) : les courbes sont aplaties
   * et simplifiées à cette tolérance, quelle que soit la taille de la toile à l'écran. 0 (défaut) : `simplify` px
   * d'écran, adapté à une source affichée à sa taille.
   */
  @property({ type: Number, attribute: "import-tolerance" }) importTolerance = 0;
  /**
   * Recoloration à l'import : DP d'une palette (liste, chaîne « #a, #b » ou état de `sonic-palette` `{colors}`).
   * Les couleurs distinctes de la source, de la plus étendue à la plus rare, prennent tour à tour les couleurs
   * de la palette. Pour poser les formes d'un shader générateur (couleurs arbitraires) dans l'harmonie du dessin.
   */
  @property({ type: String, attribute: "import-colors-from" }) importColorsFrom = "";
  /** DP de palette (liste, chaîne ou état de `sonic-palette`) des conversions de couleurs ; défaut : `import-colors-from`. */
  @property({ type: String, attribute: "palette-from" }) paletteFrom = "";
  /** DP de vue partagée `{ x, y, zoom, rotation }`, lu et écrit : des toiles superposées restent alignées. */
  @property({ type: String, attribute: "view-sync" }) viewSync = "";
  private sync: ViewSync | null = null;
  private importRuns = new Map<string, number>();
  /** Source d'import la plus récemment changée (relue par la commande `import`). */
  private importLast: string | null = null;
  private importState: unknown = null;
  /** Dernier import : `{ layers, regions, ms }`, ou `{ error }`. */
  private imported: { layers: number; regions: number; ms: number } | { error: string } | null = null;
  /** Réglages du trait rejoué (gestes) : remplacent ceux de `brush-from` le temps du trait. */
  private scripted: Record<string, unknown> | null = null;
  private gestureState: SketchState["gestures"] = null;
  private gestureJob = 0;
  /** Jeu en cours : son numéro, son état, le document où il dessine (groupe d'annulation ouvert). */
  private replay: { job: number; st: GesturesState; doc: Doc } | null = null;
  private gestureSeen = new Map<string, string>();
  /** Gestes en cours : la couche n'est pas redessinée après chaque trait, mais par lots (voir `playGestures`). */
  private deferRender = false;
  @property({ type: String }) control = "";
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";
  @property({ type: Boolean }) readonly = false;
  /**
   * Tolérance de simplification des traits terminés, en pixels d'écran au moment du tracé (0 : aucune).
   * Les points à moins de cette distance de la courbe simplifiée sont retirés (pression comprise).
   */
  @property({ type: Number }) simplify = 0.35;
  /** Sans cache de tuiles (la couche est redessinée entièrement à chaque vue). */
  /** Sans rendu en arrière-plan : la couche est redessinée sur le fil principal (par tranches si besoin). */
  @property({ type: Boolean, attribute: "no-worker" }) noWorker = false;
  /** Sans carte graphique : le worker rend la couche en 2D (même image, plus lent). */
  @property({ type: Boolean, attribute: "no-gpu" }) noGpu = false;
  /** Moteur de rendu de la couche (voir `RenderMode`). */
  @property({ type: String, attribute: "render-mode" }) renderMode: RenderMode = "auto";
  /** Vue refaite pendant les gestes (pincement, glissé, molette) quand la carte graphique rend vite. */
  @property({ type: Boolean, attribute: "live-render" }) liveRender = false;
  /** DP du réglage de rendu : `{ mode, live }` (ou `renderMode` / `renderLive`), ou le mode seul (prioritaire sur `render-mode` / `live-render`). */
  @property({ type: String, attribute: "render-from" }) renderFrom = "";
  private renderPref: { mode?: RenderMode; live?: boolean } = {};

  private effMode(): RenderMode {
    const m = this.renderPref.mode ?? this.renderMode;
    return RENDER_MODES.includes(m) ? m : "auto";
  }
  private effLive(): boolean {
    return this.renderPref.live ?? this.liveRender;
  }
  /**
   * Export PNG (`savePng`) : `export-scale` multiplie la résolution (1 à 8 ; les traits sont redessinés nets à
   * cette taille, ce n'est pas un agrandissement) ; `export-area` = `view` (la vue courante, défaut) ou
   * `content` (tout le dessin, cadré). Aussi en direct dans le DP `control` : `{ savePng: n, exportScale, exportArea }`.
   */
  @property({ type: Number, attribute: "export-scale" }) exportScale = 1;
  @property({ type: String, attribute: "export-area" }) exportArea: "view" | "content" | "page" = "view";
  /**
   * Aplatissement à chaque fin de geste : un trait plein (net, sans pointe ni variation ; opacité et mode de
   * fusion permis) est découpé dans la carte d'aplats du dessus. Sous le trait, chaque région prend la vraie
   * couleur calculée ; ce qui est entièrement recouvert disparaît ; les régions de même couleur sont unies.
   * Les autres traits (doux, pointes) restent en empreintes. `flatten="false"` garde chaque trait tel quel.
   */
  @property({ type: Boolean }) flatten = true;
  /** Ancien nom de `flatten` (faux : pas d'aplatissement). */
  @property({ type: Boolean }) merge = true;
  @property({ type: Boolean, attribute: "hidden-preview" }) hiddenPreview = false;
  /**
   * Carnet de dessins local (IndexedDB) : espace de noms sous lequel les dessins sont rangés (vide : aucune
   * persistance). Le dessin ouvert est réenregistré peu après chaque changement et rouvert au chargement.
   * Commandes du DP `control` : `newDrawing`, `openDrawing` (+ `drawingId`), `duplicateDrawing`,
   * `deleteDrawing` (+ `drawingId`, défaut : le dessin ouvert), `renameDrawing` (+ `drawingName`).
   */
  @property({ type: String }) persist = "";
  /**
   * `auto` (défaut) : le dessin ouvert est enregistré pendant les pauses. `manual` : rien n'est enregistré sans
   * commande (`saveDrawing`, `saveDrawingAs`) ; l'état `library.dirty` dit s'il y a des changements non enregistrés,
   * et changer de dessin n'enregistre pas l'ouvert (à l'interface de prévenir).
   */
  /**
   * Un trait se pose passe par passe, coupé à chaque changement de direction franc (aller-retour de hachure),
   * quand son mode de fusion ou son opacité partielle rend le cumul visible. `false` : une seule forme par trait.
   * Aussi en direct dans `brush-from` (`{passes: false}`).
   */
  @property({ type: Boolean, attribute: "passes", converter: { fromAttribute: (v) => v !== "false" } }) passes = true;
  @property({ type: String, attribute: "save-mode" }) saveMode: "auto" | "manual" = "auto";
  /** DP où lire le nom d'« Enregistrer sous » (clé `name`), ex. celui d'un champ de saisie ; défaut : `control.drawingName`. */
  @property({ type: String, attribute: "name-from" }) nameFrom = "";
  /** Stockage du carnet (remplaçable pour les tests). */
  static drawingBackend: DrawingBackend = new IdbBackend();

  @query("canvas") private canvasEl!: HTMLCanvasElement;
  @query("canvas.overlay") private overlayEl!: HTMLCanvasElement;

  private doc = new Doc();
  private view: View = { ...DEFAULT_VIEW };
  /** Vue pour laquelle `layer` est dessinée. */
  private layerView: View = { ...DEFAULT_VIEW };
  private layer: HTMLCanvasElement | null = null;
  private layerDirty = true;
  private raf = 0;
  private settle = 0;
  private seq = 0;
  private consumers = new Set<object>();
  private live: Record<string, unknown> = {};
  private stab = new Stabilizer();
  private pointer: number | null = null;
  private nav = new ViewGestures({
    view: () => this.view,
    setView: (v, settled) => this.setView(v, settled),
    size: () => this.dims(),
    zoomRange: () => [MIN_ZOOM, MAX_ZOOM],
    fit: () => this.fit(),
  });
  private mode: "none" | "draw" | "erase" | "pan" | "pick" | "select" | "dismiss" = "none";
  /** Appui qui ferme un menu (sonic-pop ouvert) : retenu, il ne devient un geste d'outil que s'il se déplace nettement. */
  private dismissDown: { p: { x: number; y: number }; e: PointerEvent; pen: ReturnType<typeof readPen>; barrel: boolean } | null = null;
  /** Régions d'aplat sélectionnées (par référence : une région remplacée sort de la sélection). */
  private selected = new Set<Region>();
  /** Traits peints sélectionnés (par identifiant : un trait recoloré ou rétabli par l'annulation y reste). */
  private selectedStrokes = new Set<number>();
  private selCache: { key: string; value: PaintedSelection | null } | null = null;
  /** Mesures : dernière recoloration (calcul, ms) et dernier redessin partiel. */
  lastRecolorMs = 0;
  private lastPatch: { ms: number; strokes: number } | null = null;
  private selectStart: { x: number; y: number } | null = null;
  /** Dernière couleur prélevée à la pipette (#rrggbb). */
  private picked: string | null = null;
  private stroke: Stroke | null = null;
  private stamper: StrokeStamper | null = null;
  private trembler = new Trembler(0);
  /** Passes du trait en cours (coupé aux changements de direction francs) : détecteur et points de coupe. */
  private turns: PassDetector | null = null;
  private cutIdx: number[] = [];
  /** Aplatissement progressif du trait en cours (trait plein seulement) et morceau en cours. */
  private flatInc: StrokeFlattener | null = null;
  private flatDoc: { arr: Stroke[]; len: number } | null = null;
  private flatTimer = 0;
  private pieceStart = 0;
  private pieceJoint: Joint = "start";
  private pieceLen = 0;
  /** Empreintes du trait en cours quand il a un mode de fusion (fusionnées à l'affichage). */
  private liveBuf: Surface | null = null;
  private readonly liveKey = {};
  private erased = new Set<number>();
  private space = false;
  private alt = false;
  private hover = false;
  /** Dernier événement de pointeur au-dessus de la toile : sert à remettre le curseur à jour sur Espace / Alt. */
  private lastPtr: PointerEvent | null = null;
  private triggers = new Map<string, CounterTrigger>();
  private unsubs: (() => void)[] = [];
  private last: SketchState["last"] = null;
  private error: string | null = null;
  private lastCompaction = { before: 0, after: 0 };
  private flattened = 0;
  /** Le trait en cours est une gomme (aperçu en trou, appliquée au lever). */
  private erasing = false;
  /**
   * Opacité du trait entier : pendant le geste, ses empreintes vont au tampon à pleine force et le tampon est
   * posé (ou ôté, pour la gomme) à l'opacité du pinceau — comme le rendu final et l'aplatissement.
   */
  private liveBrush: StrokeBrush | null = null;
  private liveAlpha = 1;
  /**
   * Jonction de la passe en cours avec la précédente (monde, rayon) : son disque est ôté du tampon avant chaque
   * affichage, comme le bout arrondi de départ est ôté de la passe à l'aplatissement — la jonction ne fonce pas.
   */
  private liveJoint: [number, number, number] | null = null;
  private eraseBuf: HTMLCanvasElement | null = null;
  /** Retouche en aperçu : traits calculés (non enregistrés), régions issues, liste de départ. */
  private pending: { strokes: Stroke[]; fresh: Set<Region>; base: Stroke[]; len: number; global: boolean } | null = null;
  private liveEdit: { op?: unknown; amount?: unknown; colors?: unknown } = {};
  private editSig = "";
  private editTimer = 0;
  private editError: string | null = null;
  private selVersion = 0;
  /** Carnet. */
  private libStatus: SketchState["library"]["status"] = "off";
  private drawingId: string | null = null;
  private drawingName = "";
  private drawingCreated = 0;
  private drawings: DrawingMeta[] = [];
  private thumbUrls = new Map<Blob, string>();
  private savedRef: { ref: Stroke[] | null; len: number } = { ref: null, len: 0 };
  private saveTimer = 0;
  private libToken = 0;

  get frameSeq(): number { return this.seq; }
  /**
   * Révision du contenu exporté (`toSvg`) : change quand le dessin ou le fond change, pas quand la vue bouge.
   * Un lecteur vectoriel (`sonic-gcode`) s'y fie plutôt qu'à `frameSeq`, qui avance à chaque image affichée.
   */
  get contentSeq(): string { return `${this.doc.serial}:${this.doc.rev}:${this.background}`; }
  getFrameCanvas(): HTMLCanvasElement | null { return this.canvasEl ?? null; }
  registerFrameConsumer(token: object = {}): void { this.consumers.add(token); }
  unregisterFrameConsumer(token: object = {}): void { this.consumers.delete(token); }

  /** Réglages effectifs : attributs puis réglages en direct. */
  brush(): BrushSettings {
    // Trait rejoué : les réglages du geste seuls (pas ceux du pinceau de l'interface), sans lissage ni tremblement.
    if (this.scripted) return sanitizeBrush(sanitizeBrush({ ...BRUSH_DEFAULTS }, { smoothing: 0, pressure: true, tremble: 0 }), this.scripted);
    const base = sanitizeBrush({ ...BRUSH_DEFAULTS }, { size: this.size, hardness: this.hardness, opacity: this.opacity, spacing: this.spacing, smoothing: this.smoothing, color: this.color, pressure: this.pressure, tip: this.tip, angle: this.angle, angleFollow: this.angleFollow, angleJitter: this.angleJitter, sizeJitter: this.sizeJitter, scatter: this.scatter, roundness: this.roundness, tremble: this.tremble });
    return sanitizeBrush(base, this.live);
  }

  /**
   * Précision du tracé : tolérance de simplification (px d'écran, 0..8) ; `simplify` de `brush-from` en direct,
   * sinon l'attribut. 0 = chaque point gardé (tracé le plus fidèle), plus haut = tracé plus épuré.
   */
  simplifyPx(): number {
    const src = this.scripted ?? this.live;
    const v = Number(src.simplify);
    const raw = src.simplify !== undefined && src.simplify !== "" && Number.isFinite(v) ? v : Number(this.simplify);
    return Math.max(0, Math.min(8, raw || 0));
  }

  /** Mode de fusion effectif : réglage en direct, sinon attribut. */
  currentBlend(): BlendMode {
    if (this.scripted) return sanitizeBlend(this.scripted.blend);
    return sanitizeBlend(this.live.blend, sanitizeBlend(this.blend));
  }

  private currentTool(): string {
    const t = typeof this.live.tool === "string" ? (this.live.tool as string) : this.tool;
    return t === "erase" || t === "hand" || t === "pick" || t === "select" || t === "select-color" ? t : "paint";
  }

  private dims(): { w: number; h: number; dpr: number } {
    const w = Math.round(Math.max(16, Math.min(MAX_SIDE, Number(this.width) || 800)));
    const h = Math.round(Math.max(16, Math.min(MAX_SIDE, Number(this.height) || 600)));
    const dpr = Math.max(1, Math.min(2, (typeof devicePixelRatio === "number" && devicePixelRatio) || 1));
    return { w, h, dpr };
  }

  render() {
    const { w, h, dpr } = this.dims();
    return html`<canvas width=${Math.round(w * dpr)} height=${Math.round(h * dpr)} part="canvas" tabindex="0"
      @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp} @pointercancel=${this.onUp}
      @lostpointercapture=${this.onUp} @pointerenter=${() => (this.hover = true)} @pointerleave=${this.onLeave}
      @keydown=${this.onKey} @contextmenu=${(e: Event) => e.preventDefault()}></canvas><canvas class="overlay" aria-hidden="true"
      width=${Math.round(w * dpr)} height=${Math.round(h * dpr)}></canvas>`;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.listen();
    this.observeSize();
    window.addEventListener("keydown", this.onSpace);
    window.addEventListener("keyup", this.onSpace);
    window.addEventListener("keydown", this.onAlt);
    window.addEventListener("keyup", this.onAlt);
    window.addEventListener("blur", this.onBlur);
    window.addEventListener("pagehide", this.flushSave);
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  disconnectedCallback(): void {
    this.sizeObs?.disconnect();
    this.sizeObs = null;
    for (const u of this.unsubs) u();
    this.unsubs = [];
    window.removeEventListener("keydown", this.onSpace);
    window.removeEventListener("keyup", this.onSpace);
    window.removeEventListener("keydown", this.onAlt);
    window.removeEventListener("keyup", this.onAlt);
    window.removeEventListener("blur", this.onBlur);
    cancelAnimationFrame(this.raf);
    this.cancelProgressive();
    this.layerWorker.dispose();
    this.readyLayer?.bitmap?.close();
    this.readyLayer = null;
    clearTimeout(this.settle);
    clearTimeout(this.editTimer);
    window.removeEventListener("pagehide", this.flushSave);
    document.removeEventListener("visibilitychange", this.onVisibility);
    if (this.saveTimer) this.flushSave();
    for (const u of this.exportUrls) URL.revokeObjectURL(u);
    this.exportUrls = [];
    for (const u of this.thumbUrls.values()) URL.revokeObjectURL(u);
    this.thumbUrls.clear();
    super.disconnectedCallback();
  }

  /** Cadre « page » en unités du dessin : celui donné, sinon la toile à la vue d'origine. */
  private pageRect(): { x: number; y: number; w: number; h: number } {
    const pw = Number(this.pageWidth) || 0, ph = Number(this.pageHeight) || 0;
    if (pw > 0 && ph > 0) return { x: -pw / 2, y: -ph / 2, w: pw, h: ph };
    const { w, h } = this.dims();
    return visibleRect(DEFAULT_VIEW, w, h);
  }

  /** Vue d'origine : le cadre ajusté à la toile (rotation gardée), ou la vue par défaut sans cadre. */
  private homeView(rotation = 0): View {
    if (!(Number(this.pageWidth) > 0 && Number(this.pageHeight) > 0)) return { ...DEFAULT_VIEW, rotation };
    const { w, h } = this.dims();
    const page = this.pageRect();
    const v = fitView(page, w, h, 0, rotation);
    if (this.pageFit !== "cover" || !(w > 0 && h > 0)) return v;
    // Remplir : du plus petit au plus grand des deux rapports toile / cadre, même centre.
    const sx = w / page.w, sy = h / page.h;
    const k = Math.max(sx, sy) / Math.min(sx, sy);
    return sanitizeView({ ...v, zoom: Math.min(MAX_ZOOM, v.zoom * k) });
  }

  /** Vue d'origine posée par le composant (et pas par un geste) : refaite si la toile change de taille. */
  private atHome = true;

  private sizeObs: ResizeObserver | null = null;
  private observeSize(): void {
    this.sizeObs?.disconnect();
    this.sizeObs = null;
    if (!this.autoSize) return;
    this.fitToBox();
    if (typeof ResizeObserver === "undefined") return;
    this.sizeObs = new ResizeObserver(() => this.fitToBox());
    this.sizeObs.observe(this);
  }

  /** `auto-size` : la toile prend la taille (px CSS) de la boîte de l'élément. */
  private fitToBox(): void {
    const r = this.getBoundingClientRect();
    if (!(r.width >= 16 && r.height >= 16)) return;
    const w = Math.round(Math.min(MAX_SIDE, r.width)), h = Math.round(Math.min(MAX_SIDE, r.height));
    if (w !== Math.round(Number(this.width)) || h !== Math.round(Number(this.height))) { this.width = w; this.height = h; }
  }

  protected firstUpdated(): void {
    this.canvasEl.addEventListener("wheel", this.onWheel, { passive: false });
    this.layerDirty = true;
    this.compose();
    this.publish();
  }

  protected updated(c: Map<string | number | symbol, unknown>): void {
    if (c.has("maxStrokes")) this.publish();
    if (c.has("control") || c.has("backdropFrom") || c.has("openFrom") || c.has("brushFrom") || c.has("tipFrom") || c.has("viewFrom") || c.has("viewSync") || c.has("importFrom") || c.has("gesturesFrom") || c.has("settingsFrom") || c.has("prefsFrom") || c.has("renderFrom")) this.listen();
    if (c.has("renderMode") || c.has("liveRender") || c.has("noGpu") || c.has("noWorker")) this.renderChanged();
    if (c.has("autoSize")) this.observeSize();
    if (c.has("width") || c.has("height") || c.has("pageWidth") || c.has("pageHeight") || c.has("pageFit")) {
      if (this.atHome) { this.view = this.homeView(this.view.rotation); this.layerView = { ...this.view }; this.sync?.write(this.view); }
      this.layer = null; this.layerDirty = true; this.compose(); this.publish();
    }
    if (c.has("background") || c.has("checker") || c.has("checkerSize")) this.compose();
    if (c.has("tool") && c.get("tool") !== undefined && this.tool !== "select" && this.tool !== "select-color" && this.hasSelection()) { this.clearSelection(); this.drawOverlay(); }
    if (c.has("tool") || c.has("color") || c.has("size")) this.publish();
    if (c.has("persist")) void this.openLibrary();
  }

  /* ------------------------------------------------------------ DataProviders */

  private trigger(name: string): CounterTrigger {
    let t = this.triggers.get(name);
    if (!t) this.triggers.set(name, (t = new CounterTrigger()));
    return t;
  }

  private listen(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
    this.triggers.clear();
    this.settingsVals = {};
    for (const dp of new Set([...this.settingsRefs(), ...this.prefsRefs()].map((r) => r.dp))) {
      this.unsubs.push(listenDp(dp, (v) => this.onSettingsValue(dp, v)));
    }
    if (this.backdropFrom) this.unsubs.push(listenDp(this.backdropFrom, (v) => this.setBackdrop(v)));
    else this.setBackdrop(null);
    if (this.openFrom) this.unsubs.push(listenDp(this.openFrom, (v) => void this.openSvg(v)));
    if (this.brushFrom) this.unsubs.push(listenDp(this.brushFrom, (v) => {
      const before = this.live.color;
      this.live = { ...(v && typeof v === "object" ? (v as Record<string, unknown>) : {}), ...(this.live.tip !== undefined && this.tipFrom ? { tip: this.live.tip } : {}) };
      // Outil de sélection : une couleur choisie (palette, nuancier) recolore la sélection.
      const tool = this.currentTool();
      if ((tool === "select" || tool === "select-color") && this.hasSelection() && typeof this.live.color === "string" && this.live.color !== before) {
        this.recolor(this.live.color);
        return;
      }
      if (tool !== "select" && tool !== "select-color" && this.hasSelection()) { this.clearSelection(); this.drawOverlay(); }
      this.publish();
    }));
    if (this.renderFrom) this.unsubs.push(listenDp(this.renderFrom, (v) => {
      const o = plain(v);
      // `{ mode, live }`, ou les clés `renderMode` / `renderLive` d'un état plus large.
      const ob = o && typeof o === "object" ? (o as Record<string, unknown>) : null;
      const mode = typeof o === "string" ? o : ob ? ob.mode ?? ob.renderMode : undefined;
      const live = ob ? ob.live ?? ob.renderLive : undefined;
      // `live` : booléen, ou « oui »/« non » (case à cocher d'un formulaire).
      const lv = typeof live === "boolean" ? live : live === "oui" || live === "true" ? true : live === "non" || live === "false" || live === "" || live === null ? false : undefined;
      const next = { mode: RENDER_MODES.includes(mode as RenderMode) ? (mode as RenderMode) : undefined, live: lv };
      if (next.mode === this.renderPref.mode && next.live === this.renderPref.live) return;
      this.renderPref = next;
      this.renderChanged();
    }));
    if (this.tipFrom) this.unsubs.push(listenDp(this.tipFrom, (v) => { this.live = { ...this.live, tip: tipFromValue(v) }; this.publish(); }));
    // Plusieurs sources d'import possibles (liste séparée par des espaces), suivies chacune avec ses propres calculs.
    this.importRuns.clear();
    for (const path of this.importSources()) {
      // Un objet publié arrive clé par clé : on relit la valeur complète après la publication (microtâche).
      let first = true, queued = false;
      this.unsubs.push(listenDp(path, () => {
        if (!first) this.importLast = path;
        if (queued) return;
        queued = true;
        queueMicrotask(() => {
          queued = false;
          if (!this.importSources().includes(path)) return;
          const v = plain(get(path));
          this.importState = v;
          const o = (v && typeof v === "object" ? v : {}) as { status?: unknown; runs?: unknown };
          const runs = typeof o.runs === "number" ? o.runs : -1;
          // Un résultat déjà là au branchement n'est pas réimporté ; chaque nouveau calcul prêt l'est (import-auto).
          if (first) { first = false; this.importRuns.set(path, runs); return; }
          if (o.status !== "ready" || runs === this.importRuns.get(path)) return;
          this.importRuns.set(path, runs);
          if (this.importAuto) this.importShapes(v, this.importReplace);
        });
      }));
    }
    // Sources de gestes (liste séparée par des espaces) : un jeu en données, ou l'URL d'un fichier JSON.
    for (const path of String(this.gesturesFrom ?? "").split(/\s+/).filter(Boolean).slice(0, 4)) {
      // Le jeu présent au branchement n'est pas rejoué ; un objet publié arrive clé par clé : relu en microtâche.
      this.gestureSeen.set(path, gesturesKey(plain(get(path))));
      let queued = false;
      this.unsubs.push(listenDp(path, () => {
        if (queued) return;
        queued = true;
        queueMicrotask(() => {
          queued = false;
          if (!String(this.gesturesFrom ?? "").split(/\s+/).includes(path)) return;
          const v = plain(get(path));
          const key = gesturesKey(v);
          if (key === this.gestureSeen.get(path)) return;
          this.gestureSeen.set(path, key);
          void this.receiveGestures(v);
        });
      }));
    }
    this.sync = this.viewSync ? new ViewSync(this.viewSync) : null;
    if (this.sync) {
      this.unsubs.push(this.sync.listen((v) => {
        const next = sanitizeView(v, this.view);
        if (next.x === this.view.x && next.y === this.view.y && next.zoom === this.view.zoom && next.rotation === this.view.rotation) return;
        this.setView(next);
      }));
    }
    if (this.viewFrom) {
      this.unsubs.push(listenDp(this.viewFrom, (v) => {
        const next = sanitizeView(v, this.view);
        if (next.x === this.view.x && next.y === this.view.y && next.zoom === this.view.zoom && next.rotation === this.view.rotation) return;
        this.setView(next);
      }));
    }
    if (this.control) {
      this.unsubs.push(listenDp(this.control, (v) => {
        if (!v || typeof v !== "object") return;
        const c = v as Record<string, unknown>;
        // `{import: n}` : dernier résultat reçu ; avec `importSource`, celui de ce DP (ex. un fichier à importer
        // seulement sur demande, hors de `import-from`).
        if ("import" in c && this.trigger("import").feed(c.import)) {
          const src = typeof c.importSource === "string" && c.importSource.trim() ? c.importSource.trim() : "";
          this.importShapes(src ? plain(get(src)) : undefined, this.importReplace || c.importReplace === true);
        }
        if (typeof c.exportScale === "number" || typeof c.exportScale === "string") this.liveExport.scale = Number(c.exportScale);
        if (c.exportArea === "view" || c.exportArea === "content" || c.exportArea === "page") this.liveExport.area = c.exportArea;
        for (const cmd of ["undo", "redo", "clear", "save", "savePng", "fit", "reset", "zoomIn", "zoomOut", "rotateLeft", "rotateRight", "straighten", "selectAll", "deselect", "deleteSelection", "stopGestures"] as const) {
          if (cmd in c && this.trigger(cmd).feed(c[cmd])) this[cmd]();
        }
        // `{recolor: n, color: "#…"}` : recolore la sélection (couleur du pinceau si `color` est absente).
        if ("recolor" in c && this.trigger("recolor").feed(c.recolor)) this.recolor(typeof c.color === "string" ? c.color : this.brush().color);
        if ("samplePalette" in c && this.trigger("samplePalette").feed(c.samplePalette)) this.samplePalette(Number(c.sampleCount) || 6);
        // Retouches : `edit` + `editAmount` (px d'écran) + `editColors` → aperçu ; `editApply` / `editCancel` (compteurs).
        if ("editApply" in c && this.trigger("editApply").feed(c.editApply)) this.applyEdit();
        if ("editCancel" in c && this.trigger("editCancel").feed(c.editCancel)) this.cancelEdit();
        this.liveEdit = { op: c.edit, amount: c.editAmount, colors: c.editColors };
        this.queueEdit();
        // Carnet.
        const id = isDrawingId(c.drawingId) ? c.drawingId : null;
        if ("newDrawing" in c && this.trigger("newDrawing").feed(c.newDrawing)) void this.newDrawing();
        if ("openDrawing" in c && this.trigger("openDrawing").feed(c.openDrawing) && id) void this.openDrawing(id);
        if ("duplicateDrawing" in c && this.trigger("duplicateDrawing").feed(c.duplicateDrawing)) void this.duplicateDrawing();
        if ("deleteDrawing" in c && this.trigger("deleteDrawing").feed(c.deleteDrawing)) void this.deleteDrawing(id ?? this.drawingId);
        if ("renameDrawing" in c && this.trigger("renameDrawing").feed(c.renameDrawing)) void this.renameDrawing(c.drawingName);
        if ("saveDrawing" in c && this.trigger("saveDrawing").feed(c.saveDrawing)) void this.saveDrawing();
        if ("saveDrawingAs" in c && this.trigger("saveDrawingAs").feed(c.saveDrawingAs)) void this.saveDrawingAs(this.nameFrom ? (plain(get(this.nameFrom)) as { name?: unknown } | null)?.name : c.drawingName);
      }));
    }
  }

  /* ------------------------------------------------------------ rendu */

  private ensureLayer(): HTMLCanvasElement {
    const { w, h, dpr } = this.dims();
    if (!this.layer || this.layer.width !== Math.round(w * dpr) || this.layer.height !== Math.round(h * dpr)) {
      this.layer = document.createElement("canvas");
      this.layer.width = Math.round(w * dpr);
      this.layer.height = Math.round(h * dpr);
      this.layerDirty = true;
    }
    return this.layer;
  }

  private layerSurface(): Surface | null {
    const layer = this.ensureLayer();
    const ctx = layer.getContext("2d");
    if (!ctx) return null;
    const { w, h, dpr } = this.dims();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h, view: this.layerView };
  }

  /**
   * Rendu étalé : après un geste de vue, la nouvelle couche est dessinée hors écran par tranches de quelques ms
   * (dans l'ordre des traits), l'ancienne restant affichée, transformée ; on échange à la fin. Le geste suivant,
   * un nouveau trait ou un changement du dessin l'abandonnent.
   */
  private prog: { canvas: HTMLCanvasElement; view: View; strokes: Stroke[]; i: number; raf: number } | null = null;

  private cancelProgressive(): void {
    this.layerWorker.cancel();
    if (!this.prog) return;
    cancelAnimationFrame(this.prog.raf);
    this.prog = null;
  }

  /** Redessine la couche pour la vue courante : d'un bloc si c'est rapide, sinon par tranches. */
  private renderLayerSoon(): void {
    if (this.prog) { cancelAnimationFrame(this.prog.raf); this.prog = null; }
    if (this.layerAsync()) { this.requestLayer(); return; }
    this.layerWorker.cancel();
    const strokes = this.pending?.strokes ?? this.doc.strokes;
    const { w, h, dpr } = this.dims();
    const view = { ...this.view };
    const rect = visibleRect(view, w, h);
    let n = 0;
    for (const st of strokes) if (intersects(st.bbox, rect) && ++n > PROGRESSIVE_MIN) break;
    if (n <= PROGRESSIVE_MIN || this.deferRender) { this.layerDirty = true; this.compose(); return; }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) { this.layerDirty = true; this.compose(); return; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = this.backgroundColor();
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); }
    const job = { canvas, view, strokes, i: 0, raf: 0, busy: 0 };
    this.prog = job;
    const step = () => {
      if (this.prog !== job) return;
      const v = this.view;
      if (this.gestureActive() || v.x !== view.x || v.y !== view.y || v.zoom !== view.zoom || v.rotation !== view.rotation) { this.prog = null; return; }
      const t0 = performance.now();
      const s: Surface = { ctx, w, h, view };
      while (job.i < strokes.length && performance.now() - t0 < PROGRESSIVE_SLICE_MS) {
        const st = strokes[job.i++];
        if (!intersects(st.bbox, rect) || Math.max(st.bbox.w, st.bbox.h) * view.zoom < 0.4) continue;
        drawStroke(s, st);
      }
      job.busy += performance.now() - t0;
      if (job.i < strokes.length) { job.raf = requestAnimationFrame(step); return; }
      this.prog = null;
      this.layer = canvas;
      this.layerView = view;
      this.layerDirty = false;
      // Mesure : temps de calcul cumulé des tranches (fil principal).
      this.lastLayerMs = job.busy;
      this.lastLayerEngine = "direct";
      this.lastLayerStats = undefined;
      this.publishRender();
      this.compose();
    };
    job.raf = requestAnimationFrame(step);
  }

  /* ---------------------------------------------- rendu en arrière-plan (worker) */

  /** Worker de rendu de la couche (`layer-worker.ts`). */
  private layerWorker = (() => {
    const lw = new LayerWorker((r) => this.onLayerReply(r));
    // Temps de la carte graphique, arrivé après l'image : rattaché au rendu affiché.
    lw.onGpu = (id, ms) => {
      if (id !== this.lastLayerId) { this.pendingGpu = { id, ms }; return; }
      this.lastGpuMs = ms;
      this.publishRender();
    };
    return lw;
  })();
  private lastLayerId = 0;
  private lastGpuMs: number | null | undefined;
  private pendingGpu: { id: number; ms: number | null } | null = null;
  private lastLatency: number | undefined;
  private lastApplyMs: number | undefined;
  /** Couche rendue par le worker, posée dès qu'aucun trait n'est en cours. */
  private readyLayer: LayerResult | null = null;
  /** Ancienne couche gardée pour le prochain échange (pas de grande allocation à chaque rendu). */
  private spareLayer: HTMLCanvasElement | null = null;

  /**
   * La couche se rend dans le worker : worker disponible, pas d'aperçu de retouche ni de rejeu de gestes, et
   * assez de traits visibles pour que ça vaille l'aller-retour (en deçà, le rendu direct est immédiat).
   */
  private layerAsync(): boolean {
    if (this.noWorker || this.effMode() === "direct" || !this.layerWorker.ok || this.pending || this.deferRender) return false;
    const { w, h } = this.dims();
    const rect = visibleRect(this.view, w, h);
    let n = 0;
    for (const st of this.doc.strokes) if (intersects(st.bbox, rect) && ++n > WORKER_MIN) return true;
    return false;
  }

  /** Demande au worker la couche de la vue courante (sans effet si la même demande est en cours). */
  private requestLayer(): void {
    const { w, h, dpr } = this.dims();
    this.layerWorker.gl = !this.noGpu && this.effMode() !== "cpu";
    if (!this.layerWorker.request(this.doc.strokes, this.view, w, h, dpr, this.backgroundColor())) { this.layerDirty = true; this.schedule(); }
  }

  private onLayerReply(r: LayerResult): void {
    if (!r.bitmap) {
      // Worker en panne (repli sur le fil principal) ou copie désynchronisée (renvoyée à la prochaine demande).
      this.layerDirty = true;
      this.schedule();
      return;
    }
    this.readyLayer?.bitmap?.close();
    this.readyLayer = r;
    this.schedule();
  }

  /**
   * Pose la couche venue du worker : son image, plus les traits ajoutés depuis la demande (peu nombreux). Une
   * réponse dont le dessin a changé autrement (annulation, retouche) ou dont la taille ne va plus est jetée.
   */
  private applyReadyLayer(): void {
    const r = this.readyLayer;
    if (!r || this.stroke) return;
    this.readyLayer = null;
    const bitmap = r.bitmap!;
    const { w, h, dpr } = this.dims();
    const st = this.layerWorker.state(this.doc.strokes);
    if (!st || st.rev !== r.rev || r.w !== w || r.h !== h || r.dpr !== dpr || this.pending || this.deferRender) {
      bitmap.close();
      this.layerDirty = true;
      return;
    }
    const tA = performance.now();
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    let c = this.spareLayer;
    if (!c || c.width !== W || c.height !== H) {
      c = document.createElement("canvas");
      c.width = W;
      c.height = H;
    }
    const ctx = c.getContext("2d");
    if (!ctx) { bitmap.close(); return; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(bitmap, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    bitmap.close();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const added = this.doc.strokes.slice(r.len);
    if (added.length) drawStrokes({ ctx, w, h, view: r.view }, added, visibleRect(r.view, w, h));
    this.spareLayer = this.layer && this.layer.width === W && this.layer.height === H ? this.layer : null;
    this.layer = c;
    this.layerView = r.view;
    this.layerDirty = false;
    this.lastLayerMs = r.ms;
    this.lastLayerEngine = r.engine ?? "";
    this.lastLayerStats = r.stats;
    this.lastLatency = r.latency;
    this.lastApplyMs = performance.now() - tA;
    this.lastLayerId = r.id;
    this.lastGpuMs = undefined;
    if (this.pendingGpu?.id === r.id) this.lastGpuMs = this.pendingGpu.ms;
    this.pendingGpu = null;
    this.publishRender();
  }
  private lastLayerStats: { batches: number; switches: number; msaa: boolean; stamps?: number; jsMs?: number } | undefined;

  /** État du rendu, publié à part (sans passer par la sauvegarde). */
  private renderState(): SketchRenderState {
    const st = this.lastLayerStats;
    return {
      mode: this.effMode(), live: this.effLive(), engine: this.lastLayerEngine, ms: Math.round(this.lastLayerMs),
      ...(this.lastPatch ? { patch: this.lastPatch } : {}),
      ...(st && this.lastLayerEngine === "gl" ? {
        batches: st.batches, switches: st.switches, msaa: st.msaa, stamps: st.stamps,
        ...(st.jsMs !== undefined ? { jsMs: Math.round(st.jsMs) } : {}),
        ...(this.lastGpuMs !== undefined ? { gpuMs: this.lastGpuMs === null ? null : Math.round(this.lastGpuMs * 10) / 10 } : {}),
      } : {}),
      ...(this.lastLayerEngine === "gl" || this.lastLayerEngine === "2d" ? {
        ...(this.lastLatency !== undefined ? { latencyMs: Math.round(this.lastLatency) } : {}),
        ...(this.lastApplyMs !== undefined ? { applyMs: Math.round(this.lastApplyMs * 10) / 10 } : {}),
      } : {}),
    };
  }
  /** Réglage de rendu changé : couche refaite avec le nouveau moteur. */
  private renderChanged(): void {
    if (!this.isConnected) return;
    this.layerWorker.cancel();
    this.lastLayerEngine = "";
    this.layerDirty = true;
    this.renderLayerSoon();
    this.publishRender();
  }
  private publishRender(): void {
    if (this.outDataProvider) set(`${this.outDataProvider}.render`, this.renderState());
  }
  /** Seuil du rendu pendant les gestes (ms, voir LIVE_GL_MS). */
  liveGlMs = LIVE_GL_MS;
  /** Moteur du dernier rendu par le worker (`gl` ou `2d`, mesures). */
  lastLayerEngine = "";
  /** Durée du dernier rendu de couche par le worker (ms, mesures). */
  lastLayerMs = 0;

  /** Redessine entièrement la couche pour la vue courante. */
  private renderLayer(): void {
    this.cancelProgressive();
    this.layerView = { ...this.view };
    const s = this.layerSurface();
    if (!s) return;
    s.ctx.clearRect(0, 0, s.w, s.h);
    // Le fond est aussi dans la couche : les modes de fusion le voient sous les traits.
    const bg = this.backgroundColor();
    if (bg) { s.ctx.fillStyle = bg; s.ctx.fillRect(0, 0, s.w, s.h); }
    const t0 = performance.now();
    drawStrokes(s, this.pending?.strokes ?? this.doc.strokes, visibleRect(this.layerView, s.w, s.h));
    this.layerDirty = false;
    // Mesure (rendu complet sur le fil principal ; le rendu étalé n'est pas compté ici).
    const ms = performance.now() - t0;
    if (ms > 4 || this.lastLayerEngine !== "direct") { this.lastLayerMs = ms; this.lastLayerEngine = "direct"; this.lastLayerStats = undefined; this.publishRender(); }
  }

  /** Fond + couche (transformée vers la vue courante pendant un geste) sur la toile visible. */
  private compose(): void {
    const canvas = this.canvasEl;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { w, h, dpr } = this.dims();
    this.applyReadyLayer();
    // Vue en mouvement (pincement, glissé, molette), si la carte graphique rend vite : la vue courante est
    // redemandée dès que la précédente est arrivée — l'image se précise pendant le geste, sans attendre sa fin.
    if (this.effLive() && !this.stroke && !this.layerWorker.wanted && this.lastLayerEngine === "gl" && this.lastLayerMs < this.liveGlMs && !sameView(this.layerView, this.view) && this.layerAsync()) this.requestLayer();
    // Couche à refaire : dans le worker quand le dessin est gros (l'ancienne reste affichée en attendant), sinon ici.
    if (this.layerDirty && !this.gestureActive() && !this.deferRender) {
      if (!this.layerAsync()) this.renderLayer();
      else if (!this.stroke) this.requestLayer();
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const bg = this.backgroundColor();
    if (bg) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    } else {
      const pattern = this.checkerPattern(ctx, dpr);
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, w, h);
      }
    }
    if (this.backdrop) {
      ctx.save();
      const m = viewMatrix(this.view, w, h);
      ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      const pg = this.pageRect();
      ctx.drawImage(this.backdrop, pg.x, pg.y, pg.w, pg.h);
      ctx.restore();
    }
    let layer: HTMLCanvasElement = this.ensureLayer();
    // Gomme en cours : la couche est montrée trouée par le tracé de la gomme.
    this.clearLiveJoint();
    if (this.erasing && this.liveBuf) layer = this.holed(layer, this.liveBuf.ctx.canvas, this.liveAlpha);
    // Couche dessinée pour layerView, montrée dans la vue courante (déplacée, zoomée, tournée) le temps du geste.
    const t = multiply(viewMatrix(this.view, w, h), invert(viewMatrix(this.layerView, w, h)));
    ctx.transform(t[0], t[1], t[2], t[3], t[4], t[5]);
    // Couche réduite pendant un dézoom : lissage de qualité (sinon le détail fin fourmille en points).
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(layer, 0, 0, w, h);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Trait en cours avec fusion : la vue n'a pas bougé depuis son début (sinon il est abandonné).
    // Trait en cours avec fusion : son tampon est dans l'espace de la couche, transformé comme elle.
    if (this.liveBuf && this.stroke && !this.erasing) {
      ctx.save();
      ctx.transform(t[0], t[1], t[2], t[3], t[4], t[5]);
      ctx.globalAlpha = Math.max(0, Math.min(1, this.liveAlpha));
      ctx.globalCompositeOperation = compositeOf(this.stroke.brush.blend);
      ctx.drawImage(this.liveBuf.ctx.canvas, 0, 0, w, h);
      ctx.restore();
    }
    this.seq++;
    this.drawOverlay();
  }

  /**
   * Contour de la sélection, sur une toile à part (jamais dans l'image : ni export, ni source d'images) : trait
   * clair puis pointillés sombres, lisible sur toutes les couleurs, à épaisseur constante à l'écran.
   */
  private drawOverlay(): void {
    const c = this.overlayEl;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const { w, h, dpr } = this.dims();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    const shown = this.pending ? this.pending.fresh : this.selected;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.drawBrushCursor(ctx);
    // Traits peints : contour de leur partie visible (calculé une fois par sélection et contenu).
    const painted = this.paintedSelectionView();
    if (!shown.size && !painted) return;
    const path = new Path2D();
    const ring = (pts: Pt[]) => {
      pts.forEach(([x, y], i) => {
        const [sx, sy] = toScreen(this.view, x, y, w, h);
        if (i === 0) path.moveTo(sx, sy); else path.lineTo(sx, sy);
      });
      path.closePath();
    };
    for (const r of shown) for (const poly of r.shape) for (const rg of poly) ring(rg);
    if (painted) for (const loop of painted.outline) ring(loop);
    ctx.lineJoin = "round";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.setLineDash([]);
    ctx.stroke(path);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(17,17,17,0.95)";
    ctx.setLineDash([5, 4]);
    ctx.stroke(path);
    ctx.setLineDash([]);
  }

  /** Contour de l'empreinte sous le pointeur (`brush-cursor`), en px CSS, trait clair puis sombre. */
  private drawBrushCursor(ctx: CanvasRenderingContext2D): void {
    const at = this.cursorAt;
    if (!at || !this.brushCursor) return;
    const b = this.brush();
    // Diamètre à l'écran : celui de l'empreinte, au zoom courant ; au stylet, celui de la pression du survol (pleine).
    const px = this.worldSize(b) * this.view.zoom * (b.pressure && this.mode === "draw" ? Math.max(0.15, at.p) : 1);
    const rot = ((b.angle + at.a) * Math.PI) / 180 + (this.view.rotation || 0);
    const path = new Path2D();
    if (px < 6) {
      // Trop petit pour une forme lisible : une croix.
      const r = 6;
      path.moveTo(at.x - r, at.y); path.lineTo(at.x - 2, at.y); path.moveTo(at.x + 2, at.y); path.lineTo(at.x + r, at.y);
      path.moveTo(at.x, at.y - r); path.lineTo(at.x, at.y - 2); path.moveTo(at.x, at.y + 2); path.lineTo(at.x, at.y + r);
    } else {
      const geo = b.tip ? tipGeometry(b.tip) : null;
      if (geo && typeof DOMMatrix === "function") {
        const k = px * geo.k;
        const m = new DOMMatrix().translate(at.x, at.y).rotate((rot * 180) / Math.PI).scale(k * b.roundness, k).translate(-geo.cx, -geo.cy);
        path.addPath(new Path2D(b.tip), m);
      } else {
        path.ellipse(at.x, at.y, Math.max(0.5, (px * b.roundness) / 2), px / 2, rot, 0, Math.PI * 2);
      }
    }
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.setLineDash([]);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.stroke(path);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(17,17,17,0.9)";
    ctx.stroke(path);
  }

  private backgroundColor(): string {
    if (!this.background || this.background === "transparent") return "";
    return sanitizeBrush({ ...BRUSH_DEFAULTS }, { color: this.background }).color;
  }

  /** Motif du damier (`checker`), en pixels de l'appareil ; null si aucun. */
  private checkerPattern(ctx: CanvasRenderingContext2D, dpr: number): CanvasPattern | null {
    const raw = String(this.checker ?? "").trim();
    if (!raw || raw === "false") return null;
    const parts = raw === "true" ? [] : raw.split(/[\s,]+/).filter(Boolean);
    const col = (c: string | undefined, d: string) => (c ? sanitizeBrush({ ...BRUSH_DEFAULTS }, { color: c }).color : d);
    const a = col(parts[0], "#ffffff"), b = col(parts[1], "#e6e6e6");
    const cell = Math.max(2, Math.min(64, Number(this.checkerSize) || 8));
    const key = `${a}|${b}|${cell}|${dpr}`;
    if (this.checkerCache?.key === key) return this.checkerCache.pattern;
    const px = Math.max(1, Math.round(cell * dpr));
    const tile = document.createElement("canvas");
    tile.width = tile.height = px * 2;
    const t = tile.getContext("2d");
    if (!t) return null;
    t.fillStyle = a;
    t.fillRect(0, 0, px * 2, px * 2);
    t.fillStyle = b;
    t.fillRect(px, 0, px, px);
    t.fillRect(0, px, px, px);
    const pattern = ctx.createPattern(tile, "repeat");
    if (!pattern) return null;
    // Le contexte dessine en px CSS (échelle dpr) : le motif, en px de l'appareil, est ramené à 1/dpr.
    pattern.setTransform?.(new DOMMatrix([1 / dpr, 0, 0, 1 / dpr, 0, 0]));
    this.checkerCache = { key, pattern };
    return pattern;
  }

  private gestureActive(): boolean {
    return this.mode === "pan" || this.nav.active;
  }

  private schedule(): void {
    if (this.raf) return;
    this.raf = requestAnimationFrame(() => { this.raf = 0; this.compose(); });
  }

  /** Après un geste de vue : redessine nettement une fois la vue stable. */
  private settleLater(): void {
    clearTimeout(this.settle);
    this.settle = window.setTimeout(() => {
      if (this.gestureActive()) return this.settleLater();
      this.renderLayerSoon();
      this.publish();
    }, 90);
  }

  private setView(v: View, immediate = false): void {
    this.view = v;
    this.atHome = false;
    this.sync?.write(v);
    if (immediate) { this.layerDirty = true; this.compose(); } else { this.schedule(); this.settleLater(); }
    this.publish();
  }

  /**
   * Après un changement du dessin dont l'état d'avant est `before` : si la couche montre exactement cet état pour
   * la vue courante (rendu 2D), seule la zone des traits changés est redessinée ; sinon toute la couche.
   */
  private invalidateChanged(before: Stroke[]): void {
    if (this.pending && (this.pending.base !== this.doc.strokes || this.pending.len !== this.doc.strokes.length)) this.pending = null;
    if (!this.redrawChanged(before)) { this.invalidate(); return; }
    this.pruneSelection();
    this.compose();
    this.publish();
    this.publishRender();
  }

  /**
   * Redessin partiel : la zone (pixels de l'appareil) des traits ajoutés, retirés ou remplacés est vidée, son fond
   * reposé, puis les traits qui la touchent y sont redessinés dans l'ordre, au pixel près comme un rendu complet.
   * Faux si la couche ne s'y prête pas (en retard, rendue par la carte graphique, aperçu, geste en cours, ordre des
   * traits changé, zone presque aussi grande que la toile).
   */
  private redrawChanged(before: Stroke[]): boolean {
    const after = this.doc.strokes;
    if (before === after) return !this.layerDirty;
    const layer = this.layer;
    if (!layer || this.layerDirty || this.pending || this.prog || this.stroke || this.deferRender || this.readyLayer || this.layerWorker.wanted) return false;
    if (!sameView(this.layerView, this.view) || (this.lastLayerEngine !== "direct" && this.lastLayerEngine !== "2d")) return false;
    const t0 = performance.now();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const grow = (st: Stroke) => {
      const pad = (st.brush.size || 0) * (0.25 + 0.5 * (st.brush.sizeJitter || 0));
      x0 = Math.min(x0, st.bbox.x - pad); y0 = Math.min(y0, st.bbox.y - pad);
      x1 = Math.max(x1, st.bbox.x + st.bbox.w + pad); y1 = Math.max(y1, st.bbox.y + st.bbox.h + pad);
    };
    if (before.length === after.length) {
      for (let i = 0; i < after.length; i++) if (before[i] !== after[i]) { grow(before[i]); grow(after[i]); }
    } else {
      // Ajouts et retraits seulement : les traits communs gardent leur ordre.
      const inA = new Set(after), inB = new Set(before);
      let j = 0;
      for (const st of before) {
        if (!inA.has(st)) { grow(st); continue; }
        while (j < after.length && !inB.has(after[j])) grow(after[j++]);
        if (after[j++] !== st) return false;
      }
      while (j < after.length) { if (inB.has(after[j])) return false; grow(after[j++]); }
    }
    if (!Number.isFinite(x0)) return true;
    const { w, h, dpr } = this.dims();
    const view = this.layerView;
    let sx0 = Infinity, sy0 = Infinity, sx1 = -Infinity, sy1 = -Infinity;
    for (const [wx, wy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
      const [sx, sy] = toScreen(view, wx, wy, w, h);
      sx0 = Math.min(sx0, sx); sy0 = Math.min(sy0, sy); sx1 = Math.max(sx1, sx); sy1 = Math.max(sy1, sy);
    }
    const W = layer.width, H = layer.height;
    const rx = Math.max(0, Math.floor(sx0 * dpr - 2)), ry = Math.max(0, Math.floor(sy0 * dpr - 2));
    const rw = Math.min(W, Math.ceil(sx1 * dpr + 2)) - rx, rh = Math.min(H, Math.ceil(sy1 * dpr + 2)) - ry;
    if (rw <= 0 || rh <= 0) return true;
    if (rw * rh > 0.6 * W * H) return false;
    let patch = this.patchCanvas;
    if (!patch) patch = this.patchCanvas = document.createElement("canvas");
    if (patch.width < rw || patch.height < rh) { patch.width = Math.max(patch.width, rw); patch.height = Math.max(patch.height, rh); }
    const pctx = patch.getContext("2d");
    const lctx = layer.getContext("2d");
    if (!pctx || !lctx) return false;
    pctx.setTransform(1, 0, 0, 1, 0, 0);
    pctx.globalAlpha = 1;
    pctx.globalCompositeOperation = "source-over";
    pctx.clearRect(0, 0, rw, rh);
    const bg = this.backgroundColor();
    if (bg) { pctx.fillStyle = bg; pctx.fillRect(0, 0, rw, rh); }
    // Mêmes coordonnées que la couche, décalées d'un nombre entier de pixels : le même rendu, au pixel près.
    pctx.setTransform(dpr, 0, 0, dpr, -rx, -ry);
    const [ax, ay] = toWorld(view, rx / dpr, ry / dpr, w, h), [bx, by] = toWorld(view, (rx + rw) / dpr, ry / dpr, w, h);
    const [cx, cy] = toWorld(view, rx / dpr, (ry + rh) / dpr, w, h), [ex, ey] = toWorld(view, (rx + rw) / dpr, (ry + rh) / dpr, w, h);
    const area = { x: Math.min(ax, bx, cx, ex), y: Math.min(ay, by, cy, ey), w: 0, h: 0 };
    area.w = Math.max(ax, bx, cx, ex) - area.x; area.h = Math.max(ay, by, cy, ey) - area.y;
    const n = drawStrokes({ ctx: pctx, w, h, view }, after, area);
    lctx.save();
    lctx.setTransform(1, 0, 0, 1, 0, 0);
    lctx.globalAlpha = 1;
    lctx.globalCompositeOperation = "source-over";
    lctx.clearRect(rx, ry, rw, rh);
    lctx.drawImage(patch, 0, 0, rw, rh, rx, ry, rw, rh);
    lctx.restore();
    this.lastPatch = { ms: Math.round(performance.now() - t0), strokes: n };
    return true;
  }
  private patchCanvas: HTMLCanvasElement | null = null;

  private invalidate(): void {
    // Le dessin a changé sous l'aperçu (trait, annulation…) : l'aperçu ne vaut plus.
    if (this.pending && (this.pending.base !== this.doc.strokes || this.pending.len !== this.doc.strokes.length)) this.pending = null;
    this.pruneSelection();
    this.cancelProgressive();
    this.layerDirty = true;
    this.compose();
    this.publish();
  }

  /* ------------------------------------------------------------ entrées */

  private local(e: { clientX: number; clientY: number }): { x: number; y: number } {
    const r = this.canvasEl.getBoundingClientRect();
    const { w, h } = this.dims();
    return { x: ((e.clientX - r.left) / Math.max(1, r.width)) * w, y: ((e.clientY - r.top) / Math.max(1, r.height)) * h };
  }

  private onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    this.nav.wheel(e, this.local(e));
  };

  private onSpace = (e: KeyboardEvent): void => {
    if (e.code !== "Space") return;
    if (e.type === "keydown" && !this.hover && this.shadowRoot?.activeElement !== this.canvasEl) return;
    if (e.type === "keydown") e.preventDefault();
    this.space = e.type === "keydown";
    this.refreshCursor();
  };

  /** Alt (pipette avec le crayon) change le curseur tout de suite, sans attendre un mouvement. */
  private onAlt = (e: KeyboardEvent): void => {
    if (e.key !== "Alt" || this.alt === (e.type === "keydown")) return;
    this.alt = e.type === "keydown";
    if (this.hover) this.refreshCursor();
  };

  /** Fenêtre quittée touche enfoncée : le keyup n'arrivera pas. */
  private onBlur = (): void => {
    if (!this.space && !this.alt) return;
    this.space = false;
    this.alt = false;
    this.refreshCursor();
  };

  private onKey = (e: KeyboardEvent): void => {
    if (this.nav.key(e)) { /* vue */ }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? this.redo() : this.undo(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") this.selectAll();
    else if ((e.key === "Delete" || e.key === "Backspace") && this.hasSelection() && !this.readonly) this.deleteSelection();
    else if (e.key === "Escape" && this.pending) this.cancelEdit();
    else if (e.key === "Escape" && this.hasSelection()) this.deselect();
    else return;
    e.preventDefault();
  };

  private onDown = (e: PointerEvent): void => {
    this.down(e);
    this.lastPtr = e;
    this.alt = e.altKey;
    this.refreshCursor();
  };

  private down(e: PointerEvent): void {
    if (this.readonly || this.gestureState?.playing) return;
    this.canvasEl.focus({ preventScroll: true });
    const p = this.local(e);
    try { this.canvasEl.setPointerCapture(e.pointerId); } catch { /* pointeur synthétique */ }
    e.preventDefault();
    const tool = this.currentTool();
    this.palm.mode = sanitizeTouchMode(this.touchMode);
    this.palm.note(e);
    const pen = readPen(e);
    const barrel = pen.barrel && this.penBarrel !== "none" && this.penBarrel !== "draw";
    // Main, bouton du milieu, espace ; bouton latéral en mode « pan » ; doigt quand un stylet sert (paume).
    const pan = e.button === 1 || this.space || tool === "hand" || (barrel && this.penBarrel === "pan") || this.palm.navigates(e);
    const r = this.nav.down(e.pointerId, p, this.pointer === null && pan);
    if (r === "pinch") {
      // Un second doigt : c'est un geste de vue, le trait commencé est abandonné.
      this.cancelStroke();
      this.dismissDown = null;
      this.mode = "none";
      this.pointer = null;
      return;
    }
    if (this.pointer !== null || this.nav.count > 1) return;
    if (r === "pan") {
      this.mode = "pan";
      this.pointer = e.pointerId;
      return;
    }
    if (e.pointerType === "mouse" && e.button !== 0) { this.nav.up(e.pointerId); return; }
    this.pointer = e.pointerId;
    // Un menu est ouvert : cet appui sert d'abord à le fermer. Rien n'est tracé (ni pipette, ni sélection) tant que
    // le pointeur ne s'est pas nettement déplacé ; un simple tapotement ne laisse aucune trace.
    if (popOpen()) {
      this.mode = "dismiss";
      this.dismissDown = { p, e, pen, barrel };
      return;
    }
    this.beginTool(p, e, tool, pen, barrel);
  }

  /** Démarre l'outil courant au point d'appui (pipette, sélection, trait ou gomme). */
  private beginTool(p: { x: number; y: number }, e: PointerEvent, tool: string, pen: ReturnType<typeof readPen>, barrel: boolean): void {
    if (barrel && this.penBarrel === "pick") {
      this.mode = "pick";
      this.pick(e, false);
      return;
    }
    if (tool === "select" || tool === "select-color") {
      this.mode = "select";
      this.selectStart = p;
      return;
    }
    if (tool === "pick" || (e.altKey && tool === "paint")) {
      this.mode = "pick";
      this.pick(e, false);
      return;
    }
    const eraserTip = pen.eraser && this.penEraser !== "none";
    this.penAngle = this.penTilt !== "none" ? this.angleOfPen(pen) : null;
    this.startStroke(p, e, tool === "erase" || eraserTip);
  }

  /** Orientation (°, dans le monde) donnée par le stylet : sa rotation si connue, sinon la direction de son inclinaison. */
  private angleOfPen(pen: ReturnType<typeof readPen>): number | null {
    const screen = pen.twist !== null ? pen.twist : pen.hasTilt ? (pen.azimuth * 180) / Math.PI : null;
    if (screen === null) return null;
    return screen - ((this.view.rotation || 0) * 180) / Math.PI;
  }

  private onMove = (e: PointerEvent): void => {
    const p = this.local(e);
    this.lastPtr = e;
    this.alt = e.altKey;
    this.hover = true;
    this.refreshCursor();
    if (this.nav.move(e.pointerId, p)) return;
    if (e.pointerId !== this.pointer) return;
    if (this.mode === "dismiss") {
      const d = this.dismissDown;
      if (!d || Math.hypot(p.x - d.p.x, p.y - d.p.y) < DISMISS_SLOP) return;
      // Déplacement net : c'était bien un geste d'outil, il part du point d'appui.
      this.dismissDown = null;
      this.mode = "none";
      this.beginTool(d.p, d.e, this.currentTool(), d.pen, d.barrel);
      if (this.mode === "none") return;
    }
    if (this.mode === "pick") { this.pick(e, false); return; }
    if (this.mode === "draw") {
      const events = typeof e.getCoalescedEvents === "function" ? e.getCoalescedEvents() : [];
      for (const ev of events.length ? events : [e]) this.extendStroke(this.local(ev), ev);
      this.compose();
    }
  };

  private onLeave = (): void => {
    this.hover = false;
    // Toujours capturé (geste en cours) : le curseur reste celui du geste.
    if (this.pointer !== null) return;
    this.lastPtr = null;
    this.refreshCursor();
  };

  /**
   * Curseur natif selon ce que ferait un clic ici : main ouverte (Espace, outil main) ou fermée (vue en cours de
   * déplacement), pipette (outil, Alt avec le crayon, bouton du stylet), main à doigt pour la sélection, croix pour le
   * crayon et la gomme (ou aucun, remplacé par le contour de l'empreinte avec `brush-cursor`).
   */
  private nativeCursor(e: PointerEvent): string {
    if (this.readonly || this.gestureState?.playing || e.pointerType === "touch") return "";
    if (this.mode === "pan" || (this.pointer !== null && this.nav.active)) return "grabbing";
    const tool = this.currentTool();
    if (this.space || tool === "hand") return "grab";
    if (this.mode === "pick" || tool === "pick" || (this.alt && tool === "paint")) return PICK_CURSOR;
    if (this.mode === "select" || tool === "select" || tool === "select-color") return "pointer";
    if (this.brushCursor) return "none";
    return "crosshair";
  }

  /** Remet à jour le curseur natif et le curseur-pinceau (souris et stylet seulement ; le tactile n'en a pas). */
  private refreshCursor(): void {
    if (!this.canvasEl) return;
    const e = this.lastPtr;
    const cursor = e ? this.nativeCursor(e) : "";
    let next: typeof this.cursorAt = null;
    if (e && cursor === "none") {
      const p = this.local(e);
      const a = this.penTilt !== "none" ? this.angleOfPen(readPen(e)) : null;
      next = { x: p.x, y: p.y, p: e.pointerType === "pen" && e.pressure > 0 ? e.pressure : 1, a: a ?? 0 };
    }
    if (this.canvasEl.style.cursor !== cursor) this.canvasEl.style.cursor = cursor;
    if (!next && !this.cursorAt) return;
    this.cursorAt = next;
    this.scheduleOverlay();
  }

  private scheduleOverlay(): void {
    if (this.overlayRaf) return;
    if (typeof requestAnimationFrame !== "function") { this.drawOverlay(); return; }
    this.overlayRaf = requestAnimationFrame(() => { this.overlayRaf = 0; this.drawOverlay(); });
  }

  private onUp = (e: PointerEvent): void => {
    this.nav.up(e.pointerId);
    try { this.canvasEl.releasePointerCapture(e.pointerId); } catch { /* déjà relâché */ }
    if (e.pointerId !== this.pointer) return;
    if (this.mode === "draw") this.endStroke(e);
    else if (this.mode === "pick") this.pick(e, e.type === "pointerup");
    else if (this.mode === "select" && e.type === "pointerup") this.selectAt(this.local(e), e.shiftKey);
    else if (this.mode === "pan") this.settleLater();
    this.dismissDown = null;
    this.pointer = null;
    this.mode = "none";
    if (!this.hover) this.lastPtr = null;
    this.refreshCursor();
    this.publish();
  };

  /* ------------------------------------------------------------ traits */

  /** Diamètre du pinceau en unités du monde. */
  private worldSize(b: BrushSettings): number {
    return this.sizeSpace === "world" ? b.size : b.size / this.view.zoom;
  }

  /** Pression d'un événement : stylet (courbe appliquée), ou simulée par la vitesse (`simulate-pressure`). */
  private pressureOf(e: PointerEvent): number {
    // Réglages en direct (DP du pinceau : pressureCurve, pressureMin, simulatePressure) prioritaires sur les attributs.
    const L = this.live, num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
    const gamma = num(L.pressureCurve, this.pressureGamma), min = num(L.pressureMin, this.pressureMin);
    if (e.pointerType === "pen") return pressureCurve(e.pressure > 0 ? e.pressure : 0.5, gamma, min);
    if (!(typeof L.simulatePressure === "boolean" ? L.simulatePressure : this.simulatePressure)) return 1;
    return pressureCurve(this.velocity.feed(e.clientX, e.clientY, e.timeStamp || performance.now()), gamma, min);
  }

  private startStroke(p: { x: number; y: number }, e: PointerEvent, erase = false): void {
    if (!erase && this.isFull()) {
      this.mode = "none";
      this.pointer = null;
      this.dispatchEvent(new CustomEvent("sketch-full", { detail: { max: this.strokeCap() }, bubbles: true, composed: true }));
      this.publish();
      return;
    }
    const lv = this.layerView, v = this.view;
    // Couche en retard sur la vue : rendue ici si c'est rapide ; sinon le trait se pose sur l'ancienne (montrée
    // transformée) et la nouvelle, demandée au worker, arrive après le trait avec lui.
    if ((this.layerDirty && !this.deferRender) || !sameView(lv, v)) {
      this.applyReadyLayer();
      if ((this.layerDirty && !this.deferRender) || !sameView(this.layerView, v)) {
        if (this.layerAsync()) this.requestLayer();
        else this.renderLayer();
      }
    }
    this.erasing = erase;
    // Gomme : disque net de la taille du pinceau, tracé dans un tampon qui troue l'aperçu.
    // Gomme : le pinceau courant (taille, forme, dureté, opacité…), en noir et sans fusion.
    const b0 = erase ? { ...this.brush(), color: "#000000" } : this.brush();
    // Stylet incliné ou tourné : la pointe suit son orientation (ajoutée à l'angle du pinceau).
    const b = this.penAngle !== null ? { ...b0, angle: (((b0.angle + this.penAngle) % 360) + 360) % 360 } : b0;
    this.velocity.reset();
    const brush = makeBrush(b, this.worldSize(b), erase ? "normal" : this.currentBlend());
    const solidEraser = erase && isSolid(brush, []);
    this.liveBrush = { ...brush, opacity: 1 };
    this.liveJoint = null;
    this.liveAlpha = brush.opacity;
    const seed = (Math.random() * 4294967296) >>> 0;
    this.stroke = { id: this.doc.nextId++, brush, pts: [], seed, bbox: { x: 0, y: 0, w: 0, h: 0 } };
    this.stamper = new StrokeStamper(brush, seed);
    this.trembler = new Trembler(seed);
    this.cutIdx = [];
    // Passes : trait en fusion ou translucide, gomme pleine partielle (repasser efface davantage).
    this.turns = this.currentPasses() && multiPass(brush) && (!erase || solidEraser) ? new PassDetector(brush.size) : null;
    this.startFlatInc(brush, erase);
    this.liveBuf = null;
    if (brush.blend || erase || brush.opacity < 0.999) {
      const s = this.layerSurface();
      this.liveBuf = s ? scratchFor(s, this.liveKey) : null;
    }
    this.stab.reset();
    this.mode = "draw";
    this.extendStroke(p, e);
    this.compose();
    this.publish();
  }

  private extendStroke(p: { x: number; y: number }, e: PointerEvent): void {
    const st = this.stroke, stamper = this.stamper;
    if (!st || !stamper) return;
    if (st.pts.length >= MAX_POINTS_PER_STROKE * 3) return;
    const b = this.brush();
    const s = this.stab.feed({ x: p.x, y: p.y, p: this.pressureOf(e) }, b.smoothing);
    const t = this.trembler.apply(s.x, s.y, s.p, b.tremble, b.size);
    this.addPoint(t.x, t.y, t.p);
  }

  private addPoint(sx: number, sy: number, pr: number): void {
    const st = this.stroke, stamper = this.stamper;
    if (!st || !stamper) return;
    const { w, h } = this.dims();
    const [x, y] = toWorld(this.view, sx, sy, w, h);
    const n = st.pts.length;
    if (n >= 3 && st.pts[n - 3] === x && st.pts[n - 2] === y) return;
    // Le segment qui arrive revient sur une partie déjà tracée : ce qui est tracé se pose (avec son mode) et la
    // passe suivante, ce segment compris, repart d'un tampon vide — les passes se cumulent à l'écran comme dans l'aplat final.
    if (n >= 3) this.pieceLen += Math.hypot(x - st.pts[n - 3], y - st.pts[n - 2]);
    if (n >= 3 && this.turns?.feed(x, y)) {
      const c = n / 3 - 1;
      this.cutIdx.push(c);
      this.clearLiveJoint();
      this.pieceBoundary(c, "pass");
      this.pieceLen = Math.hypot(x - st.pts[n - 3], y - st.pts[n - 2]);
      const layer = this.layerSurface();
      const joint: [number, number, number] = [st.pts[n - 3], st.pts[n - 2], solidRadius(st.brush, [0, 0, st.pts[n - 1]])];
      // La passe qui se termine couvre tout le disque de jonction (les empreintes, espacées et en retard sur le
      // lissage, s'arrêtent avant) : le disque retiré ensuite de la passe suivante ne laisse pas de croissant vide.
      // Un pixel de plus : les bords anticrénelés des deux disques ne laissent pas de liseré clair.
      if (this.liveBuf && isSolid(st.brush, [])) fillDisc(this.liveBuf, joint[0], joint[1], joint[2] + 1 / this.liveBuf.view.zoom, (this.liveBrush ?? st.brush).color);
      if (this.liveBuf && layer) {
        if (this.erasing) punch(layer, this.liveBuf.ctx.canvas, this.liveAlpha);
        else blitBlend(layer, this.liveBuf.ctx.canvas, st.brush.blend, this.liveAlpha);
        this.liveBuf = scratchFor(layer, this.liveKey);
      }
      this.liveJoint = joint;
    } else if (n < 3) this.turns?.feed(x, y);
    st.pts.push(x, y, pr);
    // Trait long d'une seule passe (ou trait couvrant) : il est aussi livré par tronçons à l'aplatissement progressif.
    const last = st.pts.length / 3 - 1;
    if (this.flatInc && last - this.pieceStart >= CHUNK_POINTS && this.pieceLen >= CHUNK_DIAMETERS * st.brush.size) {
      this.pieceBoundary(last, "chunk");
      this.pieceLen = 0;
    }
    const surface = this.liveBuf ?? this.layerSurface();
    if (!surface) return;
    surface.view = this.layerView;
    const drawn = this.liveBrush ?? st.brush;
    for (const stamp of stamper.feed(x, y, pr)) drawStamp(surface, drawn, stamp);
  }

  private endStroke(e: PointerEvent): void {
    const st = this.stroke;
    if (st && e.type === "pointerup") {
      const b = this.brush();
      if (b.smoothing > 0) {
        const target = this.local(e);
        for (let i = 0; i < 8; i++) {
          const s = this.stab.feed({ x: target.x, y: target.y, p: this.pressureOf(e) }, b.smoothing);
          const t = this.trembler.apply(s.x, s.y, s.p, b.tremble, b.size);
          this.addPoint(t.x, t.y, t.p);
        }
      }
    }
    this.clearLiveJoint();
    this.liveJoint = null;
    const live = this.liveBuf;
    const erasing = this.erasing;
    this.stroke = null;
    this.stamper = null;
    this.liveBuf = null;
    this.erasing = false;
    if (!st || !st.pts.length) return;
    const inc = this.stopFlatInc();
    if (erasing) return this.endErase(st, [...new Set(this.cutIdx)].sort((a, b) => a - b));
    const raw = st.pts.length / 3;
    const tol = this.simplifyPx();
    // Aplatissement progressif : il ne reste que le dernier morceau à peindre.
    if (inc && this.finishFlatInc(inc, st)) {
      this.lastCompaction = { before: raw, after: inc.points };
      this.cutIdx = [];
      this.turns = null;
      this.error = null;
      this.invalidate();
      return;
    }
    // Sinon, d'un bloc : coupes repérées sur les points bruts, puis compaction passe par passe (les coupes restent).
    let cuts = [...new Set(this.cutIdx)].filter((i) => i > 0 && i < raw - 1).sort((a, b) => a - b);
    const rawPts = st.pts, rawCuts = cuts;
    if (tol > 0) {
      const ztol = tol / this.layerView.zoom, ptol = st.brush.pressure ? 0.04 : Infinity;
      const parts = splitPasses(st.pts, cuts).map((p) => compactStroke(p, ztol, ptol));
      const joined: number[] = [];
      const next: number[] = [];
      parts.forEach((p, k) => {
        if (k > 0) next.push(joined.length / 3 - 1);
        joined.push(...(k > 0 ? p.slice(3) : p));
      });
      st.pts = joined;
      cuts = next;
    }
    this.cutIdx = [];
    this.turns = null;
    this.lastCompaction = { before: raw, after: st.pts.length / 3 };
    st.bbox = strokeBBox(st.pts, strokeMargin(st.brush));
    // Trop coûteux à aplatir (carte morcelée) : le trait reste en empreintes, une par passe pour que les
    // recouvrements se cumulent comme à l'écran pendant le geste — en une étape d'annulation.
    if (inc?.heavy) {
      if (cuts.length && multiPass(st.brush)) {
        const passes = splitPasses(st.pts, cuts).map((pts, k): Stroke => {
          const id = k ? this.doc.nextId++ : st.id;
          return { id, brush: st.brush, pts, seed: st.seed + k, bbox: strokeBBox(pts, strokeMargin(st.brush)) };
        });
        if (this.doc.addMany(passes)) {
          this.error = null;
          // Les passes précédentes sont déjà posées sur la couche (à chaque coupe) ; reste la dernière.
          if (live) { const s = this.layerSurface(); if (s) blitBlend(s, live.ctx.canvas, st.brush.blend, st.brush.opacity); }
          this.compose();
          return;
        }
      }
    } else if (this.flattens() && this.flattenStroke(st, tol, cuts)) {
      this.error = null;
      this.invalidate();
      return;
    }
    // Trait d'empreintes à passes (pinceau doux ou texturé, avec fusion ou opacité partielle) : une empreinte par
    // passe, comme pour un trait trop coûteux à aplatir, pour que les recouvrements restent cumulés au rendu
    // suivant (zoom, annulation, rechargement) comme à l'écran pendant le geste — en une étape d'annulation.
    if (cuts.length && multiPass(st.brush)) {
      const ztol = tol > 0 ? Math.max(tol, 0.35) / this.layerView.zoom : 0, ptol = st.brush.pressure ? 0.06 : Infinity;
      const passes = splitPasses(rawPts, rawCuts).map((part, k): Stroke => {
        const id = k ? this.doc.nextId++ : st.id;
        const fit = ztol > 0 && part.length >= 12 ? fitCurvePoints(part, ztol, ptol) : null;
        const curve = !!fit && fit.length < part.length;
        const pts = curve ? fit! : part;
        const s: Stroke = { id, brush: st.brush, pts, seed: st.seed + k, bbox: strokeBBox(pts, strokeMargin(st.brush)) };
        if (curve) {
          s.curve = true;
          s.bbox = strokeBBox(strokePath(s), strokeMargin(st.brush));
        }
        return s;
      });
      if (this.doc.addMany(passes)) {
        this.error = null;
        this.lastCompaction = { before: raw, after: passes.reduce((n, s) => n + s.pts.length / 3, 0) };
        // Les passes précédentes sont déjà posées sur la couche (à chaque coupe) ; reste la dernière.
        if (live) { const s = this.layerSurface(); if (s) blitBlend(s, live.ctx.canvas, st.brush.blend, st.brush.opacity); }
        this.compose();
        return;
      }
      this.error = "limite de traits ou de points atteinte";
      this.invalidate();
      return;
    }
    // Trait d'empreintes d'une seule passe : gardé en points de passage d'une courbe (bien moins de points qu'une
    // ligne brisée de même précision, et lisse à tous les zooms au lieu de montrer ses facettes de près).
    if (tol > 0 && rawPts.length >= 12) {
      const ztol = Math.max(tol, 0.35) / this.layerView.zoom, ptol = st.brush.pressure ? 0.06 : Infinity;
      const fitted: number[] = [];
      for (const [k, part] of splitPasses(rawPts, rawCuts).entries()) {
        const f = part.length >= 12 ? fitCurvePoints(part, ztol, ptol) : part;
        fitted.push(...(k > 0 ? f.slice(3) : f));
      }
      if (fitted.length < st.pts.length) {
        st.pts = fitted;
        st.curve = true;
        st.bbox = strokeBBox(strokePath(st), strokeMargin(st.brush));
        this.lastCompaction = { before: raw, after: fitted.length / 3 };
      }
    }
    if (!this.doc.add(st)) {
      this.error = "limite de traits ou de points atteinte";
      this.invalidate();
      return;
    }
    this.error = null;
    // Trait fusionné : ses empreintes, réunies dans le tampon, sont posées sur la couche avec leur mode.
    if (live) { const s = this.layerSurface(); if (s) blitBlend(s, live.ctx.canvas, st.brush.blend, st.brush.opacity); }
    this.compose();
  }

  /** Couleur CSS → Rgba (formes non reconnues : passage par le canvas, qui normalise les noms de couleurs). */
  private rgbaOf(css: string): Rgba | null {
    const direct = parseColor(css);
    if (direct) return direct;
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#000000";
    ctx.fillStyle = css;
    return parseColor(String(ctx.fillStyle));
  }

  /** Ce qu'il y a sous une carte au rang `index` : le fond s'il n'y a rien dessous, sinon inconnu. */
  private backdropAt(index: number): Backdrop {
    if (index > 0) return { known: false };
    const bg = this.backgroundColor();
    return { known: true, color: bg ? this.rgbaOf(bg) : null };
  }

  /** Tolérance des contours (monde) pour un trait de rayon r tracé au zoom courant. */
  private outlineTol(tolPx: number, r: number): number {
    return Math.min(Math.max(tolPx, 0.25) / this.layerView.zoom, 0.08 * r);
  }

  /**
   * Aplatit un trait plein terminé dans la carte du dessus (créée au besoin), en une étape d'annulation.
   * Faux si le trait ne s'aplatit pas (pas plein, couleur illisible, découpage impossible, carte trop lourde).
   */
  /**
   * Importe le dernier résultat de `import-from` (`sonic-vectorize`) en aplats : chaque couche, du dessous au
   * dessus, est peinte opaque dans la carte d'aplats (les couches empilées recouvrent les précédentes), les
   * morceaux de même couleur s'unissent. Formes placées selon `import-place`, simplifiées à `simplify` px
   * d'écran, couleurs de `import-skip` ignorées. Une étape d'annulation. Retourne le nombre de couches importées.
   */
  /** Sources d'import (`import-from`, liste séparée par des espaces). */
  private importSources(): string[] {
    return String(this.importFrom ?? "").split(/\s+/).filter(Boolean).slice(0, 8);
  }

  /** Importe `state` (un état de `sonic-vectorize`), à défaut le dernier résultat reçu d'une des sources. */
  importShapes(state?: unknown, replace = false): number {
    const t0 = performance.now();
    const fail = (error: string) => { this.imported = { error }; this.publish(); return 0; };
    if (state !== undefined) this.importState = state;
    else {
      const sources = this.importSources();
      const src = this.importLast && sources.includes(this.importLast) ? this.importLast : sources[0];
      if (src) this.importState = plain(get(src));
    }
    const v = (this.importState && typeof this.importState === "object" ? this.importState : {}) as {
      status?: unknown; width?: unknown; height?: unknown; paths?: unknown; frame?: unknown; keepColors?: unknown;
    };
    const W = Number(v.width), H = Number(v.height);
    const paths = Array.isArray(v.paths) ? v.paths.filter((p): p is { color: string; d: string; opacity?: unknown } => !!p && typeof p.color === "string" && typeof p.d === "string" && p.d.length > 0) : [];
    if (v.status !== "ready" || !(W > 0 && H > 0) || !paths.length) return fail("rien à importer");
    const canvas = this.canvasEl;
    if (!canvas) return fail("toile pas prête");
    const cr = canvas.getBoundingClientRect();
    if (!(cr.width > 0 && cr.height > 0)) return fail("toile non affichée");
    const { w, h } = this.dims();
    // Image analysée → viewport : là où la source était affichée, ou ajustée dans la toile.
    const frame = Array.isArray(v.frame) && v.frame.length === 6 && v.frame.every((n) => Number.isFinite(n)) ? (v.frame as number[]) : null;
    const corners = frame ? [[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => applyAffine(frame, x, y)) : [];
    const onCanvas = corners.length > 0 &&
      Math.min(...corners.map((c) => c[0])) < cr.right && Math.max(...corners.map((c) => c[0])) > cr.left &&
      Math.min(...corners.map((c) => c[1])) < cr.bottom && Math.max(...corners.map((c) => c[1])) > cr.top;
    let m: number[];
    if (frame && (this.importPlace === "screen" || (this.importPlace !== "view" && onCanvas))) m = frame;
    else {
      const k = Math.min((cr.width * 0.9) / W, (cr.height * 0.9) / H);
      m = [k, 0, 0, k, cr.left + (cr.width - W * k) / 2, cr.top + (cr.height - H * k) / 2];
    }
    const toW = (x: number, y: number): Pt => {
      const [cx, cy] = applyAffine(m, x, y);
      return toWorld(this.view, ((cx - cr.left) / cr.width) * w, ((cy - cr.top) / cr.height) * h, w, h) as Pt;
    };
    // Tolérance : `simplify` px d'écran, ramenés aux pixels de l'image (courbes aplaties) puis au monde.
    const pxPerImage = Math.hypot(m[0], m[1]) * (w / cr.width) || 1;
    const tolPx = Math.max(0.25, Math.min(8, Number(this.simplify) || 0.35));
    // `import-tolerance` : tolérance fixée en pixels de la source (bornée 0,02..8), indépendante de l'écran.
    const it = Number(this.importTolerance);
    const srcTol = Number.isFinite(it) && it > 0 ? Math.max(0.02, Math.min(8, it)) : 0;
    // `import-skip` vise les sources tracées (fond d'un générateur) : un SVG lu tel quel (`keepColors`) garde
    // toutes ses couleurs, noir compris.
    const skip = v.keepColors === true ? [] : this.skipColors();
    // Couleurs d'origine gardées si la source le demande (`keepColors`, ex. un SVG importé tel quel).
    const recolor = this.importColorsFrom && v.keepColors !== true ? paletteOf(plain(get(this.importColorsFrom))) : [];
    const rank = new Map<string, number>();
    const near = (a: Rgba, b: Rgba) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 0.06;
    const layers: { rgba: Rgba; shape: Multi; alpha: number }[] = [];
    for (const p of paths) {
      const rgba = parseColor(p.color);
      if (!rgba || skip.some((c) => near(c, rgba))) continue;
      if (recolor.length) {
        const key = p.color.toLowerCase();
        if (!rank.has(key)) rank.set(key, rank.size);
        const c = recolor[rank.get(key)! % recolor.length];
        rgba[0] = c[0]; rgba[1] = c[1]; rgba[2] = c[2];
      }
      const local = pathToMulti(p.d, srcTol > 0 ? srcTol : tolPx / pxPerImage);
      if (!local?.length) continue;
      const world = local.map((poly) => poly.map((ring) => ring.map(([x, y]) => toW(x, y))));
      const shape = simplifyMulti(world, srcTol > 0 ? (srcTol * pxPerImage) / this.view.zoom : tolPx / this.view.zoom);
      const alpha = typeof p.opacity === "number" && Number.isFinite(p.opacity) ? Math.max(0, Math.min(1, p.opacity)) : 1;
      if (shape.length && alpha > 0) layers.push({ rgba: [rgba[0], rgba[1], rgba[2], 1], shape, alpha });
    }
    if (!layers.length) return fail("aucune forme à importer");
    try {
      const all = layers.map((l) => multiBBox(l.shape));
      const x0 = Math.min(...all.map((b) => b.x)), y0 = Math.min(...all.map((b) => b.y));
      const ob = { x: x0, y: y0, w: Math.max(...all.map((b) => b.x + b.w)) - x0, h: Math.max(...all.map((b) => b.y + b.h)) - y0 };
      // `replace` : on repart d'un dessin vide (le précédent import ne reste pas dessous).
      const strokes = replace ? [] : this.doc.strokes;
      const index = replace ? 0 : this.targetFlat(ob);
      const top = index < strokes.length ? strokes[index] : null;
      const back = this.backdropAt(index);
      let regions = top ? top.flat! : [];
      for (const l of layers) {
        regions = paintFlat(regions, l.shape, l.rgba, l.alpha, "normal", back);
        if (flatVertices(regions) > MAX_FLAT_VERTICES) return fail("trop de sommets : réduire les couleurs ou augmenter la tolérance");
      }
      const id = top ? top.id : this.doc.nextId++;
      const brush = { ...BRUSH_DEFAULTS, hardness: 1, opacity: 1, pressure: false, blend: undefined };
      const item: Stroke = { id, brush, pts: [], seed: 1, flat: regions, bbox: flatBBox(regions) };
      this.doc.replace([...strokes.slice(0, index), ...(regions.length ? [item] : []), ...strokes.slice(index + (top ? 1 : 0))]);
      this.importMark = { serial: this.doc.serial, rev: this.doc.rev };
      if (replace && this.hasSelection()) { this.clearSelection(); this.drawOverlay(); }
      this.imported = { layers: layers.length, regions: regions.length, ms: Math.round(performance.now() - t0) };
      this.invalidate();
      this.dispatchEvent(new CustomEvent("sketch-import", { detail: this.imported, bubbles: true, composed: true }));
      return layers.length;
    } catch (e) {
      return fail(e instanceof Error ? e.message : "import impossible");
    }
  }

  /** Couleurs ignorées à l'import (`import-skip`). */
  private skipColors(): Rgba[] {
    return this.importSkip.split(",").map((x) => x.trim()).filter(Boolean).flatMap((x) => {
      if (x === "background") {
        const c = this.rgbaOf(this.backgroundColor());
        return c && c[3] >= 0.999 ? [c] : [];
      }
      const c = parseColor(x);
      return c ? [c] : [];
    });
  }

  /** Index de la carte d'aplats où peindre une forme de boîte `ob` (ou `strokes.length` : nouvelle carte au-dessus). */
  private targetFlat(ob: { x: number; y: number; w: number; h: number }): number {
    const strokes = this.doc.strokes;
    const touches = (b: { x: number; y: number; w: number; h: number }) => b.x <= ob.x + ob.w && b.x + b.w >= ob.x && b.y <= ob.y + ob.h && b.y + b.h >= ob.y;
    for (let i = strokes.length - 1; i >= 0; i--) {
      if (strokes[i].flat) return i;
      if (touches(strokes[i].bbox)) break;
    }
    return strokes.length;
  }

  /** Pose les régions calculées pour `st` dans la carte de rang `index` (créée au besoin) : une étape d'annulation. */
  private commitFlat(st: Stroke, index: number, regions: Region[]): boolean {
    if (flatVertices(regions) > MAX_FLAT_VERTICES) return false;
    const strokes = this.doc.strokes;
    const top = index < strokes.length ? strokes[index] : null;
    const brush = { ...st.brush, blend: undefined, opacity: 1, pressure: false };
    const item: Stroke = { id: top ? top.id : st.id, brush, pts: [], seed: st.seed, flat: regions, bbox: flatBBox(regions) };
    this.doc.replace([...strokes.slice(0, index), ...(regions.length ? [item] : []), ...strokes.slice(index + (top ? 1 : 0))]);
    this.flattened++;
    return true;
  }

  /** Carte cible d'un trait d'emprise `bbox` (voir `targetFlat`), avec ses régions et ce qu'il y a dessous. */
  private flatTarget(bbox: { x: number; y: number; w: number; h: number }): Target {
    const index = this.targetFlat(bbox);
    const top = index < this.doc.strokes.length ? this.doc.strokes[index] : null;
    return { index, regions: top?.flat ?? [], back: this.backdropAt(index) };
  }

  /**
   * Prépare l'aplatissement progressif d'un trait qui commence (trait plein seulement ; avec un pinceau à pression,
   * tant qu'elle reste constante — souris, doigt). Sinon, ou en cas d'échec, le trait s'aplatit d'un bloc au lever.
   */
  private startFlatInc(brush: StrokeBrush, erase: boolean): void {
    this.stopFlatInc();
    this.pieceStart = 0;
    this.pieceJoint = "start";
    this.pieceLen = 0;
    if (erase || !this.flattens() || !isSolid(brush, [])) return;
    const src = this.rgbaOf(brush.color);
    if (!src) return;
    const tolPx = this.simplifyPx();
    this.flatInc = new StrokeFlattener(
      {
        radius: (pts) => solidRadius(brush, pts),
        tolerance: (r) => this.outlineTol(tolPx, r),
        pressure: !!brush.pressure,
        ztol: tolPx > 0 ? tolPx / this.layerView.zoom : 0,
        ptol: brush.pressure ? 0.04 : Infinity,
        src,
        alpha: brush.opacity,
        mode: brush.blend ?? "normal",
        multi: multiPass(brush),
        budgetMs: PIECE_BUDGET_MS,
        heavyVertices: HEAVY_VERTICES,
      },
      (bb) => this.flatTarget(bb),
    );
    this.flatDoc = { arr: this.doc.strokes, len: this.doc.strokes.length };
  }

  /** Fin du morceau en cours au point `c` ; le suivant repart de ce point avec la jonction `joint`. */
  private pieceBoundary(c: number, joint: Joint): void {
    const st = this.stroke, f = this.flatInc;
    if (st && f && c > this.pieceStart) {
      f.push({ pts: st.pts.slice(this.pieceStart * 3, (c + 1) * 3), joint: this.pieceJoint });
      this.scheduleFlat();
    }
    this.pieceStart = c;
    this.pieceJoint = joint;
  }

  private scheduleFlat(): void {
    if (this.flatTimer) return;
    this.flatTimer = window.setTimeout(() => {
      this.flatTimer = 0;
      const f = this.flatInc;
      if (!f) return;
      const end = performance.now() + FLAT_SLICE_MS;
      f.step(() => performance.now() > end, true);
      if (f.pending) this.scheduleFlat();
    }, 0);
  }

  private stopFlatInc(): StrokeFlattener | null {
    const f = this.flatInc;
    this.flatInc = null;
    if (this.flatTimer) window.clearTimeout(this.flatTimer);
    this.flatTimer = 0;
    return f;
  }

  /** Lever : dernier morceau, puis pose du résultat si rien n'a bougé dans le dessin entre-temps. */
  private finishFlatInc(f: StrokeFlattener, st: Stroke): boolean {
    const snap = this.flatDoc;
    this.flatDoc = null;
    f.push({ pts: st.pts.slice(this.pieceStart * 3), joint: this.pieceJoint });
    const t = f.finish();
    if (!t || !snap || this.doc.strokes !== snap.arr || this.doc.strokes.length !== snap.len) return false;
    if (!isSolid(st.brush, st.pts)) return false;
    try {
      return this.commitFlat(st, t.index, t.regions);
    } catch {
      return false;
    }
  }

  /** Les traits pleins s'aplatissent (attributs `flatten` et `merge`) ; un geste rejoué avec `flatten: false` reste un trait. */
  private flattens(): boolean {
    return this.flatten && this.merge && this.scripted?.flatten !== false;
  }

  private flattenStroke(st: Stroke, tolPx: number, cuts: number[] = []): boolean {
    if (!isSolid(st.brush, st.pts)) return false;
    const src = this.rgbaOf(st.brush.color);
    const r = solidRadius(st.brush, st.pts);
    if (!src || !(r > 0)) return false;
    const strokes = this.doc.strokes;
    try {
      const otol = this.outlineTol(tolPx, r);
      // Passes : chacune est posée à son tour, leurs recouvrements se cumulent (fusion, opacité partielle).
      const passes = multiPass(st.brush) ? splitPasses(st.pts, cuts) : [st.pts];
      // Une passe repart du point où la précédente s'arrête : sans son bout arrondi (déjà couvert par celui de la
      // précédente), la jonction ne fonce pas — seuls les vrais recouvrements se cumulent.
      const shapes = passes
        .map((p, k) => {
          const m = strokeOutline(p, r, otol);
          return k > 0 && m.length ? safeBoolean("difference", m, [[capDisc(p[0], p[1], r)]]) : m;
        })
        .filter((m) => m.length);
      const outline = shapes.length === 1 ? shapes[0] : shapes.flat();
      if (!outline.length) return false;
      // Carte cible : la plus haute dont rien au-dessus (trait en empreintes, masque de gomme) ne touche le trait.
      // Peindre dedans ne change pas l'ordre visible, et le trait se fusionne avec les aplats déjà là au lieu
      // d'ouvrir une nouvelle carte qui ne se recollerait jamais avec l'ancienne.
      const index = this.targetFlat(multiBBox(outline));
      const top = index < strokes.length ? strokes[index] : null;
      const onTop = !!top;
      const back = this.backdropAt(index);
      let regions = top ? top.flat! : [];
      for (const shape of shapes) regions = paintFlat(regions, shape, src, st.brush.opacity, st.brush.blend ?? "normal", back);
      return this.commitFlat(st, index, regions);
    } catch {
      return false; // découpage impossible : le trait reste en empreintes
    }
  }

  /**
   * Gomme (au lever), une étape d'annulation.
   * - Gomme pleine (disque net) : sa forme est retirée des cartes d'aplats — à opacité partielle, les régions
   *   dessous s'estompent d'autant, et chaque passe (aller-retour, boucle) efface encore ; si elle touche des
   *   traits non aplatis, un masque (de la même opacité) est posé au-dessus pour les effacer aussi.
   * - Gomme en empreintes (pointe, bord doux, dispersion, pression variable) : un trait qui efface ce qui est
   *   dessous comme le pinceau peindrait.
   */
  private endErase(st: Stroke, cuts: number[] = []): void {
    const tolPx = Math.max(0, Math.min(8, Number(this.simplify) || 0));
    if (!isSolid(st.brush, st.pts)) {
      const tol = this.simplifyPx();
      if (tol > 0) st.pts = compactStroke(st.pts, tol / this.layerView.zoom, st.brush.pressure ? 0.04 : Infinity);
      st.erase = true;
      st.bbox = strokeBBox(st.pts, strokeMargin(st.brush));
      this.error = this.doc.add(st) ? null : "limite de traits ou de points atteinte";
      this.invalidate();
      return;
    }
    const r = solidRadius(st.brush, st.pts);
    const amount = st.brush.opacity;
    const partial = amount < 0.999;
    let shapes: Multi[];
    try {
      const otol = this.outlineTol(tolPx, r);
      const passes = partial ? splitPasses(st.pts, cuts) : [st.pts];
      shapes = passes
        .map((p, k) => {
          const m = strokeOutline(p, r, otol);
          return k > 0 && m.length ? safeBoolean("difference", m, [[capDisc(p[0], p[1], r)]]) : m;
        })
        .filter((m) => m.length);
    } catch {
      this.error = "gomme : découpage impossible";
      this.invalidate();
      return;
    }
    if (!shapes.length) { this.invalidate(); return; }
    const eb = multiBBox(shapes.flat());
    const touches = (b: { x: number; y: number; w: number; h: number }) => b.x <= eb.x + eb.w && b.x + b.w >= eb.x && b.y <= eb.y + eb.h && b.y + b.h >= eb.y;
    const after: Stroke[] = [];
    let changed = false, needMask = false;
    try {
      for (const s of this.doc.strokes) {
        if (s.flat) {
          if (!touches(s.bbox)) { after.push(s); continue; }
          let regions = s.flat;
          for (const shape of shapes) regions = partial ? fadeFlat(regions, shape, amount) : eraseFlat(regions, shape);
          changed = true;
          if (regions.length) after.push({ ...s, flat: regions, bbox: flatBBox(regions) });
        } else {
          after.push(s);
          if (!s.mask && !s.erase && touches(s.bbox)) needMask = true;
        }
      }
    } catch {
      this.error = "gomme : découpage impossible";
      this.invalidate();
      return;
    }
    if (needMask) {
      shapes.forEach((mask, k) => {
        after.push({ id: k ? this.doc.nextId++ : st.id, brush: st.brush, pts: [], seed: st.seed, mask, bbox: multiBBox(mask) });
      });
    }
    if (changed || needMask) this.doc.replace(after);
    this.error = null;
    this.invalidate();
  }

  private clearLiveJoint(): void {
    const j = this.liveJoint;
    if (j && this.liveBuf) clearDisc(this.liveBuf, j[0], j[1], j[2]);
  }

  /** Couche trouée par le tampon de la gomme (aperçu pendant le geste). */
  private holed(layer: HTMLCanvasElement, hole: HTMLCanvasElement, alpha = 1): HTMLCanvasElement {
    const c = (this.eraseBuf ??= document.createElement("canvas"));
    if (c.width !== layer.width || c.height !== layer.height) { c.width = layer.width; c.height = layer.height; }
    const x = c.getContext("2d");
    if (!x) return layer;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = "copy";
    x.drawImage(layer, 0, 0);
    x.globalCompositeOperation = "destination-out";
    x.globalAlpha = alpha;
    x.drawImage(hole, 0, 0);
    x.globalAlpha = 1;
    x.globalCompositeOperation = "source-over";
    return c;
  }

  /* ------------------------------------------------------------ pipette */

  /**
   * Pipette (contrat `PickSource` de `shared/pick`) : couleur de ce calque sous le point du viewport. Lue dans
   * le modèle quand c'est sûr — le point tombe dans une région d'aplat opaque sans fusion différée (couleur
   * exacte, y compris une couleur née d'une fusion), ou sur le fond à travers un trou de gomme ou hors de
   * tout. Sinon (traits en empreintes, couleurs translucides, fusions différées) : le pixel affiché.
   */
  pickAt(clientX: number, clientY: number): { pixel: Pixel; exact?: boolean } | null {
    const canvas = this.canvasEl;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (!(rect.width > 0) || clientX < rect.left || clientX >= rect.right || clientY < rect.top || clientY >= rect.bottom) return null;
    const { w, h } = this.dims();
    const sx = ((clientX - rect.left) / rect.width) * w, sy = ((clientY - rect.top) / rect.height) * h;
    const [x, y] = toWorld(this.view, sx, sy, w, h);
    const tol = 0.5 / this.view.zoom;
    const px = (c: Rgba): Pixel => [c[0] * 255, c[1] * 255, c[2] * 255, c[3] * 255].map(Math.round) as Pixel;
    const bgRgba = (): Rgba => { const c = this.backgroundColor(); return (c ? this.rgbaOf(c) : null) ?? [0, 0, 0, 0]; };
    const strokes = this.doc.strokes;
    let exact: Rgba | null | undefined;
    for (let i = strokes.length - 1; i >= 0 && exact === undefined; i--) {
      const s = strokes[i], b = s.bbox;
      if (x < b.x - tol || x > b.x + b.w + tol || y < b.y - tol || y > b.y + b.h + tol) continue;
      if (s.erase) { exact = null; continue; }
      if (s.mask) { if (shapeHit(s.mask, x, y, 0)) exact = s.brush.opacity >= 0.999 ? bgRgba() : null; continue; }
      if (s.flat) {
        const hits = s.flat.filter((g) => shapeHit(g.shape, x, y, tol));
        if (!hits.length) continue;
        // Sur une frontière (moins d'un demi-pixel), plusieurs régions : la valeur affichée tranchera.
        const g = hits.length === 1 && shapeHit(hits[0].shape, x, y, 0) ? hits[0] : null;
        exact = g && g.rgba[3] >= 0.999 && !g.blend ? g.rgba : null;
        continue;
      }
      if (strokeHit(s, x, y, tol)) exact = null;
    }
    if (exact === undefined) exact = bgRgba();
    if (exact) return { pixel: px(exact), exact: true };
    const pixel = readCanvasPixel(canvas, ((clientX - rect.left) / rect.width) * canvas.width, ((clientY - rect.top) / rect.height) * canvas.height);
    return pixel ? { pixel } : null;
  }

  /**
   * Pipette : la couleur vue sous le point (calques et autres sources d'images en dessous compris) devient
   * celle du pinceau (aussi écrite dans `brush-from`, pour que la palette et les nuanciers la montrent). Au
   * lever, l'outil revient au pinceau si la pipette était choisie par `brush-from`.
   */
  private pick(e: { clientX: number; clientY: number }, done: boolean): void {
    const c = pickColorAt(e.clientX, e.clientY);
    if (c) {
      this.picked = c;
      this.live = { ...this.live, color: c };
      if (this.brushFrom) set(`${this.brushFrom}.color`, c);
      this.dispatchEvent(new CustomEvent("sketch-pick", { detail: { color: c, done }, bubbles: true, composed: true }));
    }
    if (done && this.brushFrom && this.live.tool === "pick") {
      this.live = { ...this.live, tool: "paint" };
      set(`${this.brushFrom}.tool`, "paint");
    }
    this.publish();
  }

  /* ------------------------------------------------------------ sélection */

  private selectionTolerance(): number {
    const v = this.live.tolerance ?? this.tolerance;
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0;
  }

  private selectionContiguous(): boolean {
    return typeof this.live.contiguous === "boolean" ? (this.live.contiguous as boolean) : this.contiguous;
  }
  /** Passes : réglage en direct (`brush-from.passes`), sinon attribut. */
  private currentPasses(): boolean {
    return typeof this.live.passes === "boolean" ? (this.live.passes as boolean) : this.passes;
  }


  /**
   * Clic de sélection (un glissé de plus de 6 px est ignoré) : la région d'aplat sous le point, ou toutes celles
   * de sa couleur ; sans région sous le point, les traits peints de la couleur vue (voir paint-select.ts) : reliés
   * au point avec `select`, dans tout le dessin avec `select-color` (sauf `contiguous`). Maj ajoute (ou retire, si
   * tout y est déjà). Un clic dans le vide sans Maj vide la sélection.
   */
  private selectAt(p: { x: number; y: number }, additive: boolean): void {
    const start = this.selectStart;
    this.selectStart = null;
    if (start && Math.hypot(p.x - start.x, p.y - start.y) > 6) return;
    const { w, h } = this.dims();
    const [x, y] = toWorld(this.view, p.x, p.y, w, h);
    const tol = 3 / this.view.zoom;
    const byColor = this.currentTool() === "select-color";
    const hit = regionAt(this.doc.strokes, x, y, tol);
    const picked = !hit ? [] : byColor
      ? similarRegions(this.doc.strokes, hit, { tolerance: this.selectionTolerance(), contiguous: this.selectionContiguous() })
      : [hit];
    let painted: number[] = [];
    if (!hit) {
      const hits = paintedAt(this.doc.strokes, x, y, tol);
      const ref = referenceStroke(hits, this.layerColorAt(p.x, p.y));
      const c = ref && strokeColor(ref);
      if (c) {
        painted = similarStrokes(this.doc.strokes, c, hits, {
          tolerance: this.selectionTolerance(),
          contiguous: byColor ? this.selectionContiguous() : true,
          paper: this.paperRgba(),
          gap: 2 / this.view.zoom,
        }).map((s) => s.id);
      }
    }
    if (!additive) { this.selected = new Set(picked); this.selectedStrokes = new Set(painted); }
    else if ((picked.length || painted.length) && picked.every((r) => this.selected.has(r)) && painted.every((id) => this.selectedStrokes.has(id))) {
      for (const r of picked) this.selected.delete(r);
      for (const id of painted) this.selectedStrokes.delete(id);
    } else {
      for (const r of picked) this.selected.add(r);
      for (const id of painted) this.selectedStrokes.add(id);
    }
    this.selectionChanged();
  }

  /** Couleur affichée sous un point de l'écran (px CSS), lue dans la couche ; `null` si elle n'est pas à jour. */
  private layerColorAt(sx: number, sy: number): Rgba | null {
    const layer = this.layer;
    if (!layer || this.layerDirty || !sameView(this.layerView, this.view)) return null;
    const { dpr } = this.dims();
    const px = readCanvasPixel(layer, sx * dpr, sy * dpr);
    return px && px[3] > 0 ? [px[0] / 255, px[1] / 255, px[2] / 255, 1] : null;
  }

  /** Couleur du papier (fond), ou `null` (fond transparent). */
  private paperRgba(): Rgba | null {
    const bg = this.rgbaOf(this.backgroundColor());
    return bg && bg[3] > 0 ? bg : null;
  }

  private hasSelection(): boolean {
    return this.selected.size > 0 || this.selectedStrokes.size > 0;
  }

  private clearSelection(): void {
    this.selected.clear();
    this.selectedStrokes.clear();
  }

  /** Retire de la sélection les régions et les traits qui n'existent plus (remplacés, gommés, annulés). */
  private pruneSelection(): void {
    if (this.selected.size) {
      const present = new Set(allRegions(this.doc.strokes));
      for (const r of [...this.selected]) if (!present.has(r)) this.selected.delete(r);
    }
    if (this.selectedStrokes.size) {
      const present = new Set<number>();
      for (const s of this.doc.strokes) if (isPainted(s)) present.add(s.id);
      for (const id of [...this.selectedStrokes]) if (!present.has(id)) this.selectedStrokes.delete(id);
    }
  }

  private selectionChanged(): void {
    this.selVersion++;
    this.queueEdit();
    this.drawOverlay();
    this.publish();
    this.dispatchEvent(new CustomEvent("sketch-select", { detail: this.selectionState(), bubbles: true, composed: true }));
  }

  /** Traits peints sélectionnés (dans l'ordre du dessin). */
  private selectedPainted(): Stroke[] {
    return this.selectedStrokes.size ? this.doc.strokes.filter((s) => this.selectedStrokes.has(s.id) && isPainted(s)) : [];
  }

  /**
   * Partie visible des traits sélectionnés (mise en cache par contenu et sélection) : couverture sur leur boîte,
   * aire visible de chaque trait, contour (monde) pour les pointillés.
   */
  private paintedSelectionView(): PaintedSelection | null {
    const sel = this.selectedPainted();
    if (!sel.length) { this.selCache = null; return null; }
    const key = `${this.doc.serial}|${this.doc.rev}|${this.selVersion}|${sel.length}|${sel[0].id}|${sel[sel.length - 1].id}`;
    if (this.selCache?.key === key) return this.selCache.value;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const s of sel) { x0 = Math.min(x0, s.bbox.x); y0 = Math.min(y0, s.bbox.y); x1 = Math.max(x1, s.bbox.x + s.bbox.w); y1 = Math.max(y1, s.bbox.y + s.bbox.h); }
    const bbox = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    const cov = coverage(this.doc.strokes, bbox, 320);
    const all = visibleCells(cov);
    const ids = new Set<number>();
    const cells = new Map<number, number>();
    this.doc.strokes.forEach((s, i) => { if (this.selectedStrokes.has(s.id)) { ids.add(i); cells.set(s.id, all.get(i) ?? 0); } });
    const outline = coverageOutline(cov, (i) => ids.has(i), 3);
    const colors = samplePalette(sel.map((s) => ({ rgba: strokeColor(s) ?? [0, 0, 0, 1], weight: (cells.get(s.id) ?? 0) + 1e-6 * inkWeight(s) })), 6).map((c) => toCss([c[0], c[1], c[2], 1]));
    const value = { cells, cellArea: cov.cell * cov.cell, bbox, outline, colors };
    this.selCache = { key, value };
    return value;
  }

  /** État de la sélection : régions d'aplat et traits peints (nombre, couleurs dominantes, boîte, aire visible). */
  private selectionState(): SelectionInfo {
    const flat = selectionInfo(this.selected);
    const painted = this.paintedSelectionView();
    if (!painted) return flat;
    let visible = 0;
    for (const n of painted.cells.values()) visible += n;
    const b = flat.bbox;
    const pb = painted.bbox;
    const bbox = b ? { x: Math.min(b.x, pb.x), y: Math.min(b.y, pb.y), w: Math.max(b.x + b.w, pb.x + pb.w) - Math.min(b.x, pb.x), h: Math.max(b.y + b.h, pb.y + pb.h) - Math.min(b.y, pb.y) } : pb;
    return {
      count: flat.count + painted.cells.size,
      colors: [...new Set([...flat.colors, ...painted.colors])],
      bbox,
      area: flat.area + visible * painted.cellArea,
      strokes: painted.cells.size,
    };
  }

  /** Sélectionne toutes les régions d'aplat et tous les traits peints (sauf ceux du papier). */
  selectAll(): void {
    this.selected = new Set(allRegions(this.doc.strokes));
    const paper = this.paperRgba();
    this.selectedStrokes = new Set(this.doc.strokes.filter((s) => isPainted(s) && !isPaper(strokeColor(s) ?? [0, 0, 0, 0], paper)).map((s) => s.id));
    this.selectionChanged();
  }

  deselect(): void {
    if (!this.hasSelection()) return;
    this.clearSelection();
    this.selectionChanged();
  }

  /**
   * Recolore la sélection (une étape d'annulation) : chaque région prend la vraie couleur donnée et se ressoude
   * à ses voisines de même couleur ; les traits peints sont recolorés relativement (la couleur dominante devient
   * la couleur donnée, chacun garde son écart de clarté, de chroma et de teinte : le modelé reste). La sélection
   * suit. Seule la zone des traits changés est redessinée.
   */
  recolor(color: string): boolean {
    if (!this.hasSelection() || this.readonly) return false;
    const rgba = this.rgbaOf(color);
    if (!rgba) { this.error = `couleur illisible : ${color}`; this.publish(); return false; }
    const before = this.doc.strokes;
    const t0 = performance.now();
    try {
      const next = new Set<Region>();
      let after = this.selected.size ? before.map((s) => {
        if (!s.flat || !s.flat.some((r) => this.selected.has(r))) return s;
        const { regions, fresh } = recolorFlat(s.flat, this.selected, rgba);
        for (const r of fresh) next.add(r);
        return { ...s, flat: regions, bbox: flatBBox(regions) };
      }) : before;
      if (this.selectedStrokes.size) {
        const view = this.paintedSelectionView();
        after = recolorStrokes(after, this.selectedStrokes, rgba, { weights: view?.cells }).strokes;
      }
      if (after !== before && after.some((s, i) => s !== before[i])) {
        for (let i = 0; i < after.length; i++) if (after[i] !== before[i] && !after[i].flat) shareStamps(before[i], after[i]);
        this.doc.replace(after);
      }
      this.selected = next;
      this.error = null;
    } catch {
      this.error = "recoloration impossible";
    }
    this.lastRecolorMs = performance.now() - t0;
    this.invalidateChanged(before);
    this.dispatchEvent(new CustomEvent("sketch-select", { detail: this.selectionState(), bubbles: true, composed: true }));
    return !this.error;
  }

  /** Supprime les régions et les traits sélectionnés (une étape d'annulation). */
  deleteSelection(): void {
    if (!this.hasSelection() || this.readonly) return;
    const before = this.doc.strokes;
    const after: Stroke[] = [];
    for (const s of before) {
      if (this.selectedStrokes.has(s.id) && isPainted(s)) continue;
      if (!s.flat || !s.flat.some((r) => this.selected.has(r))) { after.push(s); continue; }
      const regions = deleteFlat(s.flat, this.selected);
      if (regions.length) after.push({ ...s, flat: regions, bbox: flatBBox(regions) });
    }
    this.doc.replace(after);
    this.clearSelection();
    this.invalidateChanged(before);
    this.dispatchEvent(new CustomEvent("sketch-select", { detail: this.selectionState(), bubbles: true, composed: true }));
  }

  /* ------------------------------------------------------------ retouches de la sélection */

  private editOp(): SketchEdit | null {
    const op = this.liveEdit.op;
    return typeof op === "string" && (SKETCH_EDITS as readonly string[]).includes(op) ? (op as SketchEdit) : null;
  }

  /** Régions visées : la sélection, ou tout le dessin quand rien n'est sélectionné. */
  private editTargets(): Set<Region> {
    return this.hasSelection() ? this.selected : new Set(allRegions(this.doc.strokes));
  }

  /** Relance l'aperçu quand l'opération, ses réglages ou la sélection changent (regroupé sur ~40 ms). */
  private queueEdit(): void {
    const op = this.editOp();
    const sig = `${op}|${String(this.liveEdit.amount)}|${JSON.stringify(this.liveEdit.colors ?? null)}|${this.selVersion}`;
    if (sig === this.editSig) return;
    this.editSig = sig;
    clearTimeout(this.editTimer);
    if (!op) { if (this.pending) this.cancelEdit(); return; }
    this.editTimer = window.setTimeout(() => this.previewEdit(op, Number(this.liveEdit.amount), this.liveEdit.colors), 40);
  }

  /** Couleurs des anneaux : liste ou chaîne « #a, darker » ; mots-clés déduits de la couleur dominante. */
  private editColors(raw: unknown): Rgba[] {
    const list = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(/[\s,;]+/) : [];
    let base: Rgba = [0, 0, 0, 1], best = -1;
    for (const r of this.selected) {
      const a = multiArea(r.shape);
      if (a > best) { best = a; base = r.rgba; }
    }
    const out = list.map((c) => deriveColor(c, base)).filter((c): c is Rgba => !!c).slice(0, 8);
    return out.length ? out : [deriveColor("darker", base)!];
  }

  /**
   * Montre le résultat d'une retouche de la sélection sans l'enregistrer : `simplify` (tolérance), `grow`
   * (décalage signé : négatif = réduire), `smooth` (rayon d'arrondi), `outline` (épaisseur de chaque anneau,
   * `colors` : un anneau par couleur, CSS ou `darker`, `lighter`, `complement`, `muted`, `vivid`, `black`, `white`
   * déduites de la couleur dominante). `amount` en pixels d'écran. `applyEdit` l'enregistre, `cancelEdit` l'abandonne.
   */
  previewEdit(op: SketchEdit, amount: number, colors?: unknown): boolean {
    this.pending = null;
    this.editError = null;
    const targets = this.editTargets();
    const global = !this.hasSelection();
    if (!targets.size && !(isColorEdit(op) && this.doc.strokes.some((s) => isPainted(s) && (global || this.selectedStrokes.has(s.id))))) {
      this.layerDirty = true; this.compose(); this.publish();
      return false;
    }
    if (this.readonly || !(SKETCH_EDITS as readonly string[]).includes(op) || !Number.isFinite(amount) || amount === 0) {
      this.layerDirty = true; this.compose(); this.publish();
      return false;
    }
    try {
      const fresh = new Set<Region>();
      const base = this.doc.strokes;
      let strokes: Stroke[];
      if (isColorEdit(op)) {
        strokes = this.mapColors(base, targets, COLOR_EDIT_MODE[op], Math.max(0, Math.min(100, amount)) / 100, global, fresh);
      } else if (op === "centerline") {
        strokes = this.centerlines(base, targets, Math.max(0, Math.min(400, Math.abs(amount))) / this.view.zoom, global);
      } else {
        const px = op === "grow" ? Math.max(-400, Math.min(400, amount)) : Math.max(0.1, Math.min(400, Math.abs(amount)));
        const world = px / this.view.zoom;
        const rings = op === "outline" ? this.editColors(colors) : undefined;
        strokes = base.map((s) => {
          if (!s.flat || !s.flat.some((r) => targets.has(r))) return s;
          const res = editFlat(s.flat, targets, op, { amount: world, colors: rings });
          for (const r of res.fresh) fresh.add(r);
          return res.regions.length ? { ...s, flat: res.regions, bbox: flatBBox(res.regions) } : null;
        }).filter((s): s is Stroke => !!s);
      }
      this.pending = { strokes, fresh, base, len: base.length, global };
    } catch {
      this.editError = "retouche impossible";
    }
    this.layerDirty = true;
    this.compose();
    this.publish();
    return !!this.pending;
  }

  /**
   * Ligne du milieu : chaque région visée devient un trait simple (sa couleur, son épaisseur médiane) qui suit son
   * squelette, au lieu d'une forme à deux contours. `prune` (unités du monde) : longueur ajoutée au seuil
   * d'ébarbage des petites branches. Sur tout le dessin (`global`), les zones couleur du papier sont gardées.
   */
  private centerlines(base: Stroke[], targets0: Set<Region>, prune: number, global = false): Stroke[] {
    // Tout le dessin : les zones de la couleur du papier (jours, fond) restent des zones.
    const paper = parseColor(this.background);
    const isPaper = (r: Region) => !!paper && paper[3] > 0 && r.rgba[0] === paper[0] && r.rgba[1] === paper[1] && r.rgba[2] === paper[2];
    const targets = global && paper ? new Set([...targets0].filter((r) => !isPaper(r))) : targets0;
    const out: Stroke[] = [];
    const lines: Stroke[] = [];
    let budget = MAX_POINTS_PER_STROKE * 40;
    for (const s of base) {
      if (!s.flat || !s.flat.some((r) => targets.has(r))) { out.push(s); continue; }
      const rest = s.flat.filter((r) => !targets.has(r));
      if (rest.length) out.push({ ...s, flat: rest, bbox: flatBBox(rest) });
      for (const r of s.flat) {
        if (!targets.has(r)) continue;
        const res = centerline(r.shape, { maxSide: 1600, prune });
        if (!res.lines.length) continue;
        const brush = makeBrush(
          { ...this.brush(), color: toCss([r.rgba[0], r.rgba[1], r.rgba[2], 1]), hardness: 1, opacity: 1, pressure: false, tip: "", scatter: 0, sizeJitter: 0, roundness: 1, angleJitter: 0 },
          res.width, r.blend ?? "normal",
        );
        for (const line of res.lines) {
          const n = Math.min(line.length, MAX_POINTS_PER_STROKE);
          if (n < 2 || (budget -= n) < 0) continue;
          const pts: number[] = [];
          for (let i = 0; i < n; i++) pts.push(line[i][0], line[i][1], 1);
          lines.push({ id: this.doc.nextId++, brush, pts, curve: true, seed: (Math.random() * 4294967296) >>> 0, bbox: strokeBBox(pts, res.width / 2) });
        }
      }
    }
    // Les traits passent au-dessus des aplats.
    return [...out, ...lines];
  }

  /** Palette des conversions (`palette-from`, sinon `import-colors-from`). */
  private conversionPalette(): Rgba[] {
    const dp = this.paletteFrom || this.importColorsFrom;
    return dp ? paletteOf(plain(get(dp))) : [];
  }

  /**
   * Convertit les couleurs (régions visées et traits peints sélectionnés ; tout le dessin : aussi la couleur des
   * traits non aplatis) vers la palette : `nearest`, `levels` ou `gradient` (voir colormap.ts), `amount` 0..1 = force du mélange.
   */
  private mapColors(base: Stroke[], targets: Set<Region>, mode: ColorMapMode, amount: number, global: boolean, fresh: Set<Region>): Stroke[] {
    const palette = this.conversionPalette();
    if (!palette.length) throw new Error("palette vide");
    const colors: Rgba[] = [];
    for (const s of base) {
      if (s.flat) { for (const r of s.flat) if (targets.has(r)) colors.push(r.rgba); }
      else if ((global || this.selectedStrokes.has(s.id)) && !s.mask && !s.erase) { const c = parseColor(s.brush.color); if (c) colors.push(c); }
    }
    const table = colorMap(colors, palette, mode, amount);
    return base.map((s) => {
      if (s.flat) {
        const next = new Map<Region, Rgba>();
        for (const r of s.flat) if (targets.has(r)) { const c = table.get(r.rgba.join(",")); if (c) next.set(r, c); }
        if (!next.size) return s;
        const res = recolorManyFlat(s.flat, next);
        for (const r of res.fresh) fresh.add(r);
        return { ...s, flat: res.regions, bbox: flatBBox(res.regions) };
      }
      if (!(global || this.selectedStrokes.has(s.id)) || s.mask || s.erase) return s;
      const c = parseColor(s.brush.color);
      const to = c ? table.get(c.join(",")) : undefined;
      return to ? { ...s, brush: { ...s.brush, color: toCss([to[0], to[1], to[2], 1]) } } : s;
    });
  }

  /** Enregistre la retouche en aperçu (une étape d'annulation) ; la sélection suit les régions obtenues. */
  applyEdit(): boolean {
    const p = this.pending;
    if (!p || p.base !== this.doc.strokes) { this.pending = null; return false; }
    this.pending = null;
    this.doc.replace(p.strokes);
    this.selected = p.global ? new Set() : new Set(p.fresh);
    this.invalidate();
    this.dispatchEvent(new CustomEvent("sketch-select", { detail: this.selectionState(), bubbles: true, composed: true }));
    return true;
  }

  /** Abandonne l'aperçu (le même réglage n'est pas remontré tant qu'il ne change pas). */
  cancelEdit(): void {
    clearTimeout(this.editTimer);
    if (!this.pending && !this.editError) return;
    this.pending = null;
    this.editError = null;
    this.layerDirty = true;
    this.compose();
    this.publish();
  }

  /* ------------------------------------------------------------ carnet de dessins */

  private get backend(): DrawingBackend { return (this.constructor as typeof SonicSketch).drawingBackend; }

  private thumbUrl(b: Blob | null): string {
    if (!b) return "";
    let u = this.thumbUrls.get(b);
    if (!u) { u = URL.createObjectURL(b); this.thumbUrls.set(b, u); }
    return u;
  }

  private setDrawings(list: DrawingMeta[]): void {
    const keep = new Set(list.map((d) => d.thumb).filter((b): b is Blob => !!b));
    for (const [b, u] of this.thumbUrls) if (!keep.has(b)) { URL.revokeObjectURL(u); this.thumbUrls.delete(b); }
    this.drawings = list;
  }

  private defaultName(): string {
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    return `Dessin du ${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  /** Branche le carnet (`persist`) : liste les dessins et rouvre le dernier ouvert si la toile est vide. */
  private async openLibrary(): Promise<void> {
    const token = ++this.libToken;
    clearTimeout(this.saveTimer);
    this.saveTimer = 0;
    this.prefsReady = false;
    if (!this.persist) { this.libStatus = "off"; this.setDrawings([]); this.publish(); return; }
    this.libStatus = "loading";
    this.publish();
    try {
      const ns = this.persist;
      const list = await listDrawings(this.backend, ns);
      const cur = await readCurrent(this.backend, ns);
      const prefs = this.prefsRefs().length ? await readPrefs(this.backend, ns).catch(() => null) : null;
      if (token !== this.libToken) return;
      this.setDrawings(list);
      // Préférences d'abord : les réglages du dessin rouvert l'emportent s'ils touchent les mêmes stores.
      if (prefs) this.applySettings(readSettings(prefs, this.prefsRefs()));
      this.prefsReady = true;
      const rec = cur && !this.doc.strokes.length ? await this.backend.get(ns, cur) : null;
      if (token !== this.libToken) return;
      if (rec) this.load(rec);
      else this.markSaved();
      this.libStatus = "saved";
    } catch {
      if (token === this.libToken) this.libStatus = "error";
    }
    this.publish();
  }

  private openedKey = "";
  private openToken = 0;
  private opened: { strokes: number } | { error: string } | null = null;

  /** Rouvre un SVG exporté avec sa source (`open-from`) : ses traits remplacent le dessin. */
  async openSvg(v: unknown): Promise<boolean> {
    const key = typeof v === "string" ? v : v && typeof v === "object" && typeof (v as { url?: unknown }).url === "string" ? (v as { url: string }).url : "";
    if (!key || key === this.openedKey) return false;
    this.openedKey = key;
    const token = ++this.openToken;
    const text = await svgText(v);
    const strokes = text ? await decodeSource(text) : null;
    if (token !== this.openToken) return false;
    if (!strokes) { this.opened = { error: "dessin sans traits d'origine" }; this.publish(); return false; }
    const cap = this.strokeCap();
    const list = cap > 0 ? strokes.slice(0, cap) : strokes;
    this.cancelStroke();
    this.pending = null;
    this.clearSelection();
    this.doc = new Doc();
    this.doc.strokes = list;
    this.doc.nextId = list.length + 1;
    this.opened = { strokes: list.length };
    this.setView(this.homeView(), true);
    this.atHome = true;
    this.invalidate();
    this.selectionChanged();
    return true;
  }

  /** Montre un enregistrement : traits relus, historique neuf, vue rendue. */
  private load(rec: DrawingRecord): void {
    const strokes = readStrokes(rec.data) ?? [];
    this.cancelStroke();
    this.pending = null;
    this.clearSelection();
    this.doc = new Doc();
    this.doc.strokes = strokes;
    this.doc.nextId = strokes.length + 1;
    this.drawingId = rec.id;
    this.drawingName = rec.name;
    this.drawingCreated = rec.created;
    if (rec.settings !== undefined) this.applySettings(readSettings(rec.settings, this.settingsRefs()));
    this.markSaved();
    this.setView(readView(rec.view), true);
    this.invalidate();
    this.selectionChanged();
  }

  private markSaved(): void {
    this.savedRef = { ref: this.doc.strokes, len: this.doc.strokes.length };
    this.savedSettings = this.settingsNow;
  }

  private dirty(): boolean {
    return this.savedRef.ref !== this.doc.strokes || this.savedRef.len !== this.doc.strokes.length || this.savedSettings !== this.settingsNow;
  }

  /* ------------------------------------------------------------ réglages et préférences */

  private settingsRefs(): SettingsRef[] { return parseSettingsRefs(this.settingsFrom); }
  private prefsRefs(): SettingsRef[] { return parseSettingsRefs(this.prefsFrom); }

  private onSettingsValue(dp: string, v: unknown): void {
    this.settingsVals[dp] = v;
    if (this.settingsRefs().some((r) => r.dp === dp)) {
      const before = this.dirty();
      this.settingsNow = settingsKey(snapshotSettings(this.settingsRefs(), this.settingsVals));
      if (this.dirty() !== before) this.publish();
      this.queueSave();
    }
    if (this.prefsReady && this.prefsRefs().some((r) => r.dp === dp)) this.queuePrefs();
  }

  /** Remet des réglages enregistrés dans leurs DataProviders (fusionnés avec leur état actuel). */
  private applySettings(snap: SettingsSnapshot): void {
    for (const [dp, vals] of Object.entries(snap)) {
      const cur = this.settingsVals[dp] ?? plain(get(dp));
      const merged = { ...(cur && typeof cur === "object" && !Array.isArray(cur) ? (cur as Record<string, unknown>) : {}), ...vals };
      this.settingsVals[dp] = merged;
      try { set(dp, merged); } catch { /* DataProvider indisponible : ignoré */ }
    }
    this.settingsNow = settingsKey(snapshotSettings(this.settingsRefs(), this.settingsVals));
  }

  private queuePrefs(): void {
    if (!this.persist) return;
    clearTimeout(this.prefsTimer);
    this.prefsTimer = window.setTimeout(() => {
      this.prefsTimer = 0;
      const ns = this.persist;
      if (!ns) return;
      void writePrefs(this.backend, ns, snapshotSettings(this.prefsRefs(), this.settingsVals)).catch(() => undefined);
    }, PREFS_SAVE_MS);
  }

  /**
   * Enregistrement automatique quand l'utilisateur marque une vraie pause (aucun trait ni geste de vue depuis
   * SAVE_IDLE_MS), puis au premier moment libre du navigateur : jamais entre deux traits rapprochés.
   */
  private manual(): boolean { return this.saveMode === "manual"; }

  private queueSave(): void {
    if (this.manual() || !this.persist || this.libStatus === "loading" || this.libStatus === "off" || !this.dirty()) return;
    clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      if (this.stroke || this.gestureActive()) { this.saveTimer = 0; this.queueSave(); return; }
      const run = () => { this.saveTimer = 0; if (this.stroke || this.gestureActive()) this.queueSave(); else void this.saveNow(); };
      const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (ric) ric(run, { timeout: 4000 }); else run();
    }, SAVE_IDLE_MS);
  }

  private flushSave = (): void => {
    if (!this.saveTimer || this.manual()) return;
    clearTimeout(this.saveTimer);
    this.saveTimer = 0;
    void this.saveNow(true);
  };

  private onVisibility = (): void => {
    if (document.visibilityState !== "hidden") return;
    this.flushSave();
    if (this.prefsTimer && this.persist) {
      clearTimeout(this.prefsTimer);
      this.prefsTimer = 0;
      void writePrefs(this.backend, this.persist, snapshotSettings(this.prefsRefs(), this.settingsVals)).catch(() => undefined);
    }
  };

  /** Vignette PNG du dessin entier (~240 px), ou `null`. */
  private thumbBlob: Blob | null = null;
  private thumbAt = 0;
  private thumbFor = "";

  /**
   * Vignette du dessin : refaite au plus toutes les THUMB_EVERY_MS pendant qu'on dessine (le rendu du dessin
   * entier coûte cher), et toujours si `fresh` (fermeture de page, changement de dessin).
   */
  private async thumbnail(fresh = false): Promise<Blob | null> {
    if (!this.doc.strokes.length) return null;
    const key = this.drawingId ?? "";
    if (!fresh && this.thumbBlob && this.thumbFor === key && Date.now() - this.thumbAt < THUMB_EVERY_MS) return this.thumbBlob;
    const blob = await this.renderThumbnail();
    this.thumbBlob = blob; this.thumbAt = Date.now(); this.thumbFor = key;
    return blob;
  }

  private renderThumbnail(): Promise<Blob | null> {
    const { w, h } = this.dims();
    const c = this.renderImage({ area: "content", scale: Math.max(0.25, 160 / Math.max(w, h, 1)) });
    return new Promise((resolve) => { if (!c || typeof c.toBlob !== "function") resolve(null); else c.toBlob((b) => resolve(b), "image/png"); });
  }

  /** Enregistre le dessin ouvert (le crée au premier trait). */
  async saveNow(fresh = false): Promise<boolean> {
    if (!this.persist) return false;
    const ns = this.persist;
    const strokes = this.doc.strokes, len = strokes.length;
    if (!this.drawingId && !len) { this.markSaved(); return true; }
    if (!this.drawingId) { this.drawingId = newDrawingId(); this.drawingName = this.drawingName || this.defaultName(); this.drawingCreated = Date.now(); }
    const id = this.drawingId;
    // En automatique, pas de publication intermédiaire : chaque publication réveille tous les abonnés de l'état.
    // Sur commande, la progression est publiée étape par étape (vignette, préparation, écriture).
    const report = this.manual() || fresh;
    const step = async (p: number) => {
      this.libProgress = p;
      if (!report) return;
      this.publish();
      await new Promise((r) => requestAnimationFrame(() => r(null)));
    };
    this.libStatus = "saving";
    // Tout ce qui décrit le dessin est capturé avant la première attente : une commande suivante (nouveau
    // dessin, ouverture) peut remplacer le dessin pendant l'enregistrement.
    const view = { ...this.view }, nextId = this.doc.nextId, name = this.drawingName, created = this.drawingCreated || Date.now();
    const refs = this.settingsRefs();
    const settings = refs.length ? snapshotSettings(refs, this.settingsVals) : undefined;
    const settingsAt = this.settingsNow;
    const thumbP = this.thumbnail(fresh);
    let done!: () => void;
    this.savingP = new Promise<void>((r) => (done = r));
    try {
      await step(5);
      const thumb = await thumbP;
      await step(40);
      const data = writeStrokes(strokes.slice(0, len));
      await step(65);
      const rec: DrawingRecord = { ns, id, name, created, updated: Date.now(), strokes: len, thumb, view, nextId, data, ...(settings ? { settings } : {}) };
      await this.backend.put(rec);
      await step(90);
      await writeCurrent(this.backend, ns, id);
      this.libProgress = 100;
      if (ns !== this.persist) return false;
      if (this.doc.strokes === strokes) this.savedRef = { ref: strokes, len };
      this.savedSettings = settingsAt;
      const meta: DrawingMeta = { id, name: rec.name, created: rec.created, updated: rec.updated, strokes: len, thumb };
      this.setDrawings([meta, ...this.drawings.filter((d) => d.id !== id)]);
      this.libStatus = "saved";
    } catch {
      this.libStatus = "error";
    } finally {
      done();
    }
    this.publish();
    if (this.dirty()) this.queueSave();
    return this.libStatus === "saved";
  }

  private libProgress = 0;
  /** Enregistrement en cours (les changements de dessin l'attendent). */
  private savingP: Promise<void> | null = null;

  /** Enregistre le dessin ouvert (commande « Enregistrer »). */
  async saveDrawing(): Promise<boolean> {
    if (!this.persist) return false;
    clearTimeout(this.saveTimer);
    this.saveTimer = 0;
    if (!this.drawingId && !this.doc.strokes.length) return false;
    return this.saveNow(true);
  }

  /** « Enregistrer sous » : une copie sous un autre nom, qui devient le dessin ouvert ; l'original reste tel qu'enregistré. */
  async saveDrawingAs(name: unknown): Promise<boolean> {
    if (!this.persist || !this.doc.strokes.length) return false;
    clearTimeout(this.saveTimer);
    this.saveTimer = 0;
    this.drawingId = null;
    this.drawingName = cleanName(name, cleanName(`${this.drawingName || "Dessin"} (copie)`, "Copie"));
    this.drawingCreated = 0;
    this.savedRef = { ref: null, len: -1 };
    return this.saveNow(true);
  }

  /** Enregistre le dessin ouvert puis montre une toile vierge (un nouveau dessin, créé au premier trait). */
  async newDrawing(): Promise<void> {
    if (this.savingP) await this.savingP;
    if (!this.manual() && (this.saveTimer || this.dirty())) { clearTimeout(this.saveTimer); this.saveTimer = 0; await this.saveNow(true); }
    this.cancelStroke();
    this.pending = null;
    this.clearSelection();
    this.doc = new Doc();
    this.drawingId = null;
    this.drawingName = this.defaultName();
    this.drawingCreated = 0;
    this.markSaved();
    if (this.persist) await writeCurrent(this.backend, this.persist, null).catch(() => undefined);
    this.setView(this.homeView(), true);
    this.atHome = true;
    this.invalidate();
    this.selectionChanged();
  }

  /** Enregistre le dessin ouvert puis ouvre `id`. */
  async openDrawing(id: string): Promise<boolean> {
    if (!this.persist || !isDrawingId(id) || isReserved(id)) return false;
    if (id === this.drawingId) return true;
    if (this.savingP) await this.savingP;
    if (!this.manual() && (this.saveTimer || this.dirty())) { clearTimeout(this.saveTimer); this.saveTimer = 0; await this.saveNow(true); }
    try {
      const rec = await this.backend.get(this.persist, id);
      if (!rec) return false;
      this.load(rec);
      await writeCurrent(this.backend, this.persist, id);
      return true;
    } catch {
      this.libStatus = "error";
      this.publish();
      return false;
    }
  }

  /** Copie du dessin ouvert, qui devient le dessin ouvert. */
  async duplicateDrawing(): Promise<void> {
    if (!this.persist || !this.doc.strokes.length) return;
    if (this.savingP) await this.savingP;
    if (!this.manual() && (this.saveTimer || this.dirty())) { clearTimeout(this.saveTimer); this.saveTimer = 0; await this.saveNow(true); }
    this.drawingId = null;
    this.drawingName = cleanName(`${this.drawingName || "Dessin"} (copie)`, "Copie");
    this.drawingCreated = 0;
    this.savedRef = { ref: null, len: -1 };
    await this.saveNow();
  }

  /** Supprime un dessin du carnet ; supprimer le dessin ouvert montre une toile vierge. */
  async deleteDrawing(id: string | null): Promise<void> {
    if (!this.persist || !id || !isDrawingId(id) || isReserved(id)) return;
    try {
      await this.backend.remove(this.persist, id);
    } catch {
      this.libStatus = "error";
    }
    this.setDrawings(this.drawings.filter((d) => d.id !== id));
    if (id === this.drawingId) {
      clearTimeout(this.saveTimer);
      this.saveTimer = 0;
      this.drawingId = null;
      this.markSaved();
      await this.newDrawing();
    } else this.publish();
  }

  /** Renomme le dessin ouvert. */
  async renameDrawing(name: unknown): Promise<void> {
    this.drawingName = cleanName(name, this.drawingName || this.defaultName());
    if (this.drawingId) this.savedRef = { ref: null, len: -1 };
    this.publish();
  }

  /**
   * Couleurs dominantes du dessin (ou de la sélection), pondérées par leur aire visible (aplats : leur surface ;
   * traits peints : les cases où ils sont le trait du dessus), sans le papier (couleurs à `PAPER_TOLERANCE` du
   * fond) : voir `sample-to`. Retourne les couleurs (#rrggbb), du plus présent au moins présent.
   */
  samplePalette(n = 6): string[] {
    const entries: { rgba: Rgba; weight: number }[] = [];
    const sel = this.hasSelection();
    const from: "selection" | "drawing" = sel ? "selection" : "drawing";
    const push = (s: Stroke, weight: number) => {
      const c = strokeColor(s);
      if (c && weight > 0) entries.push({ rgba: [c[0], c[1], c[2], s.brush.opacity], weight });
    };
    if (sel) {
      for (const r of this.selected) entries.push({ rgba: r.rgba, weight: multiArea(r.shape) });
      const view = this.paintedSelectionView();
      if (view) for (const s of this.selectedPainted()) push(s, (view.cells.get(s.id) ?? 0) * view.cellArea);
    } else {
      const strokes = this.doc.strokes;
      for (const s of strokes) if (s.flat) for (const r of s.flat) entries.push({ rgba: r.rgba, weight: multiArea(r.shape) });
      let box: BBox | null = null;
      for (const s of strokes) if (isPainted(s)) box = box ? unionBBox(box, s.bbox) : s.bbox;
      if (box) {
        const cov = coverage(strokes, box, 384);
        const area = cov.cell * cov.cell;
        for (const [i, k] of visibleCells(cov)) push(strokes[i], k * area);
      }
    }
    const paper = this.paperRgba();
    const colors = samplePalette(entries, n, paper ? [paper] : [], PAPER_TOLERANCE).map((c) => toCss([c[0], c[1], c[2], 1]));
    this.sampled = { colors, from };
    if (this.sampleTo && colors.length) dispatch(this.sampleTo, { type: this.sampleAction || "sampled", payload: { colors, from } });
    this.publish();
    return colors;
  }

  /** Statistiques des aplats publiées dans l'état. */
  private flatStats(): { regions: number; colors: number; flats: number; masks: number; flattened: number } {
    let regions = 0, flats = 0, masks = 0;
    const colors = new Set<string>();
    for (const s of this.doc.strokes) {
      if (s.mask) masks++;
      if (!s.flat) continue;
      flats++;
      regions += s.flat.length;
      for (const r of s.flat) colors.add(r.color);
    }
    return { regions, colors: colors.size, flats, masks, flattened: this.flattened };
  }

  /** Abandonne le trait en cours (un second doigt arrive : c'est un geste de vue). */
  /** Un jeu reçu : en données, ou l'URL d'un fichier JSON (`"…"` ou `{url}`) chargée d'abord. */
  private async receiveGestures(v: unknown): Promise<void> {
    const url = gesturesUrl(v);
    if (!url) {
      const g = readGestures(v);
      if (g) void this.playGestures(g);
      return;
    }
    if (this.replay) this.endReplay(true);
    const job = ++this.gestureJob;
    this.gestureState = { playing: false, done: 0, total: 0, truncated: false, loading: true, stopped: false, error: null };
    this.publish();
    try {
      const res = await fetch(url, { credentials: "omit" });
      if (!res.ok) throw new Error(`fichier de gestes : HTTP ${res.status}`);
      const text = await res.text();
      if (text.length > MAX_GESTURE_FILE) throw new Error("fichier de gestes trop volumineux");
      if (job !== this.gestureJob) return;
      const g = readGestures(JSON.parse(text));
      if (!g) throw new Error("fichier de gestes sans trait jouable");
      void this.playGestures(g);
    } catch (e) {
      if (job !== this.gestureJob) return;
      this.gestureState = { playing: false, done: 0, total: 0, truncated: false, loading: false, stopped: false, error: e instanceof Error ? e.message : "fichier de gestes illisible" };
      this.publish();
    }
  }

  /**
   * Rejoue un jeu de gestes, trait par trait, en rendant la main au navigateur entre les lots (on voit le dessin
   * se faire). Tout le jeu est une seule étape d'annulation. Retourne le nombre de traits joués ; un nouveau jeu
   * interrompt celui en cours (son état est publié avec `playing: false, stopped: true`).
   */
  async playGestures(g: Gestures): Promise<number> {
    if (this.replay) this.endReplay(true);
    const job = ++this.gestureJob;
    this.cancelStroke();
    this.mode = "none";
    this.pointer = null;
    const { w, h } = this.dims();
    const f = fitFrame(g.width, g.height, w, h);
    const st: GesturesState = { playing: true, done: 0, total: g.strokes.length, truncated: g.truncated, loading: false, stopped: false, error: null };
    const doc = this.doc;
    doc.beginGroup();
    this.replay = { job, st, doc };
    this.gestureState = { ...st };
    this.publishNow();
    // Un trait aplati redessine toute la couche : pendant le jeu, on ne la redessine qu'une fois par lot
    // (~0,4 s) ; entre-temps les traits se posent sur la couche telle quelle (aperçu), le dessin reste exact.
    let t0 = performance.now(), drawn = t0, shown = t0;
    this.deferRender = true;
    try {
      for (const s of g.strokes) {
        if (job !== this.gestureJob) return st.done;
        if (!this.isConnected || this.doc !== doc) { this.endReplay(true); return st.done; }
        this.playStroke(s, f);
        st.done++;
        const now = performance.now();
        if (now - t0 > 24) {
          if (now - drawn > 400) {
            this.deferRender = false;
            this.compose();
            this.deferRender = true;
            drawn = performance.now();
          }
          // État publié au plus toutes les REPLAY_PUBLISH_MS : une valeur dérivée (sonic-jsonata, attente de
          // 50 ms sans changement) a le temps de se recalculer entre deux publications.
          if (now - shown >= REPLAY_PUBLISH_MS) {
            this.gestureState = { ...st };
            this.publishNow();
            shown = now;
          }
          await new Promise<void>((r) => (typeof requestAnimationFrame === "function" ? requestAnimationFrame(() => r()) : setTimeout(r, 0)));
          t0 = performance.now();
        }
      }
    } finally {
      if (job === this.gestureJob && this.replay?.job === job) this.deferRender = false;
    }
    if (job === this.gestureJob && this.replay?.job === job) this.endReplay(false);
    return st.done;
  }

  /**
   * Arrête le jeu de gestes en cours (ou le chargement de son fichier) : les traits déjà posés restent, en une
   * étape d'annulation ; l'état est publié avec `playing: false, stopped: true`. Commande `stopGestures` de `control`.
   */
  stopGestures(): void {
    if (this.replay) {
      this.gestureJob++;
      this.endReplay(true);
      return;
    }
    if (this.gestureState?.loading) {
      this.gestureJob++;
      this.gestureState = { ...this.gestureState, loading: false, playing: false, stopped: true };
      this.publish();
    }
  }

  /** Fin d'un jeu (terminé ou interrompu) : ferme le groupe d'annulation, redessine, publie. */
  private endReplay(stopped: boolean): void {
    const r = this.replay;
    if (!r) return;
    this.replay = null;
    r.doc.endGroup();
    this.deferRender = false;
    this.gestureState = { ...r.st, playing: false, stopped };
    this.compose();
    this.publish();
  }

  /** Un trait rejoué : réglages du geste, taille ramenée à l'écran, points en pression de stylet. */
  private playStroke(s: GestureStroke, f: { k: number; ox: number; oy: number }): void {
    const size = Number(s.brush.size);
    this.scripted = { ...s.brush, size: (Number.isFinite(size) && size > 0 ? size : 8) * f.k };
    // Points de passage du cadre → écran, reliés en courbe tous les ~3 px.
    const pts = densify(s.pts.map((v, i) => (i % 3 === 0 ? f.ox + v * f.k : i % 3 === 1 ? f.oy + v * f.k : v)), 3, s.curve);
    const ev = (p: number) => ({ type: "pointermove", pointerType: "pen", pressure: Math.max(0.001, p), clientX: 0, clientY: 0, timeStamp: 0 }) as unknown as PointerEvent;
    const at = (i: number) => ({ x: pts[i], y: pts[i + 1] });
    try {
      this.penAngle = null;
      this.startStroke(at(0), ev(pts[2]), s.brush.tool === "erase");
      for (let i = 3; i < pts.length; i += 3) this.extendStroke(at(i), ev(pts[i + 2]));
      this.compose();
      this.endStroke({ type: "gesture" } as unknown as PointerEvent);
    } catch {
      this.cancelStroke();
    } finally {
      this.scripted = null;
      this.mode = "none";
    }
  }

  private cancelStroke(): void {
    this.erasing = false;
    if (!this.stroke) return;
    this.stroke = null;
    this.stamper = null;
    this.liveBuf = null;
    this.layerDirty = true;
  }

  /* ------------------------------------------------------------ commandes */

  /** Annule la dernière étape ; pendant un jeu de gestes, l'arrête d'abord (les traits déjà joués sont annulés ensemble). */
  undo(): void { this.stopGestures(); const before = this.doc.strokes; if (this.doc.undo()) this.invalidateChanged(before); }
  redo(): void { this.stopGestures(); const before = this.doc.strokes; if (this.doc.redo()) this.invalidateChanged(before); }
  clear(): void { this.stopGestures(); this.doc.clear(); this.invalidate(); }

  fit(): void {
    const { w, h } = this.dims();
    this.setView(fitView(contentBBox(this.doc.strokes), w, h, 0.08, this.view.rotation), true);
  }

  reset(): void { this.setView(this.homeView(), true); this.atHome = true; }

  zoomIn(): void { this.nav.zoomBy(1.6); }
  zoomOut(): void { this.nav.zoomBy(1 / 1.6); }
  rotateLeft(): void { this.nav.rotateBy(-ROTATE_STEP); }
  rotateRight(): void { this.nav.rotateBy(ROTATE_STEP); }
  straighten(): void { this.nav.straighten(); }

  /**
   * Document SVG du dessin, ou `null` en cas d'erreur (`error` renseignée). Par défaut tout le contenu
   * (cadré sur ses traits) ; `{area: "view"}` exporte exactement la vue affichée (viewBox = zone visible,
   * même proportion que `width` × `height`), pour superposer le dessin à ce qu'il recouvrait à l'écran.
   */
  toSvg(opts: { area?: "view" | "content" | "page"; source?: SvgSource } = {}): string | null {
    try {
      let svg: string;
      if (opts.area === "view" || opts.area === "page") {
        const { w, h } = this.dims();
        svg = exportSvg(this.doc.strokes, { background: this.background, area: opts.area === "page" ? this.pageRect() : visibleRect(this.view, w, h), margin: 0, source: opts.source });
      } else {
        svg = exportSvg(this.doc.strokes, { background: this.background, source: opts.source });
      }
      this.error = null;
      return svg;
    } catch (err) {
      this.error = err instanceof Error ? err.message : "export impossible";
      this.publish();
      return null;
    }
  }

  /** URL des derniers exports, gardées valides (un SVG puis un PNG envoyés ensemble restent lisibles). */
  private exportUrls: string[] = [];

  private setLast(blob: Blob, width: number, height: number): void {
    const url = URL.createObjectURL(blob);
    this.exportUrls.push(url);
    while (this.exportUrls.length > EXPORT_KEEP) URL.revokeObjectURL(this.exportUrls.shift()!);
    this.last = { url, mime: blob.type, width, height, size: blob.size };
    this.publish();
    if (this.exportTo) dispatch(this.exportTo, { type: this.exportAction || "exported", payload: { ...this.last } });
  }

  /**
   * Enregistre le dessin en SVG (URL `blob:`) dans `last` : tout le dessin, ou la vue courante quand la zone
   * d'export est DONNÉE et vaut `view` (attribut `export-area` posé, ou `exportArea` du DP `control`). Sans
   * zone donnée, le SVG reste le dessin entier (comportement historique).
   */
  save(): void {
    if (this.exportSource) { void this.saveWithSource(); return; }
    this.saveSvg();
  }

  /** `save` avec les traits d'origine (compression asynchrone) ; l'export part une fois la source prête. */
  private async saveWithSource(): Promise<void> {
    const strokes = this.doc.strokes;
    const source = await encodeSource(strokes);
    this.saveSvg(source);
  }

  private saveSvg(source?: SvgSource): void {
    const area = this.liveExport.area ?? (this.hasAttribute("export-area") ? this.exportArea : "content");
    if (area === "view" || area === "page") {
      const { w, h } = area === "page" ? this.pageRect() : this.dims();
      const svg = this.toSvg({ area, source });
      if (svg !== null) this.setLast(new Blob([svg], { type: "image/svg+xml" }), Math.round(w), Math.round(h));
      return;
    }
    const svg = this.toSvg({ source });
    if (svg === null) return;
    const b = contentBBox(this.doc.strokes);
    this.setLast(new Blob([svg], { type: "image/svg+xml" }), Math.round(b?.w ?? 0), Math.round(b?.h ?? 0));
  }

  private liveExport: { scale?: number; area?: "view" | "content" | "page" } = {};

  /**
   * Rend le dessin dans un canvas neuf, net à la résolution demandée : `scale` × la taille de la vue
   * (`area: "view"`) ou du cadre du dessin (`area: "content"`, côté long = `scale` × le côté long de la vue).
   * 8192 px de côté au plus. Fond compris (sauf `transparent`).
   */
  renderImage(opts: { scale?: number; area?: "view" | "content" | "page" } = {}): HTMLCanvasElement | null {
    const { w, h } = this.dims();
    const scale = Math.min(8, Math.max(0.25, Number(opts.scale) || 1));
    let lw = w, lh = h, view: View = { ...this.view };
    if (opts.area === "page") {
      const pg = this.pageRect();
      lw = pg.w; lh = pg.h;
      view = { x: pg.x + pg.w / 2, y: pg.y + pg.h / 2, zoom: 1, rotation: 0 };
    }
    if (opts.area === "content") {
      const b = contentBBox(this.doc.strokes);
      if (b && b.w > 0 && b.h > 0) {
        const long = Math.max(w, h);
        const k = long / Math.max(b.w, b.h);
        lw = Math.max(1, b.w * k);
        lh = Math.max(1, b.h * k);
        view = fitView(b, lw, lh, 0.04, 0);
      }
    }
    const f = Math.min(scale, 8192 / Math.max(lw, lh));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(lw * f));
    c.height = Math.max(1, Math.round(lh * f));
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(f, 0, 0, f, 0, 0);
    const bg = this.backgroundColor();
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, lw, lh); }
    drawStrokes({ ctx, w: lw, h: lh, view }, this.doc.strokes, visibleRect(view, lw, lh));
    return c;
  }

  /** Enregistre un PNG dans `last` : la vue courante, ou tout le dessin, à `export-scale` (voir `renderImage`). */
  savePng(): void {
    const c = this.renderImage({ scale: this.liveExport.scale ?? this.exportScale, area: this.liveExport.area ?? this.exportArea });
    c?.toBlob((blob) => { if (blob) this.setLast(blob, c.width, c.height); }, "image/png");
  }

  private strokeCap(): number {
    const n = Math.floor(Number(this.maxStrokes) || 0);
    return n > 0 ? n : 0;
  }

  private isFull(): boolean {
    const cap = this.strokeCap();
    return cap > 0 && this.doc.strokes.length >= cap;
  }

  private backdrop: HTMLImageElement | null = null;
  private backdropUrl = "";

  private setBackdrop(v: unknown): void {
    const o = plain(v) as unknown;
    const url = typeof o === "string" ? o.trim() : o && typeof o === "object" && typeof (o as { url?: unknown }).url === "string" ? String((o as { url: string }).url).trim() : "";
    if (url === this.backdropUrl) return;
    this.backdropUrl = url;
    this.backdrop = null;
    if (!url || !safeMediaUrl(url, "image")) { this.compose(); return; }
    const img = new Image();
    img.decoding = "async";
    img.onload = () => { if (this.backdropUrl === url) { this.backdrop = img; this.compose(); } };
    img.src = url;
  }

  getState(): SketchState {
    const b = this.brush();
    return {
      status: this.error ? "error" : "ready", error: this.error, zoom: this.view.zoom, x: this.view.x, y: this.view.y, rotation: this.view.rotation,
      strokes: this.doc.strokes.length, maxStrokes: this.strokeCap(), full: this.isFull(), points: this.doc.totalPoints, lastStroke: { ...this.lastCompaction }, ...this.flatStats(), drawing: this.mode === "draw", canUndo: this.doc.canUndo, canRedo: this.doc.canRedo,
      modified: this.doc.rev > (this.importMark.serial === this.doc.serial ? this.importMark.rev : 0),
      tool: this.currentTool(), color: b.color, picked: this.picked, sampled: this.sampled, imported: this.imported, opened: this.opened, gestures: this.gestureState, selection: this.selectionState(), size: b.size, blend: this.currentBlend(), bbox: contentBBox(this.doc.strokes), last: this.last,
      edit: { op: this.editOp(), preview: !!this.pending, error: this.editError, scope: this.hasSelection() ? "selection" : "all" },
      render: this.renderState(),
      library: {
        enabled: !!this.persist, status: this.libStatus, id: this.drawingId, name: this.drawingName,
        dirty: !!this.persist && this.dirty() && (this.doc.strokes.length > 0 || !!this.drawingId), progress: this.libProgress, mode: this.saveMode,
        drawings: this.drawings.map((d) => ({ id: d.id, name: d.name, created: d.created, updated: d.updated, strokes: d.strokes, thumb: this.thumbUrl(d.thumb), current: d.id === this.drawingId })),
      },
    };
  }

  private publish(): void {
    // Pendant un jeu de gestes, chaque trait publierait l'état (et recalculerait la boîte de tout le dessin) :
    // la boucle du jeu publie l'état retenu au plus toutes les REPLAY_PUBLISH_MS.
    if (this.replay) return;
    this.publishNow();
  }

  private publishNow(): void {
    this.queueSave();
    const s = this.getState();
    if (this.outDataProvider) set(this.outDataProvider, s);
    this.dispatchEvent(new CustomEvent("sketch-state", { detail: s, bubbles: true, composed: true }));
  }
}

/** Palette lue dans un DP : liste, chaîne « #a, #b » ou `{ colors }` (état de `sonic-palette`). */
export function paletteOf(v: unknown): Rgba[] {
  if (v && typeof v === "object" && !Array.isArray(v) && Array.isArray((v as { colors?: unknown }).colors)) return paletteOf((v as { colors: unknown }).colors);
  const list = Array.isArray(v) ? v : typeof v === "string" ? v.split(/[\s,;]+/) : [];
  return list.flatMap((x) => {
    const c = typeof x === "string" ? parseColor(x.trim()) : null;
    return c ? [c] : [];
  });
}
