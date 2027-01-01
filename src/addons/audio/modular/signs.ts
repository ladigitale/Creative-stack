/**
 * Mots et signes des modules WORDS et SIGNS : dessinés une fois dans une texture (anglais puis français ; rouge : le trait, vert : son halo),
 * que le shader place dans l'image. Les autres modules d'image les tordent, les fondent ou les réduisent en grains.
 *
 * Les signes, tracés ici, sont des symboles anciens ou de lutte : domaine public ou simples figures.
 */
export const WORDS = [
  "PEACE", "LOVE", "NO MORE WAR", "BREATHE", "HOPE", "DISARM", "TOGETHER", "LISTEN",
  "STAY HUMAN", "RISE", "FREEDOM", "TENDER", "SILENCE", "REMEMBER", "UNLEARN FEAR", "WE ARE MANY",
  "LIGHT", "NOT IN MY NAME", "DREAM", "NO BORDERS", "FRAGILE", "WAKE UP", "BREAD & ROSES", "STILL HERE",
  "MAKE LOVE NOT WAR", "EQUAL", "DANCE", "ONE EARTH", "LET GO", "SOFT POWER", "TOMORROW", "SPEAK UP",
  "PAIX", "PLUS JAMAIS ÇA", "RESPIRE", "TENDRESSE", "DÉSARMER", "ENSEMBLE", "ÉCOUTE", "RESTER VIVANTS",
  "DEBOUT", "LE JOUR SE LÈVE", "DU PAIN ET DES ROSES", "SANS FRONTIÈRES", "DOUCEMENT", "LA NUIT REMUE", "MÉMOIRE", "AIMER",
  "SILENCE, ON RÊVE", "PAS EN MON NOM", "NI DIEU NI MAÎTRE", "LUEUR", "ENCORE LÀ", "DANSONS", "DÉSOBÉIR", "LE TEMPS DES CERISES",
  "L’AUBE", "VERTIGE", "ON CONTINUE", "BAISSER LES ARMES", "ÉGALES", "LA MER MONTE", "DEMAIN", "PRENDRE SOIN",
  // petits textes de huit vers, à faire défiler depuis un multiple de huit : seize en français, huit en anglais
  "LE PLAFOND RESPIRE", "ON A RANGÉ LA MER", "DANS UN TIROIR", "AVEC LES CLÉS", "ET LES ORAGES", "PERSONNE NE SAIT", "QUI A FERMÉ", "LA FENÊTRE",
  "IL PLEUT À L’ENVERS", "LES TOITS BOIVENT", "LA RUE REMONTE", "VERS SA SOURCE", "UN CHIEN COMPREND", "IL NE DIT RIEN", "IL ATTEND", "LE BUS",
  "JE COMPTE LES LAMPES", "UNE", "PUIS AUCUNE", "PUIS TOUTES", "LA VILLE CLIGNE", "COMME UNE BÊTE", "QUI RÊVE", "QU’ELLE COURT",
  "MACHINE, MA SŒUR", "TU CHAUFFES", "TU TREMBLES", "TU PERDS DES VIS", "TU CHANTES FAUX", "C’EST LÀ", "QUE JE", "T’ENTENDS",
  "CE N’EST PAS UN BRUIT", "C’EST UN PAYS", "SANS DOUANE", "SANS DRAPEAU", "ON Y ENTRE", "PAR L’OREILLE", "ON EN SORT", "PLUS GRAND",
  "GRAND-MÈRE DISAIT", "MÉFIE-TOI", "DES GENS PRESSÉS", "ILS MARCHENT", "SUR LE TEMPS", "ET LE TEMPS", "GARDE", "LES TRACES",
  "LUNDI DE LAINE", "MARDI DE VERRE", "MERCREDI PERDU", "JEUDI DEBOUT", "VENDREDI BRÛLE", "SAMEDI NAGE", "DIMANCHE", "N’EXISTE PAS",
  "NOUS ÉTIONS DEUX", "PUIS DIX", "PUIS LA PLACE", "PUIS LE PONT", "PUIS LA VILLE", "LE SILENCE", "A CHANGÉ", "DE CAMP",
  "MON OMBRE A FROID", "ELLE RENTRE", "SANS MOI", "JE LA LAISSE", "PRENDRE L’AVANCE", "DEMAIN", "C’EST ELLE", "QUI SIGNE",
  "L’ARBRE NE FUIT PAS", "IL POUSSE", "C’EST SA FAÇON", "DE COURIR", "LENTEMENT", "VERS LE HAUT", "AVEC DES OISEAUX", "DANS LES BRAS",
  "OÙ VA LE BLANC", "QUAND LA NEIGE FOND", "OÙ VA LA NOTE", "QUAND ON LÂCHE", "LA TOUCHE", "QUELQUE PART", "ÇA CONTINUE", "SANS NOUS",
  "RIEN À VENDRE", "RIEN À GAGNER", "JUSTE UN SON", "QUI PASSE", "DE TOI À MOI", "ET REVIENT", "UN PEU", "ABÎMÉ",
  "LE CAFÉ REFROIDIT", "LE MONDE CHAUFFE", "QUELQU’UN", "A DÛ INVERSER", "LES ÉTIQUETTES", "SOUFFLE DESSUS", "SOUFFLE ENCORE", "SOUFFLEZ TOUS",
  "SOUS LES PAVÉS", "D’AUTRES PAVÉS", "DESSOUS ENCORE", "UNE GRAINE", "TÊTUE", "ELLE A LU", "TOUS VOS PLANS", "ELLE RIT",
  "JE T’ÉCRIS D’ICI", "ICI A BOUGÉ", "LA LETTRE COURT", "DERRIÈRE L’ADRESSE", "SI TU LA CROISES", "DIS-LUI", "QUE J’ARRIVE", "À PIED",
  "TROIS CAILLOUX", "UNE FICELLE", "UN BOUT DE CIEL", "VOILÀ LE PLAN", "ON COMMENCE", "PAR SE TROMPER", "ENSUITE", "ON VERRA",
  "THE MOON IS HIRING", "NO EXPERIENCE", "NIGHT SHIFTS ONLY", "BRING A LAMP", "BRING A DOG", "LEAVE YOUR WATCH", "WE HAVE", "OUR OWN TIME",
  "I LEFT THE DOOR OPEN", "THE FIELD CAME IN", "IT SAT DOWN", "IT ASKED", "FOR WATER", "THEN FOR NEWS", "I HAD ONLY", "WATER",
  "THIS IS A TEST", "OF YOUR PATIENCE", "THIS IS A TEST", "OF THE WEATHER", "IF THIS WERE REAL", "YOU WOULD BE", "ALREADY", "DANCING",
  "SOFT MACHINES", "HARD RAIN", "WARM WIRES", "COLD COFFEE", "OLD MAPS", "NEW MISTAKES", "SAME RIVER", "OTHER FEET",
  "THEY BUILT A WALL", "WE PLANTED IVY", "THEY BUILT IT HIGHER", "IVY LIKES THAT", "GIVE IT TIME", "GIVE IT RAIN", "GREEN", "IS PATIENT",
  "EVERY RADIO", "IS A SEASHELL", "HOLD IT CLOSE", "SOMEONE", "YOU NEVER MET", "IS BREATHING", "ON THE BEAT", "WITH YOU",
  "COUNT TO SEVEN", "LOSE ONE", "START AGAIN", "LOSE ANOTHER", "WHAT REMAINS", "IS CALLED", "RHYTHM", "OR LUCK",
  "NOBODY OWNS", "THE HORIZON", "WE CHECKED", "IT MOVES", "WHEN YOU PAY", "IT STAYS", "WHEN YOU", "WALK",
];
export const FACES = ["Poster", "Serif", "Outline", "Repeat", "Machine", "Ring"];
/** Côté de la texture. */
export const SHEET = 768;

/** Polices des mots, en raccourci CSS `font` à la taille `1px` : affiche, texte courant, machine. */
export type WordFonts = Record<"poster" | "serif" | "machine", string>;
export const WORD_FONTS: WordFonts = {
  poster: '900 1px "DM Sans", system-ui, "Helvetica Neue", Arial, sans-serif',
  serif: 'italic 400 1px "Playfair Display", Didot, "Bodoni MT", Georgia, "Noto Serif", serif',
  machine: '500 1px ui-monospace, Menlo, "Roboto Mono", monospace',
};
const sized = (font: string) => (px: number) => font.replace(/\b1px\b/, `${px}px`);
const S = SHEET;
type Pen = CanvasRenderingContext2D;

/** Écrit une ligne centrée en (x, y), à la largeur donnée ; rend la hauteur prise. */
function line(g: Pen, text: string, font: (px: number) => string, x: number, y: number, wide: number, tall: number, hollow = false): number {
  g.font = font(100);
  const box = g.measureText(text);
  const up = box.actualBoundingBoxAscent || 72;
  const down = box.actualBoundingBoxDescent || 0;
  const px = Math.min((100 * wide) / Math.max(1, box.width), (100 * tall) / Math.max(1, up + down));
  g.font = font(px);
  const at = y + ((up - down) * px) / 200;
  if (hollow) {
    g.lineWidth = Math.max(3, px * 0.035);
    g.strokeText(text, x, at);
  } else g.fillText(text, x, at);
  return ((up + down) * px) / 100;
}

/** Un mot ou une phrase courte, dans l'une des six mises en page. */
function word(g: Pen, text: string, face: number, fonts: WordFonts): void {
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.lineJoin = "round";
  const c = S / 2;
  const wide = S * 0.86;
  const heavy = sized(fonts.poster);
  const words = text.split(" ");
  if (face === 3) {
    // une pile de lignes qui pâlissent en s'éloignant du milieu
    for (let i = -3; i <= 3; i++) {
      g.globalAlpha = 1 - Math.abs(i) * 0.27;
      line(g, text, heavy, c, c + i * S * 0.13, wide, S * 0.11);
    }
    g.globalAlpha = 1;
  } else if (face === 4) {
    const spaced = text.split("").join(" ");
    line(g, spaced, sized(fonts.machine), c, c, wide, S * 0.2);
  } else if (face === 5) {
    // en couronne, répété jusqu'à fermer le cercle
    const r = S * 0.36;
    g.font = heavy(S * 0.085);
    const one = `${text} · `;
    const n = Math.max(1, Math.round((2 * Math.PI * r) / g.measureText(one).width));
    const all = [...one.repeat(n)];
    const sum = all.reduce((s, ch) => s + g.measureText(ch).width, 0);
    let a = 0;
    for (const ch of all) {
      const da = (g.measureText(ch).width / sum) * 2 * Math.PI;
      g.save();
      g.translate(c, c);
      g.rotate(a + da / 2);
      g.fillText(ch, 0, -r);
      g.restore();
      a += da;
    }
  } else if (face === 1) {
    const font = sized(fonts.serif);
    // français : majuscule au premier mot seulement
    const n = WORDS.indexOf(text);
    const french = n < 0 || (n >= 32 && n < 192);
    const soft = words.map((w, i) => (french && i ? w.toLowerCase() : w[0] + w.slice(1).toLowerCase()));
    // deux lignes au plus de deux mots, sinon une par mot
    const rows = soft.length > 3 ? [soft.slice(0, 2).join(" "), soft.slice(2).join(" ")] : soft.length > 1 ? [soft[0], soft.slice(1).join(" ")] : soft;
    rows.forEach((w, i) => line(g, w, font, c, c + (i - (rows.length - 1) / 2) * S * 0.3, wide, S * 0.26));
  } else {
    // affiche : chaque mot prend toute la largeur
    const tall = Math.min(0.4, 0.84 / words.length) * S;
    const sizes = words.map((w) => {
      g.font = heavy(100);
      const b = g.measureText(w);
      return Math.min(tall, ((b.actualBoundingBoxAscent || 72) * wide) / Math.max(1, b.width));
    });
    const gap = S * 0.035;
    let y = c - (sizes.reduce((s, h) => s + h, 0) + gap * (words.length - 1)) / 2;
    words.forEach((w, i) => {
      line(g, w, heavy, c, y + sizes[i] / 2, wide, tall, face === 2);
      y += sizes[i] + gap;
    });
  }
}

const T = Math.PI * 2;
/** Point à l'angle `a` (en tours, midi en haut, sens horaire). */
const at = (a: number, r: number, x = 256, y = 256): [number, number] => [x + r * Math.sin(a * T), y - r * Math.cos(a * T)];
const arc = (g: Pen, x: number, y: number, r: number, from = 0, to = 1) => {
  g.moveTo(...at(from, r, x, y));
  g.arc(x, y, r, (from - 0.25) * T, (to - 0.25) * T);
};
const path = (g: Pen, pts: readonly (readonly [number, number])[], close = false) => {
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  if (close) g.closePath();
};
/** Trace au trait d'épaisseur donnée. */
const pen = (g: Pen, wide: number, draw: () => void) => {
  g.lineWidth = wide;
  g.beginPath();
  draw();
  g.stroke();
};
const fill = (g: Pen, draw: () => void, rule: CanvasFillRule = "nonzero") => {
  g.beginPath();
  draw();
  g.fill(rule);
};
const polygon = (n: number, r: number, x = 256, y = 256, turn = 0) => Array.from({ length: n }, (_, i) => at(turn + i / n, r, x, y));

/** Nom et tracé dans un carré de 512. */
export const SIGNS: readonly (readonly [string, (g: Pen) => void])[] = [
  // désarmement nucléaire, Gerald Holtom, 1958
  ["PEACE", (g) => pen(g, 40, () => {
    arc(g, 256, 256, 222);
    for (const a of [0, 0.375, 0.5, 0.625]) path(g, [[256, 256], at(a, 222)]);
  })],
  // trois flèches du Front de fer, 1932
  ["THREE ARROWS", (g) => {
    pen(g, 22, () => arc(g, 256, 256, 236));
    for (const d of [-104, 0, 104]) {
      const p = (along: number, side: number): [number, number] => [256 + d * 0.707 - along * 0.707 + side * 0.707, 256 + d * 0.707 + along * 0.707 + side * 0.707];
      const l = d ? 142 : 176;
      fill(g, () => path(g, [p(-l, -17), p(l - 62, -17), p(l - 62, -46), p(l, 0), p(l - 62, 46), p(l - 62, 17), p(-l, 17)], true));
    }
  }],
  ["CIRCLE A", (g) => {
    pen(g, 34, () => arc(g, 256, 256, 204));
    pen(g, 40, () => {
      path(g, [[108, 474], [262, 30], [404, 470]]);
      path(g, [[70, 316], [462, 296]]);
    });
  }],
  ["EQUALITY", (g) => pen(g, 40, () => {
    arc(g, 256, 178, 148);
    path(g, [[256, 326], [256, 496]]);
    path(g, [[178, 416], [334, 416]]);
    path(g, [[190, 148], [322, 148]]);
    path(g, [[190, 212], [322, 212]]);
  })],
  ["BROKEN CHAIN", (g) => {
    g.save();
    g.translate(256, 256);
    g.rotate(-0.6);
    for (const s of [-1, 1]) {
      pen(g, 34, () => g.ellipse(s * 178, 0, 82, 50, 0, 0, T));
      // maillon ouvert
      pen(g, 34, () => {
        g.moveTo(s * 128, -4);
        g.lineTo(s * 74, -4);
      });
      pen(g, 34, () => path(g, [[s * 34, s * 38], [s * 74, s * 50], [s * 112, s * 30]]));
    }
    pen(g, 14, () => {
      for (const a of [-0.09, 0, 0.09]) for (const f of [0, 0.5]) path(g, [at(a + f, 66, 0, 0), at(a + f, 128, 0, 0)]);
    });
    g.restore();
  }],
  // trois spirales de Newgrange, vers 3200 avant notre ère
  ["TRISKELE", (g) => pen(g, 24, () => {
    for (let k = 0; k < 3; k++) {
      const [x, y] = at(k / 3, 124);
      for (let i = 0; i <= 120; i++) {
        const u = i / 120;
        const p = at(k / 3 + 0.5 + u * 2.6, 118 * (1 - u) + 4, x, y);
        i ? g.lineTo(...p) : g.moveTo(...p);
      }
    }
  })],
  // labyrinthe crétois : un seul chemin par sept couloirs, dans l'ordre 3 2 1 4 7 6 5, du bord au centre
  ["LABYRINTH", (g) => pen(g, 13, () => {
    const r = (c: number) => 238 - 27 * (c - 1);
    // chaque couloir s'arrête plus ou moins près de l'axe, pour que les demi-tours s'emboîtent
    const ways: [number, number, number][] = [[3, 0.03, 0.09], [2, 0.09, 0.09], [1, 0.09, 0.03], [4, 0.03, 0.03], [7, 0.03, 0.12], [6, 0.12, 0.08], [5, 0.08, 0.03]];
    let side = 1;
    g.moveTo(...at(0.5 - 0.03, 256));
    for (const [c, from, to] of ways) {
      const [a, b] = side > 0 ? [0.5 - from, -0.5 + to] : [-0.5 + from, 0.5 - to];
      g.lineTo(...at(a, r(c)));
      g.arc(256, 256, r(c), (a - 0.25) * T, (b - 0.25) * T, side > 0);
      side = -side;
    }
    g.lineTo(256, 256);
  })],
  // le serpent qui se mord la queue
  ["OUROBOROS", (g) => {
    fill(g, () => {
      for (let i = 0; i <= 160; i++) {
        const u = i / 160;
        const p = at(0.04 + u * 0.93, 186 + 8 + 30 * Math.sqrt(u));
        i ? g.lineTo(...p) : g.moveTo(...p);
      }
      for (let i = 160; i >= 0; i--) {
        const u = i / 160;
        g.lineTo(...at(0.04 + u * 0.93, 186 - 8 - 30 * Math.sqrt(u)));
      }
      g.closePath();
    });
    fill(g, () => {
      path(g, [at(0.955, 142), at(0.955, 232), at(0.995, 246), at(1.05, 214), at(1.062, 190), at(1.0, 188), at(1.056, 168), at(1.0, 140)], true);
      arc(g, ...at(0.99, 214), 9);
    }, "evenodd");
  }],
  ["YIN YANG", (g) => {
    pen(g, 14, () => arc(g, 256, 256, 226));
    fill(g, () => {
      g.arc(256, 256, 226, -Math.PI / 2, Math.PI / 2);
      g.arc(256, 369, 113, Math.PI / 2, -Math.PI / 2);
      g.arc(256, 143, 113, Math.PI / 2, -Math.PI / 2, true);
      arc(g, 256, 143, 34);
      arc(g, 256, 369, 34);
    }, "evenodd");
  }],
  ["ANKH", (g) => {
    pen(g, 42, () => g.ellipse(256, 142, 78, 108, 0, 0, T));
    fill(g, () => path(g, [[238, 244], [274, 244], [292, 492], [220, 492]], true));
    for (const s of [-1, 1]) fill(g, () => path(g, [[256, 256], [256 + s * 162, 236], [256 + s * 162, 304], [256, 284]], true));
  }],
  ["EYE", (g) => {
    pen(g, 24, () => {
      g.moveTo(28, 280);
      g.quadraticCurveTo(256, 60, 484, 280);
      g.quadraticCurveTo(256, 470, 28, 280);
    });
    pen(g, 20, () => arc(g, 256, 272, 82));
    fill(g, () => arc(g, 256, 272, 40));
    pen(g, 14, () => {
      for (let i = -5; i <= 5; i++) path(g, [at(i * 0.034, 262, 256, 380), at(i * 0.034, i % 2 ? 320 : 356, 256, 380)]);
    });
  }],
  // soleil des bois gravés : rayons droits et flammes en alternance
  ["SUN", (g) => {
    pen(g, 18, () => arc(g, 256, 256, 94));
    fill(g, () => arc(g, 256, 256, 62));
    for (let i = 0; i < 16; i++) {
      const a = i / 16;
      if (i % 2 === 0) fill(g, () => path(g, [at(a - 0.026, 118), at(a, 246), at(a + 0.026, 118)], true));
      else pen(g, 13, () => {
        for (let k = 0; k <= 24; k++) {
          const p = at(a + 0.014 * Math.sin((k / 24) * T * 1.5), 118 + (k / 24) * 104);
          k ? g.lineTo(...p) : g.moveTo(...p);
        }
      });
    }
  }],
  ["MOON", (g) => {
    const crescent = (x: number, r: number, way: number) => fill(g, () => {
      g.arc(x, 256, r, -Math.PI / 2, Math.PI / 2, way < 0);
      g.ellipse(x, 256, r * 0.45, r, 0, Math.PI / 2, -Math.PI / 2, way > 0);
    });
    pen(g, 16, () => arc(g, 256, 256, 98));
    fill(g, () => arc(g, 256, 256, 74));
    crescent(98, 92, -1);
    crescent(414, 92, 1);
  }],
  // le cercle dans le carré dans le triangle dans le cercle : la pierre philosophale
  ["PHILOSOPHER’S STONE", (g) => pen(g, 16, () => {
    arc(g, 256, 256, 236);
    path(g, polygon(3, 236), true);
    path(g, [[180, 222], [332, 222], [332, 374], [180, 374]], true);
    arc(g, 256, 298, 76);
  })],
  ["MERCURY", (g) => pen(g, 34, () => {
    arc(g, 256, 236, 98);
    arc(g, 256, 52, 88, 0.25, 0.75);
    path(g, [[256, 334], [256, 494]]);
    path(g, [[176, 414], [336, 414]]);
  })],
  ["SULFUR", (g) => pen(g, 34, () => {
    path(g, polygon(3, 176, 256, 200), true);
    path(g, [[256, 288], [256, 494]]);
    path(g, [[166, 392], [346, 392]]);
  })],
  ["BORROMEAN RINGS", (g) => {
    const c = polygon(3, 96, 256, 270);
    pen(g, 26, () => c.forEach(([x, y]) => arc(g, x, y, 138)));
    // chaque anneau passe sur le suivant : le dessous s'interrompt
    const over = g.globalCompositeOperation;
    c.forEach(([x, y], i) => {
      const a = i / 3 + 0.5;
      for (const [w, op] of [[54, "destination-out"], [26, over]] as const) {
        g.save();
        g.globalCompositeOperation = op as GlobalCompositeOperation;
        g.shadowBlur = 0;
        g.lineCap = "butt";
        pen(g, w, () => arc(g, x, y, 138, a - 0.17, a - 0.02));
        g.restore();
      }
    });
  }],
  ["WIND ROSE", (g) => {
    pen(g, 8, () => {
      arc(g, 256, 256, 168);
      arc(g, 256, 256, 150);
    });
    for (const [off, r, w] of [[0.125, 176, 46], [0, 246, 58]] as const)
      for (let k = 0; k < 4; k++) {
        const a = off + k / 4;
        fill(g, () => path(g, [[256, 256], at(a - 0.125, w), at(a, r)], true));
        pen(g, 7, () => path(g, [[256, 256], at(a, r), at(a + 0.125, w)], true));
      }
  }],
  // main négative des grottes ornées : la main reste en creux dans le pigment soufflé
  ["CAVE HAND", (g) => {
    let seed = 11;
    const luck = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 900; i++) {
      const r = 236 * Math.sqrt(luck());
      fill(g, () => arc(g, ...at(luck(), r), 3 + luck() * (r > 190 ? 5 : 13)));
    }
    g.save();
    g.globalCompositeOperation = "destination-out";
    g.shadowBlur = 0;
    g.lineCap = "round";
    fill(g, () => g.ellipse(262, 316, 74, 82, 0, 0, T));
    for (const [x, y, tx, ty, w] of [[206, 290, 172, 130, 38], [244, 270, 236, 84, 40], [284, 272, 302, 96, 39], [318, 296, 362, 156, 34], [216, 350, 108, 268, 42], [262, 380, 268, 500, 104]]) pen(g, w, () => path(g, [[x, y], [tx, ty]]));
    g.restore();
  }],
  ["TREE OF LIFE", (g) => {
    const grow = (x: number, y: number, a: number, len: number, wide: number, deep: number) => {
      const [u, v] = at(a, len, x, y);
      pen(g, wide, () => path(g, [[x, y], [u, v]]));
      if (deep) for (const d of [-0.075, 0.065]) grow(u, v, a + d * (1 + deep * 0.08), len * 0.78, wide * 0.68, deep - 1);
      else fill(g, () => arc(g, u, v, 8));
    };
    grow(256, 330, 0, 84, 30, 6);
    // les racines répondent aux branches
    for (const a of [0.36, 0.43, 0.5, 0.57, 0.64]) grow(256, 326, a, 62, 18, 2);
    pen(g, 10, () => arc(g, 256, 256, 242));
  }],
];

function sign(g: Pen, n: number): void {
  const k = (S * 0.84) / 512;
  g.translate(S * 0.08, S * 0.08);
  g.scale(k, k);
  g.lineJoin = "round";
  g.lineCap = "round";
  SIGNS[n][1](g);
}

/** Dessine un mot (`iword`), des paroles (`iparo`, dans `text`) ou un signe (`isign`) : trait en rouge, halo en vert. */
export function drawSheet(g: Pen, type: string, at: number, face: number, fonts = WORD_FONTS, text = ""): void {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-over";
  g.shadowBlur = 0;
  g.fillStyle = "#000";
  g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = "lighter";
  for (const pass of ["#0f0", "#f00"]) {
    g.save();
    g.fillStyle = g.strokeStyle = pass;
    if (pass === "#0f0") {
      g.shadowColor = "#0f0";
      g.shadowBlur = S * 0.07;
    }
    if (type === "iparo") word(g, text, face, fonts);
    else if (type === "iword") word(g, WORDS[at], face, fonts);
    else sign(g, at);
    g.restore();
  }
}
