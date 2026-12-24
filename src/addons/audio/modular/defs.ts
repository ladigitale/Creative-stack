/**
 * Modules du rack (`sonic-modular`) : façade de chaque type. L'ordre des entrées, potards et sorties
 * est celui du traitement (`worklet/processors.js`, table MODULAR). Une fonction par module.
 */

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
};
export type ModuleDef = {
  type: string;
  name: string;
  /** Ce que fait le module, en quelques mots (info-bulle, listes). */
  hint: string;
  family: string;
  /** Module d’image : calculé par `sonic-modular-screen` (voir image.ts). */
  image?: boolean;
  /** Une entrée `image` n’accepte que des images, les autres jamais. */
  ins: { id: string; label: string; kind?: "image" }[];
  knobs: Knob[];
  outs: { id: string; label: string; kind: SignalKind }[];
};

const NOTES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
export const SCALE_NAMES = ["Chrom", "Maj", "Min", "Dor", "Phry", "Lyd", "Harm", "Pent−", "Pent+", "Ton", "Maj3", "Min3", "Quinte", "Oct"];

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
function img(family: string, type: string, name: string, hint: string, images: string, cvs: string, knobs: Knob[], outs: ModuleDef["outs"] = [{ id: "oimg", label: "IMG", kind: "image" }]): ModuleDef {
  const ins = images.split(" ").filter(Boolean).map((label, i) => ({ id: i ? `img${i + 1}` : "img", label, kind: "image" as const }));
  return { type, name, hint, family, image: true, ins: [...ins, ...jacks(cvs)], knobs, outs };
}
const SPEED = (def: number) => lin("speed", "SPEED", -2, 2, def);

export const FAMILIES: Record<string, string> = {
  src: "Sources",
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
  isrc: "Images",
  igeo: "Espace",
  icol: "Couleur",
  imix: "Mêler, écran",
};

export const DEFS: ModuleDef[] = [
  def("src", "vco", "VCO", "Sinus, triangle, dent de scie, carré", "V/OCT FM PWM SYNC", [lin("freq", "FREQ", -60, 60, 0, 0.01, "½t"), lin("fm", "FM", 0, 1, 0.2), lin("pw", "PW", 0.03, 0.97, 0.5), lin("drift", "DRIFT", 0, 1, 0.2)], "SIN:a TRI:a SAW:a SQR:a"),
  def("src", "saws", "7 SAWS", "Sept dents de scie désaccordées", "V/OCT", [lin("freq", "FREQ", -60, 60, 0, 0.01, "½t"), lin("det", "DETUNE", 0, 1, 0.3), lin("mix", "MIX", 0, 1, 0.7)], "L:a R:a"),
  def("src", "sub", "SUB", "Une et deux octaves en dessous", "IN", [], "−1:a −2:a"),
  def("src", "op", "OP", "Sinus pour la FM", "V/OCT PM", [lin("ratio", "RATIO", 0.5, 16, 1, 0.5), lin("idx", "INDEX", 0, 2, 0.4), lin("fb", "FDBK", 0, 1, 0)], "OUT:a"),
  def("src", "harm", "HARMO", "Somme de huit harmoniques", "V/OCT", [1, 0.5, 0.33, 0.25, 0, 0, 0, 0].map((v, i) => lin(`h${i + 1}`, String(i + 1), 0, 1, v)), "OUT:a"),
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
  def("env", "slew", "SLEW", "Glissement", "IN", [ENVT("up", "UP", 0.1), ENVT("dn", "DOWN", 0.1)], "OUT:c"),
  def("env", "foll", "FOLLOW", "Suiveur d’enveloppe", "IN", [ENVT("rel", "REL", 0.1, 2)], "ENV:c"),
  def("mix", "vca", "VCA", "Amplificateur commandé", "IN CV", [lin("lvl", "LEVEL", 0, 2, 1)], "OUT:a"),
  def("mix", "vcae", "VCA EXP", "Amplificateur exponentiel", "IN CV", [lin("lvl", "LEVEL", 0, 1, 0)], "OUT:a"),
  def("mix", "tube", "VCA TUBE", "Amplificateur qui sature", "IN CV", [log("lvl", "DRIVE", 0.1, 20, 1.5), lin("bias", "BIAS", -1, 1, 0.3)], "OUT:a"),
  def("mix", "lpg", "LPG", "Porte passe-bas", "IN CV", [lin("ofs", "OPEN", 0, 1, 0), log("dec", "DECAY", 0.01, 2, 0.15, 0, "s")], "OUT:a"),
  def("mix", "lev", "COMPR", "Compresseur", "IN KEY", [log("thr", "THR", 0.01, 1, 0.3), log("rel", "REL", 0.01, 2, 0.12, 0, "s"), lin("gain", "GAIN", 0, 4, 1.5)], "OUT:a"),
  def("mix", "mix", "MIX", "Mélangeur", "1 2 3 4", ["1", "2", "3", "4"].map((n) => lin(`l${n}`, n, 0, 1.5, 0.7)), "OUT:a"),
  def("mix", "sum", "SUM", "Addition", "A B C", [], "OUT:c"),
  def("mix", "att", "ATT", "Atténuer ou inverser", "IN", [lin("amt", "AMT", -2, 2, 0.5)], "OUT:c"),
  def("mix", "ofs", "OFFSET", "Décaler", "IN", [lin("v", "VOLT", -2, 2, 0.5)], "OUT:c"),
  def("mix", "inv", "INV", "Inverser", "IN", [], "OUT:c"),
  def("mix", "ring", "RING", "Multiplier deux signaux", "X Y", [], "X·Y:a"),
  def("mix", "xfade", "XFADE", "Fondu de A vers B", "A B CV", [lin("x", "A–B", 0, 1, 0.5)], "OUT:a"),
  def("mix", "pan", "PAN", "Gauche-droite", "IN CV", [lin("x", "PAN", -1, 1, 0)], "L:a R:a"),
  def("flt", "vcf", "VCF", "Filtre résonant", "IN CV V/OCT", [log("freq", "FREQ", 20, 18000, 800, 0, "Hz"), lin("res", "RES", 0, 1, 0.3), lin("cv", "CV", -1, 1, 0.5)], "LP:a BP:a HP:a NTC:a"),
  def("flt", "ladder", "LADDER", "Filtre en échelle 24 dB", "IN CV V/OCT", [log("freq", "FREQ", 20, 14000, 800, 0, "Hz"), lin("res", "RES", 0, 1, 0.4), lin("cv", "CV", -1, 1, 0.5)], "24:a 18:a 12:a BP:a"),
  def("flt", "acid", "ACID", "Filtre à diodes 18 dB", "IN CV", [log("freq", "FREQ", 40, 8000, 400, 0, "Hz"), lin("res", "RES", 0, 1, 0.7), lin("cv", "CV", -1, 1, 0.5)], "OUT:a"),
  def("flt", "sallen", "SALLEN", "Filtre 12 dB agressif", "IN CV", [log("freq", "FREQ", 20, 10000, 700, 0, "Hz"), lin("res", "RES", 0, 1, 0.5), lin("cv", "CV", -1, 1, 0.5)], "LP:a HP:a"),
  def("flt", "vowel", "VOWEL", "Filtre de voyelles", "IN CV", [lin("v", "A E I O U", 0, 4, 0)], "OUT:a"),
  def("flt", "bands", "EQ 4", "Quatre bandes", "IN", [lin("b1", "180", 0, 2, 1), lin("b2", "900", 0, 2, 1), lin("b3", "4K", 0, 2, 1), lin("b4", "HI", 0, 2, 1)], "OUT:a"),
  def("flt", "phaser", "PHASER", "Six déphaseurs", "IN CV", [log("freq", "FREQ", 80, 6000, 700, 0, "Hz"), lin("fb", "FDBK", 0, 1, 0.5)], "OUT:a"),
  def("flt", "pole", "POLE", "Filtre doux 6 dB", "IN CV", [log("freq", "FREQ", 1, 18000, 1000, 0, "Hz")], "LP:a HP:a"),
  def("flt", "comb", "COMB", "Peigne accordé", "IN V/OCT", [lin("freq", "FREQ", -36, 48, 0, 0.01, "½t"), lin("fb", "FDBK", -1, 1, 0.95), lin("damp", "DAMP", 0, 1, 0.3)], "OUT:a"),
  def("flt", "apf", "ALLPASS", "Déphaseur", "IN", [log("t", "TIME", 0.05, 160, 12, 0, "ms"), lin("g", "GAIN", -0.95, 0.95, 0.6)], "OUT:a"),
  def("flt", "dcb", "DC BLOCK", "Enlever la tension fixe", "IN", [], "OUT:a"),
  def("shp", "fold", "FOLD", "Replier l’onde", "IN CV", [lin("amt", "FOLD", 0, 8, 2), lin("sym", "SYM", -1, 1, 0)], "OUT:a"),
  def("shp", "tfold", "FOLD TRI", "Replier en angles vifs", "IN CV", [lin("amt", "FOLD", 0, 12, 3), lin("sym", "SYM", -1, 1, 0)], "OUT:a"),
  def("shp", "wrap", "WRAP", "Reboucler l’onde", "IN CV", [lin("amt", "WRAP", 0, 12, 2)], "OUT:a"),
  def("shp", "cheby", "SHAPER", "Doser les harmoniques 1 à 5", "IN", [0.5, 0.4, 0.3, 0, 0].map((v, i) => lin(`h${i + 1}`, String(i + 1), -1, 1, v)), "OUT:a"),
  def("shp", "curve", "CURVE", "Courber", "IN", [lin("c", "CURVE", -1, 1, 0.5)], "OUT:c"),
  def("shp", "diode", "DIODE", "Saturer d’un seul côté", "IN", [log("amt", "DRIVE", 0.2, 40, 3), lin("asy", "ASYM", 0, 1, 0.7)], "OUT:a"),
  def("shp", "sat", "DRIVE", "Saturer en douceur", "IN", [log("amt", "DRIVE", 0.5, 40, 3)], "OUT:a"),
  def("shp", "clip", "CLIP", "Couper net", "IN", [log("lvl", "LEVEL", 0.02, 1, 0.5)], "OUT:a"),
  def("shp", "rect", "RECT", "Redresser", "IN", [], "POS:c NEG:c ABS:c"),
  def("shp", "minmax", "MIN MAX", "Le plus petit, le plus grand", "A B", [], "MIN:c MAX:c"),
  def("shp", "diff", "DIFF", "Vitesse de variation", "IN", [log("amt", "GAIN", 0.01, 100, 1)], "OUT:c"),
  def("dig", "sh", "S&H", "Échantillonner et garder", "IN TRIG", [], "OUT:c"),
  def("dig", "th", "T&H", "Suivre puis garder", "IN GATE", [], "OUT:c"),
  def("dig", "asr", "ASR", "Registre à décalage de tensions", "IN CLK", [], "1:c 2:c 3:c 4:c"),
  def("dig", "quant", "QUANT", "Caler sur une gamme", "IN", [{ ...lin("root", "ROOT", 0, 11, 0, 1), names: NOTES }, { ...lin("scale", "SCALE", 0, 13, 2, 1), names: SCALE_NAMES }], "V/OCT:p TRIG:g"),
  def("dig", "stair", "STEPS", "Découper en marches", "IN", [lin("n", "STEPS", 2, 64, 8, 1)], "OUT:c"),
  def("dig", "rate", "RATE", "Baisser la fréquence d’échantillonnage", "IN CV", [log("hz", "RATE", 20, 48000, 6000, 0, "Hz")], "OUT:a"),
  def("dig", "bits", "BITS", "Réduire le nombre de bits", "IN", [lin("n", "BITS", 1, 12, 4)], "OUT:a"),
  def("dig", "xmod", "BITWISE", "Mêler les bits de deux signaux", "A B", [], "XOR:a AND:a OR:a"),
  def("dig", "adc", "ADC", "Tension vers 4 bits", "IN", [], "1:g 2:g 4:g 8:g"),
  def("dig", "dac", "DAC", "4 bits vers tension", "1 2 4 8", [], "OUT:c"),
  def("dig", "comp", "COMP", "Comparer à un seuil", "IN CV", [lin("thr", "THR", -1, 1, 0), lin("hys", "HYST", 0, 0.5, 0.02)], "HI:g LO:g"),
  def("clk", "clock", "CLOCK", "Horloge", "RST", [lin("bpm", "BPM", 20, 300, 110, 1)], "BAR:g 1/4:g 1/8:g 1/16:g"),
  def("clk", "div", "DIV", "Diviser l’horloge", "CLK RST", [], "/2:g /3:g /4:g /8:g"),
  def("clk", "mult", "MULT", "Multiplier l’horloge", "CLK", [lin("n", "×", 2, 16, 3, 1)], "OUT:g"),
  def("clk", "gate", "GATE", "Durée de porte", "TRIG", [ENVT("len", "LEN", 0.1, 4)], "OUT:g"),
  def("clk", "tdel", "TDELAY", "Retarder un top", "TRIG", [ENVT("t", "TIME", 0.1, 4)], "OUT:g"),
  def("clk", "edge", "EDGE", "Front montant, front descendant", "GATE", [], "UP:g DN:g"),
  def("clk", "count", "COUNT", "Compteur", "CLK RST", [lin("n", "N", 2, 64, 8, 1)], "CV:c CAR:g"),
  def("seq", "seq", "SEQ 8", "Séquenceur à huit pas", "CLK RST", [...[0, 7, 3, -1, 12, 10, 7, 3].map((v, i) => lin(`s${i + 1}`, String(i + 1), -1, 24, v, 1)), lin("n", "LEN", 1, 8, 8, 1)], "V/OCT:p GATE:g"),
  def("seq", "euclid", "EUCLID", "Rythme réparti", "CLK RST", [lin("n", "LEN", 1, 32, 16, 1), lin("hits", "HITS", 0, 32, 5, 1), lin("rot", "ROT", 0, 31, 0, 1)], "GATE:g"),
  def("seq", "turing", "TURING", "Boucle qui se transforme", "CLK", [lin("p", "CHANCE", 0, 1, 0.1), lin("n", "LEN", 2, 16, 8, 1)], "CV:c GATE:g"),
  def("seq", "sseq", "SWITCH 4", "Passer d’une entrée à l’autre", "CLK RST 1 2 3 4", [lin("n", "LEN", 1, 4, 4, 1)], "OUT:c"),
  def("seq", "oct", "OCTAVE", "Transposer", "IN", [lin("oct", "OCT", -4, 4, 0, 1), lin("semi", "½T", -12, 12, 0, 1)], "OUT:p"),
  def("log", "logic", "LOGIC", "Et, ou, ou exclusif", "A B", [], "AND:g OR:g XOR:g"),
  def("log", "not", "NOT", "Contraire", "IN", [], "OUT:g"),
  def("log", "flip", "FLIP", "Bascule", "D CLK RST", [], "Q:g NQ:g"),
  def("log", "latch", "LATCH", "Marche, arrêt", "SET RST", [], "Q:g NQ:g"),
  def("log", "shift", "SHIFT", "Registre à décalage de bits", "D CLK", [], "1:g 2:g 3:g 4:g"),
  def("log", "bern", "CHANCE", "Pile ou face", "GATE CV", [lin("p", "PROB", 0, 1, 0.5)], "A:g B:g"),
  def("log", "sw", "SWITCH", "Choisir A ou B", "A B SEL", [], "OUT:c"),
  def("log", "route", "ROUTE", "Envoyer vers A ou B", "IN SEL", [], "A:c B:c"),
  def("fx", "delay", "DELAY", "Retard", "IN CV", [log("t", "TIME", 0.0005, 2.7, 0.35, 0, "s"), lin("fb", "FDBK", 0, 1.1, 0.4), lin("mix", "MIX", 0, 1, 0.35)], "WET:a MIX:a"),
  def("fx", "ping", "PING PONG", "Retard gauche-droite", "IN", [log("t", "TIME", 0.01, 2.7, 0.3, 0, "s"), lin("fb", "FDBK", 0, 0.98, 0.5), lin("mix", "MIX", 0, 1, 0.4)], "L:a R:a"),
  def("fx", "taps", "4 TAPS", "Retard à quatre têtes", "IN", [log("t", "TIME", 0.004, 2.7, 0.6, 0, "s")], "1:a 2:a 3:a 4:a"),
  def("fx", "flang", "FLANGER", "Peigne qui balaie", "IN", [log("rate", "RATE", 0.02, 10, 0.2, 0, "Hz"), lin("depth", "DEPTH", 0, 1, 0.6), lin("fb", "FDBK", -1, 1, 0.6)], "OUT:a"),
  def("fx", "freeze", "FREEZE", "Figer un instant de son", "IN HOLD", [log("t", "SIZE", 0.005, 2, 0.12, 0, "s")], "OUT:a"),
  def("fx", "verb", "REVERB", "Réverbération", "IN", [lin("size", "SIZE", 0, 1, 0.6), lin("damp", "DAMP", 0, 1, 0.4), lin("mix", "MIX", 0, 1, 0.35)], "L:a R:a"),
  def("fx", "chorus", "CHORUS", "Chœur stéréo", "IN", [log("rate", "RATE", 0.05, 10, 0.6, 0, "Hz"), lin("depth", "DEPTH", 0, 1, 0.5)], "L:a R:a"),
  def("fx", "pitch", "PITCH", "Transposer un son", "IN V/OCT", [lin("semi", "½T", -24, 24, 12, 1), log("win", "GRAIN", 10, 200, 60, 0, "ms")], "OUT:a"),
  def("fx", "fshift", "F SHIFT", "Décaler les fréquences", "IN CV", [lin("hz", "SHIFT", -500, 500, 40, 0.1, "Hz")], "UP:a DN:a"),
  def("fx", "out", "OUT", "Sortie", "L R", [lin("lvl", "LEVEL", 0, 1.5, 0.7)], ""),
  img("isrc", "ibars", "BARS", "Rayures (oscillateur d’image)", "", "FREQ PHASE", [log("freq", "FREQ", 0.5, 80, 6), SPEED(0.2), lin("sharp", "SHARP", 0, 1, 0)]),
  img("isrc", "ishape", "SHAPE", "Polygone ou disque", "", "SIZE ROT", [lin("n", "SIDES", 3, 12, 12, 1), lin("size", "SIZE", 0, 1, 0.4), lin("soft", "SOFT", 0, 1, 0.1)]),
  img("isrc", "icloud", "CLOUD", "Nuages", "", "SCALE MOVE", [log("scale", "SCALE", 0.5, 30, 3), SPEED(0.3)]),
  img("isrc", "icells", "CELLS", "Cellules", "", "SCALE MOVE", [log("scale", "SCALE", 0.5, 30, 5), SPEED(0.4)]),
  img("isrc", "iramp", "RAMP", "Dégradé", "", "SHIFT", [lin("a", "ANGLE", -180, 180, 0, 1, "°")]),
  img("isrc", "iwave", "WAVE", "Dessine le signal reçu", "", "IN", [log("gain", "GAIN", 0.1, 8, 1), lin("fat", "THICK", 0, 1, 0.05)]),
  img("isrc", "icolor", "COLOR", "Couleur unie", "", "HUE VAL", [lin("h", "HUE", 0, 1, 0.05), lin("s", "SAT", 0, 1, 0.8), lin("v", "VAL", 0, 1, 1)]),
  img("igeo", "irot", "ROTATE", "Tourner", "IMG", "CV", [lin("a", "ANGLE", -180, 180, 0, 1, "°"), SPEED(0)]),
  img("igeo", "izoom", "ZOOM", "Agrandir", "IMG", "CV", [log("z", "ZOOM", 0.1, 10, 1)]),
  img("igeo", "imove", "MOVE", "Déplacer", "IMG", "X Y", [lin("x", "X", -1, 1, 0), lin("y", "Y", -1, 1, 0)]),
  img("igeo", "itile", "TILE", "Répéter", "IMG", "CV", [lin("x", "X", 1, 12, 3, 1), lin("y", "Y", 1, 12, 3, 1), lin("n", "SCALE", 0.2, 2, 1)]),
  img("igeo", "ikalei", "KALEIDO", "Miroirs en étoile", "IMG", "ROT", [lin("n", "SIDES", 2, 24, 6, 1), lin("a", "ANGLE", -180, 180, 0, 1, "°")]),
  img("igeo", "iwarp", "WARP", "Déformer par une autre image", "IMG BY", "CV", [lin("amt", "AMT", -1, 1, 0.2)]),
  img("igeo", "ipolar", "POLAR", "Enrouler en cercle", "IMG", "ROT", []),
  img("igeo", "ipixel", "PIXEL", "Gros pixels", "IMG", "CV", [log("n", "ROWS", 2, 300, 32)]),
  img("igeo", "iblur", "BLUR", "Flou", "IMG", "CV", [lin("amt", "BLUR", 0, 1, 0.2)]),
  img("icol", "itint", "TINT", "Colorer les gris", "IMG", "HUE", [lin("h", "HUE", 0, 1, 0), lin("w", "SPREAD", 0, 2, 0.5)]),
  img("icol", "ihue", "HUE", "Tourner les couleurs", "IMG", "CV", [lin("h", "HUE", -0.5, 0.5, 0.1)]),
  img("icol", "ilevel", "VCA IMG", "Amplificateur d’image", "IMG", "CV", [lin("lvl", "LEVEL", 0, 4, 1)]),
  img("icol", "ilift", "LIFT", "Éclaircir, assombrir", "IMG", "CV", [lin("v", "LIFT", -1, 1, 0.1)]),
  img("icol", "icontr", "CONTRAST", "Contraste", "IMG", "CV", [lin("c", "CONTR", -1, 1, 0.25)]),
  img("icol", "ithres", "THRESH", "Comparateur d’image", "IMG", "CV", [lin("t", "THR", 0, 1, 0.5), lin("soft", "SOFT", 0, 1, 0.05)]),
  img("icol", "ipost", "POSTER", "Réduire les teintes", "IMG", "", [lin("n", "STEPS", 2, 16, 4, 1)]),
  img("icol", "iinver", "NEGATIVE", "Négatif", "IMG", "", []),
  img("icol", "iedge", "EDGE", "Contours", "IMG", "", [log("g", "GAIN", 0.2, 20, 3)]),
  img("imix", "iadd", "ADD", "Additionner deux images", "A B", "", []),
  img("imix", "imul", "MULTIPLY", "Multiplier deux images", "A B", "", []),
  img("imix", "idiff", "DIFF IMG", "Différence de deux images", "A B", "", []),
  img("imix", "imax", "MAX IMG", "Garder le plus clair", "A B", "", []),
  img("imix", "ifade", "FADE", "Fondu de A vers B", "A B", "CV", [lin("x", "A–B", 0, 1, 0.5)]),
  img("imix", "ikey", "KEY", "B à travers un pochoir", "A B KEY", "", []),
  img("imix", "iecho", "ECHO", "Traînée qui dérive", "IMG", "CV", [lin("fb", "FDBK", 0, 1, 0.92), log("z", "ZOOM", 0.8, 1.25, 1.02), lin("r", "ROT", -20, 20, 1)]),
  img("imix", "luma", "EYE", "Lumière de l’image vers tensions", "IMG", "", [], [["or", "R"], ["og", "G"], ["ob", "B"], ["olum", "LUM"]].map(([id, label]) => ({ id, label, kind: "cv" as const }))),
  img("imix", "screen", "SCREEN", "Écran", "IMG", "", [], []),
];

/** Modules d'image au plus (une texture pleine taille chacun). */
export const MAX_IMAGES = 32;

export const DEF = new Map(DEFS.map((d) => [d.type, d]));
export const MAX_MODULES = 96;

const num = (v: number, d: number) => v.toFixed(d).replace(".", ",").replace("-", "−");

/** Valeur affichée sous un potard pendant le réglage. */
export function formatKnob(k: Knob, v: number): string {
  if (k.names) return k.names[Math.round(v)] ?? "";
  if (k.id[0] === "s" && k.min === -1 && k.max === 24 && v < -0.5) return "—";
  if (k.unit === "s") return v < 0.1 ? `${num(v * 1000, v < 0.01 ? 1 : 0)} ms` : `${num(v, 2)} s`;
  if (k.unit === "Hz" && k.log) return v >= 1000 ? `${num(v / 1000, 1)} k` : num(v, v < 10 ? 2 : 0);
  const d = k.step >= 1 ? 0 : k.max - k.min > 20 ? 1 : 2;
  return num(v, d) + (k.unit && k.unit !== "½t" ? ` ${k.unit}` : "");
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
