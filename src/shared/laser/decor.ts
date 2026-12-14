/**
 * Décors gravés au trait pour la découpe laser : remplissages de surface (paroi de boîte, couvercle, plaque) en
 * polylignes, en millimètres, repère SVG (x vers la droite, y vers le bas). Partagés par les modèles de
 * `sonic-laser-pattern` (addon grbl) et par JSONata (`$laserDecor`) pour les artefacts qui dessinent leurs pièces.
 *
 * Les tissus (pied-de-poule, vichy…, `aplats`) sont des surfaces pleines deux tons (`decorSurfaces`, moteur dans
 * `weave.ts`) ; `outline.ts` donne la réserve qui arrête un décor au plus près d'un motif.
 *
 * Tout est déterministe (graine) et découpé au cadre ou au contour : rien ne déborde sur une encoche.
 */

import { WEAVES, hatchRings, isWeave, ringsArea, weaveRings, type Ring } from "./weave";

export type Pt = [number, number];
export type Polyline = Pt[];

export type DecorFamily = "artistes" | "classiques" | "tissus";
/** `aplats` : décor en surfaces gravées pleines (tissus deux tons), sinon au trait. */
export type DecorDef = { id: string; label: string; family: DecorFamily; description: string; aplats?: boolean };

export const DECORS: DecorDef[] = [
  { id: "deco", family: "artistes", label: "Art déco · éventails", description: "Éventails en quinconce, rayons et arcs concentriques." },
  { id: "wright", family: "artistes", label: "Frank Lloyd Wright · vitrail", description: "Meneaux doubles, bandeaux et petits carrés, comme un vitrail des Prairie Houses." },
  { id: "mondrian", family: "artistes", label: "Mondrian · grille", description: "Subdivision en rectangles, traits doubles, quelques cases hachurées." },
  { id: "riley", family: "artistes", label: "Bridget Riley · ondes", description: "Lignes ondulées serrées dont l'amplitude varie : effet optique." },
  { id: "albers", family: "artistes", label: "Anni Albers · tissage", description: "Natté : cases de trois fils, tour à tour couchés et debout." },
  { id: "chevrons", family: "classiques", label: "Chevrons", description: "Zigzags empilés." },
  { id: "hongrie", family: "classiques", label: "Point de Hongrie", description: "Parquet à bâtons rompus : colonnes de traits inclinés tour à tour." },
  { id: "losanges", family: "classiques", label: "Losanges", description: "Treillis de losanges étirés, comme un motif jacquard." },
  { id: "treillis", family: "classiques", label: "Treillis", description: "Croisillons à 45° en traits doubles." },
  { id: "ecailles", family: "classiques", label: "Écailles", description: "Demi-cercles en quinconce, comme des tuiles ou des écailles." },
  { id: "seigaiha", family: "classiques", label: "Vagues japonaises", description: "Seigaiha : arcs concentriques qui se recouvrent." },
  { id: "grecque", family: "classiques", label: "Frise grecque", description: "Méandres en bandes superposées." },
  { id: "hexagones", family: "classiques", label: "Nid d'abeille", description: "Pavage d'hexagones." },
  { id: "briques", family: "classiques", label: "Briques", description: "Appareil en panneresses, joints décalés d'une demi-brique." },
  { id: "pois", family: "classiques", label: "Pois", description: "Petits cercles en quinconce." },
  { id: "ogives", family: "classiques", label: "Ogives", description: "Arabesque en bulbes : courbes en S affrontées." },
  { id: "tricot", family: "classiques", label: "Mailles de tricot", description: "Colonnes de mailles en V, comme un jersey." },
  { id: "croix", family: "classiques", label: "Point de croix", description: "Petites croix en quinconce, comme une broderie." },
  { id: "pied-de-poule", family: "tissus", aplats: true, label: "Pied-de-poule", description: "Sergé deux tons : dents foncées et claires imbriquées." },
  { id: "prince-de-galles", family: "tissus", aplats: true, label: "Prince-de-Galles", description: "Carreaux de pied-de-poule et de petits carreaux en alternance." },
  { id: "vichy", family: "tissus", aplats: true, label: "Vichy", description: "Carreaux pleins, rayés et nus, comme une nappe." },
  { id: "ecossais", family: "tissus", aplats: true, label: "Écossais", description: "Tartan sergé : bandes larges et filets croisés." },
  { id: "tweed", family: "tissus", aplats: true, label: "Chevrons de tweed", description: "Arêtes de poisson : sergé dont la diagonale s'inverse." },
  { id: "damier", family: "tissus", aplats: true, label: "Damier", description: "Cases pleines et nues en alternance." },
  { id: "jacquard", family: "tissus", aplats: true, label: "Jacquard cœurs et étoiles", description: "Bandes de tricot norvégien : zigzags, cœurs, étoiles." },
];

export const DECOR_IDS = DECORS.map((d) => d.id);

export type DecorOptions = {
  /** Graine (Mondrian, variations). */
  seed?: number;
  /** Taille du module en mm (défaut propre à chaque décor, de 6 à 28). */
  pas?: number;
  /** Tissus : couleurs inversées (le fond gravé, le motif laissé nu). */
  inverse?: boolean;
};

const TAU = Math.PI * 2;

/** Arc (cx, cy) de rayon r entre deux angles (radians, sens trigonométrique, y vers le bas : angle négatif = vers le haut). */
function arc(cx: number, cy: number, r: number, a0: number, a1: number, n = 18): Polyline {
  const out: Polyline = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

function circle(cx: number, cy: number, r: number, n = 14): Polyline {
  return arc(cx, cy, r, 0, TAU, n);
}

const L = (a: number, b: number, c: number, d: number): Polyline => [[a, b], [c, d]];

/** Graine → suite pseudo-aléatoire (Park-Miller, comme le motif d'origine en JSONata). */
const lcg = (s: number) => (s * 16807) % 2147483647;

type Gen = (w: number, h: number, pas: number, seed: number) => Polyline[];

const GENS: Record<string, { pas: number; gen: Gen }> = {
  deco: {
    pas: 11,
    gen: (W, H, pas) => {
      const n = Math.max(1, Math.round(H / pas));
      const R = H / n;
      const nk = Math.ceil(W / (2 * R)) + 1;
      const ox = (W - 2 * R * (nk - 1)) / 2;
      const out: Polyline[] = [];
      for (let j = 0; j < n; j++)
        for (let k = -1; k <= nk; k++) {
          const cx = ox + k * 2 * R + (j % 2) * R, cy = H - j * R;
          if (cx + R < 0 || cx - R > W) continue;
          for (const f of [1, 0.66, 0.33]) out.push(arc(cx, cy, f * R, Math.PI, TAU));
          for (let i = 1; i <= 7; i++) {
            const a = Math.PI + (Math.PI * i) / 8;
            out.push(L(cx + 0.33 * R * Math.cos(a), cy + 0.33 * R * Math.sin(a), cx + 0.66 * R * Math.cos(a), cy + 0.66 * R * Math.sin(a)));
          }
        }
      return out;
    },
  },
  wright: {
    pas: 28,
    gen: (W, H, pas) => {
      const nc = Math.max(1, Math.round(W / pas));
      const P = W / nc, yb = 0.24 * H, yd = 0.84 * H, s = 2.4, hp = P / 2 - 1.2, ym = yb + 2.2 + 0.32 * (yd - yb);
      const out: Polyline[] = [L(0, yb, W, yb), L(0, yb + 2.2, W, yb + 2.2), L(0, yd, W, yd), L(0, yd - 2.2, W, yd - 2.2)];
      const sq = (x: number, y: number, dx: number, closed: boolean): Polyline => {
        const q: Polyline = [[x, y], [x + dx, y], [x + dx, y - s], [x, y - s]];
        return closed ? [...q, [x, y]] : q;
      };
      for (let i = 0; i < nc; i++) {
        const c = (i + 0.5) * P;
        out.push(L(c - 1.2, 0, c - 1.2, H), L(c + 1.2, 0, c + 1.2, H), L(c - P / 2, 0, c - P / 2, yb), L(c + P / 2, 0, c + P / 2, yb));
        out.push([[c - 1.2, ym], [c - 1.2 - hp, ym - hp * 0.8]], [[c + 1.2, ym], [c + 1.2 + hp, ym - hp * 0.8]]);
        out.push([[c - 1.2, ym + 4], [c - 1.2 - hp, ym + 4 - hp * 0.8]], [[c + 1.2, ym + 4], [c + 1.2 + hp, ym + 4 - hp * 0.8]]);
        out.push(sq(c - 4.5, yb - 3, -s, true), sq(c + 4.5, yb - 3, s, true));
        out.push(sq(c - 1.2, yd - 6, -s, false), sq(c + 1.2, yd - 6, s, false));
      }
      return out;
    },
  },
  mondrian: {
    pas: 34,
    gen: (W, H, pas, seed) => {
      const lines: number[][] = [];
      const cells: { c: number[]; s: number }[] = [];
      const min = pas, minS = (pas * 20) / 34, minH = (pas * 16) / 34;
      const cut = (a: number, b: number, c: number, d: number, s: number) => {
        const w = b - a, h = d - c, s1 = lcg(s), s2 = lcg(s1), f = 0.3 + (0.4 * (s1 % 1000)) / 1000;
        if ((w < min && h < min) || w < minS || h < minH || (w < 2 * min && h < 1.5 * min && s2 % 3 === 0)) {
          cells.push({ c: [a, b, c, d], s: lcg(lcg(s2)) });
          return;
        }
        if (w > h * 1.4 || (h <= w * 1.4 && s2 % 2 === 0)) {
          const x = a + w * f;
          lines.push([x, c, x, d]);
          cut(a, x, c, d, s1);
          cut(x, b, c, d, s2);
        } else {
          const y = c + h * f;
          lines.push([a, y, b, y]);
          cut(a, b, c, y, s1);
          cut(a, b, y, d, s2);
        }
      };
      cut(0, W, 0, H, seed * 7919 + 13);
      const out: Polyline[] = [];
      for (const l of lines) {
        if (l[0] === l[2]) out.push(L(l[0] - 0.7, l[1], l[2] - 0.7, l[3]), L(l[0] + 0.7, l[1], l[2] + 0.7, l[3]));
        else out.push(L(l[0], l[1] - 0.7, l[2], l[3] - 0.7), L(l[0], l[1] + 0.7, l[2], l[3] + 0.7));
      }
      cells.forEach((e, ix) => {
        if (ix % 5 !== 2 && ix % 7 !== 4) return;
        const [a0, b0, y0, y1] = [e.c[0] + 0.7, e.c[1] - 0.7, e.c[2] + 0.7, e.c[3] - 0.7];
        const sp = ix % 5 === 2 ? 0.6 : 1.3;
        const nh = Math.floor((y1 - y0) / sp);
        for (let i = 1; i <= nh; i++) out.push(L(a0, y0 + i * sp, b0, y0 + i * sp));
      });
      return out;
    },
  },
  riley: {
    pas: 2.8,
    gen: (W, H, pas) => {
      const Am = 2.2, st = 7 / 6, nx = Math.ceil(W / st);
      const A: number[] = [];
      for (let j = 0; j <= nx; j++) {
        const q = j % 6;
        const sgn = q === 0 || q === 3 ? 0 : q < 3 ? 0.8660254 : -0.8660254;
        A.push(Am * (0.15 + 0.85 * (0.5 - 0.5 * Math.cos((TAU * j * st) / (W / 2)))) * sgn);
      }
      const n = Math.max(1, Math.floor((H - 2 * Am) / pas));
      const out: Polyline[] = [];
      for (let i = 0; i <= n; i++) {
        const yi = Am + (i * (H - 2 * Am)) / n;
        out.push(A.map((v, j) => [Math.min(W, j * st), yi - v] as Pt));
      }
      return out;
    },
  },
  albers: {
    pas: 8,
    gen: (W, H, pas) => {
      const n = Math.max(1, Math.round(H / pas)), c = H / n;
      const nx = Math.max(1, Math.round(W / c)), cw = W / nx;
      const out: Polyline[] = [];
      for (let i = 0; i < n; i++)
        for (let j = 0; j < nx; j++) {
          const x = j * cw, y = i * c;
          for (let k = 0; k < 3; k++) {
            if ((i + j) % 2 === 0) out.push(L(x + 0.8, y + (c * (k + 0.5)) / 3, x + cw - 0.8, y + (c * (k + 0.5)) / 3));
            else out.push(L(x + (cw * (k + 0.5)) / 3, y + 0.8, x + (cw * (k + 0.5)) / 3, y + c - 0.8));
          }
        }
      return out;
    },
  },
  chevrons: {
    pas: 8,
    gen: (W, H, pas) => {
      const out: Polyline[] = [];
      const half = pas / 2;
      for (let y = -half; y <= H + half; y += half) {
        const row: Polyline = [];
        for (let x = -pas, k = 0; x <= W + pas; x += pas, k++) row.push([x, y + (k % 2 ? half : 0)]);
        out.push(row);
      }
      return out;
    },
  },
  hongrie: {
    pas: 8,
    gen: (W, H, pas) => {
      // colonnes de largeur pas, traits inclinés à 45° tour à tour, espacés de pas / 2
      const out: Polyline[] = [];
      const sp = pas / 2;
      for (let i = 0, x = 0; x < W; i++, x += pas) {
        const x1 = Math.min(W, x + pas);
        for (let y = -pas; y <= H + pas; y += sp) out.push(i % 2 ? L(x, y + pas, x1, y) : L(x, y, x1, y + pas));
        if (x > 0) out.push(L(x, 0, x, H));
      }
      return out;
    },
  },
  losanges: {
    pas: 12,
    gen: (W, H, pas) => {
      // losanges deux fois plus hauts que larges : traits de pente ±2
      const out: Polyline[] = [];
      const dx = pas, k = 2;
      for (let x0 = -H / k - dx; x0 <= W + dx; x0 += dx) {
        out.push(L(x0, 0, x0 + H / k, H));
        out.push(L(x0 + H / k, 0, x0, H));
      }
      // fil fin au centre de chaque losange (jacquard) : pointillé de petites croix
      for (let i = -1; i * dx <= W + dx; i++)
        for (let j = -1; (j * dx * k) / 2 <= H + dx; j++) {
          const cx = i * dx + (j % 2 ? dx / 2 : 0), cy = (j * dx * k) / 2;
          out.push(L(cx - 0.9, cy, cx + 0.9, cy), L(cx, cy - 0.9, cx, cy + 0.9));
        }
      return out;
    },
  },
  treillis: {
    pas: 10,
    gen: (W, H, pas) => {
      const out: Polyline[] = [];
      const e = 0.6;
      for (let c = -H - pas; c <= W + pas; c += pas)
        for (const o of [-e, e]) {
          out.push(L(c + o, 0, c + o + H, H));
          out.push(L(c + o + H, 0, c + o, H));
        }
      return out;
    },
  },
  ecailles: {
    pas: 10,
    gen: (W, H, pas) => {
      const r = pas / 2, out: Polyline[] = [];
      for (let j = 0, y = 0; y <= H + r; j++, y += r)
        for (let x = (j % 2 ? r : 0) - pas; x <= W + pas; x += pas) out.push(arc(x, y, r, 0, Math.PI, 12));
      return out;
    },
  },
  seigaiha: {
    pas: 12,
    gen: (W, H, pas) => {
      // rangées de demi-cercles concentriques tous les R / 2 ; la rangée du dessous passe devant (traits cachés retirés)
      const R = pas, out: Polyline[] = [];
      const rows: { y: number; xs: number[] }[] = [];
      for (let j = 0, y = H + R / 2; y >= -R / 2; j++, y -= R / 2) {
        const xs: number[] = [];
        for (let x = (j % 2 ? R : 0) - 2 * R; x <= W + 2 * R; x += 2 * R) xs.push(x);
        rows.push({ y, xs });
      }
      const hidden = (p: Pt, j: number) => {
        for (const k of [j - 1, j - 2]) {
          const r = rows[k];
          if (!r || p[1] > r.y) continue;
          for (const x of r.xs) if ((p[0] - x) ** 2 + (p[1] - r.y) ** 2 < R * R * 0.998) return true;
        }
        return false;
      };
      rows.forEach((r, j) => {
        for (const x of r.xs)
          for (const f of [1, 0.75, 0.5, 0.25]) {
            let cur: Polyline = [];
            for (const p of arc(x, r.y, f * R, Math.PI, TAU, 32)) {
              if (hidden(p, j)) {
                if (cur.length > 1) out.push(cur);
                cur = [];
              } else cur.push(p);
            }
            if (cur.length > 1) out.push(cur);
          }
      });
      return out;
    },
  },
  grecque: {
    pas: 4,
    gen: (W, H, pas) => {
      // bande de 4 modules de haut entre deux filets, méandre en crochet continu
      const u = pas, band = 6 * u, out: Polyline[] = [];
      const nb = Math.max(1, Math.floor((H + u) / band));
      for (let b = 0, y0 = (H - nb * band + u) / 2 + u; b < nb; b++, y0 += band) {
        out.push(L(0, y0 - u * 0.5, W, y0 - u * 0.5), L(0, y0 + 4.5 * u, W, y0 + 4.5 * u));
        const row: Polyline = [];
        for (let x = -4 * u; x <= W + 4 * u; x += 4 * u)
          row.push([x, y0 + 4 * u], [x, y0], [x + 3 * u, y0], [x + 3 * u, y0 + 2 * u], [x + u, y0 + 2 * u], [x + u, y0 + 4 * u]);
        out.push(row);
      }
      return out;
    },
  },
  hexagones: {
    pas: 7,
    gen: (W, H, pas) => {
      // hexagones à sommet en haut, côté `pas` : chaque case trace trois côtés (pas de trait en double)
      const s = pas, w = Math.sqrt(3) * s, out: Polyline[] = [];
      for (let j = -1, y = -s; y <= H + 2 * s; j++, y += 1.5 * s)
        for (let x = (j % 2 ? w / 2 : 0) - w; x <= W + w; x += w) {
          const P = (a: number): Pt => [x + s * Math.cos(a), y + s * Math.sin(a)];
          out.push([P(Math.PI / 6), P(Math.PI / 2), P((5 * Math.PI) / 6), P((7 * Math.PI) / 6)]);
        }
      return out;
    },
  },
  briques: {
    pas: 6,
    gen: (W, H, pas) => {
      const bh = pas, bw = 2.5 * pas, out: Polyline[] = [];
      for (let j = 0, y = 0; y < H; j++, y += bh) {
        if (y > 0) out.push(L(0, y, W, y));
        for (let x = j % 2 ? bw / 2 : bw; x < W; x += bw) out.push(L(x, y, x, Math.min(H, y + bh)));
      }
      return out;
    },
  },
  pois: {
    pas: 7,
    gen: (W, H, pas) => {
      const r = Math.max(0.6, pas * 0.18), out: Polyline[] = [];
      for (let j = 0, y = pas / 2; y <= H; j++, y += (pas * Math.sqrt(3)) / 2)
        for (let x = j % 2 ? pas : pas / 2; x <= W - r; x += pas) if (y - r >= 0 && y + r <= H && x - r >= 0) out.push(circle(x, y, r, 10));
      return out;
    },
  },
  ogives: {
    pas: 12,
    gen: (W, H, pas) => {
      // x = k·pas ± A·sin(π y / hauteur de bulbe) : deux familles qui forment des bulbes
      const A = pas / 2, hb = 1.6 * pas, out: Polyline[] = [];
      const n = Math.max(8, Math.ceil(H / 1.2));
      for (let x0 = -pas; x0 <= W + pas; x0 += pas)
        for (const sgn of [1, -1]) {
          const row: Polyline = [];
          for (let i = 0; i <= n; i++) {
            const y = (H * i) / n;
            row.push([x0 + sgn * A * Math.sin((Math.PI * y) / hb), y]);
          }
          out.push(row);
        }
      return out;
    },
  },
  tricot: {
    pas: 5,
    gen: (W, H, pas) => {
      // maille : deux jambes courbes en V, largeur pas, hauteur 0,8·pas, rangs décalés d'un demi-rang
      const w = pas, h = 0.8 * pas, out: Polyline[] = [];
      const leg = (cx: number, y: number, side: number): Polyline => {
        const pts: Polyline = [];
        for (let i = 0; i <= 6; i++) {
          const t = i / 6;
          pts.push([cx + side * (w / 2) * (1 - t) * (0.55 + 0.45 * Math.cos(Math.PI * t * 0.5)), y + h * 1.25 * t - 0.25 * h * Math.sin(Math.PI * t)]);
        }
        return pts;
      };
      for (let y = 0; y <= H; y += h)
        for (let cx = w / 2; cx <= W; cx += w) {
          out.push(leg(cx - 0.25, y, -1), leg(cx + 0.25, y, 1));
        }
      return out;
    },
  },
  croix: {
    pas: 6,
    gen: (W, H, pas) => {
      const c = pas * 0.28, out: Polyline[] = [];
      for (let j = 0, y = pas / 2; y <= H; j++, y += pas / 2)
        for (let x = j % 2 ? pas : pas / 2; x <= W; x += pas) out.push(L(x - c, y - c, x + c, y + c), L(x - c, y + c, x + c, y - c));
      return out;
    },
  },
};

/** Segment [a, b] découpé au rectangle (Liang–Barsky) : paramètres [t0, t1] ou null. */
function clipSeg(a: Pt, b: Pt, x0: number, y0: number, x1: number, y1: number): [number, number] | null {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]]) {
    if (p === 0) {
      if (q < 0) return null;
    } else {
      const r = q / p;
      if (p < 0) t0 = Math.max(t0, r);
      else t1 = Math.min(t1, r);
      if (t0 > t1) return null;
    }
  }
  return [t0, t1];
}

const lerpPt = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Polylignes découpées au rectangle [x0, x1] × [y0, y1] ; les morceaux trop courts sont retirés. */
export function clipToRect(lines: Polyline[], x0: number, y0: number, x1: number, y1: number): Polyline[] {
  const out: Polyline[] = [];
  for (const pl of lines) {
    let cur: Polyline = [];
    for (let i = 1; i < pl.length; i++) {
      const a = pl[i - 1], b = pl[i];
      const c = clipSeg(a, b, x0, y0, x1, y1);
      if (!c) {
        if (cur.length > 1) out.push(cur);
        cur = [];
        continue;
      }
      const p = lerpPt(a, b, c[0]), q = lerpPt(a, b, c[1]);
      if (c[0] > 0 || !cur.length) {
        if (cur.length > 1) out.push(cur);
        cur = [p];
      }
      cur.push(q);
      if (c[1] < 1) {
        if (cur.length > 1) out.push(cur);
        cur = [];
      }
    }
    if (cur.length > 1) out.push(cur);
  }
  return out.filter((pl) => length(pl) > 0.3);
}

function length(pl: Polyline): number {
  let s = 0;
  for (let i = 1; i < pl.length; i++) s += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]);
  return s;
}

function inPolygon(p: Pt, poly: Polyline): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Polylignes découpées à un polygone simple quelconque (contour d'une plaque, d'un disque). */
export function clipToPolygon(lines: Polyline[], poly: Polyline): Polyline[] {
  return clipPoly(lines, poly, true);
}

/** Polylignes privées de l'intérieur d'un polygone (réserve autour d'un médaillon, d'un texte). */
export function clipOutsidePolygon(lines: Polyline[], poly: Polyline): Polyline[] {
  return clipPoly(lines, poly, false);
}

/** Polygone d'un disque (`n` côtés), d'un rectangle à coins arrondis : pour découper ou réserver. */
export function circlePolygon(cx: number, cy: number, r: number, n = 48): Polyline {
  return Array.from({ length: n }, (_, i) => [cx + r * Math.cos((TAU * i) / n), cy + r * Math.sin((TAU * i) / n)] as Pt);
}
export function roundRectPolygon(x: number, y: number, w: number, h: number, r: number): Polyline {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  if (!rr) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const out: Polyline = [];
  const corners: [number, number, number][] = [[x + w - rr, y + rr, -Math.PI / 2], [x + w - rr, y + h - rr, 0], [x + rr, y + h - rr, Math.PI / 2], [x + rr, y + rr, Math.PI]];
  for (const [cx, cy, a0] of corners) for (let i = 0; i <= 6; i++) out.push([cx + rr * Math.cos(a0 + (Math.PI / 2) * (i / 6)), cy + rr * Math.sin(a0 + (Math.PI / 2) * (i / 6))]);
  return out;
}

function clipPoly(lines: Polyline[], poly: Polyline, keepInside: boolean): Polyline[] {
  const out: Polyline[] = [];
  const n = poly.length;
  for (const pl of lines) {
    let cur: Polyline = [];
    for (let i = 1; i < pl.length; i++) {
      const a = pl[i - 1], b = pl[i];
      const ts = [0, 1];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      for (let k = 0; k < n; k++) {
        const c = poly[k], d = poly[(k + 1) % n];
        const ex = d[0] - c[0], ey = d[1] - c[1];
        const den = dx * ey - dy * ex;
        if (Math.abs(den) < 1e-12) continue;
        const t = ((c[0] - a[0]) * ey - (c[1] - a[1]) * ex) / den;
        const u = ((c[0] - a[0]) * dy - (c[1] - a[1]) * dx) / den;
        if (t > 0 && t < 1 && u >= 0 && u <= 1) ts.push(t);
      }
      ts.sort((p, q) => p - q);
      for (let k = 1; k < ts.length; k++) {
        if (ts[k] - ts[k - 1] < 1e-9) continue;
        const p = lerpPt(a, b, ts[k - 1]), q = lerpPt(a, b, ts[k]);
        if (inPolygon(lerpPt(a, b, (ts[k - 1] + ts[k]) / 2), poly) === keepInside) {
          if (!cur.length) cur = [p];
          else {
            const last = cur[cur.length - 1];
            if (Math.hypot(last[0] - p[0], last[1] - p[1]) > 1e-6) {
              if (cur.length > 1) out.push(cur);
              cur = [p];
            }
          }
          cur.push(q);
        } else if (cur.length) {
          if (cur.length > 1) out.push(cur);
          cur = [];
        }
      }
    }
    if (cur.length > 1) out.push(cur);
  }
  return out.filter((pl) => length(pl) > 0.3);
}

/** Décor connu (sinon `deco`). */
export function decorId(id: unknown): string {
  const s = String(id ?? "").trim().toLowerCase();
  return s in GENS || isWeave(s) ? s : "deco";
}

/** Pas par défaut d'un décor (mm) : module d'un décor au trait, raccord d'un tissu. */
export function decorPas(id: string): number {
  const k = decorId(id);
  return isWeave(k) ? WEAVES[k].pas : GENS[k].pas;
}

/** Le décor est-il en aplats (tissu) ? Ses traits sont alors vides : voir `decorSurfaces`. */
export const decorHasSurfaces = (id: string) => isWeave(decorId(id)) && !isNone(id);
const isNone = (id: string) => id === "aucun" || id === "non" || id === "";

/** Remplit le rectangle [0, w] × [0, h] (mm, y vers le bas) avec le décor `id`. `aucun` / `non` : rien. */
export function decorFill(id: string, w: number, h: number, o: DecorOptions = {}): Polyline[] {
  if (isNone(id) || !(w > 1) || !(h > 1) || isWeave(decorId(id))) return [];
  const g = GENS[decorId(id)];
  const pas = Number.isFinite(o.pas) && (o.pas as number) > 0 ? Math.max(1, Math.min(80, o.pas as number)) : g.pas;
  const seed = Number.isFinite(o.seed) ? Math.floor(Math.abs(o.seed as number)) % 1000000 : 1;
  return clipToRect(g.gen(w, h, pas, seed), 0, 0, w, h).map((pl) => pl.map(([x, y]) => [round2(x), round2(y)] as Pt));
}

/** Remplit un contour quelconque (polygone simple, mm) avec le décor `id`, éventuellement rentré de `marge` mm (cadre). */
export function decorInPolygon(id: string, poly: Polyline, o: DecorOptions = {}): Polyline[] {
  if (poly.length < 3) return [];
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  const fill = decorFill(id, Math.max(...xs) - x0, Math.max(...ys) - y0, o).map((pl) => pl.map(([x, y]) => [x + x0, y + y0] as Pt));
  return clipToPolygon(fill, poly).map((pl) => pl.map(([x, y]) => [round2(x), round2(y)] as Pt));
}

const round2 = (v: number) => Math.round(v * 100) / 100;

/**
 * Aplats d'un décor tissu dans le rectangle [0, w] × [0, h] : contours fermés à remplir en pair-impair (gravure en
 * surface). Décor au trait : aucun aplat.
 */
export function decorSurfaces(id: string, w: number, h: number, o: DecorOptions = {}): Polyline[] {
  if (!decorHasSurfaces(id) || !(w > 1) || !(h > 1)) return [];
  return weaveRings(decorId(id), [[0, 0], [w, 0], [w, h], [0, h]], o);
}

/** Aplats d'un décor tissu dans un polygone (plaque arrondie, disque), hors des `reserves` (trous, médaillon). */
export function decorSurfacesIn(id: string, poly: Polyline, o: DecorOptions = {}, reserves: Polyline[] = []): Polyline[] {
  if (!decorHasSurfaces(id) || poly.length < 3) return [];
  return weaveRings(decorId(id), poly as Ring, o, reserves as Ring[]);
}

/** Hachures d'aplats (aperçu en volume, gravure au trait d'un aplat) : segments `[[x, y], [x, y]]`, écart `step` mm. */
export const surfaceHatch = (rings: Polyline[], step: number): Polyline[] => hatchRings(rings as Ring[], step);

/** Surface gravée par des aplats (mm²) : pour estimer une durée. */
export const surfaceArea = (rings: Polyline[]): number => ringsArea(rings as Ring[]);

/** Longueur totale gravée (mm) : pour estimer une durée. */
export function decorLength(lines: Polyline[]): number {
  return lines.reduce((s, pl) => s + length(pl), 0);
}
