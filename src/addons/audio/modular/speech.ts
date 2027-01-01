/**
 * Un texte devient des syllabes à prononcer, pour le module ROBOT. Règles de lecture du français et de l'anglais écrites
 * pour ce module : assez justes pour être comprises, sans dictionnaire à charger.
 *
 * Un son = un caractère. Voyelles : a e(é) E(è) 2(peu) 9(peur) @(le) i o(eau) O(or) u(ou) y(u), nasales A(an) Q(on) I(in),
 * anglaises &(cat) V(cup) 6(sit) U(book) 3(bird). Glissantes : j w H(huit). Consonnes : p t k b d g f s S(ch) v z Z(j) m n
 * N(gn) G(sing) l R r(anglais) T(thin) D(this) h.
 */
import { SAID } from "./paroles";

export const SOUNDS = "aeE29@ioOuyAQI&V6U3jwHptkbdgfsSvzZmnNGlRrTDh";
const VOWELS = "aeE29@ioOuyAQI&V6U3";
/** Longueur gardée d'un texte. */
export const TEXT_MAX = 200;

/** Une règle : lettres lues à cet endroit, sons, et ce qui doit précéder (fin du mot déjà lu). */
type Rule = [RegExp, string, RegExp?];
const rules = (list: [string, string, string?][]): Rule[] => list.map(([a, out, before]) => [new RegExp(a, "y"), out, before ? new RegExp(`${before}$`) : undefined]);

const V = "[aeiouyàâéèêëîïôöùûüœæ]";
const NV = "(?![aeiouyàâéèêëîïôöùûüœæhnm])";

const FR_WORDS: Record<string, string> = {
  est: "E", es: "E", et: "e", les: "le", des: "de", mes: "me", ses: "se", tes: "te", ces: "se", un: "I", femme: "fam", femmes: "fam", monsieur: "m@sj2", messieurs: "mesj2",
  eu: "y", eut: "y", sept: "sEt", dix: "dis", six: "sis", fils: "fis", tous: "tu", plus: "ply", pays: "pei", août: "ut", oui: "wi", ouest: "wEst", hier: "jER", mer: "mER", mers: "mER",
  fer: "fER", cher: "SER", hiver: "ivER", enfer: "AfER", amer: "amER", fier: "fjER", ver: "vER", vers: "vER", ouvert: "uvER", clef: "kle", pied: "pje", pieds: "pje", nid: "ni", chœur: "k9R", chœurs: "k9R", écho: "eko", échos: "eko",
  second: "s@gQ", seconde: "s@gQd", secondes: "s@gQd", ville: "vil", villes: "vil", mille: "mil", tranquille: "tRAkil", village: "vilaZ", villages: "vilaZ", million: "miljQ", millions: "miljQ",
  bus: "bys", sens: "sAs", os: "Os", hélas: "elas", mars: "maRs", jadis: "Zadis", gens: "ZA", fenêtre: "f@nEtR", oignon: "ONQ", parfum: "paRfI", album: "albOm", solennel: "sOlanEl", blanc: "blA", franc: "fRA", tabac: "taba",
  il: "il", y: "i", à: "a", a: "a", ai: "e", c: "se", où: "u", ou: "u", vingt: "vI", automne: "otOn", robot: "RObo", robots: "RObo", oleg: "OlEg", tintamarre: "tItamaR", net: "nEt", but: "byt", fait: "fE", quand: "kA", orchestre: "ORkEstR",
  notre: "nOtR", votre: "vOtR", dehors: "d@OR", dessus: "d@sy", dessous: "d@su", petit: "p@ti", petite: "p@tit", ici: "isi", aussi: "osi", être: "EtR", chaos: "kao", rythme: "Ritm", feux: "f2", feu: "f2", club: "kl9b", jazz: "dZaz", rock: "ROk", week: "wik",
};

const FR = rules([
  ["eaux?", "o"], ["aux?$", "o"], ["aur", "OR"], ["au", "o"], ["aill?es?$|ails?$", "aj"], ["aill", "aj"], ["ai(ent|s|t|x|e|es)?$", "E"], [`ain${NV}|aim${NV}`, "I"], ["aî|ai", "E"], ["ay(?=[aeiouéè])", "Ej"], ["ay", "E"], ["aï", "ai"], ["aën", "A"],
  [`an${NV}|am(?=[bp])`, "A"], ["amm", "am"], ["ann", "an"], ["[aàâ]", "a"],
  [`ien(?!ne|[aeiouyt])`, "jI"], ["ient$|iens?$", "jI"], ["éen", "eI"], [`en${NV}|em(?=[bp])|emm(?=[aeiou])`, "A"], ["enn", "En"], ["emm", "Em"],
  ["œur|eur", "9R"], ["œil|euil(?!l)|ueil(?!l)", "9j"], ["euill|ueill|œill", "9j"], ["œu(?=fs?$)|eu(?=[flvnbp])", "9"], ["œux?|eux?|eû", "2"], ["œ", "e"],
  ["eill?", "Ej"], ["ein(?![aeiou])", "I"], ["ei", "E"], ["er$|ez$", "e"], ["ers$", "e"], ["ets?$", "E"], ["é[es]*$", "e"], ["és?", "e"], ["[èêë]", "E"],
  ["e(?=(ll|tt|ss|rr|ff|pp|cc|dd|mm|nn))", "E"], ["e(?=x)", "E"], ["e(?=[rlscpbtdg][bcdfgjkmnpqstvxz])", "E"], ["e(?=[cflrptk]s?$)", "E"], ["e(?=rr?[^aeiouyéèê])", "E"],
  ["es?$", "", V], ["es?$", ""], ["ent$", "A"], ["e", "@"],
  [`oin${NV}`, "wI"], ["oî|oix?|oi", "wa"], ["oy(?=[aeiouéè])", "waj"], ["ouill", "uj"], ["ouil$", "uj"], ["ou(?=[aiéè])", "w"], ["où|oû|ou", "u"], ["oy", "wa"],
  [`on${NV}|om(?=[bp])|om$`, "Q"], ["onn", "On"], ["omm", "Om"], ["oo", "u"], ["o(?=se|tion)|ô|o$|o(?=[tspc]s?$)", "o"], ["o", "O"],
  ["uill", "Hij"], ["ui", "Hi"], [`un${NV}|um(?=[bp])`, "I"], ["u(?=[aéèo])", "H"], ["[uùûü]", "y"],
  [`in${NV}|im(?=[bp])|yn${NV}|ym(?=[bp])`, "I"], ["ill", "ij"], ["i(?=e?s?$)", "i"], ["i(?=ent$)", "i"], ["[iy](?=[aeouéèœ])", "j"], ["[iyîï]", "i"],
  ["ch(?=[rl])", "k"], ["s?ch", "S"], ["sh", "S"], ["ph", "f"], ["th", "t"], ["gn", "N"], ["gu(?=[eiyéèêî])", "g"], ["ge(?=[aoâôu])", "Z"], ["gg?(?=[eiyéèêî])", "Z"], ["gg?", "g"],
  ["cqu|qu|q|ck", "k"], ["cc(?=[eiéèy])", "ks"], ["sc(?=[eiyéèê])", "s"], ["c(?=[eiyéèêî])|ç", "s"], ["cc?(?=.)|c$", "k"], ["cts?$", "kt"],
  ["x(?=[aeiouéèêh])", "gz", "e"], ["x$", ""], ["x", "ks"], ["stion", "stjQ"], ["tion", "sjQ"], ["tie(?=r)", "tj"],
  ["ff?s?$", "f"], ["lls?$|ls?$", "l"], ["rr?[tds]*$", "R"], ["[tdpsgzb]+$", ""], ["ss", "s"], [`s(?=${V})`, "z", V], ["s", "s"], ["z", "z"],
  ["pp?", "p"], ["tt?", "t"], ["bb?", "b"], ["dd?", "d"], ["ff?", "f"], ["ll?", "l"], ["mm?", "m"], ["nn?", "n"], ["rr?", "R"], ["v", "v"], ["w", "w"], ["j", "Z"], ["k", "k"], ["h", ""],
]);
/** Ces petits mots se lient au suivant quand il commence par une voyelle. */
const LINK: Record<string, string> = { les: "z", des: "z", mes: "z", tes: "z", ses: "z", ces: "z", nous: "z", vous: "z", ils: "z", elles: "z", aux: "z", deux: "z", trois: "z", dans: "z", sans: "z", sous: "z", dix: "z", six: "z", très: "z", un: "n", on: "n", mon: "n", ton: "n", son: "n", en: "n", est: "t", tout: "t", quand: "t", petit: "t", grand: "t" };

const EN_WORDS: Record<string, string> = {
  the: "D@", a: "@", an: "@n", i: "aj", you: "ju", your: "jOr", he: "hi", she: "Si", we: "wi", they: "DEj", me: "mi", my: "maj", is: "6z", are: "ar", was: "wOz", were: "w3", be: "bi", been: "bin", of: "Ov", to: "tu", too: "tu", two: "tu", do: "du", does: "dVz", done: "dVn", have: "h&v", has: "h&z", had: "h&d",
  and: "&nd", or: "Or", for: "fOr", from: "frOm", as: "&z", at: "&t", it: "6t", its: "6ts", in: "6n", on: "On", no: "n@U", not: "nOt", so: "s@U", go: "g@U", goes: "g@Uz", one: "wVn", once: "wVns", some: "sVm", come: "kVm", comes: "kVmz", love: "lVv", other: "VD@", what: "wOt", who: "hu", where: "wEr", there: "DEr", here: "h6r", their: "DEr",
  this: "D6s", that: "D&t", these: "Diz", those: "D@Uz", with: "w6D", will: "w6l", would: "wUd", could: "kUd", should: "SUd", said: "sEd", says: "sEz", good: "gUd", book: "bUk", look: "lUk", foot: "fUt", people: "pip@l", water: "wOt@", world: "w3ld", word: "w3d", words: "w3dz", work: "w3k", eye: "aj", eyes: "ajz", our: "aw@", hour: "aw@", hours: "aw@z",
  blood: "blVd", heart: "hart", head: "hEd", dead: "dEd", bread: "brEd", great: "grEjt", machine: "m@Sin", music: "mjuz6k", ocean: "@US@n", open: "@Up@n", over: "@Uv@", every: "Evri", ever: "Ev@", never: "nEv@", only: "@Unli", again: "@gEn", away: "@wEj", into: "6ntu", city: "s6ti", voice: "vOjs", robot: "r@UbOt", robots: "r@UbOts", nobody: "n@UbOdi", know: "n@U", knows: "n@Uz", now: "naw", how: "haw", river: "r6v@", please: "pliz", until: "@nt6l", around: "@rawnd", about: "@bawt", am: "&m", fire: "faj@", servant: "s3v@nt", star: "star", stars: "starz", human: "hjum@n", listen: "l6s@n", hello: "hEl@U", oleg: "OlEg", tintamarre: "t6nt@mar", any: "Eni", many: "mEni", through: "Tru", though: "D@U", thought: "TOt", night: "najt", move: "muv", sign: "sajn", old: "@Uld", cold: "k@Uld", gold: "g@Uld", door: "dOr", floor: "flOr", moon: "mun",
};
const C = "[bcdfghjklmnpqrstvwxz]";
const EN = rules([
  ["air|are$|ear(?=$|s$)", "Er"], ["ar(?![aeiou])", "ar"], ["all", "Ol"], ["alk", "Ok"], ["al(?=t)", "Ol"], ["augh|ough", "O"], ["a[uw]", "O"], ["a[iy]", "Ej"], [`a(?=(${C}|th|ch|sh|ng|st)(e|es|ed|ing|y|er)$)`, "Ej"], ["a(?=tion)", "Ej"], ["a$", "@"], ["a", "&"],
  ["eer|ear", "6r"], ["ee|ea", "i"], ["ew", "ju"], ["ey$", "i"], ["ey|ei", "Ej"], ["er$|ers$", "@"], ["er(?![aeiou])", "3"], [`e(?=${C}e$)`, "i"], ["ed$", "6d", "[td]"], ["ed$", "d"], ["es$", "6z", "(s|z|ch|sh|x|c|g)"], ["es$", "z"], ["e$", "i", `^${C}+`], ["e$", ""], ["e", "E"],
  ["igh", "aj"], ["ind$", "ajnd"], ["ild$", "ajld"], ["ir(?![aeiou])", "3"], [`i(?=(${C}|th|ch)(e|es|ed|ing|er)$)`, "aj"], ["ie$|ies$", "aj"], ["ie", "i"], ["i$", "i"], ["i", "6"],
  ["oor|ore$|oar|our", "Or"], ["or(?![aeiou])", "Or"], ["oo", "u"], ["o[iy]", "Oj"], ["ound", "awnd"], ["ou", "aw"], ["own$", "awn"], ["ows$", "@Uz"], ["ow$|oa|oe", "@U"], ["ow", "aw"], [`o(?=(${C}|th|st)(e|es|ed|ing|er)$)`, "@U"], ["o$", "@U"], ["on(?=$)", "@n", ".[^aeiou]"], ["o", "O"],
  ["ur(?![aeiou])", "3"], [`u(?=${C}(e|es|ed|er|ing)$)`, "u"], ["ue$", "u"], ["u", "V"], [`y$`, "aj", `^${C}+`], ["y$", "i"], ["y(?=[aeiou])", "j"], [`y(?=${C}e$)`, "aj"], ["y", "6"],
  ["tch|ch", "tS"], ["sh", "S"], ["th$", "T"], ["th(?=e|er|ing)", "D"], ["th", "T"], ["ph", "f"], ["ng$|ngs$", "G"], ["ng(?=ing|er$)", "G"], ["ng", "Gg"], ["nk", "Gk"], ["gh", ""], ["kn", "n"], ["wr", "r"], ["wh", "w"], ["qu", "kw"], ["ck", "k"],
  ["tion", "S@n"], ["sion", "Z@n"], ["ture", "tS@"], ["dge", "dZ"], ["ge(?=s?$)|g(?=[ei])", "dZ"], ["gg?", "g"], ["sc(?=[ei])", "s"], ["c(?=[eiy])", "s"], ["cc?", "k"], ["ss", "s"], ["s$", "z", "[aeioubdglmnrvwy]"], ["s", "s"], ["x", "ks"], ["j", "dZ"],
  ["bb?", "b"], ["dd?", "d"], ["ff?", "f"], ["h", "h"], ["k", "k"], ["le$", "@l", C], ["ll?", "l"], ["mm?", "m"], ["nn?", "n"], ["pp?", "p"], ["rr?", "r"], ["tt?", "t"], ["v", "v"], ["w", "w"], ["zz?", "z"], ["[àâ]", "a"], ["[éèêë]", "E"], ["[ôö]", "@U"], ["[îï]", "i"], ["[ùûü]", "u"], ["ç", "s"],
]);

function read(word: string, list: Rule[]): string {
  let out = "";
  let at = 0;
  while (at < word.length) {
    let took = 1;
    for (const [re, sounds, before] of list) {
      re.lastIndex = at;
      const m = re.exec(word);
      if (!m || (before && !before.test(word.slice(0, at)))) continue;
      out += sounds;
      took = Math.max(1, m[0].length);
      break;
    }
    at += took;
  }
  return out;
}

const DIGITS = ["zéro un deux trois quatre cinq six sept huit neuf".split(" "), "zero one two three four five six seven eight nine".split(" ")];

/** Les sons d'un texte, mot par mot ; `|` : une respiration (ponctuation). */
export function sounds(text: string, lang: number): string[] {
  const clean = text.slice(0, TEXT_MAX).toLowerCase().replace(/[’`]/g, "'").replace(/\d/g, (d) => ` ${DIGITS[lang ? 1 : 0][+d]} `);
  const words = clean.match(/[a-zàâäçéèêëîïôöùûüÿœæ']+|[.,;:!?…\n]+/g) ?? [];
  const out: string[] = [];
  let before = "";
  const start = (w: string | undefined) => !!w && /^[aeiouyàâéèêëîïôœh]/.test(w) && !/^(onz|oui|haut|héro|hont|hibou)/.test(w);
  words.forEach((w, k) => {
    if (/^[.,;:!?…\n]/.test(w)) {
      if (out.length && out[out.length - 1] !== "|") out.push("|");
      before = "";
      return;
    }
    if (lang) {
      const plain = w.replace(/'(s|re|ll|ve|d|m)$/, "$1").replace(/n't$/, "nt").replace(/'/g, "");
      out.push(EN_WORDS[plain] ?? read(plain, EN));
      return;
    }
    // l'eau, qu'il, aujourd'hui : l'apostrophe colle la consonne au mot suivant
    const parts = w.split("'").filter(Boolean);
    let s = "";
    parts.forEach((p, i) => {
      if (i < parts.length - 1 && p.length <= 3) s += p === "qu" ? "k" : p === "c" ? "s" : p === "j" ? "Z" : read(p.replace(/e$/, ""), FR) || p;
      else if (i < parts.length - 1) s += read(`${p.replace(/e$/, "")}e`, FR);
      else {
        const verb = /^(ils|elles)$/.test(before) || (/[sx]$/.test(before) && !(before in LINK && before !== "nous"));
        if (p in FR_WORDS) s += FR_WORDS[p];
        else if (p.length === 2 && /^[bcdfgjlmnpqstv]e$/.test(p)) s += `${read(p[0] === "c" ? "ce" : p, FR)}@`;
        else if (p === "que") s += "k@";
        else if (/[^m]ent$/.test(p) && verb && p.length > 4) s += read(p.replace(/ent$/, "e"), FR);
        else s += read(p, FR);
      }
    });
    const next = words[k + 1];
    if (LINK[w] && start(next) && next !== "et") s += LINK[w];
    out.push(s);
    before = w;
  });
  while (out[out.length - 1] === "|") out.pop();
  return out;
}

/** Une syllabe : consonnes d'attaque, voyelle, consonnes finales ; numéros dans `SOUNDS`. `rest` : une respiration suit. */
export type Syllable = { on: number[]; v: number; co: number[]; rest: boolean };

/** Le texte en syllabes, prêtes pour le processeur. Un groupe sans voyelle s'accroche à la syllabe d'avant. */
export function syllables(text: string, lang: number): Syllable[] {
  const out: Syllable[] = [];
  const num = (s: string) => [...s].map((c) => SOUNDS.indexOf(c)).filter((n) => n >= 0);
  for (const phrase of sounds(text, lang).join("").split("|")) {
    const parts = phrase.split(new RegExp(`([${VOWELS}])`));
    let on = parts[0];
    for (let k = 1; k < parts.length; k += 2) {
      const after = parts[k + 1] ?? "";
      const last = k + 2 >= parts.length;
      // la dernière consonne passe à la syllabe suivante, avec celle d'avant si les deux se disent d'un trait
      const two = /[ptkbdgfvsS][lRrjwH]$/.test(after) || /t[S]$|d[Z]$/.test(after) ? 2 : 1;
      const cut = last ? after.length : Math.max(0, after.length - two);
      out.push({ on: num(on), v: SOUNDS.indexOf(parts[k]), co: num(after.slice(0, cut)), rest: last });
      on = after.slice(cut);
    }
    if (parts.length === 1 && on && out.length) out[out.length - 1].co.push(...num(on));
  }
  return out;
}

/** Les paroles à l'écran : quel mot se dit à quelle syllabe, et les mots à montrer ensemble. */
export class Lyrics {
  private words: string[];
  /** Rang de la première syllabe de chaque mot. */
  private first: number[] = [];
  /** Rang du premier mot de la ligne de chaque mot. */
  private row: number[] = [];
  private total: number;
  constructor(text: string, lang: number) {
    const said = SAID.find((x) => x[0] === lang && x[1] === text && x[2]);
    const raw = text.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
    this.words = raw.map((w) => w.replace(/^[^\p{L}\p{N}]+|[.,;:!?…"»)]+$/gu, ""));
    // une phrase de `paroles.ts` : ses syllabes sont comptées sur l'enregistrement
    const per = said ? said[2].split(",").map(Number) : null;
    const sum = (k: number): number => per!.slice(0, k).reduce((a, b) => a + b, 0);
    this.total = Math.max(1, per ? sum(per.length) : syllables(text, lang).length);
    let n = 0;
    let row = 0;
    raw.forEach((w, k) => {
      if (per) n = Math.min(this.total - 1, sum(k));
      this.first.push(n);
      // une ligne : quatre mots ou vingt-deux lettres au plus, et jamais par-dessus une ponctuation
      const line = this.words.slice(row, k + 1).join(" ");
      if (k > row && (k - row >= 4 || line.length > 22 || /[.,;:!?…]$/.test(raw[k - 1]))) row = k;
      this.row.push(row);
      if (!per) n = Math.max(n, Math.min(this.total - 1, syllables(raw.slice(0, k + 1).join(" "), lang).length));
    });
  }
  /** Mot dit à la position `pos` (0..1) donnée par la voix. */
  at(pos: number): number {
    // la voix n'a encore rien dit
    if (pos < 0) return -1;
    const s = Math.round(pos * Math.max(1, this.total - 1));
    let k = this.first.length - 1;
    while (k > 0 && this.first[k] > s) k--;
    return k;
  }
  /** La ligne en cours, jusqu'au mot `k` : les mots s'ajoutent en rythme. */
  show(k: number): string {
    return k < 0 ? "" : this.words.slice(this.row[k] ?? 0, k + 1).join(" ");
  }
}
