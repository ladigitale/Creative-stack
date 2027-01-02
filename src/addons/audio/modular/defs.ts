/**
 * Modules du rack (`sonic-modular`) : façade de chaque type. L'ordre des entrées, potards et sorties
 * est celui du traitement (`worklet/processors.js`, table MODULAR). Une fonction par module.
 */
import { KINDS, SPOKEN, SPOKEN_NAME, TAKES } from "./bank";
import { PALETTE_NAMES } from "./palettes";
import { PLAYED } from "./played";
import { VOICES as SPEAKERS } from "./diseur";
import { SINGERS } from "./voix";
import { ART_COUNT } from "./art";
import { FACES, SIGNS, WORDS } from "./signs";

/** Nature du signal : couleur du câble qui part d'une sortie. */
export type SignalKind = "audio" | "cv" | "pitch" | "gate" | "image";
export type Knob = {
  id: string;
  label: string;
  min: number;
  max: number;
  def: number;
  /** 0 : continu. */
  step: number;
  log: boolean;
  unit: string;
  names?: string[];
  /** Réglé ailleurs que sur la façade (préréglage de machine). */
  hide?: boolean;
};
export type ModuleDef = {
  type: string;
  name: string;
  /** Ce que fait le module, en quelques mots (info-bulle, listes). */
  hint: string;
  family: string;
  /** Module d’image : calculé par `sonic-modular-screen` (voir image.ts). */
  image?: boolean;
  /** Le module dit un texte (`p.text`) ; celui-ci par défaut. */
  text?: string;
  /** Une entrée `image` n’accepte que des images, les autres jamais. */
  ins: { id: string; label: string; kind?: "image" }[];
  knobs: Knob[];
  outs: { id: string; label: string; kind: SignalKind }[];
};

const NOTES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
/** Voies ouvertes d’une section : « 1·3· » ouvre la première et la troisième. */
const VOICES = Array.from({ length: 16 }, (_, v) => [1, 2, 3, 4].map((k) => (v & (1 << (k - 1)) ? k : "·")).join(""));
export const SCALE_NAMES = ["Chrom", "Maj", "Min", "Dor", "Phry", "Lyd", "Harm", "Pent−", "Pent+", "Ton", "Maj3", "Min3", "Quinte", "Oct", "Alt", "Lyd7", "MinMel", "Dim", "Hijaz", "Hongr", "Rast", "Bayati", "Todi", "Tizita", "Anchi", "InSen", "Pelog"];

type K = [id: string, label: string, min: number, max: number, def: number, step?: number, unit?: string];
const lin = (...[id, label, min, max, def, step = 0, unit = ""]: K): Knob => ({ id, label, min, max, def, step, unit, log: false });
const log = (...k: K): Knob => ({ ...lin(...k), log: true });
const ENVT = (id: string, label: string, def: number, max = 10): Knob => log(id, label, 0.001, max, def, 0, "s");
const jacks = (s: string) => s.split(" ").filter(Boolean).map((x) => ({ id: x.toLowerCase().replace("−", "m").replace(/[^a-z0-9]/g, ""), label: x }));
const OUT_KINDS: Record<string, SignalKind> = { a: "audio", c: "cv", p: "pitch", g: "gate" };

/** `outs` : `LIBELLÉ:nature` (a audio, c CV, p hauteur, g porte). */
function def(family: string, type: string, name: string, hint: string, ins: string, knobs: Knob[], outs: string): ModuleDef {
  return {
    type, name, hint, family, ins: jacks(ins), knobs,
    outs: outs.split(" ").filter(Boolean).map((o) => {
      const [label, k] = o.split(":");
      return { ...jacks(label)[0], id: `o${jacks(label)[0].id}`, kind: OUT_KINDS[k] };
    }),
  };
}

/**
 * Module d'image : `images` = libellés des entrées d'image (ids img, img2, img3), `cvs` = entrées de tension,
 * sortie `oimg` sauf indication. Le shader est dans image.ts, au même nom de type.
 */
/** Images construites autour d'un point : X et Y le déplacent (±1 = bords du cadre). */
const CENTERED = new Set("ishape ispir irayo ifleu ionde iquas iliss ifrac itor icube igyr itempl irot izoom ikalei ipolar itunl idros itour irond imiro iinve iplis iglob ivril iiris imire iecho".split(" "));
/** Dessins sans échelle propre à changer : un mot, un signe, une couleur, un signal. */
const FLAT = new Set("ishape iword iparo isign iactu icolor iramp iwave".split(" "));
function img(family: string, type: string, name: string, hint: string, images: string, cvs: string, knobs: Knob[], outs: ModuleDef["outs"] = [{ id: "oimg", label: "IMG", kind: "image" }]): ModuleDef {
  const ins = images.split(" ").filter(Boolean).map((label, i) => ({ id: i ? `img${i + 1}` : "img", label, kind: "image" as const }));
  const placed = CENTERED.has(type) ? [...knobs, lin("cx", "X", -1, 1, 0), lin("cy", "Y", -1, 1, 0)] : [...knobs];
  // un dessin né sans image se rapproche ou s'éloigne : il est redessiné à cette échelle, sans flou
  if (!images && !FLAT.has(type)) placed.push(log("view", "VIEW", 0.2, 8, 1, 0, "×"));
  return { type, name, hint, family, image: true, ins: [...ins, ...jacks(cvs)], knobs: placed, outs };
}
/** Module de image-lib.ts : `knobs` = « LIBELLÉ,min,max,défaut[,pas[,unité]] » séparés par |, ids p0..p3 ; `moves` : a une vitesse, donc une entrée MOVE. */
function lib(family: string, type: string, name: string, hint: string, images: string, moves: boolean, knobs: string): ModuleDef {
  const made = knobs.split("|").map((k, i): Knob => {
    const [label, min, max, def, step, unit] = k.split(",");
    const [a, b] = [Number(min), Number(max)];
    return a > 0 && b / a > 15 && !Number(step) ? log(`p${i}`, label, a, b, Number(def), 0, unit) : lin(`p${i}`, label, a, b, Number(def), Number(step ?? 0), unit);
  });
  return img(family, type, name, hint, images, moves ? "CV MOVE" : "CV", made);
}
/** Prise d'archive.org (voir bank.ts) : famille et numéro. */
/** Gestes du module JEU, dans l'ordre du moteur : dix de guitare, six de clavier. */
export const GESTES = ["Feu de bois", "Pop", "Contretemps", "Cocottes", "Paume", "Bossa", "Latin", "Arpège", "Picking", "Pompe", "P. ballade", "P. stride", "P. Alberti", "P. montuno", "P. plaqués", "P. jazz"];
const TAKE: Knob[] = [{ ...lin("kind", "SOUND", 0, SPOKEN, 0, 1), names: [...KINDS.map((k) => k[0]), SPOKEN_NAME] }, lin("n", "TAKE", 0, TAKES, 0, 1)];
/** Modules MIDI et audio du monde extérieur (attributs `midi` et `input` du moteur). */
const CH = lin("ch", "CH", 1, 16, 1, 1);
const CH_IN: Knob = { ...lin("ch", "CH", 0, 16, 0, 1), names: ["Tous", ...Array.from({ length: 16 }, (_, i) => String(i + 1))] };
const hidden = (id: string, min: number, max: number, def: number): Knob => ({ ...lin(id, id, min, max, def, 1), hide: true });
const PAIRS = Array.from({ length: 8 }, (_, i) => `${i * 2 + 1}-${i * 2 + 2}`);
/** Changement de programme 0..127 = patterns A01 à H16. */
const PATTERNS = Array.from({ length: 128 }, (_, i) => `${"ABCDEFGH"[i >> 4]}${String((i % 16) + 1).padStart(2, "0")}`);
const SPEED = (def: number) => lin("speed", "SPEED", -2, 2, def);

export const FAMILIES: Record<string, string> = {
  src: "Sources",
  smp: "Samples",
  lfo: "LFO",
  env: "Enveloppes",
  mix: "VCA, mix",
  flt: "Filtres",
  shp: "Waveshaper",
  dig: "Échantillonner",
  clk: "Horloges",
  seq: "Séquences",
  log: "Logique",
  fx: "Effets",
  io: "MIDI, audio",
  isrc: "Motifs",
  inat: "Matières",
  i3d: "Volumes",
  igeo: "Espace",
  icol: "Couleur",
  itex: "Trames",
  imix: "Mêler",
  imem: "Mémoire",
  ipar: "Particules",
  isw: "Aiguiller",
  iout: "Écran",
};

export const DEFS: ModuleDef[] = [
  def("src", "vco", "VCO", "Sinus, triangle, dent de scie, carré", "V/OCT FM PWM SYNC PHASE SHAPE", [lin("freq", "FREQ", -60, 60, 0, 0.01, "½t"), lin("fm", "FM", 0, 1, 0.2), lin("pw", "PW", 0.03, 0.97, 0.5), lin("drift", "DRIFT", 0, 1, 0)], "SIN:a TRI:a SAW:a SQR:a"),
  def("src", "saws", "7 SAWS", "Sept dents de scie désaccordées", "V/OCT DET", [lin("freq", "FREQ", -60, 60, 0, 0.01, "½t"), lin("det", "DETUNE", 0, 1, 0.3), lin("mix", "MIX", 0, 1, 0.7)], "L:a R:a"),
  def("src", "sub", "SUB", "Une et deux octaves en dessous", "IN", [], "−1:a −2:a"),
  def("src", "op", "OP", "Sinus pour la FM", "V/OCT PM INDEX FB", [lin("ratio", "RATIO", 0.5, 16, 1, 0.5), lin("idx", "INDEX", 0, 2, 0.4), lin("fb", "FDBK", 0, 1, 0)], "OUT:a"),
  def("src", "harm", "HARMO", "Somme de huit harmoniques", "V/OCT", [1, 0.5, 0.33, 0.25, 0, 0, 0, 0].map((v, i) => lin(`h${i + 1}`, String(i + 1), 0, 1, v)), "OUT:a"),
  def("src", "modal", "MODAL", "Un corps frappé : bois, verre, cloche, bol, peau ou corde", "TRIG V/OCT IN", [{ ...lin("mat", "MATTER", 0, 5, 0, 1), names: ["Bois", "Verre", "Cloche", "Bol", "Peau", "Corde"] }, log("dec", "DECAY", 0.05, 8, 0.8, 0, "s"), lin("hard", "HARD", 0, 1, 0.4), lin("pos", "POS", 0, 1, 0.3)], "OUT:a"),
  def("src", "reed", "SOUFFLE", "Un tuyau soufflé ou une corde frottée", "V/OCT PRESS", [{ ...lin("kind", "KIND", 0, 1, 0, 1), names: ["Anche", "Archet"] }, lin("tone", "TONE", 0, 1, 0.5), lin("air", "BREATH", 0, 1, 0.3), lin("vib", "VIBRATO", 0, 1, 0.5)], "OUT:a"),
  def("src", "pulsar", "PULSAR", "Des bouffées dans chaque période : hauteur et timbre séparés", "V/OCT FORM", [log("form", "FORMANT", 120, 6000, 900, 0, "Hz"), lin("n", "PULSES", 1, 8, 3, 1), lin("fall", "FALL", 0.2, 1, 0.7)], "OUT:a"),
  def("src", "phased", "PHASE", "Distorsion de phase : le filtre est dans l’oscillateur", "V/OCT DEPTH", [{ ...lin("kind", "KIND", 0, 2, 0, 1), names: ["Scie", "Carré", "Réso"] }, lin("depth", "DEPTH", 0, 1, 0.3)], "OUT:a"),
  def("src", "table", "TABLE", "Huit timbres fondus l’un dans l’autre", "V/OCT POS", [lin("pos", "POS", 0, 1, 0.3)], "OUT:a"),
  def("smp", "smp", "SAMPLE", "Un son du dehors, coupé sur ses attaques", "TRIG V/OCT POS SPEED", [...TAKE, lin("pos", "START", 0, 1, 0), log("len", "LEN", 0.002, 20, 1, 0, "s"), lin("speed", "SPEED", -2, 2, 1), lin("lvl", "LEVEL", 0, 1.5, 0.8), { ...lin("sync", "TEMPO", 0, 1, 0, 1), names: ["Libre", "Calé"] }], "OUT:a POS:c"),
  def("smp", "chant", "SINGER", "Fait chanter une voix parlée : une syllabe par coup, à la hauteur demandée", "TRIG V/OCT SING LEN", [...TAKE.map((k) => (k.id === "kind" ? { ...k, def: 12 } : k)), lin("start", "START", 0, 1, 0), lin("semi", "TUNE", -24, 24, 0, 1, "½t"), lin("tune", "AUTOTUNE", 0, 1, 1), lin("hold", "HOLD", 0, 1, 1), lin("glide", "GLIDE", 0, 1, 0.1), lin("lvl", "LEVEL", 0, 1.5, 0.8), lin("vib", "VIBRATO", 0, 1, 0.5), { ...lin("talk", "DICTION", 0, 1, 0, 1), names: ["Chantée", "Parlée"] }], "OUT:a POS:c"),
  {
    ...def("src", "robot", "ROBOT", "Une voix calculée dit le texte : une syllabe par coup, à la hauteur demandée", "TRIG V/OCT SING LEN", [{ ...lin("lang", "LANG", 0, 1, 0, 1), names: ["Français", "English"] }, lin("size", "SIZE", 0.75, 1.5, 1), lin("semi", "TUNE", -24, 24, 0, 1, "½t"), lin("rate", "RATE", 1, 10, 4.5), lin("hold", "HOLD", 0, 1, 1), lin("glide", "GLIDE", 0, 1, 0.1), lin("air", "BREATH", 0, 1, 0.05), lin("lvl", "LEVEL", 0, 1.5, 0.8), lin("vib", "VIBRATO", 0, 1, 0.5), { ...lin("voix", "VOIX", 0, SPEAKERS.length - 1, 0, 1), names: SPEAKERS }], "OUT:a POS:c"),
    text: "Bonjour, je suis Oleg Tintamarre",
  },
  def("smp", "cloud", "GRAINS SON", "Un son du dehors en nuage de grains", "POS V/OCT DENS", [...TAKE, lin("pos", "POS", 0, 1, 0.3), log("size", "SIZE", 0.01, 0.6, 0.12, 0, "s"), log("dens", "DENS", 0.5, 80, 12, 0, "Hz"), lin("spray", "SPRAY", 0, 1, 0.15), lin("semi", "½T", -24, 24, 0, 1)], "L:a R:a"),
  def("smp", "scrat", "SCRATCH", "Un son du dehors sous la main", "MOVE CUT TICK BAR", [...TAKE, lin("pos", "START", 0, 1, 0.2), log("wide", "WIDTH", 0.02, 3, 0.4, 0, "s"), log("heft", "WEIGHT", 0.002, 0.4, 0.02, 0, "s"), { ...lin("hand", "HAND", 0, 1, 0, 1), names: ["MOVE", "Libre"] }], "OUT:a"),
  def("smp", "play", "JOUÉ", "Un instrument enregistré, plusieurs prises par coup", "TRIG V/OCT VEL", [{ ...lin("inst", "SOUND", 0, PLAYED.length - 1, 0, 1), names: PLAYED.map((p) => p[0]) }, lin("semi", "TUNE", -24, 24, 0, 0.01, "½t"), log("d", "DECAY", 0.02, 6, 6, 0, "s"), lin("vel", "FORCE", 0, 1, 0.8), lin("human", "HUMAN", 0, 1, 0.3), lin("lvl", "LEVEL", 0, 1.5, 0.8), log("tone", "TONE", 200, 16000, 4500, 0, "Hz"), lin("shape", "SHAPE", 0, 1, 0.2)], "OUT:a FORCE:c"),
  def("smp", "jeu", "JEU", "Les mains d’un musicien : allers-retours, cordes étouffées, piano à deux mains", "CLK BAR ON A B C LOW", [{ ...lin("inst", "SOUND", 0, PLAYED.length - 1, 13, 1), names: PLAYED.map((p) => p[0]) }, { ...lin("geste", "GESTE", 0, GESTES.length - 1, 0, 1), names: GESTES }, lin("draw", "DRAW", 0, 99, 0, 1), lin("vel", "FORCE", 0, 1, 0.8), lin("human", "HUMAN", 0, 1, 0.5), lin("lvl", "LEVEL", 0, 1.5, 0.8), log("tone", "TONE", 200, 16000, 4500, 0, "Hz"), lin("ring", "RING", 0, 1, 0.5)], "OUT:a FORCE:c"),
  def("smp", "choeur", "CHŒUR", "De vrais chanteurs, quatre pupitres sur l’accord", "A B C LOW ON", [{ ...lin("mot", "MOT", 0, 5, 0, 1), names: ["Ah", "Oh", "Ou", "Bouche fermée", "Ah oh ou", "Ou ah"] }, lin("n", "VOIX", 1, 3, 2, 1), log("a", "ATTACK", 0.03, 4, 0.35, 0, "s"), lin("vel", "FORCE", 0, 1, 0.6), lin("vib", "VIB", 0, 1, 0.5), lin("lvl", "LEVEL", 0, 1.5, 0.8)], "OUT:a L:a R:a"),
  def("smp", "vocal", "VOCALISE", "Une vraie voix vocalise : une syllabe par coup, à la hauteur demandée", "TRIG V/OCT SING LEN", [{ ...lin("voix", "VOIX", 0, SINGERS.length - 1, 0, 1), names: SINGERS }, { ...lin("mot", "MOT", 0, 5, 5, 1), names: ["Ah", "Ma no", "Ya yo", "Wa", "Ouh", "Libre"] }, lin("glide", "GLIDE", 0, 1, 0.25), lin("vib", "VIB", 0, 1, 0.5), lin("air", "AIR", 0, 1, 0.3), lin("lvl", "LEVEL", 0, 1.5, 0.8), lin("tone", "TONE", 0, 1, 0.7), lin("semi", "TUNE", -24, 24, 0, 1, "½t")], "OUT:a FORCE:c"),
  def("src", "hands", "HANDS", "Claps, claquements de doigts, guiro : chaque coup est différent", "TRIG VEL", [{ ...lin("kind", "SOUND", 0, 2, 0, 1), names: ["Claps", "Doigts", "Guiro"] }, lin("n", "HANDS", 1, 8, 4, 1), lin("semi", "TUNE", -24, 24, 0, 0.01, "½t"), log("d", "DECAY", 0.02, 1, 0.2, 0, "s"), lin("vel", "FORCE", 0, 1, 0.7), lin("human", "HUMAN", 0, 1, 0.5), lin("room", "ROOM", 0, 1, 0.3), lin("lvl", "LEVEL", 0, 1.5, 0.8)], "OUT:a FORCE:c"),
  def("lfo", "lfo", "LFO", "Oscillateur lent", "FM RST", [log("rate", "RATE", 0.01, 60, 1, 0, "Hz"), lin("pw", "PW", 0.03, 0.97, 0.5)], "SIN:c TRI:c SAW:c SQR:g"),
  def("lfo", "quad", "LFO QUAD", "Quatre phases", "FM RST", [log("rate", "RATE", 0.01, 60, 0.5, 0, "Hz")], "0°:c 90°:c 180°:c 270°:c"),
  def("lfo", "slfo", "LFO SYNC", "Calé sur l’horloge", "CLK RST", [lin("n", "TOPS", 1, 64, 4, 1)], "SIN:c TRI:c SAW:c SQR:g"),
  def("lfo", "rnd", "RANDOM", "Hasard lisse ou en marches", "FM", [log("rate", "RATE", 0.01, 60, 1, 0, "Hz")], "LISSE:c PAS:c"),
  def("src", "noise", "NOISE", "Bruit", "", [], "WHT:a PNK:a BRN:a"),
  def("src", "dust", "DUST", "Impulsions au hasard", "CV", [log("dens", "DENS", 0.05, 2000, 4, 0, "Hz")], "OUT:g"),
  def("src", "chaos", "CHAOS", "Attracteur de Lorenz", "CV", [log("rate", "RATE", 0.1, 600, 2)], "X:c Y:c Z:c"),
  def("src", "dc", "DC", "Tension fixe", "", [lin("v", "VOLT", -1, 1, 0.5)], "OUT:c"),
  def("env", "adsr", "ADSR", "Enveloppe à quatre temps", "GATE", [ENVT("a", "A", 0.005), ENVT("d", "D", 0.2), lin("s", "S", 0, 1, 0.5), ENVT("r", "R", 0.3)], "ENV:c INV:c"),
  def("env", "ad", "AD", "Enveloppe percussive", "TRIG", [ENVT("a", "A", 0.001), ENVT("d", "D", 0.25)], "ENV:c EOC:g"),
  def("env", "ar", "AR", "Montée, descente", "GATE", [ENVT("a", "A", 0.05), ENVT("r", "R", 0.4)], "ENV:c"),
  def("env", "ahd", "AHD", "Montée, palier, descente", "TRIG", [ENVT("a", "A", 0.005), ENVT("h", "H", 0.1), ENVT("d", "D", 0.3)], "ENV:c"),
  def("env", "func", "FUNCTION", "Montée et descente, en boucle", "TRIG CV", [log("a", "RISE", 0.0005, 20, 0.1, 0, "s"), log("d", "FALL", 0.0005, 20, 0.4, 0, "s"), { ...lin("loop", "LOOP", 0, 1, 0, 1), names: ["1 fois", "Boucle"] }, lin("cv", "CURVE", 0, 1, 0)], "ENV:c EOC:g"),
  def("env", "slew", "SLEW", "Glissement", "IN", [ENVT("up", "UP", 0.1, 60), ENVT("dn", "DOWN", 0.1, 60)], "OUT:c"),
  def("env", "foll", "FOLLOW", "Suiveur d’enveloppe", "IN", [ENVT("rel", "REL", 0.1, 2)], "ENV:c"),
  def("mix", "vca", "VCA", "Amplificateur commandé", "IN CV", [lin("lvl", "LEVEL", 0, 2, 1)], "OUT:a"),
  def("mix", "vcae", "VCA EXP", "Amplificateur exponentiel", "IN CV", [lin("lvl", "LEVEL", 0, 1, 0)], "OUT:a"),
  def("mix", "tube", "VCA TUBE", "Amplificateur qui sature", "IN CV BIAS", [log("lvl", "DRIVE", 0.1, 20, 1.5), lin("bias", "BIAS", -1, 1, 0.3)], "OUT:a"),
  def("mix", "lpg", "LPG", "Porte passe-bas", "IN CV", [lin("ofs", "OPEN", 0, 1, 0), log("dec", "DECAY", 0.01, 2, 0.15, 0, "s")], "OUT:a"),
  def("mix", "touch", "TOUCH", "Force de jeu : chaque note a la sienne", "IN TRIG", [lin("amt", "VAR", 0, 1, 0.6), lin("tone", "TONE", 0, 1, 0.5), lin("fall", "FALL", 0, 1, 0.3), lin("grain", "GRAIN", 0, 1, 0.3)], "OUT:a FORCE:c"),
  def("mix", "lev", "COMPR", "Compresseur", "IN KEY", [log("thr", "THR", 0.01, 1, 0.3), log("rel", "REL", 0.01, 2, 0.12, 0, "s"), lin("gain", "GAIN", 0, 4, 1.5)], "OUT:a"),
  def("mix", "ride", "RIDE", "Tient l’équilibre : chaque son revient lentement à son volume", "1 2 3 4 5", [...["1", "2", "3", "4", "5"].map((n) => lin(`t${n}`, n, -40, 0, -18, 0, "dB")), lin("max", "MAX", 0, 24, 10, 0, "dB"), log("time", "TIME", 0.2, 30, 5, 0, "s")], "1:a 2:a 3:a 4:a 5:a"),
  def("mix", "mix", "MIX", "Mélangeur", "1 2 3 4", ["1", "2", "3", "4"].map((n) => lin(`l${n}`, n, 0, 1.5, 0.7)), "OUT:a"),
  def("mix", "strum", "ÉGRÈNE", "Mélangeur d’accord : les notes entrent l’une après l’autre", "1 2 3 4 TRIG", [...["1", "2", "3", "4"].map((n) => lin(`l${n}`, n, 0, 1.5, 0.7)), log("t", "GAP", 0.003, 0.3, 0.04, 0, "s"), lin("dir", "DIR", 0, 2, 0, 1), lin("free", "FREE", 0, 3, 0, 1)], "OUT:a"),
  def("mix", "retour", "RETOUR", "Boucle d’effet qui ne s’emballe pas", "IN RET", [lin("l1", "IN", 0, 1.5, 1), lin("l2", "RET", 0, 1.5, 0.6), log("hold", "TAIL", 0.1, 20, 3, 0, "s")], "OUT:a"),
  def("mix", "sum", "SUM", "Addition", "A B C", [], "OUT:c"),
  def("mix", "att", "ATT", "Atténuer ou inverser", "IN", [lin("amt", "AMT", -2, 2, 0.5)], "OUT:c"),
  def("mix", "ofs", "OFFSET", "Décaler", "IN", [lin("v", "VOLT", -2, 2, 0.5)], "OUT:c"),
  def("mix", "inv", "INV", "Inverser", "IN", [], "OUT:c"),
  def("mix", "ring", "RING", "Multiplier deux signaux", "X Y", [], "X·Y:a"),
  def("mix", "xfade", "XFADE", "Fondu de A vers B", "A B CV", [lin("x", "A–B", 0, 1, 0.5)], "OUT:a"),
  def("mix", "pan", "PAN", "Gauche-droite", "IN CV", [lin("x", "PAN", -1, 1, 0)], "L:a R:a"),
  def("flt", "vcf", "VCF", "Filtre résonant", "IN CV V/OCT RES", [log("freq", "FREQ", 20, 18000, 800, 0, "Hz"), lin("res", "RES", 0, 1, 0.3), lin("cv", "CV", -1, 1, 0.5)], "LP:a BP:a HP:a NTC:a"),
  def("flt", "ladder", "LADDER", "Filtre en échelle 24 dB", "IN CV V/OCT RES", [log("freq", "FREQ", 20, 14000, 800, 0, "Hz"), lin("res", "RES", 0, 1, 0.4), lin("cv", "CV", -1, 1, 0.5)], "24:a 18:a 12:a BP:a"),
  def("flt", "acid", "ACID", "Filtre à diodes 18 dB", "IN CV", [log("freq", "FREQ", 40, 8000, 400, 0, "Hz"), lin("res", "RES", 0, 1, 0.7), lin("cv", "CV", -1, 1, 0.5)], "OUT:a"),
  def("flt", "sallen", "SALLEN", "Filtre 12 dB agressif", "IN CV", [log("freq", "FREQ", 20, 10000, 700, 0, "Hz"), lin("res", "RES", 0, 1, 0.5), lin("cv", "CV", -1, 1, 0.5)], "LP:a HP:a"),
  def("flt", "vowel", "VOWEL", "Filtre de voyelles", "IN CV", [lin("v", "A E I O U", 0, 4, 0)], "OUT:a"),
  def("flt", "bands", "EQ 4", "Quatre bandes", "IN", [lin("b1", "180", 0, 2, 1), lin("b2", "900", 0, 2, 1), lin("b3", "4K", 0, 2, 1), lin("b4", "HI", 0, 2, 1)], "OUT:a"),
  def("flt", "equal", "BALANCE", "Égaliseur qui écoute et rééquilibre", "L R", [lin("amt", "AMT", 0, 1, 0.5), log("t", "TIME", 1, 60, 8, 0, "s"), lin("max", "MAX", 0, 12, 6, 0.1, "dB")], "L:a R:a"),
  def("flt", "phaser", "PHASER", "Six déphaseurs", "IN CV", [log("freq", "FREQ", 80, 6000, 700, 0, "Hz"), lin("fb", "FDBK", 0, 1, 0.5)], "OUT:a"),
  def("flt", "pole", "POLE", "Filtre doux 6 dB", "IN CV", [log("freq", "FREQ", 1, 18000, 1000, 0, "Hz")], "LP:a HP:a"),
  def("flt", "comb", "COMB", "Peigne accordé", "IN V/OCT FB DAMP", [lin("freq", "FREQ", -36, 48, 0, 0.01, "½t"), lin("fb", "FDBK", -1, 1, 0.95), lin("damp", "DAMP", 0, 1, 0.3)], "OUT:a"),
  def("flt", "apf", "ALLPASS", "Déphaseur", "IN", [log("t", "TIME", 0.05, 160, 12, 0, "ms"), lin("g", "GAIN", -0.95, 0.95, 0.6)], "OUT:a"),
  def("flt", "dcb", "DC BLOCK", "Enlever la tension fixe", "IN", [], "OUT:a"),
  def("shp", "fold", "FOLD", "Replier l’onde", "IN CV SYM", [lin("amt", "FOLD", 0, 8, 2), lin("sym", "SYM", -1, 1, 0)], "OUT:a"),
  def("shp", "tfold", "FOLD TRI", "Replier en angles vifs", "IN CV SYM", [lin("amt", "FOLD", 0, 12, 3), lin("sym", "SYM", -1, 1, 0)], "OUT:a"),
  def("shp", "wrap", "WRAP", "Reboucler l’onde", "IN CV SYM", [lin("amt", "WRAP", 0, 12, 2)], "OUT:a"),
  def("shp", "cheby", "SHAPER", "Doser les harmoniques 1 à 5", "IN", [0.5, 0.4, 0.3, 0, 0].map((v, i) => lin(`h${i + 1}`, String(i + 1), -1, 1, v)), "OUT:a"),
  def("shp", "curve", "CURVE", "Courber", "IN", [lin("c", "CURVE", -1, 1, 0.5)], "OUT:c"),
  def("shp", "diode", "DIODE", "Saturer d’un seul côté", "IN CV", [log("amt", "DRIVE", 0.2, 40, 3), lin("asy", "ASYM", 0, 1, 0.7)], "OUT:a"),
  def("shp", "sat", "DRIVE", "Saturer en douceur", "IN CV", [log("amt", "DRIVE", 0.5, 40, 3)], "OUT:a"),
  def("shp", "clip", "CLIP", "Couper net", "IN", [log("lvl", "LEVEL", 0.02, 1, 0.5)], "OUT:a"),
  def("shp", "rect", "RECT", "Redresser", "IN", [], "POS:c NEG:c ABS:c"),
  def("shp", "minmax", "MIN MAX", "Le plus petit, le plus grand", "A B", [], "MIN:c MAX:c"),
  def("shp", "diff", "DIFF", "Vitesse de variation", "IN", [log("amt", "GAIN", 0.01, 100, 1)], "OUT:c"),
  def("dig", "sh", "S&H", "Échantillonner et garder", "IN TRIG", [], "OUT:c"),
  def("dig", "th", "T&H", "Suivre puis garder", "IN GATE", [], "OUT:c"),
  def("dig", "asr", "ASR", "Registre à décalage de tensions", "IN CLK", [], "1:c 2:c 3:c 4:c"),
  def("dig", "quant", "QUANT", "Caler sur une gamme", "IN KEY", [{ ...lin("root", "ROOT", 0, 11, 0, 1), names: NOTES }, { ...lin("scale", "SCALE", 0, SCALE_NAMES.length - 1, 2, 1), names: SCALE_NAMES }, { ...lin("abs", "READS", 0, 1, 0, 1), names: ["Degré", "Note"] }], "V/OCT:p TRIG:g"),
  def("dig", "near", "NEAR", "Poser une note sur l’accord", "IN TRIG ON 1 2 3 4", [lin("free", "FREE", 0, 1, 0), lin("soft", "SOFT", 0, 1, 0)], "V/OCT:p"),
  def("dig", "stair", "STEPS", "Découper en marches", "IN", [lin("n", "STEPS", 2, 64, 8, 1)], "OUT:c"),
  def("dig", "rate", "RATE", "Baisser la fréquence d’échantillonnage", "IN CV", [log("hz", "RATE", 20, 48000, 6000, 0, "Hz")], "OUT:a"),
  def("dig", "bits", "BITS", "Réduire le nombre de bits", "IN", [lin("n", "BITS", 1, 12, 4)], "OUT:a"),
  def("dig", "xmod", "BITWISE", "Mêler les bits de deux signaux", "A B", [], "XOR:a AND:a OR:a"),
  def("dig", "adc", "ADC", "Tension vers 4 bits", "IN", [], "1:g 2:g 4:g 8:g"),
  def("dig", "dac", "DAC", "4 bits vers tension", "1 2 4 8", [], "OUT:c"),
  def("dig", "comp", "COMP", "Comparer à un seuil", "IN CV", [lin("thr", "THR", -1, 1, 0), lin("hys", "HYST", 0, 0.5, 0.02)], "HI:g LO:g"),
  def("clk", "clock", "CLOCK", "Horloge", "RST CV", [lin("bpm", "BPM", 20, 300, 110, 1), lin("swing", "SWING", 0, 0.5, 0)], "BAR:g 1/4:g 1/8:g 1/16:g"),
  def("clk", "div", "DIV", "Diviser l’horloge", "CLK RST", [], "/2:g /3:g /4:g /8:g"),
  def("clk", "mult", "MULT", "Multiplier l’horloge", "CLK", [lin("n", "×", 2, 16, 3, 1)], "OUT:g"),
  def("clk", "tie", "LIAISON", "Lie certaines notes à la suivante", "GATE RST", [lin("p", "PROB", 0, 1, 0.3), lin("n", "NOTES", 1, 32, 8, 1), lin("die", "TIRAGE", 0, 99, 1, 1)], "GATE:g"),
  def("clk", "glide", "GLISSÉ", "Glisse vers certaines notes", "V/OCT GATE RST", [lin("p", "PROB", 0, 1, 0.3), lin("n", "NOTES", 1, 32, 8, 1), lin("die", "TIRAGE", 0, 99, 1, 1), log("t", "TIME", 0.01, 1, 0.08, 0, "s")], "V/OCT:p"),
  def("clk", "gate", "GATE", "Durée de porte", "TRIG", [ENVT("len", "LEN", 0.1, 4)], "OUT:g"),
  def("clk", "tdel", "TDELAY", "Retarder un top", "TRIG", [ENVT("t", "TIME", 0.1, 4)], "OUT:g"),
  def("clk", "edge", "EDGE", "Front montant, front descendant", "GATE", [], "UP:g DN:g"),
  def("clk", "note", "NOTE", "Garde la hauteur jusqu’à la frappe, et refrappe si elle change", "A GATE B C", [], "A:p GATE:g B:p C:p"),
  def("clk", "count", "COUNT", "Compteur", "CLK RST", [lin("n", "N", 2, 64, 8, 1)], "CV:c CAR:g"),
  def("seq", "seq", "SEQ 8", "Séquenceur à huit pas", "CLK RST", [...[0, 7, 3, -1, 12, 10, 7, 3].map((v, i) => lin(`s${i + 1}`, String(i + 1), -1, 24, v, 1)), lin("n", "LEN", 1, 8, 8, 1)], "V/OCT:p GATE:g"),
  def("seq", "chord", "CHORD", "Les notes d’un accord de la gamme", "IN KEY", [{ ...lin("root", "ROOT", 0, 11, 0, 1), names: NOTES }, { ...lin("scale", "SCALE", 0, SCALE_NAMES.length - 1, 2, 1), names: SCALE_NAMES }, { ...lin("type", "TYPE", 0, 8, 1, 1), names: ["Quinte", "Triade", "Sus2", "Sus4", "7e", "9e", "Quartes", "11e", "13e"] }, lin("low", "LOW", -24, 12, -5, 1, "½t")], "BASS:p A:p B:p C:p"),
  def("seq", "form", "SECTION", "Quelles voies jouent, étape par étape", "CLK RST TICK BAR", [...[10, 11, 15, 15, 6, 7, 15, 13].map((v, i) => ({ ...lin(`s${i + 1}`, String(i + 1), 0, 15, v, 1), names: VOICES })), lin("n", "LEN", 1, 8, 8, 1), lin("var", "VAR", 0, 1, 0), lin("die", "TIRAGE", 0, 99, 1, 1), lin("odd", "SURPRISE", 0, 1, 0)], "1:g 2:g 3:g 4:g KEY:p TEMPO:c"),
  def("seq", "euclid", "EUCLID", "Rythme réparti", "CLK RST", [lin("n", "LEN", 1, 32, 16, 1), lin("hits", "HITS", 0, 32, 5, 1), lin("rot", "ROT", 0, 31, 0, 1)], "GATE:g"),
  def("seq", "turing", "TURING", "Boucle qui se transforme", "CLK", [lin("p", "CHANCE", 0, 1, 0.1), lin("n", "LEN", 2, 16, 8, 1)], "CV:c GATE:g"),
  def("seq", "story", "RÉCIT", "Une montée, un sommet, une vraie fin : il mène tout le morceau", "CLK BAR", [{ ...lin("kind", "KIND", 0, 3, 1, 1), names: ["Électro", "Chanson", "Groove", "Calme"] }, lin("n", "SECTIONS", 2, 24, 6, 1), lin("bars", "BARS", 1, 32, 8, 1), lin("peak", "SOMMET", 1, 23, 4, 1), { ...lin("end", "FIN", 0, 1, 1, 1), names: ["Boucle", "Fin"] }], "OUT:a RISE:c PEAK:g LAST:g"),
  def("seq", "score", "CHEF", "Écrit la musique de toutes les voix : chant, réponse, accords et basse partagent la même phrase", "CLK BAR A B C LOW KEY KICK", [{ ...lin("style", "STYLE", 0, 4, 1, 1), names: ["Ballade", "Chanson", "Latin", "Groove", "Calme"] }, { ...lin("root", "ROOT", 0, 11, 0, 1), names: NOTES }, { ...lin("scale", "SCALE", 0, SCALE_NAMES.length - 1, 2, 1), names: SCALE_NAMES }, lin("tune", "TIRAGE", 0, 999, 1, 1), lin("mid", "HAUTEUR", -12, 24, 7, 1, "½t"), lin("span", "AMBITUS", 5, 19, 11, 1, "½t"), lin("intro", "INTRO", 0, 32, 0, 1)], "LEAD:g V/OCT:p REPLY:g V/OCT2:p COMP:g BASS:g V/OCT3:p ARC:c"),
  def("seq", "canto", "PHRASE", "Le phrasé d’une voix : quand elle entre, sur quels temps, sur quelle note de l’accord", "CLK BAR A B C LINE V/OCT", [{ ...lin("style", "STYLE", 0, 3, 1, 1), names: ["Ballade", "Chanson", "Latin", "Rap"] }, lin("wait", "WAIT", 0, 16, 4, 1), lin("turn", "TURN", 1, 8, 4, 1), lin("vary", "VARY", 0, 1, 0.5), lin("slow", "LENTEUR", 0, 1, 0, 0, "s")], "TRIG:g SING:g V/OCT:p V/OCT2:p LEN:c"),
  def("seq", "sseq", "SWITCH 4", "Passer d’une entrée à l’autre", "CLK RST 1 2 3 4", [lin("n", "LEN", 1, 4, 4, 1)], "OUT:c"),
  def("seq", "oct", "OCTAVE", "Transposer", "IN", [lin("oct", "OCT", -4, 4, 0, 1), lin("semi", "½T", -12, 12, 0, 1)], "OUT:p"),
  def("log", "logic", "LOGIC", "Et, ou, ou exclusif", "A B", [], "AND:g OR:g XOR:g"),
  def("log", "not", "NOT", "Contraire", "IN", [], "OUT:g"),
  def("log", "flip", "FLIP", "Bascule", "D CLK RST", [], "Q:g NQ:g"),
  def("log", "latch", "LATCH", "Marche, arrêt", "SET RST", [], "Q:g NQ:g"),
  def("log", "shift", "SHIFT", "Registre à décalage de bits", "D CLK", [], "1:g 2:g 3:g 4:g"),
  def("log", "sel", "SELECT 4", "Une entrée sur quatre, selon la tension", "CV 1 2 3 4", [lin("n", "COUNT", 2, 4, 4, 1), lin("at", "POS", 0, 3, 0, 1)], "OUT:c"),
  def("log", "pick", "PICK 4", "Une entrée au hasard à chaque top", "TRIG 1 2 3 4", [lin("n", "COUNT", 2, 4, 4, 1), lin("p", "CHANCE", 0, 1, 1)], "OUT:c CV:c"),
  def("log", "mtx", "MATRIX", "Rebranche quatre signaux dans un autre ordre", "CV 1 2 3 4", [lin("at", "PATTERN", 0, 23, 0, 1)], "O1:c O2:c O3:c O4:c"),
  def("log", "zone", "ZONES", "Une porte par niveau de tension", "IN", [lin("lo", "LOW", -1, 1, -1), lin("hi", "HIGH", -1, 1, 1)], "Z1:g Z2:g Z3:g Z4:g"),
  def("log", "bern", "CHANCE", "Pile ou face", "GATE CV", [lin("p", "PROB", 0, 1, 0.5)], "A:g B:g"),
  def("log", "sw", "SWITCH", "Choisir A ou B", "A B SEL", [], "OUT:c"),
  def("log", "route", "ROUTE", "Envoyer vers A ou B", "IN SEL", [], "A:c B:c"),
  def("fx", "delay", "DELAY", "Retard", "IN CV", [log("t", "TIME", 0.0005, 2.7, 0.35, 0, "s"), lin("fb", "FDBK", 0, 1.1, 0.4), lin("mix", "MIX", 0, 1, 0.35), { ...lin("bpm", "FOR BPM", 0, 400, 0, 0.1), hide: true }], "WET:a MIX:a"),
  def("fx", "jet", "JET", "Un seul coup part dans l’écho, à un endroit qui change", "IN TRIG BAR", [log("t", "TIME", 0.02, 2.7, 0.35, 0, "s"), lin("fb", "FDBK", 0, 0.9, 0.55), lin("lvl", "ECHO", 0, 1.5, 0.7), lin("n", "BARS", 1, 16, 4, 1), log("tone", "TONE", 300, 9000, 2400, 0, "Hz"), lin("tint", "TINT", 0, 1, 0), lin("dry", "DRY BP", 0, 1, 0), { ...lin("bpm", "FOR BPM", 0, 400, 0, 0.1), hide: true }], "OUT:a SEND:c"),
  def("fx", "ping", "PING PONG", "Retard gauche-droite", "IN", [log("t", "TIME", 0.01, 2.7, 0.3, 0, "s"), lin("fb", "FDBK", 0, 0.98, 0.5), lin("mix", "MIX", 0, 1, 0.4), { ...lin("bpm", "FOR BPM", 0, 400, 0, 0.1), hide: true }], "L:a R:a"),
  def("fx", "taps", "4 TAPS", "Retard à quatre têtes", "IN", [log("t", "TIME", 0.004, 2.7, 0.6, 0, "s")], "1:a 2:a 3:a 4:a"),
  def("fx", "flang", "FLANGER", "Peigne qui balaie", "IN", [log("rate", "RATE", 0.02, 10, 0.2, 0, "Hz"), lin("depth", "DEPTH", 0, 1, 0.6), lin("fb", "FDBK", -1, 1, 0.6)], "OUT:a"),
  def("fx", "grano", "GRAINS LIVE", "Le son qui entre, relu en grains", "L R POS V/OCT DENS GEL TRIG", [lin("pos", "POS", 0, 1, 0.1), log("size", "SIZE", 0.01, 1.5, 0.15, 0, "s"), log("dens", "DENS", 0.5, 100, 14, 0, "Hz"), lin("shape", "SHAPE", 0, 1, 0.5), lin("spray", "SPRAY", 0, 1, 0.1), lin("semi", "½T", -24, 24, 0, 1), lin("jump", "JUMP", 0, 1, 0), lin("back", "REVERSE", 0, 1, 0), lin("fb", "FDBK", 0, 1, 0.2), lin("mix", "MIX", 0, 1, 0.5), lin("wide", "WIDTH", 0, 1, 0.7)], "L:a R:a"),
  def("fx", "platin", "PLATINE", "Scratche le son qui entre", "IN MOVE MAIN CUT TICK", [log("wide", "WIDTH", 0.02, 2, 0.4, 0, "s"), log("heft", "WEIGHT", 0.002, 0.4, 0.012, 0, "s"), { ...lin("hand", "HAND", 0, 1, 0, 1), names: ["MOVE", "Libre"] }], "OUT:a"),
  def("fx", "freeze", "FREEZE", "Figer un instant de son", "IN HOLD", [log("t", "SIZE", 0.005, 2, 0.12, 0, "s")], "OUT:a"),
  def("fx", "verb", "REVERB", "Réverbération", "IN", [lin("size", "SIZE", 0, 1, 0.6), lin("damp", "DAMP", 0, 1, 0.4), lin("mix", "MIX", 0, 1, 0.35)], "L:a R:a"),
  def("fx", "chorus", "CHORUS", "Chœur stéréo", "IN", [log("rate", "RATE", 0.05, 10, 0.6, 0, "Hz"), lin("depth", "DEPTH", 0, 1, 0.5)], "L:a R:a"),
  def("fx", "pitch", "PITCH", "Transposer un son", "IN V/OCT", [lin("semi", "½T", -24, 24, 12, 1), log("win", "GRAIN", 10, 200, 60, 0, "ms")], "OUT:a"),
  def("fx", "fshift", "F SHIFT", "Décaler les fréquences", "IN CV", [lin("hz", "SHIFT", -500, 500, 40, 0.1, "Hz")], "UP:a DN:a"),
  def("io", "ain", "AUDIO IN", "Micro, carte son ou machine en USB", "", [lin("gain", "GAIN", 0, 4, 1), { ...lin("pair", "INPUTS", 0, 7, 0, 1), names: PAIRS }], "L:a R:a"),
  def("io", "nin", "NOTE IN", "Notes d’un clavier ou d’un séquenceur", "", [CH_IN, lin("v", "VOICE", 1, 8, 1, 1), lin("of", "OF", 1, 8, 1, 1)], "V/OCT:p GATE:g VEL:c TRIG:g"),
  def("io", "cin", "CC IN", "Un contrôle MIDI", "", [CH_IN, lin("cc", "CC", 0, 127, 1, 1)], "OUT:c"),
  def("io", "bin", "BEND IN", "Molette de hauteur, pression, modulation", "", [CH_IN], "BEND:c PRESS:c MOD:c"),
  def("io", "kin", "CLOCK IN", "Horloge d’une autre machine", "", [], "1/4:g 1/16:g RUN:g RST:g"),
  def("io", "nout", "NOTE OUT", "Jouer une machine", "V/OCT GATE VEL", [hidden("dev", 0, 99, 0), CH, lin("note", "NOTE", 0, 127, 60, 1), lin("vel", "VEL", 0, 1, 0.8)], ""),
  def("io", "cout", "CC OUT", "Régler une machine", "CV", [hidden("dev", 0, 99, 0), hidden("sec", 0, 99, 0), hidden("msb", -1, 127, -1), CH, lin("cc", "CC", 0, 127, 74, 1), lin("min", "MIN", 0, 127, 0, 1), lin("max", "MAX", 0, 127, 127, 1), { ...lin("bi", "CV", 0, 1, 0, 1), names: ["0 à 1", "±1"] }], ""),
  def("io", "bout", "BEND OUT", "Molette de hauteur et pression", "BEND PRESS", [CH], ""),
  def("io", "pout", "PATT OUT", "Changer de pattern", "TRIG CV", [CH, { ...lin("pgm", "PATT", 0, 127, 0, 1), names: PATTERNS }], ""),
  def("io", "kout", "CLOCK OUT", "Donner le tempo à une machine", "CLK RST", [{ ...lin("div", "CLK", 0, 2, 2, 1), names: ["1/4", "1/8", "1/16"] }], ""),
  def("fx", "out", "OUT", "Sortie", "L R", [lin("lvl", "LEVEL", 0, 1.5, 0.7)], ""),
  img("isrc", "ibars", "BARS", "Rayures (oscillateur d’image)", "", "FREQ PHASE", [log("freq", "FREQ", 0.5, 80, 6), SPEED(0.2), lin("sharp", "SHARP", 0, 1, 0)]),
  img("isrc", "ishape", "SHAPE", "Polygone ou disque", "", "SIZE ROT", [lin("n", "SIDES", 3, 12, 12, 1), lin("size", "SIZE", 0, 1, 0.4), lin("soft", "SOFT", 0, 1, 0.1)]),
  img("inat", "icloud", "CLOUD", "Nuages", "", "SCALE MOVE", [log("scale", "SCALE", 0.5, 30, 3), SPEED(0.3)]),
  img("inat", "icells", "CELLS", "Cellules", "", "SCALE MOVE", [log("scale", "SCALE", 0.5, 30, 5), SPEED(0.4)]),
  img("isrc", "iramp", "RAMP", "Dégradé", "", "SHIFT", [lin("a", "ANGLE", -180, 180, 0, 1, "°")]),
  img("isrc", "iwave", "WAVE", "Dessine le signal reçu", "", "IN", [log("gain", "GAIN", 0.1, 8, 1), lin("fat", "THICK", 0, 1, 0.05)]),
  img("isrc", "iword", "WORDS", "Un mot, choisi par la tension", "", "WORD SIZE", [{ ...lin("at", "WORD", 0, WORDS.length - 1, 0, 1), names: WORDS }, { ...lin("face", "FACE", 0, FACES.length - 1, 0, 1), names: FACES }, lin("size", "SIZE", 0.1, 1, 0.5), lin("halo", "HALO", 0, 1, 0.3)]),
  {
    ...img("isrc", "iparo", "LYRICS", "Le texte dit par une voix, mot après mot ; POS vient du module ROBOT", "", "POS SIZE", [{ ...lin("lang", "LANG", 0, 1, 0, 1), names: ["Français", "English"] }, { ...lin("face", "FACE", 0, FACES.length - 1, 0, 1), names: FACES }, lin("size", "SIZE", 0.1, 1, 0.5), lin("halo", "HALO", 0, 1, 0.3)]),
    text: "Bonjour, je suis Oleg Tintamarre",
  },
  img("isrc", "isign", "SIGNS", "Un symbole ancien ou de lutte, choisi par la tension", "", "SIGN SIZE", [{ ...lin("at", "SIGN", 0, SIGNS.length - 1, 0, 1), names: SIGNS.map((x) => x[0]) }, lin("n", "TILE", 1, 6, 1, 1), lin("size", "SIZE", 0.1, 1, 0.5), lin("halo", "HALO", 0, 1, 0.3)]),
  img("isrc", "iactu", "ART", "Un tableau du domaine public, choisi par la tension (Wikimedia Commons)", "", "PHOTO ZOOM", [lin("at", "WORK", 1, ART_COUNT, 1, 1), log("zoom", "ZOOM", 1, 8, 1.2, 0, "×"), SPEED(0.3), lin("sharp", "SHARP", 0, 1, 0.2)]),
  img("isrc", "icolor", "COLOR", "Couleur unie", "", "HUE VAL", [lin("h", "HUE", 0, 1, 0.05), lin("s", "SAT", 0, 1, 0.8), lin("v", "VAL", 0, 1, 1)]),
  img("igeo", "irot", "ROTATE", "Tourner", "IMG", "CV", [lin("a", "ANGLE", -180, 180, 0, 1, "°"), SPEED(0)]),
  img("igeo", "izoom", "ZOOM", "Agrandir", "IMG", "CV", [log("z", "ZOOM", 0.1, 10, 1)]),
  img("igeo", "imove", "MOVE", "Déplacer", "IMG", "X Y", [lin("x", "X", -1, 1, 0), lin("y", "Y", -1, 1, 0)]),
  img("igeo", "itile", "TILE", "Répéter", "IMG", "CV", [lin("x", "X", 1, 12, 3, 1), lin("y", "Y", 1, 12, 3, 1), lin("n", "SCALE", 0.2, 2, 1)]),
  img("igeo", "ikalei", "KALEIDO", "Miroirs en étoile", "IMG", "ROT", [lin("n", "SIDES", 2, 24, 6, 1), lin("a", "ANGLE", -180, 180, 0, 1, "°")]),
  img("igeo", "iwarp", "WARP", "Déformer par une autre image", "IMG BY", "CV", [lin("amt", "AMT", -1, 1, 0.2)]),
  img("igeo", "ipolar", "POLAR", "Enrouler en cercle", "IMG", "ROT", []),
  img("itex", "ipixel", "PIXEL", "Gros pixels", "IMG", "CV", [log("n", "ROWS", 2, 300, 32)]),
  img("igeo", "iblur", "BLUR", "Flou", "IMG", "CV", [lin("amt", "BLUR", 0, 1, 0.2)]),
  img("icol", "itint", "TINT", "Colorer les gris", "IMG", "HUE", [lin("h", "HUE", 0, 1, 0), lin("w", "SPREAD", 0, 2, 0.5)]),
  img("icol", "ihue", "HUE", "Tourner les couleurs", "IMG", "CV", [lin("h", "HUE", -0.5, 0.5, 0.1)]),
  img("icol", "ilevel", "VCA IMG", "Amplificateur d’image", "IMG", "CV", [lin("lvl", "LEVEL", 0, 4, 1)]),
  img("icol", "ilift", "LIFT", "Éclaircir, assombrir", "IMG", "CV", [lin("v", "LIFT", -1, 1, 0.1)]),
  img("icol", "icontr", "CONTRAST", "Contraste", "IMG", "CV", [lin("c", "CONTR", -1, 1, 0.25)]),
  img("icol", "ithres", "THRESH", "Comparateur d’image", "IMG", "CV", [lin("t", "THR", 0, 1, 0.5), lin("soft", "SOFT", 0, 1, 0.05)]),
  img("icol", "ipost", "POSTER", "Réduire les teintes", "IMG", "", [lin("n", "STEPS", 2, 16, 4, 1)]),
  img("icol", "iinver", "NEGATIVE", "Négatif", "IMG", "", []),
  img("itex", "iedge", "EDGE", "Contours", "IMG", "", [log("g", "GAIN", 0.2, 20, 3)]),
  img("imix", "iadd", "ADD", "Additionner deux images", "A B", "", []),
  img("imix", "imul", "MULTIPLY", "Multiplier deux images", "A B", "", []),
  img("imix", "idiff", "DIFF IMG", "Différence de deux images", "A B", "", []),
  img("imix", "imax", "MAX IMG", "Garder le plus clair", "A B", "", []),
  img("imix", "ifade", "FADE", "Fondu de A vers B", "A B", "CV", [lin("x", "A–B", 0, 1, 0.5)]),
  img("imix", "ikey", "KEY", "B à travers un pochoir", "A B KEY", "", []),
  img("imem", "iecho", "ECHO", "Traînée qui dérive", "IMG", "CV", [lin("fb", "FDBK", 0, 1, 0.92), log("z", "ZOOM", 0.8, 1.25, 1.02), lin("r", "ROT", -20, 20, 1)]),
  img("iout", "luma", "EYE", "Lumière de l’image vers tensions", "IMG", "", [], [["or", "R"], ["og", "G"], ["ob", "B"], ["olum", "LUM"]].map(([id, label]) => ({ id, label, kind: "cv" as const }))),
  img("iout", "screen", "SCREEN", "Écran et sa palette (0 : couleurs d’origine)", "IMG BACK", "HUE", [{ ...lin("mode", "PALETTE", 0, PALETTE_NAMES.length - 1, 2, 1), names: PALETTE_NAMES }, lin("hue", "HUE", 0, 1, 0.68), lin("vivid", "VIVID", 0, 1, 0.45), lin("keep", "KEEP", 0, 1, 0.15)], []),
  lib("isrc", "itruch", "TRUCHET", "Truchet", "", true, "SCALE,1,24,6|THICK,0.02,0.9,0.25|STRAIT,0,1,0|SPIN,0,3,0.3"),
  lib("isrc", "ihexa", "HEXA", "Hexagones", "", true, "SCALE,1,30,7|SPEED,0,4,0.6|GAP,0,1,0.1|COLOR,0,1,0"),
  lib("isrc", "ispir", "SPIRAL", "Spirale", "", true, "ARMS,0,24,3,1|TWIST,-6,6,1.5|SPEED,-4,4,0.5|SHARP,0,1,0"),
  lib("isrc", "ipts", "DOTS", "Points", "", true, "COUNT,2,60,16,1|SPEED,-4,4,1|WAVE,0,4,1|SQUARE,0,1,0"),
  lib("isrc", "irayo", "RAYS", "Rayons", "", true, "RAYS,2,60,16,1|SPEED,-4,4,0.5|LIGHT,0,1,0|CENTER,0,1,0"),
  lib("isrc", "ifleu", "FLOWER", "Fleur", "", true, "PETALS,2,24,8,1|CORE,0,1,0.4|SPIN,-2,2,0.2|COLOR,0,1,0"),
  lib("isrc", "iopar", "OP ART", "Op art", "", true, "CELLS,1,40,10|BUMP,-2,2,0.8|SPEED,0,4,0.8|TWIST,-2,2,0"),
  lib("isrc", "ionde", "RIPPLES", "Interférences", "", true, "FREQ,1,30,6|SRC,1,9,3,1|GAP,0,1,0.35|SPEED,-3,3,0.6"),
  lib("isrc", "iquas", "QUASI", "Quasi-cristal", "", true, "SYM,2,11,5,1|FINE,0.5,20,7|SPEED,-3,3,0.4|LINES,0,1,0"),
  lib("isrc", "iliss", "LISSAJOUS", "Lissajous", "", true, "FREQ X,1,12,3,1|FREQ Y,1,12,4,1|SPEED,-2,2,0.3|GLOW,0.05,2,0.4"),
  lib("isrc", "iglyp", "GLYPHS", "Glyphes", "", true, "SIZE,4,60,22,1|FALL,-4,4,1|CHANGE,0,4,0.5|GREEN,0,1,1"),
  lib("isrc", "iplas", "PLASMA", "Plasma", "", true, "SCALE,0.2,8,1.5|SPEED,0,4,0.8|CYCLES,0.2,6,1.2|COLOR,0,1,1"),
  lib("inat", "icell", "MOSAIC", "Cellules", "", true, "SCALE,1,20,4|SPEED,0,3,0.5|GLASS,0,1,0|COLOR,0,1,0"),
  lib("inat", "ijoy", "RIDGES", "Crêtes", "", true, "LINES,3,26,22,1|HEIGHT,0,1,0.35|SPEED,0,3,0.4|THICK,0,1,0.3"),
  lib("inat", "isoie", "SILK", "Soie", "", true, "SCALE,0.5,10,2.2|SPEED,0,1,0.08|FOLD,0,2,1|COLOR,0,1,1"),
  lib("inat", "icaus", "CAUSTICS", "Caustiques", "", true, "SCALE,0.2,6,1.3|SPEED,0,3,0.6|FINE,0.3,3,1|WATER,0,1,1"),
  lib("inat", "ifeu", "FIRE", "Feu", "", true, "SCALE,0.3,6,1.6|SPEED,0,3,0.8|HEIGHT,0.2,2,0.8|HUE,-180,180,0,1,°"),
  lib("inat", "iecla", "BOLTS", "Éclairs", "", true, "COUNT,1,6,3,1|JITTER,0,3,1|SPEED,0,4,0.6|COLOR,0,1,1"),
  lib("inat", "igout", "BLOBS", "Gouttes", "", true, "COUNT,1,10,7,1|SIZE,0.02,0.4,0.14|SPEED,0,4,0.8|RINGS,0,1,0"),
  lib("inat", "imont", "HILLS", "Montagnes", "", true, "SCALE,0.3,6,1.4|SPEED,-1,1,0.08|HEIGHT,0,1,0.35|SUNSET,0,1,1"),
  lib("inat", "ietoi", "STARS", "Étoiles", "", true, "DENS,0.5,8,3|SPEED,-3,3,0.5|GLOW,0.1,2,0.5|COLOR,0,1,0.6"),
  lib("inat", "inebu", "NEBULA", "Nébuleuse", "", true, "ZOOM,0.2,6,1|SHAPE,0.2,1.4,0.75|SPEED,0,3,0.4|COLOR,0,1,0.8"),
  lib("i3d", "ifrac", "FRACTAL", "Fractale", "", true, "SHAPE,0,1,0.3|ZOOM,0.3,12,1|SPEED,0,2,0.2|COLOR,0,1,0.5"),
  lib("i3d", "itor", "TORUS", "Tore 3D", "", true, "ZOOM,0.5,4,1.6|SPEED,-3,3,0.6|TWIST,0,2,0.5|COLOR,0,1,0.6"),
  lib("i3d", "icube", "CUBES", "Cubes 3D", "", true, "LENS,0.2,3,0.8|SPEED,-3,3,0.6|TWIST,0,1,0.2|COLOR,0,1,0.6"),
  lib("i3d", "igyr", "GYROID", "Gyroïde 3D", "", true, "LENS,0.2,3,0.7|SPEED,-3,3,0.5|FINE,0,1,0.2|COLOR,0,1,0.7"),
  lib("i3d", "itempl", "TEMPLE", "Temple 3D", "", true, "LENS,0.2,3,0.8|SPEED,-3,3,0.3|HOLLOW,0,1,0|COLOR,0,1,0.4"),
  lib("igeo", "itunl", "TUNNEL", "Tunnel", "IMG", true, "TURNS,1,16,4,1|DEPTH,0.1,4,1|SPIN,-2,2,0.2|SPEED,-4,4,0.6"),
  lib("igeo", "idros", "DROSTE", "Zoom infini", "IMG", true, "STEP,0.3,3,1|SPEED,-3,3,0.5|SPIRAL,-3,3,1,1|TURN,-3,3,0"),
  lib("igeo", "itour", "TWIRL", "Tourbillon", "IMG", true, "AMT,-8,8,2.5|TIGHT,0.1,4,0.8|SWING,0,2,0"),
  lib("igeo", "ilent", "LENS", "Loupe", "IMG", true, "AMT,-3,1,0.6|SIZE,0.1,1.5,0.5|ROAM,0,3,0.5"),
  lib("igeo", "ivagu", "WAVES", "Vagues", "IMG", true, "FREQ,0.5,20,4|AMT,0,0.5,0.06|SPEED,-3,3,0.6|BOTH,0,1,1"),
  lib("igeo", "irond", "POND", "Ronds dans l’eau", "IMG", true, "FREQ,1,20,6|AMT,0,0.4,0.05|SPEED,-3,3,0.8|DAMP,0,3,0.5"),
  lib("igeo", "imiro", "MIRROR", "Miroir", "IMG", true, "ANGLE,-180,180,0,1,°|QUAD,0,1,1,1|SPIN,-1,1,0|GAP,-1,1,0.1"),
  lib("igeo", "iruch", "HIVE", "Nid d’abeille", "IMG", true, "CELLS,1,60,8|REPEAT,0,1,0,1|ZOOM,0.1,3,1|SPIN,-2,2,0.2"),
  lib("igeo", "iinve", "INVERT", "Inversion", "IMG", true, "RADIUS,0.05,1,0.4|SPIN,-2,2,0.1|SCROLL,-2,2,0.2"),
  lib("igeo", "iecl", "SHARDS", "Éclats", "IMG", true, "PIECES,1,20,5|GAP,-1,1,0.2|SPIN,0,1,0.2|LIFE,0,2,0.3"),
  lib("igeo", "iglit", "GLITCH", "Glitch", "IMG", true, "BANDS,1,40,10,1|AMT,0,2,0.4|SPEED,0,4,1|BLOCKS,0,1,0.3"),
  lib("igeo", "iplis", "ORIGAMI", "Pliage", "IMG", true, "FOLDS,1,8,5,1|GAP,0,1.5,0.5|ANGLE,-180,180,35,1,°|SPIN,-2,2,0.15"),
  lib("igeo", "isol", "FLOOR", "Sol en fuite", "IMG", true, "SCALE,0.2,6,1|HORIZ,-0.5,0.5,0|SPEED,-4,4,0.6"),
  lib("igeo", "iglob", "GLOBE", "Planète", "IMG", true, "RADIUS,0.1,0.8,0.4|SPIN,-3,3,0.4|REPEAT,0.5,6,1.5|AROUND,0,1,1"),
  lib("igeo", "idriv", "BILLOW", "Courants", "IMG", true, "FREQ,0.3,8,1.6|AMT,0,1,0.3|SPEED,0,2,0.2"),
  lib("igeo", "itran", "STRIPS", "Bandes qui glissent", "IMG", true, "STRIPS,1,40,9,1|ANGLE,-180,180,20,1,°|AMT,0,1,0.2|SPEED,-3,3,0.5"),
  lib("igeo", "icadr", "CUTOUTS", "Découpes de tailles mêlées", "IMG", true, "CELLS,1,12,3|ZOOM,0,1,0.6|SHIFT,0,1,0.3|SPEED,0,3,0.4"),
  lib("igeo", "itord", "SWIRL", "Déformation", "IMG BY", false, "AMT,-2,2,0.5|ANGLE,0,180,0,1,°|WHIRL,0,1,0.5"),
  lib("igeo", "ivril", "TWIST BY", "Torsion par", "IMG BY", false, "SPIN,-2,2,0.4|ZOOM,-2,2,0.5|SLIDE,-1,1,0"),
  lib("igeo", "irefr", "REFRACT", "Réfraction", "IMG BY", false, "AMT,-4,4,0.5|SHIFT,-1,1,0.2"),
  lib("icol", "ipal", "PALETTE", "Palette", "IMG", true, "HUE,0,1,0.1|CYCLES,0.1,4,0.8|SPEED,-1,1,0.03|GAP,0,1,0.35"),
  lib("icol", "idegr", "GRADIENT", "Dégradé", "IMG", true, "COLORS,1,10,3,1|CYCLES,0.2,8,1|SPEED,-2,2,0|FLAT,0,1,0"),
  lib("icol", "isola", "SOLAR", "Solarisation", "IMG", false, "AMT,0.5,6,1.5|SHIFT,0,2,0.3"),
  lib("icol", "iarc", "RAINBOW", "Arc-en-ciel", "IMG", true, "HUE,-180,180,0,1,°|SPEED,-3,3,0.3|SAT,0,2,1.2|BY LUM,-2,2,0.3"),
  lib("itex", "itram", "HALFTONE", "Trame", "IMG", false, "DOTS,8,160,50,1|ANGLE,0,90,30,1,°|COLOR,0,1,1|INVERT,0,1,0,1"),
  lib("itex", "iasci", "ASCII", "Caractères", "IMG", false, "COLS,8,120,44,1|CONTR,0.2,3,1.2|COLOR,0,1,1"),
  lib("itex", "iled", "BEADS", "Perles", "IMG", false, "COUNT,6,120,36,1|ROUND,0,1,1|RELIEF,0,1,0.6"),
  lib("itex", "ihach", "HATCH", "Hachures", "IMG", false, "FINE,10,160,60,1|LIGHT,0.2,3,1.2|HAND,0,3,1|COLOR,0,1,0"),
  lib("itex", "itv", "TV", "Écran TV", "IMG", false, "LINES,10,160,70,1|SCAN,0,1,0.7|GRID,0,1,0.6|FLICK,0,1,0.3"),
  lib("itex", "idith", "DITHER", "Tramage 8 bits", "IMG", false, "FINE,8,120,45,1|LEVELS,1,6,1,1|COLOR,0,1,1"),
  lib("itex", "igrai", "FILM", "Vieux film", "IMG", false, "GRAIN,0,1,0.25|FINE,2,40,20,1|SCRAT,0,1,0.5|VIGN,0,1,0.5"),
  lib("itex", "ireli", "RELIEF", "Relief", "IMG", true, "AMT,-4,4,1.2|LIGHT,-180,180,50,1,°|COLOR,0,1,1|SPIN,-3,3,0.3"),
  lib("itex", "ichro", "RGB SPLIT", "Franges RVB", "IMG", false, "GAP,0,3,0.4|ANGLE,0,180,0,1,°|RADIAL,0,1,1|SHAKE,0,1,0"),
  lib("imix", "iecra", "SCREEN MIX", "Écran", "A B", false, "MIX,0,2,1"),
  lib("imix", "ixor", "XOR IMG", "Binaire", "A B", false, "BITS,1,7,4,1|MIX,0,1,1"),
  lib("imix", "irepl", "FOLD IMG", "Repli", "A B", true, "FOLDS,0.5,12,3|MIX,0,2,1|SPEED,-2,2,0.2"),
  lib("imix", "itein", "COLORIZE", "Colorier par", "A B", false, "MIX,0,1,1"),
  lib("imix", "ivole", "BLINDS", "Volets", "A B", true, "COUNT,0.2,20,3|ANGLE,0,180,45,1,°|SPEED,-3,3,0.4|SOFT,0,1,0"),
  lib("imix", "iiris", "IRIS", "Iris", "A B", true, "SIDES,2,10,10,1|SIZE,0,1,0.25|SPIN,-2,2,0.2|SOFT,0,1,0.1"),
  lib("imem", "ifume", "SMOKE", "Fumée", "IMG", false, "FDBK,0,1,0.985|CURL,0.2,6,1.2|AMT,0,4,1|RISE,-3,3,0.8"),
  lib("imem", "ifond", "MELT", "Coulure", "IMG", false, "FDBK,0,1,0.95|SPEED,0,4,1|DRIPS,0.1,8,2|ANGLE,-180,180,0,1,°"),
  lib("imem", "ireac", "ORGANIC", "Organique", "IMG", false, "SIZE,0.3,5,1|LIFE,0,3,1|SEED,0.005,0.5,0.06|COLOR,0,1,0.6"),
  lib("imem", "imire", "INFINITE", "Miroir infini", "IMG", true, "FDBK,0,1,0.9|SIDES,1,12,3,1|ZOOM,0.5,2,1.1|SPIN,-3,3,0.3"),
  img("ipar", "igrain", "GRAINS", "L’image en grains : elle ondule, se souffle, se reforme", "IMG", "BLOW", [lin("size", "SIZE", 0, 1, 0.4), lin("drift", "DRIFT", 0, 1, 0.3), lin("back", "BACK", 0, 1, 0.4), SPEED(0.5)]),
  img("ipar", "iflux", "FLOW", "Grains qui coulent le long des formes", "IMG", "PUSH", [lin("size", "SIZE", 0, 1, 0.35), log("life", "LIFE", 0.3, 20, 4, 0, "s"), lin("edge", "EDGE", 0, 1, 0.5), lin("flow", "FLOW", 0, 2, 0.5)]),
  img("ipar", "inuee", "SWARM", "Une nuée qui prend des formes de l’espace : Lorenz, Aizawa, Thomas, Halvorsen, sphère, tore, nœud, hélice, Möbius, galaxie, cube, vague", "IMG", "STIR FORM TURN", [lin("form", "FORM", 0, 11, 0, 1), lin("size", "SIZE", 0, 1, 0.4), lin("stir", "STIR", 0, 1, 0.2), SPEED(0.3)]),
  img("ipar", "igerb", "SPARKS", "Une gerbe à chaque frappe, teintée par l’image", "IMG", "HIT X Y", [lin("size", "SIZE", 0, 1, 0.35), lin("force", "FORCE", 0, 1, 0.5), lin("fall", "FALL", -1, 1, 0.3), log("life", "LIFE", 0.2, 8, 1.5, 0, "s")]),
  img("ipar", "irel3", "RELIEF 3D", "L’image en relief de points, à plat ou en boule", "IMG", "HEIGHT TURN", [lin("size", "SIZE", 0, 1, 0.4), lin("height", "HEIGHT", 0, 1, 0.5), lin("ball", "BALL", 0, 1, 0), SPEED(0.3)]),
  img("icol", "iharm", "HARMONY", "Palette accordée", "IMG", "HUE LIGHT", [lin("hue", "HUE", 0, 1, 0.6), lin("mode", "SCHEME", 1, 6, 2, 1), lin("vivid", "VIVID", 0, 1, 0.4), lin("keep", "KEEP", 0, 1, 0)]),
  img("isw", "isel", "SELECT IMG", "Une image sur quatre, selon la tension", "1 2 3 4", "CV", [lin("n", "COUNT", 2, 4, 4, 1), lin("at", "POS", 0, 3, 0, 1)]),
  img("isw", "isw", "SWITCH IMG", "Image A, ou B quand SEL est haut", "A B", "SEL", []),
  img("isw", "imtx", "MATRIX IMG", "Rebranche trois images dans un autre ordre", "1 2 3", "CV", [lin("at", "PATTERN", 0, 5, 0, 1)], ["1", "2", "3"].map((label, i) => ({ id: `o${i + 1}`, label, kind: "image" as const }))),
];

/** Modules d'image au plus (une texture pleine taille chacun). */
export const MAX_IMAGES = 40;

export const DEF = new Map(DEFS.map((d) => [d.type, d]));
export const MAX_MODULES = 288;

const num = (v: number, d: number) => v.toFixed(d).replace(".", ",").replace("-", "−");

/** Valeur affichée sous un potard pendant le réglage. */
export function formatKnob(k: Knob, v: number): string {
  if (k.names) return k.names[Math.round(v)] ?? "";
  if (k.id[0] === "s" && k.min === -1 && k.max === 24 && v < -0.5) return "—";
  if (k.unit === "s") return v < 0.1 ? `${num(v * 1000, v < 0.01 ? 1 : 0)} ms` : `${num(v, 2)} s`;
  if (k.unit === "Hz" && k.log) return v >= 1000 ? `${num(v / 1000, 1)} k` : num(v, v < 10 ? 2 : 0);
  if (k.id === "note") return `${NOTES[Math.round(v) % 12]}${Math.floor(Math.round(v) / 12) - 1}`;
  const d = k.step >= 1 ? 0 : k.max - k.min > 20 ? 1 : 2;
  return num(v, d) + (k.unit && k.unit !== "½t" ? ` ${k.unit}` : "");
}

/**
 * Course (0..1) d'un potard qui vise le point `x`, `y` depuis le centre `cx`, `cy`. En bas, entre les deux butées,
 * il reste sur la butée d'où il vient ; trop près du centre, il ne bouge pas.
 */
export function aim(x: number, y: number, cx: number, cy: number, now: number): number {
  if (Math.hypot(x - cx, y - cy) < 6) return now;
  const a = (Math.atan2(x - cx, cy - y) * 180) / Math.PI;
  return Math.abs(a) > 135 ? (now > 0.5 ? 1 : 0) : (a + 135) / 270;
}

/** Position 0..1 d'une valeur sur la course du potard, et inverse. */
export function toTurn(k: Knob, v: number): number {
  const x = Math.min(k.max, Math.max(k.min, v));
  return k.log ? Math.log(x / k.min) / Math.log(k.max / k.min) : (x - k.min) / (k.max - k.min);
}
export function fromTurn(k: Knob, t: number): number {
  const x = Math.min(1, Math.max(0, t));
  let v = k.log ? k.min * Math.pow(k.max / k.min, x) : k.min + (k.max - k.min) * x;
  if (k.step >= 1) v = Math.round(v / k.step) * k.step;
  return Math.min(k.max, Math.max(k.min, Number(v.toPrecision(4))));
}
