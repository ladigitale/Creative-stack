import { a as e, n as t, s as n } from "./noise-BsKzUg1X.js";
// src/shared/monde/math.ts
var r = Math.PI / 180;
function i() {
	let e = /* @__PURE__ */ new Float32Array(16);
	return e[0] = e[5] = e[10] = e[15] = 1, e;
}
function a(e, t, n) {
	let r = t[0], i = t[1], a = t[2], o = t[3], s = t[4], c = t[5], l = t[6], u = t[7], d = t[8], f = t[9], p = t[10], m = t[11], h = t[12], g = t[13], _ = t[14], v = t[15];
	for (let t = 0; t < 4; t++) {
		let y = n[t * 4], b = n[t * 4 + 1], x = n[t * 4 + 2], S = n[t * 4 + 3];
		e[t * 4] = r * y + s * b + d * x + h * S, e[t * 4 + 1] = i * y + c * b + f * x + g * S, e[t * 4 + 2] = a * y + l * b + p * x + _ * S, e[t * 4 + 3] = o * y + u * b + m * x + v * S;
	}
	return e;
}
function o(e, t, n, r, i, a, o, s, c, l) {
	let u = Math.cos(i), d = Math.sin(i), f = Math.cos(a), p = Math.sin(a), m = Math.cos(o), h = Math.sin(o), g = u * m, _ = u * h, v = d * m, y = d * h;
	return e[0] = f * m * s, e[1] = (_ + v * p) * s, e[2] = (y - g * p) * s, e[3] = 0, e[4] = -f * h * c, e[5] = (g - y * p) * c, e[6] = (v + _ * p) * c, e[7] = 0, e[8] = p * l, e[9] = -d * f * l, e[10] = u * f * l, e[11] = 0, e[12] = t, e[13] = n, e[14] = r, e[15] = 1, e;
}
function s(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t ^= t >>> 16, t = Math.imul(t, 2246822507), t ^= t >>> 13, t = Math.imul(t, 3266489909), t ^= t >>> 16, t >>> 0;
}
var c = class {
	constructor(e) {
		this.s = s(String(e)) || 1;
	}
	next() {
		let e = this.s = this.s + 1831565813 | 0;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	}
	range(e, t) {
		return e + (t - e) * this.next();
	}
	int(e, t) {
		return Math.floor(this.range(e, t + 1));
	}
	pick(e) {
		return e[Math.min(e.length - 1, Math.floor(this.next() * e.length))];
	}
	chance(e) {
		return this.next() < e;
	}
};
function l(e) {
	let t = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(e.trim());
	if (!t) return null;
	let n = t[1];
	return n.length === 3 && (n = n[0] + n[0] + n[1] + n[1] + n[2] + n[2]), parseInt(n, 16);
}
// src/shared/sim/hair.ts
var u = [
	"longs",
	"courts",
	"frange",
	"queue",
	"herisses"
];
function d(e, t) {
	if (e == null || e === !1) return null;
	let n = e === !0 ? {} : typeof e == "string" ? { coupe: e } : e && typeof e == "object" ? e : {}, r = String(n.coupe ?? n.cut ?? "longs").toLowerCase().replace("é", "e"), i = u.includes(r) ? r : null;
	i || t(`cheveux : coupe « ${r} » inconnue (${u.join(", ")})`);
	let a = (e, t, n, r) => typeof e == "number" && Number.isFinite(e) ? Math.max(n, Math.min(r, e)) : t, o = i ?? "longs", s = o === "longs" ? .35 : o === "queue" ? .4 : o === "courts" ? .07 : o === "herisses" ? .09 : .12;
	return {
		count: Math.round(a(n.nombre ?? n.count, o === "queue" ? 40 : 90, 4, 400)),
		length: a(n.longueur ?? n.length, s, .01, 2),
		spread: a(n.variation ?? n.spread, .25, 0, 1),
		wave: a(n.ondulation ?? n.wave, .15, 0, 1),
		stiffness: a(n.raideur ?? n.stiffness, o === "herisses" ? .95 : o === "courts" ? .8 : .35, 0, 1),
		width: a(n.epaisseur ?? n.width, o === "herisses" ? .03 : o === "courts" ? .05 : .065, .003, .2),
		color: typeof n.couleur == "string" && /^#[0-9a-f]{6}$/i.test(n.couleur) ? n.couleur : "",
		cut: o,
		wind: a(n.vent ?? n.wind, 1, 0, 3)
	};
}
// src/shared/sim/soft.ts
var f = [
	"haut",
	"bas",
	"gauche",
	"droite",
	"avant",
	"arriere"
], p = {
	top: "haut",
	bottom: "bas",
	left: "gauche",
	right: "droite",
	front: "avant",
	back: "arriere",
	arrière: "arriere"
};
function m(e, t) {
	if (e == null || e === !1) return null;
	let n = e === !0 ? {} : typeof e == "string" ? { type: e } : e && typeof e == "object" ? e : {}, r = String(n.type ?? "tissu").toLowerCase(), i = r === "jupe" || r === "skirt" || r === "robe" || r === "tube" || r === "manche" ? "jupe" : r === "tissu" || r === "cloth" || r === "cape" || r === "drapeau" ? "tissu" : r === "chaine" || r === "chaîne" || r === "chain" || r === "corde" || r === "queue" || r === "meche" || r === "mèche" ? "chaine" : null;
	if (!i) return t(`souple : type « ${r} » inconnu (tissu, jupe, chaine)`), null;
	let a = String(n.attache ?? n.pin ?? "haut").toLowerCase(), o = f.includes(a) ? a : p[a];
	o || t(`souple : attache « ${a} » inconnue (${f.join(", ")})`);
	let s = (e, t, n, r) => typeof e == "number" && Number.isFinite(e) ? Math.max(n, Math.min(r, e)) : t;
	return {
		kind: i,
		pin: o ?? "haut",
		stiffness: s(n.rigidite ?? n.stiffness, .5, 0, 1),
		weight: s(n.poids ?? n.weight, 1, 0, 5),
		damping: s(n.amorti ?? n.damping, .08, 0, 1),
		wind: s(n.vent ?? n.wind, 1, 0, 3),
		collide: n.collision !== !1 && n.collide !== !1,
		segments: Math.round(s(n.segments, i === "chaine" ? 10 : 8, 2, 24)),
		...i === "jupe" && (n.evasement ?? n.flare) !== void 0 ? { flare: s(n.evasement ?? n.flare, 1, .2, 3) } : {},
		...i === "tissu" && (n.cintrage ?? n.curl) !== void 0 ? { curl: s(n.cintrage ?? n.curl, 0, -1, 1) } : {},
		...i === "tissu" && (n.plis ?? n.pleats) !== void 0 ? { pleats: s(n.plis ?? n.pleats, 0, 0, .2) } : {}
	};
}
// src/shared/monde/herbes.ts
var h = {
	herbe: {
		density: 220,
		height: [.35, .8],
		base: "#3d5f2a",
		tip: "#a4c25e",
		flowers: [],
		width: .035,
		sway: 1
	},
	ble: {
		density: 260,
		height: [.8, 1.15],
		base: "#8f7e3e",
		tip: "#e8cc72",
		flowers: [],
		width: .02,
		sway: .7
	},
	roseau: {
		density: 90,
		height: [1.4, 2.3],
		base: "#4f6230",
		tip: "#c4b878",
		flowers: [],
		width: .03,
		sway: .6
	},
	fleurs: {
		density: 180,
		height: [.25, .6],
		base: "#3f6a2c",
		tip: "#8fbf55",
		flowers: [
			"#f2d64b",
			"#e86a6a",
			"#f4f1ea",
			"#9b7fe0"
		],
		width: .03,
		sway: 1.1
	},
	gazon: {
		density: 600,
		height: [.06, .14],
		base: "#3f6f2e",
		tip: "#86b950",
		flowers: [],
		width: .025,
		sway: .4
	}
}, g = {
	grass: "herbe",
	herbes: "herbe",
	wheat: "ble",
	blé: "ble",
	champ: "ble",
	reeds: "roseau",
	roseaux: "roseau",
	flowers: "fleurs",
	prairie: "fleurs",
	lawn: "gazon",
	pelouse: "gazon"
}, _ = (e) => typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e), v = (e, t, n, r) => typeof e == "number" && Number.isFinite(e) ? Math.max(n, Math.min(r, e)) : t;
function y(e, t) {
	if (e == null || e === !1) return [];
	let n = Array.isArray(e) ? e : [e], r = [];
	return n.slice(0, 16).forEach((e, n) => {
		let i = `herbes.${n}`, a = e && typeof e == "object" ? e : null;
		if (!a) return;
		let o = String(a.type ?? a.kind ?? "herbe").toLowerCase(), s = h[o] ? o : g[o];
		if (!s) {
			t.push({
				path: i,
				message: `herbe « ${o} » inconnue (${Object.keys(h).join(", ")})`
			});
			return;
		}
		let c = h[s], l = a.zone, u = null, d = null;
		if (Array.isArray(l) && l.length === 4 && l.every((e) => typeof e == "number" && Number.isFinite(e))) {
			let [e, t, n, r] = l;
			u = [
				Math.min(e, n),
				Math.min(t, r),
				Math.max(e, n),
				Math.max(t, r)
			];
		} else Array.isArray(l) && l.length >= 3 && l.every((e) => Array.isArray(e) && e.length >= 2 && typeof e[0] == "number" && typeof e[1] == "number") && (d = l.slice(0, 64).map((e) => [e[0], e[1]]), u = [
			Math.min(...d.map((e) => e[0])),
			Math.min(...d.map((e) => e[1])),
			Math.max(...d.map((e) => e[0])),
			Math.max(...d.map((e) => e[1]))
		]);
		if (!u || u[2] - u[0] <= 0 || u[3] - u[1] <= 0) {
			t.push({
				path: `${i}.zone`,
				message: "zone attendue : [x0, z0, x1, z1] ou [[x, z], …] (mètres)"
			});
			return;
		}
		let f = a.hauteur ?? a.height, p = Array.isArray(f) && f.length >= 2 ? [v(f[0], c.height[0], .02, 6), v(f[1], c.height[1], .02, 6)] : typeof f == "number" ? [v(f, .5, .02, 6) * .8, v(f, .5, .02, 6) * 1.1] : c.height, m = a.fleurs ?? a.flowers;
		r.push({
			kind: s,
			rect: u,
			poly: d,
			density: v(a.densite ?? a.density, c.density, 1, 3e3),
			height: [Math.min(p[0], p[1]), Math.max(p[0], p[1])],
			base: _(a.pied ?? a.base) ? a.pied ?? a.base : c.base,
			tip: _(a.pointe ?? a.tip) ? a.pointe ?? a.tip : c.tip,
			flowers: Array.isArray(m) ? m.filter(_).slice(0, 8) : c.flowers,
			width: v(a.largeur ?? a.width, c.width, .005, .3),
			sway: v(a.souplesse ?? a.sway, c.sway, 0, 2),
			bend: a.plie !== !1 && a.bend !== !1,
			clear: a.degage !== !1 && a.clear !== !1,
			seed: typeof (a.graine ?? a.seed) == "number" ? a.graine ?? a.seed : n * 7919 + 13
		});
	}), r;
}
// src/shared/monde/ambiance.ts
var b = {
	saturation: 1,
	contrast: 1,
	brightness: 1,
	tint: "",
	bw: 0,
	sepia: 0,
	grain: 0,
	vignette: 0,
	pixel: 0,
	posterize: 0,
	silhouette: 0,
	outline: 0,
	outlineColor: "#111111",
	bloom: 0,
	bloomThreshold: .75,
	aberration: 0,
	scanlines: 0,
	paint: 0,
	dither: 0,
	occlusion: 0
}, x = {
	intensite: 1.1,
	couleur: "#ffffff",
	hauteur: 55,
	azimut: 53,
	ambiante: .55,
	couleurAmbiante: "#ffffff"
}, S = {
	realiste: {
		arrondi: .006,
		look: "doux",
		environnement: "exterieur",
		ciel: "#c9d6df",
		brume: .12,
		style: {
			shading: "lit",
			outline: 0,
			outlineStrength: 0,
			brush: 0,
			grain: 0,
			paper: 0,
			vignette: 0,
			texture: .5,
			matieres: {
				metal: "metal",
				leather: "cuir"
			}
		},
		lumiere: {
			intensite: 2.2,
			couleur: "#fff4e6",
			hauteur: 42,
			ambiante: .35,
			couleurAmbiante: "#c8d6e6"
		},
		grade: {
			occlusion: .6,
			saturation: .92,
			contrast: 1.08,
			vignette: .2,
			grain: .03,
			bloom: .1
		}
	},
	militaire: {
		arrondi: .005,
		look: "doux",
		environnement: "exterieur",
		ciel: "#b9bfb6",
		brume: .25,
		palette: {
			sol: "#8a7d62",
			metal: "#4a4f52",
			accent: "#5c6640",
			maillot: "#5d6448",
			short: "#6b6a55",
			chaussure: "#3b342b",
			pierre: "#8e8a80",
			bois: "#6d5a44",
			feuillage: "#5a6340"
		},
		style: {
			shading: "lit",
			outline: 0,
			outlineStrength: 0,
			brush: 0,
			grain: .05,
			paper: 0,
			vignette: .2,
			texture: .7,
			chroma: .6,
			matieres: {
				metal: "brosse",
				leather: "cuir"
			}
		},
		lumiere: {
			intensite: 2.4,
			couleur: "#fff0dc",
			hauteur: 35,
			azimut: 120,
			ambiante: .3,
			couleurAmbiante: "#b8c2c8"
		},
		grade: {
			occlusion: .7,
			saturation: .62,
			contrast: 1.18,
			tint: "#e6e0c8",
			vignette: .38,
			grain: .08,
			bloom: .12,
			bloomThreshold: .8
		}
	},
	cartoon: {
		arrondi: .02,
		look: "toon",
		environnement: "aucun",
		ciel: "#7fc8ff",
		brume: 0,
		palette: {
			sol: "#62c26a",
			accent: "#ff5a36",
			maillot: "#ff3d3d",
			short: "#2f6bff",
			pierre: "#b8b2a8",
			bois: "#b0703a",
			feuillage: "#3fb84a",
			eau: "#2fb4ff"
		},
		style: {
			preset: "bd",
			outline: 0,
			outlineStrength: 0
		},
		lumiere: {
			intensite: 1.5,
			hauteur: 60,
			ambiante: .75
		},
		grade: {
			occlusion: .3,
			saturation: 1.3,
			contrast: 1.05,
			outlineColor: "#1c1c28",
			bloom: .08
		}
	},
	jouet: {
		arrondi: .035,
		look: "brillant",
		environnement: "studio",
		ciel: "#bfe3ff",
		brume: 0,
		finish: "plastique",
		palette: {
			sol: "#7ccf6a",
			accent: "#ffcf2e",
			maillot: "#ff4a4a",
			short: "#3b7bff"
		},
		style: {
			preset: "doux",
			matieres: {
				cloth1: "plastique",
				cloth2: "plastique",
				cloth3: "plastique",
				leather: "plastique",
				skin: "plastique",
				hair: "plastique"
			}
		},
		lumiere: {
			intensite: 1.6,
			hauteur: 58,
			ambiante: .65
		},
		grade: {
			occlusion: .4,
			saturation: 1.22,
			contrast: 1.04,
			brightness: 1.03,
			vignette: .12
		}
	},
	cyber: {
		arrondi: .004,
		look: "brillant",
		environnement: "exterieur",
		ciel: "#07060f",
		brume: .35,
		finish: "laque",
		palette: {
			sol: "#1b1a2a",
			metal: "#3a3d55",
			accent: "#ff2fb4",
			eau: "#26e0ff",
			pierre: "#2c2b3d",
			blanc: "#d8e6ff"
		},
		style: {
			preset: "neon",
			matieres: {
				metal: "chrome",
				cloth1: "laque",
				leather: "cuir"
			}
		},
		lumiere: {
			intensite: 1.4,
			couleur: "#ff5fd0",
			hauteur: 25,
			azimut: -60,
			ambiante: .55,
			couleurAmbiante: "#5a4ab0"
		},
		grade: {
			occlusion: .4,
			saturation: 1.25,
			contrast: 1.15,
			tint: "#e0d4ff",
			outlineColor: "#36e6ff",
			bloom: .9,
			bloomThreshold: .5,
			aberration: .35,
			scanlines: .2,
			vignette: .4,
			grain: .04
		}
	},
	alien: {
		arrondi: .02,
		look: "doux",
		environnement: "exterieur",
		ciel: "#3a2466",
		brume: .22,
		palette: {
			sol: "#2b2040",
			feuillage: "#36e0b0",
			accent: "#ff4fd8",
			pierre: "#4a3a66",
			eau: "#5af0ff",
			peau: "#8de6c0",
			bois: "#5a3d70"
		},
		style: {
			preset: "neon",
			palette: "abysses"
		},
		lumiere: {
			intensite: 1.5,
			couleur: "#7affd4",
			hauteur: 28,
			ambiante: .65,
			couleurAmbiante: "#8a5acc"
		},
		grade: {
			occlusion: .4,
			saturation: 1.2,
			contrast: 1.1,
			tint: "#d8fff0",
			bloom: .7,
			bloomThreshold: .6,
			aberration: .18,
			vignette: .4
		}
	},
	silhouette: {
		arrondi: 0,
		look: "toon",
		environnement: "aucun",
		ciel: "#d9d7cf",
		brume: .5,
		style: {
			shading: "flat",
			outline: 0,
			outlineStrength: 0,
			chroma: 0
		},
		lumiere: {
			intensite: .6,
			ambiante: .9
		},
		grade: {
			silhouette: 1,
			saturation: 0,
			grain: .14,
			vignette: .65,
			contrast: 1.1,
			bloom: .25,
			bloomThreshold: .7
		}
	},
	noir: {
		arrondi: .006,
		look: "doux",
		environnement: "aucun",
		ciel: "#2b2b2b",
		brume: .2,
		style: {
			shading: "lit",
			outline: 0,
			outlineStrength: 0,
			chroma: 0,
			grain: .2,
			vignette: .5
		},
		lumiere: {
			intensite: 3,
			couleur: "#ffffff",
			hauteur: 22,
			azimut: 70,
			ambiante: .22
		},
		grade: {
			occlusion: .5,
			bw: 1,
			contrast: 1.35,
			grain: .1,
			vignette: .5,
			bloom: .2,
			bloomThreshold: .8
		}
	},
	voxel: {
		arrondi: 0,
		look: "toon",
		environnement: "aucun",
		ciel: "#9fd8ff",
		brume: 0,
		palette: {
			sol: "#6fbf52",
			accent: "#ffb43a",
			pierre: "#a8a29a",
			bois: "#9c6a3c",
			feuillage: "#4fae3c",
			eau: "#3aa0ff"
		},
		style: "pixel",
		lumiere: {
			intensite: 1.3,
			hauteur: 65,
			azimut: 30,
			ambiante: .8
		},
		grade: {
			occlusion: .5,
			pixel: 4,
			posterize: 7,
			saturation: 1.18
		}
	},
	retro: {
		arrondi: 0,
		facettes: !0,
		look: "doux",
		environnement: "aucun",
		ciel: "#5a6a8a",
		brume: .45,
		style: "lowpoly",
		lumiere: {
			intensite: 1.4,
			ambiante: .45
		},
		grade: {
			occlusion: .3,
			pixel: 3,
			posterize: 12,
			saturation: 1,
			contrast: 1.08,
			scanlines: .12,
			vignette: .25
		}
	},
	horreur: {
		arrondi: .006,
		look: "doux",
		environnement: "aucun",
		ciel: "#5e6a5c",
		brume: .4,
		palette: {
			sol: "#3a3a30",
			bois: "#4a3a2c",
			feuillage: "#3c4a34",
			pierre: "#555449"
		},
		style: {
			preset: "brume",
			chroma: .4
		},
		lumiere: {
			intensite: .9,
			couleur: "#d8e0ff",
			hauteur: 18,
			ambiante: .3
		},
		grade: {
			occlusion: .6,
			saturation: .35,
			contrast: 1.05,
			brightness: 1.2,
			tint: "#c4d2b6",
			grain: .16,
			vignette: .7,
			aberration: .1
		}
	},
	western: {
		arrondi: .008,
		look: "doux",
		environnement: "exterieur",
		ciel: "#f2c890",
		brume: .2,
		palette: {
			sol: "#c49a62",
			bois: "#8a5a34",
			pierre: "#b88f68",
			feuillage: "#8a8a4a"
		},
		style: "desert",
		lumiere: {
			intensite: 2.4,
			couleur: "#ffd6a0",
			hauteur: 30,
			azimut: 80,
			ambiante: .35,
			couleurAmbiante: "#e8c8a0"
		},
		grade: {
			occlusion: .5,
			sepia: .45,
			contrast: 1.12,
			grain: .1,
			vignette: .35
		}
	},
	pastel: {
		arrondi: .025,
		look: "doux",
		environnement: "studio",
		ciel: "#f5e6ef",
		brume: .1,
		style: "doux",
		lumiere: {
			intensite: 1.2,
			ambiante: .8
		},
		grade: {
			occlusion: .3,
			saturation: .75,
			contrast: .9,
			brightness: 1.06,
			vignette: .1
		}
	},
	tableau: {
		arrondi: .015,
		look: "doux",
		environnement: "exterieur",
		ciel: "#e9d9b8",
		brume: .15,
		style: "gouache",
		lumiere: {
			intensite: 1.8,
			couleur: "#fff0d8",
			hauteur: 38,
			ambiante: .55,
			couleurAmbiante: "#d8d0e8"
		},
		grade: {
			occlusion: .4,
			paint: 5,
			dither: .35,
			posterize: 8,
			saturation: 1.12,
			contrast: 1.05,
			vignette: .22
		}
	},
	onirique: {
		arrondi: .025,
		look: "doux",
		environnement: "exterieur",
		ciel: "#c8b8f0",
		brume: .45,
		style: "aquarelle",
		lumiere: {
			intensite: 1.3,
			couleur: "#ffe6f2",
			hauteur: 35,
			ambiante: .7,
			couleurAmbiante: "#d8c8ff"
		},
		grade: {
			occlusion: .3,
			saturation: .9,
			brightness: 1.05,
			bloom: .55,
			bloomThreshold: .6,
			vignette: .3,
			aberration: .08
		}
	}
}, C = {
	realistic: "realiste",
	réaliste: "realiste",
	fps: "militaire",
	guerre: "militaire",
	military: "militaire",
	cartoon: "cartoon",
	dessin: "cartoon",
	karting: "cartoon",
	toy: "jouet",
	plastique: "jouet",
	neon: "cyber",
	néon: "cyber",
	cyberpunk: "cyber",
	extraterrestre: "alien",
	extraterrestres: "alien",
	"contre-jour": "silhouette",
	ombre: "silhouette",
	"film-noir": "noir",
	polar: "noir",
	pixel: "voxel",
	cubes: "voxel",
	"32bits": "retro",
	rétro: "retro",
	horror: "horreur",
	"far-west": "western",
	reve: "onirique",
	rêve: "onirique",
	peinture: "tableau",
	painting: "tableau"
}, w = (e) => typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e), T = (e, t, n, r) => typeof e == "number" && Number.isFinite(e) ? Math.max(n, Math.min(r, e)) : t;
function E(e, t = {}) {
	let n = e && typeof e == "object" ? e : {}, r = {
		...b,
		...t
	};
	return {
		saturation: T(n.saturation, r.saturation, 0, 3),
		contrast: T(n.contraste ?? n.contrast, r.contrast, .2, 3),
		brightness: T(n.luminosite ?? n.brightness, r.brightness, .2, 3),
		tint: w(n.teinte ?? n.tint) ? n.teinte ?? n.tint : r.tint,
		bw: T(n.noirEtBlanc ?? n.bw, r.bw, 0, 1),
		sepia: T(n.sepia, r.sepia, 0, 1),
		grain: T(n.grain, r.grain, 0, 1),
		vignette: T(n.vignette, r.vignette, 0, 1),
		pixel: T(n.pixel, r.pixel, 0, 32),
		posterize: T(n.niveaux ?? n.posterize, r.posterize, 0, 64),
		silhouette: T(n.silhouette, r.silhouette, 0, 1),
		outline: T(n.contours ?? n.outline, r.outline, 0, 1),
		outlineColor: w(n.couleurContours ?? n.outlineColor) ? n.couleurContours ?? n.outlineColor : r.outlineColor,
		bloom: T(n.halo ?? n.bloom, r.bloom, 0, 2),
		bloomThreshold: T(n.seuilHalo ?? n.bloomThreshold, r.bloomThreshold, 0, 1),
		aberration: T(n.aberration, r.aberration, 0, 1),
		scanlines: T(n.lignes ?? n.scanlines, r.scanlines, 0, 1),
		paint: T(n.peinture ?? n.paint, r.paint, 0, 12),
		dither: n.tramage === !0 ? .6 : T(n.tramage ?? n.dither, r.dither, 0, 1),
		occlusion: T(n.occlusion ?? n.ssao, r.occlusion, 0, 1)
	};
}
function D(e, t = {}) {
	let n = e && typeof e == "object" ? e : {}, r = {
		...x,
		...t
	};
	return {
		intensite: T(n.intensite, r.intensite, 0, 20),
		couleur: w(n.couleur) ? n.couleur : r.couleur,
		hauteur: T(n.hauteur, r.hauteur, -10, 90),
		azimut: T(n.azimut, r.azimut, -360, 360),
		ambiante: T(n.ambiante, r.ambiante, 0, 5),
		couleurAmbiante: w(n.couleurAmbiante) ? n.couleurAmbiante : r.couleurAmbiante
	};
}
function O(e, t) {
	if (e == null || e === "" || e === !1) return null;
	let n = typeof e == "string" ? { base: e } : e && typeof e == "object" ? e : {}, r = String(n.base ?? n.nom ?? "").trim().toLowerCase(), i = r ? S[r] ? r : C[r] ?? "" : "";
	if (r && !i && (t(`ambiance « ${r} » inconnue (${Object.keys(S).join(", ")})`), typeof e == "string")) return null;
	let a = i ? S[i] : {
		lumiere: {},
		grade: {}
	};
	return {
		name: i || "perso",
		look: [
			"doux",
			"toon",
			"brillant"
		].includes(String(n.look)) ? n.look : a.look,
		environnement: [
			"studio",
			"exterieur",
			"aucun"
		].includes(String(n.environnement)) ? n.environnement : a.environnement,
		ciel: w(n.ciel) ? n.ciel : a.ciel,
		brume: typeof n.brume == "number" ? T(n.brume, 0, 0, 1) : a.brume,
		finish: typeof n.finish == "string" ? n.finish : a.finish,
		palette: {
			...a.palette ?? {},
			...n.palette && typeof n.palette == "object" ? Object.fromEntries(Object.entries(n.palette).filter(([, e]) => w(e))) : {}
		},
		style: n.style ?? a.style,
		texture: typeof n.texture == "string" ? n.texture : a.texture,
		arrondi: typeof n.arrondi == "number" ? Math.max(0, Math.min(.5, n.arrondi)) : a.arrondi,
		facettes: typeof n.facettes == "boolean" ? n.facettes : a.facettes,
		lumiere: n.lumiere && typeof n.lumiere == "object" ? D(n.lumiere, a.lumiere) : a.lumiere,
		grade: n.etalonnage && typeof n.etalonnage == "object" ? E(n.etalonnage, a.grade) : a.grade
	};
}
// src/shared/monde/physique.ts
var k = {
	dynamic: "dynamic",
	dynamique: "dynamic",
	static: "static",
	statique: "static",
	fixe: "static",
	kinematic: "kinematic",
	cinematique: "kinematic",
	cinématique: "kinematic"
}, A = {
	hinge: "hinge",
	charniere: "hinge",
	charnière: "hinge",
	ball: "ball",
	rotule: "ball",
	fixed: "fixed",
	fixe: "fixed",
	soude: "fixed",
	slider: "slider",
	glissiere: "slider",
	glissière: "slider",
	spring: "spring",
	ressort: "spring",
	rope: "rope",
	corde: "rope"
}, j = (e, t, n = -Infinity, r = Infinity) => typeof e == "number" && Number.isFinite(e) ? Math.max(n, Math.min(r, e)) : t, M = (e) => Array.isArray(e) && e.length >= 3 && e.slice(0, 3).every((e) => typeof e == "number" && Number.isFinite(e)) ? [
	e[0],
	e[1],
	e[2]
] : null, N = (e) => {
	let t = Array.isArray(e) ? e.map((e) => String(e).toLowerCase().replace(/^r/, "")) : typeof e == "string" ? e.toLowerCase().replace(/r/g, "").split("") : [];
	return [
		t.includes("x"),
		t.includes("y"),
		t.includes("z")
	];
};
function ee(e, t, n) {
	if (e == null || e === !1) return null;
	let r = typeof e == "string" ? { type: e } : e === !0 ? { type: "dynamic" } : e && typeof e == "object" ? e : {}, i = String(r.type ?? r.kind ?? r.body ?? r.corps ?? "dynamic").toLowerCase(), a = k[i];
	if (!a) return n.push({
		path: t,
		message: `corps « ${i} » inconnu (dynamique, statique, cinematique)`
	}), null;
	let o = String(r.forme ?? r.shape ?? "auto").toLowerCase(), s = o === "boite" || o === "box" ? "boite" : o === "sphere" || o === "ball" ? "sphere" : o === "capsule" ? "capsule" : o === "cylindre" || o === "cylinder" ? "cylindre" : o === "enveloppe" || o === "hull" ? "enveloppe" : "auto";
	return {
		kind: a,
		mass: j(r.masse ?? r.mass, 0, 0, 1e6),
		density: j(r.densite ?? r.density, 500, 1, 5e4),
		friction: j(r.friction, .6, 0, 4),
		restitution: j(r.rebond ?? r.restitution, .1, 0, 1),
		damping: j(r.amorti ?? r.damping, .05, 0, 50),
		angularDamping: j(r.amortiRotation ?? r.angularDamping, .1, 0, 50),
		gravity: j(r.gravite ?? r.gravity, 1, -10, 10),
		ccd: r.ccd === !0 || r.rapide === !0,
		lockRot: N(r.bloqueRotation ?? r.lockRotation),
		lockPos: N(r.bloquePosition ?? r.lockPosition),
		shape: s,
		vel: M(r.vitesse ?? r.vel) ?? [
			0,
			0,
			0
		],
		sleep: r.sommeil !== !1 && r.sleep !== !1
	};
}
function te(e, t) {
	if (e == null || e === !1) return null;
	let n = e && typeof e == "object" ? e : {}, r = M(n.gravite ?? n.gravity), i = [], a = n.liaisons ?? n.joints;
	return Array.isArray(a) && a.slice(0, 200).forEach((e, n) => {
		let r = `physics.joints.${n}`, a = e && typeof e == "object" ? e : null;
		if (!a) return;
		let o = String(a.type ?? a.kind ?? "").toLowerCase(), s = A[o];
		if (!s) {
			t.push({
				path: r,
				message: `liaison « ${o} » inconnue (charniere, rotule, fixe, glissiere, ressort, corde)`
			});
			return;
		}
		let c = typeof a.a == "string" ? a.a : "";
		if (!c) {
			t.push({
				path: r,
				message: "liaison sans corps « a »"
			});
			return;
		}
		let l = Array.isArray(a.butees ?? a.limits) ? a.butees ?? a.limits : null, u = a.moteur ?? a.motor, d = u && typeof u == "object" ? u : null, f = M(a.axe ?? a.axis) ?? [
			0,
			1,
			0
		], p = Math.hypot(f[0], f[1], f[2]) || 1;
		i.push({
			a: c,
			b: typeof a.b == "string" ? a.b : "",
			kind: s,
			at: M(a.at),
			axis: [
				f[0] / p,
				f[1] / p,
				f[2] / p
			],
			limits: l && typeof l[0] == "number" && typeof l[1] == "number" ? [Math.min(l[0], l[1]), Math.max(l[0], l[1])] : null,
			motor: d ? {
				speed: j(d.vitesse ?? d.speed, 0),
				force: j(d.force, 50, 0, 1e7)
			} : null,
			length: j(a.longueur ?? a.length, -1, 0, 1e3),
			stiffness: j(a.raideur ?? a.stiffness, 200, 0, 1e7),
			damping: j(a.amorti ?? a.damping, 5, 0, 1e6),
			collide: a.choc === !0 || a.collide === !0
		});
	}), {
		gravity: r ?? [
			0,
			-9.81,
			0
		],
		ground: (n.sol ?? n.ground) !== !1,
		contactMin: j(n.contactMin, .5, 0, 1e6),
		step: 1 / j(n.frequence ?? n.hz, 60, 20, 240),
		joints: i,
		paused: (n.pause ?? n.paused) === !0,
		detail: ((e) => e === "simple" || e === "fin" ? e : "auto")(n.detail ?? n.lod)
	};
}
// src/shared/monde/presets.ts
var P = (e, t, n) => typeof e == "string" && t.includes(e) ? e : n.pick(t), F = (e, t, n, r) => typeof e == "number" && Number.isFinite(e) ? Math.max(t, Math.min(n, e)) : r.range(t, n), I = (e, t, n) => typeof e == "boolean" ? e : n.chance(t), L = (e) => Math.round(e * 1e3) / 1e3, ne = (e) => typeof e == "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e), R = (e) => e.map(L), re = {
	humain: {
		oreilles: "humaines",
		museau: 0,
		queue: "aucune",
		cornes: "aucune",
		yeux: "ronds",
		peau: [
			"#f2c29b",
			"#e0ac82",
			"#a66a45",
			"#7a4a2b",
			"#f5d0b5"
		]
	},
	chat: {
		oreilles: "pointues",
		museau: .35,
		queue: "longue",
		cornes: "aucune",
		cheveux: "aucun",
		yeux: "amande",
		peau: [
			"#f59e0b",
			"#9ca3af",
			"#f8fafc",
			"#1f2937",
			"#d6a36b"
		]
	},
	renard: {
		oreilles: "pointues",
		museau: .8,
		queue: "touffue",
		cornes: "aucune",
		cheveux: "aucun",
		yeux: "amande",
		peau: [
			"#ea580c",
			"#c2410c",
			"#e5e7eb"
		]
	},
	ours: {
		oreilles: "rondes",
		museau: .55,
		queue: "courte",
		cornes: "aucune",
		cheveux: "aucun",
		yeux: "ronds",
		peau: [
			"#7c4a2b",
			"#a16207",
			"#f1f5f9",
			"#292524"
		]
	},
	lapin: {
		oreilles: "longues",
		museau: .25,
		queue: "courte",
		cornes: "aucune",
		cheveux: "aucun",
		yeux: "grands",
		peau: [
			"#f1f5f9",
			"#d6d3d1",
			"#a8a29e",
			"#fbcfe8"
		]
	},
	dino: {
		oreilles: "aucune",
		museau: .9,
		queue: "longue",
		cornes: "petites",
		cheveux: "crete",
		yeux: "ronds",
		peau: [
			"#22c55e",
			"#84cc16",
			"#14b8a6",
			"#a855f7"
		]
	},
	monstre: {
		oreilles: "aucune",
		museau: 0,
		queue: "aucune",
		cornes: "grandes",
		cheveux: "aucun",
		yeux: "grands",
		peau: [
			"#8b5cf6",
			"#f43f5e",
			"#06b6d4",
			"#84cc16"
		]
	},
	grenouille: {
		oreilles: "aucune",
		museau: .15,
		queue: "aucune",
		cornes: "aucune",
		cheveux: "aucun",
		yeux: "globes",
		peau: [
			"#4ade80",
			"#16a34a",
			"#a3e635"
		]
	},
	robot: {
		oreilles: "antennes",
		museau: 0,
		queue: "aucune",
		cornes: "aucune",
		cheveux: "aucun",
		yeux: "visiere",
		tete: "carree",
		peau: [
			"#cbd5e1",
			"#94a3b8",
			"#fde047",
			"#fb923c"
		]
	}
};
function ie(e, t) {
	let n = P(t.espece, Object.keys(re), e), r = re[n], i = (n, i) => P(t[n] ?? r[n], i, e), a = F(t.taille, .5, 2.2, e) * (typeof t.taille == "number" ? 1 : n === "humain" ? 1.2 : 1), o = F(t.corpulence, .75, 1.35, e), s = F(t.grosseTete, .26, .42, e), c = i("tete", [
		"ronde",
		"ovale",
		"carree",
		"large"
	]), l = i("oreilles", [
		"aucune",
		"rondes",
		"pointues",
		"longues",
		"humaines",
		"antennes"
	]), u = i("queue", [
		"aucune",
		"courte",
		"longue",
		"touffue"
	]), d = i("cornes", [
		"aucune",
		"petites",
		"grandes"
	]), f = i("cheveux", [
		"aucun",
		"court",
		"epis",
		"crete",
		"bol"
	]), p = i("yeux", [
		"ronds",
		"grands",
		"amande",
		"globes",
		"visiere"
	]), m = F(t.museau ?? r.museau, 0, 1, e), h = I(t.ventre, n === "humain" || n === "robot" ? 0 : .6, e), g = r.peau ?? ["#f2c29b"], _ = ne(t.peau) ? t.peau : e.pick(g), v = a * s, y = v * .5, b = (a - v) * .46, x = (a - v) * .42, S = b, C = a * .16 * o, w = a * .035 * Math.sqrt(o), T = x * .95, E = (e) => L(e), D = [];
	D.push({
		name: "bassin",
		at: [
			0,
			E(S),
			0
		],
		sphere: R([
			C * .95,
			a * .07,
			C * .7
		]),
		role: "short"
	}), D.push({
		name: "torse",
		parent: "bassin",
		at: [
			0,
			E(a * .03),
			0
		],
		box: R([
			C * 2,
			x,
			C * 1.35,
			C * .55
		]),
		off: [
			0,
			E(x / 2),
			0
		],
		role: "maillot"
	}), h && D.push({
		name: "ventre",
		parent: "torse",
		at: [
			0,
			E(x * .45),
			E(C * .6)
		],
		sphere: R([
			C * .75,
			x * .38,
			C * .18
		]),
		role: "ventre"
	}), D.push({
		name: "numero",
		parent: "torse",
		at: [
			0,
			E(x * .55),
			E(-C * .69)
		],
		box: R([
			C * .9,
			x * .45,
			.004
		]),
		role: "numero"
	});
	let O = c === "carree" ? { box: R([
		y * 1.9,
		y * 1.75,
		y * 1.8,
		y * .35
	]) } : c === "ovale" ? { sphere: R([
		y * .88,
		y * 1.08,
		y * .92
	]) } : c === "large" ? { sphere: R([
		y * 1.15,
		y * .9,
		y
	]) } : { sphere: R([
		y,
		y,
		y
	]) };
	D.push({
		name: "tete",
		parent: "torse",
		at: [
			0,
			E(x + a * .01),
			0
		],
		...O,
		off: [
			0,
			E(y),
			0
		],
		role: "peau"
	});
	let k = y * (c === "carree" ? .92 : .86), A = y * (m > .5 ? 1.25 : 1.12);
	if (p === "visiere") D.push({
		name: "visiere",
		parent: "tete",
		at: [
			0,
			E(A),
			E(k)
		],
		box: R([
			y * 1.3,
			y * .38,
			y * .12,
			y * .12
		]),
		role: "oeil",
		glow: .6
	});
	else {
		let e = y * (p === "grands" ? .3 : p === "globes" ? .32 : .22), t = y * (p === "globes" ? .5 : .38), n = p === "globes" ? y * 1.85 : A, r = p === "globes" ? y * .3 : k - e * .35;
		D.push({
			name: "oeil",
			parent: "tete",
			mirror: "x",
			at: R([
				t,
				n,
				r
			]),
			sphere: R([
				e,
				p === "amande" ? e * .75 : e,
				e * .6
			]),
			role: "oeil"
		}), D.push({
			name: "pupille",
			parent: "oeil",
			at: R([
				0,
				0,
				e * .5
			]),
			sphere: R([
				e * .48,
				e * (p === "amande" ? .5 : .55),
				e * .25
			]),
			role: "pupille"
		}), D.push({
			name: "reflet",
			parent: "pupille",
			at: R([
				e * .18,
				e * .2,
				e * .14
			]),
			sphere: R([
				e * .15,
				e * .15,
				e * .06
			]),
			role: "blanc",
			glow: 1
		});
	}
	if (m > .05) {
		let e = y * (.25 + m * .6);
		D.push({
			name: "museau",
			parent: "tete",
			at: R([
				0,
				y * .8,
				k * .85
			]),
			sphere: R([
				y * .42,
				y * .3,
				e
			]),
			off: R([
				0,
				0,
				e * .5
			]),
			role: "museau"
		}), D.push({
			name: "nez",
			parent: "museau",
			at: R([
				0,
				y * .12,
				e * 1.4
			]),
			sphere: R([
				y * .12,
				y * .09,
				y * .08
			]),
			role: "pupille"
		});
	} else n !== "robot" && D.push({
		name: "nez",
		parent: "tete",
		at: R([
			0,
			A - y * .32,
			k + y * .08
		]),
		sphere: R([
			y * .09,
			y * .08,
			y * .08
		]),
		role: "peau"
	});
	D.push({
		name: "bouche",
		parent: "tete",
		at: R([
			0,
			y * .62,
			k * .97
		]),
		torus: R([
			y * .18,
			y * .035,
			180
		]),
		rot: [
			0,
			0,
			180
		],
		role: "pupille"
	});
	let j = (e) => D.push({
		name: "oreille",
		parent: "tete",
		mirror: "x",
		role: "peau",
		...e
	});
	if (l === "pointues" ? j({
		at: R([
			y * .62,
			y * 1.7,
			0
		]),
		rot: [
			0,
			0,
			-18
		],
		cone: R([y * .32, y * .7]),
		off: R([
			0,
			y * .3,
			0
		])
	}) : l === "rondes" ? j({
		at: R([
			y * .72,
			y * 1.7,
			0
		]),
		sphere: R([
			y * .3,
			y * .3,
			y * .14
		])
	}) : l === "longues" ? j({
		at: R([
			y * .4,
			y * 1.8,
			0
		]),
		rot: [
			-8,
			0,
			-12
		],
		capsule: R([y * .2, y * 1.3]),
		off: R([
			0,
			y * .8,
			0
		]),
		scale: [
			1,
			1,
			.45
		]
	}) : l === "humaines" ? j({
		at: R([
			y * .98,
			y * 1.05,
			0
		]),
		sphere: R([
			y * .1,
			y * .2,
			y * .16
		])
	}) : l === "antennes" && (j({
		at: R([
			y * .55,
			y * 1.85,
			0
		]),
		cylinder: R([y * .04, y * .6]),
		off: R([
			0,
			y * .3,
			0
		]),
		role: "metal"
	}), D.push({
		name: "lampe",
		parent: "oreille",
		at: R([
			0,
			y * .65,
			0
		]),
		sphere: [L(y * .12)],
		role: "accent",
		glow: .8
	})), d !== "aucune") {
		let e = d === "grandes" ? 1 : .5;
		D.push({
			name: "corne",
			parent: "tete",
			mirror: "x",
			at: R([
				y * .45,
				y * 1.75,
				y * .1
			]),
			rot: [
				0,
				0,
				-25
			],
			cone: R([y * .16 * (1 + e), y * .7 * e * 1.6]),
			off: R([
				0,
				y * .45 * e,
				0
			]),
			role: "corne"
		});
	}
	f === "court" || f === "bol" ? D.push({
		name: "cheveux",
		parent: "tete",
		at: R([
			0,
			y * (f === "bol" ? 1.2 : 1.35),
			-y * .08
		]),
		sphere: R([
			y * 1.06,
			y * (f === "bol" ? .95 : .78),
			y * 1.04
		]),
		role: "cheveux"
	}) : f === "epis" ? D.push({
		name: "meche",
		parent: "tete",
		at: R([
			0,
			y * 1.9,
			0
		]),
		repeat: {
			n: 5,
			rot: [
				0,
				72,
				0
			]
		},
		rot: [
			0,
			0,
			25
		],
		cone: R([y * .22, y * .6]),
		off: R([
			0,
			y * .15,
			0
		]),
		role: "cheveux"
	}) : f === "crete" && D.push({
		name: "crete",
		parent: "tete",
		at: R([
			0,
			y * 1.85,
			y * .5
		]),
		repeat: {
			n: 4,
			at: [
				0,
				L(y * .08),
				L(-y * .42)
			]
		},
		cone: R([y * .2, y * .45]),
		off: R([
			0,
			y * .18,
			0
		]),
		role: "crete"
	}), D.push({
		name: "bras",
		parent: "torse",
		mirror: "x",
		at: R([
			C * 1.08,
			x * .88,
			0
		]),
		rot: [
			0,
			0,
			8
		],
		capsule: R([w, T * .5 - w]),
		off: R([
			0,
			-T * .25,
			0
		]),
		role: "maillot"
	}), D.push({
		name: "avantbras",
		parent: "bras",
		at: R([
			0,
			-T * .5,
			0
		]),
		capsule: R([w * .9, T * .45 - w]),
		off: R([
			0,
			-T * .23,
			0
		]),
		role: "peau"
	}), D.push({
		name: "main",
		parent: "avantbras",
		at: R([
			0,
			-T * .48,
			0
		]),
		sphere: R([
			w * 1.5,
			w * 1.6,
			w * 1.4
		]),
		role: n === "robot" ? "metal" : "peau"
	});
	let M = C * .5;
	if (D.push({
		name: "cuisse",
		parent: "bassin",
		mirror: "x",
		at: R([
			M,
			-a * .02,
			0
		]),
		capsule: R([w * 1.3, b * .5 - w * 1.3]),
		off: R([
			0,
			-b * .25,
			0
		]),
		role: "short"
	}), D.push({
		name: "mollet",
		parent: "cuisse",
		at: R([
			0,
			-b * .5,
			0
		]),
		capsule: R([w * 1.05, b * .42 - w]),
		off: R([
			0,
			-b * .22,
			0
		]),
		role: "chaussette"
	}), D.push({
		name: "pied",
		parent: "mollet",
		at: R([
			0,
			-b * .47,
			0
		]),
		box: R([
			w * 2.6,
			w * 1.8,
			w * 4.4,
			w * .8
		]),
		off: R([
			0,
			-w * .4,
			w * .9
		]),
		role: "chaussure"
	}), u !== "aucune") {
		let e = u === "courte" ? a * .06 : a * .16, t = u === "touffue" ? w * 2.2 : u === "courte" ? w * 1.8 : w, n = "bassin", r = u === "courte" ? 1 : 3;
		for (let i = 0; i < r; i++) {
			let o = `queue${i}`, s = t * (u === "touffue" ? 1 + i * .35 : 1 - i * .18);
			D.push({
				name: o,
				parent: n,
				at: R(i === 0 ? [
					0,
					a * .02,
					-C * .6
				] : [
					0,
					0,
					-e
				]),
				rot: i === 0 ? [
					-35,
					0,
					0
				] : [
					-12,
					0,
					0
				],
				sphere: R([
					s,
					s,
					e * .62
				]),
				off: R([
					0,
					0,
					-e / 2
				]),
				role: i === r - 1 && u === "touffue" ? "blanc" : "peau"
			}), n = o;
		}
	}
	let N = a;
	return {
		parts: D,
		clips: {
			idle: {
				ms: 1800,
				tracks: {
					bassin: { y: [0, -.008 * N] },
					torse: { rx: [0, 2] },
					tete: {
						rx: [0, -3],
						ry: [-4, 4]
					},
					bras: {
						rz: [6, 10],
						sync: !0
					},
					queue0: { ry: [-15, 15] }
				}
			},
			marche: {
				ms: 760,
				tracks: {
					cuisse: { rx: [
						-26,
						0,
						24,
						0
					] },
					mollet: { rx: [
						4,
						30,
						12,
						0
					] },
					pied: { rx: [
						10,
						-10,
						0,
						0
					] },
					bras: {
						rx: [
							24,
							0,
							-24,
							0
						],
						rz: [8, 8],
						sync: !1
					},
					avantbras: { rx: [
						-12,
						-22,
						-12,
						-4
					] },
					bassin: {
						y: [
							0,
							.018 * N,
							0,
							.018 * N
						],
						ry: [
							-5,
							0,
							5,
							0
						]
					},
					torse: { ry: [
						6,
						0,
						-6,
						0
					] },
					tete: { rx: [
						0,
						3,
						0,
						3
					] },
					queue0: { ry: [-20, 20] }
				}
			},
			course: {
				ms: 440,
				tracks: {
					cuisse: { rx: [
						-55,
						-10,
						38,
						0
					] },
					mollet: { rx: [
						20,
						85,
						40,
						10
					] },
					bras: {
						rx: [
							55,
							0,
							-50,
							0
						],
						rz: [12, 12]
					},
					avantbras: { rx: [
						-75,
						-85,
						-75,
						-70
					] },
					bassin: { y: [
						.02 * N,
						.05 * N,
						.02 * N,
						.05 * N
					] },
					torse: {
						rx: [
							12,
							14,
							12,
							14
						],
						ry: [
							10,
							0,
							-10,
							0
						]
					},
					queue0: {
						ry: [-25, 25],
						rx: [10, 10]
					}
				}
			},
			controle: {
				ms: 520,
				tracks: {
					cuisse: { rx: [
						-18,
						0,
						12,
						0
					] },
					mollet: { rx: [
						10,
						40,
						15,
						5
					] },
					bras: {
						rx: [
							10,
							0,
							-10,
							0
						],
						rz: [25, 25]
					},
					bassin: { y: [0, .015 * N] },
					torse: { rx: [10, 10] },
					tete: { rx: [14, 14] }
				}
			},
			tir: {
				ms: 560,
				loop: !1,
				then: "idle",
				tracks: {
					cuisseR: { rx: [
						0,
						45,
						50,
						-75,
						-40,
						0
					] },
					molletR: { rx: [
						0,
						60,
						85,
						5,
						10,
						0
					] },
					cuisseL: { rx: [
						0,
						-8,
						-10,
						5,
						0,
						0
					] },
					brasL: {
						rz: [
							8,
							35,
							50,
							40,
							20,
							8
						],
						rx: [
							0,
							-20,
							-30,
							10,
							0,
							0
						]
					},
					brasR: {
						rz: [
							8,
							30,
							40,
							30,
							15,
							8
						],
						rx: [
							0,
							30,
							40,
							-20,
							0,
							0
						]
					},
					torse: {
						rx: [
							0,
							-8,
							-12,
							14,
							6,
							0
						],
						ry: [
							0,
							15,
							20,
							-10,
							0,
							0
						]
					},
					bassin: { y: [
						0,
						-.02 * N,
						-.03 * N,
						.01 * N,
						0,
						0
					] }
				}
			},
			passe: {
				ms: 440,
				loop: !1,
				then: "idle",
				tracks: {
					cuisseR: {
						rx: [
							0,
							25,
							-35,
							0
						],
						ry: [
							0,
							-20,
							-30,
							0
						]
					},
					molletR: { rx: [
						0,
						30,
						10,
						0
					] },
					brasL: { rz: [
						8,
						25,
						30,
						8
					] },
					torse: { ry: [
						0,
						10,
						-8,
						0
					] }
				}
			},
			tacle: {
				ms: 760,
				loop: !1,
				then: "idle",
				tracks: {
					bassin: {
						rx: [
							0,
							-55,
							-65,
							-50,
							0
						],
						y: [
							0,
							-S * .7,
							-S * .8,
							-S * .55,
							0
						]
					},
					cuisseL: { rx: [
						0,
						-60,
						-75,
						-60,
						0
					] },
					cuisseR: { rx: [
						0,
						20,
						35,
						30,
						0
					] },
					molletR: { rx: [
						0,
						70,
						90,
						70,
						0
					] },
					bras: {
						rz: [
							8,
							60,
							70,
							50,
							8
						],
						sync: !0
					},
					torse: { rx: [
						0,
						25,
						30,
						20,
						0
					] }
				}
			},
			chute: {
				ms: 900,
				loop: !1,
				tracks: {
					bassin: {
						rx: [
							0,
							-40,
							-82,
							-88
						],
						y: [
							0,
							-S * .35,
							-S * .78,
							-S * .8
						]
					},
					bras: {
						rz: [
							8,
							70,
							95,
							100
						],
						sync: !0
					},
					cuisse: {
						rx: [
							0,
							-30,
							-20,
							-10
						],
						sync: !0
					},
					tete: { rx: [
						0,
						15,
						5,
						0
					] }
				}
			},
			saut: {
				ms: 650,
				loop: !1,
				then: "idle",
				tracks: {
					bassin: { y: [
						0,
						-.06 * N,
						.32 * N,
						.2 * N,
						0
					] },
					cuisse: {
						rx: [
							0,
							-20,
							-50,
							-30,
							0
						],
						sync: !0
					},
					mollet: {
						rx: [
							0,
							40,
							80,
							40,
							0
						],
						sync: !0
					},
					bras: {
						rz: [
							8,
							20,
							150,
							110,
							8
						],
						sync: !0
					}
				}
			},
			joie: {
				ms: 700,
				tracks: {
					bassin: { y: [
						0,
						.12 * N,
						0
					] },
					bras: {
						rz: [
							150,
							165,
							150
						],
						rx: [
							0,
							-10,
							0
						],
						sync: !0
					},
					avantbras: {
						rx: [
							-20,
							0,
							-20
						],
						sync: !0
					},
					cuisse: {
						rx: [
							0,
							-15,
							0
						],
						sync: !0
					},
					mollet: {
						rx: [
							0,
							30,
							0
						],
						sync: !0
					},
					tete: { rx: [
						-10,
						-15,
						-10
					] }
				}
			},
			plongeon: {
				ms: 700,
				loop: !1,
				tracks: {
					bassin: {
						rz: [
							0,
							50,
							85,
							88
						],
						y: [
							0,
							.1 * N,
							-S * .55,
							-S * .75
						],
						x: [
							0,
							.2 * N,
							.45 * N,
							.5 * N
						]
					},
					bras: {
						rz: [
							8,
							120,
							170,
							170
						],
						sync: !0
					}
				}
			}
		},
		clip: "idle",
		roles: {
			peau: _,
			museau: "#f8fafc",
			ventre: "#fde68a",
			corne: "#f8fafc",
			crete: "#f97316",
			numero: "#f8fafc",
			chaussette: "#f8fafc"
		}
	};
}
function ae(e, t) {
	let n = F(t.taille, .3, 1.8, e), r = F(t.longueur, 1.1, 1.8, e), i = P(t.oreilles, [
		"pointues",
		"rondes",
		"tombantes"
	], e), a = P(t.queue, [
		"courte",
		"longue",
		"touffue"
	], e), o = ne(t.peau) ? t.peau : e.pick([
		"#a16207",
		"#78350f",
		"#f5f5f4",
		"#57534e",
		"#ea580c",
		"#1c1917"
	]), s = n * .5, c = n * r * .55, l = n * .2, u = n * .17, d = n * .045, f = [
		{
			name: "corps",
			at: R([
				0,
				s + l * .5,
				0
			]),
			sphere: R([
				l,
				l * .95,
				c
			]),
			role: "peau"
		},
		{
			name: "cou",
			parent: "corps",
			at: R([
				0,
				l * .4,
				c * .8
			]),
			rot: [
				-35,
				0,
				0
			],
			capsule: R([u * .5, u * .9]),
			off: R([
				0,
				u * .5,
				0
			]),
			role: "peau"
		},
		{
			name: "tete",
			parent: "cou",
			at: R([
				0,
				u * 1.3,
				0
			]),
			rot: [
				35,
				0,
				0
			],
			sphere: R([
				u,
				u * .9,
				u * 1.05
			]),
			role: "peau"
		},
		{
			name: "museau",
			parent: "tete",
			at: R([
				0,
				-u * .2,
				u * .8
			]),
			sphere: R([
				u * .55,
				u * .45,
				u * .6
			]),
			role: "museau"
		},
		{
			name: "nez",
			parent: "museau",
			at: R([
				0,
				u * .1,
				u * .55
			]),
			sphere: R([
				u * .18,
				u * .12,
				u * .1
			]),
			role: "pupille"
		},
		{
			name: "oeil",
			parent: "tete",
			mirror: "x",
			at: R([
				u * .45,
				u * .3,
				u * .75
			]),
			sphere: R([
				u * .16,
				u * .18,
				u * .1
			]),
			role: "pupille"
		},
		{
			name: "reflet",
			parent: "oeilL",
			at: R([
				u * .05,
				u * .06,
				u * .06
			]),
			sphere: [L(u * .05)],
			role: "blanc",
			glow: 1
		},
		{
			name: "reflet2",
			parent: "oeilR",
			at: R([
				u * .05,
				u * .06,
				u * .06
			]),
			sphere: [L(u * .05)],
			role: "blanc",
			glow: 1
		}
	];
	i === "pointues" ? f.push({
		name: "oreille",
		parent: "tete",
		mirror: "x",
		at: R([
			u * .55,
			u * .75,
			-u * .1
		]),
		rot: [
			0,
			0,
			-15
		],
		cone: R([u * .3, u * .6]),
		off: R([
			0,
			u * .25,
			0
		]),
		role: "peau"
	}) : i === "rondes" ? f.push({
		name: "oreille",
		parent: "tete",
		mirror: "x",
		at: R([
			u * .65,
			u * .75,
			-u * .1
		]),
		sphere: R([
			u * .28,
			u * .28,
			u * .12
		]),
		role: "peau"
	}) : f.push({
		name: "oreille",
		parent: "tete",
		mirror: "x",
		at: R([
			u * .85,
			u * .5,
			-u * .1
		]),
		rot: [
			0,
			0,
			30
		],
		capsule: R([u * .22, u * .6]),
		off: R([
			0,
			-u * .4,
			0
		]),
		scale: [
			.5,
			1,
			1
		],
		role: "taches"
	});
	for (let [e, t] of [["avant", c * .62], ["arriere", -c * .62]]) f.push({
		name: e,
		parent: "corps",
		mirror: "x",
		at: R([
			l * .62,
			-l * .4,
			t
		]),
		capsule: R([d * 1.3, s * .5 - d]),
		off: R([
			0,
			-s * .25,
			0
		]),
		role: "peau"
	}), f.push({
		name: `${e}Bas`,
		parent: e,
		at: R([
			0,
			-s * .5,
			0
		]),
		capsule: R([d, s * .45 - d]),
		off: R([
			0,
			-s * .24,
			0
		]),
		role: "patte"
	});
	let p = a === "courte" ? n * .12 : n * .35;
	f.push({
		name: "queue",
		parent: "corps",
		at: R([
			0,
			l * .5,
			-c * .95
		]),
		rot: [
			a === "longue" ? -30 : -60,
			0,
			0
		],
		sphere: R([
			d * (a === "touffue" ? 2.6 : 1.1),
			d * (a === "touffue" ? 2.6 : 1.1),
			p / 2
		]),
		off: R([
			0,
			0,
			-p / 2
		]),
		role: a === "touffue" ? "blanc" : "peau"
	});
	let m = n;
	return {
		parts: f,
		clips: {
			idle: {
				ms: 2e3,
				tracks: {
					corps: { y: [0, .006 * m] },
					cou: { rx: [0, 6] },
					queue: { ry: [-20, 20] }
				}
			},
			marche: {
				ms: 900,
				tracks: {
					avant: { rx: [
						-25,
						0,
						25,
						0
					] },
					avantBas: { rx: [
						0,
						-10,
						-35,
						-10
					] },
					arriere: {
						rx: [
							25,
							0,
							-25,
							0
						],
						phase: .5
					},
					arriereBas: {
						rx: [
							-35,
							-10,
							0,
							-10
						],
						phase: .5
					},
					corps: { y: [
						0,
						.015 * m,
						0,
						.015 * m
					] },
					cou: { rx: [
						0,
						4,
						0,
						4
					] },
					queue: { ry: [-15, 15] }
				}
			},
			course: {
				ms: 480,
				tracks: {
					avant: {
						rx: [-55, 40],
						sync: !0
					},
					avantBas: {
						rx: [-10, -60],
						sync: !0
					},
					arriere: {
						rx: [50, -45],
						sync: !0,
						phase: .5
					},
					arriereBas: {
						rx: [-60, -5],
						sync: !0,
						phase: .5
					},
					corps: {
						y: [0, .08 * m],
						rx: [-6, 6]
					},
					queue: { rx: [-10, 10] }
				}
			},
			assis: {
				ms: 500,
				loop: !1,
				tracks: {
					corps: {
						rx: [0, -35],
						y: [0, -.18 * m],
						z: [0, -.1 * m]
					},
					arriere: {
						rx: [0, -55],
						sync: !0
					},
					arriereBas: {
						rx: [0, 90],
						sync: !0
					},
					avant: {
						rx: [0, 35],
						sync: !0
					},
					cou: { rx: [0, 25] }
				}
			},
			saut: {
				ms: 700,
				loop: !1,
				then: "idle",
				tracks: {
					corps: {
						y: [
							0,
							-.05 * m,
							.4 * m,
							.15 * m,
							0
						],
						rx: [
							0,
							10,
							-15,
							10,
							0
						]
					},
					avant: {
						rx: [
							0,
							20,
							-70,
							30,
							0
						],
						sync: !0
					},
					arriere: {
						rx: [
							0,
							-20,
							60,
							20,
							0
						],
						sync: !0
					}
				}
			}
		},
		clip: "idle",
		roles: {
			peau: o,
			museau: "#f5f5f4",
			patte: o,
			taches: "#44403c"
		}
	};
}
function oe(e, t) {
	let n = F(t.taille, 2, 8, e), r = P(t.forme, [
		"rond",
		"sapin",
		"palmier",
		"boules"
	], e), i = [{
		name: "tronc",
		cylinder: R([
			n * .06,
			n * .55,
			n * .04
		]),
		at: [
			0,
			L(n * .275),
			0
		],
		role: "bois"
	}];
	if (r === "sapin") for (let e = 0; e < 4; e++) i.push({
		name: `etage${e}`,
		parent: "tronc",
		at: R([
			0,
			n * (.05 + e * .16),
			0
		]),
		cone: R([n * (.36 - e * .07), n * .32]),
		off: R([
			0,
			n * .16,
			0
		]),
		role: "sapin"
	});
	else if (r === "palmier") {
		i[0].rot = [
			0,
			0,
			e.range(-12, 12)
		];
		for (let t = 0; t < 6; t++) i.push({
			name: `palme${t}`,
			parent: "tronc",
			at: R([
				0,
				n * .28,
				0
			]),
			rot: [
				0,
				Math.round(t * 60 + e.range(-10, 10)),
				0
			],
			tube: {
				pts: [
					R([
						0,
						0,
						0
					]),
					R([
						n * .15,
						n * .06,
						0
					]),
					R([
						n * .32,
						-n * .02,
						0
					]),
					R([
						n * .42,
						-n * .14,
						0
					])
				],
				r: L(n * .035),
				r2: L(n * .01)
			},
			role: "feuillage"
		});
		i.push({
			name: "noix",
			parent: "tronc",
			at: R([
				0,
				n * .26,
				0
			]),
			sphere: [L(n * .05)],
			role: "bois"
		});
	} else {
		let t = r === "boules" ? e.int(3, 5) : 1;
		for (let a = 0; a < t; a++) {
			let t = r === "boules" ? n * e.range(.16, .24) : n * .32;
			i.push({
				name: `feuilles${a}`,
				parent: "tronc",
				at: R(r === "boules" ? [
					e.range(-.15, .15) * n,
					n * e.range(.25, .45),
					e.range(-.15, .15) * n
				] : [
					0,
					n * .35,
					0
				]),
				sphere: R([
					t,
					t * .9,
					t
				]),
				role: "feuillage"
			});
		}
	}
	return {
		parts: i,
		roles: {
			sapin: "#166534",
			feuillage: e.pick([
				"#3f9d4a",
				"#65a30d",
				"#15803d",
				"#ca8a04",
				"#ea580c"
			])
		}
	};
}
function se(e, t) {
	let n = F(t.taille, .3, 2, e), r = e.int(1, 3), i = [];
	for (let t = 0; t < r; t++) {
		let r = n * (t ? e.range(.4, .7) : 1);
		i.push({
			name: `bloc${t}`,
			at: R([
				t ? e.range(-.6, .6) * n : 0,
				r * .35,
				t ? e.range(-.6, .6) * n : 0
			]),
			rot: R([
				e.range(-15, 15),
				e.range(0, 180),
				e.range(-15, 15)
			]),
			box: R([
				r,
				r * e.range(.6, .9),
				r * e.range(.7, 1),
				r * .22
			]),
			role: "pierre"
		});
	}
	return { parts: i };
}
function ce(e, t) {
	let n = F(t.largeur, 3, 7, e), r = n * e.range(.7, 1), i = F(t.hauteur, 2.4, 5, e), a = P(t.toit, [
		"pente",
		"plat",
		"pointu"
	], e), o = [{
		name: "murs",
		at: R([
			0,
			i / 2,
			0
		]),
		box: R([
			n,
			i,
			r,
			.05
		]),
		role: "mur"
	}];
	a === "pente" ? o.push({
		name: "toit",
		parent: "murs",
		at: R([
			0,
			i / 2,
			0
		]),
		extrude: {
			pts: [
				R([-n * .58, 0]),
				R([n * .58, 0]),
				R([0, n * .42])
			],
			depth: L(r * 1.12)
		},
		role: "toit"
	}) : a === "pointu" ? o.push({
		name: "toit",
		parent: "murs",
		at: R([
			0,
			i / 2,
			0
		]),
		cylinder: R([
			n * .78,
			n * .6,
			0
		]),
		off: R([
			0,
			n * .3,
			0
		]),
		rot: [
			0,
			45,
			0
		],
		role: "toit"
	}) : o.push({
		name: "toit",
		parent: "murs",
		at: R([
			0,
			i / 2,
			0
		]),
		box: R([
			n * 1.04,
			.2,
			r * 1.04,
			.04
		]),
		role: "toit"
	}), o.push({
		name: "porte",
		parent: "murs",
		at: R([
			0,
			-i / 2 + .95,
			r / 2 + .01
		]),
		box: R([
			.9,
			1.9,
			.06,
			.05
		]),
		role: "bois"
	});
	let s = Math.max(1, Math.floor(n / 2.2));
	for (let e = 0; e < s; e++) {
		let t = -n / 2 + (e + .5) * n / s;
		Math.abs(t) < .7 || o.push({
			name: `fenetre${e}`,
			parent: "murs",
			at: R([
				t,
				i * .1,
				r / 2 + .01
			]),
			box: R([
				.8,
				.8,
				.05,
				.04
			]),
			role: "vitre",
			glow: .25
		});
	}
	return I(t.cheminee, .6, e) && o.push({
		name: "cheminee",
		parent: "murs",
		at: R([
			n * .25,
			i / 2 + n * .3,
			-r * .1
		]),
		box: R([
			.45,
			n * .45,
			.45
		]),
		role: "brique"
	}), {
		parts: o,
		roles: {
			mur: e.pick([
				"#fef3c7",
				"#fde68a",
				"#e2e8f0",
				"#fecaca",
				"#bfdbfe",
				"#f5f5f4"
			]),
			toit: e.pick([
				"#b91c1c",
				"#9a3412",
				"#334155",
				"#1e3a8a",
				"#065f46"
			]),
			vitre: "#93c5fd",
			brique: "#9a3412"
		}
	};
}
function le(e, t) {
	let n = F(t.taille, 1, 4, e), r = e.int(3, 6), i = [];
	for (let t = 0; t < r; t++) {
		let a = n * e.range(.35, .6);
		i.push({
			name: `boule${t}`,
			at: R([
				(t - (r - 1) / 2) * n * .42,
				e.range(-.1, .25) * n,
				e.range(-.2, .2) * n
			]),
			sphere: R([
				a,
				a * .8,
				a
			]),
			role: "nuage"
		});
	}
	return {
		parts: i,
		roles: { nuage: "#f8fafc" },
		clips: { idle: {
			ms: 6e3,
			tracks: { boule0: { y: [0, .05 * n] } }
		} },
		clip: "idle"
	};
}
function ue(e, t) {
	let n = typeof t.taille == "number" && t.taille > 0 ? Math.min(1, t.taille) : .11;
	return {
		parts: [
			{
				name: "sphere",
				sphere: [L(n)],
				role: "blanc"
			},
			{
				name: "penta",
				parent: "sphere",
				at: [
					0,
					0,
					L(n * .93)
				],
				cylinder: R([
					n * .38,
					n * .12,
					n * .38
				]),
				rot: [
					90,
					0,
					0
				],
				role: "noir"
			},
			{
				name: "penta2",
				parent: "sphere",
				at: [
					0,
					0,
					L(-n * .93)
				],
				cylinder: R([
					n * .38,
					n * .12,
					n * .38
				]),
				rot: [
					90,
					0,
					0
				],
				role: "noir"
			},
			{
				name: "penta3",
				parent: "sphere",
				at: [
					L(n * .93),
					0,
					0
				],
				cylinder: R([
					n * .38,
					n * .12,
					n * .38
				]),
				rot: [
					0,
					0,
					90
				],
				role: "noir"
			},
			{
				name: "penta4",
				parent: "sphere",
				at: [
					L(-n * .93),
					0,
					0
				],
				cylinder: R([
					n * .38,
					n * .12,
					n * .38
				]),
				rot: [
					0,
					0,
					90
				],
				role: "noir"
			},
			{
				name: "penta5",
				parent: "sphere",
				at: [
					0,
					L(n * .93),
					0
				],
				cylinder: R([
					n * .38,
					n * .12,
					n * .38
				]),
				role: "noir"
			},
			{
				name: "penta6",
				parent: "sphere",
				at: [
					0,
					L(-n * .93),
					0
				],
				cylinder: R([
					n * .38,
					n * .12,
					n * .38
				]),
				role: "noir"
			}
		],
		clips: { roule: {
			ms: 500,
			tracks: { sphere: { rx: [
				0,
				120,
				240
			] } }
		} }
	};
}
var de = {
	bipede: {
		doc: "Personnage ou créature debout, articulé (bassin, torse, tête, bras, avant-bras, mains, cuisses, mollets, pieds, queue) ; clips idle, marche, course, controle, tir, passe, tacle, chute, saut, joie, plongeon",
		params: {
			espece: Object.keys(re).join("|"),
			taille: "hauteur en m (0.5 à 2.2)",
			corpulence: "0.75 à 1.35",
			grosseTete: "part de la tête dans la hauteur (0.26 à 0.42, chibi au-delà de 0.33)",
			tete: "ronde|ovale|carree|large",
			oreilles: "aucune|rondes|pointues|longues|humaines|antennes",
			queue: "aucune|courte|longue|touffue",
			cornes: "aucune|petites|grandes",
			cheveux: "aucun|court|epis|crete|bol",
			yeux: "ronds|grands|amande|globes|visiere",
			museau: "0 à 1",
			ventre: "booléen",
			peau: "#rrggbb"
		},
		build: ie
	},
	quadrupede: {
		doc: "Animal à quatre pattes (corps, cou, tête, museau, oreilles, pattes avant / arrière en deux segments, queue) ; clips idle, marche, course, assis, saut",
		params: {
			taille: "hauteur au garrot env. (0.3 à 1.8)",
			longueur: "1.1 à 1.8",
			oreilles: "pointues|rondes|tombantes",
			queue: "courte|longue|touffue",
			peau: "#rrggbb"
		},
		build: ae
	},
	arbre: {
		doc: "Arbre (tronc + feuillage)",
		params: {
			taille: "m",
			forme: "rond|sapin|palmier|boules"
		},
		build: oe
	},
	rocher: {
		doc: "Rocher (1 à 3 blocs arrondis)",
		params: { taille: "m" },
		build: se
	},
	maison: {
		doc: "Maison (murs, toit, porte, fenêtres, cheminée)",
		params: {
			largeur: "m",
			hauteur: "m",
			toit: "pente|plat|pointu",
			cheminee: "booléen"
		},
		build: ce
	},
	nuage: {
		doc: "Nuage (boules)",
		params: { taille: "m" },
		build: le
	},
	ballon: {
		doc: "Ballon de foot ; clip roule",
		params: { taille: "rayon en m (0.11 par défaut)" },
		build: ue
	}
}, fe = /* @__PURE__ */ "bois.tissu.marbre.bruit.grain.rayures.damier.pois.herbe.brique.carrelage.ecailles.fourrure.metal.pierre.hachures.tricot.nuages.camouflage.parquet.chevron.moquette.beton.gravier.dalles.paillis".split("."), pe = {
	wood: "bois",
	felt: "tissu",
	fabric: "tissu",
	marble: "marbre",
	noise: "bruit",
	paper: "grain",
	papier: "grain",
	gouache: "grain",
	stripes: "rayures",
	checker: "damier",
	dots: "pois",
	grass: "herbe",
	brick: "brique",
	tiles: "carrelage",
	scales: "ecailles",
	fur: "fourrure",
	stone: "pierre",
	hatch: "hachures",
	knit: "tricot",
	clouds: "nuages",
	camo: "camouflage",
	"baton-rompu": "chevron",
	herringbone: "chevron",
	carpet: "moquette",
	concrete: "beton",
	gravel: "gravier",
	slabs: "dalles",
	mulch: "paillis",
	gazon: "herbe",
	pelouse: "herbe"
}, me = {
	bois: 2,
	tissu: 10,
	marbre: 1,
	bruit: 4,
	grain: 6,
	rayures: 6,
	damier: 4,
	pois: 8,
	herbe: 4,
	brique: 3,
	carrelage: 3,
	ecailles: 10,
	fourrure: 8,
	metal: 3,
	pierre: 2,
	hachures: 10,
	tricot: 12,
	nuages: .6,
	camouflage: 1.5,
	parquet: 1,
	chevron: 1,
	moquette: 4,
	beton: .5,
	gravier: 1.5,
	dalles: 1,
	paillis: 2
};
function he(e, t) {
	if (e == null || e === "" || e === !1) return null;
	let n = typeof e == "string" ? { kind: e } : e && typeof e == "object" ? e : null;
	if (!n) return null;
	let r = String(n.kind ?? "").trim().toLowerCase(), i = fe.includes(r) ? r : Object.prototype.hasOwnProperty.call(pe, r) ? pe[r] : void 0;
	if (!i) return t?.(`texture inconnue « ${r} » (${fe.join(", ")})`), null;
	let a = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t;
	return {
		kind: i,
		color2: typeof n.color2 == "string" && l(n.color2) !== null ? n.color2 : "",
		scale: Math.max(.05, Math.min(200, a(n.scale, me[i]))),
		angle: a(n.angle, 0),
		contrast: Math.max(0, Math.min(1, a(n.contrast, .6))),
		seed: typeof n.seed == "number" ? n.seed : s(r) % 997
	};
}
// src/shared/monde/gen.ts
var ge = [
	"character",
	"animal",
	"tree",
	"bush",
	"grass",
	"flowers",
	"plant",
	"rock",
	"building",
	"prop",
	"vehicle",
	"wall",
	"emblem",
	"ball",
	"seat",
	"assembly"
], _e = /* @__PURE__ */ new Set([
	"duck",
	"chicken",
	"pigeon",
	"seagull"
]);
function ve(e) {
	let t = e.indexOf(".");
	return t > 0 ? e.slice(0, t) : e;
}
function ye(e) {
	return typeof e == "string" && ge.includes(ve(e));
}
function be(e, t) {
	let n = ve(e);
	if (n === "character") return "humanoid";
	if (n === "animal") {
		let n = e.includes(".") ? e.slice(e.indexOf(".") + 1) : String(t?.species ?? "dog");
		return _e.has(n) ? "bird" : "quadruped";
	}
	return "none";
}
Object.fromEntries(Object.entries({
	root: "racine",
	pelvis: "bassin",
	spine: "dos",
	chest: "torse",
	neck: "cou",
	head: "tete",
	clavicle: "epaule",
	upperarm: "bras",
	forearm: "avantBras",
	hand: "main",
	finger: "doigt",
	thigh: "cuisse",
	shin: "mollet",
	foot: "pied",
	toe: "orteil",
	ear: "oreille",
	tail: "queue",
	jaw: "machoire",
	wing: "aile"
}).map(([e, t]) => [t, e]));
var xe = [
	["racine", ""],
	["bassin", "racine"],
	["dos", "bassin"],
	["torse", "dos"],
	["cou", "torse"],
	["tete", "cou"],
	[
		"epaule",
		"torse",
		!0
	],
	["bras", "epaule"],
	["avantBras", "bras"],
	["main", "avantBras"],
	[
		"cuisse",
		"bassin",
		!0
	],
	["mollet", "cuisse"],
	["pied", "mollet"],
	["orteil", "pied"]
], Se = [
	["racine", ""],
	["bassin", "racine"],
	["dos", "bassin"],
	["torse", "dos"],
	["cou1", "torse"],
	["cou2", "cou1"],
	["tete", "cou2"],
	["machoire", "tete"],
	[
		"oreille",
		"tete",
		!0
	],
	["queue1", "bassin"],
	["queue2", "queue1"],
	["queue3", "queue2"],
	[
		"bras",
		"torse",
		!0
	],
	["avantBras", "bras"],
	["main", "avantBras"],
	["doigt", "main"],
	[
		"cuisse",
		"bassin",
		!0
	],
	["mollet", "cuisse"],
	["pied", "mollet"],
	["orteil", "pied"]
], Ce = [
	["racine", ""],
	["bassin", "racine"],
	["torse", "bassin"],
	["cou1", "torse"],
	["cou2", "cou1"],
	["tete", "cou2"],
	["queue1", "bassin"],
	[
		"aile",
		"torse",
		!0
	],
	[
		"cuisse",
		"bassin",
		!0
	],
	["mollet", "cuisse"],
	["pied", "mollet"],
	["orteil", "pied"]
], we = /* @__PURE__ */ "idle.walk.run.wave.point.cheer.talk.carry.sit.jump.think.bow.hammer.sweep.dig.kick.drink.eat.sleep.throw.comb.guard.punch.fightkick.sword.archery.hang.dance.swim.climb.mantle.tackle.diveleft.diveright.fall.header.dive.cook.chop.ski.hit.block.dodge.knee.elbow.spinkick.ginga.staff.grab".split("."), Te = Object.fromEntries(Object.keys({
	idle: { action: "idle" },
	marche: { speed: 1.3 },
	course: { speed: 3.8 },
	joie: { action: "cheer" },
	saut: { action: "jump" },
	salut: { action: "wave" },
	montre: { action: "point" },
	parle: { action: "talk" },
	porte: { action: "carry" },
	assis: { action: "sit" },
	reflechit: { action: "think" },
	salue: { action: "bow" },
	boit: { action: "drink" },
	mange: { action: "eat" },
	dort: { action: "sleep" }
}).map((e) => [e, {
	ms: 1e3,
	tracks: {}
}])), Ee = {
	tir: {
		ms: 620,
		loop: !1,
		then: "idle",
		tracks: {
			cuisseR: { rx: [
				0,
				32,
				-78,
				-30,
				0
			] },
			molletR: { rx: [
				0,
				78,
				12,
				8,
				0
			] },
			cuisseL: { rx: [
				0,
				-8,
				6,
				0,
				0
			] },
			bras: {
				rz: [
					0,
					35,
					55,
					25,
					0
				],
				sync: !0
			},
			torse: {
				ry: [
					0,
					-14,
					18,
					6,
					0
				],
				rx: [
					0,
					-4,
					6,
					2,
					0
				]
			}
		}
	},
	passe: {
		ms: 520,
		loop: !1,
		then: "idle",
		tracks: {
			cuisseR: {
				rx: [
					0,
					22,
					-42,
					0
				],
				ry: [
					0,
					0,
					-18,
					0
				]
			},
			molletR: { rx: [
				0,
				50,
				8,
				0
			] },
			bras: {
				rz: [
					0,
					22,
					30,
					0
				],
				sync: !0
			},
			torse: { ry: [
				0,
				-8,
				10,
				0
			] }
		}
	},
	controle: {
		ms: 460,
		loop: !1,
		then: "idle",
		tracks: {
			cuisseR: { rx: [
				0,
				-38,
				-10,
				0
			] },
			molletR: { rx: [
				0,
				42,
				10,
				0
			] },
			torse: { rx: [
				0,
				10,
				4,
				0
			] },
			bras: {
				rz: [
					0,
					18,
					8,
					0
				],
				sync: !0
			}
		}
	},
	tacle: {
		ms: 700,
		loop: !1,
		tracks: {
			racine: {
				rx: [
					0,
					-40,
					-62,
					-64
				],
				y: [
					0,
					-.02,
					.04,
					.05
				]
			},
			cuisseR: { rx: [
				0,
				-60,
				-70,
				-72
			] },
			molletR: { rx: [
				0,
				10,
				4,
				0
			] },
			cuisseL: { rx: [
				0,
				20,
				45,
				48
			] },
			molletL: { rx: [
				0,
				60,
				95,
				100
			] },
			bras: {
				rz: [
					0,
					40,
					70,
					75
				],
				sync: !0
			},
			tete: { rx: [
				0,
				15,
				30,
				30
			] }
		}
	},
	chute: {
		ms: 820,
		loop: !1,
		tracks: {
			racine: {
				rx: [
					0,
					-25,
					-70,
					-86
				],
				y: [
					0,
					0,
					.04,
					.09
				]
			},
			cuisse: {
				rx: [
					0,
					-15,
					-25,
					-18
				],
				sync: !0
			},
			mollet: {
				rx: [
					0,
					20,
					30,
					18
				],
				sync: !0
			},
			bras: {
				rz: [
					0,
					45,
					75,
					80
				],
				sync: !0
			},
			tete: { rx: [
				0,
				10,
				25,
				20
			] }
		}
	},
	plongeon: {
		ms: 720,
		loop: !1,
		tracks: {
			racine: {
				rz: [
					0,
					25,
					70,
					84
				],
				y: [
					0,
					.25,
					.22,
					.1
				]
			},
			bras: {
				rz: [
					0,
					90,
					150,
					160
				],
				sync: !0
			},
			cuisse: {
				rz: [
					0,
					10,
					18,
					18
				],
				sync: !0
			},
			tete: { rz: [
				0,
				-10,
				-20,
				-20
			] }
		}
	}
};
function De(e, t) {
	let n = be(e, t);
	return {
		parts: (n === "humanoid" ? xe : n === "quadruped" ? Se : n === "bird" ? Ce : []).map(([e, t, n]) => ({
			name: e,
			...t ? { parent: t } : {},
			...n ? { mirror: "x" } : {}
		})),
		clips: n === "none" ? {} : n === "humanoid" ? {
			...Te,
			...Ee
		} : {
			idle: Te.idle,
			marche: Te.marche,
			course: Te.course,
			saut: Te.saut,
			assis: Te.assis
		},
		clip: n === "none" ? "" : "idle",
		rig: n,
		roles: Object.fromEntries(Object.keys(Oe).map((e) => [e, ""]))
	};
}
var Oe = {
	maillot: "cloth1",
	haut: "cloth1",
	short: "cloth2",
	bas: "cloth2",
	chaussette: "cloth3",
	detail: "cloth3",
	chaussure: "leather",
	cuir: "leather",
	peau: "skin",
	fourrure: "skin",
	museau: "white",
	truffe: "black",
	oreille: "sky",
	bec: "orange",
	criniere: "hair",
	marques: "bark",
	boutQueue: "paper",
	cornes: "leaf2",
	cheveux: "hair",
	oeil: "eye",
	accent: "accent",
	metal: "metal",
	bois: "wood",
	ecorce: "bark",
	feuillage: "leaf",
	fleur: "flower",
	pierre: "stone",
	mur: "wall",
	toit: "roof",
	bordure: "trim",
	vitre: "glass",
	sol: "ground",
	herbe: "grass",
	chemin: "path",
	route: "road",
	eau: "water",
	rouge: "red",
	orange: "orange",
	jaune: "yellow",
	vert: "green",
	bleu: "blue",
	violet: "purple",
	blanc: "white",
	noir: "black"
};
function ke(e, t) {
	let n = e.models && typeof e.models == "object" && !Array.isArray(e.models) ? e.models : null;
	if (!n || !Array.isArray(e.place)) return e;
	let r = (e) => !!e && typeof e == "object" && !Array.isArray(e);
	if (!e.place.some((e) => r(e) && (r(e.params) || e.genSeed !== void 0))) return e;
	let i = { ...n }, a = 0, o = e.place.map((e, o) => {
		if (!r(e) || !r(e.params) && e.genSeed === void 0) return e;
		let { params: c, genSeed: l, ...u } = e, d = typeof e.model == "string" ? e.model : "", f = Object.prototype.hasOwnProperty.call(n, d) ? n[d] : null;
		if (!f || typeof f.gen != "string") return t.push({
			path: `place.${o}.params`,
			message: "params / genSeed : seulement pour un modèle gen"
		}), u;
		let p = `${d}~${s(JSON.stringify([r(c) ? c : null, typeof l == "string" || typeof l == "number" ? l : null])).toString(36)}`;
		if (!Object.prototype.hasOwnProperty.call(i, p)) {
			if (++a > 64) return a === 65 && t.push({
				path: `place.${o}`,
				message: "plus de 64 variantes gen : modèle de base utilisé"
			}), u;
			i[p] = {
				...f,
				params: {
					...r(f.params) ? f.params : {},
					...r(c) ? c : {}
				},
				seed: typeof l == "string" || typeof l == "number" ? l : f.seed ?? d
			};
		}
		return {
			...u,
			model: p
		};
	});
	return {
		...e,
		models: i,
		place: o
	};
}
// src/shared/expr.ts
var z = (e) => typeof e == "number" ? e : typeof e == "boolean" ? +!!e : Number(e) || 0, Ae = {
	min: {
		arity: [1, 16],
		doc: "plus petit",
		fn: (e, t) => Math.min(...t.map(z))
	},
	max: {
		arity: [1, 16],
		doc: "plus grand",
		fn: (e, t) => Math.max(...t.map(z))
	},
	clamp: {
		arity: [3, 3],
		doc: "clamp(x, a, b)",
		fn: (e, [t, n, r]) => Math.min(z(r), Math.max(z(n), z(t)))
	},
	mix: {
		arity: [3, 3],
		doc: "mix(a, b, t)",
		fn: (e, [t, n, r]) => z(t) + (z(n) - z(t)) * z(r)
	},
	abs: {
		arity: [1, 1],
		doc: "valeur absolue",
		fn: (e, [t]) => Math.abs(z(t))
	},
	floor: {
		arity: [1, 1],
		doc: "partie entière",
		fn: (e, [t]) => Math.floor(z(t))
	},
	ceil: {
		arity: [1, 1],
		doc: "entier supérieur",
		fn: (e, [t]) => Math.ceil(z(t))
	},
	round: {
		arity: [1, 1],
		doc: "arrondi",
		fn: (e, [t]) => Math.round(z(t))
	},
	sqrt: {
		arity: [1, 1],
		doc: "racine",
		fn: (e, [t]) => Math.sqrt(Math.max(0, z(t)))
	},
	pow: {
		arity: [2, 2],
		doc: "puissance",
		fn: (e, [t, n]) => z(t) ** +z(n)
	},
	sin: {
		arity: [1, 1],
		doc: "sinus (degrés)",
		fn: (e, [t]) => Math.sin(z(t) * Math.PI / 180)
	},
	cos: {
		arity: [1, 1],
		doc: "cosinus (degrés)",
		fn: (e, [t]) => Math.cos(z(t) * Math.PI / 180)
	},
	rand: {
		arity: [0, 2],
		doc: "rand() ∈ [0,1[, rand(a, b)",
		fn: (e, t) => t.length === 2 ? e.rng.range(z(t[0]), z(t[1])) : t.length === 1 ? e.rng.range(0, z(t[0])) : e.rng.next()
	},
	randint: {
		arity: [2, 2],
		doc: "entier dans [a, b]",
		fn: (e, [t, n]) => e.rng.int(z(t), z(n))
	},
	pick: {
		arity: [1, 32],
		doc: "une des valeurs au hasard",
		fn: (e, t) => e.rng.pick(t)
	},
	chance: {
		arity: [1, 1],
		doc: "vrai avec la probabilité p",
		fn: (e, [t]) => e.rng.chance(z(t))
	},
	noise: {
		arity: [2, 2],
		doc: "bruit lisse en (x, y), ∈ [-1, 1]",
		fn: (e, [n, r]) => t(z(n), z(r))
	}
}, je = /* @__PURE__ */ new Set([
	"and",
	"or",
	"not",
	"true",
	"false",
	"pi"
]);
function Me(e) {
	let t = [], n = /\s*(?:(\d+(?:\.\d+)?(?:e[+-]?\d+)?|\.\d+)|('(?:[^'\\]|\\.)*')|([A-Za-z_][A-Za-z0-9_.]*)|(<=|>=|==|!=|&&|\|\||[-+*/%^(),?:<>!]))/y, r = 0;
	for (; r < e.length;) {
		if (/\s/.test(e[r])) {
			r++;
			continue;
		}
		n.lastIndex = r;
		let i = n.exec(e);
		if (!i) throw Error(`caractère inattendu « ${e[r]} » en position ${r}`);
		t.push(i[1] ?? i[2] ?? i[3] ?? i[4]), r = n.lastIndex;
	}
	return t;
}
var Ne = {
	"||": 1,
	or: 1,
	"&&": 2,
	and: 2,
	"==": 3,
	"!=": 3,
	"<": 4,
	">": 4,
	"<=": 4,
	">=": 4,
	"+": 5,
	"-": 5,
	"*": 6,
	"/": 6,
	"%": 6,
	"^": 8
};
function Pe(e) {
	let t = 0, n = () => e[t], r = (n) => {
		let r = e[t++];
		if (n && r !== n) throw Error(`« ${n} » attendu, « ${r ?? "fin"} » trouvé`);
		return r;
	}, i = () => {
		let e = r();
		if (e === void 0) throw Error("expression incomplète");
		if (e === "(") {
			let e = o(0);
			return r(")"), e;
		}
		if (e === "-" || e === "!" || e === "not") return {
			k: "un",
			op: e === "-" ? "-" : "!",
			a: a(7)
		};
		if (/^[\d.]/.test(e)) return {
			k: "num",
			v: Number(e)
		};
		if (e[0] === "'") return {
			k: "str",
			v: e.slice(1, -1).replace(/\\(.)/g, "$1")
		};
		if (e === "true" || e === "false") return {
			k: "num",
			v: +(e === "true")
		};
		if (e === "pi") return {
			k: "num",
			v: Math.PI
		};
		if (/^[A-Za-z_]/.test(e)) {
			if (n() === "(") {
				r("(");
				let t = [];
				if (n() !== ")") for (; t.push(o(0)), n() === ",";) r(",");
				r(")");
				let i = Ae[e];
				if (!i) throw Error(`fonction inconnue « ${e} » (connues : ${Object.keys(Ae).join(", ")})`);
				if (t.length < i.arity[0] || t.length > i.arity[1]) throw Error(`${e} : ${t.length} argument(s), attendu ${i.arity[0]}–${i.arity[1]}`);
				return {
					k: "call",
					fn: e,
					args: t
				};
			}
			if (je.has(e)) throw Error(`mot réservé « ${e} »`);
			return {
				k: "var",
				name: e
			};
		}
		throw Error(`« ${e} » inattendu`);
	}, a = (e) => {
		let t = i();
		for (;;) {
			let i = n(), o = i === void 0 ? void 0 : Ne[i];
			if (o === void 0 || o < e) break;
			r();
			let s = a(i === "^" ? o : o + 1);
			t = {
				k: "bin",
				op: i,
				a: t,
				b: s
			};
		}
		return t;
	}, o = (e) => {
		let t = a(e || 1);
		if (n() === "?") {
			r("?");
			let e = o(0);
			return r(":"), {
				k: "tern",
				c: t,
				a: e,
				b: o(0)
			};
		}
		return t;
	}, s = o(0);
	if (t < e.length) throw Error(`« ${e[t]} » inattendu`);
	return s;
}
var Fe = (e, t) => !!e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, t);
function Ie(e, t) {
	if (Fe(e, t)) return e[t];
	let n = e;
	for (let r of t.split(".")) if (Fe(n, r) && ![
		"__proto__",
		"prototype",
		"constructor"
	].includes(r)) n = n[r];
	else throw Error(`variable inconnue « ${t} » (connues : ${Object.keys(e).slice(0, 20).join(", ")})`);
	return n;
}
function Le(e, t) {
	switch (e.k) {
		case "num":
		case "str": return e.v;
		case "var": {
			let n = Ie(t.vars, e.name);
			return typeof n == "number" || typeof n == "string" || typeof n == "boolean" ? n : z(n);
		}
		case "un": {
			let n = Le(e.a, t);
			return e.op === "-" ? -z(n) : !z(n);
		}
		case "tern": return z(Le(e.c, t)) ? Le(e.a, t) : Le(e.b, t);
		case "call": return Ae[e.fn].fn(t, e.args.map((e) => Le(e, t)));
		case "bin": {
			if (e.op === "&&" || e.op === "and") return !!z(Le(e.a, t)) && !!z(Le(e.b, t));
			if (e.op === "||" || e.op === "or") return !!z(Le(e.a, t)) || !!z(Le(e.b, t));
			let n = Le(e.a, t), r = Le(e.b, t);
			switch (e.op) {
				case "+": return typeof n == "string" || typeof r == "string" ? `${n}${r}` : z(n) + z(r);
				case "-": return z(n) - z(r);
				case "*": return z(n) * z(r);
				case "/": return z(r) === 0 ? 0 : z(n) / z(r);
				case "%": return z(r) === 0 ? 0 : z(n) % z(r);
				case "^": return z(n) ** +z(r);
				case "==": return n === r || typeof n != "string" && typeof r != "string" && z(n) === z(r);
				case "!=": return !(n === r || typeof n != "string" && typeof r != "string" && z(n) === z(r));
				case "<": return z(n) < z(r);
				case ">": return z(n) > z(r);
				case "<=": return z(n) <= z(r);
				case ">=": return z(n) >= z(r);
			}
		}
	}
	return 0;
}
var Re = /* @__PURE__ */ new Map();
function ze(e) {
	let t = Re.get(e);
	if (!t) {
		try {
			t = Pe(Me(e));
		} catch (e) {
			t = e instanceof Error ? e : Error(String(e));
		}
		Re.size > 4e3 && Re.clear(), Re.set(e, t);
	}
	if (t instanceof Error) throw t;
	return t;
}
function Be(e) {
	let t = e.trimStart().startsWith("=") ? e.trimStart().slice(1) : e, n = /* @__PURE__ */ new Set(), r = (e) => {
		switch (e.k) {
			case "var":
				n.add(e.name.split(".")[0]);
				break;
			case "un":
				r(e.a);
				break;
			case "bin":
				r(e.a), r(e.b);
				break;
			case "tern":
				r(e.c), r(e.a), r(e.b);
				break;
			case "call": e.args.forEach(r);
		}
	};
	try {
		r(ze(t));
	} catch {
		return [];
	}
	return [...n];
}
var Ve = (e) => typeof e == "string" && e.trimStart().startsWith("=");
function He(e, t) {
	return Le(ze(e.trimStart().startsWith("=") ? e.trimStart().slice(1) : e), t);
}
function Ue(e, t, n, r = "", i = 0) {
	if (Ve(e)) try {
		return He(e, t);
	} catch (e) {
		return n(r, e.message), i;
	}
	if (Array.isArray(e)) return e.map((e, a) => Ue(e, t, n, `${r}[${a}]`, i));
	if (e && typeof e == "object") {
		let a = {};
		for (let [o, s] of Object.entries(e)) a[o] = Ue(s, t, n, r ? `${r}.${o}` : o, i);
		return a;
	}
	return e;
}
// src/shared/rng.ts
function We(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t ^= t >>> 16, t = Math.imul(t, 2246822507), t ^= t >>> 13, t = Math.imul(t, 3266489909), t ^= t >>> 16, t >>> 0;
}
var Ge = class e {
	constructor(e = 1) {
		this.key = String(e);
		let t = We(this.key);
		this.s0 = t, this.s1 = We(this.key + "/a"), this.s2 = We(this.key + "/b"), this.s3 = 1;
		for (let e = 0; e < 12; e++) this.next();
	}
	fork(t) {
		return new e(`${this.key}/${t}`);
	}
	next() {
		let e = (this.s0 + this.s1 | 0) + this.s3 | 0;
		return this.s3 = this.s3 + 1 | 0, this.s0 = this.s1 ^ this.s1 >>> 9, this.s1 = this.s2 + (this.s2 << 3) | 0, this.s2 = this.s2 << 21 | this.s2 >>> 11, this.s2 = this.s2 + e | 0, (e >>> 0) / 4294967296;
	}
	range(e, t) {
		return e + (t - e) * this.next();
	}
	int(e, t) {
		return Math.floor(this.range(e, t + 1));
	}
	chance(e) {
		return this.next() < e;
	}
	pick(e) {
		return e[Math.floor(this.next() * e.length)];
	}
	weighted(e) {
		let t = e.reduce((e, [, t]) => e + Math.max(0, t), 0), n = this.next() * t;
		for (let [t, r] of e) if (n -= Math.max(0, r), n <= 0) return t;
		return e[e.length - 1][0];
	}
	snapshot() {
		return [
			this.s0,
			this.s1,
			this.s2,
			this.s3
		];
	}
	restore(e) {
		[this.s0, this.s1, this.s2, this.s3] = e;
	}
	normal() {
		let e = 1 - this.next();
		return Math.sqrt(-2 * Math.log(e)) * Math.cos(2 * Math.PI * this.next());
	}
	vary(e, t) {
		return e * (1 + this.range(-t, t));
	}
}, Ke = [
	"nombre",
	"choix",
	"couleur",
	"matiere",
	"bool",
	"texte"
], qe = {
	variantsPerModel: 32,
	variants: 512,
	depth: 4,
	uses: 64,
	levels: 16
}, B = (e) => !!e && typeof e == "object" && !Array.isArray(e), Je = (e, t) => Object.prototype.hasOwnProperty.call(e, t), Ye = (e) => typeof e == "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e.trim()), Xe = (e) => typeof e == "number" && Number.isFinite(e), Ze = (e) => e.replace(/[^\w-]/g, ""), Qe = (e) => Math.round(e * 1e4) / 1e4;
function $e(e) {
	return Ve(e) ? !0 : Array.isArray(e) ? e.some($e) : B(e) ? Object.values(e).some($e) : !1;
}
function et(e, t, n = "", r = 0) {
	if (Ve(e)) t(e, n, r);
	else if (Array.isArray(e)) e.forEach((e) => et(e, t, n, r + 1));
	else if (B(e)) for (let [n, i] of Object.entries(e)) et(i, t, n, r + 1);
}
function tt(e, t, n) {
	let r = B(e) && Je(e, "default") ? e : { default: e }, i = Array.isArray(r.options) ? r.options.filter((e) => typeof e == "number" || typeof e == "string" || typeof e == "boolean").slice(0, 64) : void 0, a = r.default;
	typeof a != "number" && typeof a != "string" && typeof a != "boolean" && (a = i?.length ? i[0] : 0, B(e) && Je(e, "default") && n.push({
		path: `${t}.default`,
		message: "valeur par défaut attendue (nombre, texte ou booléen)"
	}));
	let o;
	typeof r.type == "string" && Ke.includes(r.type) ? o = r.type : (r.type !== void 0 && n.push({
		path: `${t}.type`,
		message: `type inconnu (${Ke.join(", ")})`
	}), o = i?.length ? "choix" : typeof a == "number" ? "nombre" : typeof a == "boolean" ? "bool" : Ye(a) ? "couleur" : "texte");
	let s = {
		type: o,
		default: a
	};
	return Xe(r.min) && (s.min = r.min), Xe(r.max) && (s.max = r.max), s.min !== void 0 && s.max !== void 0 && s.min > s.max && ([s.min, s.max] = [s.max, s.min]), Xe(r.step) && r.step > 0 && (s.step = r.step), i?.length && (s.options = i), typeof r.unit == "string" && (s.unit = r.unit.slice(0, 12)), typeof r.doc == "string" && (s.doc = r.doc.slice(0, 200)), s;
}
function nt(e, t, n, r, i) {
	switch (e.type) {
		case "nombre": {
			if (!Xe(t)) return t !== void 0 && i.push({
				path: r,
				message: "nombre attendu : valeur par défaut gardée"
			}), e.default;
			let a = t;
			if (e.min !== void 0 && a < e.min && (a = e.min), e.max !== void 0 && a > e.max && (a = e.max), e.step) {
				let t = e.min ?? 0;
				a = t + Math.round((a - t) / e.step) * e.step, e.max !== void 0 && a > e.max && (a -= e.step);
			} else if (n) {
				if (e.min !== void 0 && e.max !== void 0 && e.max > e.min) {
					let t = qe.levels - 1;
					a = e.min + Math.round((a - e.min) / (e.max - e.min) * t) / t * (e.max - e.min);
				} else a = Math.round(a * 100) / 100;
			}
			return Qe(a);
		}
		case "choix": {
			let n = e.options ?? [];
			if (n.includes(t)) return t;
			let a = n.find((e) => String(e) === String(t));
			return a === void 0 ? (t !== void 0 && i.push({
				path: r,
				message: `choix inconnu « ${String(t)} » (${n.join(", ")})`
			}), e.default) : a;
		}
		case "couleur": return Ye(t) ? t.trim().toLowerCase() : (t !== void 0 && i.push({
			path: r,
			message: "couleur #rrggbb attendue"
		}), e.default);
		case "bool": return typeof t == "boolean" ? t : typeof t == "number" ? t !== 0 : e.default;
		default: return typeof t == "string" ? t.slice(0, 80) : typeof t == "number" || typeof t == "boolean" ? String(t) : e.default;
	}
}
function rt(e, t, n) {
	let r = B(e.models) ? e.models : {}, i = {}, a = n.unit, o = Array.isArray(e.place) ? e.place : [], s = n.catalogue ?? {}, c = (e) => Je(r, e) ? B(r[e]) ? r[e] : null : Je(s, e) ? s[e] : null, l = (e) => B(e.params) && Object.values(e.params).some((e) => B(e) && Je(e, "default")) || Array.isArray(e.use) || B(e.vars) || e.unite !== void 0 || Array.isArray(e.parts) && e.parts.some((e) => B(e) && e.if !== void 0) || B(e.slots) || typeof e.famille == "string" || e.souple === !0 || $e(e.parts) || $e(e.clips) || Array.isArray(e.parts) && e.parts.some((e) => B(e) && e.matiere !== void 0), u = /* @__PURE__ */ new Set();
	for (let [e, t] of Object.entries(r)) B(t) && !n.isGen(t) && (a !== 1 || l(t)) && u.add(e);
	for (let e of o) {
		if (!B(e) || typeof e.model != "string") continue;
		let t = c(e.model);
		t && !n.isGen(t) && (B(e.params) || B(e.slots) || !Je(r, e.model)) && u.add(e.model);
	}
	if (!u.size && a === 1) return {
		src: e,
		prefabs: i
	};
	let d = /* @__PURE__ */ new Map(), f = (e) => {
		let r = d.get(e);
		if (r) return r;
		let i = c(e);
		if (!i || n.isGen(i)) return null;
		let o = `models.${e}`, s = {};
		if (B(i.params)) for (let [e, n] of Object.entries(i.params).slice(0, 48)) s[e] = tt(n, `${o}.params.${e}`, t);
		let l = {};
		if (B(i.slots)) for (let [e, t] of Object.entries(i.slots).slice(0, 16)) B(t) && (l[Ze(e)] = {
			accepte: typeof t.accepte == "string" ? t.accepte : "",
			default: typeof t.default == "string" ? t.default : "",
			raw: t
		});
		let u = /* @__PURE__ */ new Map(), f = (e, t) => {
			let n = e.trimStart().slice(1).trim();
			for (let r of Be(e)) {
				let e = u.get(r) ?? {
					color: 0,
					other: 0
				};
				t && n === r ? e.color++ : e.other++, u.set(r, e);
			}
		};
		for (let e of Array.isArray(i.parts) ? i.parts : []) if (B(e)) for (let [t, n] of Object.entries(e)) t === "color" && Ve(n) ? f(n, !0) : et(n, (e) => f(e, !1));
		for (let e of [
			"use",
			"slots",
			"clips",
			"vars"
		]) et(i[e], (e) => f(e, !1));
		let p = /* @__PURE__ */ new Set();
		for (let [e, t] of Object.entries(s)) {
			let n = u.get(e);
			t.type === "couleur" && n && n.color > 0 && n.other === 0 && p.add(e);
		}
		let m = {
			params: s,
			famille: typeof i.famille == "string" ? i.famille.slice(0, 40) : "",
			tags: Array.isArray(i.tags) ? i.tags.filter((e) => typeof e == "string").slice(0, 16) : [],
			pose: typeof i.pose == "string" ? i.pose.slice(0, 20) : "",
			degagement: Xe(i.degagement) ? Math.max(0, i.degagement) : 0,
			souple: i.souple === !0,
			slots: Object.fromEntries(Object.entries(l).map(([e, t]) => [e, {
				accepte: t.accepte,
				default: t.default
			}])),
			variants: []
		}, h = i.unite === "m";
		i.unite !== void 0 && !h && t.push({
			path: `${o}.unite`,
			message: "seule valeur admise sur un modèle : \"m\" (modèle écrit en mètres)"
		}), h && a !== 1 && (m.params = Object.fromEntries(Object.entries(s).map(([e, t]) => {
			if (t.unit !== "m") return [e, t];
			let r = (e) => typeof e == "number" ? Qe(e / a) : e;
			return [e, {
				...t,
				default: r(t.default),
				...t.min === void 0 ? {} : { min: r(t.min) },
				...t.max === void 0 ? {} : { max: r(t.max) },
				...t.step === void 0 ? {} : { step: r(t.step) },
				...t.options ? { options: t.options.map((e) => r(e)) } : {},
				unit: n.unitName ?? "m"
			}];
		})));
		let g = {
			name: e,
			raw: i,
			native: h,
			specs: s,
			free: p,
			slots: l,
			info: m,
			variants: /* @__PURE__ */ new Map(),
			preset: typeof i.preset == "string"
		};
		return d.set(e, g), g;
	}, p = (e, n, r, i, o = a) => {
		let s = B(n) ? n : {}, c = o / (e.native ? 1 : a), l = (e, n) => t.push({
			path: e || i,
			message: n
		}), u = {};
		for (let [n, a] of Object.entries(e.specs)) {
			let e = Je(s, n) ? s[n] : void 0, o = Ve(e), d = o ? Ue(e, r, l, `${i}.${n}`, void 0) : e;
			c !== 1 && a.unit === "m" && typeof d == "number" && (d = Qe(d * c)), u[n] = nt(a, d, o, `${i}.${n}`, t);
		}
		for (let [n, a] of Object.entries(s)) {
			if (Je(e.specs, n)) continue;
			if (!e.preset) {
				t.push({
					path: `${i}.${n}`,
					message: `paramètre inconnu (${Object.keys(e.specs).join(", ") || "aucun paramètre déclaré"})`
				});
				continue;
			}
			let o = Ue(a, r, l, `${i}.${n}`, void 0);
			(typeof o == "number" || typeof o == "string" || typeof o == "boolean") && (u[n] = o);
		}
		return u;
	}, m = (e, n, r) => {
		let i = B(n) ? n : {}, a = {};
		for (let n of Object.keys(i)) Je(e.slots, Ze(n)) || t.push({
			path: `${r}.${n}`,
			message: `emplacement inconnu (${Object.keys(e.slots).join(", ") || "aucun"})`
		});
		for (let [n, o] of Object.entries(e.slots)) {
			let e = Je(i, n) ? i[n] : void 0, s = o.default ? {
				model: o.default,
				params: {}
			} : null;
			if (e === null || e === !1 || e === "" ? s = null : typeof e == "string" ? s = {
				model: e,
				params: {}
			} : B(e) && typeof e.model == "string" ? s = {
				model: e.model,
				params: B(e.params) ? e.params : {}
			} : B(e) && s && (s = {
				model: s.model,
				params: B(e.params) ? e.params : {}
			}), s) {
				let e = c(s.model), i = e && typeof e.famille == "string" ? e.famille : "";
				e ? o.accepte && i !== o.accepte && (t.push({
					path: `${r}.${n}`,
					message: `emplacement réservé à la famille « ${o.accepte} » (« ${s.model} » : ${i || "sans famille"})`
				}), s = o.default && o.default !== s.model ? {
					model: o.default,
					params: {}
				} : null) : (t.push({
					path: `${r}.${n}`,
					message: `modèle inconnu « ${s.model} »`
				}), s = o.default && o.default !== s.model ? {
					model: o.default,
					params: {}
				} : null);
			}
			a[n] = s;
		}
		return a;
	}, h = (e, r, i, o, s, l, u) => {
		let d = new Ge(o), g = {
			vars: { ...r },
			rng: d
		}, _ = (e, n) => t.push({
			path: e || u,
			message: n
		}), v = [], y = e.native ? 1 : a;
		if (B(e.raw.vars)) for (let [t, n] of Object.entries(e.raw.vars).slice(0, 32)) {
			let e = Ue(n, g, _, `${u}.vars.${t}`, 0);
			(typeof e == "number" || typeof e == "string" || typeof e == "boolean") && (g.vars[t] = e);
		}
		let b = (e, t) => e.if === void 0 || !!Ue(e.if, g, _, `${t}.if`, !1);
		(Array.isArray(e.raw.parts) ? e.raw.parts : []).forEach((r, i) => {
			if (!B(r) || !b(r, `${u}.parts.${i}`)) return;
			let a = { ...r };
			if (delete a.if, !s && Ve(a.color)) {
				let t = a.color.trimStart().slice(1).trim();
				e.free.has(t) && (delete a.color, a.role = `~${t}`);
			}
			let o = Ue(a, g, _, `${u}.parts.${i}`, 0);
			if (o.matiere !== void 0) {
				let e = String(o.matiere), r = Je(n.matieres, e) ? n.matieres[e] : null;
				r ? (r.color && o.color === void 0 && (o.color = r.color), r.tex !== void 0 && o.tex === void 0 && (o.tex = r.tex), r.glow !== void 0 && o.glow === void 0 && (o.glow = r.glow), r.finish !== void 0 && o.finish === void 0 && (o.finish = r.finish)) : t.push({
					path: `${u}.parts.${i}.matiere`,
					message: `matière inconnue « ${e} » (${Object.keys(n.matieres).join(", ")})`
				}), o = { ...o }, delete o.matiere;
			}
			v.push(y === 1 ? o : n.scalePart(o, y));
		});
		let x = [];
		(Array.isArray(e.raw.use) ? e.raw.use : []).slice(0, qe.uses).forEach((e, t) => B(e) && b(e, `${u}.use.${t}`) && x.push({
			raw: e,
			path: `${u}.use.${t}`
		}));
		for (let [t, n] of Object.entries(e.slots)) i[t] && x.push({
			raw: {
				...n.raw,
				name: t
			},
			path: `${u}.slots.${t}`,
			choice: i[t]
		});
		let S = /* @__PURE__ */ new Set(), C = 0;
		for (let r of x) {
			let i = r.choice ? r.choice.model : typeof r.raw.model == "string" ? r.raw.model : "", s = f(i);
			if (!s) {
				let e = c(i);
				t.push({
					path: r.path,
					message: e ? `« ${i} » vient d'un générateur : il ne peut pas être déplié dans un autre modèle (placez-le à part)` : `modèle inconnu « ${i} »`
				});
				continue;
			}
			if (l.includes(i) || i === e.name) {
				t.push({
					path: r.path,
					message: `cycle : « ${i} » se contient lui-même`
				});
				continue;
			}
			if (l.length + 1 >= qe.depth) {
				t.push({
					path: r.path,
					message: `plus de ${qe.depth} niveaux de modèles imbriqués`
				});
				continue;
			}
			let u = r.raw.repeat === void 0 ? 1 : Ue(r.raw.repeat, g, _, `${r.path}.repeat`, 1), b = Math.max(0, Math.min(qe.uses, Math.round(Xe(u) ? u : 1))), x = Ze(typeof r.raw.name == "string" && r.raw.name ? r.raw.name : i) || "piece";
			for (let c = 0; c < b; c++) {
				if (++C > qe.uses) {
					t.push({
						path: r.path,
						message: `plus de ${qe.uses} sous-modèles : suite ignorée`
					});
					break;
				}
				let u = {
					vars: {
						...g.vars,
						i: c,
						n: b
					},
					rng: d.fork(`${x}/${c}`)
				}, f = b > 1 ? `${x}${c}` : x;
				for (; S.has(f);) f += "_";
				S.add(f);
				let w = { name: f };
				for (let e of [
					"at",
					"rot",
					"scale",
					"parent"
				]) r.raw[e] !== void 0 && (w[e] = Ue(r.raw[e], u, _, `${r.path}.${e}`, 0));
				v.push(y === 1 ? w : n.scalePart(w, y));
				let T = r.choice ? r.choice.params : r.raw.params, E = p(s, T, u, `${r.path}.params`, r.choice ? a : y), D = m(s, r.raw.slots, `${r.path}.slots`), O = `${o}/${f}`, k = h(s, E, D, O, !0, [...l, e.name], `models.${i}`);
				if (s.preset) {
					let e = n.presetParts?.(s.raw, E, `${s.raw.seed ?? i}`) ?? null;
					if (!e) t.push({
						path: r.path,
						message: `« ${i} » repose sur un préréglage : non déplié ici`
					});
					else {
						let t = e.parts.map((t) => {
							let n = typeof t.role == "string" ? t.role : "";
							return t.color === void 0 && n && e.roles && Ye(e.roles[n]) ? {
								...t,
								color: e.roles[n]
							} : { ...t };
						});
						for (let e of k) {
							let n = typeof e.name == "string" ? t.findIndex((t) => t.name === e.name) : -1;
							n >= 0 ? t[n] = {
								...t[n],
								...e
							} : t.push(e);
						}
						k = t;
					}
				}
				k.forEach((e, t) => {
					let n = Ze(typeof e.name == "string" && e.name ? e.name : `piece${t}`);
					v.push({
						...e,
						name: `${f}_${n}`,
						parent: typeof e.parent == "string" && e.parent ? `${f}_${Ze(e.parent)}` : f
					});
				});
			}
		}
		return v;
	}, g = { ...r };
	for (let e of u) delete g[e];
	let _ = 0, v = !1, y = (e, t, n) => {
		let r = 0;
		for (let [i, a] of Object.entries(e.specs)) {
			if (e.free.has(i)) continue;
			let o = t[i], s = n[i];
			typeof o == "number" && typeof s == "number" ? r += Math.abs(o - s) / (a.max !== void 0 && a.min !== void 0 && a.max > a.min ? a.max - a.min : Math.max(1, Math.abs(o), Math.abs(s))) : o !== s && (r += 1);
		}
		return r;
	}, b = (e, r, i, o) => {
		let s = {}, c = [];
		for (let t of Object.keys(r).sort()) e.free.has(t) ? s[`~${t}`] = String(r[t]) : c.push([t, r[t]]);
		let l = JSON.stringify([c, i]), u = `${e.name}~${We(l).toString(36)}`;
		if (!e.variants.has(u)) {
			if (e.variants.size >= qe.variantsPerModel || _ >= qe.variants) {
				v || t.push({
					path: o,
					message: `plus de ${qe.variantsPerModel} variantes de « ${e.name} » (ou ${qe.variants} au total) : la plus proche est réutilisée ; donnez un step ou des options aux paramètres`
				}), v = !0;
				let n = "", i = Infinity;
				for (let [t, a] of e.variants) {
					let o = y(e, r, a);
					o < i && ([n, i] = [t, o]);
				}
				if (n) return {
					model: n,
					roles: s
				};
			}
			_++, e.variants.set(u, r), e.info.variants.push(u);
			let { params: c, use: l, slots: d, parts: f, clips: p, famille: m, tags: b, pose: x, degagement: S, vars: C, unite: w, souple: T, ...E } = e.raw, D = h(e, r, i, `${e.raw.seed ?? e.name}/${u}`, !1, [], `models.${e.name}`), O = {
				...E,
				parts: D
			};
			if (e.preset && (O.params = r, E.seed === void 0 && (O.seed = e.name)), B(p)) {
				let i = Ue(p, {
					vars: { ...r },
					rng: new Ge(`${e.name}/clips`)
				}, (n, r) => t.push({
					path: n || `models.${e.name}.clips`,
					message: r
				}), `models.${e.name}.clips`, 0);
				O.clips = a !== 1 && !e.native ? Object.fromEntries(Object.entries(i).map(([e, t]) => [e, B(t) ? n.scaleClip(t, a) : t])) : i;
			}
			g[u] = O;
		}
		return {
			model: u,
			roles: s
		};
	}, x = o.map((e, r) => {
		if (!B(e)) return e;
		let i = a === 1 ? e : n.scalePlace(e, a), o = typeof i.model == "string" ? i.model : "";
		if (!u.has(o)) return i;
		let s = f(o);
		if (!s) return i;
		let c = `place.${r}`, { params: l, slots: d, ...h } = i;
		i = h;
		let g = m(s, d, `${c}.slots`), _ = B(i.roles) ? i.roles : {}, v = n.copies(i), y = new Ge(`${i.seed ?? r}/${o}/params`);
		if (v > 1 && $e(l)) {
			let e = [];
			for (let t = 0; t < v; t++) {
				let n = b(s, p(s, l, {
					vars: {
						i: t,
						n: v
					},
					rng: y.fork(t)
				}, `${c}.params`), g, c);
				e.push(n);
			}
			return it(t), {
				...i,
				model: e[0]?.model ?? o,
				copies: e
			};
		}
		let x = b(s, p(s, l, {
			vars: {
				i: 0,
				n: 1
			},
			rng: y.fork(0)
		}, `${c}.params`), g, c);
		return {
			...i,
			model: x.model,
			roles: {
				...x.roles,
				..._
			}
		};
	});
	for (let [e, t] of Object.entries(r)) {
		if (!B(t) || n.isGen(t) || !l(t)) continue;
		let r = f(e);
		r && (i[e] = r.info);
	}
	for (let e of u) !Je(r, e) && d.get(e)?.info.variants.length && (i[e] = d.get(e).info);
	for (let e of u) !Je(i, e) && d.get(e)?.info.variants.length && Object.keys(d.get(e).specs).length && (i[e] = d.get(e).info);
	return {
		src: {
			...e,
			models: g,
			place: x
		},
		prefabs: i
	};
}
function it(e) {
	let t = /* @__PURE__ */ new Set(), n = 0;
	for (let r of e) {
		let i = `${r.path}\u0000${r.message}`;
		t.has(i) || (t.add(i), e[n++] = r);
	}
	e.length = n;
}
// src/shared/monde/geometry.ts
var at = class {
	constructor() {
		this.pos = [], this.nrm = [], this.uv = [], this.idx = [];
	}
	v(e, t, n, r, i, a, o = 0, s = 0) {
		let c = Math.hypot(r, i, a) || 1;
		return this.pos.push(e, t, n), this.uv.push(o, s), this.nrm.push(r / c, i / c, a / c), this.pos.length / 3 - 1;
	}
	tri(e, t, n) {
		this.idx.push(e, t, n);
	}
	quad(e, t, n, r) {
		this.idx.push(e, t, n, e, n, r);
	}
	done(e) {
		let t = new Float32Array(this.pos);
		if (e[0] || e[1] || e[2]) for (let n = 0; n < t.length; n += 3) t[n] += e[0], t[n + 1] += e[1], t[n + 2] += e[2];
		return {
			pos: t,
			nrm: new Float32Array(this.nrm),
			uv: new Float32Array(this.uv),
			idx: new Uint32Array(this.idx)
		};
	}
}, ot = [
	8,
	14,
	24
];
function st(e, t, n, r = Math.PI * 2, i = !1, a = !1) {
	let o = t.length, s = r >= Math.PI * 2 - 1e-6, c = s ? n : n + 1, l = e.pos.length / 3, u = Math.max(...t.map((e) => e[0])), d = 0;
	for (let i = 0; i < o; i++) {
		let [a, s] = t[i];
		i && (d += Math.hypot(a - t[i - 1][0], s - t[i - 1][1]));
		let l = t[Math.max(0, i - 1)], f = t[Math.min(o - 1, i + 1)], p = f[0] - l[0], m = f[1] - l[1], h = -p;
		for (let t = 0; t < c; t++) {
			let i = t / n * r, o = Math.cos(i), c = Math.sin(i);
			e.v(a * o, s, a * c, m * o, h, m * c, i * u, d);
		}
	}
	for (let t = 0; t < o - 1; t++) for (let r = 0; r < n; r++) {
		let n = s ? (r + 1) % c : r + 1, i = l + t * c + r, a = l + t * c + n, o = l + (t + 1) * c + n, u = l + (t + 1) * c + r;
		e.quad(i, u, o, a);
	}
	let f = (i, a) => {
		let [o, l] = t[i];
		if (o < 1e-6) return;
		let u = e.v(0, l, 0, 0, a ? 1 : -1, 0), d = [];
		for (let t = 0; t < c; t++) {
			let i = t / n * r;
			d.push(e.v(o * Math.cos(i), l, o * Math.sin(i), 0, a ? 1 : -1, 0, o * Math.cos(i), o * Math.sin(i)));
		}
		for (let t = 0; t < n; t++) {
			let n = s ? (t + 1) % c : t + 1;
			a ? e.tri(u, d[n], d[t]) : e.tri(u, d[t], d[n]);
		}
	};
	i && f(0, !1), a && f(o - 1, !0);
}
function ct(e, t, n, r, i) {
	let a = Math.max(4, Math.round(i * .6)), o = e.pos.length / 3;
	for (let o = 0; o <= a; o++) {
		let s = o / a * Math.PI, c = Math.sin(s), l = -Math.cos(s);
		for (let a = 0; a <= i; a++) {
			let o = a / i * Math.PI * 2, u = c * Math.cos(o), d = c * Math.sin(o);
			e.v(u * t, l * n, d * r, u / t, l / n, d / r, o * Math.max(t, r), s * n);
		}
	}
	for (let t = 0; t < a; t++) for (let n = 0; n < i; n++) {
		let r = o + t * (i + 1) + n, a = r + i + 1;
		e.quad(r, a, a + 1, r + 1);
	}
}
function lt(e, t, n, r, i, a) {
	let o = t / 2, s = n / 2, c = r / 2, l = Math.min(i, o, s, c), u = l > 0 ? Math.max(2, Math.round(a / 3)) : 1, d = o - l, f = s - l, p = c - l;
	for (let [t, n, r] of [
		[
			[
				1,
				0,
				0
			],
			[
				0,
				0,
				-1
			],
			[
				0,
				1,
				0
			]
		],
		[
			[
				-1,
				0,
				0
			],
			[
				0,
				0,
				1
			],
			[
				0,
				1,
				0
			]
		],
		[
			[
				0,
				1,
				0
			],
			[
				1,
				0,
				0
			],
			[
				0,
				0,
				-1
			]
		],
		[
			[
				0,
				-1,
				0
			],
			[
				1,
				0,
				0
			],
			[
				0,
				0,
				1
			]
		],
		[
			[
				0,
				0,
				1
			],
			[
				1,
				0,
				0
			],
			[
				0,
				1,
				0
			]
		],
		[
			[
				0,
				0,
				-1
			],
			[
				-1,
				0,
				0
			],
			[
				0,
				1,
				0
			]
		]
	]) {
		let i = e.pos.length / 3;
		for (let i = 0; i <= u; i++) for (let a = 0; a <= u; a++) {
			let m = i / u * 2 - 1, h = a / u * 2 - 1, g = m * Math.abs(n[0] * o + n[1] * s + n[2] * c), _ = h * Math.abs(r[0] * o + r[1] * s + r[2] * c), v = (t[0] + n[0] * m + r[0] * h) * o, y = (t[1] + n[1] * m + r[1] * h) * s, b = (t[2] + n[2] * m + r[2] * h) * c;
			if (l > 0) {
				let t = Math.max(-d, Math.min(d, v)), n = Math.max(-f, Math.min(f, y)), r = Math.max(-p, Math.min(p, b)), i = v - t, a = y - n, o = b - r, s = Math.hypot(i, a, o) || 1;
				i /= s, a /= s, o /= s, e.v(t + i * l, n + a * l, r + o * l, i, a, o, g, _);
			} else e.v(v, y, b, t[0], t[1], t[2], g, _);
		}
		for (let t = 0; t < u; t++) for (let n = 0; n < u; n++) {
			let r = i + t * (u + 1) + n;
			e.quad(r, r + u + 1, r + u + 2, r + 1);
		}
	}
}
function ut(e, t, n, r) {
	let i = Math.max(3, Math.round(r / 3)), a = [];
	for (let e = 0; e <= i; e++) {
		let r = -Math.PI / 2 + e / i * (Math.PI / 2);
		a.push([Math.cos(r) * t, -n / 2 + Math.sin(r) * t]);
	}
	for (let e = 0; e <= i; e++) {
		let r = e / i * (Math.PI / 2);
		a.push([Math.cos(r) * t, n / 2 + Math.sin(r) * t]);
	}
	a[0][0] = 0, a[a.length - 1][0] = 0, st(e, a, r);
}
function dt(e, t, n, r, i) {
	let a = r * Math.PI / 180, o = Math.max(6, Math.round(i * 1.5)), s = Math.max(5, Math.round(i * .6)), c = e.pos.length / 3, l = r >= 360, u = l ? o : o + 1;
	for (let r = 0; r < u; r++) {
		let i = r / o * a, c = Math.cos(i), l = Math.sin(i);
		for (let r = 0; r <= s; r++) {
			let a = r / s * Math.PI * 2, o = Math.cos(a), u = Math.sin(a);
			e.v((t + n * o) * c, n * u, (t + n * o) * l, o * c, u, o * l, i * t, a * n);
		}
	}
	for (let t = 0; t < o; t++) {
		let n = l ? (t + 1) % u : t + 1;
		for (let r = 0; r < s; r++) {
			let i = c + t * (s + 1) + r, a = c + n * (s + 1) + r;
			e.quad(i, i + 1, a + 1, a);
		}
	}
}
function ft(e) {
	let t = e.length, n = 0;
	for (let r = 0; r < t; r++) {
		let [i, a] = e[r], [o, s] = e[(r + 1) % t];
		n += i * s - o * a;
	}
	let r = [...Array(t).keys()];
	n < 0 && r.reverse();
	let i = [], a = (e, t, n, r) => {
		let i = (e, t, n) => (t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]);
		return i(t, n, e) >= 0 && i(n, r, e) >= 0 && i(r, t, e) >= 0;
	}, o = t * t + 10;
	for (; r.length > 3 && o-- > 0;) {
		let t = !1;
		for (let n = 0; n < r.length; n++) {
			let o = e[r[(n - 1 + r.length) % r.length]], s = e[r[n]], c = e[r[(n + 1) % r.length]];
			if ((s[0] - o[0]) * (c[1] - o[1]) - (s[1] - o[1]) * (c[0] - o[0]) <= 0) continue;
			let l = !0;
			for (let t of r) {
				let n = e[t];
				if (n !== o && n !== s && n !== c && a(n, o, s, c)) {
					l = !1;
					break;
				}
			}
			if (l) {
				i.push(r[(n - 1 + r.length) % r.length], r[n], r[(n + 1) % r.length]), r.splice(n, 1), t = !0;
				break;
			}
		}
		if (!t) break;
	}
	return r.length === 3 && i.push(r[0], r[1], r[2]), i;
}
function pt(e, t, n, r = 0) {
	let i = ft(t), a = n / 2;
	for (let n of r > 0 ? [a] : r < 0 ? [-a] : [a, -a]) {
		let r = e.pos.length / 3;
		for (let [r, i] of t) e.v(r, i, n, 0, 0, n > 0 ? 1 : -1, r, i);
		for (let t = 0; t < i.length; t += 3) n > 0 ? e.tri(r + i[t], r + i[t + 1], r + i[t + 2]) : e.tri(r + i[t], r + i[t + 2], r + i[t + 1]);
	}
	if (r) return;
	let o = 0;
	for (let e = 0; e < t.length; e++) {
		let [n, r] = t[e], [i, a] = t[(e + 1) % t.length];
		o += n * a - i * r;
	}
	let s = o >= 0 ? 1 : -1, c = 0;
	for (let n = 0; n < t.length; n++) {
		let [r, i] = t[n], [o, l] = t[(n + 1) % t.length], u = (l - i) * s, d = -(o - r) * s, f = Math.hypot(o - r, l - i), p = e.v(r, i, a, u, d, 0, c, a), m = e.v(o, l, a, u, d, 0, c + f, a), h = e.v(o, l, -a, u, d, 0, c + f, -a), g = e.v(r, i, -a, u, d, 0, c, -a);
		c += f, s > 0 ? e.quad(p, g, h, m) : e.quad(p, m, h, g);
	}
}
function mt(e, t, n, r, i, a = Math.max(5, Math.round(i * .6))) {
	let o = t.length, s = a, c = e.pos.length / 3, l = [
		1,
		0,
		0
	], u = 0;
	for (let i = 0; i < o; i++) {
		i && (u += Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1], t[i][2] - t[i - 1][2]));
		let a = t[Math.max(0, i - 1)], c = t[Math.min(o - 1, i + 1)], d = [
			c[0] - a[0],
			c[1] - a[1],
			c[2] - a[2]
		], f = Math.hypot(d[0], d[1], d[2]) || 1;
		d = d.map((e) => e / f);
		let p = l[0] * d[0] + l[1] * d[1] + l[2] * d[2], m = [
			l[0] - d[0] * p,
			l[1] - d[1] * p,
			l[2] - d[2] * p
		], h = Math.hypot(m[0], m[1], m[2]);
		if (h < 1e-4) {
			m = Math.abs(d[1]) < .9 ? [
				0,
				1,
				0
			] : [
				1,
				0,
				0
			];
			let e = m[0] * d[0] + m[1] * d[1] + m[2] * d[2];
			m = [
				m[0] - d[0] * e,
				m[1] - d[1] * e,
				m[2] - d[2] * e
			], h = Math.hypot(m[0], m[1], m[2]);
		}
		m = m.map((e) => e / h), l = m;
		let g = [
			d[1] * m[2] - d[2] * m[1],
			d[2] * m[0] - d[0] * m[2],
			d[0] * m[1] - d[1] * m[0]
		], _ = n + (r - n) * (i / (o - 1));
		for (let n = 0; n <= s; n++) {
			let r = n / s * Math.PI * 2, a = Math.cos(r), o = Math.sin(r), c = m[0] * a + g[0] * o, l = m[1] * a + g[1] * o, d = m[2] * a + g[2] * o;
			e.v(t[i][0] + c * _, t[i][1] + l * _, t[i][2] + d * _, c, l, d, u, r * _);
		}
	}
	for (let t = 0; t < o - 1; t++) for (let n = 0; n < s; n++) {
		let r = c + t * (s + 1) + n, i = r + s + 1;
		e.quad(r, r + 1, i + 1, i);
	}
	for (let [n, r] of [[0, -1], [o - 1, 1]]) {
		let i = c + n * (s + 1), a = t[n], l = t[n === 0 ? 1 : o - 2], u = [
			(a[0] - l[0]) * 1,
			(a[1] - l[1]) * 1,
			(a[2] - l[2]) * 1
		], d = e.v(a[0], a[1], a[2], u[0], u[1], u[2]);
		for (let t = 0; t < s; t++) r > 0 ? e.tri(d, i + t, i + t + 1) : e.tri(d, i + t + 1, i + t);
	}
}
var ht = /* @__PURE__ */ new Map();
function gt(e) {
	let t = 2166136261, n = 0;
	for (let r of e) for (let e of r) for (let r of e) t = Math.imul(t ^ Math.round(r * 1e3), 16777619), n++;
	return `${e.length}:${n}:${t >>> 0}`;
}
function _t(e, t) {
	let n = e.shape;
	if (!n) return null;
	let r = `${t}|${n.kind}|${n.a.join(",")}|${JSON.stringify(n.pts)}|${n.lines ? gt(n.lines) : ""}|${e.off.join(",")}`, i = ht.get(r);
	if (i) return i;
	let a = vt(n, ot[t] ?? 14).done(e.off);
	return ht.size > 512 && ht.clear(), ht.set(r, a), a;
}
function vt(e, t) {
	let n = new at(), r = e.a;
	switch (e.kind) {
		case "box":
			lt(n, r[0], r[1], r[2], r[3], t);
			break;
		case "sphere":
			ct(n, r[0], r[1], r[2], t);
			break;
		case "capsule":
			ut(n, r[0], r[1], t);
			break;
		case "cylinder":
			st(n, [[r[0], -r[1] / 2], [r[2], r[1] / 2]], t, Math.PI * 2, !0, !0);
			break;
		case "torus":
			dt(n, r[0], r[1], r[2], t);
			break;
		case "lathe":
			st(n, e.pts, t, Math.PI * 2, !0, !0);
			break;
		case "extrude":
			pt(n, e.pts, r[0], r[1] ?? 0);
			break;
		case "tube":
			if (e.lines) for (let i of e.lines) mt(n, i, r[0], r[1], t, Math.max(4, Math.round(t * .25)));
			else mt(n, e.pts, r[0], r[1], t);
			break;
		case "plane": {
			let e = r[0] / 2, t = r[1] / 2, i = n.v(-e, 0, -t, 0, 1, 0, -e, -t), a = n.v(e, 0, -t, 0, 1, 0, e, -t), o = n.v(e, 0, t, 0, 1, 0, e, t), s = n.v(-e, 0, t, 0, 1, 0, -e, t);
			n.quad(i, s, o, a);
			break;
		}
	}
	return n;
}
function yt(e, t) {
	return {
		clip: e,
		start: t,
		speed: 1,
		fixed: null,
		prev: "",
		prevStart: t,
		prevSpeed: 1,
		blendStart: -1e9
	};
}
function bt(e, t, n, r, i) {
	let a = !1;
	if (typeof r == "number" && Number.isFinite(r) && r !== e.speed) {
		let n = (t - e.start) * e.speed;
		e.speed = Math.max(0, Math.min(8, r)), e.start = e.speed > 0 ? t - n / e.speed : t, a = !0;
	}
	return i !== void 0 && i !== e.fixed && (e.fixed = i, a = !0), typeof n == "string" && n !== e.clip && (e.prev = e.clip, e.prevStart = e.start, e.prevSpeed = e.speed, e.blendStart = t, e.clip = n, e.start = t, a = !0), a;
}
function xt(e, t, n, r) {
	let i = e.length;
	if (i === 1) return e[0];
	let a, o, s, c, l;
	if (n) {
		let e = (t - Math.floor(t)) * i;
		o = Math.floor(e) % i, a = e - Math.floor(e), s = (o + 1) % i, c = (o - 1 + i) % i, l = (o + 2) % i;
	} else {
		let e = Math.max(0, Math.min(1, t)) * (i - 1);
		o = Math.min(i - 2, Math.floor(e)), a = e - o, s = o + 1, c = Math.max(0, o - 1), l = Math.min(i - 1, o + 2);
	}
	let u = e[o], d = e[s];
	if (!r) return u + (d - u) * a;
	let f = e[c], p = e[l], m = a * a, h = m * a;
	return .5 * (2 * u + (-f + d) * a + (2 * f - 5 * u + 4 * d - p) * m + (-f + 3 * u - 3 * d + p) * h);
}
function St(e, t, n, r, i) {
	return r === null ? (i - t) * n / e.ms : r;
}
function Ct(e, t, n, r, i, a) {
	for (let o of e.tracks) {
		let s = xt(o.keys, t + o.phase, e.loop, e.smooth), c = o.part * i + o.ch;
		a & 1 << o.ch ? r[c] += (s - 1) * n : r[c] += s * n;
	}
}
function wt(e, t, n, r) {
	return Tt(e.clips, t, n, r, 7, 64);
}
function Tt(e, t, n, r, i, a) {
	r.fill(0);
	for (let e = 0; e < i; e++) if (a & 1 << e) for (let t = e; t < r.length; t += i) r[t] = 1;
	let o = e.get(t.clip);
	o && !o.loop && t.fixed === null && o.then && o.then !== t.clip && e.has(o.then) && St(o, t.start, t.speed, null, n) >= 1 && (bt(t, t.start + o.ms / Math.max(.001, t.speed), o.then), o = e.get(t.clip));
	let s = t.prev ? Math.min(1, (n - t.blendStart) / 160) : 1, c = !1;
	if (o) {
		let l = St(o, t.start, t.speed, t.fixed, n);
		Ct(o, l, s, r, i, a);
		let u = !!o.then && o.then !== t.clip && e.has(o.then);
		c = t.fixed === null && t.speed > 0 && (o.loop || l < 1 || u);
	}
	if (s < 1) {
		let o = e.get(t.prev);
		o && Ct(o, St(o, t.prevStart, t.prevSpeed, null, n), 1 - s, r, i, a), c = !0;
	} else t.prev = "";
	return c;
}
function Et(e, t, n, r) {
	let i = n * 7, a = t[i + 6];
	return o(r, e.at[0] + t[i + 3], e.at[1] + t[i + 4], e.at[2] + t[i + 5], e.rot[0] + t[i], e.rot[1] + t[i + 1], e.rot[2] + t[i + 2], e.scale[0] * a, e.scale[1] * a, e.scale[2] * a);
}
function Dt(e, t, n, r, i) {
	let o = e.parts;
	for (let e = 0; e < o.length; e++) {
		Et(o[e], t, e, i);
		let s = o[e].parent, c = s >= 0 ? r.subarray(s * 16, s * 16 + 16) : n;
		a(r.subarray(e * 16, e * 16 + 16), c, i);
	}
}
// src/shared/monde/supports.ts
var Ot = /* @__PURE__ */ new WeakMap(), kt = /* @__PURE__ */ new Map(), At = (e) => `${e.id}|${e.seed}|${JSON.stringify(e.params)}`;
function jt(e) {
	return e.gen ? kt.get(At(e.gen)) ?? null : null;
}
function Mt(e) {
	if (e.gen) return {
		bounds: jt(e)?.bounds ?? null,
		parts: e.parts.map(() => null)
	};
	let t = Ot.get(e);
	if (t) return t;
	let n = e.parts.length, r = new Float32Array(n * 7);
	for (let e = 6; e < r.length; e += 7) r[e] = 1;
	let a = new Float32Array(n * 16);
	Dt(e, r, i(), a, i());
	let o = [], s = null;
	for (let t = 0; t < n; t++) {
		let n = e.parts[t], r = n.hidden ? null : _t(n, 0);
		if (!r) {
			o.push(null);
			continue;
		}
		let i = a.subarray(t * 16, t * 16 + 16), c = {
			min: [
				Infinity,
				Infinity,
				Infinity
			],
			max: [
				-Infinity,
				-Infinity,
				-Infinity
			]
		};
		for (let e = 0; e < r.pos.length; e += 3) {
			let t = r.pos[e], n = r.pos[e + 1], a = r.pos[e + 2], o = i[0] * t + i[4] * n + i[8] * a + i[12], s = i[1] * t + i[5] * n + i[9] * a + i[13], l = i[2] * t + i[6] * n + i[10] * a + i[14];
			o < c.min[0] && (c.min[0] = o), s < c.min[1] && (c.min[1] = s), l < c.min[2] && (c.min[2] = l), o > c.max[0] && (c.max[0] = o), s > c.max[1] && (c.max[1] = s), l > c.max[2] && (c.max[2] = l);
		}
		if (o.push(c), !s) s = {
			min: [...c.min],
			max: [...c.max]
		};
		else for (let e = 0; e < 3; e++) s.min[e] = Math.min(s.min[e], c.min[e]), s.max[e] = Math.max(s.max[e], c.max[e]);
	}
	let c = {
		bounds: s,
		parts: o
	};
	return Ot.set(e, c), c;
}
function Nt(e) {
	return Mt(e).bounds;
}
var Pt = {
	min: [
		-.25,
		0,
		-.25
	],
	max: [
		.25,
		1,
		.25
	]
};
function Ft(e, t) {
	let n = Mt(e), r = null, i = (e) => {
		if (e) {
			if (!r) r = {
				min: [...e.min],
				max: [...e.max]
			};
			else for (let t = 0; t < 3; t++) r.min[t] = Math.min(r.min[t], e.min[t]), r.max[t] = Math.max(r.max[t], e.max[t]);
		}
	}, a = "top", o = "centre";
	e.parts.forEach((e, r) => {
		e.surface === t && n.parts[r] && (i(n.parts[r]), a = e.face, o = e.from);
	}), r || e.parts.forEach((e, r) => e.name === t && i(n.parts[r])), !r && t === "top" && i(n.bounds);
	let s = r;
	return s ? {
		face: a,
		from: o,
		y: s.max[1],
		y0: s.min[1],
		x0: s.min[0],
		x1: s.max[0],
		z0: s.min[2],
		z1: s.max[2],
		z: s.max[2]
	} : null;
}
function It(e, t, n, r, i, a = 0, o = 0) {
	let s = Math.max(Math.abs(t.min[0]), Math.abs(t.max[0])) * Math.abs(n[0]) / r, c = Math.max(Math.abs(t.min[2]), Math.abs(t.max[2])) * Math.abs(n[2]) / r, l = Math.abs(Math.cos(o)), u = Math.abs(Math.sin(o)), d = e.face === "+z" ? s : l * s + u * c, f = e.face === "+z" ? c : u * s + l * c, p = (t.max[1] - t.min[1]) * Math.abs(n[1]) / r, m = (e.x0 + e.x1) / 2, h = (e.z0 + e.z1) / 2, g = !0, _ = !1, v = (e, t, n, r) => {
		if (t > n + 1e-6) return g = !1, r;
		let i = Math.max(t, Math.min(n, e));
		return Math.abs(i - e) > 1e-6 && (_ = !0), i;
	};
	if (e.face === "+z") {
		let a = e.from === "coin" ? e.x0 : e.from === "centre" ? m : 0, o = e.from === "coin" ? e.y0 : e.from === "centre" ? (e.y0 + e.y) / 2 : 0, s = v(a + i[0], e.x0 + d, e.x1 - d, m), c = v(o + i[1], e.y0, e.y - p, e.y0);
		return {
			local: [
				s,
				c - t.min[1] * n[1] / r,
				e.z - t.min[2] * n[2] / r
			],
			u: s,
			v: c + p / 2,
			r: d,
			fits: g,
			clamped: _
		};
	}
	let y = Math.max(d, f), b = e.from === "coin" ? e.x0 : e.from === "centre" ? m : 0, x = e.from === "coin" ? e.z0 : e.from === "centre" ? h : 0, S = v(b + i[0], e.x0 + d, e.x1 - d, m), C = v(x + i[1], e.z0 + f, e.z1 - f, h);
	return {
		local: [
			S,
			e.face === "-y" ? e.y0 - t.max[1] * n[1] / r : e.y + -t.min[1] * n[1] / r + a * p,
			C
		],
		u: S,
		v: C,
		r: y,
		fits: g,
		clamped: _
	};
}
function Lt(e, t, n) {
	let r = !1;
	for (let i = 0, a = n.length - 1; i < n.length; a = i++) {
		let [o, s] = n[i], [c, l] = n[a];
		s > t != l > t && e < (c - o) * (t - s) / (l - s) + o && (r = !r);
	}
	return r;
}
function Rt(e) {
	let t = /* @__PURE__ */ new Set(["top"]);
	for (let n of e.parts) n.surface && t.add(n.surface);
	return [...t];
}
function zt(e, t, n) {
	let r = Math.cos(n), i = Math.sin(n);
	return [e * r + t * i, -e * i + t * r];
}
// src/shared/monde/espace.ts
var V = (e) => !!e && typeof e == "object" && !Array.isArray(e), Bt = (e) => typeof e == "number" && Number.isFinite(e), Vt = (e, t) => Bt(e) ? e : t, Ht = (e) => typeof e == "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e.trim()), Ut = (e) => e.replace(/[^\w-]/g, ""), Wt = (e, t) => Object.prototype.hasOwnProperty.call(e, t), Gt = 180 / Math.PI, Kt = {
	parquet: {
		color: "#b98a56",
		tex: "parquet"
	},
	chevron: {
		color: "#b98a56",
		tex: "chevron"
	},
	"baton-rompu": {
		color: "#b98a56",
		tex: "chevron"
	},
	moquette: {
		color: "#9aa3ad",
		tex: "moquette"
	},
	carrelage: {
		color: "#e3e0d8",
		tex: "carrelage"
	},
	beton: {
		color: "#a9aaa6",
		tex: "beton"
	},
	lino: { color: "#cfc8b8" },
	gazon: {
		color: "#6b8f4e",
		tex: "herbe"
	},
	pelouse: {
		color: "#6b8f4e",
		tex: "herbe"
	},
	dalles: {
		color: "#bdb7aa",
		tex: "dalles"
	},
	terrasse: {
		color: "#a9825a",
		tex: {
			kind: "rayures",
			scale: 7,
			contrast: .35
		}
	},
	gravier: {
		color: "#c9c2b4",
		tex: "gravier"
	},
	paillis: {
		color: "#7a5236",
		tex: "paillis"
	},
	terre: {
		color: "#6f4e37",
		tex: "bruit"
	},
	sable: {
		color: "#e2cf9f",
		tex: "grain"
	},
	eau: {
		color: "#4aa3c7",
		tex: "nuages"
	}
}, qt = [
	"drystone",
	"coping",
	"fence",
	"picket",
	"hedge",
	"railing",
	"bamboo"
], Jt = {
	haie: "hedge",
	cloture: "fence",
	palissade: "picket",
	muret: "coping",
	"pierre-seche": "drystone",
	grille: "railing",
	bambou: "bamboo"
};
function Yt(e, t, n) {
	let r = e.espace, i = [], a = {};
	if (!V(r)) return {
		src: e,
		contour: null,
		edges: i,
		openings: a
	};
	let o = (e) => e / n, s = (Array.isArray(r.contour) ? r.contour : []).filter((e) => Array.isArray(e) && e.length >= 2 && Bt(e[0]) && Bt(e[1])).map((e) => [e[0], e[1]]);
	if (s.length < 3) return t.push({
		path: "espace.contour",
		message: "au moins 3 points [x, z]"
	}), {
		src: e,
		contour: null,
		edges: i,
		openings: a
	};
	s.length > 60 && (t.push({
		path: "espace.contour",
		message: "plus de 60 points : la suite est ignorée"
	}), s.length = 60);
	let c = {}, l = V(e.models) ? e.models : {}, u = [], d = /* @__PURE__ */ new Set(), f = (e) => {
		let t = Ut(e) || "zone";
		for (; d.has(t);) t += "_";
		return d.add(t), t;
	}, p = Bt(r.hauteur) && r.hauteur > 0 ? r.hauteur : 0, m = r.murs === "pleins", h = (e, t, n, r, i) => ({ parts: [{
		name: "dalle",
		extrude: {
			pts: e,
			depth: o(.02),
			...i ? { face: i } : {}
		},
		rot: [
			90,
			0,
			0
		],
		at: [
			0,
			t,
			0
		],
		color: n.color,
		...n.tex === void 0 ? {} : { tex: n.tex },
		surface: r
	}] }), g = (Array.isArray(r.zones) ? r.zones : []).filter(V).slice(0, 24);
	g.some((e) => !Array.isArray(e.contour)) || g.unshift({
		nom: "plancher",
		couleur: "#d9d2c5"
	}), g.forEach((e, n) => {
		let r = `espace.zones.${n}`, i = Array.isArray(e.contour) ? e.contour.filter((e) => Array.isArray(e) && e.length >= 2 && Bt(e[0]) && Bt(e[1])).map((e) => [e[0], e[1]]).slice(0, 60) : null, a = i && i.length >= 3 ? i : s, l = typeof e.revetement == "string" ? e.revetement : "", d = Wt(Kt, l) ? Kt[l] : null;
		l && !d && t.push({
			path: `${r}.revetement`,
			message: `revêtement inconnu « ${l} » (${Object.keys(Kt).join(", ")})`
		});
		let p = {
			color: Ht(e.couleur) ? e.couleur : d?.color ?? "#d9d2c5",
			tex: e.tex === void 0 ? d?.tex : e.tex
		}, m = f(typeof e.nom == "string" && e.nom ? e.nom : `zone${n}`);
		c[`espace:zone_${m}`] = h(a, o(-.01 + n * .003), p, {
			name: "top",
			from: "origine"
		}), u.push({
			model: `espace:zone_${m}`,
			name: m,
			shadow: !1
		}), (Array.isArray(e.layers) ? e.layers : []).filter(V).slice(0, 12).forEach((e, t) => {
			if (typeof e.model != "string") return;
			let n = Math.max(o(.05), Vt(e.cell, o(1))), r = Math.abs(Xt(a)), i = Bt(e.count) ? e.count : Math.round(r / (n * n) * Math.max(0, Math.min(1, Vt(e.density, 1)))), { cell: s, density: c, count: l, ...d } = e;
			u.push({
				on: "sol",
				seed: `${m}/${t}`,
				spacing: 0,
				...d,
				scatter: Math.max(0, Math.min(2e3, i)),
				within: a
			});
		});
	});
	let _ = (Array.isArray(r.bords) ? r.bords : []).filter(V), v = Object.assign({}, ..._.filter((e) => !Bt(e.bord))), y = {}, b = Zt(o), x = s.length, S = (Array.isArray(e.ouvertures) ? e.ouvertures : []).slice(0, 24), C = S.map((e, n) => {
		if ((!V(e) || !Bt(e.bord) || !Number.isInteger(e.bord) || e.bord < 0 || e.bord >= x) && t.push({
			path: `ouvertures.${n}.bord`,
			message: `rang de bord attendu (0 à ${x - 1})`
		}), !V(e)) return "";
		let r = typeof e.model == "string" ? e.model : typeof e.type == "string" ? e.type : "", i = y[r] = (y[r] ?? -1) + 1;
		return f(typeof e.name == "string" && e.name ? e.name : `${r}${i}`);
	});
	for (let e = 0; e < x; e++) {
		let r = s[e], d = s[(e + 1) % x], h = Math.hypot(d[0] - r[0], d[1] - r[1]);
		if (h < 1e-6) continue;
		let g = {
			...v,
			...Object.assign({}, ..._.filter((t) => t.bord === e))
		}, w = `espace.bords[${e}]`, T = typeof g.type == "string" ? g.type : p ? "mur" : "aucun";
		if (T.startsWith("wall.") && (T = T.slice(5)), Wt(Jt, T) && (T = Jt[T]), T === "aucun" || T === "none") continue;
		let E = (d[0] - r[0]) / h, D = (d[1] - r[1]) / h, O = (r[0] + d[0]) / 2, k = (r[1] + d[1]) / 2, A = -D, j = E;
		Lt(O + A * h * .001, k + j * h * .001, s) || ([A, j] = [-A, -j]);
		let M = Math.atan2(A, j), N = Math.cos(M), ee = -Math.sin(M), te = (e, t) => [O + e * N + t * A, k + e * ee + t * j], P = Bt(g.hauteur) && g.hauteur > 0 ? g.hauteur : p || o(T === "mur" ? 2.5 : 1.2), F = Bt(g.epaisseur) && g.epaisseur > 0 ? g.epaisseur : o(.1);
		(T === "mur" || qt.includes(T)) && i.push({
			bord: e,
			m: [O * n, k * n],
			l: [N, ee],
			n: [A, j],
			L: h * n,
			inset: T === "mur" ? -F / 2 * n : 0,
			yaw: M,
			height: P * n
		});
		let I = [];
		[...(Array.isArray(g.ouvertures) ? g.ouvertures : []).filter(V).slice(0, 12).map((e, t) => ({
			o: e,
			op: `${w}.ouvertures.${t}`,
			index: -1
		})), ...S.map((e, t) => ({
			o: e,
			op: `ouvertures.${t}`,
			index: t
		})).filter((t) => V(t.o) && t.o.bord === e)].forEach(({ o: e, op: n, index: r }) => {
			let i = typeof e.type == "string" ? e.type : "", a = typeof e.model == "string" ? e.model : i, s = V(l[a]) ? l[a] : Wt(b, a) ? b[a] : null;
			if (!s) {
				t.push({
					path: n,
					message: `ouverture sans modèle connu (« ${a} ») : model d'un modèle du monde, ou type ${Object.keys(b).join(", ")}`
				});
				return;
			}
			let c = V(e.params) ? e.params : {}, u = (e) => V(s.params) && Wt(s.params, e) ? V(s.params[e]) ? s.params[e].default : s.params[e] : void 0, d = Vt(e.largeur, Vt(c.largeur, Vt(u("largeur"), o(.9)))), f = Vt(e.hauteur, Vt(c.hauteur, Vt(u("hauteur"), o(2)))), p = Math.max(0, Vt(e.allege, a === "fenetre" ? o(.9) : 0)), m = -h / 2 + Vt(e.at, h / 2), g = Math.max(-h / 2, m - d / 2), _ = Math.min(h / 2, m + d / 2);
			_ - g < d - 1e-6 && t.push({
				path: n,
				message: "ouverture plus large que la place disponible sur ce bord : rognée"
			}), I.some((e) => g < e.x1 && _ > e.x0) ? t.push({
				path: n,
				message: "ouverture qui en chevauche une autre : ignorée"
			}) : I.push({
				x0: g,
				x1: _,
				y0: Math.min(p, P),
				y1: Math.min(p + f, P),
				raw: e,
				model: a,
				path: n,
				index: r
			});
		}), I.sort((e, t) => e.x0 - t.x0);
		let L = f(`mur${e}`);
		if (T === "mur") {
			let e = Ht(g.couleur) ? { color: g.couleur } : typeof g.matiere == "string" ? { matiere: g.matiere } : { color: "#f4f1ea" };
			g.tex !== void 0 && (e.tex = g.tex);
			let t = {
				name: "top",
				face: "+z",
				from: "coin"
			}, n = [], r = (r, i, a, o) => {
				if (i - r < 1e-6 || o - a < 1e-6) return;
				let s = {
					name: `pan${n.length}`,
					surface: t,
					...e
				};
				m ? n.push({
					...s,
					box: [
						i - r,
						o - a,
						F
					],
					at: [
						(r + i) / 2,
						(a + o) / 2,
						-F / 2
					]
				}) : n.push({
					...s,
					plane: [i - r, o - a],
					rot: [
						90,
						0,
						0
					],
					at: [
						(r + i) / 2,
						(a + o) / 2,
						0
					]
				});
			}, i = -h / 2;
			for (let e of I) r(i, e.x0, 0, P), r(e.x0, e.x1, 0, e.y0), r(e.x0, e.x1, e.y1, P), i = e.x1;
			r(i, h / 2, 0, P), m ? n.push({
				name: "angle",
				box: [
					F,
					P,
					F
				],
				at: [
					h / 2 + F / 2,
					P / 2,
					-F / 2
				],
				...e
			}) : n.push({
				name: "chant",
				plane: [h + F, F],
				at: [
					F / 2,
					P,
					-F / 2
				],
				color: "#8a8f98"
			}), c[`espace:${L}`] = { parts: n }, u.push({
				model: `espace:${L}`,
				name: L,
				at: [
					O,
					0,
					k
				],
				rot: [
					0,
					M * Gt,
					0
				],
				shadow: !1
			});
		} else if (qt.includes(T)) {
			let e = -h / 2, t = [];
			for (let n of I) t.push([e, n.x0]), e = n.x1;
			t.push([e, h / 2]), t.filter(([e, t]) => t - e > o(.05)).forEach(([e, t], r) => {
				let [i, a] = te(e, 0), [o, s] = te(t, 0), l = `espace:${L}_${r}`, d = V(g.params) ? g.params : {};
				c[l] = {
					gen: "wall",
					seed: l,
					params: {
						height: Bt(g.hauteur) && g.hauteur > 0 ? g.hauteur * n : 0,
						gaps: 0,
						...d,
						kind: T,
						points: [[i * n, a * n], [o * n, s * n]]
					}
				}, u.push({
					model: l,
					at: [
						0,
						0,
						0
					]
				});
			});
		} else {
			t.push({
				path: `${w}.type`,
				message: `type de bord inconnu « ${T} » (mur, aucun, ${qt.join(", ")}, ${Object.keys(Jt).join(", ")})`
			});
			continue;
		}
		for (let t of I) {
			let n = (t.x0 + t.x1) / 2, [r, i] = te(n, T === "mur" ? -F / 2 : 0), o = V(l[t.model]) ? l[t.model] : b[t.model];
			V(l[t.model]) || (c[t.model] = o);
			let s = { ...V(t.raw.params) ? t.raw.params : {} }, d = V(o.params) ? o.params : {};
			Wt(d, "largeur") && s.largeur === void 0 && (s.largeur = t.x1 - t.x0), Wt(d, "hauteur") && s.hauteur === void 0 && (s.hauteur = t.y1 - t.y0);
			let p = t.index >= 0 && C[t.index] ? C[t.index] : f(typeof t.raw.name == "string" && t.raw.name ? t.raw.name : `${t.model}${y[t.model] = (y[t.model] ?? -1) + 1}`);
			a[p] = {
				index: t.index,
				bord: e,
				at: n + h / 2,
				w: t.x1 - t.x0,
				reversed: t.raw.sens === "inverse"
			}, u.push({
				model: t.model,
				name: p,
				shadow: !1,
				at: [
					r,
					t.y0,
					i
				],
				rot: [
					0,
					M * Gt + (t.raw.sens === "inverse" ? 180 : 0),
					0
				],
				...Object.keys(s).length ? { params: s } : {},
				...V(t.raw.slots) ? { slots: t.raw.slots } : {}
			});
		}
	}
	if (r.plafond && p) {
		let e = V(r.plafond) ? r.plafond : {};
		c["espace:plafond"] = h(s, p + o(.01), { color: Ht(e.couleur) ? e.couleur : "#fbfaf7" }, {
			name: "top",
			face: "-y",
			from: "origine"
		}, m ? void 0 : "avant"), u.push({
			model: "espace:plafond",
			name: f("plafond"),
			shadow: !1
		});
	}
	let { espace: w, ...T } = e;
	return {
		src: {
			...T,
			models: {
				...c,
				...l
			},
			place: [...u, ...Array.isArray(e.place) ? e.place : []]
		},
		contour: s.map(([e, t]) => [e * n, t * n]),
		edges: i,
		openings: a
	};
}
function Xt(e) {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += (e[r][0] + e[n][0]) * (e[r][1] - e[n][1]);
	return t / 2;
}
function Zt(e) {
	let t = e(.05), n = e(.08), r = (r) => [
		{
			name: "montant",
			box: [
				t,
				"= hauteur",
				n
			],
			at: [
				"= largeur / 2 - " + t / 2,
				"= hauteur / 2",
				0
			],
			mirror: "x",
			color: "= cadre"
		},
		{
			name: "traverse",
			box: [
				"= largeur",
				t,
				n
			],
			at: [
				0,
				"= hauteur - " + t / 2,
				0
			],
			color: "= cadre"
		},
		...r ? [{
			name: "appui",
			box: [
				"= largeur + " + e(.06),
				t,
				n + e(.06)
			],
			at: [
				0,
				t / 2,
				e(.02)
			],
			color: "= cadre"
		}] : []
	];
	return {
		fenetre: {
			famille: "ouverture",
			pose: "mur",
			params: {
				largeur: {
					default: e(1.2),
					min: e(.3),
					max: e(6)
				},
				hauteur: {
					default: e(1.25),
					min: e(.3),
					max: e(4)
				},
				cadre: { default: "#f8fafc" }
			},
			parts: [
				...r(!0),
				{
					name: "meneau",
					box: [
						t * .8,
						"= hauteur",
						n * .8
					],
					at: [
						0,
						"= hauteur / 2",
						0
					],
					color: "= cadre"
				},
				{
					name: "vitre",
					box: [
						"= largeur - " + t,
						"= hauteur - " + t,
						e(.01)
					],
					at: [
						0,
						"= hauteur / 2",
						0
					],
					color: "#d6eaf5",
					finish: "verre"
				}
			]
		},
		porte: {
			famille: "ouverture",
			pose: "mur",
			params: {
				largeur: {
					default: e(.83),
					min: e(.5),
					max: e(3)
				},
				hauteur: {
					default: e(2.04),
					min: e(1),
					max: e(4)
				},
				cadre: { default: "#f8fafc" },
				teinte: { default: "#e8e2d6" },
				charniere: {
					default: "gauche",
					options: ["gauche", "droite"]
				},
				ouvre: {
					default: "dedans",
					options: ["dedans", "dehors"]
				},
				angle: {
					default: 0,
					options: [
						0,
						20,
						45,
						90
					],
					unit: "°"
				}
			},
			vars: {
				hs: "= charniere == 'droite' ? 1 : -1",
				sz: "= ouvre == 'dehors' ? -1 : 1",
				W: "= largeur - " + 2 * t,
				hx: "= hs * (largeur / 2 - " + t + ")",
				ux: "= -hs * cos(angle)",
				uz: "= sz * sin(angle)",
				nx: "= sin(hs * sz * angle)",
				nz: "= cos(hs * sz * angle)"
			},
			parts: [
				...r(!1),
				{
					name: "battant",
					box: [
						"= W",
						"= hauteur - " + t,
						e(.04)
					],
					at: [
						"= hx + ux * W / 2",
						"= (hauteur - " + t + ") / 2",
						"= uz * W / 2"
					],
					rot: [
						0,
						"= hs * sz * angle",
						0
					],
					color: "= teinte"
				},
				{
					name: "poignee",
					sphere: e(.03),
					at: [
						"= hx + ux * (W - " + e(.09) + ") + nx * " + e(.05),
						e(1),
						"= uz * (W - " + e(.09) + ") + nz * " + e(.05)
					],
					matiere: "laiton"
				},
				{
					name: "poigneeDos",
					sphere: e(.03),
					at: [
						"= hx + ux * (W - " + e(.09) + ") - nx * " + e(.05),
						e(1),
						"= uz * (W - " + e(.09) + ") - nz * " + e(.05)
					],
					matiere: "laiton"
				},
				{
					name: "gond",
					cylinder: [e(.012), e(.1)],
					at: [
						"= hx",
						e(.3),
						"= sz * " + e(.025)
					],
					matiere: "laiton"
				},
				{
					name: "gondHaut",
					cylinder: [e(.012), e(.1)],
					at: [
						"= hx",
						"= hauteur - " + e(.3),
						"= sz * " + e(.025)
					],
					matiere: "laiton"
				}
			]
		},
		portail: {
			famille: "ouverture",
			pose: "mur",
			params: {
				largeur: {
					default: e(1),
					min: e(.5),
					max: e(5)
				},
				hauteur: {
					default: e(1.2),
					min: e(.5),
					max: e(3)
				},
				teinte: { default: "#2f4f3a" }
			},
			parts: [
				{
					name: "poteau",
					box: [
						e(.1),
						"= hauteur + " + e(.1),
						e(.1)
					],
					at: [
						"= largeur / 2",
						"= (hauteur + " + e(.1) + ") / 2",
						0
					],
					mirror: "x",
					color: "= teinte"
				},
				{
					name: "lisse",
					box: [
						"= largeur - " + e(.1),
						e(.06),
						e(.04)
					],
					at: [
						0,
						"= hauteur - " + e(.1),
						0
					],
					color: "= teinte"
				},
				{
					name: "lisseBas",
					box: [
						"= largeur - " + e(.1),
						e(.06),
						e(.04)
					],
					at: [
						0,
						e(.15),
						0
					],
					color: "= teinte"
				},
				{
					name: "barreau",
					box: [
						e(.03),
						"= hauteur - " + e(.2),
						e(.03)
					],
					at: [
						"= -largeur / 2 + " + e(.15),
						"= hauteur / 2",
						0
					],
					repeat: {
						n: "= floor((largeur - " + e(.2) + ") / " + e(.12) + ")",
						at: [
							e(.12),
							0,
							0
						]
					},
					color: "= teinte"
				}
			]
		}
	};
}
// src/shared/monde/catalogue.ts
var H = (e, t, n, r) => ({
	default: e,
	min: t,
	max: n,
	step: r,
	unit: "m"
}), U = (e, ...t) => ({
	default: e,
	options: [e, ...t.filter((t) => t !== e)]
}), Qt = (e, ...t) => ({
	...U(e, ...t),
	unit: "m"
}), W = (e) => ({
	type: "matiere",
	default: e
}), G = (e) => ({ default: e }), $t = (e) => ({
	type: "bool",
	default: e
}), en = "= allume ? 0.75 : 0", tn = {
	famille: "lit",
	pose: "sol",
	tags: ["chambre"],
	params: {
		type: U("simple", "mezzanine", "superpose"),
		largeur: Qt(.9, 1.2, 1.4, 1.6),
		longueur: Qt(2, 1.9, 2.1),
		structure: W("pin"),
		drap: G("#f4f1ea"),
		couette: G("#7fa6c9"),
		tete: $t(!0)
	},
	vars: {
		H: "= type == 'simple' ? 0.3 : type == 'mezzanine' ? 1.7 : 1.5",
		W: "= largeur + 0.06",
		L: "= longueur + 0.06",
		haut: "= type != 'simple'"
	},
	parts: [
		{
			name: "sommier",
			box: [
				"= W",
				.12,
				"= L"
			],
			at: [
				0,
				"= H - 0.06",
				"= L / 2"
			],
			matiere: "= structure"
		},
		{
			name: "matelas",
			box: [
				"= largeur",
				.16,
				"= longueur",
				.03
			],
			at: [
				0,
				"= H + 0.08",
				"= L / 2"
			],
			color: "= drap"
		},
		{
			name: "couette",
			box: [
				"= largeur + 0.02",
				.06,
				"= longueur * 0.62",
				.03
			],
			at: [
				0,
				"= H + 0.18",
				"= L - longueur * 0.31 - 0.03"
			],
			color: "= couette",
			tex: "tissu",
			finish: "tissu",
			surface: "top"
		},
		{
			name: "oreiller",
			if: "= largeur < 1.3",
			box: [
				"= largeur * 0.72",
				.1,
				.36,
				.04
			],
			at: [
				0,
				"= H + 0.2",
				.26
			],
			color: "#ffffff",
			finish: "satine"
		},
		{
			name: "oreillers",
			if: "= largeur >= 1.3",
			box: [
				"= largeur * 0.42",
				.1,
				.36,
				.04
			],
			at: [
				"= largeur / 4",
				"= H + 0.2",
				.26
			],
			mirror: "x",
			color: "#ffffff",
			finish: "satine"
		},
		{
			name: "piedTete",
			box: [
				.07,
				"= haut ? H + 0.4 : H - 0.12",
				.07
			],
			at: [
				"= W / 2 - 0.035",
				"= (haut ? H + 0.4 : H - 0.12) / 2",
				.035
			],
			mirror: "x",
			matiere: "= structure"
		},
		{
			name: "piedPied",
			box: [
				.07,
				"= haut ? H + 0.4 : H - 0.12",
				.07
			],
			at: [
				"= W / 2 - 0.035",
				"= (haut ? H + 0.4 : H - 0.12) / 2",
				"= L - 0.035"
			],
			mirror: "x",
			matiere: "= structure"
		},
		{
			name: "tete",
			if: "= tete and not haut",
			box: [
				"= W",
				.55,
				.04
			],
			at: [
				0,
				"= H + 0.2",
				.02
			],
			matiere: "= structure"
		},
		{
			name: "garde",
			if: "= haut",
			box: [
				.03,
				.09,
				"= L - 0.14"
			],
			at: [
				"= W / 2 - 0.015",
				"= H + 0.32",
				"= L / 2"
			],
			mirror: "x",
			matiere: "= structure"
		},
		{
			name: "gardeTete",
			if: "= haut",
			box: [
				"= W - 0.14",
				.09,
				.03
			],
			at: [
				0,
				"= H + 0.32",
				.015
			],
			matiere: "= structure"
		},
		{
			name: "echelle",
			if: "= haut",
			box: [
				.04,
				"= H + 0.3",
				.04
			],
			at: [
				"= W / 2 + 0.03",
				"= (H + 0.3) / 2",
				"= L - 0.15"
			],
			matiere: "= structure"
		},
		{
			name: "echelle2",
			if: "= haut",
			box: [
				.04,
				"= H + 0.3",
				.04
			],
			at: [
				"= W / 2 + 0.03",
				"= (H + 0.3) / 2",
				"= L - 0.55"
			],
			matiere: "= structure"
		},
		{
			name: "barreau",
			if: "= haut",
			box: [
				.03,
				.03,
				.4
			],
			at: [
				"= W / 2 + 0.03",
				.3,
				"= L - 0.35"
			],
			repeat: {
				n: "= floor(H / 0.3)",
				at: [
					0,
					.3,
					0
				]
			},
			matiere: "= structure"
		},
		{
			name: "sommierBas",
			if: "= type == 'superpose'",
			box: [
				"= W",
				.12,
				"= L"
			],
			at: [
				0,
				.24,
				"= L / 2"
			],
			matiere: "= structure"
		},
		{
			name: "matelasBas",
			if: "= type == 'superpose'",
			box: [
				"= largeur",
				.16,
				"= longueur",
				.03
			],
			at: [
				0,
				.38,
				"= L / 2"
			],
			color: "= drap"
		},
		{
			name: "couetteBas",
			if: "= type == 'superpose'",
			box: [
				"= largeur + 0.02",
				.06,
				"= longueur * 0.62",
				.03
			],
			at: [
				0,
				.48,
				"= L - longueur * 0.31 - 0.03"
			],
			color: "= couette",
			tex: "tissu",
			finish: "tissu"
		}
	]
}, nn = {
	famille: "bureau",
	pose: "sol",
	tags: ["chambre", "bureau"],
	params: {
		largeur: H(1.2, .8, 2.4, .1),
		profondeur: Qt(.6, .5, .7, .8),
		hauteur: H(.74, .5, 1.1, .02),
		plateau: W("chene"),
		pietement: U("panneaux", "metal", "treteaux"),
		teinte: G("#f1eee8"),
		caisson: $t(!1)
	},
	vars: { h: "= hauteur - 0.03" },
	parts: [
		{
			name: "plateau",
			box: [
				"= largeur",
				.03,
				"= profondeur",
				.004
			],
			at: [
				0,
				"= hauteur - 0.015",
				"= profondeur / 2"
			],
			matiere: "= plateau",
			surface: "top"
		},
		{
			name: "panneau",
			if: "= pietement == 'panneaux'",
			box: [
				.03,
				"= h",
				"= profondeur - 0.04"
			],
			at: [
				"= largeur / 2 - 0.04",
				"= h / 2",
				"= profondeur / 2"
			],
			mirror: "x",
			color: "= teinte"
		},
		{
			name: "voile",
			if: "= pietement == 'panneaux'",
			box: [
				"= largeur - 0.1",
				"= h * 0.4",
				.02
			],
			at: [
				0,
				"= h * 0.75",
				.05
			],
			color: "= teinte"
		},
		{
			name: "piedAr",
			if: "= pietement == 'metal'",
			cylinder: [.02, "= h"],
			at: [
				"= largeur / 2 - 0.06",
				"= h / 2",
				.06
			],
			mirror: "x",
			matiere: "metal-noir"
		},
		{
			name: "piedAv",
			if: "= pietement == 'metal'",
			cylinder: [.02, "= h"],
			at: [
				"= largeur / 2 - 0.06",
				"= h / 2",
				"= profondeur - 0.06"
			],
			mirror: "x",
			matiere: "metal-noir"
		},
		{
			name: "treteauAr",
			if: "= pietement == 'treteaux'",
			box: [
				.04,
				"= h - 0.005",
				.04
			],
			at: [
				"= largeur / 2 - 0.22",
				"= h / 2",
				.1
			],
			rot: [
				-9,
				0,
				0
			],
			mirror: "x",
			matiere: "pin"
		},
		{
			name: "treteauAv",
			if: "= pietement == 'treteaux'",
			box: [
				.04,
				"= h - 0.005",
				.04
			],
			at: [
				"= largeur / 2 - 0.22",
				"= h / 2",
				"= profondeur - 0.1"
			],
			rot: [
				9,
				0,
				0
			],
			mirror: "x",
			matiere: "pin"
		},
		{
			name: "caisson",
			if: "= caisson",
			box: [
				.4,
				"= h - 0.1",
				"= profondeur - 0.08"
			],
			at: [
				"= largeur / 2 - 0.27",
				"= (h - 0.1) / 2 + 0.1",
				"= profondeur / 2"
			],
			color: "= teinte"
		},
		{
			name: "tiroir",
			if: "= caisson",
			box: [
				.36,
				.015,
				.02
			],
			at: [
				"= largeur / 2 - 0.27",
				"= h * 0.3",
				"= profondeur - 0.03"
			],
			repeat: {
				n: 3,
				at: [
					0,
					"= (h - 0.1) / 3.4",
					0
				]
			},
			matiere: "acier"
		}
	]
}, rn = {
	famille: "table",
	pose: "sol",
	tags: [
		"salon",
		"jardin",
		"cuisine"
	],
	params: {
		forme: U("rectangle", "ronde"),
		largeur: H(1.2, .4, 3, .1),
		profondeur: H(.8, .4, 1.6, .1),
		hauteur: H(.74, .3, 1.1, .02),
		plateau: W("chene"),
		pieds: W("metal-noir")
	},
	vars: { h: "= hauteur - 0.03" },
	parts: [
		{
			name: "plateau",
			if: "= forme == 'rectangle'",
			box: [
				"= largeur",
				.03,
				"= profondeur",
				.005
			],
			at: [
				0,
				"= hauteur - 0.015",
				0
			],
			matiere: "= plateau",
			surface: "top"
		},
		{
			name: "piedAv",
			if: "= forme == 'rectangle'",
			box: [
				.05,
				"= h",
				.05
			],
			at: [
				"= largeur / 2 - 0.06",
				"= h / 2",
				"= profondeur / 2 - 0.06"
			],
			mirror: "x",
			matiere: "= pieds"
		},
		{
			name: "piedAr",
			if: "= forme == 'rectangle'",
			box: [
				.05,
				"= h",
				.05
			],
			at: [
				"= largeur / 2 - 0.06",
				"= h / 2",
				"= 0.06 - profondeur / 2"
			],
			mirror: "x",
			matiere: "= pieds"
		},
		{
			name: "rond",
			if: "= forme == 'ronde'",
			cylinder: ["= largeur / 2", .03],
			at: [
				0,
				"= hauteur - 0.015",
				0
			],
			matiere: "= plateau",
			surface: "top"
		},
		{
			name: "fut",
			if: "= forme == 'ronde'",
			cylinder: [.04, "= h"],
			at: [
				0,
				"= h / 2",
				0
			],
			matiere: "= pieds"
		},
		{
			name: "base",
			if: "= forme == 'ronde'",
			cylinder: ["= largeur * 0.28", .025],
			at: [
				0,
				.0125,
				0
			],
			matiere: "= pieds"
		}
	]
}, an = {
	famille: "etagere",
	pose: "mur",
	tags: [
		"chambre",
		"salon",
		"bureau"
	],
	params: {
		pose: U("mur", "sol"),
		largeur: H(.8, .3, 2.4, .1),
		niveaux: U(3, 1, 2, 4, 5, 6),
		ecart: H(.32, .2, .5, .02),
		profondeur: Qt(.22, .15, .3, .4),
		structure: W("chene"),
		fond: $t(!1)
	},
	vars: {
		base: "= pose == 'sol' ? 0.08 : 0",
		HT: "= (niveaux - 1) * ecart + 0.025 + (pose == 'sol' ? 0.08 : 0)"
	},
	parts: [
		{
			name: "planche",
			box: [
				"= largeur",
				.025,
				"= profondeur"
			],
			at: [
				0,
				"= base + 0.0125",
				"= profondeur / 2"
			],
			repeat: {
				n: "= niveaux",
				at: [
					0,
					"= ecart",
					0
				]
			},
			matiere: "= structure"
		},
		{
			name: "montant",
			if: "= niveaux > 1 or pose == 'sol'",
			box: [
				.025,
				"= HT",
				"= profondeur"
			],
			at: [
				"= largeur / 2 - 0.0125",
				"= HT / 2",
				"= profondeur / 2"
			],
			mirror: "x",
			matiere: "= structure"
		},
		{
			name: "fond",
			if: "= fond",
			box: [
				"= largeur",
				"= HT",
				.008
			],
			at: [
				0,
				"= HT / 2",
				.004
			],
			matiere: "blanc"
		}
	]
}, on = {
	famille: "rangement",
	pose: "sol",
	tags: ["chambre", "entree"],
	params: {
		largeur: H(1, .5, 3, .25),
		hauteur: H(2, 1.2, 2.6, .1),
		profondeur: Qt(.6, .45, .65),
		portes: U("battantes", "coulissantes"),
		structure: W("bois-blanc"),
		facade: G("#f1eee8")
	},
	vars: {
		N: "= portes == 'battantes' ? max(1, round(largeur / 0.5)) : max(2, round(largeur / 0.9))",
		w: "= largeur / (portes == 'battantes' ? max(1, round(largeur / 0.5)) : max(2, round(largeur / 0.9)))"
	},
	parts: [
		{
			name: "caisse",
			box: [
				"= largeur",
				"= hauteur",
				"= profondeur - 0.03"
			],
			at: [
				0,
				"= hauteur / 2",
				"= (profondeur - 0.03) / 2"
			],
			matiere: "= structure"
		},
		{
			name: "porte",
			if: "= portes == 'battantes'",
			box: [
				"= w - 0.006",
				"= hauteur - 0.06",
				.02
			],
			at: [
				"= w / 2 - largeur / 2",
				"= hauteur / 2",
				"= profondeur - 0.02"
			],
			repeat: {
				n: "= N",
				at: [
					"= w",
					0,
					0
				]
			},
			color: "= facade"
		},
		{
			name: "poignee",
			if: "= portes == 'battantes'",
			box: [
				.015,
				.18,
				.02
			],
			at: [
				"= w - 0.05 - largeur / 2",
				"= min(1.1, hauteur / 2)",
				"= profondeur"
			],
			repeat: {
				n: "= N",
				at: [
					"= w",
					0,
					0
				]
			},
			matiere: "acier"
		},
		{
			name: "vantailA",
			if: "= portes == 'coulissantes'",
			box: [
				"= w + 0.02",
				"= hauteur - 0.06",
				.015
			],
			at: [
				"= w / 2 - largeur / 2",
				"= hauteur / 2",
				"= profondeur - 0.03"
			],
			repeat: {
				n: "= ceil(N / 2)",
				at: [
					"= 2 * w",
					0,
					0
				]
			},
			color: "= facade"
		},
		{
			name: "vantailB",
			if: "= portes == 'coulissantes'",
			box: [
				"= w + 0.02",
				"= hauteur - 0.06",
				.015
			],
			at: [
				"= 1.5 * w - largeur / 2",
				"= hauteur / 2",
				"= profondeur - 0.012"
			],
			repeat: {
				n: "= floor(N / 2)",
				at: [
					"= 2 * w",
					0,
					0
				]
			},
			color: "= facade",
			tex: {
				kind: "rayures",
				scale: 1,
				contrast: .08
			}
		}
	]
}, sn = {
	famille: "rangement",
	pose: "sol",
	tags: ["chambre", "entree"],
	params: {
		largeur: H(.8, .4, 1.8, .1),
		hauteur: H(.8, .4, 1.3, .1),
		profondeur: Qt(.45, .35, .55),
		tiroirs: U(3, 1, 2, 4, 5),
		structure: W("chene"),
		facade: G("#f1eee8")
	},
	vars: { h: "= (hauteur - 0.1) / tiroirs" },
	parts: [
		{
			name: "caisse",
			box: [
				"= largeur",
				"= hauteur - 0.08",
				"= profondeur - 0.02"
			],
			at: [
				0,
				"= (hauteur - 0.08) / 2 + 0.08",
				"= (profondeur - 0.02) / 2"
			],
			matiere: "= structure",
			surface: "top"
		},
		{
			name: "pied",
			box: [
				.04,
				.08,
				.04
			],
			at: [
				"= largeur / 2 - 0.05",
				.04,
				"= profondeur / 2"
			],
			mirror: "x",
			matiere: "= structure"
		},
		{
			name: "tiroir",
			box: [
				"= largeur - 0.03",
				"= h - 0.012",
				.02
			],
			at: [
				0,
				"= 0.09 + h / 2",
				"= profondeur - 0.01"
			],
			repeat: {
				n: "= tiroirs",
				at: [
					0,
					"= h",
					0
				]
			},
			color: "= facade"
		},
		{
			name: "bouton",
			sphere: .014,
			at: [
				0,
				"= 0.09 + h / 2",
				"= profondeur + 0.012"
			],
			repeat: {
				n: "= tiroirs",
				at: [
					0,
					"= h",
					0
				]
			},
			matiere: "laiton"
		}
	]
}, cn = {
	famille: "tapis",
	pose: "sol",
	tags: ["chambre", "salon"],
	params: {
		forme: U("rectangle", "rond"),
		largeur: H(1.6, .5, 4, .1),
		longueur: H(1.1, .5, 4, .1),
		teinte: G("#3d6b8c"),
		motif: U("uni", "tricot", "rayures", "pois", "damier", "chevron", "ecailles", "hachures", "carrelage", "brique", "nuages", "camouflage", "fourrure"),
		teinte2: G("#f1eee8"),
		echelle: {
			default: 6,
			min: 1,
			max: 24,
			step: 1
		},
		angle: {
			default: 0,
			min: 0,
			max: 165,
			step: 15
		}
	},
	vars: { tex: "= motif == 'uni' ? 'tissu' : motif" },
	parts: [{
		name: "tapis",
		if: "= forme == 'rectangle'",
		box: [
			"= largeur",
			.012,
			"= longueur",
			.004
		],
		at: [
			0,
			.006,
			0
		],
		color: "= teinte",
		tex: {
			kind: "= tex",
			color2: "= teinte2",
			scale: "= echelle",
			angle: "= angle",
			contrast: "= motif == 'uni' ? 0.3 : 0.85"
		},
		finish: "tissu"
	}, {
		name: "rond",
		if: "= forme == 'rond'",
		cylinder: ["= largeur / 2", .012],
		at: [
			0,
			.006,
			0
		],
		color: "= teinte",
		tex: {
			kind: "= tex",
			color2: "= teinte2",
			scale: "= echelle",
			angle: "= angle",
			contrast: "= motif == 'uni' ? 0.3 : 0.85"
		},
		finish: "tissu"
	}]
}, ln = {
	famille: "coussin",
	souple: !0,
	pose: "dessus",
	tags: ["chambre", "salon"],
	params: {
		forme: U("carre", "rond"),
		taille: H(.45, .3, .8, .05),
		teinte: G("#e0a458")
	},
	parts: [{
		name: "carre",
		if: "= forme == 'carre'",
		box: [
			"= taille",
			.14,
			"= taille",
			.06
		],
		at: [
			0,
			.07,
			0
		],
		color: "= teinte",
		tex: "tissu",
		finish: "velours"
	}, {
		name: "rond",
		if: "= forme == 'rond'",
		sphere: [
			"= taille / 2",
			.08,
			"= taille / 2"
		],
		at: [
			0,
			.08,
			0
		],
		color: "= teinte",
		tex: "tissu",
		finish: "velours"
	}]
}, un = {
	famille: "rideau",
	souple: !0,
	pose: "mur",
	tags: ["chambre", "salon"],
	params: {
		largeur: H(1.6, .6, 4, .1),
		hauteur: H(2.2, 1, 3, .1),
		ouverture: U(.5, 0, .25, .75, 1),
		teinte: G("#d9d0c1"),
		tringle: W("metal-noir")
	},
	vars: { w: "= max(0.14, (largeur / 2) * (1 - ouverture * 0.8))" },
	parts: [
		{
			name: "support",
			box: [
				.02,
				.03,
				.14
			],
			at: [
				"= largeur / 2 + 0.02",
				"= hauteur",
				.07
			],
			mirror: "x",
			matiere: "= tringle"
		},
		{
			name: "tringle",
			cylinder: [.012, "= largeur + 0.12"],
			at: [
				0,
				"= hauteur",
				.14
			],
			rot: [
				0,
				0,
				90
			],
			matiere: "= tringle"
		},
		{
			name: "embout",
			sphere: .022,
			at: [
				"= largeur / 2 + 0.06",
				"= hauteur",
				.14
			],
			mirror: "x",
			matiere: "= tringle"
		},
		{
			name: "pan",
			box: [
				"= w",
				"= hauteur - 0.03",
				.05,
				.02
			],
			at: [
				"= largeur / 2 - w / 2",
				"= (hauteur - 0.03) / 2",
				.14
			],
			mirror: "x",
			color: "= teinte",
			tex: {
				kind: "rayures",
				scale: 16,
				contrast: .22
			},
			finish: "tissu",
			souple: {
				type: "tissu",
				attache: "haut",
				rigidite: .45,
				vent: .12
			}
		}
	]
}, dn = (e) => [
	{
		name: "abatCone",
		if: "= abat == 'cone'",
		cylinder: [
			.2,
			.24,
			.1
		],
		at: [
			0,
			e,
			0
		],
		color: "= teinte",
		glow: en
	},
	{
		name: "abatCylindre",
		if: "= abat == 'cylindre'",
		cylinder: [
			.17,
			.24,
			.17
		],
		at: [
			0,
			e,
			0
		],
		color: "= teinte",
		glow: en
	},
	{
		name: "abatBoule",
		if: "= abat == 'boule'",
		sphere: .16,
		at: [
			0,
			e,
			0
		],
		color: "= teinte",
		glow: en
	}
], fn = {
	abat: U("cone", "cylindre", "boule"),
	teinte: G("#fff1c9"),
	structure: W("laiton"),
	allume: $t(!0)
}, pn = {
	famille: "luminaire",
	pose: "sol",
	tags: ["salon", "chambre"],
	params: {
		hauteur: H(1.5, 1.1, 1.9, .1),
		...fn
	},
	parts: [
		{
			name: "socle",
			cylinder: [.14, .02],
			at: [
				0,
				.01,
				0
			],
			matiere: "= structure"
		},
		{
			name: "tige",
			cylinder: [.012, "= hauteur - 0.24"],
			at: [
				0,
				"= (hauteur - 0.24) / 2",
				0
			],
			matiere: "= structure"
		},
		...dn("= hauteur - 0.12")
	]
}, mn = {
	famille: "luminaire",
	pose: "dessus",
	tags: ["bureau", "chevet"],
	params: {
		hauteur: H(.4, .25, .7, .05),
		...fn
	},
	vars: { k: "= hauteur / 0.75" },
	parts: [
		{
			name: "socle",
			cylinder: ["= 0.12 * k", .02],
			at: [
				0,
				.01,
				0
			],
			matiere: "= structure"
		},
		{
			name: "tige",
			cylinder: [.01, "= hauteur * 0.62"],
			at: [
				0,
				"= hauteur * 0.31",
				0
			],
			matiere: "= structure"
		},
		{
			name: "abatCone",
			if: "= abat == 'cone'",
			cylinder: [
				"= 0.2 * k",
				"= 0.24 * k",
				"= 0.1 * k"
			],
			at: [
				0,
				"= hauteur - 0.12 * k",
				0
			],
			color: "= teinte",
			glow: en
		},
		{
			name: "abatCylindre",
			if: "= abat == 'cylindre'",
			cylinder: [
				"= 0.16 * k",
				"= 0.24 * k",
				"= 0.16 * k"
			],
			at: [
				0,
				"= hauteur - 0.12 * k",
				0
			],
			color: "= teinte",
			glow: en
		},
		{
			name: "abatBoule",
			if: "= abat == 'boule'",
			sphere: "= 0.15 * k",
			at: [
				0,
				"= hauteur - 0.15 * k",
				0
			],
			color: "= teinte",
			glow: en
		}
	]
}, hn = {
	famille: "luminaire",
	pose: "plafond",
	tags: [
		"salon",
		"chambre",
		"cuisine"
	],
	params: {
		longueur: H(.6, .2, 1.6, .1),
		...fn
	},
	parts: [
		{
			name: "rosace",
			cylinder: [.05, .02],
			at: [
				0,
				-.01,
				0
			],
			matiere: "= structure"
		},
		{
			name: "fil",
			cylinder: [.004, "= longueur"],
			at: [
				0,
				"= -longueur / 2",
				0
			],
			matiere: "noir"
		},
		{
			name: "abatCone",
			if: "= abat == 'cone'",
			cylinder: [
				.22,
				.2,
				.07
			],
			at: [
				0,
				"= -longueur - 0.1",
				0
			],
			color: "= teinte",
			glow: en
		},
		{
			name: "abatCylindre",
			if: "= abat == 'cylindre'",
			cylinder: [
				.18,
				.22,
				.18
			],
			at: [
				0,
				"= -longueur - 0.11",
				0
			],
			color: "= teinte",
			glow: en
		},
		{
			name: "abatBoule",
			if: "= abat == 'boule'",
			sphere: .17,
			at: [
				0,
				"= -longueur - 0.17",
				0
			],
			color: "= teinte",
			glow: en
		}
	]
}, gn = {
	famille: "luminaire",
	pose: "mur",
	tags: ["chambre", "couloir"],
	params: {
		teinte: G("#fff1c9"),
		structure: W("laiton"),
		allume: $t(!0)
	},
	parts: [
		{
			name: "platine",
			box: [
				.1,
				.14,
				.015
			],
			at: [
				0,
				.07,
				.0075
			],
			matiere: "= structure"
		},
		{
			name: "bras",
			cylinder: [.008, .1],
			at: [
				0,
				.09,
				.06
			],
			rot: [
				90,
				0,
				0
			],
			matiere: "= structure"
		},
		{
			name: "globe",
			sphere: .07,
			at: [
				0,
				.1,
				.13
			],
			color: "= teinte",
			glow: en
		}
	]
}, _n = {
	famille: "decoration",
	pose: "mur",
	tags: ["chambre", "salon"],
	params: {
		largeur: H(.5, .15, 2, .05),
		hauteur: H(.4, .15, 2, .05),
		cadre: G("#2a2623"),
		image: G("#c9d6df"),
		miroir: $t(!1)
	},
	parts: [
		{
			name: "cadre",
			box: [
				"= largeur",
				"= hauteur",
				.02
			],
			at: [
				0,
				"= hauteur / 2",
				.01
			],
			color: "= cadre"
		},
		{
			name: "image",
			if: "= not miroir",
			box: [
				"= largeur - 0.06",
				"= hauteur - 0.06",
				.004
			],
			at: [
				0,
				"= hauteur / 2",
				.021
			],
			color: "= image",
			tex: "nuages",
			finish: "mat"
		},
		{
			name: "glace",
			if: "= miroir",
			box: [
				"= largeur - 0.06",
				"= hauteur - 0.06",
				.004
			],
			at: [
				0,
				"= hauteur / 2",
				.021
			],
			color: "#dbe8ee",
			finish: "miroir"
		}
	]
}, vn = {
	famille: "decoration",
	pose: "mur",
	tags: ["chambre", "salon"],
	params: {
		largeur: H(.5, .15, 1.5, .05),
		hauteur: H(.7, .15, 1.5, .05),
		image: {
			type: "texte",
			default: ""
		},
		baguette: U("aucune", "noire", "bois", "blanche"),
		fond: G("#f1eee8")
	},
	vars: { bc: "= baguette == 'noire' ? '#1f1f22' : baguette == 'bois' ? '#b98a56' : '#f4f1ea'" },
	parts: [{
		name: "baguette",
		if: "= baguette != 'aucune'",
		box: [
			"= largeur + 0.03",
			"= hauteur + 0.03",
			.016
		],
		at: [
			0,
			"= hauteur / 2",
			.008
		],
		color: "= bc"
	}, {
		name: "affiche",
		box: [
			"= largeur",
			"= hauteur",
			.004
		],
		at: [
			0,
			"= hauteur / 2",
			"= baguette != 'aucune' ? 0.018 : 0.002"
		],
		color: "= fond",
		image: "= image"
	}]
}, yn = {
	famille: "plante",
	souple: !0,
	pose: "sol",
	tags: [
		"salon",
		"chambre",
		"terrasse"
	],
	params: {
		forme: U("buisson", "palmier", "cactus"),
		taille: H(.8, .2, 2.2, .1),
		pot: G("#b5651d"),
		feuillage: G("#2e7d32")
	},
	vars: { p: "= min(0.45, taille * 0.3)" },
	parts: [
		{
			name: "pot",
			cylinder: [
				"= p * 0.42",
				"= p",
				"= p * 0.55"
			],
			at: [
				0,
				"= p / 2",
				0
			],
			color: "= pot"
		},
		{
			name: "terre",
			cylinder: ["= p * 0.5", .01],
			at: [
				0,
				"= p - 0.01",
				0
			],
			color: "#4a3324"
		},
		{
			name: "touffe",
			if: "= forme == 'buisson'",
			sphere: [
				"= taille * 0.3",
				"= (taille - p) * 0.55",
				"= taille * 0.3"
			],
			at: [
				0,
				"= p + (taille - p) * 0.5",
				0
			],
			color: "= feuillage",
			tex: "camouflage"
		},
		{
			name: "touffe2",
			if: "= forme == 'buisson'",
			sphere: "= taille * 0.2",
			at: [
				"= taille * 0.14",
				"= p + (taille - p) * 0.32",
				"= taille * 0.08"
			],
			color: "= feuillage"
		},
		{
			name: "tronc",
			if: "= forme == 'palmier'",
			cylinder: [
				"= taille * 0.035",
				"= (taille - p) * 0.7",
				"= taille * 0.025"
			],
			at: [
				0,
				"= p + (taille - p) * 0.35",
				0
			],
			color: "#7a5a3a"
		},
		{
			name: "palme",
			if: "= forme == 'palmier'",
			sphere: [
				"= taille * 0.06",
				"= taille * 0.015",
				"= taille * 0.3"
			],
			at: [
				0,
				"= p + (taille - p) * 0.72",
				0
			],
			off: [
				0,
				0,
				"= taille * 0.26"
			],
			rot: [
				-28,
				0,
				0
			],
			repeat: {
				n: 6,
				rot: [
					0,
					60,
					0
				]
			},
			color: "= feuillage"
		},
		{
			name: "fut",
			if: "= forme == 'cactus'",
			capsule: ["= taille * 0.1", "= (taille - p) * 0.75"],
			at: [
				0,
				"= p + (taille - p) * 0.48",
				0
			],
			color: "= feuillage",
			tex: "rayures"
		},
		{
			name: "bras",
			if: "= forme == 'cactus'",
			capsule: ["= taille * 0.06", "= (taille - p) * 0.3"],
			at: [
				"= taille * 0.17",
				"= p + (taille - p) * 0.55",
				0
			],
			color: "= feuillage",
			tex: "rayures"
		}
	]
}, bn = {
	famille: "jardin",
	pose: "sol",
	tags: [
		"jardin",
		"terrasse",
		"potager"
	],
	params: {
		largeur: H(1.2, .4, 3, .1),
		profondeur: H(.4, .3, 1.5, .1),
		hauteur: H(.4, .2, .9, .1),
		structure: W("pin")
	},
	parts: [
		{
			name: "long",
			box: [
				"= largeur",
				"= hauteur",
				.03
			],
			at: [
				0,
				"= hauteur / 2",
				"= profondeur / 2 - 0.015"
			],
			matiere: "= structure"
		},
		{
			name: "longAr",
			box: [
				"= largeur",
				"= hauteur",
				.03
			],
			at: [
				0,
				"= hauteur / 2",
				"= 0.015 - profondeur / 2"
			],
			matiere: "= structure"
		},
		{
			name: "cote",
			box: [
				.03,
				"= hauteur",
				"= profondeur - 0.06"
			],
			at: [
				"= largeur / 2 - 0.015",
				"= hauteur / 2",
				0
			],
			mirror: "x",
			matiere: "= structure"
		},
		{
			name: "terre",
			box: [
				"= largeur - 0.06",
				.04,
				"= profondeur - 0.06"
			],
			at: [
				0,
				"= hauteur - 0.06",
				0
			],
			color: "#4a3324",
			tex: "bruit",
			surface: "top"
		}
	]
}, xn = {
	famille: "jardin",
	pose: "sol",
	tags: ["jardin", "potager"],
	params: {
		largeur: H(1.2, .6, 3, .1),
		longueur: H(1.2, .6, 4, .1),
		rangs: U(4, 2, 3, 5, 6),
		structure: W("pin"),
		pousse: G("#4c9a2a")
	},
	parts: [
		{
			name: "long",
			box: [
				"= largeur",
				.2,
				.03
			],
			at: [
				0,
				.1,
				"= longueur / 2 - 0.015"
			],
			matiere: "= structure"
		},
		{
			name: "longAr",
			box: [
				"= largeur",
				.2,
				.03
			],
			at: [
				0,
				.1,
				"= 0.015 - longueur / 2"
			],
			matiere: "= structure"
		},
		{
			name: "cote",
			box: [
				.03,
				.2,
				"= longueur - 0.06"
			],
			at: [
				"= largeur / 2 - 0.015",
				.1,
				0
			],
			mirror: "x",
			matiere: "= structure"
		},
		{
			name: "terre",
			box: [
				"= largeur - 0.06",
				.04,
				"= longueur - 0.06"
			],
			at: [
				0,
				.16,
				0
			],
			color: "#4a3324",
			tex: "bruit"
		},
		{
			name: "rang",
			sphere: [
				"= largeur / 2 - 0.12",
				.09,
				.06
			],
			at: [
				0,
				.22,
				"= (longueur - 0.2) / rangs / 2 + 0.1 - longueur / 2"
			],
			repeat: {
				n: "= rangs",
				at: [
					0,
					0,
					"= (longueur - 0.2) / rangs"
				]
			},
			color: "= pousse",
			tex: "camouflage"
		}
	]
}, Sn = {
	famille: "jardin",
	pose: "sol",
	tags: ["jardin", "abri"],
	params: {
		largeur: H(2.4, 1.5, 5, .1),
		profondeur: H(2, 1.5, 4, .1),
		hauteur: H(2, 1.8, 2.6, .1),
		structure: W("pin"),
		toit: G("#4b5563"),
		porte: G("#3f6b52")
	},
	parts: [
		{
			name: "murs",
			box: [
				"= largeur",
				"= hauteur",
				"= profondeur"
			],
			at: [
				0,
				"= hauteur / 2",
				"= profondeur / 2"
			],
			matiere: "= structure",
			tex: {
				kind: "rayures",
				scale: 5,
				angle: 90,
				contrast: .25
			}
		},
		{
			name: "toit",
			extrude: {
				pts: [
					["= -largeur / 2 - 0.15", 0],
					["= largeur / 2 + 0.15", 0],
					[0, .65]
				],
				depth: "= profondeur + 0.3"
			},
			at: [
				0,
				"= hauteur",
				"= profondeur / 2"
			],
			color: "= toit"
		},
		{
			name: "porte",
			box: [
				.8,
				1.85,
				.03
			],
			at: [
				0,
				.93,
				"= profondeur + 0.01"
			],
			color: "= porte"
		},
		{
			name: "poignee",
			sphere: .03,
			at: [
				.3,
				.95,
				"= profondeur + 0.04"
			],
			matiere: "laiton"
		}
	]
}, Cn = {
	famille: "jardin",
	pose: "sol",
	tags: ["jardin", "terrasse"],
	params: { teinte: G("#1f2937") },
	parts: [
		{
			name: "cuve",
			sphere: [
				.28,
				.16,
				.28
			],
			at: [
				0,
				.72,
				0
			],
			color: "= teinte"
		},
		{
			name: "grille",
			cylinder: [.27, .012],
			at: [
				0,
				.8,
				0
			],
			matiere: "acier",
			tex: "hachures"
		},
		{
			name: "pied",
			cylinder: [.012, .7],
			at: [
				.2,
				.36,
				.12
			],
			rot: [
				8,
				0,
				-8
			],
			mirror: "x",
			matiere: "acier"
		},
		{
			name: "piedAr",
			cylinder: [.012, .7],
			at: [
				0,
				.36,
				-.22
			],
			rot: [
				-10,
				0,
				0
			],
			matiere: "acier"
		}
	]
}, wn = {
	famille: "luminaire",
	pose: "sol",
	tags: ["jardin", "allee"],
	params: {
		hauteur: H(.6, .3, 1.2, .1),
		teinte: G("#fff1c9"),
		structure: W("metal-noir"),
		allume: $t(!0)
	},
	parts: [
		{
			name: "fut",
			cylinder: [.035, "= hauteur - 0.1"],
			at: [
				0,
				"= (hauteur - 0.1) / 2",
				0
			],
			matiere: "= structure"
		},
		{
			name: "lanterne",
			cylinder: [.05, .1],
			at: [
				0,
				"= hauteur - 0.05",
				0
			],
			color: "= teinte",
			glow: en
		},
		{
			name: "chapeau",
			cylinder: [.065, .012],
			at: [
				0,
				"= hauteur + 0.006",
				0
			],
			matiere: "= structure"
		}
	]
}, Tn = Object.fromEntries(Object.entries({
	lit: tn,
	bureau: nn,
	table: rn,
	etagere: an,
	armoire: on,
	commode: sn,
	tapis: cn,
	coussin: ln,
	rideau: un,
	lampadaire: pn,
	lampe: mn,
	suspension: hn,
	applique: gn,
	cadre: _n,
	poster: vn,
	plante: yn,
	bac: bn,
	potager: xn,
	cabane: Sn,
	barbecue: Cn,
	borne: wn
}).map(([e, t]) => [e, {
	unite: "m",
	...t
}])), En = .012, Dn = .1, On = 40, kn = /* @__PURE__ */ new WeakMap(), An = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2], jn = (e, t) => [
	e[1] * t[2] - e[2] * t[1],
	e[2] * t[0] - e[0] * t[2],
	e[0] * t[1] - e[1] * t[0]
];
function Mn(e, t, n) {
	return [
		e[0] * t[0] + e[4] * t[1] + e[8] * t[2] + (n ? e[12] : 0),
		e[1] * t[0] + e[5] * t[1] + e[9] * t[2] + (n ? e[13] : 0),
		e[2] * t[0] + e[6] * t[1] + e[10] * t[2] + (n ? e[14] : 0)
	];
}
function Nn(e, t) {
	let n = [
		0,
		1,
		2
	].map((n) => Mn(t, [
		e.ax[n][0] * e.h[n],
		e.ax[n][1] * e.h[n],
		e.ax[n][2] * e.h[n]
	], !1)), r = n.map((e) => Math.hypot(e[0], e[1], e[2])), i = n.map((n, i) => r[i] > 1e-9 ? [
		n[0] / r[i],
		n[1] / r[i],
		n[2] / r[i]
	] : Pn(Mn(t, e.ax[i], !1)));
	return {
		c: Mn(t, e.c, !0),
		ax: i,
		h: r,
		...e.round ? { round: e.round } : {}
	};
}
function Pn(e) {
	let t = Math.hypot(e[0], e[1], e[2]) || 1;
	return [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}
function Fn(e) {
	let t = e.parts.length, n = new Float32Array(t * 7);
	for (let e = 6; e < n.length; e += 7) n[e] = 1;
	let r = new Float32Array(t * 16);
	Dt(e, n, i(), r, i());
	let a = [];
	for (let n = 0; n < t; n++) {
		let t = e.parts[n], i = t.hidden ? null : _t(t, 0);
		if (!i) continue;
		let o = [
			Infinity,
			Infinity,
			Infinity
		], s = [
			-Infinity,
			-Infinity,
			-Infinity
		];
		for (let e = 0; e < i.pos.length; e += 3) for (let t = 0; t < 3; t++) {
			let n = i.pos[e + t];
			n < o[t] && (o[t] = n), n > s[t] && (s[t] = n);
		}
		let c = {
			c: [
				(o[0] + s[0]) / 2,
				(o[1] + s[1]) / 2,
				(o[2] + s[2]) / 2
			],
			ax: [
				[
					1,
					0,
					0
				],
				[
					0,
					1,
					0
				],
				[
					0,
					0,
					1
				]
			],
			h: [
				(s[0] - o[0]) / 2,
				(s[1] - o[1]) / 2,
				(s[2] - o[2]) / 2
			]
		};
		a.push({
			box: Nn(c, r.subarray(n * 16, n * 16 + 16)),
			part: n
		});
	}
	return a;
}
function In(e) {
	if (e.collider === "none") return [];
	if (e.collider) return e.collider;
	if (e.gen) return (jt(e)?.slabs ?? []).map((e) => ({
		c: [
			(e.min[0] + e.max[0]) / 2,
			(e.min[1] + e.max[1]) / 2,
			(e.min[2] + e.max[2]) / 2
		],
		ax: [
			[
				1,
				0,
				0
			],
			[
				0,
				1,
				0
			],
			[
				0,
				0,
				1
			]
		],
		h: [
			(e.max[0] - e.min[0]) / 2,
			(e.max[1] - e.min[1]) / 2,
			(e.max[2] - e.min[2]) / 2
		]
	}));
	let t = kn.get(e);
	if (t) return t;
	let n = Fn(e).map((e) => e.box);
	if (n.length > On) {
		let e = [
			Infinity,
			Infinity,
			Infinity
		], t = [
			-Infinity,
			-Infinity,
			-Infinity
		];
		for (let r of n) {
			let n = Ln(r);
			for (let i = 0; i < 3; i++) e[i] = Math.min(e[i], r.c[i] - n[i]), t[i] = Math.max(t[i], r.c[i] + n[i]);
		}
		n = [{
			c: [
				(e[0] + t[0]) / 2,
				(e[1] + t[1]) / 2,
				(e[2] + t[2]) / 2
			],
			ax: [
				[
					1,
					0,
					0
				],
				[
					0,
					1,
					0
				],
				[
					0,
					0,
					1
				]
			],
			h: [
				(t[0] - e[0]) / 2,
				(t[1] - e[1]) / 2,
				(t[2] - e[2]) / 2
			]
		}];
	}
	return kn.set(e, n), n;
}
function Ln(e) {
	return [
		0,
		1,
		2
	].map((t) => Math.abs(e.ax[0][t]) * e.h[0] + Math.abs(e.ax[1][t]) * e.h[1] + Math.abs(e.ax[2][t]) * e.h[2]);
}
function Rn(e, t) {
	let n = [
		t.c[0] - e.c[0],
		t.c[1] - e.c[1],
		t.c[2] - e.c[2]
	], r = Infinity, i = (i) => {
		let a = Math.hypot(i[0], i[1], i[2]);
		if (a < 1e-8) return !0;
		let o = (Math.abs(An(e.ax[0], i)) * e.h[0] + Math.abs(An(e.ax[1], i)) * e.h[1] + Math.abs(An(e.ax[2], i)) * e.h[2]) / a + (Math.abs(An(t.ax[0], i)) * t.h[0] + Math.abs(An(t.ax[1], i)) * t.h[1] + Math.abs(An(t.ax[2], i)) * t.h[2]) / a - Math.abs(An(n, i)) / a;
		return o <= 0 ? !1 : (o < r && (r = o), !0);
	};
	for (let t = 0; t < 3; t++) if (!i(e.ax[t])) return 0;
	for (let e = 0; e < 3; e++) if (!i(t.ax[e])) return 0;
	for (let n = 0; n < 3; n++) for (let r = 0; r < 3; r++) if (!i(jn(e.ax[n], t.ax[r]))) return 0;
	return r === Infinity ? 0 : r;
}
var zn = i();
function Bn(e, t) {
	return Vn(t, e.at, e.rot, e.scale);
}
function Vn(e, t, n, r) {
	return o(zn, t[0], t[1], t[2], n[0], n[1], n[2], r[0], r[1], r[2]), In(e).map((e) => Nn(e, zn));
}
function Hn(e) {
	let t = [
		Infinity,
		Infinity,
		Infinity
	], n = [
		-Infinity,
		-Infinity,
		-Infinity
	];
	for (let r of e) {
		let e = Ln(r);
		for (let i = 0; i < 3; i++) t[i] = Math.min(t[i], r.c[i] - e[i]), n[i] = Math.max(n[i], r.c[i] + e[i]);
	}
	return {
		lo: t,
		hi: n
	};
}
function Un(e, t, n, r) {
	let i = In(e);
	if (!i.length) return null;
	let { lo: a, hi: s } = Hn(i), c = s[0] - a[0], l = s[1] - a[1], u = t[1] < .05 ? Math.min(1, c) : .15, d = {
		c: [
			(a[0] + s[0]) / 2,
			a[1] + l / 2,
			s[2] + u / 2 + .02
		],
		ax: [
			[
				1,
				0,
				0
			],
			[
				0,
				1,
				0
			],
			[
				0,
				0,
				1
			]
		],
		h: [
			c / 2 - .03,
			l / 2 - .03,
			u / 2
		]
	};
	return o(zn, t[0], t[1], t[2], n[0], n[1], n[2], r[0], r[1], r[2]), Nn(d, zn);
}
function Wn(e, t, n) {
	let r = e.length > (n.max ?? 800), i = [], a = {};
	for (let o of e) {
		if (o.hidden || o.sensor || r && !o.name) continue;
		let e = t.get(o.model);
		if (!e) continue;
		let s = o.model.split("~")[0];
		if (s.startsWith("espace:zone_") || s === "espace:plafond") continue;
		let c = Bn(o, e);
		if (!c.length) continue;
		let l = [
			Infinity,
			Infinity,
			Infinity
		], u = [
			-Infinity,
			-Infinity,
			-Infinity
		];
		for (let e of c) {
			let t = Ln(e);
			for (let n = 0; n < 3; n++) l[n] = Math.min(l[n], e.c[n] - t[n]), u[n] = Math.max(u[n], e.c[n] + t[n]);
		}
		let d = s.startsWith("espace:") ? "mur" : n.familleOf(s) === "ouverture" ? "ouverture" : "objet";
		if (d === "objet" && u[1] - l[1] < .03) continue;
		let f = a[s] = (a[s] ?? 0) + 1;
		i.push({
			who: o.name || `${s}#${f}`,
			base: s,
			pl: o,
			boxes: c,
			lo: l,
			hi: u,
			kind: d,
			soft: n.softOf?.(s) === !0
		});
	}
	let o = [], s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), l = new Map(i.map((e) => [e.who, e])), u = (e, t, n) => {
		let r = `${e}|${t}|${n}`;
		if (!(s.has(r) || o.length >= 200)) {
			s.add(r), o.push({
				a: e,
				b: t,
				type: n
			});
			for (let n of [e, t]) {
				let e = l.get(n);
				e && e.kind === "objet" && c.add(e);
			}
		}
	}, d = [];
	for (let e of i) {
		if (e.kind !== "ouverture") continue;
		let n = Un(t.get(e.pl.model), e.pl.at, e.pl.rot, e.pl.scale);
		if (!n) continue;
		let r = Ln(n);
		d.push({
			who: e.who,
			box: n,
			lo: [
				n.c[0] - r[0],
				n.c[1] - r[1],
				n.c[2] - r[2]
			],
			hi: [
				n.c[0] + r[0],
				n.c[1] + r[1],
				n.c[2] + r[2]
			]
		});
	}
	let f = (e, t, n, r) => e[0] > r[0] || n[0] > t[0] || e[1] > r[1] || n[1] > t[1] || e[2] > r[2] || n[2] > t[2];
	i.sort((e, t) => e.lo[0] - t.lo[0]);
	for (let e = 0; e < i.length; e++) {
		let t = i[e];
		for (let r = e + 1; r < i.length && i[r].lo[0] <= t.hi[0]; r++) {
			let e = i[r];
			if (t.kind !== "objet" && e.kind !== "objet" || t.kind === "ouverture" && e.kind === "mur" || t.kind === "mur" && e.kind === "ouverture" || t.kind === "ouverture" && n.familleOf(e.base) === "rideau" || e.kind === "ouverture" && n.familleOf(t.base) === "rideau" || f(t.lo, t.hi, e.lo, e.hi)) continue;
			let a = !1, o = t.soft || e.soft ? Dn : En;
			for (let n of t.boxes) {
				for (let t of e.boxes) if (Rn(n, t) > o) {
					a = !0;
					break;
				}
				if (a) break;
			}
			a && u(t.kind === "objet" ? t.who : e.who, t.kind === "objet" ? e.who : t.who, "chevauchement");
		}
		if (t.kind === "objet") {
			if (n.familleOf(t.base) !== "rideau") for (let e of d) !f(t.lo, t.hi, e.lo, e.hi) && t.boxes.some((n) => Rn(n, e.box) > (t.soft ? .1 : .012)) && u(t.who, e.who, "degagement");
			if (n.contour && n.contour.length >= 3) {
				let e = (t.lo[0] + t.hi[0]) / 2, r = (t.lo[2] + t.hi[2]) / 2;
				t.boxes.some((i) => [-1, 1].some((a) => [-1, 1].some((o) => {
					let s = i.c[0] + a * i.ax[0][0] * i.h[0] + o * i.ax[2][0] * i.h[2], c = i.c[2] + a * i.ax[0][2] * i.h[0] + o * i.ax[2][2] * i.h[2], l = e - s, u = r - c, d = Math.hypot(l, u) || 1, f = Math.min(d, t.soft ? .13 : .03);
					return !Lt(s + l / d * f, c + u / d * f, n.contour);
				}))) && u(t.who, "espace", "hors-espace");
			}
		}
	}
	return {
		conflicts: o,
		marks: [...c].flatMap((e) => e.boxes)
	};
}
// src/shared/sim/emitter.ts
var Gn = {
	emitters: 16,
	maxPerEmitter: 2e3,
	total: 6e3,
	variants: 8
}, K = (e) => typeof e == "number" && Number.isFinite(e), Kn = (e, t, n) => Math.min(n, Math.max(t, e)), qn = (e) => !!e && typeof e == "object" && !Array.isArray(e), Jn = /^[A-Za-z][\w-]{0,63}$/;
function Yn(e, t, n = 1) {
	if (K(e)) return [e * n, e * n];
	if (Array.isArray(e) && K(e[0])) {
		let t = e[0] * n, r = K(e[1]) ? e[1] * n : t;
		return t <= r ? [t, r] : [r, t];
	}
	return t;
}
function Xn(e, t, n = 1) {
	return Array.isArray(e) ? e.length === 2 && K(e[0]) && K(e[1]) ? [
		e[0] * n,
		0,
		e[1] * n
	] : [
		K(e[0]) ? e[0] * n : t[0],
		K(e[1]) ? e[1] * n : t[1],
		K(e[2]) ? e[2] * n : t[2]
	] : t;
}
function Zn(e, t = 16) {
	return typeof e == "string" ? e ? [e] : [] : Array.isArray(e) ? e.filter((e) => typeof e == "string" && e.length > 0 && e.length <= 64).slice(0, t) : [];
}
function Qn(e, t) {
	if (!Array.isArray(e) || e.length < 4 || !e.slice(0, 4).every(K)) return null;
	let [n, r, i, a] = e.map((e) => e * t);
	return [
		Math.min(n, i),
		Math.min(r, a),
		Math.max(n, i),
		Math.max(r, a)
	];
}
function $n(e, t, n) {
	if (e === void 0) return [];
	if (!qn(e)) return n.push({
		path: "emitters",
		message: "objet {id: {model, …}} attendu"
	}), [];
	let r = [], i = 0;
	for (let [a, o] of Object.entries(e)) {
		let e = `emitters.${a}`;
		if (r.length >= Gn.emitters) {
			n.push({
				path: "emitters",
				message: `${Gn.emitters} émetteurs au plus`
			});
			break;
		}
		if (!Jn.test(a)) {
			n.push({
				path: e,
				message: "nom d'émetteur : lettres, chiffres, - et _"
			});
			continue;
		}
		if (!qn(o) || typeof o.model != "string" || !o.model) {
			n.push({
				path: e,
				message: "model (nom d'un modèle du monde) attendu"
			});
			continue;
		}
		let s = o.flock, c = qn(s) || o.behavior === "flock" ? "flock" : "ballistic", l = K(o.max) ? Math.round(o.max) : c === "flock" ? 100 : 64;
		if (l = Kn(l, 1, Gn.maxPerEmitter), i + l > Gn.total && (n.push({
			path: `${e}.max`,
			message: `${Gn.total} copies au plus pour tous les émetteurs`
		}), l = Math.max(0, Gn.total - i), !l)) continue;
		i += l;
		let u = [
			"die",
			"bounce",
			"stick",
			"pierce"
		].includes(o.onHit) ? o.onHit : "die";
		o.onHit !== void 0 && u !== o.onHit && n.push({
			path: `${e}.onHit`,
			message: "die, bounce, stick ou pierce"
		});
		let d = null;
		if (c === "flock") {
			let e = qn(s) ? s : {};
			d = {
				seek: typeof e.seek == "string" ? e.seek : "",
				flee: typeof e.flee == "string" ? e.flee : "",
				fleeRadius: K(e.fleeRadius) ? Math.max(0, e.fleeRadius * t) : 8,
				speed: Yn(e.speed, [1, 2], t),
				separation: K(e.separation) ? Kn(e.separation * t, 0, 20) : .4,
				cohesion: K(e.cohesion) ? Kn(e.cohesion, 0, 5) : .2,
				align: K(e.align) ? Kn(e.align, 0, 5) : .3,
				radius: K(e.radius) ? Kn(e.radius * t, .05, 50) : 1.5,
				wander: K(e.wander) ? Kn(e.wander, 0, 1) : .3,
				avoid: Zn(e.avoid),
				bounds: Qn(e.bounds, t),
				altitude: e.altitude === void 0 || e.altitude === null ? null : Yn(e.altitude, [6, 10], t)
			};
		}
		let f = o.spawn, p = qn(f) && K(f.count) ? {
			count: Kn(Math.round(f.count), 0, l),
			area: Qn(f.area, t) ?? [
				-5,
				-5,
				5,
				5
			]
		} : null, m = Xn(o.dir, [
			0,
			0,
			1
		]), h = Math.hypot(m[0], m[1], m[2]) || 1;
		r.push({
			id: a,
			model: o.model,
			variants: [],
			params: qn(o.params) ? o.params : null,
			behavior: c,
			max: l,
			life: Yn(o.life, c === "flock" ? [0, 0] : [3, 3]),
			rate: K(o.rate) ? Kn(o.rate, 0, 500) : 0,
			from: typeof o.from == "string" ? o.from.split("@")[0] : "",
			at: Xn(o.at, [
				0,
				0,
				0
			], t),
			offset: Xn(o.offset, [
				0,
				0,
				0
			], t),
			dir: [
				m[0] / h,
				m[1] / h,
				m[2] / h
			],
			spread: K(o.spread) ? Kn(o.spread, 0, 180) : 0,
			speed: Yn(o.speed, c === "flock" ? [1, 2] : [10, 10], t),
			gravity: K(o.gravity) ? o.gravity * t : 0,
			drag: K(o.drag) ? Kn(o.drag, 0, 50) : 0,
			radius: K(o.radius) ? Kn(o.radius * t, .01, 10) : qn(o.collider) && K(o.collider.sphere) ? Kn(o.collider.sphere * t, .01, 10) : .15,
			mask: Zn(o.mask),
			onHit: u,
			bounce: K(o.bounce) ? Kn(o.bounce, 0, 1) : .5,
			ground: o.on === "sol" || c === "flock" && o.on !== !1 && !(qn(s) && s.altitude !== void 0 && s.altitude !== null),
			spawn: p,
			flock: d,
			scale: Yn(o.scale, [1, 1]),
			events: Zn(o.events, 4),
			publish: K(o.publish) ? Kn(Math.round(o.publish), 0, 8) : 0,
			pick: o.pick === !0,
			kills: o.kills !== !1,
			push: typeof o.push == "number" && Number.isFinite(o.push) ? Math.max(0, Math.min(1e4, o.push)) : 0,
			trail: typeof o.trail == "string" ? o.trail : "",
			burst: typeof o.burst == "string" ? o.burst : "",
			seed: typeof o.seed == "string" || K(o.seed) ? String(o.seed) : a
		});
	}
	return r;
}
// src/shared/sim/particles.ts
var er = {
	salve: "salve",
	burst: "salve",
	explosion: "salve",
	flux: "flux",
	stream: "flux",
	continu: "flux",
	continuous: "flux",
	nappe: "nappe",
	ambient: "nappe",
	ambiant: "nappe",
	ambiance: "nappe",
	layer: "nappe"
}, tr = {
	systems: 16,
	maxPerSystem: 4e3,
	total: 16e3,
	lights: 4
}, nr = [
	0,
	1,
	0
], rr = {
	feu: {
		rate: 40,
		life: [.5, 1.1],
		speed: [.3, .8],
		dir: nr,
		spread: 25,
		rise: 2.2,
		drag: 1,
		turbulence: .5,
		size: [.35, .05],
		color: [
			"#fff3b0",
			"#ffb02e",
			"#ff5a1f",
			"#3a0d00"
		],
		opacity: [.95, 0],
		blend: "add",
		extent: [
			.15,
			.15,
			.15
		],
		shape: "sphere",
		max: 200
	},
	etincelles: {
		burst: 40,
		life: [.4, .9],
		speed: [3, 7],
		dir: nr,
		spread: 70,
		gravity: 6,
		drag: .5,
		size: [.06, .02],
		color: ["#fffbe0", "#ffb347"],
		opacity: [1, .2],
		blend: "add",
		stretch: .05,
		sprite: "trait",
		max: 300
	},
	braise: {
		rate: 8,
		life: [1, 2.5],
		speed: [.2, .6],
		dir: nr,
		spread: 30,
		rise: .8,
		turbulence: .8,
		size: [.05, .02],
		color: ["#ffcf6b", "#ff6a00"],
		opacity: [1, 0],
		blend: "add",
		max: 100
	},
	lueur: {
		rate: 6,
		fade: [.2, 0],
		life: [1, 2],
		speed: [.05, .15],
		spread: 180,
		size: [.6, .9],
		color: ["#ffd27a"],
		opacity: [.35, 0],
		blend: "add",
		max: 40
	},
	eclair: {
		burst: 30,
		life: [.08, .2],
		speed: [6, 12],
		spread: 180,
		size: [.08, .02],
		color: ["#ffffff", "#9ad7ff"],
		opacity: [1, 0],
		blend: "add",
		stretch: .08,
		sprite: "trait",
		max: 120
	},
	magie: {
		rate: 30,
		life: [.6, 1.4],
		speed: [.5, 1.5],
		spread: 180,
		turbulence: 1,
		rise: .3,
		size: [.12, 0],
		color: [
			"#e9d5ff",
			"#a855f7",
			"#22d3ee"
		],
		opacity: [1, 0],
		blend: "add",
		sprite: "flocon",
		max: 200
	},
	fumee: {
		rate: 12,
		fade: [.12, 0],
		life: [3, 5],
		speed: [.2, .5],
		dir: nr,
		spread: 15,
		rise: .8,
		drag: .6,
		turbulence: .6,
		wind: 1,
		size: [.3, 1.8],
		color: ["#5f5f5f", "#bdbdbd"],
		opacity: [.5, 0],
		sprite: "volute",
		max: 200
	},
	vapeur: {
		rate: 14,
		fade: [.1, 0],
		life: [1.5, 3],
		speed: [.3, .6],
		dir: nr,
		spread: 12,
		rise: .6,
		drag: .8,
		turbulence: .5,
		wind: 1,
		size: [.15, .9],
		color: ["#ffffff"],
		opacity: [.4, 0],
		sprite: "volute",
		max: 150
	},
	brume: {
		mode: "nappe",
		rate: 4,
		life: [6, 10],
		speed: [.05, .15],
		spread: 180,
		shape: "box",
		extent: [
			6,
			.3,
			6
		],
		wind: 1,
		size: [2, 4],
		color: ["#e6eef5"],
		opacity: [.2, .2],
		fade: [.3, .35],
		appear: 3,
		sprite: "volute",
		max: 60
	},
	poussiere: {
		burst: 30,
		life: [.8, 1.6],
		speed: [.5, 1.5],
		dir: nr,
		spread: 80,
		gravity: .5,
		drag: 2,
		wind: .6,
		size: [.15, .5],
		color: ["#c8b08a", "#e6d8bd"],
		opacity: [.6, 0],
		sprite: "volute",
		floor: !0,
		max: 150
	},
	eclaboussure: {
		burst: 30,
		life: [.4, .8],
		speed: [2, 4],
		dir: nr,
		spread: 50,
		gravity: 9.8,
		size: [.07, .03],
		color: ["#9ad7ff", "#e0f4ff"],
		opacity: [.9, .3],
		sprite: "goutte",
		floor: !0,
		max: 150
	},
	gouttes: {
		rate: 20,
		life: [.5, 1],
		speed: [.5, 1.5],
		dir: nr,
		spread: 25,
		gravity: 9.8,
		size: [.05, .04],
		color: ["#9ad7ff"],
		opacity: [.9, .6],
		sprite: "goutte",
		floor: !0,
		max: 100
	},
	bulles: {
		rate: 10,
		fade: [.1, 0],
		life: [1.5, 3],
		speed: [.1, .3],
		dir: nr,
		spread: 20,
		rise: .6,
		turbulence: .4,
		size: [.04, .1],
		color: ["#e0f7ff"],
		opacity: [.6, 0],
		sprite: "disque",
		max: 100
	},
	pluie: {
		mode: "nappe",
		appear: 1.5,
		rate: 300,
		life: [1, 1],
		speed: [9, 10],
		dir: [
			0,
			-1,
			0
		],
		spread: 2,
		shape: "box",
		extent: [
			8,
			0,
			8
		],
		offset: [
			0,
			8,
			0
		],
		wind: .5,
		size: [.025, .025],
		color: ["#a8c8e8"],
		opacity: [.6, .6],
		stretch: .06,
		sprite: "trait",
		floor: !0,
		max: 1200
	},
	neige: {
		mode: "nappe",
		appear: 2,
		fade: [.04, .04],
		rate: 80,
		life: [6, 8],
		speed: [.5, .8],
		dir: [
			0,
			-1,
			0
		],
		spread: 10,
		shape: "box",
		extent: [
			8,
			0,
			8
		],
		offset: [
			0,
			7,
			0
		],
		turbulence: .6,
		wind: .8,
		size: [.06, .06],
		color: ["#ffffff"],
		opacity: [.95, .95],
		sprite: "flocon",
		floor: !0,
		max: 800
	},
	confettis: {
		burst: 80,
		life: [1.5, 3],
		speed: [3, 6],
		dir: nr,
		spread: 40,
		gravity: 4,
		drag: 1.5,
		turbulence: .5,
		spin: 1.5,
		size: [.08, .08],
		color: [
			"#ef4444",
			"#f59e0b",
			"#22c55e",
			"#3b82f6"
		],
		opacity: [1, 1],
		sprite: "eclat",
		floor: !0,
		max: 400
	},
	debris: {
		burst: 20,
		life: [1, 1.8],
		speed: [2, 5],
		dir: nr,
		spread: 60,
		gravity: 9.8,
		spin: 1,
		size: [.12, .1],
		color: ["#8a7a6a", "#5d5248"],
		opacity: [1, 1],
		sprite: "eclat",
		floor: !0,
		max: 120
	},
	eclats: {
		burst: 24,
		life: [.6, 1.2],
		speed: [3, 6],
		dir: nr,
		spread: 75,
		gravity: 9.8,
		spin: 2,
		size: [.06, .05],
		color: ["#d4d4d8", "#71717a"],
		opacity: [1, 1],
		sprite: "eclat",
		floor: !0,
		max: 150
	},
	feuilles: {
		mode: "nappe",
		appear: 2,
		fade: [.06, .06],
		rate: 6,
		life: [4, 7],
		speed: [.2, .5],
		dir: [
			0,
			-1,
			0
		],
		spread: 40,
		shape: "box",
		extent: [
			5,
			0,
			5
		],
		offset: [
			0,
			5,
			0
		],
		gravity: .6,
		drag: 2,
		turbulence: 1,
		wind: 1,
		spin: .6,
		size: [.1, .1],
		color: [
			"#65a30d",
			"#ca8a04",
			"#c2410c"
		],
		opacity: [1, 1],
		sprite: "eclat",
		floor: !0,
		max: 150
	}
}, ir = {
	max: 200,
	mode: "salve",
	rate: 0,
	burst: 20,
	fade: [0, 0],
	appear: 0,
	from: "",
	at: [
		0,
		0,
		0
	],
	offset: [
		0,
		0,
		0
	],
	shape: "point",
	extent: [
		.1,
		.1,
		.1
	],
	dir: nr,
	spread: 30,
	speed: [1, 2],
	life: [1, 1.5],
	gravity: 0,
	rise: 0,
	drag: 0,
	turbulence: 0,
	wind: 0,
	size: [.1, .05],
	color: ["#ffffff"],
	opacity: [1, 0],
	blend: "normal",
	sprite: "disque",
	stretch: 0,
	spin: 0,
	floor: !1,
	light: null,
	then: ""
}, q = (e) => typeof e == "number" && Number.isFinite(e), ar = (e, t, n) => Math.min(n, Math.max(t, e)), or = (e) => !!e && typeof e == "object" && !Array.isArray(e), sr = /^#[0-9a-fA-F]{6}$/, cr = /^[A-Za-z][\w-]{0,63}$/;
function lr(e, t, n = 1) {
	return q(e) ? [e * n, e * n] : Array.isArray(e) && q(e[0]) ? [e[0] * n, q(e[1]) ? e[1] * n : e[0] * n] : t;
}
function ur(e, t, n = 1) {
	return q(e) ? [
		e * n,
		e * n,
		e * n
	] : Array.isArray(e) ? [
		q(e[0]) ? e[0] * n : t[0],
		q(e[1]) ? e[1] * n : t[1],
		q(e[2]) ? e[2] * n : t[2]
	] : t;
}
function dr(e, t, n) {
	if (e === void 0) return [];
	if (!or(e)) return n.push({
		path: "particles",
		message: "objet {id: {preset, …}} attendu"
	}), [];
	let r = [], i = 0;
	for (let [a, o] of Object.entries(e)) {
		let e = `particles.${a}`;
		if (r.length >= tr.systems) {
			n.push({
				path: "particles",
				message: `${tr.systems} systèmes au plus`
			});
			break;
		}
		if (!cr.test(a) || !or(o)) {
			n.push({
				path: e,
				message: "nom (lettres, chiffres, - et _) et objet de réglages attendus"
			});
			continue;
		}
		let s = typeof o.preset == "string" ? o.preset : "", c = s && Object.prototype.hasOwnProperty.call(rr, s) ? rr[s] : null;
		s && !c && n.push({
			path: `${e}.preset`,
			message: `préréglage inconnu (${Object.keys(rr).join(", ")})`
		});
		let l = {
			...ir,
			...c ?? {}
		}, u = q(o.max) ? ar(Math.round(o.max), 1, tr.maxPerSystem) : l.max;
		if (i + u > tr.total && (n.push({
			path: `${e}.max`,
			message: `${tr.total} grains au plus pour tous les systèmes`
		}), u = Math.max(0, tr.total - i), !u)) continue;
		i += u;
		let d = ur(o.dir, l.dir), f = Math.hypot(d[0], d[1], d[2]) || 1, p = Array.isArray(o.color) ? o.color.filter((e) => typeof e == "string" && sr.test(e)).slice(0, 4) : typeof o.color == "string" && sr.test(o.color) ? [o.color] : l.color, m = o.light, h = or(m) ? {
			color: typeof m.color == "string" && sr.test(m.color) ? m.color : p[0] ?? "#ffffff",
			intensity: lr(m.intensity, [2, 0]),
			radius: q(m.radius) ? ar(m.radius * t, .1, 100) : 6
		} : l.light, g = [
			"point",
			"sphere",
			"box",
			"ring"
		].includes(o.shape) ? o.shape : l.shape, _ = [
			"disque",
			"flocon",
			"goutte",
			"eclat",
			"trait",
			"volute"
		].includes(o.sprite) ? o.sprite : l.sprite, v = typeof o.mode == "string" ? er[o.mode] : void 0;
		o.mode !== void 0 && !v && n.push({
			path: `${e}.mode`,
			message: "salve, flux ou nappe attendu"
		});
		let y = q(o.rate) ? ar(o.rate, 0, 2e3) : l.rate, b = v ?? (c?.mode ? l.mode : y > 0 ? "flux" : "salve");
		b === "salve" && !q(o.rate) && (y = 0), b !== "salve" && y <= 0 && (y = u * .8 / Math.max(.1, (l.life[0] + l.life[1]) / 2));
		let x = c?.fade ?? (b === "nappe" ? [.25, .25] : b === "flux" ? [.08, 0] : [0, 0]), S = o.fade === void 0 ? x : lr(o.fade, x);
		r.push({
			id: a,
			preset: c ? s : "",
			max: u,
			mode: b,
			fade: [ar(S[0], 0, .5), ar(S[1], 0, .5)],
			appear: q(o.appear) ? ar(o.appear, 0, 30) : c?.appear ?? (b === "nappe" ? 2 : 0),
			rate: y,
			burst: q(o.burst) ? ar(Math.round(o.burst), 0, u) : Math.min(l.burst, u),
			from: typeof o.from == "string" ? o.from.split("@")[0] : typeof o.at == "string" ? o.at.split("@")[0] : "",
			at: Array.isArray(o.at) ? ur(o.at, [
				0,
				0,
				0
			], t) : [
				0,
				0,
				0
			],
			offset: o.offset === void 0 ? l.offset : ur(o.offset, [
				0,
				0,
				0
			], t),
			shape: g,
			extent: o.extent === void 0 ? l.extent : ur(o.extent, l.extent, t),
			dir: [
				d[0] / f,
				d[1] / f,
				d[2] / f
			],
			spread: q(o.spread) ? ar(o.spread, 0, 180) : l.spread,
			speed: o.speed === void 0 ? l.speed : lr(o.speed, l.speed, t),
			life: o.life === void 0 ? l.life : lr(o.life, l.life),
			gravity: q(o.gravity) ? o.gravity * t : l.gravity,
			rise: q(o.rise) ? o.rise * t : l.rise,
			drag: q(o.drag) ? ar(o.drag, 0, 50) : l.drag,
			turbulence: q(o.turbulence) ? ar(o.turbulence, 0, 10) : l.turbulence,
			wind: q(o.wind) ? ar(o.wind, 0, 2) : l.wind,
			size: o.size === void 0 ? l.size : lr(o.size, l.size, t),
			color: p.length ? p : l.color,
			opacity: o.opacity === void 0 ? l.opacity : lr(o.opacity, l.opacity),
			blend: o.blend === "add" || o.blend === "normal" ? o.blend : l.blend,
			sprite: _,
			stretch: q(o.stretch) ? ar(o.stretch, 0, 1) : l.stretch,
			spin: q(o.spin) ? ar(o.spin, -20, 20) : l.spin,
			floor: typeof o.floor == "boolean" ? o.floor : o.collide === "sol" || l.floor,
			light: h,
			then: typeof o.then == "string" ? o.then : "",
			seed: typeof o.seed == "string" || q(o.seed) ? String(o.seed) : a
		});
	}
	return r;
}
function fr(e, t) {
	return Array.isArray(e) ? ur(e, [
		0,
		0,
		0
	], t) : [
		0,
		0,
		0
	];
}
// src/shared/monde/infini.ts
var J = (e) => typeof e == "number" && Number.isFinite(e), pr = (e) => !!e && typeof e == "object" && !Array.isArray(e), mr = (e, t, n) => Math.min(n, Math.max(t, e)), hr = /^#[0-9a-fA-F]{6}$/, gr = {
	layers: 12,
	perTile: 600,
	radius: 6
};
function _r(e, t, n, r, i = (e) => e) {
	if (e == null) return null;
	if (!pr(e)) return r.push({
		path: "infini",
		message: "objet attendu ({tile, radius, follow, layers…})"
	}), null;
	let a = (e, n, i) => {
		if (e === void 0) return i;
		if (J(e)) return String(e * t);
		if (typeof e == "string") try {
			return He(e, {
				vars: {
					x: 0,
					z: 0,
					h: 0,
					biome: ""
				},
				rng: new Ge(1)
			}), e;
		} catch (e) {
			r.push({
				path: n,
				message: `expression invalide : ${e instanceof Error ? e.message : String(e)}`
			});
		}
		return i;
	}, o = pr(e.ground) ? e.ground : {}, s = pr(e.biomes) ? e.biomes : {}, c = (Array.isArray(s.list) ? s.list : []).filter(pr).slice(0, 8).map((e) => ({
		to: J(e.to) ? e.to : 1,
		name: typeof e.name == "string" ? e.name.slice(0, 32) : "",
		color: typeof e.color == "string" && hr.test(e.color) ? e.color : ""
	})).sort((e, t) => e.to - t.to), l = [];
	for (let [o, s] of (Array.isArray(e.layers) ? e.layers : []).entries()) {
		let e = `infini.layers.${o}`;
		if (l.length >= gr.layers) {
			r.push({
				path: "infini.layers",
				message: `${gr.layers} calques au plus`
			});
			break;
		}
		if (!pr(s)) continue;
		let c = (Array.isArray(s.models) ? s.models : [s.model]).filter((e) => typeof e == "string").slice(0, 8).map(i), u = c.filter((e) => n(e));
		for (let t of c) n(t) || r.push({
			path: `${e}.model`,
			message: `modèle inconnu « ${t} »`
		});
		if (!u.length) continue;
		let d = typeof s.density == "string" ? a(s.density, `${e}.density`, "0") : J(s.density) ? mr(s.density, 0, 1) : .5;
		l.push({
			models: u,
			cell: J(s.cell) ? mr(s.cell * t, .2, 200) : 4,
			density: d,
			jitter: J(s.jitter) ? mr(s.jitter, 0, 1) : .8,
			scale: Array.isArray(s.scale) && J(s.scale[0]) ? [s.scale[0], J(s.scale[1]) ? s.scale[1] : s.scale[0]] : J(s.scale) ? [s.scale, s.scale] : [.85, 1.15],
			turn: J(s.turn) ? mr(s.turn, 0, 360) : 360,
			biomes: Array.isArray(s.biomes) ? s.biomes.filter((e) => typeof e == "string") : typeof s.biome == "string" ? [s.biome] : []
		});
	}
	return {
		seed: typeof e.seed == "string" || J(e.seed) ? String(e.seed) : "monde",
		tile: J(e.tile) ? mr(e.tile * t, 4, 512) : 32,
		radius: J(e.radius) ? mr(Math.round(e.radius), 1, gr.radius) : 2,
		follow: typeof e.follow == "string" ? e.follow : "",
		center: Array.isArray(e.center) && J(e.center[0]) ? [e.center[0] * t, J(e.center[1]) ? e.center[1] * t : 0] : [0, 0],
		axes: e.axes === "x" ? "x" : "xz",
		relief: a(pr(o) ? o.relief : void 0, "infini.ground.relief", ""),
		ground: typeof o.color == "string" && hr.test(o.color) ? o.color : "#6b8f4e",
		biomeField: a(s.field, "infini.biomes.field", "noise(x / 200, z / 200)"),
		biomes: c,
		layers: l,
		perTile: J(e.perTile) ? mr(Math.round(e.perTile), 1, gr.perTile) : 300
	};
}
new Ge(1);
// src/shared/monde/format.ts
var vr = [
	"box",
	"sphere",
	"capsule",
	"cylinder",
	"cone",
	"torus",
	"lathe",
	"extrude",
	"tube",
	"plane"
], yr = {
	mat: { rough: .9 },
	satine: { rough: .5 },
	brillant: {
		rough: .22,
		clear: .3
	},
	laque: {
		rough: .12,
		clear: 1
	},
	plastique: { rough: .4 },
	ceramique: {
		rough: .25,
		clear: .6
	},
	metal: {
		metal: 1,
		rough: .35
	},
	brosse: {
		metal: 1,
		rough: .55,
		relief: .2,
		wear: .2
	},
	chrome: {
		metal: 1,
		rough: .04
	},
	miroir: {
		metal: 1,
		rough: 0
	},
	verre: {
		glass: 1,
		rough: .02,
		ior: 1.5
	},
	depoli: {
		glass: 1,
		rough: .45,
		ior: 1.5
	},
	eau: {
		glass: .9,
		rough: .05,
		ior: 1.33
	},
	tissu: {
		rough: .95,
		sheen: .7,
		relief: .3,
		ao: .4
	},
	velours: {
		rough: 1,
		sheen: 1,
		relief: .2,
		ao: .3
	},
	cuir: {
		rough: .55,
		clear: .15,
		relief: .35,
		wear: .35,
		ao: .3
	},
	caoutchouc: { rough: .9 },
	bois: {
		rough: .7,
		relief: .35,
		wear: .3,
		ao: .4
	},
	pierre: {
		rough: .85,
		relief: .6,
		depth: .4,
		wear: .4,
		ao: .6
	},
	pave: {
		rough: .8,
		relief: .7,
		depth: .7,
		wear: .5,
		ao: .7
	},
	brique: {
		rough: .85,
		relief: .6,
		depth: .6,
		wear: .3,
		ao: .7
	},
	ecorce: {
		rough: .95,
		relief: .9,
		depth: .8,
		ao: .6
	},
	rouille: {
		metal: .6,
		rough: .8,
		relief: .4,
		wear: .6,
		ao: .4
	},
	cire: {
		rough: .35,
		clear: .3,
		sheen: .2
	}
}, br = {
	rough: -1,
	metal: 0,
	clear: 0,
	sheen: 0,
	opacity: 1,
	glass: 0,
	ior: 1.5,
	relief: 0,
	depth: 0,
	wear: 0,
	ao: 0
};
function xr(e, t) {
	if (e == null) return null;
	let n = typeof e == "string" ? { fini: e } : e && typeof e == "object" && !Array.isArray(e) ? e : null;
	if (!n) return t("nom de fini ou objet {fini, rough, metal, clear, sheen, opacity, glass, ior, relief, profondeur, usure, occlusion} attendu"), null;
	let r = { ...br };
	typeof n.fini == "string" && (Object.prototype.hasOwnProperty.call(yr, n.fini) ? Object.assign(r, yr[n.fini]) : t(`fini inconnu « ${n.fini} » (${Object.keys(yr).join(", ")})`));
	for (let e of [
		"rough",
		"metal",
		"clear",
		"sheen",
		"opacity",
		"glass",
		"relief"
	]) {
		let t = n[e];
		typeof t == "number" && Number.isFinite(t) && (r[e] = Math.min(1, Math.max(0, t)));
	}
	typeof n.ior == "number" && Number.isFinite(n.ior) && (r.ior = Math.min(2.5, Math.max(1, n.ior)));
	for (let [e, t] of [
		["depth", ["profondeur", "depth"]],
		["wear", ["usure", "wear"]],
		["ao", ["occlusion", "ao"]]
	]) for (let i of t) {
		let t = n[i];
		typeof t == "number" && Number.isFinite(t) && (r[e] = Math.min(1, Math.max(0, t)));
	}
	return r;
}
function Sr(e) {
	if (e == null || e === !1) return null;
	let t = e && typeof e == "object" ? e : {}, n = (e, t, n, r) => typeof e == "number" && Number.isFinite(e) ? Math.max(n, Math.min(r, Math.round(e))) : t, r = (e, t, n, r) => typeof e == "number" && Number.isFinite(e) ? Math.max(n, Math.min(r, e)) : t, i = t.filtre === "peinture" || t.filtre === "lisse" ? t.filtre : "";
	return {
		echantillons: n(t.echantillons, i === "peinture" ? 6 : i === "lisse" ? 32 : 200, 1, 4e3),
		rebonds: n(t.rebonds, i === "peinture" ? 2 : i ? 3 : 5, 1, 12),
		attente: n(t.attente, 600, 0, 1e4),
		filtre: i,
		tramage: t.tramage === !0 ? .6 : r(t.tramage, 0, 0, 1),
		niveaux: n(t.niveaux, 6, 2, 64),
		touche: r(t.touche, 5, 1, 12),
		echelle: r(t.echelle, i === "peinture" ? .5 : 1, .25, 1)
	};
}
var Cr = [
	"rx",
	"ry",
	"rz",
	"x",
	"y",
	"z",
	"s"
], Y = {
	models: 64,
	partsPerModel: 160,
	placements: 4e3,
	named: 400,
	parts: 4e4,
	namedParts: 6e3,
	clipsPerModel: 32,
	keys: 32,
	points: 64,
	extrudePoints: 1024,
	linesPoints: 12e3,
	lines: 4e3
}, wr = {
	peau: "#f2c29b",
	maillot: "#2563eb",
	short: "#1e293b",
	chaussure: "#111827",
	cheveux: "#3b2416",
	oeil: "#ffffff",
	pupille: "#111827",
	accent: "#facc15",
	bois: "#8b5a2b",
	feuillage: "#3f9d4a",
	pierre: "#9ca3af",
	metal: "#cbd5e1",
	sol: "#6b8f4e",
	eau: "#38bdf8",
	blanc: "#f8fafc",
	noir: "#0f172a"
};
function Tr(e, t) {
	return e && Object.prototype.hasOwnProperty.call(e, t) ? e[t] : void 0;
}
var X = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t, Z = (e, t, n) => e < t ? t : e > n ? n : e, Q = (e) => Z(Math.abs(e), 1e-4, 1e3);
function Er(e, t) {
	return Array.isArray(e) ? [
		X(e[0], t[0]),
		X(e[1], t[1]),
		X(e[2], t[2])
	] : [...t];
}
function Dr(e) {
	return typeof e == "number" && Number.isFinite(e) ? [
		e,
		e,
		e
	] : Er(e, [
		1,
		1,
		1
	]);
}
function Or(e) {
	return typeof e == "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e.trim());
}
var kr = (e) => Or(e) ? e : void 0;
function Ar(e) {
	let t = typeof e == "string" ? { name: e } : e && typeof e == "object" ? e : {}, n = t.face === "+z" || t.face === "-y" ? t.face : "top", r = t.from === "origine" || t.from === "coin" ? t.from : "centre";
	return {
		surface: typeof t.name == "string" ? t.name.replace(/[^\w.-]/g, "") : "",
		face: n,
		from: r
	};
}
function jr(e, t, n) {
	let r = vr.filter((t) => e[t] !== void 0);
	if (!r.length) return null;
	r.length > 1 && n.push({
		path: t,
		message: `une seule forme par pièce (${r.join(", ")}) : ${r[0]} retenue`
	});
	let i = r[0], a = e[i], o = (e) => Array.isArray(e) ? e : typeof e == "number" ? [e] : [], s = (e) => o(e).filter((e) => typeof e == "number" && Number.isFinite(e)), c = (e, r, a = Y.points) => {
		let o = (Array.isArray(e) ? e : []).filter((e) => Array.isArray(e) && e.length >= r && e.slice(0, r).every((e) => typeof e == "number" && Number.isFinite(e)));
		return o.length > a && n.push({
			path: t,
			message: `${i} : ${o.length} points, ${a} au plus (les suivants sont ignorés)`
		}), o.slice(0, a).map((e) => e.slice(0, r));
	};
	switch (i) {
		case "box": {
			let e = s(a);
			return {
				kind: i,
				a: [
					Q(X(e[0], 1)),
					Q(X(e[1], e[0] ?? 1)),
					Q(X(e[2], e[0] ?? 1)),
					e[3] === void 0 ? -1 : Math.max(0, X(e[3], 0))
				],
				pts: []
			};
		}
		case "sphere": {
			let e = s(a), t = Q(X(e[0], .5));
			return {
				kind: i,
				a: [
					t,
					Q(X(e[1], t)),
					Q(X(e[2], e[0] ?? t))
				],
				pts: []
			};
		}
		case "capsule": {
			let e = s(a);
			return {
				kind: i,
				a: [Q(X(e[0], .2)), Math.max(0, X(e[1], .5))],
				pts: []
			};
		}
		case "cylinder": {
			let e = s(a), t = Q(X(e[0], .3));
			return {
				kind: i,
				a: [
					t,
					Q(X(e[1], 1)),
					Q(X(e[2], t))
				],
				pts: []
			};
		}
		case "cone": {
			let e = s(a);
			return {
				kind: "cylinder",
				a: [
					Q(X(e[0], .3)),
					Q(X(e[1], 1)),
					0
				],
				pts: []
			};
		}
		case "torus": {
			let e = s(a);
			return {
				kind: i,
				a: [
					Q(X(e[0], .5)),
					Q(X(e[1], .1)),
					Z(X(e[2], 360), 1, 360)
				],
				pts: []
			};
		}
		case "plane": {
			let e = s(a);
			return {
				kind: i,
				a: [Q(X(e[0], 1)), Q(X(e[1], e[0] ?? 1))],
				pts: []
			};
		}
		case "lathe": {
			let e = c(a, 2);
			return e.length < 2 ? (n.push({
				path: t,
				message: "lathe : au moins 2 points [rayon, y]"
			}), null) : {
				kind: i,
				a: [],
				pts: e.map(([e, t]) => [Math.abs(e), t])
			};
		}
		case "extrude": {
			let e = a && typeof a == "object" && !Array.isArray(a) ? a : { pts: a }, r = c(e.pts, 2, Y.extrudePoints);
			if (r.length < 3) return n.push({
				path: t,
				message: "extrude : au moins 3 points [x, y] dans pts"
			}), null;
			let o = e.face === "avant" ? 1 : e.face === "arriere" ? -1 : 0;
			return {
				kind: i,
				a: o ? [Q(X(e.depth, .1)), o] : [Q(X(e.depth, .1))],
				pts: r
			};
		}
		case "tube": {
			let e = a && typeof a == "object" && !Array.isArray(a) ? a : { pts: a };
			if (Array.isArray(e.lines)) {
				let r = [], a = 0, o = !1;
				for (let t of e.lines) {
					if (r.length >= Y.lines) {
						o = !0;
						break;
					}
					let e = (Array.isArray(t) ? t : []).filter((e) => Array.isArray(e) && e.length >= 3 && e.slice(0, 3).every((e) => typeof e == "number" && Number.isFinite(e)));
					if (!(e.length < 2)) {
						if (a + e.length > Y.linesPoints) {
							o = !0;
							break;
						}
						a += e.length, r.push(e.map((e) => e.slice(0, 3)));
					}
				}
				if (o && n.push({
					path: t,
					message: `tube : faisceau limité à ${Y.lines} traits et ${Y.linesPoints} points (les suivants sont ignorés)`
				}), !r.length) return n.push({
					path: t,
					message: "tube : lines attend des traits d'au moins 2 points [x, y, z]"
				}), null;
				let s = Q(X(e.r, .05));
				return {
					kind: i,
					a: [s, Q(X(e.r2, s))],
					pts: [],
					lines: r
				};
			}
			let r = c(e.pts, 3);
			if (r.length < 2) return n.push({
				path: t,
				message: "tube : au moins 2 points [x, y, z] dans pts"
			}), null;
			let o = Q(X(e.r, .05));
			return {
				kind: i,
				a: [o, Q(X(e.r2, o))],
				pts: r
			};
		}
	}
	return null;
}
function Mr(e, t, n, i, a) {
	let o = `models.${e}`, s = null, l = null;
	if (t.gen !== void 0) {
		if (!ye(t.gen)) a.push({
			path: `${o}.gen`,
			message: `générateur inconnu « ${String(t.gen)} » (${ge.join(", ")})`
		});
		else {
			let n = t.params && typeof t.params == "object" && !Array.isArray(t.params) ? { ...t.params } : {}, r = De(t.gen, n);
			s = r, l = {
				id: t.gen,
				params: n,
				seed: `${t.seed ?? e}`,
				rig: r.rig
			};
			let i = t.finish;
			if (i && typeof i == "object" && !Array.isArray(i)) {
				let e = {};
				for (let [t, n] of Object.entries(i)) {
					let r = xr(n, (e) => a.push({
						path: `${o}.finish.${t}`,
						message: e
					}));
					r && (e[t] = r);
				}
				Object.keys(e).length && (l.finishes = e);
			} else if (typeof i == "string") {
				let e = xr(i, (e) => a.push({
					path: `${o}.finish`,
					message: e
				}));
				e && (l.finishes = Object.fromEntries([
					"cloth1",
					"cloth2",
					"cloth3",
					"leather",
					"metal",
					"wood",
					"accent"
				].map((t) => [t, e])));
			}
			t.preset !== void 0 && a.push({
				path: `${o}.preset`,
				message: "ignoré : le modèle a déjà un générateur (gen)"
			});
		}
	}
	if (!l && typeof t.preset == "string") {
		let n = Tr(de, t.preset);
		n ? s = n.build(new c(`${t.seed ?? e}`), t.params ?? {}) : a.push({
			path: `${o}.preset`,
			message: `préréglage inconnu « ${t.preset} » (${Object.keys(de).join(", ")})`
		});
	}
	let u = [...s?.parts ?? []], f = /* @__PURE__ */ new Set();
	l && Array.isArray(t.parts) && t.parts.forEach((e, t) => {
		if (!e || typeof e != "object") return;
		let n = e;
		!(vr.some((e) => n[e] !== void 0) || n.souple !== void 0 || n.cheveux !== void 0) || typeof n.name != "string" || !n.name || u.some((e) => e.name === n.name) ? a.push({
			path: `${o}.parts.${t}`,
			message: "accessoire d'un modèle gen : nom libre (pas celui d'un os) et une forme, `souple` ou `cheveux` ; `parent` = un os (tete, torse, main…)"
		}) : (f.add(n.name.replace(/[^\w-]/g, "")), u.push(n));
	});
	for (let e of !l && Array.isArray(t.parts) ? t.parts : []) {
		if (!e || typeof e != "object") continue;
		let t = typeof e.name == "string" ? u.findIndex((t) => t.name === e.name) : -1;
		if (t >= 0) {
			let n = { ...u[t] };
			if (vr.some((t) => e[t] !== void 0)) for (let e of vr) delete n[e];
			u[t] = {
				...n,
				...e
			};
		} else u.push(e);
	}
	let p = [], h = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map(), v = [], y = (e, t, n) => {
		p.length >= Y.partsPerModel ? a.push({
			path: n,
			message: `plus de ${Y.partsPerModel} pièces : ignorée`
		}) : h.has(e.name) ? a.push({
			path: n,
			message: `nom de pièce en double « ${e.name} »`
		}) : (h.set(e.name, p.length), p.push(e), v.push({
			part: e,
			parentName: t
		}));
	};
	u.forEach((e, t) => {
		let n = `${o}.parts.${t}`, i = typeof e.name == "string" && e.name ? e.name.replace(/[^\w-]/g, "") : `piece${t}`, s = typeof e.role == "string" ? e.role : "", c = Or(e.color) ? e.color : "", l = (t, r, i, o) => ({
			name: t,
			parent: -1,
			at: r,
			rot: i,
			off: o,
			scale: Dr(e.scale),
			role: s,
			color: c,
			shape: jr(e, n, a),
			hidden: e.hidden === !0,
			glow: Z(X(e.glow, 0), 0, 1),
			tex: he(e.tex, (e) => a.push({
				path: `${n}.tex`,
				message: e
			})),
			finish: xr(e.finish, (e) => a.push({
				path: `${n}.finish`,
				message: e
			})),
			soft: m(e.souple ?? e.soft, (e) => a.push({
				path: `${n}.souple`,
				message: e
			})),
			hair: d(e.cheveux ?? e.hair, (e) => a.push({
				path: `${n}.cheveux`,
				message: e
			})),
			image: typeof e.image == "string" ? e.image.slice(0, 64) : "",
			...Ar(e.surface)
		}), u = Er(e.at, [
			0,
			0,
			0
		]), f = Er(e.rot, [
			0,
			0,
			0
		]).map((e) => e * r), p = Er(e.off, [
			0,
			0,
			0
		]), v = typeof e.parent == "string" ? e.parent : "";
		if (e.mirror === "x" || v && g.has(v) && !h.has(v)) y(l(`${i}L`, u, f, p), v, n), y(l(`${i}R`, [
			-u[0],
			u[1],
			u[2]
		], [
			f[0],
			-f[1],
			-f[2]
		], [
			-p[0],
			p[1],
			p[2]
		]), v, n), g.set(i, [`${i}L`, `${i}R`]);
		else if (e.repeat && typeof e.repeat == "object") {
			let t = Z(Math.round(X(e.repeat.n, 2)), 1, 64), a = Er(e.repeat.at, [
				0,
				0,
				0
			]), o = Er(e.repeat.rot, [
				0,
				0,
				0
			]).map((e) => e * r), s = [];
			for (let e = 0; e < t; e++) {
				let t = `${i}${e}`;
				s.push(t), y(l(t, [
					u[0] + a[0] * e,
					u[1] + a[1] * e,
					u[2] + a[2] * e
				], [
					f[0] + o[0] * e,
					f[1] + o[1] * e,
					f[2] + o[2] * e
				], p), v, n);
			}
			_.set(i, s);
		} else y(l(i, u, f, p), v, n);
	});
	for (let { part: e, parentName: t } of v) {
		if (!t) continue;
		let n = h.get(t);
		if (n === void 0 && g.has(t)) {
			let r = +!!e.name.endsWith("R");
			n = h.get(g.get(t)[r]);
		}
		n === void 0 || n === h.get(e.name) ? a.push({
			path: `${o}.parts.${e.name}`,
			message: `parent inconnu « ${t} »`
		}) : e.parent = n;
	}
	let b = [], x = new Uint8Array(p.length), S = (e) => {
		x[e] !== 2 && (x[e] === 1 ? (p[e].parent = -1, a.push({
			path: `${o}.parts.${p[e].name}`,
			message: "cycle de parents : pièce détachée"
		})) : (x[e] = 1, p[e].parent >= 0 && S(p[e].parent), x[e] = 2, b.push(e)));
	};
	p.forEach((e, t) => S(t));
	let C = /* @__PURE__ */ new Map();
	b.forEach((e, t) => C.set(e, t));
	let w = b.map((e) => {
		let t = p[e];
		return {
			...t,
			parent: t.parent >= 0 ? C.get(t.parent) : -1
		};
	}), T = new Map(w.map((e, t) => [e.name, t])), E = /* @__PURE__ */ new Map(), D = t.clips && typeof t.clips == "object" ? t.clips : {}, O = {
		...s?.clips ?? {},
		...D
	}, k = 0;
	for (let [e, t] of Object.entries(O)) {
		if (!t || typeof t != "object") continue;
		if (++k > Y.clipsPerModel) {
			a.push({
				path: `${o}.clips`,
				message: `plus de ${Y.clipsPerModel} clips`
			});
			break;
		}
		let n = [];
		for (let [i, s] of Object.entries(t.tracks ?? {})) {
			if (!s || typeof s != "object") continue;
			let t = [], c = X(s.phase, 0);
			if (T.has(i)) t.push({
				i: T.get(i),
				phase: c
			});
			else if (g.has(i)) {
				let [e, n] = g.get(i);
				t.push({
					i: T.get(e),
					phase: c
				}, {
					i: T.get(n),
					phase: c + (s.sync ? 0 : .5)
				});
			} else if (_.has(i)) {
				let e = _.get(i);
				e.forEach((n, r) => t.push({
					i: T.get(n),
					phase: c + (s.sync ? 0 : r / e.length)
				}));
			} else {
				Object.prototype.hasOwnProperty.call(D, e) && a.push({
					path: `${o}.clips.${e}.tracks.${i}`,
					message: "pièce inconnue"
				});
				continue;
			}
			Cr.forEach((e, a) => {
				let o = s[e];
				if (!Array.isArray(o)) return;
				let c = o.filter((e) => typeof e == "number" && Number.isFinite(e)).slice(0, Y.keys);
				if (!c.length) return;
				let l = a < 3 ? c.map((e) => e * r) : c;
				for (let r of t) {
					let t = w[r.i].name.endsWith("R") && g.has(i) && (e === "ry" || e === "rz" || e === "x");
					n.push({
						part: r.i,
						ch: a,
						keys: t ? l.map((e) => -e) : l,
						phase: r.phase
					});
				}
			});
		}
		E.set(e, {
			name: e,
			ms: Z(X(t.ms, 800), 30, 6e4),
			loop: t.loop !== !1,
			then: typeof t.then == "string" ? t.then : "",
			smooth: t.ease !== "linear",
			tracks: n,
			...ii(t, `${o}.clips.${e}`, a)
		});
	}
	let A = {};
	if (l) for (let [e, t] of Object.entries(Oe)) A[e] = A[t] = Tr(i, e) ?? "";
	for (let e of w) e.role && !Object.prototype.hasOwnProperty.call(A, e.role) && (A[e.role] = Tr(i, e.role) ?? kr(Tr(s?.roles, e.role)) ?? Tr(n, e.role) ?? "#94a3b8");
	let j = typeof t.clip == "string" ? t.clip : s?.clip ?? (E.has("idle") ? "idle" : "");
	if (f.size) for (let e of w) (f.has(e.name) || f.has(e.name.replace(/(L|R|\d+)$/, ""))) && (e.accessory = !0);
	return {
		name: e,
		sig: "",
		parts: w,
		clips: E,
		clip: j,
		roles: A,
		gen: l,
		issues: []
	};
}
function Nr(e, t, n) {
	let r = new Map(e.filter((e) => e.name).map((e) => [e.name, e])), i = r.size, a = 0;
	for (let e of r.values()) a += t.get(e.model)?.parts.length ?? 0;
	let o = (e) => e.model.startsWith("espace:") || Object.prototype.hasOwnProperty.call(n, e.model.split("~")[0]) && n[e.model.split("~")[0]].famille === "ouverture", s = {};
	for (let n = 0, c = !0; c && n < 4; n++) {
		c = !1;
		for (let n of e) {
			if (n.name || !n.on) continue;
			let e = r.get(n.on.support);
			if (!e || o(e)) continue;
			let l = t.get(n.model)?.parts.length ?? 0;
			if (i + 1 > Y.named || a + l > Y.namedParts) return;
			let u = n.model.split("~")[0].replace(/[^\w-]/g, ""), d = "";
			do
				d = `${n.on.support}-${u}${s[`${n.on.support}-${u}`] = (s[`${n.on.support}-${u}`] ?? 0) + 1}`;
			while (r.has(d));
			n.name = d, r.set(d, n), i++, a += l, c = !0;
		}
	}
}
function Pr(e, t, n, i, a) {
	let o = [], s = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map(), u = 0, d = (Array.isArray(e) ? e : []).slice(0, 2e3);
	Array.isArray(e) && e.length > 2e3 && i.push({
		path: "place",
		message: "plus de 2000 entrées : la suite est ignorée"
	});
	let f = Y.parts, p = 0, m = (e) => e && typeof e == "object" ? e : {}, h = (e) => typeof e.against == "string" && e.against ? e.against : typeof e.on == "string" && e.on !== "sol" ? e.on : "", g = (e) => h(e).split("@")[0], _ = d.some((e) => m(e).spacing !== void 0 || Array.isArray(m(e).avoid)), v = [], y = /* @__PURE__ */ new Map(), b = (e) => Nt(t.get(e)) ?? Pt, x = (e, t) => Math.max(Math.abs(e.min[0]), Math.abs(e.max[0])) * Math.abs(t[0]) > Math.max(Math.abs(e.min[2]), Math.abs(e.max[2])) * Math.abs(t[2]) ? Math.max(Math.abs(e.min[0]), Math.abs(e.max[0])) * Math.abs(t[0]) : Math.max(Math.abs(e.min[2]), Math.abs(e.max[2])) * Math.abs(t[2]), S = (e, d) => {
		let S = m(e), C = `place.${d}`, w = typeof S.model == "string" ? S.model : "";
		if (!t.has(w)) {
			i.push({
				path: C,
				message: `modèle inconnu « ${w.split("~")[0]} »`
			});
			return;
		}
		let T = {};
		if (S.roles && typeof S.roles == "object") for (let [e, t] of Object.entries(S.roles)) Or(t) && (T[e] = t);
		let E = {
			model: w,
			name: "",
			at: Er(S.at, [
				0,
				0,
				0
			]),
			rot: Er(S.rot, [
				0,
				0,
				0
			]).map((e) => e * r),
			scale: Dr(S.scale),
			roles: T,
			clip: typeof S.clip == "string" ? S.clip : "",
			hidden: S.hidden === !0,
			...S.shadow === !1 ? { noShadow: !0 } : {},
			...Array.isArray(S.tags) ? { tags: S.tags.filter((e) => typeof e == "string" && e.length > 0 && e.length <= 40).slice(0, 8) } : {},
			...S.sensor === !0 ? { sensor: !0 } : {}
		}, D = ee(S.corps ?? S.body, `${C}.corps`, i);
		D && (typeof S.name == "string" && S.name ? E.body = D : i.push({
			path: `${C}.corps`,
			message: "un corps physique demande un placement nommé (name)"
		}));
		let O = S.on === "sol", k = g(S), A = null;
		if (k) {
			let e = h(S).split("@")[1] || "top", n = l.get(k), r = n ? t.get(n.model) : null, a = r ? Ft(r, e) : null;
			!n || !r ? i.push({
				path: `${C}.on`,
				message: `appui inconnu « ${k} » (une instance nommée)`
			}) : a ? A = {
				pl: n,
				s: a,
				key: `${k}@${e}`,
				surface: e
			} : i.push({
				path: `${C}.on`,
				message: r.gen ? `« ${k} » vient d'un générateur : pas de surface d'appui mesurable` : `surface inconnue « ${e} » sur « ${k} » (${Rt(r).join(", ")})`
			});
		}
		let j = !!A || O || _ || typeof S.stack == "number", M = Array.isArray(S.copies) ? S.copies : null, N = 0, te = (e) => t.get(e).parts.filter((e) => e.shape).length || 1, P = te(w), F = () => o.length >= Y.placements || f < P, I = (e) => {
			if (F()) return;
			let n = M?.[N++], r = w, a = {};
			if (n && typeof n.model == "string" && t.has(n.model)) {
				if (r = n.model, n.roles && typeof n.roles == "object") for (let [e, t] of Object.entries(n.roles)) Or(t) && (a[e] = t);
				if (P = te(r), f < P) return;
			}
			let s = j ? b(r) : Pt, c = e(s);
			if (!c) return;
			let u = {
				...c,
				model: r,
				roles: {
					...a,
					...c.roles
				},
				src: d
			};
			if (u.name) {
				if (p + P > Y.namedParts) {
					i.push({
						path: C,
						message: `plus de ${Y.namedParts} pièces animées : instance ignorée`
					});
					return;
				}
				p += P, l.set(u.name, u);
			}
			f -= P, o.push(u), _ && !u.on && v.push({
				x: u.at[0] + (s.min[0] + s.max[0]) / 2 * u.scale[0],
				z: u.at[2] + (s.min[2] + s.max[2]) / 2 * u.scale[2],
				r: x(s, u.scale),
				hx: (s.max[0] - s.min[0]) / 2 * Math.abs(u.scale[0]),
				hz: (s.max[2] - s.min[2]) / 2 * Math.abs(u.scale[2]),
				yaw: u.rot[1],
				name: u.name,
				base: r.split("~")[0]
			});
		}, L = new c(`${S.seed ?? d}/${w}`), ne = Math.max(0, X(S.jitter, 0)), R = Q(X(S.turn, 0)) * r, re = Array.isArray(S.size) ? [X(S.size[0], 1), X(S.size[1], X(S.size[0], 1))] : null, ie = Math.max(0, X(S.spacing, 0)), ae = Array.isArray(S.avoid) ? S.avoid.filter((e) => typeof e == "string").slice(0, 16) : [], oe = (e) => ae.includes(e.name) || ae.includes(e.base) || ae.includes(Tr(n, e.base)?.famille ?? "\0") || (Tr(n, e.base)?.tags ?? []).some((e) => ae.includes(e)), se = (e, t) => {
			let n = re ? L.range(re[0], re[1]) : 1;
			return {
				...e,
				at: [
					e.at[0] + L.range(-1, 1) * ne * t,
					e.at[1],
					e.at[2] + L.range(-1, 1) * ne * t
				],
				rot: [
					e.rot[0],
					e.rot[1] + L.range(-1, 1) * R,
					e.rot[2]
				],
				scale: [
					e.scale[0] * n,
					e.scale[1] * n,
					e.scale[2] * n
				]
			};
		}, ce = (e, t, n = 0) => O || n ? {
			...e,
			at: [
				e.at[0],
				e.at[1] - (O ? t.min[1] * e.scale[1] : 0) + n * (t.max[1] - t.min[1]) * e.scale[1],
				e.at[2]
			]
		} : e, le = (e, t, n, r, i, o, s) => {
			let c = A, l = c.pl.scale[0] || 1, u = It(c.s, t, e.scale, l, [n, r], i, e.rot[1]);
			s && !i && (!u.fits || u.clamped) && a.push({
				a: o,
				b: c.key,
				type: "hors-appui"
			});
			let d = y.get(c.key) ?? [];
			if (!i) {
				if (d.find((e) => Math.hypot(e.x - u.u, e.z - u.v) < e.r + u.r + ie - 1e-6) && !s) return null;
				d.push({
					x: u.u,
					z: u.v,
					r: u.r,
					hx: u.r,
					hz: u.r,
					yaw: 0,
					name: o,
					base: ""
				}), y.set(c.key, d);
			}
			let f = c.pl.rot[1], [p, m] = zt(u.local[0] * l, u.local[2] * l, f);
			return {
				...e,
				at: [
					c.pl.at[0] + p,
					c.pl.at[1] + u.local[1] * l,
					c.pl.at[2] + m
				],
				rot: [
					e.rot[0],
					e.rot[1] + f,
					e.rot[2]
				],
				on: {
					support: k,
					surface: c.surface,
					local: u.local,
					yaw: e.rot[1]
				},
				noShadow: !0
			};
		}, ue = (e, t, n) => e.face === "+z" ? [t + (e.from === "coin" ? (e.x1 - e.x0) / 2 : e.from === "origine" ? (e.x0 + e.x1) / 2 : 0), n + (e.from === "coin" ? (e.y - e.y0) / 2 : e.from === "origine" ? (e.y0 + e.y) / 2 : 0)] : [t + (e.from === "coin" ? (e.x1 - e.x0) / 2 : e.from === "origine" ? (e.x0 + e.x1) / 2 : 0), n + (e.from === "coin" ? (e.z1 - e.z0) / 2 : e.from === "origine" ? (e.z0 + e.z1) / 2 : 0)], de = 0;
		if (Array.isArray(S.grid)) {
			let e = S.grid.map((e) => Z(Math.round(X(e, 1)), 1, 200)), [t, n, r] = e.length >= 3 ? e : [
				e[0] ?? 1,
				1,
				e[1] ?? 1
			];
			if (t * n * r > Y.placements && i.push({
				path: C,
				message: `grille de ${t * n * r} copies : limitée à ${Y.placements}`
			}), A) {
				let e = A.s.x1 - A.s.x0, n = A.s.face === "+z" ? A.s.y - A.s.y0 : A.s.z1 - A.s.z0, i = Array.isArray(S.step) ? [X(S.step[0], e / t), X(S.step[S.step.length > 2 ? 2 : 1], n / r)] : [e / t, n / r];
				for (let e = 0; e < t && !F(); e++) for (let n = 0; n < r && !F(); n++) I((a) => le(se({
					...E,
					at: [
						0,
						0,
						0
					]
				}, 0), a, ...ue(A.s, (e - (t - 1) / 2) * i[0], (n - (r - 1) / 2) * i[1]), 0, C, !1));
			} else {
				let e = Er(S.step, [
					1,
					1,
					1
				]);
				for (let i = 0; i < t && !F(); i++) for (let t = 0; t < n && !F(); t++) for (let n = 0; n < r && !F(); n++) I((r) => ce(se({
					...E,
					at: [
						E.at[0] + i * e[0],
						E.at[1] + t * e[1],
						E.at[2] + n * e[2]
					]
				}, Math.min(Math.abs(e[0]) || 1, Math.abs(e[2]) || 1)), r));
			}
		} else if (typeof S.scatter == "number") {
			let e = Z(Math.round(S.scatter), 0, Y.placements);
			if (A) {
				let t = (A.s.x1 - A.s.x0) / 2, n = (A.s.face === "+z" ? A.s.y - A.s.y0 : A.s.z1 - A.s.z0) / 2;
				for (let r = 0; r < e && !F(); r++) I((e) => {
					let r = se({
						...E,
						at: [
							0,
							0,
							0
						]
					}, 0);
					!R && A.s.face !== "+z" && (r.rot = [
						r.rot[0],
						L.range(0, Math.PI * 2),
						r.rot[2]
					]);
					for (let i = 0; i < 30; i++) {
						let i = le(r, e, ...ue(A.s, L.range(-t, t), L.range(-n, n)), 0, C, !1);
						if (i) return i;
					}
					return de++, null;
				});
			} else {
				let t = Array.isArray(S.within) ? S.within.filter((e) => Array.isArray(e) && e.length >= 2 && e.every((e) => typeof e == "number" && Number.isFinite(e))).slice(0, 256) : [], n = t.length >= 3 ? t : null, r = Array.isArray(S.area) ? S.area.map((e) => X(e, 0)) : n ? [
					Math.min(...n.map((e) => e[0])),
					Math.min(...n.map((e) => e[1])),
					Math.max(...n.map((e) => e[0])),
					Math.max(...n.map((e) => e[1]))
				] : [
					-5,
					-5,
					5,
					5
				], i = [];
				for (let t = 0; t < e && !F(); t++) I((e) => {
					for (let t = 0; t < (ie || ae.length || n ? 30 : 1); t++) {
						let t = se({
							...E,
							at: [
								L.range(r[0], r[2]),
								E.at[1],
								L.range(r[1], r[3])
							]
						}, 0);
						if (R || (t.rot = [
							t.rot[0],
							L.range(0, Math.PI * 2),
							t.rot[2]
						]), !n || Lt(t.at[0], t.at[2], n)) {
							if (ie || ae.length) {
								let n = x(e, t.scale), r = (e, r) => Math.hypot(e.x - t.at[0], e.z - t.at[2]) < e.r + n + r, a = (e) => {
									let [r, i] = zt(t.at[0] - e.x, t.at[2] - e.z, -e.yaw);
									return Math.hypot(Math.max(0, Math.abs(r) - e.hx), Math.max(0, Math.abs(i) - e.hz)) < n + ie;
								};
								if (ie && i.some((e) => r(e, ie)) || ae.length && v.some((e) => oe(e) && a(e))) continue;
								i.push({
									x: t.at[0],
									z: t.at[2],
									r: n,
									hx: n,
									hz: n,
									yaw: 0,
									name: "",
									base: ""
								});
							}
							return ce(t, e);
						}
					}
					return de++, null;
				});
			}
		} else {
			let e = typeof S.name == "string" ? S.name.replace(/[^\w-]/g, "") : "", t = typeof S.stack == "number" ? Z(Math.round(S.stack), 1, 64) : 1;
			if (e && t === 1) {
				if (s.has(e)) {
					i.push({
						path: C,
						message: `nom d'instance en double « ${e} »`
					});
					return;
				}
				if (++u > Y.named) {
					i.push({
						path: C,
						message: `plus de ${Y.named} instances nommées`
					});
					return;
				}
				s.add(e);
			}
			let n = typeof S.against == "string" && S.against ? [X(Array.isArray(S.at) ? S.at[0] : S.at, 0), 0] : Array.isArray(S.at) ? [X(S.at[0], 0), X(S.at[S.at.length > 2 ? 2 : 1], 0)] : [0, 0];
			for (let i = 0; i < t && !F(); i++) I((a) => {
				let o = se({
					...E,
					name: t === 1 ? e : ""
				}, 0);
				if (i) {
					let e = x(a, o.scale);
					o = {
						...o,
						at: [
							o.at[0] + L.range(-1, 1) * e * .04,
							o.at[1],
							o.at[2] + L.range(-1, 1) * e * .04
						],
						rot: [
							o.rot[0],
							o.rot[1] + L.range(-1, 1) * (R || 6 * r),
							o.rot[2]
						]
					};
				}
				return A ? le({
					...o,
					at: [
						0,
						0,
						0
					]
				}, a, n[0] + (o.at[0] - E.at[0]), n[1] + (o.at[2] - E.at[2]), i, e || C, i === 0) : ce(o, a, i);
			});
		}
		de && i.push({
			path: C,
			message: `${de} copie(s) sans place libre (appui plein, spacing ou avoid trop stricts)`
		});
	}, C = [];
	d.forEach((e, t) => g(m(e)) ? C.push(t) : S(e, t));
	for (let e = 0; e < 8 && C.length; e++) {
		let e = [];
		for (let t of C) l.has(g(m(d[t]))) ? S(d[t], t) : e.push(t);
		if (e.length === C.length) break;
		C.length = 0, C.push(...e);
	}
	for (let e of C) S(d[e], e);
	return (f <= 0 || o.length >= Y.placements) && i.push({
		path: "place",
		message: `budget atteint (${Y.placements} copies, ${Y.parts} pièces) : placements suivants ignorés`
	}), o;
}
var Fr = [
	"top",
	"side",
	"front",
	"iso"
], Ir = [
	"doux",
	"toon",
	"brillant"
];
function Lr(e, t) {
	try {
		return Rr(e, t);
	} catch (e) {
		let t = Rr({}, null);
		return t.issues.push({
			path: "",
			message: `monde illisible : ${e instanceof Error ? e.message : String(e)}`
		}), t;
	}
}
function Rr(e, t) {
	let n = [], r = e && typeof e == "object" && !Array.isArray(e) ? e : {}, i = qr(r.unite, n), a = Yt(r, n, i), o = $n(r.emitters, i, n), c = Vr(r.infini), l = /* @__PURE__ */ new Map(), u = o.length || c.length ? Hr(a.src, o, c) : a.src, d = rt(u, n, ri(i, Yr(u.materiaux, n))), f = o.length || c.length ? Ur(ke(d.src, n), o, l) : ke(d.src, n), p = O(f.ambiance, (e) => n.push({
		path: "ambiance",
		message: e
	})), m = {
		...wr,
		...p?.palette ?? {}
	}, h = { ...p?.palette ?? {} };
	if (f.palette && typeof f.palette == "object") for (let [e, t] of Object.entries(f.palette)) Or(t) ? m[e] = h[e] = t : n.push({
		path: `palette.${e}`,
		message: "couleur #rrggbb attendue"
	});
	let g = /* @__PURE__ */ new Map(), _ = Object.entries(f.models && typeof f.models == "object" ? f.models : {}), v = _.filter(([e]) => !e.includes("~") && !e.startsWith("espace:"));
	v.length > Y.models && n.push({
		path: "models",
		message: `plus de ${Y.models} modèles`
	});
	let x = [...v.slice(0, Y.models), ..._.filter(([e]) => e.includes("~") || e.startsWith("espace:"))];
	for (let [e, r] of x) {
		if (!r || typeof r != "object") continue;
		let a = `${s(JSON.stringify(r))}/${s(JSON.stringify(f.palette ?? {}))}`, o = t?.models.get(e);
		if (o && o.sig === a) {
			g.set(e, o), n.push(...o.issues);
			continue;
		}
		let c = n.length, l = Mr(e, r, m, h, n), u = Br(r.collider, i, `models.${e}.collider`, n);
		u && (l.collider = u), l.sig = a, l.issues = n.slice(c), g.set(e, l);
	}
	let S = f.view2d ?? {}, C = Fr.includes(String(S.view)) ? S.view : "top", w = Ir.includes(String(f.look)) ? f.look : p?.look ?? "doux";
	if (p?.finish) {
		let e = xr(p.finish, (e) => n.push({
			path: "ambiance.finish",
			message: e
		}));
		if (e) for (let t of g.values()) for (let n of t.parts) n.finish ||= e;
	}
	let T = Z(X(f.arrondi, p?.arrondi ?? 0), 0, .5);
	for (let e of g.values()) for (let t of e.parts) t.shape?.kind === "box" && t.shape.a[3] < 0 && (t.shape.a[3] = T > 0 ? Math.min(T, Math.min(t.shape.a[0], t.shape.a[1], t.shape.a[2]) / 3) : 0);
	let k = f.etalonnage, A = p || k ? E(k, p?.grade ?? {}) : null, j = f.lumiere, M = f.environnement, N = f.detail === "low" ? 0 : f.detail === "high" ? 2 : 1, ee = [], P = {};
	if (f.textures && typeof f.textures == "object") for (let [e, t] of Object.entries(f.textures)) {
		let r = he(t, (t) => n.push({
			path: `textures.${e}`,
			message: t
		}));
		r && (P[e] = r);
	}
	let F = Pr(f.place, g, d.prefabs, n, ee), I = (Array.isArray(f.place) ? f.place.length : 0) - (Array.isArray(r.place) ? r.place.length : 0);
	for (let e of F) e.src = (e.src ?? 0) - I >= 0 ? (e.src ?? 0) - I : -1;
	Nr(F, g, d.prefabs);
	let L = F.some((e) => e.on) || Array.isArray(r.place) && r.place.some((e) => e && typeof e == "object" && e.stack !== void 0), ne = [], R = r.collisions === "montrer" ? "montrer" : r.collisions === !0 || r.collisions !== !1 && (a.contour || L) ? "oui" : "non";
	if (R !== "non") {
		let e = Wn(F, g, {
			contour: a.contour,
			familleOf: (e) => Tr(d.prefabs, e)?.famille ?? "",
			softOf: (e) => Tr(d.prefabs, e)?.souple === !0
		});
		ee.push(...e.conflicts), r.collisions === "montrer" && (ne = e.marks);
	}
	return {
		palette: m,
		models: g,
		textures: P,
		texture: he(f.texture ?? p?.texture, (e) => n.push({
			path: "texture",
			message: e
		})),
		ciel: Or(f.ciel) ? f.ciel : p?.ciel ?? "",
		brume: Z(X(f.brume, p?.brume ?? 0), 0, 1),
		style: f.style ?? p?.style ?? null,
		traits: Z(X(f.traits, 1), 0, 3),
		place: F,
		look: w,
		environnement: M === "studio" || M === "exterieur" || M === "aucun" ? M : p?.environnement ?? (zr(g) ? "studio" : "aucun"),
		ambiance: p?.name ?? "",
		herbes: y(f.herbes ?? r.herbes, n),
		lumiere: p || j ? D(j, p?.lumiere ?? {}) : null,
		grade: A && JSON.stringify(A) !== JSON.stringify(b) ? A : null,
		photo: Sr(f.photo),
		facettes: f.facettes === !0 || f.facettes === void 0 && p?.facettes === !0,
		physics: te(f.physique ?? f.physics, n),
		detail: N,
		view2d: {
			view: C,
			unit: Z(X(S.unit, 48), 1, 2e3),
			origin: [X(S.origin?.[0], 0), X(S.origin?.[1], 0)]
		},
		shadows: f.shadows !== !1,
		castShadows: f.shadows === "portees" || f.shadows !== !1 && f.shadows !== "pastilles" && r.espace != null,
		outline: Z(X(f.outline, 1), 0, 6),
		prefabs: d.prefabs,
		conflicts: ee,
		marks: ne,
		collide: R,
		contour: a.contour,
		edges: a.edges,
		openings: a.openings,
		images: Gr(r.images, n),
		emitters: o.filter((e) => {
			let t = e.variants.filter((e) => g.has(e.model));
			return e.variants = t.filter((e) => !g.get(e.model).gen), e.variants.length ? !0 : (n.push({
				path: `emitters.${e.id}.model`,
				message: t.length ? `« ${e.model} » vient d'un générateur procgen : pas encore émis (modèle en pièces attendu)` : `modèle inconnu « ${e.model} »`
			}), !1);
		}),
		particles: dr(r.particles, i, n),
		vent: fr(r.vent, i),
		infini: _r(r.infini, i, (e) => g.has(e) && !g.get(e).gen, n, (e) => l.get(e) ?? e),
		unit: i,
		issues: n
	};
}
function zr(e) {
	for (let t of e.values()) for (let e of t.parts) if (e.finish && (e.finish.metal > .2 || e.finish.glass > 0 || e.finish.clear > .2)) return !0;
	return !1;
}
function Br(e, t, n, r) {
	if (e === void 0 || e === "auto") return null;
	if (e === "none") return "none";
	let i = Array.isArray(e) ? e : [e], a = [], o = (e) => typeof e == "number" && Number.isFinite(e);
	for (let e of i.slice(0, 8)) {
		if (!e || typeof e != "object") continue;
		let i = e, s = Array.isArray(i.at) && i.at.length >= 3 && i.at.slice(0, 3).every(o) ? i.at.slice(0, 3).map((e) => e * t) : null, c = null, l = [
			0,
			0,
			0
		], u;
		if (Array.isArray(i.box) && i.box.length >= 3 && i.box.slice(0, 3).every(o)) c = [
			i.box[0] * t / 2,
			i.box[1] * t / 2,
			i.box[2] * t / 2
		], l = [
			0,
			c[1],
			0
		];
		else if (o(i.sphere)) {
			let e = i.sphere * t;
			c = [
				e,
				e,
				e
			], l = [
				0,
				e,
				0
			], u = "sphere";
		} else if (Array.isArray(i.capsule) && o(i.capsule[0]) && o(i.capsule[1])) {
			let e = i.capsule[0] * t, n = i.capsule[1] * t / 2 + e;
			c = [
				e,
				n,
				e
			], l = [
				0,
				n,
				0
			], u = "capsule";
		}
		!c || c.some((e) => e <= 0) ? r.push({
			path: n,
			message: "forme attendue : {box: [l, h, p]}, {sphere: r} ou {capsule: [r, h]} (posée au sol, \"at\" pour la décaler)"
		}) : a.push({
			c: s ?? l,
			ax: [
				[
					1,
					0,
					0
				],
				[
					0,
					1,
					0
				],
				[
					0,
					0,
					1
				]
			],
			h: c,
			...u ? { round: u } : {}
		});
	}
	return a.length ? a : null;
}
function Vr(e) {
	if (!e || typeof e != "object" || !Array.isArray(e.layers)) return [];
	let t = /* @__PURE__ */ new Set();
	for (let n of e.layers.slice(0, 12)) {
		if (!n || typeof n != "object") continue;
		let e = n;
		for (let n of Array.isArray(e.models) ? e.models : [e.model]) typeof n == "string" && n && t.add(n);
	}
	return [...t].slice(0, 32);
}
function Hr(e, t, n = []) {
	let r = Array.isArray(e.place) ? [...e.place] : [];
	for (let e of n) r.push({
		model: e,
		hidden: !0,
		infiniModel: e
	});
	for (let e of t) {
		let t = {
			model: e.model,
			hidden: !0,
			emitter: e.id,
			seed: e.seed
		};
		e.params && (t.params = e.params, $e(e.params) && (t.scatter = Math.min(8, e.max), t.area = [
			0,
			0,
			1,
			1
		])), r.push(t);
	}
	return {
		...e,
		place: r
	};
}
function Ur(e, t, n) {
	if (!Array.isArray(e.place)) return e;
	let r = new Map(t.map((e) => [e.id, e])), i = e.place.filter((e) => {
		if (e && typeof e == "object" && typeof e.infiniModel == "string") return n?.set(e.infiniModel, String(e.model)), !1;
		let t = e && typeof e == "object" && typeof e.emitter == "string" ? r.get(e.emitter) : void 0;
		if (!t) return !0;
		let i = (e) => e && typeof e == "object" ? e : {};
		return t.variants = Array.isArray(e.copies) && e.copies.length ? e.copies.slice(0, 8).map((e) => ({
			model: e.model,
			roles: i(e.roles)
		})) : [{
			model: String(e.model),
			roles: i(e.roles)
		}], !1;
	});
	return {
		...e,
		place: i
	};
}
var Wr = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
function Gr(e, t) {
	let n = {};
	if (!e || typeof e != "object" || Array.isArray(e)) return n;
	let r = 0;
	for (let [i, a] of Object.entries(e)) /^[A-Za-z][\w-]{0,63}$/.test(i) ? typeof a != "string" || a.length > 82e4 || !Wr.test(a) ? t.push({
		path: `images.${i}`,
		message: "image attendue : data:image/png|jpeg|webp;base64,… (600 Ko au plus)"
	}) : ++r > 12 ? t.push({
		path: `images.${i}`,
		message: "plus de 12 images : ignorée"
	}) : n[i] = a : t.push({
		path: `images.${i}`,
		message: "nom d'image : lettres, chiffres, - et _"
	});
	return n;
}
var Kr = {
	m: 1,
	cm: .01,
	mm: .001
};
function qr(e, t) {
	if (e == null) return 1;
	let n = Tr(Kr, String(e));
	return n === void 0 && t.push({
		path: "unite",
		message: `unité inconnue (${Object.keys(Kr).join(", ")}) : mètres`
	}), n ?? 1;
}
var Jr = {
	chene: {
		color: "#b98a56",
		tex: "bois",
		finish: "bois"
	},
	pin: {
		color: "#dcbf8a",
		tex: "bois",
		finish: "bois"
	},
	noyer: {
		color: "#6b4426",
		tex: "bois",
		finish: {
			fini: "bois",
			clear: .25
		}
	},
	hetre: {
		color: "#d8b48a",
		tex: "bois",
		finish: "bois"
	},
	"bois-blanc": {
		color: "#ece6da",
		tex: {
			kind: "bois",
			contrast: .18
		},
		finish: "satine"
	},
	"bois-noir": {
		color: "#2a2623",
		tex: {
			kind: "bois",
			contrast: .3
		},
		finish: "satine"
	},
	acier: {
		color: "#aab2bd",
		tex: "metal",
		finish: "brosse"
	},
	laiton: {
		color: "#b08d57",
		tex: "metal",
		finish: "metal"
	},
	"metal-noir": {
		color: "#23262b",
		tex: "metal",
		finish: {
			fini: "metal",
			rough: .5
		}
	},
	chrome: {
		color: "#e5e7eb",
		finish: "chrome"
	},
	or: {
		color: "#e3b04b",
		finish: {
			fini: "metal",
			rough: .2
		}
	},
	cuivre: {
		color: "#c8744a",
		finish: {
			fini: "metal",
			rough: .3
		}
	},
	aluminium: {
		color: "#cfd4da",
		finish: {
			fini: "metal",
			rough: .45
		}
	},
	verre: {
		color: "#e8f2f4",
		finish: "verre"
	},
	"verre-depoli": {
		color: "#eef3f5",
		finish: "depoli"
	},
	"verre-fume": {
		color: "#5b6670",
		finish: {
			fini: "verre",
			opacity: .85
		}
	},
	plastique: {
		color: "#e5e7eb",
		finish: "plastique"
	},
	"plastique-brillant": {
		color: "#ef4444",
		finish: "brillant"
	},
	laque: {
		color: "#1f2937",
		finish: "laque"
	},
	ceramique: {
		color: "#f5f5f0",
		finish: "ceramique"
	},
	cuir: {
		color: "#7a4a2a",
		tex: {
			kind: "tissu",
			contrast: .15
		},
		finish: "cuir"
	},
	velours: {
		color: "#5b4b8a",
		tex: {
			kind: "tissu",
			contrast: .12
		},
		finish: "velours"
	},
	caoutchouc: {
		color: "#262626",
		finish: "caoutchouc"
	},
	lin: {
		color: "#d9d0c1",
		tex: "tissu",
		finish: "tissu"
	},
	coton: {
		color: "#f1eee8",
		tex: "tissu",
		finish: "tissu"
	},
	laine: {
		color: "#c9c2b6",
		tex: "tricot",
		finish: "tissu"
	},
	marbre: {
		color: "#e9e7e3",
		tex: "marbre",
		finish: "ceramique"
	},
	pierre: {
		color: "#9ca3af",
		tex: "pierre",
		finish: "pierre"
	},
	blanc: { color: "#f8fafc" },
	noir: { color: "#16181d" }
};
function Yr(e, t) {
	let n = { ...Jr };
	if (!e || typeof e != "object" || Array.isArray(e)) return n;
	for (let [r, i] of Object.entries(e).slice(0, 64)) {
		let e = typeof i == "string" ? { color: i } : i && typeof i == "object" ? i : null;
		if (!e) continue;
		let a = {};
		Or(e.color) ? a.color = e.color : e.color !== void 0 && t.push({
			path: `materiaux.${r}.color`,
			message: "couleur #rrggbb attendue"
		}), e.tex !== void 0 && (a.tex = e.tex), typeof e.glow == "number" && Number.isFinite(e.glow) && (a.glow = e.glow), e.finish !== void 0 && (a.finish = e.finish), n[r] = a;
	}
	return n;
}
var Xr = (e, t) => typeof e == "number" ? e * t : e, Zr = (e, t) => Array.isArray(e) ? e.map((e) => Xr(e, t)) : Xr(e, t), Qr = (e, t) => Array.isArray(e) ? e.map((e) => Zr(e, t)) : e;
function $r(e, t) {
	let n = { ...e };
	for (let e of [
		"at",
		"off",
		"box",
		"sphere",
		"capsule",
		"cylinder",
		"cone",
		"plane"
	]) n[e] !== void 0 && (n[e] = Zr(n[e], t));
	Array.isArray(n.torus) ? n.torus = n.torus.map((e, n) => n < 2 ? Xr(e, t) : e) : n.torus !== void 0 && (n.torus = Xr(n.torus, t)), n.lathe !== void 0 && (n.lathe = Qr(n.lathe, t));
	for (let e of ["extrude", "tube"]) {
		let r = n[e];
		if (Array.isArray(r)) n[e] = Qr(r, t);
		else if (r && typeof r == "object") {
			let i = { ...r };
			i.pts = Qr(i.pts, t), Array.isArray(i.lines) && (i.lines = i.lines.map((e) => Qr(e, t)));
			for (let e of [
				"depth",
				"r",
				"r2"
			]) i[e] !== void 0 && (i[e] = Xr(i[e], t));
			n[e] = i;
		}
	}
	if (n.repeat && typeof n.repeat == "object") {
		let e = { ...n.repeat };
		e.at !== void 0 && (e.at = Zr(e.at, t)), n.repeat = e;
	}
	return n;
}
function ei(e, t) {
	let n = e.tracks;
	if (!n || typeof n != "object") return e;
	let r = {};
	for (let [e, i] of Object.entries(n)) {
		if (!i || typeof i != "object") continue;
		let n = { ...i };
		for (let e of [
			"x",
			"y",
			"z"
		]) n[e] !== void 0 && (n[e] = Zr(n[e], t));
		r[e] = n;
	}
	return {
		...e,
		tracks: r
	};
}
function ti(e, t) {
	let n = { ...e };
	for (let e of [
		"at",
		"step",
		"area",
		"spacing"
	]) n[e] !== void 0 && (n[e] = Zr(n[e], t));
	return n.within !== void 0 && (n.within = Qr(n.within, t)), n;
}
function ni(e) {
	if (Array.isArray(e.grid)) {
		let t = e.grid.map((e) => Z(Math.round(X(e, 1)), 1, 200)), [n, r, i] = t.length >= 3 ? t : [
			t[0] ?? 1,
			1,
			t[1] ?? 1
		];
		return Math.min(Y.placements, n * r * i);
	}
	return typeof e.scatter == "number" ? Z(Math.round(e.scatter), 0, Y.placements) : typeof e.stack == "number" ? Z(Math.round(e.stack), 1, 64) : 1;
}
function ri(e, t) {
	return {
		unit: e,
		unitName: Object.keys(Kr).find((t) => Kr[t] === e) ?? "m",
		catalogue: Tn,
		scalePart: $r,
		scaleClip: ei,
		scalePlace: ti,
		isGen: (e) => e.gen !== void 0,
		matieres: t,
		copies: ni,
		presetParts(e, t, n) {
			let r = typeof e.preset == "string" ? Tr(de, e.preset) : void 0;
			if (!r) return null;
			let i = r.build(new c(n), t);
			return {
				parts: i.parts,
				roles: i.roles
			};
		}
	};
}
function ii(e, t, n) {
	let r = "";
	typeof e.action == "string" && e.action && (we.includes(e.action) ? r = e.action : n.push({
		path: `${t}.action`,
		message: `action inconnue (${we.join(", ")})`
	}));
	let i = typeof e.speed == "number" && Number.isFinite(e.speed) ? Z(e.speed, 0, 12) : null;
	return {
		action: r,
		move: i
	};
}
// src/shared/nodes.ts
function ai(e, t) {
	return e === "in" ? t * t : e === "out" ? 1 - (1 - t) * (1 - t) : e === "inOut" ? t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t) : t;
}
function $(e) {
	return typeof e == "number" && Number.isFinite(e);
}
function oi(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : null;
}
// src/shared/monde/walk.ts
var si = .1, ci = 80, li = (e) => e.base.startsWith("espace:zone_") || e.base === "espace:plafond";
function ui(e, t, n) {
	let r = Vn(e.model, [
		t,
		e.at[1],
		n
	], e.rot, e.scale);
	return r.length ? r : [di(e, t, n)];
}
function di(e, t, n) {
	let r = Nt(e.model) ?? Pt, a = i();
	o(a, t, e.at[1], n, e.rot[0], e.rot[1], e.rot[2], e.scale[0], e.scale[1], e.scale[2]);
	let s = [
		0,
		1,
		2
	].map((e) => (r.min[e] + r.max[e]) / 2), c = [
		0,
		1,
		2
	].map((t) => (r.max[t] - r.min[t]) / 2 * Math.abs(e.scale[t])), l = [
		0,
		1,
		2
	].map((e) => {
		let t = [
			a[e * 4],
			a[e * 4 + 1],
			a[e * 4 + 2]
		], n = Math.hypot(t[0], t[1], t[2]) || 1;
		return [
			t[0] / n,
			t[1] / n,
			t[2] / n
		];
	}), u = [
		0,
		1,
		2
	].map((e) => a[12 + e] + a[e] * s[0] + a[4 + e] * s[1] + a[8 + e] * s[2]);
	return {
		c: [
			u[0],
			u[1],
			u[2]
		],
		ax: l,
		h: [
			c[0],
			c[1],
			c[2]
		]
	};
}
function fi(e, t, n, r, i = "glisser") {
	let a = e.find((e) => e.name === t);
	if (!a) return null;
	let o = /* @__PURE__ */ new Set([t]);
	for (let t = 0; t < 4; t++) for (let t of e) o.has(t.support) && o.add(t.name);
	for (let t = a.support, n = 0; t && n < 8; n++) o.add(t), t = e.find((e) => e.name === t)?.support ?? "";
	let s = ui(a, a.at[0], a.at[2]), c = (e) => {
		let t = Nt(e.model);
		return !!t && (t.max[1] - t.min[1]) * Math.abs(e.scale[1]) < .03;
	}, l = e.filter((e) => !(e.name && o.has(e.name)) && e !== a && !li(e) && e.famille !== "ouverture" && !c(e)).map((e) => {
		let t = Vn(e.model, e.at, e.rot, e.scale);
		return {
			b: e,
			boxes: t,
			...Hn(t)
		};
	}).filter((e) => e.boxes.length).filter((e) => !s.some((t) => e.boxes.some((n) => Rn(t, n) > (a.soft || e.b.soft ? Dn : En)))), u = /* @__PURE__ */ new Set(), d = (e, t) => {
		let n = ui(a, e, t), { lo: r, hi: i } = Hn(n), o = !1;
		for (let e of l) {
			if (r[0] > e.hi[0] || e.lo[0] > i[0] || r[1] > e.hi[1] || e.lo[1] > i[1] || r[2] > e.hi[2] || e.lo[2] > i[2]) continue;
			let t = a.soft || e.b.soft ? Dn : En;
			n.some((n) => e.boxes.some((e) => Rn(n, e) > t)) && (u.add(e.b.name || e.b.base), o = !0);
		}
		return o;
	}, f = a.at[0], p = a.at[2], m = Math.hypot(n - f, r - p), h = Math.min(ci, Math.max(1, Math.ceil(m / si))), g = (n - f) / h, _ = (r - p) / h, v = !1;
	for (let e = 0; e < h; e++) {
		if (!d(f + g, p + _)) {
			f += g, p += _;
			continue;
		}
		if (i === "bloquer") {
			v = !0;
			break;
		}
		let e = Math.abs(g) >= Math.abs(_) ? [[g, 0], [0, _]] : [[0, _], [g, 0]], t = !1;
		for (let [n, r] of e) if ((n || r) && !d(f + n, p + r)) {
			f += n, p += r, t = !0;
			break;
		}
		if (!t) {
			v = !0;
			break;
		}
	}
	let y = (e) => Math.round(e * 1e4) / 1e4;
	return {
		x: y(f),
		z: y(p),
		hits: [...u],
		blocked: v || Math.hypot(n - f, r - p) > .001
	};
}
// src/shared/free-place.ts
function pi(e, t, n = {}) {
	let r = n.step ?? .05, i = n.max ?? 1.5, a = n.dirs ?? 16;
	for (let n = 0; n < e.length; n++) for (let o = r; o <= i + 1e-9; o += r) for (let r = 0; r < a; r++) {
		let i = e[n](o, r);
		if (i && t(i)) return {
			pose: i,
			index: n,
			d: o
		};
	}
	return null;
}
// src/shared/monde/arrange.ts
var mi = (e) => {
	let t = Nt(e.model);
	return !!t && (t.max[1] - t.min[1]) * Math.abs(e.scale[1]) < .03;
}, hi = (e) => e.base.startsWith("espace:zone_"), gi = (e) => e.base === "espace:plafond";
function _i(e, t, n, r) {
	let i = e.length, a = [r.lo[0] - t, r.hi[0] - t], o = [r.lo[2] - n, r.hi[2] - n], s = Math.hypot(Math.max(-a[0], a[1]), Math.max(-o[0], o[1])), c = (e, t, n, r) => {
		let i = t[0] - e[0], a = t[1] - e[1], o = Math.max(0, Math.min(1, ((n - e[0]) * i + (r - e[1]) * a) / (i * i + a * a || 1)));
		return [e[0] + i * o, e[1] + a * o];
	};
	if (!Lt(t, n, e)) {
		let r = [t, n], a = Infinity;
		for (let o = 0; o < i; o++) {
			let s = c(e[o], e[(o + 1) % i], t, n), l = Math.hypot(s[0] - t, s[1] - n);
			l < a && ([a, r] = [l, s]);
		}
		[t, n] = r;
	}
	for (let r = 0; r < 3; r++) for (let r = 0; r < i; r++) {
		let l = e[r], u = e[(r + 1) % i], d = Math.hypot(u[0] - l[0], u[1] - l[1]);
		if (d < 1e-9) continue;
		let f = c(l, u, t, n);
		if (Math.hypot(f[0] - t, f[1] - n) > s + .01) continue;
		let p = -(u[1] - l[1]) / d, m = (u[0] - l[0]) / d, h = (l[0] + u[0]) / 2, g = (l[1] + u[1]) / 2;
		Lt(h + p * .001, g + m * .001, e) || ([p, m] = [-p, -m]);
		let _ = 0;
		for (let e of a) for (let t of o) _ = Math.max(_, -(e * p + t * m));
		let v = (t - l[0]) * p + (n - l[1]) * m;
		v < _ - 1e-9 && (t += p * (_ - v), n += m * (_ - v));
	}
	return [t, n];
}
function vi(e, t, n, r, i = {}) {
	let a = e.find((e) => e.name === t);
	if (!a) return null;
	let o = i.grid ?? .05, s = i.wall ?? .3, c = i.align ?? .08, l = isFinite(i.ry ?? NaN) ? i.ry : a.rot[1], u = Nt(a.model) ?? Pt, d = a.scale, f = /* @__PURE__ */ new Set([t]);
	for (let t = 0; t < 4; t++) for (let t of e) f.has(t.support) && f.add(t.name);
	let p = e.filter((e) => !f.has(e.name)), m = p.map((e) => ({
		b: e,
		s: Ft(e.model, "top")
	})).filter((e) => !!e.s), h = m.filter((e) => e.s.face === "+z"), g = m.find((e) => e.s.face === "-y" || gi(e.b)), _ = p.filter((e) => !hi(e) && !gi(e) && !mi(e)).map((e) => {
		let t = Vn(e.model, e.at, e.rot, e.scale);
		return {
			b: e,
			boxes: t,
			...Hn(t)
		};
	}).filter((e) => e.boxes.length), v = p.filter((e) => e.famille === "ouverture").map((e) => ({
		b: e,
		box: Un(e.model, e.at, e.rot, e.scale)
	})).filter((e) => !!e.box), y = [], b = (e) => o > 0 ? Math.round(e / o) * o : e, x = (e, t, n) => {
		let r = e.b.scale[0] || 1, [i, a] = zt(t - e.b.at[0], n - e.b.at[2], -e.b.rot[1]);
		return [i / r, a / r];
	}, S = (e, t, n, r) => {
		let i = e.b.scale[0] || 1, a = It(e.s, u, d, i, [t, n], 0, r), [o, s] = zt(a.local[0] * i, a.local[2] * i, e.b.rot[1]);
		return {
			at: [
				e.b.at[0] + o,
				e.b.at[1] + a.local[1] * i,
				e.b.at[2] + s
			],
			ry: e.b.rot[1] + r,
			carry: {
				support: e.b.name,
				surface: "top",
				local: a.local,
				yaw: r
			}
		};
	}, C = (e, t, n) => {
		let r = e.from === "coin" ? e.x0 : e.from === "centre" ? (e.x0 + e.x1) / 2 : 0, i = e.face === "+z" ? e.from === "coin" ? e.y0 : e.from === "centre" ? (e.y0 + e.y) / 2 : 0 : e.from === "coin" ? e.z0 : e.from === "centre" ? (e.z0 + e.z1) / 2 : 0;
		return [t - r, n - i];
	}, w = (e, t) => {
		let n = null;
		for (let r of h) {
			let [i, a] = x(r, e, t), o = r.b.scale[0] || 1, s = Math.max(0, r.s.x0 - i, i - r.s.x1), c = Math.hypot(s, a - r.s.z) * o;
			a >= r.s.z - .5 && (!n || c < n.d) && (n = {
				f: r,
				lx: i,
				lz: a,
				d: c
			});
		}
		return n;
	}, T = u.min[2] * d[2] > -.02 && u.max[2] * d[2] > .05, E = (u.max[2] - Math.min(0, u.min[2])) * Math.abs(d[2]), D, O, k = [], A = !1, j = w(n, r);
	if (a.pose === "mur" && j) {
		let e = j.f.b.scale[0] || 1, t = (a.at[1] + u.min[1] * d[1] - j.f.b.at[1]) / e, i = (e) => S(j.f, ...C(j.f.s, b(e), Math.max(j.f.s.y0, t)), 0);
		D = i(j.lx), y.push("mur"), O = (t, n) => n === 0 || n === 8 ? i(j.lx + (n === 0 ? t : -t) / e) : null;
		let o = h.filter((e) => e !== j.f).map((e) => {
			let [t, i] = x(e, n, r), a = e.b.scale[0] || 1;
			return {
				f: e,
				lx: Math.min(Math.max(t, e.s.x0), e.s.x1),
				d: Math.hypot(Math.max(0, e.s.x0 - t, t - e.s.x1), i - e.s.z) * a
			};
		}).sort((e, t) => e.d - t.d);
		for (let e of o) {
			let t = e.f.b.scale[0] || 1, n = (a.at[1] + u.min[1] * d[1] - e.f.b.at[1]) / t, r = (t) => S(e.f, ...C(e.f.s, b(t), Math.max(e.f.s.y0, n)), 0);
			k.push((n, i) => i === 0 || i === 8 ? r(e.lx + (i === 0 ? n : -n) / t) : null);
		}
	} else if (a.pose === "plafond" && g) {
		let e = (e, t) => S(g, ...C(g.s, ...x(g, b(e), b(t))), l - g.b.rot[1]);
		D = e(n, r), O = (t, i) => e(n + Math.cos(i * Math.PI / 8) * t, r + Math.sin(i * Math.PI / 8) * t);
	} else {
		let e = null;
		if (a.pose === "dessus") for (let t of m) {
			if (t.s.face !== "top" || hi(t.b) || mi(t.b)) continue;
			let [i, a] = x(t, n, r);
			i < t.s.x0 || i > t.s.x1 || a < t.s.z0 || a > t.s.z1 || (!e || t.b.at[1] + t.s.y * (t.b.scale[0] || 1) > e.f.b.at[1] + e.f.s.y * (e.f.b.scale[0] || 1)) && (e = {
				f: t,
				lx: i,
				lz: a
			});
		}
		if (e) {
			let t = e, n = (e, n) => S(t.f, ...C(t.f.s, e, n), l - t.f.b.rot[1]);
			D = n(t.lx, t.lz), O = (e, r) => n(t.lx + Math.cos(r * Math.PI / 8) * e, t.lz + Math.sin(r * Math.PI / 8) * e);
		} else {
			let e = -u.min[1] * d[1], t = l, f = n, p = r, m = null, h = i.ry === void 0 || !j || Math.abs(Math.atan2(Math.sin(l - j.f.b.rot[1]), Math.cos(l - j.f.b.rot[1]))) < Math.PI / 4;
			T && j && h && j.lz * (j.f.b.scale[0] || 1) < s + E && (m = {
				f: j.f,
				lx: j.lx
			}, y.push("mur"));
			let g = (t, n, r) => ({
				at: [
					t,
					e,
					n
				],
				ry: r,
				carry: null
			}), v = (t) => {
				let n = S(m.f, ...C(m.f.s, t, m.f.s.y0), 0);
				return {
					at: [
						n.at[0],
						e,
						n.at[2]
					],
					ry: n.ry,
					carry: null
				};
			};
			m ? (D = v(b(m.lx)), t = D.ry) : D = g(f, p, t);
			let x = Hn(Vn(a.model, D.at, [
				a.rot[0],
				D.ry,
				a.rot[2]
			], d)), w = [0, 0];
			for (let e of [0, 2]) {
				let t = Infinity;
				for (let n of _) {
					if (n.b.famille === "ouverture" || n.lo[1] > .3 || Ft(n.b.model, "top")?.face === "+z") continue;
					let r = e === 0 ? 2 : 0;
					if (x.lo[r] > n.hi[r] + 1.5 || n.lo[r] > x.hi[r] + 1.5) continue;
					let i = [
						x.lo[e],
						(x.lo[e] + x.hi[e]) / 2,
						x.hi[e]
					], a = [
						n.lo[e],
						(n.lo[e] + n.hi[e]) / 2,
						n.hi[e]
					];
					for (let [e, n] of [
						[0, 0],
						[2, 2],
						[1, 1],
						[0, 2],
						[2, 0]
					]) {
						let r = a[n] - i[e];
						Math.abs(r) <= c && Math.abs(r) < Math.abs(t) && (t = r);
					}
				}
				t !== Infinity && (w[e === 0 ? 0 : 1] = t, y.push(e === 0 ? "aligne-x" : "aligne-z"));
			}
			if (m) {
				let [t, n] = zt(1, 0, m.f.b.rot[1]), r = w[0] * t + w[1] * n, i = r ? m.lx + r / (m.f.b.scale[0] || 1) : b(m.lx);
				D = v(i);
				let a = m;
				O = (e, t) => t === 0 || t === 8 ? v(i + (t === 0 ? e : -e) / (a.f.b.scale[0] || 1)) : null;
				let [o, , s] = D.at, c = D.ry;
				A = !0, k.push((t, n) => ({
					at: [
						o + Math.cos(n * Math.PI / 8) * t,
						e,
						s + Math.sin(n * Math.PI / 8) * t
					],
					ry: c,
					carry: null
				}));
			} else {
				if (f = w[0] ? f + w[0] : b(f), p = w[1] ? p + w[1] : b(p), o > 0 && !w[0] && !w[1] && y.push("grille"), i.contour && i.contour.length >= 3) {
					let [n, r] = _i(i.contour, f, p, Hn(Vn(a.model, [
						f,
						e,
						p
					], [
						a.rot[0],
						t,
						a.rot[2]
					], d)));
					(n !== f || r !== p) && y.push("dedans"), f = n, p = r;
				}
				D = g(f, p, t), O = (e, n) => g(f + Math.cos(n * Math.PI / 8) * e, p + Math.sin(n * Math.PI / 8) * e, t);
			}
		}
	}
	let M = (e) => {
		let t = Vn(a.model, e.at, [
			a.rot[0],
			e.ry,
			a.rot[2]
		], d);
		if (!t.length) return [];
		let { lo: n, hi: r } = Hn(t), o = [];
		for (let e of _) {
			if (e.b.famille === "ouverture" || n[0] > e.hi[0] || e.lo[0] > r[0] || n[1] > e.hi[1] || e.lo[1] > r[1] || n[2] > e.hi[2] || e.lo[2] > r[2]) continue;
			let i = a.soft || e.b.soft ? Dn : En;
			t.some((t) => e.boxes.some((e) => Rn(t, e) > i)) && o.push(e.b.name || e.b.base);
		}
		if (a.famille !== "rideau") for (let e of v) t.some((t) => Rn(t, e.box) > (a.soft ? .1 : .012)) && o.push(e.b.name || e.b.base);
		if (i.contour && i.contour.length >= 3) {
			let e = (n[0] + r[0]) / 2, s = (n[2] + r[2]) / 2, c = a.soft ? Dn + .03 : .03;
			t.some((t) => [-1, 1].some((n) => [-1, 1].some((r) => {
				let a = t.c[0] + n * t.ax[0][0] * t.h[0] + r * t.ax[2][0] * t.h[2], o = t.c[2] + n * t.ax[0][2] * t.h[0] + r * t.ax[2][2] * t.h[2], l = e - a, u = s - o, d = Math.hypot(l, u) || 1;
				return !Lt(a + l / d * Math.min(d, c), o + u / d * Math.min(d, c), i.contour);
			}))) && o.push("espace");
		}
		return o;
	}, N = M(D);
	if (N.length && i.resolve !== !1) {
		let e = pi([O, ...k], (e) => !M(e).length, {
			step: .05,
			max: 1.5,
			dirs: 16
		});
		e && (D = e.pose, N = [], e.index > 0 && !e.pose.carry && A && (y.length = 0), y.push("deplace"));
	}
	return {
		at: D.at,
		ry: D.ry,
		carry: D.carry,
		valid: N.length === 0,
		hits: N,
		snaps: y
	};
}
function yi(e, t, n, r) {
	let i = (e) => Math.round(e * 1e4) / 1e4, a = n.find((t) => t.name === e);
	if (t.ouverture) return {
		objectId: e,
		x: i(t.at[0]),
		y: i(t.at[1]),
		z: i(t.at[2]),
		ry: i(t.ry),
		valid: t.valid,
		hits: t.hits,
		snaps: t.snaps,
		place: {},
		src: a?.src ?? -1,
		ouverture: { ...t.ouverture }
	};
	let o = t.carry ? n.find((e) => e.name === t.carry.support) : void 0, s, c = o ? Ft(o.model, "top") : null;
	if (t.carry && o && c && a) {
		let e = o.scale[0] || 1, n = Nt(a.model) ?? Pt, [l, u, d] = t.carry.local, f = c.from === "coin" ? c.x0 : c.from === "centre" ? (c.x0 + c.x1) / 2 : 0, p;
		p = c.face === "+z" ? u + n.min[1] * a.scale[1] / e - (c.from === "coin" ? c.y0 : c.from === "centre" ? (c.y0 + c.y) / 2 : 0) : d - (c.from === "coin" ? c.z0 : c.from === "centre" ? (c.z0 + c.z1) / 2 : 0);
		let m = t.carry.yaw * 180 / Math.PI;
		s = {
			on: o.name,
			against: null,
			at: [i((l - f) * e / r), i(p * e / r)],
			rot: [
				0,
				i(m),
				0
			]
		};
	} else s = {
		on: null,
		against: null,
		at: [
			i(t.at[0] / r),
			i(t.at[1] / r),
			i(t.at[2] / r)
		],
		rot: [
			0,
			i(t.ry * 180 / Math.PI),
			0
		]
	};
	return {
		objectId: e,
		x: i(t.at[0]),
		y: i(t.at[1]),
		z: i(t.at[2]),
		ry: i(t.ry),
		valid: t.valid,
		hits: t.hits,
		snaps: t.snaps,
		place: s,
		src: a?.src ?? -1
	};
}
// src/shared/monde/opening.ts
function bi(e, t, n) {
	let r = Math.max(-e.L / 2, Math.min(e.L / 2, (t - e.m[0]) * e.l[0] + (n - e.m[1]) * e.l[1]));
	return Math.hypot(t - (e.m[0] + e.l[0] * r), n - (e.m[1] + e.l[1] * r));
}
function xi(e, t, n, r, i, a = .05) {
	let o = Object.prototype.hasOwnProperty.call(e.openings, t) ? e.openings[t] : null;
	if (!o || o.index < 0 || !e.edges.length) return null;
	let s = i === void 0 ? e.edges.reduce((e, t) => bi(t, n, r) < bi(e, n, r) ? t : e) : e.edges.find((e) => e.bord === i);
	if (!s) return null;
	let c = e.unit, l = s.L / c, u = o.w, d = a > 0 ? a / c : 0;
	if (u > l) return null;
	let f = (e) => d ? Math.round(e / d) * d : e, p = (e) => Math.max(u / 2, Math.min(l - u / 2, e)), m = Object.entries(e.openings).filter(([e, n]) => e !== t && n.bord === s.bord), h = (e) => e >= u / 2 - 1e-6 && e <= l - u / 2 + 1e-6 && !m.some(([, t]) => Math.abs(t.at - e) < (t.w + u) / 2 - 1e-6), g = p(f(((n - s.m[0]) * s.l[0] + (r - s.m[1]) * s.l[1] + s.L / 2) / c));
	if (!h(g)) {
		let e = m.flatMap(([, e]) => [e.at - (e.w + u) / 2, e.at + (e.w + u) / 2]).filter(h);
		if (!e.length) return null;
		g = e.reduce((e, t) => Math.abs(t - g) < Math.abs(e - g) ? t : e);
	}
	let _ = g * c - s.L / 2;
	return {
		x: s.m[0] + s.l[0] * _ + s.n[0] * s.inset,
		z: s.m[1] + s.l[1] * _ + s.n[1] * s.inset,
		ry: s.yaw + (o.reversed ? Math.PI : 0),
		ouverture: {
			index: o.index,
			bord: s.bord,
			at: Math.round(g * 1e4) / 1e4
		}
	};
}
// src/shared/monde/driver.ts
var Si = class {
	constructor() {
		this.monde = null, this.instances = /* @__PURE__ */ new Map(), this.carried = [];
	}
	setMonde(e, t) {
		let n = this.instances, r = /* @__PURE__ */ new Map();
		for (let i of e.place) {
			if (!i.name) continue;
			let a = e.models.get(i.model);
			if (!a) continue;
			let o = n.get(i.name);
			if (o && o.model.name === a.name && o.model.parts.length === a.parts.length) {
				let e = o.placement;
				JSON.stringify(e.on ?? null) !== JSON.stringify(i.on ?? null) && (o.carry = i.on ? {
					...i.on,
					local: [...i.on.local],
					depth: 0,
					move: null
				} : null), JSON.stringify([
					e.at,
					e.rot,
					e.scale
				]) !== JSON.stringify([
					i.at,
					i.rot,
					i.scale
				]) && (Object.assign(o.t, {
					x: i.at[0],
					y: i.at[1],
					z: i.at[2],
					rx: i.rot[0],
					ry: i.rot[1],
					rz: i.rot[2],
					sx: i.scale[0],
					sy: i.scale[1],
					sz: i.scale[2]
				}), o.tween = null, o.liftY = 0, o.transformDirty = !0), JSON.stringify(e.roles) !== JSON.stringify(i.roles) && (o.roles = { ...i.roles }, o.rolesRev++), e.hidden !== i.hidden && (o.visible = !i.hidden), e.clip !== i.clip && bt(o.clip, t, i.clip || a.clip), o.model = a, o.placement = i, o.poseDirty = !0, o.offs.length !== a.parts.length * 7 && (o.offs = new Float32Array(a.parts.length * 7)), r.set(i.name, o);
				continue;
			}
			let s = i.scale;
			r.set(i.name, {
				name: i.name,
				model: a,
				placement: i,
				clip: yt(i.clip || a.clip, t),
				roles: { ...i.roles },
				rolesRev: 0,
				offs: new Float32Array(a.parts.length * 7),
				poseDirty: !0,
				active: !0,
				poseChanged: !1,
				t: {
					x: i.at[0],
					y: i.at[1],
					z: i.at[2],
					rx: i.rot[0],
					ry: i.rot[1],
					rz: i.rot[2],
					sx: s[0],
					sy: s[1],
					sz: s[2],
					opacity: 1
				},
				visible: !i.hidden,
				transformDirty: !0,
				tween: null,
				liftY: 0,
				carry: i.on ? {
					...i.on,
					local: [...i.on.local],
					depth: 0,
					move: null
				} : null,
				placed: null,
				driven: !1
			});
		}
		this.instances.clear();
		for (let [e, t] of r) this.instances.set(e, t);
		this.monde = e, this.chain();
	}
	get carriedInstances() {
		return this.carried;
	}
	chain() {
		let e = (t, n) => {
			let r = t.carry;
			if (!r) return 0;
			let i = this.instances.get(r.support);
			return !i || i === t || n > 16 ? (t.carry = null, 0) : r.depth = e(i, n + 1) + 1;
		};
		this.carried = [];
		for (let t of this.instances.values()) e(t, 0) > 0 && this.carried.push(t);
		this.carried.sort((e, t) => e.carry.depth - t.carry.depth);
	}
	collisions() {
		let e = this.monde;
		if (!e || e.collide === "non") return null;
		let t = e.place.map((e) => {
			let t = e.name ? this.instances.get(e.name) : void 0;
			if (!t) return e;
			let n = t.t;
			return {
				...e,
				hidden: !t.visible,
				at: [
					n.x,
					n.y,
					n.z
				],
				rot: [
					n.rx,
					n.ry,
					n.rz
				],
				scale: [
					n.sx,
					n.sy,
					n.sz
				]
			};
		}), n = (t) => Object.prototype.hasOwnProperty.call(e.prefabs, t) ? e.prefabs[t] : null, r = Wn(t, e.models, {
			contour: e.contour,
			familleOf: (e) => n(e)?.famille ?? "",
			softOf: (e) => n(e)?.souple === !0
		});
		return {
			conflicts: [...e.conflicts.filter((e) => e.type === "hors-appui" && !this.instances.get(e.a)?.placed), ...r.conflicts],
			marks: e.collide === "montrer" ? r.marks : []
		};
	}
	guard(e, t) {
		if (!t || typeof t != "object" || Array.isArray(t)) return null;
		let n = t, r = n.collide;
		if (r !== !0 && r !== "glisser" && r !== "bloquer" || !$(n.x) && !$(n.z)) return null;
		let i = this.instances.get(e);
		if (!i) return null;
		let a = r === "bloquer" ? "bloquer" : "glisser", o = fi(this.bodies(), e, $(n.x) ? n.x : i.t.x, $(n.z) ? n.z : i.t.z, a);
		return o ? {
			patch: {
				...n,
				x: o.x,
				z: o.z
			},
			walked: o
		} : null;
	}
	movable(e) {
		let t = this.instances.get(e);
		if (!t || !this.monde) return !1;
		if (this.isOpening(e)) return !0;
		let n = t.placement.model;
		if (n.startsWith("espace:")) return !1;
		let r = n.split("~")[0];
		return (Object.prototype.hasOwnProperty.call(this.monde.prefabs, r) ? this.monde.prefabs[r] : null)?.famille !== "ouverture";
	}
	isOpening(e) {
		let t = this.monde && Object.prototype.hasOwnProperty.call(this.monde.openings, e) ? this.monde.openings[e] : null;
		return !!t && t.index >= 0;
	}
	bodies() {
		let e = this.monde;
		if (!e) return [];
		let t = (t) => {
			let n = t.split("~")[0], r = Object.prototype.hasOwnProperty.call(e.prefabs, n) ? e.prefabs[n] : null;
			return {
				base: n,
				famille: r?.famille ?? "",
				soft: r?.souple === !0,
				pose: r?.pose ?? ""
			};
		}, n = [];
		for (let e of this.instances.values()) {
			if (!e.visible || e.placement.sensor) continue;
			let r = e.t;
			n.push({
				name: e.name,
				model: e.model,
				at: [
					r.x,
					r.y,
					r.z
				],
				rot: [
					r.rx,
					r.ry,
					r.rz
				],
				scale: [
					r.sx,
					r.sy,
					r.sz
				],
				support: e.carry?.support ?? "",
				src: e.placement.src ?? -1,
				...t(e.placement.model)
			});
		}
		for (let r of e.place) {
			if (r.name || r.hidden || r.sensor) continue;
			let i = e.models.get(r.model);
			i && n.push({
				name: "",
				model: i,
				at: r.at,
				rot: r.rot,
				scale: r.scale,
				support: r.on?.support ?? "",
				src: r.src ?? -1,
				...t(r.model)
			});
		}
		return n;
	}
	slideOpeningTo(e, t, n, r, i) {
		let a = this.instances.get(e), o = xi(this.monde, e, t, n, r, i);
		if (!o) return a.placed ?? null;
		let s = {
			at: [
				o.x,
				a.t.y,
				o.z
			],
			ry: o.ry,
			carry: null,
			valid: !0,
			hits: [],
			snaps: ["mur"],
			ouverture: o.ouverture
		};
		return a.placed = s, a.driven = !0, a.carry = null, a.tween = null, Object.assign(a.t, {
			x: o.x,
			z: o.z,
			ry: o.ry
		}), a.transformDirty = !0, this.chain(), s;
	}
	arrangeTo(e, t, n, r, i = 0, a = "inOut", o = {}) {
		let s = this.instances.get(e);
		if (!s || !this.monde || !this.movable(e)) return null;
		if (this.isOpening(e)) return this.slideOpeningTo(e, t, n, o.bord, o.grid);
		let c = vi(this.bodies(), e, t, n, {
			contour: this.monde.contour,
			...o
		});
		if (!c) return null;
		s.placed = c, s.driven = !0;
		let l = c.carry ? this.instances.get(c.carry.support) : void 0;
		if (c.carry && l) {
			let e = l.t.sx || 1, [t, n] = zt(s.t.x - l.t.x, s.t.z - l.t.z, -l.t.ry), o = [
				t / e,
				(s.t.y - l.t.y) / e,
				n / e
			];
			s.carry = {
				...c.carry,
				local: i > 0 ? o : [...c.carry.local],
				depth: 0,
				move: i > 0 ? {
					start: r,
					ms: i,
					curve: a,
					from: o,
					to: [...c.carry.local],
					lift: 0
				} : null
			}, s.tween = null;
		} else {
			s.carry = null;
			let e = {
				x: c.at[0],
				y: c.at[1],
				z: c.at[2],
				ry: c.ry
			};
			i > 0 ? s.tween = {
				start: r,
				ms: i,
				curve: a,
				keys: [
					"x",
					"y",
					"z",
					"ry"
				],
				from: {
					x: s.t.x,
					y: s.t.y,
					z: s.t.z,
					ry: s.t.ry
				},
				to: e,
				lift: 0
			} : (Object.assign(s.t, e), s.tween = null);
		}
		return s.liftY = 0, s.transformDirty = !0, this.chain(), c;
	}
	attach(e, t, n, r, i, a, o) {
		let [s, c = "top"] = t.split("@"), l = this.instances.get(s);
		if (!l || l === e) return !1;
		let u = Ft(l.model, c || "top");
		if (!u) return !1;
		let d = Nt(e.model) ?? Pt, f = l.t.sx || 1, p = Array.isArray(n) ? n : [], m = It(u, d, [
			e.t.sx,
			e.t.sy,
			e.t.sz
		], f, [$(p[0]) ? p[0] : 0, $(p[p.length > 2 ? 2 : 1]) ? p[p.length > 2 ? 2 : 1] : 0], 0, e.t.ry - l.t.ry).local, [h, g] = zt(e.t.x - l.t.x, e.t.z - l.t.z, -l.t.ry), _ = [
			h / f,
			(e.t.y - l.t.y) / f,
			g / f
		];
		return e.carry = {
			support: s,
			surface: c || "top",
			local: i > 0 ? _ : m,
			yaw: e.t.ry - l.t.ry,
			depth: 0,
			move: i > 0 ? {
				start: r,
				ms: i,
				curve: a,
				from: _,
				to: m,
				lift: o
			} : null
		}, e.tween = null, e.liftY = 0, e.transformDirty = !0, this.chain(), !0;
	}
	apply(e, t, n, r, i) {
		let a = this.instances.get(e);
		if (!a) return null;
		let o = oi(t), s = {
			pose: !1,
			roles: !1,
			transform: !1
		};
		if (!o) return s;
		let c = o.clipT === null ? null : $(o.clipT) ? Math.max(0, Math.min(1, o.clipT)) : void 0;
		if (bt(a.clip, n, typeof o.clip == "string" ? o.clip : void 0, $(o.clipSpeed) ? o.clipSpeed : void 0, c) && (a.poseDirty = !0, s.pose = !0), o.roles && typeof o.roles == "object") {
			let e = !1;
			for (let [t, n] of Object.entries(o.roles)) Or(n) && Object.prototype.hasOwnProperty.call(a.model.roles, t) && a.roles[t] !== n && (a.roles[t] = n, e = !0);
			e && (a.rolesRev++, s.roles = !0);
		}
		let l = t?.move;
		if (Array.isArray(l) && $(l[0]) && $(l[l.length > 2 ? 2 : 1])) {
			let t = r && $(o.ease?.ms) ? Math.max(0, o.ease.ms) : 0;
			return this.arrangeTo(e, l[0], l[l.length > 2 ? 2 : 1], n, t, o.ease?.curve ?? "inOut", $(o.ry) ? { ry: o.ry } : {}) && (s.transform = !0), s;
		}
		let u = t?.on;
		if (typeof u == "string" && u) {
			let e = r && $(o.ease?.ms) ? Math.max(0, o.ease.ms) : 0;
			this.attach(a, u, t.at, n, e, o.ease?.curve ?? "inOut", $(o.lift) ? o.lift : 0) && (s.transform = !0);
		} else ($(o.x) || $(o.y) || $(o.z)) && (a.driven = !1);
		if (typeof u != "string" && a.carry && (u === null || $(o.x) || $(o.y) || $(o.z)) && (a.carry = null, this.chain()), a.carry && $(o.ry)) {
			let e = this.instances.get(a.carry.support);
			a.carry.yaw = o.ry - (e ? e.t.ry : 0), a.transformDirty = !0, s.transform = !0;
		}
		if (!i) return s;
		let d = {};
		for (let e of [
			"x",
			"y",
			"z",
			"rx",
			"ry",
			"rz",
			"opacity"
		]) $(o[e]) && (d[e] = o[e]);
		$(o.scale) ? d.sx = d.sy = d.sz = o.scale : Array.isArray(o.scale) && o.scale.every($) && ([d.sx, d.sy, d.sz] = o.scale), typeof o.visible == "boolean" && o.visible !== a.visible && (a.visible = o.visible, s.transform = !0), a.carry && (delete d.x, delete d.y, delete d.z, delete d.ry);
		let f = Object.keys(d);
		if (f.length) {
			let e = $(o.ease?.ms) ? Math.max(0, o.ease.ms) : 0;
			if (r && e > 0) {
				let t = {};
				for (let e of f) t[e] = a.t[e];
				a.tween = {
					start: n,
					ms: e,
					curve: o.ease?.curve ?? "linear",
					keys: f,
					from: t,
					to: d,
					lift: $(o.lift) ? o.lift : 0
				};
			} else {
				for (let e of f) a.t[e] = d[e];
				a.tween = null, a.liftY = 0;
			}
			a.transformDirty = !0, s.transform = !0;
		}
		return s;
	}
	step(e) {
		let t = !1;
		for (let n of this.instances.values()) {
			let r = n.tween;
			if (r) {
				let i = Math.min(1, (e - r.start) / r.ms), a = ai(r.curve, i);
				for (let e of r.keys) n.t[e] = r.from[e] + (r.to[e] - r.from[e]) * a;
				n.liftY = r.lift ? r.lift * 4 * i * (1 - i) : 0, n.transformDirty = !0, i >= 1 ? (n.tween = null, n.liftY = 0) : t = !0;
			}
			(n.poseDirty || n.active) && (n.active = wt(n.model, n.clip, e, n.offs), n.poseDirty = !1, n.poseChanged = !0, n.active && (t = !0));
		}
		for (let n of this.carried) {
			let r = n.carry, i = r ? this.instances.get(r.support) : void 0;
			if (!r || !i) continue;
			let a = 0;
			if (r.move) {
				let i = Math.min(1, (e - r.move.start) / r.move.ms), o = ai(r.move.curve, i);
				for (let e = 0; e < 3; e++) r.local[e] = r.move.from[e] + (r.move.to[e] - r.move.from[e]) * o;
				a = r.move.lift ? r.move.lift * 4 * i * (1 - i) : 0, i >= 1 ? r.move = null : t = !0, n.transformDirty = !0;
			}
			if (!i.transformDirty && !n.transformDirty) continue;
			let o = i.t.sx || 1, [s, c] = zt(r.local[0] * o, r.local[2] * o, i.t.ry);
			n.t.x = i.t.x + s, n.t.y = i.t.y + i.liftY + r.local[1] * o, n.t.z = i.t.z + c, n.t.ry = i.t.ry + r.yaw, n.liftY = a, n.transformDirty = !0;
		}
		return t;
	}
}, Ci = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function wi(t, r, i) {
	if (!Ci(t) || !Ci(r) || typeof r.model != "string" || !r.model) return t;
	let a = typeof r.name == "string" && r.name ? r.name : e(t, r.model), o = Array.isArray(t.place) ? t.place : [], s = {
		...r,
		name: a
	};
	delete s.on, delete s.against;
	let c = {
		...t,
		place: [...o, s]
	}, l = Lr(c), u = 0, d = 0;
	if (Array.isArray(i) && typeof i[0] == "number" && typeof i[i.length - 1] == "number") [u, d] = [i[0], i[i.length - 1]];
	else if (l.contour?.length) for (let [e, t] of l.contour) u += e / l.contour.length, d += t / l.contour.length;
	let f = new Si();
	f.setMonde(l, 0), f.step(0);
	let p = String(r.model).split("~")[0], m = Object.prototype.hasOwnProperty.call(l.prefabs, p) ? l.prefabs[p] : null, h = f.instances.get(a), g = Array.isArray(r.at) && r.at.length >= 3;
	h && m?.pose === "mur" && !g && h.t.y < .05 && (m.famille === "decoration" ? h.t.y = Ti : m.famille === "luminaire" && (h.t.y = Ei));
	let _ = f.arrangeTo(a, u, d, 0);
	return _ ? n(c, yi(a, _, f.bodies(), l.unit)) : c;
}
var Ti = 1.2, Ei = 1.7;
function Di(e, t, r, i) {
	if (!Ci(e) || typeof t != "string" || !t) return e;
	let a = Lr(e), o = new Si();
	o.setMonde(a, 0), o.step(0);
	let s = o.instances.has(t) ? t : [...o.instances.values()].find((e) => e.placement.src === i)?.name ?? "", c = s ? o.instances.get(s) : void 0;
	if (!c || !o.movable(s)) return e;
	let l = typeof r == "number" && isFinite(r) ? r : 90, u = o.arrangeTo(s, c.t.x, c.t.z, 0, 0, "inOut", { ry: c.t.ry + l * Math.PI / 180 });
	return u ? n(e, yi(s, u, o.bodies(), a.unit)) : e;
}
export { wi as mondeAdd, Di as mondeTurn };
