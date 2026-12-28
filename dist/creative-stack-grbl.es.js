import { c as e, i as t, o as n, r, s as i, t as a } from "./noise-BsKzUg1X.js";
import { customElement as o, property as s, query as c, state as l } from "lit/decorators.js";
import { LitElement as u, css as d, html as f, nothing as p, svg as m } from "lit";
import { PublisherManager as h, PublisherProxy as g, dp as _, get as v, set as y } from "@supersoniks/concorde/core/utils/PublisherProxy";
import b from "jsonata";
import { StrictGetMode as x, getStrictGetMode as S } from "@supersoniks/concorde/utils/strictGet";
import { HTML as C, PublisherManager as w } from "@supersoniks/concorde/utils";
import { Subscriber as T } from "@supersoniks/concorde/mixins";
import { SonicToast as E } from "@supersoniks/concorde/toast";
import D from "@supersoniks/concorde/core/utils/HTML";
import { repeat as O } from "lit/directives/repeat.js";
import { templateContent as k } from "lit/directives/template-content.js";
import A from "@supersoniks/concorde/core/utils/Objects";
import j from "@supersoniks/concorde/core/utils/url-pattern";
import "@supersoniks/concorde/if";
import "@supersoniks/concorde/value";
// \0rolldown/runtime.js
var M = Object.create, ee = Object.defineProperty, N = Object.getOwnPropertyDescriptor, te = Object.getOwnPropertyNames, ne = Object.getPrototypeOf, re = Object.prototype.hasOwnProperty, ie = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), ae = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (var i = te(t), a = 0, o = i.length, s; a < o; a++) s = i[a], !re.call(e, s) && s !== n && ee(e, s, {
		get: ((e) => t[e]).bind(null, s),
		enumerable: !(r = N(t, s)) || r.enumerable
	});
	return e;
}, oe = (e, t, n) => (n = e == null ? {} : M(ne(e)), ae(t || !e || !e.__esModule || !re.call(e, "default") ? ee(n, "default", {
	value: e,
	enumerable: !0
}) : n, e));
// src/shared/audio/dp.ts
function se(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var ce = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function P(e, t) {
	let n = _(e), r = null, i = !1, a = (e) => {
		let n = se(e);
		r = ce(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = se(n.get()), a = ce(e);
		if (a !== r) {
			r = a, i = !0;
			try {
				t(e);
			} finally {
				i = !1;
			}
		}
	};
	return n.onAssign(a), n.onInternalMutation?.(o), () => {
		n.offAssign(a), n.offInternalMutation?.(o);
	};
}
// src/shared/media/control.ts
var le = class {
	feed(e) {
		let t = typeof e == "number" ? e : Number(e?.n);
		if (!Number.isFinite(t)) return !1;
		let n = this.last;
		return this.last = t, n !== void 0 && t > n;
	}
	reset() {
		this.last = void 0;
	}
};
function ue(e) {
	return typeof e == "boolean" ? e : void 0;
}
function de(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function F(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/shared/device/base.ts
function fe(e, t) {
	switch (e?.name ?? "") {
		case "NotAllowedError":
		case "SecurityError":
		case "PermissionDeniedError": return {
			status: "denied",
			error: `${t} refusé : geste de l'utilisateur requis, permission refusée ou interdit par la page hôte`
		};
		case "NotSupportedError":
		case "TypeError": return {
			status: "unsupported",
			error: `${t} non disponible dans ce navigateur`
		};
		case "InvalidStateError": return {
			status: "error",
			error: `${t} impossible dans l'état actuel (page non visible ?)`
		};
		default: return {
			status: "error",
			error: e instanceof Error && e.message ? e.message : `${t} : erreur`
		};
	}
}
var pe = class extends u {
	constructor(...e) {
		super(...e), this.control = "", this.outDataProvider = "", this.targets = "", this.rate = 30, this.defaultCommand = "toggle", this.triggers = /* @__PURE__ */ new Map(), this.unsubControl = null, this.lastJson = "", this.lastPublish = 0, this.flushTimer = null, this.onClick = (e) => {
			let t = this.targets.split(/\s+/).map((e) => e.replace(/^#/, "")).filter(Boolean);
			if (!t.length) return;
			let n = e.composedPath().find((e) => e instanceof Element && !!e.id && t.includes(e.id));
			n && this.run(this.defaultCommand, this.clickArg(n));
		};
	}
	static {
		this.styles = d`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), document.addEventListener("click", this.onClick, !0);
	}
	disconnectedCallback() {
		document.removeEventListener("click", this.onClick, !0), this.unsubControl?.(), this.unsubControl = null, this.triggers.clear(), this.flushTimer && clearTimeout(this.flushTimer), this.flushTimer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("control") && (this.unsubControl?.(), this.triggers.clear(), this.unsubControl = this.control ? P(this.control, (e) => this.onControl(e)) : null);
	}
	getState() {
		return JSON.parse(JSON.stringify(this.state));
	}
	async run(e, t = {}) {
		let n = this.commands()[e];
		if (!n) return !1;
		try {
			let e = await n(t);
			return typeof e == "boolean" ? e : this.state.error === null;
		} catch (e) {
			return this.fail(e), !1;
		}
	}
	patch(e, t = !0) {
		this.state = {
			...this.state,
			...e
		}, this.publish(t);
	}
	fail(e, t = this.localName.replace(/^sonic-/, "")) {
		let { status: n, error: r } = fe(e, t);
		this.patch({
			status: n,
			error: r,
			active: !1
		});
	}
	emit(e, t) {
		this.dispatchEvent(new CustomEvent(e, {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	onPublished() {}
	publish(e = !1) {
		let t = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		if (!t) return;
		let n = JSON.stringify(this.state);
		if (n === this.lastJson) return;
		let r = performance.now(), i = 1e3 / Math.max(1, Math.min(60, this.rate));
		!e && r - this.lastPublish < i ? this.flushTimer ||= setTimeout(() => {
			this.flushTimer = null, this.publish(!0);
		}, i - (r - this.lastPublish)) : (this.lastPublish = r, this.lastJson = n, y(t, this.getState()), this.onPublished());
	}
	onControl(e) {
		if (!e || typeof e != "object") return;
		let t = this.commands();
		for (let n of Object.keys(t)) {
			let t = e[n];
			if (t === void 0) continue;
			let r = this.triggers.get(n);
			r || (r = new le(), this.triggers.set(n, r)), r.feed(t) && this.run(n, t && typeof t == "object" ? t : {});
		}
	}
	clickArg(e) {
		return {};
	}
	render() {
		return f``;
	}
};
F([s({ type: String })], pe.prototype, "control", void 0), F([s({
	type: String,
	attribute: "out-data-provider"
})], pe.prototype, "outDataProvider", void 0), F([s({
	type: String,
	attribute: "for"
})], pe.prototype, "targets", void 0), F([s({ type: Number })], pe.prototype, "rate", void 0);
// src/shared/pipe/pipe.ts
function me(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.writeBytes == "function" && typeof t.onBytes == "function" && typeof t.pipeReady == "boolean";
}
// src/shared/pipe/queue.ts
var he = (e) => new Promise((t) => setTimeout(t, e)), ge = {
	STATUS: 63,
	HOLD: 33,
	RESUME: 126,
	RESET: 24,
	JOG_CANCEL: 133
}, _e = 120, ve = 79, ye = {
	1: "lettre de commande manquante",
	2: "valeur numérique invalide",
	3: "commande $ inconnue",
	4: "valeur négative refusée",
	5: "prise d'origine (homing) désactivée",
	6: "impulsion de pas trop courte",
	7: "lecture des réglages impossible",
	8: "commande $ refusée pendant un mouvement",
	9: "machine verrouillée (alarme ou déplacement manuel en cours)",
	10: "limites logicielles impossibles sans prise d'origine",
	11: "ligne trop longue",
	12: "réglage hors de la plage admise",
	13: "porte de sécurité ouverte",
	15: "déplacement manuel hors de la zone de travail",
	16: "commande de déplacement manuel invalide",
	17: "mode laser impossible sans sortie PWM",
	20: "commande G-code inconnue",
	21: "commandes incompatibles sur la même ligne",
	22: "vitesse d'avance non définie",
	23: "valeur entière attendue",
	24: "plusieurs commandes à axes sur la même ligne",
	25: "mot répété sur la ligne",
	26: "axes manquants",
	27: "numéro de ligne invalide",
	28: "valeur manquante",
	29: "système de coordonnées non pris en charge",
	30: "G53 hors G0 / G1",
	31: "axes inutiles sur la ligne",
	32: "arc sans axe",
	33: "cible du mouvement invalide",
	34: "rayon d'arc invalide",
	35: "arc sans centre",
	36: "mots inutilisés sur la ligne",
	37: "compensation de longueur d'outil invalide",
	38: "numéro d'outil trop grand"
}, be = {
	1: "fin de course atteinte : position perdue",
	2: "mouvement hors de la zone de travail",
	3: "arrêt pendant un mouvement : position peut-être perdue",
	4: "palpeur dans un état inattendu",
	5: "palpeur sans contact",
	6: "prise d'origine interrompue",
	7: "prise d'origine : porte ouverte",
	8: "prise d'origine : fin de course non dégagée",
	9: "prise d'origine : fin de course introuvable"
}, xe = (e) => ye[e] ?? `erreur GRBL ${e}`, Se = (e) => be[e] ?? `alarme GRBL ${e}`, Ce = (e) => {
	let t = e.split(",").map(Number);
	return t.length >= 2 && t.every(Number.isFinite) ? [
		t[0],
		t[1],
		t[2] ?? 0
	] : void 0;
};
function we(e) {
	let t = /^<([A-Za-z]+)(?::(\d+))?((?:\|[^|>]*)*)>$/.exec(e.trim());
	if (!t) return null;
	let n = {
		state: t[1],
		sub: t[2] === void 0 ? null : Number(t[2])
	};
	for (let e of t[3].split("|")) {
		let t = e.indexOf(":");
		if (t < 0) continue;
		let r = e.slice(0, t), i = e.slice(t + 1);
		if (r === "MPos") n.mpos = Ce(i);
		else if (r === "WPos") n.wpos = Ce(i);
		else if (r === "WCO") n.wco = Ce(i);
		else if (r === "FS" || r === "F") {
			let e = i.split(",").map(Number);
			Number.isFinite(e[0]) && (n.feed = e[0]), Number.isFinite(e[1]) && (n.power = e[1]);
		} else if (r === "Bf") {
			let e = i.split(",").map(Number);
			e.length === 2 && e.every(Number.isFinite) && (n.buffer = {
				planner: e[0],
				rx: e[1]
			});
		} else r === "Pn" && (n.pins = i);
	}
	return n;
}
function Te(e) {
	let t = e.trim();
	if (t === "ok") return { type: "ok" };
	let n = /^error:(\d+)$/i.exec(t);
	if (n) return {
		type: "error",
		code: Number(n[1]),
		message: xe(Number(n[1]))
	};
	if (n = /^ALARM:(\d+)$/i.exec(t), n) return {
		type: "alarm",
		code: Number(n[1]),
		message: Se(Number(n[1]))
	};
	if (t.startsWith("<")) {
		let e = we(t);
		if (e) return {
			type: "status",
			report: e
		};
	}
	return n = /^Grbl\s*([0-9][0-9A-Za-z.]*)/i.exec(t), n ? {
		type: "welcome",
		version: n[1]
	} : (n = /^\$(\d+)=(-?\d+(?:\.\d+)?)/.exec(t), n ? {
		type: "setting",
		id: Number(n[1]),
		value: Number(n[2])
	} : (n = /^\[([A-Za-z0-9.]+):(.*)\]$/.exec(t), n ? {
		type: "info",
		tag: n[1],
		text: n[2]
	} : {
		type: "other",
		text: t.slice(0, 200)
	}));
}
function Ee(e) {
	return e.replace(/\([^)]*\)/g, "").replace(/;.*$/, "").replace(/\s+/g, "").toUpperCase();
}
var De = /* @__PURE__ */ new Set([
	"$",
	"$$",
	"$#",
	"$G",
	"$I",
	"$N",
	"$C",
	"$X",
	"$H"
]);
function Oe(e, t = {}) {
	return e ? e.length > 79 ? `ligne trop longue (${e.length} caractères, 79 au plus)` : e.startsWith("$") ? t.dollar === !1 ? "commande $ refusée dans une tâche" : De.has(e) || /^\$J=[A-Z0-9.+-]+$/.test(e) ? null : /^\$\d+=-?\d+(\.\d+)?$/.test(e) ? t.settings ? null : "écriture de réglage refusée (allow-settings absent)" : "commande $ refusée" : /^[A-Z0-9.+-]+$/.test(e) ? /^[A-Z]/.test(e) ? null : "ligne G-code invalide" : "caractère hors G-code" : "ligne vide";
}
function I(e) {
	let t = (Math.round(e * 1e3) / 1e3).toFixed(3).replace(/\.?0+$/, "");
	return t === "-0" ? "0" : t;
}
function ke(e, t, n, r, i, a, o = .5) {
	let s, c;
	if (a.i == null && a.j == null && a.r != null) {
		let o = n - e, l = r - t, u = Math.hypot(o, l), d = Math.abs(a.r);
		if (u === 0 || u > 2 * d + 1e-6) return [[n, r]];
		let f = Math.sqrt(Math.max(0, d * d - u * u / 4)), p = (i ? -1 : 1) * (a.r < 0 ? -1 : 1);
		s = (e + n) / 2 - p * l * f / u, c = (t + r) / 2 + p * o * f / u;
	} else s = e + (a.i ?? 0), c = t + (a.j ?? 0);
	let l = Math.hypot(e - s, t - c);
	if (!(l > 1e-9)) return [[n, r]];
	let u = Math.atan2(t - c, e - s), d = Math.atan2(r - c, n - s), f = i ? u - d : d - u;
	for (; f <= 1e-9;) f += Math.PI * 2;
	let p = Math.min(3600, Math.max(1, Math.ceil(l * f / Math.max(.01, o)))), m = i ? -1 : 1, h = [];
	for (let e = 1; e < p; e++) {
		let t = u + m * f * e / p;
		h.push([s + l * Math.cos(t), c + l * Math.sin(t)]);
	}
	return h.push([n, r]), h;
}
function Ae(e, t = 3e3) {
	let n = 0, r = 0, i = !0, a = 0, o = 0, s = 0, c = !1, l = Infinity, u = Infinity, d = -Infinity, f = -Infinity, p = {
		lines: e.length,
		bbox: null,
		maxS: 0,
		burnMm: 0,
		travelMm: 0,
		estimateS: 0,
		hasM3: !1,
		relative: !1,
		inches: !1
	}, m = /([A-Z])([+-]?(?:\d+\.?\d*|\.\d+))/g;
	for (let h of e) {
		if (h.startsWith("$")) continue;
		let e = null, g = null, _ = null, v = null, y = null;
		m.lastIndex = 0;
		for (let t = m.exec(h); t; t = m.exec(h)) {
			let n = Number(t[2]);
			switch (t[1]) {
				case "I":
					_ = n;
					break;
				case "J":
					v = n;
					break;
				case "R":
					y = n;
					break;
				case "G":
					n === 0 || n === 1 || n === 2 || n === 3 ? a = n : n === 90 ? i = !0 : n === 91 ? (i = !1, p.relative = !0) : n === 20 && (p.inches = !0);
					break;
				case "M":
					n === 3 ? (p.hasM3 = !0, c = !0) : n === 4 ? c = !0 : n === 5 && (c = !1);
					break;
				case "X":
					e = n;
					break;
				case "Y":
					g = n;
					break;
				case "F":
					o = n;
					break;
				case "S": s = n, n > p.maxS && (p.maxS = n);
			}
		}
		let b = (a === 2 || a === 3) && (_ !== null || v !== null || y !== null);
		if (e === null && g === null && !b) continue;
		let x = e === null ? n : i ? e : n + e, S = g === null ? r : i ? g : r + g, C = Math.hypot(x - n, S - r);
		if (b) {
			C = 0;
			let e = n, t = r;
			for (let [i, o] of ke(n, r, x, S, a === 2, {
				i: _,
				j: v,
				r: y
			})) C += Math.hypot(i - e, o - t), e = i, t = o, l = Math.min(l, i), u = Math.min(u, o), d = Math.max(d, i), f = Math.max(f, o);
		}
		a !== 0 && c && s > 0 ? p.burnMm += C : p.travelMm += C, p.estimateS += C / (a === 0 ? t : o > 0 ? o : t) * 60, n = x, r = S, l = Math.min(l, n), u = Math.min(u, r), d = Math.max(d, n), f = Math.max(f, r);
	}
	return Number.isFinite(l) && (p.bbox = {
		x: l,
		y: u,
		w: d - l,
		h: f - u
	}), p.burnMm = Math.round(p.burnMm * 10) / 10, p.travelMm = Math.round(p.travelMm * 10) / 10, p.estimateS = Math.round(p.estimateS), p;
}
function je(e, t) {
	let n = typeof e == "string" ? e.split(/\r?\n/) : e, r = t.maxLines ?? 5e5, i = [], a = [], o = 0, s = 0;
	for (let e = 0; e < n.length; e++) {
		let c = Ee(String(n[e]));
		if (!c || c === "%") continue;
		let l = Oe(c, { dollar: !1 });
		if (l) return {
			lines: [],
			issues: a,
			error: `ligne ${e + 1} : ${l}`
		};
		if (t.tool === "laser" && /M0*3(?!\d)/.test(c) && (c = c.replace(/M0*3(?!\d)/g, "M4"), o++), t.maxS > 0 && (c = c.replace(/S([+-]?(?:\d+\.?\d*|\.\d+))/g, (e, n) => Number(n) <= t.maxS ? e : (s++, `S${I(t.maxS)}`))), i.push(c), i.length > r) return {
			lines: [],
			issues: a,
			error: `programme trop long (${r} lignes au plus)`
		};
	}
	return o && a.push(`M3 remplacé par M4 sur ${o} ligne(s) : le faisceau se coupe quand le mouvement s'arrête`), s && a.push(`puissance ramenée au plafond sur ${s} ligne(s)`), i.length ? {
		lines: i,
		issues: a,
		error: null
	} : {
		lines: [],
		issues: a,
		error: "programme vide"
	};
}
// src/addons/grbl/jobs.ts
var Me = /([A-Z])([+-]?(?:\d+\.?\d*|\.\d+))/g, Ne = 6e3;
function Pe(e, t = 1) {
	let n = Math.min(4, Math.max(1, Number(t) || 1)), r = ["M5"];
	for (let t of e) {
		let e = t.replace(/M0*[34](?!\d)/g, "M5").replace(/S[+-]?(?:\d+\.?\d*|\.\d+)/g, "");
		n !== 1 && (e = e.replace(/F([+-]?(?:\d+\.?\d*|\.\d+))/g, (e, t) => `F${I(Math.min(Ne, Number(t) * n))}`)), e = e.trim(), e && r.push(e);
	}
	return r;
}
function Fe(e, t) {
	let n = {
		abs: !0,
		inches: !1,
		motion: 0,
		feed: 0,
		s: 0,
		laser: "M5",
		x: 0,
		y: 0
	}, r = Math.max(0, Math.min(e.length, Math.floor(t)));
	for (let t = 0; t < r; t++) {
		let r = null, i = null;
		Me.lastIndex = 0;
		for (let a = Me.exec(e[t]); a; a = Me.exec(e[t])) {
			let e = Number(a[2]);
			switch (a[1]) {
				case "G":
					e >= 0 && e <= 3 ? n.motion = e : e === 90 ? n.abs = !0 : e === 91 ? n.abs = !1 : e === 20 ? n.inches = !0 : e === 21 && (n.inches = !1);
					break;
				case "M":
					e === 3 ? n.laser = "M3" : e === 4 ? n.laser = "M4" : e === 5 && (n.laser = "M5");
					break;
				case "X":
					r = e;
					break;
				case "Y":
					i = e;
					break;
				case "F":
					n.feed = e;
					break;
				case "S": n.s = e;
			}
		}
		r !== null && (n.x = n.abs ? r : n.x + r), i !== null && (n.y = n.abs ? i : n.y + i);
	}
	return n;
}
function Ie(e, t) {
	let n = Math.floor(Number(t));
	if (!Number.isFinite(n) || n <= 0) return {
		lines: e.slice(),
		preamble: 0,
		error: null
	};
	if (n >= e.length) return {
		lines: [],
		preamble: 0,
		error: `reprise impossible : ligne ${n} au-delà de la fin (${e.length} lignes)`
	};
	let r = Fe(e, n);
	if (!r.abs) return {
		lines: [],
		preamble: 0,
		error: "reprise impossible : programme en coordonnées relatives (G91)"
	};
	let i = [
		r.inches ? "G20" : "G21",
		"G90",
		"M5",
		`G0X${I(r.x)}Y${I(r.y)}`
	];
	return r.feed > 0 && i.push(`F${I(r.feed)}`), i.push(`S${I(r.s)}`), r.laser !== "M5" && i.push(r.laser), i.push(`G${r.motion}`), {
		lines: [...i, ...e.slice(n)],
		preamble: i.length,
		error: null
	};
}
function Le(e, t = 2e4, n = !1) {
	let r = [], i = 0, a = 0, o = !0, s = 0, c = 0, l = !1;
	for (let t of e) {
		let e = null, u = null;
		Me.lastIndex = 0;
		for (let n = Me.exec(t); n; n = Me.exec(t)) {
			let t = Number(n[2]);
			n[1] === "G" ? t >= 0 && t <= 3 ? s = t : t === 90 ? o = !0 : t === 91 && (o = !1) : n[1] === "M" ? t === 3 || t === 4 ? l = !0 : t === 5 && (l = !1) : n[1] === "S" ? c = t : n[1] === "X" ? e = t : n[1] === "Y" && (u = t);
		}
		if (e === null && u === null) continue;
		let d = e === null ? i : o ? e : i + e, f = u === null ? a : o ? u : a + u;
		s !== 0 && (n || l && c > 0) && r.push([i, a], [d, f]), i = d, a = f;
	}
	if (r.length <= t) return r;
	let u = r.length / t, d = [];
	for (let e = 0; e < t; e++) d.push(r[Math.floor(e * u)]);
	return d;
}
function Re(e) {
	let t = e.slice().sort((e, t) => e[0] - t[0] || e[1] - t[1]);
	if (t.length < 3) return t;
	let n = (e, t, n) => (t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]), r = [];
	for (let e of t) {
		for (; r.length >= 2 && n(r[r.length - 2], r[r.length - 1], e) <= 0;) r.pop();
		r.push(e);
	}
	let i = [];
	for (let e = t.length - 1; e >= 0; e--) {
		let r = t[e];
		for (; i.length >= 2 && n(i[i.length - 2], i[i.length - 1], r) <= 0;) i.pop();
		i.push(r);
	}
	return r.slice(0, -1).concat(i.slice(0, -1));
}
function ze(e, t) {
	let n = Le(e);
	if (n.length || (n = Le(e, 2e4, !0)), !n.length) return null;
	let r;
	if (t.shape === "hull") {
		if (r = Re(n), r.length < 3) return null;
	} else {
		let e = Infinity, t = Infinity, i = -Infinity, a = -Infinity;
		for (let [r, o] of n) e = Math.min(e, r), t = Math.min(t, o), i = Math.max(i, r), a = Math.max(a, o);
		r = [
			[e, t],
			[i, t],
			[i, a],
			[e, a]
		];
	}
	let i = Math.min(5, Math.max(1, Math.floor(Number(t.loops) || 1))), a = [
		"G90",
		"G21",
		"M5",
		`G0X${I(r[0][0])}Y${I(r[0][1])}`,
		t.sValue > 0 ? `M4S${I(t.sValue)}` : "M5",
		`G1F${I(t.feed)}`
	];
	for (let e = 0; e < i; e++) for (let e = 1; e <= r.length; e++) {
		let [t, n] = r[e % r.length];
		a.push(`G1X${I(t)}Y${I(n)}`);
	}
	return a;
}
var Be = 16;
function Ve(e) {
	return Math.max(0, Math.floor(e) - 16);
}
// src/shared/pipe/lines.ts
var He = class {
	constructor(e = 1024) {
		this.maxLength = e, this.pending = "", this.decoder = new TextDecoder("utf-8");
	}
	push(e) {
		this.pending += this.decoder.decode(e, { stream: !0 });
		let t = [];
		for (;;) {
			let e = this.pending.indexOf("\n");
			if (e < 0) break;
			let n = this.pending.slice(0, e).replace(/\r$/, "");
			this.pending = this.pending.slice(e + 1), n && t.push(n.slice(0, this.maxLength));
		}
		for (; this.pending.length > this.maxLength;) t.push(this.pending.slice(0, this.maxLength)), this.pending = this.pending.slice(this.maxLength);
		return t;
	}
	reset() {
		this.pending = "", this.decoder = new TextDecoder("utf-8");
	}
}, Ue = class {
	constructor(e, t, n = 1) {
		this.pipe = e, this.onMessage = t, this.timeScale = n, this.splitter = new He(256), this.inflight = [], this.used = 0, this.waiting = [], this.job = null, this.encoder = new TextEncoder(), this.closed = !1, this.off = e.onBytes((e) => {
			for (let t of this.splitter.push(e)) this.receive(t);
		});
	}
	close() {
		this.closed = !0, this.off(), this.reset("liaison fermée");
	}
	get busy() {
		return !!this.job;
	}
	get jobProgress() {
		return this.job ? {
			lines: this.job.lines.length,
			sent: this.job.next,
			acked: this.job.acked
		} : null;
	}
	realtime(e) {
		this.pipe.writeBytes(Uint8Array.of(e));
	}
	command(e, t = 1e4) {
		return this.closed || !this.pipe.pipeReady ? Promise.resolve({
			ok: !1,
			message: "machine non connectée",
			aborted: !0
		}) : new Promise((n) => {
			this.waiting.push({
				text: e,
				resolve: n,
				timeoutMs: t
			}), this.pump();
		});
	}
	startJob(e, t, n) {
		return this.job || this.closed ? !1 : (this.job = {
			lines: e,
			next: 0,
			acked: 0,
			stopped: !1,
			failed: null,
			onProgress: t,
			onEnd: n
		}, this.pump(), !0);
	}
	stopFeeding() {
		let e = this.job;
		e && (e.stopped = !0, this.inflight.some((e) => e.job) || (this.job = null, e.onEnd(e.failed ?? {
			line: e.acked + 1,
			message: "tâche arrêtée"
		})));
	}
	reset(e) {
		let t = {
			ok: !1,
			message: e,
			aborted: !0
		};
		for (let e of this.inflight) e.timer && clearTimeout(e.timer), e.resolve?.(t);
		this.inflight = [], this.used = 0;
		let n = this.waiting;
		this.waiting = [];
		for (let e of n) e.resolve(t);
		let r = this.job;
		this.job = null, r && r.onEnd(r.failed ?? {
			line: r.acked + 1,
			message: e
		});
	}
	receive(e) {
		let t = Te(e);
		t.type === "welcome" ? this.reset("machine réinitialisée") : (t.type === "ok" || t.type === "error") && this.acknowledge(t), this.onMessage(t, e);
	}
	acknowledge(e) {
		let t = this.inflight.shift();
		if (!t) return;
		this.used = Math.max(0, this.used - t.size), t.timer && clearTimeout(t.timer);
		let n = e.type === "ok" ? { ok: !0 } : {
			ok: !1,
			code: e.code,
			message: e.message
		};
		if (t.job && this.job) {
			let e = this.job;
			e.acked++, !n.ok && !e.failed && (e.failed = {
				line: e.acked,
				message: n.message
			}, e.stopped = !0), e.onProgress(e.acked, e.next), !this.inflight.some((e) => e.job) && (e.failed || e.stopped || e.acked >= e.lines.length) && (this.job = null, e.onEnd(e.failed ?? (e.acked >= e.lines.length ? null : {
				line: e.acked + 1,
				message: "tâche arrêtée"
			})));
		} else t.resolve?.(n);
		this.pump();
	}
	pump() {
		for (;;) {
			let e = this.waiting[0], t = !e && this.job && !this.job.stopped && this.job.next < this.job.lines.length ? this.job : null, n = e ? e.text : t ? t.lines[t.next] : null;
			if (n === null) return;
			let r = n.length + 1;
			if (this.used + r > 120 && this.inflight.length) return;
			let i = {
				size: r,
				job: !e
			};
			e ? (this.waiting.shift(), i.resolve = e.resolve, this.timeScale > 0 && e.timeoutMs > 0 && (i.timer = setTimeout(() => {
				let e = this.inflight.indexOf(i);
				e < 0 || (this.inflight.splice(e, 1), this.used = Math.max(0, this.used - i.size), i.resolve?.({
					ok: !1,
					message: "pas de réponse de la machine"
				}), this.pump());
			}, e.timeoutMs * this.timeScale))) : t && t.next++, this.inflight.push(i), this.used += r, this.pipe.writeBytes(this.encoder.encode(n + "\n")).then((e) => {
				!e && !this.closed && this.inflight.includes(i) && this.reset("transport déconnecté");
			});
		}
	}
}, We = {
	auto: {
		label: "GRBL",
		area: null,
		maxS: 1e3,
		homing: !1,
		tested: !1
	},
	"atomstack-a5-pro": {
		label: "Atomstack A5 Pro",
		area: [410, 400],
		maxS: 1e3,
		homing: !1,
		tested: !1
	}
};
function Ge(e) {
	return Object.prototype.hasOwnProperty.call(We, e) ? We[e] : null;
}
function Ke(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getGcode == "function" && typeof t.gcodeSeq == "number";
}
// src/addons/grbl/grbl.ts
var qe = "sonic-grbl", Je = 30, Ye = 4e7, Xe = 5, Ze = 2, Qe = 30, $e = 1e3, et = (e) => ({
	x: e[0],
	y: e[1],
	z: e[2]
}), tt = class extends pe {
	constructor(...e) {
		super(...e), this.transport = "", this.source = "", this.machine = "auto", this.tool = "laser", this.maxPower = 100, this.allowSettings = !1, this.pollMs = 250, this.timeScale = 1, this.feature = null, this.defaultCommand = "run", this.state = this.initial(), this.pipe = null, this.link = null, this.watch = null, this.transportKey = "", this.lastPoll = 0, this.wco = [
			0,
			0,
			0
		], this.welcome = null, this.stopping = !1, this.jobStart = 0, this.wakeLock = null, this.log = [], this.holdDone = !1, this.emergency = () => {
			this.state.pointer !== null && this.link?.realtime(ge.RESET);
			let e = this.link;
			e && e.busy && (e.stopFeeding(), e.realtime(ge.HOLD), e.realtime(ge.RESET), this.releaseWakeLock());
		}, this.pointerTimer = null;
	}
	initial() {
		let e = this.profile();
		return {
			status: "idle",
			error: null,
			supported: !0,
			allowed: "unknown",
			active: !1,
			connected: !1,
			firmware: null,
			machine: Ge(this.machine) ? this.machine : "auto",
			machineState: "unknown",
			alarm: null,
			pos: {
				x: 0,
				y: 0,
				z: 0
			},
			mpos: {
				x: 0,
				y: 0,
				z: 0
			},
			feed: 0,
			power: 0,
			area: e.area ? {
				x: e.area[0],
				y: e.area[1]
			} : null,
			maxS: e.maxS,
			laserMode: null,
			homing: null,
			settings: {},
			job: null,
			lastStop: null,
			pointer: null,
			jobs: 0,
			issues: [],
			console: []
		};
	}
	profile() {
		return Ge(this.machine) ?? We.auto;
	}
	commands() {
		return {
			run: (e) => this.runJob(e, e.dry === !0 ? "dry" : "job"),
			dryRun: (e) => this.runJob(e, "dry"),
			frame: (e) => this.runJob(e, "frame"),
			hold: () => this.hold(),
			resume: () => this.resume(),
			stop: () => this.stop(),
			jog: (e) => this.jog(e, !1),
			goto: (e) => this.jog(e, !0),
			jogCancel: () => this.realtime(ge.JOG_CANCEL),
			pointer: (e) => this.pointer(e),
			setOrigin: () => this.simple("G92X0Y0"),
			clearOrigin: () => this.simple("G92.1"),
			home: () => this.home(),
			unlock: () => this.simple("$X"),
			reset: () => this.reset(),
			refresh: () => this.refresh(),
			send: (e) => this.sendLine(e)
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.patch(this.initial()), this.watch = setInterval(() => this.tick(), 100), window.addEventListener("pagehide", this.emergency);
	}
	disconnectedCallback() {
		this.watch && clearInterval(this.watch), this.watch = null, window.removeEventListener("pagehide", this.emergency), this.emergency(), this.detach(), super.disconnectedCallback();
	}
	byId(e) {
		if (!e.startsWith("#")) return null;
		let t = e.slice(1);
		return this.getRootNode().getElementById?.(t) ?? document.getElementById(t);
	}
	tick() {
		let e = this.byId(this.transport), t = me(e) ? e : null, n = !!t?.pipeReady, r = `${t ? "1" : "0"}${n ? "1" : "0"}`;
		if (r !== this.transportKey || n && t !== this.pipe) {
			if (this.transportKey = r, n && t) this.attach(t);
			else {
				let e = !!this.state.job;
				this.detach(), this.patch({
					...this.initial(),
					jobs: this.state.jobs,
					error: this.transport && !t ? "transport introuvable (transport=\"#id\" d'un sonic-serial)" : e ? "transport déconnecté pendant la tâche" : null,
					status: e ? "error" : "idle"
				});
			}
			return;
		}
		if (!this.link || !this.state.connected) return;
		let i = performance.now();
		i - this.lastPoll >= Math.max(100, this.pollMs) && (this.lastPoll = i, this.link.realtime(ge.STATUS));
		let a = this.state.job;
		if (a?.running) {
			let e = Math.round((Date.now() - this.jobStart) / 1e3);
			e !== a.elapsedS && this.patch({ job: {
				...a,
				elapsedS: e
			} }, !1);
		}
	}
	detach() {
		let e = this.link;
		this.link = null, e?.close(), this.pipe = null, this.welcome = null, this.stopping = !1, this.releaseWakeLock();
	}
	wait(e) {
		return this.timeScale > 0 && e > 0 ? he(e * this.timeScale) : Promise.resolve();
	}
	async attach(e) {
		this.detach(), this.pipe = e, this.log = [], this.wco = [
			0,
			0,
			0
		];
		let t = new Ue(e, (e, t) => this.onMessage(e, t), this.timeScale);
		if (this.link = t, this.patch({
			...this.initial(),
			jobs: this.state.jobs,
			status: "requesting"
		}), await Promise.race([new Promise((e) => this.welcome = e), this.wait(2500)]), this.welcome = null, this.link !== t) return;
		let n = await this.command("$I", 3e3);
		if (!n.ok && n.aborted && this.link === t && e.pipeReady && (n = await this.command("$I", 3e3)), this.link !== t) return;
		if (!n.ok) {
			this.patch({
				status: "error",
				active: !1,
				connected: !1,
				error: "aucune réponse GRBL : vérifier que la machine est allumée et le débit du port (115200)"
			});
			return;
		}
		if (await this.command("$$", 5e3), this.link !== t) return;
		let r = [];
		this.machine !== "auto" && !Ge(this.machine) && r.push(`machine inconnue : ${this.machine} (connues : ${Object.keys(We).join(", ")})`), this.tool === "laser" && this.state.laserMode === !1 && r.push("mode laser désactivé ($32=0) : les tâches sont refusées, le faisceau ne se couperait pas à l'arrêt"), this.state.laserMode === null && r.push("réglages non lus : zone de travail et mode laser inconnus"), this.patch({
			status: "ready",
			active: !0,
			connected: !0,
			error: null,
			issues: r
		}), t.realtime(ge.STATUS), this.emit("sonic-grbl-ready", { firmware: this.state.firmware });
	}
	note(e) {
		this.log.push(e.slice(0, 120)), this.log.length > Je && this.log.splice(0, this.log.length - Je), this.patch({ console: [...this.log] }, !1);
	}
	command(e, t) {
		let n = this.link;
		return n ? (this.note(`> ${e}`), n.command(e, t)) : Promise.resolve({
			ok: !1,
			message: "machine non connectée",
			aborted: !0
		});
	}
	realtime(e) {
		return this.link ? (this.link.realtime(e), !0) : !1;
	}
	onMessage(e, t) {
		switch (e.type) {
			case "status":
				this.onReport(e.report);
				return;
			case "ok": return;
			case "welcome":
				this.note(`< ${t}`), this.patch({
					firmware: this.state.firmware ?? e.version,
					alarm: null
				}), this.welcome?.();
				return;
			case "alarm":
				this.note(`< ${t}`), this.link?.stopFeeding(), this.patch({
					alarm: {
						code: e.code,
						message: e.message
					},
					machineState: "Alarm"
				});
				return;
			case "setting":
				this.onSetting(e.id, e.value);
				return;
			case "info":
				this.note(`< ${t}`), e.tag === "VER" && this.patch({ firmware: e.text.split(":")[0] || this.state.firmware });
				return;
			case "error":
				this.link?.busy || this.note(`< ${t} (${e.message})`);
				return;
			default: this.note(`< ${t}`);
		}
	}
	onReport(e) {
		e.wco && (this.wco = e.wco), this.holdDone = e.state === "Hold" && (e.sub === 0 || e.sub === null);
		let t = e.mpos ?? (e.wpos ? [
			e.wpos[0] + this.wco[0],
			e.wpos[1] + this.wco[1],
			e.wpos[2] + this.wco[2]
		] : void 0), n = e.wpos ?? (e.mpos ? [
			e.mpos[0] - this.wco[0],
			e.mpos[1] - this.wco[1],
			e.mpos[2] - this.wco[2]
		] : void 0), r = (e) => [
			Math.round(e[0] * 1e3) / 1e3,
			Math.round(e[1] * 1e3) / 1e3,
			Math.round(e[2] * 1e3) / 1e3
		], i = { machineState: e.state };
		t && (i.mpos = et(r(t))), n && (i.pos = et(r(n))), e.feed !== void 0 && (i.feed = e.feed), e.power !== void 0 && (i.power = e.power), e.state === "Alarm" ? i.alarm = this.state.alarm ?? {
			code: 0,
			message: "machine en alarme : déverrouiller (unlock) ou prendre l'origine"
		} : this.state.alarm && (i.alarm = null);
		let a = this.state.job;
		if (a) {
			let t = e.state === "Hold";
			t !== a.paused && (i.job = {
				...a,
				paused: t
			});
		}
		this.patch(i, !1);
	}
	onSetting(e, t) {
		let n = {
			...this.state.settings,
			[String(e)]: t
		}, r = { settings: n }, i = this.profile();
		if (e === 30 && t > 0 && (r.maxS = t), e === 32 && (r.laserMode = t === 1), e === 22 && (r.homing = t === 1), (e === 130 || e === 131) && !i.area) {
			let e = n[130], t = n[131];
			e > 0 && t > 0 && (r.area = {
				x: e,
				y: t
			});
		}
		this.patch(r, !1);
	}
	ready() {
		return this.link && this.state.connected ? !0 : (this.patch({ error: "machine non connectée" }), !1);
	}
	idle(e) {
		return this.ready() ? !this.link?.busy || (this.patch({ error: `${e} impossible pendant une tâche` }), !1) : !1;
	}
	async simple(e) {
		if (!this.idle(e)) return !1;
		let t = await this.command(e);
		return this.patch({ error: t.ok ? null : `${e} : ${t.message}` }), t.ok;
	}
	async home() {
		if (!this.idle("prise d'origine")) return !1;
		if (this.state.homing !== !0) return this.patch({ error: "cette machine n'a pas de prise d'origine ($22=0) : placer la tête à la main puis setOrigin" }), !1;
		let e = await this.command("$H", 9e4);
		return this.patch({ error: e.ok ? null : `prise d'origine : ${e.message}` }), e.ok;
	}
	async refresh() {
		return this.idle("lecture des réglages") ? (await this.command("$$", 5e3)).ok : !1;
	}
	reset() {
		return this.link ? (this.link.stopFeeding(), this.link.realtime(ge.RESET), this.link.reset("machine réinitialisée"), !0) : !1;
	}
	hold() {
		return this.realtime(ge.HOLD);
	}
	resume() {
		return this.realtime(ge.RESUME);
	}
	async pointer(e) {
		if (e.on === !1 || e.on === "false" || e.on === 0 || e.on === "0") return this.pointerOff();
		if (!this.idle("pointeur")) return !1;
		if (this.tool !== "laser") return this.patch({ error: "pointeur : réservé au laser" }), !1;
		if (!this.gesture()) return this.patch({ error: "geste de l'utilisateur requis pour allumer le faisceau" }), !1;
		let t = Math.min(Ze, Math.max(.1, Number(e.power) || 1)), n = Math.min(Qe, Math.max(1, Number(e.seconds) || 15)), r = Math.max(1, Math.round(this.state.maxS * t / 100)), i = await this.command(`M3S${r}`), a = i.ok ? await this.command("G1F1000") : i;
		if (!i.ok || !a.ok) {
			await this.command("M5");
			let e = i.ok ? a : i;
			return this.patch({
				error: `pointeur : ${e.message ?? "refusé"}`,
				pointer: null
			}), !1;
		}
		return this.pointerTimer && clearTimeout(this.pointerTimer), this.pointerTimer = setTimeout(() => void this.pointerOff(), n * 1e3), this.patch({
			pointer: t,
			error: null
		}), !0;
	}
	async pointerOff() {
		return this.pointerTimer && clearTimeout(this.pointerTimer), this.pointerTimer = null, this.state.pointer === null || (this.patch({ pointer: null }), !this.link) || (await this.command("M5")).ok;
	}
	async jog(e, t) {
		if (await this.pointerOff(), !this.idle("déplacement manuel")) return !1;
		let n = (t) => e[t] !== void 0 && e[t] !== null && e[t] !== "" && Number.isFinite(Number(e[t]));
		if (!n("x") && !n("y")) return this.patch({ error: "jog : x ou y attendu, en mm" }), !1;
		let r = (e) => Math.min($e, Math.max(-1e3, e)), i = Math.min(this.state.settings[110] || 6e3, this.state.settings[111] || 6e3), a = Math.min(i, Math.max(10, n("feed") ? Number(e.feed) : 2e3)), o = `$J=${t ? "G90" : "G91"}G21`;
		n("x") && (o += `X${I(r(Number(e.x)))}`), n("y") && (o += `Y${I(r(Number(e.y)))}`), o += `F${I(a)}`;
		let s = await this.command(o);
		return this.patch({ error: s.ok ? null : `déplacement : ${s.message}` }), s.ok;
	}
	async sendLine(e) {
		if (!this.idle("commande")) return !1;
		let t = Ee(typeof e.line == "string" ? e.line : ""), n = Oe(t, { settings: this.allowSettings });
		if (n) return this.patch({ error: `send : ${n}` }), !1;
		this.tool === "laser" && !t.startsWith("$") && (t = t.replace(/M0*3(?!\d)/g, "M4"));
		let r = await this.command(t);
		return this.patch({ error: r.ok ? null : `${t} : ${r.message}` }), r.ok;
	}
	gesture() {
		let e = navigator.userActivation;
		return !e || e.isActive;
	}
	program(e) {
		if (typeof e.gcode == "string") return e.gcode.length <= Ye ? e.gcode : null;
		let t = this.byId(this.source);
		return Ke(t) ? t.getGcode() : null;
	}
	async runJob(e, t) {
		if (await this.pointerOff(), !this.idle(t === "frame" ? "cadrage" : t === "dry" ? "essai à vide" : "lancement")) return !1;
		let n = this.link, r = (e) => (this.patch({ error: e }), !1);
		if (this.state.machineState !== "Idle") return r(`machine pas au repos (${this.state.machineState}) : attendre, ou déverrouiller après une alarme`);
		let i = this.tool !== "pen";
		if (i && t === "job" && this.state.laserMode === !1) return r("mode laser désactivé ($32=0) : tâche refusée, le faisceau ne se couperait pas à l'arrêt");
		let a = this.program(e);
		if (!a) return r(this.source || typeof e.gcode == "string" ? "programme vide ou pas encore prêt" : "aucun programme : source=\"#id\" d'un sonic-gcode, ou run {gcode}");
		let o = this.maxPower > 0 && this.maxPower < 100 ? Math.round(this.state.maxS * this.maxPower / 100) : 0, s = je(a, {
			tool: i ? "laser" : "pen",
			maxS: o
		});
		if (s.error) return r(s.error);
		let c = Ae(s.lines), l = [...s.issues];
		c.inches && l.push("programme en pouces (G20)"), c.maxS > this.state.maxS && l.push(`puissance S${c.maxS} au-dessus de la pleine puissance de la machine (S${this.state.maxS})`);
		let u = this.state.area;
		if (c.bbox && u && !c.relative) {
			let e = c.bbox;
			if (e.w > u.x + .01 || e.h > u.y + .01 || e.x + e.w > u.x + .01 || e.y + e.h > u.y + .01) {
				let t = `programme hors de la zone de travail (jusqu'à X${I(e.x + e.w)} Y${I(e.y + e.h)} pour ${u.x} × ${u.y} mm)`;
				if (this.profile().area) return r(t);
				l.push(t);
			} else (e.x < -.01 || e.y < -.01) && l.push("coordonnées négatives : le programme sort de la zone si l'origine est au coin de la machine");
		}
		let d = s.lines, f = 0, p = 0;
		if (t === "frame") {
			if (!c.bbox || c.relative) return r("cadrage impossible : programme sans emprise connue (coordonnées relatives)");
			let t = Math.min(Xe, Math.max(0, Number(e.power) || 0)), n = Math.min(6e3, Math.max(100, Number(e.feed) || 3e3)), a = i && t > 0, o = ze(s.lines, {
				shape: e.shape === "hull" ? "hull" : "box",
				feed: n,
				sValue: a ? this.state.maxS * t / 100 : 0,
				loops: Number(e.loops) || 1
			});
			if (!o) return r("cadrage impossible : rien à graver dans ce programme");
			if (d = o, a && !this.gesture()) return r("geste de l'utilisateur requis pour allumer le faisceau");
		} else {
			if (!this.gesture()) return r(`geste de l'utilisateur requis pour lancer ${t === "dry" ? "un essai" : "une tâche"}`);
			if (e.from !== void 0 && e.from !== null && e.from !== "") {
				let t = Ie(s.lines, Number(e.from));
				if (t.error) return r(t.error);
				f = Math.max(0, Math.floor(Number(e.from)) || 0), p = t.preamble, d = t.lines;
			}
			if (t === "dry") {
				let t = d.length;
				d = Pe(d, Number(e.speed) || 1), p += d.length - t;
			}
		}
		d = [
			...d,
			"M5",
			"G4P0.01"
		], this.stopping = !1, this.jobStart = Date.now();
		let m = s.lines.length, h = t === "frame" ? 1 : Math.max(0, (m - f) / m), g = {
			kind: t,
			from: f,
			total: m,
			line: f,
			lines: d.length,
			sent: 0,
			acked: 0,
			progress: 0,
			running: !0,
			paused: !1,
			elapsedS: 0,
			estimateS: t === "frame" ? 0 : Math.round(c.estimateS * h),
			bbox: c.bbox
		};
		return this.patch({
			job: g,
			error: null,
			issues: l
		}), this.requestWakeLock(), n.startJob(d, (e, t) => {
			let n = this.state.job;
			if (n) {
				let r = n.kind === "frame" ? 0 : Math.min(n.total, Math.max(n.from, n.from + e - p));
				this.patch({ job: {
					...n,
					acked: e,
					sent: t,
					line: r,
					progress: Math.round(e / n.lines * 1e3) / 1e3
				} }, !1);
			}
		}, (e) => void this.onJobEnd(n, t, e)) ? (this.emit("sonic-grbl-start", {
			kind: t,
			lines: d.length
		}), !0) : (this.patch({ job: null }), r("tâche déjà en cours"));
	}
	stopNote(e) {
		let t = this.state.job;
		return !t || t.kind === "frame" ? this.state.lastStop : {
			kind: t.kind,
			line: t.line,
			resumeAt: Math.max(t.from, Ve(t.line)),
			total: t.total,
			reason: e
		};
	}
	async onJobEnd(e, t, n) {
		if (this.link !== e || (this.releaseWakeLock(), this.stopping)) return;
		if (!n) {
			this.patch({
				job: null,
				lastStop: t === "job" ? null : this.state.lastStop,
				jobs: this.state.jobs + +(t === "job"),
				error: null
			}), this.emit("sonic-grbl-done", { kind: t });
			return;
		}
		let r = this.state.alarm, i = this.stopNote(r ? r.message : n.message);
		if (await this.halt(e), this.link !== e) return;
		let a = r ? `tâche interrompue : ${r.message}` : `tâche interrompue à la ligne ${n.line} : ${n.message}`;
		this.patch({
			job: null,
			lastStop: i,
			error: a
		}), this.emit("sonic-grbl-error", {
			kind: t,
			line: n.line,
			message: n.message
		});
	}
	async halt(e) {
		e.stopFeeding(), e.realtime(ge.HOLD);
		for (let t = 0; t < 40 && this.link === e; t++) {
			let t = this.state.machineState;
			if (t === "Idle" || t === "Alarm" || t === "Hold" && this.holdDone) break;
			e.realtime(ge.STATUS), await this.wait(100), this.timeScale <= 0 && await Promise.resolve();
		}
		this.link === e && (e.realtime(ge.RESET), e.reset("tâche arrêtée"));
	}
	async stop() {
		let e = this.link;
		if (!e) return !1;
		if (!e.busy) return e.realtime(ge.JOG_CANCEL), await this.pointerOff(), !0;
		this.stopping = !0;
		let t = this.stopNote("arrêt demandé");
		return await this.halt(e), this.stopping = !1, this.link === e && (this.releaseWakeLock(), this.patch({
			job: null,
			lastStop: t,
			error: null
		}), this.emit("sonic-grbl-stop", {}), !0);
	}
	async requestWakeLock() {
		let e = navigator.wakeLock;
		if (e && !this.wakeLock) try {
			let t = await e.request("screen");
			this.state.job ? this.wakeLock = t : t.release().catch(() => void 0);
		} catch {}
	}
	releaseWakeLock() {
		let e = this.wakeLock;
		this.wakeLock = null, e?.release().catch(() => void 0);
	}
};
F([s({ type: String })], tt.prototype, "transport", void 0), F([s({ type: String })], tt.prototype, "source", void 0), F([s({ type: String })], tt.prototype, "machine", void 0), F([s({ type: String })], tt.prototype, "tool", void 0), F([s({
	type: Number,
	attribute: "max-power"
})], tt.prototype, "maxPower", void 0), F([s({
	type: Boolean,
	attribute: "allow-settings"
})], tt.prototype, "allowSettings", void 0), F([s({
	type: Number,
	attribute: "poll-ms"
})], tt.prototype, "pollMs", void 0), F([s({
	type: Number,
	attribute: "time-scale"
})], tt.prototype, "timeScale", void 0), tt = F([o(qe)], tt);
// src/shared/mediaRef.ts
function nt(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getFrameCanvas == "function" && typeof t.frameSeq == "number";
}
// src/shared/raster1bit.ts
var rt = [
	"threshold",
	"floyd",
	"atkinson",
	"bayer",
	"jarvis",
	"stucki",
	"burkes",
	"sierra",
	"sierra-lite",
	"random",
	"adaptive"
];
function it(e, t, n) {
	let r = new Float32Array(t * n);
	for (let t = 0, n = 0; t < r.length; t++, n += 4) {
		let i = e[n + 3] / 255, a = .299 * e[n] + .587 * e[n + 1] + .114 * e[n + 2];
		r[t] = a * i + 255 * (1 - i);
	}
	return r;
}
var at = [
	0,
	8,
	2,
	10,
	12,
	4,
	14,
	6,
	3,
	11,
	1,
	9,
	15,
	7,
	13,
	5
], ot = (e, t) => t.map(([t, n, r]) => [
	t,
	n,
	r / e
]), st = {
	floyd: ot(16, [
		[
			1,
			0,
			7
		],
		[
			-1,
			1,
			3
		],
		[
			0,
			1,
			5
		],
		[
			1,
			1,
			1
		]
	]),
	atkinson: ot(8, [
		[
			1,
			0,
			1
		],
		[
			2,
			0,
			1
		],
		[
			-1,
			1,
			1
		],
		[
			0,
			1,
			1
		],
		[
			1,
			1,
			1
		],
		[
			0,
			2,
			1
		]
	]),
	jarvis: ot(48, [
		[
			1,
			0,
			7
		],
		[
			2,
			0,
			5
		],
		[
			-2,
			1,
			3
		],
		[
			-1,
			1,
			5
		],
		[
			0,
			1,
			7
		],
		[
			1,
			1,
			5
		],
		[
			2,
			1,
			3
		],
		[
			-2,
			2,
			1
		],
		[
			-1,
			2,
			3
		],
		[
			0,
			2,
			5
		],
		[
			1,
			2,
			3
		],
		[
			2,
			2,
			1
		]
	]),
	stucki: ot(42, [
		[
			1,
			0,
			8
		],
		[
			2,
			0,
			4
		],
		[
			-2,
			1,
			2
		],
		[
			-1,
			1,
			4
		],
		[
			0,
			1,
			8
		],
		[
			1,
			1,
			4
		],
		[
			2,
			1,
			2
		],
		[
			-2,
			2,
			1
		],
		[
			-1,
			2,
			2
		],
		[
			0,
			2,
			4
		],
		[
			1,
			2,
			2
		],
		[
			2,
			2,
			1
		]
	]),
	burkes: ot(32, [
		[
			1,
			0,
			8
		],
		[
			2,
			0,
			4
		],
		[
			-2,
			1,
			2
		],
		[
			-1,
			1,
			4
		],
		[
			0,
			1,
			8
		],
		[
			1,
			1,
			4
		],
		[
			2,
			1,
			2
		]
	]),
	sierra: ot(32, [
		[
			1,
			0,
			5
		],
		[
			2,
			0,
			3
		],
		[
			-2,
			1,
			2
		],
		[
			-1,
			1,
			4
		],
		[
			0,
			1,
			5
		],
		[
			1,
			1,
			4
		],
		[
			2,
			1,
			2
		],
		[
			-1,
			2,
			2
		],
		[
			0,
			2,
			3
		],
		[
			1,
			2,
			2
		]
	]),
	"sierra-lite": ot(4, [
		[
			1,
			0,
			2
		],
		[
			-1,
			1,
			1
		],
		[
			0,
			1,
			1
		]
	])
};
function ct(e, t, n, r) {
	let i = Math.max(0, Math.round(r));
	if (!i) return Float32Array.from(e);
	let a = (e, t) => e < 0 ? 0 : e >= t ? t - 1 : e, o = new Float32Array(e.length), s = new Float32Array(e.length), c = i * 2 + 1;
	for (let r = 0; r < n; r++) {
		let n = r * t, s = 0;
		for (let r = -i; r <= i; r++) s += e[n + a(r, t)];
		for (let r = 0; r < t; r++) o[n + r] = s / c, s += e[n + a(r + i + 1, t)] - e[n + a(r - i, t)];
	}
	for (let e = 0; e < t; e++) {
		let r = 0;
		for (let s = -i; s <= i; s++) r += o[a(s, n) * t + e];
		for (let l = 0; l < n; l++) s[l * t + e] = r / c, r += o[a(l + i + 1, n) * t + e] - o[a(l - i, n) * t + e];
	}
	return s;
}
function lt(e, t, n, r = "threshold", i = 128) {
	let a = new Uint8Array(t * n), o = Math.min(255, Math.max(0, i));
	if (r === "bayer") {
		for (let r = 0; r < n; r++) for (let n = 0; n < t; n++) {
			let i = ((at[(r & 3) * 4 + (n & 3)] + .5) / 16 - .5) * 255 + o;
			a[r * t + n] = +(e[r * t + n] < i);
		}
		return {
			width: t,
			height: n,
			bits: a
		};
	}
	if (r === "random") {
		let r = 2654435769;
		for (let t = 0; t < a.length; t++) {
			r = r + 1831565813 >>> 0;
			let n = Math.imul(r ^ r >>> 15, r | 1);
			n ^= n + Math.imul(n ^ n >>> 7, n | 61);
			let i = (((n ^ n >>> 14) >>> 0) / 4294967296 - .5) * 255 + o;
			a[t] = +(e[t] < i);
		}
		return {
			width: t,
			height: n,
			bits: a
		};
	}
	if (r === "adaptive") {
		let r = ct(e, t, n, Math.max(3, Math.round(Math.max(t, n) / 40))), i = 10 + (o - 128) * .25;
		for (let t = 0; t < a.length; t++) a[t] = +(e[t] < r[t] - i);
		return {
			width: t,
			height: n,
			bits: a
		};
	}
	let s = st[r];
	if (s) {
		let r = Float32Array.from(e);
		for (let e = 0; e < n; e++) for (let i = 0; i < t; i++) {
			let c = e * t + i, l = r[c], u = l < o;
			a[c] = +!!u;
			let d = l - (u ? 0 : 255);
			for (let [a, o, c] of s) {
				let s = i + a, l = e + o;
				s >= 0 && s < t && l < n && (r[l * t + s] += d * c);
			}
		}
		return {
			width: t,
			height: n,
			bits: a
		};
	}
	for (let t = 0; t < a.length; t++) a[t] = +(e[t] < o);
	return {
		width: t,
		height: n,
		bits: a
	};
}
// src/shared/frame-geometry.ts
var ut = (e) => !!e && typeof e.frameToClient == "function";
function dt(e, t) {
	if (ut(e)) return e.frameToClient();
	if (!(t.width > 0 && t.height > 0)) return null;
	let n = t.isConnected && t.getBoundingClientRect ? t.getBoundingClientRect() : e.getBoundingClientRect();
	return n.width > 0 && n.height > 0 ? [
		n.width / t.width,
		0,
		0,
		n.height / t.height,
		n.left,
		n.top
	] : null;
}
// src/addons/vector/geometry.ts
function ft(e) {
	let t = 0;
	for (let n = 0, r = e.length; n < r; n++) {
		let [i, a] = e[n], [o, s] = e[(n + 1) % r];
		t += i * s - o * a;
	}
	return t / 2;
}
var pt = (e) => Math.abs(ft(e));
function mt(e) {
	return e.reduce((e, t, n) => e + (n === 0 ? pt(t) : -pt(t)), 0);
}
var ht = (e) => e.reduce((e, t) => e + mt(t), 0);
function gt(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let [a, o] of e) a < t && (t = a), a > r && (r = a), o < n && (n = o), o > i && (i = o);
	return Number.isFinite(t) ? {
		x: t,
		y: n,
		w: r - t,
		h: i - n
	} : {
		x: 0,
		y: 0,
		w: 0,
		h: 0
	};
}
function _t(e) {
	let t = [];
	for (let n of e) n[0] && t.push(...n[0]);
	return gt(t);
}
var vt = (e, t) => e.x <= t.x + t.w && e.x + e.w >= t.x && e.y <= t.y + t.h && e.y + e.h >= t.y;
function yt(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
function bt(e, t = 1e-9) {
	let n = [];
	for (let r of e) {
		let e = n[n.length - 1];
		(!e || Math.abs(e[0] - r[0]) > t || Math.abs(e[1] - r[1]) > t) && n.push(r);
	}
	for (; n.length > 1 && Math.abs(n[0][0] - n[n.length - 1][0]) <= t && Math.abs(n[0][1] - n[n.length - 1][1]) <= t;) n.pop();
	return n;
}
function xt(e) {
	let t = e.map((e) => bt(e)).filter((e) => e.length >= 3 && pt(e) > 1e-12), n = t.map((e, t) => ({
		r: e,
		i: t,
		a: pt(e)
	})).sort((e, t) => t.a - e.a), r = Array(t.length).fill(-1), i = Array(t.length).fill(0);
	for (let e = 0; e < n.length; e++) {
		let t = n[e], a = -1;
		for (let r = e - 1; r >= 0; r--) yt(t.r[0], n[r].r) && (a === -1 || n[r].a < n[a].a) && (a = r);
		a >= 0 && (r[t.i] = n[a].i, i[t.i] = i[n[a].i] + 1);
	}
	let a = /* @__PURE__ */ new Map();
	for (let { r: e, i: t } of n) i[t] % 2 == 0 && a.set(t, [e]);
	for (let { r: e, i: t } of n) i[t] % 2 == 1 && a.get(r[t])?.push(e);
	return [...a.values()];
}
// src/addons/vector/svgpath.ts
var St = /* @__PURE__ */ oe((/* @__PURE__ */ ie(((e, t, n) => {
	(function(n, r) {
		typeof e == "object" && t !== void 0 ? t.exports = r() : typeof define == "function" && define.amd ? define(r) : (n = typeof globalThis < "u" ? globalThis : n || self, n.polygonClipping = r());
	})(n, (function() {
		function e(e, t) {
			var n = {
				label: 0,
				sent: function() {
					if (a[0] & 1) throw a[1];
					return a[1];
				},
				trys: [],
				ops: []
			}, r, i, a, o = {
				next: s(0),
				throw: s(1),
				return: s(2)
			};
			return typeof Symbol == "function" && (o[Symbol.iterator] = function() {
				return this;
			}), o;
			function s(e) {
				return function(t) {
					return c([e, t]);
				};
			}
			function c(o) {
				if (r) throw TypeError("Generator is already executing.");
				for (; n;) try {
					if (r = 1, i && (a = o[0] & 2 ? i.return : o[0] ? i.throw || ((a = i.return) && a.call(i), 0) : i.next) && !(a = a.call(i, o[1])).done) return a;
					switch (i = 0, a && (o = [o[0] & 2, a.value]), o[0]) {
						case 0:
						case 1:
							a = o;
							break;
						case 4: return n.label++, {
							value: o[1],
							done: !1
						};
						case 5:
							n.label++, i = o[1], o = [0];
							continue;
						case 7:
							o = n.ops.pop(), n.trys.pop();
							continue;
						default:
							if (a = n.trys, !(a = a.length > 0 && a[a.length - 1]) && (o[0] === 6 || o[0] === 2)) {
								n = 0;
								continue;
							}
							if (o[0] === 3 && (!a || o[1] > a[0] && o[1] < a[3])) {
								n.label = o[1];
								break;
							}
							if (o[0] === 6 && n.label < a[1]) {
								n.label = a[1], a = o;
								break;
							}
							if (a && n.label < a[2]) {
								n.label = a[2], n.ops.push(o);
								break;
							}
							a[2] && n.ops.pop(), n.trys.pop();
							continue;
					}
					o = t.call(e, n);
				} catch (e) {
					o = [6, e], i = 0;
				} finally {
					r = a = 0;
				}
				if (o[0] & 5) throw o[1];
				return {
					value: o[0] ? o[1] : void 0,
					done: !0
				};
			}
		}
		var t = function() {
			function e(e, t) {
				this.next = null, this.key = e, this.data = t, this.left = null, this.right = null;
			}
			return e;
		}();
		function n(e, t) {
			return e > t ? 1 : e < t ? -1 : 0;
		}
		function r(e, n, r) {
			for (var i = new t(null, null), a = i, o = i;;) {
				var s = r(e, n.key);
				if (s < 0) {
					if (n.left === null) break;
					if (r(e, n.left.key) < 0) {
						var c = n.left;
						if (n.left = c.right, c.right = n, n = c, n.left === null) break;
					}
					o.left = n, o = n, n = n.left;
				} else if (s > 0) {
					if (n.right === null) break;
					if (r(e, n.right.key) > 0) {
						var c = n.right;
						if (n.right = c.left, c.left = n, n = c, n.right === null) break;
					}
					a.right = n, a = n, n = n.right;
				} else break;
			}
			return a.right = n.left, o.left = n.right, n.left = i.right, n.right = i.left, n;
		}
		function i(e, n, i, a) {
			var o = new t(e, n);
			if (i === null) return o.left = o.right = null, o;
			i = r(e, i, a);
			var s = a(e, i.key);
			return s < 0 ? (o.left = i.left, o.right = i, i.left = null) : s >= 0 && (o.right = i.right, o.left = i, i.right = null), o;
		}
		function a(e, t, n) {
			var i = null, a = null;
			if (t) {
				t = r(e, t, n);
				var o = n(t.key, e);
				o === 0 ? (i = t.left, a = t.right) : o < 0 ? (a = t.right, t.right = null, i = t) : (i = t.left, t.left = null, a = t);
			}
			return {
				left: i,
				right: a
			};
		}
		function o(e, t, n) {
			return t === null ? e : (e === null || (t = r(e.key, t, n), t.left = e), t);
		}
		function s(e, t, n, r, i) {
			if (e) {
				r("" + t + (n ? "└── " : "├── ") + i(e) + "\n");
				var a = t + (n ? "    " : "│   ");
				e.left && s(e.left, a, !1, r, i), e.right && s(e.right, a, !0, r, i);
			}
		}
		var c = function() {
			function c(e) {
				e === void 0 && (e = n), this._root = null, this._size = 0, this._comparator = e;
			}
			return c.prototype.insert = function(e, t) {
				return this._size++, this._root = i(e, t, this._root, this._comparator);
			}, c.prototype.add = function(e, n) {
				var i = new t(e, n);
				this._root === null && (i.left = i.right = null, this._size++, this._root = i);
				var a = this._comparator, o = r(e, this._root, a), s = a(e, o.key);
				return s === 0 ? this._root = o : (s < 0 ? (i.left = o.left, i.right = o, o.left = null) : s > 0 && (i.right = o.right, i.left = o, o.right = null), this._size++, this._root = i), this._root;
			}, c.prototype.remove = function(e) {
				this._root = this._remove(e, this._root, this._comparator);
			}, c.prototype._remove = function(e, t, n) {
				var i;
				return t === null ? null : (t = r(e, t, n), n(e, t.key) === 0 ? (t.left === null ? i = t.right : (i = r(e, t.left, n), i.right = t.right), this._size--, i) : t);
			}, c.prototype.pop = function() {
				var e = this._root;
				if (e) {
					for (; e.left;) e = e.left;
					return this._root = r(e.key, this._root, this._comparator), this._root = this._remove(e.key, this._root, this._comparator), {
						key: e.key,
						data: e.data
					};
				}
				return null;
			}, c.prototype.findStatic = function(e) {
				for (var t = this._root, n = this._comparator; t;) {
					var r = n(e, t.key);
					if (r === 0) return t;
					t = r < 0 ? t.left : t.right;
				}
				return null;
			}, c.prototype.find = function(e) {
				return this._root && (this._root = r(e, this._root, this._comparator), this._comparator(e, this._root.key) !== 0) ? null : this._root;
			}, c.prototype.contains = function(e) {
				for (var t = this._root, n = this._comparator; t;) {
					var r = n(e, t.key);
					if (r === 0) return !0;
					t = r < 0 ? t.left : t.right;
				}
				return !1;
			}, c.prototype.forEach = function(e, t) {
				for (var n = this._root, r = [], i = !1; !i;) n === null ? r.length === 0 ? i = !0 : (n = r.pop(), e.call(t, n), n = n.right) : (r.push(n), n = n.left);
				return this;
			}, c.prototype.range = function(e, t, n, r) {
				for (var i = [], a = this._comparator, o = this._root, s; i.length !== 0 || o;) if (o) i.push(o), o = o.left;
				else {
					if (o = i.pop(), s = a(o.key, t), s > 0) break;
					if (a(o.key, e) >= 0 && n.call(r, o)) return this;
					o = o.right;
				}
				return this;
			}, c.prototype.keys = function() {
				var e = [];
				return this.forEach(function(t) {
					var n = t.key;
					return e.push(n);
				}), e;
			}, c.prototype.values = function() {
				var e = [];
				return this.forEach(function(t) {
					var n = t.data;
					return e.push(n);
				}), e;
			}, c.prototype.min = function() {
				return this._root ? this.minNode(this._root).key : null;
			}, c.prototype.max = function() {
				return this._root ? this.maxNode(this._root).key : null;
			}, c.prototype.minNode = function(e) {
				if (e === void 0 && (e = this._root), e) for (; e.left;) e = e.left;
				return e;
			}, c.prototype.maxNode = function(e) {
				if (e === void 0 && (e = this._root), e) for (; e.right;) e = e.right;
				return e;
			}, c.prototype.at = function(e) {
				for (var t = this._root, n = !1, r = 0, i = []; !n;) if (t) i.push(t), t = t.left;
				else if (i.length > 0) {
					if (t = i.pop(), r === e) return t;
					r++, t = t.right;
				} else n = !0;
				return null;
			}, c.prototype.next = function(e) {
				var t = this._root, n = null;
				if (e.right) {
					for (n = e.right; n.left;) n = n.left;
					return n;
				}
				for (var r = this._comparator; t;) {
					var i = r(e.key, t.key);
					if (i === 0) break;
					i < 0 ? (n = t, t = t.left) : t = t.right;
				}
				return n;
			}, c.prototype.prev = function(e) {
				var t = this._root, n = null;
				if (e.left !== null) {
					for (n = e.left; n.right;) n = n.right;
					return n;
				}
				for (var r = this._comparator; t;) {
					var i = r(e.key, t.key);
					if (i === 0) break;
					i < 0 ? t = t.left : (n = t, t = t.right);
				}
				return n;
			}, c.prototype.clear = function() {
				return this._root = null, this._size = 0, this;
			}, c.prototype.toList = function() {
				return d(this._root);
			}, c.prototype.load = function(e, t, n) {
				t === void 0 && (t = []), n === void 0 && (n = !1);
				var r = e.length, i = this._comparator;
				if (n && m(e, t, 0, r - 1, i), this._root === null) this._root = l(e, t, 0, r), this._size = r;
				else {
					var a = p(this.toList(), u(e, t), i);
					r = this._size + r, this._root = f({ head: a }, 0, r);
				}
				return this;
			}, c.prototype.isEmpty = function() {
				return this._root === null;
			}, Object.defineProperty(c.prototype, "size", {
				get: function() {
					return this._size;
				},
				enumerable: !0,
				configurable: !0
			}), Object.defineProperty(c.prototype, "root", {
				get: function() {
					return this._root;
				},
				enumerable: !0,
				configurable: !0
			}), c.prototype.toString = function(e) {
				e === void 0 && (e = function(e) {
					return String(e.key);
				});
				var t = [];
				return s(this._root, "", !0, function(e) {
					return t.push(e);
				}, e), t.join("");
			}, c.prototype.update = function(e, t, n) {
				var r = this._comparator, s = a(e, this._root, r), c = s.left, l = s.right;
				r(e, t) < 0 ? l = i(t, n, l, r) : c = i(t, n, c, r), this._root = o(c, l, r);
			}, c.prototype.split = function(e) {
				return a(e, this._root, this._comparator);
			}, c.prototype[Symbol.iterator] = function() {
				var t, n, r;
				return e(this, function(e) {
					switch (e.label) {
						case 0: t = this._root, n = [], r = !1, e.label = 1;
						case 1: return r ? [3, 6] : t === null ? [3, 2] : (n.push(t), t = t.left, [3, 5]);
						case 2: return n.length === 0 ? [3, 4] : (t = n.pop(), [4, t]);
						case 3: return e.sent(), t = t.right, [3, 5];
						case 4: r = !0, e.label = 5;
						case 5: return [3, 1];
						case 6: return [2];
					}
				});
			}, c;
		}();
		function l(e, n, r, i) {
			var a = i - r;
			if (a > 0) {
				var o = r + Math.floor(a / 2), s = e[o], c = n[o], u = new t(s, c);
				return u.left = l(e, n, r, o), u.right = l(e, n, o + 1, i), u;
			}
			return null;
		}
		function u(e, n) {
			for (var r = new t(null, null), i = r, a = 0; a < e.length; a++) i = i.next = new t(e[a], n[a]);
			return i.next = null, r.next;
		}
		function d(e) {
			for (var n = e, r = [], i = !1, a = new t(null, null), o = a; !i;) n ? (r.push(n), n = n.left) : r.length > 0 ? (n = o = o.next = r.pop(), n = n.right) : i = !0;
			return o.next = null, a.next;
		}
		function f(e, t, n) {
			var r = n - t;
			if (r > 0) {
				var i = t + Math.floor(r / 2), a = f(e, t, i), o = e.head;
				return o.left = a, e.head = e.head.next, o.right = f(e, i + 1, n), o;
			}
			return null;
		}
		function p(e, n, r) {
			for (var i = new t(null, null), a = i, o = e, s = n; o !== null && s !== null;) r(o.key, s.key) < 0 ? (a.next = o, o = o.next) : (a.next = s, s = s.next), a = a.next;
			return o === null ? s !== null && (a.next = s) : a.next = o, i.next;
		}
		function m(e, t, n, r, i) {
			if (!(n >= r)) {
				for (var a = e[n + r >> 1], o = n - 1, s = r + 1;;) {
					do
						o++;
					while (i(e[o], a) < 0);
					do
						s--;
					while (i(e[s], a) > 0);
					if (o >= s) break;
					var c = e[o];
					e[o] = e[s], e[s] = c, c = t[o], t[o] = t[s], t[s] = c;
				}
				m(e, t, n, s, i), m(e, t, s + 1, r, i);
			}
		}
		let h = (e, t) => e.ll.x <= t.x && t.x <= e.ur.x && e.ll.y <= t.y && t.y <= e.ur.y, g = (e, t) => {
			if (t.ur.x < e.ll.x || e.ur.x < t.ll.x || t.ur.y < e.ll.y || e.ur.y < t.ll.y) return null;
			let n = e.ll.x < t.ll.x ? t.ll.x : e.ll.x, r = e.ur.x < t.ur.x ? e.ur.x : t.ur.x, i = e.ll.y < t.ll.y ? t.ll.y : e.ll.y, a = e.ur.y < t.ur.y ? e.ur.y : t.ur.y;
			return {
				ll: {
					x: n,
					y: i
				},
				ur: {
					x: r,
					y: a
				}
			};
		}, _ = 2 ** -52;
		_ === void 0 && (_ = 2 ** -52);
		let v = _ * _, y = (e, t) => {
			if (-_ < e && e < _ && -_ < t && t < _) return 0;
			let n = e - t;
			return n * n < v * e * t ? 0 : e < t ? -1 : 1;
		};
		class b {
			constructor() {
				this.reset();
			}
			reset() {
				this.xRounder = new x(), this.yRounder = new x();
			}
			round(e, t) {
				return {
					x: this.xRounder.round(e),
					y: this.yRounder.round(t)
				};
			}
		}
		class x {
			constructor() {
				this.tree = new c(), this.round(0);
			}
			round(e) {
				let t = this.tree.add(e), n = this.tree.prev(t);
				if (n !== null && y(t.key, n.key) === 0) return this.tree.remove(e), n.key;
				let r = this.tree.next(t);
				return r !== null && y(t.key, r.key) === 0 ? (this.tree.remove(e), r.key) : e;
			}
		}
		let S = new b(), C = 134217729;
		function w(e, t, n, r, i) {
			let a, o, s, c, l = t[0], u = r[0], d = 0, f = 0;
			u > l == u > -l ? (a = l, l = t[++d]) : (a = u, u = r[++f]);
			let p = 0;
			if (d < e && f < n) for (u > l == u > -l ? (o = l + a, s = a - (o - l), l = t[++d]) : (o = u + a, s = a - (o - u), u = r[++f]), a = o, s !== 0 && (i[p++] = s); d < e && f < n;) u > l == u > -l ? (o = a + l, c = o - a, s = a - (o - c) + (l - c), l = t[++d]) : (o = a + u, c = o - a, s = a - (o - c) + (u - c), u = r[++f]), a = o, s !== 0 && (i[p++] = s);
			for (; d < e;) o = a + l, c = o - a, s = a - (o - c) + (l - c), l = t[++d], a = o, s !== 0 && (i[p++] = s);
			for (; f < n;) o = a + u, c = o - a, s = a - (o - c) + (u - c), u = r[++f], a = o, s !== 0 && (i[p++] = s);
			return (a !== 0 || p === 0) && (i[p++] = a), p;
		}
		function T(e, t) {
			let n = t[0];
			for (let r = 1; r < e; r++) n += t[r];
			return n;
		}
		function E(e) {
			return new Float64Array(e);
		}
		let D = E(4), O = E(8), k = E(12), A = E(16), j = E(4);
		function M(e, t, n, r, i, a, o) {
			let s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, E, M, ee = e - i, N = n - i, te = t - a, ne = r - a;
			b = ee * ne, f = C * ee, p = f - (f - ee), m = ee - p, f = C * ne, h = f - (f - ne), g = ne - h, x = m * g - (b - p * h - m * h - p * g), S = te * N, f = C * te, p = f - (f - te), m = te - p, f = C * N, h = f - (f - N), g = N - h, E = m * g - (S - p * h - m * h - p * g), _ = x - E, d = x - _, D[0] = x - (_ + d) + (d - E), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, D[1] = y - (_ + d) + (d - S), M = v + _, d = M - v, D[2] = v - (M - d) + (_ - d), D[3] = M;
			let re = T(4, D), ie = 22204460492503146e-32 * o;
			if (re >= ie || -re >= ie || (d = e - ee, s = e - (ee + d) + (d - i), d = n - N, l = n - (N + d) + (d - i), d = t - te, c = t - (te + d) + (d - a), d = r - ne, u = r - (ne + d) + (d - a), s === 0 && c === 0 && l === 0 && u === 0) || (ie = 11093356479670487e-47 * o + 33306690738754706e-32 * Math.abs(re), re += ee * u + ne * s - (te * l + N * c), re >= ie || -re >= ie)) return re;
			b = s * ne, f = C * s, p = f - (f - s), m = s - p, f = C * ne, h = f - (f - ne), g = ne - h, x = m * g - (b - p * h - m * h - p * g), S = c * N, f = C * c, p = f - (f - c), m = c - p, f = C * N, h = f - (f - N), g = N - h, E = m * g - (S - p * h - m * h - p * g), _ = x - E, d = x - _, j[0] = x - (_ + d) + (d - E), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, j[1] = y - (_ + d) + (d - S), M = v + _, d = M - v, j[2] = v - (M - d) + (_ - d), j[3] = M;
			let ae = w(4, D, 4, j, O);
			b = ee * u, f = C * ee, p = f - (f - ee), m = ee - p, f = C * u, h = f - (f - u), g = u - h, x = m * g - (b - p * h - m * h - p * g), S = te * l, f = C * te, p = f - (f - te), m = te - p, f = C * l, h = f - (f - l), g = l - h, E = m * g - (S - p * h - m * h - p * g), _ = x - E, d = x - _, j[0] = x - (_ + d) + (d - E), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, j[1] = y - (_ + d) + (d - S), M = v + _, d = M - v, j[2] = v - (M - d) + (_ - d), j[3] = M;
			let oe = w(ae, O, 4, j, k);
			b = s * u, f = C * s, p = f - (f - s), m = s - p, f = C * u, h = f - (f - u), g = u - h, x = m * g - (b - p * h - m * h - p * g), S = c * l, f = C * c, p = f - (f - c), m = c - p, f = C * l, h = f - (f - l), g = l - h, E = m * g - (S - p * h - m * h - p * g), _ = x - E, d = x - _, j[0] = x - (_ + d) + (d - E), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, j[1] = y - (_ + d) + (d - S), M = v + _, d = M - v, j[2] = v - (M - d) + (_ - d), j[3] = M;
			let se = w(oe, k, 4, j, A);
			return A[se - 1];
		}
		function ee(e, t, n, r, i, a) {
			let o = (t - a) * (n - i), s = (e - i) * (r - a), c = o - s, l = Math.abs(o + s);
			return Math.abs(c) >= 33306690738754716e-32 * l ? c : -M(e, t, n, r, i, a, l);
		}
		let N = (e, t) => e.x * t.y - e.y * t.x, te = (e, t) => e.x * t.x + e.y * t.y, ne = (e, t, n) => {
			let r = ee(e.x, e.y, t.x, t.y, n.x, n.y);
			return r > 0 ? -1 : +(r < 0);
		}, re = (e) => Math.sqrt(te(e, e)), ie = (e, t, n) => {
			let r = {
				x: t.x - e.x,
				y: t.y - e.y
			}, i = {
				x: n.x - e.x,
				y: n.y - e.y
			};
			return N(i, r) / re(i) / re(r);
		}, ae = (e, t, n) => {
			let r = {
				x: t.x - e.x,
				y: t.y - e.y
			}, i = {
				x: n.x - e.x,
				y: n.y - e.y
			};
			return te(i, r) / re(i) / re(r);
		}, oe = (e, t, n) => t.y === 0 ? null : {
			x: e.x + t.x / t.y * (n - e.y),
			y: n
		}, se = (e, t, n) => t.x === 0 ? null : {
			x: n,
			y: e.y + t.y / t.x * (n - e.x)
		}, ce = (e, t, n, r) => {
			if (t.x === 0) return se(n, r, e.x);
			if (r.x === 0) return se(e, t, n.x);
			if (t.y === 0) return oe(n, r, e.y);
			if (r.y === 0) return oe(e, t, n.y);
			let i = N(t, r);
			if (i == 0) return null;
			let a = {
				x: n.x - e.x,
				y: n.y - e.y
			}, o = N(a, t) / i, s = N(a, r) / i, c = e.x + s * t.x, l = n.x + o * r.x, u = e.y + s * t.y, d = n.y + o * r.y;
			return {
				x: (c + l) / 2,
				y: (u + d) / 2
			};
		};
		class P {
			static compare(e, t) {
				let n = P.comparePoints(e.point, t.point);
				return n === 0 ? (e.point !== t.point && e.link(t), e.isLeft === t.isLeft ? ue.compare(e.segment, t.segment) : e.isLeft ? 1 : -1) : n;
			}
			static comparePoints(e, t) {
				return e.x < t.x ? -1 : e.x > t.x ? 1 : e.y < t.y ? -1 : +(e.y > t.y);
			}
			constructor(e, t) {
				e.events === void 0 ? e.events = [this] : e.events.push(this), this.point = e, this.isLeft = t;
			}
			link(e) {
				if (e.point === this.point) throw Error("Tried to link already linked events");
				let t = e.point.events;
				for (let e = 0, n = t.length; e < n; e++) {
					let n = t[e];
					this.point.events.push(n), n.point = this.point;
				}
				this.checkForConsuming();
			}
			checkForConsuming() {
				let e = this.point.events.length;
				for (let t = 0; t < e; t++) {
					let n = this.point.events[t];
					if (n.segment.consumedBy === void 0) for (let r = t + 1; r < e; r++) {
						let e = this.point.events[r];
						e.consumedBy === void 0 && n.otherSE.point.events === e.otherSE.point.events && n.segment.consume(e.segment);
					}
				}
			}
			getAvailableLinkedEvents() {
				let e = [];
				for (let t = 0, n = this.point.events.length; t < n; t++) {
					let n = this.point.events[t];
					n !== this && !n.segment.ringOut && n.segment.isInResult() && e.push(n);
				}
				return e;
			}
			getLeftmostComparator(e) {
				let t = /* @__PURE__ */ new Map(), n = (n) => {
					let r = n.otherSE;
					t.set(n, {
						sine: ie(this.point, e.point, r.point),
						cosine: ae(this.point, e.point, r.point)
					});
				};
				return (e, r) => {
					t.has(e) || n(e), t.has(r) || n(r);
					let { sine: i, cosine: a } = t.get(e), { sine: o, cosine: s } = t.get(r);
					return i >= 0 && o >= 0 ? a < s ? 1 : a > s ? -1 : 0 : i < 0 && o < 0 ? a < s ? -1 : +(a > s) : o < i ? -1 : +(o > i);
				};
			}
		}
		let le = 0;
		class ue {
			static compare(e, t) {
				let n = e.leftSE.point.x, r = t.leftSE.point.x, i = e.rightSE.point.x, a = t.rightSE.point.x;
				if (a < n) return 1;
				if (i < r) return -1;
				let o = e.leftSE.point.y, s = t.leftSE.point.y, c = e.rightSE.point.y, l = t.rightSE.point.y;
				if (n < r) {
					if (s < o && s < c) return 1;
					if (s > o && s > c) return -1;
					let n = e.comparePoint(t.leftSE.point);
					if (n < 0) return 1;
					if (n > 0) return -1;
					let r = t.comparePoint(e.rightSE.point);
					return r === 0 ? -1 : r;
				}
				if (n > r) {
					if (o < s && o < l) return -1;
					if (o > s && o > l) return 1;
					let n = t.comparePoint(e.leftSE.point);
					if (n !== 0) return n;
					let r = e.comparePoint(t.rightSE.point);
					return r < 0 ? 1 : r > 0 ? -1 : 1;
				}
				if (o < s) return -1;
				if (o > s) return 1;
				if (i < a) {
					let n = t.comparePoint(e.rightSE.point);
					if (n !== 0) return n;
				}
				if (i > a) {
					let n = e.comparePoint(t.rightSE.point);
					if (n < 0) return 1;
					if (n > 0) return -1;
				}
				if (i !== a) {
					let e = c - o, t = i - n, u = l - s, d = a - r;
					if (e > t && u < d) return 1;
					if (e < t && u > d) return -1;
				}
				return i > a ? 1 : i < a || c < l ? -1 : c > l ? 1 : e.id < t.id ? -1 : +(e.id > t.id);
			}
			constructor(e, t, n, r) {
				this.id = ++le, this.leftSE = e, e.segment = this, e.otherSE = t, this.rightSE = t, t.segment = this, t.otherSE = e, this.rings = n, this.windings = r;
			}
			static fromRing(e, t, n) {
				let r, i, a, o = P.comparePoints(e, t);
				if (o < 0) r = e, i = t, a = 1;
				else if (o > 0) r = t, i = e, a = -1;
				else throw Error(`Tried to create degenerate segment at [${e.x}, ${e.y}]`);
				let s = new P(r, !0), c = new P(i, !1);
				return new ue(s, c, [n], [a]);
			}
			replaceRightSE(e) {
				this.rightSE = e, this.rightSE.segment = this, this.rightSE.otherSE = this.leftSE, this.leftSE.otherSE = this.rightSE;
			}
			bbox() {
				let e = this.leftSE.point.y, t = this.rightSE.point.y;
				return {
					ll: {
						x: this.leftSE.point.x,
						y: e < t ? e : t
					},
					ur: {
						x: this.rightSE.point.x,
						y: e > t ? e : t
					}
				};
			}
			vector() {
				return {
					x: this.rightSE.point.x - this.leftSE.point.x,
					y: this.rightSE.point.y - this.leftSE.point.y
				};
			}
			isAnEndpoint(e) {
				return e.x === this.leftSE.point.x && e.y === this.leftSE.point.y || e.x === this.rightSE.point.x && e.y === this.rightSE.point.y;
			}
			comparePoint(e) {
				if (this.isAnEndpoint(e)) return 0;
				let t = this.leftSE.point, n = this.rightSE.point, r = this.vector();
				if (t.x === n.x) return e.x === t.x ? 0 : e.x < t.x ? 1 : -1;
				let i = (e.y - t.y) / r.y, a = t.x + i * r.x;
				if (e.x === a) return 0;
				let o = (e.x - t.x) / r.x, s = t.y + o * r.y;
				return e.y === s ? 0 : e.y < s ? -1 : 1;
			}
			getIntersection(e) {
				let t = this.bbox(), n = e.bbox(), r = g(t, n);
				if (r === null) return null;
				let i = this.leftSE.point, a = this.rightSE.point, o = e.leftSE.point, s = e.rightSE.point, c = h(t, o) && this.comparePoint(o) === 0, l = h(n, i) && e.comparePoint(i) === 0, u = h(t, s) && this.comparePoint(s) === 0, d = h(n, a) && e.comparePoint(a) === 0;
				if (l && c) return d && !u ? a : !d && u ? s : null;
				if (l) return u && i.x === s.x && i.y === s.y ? null : i;
				if (c) return d && a.x === o.x && a.y === o.y ? null : o;
				if (d && u) return null;
				if (d) return a;
				if (u) return s;
				let f = ce(i, this.vector(), o, e.vector());
				return f === null || !h(r, f) ? null : S.round(f.x, f.y);
			}
			split(e) {
				let t = [], n = e.events !== void 0, r = new P(e, !0), i = new P(e, !1), a = this.rightSE;
				this.replaceRightSE(i), t.push(i), t.push(r);
				let o = new ue(r, a, this.rings.slice(), this.windings.slice());
				return P.comparePoints(o.leftSE.point, o.rightSE.point) > 0 && o.swapEvents(), P.comparePoints(this.leftSE.point, this.rightSE.point) > 0 && this.swapEvents(), n && (r.checkForConsuming(), i.checkForConsuming()), t;
			}
			swapEvents() {
				let e = this.rightSE;
				this.rightSE = this.leftSE, this.leftSE = e, this.leftSE.isLeft = !0, this.rightSE.isLeft = !1;
				for (let e = 0, t = this.windings.length; e < t; e++) this.windings[e] *= -1;
			}
			consume(e) {
				let t = this, n = e;
				for (; t.consumedBy;) t = t.consumedBy;
				for (; n.consumedBy;) n = n.consumedBy;
				let r = ue.compare(t, n);
				if (r !== 0) {
					if (r > 0) {
						let e = t;
						t = n, n = e;
					}
					if (t.prev === n) {
						let e = t;
						t = n, n = e;
					}
					for (let e = 0, r = n.rings.length; e < r; e++) {
						let r = n.rings[e], i = n.windings[e], a = t.rings.indexOf(r);
						a === -1 ? (t.rings.push(r), t.windings.push(i)) : t.windings[a] += i;
					}
					n.rings = null, n.windings = null, n.consumedBy = t, n.leftSE.consumedBy = t.leftSE, n.rightSE.consumedBy = t.rightSE;
				}
			}
			prevInResult() {
				return this._prevInResult === void 0 && (this._prevInResult = this.prev ? this.prev.isInResult() ? this.prev : this.prev.prevInResult() : null), this._prevInResult;
			}
			beforeState() {
				if (this._beforeState !== void 0) return this._beforeState;
				if (!this.prev) this._beforeState = {
					rings: [],
					windings: [],
					multiPolys: []
				};
				else {
					let e = this.prev.consumedBy || this.prev;
					this._beforeState = e.afterState();
				}
				return this._beforeState;
			}
			afterState() {
				if (this._afterState !== void 0) return this._afterState;
				let e = this.beforeState();
				this._afterState = {
					rings: e.rings.slice(0),
					windings: e.windings.slice(0),
					multiPolys: []
				};
				let t = this._afterState.rings, n = this._afterState.windings, r = this._afterState.multiPolys;
				for (let e = 0, r = this.rings.length; e < r; e++) {
					let r = this.rings[e], i = this.windings[e], a = t.indexOf(r);
					a === -1 ? (t.push(r), n.push(i)) : n[a] += i;
				}
				let i = [], a = [];
				for (let e = 0, r = t.length; e < r; e++) {
					if (n[e] === 0) continue;
					let r = t[e], o = r.poly;
					if (a.indexOf(o) === -1) {
						if (r.isExterior) i.push(o);
						else {
							a.indexOf(o) === -1 && a.push(o);
							let e = i.indexOf(r.poly);
							e !== -1 && i.splice(e, 1);
						}
					}
				}
				for (let e = 0, t = i.length; e < t; e++) {
					let t = i[e].multiPoly;
					r.indexOf(t) === -1 && r.push(t);
				}
				return this._afterState;
			}
			isInResult() {
				if (this.consumedBy) return !1;
				if (this._isInResult !== void 0) return this._isInResult;
				let e = this.beforeState().multiPolys, t = this.afterState().multiPolys;
				switch (be.type) {
					case "union": {
						let n = e.length === 0, r = t.length === 0;
						this._isInResult = n !== r;
						break;
					}
					case "intersection": {
						let n, r;
						e.length < t.length ? (n = e.length, r = t.length) : (n = t.length, r = e.length), this._isInResult = r === be.numMultiPolys && n < r;
						break;
					}
					case "xor": {
						let n = Math.abs(e.length - t.length);
						this._isInResult = n % 2 == 1;
						break;
					}
					case "difference": {
						let n = (e) => e.length === 1 && e[0].isSubject;
						this._isInResult = n(e) !== n(t);
						break;
					}
					default: throw Error(`Unrecognized operation type found ${be.type}`);
				}
				return this._isInResult;
			}
		}
		class de {
			constructor(e, t, n) {
				if (!Array.isArray(e) || e.length === 0 || (this.poly = t, this.isExterior = n, this.segments = [], typeof e[0][0] != "number" || typeof e[0][1] != "number")) throw Error("Input geometry is not a valid Polygon or MultiPolygon");
				let r = S.round(e[0][0], e[0][1]);
				this.bbox = {
					ll: {
						x: r.x,
						y: r.y
					},
					ur: {
						x: r.x,
						y: r.y
					}
				};
				let i = r;
				for (let t = 1, n = e.length; t < n; t++) {
					if (typeof e[t][0] != "number" || typeof e[t][1] != "number") throw Error("Input geometry is not a valid Polygon or MultiPolygon");
					let n = S.round(e[t][0], e[t][1]);
					(n.x !== i.x || n.y !== i.y) && (this.segments.push(ue.fromRing(i, n, this)), n.x < this.bbox.ll.x && (this.bbox.ll.x = n.x), n.y < this.bbox.ll.y && (this.bbox.ll.y = n.y), n.x > this.bbox.ur.x && (this.bbox.ur.x = n.x), n.y > this.bbox.ur.y && (this.bbox.ur.y = n.y), i = n);
				}
				(r.x !== i.x || r.y !== i.y) && this.segments.push(ue.fromRing(i, r, this));
			}
			getSweepEvents() {
				let e = [];
				for (let t = 0, n = this.segments.length; t < n; t++) {
					let n = this.segments[t];
					e.push(n.leftSE), e.push(n.rightSE);
				}
				return e;
			}
		}
		class F {
			constructor(e, t) {
				if (!Array.isArray(e)) throw Error("Input geometry is not a valid Polygon or MultiPolygon");
				this.exteriorRing = new de(e[0], this, !0), this.bbox = {
					ll: {
						x: this.exteriorRing.bbox.ll.x,
						y: this.exteriorRing.bbox.ll.y
					},
					ur: {
						x: this.exteriorRing.bbox.ur.x,
						y: this.exteriorRing.bbox.ur.y
					}
				}, this.interiorRings = [];
				for (let t = 1, n = e.length; t < n; t++) {
					let n = new de(e[t], this, !1);
					n.bbox.ll.x < this.bbox.ll.x && (this.bbox.ll.x = n.bbox.ll.x), n.bbox.ll.y < this.bbox.ll.y && (this.bbox.ll.y = n.bbox.ll.y), n.bbox.ur.x > this.bbox.ur.x && (this.bbox.ur.x = n.bbox.ur.x), n.bbox.ur.y > this.bbox.ur.y && (this.bbox.ur.y = n.bbox.ur.y), this.interiorRings.push(n);
				}
				this.multiPoly = t;
			}
			getSweepEvents() {
				let e = this.exteriorRing.getSweepEvents();
				for (let t = 0, n = this.interiorRings.length; t < n; t++) {
					let n = this.interiorRings[t].getSweepEvents();
					for (let t = 0, r = n.length; t < r; t++) e.push(n[t]);
				}
				return e;
			}
		}
		class fe {
			constructor(e, t) {
				if (!Array.isArray(e)) throw Error("Input geometry is not a valid Polygon or MultiPolygon");
				try {
					typeof e[0][0][0] == "number" && (e = [e]);
				} catch {}
				this.polys = [], this.bbox = {
					ll: {
						x: Infinity,
						y: Infinity
					},
					ur: {
						x: -Infinity,
						y: -Infinity
					}
				};
				for (let t = 0, n = e.length; t < n; t++) {
					let n = new F(e[t], this);
					n.bbox.ll.x < this.bbox.ll.x && (this.bbox.ll.x = n.bbox.ll.x), n.bbox.ll.y < this.bbox.ll.y && (this.bbox.ll.y = n.bbox.ll.y), n.bbox.ur.x > this.bbox.ur.x && (this.bbox.ur.x = n.bbox.ur.x), n.bbox.ur.y > this.bbox.ur.y && (this.bbox.ur.y = n.bbox.ur.y), this.polys.push(n);
				}
				this.isSubject = t;
			}
			getSweepEvents() {
				let e = [];
				for (let t = 0, n = this.polys.length; t < n; t++) {
					let n = this.polys[t].getSweepEvents();
					for (let t = 0, r = n.length; t < r; t++) e.push(n[t]);
				}
				return e;
			}
		}
		class pe {
			static factory(e) {
				let t = [];
				for (let n = 0, r = e.length; n < r; n++) {
					let r = e[n];
					if (!r.isInResult() || r.ringOut) continue;
					let i = null, a = r.leftSE, o = r.rightSE, s = [a], c = a.point, l = [];
					for (; i = a, a = o, s.push(a), a.point !== c;) for (;;) {
						let e = a.getAvailableLinkedEvents();
						if (e.length === 0) {
							let e = s[0].point, t = s[s.length - 1].point;
							throw Error(`Unable to complete output ring starting at [${e.x}, ${e.y}]. Last matching segment found ends at [${t.x}, ${t.y}].`);
						}
						if (e.length === 1) {
							o = e[0].otherSE;
							break;
						}
						let n = null;
						for (let e = 0, t = l.length; e < t; e++) if (l[e].point === a.point) {
							n = e;
							break;
						}
						if (n !== null) {
							let e = l.splice(n)[0], r = s.splice(e.index);
							r.unshift(r[0].otherSE), t.push(new pe(r.reverse()));
							continue;
						}
						l.push({
							index: s.length,
							point: a.point
						});
						let r = a.getLeftmostComparator(i);
						o = e.sort(r)[0].otherSE;
						break;
					}
					t.push(new pe(s));
				}
				return t;
			}
			constructor(e) {
				this.events = e;
				for (let t = 0, n = e.length; t < n; t++) e[t].segment.ringOut = this;
				this.poly = null;
			}
			getGeom() {
				let e = this.events[0].point, t = [e];
				for (let n = 1, r = this.events.length - 1; n < r; n++) {
					let r = this.events[n].point, i = this.events[n + 1].point;
					ne(r, e, i) !== 0 && (t.push(r), e = r);
				}
				if (t.length === 1) return null;
				let n = t[0], r = t[1];
				ne(n, e, r) === 0 && t.shift(), t.push(t[0]);
				let i = this.isExteriorRing() ? 1 : -1, a = this.isExteriorRing() ? 0 : t.length - 1, o = this.isExteriorRing() ? t.length : -1, s = [];
				for (let e = a; e != o; e += i) s.push([t[e].x, t[e].y]);
				return s;
			}
			isExteriorRing() {
				if (this._isExteriorRing === void 0) {
					let e = this.enclosingRing();
					this._isExteriorRing = !e || !e.isExteriorRing();
				}
				return this._isExteriorRing;
			}
			enclosingRing() {
				return this._enclosingRing === void 0 && (this._enclosingRing = this._calcEnclosingRing()), this._enclosingRing;
			}
			_calcEnclosingRing() {
				let e = this.events[0];
				for (let t = 1, n = this.events.length; t < n; t++) {
					let n = this.events[t];
					P.compare(e, n) > 0 && (e = n);
				}
				let t = e.segment.prevInResult(), n = t ? t.prevInResult() : null;
				for (;;) {
					if (!t) return null;
					if (!n) return t.ringOut;
					if (n.ringOut !== t.ringOut) return n.ringOut.enclosingRing() === t.ringOut ? t.ringOut.enclosingRing() : t.ringOut;
					t = n.prevInResult(), n = t ? t.prevInResult() : null;
				}
			}
		}
		class me {
			constructor(e) {
				this.exteriorRing = e, e.poly = this, this.interiorRings = [];
			}
			addInterior(e) {
				this.interiorRings.push(e), e.poly = this;
			}
			getGeom() {
				let e = [this.exteriorRing.getGeom()];
				if (e[0] === null) return null;
				for (let t = 0, n = this.interiorRings.length; t < n; t++) {
					let n = this.interiorRings[t].getGeom();
					n !== null && e.push(n);
				}
				return e;
			}
		}
		class he {
			constructor(e) {
				this.rings = e, this.polys = this._composePolys(e);
			}
			getGeom() {
				let e = [];
				for (let t = 0, n = this.polys.length; t < n; t++) {
					let n = this.polys[t].getGeom();
					n !== null && e.push(n);
				}
				return e;
			}
			_composePolys(e) {
				let t = [];
				for (let n = 0, r = e.length; n < r; n++) {
					let r = e[n];
					if (!r.poly) {
						if (r.isExteriorRing()) t.push(new me(r));
						else {
							let e = r.enclosingRing();
							e.poly || t.push(new me(e)), e.poly.addInterior(r);
						}
					}
				}
				return t;
			}
		}
		class ge {
			constructor(e) {
				let t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : ue.compare;
				this.queue = e, this.tree = new c(t), this.segments = [];
			}
			process(e) {
				let t = e.segment, n = [];
				if (e.consumedBy) return e.isLeft ? this.queue.remove(e.otherSE) : this.tree.remove(t), n;
				let r = e.isLeft ? this.tree.add(t) : this.tree.find(t);
				if (!r) throw Error(`Unable to find segment #${t.id} [${t.leftSE.point.x}, ${t.leftSE.point.y}] -> [${t.rightSE.point.x}, ${t.rightSE.point.y}] in SweepLine tree.`);
				let i = r, a = r, o, s;
				for (; o === void 0;) i = this.tree.prev(i), i === null ? o = null : i.key.consumedBy === void 0 && (o = i.key);
				for (; s === void 0;) a = this.tree.next(a), a === null ? s = null : a.key.consumedBy === void 0 && (s = a.key);
				if (e.isLeft) {
					let r = null;
					if (o) {
						let e = o.getIntersection(t);
						if (e !== null && (t.isAnEndpoint(e) || (r = e), !o.isAnEndpoint(e))) {
							let t = this._splitSafely(o, e);
							for (let e = 0, r = t.length; e < r; e++) n.push(t[e]);
						}
					}
					let i = null;
					if (s) {
						let e = s.getIntersection(t);
						if (e !== null && (t.isAnEndpoint(e) || (i = e), !s.isAnEndpoint(e))) {
							let t = this._splitSafely(s, e);
							for (let e = 0, r = t.length; e < r; e++) n.push(t[e]);
						}
					}
					if (r !== null || i !== null) {
						let e = null;
						e = r === null ? i : i === null || P.comparePoints(r, i) <= 0 ? r : i, this.queue.remove(t.rightSE), n.push(t.rightSE);
						let a = t.split(e);
						for (let e = 0, t = a.length; e < t; e++) n.push(a[e]);
					}
					n.length > 0 ? (this.tree.remove(t), n.push(e)) : (this.segments.push(t), t.prev = o);
				} else {
					if (o && s) {
						let e = o.getIntersection(s);
						if (e !== null) {
							if (!o.isAnEndpoint(e)) {
								let t = this._splitSafely(o, e);
								for (let e = 0, r = t.length; e < r; e++) n.push(t[e]);
							}
							if (!s.isAnEndpoint(e)) {
								let t = this._splitSafely(s, e);
								for (let e = 0, r = t.length; e < r; e++) n.push(t[e]);
							}
						}
					}
					this.tree.remove(t);
				}
				return n;
			}
			_splitSafely(e, t) {
				this.tree.remove(e);
				let n = e.rightSE;
				this.queue.remove(n);
				let r = e.split(t);
				return r.push(n), e.consumedBy === void 0 && this.tree.add(e), r;
			}
		}
		let _e = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_QUEUE_SIZE || 1e6, ve = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS || 1e6;
		class ye {
			run(e, t, n) {
				be.type = e, S.reset();
				let r = [new fe(t, !0)];
				for (let e = 0, t = n.length; e < t; e++) r.push(new fe(n[e], !1));
				if (be.numMultiPolys = r.length, be.type === "difference") {
					let e = r[0], t = 1;
					for (; t < r.length;) g(r[t].bbox, e.bbox) === null ? r.splice(t, 1) : t++;
				}
				if (be.type === "intersection") for (let e = 0, t = r.length; e < t; e++) {
					let t = r[e];
					for (let n = e + 1, i = r.length; n < i; n++) if (g(t.bbox, r[n].bbox) === null) return [];
				}
				let i = new c(P.compare);
				for (let e = 0, t = r.length; e < t; e++) {
					let t = r[e].getSweepEvents();
					for (let e = 0, n = t.length; e < n; e++) if (i.insert(t[e]), i.size > _e) throw Error("Infinite loop when putting segment endpoints in a priority queue (queue size too big).");
				}
				let a = new ge(i), o = i.size, s = i.pop();
				for (; s;) {
					let e = s.key;
					if (i.size === o) {
						let t = e.segment;
						throw Error(`Unable to pop() ${e.isLeft ? "left" : "right"} SweepEvent [${e.point.x}, ${e.point.y}] from segment #${t.id} [${t.leftSE.point.x}, ${t.leftSE.point.y}] -> [${t.rightSE.point.x}, ${t.rightSE.point.y}] from queue.`);
					}
					if (i.size > _e) throw Error("Infinite loop when passing sweep line over endpoints (queue size too big).");
					if (a.segments.length > ve) throw Error("Infinite loop when passing sweep line over endpoints (too many sweep line segments).");
					let t = a.process(e);
					for (let e = 0, n = t.length; e < n; e++) {
						let n = t[e];
						n.consumedBy === void 0 && i.insert(n);
					}
					o = i.size, s = i.pop();
				}
				S.reset();
				let l = pe.factory(a.segments);
				return new he(l).getGeom();
			}
		}
		let be = new ye();
		return {
			union: function(e) {
				var t = [...arguments].slice(1);
				return be.run("union", e, t);
			},
			intersection: function(e) {
				var t = [...arguments].slice(1);
				return be.run("intersection", e, t);
			},
			xor: function(e) {
				var t = [...arguments].slice(1);
				return be.run("xor", e, t);
			},
			difference: function(e) {
				var t = [...arguments].slice(1);
				return be.run("difference", e, t);
			}
		};
	}));
})))(), 1), Ct = {
	M: 2,
	L: 2,
	H: 1,
	V: 1,
	C: 6,
	S: 4,
	Q: 4,
	T: 2,
	A: 7,
	Z: 0
};
function wt(e) {
	let t = [], n = /([MmLlHhVvCcSsQqTtAaZz])|([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)|([\s,]+)/y, r = 0;
	for (; r < e.length;) {
		n.lastIndex = r;
		let i = n.exec(e);
		if (!i || (r = n.lastIndex, i[1] ? t.push(i[1]) : i[2] !== void 0 && t.push(Number(i[2])), t.length > 8e5)) return null;
	}
	return t;
}
function Tt(e, t, n, r, i, a, o) {
	if (t === 0 || n === 0 || e[0] === o[0] && e[1] === o[1]) return [{
		t: "L",
		p: o
	}];
	t = Math.abs(t), n = Math.abs(n);
	let s = r * Math.PI / 180, c = Math.cos(s), l = Math.sin(s), u = (e[0] - o[0]) / 2, d = (e[1] - o[1]) / 2, f = c * u + l * d, p = -l * u + c * d, m = f * f / (t * t) + p * p / (n * n);
	if (m > 1) {
		let e = Math.sqrt(m);
		t *= e, n *= e;
	}
	let h = t * t * n * n - t * t * p * p - n * n * f * f, g = t * t * p * p + n * n * f * f, _ = (i === a ? -1 : 1) * Math.sqrt(Math.max(0, h / g)), v = _ * t * p / n, y = -_ * n * f / t, b = c * v - l * y + (e[0] + o[0]) / 2, x = l * v + c * y + (e[1] + o[1]) / 2, S = (e, t, n, r) => Math.atan2(e * r - t * n, e * n + t * r), C = S(1, 0, (f - v) / t, (p - y) / n), w = S((f - v) / t, (p - y) / n, (-f - v) / t, (-p - y) / n);
	!a && w > 0 ? w -= 2 * Math.PI : a && w < 0 && (w += 2 * Math.PI);
	let T = Math.max(1, Math.ceil(Math.abs(w) / (Math.PI / 2) - 1e-9)), E = w / T, D = 4 / 3 * Math.tan(E / 4), O = [], k = C, A = (e) => [b + t * Math.cos(e) * c - n * Math.sin(e) * l, x + t * Math.cos(e) * l + n * Math.sin(e) * c], j = (e) => [-t * Math.sin(e) * c - n * Math.cos(e) * l, -t * Math.sin(e) * l + n * Math.cos(e) * c];
	for (let e = 0; e < T; e++) {
		let t = k + E, n = A(k), r = e === T - 1 ? o : A(t), i = j(k), a = j(t);
		O.push({
			t: "C",
			c1: [n[0] + D * i[0], n[1] + D * i[1]],
			c2: [r[0] - D * a[0], r[1] - D * a[1]],
			p: r
		}), k = t;
	}
	return O;
}
function Et(e) {
	if (typeof e != "string" || e.length > 2e6) return null;
	let t = wt(e);
	if (!t) return null;
	let n = [], r = 0, i = "", a = [0, 0], o = [0, 0], s = null, c = null, l = () => {
		let e = t[r++];
		if (typeof e != "number") throw Error("nombre attendu");
		return e;
	};
	try {
		for (; r < t.length;) {
			let e = t[r];
			if (typeof e == "string") {
				if (i = e, r++, i === "Z" || i === "z") {
					n.push({ t: "Z" }), a = o, s = c = null;
					continue;
				}
			} else if (!i || i === "Z" || i === "z") return null;
			let u = i.toUpperCase(), d = i !== u;
			if (Ct[u] === void 0) return null;
			let f = d ? a[0] : 0, p = d ? a[1] : 0;
			if (n.length === 0 && u !== "M") return null;
			let m = null, h = null;
			if (u === "M") {
				let e = [l() + f, l() + p];
				n.push({
					t: "M",
					p: e
				}), a = o = e, i = d ? "l" : "L";
			} else if (u === "L") {
				let e = [l() + f, l() + p];
				n.push({
					t: "L",
					p: e
				}), a = e;
			} else if (u === "H") {
				let e = [l() + f, a[1]];
				n.push({
					t: "L",
					p: e
				}), a = e;
			} else if (u === "V") {
				let e = [a[0], l() + p];
				n.push({
					t: "L",
					p: e
				}), a = e;
			} else if (u === "C") {
				let e = [l() + f, l() + p], t = [l() + f, l() + p], r = [l() + f, l() + p];
				n.push({
					t: "C",
					c1: e,
					c2: t,
					p: r
				}), a = r, m = t;
			} else if (u === "S") {
				let e = s ? [2 * a[0] - s[0], 2 * a[1] - s[1]] : a, t = [l() + f, l() + p], r = [l() + f, l() + p];
				n.push({
					t: "C",
					c1: e,
					c2: t,
					p: r
				}), a = r, m = t;
			} else if (u === "Q") {
				let e = [l() + f, l() + p], t = [l() + f, l() + p];
				n.push({
					t: "Q",
					c: e,
					p: t
				}), a = t, h = e;
			} else if (u === "T") {
				let e = c ? [2 * a[0] - c[0], 2 * a[1] - c[1]] : a, t = [l() + f, l() + p];
				n.push({
					t: "Q",
					c: e,
					p: t
				}), a = t, h = e;
			} else if (u === "A") {
				let e = l(), t = l(), r = l(), i = l() !== 0, o = l() !== 0, s = [l() + f, l() + p];
				n.push(...Tt(a, e, t, r, i, o, s)), a = s;
			}
			if (s = m, c = h, n.length > 1e5) return null;
		}
	} catch {
		return null;
	}
	return n;
}
var Dt = (e) => String(+e.toFixed(3)), Ot = (e) => `${Dt(e[0])},${Dt(e[1])}`, kt = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n];
function At(e, t = .25) {
	let n = [], r = null, i = [0, 0], a = [0, 0], o = () => {
		r && r.length && n.push({
			ring: r,
			closed: !1
		}), r = null;
	};
	for (let s of e) if (s.t === "M") o(), r = [s.p], i = a = s.p;
	else if (s.t === "Z") r &&= (n.push({
		ring: r,
		closed: !0
	}), null), i = a;
	else {
		if (r ||= [i], s.t === "L") r.push(s.p);
		else {
			let [e, n, a, o] = s.t === "Q" ? [
				i,
				kt(i, s.c, 2 / 3),
				kt(s.p, s.c, 2 / 3),
				s.p
			] : [
				i,
				s.c1,
				s.c2,
				s.p
			], c = Math.max(Math.hypot(n[0] - e[0] - (o[0] - e[0]) / 3, n[1] - e[1] - (o[1] - e[1]) / 3), Math.hypot(a[0] - e[0] - 2 * (o[0] - e[0]) / 3, a[1] - e[1] - 2 * (o[1] - e[1]) / 3)), l = Math.min(64, Math.max(2, Math.ceil(Math.sqrt(c / Math.max(t, 1e-6)) * 1.6) + 1));
			for (let t = 1; t <= l; t++) {
				let i = t / l, s = 1 - i;
				r.push([s * s * s * e[0] + 3 * s * s * i * n[0] + 3 * s * i * i * a[0] + i * i * i * o[0], s * s * s * e[1] + 3 * s * s * i * n[1] + 3 * s * i * i * a[1] + i * i * i * o[1]]);
			}
		}
		i = s.p;
	}
	return o(), n;
}
function jt(e) {
	return e.filter((e) => e.length >= 2).map((e) => `M${e.map(Ot).join("L")}Z`).join("");
}
// src/addons/vector/ops.ts
var Mt = (e) => [...e, e[0]], Nt = (e) => e.map((e) => e.map(Mt)), Pt = (e) => e.map((e) => e.map((e) => bt(e))).filter((e) => e.length && e[0].length >= 3);
function Ft(e, t = .25) {
	let n = Et(e);
	return n ? xt(At(n, t).filter((e) => e.closed || e.ring.length >= 3).map((e) => e.ring)) : null;
}
function It(e, t, ...n) {
	if (!t.length && e !== "union") return e === "xor" ? n.reduce((e, t) => e.length ? It("union", e, t) : t, []) : [];
	let r = Nt(t), i = n.filter((e) => e.length).map(Nt);
	return i.length ? Pt((e === "union" ? St.default.union : e === "intersect" ? St.default.intersection : e === "difference" ? St.default.difference : St.default.xor)(r, ...i)) : e === "intersect" && n.length ? [] : t;
}
function Lt(e, t, n) {
	let r = [];
	for (let i = 0; i < n; i++) {
		let a = i / n * Math.PI * 2;
		r.push([e[0] + t * Math.cos(a), e[1] + t * Math.sin(a)]);
	}
	return r;
}
function Rt(e, t, n) {
	let r = t[0] - e[0], i = t[1] - e[1], a = Math.hypot(r, i);
	if (a < 1e-9) return null;
	let o = -i / a * n, s = r / a * n;
	return [
		[e[0] + o, e[1] + s],
		[t[0] + o, t[1] + s],
		[t[0] - o, t[1] - s],
		[e[0] - o, e[1] - s]
	];
}
function zt(e, t, n = 16) {
	if (!e.length || !Number.isFinite(t) || t === 0) return e;
	let r = Math.abs(t), i = Math.max(6, Math.min(64, Math.round(n))), a = [];
	for (let t of e) for (let e of t) for (let t = 0; t < e.length; t++) {
		let n = e[t], o = e[(t + 1) % e.length], s = Rt(n, o, r);
		s && a.push(s), a.push(Lt(n, r, i));
	}
	if (!a.length) return e;
	let o;
	for (let n of [
		r * 1e-6,
		r * 1e-4,
		r * .01
	]) try {
		let r = Bt(a.map((e) => [[e.map((e) => [Math.round(e[0] / n) * n, Math.round(e[1] / n) * n])]]));
		return It(t > 0 ? "union" : "difference", e, r);
	} catch (e) {
		o = e;
	}
	throw o instanceof Error ? o : /* @__PURE__ */ Error("décalage impossible");
}
function Bt(e) {
	let t = e;
	for (; t.length > 1;) {
		let e = [];
		for (let n = 0; n < t.length; n += 8) e.push(It("union", t[n], ...t.slice(n + 1, n + 8)));
		t = e;
	}
	return t[0] ?? [];
}
function Vt(e, t, n) {
	let r = n[0] - t[0], i = n[1] - t[1], a = r * r + i * i;
	if (a === 0) return Math.hypot(e[0] - t[0], e[1] - t[1]);
	let o = Math.max(0, Math.min(1, ((e[0] - t[0]) * r + (e[1] - t[1]) * i) / a));
	return Math.hypot(e[0] - (t[0] + o * r), e[1] - (t[1] + o * i));
}
function Ht(e, t) {
	if (e.length <= 2 || !(t > 0)) return e;
	let n = new Uint8Array(e.length);
	n[0] = n[e.length - 1] = 1;
	let r = [[0, e.length - 1]];
	for (; r.length;) {
		let [i, a] = r.pop(), o = 0, s = -1;
		for (let t = i + 1; t < a; t++) {
			let n = Vt(e[t], e[i], e[a]);
			n > o && (o = n, s = t);
		}
		s >= 0 && o > t && (n[s] = 1, r.push([i, s], [s, a]));
	}
	return e.filter((e, t) => n[t]);
}
function Ut(e, t) {
	if (e.length <= 4 || !(t > 0)) return e;
	let n = 0, r = -1;
	for (let t = 0; t < e.length; t++) {
		let i = Math.hypot(e[t][0] - e[0][0], e[t][1] - e[0][1]);
		i > r && (r = i, n = t);
	}
	let i = Ht(e.slice(0, n + 1), t), a = Ht([...e.slice(n), e[0]], t), o = bt([...i.slice(0, -1), ...a.slice(0, -1)]);
	return o.length >= 3 ? o : e;
}
function Wt(e, t) {
	return e.map((e) => e.map((e) => Ut(e, t)).filter((e) => e.length >= 3 && pt(e) > t * t * .01)).filter((e) => e.length && e[0].length >= 3);
}
var Gt = (e) => String(+e.toFixed(3)), Kt = (e) => `${Gt(e[0])},${Gt(e[1])}`;
function qt(e, t) {
	let n = e.length;
	if (n < 3) return "";
	if (!(t > 0)) return `M${e.map(Kt).join("L")}Z`;
	let r = "";
	for (let i = 0; i < n; i++) {
		let a = e[(i + n - 1) % n], o = e[i], s = e[(i + 1) % n], c = Math.hypot(a[0] - o[0], a[1] - o[1]), l = Math.hypot(s[0] - o[0], s[1] - o[1]), u = Math.min(t, c / 2, l / 2), d = [o[0] + (a[0] - o[0]) / (c || 1) * u, o[1] + (a[1] - o[1]) / (c || 1) * u], f = [o[0] + (s[0] - o[0]) / (l || 1) * u, o[1] + (s[1] - o[1]) / (l || 1) * u];
		r += `${i === 0 ? "M" : "L"}${Kt(d)}Q${Kt(o)} ${Kt(f)}`;
	}
	return r + "Z";
}
var Jt = (e, t) => [e[0] - t[0], e[1] - t[1]], Yt = (e, t) => [e[0] + t[0], e[1] + t[1]], Xt = (e, t) => [e[0] * t, e[1] * t], Zt = (e, t) => e[0] * t[0] + e[1] * t[1], Qt = (e) => {
	let t = Math.hypot(e[0], e[1]);
	return t === 0 ? [0, 0] : [e[0] / t, e[1] / t];
}, $t = (e, t) => {
	let n = 1 - t;
	return [n * n * n * e[0][0] + 3 * n * n * t * e[1][0] + 3 * n * t * t * e[2][0] + t * t * t * e[3][0], n * n * n * e[0][1] + 3 * n * n * t * e[1][1] + 3 * n * t * t * e[2][1] + t * t * t * e[3][1]];
}, en = (e, t) => {
	let n = 1 - t;
	return [3 * n * n * (e[1][0] - e[0][0]) + 6 * n * t * (e[2][0] - e[1][0]) + 3 * t * t * (e[3][0] - e[2][0]), 3 * n * n * (e[1][1] - e[0][1]) + 6 * n * t * (e[2][1] - e[1][1]) + 3 * t * t * (e[3][1] - e[2][1])];
}, tn = (e, t) => {
	let n = 1 - t;
	return [6 * n * (e[2][0] - 2 * e[1][0] + e[0][0]) + 6 * t * (e[3][0] - 2 * e[2][0] + e[1][0]), 6 * n * (e[2][1] - 2 * e[1][1] + e[0][1]) + 6 * t * (e[3][1] - 2 * e[2][1] + e[1][1])];
};
function nn(e) {
	let t = [0];
	for (let n = 1; n < e.length; n++) t.push(t[n - 1] + Math.hypot(e[n][0] - e[n - 1][0], e[n][1] - e[n - 1][1]));
	let n = t[t.length - 1] || 1;
	return t.map((e) => e / n);
}
var rn = (e, t) => Math.hypot(e[0] - t[0], e[1] - t[1]);
function an(e, t, n, r) {
	let i = e[0], a = e[e.length - 1], o = 0, s = 0, c = 0, l = 0, u = 0;
	for (let d = 0; d < e.length; d++) {
		let f = t[d], p = 1 - f, m = Xt(n, 3 * p * p * f), h = Xt(r, 3 * p * f * f);
		o += Zt(m, m), s += Zt(m, h), c += Zt(h, h);
		let g = Jt(e[d], Yt(Xt(i, p * p * p + 3 * p * p * f), Xt(a, 3 * p * f * f + f * f * f)));
		l += Zt(m, g), u += Zt(h, g);
	}
	let d = o * c - s * s, f = rn(i, a), p = Math.abs(d) > 1e-12 ? (l * c - u * s) / d : NaN, m = Math.abs(d) > 1e-12 ? (o * u - s * l) / d : NaN, h = 1e-6 * f;
	return !(p > h) || !(m > h) ? p = m = f / 3 : (p = Math.min(p, f / 2), m = Math.min(m, f / 2)), [
		i,
		Yt(i, Xt(n, p)),
		Yt(a, Xt(r, m)),
		a
	];
}
function on(e, t, n) {
	return n.map((n, r) => {
		let i = Jt($t(e, n), t[r]), a = en(e, n), o = tn(e, n), s = Zt(a, a) + Zt(i, o);
		return s === 0 ? n : Math.min(1, Math.max(0, n - Zt(i, a) / s));
	});
}
function sn(e, t, n) {
	let r = 0, i = Math.floor(t.length / 2);
	for (let a = 1; a < t.length - 1; a++) {
		let o = $t(e, n[a]), s = (o[0] - t[a][0]) ** 2 + (o[1] - t[a][1]) ** 2;
		s > r && (r = s, i = a);
	}
	return [r, i];
}
function cn(e, t, n, r) {
	let i = 0, a = t;
	for (;;) {
		let t = a + r;
		if (t < 0 || t >= e.length) return e[a];
		let o = rn(e[a], e[t]);
		if (i + o >= n) {
			let r = o ? (n - i) / o : 0;
			return [e[a][0] + (e[t][0] - e[a][0]) * r, e[a][1] + (e[t][1] - e[a][1]) * r];
		}
		i += o, a = t;
	}
}
function ln(e, t, n, r) {
	return Qt(Jt(cn(e, t, n, r), e[t]));
}
function un(e, t) {
	let n = [e[0]];
	for (let r = 1; r < e.length; r++) {
		let i = e[r - 1], a = e[r], o = Math.max(1, Math.ceil(rn(i, a) / t));
		for (let e = 1; e <= o; e++) n.push([i[0] + (a[0] - i[0]) * e / o, i[1] + (a[1] - i[1]) * e / o]);
	}
	return n;
}
var dn = (e) => e.reduce((t, n, r) => r ? t + rn(e[r - 1], n) : 0, 0);
function fn(e, t) {
	let n = e[0], r = e[e.length - 1];
	return rn(n, r) < 1e-9 ? !1 : e.every((e) => Vt(e, n, r) <= t);
}
var pn = 4e3;
function mn(e, t, n, r, i, a, o = 0) {
	let s = e.length, c = e[0], l = e[s - 1];
	if (s <= 2 || a.length >= pn) {
		let e = Qt(Jt(l, c)), t = rn(c, l) / 3;
		a.push([
			c,
			Yt(c, Xt(e, t)),
			Jt(l, Xt(e, t)),
			l
		]);
		return;
	}
	let u = nn(e), d = an(e, u, t, n), [f, p] = sn(d, e, u);
	if (f <= r) return void a.push(d);
	if (f <= r * 16) {
		for (let i = 0; i < 6; i++) if (u = on(d, e, u), d = an(e, u, t, n), [f, p] = sn(d, e, u), f <= r) return void a.push(d);
	}
	if (o > 40) return void a.push(d);
	p = Math.min(s - 2, Math.max(1, p));
	let m = Math.min(i, dn(e) / 4), h = Qt(Jt(cn(e, p, m, -1), cn(e, p, m, 1)));
	h[0] === 0 && h[1] === 0 && (h = Qt(Jt(e[p - 1], e[p + 1]))), mn(e.slice(0, p + 1), t, h, r, i, a, o + 1), mn(e.slice(p), Xt(h, -1), n, r, i, a, o + 1);
}
function hn(e, t, n) {
	let r = Qt(Jt(t, e)), i = Qt(Jt(n, t));
	return r[0] === 0 && r[1] === 0 || i[0] === 0 && i[1] === 0 ? 0 : Math.acos(Math.max(-1, Math.min(1, Zt(r, i))));
}
function gn(e, t, n, r) {
	let i = e.length, a = (t) => e[(t % i + i) % i], o = t ? [
		...e,
		...e,
		...e
	] : e, s = [];
	for (let e = +!t; e < (t ? i : i - 1); e++) {
		let c = t ? e + i : e, l = hn(cn(o, c, n, -1), a(e), cn(o, c, n, 1));
		l >= r && s.push({
			i: e,
			a: l
		});
	}
	s.sort((e, t) => t.a - e.a);
	let c = [];
	for (let e of s) c.every((t) => rn(a(t), a(e.i)) > n) && c.push(e.i);
	return c.sort((e, t) => e - t);
}
function _n(e, t, n, r, i, a) {
	if (e.length < 2) return;
	if (e.length === 2 || fn(e, t)) {
		mn([e[0], e[e.length - 1]], [0, 0], [0, 0], 0, n, r);
		return;
	}
	let o = dn(e), s = un(e, Math.max(t, o / 800)), c = Math.min(n, o / 4);
	mn(s, i ?? ln(s, 0, c, 1), a ?? ln(s, s.length - 1, c, -1), Math.max(t, 1e-6) ** 2, n, r);
}
function vn(e, t, n = !1, r = {}) {
	let i = bt(e.filter((e) => Number.isFinite(e[0]) && Number.isFinite(e[1])));
	if (n && i.length > 1 && rn(i[0], i[i.length - 1]) < 1e-9 && (i = i.slice(0, -1)), i.length < 2) return "";
	if (i.length === 2) return `M${Kt(i[0])}L${Kt(i[1])}${n ? "Z" : ""}`;
	t = Math.max(t, 1e-6);
	let a = dn(n ? [...i, i[0]] : i), o = Math.max(1e-9, Math.min(t * 4, a / 16)), s = (r.cornerDeg ?? 55) * Math.PI / 180, c = r.cornerDeg !== void 0 && r.cornerDeg >= 180 ? [] : gn(i, n, o, s), l = [];
	if (!n) {
		let e = [
			0,
			...c,
			i.length - 1
		];
		for (let n = 0; n + 1 < e.length; n++) _n(i.slice(e[n], e[n + 1] + 1), t, o, l);
	} else if (c.length) {
		let e = i.length, n = [...i.slice(c[0]), ...i.slice(0, c[0])], r = [...c.map((t) => (t - c[0] + e) % e), e], a = [...n, n[0]];
		for (let e = 0; e + 1 < r.length; e++) _n(a.slice(r[e], r[e + 1] + 1), t, o, l);
	} else {
		let e = i.length, n = 1, r = -1;
		for (let t = 1; t < e; t++) {
			let e = rn(i[t], i[0]);
			e > r && (r = e, n = t);
		}
		let a = [
			...i,
			...i,
			...i
		], s = (t) => Qt(Jt(cn(a, t + e, o, 1), cn(a, t + e, o, -1))), c = s(0), u = s(n);
		_n(i.slice(0, n + 1), t, o, l, c, Xt(u, -1)), _n([...i.slice(n), i[0]], t, o, l, u, Xt(c, -1));
	}
	if (!l.length) return "";
	let u = (e) => {
		let t = Qt(Jt(e[3], e[0])), n = rn(e[0], e[3]) / 3;
		return rn(e[1], Yt(e[0], Xt(t, n))) < 1e-9 && rn(e[2], Jt(e[3], Xt(t, n))) < 1e-9;
	}, d = `M${Kt(l[0][0])}`;
	for (let e of l) d += u(e) ? `L${Kt(e[3])}` : `C${Kt(e[1])} ${Kt(e[2])} ${Kt(e[3])}`;
	return d + (n ? "Z" : "");
}
function yn(e, t, n = {}) {
	return e.flatMap((e) => e.map((e) => vn(e, t, !0, n))).join("");
}
// src/addons/vectorize/lineart.ts
function bn(e) {
	let t = 0, n = 0;
	for (let r = 0; r < 256; r++) t += e[r], n += r * e[r];
	let r = 0, i = 0, a = 0, o = 128;
	for (let s = 0; s < 256; s++) {
		if (r += e[s], !r) continue;
		let c = t - r;
		if (!c) break;
		i += s * e[s];
		let l = i / r, u = (n - i) / c, d = r * c * (l - u) * (l - u);
		d > a && (a = d, o = s);
	}
	return o;
}
function xn(e, t, n, r) {
	if (!(r > .05)) return e;
	let i = Math.max(1, Math.ceil(r * 3)), a = new Float32Array(2 * i + 1), o = 0;
	for (let e = -i; e <= i; e++) o += a[e + i] = Math.exp(-(e * e) / (2 * r * r));
	for (let e = 0; e < a.length; e++) a[e] /= o;
	let s = new Float32Array(t * n);
	for (let r = 0; r < n; r++) {
		let n = r * t;
		for (let r = 0; r < t; r++) {
			let o = 0;
			for (let s = -i; s <= i; s++) o += a[s + i] * e[n + Math.min(t - 1, Math.max(0, r + s))];
			s[n + r] = o;
		}
	}
	for (let r = 0; r < t; r++) for (let o = 0; o < n; o++) {
		let c = 0;
		for (let e = -i; e <= i; e++) c += a[e + i] * s[Math.min(n - 1, Math.max(0, o + e)) * t + r];
		e[o * t + r] = c;
	}
	return e;
}
function Sn(e, t, n, r) {
	let i = /* @__PURE__ */ new Float64Array(256);
	for (let t = 0; t < e.length; t++) i[Math.max(0, Math.min(255, Math.round(e[t])))]++;
	let a = r.threshold >= 0 ? r.threshold : bn(i), o = new Float32Array(t * n);
	if (!(r.adaptive > 0)) {
		for (let t = 0; t < e.length; t++) o[t] = e[t] - a;
		return {
			field: o,
			threshold: a
		};
	}
	let s = t + 1, c = new Float64Array(s * (n + 1));
	for (let r = 0; r < n; r++) {
		let n = 0;
		for (let i = 0; i < t; i++) n += e[r * t + i], c[(r + 1) * s + i + 1] = c[r * s + i + 1] + n;
	}
	let l = Math.max(1, Math.round(r.adaptive)), u = Math.max(0, Math.min(.5, r.sensitivity / 100)), d = a * .55, f = a + (255 - a) * .6;
	for (let r = 0; r < n; r++) {
		let i = Math.max(0, r - l), a = Math.min(n, r + l + 1);
		for (let n = 0; n < t; n++) {
			let p = Math.max(0, n - l), m = Math.min(t, n + l + 1), h = (c[a * s + m] - c[i * s + m] - c[a * s + p] + c[i * s + p]) / ((m - p) * (a - i)), g = Math.min(f, Math.max(d, h * (1 - u)));
			o[r * t + n] = e[r * t + n] - g;
		}
	}
	return {
		field: o,
		threshold: a
	};
}
function Cn(e, t, n) {
	let r = t + 2, i = n + 2, a = (n, a) => n <= 0 || a <= 0 || n >= r - 1 || a >= i - 1 ? 1 : e[(a - 1) * t + (n - 1)], o = (e, t) => [e - .5, t - .5], s = (e, t, n) => (t * r + e) * 2 + +!!n, c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = (e, t, n, r) => {
		let i = n === r ? .5 : Math.max(0, Math.min(1, n / (n - r)));
		return [e[0] + (t[0] - e[0]) * i, e[1] + (t[1] - e[1]) * i];
	};
	for (let e = 0; e < i - 1; e++) for (let t = 0; t < r - 1; t++) {
		let n = [
			a(t, e),
			a(t + 1, e),
			a(t + 1, e + 1),
			a(t, e + 1)
		], r = n.map((e) => e < 0), i = +!!r[0] | (r[1] ? 2 : 0) | (r[2] ? 4 : 0) | (r[3] ? 8 : 0);
		if (i === 0 || i === 15) continue;
		let d = [
			o(t, e),
			o(t + 1, e),
			o(t + 1, e + 1),
			o(t, e + 1)
		], f = [
			[0, 1],
			[1, 2],
			[3, 2],
			[0, 3]
		], p = [
			s(t, e, !1),
			s(t + 1, e, !0),
			s(t, e + 1, !1),
			s(t, e, !0)
		], m = (e) => u(d[f[e][0]], d[f[e][1]], n[f[e][0]], n[f[e][1]]), h, g = (e) => [
			[0, 3],
			[0, 1],
			[1, 2],
			[2, 3]
		][e].concat(e), _ = r.filter(Boolean).length;
		if (_ === 1 || _ === 3) h = [g(r.findIndex((e) => e === (_ === 1)))];
		else if (i === 5 || i === 10) {
			let e = (n[0] + n[1] + n[2] + n[3]) / 4 < 0;
			h = [
				0,
				1,
				2,
				3
			].filter((t) => r[t] !== e).map(g);
		} else h = r[0] === r[1] ? [[
			3,
			1,
			0
		]] : [[
			0,
			2,
			0
		]];
		for (let [e, t, n] of h) {
			let i = e, a = t, o = m(i), s = m(a), u = d[n];
			(s[0] - o[0]) * (u[1] - o[1]) - (s[1] - o[1]) * (u[0] - o[0]) < 0 !== r[n] && ([i, a] = [a, i]), c.set(p[i], p[a]), l.has(p[i]) || l.set(p[i], m(i)), l.has(p[a]) || l.set(p[a], m(a));
		}
	}
	let d = [], f = /* @__PURE__ */ new Set();
	for (let e of c.keys()) {
		if (f.has(e)) continue;
		let t = [], n = e;
		for (; n !== void 0 && !f.has(n);) f.add(n), t.push(l.get(n)), n = c.get(n);
		t.length >= 3 && d.push(t);
	}
	return d;
}
function wn(e, t) {
	let n = e.length, r = (e) => (Math.round(e * 10) / 10).toString();
	if (n < 3) return "";
	let i = (t) => {
		let r = e[(t - 1 + n) % n], i = e[t], a = e[(t + 1) % n], o = [i[0] - r[0], i[1] - r[1]], s = [a[0] - i[0], a[1] - i[1]], c = Math.hypot(o[0], o[1]), l = Math.hypot(s[0], s[1]);
		return !c || !l ? 0 : Math.acos(Math.max(-1, Math.min(1, (o[0] * s[0] + o[1] * s[1]) / (c * l)))) * 180 / Math.PI;
	}, a = e.map((e, n) => i(n) >= t), o = `M${r(e[0][0])} ${r(e[0][1])}`;
	for (let t = 0; t < n; t++) {
		let i = e[(t - 1 + n) % n], s = e[t], c = e[(t + 1) % n], l = e[(t + 2) % n], u = a[t] ? [s[0] + (c[0] - s[0]) / 3, s[1] + (c[1] - s[1]) / 3] : [s[0] + (c[0] - i[0]) / 6, s[1] + (c[1] - i[1]) / 6], d = (t + 1) % n, f = a[d] ? [c[0] - (c[0] - s[0]) / 3, c[1] - (c[1] - s[1]) / 3] : [c[0] - (l[0] - s[0]) / 6, c[1] - (l[1] - s[1]) / 6];
		o += a[t] && a[d] ? `L${r(c[0])} ${r(c[1])}` : `C${r(u[0])} ${r(u[1])} ${r(f[0])} ${r(f[1])} ${r(c[0])} ${r(c[1])}`;
	}
	return o + "Z";
}
var Tn = (e) => `M${e.map((e) => `${Math.round(e[0] * 10) / 10} ${Math.round(e[1] * 10) / 10}`).join("L")}Z`;
function En(e, t = {}) {
	let { width: n, height: r, data: i } = e, a = new Float32Array(n * r);
	for (let e = 0; e < n * r; e++) {
		let n = i[e * 4 + 3] / 255, r = (.299 * i[e * 4] + .587 * i[e * 4 + 1] + .114 * i[e * 4 + 2]) * n + 255 * (1 - n);
		a[e] = t.invert ? 255 - r : r;
	}
	xn(a, n, r, Math.max(0, Math.min(4, t.blur ?? 1)));
	let { field: o, threshold: s } = Sn(a, n, r, {
		threshold: t.threshold ?? -1,
		adaptive: Math.max(0, t.adaptive ?? 0),
		sensitivity: t.sensitivity ?? 12
	}), c = Cn(o, n, r), l = Math.max(0, t.minArea ?? 8), u = Math.max(0, t.minHole ?? t.minArea ?? 8), d = [], f = [];
	for (let e of c) {
		let i = ft(e);
		if (i < 0) {
			if (-i < l) continue;
			let a = Dn(e);
			if (t.clearBorder && (a[0] <= 1 || a[1] <= 1 || a[2] >= n - 1 || a[3] >= r - 1)) continue;
			d.push({
				r: e,
				a: -i,
				box: a
			});
		} else i >= u && f.push({
			r: e,
			a: i
		});
	}
	let p = f.filter((e) => {
		let t = e.r[0];
		return d.some((n) => n.a > e.a && t[0] >= n.box[0] && t[0] <= n.box[2] && t[1] >= n.box[1] && t[1] <= n.box[3] && yt(t, n.r));
	}), m = Math.max(.05, t.tolerance ?? .5), h = Math.max(10, Math.min(175, t.corner ?? 55)), g = (e) => t.curves === !1 ? Tn(e) : wn(e, h), _ = d.map((e) => Ut(e.r, m)).filter((e) => e.length >= 3), v = p.map((e) => Ut(e.r, m)).filter((e) => e.length >= 3), y = [..._, ...v].map(g).join(""), b = p.reduce((e, t) => e + t.a, 0), x = {
		width: n,
		height: r,
		d: y,
		area: d.reduce((e, t) => e + t.a, 0) - b,
		rings: _.length + v.length,
		threshold: s
	};
	return t.paper && v.length && (x.paperD = v.map(g).join(""), x.paperArea = b), x;
}
function Dn(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let a of e) a[0] < t && (t = a[0]), a[0] > r && (r = a[0]), a[1] < n && (n = a[1]), a[1] > i && (i = a[1]);
	return [
		t,
		n,
		r,
		i
	];
}
var On = (e) => "#" + e.map((e) => Math.round(e).toString(16).padStart(2, "0")).join("");
function kn(e) {
	let t = e >>> 0;
	return () => {
		t = t + 1831565813 >>> 0;
		let e = t;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
var An = (e, t) => (e[0] - t[0]) ** 2 + (e[1] - t[1]) ** 2 + (e[2] - t[2]) ** 2;
function jn(e, t) {
	let n = e.width * e.height, r = Math.max(1, Math.floor(n / 3e4)), i = [];
	for (let t = 0; t < n; t += r) (e.data[t * 4 + 3] ?? 255) < 128 || i.push([
		e.data[t * 4],
		e.data[t * 4 + 1],
		e.data[t * 4 + 2]
	]);
	if (!i.length) return [];
	let a = kn(24301), o = /* @__PURE__ */ new Map(), s = 0, c = 0;
	for (let e of i) {
		let t = e[0] >> 4 << 8 | e[1] >> 4 << 4 | e[2] >> 4, n = (o.get(t) ?? 0) + 1;
		o.set(t, n), n > s && (s = n, c = t);
	}
	let l = i.find((e) => (e[0] >> 4 << 8 | e[1] >> 4 << 4 | e[2] >> 4) === c), u = [l.slice()], d = i.map((e) => An(e, l));
	for (; u.length < t;) {
		let e = 0;
		for (let t of d) e += t;
		if (e <= 0) break;
		let t = i[0], n = Infinity;
		for (let r = 0; r < 8; r++) {
			let r = a() * e, o = 0;
			for (; o < d.length - 1 && (r -= d[o], !(r <= 0)); o++);
			let s = i[o], c = 0;
			for (let e = 0; e < i.length; e++) c += Math.min(d[e], An(i[e], s));
			c < n && (n = c, t = s);
		}
		t = t.slice(), u.push(t);
		for (let e = 0; e < i.length; e++) d[e] = Math.min(d[e], An(i[e], t));
	}
	for (let e = 0; e < 10; e++) {
		let e = u.map(() => [
			0,
			0,
			0,
			0
		]);
		for (let t of i) {
			let n = Mn(u, t[0], t[1], t[2]);
			e[n][0] += t[0], e[n][1] += t[1], e[n][2] += t[2], e[n][3]++;
		}
		let t = 0;
		if (u = u.map((n, r) => {
			if (!e[r][3]) return n;
			let i = [
				e[r][0] / e[r][3],
				e[r][1] / e[r][3],
				e[r][2] / e[r][3]
			];
			return t = Math.max(t, An(n, i)), i;
		}), t < .25) break;
	}
	let f = [];
	for (let e of u) f.some((t) => An(t, e) < 100) || f.push(e);
	return f;
}
function Mn(e, t, n, r) {
	let i = 0, a = Infinity;
	for (let o = 0; o < e.length; o++) {
		let s = e[o][0] - t, c = e[o][1] - n, l = e[o][2] - r, u = s * s + c * c + l * l;
		u < a && (a = u, i = o);
	}
	return i;
}
function Nn(e, t) {
	let n = new Int16Array(e.width * e.height);
	for (let r = 0; r < n.length; r++) n[r] = (e.data[r * 4 + 3] ?? 255) < 128 ? -1 : Mn(t, e.data[r * 4], e.data[r * 4 + 1], e.data[r * 4 + 2]);
	return n;
}
function Pn(e, t, n, r, i) {
	let a = e, o = new Int32Array(i + 1);
	for (let e = 0; e < r; e++) {
		let e = new Int16Array(a.length);
		for (let r = 0; r < n; r++) for (let s = 0; s < t; s++) {
			o.fill(0);
			for (let e = -1; e <= 1; e++) for (let i = -1; i <= 1; i++) {
				let c = s + i, l = r + e;
				c < 0 || l < 0 || c >= t || l >= n || o[a[l * t + c] + 1]++;
			}
			let c = a[r * t + s], l = o[c + 1], u = c, d = -1;
			for (let e = 0; e <= i; e++) e !== c + 1 && o[e] > d && (d = o[e], u = e - 1);
			e[r * t + s] = l <= 3 && d >= l || d > l + 1 ? u : c;
		}
		a = e;
	}
	return a;
}
var Fn = [
	1,
	0,
	-1,
	0
], In = [
	0,
	1,
	0,
	-1
];
function Ln(e, t, n) {
	let r = t + 1, i = new Uint8Array(r * (n + 1)), a = (r, i) => r >= 0 && i >= 0 && r < t && i < n && e[i * t + r] === 1;
	for (let o = 0; o < n; o++) for (let n = 0; n < t; n++) e[o * t + n] && (a(n, o - 1) || (i[o * r + n] |= 1), a(n + 1, o) || (i[o * r + n + 1] |= 2), a(n, o + 1) || (i[(o + 1) * r + n + 1] |= 4), a(n - 1, o) || (i[(o + 1) * r + n] |= 8));
	let o = [];
	for (let e = 0; e < i.length; e++) for (; i[e];) {
		let t = i[e] & 1 ? 0 : i[e] & 2 ? 1 : i[e] & 4 ? 2 : 3, n = e % r, a = e / r | 0, s = n, c = a, l = [], u = -1;
		for (; i[c * r + s] &= ~(1 << t), t !== u && l.push([s, c]), u = t, s += Fn[t], c += In[t], s !== n || c !== a;) {
			let e = i[c * r + s], n = [
				(t + 1) % 4,
				t,
				(t + 3) % 4
			].find((t) => e & 1 << t);
			if (n === void 0) break;
			t = n;
		}
		l.length >= 3 && o.push(l);
	}
	return o;
}
var Rn = 3;
function zn(e) {
	let t = e.length;
	if (t < 3) return e;
	let n = (n) => {
		let r = e[n], i = e[(n + 1) % t];
		return Math.abs(i[0] - r[0]) + Math.abs(i[1] - r[1]);
	}, r = [];
	for (let i = 0; i < t; i++) {
		let a = e[i], o = e[(i + 1) % t];
		Math.min(n((i + t - 1) % t), n(i)) >= Rn && r.push([a[0], a[1]]), r.push([(a[0] + o[0]) / 2, (a[1] + o[1]) / 2]);
	}
	return r;
}
var Bn = (e) => String(Math.round(e * 100) / 100), Vn = (e) => `${Bn(e[0])} ${Bn(e[1])}`;
function Hn(e, t) {
	let n = e.length;
	if (n < 3) return "";
	let r = Math.max(6, 12 * t), i = e.map((t, i) => {
		let a = e[(i + n - 1) % n], o = e[(i + 1) % n], s = t[0] - a[0], c = t[1] - a[1], l = o[0] - t[0], u = o[1] - t[1], d = Math.hypot(s, c), f = Math.hypot(l, u);
		if (!d || !f) return !0;
		let p = Math.acos(Math.max(-1, Math.min(1, (s * l + c * u) / (d * f)))) * 180 / Math.PI;
		return p >= 70 || p >= 35 && Math.min(d, f) >= r;
	});
	if (i.every(Boolean)) return `M${e.map(Vn).join("L")}Z`;
	let a = (t) => {
		let r = e[t % n], i = e[(t + 1) % n];
		return [(r[0] + i[0]) / 2, (r[1] + i[1]) / 2];
	}, o = `M${Vn(a(n - 1))}`;
	for (let t = 0; t < n; t++) {
		let r = e[t], s = a(t + n - 1), c = a(t);
		i[t] ? o += `L${Vn(r)}L${Vn(c)}` : o += `Q${Vn([2 * r[0] - (s[0] + c[0]) / 2, 2 * r[1] - (s[1] + c[1]) / 2])} ${Vn(c)}`;
	}
	return o + "Z";
}
function Un(e) {
	if (!Array.isArray(e)) return [];
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		if (typeof r != "string") continue;
		let e = r.trim().toLowerCase();
		if (/^#[0-9a-f]{3}$/.test(e) && (e = "#" + e.slice(1).split("").map((e) => e + e).join("")), /^#[0-9a-f]{6}$/.test(e) && !n.has(e) && (n.add(e), t.push([
			1,
			3,
			5
		].map((t) => parseInt(e.slice(t, t + 2), 16))), t.length >= 32)) break;
	}
	return t;
}
function Wn(e, t = {}) {
	let { width: n, height: r } = e;
	if (t.mode === "lineart") {
		if (!(n > 0 && r > 0) || n * r > 9e6) throw Error("taille d'image invalide ou trop grande");
		let i = Un([t.lineart?.ink ?? "#000000"])[0] ?? [
			0,
			0,
			0
		], a = En(e, {
			tolerance: t.tolerance,
			minArea: t.minArea,
			curves: t.curves,
			...t.lineart
		}), o = On(i), s = a.d.length > (t.maxChars ?? 4e6), c = t.lineart?.paper ? On(Un([t.lineart.paper])[0] ?? [
			255,
			255,
			255
		]) : "", l = a.d && !s ? [{
			color: o,
			d: a.d,
			area: a.area
		}] : [];
		return l.length && c && a.paperD && l.unshift({
			color: c,
			d: a.paperD,
			area: a.paperArea ?? 0
		}), {
			width: n,
			height: r,
			layers: l,
			palette: [o, c || "#ffffff"],
			truncated: s
		};
	}
	if (!(n > 0 && r > 0) || n * r > 2e6) throw Error("taille d'image invalide ou trop grande");
	let i = Math.max(2, Math.min(32, Math.round(t.colors ?? 8))), a = Math.max(.1, t.tolerance ?? 1), o = Math.max(0, t.minArea ?? 4), s = t.maxChars ?? 15e5, c = Un(t.palette), l = c.length ? c : jn(e, i);
	if (!l.length) return {
		width: n,
		height: r,
		layers: [],
		palette: [],
		truncated: !1
	};
	let u = Nn(e, l);
	(t.denoise ?? 1) > 0 && (u = Pn(u, n, r, Math.min(3, Math.round(t.denoise ?? 1)), l.length));
	let d = Array(l.length).fill(0);
	for (let e of u) e >= 0 && d[e]++;
	let f = l.map((e, t) => t).filter((e) => d[e] > 0).sort((e, t) => d[t] - d[e]), p = t.stack !== !1, m = [], h = 0, g = !1;
	for (let e = 0; e < f.length; e++) {
		let i = new Set(p ? f.slice(e) : [f[e]]), c = new Uint8Array(n * r);
		for (let e = 0; e < c.length; e++) u[e] >= 0 && i.has(u[e]) && (c[e] = 1);
		let d = xt(Ln(c, n, r));
		if (d = d.filter((e) => ht([e]) >= o), !d.length || (d = d.map((e) => e.map((e) => Ut(zn(e), a)).filter((e) => e.length >= 3 && pt(e) > .25)).filter((e) => e.length), !d.length)) continue;
		let _ = d.flatMap((e) => e), v = t.curves ? _.map((e) => Hn(e, a)).join("") : jt(_);
		if (v) {
			if (h += v.length, h > s) {
				g = !0;
				break;
			}
			m.push({
				color: On(l[f[e]]),
				d: v,
				area: ht(d)
			});
		}
	}
	return {
		width: n,
		height: r,
		layers: m,
		palette: f.map((e) => On(l[e])),
		truncated: g
	};
}
function Gn(e, t) {
	let n = e.layers.map((e) => `<path fill="${e.color}" fill-rule="evenodd" d="${e.d}"/>`).join(""), r = t && t.width > 0 && t.height > 0 ? ` width="${Math.round(t.width)}" height="${Math.round(t.height)}"` : "";
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${e.width} ${e.height}"${r}>${n}</svg>`;
}
// src/addons/vectorize/worker-source.ts
var Kn = "\"use strict\";(()=>{var ae=Object.create;var Qt=Object.defineProperty;var pe=Object.getOwnPropertyDescriptor;var ge=Object.getOwnPropertyNames;var me=Object.getPrototypeOf,xe=Object.prototype.hasOwnProperty;var ye=(l,s)=>()=>{try{return s||l((s={exports:{}}).exports,s),s.exports}catch(u){throw s=0,u}};var de=(l,s,u,p)=>{if(s&&typeof s==\"object\"||typeof s==\"function\")for(let m of ge(s))!xe.call(l,m)&&m!==u&&Qt(l,m,{get:()=>s[m],enumerable:!(p=pe(s,m))||p.enumerable});return l};var be=(l,s,u)=>(u=l!=null?ae(me(l)):{},de(s||!l||!l.__esModule?Qt(u,\"default\",{value:l,enumerable:!0}):u,l));var Zt=ye((At,It)=>{(function(l,s){typeof At==\"object\"&&typeof It<\"u\"?It.exports=s():typeof define==\"function\"&&define.amd?define(s):(l=typeof globalThis<\"u\"?globalThis:l||self,l.polygonClipping=s())})(At,(function(){\"use strict\";function l(o,t){var e={label:0,sent:function(){if(r[0]&1)throw r[1];return r[1]},trys:[],ops:[]},n,i,r,f;return f={next:h(0),throw:h(1),return:h(2)},typeof Symbol==\"function\"&&(f[Symbol.iterator]=function(){return this}),f;function h(g){return function(R){return x([g,R])}}function x(g){if(n)throw new TypeError(\"Generator is already executing.\");for(;e;)try{if(n=1,i&&(r=g[0]&2?i.return:g[0]?i.throw||((r=i.return)&&r.call(i),0):i.next)&&!(r=r.call(i,g[1])).done)return r;switch(i=0,r&&(g=[g[0]&2,r.value]),g[0]){case 0:case 1:r=g;break;case 4:return e.label++,{value:g[1],done:!1};case 5:e.label++,i=g[1],g=[0];continue;case 7:g=e.ops.pop(),e.trys.pop();continue;default:if(r=e.trys,!(r=r.length>0&&r[r.length-1])&&(g[0]===6||g[0]===2)){e=0;continue}if(g[0]===3&&(!r||g[1]>r[0]&&g[1]<r[3])){e.label=g[1];break}if(g[0]===6&&e.label<r[1]){e.label=r[1],r=g;break}if(r&&e.label<r[2]){e.label=r[2],e.ops.push(g);break}r[2]&&e.ops.pop(),e.trys.pop();continue}g=t.call(o,e)}catch(R){g=[6,R],i=0}finally{n=r=0}if(g[0]&5)throw g[1];return{value:g[0]?g[1]:void 0,done:!0}}}var s=(function(){function o(t,e){this.next=null,this.key=t,this.data=e,this.left=null,this.right=null}return o})();function u(o,t){return o>t?1:o<t?-1:0}function p(o,t,e){for(var n=new s(null,null),i=n,r=n;;){var f=e(o,t.key);if(f<0){if(t.left===null)break;if(e(o,t.left.key)<0){var h=t.left;if(t.left=h.right,h.right=t,t=h,t.left===null)break}r.left=t,r=t,t=t.left}else if(f>0){if(t.right===null)break;if(e(o,t.right.key)>0){var h=t.right;if(t.right=h.left,h.left=t,t=h,t.right===null)break}i.right=t,i=t,t=t.right}else break}return i.right=t.left,r.left=t.right,t.left=n.right,t.right=n.left,t}function m(o,t,e,n){var i=new s(o,t);if(e===null)return i.left=i.right=null,i;e=p(o,e,n);var r=n(o,e.key);return r<0?(i.left=e.left,i.right=e,e.left=null):r>=0&&(i.right=e.right,i.left=e,e.right=null),i}function M(o,t,e){var n=null,i=null;if(t){t=p(o,t,e);var r=e(t.key,o);r===0?(n=t.left,i=t.right):r<0?(i=t.right,t.right=null,n=t):(n=t.left,t.left=null,i=t)}return{left:n,right:i}}function v(o,t,e){return t===null?o:(o===null||(t=p(o.key,t,e),t.left=o),t)}function a(o,t,e,n,i){if(o){n(\"\"+t+(e?\"\\u2514\\u2500\\u2500 \":\"\\u251C\\u2500\\u2500 \")+i(o)+`\n`);var r=t+(e?\"    \":\"\\u2502   \");o.left&&a(o.left,r,!1,n,i),o.right&&a(o.right,r,!0,n,i)}}var y=(function(){function o(t){t===void 0&&(t=u),this._root=null,this._size=0,this._comparator=t}return o.prototype.insert=function(t,e){return this._size++,this._root=m(t,e,this._root,this._comparator)},o.prototype.add=function(t,e){var n=new s(t,e);this._root===null&&(n.left=n.right=null,this._size++,this._root=n);var i=this._comparator,r=p(t,this._root,i),f=i(t,r.key);return f===0?this._root=r:(f<0?(n.left=r.left,n.right=r,r.left=null):f>0&&(n.right=r.right,n.left=r,r.right=null),this._size++,this._root=n),this._root},o.prototype.remove=function(t){this._root=this._remove(t,this._root,this._comparator)},o.prototype._remove=function(t,e,n){var i;if(e===null)return null;e=p(t,e,n);var r=n(t,e.key);return r===0?(e.left===null?i=e.right:(i=p(t,e.left,n),i.right=e.right),this._size--,i):e},o.prototype.pop=function(){var t=this._root;if(t){for(;t.left;)t=t.left;return this._root=p(t.key,this._root,this._comparator),this._root=this._remove(t.key,this._root,this._comparator),{key:t.key,data:t.data}}return null},o.prototype.findStatic=function(t){for(var e=this._root,n=this._comparator;e;){var i=n(t,e.key);if(i===0)return e;i<0?e=e.left:e=e.right}return null},o.prototype.find=function(t){return this._root&&(this._root=p(t,this._root,this._comparator),this._comparator(t,this._root.key)!==0)?null:this._root},o.prototype.contains=function(t){for(var e=this._root,n=this._comparator;e;){var i=n(t,e.key);if(i===0)return!0;i<0?e=e.left:e=e.right}return!1},o.prototype.forEach=function(t,e){for(var n=this._root,i=[],r=!1;!r;)n!==null?(i.push(n),n=n.left):i.length!==0?(n=i.pop(),t.call(e,n),n=n.right):r=!0;return this},o.prototype.range=function(t,e,n,i){for(var r=[],f=this._comparator,h=this._root,x;r.length!==0||h;)if(h)r.push(h),h=h.left;else{if(h=r.pop(),x=f(h.key,e),x>0)break;if(f(h.key,t)>=0&&n.call(i,h))return this;h=h.right}return this},o.prototype.keys=function(){var t=[];return this.forEach(function(e){var n=e.key;return t.push(n)}),t},o.prototype.values=function(){var t=[];return this.forEach(function(e){var n=e.data;return t.push(n)}),t},o.prototype.min=function(){return this._root?this.minNode(this._root).key:null},o.prototype.max=function(){return this._root?this.maxNode(this._root).key:null},o.prototype.minNode=function(t){if(t===void 0&&(t=this._root),t)for(;t.left;)t=t.left;return t},o.prototype.maxNode=function(t){if(t===void 0&&(t=this._root),t)for(;t.right;)t=t.right;return t},o.prototype.at=function(t){for(var e=this._root,n=!1,i=0,r=[];!n;)if(e)r.push(e),e=e.left;else if(r.length>0){if(e=r.pop(),i===t)return e;i++,e=e.right}else n=!0;return null},o.prototype.next=function(t){var e=this._root,n=null;if(t.right){for(n=t.right;n.left;)n=n.left;return n}for(var i=this._comparator;e;){var r=i(t.key,e.key);if(r===0)break;r<0?(n=e,e=e.left):e=e.right}return n},o.prototype.prev=function(t){var e=this._root,n=null;if(t.left!==null){for(n=t.left;n.right;)n=n.right;return n}for(var i=this._comparator;e;){var r=i(t.key,e.key);if(r===0)break;r<0?e=e.left:(n=e,e=e.right)}return n},o.prototype.clear=function(){return this._root=null,this._size=0,this},o.prototype.toList=function(){return L(this._root)},o.prototype.load=function(t,e,n){e===void 0&&(e=[]),n===void 0&&(n=!1);var i=t.length,r=this._comparator;if(n&&w(t,e,0,i-1,r),this._root===null)this._root=P(t,e,0,i),this._size=i;else{var f=b(this.toList(),S(t,e),r);i=this._size+i,this._root=B({head:f},0,i)}return this},o.prototype.isEmpty=function(){return this._root===null},Object.defineProperty(o.prototype,\"size\",{get:function(){return this._size},enumerable:!0,configurable:!0}),Object.defineProperty(o.prototype,\"root\",{get:function(){return this._root},enumerable:!0,configurable:!0}),o.prototype.toString=function(t){t===void 0&&(t=function(n){return String(n.key)});var e=[];return a(this._root,\"\",!0,function(n){return e.push(n)},t),e.join(\"\")},o.prototype.update=function(t,e,n){var i=this._comparator,r=M(t,this._root,i),f=r.left,h=r.right;i(t,e)<0?h=m(e,n,h,i):f=m(e,n,f,i),this._root=v(f,h,i)},o.prototype.split=function(t){return M(t,this._root,this._comparator)},o.prototype[Symbol.iterator]=function(){var t,e,n;return l(this,function(i){switch(i.label){case 0:t=this._root,e=[],n=!1,i.label=1;case 1:return n?[3,6]:t===null?[3,2]:(e.push(t),t=t.left,[3,5]);case 2:return e.length===0?[3,4]:(t=e.pop(),[4,t]);case 3:return i.sent(),t=t.right,[3,5];case 4:n=!0,i.label=5;case 5:return[3,1];case 6:return[2]}})},o})();function P(o,t,e,n){var i=n-e;if(i>0){var r=e+Math.floor(i/2),f=o[r],h=t[r],x=new s(f,h);return x.left=P(o,t,e,r),x.right=P(o,t,r+1,n),x}return null}function S(o,t){for(var e=new s(null,null),n=e,i=0;i<o.length;i++)n=n.next=new s(o[i],t[i]);return n.next=null,e.next}function L(o){for(var t=o,e=[],n=!1,i=new s(null,null),r=i;!n;)t?(e.push(t),t=t.left):e.length>0?(t=r=r.next=e.pop(),t=t.right):n=!0;return r.next=null,i.next}function B(o,t,e){var n=e-t;if(n>0){var i=t+Math.floor(n/2),r=B(o,t,i),f=o.head;return f.left=r,o.head=o.head.next,f.right=B(o,i+1,e),f}return null}function b(o,t,e){for(var n=new s(null,null),i=n,r=o,f=t;r!==null&&f!==null;)e(r.key,f.key)<0?(i.next=r,r=r.next):(i.next=f,f=f.next),i=i.next;return r!==null?i.next=r:f!==null&&(i.next=f),n.next}function w(o,t,e,n,i){if(!(e>=n)){for(var r=o[e+n>>1],f=e-1,h=n+1;;){do f++;while(i(o[f],r)<0);do h--;while(i(o[h],r)>0);if(f>=h)break;var x=o[f];o[f]=o[h],o[h]=x,x=t[f],t[f]=t[h],t[h]=x}w(o,t,e,h,i),w(o,t,h+1,n,i)}}let _=(o,t)=>o.ll.x<=t.x&&t.x<=o.ur.x&&o.ll.y<=t.y&&t.y<=o.ur.y,I=(o,t)=>{if(t.ur.x<o.ll.x||o.ur.x<t.ll.x||t.ur.y<o.ll.y||o.ur.y<t.ll.y)return null;let e=o.ll.x<t.ll.x?t.ll.x:o.ll.x,n=o.ur.x<t.ur.x?o.ur.x:t.ur.x,i=o.ll.y<t.ll.y?t.ll.y:o.ll.y,r=o.ur.y<t.ur.y?o.ur.y:t.ur.y;return{ll:{x:e,y:i},ur:{x:n,y:r}}},A=Number.EPSILON;A===void 0&&(A=Math.pow(2,-52));let N=A*A,q=(o,t)=>{if(-A<o&&o<A&&-A<t&&t<A)return 0;let e=o-t;return e*e<N*o*t?0:o<t?-1:1};class z{constructor(){this.reset()}reset(){this.xRounder=new Q,this.yRounder=new Q}round(t,e){return{x:this.xRounder.round(t),y:this.yRounder.round(e)}}}class Q{constructor(){this.tree=new y,this.round(0)}round(t){let e=this.tree.add(t),n=this.tree.prev(e);if(n!==null&&q(e.key,n.key)===0)return this.tree.remove(t),n.key;let i=this.tree.next(e);return i!==null&&q(e.key,i.key)===0?(this.tree.remove(t),i.key):t}}let Z=new z,k=11102230246251565e-32,C=134217729,F=(3+8*k)*k;function tt(o,t,e,n,i){let r,f,h,x,g=t[0],R=n[0],c=0,d=0;R>g==R>-g?(r=g,g=t[++c]):(r=R,R=n[++d]);let E=0;if(c<o&&d<e)for(R>g==R>-g?(f=g+r,h=r-(f-g),g=t[++c]):(f=R+r,h=r-(f-R),R=n[++d]),r=f,h!==0&&(i[E++]=h);c<o&&d<e;)R>g==R>-g?(f=r+g,x=f-r,h=r-(f-x)+(g-x),g=t[++c]):(f=r+R,x=f-r,h=r-(f-x)+(R-x),R=n[++d]),r=f,h!==0&&(i[E++]=h);for(;c<o;)f=r+g,x=f-r,h=r-(f-x)+(g-x),g=t[++c],r=f,h!==0&&(i[E++]=h);for(;d<e;)f=r+R,x=f-r,h=r-(f-x)+(R-x),R=n[++d],r=f,h!==0&&(i[E++]=h);return(r!==0||E===0)&&(i[E++]=r),E}function ft(o,t){let e=t[0];for(let n=1;n<o;n++)e+=t[n];return e}function W(o){return new Float64Array(o)}let st=(3+16*k)*k,at=(2+12*k)*k,yt=(9+64*k)*k*k,lt=W(4),Et=W(8),$t=W(12),Bt=W(16),V=W(4);function Wt(o,t,e,n,i,r,f){let h,x,g,R,c,d,E,O,$,j,T,G,D,X,U,H,K,Y,nt=o-i,rt=e-i,it=t-r,ot=n-r;X=nt*ot,d=C*nt,E=d-(d-nt),O=nt-E,d=C*ot,$=d-(d-ot),j=ot-$,U=O*j-(X-E*$-O*$-E*j),H=it*rt,d=C*it,E=d-(d-it),O=it-E,d=C*rt,$=d-(d-rt),j=rt-$,K=O*j-(H-E*$-O*$-E*j),T=U-K,c=U-T,lt[0]=U-(T+c)+(c-K),G=X+T,c=G-X,D=X-(G-c)+(T-c),T=D-H,c=D-T,lt[1]=D-(T+c)+(c-H),Y=G+T,c=Y-G,lt[2]=G-(Y-c)+(T-c),lt[3]=Y;let ut=ft(4,lt),gt=at*f;if(ut>=gt||-ut>=gt||(c=o-nt,h=o-(nt+c)+(c-i),c=e-rt,g=e-(rt+c)+(c-i),c=t-it,x=t-(it+c)+(c-r),c=n-ot,R=n-(ot+c)+(c-r),h===0&&x===0&&g===0&&R===0)||(gt=yt*f+F*Math.abs(ut),ut+=nt*R+ot*h-(it*g+rt*x),ut>=gt||-ut>=gt))return ut;X=h*ot,d=C*h,E=d-(d-h),O=h-E,d=C*ot,$=d-(d-ot),j=ot-$,U=O*j-(X-E*$-O*$-E*j),H=x*rt,d=C*x,E=d-(d-x),O=x-E,d=C*rt,$=d-(d-rt),j=rt-$,K=O*j-(H-E*$-O*$-E*j),T=U-K,c=U-T,V[0]=U-(T+c)+(c-K),G=X+T,c=G-X,D=X-(G-c)+(T-c),T=D-H,c=D-T,V[1]=D-(T+c)+(c-H),Y=G+T,c=Y-G,V[2]=G-(Y-c)+(T-c),V[3]=Y;let ce=tt(4,lt,4,V,Et);X=nt*R,d=C*nt,E=d-(d-nt),O=nt-E,d=C*R,$=d-(d-R),j=R-$,U=O*j-(X-E*$-O*$-E*j),H=it*g,d=C*it,E=d-(d-it),O=it-E,d=C*g,$=d-(d-g),j=g-$,K=O*j-(H-E*$-O*$-E*j),T=U-K,c=U-T,V[0]=U-(T+c)+(c-K),G=X+T,c=G-X,D=X-(G-c)+(T-c),T=D-H,c=D-T,V[1]=D-(T+c)+(c-H),Y=G+T,c=Y-G,V[2]=G-(Y-c)+(T-c),V[3]=Y;let he=tt(ce,Et,4,V,$t);X=h*R,d=C*h,E=d-(d-h),O=h-E,d=C*R,$=d-(d-R),j=R-$,U=O*j-(X-E*$-O*$-E*j),H=x*g,d=C*x,E=d-(d-x),O=x-E,d=C*g,$=d-(d-g),j=g-$,K=O*j-(H-E*$-O*$-E*j),T=U-K,c=U-T,V[0]=U-(T+c)+(c-K),G=X+T,c=G-X,D=X-(G-c)+(T-c),T=D-H,c=D-T,V[1]=D-(T+c)+(c-H),Y=G+T,c=Y-G,V[2]=G-(Y-c)+(T-c),V[3]=Y;let fe=tt(he,$t,4,V,Bt);return Bt[fe-1]}function Jt(o,t,e,n,i,r){let f=(t-r)*(e-i),h=(o-i)*(n-r),x=f-h,g=Math.abs(f+h);return Math.abs(x)>=st*g?x:-Wt(o,t,e,n,i,r,g)}let dt=(o,t)=>o.x*t.y-o.y*t.x,Ot=(o,t)=>o.x*t.x+o.y*t.y,Ct=(o,t,e)=>{let n=Jt(o.x,o.y,t.x,t.y,e.x,e.y);return n>0?-1:n<0?1:0},bt=o=>Math.sqrt(Ot(o,o)),Kt=(o,t,e)=>{let n={x:t.x-o.x,y:t.y-o.y},i={x:e.x-o.x,y:e.y-o.y};return dt(i,n)/bt(i)/bt(n)},te=(o,t,e)=>{let n={x:t.x-o.x,y:t.y-o.y},i={x:e.x-o.x,y:e.y-o.y};return Ot(i,n)/bt(i)/bt(n)},Nt=(o,t,e)=>t.y===0?null:{x:o.x+t.x/t.y*(e-o.y),y:e},Tt=(o,t,e)=>t.x===0?null:{x:e,y:o.y+t.y/t.x*(e-o.x)},ee=(o,t,e,n)=>{if(t.x===0)return Tt(e,n,o.x);if(n.x===0)return Tt(o,t,e.x);if(t.y===0)return Nt(e,n,o.y);if(n.y===0)return Nt(o,t,e.y);let i=dt(t,n);if(i==0)return null;let r={x:e.x-o.x,y:e.y-o.y},f=dt(r,t)/i,h=dt(r,n)/i,x=o.x+h*t.x,g=e.x+f*n.x,R=o.y+h*t.y,c=e.y+f*n.y,d=(x+g)/2,E=(R+c)/2;return{x:d,y:E}};class J{static compare(t,e){let n=J.comparePoints(t.point,e.point);return n!==0?n:(t.point!==e.point&&t.link(e),t.isLeft!==e.isLeft?t.isLeft?1:-1:ct.compare(t.segment,e.segment))}static comparePoints(t,e){return t.x<e.x?-1:t.x>e.x?1:t.y<e.y?-1:t.y>e.y?1:0}constructor(t,e){t.events===void 0?t.events=[this]:t.events.push(this),this.point=t,this.isLeft=e}link(t){if(t.point===this.point)throw new Error(\"Tried to link already linked events\");let e=t.point.events;for(let n=0,i=e.length;n<i;n++){let r=e[n];this.point.events.push(r),r.point=this.point}this.checkForConsuming()}checkForConsuming(){let t=this.point.events.length;for(let e=0;e<t;e++){let n=this.point.events[e];if(n.segment.consumedBy===void 0)for(let i=e+1;i<t;i++){let r=this.point.events[i];r.consumedBy===void 0&&n.otherSE.point.events===r.otherSE.point.events&&n.segment.consume(r.segment)}}}getAvailableLinkedEvents(){let t=[];for(let e=0,n=this.point.events.length;e<n;e++){let i=this.point.events[e];i!==this&&!i.segment.ringOut&&i.segment.isInResult()&&t.push(i)}return t}getLeftmostComparator(t){let e=new Map,n=i=>{let r=i.otherSE;e.set(i,{sine:Kt(this.point,t.point,r.point),cosine:te(this.point,t.point,r.point)})};return(i,r)=>{e.has(i)||n(i),e.has(r)||n(r);let{sine:f,cosine:h}=e.get(i),{sine:x,cosine:g}=e.get(r);return f>=0&&x>=0?h<g?1:h>g?-1:0:f<0&&x<0?h<g?-1:h>g?1:0:x<f?-1:x>f?1:0}}}let ne=0;class ct{static compare(t,e){let n=t.leftSE.point.x,i=e.leftSE.point.x,r=t.rightSE.point.x,f=e.rightSE.point.x;if(f<n)return 1;if(r<i)return-1;let h=t.leftSE.point.y,x=e.leftSE.point.y,g=t.rightSE.point.y,R=e.rightSE.point.y;if(n<i){if(x<h&&x<g)return 1;if(x>h&&x>g)return-1;let c=t.comparePoint(e.leftSE.point);if(c<0)return 1;if(c>0)return-1;let d=e.comparePoint(t.rightSE.point);return d!==0?d:-1}if(n>i){if(h<x&&h<R)return-1;if(h>x&&h>R)return 1;let c=e.comparePoint(t.leftSE.point);if(c!==0)return c;let d=t.comparePoint(e.rightSE.point);return d<0?1:d>0?-1:1}if(h<x)return-1;if(h>x)return 1;if(r<f){let c=e.comparePoint(t.rightSE.point);if(c!==0)return c}if(r>f){let c=t.comparePoint(e.rightSE.point);if(c<0)return 1;if(c>0)return-1}if(r!==f){let c=g-h,d=r-n,E=R-x,O=f-i;if(c>d&&E<O)return 1;if(c<d&&E>O)return-1}return r>f?1:r<f||g<R?-1:g>R?1:t.id<e.id?-1:t.id>e.id?1:0}constructor(t,e,n,i){this.id=++ne,this.leftSE=t,t.segment=this,t.otherSE=e,this.rightSE=e,e.segment=this,e.otherSE=t,this.rings=n,this.windings=i}static fromRing(t,e,n){let i,r,f,h=J.comparePoints(t,e);if(h<0)i=t,r=e,f=1;else if(h>0)i=e,r=t,f=-1;else throw new Error(`Tried to create degenerate segment at [${t.x}, ${t.y}]`);let x=new J(i,!0),g=new J(r,!1);return new ct(x,g,[n],[f])}replaceRightSE(t){this.rightSE=t,this.rightSE.segment=this,this.rightSE.otherSE=this.leftSE,this.leftSE.otherSE=this.rightSE}bbox(){let t=this.leftSE.point.y,e=this.rightSE.point.y;return{ll:{x:this.leftSE.point.x,y:t<e?t:e},ur:{x:this.rightSE.point.x,y:t>e?t:e}}}vector(){return{x:this.rightSE.point.x-this.leftSE.point.x,y:this.rightSE.point.y-this.leftSE.point.y}}isAnEndpoint(t){return t.x===this.leftSE.point.x&&t.y===this.leftSE.point.y||t.x===this.rightSE.point.x&&t.y===this.rightSE.point.y}comparePoint(t){if(this.isAnEndpoint(t))return 0;let e=this.leftSE.point,n=this.rightSE.point,i=this.vector();if(e.x===n.x)return t.x===e.x?0:t.x<e.x?1:-1;let r=(t.y-e.y)/i.y,f=e.x+r*i.x;if(t.x===f)return 0;let h=(t.x-e.x)/i.x,x=e.y+h*i.y;return t.y===x?0:t.y<x?-1:1}getIntersection(t){let e=this.bbox(),n=t.bbox(),i=I(e,n);if(i===null)return null;let r=this.leftSE.point,f=this.rightSE.point,h=t.leftSE.point,x=t.rightSE.point,g=_(e,h)&&this.comparePoint(h)===0,R=_(n,r)&&t.comparePoint(r)===0,c=_(e,x)&&this.comparePoint(x)===0,d=_(n,f)&&t.comparePoint(f)===0;if(R&&g)return d&&!c?f:!d&&c?x:null;if(R)return c&&r.x===x.x&&r.y===x.y?null:r;if(g)return d&&f.x===h.x&&f.y===h.y?null:h;if(d&&c)return null;if(d)return f;if(c)return x;let E=ee(r,this.vector(),h,t.vector());return E===null||!_(i,E)?null:Z.round(E.x,E.y)}split(t){let e=[],n=t.events!==void 0,i=new J(t,!0),r=new J(t,!1),f=this.rightSE;this.replaceRightSE(r),e.push(r),e.push(i);let h=new ct(i,f,this.rings.slice(),this.windings.slice());return J.comparePoints(h.leftSE.point,h.rightSE.point)>0&&h.swapEvents(),J.comparePoints(this.leftSE.point,this.rightSE.point)>0&&this.swapEvents(),n&&(i.checkForConsuming(),r.checkForConsuming()),e}swapEvents(){let t=this.rightSE;this.rightSE=this.leftSE,this.leftSE=t,this.leftSE.isLeft=!0,this.rightSE.isLeft=!1;for(let e=0,n=this.windings.length;e<n;e++)this.windings[e]*=-1}consume(t){let e=this,n=t;for(;e.consumedBy;)e=e.consumedBy;for(;n.consumedBy;)n=n.consumedBy;let i=ct.compare(e,n);if(i!==0){if(i>0){let r=e;e=n,n=r}if(e.prev===n){let r=e;e=n,n=r}for(let r=0,f=n.rings.length;r<f;r++){let h=n.rings[r],x=n.windings[r],g=e.rings.indexOf(h);g===-1?(e.rings.push(h),e.windings.push(x)):e.windings[g]+=x}n.rings=null,n.windings=null,n.consumedBy=e,n.leftSE.consumedBy=e.leftSE,n.rightSE.consumedBy=e.rightSE}}prevInResult(){return this._prevInResult!==void 0?this._prevInResult:(this.prev?this.prev.isInResult()?this._prevInResult=this.prev:this._prevInResult=this.prev.prevInResult():this._prevInResult=null,this._prevInResult)}beforeState(){if(this._beforeState!==void 0)return this._beforeState;if(!this.prev)this._beforeState={rings:[],windings:[],multiPolys:[]};else{let t=this.prev.consumedBy||this.prev;this._beforeState=t.afterState()}return this._beforeState}afterState(){if(this._afterState!==void 0)return this._afterState;let t=this.beforeState();this._afterState={rings:t.rings.slice(0),windings:t.windings.slice(0),multiPolys:[]};let e=this._afterState.rings,n=this._afterState.windings,i=this._afterState.multiPolys;for(let h=0,x=this.rings.length;h<x;h++){let g=this.rings[h],R=this.windings[h],c=e.indexOf(g);c===-1?(e.push(g),n.push(R)):n[c]+=R}let r=[],f=[];for(let h=0,x=e.length;h<x;h++){if(n[h]===0)continue;let g=e[h],R=g.poly;if(f.indexOf(R)===-1)if(g.isExterior)r.push(R);else{f.indexOf(R)===-1&&f.push(R);let c=r.indexOf(g.poly);c!==-1&&r.splice(c,1)}}for(let h=0,x=r.length;h<x;h++){let g=r[h].multiPoly;i.indexOf(g)===-1&&i.push(g)}return this._afterState}isInResult(){if(this.consumedBy)return!1;if(this._isInResult!==void 0)return this._isInResult;let t=this.beforeState().multiPolys,e=this.afterState().multiPolys;switch(et.type){case\"union\":{let n=t.length===0,i=e.length===0;this._isInResult=n!==i;break}case\"intersection\":{let n,i;t.length<e.length?(n=t.length,i=e.length):(n=e.length,i=t.length),this._isInResult=i===et.numMultiPolys&&n<i;break}case\"xor\":{let n=Math.abs(t.length-e.length);this._isInResult=n%2===1;break}case\"difference\":{let n=i=>i.length===1&&i[0].isSubject;this._isInResult=n(t)!==n(e);break}default:throw new Error(`Unrecognized operation type found ${et.type}`)}return this._isInResult}}class jt{constructor(t,e,n){if(!Array.isArray(t)||t.length===0)throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");if(this.poly=e,this.isExterior=n,this.segments=[],typeof t[0][0]!=\"number\"||typeof t[0][1]!=\"number\")throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");let i=Z.round(t[0][0],t[0][1]);this.bbox={ll:{x:i.x,y:i.y},ur:{x:i.x,y:i.y}};let r=i;for(let f=1,h=t.length;f<h;f++){if(typeof t[f][0]!=\"number\"||typeof t[f][1]!=\"number\")throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");let x=Z.round(t[f][0],t[f][1]);x.x===r.x&&x.y===r.y||(this.segments.push(ct.fromRing(r,x,this)),x.x<this.bbox.ll.x&&(this.bbox.ll.x=x.x),x.y<this.bbox.ll.y&&(this.bbox.ll.y=x.y),x.x>this.bbox.ur.x&&(this.bbox.ur.x=x.x),x.y>this.bbox.ur.y&&(this.bbox.ur.y=x.y),r=x)}(i.x!==r.x||i.y!==r.y)&&this.segments.push(ct.fromRing(r,i,this))}getSweepEvents(){let t=[];for(let e=0,n=this.segments.length;e<n;e++){let i=this.segments[e];t.push(i.leftSE),t.push(i.rightSE)}return t}}class re{constructor(t,e){if(!Array.isArray(t))throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");this.exteriorRing=new jt(t[0],this,!0),this.bbox={ll:{x:this.exteriorRing.bbox.ll.x,y:this.exteriorRing.bbox.ll.y},ur:{x:this.exteriorRing.bbox.ur.x,y:this.exteriorRing.bbox.ur.y}},this.interiorRings=[];for(let n=1,i=t.length;n<i;n++){let r=new jt(t[n],this,!1);r.bbox.ll.x<this.bbox.ll.x&&(this.bbox.ll.x=r.bbox.ll.x),r.bbox.ll.y<this.bbox.ll.y&&(this.bbox.ll.y=r.bbox.ll.y),r.bbox.ur.x>this.bbox.ur.x&&(this.bbox.ur.x=r.bbox.ur.x),r.bbox.ur.y>this.bbox.ur.y&&(this.bbox.ur.y=r.bbox.ur.y),this.interiorRings.push(r)}this.multiPoly=e}getSweepEvents(){let t=this.exteriorRing.getSweepEvents();for(let e=0,n=this.interiorRings.length;e<n;e++){let i=this.interiorRings[e].getSweepEvents();for(let r=0,f=i.length;r<f;r++)t.push(i[r])}return t}}class Ft{constructor(t,e){if(!Array.isArray(t))throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");try{typeof t[0][0][0]==\"number\"&&(t=[t])}catch{}this.polys=[],this.bbox={ll:{x:Number.POSITIVE_INFINITY,y:Number.POSITIVE_INFINITY},ur:{x:Number.NEGATIVE_INFINITY,y:Number.NEGATIVE_INFINITY}};for(let n=0,i=t.length;n<i;n++){let r=new re(t[n],this);r.bbox.ll.x<this.bbox.ll.x&&(this.bbox.ll.x=r.bbox.ll.x),r.bbox.ll.y<this.bbox.ll.y&&(this.bbox.ll.y=r.bbox.ll.y),r.bbox.ur.x>this.bbox.ur.x&&(this.bbox.ur.x=r.bbox.ur.x),r.bbox.ur.y>this.bbox.ur.y&&(this.bbox.ur.y=r.bbox.ur.y),this.polys.push(r)}this.isSubject=e}getSweepEvents(){let t=[];for(let e=0,n=this.polys.length;e<n;e++){let i=this.polys[e].getSweepEvents();for(let r=0,f=i.length;r<f;r++)t.push(i[r])}return t}}class Mt{static factory(t){let e=[];for(let n=0,i=t.length;n<i;n++){let r=t[n];if(!r.isInResult()||r.ringOut)continue;let f=null,h=r.leftSE,x=r.rightSE,g=[h],R=h.point,c=[];for(;f=h,h=x,g.push(h),h.point!==R;)for(;;){let d=h.getAvailableLinkedEvents();if(d.length===0){let $=g[0].point,j=g[g.length-1].point;throw new Error(`Unable to complete output ring starting at [${$.x}, ${$.y}]. Last matching segment found ends at [${j.x}, ${j.y}].`)}if(d.length===1){x=d[0].otherSE;break}let E=null;for(let $=0,j=c.length;$<j;$++)if(c[$].point===h.point){E=$;break}if(E!==null){let $=c.splice(E)[0],j=g.splice($.index);j.unshift(j[0].otherSE),e.push(new Mt(j.reverse()));continue}c.push({index:g.length,point:h.point});let O=h.getLeftmostComparator(f);x=d.sort(O)[0].otherSE;break}e.push(new Mt(g))}return e}constructor(t){this.events=t;for(let e=0,n=t.length;e<n;e++)t[e].segment.ringOut=this;this.poly=null}getGeom(){let t=this.events[0].point,e=[t];for(let g=1,R=this.events.length-1;g<R;g++){let c=this.events[g].point,d=this.events[g+1].point;Ct(c,t,d)!==0&&(e.push(c),t=c)}if(e.length===1)return null;let n=e[0],i=e[1];Ct(n,t,i)===0&&e.shift(),e.push(e[0]);let r=this.isExteriorRing()?1:-1,f=this.isExteriorRing()?0:e.length-1,h=this.isExteriorRing()?e.length:-1,x=[];for(let g=f;g!=h;g+=r)x.push([e[g].x,e[g].y]);return x}isExteriorRing(){if(this._isExteriorRing===void 0){let t=this.enclosingRing();this._isExteriorRing=t?!t.isExteriorRing():!0}return this._isExteriorRing}enclosingRing(){return this._enclosingRing===void 0&&(this._enclosingRing=this._calcEnclosingRing()),this._enclosingRing}_calcEnclosingRing(){let t=this.events[0];for(let i=1,r=this.events.length;i<r;i++){let f=this.events[i];J.compare(t,f)>0&&(t=f)}let e=t.segment.prevInResult(),n=e?e.prevInResult():null;for(;;){if(!e)return null;if(!n)return e.ringOut;if(n.ringOut!==e.ringOut)return n.ringOut.enclosingRing()!==e.ringOut?e.ringOut:e.ringOut.enclosingRing();e=n.prevInResult(),n=e?e.prevInResult():null}}}class zt{constructor(t){this.exteriorRing=t,t.poly=this,this.interiorRings=[]}addInterior(t){this.interiorRings.push(t),t.poly=this}getGeom(){let t=[this.exteriorRing.getGeom()];if(t[0]===null)return null;for(let e=0,n=this.interiorRings.length;e<n;e++){let i=this.interiorRings[e].getGeom();i!==null&&t.push(i)}return t}}class ie{constructor(t){this.rings=t,this.polys=this._composePolys(t)}getGeom(){let t=[];for(let e=0,n=this.polys.length;e<n;e++){let i=this.polys[e].getGeom();i!==null&&t.push(i)}return t}_composePolys(t){let e=[];for(let n=0,i=t.length;n<i;n++){let r=t[n];if(!r.poly)if(r.isExteriorRing())e.push(new zt(r));else{let f=r.enclosingRing();f.poly||e.push(new zt(f)),f.poly.addInterior(r)}}return e}}class oe{constructor(t){let e=arguments.length>1&&arguments[1]!==void 0?arguments[1]:ct.compare;this.queue=t,this.tree=new y(e),this.segments=[]}process(t){let e=t.segment,n=[];if(t.consumedBy)return t.isLeft?this.queue.remove(t.otherSE):this.tree.remove(e),n;let i=t.isLeft?this.tree.add(e):this.tree.find(e);if(!i)throw new Error(`Unable to find segment #${e.id} [${e.leftSE.point.x}, ${e.leftSE.point.y}] -> [${e.rightSE.point.x}, ${e.rightSE.point.y}] in SweepLine tree.`);let r=i,f=i,h,x;for(;h===void 0;)r=this.tree.prev(r),r===null?h=null:r.key.consumedBy===void 0&&(h=r.key);for(;x===void 0;)f=this.tree.next(f),f===null?x=null:f.key.consumedBy===void 0&&(x=f.key);if(t.isLeft){let g=null;if(h){let c=h.getIntersection(e);if(c!==null&&(e.isAnEndpoint(c)||(g=c),!h.isAnEndpoint(c))){let d=this._splitSafely(h,c);for(let E=0,O=d.length;E<O;E++)n.push(d[E])}}let R=null;if(x){let c=x.getIntersection(e);if(c!==null&&(e.isAnEndpoint(c)||(R=c),!x.isAnEndpoint(c))){let d=this._splitSafely(x,c);for(let E=0,O=d.length;E<O;E++)n.push(d[E])}}if(g!==null||R!==null){let c=null;g===null?c=R:R===null?c=g:c=J.comparePoints(g,R)<=0?g:R,this.queue.remove(e.rightSE),n.push(e.rightSE);let d=e.split(c);for(let E=0,O=d.length;E<O;E++)n.push(d[E])}n.length>0?(this.tree.remove(e),n.push(t)):(this.segments.push(e),e.prev=h)}else{if(h&&x){let g=h.getIntersection(x);if(g!==null){if(!h.isAnEndpoint(g)){let R=this._splitSafely(h,g);for(let c=0,d=R.length;c<d;c++)n.push(R[c])}if(!x.isAnEndpoint(g)){let R=this._splitSafely(x,g);for(let c=0,d=R.length;c<d;c++)n.push(R[c])}}}this.tree.remove(e)}return n}_splitSafely(t,e){this.tree.remove(t);let n=t.rightSE;this.queue.remove(n);let i=t.split(e);return i.push(n),t.consumedBy===void 0&&this.tree.add(t),i}}let Gt=typeof process<\"u\"&&process.env.POLYGON_CLIPPING_MAX_QUEUE_SIZE||1e6,se=typeof process<\"u\"&&process.env.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS||1e6;class le{run(t,e,n){et.type=t,Z.reset();let i=[new Ft(e,!0)];for(let c=0,d=n.length;c<d;c++)i.push(new Ft(n[c],!1));if(et.numMultiPolys=i.length,et.type===\"difference\"){let c=i[0],d=1;for(;d<i.length;)I(i[d].bbox,c.bbox)!==null?d++:i.splice(d,1)}if(et.type===\"intersection\")for(let c=0,d=i.length;c<d;c++){let E=i[c];for(let O=c+1,$=i.length;O<$;O++)if(I(E.bbox,i[O].bbox)===null)return[]}let r=new y(J.compare);for(let c=0,d=i.length;c<d;c++){let E=i[c].getSweepEvents();for(let O=0,$=E.length;O<$;O++)if(r.insert(E[O]),r.size>Gt)throw new Error(\"Infinite loop when putting segment endpoints in a priority queue (queue size too big).\")}let f=new oe(r),h=r.size,x=r.pop();for(;x;){let c=x.key;if(r.size===h){let E=c.segment;throw new Error(`Unable to pop() ${c.isLeft?\"left\":\"right\"} SweepEvent [${c.point.x}, ${c.point.y}] from segment #${E.id} [${E.leftSE.point.x}, ${E.leftSE.point.y}] -> [${E.rightSE.point.x}, ${E.rightSE.point.y}] from queue.`)}if(r.size>Gt)throw new Error(\"Infinite loop when passing sweep line over endpoints (queue size too big).\");if(f.segments.length>se)throw new Error(\"Infinite loop when passing sweep line over endpoints (too many sweep line segments).\");let d=f.process(c);for(let E=0,O=d.length;E<O;E++){let $=d[E];$.consumedBy===void 0&&r.insert($)}h=r.size,x=r.pop()}Z.reset();let g=Mt.factory(f.segments);return new ie(g).getGeom()}}let et=new le;var ue={union:function(o){for(var t=arguments.length,e=new Array(t>1?t-1:0),n=1;n<t;n++)e[n-1]=arguments[n];return et.run(\"union\",o,e)},intersection:function(o){for(var t=arguments.length,e=new Array(t>1?t-1:0),n=1;n<t;n++)e[n-1]=arguments[n];return et.run(\"intersection\",o,e)},xor:function(o){for(var t=arguments.length,e=new Array(t>1?t-1:0),n=1;n<t;n++)e[n-1]=arguments[n];return et.run(\"xor\",o,e)},difference:function(o){for(var t=arguments.length,e=new Array(t>1?t-1:0),n=1;n<t;n++)e[n-1]=arguments[n];return et.run(\"difference\",o,e)}};return ue}))});function vt(l){let s=0;for(let u=0,p=l.length;u<p;u++){let[m,M]=l[u],[v,a]=l[(u+1)%p];s+=m*a-v*M}return s/2}var ht=l=>Math.abs(vt(l));function Me(l){return l.reduce((s,u,p)=>s+(p===0?ht(u):-ht(u)),0)}var wt=l=>l.reduce((s,u)=>s+Me(u),0);function St(l,s){let u=!1;for(let p=0,m=s.length-1;p<s.length;m=p++){let[M,v]=s[p],[a,y]=s[m];v>l[1]!=y>l[1]&&l[0]<(a-M)*(l[1]-v)/(y-v)+M&&(u=!u)}return u}function Rt(l,s=1e-9){let u=[];for(let p of l){let m=u[u.length-1];(!m||Math.abs(m[0]-p[0])>s||Math.abs(m[1]-p[1])>s)&&u.push(p)}for(;u.length>1&&Math.abs(u[0][0]-u[u.length-1][0])<=s&&Math.abs(u[0][1]-u[u.length-1][1])<=s;)u.pop();return u}function _t(l){let s=l.map(v=>Rt(v)).filter(v=>v.length>=3&&ht(v)>1e-12),u=s.map((v,a)=>({r:v,i:a,a:ht(v)})).sort((v,a)=>a.a-v.a),p=new Array(s.length).fill(-1),m=new Array(s.length).fill(0);for(let v=0;v<u.length;v++){let a=u[v],y=-1;for(let P=v-1;P>=0;P--)St(a.r[0],u[P].r)&&(y===-1||u[P].a<u[y].a)&&(y=P);y>=0&&(p[a.i]=u[y].i,m[a.i]=m[u[y].i]+1)}let M=new Map;for(let{r:v,i:a}of u)m[a]%2===0&&M.set(a,[v]);for(let{r:v,i:a}of u)m[a]%2===1&&M.get(p[a])?.push(v);return[...M.values()]}var we=be(Zt(),1);var qt=l=>String(+l.toFixed(3)),ve=l=>`${qt(l[0])},${qt(l[1])}`;function Xt(l){return l.filter(s=>s.length>=2).map(s=>`M${s.map(ve).join(\"L\")}Z`).join(\"\")}function Pe(l,s,u){let p=u[0]-s[0],m=u[1]-s[1],M=p*p+m*m;if(M===0)return Math.hypot(l[0]-s[0],l[1]-s[1]);let v=Math.max(0,Math.min(1,((l[0]-s[0])*p+(l[1]-s[1])*m)/M));return Math.hypot(l[0]-(s[0]+v*p),l[1]-(s[1]+v*m))}function Dt(l,s){if(l.length<=2||!(s>0))return l;let u=new Uint8Array(l.length);u[0]=u[l.length-1]=1;let p=[[0,l.length-1]];for(;p.length;){let[m,M]=p.pop(),v=0,a=-1;for(let y=m+1;y<M;y++){let P=Pe(l[y],l[m],l[M]);P>v&&(v=P,a=y)}a>=0&&v>s&&(u[a]=1,p.push([m,a],[a,M]))}return l.filter((m,M)=>u[M])}function mt(l,s){if(l.length<=4||!(s>0))return l;let u=0,p=-1;for(let a=0;a<l.length;a++){let y=Math.hypot(l[a][0]-l[0][0],l[a][1]-l[0][1]);y>p&&(p=y,u=a)}let m=Dt(l.slice(0,u+1),s),M=Dt([...l.slice(u),l[0]],s),v=Rt([...m.slice(0,-1),...M.slice(0,-1)]);return v.length>=3?v:l}function Ee(l){let s=0,u=0;for(let a=0;a<256;a++)s+=l[a],u+=a*l[a];let p=0,m=0,M=0,v=128;for(let a=0;a<256;a++){if(p+=l[a],!p)continue;let y=s-p;if(!y)break;m+=a*l[a];let P=m/p,S=(u-m)/y,L=p*y*(P-S)*(P-S);L>M&&(M=L,v=a)}return v}function Se(l,s,u,p){if(!(p>.05))return l;let m=Math.max(1,Math.ceil(p*3)),M=new Float32Array(2*m+1),v=0;for(let y=-m;y<=m;y++)v+=M[y+m]=Math.exp(-(y*y)/(2*p*p));for(let y=0;y<M.length;y++)M[y]/=v;let a=new Float32Array(s*u);for(let y=0;y<u;y++){let P=y*s;for(let S=0;S<s;S++){let L=0;for(let B=-m;B<=m;B++)L+=M[B+m]*l[P+Math.min(s-1,Math.max(0,S+B))];a[P+S]=L}}for(let y=0;y<s;y++)for(let P=0;P<u;P++){let S=0;for(let L=-m;L<=m;L++)S+=M[L+m]*a[Math.min(u-1,Math.max(0,P+L))*s+y];l[P*s+y]=S}return l}function Re(l,s,u,p){let m=new Float64Array(256);for(let b=0;b<l.length;b++)m[Math.max(0,Math.min(255,Math.round(l[b])))]++;let M=p.threshold>=0?p.threshold:Ee(m),v=new Float32Array(s*u);if(!(p.adaptive>0)){for(let b=0;b<l.length;b++)v[b]=l[b]-M;return{field:v,threshold:M}}let a=s+1,y=new Float64Array(a*(u+1));for(let b=0;b<u;b++){let w=0;for(let _=0;_<s;_++)w+=l[b*s+_],y[(b+1)*a+_+1]=y[b*a+_+1]+w}let P=Math.max(1,Math.round(p.adaptive)),S=Math.max(0,Math.min(.5,p.sensitivity/100)),L=M*.55,B=M+(255-M)*.6;for(let b=0;b<u;b++){let w=Math.max(0,b-P),_=Math.min(u,b+P+1);for(let I=0;I<s;I++){let A=Math.max(0,I-P),N=Math.min(s,I+P+1),z=(y[_*a+N]-y[w*a+N]-y[_*a+A]+y[w*a+A])/((N-A)*(_-w)),Q=Math.min(B,Math.max(L,z*(1-S)));v[b*s+I]=l[b*s+I]-Q}}return{field:v,threshold:M}}function _e(l,s,u){let p=s+2,m=u+2,M=(b,w)=>b<=0||w<=0||b>=p-1||w>=m-1?1:l[(w-1)*s+(b-1)],v=(b,w)=>[b-.5,w-.5],a=(b,w,_)=>(w*p+b)*2+(_?1:0),y=new Map,P=new Map,S=(b,w,_,I)=>{let A=_===I?.5:Math.max(0,Math.min(1,_/(_-I)));return[b[0]+(w[0]-b[0])*A,b[1]+(w[1]-b[1])*A]};for(let b=0;b<m-1;b++)for(let w=0;w<p-1;w++){let _=[M(w,b),M(w+1,b),M(w+1,b+1),M(w,b+1)],I=_.map(F=>F<0),A=(I[0]?1:0)|(I[1]?2:0)|(I[2]?4:0)|(I[3]?8:0);if(A===0||A===15)continue;let N=[v(w,b),v(w+1,b),v(w+1,b+1),v(w,b+1)],q=[[0,1],[1,2],[3,2],[0,3]],z=[a(w,b,!1),a(w+1,b,!0),a(w,b+1,!1),a(w,b,!0)],Q=F=>S(N[q[F][0]],N[q[F][1]],_[q[F][0]],_[q[F][1]]),Z,k=F=>[[0,3],[0,1],[1,2],[2,3]][F].concat(F),C=I.filter(Boolean).length;if(C===1||C===3){let F=I.findIndex(tt=>tt===(C===1));Z=[k(F)]}else if(A===5||A===10){let F=(_[0]+_[1]+_[2]+_[3])/4<0;Z=[0,1,2,3].filter(ft=>I[ft]!==F).map(k)}else Z=I[0]===I[1]?[[3,1,0]]:[[0,2,0]];for(let[F,tt,ft]of Z){let W=F,st=tt,at=Q(W),yt=Q(st),lt=N[ft];(yt[0]-at[0])*(lt[1]-at[1])-(yt[1]-at[1])*(lt[0]-at[0])<0!==I[ft]&&([W,st]=[st,W]),y.set(z[W],z[st]),P.has(z[W])||P.set(z[W],Q(W)),P.has(z[st])||P.set(z[st],Q(st))}}let L=[],B=new Set;for(let b of y.keys()){if(B.has(b))continue;let w=[],_=b;for(;_!==void 0&&!B.has(_);)B.add(_),w.push(P.get(_)),_=y.get(_);w.length>=3&&L.push(w)}return L}function Ae(l,s){let u=l.length,p=a=>(Math.round(a*10)/10).toString();if(u<3)return\"\";let m=a=>{let y=l[(a-1+u)%u],P=l[a],S=l[(a+1)%u],L=[P[0]-y[0],P[1]-y[1]],B=[S[0]-P[0],S[1]-P[1]],b=Math.hypot(L[0],L[1]),w=Math.hypot(B[0],B[1]);return!b||!w?0:Math.acos(Math.max(-1,Math.min(1,(L[0]*B[0]+L[1]*B[1])/(b*w))))*180/Math.PI},M=l.map((a,y)=>m(y)>=s),v=`M${p(l[0][0])} ${p(l[0][1])}`;for(let a=0;a<u;a++){let y=l[(a-1+u)%u],P=l[a],S=l[(a+1)%u],L=l[(a+2)%u],B=M[a]?[P[0]+(S[0]-P[0])/3,P[1]+(S[1]-P[1])/3]:[P[0]+(S[0]-y[0])/6,P[1]+(S[1]-y[1])/6],b=(a+1)%u,w=M[b]?[S[0]-(S[0]-P[0])/3,S[1]-(S[1]-P[1])/3]:[S[0]-(L[0]-P[0])/6,S[1]-(L[1]-P[1])/6];v+=M[a]&&M[b]?`L${p(S[0])} ${p(S[1])}`:`C${p(B[0])} ${p(B[1])} ${p(w[0])} ${p(w[1])} ${p(S[0])} ${p(S[1])}`}return v+\"Z\"}var Ie=l=>`M${l.map(s=>`${Math.round(s[0]*10)/10} ${Math.round(s[1]*10)/10}`).join(\"L\")}Z`;function Ut(l,s={}){let{width:u,height:p,data:m}=l,M=new Float32Array(u*p);for(let k=0;k<u*p;k++){let C=m[k*4+3]/255,tt=(.299*m[k*4]+.587*m[k*4+1]+.114*m[k*4+2])*C+255*(1-C);M[k]=s.invert?255-tt:tt}Se(M,u,p,Math.max(0,Math.min(4,s.blur??1)));let{field:v,threshold:a}=Re(M,u,p,{threshold:s.threshold??-1,adaptive:Math.max(0,s.adaptive??0),sensitivity:s.sensitivity??12}),y=_e(v,u,p),P=Math.max(0,s.minArea??8),S=Math.max(0,s.minHole??s.minArea??8),L=[],B=[];for(let k of y){let C=vt(k);if(C<0){if(-C<P)continue;let F=ke(k);if(s.clearBorder&&(F[0]<=1||F[1]<=1||F[2]>=u-1||F[3]>=p-1))continue;L.push({r:k,a:-C,box:F})}else C>=S&&B.push({r:k,a:C})}let b=B.filter(k=>{let C=k.r[0];return L.some(F=>F.a>k.a&&C[0]>=F.box[0]&&C[0]<=F.box[2]&&C[1]>=F.box[1]&&C[1]<=F.box[3]&&St(C,F.r))}),w=Math.max(.05,s.tolerance??.5),_=Math.max(10,Math.min(175,s.corner??55)),I=k=>s.curves===!1?Ie(k):Ae(k,_),A=L.map(k=>mt(k.r,w)).filter(k=>k.length>=3),N=b.map(k=>mt(k.r,w)).filter(k=>k.length>=3),q=[...A,...N].map(I).join(\"\"),z=b.reduce((k,C)=>k+C.a,0),Q=L.reduce((k,C)=>k+C.a,0)-z,Z={width:u,height:p,d:q,area:Q,rings:A.length+N.length,threshold:a};return s.paper&&N.length&&(Z.paperD=N.map(I).join(\"\"),Z.paperArea=z),Z}function ke(l){let s=1/0,u=1/0,p=-1/0,m=-1/0;for(let M of l)M[0]<s&&(s=M[0]),M[0]>p&&(p=M[0]),M[1]<u&&(u=M[1]),M[1]>m&&(m=M[1]);return[s,u,p,m]}var Le=2e6,$e=9e6,Pt=l=>\"#\"+l.map(s=>Math.round(s).toString(16).padStart(2,\"0\")).join(\"\");function Be(l){let s=l>>>0;return()=>{s=s+1831565813>>>0;let u=s;return u=Math.imul(u^u>>>15,u|1),u^=u+Math.imul(u^u>>>7,u|61),((u^u>>>14)>>>0)/4294967296}}var xt=(l,s)=>(l[0]-s[0])**2+(l[1]-s[1])**2+(l[2]-s[2])**2;function Oe(l,s){let u=l.width*l.height,p=Math.max(1,Math.floor(u/3e4)),m=[];for(let b=0;b<u;b+=p)(l.data[b*4+3]??255)<128||m.push([l.data[b*4],l.data[b*4+1],l.data[b*4+2]]);if(!m.length)return[];let M=Be(24301),v=new Map,a=0,y=0;for(let b of m){let w=b[0]>>4<<8|b[1]>>4<<4|b[2]>>4,_=(v.get(w)??0)+1;v.set(w,_),_>a&&(a=_,y=w)}let P=m.find(b=>(b[0]>>4<<8|b[1]>>4<<4|b[2]>>4)===y),S=[P.slice()],L=m.map(b=>xt(b,P));for(;S.length<s;){let b=0;for(let I of L)b+=I;if(b<=0)break;let w=m[0],_=1/0;for(let I=0;I<8;I++){let A=M()*b,N=0;for(;N<L.length-1&&(A-=L[N],!(A<=0));N++);let q=m[N],z=0;for(let Q=0;Q<m.length;Q++)z+=Math.min(L[Q],xt(m[Q],q));z<_&&(_=z,w=q)}w=w.slice(),S.push(w);for(let I=0;I<m.length;I++)L[I]=Math.min(L[I],xt(m[I],w))}for(let b=0;b<10;b++){let w=S.map(()=>[0,0,0,0]);for(let I of m){let A=Yt(S,I[0],I[1],I[2]);w[A][0]+=I[0],w[A][1]+=I[1],w[A][2]+=I[2],w[A][3]++}let _=0;if(S=S.map((I,A)=>{if(!w[A][3])return I;let N=[w[A][0]/w[A][3],w[A][1]/w[A][3],w[A][2]/w[A][3]];return _=Math.max(_,xt(I,N)),N}),_<.25)break}let B=[];for(let b of S)B.some(w=>xt(w,b)<100)||B.push(b);return B}function Yt(l,s,u,p){let m=0,M=1/0;for(let v=0;v<l.length;v++){let a=l[v][0]-s,y=l[v][1]-u,P=l[v][2]-p,S=a*a+y*y+P*P;S<M&&(M=S,m=v)}return m}function Ce(l,s){let u=new Int16Array(l.width*l.height);for(let p=0;p<u.length;p++)u[p]=(l.data[p*4+3]??255)<128?-1:Yt(s,l.data[p*4],l.data[p*4+1],l.data[p*4+2]);return u}function Ne(l,s,u,p,m){let M=l,v=new Int32Array(m+1);for(let a=0;a<p;a++){let y=new Int16Array(M.length);for(let P=0;P<u;P++)for(let S=0;S<s;S++){v.fill(0);for(let _=-1;_<=1;_++)for(let I=-1;I<=1;I++){let A=S+I,N=P+_;A<0||N<0||A>=s||N>=u||v[M[N*s+A]+1]++}let L=M[P*s+S],B=v[L+1],b=L,w=-1;for(let _=0;_<=m;_++)_!==L+1&&v[_]>w&&(w=v[_],b=_-1);y[P*s+S]=B<=3&&w>=B||w>B+1?b:L}M=y}return M}var Te=[1,0,-1,0],je=[0,1,0,-1];function Fe(l,s,u){let p=s+1,m=new Uint8Array(p*(u+1)),M=(a,y)=>a>=0&&y>=0&&a<s&&y<u&&l[y*s+a]===1;for(let a=0;a<u;a++)for(let y=0;y<s;y++)l[a*s+y]&&(M(y,a-1)||(m[a*p+y]|=1),M(y+1,a)||(m[a*p+y+1]|=2),M(y,a+1)||(m[(a+1)*p+y+1]|=4),M(y-1,a)||(m[(a+1)*p+y]|=8));let v=[];for(let a=0;a<m.length;a++)for(;m[a];){let y=m[a]&1?0:m[a]&2?1:m[a]&4?2:3,P=a%p,S=a/p|0,L=P,B=S,b=[],w=-1;for(;m[B*p+L]&=~(1<<y),y!==w&&b.push([L,B]),w=y,L+=Te[y],B+=je[y],!(L===P&&B===S);){let _=m[B*p+L],A=[(y+1)%4,y,(y+3)%4].find(N=>_&1<<N);if(A===void 0)break;y=A}b.length>=3&&v.push(b)}return v}var ze=3;function Ge(l){let s=l.length;if(s<3)return l;let u=m=>{let M=l[m],v=l[(m+1)%s];return Math.abs(v[0]-M[0])+Math.abs(v[1]-M[1])},p=[];for(let m=0;m<s;m++){let M=l[m],v=l[(m+1)%s];Math.min(u((m+s-1)%s),u(m))>=ze&&p.push([M[0],M[1]]),p.push([(M[0]+v[0])/2,(M[1]+v[1])/2])}return p}var Ht=l=>String(Math.round(l*100)/100),pt=l=>`${Ht(l[0])} ${Ht(l[1])}`;function Qe(l,s){let u=l.length;if(u<3)return\"\";let p=Math.max(6,12*s),m=l.map((a,y)=>{let P=l[(y+u-1)%u],S=l[(y+1)%u],L=a[0]-P[0],B=a[1]-P[1],b=S[0]-a[0],w=S[1]-a[1],_=Math.hypot(L,B),I=Math.hypot(b,w);if(!_||!I)return!0;let A=Math.acos(Math.max(-1,Math.min(1,(L*b+B*w)/(_*I))))*180/Math.PI;return A>=70||A>=35&&Math.min(_,I)>=p});if(m.every(Boolean))return`M${l.map(pt).join(\"L\")}Z`;let M=a=>{let y=l[a%u],P=l[(a+1)%u];return[(y[0]+P[0])/2,(y[1]+P[1])/2]},v=`M${pt(M(u-1))}`;for(let a=0;a<u;a++){let y=l[a],P=M(a+u-1),S=M(a);m[a]?v+=`L${pt(y)}L${pt(S)}`:v+=`Q${pt([2*y[0]-(P[0]+S[0])/2,2*y[1]-(P[1]+S[1])/2])} ${pt(S)}`}return v+\"Z\"}function kt(l){if(!Array.isArray(l))return[];let s=[],u=new Set;for(let p of l){if(typeof p!=\"string\")continue;let m=p.trim().toLowerCase();if(/^#[0-9a-f]{3}$/.test(m)&&(m=\"#\"+m.slice(1).split(\"\").map(M=>M+M).join(\"\")),!(!/^#[0-9a-f]{6}$/.test(m)||u.has(m))&&(u.add(m),s.push([1,3,5].map(M=>parseInt(m.slice(M,M+2),16))),s.length>=32))break}return s}function Vt(l,s={}){let{width:u,height:p}=l;if(s.mode===\"lineart\"){if(!(u>0&&p>0)||u*p>$e)throw new Error(\"taille d'image invalide ou trop grande\");let A=kt([s.lineart?.ink??\"#000000\"])[0]??[0,0,0],N=Ut(l,{tolerance:s.tolerance,minArea:s.minArea,curves:s.curves,...s.lineart}),q=Pt(A),z=N.d.length>(s.maxChars??4e6),Q=s.lineart?.paper?Pt(kt([s.lineart.paper])[0]??[255,255,255]):\"\",Z=N.d&&!z?[{color:q,d:N.d,area:N.area}]:[];return Z.length&&Q&&N.paperD&&Z.unshift({color:Q,d:N.paperD,area:N.paperArea??0}),{width:u,height:p,layers:Z,palette:[q,Q||\"#ffffff\"],truncated:z}}if(!(u>0&&p>0)||u*p>Le)throw new Error(\"taille d'image invalide ou trop grande\");let m=Math.max(2,Math.min(32,Math.round(s.colors??8))),M=Math.max(.1,s.tolerance??1),v=Math.max(0,s.minArea??4),a=s.maxChars??15e5,y=kt(s.palette),P=y.length?y:Oe(l,m);if(!P.length)return{width:u,height:p,layers:[],palette:[],truncated:!1};let S=Ce(l,P);(s.denoise??1)>0&&(S=Ne(S,u,p,Math.min(3,Math.round(s.denoise??1)),P.length));let L=new Array(P.length).fill(0);for(let A of S)A>=0&&L[A]++;let B=P.map((A,N)=>N).filter(A=>L[A]>0).sort((A,N)=>L[N]-L[A]),b=s.stack!==!1,w=[],_=0,I=!1;for(let A=0;A<B.length;A++){let N=new Set(b?B.slice(A):[B[A]]),q=new Uint8Array(u*p);for(let k=0;k<q.length;k++)S[k]>=0&&N.has(S[k])&&(q[k]=1);let z=_t(Fe(q,u,p));if(z=z.filter(k=>wt([k])>=v),!z.length||(z=z.map(k=>k.map(C=>mt(Ge(C),M)).filter(C=>C.length>=3&&ht(C)>.25)).filter(k=>k.length),!z.length))continue;let Q=z.flatMap(k=>k),Z=s.curves?Q.map(k=>Qe(k,M)).join(\"\"):Xt(Q);if(Z){if(_+=Z.length,_>a){I=!0;break}w.push({color:Pt(P[B[A]]),d:Z,area:wt(z)})}}return{width:u,height:p,layers:w,palette:B.map(A=>Pt(P[A])),truncated:I}}var Lt=self;Lt.onmessage=l=>{let{id:s,width:u,height:p,data:m,opts:M}=l.data;try{let v=Vt({width:u,height:p,data:new Uint8ClampedArray(m)},M);Lt.postMessage({id:s,result:v})}catch(v){Lt.postMessage({id:s,error:v instanceof Error?v.message:String(v)})}};})();", qn = class e {
	constructor(e = !0) {
		this.useWorker = e, this.worker = null, this.url = null, this.busy = null, this.seq = 0, this.engine = "main";
	}
	static supported() {
		return typeof Worker < "u" && typeof Blob < "u" && typeof URL?.createObjectURL == "function";
	}
	run(t, n) {
		if (!this.useWorker || !e.supported()) return this.main(t, n);
		this.busy && (this.busy.reject(new Jn()), this.busy = null, this.stop());
		let r;
		try {
			r = this.ensure();
		} catch {
			return this.useWorker = !1, this.main(t, n);
		}
		let i = ++this.seq, a = new Uint8ClampedArray(t.data);
		return new Promise((e, o) => {
			this.busy = {
				id: i,
				reject: o
			}, r.onmessage = (t) => {
				t.data.id === i && (this.busy = null, this.engine = "worker", t.data.error ? o(Error(t.data.error)) : e(t.data.result));
			}, r.onerror = (r) => {
				r.preventDefault?.(), this.busy = null, this.stop(), this.useWorker = !1, this.main(t, n).then(e, o);
			}, r.postMessage({
				id: i,
				width: t.width,
				height: t.height,
				data: a.buffer,
				opts: n
			}, [a.buffer]);
		});
	}
	dispose() {
		this.busy?.reject(new Jn()), this.busy = null, this.stop();
	}
	main(e, t) {
		this.engine = "main";
		try {
			return Promise.resolve(Wn(e, t));
		} catch (e) {
			return Promise.reject(e);
		}
	}
	ensure() {
		return this.worker ||= (this.url = URL.createObjectURL(new Blob([Kn], { type: "text/javascript" })), new Worker(this.url, { name: "sonic-vectorize" })), this.worker;
	}
	stop() {
		this.worker?.terminate(), this.worker = null, this.url && URL.revokeObjectURL(this.url), this.url = null;
	}
}, Jn = class extends Error {
	constructor() {
		super("remplacé par un calcul plus récent"), this.name = "SupersededError";
	}
}, Yn = (e, t) => ({
	x: e.x - t,
	y: e.y - t,
	w: e.w + 2 * t,
	h: e.h + 2 * t
});
function Xn(e, t, n = 0) {
	let r = n ? Yn(t, n) : t;
	if (!e.length) return e;
	let i = _t(e);
	return i.x >= r.x && i.y >= r.y && i.x + i.w <= r.x + r.w && i.y + i.h <= r.y + r.h ? e : vt(i, r) ? It("intersect", e, [[[
		[r.x, r.y],
		[r.x + r.w, r.y],
		[r.x + r.w, r.y + r.h],
		[r.x, r.y + r.h]
	]]]) : [];
}
var Zn = /^[A-Za-z0-9_.:-]{1,64}$/, Qn = (e) => e.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
function $n(e) {
	if (!e || typeof e != "object") return { error: "forme invalide" };
	let t = e, n = typeof t.d == "string" ? t.d.trim() : "";
	if (!n) return { error: "chemin `d` manquant" };
	if (!Et(n)) return { error: "chemin `d` illisible ou trop volumineux" };
	let r;
	if (t.id !== void 0) {
		if (typeof t.id != "string" || !Zn.test(t.id)) return { error: "id invalide (lettres, chiffres, _ . : -, 64 max)" };
		r = t.id;
	}
	let i = typeof t.name == "string" ? t.name.replace(/[\u0000-\u001f]/g, "").trim().slice(0, 80) : "", a = Array.isArray(t.tags) ? [...new Set(t.tags.filter((e) => typeof e == "string").map((e) => e.trim().toLowerCase().slice(0, 30)).filter(Boolean))].slice(0, 12) : [];
	return { shape: {
		id: r,
		name: i || r || "forme",
		d: n,
		tags: a
	} };
}
var er = class {
	constructor() {
		this.map = /* @__PURE__ */ new Map(), this.info = /* @__PURE__ */ new Map(), this.chars = 0;
	}
	get size() {
		return this.map.size;
	}
	add(e) {
		let { shape: t, error: n } = $n(e);
		if (!t) return { error: n };
		let r = t.id;
		if (!r) {
			let e = Qn(t.name) || "forme";
			r = e;
			for (let t = 2; this.map.has(r); t++) r = `${e}-${t}`;
		}
		let i = this.map.get(r);
		if (!i && this.map.size >= 500) return { error: "bibliothèque pleine (500 formes)" };
		if (this.chars - (i?.d.length ?? 0) + t.d.length > 2e6) return { error: "bibliothèque trop volumineuse" };
		this.chars += t.d.length - (i?.d.length ?? 0);
		let a = {
			id: r,
			name: t.name,
			d: t.d,
			tags: t.tags
		};
		this.map.set(r, a);
		let o = Ft(t.d) ?? [];
		return this.info.set(r, {
			...a,
			bbox: _t(o),
			area: ht(o)
		}), { id: r };
	}
	remove(e) {
		let t = this.map.get(e);
		return t ? (this.chars -= t.d.length, this.map.delete(e), this.info.delete(e), !0) : !1;
	}
	clear() {
		this.map.clear(), this.info.clear(), this.chars = 0;
	}
	get(e) {
		return this.info.get(e) ?? null;
	}
	rename(e, t) {
		let n = this.map.get(e), r = this.info.get(e);
		return !n || !r ? !1 : (n.name = r.name = String(t).slice(0, 80), !0);
	}
	list(e = {}) {
		let t = e.query?.trim().toLowerCase(), n = e.tag?.trim().toLowerCase();
		return [...this.info.values()].filter((e) => (!n || e.tags.includes(n)) && (!t || e.name.toLowerCase().includes(t) || e.id.includes(t))).sort((e, t) => e.name.localeCompare(t.name) || e.id.localeCompare(t.id));
	}
	toJSON() {
		return [...this.map.values()].map((e) => ({
			...e,
			tags: [...e.tags]
		}));
	}
	load(e) {
		this.clear();
		let t = 0, n = 0;
		for (let r of Array.isArray(e) ? e : []) this.add(r).id ? t++ : n++;
		return {
			loaded: t,
			rejected: n
		};
	}
}, tr = [
	"union",
	"intersect",
	"difference",
	"xor",
	"offset",
	"simplify",
	"round",
	"fit",
	"clip"
], nr = {
	status: "idle",
	d: "",
	polygons: 0,
	bbox: {
		x: 0,
		y: 0,
		w: 0,
		h: 0
	},
	area: 0,
	error: null
}, rr = (e) => ({
	...nr,
	status: "error",
	error: e
}), ir = (e, t) => ({
	status: "ready",
	d: e,
	polygons: t.length,
	bbox: _t(t),
	area: ht(t),
	error: null
});
function ar(e) {
	let t = e && typeof e == "object" ? e : {}, n = {};
	typeof t.op == "string" && t.op.trim() && (n.op = t.op.trim().slice(0, 40));
	let r = (e, r, i) => {
		let a = de(t[e], r, i);
		a !== void 0 && (n[e] = a);
	};
	return r("delta", -1e4, 1e4), r("tolerance", 0, 1e3), r("radius", 0, 1e4), r("segments", 3, 64), n;
}
var or = (e, t) => {
	let n = Object.keys(e);
	return n.length === Object.keys(t).length && n.every((n) => e[n] === t[n]);
};
function sr(e) {
	if (typeof e == "string") return e;
	if (e && typeof e == "object") {
		let t = e;
		if (typeof t.d == "string") return t.d;
		if (t.shape && typeof t.shape.d == "string") return t.shape.d;
	}
	return "";
}
var cr = (e) => jt(e.flatMap((e) => e));
function lr(e, t, n, r = {}) {
	if (!tr.includes(e)) return rr(`opération inconnue : ${e}`);
	let i = Ft(t);
	if (!i) return rr("chemin a illisible");
	let a = e === "union" || e === "intersect" || e === "difference" || e === "xor", o = n ? Ft(n) : [];
	if (n && !o) return rr("chemin b illisible");
	let s;
	try {
		switch (e) {
			case "union":
			case "intersect":
			case "difference":
			case "xor":
				s = It(e, i, ...a && o ? [o] : []);
				break;
			case "offset":
				s = zt(i, r.delta ?? 1, r.segments ?? 8);
				break;
			case "simplify":
				s = Wt(i, r.tolerance ?? 1);
				break;
			case "clip":
				s = r.view ? Xn(i, r.view) : i;
				break;
			case "round": {
				let e = i.flatMap((e) => e).map((e) => qt(e, r.radius ?? 4)).join(" ");
				return ir(e, Ft(e) ?? []);
			}
			case "fit": {
				let e = yn(i, r.tolerance ?? 1);
				return ir(e, Ft(e) ?? []);
			}
			default: s = i;
		}
	} catch (e) {
		return rr(e instanceof Error ? e.message : "échec de l'opération");
	}
	return ir(cr(s), s);
}
var ur = class extends u {
	constructor(...e) {
		super(...e), this.op = "union", this.a = "", this.b = "", this.aD = "", this.bD = "", this.delta = 1, this.tolerance = 1, this.radius = 4, this.segments = 8, this.view = "", this.control = "", this.params = "", this.outDataProvider = "", this.fromControl = {}, this.fromParams = {}, this.trigger = new le(), this.av = "", this.bv = "", this.vv = null, this.unsubs = [], this.subscribing = !1, this.result = { ...nr };
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.listen();
	}
	disconnectedCallback() {
		this.drop(), super.disconnectedCallback();
	}
	updated(e) {
		e.has("a") || e.has("b") || e.has("view") || e.has("control") || e.has("params") ? this.listen() : this.compute();
	}
	settings() {
		return {
			op: this.op,
			delta: this.delta,
			tolerance: this.tolerance,
			radius: this.radius,
			segments: this.segments,
			...this.fromControl,
			...this.fromParams
		};
	}
	drop() {
		for (let e of this.unsubs) e();
		this.unsubs = [];
	}
	listen() {
		this.drop(), this.subscribing = !0, this.a && this.unsubs.push(P(this.a, (e) => {
			this.av = e, this.compute();
		})), this.b && this.unsubs.push(P(this.b, (e) => {
			this.bv = e, this.compute();
		})), this.view && this.unsubs.push(P(this.view, (e) => {
			let t = e, n = (e) => Number(t?.[e]);
			this.vv = t && [
				n("x"),
				n("y"),
				n("w"),
				n("h")
			].every(Number.isFinite) ? {
				x: n("x"),
				y: n("y"),
				w: n("w"),
				h: n("h")
			} : null, this.compute();
		})), this.trigger.reset(), this.fromControl = {}, this.fromParams = {}, this.control && this.unsubs.push(P(this.control, (e) => {
			let t = ar(e), n = !or(t, this.fromControl);
			this.fromControl = t, (this.trigger.feed(e) || n) && this.compute();
		})), this.params && this.unsubs.push(P(this.params, (e) => {
			let t = ar(e);
			or(t, this.fromParams) || (this.fromParams = t, this.compute());
		})), this.subscribing = !1, this.compute();
	}
	compute() {
		if (this.subscribing) return;
		let e = this.aD || sr(this.av), t = this.bD || sr(this.bv), n = this.settings(), r = e ? lr(n.op, e, t, {
			delta: n.delta,
			tolerance: n.tolerance,
			radius: n.radius,
			segments: n.segments,
			view: this.vv
		}) : { ...nr };
		this.result = r, this.outDataProvider && y(this.outDataProvider, r), this.dispatchEvent(new CustomEvent("vector-result", {
			detail: r,
			bubbles: !0,
			composed: !0
		}));
	}
};
F([s({ type: String })], ur.prototype, "op", void 0), F([s({ type: String })], ur.prototype, "a", void 0), F([s({ type: String })], ur.prototype, "b", void 0), F([s({
	type: String,
	attribute: "a-d"
})], ur.prototype, "aD", void 0), F([s({
	type: String,
	attribute: "b-d"
})], ur.prototype, "bD", void 0), F([s({ type: Number })], ur.prototype, "delta", void 0), F([s({ type: Number })], ur.prototype, "tolerance", void 0), F([s({ type: Number })], ur.prototype, "radius", void 0), F([s({ type: Number })], ur.prototype, "segments", void 0), F([s({ type: String })], ur.prototype, "view", void 0), F([s({ type: String })], ur.prototype, "control", void 0), F([s({ type: String })], ur.prototype, "params", void 0), F([s({
	type: String,
	attribute: "out-data-provider"
})], ur.prototype, "outDataProvider", void 0), ur = F([o("sonic-vector-op")], ur);
var dr = class extends u {
	constructor(...e) {
		super(...e), this.control = "", this.filter = "", this.outDataProvider = "", this.library = new er(), this.trigger = new le(), this.unsub = null, this.lastError = null;
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.listen(), this.publish();
	}
	disconnectedCallback() {
		this.unsub?.(), this.unsub = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("control") && this.listen(), (e.has("filter") || e.has("outDataProvider")) && this.publish();
	}
	listen() {
		this.unsub?.(), this.unsub = null, this.trigger.reset(), this.control && (this.unsub = P(this.control, (e) => this.command(e)));
	}
	command(e) {
		if (!e || typeof e != "object" || !this.trigger.feed(e)) return;
		let t = e;
		if (this.lastError = null, t.clear === !0 && this.library.clear(), Array.isArray(t.load) && this.library.load(t.load), typeof t.remove == "string" && this.library.remove(t.remove), t.rename && typeof t.rename == "object") {
			let e = t.rename;
			typeof e.id == "string" && typeof e.name == "string" && this.library.rename(e.id, e.name);
		}
		if (t.add !== void 0) {
			let e = this.library.add(t.add);
			e.error && (this.lastError = e.error);
		}
		this.publish();
	}
	publish() {
		let [e, t] = this.filter.includes(":") ? [this.filter.split(":")[0], this.filter.split(":").slice(1).join(":")] : ["", this.filter], n = this.library.list({
			tag: e || void 0,
			query: t || void 0
		}), r = {
			status: this.lastError ? "error" : "ready",
			shapes: n,
			count: this.library.size,
			error: this.lastError
		};
		this.outDataProvider && y(this.outDataProvider, r), this.dispatchEvent(new CustomEvent("vector-library", {
			detail: r,
			bubbles: !0,
			composed: !0
		}));
	}
};
F([s({ type: String })], dr.prototype, "control", void 0), F([s({ type: String })], dr.prototype, "filter", void 0), F([s({
	type: String,
	attribute: "out-data-provider"
})], dr.prototype, "outDataProvider", void 0), dr = F([o("sonic-vector-library")], dr);
// src/addons/vectorize/svgdoc.ts
var fr = {
	mm: 1,
	cm: 10,
	in: 25.4,
	pt: 25.4 / 72,
	pc: 25.4 / 6,
	px: 25.4 / 96,
	q: .25,
	"": 25.4 / 96
};
function pr(e) {
	let t = /^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*([a-z]*)\s*$/i.exec(e ?? "");
	if (!t) return null;
	let n = fr[t[2].toLowerCase()], r = Number(t[1]);
	return n !== void 0 && r > 0 ? r * n : null;
}
var mr = 2e4, hr = [
	1,
	0,
	0,
	1,
	0,
	0
], gr = (e, t) => [
	e[0] * t[0] + e[2] * t[1],
	e[1] * t[0] + e[3] * t[1],
	e[0] * t[2] + e[2] * t[3],
	e[1] * t[2] + e[3] * t[3],
	e[0] * t[4] + e[2] * t[5] + e[4],
	e[1] * t[4] + e[3] * t[5] + e[5]
], _r = (e, [t, n]) => [e[0] * t + e[2] * n + e[4], e[1] * t + e[3] * n + e[5]], vr = (e) => Math.sqrt(Math.abs(e[0] * e[3] - e[1] * e[2])) || 1, yr = (e) => (e.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? []).map(Number).filter(Number.isFinite);
function br(e) {
	let t = hr;
	if (!e) return t;
	let n = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g, r;
	for (; r = n.exec(e);) {
		let e = yr(r[2]), n = hr;
		switch (r[1]) {
			case "matrix":
				e.length >= 6 && (n = [
					e[0],
					e[1],
					e[2],
					e[3],
					e[4],
					e[5]
				]);
				break;
			case "translate":
				n = [
					1,
					0,
					0,
					1,
					e[0] ?? 0,
					e[1] ?? 0
				];
				break;
			case "scale":
				n = [
					e[0] ?? 1,
					0,
					0,
					e[1] ?? e[0] ?? 1,
					0,
					0
				];
				break;
			case "rotate": {
				let t = (e[0] ?? 0) * Math.PI / 180, r = Math.cos(t), i = Math.sin(t), a = [
					r,
					i,
					-i,
					r,
					0,
					0
				];
				n = e.length >= 3 ? gr(gr([
					1,
					0,
					0,
					1,
					e[1],
					e[2]
				], a), [
					1,
					0,
					0,
					1,
					-e[1],
					-e[2]
				]) : a;
				break;
			}
			case "skewX":
				n = [
					1,
					0,
					Math.tan((e[0] ?? 0) * Math.PI / 180),
					1,
					0,
					0
				];
				break;
			case "skewY": n = [
				1,
				Math.tan((e[0] ?? 0) * Math.PI / 180),
				0,
				1,
				0,
				0
			];
		}
		t = gr(t, n);
	}
	return t;
}
var xr = {
	black: "#000000",
	white: "#ffffff",
	red: "#ff0000",
	green: "#008000",
	blue: "#0000ff",
	yellow: "#ffff00",
	gray: "#808080",
	grey: "#808080",
	silver: "#c0c0c0",
	maroon: "#800000",
	purple: "#800080",
	fuchsia: "#ff00ff",
	lime: "#00ff00",
	olive: "#808000",
	navy: "#000080",
	teal: "#008080",
	aqua: "#00ffff",
	orange: "#ffa500"
}, Sr;
function Cr(e) {
	let t = e.trim().toLowerCase();
	if (!t || t === "none" || t === "transparent") return null;
	let n = (e, t, n) => "#" + [
		e,
		t,
		n
	].map((e) => Math.max(0, Math.min(255, Math.round(e))).toString(16).padStart(2, "0")).join(""), r = /^#([0-9a-f]{3,8})$/.exec(t);
	if (r) {
		let e = r[1];
		return (e.length === 3 || e.length === 4) && (e = e.split("").map((e) => e + e).join("")), e.length !== 6 && e.length !== 8 ? null : ["#" + e.slice(0, 6), e.length === 8 ? parseInt(e.slice(6, 8), 16) / 255 : 1];
	}
	if (r = /^rgba?\(([^)]*)\)$/.exec(t), r) {
		let e = r[1].split(/[\s,/]+/).filter(Boolean), t = (e) => e.endsWith("%") ? parseFloat(e) * 255 / 100 : parseFloat(e);
		if (e.length < 3) return null;
		let i = e[3] === void 0 ? 1 : e[3].endsWith("%") ? parseFloat(e[3]) / 100 : parseFloat(e[3]), a = e.slice(0, 3).map(t);
		return a.every(Number.isFinite) ? [n(a[0], a[1], a[2]), Number.isFinite(i) ? Math.max(0, Math.min(1, i)) : 1] : null;
	}
	if (r = /^hsla?\(([^)]*)\)$/.exec(t), r) {
		let e = r[1].split(/[\s,/]+/).filter(Boolean).map((e) => parseFloat(e));
		if (e.length < 3 || !e.slice(0, 3).every(Number.isFinite)) return null;
		let t = (e[0] % 360 + 360) % 360 / 60, i = e[1] / 100, a = e[2] / 100, o = (1 - Math.abs(2 * a - 1)) * i, s = o * (1 - Math.abs(t % 2 - 1)), c = a - o / 2, [l, u, d] = t < 1 ? [
			o,
			s,
			0
		] : t < 2 ? [
			s,
			o,
			0
		] : t < 3 ? [
			0,
			o,
			s
		] : t < 4 ? [
			0,
			s,
			o
		] : t < 5 ? [
			s,
			0,
			o
		] : [
			o,
			0,
			s
		];
		return [n((l + c) * 255, (u + c) * 255, (d + c) * 255), e[3] !== void 0 && Number.isFinite(e[3]) ? Math.max(0, Math.min(1, e[3])) : 1];
	}
	if (xr[t]) return [xr[t], 1];
	if (/^[a-z]+$/.test(t) && typeof document < "u") {
		if (Sr === void 0) try {
			Sr = document.createElement("canvas").getContext("2d");
		} catch {
			Sr = null;
		}
		if (Sr) {
			Sr.fillStyle = "#010203", Sr.fillStyle = t;
			let e = String(Sr.fillStyle);
			if (e !== "#010203") return Cr(e);
		}
	}
	return null;
}
var wr = [
	"fill",
	"fill-opacity",
	"fill-rule",
	"stroke",
	"stroke-opacity",
	"stroke-width",
	"color",
	"visibility"
], Tr = /* @__PURE__ */ new Set([
	...wr,
	"opacity",
	"display"
]);
function Er(e) {
	let t = {};
	if (!e) return t;
	for (let n of e.split(";")) {
		let e = n.indexOf(":");
		if (e < 0) continue;
		let r = n.slice(0, e).trim().toLowerCase(), i = n.slice(e + 1).replace(/!important/i, "").trim();
		Tr.has(r) && i && (t[r] = i);
	}
	return t;
}
function Dr(e) {
	let t = [], n = e.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@[^{]+\{([^{}]*\{[^{}]*\})*[^{}]*\}/g, ""), r = /([^{}]+)\{([^{}]*)\}/g, i;
	for (; (i = r.exec(n)) && t.length < 2e3;) {
		let e = Er(i[2]);
		if (Object.keys(e).length) for (let n of i[1].split(",").map((e) => e.trim())) /^[a-z]*(?:[.#][\w-]+)*$/i.test(n) && n && t.push({
			sel: n,
			style: e
		});
	}
	return t;
}
function Or(e, t) {
	let n = /^[a-z]+/i.exec(t)?.[0];
	if (n && e.localName.toLowerCase() !== n.toLowerCase()) return !1;
	let r = (e.getAttribute("class") ?? "").split(/\s+/);
	for (let n of t.match(/[.#][\w-]+/g) ?? []) if (n[0] === "." && !r.includes(n.slice(1)) || n[0] === "#" && e.getAttribute("id") !== n.slice(1)) return !1;
	return !0;
}
var kr = (e, t, n = 0) => {
	let r = parseFloat(e.getAttribute(t) ?? "");
	return Number.isFinite(r) ? r : n;
};
function Ar(e) {
	let t = (e) => +e.toFixed(6);
	switch (e.localName) {
		case "path": return {
			d: e.getAttribute("d") ?? "",
			closed: !0
		};
		case "rect": {
			let n = kr(e, "x"), r = kr(e, "y"), i = kr(e, "width"), a = kr(e, "height");
			if (!(i > 0 && a > 0)) return null;
			let o = e.hasAttribute("rx") ? kr(e, "rx") : NaN, s = e.hasAttribute("ry") ? kr(e, "ry") : NaN;
			return Number.isFinite(o) || (o = Number.isFinite(s) ? s : 0), Number.isFinite(s) || (s = o), o = Math.min(Math.max(0, o), i / 2), s = Math.min(Math.max(0, s), a / 2), !o || !s ? {
				d: `M${t(n)},${t(r)}H${t(n + i)}V${t(r + a)}H${t(n)}Z`,
				closed: !0
			} : {
				d: `M${t(n + o)},${t(r)}H${t(n + i - o)}A${t(o)},${t(s)} 0 0 1 ${t(n + i)},${t(r + s)}V${t(r + a - s)}A${t(o)},${t(s)} 0 0 1 ${t(n + i - o)},${t(r + a)}H${t(n + o)}A${t(o)},${t(s)} 0 0 1 ${t(n)},${t(r + a - s)}V${t(r + s)}A${t(o)},${t(s)} 0 0 1 ${t(n + o)},${t(r)}Z`,
				closed: !0
			};
		}
		case "circle":
		case "ellipse": {
			let n = kr(e, "cx"), r = kr(e, "cy"), i = e.localName === "circle" ? kr(e, "r") : kr(e, "rx"), a = e.localName === "circle" ? i : kr(e, "ry");
			return i > 0 && a > 0 ? {
				d: `M${t(n - i)},${t(r)}A${t(i)},${t(a)} 0 1 0 ${t(n + i)},${t(r)}A${t(i)},${t(a)} 0 1 0 ${t(n - i)},${t(r)}Z`,
				closed: !0
			} : null;
		}
		case "polygon":
		case "polyline": {
			let t = yr(e.getAttribute("points") ?? "");
			if (t.length < 4) return null;
			let n = [];
			for (let e = 0; e + 1 < t.length; e += 2) n.push(`${t[e]},${t[e + 1]}`);
			return {
				d: "M" + n.join("L") + (e.localName === "polygon" ? "Z" : ""),
				closed: e.localName === "polygon"
			};
		}
		case "line": return {
			d: `M${kr(e, "x1")},${kr(e, "y1")}L${kr(e, "x2")},${kr(e, "y2")}`,
			closed: !1
		};
	}
	return null;
}
function jr(e) {
	let t = e.map((e) => {
		let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
		for (let [a, o] of e) a < t && (t = a), a > r && (r = a), o < n && (n = o), o > i && (i = o);
		return [
			t,
			n,
			r,
			i
		];
	}), n = e.map((e) => Math.abs(ft(e))), r = e.map((r, i) => e.map((e, t) => t).filter((a) => a !== i && n[a] > n[i] && t[i][0] >= t[a][0] && t[i][2] <= t[a][2] && t[i][1] >= t[a][1] && t[i][3] <= t[a][3] && yt(r[0], e[a]))), i = r.map((e) => e.length), a = /* @__PURE__ */ new Map();
	return e.forEach((e, t) => {
		i[t] % 2 == 0 && a.set(t, [e]);
	}), e.forEach((e, t) => {
		if (i[t] % 2 == 0) return;
		let o = r[t].filter((e) => i[e] === i[t] - 1).sort((e, t) => n[e] - n[t])[0];
		o !== void 0 && a.get(o)?.push(e);
	}), [...a.values()];
}
function Mr(e, t) {
	let n = e.filter((e) => e.length >= 3);
	if (!n.length) return [];
	if (n.length === 1) return xt(n);
	try {
		if (t === "evenodd") {
			let e = [];
			try {
				e = It("xor", [[n[0]]], ...n.slice(1).map((e) => [[e]]));
			} catch {
				e = [];
			}
			return e.length && ht(e) > 0 ? e : jr(n);
		}
		let e = n.reduce((e, t) => Math.abs(ft(t)) > Math.abs(ft(e)) ? t : e), r = Math.sign(ft(e)), i = n.filter((e) => Math.sign(ft(e)) === r).map((e) => [e]), a = n.filter((e) => Math.sign(ft(e)) !== r).map((e) => [e]), o = i.length > 1 ? It("union", [i[0]], ...i.slice(1).map((e) => [e])) : [i[0]];
		return a.length ? It("difference", o, ...a.map((e) => [e])) : o;
	} catch {
		return xt(n);
	}
}
function Nr(e, t, n, r) {
	let i = t / 2, a = Math.max(8, Math.min(48, Math.ceil(Math.PI / Math.acos(Math.max(-1, 1 - Math.min(n, i) / i))))), o = (e) => [Array.from({ length: a }, (t, n) => [e[0] + Math.cos(n / a * Math.PI * 2) * i, e[1] + Math.sin(n / a * Math.PI * 2) * i])], s = [];
	for (let { ring: t, closed: n } of e) {
		let e = n ? [...t, t[0]] : t;
		for (let t = 0; t < e.length && !(--r.n < 0); t++) if (s.push(o(e[t])), t + 1 < e.length) {
			let [n, r] = [e[t], e[t + 1]], a = Math.hypot(r[0] - n[0], r[1] - n[1]);
			if (a < 1e-9) continue;
			let o = -(r[1] - n[1]) / a * i, c = (r[0] - n[0]) / a * i;
			s.push([[
				[n[0] + o, n[1] + c],
				[r[0] + o, r[1] + c],
				[r[0] - o, r[1] - c],
				[n[0] - o, n[1] - c]
			]]);
		}
	}
	return s.length ? It("union", [s[0]], ...s.slice(1).map((e) => [e])) : [];
}
function Pr(e, t = {}) {
	let n = {}, r = (e) => {
		n[e] = (n[e] ?? 0) + 1;
	};
	if (typeof e != "string" || !e.trim()) throw Error("SVG vide");
	if (e.length > 5e6) throw Error("SVG trop volumineux");
	let i = t.parse ? t.parse(e) : new DOMParser().parseFromString(e, "image/svg+xml"), a = i.documentElement;
	if (!a || a.localName !== "svg" || i.getElementsByTagName("parsererror").length) throw Error("SVG illisible");
	let o = yr(a.getAttribute("viewBox") ?? ""), s = o.length === 4 && o[2] > 0 && o[3] > 0 ? {
		x: o[0],
		y: o[1],
		w: o[2],
		h: o[3]
	} : null, c = kr(a, "width", NaN), l = kr(a, "height", NaN), u = {
		widthMm: pr(a.getAttribute("width")),
		heightMm: pr(a.getAttribute("height"))
	}, d = s ? [
		1,
		0,
		0,
		1,
		-s.x,
		-s.y
	] : hr, f = s ? Math.max(s.w, s.h) : Math.max(c || 0, l || 0) || 1e3, p = t.tol && t.tol > 0 ? t.tol : f / (t.precision && t.precision > 0 ? t.precision : 500), m = [
		Infinity,
		Infinity,
		-Infinity,
		-Infinity
	], h = /* @__PURE__ */ new Map(), g = [], _ = 0;
	for (let e of Array.from(a.getElementsByTagName("*"))) {
		if (++_ > 2e4) break;
		let t = e.getAttribute("id");
		t && h.set(t, e), e.localName === "style" && g.push(...Dr(e.textContent ?? ""));
	}
	let v = (e) => {
		let t = h.get(e);
		for (let e = 0; t && e < 8; e++) {
			let e = Array.from(t.children).filter((e) => e.localName === "stop");
			if (e.length) {
				let t = 0, n = 0, r = 0, i = 0;
				for (let a of e) {
					let e = { ...Er(a.getAttribute("style")) }, o = Cr(e["stop-color"] ?? a.getAttribute("stop-color") ?? "#000"), s = parseFloat(e["stop-opacity"] ?? a.getAttribute("stop-opacity") ?? "1");
					if (!o) continue;
					let c = (Number.isFinite(s) ? s : 1) * o[1];
					t += parseInt(o[0].slice(1, 3), 16) * c, n += parseInt(o[0].slice(3, 5), 16) * c, r += parseInt(o[0].slice(5, 7), 16) * c, i += c;
				}
				if (!(i > 0)) return null;
				let a = (e) => Math.round(e / i).toString(16).padStart(2, "0");
				return ["#" + a(t) + a(n) + a(r), Math.min(1, i / e.length)];
			}
			let n = t.getAttribute("href") ?? t.getAttribute("xlink:href") ?? "";
			t = n.startsWith("#") ? h.get(n.slice(1)) : void 0;
		}
		return null;
	}, y = (e, t) => {
		if (!e) return null;
		let n = e.trim(), r = /^url\(\s*['"]?#([^'")\s]+)['"]?\s*\)/.exec(n);
		if (r) {
			let e = v(r[1]);
			if (e) return e;
			let i = n.slice(r[0].length).trim();
			return i ? y(i, t) : null;
		}
		return n.toLowerCase() === "currentcolor" ? Cr(t.color ?? "#000000") : Cr(n);
	}, b = [], x = { n: mr }, S = 0, C = !1, w = /* @__PURE__ */ new Set([
		"defs",
		"clipPath",
		"mask",
		"symbol",
		"marker",
		"pattern",
		"linearGradient",
		"radialGradient",
		"style",
		"title",
		"desc",
		"metadata",
		"script",
		"filter"
	]), T = /* @__PURE__ */ new Set([
		"text",
		"image",
		"foreignObject",
		"textPath"
	]), E = (e, n, i, a, o, s) => {
		if (++S > 2e4) {
			C = !0;
			return;
		}
		if (o > 64) return;
		let c = e.localName;
		if (w.has(c)) return;
		if (T.has(c)) {
			r(c);
			return;
		}
		let l = {};
		for (let t of Tr) {
			let n = e.getAttribute(t);
			n !== null && (l[t] = n.trim());
		}
		for (let t of g) Or(e, t.sel) && Object.assign(l, t.style);
		if (Object.assign(l, Er(e.getAttribute("style"))), l.display === "none") return;
		(e.hasAttribute("filter") || e.hasAttribute("mask") || e.hasAttribute("clip-path")) && (e.hasAttribute("filter") && r("filter"), e.hasAttribute("mask") && r("mask"), e.hasAttribute("clip-path") && r("clip-path"));
		let u = {};
		for (let e of wr) n[e] !== void 0 && (u[e] = n[e]);
		Object.assign(u, l);
		let d = parseFloat(l.opacity ?? "1"), f = a * (Number.isFinite(d) ? Math.max(0, Math.min(1, d)) : 1), _ = gr(i, br(e.getAttribute("transform")));
		if (c === "svg" || c === "g" || c === "a" || c === "switch") {
			c === "svg" && o > 0 && (_ = gr(_, [
				1,
				0,
				0,
				1,
				kr(e, "x"),
				kr(e, "y")
			]));
			for (let t of Array.from(e.children)) E(t, u, _, f, o + 1, s);
			return;
		}
		if (c === "use") {
			let t = e.getAttribute("href") ?? e.getAttribute("xlink:href") ?? "", n = t.startsWith("#") ? h.get(t.slice(1)) : void 0;
			if (!n || s > 8) {
				r("use");
				return;
			}
			if (_ = gr(_, [
				1,
				0,
				0,
				1,
				kr(e, "x"),
				kr(e, "y")
			]), n.localName === "symbol") for (let e of Array.from(n.children)) E(e, u, _, f, o + 1, s + 1);
			else E(n, u, _, f, o + 1, s + 1);
			return;
		}
		let v = Ar(e);
		if (!v) {
			!["svg", "g"].includes(c) && e.namespaceURI === "http://www.w3.org/2000/svg" && !["stop"].includes(c) && r(c);
			return;
		}
		if (u.visibility === "hidden" || u.visibility === "collapse") return;
		let D = Et(v.d);
		if (!D || !D.length) return;
		let O = vr(_), k = At(D, p / O).map(({ ring: e, closed: t }) => ({
			ring: e.map((e) => _r(_, e)),
			closed: t
		})), A = c === "line" ? null : y(u.fill ?? "#000000", u);
		if (t.rawOnly) for (let e of k) for (let t of e.ring) t[0] < m[0] && (m[0] = t[0]), t[1] < m[1] && (m[1] = t[1]), t[0] > m[2] && (m[2] = t[0]), t[1] > m[3] && (m[3] = t[1]);
		if (A && !t.rawOnly) {
			let e = parseFloat(u["fill-opacity"] ?? "1"), t = f * A[1] * (Number.isFinite(e) ? Math.max(0, Math.min(1, e)) : 1), n = Mr(k.map((e) => e.ring), (u["fill-rule"] ?? "nonzero").toLowerCase());
			n.length && t > 0 && b.push({
				color: A[0],
				opacity: t,
				shape: n
			});
		}
		let j = y(u.stroke, u), M = parseFloat(u["stroke-width"] ?? "1") * O, ee = !!j && !!A && j[0] === A[0] && (e.getAttribute("vector-effect") ?? "").trim() === "non-scaling-stroke", N = !!j && M > 0 && !ee;
		if (t.raw?.({
			lines: k,
			fill: A ? A[0] : null,
			stroke: N ? j[0] : null,
			strokeWidth: N ? M : 0
		}), j && M > 0 && !ee && !t.rawOnly) {
			let e = parseFloat(u["stroke-opacity"] ?? "1"), t = f * j[1] * (Number.isFinite(e) ? Math.max(0, Math.min(1, e)) : 1);
			try {
				let e = Nr(k.map((e) => ({
					ring: e.ring,
					closed: e.closed && v.closed
				})), M, p, x);
				e.length && t > 0 && b.push({
					color: j[0],
					opacity: t,
					shape: e
				});
			} catch {
				r("stroke");
			}
			x.n < 0 && (C = !0);
		}
	};
	for (let e of Array.from(a.children)) E(e, {}, d, 1, 1, 0);
	if (t.rawOnly) {
		let e = m[2] >= m[0];
		return {
			width: s?.w ?? (c || (e ? m[2] - m[0] : 0)),
			height: s?.h ?? (l || (e ? m[3] - m[1] : 0)),
			paths: [],
			skipped: n,
			truncated: C,
			physical: u
		};
	}
	if (!b.length) return {
		width: s?.w ?? (c || 0),
		height: s?.h ?? (l || 0),
		paths: [],
		skipped: n,
		truncated: C,
		physical: u
	};
	let D = s?.w ?? c, O = s?.h ?? l, k = [0, 0];
	if (!(D > 0 && O > 0)) {
		let e = b.map((e) => _t(e.shape)), t = Math.min(...e.map((e) => e.x)), n = Math.min(...e.map((e) => e.y));
		D = Math.max(...e.map((e) => e.x + e.w)) - t, O = Math.max(...e.map((e) => e.y + e.h)) - n, k = [-t, -n];
	}
	let A = (e) => k[0] || k[1] ? e.map((e) => e.map((e) => e.map(([e, t]) => [e + k[0], t + k[1]]))) : e, j = b.map((e) => {
		let t = A(e.shape);
		return {
			color: e.color,
			opacity: Math.round(e.opacity * 1e3) / 1e3,
			d: jt(t.flat()),
			area: Math.round(ht(t) * 100) / 100
		};
	}).filter((e) => e.d);
	return {
		width: D,
		height: O,
		paths: j,
		skipped: n,
		truncated: C,
		physical: u
	};
}
// src/addons/vectorize/vectorize.ts
var L = {
	colors: 8,
	tolerance: 1,
	minArea: 4,
	denoise: 1,
	curves: !1,
	flat: !1,
	maxSize: 512,
	palette: [],
	dropBase: !1,
	mode: "colors",
	threshold: -1,
	adaptive: 0,
	sensitivity: 12,
	blur: 1,
	minHole: 4,
	corner: 55,
	invert: !1,
	ink: "#000000",
	clearBorder: !1,
	paper: ""
}, Fr = {
	colors: 1400,
	lineart: 3e3
}, Ir = {
	status: "idle",
	error: null,
	width: 0,
	height: 0,
	sourceWidth: 0,
	sourceHeight: 0,
	layers: 0,
	paths: [],
	palette: [],
	svg: "",
	file: null,
	bytes: 0,
	ms: 0,
	engine: "main",
	runs: 0,
	truncated: !1,
	settings: { ...L },
	frame: null,
	source: "image",
	keepColors: !1,
	skipped: {}
};
function Lr(e) {
	let t = e;
	if (!t || typeof t.url != "string" || !/^blob:/.test(t.url)) return null;
	let n = String(t.mime ?? "").toLowerCase();
	return n === "image/svg+xml" || !n && /\.svgz?$/i.test(String(t.name ?? "")) ? { url: t.url } : null;
}
function Rr(e) {
	let t = typeof e == "string" ? e : e && typeof e == "object" && typeof e.svg == "string" ? e.svg : null;
	if (!t || t.length > 4e6) return null;
	let n = t.trimStart();
	return /^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i.test(n) ? n : null;
}
var R = class extends u {
	constructor(...e) {
		super(...e), this.source = "", this.control = "", this.params = "", this.auto = !1, this.interval = 500, this.colors = L.colors, this.tolerance = L.tolerance, this.minArea = L.minArea, this.denoise = L.denoise, this.curves = L.curves, this.flat = L.flat, this.dropBase = L.dropBase, this.maxSize = L.maxSize, this.mode = L.mode, this.threshold = L.threshold, this.adaptive = L.adaptive, this.sensitivity = L.sensitivity, this.blurRadius = L.blur, this.minHole = L.minHole, this.corner = L.corner, this.invert = L.invert, this.ink = L.ink, this.clearBorder = L.clearBorder, this.paper = L.paper, this.palette = "", this.hiddenPreview = !1, this.mainThread = !1, this.outDataProvider = "", this.svgFrom = "", this.keepColors = !1, this.layerList = [], this.box = {
			w: 0,
			h: 0
		}, this.layerOpacity = [], this.stateValue = { ...Ir }, this.trigger = new le(), this.unsubs = [], this.fromControl = {}, this.fromParams = {}, this.image = null, this.imageMaxSize = 0, this.sourceSize = {
			w: 0,
			h: 0
		}, this.frame = null, this.lastSeq = -1, this.lastRun = 0, this.runs = 0, this.runner = null, this.job = 0, this.timer = null, this.pending = null, this.fileUrl = null, this.svgRef = null, this.svgText = null, this.svgDone = null, this.svgParsed = null;
	}
	static {
		this.styles = d`
    :host { display: block; line-height: 0; }
    :host([hidden-preview]) { display: none; }
    svg { display: block; width: 100%; height: auto; }
  `;
	}
	textRef(e) {
		return e ? (this.svgText?.text !== e && (this.svgText && URL.revokeObjectURL(this.svgText.url), this.svgText = {
			text: e,
			url: URL.createObjectURL(new Blob([e], { type: "image/svg+xml" }))
		}), { url: this.svgText.url }) : null;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.publish({
			...Ir,
			settings: this.settings()
		}), this.syncAuto();
	}
	disconnectedCallback() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.timer && clearInterval(this.timer), this.timer = null, this.pending && clearTimeout(this.pending), this.pending = null, this.runner?.dispose(), this.runner = null, this.svgText && URL.revokeObjectURL(this.svgText.url), this.svgText = null, this.revoke(), super.disconnectedCallback();
	}
	updated(e) {
		(e.has("control") || e.has("params") || e.has("svgFrom")) && this.listen(), (e.has("auto") || e.has("interval") || e.has("source")) && this.syncAuto(), [
			"colors",
			"tolerance",
			"minArea",
			"denoise",
			"curves",
			"flat",
			"maxSize",
			"palette",
			"dropBase",
			"mode",
			"threshold",
			"adaptive",
			"sensitivity",
			"blurRadius",
			"minHole",
			"corner",
			"invert",
			"ink",
			"clearBorder",
			"paper"
		].some((t) => e.has(t)) && (this.image || this.svgParsed) && this.schedule();
	}
	listen() {
		if (this.unsubs.forEach((e) => e()), this.unsubs = [], this.trigger.reset(), this.control && this.unsubs.push(P(this.control, (e) => {
			let t = zr(e), n = !Br(t, this.fromControl);
			this.fromControl = t, this.trigger.feed(e) ? this.run() : n && (this.image || this.svgParsed) && this.schedule();
		})), this.svgFrom) {
			let e = (e) => Lr(e) ?? this.textRef(Rr(e));
			this.svgRef = e(se(v(this.svgFrom))), this.unsubs.push(P(this.svgFrom, (t) => {
				let n = e(t), r = n?.url !== this.svgRef?.url;
				this.svgRef = n, r && n && this.auto && this.run(!0);
			}));
		}
		this.params && this.unsubs.push(P(this.params, (e) => {
			let t = zr(e);
			Br(t, this.fromParams) || (this.fromParams = t, (this.image || this.svgParsed) && this.schedule());
		}));
	}
	syncAuto() {
		if (this.timer && clearInterval(this.timer), this.timer = null, this.lastSeq = -1, !this.auto) return;
		let e = () => {
			let e = this.resolve();
			if (!e || !nt(e)) return;
			let t = e.frameSeq;
			t !== this.lastSeq && (performance.now() - this.lastRun < Math.max(100, this.interval) || this.run(!0) && (this.lastSeq = t));
		};
		this.timer = setInterval(e, 100), e();
	}
	settings() {
		let e = {
			colors: this.colors,
			tolerance: this.tolerance,
			minArea: this.minArea,
			denoise: this.denoise,
			curves: this.curves,
			flat: this.flat,
			maxSize: this.maxSize,
			palette: Vr(this.palette),
			dropBase: this.dropBase,
			mode: this.mode,
			threshold: this.threshold,
			adaptive: this.adaptive,
			sensitivity: this.sensitivity,
			blur: this.blurRadius,
			minHole: this.minHole,
			corner: this.corner,
			invert: this.invert,
			ink: this.ink,
			clearBorder: this.clearBorder,
			paper: this.paper,
			...this.fromControl,
			...this.fromParams
		}, t = e.mode === "lineart" ? "lineart" : "colors", n = Un([String(e.ink ?? "")])[0];
		return {
			colors: Math.round(Hr(e.colors, 2, 32, L.colors)),
			tolerance: Hr(e.tolerance, .1, 10, L.tolerance),
			minArea: Hr(e.minArea, 0, 1e6, L.minArea),
			denoise: Math.round(Hr(e.denoise, 0, 3, L.denoise)),
			curves: !!e.curves,
			flat: !!e.flat,
			maxSize: Math.round(Hr(e.maxSize, 16, Fr[t], L.maxSize)),
			palette: Un(e.palette).map((e) => "#" + e.map((e) => e.toString(16).padStart(2, "0")).join("")),
			dropBase: !!e.dropBase,
			mode: t,
			threshold: Math.round(Hr(e.threshold, -1, 255, L.threshold)),
			adaptive: Math.round(Hr(e.adaptive, 0, 400, L.adaptive)),
			sensitivity: Hr(e.sensitivity, 0, 50, L.sensitivity),
			blur: Hr(e.blur, 0, 4, L.blur),
			minHole: Hr(e.minHole, 0, 1e6, L.minHole),
			corner: Hr(e.corner, 10, 175, L.corner),
			invert: !!e.invert,
			ink: n ? "#" + n.map((e) => e.toString(16).padStart(2, "0")).join("") : L.ink,
			clearBorder: !!e.clearBorder,
			paper: Ur(e.paper)
		};
	}
	schedule() {
		this.pending && clearTimeout(this.pending), this.pending = setTimeout(() => {
			this.pending = null, this.svgParsed && this.svgRef && this.svgDone === this.svgRef.url ? this.publishSvg(this.svgParsed, 0) : this.settings().maxSize === this.imageMaxSize ? this.recompute() : this.run(!0);
		}, 30);
	}
	resolve() {
		if (!this.source.startsWith("#")) return null;
		let e = this.source.slice(1);
		return this.getRootNode().getElementById?.(e) ?? document.getElementById(e);
	}
	fail(e) {
		this.publish({
			...this.stateValue,
			status: "error",
			error: e,
			settings: this.settings()
		});
	}
	publish(e) {
		this.stateValue = e, this.outDataProvider && y(this.outDataProvider, e), this.dispatchEvent(new CustomEvent("vectorize-state", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	revoke() {
		this.fileUrl && URL.revokeObjectURL(this.fileUrl), this.fileUrl = null;
	}
	run(e = !1) {
		if (this.svgRef) return e && this.svgDone === this.svgRef.url || this.readSvg(this.svgRef.url), !0;
		let t = this.resolve();
		if (!t || !nt(t)) return e || this.fail("source introuvable ou sans image"), !1;
		let n = t.getFrameCanvas();
		if (!n || !n.width || !n.height) return e || this.fail("image pas encore prête"), !1;
		this.lastRun = performance.now();
		let r = this.settings().maxSize;
		try {
			let e = Math.min(1, r / Math.max(n.width, n.height)), i = Math.max(1, Math.round(n.width * e)), a = Math.max(1, Math.round(n.height * e)), o = document.createElement("canvas");
			o.width = i, o.height = a;
			let s = o.getContext("2d", { willReadFrequently: !0 });
			if (!s) throw Error("canvas 2D indisponible");
			s.drawImage(n, 0, 0, i, a), this.image = s.getImageData(0, 0, i, a), this.svgParsed = null, this.imageMaxSize = r, this.sourceSize = {
				w: n.width,
				h: n.height
			};
			let c = dt(t, n);
			this.frame = c ? [
				c[0] / e,
				c[1] / e,
				c[2] / e,
				c[3] / e,
				c[4],
				c[5]
			] : null;
		} catch (e) {
			return this.fail(e instanceof Error && e.name === "SecurityError" ? "image non lisible (CORS)" : e instanceof Error ? e.message : "lecture de l'image impossible"), !0;
		}
		return this.recompute(), !0;
	}
	async readSvg(e) {
		let t = ++this.job, n = this.settings();
		this.svgDone = e, this.lastRun = performance.now(), this.publish({
			...this.stateValue,
			status: "working",
			error: null,
			settings: n
		});
		let r = performance.now(), i;
		try {
			let n = await (await fetch(e)).text();
			if (t !== this.job) return;
			i = Pr(n);
		} catch (e) {
			if (t !== this.job) return;
			this.fail(e instanceof Error ? e.message : "SVG illisible");
			return;
		}
		t === this.job && this.isConnected && (i.paths.length ? (this.svgParsed = i, this.publishSvg(i, performance.now() - r)) : (this.svgParsed = null, this.fail("aucune forme remplie dans ce SVG")));
	}
	publishSvg(e, t) {
		let n = this.settings(), r = Un(n.palette), i = (e) => "#" + e.map((e) => e.toString(16).padStart(2, "0")).join(""), a = e.paths.map((e) => {
			if (!r.length) return e;
			let [t, n, a] = [
				1,
				3,
				5
			].map((t) => parseInt(e.color.slice(t, t + 2), 16));
			return {
				...e,
				color: i(r[Mn(r, t, n, a)])
			};
		});
		n.dropBase && a.length > 1 && (a = a.slice(1));
		let o = e.width * e.height || 1, s = a.map((e) => ({
			color: e.color,
			d: e.d,
			area: e.area
		})), c = a.map((e) => `<path fill="${e.color}"${e.opacity < 1 ? ` fill-opacity="${e.opacity}"` : ""} fill-rule="evenodd" d="${e.d}"/>`).join(""), l = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${e.width} ${e.height}" width="${e.width}" height="${e.height}">${c}</svg>`;
		this.layerList = s, this.layerOpacity = a.map((e) => e.opacity), this.box = {
			w: e.width,
			h: e.height
		}, this.image = null, this.runs++, this.revoke(), this.publish({
			status: "ready",
			error: null,
			width: e.width,
			height: e.height,
			sourceWidth: e.width,
			sourceHeight: e.height,
			layers: s.length,
			paths: a.map((e) => ({
				color: e.color,
				area: e.area,
				share: Math.round(e.area / o * 1e4) / 1e4,
				d: e.d,
				opacity: e.opacity
			})),
			palette: [...new Set(a.map((e) => e.color))],
			svg: l,
			file: null,
			bytes: l.length,
			ms: Math.round(t),
			engine: "main",
			runs: this.runs,
			truncated: e.truncated,
			settings: n,
			frame: null,
			source: "svg",
			keepColors: this.keepColors,
			skipped: e.skipped
		});
	}
	async recompute() {
		let e = this.image;
		if (!e) return;
		let t = this.settings(), n = ++this.job, r = { ...this.sourceSize }, i = this.frame;
		this.publish({
			...this.stateValue,
			status: "working",
			error: null,
			settings: t
		}), this.runner ||= new qn(!this.mainThread);
		let a = this.runner, o = performance.now(), s;
		try {
			s = await a.run(e, t.mode === "lineart" ? {
				mode: "lineart",
				tolerance: t.tolerance,
				minArea: t.minArea,
				curves: t.curves,
				lineart: {
					threshold: t.threshold,
					adaptive: t.adaptive,
					sensitivity: t.sensitivity,
					blur: t.blur,
					minHole: t.minHole,
					corner: t.corner,
					invert: t.invert,
					ink: t.ink,
					clearBorder: t.clearBorder,
					paper: t.paper || void 0
				}
			} : {
				colors: t.colors,
				tolerance: t.tolerance,
				minArea: t.minArea,
				denoise: t.denoise,
				curves: t.curves,
				stack: !t.flat,
				palette: t.palette
			});
		} catch (e) {
			if (e instanceof Jn || n !== this.job) return;
			this.fail(e instanceof Error ? e.message : "échec de la vectorisation");
			return;
		}
		if (n !== this.job || !this.isConnected) return;
		t.dropBase && s.layers.length > 1 && (s = {
			...s,
			layers: s.layers.slice(1)
		});
		let c = Gn(s, {
			width: r.w,
			height: r.h
		});
		this.layerOpacity = [], this.layerList = s.layers, this.box = {
			w: s.width,
			h: s.height
		}, this.runs++, this.revoke();
		let l = null;
		typeof URL.createObjectURL == "function" && typeof Blob < "u" && (this.fileUrl = URL.createObjectURL(new Blob([c], { type: "image/svg+xml" })), l = {
			url: this.fileUrl,
			mime: "image/svg+xml",
			width: r.w,
			height: r.h
		});
		let u = s.width * s.height || 1;
		this.publish({
			status: "ready",
			error: null,
			width: s.width,
			height: s.height,
			sourceWidth: r.w,
			sourceHeight: r.h,
			layers: s.layers.length,
			paths: s.layers.map((e) => ({
				color: e.color,
				area: Math.round(e.area),
				share: Math.round(e.area / u * 1e4) / 1e4,
				d: e.d
			})),
			palette: s.palette,
			svg: c,
			file: l,
			bytes: c.length,
			ms: Math.round(performance.now() - o),
			engine: a.engine,
			runs: this.runs,
			truncated: s.truncated,
			settings: t,
			frame: i,
			source: "image",
			keepColors: this.keepColors,
			skipped: {}
		});
	}
	render() {
		return !this.layerList.length || this.hiddenPreview ? p : m`<svg viewBox="0 0 ${this.box.w} ${this.box.h}" role="img" aria-label="Image vectorisée">${this.layerList.map((e, t) => m`<path fill=${e.color} fill-opacity=${this.layerOpacity[t] ?? 1} fill-rule="evenodd" d=${e.d}></path>`)}</svg>`;
	}
};
F([s({ type: String })], R.prototype, "source", void 0), F([s({ type: String })], R.prototype, "control", void 0), F([s({ type: String })], R.prototype, "params", void 0), F([s({ type: Boolean })], R.prototype, "auto", void 0), F([s({ type: Number })], R.prototype, "interval", void 0), F([s({ type: Number })], R.prototype, "colors", void 0), F([s({ type: Number })], R.prototype, "tolerance", void 0), F([s({
	type: Number,
	attribute: "min-area"
})], R.prototype, "minArea", void 0), F([s({ type: Number })], R.prototype, "denoise", void 0), F([s({ type: Boolean })], R.prototype, "curves", void 0), F([s({ type: Boolean })], R.prototype, "flat", void 0), F([s({
	type: Boolean,
	attribute: "drop-base"
})], R.prototype, "dropBase", void 0), F([s({
	type: Number,
	attribute: "max-size"
})], R.prototype, "maxSize", void 0), F([s({ type: String })], R.prototype, "mode", void 0), F([s({ type: Number })], R.prototype, "threshold", void 0), F([s({ type: Number })], R.prototype, "adaptive", void 0), F([s({ type: Number })], R.prototype, "sensitivity", void 0), F([s({
	type: Number,
	attribute: "blur"
})], R.prototype, "blurRadius", void 0), F([s({
	type: Number,
	attribute: "min-hole"
})], R.prototype, "minHole", void 0), F([s({ type: Number })], R.prototype, "corner", void 0), F([s({ type: Boolean })], R.prototype, "invert", void 0), F([s({ type: String })], R.prototype, "ink", void 0), F([s({
	type: Boolean,
	attribute: "clear-border"
})], R.prototype, "clearBorder", void 0), F([s({ type: String })], R.prototype, "paper", void 0), F([s({ type: String })], R.prototype, "palette", void 0), F([s({
	type: Boolean,
	attribute: "hidden-preview"
})], R.prototype, "hiddenPreview", void 0), F([s({
	type: Boolean,
	attribute: "main-thread"
})], R.prototype, "mainThread", void 0), F([s({
	type: String,
	attribute: "out-data-provider"
})], R.prototype, "outDataProvider", void 0), F([s({
	type: String,
	attribute: "svg-from"
})], R.prototype, "svgFrom", void 0), F([s({
	type: Boolean,
	attribute: "keep-colors"
})], R.prototype, "keepColors", void 0), F([l()], R.prototype, "layerList", void 0), F([l()], R.prototype, "box", void 0), F([l()], R.prototype, "layerOpacity", void 0), R = F([o("sonic-vectorize")], R);
function zr(e) {
	let t = e && typeof e == "object" ? e : {}, n = {}, r = (e, r, i, a) => {
		let o = de(t[e] ?? t[r], i, a);
		o !== void 0 && (n[e] = o);
	};
	r("colors", "colors", 2, 32), r("tolerance", "tolerance", .1, 10), r("minArea", "min-area", 0, 1e6), r("denoise", "denoise", 0, 3), r("maxSize", "max-size", 16, Fr.lineart), r("threshold", "threshold", -1, 255), r("adaptive", "adaptive", 0, 400), r("sensitivity", "sensitivity", 0, 50), r("blur", "blur", 0, 4), r("minHole", "min-hole", 0, 1e6), r("corner", "corner", 10, 175), (t.mode === "lineart" || t.mode === "colors") && (n.mode = t.mode), typeof t.ink == "string" && (n.ink = t.ink), typeof t.paper == "string" && (n.paper = t.paper);
	let i = t.palette;
	if ((Array.isArray(i) || typeof i == "string" || i && typeof i == "object") && (n.palette = Vr(i)), t.dropBase !== void 0 || t["drop-base"] !== void 0) {
		let e = t.dropBase ?? t["drop-base"];
		n.dropBase = typeof e == "boolean" ? e : typeof e == "number" ? e !== 0 : e === "true" || e === "oui";
	}
	for (let e of [
		"curves",
		"flat",
		"invert",
		"clearBorder"
	]) {
		let r = t[e];
		typeof r == "boolean" ? n[e] = r : typeof r == "number" && (n[e] = r !== 0);
	}
	return n;
}
function Br(e, t) {
	let n = Object.keys(e), r = (e, t) => Array.isArray(e) && Array.isArray(t) ? e.join() === t.join() : e === t;
	return n.length === Object.keys(t).length && n.every((n) => r(e[n], t[n]));
}
function Vr(e) {
	return e && typeof e == "object" && !Array.isArray(e) && Array.isArray(e.colors) ? Vr(e.colors) : Array.isArray(e) ? e.filter((e) => typeof e == "string").map((e) => e.trim()) : typeof e == "string" ? e.split(/[\s,;]+/).map((e) => e.trim()).filter(Boolean) : [];
}
var Hr = (e, t, n, r) => {
	let i = Number(e);
	return Number.isFinite(i) ? Math.min(n, Math.max(t, i)) : r;
};
function Ur(e) {
	let t = typeof e == "string" && e.trim() ? Un([e])[0] : void 0;
	return t ? "#" + t.map((e) => e.toString(16).padStart(2, "0")).join("") : "";
}
// src/addons/grbl/order.ts
var Wr = 8e3, Gr = 12e3, Kr = (e, t) => (e[0] - t[0]) ** 2 + (e[1] - t[1]) ** 2, qr = (e, t) => Math.sqrt(Kr(e, t));
function Jr(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let a of e) a[0] < t && (t = a[0]), a[0] > r && (r = a[0]), a[1] < n && (n = a[1]), a[1] > i && (i = a[1]);
	return {
		x0: t,
		y0: n,
		x1: r,
		y1: i
	};
}
var Yr = (e, t) => e.x0 >= t.x0 && e.x1 <= t.x1 && e.y0 >= t.y0 && e.y1 <= t.y1;
function Xr(e, t) {
	let n = e[0] < t.x0 ? t.x0 - e[0] : e[0] > t.x1 ? e[0] - t.x1 : 0, r = e[1] < t.y0 ? t.y0 - e[1] : e[1] > t.y1 ? e[1] - t.y1 : 0;
	return n * n + r * r;
}
function Zr(e, t) {
	let n = [];
	return e.forEach((e, t) => {
		e.closed && e.pts.length >= 3 && n.push(t);
	}), e.map((r, i) => {
		let a = 0;
		for (let o of n) o !== i && Yr(t[i], t[o]) && yt(r.pts[0], e[o].pts) && a++;
		return a;
	});
}
function Qr(e, t) {
	return t <= 0 ? e : [...e.slice(t), ...e.slice(0, t)];
}
function $r(e, t, n) {
	let r = e.map((e, t) => t), i = [];
	for (; r.length;) {
		let a = -1, o = Infinity, s = 0, c = !1, l = r.map((e, r) => ({
			n: r,
			lb: Xr(n, t[e])
		})).sort((e, t) => e.lb - t.lb);
		for (let { n: t, lb: i } of l) {
			if (i >= o) break;
			let l = e[r[t]];
			if (l.closed) for (let e = 0; e < l.pts.length; e++) {
				let r = Kr(n, l.pts[e]);
				r < o && (o = r, a = t, s = e, c = !1);
			}
			else {
				let e = Kr(n, l.pts[0]), r = Kr(n, l.pts[l.pts.length - 1]);
				e < o && (o = e, a = t, s = 0, c = !1), r < o && (o = r, a = t, s = 0, c = !0);
			}
		}
		let [u] = r.splice(a, 1), d = e[u], f = d.closed ? s === 0 ? d : {
			pts: Qr(d.pts, s),
			closed: !0
		} : c ? {
			pts: [...d.pts].reverse(),
			closed: !1
		} : d;
		i.push(f), n = f.closed ? f.pts[0] : f.pts[f.pts.length - 1];
	}
	return {
		out: i,
		at: n
	};
}
function ei(e, t, n) {
	let r = e.length;
	if (r < 3) return e;
	let i = e.slice(), a = (e) => e.pts[0], o = (e) => e.closed ? e.pts[0] : e.pts[e.pts.length - 1], s = typeof performance < "u" ? performance.now() : Date.now(), c = () => typeof performance < "u" ? performance.now() : Date.now(), l = !0;
	for (; l;) {
		l = !1;
		for (let e = 0; e < r - 1; e++) {
			if (c() - s > n) return i;
			let u = e === 0 ? t : o(i[e - 1]);
			for (let t = e + 1; t < r; t++) {
				let n = t + 1 < r ? a(i[t + 1]) : null, s = qr(u, a(i[e])) + (n ? qr(o(i[t]), n) : 0);
				if (qr(u, o(i[t])) + (n ? qr(a(i[e]), n) : 0) < s - 1e-9) {
					let n = i.slice(e, t + 1).reverse().map((e) => e.closed ? e : {
						pts: [...e.pts].reverse(),
						closed: !1
					});
					i.splice(e, t - e + 1, ...n), l = !0;
				}
			}
		}
	}
	return i;
}
function ti(e, t = [0, 0], n = 120, r = !0) {
	if (e.length < 2 || e.length > Gr) return e;
	let i = e.map((e) => Jr(e.pts)), a = r && e.length <= Wr ? Zr(e, i) : e.map(() => 0), o = [...new Set(a)].sort((e, t) => t - e), s = [], c = t, l = n / Math.max(1, o.length);
	for (let t of o) {
		let n = e.map((e, t) => t).filter((e) => a[e] === t), r = ei($r(n.map((t) => e[t]), n.map((e) => i[e]), c).out, c, l);
		s.push(...r);
		let o = r[r.length - 1];
		c = o.closed ? o.pts[0] : o.pts[o.pts.length - 1];
	}
	return s;
}
function ni(e) {
	let t = e.filter((e) => e.length >= 3);
	if (t.length <= 1 || t.length > Wr) return t.length ? [t] : [];
	let n = t.map(Jr), r = (e) => (e.x1 - e.x0) * (e.y1 - e.y0), i = t.map((e, r) => {
		let i = [];
		return t.forEach((t, a) => {
			a !== r && Yr(n[r], n[a]) && yt(e[0], t) && i.push(a);
		}), i;
	}), a = i.map((e) => e.length), o = /* @__PURE__ */ new Map();
	return t.forEach((e, t) => {
		a[t] % 2 == 0 && o.set(t, [e]);
	}), t.forEach((e, t) => {
		if (a[t] % 2 == 0) return;
		let s = i[t].filter((e) => a[e] === a[t] - 1).sort((e, t) => r(n[e]) - r(n[t]))[0];
		s !== void 0 && o.get(s)?.push(e);
	}), [...o.values()];
}
function ri(e, t = [0, 0]) {
	let n = e.filter((e) => e.length);
	if (n.length < 2 || n.length > Gr) return n.flat();
	let r = (e) => e[0].pts[0], i = (e) => {
		let t = e[e.length - 1];
		return t.closed ? t.pts[0] : t.pts[t.pts.length - 1];
	}, a = n.map((e, t) => t), o = [], s = t;
	for (; a.length;) {
		let e = 0, t = Infinity, c = !1;
		for (let o = 0; o < a.length; o++) {
			let l = n[a[o]], u = Kr(s, r(l)), d = Kr(s, i(l));
			u < t && (t = u, e = o, c = !1), d < t && (t = d, e = o, c = !0);
		}
		let [l] = a.splice(e, 1), u = c ? n[l].slice().reverse().map((e) => e.closed ? e : {
			pts: [...e.pts].reverse(),
			closed: !1
		}) : n[l];
		o.push(...u), s = i(u);
	}
	return o;
}
// src/addons/grbl/photo.ts
var ii = [
	"hatch",
	"waves",
	"spiral",
	"isolines",
	"stipple"
], ai = (e, t, n) => e < t ? t : e > n ? n : e;
function oi(e) {
	let t = e >>> 0 || 1;
	return () => {
		t = t + 1831565813 >>> 0;
		let e = t;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
function si(e, t, n, r, i) {
	return (a, o) => {
		let s = Math.floor(a / r * t), c = Math.floor((i - o) / i * n);
		return s < 0 || c < 0 || s >= t || c >= n ? 0 : 1 - e[c * t + s] / 255;
	};
}
function ci(e, t, n, r, i, a) {
	let o = [], s = [
		[45, .18],
		[-45, .4],
		[0, .62],
		[90, .82]
	], c = Math.hypot(t, n);
	for (let [l, u] of s) {
		let s = l * Math.PI / 180, d = Math.cos(s), f = Math.sin(s), p = -f, m = d, h = !1;
		for (let s = -c / 2; s <= c / 2; s += r) {
			let r = t / 2 + p * s, l = n / 2 + m * s, g = [], _ = null;
			for (let i = -c / 2; i <= c / 2; i += a) {
				let a = r + d * i, o = l + f * i;
				a >= 0 && o >= 0 && a <= t && o <= n && e(a, o) >= u ? _ ? _.length === 1 ? _.push([a, o]) : _[1] = [a, o] : g.push(_ = [[a, o]]) : _ = null;
			}
			let v = g.filter((e) => e.length === 2);
			h && v.reverse().forEach((e) => e.reverse());
			for (let e of v) o.push({
				pts: e,
				s: i
			});
			v.length && (h = !h);
		}
	}
	return o;
}
function li(e, t, n, r, i, a) {
	let o = [], s = r * .46, c = Math.max(r * .8, a * 4), l = !1;
	for (let u = r / 2; u < n; u += r) {
		let r = [], d = !1;
		for (let i = 0; i <= t; i += a) {
			let t = e(i, u);
			t > .04 && (d = !0), r.push([i, ai(u + s * t * Math.sin(2 * Math.PI * i / c), 0, n)]);
		}
		d && (o.push({
			pts: l ? r.reverse() : r,
			s: i
		}), l = !l);
	}
	return o;
}
var ui = 9e5;
function di(e, t, n, r, i, a, o) {
	let s = t / 2, c = n / 2, l = Math.hypot(t, n) / 2;
	a = Math.max(a, Math.PI * l * l / (r * ui));
	let u = [], d = [], f = [], p = () => {
		d.length >= 2 && u.push({
			pts: d,
			s: f
		}), d = [], f = [];
	}, m = 0, h = 0;
	for (;;) {
		let u = r * m / (2 * Math.PI);
		if (u > l || h > ui) break;
		let g = s + u * Math.cos(m), _ = c + u * Math.sin(m), v = g >= 0 && _ >= 0 && g <= t && _ <= n ? e(g, _) : 0;
		v < .03 ? p() : (d.push([g, _]), f.push(Math.round(o + (i - o) * v)), h++), m += a / Math.max(u, a);
	}
	return p(), u;
}
function fi(e, t, n, r, i, a, o) {
	let s = ct(e, t, n, 1), c = [], l = (e, a) => [e / (t - 1) * r, i - a / (n - 1) * i], u = ai(Math.round(a), 2, 16);
	for (let e = 1; e <= u; e++) {
		let r = 255 * (1 - e / (u + 1)), i = [], a = (e, t, n, i, a, o) => {
			let s = o === n ? .5 : (r - n) / (o - n);
			return [e + (i - e) * s, t + (a - t) * s];
		};
		for (let e = 0; e < n - 1; e++) for (let n = 0; n < t - 1; n++) {
			let o = s[e * t + n], c = s[e * t + n + 1], l = s[(e + 1) * t + n + 1], u = s[(e + 1) * t + n], d = (o < r ? 8 : 0) | (c < r ? 4 : 0) | (l < r ? 2 : 0) | u < r;
			if (d === 0 || d === 15) continue;
			let f = () => a(n, e, o, n + 1, e, c), p = () => a(n + 1, e, c, n + 1, e + 1, l), m = () => a(n, e + 1, u, n + 1, e + 1, l), h = () => a(n, e, o, n, e + 1, u), g = (e, t) => i.push([e, t]);
			switch (d) {
				case 1:
				case 14:
					g(h(), m());
					break;
				case 2:
				case 13:
					g(m(), p());
					break;
				case 3:
				case 12:
					g(h(), p());
					break;
				case 4:
				case 11:
					g(f(), p());
					break;
				case 6:
				case 9:
					g(f(), m());
					break;
				case 7:
				case 8:
					g(h(), f());
					break;
				case 5:
					g(h(), f()), g(m(), p());
					break;
				case 10: g(f(), p()), g(h(), m());
			}
		}
		let d = (e) => `${Math.round(e[0] * 1e3)},${Math.round(e[1] * 1e3)}`, f = /* @__PURE__ */ new Map();
		i.forEach((e, t) => {
			for (let n of e) {
				let e = d(n), r = f.get(e);
				r ? r.push(t) : f.set(e, [t]);
			}
		});
		let p = new Uint8Array(i.length), m = (e) => (f.get(d(e)) ?? []).find((e) => !p[e]) ?? -1;
		for (let e = 0; e < i.length; e++) {
			if (p[e]) continue;
			p[e] = 1;
			let t = [i[e][0], i[e][1]];
			for (let e = 0; e < 2; e++) {
				for (;;) {
					let e = t[t.length - 1], n = m(e);
					if (n < 0) break;
					p[n] = 1, t.push(d(i[n][0]) === d(e) ? i[n][1] : i[n][0]);
				}
				t.reverse();
			}
			t.length >= 3 && c.push({
				pts: t.map(([e, t]) => l(e, t)),
				s: o
			});
		}
	}
	return c;
}
function pi(e, t, n, r, i, a) {
	let o = oi(a), s = [], c = Math.max(.05, r * .15), l = !1;
	for (let a = r / 2; a < n; a += r) {
		let n = [];
		for (let s = r / 2; s < t; s += r) {
			let t = s + (o() - .5) * r * .8, l = a + (o() - .5) * r * .8;
			o() < e(t, l) ** 1.2 && n.push({
				pts: [[t, l], [t + c, l]],
				s: i
			});
		}
		l && n.reverse(), s.push(...n), l = !l;
	}
	return s;
}
function mi(e, t, n, r) {
	let i = si(e, t, n, r.widthMm, r.heightMm), a = ai(r.spacing, .1, 10), o = ai(r.step, .05, 2);
	switch (r.style) {
		case "hatch": return ci(i, r.widthMm, r.heightMm, a, r.s, o);
		case "waves": return li(i, r.widthMm, r.heightMm, a, r.s, o);
		case "spiral": return di(i, r.widthMm, r.heightMm, a, r.s, o, r.minS);
		case "isolines": return fi(e, t, n, r.widthMm, r.heightMm, r.levels, r.s);
		case "stipple": return pi(i, r.widthMm, r.heightMm, a, r.s, r.seed);
		default: return [];
	}
}
function hi(e, t) {
	let n = [
		"G90",
		"G21",
		"M5",
		"M4S0"
	], r = `F${I(t.speed)}`, i = (e) => I(e + t.xMm), a = (e) => I(e + t.yMm);
	for (let o of e) {
		if (o.pts.length < 2) continue;
		n.push(`G0X${i(o.pts[0][0])}Y${a(o.pts[0][1])}`);
		let e = -1;
		for (let t = 1; t < o.pts.length; t++) {
			let s = Array.isArray(o.s) ? o.s[t] : o.s, c = o.pts[t];
			n.push(`G1X${i(c[0])}Y${a(c[1])}${s === e ? "" : `S${I(s)}`}${t === 1 ? r : ""}`), e = s;
		}
		if (n.length > t.maxLines) return null;
	}
	return n.length <= 4 ? [] : (n.push("M5"), t.returnHome && n.push("G0X0Y0"), n);
}
// src/addons/grbl/toolpath.ts
var gi = {
	tool: "laser",
	mode: "auto",
	power: 20,
	speed: 1500,
	passes: 1,
	interval: .1,
	kerf: 0,
	ops: [],
	widthMm: 0,
	heightMm: 0,
	xMm: 0,
	yMm: 0,
	frame: "content",
	maxS: 1e3,
	travelSpeed: 3e3,
	skipWhite: !0,
	returnHome: !0,
	penS: 1e3,
	penDwellS: .15
}, _i = 12e5, vi = 4e3;
function yi(e, t = 32) {
	let n = /* @__PURE__ */ new Map(), r = (e) => n.get(e) ?? (n.set(e, {
		color: e,
		fill: 0,
		stroke: 0
	}), n.get(e));
	for (let t of e.shapes) t.fill && r(t.fill).fill++, t.stroke && r(t.stroke).stroke++;
	return [...n.values()].sort((e, t) => t.fill + t.stroke - (e.fill + e.stroke)).slice(0, t);
}
var bi = (e, t, n) => Math.min(n, Math.max(t, e));
function xi(e) {
	if (typeof e != "string") return null;
	let t = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(e.trim());
	if (!t) return null;
	let n = t[1].toLowerCase();
	return "#" + (n.length === 3 ? n.split("").map((e) => e + e).join("") : n);
}
function Si(e, t) {
	let n = (n, r, i) => {
		let a = e[n];
		return a != null && a !== "" && Number.isFinite(Number(a)) ? bi(Number(a), r, i) : t[n];
	}, r = {
		mode: [
			"auto",
			"line",
			"fill",
			"both",
			"skip"
		].includes(e.mode) ? e.mode : t.mode,
		power: n("power", 0, 100),
		speed: n("speed", 10, 2e4),
		passes: Math.round(n("passes", 1, 50)),
		interval: n("interval", .03, 10),
		kerf: n("kerf", -5, 5)
	}, i = (n, i, a, o = !1) => {
		let s = e[n] ?? t[n];
		if (s == null || s === "" || !Number.isFinite(Number(s))) return;
		let c = bi(Number(s), i, a);
		r[n] = o ? Math.round(c) : c;
	}, a = (n) => {
		let i = e[n] ?? t[n];
		i != null && i !== "" && (r[n] = i === !0 || i === "true" || i === "oui" || i === 1 || i === "1");
	};
	i("angle", -180, 180), i("overscan", 0, 20), i("tabs", 0, 24, !0), i("tabMm", .1, 20), i("leadMm", 0, 20), i("powerEnd", 0, 100), a("cross"), a("oneWay"), a("insideFirst"), a("air");
	let o = xi(e.color);
	o && (r.color = o);
	let s = typeof e.render == "string" ? e.render : t.render;
	return s && Ci.includes(s) && (r.render = s, r.spacing = n("spacing", .1, 10) || t.spacing || .6, r.levels = Math.round(n("levels", 2, 16) || t.levels || 6)), r;
}
var Ci = [
	"gray",
	...rt,
	...ii
];
function wi(e) {
	let t = [], n = Pr(e, {
		raw: (e) => t.push(e),
		precision: 8e3,
		rawOnly: !0
	}), r = n.physical?.widthMm, i = n.physical?.heightMm, a = r && n.width > 0 ? r / n.width : i && n.height > 0 ? i / n.height : 25.4 / 96;
	return {
		shapes: t,
		width: n.width,
		height: n.height,
		unitMm: a,
		skipped: n.skipped
	};
}
function Ti(e, t, n = 0, r = !1) {
	let i = (n % 180 + 180) % 180;
	if (i > 1e-9) {
		let n = i * Math.PI / 180, a = Math.cos(n), o = Math.sin(n), s = (e, t) => [e[0] * a + t * e[1] * o, -t * e[0] * o + e[1] * a];
		return Ti(e.map((e) => e.map((e) => s(e, 1))), t, 0, r).map(([e, t]) => [s(e, -1), s(t, -1)]);
	}
	let a = Infinity, o = -Infinity;
	for (let t of e) for (let e of t) e[1] < a && (a = e[1]), e[1] > o && (o = e[1]);
	let s = [];
	if (!Number.isFinite(a) || t <= 0) return s;
	let c = !1;
	for (let n = a + t / 2; n < o; n += t) {
		let t = [];
		for (let r of e) for (let e = 0; e < r.length; e++) {
			let i = r[e], a = r[(e + 1) % r.length];
			(i[1] <= n && a[1] > n || a[1] <= n && i[1] > n) && t.push(i[0] + (n - i[1]) / (a[1] - i[1]) * (a[0] - i[0]));
		}
		t.sort((e, t) => e - t);
		let i = [];
		for (let e = 0; e + 1 < t.length; e += 2) t[e + 1] - t[e] > .01 && i.push([[t[e], n], [t[e + 1], n]]);
		if (i.length) {
			if (c) for (let e = i.length - 1; e >= 0; e--) s.push([i[e][1], i[e][0]]);
			else s.push(...i);
			r || (c = !c);
		}
	}
	return s;
}
function Ei(e, t = [0, 0], n = !0) {
	return ti(e, t, 120, n);
}
function Di(e, t, n) {
	let r = [...e, e[0]], i = [], a = 0;
	for (let e = 1; e < r.length; e++) {
		let t = Math.hypot(r[e][0] - r[e - 1][0], r[e][1] - r[e - 1][1]);
		i.push(t), a += t;
	}
	if (t < 1 || n <= 0 || a < t * n * 3) return [{
		pts: r,
		on: !0
	}];
	let o = [];
	for (let e = 0; e < t; e++) {
		let r = (e + .5) * a / t;
		o.push({
			at: r - n / 2,
			on: !1
		}, {
			at: r + n / 2,
			on: !0
		});
	}
	let s = (e) => {
		let t = 0;
		for (let n = 0; n < i.length; n++) {
			if (t + i[n] >= e) {
				let a = i[n] ? (e - t) / i[n] : 0;
				return [r[n][0] + (r[n + 1][0] - r[n][0]) * a, r[n][1] + (r[n + 1][1] - r[n][1]) * a];
			}
			t += i[n];
		}
		return r[r.length - 1];
	}, c = [], l = {
		pts: [r[0]],
		on: !0
	}, u = 0, d = 0;
	for (let e = 1; e < r.length; e++) {
		let t = u + i[e - 1];
		for (; d < o.length && o[d].at <= t;) {
			let e = s(o[d].at);
			l.pts.push(e), c.push(l), l = {
				pts: [e],
				on: o[d].on
			}, d++;
		}
		l.pts.push(r[e]), u = t;
	}
	return c.push(l), c.filter((e) => e.pts.length >= 2);
}
function Oi(e, t) {
	return t.ops.find((t) => t.color === e) ?? {
		mode: t.mode,
		power: t.power,
		speed: t.speed,
		passes: t.passes,
		interval: t.interval,
		kerf: t.kerf
	};
}
function ki(e, t) {
	let n = [], r = [], i = (e) => t.skipWhite && e === "#ffffff";
	for (let n of e.shapes) {
		if (n.stroke && !i(n.stroke)) {
			let e = Oi(n.stroke, t);
			e.mode !== "skip" && r.push({
				op: e,
				kind: "line",
				lines: n.lines,
				key: `line${n.stroke}`
			});
		}
		if (n.fill && !i(n.fill)) {
			let e = Oi(n.fill, t);
			e.mode === "line" ? r.push({
				op: e,
				kind: "line",
				lines: n.lines.map((e) => ({
					ring: e.ring,
					closed: !0
				})),
				key: `line${n.fill}`
			}) : e.mode !== "skip" && (r.push({
				op: e,
				kind: "fill",
				lines: n.lines,
				key: `fill${n.fill}`,
				color: n.fill
			}), e.mode === "both" && r.push({
				op: e,
				kind: "line",
				lines: n.lines.map((e) => ({
					ring: e.ring,
					closed: !0
				})),
				key: `line${n.fill}`
			}));
		}
	}
	if (!r.length) return {
		passes: [],
		rasters: [],
		issues: n,
		sizeMm: null
	};
	let a = 0, o = 0, s = e.width, c = e.height;
	if (t.frame === "content" || !(s > 0 && c > 0)) {
		let e = Infinity, t = Infinity, n = -Infinity, i = -Infinity;
		for (let a of r) for (let r of a.lines) for (let a of r.ring) a[0] < e && (e = a[0]), a[0] > n && (n = a[0]), a[1] < t && (t = a[1]), a[1] > i && (i = a[1]);
		a = e, o = t, s = Math.max(n - e, 1e-9), c = Math.max(i - t, 1e-9);
	}
	let l = e.unitMm;
	t.widthMm > 0 && t.heightMm > 0 ? l = Math.min(t.widthMm / s, t.heightMm / c) : t.widthMm > 0 ? l = t.widthMm / s : t.heightMm > 0 && (l = t.heightMm / c);
	let u = (e) => [(e[0] - a) * l + t.xMm, (c - (e[1] - o)) * l + t.yMm], d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = !1, m = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
	for (let e of r) {
		if (e.kind === "fill" && e.op.render && t.tool !== "pen") {
			let t = e.op.color ?? `_${e.op.render}`, n = h.get(t);
			n || h.set(t, n = {
				op: e.op,
				shapes: []
			});
			let r = e.lines.map((e) => e.ring.map(u)).filter((e) => e.length >= 3);
			r.length && n.shapes.push({
				rings: r,
				gray: Ai(e.color ?? "#000000")
			});
			continue;
		}
		let n = d.get(e.key);
		n || d.set(e.key, n = {
			op: e.op,
			kind: e.kind,
			paths: []
		});
		let r = f.get(n);
		r || f.set(n, r = []);
		let i = e.lines.map((e) => ({
			ring: e.ring.map(u),
			closed: e.closed
		})).filter((e) => e.ring.length >= 2);
		if (e.kind === "fill") for (let t of ni(i.map((e) => e.ring).filter((e) => e.length >= 3))) {
			let n = e.op.angle ?? 0, i = Ti(t, e.op.interval, n, e.op.oneWay).map(([e, t]) => ({
				pts: [e, t],
				closed: !1
			}));
			if (i.length && r.push(i), e.op.cross) {
				let i = Ti(t, e.op.interval, n + 90, e.op.oneWay).map(([e, t]) => ({
					pts: [e, t],
					closed: !1
				}));
				i.length && r.push(i);
			}
		}
		else if (e.op.kerf !== 0) {
			let e = m.get(n);
			e || m.set(n, e = []);
			for (let t of i) t.closed && t.ring.length >= 3 ? e.push(t.ring) : n.paths.push({
				pts: t.ring,
				closed: !1
			});
		} else for (let e of i) n.paths.push({
			pts: e.ring,
			closed: e.closed && e.ring.length >= 3
		});
	}
	for (let [e, t] of m) if (t.reduce((e, t) => e + t.length, 0) > vi) {
		p = !0;
		for (let n of t) e.paths.push({
			pts: n,
			closed: !0
		});
	} else for (let n of zt(xt(t), e.op.kerf)) for (let t of n) t.length >= 3 && e.paths.push({
		pts: t,
		closed: !0
	});
	p && n.push("compensation du trait (kerf) ignorée : forme trop détaillée");
	let g = (e) => ((e.op.color ? t.ops.findIndex((t) => t.color === e.op.color) : -1) + 1) * 2 + (e.kind === "fill" ? 0 : 1), _ = [...d.values()], v = [0, 0];
	return {
		passes: _.sort((e, t) => g(e) - g(t)).map((e) => {
			e.paths = e.kind === "fill" ? ri(f.get(e) ?? [], v) : Ei(e.paths, v, e.op.insideFirst !== !1);
			let t = e.paths[e.paths.length - 1];
			return t && (v = t.closed ? t.pts[0] : t.pts[t.pts.length - 1]), e;
		}).filter((e) => e.paths.length),
		rasters: [...h.values()].filter((e) => e.shapes.length),
		issues: n,
		sizeMm: {
			w: Math.round(s * l * 100) / 100,
			h: Math.round(c * l * 100) / 100
		}
	};
}
function Ai(e) {
	let t = parseInt(e.slice(1, 7), 16);
	if (!Number.isFinite(t)) return 0;
	let n = t >> 16 & 255, r = t >> 8 & 255, i = t & 255;
	return Math.max(n, r, i) - Math.min(n, r, i) > 24 ? 0 : .299 * n + .587 * r + .114 * i;
}
var ji = 4e6;
function Mi(e, t) {
	let n = Infinity, r = Infinity, i = -Infinity, a = -Infinity;
	for (let t of e) for (let e of t.rings) for (let t of e) t[0] < n && (n = t[0]), t[0] > i && (i = t[0]), t[1] < r && (r = t[1]), t[1] > a && (a = t[1]);
	if (!(i > n && a > r)) return null;
	let o = i - n, s = a - r, c = Math.max(t, Math.sqrt(o * s / ji)), l = Math.max(1, Math.ceil(o / c)), u = Math.max(1, Math.ceil(s / c)), d = new Float32Array(l * u).fill(255), f = [];
	for (let t of e) for (let e = 0; e < u; e++) {
		let r = a - (e + .5) * c;
		f.length = 0;
		for (let e of t.rings) for (let t = 0, n = e.length - 1; t < e.length; n = t++) {
			let i = e[n], a = e[t];
			i[1] > r != a[1] > r && f.push(i[0] + (r - i[1]) * (a[0] - i[0]) / (a[1] - i[1]));
		}
		if (!(f.length < 2)) {
			f.sort((e, t) => e - t);
			for (let r = 0; r + 1 < f.length; r += 2) {
				let i = Math.max(0, Math.round((f[r] - n) / c)), a = Math.min(l, Math.round((f[r + 1] - n) / c));
				for (let n = i; n < a; n++) d[e * l + n] = t.gray;
			}
		}
	}
	return {
		gray: d,
		cols: l,
		rows: u,
		x: n,
		y: r,
		px: c
	};
}
function Ni(e, t, n) {
	let r = e.op, i = r.render ?? "", a = ii.includes(i), o = r.spacing ?? .6, s = Mi(e.shapes, a ? Math.max(r.interval, o / 3) : r.interval);
	if (!s) return [];
	let c = Math.round(r.power / 100 * t.maxS), l = a ? hi(mi(s.gray, s.cols, s.rows, {
		style: i,
		widthMm: s.cols * s.px,
		heightMm: s.rows * s.px,
		spacing: o,
		step: Math.max(s.px, .05),
		s: c,
		minS: 0,
		levels: r.levels ?? 6,
		seed: 7
	}), {
		xMm: s.x,
		yMm: s.y,
		speed: r.speed,
		returnHome: !1,
		maxLines: n
	}) : Li(s.gray, s.cols, s.rows, {
		widthMm: s.cols * s.px,
		xMm: s.x,
		yMm: s.y,
		dither: i,
		threshold: 128,
		power: r.power,
		minPower: 0,
		speed: r.speed,
		maxS: t.maxS,
		returnHome: !1
	});
	if (!l) return null;
	let u = r.air ? ["M8"] : [];
	for (let e = 0; e < Math.max(1, r.passes); e++) u = u.concat(l);
	return r.air && u.push("M9"), u.length > n ? null : u;
}
var Pi = (e) => `X${I(e[0])}Y${I(e[1])}`;
function Fi(e, t) {
	let n = t.tool === "pen", r = [
		"G90",
		"G21",
		"M5"
	];
	n || r.push("M4S0");
	let i = `G4P${I(bi(t.penDwellS, 0, 5))}`, a = !1;
	for (let o of e) {
		let e = o.op;
		e.color && r.push(`;op ${e.color}`), !n && !!e.air !== a && (a = !!e.air, r.push(a ? "M8" : "M9"));
		let s = (n) => {
			let r = e.powerEnd ?? e.power, i = e.passes > 1 ? e.power + (r - e.power) * n / (e.passes - 1) : e.power;
			return `S${I(Math.round(bi(i, 0, 100) / 100 * t.maxS))}`;
		}, c = `F${I(e.speed)}`, l = o.kind === "fill" && !n ? bi(e.overscan ?? 0, 0, 20) : 0, u = o.kind === "line" && !n ? e.tabs ?? 0 : 0, d = o.kind === "line" && !n ? bi(e.leadMm ?? 0, 0, 20) : 0, f = (a, o) => {
			let f = n ? "" : s(o);
			if (l > 0 && a.pts.length === 2) {
				let [e, t] = a.pts, n = Math.hypot(t[0] - e[0], t[1] - e[1]) || 1, i = (t[0] - e[0]) / n, o = (t[1] - e[1]) / n;
				r.push(`G0${Pi([e[0] - i * l, e[1] - o * l])}`, `G1${Pi(e)}S0${c}`, `G1${Pi(t)}${f}`, `G1${Pi([t[0] + i * l, t[1] + o * l])}S0`);
				return;
			}
			if (a.closed && u > 0) {
				let t = Di(a.pts, u, e.tabMm ?? 1);
				r.push(`G0${Pi(t[0].pts[0])}`);
				let n = !0;
				for (let e of t) {
					let t = e.on ? f : "S0";
					for (let i = 1; i < e.pts.length; i++) r.push(`G1${Pi(e.pts[i])}${i === 1 ? t : ""}${n ? c : ""}`), n = !1;
				}
				return;
			}
			let p = a.pts[0];
			if (a.closed && d > 0 && a.pts.length >= 2) {
				let e = a.pts[1][0] - p[0], t = a.pts[1][1] - p[1], n = Math.hypot(e, t) || 1;
				p = [p[0] - e / n * d, p[1] - t / n * d], r.push(`G0${Pi(p)}`, `G1${Pi(a.pts[0])}${f}${c}`);
				for (let e of [...a.pts.slice(1), a.pts[0]]) r.push(`G1${Pi(e)}`);
				return;
			}
			r.push(`G0${Pi(p)}`), n && r.push(`M3S${I(t.penS)}`, i);
			let m = a.closed ? [...a.pts.slice(1), a.pts[0]] : a.pts.slice(1);
			for (let e = 0; e < m.length; e++) r.push(e === 0 ? `G1${Pi(m[e])}${f}${c}` : `G1${Pi(m[e])}`);
			n && r.push("M5", i);
		};
		if (o.kind === "line") {
			for (let t of o.paths) if (!(t.pts.length < 2)) {
				for (let n = 0; n < e.passes; n++) f(t.closed || n % 2 == 0 ? t : {
					pts: [...t.pts].reverse(),
					closed: !1
				}, n);
				if (r.length > 12e5) return null;
			}
		} else for (let t = 0; t < e.passes; t++) for (let e of o.paths) if (!(e.pts.length < 2) && (f(e, t), r.length > 12e5)) return null;
	}
	return a && r.push("M9"), r.push("M5"), t.returnHome && r.push("G0X0Y0"), r;
}
function Ii(e, t) {
	let n;
	try {
		n = wi(e);
	} catch (e) {
		return {
			lines: [],
			issues: [],
			error: e instanceof Error ? e.message : "SVG illisible",
			sizeMm: null,
			skipped: {},
			colors: []
		};
	}
	let r = yi(n), i = ki(n, t);
	if (!i.passes.length && !i.rasters.length) {
		let e = r.some((e) => e.color !== "#ffffff") ? "aucune couleur du dessin n'est attribuée à une opération" : "aucune forme à tracer dans ce dessin";
		return {
			lines: [],
			issues: i.issues,
			error: e,
			sizeMm: null,
			skipped: n.skipped,
			colors: r
		};
	}
	let a = [];
	for (let e of i.rasters) {
		let n = a ? Ni(e, t, _i - a.length) : null;
		a = n && a ? a.concat(n) : null;
	}
	if (a && i.passes.length) {
		let e = Fi(i.passes, t);
		a = e ? a.concat(e) : null;
	} else a && a.length && (a.push("M5"), t.returnHome && a.push("G0X0Y0"));
	return a && a.length > 12e5 && (a = null), a ? {
		lines: a,
		issues: i.issues,
		error: null,
		sizeMm: i.sizeMm,
		skipped: n.skipped,
		colors: r
	} : {
		lines: [],
		issues: i.issues,
		error: `programme trop long (${_i} lignes au plus) : augmenter interval ou simplifier le dessin`,
		sizeMm: i.sizeMm,
		skipped: n.skipped,
		colors: r
	};
}
function Li(e, t, n, r) {
	let i = r.widthMm / t, a = Math.round(bi(r.power, 0, 100) / 100 * r.maxS), o = Math.round(bi(r.minPower, 0, r.power) / 100 * r.maxS), s = new Uint16Array(t * n);
	if (r.dither === "gray") for (let t = 0; t < s.length; t++) {
		let n = e[t];
		s[t] = n >= 250 ? 0 : Math.round(o + (a - o) * Math.round((1 - n / 255) * 31) / 31);
	}
	else {
		let i = lt(e, t, n, r.dither, r.threshold).bits;
		for (let e = 0; e < s.length; e++) s[e] = i[e] ? a : 0;
	}
	let c = [
		"G90",
		"G21",
		"M5",
		"M4S0"
	], l = `F${I(r.speed)}`, u = (e) => I(r.xMm + e * i), d = !1;
	for (let e = 0; e < n; e++) {
		let a = e * t, o = -1, f = -1;
		for (let e = 0; e < t; e++) s[a + e] && (o < 0 && (o = e), f = e);
		if (o < 0) continue;
		let p = I(r.yMm + (n - 1 - e + .5) * i), m = !1, h = (e, t) => {
			c.push(`G1X${u(e)}S${t}${m ? "" : l}`), m = !0;
		};
		if (d) {
			c.push(`G0X${u(f + 1)}Y${p}`);
			let e = f;
			for (; e >= o;) {
				let t = s[a + e], n = e - 1;
				for (; n >= o && s[a + n] === t;) n--;
				h(n + 1, t), e = n;
			}
		} else {
			c.push(`G0X${u(o)}Y${p}`);
			let e = o;
			for (; e <= f;) {
				let t = s[a + e], n = e + 1;
				for (; n <= f && s[a + n] === t;) n++;
				h(n, t), e = n;
			}
		}
		if (d = !d, c.length > 12e5) return null;
	}
	return c.length <= 4 ? [] : (c.push("M5"), r.returnHome && c.push("G0X0Y0"), c);
}
// src/addons/grbl/gcode.ts
var Ri = [
	...rt,
	"gray",
	...ii
], zi = "sonic-gcode", Bi = 4e6, Vi = 24;
function Hi(e) {
	let t = e && typeof e == "object" ? e.gcode : null;
	return Array.isArray(t) && t.length && t.every((e) => typeof e == "string") ? t : typeof t == "string" && t.trim() ? t.split(/\r?\n/) : null;
}
var Ui = (e) => !!e && typeof e.toSvg == "function", z = class extends pe {
	constructor(...e) {
		super(...e), this.source = "", this.svgFrom = "", this.input = "auto", this.tool = "laser", this.mode = "auto", this.power = gi.power, this.speed = gi.speed, this.passes = 1, this.interval = gi.interval, this.kerf = 0, this.ops = "", this.widthMm = 0, this.heightMm = 0, this.xMm = 0, this.yMm = 0, this.frame = "content", this.maxS = 1e3, this.dither = "floyd", this.lineSpacing = .5, this.levels = 8, this.threshold = 128, this.minPower = 0, this.auto = !1, this.showPreview = !1, this.fileName = "tache.gcode", this.feature = null, this.defaultCommand = "build", this.state = this.initial(), this.gcodeSeq = 0, this.frameSeq = 0, this.program = null, this.previewCanvas = null, this.live = {}, this.unsubLive = null, this.unsubSvg = null, this.svgInput = null, this.watch = null, this.building = !1, this.dirty = !1, this.lastSourceSeq = -1;
	}
	static {
		this.styles = d`
    :host {
      display: none;
    }
    :host([show-preview]) {
      display: block;
      line-height: 0;
    }
    canvas {
      display: block;
      width: 100%;
      height: auto;
    }
  `;
	}
	initial() {
		return {
			status: "idle",
			error: null,
			supported: !0,
			allowed: "unknown",
			active: !1,
			ready: !1,
			seq: 0,
			kind: null,
			lines: 0,
			bbox: null,
			sizeMm: null,
			estimateS: 0,
			burnMm: 0,
			travelMm: 0,
			issues: [],
			skipped: {},
			colors: [],
			settings: this.settings([])
		};
	}
	commands() {
		return {
			build: () => this.build(),
			download: () => this.download(),
			clear: () => this.clear()
		};
	}
	getGcode() {
		return this.program;
	}
	getFrameCanvas() {
		return this.previewCanvas;
	}
	connectedCallback() {
		super.connectedCallback(), this.patch({ settings: this.settings([]) }), this.watch = setInterval(() => this.tick(), 400);
	}
	disconnectedCallback() {
		this.watch && clearInterval(this.watch), this.watch = null, this.unsubLive?.(), this.unsubLive = null, this.unsubSvg?.(), this.unsubSvg = null, super.disconnectedCallback();
	}
	updated(e) {
		if (super.updated(e), e.has("control") && (this.unsubLive?.(), this.unsubLive = this.control ? P(this.control, (e) => this.readLive(e)) : null), e.has("svgFrom") && (this.unsubSvg?.(), this.unsubSvg = null, this.svgInput = null, this.svgFrom)) {
			let e = (e) => {
				let t = Lr(e), n = t ? null : Rr(e), r = t || n ? null : Hi(e), i = t ?? (n ? { text: n } : r ? { gcode: r } : null);
				JSON.stringify(i) !== JSON.stringify(this.svgInput) && (this.svgInput = i, this.dirty = !0, this.dropProgram());
			};
			e(se(v(this.svgFrom))), this.unsubSvg = P(this.svgFrom, e);
		}
		[
			"source",
			"input",
			"tool"
		].some((t) => e.has(t) && e.get(t) !== void 0) && this.dropProgram(), [
			"tool",
			"input",
			"mode",
			"power",
			"speed",
			"passes",
			"interval",
			"kerf",
			"ops",
			"widthMm",
			"heightMm",
			"xMm",
			"yMm",
			"frame",
			"maxS",
			"dither",
			"threshold",
			"minPower",
			"source",
			"lineSpacing",
			"levels"
		].some((t) => e.has(t)) && (this.dirty = !0, this.patch({ settings: this.settings([]) }));
	}
	readLive(e) {
		if (!e || typeof e != "object") return;
		let t = e, n = {};
		for (let e of [
			"tool",
			"input",
			"mode",
			"power",
			"speed",
			"passes",
			"interval",
			"kerf",
			"ops",
			"widthMm",
			"heightMm",
			"xMm",
			"yMm",
			"frame",
			"maxS",
			"dither",
			"threshold",
			"minPower",
			"lineSpacing",
			"levels"
		]) t[e] !== void 0 && t[e] !== null && t[e] !== "" && (n[e] = t[e]);
		JSON.stringify(n) !== JSON.stringify(this.live) && (this.live = n, this.dirty = !0, this.patch({ settings: this.settings([]) }));
	}
	settings(e) {
		let t = this.live ?? {}, n = (n, r, i, a) => {
			let o = t[n] ?? r;
			return i.includes(o) ? o : (o && e.push(`${n} inconnu : ${o}`), a);
		}, r = (n, r, i, a, o) => {
			let s = t[n] ?? r, c = Number(s);
			if (!Number.isFinite(c)) return o;
			let l = Math.min(a, Math.max(i, c));
			return l !== c && e.push(`${n} ramené à ${l}`), l;
		}, i = {
			mode: n("mode", this.mode, [
				"auto",
				"line",
				"fill",
				"skip"
			], "auto"),
			power: r("power", this.power, 0, 100, gi.power),
			speed: r("speed", this.speed, 10, 2e4, gi.speed),
			passes: Math.round(r("passes", this.passes, 1, 50, 1)),
			interval: r("interval", this.interval, .03, 10, gi.interval),
			kerf: r("kerf", this.kerf, -5, 5, 0)
		}, a = t.ops ?? this.ops;
		if (typeof a == "string" && a.trim()) try {
			a = JSON.parse(a);
		} catch {
			e.push("ops : JSON invalide"), a = [];
		}
		let o = [];
		if (Array.isArray(a)) for (let t of a.slice(0, Vi)) {
			if (!t || typeof t != "object") continue;
			let n = Si(t, i);
			n.color ? o.push(n) : e.push("ops : couleur attendue (#rrggbb)");
		}
		return {
			...i,
			ops: o,
			tool: n("tool", this.tool, ["laser", "pen"], "laser"),
			input: n("input", this.input, [
				"auto",
				"vector",
				"image"
			], "auto"),
			widthMm: r("widthMm", this.widthMm, 0, 2e3, 0),
			heightMm: r("heightMm", this.heightMm, 0, 2e3, 0),
			xMm: r("xMm", this.xMm, -2e3, 2e3, 0),
			yMm: r("yMm", this.yMm, -2e3, 2e3, 0),
			frame: n("frame", this.frame, ["content", "document"], "content"),
			maxS: r("maxS", this.maxS, 1, 1e5, 1e3),
			dither: n("dither", this.dither, Ri, "floyd"),
			threshold: r("threshold", this.threshold, 0, 255, 128),
			minPower: r("minPower", this.minPower, 0, 100, 0),
			lineSpacing: r("lineSpacing", this.lineSpacing, .1, 10, .5),
			levels: Math.round(r("levels", this.levels, 2, 16, 8))
		};
	}
	byId(e) {
		if (!e.startsWith("#")) return null;
		let t = e.slice(1);
		return this.getRootNode().getElementById?.(t) ?? document.getElementById(t);
	}
	sourceSeq(e) {
		let t = e.contentSeq;
		return ((this.live ?? {}).input ?? this.input) !== "image" && Ui(e) && (typeof t == "string" || typeof t == "number") ? t : e.frameSeq;
	}
	tick() {
		if (!this.auto || this.building) return;
		let e = this.byId(this.source);
		nt(e) && this.sourceSeq(e) !== this.lastSourceSeq && (this.dirty = !0), this.dirty && this.build(!0);
	}
	giveUp(e, t, n) {
		let r = !!this.program;
		return this.dropProgram(), n && !r ? this.patch({
			status: "idle",
			error: null,
			issues: t
		}) : this.patch({
			status: n ? "idle" : "error",
			error: n ? null : e,
			issues: t
		}), !1;
	}
	dropProgram() {
		this.program && (this.program = null, this.gcodeSeq++, this.previewCanvas && (this.previewCanvas.getContext("2d")?.clearRect(0, 0, this.previewCanvas.width, this.previewCanvas.height), this.frameSeq++), this.patch({
			ready: !1,
			active: !1,
			seq: this.gcodeSeq,
			kind: null,
			lines: 0,
			bbox: null,
			sizeMm: null,
			estimateS: 0,
			burnMm: 0,
			travelMm: 0
		}));
	}
	async build(e = !1) {
		if (this.building) return !1;
		this.building = !0, this.dirty = !1, this.control && this.readLive(se(v(this.control)));
		try {
			return await this.buildNow(e);
		} catch (e) {
			return this.giveUp(`calcul du programme impossible${e instanceof Error ? ` : ${e.message}` : ""}`, [], !1);
		} finally {
			this.building = !1;
		}
	}
	async buildNow(e) {
		let t = [], n = this.settings(t), r = this.byId(this.source);
		nt(r) && (this.lastSourceSeq = this.sourceSeq(r));
		let i = {
			...gi,
			...n,
			ops: n.ops
		}, a = null;
		if (n.input !== "image") {
			if (this.svgInput && "gcode" in this.svgInput) return this.passThrough(this.svgInput.gcode, t, n);
			if (this.svgInput && "text" in this.svgInput) a = this.svgInput.text;
			else if (this.svgInput) try {
				a = await (await fetch(this.svgInput.url)).text();
			} catch {
				return this.giveUp("fichier SVG illisible", t, e);
			}
			else Ui(r) && (a = r.toSvg());
		}
		if (!this.isConnected) return !1;
		let o, s, c = null, l = {};
		if (a) {
			s = "vector";
			let n = Ii(a, i);
			if (t.push(...n.issues), this.patch({ colors: n.colors }, !1), n.error) return this.giveUp(n.error, t, e && !n.colors.length);
			o = n.lines, c = n.sizeMm, l = n.skipped;
			let r = Object.entries(l).map(([e, t]) => `${t} ${e}`);
			r.length && t.push(`éléments du SVG ignorés : ${r.join(", ")}`);
		} else {
			if (s = "image", this.state.colors.length && this.patch({ colors: [] }, !1), n.input === "vector") return this.giveUp("aucun SVG : source sans dessin vectoriel, ou svg-from vide", t, e);
			if (n.tool === "pen") return this.giveUp("une image ne se trace pas au stylo : la vectoriser d'abord (sonic-vectorize)", t, e);
			let i = nt(r) ? r.getFrameCanvas() : null;
			if (!i || !i.width || !i.height) return this.giveUp(this.source ? "source introuvable ou image pas encore prête" : "aucune source : source=\"#id\" ou svg-from", t, e);
			let a = n.widthMm > 0 ? n.widthMm : n.heightMm > 0 ? n.heightMm * i.width / i.height : 50;
			n.widthMm > 0 || n.heightMm > 0 || t.push("taille non donnée : 50 mm de large (width-mm)");
			let l = ii.includes(n.dither), u = l ? Math.max(n.interval, Math.min(n.lineSpacing / 3, a / 1600)) : n.interval, d = i.height / i.width, f = Math.max(u, Math.sqrt(a * a * d / Bi)), p = 0;
			o = null;
			for (let r = 0; r < 4 && !o; r++, f *= 1.5) {
				let r = Math.max(1, Math.round(a / f)), s = Math.max(1, Math.round(r * d));
				if (r * s > Bi) continue;
				let c;
				try {
					let e = document.createElement("canvas");
					e.width = r, e.height = s;
					let t = e.getContext("2d", { willReadFrequently: !0 });
					if (!t) throw Error("canvas 2D indisponible");
					t.fillStyle = "#fff", t.fillRect(0, 0, r, s), t.drawImage(i, 0, 0, r, s), c = it(t.getImageData(0, 0, r, s).data, r, s);
				} catch (n) {
					return this.giveUp(n instanceof Error && n.name === "SecurityError" ? "image non lisible (CORS)" : "lecture de l'image impossible", t, e);
				}
				p = a / r * s;
				let m = Math.round(n.power / 100 * n.maxS);
				o = l ? hi(mi(c, r, s, {
					style: n.dither,
					widthMm: a,
					heightMm: p,
					spacing: n.lineSpacing,
					step: Math.max(f, .05),
					s: m,
					minS: Math.round(n.minPower / 100 * n.maxS),
					levels: n.levels,
					seed: 7
				}), {
					xMm: n.xMm,
					yMm: n.yMm,
					speed: n.speed,
					returnHome: !0,
					maxLines: _i
				}) : Li(c, r, s, {
					widthMm: a,
					xMm: n.xMm,
					yMm: n.yMm,
					dither: n.dither,
					threshold: n.threshold,
					power: n.power,
					minPower: n.minPower,
					speed: n.speed,
					maxS: n.maxS,
					returnHome: !0
				}), o && f > u * 1.01 && t.push(`définition ramenée à ${Math.round(f * 100) / 100} mm pour cette taille`);
			}
			if (o && !o.length) return this.giveUp("image entièrement blanche : rien à graver", t, e);
			c = {
				w: Math.round(a * 100) / 100,
				h: Math.round(p * 100) / 100
			};
		}
		if (!o) return this.giveUp("programme trop long : augmenter interval ou réduire la taille", t, e);
		let u = Ae(o, gi.travelSpeed);
		return this.program = o, this.gcodeSeq++, this.drawPreview(o, u, n.maxS), this.patch({
			status: "ready",
			error: null,
			active: !0,
			ready: !0,
			seq: this.gcodeSeq,
			kind: s,
			lines: o.length,
			bbox: u.bbox,
			sizeMm: c,
			estimateS: u.estimateS,
			burnMm: u.burnMm,
			travelMm: u.travelMm,
			issues: t,
			skipped: l,
			settings: n
		}), this.emit("sonic-gcode-ready", {
			lines: o.length,
			bbox: u.bbox
		}), !0;
	}
	passThrough(e, t, n) {
		let r = e.map((e) => e.replace(/\(.*?\)|;.*$/g, "").trim()).filter((e) => e && !e.startsWith("$"));
		if (!r.length) return this.giveUp("programme vide", t, !1);
		if (r.length > 12e5) return this.giveUp(`programme trop long (${r.length} lignes)`, t, !1);
		n.tool === "laser" && r.some((e) => /\bM0*3\b/i.test(e)) && t.push("M3 du programme remplacé par M4 à l'envoi (puissance dynamique)"), t.push("programme importé : envoyé tel quel (réglages, taille et position ignorés)");
		let i = Ae(r, gi.travelSpeed);
		this.program = r, this.gcodeSeq++, this.state.colors.length && this.patch({ colors: [] }, !1), this.drawPreview(r, i, n.maxS);
		let a = i.bbox;
		return this.patch({
			status: "ready",
			error: null,
			active: !0,
			ready: !0,
			seq: this.gcodeSeq,
			kind: "program",
			lines: r.length,
			bbox: a,
			sizeMm: a ? {
				w: Math.round(a.w * 100) / 100,
				h: Math.round(a.h * 100) / 100
			} : null,
			estimateS: i.estimateS,
			burnMm: i.burnMm,
			travelMm: i.travelMm,
			issues: t,
			skipped: {},
			settings: n
		}), this.emit("sonic-gcode-ready", {
			lines: r.length,
			bbox: a
		}), !0;
	}
	clear() {
		return this.program = null, this.gcodeSeq++, this.patch({
			...this.initial(),
			seq: this.gcodeSeq
		}), !0;
	}
	download() {
		if (!this.program) return this.patch({ error: "aucun programme à enregistrer : build d'abord" }), !1;
		let e = URL.createObjectURL(new Blob([this.program.join("\n") + "\n"], { type: "text/plain" })), t = document.createElement("a");
		return t.href = e, t.download = /^[\w .-]{1,80}$/.test(this.fileName) ? this.fileName : "tache.gcode", t.click(), setTimeout(() => URL.revokeObjectURL(e), 1e4), !0;
	}
	drawPreview(e, t, n) {
		let r = t.bbox;
		if (!r || typeof document > "u") return;
		let i = this.previewCanvas ?? document.createElement("canvas"), a = Math.max(r.w, .1), o = Math.max(r.h, .1), s = Math.min(708 / a, 708 / o);
		i.width = Math.max(16, Math.round(a * s + 12)), i.height = Math.max(16, Math.round(o * s + 12));
		let c = i.getContext("2d");
		if (this.previewCanvas = i, !c) return;
		c.fillStyle = "#fff", c.fillRect(0, 0, i.width, i.height), c.lineWidth = 1, c.lineCap = "round";
		let l = (e) => 6 + (e - r.x) * s, u = (e) => i.height - 6 - (e - r.y) * s, d = /([GXYSM])([+-]?(?:\d+\.?\d*|\.\d+))/g, f = 0, p = 0, m = 0, h = 0, g = !1, _ = "#141414", v = /* @__PURE__ */ new Map(), y = (e) => {
			if (typeof Path2D > "u") return null;
			let t = `${_}|${e}`, n = v.get(t);
			return n || v.set(t, n = new Path2D()), n;
		};
		for (let t of e) {
			if (t.startsWith(";op ")) {
				let e = t.slice(4).trim();
				/^#[0-9a-f]{6}$/i.test(e) && (_ = e.toLowerCase() === "#ffffff" ? "#141414" : e);
				continue;
			}
			let e = f, r = p, i = !1;
			d.lastIndex = 0;
			for (let n = d.exec(t); n; n = d.exec(t)) {
				let t = Number(n[2]);
				n[1] === "G" ? t >= 0 && t <= 3 && (m = t) : n[1] === "M" ? t === 3 || t === 4 ? g = !0 : t === 5 && (g = !1) : n[1] === "S" ? h = t : n[1] === "X" ? (e = t, i = !0) : (r = t, i = !0);
			}
			if (i) {
				if (m !== 0 && g && h > 0) {
					let t = y(Math.min(3, Math.floor(h / n * 4)));
					t?.moveTo(l(f), u(p)), t?.lineTo(l(e), u(r));
				}
				f = e, p = r;
			}
		}
		for (let [e, t] of v) {
			let [n, r] = e.split("|");
			c.globalAlpha = .35 + Number(r) * .21, c.strokeStyle = n, c.stroke(t);
		}
		c.globalAlpha = 1, this.frameSeq++, this.requestUpdate();
	}
	render() {
		return this.showPreview && this.previewCanvas ? f`${this.previewCanvas}` : f``;
	}
};
F([s({ type: String })], z.prototype, "source", void 0), F([s({
	type: String,
	attribute: "svg-from"
})], z.prototype, "svgFrom", void 0), F([s({ type: String })], z.prototype, "input", void 0), F([s({ type: String })], z.prototype, "tool", void 0), F([s({ type: String })], z.prototype, "mode", void 0), F([s({ type: Number })], z.prototype, "power", void 0), F([s({ type: Number })], z.prototype, "speed", void 0), F([s({ type: Number })], z.prototype, "passes", void 0), F([s({ type: Number })], z.prototype, "interval", void 0), F([s({ type: Number })], z.prototype, "kerf", void 0), F([s({ type: String })], z.prototype, "ops", void 0), F([s({
	type: Number,
	attribute: "width-mm"
})], z.prototype, "widthMm", void 0), F([s({
	type: Number,
	attribute: "height-mm"
})], z.prototype, "heightMm", void 0), F([s({
	type: Number,
	attribute: "x-mm"
})], z.prototype, "xMm", void 0), F([s({
	type: Number,
	attribute: "y-mm"
})], z.prototype, "yMm", void 0), F([s({ type: String })], z.prototype, "frame", void 0), F([s({
	type: Number,
	attribute: "max-s"
})], z.prototype, "maxS", void 0), F([s({ type: String })], z.prototype, "dither", void 0), F([s({
	type: Number,
	attribute: "line-spacing"
})], z.prototype, "lineSpacing", void 0), F([s({ type: Number })], z.prototype, "levels", void 0), F([s({ type: Number })], z.prototype, "threshold", void 0), F([s({
	type: Number,
	attribute: "min-power"
})], z.prototype, "minPower", void 0), F([s({ type: Boolean })], z.prototype, "auto", void 0), F([s({
	type: Boolean,
	attribute: "show-preview",
	reflect: !0
})], z.prototype, "showPreview", void 0), F([s({
	type: String,
	attribute: "file-name"
})], z.prototype, "fileName", void 0), z = F([o(zi)], z);
// src/addons/grbl/lineart.ts
var Wi = 4e5;
function Gi(e, t) {
	let n = t.snap ?? .01, r = Math.max(0, t.gap), i = t.minLength ?? Math.max(n * 2, .02), a = [], o = [], s = /* @__PURE__ */ new Map(), c = (e) => {
		let t = `${Math.round(e[0] / n)},${Math.round(e[1] / n)}`, r = s.get(t);
		return r === void 0 && (r = a.length, a.push(Math.round(e[0] / n) * n), o.push(Math.round(e[1] / n) * n), s.set(t, r)), r;
	}, l = [];
	if (e.forEach((e, t) => {
		for (let n = 1; n < e.length; n++) {
			let r = c(e[n - 1]), i = c(e[n]);
			r !== i && l.push({
				a: r,
				b: i,
				prio: t
			});
		}
	}), l.length > Wi && (l = l.slice(0, Wi)), !l.length) return [];
	let u = Infinity, d = Infinity, f = -Infinity, p = -Infinity;
	for (let e = 0; e < a.length; e++) a[e] < u && (u = a[e]), a[e] > f && (f = a[e]), o[e] < d && (d = o[e]), o[e] > p && (p = o[e]);
	let m = Math.max(f - u, p - d, n), h = Math.max(m / Math.max(8, Math.sqrt(l.length) * 1.5), n * 4), g = (e) => Math.floor((e - u) / h), _ = (e) => Math.floor((e - d) / h), v = (e) => {
		let t = /* @__PURE__ */ new Map(), r = g(f) + 2;
		return e.forEach((e, i) => {
			let s = g(Math.min(a[e.a], a[e.b]) - n), c = g(Math.max(a[e.a], a[e.b]) + n), l = _(Math.min(o[e.a], o[e.b]) - n), u = _(Math.max(o[e.a], o[e.b]) + n);
			for (let e = s; e <= c; e++) for (let n = l; n <= u; n++) {
				let a = n * r + e, o = t.get(a);
				o ? o.push(i) : t.set(a, [i]);
			}
		}), {
			g: t,
			W: r
		};
	};
	{
		let { g: e, W: t } = v(l), r = /* @__PURE__ */ new Map();
		for (let i = 0; i < a.length; i++) {
			let s = e.get(_(o[i]) * t + g(a[i]));
			if (s) for (let e of s) {
				let t = l[e];
				if (t.a === i || t.b === i) continue;
				let s = a[t.a], c = o[t.a], u = a[t.b] - s, d = o[t.b] - c, f = u * u + d * d, p = ((a[i] - s) * u + (o[i] - c) * d) / f;
				if (p <= 0 || p >= 1) continue;
				let m = s + p * u - a[i], h = c + p * d - o[i];
				if (m * m + h * h > n * n) continue;
				let g = r.get(e);
				g ? g.push({
					t: p,
					n: i
				}) : r.set(e, [{
					t: p,
					n: i
				}]);
			}
		}
		if (r.size) {
			let e = [];
			l.forEach((t, n) => {
				let i = r.get(n);
				if (!i) return e.push(t);
				i.sort((e, t) => e.t - t.t);
				let a = t.a;
				for (let n of i) n.n !== a && e.push({
					a,
					b: n.n,
					prio: t.prio
				}), a = n.n;
				a !== t.b && e.push({
					a,
					b: t.b,
					prio: t.prio
				});
			}), l = e;
		}
	}
	let y = [];
	{
		let e = /* @__PURE__ */ new Map();
		for (let t of l) {
			let n = t.a < t.b ? `${t.a}:${t.b}` : `${t.b}:${t.a}`, r = e.get(n);
			r === void 0 ? (e.set(n, y.length), y.push({
				a: t.a,
				b: t.b,
				prio: t.prio,
				cuts: []
			})) : t.prio < y[r].prio && (y[r].prio = t.prio);
		}
	}
	let b = (e) => Math.hypot(a[e.b] - a[e.a], o[e.b] - o[e.a]);
	if (r > 0) {
		let { g: e } = v(y), t = /* @__PURE__ */ new Set(), n = (e, t) => e < t ? e * y.length + t : t * y.length + e;
		for (let i of e.values()) for (let e = 0; e < i.length; e++) for (let s = e + 1; s < i.length; s++) {
			let c = i[e], l = i[s], u = y[c], d = y[l];
			if (u.a === d.a || u.a === d.b || u.b === d.a || u.b === d.b) continue;
			let f = n(c, l);
			if (t.has(f)) continue;
			t.add(f);
			let p = a[u.a], m = o[u.a], h = a[u.b] - p, g = o[u.b] - m, _ = a[d.a], v = o[d.a], x = a[d.b] - _, S = o[d.b] - v, C = h * S - g * x;
			if (Math.abs(C) < 1e-12) continue;
			let w = ((_ - p) * S - (v - m) * x) / C, T = ((_ - p) * g - (v - m) * h) / C;
			if (w <= 0 || w >= 1 || T <= 0 || T >= 1) continue;
			let [E, D] = d.prio > u.prio || d.prio === u.prio && l > c ? [d, T] : [u, w], O = r / Math.max(b(E), 1e-9);
			E.cuts.push([D - O, D + O]);
		}
		let i = /* @__PURE__ */ new Map();
		y.forEach((e, t) => {
			for (let n of [e.a, e.b]) {
				let e = i.get(n);
				e ? e.push(t) : i.set(n, [t]);
			}
		});
		for (let [e, t] of i) {
			if (t.length < 3) continue;
			let n = t.map((t) => {
				let n = y[t], r = n.a === e ? n.b : n.a, i = a[r] - a[e], s = o[r] - o[e], c = Math.hypot(i, s) || 1;
				return [i / c, s / c];
			}), i = [0, 1], s = Infinity;
			for (let e = 0; e < t.length; e++) for (let r = e + 1; r < t.length; r++) {
				let a = n[e][0] * n[r][0] + n[e][1] * n[r][1] + (y[t[e]].prio + y[t[r]].prio) * 1e-6;
				a < s && (s = a, i = [e, r]);
			}
			t.forEach((t, n) => {
				if (n === i[0] || n === i[1]) return;
				let a = y[t], o = r / Math.max(b(a), 1e-9);
				a.cuts.push(a.a === e ? [-1, o] : [1 - o, 2]);
			});
		}
	}
	let x = [], S = a.length;
	for (let e of y) {
		let t = b(e), n = (t) => [a[e.a] + (a[e.b] - a[e.a]) * t, o[e.a] + (o[e.b] - o[e.a]) * t], r = e.cuts.map(([e, t]) => [Math.max(0, e), Math.min(1, t)]).filter(([e, t]) => t > e).sort((e, t) => e[0] - t[0]), s = 0, c = [];
		for (let [e, t] of r) e > s && c.push([s, e]), s = Math.max(s, t);
		s < 1 && c.push([s, 1]);
		for (let [r, a] of c) (a - r) * t < i || x.push({
			a: r === 0 ? e.a : S++,
			b: a === 1 ? e.b : S++,
			pts: [n(r), n(a)]
		});
	}
	let C = /* @__PURE__ */ new Map();
	x.forEach((e, t) => {
		for (let n of [e.a, e.b]) {
			let e = C.get(n);
			e ? e.push(t) : C.set(n, [t]);
		}
	});
	let w = new Uint8Array(x.length), T = [], E = (e, t) => {
		let n = [], r = e, i = t;
		for (;;) {
			w[i] = 1;
			let e = x[i], t = e.a === r, a = t ? e.pts : [...e.pts].reverse();
			n.length || n.push(a[0]);
			for (let e = 1; e < a.length; e++) n.push(a[e]);
			r = t ? e.b : e.a;
			let o = C.get(r) ?? [];
			if (o.length !== 2) break;
			let s = o[0] === i ? o[1] : o[0];
			if (w[s]) break;
			i = s;
		}
		T.push(Ki(n));
	};
	for (let [e, t] of C) if (t.length !== 2) for (let n of t) w[n] || E(e, n);
	for (let e = 0; e < x.length; e++) w[e] || E(x[e].a, e);
	return T;
}
function Ki(e) {
	if (e.length < 3) return e;
	let t = [e[0]];
	for (let n = 1; n < e.length - 1; n++) {
		let r = t[t.length - 1], i = e[n], a = e[n + 1], o = (i[0] - r[0]) * (a[1] - r[1]) - (i[1] - r[1]) * (a[0] - r[0]), s = Math.hypot(a[0] - r[0], a[1] - r[1]);
		Math.abs(o) > 1e-6 * Math.max(s, 1e-9) * 10 && t.push(i);
	}
	return t.push(e[e.length - 1]), t;
}
function qi(e) {
	let t = 0;
	for (let n of e) for (let e = 1; e < n.length; e++) t += Math.hypot(n[e][0] - n[e - 1][0], n[e][1] - n[e - 1][1]);
	return t;
}
// src/shared/laser/outline.ts
var Ji = 240;
function Yi(e, t) {
	let n = [];
	for (let r of e) for (let e = 0, i = r.length - 1; e < r.length; i = e++) {
		let [a, o] = r[e], [s, c] = r[i];
		o > t != c > t && n.push(a + (t - o) * (s - a) / (c - o));
	}
	return n.sort((e, t) => e - t);
}
function Xi(e, t, n, r, i, a) {
	let o = i - n, s = a - r, c = o * o + s * s, l = c ? ((e - n) * o + (t - r) * s) / c : 0;
	l = l < 0 ? 0 : l > 1 ? 1 : l;
	let u = n + l * o - e, d = r + l * s - t;
	return u * u + d * d;
}
function Zi(e, t) {
	if (e.length < 8) return e;
	let n = new Uint8Array(e.length);
	n[0] = 1;
	let r = 0, i = -1;
	for (let t = 1; t < e.length; t++) {
		let n = (e[t][0] - e[0][0]) ** 2 + (e[t][1] - e[0][1]) ** 2;
		n > i && (i = n, r = t);
	}
	n[r] = 1;
	let a = [[0, r], [r, e.length]], o = t * t;
	for (; a.length;) {
		let [t, r] = a.pop(), i = e[t], s = e[r % e.length], c = -1, l = o;
		for (let n = t + 1; n < r; n++) {
			let t = Xi(e[n][0], e[n][1], i[0], i[1], s[0], s[1]);
			t > l && (l = t, c = n);
		}
		c >= 0 && (n[c] = 1, a.push([t, c], [c, r]));
	}
	return e.filter((e, t) => n[t]);
}
function Qi(e, t, n) {
	let r = e.filter((e) => e.length >= 3);
	if (!r.length) return [];
	let i = Math.max(0, t), a = Infinity, o = Infinity, s = -Infinity, c = -Infinity;
	for (let e of r) for (let [t, n] of e) t < a && (a = t), t > s && (s = t), n < o && (o = n), n > c && (c = n);
	let l = Math.max(s - a, c - o) + 2 * i, u = n && n > 0 ? n : Math.min(.5, Math.max(.06, l / Ji)), d = i + 2 * u, f = a - d, p = o - d, m = Math.ceil((s - a + 2 * d) / u) + 1, h = Math.ceil((c - o + 2 * d) / u) + 1, g = Math.max(i + u, 4 * u), _ = Math.ceil(m * u / g) + 1, v = Math.ceil(h * u / g) + 1, y = Array.from({ length: _ * v }, () => []), b = [];
	for (let e of r) for (let t = 0, n = e.length - 1; t < e.length; n = t++) {
		let r = b.length;
		b.push(e[n][0], e[n][1], e[t][0], e[t][1]);
		let i = Math.floor((Math.min(e[n][0], e[t][0]) - f) / g), a = Math.floor((Math.max(e[n][0], e[t][0]) - f) / g), o = Math.floor((Math.min(e[n][1], e[t][1]) - p) / g), s = Math.floor((Math.max(e[n][1], e[t][1]) - p) / g);
		for (let e = o; e <= s; e++) for (let t = i; t <= a; t++) y[e * _ + t].push(r);
	}
	let x = (i + 2 * u) ** 2, S = new Float64Array(m * h);
	for (let e = 0; e < h; e++) {
		let t = p + e * u, n = Yi(r, t), a = Math.floor((t - p) / g), o = 0, s = !1;
		for (let r = 0; r < m; r++) {
			let c = f + r * u;
			for (; o < n.length && n[o] <= c;) s = !s, o++;
			if (s) {
				S[e * m + r] = -1;
				continue;
			}
			let l = Math.floor((c - f) / g), d = Infinity;
			for (let e = Math.max(0, a - 1); e <= Math.min(v - 1, a + 1); e++) for (let n = Math.max(0, l - 1); n <= Math.min(_ - 1, l + 1); n++) for (let r of y[e * _ + n]) {
				let e = Xi(c, t, b[r], b[r + 1], b[r + 2], b[r + 3]);
				e < d && (d = e);
			}
			S[e * m + r] = d > x ? u : Math.sqrt(d) - i;
		}
	}
	let C = new Uint8Array(m * h), w = [0];
	for (C[0] = 1; w.length;) {
		let e = w.pop(), t = e % m, n = (e - t) / m, r = [
			t > 0 ? e - 1 : -1,
			t < m - 1 ? e + 1 : -1,
			n > 0 ? e - m : -1,
			n < h - 1 ? e + m : -1
		];
		for (let e of r) e >= 0 && !C[e] && S[e] >= 0 && (C[e] = 1, w.push(e));
	}
	for (let e = 0; e < S.length; e++) !C[e] && S[e] >= 0 && (S[e] = -1e-6);
	let T = (e, t) => 2 * (t * m + e), E = (e, t) => 2 * (t * m + e) + 1, D = /* @__PURE__ */ new Map(), O = (e) => {
		let t = D.get(e);
		if (t) return t;
		let n = e >> 1, r = n % m, i = (n - r) / m, a = S[n], o = e & 1 ? S[n + m] : S[n + 1], s = a === o ? .5 : a / (a - o), c = f + (r + (e & 1 ? 0 : s)) * u, l = p + (i + (e & 1 ? s : 0)) * u;
		return t = [Math.round(c * 100) / 100, Math.round(l * 100) / 100], D.set(e, t), t;
	}, k = /* @__PURE__ */ new Map(), A = (e, t) => k.set(e, t);
	for (let e = 0; e < h - 1; e++) for (let t = 0; t < m - 1; t++) {
		let n = S[e * m + t] < 0, r = S[e * m + t + 1] < 0, i = S[(e + 1) * m + t + 1] < 0, a = S[(e + 1) * m + t] < 0, o = !!n | (r ? 2 : 0) | (i ? 4 : 0) | (a ? 8 : 0);
		if (o === 0 || o === 15) continue;
		let s = T(t, e), c = E(t + 1, e), l = T(t, e + 1), u = E(t, e);
		switch (o) {
			case 1:
				A(u, s);
				break;
			case 2:
				A(s, c);
				break;
			case 3:
				A(u, c);
				break;
			case 4:
				A(c, l);
				break;
			case 6:
				A(s, l);
				break;
			case 7:
				A(u, l);
				break;
			case 8:
				A(l, u);
				break;
			case 9:
				A(l, s);
				break;
			case 11:
				A(l, c);
				break;
			case 12:
				A(c, u);
				break;
			case 13:
				A(c, s);
				break;
			case 14:
				A(s, u);
				break;
			case 5:
				(S[e * m + t] + S[e * m + t + 1] + S[(e + 1) * m + t + 1] + S[(e + 1) * m + t]) / 4 < 0 ? (A(u, l), A(c, s)) : (A(u, s), A(c, l));
				break;
			case 10: (S[e * m + t] + S[e * m + t + 1] + S[(e + 1) * m + t + 1] + S[(e + 1) * m + t]) / 4 < 0 ? (A(s, u), A(l, c)) : (A(s, c), A(l, u));
		}
	}
	let j = [];
	for (let e of [...k.keys()]) {
		if (!k.has(e)) continue;
		let t = [], n = e;
		for (; k.has(n);) {
			t.push(O(n));
			let e = k.get(n);
			k.delete(n), n = e;
		}
		t.length >= 3 && j.push(Zi(t, u * .25));
	}
	return j;
}
function $i(e, t, n, r, i = 72) {
	let a = 0;
	for (let r of e) for (let [e, i] of r) a = Math.max(a, Math.hypot(e - t, i - n));
	return a += Math.max(0, r), Array.from({ length: i }, (e, r) => [t + a * Math.cos(2 * Math.PI * r / i), n + a * Math.sin(2 * Math.PI * r / i)]);
}
// src/shared/laser/weave.ts
var ea = (e, t) => (e % t + t) % t, ta = (e, t) => ea(e + t, 4) < 2, na = (e, t) => (n, r) => ta(n, r) ? e(n) : t(r), ra = (e) => {
	let t = e.reduce((e, t) => e + t, 0), n = [];
	return e.forEach((e, t) => {
		for (let r = 0; r < e; r++) n.push(t % 2 == 0);
	}), (e) => n[ea(e, t)];
}, ia = [
	"#...#...",
	".#.#.#.#",
	"..#...#.",
	"........",
	".##.##..",
	"#######.",
	"#######.",
	".#####..",
	"..###...",
	"...#....",
	"........",
	"..#...#.",
	".#.#.#.#",
	"#...#...",
	"........",
	"...#....",
	".#.#.#..",
	"..###...",
	"#######.",
	"..###...",
	".#.#.#..",
	"...#....",
	"........"
], aa = ra([4, 4]), oa = (e) => ea(e, 32) < 16 ? ea(e, 8) < 4 : ea(e, 4) < 2, sa = ra([
	10,
	4,
	2,
	4
]), ca = (e) => ea(e, 12) < 6, la = {
	"pied-de-poule": {
		pas: 8,
		tile: [8, 8],
		dark: na(aa, aa)
	},
	"prince-de-galles": {
		pas: 24,
		tile: [32, 32],
		dark: na(oa, oa)
	},
	vichy: {
		pas: 12,
		tile: [12, 12],
		dark: (e, t) => ca(e) && ca(t) ? !0 : ca(e) ? ea(e, 2) === 0 : ca(t) ? ea(t, 2) === 0 : !1
	},
	ecossais: {
		pas: 16,
		tile: [20, 20],
		dark: na(sa, sa)
	},
	tweed: {
		pas: 9,
		tile: [12, 4],
		dark: (e, t) => ea(Math.floor(e / 6), 2) ? ea(-e + t, 4) < 2 : ea(e + t, 4) < 2
	},
	damier: {
		pas: 10,
		tile: [2, 2],
		dark: (e, t) => ea(e + t, 2) === 0
	},
	jacquard: {
		pas: 12,
		tile: [8, 23],
		dark: (e, t) => ia[ea(t, 23)][ea(e, 8)] === "#"
	}
}, ua = (e) => Object.prototype.hasOwnProperty.call(la, e), da = .3, fa = 12e5;
function pa(e, t) {
	let n = [];
	for (let r = 0, i = e.length - 1; r < e.length; i = r++) {
		let [a, o] = e[r], [s, c] = e[i];
		o > t != c > t && n.push(a + (t - o) * (s - a) / (c - o));
	}
	return n.sort((e, t) => e - t);
}
var ma = (e, t) => {
	let n = !1;
	for (let r of e) {
		if (r > t) break;
		n = !n;
	}
	return n;
};
function ha(e) {
	if (e.length !== 4) return null;
	let t = e.map((e) => e[0]), n = e.map((e) => e[1]), r = Math.min(...t), i = Math.max(...t), a = Math.min(...n), o = Math.max(...n);
	return e.every(([e, t]) => (Math.abs(e - r) < 1e-6 || Math.abs(e - i) < 1e-6) && (Math.abs(t - a) < 1e-6 || Math.abs(t - o) < 1e-6)) ? [
		r,
		a,
		i,
		o
	] : null;
}
function ga(e, t, n, r, i, a, o, s) {
	let c = e + 1, l = /* @__PURE__ */ new Map(), u = (e, t) => {
		let n = l.get(e);
		n ? n.push(t) : l.set(e, [t]);
	}, d = new Uint8Array(e * t);
	for (let r = 0; r < t; r++) for (let t = 0; t < e; t++) d[r * e + t] = +!!n(t, r);
	let f = (n, r) => n >= 0 && r >= 0 && n < e && r < t && d[r * e + n] === 1;
	for (let n = 0; n < t; n++) for (let t = 0; t < e; t++) d[n * e + t] && (f(t, n - 1) || u(n * c + t, n * c + t + 1), f(t + 1, n) || u(n * c + t + 1, (n + 1) * c + t + 1), f(t, n + 1) || u((n + 1) * c + t + 1, (n + 1) * c + t), f(t - 1, n) || u((n + 1) * c + t, n * c + t));
	let p = [], m = (e) => e % c, h = (e) => Math.floor(e / c), [g, _, v, y] = s, b = (e) => Math.round(Math.min(v, Math.max(g, r + e * a)) * 100) / 100, x = (e) => Math.round(Math.min(y, Math.max(_, i + e * o)) * 100) / 100;
	for (let [e, t] of l) for (; t.length;) {
		let n = [e], r = e, i = t.pop(), a = 0;
		for (; i !== e && a++ < 4e6;) {
			n.push(i);
			let e = l.get(i);
			if (!e || !e.length) break;
			let t = 0;
			if (e.length > 1) {
				let n = m(i) - m(r), a = h(i) - h(r), o = e.findIndex((e) => m(e) - m(i) === -a && h(e) - h(i) === n);
				t = o >= 0 ? o : 0;
			}
			r = i, i = e.splice(t, 1)[0];
		}
		let o = n.length, s = [];
		for (let e = 0; e < o; e++) {
			let t = n[(e + o - 1) % o], r = n[e], i = n[(e + 1) % o], a = m(r) - m(t), c = h(r) - h(t), l = m(i) - m(r);
			a * (h(i) - h(r)) - c * l !== 0 && s.push([b(m(r)), x(h(r))]);
		}
		s.length >= 3 && Math.abs(_a(s)) > 1e-4 && p.push(s);
	}
	return p;
}
function _a(e) {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += (e[r][0] + e[n][0]) * (e[r][1] - e[n][1]);
	return t / 2;
}
function va(e, t, n = {}, r = []) {
	let i = la[e];
	if (!i || t.length < 3) return [];
	let a = (Number.isFinite(n.pas) && n.pas > 0 ? Math.max(2, Math.min(120, n.pas)) : i.pas) / i.tile[0], o = a, s = t.map((e) => e[0]), c = t.map((e) => e[1]), l = Math.min(...s), u = Math.min(...c), d = Math.max(...s), f = Math.max(...c);
	if (!(d - l > .5 && f - u > .5)) return [];
	let p = !!n.inverse;
	if (!r.length && ha(t)) return ga(Math.ceil((d - l) / a - 1e-9), Math.ceil((f - u) / o - 1e-9), (e, t) => i.dark(e, t) !== p, l, u, a, o, [
		l,
		u,
		d,
		f
	]);
	let m = Math.max(1, Math.ceil(Math.max(a, o) / da));
	for (; m > 1 && Math.ceil((d - l) / (a / m)) * Math.ceil((f - u) / (o / m)) > fa;) m--;
	let h = a / m, g = o / m, _ = Math.ceil((d - l) / h - 1e-9), v = Math.ceil((f - u) / g - 1e-9), y = [];
	for (let e = 0; e < v; e++) {
		let n = u + (e + .5) * g;
		y.push({
			z: pa(t, n),
			r: r.map((e) => pa(e, n))
		});
	}
	let b = (e, t) => {
		let n = l + (e + .5) * h, r = y[t];
		if (!ma(r.z, n)) return !1;
		for (let e of r.r) if (ma(e, n)) return !1;
		return i.dark(Math.floor(e / m), Math.floor(t / m)) !== p;
	}, x = Math.min(.25, a * o * .2);
	return ga(_, v, b, l, u, h, g, [
		l,
		u,
		d,
		f
	]).filter((e) => Math.abs(_a(e)) >= x);
}
function ya(e) {
	return Math.abs(e.reduce((e, t) => e + _a(t), 0));
}
// src/shared/laser/decor.ts
var ba = [
	{
		id: "deco",
		family: "artistes",
		label: "Art déco · éventails",
		description: "Éventails en quinconce, rayons et arcs concentriques."
	},
	{
		id: "wright",
		family: "artistes",
		label: "Frank Lloyd Wright · vitrail",
		description: "Meneaux doubles, bandeaux et petits carrés, comme un vitrail des Prairie Houses."
	},
	{
		id: "mondrian",
		family: "artistes",
		label: "Mondrian · grille",
		description: "Subdivision en rectangles, traits doubles, quelques cases hachurées."
	},
	{
		id: "riley",
		family: "artistes",
		label: "Bridget Riley · ondes",
		description: "Lignes ondulées serrées dont l'amplitude varie : effet optique."
	},
	{
		id: "albers",
		family: "artistes",
		label: "Anni Albers · tissage",
		description: "Natté : cases de trois fils, tour à tour couchés et debout."
	},
	{
		id: "chevrons",
		family: "classiques",
		label: "Chevrons",
		description: "Zigzags empilés."
	},
	{
		id: "hongrie",
		family: "classiques",
		label: "Point de Hongrie",
		description: "Parquet à bâtons rompus : colonnes de traits inclinés tour à tour."
	},
	{
		id: "losanges",
		family: "classiques",
		label: "Losanges",
		description: "Treillis de losanges étirés, comme un motif jacquard."
	},
	{
		id: "treillis",
		family: "classiques",
		label: "Treillis",
		description: "Croisillons à 45° en traits doubles."
	},
	{
		id: "ecailles",
		family: "classiques",
		label: "Écailles",
		description: "Demi-cercles en quinconce, comme des tuiles ou des écailles."
	},
	{
		id: "seigaiha",
		family: "classiques",
		label: "Vagues japonaises",
		description: "Seigaiha : arcs concentriques qui se recouvrent."
	},
	{
		id: "grecque",
		family: "classiques",
		label: "Frise grecque",
		description: "Méandres en bandes superposées."
	},
	{
		id: "hexagones",
		family: "classiques",
		label: "Nid d'abeille",
		description: "Pavage d'hexagones."
	},
	{
		id: "briques",
		family: "classiques",
		label: "Briques",
		description: "Appareil en panneresses, joints décalés d'une demi-brique."
	},
	{
		id: "pois",
		family: "classiques",
		label: "Pois",
		description: "Petits cercles en quinconce."
	},
	{
		id: "ogives",
		family: "classiques",
		label: "Ogives",
		description: "Arabesque en bulbes : courbes en S affrontées."
	},
	{
		id: "tricot",
		family: "classiques",
		label: "Mailles de tricot",
		description: "Colonnes de mailles en V, comme un jersey."
	},
	{
		id: "croix",
		family: "classiques",
		label: "Point de croix",
		description: "Petites croix en quinconce, comme une broderie."
	},
	{
		id: "pied-de-poule",
		family: "tissus",
		aplats: !0,
		label: "Pied-de-poule",
		description: "Sergé deux tons : dents foncées et claires imbriquées."
	},
	{
		id: "prince-de-galles",
		family: "tissus",
		aplats: !0,
		label: "Prince-de-Galles",
		description: "Carreaux de pied-de-poule et de petits carreaux en alternance."
	},
	{
		id: "vichy",
		family: "tissus",
		aplats: !0,
		label: "Vichy",
		description: "Carreaux pleins, rayés et nus, comme une nappe."
	},
	{
		id: "ecossais",
		family: "tissus",
		aplats: !0,
		label: "Écossais",
		description: "Tartan sergé : bandes larges et filets croisés."
	},
	{
		id: "tweed",
		family: "tissus",
		aplats: !0,
		label: "Chevrons de tweed",
		description: "Arêtes de poisson : sergé dont la diagonale s'inverse."
	},
	{
		id: "damier",
		family: "tissus",
		aplats: !0,
		label: "Damier",
		description: "Cases pleines et nues en alternance."
	},
	{
		id: "jacquard",
		family: "tissus",
		aplats: !0,
		label: "Jacquard cœurs et étoiles",
		description: "Bandes de tricot norvégien : zigzags, cœurs, étoiles."
	}
];
ba.map((e) => e.id);
var xa = Math.PI * 2;
function Sa(e, t, n, r, i, a = 18) {
	let o = [];
	for (let s = 0; s <= a; s++) {
		let c = r + (i - r) * s / a;
		o.push([e + n * Math.cos(c), t + n * Math.sin(c)]);
	}
	return o;
}
function Ca(e, t, n, r = 14) {
	return Sa(e, t, n, 0, xa, r);
}
var B = (e, t, n, r) => [[e, t], [n, r]], wa = (e) => e * 16807 % 2147483647, Ta = {
	deco: {
		pas: 11,
		gen: (e, t, n) => {
			let r = Math.max(1, Math.round(t / n)), i = t / r, a = Math.ceil(e / (2 * i)) + 1, o = (e - 2 * i * (a - 1)) / 2, s = [];
			for (let n = 0; n < r; n++) for (let r = -1; r <= a; r++) {
				let a = o + r * 2 * i + n % 2 * i, c = t - n * i;
				if (!(a + i < 0 || a - i > e)) {
					for (let e of [
						1,
						.66,
						.33
					]) s.push(Sa(a, c, e * i, Math.PI, xa));
					for (let e = 1; e <= 7; e++) {
						let t = Math.PI + Math.PI * e / 8;
						s.push(B(a + .33 * i * Math.cos(t), c + .33 * i * Math.sin(t), a + .66 * i * Math.cos(t), c + .66 * i * Math.sin(t)));
					}
				}
			}
			return s;
		}
	},
	wright: {
		pas: 28,
		gen: (e, t, n) => {
			let r = Math.max(1, Math.round(e / n)), i = e / r, a = .24 * t, o = .84 * t, s = 2.4, c = i / 2 - 1.2, l = a + 2.2 + .32 * (o - a), u = [
				B(0, a, e, a),
				B(0, a + 2.2, e, a + 2.2),
				B(0, o, e, o),
				B(0, o - 2.2, e, o - 2.2)
			], d = (e, t, n, r) => {
				let i = [
					[e, t],
					[e + n, t],
					[e + n, t - s],
					[e, t - s]
				];
				return r ? [...i, [e, t]] : i;
			};
			for (let e = 0; e < r; e++) {
				let n = (e + .5) * i;
				u.push(B(n - 1.2, 0, n - 1.2, t), B(n + 1.2, 0, n + 1.2, t), B(n - i / 2, 0, n - i / 2, a), B(n + i / 2, 0, n + i / 2, a)), u.push([[n - 1.2, l], [n - 1.2 - c, l - c * .8]], [[n + 1.2, l], [n + 1.2 + c, l - c * .8]]), u.push([[n - 1.2, l + 4], [n - 1.2 - c, l + 4 - c * .8]], [[n + 1.2, l + 4], [n + 1.2 + c, l + 4 - c * .8]]), u.push(d(n - 4.5, a - 3, -2.4, !0), d(n + 4.5, a - 3, s, !0)), u.push(d(n - 1.2, o - 6, -2.4, !1), d(n + 1.2, o - 6, s, !1));
			}
			return u;
		}
	},
	mondrian: {
		pas: 34,
		gen: (e, t, n, r) => {
			let i = [], a = [], o = n, s = n * 20 / 34, c = n * 16 / 34, l = (e, t, n, r, u) => {
				let d = t - e, f = r - n, p = wa(u), m = wa(p), h = .3 + p % 1e3 * .4 / 1e3;
				if (d < o && f < o || d < s || f < c || d < 2 * o && f < 1.5 * o && m % 3 == 0) a.push({
					c: [
						e,
						t,
						n,
						r
					],
					s: wa(wa(m))
				});
				else if (d > f * 1.4 || f <= d * 1.4 && m % 2 == 0) {
					let a = e + d * h;
					i.push([
						a,
						n,
						a,
						r
					]), l(e, a, n, r, p), l(a, t, n, r, m);
				} else {
					let a = n + f * h;
					i.push([
						e,
						a,
						t,
						a
					]), l(e, t, n, a, p), l(e, t, a, r, m);
				}
			};
			l(0, e, 0, t, r * 7919 + 13);
			let u = [];
			for (let e of i) e[0] === e[2] ? u.push(B(e[0] - .7, e[1], e[2] - .7, e[3]), B(e[0] + .7, e[1], e[2] + .7, e[3])) : u.push(B(e[0], e[1] - .7, e[2], e[3] - .7), B(e[0], e[1] + .7, e[2], e[3] + .7));
			return a.forEach((e, t) => {
				if (t % 5 != 2 && t % 7 != 4) return;
				let [n, r, i, a] = [
					e.c[0] + .7,
					e.c[1] - .7,
					e.c[2] + .7,
					e.c[3] - .7
				], o = t % 5 == 2 ? .6 : 1.3, s = Math.floor((a - i) / o);
				for (let e = 1; e <= s; e++) u.push(B(n, i + e * o, r, i + e * o));
			}), u;
		}
	},
	riley: {
		pas: 2.8,
		gen: (e, t, n) => {
			let r = 2.2, i = 7 / 6, a = Math.ceil(e / i), o = [];
			for (let t = 0; t <= a; t++) {
				let n = t % 6, a = n === 0 || n === 3 ? 0 : n < 3 ? .8660254 : -.8660254;
				o.push(r * (.15 + .85 * (.5 - .5 * Math.cos(xa * t * i / (e / 2)))) * a);
			}
			let s = Math.max(1, Math.floor((t - 2 * r) / n)), c = [];
			for (let n = 0; n <= s; n++) {
				let a = r + n * (t - 2 * r) / s;
				c.push(o.map((t, n) => [Math.min(e, n * i), a - t]));
			}
			return c;
		}
	},
	albers: {
		pas: 8,
		gen: (e, t, n) => {
			let r = Math.max(1, Math.round(t / n)), i = t / r, a = Math.max(1, Math.round(e / i)), o = e / a, s = [];
			for (let e = 0; e < r; e++) for (let t = 0; t < a; t++) {
				let n = t * o, r = e * i;
				for (let a = 0; a < 3; a++) (e + t) % 2 == 0 ? s.push(B(n + .8, r + i * (a + .5) / 3, n + o - .8, r + i * (a + .5) / 3)) : s.push(B(n + o * (a + .5) / 3, r + .8, n + o * (a + .5) / 3, r + i - .8));
			}
			return s;
		}
	},
	chevrons: {
		pas: 8,
		gen: (e, t, n) => {
			let r = [], i = n / 2;
			for (let a = -i; a <= t + i; a += i) {
				let t = [];
				for (let r = -n, o = 0; r <= e + n; r += n, o++) t.push([r, a + (o % 2 ? i : 0)]);
				r.push(t);
			}
			return r;
		}
	},
	hongrie: {
		pas: 8,
		gen: (e, t, n) => {
			let r = [], i = n / 2;
			for (let a = 0, o = 0; o < e; a++, o += n) {
				let s = Math.min(e, o + n);
				for (let e = -n; e <= t + n; e += i) r.push(a % 2 ? B(o, e + n, s, e) : B(o, e, s, e + n));
				o > 0 && r.push(B(o, 0, o, t));
			}
			return r;
		}
	},
	losanges: {
		pas: 12,
		gen: (e, t, n) => {
			let r = [], i = n;
			for (let n = -t / 2 - i; n <= e + i; n += i) r.push(B(n, 0, n + t / 2, t)), r.push(B(n + t / 2, 0, n, t));
			for (let n = -1; n * i <= e + i; n++) for (let e = -1; e * i * 2 / 2 <= t + i; e++) {
				let t = n * i + (e % 2 ? i / 2 : 0), a = e * i * 2 / 2;
				r.push(B(t - .9, a, t + .9, a), B(t, a - .9, t, a + .9));
			}
			return r;
		}
	},
	treillis: {
		pas: 10,
		gen: (e, t, n) => {
			let r = [];
			for (let i = -t - n; i <= e + n; i += n) for (let e of [-.6, .6]) r.push(B(i + e, 0, i + e + t, t)), r.push(B(i + e + t, 0, i + e, t));
			return r;
		}
	},
	ecailles: {
		pas: 10,
		gen: (e, t, n) => {
			let r = n / 2, i = [];
			for (let a = 0, o = 0; o <= t + r; a++, o += r) for (let t = (a % 2 ? r : 0) - n; t <= e + n; t += n) i.push(Sa(t, o, r, 0, Math.PI, 12));
			return i;
		}
	},
	seigaiha: {
		pas: 12,
		gen: (e, t, n) => {
			let r = n, i = [], a = [];
			for (let n = 0, i = t + r / 2; i >= -r / 2; n++, i -= r / 2) {
				let t = [];
				for (let i = (n % 2 ? r : 0) - 2 * r; i <= e + 2 * r; i += 2 * r) t.push(i);
				a.push({
					y: i,
					xs: t
				});
			}
			let o = (e, t) => {
				for (let n of [t - 1, t - 2]) {
					let t = a[n];
					if (!(!t || e[1] > t.y)) {
						for (let n of t.xs) if ((e[0] - n) ** 2 + (e[1] - t.y) ** 2 < r * r * .998) return !0;
					}
				}
				return !1;
			};
			return a.forEach((e, t) => {
				for (let n of e.xs) for (let a of [
					1,
					.75,
					.5,
					.25
				]) {
					let s = [];
					for (let c of Sa(n, e.y, a * r, Math.PI, xa, 32)) o(c, t) ? (s.length > 1 && i.push(s), s = []) : s.push(c);
					s.length > 1 && i.push(s);
				}
			}), i;
		}
	},
	grecque: {
		pas: 4,
		gen: (e, t, n) => {
			let r = n, i = 6 * r, a = [], o = Math.max(1, Math.floor((t + r) / i));
			for (let n = 0, s = (t - o * i + r) / 2 + r; n < o; n++, s += i) {
				a.push(B(0, s - r * .5, e, s - r * .5), B(0, s + 4.5 * r, e, s + 4.5 * r));
				let t = [];
				for (let n = -4 * r; n <= e + 4 * r; n += 4 * r) t.push([n, s + 4 * r], [n, s], [n + 3 * r, s], [n + 3 * r, s + 2 * r], [n + r, s + 2 * r], [n + r, s + 4 * r]);
				a.push(t);
			}
			return a;
		}
	},
	hexagones: {
		pas: 7,
		gen: (e, t, n) => {
			let r = n, i = Math.sqrt(3) * r, a = [];
			for (let n = -1, o = -r; o <= t + 2 * r; n++, o += 1.5 * r) for (let t = (n % 2 ? i / 2 : 0) - i; t <= e + i; t += i) {
				let e = (e) => [t + r * Math.cos(e), o + r * Math.sin(e)];
				a.push([
					e(Math.PI / 6),
					e(Math.PI / 2),
					e(5 * Math.PI / 6),
					e(7 * Math.PI / 6)
				]);
			}
			return a;
		}
	},
	briques: {
		pas: 6,
		gen: (e, t, n) => {
			let r = n, i = 2.5 * n, a = [];
			for (let n = 0, o = 0; o < t; n++, o += r) {
				o > 0 && a.push(B(0, o, e, o));
				for (let s = n % 2 ? i / 2 : i; s < e; s += i) a.push(B(s, o, s, Math.min(t, o + r)));
			}
			return a;
		}
	},
	pois: {
		pas: 7,
		gen: (e, t, n) => {
			let r = Math.max(.6, n * .18), i = [];
			for (let a = 0, o = n / 2; o <= t; a++, o += n * Math.sqrt(3) / 2) for (let s = a % 2 ? n : n / 2; s <= e - r; s += n) o - r >= 0 && o + r <= t && s - r >= 0 && i.push(Ca(s, o, r, 10));
			return i;
		}
	},
	ogives: {
		pas: 12,
		gen: (e, t, n) => {
			let r = n / 2, i = 1.6 * n, a = [], o = Math.max(8, Math.ceil(t / 1.2));
			for (let s = -n; s <= e + n; s += n) for (let e of [1, -1]) {
				let n = [];
				for (let a = 0; a <= o; a++) {
					let c = t * a / o;
					n.push([s + e * r * Math.sin(Math.PI * c / i), c]);
				}
				a.push(n);
			}
			return a;
		}
	},
	tricot: {
		pas: 5,
		gen: (e, t, n) => {
			let r = n, i = .8 * n, a = [], o = (e, t, n) => {
				let a = [];
				for (let o = 0; o <= 6; o++) {
					let s = o / 6;
					a.push([e + r / 2 * n * (1 - s) * (.55 + .45 * Math.cos(Math.PI * s * .5)), t + i * 1.25 * s - .25 * i * Math.sin(Math.PI * s)]);
				}
				return a;
			};
			for (let n = 0; n <= t; n += i) for (let t = r / 2; t <= e; t += r) a.push(o(t - .25, n, -1), o(t + .25, n, 1));
			return a;
		}
	},
	croix: {
		pas: 6,
		gen: (e, t, n) => {
			let r = n * .28, i = [];
			for (let a = 0, o = n / 2; o <= t; a++, o += n / 2) for (let t = a % 2 ? n : n / 2; t <= e; t += n) i.push(B(t - r, o - r, t + r, o + r), B(t - r, o + r, t + r, o - r));
			return i;
		}
	}
};
function Ea(e, t, n, r, i, a) {
	let o = t[0] - e[0], s = t[1] - e[1], c = 0, l = 1;
	for (let [t, u] of [
		[-o, e[0] - n],
		[o, i - e[0]],
		[-s, e[1] - r],
		[s, a - e[1]]
	]) if (t === 0) {
		if (u < 0) return null;
	} else {
		let e = u / t;
		if (t < 0 ? c = Math.max(c, e) : l = Math.min(l, e), c > l) return null;
	}
	return [c, l];
}
var Da = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n];
function Oa(e, t, n, r, i) {
	let a = [];
	for (let o of e) {
		let e = [];
		for (let s = 1; s < o.length; s++) {
			let c = o[s - 1], l = o[s], u = Ea(c, l, t, n, r, i);
			if (!u) {
				e.length > 1 && a.push(e), e = [];
				continue;
			}
			let d = Da(c, l, u[0]), f = Da(c, l, u[1]);
			(u[0] > 0 || !e.length) && (e.length > 1 && a.push(e), e = [d]), e.push(f), u[1] < 1 && (e.length > 1 && a.push(e), e = []);
		}
		e.length > 1 && a.push(e);
	}
	return a.filter((e) => ka(e) > .3);
}
function ka(e) {
	let t = 0;
	for (let n = 1; n < e.length; n++) t += Math.hypot(e[n][0] - e[n - 1][0], e[n][1] - e[n - 1][1]);
	return t;
}
function Aa(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
function ja(e, t) {
	return Fa(e, t, !0);
}
function Ma(e, t) {
	return Fa(e, t, !1);
}
function Na(e, t, n, r = 48) {
	return Array.from({ length: r }, (i, a) => [e + n * Math.cos(xa * a / r), t + n * Math.sin(xa * a / r)]);
}
function Pa(e, t, n, r, i) {
	let a = Math.max(0, Math.min(i, n / 2, r / 2));
	if (!a) return [
		[e, t],
		[e + n, t],
		[e + n, t + r],
		[e, t + r]
	];
	let o = [], s = [
		[
			e + n - a,
			t + a,
			-Math.PI / 2
		],
		[
			e + n - a,
			t + r - a,
			0
		],
		[
			e + a,
			t + r - a,
			Math.PI / 2
		],
		[
			e + a,
			t + a,
			Math.PI
		]
	];
	for (let [e, t, n] of s) for (let r = 0; r <= 6; r++) o.push([e + a * Math.cos(n + Math.PI / 2 * (r / 6)), t + a * Math.sin(n + Math.PI / 2 * (r / 6))]);
	return o;
}
function Fa(e, t, n) {
	let r = [], i = t.length;
	for (let a of e) {
		let e = [];
		for (let o = 1; o < a.length; o++) {
			let s = a[o - 1], c = a[o], l = [0, 1], u = c[0] - s[0], d = c[1] - s[1];
			for (let e = 0; e < i; e++) {
				let n = t[e], r = t[(e + 1) % i], a = r[0] - n[0], o = r[1] - n[1], c = u * o - d * a;
				if (Math.abs(c) < 1e-12) continue;
				let f = ((n[0] - s[0]) * o - (n[1] - s[1]) * a) / c, p = ((n[0] - s[0]) * d - (n[1] - s[1]) * u) / c;
				f > 0 && f < 1 && p >= 0 && p <= 1 && l.push(f);
			}
			l.sort((e, t) => e - t);
			for (let i = 1; i < l.length; i++) {
				if (l[i] - l[i - 1] < 1e-9) continue;
				let a = Da(s, c, l[i - 1]), o = Da(s, c, l[i]);
				if (Aa(Da(s, c, (l[i - 1] + l[i]) / 2), t) === n) {
					if (!e.length) e = [a];
					else {
						let t = e[e.length - 1];
						Math.hypot(t[0] - a[0], t[1] - a[1]) > 1e-6 && (e.length > 1 && r.push(e), e = [a]);
					}
					e.push(o);
				} else e.length && (e.length > 1 && r.push(e), e = []);
			}
		}
		e.length > 1 && r.push(e);
	}
	return r.filter((e) => ka(e) > .3);
}
function Ia(e) {
	let t = String(e ?? "").trim().toLowerCase();
	return t in Ta || ua(t) ? t : "deco";
}
function La(e) {
	let t = Ia(e);
	return ua(t) ? la[t].pas : Ta[t].pas;
}
var Ra = (e) => ua(Ia(e)) && !za(e), za = (e) => e === "aucun" || e === "non" || e === "";
function Ba(e, t, n, r = {}) {
	if (za(e) || !(t > 1) || !(n > 1) || ua(Ia(e))) return [];
	let i = Ta[Ia(e)], a = Number.isFinite(r.pas) && r.pas > 0 ? Math.max(1, Math.min(80, r.pas)) : i.pas, o = Number.isFinite(r.seed) ? Math.floor(Math.abs(r.seed)) % 1e6 : 1;
	return Oa(i.gen(t, n, a, o), 0, 0, t, n).map((e) => e.map(([e, t]) => [Ha(e), Ha(t)]));
}
function Va(e, t, n = {}) {
	if (t.length < 3) return [];
	let r = t.map((e) => e[0]), i = t.map((e) => e[1]), a = Math.min(...r), o = Math.min(...i);
	return ja(Ba(e, Math.max(...r) - a, Math.max(...i) - o, n).map((e) => e.map(([e, t]) => [e + a, t + o])), t).map((e) => e.map(([e, t]) => [Ha(e), Ha(t)]));
}
var Ha = (e) => Math.round(e * 100) / 100;
function Ua(e, t, n = {}, r = []) {
	return !Ra(e) || t.length < 3 ? [] : va(Ia(e), t, n, r);
}
var Wa = (e) => ya(e), V = Math.PI * 2, Ga = (e, t, n) => e < t ? t : e > n ? n : e;
function Ka(e) {
	let t = oi(e * 7919 + 13), n = /* @__PURE__ */ new Uint8Array(512), r = Array.from({ length: 256 }, (e, t) => t);
	for (let e = 255; e > 0; e--) {
		let n = Math.floor(t() * (e + 1));
		[r[e], r[n]] = [r[n], r[e]];
	}
	for (let e = 0; e < 512; e++) n[e] = r[e & 255];
	let i = (e, t, n) => {
		let r = e / 256 * V;
		return Math.cos(r) * t + Math.sin(r) * n;
	}, a = (e) => e * e * e * (e * (e * 6 - 15) + 10);
	return (e, t) => {
		let r = Math.floor(e), o = Math.floor(t), s = e - r, c = t - o, l = r & 255, u = o & 255, d = i(n[l + n[u]], s, c), f = i(n[l + 1 + n[u]], s - 1, c), p = i(n[l + n[u + 1]], s, c - 1), m = i(n[l + 1 + n[u + 1]], s - 1, c - 1), h = a(s), g = a(c);
		return (d * (1 - h) + f * h) * (1 - g) + (p * (1 - h) + m * h) * g;
	};
}
function qa(e, t, n, r = 0) {
	let i = Infinity, a = Infinity, o = -Infinity, s = -Infinity;
	for (let t of e) for (let [e, n] of t) e < i && (i = e), e > o && (o = e), n < a && (a = n), n > s && (s = n);
	if (!(o >= i)) return [];
	let c = Math.max(o - i, 1e-9), l = Math.max(s - a, 1e-9), u = Math.min((t - 2 * r) / c, (n - 2 * r) / l), d = (t - c * u) / 2 - i * u, f = (n - l * u) / 2 - a * u;
	return e.map((e) => e.map(([e, t]) => [e * u + d, t * u + f]));
}
function Ja(e, t, n, r) {
	let i = (e) => (e[0] - t) ** 2 + (e[1] - n) ** 2 <= r * r, a = [];
	for (let o of e) {
		let e = [];
		for (let s = 0; s < o.length; s++) {
			let c = o[s];
			i(c) ? (!e.length && s > 0 && e.push(Xa(o[s - 1], c, t, n, r)), e.push(c)) : e.length && (e.push(Xa(c, o[s - 1], t, n, r)), e.length >= 2 && a.push(e), e = []);
		}
		e.length >= 2 && a.push(e);
	}
	return a;
}
function Ya(e, t, n, r, i) {
	let a = (e) => e[0] >= t && e[0] <= r && e[1] >= n && e[1] <= i, o = (e, t) => {
		let n = e, r = t;
		for (let e = 0; e < 24; e++) {
			let e = [(n[0] + r[0]) / 2, (n[1] + r[1]) / 2];
			a(e) ? r = e : n = e;
		}
		return r;
	}, s = [];
	for (let t of e) {
		let e = [];
		for (let n = 0; n < t.length; n++) {
			let r = t[n];
			a(r) ? (!e.length && n > 0 && e.push(o(t[n - 1], r)), e.push(r)) : e.length && (e.push(o(r, t[n - 1])), e.length >= 2 && s.push(e), e = []);
		}
		e.length >= 2 && s.push(e);
	}
	return s;
}
function Xa(e, t, n, r, i) {
	let a = e[0] - t[0], o = e[1] - t[1], s = t[0] - n, c = t[1] - r, l = a * a + o * o, u = 2 * (s * a + c * o), d = s * s + c * c - i * i, f = (-u + Math.sqrt(Math.max(0, u * u - 4 * l * d))) / (2 * l || 1);
	return [t[0] + a * Ga(f, 0, 1), t[1] + o * Ga(f, 0, 1)];
}
function Za(e) {
	let t = oi(e.seed), n = [], r = 0, i = (a, o, s, c, l) => {
		if (l > e.depth || r > 6e4) return;
		let u = Math.max(2, Math.round(4 + c / 2)), d = (t() * 2 - 1) * (e.bend / 100) * 1.2 / u, f = e.gravity / 100 * 1.1 * (l + 1) / Math.max(1, e.depth + 1) / u, p = [[a, o]], m = s, h = a, g = o;
		for (let e = 1; e <= u; e++) m += d + f * Math.cos(m), h += Math.cos(m) * c / u, g += Math.sin(m) * c / u, p.push([h, g]);
		n.push(p), r += u;
		let _ = l === 0 ? Math.max(1, e.branches) : e.branches;
		for (let n = 0; n < _; n++) {
			let r = _ === 1 ? 0 : (n / (_ - 1) - .5) * 2 * e.angle * (1 + e.spread * .01 * (_ - 2) * .5), a = (t() * 2 - 1) * e.jitter * .01 * e.angle, o = m + (r + a) * Math.PI / 180, s = c * e.ratio * (1 - e.jitter * .002 * t());
			i(h, g, o, s * (1 - e.taper * .003 * Math.abs(r) / Math.max(e.angle, 1)), l + 1);
		}
	};
	return i(0, 0, -Math.PI / 2, 30, 0), n;
}
function Qa(e) {
	let t = oi(e.seed), n = [];
	for (let r = 0; r < e.attractors; r++) {
		let r = t() * V, i = Math.sqrt(t());
		e.shape === 2 ? n.push([t() * 100 - 50, t() * 100 - 50]) : e.shape === 1 ? n.push([Math.cos(r) * 50 * i, -Math.abs(Math.sin(r)) * 50 * i - 5]) : n.push([Math.cos(r) * 50 * i, Math.sin(r) * 50 * i]);
	}
	let r = [];
	for (let t = 0; t < Math.max(1, e.seeds); t++) {
		let n = t / Math.max(1, e.seeds) * V;
		r.push(e.shape === 1 ? {
			x: (t - (e.seeds - 1) / 2) * (80 / Math.max(1, e.seeds)),
			y: 0,
			parent: -1
		} : e.seeds === 1 ? {
			x: 0,
			y: 0,
			parent: -1
		} : {
			x: Math.cos(n) * 45,
			y: Math.sin(n) * 45,
			parent: -1
		});
	}
	let i = n.map(() => !0);
	for (let t = 0; t < 400 && r.length < 6e3; t++) {
		let t = /* @__PURE__ */ new Map(), a = !1;
		for (let o = 0; o < n.length; o++) {
			if (!i[o]) continue;
			let s = -1, c = e.reach * e.reach;
			for (let t = 0; t < r.length; t++) {
				let a = n[o][0] - r[t].x, l = n[o][1] - r[t].y, u = a * a + l * l;
				if (u < e.kill * e.kill) {
					i[o] = !1, s = -1;
					break;
				}
				u < c && (c = u, s = t);
			}
			if (s < 0) continue;
			a = !0;
			let l = Math.sqrt(c) || 1, u = t.get(s) ?? [
				0,
				0,
				0
			];
			u[0] += (n[o][0] - r[s].x) / l, u[1] += (n[o][1] - r[s].y) / l, u[2]++, t.set(s, u);
		}
		if (!a) break;
		for (let [n, [i, a]] of t) {
			let t = Math.hypot(i, a) || 1;
			r.push({
				x: r[n].x + i / t * e.step,
				y: r[n].y + a / t * e.step,
				parent: n
			});
		}
	}
	return r.filter((e) => e.parent >= 0).map((e) => [[r[e.parent].x, r[e.parent].y], [e.x, e.y]]);
}
function $a(e) {
	let t = e.ring, n = Math.min(e.wheel, t - 1), r = e.pen * n, i = n / eo(t, n), a = Math.min(4e4, Math.round(i * 360)), o = [];
	for (let s = 0; s < Math.max(1, e.layers); s++) {
		let c = s * e.turnLayers * Math.PI / 180 / Math.max(1, e.layers), l = [];
		for (let o = 0; o <= a; o++) {
			let s = o / a * V * i, u, d;
			e.outside ? (u = (t + n) * Math.cos(s) - r * Math.cos((t + n) / n * s), d = (t + n) * Math.sin(s) - r * Math.sin((t + n) / n * s)) : (u = (t - n) * Math.cos(s) + r * Math.cos((t - n) / n * s), d = (t - n) * Math.sin(s) - r * Math.sin((t - n) / n * s)), l.push([u * Math.cos(c) - d * Math.sin(c), u * Math.sin(c) + d * Math.cos(c)]);
		}
		o.push(l);
	}
	return o;
}
function eo(e, t) {
	for (e = Math.round(Math.abs(e)), t = Math.round(Math.abs(t)); t;) [e, t] = [t, e % t];
	return e || 1;
}
function to(e) {
	let t = [], n = Math.max(180, e.waves * 24);
	for (let r = 0; r < e.rings; r++) {
		let i = e.inner + (100 - e.inner) * (r + .5) / e.rings, a = r * e.phase * Math.PI / 180, o = [];
		for (let t = 0; t <= n; t++) {
			let r = t / n * V, s = i + e.amp * Math.sin(e.waves * r + a) + e.amp * .35 * Math.sin((e.waves * 2 + e.twist) * r - a);
			o.push([s * Math.cos(r), s * Math.sin(r)]);
		}
		t.push(o);
	}
	return t;
}
function no(e) {
	let t = [], n = (t, n, r, i) => {
		let a = [];
		for (let t = 0; t <= 28; t++) {
			let o = t / 28, s = n + (r - n) * o, c = Math.sin(Math.PI * o) ** (e.heart ? .6 : 1) * i;
			a.push([s, c]);
		}
		for (let t = 27; t >= 1; t--) {
			let o = t / 28, s = n + (r - n) * o, c = Math.sin(Math.PI * o) ** (e.heart ? .6 : 1) * i;
			a.push([s, -c]);
		}
		return a.push(a[0]), a.map(([e, n]) => [e * Math.cos(t) - n * Math.sin(t), e * Math.sin(t) + n * Math.cos(t)]);
	};
	for (let r = 0; r < e.layers; r++) {
		let i = e.inner + (100 - e.inner) * r / e.layers * .8, a = e.inner + (100 - e.inner) * (r + 1) / e.layers, o = a * Math.PI / e.petals * (e.width / 100), s = r % 2 ? e.offset / 100 * (Math.PI / e.petals) * 2 : 0;
		for (let r = 0; r < e.petals; r++) t.push(n(r / e.petals * V + s, i * .9, a, o));
	}
	let r = [];
	for (let t = 0; t <= 72; t++) r.push([Math.cos(t / 72 * V) * e.inner * .9, Math.sin(t / 72 * V) * e.inner * .9]);
	return e.inner > 2 && t.push(r), t;
}
function ro(e) {
	let t = oi(e.seed), n = [], r = (e, t, n) => {
		let r = [];
		for (let i = 0; i <= 12; i++) {
			let a = n + i / 12 * (Math.PI / 2);
			r.push([e + Math.cos(a) * .5, t + Math.sin(a) * .5]);
		}
		return r;
	};
	for (let i = 0; i < e.rows; i++) for (let a = 0; a < e.cols; a++) {
		let o = t() < .5;
		e.style === 0 ? o ? (n.push(r(a, i, 0)), n.push(r(a + 1, i + 1, Math.PI))) : (n.push(r(a + 1, i, Math.PI / 2)), n.push(r(a, i + 1, -Math.PI / 2))) : e.style === 1 ? n.push(o ? [[a, i], [a + 1, i + 1]] : [[a + 1, i], [a, i + 1]]) : o ? n.push([[a + .5, i], [a + .5, i + 1]]) : n.push([[a, i + .5], [a + 1, i + .5]]);
	}
	return n;
}
function io(e) {
	let t = oi(e.seed), n = e.cols, r = e.rows, i = new Uint8Array(n * r), a = new Uint8Array(n * r).fill(1), o = new Uint8Array(n * r).fill(1), s = [0];
	for (i[0] = 1; s.length;) {
		let e = s[s.length - 1], c = e % n, l = Math.floor(e / n), u = [];
		if (c > 0 && !i[e - 1] && u.push([e - 1, 0]), c < n - 1 && !i[e + 1] && u.push([e + 1, 1]), l > 0 && !i[e - n] && u.push([e - n, 2]), l < r - 1 && !i[e + n] && u.push([e + n, 3]), !u.length) {
			s.pop();
			continue;
		}
		let [d, f] = u[Math.floor(t() * u.length)];
		f === 0 ? a[d] = 0 : f === 1 ? a[e] = 0 : f === 2 ? o[d] = 0 : o[e] = 0, i[d] = 1, s.push(d);
	}
	let c = [];
	c.push([
		[1, 0],
		[n, 0],
		[n, r - 1]
	]), c.push([
		[n - 1, r],
		[0, r],
		[0, 1]
	]);
	for (let e = 0; e < r; e++) for (let t = 0; t < n; t++) {
		let i = e * n + t;
		t < n - 1 && a[i] && c.push([[t + 1, e], [t + 1, e + 1]]), e < r - 1 && o[i] && c.push([[t, e + 1], [t + 1, e + 1]]);
	}
	return c;
}
function ao(e) {
	let t = Ka(e.seed), n = (n, r) => t(n / e.scale, r / e.scale) * Math.PI * (1 + e.swirl / 50) + e.swirl / 100 * Math.atan2(r - e.h / 2, n - e.w / 2), r = e.sep / 2, i = Math.ceil(e.w / r) + 1, a = Math.ceil(e.h / r) + 1, o = Array.from({ length: i * a }, () => []), s = (e, t) => {
		let n = Math.floor(e[0] / r), s = Math.floor(e[1] / r);
		for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) {
			let l = n + r, u = s + c;
			if (!(l < 0 || u < 0 || l >= i || u >= a)) {
				for (let n of o[u * i + l]) if ((n[0] - e[0]) ** 2 + (n[1] - e[1]) ** 2 < t * t) return !1;
			}
		}
		return !0;
	}, c = (e) => {
		let t = Math.floor(e[0] / r), n = Math.floor(e[1] / r);
		t >= 0 && n >= 0 && t < i && n < a && o[n * i + t].push(e);
	}, l = (t) => t[0] >= 0 && t[1] >= 0 && t[0] <= e.w && t[1] <= e.h, u = Math.max(.2, e.sep / 4), d = (t) => {
		if (!l(t) || !s(t, e.sep)) return null;
		let r = (r) => {
			let i = [], a = t;
			for (let t = 0; t < e.maxLen / u / 2; t++) {
				let t = n(a[0], a[1]), o = [a[0] + Math.cos(t) * u * r, a[1] + Math.sin(t) * u * r];
				if (!l(o) || !s(o, e.sep * .5)) break;
				i.push(o), a = o;
			}
			return i;
		}, i = [
			...r(-1).reverse(),
			t,
			...r(1)
		];
		if (i.length < 4) return null;
		for (let e of i) c(e);
		return i;
	}, f = [], p = [], m = d([e.w / 2, e.h / 2]);
	for (m && (f.push(m), p.push(...m)); p.length && f.length < 4e3;) {
		let t = p.shift(), r = n(t[0], t[1]) + Math.PI / 2;
		for (let n of [1, -1]) {
			let i = d([t[0] + Math.cos(r) * e.sep * n, t[1] + Math.sin(r) * e.sep * n]);
			if (i) {
				f.push(i);
				for (let e = 0; e < i.length; e += 2) p.push(i[e]);
			}
		}
	}
	for (let t = e.sep / 2; t < e.h; t += e.sep * 2) for (let n = e.sep / 2; n < e.w; n += e.sep * 2) {
		let e = d([n, t]);
		e && f.push(e);
	}
	return f;
}
function oo(e) {
	let t = oi(e.seed), n = [
		t() * V,
		t() * V + e.phase * Math.PI / 180,
		t() * V,
		t() * V
	], r = [], i = Math.min(2e4, Math.round(e.length * 120)), a = e.damping * 4e-4;
	for (let t = 0; t < i; t++) {
		let i = t * .02, o = Math.exp(-a * i);
		r.push([(Math.sin(e.f1 * i + n[0]) + Math.sin(e.f2 * i + n[1])) * o * 50, (Math.sin(e.f3 * i + n[2]) + Math.sin(e.f4 * i + n[3])) * o * 50]);
	}
	return [r];
}
function so(e) {
	let t = Ka(e.seed), n = [], r = (/* @__PURE__ */ new Float32Array(241)).fill(Infinity);
	for (let i = e.lines - 1; i >= 0; i--) {
		let a = e.h * (i + 1) / (e.lines + 1), o = [];
		for (let s = 0; s <= 240; s++) {
			let c = e.w * s / 240, l = 1 - Math.min(1, Math.abs(c - e.w / 2) / (e.w * .35)), u = a - (t(c / e.scale, i * .35) * .5 + .5) * (.25 + e.peak / 100 * l * l * 2) * e.amp;
			u < r[s] ? (o.push([c, u]), r[s] = u) : o.length && (o.length >= 2 && n.push(o), o = []);
		}
		o.length >= 2 && n.push(o);
	}
	return n;
}
var co = [
	"Cercle",
	"Polygone",
	"Étoile",
	"Pétale",
	"Goutte",
	"Cœur",
	"Croix",
	"Vague"
], lo = [
	"Grille",
	"Quinconce",
	"Hexagones",
	"Rotation (rosace)",
	"Miroir",
	"Anneaux"
];
function uo(e, t, n) {
	let r = (e, t = 96) => Array.from({ length: t + 1 }, (n, r) => e(r / t * V));
	switch (e) {
		case 0: return [r((e) => [Math.cos(e), Math.sin(e)])];
		case 1: return [r((e) => {
			let n = Math.round(e / V * t) % t / t * V - Math.PI / 2;
			return [Math.cos(n), Math.sin(n)];
		}, t)];
		case 2: {
			let e = [];
			for (let r = 0; r <= t * 2; r++) {
				let i = r / (t * 2) * V - Math.PI / 2, a = r % 2 ? n : 1;
				e.push([Math.cos(i) * a, Math.sin(i) * a]);
			}
			return [e];
		}
		case 3: return [r((e) => {
			let t = Math.sin(e / 2);
			return [Math.cos(e) * .5 * (1 + n) + 0, Math.sin(e) * t * t * .9];
		})];
		case 4: return [r((e) => [Math.sin(e) * (1 - Math.cos(e)) * .5 * (.6 + n), -Math.cos(e)])];
		case 5: return [r((e) => [Math.sin(e) ** 3, -(13 * Math.cos(e) - 5 * Math.cos(2 * e) - 2 * Math.cos(3 * e) - Math.cos(4 * e)) / 16])];
		case 6: return [[[-1, 0], [1, 0]], [[0, -1], [0, 1]]];
		default: return [Array.from({ length: 49 }, (e, r) => [-1 + r / 48 * 2, Math.sin(r / 48 * V * Math.max(1, t / 2)) * n * .8])];
	}
}
function fo(e) {
	let t = [];
	for (let n = 0; n < Math.max(1, e.nested); n++) {
		let r = 1 - n / Math.max(1, e.nested);
		for (let n of uo(e.shape, e.sides, e.inner)) t.push(n.map(([e, t]) => [e * r, t * r]));
	}
	let n = [], r = (r, i, a, o, s = !1) => {
		let c = o * Math.PI / 180, l = Math.cos(c), u = Math.sin(c), d = e.size / 2 * a;
		for (let e of t) n.push(e.map(([e, t]) => {
			let n = s ? -e : e;
			return [r + (n * l - t * u) * d, i + (n * u + t * l) * d];
		}));
	}, i = e.size + e.gapX, a = e.size + e.gapY, o = Math.max(1, Math.floor((e.w + e.gapX) / i)), s = Math.max(1, Math.floor((e.h + e.gapY) / a)), c = (t) => Math.max(.05, 1 + e.scaleStep / 100 * t);
	switch (e.repeat) {
		case 0:
		case 1:
		case 4:
			for (let t = 0; t < s; t++) for (let n = 0; n < o; n++) {
				let l = e.repeat === 1 && t % 2 ? i / 2 : 0;
				if (e.repeat === 1 && t % 2 && n === o - 1) continue;
				let u = (e.w - (o - 1) * i) / 2, d = (e.h - (s - 1) * a) / 2, f = e.repeat === 4 && (n + t) % 2 == 1;
				r(u + n * i + l, d + t * a, c(n + t), e.rotate + e.rotStep * (n + t), f);
			}
			break;
		case 2: {
			let t = i, n = a * Math.sqrt(3) / 2, o = Math.max(1, Math.floor(e.w / t)), s = Math.max(1, Math.floor(e.h / n));
			for (let i = 0; i < s; i++) for (let a = 0; a < o - i % 2; a++) r((e.w - (o - 1) * t) / 2 + a * t + (i % 2 ? t / 2 : 0), (e.h - (s - 1) * n) / 2 + i * n, c(a + i), e.rotate + e.rotStep * (a + i));
			break;
		}
		case 3: {
			let t = Math.min(e.w, e.h) / 2 - e.size / 2;
			for (let n = 0; n < e.count; n++) {
				let i = n / e.count * 360, a = i * Math.PI / 180;
				r(e.w / 2 + Math.cos(a) * t * .6, e.h / 2 + Math.sin(a) * t * .6, c(n), i + e.rotate + e.rotStep * n);
			}
			break;
		}
		default: {
			let t = Math.min(e.w, e.h) / 2 - e.size / 2;
			for (let n = 0; n < Math.max(1, e.rings); n++) {
				let a = e.rings === 1 ? t : t * (n + 1) / e.rings, o = Math.max(3, Math.round(V * a / i));
				for (let t = 0; t < o; t++) {
					let i = t / o * 360 + (n % 2 ? 180 / o : 0), s = i * Math.PI / 180;
					r(e.w / 2 + Math.cos(s) * a, e.h / 2 + Math.sin(s) * a, c(n), i + e.rotate + e.rotStep * n);
				}
			}
		}
	}
	return n;
}
var po = [
	"Rectangles (coupes)",
	"Quadrillage (quadtree)",
	"Triangles",
	"Polygones (coupes libres)",
	"Cercles dans les cercles"
], mo = [
	"Aucun",
	"Contours concentriques",
	"Hachures",
	"Cercle inscrit",
	"Diagonales",
	"Au hasard"
], ho = (e) => {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += (e[r][0] + e[n][0]) * (e[r][1] - e[n][1]);
	return t / 2;
}, go = (e) => {
	let t = 0, n = 0;
	for (let r of e) t += r[0], n += r[1];
	return [t / e.length, n / e.length];
};
function _o(e, t, n) {
	let r = (e) => (e[0] - t[0]) * n[1] - (e[1] - t[1]) * n[0], i = [], a = [];
	for (let t = 0; t < e.length; t++) {
		let n = e[t], o = e[(t + 1) % e.length], s = r(n), c = r(o);
		if ((s >= 0 ? i : a).push(n), s > 0 && c < 0 || s < 0 && c > 0) {
			let e = s / (s - c), t = [n[0] + (o[0] - n[0]) * e, n[1] + (o[1] - n[1]) * e];
			i.push(t), a.push(t);
		}
	}
	return [vo(i), vo(a)];
}
function vo(e) {
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		(!e || Math.hypot(n[0] - e[0], n[1] - e[1]) > 1e-6) && t.push(n);
	}
	for (; t.length > 1 && Math.hypot(t[0][0] - t[t.length - 1][0], t[0][1] - t[t.length - 1][1]) <= 1e-6;) t.pop();
	return t;
}
function yo(e, t) {
	if (t <= 0) return e;
	let n = ho(e) > 0 ? 1 : -1, r = e.length, i = e.map((i, a) => {
		let o = e[(a + 1) % r], s = o[0] - i[0], c = o[1] - i[1], l = Math.hypot(s, c) || 1, u = -c / l * n, d = s / l * n;
		return {
			p: [i[0] - u * t, i[1] - d * t],
			d: [s, c]
		};
	}), a = [];
	for (let e = 0; e < r; e++) {
		let t = i[(e + r - 1) % r], n = i[e], o = t.d[0] * n.d[1] - t.d[1] * n.d[0];
		if (Math.abs(o) < 1e-12) {
			a.push(n.p);
			continue;
		}
		let s = ((n.p[0] - t.p[0]) * n.d[1] - (n.p[1] - t.p[1]) * n.d[0]) / o;
		a.push([t.p[0] + t.d[0] * s, t.p[1] + t.d[1] * s]);
	}
	return ho(a) * ho(e) > 0 && Math.abs(ho(a)) < Math.abs(ho(e)) ? a : null;
}
var bo = (e) => [...e, e[0]];
function xo(e, t, n) {
	let r = Math.cos(t), i = Math.sin(t), a = e.map(([e, t]) => -e * i + t * r), o = Math.min(...a), s = Math.max(...a), c = [], l = 0;
	for (let t = o + n / 2; t < s; t += n, l++) {
		let n = [];
		for (let r = 0; r < e.length; r++) {
			let i = e[r], o = e[(r + 1) % e.length], s = a[r], c = a[(r + 1) % e.length];
			if ((s - t) * (c - t) < 0) {
				let e = (t - s) / (c - s);
				n.push([i[0] + (o[0] - i[0]) * e, i[1] + (o[1] - i[1]) * e]);
			}
		}
		n.length >= 2 && c.push(l % 2 ? [n[0], n[1]] : [n[1], n[0]]);
	}
	return c;
}
function So(e, t, n, r) {
	t === 5 && (t = 1 + Math.floor(r() * 4));
	let i = [];
	if (t === 1) {
		let t = yo(e, n);
		for (let e = 0; t && e < 200; e++) i.push(bo(t)), t = yo(t, n);
	} else if (t === 2) i.push(...xo(e, Math.floor(r() * 4) * (Math.PI / 4), n));
	else if (t === 3) {
		let [t, r] = go(e), a = Infinity;
		for (let n = 0; n < e.length; n++) {
			let i = e[n], o = e[(n + 1) % e.length], s = o[0] - i[0], c = o[1] - i[1];
			a = Math.min(a, Math.abs((t - i[0]) * c - (r - i[1]) * s) / (Math.hypot(s, c) || 1));
		}
		for (let e = 0; a - e * n > n * .5 && e < 60; e++) {
			let o = a - e * n - n * .5;
			if (i.push(Array.from({ length: 65 }, (e, n) => [t + Math.cos(n / 64 * V) * o, r + Math.sin(n / 64 * V) * o])), e === 0 && n <= 0) break;
		}
	} else if (t === 4) {
		let [t, n] = go(e);
		for (let r of e) i.push([r, [t, n]]);
	}
	return i;
}
function Co(e) {
	let t = oi(e.seed), n = [], r = Math.max(.6, e.inset * 2 + .3), i = () => .5 + (t() * 2 - 1) * (e.ratio / 100) * .45, a = (r) => {
		e.leaf && n.push(...So(r, e.leaf, e.leafStep, t));
	}, o = (n) => n < e.minDepth || n < e.depth && t() * 100 < e.chance, s = (c, l) => {
		n.push(bo(c));
		let u = l > 0 ? yo(c, e.inset) : c;
		if (!u) return;
		u !== c && n.push(bo(u));
		let d = u.map((e) => e[0]), f = u.map((e) => e[1]), p = Math.max(...d) - Math.min(...d), m = Math.max(...f) - Math.min(...f);
		if (!o(l) || Math.min(p, m) < r * 2) return a(u);
		let h = [];
		if (e.mode === 0) {
			let e = p > m * 1.15 ? !0 : m > p * 1.15 ? !1 : t() < .5, n = Math.min(...d), r = Math.min(...f);
			h = _o(u, e ? [n + p * i(), 0] : [0, r + m * i()], e ? [0, 1] : [1, 0]);
		} else if (e.mode === 1) {
			let e = Math.min(...d), t = Math.min(...f), n = e + p * i(), r = t + m * i();
			for (let e of _o(u, [n, 0], [0, 1])) h.push(..._o(e, [0, r], [1, 0]));
		} else if (e.mode === 2) {
			if (u.length === 3 && e.children >= 4) {
				let [e, t, n] = u, r = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n], a = r(e, t, i()), o = r(t, n, i()), s = r(n, e, i());
				h = [
					[
						e,
						a,
						s
					],
					[
						a,
						t,
						o
					],
					[
						s,
						o,
						n
					],
					[
						a,
						o,
						s
					]
				];
			} else {
				let e = 0, t = -1;
				for (let n = 0; n < u.length; n++) {
					let r = u[n], i = u[(n + 1) % u.length], a = Math.hypot(i[0] - r[0], i[1] - r[1]);
					a > t && (t = a, e = n);
				}
				let n = u[e], r = u[(e + 1) % u.length], a = i(), o = [n[0] + (r[0] - n[0]) * a, n[1] + (r[1] - n[1]) * a], s = u.length === 3 ? u[(e + 2) % 3] : go(u);
				h = _o(u, o, [s[0] - o[0], s[1] - o[1]]);
			}
		} else {
			let n = u[0], r = u[1], a = -1;
			for (let e = 0; e < u.length; e++) for (let t = e + 1; t < u.length; t++) {
				let i = (u[e][0] - u[t][0]) ** 2 + (u[e][1] - u[t][1]) ** 2;
				i > a && (a = i, n = u[e], r = u[t]);
			}
			let o = i(), s = [n[0] + (r[0] - n[0]) * o, n[1] + (r[1] - n[1]) * o], c = Math.atan2(r[1] - n[1], r[0] - n[0]) + Math.PI / 2 + (t() * 2 - 1) * (e.ratio / 100) * (Math.PI / 4);
			h = _o(u, s, [Math.cos(c), Math.sin(c)]);
		}
		if (h = h.filter((e) => e.length >= 3 && Math.abs(ho(e)) > 1e-6), !h.length) return a(u);
		for (let e of h) s(e, l + 1);
	}, c = (i, s, l, u) => {
		let d = Math.max(24, Math.min(180, Math.round(l * 4)));
		n.push(Array.from({ length: d + 1 }, (e, t) => [i + Math.cos(t / d * V) * l, s + Math.sin(t / d * V) * l]));
		let f = l - e.inset;
		if (f < r || !o(u)) {
			e.leaf && f > 0 && a(Array.from({ length: 24 }, (e, t) => [i + Math.cos(t / 24 * V) * f, s + Math.sin(t / 24 * V) * f]));
			return;
		}
		let p = [], m = Math.max(2, e.children);
		for (let n = 0; n < m * 60 && p.length < m; n++) {
			let n = f * (.18 + .4 * t() * (1 - p.length / (m + 1))) * (1 - e.ratio / 100 * .3 * t()), r = t() * V, a = t() * (f - n), o = i + Math.cos(r) * a, c = s + Math.sin(r) * a;
			p.every(([t, r, i]) => Math.hypot(t - o, r - c) >= i + n + e.inset) && p.push([
				o,
				c,
				n
			]);
		}
		for (let [e, t, n] of p) c(e, t, n, u + 1);
	};
	if (e.mode === 4) c(e.w / 2, e.h / 2, Math.min(e.w, e.h) / 2 - .05, 0);
	else if (e.mode === 2) {
		let r = t() < .5, i = [0, 0], a = [e.w, 0], o = [e.w, e.h], c = [0, e.h];
		n.push(bo([
			i,
			a,
			o,
			c
		]));
		for (let e of r ? [[
			i,
			a,
			o
		], [
			i,
			o,
			c
		]] : [[
			i,
			a,
			c
		], [
			a,
			o,
			c
		]]) s(e, 1);
	} else s([
		[0, 0],
		[e.w, 0],
		[e.w, e.h],
		[0, e.h]
	], 0);
	return n;
}
// src/addons/grbl/patterns.ts
var wo = "#16130f", To = "#2563eb", Eo = "#e11d48", Do = [
	{
		id: "motifs",
		label: "Motifs gravés"
	},
	{
		id: "objets",
		label: "Objets découpés"
	},
	{
		id: "assemblages",
		label: "Boîtes et assemblages"
	},
	{
		id: "plaques",
		label: "Plaques"
	},
	{
		id: "essais",
		label: "Essais"
	}
], H = (e) => {
	let t = (Math.round(e * 100) / 100).toFixed(2).replace(/\.?0+$/, "");
	return t === "-0" ? "0" : t;
}, Oo = (e, t, n) => e < t ? t : e > n ? n : e, ko = (e, t, n) => `<svg xmlns="http://www.w3.org/2000/svg" width="${H(e)}mm" height="${H(t)}mm" viewBox="0 0 ${H(e)} ${H(t)}">${n}</svg>`, U = (e, t = Eo) => `<path d="${e}" fill="none" stroke="${t}" stroke-width="0.2"/>`, Ao = (e, t = "nonzero") => `<path d="${e}" fill="${wo}" fill-rule="${t}"/>`, jo = (e, t, n, r = Eo) => `<circle cx="${H(e)}" cy="${H(t)}" r="${H(n)}" fill="none" stroke="${r}" stroke-width="0.2"/>`, Mo = (e, t = !0) => "M" + e.map(([e, t]) => `${H(e)} ${H(t)}`).join(" L") + (t ? " Z" : "");
function No(e, t, n) {
	return `M${H(e)} ${H(t + n * .55)} C${H(e - n * .9)} ${H(t - n * .05)} ${H(e - n * .55)} ${H(t - n * .75)} ${H(e)} ${H(t - n * .35)} C${H(e + n * .55)} ${H(t - n * .75)} ${H(e + n * .9)} ${H(t - n * .05)} ${H(e)} ${H(t + n * .55)} Z`;
}
function Po(e, t, n, r, i = 5, a = -90) {
	let o = [];
	for (let s = 0; s < i * 2; s++) {
		let c = (a + s * 180 / i) * Math.PI / 180, l = s % 2 == 0 ? n : r;
		o.push([e + l * Math.cos(c), t + l * Math.sin(c)]);
	}
	return Mo(o);
}
var Fo = (e, t, n) => `M${H(e - n)} ${H(t)} A${H(n)} ${H(n)} 0 1 0 ${H(e + n)} ${H(t)} A${H(n)} ${H(n)} 0 1 0 ${H(e - n)} ${H(t)} Z`;
function Io(e, t, n, r, i) {
	let a = Oo(i, 0, Math.min(n, r) / 2);
	return a ? `M${H(e + a)} ${H(t)} H${H(e + n - a)} A${H(a)} ${H(a)} 0 0 1 ${H(e + n)} ${H(t + a)} V${H(t + r - a)} A${H(a)} ${H(a)} 0 0 1 ${H(e + n - a)} ${H(t + r)} H${H(e + a)} A${H(a)} ${H(a)} 0 0 1 ${H(e)} ${H(t + r - a)} V${H(t + a)} A${H(a)} ${H(a)} 0 0 1 ${H(e + a)} ${H(t)} Z` : `M${H(e)} ${H(t)} H${H(e + n)} V${H(t + r)} H${H(e)} Z`;
}
function Lo(e, t, n, r) {
	switch (Math.round(e)) {
		case 1: return Ao(No(t, n, r));
		case 2: return Ao(Po(t, n, r * .55, r * .23));
		case 3: return Ao(Ro(t, n, r * .5, 6));
		case 4: return Ao(zo(t, n, r * .5));
		default: return "";
	}
}
function Ro(e, t, n, r) {
	let i = [];
	for (let a = 0; a < r; a++) {
		let o = 2 * Math.PI * a / r, s = Math.cos(o), c = Math.sin(o), l = -c, u = s, d = [e + s * n, t + c * n], f = n * .38, p = [e + s * n * .55 + l * f, t + c * n * .55 + u * f], m = [e + s * n * .55 - l * f, t + c * n * .55 - u * f];
		i.push(`M${H(e + s * n * .18)} ${H(t + c * n * .18)} Q${H(p[0])} ${H(p[1])} ${H(d[0])} ${H(d[1])} Q${H(m[0])} ${H(m[1])} ${H(e + s * n * .18)} ${H(t + c * n * .18)} Z`);
	}
	return i.push(Fo(e, t, n * .15)), i.join(" ");
}
function zo(e, t, n) {
	let r = [];
	return [[
		8,
		.15,
		.55,
		.14
	], [
		16,
		.6,
		.98,
		.09
	]].forEach(([i, a, o, s], c) => {
		for (let l = 0; l < i; l++) {
			let u = 2 * Math.PI * l / i + (c ? Math.PI / i : 0), d = Math.cos(u), f = Math.sin(u), p = -f, m = d, h = [e + d * a * n, t + f * a * n], g = [e + d * o * n, t + f * o * n], _ = (a + o) / 2 * n;
			r.push(`M${H(h[0])} ${H(h[1])} Q${H(e + d * _ + p * s * n)} ${H(t + f * _ + m * s * n)} ${H(g[0])} ${H(g[1])} Q${H(e + d * _ - p * s * n)} ${H(t + f * _ - m * s * n)} ${H(h[0])} ${H(h[1])} Z`);
		}
	}), r.push(Fo(e, t, n * .1)), r.join(" ");
}
function Bo(e, t, n, r, i) {
	let a = Math.hypot(t[0] - e[0], t[1] - e[1]), o = (t[0] - e[0]) / a, s = (t[1] - e[1]) / a, c = s * r, l = -o * r, u = a / n, d = [];
	for (let t = 0; t < n; t++) {
		let n = [e[0] + o * u * t, e[1] + s * u * t], a = [e[0] + o * u * (t + 1), e[1] + s * u * (t + 1)];
		t % 2 == 1 && r !== 0 ? d.push(n, [n[0] + c * i, n[1] + l * i], [a[0] + c * i, a[1] + l * i], a) : d.push(n, a);
	}
	return d;
}
var Vo = (e, t) => {
	let n = Math.max(3, Math.round(e / Math.max(t, 2)));
	return n % 2 ? n : n + 1;
};
function Ho(e) {
	let t = e.largeur, n = e.profondeur, r = e.hauteur, i = e.epaisseur, a = Vo(t, e.creneau), o = Vo(n, e.creneau), s = e.couvercle >= .5, c = ds(e), [l, u, d, f, p] = Os(t, n, r, i, e.creneau, {
		top: s ? -1 : 0,
		walls: ms(e, c)
	}), m = hs(e, c), h = {
		...Es(t, n, a, o, i, [
			1,
			1,
			1,
			1
		], (r, a) => vs(m, ys(r + i + 1.5, a + i + 1.5, t - 2 * i - 3, n - 2 * i - 3), e.motif, r + t / 2, a + n / 2, Math.min(t, n) * .45)),
		place: W(i, [
			-t / 2,
			r - i / 2,
			-n / 2
		], "+x", "-z")
	}, g = [
		s ? [l, h] : [l],
		[u, d],
		[f, p]
	].map((t) => Ts(t, e)), _ = "", v = 1, y = 0, b = [];
	for (let e of g) {
		let t = 1;
		for (let n of e) _ += n.draw(t, v, n.grow), b.push({
			x: os(t),
			y: os(v),
			w: os(n.w),
			h: os(n.h),
			place: n.place ?? null
		}), t += n.w + 5;
		y = Math.max(y, t - 5 + 1), v += Math.max(...e.map((e) => e.h)) + 5;
	}
	let x = v - 5 + 1;
	return {
		svg: ko(y, x, _),
		widthMm: y,
		heightMm: x,
		notes: [`Pour du ${H(i)} mm : mesurez l'épaisseur réelle (contreplaqué « 3 mm » = 2,7 à 3,2 mm) et ajustez avant de découper.`, cc],
		advice: is.boite,
		assembly: ss(b)
	};
}
function Uo(e, t, n, r) {
	let i = r * n / 2, a = i + r, o = i - 1.25 * r, s = [];
	for (let r = 0; r < n; r++) {
		let i = 2 * Math.PI * r / n, c = 2 * Math.PI / n;
		for (let [n, r] of [
			[0, o],
			[.12, o],
			[.24, a],
			[.38, a],
			[.5, o],
			[1, o]
		]) {
			let a = i + c * n;
			s.push([e + r * Math.cos(a), t + r * Math.sin(a)]);
		}
	}
	return Mo(s);
}
function Wo(e) {
	let t = e.module, n = Math.round(e.dents1), r = Math.round(e.dents2), i = t * n / 2 + t, a = t * r / 2 + t, o = i + 2, s = Math.max(i, a) + 2, c = o + t * (n + r) / 2 + .3, l = U(Uo(o, s, n, t)) + jo(o, s, e.axe / 2);
	if (r >= 6 && (l += U(Uo(c, s, r, t)) + jo(c, s, e.axe / 2)), e.rayons >= 3 && n >= 16) {
		let r = Math.round(e.rayons), i = e.axe / 2 + 3, a = t * n / 2 - 2.2 * t;
		for (let e = 0; e < r; e++) {
			let t = 2 * Math.PI * e / r + .22, n = 2 * Math.PI * (e + 1) / r - .22;
			if (a - i < 3 || n <= t) break;
			let c = (e, t) => `${H(o + e * Math.cos(t))} ${H(s + e * Math.sin(t))}`;
			l += U(`M${c(i, t)} L${c(a, t)} A${H(a)} ${H(a)} 0 0 1 ${c(a, n)} L${c(i, n)} A${H(i)} ${H(i)} 0 0 0 ${c(i, t)} Z`);
		}
	}
	let u = (r >= 6 ? c + a : o + i) + 2;
	return {
		svg: ko(u, 2 * s, l),
		widthMm: u,
		heightMm: 2 * s,
		notes: [`Entraxe ${H(t * (n + r) / 2)} mm.`],
		advice: is.engrenages
	};
}
function Go(e) {
	let t = Math.round(e.colonnes), n = Math.round(e.lignes), r = e.piece, i = t * r, a = n * r, o = Math.round(e.graine) * 7919 + 13, s = () => (o = o * 16807 % 2147483647) / 2147483647, c = (e, t, n) => {
		let r = Math.hypot(t[0] - e[0], t[1] - e[1]), i = (t[0] - e[0]) / r, a = (t[1] - e[1]) / r, o = -a * n, c = i * n, l = (s() - .5) * .08, u = (t, n) => `${H(e[0] + i * (t + l) * r + o * n * r)} ${H(e[1] + a * (t + l) * r + c * n * r)}`;
		return `M${H(e[0])} ${H(e[1])} L${u(.36, 0)} C${u(.42, 0)} ${u(.38, .12)} ${u(.36, .16)} C${u(.33, .24)} ${u(.42, .3)} ${u(.5, .3)} C${u(.58, .3)} ${u(.67, .24)} ${u(.64, .16)} C${u(.62, .12)} ${u(.58, 0)} ${u(.64, 0)} L${H(t[0])} ${H(t[1])}`;
	}, l = U(Io(.5, .5, i - 1, a - 1, e.coins));
	for (let e = 1; e < n; e++) for (let n = 0; n < t; n++) l += U(c([n * r, e * r], [(n + 1) * r, e * r], s() > .5 ? 1 : -1));
	for (let e = 1; e < t; e++) for (let t = 0; t < n; t++) l += U(c([e * r, t * r], [e * r, (t + 1) * r], s() > .5 ? 1 : -1));
	return l += Lo(e.motif, i / 2, a / 2, Math.min(i, a) * .6), {
		svg: ko(i, a, l),
		widthMm: i,
		heightMm: a,
		notes: [`${t * n} pièces.`],
		advice: is.puzzle
	};
}
function Ko(e) {
	let t = e.taille, n = t / 2, r = t / 2, i = Math.round(e.forme), a = i === 1 ? No(n, r + t * .03, t * .62) : i === 2 ? Ro(n, r, t * .36, 6) : Po(n, r, t * .33, t * .14, Math.round(e.branches)), o = e.anneau >= .5 ? ` ${Fo(n, r, t * .44)} ${Fo(n, r, t * .4)}` : "", s = Ao(`M2 2 H${H(t - 2)} V${H(t - 2)} H2 Z ${a}${o}`, "evenodd") + U(Io(.5, .5, t - 1, t - 1, 2));
	return {
		svg: ko(t, t, e.miroir >= .5 ? `<g transform="translate(${H(t)} 0) scale(-1 1)">${s}</g>` : s),
		widthMm: t,
		heightMm: t,
		notes: ["Gravez profond (2 à 4 passes) sur caoutchouc laser ou bois dur."],
		advice: is.tampon
	};
}
function qo(e) {
	let t = e.largeur, n = e.hauteur, r = e.rayon, i = U(Io(.5, .5, t - 1, n - 1, r)) + jo(Math.min(r, n / 2) + 2, n / 2, e.trou / 2);
	e.bordure >= .5 && (i += U(Io(2.5, 2.5, t - 5, n - 5, Math.max(0, r - 2)), To));
	let a = Math.min(r, n / 2) + 2 + e.trou / 2 + 3, o = ds(e), s = e.bordure >= .5 ? 4 : 2, c = Pa(s, s, t - 2 * s, n - 2 * s, Math.max(0, r - s)), l = Na(Math.min(r, n / 2) + 2, n / 2, e.trou / 2 + 2);
	return i += vs(o, c, e.motif, (a + t) / 2, n / 2, Math.min(n * (o ? .85 : .7), t - a - 4), [l]), {
		svg: ko(t, n, i),
		widthMm: t,
		heightMm: n,
		notes: [],
		advice: is.porteCles
	};
}
function Jo(e) {
	let t = e.diametre, n = t / 2, r = n + .5, i = jo(r, r, n) + jo(r, r - n + e.trou / 2 + 1.5, e.trou / 2);
	e.bordure >= .5 && (i += jo(r, r, n - 3, To));
	let a = ds(e), o = Na(r, r - n + e.trou / 2 + 1.5, e.trou / 2 + 2);
	return i += vs(a, Na(r, r, n - (e.bordure >= .5 ? 4.5 : 2)), e.motif, r, r + n * .06, a ? t * .42 : t * .55, [o]), {
		svg: ko(t + 1, t + 1, i),
		widthMm: t + 1,
		heightMm: t + 1,
		notes: [],
		advice: is.pendentif
	};
}
function Yo(e) {
	let t = e.diametre, n = t / 2, r = n + .5, i = jo(r, r, n);
	for (let t = 0; t < Math.round(e.anneaux); t++) i += jo(r, r, n - 4 - t * 1.5, To);
	let a = ds(e), o = Math.round(e.anneaux) ? n - 4 - (Math.round(e.anneaux) - 1) * 1.5 - 1.5 : n - 2.5;
	return i += vs(a, Na(r, r, o), e.motif, r, r, a ? t * .42 : t * .75), {
		svg: ko(t + 1, t + 1, i),
		widthMm: t + 1,
		heightMm: t + 1,
		notes: [],
		advice: is.dessous
	};
}
function Xo(e) {
	let t = Math.round(e.longueur), n = t * 10 + 10, r = e.largeur, i = [];
	for (let e = 0; e <= t * 10; e++) {
		let t = e % 10 == 0 ? r * .34 : e % 5 == 0 ? r * .24 : r * .14;
		i.push(`M${H(5 + e)} 1.6 V${H(1.6 + t)}`);
	}
	let a = [];
	for (let e = 1; e < t; e++) {
		let t = e % 5 == 0 ? .9 : .5;
		a.push(Fo(5 + e * 10, r * .62, t));
	}
	return {
		svg: ko(n, r, U(Io(.5, .5, n - 1, r - 1, 2)) + `<path d="${i.join(" ")}" fill="none" stroke="${To}" stroke-width="0.2"/>` + Ao(a.join(" "))),
		widthMm: n,
		heightMm: r,
		notes: [],
		advice: is.regle
	};
}
function Zo(e, t) {
	let n = (e) => Oo(Math.round(e), 0, 255).toString(16).padStart(2, "0");
	return `#${n(40 + e * 37)}${n(30 + t * 41)}${n(210 - e * 23)}`;
}
function Qo(e) {
	let t = Math.round(e.puissances), n = Math.round(e.vitesses), r = e.case, i = Array.from({ length: t }, (n, r) => Math.round(e.pmin + (e.pmax - e.pmin) * r / Math.max(1, t - 1))), a = Array.from({ length: n }, (t, r) => Math.round(e.vmax - (e.vmax - e.vmin) * r / Math.max(1, n - 1))), o = [], s = "";
	i.forEach((e, t) => a.forEach((n, i) => {
		let a = Zo(t, i);
		s += `<rect x="${H(3 + i * (r + 2))}" y="${H(3 + t * (r + 2))}" width="${H(r)}" height="${H(r)}" fill="${a}"/>`, o.push({
			color: a,
			mode: "fill",
			power: e,
			speed: n,
			passes: 1,
			interval: .1,
			kerf: 0
		});
	}));
	let c = 6 + n * (r + 2) - 2, l = 6 + t * (r + 2) - 2;
	return e.decoupe >= .5 && (s += U(`M0.5 0.5 H${H(c - .5)} V${H(l - .5)} H0.5 Z`), o.push({
		color: Eo,
		mode: "line",
		power: 100,
		speed: 250,
		passes: 3,
		interval: .1,
		kerf: 0
	})), {
		svg: ko(c, l, s),
		widthMm: c,
		heightMm: l,
		ops: o,
		notes: [`Lignes : puissance ${i.join(" / ")} %. Colonnes : vitesse ${a.join(" / ")} mm/min.`, "Les réglages des cases priment sur ceux des calques."],
		advice: is.grille
	};
}
var $o = "Colle : vinylique (colle à bois blanche) au pinceau fin ou au cure-dent, en filet mince sur une seule face ; essuyez l'excédent aussitôt au chiffon humide (elle bloque la teinte et l'huile).", es = "Les bords découpés sont brunis par la fumée : un coup de ponçage au grain 180 puis 240, ou une gomme à mélamine humide, les éclaircit. Du papier de masquage (transfert) posé avant la découpe évite les auréoles.", ts = "Mesurez l'épaisseur réelle au pied à coulisse à plusieurs endroits (un contreplaqué « 3 mm » fait 2,7 à 3,2 mm) et reportez-la dans « Épaisseur » avant de découper.", ns = "Ajustement des fentes : découpez d'abord une seule paire de pièces. Trop dur, augmentez « Trait » ou baissez « Serrage » ; trop lâche, l'inverse. Si vous compensez déjà le trait dans les calques (kerf), laissez « Trait » à 0.", rs = "Finition : huile dure ou cire après le ponçage ; vernis en bombe en couches fines pour le carton et le MDF (il boit beaucoup).", is = {
	boite: [
		ts,
		"Ordre : posez le fond à plat, emboîtez les deux façades, puis les deux côtés ; le couvercle se pose sans colle.",
		$o,
		"Serrage : ruban de masquage autour de la boîte ou serre-joints doux, 30 min ; vérifiez l'équerre en mesurant les deux diagonales du dessus (elles doivent être égales).",
		es,
		"Fil du bois : orientez le fil des grands panneaux dans la même direction, c'est plus joli et plus solide.",
		rs
	],
	engrenages: [
		"Aucune colle sur les dents. Montez les roues sur des axes lisses (tourillon, vis à épaulement, clou) au diamètre de l'axe, plaque de fond percée à l'entraxe indiqué.",
		"Laissez 0,2 à 0,3 mm de jeu entre les roues : l'entraxe est déjà majoré de 0,3 mm.",
		"Glissez une rondelle (ou un disque de 1 mm découpé) entre la roue et la plaque pour limiter le frottement.",
		"Lubrifiez à la cire de bougie ou au graphite, jamais à l'huile (le bois gonfle). Poncez légèrement les flancs si une dent accroche.",
		"Matière dure de préférence (contreplaqué bouleau, acrylique 3 mm et plus) : le MDF s'use vite."
	],
	puzzle: [
		"Pas de colle : les tenons tiennent par leur forme. Laissez la plaque en place jusqu'au refroidissement, puis poussez les pièces par-dessous.",
		es,
		"Gravez avant de découper (c'est l'ordre des calques) : la plaque ne bouge pas entre les deux.",
		"Une couche de vernis mat sur le dessus seulement, pour que les pièces glissent encore."
	],
	tampon: [
		"Matière : caoutchouc spécial laser (sans chlore) ou bois dur. Jamais de PVC, vinyle ni simili-cuir : la découpe dégage de l'acide chlorhydrique, toxique et corrosif pour la machine.",
		"Brossez le caoutchouc à l'eau savonneuse tiède après la gravure pour retirer la poudre.",
		"Collez le caoutchouc sur un bloc de bois ou d'acrylique avec de la colle contact (néoprène) ou de l'adhésif double face mousse, serré à la main 1 min.",
		"Le motif est en miroir : il s'imprime à l'endroit. Encrez au tampon encreur, pressez sans glisser."
	],
	porteCles: [
		"Poncez les arêtes et l'intérieur du trou (une lime ronde ou du papier roulé) avant d'enfiler l'anneau brisé.",
		"Contreplaqué 3 à 4 mm ou acrylique 3 mm pour la solidité ; un bois tendre de 2 mm casse au trou.",
		rs
	],
	pendentif: [
		"Passez un anneau de jonction (2 pinces plates : ouvrez-le de côté, jamais en l'écartant) dans la bélière, puis le cordon ou la chaîne.",
		"Poncez au grain 240 la tranche, surtout autour de la bélière.",
		"Finition : vernis ou huile, deux couches fines, séchage à plat sur une pointe."
	],
	dessous: ["Collez un disque de liège ou de feutrine dessous (colle contact ou vinylique en couche fine, sous presse avec un livre lourd 1 h) : il protège la table et ne glisse pas.", "Protégez le dessus contre l'eau : huile dure (type huile de lin cuite) en 2 couches, ou vernis polyuréthane. Le liège seul peut se découper à la même puissance que du carton."],
	regle: [
		"Gravez sur une matière stable (acrylique, contreplaqué bouleau) : le MDF gonfle à l'humidité.",
		"Vérifiez une graduation de 10 cm au réglet métallique avant de découper : un écart vient du réglage pas/mm de la machine, pas du modèle.",
		rs
	],
	grille: [
		"Gravez la grille sur une chute de la même matière, sur la même machine, au même focus : un réglage ne se transpose pas d'une matière à l'autre.",
		"Notez au crayon au dos la matière, la date et la lentille ; gardez la plaque comme nuancier.",
		"Choisissez la case la plus claire qui donne un contraste net : la gravure va plus vite et le bord brûle moins."
	],
	motif: [
		"Fixez la pièce bien à plat (pinces, aimants sur plateau acier, ruban de masquage) : un bois voilé est flou à la gravure.",
		"Refaites la mise au point sur la surface à graver.",
		"Du papier transfert ou de masquage sur le bois évite les auréoles de fumée ; retirez-le après la gravure.",
		"Nettoyez la suie à la gomme à mélamine humide, puis huile ou vernis pour faire ressortir le contraste."
	]
};
function as(e, t = 380, n = 4) {
	let r = Math.max(t, ...e.map((e) => e.w + 2)), i = 1, a = 1, o = 0, s = 0, c = "", l = [];
	for (let t of e) i > 1 && i + t.w > r && (i = 1, a += o + n, o = 0), c += t.draw(i, a, t.grow), l.push({
		x: os(i),
		y: os(a),
		w: os(t.w),
		h: os(t.h),
		place: t.place ?? null
	}), i += t.w + n, o = Math.max(o, t.h), s = Math.max(s, i - n + 1);
	return {
		body: c,
		w: s,
		h: a + o + 1,
		items: l
	};
}
var os = (e) => Math.round(e * 100) / 100, ss = (e) => e.some((e) => e.place) ? e.map((e) => e.place ? {
	...e,
	place: cs(e.place)
} : e) : void 0, cs = (e) => ({
	...e,
	o: [os(e.o[0]), os(e.o[1])],
	at: [
		os(e.at[0]),
		os(e.at[1]),
		os(e.at[2])
	]
}), ls = (e, t, n, r) => {
	let { body: i, w: a, h: o, items: s } = as(e, r);
	return {
		svg: ko(a, o, i),
		widthMm: a,
		heightMm: o,
		notes: t,
		advice: n,
		assembly: ss(s)
	};
}, W = (e, t, n, r, i = [e, e]) => ({
	o: i,
	at: t,
	right: n,
	up: r
}), us = (e, t) => e ? {
	...e,
	at: [
		e.at[0] + t[0],
		e.at[1] + t[1],
		e.at[2] + t[2]
	]
} : null;
function ds(e) {
	let t = ba[Math.round(e.decor ?? 0) - 1];
	return t ? {
		id: t.id,
		pas: La(t.id) * (e.decorEchelle ?? 100) / 100,
		seed: Math.round(e.graine ?? 1),
		inverse: (e.decorInverse ?? 0) >= .5,
		rond: (e.decorArret ?? 0) >= .5,
		marge: Oo(e.decorMarge ?? 2, 0, 20)
	} : null;
}
function fs(e) {
	let t = e.match(/[MLQCAZ]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [], n = [], r = [], i = 0, a = "", o = 0, s = 0, c = () => Number(t[i++]);
	for (; i < t.length;) if (/[A-Z]/.test(t[i]) && (a = t[i++]), a === "M") r.length >= 3 && n.push(r), o = c(), s = c(), r = [[o, s]], a = "L";
	else if (a === "L") o = c(), s = c(), r.push([o, s]);
	else if (a === "Q") {
		let e = c(), t = c(), n = c(), i = c();
		for (let a = 1; a <= 12; a++) {
			let c = a / 12, l = 1 - c;
			r.push([l * l * o + 2 * l * c * e + c * c * n, l * l * s + 2 * l * c * t + c * c * i]);
		}
		o = n, s = i;
	} else if (a === "C") {
		let e = c(), t = c(), n = c(), i = c(), a = c(), l = c();
		for (let c = 1; c <= 24; c++) {
			let u = c / 24, d = 1 - u;
			r.push([d * d * d * o + 3 * d * d * u * e + 3 * d * u * u * n + u * u * u * a, d * d * d * s + 3 * d * d * u * t + 3 * d * u * u * i + u * u * u * l]);
		}
		o = a, s = l;
	} else if (a === "A") {
		c(), c(), c(), c();
		let e = c(), t = c(), n = c(), i = (o + t) / 2, a = (s + n) / 2, l = Math.hypot(t - o, n - s) / 2, u = Math.atan2(s - a, o - i), d = e ? 1 : -1;
		for (let e = 1; e <= 12; e++) r.push([i + l * Math.cos(u + d * Math.PI * e / 12), a + l * Math.sin(u + d * Math.PI * e / 12)]);
		o = t, s = n;
	} else a === "Z" ? (r.length >= 3 && n.push(r), r = []) : i++;
	return r.length >= 3 && n.push(r), n;
}
function ps(e, t, n, r) {
	let i = Lo(e, t, n, r), a = /d="([^"]*)"/.exec(i)?.[1];
	return a ? fs(a) : [];
}
var ms = (e, t) => t && (e.decorOu ?? 0) !== 2 ? t : null, hs = (e, t) => t && (e.decorOu ?? 0) !== 1 ? t : null;
function gs(e) {
	let t = e.filter((e) => e.length >= 3).map((e) => Mo(e, !0)).join("");
	return t ? Ao(t, "evenodd") : "";
}
function _s(e) {
	if (!e.length) return "";
	let t = Gi(e, {
		gap: .15,
		snap: .01
	}).filter((e) => e.length >= 2).map((e) => Mo(e, !1)).join("");
	return t ? U(t, wo) : "";
}
function vs(e, t, n, r, i, a, o = []) {
	let s = Math.round(n);
	if (!e) return Lo(s, r, i, a);
	let c = a * .8, l = s ? ps(s, r, i, c) : [], u = l.length ? e.rond ? [$i(l, r, i, e.marge)] : Qi(l, e.marge) : [], d = [...o, ...u], f = s ? Lo(s, r, i, c) : "";
	if (Ra(e.id)) return gs(Ua(e.id, t, e, d)) + f;
	let p = Va(e.id, t, e);
	for (let e of d) p = Ma(p, e);
	return _s(p) + f;
}
var ys = (e, t, n, r) => Pa(e, t, Math.max(0, n), Math.max(0, r), 0), bs = (e, t, n, r) => e && t > 2 * r + 8 && n > 2 * r + 8 ? (i, a) => vs(e, ys(i + r + 1.5, a + r + 1.5, t - 2 * r - 3, n - 2 * r - 3), 0, 0, 0, 0) : void 0;
function xs(e, t, n, r) {
	let i = Math.hypot(t[0] - e[0], t[1] - e[1]), a = (t[0] - e[0]) / i, o = (t[1] - e[1]) / i, s = [], c = 0;
	for (let t of n) {
		let n = [e[0] + a * c, e[1] + o * c], i = [e[0] + a * (c + t.len), e[1] + o * (c + t.len)];
		s.push(...Bo(n, i, t.out ? t.n : 1, t.out, r)), c += t.len;
	}
	return s;
}
var Ss = (e) => e.filter((t, n) => n === 0 || Math.abs(t[0] - e[n - 1][0]) > 1e-6 || Math.abs(t[1] - e[n - 1][1]) > 1e-6);
function Cs(e, t, n, r, i) {
	return {
		w: e + 2 * n,
		h: t + 2 * n,
		finger: !0,
		draw: (a, o, s = 0) => {
			let c = a + n, l = o + n, u = [
				[c, l],
				[c + e, l],
				[c + e, l + t],
				[c, l + t]
			], d = [];
			for (let e = 0; e < 4; e++) d.push(...xs(u[e], u[(e + 1) % 4], r[e], n));
			let f = Ss(d).filter((e, t, n) => t < n.length - 1 || Math.hypot(e[0] - n[0][0], e[1] - n[0][1]) > 1e-6);
			return U(Mo(s ? ws(f, s) : f)) + (i ? i(c, l) : "");
		}
	};
}
function ws(e, t) {
	let n = e.length, r = 0;
	for (let t = 0; t < n; t++) r += e[t][0] * e[(t + 1) % n][1] - e[(t + 1) % n][0] * e[t][1];
	let i = r > 0 ? 1 : -1, a = (e, t) => {
		let n = Math.hypot(t[0] - e[0], t[1] - e[1]) || 1;
		return [i * (t[1] - e[1]) / n, -i * (t[0] - e[0]) / n];
	};
	return e.map((r, i) => {
		let o = a(e[(i - 1 + n) % n], r), s = a(r, e[(i + 1) % n]), c = t / Math.max(.2, 1 + o[0] * s[0] + o[1] * s[1]);
		return [r[0] + (o[0] + s[0]) * c, r[1] + (o[1] + s[1]) * c];
	});
}
var Ts = (e, t) => {
	let n = Math.max(0, (t.trait ?? 0) / 2 + (t.serrage ?? 0) / 4);
	return n ? e.map((e) => e.finger ? {
		...e,
		grow: n
	} : e) : e;
}, Es = (e, t, n, r, i, a, o) => Cs(e, t, i, [
	[{
		len: e,
		n,
		out: a[0]
	}],
	[{
		len: t,
		n: r,
		out: a[1]
	}],
	[{
		len: e,
		n,
		out: a[2]
	}],
	[{
		len: t,
		n: r,
		out: a[3]
	}]
], o), Ds = (e, t, n) => Math.max(.3, e - t - n);
function Os(e, t, n, r, i, a = {}) {
	let o = Vo(e, i), s = Vo(t, i), c = Vo(n, i), l = a.top ?? 0, u = (e, n) => [
		{
			len: r,
			n: 1,
			out: 0
		},
		{
			len: t,
			n: e,
			out: n
		},
		{
			len: r,
			n: 1,
			out: 0
		}
	], d = () => Cs(t + 2 * r, n, r, [
		l ? u(s, l) : [{
			len: t + 2 * r,
			n: 1,
			out: 0
		}],
		[{
			len: n,
			n: c,
			out: -1
		}],
		u(s, -1),
		[{
			len: n,
			n: c,
			out: -1
		}]
	], bs(a.walls ?? null, t + 2 * r, n, r));
	return [
		{
			...Es(e, t, o, s, r, [
				1,
				1,
				1,
				1
			]),
			place: W(r, [
				-e / 2,
				r / 2,
				t / 2
			], "+x", "+z")
		},
		{
			...Es(e, n, o, c, r, [
				l,
				1,
				-1,
				1
			], bs(a.walls ?? null, e, n, r)),
			place: W(r, [
				-e / 2,
				n,
				t / 2 + r / 2
			], "+x", "+y")
		},
		{
			...Es(e, n, o, c, r, [
				l,
				1,
				-1,
				1
			], bs(a.walls ?? null, e, n, r)),
			place: W(r, [
				e / 2,
				n,
				-t / 2 - r / 2
			], "-x", "+y")
		},
		{
			...d(),
			place: W(r, [
				e / 2 + r / 2,
				n,
				t / 2 + r
			], "-z", "+y")
		},
		{
			...d(),
			place: W(r, [
				-e / 2 - r / 2,
				n,
				-t / 2 - r
			], "+z", "+y")
		}
	];
}
function ks(e, t, n, r, i, a, o) {
	let s = [], c = o + a, l = Math.max(1, Math.floor(r / i));
	for (let i = 0; i <= l; i++) {
		let u = t + r * i / l, d = i % 2 ? c / 2 : 0;
		for (let t = e - c + d + a; t < e + n; t += c) {
			let r = Math.max(t, e + a), i = Math.min(t + o, e + n - a);
			i - r > 1 && s.push(`M${H(r)} ${H(u)} H${H(i)}`);
		}
	}
	return s.length ? U(s.join(" ")) : "";
}
function As(e) {
	let t = e.largeur, n = e.profondeur, r = e.hauteur, i = e.epaisseur, a = ds(e), o = hs(e, a), s = Os(t, n, r, i, e.creneau, { walls: ms(e, a) }), c = t + 2 * i, l = n + 2 * i, u = Math.max(10, Math.PI * 2 * i), d = Math.max(10, r * .6), f = l + u + d;
	return s.push({
		w: c,
		h: f,
		draw: (t, n) => U(Io(t, n, c, f, 1)) + ks(t, n + l, c, u, e.pas, e.pont, Math.max(8, e.pont * 4)) + U(`M${H(t)} ${H(n + l + u)} H${H(t + 2)} M${H(t + c - 2)} ${H(n + l + u)} H${H(t + c)}`, To) + vs(o, ys(t + 3, n + 3, c - 6, l - 6), e.motif, t + c / 2, n + l / 2, Math.min(c, l) * .45)
	}), ls(Ts(s, e), [`Couvercle d'une seule pièce : dessus ${H(c)} × ${H(l)} mm, charnière ${H(u)} mm, patte ${H(d)} mm (repères bleus à la jonction).`, "Boîte ouverte : fond, deux façades, deux côtés."], [
		ts,
		"Ordre : montez d'abord la boîte ouverte (fond, façades, côtés) et laissez sécher. " + $o,
		"Charnière : le fil du bois doit être perpendiculaire aux fentes (il court dans le sens du pliage), sinon les ponts cassent. Pliez-la à la main plusieurs fois avant de coller, sans forcer à froid ; un peu de vapeur ou un chiffon humide l'assouplit.",
		"Collez la patte (sous les repères bleus) sur la face extérieure du dos : dessus posé à plat sur la boîte, patte rabattue, serrée par deux pinces 30 min. Aucune colle sur la zone souple.",
		"Fermeture : un petit aimant de 5 × 2 mm collé à la cyano dans l'angle du dessus et un autre dans la façade, ou un élastique.",
		es,
		"Pas de vernis épais sur la charnière : une cire seulement, elle doit rester souple."
	]);
}
function js(e) {
	let t = e.largeur, n = e.profondeur, r = e.hauteur, i = e.epaisseur, a = e.creneau, o = Vo(t, a), s = Vo(n, a), c = Vo(r, a), l = Vo(r - i, a), u = i + 4, d = t - .6, f = n + i, p = ds(e), m = ms(e, p), h = hs(e, p), g = [
		{
			...Es(t, n, o, s, i, [
				1,
				1,
				1,
				1
			]),
			place: W(i, [
				-t / 2,
				i / 2,
				n / 2
			], "+x", "+z")
		},
		{
			...Es(t, r, o, c, i, [
				0,
				1,
				-1,
				1
			], bs(m, t, r, i)),
			place: W(i, [
				t / 2,
				r,
				-n / 2 - i / 2
			], "-x", "+y")
		},
		{
			...Es(t, r - i, o, l, i, [
				0,
				1,
				-1,
				1
			], bs(m, t, r - i, i)),
			place: W(i, [
				-t / 2,
				r - i,
				n / 2 + i / 2
			], "+x", "+y")
		}
	], _ = {
		len: i,
		n: 1,
		out: 0
	}, v = [
		_,
		{
			len: n,
			n: s,
			out: -1
		},
		_
	], y = [{
		len: r,
		n: c,
		out: -1
	}], b = Cs(n + 2 * i, r, i, [
		[{
			len: n + 2 * i,
			n: 1,
			out: 0
		}],
		y,
		v,
		[{
			len: r - i,
			n: l,
			out: -1
		}, _]
	], bs(m, n + 2 * i, r, i)), x = Cs(n + 2 * i, r, i, [
		[{
			len: n + 2 * i,
			n: 1,
			out: 0
		}],
		[_, {
			len: r - i,
			n: l,
			out: -1
		}],
		v,
		y
	], bs(m, n + 2 * i, r, i));
	return g.push({
		...b,
		place: W(i, [
			t / 2 + i / 2,
			r,
			n / 2 + i
		], "-z", "+y")
	}, {
		...x,
		place: W(i, [
			-t / 2 - i / 2,
			r,
			-n / 2 - i
		], "+z", "+y")
	}), g.push({
		w: n,
		h: 6,
		draw: (e, t) => U(Io(e, t, n, 6, 0)),
		place: W(0, [
			t / 2 - i / 2,
			r - i,
			n / 2
		], "-z", "+y", [0, 0])
	}), g.push({
		w: n,
		h: 6,
		draw: (e, t) => U(Io(e, t, n, 6, 0)),
		place: W(0, [
			-t / 2 + i / 2,
			r - i,
			-n / 2
		], "+z", "+y", [0, 0])
	}), g.push({
		w: n + 2 * i,
		h: u,
		draw: (e, t) => U(Io(e, t, n + 2 * i, u, 0)),
		place: W(0, [
			t / 2 + i - u,
			r + i / 2,
			n / 2 + i
		], "-z", "-x", [0, 0])
	}), g.push({
		w: n + 2 * i,
		h: u,
		draw: (e, t) => U(Io(e, t, n + 2 * i, u, 0)),
		place: W(0, [
			-t / 2 - i + u,
			r + i / 2,
			-n / 2 - i
		], "+z", "+x", [0, 0])
	}), g.push({
		w: d,
		h: f,
		draw: (t, n) => U(Io(t, n, d, f, .5)) + Ao(`M${H(t + d / 2 - 9)} ${H(n + f - 7)} a9 3.5 0 1 0 18 0 a9 3.5 0 1 0 -18 0 Z`) + vs(h, ys(t + 2.5, n + 2.5, d - 5, f - 5), e.motif, t + d / 2, n + f * .45, Math.min(d, f) * .45, [Pa(t + d / 2 - 11, n + f - 12.5, 22, 11, 4)]),
		place: W(0, [
			-d / 2,
			r - i / 2,
			-n / 2
		], "+x", "-z", [0, 0])
	}), ls(Ts(g, e), [`Couvercle ${H(d)} × ${H(f)} mm, façade basse de ${H(r - i)} mm : le couvercle glisse par-dessus.`, "2 rails (sous le couvercle) et 2 rebords (au-dessus) à coller sur les côtés."], [
		ts,
		"Ordre : fond, dos, façade basse, puis les deux côtés (symétriques, face gravée dehors : la partie lisse en haut va vers l'avant). " + $o,
		"Rails : collez-les à l'intérieur des côtés, sous le couvercle, avec le couvercle en place comme gabarit et une feuille de papier dessus pour garder du jeu.",
		"Rebords : collez-les sur le chant supérieur des côtés, débordant de 4 mm vers l'intérieur au-dessus du couvercle ; retirez le couvercle avant la prise complète (15 min) pour qu'il ne reste pas collé.",
		"Si le couvercle frotte, poncez ses chants plutôt que les rails, puis cirez-les (bougie) : il glisse mieux.",
		es,
		rs
	]);
}
function Ms(e) {
	let t = e.largeur, n = e.profondeur, r = e.hauteur, i = e.epaisseur, a = Math.max(.1, e.jeu), o = ds(e), s = hs(e, o), c = Os(t, n, r, i, e.creneau, { walls: ms(e, o) }), l = t + 2 * i + 2 * e.debord, u = n + 2 * i + 2 * e.debord, d = e.bouton ? [Na(0, 0, 12.5)] : [];
	c.push({
		w: l,
		h: u,
		draw: (t, n) => U(Io(t, n, l, u, e.debord ? 2 : .5)) + vs(s, ys(t + 3, n + 3, l - 6, u - 6), e.motif, t + l / 2, n + u / 2, Math.min(l, u) * .45, e.motif ? [] : d.map((e) => e.map(([e, r]) => [e + t + l / 2, r + n + u / 2]))),
		place: W(0, [
			-l / 2,
			r + i / 2,
			-u / 2
		], "+x", "-z", [0, 0])
	});
	let f = t - 2 * a, p = n - 2 * a;
	return c.push({
		w: f,
		h: p,
		draw: (e, t) => U(Io(e, t, f, p, .5)),
		place: W(0, [
			-f / 2,
			r - i / 2,
			-p / 2
		], "+x", "-z", [0, 0])
	}), e.bouton && c.push({
		w: 22,
		h: 22,
		draw: (e, t) => jo(e + 11, t + 11, 10) + jo(e + 11, t + 11, 7, To),
		place: W(0, [
			-11,
			r + 1.5 * i,
			-11
		], "+x", "-z", [0, 0])
	}), ls(Ts(c, e), [`Dessus ${H(l)} × ${H(u)} mm, bouchon ${H(f)} × ${H(p)} mm (jeu ${H(a)} mm par côté) qui entre dans la boîte.`], [
		ts,
		"Ordre : boîte ouverte (fond, façades, côtés), puis le couvercle. " + $o,
		"Couvercle : posez le bouchon dans la boîte, encollez son dessus, posez le dessus centré par-dessus et chargez-le d'un livre 30 min : le bouchon se cale tout seul au bon endroit.",
		"Bouton : collez-le au centre du dessus (vinylique, ou cyano pour l'acrylique).",
		"Si le couvercle force, poncez les chants du bouchon ; s'il flotte, baissez « Jeu » et redécoupez le bouchon, ou collez une bande de papier sur ses chants.",
		es,
		rs
	]);
}
function Ns(e) {
	let t = e.largeur, n = e.profondeur, r = e.hauteur, i = e.epaisseur, a = e.creneau, o = .5, s = Vo(t, a), c = Vo(n, a), l = Vo(r, a), u = (e) => [{
		len: e,
		n: 1,
		out: 0
	}], d = (e, t, n) => [{
		len: e,
		n: t,
		out: n
	}], f = ds(e), p = ms(e, f), m = hs(e, f), h = (e) => Cs(t, n, i, [
		d(t, s, 1),
		d(n, c, 1),
		u(t),
		d(n, c, 1)
	], e), g = Es(t, r, s, l, i, [
		-1,
		1,
		-1,
		1
	], bs(p, t, r, i)), _ = {
		len: i,
		n: 1,
		out: 0
	}, v = Cs(n + i, r, i, [
		[...d(n, c, -1), _],
		d(r, l, -1),
		[_, ...d(n, c, -1)],
		u(r)
	], bs(p, n + i, r, i)), y = Cs(n + i, r, i, [
		[_, ...d(n, c, -1)],
		u(r),
		[...d(n, c, -1), _],
		d(r, l, -1)
	], bs(p, n + i, r, i)), b = t - 2 * o - 2 * i, x = n - o - 2 * i, S = r - 2 * i - 2 * o, C = t + 2 * i - 1, w = r - 1, T = e.poignee ? Pa(C / 2 - 17, w * .35 - 7, 34, 14, 7) : Na(C / 2, w / 2, 4.5), E = {
		w: C,
		h: w,
		draw: (t, n) => U(Io(t, n, C, w, 1)) + (e.poignee ? U(Io(t + C / 2 - 15, n + w * .35 - 5, 30, 10, 5)) : jo(t + C / 2, n + w / 2, 2)) + (p ? vs(p, ys(t + 3, n + 3, C - 6, w - 6), 0, 0, 0, 0, [T.map(([e, r]) => [e + t, r + n])]) : ""),
		place: W(0, [
			-C / 2,
			r - .5,
			n / 2 + i / 2
		], "+x", "+y", [0, 0])
	}, D = Os(b, x, S, i, a).map((e) => ({
		...e,
		place: us(e.place, [
			0,
			i,
			o / 2
		])
	}));
	return ls(Ts([
		{
			...h(),
			place: W(i, [
				-t / 2,
				i / 2,
				-n / 2
			], "+x", "-z")
		},
		{
			...h(m ? (e, r) => vs(m, ys(e + i + 1.5, r + i + 1.5, t - 2 * i - 3, n - i - 3), 0, 0, 0, 0) : void 0),
			place: W(i, [
				-t / 2,
				r - i / 2,
				-n / 2
			], "+x", "-z")
		},
		{
			...g,
			place: W(i, [
				t / 2,
				r,
				-n / 2 - i / 2
			], "-x", "+y")
		},
		{
			...v,
			place: W(i, [
				t / 2 + i / 2,
				r,
				n / 2
			], "-z", "+y")
		},
		{
			...y,
			place: W(i, [
				-t / 2 - i / 2,
				r,
				-n / 2 - i
			], "+z", "+y")
		},
		...D,
		E
	], e), [`Caisson intérieur ${H(t)} × ${H(n)} × ${H(r - 2 * i)} mm (extérieur ${H(t + 2 * i)} × ${H(n + i)} × ${H(r)} mm), tiroir extérieur ${H(b + 2 * i)} × ${H(x + 2 * i)} × ${H(S)} mm.`, e.poignee ? "Façade du tiroir avec prise découpée." : "Façade du tiroir percée au centre pour un bouton à vis (Ø 4 mm)."], [
		ts,
		"Caisson : fond, dos, deux côtés, puis le dessus ; l'avant reste ouvert. " + $o,
		"Tiroir : fond, deux façades, deux côtés (comme une boîte ouverte), puis la façade décorative collée sur la face avant du tiroir.",
		"Pour placer la façade : glissez le tiroir dans le caisson, posez la façade avec deux cales de 0,5 mm (cartes) en bas et sur les côtés, encollez et serrez 30 min.",
		"Contrôlez l'équerre du caisson (diagonales égales) avant la prise, sinon le tiroir coince. S'il frotte, poncez ses chants et cirez-les.",
		es,
		rs
	]);
}
function Ps(e, t, n, r, i) {
	let a = Math.cos(i), o = Math.sin(i), s = -o, c = a;
	return Mo([
		[-1, -1],
		[1, -1],
		[1, 1],
		[-1, 1]
	].map(([i, l]) => [e + a * n * i / 2 + s * r * l / 2, t + o * n * i / 2 + c * r * l / 2]));
}
var Fs = (e, t, n, r, i) => Array.from({ length: r }, (a, o) => [e + n * Math.cos(i + 2 * Math.PI * o / r), t + n * Math.sin(i + 2 * Math.PI * o / r)]);
function Is(e) {
	let t = Math.round(e.cotes), n = e.epaisseur, r = e.hauteur, i = e.cote, a = Ds(n, e.serrage, e.trait), o = i / (2 * Math.tan(Math.PI / t)), s = 2 * (o - n / 2) * Math.tan(Math.PI / t), c = Math.max(4, s / 4), l = Math.max(3, n), u = (o + n / 2 + l) / Math.cos(Math.PI / t), d = e.couvercle === 2, f = ds(e), p = ms(e, f), m = hs(e, f), h = (r, i) => ({
		w: 2 * u,
		h: 2 * u,
		draw: (l, d) => {
			let f = l + u, p = d + u, h = U(Mo(Fs(f, p, u, t, Math.PI / t)));
			if (r) for (let e = 0; e < t; e++) {
				let n = 2 * Math.PI * e / t, r = Math.cos(n), i = Math.sin(n), l = -i, u = r;
				for (let e of [-1, 1]) h += U(Ps(f + r * o + l * e * s / 4, p + i * o + u * e * s / 4, c + .2, a, n + Math.PI / 2));
			}
			if (i) {
				let i = r ? o - n / 2 - 1.5 : u * Math.cos(Math.PI / t) - 2.5;
				h += vs(m, Fs(f, p, i / Math.cos(Math.PI / t), t, Math.PI / t), e.motif, f, p, o * 1.1);
			}
			return h;
		}
	}), g = {
		w: s,
		h: r + 2 * n,
		draw: (e, t) => {
			let i = t + n, a = t + n + r, o = [[e, i]];
			for (let t of [s / 4, 3 * s / 4]) d && o.push([e + t - c / 2, i], [e + t - c / 2, i - n], [e + t + c / 2, i - n], [e + t + c / 2, i]);
			o.push([e + s, i], [e + s, a]);
			for (let t of [3 * s / 4, s / 4]) o.push([e + t + c / 2, a], [e + t + c / 2, a + n], [e + t - c / 2, a + n], [e + t - c / 2, a]);
			return o.push([e, a]), U(Mo(o)) + (p && s > 10 && r > 10 ? vs(p, ys(e + 1.5, i + 1.5, s - 3, r - 3), 0, 0, 0, 0) : "");
		}
	}, _ = [h(!0, !1), ...Array.from({ length: t }, () => g)];
	if (d) _.push(h(!0, !0));
	else if (e.couvercle === 1) {
		_.push(h(!1, !0));
		let e = (o - n / 2 - .3) / Math.cos(Math.PI / t);
		_.push({
			w: 2 * e,
			h: 2 * e,
			draw: (n, r) => U(Mo(Fs(n + e, r + e, e, t, Math.PI / t)))
		});
	}
	return ls(_, [`${t} parois de ${H(s)} × ${H(r)} mm à tenons, fond${d ? " et dessus" : ""} à mortaises (${H(a)} mm de large).`, e.couvercle === 1 ? "Couvercle : dessus + bouchon à coller dessous." : ""].filter(Boolean), [
		ts,
		ns,
		"Ordre : enfoncez les tenons de toutes les parois dans le fond, puis vérifiez que les parois se touchent par l'intérieur aux angles.",
		"Collage : une goutte de vinylique dans chaque mortaise et un filet dans les angles intérieurs (le petit V extérieur se remplit de pâte à bois si besoin). Cyanoacrylate pour l'acrylique.",
		e.couvercle === 1 ? "Couvercle : bouchon posé dans la boîte, dessus encollé et centré par-dessus, un poids 30 min." : d ? "Dessus : enfoncez-le sur les tenons du haut avant que la colle des parois ne prenne, tout se cale ensemble." : "Boîte ouverte : poncez le chant supérieur des parois pour l'égaliser.",
		"Serrage : un élastique large ou du ruban de masquage autour des parois.",
		es,
		rs
	]);
}
function Ls(e) {
	let t = Math.round(e.forme), n = Math.round(e.cotes), r = Math.round(e.nombre), i = e.taille / 2, a = i + .5, o = "", s = 0, c = t === 0 ? e.torsion : 0, l = i, u = i;
	for (let i = 0; i < r && (i && (l = c && t === 0 ? Math.min(l - e.pas, l * Math.cos(Math.PI / n) - .5) : l - e.pas), !(l < 2)); i++) {
		let r = -Math.PI / 2 + i * c * Math.PI / 180;
		o += t === 0 ? U(Mo(Fs(a, a, l, n, r))) : t === 1 ? U(Po(a, a, l, l * e.creux, n, r * 180 / Math.PI)) : jo(a, a, l), s++, u = l;
	}
	let d = t === 2 ? u : t === 0 ? u * Math.cos(Math.PI / n) : u * e.creux * Math.cos(Math.PI / n);
	e.trou > 0 && e.trou / 2 < d - 1 && (o += jo(a, a, e.trou / 2));
	let f = [
		"polygone",
		"étoile",
		"cercle"
	][t];
	return {
		svg: ko(2 * a, 2 * a, o),
		widthMm: 2 * a,
		heightMm: 2 * a,
		notes: [`${s} ${f}${s > 1 ? "s emboîtés (couronnes)" : ""}, pas de ${H(e.pas)} mm.`, ...e.torsion && t !== 0 ? ["La torsion ne s'applique qu'aux polygones."] : []],
		advice: [
			"Les contours intérieurs sont découpés d'abord : la plaque ne bouge pas. Récupérez les couronnes une par une, de l'intérieur vers l'extérieur.",
			"Empilage en relief (mandala, carte de géographie) : collez les couronnes de la plus grande à la plus petite, en décalant d'un pas de rotation si « Torsion » est réglée, à la vinylique en points (pas de filet : elle ressort).",
			"Mobile ou guirlande : percez avec « Trou » et enfilez un fil de nylon ; décoration de fenêtre : acrylique transparent ou coloré, sans colle.",
			es,
			rs
		]
	};
}
function Rs(e, t) {
	let n = [];
	for (let r = 0; r < e.length; r++) {
		let i = e[r], a = e[(r + 1) % e.length];
		if ((i[0] - t) * (a[0] - t) < 0 || i[0] === t && a[0] !== t) {
			let e = (t - i[0]) / (a[0] - i[0]);
			n.push({
				y: i[1] + e * (a[1] - i[1]),
				i: r
			});
		}
	}
	return n;
}
function zs(e, t, n, r, i) {
	let a = (t) => {
		let n = Rs(e, t);
		return n.reduce((e, t) => (i ? t.y < e.y : t.y > e.y) ? t : e, n[0]);
	}, o = a(t - n / 2), s = a(t + n / 2);
	if (!o || !s) return e;
	let c = e.length, l = (e, t) => [t, e.y], u = (t, n) => {
		let r = [];
		for (let i = (t + 1) % c; r.push(e[i]), i !== n; i = (i + 1) % c);
		return r;
	}, d = (e) => e.every(([e]) => e > t - n / 2 && e < t + n / 2), f = (t, n) => (n - e[t.i][0]) / (e[(t.i + 1) % c][0] - e[t.i][0]), p = [];
	return (o.i === s.i ? f(s, t + n / 2) > f(o, t - n / 2) : !d(u(s.i, o.i))) ? p.push(l(s, t + n / 2), ...u(s.i, o.i), l(o, t - n / 2), [t - n / 2, r], [t + n / 2, r]) : p.push(l(o, t - n / 2), ...u(o.i, s.i), l(s, t + n / 2), [t + n / 2, r], [t - n / 2, r]), Ss(p);
}
function Bs(e, t, n) {
	let r = t / 2;
	if (e === 0) {
		let e = t * .12, i = n - n * .14, a = [
			[.38, .24],
			[.68, .36],
			[1, .5]
		], o = [[r, 0]];
		a.forEach(([e, n], s) => {
			o.push([r - t * n, 0 + i * e]), s < a.length - 1 && o.push([r - t * n * .45, 0 + i * e]);
		});
		let s = [
			...o,
			[r - e, i],
			[r - e, n]
		], c = s.slice(1).reverse().map(([e, n]) => [t - e, n]);
		return [...s, ...c];
	}
	if (e === 1) {
		let e = Math.min(t, n) / 2, i = [];
		for (let t = 0; t < 10; t++) {
			let a = -Math.PI / 2 + t * Math.PI / 5, o = t % 2 ? e * .42 : e;
			i.push([r + o * Math.cos(a), n / 2 + o * Math.sin(a)]);
		}
		return i;
	}
	if (e === 2) return Fs(r, n / 2, Math.min(t, n) / 2, 48, -Math.PI / 2);
	let i = [];
	for (let e = 0; e < 64; e++) {
		let a = e / 64 * 2 * Math.PI, o = 16 * Math.sin(a) ** 3, s = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
		i.push([r + o / 34 * t, n * .42 + s / 32 * n]);
	}
	return i;
}
function Vs(e) {
	let t = Math.round(e.forme), n = e.hauteur, r = t === 0 ? n * .75 : n, i = e.epaisseur, a = Ds(i, e.serrage, e.trait), o = Bs(t, r, n), s = Rs(o, r / 2).map((e) => e.y), c = Math.min(...s), l = Math.max(...s), u = (c + l) / 2, d = zs(o, r / 2, a, u + .2, !0), f = zs(o, r / 2, a, u - .2, !1), p = (i, a) => ({
		w: r,
		h: n,
		draw: (n, o) => U(Mo(i.map(([e, t]) => [e + n, t + o]))) + (a && e.attache ? jo(n + r / 2, o + c + (t === 0 || t === 1 ? 7 : 4), 1) : "")
	});
	return ls([p(d, !1), p(f, !0)], [`Deux pièces : fente du haut et fente du bas de ${H(a)} mm, chacune sur la moitié de la hauteur (${H((l - c) / 2)} mm).`], [
		ts,
		ns,
		"Assemblage : glissez la pièce à fente basse par-dessus la pièce à fente haute, à angle droit, jusqu'à ce que les bords du haut et du bas affleurent.",
		"Pas de colle si l'emboîtement est serré (on peut la ranger à plat) ; sinon une goutte de vinylique au fond de chaque fente.",
		"Décoration suspendue : nouez un fil dans le petit trou, près de la pointe.",
		es,
		rs
	]);
}
var Hs = [
	{
		label: "Tétraèdre",
		faces: 4,
		sides: 3,
		edges: 6,
		dihedral: Math.acos(1 / 3)
	},
	{
		label: "Cube",
		faces: 6,
		sides: 4,
		edges: 12,
		dihedral: Math.PI / 2
	},
	{
		label: "Octaèdre",
		faces: 8,
		sides: 3,
		edges: 12,
		dihedral: Math.acos(-1 / 3)
	},
	{
		label: "Dodécaèdre",
		faces: 12,
		sides: 5,
		edges: 30,
		dihedral: Math.acos(-1 / Math.sqrt(5))
	},
	{
		label: "Icosaèdre",
		faces: 20,
		sides: 3,
		edges: 30,
		dihedral: Math.acos(-Math.sqrt(5) / 3)
	}
];
function Us(e, t) {
	let n = (e + 5) / 2, r = t / 2, i = (n + e) / Math.tan(r) + .5, a = Math.max(4, 1.5 * e);
	return {
		h: n,
		s0: i,
		d: a,
		len: i + 2 * a
	};
}
function Ws(e, t, n) {
	let { h: r, d: i, len: a } = Us(e, n), o = Math.sin(n / 2), s = Math.cos(n / 2), c = [-o, s], l = [o, s], u = [-s, -o], d = [s, -o], f = (e, t, n, r) => [e[0] * t + n[0] * r, e[1] * t + n[1] * r];
	return [
		[0, -r / o],
		f(c, a, u, r),
		f(c, a, u, t / 2),
		f(c, a - i, u, t / 2),
		f(c, a - i, u, -t / 2),
		f(c, a, u, -t / 2),
		f(c, a, u, -r),
		[0, r / o],
		f(l, a, d, -r),
		f(l, a, d, -t / 2),
		f(l, a - i, d, -t / 2),
		f(l, a - i, d, t / 2),
		f(l, a, d, t / 2),
		f(l, a, d, r)
	];
}
function Gs(e, t, n, r, i, a) {
	let o = Fs(e, t, r / Math.cos(Math.PI / n), n, -Math.PI / 2 + Math.PI / n), s = [];
	for (let c = 0; c < n; c++) {
		let l = o[c], u = o[(c + 1) % n], d = (l[0] + u[0]) / 2, f = (l[1] + u[1]) / 2, p = Math.hypot(u[0] - l[0], u[1] - l[1]), m = (u[0] - l[0]) / p, h = (u[1] - l[1]) / p, g = (e - d) / r, _ = (t - f) / r;
		s.push(l, [d - m * i / 2, f - h * i / 2], [d - m * i / 2 + g * a, f - h * i / 2 + _ * a], [d + m * i / 2 + g * a, f + h * i / 2 + _ * a], [d + m * i / 2, f + h * i / 2]);
	}
	return s;
}
function Ks(e) {
	let t = Hs[Math.round(e.solide)], n = e.epaisseur, r = Ds(n, e.serrage, e.trait), i = Us(n, t.dihedral), a = Math.tan(Math.PI / t.sides), o = 2 * a * (i.s0 + i.d + 4) + .01, s = 2 * i.h + 6, c = Math.max(e.arete, o, (s / (2 * a) + i.s0) * 2 * a), l = c / (2 * a) - i.s0, u = l / Math.cos(Math.PI / t.sides), d = Ws(n, r, t.dihedral), f = d.map((e) => e[0]), p = d.map((e) => e[1]), m = Math.min(...f), h = Math.min(...p), g = Math.max(...f) - m, _ = Math.max(...p) - h, v = {
		w: 2 * u,
		h: 2 * u,
		draw: (a, o) => {
			let s = a + u, c = o + u, d = U(Mo(Gs(s, c, t.sides, l, r, i.d))), f = l - i.d - Math.max(4, n * 1.5);
			return e.ajours === 1 && f > 3 ? d += jo(s, c, f) : e.ajours === 2 && f > 3 ? d += U(Mo(Fs(s, c, f / Math.cos(Math.PI / t.sides), t.sides, -Math.PI / 2 + Math.PI / t.sides))) : e.ajours === 3 && f > 6 && (d += U(Po(s, c, f, f * .5, t.sides, -90))), d;
		}
	}, y = {
		w: g,
		h: _,
		draw: (e, t) => U(Mo(d.map(([n, r]) => [n - m + e, r - h + t])))
	};
	return ls([...Array.from({ length: t.faces }, () => v), ...Array.from({ length: t.edges }, () => y)], [`${t.label} : ${t.faces} faces et ${t.edges} connecteurs (angle ${H(t.dihedral * 180 / Math.PI)}°), arête ${H(c)} mm${c > e.arete + .01 ? " (agrandie au minimum possible pour cette épaisseur)" : ""}.`, `Fentes de ${H(r)} mm, profondeur ${H(i.d)} mm.`], [
		ts,
		ns,
		"Tous les connecteurs sont identiques : chaque bras reçoit une face par sa fente, les deux fentes se croisent à mi-profondeur.",
		"Ordre : montez d'abord une face et tous ses connecteurs, puis ajoutez les faces voisines une à une en faisant le tour ; la dernière face se glisse en écartant doucement les voisines.",
		"Aucune colle si c'est serré : le solide se démonte. Pour un objet définitif, une goutte de cyanoacrylate (acrylique, carton) ou de vinylique (bois) à chaque croisement, une fois tout monté.",
		"Carton gris de 1,5 à 2 mm ou contreplaqué 3 mm : léger et facile. Les ajours en font une lanterne (LED uniquement, jamais d'ampoule à filament).",
		es
	], e.arete > 150 ? 400 : 380);
}
function qs(e) {
	let t = Math.round(e.modules), n = e.diametre, r = e.hauteur, i = e.epaisseur, a = 2 * Math.PI / t, o = Math.max(.3, i / Math.tan(a / 2) - e.serrage - e.trait), s = Math.max(e.depasse, o / 2 + 4), c = Math.max(n, (o + 8) / Math.sin(Math.PI / t)), l = c * Math.sin(Math.PI / t) + 2 * s, u = r / 2, d = {
		w: l,
		h: r,
		draw: (t, n) => {
			let i = t + s, a = t + l - s, c = U(Mo([
				[t, n],
				[i - o / 2, n],
				[i - o / 2, n + u],
				[i + o / 2, n + u],
				[i + o / 2, n],
				[t + l, n],
				[t + l, n + r],
				[a + o / 2, n + r],
				[a + o / 2, n + r - u],
				[a - o / 2, n + r - u],
				[a - o / 2, n + r],
				[t, n + r]
			])), d = i + o / 2 + 4, f = a - o / 2 - 4, p = n + 6, m = n + r - 6, h = f - d, g = m - p;
			if (e.ajours && h > 6 && g > 10) {
				let t = Math.max(1, Math.round(g / Math.max(8, h)));
				for (let n = 0; n < t; n++) {
					let r = p + g * (n + .5) / t, i = (d + f) / 2, a = Math.min(h, g / t) / 2 - 1.5;
					a < 2 || (e.ajours === 1 ? c += jo(i, r, a) : e.ajours === 2 ? c += U(Mo([
						[i, r - a],
						[i + a * .7, r],
						[i, r + a],
						[i - a * .7, r]
					])) : c += U(Io(i - a * .35, r - a, a * .7, 2 * a, a * .35)));
				}
			}
			return c;
		}
	};
	return ls(Array.from({ length: t }, () => d), [
		`${t} modules identiques de ${H(l)} × ${H(r)} mm ; anneau de Ø ${H(c)} mm aux croisements${c > n + .01 ? " (agrandi au minimum possible pour ce nombre de modules et cette épaisseur)" : ""}.`,
		`Fentes de ${H(o)} mm (élargies pour le croisement à ${H(360 / t)}°), profondeur ${H(u)} mm : la moitié du module.`,
		...s > e.depasse + .01 ? [`Dépassement porté à ${H(s)} mm pour garder de la matière au-delà des fentes.`] : []
	], [
		ts,
		ns,
		"Assemblage : chaque module a une fente en haut à gauche et une en bas à droite. Engagez la fente basse d'un module dans la fente haute du suivant, toujours dans le même sens, jusqu'à fermer l'anneau ; le dernier croisement se fait en écartant légèrement l'anneau.",
		"Pas de colle si l'emboîtement tient : l'abat-jour se range à plat. Pour le figer, une goutte de cyanoacrylate (ou de vinylique sur le bois) à chaque croisement, par l'intérieur.",
		"Suspension : un kit de suspension avec anneau porte-abat-jour (ou trois fils de nylon noués dans des trous percés en haut des modules), la douille centrée.",
		"Sécurité : LED uniquement (moins de 10 W, elle chauffe peu), au moins 5 cm entre l'ampoule et les modules ; jamais d'ampoule à filament ni halogène dans du bois, du carton ou du papier.",
		"Matière : contreplaqué peuplier 3 mm, carton ou polypropylène translucide 0,8 mm (diffuse bien la lumière, découpe sans brûler).",
		es
	]);
}
var G = (e, t, n, r, i, a, o) => ({
	key: e,
	label: t,
	min: n,
	max: r,
	step: i,
	default: a,
	unit: o
}), K = (e, t, n, r = 0) => ({
	key: e,
	label: t,
	min: 0,
	max: n.length - 1,
	step: 1,
	default: r,
	options: [...n]
}), Js = ["Non", "Oui"], Ys = K("motif", "Motif", [
	"Aucun",
	"Cœur",
	"Étoile",
	"Fleur",
	"Rosace"
], 1), Xs = K("decor", "Décor gravé", ["Aucun", ...ba.map((e) => e.label)], 0), Zs = G("decorEchelle", "Échelle du décor", 40, 250, 10, 100, "%"), Qs = K("decorOu", "Décor sur", [
	"Parois et couvercle",
	"Parois",
	"Couvercle"
], 0), $s = K("decorInverse", "Couleurs inversées (tissus)", Js, 0), ec = K("decorArret", "Décor autour du motif", ["Au plus près de la forme", "En rond"], 0), tc = G("decorMarge", "Marge autour du motif", 0, 10, .5, 2, "mm"), nc = [
	Xs,
	Qs,
	Zs,
	$s,
	ec,
	tc
], rc = [
	Xs,
	Zs,
	$s,
	ec,
	tc
], ic = G("epaisseur", "Épaisseur", 1, 10, .1, 3, "mm"), ac = G("creneau", "Créneau", 3, 30, 1, 8, "mm"), oc = G("serrage", "Serrage", 0, .5, .01, .05, "mm"), sc = G("trait", "Trait (largeur de coupe)", 0, .4, .01, .1, "mm"), cc = "Le trait du laser est déjà compensé par le réglage « Trait » : laissez « Compensation découpe » à 0 dans les calques.", lc = (e, t, n) => [
	G("largeur", "Largeur", 20, 300, 5, e, "mm"),
	G("profondeur", "Profondeur", 20, 300, 5, t, "mm"),
	G("hauteur", "Hauteur", 10, 200, 5, n, "mm")
], uc = [
	{
		id: "boite-charniere",
		family: "assemblages",
		label: "Boîte à charnière",
		description: "Boîte à encoches dont le couvercle d'une pièce se plie grâce à une charnière vivante (fentes souples).",
		build: As,
		params: [
			...lc(80, 50, 40),
			ic,
			ac,
			sc,
			oc,
			G("pas", "Écart des fentes", .8, 4, .1, 1.5, "mm"),
			G("pont", "Ponts", 1.5, 8, .5, 3, "mm"),
			Ys,
			...nc
		]
	},
	{
		id: "boite-coulissante",
		family: "assemblages",
		label: "Boîte à couvercle coulissant",
		description: "Boîte à encoches, couvercle qui glisse entre rails et rebords, encoche pour le pouce.",
		build: js,
		params: [
			...lc(70, 100, 40),
			ic,
			ac,
			sc,
			oc,
			Ys,
			...nc
		]
	},
	{
		id: "boite-couvercle",
		family: "assemblages",
		label: "Boîte à couvercle emboîtant",
		description: "Boîte à encoches et couvercle à bouchon qui s'emboîte, bouton en option.",
		build: Ms,
		params: [
			...lc(70, 70, 40),
			ic,
			ac,
			sc,
			oc,
			G("jeu", "Jeu du bouchon", .1, 1, .05, .25, "mm"),
			G("debord", "Débord du dessus", 0, 10, .5, 2, "mm"),
			K("bouton", "Bouton", Js, 1),
			Ys,
			...nc
		]
	},
	{
		id: "boite-tiroir",
		family: "assemblages",
		label: "Boîte à tiroir",
		description: "Caisson à encoches ouvert à l'avant et son tiroir, façade avec prise.",
		build: Ns,
		params: [
			...lc(90, 100, 45),
			ic,
			ac,
			sc,
			oc,
			K("poignee", "Prise", ["Trou de bouton", "Prise découpée"], 1),
			Xs,
			{
				...Qs,
				options: [
					"Parois, façade et dessus",
					"Parois et façade",
					"Dessus"
				]
			},
			Zs,
			$s
		]
	},
	{
		id: "boite-polygone",
		family: "assemblages",
		label: "Boîte polygonale",
		description: "Boîte hexagonale (ou de 5 à 12 côtés) : parois à tenons dans un fond à mortaises, couvercle à bouchon.",
		build: Is,
		params: [
			G("cotes", "Côtés", 5, 12, 1, 6),
			G("cote", "Longueur d'un côté", 15, 150, 1, 40, "mm"),
			G("hauteur", "Hauteur", 10, 200, 1, 40, "mm"),
			ic,
			oc,
			sc,
			K("couvercle", "Couvercle", [
				"Aucun",
				"Bouchon",
				"Fermée (collée)"
			], 1),
			Ys,
			...nc
		]
	},
	{
		id: "croisillon",
		family: "assemblages",
		label: "Forme 3D à fentes croisées",
		description: "Deux silhouettes (sapin, étoile, boule, cœur) qui s'emboîtent à angle droit par des fentes à mi-hauteur.",
		build: Vs,
		params: [
			K("forme", "Forme", [
				"Sapin",
				"Étoile",
				"Boule",
				"Cœur"
			], 0),
			G("hauteur", "Hauteur", 30, 300, 1, 100, "mm"),
			ic,
			oc,
			sc,
			K("attache", "Trou d'attache", Js, 1)
		]
	},
	{
		id: "polyedre",
		family: "assemblages",
		label: "Polyèdre à connecteurs",
		description: "Solide de Platon (tétraèdre, cube, octaèdre, dodécaèdre, icosaèdre) : faces à fentes tenues par des connecteurs en V, ajours en option (lanterne).",
		build: Ks,
		params: [
			K("solide", "Solide", Hs.map((e) => e.label), 1),
			G("arete", "Arête", 30, 250, 1, 80, "mm"),
			ic,
			oc,
			sc,
			K("ajours", "Ajours", [
				"Aucun",
				"Rond",
				"Polygone",
				"Étoile"
			], 0)
		]
	},
	{
		id: "abat-jour",
		family: "assemblages",
		label: "Abat-jour en modules",
		description: "Modules identiques qui s'accrochent les uns aux autres par des fentes croisées pour former un anneau d'abat-jour ajouré.",
		build: qs,
		params: [
			G("modules", "Modules", 6, 24, 1, 12),
			G("diametre", "Diamètre", 80, 500, 5, 200, "mm"),
			G("hauteur", "Hauteur", 40, 300, 5, 120, "mm"),
			G("depasse", "Dépassement aux croisements", 5, 40, 1, 12, "mm"),
			ic,
			oc,
			sc,
			K("ajours", "Ajours", [
				"Aucun",
				"Ronds",
				"Losanges",
				"Fentes"
			], 1)
		]
	},
	{
		id: "formes",
		family: "objets",
		label: "Formes géométriques",
		description: "Polygones réguliers, étoiles ou cercles, seuls ou en couronnes emboîtées à empiler, torsion et trou en option.",
		build: Ls,
		params: [
			K("forme", "Forme", [
				"Polygone",
				"Étoile",
				"Cercle"
			], 0),
			G("cotes", "Côtés / branches", 3, 16, 1, 6),
			G("taille", "Taille", 10, 400, 1, 100, "mm"),
			G("nombre", "Couronnes", 1, 30, 1, 1),
			G("pas", "Largeur des couronnes", 1, 50, .5, 8, "mm"),
			G("torsion", "Torsion par couronne (polygone)", -30, 30, .5, 0, "°"),
			G("creux", "Creux de l'étoile", .2, .9, .05, .45),
			G("trou", "Trou central", 0, 50, .5, 0, "mm")
		]
	}
], dc = [
	G("largeur", "Largeur", 20, 400, 1, 100, "mm"),
	G("hauteur", "Hauteur", 20, 400, 1, 100, "mm"),
	K("cadre", "Cadre", [
		"Aucun",
		"Rectangle découpé",
		"Disque découpé",
		"Rectangle marqué",
		"Disque marqué"
	], 0)
], fc = G("ecart", "Écart aux croisements", 0, .6, .05, .15, "mm"), pc = G("graine", "Variante", 1, 999, 1, 1);
function mc(e, t, n = {}) {
	let r = t.largeur, i = t.hauteur, a = t.cadre ?? 0, o = a === 2 || a === 4, s = Math.min(r, i), c = a ? Math.max(2, s * .04) : 0, l = n.fit === !1 ? e : qa(e, o ? s : r, o ? s : i, c);
	o ? l = Ja(l, s / 2, s / 2, s / 2 - c) : n.fit === !1 && (l = Ya(l, c, c, r - c, i - c));
	let u = Gi(l, {
		gap: t.ecart ?? .15,
		snap: .01
	}), d = u.filter((e) => e.length >= 2).map((e) => Mo(e, !1)).join(""), f = (n.fills ?? "") + (d ? U(d, wo) : ""), p = o ? s : r, m = o ? s : i;
	(a === 1 || a === 3) && (f += U(`M0 0 H${H(p)} V${H(m)} H0 Z`, a === 1 ? Eo : To)), o && (f += jo(s / 2, s / 2, s / 2 - (a === 4 ? .5 : 0), a === 2 ? Eo : To));
	let h = u.length || !n.fills ? [`${u.length} tracés gravés au trait.`] : [];
	return {
		svg: ko(p, m, f),
		widthMm: p,
		heightMm: m,
		notes: [...h, ...n.notes ?? []],
		advice: is.motif
	};
}
function hc(e) {
	let t = e.cadre === 2 || e.cadre === 4, n = Math.min(e.largeur, e.hauteur), r = e.cadre ? Math.max(2, n * .04) : 0;
	return {
		w: (t ? n : e.largeur) - 2 * r,
		h: (t ? n : e.hauteur) - 2 * r,
		m: r
	};
}
var gc = (e, t) => t ? e.map((e) => e.map(([e, n]) => [e + t, n + t])) : e, _c = [
	{
		id: "decor",
		family: "motifs",
		label: "Décor classique, d'artiste ou tissu",
		description: "Motifs de surface : au trait (art déco, Wright, Mondrian, Riley, Albers, chevrons, écailles, vagues japonaises, frise grecque…) ou en aplats deux tons (pied-de-poule, prince-de-Galles, vichy, écossais, tweed, damier, jacquard).",
		params: [
			...dc,
			{
				...Xs,
				label: "Décor",
				options: ba.map((e) => e.label),
				max: ba.length - 1
			},
			Zs,
			$s,
			pc,
			fc
		],
		build: (e) => {
			let t = hc(e), n = ba[Math.round(e.decor)] ?? ba[0], r = {
				pas: La(n.id) * e.decorEchelle / 100,
				seed: e.graine,
				inverse: e.decorInverse >= .5
			};
			if (Ra(n.id)) {
				let i = e.cadre === 2 || e.cadre === 4, a = Math.min(e.largeur, e.hauteur), o = i ? Na(a / 2, a / 2, a / 2 - t.m) : ys(t.m, t.m, t.w, t.h), s = Ua(n.id, o, r), c = Math.round(Wa(s) / 100);
				return mc([], e, {
					fit: !1,
					fills: gs(s),
					notes: [`${n.label} : ${n.description}`, `Aplats gravés : ${c} cm².`]
				});
			}
			return mc(gc(Ba(n.id, t.w, t.h, r), t.m), e, {
				fit: !1,
				notes: [`${n.label} : ${n.description}`]
			});
		}
	},
	{
		id: "subdivision",
		family: "motifs",
		label: "Subdivision",
		description: "L'espace découpé récursivement en sous-espaces enfants : coupes, quadtree, triangles, polygones, cercles dans les cercles ; feuilles remplies.",
		params: [
			...dc,
			K("mode", "Découpage", po, 0),
			G("profondeur", "Profondeur max.", 1, 12, 1, 6),
			G("minimum", "Profondeur min.", 0, 12, 1, 2),
			G("chance", "Chance de se diviser", 0, 100, 1, 70, "%"),
			G("irregularite", "Irrégularité des coupes", 0, 100, 1, 60, "%"),
			G("enfants", "Enfants (cercles, triangles)", 2, 12, 1, 4),
			G("retrait", "Marge entre enfants", 0, 10, .1, 0, "mm"),
			K("remplissage", "Remplissage des feuilles", mo, 0),
			G("pas", "Pas du remplissage", .3, 10, .1, 1.5, "mm"),
			pc,
			fc
		],
		build: (e) => {
			let t = hc(e);
			return mc(gc(Co({
				mode: e.mode,
				depth: e.profondeur,
				minDepth: Math.min(e.minimum, e.profondeur),
				chance: e.chance,
				ratio: e.irregularite,
				inset: e.retrait,
				leaf: e.remplissage,
				leafStep: e.pas,
				children: e.enfants,
				w: t.w,
				h: t.h,
				seed: e.graine
			}), t.m), e, { fit: !1 });
		}
	},
	{
		id: "arbre",
		family: "motifs",
		label: "Arbre",
		description: "Branches récursives et courbes ; chaque jonction n'est brûlée qu'une fois.",
		params: [
			...dc,
			G("profondeur", "Profondeur", 1, 12, 1, 8),
			G("branches", "Branches", 1, 5, 1, 2),
			G("angle", "Ouverture", 5, 90, 1, 24, "°"),
			G("rapport", "Raccourcissement", .5, .92, .01, .74),
			G("courbure", "Courbure", 0, 100, 1, 30),
			G("gravite", "Gravité", -100, 100, 1, 0),
			G("alea", "Irrégularité", 0, 100, 1, 25),
			G("evase", "Évasement", 0, 100, 1, 0),
			pc,
			fc
		],
		build: (e) => mc(Za({
			depth: e.profondeur,
			branches: e.branches,
			angle: e.angle,
			ratio: e.rapport,
			bend: e.courbure,
			gravity: e.gravite,
			jitter: e.alea,
			spread: e.evase,
			taper: 0,
			seed: e.graine
		}), e)
	},
	{
		id: "corail",
		family: "motifs",
		label: "Corail",
		description: "Croissance vers des points attracteurs (colonisation de l'espace) : corail, racines, lichen.",
		params: [
			...dc,
			K("forme", "Forme", [
				"Disque",
				"Buisson",
				"Carré"
			], 0),
			G("points", "Densité", 100, 2e3, 50, 600),
			G("pas", "Pas de croissance", .5, 5, .1, 1.6),
			G("portee", "Portée", 5, 60, 1, 20),
			G("germes", "Germes", 1, 12, 1, 1),
			pc,
			fc
		],
		build: (e) => mc(Qa({
			attractors: e.points,
			step: e.pas,
			kill: e.pas * 1.6,
			reach: e.portee,
			seeds: e.germes,
			seed: e.graine,
			shape: e.forme
		}), e)
	},
	{
		id: "spirographe",
		family: "motifs",
		label: "Spirographe",
		description: "Roue qui tourne dans (ou autour d') un anneau, en couches décalées.",
		params: [
			...dc,
			G("anneau", "Dents de l'anneau", 20, 150, 1, 105),
			G("roue", "Dents de la roue", 5, 120, 1, 38),
			G("crayon", "Position du crayon", .1, 1.5, .05, .8),
			K("dehors", "Roue", ["Dedans", "Dehors"], 0),
			G("couches", "Couches", 1, 12, 1, 1),
			G("decalage", "Décalage des couches", 0, 360, 1, 30, "°"),
			fc
		],
		build: (e) => mc($a({
			ring: e.anneau,
			wheel: e.roue,
			pen: e.crayon,
			layers: e.couches,
			outside: e.dehors,
			turnLayers: e.decalage * e.couches
		}), e)
	},
	{
		id: "guilloche",
		family: "motifs",
		label: "Guilloché",
		description: "Anneaux ondulés déphasés, comme un cadran de montre ou un billet.",
		params: [
			...dc,
			G("anneaux", "Anneaux", 2, 80, 1, 24),
			G("ondes", "Ondulations", 2, 60, 1, 18),
			G("amplitude", "Amplitude", 0, 30, .5, 6),
			G("phase", "Déphasage", 0, 90, 1, 12, "°"),
			G("centre", "Centre vide", 0, 80, 1, 15, "%"),
			G("torsion", "Torsion", 0, 12, 1, 1),
			fc
		],
		build: (e) => mc(to({
			rings: e.anneaux,
			waves: e.ondes,
			amp: e.amplitude,
			phase: e.phase,
			inner: e.centre,
			twist: e.torsion
		}), e)
	},
	{
		id: "rosace",
		family: "motifs",
		label: "Rosace",
		description: "Pétales en couches alternées.",
		params: [
			...dc,
			G("petales", "Pétales", 3, 48, 1, 12),
			G("couches", "Couches", 1, 10, 1, 3),
			G("largeur_p", "Largeur des pétales", 20, 200, 5, 90, "%"),
			G("alterne", "Alternance", 0, 100, 5, 50, "%"),
			G("coeur", "Cœur", 0, 60, 1, 12, "%"),
			K("bombe", "Pétales", ["Pointus", "Bombés"], 0),
			fc
		],
		build: (e) => mc(no({
			petals: e.petales,
			layers: e.couches,
			width: e.largeur_p,
			offset: e.alterne,
			inner: e.coeur,
			heart: e.bombe
		}), e)
	},
	{
		id: "truchet",
		family: "motifs",
		label: "Truchet",
		description: "Tuiles tournées au hasard qui forment des chemins continus.",
		params: [
			...dc,
			G("colonnes", "Colonnes", 2, 60, 1, 12),
			G("lignes", "Lignes", 2, 60, 1, 12),
			K("style", "Tuiles", [
				"Arcs",
				"Diagonales",
				"Traits"
			], 0),
			pc,
			fc
		],
		build: (e) => mc(ro({
			cols: e.colonnes,
			rows: e.lignes,
			style: e.style,
			seed: e.graine
		}), e)
	},
	{
		id: "labyrinthe",
		family: "motifs",
		label: "Labyrinthe",
		description: "Labyrinthe parfait (un seul chemin), entrée en haut à gauche, sortie en bas à droite.",
		params: [
			...dc,
			G("colonnes", "Colonnes", 3, 80, 1, 16),
			G("lignes", "Lignes", 3, 80, 1, 16),
			pc,
			fc
		],
		build: (e) => mc(io({
			cols: e.colonnes,
			rows: e.lignes,
			seed: e.graine
		}), e)
	},
	{
		id: "flux",
		family: "motifs",
		label: "Champ de flux",
		description: "Lignes qui suivent un courant, régulièrement espacées : elles ne se croisent jamais.",
		params: [
			...dc,
			G("espacement", "Espacement", .5, 10, .1, 2, "mm"),
			G("echelle", "Taille des tourbillons", 5, 200, 1, 40, "mm"),
			G("tourbillon", "Spirale", -100, 100, 1, 0),
			G("longueur", "Longueur max.", 5, 600, 5, 200, "mm"),
			pc,
			fc
		],
		build: (e) => mc(ao({
			w: e.cadre === 2 || e.cadre === 4 ? Math.min(e.largeur, e.hauteur) : e.largeur,
			h: e.cadre === 2 || e.cadre === 4 ? Math.min(e.largeur, e.hauteur) : e.hauteur,
			sep: e.espacement,
			scale: e.echelle,
			swirl: e.tourbillon,
			maxLen: e.longueur,
			seed: e.graine
		}), e, { fit: !1 })
	},
	{
		id: "harmonographe",
		family: "motifs",
		label: "Harmonographe",
		description: "Tracé de deux pendules amortis ; beaucoup de croisements, interrompus pour ne pas brûler.",
		params: [
			...dc,
			G("f1", "Fréquence 1", 1, 8, .01, 2),
			G("f2", "Fréquence 2", 1, 8, .01, 3.01),
			G("f3", "Fréquence 3", 1, 8, .01, 3),
			G("f4", "Fréquence 4", 1, 8, .01, 2.005),
			G("amorti", "Amortissement", 0, 100, 1, 20),
			G("phase", "Déphasage", 0, 360, 1, 90, "°"),
			G("duree", "Durée", 10, 150, 1, 60),
			pc,
			{
				...fc,
				default: .1
			}
		],
		build: (e) => mc(oo({
			f1: e.f1,
			f2: e.f2,
			f3: e.f3,
			f4: e.f4,
			damping: e.amorti,
			phase: e.phase,
			length: e.duree,
			seed: e.graine
		}), e)
	},
	{
		id: "ondes",
		family: "motifs",
		label: "Ondes",
		description: "Lignes empilées en relief, faces cachées : aucune ne croise celle de devant.",
		params: [
			...dc,
			G("lignes", "Lignes", 5, 200, 1, 60),
			G("amplitude", "Hauteur des vagues", 1, 100, 1, 18, "mm"),
			G("echelle", "Largeur des vagues", 2, 100, 1, 12, "mm"),
			G("pic", "Relief central", 0, 100, 1, 60, "%"),
			pc,
			fc
		],
		build: (e) => mc(so({
			w: e.largeur,
			h: e.hauteur,
			lines: e.lignes,
			amp: e.amplitude,
			scale: e.echelle,
			peak: e.pic,
			seed: e.graine
		}), e, { fit: !1 })
	},
	{
		id: "repetition",
		family: "motifs",
		label: "Motif répété",
		description: "Une tuile (forme de base, imbriquée) répétée en grille, quinconce, hexagones, rosace, miroir ou anneaux.",
		params: [
			...dc,
			K("forme", "Tuile", co, 2),
			G("cotes", "Côtés / branches", 3, 16, 1, 6),
			G("creux", "Creux", .1, 1, .05, .45),
			G("imbrication", "Contours imbriqués", 1, 8, 1, 1),
			G("taille", "Taille de la tuile", 2, 100, .5, 12, "mm"),
			K("repetition", "Répétition", lo, 0),
			G("ecartX", "Écart horizontal", -50, 50, .5, 2, "mm"),
			G("ecartY", "Écart vertical", -50, 50, .5, 2, "mm"),
			G("nombre", "Copies (rosace)", 3, 72, 1, 12),
			G("anneaux", "Anneaux", 1, 12, 1, 4),
			G("rotation", "Rotation", 0, 360, 1, 0, "°"),
			G("pasRotation", "Rotation progressive", -45, 45, .5, 0, "°"),
			G("pasEchelle", "Échelle progressive", -10, 10, .5, 0, "%"),
			fc
		],
		build: (e) => {
			let t = e.cadre === 2 || e.cadre === 4, n = t ? Math.min(e.largeur, e.hauteur) : e.largeur, r = t ? Math.min(e.largeur, e.hauteur) : e.hauteur;
			return mc(fo({
				shape: e.forme,
				sides: e.cotes,
				inner: e.creux,
				size: e.taille,
				repeat: e.repetition,
				count: e.nombre,
				rings: e.anneaux,
				gapX: e.ecartX,
				gapY: e.ecartY,
				rotate: e.rotation,
				rotStep: e.pasRotation,
				scaleStep: e.pasEchelle,
				nested: e.imbrication,
				w: n,
				h: r
			}), e, { fit: !1 });
		}
	}
], vc = [
	{
		id: "grille",
		family: "essais",
		label: "Grille d'essais",
		description: "Puissance × vitesse, une case par réglage : à graver avant toute nouvelle matière.",
		build: Qo,
		params: [
			G("puissances", "Puissances", 2, 8, 1, 5),
			G("pmin", "Puissance min.", 5, 100, 5, 20, "%"),
			G("pmax", "Puissance max.", 5, 100, 5, 100, "%"),
			G("vitesses", "Vitesses", 2, 8, 1, 4),
			G("vmin", "Vitesse min.", 100, 6e3, 100, 600, "mm/min"),
			G("vmax", "Vitesse max.", 100, 6e3, 100, 3e3, "mm/min"),
			G("case", "Case", 4, 20, 1, 8, "mm"),
			K("decoupe", "Découper le cadre", Js, 0)
		]
	},
	{
		id: "boite",
		family: "assemblages",
		label: "Boîte à encoches",
		description: "Six panneaux qui s'emboîtent, couvercle gravé.",
		build: Ho,
		params: [
			G("largeur", "Largeur", 20, 300, 5, 60, "mm"),
			G("profondeur", "Profondeur", 20, 300, 5, 40, "mm"),
			G("hauteur", "Hauteur", 10, 200, 5, 30, "mm"),
			G("epaisseur", "Épaisseur", 1, 10, .1, 3, "mm"),
			G("creneau", "Créneau", 3, 30, 1, 8, "mm"),
			sc,
			oc,
			K("couvercle", "Couvercle", Js, 1),
			Ys,
			...nc
		]
	},
	{
		id: "engrenages",
		family: "objets",
		label: "Engrenages",
		description: "Deux roues dentées qui engrènent, avec axe et évidements.",
		build: Wo,
		params: [
			G("dents1", "Dents (grande)", 8, 80, 1, 24),
			G("dents2", "Dents (petite, 0 = aucune)", 0, 60, 1, 12),
			G("module", "Module", 1, 5, .5, 2, "mm"),
			G("axe", "Axe", 1, 20, .5, 5, "mm"),
			G("rayons", "Rayons (0 = plein)", 0, 8, 1, 5)
		]
	},
	{
		id: "puzzle",
		family: "objets",
		label: "Puzzle",
		description: "Pièces à tenons, motif gravé à travers les pièces.",
		build: Go,
		params: [
			G("colonnes", "Colonnes", 2, 12, 1, 4),
			G("lignes", "Lignes", 2, 12, 1, 3),
			G("piece", "Pièce", 10, 50, 1, 20, "mm"),
			G("coins", "Coins arrondis", 0, 10, 1, 2, "mm"),
			G("graine", "Variante", 1, 99, 1, 1),
			Ys
		]
	},
	{
		id: "tampon",
		family: "objets",
		label: "Tampon",
		description: "Fond creusé, motif en relief et en miroir.",
		build: Ko,
		params: [
			G("taille", "Taille", 15, 100, 1, 40, "mm"),
			K("forme", "Forme", [
				"Étoile",
				"Cœur",
				"Fleur"
			], 0),
			G("branches", "Branches de l'étoile", 4, 12, 1, 6),
			K("anneau", "Anneau", Js, 1),
			K("miroir", "Miroir", Js, 1)
		]
	},
	{
		id: "porte-cles",
		family: "objets",
		label: "Porte-clés",
		description: "Plaque arrondie, trou, bordure marquée, motif gravé.",
		build: qo,
		params: [
			G("largeur", "Largeur", 20, 120, 1, 60, "mm"),
			G("hauteur", "Hauteur", 10, 60, 1, 26, "mm"),
			G("rayon", "Rayon des coins", 0, 20, 1, 6, "mm"),
			G("trou", "Trou", 2, 10, .5, 5, "mm"),
			K("bordure", "Bordure", Js, 1),
			{
				...Ys,
				default: 2
			},
			...rc
		]
	},
	{
		id: "pendentif",
		family: "objets",
		label: "Pendentif",
		description: "Disque, bélière, anneau marqué, motif gravé.",
		build: Jo,
		params: [
			G("diametre", "Diamètre", 15, 100, 1, 38, "mm"),
			G("trou", "Bélière", 1, 8, .5, 2.8, "mm"),
			K("bordure", "Anneau", Js, 1),
			Ys,
			...rc
		]
	},
	{
		id: "dessous",
		family: "objets",
		label: "Dessous de verre",
		description: "Disque découpé, anneaux marqués, rosace gravée.",
		build: Yo,
		params: [
			G("diametre", "Diamètre", 50, 150, 1, 90, "mm"),
			G("anneaux", "Anneaux", 0, 4, 1, 2),
			{
				...Ys,
				default: 4
			},
			...rc
		]
	},
	{
		id: "regle",
		family: "objets",
		label: "Règle",
		description: "Graduations au millimètre marquées, repères gravés, contour découpé.",
		build: Xo,
		params: [G("longueur", "Longueur", 5, 40, 1, 15, "cm"), G("largeur", "Largeur", 15, 50, 1, 25, "mm")]
	},
	...uc,
	..._c
];
function yc(e) {
	return vc.find((t) => t.id === e) ?? null;
}
function bc(e, t) {
	let n = {};
	for (let r of e.params) {
		let e = t ? Number(t[r.key]) : NaN, i = Number.isFinite(e) && t?.[r.key] !== "" && t?.[r.key] !== null ? e : r.default;
		n[r.key] = Oo(Math.round(i / r.step) * r.step, r.min, r.max);
	}
	return n;
}
// src/addons/grbl/pattern.ts
var xc = "sonic-laser-pattern", Sc = class extends pe {
	constructor(...e) {
		super(...e), this.pattern = "pendentif", this.params = "", this.feature = null, this.defaultCommand = "build", this.state = {
			status: "idle",
			error: null,
			supported: !0,
			allowed: "unknown",
			active: !1,
			pattern: "",
			label: "",
			description: "",
			params: {},
			specs: [],
			svg: "",
			widthMm: 0,
			heightMm: 0,
			ops: null,
			notes: [],
			advice: [],
			assembly: null,
			thicknessMm: 3,
			seq: 0,
			catalog: vc.map((e) => ({
				id: e.id,
				label: e.label,
				description: e.description,
				family: e.family ?? "objets"
			})),
			families: Do
		}, this.live = {}, this.fromParams = {}, this.offs = [], this.lastKey = "";
	}
	commands() {
		return { build: () => this.build(!0) };
	}
	disconnectedCallback() {
		this.offs.forEach((e) => e()), this.offs = [], super.disconnectedCallback();
	}
	updated(e) {
		if (super.updated(e), e.has("control") || e.has("params")) {
			if (this.offs.forEach((e) => e()), this.offs = [], this.control) {
				let e = (e) => {
					let t = e && typeof e == "object" ? e : {};
					this.live = {
						pattern: typeof t.pattern == "string" ? t.pattern : void 0,
						params: t.params && typeof t.params == "object" ? t.params : void 0
					}, this.build(!1);
				};
				e(se(v(this.control))), this.offs.push(P(this.control, e));
			}
			if (this.params) {
				let e = (e) => {
					this.fromParams = e && typeof e == "object" ? e : {}, this.build(!1);
				};
				e(se(v(this.params))), this.offs.push(P(this.params, e));
			}
		}
		(e.has("pattern") || e.has("params") || e.has("control")) && this.build(!1);
	}
	build(e) {
		let t = this.live.pattern || this.pattern, n = yc(t);
		if (!n) return this.patch({
			status: "error",
			error: `modèle inconnu : ${t} (connus : ${vc.map((e) => e.id).join(", ")})`
		}), !1;
		let r = bc(n, {
			...this.fromParams,
			...this.live.params ?? {}
		}), i = JSON.stringify([t, r]);
		if (!e && i === this.lastKey) return !0;
		this.lastKey = i;
		try {
			let e = n.build(r);
			return this.patch({
				status: "ready",
				error: null,
				active: !0,
				pattern: n.id,
				label: n.label,
				description: n.description,
				params: r,
				specs: n.params,
				svg: e.svg,
				widthMm: Math.round(e.widthMm * 10) / 10,
				heightMm: Math.round(e.heightMm * 10) / 10,
				ops: e.ops ?? null,
				notes: e.notes,
				advice: e.advice,
				assembly: e.assembly ?? null,
				thicknessMm: r.epaisseur > 0 ? r.epaisseur : 3,
				seq: this.state.seq + 1
			}), !0;
		} catch (e) {
			return this.patch({
				status: "error",
				error: e instanceof Error ? e.message : "modèle impossible à construire"
			}), !1;
		}
	}
};
F([s({ type: String })], Sc.prototype, "pattern", void 0), F([s({ type: String })], Sc.prototype, "params", void 0), Sc = F([o(xc)], Sc);
// src/addons/grbl/solid3d.ts
var Cc = {
	"+x": [
		1,
		0,
		0
	],
	"-x": [
		-1,
		0,
		0
	],
	"+y": [
		0,
		1,
		0
	],
	"-y": [
		0,
		-1,
		0
	],
	"+z": [
		0,
		0,
		1
	],
	"-z": [
		0,
		0,
		-1
	]
}, wc = (e, t) => [
	e[1] * t[2] - e[2] * t[1],
	e[2] * t[0] - e[0] * t[2],
	e[0] * t[1] - e[1] * t[0]
];
function Tc(e, t) {
	let n = Cc[e], r = Cc[t], i = wc(n, r);
	if (Math.abs(i[0]) + Math.abs(i[1]) + Math.abs(i[2]) < .5) throw Error(`axes parallèles : ${e}, ${t}`);
	let a = n[0], o = r[0], s = i[0], c = r[1], l = i[1], u = r[2], d = i[2], f = Math.asin(Math.max(-1, Math.min(1, s))), p, m;
	Math.abs(s) < .9999999 ? (p = Math.atan2(-l, d), m = Math.atan2(-o, a)) : (p = Math.atan2(u, c), m = 0);
	let h = (e) => Math.round(e * 180 / Math.PI * 1e3) / 1e3 + 0;
	return [
		h(p),
		h(f),
		h(m)
	];
}
function Ec(e, t, n, r) {
	let i = Cc[e.right], a = Cc[e.up], o = wc(i, a);
	return [
		e.at[0] + i[0] * t + a[0] * n + o[0] * r,
		e.at[1] + i[1] * t + a[1] * n + o[1] * r,
		e.at[2] + i[2] * t + a[2] * n + o[2] * r
	];
}
function Dc(e) {
	let t = (e ?? "").trim().toLowerCase(), n = /^#([0-9a-f]{6})$/.exec(t) ?? /^#([0-9a-f]{3})$/.exec(t);
	if (!n) return t === "red" ? "cut" : t === "blue" ? "mark" : "engrave";
	let r = n[1].length === 3 ? n[1].split("").map((e) => e + e).join("") : n[1], i = parseInt(r.slice(0, 2), 16), a = parseInt(r.slice(2, 4), 16), o = parseInt(r.slice(4, 6), 16);
	return i > 150 && a < 110 && o < 140 && i > o + 40 ? "cut" : o > 140 && i < 110 && o > i + 40 ? "mark" : "engrave";
}
function Oc(e) {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += e[r][0] * e[n][1] - e[n][0] * e[r][1];
	return t / 2;
}
function kc(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
function Ac(e, t, n) {
	let r = [];
	for (let n of e) {
		let e = r[r.length - 1];
		(!e || Math.hypot(n[0] - e[0], n[1] - e[1]) >= t) && r.push(n);
	}
	let i = e[e.length - 1];
	if (r.length > 1 && i && r[r.length - 1] !== i && (r[r.length - 1] = i), r.length <= n) return r;
	let a = r.length / n;
	return Array.from({ length: n }, (e, t) => r[Math.min(r.length - 1, Math.round(t * a))]);
}
function jc(e) {
	let t = Ac(e, .05, 1e3);
	return t.length > 2 && Math.hypot(t[0][0] - t[t.length - 1][0], t[0][1] - t[t.length - 1][1]) < .05 && t.pop(), t;
}
var Mc = 15e4, Nc = 12e3, Pc = 4e3, Fc = 150, Ic = 60, Lc = .55, Rc = .3, zc = (e) => Math.round(e * 100) / 100;
function Bc(e, t = {}) {
	let n = Number.isFinite(t.t) && t.t > 0 ? Math.min(30, t.t) : 3, r = wi(e), i = r.unitMm, a = [], o = [], s = [], c = [];
	for (let e of r.shapes) {
		let t = [], n = e.stroke && e.stroke !== "none" ? Dc(e.stroke) : null, r = e.fill && e.fill !== "none" ? Dc(e.fill) : null;
		for (let c of e.lines) {
			let e = c.ring.map(([e, t]) => [e * i, t * i]);
			e.length < 2 || (n === "cut" ? (c.closed || e.length > 2 && Math.hypot(e[0][0] - e[e.length - 1][0], e[0][1] - e[e.length - 1][1]) < .05) && e.length > 2 ? a.push(jc(e)) : o.push(e) : n && s.push({
				pts: e,
				kind: n
			}), r && r !== "cut" && c.closed && e.length > 2 && t.push(jc(e)));
		}
		t.length && c.push(t);
	}
	let l = r.width * i, u = r.height * i, d = a.filter((e) => e.length > 2).map((e) => ({
		ring: e,
		a: Math.abs(Oc(e))
	})).sort((e, t) => t.a - e.a), f = d.map((e, t) => d.slice(0, t).filter((t) => t.a > e.a && kc(e.ring[0], t.ring)).length), p = [], m = [];
	d.forEach((e, t) => {
		if (f[t] % 2 == 0) {
			let n = e.ring.map((e) => e[0]), r = e.ring.map((e) => e[1]);
			m[t] = p.length, p.push({
				ring: e.ring,
				holes: [],
				cuts: [],
				lines: [],
				decals: [],
				cx: (Math.min(...n) + Math.max(...n)) / 2,
				cy: (Math.min(...r) + Math.max(...r)) / 2
			});
		}
	}), d.forEach((e, t) => {
		if (f[t] % 2 == 1) {
			for (let n = t - 1; n >= 0; n--) if (f[n] % 2 == 0 && kc(e.ring[0], d[n].ring)) {
				p[m[n]].holes.push(e.ring);
				break;
			}
		}
	});
	let h = [];
	if (!p.length) {
		if (!(l > 0 && u > 0) || !s.length && !c.length) return null;
		p.push({
			ring: [
				[0, 0],
				[l, 0],
				[l, u],
				[0, u]
			],
			holes: [],
			cuts: [],
			lines: [],
			decals: [],
			cx: l / 2,
			cy: u / 2
		}), h.push("Aucun contour découpé : le motif est montré sur une planche de la taille du dessin.");
	}
	let g = (e) => {
		let t = null, n = Infinity;
		return p.forEach((r) => {
			if (kc(e, r.ring)) {
				let e = Math.abs(Oc(r.ring));
				e < n && (n = e, t = r);
			}
		}), t;
	}, _ = (e) => e[Math.floor(e.length / 2)];
	for (let e of o) g(_(e))?.cuts.push(e);
	for (let e of s) g(_(e.pts))?.lines.push(e);
	for (let e of c) {
		let t = /* @__PURE__ */ new Map();
		for (let n of e) {
			let e = g(n[0]);
			e && t.set(e, [...t.get(e) ?? [], n]);
		}
		for (let [e, n] of t) e.decals.push(n);
	}
	let v = p.reduce((e, t) => e + t.decals.reduce((e, t) => e + t.length, 0), 0), y = t.mode === "monte" && !!t.assembly?.some((e) => e.place), b = (e) => {
		if (!y) return {
			o: [0, 0],
			at: [
				-l / 2,
				n / 2,
				-u / 2
			],
			right: "+x",
			up: "-z"
		};
		let r = t.assembly.find((t) => e.cx >= t.x && e.cx <= t.x + t.w && e.cy >= t.y && e.cy <= t.y + t.h);
		return r?.place ? {
			...r.place,
			o: [r.x + r.place.o[0], r.y + r.place.o[1]]
		} : null;
	}, x = t.wood !== !1, S = typeof t.color == "string" && /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : "#dcb98c", C = [], w = [], T = 0, E = 0, D = 0;
	if (p.forEach((e, t) => {
		let r = b(e);
		if (!r) return;
		T++;
		let i = Tc(r.right, r.up), a = (e) => [zc(e[0] - r.o[0]), zc(r.o[1] - e[1])], o = {
			at: r.at.map(zc),
			rot: i
		};
		C.push({
			name: `piece${t}`,
			extrude: {
				pts: Ac(e.ring, .05, 1e3).map(a),
				depth: n
			},
			...o,
			color: S,
			...x ? { tex: "bois" } : {}
		});
		for (let t of e.holes) w.push({
			extrude: {
				pts: Ac(t, .05, 1e3).map(a),
				depth: n + .3
			},
			...o,
			color: "#2b1d14"
		});
		let s = [];
		for (let t of e.decals) v <= Ic && t.length === 1 ? w.push({
			extrude: {
				pts: Ac(t[0], .05, 1e3).map(a),
				depth: .14
			},
			off: [
				0,
				0,
				n / 2 + .07
			],
			...o,
			color: "#4a2f1d"
		}) : s.push(t);
		let c = /* @__PURE__ */ new Map(), l = (e) => {
			let t = c.get(e);
			t?.lines.length && w.push({
				tube: {
					lines: t.lines,
					r: t.r
				},
				...o,
				color: t.col
			}), c.delete(e);
		}, u = (e, t, r) => {
			let i = Ac(e, .25, Nc).map(a);
			if (i.length < 2) return;
			if (D + i.length > Mc) {
				E++;
				return;
			}
			D += i.length;
			let o = `${t}|${r}`, s = c.get(o);
			s && (s.n + i.length > Nc || s.lines.length >= Pc) && (l(o), s = void 0), s || c.set(o, s = {
				r: t,
				col: r,
				lines: [],
				n: 0
			}), s.lines.push(i.map(([e, r]) => [
				e,
				r,
				zc(n / 2 + t * .4)
			])), s.n += i.length;
		};
		for (let t of e.lines) u(t.pts, t.kind === "mark" ? .22 : .3, t.kind === "mark" ? "#7c5a3c" : "#4a2f1d");
		for (let t of e.cuts) u(t, .2, "#2b1d14");
		for (let e of s) for (let [t, n] of Ti(e, Lc)) u([t, n], Rc, "#4a2f1d");
		for (let e of [...c.keys()]) l(e);
	}), !T) return null;
	E && h.push(`Aperçu 3D allégé : ${E} traits gravés ne sont pas montrés.`);
	let O = {}, k = [], A = (e, t) => {
		for (let n = 0; n * Fc < e.length; n++) O[`${t}${n}`] = { parts: e.slice(n * Fc, (n + 1) * Fc) }, k.push({
			model: `${t}${n}`,
			at: [
				0,
				0,
				0
			]
		});
	};
	A(C, "p"), A(w, "d");
	let j = Vc(C, n), M = y ? Math.max(30, Math.max(j.w, j.d) * .25) : Math.max(8, Math.max(j.w, j.d) * .05);
	return O.sol = { parts: [{
		name: "plateau",
		box: [
			zc(j.w + 2 * M),
			2,
			zc(j.d + 2 * M)
		],
		at: [
			zc(j.cx),
			-1,
			zc(j.cz)
		],
		color: "#fbf3e6"
	}] }, k.push({
		model: "sol",
		at: [
			0,
			j.y0,
			0
		]
	}), {
		monde: {
			unite: "mm",
			look: "doux",
			shadows: "portees",
			lumiere: {
				azimut: -40,
				hauteur: 42
			},
			ciel: "#f6efe3",
			detail: "high",
			models: O,
			place: k
		},
		pieces: T,
		assembled: y,
		notes: h
	};
}
function Vc(e, t) {
	let n = Infinity, r = -Infinity, i = Infinity, a = -Infinity, o = Infinity;
	for (let s of e) {
		let e = s.extrude, c = s.rot, l = s.at;
		for (let [s, u] of e.pts) for (let e of [-t / 2, t / 2]) {
			let t = Hc(c, [
				s,
				u,
				e
			]), d = t[0] + l[0], f = t[1] + l[1], p = t[2] + l[2];
			n = Math.min(n, d), r = Math.max(r, d), i = Math.min(i, p), a = Math.max(a, p), o = Math.min(o, f);
		}
	}
	return Number.isFinite(n) ? {
		w: r - n,
		d: a - i,
		cx: (n + r) / 2,
		cz: (i + a) / 2,
		y0: Math.abs(o) < 1e-6 ? 0 : o
	} : {
		w: 100,
		d: 100,
		cx: 0,
		cz: 0,
		y0: 0
	};
}
function Hc(e, t) {
	let [n, r, i] = e.map((e) => e * Math.PI / 180), a = Math.cos(n), o = Math.sin(n), s = Math.cos(r), c = Math.sin(r), l = Math.cos(i), u = Math.sin(i), d = a * l, f = a * u, p = o * l, m = o * u, h = [
		s * l,
		f + p * c,
		m - d * c,
		-s * u,
		d - m * c,
		p + f * c,
		c,
		-o * s,
		a * s
	];
	return [
		h[0] * t[0] + h[3] * t[1] + h[6] * t[2],
		h[1] * t[0] + h[4] * t[1] + h[7] * t[2],
		h[2] * t[0] + h[5] * t[1] + h[8] * t[2]
	];
}
// src/addons/grbl/laser3d.ts
var Uc = "sonic-laser-3d", Wc = class extends pe {
	constructor(...e) {
		super(...e), this.svgFrom = "", this.mode = "monte", this.thickness = 0, this.color = "", this.feature = null, this.defaultCommand = "build", this.state = {
			status: "idle",
			error: null,
			supported: !0,
			allowed: "unknown",
			active: !1,
			monde: null,
			pieces: 0,
			assembled: !1,
			canAssemble: !1,
			thicknessMm: 3,
			notes: [],
			seq: 0
		}, this.source = null, this.live = {}, this.offs = [], this.timer = null, this.lastKey = "", this.lastSvg = "", this.fetchSeq = 0;
	}
	commands() {
		return { build: () => this.build(!0) };
	}
	disconnectedCallback() {
		this.offs.forEach((e) => e()), this.offs = [], this.timer && clearTimeout(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		if (super.updated(e), e.has("svgFrom") || e.has("control")) {
			if (this.offs.forEach((e) => e()), this.offs = [], this.svgFrom) {
				let e = (e) => this.readSource(e);
				e(se(v(this.svgFrom))), this.offs.push(P(this.svgFrom, e));
			} else this.source = null;
			if (this.control) {
				let e = (e) => {
					let t = e && typeof e == "object" ? e : {};
					this.live = {
						mode: typeof t.mode == "string" ? t.mode : void 0,
						thickness: Number.isFinite(Number(t.thickness)) && t.thickness !== null && t.thickness !== "" ? Number(t.thickness) : void 0
					}, this.schedule();
				};
				e(se(v(this.control))), this.offs.push(P(this.control, e));
			}
		}
		[
			"svgFrom",
			"mode",
			"thickness",
			"color"
		].some((t) => e.has(t)) && this.schedule();
	}
	readSource(e) {
		let t = e && typeof e == "object" ? e : null, n = Array.isArray(t?.assembly) ? t.assembly : null, r = Number(t?.thicknessMm) > 0 ? Number(t.thicknessMm) : null, i = Rr(e);
		if (i) {
			this.source = {
				svg: i,
				assembly: n,
				thickness: r
			}, this.schedule();
			return;
		}
		let a = Lr(e);
		if (!a) {
			this.source = null, this.schedule();
			return;
		}
		let o = ++this.fetchSeq;
		fetch(a.url).then((e) => e.text()).then((e) => {
			if (o !== this.fetchSeq) return;
			let t = Rr(e);
			this.source = t ? {
				svg: t,
				assembly: null,
				thickness: null
			} : null, this.schedule();
		}).catch(() => {
			o === this.fetchSeq && this.patch({
				status: "error",
				error: "fichier SVG illisible"
			});
		});
	}
	schedule() {
		this.timer && clearTimeout(this.timer), this.timer = setTimeout(() => {
			this.timer = null, this.build(!1);
		}, 120);
	}
	build(e) {
		let t = this.source, n = (this.live.mode ?? this.mode) === "plat" ? "plat" : "monte", r = (this.live.thickness ?? this.thickness) > 0 ? this.live.thickness ?? this.thickness : t?.thickness ?? 3;
		if (!t) return this.lastKey = "", this.patch({
			status: "idle",
			error: null,
			active: !1,
			monde: null,
			pieces: 0,
			assembled: !1,
			canAssemble: !1,
			notes: []
		}), !1;
		let i = JSON.stringify([
			t.assembly,
			n,
			r,
			this.color
		]);
		if (!e && i === this.lastKey && t.svg === this.lastSvg) return !0;
		this.lastKey = i, this.lastSvg = t.svg;
		try {
			let e = Bc(t.svg, {
				t: r,
				mode: n,
				assembly: t.assembly,
				color: this.color || void 0
			});
			return e ? (this.patch({
				status: "ready",
				error: null,
				active: !0,
				monde: e.monde,
				pieces: e.pieces,
				assembled: e.assembled,
				canAssemble: !!t.assembly?.some((e) => e.place),
				thicknessMm: Math.round(r * 100) / 100,
				notes: e.notes,
				seq: this.state.seq + 1
			}), !0) : (this.patch({
				status: "error",
				error: "aucun contour ni trait lisible dans ce SVG",
				active: !1,
				monde: null,
				pieces: 0,
				assembled: !1,
				canAssemble: !!t.assembly,
				notes: []
			}), !1);
		} catch (e) {
			return this.patch({
				status: "error",
				error: e instanceof Error ? e.message : "aperçu 3D impossible"
			}), !1;
		}
	}
};
F([s({
	type: String,
	attribute: "svg-from"
})], Wc.prototype, "svgFrom", void 0), F([s({ type: String })], Wc.prototype, "mode", void 0), F([s({ type: Number })], Wc.prototype, "thickness", void 0), F([s({ type: String })], Wc.prototype, "color", void 0), Wc = F([o(Uc)], Wc);
// src/shared/gestures.ts
function Gc(e) {
	return e === "capture" || e === "cooperative" ? e : "auto";
}
function Kc(e) {
	if (typeof window > "u" || typeof getComputedStyle != "function") return !1;
	let t = e.parentNode;
	for (; t;) {
		if (t instanceof ShadowRoot) {
			t = t.host;
			continue;
		}
		if (!(t instanceof Element) || t === document.documentElement || t === document.body) break;
		let e = getComputedStyle(t).overflowY;
		if ((e === "auto" || e === "scroll") && t.scrollHeight > t.clientHeight + 1) return !0;
		t = t.parentNode;
	}
	let n = document.scrollingElement ?? document.documentElement;
	return n ? getComputedStyle(document.body ?? n).overflowY !== "hidden" && n.scrollHeight > window.innerHeight + 1 : !1;
}
function qc(e, t) {
	return e === "cooperative" || e === "auto" && Kc(t);
}
function Jc(e, t, n) {
	let r = qc(n, e), i = r ? "pan-y" : "none";
	e.style.touchAction = i;
	for (let e of t) e && (e.style.touchAction = i);
	return r;
}
function Yc(e, t) {
	return e && !t.ctrlKey && !t.metaKey;
}
// src/shared/view2d.ts
var Xc = Math.PI / 12;
function Zc(e) {
	if (!Number.isFinite(e)) return 0;
	let t = 2 * Math.PI, n = e % t;
	return n <= -Math.PI && (n += t), n > Math.PI && (n -= t), n;
}
function Qc(e, t, n) {
	return Math.max(t, Math.min(n, Number.isFinite(e) ? e : 1));
}
function $c(e, t, n, r, i) {
	let a = t - r / 2, o = n - i / 2, s = Math.cos(e.rotation), c = Math.sin(e.rotation);
	return [e.x + (a * s + o * c) / e.zoom, e.y + (-a * c + o * s) / e.zoom];
}
function el(e, t, n, r, i) {
	let a = (t - e.x) * e.zoom, o = (n - e.y) * e.zoom, s = Math.cos(e.rotation), c = Math.sin(e.rotation);
	return [r / 2 + a * s - o * c, i / 2 + a * c + o * s];
}
function tl(e, t, n) {
	let r = Math.cos(e.rotation) * e.zoom, i = Math.sin(e.rotation) * e.zoom;
	return [
		r,
		i,
		-i,
		r,
		t / 2 - (r * e.x - i * e.y),
		n / 2 - (i * e.x + r * e.y)
	];
}
function nl(e, t, n) {
	let r = Math.cos(e.rotation), i = Math.sin(e.rotation);
	return {
		...e,
		x: e.x - (t * r + n * i) / e.zoom,
		y: e.y - (-t * i + n * r) / e.zoom
	};
}
function rl(e, t, n, r, i, a, o, s, c) {
	let [l, u] = $c(e, r, i, a, o), d = {
		x: 0,
		y: 0,
		zoom: Qc(e.zoom * t, s, c),
		rotation: Zc(e.rotation + n)
	}, [f, p] = $c(d, r, i, a, o);
	return {
		...d,
		x: l - f,
		y: u - p
	};
}
function il(e) {
	let t = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1, n = e.ctrlKey ? .01 : .0018;
	return Math.exp(-Math.max(-300, Math.min(300, e.deltaY * t)) * n);
}
function al(e, t, n, r, i, a, o = .08) {
	if (!e || e.w <= 0 && e.h <= 0) return null;
	let s = Math.abs(Math.cos(r)), c = Math.abs(Math.sin(r)), l = e.w * s + e.h * c, u = e.w * c + e.h * s, d = t * (1 - 2 * o) / Math.max(l, 1e-12), f = n * (1 - 2 * o) / Math.max(u, 1e-12);
	return {
		x: e.x + e.w / 2,
		y: e.y + e.h / 2,
		zoom: Qc(Math.min(d, f), i, a),
		rotation: Zc(r)
	};
}
var ol = class {
	constructor(e) {
		this.host = e, this.pointers = /* @__PURE__ */ new Map(), this.pinch = null, this.panId = null, this.panLast = {
			x: 0,
			y: 0
		};
	}
	get active() {
		return this.pinch !== null || this.panId !== null;
	}
	get count() {
		return this.pointers.size;
	}
	pinchOf() {
		let [e, t] = [...this.pointers.values()];
		return {
			cx: (e.x + t.x) / 2,
			cy: (e.y + t.y) / 2,
			d: Math.max(1, Math.hypot(e.x - t.x, e.y - t.y)),
			a: Math.atan2(t.y - e.y, t.x - e.x)
		};
	}
	down(e, t, n) {
		return this.pointers.set(e, t), this.pointers.size === 2 ? (this.panId = null, this.pinch = this.pinchOf(), "pinch") : this.pointers.size === 1 && n ? (this.panId = e, this.panLast = t, "pan") : "none";
	}
	move(e, t) {
		if (!this.pointers.has(e)) return !1;
		this.pointers.set(e, t);
		let { w: n, h: r } = this.host.size(), [i, a] = this.host.zoomRange();
		if (this.pinch && this.pointers.size >= 2) {
			let e = this.pinchOf(), t = nl(this.host.view(), e.cx - this.pinch.cx, e.cy - this.pinch.cy);
			return t = rl(t, e.d / this.pinch.d, Zc(e.a - this.pinch.a), e.cx, e.cy, n, r, i, a), this.pinch = e, this.host.setView(t, !1), !0;
		}
		return this.panId === e && (this.host.setView(nl(this.host.view(), t.x - this.panLast.x, t.y - this.panLast.y), !1), this.panLast = t, !0);
	}
	up(e) {
		if (!this.pointers.has(e)) return !1;
		this.pointers.delete(e);
		let t = this.pinch !== null || this.panId === e;
		return this.pinch && this.pointers.size < 2 && (this.pinch = null), this.panId === e && (this.panId = null), t && !this.active && this.host.setView(this.host.view(), !0), t;
	}
	holds(e) {
		return this.pointers.has(e);
	}
	reset() {
		this.pointers.clear(), this.pinch = null, this.panId = null;
	}
	wheel(e, t) {
		let { w: n, h: r } = this.host.size(), [i, a] = this.host.zoomRange();
		this.host.setView(rl(this.host.view(), il(e), 0, t.x, t.y, n, r, i, a), !1);
	}
	zoomBy(e) {
		let { w: t, h: n } = this.host.size(), [r, i] = this.host.zoomRange();
		this.host.setView(rl(this.host.view(), e, 0, t / 2, n / 2, t, n, r, i), !0);
	}
	rotateBy(e) {
		let { w: t, h: n } = this.host.size(), [r, i] = this.host.zoomRange();
		this.host.setView(rl(this.host.view(), 1, e, t / 2, n / 2, t, n, r, i), !0);
	}
	straighten() {
		this.rotateBy(-this.host.view().rotation);
	}
	key(e) {
		if (e.ctrlKey || e.metaKey || e.altKey) return !1;
		if (e.key === "+" || e.key === "=") this.zoomBy(1.6);
		else if (e.key === "-") this.zoomBy(1 / 1.6);
		else if (e.key === "0") this.host.fit();
		else if (e.key === "r" || e.key === "R") this.rotateBy(e.shiftKey ? -Xc : Xc);
		else return !1;
		return !0;
	}
}, sl = /* @__PURE__ */ new Map();
function cl(e) {
	sl.set(e.id, e);
}
function ll(e) {
	sl.delete(e);
}
function ul(e, t) {
	let n = sl.get(e);
	n && n.dispatch({
		...t,
		t: t.t ?? performance.now()
	});
}
// src/shared/algo/fsm.ts
function dl(e, t) {
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n) return;
		n = n[e];
	}
	return n;
}
function fl(e, t) {
	if (t && typeof t == "object" && !Array.isArray(t)) {
		let n = t, r = Number(e);
		for (let [t, i] of Object.entries(n)) {
			let n = Number(i);
			if (t === "lt" && !(r < n) || t === "lte" && !(r <= n) || t === "gt" && !(r > n) || t === "gte" && !(r >= n) || t === "eq" && e !== i || t === "ne" && e === i || t === "in" && !(Array.isArray(i) && i.includes(e))) return !1;
		}
		return !0;
	}
	return e === t;
}
function pl(e, t) {
	if (!e) return !0;
	for (let [n, r] of Object.entries(e)) if (!fl(dl(t, n), r)) return !1;
	return !0;
}
function ml(e, t, n, r) {
	let i = e && typeof e == "object" ? e : {}, a = i.states ?? {}, o = typeof t == "string" && t ? t : String(i.initial ?? ""), s = typeof n == "string" ? n : n?.type;
	if (typeof s != "string") return o;
	for (let e of [o, "*"]) {
		let t = a[e]?.on?.[s];
		if (t !== void 0) for (let e of Array.isArray(t) ? t : [t]) {
			if (typeof e == "string") return e;
			if (e && typeof e == "object" && typeof e.target == "string" && pl(e.when, r)) return e.target;
		}
	}
	return o;
}
// src/shared/algo/grid.ts
var hl = 65536, gl = /* @__PURE__ */ new Map(), _l = 16;
function vl(e, t) {
	return e == null ? null : typeof e == "string" ? t === "rows" ? [...e] : [e] : Array.isArray(e) ? e.map((e) => typeof e == "number" ? e : String(e)) : typeof e == "number" ? [e] : null;
}
function yl(e) {
	return JSON.stringify([
		e.walls ?? null,
		e.costs ?? null,
		e.opaque ?? null,
		!!e.diag,
		!!e.cut
	]);
}
function bl(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function xl(e, t = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("grille : liste de lignes attendue");
	let n = bl(t), r = typeof e[0] == "string" ? "rows" : "matrix", i = r === "rows" ? e.join("\n") : JSON.stringify(e), a = `${r}|${yl(n)}|${i}`, o = gl.get(a);
	if (o) return gl.delete(a), gl.set(a, o), o;
	let s = e.length, c = 0;
	for (let t of e) {
		let e = r === "rows" ? String(t).length : Array.isArray(t) ? t.length : 0;
		e > c && (c = e);
	}
	if (!c) throw Error("grille : lignes vides");
	if (c * s > 65536) throw Error(`grille trop grande : ${c}×${s} (${hl} cases au plus)`);
	let l = new Set(vl(n.walls, r) ?? (r === "rows" ? ["#"] : [1])), u = vl(n.opaque, r), d = u ? new Set(u) : l, f = n.costs && typeof n.costs == "object" ? n.costs : {}, p = c * s, m = new Int32Array(p), h = new Float32Array(p), g = new Uint8Array(p), _ = [], v = /* @__PURE__ */ new Map(), y = [], b = [], x = Infinity, S = (e) => {
		let t = v.get(e);
		if (t === void 0) {
			t = _.length, v.set(e, t), _.push(e);
			let n = 1;
			if (l.has(e)) n = Infinity;
			else if (Object.prototype.hasOwnProperty.call(f, String(e))) {
				let t = Number(f[String(e)]);
				n = Number.isFinite(t) && t > 0 ? t : Infinity;
			}
			y.push(n), b.push(+!!d.has(e)), n < x && (x = n);
		}
		return t;
	}, C = [...l][0] ?? (r === "rows" ? "#" : 1);
	for (let t = 0; t < s; t++) {
		let n = e[t];
		for (let e = 0; e < c; e++) {
			let i;
			if (r === "rows") {
				let t = String(n);
				i = e < t.length ? t[e] : C;
			} else {
				let t = (Array.isArray(n) ? n : [])[e];
				i = t == null ? C : typeof t == "number" ? t : String(t);
			}
			let a = S(i), o = t * c + e;
			m[o] = a, h[o] = y[a], g[o] = b[a];
		}
	}
	let w = {
		w: c,
		h: s,
		kind: r,
		code: m,
		values: _,
		cost: h,
		opaque: g,
		minCost: Number.isFinite(x) ? x : 1,
		diag: !!n.diag,
		cut: !!n.cut,
		pad: C,
		key: a
	};
	return gl.set(a, w), gl.size > _l && gl.delete(gl.keys().next().value), w;
}
function Sl(e) {
	if (Array.isArray(e) && e.length >= 2) {
		let t = Number(e[0]), n = Number(e[1]);
		return Number.isFinite(t) && Number.isFinite(n) ? [Math.round(t), Math.round(n)] : null;
	}
	if (e && typeof e == "object") {
		let t = e, n = Number(t.x), r = Number(t.y);
		return Number.isFinite(n) && Number.isFinite(r) ? [Math.round(n), Math.round(r)] : null;
	}
	return null;
}
function Cl(e) {
	if (Array.isArray(e) && e.length && (Array.isArray(e[0]) || e[0] && typeof e[0] == "object")) {
		let t = [];
		for (let n of e) {
			let e = Sl(n);
			e && t.push(e);
		}
		return t;
	}
	let t = Sl(e);
	return t ? [t] : [];
}
function wl(e, t, n) {
	return t >= 0 && n >= 0 && t < e.w && n < e.h;
}
var Tl = [
	1,
	0,
	-1,
	0
], El = [
	0,
	1,
	0,
	-1
], Dl = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], Ol = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function kl(e, t, n) {
	let r = e.w, i = e.h, a = e.cost, o = t % r, s = (t - o) / r, c = e.diag ? 8 : 4;
	for (let t = 0; t < c; t++) {
		let c = o + Dl[t], l = s + Ol[t];
		if (c < 0 || l < 0 || c >= r || l >= i) continue;
		let u = l * r + c, d = a[u];
		if (d !== Infinity) {
			if (t >= 4) {
				if (!e.cut && (a[s * r + c] === Infinity || a[l * r + o] === Infinity)) continue;
				n(u, d * Math.SQRT2);
			} else n(u, d);
		}
	}
}
function Al(e, t, n) {
	if (!n.size) return e;
	let r = /* @__PURE__ */ new Map();
	for (let [e, i] of n) {
		let n = Math.floor(e / t.w), a = r.get(n);
		a || r.set(n, a = []), a.push([e - n * t.w, i]);
	}
	return e.map((e, n) => {
		let i = r.get(n);
		if (!i) return e;
		if (t.kind === "rows") {
			let n = [...String(e).padEnd(t.w, String(t.pad))];
			for (let [e, t] of i) n[e] = String(t).slice(0, 1) || " ";
			return n.join("");
		}
		let a = Array.isArray(e) ? e.slice() : [];
		for (let [e, t] of i) a[e] = t;
		return a;
	});
}
function jl(e, t, n = e.values) {
	let r = [];
	for (let i = 0; i < e.h; i++) if (e.kind === "rows") {
		let a = "";
		for (let r = 0; r < e.w; r++) a += String(n[t[i * e.w + r]]);
		r.push(a);
	} else {
		let a = [];
		for (let r = 0; r < e.w; r++) a.push(n[t[i * e.w + r]]);
		r.push(a);
	}
	return r;
}
function Ml(e, t) {
	let n = t % e.w;
	return [n, (t - n) / e.w];
}
// src/shared/algo/ops.ts
function Nl(e, t, n = {}) {
	if (!wl(e, t[0], t[1])) return [];
	let r = e.w, i = e.h, a = t[1] * r + t[0], o = n.match === "walkable";
	if (o && e.cost[a] === Infinity) return [];
	let s = e.code[a], c = Math.max(1, Math.min(n.max ?? Infinity, r * i)), l = new Uint8Array(r * i), u = new Int32Array(r * i), d = 0, f = 0;
	u[f++] = a, l[a] = 1;
	let p = n.diag ? 8 : 4;
	for (; d < f && f < c;) {
		let t = u[d++], n = t % r, a = (t - n) / r;
		for (let t = 0; t < p; t++) {
			let d = n + Dl[t], p = a + Ol[t];
			if (d < 0 || p < 0 || d >= r || p >= i) continue;
			let m = p * r + d;
			if (!l[m] && !(o ? e.cost[m] === Infinity : e.code[m] !== s) && (l[m] = 1, u[f++] = m, f >= c)) break;
		}
	}
	return Array.from(u.subarray(0, f));
}
function Pl(e, t = {}) {
	let n = e.w, r = e.h, i = n * r, a = new Int32Array(i);
	for (let e = 0; e < i; e++) a[e] = e;
	let o = (e) => {
		for (; a[e] !== e;) a[e] = a[a[e]], e = a[e];
		return e;
	}, s = (e, t) => {
		let n = o(e), r = o(t);
		n !== r && (a[n < r ? r : n] = n < r ? n : r);
	}, c = t.values ? new Set(t.values.map((t) => e.values.indexOf(t)).filter((e) => e >= 0)) : null, l = e.code;
	for (let e = 0; e < r; e++) for (let r = 0; r < n; r++) {
		let i = e * n + r, a = l[i];
		(!c || c.has(a)) && (r > 0 && l[i - 1] === a && s(i, i - 1), e > 0 && l[i - n] === a && s(i, i - n), t.diag && e > 0 && (r > 0 && l[i - n - 1] === a && s(i, i - n - 1), r < n - 1 && l[i - n + 1] === a && s(i, i - n + 1)));
	}
	let u = new Int32Array(i).fill(-1), d = /* @__PURE__ */ new Map(), f = [];
	for (let t = 0; t < i; t++) {
		if (c && !c.has(l[t])) continue;
		let n = o(t), r = d.get(n), [i, a] = Ml(e, t);
		r || (r = {
			id: f.length,
			value: e.values[l[t]],
			size: 0,
			at: [i, a],
			bounds: [
				i,
				a,
				i,
				a
			]
		}, d.set(n, r), f.push(r)), r.size++;
		let s = r.bounds;
		i < s[0] && (s[0] = i), a < s[1] && (s[1] = a), i > s[2] && (s[2] = i), a > s[3] && (s[3] = a), u[t] = r.id;
	}
	let p = f.slice().sort((e, t) => t.size - e.size || e.id - t.id), m = new Int32Array(f.length);
	p.forEach((e, t) => {
		m[e.id] = t, e.id = t;
	});
	for (let e = 0; e < i; e++) u[e] >= 0 && (u[e] = m[u[e]]);
	return {
		labels: u,
		list: p
	};
}
function Fl(e, t, n = 4096) {
	let r = e.values.indexOf(t), i = [];
	if (r < 0) return i;
	for (let t = 0; t < e.code.length && i.length < n; t++) e.code[t] === r && i.push(Ml(e, t));
	return i;
}
function Il(e, t = 3, n = {}) {
	let r = new Set((n.ignore ?? []).map((t) => e.values.indexOf(t))), i = [[
		1,
		0,
		"h"
	], [
		0,
		1,
		"v"
	]];
	n.diag && i.push([
		1,
		1,
		"d1"
	], [
		1,
		-1,
		"d2"
	]);
	let a = [], o = Math.max(2, t);
	for (let [t, n, s] of i) for (let i = 0; i < e.h; i++) for (let c = 0; c < e.w; c++) {
		let l = e.code[i * e.w + c];
		if (r.has(l)) continue;
		let u = c - t, d = i - n;
		if (wl(e, u, d) && e.code[d * e.w + u] === l) continue;
		let f = 1;
		for (; wl(e, c + t * f, i + n * f) && e.code[(i + n * f) * e.w + c + t * f] === l;) f++;
		if (f >= o) {
			let r = [];
			for (let e = 0; e < f; e++) r.push([c + t * e, i + n * e]);
			a.push({
				value: e.values[l],
				cells: r,
				dir: s
			});
		}
	}
	return a;
}
function Ll(e, t, n = "down") {
	let r = e.values.indexOf(t);
	if (r < 0) return null;
	let i = new Int32Array(e.code), a = e.w, o = e.h, s = n === "down" || n === "up", c = s ? a : o, l = s ? o : a, u = n === "down" || n === "right", d = (e, t) => s ? t * a + e : e * a + t;
	for (let t = 0; t < c; t++) {
		let n = u ? l - 1 : 0, a = u ? -1 : 1;
		for (let o = u ? l - 1 : 0; u ? o >= 0 : o < l; o += a) {
			let s = d(t, o), c = e.code[s];
			e.cost[s] === Infinity && c !== r ? (i[s] = c, n = o + a) : c !== r && (i[s] = r, i[d(t, n)] = c, n += a);
		}
	}
	return i;
}
function Rl(e) {
	let t = /^\s*B([0-8]*)\s*\/\s*S([0-8]*)\s*$/i.exec(e), n = Array(9).fill(!1), r = Array(9).fill(!1);
	if (!t) throw Error(`règle d'automate invalide : ${e} (ex. B3/S23)`);
	for (let e of t[1]) n[+e] = !0;
	for (let e of t[2]) r[+e] = !0;
	return {
		born: n,
		survive: r
	};
}
function zl(e, t, n, r, i = !1, a = !1) {
	let o = new Uint8Array(t * n);
	for (let s = 0; s < n; s++) for (let c = 0; c < t; c++) {
		let l = 0;
		for (let r = 0; r < 8; r++) {
			let o = c + Dl[r], u = s + Ol[r];
			if (o < 0 || u < 0 || o >= t || u >= n) {
				if (!i) {
					a && l++;
					continue;
				}
				o = (o + t) % t, u = (u + n) % n;
			}
			l += e[u * t + o];
		}
		let u = s * t + c;
		o[u] = (e[u] ? r.survive[l] : r.born[l]) ? 1 : 0;
	}
	return o;
}
// src/shared/algo/gen.ts
function Bl(e, t, n = 256) {
	return [Math.max(1, Math.min(n, Math.floor(Number(e) || 0))), Math.max(1, Math.min(n, Math.floor(Number(t) || 0)))];
}
function Vl(e, t, n, r = "backtracker") {
	let [i, a] = Bl(e, t, 127), o = i * 2 + 1, s = a * 2 + 1, c = new Uint8Array(o * s), l = (e, t) => (2 * t + 1) * o + 2 * e + 1, u = (e, t) => c[l(e, t)] = 1, d = (e, t, n, r) => {
		u(e, t), u(n, r), c[(t + r + 1) * o + (e + n + 1)] = 1;
	}, f = i * a, p = (e) => {
		let t = e % i, n = (e - t) / i, r = [];
		for (let e = 0; e < 4; e++) {
			let o = t + Tl[e], s = n + El[e];
			o >= 0 && s >= 0 && o < i && s < a && r.push(s * i + o);
		}
		return r;
	}, m = (e, t) => d(e % i, Math.floor(e / i), t % i, Math.floor(t / i));
	if (r === "prim") {
		let e = new Uint8Array(f), t = new Uint8Array(f), r = [], a = (n) => {
			e[n] = 1, u(n % i, Math.floor(n / i));
			for (let i of p(n)) !e[i] && !t[i] && (t[i] = 1, r.push(i));
		};
		for (a(n.int(f)); r.length;) {
			let t = n.int(r.length), i = r[t];
			r[t] = r[r.length - 1], r.pop();
			let o = p(i).filter((t) => e[t]);
			m(i, o[n.int(o.length)]), a(i);
		}
	} else if (r === "kruskal") {
		let e = Int32Array.from({ length: f }, (e, t) => t), t = (n) => e[n] === n ? n : e[n] = t(e[n]), r = [];
		for (let e = 0; e < f; e++) e % i + 1 < i && r.push([e, e + 1]), e + i < f && r.push([e, e + i]);
		Gl(r, n);
		for (let [n, i] of r) {
			let r = t(n), a = t(i);
			r !== a && (e[r] = a, m(n, i));
		}
		f === 1 && u(0, 0);
	} else if (r === "wilson") {
		let e = new Uint8Array(f);
		e[n.int(f)] = 1, u(0, 0);
		let t = new Int32Array(f), r = f - 1;
		for (let i = 0; i < f && r > 0; i++) {
			if (e[i]) continue;
			let a = i;
			for (; !e[a];) {
				let e = p(a);
				t[a] = e[n.int(e.length)], a = t[a];
			}
			for (a = i; !e[a];) e[a] = 1, r--, m(a, t[a]), a = t[a];
		}
		for (let t = 0; t < f; t++) e[t] && u(t % i, Math.floor(t / i));
	} else {
		let e = new Uint8Array(f), t = [n.int(f)];
		for (e[t[0]] = 1, u(t[0] % i, Math.floor(t[0] / i)); t.length;) {
			let r = t[t.length - 1], i = p(r).filter((t) => !e[t]);
			if (!i.length) {
				t.pop();
				continue;
			}
			let a = i[n.int(i.length)];
			e[a] = 1, m(r, a), t.push(a);
		}
	}
	return {
		open: c,
		w: o,
		h: s
	};
}
function Hl(e, t, n, r = .45, i = 4, a = "B5678/S45678", o = !0) {
	let [s, c] = Bl(e, t), l = new Uint8Array(s * c);
	for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) l[e * s + t] = +(t === 0 || e === 0 || t === s - 1 || e === c - 1 || n.next() < r);
	let u = Rl(a);
	for (let e = 0; e < Math.min(20, i); e++) l = zl(l, s, c, u, !1, !0);
	let d = new Uint8Array(s * c);
	for (let e = 0; e < s * c; e++) d[e] = +!l[e];
	if (o) {
		let e = new Int32Array(s * c).fill(-1), t = -1, n = 0, r = 0, i = new Int32Array(s * c);
		for (let a = 0; a < s * c; a++) {
			if (!d[a] || e[a] >= 0) continue;
			let o = 0, l = 0, u = 0;
			for (i[l++] = a, e[a] = r; o < l;) {
				let t = i[o++];
				u++;
				let n = t % s, a = (t - n) / s;
				for (let t = 0; t < 4; t++) {
					let o = n + Tl[t], u = a + El[t];
					if (o < 0 || u < 0 || o >= s || u >= c) continue;
					let f = u * s + o;
					d[f] && e[f] < 0 && (e[f] = r, i[l++] = f);
				}
			}
			u > n && (n = u, t = r), r++;
		}
		for (let n = 0; n < s * c; n++) d[n] && e[n] !== t && (d[n] = 0);
	}
	return d;
}
function Ul(e, t, n, r = {}) {
	let [i, a] = Bl(e, t), o = Math.max(3, Math.floor(r.min ?? 4)), s = Math.max(o, Math.floor(r.max ?? 10)), c = Math.max(1, Math.min(8, Math.floor(r.depth ?? 4))), l = new Uint8Array(i * a), u = [], d = (e, t) => {
		e > 0 && t > 0 && e < i - 1 && t < a - 1 && (l[t * i + e] = 1);
	}, f = (e, t) => {
		let [r, i] = e, [a, o] = t, s = n.next() < .5;
		for (let e = Math.min(r, a); e <= Math.max(r, a); e++) d(e, s ? i : o);
		for (let e = Math.min(i, o); e <= Math.max(i, o); e++) d(s ? a : r, e);
	}, p = (e, t, r, i, a) => {
		let c = r >= 2 * (o + 2), l = i >= 2 * (o + 2);
		if (a > 0 && (c || l)) {
			let s = c && (!l || (r > i ? n.next() < .8 : n.next() < .2)), u = s ? r : i, d = o + 2 + n.int(u - 2 * (o + 2) + 1), m = s ? p(e, t, d, i, a - 1) : p(e, t, r, d, a - 1), h = s ? p(e + d, t, r - d, i, a - 1) : p(e, t + d, r, i - d, a - 1);
			return m && h && f(m, h), m ?? h;
		}
		let m = Math.min(r - 2, o + n.int(Math.max(1, s - o + 1))), h = Math.min(i - 2, o + n.int(Math.max(1, s - o + 1)));
		if (m < 1 || h < 1) return null;
		let g = e + 1 + n.int(Math.max(1, r - m - 1)), _ = t + 1 + n.int(Math.max(1, i - h - 1));
		for (let e = _; e < _ + h; e++) for (let t = g; t < g + m; t++) d(t, e);
		let v = {
			x: g,
			y: _,
			w: m,
			h,
			center: [g + (m >> 1), _ + (h >> 1)]
		};
		return u.push(v), v.center;
	};
	return p(0, 0, i, a, c), {
		floor: l,
		rooms: u,
		w: i,
		h: a
	};
}
function Wl(e, t, n, r, i = 2e3, a = 20) {
	let o = Math.max(1, Number(e) || 1), s = Math.max(1, Number(t) || 1), c = Math.max(.001, Number(n) || 1), l = c / Math.SQRT2, u = Math.ceil(o / l), d = Math.ceil(s / l);
	if (u * d > 1e6) throw Error("poisson : rayon trop petit pour la surface");
	let f = new Int32Array(u * d).fill(-1), p = [], m = [], h = (e, t) => {
		p.push([e, t]), m.push(p.length - 1), f[Math.floor(t / l) * u + Math.floor(e / l)] = p.length - 1;
	};
	h(r.next() * o, r.next() * s);
	let g = Math.min(1e4, Math.max(1, i));
	for (; m.length && p.length < g;) {
		let e = r.int(m.length), [t, n] = p[m[e]], i = !1;
		for (let e = 0; e < a; e++) {
			let e = r.next() * Math.PI * 2, a = c * (1 + r.next()), m = t + Math.cos(e) * a, g = n + Math.sin(e) * a;
			if (m < 0 || g < 0 || m >= o || g >= s) continue;
			let _ = Math.floor(m / l), v = Math.floor(g / l), y = !0;
			for (let e = Math.max(0, v - 2); e <= Math.min(d - 1, v + 2) && y; e++) for (let t = Math.max(0, _ - 2); t <= Math.min(u - 1, _ + 2); t++) {
				let n = f[e * u + t];
				if (n >= 0 && (p[n][0] - m) ** 2 + (p[n][1] - g) ** 2 < c * c) {
					y = !1;
					break;
				}
			}
			if (y) {
				h(m, g), i = !0;
				break;
			}
		}
		i || (m[e] = m[m.length - 1], m.pop());
	}
	return p.map(([e, t]) => [Math.round(e * 1e3) / 1e3, Math.round(t * 1e3) / 1e3]);
}
function Gl(e, t) {
	for (let n = e.length - 1; n > 0; n--) {
		let r = t.int(n + 1), i = e[n];
		e[n] = e[r], e[r] = i;
	}
	return e;
}
function Kl(e, t) {
	let n = 0;
	for (let t of e) t > 0 && (n += t);
	if (!(n > 0)) return -1;
	let r = t.next() * n;
	for (let t = 0; t < e.length; t++) if (e[t] > 0 && (r -= e[t], r < 0)) return t;
	for (let t = e.length - 1; t >= 0; t--) if (e[t] > 0) return t;
	return -1;
}
function ql(e, t) {
	let n = String(e).replace(/\s+/g, "").toLowerCase();
	if (!n || n.length > 120) throw Error(`dés : notation invalide « ${e} »`);
	let r = /([+-]?)(?:(\d*)d(\d+|%|f)(?:(kh|kl|dh|dl)(\d+))?|(\d+))/gy, i = 0, a = 0, o = 0, s = 0, c = 0, l = [];
	for (; i < n.length;) {
		r.lastIndex = i;
		let u = r.exec(n);
		if (!u || u[0] === "" || i > 0 && !u[1]) throw Error(`dés : notation invalide « ${e} »`);
		i = r.lastIndex;
		let d = u[1] === "-" ? -1 : 1;
		if (u[6] !== void 0) {
			let e = Number(u[6]);
			a += d * e, o += d * e, s += d * e;
			continue;
		}
		let f = u[2] === "" || u[2] === void 0 ? 1 : Number(u[2]);
		if (c += f, f < 1 || c > 100) throw Error("dés : 1 à 100 dés");
		let p = u[3] === "f", m = u[3] === "%" ? 100 : p ? 3 : Number(u[3]);
		if (!(m >= 1) || m > 1e3) throw Error("dés : 1 à 1000 faces");
		let h = [];
		for (let e = 0; e < f; e++) h.push(p ? t.int(3) - 1 : 1 + t.int(m));
		let g = h.slice(), _ = f;
		if (u[4]) {
			let e = Math.min(f, Number(u[5])), t = h.slice().sort((e, t) => e - t);
			_ = u[4] === "kh" || u[4] === "kl" ? e : f - e, g = u[4] === "kh" || u[4] === "dl" ? t.slice(f - _) : t.slice(0, _);
		}
		let v = g.reduce((e, t) => e + t, 0);
		a += d * v;
		let y = p ? -_ : _, b = p ? _ : _ * m;
		d > 0 ? (o += y, s += b) : (o -= b, s -= y), l.push({
			die: `${d < 0 ? "-" : ""}${f}d${u[3]}${u[4] ? u[4] + u[5] : ""}`,
			values: h,
			kept: g
		});
	}
	return {
		value: a,
		rolls: l,
		min: o,
		max: s
	};
}
// src/shared/algo/heap.ts
var Jl = class {
	constructor(e = 256) {
		this.size = 0, this.keys = new Int32Array(Math.max(4, e)), this.prio = new Float64Array(Math.max(4, e));
	}
	clear() {
		this.size = 0;
	}
	push(e, t) {
		if (this.size === this.keys.length) {
			let e = new Int32Array(this.keys.length * 2);
			e.set(this.keys), this.keys = e;
			let t = new Float64Array(this.prio.length * 2);
			t.set(this.prio), this.prio = t;
		}
		let n = this.keys, r = this.prio, i = this.size++;
		for (; i > 0;) {
			let e = i - 1 >> 1;
			if (r[e] <= t) break;
			n[i] = n[e], r[i] = r[e], i = e;
		}
		n[i] = e, r[i] = t;
	}
	peekPriority() {
		return this.size ? this.prio[0] : Infinity;
	}
	pop() {
		if (!this.size) return -1;
		let e = this.keys, t = this.prio, n = e[0], r = --this.size;
		if (r > 0) {
			let n = e[r], i = t[r], a = 0;
			for (;;) {
				let n = 2 * a + 1;
				if (n >= r) break;
				let o = n + 1, s = o < r && t[o] < t[n] ? o : n;
				if (t[s] >= i) break;
				e[a] = e[s], t[a] = t[s], a = s;
			}
			e[a] = n, t[a] = i;
		}
		return n;
	}
}, Yl = 1e5, Xl = /* @__PURE__ */ new WeakMap();
function Zl(e) {
	if (!e || typeof e != "object") throw Error("graphe : objet attendu");
	let t = Xl.get(e);
	if (t) return t;
	let n = [], r = /* @__PURE__ */ new Map(), i = [], a = (e) => {
		let t = String(e), a = r.get(t);
		return a === void 0 && (a = n.length, r.set(t, a), n.push(t), i.push([])), a;
	}, o = 0, s = (e, t, n, r) => {
		let s = n == null ? 1 : Number(n);
		if (!(s >= 0) || !Number.isFinite(s)) return;
		if (++o > 1e5) throw Error(`graphe trop grand (${Yl} arêtes au plus)`);
		let c = a(e), l = a(t);
		i[c].push([l, s]), r || i[l].push([c, s]);
	}, c = e;
	if (Array.isArray(c.edges)) {
		if (Array.isArray(c.nodes)) for (let e of c.nodes) a(e && typeof e == "object" ? e.id : e);
		for (let e of c.edges) Array.isArray(e) && e.length >= 2 && s(e[0], e[1], e[2], !!c.directed);
	} else for (let [t, n] of Object.entries(e)) if (a(t), Array.isArray(n)) for (let e of n) s(t, e, 1, !0);
	else if (n && typeof n == "object") for (let [e, r] of Object.entries(n)) s(t, e, r, !0);
	let l = {
		names: n,
		index: r,
		out: i
	};
	return Xl.set(e, l), l;
}
function Ql(e, t, n = Infinity, r) {
	let i = e.names.length, a = new Float64Array(i).fill(Infinity), o = new Int32Array(i).fill(-1), s = new Jl(64);
	for (let e of t) a[e] = 0, s.push(e, 0);
	let c = -1;
	for (; s.size;) {
		let t = s.peekPriority(), i = s.pop();
		if (!(t > a[i])) {
			if (r?.has(i)) {
				c = i;
				break;
			}
			for (let [r, c] of e.out[i]) {
				let e = t + c;
				e <= n && e < a[r] && (a[r] = e, o[r] = i, s.push(r, e));
			}
		}
	}
	return {
		dist: a,
		prev: o,
		end: c
	};
}
function $l(e, t, n) {
	let r = Zl(e), i = r.index.get(String(t)), a = new Set((Array.isArray(n) ? n : [n]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0));
	if (i === void 0 || !a.size) return {
		found: !1,
		path: [],
		cost: null
	};
	let { dist: o, prev: s, end: c } = Ql(r, [i], Infinity, a);
	if (c < 0) return {
		found: !1,
		path: [],
		cost: null
	};
	let l = [];
	for (let e = c; e >= 0; e = s[e]) l.push(r.names[e]);
	return {
		found: !0,
		path: l.reverse(),
		cost: o[c]
	};
}
function eu(e, t, n) {
	let r = Zl(e), { dist: i } = Ql(r, (Array.isArray(t) ? t : [t]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0), n), a = {};
	return i.forEach((e, t) => {
		e !== Infinity && (a[r.names[t]] = e);
	}), a;
}
function tu(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) throw Error("tri topologique : objet {nœud: [prérequis]} attendu");
	let t = [], n = /* @__PURE__ */ new Map(), r = (e) => {
		let r = n.get(e);
		return r === void 0 && (r = t.length, n.set(e, r), t.push(e)), r;
	}, i = [];
	for (let [t, n] of Object.entries(e)) {
		let e = r(t);
		for (let t of Array.isArray(n) ? n : []) i.push([r(String(t)), e]);
	}
	if (i.length > 1e5) throw Error("tri topologique : trop d'arêtes");
	let a = new Int32Array(t.length), o = t.map(() => []);
	for (let [e, t] of i) o[e].push(t), a[t]++;
	let s = [];
	for (let e = 0; e < t.length; e++) a[e] || s.push(e);
	let c = [];
	for (let e = 0; e < s.length; e++) {
		let n = s[e];
		c.push(t[n]);
		for (let e of o[n]) --a[e] === 0 && s.push(e);
	}
	if (c.length < t.length) {
		let e = t.filter((e, t) => a[t] > 0);
		throw Error(`tri topologique : cycle entre ${e.join(", ")}`);
	}
	return c;
}
// src/shared/algo/hex.ts
var nu = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function ru(e, t) {
	let n = e[0] - t[0], r = e[1] - t[1];
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
function iu(e) {
	return nu.map(([t, n]) => [e[0] + t, e[1] + n]);
}
function au(e, t) {
	let n = -e - t, r = Math.round(e), i = Math.round(t), a = Math.round(n), o = Math.abs(r - e), s = Math.abs(i - t), c = Math.abs(a - n);
	return o > s && o > c ? r = -i - a : s > c && (i = -r - a), [r + 0, i + 0];
}
function ou(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t)));
	if (n === 0) return [[e[0], e[1]]];
	let r = [], i = [e[0] + nu[4][0] * n, e[1] + nu[4][1] * n];
	for (let e = 0; e < 6; e++) for (let t = 0; t < n; t++) r.push(i), i = [i[0] + nu[e][0], i[1] + nu[e][1]];
	return r;
}
function su(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t))), r = [];
	for (let t = 0; t <= n; t++) r.push(...ou(e, t));
	return r;
}
function cu(e, t) {
	let n = ru(e, t), r = [], i = e[0] + 1e-6, a = e[1] + 1e-6, o = t[0] + 1e-6, s = t[1] + 1e-6;
	for (let e = 0; e <= n; e++) {
		let t = n === 0 ? 0 : e / n;
		r.push(au(i + (o - i) * t, a + (s - a) * t));
	}
	return r;
}
function lu(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? [t * 1.5 * r, t * Math.sqrt(3) * (i + r / 2)] : [t * Math.sqrt(3) * (r + i / 2), t * 1.5 * i];
}
function uu(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? au(2 / 3 * r / t, (-r / 3 + Math.sqrt(3) / 3 * i) / t) : au((Math.sqrt(3) / 3 * r - i / 3) / t, 2 / 3 * i / t);
}
// src/shared/algo/interp.ts
var du = 1.70158, fu = du * 1.525, pu = 2.70158, mu = 2 * Math.PI / 3, hu = 2 * Math.PI / 4.5;
function gu(e) {
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e -= 1.5 / n) * e + .75 : e < 2.5 / n ? t * (e -= 2.25 / n) * e + .9375 : t * (e -= 2.625 / n) * e + .984375;
}
var _u = {
	linear: (e) => e,
	inQuad: (e) => e * e,
	outQuad: (e) => 1 - (1 - e) * (1 - e),
	inOutQuad: (e) => e < .5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2,
	inCubic: (e) => e ** 3,
	outCubic: (e) => 1 - (1 - e) ** 3,
	inOutCubic: (e) => e < .5 ? 4 * e ** 3 : 1 - (-2 * e + 2) ** 3 / 2,
	inQuart: (e) => e ** 4,
	outQuart: (e) => 1 - (1 - e) ** 4,
	inOutQuart: (e) => e < .5 ? 8 * e ** 4 : 1 - (-2 * e + 2) ** 4 / 2,
	inQuint: (e) => e ** 5,
	outQuint: (e) => 1 - (1 - e) ** 5,
	inOutQuint: (e) => e < .5 ? 16 * e ** 5 : 1 - (-2 * e + 2) ** 5 / 2,
	inSine: (e) => 1 - Math.cos(e * Math.PI / 2),
	outSine: (e) => Math.sin(e * Math.PI / 2),
	inOutSine: (e) => -(Math.cos(Math.PI * e) - 1) / 2,
	inExpo: (e) => e === 0 ? 0 : 2 ** (10 * e - 10),
	outExpo: (e) => e === 1 ? 1 : 1 - 2 ** (-10 * e),
	inOutExpo: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? 2 ** (20 * e - 10) / 2 : (2 - 2 ** (-20 * e + 10)) / 2,
	inCirc: (e) => 1 - Math.sqrt(1 - e * e),
	outCirc: (e) => Math.sqrt(1 - (e - 1) ** 2),
	inOutCirc: (e) => e < .5 ? (1 - Math.sqrt(1 - (2 * e) ** 2)) / 2 : (Math.sqrt(1 - (-2 * e + 2) ** 2) + 1) / 2,
	inBack: (e) => pu * e ** 3 - du * e * e,
	outBack: (e) => 1 + pu * (e - 1) ** 3 + du * (e - 1) ** 2,
	inOutBack: (e) => e < .5 ? (2 * e) ** 2 * (7.189819 * e - fu) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (e * 2 - 2) + fu) + 2) / 2,
	inElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : -(2 ** (10 * e - 10)) * Math.sin((e * 10 - 10.75) * mu),
	outElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : 2 ** (-10 * e) * Math.sin((e * 10 - .75) * mu) + 1,
	inOutElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? -(2 ** (20 * e - 10) * Math.sin((20 * e - 11.125) * hu)) / 2 : 2 ** (-20 * e + 10) * Math.sin((20 * e - 11.125) * hu) / 2 + 1,
	inBounce: (e) => 1 - gu(1 - e),
	outBounce: gu,
	inOutBounce: (e) => e < .5 ? (1 - gu(1 - 2 * e)) / 2 : (1 + gu(2 * e - 1)) / 2,
	smoothstep: (e) => e * e * (3 - 2 * e),
	smootherstep: (e) => e * e * e * (e * (e * 6 - 15) + 10)
};
function vu(e, t) {
	let n = _u[e];
	if (!n) throw Error(`courbe inconnue : ${e} (${Object.keys(_u).join(", ")})`);
	return n(Math.min(1, Math.max(0, t)));
}
var yu = (e, t, n) => e + (t - e) * n;
function bu(e, t, n, r, i, a = !1) {
	let o = n === t ? 0 : (e - t) / (n - t);
	return a && (o = Math.min(1, Math.max(0, o))), r + (i - r) * o;
}
function xu(e, t, n) {
	let r = Math.abs(n);
	return e < t ? Math.min(t, e + r) : Math.max(t, e - r);
}
function Su(e, t) {
	let n = (t - e) % 360;
	return n > 180 && (n -= 360), n <= -180 && (n += 360), n;
}
var Cu = (e, t, n) => e + Su(e, t) * n;
function wu(e, t, n, r, i, a = Infinity) {
	let o = Math.max(1e-4, r), s = 2 / o, c = s * i, l = 1 / (1 + c + .48 * c * c + .235 * c * c * c), u = e - t, d = a * o;
	u = Math.min(d, Math.max(-d, u));
	let f = e - u, p = (n + s * u) * i, m = (n - s * p) * l, h = f + (u + p) * l;
	return t - e > 0 == h > t && (h = t, m = (h - t) / Math.max(i, 1e-6)), {
		value: h,
		velocity: m
	};
}
// src/shared/algo/sight.ts
function Tu(e, t, n = 4096) {
	let [r, i] = e, [a, o] = t, s = Math.abs(a - r), c = -Math.abs(o - i), l = r < a ? 1 : -1, u = i < o ? 1 : -1, d = s + c, f = [];
	for (let e = 0; e <= n && (f.push([r, i]), r !== a || i !== o); e++) {
		let e = 2 * d;
		e >= c && (d += c, r += l), e <= s && (d += s, i += u);
	}
	return f;
}
function Eu(e, t, n, r = "see") {
	let i = Tu(t, n), a = r === "walk" ? i.length : i.length - 1;
	for (let t = 1; t < a; t++) {
		let [n, a] = i[t];
		if (!wl(e, n, a)) return !1;
		let o = a * e.w + n;
		if (r === "see" ? e.opaque[o] : e.cost[o] === Infinity) return !1;
	}
	if (r === "walk" && e.diag && !e.cut) for (let t = 1; t < i.length; t++) {
		let [n, r] = i[t - 1], [a, o] = i[t];
		if (n !== a && r !== o && (e.cost[r * e.w + a] === Infinity || e.cost[o * e.w + n] === Infinity)) return !1;
	}
	return !0;
}
var Du = [
	[
		1,
		0,
		0,
		1
	],
	[
		0,
		1,
		1,
		0
	],
	[
		0,
		-1,
		1,
		0
	],
	[
		-1,
		0,
		0,
		1
	],
	[
		-1,
		0,
		0,
		-1
	],
	[
		0,
		-1,
		-1,
		0
	],
	[
		0,
		1,
		-1,
		0
	],
	[
		1,
		0,
		0,
		-1
	]
];
function Ou(e, t, n) {
	let r = new Uint8Array(e.w * e.h), [i, a] = t;
	if (!wl(e, i, a)) return r;
	r[a * e.w + i] = 1;
	let o = Math.max(0, Math.min(512, n)), s = (o + .5) * (o + .5), c = (t, n) => !wl(e, t, n) || e.opaque[n * e.w + t] === 1, l = (t, n, u, d, f, p, m) => {
		if (n < u) return;
		let h = 0;
		for (let g = t; g <= o; g++) {
			let t = !1;
			for (let _ = -g, v = -g; _ <= 0; _++) {
				let y = (_ - .5) / (v + .5), b = (_ + .5) / (v - .5);
				if (n < b) continue;
				if (u > y) break;
				let x = i + _ * d + v * f, S = a + _ * p + v * m;
				_ * _ + v * v <= s && wl(e, x, S) && (r[S * e.w + x] = 1), t ? c(x, S) ? h = b : (t = !1, n = h) : c(x, S) && g < o && (t = !0, l(g + 1, n, y, d, f, p, m), h = b);
			}
			if (t) break;
		}
	};
	for (let [e, t, n, r] of Du) l(1, 1, 0, e, t, n, r);
	return r;
}
// src/shared/algo/path.ts
var ku = 65536, Au = new Jl(1024), ju = /* @__PURE__ */ new Float64Array(), Mu = /* @__PURE__ */ new Int32Array(), Nu = /* @__PURE__ */ new Uint32Array(), Pu = /* @__PURE__ */ new Uint32Array(), Fu = 0;
function Iu(e) {
	ju.length < e && (ju = new Float64Array(e), Mu = new Int32Array(e), Nu = new Uint32Array(e), Pu = new Uint32Array(e), Fu = 0), Fu = Fu + 1 >>> 0, Fu === 0 && (Nu.fill(0), Pu.fill(0), Fu = 1);
}
function Lu(e, t, n, r = ku) {
	let { w: i, h: a, diag: o, cut: s } = e, c = i * a, l = {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	};
	if (!t.length || !n.length) return l;
	Iu(c);
	let u = ju, d = Mu, f = Nu, p = Pu, m = Fu, h = n.map((e) => e % i), g = n.map((e) => (e - e % i) / i), _ = new Set(n), v = e.minCost > 0 ? e.minCost : 1, y = (e) => {
		let t = e % i, n = (e - t) / i, r = Infinity;
		for (let e = 0; e < h.length; e++) {
			let i = Math.abs(t - h[e]), a = Math.abs(n - g[e]), s = o ? i + a + (Math.SQRT2 - 2) * Math.min(i, a) : i + a;
			s < r && (r = s);
		}
		return r * v;
	};
	Au.clear();
	for (let e of t) e < 0 || e >= c || (u[e] = 0, d[e] = -1, f[e] = m, Au.push(e, y(e)));
	let b = 0, x = -1;
	for (; Au.size && b < r;) {
		let t = Au.pop();
		if (p[t] === m) continue;
		if (p[t] = m, b++, _.has(t)) {
			x = t;
			break;
		}
		let n = t % i, r = (t - n) / i, c = u[t], l = o ? 8 : 4;
		for (let o = 0; o < l; o++) {
			let l = n + Ru[o], h = r + zu[o];
			if (l < 0 || h < 0 || l >= i || h >= a) continue;
			let g = h * i + l;
			if (p[g] === m) continue;
			let _ = e.cost(g);
			if (_ === Infinity) continue;
			if (o >= 4) {
				if (!s && (e.cost(r * i + l) === Infinity || e.cost(h * i + n) === Infinity)) continue;
				_ *= Math.SQRT2;
			}
			let v = c + _;
			(f[g] !== m || v < u[g]) && (f[g] = m, u[g] = v, d[g] = t, Au.push(g, v + y(g) * 1.0000001));
		}
	}
	if (x < 0) return {
		...l,
		visited: b
	};
	let S = [];
	for (let e = x; e >= 0; e = d[e]) S.push(e);
	return S.reverse(), {
		found: !0,
		cells: S,
		cost: u[x],
		visited: b
	};
}
var Ru = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], zu = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function Bu(e) {
	let t = e.cost;
	return {
		w: e.w,
		h: e.h,
		cost: (e) => t[e],
		diag: e.diag,
		cut: e.cut,
		minCost: e.minCost
	};
}
function Vu(e, t) {
	return wl(e, t[0], t[1]) ? t[1] * e.w + t[0] : -1;
}
function Hu(e, t, n, r = ku) {
	let i = Vu(e, t), a = n.map((t) => Vu(e, t)).filter((t) => t >= 0 && e.cost[t] !== Infinity);
	return i < 0 ? {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	} : Lu(Bu(e), [i], a, r);
}
function Uu(e, t) {
	if (t.length < 3) return t.slice();
	let n = [t[0]], r = t[0];
	for (let i = 2; i < t.length; i++) Eu(e, Ml(e, r), Ml(e, t[i]), "walk") || (r = t[i - 1], n.push(r));
	return n.push(t[t.length - 1]), n;
}
function Wu(e, t, n = Infinity) {
	let r = e.w * e.h, i = new Float64Array(r).fill(Infinity), a = new Jl(256);
	for (let n of t) {
		let t = Vu(e, n);
		t < 0 || e.cost[t] === Infinity || (i[t] = 0, a.push(t, 0));
	}
	for (; a.size;) {
		let t = a.peekPriority(), r = a.pop();
		t > i[r] || kl(e, r, (e, r) => {
			let o = t + r;
			o <= n && o < i[e] && (i[e] = o, a.push(e, o));
		});
	}
	return i;
}
var Gu = /* @__PURE__ */ new Map(), Ku = 8;
function qu(e, t) {
	let n = `${e.key}|${t.map((e) => e.join(",")).join(";")}`, r = Gu.get(n);
	return r ? (Gu.delete(n), Gu.set(n, r), r) : (r = Wu(e, t), Gu.set(n, r), Gu.size > Ku && Gu.delete(Gu.keys().next().value), r);
}
function Ju(e, t, n, r = !1) {
	let i = Vu(e, n);
	if (i < 0 || !Number.isFinite(t[i]) || !r && t[i] === 0) return n;
	let a = i, o = r ? -t[i] : t[i], s = Infinity;
	return kl(e, i, (e, n) => {
		let c = t[e];
		if (!Number.isFinite(c)) return;
		let l = r ? -c : c;
		(l < o - 1e-9 || a !== i && Math.abs(l - o) <= 1e-9 && n < s) && (a = e, o = l, s = n);
	}), Ml(e, a);
}
function Yu(e, t, n) {
	let r = Wu(e, [t], n), i = [];
	for (let t = 0; t < r.length; t++) if (r[t] !== Infinity) {
		let [n, a] = Ml(e, t);
		i.push([
			n,
			a,
			Math.round(r[t] * 1e3) / 1e3
		]);
	}
	return i;
}
// src/shared/algo/rng.ts
var Xu = class {
	constructor(e) {
		this.seed = Zu(e);
	}
	next() {
		this.seed = this.seed + 1831565813 >>> 0;
		let e = this.seed;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	}
	int(e) {
		return Math.floor(this.next() * Math.max(1, Math.floor(e)));
	}
	range(e, t) {
		return e + Math.floor(this.next() * (t - e + 1));
	}
};
function Zu(e) {
	if (typeof e == "string") {
		let t = 2166136261;
		for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
		return t >>> 0;
	}
	let t = Number(e);
	return Number.isFinite(t) ? t >>> 0 : 0;
}
// src/shared/algo/board.ts
var Qu = [
	[1, 0],
	[0, 1],
	[1, 1],
	[1, -1]
];
function $u(e, t, n, r = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("plateau : lignes de texte attendues");
	let i = e.map((e) => [...String(e)]), a = i.length, o = Math.max(...i.map((e) => e.length));
	if (o * a > 400) throw Error("plateau : 400 cases au plus (20 × 20)");
	let s = (r.empty ?? ".").slice(0, 1) || ".", c = String(t).slice(0, 1), l = n ? String(n).slice(0, 1) : "";
	if (!l) for (let e of i) for (let t of e) !l && t !== s && t !== c && (l = t);
	l ||= c === "o" ? "x" : "o";
	let u = new Int8Array(o * a);
	i.forEach((e, t) => {
		for (let n = 0; n < o; n++) {
			let r = e[n] ?? s;
			u[t * o + n] = r === c ? 1 : r === l ? 2 : 0;
		}
	});
	let d = Math.max(2, Math.min(Math.max(o, a), Math.floor(r.n ?? (Math.max(o, a) <= 4 ? 3 : Math.max(o, a) >= 9 ? 5 : 4)))), f = [];
	for (let e = 0; e < a; e++) for (let t = 0; t < o; t++) for (let [n, r] of Qu) {
		let i = t + n * (d - 1), s = e + r * (d - 1);
		if (i < 0 || s < 0 || i >= o || s >= a) continue;
		let c = new Int32Array(d);
		for (let i = 0; i < d; i++) c[i] = (e + r * i) * o + t + n * i;
		f.push(c);
	}
	return {
		w: o,
		h: a,
		cells: u,
		chars: [
			s,
			c,
			l
		],
		n: d,
		gravity: !!r.gravity,
		windows: f
	};
}
function ed(e, t = e.cells) {
	for (let n of e.windows) {
		let e = t[n[0]];
		if (!e) continue;
		let r = !0;
		for (let i = 1; i < n.length; i++) if (t[n[i]] !== e) {
			r = !1;
			break;
		}
		if (r) return {
			who: e,
			line: Array.from(n)
		};
	}
	return {
		who: 0,
		line: []
	};
}
function td(e, t, n) {
	let r = t[n], i = n % e.w, a = (n - i) / e.w;
	for (let [n, o] of Qu) {
		let s = 1;
		for (let c = 1; c < e.n; c++) {
			let l = i + n * c, u = a + o * c;
			if (l < 0 || u < 0 || l >= e.w || u >= e.h || t[u * e.w + l] !== r) break;
			s++;
		}
		for (let c = 1; c < e.n; c++) {
			let l = i - n * c, u = a - o * c;
			if (l < 0 || u < 0 || l >= e.w || u >= e.h || t[u * e.w + l] !== r) break;
			s++;
		}
		if (s >= e.n) return !0;
	}
	return !1;
}
function nd(e, t = e.cells) {
	let n = [];
	if (e.gravity) {
		for (let r = 0; r < e.w; r++) for (let i = e.h - 1; i >= 0; i--) if (!t[i * e.w + r]) {
			n.push(i * e.w + r);
			break;
		}
	} else if (e.w * e.h <= 25) for (let e = 0; e < t.length; e++) t[e] || n.push(e);
	else {
		let r = !1;
		for (let i = 0; i < t.length; i++) {
			if (t[i]) {
				r = !0;
				continue;
			}
			let a = i % e.w, o = (i - a) / e.w, s = !1;
			for (let n = Math.max(0, o - 2); n <= Math.min(e.h - 1, o + 2) && !s; n++) for (let r = Math.max(0, a - 2); r <= Math.min(e.w - 1, a + 2); r++) if (t[n * e.w + r]) {
				s = !0;
				break;
			}
			s && n.push(i);
		}
		r || n.push(Math.floor(e.h / 2) * e.w + Math.floor(e.w / 2));
	}
	let r = (e.w - 1) / 2, i = (e.h - 1) / 2;
	return n.sort((t, n) => Math.hypot(t % e.w - r, Math.floor(t / e.w) - i) - Math.hypot(n % e.w - r, Math.floor(n / e.w) - i));
}
function rd(e, t, n) {
	let r = 0;
	for (let i of e.windows) {
		let e = 0, a = 0;
		for (let r = 0; r < i.length; r++) {
			let o = t[i[r]];
			o === n ? e++ : o && a++;
		}
		e && !a ? r += 8 ** e : a && !e && (r -= 8 ** a * 1.2);
	}
	return r;
}
var id = 1e9;
function ad(e, t = 12, n = 40) {
	let r = e.cells.slice(), i = performance.now(), a = 0, o = !1, s = /* @__PURE__ */ new Map(), c = (t, l, u, d, f) => {
		if (!(++a & 63) && performance.now() - i > n && (o = !0), o) return 0;
		let p = nd(e, r);
		if (!p.length) return 0;
		if (l === 0) return rd(e, r, t);
		let m = l > 2 ? r.join("") + t : "";
		if (m) {
			let e = s.get(m);
			if (e && e.d >= l) return e.v;
		}
		let h = -Infinity;
		for (let n of p) {
			r[n] = t;
			let i = td(e, r, n) ? id - f : -c(3 - t, l - 1, -d, -u, f + 1);
			if (r[n] = 0, o) return 0;
			if (i > h && (h = i), i > u && (u = i), u >= d) break;
		}
		return m && s.size < 2e5 && s.set(m, {
			d: l,
			v: h
		}), h;
	}, l = nd(e, r);
	if (!l.length) return {
		move: -1,
		score: 0,
		depth: 0,
		nodes: 0
	};
	let u = {
		move: l[0],
		score: 0,
		depth: 0,
		nodes: 0
	};
	for (let t of l) {
		r[t] = 1;
		let n = td(e, r, t);
		if (r[t] = 0, n) return {
			move: t,
			score: id,
			depth: 1,
			nodes: l.length
		};
	}
	let d = r.reduce((e, t) => e + +!t, 0);
	for (let e = 1; e <= Math.min(t, d); e++) {
		let t = -1, n = -Infinity, i = -Infinity, s = [u.move, ...l.filter((e) => e !== u.move)];
		for (let a of s) {
			r[a] = 1;
			let s = -c(2, e - 1, -Infinity, -i, 1);
			if (r[a] = 0, o) break;
			s > n && (n = s, t = a), s > i && (i = s);
		}
		if (o || (u = {
			move: t,
			score: n,
			depth: e,
			nodes: a
		}, Math.abs(n) >= 999999900)) break;
	}
	return u.nodes = a, u;
}
function od(e, t, n = 3e3, r = 40) {
	let i = nd(e), a = (t, n, r, i, a) => ({
		move: t,
		parent: n,
		kids: [],
		untried: a ? [] : nd(e, i),
		wins: 0,
		visits: 0,
		who: r
	}), o = a(-1, null, 2, e.cells, !1), s = performance.now(), c = 0, l = new Int8Array(e.cells.length), u = new Int32Array(e.cells.length);
	for (; c < n && !(performance.now() - s > r); c++) {
		l.set(e.cells);
		let n = o, r = 0;
		for (; !n.untried.length && n.kids.length;) {
			let t = Math.log(n.visits), i = n.kids[0], a = -Infinity;
			for (let e of n.kids) {
				let n = e.wins / e.visits + 1.4 * Math.sqrt(t / e.visits);
				n > a && (a = n, i = e);
			}
			n = i, l[n.move] = n.who, td(e, l, n.move) && (r = n.who);
		}
		if (!r && n.untried.length) {
			let i = t.int(n.untried.length), o = n.untried[i];
			n.untried[i] = n.untried[n.untried.length - 1], n.untried.pop();
			let s = 3 - n.who;
			l[o] = s;
			let c = td(e, l, o), u = a(o, n, s, l, c);
			n.kids.push(u), n = u, c && (r = s);
		}
		let i = 3 - n.who;
		if (!r) {
			if (e.gravity) for (; !r;) {
				let n = nd(e, l);
				if (!n.length) break;
				let a = n[t.int(n.length)];
				l[a] = i, td(e, l, a) && (r = i), i = 3 - i;
			}
			else {
				let n = 0;
				for (let e = 0; e < l.length; e++) l[e] || (u[n++] = e);
				for (; !r && n;) {
					let a = t.int(n), o = u[a];
					u[a] = u[--n], l[o] = i, td(e, l, o) && (r = i), i = 3 - i;
				}
			}
		}
		for (let e = n; e; e = e.parent) e.visits++, e.wins += r === 0 ? .5 : +(r === e.who);
	}
	let d = null;
	for (let e of o.kids) (!d || e.visits > d.visits) && (d = e);
	return {
		move: d ? d.move : i[0] ?? -1,
		score: d ? Math.round(d.wins / d.visits * 1e3) / 1e3 : 0,
		depth: 0,
		nodes: c,
		playouts: c
	};
}
// src/shared/algo/voronoi.ts
function sd(e, t, n, r, i = 0, a = "euclid") {
	let o = Math.max(1, Math.min(256, Math.floor(r))), s = [];
	for (let r = 0; r < o; r++) s.push([n.next() * e, n.next() * t]);
	let c = new Int32Array(e * t), l = () => {
		for (let n = 0; n < t; n++) for (let t = 0; t < e; t++) {
			let r = 0, i = Infinity;
			for (let e = 0; e < s.length; e++) {
				let o = t + .5 - s[e][0], c = n + .5 - s[e][1], l = a === "manhattan" ? Math.abs(o) + Math.abs(c) : o * o + c * c;
				l < i && (i = l, r = e);
			}
			c[n * e + t] = r;
		}
	};
	l();
	for (let n = 0; n < Math.min(10, i); n++) {
		let n = new Float64Array(o), r = new Float64Array(o), i = new Float64Array(o);
		for (let a = 0; a < e * t; a++) {
			let t = c[a];
			n[t] += a % e + .5, r[t] += Math.floor(a / e) + .5, i[t]++;
		}
		s = s.map((e, t) => i[t] ? [n[t] / i[t], r[t] / i[t]] : e), l();
	}
	return {
		label: c,
		sites: s.map(([e, t]) => [Math.round(e * 100) / 100, Math.round(t * 100) / 100])
	};
}
function cd(e) {
	let t = e.length;
	if (t < 3) return [];
	if (t > 2e3) throw Error("delaunay : 2000 points au plus");
	let n = Infinity, r = Infinity, i = -Infinity, a = -Infinity;
	for (let [t, o] of e) t < n && (n = t), o < r && (r = o), t > i && (i = t), o > a && (a = o);
	let o = Math.max(i - n, a - r) || 1, s = (n + i) / 2, c = (r + a) / 2, l = e.concat([
		[s - 20 * o, c - o],
		[s, c + 20 * o],
		[s + 20 * o, c - o]
	]), u = (e, t, n) => {
		let [r, i] = l[e], [a, o] = l[t], [s, c] = l[n], u = 2 * (r * (o - c) + a * (c - i) + s * (i - o));
		if (Math.abs(u) < 1e-12) return {
			a: e,
			b: t,
			c: n,
			x: 0,
			y: 0,
			r2: Infinity
		};
		let d = r * r + i * i, f = a * a + o * o, p = s * s + c * c, m = (d * (o - c) + f * (c - i) + p * (i - o)) / u, h = (d * (s - a) + f * (r - s) + p * (a - r)) / u;
		return {
			a: e,
			b: t,
			c: n,
			x: m,
			y: h,
			r2: (r - m) ** 2 + (i - h) ** 2
		};
	}, d = [u(t, t + 1, t + 2)];
	for (let e = 0; e < t; e++) {
		let [t, n] = l[e], r = [], i = [];
		for (let e of d) ((t - e.x) ** 2 + (n - e.y) ** 2 < e.r2 * (1 + 1e-12) ? r : i).push(e);
		let a = /* @__PURE__ */ new Map();
		for (let e of r) for (let [t, n] of [
			[e.a, e.b],
			[e.b, e.c],
			[e.c, e.a]
		]) {
			let e = t < n ? `${t},${n}` : `${n},${t}`;
			a.has(e) ? a.delete(e) : a.set(e, [t, n]);
		}
		for (let [t, n] of a.values()) i.push(u(t, n, e));
		d = i;
	}
	return d.filter((e) => e.a < t && e.b < t && e.c < t).map((e) => [
		e.a,
		e.b,
		e.c
	]);
}
function ld(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let [r, i, a] of e) for (let [e, o] of [
		[r, i],
		[i, a],
		[a, r]
	]) {
		e > o && ([e, o] = [o, e]);
		let r = `${e},${o}`;
		t.has(r) || (t.add(r), n.push([e, o]));
	}
	return n;
}
function ud(e, t) {
	let n = Int32Array.from({ length: e }, (e, t) => t), r = (e) => {
		for (; n[e] !== e;) e = n[e] = n[n[e]];
		return e;
	}, i = [];
	for (let e of t.slice().sort((e, t) => e[2] - t[2])) {
		let t = r(e[0]), a = r(e[1]);
		t !== a && (n[t] = a, i.push(e));
	}
	return i;
}
// src/shared/algo/wfc.ts
var dd = [
	1,
	0,
	-1,
	0
], fd = [
	0,
	1,
	0,
	-1
];
function pd(e, t, n, r, i = {}) {
	let a = e.length, o = Math.max(...e.map((e) => [...e].length)), s = e.map((e) => [...e]), c = [], l = /* @__PURE__ */ new Map(), u = [];
	for (let e of s) for (let t of e) {
		let e = l.get(t);
		if (e === void 0) {
			if (e = c.length, e >= 32) throw Error("wfc : 32 tuiles différentes au plus dans l'exemple");
			l.set(t, e), c.push(t), u.push(0);
		}
		u[e]++;
	}
	let d = c.length;
	if (!d) throw Error("wfc : exemple vide");
	let f = [
		0,
		1,
		2,
		3
	].map(() => new Uint32Array(d));
	for (let e = 0; e < a; e++) for (let t = 0; t < s[e].length; t++) {
		let n = l.get(s[e][t]);
		for (let r = 0; r < 4; r++) {
			let c = t + dd[r], u = e + fd[r];
			i.wrapSample && (c = (c + o) % o, u = (u + a) % a), u < 0 || u >= a || c < 0 || c >= s[u].length || (f[r][n] |= 1 << l.get(s[u][c]));
		}
	}
	let p = d === 32 ? 4294967295 : (1 << d) - 1, m = u.map((e) => Math.log(e)), h = t * n, g = Math.max(1, Math.min(20, i.tries ?? 8)), _ = (e) => (e -= e >>> 1 & 1431655765, e = (e & 858993459) + (e >>> 2 & 858993459), (e + (e >>> 4) & 252645135) * 16843009 >>> 24);
	for (let e = 0; e < g; e++) {
		let e = new Uint32Array(h).fill(p >>> 0), a = 0, o = 0;
		for (let e = 0; e < d; e++) a += u[e], o += u[e] * m[e];
		let s = new Float64Array(h).fill(a), g = new Float64Array(h).fill(o), v = new Uint8Array(h).fill(d), y = new Float64Array(h);
		for (let e = 0; e < h; e++) y[e] = r.next() * 1e-6;
		let b = [], x = (e) => Math.log(s[e]) - g[e] / s[e] + y[e], S = new Jl(h * 2), C = !0, w = (t, n) => {
			let r = (e[t] & n) >>> 0;
			if (r === e[t]) return !0;
			for (let n = (e[t] & ~r) >>> 0; n; n &= n - 1) {
				let e = 31 - Math.clz32(n & -n);
				s[t] -= u[e], g[t] -= u[e] * m[e];
			}
			return e[t] = r, v[t] = _(r), r ? (v[t] > 1 && S.push(t, x(t)), b.push(t), !0) : !1;
		}, T = () => {
			for (; b.length;) {
				let r = b.pop(), a = r % t, o = (r - a) / t;
				for (let s = 0; s < 4; s++) {
					let c = a + dd[s], l = o + fd[s];
					if (i.periodic) c = (c + t) % t, l = (l + n) % n;
					else if (c < 0 || l < 0 || c >= t || l >= n) continue;
					let u = 0, d = e[r];
					for (; d;) {
						let e = 31 - Math.clz32(d & -d);
						u |= f[s][e], d &= d - 1;
					}
					if (!w(l * t + c, u >>> 0)) return !1;
				}
			}
			return !0;
		};
		if (i.fixed && (i.fixed.forEach((e, r) => [...e].forEach((e, i) => {
			if (!C || r >= n || i >= t || e === "?") return;
			let a = l.get(e);
			C = a !== void 0 && w(r * t + i, 1 << a);
		})), C &&= T(), !C)) return null;
		for (let e = 0; e < h; e++) v[e] > 1 && S.push(e, x(e));
		for (; C;) {
			let t = -1;
			for (; S.size;) {
				let e = S.peekPriority(), n = S.pop();
				if (v[n] > 1 && Math.abs(e - x(n)) < 1e-12) {
					t = n;
					break;
				}
			}
			if (t < 0) break;
			let n = e[t], i = 0;
			for (let e = n; e; e &= e - 1) i += u[31 - Math.clz32(e & -e)];
			let a = r.next() * i, o = 0;
			for (; n && (o = 31 - Math.clz32(n & -n), a -= u[o], !(a < 0)); n &= n - 1);
			C = w(t, 1 << o) && T();
		}
		if (C) {
			let r = [];
			for (let i = 0; i < n; i++) {
				let n = "";
				for (let r = 0; r < t; r++) n += c[31 - Math.clz32(e[i * t + r])];
				r.push(n);
			}
			return r;
		}
	}
	return null;
}
// src/shared/algo/contours.ts
var md = (e) => Math.round(e * 100) / 100 + 0;
function hd(e, t, n = {}) {
	let r = e.w, i = e.h, a = n.border === "fill", o = (e, n) => e < 0 || n < 0 || e >= r || n >= i ? a : t(n * r + e), s = r + 3, c = (e, t) => (t + 1) * s + (e + 1), l = /* @__PURE__ */ new Map(), u = (e, t, n, r) => {
		let i = c(e, t), a = l.get(i);
		a || l.set(i, a = []), a.push(c(n, r));
	}, d = a ? -1 : 0, f = a ? r : r - 1, p = a ? -1 : 0, m = a ? i : i - 1;
	for (let e = p; e <= m; e++) for (let t = d; t <= f; t++) {
		if (!o(t, e)) continue;
		let n = (e, t) => e < d || t < p || e > f || t > m ? !a : !o(e, t);
		n(t, e - 1) && u(t + 1, e, t, e), n(t + 1, e) && u(t + 1, e + 1, t + 1, e), n(t, e + 1) && u(t, e + 1, t + 1, e + 1), n(t - 1, e) && u(t, e, t, e + 1);
	}
	let h = (e) => e % s - 1, g = (e) => Math.floor(e / s) - 1, _ = [], v = Math.max(1, Math.min(2e3, n.max ?? 2e3));
	for (let [e, t] of l) for (; t.length && _.length < v;) {
		let n = [], a = e, o = t.pop();
		n.push([h(e), g(e)]);
		let s = 0;
		for (; o !== e && s++ < 4 * (r + 3) * (i + 3);) {
			n.push([h(o), g(o)]);
			let e = l.get(o);
			if (!e || !e.length) break;
			let t = 0;
			if (e.length > 1) {
				let n = h(o) - h(a), r = g(o) - g(a), i = -Infinity;
				e.forEach((e, a) => {
					let s = h(e) - h(o), c = g(e) - g(o), l = n * c - r * s;
					l > i && (i = l, t = a);
				});
			}
			a = o, o = e.splice(t, 1)[0];
		}
		n.length >= 3 && _.push(n);
	}
	let y = n.scale ?? 1, [b, x] = n.offset ?? [0, 0], S = n.minArea ?? 0, C = Math.max(0, Math.min(4, Math.floor(n.smooth ?? 2))), w = [];
	for (let e of _) {
		let t = gd(e.map((t, n) => {
			let r = e[(n + 1) % e.length];
			return [(t[0] + r[0]) / 2, (t[1] + r[1]) / 2];
		}));
		if (t.length < 3) continue;
		let n = vd(t);
		if (Math.abs(n) < S) continue;
		let r = t;
		for (let e = 0; e < C; e++) r = _d(r);
		w.push({
			points: r.map(([e, t]) => [md(e * y + b), md(t * y + x)]),
			hole: n < 0,
			depth: 0,
			area: md(Math.abs(n) * y * y)
		});
	}
	for (let e of w) {
		let t = e.points[0], n = 0;
		for (let r of w) r !== e && r.area > e.area && yd(t, r.points) && n++;
		e.depth = n;
	}
	return w.sort((e, t) => e.depth - t.depth || t.area - e.area);
}
function gd(e) {
	let t = e.length, n = [];
	for (let r = 0; r < t; r++) {
		let i = e[(r - 1 + t) % t], a = e[r], o = e[(r + 1) % t];
		(a[0] - i[0]) * (o[1] - a[1]) - (a[1] - i[1]) * (o[0] - a[0]) !== 0 && n.push(a);
	}
	return n;
}
function _d(e) {
	let t = [], n = e.length;
	for (let r = 0; r < n; r++) {
		let i = e[r], a = e[(r + 1) % n];
		t.push([i[0] * .75 + a[0] * .25, i[1] * .75 + a[1] * .25], [i[0] * .25 + a[0] * .75, i[1] * .25 + a[1] * .75]);
	}
	return t;
}
function vd(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r[0] * i[1] - i[0] * r[1];
	}
	return -t / 2;
}
function yd(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
// src/shared/algo/jsonata.ts
var q = (e) => bl(e), J = (e, t) => Number.isFinite(Number(e)) && e !== null && e !== "" ? Number(e) : t, bd = (e, t) => t.map((t) => Ml(e, t)), xd = (e, t) => {
	let n = Sl(e);
	if (!n) throw Error(`${t} : case [x, y] attendue`);
	return n;
}, Sd = (e) => Math.round(e * 1e3) / 1e3, Cd = (e, t) => e.kind === "rows" ? String(t ?? "").slice(0, 1) || " " : typeof t == "number" ? t : String(t);
function wd(e, t, n, r, i) {
	let a = [];
	for (let o = 0; o < n; o++) {
		let n = "";
		for (let a = 0; a < t; a++) n += e[o * t + a] ? r : i;
		a.push(n);
	}
	return a;
}
function Td(e, t, n) {
	let r = xl(e, n), i = Sl(t);
	if (!(!i || i[0] < 0 || i[1] < 0 || i[0] >= r.w || i[1] >= r.h)) return r.values[r.code[i[1] * r.w + i[0]]];
}
function Ed(e, t, n) {
	let r = xl(e), i = /* @__PURE__ */ new Map();
	for (let e of Cl(t)) e[0] >= 0 && e[1] >= 0 && e[0] < r.w && e[1] < r.h && i.set(e[1] * r.w + e[0], Cd(r, n));
	return Al(e, r, i);
}
function Dd(e, t) {
	let n = xl(e);
	return Fl(n, Cd(n, t));
}
function Od(e, t, n) {
	let r = xl(e, n), i = q(n);
	return bd(r, Nl(r, xd(t, "$gridFlood"), {
		diag: !!i.diag,
		match: i.match === "walkable" ? "walkable" : "same",
		max: J(i.max, Infinity)
	}));
}
function kd(e, t, n, r) {
	let i = xl(e, r), a = q(r), o = Cd(i, n), s = Nl(i, xd(t, "$gridFill"), {
		diag: !!a.diag,
		match: a.match === "walkable" ? "walkable" : "same",
		max: J(a.max, Infinity)
	});
	return Al(e, i, new Map(s.map((e) => [e, o])));
}
function Ad(e, t) {
	let n = xl(e, t), r = q(t), i = r.values == null ? null : (Array.isArray(r.values) ? r.values : n.kind === "rows" ? [...String(r.values)] : [r.values]).map((e) => Cd(n, e)), { labels: a, list: o } = Pl(n, {
		diag: !!r.diag,
		values: i
	}), s = o.map((e) => ({ ...e }));
	if (r.cells) {
		let e = s.map(() => []);
		for (let t = 0; t < a.length; t++) a[t] >= 0 && e[a[t]].length < 4096 && e[a[t]].push(Ml(n, t));
		s.forEach((t, n) => t.cells = e[n]);
	}
	return s;
}
function jd(e, t, n, r) {
	let i = xl(e, r), a = q(r), o = Hu(i, xd(t, "$gridPath"), Cl(n), Math.min(ku, J(a.maxVisits, ku))), s = o.found && a.smooth ? Uu(i, o.cells) : o.cells;
	return {
		found: o.found,
		path: bd(i, s),
		cost: o.found ? Sd(o.cost) : null,
		visited: o.visited
	};
}
function Md(e, t, n) {
	let r = xl(e, n), i = Wu(r, Cl(t), J(q(n).max, Infinity)), a = [];
	for (let e = 0; e < r.h; e++) {
		let t = [];
		for (let n = 0; n < r.w; n++) {
			let a = i[e * r.w + n];
			t.push(a === Infinity ? -1 : Sd(a));
		}
		a.push(t);
	}
	return a;
}
function Nd(e, t, n, r) {
	let i = xl(e, r);
	return Ju(i, qu(i, Cl(n)), xd(t, "$gridNext"), !!q(r).flee);
}
function Pd(e, t, n, r) {
	return Yu(xl(e, r), xd(t, "$gridReach"), J(n, 0));
}
function Fd(e, t) {
	return Tu(xd(e, "$gridLine"), xd(t, "$gridLine"));
}
function Id(e, t, n, r) {
	return Eu(xl(e, r), xd(t, "$gridSight"), xd(n, "$gridSight"), q(r).walk ? "walk" : "see");
}
function Ld(e, t, n, r) {
	let i = xl(e, r), a = q(r), o = Ou(i, xd(t, "$gridFov"), J(n, 8));
	if (a.as === "mask") {
		let e = String(a.on ?? "1").slice(0, 1) || "1", t = String(a.off ?? "0").slice(0, 1) || "0";
		return Array.isArray(a.into) && a.into.forEach((t, n) => {
			let r = String(t);
			for (let t = 0; t < Math.min(r.length, i.w) && n < i.h; t++) r[t] === e && (o[n * i.w + t] = 1);
		}), wd(o, i.w, i.h, e, t);
	}
	let s = [];
	for (let e = 0; e < o.length; e++) o[e] && s.push(Ml(i, e));
	return s;
}
function Rd(e, t, n) {
	let r = xl(e), i = q(n), a = i.ignore == null ? [] : (Array.isArray(i.ignore) ? i.ignore : r.kind === "rows" ? [...String(i.ignore)] : [i.ignore]).map((e) => Cd(r, e));
	return Il(r, J(t, 3), {
		diag: !!i.diag,
		ignore: a
	});
}
function zd(e, t, n, r) {
	let i = xl(e, r), a = n === "up" || n === "left" || n === "right" ? n : "down", o = Ll(i, Cd(i, t), a);
	return o ? jl(i, o) : e;
}
function Bd(e, t, n) {
	let r = xl(e), i = q(n), a = Cd(r, i.alive ?? (r.kind === "rows" ? "#" : 1)), o = Cd(r, i.dead ?? (r.kind === "rows" ? "." : 0)), s = r.values.indexOf(a), c = new Uint8Array(r.w * r.h);
	for (let e = 0; e < c.length; e++) c[e] = +(r.code[e] === s);
	let l = Rl(typeof t == "string" && t ? t : "B3/S23"), u = Math.max(1, Math.min(64, Math.floor(J(i.steps, 1))));
	for (let e = 0; e < u; e++) c = zl(c, r.w, r.h, l, !!i.wrap, i.edge === "alive");
	return jl(r, c, [o, a]);
}
function Vd(e, t) {
	let n = q(t), r = xl(e, t), i;
	if (n.values == null) i = (e) => r.cost[e] === Infinity;
	else {
		let e = (Array.isArray(n.values) ? n.values : r.kind === "rows" ? [...String(n.values)] : [n.values]).map((e) => Cd(r, e)), t = new Set(e.map((e) => r.values.indexOf(e)).filter((e) => e >= 0));
		i = (e) => t.has(r.code[e]);
	}
	let a = Array.isArray(n.offset) ? [J(n.offset[0], 0), J(n.offset[1], 0)] : void 0, o = hd(r, i, {
		border: n.border === "fill" ? "fill" : "empty",
		smooth: J(n.smooth, 2),
		scale: J(n.scale, 1),
		offset: a,
		minArea: J(n.minArea, 0)
	}), s = n.sprites && typeof n.sprites == "object" ? n.sprites : null;
	if (!s) return o;
	let c = String(s.prefix ?? "paroi");
	return o.slice(0, 500).map((e, t) => {
		let n = {
			name: `${c}${t}`,
			shape: "polygon",
			x: 0,
			y: 0,
			points: e.points,
			fill: e.hole ? s.holeFill ?? "#0b1020" : s.fill ?? "#1e293b",
			z: J(s.z, 0) + e.depth
		};
		return s.stroke && (n.stroke = s.stroke), s.line != null && (n.line = s.line), s.layer && (n.layer = s.layer), n;
	});
}
function Hd(e, t, n, r) {
	return wd(e, t, n, String(r.floor ?? ".").slice(0, 1) || ".", String(r.wall ?? "#").slice(0, 1) || "#");
}
function Ud(e, t, n, r) {
	let i = q(r), a = [
		"backtracker",
		"prim",
		"kruskal",
		"wilson"
	].includes(String(i.algo)) ? i.algo : "backtracker", o = Vl(e, t, new Xu(n), a);
	return Hd(o.open, o.w, o.h, i);
}
function Wd(e, t, n, r) {
	let i = q(r), a = Math.max(1, Math.min(256, Math.floor(J(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(J(t, 1))));
	return Hd(Hl(a, o, new Xu(n), J(i.fill, .45), J(i.steps, 4), typeof i.rule == "string" ? i.rule : void 0, i.keep !== "all"), a, o, i);
}
function Gd(e, t, n, r) {
	let i = q(r), a = Ul(e, t, new Xu(n), {
		min: J(i.min, 4),
		max: J(i.max, 10),
		depth: J(i.depth, 4)
	});
	return {
		rows: Hd(a.floor, a.w, a.h, i),
		rooms: a.rooms
	};
}
function Kd(e, t, n, r, i) {
	return Wl(e, t, n, new Xu(r), J(q(i).max, 2e3));
}
function qd(e, n, i) {
	let o = q(i), s = new Xu(o.seed ?? 0).next() * 1e3, c = J(o.scale, 1), l = Math.max(1, Math.min(8, Math.floor(J(o.octaves, 4)))), u = J(e, 0) * c + s, d = J(n, 0) * c - s * .7;
	return Sd(o.kind === "ridge" ? r(u, d, l) : o.kind === "warp" ? t(u, d, J(o.warp, .8), l) : a(u, d, s * .37, l));
}
function Jd(e, t, n) {
	let r = q(n), i = Math.max(1, Math.min(256, Math.floor(J(e, 1)))), a = Math.max(1, Math.min(256, Math.floor(J(t, 1)))), o = J(r.scale, .1), s = Array.isArray(r.levels) ? r.levels.filter(Array.isArray).map((e) => [J(e[0], Infinity), String(e[1] ?? "?").slice(0, 1)]) : null, c = {
		...r,
		scale: o
	}, l = [];
	for (let e = 0; e < a; e++) if (s) {
		let t = "";
		for (let n = 0; n < i; n++) {
			let r = qd(n, e, c), i = s.find(([e]) => r < e) ?? s[s.length - 1];
			t += i ? i[1] : "?";
		}
		l.push(t);
	} else {
		let t = [];
		for (let n = 0; n < i; n++) t.push(qd(n, e, c));
		l.push(t);
	}
	return l;
}
function Yd(e, t, n, r, i) {
	if (!Array.isArray(e) || !e.length) throw Error("$genWfc : exemple attendu (lignes de texte)");
	let a = q(i), o = Math.max(1, Math.min(128, Math.floor(J(t, 1)))), s = Math.max(1, Math.min(128, Math.floor(J(n, 1)))), c = Array.isArray(a.fixed) ? a.fixed.map(String) : void 0, l = pd(e.map(String), o, s, new Xu(r), {
		periodic: !!a.periodic,
		wrapSample: !!a.wrapSample,
		fixed: c,
		tries: J(a.tries, 8)
	});
	if (!l) throw Error(c ? "$genWfc : cases imposées incompatibles avec l'exemple" : "$genWfc : pas de solution trouvée (autre graine, exemple plus riche)");
	return l;
}
function Xd(e, t, n, r) {
	let i = q(r), a = Math.max(1, Math.min(256, Math.floor(J(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(J(t, 1)))), s = sd(a, o, new Xu(n), J(i.count, 8), J(i.relax, 0), i.metric === "manhattan" ? "manhattan" : "euclid"), c = [...String(i.values ?? "abcdefghijklmnopqrstuvwxyz")], l = [];
	for (let e = 0; e < o; e++) {
		let t = "";
		for (let n = 0; n < a; n++) t += c[s.label[e * a + n] % c.length];
		l.push(t);
	}
	return {
		rows: l,
		sites: s.sites
	};
}
function Zd(e, t) {
	if (!Array.isArray(e)) throw Error(`${t} : liste de points [x, y] attendue`);
	return e.map((e) => {
		let t = Array.isArray(e) ? e : [e?.x, e?.y];
		return [J(t[0], 0), J(t[1], 0)];
	});
}
function Qd(e) {
	let t = cd(Zd(e, "$delaunay"));
	return {
		triangles: t,
		edges: ld(t)
	};
}
function $d(e) {
	let t = Zd(e, "$mst");
	if (t.length < 2) return [];
	let n = t.length === 2 ? [[0, 1]] : ld(cd(t));
	if (!n.length) {
		let e = t.map((e, t) => t).sort((e, n) => t[e][0] - t[n][0] || t[e][1] - t[n][1]);
		n = e.slice(1).map((t, n) => [e[n], t]);
	}
	let r = n.map(([e, n]) => [
		e,
		n,
		Math.hypot(t[e][0] - t[n][0], t[e][1] - t[n][1])
	]);
	return ud(t.length, r).map(([e, t, n]) => [
		e,
		t,
		Sd(n)
	]);
}
function ef(e) {
	return {
		n: e.n == null ? void 0 : J(e.n, 3),
		gravity: !!e.gravity,
		empty: typeof e.empty == "string" ? e.empty : void 0
	};
}
var tf = (e, t) => [t % e.w, Math.floor(t / e.w)];
function nf(e, t) {
	let n = typeof t.empty == "string" ? t.empty.slice(0, 1) : ".";
	for (let t of Array.isArray(e) ? e : []) for (let e of String(t)) if (e !== n) return e;
	return "x";
}
function rf(e, t) {
	let n = q(t), r = $u(e, nf(e, n), void 0, ef(n)), i = ed(r);
	return {
		winner: i.who ? r.chars[i.who] : null,
		line: i.line.map((e) => tf(r, e)),
		draw: !i.who && !nd(r).length
	};
}
function af(e, t) {
	let n = q(t), r = $u(e, nf(e, n), void 0, ef(n));
	return ed(r).who ? [] : nd(r).map((e) => tf(r, e));
}
function of(e, t, n, r) {
	let i = q(r), a = String(n ?? "x").slice(0, 1), o = $u(e, a, void 0, ef(i)), s = J(Array.isArray(t) ? t[0] : t, -1), c = -1;
	if (o.gravity) {
		for (let e = o.h - 1; e >= 0; e--) if (s >= 0 && s < o.w && !o.cells[e * o.w + s]) {
			c = e * o.w + s;
			break;
		}
	} else {
		let e = Sl(t);
		e && e[0] >= 0 && e[1] >= 0 && e[0] < o.w && e[1] < o.h && !o.cells[e[1] * o.w + e[0]] && (c = e[1] * o.w + e[0]);
	}
	return c < 0 ? e : Al(e, xl(e), /* @__PURE__ */ new Map([[c, a]]));
}
function sf(e, t, n) {
	let r = q(n), i = $u(e, String(t ?? "x").slice(0, 1), typeof r.opponent == "string" ? r.opponent : void 0, ef(r));
	if (ed(i).who) return null;
	let a = nd(i);
	if (!a.length) return null;
	let o = Math.max(1, Math.min(200, J(r.ms, 40))), s;
	if (r.algo === "mcts") {
		let e = i.cells, t = -1;
		for (let n of [1, 2]) {
			for (let r of a) {
				e[r] = n;
				let a = ed(i, e).who === n;
				if (e[r] = 0, a) {
					t = r;
					break;
				}
			}
			if (t >= 0) break;
		}
		s = t >= 0 ? {
			move: t,
			score: 1,
			depth: 1,
			nodes: 0
		} : od(i, new Xu(r.seed ?? 1), Math.max(1, Math.min(1e5, J(r.iterations, 3e3))), o);
	} else s = ad(i, Math.max(1, Math.min(20, J(r.depth, 12))), o);
	if (s.move < 0) return null;
	let c = Math.abs(s.score) >= 1e8 ? s.score > 0 ? "win" : "loss" : Sd(s.score);
	return {
		move: tf(i, s.move),
		column: s.move % i.w,
		score: c,
		depth: s.depth,
		nodes: s.nodes
	};
}
function cf(e, t) {
	let n = new Xu(t), r = Array.isArray(e) ? e.slice() : [];
	return Gl(r, n), {
		value: r,
		seed: n.seed
	};
}
function lf(e, t, n) {
	let r = new Xu(t), i = Array.isArray(e) ? e : [];
	if (!i.length) return {
		value: null,
		index: -1,
		seed: r.seed
	};
	let a;
	return a = Array.isArray(n) ? Kl(i.map((e, t) => J(n[t], 0)), r) : typeof n == "string" ? Kl(i.map((e) => J(e?.[n], 0)), r) : r.int(i.length), {
		value: a >= 0 ? i[a] : null,
		index: a,
		seed: r.seed
	};
}
function uf(e, t, n) {
	let r = new Xu(n), i = Array.isArray(e) ? e.slice() : [];
	return i.length || (i = Gl(Array.isArray(t) ? t.slice() : [], r)), {
		value: i.length ? i.shift() : null,
		bag: i,
		seed: r.seed
	};
}
function df(e, t) {
	let n = new Xu(t);
	return {
		...ql(String(e ?? ""), n),
		seed: n.seed
	};
}
var ff = (e, t) => xd(e, t);
function pf(e, t) {
	if (typeof e != "string") return e;
	let n = Array.isArray(t) ? t : t && typeof t == "object" ? [t] : [];
	if (!n.length) return e;
	let r = (e) => /[\uD800-\uDFFF]/.test(e) ? Array.from(e) : e.split(""), i = r(e);
	for (let e of n) {
		if (!e || typeof e != "object") continue;
		let { at: t, text: n } = e, a = Math.floor(Number(t));
		if (!Number.isFinite(a) || n == null) continue;
		let o = r(String(n)), s = Math.max(0, -a), c = Math.min(o.length, i.length - a);
		for (let e = s; e < c; e++) i[a + e] = o[e];
	}
	return i.join("");
}
function mf(e) {
	let t = (t, n) => e.registerFunction(t, n);
	t("gridGet", Td), t("gridSet", Ed), t("gridFind", Dd), t("gridFlood", Od), t("gridFill", kd), t("gridRegions", Ad), t("gridPath", jd), t("gridDistance", Md), t("gridNext", Nd), t("gridReach", Pd), t("gridLine", Fd), t("gridSight", Id), t("gridFov", Ld), t("gridMatches", Rd), t("gridFall", zd), t("gridLife", Bd), t("gridContours", Vd), t("overwrite", pf), t("genMaze", Ud), t("genCave", Wd), t("genDungeon", Gd), t("genPoisson", Kd), t("genNoise", Jd), t("noise", qd), t("genWfc", Yd), t("genVoronoi", Xd), t("delaunay", Qd), t("mst", $d), t("boardWinner", rf), t("boardMoves", af), t("boardPlay", of), t("boardBest", sf), t("shuffled", cf), t("pick", lf), t("bag", uf), t("roll", df), t("lerp", (e, t, n) => yu(J(e, 0), J(t, 0), J(n, 0))), t("remap", (e, t, n, r, i, a) => bu(J(e, 0), J(t, 0), J(n, 1), J(r, 0), J(i, 1), !!a)), t("ease", (e, t) => vu(String(e ?? "linear"), J(t, 0))), t("approach", (e, t, n) => xu(J(e, 0), J(t, 0), J(n, 0))), t("angleDelta", (e, t) => Su(J(e, 0), J(t, 0))), t("angleLerp", (e, t, n) => Cu(J(e, 0), J(t, 0), J(n, 0))), t("damp", (e, t, n, r, i, a) => wu(J(e, 0), J(t, 0), J(n, 0), J(r, .2), J(i, 1 / 60), J(a, Infinity)));
	let n = Math.PI / 180, r = (e) => Number.isFinite(e) ? Math.round(e * 1e6) / 1e6 + 0 : e;
	t("sin", (e) => r(Math.sin(J(e, 0) * n))), t("cos", (e) => r(Math.cos(J(e, 0) * n))), t("tan", (e) => r(Math.tan(J(e, 0) * n))), t("asin", (e) => r(Math.asin(Math.max(-1, Math.min(1, J(e, 0)))) / n)), t("acos", (e) => r(Math.acos(Math.max(-1, Math.min(1, J(e, 0)))) / n)), t("atan2", (e, t) => r(Math.atan2(J(e, 0), J(t, 0)) / n)), t("polar", (e, t, i, a) => {
		let o = J(e, 0), s = J(t, 0) * n;
		return [r(J(i, 0) + o * Math.cos(s)), r(J(a, 0) + o * Math.sin(s))];
	}), t("fsm", ml), t("hexDistance", (e, t) => ru(ff(e, "$hexDistance"), ff(t, "$hexDistance"))), t("hexNeighbors", (e) => iu(ff(e, "$hexNeighbors"))), t("hexRing", (e, t) => ou(ff(e, "$hexRing"), J(t, 1))), t("hexRange", (e, t) => su(ff(e, "$hexRange"), J(t, 1))), t("hexLine", (e, t) => cu(ff(e, "$hexLine"), ff(t, "$hexLine"))), t("hexToPixel", (e, t, n) => lu(ff(e, "$hexToPixel"), J(t, 1), n === "flat" ? "flat" : "pointy").map(Sd)), t("hexFromPixel", (e, t, n) => {
		let r = Array.isArray(e) ? e : [0, 0];
		return uu([J(r[0], 0), J(r[1], 0)], J(t, 1), n === "flat" ? "flat" : "pointy");
	}), t("graphPath", $l), t("graphReach", (e, t, n) => eu(e, t, J(n, Infinity))), t("topoSort", tu);
}
// src/addons/interactive/helpers.ts
function hf(e) {
	let t = ((Number(e) || 0) >>> 0) + 1831565813 >>> 0, n = t;
	return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), {
		value: ((n ^ n >>> 14) >>> 0) / 4294967296,
		seed: t
	};
}
function gf(e, t) {
	let n = hf(e), r = Math.max(1, Math.floor(Number(t) || 1));
	return {
		value: Math.floor(n.value * r),
		seed: n.seed
	};
}
function _f(e, t, n) {
	let r = Number(e), i = Number(t), a = Number(n);
	return Math.min(a, Math.max(i, r));
}
function vf(e) {
	let t = Math.max(0, Math.min(1e4, Math.floor(Number(e) || 0)));
	return Array.from({ length: t }, (e, t) => t);
}
function yf(e, t, n) {
	let r = String(t ?? "").split(".").filter(Boolean);
	if (!r.length) return n;
	let i = (e) => Array.isArray(e) ? e.slice() : e && typeof e == "object" ? { ...e } : e, a = i(e ?? {}), o = a;
	for (let e = 0; e < r.length - 1; e++) {
		let t = r[e], n = o[t];
		o[t] = i(n ?? (/^\d+$/.test(r[e + 1]) ? [] : {})), o = o[t];
	}
	return o[r[r.length - 1]] = n, a;
}
function bf(e, t, n = 0) {
	let r = Math.max(0, Math.min(256, Math.floor(Number(e) || 0))), i = Math.max(0, Math.min(256, Math.floor(Number(t) || 0))), a = Number(n) || 0;
	return Array.from({ length: i }, () => Array.from({ length: r }, () => a));
}
function xf(e) {
	if (!Array.isArray(e) || !e.length) return [];
	let t = e, n = t.length, r = Array.isArray(t[0]) ? t[0].length : 0, i = Array.from({ length: r }, () => Array.from({ length: n }, () => 0));
	for (let e = 0; e < n; e++) {
		let a = t[e];
		if (Array.isArray(a)) for (let t = 0; t < r; t++) i[t][n - 1 - e] = Number(a[t]) || 0;
	}
	return i;
}
function Sf(t) {
	t.registerFunction("rand", hf), t.registerFunction("randInt", gf), t.registerFunction("clamp", _f), t.registerFunction("range", vf), t.registerFunction("set", yf), t.registerFunction("matrix", bf), t.registerFunction("rotate", xf), mf(t), t.registerFunction("mondePlace", i), t.registerFunction("mondeRemove", e), t.registerFunction("mondeParams", n), t.registerFunction("mondeAdd", async (e, t, n) => (await import("./edit-add-C4zb_h2J.js")).mondeAdd(e, t, n)), t.registerFunction("mondeTurn", async (e, t, n, r) => (await import("./edit-add-C4zb_h2J.js")).mondeTurn(e, t, n, r));
}
// src/shared/perf.ts
var Cf = /* @__PURE__ */ new Map(), wf = 0;
function Tf(e, t) {
	if (wf === 0 || !Number.isFinite(t) || t < 0) return;
	let n = Cf.get(e);
	n ? (n.n++, n.sum += t, t > n.max && (n.max = t)) : Cf.set(e, {
		n: 1,
		sum: t,
		max: t
	});
}
// src/addons/interactive/store.ts
var Ef = "sonic-store", Df = 262144, Of = 8, kf = 5, Af = 60, jf = () => new Promise((e) => {
	if (typeof document > "u" || document.hidden) return e();
	let t = setTimeout(e, 60);
	requestAnimationFrame(() => setTimeout(() => (clearTimeout(t), e())));
}), Mf = class extends u {
	constructor(...e) {
		super(...e), this.id = "", this.dataProvider = "", this.initial = null, this.reducer = "", this.maxStateBytes = Df, this.budgetMs = Of, this.history = 0, this.persist = "", this.historySkip = "", this.latest = "", this.pending = "", this.saveTimer = null, this.unwatchWrites = null, this.state = null, this.queue = [], this.evals = 0, this.draining = !1, this.compiled = null, this.historyStack = [], this.lastError = null, this.bootAction = "";
	}
	static {
		this.styles = d`
    :host {
      display: contents;
    }
  `;
	}
	isLatest(e) {
		return this.latest.split(",").some((t) => t.trim() === e);
	}
	skipsHistory(e) {
		return !!this.historySkip && this.historySkip.split(",").some((t) => t.trim() === e);
	}
	connectedCallback() {
		super.connectedCallback(), this.bootstrap();
	}
	disconnectedCallback() {
		this.unwatchWrites?.(), this.unwatchWrites = null, this.saveTimer && (clearTimeout(this.saveTimer), this.saveTimer = null, this.save()), this.id && ll(this.id), super.disconnectedCallback();
	}
	updated(e) {
		if (e.has("id") || e.has("reducer") || e.has("initial") || e.has("dataProvider")) {
			let t = e.get("id");
			typeof t == "string" && t && t !== this.id && ll(t), this.bootstrap();
		}
	}
	dpId() {
		return (this.dataProvider || this.id || "").trim();
	}
	bootstrap() {
		if (!this.id) return;
		this.compileReducer(), this.state = If(this.restore() ?? this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish(), this.watchExternalWrites(), cl({
			id: this.id,
			dispatch: (e) => this.enqueue(e),
			getState: () => (this.syncFromProvider(), this.state),
			reset: () => this.reset()
		});
		let e = (this.bootAction || "").trim();
		e && this.enqueue({
			type: e,
			t: performance.now()
		});
	}
	compileReducer() {
		this.compiled = null;
		let e = (this.reducer || "").trim();
		if (e) {
			if (e.length > 196608) this.fail("reducer trop long (max 192 Ko)");
			else try {
				let t = b(e);
				Sf(t), t.assign("random", () => {
					throw Error("$random interdit dans un reducer (utiliser $rand)");
				}), t.assign("now", () => {
					throw Error("$now interdit dans un reducer (utiliser $action.t)");
				}), t.assign("shuffle", () => {
					throw Error("$shuffle interdit dans un reducer (utiliser $shuffled(liste, graine))");
				}), this.compiled = t;
			} catch (e) {
				this.fail(Nf(e));
			}
		}
	}
	enqueue(e) {
		e.type === "@reset" ? this.reset() : e.type === "@undo" ? this.undo() : (this.queue[this.queue.length - 1]?.type === e.type && this.isLatest(e.type) ? this.queue[this.queue.length - 1] = e : this.queue.push(e), this.drain());
	}
	async drain() {
		if (!this.draining) {
			this.draining = !0;
			try {
				for (; this.queue.length;) {
					let e = this.pending.trim() && this.isLatest(this.queue[0].type) ? this.pending.trim() : "";
					e && (y(e, { on: !0 }), await jf());
					let t = this.queue.shift();
					await this.apply(t), e && y(e, { on: !1 });
				}
			} finally {
				this.draining = !1;
			}
		}
	}
	syncFromProvider() {
		let e = this.dpId();
		if (e) try {
			this.state = Pf(this.state, v(e));
		} catch {}
	}
	async apply(e) {
		if (!this.compiled) return;
		this.syncFromProvider();
		let t = performance.now(), n = {
			width: typeof window < "u" ? window.innerWidth : 0,
			height: typeof window < "u" ? window.innerHeight : 0,
			now: e.t ?? t
		}, r = {
			state: this.state,
			action: {
				type: e.type,
				payload: e.payload ?? null,
				t: e.t ?? t,
				dt: e.dt ?? null,
				repeat: e.repeat === !0
			},
			env: n
		};
		try {
			let i = await this.compiled.evaluate(this.state, {
				state: this.state,
				action: r.action,
				env: n
			}), a = performance.now() - t;
			Tf(`store:${this.id || "?"}`, a);
			let o = this.evals++ < kf ? Math.max(this.budgetMs, Af) : this.budgetMs;
			if (a > o) {
				this.fail(`budget ${o}ms dépassé (${a.toFixed(1)}ms) : action « ${e.type} » ignorée, augmenter budget-ms`);
				return;
			}
			if (i === void 0) return;
			let s = If(i);
			if (Rf(s) > this.maxStateBytes) {
				this.fail(`état trop gros (max ${this.maxStateBytes} octets)`);
				return;
			}
			this.history > 0 && !this.skipsHistory(e.type) && (this.historyStack.push(this.state), this.historyStack.length > this.history && this.historyStack.shift()), this.state = s, this.lastError = null, this.publish();
		} catch (e) {
			this.fail(Nf(e));
		}
	}
	reset() {
		this.state = If(this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish();
	}
	undo() {
		this.historyStack.length && (this.state = this.historyStack.pop(), this.publish());
	}
	publish() {
		let e = this.dpId();
		if (!e) return;
		let t = Object.freeze(this.state && typeof this.state == "object" ? {
			...this.state,
			lastError: this.lastError
		} : {
			value: this.state,
			lastError: this.lastError
		});
		y(e, t), this.scheduleSave();
	}
	restore() {
		let e = this.persist.trim();
		if (e) try {
			let t = localStorage.getItem(e);
			if (!t) return;
			let n = JSON.parse(t), r = (e) => Array.isArray(e) ? "array" : e === null ? "null" : typeof e;
			return r(n) === r(this.initial) ? n : void 0;
		} catch {
			return;
		}
	}
	watchExternalWrites() {
		this.unwatchWrites?.(), this.unwatchWrites = null;
		let e = this.dpId();
		if (e && this.persist.trim()) try {
			let t = h.get(e), n = !0, r = () => {
				n ? n = !1 : this.scheduleSave();
			};
			t.onInternalMutation(r), this.unwatchWrites = () => t.offInternalMutation(r);
		} catch {}
	}
	scheduleSave() {
		this.persist.trim() && (this.saveTimer && clearTimeout(this.saveTimer), this.saveTimer = setTimeout(() => {
			this.saveTimer = null, this.save();
		}, 300));
	}
	save() {
		let e = this.persist.trim();
		if (e) try {
			this.syncFromProvider();
			let t = JSON.stringify(this.state);
			t.length <= this.maxStateBytes && localStorage.setItem(e, t);
		} catch {}
	}
	fail(e) {
		e !== this.lastError && console.warn(`[sonic-store ${this.id || "?"}] ${e}`), this.lastError = e, this.dispatchEvent(new CustomEvent("error", {
			detail: { message: e },
			bubbles: !0,
			composed: !0
		})), this.publish();
	}
	clone(e) {
		if (typeof e != "object" || !e) return e;
		try {
			return JSON.parse(JSON.stringify(e));
		} catch {
			return e;
		}
	}
	dispatchAction(e) {
		ul(this.id, e);
	}
	render() {
		return f``;
	}
};
F([s({ type: String })], Mf.prototype, "id", void 0), F([s({ type: String })], Mf.prototype, "dataProvider", void 0), F([s({ type: Object })], Mf.prototype, "initial", void 0), F([s({ type: String })], Mf.prototype, "reducer", void 0), F([s({
	type: Number,
	attribute: "max-state-bytes"
})], Mf.prototype, "maxStateBytes", void 0), F([s({
	type: Number,
	attribute: "budget-ms"
})], Mf.prototype, "budgetMs", void 0), F([s({ type: Number })], Mf.prototype, "history", void 0), F([s({ type: String })], Mf.prototype, "persist", void 0), F([s({
	type: String,
	attribute: "history-skip"
})], Mf.prototype, "historySkip", void 0), F([s({ type: String })], Mf.prototype, "latest", void 0), F([s({ type: String })], Mf.prototype, "pending", void 0), F([s({
	type: String,
	attribute: "boot-action"
})], Mf.prototype, "bootAction", void 0), Mf = F([o(Ef)], Mf);
function Nf(e) {
	if (e instanceof Error) return e.message;
	if (e && typeof e == "object") {
		let t = e;
		if (typeof t.message == "string") {
			let e = typeof t.position == "number" ? ` (position ${t.position})` : "";
			return `${typeof t.code == "string" ? t.code + " : " : ""}${t.message}${e}`;
		}
		try {
			return JSON.stringify(e);
		} catch {}
	}
	return String(e);
}
function Pf(e, t) {
	if (!e || typeof e != "object" || Array.isArray(e) || !t || typeof t != "object" || Array.isArray(t)) return e;
	let n = { ...t };
	return delete n.lastError, S() === x.Off ? If(n) : JSON.parse(JSON.stringify(n));
}
function Ff(e) {
	if (Array.isArray(e)) return !0;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function If(e) {
	if (typeof e != "object" || !e) return typeof e == "number" ? Number.isFinite(e) ? e === 0 ? 0 : e : null : e;
	if (Object.isFrozen(e)) return e;
	if (!Ff(e)) return If(JSON.parse(JSON.stringify(e)));
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) {
		let n = e[t];
		e[t] = n === void 0 || typeof n == "function" || typeof n == "symbol" ? null : If(n);
	}
	else {
		let t = e;
		for (let e of Object.keys(t)) {
			let n = t[e];
			n === void 0 || typeof n == "function" || typeof n == "symbol" ? delete t[e] : t[e] = If(n);
		}
	}
	return Object.freeze(e);
}
var Lf = /* @__PURE__ */ new WeakMap();
function Rf(e) {
	if (e == null) return 4;
	if (typeof e == "string") return JSON.stringify(e).length;
	if (typeof e != "object") return String(JSON.stringify(e)).length;
	let t = Lf.get(e);
	if (t !== void 0) return t;
	let n = 2;
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) n += +!!t + Rf(e[t]);
	else {
		let t = !0;
		for (let r of Object.keys(e)) n += +!t + JSON.stringify(r).length + 1 + Rf(e[r]), t = !1;
	}
	return Object.isFrozen(e) && Lf.set(e, n), n;
}
// src/addons/interactive/keyboard.ts
var zf = "sonic-keyboard", Bf = 256, Vf = 6e4;
function Hf(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, Bf)) if (typeof r == "string" && r) n[e] = r;
	else if (r && typeof r == "object" && typeof r.type == "string" && r.type) {
		let { type: t, payload: i } = r;
		n[e] = i === void 0 ? { type: t } : {
			type: t,
			payload: i
		};
	}
	return n;
}
function Uf(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, Bf)) {
		if (!Array.isArray(r) || r.length < 2) continue;
		let [t, i] = [Number(r[0]), Number(r[1])];
		Number.isFinite(t) && Number.isFinite(i) && (n[e] = [Math.min(Vf, Math.max(0, t)), Math.min(Vf, Math.max(0, i))]);
	}
	return n;
}
function Wf(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = Hf(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = Uf(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	for (let e of ["keyup", "disabled"]) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = ue(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var Gf = class extends u {
	constructor(...e) {
		super(...e), this.target = "", this.keymap = {}, this.scope = "document", this.repeat = {}, this.keyup = !1, this.dispatchEventFlag = !1, this.disabled = !1, this.control = "", this.params = "", this.outDataProvider = "", this.held = /* @__PURE__ */ new Map(), this.fromControl = {}, this.fromParams = {}, this.invalid = {
			control: [],
			params: []
		}, this.unsubs = [], this.last = null, this.count = 0, this.published = "", this.onVis = () => {
			document.hidden && this.releaseAll();
		}, this.onKeyDown = (e) => {
			let t = e;
			if (t.repeat || this.isEditableTarget(t.target)) return;
			let n = this.settings();
			if (n.disabled) return;
			let r = t.code || t.key, i = n.keymap[r] ?? n.keymap[t.key];
			if (!i) return;
			t.preventDefault();
			let a = this.toAction(i);
			this.emit(a, r, "down");
			let o = n.repeat[a.type];
			if (o) {
				let [e, t] = o, n = {
					type: a.type,
					payload: a.payload,
					timer: window.setTimeout(() => {
						this.emit({
							type: a.type,
							payload: a.payload,
							repeat: !0
						}, r, "repeat"), n.interval = window.setInterval(() => {
							this.emit({
								type: a.type,
								payload: a.payload,
								repeat: !0
							}, r, "repeat");
						}, Math.max(16, t));
					}, Math.max(0, e))
				};
				this.held.set(r, n);
			} else this.held.set(r, {
				type: a.type,
				payload: a.payload
			});
			this.publish();
		}, this.onKeyUp = (e) => {
			let t = e, n = t.code || t.key, r = this.held.get(n);
			r && (r.timer && clearTimeout(r.timer), r.interval && clearInterval(r.interval), this.held.delete(n), this.settings().keyup && this.emit({
				type: `${r.type}:up`,
				payload: r.payload
			}, n, "up"), this.publish());
		}, this.releaseAll = () => {
			for (let [, e] of this.held) e.timer && clearTimeout(e.timer), e.interval && clearInterval(e.interval);
			let e = this.held.size > 0;
			this.held.clear(), e && this.publish();
		};
	}
	static {
		this.styles = d`
    :host {
      display: contents;
    }
    :host([scope="focus"]) {
      display: block;
      outline: none;
    }
    :host([scope="focus"]:focus) {
      outline: 2px solid var(--sc-primary, #3b82f6);
      outline-offset: 2px;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.scope === "focus" && (this.hasAttribute("tabindex") || (this.tabIndex = 0)), this.bindTarget().addEventListener("keydown", this.onKeyDown), this.bindTarget().addEventListener("keyup", this.onKeyUp), window.addEventListener("blur", this.releaseAll), document.addEventListener("visibilitychange", this.onVis), this.listen(), this.publish();
	}
	disconnectedCallback() {
		this.bindTarget().removeEventListener("keydown", this.onKeyDown), this.bindTarget().removeEventListener("keyup", this.onKeyUp), window.removeEventListener("blur", this.releaseAll), document.removeEventListener("visibilitychange", this.onVis), this.releaseAll(), this.unsubs.forEach((e) => e()), this.unsubs = [], super.disconnectedCallback();
	}
	updated(e) {
		e.has("scope") && this.scope === "focus" && !this.hasAttribute("tabindex") && (this.tabIndex = 0), (e.has("control") && e.get("control") !== void 0 || e.has("params") && e.get("params") !== void 0) && this.isConnected && this.listen(), e.has("disabled") && this.settings().disabled && this.releaseAll(), e.has("outDataProvider") && (this.published = ""), this.publish();
	}
	settings() {
		return {
			keymap: Hf(this.keymap) ?? {},
			repeat: Uf(this.repeat) ?? {},
			keyup: this.keyup,
			disabled: this.disabled,
			...this.fromControl,
			...this.fromParams
		};
	}
	getState() {
		let e = this.settings(), t = [...this.invalid.control.map((e) => `control.${e}`), ...this.invalid.params.map((e) => `params.${e}`)], n = t.length ? `valeur refusée pour ${t.join(", ")}` : null, r = Object.keys(e.keymap);
		return {
			status: n ? "error" : e.disabled || !r.length ? "idle" : "ready",
			error: n,
			held: [...this.held.keys()],
			last: this.last,
			count: this.count,
			keys: r
		};
	}
	listen() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.fromControl = {}, this.fromParams = {}, this.invalid = {
			control: [],
			params: []
		};
		for (let e of ["control", "params"]) {
			let t = this[e].trim();
			t && this.unsubs.push(P(t, (t) => {
				let { settings: n, invalid: r } = Wf(t);
				e === "control" ? this.fromControl = n : this.fromParams = n, this.invalid[e] = r, this.settings().disabled && this.releaseAll(), this.publish();
			}));
		}
	}
	publish() {
		let e = this.outDataProvider.trim();
		if (!e) return;
		let t = this.getState(), n = JSON.stringify(t);
		n !== this.published && (this.published = n, y(e, t));
	}
	bindTarget() {
		return this.scope === "focus" ? this : window;
	}
	isEditableTarget(e) {
		if (!(e instanceof HTMLElement)) return !1;
		let t = e.tagName;
		return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input,textarea,select,[contenteditable=true]");
	}
	toAction(e) {
		return typeof e == "string" ? { type: e } : {
			type: e.type,
			payload: e.payload
		};
	}
	emit(e, t, n) {
		this.count++, this.last = {
			code: t,
			type: e.type,
			payload: e.payload ?? null,
			phase: n
		}, n === "repeat" && this.publish(), this.target && ul(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return this.scope === "focus" ? f`<slot></slot>` : f``;
	}
};
F([s({ type: String })], Gf.prototype, "target", void 0), F([s({ type: Object })], Gf.prototype, "keymap", void 0), F([s({ type: String })], Gf.prototype, "scope", void 0), F([s({ type: Object })], Gf.prototype, "repeat", void 0), F([s({ type: Boolean })], Gf.prototype, "keyup", void 0), F([s({
	type: Boolean,
	attribute: "dispatch-event"
})], Gf.prototype, "dispatchEventFlag", void 0), F([s({ type: Boolean })], Gf.prototype, "disabled", void 0), F([s({ type: String })], Gf.prototype, "control", void 0), F([s({ type: String })], Gf.prototype, "params", void 0), F([s({
	type: String,
	attribute: "out-data-provider"
})], Gf.prototype, "outDataProvider", void 0), Gf = F([o(zf)], Gf);
// src/shared/device/rumble.ts
var Kf = (e, t) => {
	let n = Number(e);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : t;
};
function qf(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.duration ?? t.ms), r = t.pad, i = r == null || r === "" ? void 0 : Number(r);
	return {
		duration: Number.isFinite(n) && n > 0 ? Math.min(5e3, Math.round(n)) : 200,
		strong: Kf(t.strong, .8),
		weak: Kf(t.weak, .5),
		pad: i !== void 0 && Number.isInteger(i) && i >= 0 ? i : void 0
	};
}
function Jf(e) {
	let t = e;
	if (!t) return !1;
	let n = t.vibrationActuator;
	return n && typeof n.playEffect == "function" ? !Array.isArray(n.effects) || n.effects.includes("dual-rumble") : typeof t.hapticActuators?.[0]?.pulse == "function";
}
async function Yf(e, t) {
	let n = e, r = n.vibrationActuator;
	try {
		if (r && typeof r.playEffect == "function") {
			await r.playEffect("dual-rumble", {
				startDelay: 0,
				duration: t.duration,
				strongMagnitude: t.strong,
				weakMagnitude: t.weak
			});
			return;
		}
		let e = n.hapticActuators?.[0];
		if (e && typeof e.pulse == "function") {
			await e.pulse(Math.max(t.strong, t.weak), t.duration);
			return;
		}
	} catch (e) {
		throw Error(`Vibration refusée par le navigateur${e instanceof Error && e.message ? ` : ${e.message}` : ""}.`);
	}
	throw Error("Cette manette (ou ce navigateur) ne sait pas vibrer.");
}
async function Xf(e) {
	let t = e, n = t.vibrationActuator;
	try {
		n && typeof n.reset == "function" ? await n.reset() : typeof t.hapticActuators?.[0]?.pulse == "function" && await t.hapticActuators[0].pulse(0, 1);
	} catch {}
}
function Zf(e) {
	return e === void 0 ? "Aucune manette visible : appuyer sur un de ses boutons pour la montrer au navigateur." : `Aucune manette n° ${e} : appuyer sur un de ses boutons pour la montrer au navigateur.`;
}
var Qf = class {
	constructor(e) {
		this.onChange = e, this.seq = 0, this.running = 0;
	}
	get active() {
		return this.running > 0;
	}
	async play(e, t) {
		let n = ++this.seq, r = e.map((e) => Yf(e, t));
		this.running = e.length, this.onChange();
		let i = await Promise.allSettled(r);
		n === this.seq && (this.running = 0, this.onChange());
		let a = i.find((e) => e.status === "rejected");
		if (a) throw a.reason;
	}
	async stop(e) {
		this.seq++, await Promise.all(e.map((e) => Xf(e))), this.running = 0, this.onChange();
	}
	reset() {
		this.seq++, this.running = 0;
	}
}, $f = "sonic-gamepad";
function ep(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.deadzone !== void 0 && t.deadzone !== null && t.deadzone !== "") {
		let e = typeof t.deadzone == "boolean" ? void 0 : de(t.deadzone, 0, .95);
		e === void 0 ? r.push("deadzone") : n.deadzone = e;
	}
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = Hf(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = Uf(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	return {
		settings: n,
		invalid: r
	};
}
var tp = {
	"dpad-up": 12,
	"dpad-down": 13,
	"dpad-left": 14,
	"dpad-right": 15,
	a: 0,
	b: 1,
	x: 2,
	y: 3,
	start: 9,
	select: 8,
	"ls-x-": {
		axis: 0,
		dir: -1
	},
	"ls-x+": {
		axis: 0,
		dir: 1
	},
	"ls-y-": {
		axis: 1,
		dir: -1
	},
	"ls-y+": {
		axis: 1,
		dir: 1
	}
}, np = class extends u {
	constructor(...e) {
		super(...e), this.target = "", this.keymap = {
			"dpad-left": "left",
			"dpad-right": "right",
			"dpad-up": "rotate",
			"dpad-down": "soft-drop",
			a: "rotate",
			b: "drop",
			start: "pause"
		}, this.deadzone = .25, this.repeat = {}, this.dataProvider = "", this.outDataProvider = "", this.params = "", this.dispatchEventFlag = !1, this.control = "", this.connected = !1, this.raf = 0, this.prev = /* @__PURE__ */ new Map(), this.heldTimers = /* @__PURE__ */ new Map(), this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.published = "", this.unlistenControl = null, this.rumbleTrigger = new le(), this.stopTrigger = new le(), this.rumbleError = null, this.rumbles = new Qf(() => this.publishStatus()), this.onConnect = () => this.scan(), this.onDisconnect = () => this.scan();
	}
	static {
		this.styles = d`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listenParams(), this.hasUpdated && this.listenControl(), window.addEventListener("gamepadconnected", this.onConnect), window.addEventListener("gamepaddisconnected", this.onDisconnect), this.scan();
	}
	disconnectedCallback() {
		window.removeEventListener("gamepadconnected", this.onConnect), window.removeEventListener("gamepaddisconnected", this.onDisconnect), this.stopLoop(), this.clearHolds(), this.unlistenParams?.(), this.unlistenParams = null, this.unlistenControl?.(), this.unlistenControl = null, this.rumbles.reset(), super.disconnectedCallback();
	}
	updated(e) {
		e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("control") && this.listenControl(), (e.has("dataProvider") || e.has("outDataProvider")) && (this.published = ""), this.publishStatus();
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = P(e, (e) => {
			let { settings: t, invalid: n } = ep(e);
			this.live = t, this.liveInvalid = n, this.publishStatus();
		}));
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, this.rumbleTrigger.reset(), this.stopTrigger.reset();
		let e = this.control.trim();
		e && (this.unlistenControl = P(e, (e) => {
			if (!e || typeof e != "object") return;
			let t = e;
			this.stopTrigger.feed(t.stopRumble) && this.stopRumble(), this.rumbleTrigger.feed(t.rumble) && this.rumble(t.rumble);
		}));
	}
	padAt(e) {
		let t = [...navigator.getGamepads?.() ?? []].filter((e) => !!e);
		return t.find((t) => t.index === e) ?? (e === 0 ? t[0] : void 0);
	}
	async rumble(e = {}) {
		let t = qf(e), n = t.pad ?? 0, r = typeof navigator.getGamepads == "function" ? this.padAt(n) : void 0;
		if (!r) return this.rumbleFailed(Zf(n));
		try {
			return this.rumbleError = null, await this.rumbles.play([r], t), !0;
		} catch (e) {
			return this.rumbleFailed(e instanceof Error ? e.message : String(e));
		}
	}
	async stopRumble() {
		let e = [...navigator.getGamepads?.() ?? []].filter((e) => !!e);
		await this.rumbles.stop(e);
	}
	rumbleFailed(e) {
		return this.rumbleError = e, this.publishStatus(), !1;
	}
	settings() {
		let e = Number(this.deadzone);
		return {
			deadzone: Number.isFinite(e) ? Math.min(.95, Math.max(0, e)) : .25,
			keymap: Hf(this.keymap) ?? {},
			repeat: Uf(this.repeat) ?? {},
			...this.live
		};
	}
	getState() {
		let e = this.liveInvalid.length ? `params : valeur refusée pour ${this.liveInvalid.join(", ")}` : this.rumbleError, t = typeof navigator < "u" && typeof navigator.getGamepads == "function", n = [...t ? navigator.getGamepads() : []].find(Boolean), r = this.liveInvalid.length ? "error" : t ? this.connected ? "ready" : "idle" : "unsupported", i = t ? this.padAt(0) : void 0;
		return {
			status: r,
			error: e,
			connected: this.connected,
			id: n?.id ?? null,
			deadzone: this.settings().deadzone,
			rumble: {
				supported: Jf(i),
				active: this.rumbles.active
			}
		};
	}
	scan() {
		let e = [...navigator.getGamepads?.() ?? []].some(Boolean);
		this.connected = e, this.publishStatus(), e ? this.startLoop() : this.stopLoop();
	}
	publishStatus() {
		let e = [...new Set([this.dataProvider.trim(), this.outDataProvider.trim()].filter(Boolean))];
		if (!e.length) return;
		let t = this.getState(), n = JSON.stringify(t);
		if (n !== this.published) {
			this.published = n;
			for (let n of e) y(n, t);
		}
	}
	startLoop() {
		if (this.raf) return;
		let e = () => {
			this.raf = requestAnimationFrame(e), this.poll();
		};
		this.raf = requestAnimationFrame(e);
	}
	stopLoop() {
		this.raf && cancelAnimationFrame(this.raf), this.raf = 0;
	}
	poll() {
		let e = [...navigator.getGamepads?.() ?? []].find(Boolean);
		if (!e) {
			this.scan();
			return;
		}
		let { deadzone: t, keymap: n } = this.settings();
		for (let [r, i] of Object.entries(n)) {
			let n = tp[r];
			if (n == null) continue;
			let a = !1;
			if (typeof n == "number") a = !!e.buttons[n]?.pressed;
			else {
				let r = e.axes[n.axis] ?? 0;
				a = n.dir < 0 ? r < -t : r > t;
			}
			let o = this.prev.get(r) ?? !1;
			a && !o ? (this.fire(i), this.startRepeat(r, i)) : !a && o && this.stopRepeat(r), this.prev.set(r, a);
		}
	}
	startRepeat(e, t) {
		let n = typeof t == "string" ? { type: t } : t, r = this.settings().repeat[n.type];
		if (!r) return;
		let [i, a] = r, o = {};
		o.timer = window.setTimeout(() => {
			this.fire(t, !0), o.interval = window.setInterval(() => this.fire(t, !0), Math.max(16, a));
		}, Math.max(0, i)), this.heldTimers.set(e, o);
	}
	stopRepeat(e) {
		let t = this.heldTimers.get(e);
		t && (t.timer && clearTimeout(t.timer), t.interval && clearInterval(t.interval), this.heldTimers.delete(e));
	}
	clearHolds() {
		for (let e of [...this.heldTimers.keys()]) this.stopRepeat(e);
	}
	fire(e, t = !1) {
		let n = typeof e == "string" ? { type: e } : {
			type: e.type,
			payload: e.payload
		};
		t && (n.repeat = !0), this.target && ul(this.target, n), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: n,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return f``;
	}
};
F([s({ type: String })], np.prototype, "target", void 0), F([s({ type: Object })], np.prototype, "keymap", void 0), F([s({ type: Number })], np.prototype, "deadzone", void 0), F([s({ type: Object })], np.prototype, "repeat", void 0), F([s({ type: String })], np.prototype, "dataProvider", void 0), F([s({
	type: String,
	attribute: "out-data-provider"
})], np.prototype, "outDataProvider", void 0), F([s({ type: String })], np.prototype, "params", void 0), F([s({
	type: Boolean,
	attribute: "dispatch-event"
})], np.prototype, "dispatchEventFlag", void 0), F([s({ type: String })], np.prototype, "control", void 0), F([l()], np.prototype, "connected", void 0), np = F([o($f)], np);
var Y = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t, rp = (e) => Math.min(1, Math.max(0, e));
function ip(e, t, n, r) {
	return {
		x: Y(e),
		y: Y(t),
		nx: Y(n ? rp(e / n) : 0, 4),
		ny: Y(r ? rp(t / r) : 0, 4)
	};
}
var ap = 100, op = {
	active: !1,
	x: 0,
	y: 0,
	nx: 0,
	ny: 0,
	dx: 0,
	dy: 0,
	vx: 0,
	vy: 0
};
function sp(e) {
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e < -Math.PI;) e += 2 * Math.PI;
	return e;
}
var cp = class {
	constructor() {
		this.pointers = /* @__PURE__ */ new Map(), this.start = {
			x: 0,
			y: 0,
			t: 0
		}, this.lastCentroid = {
			x: 0,
			y: 0
		}, this.total = {
			dx: 0,
			dy: 0
		}, this.multi = !1, this.moved = !1, this.longFired = !1, this.panned = !1, this.lastTap = -Infinity, this.base = null, this.dragging = !1, this.dragDone = !1, this.lastDragMove = -Infinity, this.pendingDrag = null, this.samples = [], this.dragInfo = { ...op }, this.lastOpts = null, this.scale = 1, this.rotation = 0;
	}
	get size() {
		return this.pointers.size;
	}
	get active() {
		return this.pointers.size > 0;
	}
	canLongPress() {
		return this.pointers.size === 1 && !this.multi && !this.moved && !this.longFired;
	}
	longPress(e) {
		return this.canLongPress() ? (this.longFired = !0, [{
			type: "long-press",
			payload: this.position(this.start.x, this.start.y, e)
		}]) : [];
	}
	position(e, t, n) {
		return {
			x: Y(e),
			y: Y(t),
			u: Y(n.width ? e / n.width : 0, 4),
			v: Y(n.height ? t / n.height : 0, 4)
		};
	}
	centroid() {
		let e = 0, t = 0;
		for (let n of this.pointers.values()) e += n.x, t += n.y;
		let n = this.pointers.size || 1;
		return {
			x: e / n,
			y: t / n
		};
	}
	pair() {
		let [e, t] = [...this.pointers.values()];
		return !e || !t ? null : {
			d: Math.hypot(t.x - e.x, t.y - e.y),
			a: Math.atan2(t.y - e.y, t.x - e.x)
		};
	}
	rebase() {
		let e = this.pair();
		this.base = e && e.d > 0 ? {
			d: e.d,
			a: e.a,
			scale: this.scale,
			rotation: this.rotation
		} : null;
	}
	down(e, t) {
		if (this.lastOpts = t, this.pointers.has(e.id)) return [];
		this.pointers.set(e.id, {
			x: e.x,
			y: e.y
		});
		let n = [];
		if (this.pointers.size === 1) this.start = {
			x: e.x,
			y: e.y,
			t: e.t
		}, this.multi = !1, this.moved = !1, this.longFired = !1, this.scale = 1, this.rotation = 0, this.total = {
			dx: 0,
			dy: 0
		}, this.base = null, this.panned = !1, this.dragging = !1, this.dragDone = !1, this.pendingDrag = null, this.lastDragMove = -Infinity, this.samples = [{
			x: e.x,
			y: e.y,
			t: e.t
		}];
		else if (this.multi = !0, this.dragging && n.push(...this.endDrag(t, !0)), t.pinch && this.pointers.size === 2) {
			this.rebase();
			let e = this.centroid();
			n.push({
				type: "pinch-start",
				payload: {
					cx: Y(e.x),
					cy: Y(e.y)
				}
			});
		}
		return this.lastCentroid = this.centroid(), n;
	}
	move(e, t) {
		this.lastOpts = t;
		let n = this.pointers.get(e.id);
		if (!n) return [];
		n.x = e.x, n.y = e.y;
		let r = [], i = this.centroid();
		if (t.pinch && this.pointers.size >= 2 && this.base) {
			let e = this.pair();
			if (e && e.d > 0) {
				let t = this.base.scale * (e.d / this.base.d), n = this.base.rotation + sp(e.a - this.base.a), a = t / this.scale, o = n - this.rotation;
				this.scale = t, this.rotation = n, (a !== 1 || o !== 0) && r.push({
					type: "pinch",
					payload: {
						scale: Y(t, 4),
						dScale: Y(a, 5),
						rotation: Y(n, 4),
						dRotation: Y(o, 5),
						cx: Y(i.x),
						cy: Y(i.y)
					}
				});
			}
		}
		let a = i.x - this.lastCentroid.x, o = i.y - this.lastCentroid.y;
		return this.lastCentroid = i, this.total.dx += a, this.total.dy += o, (Math.hypot(e.x - this.start.x, e.y - this.start.y) > 10 || this.multi) && (this.moved = !0), t.pan && (a !== 0 || o !== 0) && (this.panned = !0, r.push({
			type: "pan",
			payload: {
				dx: Y(a),
				dy: Y(o),
				x: Y(i.x),
				y: Y(i.y)
			}
		})), t.drag && this.pointers.size === 1 && !this.multi && r.push({
			type: "drag",
			payload: {
				dx: t.width ? (e.x - this.start.x) / t.width : 0,
				dy: t.height ? (e.y - this.start.y) / t.height : 0
			}
		}), t.dragEvents && this.pointers.size === 1 && !this.multi && r.push(...this.dragMove(e, t)), r;
	}
	velocity() {
		let e = this.samples;
		if (e.length < 2) return {
			vx: 0,
			vy: 0
		};
		let t = e[0], n = e[e.length - 1], r = n.t - t.t;
		return r <= 0 ? {
			vx: 0,
			vy: 0
		} : {
			vx: Y((n.x - t.x) / r * 1e3),
			vy: Y((n.y - t.y) / r * 1e3)
		};
	}
	sample(e) {
		for (this.samples.push({
			x: e.x,
			y: e.y,
			t: e.t
		}); this.samples.length > 2 && e.t - this.samples[0].t > ap;) this.samples.shift();
	}
	dragPayload(e, t, n) {
		let r = this.velocity(), i = {
			...ip(e, t, n.width, n.height),
			dx: Y(e - this.start.x),
			dy: Y(t - this.start.y),
			vx: r.vx,
			vy: r.vy
		};
		return this.dragInfo = {
			active: this.dragging,
			...i
		}, i;
	}
	dragMove(e, t) {
		this.sample(e);
		let n = [];
		if (!this.dragging) {
			if (this.dragDone || Math.hypot(e.x - this.start.x, e.y - this.start.y) <= 10) return n;
			this.dragging = !0, n.push({
				type: "drag:start",
				payload: ip(this.start.x, this.start.y, t.width, t.height)
			});
		}
		let r = this.dragPayload(e.x, e.y, t), i = Math.min(120, Math.max(1, Number(t.rate) || 30));
		return e.t - this.lastDragMove >= 1e3 / i - .5 ? (this.lastDragMove = e.t, this.pendingDrag = null, n.push({
			type: "drag:move",
			payload: r
		})) : this.pendingDrag = r, n;
	}
	endDrag(e, t, n) {
		if (!this.dragging) return [];
		let r = [];
		n && (this.sample(n), (this.dragInfo.x !== Y(n.x) || this.dragInfo.y !== Y(n.y)) && (this.pendingDrag = this.dragPayload(n.x, n.y, e))), this.pendingDrag && r.push({
			type: "drag:move",
			payload: this.pendingDrag
		}), this.pendingDrag = null, this.dragging = !1, this.dragDone = !0;
		let i = {
			...this.dragInfo,
			start: ip(this.start.x, this.start.y, e.width, e.height)
		};
		return delete i.active, t && (i.cancelled = !0), this.dragInfo = {
			...this.dragInfo,
			active: !1
		}, r.push({
			type: "drag:end",
			payload: i
		}), r;
	}
	up(e, t) {
		if (!this.pointers.has(e.id)) return [];
		let n = this.pointers.get(e.id);
		n.x = e.x, n.y = e.y, this.pointers.delete(e.id);
		let r = [];
		if (this.base && this.pointers.size < 2 ? (r.push({
			type: "pinch-end",
			payload: {
				scale: Y(this.scale, 4),
				rotation: Y(this.rotation, 4)
			}
		}), this.base = null) : t.pinch && this.pointers.size >= 2 && this.rebase(), this.pointers.size > 0) return this.lastCentroid = this.centroid(), r;
		let i = e.x - this.start.x, a = e.y - this.start.y, o = Math.hypot(i, a), s = Math.max(1, e.t - this.start.t);
		t.pan && this.panned && r.push({
			type: "pan-end",
			payload: {
				dx: Y(this.total.dx),
				dy: Y(this.total.dy),
				vx: Y(this.total.dx / s * 1e3),
				vy: Y(this.total.dy / s * 1e3)
			}
		}), t.drag && !this.multi && this.moved && r.push({
			type: "drag-end",
			payload: {
				dx: t.width ? i / t.width : 0,
				dy: t.height ? a / t.height : 0,
				...this.position(e.x, e.y, t)
			}
		});
		let c = this.dragging || this.dragDone;
		if (this.dragging && r.push(...this.endDrag(t, !1, e)), this.multi || this.longFired) return r;
		if (o >= t.swipeThreshold) {
			if (!t.pan && !c) {
				let n = Math.abs(i) > Math.abs(a) ? i > 0 ? "swipe-right" : "swipe-left" : a > 0 ? "swipe-down" : "swipe-up", o = ip(this.start.x, this.start.y, t.width, t.height);
				r.push({
					type: n,
					payload: {
						...o,
						dx: Y(i),
						dy: Y(a),
						start: o,
						end: ip(e.x, e.y, t.width, t.height)
					}
				});
			}
			return r;
		}
		if (s < t.longPressMs) {
			let n = this.position(this.start.x, this.start.y, t);
			e.t - this.lastTap < t.doubleTapMs ? (r.push({
				type: "double-tap",
				payload: n
			}), this.lastTap = -Infinity) : (r.push({
				type: "tap",
				payload: n
			}), this.lastTap = e.t);
		}
		return r;
	}
	wheel(e, t, n) {
		let r = Math.exp(-e * .0015);
		return this.scale *= r, {
			type: "pinch",
			payload: {
				source: "wheel",
				scale: Y(this.scale, 4),
				dScale: Y(r, 5),
				rotation: Y(this.rotation, 4),
				dRotation: 0,
				cx: Y(t),
				cy: Y(n)
			}
		};
	}
	cancel(e) {
		let t = [], n = e ?? this.lastOpts;
		return this.dragging && n && t.push(...this.endDrag(n, !0)), this.dragging = !1, this.base && t.push({
			type: "pinch-end",
			payload: {
				scale: Y(this.scale, 4),
				rotation: Y(this.rotation, 4)
			}
		}), this.pointers.clear(), this.base = null, t;
	}
	state() {
		let e = this.centroid();
		return {
			active: this.active,
			pointers: this.pointers.size,
			scale: Y(this.scale, 4),
			rotation: Y(this.rotation, 4),
			panX: Y(this.total.dx),
			panY: Y(this.total.dy),
			x: Y(e.x),
			y: Y(e.y),
			drag: { ...this.dragInfo }
		};
	}
};
function lp(e) {
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		if (e && e.type === n.type && n.payload && e.payload) {
			if (n.type === "pan") {
				e.payload = {
					...n.payload,
					dx: Y(Number(e.payload.dx) + Number(n.payload.dx)),
					dy: Y(Number(e.payload.dy) + Number(n.payload.dy))
				};
				continue;
			}
			if (n.type === "pinch") {
				e.payload = {
					...n.payload,
					dScale: Y(Number(e.payload.dScale) * Number(n.payload.dScale), 5),
					dRotation: Y(Number(e.payload.dRotation) + Number(n.payload.dRotation), 5)
				};
				continue;
			}
			if (n.type === "drag" || n.type === "drag:move") {
				e.payload = n.payload;
				continue;
			}
		}
		t.push({
			...n,
			payload: n.payload ? { ...n.payload } : void 0
		});
	}
	return t;
}
var up = /* @__PURE__ */ new Set([
	"pan",
	"pinch",
	"drag",
	"drag:move"
]), dp = "sonic-gesture", fp = [
	[
		"swipeThreshold",
		1,
		2e3
	],
	[
		"longPressMs",
		50,
		1e4
	],
	[
		"doubleTapMs",
		0,
		2e3
	],
	[
		"rate",
		1,
		120
	]
], pp = [
	"drag",
	"pan",
	"pinch",
	"wheel",
	"press",
	"dragEvents"
], mp = /* @__PURE__ */ new Set([
	"tap",
	"double-tap",
	"long-press"
]);
function hp(e) {
	if (!mp.has(e.type) || !e.payload || "nx" in e.payload) return e;
	let t = (e) => Math.min(1, Math.max(0, Number(e) || 0));
	return {
		...e,
		payload: {
			...e.payload,
			nx: t(e.payload.u),
			ny: t(e.payload.v)
		}
	};
}
var gp = /* @__PURE__ */ new Set([
	"pan",
	"pan-end",
	"pinch-start",
	"pinch",
	"pinch-end"
]);
function _p(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let [e, i, a] of fp) {
		let o = t[e];
		if (o == null || o === "") continue;
		let s = typeof o == "boolean" ? void 0 : de(o, i, a);
		s === void 0 ? r.push(e) : n[e] = s;
	}
	for (let e of pp) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = ue(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var vp = class extends u {
	constructor(...e) {
		super(...e), this.target = "", this.swipeThreshold = 40, this.longPressMs = 450, this.doubleTapMs = 280, this.drag = !1, this.pan = !1, this.pinch = !1, this.wheel = !1, this.press = !1, this.dragEvents = !1, this.rate = 30, this.scrollAxis = "", this.passthrough = !1, this.stateProvider = "", this.dispatchEventFlag = !1, this.params = "", this.live = {}, this.unlistenParams = null, this.tracker = new cp(), this.longTimer = null, this.queue = [], this.frame = null, this.pressed = /* @__PURE__ */ new Set(), this.onDown = (e) => {
			if (!this.passthrough) try {
				this.setPointerCapture(e.pointerId);
			} catch {}
			this.settings().press && (this.pressed.add(e.pointerId), this.flush(), this.emit(this.pressAction("press", e))), this.handle(this.tracker.down(this.point(e), this.options())), this.clearLong(), this.tracker.canLongPress() && (this.longTimer = window.setTimeout(() => {
				this.longTimer = null, this.handle(this.tracker.longPress(this.options()));
			}, this.settings().longPressMs));
		}, this.onMove = (e) => {
			let t = this.tracker.move(this.point(e), this.options());
			this.tracker.canLongPress() || this.clearLong(), this.handle(t);
		}, this.onUp = (e) => {
			this.clearLong(), this.releasePointer(e), this.handle(this.tracker.up(this.point(e), this.options()));
		}, this.onCancel = (e) => {
			this.clearLong(), this.releasePointer(e), this.tracker.size <= 1 ? this.handle(this.tracker.cancel(this.options())) : this.handle(this.tracker.up(this.point(e), {
				...this.options(),
				swipeThreshold: Infinity,
				longPressMs: 0
			}));
		}, this.onWheel = (e) => {
			if (!this.settings().wheel) return;
			e.preventDefault();
			let t = this.getBoundingClientRect();
			this.handle([this.tracker.wheel(e.deltaY, e.clientX - t.left, e.clientY - t.top)]);
		}, this.multi = !1;
	}
	static {
		this.styles = d`
    :host {
      display: block;
      touch-action: none;
      user-select: none;
    }
    :host([scroll="y"]) {
      touch-action: pan-y;
    }
    :host([scroll="x"]) {
      touch-action: pan-x;
    }
  `;
	}
	settings() {
		return {
			swipeThreshold: this.swipeThreshold,
			longPressMs: this.longPressMs,
			doubleTapMs: this.doubleTapMs,
			drag: this.drag,
			pan: this.pan,
			pinch: this.pinch,
			wheel: this.wheel,
			press: this.press,
			dragEvents: this.dragEvents,
			rate: this.rate,
			...this.live
		};
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {};
		let e = this.params.trim();
		e && (this.unlistenParams = P(e, (e) => {
			this.live = _p(e).settings;
		}));
	}
	updated(e) {
		e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams();
	}
	options() {
		let e = this.getBoundingClientRect(), t = this.settings();
		return {
			swipeThreshold: t.swipeThreshold,
			longPressMs: t.longPressMs,
			doubleTapMs: t.doubleTapMs,
			drag: t.drag,
			pan: t.pan,
			pinch: t.pinch,
			dragEvents: t.dragEvents,
			rate: t.rate,
			width: e.width,
			height: e.height
		};
	}
	point(e) {
		let t = this.getBoundingClientRect();
		return {
			id: e.pointerId,
			x: e.clientX - t.left,
			y: e.clientY - t.top,
			t: e.timeStamp || performance.now()
		};
	}
	clearLong() {
		this.longTimer != null && (clearTimeout(this.longTimer), this.longTimer = null);
	}
	pressAction(e, t) {
		let n = this.getBoundingClientRect(), r = t.clientX - n.left, i = t.clientY - n.top, a = (e) => Math.min(1, Math.max(0, e));
		return {
			type: e,
			payload: {
				id: t.pointerId,
				x: Math.round(r * 10) / 10,
				y: Math.round(i * 10) / 10,
				u: n.width ? Math.round(a(r / n.width) * 1e4) / 1e4 : 0,
				v: n.height ? Math.round(a(i / n.height) * 1e4) / 1e4 : 0
			}
		};
	}
	releasePointer(e) {
		this.pressed.delete(e.pointerId) && (this.flush(), this.emit(this.pressAction("release", e)));
	}
	handle(e) {
		if (this.passthrough && (e = this.passthroughFilter(e)), e.length) for (let t of e) {
			let e = hp(t);
			up.has(e.type) ? (this.queue.push(e), this.frame ??= requestAnimationFrame(() => this.flush())) : (this.flush(), this.emit(e), this.publishState());
		}
	}
	passthroughFilter(e) {
		this.tracker.size >= 2 && (this.multi = !0);
		let t = e.filter((e) => {
			let t = e.payload;
			return e.type === "pinch" && t?.source === "wheel" || this.multi && gp.has(e.type);
		});
		return this.tracker.size === 0 && (this.multi = !1), t;
	}
	flush() {
		if (this.frame != null && (cancelAnimationFrame(this.frame), this.frame = null), !this.queue.length) return;
		let e = lp(this.queue);
		this.queue = [];
		for (let t of e) this.emit(t);
		this.publishState();
	}
	publishState() {
		this.stateProvider && y(this.stateProvider, this.tracker.state());
	}
	emit(e) {
		this.target && ul(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	connectedCallback() {
		super.connectedCallback(), this.listenParams(), this.addEventListener("pointerdown", this.onDown), this.addEventListener("pointermove", this.onMove), this.addEventListener("pointerup", this.onUp), this.addEventListener("pointercancel", this.onCancel), this.addEventListener("wheel", this.onWheel, { passive: !1 });
	}
	disconnectedCallback() {
		this.removeEventListener("pointerdown", this.onDown), this.removeEventListener("pointermove", this.onMove), this.removeEventListener("pointerup", this.onUp), this.removeEventListener("pointercancel", this.onCancel), this.removeEventListener("wheel", this.onWheel), this.clearLong(), this.frame != null && cancelAnimationFrame(this.frame), this.frame = null, this.queue = [], this.tracker.cancel(), this.unlistenParams?.(), this.unlistenParams = null, super.disconnectedCallback();
	}
	render() {
		return f`<slot></slot>`;
	}
};
F([s({ type: String })], vp.prototype, "target", void 0), F([s({
	type: Number,
	attribute: "swipe-threshold"
})], vp.prototype, "swipeThreshold", void 0), F([s({
	type: Number,
	attribute: "long-press-ms"
})], vp.prototype, "longPressMs", void 0), F([s({
	type: Number,
	attribute: "double-tap-ms"
})], vp.prototype, "doubleTapMs", void 0), F([s({ type: Boolean })], vp.prototype, "drag", void 0), F([s({ type: Boolean })], vp.prototype, "pan", void 0), F([s({ type: Boolean })], vp.prototype, "pinch", void 0), F([s({ type: Boolean })], vp.prototype, "wheel", void 0), F([s({ type: Boolean })], vp.prototype, "press", void 0), F([s({
	type: Boolean,
	attribute: "drag-events"
})], vp.prototype, "dragEvents", void 0), F([s({ type: Number })], vp.prototype, "rate", void 0), F([s({
	type: String,
	reflect: !0,
	attribute: "scroll"
})], vp.prototype, "scrollAxis", void 0), F([s({ type: Boolean })], vp.prototype, "passthrough", void 0), F([s({
	type: String,
	attribute: "state-provider"
})], vp.prototype, "stateProvider", void 0), F([s({
	type: Boolean,
	attribute: "dispatch-event"
})], vp.prototype, "dispatchEventFlag", void 0), F([s({ type: String })], vp.prototype, "params", void 0), vp = F([o(dp)], vp);
// src/shared/dp-path.ts
function yp(e) {
	return e.includes(".") ? _(e) : w.get(e);
}
// src/addons/interactive/action.ts
var bp = "sonic-action", xp = class extends u {
	constructor(...e) {
		super(...e), this.target = "", this.type = "", this.payload = null, this.payloadFrom = "", this.holdRepeat = "", this.trigger = "", this.customTrigger = "", this.onCustom = (e) => {
			e.target instanceof Element && e.target.parentElement === this && this.emit();
		}, this.dispatchEventFlag = !1, this.holdTimer = null, this.holdInterval = null, this.holdPointer = void 0, this.holdEl = null, this.onClick = () => {
			this.mode() === "click" && this.emit();
		}, this.onPointerDown = (e) => {
			if (this.mode() !== "pointerdown" || e.button != null && e.button !== 0) return;
			this.clearHold(), this.emit();
			let t = (this.holdRepeat || "").split(",").map((e) => Number(e.trim()));
			if (t.length === 2 && t.every((e) => Number.isFinite(e))) {
				let [n, r] = t;
				this.holdTimer = window.setTimeout(() => {
					this.emit(!0), this.holdInterval = window.setInterval(() => this.emit(!0), Math.max(16, r));
				}, Math.max(0, n)), this.holdPointer = e.pointerId, this.holdEl = e.composedPath().find((e) => e instanceof Element && e.parentElement === this) ?? e.target, this.holdEl?.addEventListener("pointerleave", this.onPointerEnd), window.addEventListener("pointerup", this.onPointerEnd, !0), window.addEventListener("pointercancel", this.onPointerEnd, !0), window.addEventListener("blur", this.onStop), document.addEventListener("visibilitychange", this.onStop);
			}
		}, this.onTouchStart = {
			handleEvent: (e) => {
				this.mode() === "pointerdown" && e.cancelable && e.preventDefault();
			},
			passive: !1
		}, this.onPointerEnd = (e) => {
			let t = e.pointerId;
			(t === void 0 || this.holdPointer === void 0 || t === this.holdPointer) && this.clearHold();
		}, this.onStop = () => this.clearHold(), this.onPointerUp = () => this.clearHold();
	}
	static {
		this.styles = d`
    :host {
      display: contents;
    }
  `;
	}
	mode() {
		let e = (this.trigger || "").trim();
		return e === "click" || e === "pointerdown" ? e : e ? "" : (this.holdRepeat || "").trim() ? "pointerdown" : "click";
	}
	syncCustomTrigger() {
		let e = this.mode() ? "" : (this.trigger || "").trim();
		e !== this.customTrigger && (this.customTrigger && this.removeEventListener(this.customTrigger, this.onCustom, !0), this.customTrigger = e, e && this.isConnected && this.addEventListener(e, this.onCustom, !0));
	}
	connectedCallback() {
		super.connectedCallback(), this.customTrigger = "", this.syncCustomTrigger();
	}
	disconnectedCallback() {
		this.customTrigger && this.removeEventListener(this.customTrigger, this.onCustom, !0), this.customTrigger = "", this.clearHold(), super.disconnectedCallback();
	}
	updated() {
		this.syncCustomTrigger();
	}
	clearHold() {
		this.holdTimer != null && clearTimeout(this.holdTimer), this.holdInterval != null && clearInterval(this.holdInterval), this.holdTimer = null, this.holdInterval = null, this.holdEl?.removeEventListener("pointerleave", this.onPointerEnd), this.holdEl = null, this.holdPointer = void 0, window.removeEventListener("pointerup", this.onPointerEnd, !0), window.removeEventListener("pointercancel", this.onPointerEnd, !0), window.removeEventListener("blur", this.onStop), document.removeEventListener("visibilitychange", this.onStop);
	}
	emit(e = !1) {
		if (!this.type) return;
		let t = {
			type: this.type,
			payload: this.mergedPayload()
		};
		e && (t.repeat = !0), this.target && ul(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	mergedPayload() {
		let e = this.payloadFrom.trim();
		if (!e) return this.payload;
		let t;
		try {
			t = JSON.parse(JSON.stringify(yp(e).get() ?? null));
		} catch {
			t = null;
		}
		let n = this.payload && typeof this.payload == "object" && !Array.isArray(this.payload) ? this.payload : this.payload == null ? {} : { payload: this.payload };
		return t && typeof t == "object" && !Array.isArray(t) ? {
			...n,
			...t
		} : {
			...n,
			value: t
		};
	}
	render() {
		return f`<slot
      @click=${this.onClick}
      @pointerdown=${this.onPointerDown}
      @touchstart=${this.onTouchStart}
      @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerUp}
    ></slot>`;
	}
};
F([s({ type: String })], xp.prototype, "target", void 0), F([s({ type: String })], xp.prototype, "type", void 0), F([s({ type: Object })], xp.prototype, "payload", void 0), F([s({
	type: String,
	attribute: "payload-from"
})], xp.prototype, "payloadFrom", void 0), F([s({
	type: String,
	attribute: "hold-repeat"
})], xp.prototype, "holdRepeat", void 0), F([s({ type: String })], xp.prototype, "trigger", void 0), F([s({
	type: Boolean,
	attribute: "dispatch-event"
})], xp.prototype, "dispatchEventFlag", void 0), xp = F([o(bp)], xp);
// src/addons/interactive/ticker.ts
var Sp = "sonic-ticker", Cp = 3e4, wp = class extends u {
	constructor(...e) {
		super(...e), this.target = "", this.interval = 500, this.intervalKey = "", this.runningKey = "", this.mode = "interval", this.background = !1, this.patient = !1, this.since = "", this.dispatchEventFlag = !1, this.timer = null, this.raf = 0, this.last = 0, this.acc = 0, this.onVis = () => {
			this.background && this.mode === "interval" || (document.hidden ? this.stop() : this.restart());
		};
	}
	static {
		this.styles = d`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), document.addEventListener("visibilitychange", this.onVis), this.restart();
	}
	disconnectedCallback() {
		document.removeEventListener("visibilitychange", this.onVis), this.stop(), super.disconnectedCallback();
	}
	updated(e) {
		(e.has("interval") || e.has("mode") || e.has("target") || e.has("intervalKey") || e.has("runningKey") || e.has("patient") || this.patient && e.has("since")) && this.restart();
	}
	stop() {
		this.timer != null && (clearInterval(this.timer), this.timer = null), this.raf &&= (cancelAnimationFrame(this.raf), 0), this.acc = 0;
	}
	restart() {
		if (this.stop(), !(!this.target || document.hidden && !(this.background && this.mode === "interval"))) {
			if (this.last = performance.now(), this.mode === "raf") {
				let e = (t) => {
					if (this.raf = requestAnimationFrame(e), !this.isRunning()) {
						this.last = t;
						return;
					}
					let n = Math.min(100, t - this.last);
					this.last = t, this.acc += n;
					let r = this.currentInterval();
					for (; this.acc >= r;) this.acc -= r, this.emit(r);
				};
				this.raf = requestAnimationFrame(e);
			} else if (this.patient) {
				let e = Date.now(), t = 0;
				this.timer = window.setInterval(() => {
					let n = Date.now();
					this.isRunning() && (t += Math.max(0, n - e)), e = n;
					let r = this.currentInterval();
					t < r || (t = this.since ? Math.max(0, r - Cp) : 0, this.emit(1e3));
				}, Math.min(1e3, this.currentInterval()));
			} else this.timer = window.setInterval(() => {
				if (!this.isRunning()) return;
				let e = performance.now(), t = Math.min(1e3, e - this.last);
				this.last = e, this.emit(t);
			}, this.currentInterval());
		}
	}
	currentInterval() {
		let e = this.interval;
		if (this.intervalKey && this.target) try {
			let t = v(this.target), n = this.path(t, this.intervalKey);
			typeof n == "number" && Number.isFinite(n) && (e = n);
		} catch {}
		return Math.max(16, e);
	}
	isRunning() {
		if (!this.runningKey || !this.target) return !0;
		try {
			let e = v(this.target);
			return !!this.path(e, this.runningKey);
		} catch {
			return !0;
		}
	}
	path(e, t) {
		if (!e || typeof e != "object") return;
		let n = e;
		for (let e of t.split(".").filter(Boolean)) {
			if (n == null) return;
			n = n[e];
		}
		return n;
	}
	emit(e) {
		let t = {
			type: "tick",
			payload: { dt: e },
			dt: e
		};
		this.target && ul(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return f``;
	}
};
F([s({ type: String })], wp.prototype, "target", void 0), F([s({ type: Number })], wp.prototype, "interval", void 0), F([s({
	type: String,
	attribute: "interval-key"
})], wp.prototype, "intervalKey", void 0), F([s({
	type: String,
	attribute: "running-key"
})], wp.prototype, "runningKey", void 0), F([s({ type: String })], wp.prototype, "mode", void 0), F([s({ type: Boolean })], wp.prototype, "background", void 0), F([s({ type: Boolean })], wp.prototype, "patient", void 0), F([s({ type: String })], wp.prototype, "since", void 0), F([s({
	type: Boolean,
	attribute: "dispatch-event"
})], wp.prototype, "dispatchEventFlag", void 0), wp = F([o(Sp)], wp);
// src/addons/interactive/trigger-core.ts
function Tp(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = e;
	for (let e of n.split(".")) {
		if (typeof r != "object" || !r || e === "__proto__" || e === "constructor" || e === "prototype") return;
		r = r[e];
	}
	return r;
}
function Ep(e) {
	return typeof e == "string" ? e !== "" && e !== "false" && e !== "0" : !!e;
}
function Dp(e, t) {
	let n = (e) => Number(e), r = [];
	t.equals !== "" && r.push(String(e) === t.equals), t.not !== "" && r.push(e != null && String(e) !== t.not);
	let i = (t, r) => {
		let i = typeof e == "number" ? e : e == null || e === "" ? NaN : Number(e);
		return Number.isFinite(i) && Number.isFinite(n(t)) && r(i, n(t));
	};
	return t.gt !== "" && r.push(i(t.gt, (e, t) => e > t)), t.gte !== "" && r.push(i(t.gte, (e, t) => e >= t)), t.lt !== "" && r.push(i(t.lt, (e, t) => e < t)), t.lte !== "" && r.push(i(t.lte, (e, t) => e <= t)), (t.truthy || r.length === 0) && r.push(Ep(e)), r.every(Boolean);
}
var Op = class {
	constructor(e) {
		this.opts = e, this.count = 0, this.active = !1, this.armed = !0, this.since = null, this.lastFire = -Infinity, this.episode = !1;
	}
	reset() {
		this.count = 0, this.active = !1, this.armed = !0, this.since = null, this.lastFire = -Infinity, this.episode = !1;
	}
	step(e, t) {
		let n = [];
		if (this.active = t, !t) return this.since = null, this.armed = !0, this.episode && (this.episode = !1, n.push("end")), n;
		this.since === null && (this.since = e);
		let r = e - this.since >= Math.max(0, this.opts.holdMs), i = e - this.lastFire >= Math.max(0, this.opts.cooldownMs);
		return r && i && (this.armed || this.opts.mode === "repeat") && (this.count++, this.lastFire = e, this.episode = !0, this.opts.mode === "edge" && (this.armed = !1), n.push("fire")), n;
	}
}, kp = (e) => e < 0 ? 0 : e > 1 ? 1 : e, Ap = .5, jp = .02, Mp = class {
	constructor(e) {
		this.opts = e, this.prev = null, this.prevT = 0, this.speed = 0, this.accel = 0, this.lastT = null, this.lastIdleT = 0, this.peaks = [], this.lastValues = [];
	}
	reset() {
		this.prev = null, this.speed = 0, this.accel = 0, this.lastT = null, this.peaks = [], this.lastValues = [];
	}
	alpha(e) {
		let t = Math.max(0, this.opts.smoothMs) / 1e3;
		return t === 0 ? 1 : 1 - Math.exp(-e / t);
	}
	prune(e) {
		let t = e - Math.max(0, this.opts.peakMs);
		for (; this.peaks.length && this.peaks[0].t < t;) this.peaks.shift();
	}
	output() {
		let e = this.opts.speedMax > 0 ? this.opts.speedMax : 1, t = this.peaks.reduce((e, t) => t.v > e ? t.v : e, 0);
		return {
			value: this.lastValues[0] ?? 0,
			values: [...this.lastValues],
			speed: this.speed,
			accel: this.accel,
			vel: kp(Math.abs(this.speed) / e),
			peak: t,
			peakVel: kp(t / e),
			moving: Math.abs(this.speed) > jp * e
		};
	}
	update(e, t) {
		this.lastValues = t;
		let n = this.prev ? (e - this.prevT) / 1e3 : 0;
		if (!this.prev || this.prev.length !== t.length || n <= 0 || n > Ap) return this.prev = t, this.prevT = e, this.lastT = e, this.speed = 0, this.accel = 0, this.peaks = [], this.output();
		let r = Math.max(n, .001), i;
		if (t.length === 1) i = (t[0] - this.prev[0]) / r;
		else {
			let e = 0;
			for (let n = 0; n < t.length; n++) e += (t[n] - this.prev[n]) ** 2;
			i = Math.sqrt(e) / r;
		}
		let a = this.alpha(r), o = this.speed + (i - this.speed) * a, s = (o - this.speed) / r;
		return this.accel += (s - this.accel) * a, this.speed = o, this.prev = t, this.prevT = e, this.lastT = e, this.peaks.push({
			t: e,
			v: Math.abs(this.speed)
		}), this.prune(e), this.output();
	}
	idle(e) {
		if (this.lastT === null || e - this.lastT <= Math.max(0, this.opts.idleMs) || this.speed === 0 && this.accel === 0 && this.peaks.length === 0) return null;
		let t = Math.max(0, (e - Math.max(this.lastIdleT, this.lastT)) / 1e3);
		this.lastIdleT = e;
		let n = Math.max(Math.max(0, this.opts.smoothMs), 30) / 1e3;
		return this.speed *= Math.exp(-t / n), Math.abs(this.speed) < 1e-4 && (this.speed = 0), this.accel = 0, this.prune(e), this.output();
	}
};
function Np(e, t, n, r) {
	let i = Math.round(Math.min(t, n)), a = Math.round(Math.max(t, n)), o = i + kp(Number.isFinite(e) ? e : 0) * (a - i), s = Math.round(o);
	if (!r || r.length === 0) return Math.max(i, Math.min(a, s));
	let c = new Set(r.map((e) => (Math.round(e) % 12 + 12) % 12)), l = Math.max(i, Math.min(a, s)), u = Infinity;
	for (let e = i; e <= a; e++) {
		if (!c.has((e - i) % 12)) continue;
		let t = Math.abs(e - o);
		t < u && (u = t, l = e);
	}
	return l;
}
function Pp(e) {
	let t = e.split(",").map((e) => Number(e.trim()));
	if (t.length === 2 && t.every((e) => Number.isFinite(e) && e >= 0 && e <= 127)) return [t[0], t[1]];
}
function Fp(e) {
	let t = e.trim();
	if (!t) return;
	let n = t.split(",").map((e) => Number(e.trim()));
	return n.every((e) => Number.isFinite(e)) ? n : void 0;
}
// src/addons/interactive/trigger.ts
var Ip = "sonic-trigger", Lp = 100, Rp = 2e3, zp = [
	"equals",
	"not",
	"gt",
	"gte",
	"lt",
	"lte"
], Bp = [
	"gt",
	"gte",
	"lt",
	"lte"
], Vp = 36e5;
function Hp(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of zp) {
		if (!(e in t)) continue;
		let i = t[e];
		i === null || i === "" ? n[e] = "" : typeof i == "string" || typeof i == "number" && Number.isFinite(i) || typeof i == "boolean" ? n[e] = String(i) : r.push(e);
	}
	let i = ue(t.truthy);
	i !== void 0 && (n.truthy = i);
	let a = de(t.holdMs, 0, Vp);
	a !== void 0 && (n.holdMs = a);
	let o = de(t.cooldownMs, 0, Vp);
	o !== void 0 && (n.cooldownMs = o), t.mode === "edge" || t.mode === "repeat" ? n.mode = t.mode : t.mode !== void 0 && t.mode !== null && t.mode !== "" && r.push("mode");
	let s = ue(t.disabled);
	return s !== void 0 && (n.disabled = s), {
		settings: n,
		invalid: r
	};
}
var X = class extends u {
	constructor(...e) {
		super(...e), this.source = "", this.key = "", this.equals = "", this.not = "", this.gt = "", this.gte = "", this.lt = "", this.lte = "", this.truthy = !1, this.holdMs = 0, this.cooldownMs = 1e3, this.mode = "edge", this.target = "", this.type = "trigger", this.endType = "", this.payload = "", this.disabled = !1, this.emit = "", this.emitProvider = "", this.emitTrigger = "", this.note = "60", this.noteKey = "", this.noteRange = "48,72", this.scale = "", this.velSource = "", this.velKey = "vel", this.velMin = .3, this.durS = .25, this.ch = 0, this.stateProvider = "", this.outDataProvider = "", this.params = "", this.machine = new Op({
			holdMs: 0,
			cooldownMs: 1e3,
			mode: "edge"
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.velData = void 0, this.unlistenVel = null, this.emitCount = 0, this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.held = null, this.lastNote = null, this.lastVel = 0;
	}
	static {
		this.styles = d`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenVelocity(), this.listenParams(), this.initEmit(), this.timer = window.setInterval(() => this.evaluate(), Lp);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenVel?.(), this.unlistenVel = null, this.unlistenParams?.(), this.unlistenParams = null, this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]), this.held = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen(), e.has("velSource") && this.listenVelocity(), e.has("emitTrigger") && this.initEmit(), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("disabled") && this.settings().disabled && this.suspend(), (e.has("stateProvider") || e.has("outDataProvider")) && (this.published = "", this.publish(Tp(this.data, this.key)));
	}
	settings() {
		let e = {
			...this.rule(),
			holdMs: this.holdMs,
			cooldownMs: this.cooldownMs,
			mode: this.mode,
			disabled: this.disabled,
			...this.live
		};
		return {
			...e,
			holdMs: Math.max(0, Number(e.holdMs) || 0),
			cooldownMs: Math.max(0, Number(e.cooldownMs) || 0),
			mode: e.mode === "repeat" ? "repeat" : "edge",
			disabled: !!e.disabled,
			truthy: !!e.truthy
		};
	}
	suspend() {
		this.machine.step(performance.now(), !1), this.emitEnd();
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = P(e, (e) => {
			let t = this.settings().disabled, { settings: n, invalid: r } = Hp(e);
			this.live = n, this.liveInvalid = r, !t && this.settings().disabled && this.suspend(), this.evaluate();
		}));
	}
	configError(e) {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		for (let t of Bp) if (e[t] !== "" && !Number.isFinite(Number(e[t]))) return `${t} : nombre attendu (reçu "${e[t]}")`;
		if (this.mode !== "edge" && this.mode !== "repeat" && this.live.mode === void 0) return `mode inconnu : "${String(this.mode)}" (edge | repeat)`;
		let t = this.payload.trim();
		if (t) {
			if (t.length > Rp) return `payload trop long (> ${Rp} caractères) : ignoré`;
			try {
				let e = JSON.parse(t);
				if (!e || typeof e != "object" || Array.isArray(e)) return "payload : objet JSON attendu, ignoré";
			} catch {
				return "payload : JSON illisible, ignoré";
			}
		}
		return null;
	}
	render() {
		return f``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = P(e, (e) => {
			this.data = e, this.evaluate();
		}));
	}
	listenVelocity() {
		this.unlistenVel?.(), this.unlistenVel = null, this.velData = void 0;
		let e = this.velSource.trim();
		e && (this.unlistenVel = P(e, (e) => {
			this.velData = e;
		}));
	}
	initEmit() {
		let e = this.emitTrigger.trim();
		e && y(e, this.emitCount);
	}
	velocity() {
		let e = Math.min(1, Math.max(0, Number(this.velMin) || 0));
		if (!this.velSource.trim()) return e > 0 ? e : .8;
		let t = Tp(this.velSource.trim() === this.source.trim() ? this.data : this.velData, this.velKey.trim() || "vel"), n = typeof t == "number" ? t : Number(t), r = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
		return Math.round((e + (1 - e) * r) * 1e3) / 1e3;
	}
	pickNote(e) {
		let t = this.noteKey.trim();
		if (!t) {
			let e = Number(this.note);
			return Number.isFinite(e) && String(this.note).trim() !== "" ? Math.round(e) : this.note.trim() || 60;
		}
		let n = Tp(e, t), r = typeof n == "number" ? n : Number(n), [i, a] = Pp(this.noteRange) ?? [48, 72];
		return Np(r, i, a, Fp(this.scale));
	}
	emitEvents(e) {
		let t = this.emitProvider.trim();
		if (!t || !e.length) return;
		y(t, e);
		let n = this.emitTrigger.trim();
		n && y(n, ++this.emitCount);
	}
	emitFire(e) {
		if (!this.emit) return;
		this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]);
		let t = this.pickNote(e), n = this.velocity(), r = Math.round(Number(this.ch) || 0), i = this.emit === "noteOn" ? {
			type: "noteOn",
			note: t,
			vel: n
		} : {
			type: "note",
			note: t,
			vel: n,
			durS: Number(this.durS) > 0 ? Number(this.durS) : .25
		};
		r >= 1 && r <= 16 && (i.ch = r), this.held = this.emit === "noteOn" ? t : null, typeof t == "number" && (this.lastNote = t), this.lastVel = n, this.emitEvents([i]);
	}
	emitEnd() {
		if (this.held === null) return;
		let e = this.held;
		this.held = null, this.emitEvents([{
			type: "noteOff",
			note: e
		}]);
	}
	rule() {
		return {
			equals: this.equals,
			not: this.not,
			gt: this.gt,
			gte: this.gte,
			lt: this.lt,
			lte: this.lte,
			truthy: this.truthy
		};
	}
	evaluate(e = performance.now()) {
		let t = this.settings();
		this.machine.opts = {
			holdMs: t.holdMs,
			cooldownMs: t.cooldownMs,
			mode: t.mode
		};
		let n = Tp(this.data, this.key), r = !t.disabled && Dp(n, t), i = this.machine.step(e, r), a = this.target.trim();
		for (let e of i) e === "fire" ? this.emitFire(this.data) : this.emitEnd(), a && (e === "fire" ? ul(a, {
			type: this.type || "trigger",
			payload: this.buildPayload(n)
		}) : this.endType.trim() && ul(a, {
			type: this.endType.trim(),
			payload: { value: n }
		}));
		this.publish(n);
	}
	buildPayload(e) {
		let t = {}, n = this.payload.trim();
		if (n && n.length <= Rp) try {
			let e = JSON.parse(n);
			e && typeof e == "object" && !Array.isArray(e) && (t = e);
		} catch {}
		return {
			...t,
			value: e ?? null,
			count: this.machine.count
		};
	}
	getState() {
		let e = this.settings(), t = this.configError(e);
		return {
			status: t ? "error" : !this.source.trim() || e.disabled ? "idle" : "ready",
			error: t,
			disabled: e.disabled,
			active: this.machine.active,
			armed: this.machine.armed,
			count: this.machine.count,
			value: Tp(this.data, this.key) ?? null,
			note: this.lastNote,
			vel: this.lastVel,
			settings: e
		};
	}
	publish(e) {
		let t = [...new Set([this.stateProvider.trim(), this.outDataProvider.trim()].filter(Boolean))];
		if (!t.length) return;
		let n = {
			...this.getState(),
			value: e ?? null
		}, r = JSON.stringify(n);
		if (r !== this.published) {
			this.published = r;
			for (let e of t) y(e, n);
		}
	}
};
F([s({ type: String })], X.prototype, "source", void 0), F([s({ type: String })], X.prototype, "key", void 0), F([s({ type: String })], X.prototype, "equals", void 0), F([s({ type: String })], X.prototype, "not", void 0), F([s({ type: String })], X.prototype, "gt", void 0), F([s({ type: String })], X.prototype, "gte", void 0), F([s({ type: String })], X.prototype, "lt", void 0), F([s({ type: String })], X.prototype, "lte", void 0), F([s({ type: Boolean })], X.prototype, "truthy", void 0), F([s({
	type: Number,
	attribute: "hold-ms"
})], X.prototype, "holdMs", void 0), F([s({
	type: Number,
	attribute: "cooldown-ms"
})], X.prototype, "cooldownMs", void 0), F([s({ type: String })], X.prototype, "mode", void 0), F([s({ type: String })], X.prototype, "target", void 0), F([s({ type: String })], X.prototype, "type", void 0), F([s({
	type: String,
	attribute: "end-type"
})], X.prototype, "endType", void 0), F([s({ type: String })], X.prototype, "payload", void 0), F([s({ type: Boolean })], X.prototype, "disabled", void 0), F([s({ type: String })], X.prototype, "emit", void 0), F([s({
	type: String,
	attribute: "emit-provider"
})], X.prototype, "emitProvider", void 0), F([s({
	type: String,
	attribute: "emit-trigger"
})], X.prototype, "emitTrigger", void 0), F([s({ type: String })], X.prototype, "note", void 0), F([s({
	type: String,
	attribute: "note-key"
})], X.prototype, "noteKey", void 0), F([s({
	type: String,
	attribute: "note-range"
})], X.prototype, "noteRange", void 0), F([s({ type: String })], X.prototype, "scale", void 0), F([s({
	type: String,
	attribute: "vel-source"
})], X.prototype, "velSource", void 0), F([s({
	type: String,
	attribute: "vel-key"
})], X.prototype, "velKey", void 0), F([s({
	type: Number,
	attribute: "vel-min"
})], X.prototype, "velMin", void 0), F([s({
	type: Number,
	attribute: "dur-s"
})], X.prototype, "durS", void 0), F([s({ type: Number })], X.prototype, "ch", void 0), F([s({
	type: String,
	attribute: "state-provider"
})], X.prototype, "stateProvider", void 0), F([s({
	type: String,
	attribute: "out-data-provider"
})], X.prototype, "outDataProvider", void 0), F([s({ type: String })], X.prototype, "params", void 0), X = F([o(Ip)], X);
// src/addons/interactive/motion.ts
var Up = "sonic-motion", Wp = 50, Gp = 6e4, Kp = [
	"smoothMs",
	"speedMax",
	"idleMs",
	"peakMs"
];
function qp(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of Kp) {
		let i = t[e];
		if (i == null || i === "") continue;
		let a = e === "speedMax" ? de(i, .001, 1e6) : de(i, 0, Gp);
		a === void 0 || typeof i == "boolean" || typeof i == "object" ? r.push(e) : n[e] = a;
	}
	return {
		settings: n,
		invalid: r
	};
}
var Jp = {
	value: 0,
	values: [],
	speed: 0,
	accel: 0,
	vel: 0,
	peak: 0,
	peakVel: 0,
	moving: !1
}, Yp = class extends u {
	constructor(...e) {
		super(...e), this.source = "", this.keys = "", this.smoothMs = 60, this.speedMax = 2, this.idleMs = 120, this.peakMs = 150, this.outDataProvider = "", this.params = "", this.tracker = new Mp({
			smoothMs: 60,
			speedMax: 2,
			idleMs: 120,
			peakMs: 150
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.last = Jp, this.live = {}, this.liveInvalid = [], this.unlistenParams = null;
	}
	static {
		this.styles = d`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenParams(), this.publish(this.last), this.timer = window.setInterval(() => this.idle(), Wp);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenParams?.(), this.unlistenParams = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("keys")) && (this.tracker.reset(), this.last = Jp, this.listen(), this.publish(this.last)), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("outDataProvider") && (this.published = "", this.publish(this.last));
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = P(e, (e) => {
			let { settings: t, invalid: n } = qp(e);
			this.live = t, this.liveInvalid = n, this.sync(), this.publish(this.last);
		}));
	}
	settings() {
		let e = {
			smoothMs: this.smoothMs,
			speedMax: this.speedMax,
			idleMs: this.idleMs,
			peakMs: this.peakMs,
			...this.live
		};
		return {
			smoothMs: Math.max(0, Number(e.smoothMs) || 0),
			speedMax: Number(e.speedMax) > 0 ? Number(e.speedMax) : 1,
			idleMs: Math.max(0, Number(e.idleMs) || 0),
			peakMs: Math.max(0, Number(e.peakMs) || 0)
		};
	}
	getState() {
		let e = this.liveInvalid.length ? `params : valeur refusée pour ${this.liveInvalid.join(", ")}` : null, t = this.keys.split(",").some((e) => e.trim()), n = e ? "error" : this.source.trim() && t ? "ready" : "idle";
		return {
			...this.last,
			status: n,
			error: e,
			settings: this.settings()
		};
	}
	render() {
		return f``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = P(e, (e) => {
			this.data = e, this.feed();
		}));
	}
	sync() {
		this.tracker.opts = this.settings();
	}
	feed(e = performance.now()) {
		this.sync();
		let t = this.keys.split(",").map((e) => e.trim()).filter(Boolean);
		if (!t.length) return;
		let n = [];
		for (let e of t) {
			let t = Tp(this.data, e), r = typeof t == "number" ? t : t == null || t === "" ? NaN : Number(t);
			if (!Number.isFinite(r)) return;
			n.push(r);
		}
		this.publish(this.tracker.update(e, n));
	}
	idle(e = performance.now()) {
		this.sync();
		let t = this.tracker.idle(e);
		t && this.publish(t);
	}
	publish(e) {
		this.last = e;
		let t = this.outDataProvider.trim();
		if (!t) return;
		let n = (e) => Math.round(e * 1e4) / 1e4, r = {
			...this.getState(),
			value: n(e.value),
			values: e.values.map(n),
			speed: n(e.speed),
			accel: n(e.accel),
			vel: n(e.vel),
			peak: n(e.peak),
			peakVel: n(e.peakVel)
		}, i = JSON.stringify(r);
		i !== this.published && (this.published = i, y(t, r));
	}
};
F([s({ type: String })], Yp.prototype, "source", void 0), F([s({ type: String })], Yp.prototype, "keys", void 0), F([s({
	type: Number,
	attribute: "smooth-ms"
})], Yp.prototype, "smoothMs", void 0), F([s({
	type: Number,
	attribute: "speed-max"
})], Yp.prototype, "speedMax", void 0), F([s({
	type: Number,
	attribute: "idle-ms"
})], Yp.prototype, "idleMs", void 0), F([s({
	type: Number,
	attribute: "peak-ms"
})], Yp.prototype, "peakMs", void 0), F([s({
	type: String,
	attribute: "out-data-provider"
})], Yp.prototype, "outDataProvider", void 0), F([s({ type: String })], Yp.prototype, "params", void 0), Yp = F([o(Up)], Yp);
// src/addons/interactive/matrix.ts
var Xp = "sonic-matrix";
function Zp(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function Qp(e, t) {
	let n = [], r = e.col, i = e.row, a = Math.abs(t.col - r), o = -Math.abs(t.row - i), s = r < t.col ? 1 : -1, c = i < t.row ? 1 : -1, l = a + o;
	for (let e = 0; e < 1024 && (n.push({
		row: i,
		col: r
	}), r !== t.col || i !== t.row); e++) {
		let e = 2 * l;
		e >= o && (l += o, r += s), e <= a && (l += a, i += c);
	}
	return n;
}
function $p(e) {
	let t = (e ?? "").trim();
	if (!t) return;
	let n = Number(t);
	return Number.isFinite(n) ? n : t;
}
var em = class extends T(u) {
	constructor(...e) {
		super(...e), this.key = "grid", this.cols = 0, this.palette = {
			0: "transparent",
			1: "#00f0f0",
			2: "#0000f0",
			3: "#f0a000",
			4: "#f0f000",
			5: "#00f000",
			6: "#a000f0",
			7: "#f00000"
		}, this.cell = "24", this.gap = 1, this.radius = 2, this.ghostKey = "", this.labelKey = "", this.target = "", this.emit = "", this.paint = !1, this.paintValue = "", this.dispatchEventFlag = !1, this.lastSig = "", this.stroke = null, this.strokeCount = 0, this.onClick = (e) => {
			if (this.paint || this.emit.trim() !== "cell") return;
			let t = this.cellAt(e.clientX, e.clientY);
			t && (this.strokeCount++, this.send(t, !0));
		}, this.onDown = (e) => {
			if (!this.paint || e.button != null && e.button !== 0) return;
			let t = this.cellAt(e.clientX, e.clientY);
			if (t) {
				e.preventDefault();
				try {
					this.canvas.setPointerCapture(e.pointerId);
				} catch {}
				this.strokeCount++, this.stroke = {
					id: e.pointerId,
					seen: /* @__PURE__ */ new Set(),
					last: null
				}, this.paintTo(t);
			}
		}, this.onMove = (e) => {
			if (!this.stroke || e.pointerId !== this.stroke.id) return;
			let t = this.cellAt(e.clientX, e.clientY);
			t && this.paintTo(t);
		}, this.onUp = (e) => {
			this.stroke && e.pointerId === this.stroke.id && (this.stroke = null);
		};
	}
	static {
		this.styles = d`
    :host {
      display: block;
      width: 100%;
      max-width: 100%;
      line-height: 0;
    }
    canvas {
      display: block;
      width: 100%;
      height: auto;
      image-rendering: pixelated;
    }
    :host([emit="cell"]) canvas,
    :host([paint]) canvas {
      cursor: pointer;
    }
    :host([paint]) canvas {
      touch-action: none;
      user-select: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("role", "img");
	}
	updated() {
		this.draw();
	}
	readGrid() {
		let e = this.props, t = e ? Zp(e, this.key) : void 0;
		if (Array.isArray(t) && Array.isArray(t[0])) return t;
		if (Array.isArray(t) && this.cols > 0) {
			let e = t, n = [];
			for (let t = 0; t < e.length; t += this.cols) n.push(e.slice(t, t + this.cols).map((e) => Number(e) || 0));
			return n;
		}
		return [];
	}
	readGhost() {
		if (!this.ghostKey) return null;
		let e = this.props, t = e ? Zp(e, this.ghostKey) : void 0;
		return Array.isArray(t) && Array.isArray(t[0]) ? t : null;
	}
	colorFor(e, t = !1) {
		let n = this.palette?.[String(e)] ?? this.palette?.[e] ?? "#888";
		return !t || n === "transparent" || n.startsWith("var(") ? n : `${n}66`;
	}
	draw() {
		let e = this.readGrid(), t = this.readGhost(), n = e.length, r = n ? e[0].length : 0;
		if (!r || !n || !this.canvas) return;
		let i = JSON.stringify({
			grid: e,
			ghost: t,
			palette: this.palette,
			cell: this.cell,
			gap: this.gap
		});
		if (i === this.lastSig) return;
		this.lastSig = i;
		let a = this.clientWidth || r * 24, o = this.cell === "auto" ? Math.max(1, Math.floor(a / r)) : Math.max(1, Number(this.cell) || 24), s = Math.max(0, this.gap), c = Math.min(2, window.devicePixelRatio || 1), l = r * o, u = n * o;
		this.canvas.width = Math.floor(l * c), this.canvas.height = Math.floor(u * c), this.canvas.style.width = `${l}px`, this.canvas.style.height = `${u}px`;
		let d = this.canvas.getContext("2d");
		if (!d) return;
		d.setTransform(c, 0, 0, c, 0, 0), d.clearRect(0, 0, l, u);
		let f = (e, t) => {
			for (let n = 0; n < e.length; n++) {
				let r = e[n];
				for (let e = 0; e < r.length; e++) {
					let i = Number(r[e]) || 0;
					if (!i && !t || !i) continue;
					d.fillStyle = this.colorFor(i, t);
					let a = e * o + s, c = n * o + s, l = o - s * 2;
					if (this.radius > 0) {
						let e = Math.min(this.radius, l / 2);
						d.beginPath(), d.roundRect(a, c, l, l, e), d.fill();
					} else d.fillRect(a, c, l, l);
				}
			}
		};
		if (t && f(t, !0), f(e, !1), this.labelKey) {
			let e = this.props, t = e ? Zp(e, this.labelKey) : void 0;
			t != null && this.setAttribute("aria-label", String(t));
		}
	}
	cellAt(e, t) {
		let n = this.readGrid(), r = n.length, i = r ? n[0].length : 0;
		if (!i || !r || !this.canvas) return null;
		let a = this.canvas.getBoundingClientRect();
		if (!a.width || !a.height) return null;
		let o = Math.floor((e - a.left) / a.width * i), s = Math.floor((t - a.top) / a.height * r);
		return o < 0 || s < 0 || o >= i || s >= r ? null : {
			row: s,
			col: o
		};
	}
	send(e, t) {
		let n = this.readGrid(), r = n[0]?.length ?? 0, i = Number(n[e.row]?.[e.col]) || 0, a = {
			row: e.row,
			col: e.col,
			value: i,
			index: e.row * r + e.col,
			stroke: this.strokeCount,
			first: t
		}, o = $p(this.paintValue);
		o !== void 0 && (a.paint = o);
		let s = {
			type: "matrix:cell",
			payload: a
		};
		this.target && ul(this.target, s), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: s,
			bubbles: !0,
			composed: !0
		}));
	}
	paintTo(e) {
		let t = this.stroke;
		if (!t) return;
		let n = this.readGrid()[0]?.length ?? 0, r = t.last ? Qp(t.last, e) : [e];
		for (let e of r) {
			let r = e.row * n + e.col;
			t.seen.has(r) || (t.seen.add(r), this.send(e, t.seen.size === 1));
		}
		t.last = e;
	}
	disconnectedCallback() {
		this.stroke = null, super.disconnectedCallback();
	}
	render() {
		return f`<canvas
      @click=${this.onClick}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onUp}
    ></canvas>`;
	}
};
F([s({ type: String })], em.prototype, "key", void 0), F([s({ type: Number })], em.prototype, "cols", void 0), F([s({ type: Object })], em.prototype, "palette", void 0), F([s({ type: String })], em.prototype, "cell", void 0), F([s({ type: Number })], em.prototype, "gap", void 0), F([s({ type: Number })], em.prototype, "radius", void 0), F([s({
	type: String,
	attribute: "ghost-key"
})], em.prototype, "ghostKey", void 0), F([s({
	type: String,
	attribute: "label-key"
})], em.prototype, "labelKey", void 0), F([s({ type: String })], em.prototype, "target", void 0), F([s({
	type: String,
	reflect: !0
})], em.prototype, "emit", void 0), F([s({
	type: Boolean,
	reflect: !0
})], em.prototype, "paint", void 0), F([s({
	type: String,
	attribute: "paint-value"
})], em.prototype, "paintValue", void 0), F([s({
	type: Boolean,
	attribute: "dispatch-event"
})], em.prototype, "dispatchEventFlag", void 0), F([c("canvas")], em.prototype, "canvas", void 0), em = F([o(Xp)], em);
// src/addons/interactive/notify.ts
var tm = "sonic-notify", nm = [
	"success",
	"error",
	"warning",
	"info"
];
function rm(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function im(e, t = {}) {
	if (e == null || e === !1 || e === "") return [];
	if (Array.isArray(e)) return e.flatMap((e) => im(e, t));
	if (typeof e == "string" || typeof e == "number") return [{
		...t,
		text: String(e).slice(0, 500)
	}];
	if (typeof e != "object") return [];
	let n = e, r = n.text ?? n.message ?? n.content ?? n.error;
	if (typeof r != "string" || !r.trim()) return [];
	let i = typeof n.status == "string" && nm.includes(n.status) ? n.status : t.status;
	return [{
		text: r.slice(0, 500),
		label: typeof n.label == "string" ? n.label.slice(0, 120) : t.label,
		status: i,
		preserve: typeof n.preserve == "boolean" ? n.preserve : t.preserve
	}];
}
var am = class extends u {
	constructor(...e) {
		super(...e), this.watch = "", this.status = "", this.label = "", this.preserve = !1, this.initial = !1, this.off = null, this.last = null, this.primed = !1;
	}
	static {
		this.styles = d`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.bind();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.off?.(), this.off = null;
	}
	updated(e) {
		e.has("watch") && e.get("watch") !== void 0 && this.bind();
	}
	bind() {
		this.off?.(), this.off = null, this.last = null, this.primed = this.initial;
		let e = this.watch.trim();
		e && (this.off = P(e, (e) => this.onValue(e)), queueMicrotask(() => {
			this.primed = !0;
		}));
	}
	onValue(e) {
		let t;
		try {
			t = JSON.stringify(e) ?? "";
		} catch {
			return;
		}
		let n = im(e).length === 0;
		if (t === this.last || (this.last = n ? null : t, !this.primed || n)) return;
		let r = {
			status: nm.includes(this.status) ? this.status : void 0,
			label: this.label || void 0,
			preserve: this.preserve || void 0
		};
		for (let t of im(e, r)) E.add({
			text: rm(t.text),
			...t.label ? { label: rm(t.label) } : {},
			...t.status ? { status: t.status } : {},
			...t.preserve ? { preserve: !0 } : {}
		});
	}
};
F([s({ type: String })], am.prototype, "watch", void 0), F([s({ type: String })], am.prototype, "status", void 0), F([s({ type: String })], am.prototype, "label", void 0), F([s({ type: Boolean })], am.prototype, "preserve", void 0), F([s({ type: Boolean })], am.prototype, "initial", void 0), am = F([o(tm)], am);
// src/addons/interactive/css-vars.ts
var om = "sonic-css-vars", sm = /^--sc-[a-z0-9-]{1,40}$/, cm = "var\\(--sc-[a-z0-9-]{1,40}\\)", lm = "#[0-9a-f]{3,8}", um = RegExp(`^(${lm}|rgba?\\(\\s*[0-9.,%\\s/]{3,40}\\)|hsla?\\(\\s*[0-9a-z.,%\\s/]{3,40}\\)|[a-z]{3,24}|${cm}|color-mix\\(in srgb,\\s*(${cm}|${lm})\\s+[0-9]{1,3}%,\\s*(${cm}|${lm}|transparent)\\s*\\))$`, "i"), dm = /^--sc-([a-z]{1,12}-)?rounded(-[a-z0-9]{1,8})?$/, fm = RegExp(`^(0|[0-9]{1,3}(\\.[0-9]{1,3})?(px|rem|em|%)|${cm})$`);
function pm(e, t) {
	return e === "color-scheme" ? t === "light" || t === "dark" || t === "light dark" : sm.test(e) ? typeof t == "number" ? Number.isFinite(t) : typeof t != "string" || t.length > 120 ? !1 : dm.test(e) ? fm.test(t.trim()) : um.test(t.trim()) : !1;
}
var mm = class extends u {
	constructor(...e) {
		super(...e), this.source = "", this.global = !1, this.off = null, this.applied = /* @__PURE__ */ new Set();
	}
	static {
		this.styles = d`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.bind();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.off?.(), this.off = null, this.clear();
	}
	updated(e) {
		e.has("source") && e.get("source") !== void 0 && this.bind();
	}
	bind() {
		this.off?.(), this.off = null;
		let e = this.source.trim();
		if (!e) this.clear();
		else {
			this.off = P(e, (e) => this.apply(e));
			try {
				this.apply(se(_(e).get?.()));
			} catch {}
		}
	}
	targets() {
		let e = this.global ? this.closest("sonic-theme") ?? document.querySelector("sonic-theme") : null;
		return e instanceof HTMLElement ? [this, e] : [this];
	}
	clear() {
		for (let e of this.targets()) for (let t of this.applied) e.style.removeProperty(t);
		this.applied.clear();
	}
	apply(e) {
		let t = /* @__PURE__ */ new Set(), n = this.targets();
		if (e && typeof e == "object" && !Array.isArray(e)) {
			for (let [r, i] of Object.entries(e)) if (pm(r, i)) {
				for (let e of n) e.style.setProperty(r, typeof i == "string" ? i.trim() : String(i));
				t.add(r);
			}
		}
		for (let e of this.applied) if (!t.has(e)) for (let t of n) t.style.removeProperty(e);
		this.applied = t;
	}
	render() {
		return f`<slot></slot>`;
	}
};
F([s({ type: String })], mm.prototype, "source", void 0), F([s({ type: Boolean })], mm.prototype, "global", void 0), mm = F([o(om)], mm);
// src/addons/interactive/slider.ts
var hm = class extends u {
	constructor(...e) {
		super(...e), this.formDataProvider = "", this.name = "", this.label = "", this.unit = "", this.min = 0, this.max = 100, this.step = 1, this.decimals = -1, this.disabled = !1, this.noGrouping = !1, this.value = NaN, this.displayFactor = 1, this.displayOffset = 0, this.current = null, this.stop = null, this.path = "";
	}
	static {
		this.styles = d`
    :host { display: block; min-width: 0; }
    .head { display: flex; align-items: baseline; gap: 8px; margin-bottom: 2px; }
    .lab { flex: 1; min-width: 0; font-size: var(--sonic-slider-label-size, 12.5px); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .val { font: 600 12px/1 var(--sonic-slider-value-font, ui-monospace, monospace); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .unit { opacity: 0.6; font-size: 10px; white-space: pre; }
    input { width: 100%; margin: 0; height: 28px; accent-color: var(--sc-primary, currentColor); cursor: pointer; touch-action: pan-y; }
    input:disabled { cursor: default; opacity: 0.5; }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.bind();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stop?.(), this.stop = null;
	}
	updated(e) {
		(e.has("formDataProvider") || e.has("name")) && this.bind();
	}
	providerId() {
		return this.formDataProvider?.trim() || D.getAncestorAttributeValue(this, "formDataProvider") || D.getAncestorAttributeValue(this, "dataProvider") || "";
	}
	bind() {
		let e = this.providerId(), t = this.name?.trim(), n = e && t ? `${e}.${t}` : "";
		n === this.path && this.stop || (this.stop?.(), this.stop = null, this.path = n, n && (this.stop = P(n, (e) => {
			let t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : NaN;
			this.current = Number.isFinite(t) ? t : null;
		})));
	}
	clamp(e) {
		let t = Math.min(this.min, this.max), n = Math.max(this.min, this.max);
		return Math.min(n, Math.max(t, e));
	}
	onInput(e) {
		let t = Number(e.target.value);
		if (!Number.isFinite(t) || !this.path) return;
		let n = this.clamp(t);
		this.current = n, _(this.path).set(n), this.dispatchEvent(new CustomEvent("sonic-slider", {
			detail: { value: n },
			bubbles: !0,
			composed: !0
		}));
	}
	factor() {
		return Number.isFinite(this.displayFactor) && this.displayFactor !== 0 ? this.displayFactor : 1;
	}
	offset() {
		return Number.isFinite(this.displayOffset) ? this.displayOffset : 0;
	}
	digits() {
		if (this.decimals >= 0) return Math.min(6, this.decimals);
		let e = String(Number(Math.abs(this.step * this.factor()).toPrecision(12))), t = e.indexOf(".");
		return t < 0 ? 0 : Math.min(6, e.length - t - 1);
	}
	gap() {
		return /^[°′″']/.test(this.unit) ? "" : " ";
	}
	render() {
		let e = this.current ?? (Number.isFinite(this.value) ? this.value : null), t = e === null ? this.clamp(this.min) : this.clamp(e), n = this.digits(), r = Number((t * this.factor() + this.offset()).toFixed(n)) + 0, i = e === null ? "–" : r.toLocaleString("fr-FR", {
			minimumFractionDigits: n,
			maximumFractionDigits: n,
			useGrouping: !this.noGrouping
		}), a = this.unit ? this.gap() + this.unit : "";
		return f`
      <div class="head" part="head">
        ${this.label ? f`<span class="lab" part="label">${this.label}</span>` : p}
        <span class="val" part="value">${i}${this.unit ? f`<span class="unit">${a}</span>` : p}</span>
      </div>
      <input part="input" type="range" .min=${String(this.min)} .max=${String(this.max)} .step=${String(this.step)} .value=${String(t)}
        ?disabled=${this.disabled} aria-label=${this.label || this.name} aria-valuetext=${i + a} @input=${(e) => this.onInput(e)} />
    `;
	}
};
F([s({ type: String })], hm.prototype, "formDataProvider", void 0), F([s({ type: String })], hm.prototype, "name", void 0), F([s({ type: String })], hm.prototype, "label", void 0), F([s({ type: String })], hm.prototype, "unit", void 0), F([s({ type: Number })], hm.prototype, "min", void 0), F([s({ type: Number })], hm.prototype, "max", void 0), F([s({ type: Number })], hm.prototype, "step", void 0), F([s({ type: Number })], hm.prototype, "decimals", void 0), F([s({
	type: Boolean,
	reflect: !0
})], hm.prototype, "disabled", void 0), F([s({
	type: Boolean,
	attribute: "no-grouping"
})], hm.prototype, "noGrouping", void 0), F([s({ type: Number })], hm.prototype, "value", void 0), F([s({
	type: Number,
	attribute: "display-factor"
})], hm.prototype, "displayFactor", void 0), F([s({
	type: Number,
	attribute: "display-offset"
})], hm.prototype, "displayOffset", void 0), F([l()], hm.prototype, "current", void 0), hm = F([o("sonic-slider")], hm);
// src/addons/interactive/drag-core.ts
function gm(e, t, n) {
	return e * e + t * t > n * n;
}
function _m(e, t, n, r) {
	let i = null, a = Infinity;
	for (let o of e) {
		if ((o.group || "") !== (r || "")) continue;
		let e = o.rect;
		if (t < e.left || t > e.right || n < e.top || n > e.bottom) continue;
		let s = (e.right - e.left) * (e.bottom - e.top);
		s < a && (i = o, a = s);
	}
	return i;
}
function vm(e, t) {
	return e ? t && e.id === t ? "origin" : e.disabled ? "blocked" : "valid" : "none";
}
function ym(e, t, n) {
	return e === "valid" ? t ? `→ ${t}` : "→ Déposer ici" : e === "blocked" ? n.blocked : e === "origin" ? n.origin : n.hint;
}
// src/addons/interactive/drag.ts
var bm = /* @__PURE__ */ new Set(), xm = class extends u {
	constructor(...e) {
		super(...e), this.dropId = "", this.group = "", this.label = "", this.disabled = !1, this.disabledLabel = "", this.saved = null;
	}
	static {
		this.styles = d`
    :host {
      display: block;
      position: relative;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), bm.add(this);
	}
	disconnectedCallback() {
		bm.delete(this), this.look("idle"), super.disconnectedCallback();
	}
	info() {
		let e = this.getBoundingClientRect();
		return {
			id: this.dropId,
			group: this.group,
			disabled: this.disabled,
			rect: {
				left: e.left,
				top: e.top,
				right: e.right,
				bottom: e.bottom
			}
		};
	}
	look(e) {
		if (e === "idle") {
			this.saved !== null && this.setAttribute("style", this.saved), this.saved === "" && this.removeAttribute("style"), this.saved = null;
			return;
		}
		this.saved === null && (this.saved = this.getAttribute("style") ?? "");
		let t = this.saved ? `${this.saved};` : "", n = (e, t, n) => `outline:${e}px ${t} ${n};outline-offset:-${e + 1}px;`, r = (e, t) => `background:color-mix(in srgb, ${e} ${t}%, transparent);`, i = "var(--sc-primary, #2563eb)", a = "var(--sc-danger, #dc2626)", o = "";
		e === "available" ? o = n(1, "dashed", `color-mix(in srgb, ${i} 45%, transparent)`) : e === "valid" ? o = n(2, "solid", i) + r(i, 12) : e === "blocked" ? o = n(2, "solid", a) + r(a, 8) + "cursor:not-allowed;" : e === "origin" && (o = n(1, "dashed", "color-mix(in srgb, var(--sc-base-content, #000) 35%, transparent)")), this.setAttribute("style", t + "transition:background .12s,outline-color .12s;" + o);
	}
	render() {
		return f`<slot></slot>`;
	}
};
F([s({
	type: String,
	attribute: "drop-id"
})], xm.prototype, "dropId", void 0), F([s({ type: String })], xm.prototype, "group", void 0), F([s({ type: String })], xm.prototype, "label", void 0), F([s({ type: Boolean })], xm.prototype, "disabled", void 0), F([s({
	type: String,
	attribute: "disabled-label"
})], xm.prototype, "disabledLabel", void 0), xm = F([o("sonic-drop")], xm);
function Sm(e) {
	let t = e;
	for (; t;) {
		if (t instanceof HTMLElement && t.tagName === "SONIC-THEME") return t;
		t = t.parentElement ?? null ?? t.getRootNode().host ?? null;
	}
	return document.body;
}
function Cm(e) {
	let t = e.parentElement;
	for (; t;) {
		let e = getComputedStyle(t);
		if (/(auto|scroll)/.test(e.overflowX) && t.scrollWidth > t.clientWidth || /(auto|scroll)/.test(e.overflowY) && t.scrollHeight > t.clientHeight) return t;
		t = t.parentElement;
	}
	return null;
}
var wm = 48, Tm = class extends u {
	constructor(...e) {
		super(...e), this.dragId = "", this.group = "", this.label = "", this.origin = "", this.disabled = !1, this.target = "", this.type = "drop", this.holdDelay = 250, this.hint = "Glisse sur un créneau libre", this.originLabel = "Position d'origine", this.blockedLabel = "Impossible ici", this.pointerId = null, this.startX = 0, this.startY = 0, this.x = 0, this.y = 0, this.touch = !1, this.active = !1, this.holdTimer = null, this.raf = 0, this.ghost = null, this.badge = null, this.grabDX = 0, this.grabDY = 0, this.sourceStyle = null, this.zone = null, this.state = "none", this.scroller = null, this.reduced = !1, this.onNativeDrag = (e) => e.preventDefault(), this.onDown = (e) => {
			this.disabled || this.pointerId !== null || (e.pointerType !== "mouse" || e.button === 0) && (this.pointerId = e.pointerId, this.touch = e.pointerType === "touch", this.startX = this.x = e.clientX, this.startY = this.y = e.clientY, window.addEventListener("pointermove", this.onMove, !0), window.addEventListener("pointerup", this.onUp, !0), window.addEventListener("pointercancel", this.onCancel, !0), window.addEventListener("keydown", this.onKey, !0), window.addEventListener("touchmove", this.onTouchMove, {
				capture: !0,
				passive: !1
			}), this.touch && (this.holdTimer = window.setTimeout(() => this.activate(), Math.max(0, this.holdDelay))));
		}, this.onTouchMove = (e) => {
			this.active && e.cancelable && e.preventDefault();
		}, this.onMove = (e) => {
			if (e.pointerId !== this.pointerId) return;
			this.x = e.clientX, this.y = e.clientY;
			let t = this.x - this.startX, n = this.y - this.startY;
			this.active ? (e.preventDefault(), this.follow()) : this.touch ? gm(t, n, 8) && this.reset() : gm(t, n, 5) && this.activate();
		}, this.onUp = (e) => {
			e.pointerId === this.pointerId && this.finish(this.active && this.state === "valid");
		}, this.onCancel = (e) => {
			e.pointerId === this.pointerId && (this.active ? this.finish(!1) : this.reset());
		}, this.onKey = (e) => {
			e.key === "Escape" && this.active && (e.preventDefault(), this.finish(!1));
		}, this.tick = () => {
			if (!this.active) return;
			let e = this.y < wm ? -12 : this.y > innerHeight - wm ? 12 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller, n = e !== 0;
			if (t) {
				let e = t.getBoundingClientRect(), r = this.x < e.left + wm ? -14 : this.x > e.right - wm ? 14 : 0, i = this.y < e.top + wm ? -12 : this.y > e.bottom - wm ? 12 : 0;
				(r || i) && (t.scrollBy(r, i), n = !0);
			}
			n && this.follow(), this.raf = requestAnimationFrame(this.tick);
		};
	}
	static {
		this.styles = d`
    :host {
      display: block;
      -webkit-user-select: none;
      user-select: none;
      -webkit-touch-callout: none;
    }
    :host([disabled]) {
      -webkit-user-select: auto;
      user-select: auto;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.addEventListener("pointerdown", this.onDown), this.addEventListener("dragstart", this.onNativeDrag);
	}
	disconnectedCallback() {
		this.removeEventListener("pointerdown", this.onDown), this.removeEventListener("dragstart", this.onNativeDrag), this.finish(!1), super.disconnectedCallback();
	}
	activate() {
		if (this.active || this.pointerId === null) return;
		this.holdTimer = null, this.active = !0, this.reduced = matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
		let e = this.getBoundingClientRect();
		this.grabDX = this.startX - e.left, this.grabDY = this.startY - e.top, this.scroller = Cm(this), this.sourceStyle = this.getAttribute("style"), this.setAttribute("style", `${this.sourceStyle ? this.sourceStyle + ";" : ""}opacity:.38;outline:1.5px dashed color-mix(in srgb, var(--sc-base-content, #000) 40%, transparent);outline-offset:-2px;`), this.buildGhost(e);
		for (let e of bm) e.group === this.group && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available");
		document.documentElement.style.cursor = "grabbing", navigator.vibrate && this.touch && navigator.vibrate(12), this.follow(), this.raf = requestAnimationFrame(this.tick);
	}
	buildGhost(e) {
		let t = getComputedStyle(this), n = (e, n) => t.getPropertyValue(e).trim() || n, r = document.createElement("div");
		r.setAttribute("aria-hidden", "true"), r.style.cssText = [
			"position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;box-sizing:border-box",
			`width:${Math.max(120, e.width)}px;min-height:${e.height}px`,
			`padding:8px 10px;border-radius:${n("--sc-rounded", "6px")}`,
			`background:${n("--sc-base", "#fff")};color:${n("--sc-base-content", "#111")}`,
			`font-family:${t.fontFamily};font-size:13px;font-weight:600;line-height:1.3`,
			"box-shadow:0 12px 32px -8px rgb(0 0 0 / .35),0 0 0 1px rgb(0 0 0 / .08)",
			this.reduced ? "" : "transform-origin:top left;transition:opacity .15s"
		].join(";");
		let i = document.createElement("div");
		i.textContent = this.label || this.textContent?.trim().slice(0, 60) || "", i.style.cssText = "white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
		let a = document.createElement("div");
		a.style.cssText = "margin-top:6px;font-size:12px;font-weight:500;display:inline-block;padding:2px 6px;border-radius:4px", r.append(i, a), Sm(this).appendChild(r), this.ghost = r, this.badge = a;
	}
	follow() {
		if (!this.ghost || !this.badge) return;
		let e = this.reduced ? "" : " rotate(1.5deg) scale(1.02)";
		this.ghost.style.transform = `translate(${this.x - this.grabDX}px, ${this.y - this.grabDY}px)${e}`;
		let t = [...bm].filter((e) => e.group === this.group && e.isConnected), n = _m(t.map((e) => e.info()), this.x, this.y, this.group), r = n ? t.find((e) => e.dropId === n.id) ?? null : null, i = vm(n, this.origin);
		if (r !== this.zone || i !== this.state) {
			let e = this.zone;
			e && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available"), r && r.look(i === "valid" ? "valid" : i === "blocked" ? "blocked" : "origin"), this.zone = r, this.state = i;
			let t = (r?.disabledLabel || "").trim() || this.blockedLabel;
			this.badge.textContent = ym(i, r?.label ?? "", {
				hint: this.hint,
				origin: this.originLabel,
				blocked: t
			});
			let n = i === "valid" ? "var(--sc-primary, #2563eb)" : i === "blocked" ? "var(--sc-danger, #dc2626)" : "";
			this.badge.style.background = n ? `color-mix(in srgb, ${n} 14%, transparent)` : "color-mix(in srgb, currentColor 8%, transparent)", this.badge.style.color = n || "inherit";
		}
	}
	finish(e) {
		let t = this.active, n = this.zone, r = this.ghost;
		if (e && n) {
			let e = {
				from: this.dragId,
				to: n.dropId
			};
			this.target && this.type && ul(this.target, {
				type: this.type,
				payload: e
			}), this.dispatchEvent(new CustomEvent("sonic-drop", {
				detail: e,
				bubbles: !0,
				composed: !0
			}));
		}
		if (r) {
			let t = e && n ? n.getBoundingClientRect() : this.getBoundingClientRect();
			this.reduced ? r.remove() : (r.style.transition = "transform .16s ease-out, opacity .16s ease-out", r.style.transform = `translate(${t.left}px, ${t.top}px)`, r.style.opacity = "0", window.setTimeout(() => r.remove(), 180));
		}
		for (let e of bm) e.look("idle");
		if (this.sourceStyle === null ? t && this.removeAttribute("style") : this.setAttribute("style", this.sourceStyle), t) {
			document.documentElement.style.cursor = "";
			let e = (e) => {
				e.stopPropagation(), e.preventDefault();
			};
			window.addEventListener("click", e, {
				capture: !0,
				once: !0
			}), window.setTimeout(() => window.removeEventListener("click", e, !0), 400);
		}
		this.reset();
	}
	reset() {
		this.holdTimer !== null && clearTimeout(this.holdTimer), this.raf && cancelAnimationFrame(this.raf), this.holdTimer = null, this.raf = 0, this.pointerId = null, this.active = !1, this.ghost = null, this.badge = null, this.zone = null, this.state = "none", this.sourceStyle = null, this.scroller = null, window.removeEventListener("pointermove", this.onMove, !0), window.removeEventListener("pointerup", this.onUp, !0), window.removeEventListener("pointercancel", this.onCancel, !0), window.removeEventListener("keydown", this.onKey, !0), window.removeEventListener("touchmove", this.onTouchMove, !0);
	}
	render() {
		return f`<slot></slot>`;
	}
};
F([s({
	type: String,
	attribute: "drag-id"
})], Tm.prototype, "dragId", void 0), F([s({ type: String })], Tm.prototype, "group", void 0), F([s({ type: String })], Tm.prototype, "label", void 0), F([s({ type: String })], Tm.prototype, "origin", void 0), F([s({
	type: Boolean,
	reflect: !0
})], Tm.prototype, "disabled", void 0), F([s({ type: String })], Tm.prototype, "target", void 0), F([s({ type: String })], Tm.prototype, "type", void 0), F([s({
	type: Number,
	attribute: "hold-delay"
})], Tm.prototype, "holdDelay", void 0), F([s({ type: String })], Tm.prototype, "hint", void 0), F([s({
	type: String,
	attribute: "origin-label"
})], Tm.prototype, "originLabel", void 0), F([s({
	type: String,
	attribute: "blocked-label"
})], Tm.prototype, "blockedLabel", void 0), Tm = F([o("sonic-drag")], Tm);
var Em = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl|oklch)a?\([\d\s.,%/deg+-]{3,60}\)|var\(--[\w-]{1,60}\))$/i;
function Dm(e) {
	return typeof e == "string" && Em.test(e.trim()) ? e.trim() : "";
}
var Om = (e) => typeof e == "string" ? e.trim() : typeof e == "number" && Number.isFinite(e) ? String(e) : "";
function km(e) {
	let t = Array.isArray(e) ? e : e && typeof e == "object" ? [e] : [], n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (r.length >= 400) break;
		let t = e && typeof e == "object" ? e : {}, i = Om(t.from), a = Om(t.to), o = JSON.stringify([i, a]);
		if (!i || !a || n.has(o)) continue;
		n.add(o);
		let s = Dm(t.color);
		r.push(s ? {
			from: i,
			to: a,
			color: s
		} : {
			from: i,
			to: a
		});
	}
	return r;
}
function Am(e) {
	let t = e.indexOf(".");
	return t < 0 ? e : e.slice(0, t);
}
function jm(e, t, n) {
	if (t === n) return !0;
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = Am(t.from);
		r.set(e, [...r.get(e) ?? [], Am(t.to)]);
	}
	let i = /* @__PURE__ */ new Set([n]), a = [n];
	for (; a.length;) for (let e of r.get(a.pop()) ?? []) {
		if (e === t) return !0;
		i.has(e) || (i.add(e), a.push(e));
	}
	return !1;
}
function Mm(e) {
	let t = Am(e), n = Number(t), r = Number.isFinite(n) && t !== "" ? n : 0;
	if (!Number.isFinite(n)) for (let e of t) r = (r * 31 + e.charCodeAt(0)) % 9973;
	return `hsl(${Math.round(((r * 137.508 + 15) % 360 + 360) % 360)} 85% 62%)`;
}
var Nm = {
	left: {
		x: -1,
		y: 0
	},
	right: {
		x: 1,
		y: 0
	},
	up: {
		x: 0,
		y: -1
	},
	down: {
		x: 0,
		y: 1
	}
}, Pm = (e) => Math.round(e * 10) / 10;
function Fm(e, t, n = "", r = "") {
	let i = Math.hypot(t.x - e.x, t.y - e.y), a = (n, r) => {
		if (r) {
			let e = Math.min(140, 16 + i * .4);
			return {
				x: n.x + Nm[r].x * e,
				y: n.y + Nm[r].y * e
			};
		}
		let a = n === e ? t : e;
		return {
			x: n.x + (a.x - n.x) * .25,
			y: Math.max(e.y, t.y) + Math.min(90, 10 + i * .22)
		};
	}, o = a(e, n), s = a(t, r);
	return `M${Pm(e.x)} ${Pm(e.y)}C${Pm(o.x)} ${Pm(o.y)} ${Pm(s.x)} ${Pm(s.y)} ${Pm(t.x)} ${Pm(t.y)}`;
}
function Im(e, t, n, r = 34) {
	let i = null, a = r;
	for (let r of e) {
		let e = Math.hypot(r.x - t, r.y - n);
		e <= a && (i = r, a = e);
	}
	return i;
}
// src/addons/interactive/cables.ts
var Lm = /* @__PURE__ */ new Set(), Rm = /* @__PURE__ */ new Set();
function zm(e) {
	for (let t of Rm) if (t.group === e.group) return t;
}
function Bm(e, t) {
	if (typeof document.elementFromPoint != "function") return !0;
	let n = document.elementFromPoint(t.x, t.y);
	for (; n && n !== e && n.shadowRoot;) {
		let e = n.shadowRoot.elementFromPoint?.(t.x, t.y) ?? null;
		if (!e || e === n) break;
		n = e;
	}
	let r = n;
	for (; r;) {
		if (r === e) return !0;
		r = r.parentNode ?? r.host ?? null;
	}
	return !1;
}
var Vm = class extends u {
	constructor(...e) {
		super(...e), this.jackId = "", this.kind = "in", this.group = "", this.label = "", this.color = "", this.side = "", this.multiple = !1, this.signal = "", this.disabled = !1, this.disabledLabel = "", this.look = "", this.tint = "";
	}
	static {
		this.styles = d`
    :host { display: inline-block; vertical-align: middle; }
    :host([absent]) { visibility: hidden; }
    button {
      all: unset; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
      min-width: var(--sonic-jack-width, 32px); min-height: var(--sonic-jack-height, 44px);
      cursor: grab; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
      font-size: 10px; line-height: 1; transition: opacity 0.15s;
    }
    i {
      box-sizing: border-box; display: block; width: 18px; height: 18px; border-radius: 50%;
      border: 3px solid var(--c); background: var(--sc-base, #fff);
      transition: transform 0.15s, box-shadow 0.15s;
    }
    :host([kind="in"]) i { border-color: color-mix(in srgb, var(--sc-base-content, #111) 45%, transparent); }
    :host([kind="in"][plugged]) i { border-color: var(--c); }
    :host([plugged]) i { background: var(--c); }
    button:focus-visible i { outline: 2px solid var(--sc-primary, #2563eb); outline-offset: 3px; }
    button:hover i { transform: scale(1.15); }
    [data-look="ready"] i { box-shadow: 0 0 0 4px color-mix(in srgb, var(--sc-primary, #2563eb) 35%, transparent); }
    [data-look="aim"] i { transform: scale(1.35); box-shadow: 0 0 0 5px var(--sc-primary, #2563eb); }
    [data-look="held"] i { transform: scale(1.2); box-shadow: 0 0 0 4px color-mix(in srgb, var(--c) 45%, transparent); }
    [data-look="refused"], [data-look="dim"] { opacity: 0.3; }
    @media (prefers-reduced-motion: reduce) { button, i { transition: none; } }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), Lm.add(this), zm(this)?.refresh();
	}
	disconnectedCallback() {
		Lm.delete(this), zm(this)?.lost(this), super.disconnectedCallback();
	}
	updated(e) {
		this.toggleAttribute("absent", !this.jackId), [
			"jackId",
			"group",
			"kind",
			"side",
			"color"
		].some((t) => e.has(t)) && zm(this)?.refresh();
	}
	center() {
		let e = (this.renderRoot.querySelector("i") ?? this).getBoundingClientRect();
		return {
			x: e.left + e.width / 2,
			y: e.top + e.height / 2
		};
	}
	mark(e, t) {
		this.toggleAttribute("plugged", e), this.tint = t;
	}
	onKey(e) {
		(e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), zm(this)?.unplugAll(this));
	}
	render() {
		let e = Dm(this.tint) || Dm(this.color) || Mm(this.jackId);
		return f`<button
      type="button"
      style="--c:${e}"
      data-look=${this.look || p}
      aria-label=${`${this.kind === "out" ? "Sortie" : "Entrée"} ${this.label || this.jackId}`}
      aria-pressed=${this.look === "held" ? "true" : "false"}
      ?disabled=${!this.jackId}
      @pointerdown=${(e) => zm(this)?.press(this, e)}
      @click=${() => zm(this)?.tap(this)}
      @keydown=${(e) => this.onKey(e)}
    ><i part="socket"></i><slot></slot></button>`;
	}
};
F([s({
	type: String,
	attribute: "jack-id"
})], Vm.prototype, "jackId", void 0), F([s({
	type: String,
	reflect: !0
})], Vm.prototype, "kind", void 0), F([s({ type: String })], Vm.prototype, "group", void 0), F([s({ type: String })], Vm.prototype, "label", void 0), F([s({ type: String })], Vm.prototype, "color", void 0), F([s({ type: String })], Vm.prototype, "side", void 0), F([s({ type: Boolean })], Vm.prototype, "multiple", void 0), F([s({ type: String })], Vm.prototype, "signal", void 0), F([s({ type: Boolean })], Vm.prototype, "disabled", void 0), F([s({
	type: String,
	attribute: "disabled-label"
})], Vm.prototype, "disabledLabel", void 0), F([l()], Vm.prototype, "look", void 0), F([l()], Vm.prototype, "tint", void 0), Vm = F([o("sonic-jack")], Vm);
var Hm = 48, Um = class extends u {
	constructor(...e) {
		super(...e), this.group = "", this.links = "", this.target = "", this.acyclic = !1, this.flow = !1, this.loopLabel = "Ça ferait une boucle", this.signalLabel = "Prises incompatibles", this.blockedLabel = "Impossible ici", this.wires = [], this.loose = null, this.notice = null, this.noticeTimer = 0, this.list = [], this.stop = null, this.resize = null, this.raf = 0, this.held = null, this.pressed = null, this.dragging = !1, this.x = 0, this.y = 0, this.aim = null, this.scroller = null, this.scrollRaf = 0, this.refresh = () => {
			!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
				this.raf = 0, this.draw();
			}));
		}, this.onMove = (e) => {
			let t = this.pressed;
			if (t && e.pointerId === t.id) {
				if (this.x = e.clientX, this.y = e.clientY, !this.dragging) {
					if (!gm(this.x - t.x, this.y - t.y, 5)) return;
					this.held = null, this.dragging = !0, this.hold(t.jack), this.scroller = Cm(this), document.documentElement.style.cursor = "grabbing", this.scrollRaf = requestAnimationFrame(this.autoScroll);
				}
				e.preventDefault(), this.seek();
			}
		}, this.autoScroll = () => {
			if (!this.dragging) return;
			let e = this.y < Hm ? -10 : this.y > innerHeight - Hm ? 10 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller;
			if (t) {
				let e = t.getBoundingClientRect();
				t.scrollBy(this.x < e.left + Hm ? -10 : this.x > e.right - Hm ? 10 : 0, this.y < e.top + Hm ? -10 : this.y > e.bottom - Hm ? 10 : 0);
			}
			(e || t) && this.seek(), this.scrollRaf = requestAnimationFrame(this.autoScroll);
		}, this.onUp = (e) => {
			if (e.pointerId !== this.pressed?.id) return;
			if (!this.dragging) {
				this.unlisten();
				return;
			}
			let t = this.held;
			this.aim ? this.connect(this.aim) : t?.moved && this.send("unplug", {
				from: t.fixed.jackId,
				to: t.moved
			});
			let n = (e) => {
				e.stopPropagation(), e.preventDefault();
			};
			window.addEventListener("click", n, {
				capture: !0,
				once: !0
			}), window.setTimeout(() => window.removeEventListener("click", n, !0), 60), this.release();
		}, this.onCancel = (e) => {
			e.pointerId === this.pressed?.id && this.release();
		}, this.onKey = (e) => {
			e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), this.release());
		};
	}
	static {
		this.styles = d`
    :host { display: block; position: relative; }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; z-index: 3; }
    path { fill: none; stroke-linecap: round; }
    .under { stroke: rgb(0 0 0 / 0.45); stroke-width: calc(var(--sonic-cable-width, 4px) + 3px); }
    .wire { stroke-width: var(--sonic-cable-width, 4px); }
    .flow { stroke: rgb(255 255 255 / 0.75); stroke-width: calc(var(--sonic-cable-width, 4px) / 2.5); stroke-dasharray: 2 16; animation: flow 0.9s linear infinite; }
    .cable { opacity: var(--sonic-cable-opacity, 0.9); }
    .refused .wire { stroke-dasharray: 5 7; }
    @keyframes flow { to { stroke-dashoffset: -18; } }
    @media (prefers-reduced-motion: reduce) { .flow { animation: none; } }
    .tip {
      position: absolute; z-index: 4; pointer-events: none; white-space: nowrap;
      padding: 5px 9px; border-radius: 6px; font-size: 12px; font-weight: 600; line-height: 1.2;
      background: var(--sc-base-content, #111); color: var(--sc-base, #fff);
    }
    .tip.refused { background: var(--sc-danger, #dc2626); color: #fff; }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), Rm.add(this), this.bind(), typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(this.refresh), this.resize.observe(this)), window.addEventListener("resize", this.refresh), window.addEventListener("scroll", this.refresh, {
			capture: !0,
			passive: !0
		});
	}
	disconnectedCallback() {
		this.release(), Rm.delete(this), this.stop?.(), this.stop = null, this.resize?.disconnect(), window.removeEventListener("resize", this.refresh), window.removeEventListener("scroll", this.refresh, !0), cancelAnimationFrame(this.raf), this.raf = 0, clearTimeout(this.noticeTimer), this.notice = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("links") && e.get("links") !== void 0 && this.bind(), e.has("group") && this.refresh();
	}
	bind() {
		this.stop?.(), this.stop = null;
		let e = this.links?.trim();
		e && (this.stop = P(e, (e) => {
			this.list = km(e), this.refresh();
		}));
	}
	mine() {
		return [...Lm].filter((e) => e.group === this.group && e.jackId);
	}
	colorOf(e, t) {
		return e.color || Dm(t?.color) || Mm(e.from);
	}
	draw() {
		let e = this.mine(), t = new Map(e.filter((e) => e.kind === "out").map((e) => [e.jackId, e])), n = new Map(e.filter((e) => e.kind !== "out").map((e) => [e.jackId, e])), r = this.getBoundingClientRect(), i = (e) => ({
			x: e.x - r.left,
			y: e.y - r.top
		}), a = /* @__PURE__ */ new Map(), o = [];
		for (let e of this.list) {
			let r = t.get(e.from), s = n.get(e.to);
			if (!r || !s) continue;
			let c = this.colorOf(e, r);
			this.held?.moved && this.dragging && e.to === this.held.moved && e.from === this.held.fixed.jackId || (a.set(r, c), a.set(s, c), o.push({
				key: `${e.from}>${e.to}`,
				d: Fm(i(r.center()), i(s.center()), r.side, s.side),
				color: c
			}));
		}
		for (let t of e) t.mark(a.has(t), a.get(t) ?? "");
		JSON.stringify(o) !== JSON.stringify(this.wires) && (this.wires = o), this.drawLoose(r);
	}
	drawLoose(e) {
		let t = this.held;
		if (!t || !this.dragging) {
			this.loose = null;
			return;
		}
		let n = this.aim ? this.refusal(this.aim) : "", r = this.aim && !n ? this.aim.center() : {
			x: this.x,
			y: this.y
		}, i = t.fixed.center(), a = (t) => ({
			x: t.x - e.left,
			y: t.y - e.top
		}), o = t.seek === "in" ? t.fixed : this.aim && !n ? this.aim : null;
		this.loose = {
			d: Fm(a(i), a(r), t.fixed.side, this.aim && !n ? this.aim.side : ""),
			color: o ? Dm(o.color) || Mm(o.jackId) : "var(--sc-primary, #2563eb)",
			tip: n || (this.aim ? this.aim.label || this.aim.jackId : ""),
			tipX: Math.min(1, Math.max(0, (this.x - e.left) / Math.max(1, e.width))) * 100,
			tipY: this.y - e.top - 30,
			refused: !!n
		};
	}
	refusal(e) {
		let t = this.held;
		if (e.disabled) return e.disabledLabel || this.blockedLabel;
		if (e.signal !== t.fixed.signal) return this.signalLabel;
		if (!this.acyclic) return "";
		let [n, r] = t.seek === "in" ? [t.fixed, e] : [e, t.fixed];
		return jm(this.list.filter((e) => (e.from !== t.fixed.jackId || e.to !== t.moved) && (r.multiple || e.to !== r.jackId)), Am(n.jackId), Am(r.jackId)) ? this.loopLabel : "";
	}
	hold(e) {
		let t = e.kind === "in" ? [...this.list].reverse().find((t) => t.to === e.jackId) : void 0, n = t && this.mine().find((e) => e.kind === "out" && e.jackId === t.from);
		this.held = n ? {
			fixed: n,
			seek: "in",
			moved: e.jackId
		} : {
			fixed: e,
			seek: e.kind === "out" ? "in" : "out",
			moved: ""
		}, this.looks(), window.addEventListener("keydown", this.onKey, !0);
	}
	looks() {
		let e = this.held;
		for (let t of this.mine()) t.look = e ? t === e.fixed ? "held" : t.kind === e.seek ? this.refusal(t) ? "refused" : t === this.aim ? "aim" : "ready" : "dim" : "";
	}
	send(e, t) {
		this.target && ul(this.target, {
			type: e,
			payload: t
		}), this.dispatchEvent(new CustomEvent(`sonic-${e}`, {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	connect(e) {
		let t = this.held;
		if (!t || e.kind !== t.seek || this.refusal(e)) return;
		let n = t.seek === "in" ? t.fixed.jackId : e.jackId, r = t.seek === "in" ? e.jackId : t.fixed.jackId;
		this.list.some((e) => e.from === n && e.to === r) || this.send("plug", t.moved ? {
			from: n,
			to: r,
			moved: t.moved
		} : {
			from: n,
			to: r
		});
	}
	tap(e) {
		if (!e.jackId || this.dragging) return;
		let t = this.held;
		if (t && e.kind === t.seek && e.jackId !== t.moved) {
			let t = this.refusal(e);
			if (t) {
				this.say(t, e);
				return;
			}
			this.connect(e), this.release();
		} else t && (e === t.fixed || e.jackId === t.moved) ? this.release() : e.disabled || (this.release(), this.hold(e));
	}
	say(e, t) {
		let n = t.center(), r = this.getBoundingClientRect();
		this.notice = {
			text: e,
			x: Math.min(1, Math.max(0, (n.x - r.left) / Math.max(1, r.width))) * 100,
			y: n.y - r.top - 18
		}, clearTimeout(this.noticeTimer), this.noticeTimer = window.setTimeout(() => this.notice = null, 1800);
	}
	unplugAll(e) {
		this.release();
		for (let t of this.list.filter((t) => (e.kind === "out" ? t.from : t.to) === e.jackId)) this.send("unplug", {
			from: t.from,
			to: t.to
		});
	}
	press(e, t) {
		this.pressed || !e.jackId || e.disabled || t.pointerType === "mouse" && t.button !== 0 || (this.pressed = {
			jack: e,
			id: t.pointerId,
			x: t.clientX,
			y: t.clientY
		}, window.addEventListener("pointermove", this.onMove, !0), window.addEventListener("pointerup", this.onUp, !0), window.addEventListener("pointercancel", this.onCancel, !0));
	}
	seek() {
		let e = this.held;
		if (!e) return;
		let t = Im(this.mine().filter((t) => t.kind === e.seek && t !== e.fixed).map((e) => ({
			jack: e,
			...e.center()
		})).filter((e) => Math.hypot(e.x - this.x, e.y - this.y) < 60 && Bm(e.jack, e)), this.x, this.y)?.jack ?? null;
		t !== this.aim && (this.aim = t, this.looks()), this.refresh();
	}
	lost(e) {
		this.held && (this.held.fixed === e || this.pressed?.jack === e) && this.release(), this.aim === e && (this.aim = null), this.refresh();
	}
	unlisten() {
		this.pressed = null, window.removeEventListener("pointermove", this.onMove, !0), window.removeEventListener("pointerup", this.onUp, !0), window.removeEventListener("pointercancel", this.onCancel, !0);
	}
	release() {
		this.unlisten(), window.removeEventListener("keydown", this.onKey, !0), cancelAnimationFrame(this.scrollRaf), this.dragging && (document.documentElement.style.cursor = ""), this.dragging = !1, this.held = null, this.aim = null, this.scroller = null, this.looks(), this.refresh();
	}
	cable(e, t, n = !1) {
		return m`<g class=${n ? "cable refused" : "cable"}>
      <path class="under" d=${e}></path><path class="wire" d=${e} style="stroke:${t}"></path>
      ${this.flow ? m`<path class="flow" d=${e}></path>` : p}
    </g>`;
	}
	render() {
		let e = this.loose, t = e?.tip ? {
			text: e.tip,
			x: e.tipX,
			y: e.tipY,
			refused: e.refused
		} : this.notice ? {
			...this.notice,
			refused: !0
		} : null;
		return f`<slot></slot>
      <svg aria-hidden="true">${this.wires.map((e) => this.cable(e.d, e.color))}${e ? this.cable(e.d, e.color, e.refused) : p}</svg>
      ${t ? f`<div class=${t.refused ? "tip refused" : "tip"} role="status" style="left:${t.x}%;top:${t.y}px;transform:translate(-${t.x}%,-100%)">${t.text}</div>` : p}`;
	}
};
F([s({ type: String })], Um.prototype, "group", void 0), F([s({ type: String })], Um.prototype, "links", void 0), F([s({ type: String })], Um.prototype, "target", void 0), F([s({ type: Boolean })], Um.prototype, "acyclic", void 0), F([s({ type: Boolean })], Um.prototype, "flow", void 0), F([s({
	type: String,
	attribute: "loop-label"
})], Um.prototype, "loopLabel", void 0), F([s({
	type: String,
	attribute: "signal-label"
})], Um.prototype, "signalLabel", void 0), F([s({
	type: String,
	attribute: "blocked-label"
})], Um.prototype, "blockedLabel", void 0), F([l()], Um.prototype, "wires", void 0), F([l()], Um.prototype, "loose", void 0), F([l()], Um.prototype, "notice", void 0), Um = F([o("sonic-cables")], Um);
// src/shared/concorde-compat.ts
var Wm = Symbol.for("creative-stack.compat.if"), Gm = Symbol.for("creative-stack.compat.value"), Km = Symbol("sonicValueFormat"), qm = Symbol.for("creative-stack.compat.props");
function Jm(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function Ym(e, t) {
	let n = Jm(e, t.key);
	return t.equals === "" ? t.not === "" ? t.gt === "" ? t.lt === "" ? !!n : Number(n) < Number(t.lt) : Number(n) > Number(t.gt) : String(n) !== t.not : String(n) === t.equals;
}
var Xm = [
	"dataprovider",
	"key",
	"equals",
	"not",
	"truthy",
	"gt",
	"lt"
], Zm = /* @__PURE__ */ new WeakMap();
function Qm(e) {
	return {
		key: e.getAttribute("key") ?? "",
		equals: e.getAttribute("equals") ?? "",
		not: e.getAttribute("not") ?? "",
		truthy: e.hasAttribute("truthy"),
		gt: e.getAttribute("gt") ?? "",
		lt: e.getAttribute("lt") ?? ""
	};
}
function $m(e) {
	return e.getAttribute("dataProvider") || C.getAncestorAttributeValue(e, "dataProvider") || null;
}
function eh(e) {
	let t = Zm.get(e);
	t || (t = {
		rule: null,
		publisher: null,
		update: () => {
			let t = Zm.get(e);
			t?.rule && t.publisher && t.last !== null && Ym(t.publisher.get(), t.rule) === t.last || e.requestUpdate();
		},
		observer: null,
		last: null
	}, Zm.set(e, t)), th(t), t.last = null;
	let n = Qm(e), r = n.key !== "" || n.truthy || n.equals !== "" || n.not !== "" || n.gt !== "" || n.lt !== "" ? $m(e) : null;
	if (r) {
		let e = yp(r);
		t.rule = n, t.publisher = e, e.onAssign(t.update, !1), e.onInternalMutation(t.update);
	} else t.rule = null;
	!t.observer && typeof MutationObserver < "u" && (t.observer = new MutationObserver(() => {
		eh(e), e.requestUpdate();
	}), t.observer.observe(e, {
		attributes: !0,
		attributeFilter: Xm
	}));
}
function th(e) {
	e.publisher &&= (e.publisher.offAssign(e.update), e.publisher.offInternalMutation(e.update), null);
}
function nh(e) {
	let t = Zm.get(e);
	t && (th(t), t.observer?.disconnect(), t.observer = null);
}
var rh = /* @__PURE__ */ new WeakSet();
function ih(e) {
	rh.has(e) || (rh.add(e), e.addController({
		hostConnected: () => eh(e),
		hostDisconnected: () => nh(e)
	}));
}
function ah(e) {
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, Wm)) return;
	t[Wm] = !0;
	let n = t.render;
	t.render = function() {
		ih(this);
		let e = Zm.get(this);
		if (!e?.rule || !e.publisher) return n.call(this);
		let t = Ym(e.publisher.get(), e.rule);
		return e.last = t, t ? f`<slot></slot>` : p;
	};
}
function oh(e, t) {
	let n = String(e);
	if (!t) return n;
	if (t.startsWith("intl:")) {
		let [r = "fr-FR", i, a = "EUR"] = t.slice(5).split(":"), o = Number(e);
		return Number.isFinite(o) ? i === "currency" ? new Intl.NumberFormat(r || "fr-FR", {
			style: "currency",
			currency: a
		}).format(o) : i === "percent" ? new Intl.NumberFormat(r || "fr-FR", { style: "percent" }).format(o) : new Intl.NumberFormat(r || "fr-FR").format(o) : n;
	}
	if (/^0+$/.test(t)) {
		let r = Math.floor(Number(e));
		return Number.isFinite(r) ? String(r).padStart(t.length, "0") : n;
	}
	return n;
}
function sh(e) {
	if (typeof e != "string") return !1;
	let t = e.trim().charAt(0);
	if (t !== "{" && t !== "[") return !1;
	try {
		return JSON.parse(e), !1;
	} catch {
		return !0;
	}
}
function ch(e, t) {
	let n = e;
	for (; n;) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e && (e.get || e.set)) return {
			owner: n,
			desc: e
		};
		n = Object.getPrototypeOf(n);
	}
	return null;
}
function lh(e) {
	let t = ch(e.prototype, "props");
	if (!t?.desc.set) return;
	let { owner: n, desc: r } = t, i = n;
	if (Object.prototype.hasOwnProperty.call(i, qm)) return;
	i[qm] = !0;
	let a = r.set;
	Object.defineProperty(n, "props", {
		...r,
		set(e) {
			sh(e) ? e != this._props && (this._props = e, this.publisher && this.publisher.get() != e && this.publisher.set(e), this.requestUpdate()) : a.call(this, e);
		}
	});
}
function uh(e) {
	lh(e);
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, Gm)) return;
	t[Gm] = !0, Object.prototype.hasOwnProperty.call(t, "format") || Object.defineProperty(t, "format", {
		configurable: !0,
		get() {
			return this[Km] ?? this.getAttribute("format") ?? "";
		},
		set(e) {
			let t = e == null ? void 0 : String(e);
			t !== this[Km] && (this[Km] = t, this.requestUpdate());
		}
	});
	let n = t.render;
	t.render = function() {
		let e = this.getAttribute("format") ?? this[Km] ?? "", t = this.props;
		return !e || typeof t == "object" || t === void 0 ? n.call(this) : f`${oh(t, e)}<slot name="prefix"></slot><slot></slot
      ><slot name="suffix"></slot>`;
	};
}
function dh(e, t, n) {
	let r = t.includes(e);
	if (n === "pointerdown") return !r;
	if (n !== "click") return !1;
	let i = e.querySelector(":scope > [slot=\"content\"]"), a = i ? t.indexOf(i) : -1;
	if (a === -1) return !1;
	for (let e = 0; e <= a; e++) {
		let n = t[e];
		if (!(n instanceof Element)) continue;
		let r = n.getAttribute("data-on-select");
		if (r === "keep") return !1;
		if (r) return !0;
	}
	return !0;
}
function fh(e) {
	let t = e.prototype, n = t._handleClosePop;
	if (!n || t.__sonicNestedPop) return;
	t.__sonicNestedPop = !0;
	let r = (t) => {
		let n = e.pops;
		if (!n) return;
		let r = t.composedPath();
		for (let e of [...n]) e.open && dh(e, r, t.type) && e.hide?.();
	};
	t._handleClosePop = r, e.pops && e.pops.size > 0 && typeof document < "u" && (document.removeEventListener("pointerdown", n), document.removeEventListener("click", n), document.addEventListener("pointerdown", r), document.addEventListener("click", r));
}
var ph = Symbol.for("creative-stack.compat.states"), mh = Symbol("guardedStateAssign");
function hh(e, t) {
	if (e === t) return !0;
	let n = (e) => e == null || typeof e != "object" && typeof e != "function";
	return !n(e) || !n(t) || e == null || t == null ? !1 : String(e) === String(t);
}
function gh(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return /new Date\(\)[\s\S]{0,4}\.getTime\(\)|Date\.now\(\)/.test(t);
}
var _h = /* @__PURE__ */ new WeakMap(), vh = 0;
function yh(e) {
	let t = _h.get(e);
	return t === void 0 && (t = ++vh, _h.set(e, t)), t;
}
function bh(e) {
	let t = e.onStateAssign;
	if (typeof t != "function" || t[mh]) return;
	let n = ((n) => {
		hh(e.state, n) || t(n);
	});
	n[mh] = !0, e.onStateAssign = n;
	let r = e.statePublisher;
	e.statePath && r && e.isConnected && (r.offAssign(t), r.onAssign(n, !1));
}
function xh() {
	let e = this.state;
	(!Array.isArray(e) && A.isObject(e) || e == null) && (e = "");
	let t = this.handleStates(e);
	if (t.length > 0) return f`${t}`;
	let n = [];
	for (let t of this.templatePartsList) {
		let r = t.getAttribute(this.templateValueAttribute), i = e;
		if (this.inverted && (i = r, r = e), r == "" && (r = this.inverted ? ".*?" : "^$"), new RegExp(r).test(i + "")) n.push(t), t.removeAttribute("mode");
		else {
			let e = new j(r);
			e.names.length > 0 && e.match(i) && (t.setAttribute("mode", "patternMatching"), n.push(t));
		}
	}
	let r = String(e);
	return f`${O(n, (e) => yh(e) + "" + r, (t) => {
		if (t?.hasAttribute("dataProviderExpression")) {
			let n = t.getAttribute("dataProviderExpression"), r = "", i = e, a = t.getAttribute(this.templateValueAttribute);
			if (this.inverted && (i = a, a = e), a == "" && (a = this.inverted ? "*" : "^$"), t.getAttribute("mode") == "patternMatching") {
				let e = new j(a);
				r = new j(n).stringify(e.match(i));
			} else {
				let e = new RegExp(a), t = (i + "").match(e);
				t && (r = t.shift()?.replace(e, n));
			}
			return f`<div style="display:contents" dataProvider="${r}">
          ${k(t)}
        </div>`;
		}
		return k(t);
	})}`;
}
function Sh(e) {
	let t = e.prototype;
	Object.prototype.hasOwnProperty.call(t, ph) || (t[ph] = !0, gh(t.render) && (t.render = function() {
		return bh(this), xh.call(this);
	}));
}
var Ch = Symbol.for("creative-stack.compat.fill");
function wh(e, t, n) {
	if (typeof e[t] == "function" && typeof n != "function") return !0;
	for (let n = e; n; n = Object.getPrototypeOf(n)) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e) return !!e.get && !e.set;
	}
	return !1;
}
function Th(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return t.includes("_templateFillListeners_") && !/["']function["']/.test(t);
}
function Eh(e) {
	let t = e;
	return !t || typeof t != "object" ? !1 : Object.prototype.hasOwnProperty.call(t, Ch) ? !0 : !Th(t.startTemplateFilling) || !Th(t._publishTemplateFilling_) ? !1 : (t[Ch] = !0, t.startTemplateFilling = function(e) {
		if (this._templateFillListeners_.add(e), typeof this._value_ != "object") return;
		let t = this._value_;
		for (let n in t) {
			let r = n, i = t[n];
			e.propertyMap && e.propertyMap[n] && (r = e.propertyMap[n]), wh(e, r, i) || e[n] !== void 0 && e[n] !== i && (e[r] = i);
		}
	}, t._publishTemplateFilling_ = function(e, t) {
		this._templateFillListeners_.forEach((n) => {
			let r = Object.getOwnPropertyDescriptor(n, e);
			if (r && !r.set && !r.writable) return;
			let i = n.propertyMap && n.propertyMap[e] ? n.propertyMap[e] : e;
			wh(n, i, t) || n[i] !== void 0 && n[i] !== t && (n[i] = t);
		});
	}, !0);
}
var Dh = Symbol.for("creative-stack.compat.subscriber");
function Oh(e) {
	let t = e.prototype;
	if (typeof t.startPublisher != "function" || Object.prototype.hasOwnProperty.call(t, Dh)) return;
	t[Dh] = !0;
	let n = t.startPublisher;
	t.startPublisher = function() {
		return this.publisher && typeof this.publisher == "object" && Eh(Object.getPrototypeOf(this.publisher)), n.call(this);
	};
}
var kh = [
	"sonic-subscriber",
	"sonic-value",
	"sonic-states",
	"sonic-list",
	"sonic-if"
], Ah = d`
  @media (prefers-reduced-motion: no-preference) {
    progress::-webkit-progress-value {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
    progress::-moz-progress-bar {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
  }
`;
function jh(e) {
	return (Array.isArray(e) ? e.flat(Infinity) : [e]).some((e) => {
		if (e === Ah) return !0;
		let t = "";
		try {
			t = typeof e?.cssText == "string" ? e.cssText : typeof CSSStyleSheet < "u" && e instanceof CSSStyleSheet ? [...e.cssRules].map((e) => e.cssText).join("\n") : "";
		} catch {}
		return /(-webkit-progress-value|-moz-progress-bar)[^{]*\{[^}]*transition/.test(t);
	});
}
var Mh = Symbol.for("creative-stack.compat.progress");
function Nh(e, t = "sonic-progress") {
	let n = e;
	if (!Object.prototype.hasOwnProperty.call(n, Mh) && (n[Mh] = !0, Array.isArray(n.elementStyles) && !jh(n.elementStyles) && (n.elementStyles.push(Ah), typeof document < "u" && typeof document.querySelectorAll == "function"))) for (let e of document.querySelectorAll(t)) {
		let t = e.shadowRoot, n = Ah.styleSheet;
		if (t) {
			if (n && "adoptedStyleSheets" in t) t.adoptedStyleSheets.includes(n) || (t.adoptedStyleSheets = [...t.adoptedStyleSheets, n]);
			else if (!t.querySelector("style[data-progress-transition]")) {
				let e = document.createElement("style");
				e.setAttribute("data-progress-transition", ""), e.textContent = Ah.cssText, t.append(e);
			}
		}
	}
}
var Ph = !1;
function Fh() {
	if (Ph || typeof customElements > "u") return;
	Ph = !0;
	let e = customElements.get("sonic-if");
	e ? ah(e) : customElements.whenDefined("sonic-if").then((e) => ah(e));
	let t = customElements.get("sonic-value");
	t ? uh(t) : customElements.whenDefined("sonic-value").then((e) => uh(e));
	let n = customElements.get("sonic-pop");
	n ? fh(n) : customElements.whenDefined("sonic-pop").then((e) => fh(e)), Eh(g.prototype);
	for (let e of kh) {
		let t = customElements.get(e);
		t ? Oh(t) : customElements.whenDefined(e).then((e) => Oh(e));
	}
	let r = customElements.get("sonic-states");
	r ? Sh(r) : customElements.whenDefined("sonic-states").then((e) => Sh(e));
	let i = customElements.get("sonic-progress");
	i ? Nh(i) : customElements.whenDefined("sonic-progress").then((e) => Nh(e));
}
Fh();
// src/addons/grbl/gcode-view.ts
var Ih = "sonic-gcode-view", Lh = /([GXYSMFIJR])([+-]?(?:\d+\.?\d*|\.\d+))/g, Rh = 15e5;
function zh(e, t = 1e3, n = 3e3) {
	let r = 4096, i = new Float32Array(r * 4), a = new Uint16Array(r), o = new Int8Array(r), s = new Uint32Array(r), c = new Float64Array(r), l = 0, u = 1e3, d = ["#141414"], f = 0, p = 0, m = 0, h = 0, g = 0, _ = !0, v = 0, y = 0, b = !1, x = Infinity, S = Infinity, C = -Infinity, w = -Infinity, T = Infinity, E = Infinity, D = -Infinity, O = -Infinity, k = () => {
		r *= 2;
		let e = new Float32Array(r * 4);
		e.set(i), i = e;
		let t = new Uint16Array(r);
		t.set(a), a = t;
		let n = new Int8Array(r);
		n.set(o), o = n;
		let l = new Uint32Array(r);
		l.set(s), s = l;
		let u = new Float64Array(r);
		u.set(c), c = u;
	};
	for (let A of e) {
		let e = String(A);
		if (e.startsWith(";op ")) {
			let t = e.slice(4).trim().toLowerCase();
			if (/^#[0-9a-f]{6}$/.test(t)) {
				let e = t === "#ffffff" ? "#141414" : t, n = d.indexOf(e);
				n < 0 && (n = d.push(e) - 1), f = n;
			}
			continue;
		}
		let j = Ee(e);
		if (!j || j === "%") continue;
		let M = m++, ee = null, N = null, te = null, ne = null, re = null;
		Lh.lastIndex = 0;
		for (let e = Lh.exec(j); e; e = Lh.exec(j)) {
			let t = Number(e[2]);
			e[1] === "G" ? t >= 0 && t <= 3 ? v = t : t === 90 ? _ = !0 : t === 91 && (_ = !1) : e[1] === "M" ? t === 3 || t === 4 ? b = !0 : t === 5 && (b = !1) : e[1] === "S" ? y = t : e[1] === "F" && t > 0 ? u = t : e[1] === "X" ? ee = t : e[1] === "Y" ? N = t : e[1] === "I" ? te = t : e[1] === "J" ? ne = t : e[1] === "R" && (re = t);
		}
		let ie = (v === 2 || v === 3) && (te !== null || ne !== null || re !== null);
		if (ee === null && N === null && !ie) continue;
		let ae = ee === null ? h : _ ? ee : h + ee, oe = N === null ? g : _ ? N : g + N, se = v !== 0 && b && y > 0, ce = se ? Math.min(3, Math.floor(y / Math.max(1, t) * 4)) : -1, P = Math.max(1, v === 0 ? n : u) / 60, le = ie ? ke(h, g, ae, oe, v === 2, {
			i: te,
			j: ne,
			r: re
		}) : [[ae, oe]], ue = h, de = g;
		for (let [e, t] of le) p < Rh && (e !== ue || t !== de) && (p >= r && k(), i[p * 4] = ue, i[p * 4 + 1] = de, i[p * 4 + 2] = e, i[p * 4 + 3] = t, a[p] = f, o[p] = ce, s[p] = M, l += Math.hypot(e - ue, t - de) / P, c[p] = l, p++, se && (x = Math.min(x, ue, e), C = Math.max(C, ue, e), S = Math.min(S, de, t), w = Math.max(w, de, t)), v !== 0 && (T = Math.min(T, ue, e), D = Math.max(D, ue, e), E = Math.min(E, de, t), O = Math.max(O, de, t))), ue = e, de = t;
		h = ae, g = oe;
	}
	let A = Number.isFinite(x) ? {
		x,
		y: S,
		w: C - x,
		h: w - S
	} : Number.isFinite(T) ? {
		x: T,
		y: E,
		w: D - T,
		h: O - E
	} : null;
	return {
		xy: i,
		color: a,
		level: o,
		line: s,
		tEnd: c,
		total: l,
		count: p,
		colors: d,
		bbox: A,
		lines: m
	};
}
function Bh(e, t = 72) {
	let n = t / Math.max(1e-6, e), r = 10 ** Math.floor(Math.log10(n)), i = n / r, a = i <= 1 ? 1 : i <= 2 ? 2 : i <= 5 ? 5 : 10, o = a * r;
	return {
		major: o,
		minor: o / (a === 2 ? 4 : 5)
	};
}
var Vh = [
	1,
	2,
	5,
	10,
	25,
	50,
	100
];
function Hh(e) {
	let t = Math.max(0, Math.round(e));
	return t < 60 ? `${t} s` : t < 3600 ? `${Math.floor(t / 60)} min ${String(t % 60).padStart(2, "0")} s` : `${Math.floor(t / 3600)} h ${String(Math.floor(t % 3600 / 60)).padStart(2, "0")} min`;
}
var Uh = class extends u {
	constructor(...e) {
		super(...e), this.source = "", this.machine = "", this.bed = "", this.stateFrom = "", this.control = "", this.target = "", this.dragJob = !1, this.showTravel = !1, this.beamMm = .1, this.gestures = "auto", this.outDataProvider = "", this.ariaLabelText = "Parcours du laser, en millimètres", this.player = !1, this.rapid = 3e3, this.canvas = null, this.readout = null, this.ro = null, this.w = 0, this.h = 0, this.dpr = 1, this.view = {
			x: 0,
			y: 0,
			zoom: 2,
			rotation: 0
		}, this.fitted = !1, this.prog = null, this.progSeq = -1, this.paths = null, this.live = {
			upTo: null,
			travel: null,
			beamMm: null,
			player: null
		}, this.simT = null, this.playing = !1, this.rate = 10, this.lastTick = 0, this.lastBuild = 0, this.simPublished = 0, this.machineState = {
			pos: null,
			wco: [0, 0],
			area: null,
			running: !1,
			line: null
		}, this.pointer = null, this.coop = !1, this.raf = 0, this.poll = null, this.offs = [], this.counters = /* @__PURE__ */ new Map(), this.drag = null, this.lastClick = 0, this.seq = 0, this.lastOut = "", this.gestureCtl = new ol({
			view: () => this.view,
			setView: (e) => {
				this.view = {
					...e,
					rotation: 0
				}, this.schedule();
			},
			size: () => ({
				w: this.w,
				h: this.h
			}),
			zoomRange: () => [.05, 400],
			fit: () => this.fit()
		}), this.onDown = (e) => {
			let t = this.local(e);
			this.canvas?.setPointerCapture?.(e.pointerId);
			let n = performance.now();
			e.pointerType === "mouse" && n - this.lastClick < 320 ? (this.lastClick = 0, this.fit()) : (this.lastClick = n, this.gestureCtl.count === 0 && e.button === 0 && this.onJob(t) && !this.machineState.running ? (this.drag = {
				id: e.pointerId,
				sx: t.x,
				sy: t.y,
				dx: 0,
				dy: 0
			}, this.gestureCtl.down(e.pointerId, t, !1)) : this.gestureCtl.down(e.pointerId, t, !0) === "pinch" && (this.drag = null));
		}, this.onMove = (e) => {
			let t = this.local(e);
			if (this.pointer = this.toMm(t), this.drag && this.drag.id === e.pointerId && this.gestureCtl.count === 1) {
				let e = this.view.zoom >= 8 ? .1 : this.view.zoom >= 2 ? .5 : 1;
				this.drag.dx = Math.round((t.x - this.drag.sx) / this.view.zoom / e) * e, this.drag.dy = Math.round(-(t.y - this.drag.sy) / this.view.zoom / e) * e, this.schedule();
			} else this.gestureCtl.move(e.pointerId, t), this.schedule(), this.publishSoon();
		}, this.onUp = (e) => {
			let t = this.drag;
			if (t && t.id === e.pointerId) {
				if (this.drag = null, this.gestureCtl.up(e.pointerId), (t.dx || t.dy) && this.target) {
					let e = {
						dx: Math.round(t.dx * 100) / 100,
						dy: Math.round(t.dy * 100) / 100
					};
					ul(this.target, {
						type: "place",
						payload: e
					}), this.dispatchEvent(new CustomEvent("place", {
						detail: e,
						bubbles: !0,
						composed: !0
					}));
				}
				this.schedule();
			} else this.gestureCtl.up(e.pointerId), this.schedule();
		}, this.onLeave = (e) => {
			e.pointerType === "mouse" && (this.pointer = null, this.schedule(), this.publishSoon());
		}, this.onWheel = (e) => {
			Yc(this.coop, e) || (e.preventDefault(), this.gestureCtl.wheel(e, this.local(e)));
		}, this.onKey = (e) => {
			e.key !== "r" && e.key !== "R" && (e.key === " " && this.playerShown && e.target === this ? (e.preventDefault(), this.playing ? this.pause() : this.play()) : this.gestureCtl.key(e) && e.preventDefault());
		}, this.publishTimer = null;
	}
	static {
		this.styles = d`
    :host { display: block; position: relative; height: 320px; overflow: hidden; background: #fbfaf7; color: #1d1b18;
      font: 11px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace; touch-action: none; user-select: none; -webkit-user-select: none; outline: none; }
    canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; }
    .tools { position: absolute; right: 8px; top: 26px; display: flex; flex-direction: column; gap: 4px; }
    button { all: unset; box-sizing: border-box; width: 32px; height: 32px; display: grid; place-items: center; border-radius: 8px; cursor: pointer;
      background: rgb(255 255 255 / .92); color: #1d1b18; box-shadow: 0 0 0 1px rgb(0 0 0 / .14), 0 1px 3px rgb(0 0 0 / .12); font: 600 15px/1 system-ui, sans-serif; }
    button:focus-visible { box-shadow: 0 0 0 2px #2563eb; }
    button svg { width: 16px; height: 16px; }
    .readout { position: absolute; left: 26px; bottom: 6px; padding: 3px 7px; border-radius: 6px; background: rgb(255 255 255 / .92);
      box-shadow: 0 0 0 1px rgb(0 0 0 / .12); pointer-events: none; white-space: nowrap; font-variant-numeric: tabular-nums; }
    :host([no-controls]) .tools { display: none; }
    .player { position: absolute; left: 26px; right: 8px; bottom: 30px; display: flex; align-items: center; gap: 6px; padding: 5px 8px;
      border-radius: 10px; background: rgb(255 255 255 / .94); box-shadow: 0 0 0 1px rgb(0 0 0 / .14), 0 2px 8px rgb(0 0 0 / .12); }
    .player button { width: 30px; height: 30px; box-shadow: none; background: transparent; }
    .player button:hover { background: rgb(0 0 0 / .06); }
    .player button.rate { width: auto; padding: 0 8px; font: 600 12px/1 ui-monospace, Menlo, monospace; box-shadow: 0 0 0 1px rgb(0 0 0 / .16); }
    .player input { flex: 1; min-width: 60px; accent-color: #2563eb; margin: 0; }
    .player .time { font-variant-numeric: tabular-nums; white-space: nowrap; font: 11px/1 ui-monospace, Menlo, monospace; }
    @media (max-width: 420px) { .player .time .total { display: none; } }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.hasAttribute("tabindex") || (this.tabIndex = 0), this.hasAttribute("role") || this.setAttribute("role", "img"), this.poll = setInterval(() => this.checkSource(), 250);
	}
	disconnectedCallback() {
		this.poll && clearInterval(this.poll), this.poll = null, this.ro?.disconnect(), this.ro = null, this.offs.forEach((e) => e()), this.offs = [], cancelAnimationFrame(this.raf), this.raf = 0, super.disconnectedCallback();
	}
	firstUpdated() {
		this.canvas = this.renderRoot.querySelector("canvas"), this.readout = this.renderRoot.querySelector(".readout");
		let e = this.canvas;
		typeof ResizeObserver < "u" && (this.ro = new ResizeObserver(() => this.resize()), this.ro.observe(this)), this.resize(), e.addEventListener("pointerdown", this.onDown), e.addEventListener("pointermove", this.onMove), e.addEventListener("pointerup", this.onUp), e.addEventListener("pointercancel", this.onUp), e.addEventListener("pointerleave", this.onLeave), e.addEventListener("wheel", this.onWheel, { passive: !1 }), this.addEventListener("keydown", this.onKey), this.coop = Jc(this, [e], Gc(this.gestures));
	}
	updated(e) {
		if (e.has("control") || e.has("stateFrom")) {
			if (this.offs.forEach((e) => e()), this.offs = [], this.control) {
				let e = (e) => this.readControl(e);
				e(se(v(this.control))), this.offs.push(P(this.control, e));
			}
			if (this.stateFrom) {
				let e = (e) => this.readMachine(e);
				e(se(v(this.stateFrom))), this.offs.push(P(this.stateFrom, e));
			}
		}
		e.has("source") && (this.progSeq = -1, this.checkSource()), e.has("gestures") && this.canvas && (this.coop = Jc(this, [this.canvas], Gc(this.gestures))), this.schedule();
	}
	byId(e) {
		if (!e.startsWith("#")) return null;
		let t = e.slice(1);
		return this.getRootNode().getElementById?.(t) ?? document.getElementById(t);
	}
	checkSource() {
		let e = this.byId(this.source);
		if (!Ke(e)) {
			this.prog && (this.prog = null, this.paths = null, this.progSeq = -1, this.publishState(), this.schedule());
			return;
		}
		if (e.gcodeSeq === this.progSeq) return;
		this.progSeq = e.gcodeSeq;
		let t = e.getGcode(), n = this.prog?.bbox ?? null;
		this.prog = t && t.length ? zh(t, 1e3, this.rapid > 0 ? this.rapid : 3e3) : null, this.simT !== null && this.prog && (this.simT = Math.min(this.simT, this.prog.total)), this.paths = null;
		let r = this.prog?.bbox, i = !n || r && (Math.abs(r.w - n.w) > .2 * Math.max(n.w, 1) || Math.abs(r.h - n.h) > .2 * Math.max(n.h, 1));
		r && (!this.fitted || i || !this.visible(r)) && this.fit(), this.publishState(), this.requestUpdate(), this.schedule();
	}
	readControl(e) {
		let t = e && typeof e == "object" ? e : {};
		for (let e of [
			"fit",
			"bed",
			"zoomIn",
			"zoomOut",
			"play",
			"pause",
			"rewind"
		]) {
			let n = t[e];
			if (n == null) continue;
			let r = JSON.stringify(n), i = this.counters.get(e);
			this.counters.set(e, r), i !== void 0 && i !== r && (e === "fit" ? this.fit() : e === "bed" ? this.fitBed() : e === "play" ? this.play() : e === "pause" ? this.pause() : e === "rewind" ? this.seek(0) : this.gestureCtl.zoomBy(e === "zoomIn" ? 1.6 : 1 / 1.6));
		}
		let n = Number(t.upTo), r = t.upTo === void 0 || t.upTo === null || t.upTo === "" || !Number.isFinite(n) ? null : Math.min(1, Math.max(0, n));
		r !== this.live.upTo && (r === null || r >= 1 ? this.playing || (this.simT = null) : this.prog && (this.simT = r * this.prog.total));
		let i = Number(t.rate);
		Number.isFinite(i) && i > 0 && (this.rate = Math.min(100, i)), this.live = {
			upTo: r,
			travel: typeof t.travel == "boolean" ? t.travel : null,
			beamMm: Number.isFinite(Number(t.beamMm)) && Number(t.beamMm) > 0 ? Number(t.beamMm) : null,
			player: typeof t.player == "boolean" ? t.player : null
		}, this.requestUpdate(), this.publishState(), this.schedule();
	}
	readMachine(e) {
		let t = e && typeof e == "object" ? e : {}, n = t.pos, r = t.mpos, i = t.area, a = t.job, o = t.connected === !0 && n && Number.isFinite(n.x) && Number.isFinite(n.y) ? [Number(n.x), Number(n.y)] : null, s = o && r && Number.isFinite(r.x) && Number.isFinite(r.y) ? [Number(r.x) - o[0], Number(r.y) - o[1]] : [0, 0];
		this.machineState = {
			pos: o,
			wco: s,
			area: i && Number(i.x) > 0 && Number(i.y) > 0 ? [Number(i.x), Number(i.y)] : null,
			running: !!a?.running,
			line: a && a.kind !== "frame" && Number.isFinite(Number(a.line)) ? Number(a.line) : null
		}, this.machineState.running && this.playing && (this.playing = !1), this.requestUpdate(), this.publishState(), this.schedule();
	}
	bedBox() {
		let e = null, t = this.bed.trim().split(/[\s×x,]+/).map(Number);
		if (t.length === 2 && t.every((e) => Number.isFinite(e) && e > 0) && (e = [t[0], t[1]]), e = e ?? this.machineState.area ?? Ge(this.machine)?.area ?? null, !e) return null;
		let [n, r] = this.machineState.wco;
		return {
			x: -n,
			y: -r,
			w: e[0],
			h: e[1]
		};
	}
	publishState() {
		let e = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		if (!e) return;
		let t = (e) => Math.round(e * 100) / 100, n = this.prog?.bbox, r = this.bedBox(), i = {
			status: this.prog ? "ready" : "empty",
			pointer: this.pointer ? {
				x: t(this.pointer.x),
				y: t(this.pointer.y)
			} : null,
			zoom: t(this.view.zoom),
			bbox: n ? {
				x: t(n.x),
				y: t(n.y),
				w: t(n.w),
				h: t(n.h)
			} : null,
			segments: this.prog?.count ?? 0,
			lines: this.prog?.lines ?? 0,
			bed: r ? {
				x: t(r.x),
				y: t(r.y),
				w: t(r.w),
				h: t(r.h)
			} : null,
			sim: {
				t: t(this.simT ?? this.prog?.total ?? 0),
				total: t(this.prog?.total ?? 0),
				playing: this.playing,
				rate: this.rate
			},
			seq: this.seq
		}, a = JSON.stringify(i);
		a !== this.lastOut && (this.lastOut = a, y(e, i));
	}
	toWorld(e) {
		return {
			x: e.x,
			y: -(e.y + e.h),
			w: e.w,
			h: e.h
		};
	}
	fitTo(e, t = .12) {
		if (!e || this.w < 48 || this.h < 48) return;
		let n = {
			...e,
			w: Math.max(e.w, 1),
			h: Math.max(e.h, 1)
		}, r = al(this.toWorld(n), this.w - 18, this.h - 18, 0, .05, 400, t);
		if (!r) return;
		let [i, a] = [(this.w - 18) / 2 + 18, (this.h - 18) / 2 + 18], o = r.zoom;
		this.view = {
			x: r.x - (i - this.w / 2) / o,
			y: r.y - (a - this.h / 2) / o,
			zoom: Qc(o, .05, 400),
			rotation: 0
		}, this.fitted = !0, this.schedule();
	}
	visible(e) {
		if (this.w < 48 || this.h < 48) return !0;
		let [t, n] = $c(this.view, 18, 18, this.w, this.h), [r, i] = $c(this.view, this.w, this.h, this.w, this.h);
		return e.x + e.w >= t && e.x <= r && e.y + e.h >= -i && e.y <= -n;
	}
	fit() {
		let e = this.prog?.bbox ?? null;
		e ? this.fitTo(e) : this.fitBed();
	}
	fitBed() {
		let e = this.bedBox(), t = this.prog?.bbox;
		if (!e) return this.fitTo(t ?? null);
		let n = Math.min(e.x, t?.x ?? e.x, 0), r = Math.min(e.y, t?.y ?? e.y, 0), i = Math.max(e.x + e.w, t ? t.x + t.w : 0, 0), a = Math.max(e.y + e.h, t ? t.y + t.h : 0, 0);
		this.fitTo({
			x: n,
			y: r,
			w: i - n,
			h: a - r
		}, .05);
	}
	resize() {
		let e = this.getBoundingClientRect(), t = Math.max(1, Math.round(e.width)), n = Math.max(1, Math.round(e.height)), r = Math.min(2, window.devicePixelRatio || 1);
		(t !== this.w || n !== this.h || r !== this.dpr) && ((this.w < 48 || this.h < 48) && (this.fitted = !1), this.w = t, this.h = n, this.dpr = r, this.canvas && (this.canvas.width = Math.round(t * r), this.canvas.height = Math.round(n * r)), this.fitted || this.fit(), this.schedule());
	}
	schedule() {
		this.raf || typeof requestAnimationFrame > "u" || (this.raf = requestAnimationFrame(() => {
			this.raf = 0, this.tick(), this.draw(), this.playing && this.schedule();
		}));
	}
	cutIndex() {
		let e = this.prog;
		if (!e || !e.count) return null;
		if (this.machineState.running && this.machineState.line !== null) {
			let t = this.machineState.line, n = 0, r = e.count;
			for (; n < r;) {
				let i = n + r >> 1;
				e.line[i] < t ? n = i + 1 : r = i;
			}
			return n;
		}
		return this.simT === null ? null : this.segmentAt(this.simT);
	}
	segmentAt(e) {
		let t = this.prog;
		if (!t) return 0;
		let n = 0, r = t.count;
		for (; n < r;) {
			let i = n + r >> 1;
			t.tEnd[i] <= e ? n = i + 1 : r = i;
		}
		return n;
	}
	simHead(e) {
		let t = this.prog;
		if (!t || !t.count) return null;
		let n = this.segmentAt(e);
		if (n >= t.count) return [t.xy[(t.count - 1) * 4 + 2], t.xy[(t.count - 1) * 4 + 3]];
		let r = n ? t.tEnd[n - 1] : 0, i = t.tEnd[n], a = i > r ? Math.min(1, Math.max(0, (e - r) / (i - r))) : 1, o = n * 4;
		return [t.xy[o] + (t.xy[o + 2] - t.xy[o]) * a, t.xy[o + 1] + (t.xy[o + 3] - t.xy[o + 1]) * a];
	}
	get playerShown() {
		return (this.live.player ?? this.player) && !!this.prog && this.prog.total > 0 && !this.machineState.running;
	}
	play() {
		let e = this.prog;
		e && e.total > 0 && ((this.simT === null || this.simT >= e.total) && (this.simT = 0), this.playing = !0, this.lastTick = performance.now(), this.afterSim(!0));
	}
	pause() {
		this.playing && (this.playing = !1, this.afterSim(!0));
	}
	seek(e) {
		let t = this.prog;
		t && (this.simT = Math.min(t.total, Math.max(0, e)), this.lastTick = performance.now(), this.afterSim(!0));
	}
	afterSim(e) {
		this.requestUpdate(), this.schedule();
		let t = performance.now();
		(e || t - this.simPublished > 250) && (this.simPublished = t, this.publishState());
	}
	tick() {
		let e = this.prog;
		if (!this.playing || !e) return;
		let t = performance.now(), n = Math.min(.25, (t - this.lastTick) / 1e3);
		this.lastTick = t, this.simT = Math.min(e.total, (this.simT ?? 0) + n * this.rate), this.simT >= e.total && (this.playing = !1), this.afterSim(!this.playing);
	}
	buildPaths(e) {
		let t = this.prog;
		if (!t || typeof Path2D > "u") {
			this.paths = null;
			return;
		}
		let n = e ?? -1;
		if (this.paths && this.paths.cut === n) return;
		let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = new Path2D(), o = (e) => `${t.colors[t.color[e]]}|${t.level[e]}`;
		for (let e = 0; e < t.count; e++) {
			let s = e * 4;
			if (t.level[e] < 0) {
				a.moveTo(t.xy[s], -t.xy[s + 1]), a.lineTo(t.xy[s + 2], -t.xy[s + 3]);
				continue;
			}
			let c = n >= 0 && e < n ? r : i, l = o(e), u = c.get(l);
			u || c.set(l, u = new Path2D()), u.moveTo(t.xy[s], -t.xy[s + 1]), u.lineTo(t.xy[s + 2], -t.xy[s + 3]);
		}
		this.paths = {
			done: r,
			rest: i,
			travel: a,
			cut: n
		};
	}
	draw() {
		let e = this.canvas, t = null;
		try {
			t = e?.getContext("2d") ?? null;
		} catch {
			t = null;
		}
		if (!e || !t) return;
		let { w: n, h: r, dpr: i } = this, a = this.view;
		t.setTransform(i, 0, 0, i, 0, 0), t.fillStyle = "#fbfaf7", t.fillRect(0, 0, n, r);
		let o = (e, t) => el(a, e, -t, n, r), s = this.bedBox();
		if (s) {
			let [e, n] = o(s.x, s.y + s.h), [r, i] = o(s.x + s.w, s.y);
			t.fillStyle = "#ffffff", t.fillRect(e, n, r - e, i - n), t.strokeStyle = "rgb(0 0 0 / .35)", t.lineWidth = 1, t.strokeRect(Math.round(e) + .5, Math.round(n) + .5, Math.round(r - e), Math.round(i - n));
		}
		let { major: c, minor: l } = Bh(a.zoom), [u, d] = $c(a, 0, 0, n, r), [f, p] = $c(a, n, r, n, r), m = u, h = f, g = -p, _ = -d, v = (e, i) => {
			if (!(e * a.zoom < 5)) {
				t.beginPath();
				for (let n = Math.ceil(m / e) * e; n <= h; n += e) {
					let e = Math.round(o(n, 0)[0]) + .5;
					t.moveTo(e, 0), t.lineTo(e, r);
				}
				for (let r = Math.ceil(g / e) * e; r <= _; r += e) {
					let e = Math.round(o(0, r)[1]) + .5;
					t.moveTo(0, e), t.lineTo(n, e);
				}
				t.strokeStyle = i, t.lineWidth = 1, t.stroke();
			}
		};
		v(l, "rgb(0 0 0 / .045)"), v(c, "rgb(0 0 0 / .11)");
		let [y, b] = o(0, 0);
		t.lineWidth = 1, t.strokeStyle = "rgb(225 29 72 / .55)", t.beginPath(), t.moveTo(0, Math.round(b) + .5), t.lineTo(n, Math.round(b) + .5), t.stroke(), t.strokeStyle = "rgb(22 163 74 / .6)", t.beginPath(), t.moveTo(Math.round(y) + .5, 0), t.lineTo(Math.round(y) + .5, r), t.stroke();
		let x = this.prog;
		if (x) {
			let e = this.cutIndex(), s = performance.now(), c = this.playing ? Math.min(250, Math.max(33, x.count / 2e3)) : 0;
			(!this.paths || s - this.lastBuild >= c) && (this.buildPaths(e), this.lastBuild = s);
			let l = this.paths;
			if (l) {
				let o = tl(a, n, r);
				t.setTransform(o[0] * i, o[1] * i, o[2] * i, o[3] * i, o[4] * i, o[5] * i);
				let s = this.live.beamMm ?? this.beamMm, c = 1 / a.zoom;
				t.lineCap = "round", t.lineJoin = "round", (this.live.travel ?? this.showTravel) && l.travel && (t.setLineDash([4 * c, 4 * c]), t.lineWidth = c, t.strokeStyle = "rgb(37 99 235 / .45)", t.stroke(l.travel), t.setLineDash([])), t.lineWidth = Math.max(c, s > 0 ? s : c);
				let u = (e, n) => {
					for (let [r, i] of e) {
						let [e, a] = r.split("|");
						t.globalAlpha = (.35 + Number(a) * .21) * (n ? .28 : 1), t.strokeStyle = e, t.stroke(i);
					}
				};
				u(l.rest, e !== null), u(l.done, !1), t.globalAlpha = 1, t.setTransform(i, 0, 0, i, 0, 0);
			}
			let u = x.bbox;
			if (u) {
				let e = this.drag, i = u.x + (e?.dx ?? 0), a = u.y + (e?.dy ?? 0), [s, c] = o(i, a + u.h), [l, d] = o(i + u.w, a);
				t.setLineDash([5, 4]), t.strokeStyle = e ? "rgb(37 99 235 / .9)" : "rgb(29 27 24 / .55)", t.lineWidth = 1, t.strokeRect(Math.round(s) - .5, Math.round(c) - .5, Math.round(l - s) + 1, Math.round(d - c) + 1), t.setLineDash([]), t.font = "600 11px ui-monospace, Menlo, monospace", t.fillStyle = "#1d1b18";
				let f = `${I(Math.round(u.w * 10) / 10)} × ${I(Math.round(u.h * 10) / 10)} mm`, p = t.measureText(f).width, m = Math.min(n - p - 8, Math.max(22, (s + l) / 2 - p / 2)), h = c - 8 > 30 ? c - 8 : d + 16;
				if (t.fillStyle = "rgb(255 255 255 / .9)", t.fillRect(m - 4, h - 11, p + 8, 15), t.fillStyle = "#1d1b18", t.fillText(f, m, h), e) {
					let e = `X ${I(Math.round(i * 10) / 10)}  Y ${I(Math.round(a * 10) / 10)}`;
					t.fillStyle = "rgb(37 99 235)", t.fillText(e, Math.max(22, s), Math.min(r - 26, d + 16));
				}
			}
			if (this.simT !== null && !this.machineState.running) {
				let e = this.simHead(this.simT);
				e && this.head(t, ...o(e[0], e[1]), "#2563eb");
			}
		}
		t.fillStyle = "#1d1b18", t.beginPath(), t.arc(y, b, 3.5, 0, Math.PI * 2), t.fill();
		let S = this.machineState.pos;
		S && this.head(t, ...o(S[0], S[1]), this.machineState.running ? "#e11d48" : "#c2410c"), this.rulers(t, c, l, o, m, h, g, _), this.updateReadout();
	}
	head(e, t, n, r) {
		e.strokeStyle = r, e.lineWidth = 1.5, e.beginPath(), e.arc(t, n, 7, 0, Math.PI * 2), e.moveTo(t - 12, n), e.lineTo(t - 3, n), e.moveTo(t + 3, n), e.lineTo(t + 12, n), e.moveTo(t, n - 12), e.lineTo(t, n - 3), e.moveTo(t, n + 3), e.lineTo(t, n + 12), e.stroke(), e.fillStyle = r, e.beginPath(), e.arc(t, n, 1.8, 0, Math.PI * 2), e.fill();
	}
	rulers(e, t, n, r, i, a, o, s) {
		let { w: c, h: l } = this;
		e.fillStyle = "rgb(244 241 234 / .96)", e.fillRect(0, 0, c, 18), e.fillRect(0, 0, 18, l), e.strokeStyle = "rgb(0 0 0 / .25)", e.lineWidth = 1, e.beginPath(), e.moveTo(0, 18.5), e.lineTo(c, 18.5), e.moveTo(18.5, 0), e.lineTo(18.5, l), e.stroke(), e.font = "10px ui-monospace, Menlo, monospace", e.fillStyle = "#4a463f", e.textBaseline = "middle";
		let u = (e) => I(Math.round(e * 1e3) / 1e3);
		e.beginPath();
		for (let o = Math.ceil(i / n) * n; o <= a; o += n) {
			let n = Math.round(r(o, 0)[0]) + .5;
			if (n < 18) continue;
			let i = Math.abs(o / t - Math.round(o / t)) < 1e-6;
			e.moveTo(n, 18), e.lineTo(n, 18 - (i ? 8 : 4)), i && e.fillText(u(o), n + 3, 6);
		}
		for (let i = Math.ceil(o / n) * n; i <= s; i += n) {
			let n = Math.round(r(0, i)[1]) + .5;
			if (n < 18) continue;
			let a = Math.abs(i / t - Math.round(i / t)) < 1e-6;
			e.moveTo(18, n), e.lineTo(18 - (a ? 8 : 4), n), a && (e.save(), e.translate(7, n - 3), e.rotate(-Math.PI / 2), e.fillText(u(i), 0, 0), e.restore());
		}
		if (e.stroke(), this.pointer) {
			let [t, n] = r(this.pointer.x, this.pointer.y);
			e.fillStyle = "#2563eb", e.fillRect(t - .5, 0, 1.5, 18), e.fillRect(0, n - .5, 18, 1.5);
		}
		e.fillStyle = "rgb(244 241 234)", e.fillRect(0, 0, 18, 18), e.fillStyle = "#4a463f", e.fillText("mm", 1, 9), e.textBaseline = "alphabetic";
	}
	updateReadout() {
		let e = this.readout;
		if (!e) return;
		let t = this.pointer, n = this.view.zoom, r = n >= 1 ? `${I(Math.round(n * 10) / 10)} px/mm` : `1 px = ${I(Math.round(1 / n * 100) / 100)} mm`;
		e.textContent = t ? `X ${t.x.toFixed(2)}  Y ${t.y.toFixed(2)} mm · ${r}` : r;
	}
	local(e) {
		let t = this.getBoundingClientRect();
		return {
			x: e.clientX - t.left,
			y: e.clientY - t.top
		};
	}
	toMm(e) {
		let [t, n] = $c(this.view, e.x, e.y, this.w, this.h);
		return {
			x: t,
			y: -n
		};
	}
	onJob(e) {
		let t = this.prog?.bbox;
		if (!t || !this.dragJob || !this.target) return !1;
		let n = this.toMm(e), r = 6 / this.view.zoom;
		return n.x >= t.x - r && n.x <= t.x + t.w + r && n.y >= t.y - r && n.y <= t.y + t.h + r;
	}
	publishSoon() {
		this.publishTimer ||= setTimeout(() => {
			this.publishTimer = null, this.publishState();
		}, 100);
	}
	render() {
		let e = (e) => f`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${e}></path></svg>`;
		return f`<canvas aria-hidden="true"></canvas>
      <div class="tools">
        <button type="button" aria-label="Zoomer" title="Zoomer (+)" @click=${() => this.gestureCtl.zoomBy(1.6)}>${e("M12 5v14M5 12h14")}</button>
        <button type="button" aria-label="Dézoomer" title="Dézoomer (−)" @click=${() => this.gestureCtl.zoomBy(1 / 1.6)}>${e("M5 12h14")}</button>
        <button type="button" aria-label="Voir tout le travail" title="Voir le travail (0)" @click=${() => this.fit()}>${e("M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5")}</button>
        <button type="button" aria-label="Voir le plateau" title="Voir tout le plateau" @click=${() => this.fitBed()}>${e("M3 5h18v14H3zM3 10h18M8 5v14")}</button>
      </div>
      <div class="readout" aria-live="off"></div>
      ${this.playerShown ? this.renderPlayer(e) : null}`;
	}
	renderPlayer(e) {
		let t = this.prog, n = this.simT ?? t.total, r = Vh[(Vh.indexOf(this.rate) + 1) % Vh.length] ?? Vh[0];
		return f`<div class="player" role="group" aria-label="Lecture de la simulation" @pointerdown=${(e) => e.stopPropagation()}>
      <button type="button" aria-label=${this.playing ? "Pause" : "Lire la simulation"} title=${this.playing ? "Pause (espace)" : "Lire (espace)"}
        @click=${() => this.playing ? this.pause() : this.play()}>
        ${this.playing ? e("M8 5v14M16 5v14") : e("M7 4l13 8-13 8z")}
      </button>
      <button type="button" aria-label="Revenir au début" title="Revenir au début" @click=${() => this.seek(0)}>${e("M6 5v14M19 5l-10 7 10 7z")}</button>
      <input type="range" min="0" max=${t.total} step="any" .value=${String(n)} aria-label="Avancement de la simulation"
        aria-valuetext=${`${Hh(n)} sur ${Hh(t.total)}`}
        @input=${(e) => this.seek(Number(e.target.value))} />
      <span class="time">${Hh(n)}<span class="total"> / ${Hh(t.total)}</span></span>
      <button type="button" class="rate" aria-label=${`Vitesse de lecture ×${this.rate}, passer à ×${r}`} title="Vitesse de lecture"
        @click=${() => {
			this.rate = r, this.afterSim(!0);
		}}>×${this.rate}</button>
    </div>`;
	}
};
F([s({ type: String })], Uh.prototype, "source", void 0), F([s({ type: String })], Uh.prototype, "machine", void 0), F([s({ type: String })], Uh.prototype, "bed", void 0), F([s({
	type: String,
	attribute: "state-from"
})], Uh.prototype, "stateFrom", void 0), F([s({ type: String })], Uh.prototype, "control", void 0), F([s({ type: String })], Uh.prototype, "target", void 0), F([s({
	type: Boolean,
	attribute: "drag-job"
})], Uh.prototype, "dragJob", void 0), F([s({
	type: Boolean,
	attribute: "show-travel"
})], Uh.prototype, "showTravel", void 0), F([s({
	type: Number,
	attribute: "beam-mm"
})], Uh.prototype, "beamMm", void 0), F([s({ type: String })], Uh.prototype, "gestures", void 0), F([s({
	type: String,
	attribute: "out-data-provider"
})], Uh.prototype, "outDataProvider", void 0), F([s({
	type: String,
	attribute: "aria-label",
	reflect: !0
})], Uh.prototype, "ariaLabelText", void 0), F([s({ type: Boolean })], Uh.prototype, "player", void 0), F([s({ type: Number })], Uh.prototype, "rapid", void 0), Uh = F([o(Ih)], Uh);
// src/addons/grbl/formats/geom.ts
var Wh = [
	1,
	0,
	0,
	1,
	0,
	0
], Gh = (e, t) => [
	e[0] * t[0] + e[1] * t[2],
	e[0] * t[1] + e[1] * t[3],
	e[2] * t[0] + e[3] * t[2],
	e[2] * t[1] + e[3] * t[3],
	e[4] * t[0] + e[5] * t[2] + t[4],
	e[4] * t[1] + e[5] * t[3] + t[5]
], Kh = (e, t) => [
	1,
	0,
	0,
	1,
	e,
	t
], qh = (e, t = e) => [
	e,
	0,
	0,
	t,
	0,
	0
], Jh = (e) => {
	let t = e * Math.PI / 180, n = Math.cos(t), r = Math.sin(t);
	return [
		n,
		r,
		-r,
		n,
		0,
		0
	];
}, Yh = (e, t, n) => [e[0] * t + e[2] * n + e[4], e[1] * t + e[3] * n + e[5]], Xh = (e) => e.every(Number.isFinite), Z = class {
	constructor() {
		this.segs = [], this.cx = 0, this.cy = 0, this.sx = 0, this.sy = 0, this.open = !1;
	}
	get current() {
		return this.open || this.segs.length ? [this.cx, this.cy] : null;
	}
	moveTo(e, t) {
		if (!Number.isFinite(e) || !Number.isFinite(t)) return;
		let n = this.segs[this.segs.length - 1];
		n && n.t === "M" && this.segs.pop(), this.segs.push({
			t: "M",
			x: e,
			y: t
		}), this.cx = this.sx = e, this.cy = this.sy = t, this.open = !0;
	}
	lineTo(e, t) {
		if (Number.isFinite(e) && Number.isFinite(t)) {
			if (!this.open) return this.moveTo(e, t);
			this.segs.push({
				t: "L",
				x: e,
				y: t
			}), this.cx = e, this.cy = t;
		}
	}
	curveTo(e, t, n, r, i, a) {
		[
			e,
			t,
			n,
			r,
			i,
			a
		].every(Number.isFinite) && (this.open || this.moveTo(this.cx, this.cy), this.segs.push({
			t: "C",
			x1: e,
			y1: t,
			x2: n,
			y2: r,
			x: i,
			y: a
		}), this.cx = i, this.cy = a);
	}
	close() {
		if (!this.open) return;
		let e = this.segs[this.segs.length - 1];
		e && e.t !== "Z" && e.t !== "M" && this.segs.push({ t: "Z" }), this.cx = this.sx, this.cy = this.sy;
	}
	get empty() {
		return !this.segs.some((e) => e.t === "L" || e.t === "C");
	}
	clear() {
		this.segs = [], this.open = !1;
	}
	take() {
		let e = this.segs;
		return this.segs = [], this.open = !1, e;
	}
};
function Zh(e, t, n, r, i, a, o = Wh, s = 0) {
	let c = a - i, l = Math.max(1, Math.ceil(Math.abs(c) / (Math.PI / 2) - 1e-9)), u = c / l, d = 4 / 3 * Math.tan(u / 4), f = Math.cos(s), p = Math.sin(s), m = (i, a = 0, s = 0) => {
		let c = n * Math.cos(i) + a, l = r * Math.sin(i) + s;
		return Yh(o, e + c * f - l * p, t + c * p + l * f);
	}, h = [];
	for (let e = 0; e < l; e++) {
		let t = i + e * u, a = t + u, o = m(t, -d * n * Math.sin(t), d * r * Math.cos(t)), s = m(a, d * n * Math.sin(a), -d * r * Math.cos(a)), c = m(a);
		h.push([
			o[0],
			o[1],
			s[0],
			s[1],
			c[0],
			c[1]
		]);
	}
	return {
		start: m(i),
		curves: h
	};
}
function Qh(e, t, n, r, i, a, o, s = Wh, c = 0, l = !1) {
	let { start: u, curves: d } = Zh(t, n, r, i, a, o, s, c);
	l || !e.current ? e.moveTo(u[0], u[1]) : e.lineTo(u[0], u[1]);
	for (let t of d) e.curveTo(...t);
}
function $h(e, t, n, r, i, a, o) {
	if (!a || Math.abs(a) < 1e-9) {
		let t = Yh(o, r, i);
		e.lineTo(t[0], t[1]);
		return;
	}
	let s = 4 * Math.atan(a), c = r - t, l = i - n, u = Math.hypot(c, l);
	if (u < 1e-12) return;
	let d = u / (2 * Math.sin(Math.abs(s) / 2)), f = (t + r) / 2, p = (n + i) / 2, m = Math.sqrt(Math.max(0, d * d - (u / 2) ** 2)), h = (a > 0 ? 1 : -1) * (Math.abs(s) > Math.PI ? -1 : 1), g = f - h * m * l / u, _ = p + h * m * c / u, v = Math.atan2(n - _, t - g), { curves: y } = Zh(g, _, d, d, v, v + s, o);
	for (let t of y) e.curveTo(...t);
}
function eg(e, t, n) {
	let r = (e) => Math.round(Math.min(1, Math.max(0, Number.isFinite(e) ? e : 0)) * 255).toString(16).padStart(2, "0");
	return `#${r(e)}${r(t)}${r(n)}`;
}
var tg = (e, t, n, r) => eg((1 - e) * (1 - r), (1 - t) * (1 - r), (1 - n) * (1 - r)), ng = (e) => {
	let t = (Math.round(e * 1e3) / 1e3).toString();
	return t === "-0" ? "0" : t;
}, rg = 2e5;
function ig(e, t) {
	let n = t.unitMm, r = Infinity, i = Infinity, a = -Infinity, o = -Infinity, s = (e, t) => {
		e < r && (r = e), e > a && (a = e), t < i && (i = t), t > o && (o = t);
	}, c = e.filter((e) => e.segs.some((e) => e.t === "L" || e.t === "C") && (e.stroke || e.fill));
	if (!c.length) return null;
	for (let e of c) for (let t of e.segs) t.t !== "Z" && s(t.x, t.y);
	let l = {
		x: r,
		y: i,
		w: a - r,
		h: o - i
	}, u = t.page;
	if (u && u.w > 0 && u.h > 0) {
		let e = Math.max(u.w, u.h) * .01;
		r >= u.x - e && i >= u.y - e && a <= u.x + u.w + e && o <= u.y + u.h + e && (l = u);
	}
	let d = (e) => t.yUp ? l.y + l.h - e : e - l.y, f = (e) => e - l.x, p = /* @__PURE__ */ new Set(), m = [];
	for (let e of c) {
		let t = "";
		for (let r of e.segs) r.t === "Z" ? t += "Z" : r.t === "C" ? t += `C${ng(f(r.x1) * n)} ${ng(d(r.y1) * n)} ${ng(f(r.x2) * n)} ${ng(d(r.y2) * n)} ${ng(f(r.x) * n)} ${ng(d(r.y) * n)}` : t += `${r.t}${ng(f(r.x) * n)} ${ng(d(r.y) * n)}`;
		let r = e.fill ?? "none", i = e.stroke ?? "none";
		e.fill && p.add(e.fill), e.stroke && p.add(e.stroke), m.push(`<path d="${t}" fill="${r}"${e.fill && e.evenOdd ? " fill-rule=\"evenodd\"" : ""} stroke="${i}"${e.stroke ? " stroke-width=\"0.1\"" : ""}/>`);
	}
	let h = Math.max(l.w * n, .001), g = Math.max(l.h * n, .001);
	return {
		svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${ng(h)}mm" height="${ng(g)}mm" viewBox="0 0 ${ng(h)} ${ng(g)}">${m.join("")}</svg>`,
		widthMm: Math.round(h * 100) / 100,
		heightMm: Math.round(g * 100) / 100,
		shapes: c.length,
		colors: [...p]
	};
}
var ag = class {
	constructor() {
		this.counts = {};
	}
	add(e, t = 1) {
		this.counts[e] = (this.counts[e] ?? 0) + t;
	}
}, og = {
	0: 1,
	1: 25.4,
	2: 304.8,
	3: 1609344,
	4: 1,
	5: 10,
	6: 1e3,
	7: 1e6,
	8: 254e-7,
	9: .0254,
	10: 914.4,
	11: 1e-7,
	12: 1e-6,
	13: .001,
	14: 100
};
function sg(e) {
	let t = {
		1: "#ff0000",
		2: "#ffff00",
		3: "#00ff00",
		4: "#00ffff",
		5: "#0000ff",
		6: "#ff00ff",
		7: "#000000",
		8: "#808080",
		9: "#c0c0c0"
	};
	if (t[e]) return t[e];
	if (e >= 250 && e <= 255) {
		let t = [
			51,
			80,
			105,
			130,
			190,
			255
		][e - 250];
		return e === 255 ? "#000000" : "#" + t.toString(16).padStart(2, "0").repeat(3);
	}
	if (e >= 10 && e <= 249) {
		let t = Math.floor((e - 10) / 10) * 15, n = (e - 10) % 10, r = [
			1,
			.8,
			.6,
			.5,
			.3
		][n >> 1], i = r * (n % 2 ? .5 : 1), a = i * (1 - Math.abs(t / 60 % 2 - 1)), o = r - i, [s, c, l] = t < 60 ? [
			i,
			a,
			0
		] : t < 120 ? [
			a,
			i,
			0
		] : t < 180 ? [
			0,
			i,
			a
		] : t < 240 ? [
			0,
			a,
			i
		] : t < 300 ? [
			a,
			0,
			i
		] : [
			i,
			0,
			a
		], u = (e) => Math.round((e + o) * 255).toString(16).padStart(2, "0");
		return `#${u(s)}${u(c)}${u(l)}`;
	}
	return "#000000";
}
function cg(e) {
	let t = e.split(/\r\n|\r|\n/), n = [];
	for (let e = 0; e + 1 < t.length; e += 2) {
		let r = parseInt(t[e].trim(), 10);
		Number.isFinite(r) ? n.push([r, t[e + 1].trim()]) : --e;
	}
	return n;
}
var Q = (e, t, n = 0) => {
	for (let [r, i] of e.pairs) if (r === t) {
		let e = parseFloat(i);
		return Number.isFinite(e) ? e : n;
	}
	return n;
}, lg = (e, t) => {
	for (let [n, r] of e.pairs) if (n === t) return r;
	return null;
}, ug = (e, t) => e.pairs.filter(([e]) => e === t).map(([, e]) => parseFloat(e));
function dg(e) {
	if (/^AutoCAD Binary DXF/.test(e)) throw Error("DXF binaire non pris en charge : l'enregistrer en DXF ASCII");
	let t = cg(e), n = new ag(), r = [], i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = [], s = 4, c = "", l = 0, u = () => {
		let e = {
			type: t[l][1],
			pairs: []
		};
		for (l++; l < t.length && t[l][0] !== 0;) e.pairs.push(t[l++]);
		return e;
	}, d = null, f = null, p = (e) => {
		d ? d.block.entities.push(e) : c === "ENTITIES" && o.push(e);
	};
	for (; l < t.length;) {
		let [e, n] = t[l];
		if (e !== 0) {
			if (c === "HEADER" && e === 9 && n === "$INSUNITS") {
				let e = t[l + 1];
				e && e[0] === 70 && (s = parseInt(e[1], 10));
			}
			l++;
			continue;
		}
		if (n === "SECTION") {
			let e = t[l + 1];
			c = e && e[0] === 2 ? e[1] : "", l += 2;
			continue;
		}
		if (n === "ENDSEC") {
			c = "", l++;
			continue;
		}
		if (n === "EOF") break;
		let r = u();
		if (c === "TABLES" && r.type === "LAYER") {
			let e = lg(r, 2) ?? "0", t = Q(r, 62, 7), n = lg(r, 420), a = Q(r, 70, 0);
			i.set(e, {
				color: n ? "#" + (parseInt(n, 10) & 16777215).toString(16).padStart(6, "0") : sg(Math.abs(t)),
				hidden: t < 0 || (a & 1) == 1 || lg(r, 290) === "0"
			});
		} else {
			if (c === "BLOCKS") {
				if (r.type === "BLOCK") {
					d = {
						name: lg(r, 2) ?? "",
						block: {
							bx: Q(r, 10),
							by: Q(r, 20),
							entities: []
						}
					};
					continue;
				}
				if (r.type === "ENDBLK") {
					d && a.set(d.name, d.block), d = null;
					continue;
				}
			}
			(c === "ENTITIES" || c === "BLOCKS") && (r.type === "POLYLINE" ? f = {
				head: r,
				vertices: []
			} : r.type === "VERTEX" && f ? f.vertices.push(r) : r.type === "SEQEND" && f ? (p({
				type: "POLYLINE",
				pairs: [...f.head.pairs, [-1, "VERTICES"]],
				vertices: f.vertices
			}), f = null) : p(r));
		}
	}
	og[s] || r.push(`unité $INSUNITS ${s} inconnue : millimètres supposés`);
	let m = og[s] ?? 1;
	s === 0 && r.push("unités non précisées dans le DXF : millimètres supposés");
	let h = [], g = (e) => i.get(lg(e, 8) ?? "0"), _ = (e, t) => {
		let n = lg(e, 420);
		if (n) {
			let e = "#" + (parseInt(n, 10) & 16777215).toString(16).padStart(6, "0");
			return e === "#ffffff" ? "#000000" : e;
		}
		let r = Q(e, 62, 256);
		return r === 0 ? t : r === 256 ? g(e)?.color ?? "#000000" : sg(Math.abs(r));
	}, v = (e, t, r, i) => {
		if (h.length > 2e5) return;
		if (Q(e, 67, 0) === 1) return n.add("espace papier");
		if (g(e)?.hidden) return n.add("calque éteint");
		let o = _(e, r), s = (e) => {
			e.empty || h.push({
				segs: e.take(),
				stroke: o
			});
		}, c = (e, n) => Yh(t, e, n), l = Q(e, 230, 1) < 0 ? Gh(qh(-1, 1), t) : t;
		switch (e.type) {
			case "LINE": {
				let t = new Z();
				return t.moveTo(...Yh(l, Q(e, 10), Q(e, 20))), t.lineTo(...Yh(l, Q(e, 11), Q(e, 21))), s(t);
			}
			case "LWPOLYLINE": {
				let t = ug(e, 10), n = ug(e, 20), r = Array(t.length).fill(0), i = -1;
				for (let [t, n] of e.pairs) t === 10 ? i++ : t === 42 && i >= 0 && (r[i] = parseFloat(n) || 0);
				return s(fg(t, n, r, (Q(e, 70) & 1) == 1, l));
			}
			case "POLYLINE": {
				let t = Q(e, 70);
				if (t & 80) return n.add("maillage 3D");
				let r = (e.vertices ?? []).filter((e) => !(Q(e, 70) & 16));
				return s(fg(r.map((e) => Q(e, 10)), r.map((e) => Q(e, 20)), r.map((e) => Q(e, 42)), (t & 1) == 1, l));
			}
			case "CIRCLE": {
				let t = new Z(), n = Q(e, 40);
				return n > 0 ? (Qh(t, Q(e, 10), Q(e, 20), n, n, 0, 2 * Math.PI, l, 0, !0), t.close(), s(t)) : void 0;
			}
			case "ARC": {
				let t = new Z(), n = Q(e, 40), r = Q(e, 50) * Math.PI / 180, i = Q(e, 51) * Math.PI / 180;
				return i <= r && (i += 2 * Math.PI), n > 0 ? (Qh(t, Q(e, 10), Q(e, 20), n, n, r, i, l, 0, !0), s(t)) : void 0;
			}
			case "ELLIPSE": {
				let t = Q(e, 11), n = Q(e, 21), r = Math.hypot(t, n), i = r * Q(e, 40, 1);
				if (!(r > 0)) return;
				let a = Q(e, 41, 0), o = Q(e, 42, 2 * Math.PI);
				o <= a && (o += 2 * Math.PI);
				let c = new Z();
				return Qh(c, Q(e, 10), Q(e, 20), r, i, a, o, l, Math.atan2(n, t), !0), Math.abs(o - a - 2 * Math.PI) < 1e-6 && c.close(), s(c);
			}
			case "SPLINE": {
				let t = pg(e);
				if (t.length < 2) return n.add("spline vide");
				let r = new Z();
				r.moveTo(...Yh(l, t[0][0], t[0][1]));
				for (let e = 1; e < t.length; e++) r.lineTo(...Yh(l, t[e][0], t[e][1]));
				return Q(e, 70) & 1 && r.close(), s(r);
			}
			case "SOLID":
			case "TRACE":
			case "3DFACE": {
				let t = [
					[Q(e, 10), Q(e, 20)],
					[Q(e, 11), Q(e, 21)],
					[Q(e, 12), Q(e, 22)],
					[Q(e, 13, NaN), Q(e, 23, NaN)]
				], n = e.type === "3DFACE" ? [
					0,
					1,
					2,
					3
				] : [
					0,
					1,
					3,
					2
				], r = new Z(), i = !0;
				for (let e of n) {
					let n = t[e];
					Number.isFinite(n[0]) && (i ? r.moveTo(...c(n[0], n[1])) : r.lineTo(...c(n[0], n[1])), i = !1);
				}
				if (r.close(), r.empty) return;
				h.push(e.type === "3DFACE" ? {
					segs: r.take(),
					stroke: o
				} : {
					segs: r.take(),
					fill: o
				});
				return;
			}
			case "HATCH": {
				let t = mg(e, l, n);
				t.empty || h.push({
					segs: t.take(),
					fill: o,
					evenOdd: !0
				});
				return;
			}
			case "INSERT": {
				let t = a.get(lg(e, 2) ?? "");
				if (!t) return n.add("bloc introuvable");
				if (i > 12) return n.add("blocs trop imbriqués");
				let o = Q(e, 41, 1), s = Q(e, 42, 1), c = Q(e, 50, 0), u = Math.max(1, Math.min(200, Q(e, 70, 1))), d = Math.max(1, Math.min(200, Q(e, 71, 1))), f = Q(e, 44, 0), p = Q(e, 45, 0), m = _(e, r);
				for (let n = 0; n < d; n++) for (let r = 0; r < u; r++) {
					let a = Gh(Gh(Gh(Gh(Kh(-t.bx, -t.by), qh(o, s)), Gh(Kh(r * f, n * p), Jh(c))), Kh(Q(e, 10), Q(e, 20))), l);
					for (let e of t.entities) v(e, a, m, i + 1);
				}
				return;
			}
			case "TEXT":
			case "MTEXT":
			case "ATTRIB":
			case "ATTDEF": return n.add("texte");
			case "DIMENSION":
			case "LEADER":
			case "MLEADER": return n.add("cote");
			case "IMAGE":
			case "WIPEOUT": return n.add("image");
			case "POINT": return n.add("point");
			case "VIEWPORT": return;
			default: return n.add(e.type.toLowerCase());
		}
	};
	for (let e of o) v(e, Wh, "#000000", 0);
	return h.length > 2e5 && r.push(`dessin tronqué à ${rg} formes`), {
		shapes: h,
		unitMm: m,
		skipped: n.counts,
		issues: r,
		layers: [...i].filter(([, e]) => !e.hidden).map(([e, t]) => ({
			name: e,
			color: t.color
		}))
	};
}
function fg(e, t, n, r, i) {
	let a = new Z(), o = Math.min(e.length, t.length);
	if (o < 2) return a;
	a.moveTo(...Yh(i, e[0], t[0]));
	let s = r ? o : o - 1;
	for (let r = 0; r < s; r++) {
		let s = (r + 1) % o;
		$h(a, e[r], t[r], e[s], t[s], n[r] || 0, i);
	}
	return r && a.close(), a;
}
function pg(e) {
	let t = Math.max(1, Q(e, 71, 3)), n = ug(e, 40), r = ug(e, 41), i = ug(e, 10), a = ug(e, 20), o = i.map((e, t) => [e, a[t] ?? 0]);
	if (o.length < 2) {
		let t = ug(e, 11), n = ug(e, 21);
		return t.map((e, t) => [e, n[t] ?? 0]);
	}
	let s = n;
	if (s.length !== o.length + t + 1) {
		s = [];
		for (let e = 0; e <= t; e++) s.push(0);
		for (let e = 1; e < o.length - t; e++) s.push(e);
		for (let e = 0; e <= t; e++) s.push(Math.max(1, o.length - t));
	}
	let c = r.length === o.length ? r : o.map(() => 1), l = s[t], u = s[s.length - t - 1], d = Math.min(4e3, Math.max(16, o.length * 12)), f = [];
	for (let e = 0; e <= d; e++) {
		let n = e === d ? u - 1e-9 * (u - l) : l + (u - l) * e / d, r = t;
		for (; r < o.length - 1 && s[r + 1] <= n;) r++;
		let i = [];
		for (let e = 0; e <= t; e++) {
			let n = o[r - t + e], a = c[r - t + e] || 1;
			i.push([
				n[0] * a,
				n[1] * a,
				a
			]);
		}
		for (let e = 1; e <= t; e++) for (let a = t; a >= e; a--) {
			let o = r - t + a, c = s[o + t - e + 1] - s[o], l = c ? (n - s[o]) / c : 0;
			i[a] = [
				(1 - l) * i[a - 1][0] + l * i[a][0],
				(1 - l) * i[a - 1][1] + l * i[a][1],
				(1 - l) * i[a - 1][2] + l * i[a][2]
			];
		}
		let [a, p, m] = i[t];
		m && f.push([a / m, p / m]);
	}
	return f;
}
function mg(e, t, n) {
	let r = new Z(), i = e.pairs, a = i.findIndex(([e]) => e === 91);
	if (a < 0) return r;
	let o = parseInt(i[a][1], 10) || 0;
	a++;
	let s = (e) => {
		for (; a < i.length && i[a][0] !== e;) a++;
		return a < i.length ? parseFloat(i[a++][1]) : 0;
	};
	for (let e = 0; e < o && a < i.length; e++) if (s(92) & 2) {
		let e = s(72);
		s(73);
		let n = s(93), i = [], a = [], o = [];
		for (let t = 0; t < n; t++) i.push(s(10)), a.push(s(20)), o.push(e ? s(42) : 0);
		let c = fg(i, a, o, !0, t);
		r.segs.push(...c.segs);
	} else {
		let e = s(93), i = new Z();
		for (let r = 0; r < e; r++) {
			let e = s(72);
			if (e === 1) {
				let e = Yh(t, s(10), s(20)), n = Yh(t, s(11), s(21));
				i.current ? i.lineTo(e[0], e[1]) : i.moveTo(e[0], e[1]), i.lineTo(n[0], n[1]);
			} else if (e === 2 || e === 3) {
				let n = s(10), r = s(20), a, o, c = 0;
				if (e === 2) a = o = s(40);
				else {
					let e = s(11), t = s(21);
					a = Math.hypot(e, t), o = a * s(40), c = Math.atan2(t, e);
				}
				let l = s(50) * Math.PI / 180, u = s(51) * Math.PI / 180, d = s(73), f = d ? l : -l, p = d ? u : -u;
				if (d) for (; p <= f;) p += 2 * Math.PI;
				else for (; p >= f;) p -= 2 * Math.PI;
				Qh(i, n, r, a, o, f, p, t, c);
			} else n.add("bord de hachure en spline");
		}
		i.close(), r.segs.push(...i.segs);
	}
	return r;
}
// src/addons/grbl/formats/hpgl.ts
var hg = [
	"#000000",
	"#000000",
	"#ff0000",
	"#00a000",
	"#d0a000",
	"#0000ff",
	"#ff00ff",
	"#00c0c0",
	"#ff8000"
], gg = (e) => hg[e] ?? hg[1 + (e - 1) % 8];
function _g(e) {
	let t = new ag(), n = [], r = [], i = 0, a = 0, o = !1, s = !1, c = 1, l = new Z(), u = [
		0,
		0,
		1e4,
		1e4
	], d = null, f = (e, t) => {
		if (!d) return [e, t];
		let [n, r, i, a] = d;
		return [u[0] + (e - n) * (u[2] - u[0]) / (r - n || 1), u[1] + (t - i) * (u[3] - u[1]) / (a - i || 1)];
	}, p = () => {
		!l.empty && r.length < 2e5 ? r.push({
			segs: l.take(),
			stroke: gg(c)
		}) : l.clear(), l = new Z();
	}, m = (e, t) => {
		o ? (l.current || l.moveTo(i, a), l.lineTo(e, t)) : p(), i = e, a = t;
	}, h = (e) => {
		for (let t = 0; t + 1 < e.length; t += 2) if (s) m(i + e[t], a + e[t + 1]);
		else {
			let [n, r] = f(e[t], e[t + 1]);
			m(n, r);
		}
	}, g = e.replace(/\x1b[.%][^A-Za-z]*[A-Za-z]/g, ""), _ = 0, v = g.length, y = 0;
	for (; _ < v;) {
		let e = g[_];
		if (!/[A-Za-z]/.test(e)) {
			_++;
			continue;
		}
		let b = g.substr(_, 2).toUpperCase();
		if (_ += 2, b === "LB") {
			let e = g.indexOf("", _);
			_ = e < 0 ? v : e + 1, t.add("texte");
			continue;
		}
		if (b === "PE") {
			let e = g.indexOf(";", _), t = g.slice(_, e < 0 ? v : e);
			_ = e < 0 ? v : e + 1, vg(t, {
				up: () => {
					o = !1, p();
				},
				down: () => {
					o = !0;
				},
				rel: (e, t) => m(i + e, a + t),
				abs: (e, t) => m(e, t),
				pen: (e) => {
					p(), c = e;
				}
			});
			continue;
		}
		let x = _;
		for (; x < v && !/[A-Za-z;]/.test(g[x]);) x++;
		let S = g.slice(_, x).split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite);
		if (_ = x < v && g[x] === ";" ? x + 1 : x, ++y > 5e6) {
			n.push("fichier trop long : lecture arrêtée");
			break;
		}
		switch (b) {
			case "IN":
			case "DF":
				p(), o = !1, s = !1, d = null, u = [
					0,
					0,
					1e4,
					1e4
				];
				break;
			case "IP":
				S.length >= 4 && (u = S.slice(0, 4));
				break;
			case "SC":
				d = S.length >= 4 ? S.slice(0, 4) : null;
				break;
			case "PU":
				o = !1, p(), h(S);
				break;
			case "PD":
				o = !0, h(S);
				break;
			case "PA":
				s = !1, h(S);
				break;
			case "PR":
				s = !0, h(S);
				break;
			case "SP":
				p(), c = Math.max(0, Math.round(S[0] ?? 0));
				break;
			case "CI": {
				let e = Math.abs(S[0] ?? 0);
				if (!e) break;
				p();
				let t = new Z();
				Qh(t, i, a, e, e, 0, 2 * Math.PI, void 0, 0, !0), t.close(), r.push({
					segs: t.take(),
					stroke: gg(c)
				});
				break;
			}
			case "AA":
			case "AR": {
				if (S.length < 3) break;
				let [e, t] = b === "AR" ? [i + S[0], a + S[1]] : f(S[0], S[1]), n = S[2] * Math.PI / 180, r = Math.hypot(i - e, a - t), s = Math.atan2(a - t, i - e);
				o && (l.current || l.moveTo(i, a), Qh(l, e, t, r, r, s, s + n)), i = e + r * Math.cos(s + n), a = t + r * Math.sin(s + n);
				break;
			}
			case "EA":
			case "ER":
			case "RA":
			case "RR": {
				if (S.length < 2) break;
				let [e, t] = b === "EA" || b === "RA" ? f(S[0], S[1]) : [i + S[0], a + S[1]], n = new Z();
				n.moveTo(i, a), n.lineTo(e, a), n.lineTo(e, t), n.lineTo(i, t), n.close(), r.push(b[0] === "R" ? {
					segs: n.take(),
					fill: gg(c)
				} : {
					segs: n.take(),
					stroke: gg(c)
				});
				break;
			}
			case "WG":
			case "EW":
			case "PM":
			case "FP":
			case "EP": t.add("remplissage HP-GL/2");
		}
	}
	return p(), {
		shapes: r,
		unitMm: .025,
		skipped: t.counts,
		issues: n
	};
}
function vg(e, t) {
	let n = 64, r = 0, i = 0, a = () => {
		let t = 0, a = 1;
		for (; i < e.length;) {
			let r = e.charCodeAt(i++);
			if (n === 64) {
				if (r >= 63 && r <= 126) {
					t += (r - 63) * a, a *= 64;
					continue;
				}
				if (r >= 191 && r <= 254) {
					t += (r - 191) * a;
					break;
				}
			} else {
				if (r >= 63 && r <= 94) {
					t += (r - 63) * a, a *= 32;
					continue;
				}
				if (r >= 95 && r <= 126) {
					t += (r - 95) * a;
					break;
				}
			}
			return null;
		}
		return (t & 1 ? -1 : 1) * Math.floor(t / 2) / 2 ** r;
	}, o = !1, s = !1;
	for (; i < e.length;) {
		let c = e[i];
		if (c === "<") {
			i++, s = !0, t.up();
			continue;
		}
		if (c === ">") {
			i++, r = a() ?? 0;
			continue;
		}
		if (c === "=") {
			i++, o = !0;
			continue;
		}
		if (c === "7") {
			i++, n = 32;
			continue;
		}
		if (c === ":") {
			i++, t.pen(a() ?? 1);
			continue;
		}
		let l = a(), u = a();
		if (l === null || u === null) break;
		s || t.down(), o ? t.abs(l, u) : t.rel(l, u), o = !1, s && (s = !1, t.down());
	}
}
// src/addons/grbl/formats/lightburn.ts
var yg = /* @__PURE__ */ "#000000.#0000ff.#ff0000.#00e000.#d0d000.#ff8000.#00e0e0.#ff00ff.#b4b4b4.#0000a0.#a00000.#00a000.#a0a000.#c08000.#00a0ff.#a000a0.#808080.#7d87b9.#bb7784.#4a6fe3.#d33f6a.#8cd78c.#f0b98d.#f6c4e1.#fa9ed4.#500a78.#b45a00.#004754.#86fa88.#ffdb66".split("."), bg = (e) => yg[(e % 30 + 30) % 30], xg = (e, t) => {
	if (!e) return null;
	for (let n of Array.from(e.children)) if (n.tagName === t) return n.getAttribute("Value") ?? n.textContent;
	return e.getAttribute(t);
}, Sg = (e, t, n) => {
	let r = Number(xg(e, t));
	return Number.isFinite(r) && xg(e, t) !== null ? r : n;
};
function Cg(e) {
	let t = (Array.from(e.children).find((e) => e.tagName === "XForm")?.textContent ?? "").trim().split(/\s+/).map(Number);
	return t.length === 6 && t.every(Number.isFinite) ? t : Wh;
}
function wg(e) {
	if (typeof DOMParser > "u") throw Error("lecture XML indisponible");
	let t = new DOMParser().parseFromString(e, "application/xml"), n = t.documentElement;
	if (!n || n.tagName !== "LightBurnProject" || t.getElementsByTagName("parsererror").length) throw Error("projet LightBurn illisible");
	let r = new ag(), i = [], a = [];
	for (let e of Array.from(n.children).filter((e) => e.tagName === "CutSetting" || e.tagName === "CutSetting_Img")) {
		let t = Sg(e, "index", 0), n = e.getAttribute("type") ?? "Cut", r = e.tagName === "CutSetting_Img" || n === "Image" ? "image" : n === "Scan" ? "fill" : n === "Scan+Cut" ? "both" : n === "Offset" ? "fill" : "line";
		a.push({
			index: t,
			name: xg(e, "name") ?? `C${String(t).padStart(2, "0")}`,
			color: bg(t),
			mode: r,
			power: Sg(e, "maxPower", 20),
			speed: Sg(e, "speed", 100) * 60,
			passes: Math.max(1, Sg(e, "numPasses", 1)),
			interval: xg(e, "interval") === null ? null : Sg(e, "interval", .1),
			output: xg(e, "output") !== "0"
		});
	}
	let o = new Map(a.map((e) => [e.index, e])), s = [], c = (e, t, n) => {
		if (n > 32 || s.length > 2e5) return;
		let i = e.getAttribute("Type") ?? "", a = Gh(Cg(e), t), l = Number(e.getAttribute("CutIndex") ?? 0), u = o.get(l);
		if (e.getAttribute("Hidden") === "1") return r.add("forme masquée");
		if (u && !u.output) return r.add("calque sans sortie");
		let d = bg(l), f = u?.mode === "fill" || u?.mode === "both", p = (e, t) => {
			e.empty || s.push(t && f ? {
				segs: e.take(),
				fill: d,
				stroke: u?.mode === "both" ? d : null,
				evenOdd: !0
			} : {
				segs: e.take(),
				stroke: d
			});
		};
		switch (i) {
			case "Group": {
				let t = Array.from(e.children).find((e) => e.tagName === "Children");
				for (let e of Array.from(t?.children ?? [])) e.tagName === "Shape" && c(e, a, n + 1);
				return;
			}
			case "Rect": {
				let t = Number(e.getAttribute("W") ?? 0), n = Number(e.getAttribute("H") ?? 0), r = Math.min(Number(e.getAttribute("Cr") ?? 0), t / 2, n / 2), i = new Z(), o = (e, t) => Yh(a, e, t), s = -t / 2, c = -n / 2;
				return r > 0 ? (i.moveTo(...o(s + r, c)), i.lineTo(...o(s + t - r, c)), Qh(i, s + t - r, c + r, r, r, -Math.PI / 2, 0, a), i.lineTo(...o(s + t, c + n - r)), Qh(i, s + t - r, c + n - r, r, r, 0, Math.PI / 2, a), i.lineTo(...o(s + r, c + n)), Qh(i, s + r, c + n - r, r, r, Math.PI / 2, Math.PI, a), i.lineTo(...o(s, c + r)), Qh(i, s + r, c + r, r, r, Math.PI, 1.5 * Math.PI, a)) : (i.moveTo(...o(s, c)), i.lineTo(...o(s + t, c)), i.lineTo(...o(s + t, c + n)), i.lineTo(...o(s, c + n))), i.close(), p(i, !0);
			}
			case "Ellipse": {
				let t = Number(e.getAttribute("Rx") ?? 0), n = Number(e.getAttribute("Ry") ?? t);
				if (!(t > 0)) return;
				let r = new Z();
				return Qh(r, 0, 0, t, n, 0, 2 * Math.PI, a, 0, !0), r.close(), p(r, !0);
			}
			case "Polygon": {
				let t = Math.max(3, Number(e.getAttribute("N") ?? 6)), n = Number(e.getAttribute("Ry") ?? e.getAttribute("R") ?? 10), r = new Z();
				for (let e = 0; e < t; e++) {
					let i = Math.PI / 2 + 2 * Math.PI * e / t, o = Yh(a, n * Math.cos(i), n * Math.sin(i));
					e ? r.lineTo(...o) : r.moveTo(...o);
				}
				return r.close(), p(r, !0);
			}
			case "Path":
			case "Line": return Tg(e, a, p, r);
			case "Text": {
				let t = Array.from(e.children).find((e) => e.tagName === "BackupPath");
				return t ? Tg(t, Gh(Cg(t), a), p, r) : r.add("texte (sans tracé enregistré)");
			}
			case "Bitmap": return r.add("image");
			default: return r.add(i ? i.toLowerCase() : "forme inconnue");
		}
	};
	for (let e of Array.from(n.children)) e.tagName === "Shape" && c(e, Wh, 0);
	a.length || i.push("aucun calque de coupe : réglages à choisir par couleur");
	let l = new Set(s.flatMap((e) => [e.fill, e.stroke]).filter(Boolean)), u = a.filter((e) => l.has(e.color) && e.mode !== "image").map((e) => ({
		color: e.color,
		mode: e.mode,
		power: Math.round(e.power * 10) / 10,
		speed: Math.round(e.speed),
		passes: e.passes,
		interval: e.interval ?? .1,
		kerf: 0
	}));
	return u.sort((e, t) => Number(e.mode === "line") - Number(t.mode === "line")), {
		shapes: s,
		unitMm: 1,
		ops: u,
		layers: a,
		skipped: r.counts,
		issues: i
	};
}
function Tg(e, t, n, r) {
	let i = [], a = Array.from(e.children).find((e) => e.tagName === "VertList");
	if (a) {
		let e = /V\s*([-\d.eE+]+)\s+([-\d.eE+]+)((?:c[01][xy][-\d.eE+]+)*)/g, t;
		for (; t = e.exec(a.textContent ?? "");) {
			let e = {
				x: Number(t[1]),
				y: Number(t[2])
			}, n = t[3], r = (e) => {
				let t = RegExp(e + "([-\\d.eE+]+)").exec(n);
				return t ? Number(t[1]) : null;
			}, a = r("c0x"), o = r("c0y"), s = r("c1x"), c = r("c1y");
			a !== null && o !== null && (e.c0 = [a, o]), s !== null && c !== null && (e.c1 = [s, c]), i.push(e);
		}
	} else for (let t of Array.from(e.children)) if (t.tagName === "V") {
		let e = (e) => t.hasAttribute(e) ? Number(t.getAttribute(e)) : null, n = {
			x: e("vx") ?? 0,
			y: e("vy") ?? 0
		};
		e("c0x") !== null && (n.c0 = [e("c0x"), e("c0y") ?? 0]), e("c1x") !== null && (n.c1 = [e("c1x"), e("c1y") ?? 0]), i.push(n);
	}
	if (i.length < 2) return r.add("tracé vide");
	let o = [], s = Array.from(e.children).find((e) => e.tagName === "PrimList"), c = (s?.textContent ?? "").trim();
	if (/^Line(Closed|Open)?$/i.test(c) || !s && !Array.from(e.children).some((e) => e.tagName === "P")) {
		let t = /Closed/i.test(c) || !c && e.getAttribute("Type") !== "Line";
		for (let e = 0; e < i.length - 1; e++) o.push({
			t: "L",
			a: e,
			b: e + 1
		});
		t && o.push({
			t: "L",
			a: i.length - 1,
			b: 0
		});
	} else if (s) {
		let e = /([LB])\s*(\d+)\s+(\d+)/g, t;
		for (; t = e.exec(c);) o.push({
			t: t[1],
			a: Number(t[2]),
			b: Number(t[3])
		});
	} else for (let t of Array.from(e.children)) t.tagName === "P" && o.push({
		t: t.getAttribute("T") === "B" ? "B" : "L",
		a: Number(t.getAttribute("p0")),
		b: Number(t.getAttribute("p1"))
	});
	let l = new Z(), u = -1, d = -1, f = !0, p = (e, n) => Yh(t, e, n), m = () => {
		d >= 0 && u === d ? l.close() : d >= 0 && (f = !1);
	};
	for (let e of o) {
		let t = i[e.a], n = i[e.b];
		if (t && n) {
			if (e.a !== u && (m(), l.moveTo(...p(t.x, t.y)), d = e.a), e.t === "B") {
				let e = t.c0 ?? [t.x, t.y], r = n.c1 ?? [n.x, n.y];
				l.curveTo(...p(e[0], e[1]), ...p(r[0], r[1]), ...p(n.x, n.y));
			} else l.lineTo(...p(n.x, n.y));
			u = e.b;
		}
	}
	m(), n(l, f);
}
// src/addons/grbl/formats/pslex.ts
var Eg = (e) => !!e && typeof e == "object" && "name" in e, Dg = (e) => !!e && typeof e == "object" && "ref" in e, Og = (e) => !!e && typeof e == "object" && "dict" in e, kg = (e) => !!e && typeof e == "object" && "proc" in e, Ag = (e) => !!e && typeof e == "object" && "op" in e, jg = (e) => Eg(e) ? e.name : null, Mg = /* @__PURE__ */ new Set([
	0,
	9,
	10,
	12,
	13,
	32
]), Ng = /* @__PURE__ */ new Set([
	40,
	41,
	60,
	62,
	91,
	93,
	123,
	125,
	47,
	37
]), Pg = class {
	constructor(e, t = 0, n = e.length) {
		this.s = e, this.end = n, this.pos = t;
	}
	skipWs() {
		let e = this.s;
		for (; this.pos < this.end;) {
			let t = e.charCodeAt(this.pos);
			if (Mg.has(t)) this.pos++;
			else if (t === 37) for (; this.pos < this.end && e[this.pos] !== "\n" && e[this.pos] !== "\r";) this.pos++;
			else break;
		}
	}
	token() {
		this.skipWs();
		let e = this.s;
		if (this.pos >= this.end) return;
		let t = e[this.pos];
		if (t === "(") return this.literalString();
		if (t === "<") return e[this.pos + 1] === "<" ? (this.pos += 2, { op: "<<" }) : e[this.pos + 1] === "~" ? this.ascii85String() : this.hexString();
		if (t === ">" && e[this.pos + 1] === ">") return this.pos += 2, { op: ">>" };
		if (t === "[" || t === "]" || t === "{" || t === "}") return this.pos++, { op: t };
		if (t === "/") return this.pos++, e[this.pos] === "/" && this.pos++, {
			name: this.regular(),
			literal: !0
		};
		let n = this.regular();
		if (!n) return this.pos++, { op: t };
		let r = Number(n);
		if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(n) && Number.isFinite(r)) return r;
		if (/^\d+#[0-9a-zA-Z]+$/.test(n)) {
			let [e, t] = n.split("#"), r = parseInt(t, Number(e));
			if (Number.isFinite(r)) return r;
		}
		return n === "true" ? !0 : n === "false" ? !1 : n === "null" ? null : {
			name: n.replace(/#([0-9a-fA-F]{2})/g, (e, t) => String.fromCharCode(parseInt(t, 16))),
			literal: !1
		};
	}
	regular() {
		let e = this.s, t = this.pos;
		for (; this.pos < this.end;) {
			let t = e.charCodeAt(this.pos);
			if (Mg.has(t) || Ng.has(t)) break;
			this.pos++;
		}
		return e.slice(t, this.pos);
	}
	literalString() {
		let e = this.s;
		this.pos++;
		let t = 1, n = "";
		for (; this.pos < this.end;) {
			let r = e[this.pos++];
			if (r === "\\") {
				let t = e[this.pos++], r = {
					n: "\n",
					r: "\r",
					t: "	",
					b: "\b",
					f: "\f",
					"(": "(",
					")": ")",
					"\\": "\\"
				};
				if (t in r) n += r[t];
				else if (/[0-7]/.test(t)) {
					let r = t;
					for (; r.length < 3 && /[0-7]/.test(e[this.pos]);) r += e[this.pos++];
					n += String.fromCharCode(parseInt(r, 8) & 255);
				} else t === "\r" ? e[this.pos] === "\n" && this.pos++ : t !== "\n" && (n += t);
			} else if (r === "(") t++, n += r;
			else if (r === ")") {
				if (--t === 0) break;
				n += r;
			} else n += r;
		}
		return n;
	}
	hexString() {
		let e = this.s;
		this.pos++;
		let t = e.indexOf(">", this.pos), n = e.slice(this.pos, t < 0 ? this.end : t).replace(/[^0-9a-fA-F]/g, "");
		this.pos = t < 0 ? this.end : t + 1;
		let r = "";
		for (let e = 0; e < n.length; e += 2) r += String.fromCharCode(parseInt(n[e] + (n[e + 1] ?? "0"), 16));
		return r;
	}
	ascii85String() {
		let e = this.s.indexOf("~>", this.pos), t = this.s.slice(this.pos + 2, e < 0 ? this.end : e);
		return this.pos = e < 0 ? this.end : e + 2, Fg(t);
	}
};
function Fg(e) {
	let t = e.replace(/\s+/g, "").replace(/^<~/, "").replace(/~>$/, ""), n = "", r = [], i = (e, t) => {
		let r = 0;
		for (let t of e) r = r * 85 + t;
		let i = [
			r >>> 24 & 255,
			r >>> 16 & 255,
			r >>> 8 & 255,
			r & 255
		];
		for (let e = 0; e < t; e++) n += String.fromCharCode(i[e]);
	};
	for (let e of t) {
		if (e === "z" && !r.length) {
			n += "\0\0\0\0";
			continue;
		}
		let t = e.charCodeAt(0) - 33;
		t < 0 || t > 84 || (r.push(t), r.length === 5 && (i(r, 4), r = []));
	}
	if (r.length) {
		let e = r.length - 1;
		for (; r.length < 5;) r.push(84);
		i(r, e);
	}
	return n;
}
function Ig(e) {
	let t = "";
	for (let n = 0; n < e.length; n += 32768) t += String.fromCharCode.apply(null, Array.from(e.subarray(n, n + 32768)));
	return t;
}
function Lg(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n < e.length; n++) t[n] = e.charCodeAt(n) & 255;
	return t;
}
async function Rg(e, t = "deflate") {
	if (typeof DecompressionStream > "u") throw Error("décompression indisponible dans ce navigateur");
	let n = async (t) => {
		let n = new DecompressionStream(t), r = n.writable.getWriter();
		r.write(e).catch(() => {}), r.close().catch(() => {});
		let i = n.readable.getReader(), a = [], o = 0;
		try {
			for (;;) {
				let { done: e, value: t } = await i.read();
				if (e) break;
				if (a.push(t), o += t.length, o > 2e8) throw Error("flux décompressé trop gros");
			}
		} catch (e) {
			if (!o) throw e;
		}
		let s = new Uint8Array(o), c = 0;
		for (let e of a) s.set(e, c), c += e.length;
		return s;
	};
	try {
		return await n(t);
	} catch (e) {
		if (t === "deflate") return n("deflate-raw");
		throw e;
	}
}
// src/addons/grbl/formats/pdf.ts
var zg = class {
	constructor(e) {
		this.lex = e, this.back = [];
	}
	next() {
		return this.back.length ? this.back.pop() : this.lex.token();
	}
	unread(e) {
		this.back.push(e);
	}
	value(e = 0) {
		let t = this.next();
		if (!(t === void 0 || e > 64)) {
			if (typeof t == "number" && Number.isInteger(t) && t >= 0) {
				let e = this.next();
				if (typeof e == "number" && Number.isInteger(e)) {
					let n = this.next();
					if (Eg(n) && !n.literal && n.name === "R") return {
						ref: t,
						gen: e
					};
					this.unread(n);
				}
				return this.unread(e), t;
			}
			if (Ag(t)) {
				if (t.op === "[") {
					let t = [];
					for (;;) {
						let n = this.next();
						if (n === void 0 || Ag(n) && n.op === "]") break;
						this.unread(n);
						let r = this.value(e + 1);
						if (r === void 0) break;
						t.push(r);
					}
					return t;
				}
				if (t.op === "<<") {
					let t = /* @__PURE__ */ new Map();
					for (;;) {
						let n = this.next();
						if (n === void 0 || Ag(n) && n.op === ">>") break;
						let r = jg(n), i = this.value(e + 1);
						r !== null && i !== void 0 && t.set(r, i);
					}
					return { dict: t };
				}
			}
			return t;
		}
	}
}, Bg = class e {
	constructor(e) {
		this.objs = /* @__PURE__ */ new Map(), this.decoded = /* @__PURE__ */ new Map(), this.text = Ig(e);
	}
	static async open(t) {
		let n = new e(t);
		return n.scan(), await n.loadObjectStreams(), n;
	}
	scan() {
		let e = /(\d+)\s+(\d+)\s+obj\b/g, t = this.text, n;
		for (; n = e.exec(t);) {
			let r = Number(n[1]), i = new zg(new Pg(t, n.index + n[0].length)), a = i.value();
			if (a === void 0) continue;
			let o = null, s = i.next();
			if (Eg(s) && s.name === "stream" && Og(a)) {
				let n = i.lex.pos;
				t[n] === "\r" && n++, t[n] === "\n" && n++;
				let r = a.dict.get("Length");
				o = {
					dict: a,
					start: n,
					length: typeof r == "number" || Dg(r) ? r : null
				}, e.lastIndex = n;
			}
			this.objs.set(r, {
				value: a,
				stream: o
			});
		}
	}
	async loadObjectStreams() {
		for (let [e, t] of [...this.objs]) {
			if (!t.stream || jg(t.stream.dict.dict.get("Type")) !== "ObjStm") continue;
			let n = await this.streamData(e);
			if (!n) continue;
			let r = Ig(n), i = Number(this.resolve(t.stream.dict.dict.get("N")) ?? 0), a = Number(this.resolve(t.stream.dict.dict.get("First")) ?? 0), o = new Pg(r, 0, a), s = [];
			for (let e = 0; e < i; e++) {
				let e = o.token(), t = o.token();
				if (typeof e != "number" || typeof t != "number") break;
				s.push([e, t]);
			}
			for (let [e, t] of s) {
				if (this.objs.has(e)) continue;
				let n = new zg(new Pg(r, a + t)).value();
				n !== void 0 && this.objs.set(e, {
					value: n,
					stream: null
				});
			}
		}
	}
	get encrypted() {
		return /\/Encrypt\s*(\d+\s+\d+\s+R|<<)/.test(this.text.slice(-4096)) || [...this.objs.values()].some((e) => Og(e.value) && e.value.dict.has("Encrypt") && e.value.dict.has("Root"));
	}
	resolve(e, t = 0) {
		for (; Dg(e) && t++ < 32;) e = this.objs.get(e.ref)?.value;
		return e;
	}
	dict(e) {
		let t = this.resolve(e);
		return Og(t) ? t.dict : null;
	}
	async streamData(e) {
		if (this.decoded.has(e)) return this.decoded.get(e) ?? null;
		let t = this.objs.get(e);
		if (!t?.stream) return null;
		let n = this.text, r = this.resolve(t.stream.length ?? void 0), i = typeof r == "number" ? t.stream.start + r : -1;
		if (i < 0 || i > n.length || !/^\s*endstream/.test(n.slice(i, i + 32))) {
			let e = n.indexOf("endstream", t.stream.start);
			for (i = e < 0 ? n.length : e; i > t.stream.start && (n[i - 1] === "\n" || n[i - 1] === "\r");) i--;
			r = i - t.stream.start;
		}
		let a = Lg(n.slice(t.stream.start, i)), o = t.stream.dict.dict, s = [].concat(this.resolve(o.get("Filter")) ?? []).map((e) => jg(this.resolve(e))), c = [].concat(this.resolve(o.get("DecodeParms")) ?? []).map((e) => this.dict(e));
		for (let e = 0; e < s.length && a; e++) a = await Vg(s[e], a, c[e] ?? null, this);
		return this.decoded.set(e, a), a;
	}
	streamNum(e) {
		return Dg(e) && this.objs.get(e.ref)?.stream ? e.ref : null;
	}
	pages() {
		let e = null;
		for (let t of this.objs.values()) Og(t.value) && jg(t.value.dict.get("Type")) === "Catalog" && (e = t.value.dict);
		let t = [], n = /* @__PURE__ */ new Set(), r = (e, i, a) => {
			if (!e || n.has(e) || a > 32 || t.length > 5e3) return;
			n.add(e);
			let o = new Map(i);
			for (let t of [
				"MediaBox",
				"CropBox",
				"Resources",
				"Rotate"
			]) e.has(t) && o.set(t, e.get(t));
			let s = this.resolve(e.get("Kids"));
			if (Array.isArray(s)) for (let e of s) r(this.dict(e), o, a + 1);
			else if (jg(e.get("Type")) === "Page" || e.has("Contents")) {
				for (let [t, n] of o) e.has(t) || e.set(t, n);
				t.push(e);
			}
		};
		if (e && r(this.dict(e.get("Pages")), /* @__PURE__ */ new Map(), 0), !t.length) for (let e of this.objs.values()) Og(e.value) && jg(e.value.dict.get("Type")) === "Page" && t.push(e.value.dict);
		return t;
	}
};
async function Vg(e, t, n, r) {
	switch (e) {
		case "FlateDecode":
		case "Fl": return Hg(await Rg(t), n, r);
		case "LZWDecode":
		case "LZW": return Hg(Ug(t, Number(r.resolve(n?.get("EarlyChange")) ?? 1) !== 0), n, r);
		case "ASCIIHexDecode":
		case "AHx": {
			let e = Ig(t).replace(/[^0-9a-fA-F]/g, ""), n = new Uint8Array(Math.ceil(e.length / 2));
			for (let t = 0; t < n.length; t++) n[t] = parseInt(e.substr(t * 2, 2).padEnd(2, "0"), 16);
			return n;
		}
		case "ASCII85Decode":
		case "A85": return Lg(Fg(Ig(t)));
		case "RunLengthDecode":
		case "RL": {
			let e = [];
			for (let n = 0; n < t.length;) {
				let r = t[n++];
				if (r === 128) break;
				if (r < 128) for (let i = 0; i <= r && n < t.length; i++) e.push(t[n++]);
				else {
					let i = t[n++];
					for (let t = 0; t < 257 - r; t++) e.push(i);
				}
			}
			return Uint8Array.from(e);
		}
		default: return null;
	}
}
function Hg(e, t, n) {
	let r = Number(n.resolve(t?.get("Predictor")) ?? 1);
	if (r < 2) return e;
	let i = Number(n.resolve(t?.get("Colors")) ?? 1), a = Number(n.resolve(t?.get("BitsPerComponent")) ?? 8), o = Number(n.resolve(t?.get("Columns")) ?? 1), s = Math.max(1, Math.ceil(i * a / 8)), c = Math.ceil(i * a * o / 8);
	if (r === 2) {
		let t = e.slice();
		for (let e = 0; e * c < t.length; e++) for (let n = s; n < c; n++) t[e * c + n] = t[e * c + n] + t[e * c + n - s] & 255;
		return t;
	}
	let l = Math.floor(e.length / (c + 1)), u = new Uint8Array(l * c);
	for (let t = 0; t < l; t++) {
		let n = e[t * (c + 1)];
		for (let r = 0; r < c; r++) {
			let i = e[t * (c + 1) + 1 + r], a = r >= s ? u[t * c + r - s] : 0, o = t ? u[(t - 1) * c + r] : 0, l = t && r >= s ? u[(t - 1) * c + r - s] : 0, d = i;
			if (n === 1) d = i + a;
			else if (n === 2) d = i + o;
			else if (n === 3) d = i + (a + o >> 1);
			else if (n === 4) {
				let e = a + o - l, t = Math.abs(e - a), n = Math.abs(e - o), r = Math.abs(e - l);
				d = i + (t <= n && t <= r ? a : n <= r ? o : l);
			}
			u[t * c + r] = d & 255;
		}
	}
	return u;
}
function Ug(e, t = !0) {
	let n = [], r = [], i = () => {
		r = [];
		for (let e = 0; e < 256; e++) r.push([e]);
		r.push([], []);
	};
	i();
	let a = 9, o = 0, s = null, c = e.length * 8;
	for (; o + a <= c;) {
		let c = 0;
		for (let t = 0; t < a; t++) {
			let n = e[o + t >> 3] >> 7 - (o + t & 7) & 1;
			c = c << 1 | n;
		}
		if (o += a, c === 256) {
			i(), a = 9, s = null;
			continue;
		}
		if (c === 257) break;
		let l;
		if (c < r.length) l = r[c];
		else if (s) l = [...s, s[0]];
		else break;
		for (let e of l) n.push(e);
		if (s && r.push([...s, l[0]]), s = l, r.length + +!!t >= 1 << a && a < 12 && a++, n.length > 2e8) break;
	}
	return Uint8Array.from(n);
}
var Wg = "#000000";
function Gg(e, t) {
	return e === "Separation" ? eg(1 - (t[0] ?? 1), 1 - (t[0] ?? 1), 1 - (t[0] ?? 1)) : t.length === 1 || e === "DeviceGray" || e === "CalGray" ? eg(t[0], t[0], t[0]) : t.length === 3 ? eg(t[0], t[1], t[2]) : t.length === 4 ? tg(t[0], t[1], t[2], t[3]) : Wg;
}
async function Kg(e, t = 1) {
	let n = await Bg.open(e), r = new ag(), i = [];
	if (n.encrypted) throw Error("PDF protégé (chiffré) : l'enregistrer sans protection");
	let a = n.pages();
	if (!a.length) throw Error("aucune page trouvée dans ce PDF");
	let o = Math.min(Math.max(1, Math.round(t)), a.length) - 1;
	a.length > 1 && i.push(`page ${o + 1} sur ${a.length}`);
	let s = a[o], c = n.resolve(s.get("CropBox")) ?? n.resolve(s.get("MediaBox")), [l, u, d, f] = Array.isArray(c) ? c.map((e) => Number(n.resolve(e))) : [
		0,
		0,
		612,
		792
	], p = {
		x: Math.min(l, d),
		y: Math.min(u, f),
		w: Math.abs(d - l),
		h: Math.abs(f - u)
	};
	Number(n.resolve(s.get("Rotate")) ?? 0) % 360 && i.push("rotation de page ignorée");
	let m = [], h = n.resolve(s.get("Contents")), g = [];
	for (let e of Array.isArray(h) ? h : [s.get("Contents")]) {
		let t = n.streamNum(e);
		t !== null && g.push(t);
	}
	let _ = "";
	for (let e of g) {
		let t = await n.streamData(e);
		t ? _ += Ig(t) + "\n" : r.add("flux illisible");
	}
	return await qg(n, _, n.dict(s.get("Resources")), {
		ctm: Wh,
		fill: Wg,
		stroke: Wg,
		fillSpace: "DeviceGray",
		strokeSpace: "DeviceGray"
	}, m, r, 0), m.length > 2e5 && i.push(`dessin tronqué à ${rg} formes`), {
		shapes: m,
		unitMm: 25.4 / 72,
		page: p,
		pages: a.length,
		skipped: r.counts,
		issues: i
	};
}
async function qg(e, t, n, r, i, a, o) {
	let s = new Pg(t), c = [], l = [], u = { ...r }, d = new Z(), f = !1, p = 0, m = (e) => c.splice(-e).map((e) => Number(e)), h = (e, t) => Yh(u.ctm, e, t), g = (e, t, n = !1, r = !1) => {
		r && d.close(), !d.empty && i.length <= 2e5 && (e || t) && i.push({
			segs: d.take(),
			fill: e ? u.fill : null,
			stroke: t ? u.stroke : null,
			evenOdd: n
		}), d = new Z();
	}, _ = (t) => {
		let r = jg(t);
		if (r && /^Device|^Cal|^Lab$|^Pattern$/.test(r)) return r;
		let i = r ? e.resolve(e.dict(n?.get("ColorSpace"))?.get(r)) : e.resolve(t);
		if (Array.isArray(i)) {
			let t = jg(e.resolve(i[0]));
			if (t === "ICCBased") {
				let t = Number(e.resolve(e.dict(i[1])?.get("N")) ?? 3);
				return t === 1 ? "DeviceGray" : t === 4 ? "DeviceCMYK" : "DeviceRGB";
			}
			if (t) return t;
		}
		return jg(i) ?? "DeviceRGB";
	};
	for (;;) {
		let r = s.token();
		if (r === void 0 || ++p > 2e7) break;
		if (!Eg(r) || r.literal) {
			if (Ag(r) && (r.op === "[" || r.op === "<<")) {
				let e = new zg(s);
				e.unread(r);
				let t = e.value();
				t !== void 0 && c.push(t);
				continue;
			}
			c.push(r), c.length > 4096 && c.splice(0, 2048);
			continue;
		}
		let v = r.name;
		if (f && v !== "ET") c.length = 0;
		else {
			switch (v) {
				case "q":
					l.push({ ...u });
					break;
				case "Q":
					u = l.pop() ?? u;
					break;
				case "cm": {
					let e = m(6);
					Xh(e) && (u.ctm = Gh(e, u.ctm));
					break;
				}
				case "m": {
					let [e, t] = m(2);
					d.moveTo(...h(e, t));
					break;
				}
				case "l": {
					let [e, t] = m(2);
					d.lineTo(...h(e, t));
					break;
				}
				case "c": {
					let [e, t, n, r, i, a] = m(6);
					d.curveTo(...h(e, t), ...h(n, r), ...h(i, a));
					break;
				}
				case "v": {
					let [e, t, n, r] = m(4), i = d.current ?? h(e, t);
					d.curveTo(i[0], i[1], ...h(e, t), ...h(n, r));
					break;
				}
				case "y": {
					let [e, t, n, r] = m(4), i = h(n, r);
					d.curveTo(...h(e, t), i[0], i[1], i[0], i[1]);
					break;
				}
				case "h":
					d.close();
					break;
				case "re": {
					let [e, t, n, r] = m(4);
					d.moveTo(...h(e, t)), d.lineTo(...h(e + n, t)), d.lineTo(...h(e + n, t + r)), d.lineTo(...h(e, t + r)), d.close();
					break;
				}
				case "S":
					g(!1, !0);
					break;
				case "s":
					g(!1, !0, !1, !0);
					break;
				case "f":
				case "F":
					g(!0, !1);
					break;
				case "f*":
					g(!0, !1, !0);
					break;
				case "B":
					g(!0, !0);
					break;
				case "B*":
					g(!0, !0, !0);
					break;
				case "b":
					g(!0, !0, !1, !0);
					break;
				case "b*":
					g(!0, !0, !0, !0);
					break;
				case "n":
					d = new Z();
					break;
				case "W":
				case "W*": break;
				case "g":
					u.fill = Gg("DeviceGray", m(1)), u.fillSpace = "DeviceGray";
					break;
				case "G":
					u.stroke = Gg("DeviceGray", m(1)), u.strokeSpace = "DeviceGray";
					break;
				case "rg":
					u.fill = Gg("DeviceRGB", m(3)), u.fillSpace = "DeviceRGB";
					break;
				case "RG":
					u.stroke = Gg("DeviceRGB", m(3)), u.strokeSpace = "DeviceRGB";
					break;
				case "k":
					u.fill = Gg("DeviceCMYK", m(4)), u.fillSpace = "DeviceCMYK";
					break;
				case "K":
					u.stroke = Gg("DeviceCMYK", m(4)), u.strokeSpace = "DeviceCMYK";
					break;
				case "cs":
					u.fillSpace = _(c.pop()), u.fill = u.fillSpace === "DeviceCMYK" ? tg(0, 0, 0, 1) : Wg;
					break;
				case "CS":
					u.strokeSpace = _(c.pop()), u.stroke = Wg;
					break;
				case "sc":
				case "scn":
				case "SC":
				case "SCN": {
					let e = c.filter((e) => typeof e == "number"), t = v === "sc" || v === "scn", n = t ? u.fillSpace : u.strokeSpace, r = n === "Pattern" || n === "DeviceN" || n === "Indexed" ? Wg : Gg(n, e);
					t ? u.fill = r : u.stroke = r;
					break;
				}
				case "BT":
					f = !0, a.add("texte");
					break;
				case "ET":
					f = !1;
					break;
				case "BI": {
					let e = /\sEI(?=[\s]|$)/g;
					e.lastIndex = s.pos;
					let n = e.exec(t);
					s.pos = n ? n.index + n[0].length : t.length, a.add("image");
					break;
				}
				case "Do": {
					let t = jg(c.pop()), r = t ? e.dict(n?.get("XObject"))?.get(t) : void 0, s = e.dict(r), l = e.streamNum(r), d = jg(s?.get("Subtype"));
					if (d === "Image") a.add("image");
					else if (d === "Form" && l !== null && o < 12) {
						let t = await e.streamData(l);
						if (t) {
							let r = e.resolve(s?.get("Matrix")), c = Array.isArray(r) && r.length === 6 ? r.map((t) => Number(e.resolve(t))) : Wh;
							await qg(e, Ig(t), e.dict(s?.get("Resources")) ?? n, {
								...u,
								ctm: Gh(c, u.ctm)
							}, i, a, o + 1);
						}
					} else d === "PS" && a.add("PostScript incrusté");
					break;
				}
				case "sh": a.add("dégradé");
			}
			c.length = 0;
		}
	}
}
// src/addons/grbl/formats/ps.ts
var Jg = 3e7, Yg = 1e5;
function Xg(e) {
	if (e[0] === 197 && e[1] === 208 && e[2] === 211 && e[3] === 198) {
		let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = t.getUint32(4, !0), r = t.getUint32(8, !0);
		return Ig(e.subarray(n, Math.min(e.length, n + r)));
	}
	return Ig(e);
}
function Zg(e) {
	let t = /%%HiResBoundingBox:\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)/.exec(e) ?? /%%BoundingBox:\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)/.exec(e);
	if (!t) return null;
	let [n, r, i, a] = t.slice(1).map(Number);
	return i > n && a > r ? {
		x: n,
		y: r,
		w: i - n,
		h: a - r
	} : null;
}
function Qg(e) {
	return /%%Creator:\s*Adobe Illustrator/i.test(e.slice(0, 4e3)) && /%%EndSetup/.test(e) && /%AI\d/.test(e);
}
function $g(e) {
	let t = Xg(e), n = Zg(t);
	if (Qg(t)) return {
		...p_(t),
		page: n
	};
	let r = new s_(t);
	try {
		r.run();
	} catch (e) {
		e instanceof e_ || r.issues.push(e instanceof Error ? `lecture arrêtée : ${e.message}` : "lecture arrêtée");
	}
	return r.unknown.size && r.issues.push(`opérateurs ignorés : ${[...r.unknown].slice(0, 12).join(", ")}`), {
		shapes: r.shapes,
		unitMm: 25.4 / 72,
		page: n,
		skipped: r.skips.counts,
		issues: r.issues
	};
}
var e_ = class extends Error {}, t_ = class extends Error {}, n_ = class extends Error {}, r_ = (e) => !!e && typeof e == "object" && "builtin" in e, i_ = { mark: !0 }, a_ = (e) => e === i_, o_ = (e) => {
	for (let t = e.length - 1; t >= 0; t--) if (e[t] === i_) return t;
	return -1;
}, s_ = class {
	constructor(e) {
		this.src = e, this.stack = [], this.shapes = [], this.skips = new ag(), this.issues = [], this.unknown = /* @__PURE__ */ new Set(), this.gs = {
			ctm: Wh,
			color: "#000000",
			space: "DeviceGray"
		}, this.gstack = [], this.path = new Z(), this.ops = 0, this.depth = 0, this.lex = new Pg(e);
		let t = /* @__PURE__ */ new Map();
		for (let [e, n] of Object.entries(f_)) t.set(e, {
			builtin: n,
			name: e
		});
		this.dicts = [
			t,
			/* @__PURE__ */ new Map(),
			/* @__PURE__ */ new Map()
		];
	}
	push(e) {
		if (this.stack.length >= Yg) throw Error("pile pleine");
		this.stack.push(e);
	}
	pop() {
		if (!this.stack.length) throw Error("pile vide");
		return this.stack.pop();
	}
	num() {
		let e = this.pop();
		if (typeof e != "number") throw Error("nombre attendu");
		return e;
	}
	nums(e) {
		let t = Array(e);
		for (let n = e - 1; n >= 0; n--) t[n] = this.num();
		return t;
	}
	bool() {
		let e = this.pop();
		if (typeof e != "boolean") throw Error("booléen attendu");
		return e;
	}
	proc() {
		let e = this.pop();
		if (!kg(e)) throw Error("procédure attendue");
		return e;
	}
	lookup(e) {
		for (let t = this.dicts.length - 1; t >= 0; t--) {
			let n = this.dicts[t];
			if (n.has(e)) return n.get(e);
		}
	}
	read(e) {
		let t = e.token();
		if (Ag(t) && t.op === "{") {
			let t = [];
			for (;;) {
				let n = this.read(e);
				if (n === void 0 || Ag(n) && n.op === "}") break;
				t.push(n);
			}
			return { proc: t };
		}
		return t;
	}
	run() {
		for (;;) {
			let e = this.read(this.lex);
			if (e === void 0) break;
			this.execToken(e, !0);
		}
	}
	execToken(e, t) {
		if (++this.ops > Jg) throw Error("programme trop long");
		if (Eg(e)) return e.literal ? this.push(e) : this.execName(e.name);
		if (Ag(e)) switch (e.op) {
			case "[":
			case "<<": return this.push(i_);
			case "]": return this.endArray();
			case ">>": return this.endDict();
			default: return;
		}
		if (kg(e) && !t) return this.execProc(e);
		this.push(e);
	}
	execName(e) {
		let t = this.lookup(e);
		t === void 0 ? this.unknown.add(e) : this.execValue(t);
	}
	execValue(e) {
		if (r_(e)) return e.builtin(this);
		if (kg(e)) return this.execProc(e);
		if (Eg(e) && !e.literal) return this.execName(e.name);
		this.push(e);
	}
	execProc(e) {
		if (++this.depth > 200) throw Error("récursion trop profonde");
		try {
			for (let t of e.proc) kg(t) ? this.push(t) : this.execToken(t, !1);
		} finally {
			this.depth--;
		}
	}
	endArray() {
		let e = o_(this.stack);
		if (e < 0) throw Error("] sans [");
		let t = this.stack.splice(e + 1);
		this.stack.pop(), this.push(t);
	}
	endDict() {
		let e = o_(this.stack);
		if (e < 0) throw Error(">> sans <<");
		let t = this.stack.splice(e + 1);
		this.stack.pop();
		let n = /* @__PURE__ */ new Map();
		for (let e = 0; e + 1 < t.length; e += 2) n.set(c_(t[e]), t[e + 1]);
		this.push({ dict: n });
	}
	get ctm() {
		return this.gs.ctm;
	}
	set ctm(e) {
		Xh(e) && (this.gs.ctm = e);
	}
	pt(e, t) {
		return Yh(this.gs.ctm, e, t);
	}
	userCurrent() {
		let e = this.path.current;
		if (!e) return null;
		let t = this.gs.ctm, n = t[0] * t[3] - t[1] * t[2];
		if (!n) return null;
		let r = e[0] - t[4], i = e[1] - t[5];
		return [(t[3] * r - t[2] * i) / n, (-t[1] * r + t[0] * i) / n];
	}
	moveTo(e, t) {
		this.path.moveTo(...this.pt(e, t));
	}
	lineTo(e, t) {
		this.path.lineTo(...this.pt(e, t));
	}
	curveTo(e) {
		this.path.curveTo(...this.pt(e[0], e[1]), ...this.pt(e[2], e[3]), ...this.pt(e[4], e[5]));
	}
	arc(e, t, n, r, i, a) {
		let o = r * Math.PI / 180, s = i * Math.PI / 180;
		if (a) for (; s < o;) s += 2 * Math.PI;
		else for (; s > o;) s -= 2 * Math.PI;
		Qh(this.path, e, t, n, n, o, s, this.gs.ctm);
	}
	closePath() {
		this.path.close();
	}
	newPath() {
		this.path = new Z();
	}
	paint(e, t = !1) {
		!this.path.empty && this.shapes.length <= 2e5 && this.shapes.push(e ? {
			segs: this.path.take(),
			fill: this.gs.color,
			evenOdd: t
		} : {
			segs: this.path.take(),
			stroke: this.gs.color
		}), this.newPath();
	}
	rect(e, t, n, r) {
		this.moveTo(e, t), this.lineTo(e + n, t), this.lineTo(e + n, t + r), this.lineTo(e, t + r), this.closePath();
	}
	setColor(e, t) {
		this.gs.color = e, t && (this.gs.space = t);
	}
	get space() {
		return this.gs.space;
	}
	gsave() {
		if (this.gstack.push({ ...this.gs }), this.gstack.length > 1e3) throw Error("gsave trop imbriqués");
	}
	grestore() {
		this.gs = this.gstack.pop() ?? this.gs;
	}
	pathBox() {
		let e = Infinity, t = Infinity, n = -Infinity, r = -Infinity;
		for (let i of this.path.segs) i.t !== "Z" && (e = Math.min(e, i.x), t = Math.min(t, i.y), n = Math.max(n, i.x), r = Math.max(r, i.y));
		return Number.isFinite(e) ? [
			e,
			t,
			n,
			r
		] : [
			0,
			0,
			0,
			0
		];
	}
	skipEexec() {
		let e = this.src.indexOf("cleartomark", this.lex.pos);
		this.lex.pos = e < 0 ? this.src.length : e + 11, this.skips.add("fonte");
	}
	skipInlineData() {
		let e = /[^0-9A-Fa-f\s>~]/g;
		e.lastIndex = this.lex.pos;
		let t = e.exec(this.src);
		if (t && t.index - this.lex.pos > 64) {
			let e = this.src.lastIndexOf("\n", t.index);
			this.lex.pos = e > this.lex.pos ? e : t.index;
		}
	}
}, c_ = (e) => Eg(e) ? e.name : typeof e == "string" ? e : String(e), l_ = (e) => Og(e), u_ = (e, t, n) => {
	let r = Math.floor(e * 6), i = e * 6 - r, a = n * (1 - t), o = n * (1 - i * t), s = n * (1 - (1 - i) * t), [c, l, u] = [
		[
			n,
			s,
			a
		],
		[
			o,
			n,
			a
		],
		[
			a,
			n,
			s
		],
		[
			a,
			o,
			n
		],
		[
			s,
			a,
			n
		],
		[
			n,
			a,
			o
		]
	][(r % 6 + 6) % 6];
	return eg(c, l, u);
}, $ = (e) => (t) => {
	for (let n = 0; n < e; n++) t.pop();
}, d_ = (e) => (t) => {
	$(e)(t), t.skips.add("texte");
}, f_ = {
	pop: (e) => {
		e.pop();
	},
	exch: (e) => {
		let t = e.pop(), n = e.pop();
		e.push(t), e.push(n);
	},
	dup: (e) => {
		let t = e.pop();
		e.push(t), e.push(t);
	},
	copy: (e) => {
		let t = e.pop();
		if (typeof t != "number") {
			e.push(t);
			return;
		}
		let n = e.stack.slice(e.stack.length - t);
		for (let t of n) e.push(t);
	},
	index: (e) => {
		let t = e.num(), n = e.stack[e.stack.length - 1 - t];
		if (n === void 0) throw Error("index hors pile");
		e.push(n);
	},
	roll: (e) => {
		let t = e.num(), n = e.num();
		if (n <= 0) return;
		if (n > e.stack.length) throw Error("roll hors pile");
		let r = e.stack.splice(e.stack.length - n), i = (t % n + n) % n;
		e.stack.push(...r.slice(n - i), ...r.slice(0, n - i));
	},
	clear: (e) => {
		e.stack.length = 0;
	},
	count: (e) => e.push(e.stack.length),
	mark: (e) => e.push(i_),
	cleartomark: (e) => {
		let t = o_(e.stack);
		e.stack.length = Math.max(0, t);
	},
	counttomark: (e) => {
		let t = o_(e.stack);
		e.push(t < 0 ? 0 : e.stack.length - 1 - t);
	},
	add: (e) => {
		let t = e.num(), n = e.num();
		e.push(n + t);
	},
	sub: (e) => {
		let t = e.num(), n = e.num();
		e.push(n - t);
	},
	mul: (e) => {
		let t = e.num(), n = e.num();
		e.push(n * t);
	},
	div: (e) => {
		let t = e.num(), n = e.num();
		e.push(t ? n / t : 0);
	},
	idiv: (e) => {
		let t = e.num(), n = e.num();
		e.push(t ? Math.trunc(n / t) : 0);
	},
	mod: (e) => {
		let t = e.num(), n = e.num();
		e.push(t ? n % t : 0);
	},
	neg: (e) => e.push(-e.num()),
	abs: (e) => e.push(Math.abs(e.num())),
	sqrt: (e) => e.push(Math.sqrt(Math.max(0, e.num()))),
	sin: (e) => e.push(Math.sin(e.num() * Math.PI / 180)),
	cos: (e) => e.push(Math.cos(e.num() * Math.PI / 180)),
	atan: (e) => {
		let t = e.num(), n = e.num(), r = Math.atan2(n, t) * 180 / Math.PI;
		r < 0 && (r += 360), e.push(r);
	},
	exp: (e) => {
		let t = e.num(), n = e.num();
		e.push(n ** +t);
	},
	ln: (e) => e.push(Math.log(e.num())),
	log: (e) => e.push(Math.log10(e.num())),
	round: (e) => e.push(Math.round(e.num())),
	floor: (e) => e.push(Math.floor(e.num())),
	ceiling: (e) => e.push(Math.ceil(e.num())),
	truncate: (e) => e.push(Math.trunc(e.num())),
	cvi: (e) => {
		let t = e.pop();
		e.push(Math.trunc(Number(t)) || 0);
	},
	cvr: (e) => {
		let t = e.pop();
		e.push(Number(t) || 0);
	},
	rand: (e) => e.push(Math.floor(Math.random() * 2147483647)),
	srand: $(1),
	eq: (e) => {
		let t = e.pop(), n = e.pop();
		e.push(c_(n) === c_(t) && typeof n == typeof t || n === t);
	},
	ne: (e) => {
		let t = e.pop(), n = e.pop();
		e.push(!(c_(n) === c_(t) && typeof n == typeof t || n === t));
	},
	gt: (e) => {
		let t = e.pop(), n = e.pop();
		e.push(n > t);
	},
	ge: (e) => {
		let t = e.pop(), n = e.pop();
		e.push(n >= t);
	},
	lt: (e) => {
		let t = e.pop(), n = e.pop();
		e.push(n < t);
	},
	le: (e) => {
		let t = e.pop(), n = e.pop();
		e.push(n <= t);
	},
	and: (e) => {
		let t = e.pop(), n = e.pop();
		e.push(typeof n == "boolean" ? n && !!t : Number(n) & Number(t));
	},
	or: (e) => {
		let t = e.pop(), n = e.pop();
		e.push(typeof n == "boolean" ? n || !!t : Number(n) | Number(t));
	},
	xor: (e) => {
		let t = e.pop(), n = e.pop();
		e.push(typeof n == "boolean" ? n !== !!t : Number(n) ^ Number(t));
	},
	not: (e) => {
		let t = e.pop();
		e.push(typeof t == "boolean" ? !t : ~Number(t));
	},
	true: (e) => e.push(!0),
	false: (e) => e.push(!1),
	null: (e) => e.push(null),
	if: (e) => {
		let t = e.proc();
		e.bool() && e.execProc(t);
	},
	ifelse: (e) => {
		let t = e.proc(), n = e.proc();
		e.execProc(e.bool() ? n : t);
	},
	exec: (e) => e.execValue(e.pop()),
	repeat: (e) => {
		let t = e.proc(), n = e.num();
		try {
			for (let r = 0; r < n; r++) e.execProc(t);
		} catch (e) {
			if (!(e instanceof t_)) throw e;
		}
	},
	for: (e) => {
		let t = e.proc(), n = e.num(), r = e.num(), i = e.num();
		if (r) try {
			for (let a = i, o = 0; r > 0 ? a <= n + 1e-9 : a >= n - 1e-9; a += r, o++) {
				if (o > 1e6) throw Error("boucle trop longue");
				e.push(a), e.execProc(t);
			}
		} catch (e) {
			if (!(e instanceof t_)) throw e;
		}
	},
	loop: (e) => {
		let t = e.proc();
		try {
			for (let n = 0; n < 1e6; n++) e.execProc(t);
		} catch (e) {
			if (!(e instanceof t_)) throw e;
		}
	},
	forall: (e) => {
		let t = e.proc(), n = e.pop();
		try {
			if (Array.isArray(n)) for (let r of n) e.push(r), e.execProc(t);
			else if (kg(n)) for (let r of n.proc) e.push(r), e.execProc(t);
			else if (l_(n)) for (let [r, i] of n.dict) e.push({
				name: r,
				literal: !0
			}), e.push(i), e.execProc(t);
			else if (typeof n == "string") for (let r of n) e.push(r.charCodeAt(0)), e.execProc(t);
		} catch (e) {
			if (!(e instanceof t_)) throw e;
		}
	},
	exit: () => {
		throw new t_();
	},
	stop: () => {
		throw new n_();
	},
	stopped: (e) => {
		let t = e.pop();
		try {
			e.execValue(t), e.push(!1);
		} catch (t) {
			if (t instanceof n_ || t instanceof Error && !(t instanceof t_) && !(t instanceof e_)) e.push(!0);
			else throw t;
		}
	},
	quit: () => {
		throw new e_();
	},
	dict: (e) => {
		e.num(), e.push({ dict: /* @__PURE__ */ new Map() });
	},
	begin: (e) => {
		let t = e.pop();
		if (!l_(t)) throw Error("dictionnaire attendu");
		if (e.dicts.push(t.dict), e.dicts.length > 200) throw Error("trop de dictionnaires");
	},
	end: (e) => {
		e.dicts.length > 3 && e.dicts.pop();
	},
	def: (e) => {
		let t = e.pop(), n = e.pop();
		e.dicts[e.dicts.length - 1].set(c_(n), t);
	},
	store: (e) => {
		let t = e.pop(), n = c_(e.pop());
		for (let r = e.dicts.length - 1; r >= 0; r--) if (e.dicts[r].has(n)) {
			e.dicts[r].set(n, t);
			return;
		}
		e.dicts[e.dicts.length - 1].set(n, t);
	},
	load: (e) => {
		let t = c_(e.pop()), n = e.lookup(t);
		n === void 0 ? e.unknown.add(t) : e.push(n);
	},
	where: (e) => {
		let t = c_(e.pop());
		for (let n = e.dicts.length - 1; n >= 0; n--) if (e.dicts[n].has(t)) {
			e.push({ dict: e.dicts[n] }), e.push(!0);
			return;
		}
		e.push(!1);
	},
	known: (e) => {
		let t = c_(e.pop()), n = e.pop();
		e.push(l_(n) && n.dict.has(t));
	},
	undef: (e) => {
		let t = c_(e.pop()), n = e.pop();
		l_(n) && n.dict.delete(t);
	},
	currentdict: (e) => e.push({ dict: e.dicts[e.dicts.length - 1] }),
	userdict: (e) => e.push({ dict: e.dicts[1] }),
	globaldict: (e) => e.push({ dict: e.dicts[2] }),
	systemdict: (e) => e.push({ dict: e.dicts[0] }),
	statusdict: (e) => e.push({ dict: /* @__PURE__ */ new Map() }),
	errordict: (e) => e.push({ dict: /* @__PURE__ */ new Map() }),
	countdictstack: (e) => e.push(e.dicts.length),
	get: (e) => {
		let t = e.pop(), n = e.pop();
		if (Array.isArray(n)) e.push(n[Number(t)] ?? null);
		else if (kg(n)) e.push(n.proc[Number(t)] ?? null);
		else if (l_(n)) {
			let r = n.dict.get(c_(t));
			r === void 0 ? e.unknown.add(c_(t)) : e.push(r);
		} else typeof n == "string" ? e.push(n.charCodeAt(Number(t)) || 0) : e.push(null);
	},
	put: (e) => {
		let t = e.pop(), n = e.pop(), r = e.pop();
		Array.isArray(r) && Number(n) >= 0 && Number(n) < r.length ? r[Number(n)] = t : l_(r) && r.dict.set(c_(n), t);
	},
	length: (e) => {
		let t = e.pop();
		e.push(Array.isArray(t) || typeof t == "string" ? t.length : kg(t) ? t.proc.length : l_(t) ? t.dict.size : 0);
	},
	maxlength: (e) => {
		e.pop(), e.push(1e3);
	},
	array: (e) => {
		let t = Math.min(e.num(), 1e5);
		e.push(Array(Math.max(0, t)).fill(null));
	},
	aload: (e) => {
		let t = e.pop(), n = Array.isArray(t) ? t : kg(t) ? t.proc : [];
		for (let t of n) e.push(t);
		e.push(t);
	},
	astore: (e) => {
		let t = e.pop();
		if (Array.isArray(t)) {
			for (let n = t.length - 1; n >= 0; n--) t[n] = e.pop();
			e.push(t);
		}
	},
	getinterval: (e) => {
		let t = e.num(), n = e.num(), r = e.pop();
		e.push(Array.isArray(r) || typeof r == "string" ? r.slice(n, n + t) : kg(r) ? { proc: r.proc.slice(n, n + t) } : null);
	},
	putinterval: $(3),
	string: (e) => {
		let t = Math.min(e.num(), 65535);
		e.push("\0".repeat(Math.max(0, t)));
	},
	cvx: (e) => {
		let t = e.pop();
		e.push(Array.isArray(t) ? { proc: t } : Eg(t) ? {
			name: t.name,
			literal: !1
		} : t);
	},
	cvlit: (e) => {
		let t = e.pop();
		e.push(kg(t) ? t.proc : Eg(t) ? {
			name: t.name,
			literal: !0
		} : t);
	},
	xcheck: (e) => {
		let t = e.pop();
		e.push(kg(t) || Eg(t) && !t.literal || r_(t));
	},
	cvn: (e) => e.push({
		name: c_(e.pop()),
		literal: !0
	}),
	cvs: (e) => {
		e.pop();
		let t = e.pop();
		e.push(c_(t));
	},
	type: (e) => {
		let t = e.pop(), n = typeof t == "number" ? Number.isInteger(t) ? "integertype" : "realtype" : typeof t == "boolean" ? "booleantype" : typeof t == "string" ? "stringtype" : Array.isArray(t) || kg(t) ? "arraytype" : l_(t) ? "dicttype" : Eg(t) ? "nametype" : r_(t) ? "operatortype" : a_(t) ? "marktype" : "nulltype";
		e.push({
			name: n,
			literal: !1
		});
	},
	bind: () => {},
	readonly: () => {},
	executeonly: () => {},
	noaccess: () => {},
	version: (e) => e.push("3010"),
	languagelevel: (e) => e.push(3),
	product: (e) => e.push("creative-stack"),
	revision: (e) => e.push(1),
	vmstatus: (e) => {
		e.push(0), e.push(0), e.push(1e7);
	},
	realtime: (e) => e.push(0),
	usertime: (e) => e.push(0),
	save: (e) => {
		e.gsave(), e.push({ dict: /* @__PURE__ */ new Map() });
	},
	restore: (e) => {
		e.pop(), e.grestore();
	},
	setglobal: $(1),
	currentglobal: (e) => e.push(!1),
	setpacking: $(1),
	currentpacking: (e) => e.push(!1),
	setpagedevice: $(1),
	setuserparams: $(1),
	print: $(1),
	"=": $(1),
	"==": $(1),
	pstack: () => {},
	flush: () => {},
	currentfile: (e) => e.push(null),
	readhexstring: (e) => {
		e.pop(), e.pop(), e.push(""), e.push(!1);
	},
	readstring: (e) => {
		e.pop(), e.pop(), e.push(""), e.push(!1);
	},
	readline: (e) => {
		e.pop(), e.pop(), e.push(""), e.push(!1);
	},
	closefile: $(1),
	flushfile: $(1),
	filter: (e) => {
		e.pop(), e.pop(), e.push(null);
	},
	eexec: (e) => {
		e.pop(), e.skipEexec();
	},
	run: (e) => {
		e.pop(), e.skips.add("fichier externe");
	},
	file: (e) => {
		e.pop(), e.pop(), e.push(null);
	},
	gsave: (e) => e.gsave(),
	grestore: (e) => e.grestore(),
	grestoreall: (e) => e.grestore(),
	initgraphics: (e) => {
		e.ctm = Wh;
	},
	newpath: (e) => e.newPath(),
	moveto: (e) => {
		let [t, n] = e.nums(2);
		e.moveTo(t, n);
	},
	lineto: (e) => {
		let [t, n] = e.nums(2);
		e.lineTo(t, n);
	},
	rmoveto: (e) => {
		let [t, n] = e.nums(2), r = e.userCurrent() ?? [0, 0];
		e.moveTo(r[0] + t, r[1] + n);
	},
	rlineto: (e) => {
		let [t, n] = e.nums(2), r = e.userCurrent() ?? [0, 0];
		e.lineTo(r[0] + t, r[1] + n);
	},
	curveto: (e) => e.curveTo(e.nums(6)),
	rcurveto: (e) => {
		let t = e.nums(6), n = e.userCurrent() ?? [0, 0];
		e.curveTo(t.map((e, t) => e + n[t % 2]));
	},
	closepath: (e) => e.closePath(),
	arc: (e) => {
		let [t, n, r, i, a] = e.nums(5);
		e.arc(t, n, r, i, a, !0);
	},
	arcn: (e) => {
		let [t, n, r, i, a] = e.nums(5);
		e.arc(t, n, r, i, a, !1);
	},
	arct: (e) => {
		let [t, n, r, i] = e.nums(5);
		e.lineTo(t, n), e.lineTo(r, i);
	},
	arcto: (e) => {
		let [t, n, r, i] = e.nums(5);
		e.lineTo(t, n);
		for (let a of [
			t,
			n,
			r,
			i
		]) e.push(a);
	},
	currentpoint: (e) => {
		let t = e.userCurrent() ?? [0, 0];
		e.push(t[0]), e.push(t[1]);
	},
	rectfill: (e) => {
		let [t, n, r, i] = e.nums(4);
		e.newPath(), e.rect(t, n, r, i), e.paint(!0);
	},
	rectstroke: (e) => {
		let t = e.pop();
		if (Array.isArray(t)) return;
		e.push(t);
		let [n, r, i, a] = e.nums(4);
		e.newPath(), e.rect(n, r, i, a), e.paint(!1);
	},
	rectclip: $(4),
	stroke: (e) => e.paint(!1),
	fill: (e) => e.paint(!0),
	eofill: (e) => e.paint(!0, !0),
	clip: () => {},
	eoclip: () => {},
	initclip: () => {},
	clippath: (e) => e.newPath(),
	flattenpath: () => {},
	reversepath: () => {},
	strokepath: () => {},
	pathbbox: (e) => {
		for (let t of e.pathBox()) e.push(t);
	},
	translate: (e) => {
		let t = e.pop();
		if (Array.isArray(t)) {
			e.pop(), e.pop(), e.push(t);
			return;
		}
		e.push(t);
		let [n, r] = e.nums(2);
		e.ctm = Gh(Kh(n, r), e.ctm);
	},
	scale: (e) => {
		let t = e.pop();
		if (Array.isArray(t)) {
			e.pop(), e.pop(), e.push(t);
			return;
		}
		e.push(t);
		let [n, r] = e.nums(2);
		e.ctm = Gh(qh(n, r), e.ctm);
	},
	rotate: (e) => {
		let t = e.pop();
		Array.isArray(t) ? (e.pop(), e.push(t)) : (e.push(t), e.ctm = Gh(Jh(e.num()), e.ctm));
	},
	concat: (e) => {
		let t = e.pop();
		Array.isArray(t) && t.length === 6 && (e.ctm = Gh(t.map(Number), e.ctm));
	},
	matrix: (e) => e.push([...Wh]),
	identmatrix: (e) => {
		e.pop(), e.push([...Wh]);
	},
	currentmatrix: (e) => {
		e.pop(), e.push([...e.ctm]);
	},
	defaultmatrix: (e) => {
		e.pop(), e.push([...Wh]);
	},
	setmatrix: (e) => {
		let t = e.pop();
		Array.isArray(t) && t.length === 6 && (e.ctm = t.map(Number));
	},
	concatmatrix: (e) => {
		let t = e.pop(), n = e.pop(), r = e.pop();
		Array.isArray(r) && Array.isArray(n) ? e.push(Gh(r.map(Number), n.map(Number))) : e.push(t);
	},
	transform: (e) => {
		let t = e.pop();
		Array.isArray(t) || e.push(t);
		let [n, r] = e.nums(2), i = e.pt(n, r);
		e.push(i[0]), e.push(i[1]);
	},
	itransform: (e) => {
		let t = e.pop();
		Array.isArray(t) || e.push(t);
	},
	dtransform: (e) => {
		let t = e.pop();
		Array.isArray(t) || e.push(t);
	},
	idtransform: (e) => {
		let t = e.pop();
		Array.isArray(t) || e.push(t);
	},
	setlinewidth: $(1),
	setlinecap: $(1),
	setlinejoin: $(1),
	setmiterlimit: $(1),
	setdash: $(2),
	setflat: $(1),
	setstrokeadjust: $(1),
	setoverprint: $(1),
	setsmoothness: $(1),
	setscreen: $(3),
	settransfer: $(1),
	setblackgeneration: $(1),
	setundercolorremoval: $(1),
	sethalftone: $(1),
	setcolorrendering: $(1),
	currentlinewidth: (e) => e.push(1),
	currentflat: (e) => e.push(1),
	setgray: (e) => {
		let t = e.num();
		e.setColor(eg(t, t, t), "DeviceGray");
	},
	setrgbcolor: (e) => {
		let [t, n, r] = e.nums(3);
		e.setColor(eg(t, n, r), "DeviceRGB");
	},
	sethsbcolor: (e) => {
		let [t, n, r] = e.nums(3);
		e.setColor(u_(t, n, r), "DeviceRGB");
	},
	setcmykcolor: (e) => {
		let [t, n, r, i] = e.nums(4);
		e.setColor(tg(t, n, r, i), "DeviceCMYK");
	},
	setcolorspace: (e) => {
		let t = e.pop(), n = Eg(t) ? t.name : Array.isArray(t) && Eg(t[0]) ? t[0].name : "DeviceRGB";
		e.setColor("#000000", n);
	},
	setcolor: (e) => {
		let t = [];
		for (; e.stack.length && typeof e.stack[e.stack.length - 1] == "number";) t.unshift(e.num());
		let n = e.space === "Separation" ? eg(1 - (t[0] ?? 1), 1 - (t[0] ?? 1), 1 - (t[0] ?? 1)) : t.length === 1 ? eg(t[0], t[0], t[0]) : t.length === 3 ? eg(t[0], t[1], t[2]) : t.length === 4 ? tg(t[0], t[1], t[2], t[3]) : "#000000";
		e.setColor(n);
	},
	setpattern: (e) => {
		e.pop(), e.setColor("#000000");
	},
	currentgray: (e) => e.push(0),
	currentrgbcolor: (e) => {
		e.push(0), e.push(0), e.push(0);
	},
	currentcmykcolor: (e) => {
		e.push(0), e.push(0), e.push(0), e.push(1);
	},
	shfill: (e) => {
		e.pop(), e.skips.add("dégradé");
	},
	showpage: () => {},
	copypage: () => {},
	erasepage: () => {},
	findfont: (e) => {
		e.pop(), e.push({ dict: /* @__PURE__ */ new Map([["FontMatrix", [
			.001,
			0,
			0,
			.001,
			0,
			0
		]]]) });
	},
	scalefont: (e) => {
		e.pop();
	},
	makefont: (e) => {
		e.pop();
	},
	setfont: $(1),
	selectfont: $(2),
	currentfont: (e) => e.push({ dict: /* @__PURE__ */ new Map() }),
	definefont: (e) => {
		let t = e.pop();
		e.pop(), e.push(t);
	},
	undefinefont: $(1),
	findresource: (e) => {
		e.pop(), e.pop(), e.push({ dict: /* @__PURE__ */ new Map() });
	},
	defineresource: (e) => {
		let t = e.pop();
		e.pop(), e.pop(), e.push(t);
	},
	resourcestatus: (e) => {
		e.pop(), e.pop(), e.push(!1);
	},
	show: d_(1),
	ashow: d_(3),
	widthshow: d_(4),
	awidthshow: d_(6),
	kshow: d_(2),
	xshow: d_(2),
	yshow: d_(2),
	xyshow: d_(2),
	glyphshow: d_(1),
	cshow: d_(2),
	charpath: d_(2),
	stringwidth: (e) => {
		e.pop(), e.push(0), e.push(0);
	},
	image: (e) => {
		if (!l_(e.pop())) for (let t = 0; t < 4; t++) e.pop();
		e.skips.add("image"), e.skipInlineData();
	},
	imagemask: (e) => {
		if (!l_(e.pop())) for (let t = 0; t < 4; t++) e.pop();
		e.skips.add("image"), e.skipInlineData();
	},
	colorimage: (e) => {
		let t = e.num(), n = e.bool();
		for (let r = 0; r < (n ? t : 1) + 4; r++) e.pop();
		e.skips.add("image"), e.skipInlineData();
	}
};
function p_(e) {
	let t = new ag(), n = [], r = [], i = e.indexOf("%%EndSetup"), a = e.indexOf("%%PageTrailer", i);
	a < 0 && (a = e.indexOf("%%Trailer", i));
	let o = new Pg(e, i, a < 0 ? e.length : a), s = [], c = "#000000", l = "#000000", u = new Z(), d = null, f = 0, p = (e) => s.splice(-e).map(Number), m = (e, t, n) => {
		n && u.close(), u.empty || (d ? (d.segs.push(...u.take()), e && (d.fill = c), t && (d.stroke = l)) : (e || t) && r.length <= 2e5 && r.push({
			segs: u.take(),
			fill: e ? c : null,
			stroke: t ? l : null,
			evenOdd: !0
		})), u = new Z();
	};
	for (;;) {
		let e = o.token();
		if (e === void 0 || ++f > Jg) break;
		if (!Eg(e) || e.literal) Ag(e) && e.op === "[" ? s.push([]) : Ag(e) || s.push(e);
		else {
			switch (e.name) {
				case "m": {
					let [e, t] = p(2);
					u.moveTo(e, t);
					break;
				}
				case "l":
				case "L": {
					let [e, t] = p(2);
					u.lineTo(e, t);
					break;
				}
				case "c":
				case "C": {
					let [e, t, n, r, i, a] = p(6);
					u.curveTo(e, t, n, r, i, a);
					break;
				}
				case "v":
				case "V": {
					let [e, t, n, r] = p(4), i = u.current ?? [e, t];
					u.curveTo(i[0], i[1], e, t, n, r);
					break;
				}
				case "y":
				case "Y": {
					let [e, t, n, r] = p(4);
					u.curveTo(e, t, n, r, n, r);
					break;
				}
				case "h":
				case "H":
					u.close();
					break;
				case "N":
					m(!1, !1, !1);
					break;
				case "n":
					m(!1, !1, !0);
					break;
				case "F":
					m(!0, !1, !1);
					break;
				case "f":
					m(!0, !1, !0);
					break;
				case "S":
					m(!1, !0, !1);
					break;
				case "s":
					m(!1, !0, !0);
					break;
				case "B":
					m(!0, !0, !1);
					break;
				case "b":
					m(!0, !0, !0);
					break;
				case "*u":
					d = {
						segs: [],
						fill: null,
						stroke: null,
						evenOdd: !0
					};
					break;
				case "*U":
					d && d.segs.length && (d.fill || d.stroke) && r.push(d), d = null;
					break;
				case "g": {
					let [e] = p(1);
					c = eg(e, e, e);
					break;
				}
				case "G": {
					let [e] = p(1);
					l = eg(e, e, e);
					break;
				}
				case "k": {
					let [e, t, n, r] = p(4);
					c = tg(e, t, n, r);
					break;
				}
				case "K": {
					let [e, t, n, r] = p(4);
					l = tg(e, t, n, r);
					break;
				}
				case "Xa": {
					let [e, t, n] = p(3);
					c = eg(e, t, n);
					break;
				}
				case "XA": {
					let [e, t, n] = p(3);
					l = eg(e, t, n);
					break;
				}
				case "x":
				case "X": {
					let [t, n, r, i, a] = s.filter((e) => typeof e == "number").slice(-5), o = tg((t ?? 0) * (1 - (a ?? 0)), (n ?? 0) * (1 - (a ?? 0)), (r ?? 0) * (1 - (a ?? 0)), (i ?? 1) * (1 - (a ?? 0)));
					e.name === "x" ? c = o : l = o;
					break;
				}
				case "To":
				case "TO":
				case "Tx":
				case "Tj":
				case "TX":
					t.add("texte");
					break;
				case "XI":
				case "XG": t.add("image");
			}
			s = [];
		}
	}
	return {
		shapes: r,
		unitMm: 25.4 / 72,
		skipped: t.counts,
		issues: n
	};
}
// src/addons/grbl/formats/tiff.ts
var m_ = 4e7;
async function h_(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = e[0] === 73 && e[1] === 73;
	if (!n && (e[0] !== 77 || e[1] !== 77)) throw Error("pas un fichier TIFF");
	let r = (e) => t.getUint16(e, n), i = (e) => t.getUint32(e, n);
	if (r(2) === 43) throw Error("BigTIFF non pris en charge");
	let a = i(4), o = r(a), s = /* @__PURE__ */ new Map(), c = {
		1: 1,
		2: 1,
		3: 2,
		4: 4,
		5: 8,
		6: 1,
		7: 1,
		8: 2,
		9: 4,
		10: 8,
		11: 4,
		12: 8
	};
	for (let t = 0; t < o; t++) {
		let n = a + 2 + t * 12, o = r(n), l = r(n + 2), u = i(n + 4), d = (c[l] ?? 1) * u <= 4 ? n + 8 : i(n + 8), f = [];
		for (let t = 0; t < Math.min(u, 1 << 20); t++) {
			let n = d + t * (c[l] ?? 1);
			if (n + (c[l] ?? 1) > e.length) break;
			f.push(l === 3 || l === 8 ? r(n) : l === 4 || l === 9 ? i(n) : l === 5 ? i(n) / (i(n + 4) || 1) : e[n]);
		}
		s.set(o, f);
	}
	let l = (e, t = 0) => s.get(e)?.[0] ?? t, u = l(256), d = l(257);
	if (!u || !d || u * d > m_) throw Error("taille d'image TIFF invalide ou trop grande");
	let f = l(277, 1), p = s.get(258)?.[0] ?? 1, m = l(259, 1), h = l(262, f >= 3 ? 2 : 1), g = l(284, 1), _ = l(317, 1), v = s.get(338)?.length ?? 0;
	if (m === 6 || m === 7) throw Error("TIFF compressé en JPEG : l'enregistrer en PNG");
	if (g !== 1 && f > 1) throw Error("TIFF en plans séparés non pris en charge");
	let y = s.has(322), b = s.get(y ? 324 : 273) ?? [], x = s.get(y ? 325 : 279) ?? [], S = y ? l(322) : u, C = y ? l(323) : l(278, d), w = Math.ceil(S * f * p / 8), T = async (e) => {
		let t;
		if (m === 1) t = e;
		else if (m === 5) t = Ug(e, !0);
		else if (m === 8 || m === 32946) t = await Rg(e);
		else if (m === 32773) {
			let n = [];
			for (let t = 0; t < e.length;) {
				let r = e[t++] << 24 >> 24;
				if (r >= 0) for (let i = 0; i <= r && t < e.length; i++) n.push(e[t++]);
				else if (r !== -128) {
					let i = e[t++];
					for (let e = 0; e < 1 - r; e++) n.push(i);
				}
			}
			t = Uint8Array.from(n);
		} else throw Error(`compression TIFF ${m} non prise en charge`);
		if (_ === 2 && p === 8) {
			t = t.slice();
			for (let e = 0; e * w < t.length; e++) for (let n = f; n < w; n++) t[e * w + n] = t[e * w + n] + t[e * w + n - f] & 255;
		}
		return t;
	}, E = (e, t) => {
		if (p === 8) return e[t >> 3] / 255;
		if (p === 16) {
			let r = t >> 3;
			return (n ? e[r] | e[r + 1] << 8 : e[r] << 8 | e[r + 1]) / 65535;
		}
		return (e[t >> 3] >> 8 - p - (t & 7) & (1 << p) - 1) / ((1 << p) - 1);
	}, D = s.get(320), O = new Uint8ClampedArray(u * d * 4), k = y ? Math.ceil(u / S) : 1;
	for (let t = 0; t < b.length; t++) {
		let n = await T(e.subarray(b[t], b[t] + (x[t] ?? 0))), r = y ? t % k * S : 0, i = y ? Math.floor(t / k) * C : t * C;
		for (let e = 0; e < C && i + e < d; e++) for (let t = 0; t < S; t++) {
			if (r + t >= u) continue;
			let a = e * w * 8 + t * f * p, o = (e) => E(n, a + e * p), s, c, l, d = 1;
			if (h === 2) s = o(0), c = o(1), l = o(2), v && (d = o(3));
			else if (h === 5) {
				let e = o(3);
				s = (1 - o(0)) * (1 - e), c = (1 - o(1)) * (1 - e), l = (1 - o(2)) * (1 - e);
			} else if (h === 3 && D) {
				let e = Math.round(o(0) * ((1 << p) - 1)), t = D.length / 3;
				s = D[e] / 65535, c = D[t + e] / 65535, l = D[2 * t + e] / 65535;
			} else s = c = l = h === 0 ? 1 - o(0) : o(0), f > 1 && v && (d = o(1));
			let m = ((i + e) * u + r + t) * 4;
			O[m] = s * 255, O[m + 1] = c * 255, O[m + 2] = l * 255, O[m + 3] = d * 255;
		}
	}
	let A = s.get(282)?.[0], j = l(296, 2);
	return {
		width: u,
		height: d,
		data: O,
		dpi: A ? j === 3 ? A * 2.54 : A : null
	};
}
// src/addons/grbl/formats/index.ts
var g_ = [
	{
		id: "svg",
		label: "SVG",
		kind: "vector",
		ext: [".svg", ".svgz"],
		note: "Inkscape, Illustrator, Figma, LightBurn, xTool, Glowforge"
	},
	{
		id: "dxf",
		label: "DXF",
		kind: "vector",
		ext: [".dxf"],
		note: "AutoCAD, LibreCAD, QCAD, Fusion, FreeCAD, SolidWorks, RDWorks (DXF ASCII)"
	},
	{
		id: "pdf",
		label: "PDF",
		kind: "vector",
		ext: [".pdf"],
		note: "tracés vectoriels d'une page"
	},
	{
		id: "ai",
		label: "Illustrator",
		kind: "vector",
		ext: [".ai"],
		note: "compatibilité PDF (défaut) ou ancien format PostScript"
	},
	{
		id: "eps",
		label: "EPS / PostScript",
		kind: "vector",
		ext: [
			".eps",
			".epsf",
			".ps"
		],
		note: "CorelDraw, Inkscape, Illustrator"
	},
	{
		id: "hpgl",
		label: "HPGL / PLT",
		kind: "vector",
		ext: [
			".plt",
			".hpgl",
			".hgl",
			".hpg",
			".plo"
		],
		note: "CorelDraw, découpeuses vinyle, RDWorks"
	},
	{
		id: "lightburn",
		label: "LightBurn",
		kind: "vector",
		ext: [".lbrn2", ".lbrn"],
		note: "formes et réglages des calques"
	},
	{
		id: "gcode",
		label: "G-code",
		kind: "program",
		ext: [
			".gcode",
			".gc",
			".nc",
			".ngc",
			".tap",
			".cnc",
			".gco",
			".g"
		],
		note: "programme prêt (LightBurn, LaserGRBL, Inkscape)"
	},
	{
		id: "image",
		label: "Image",
		kind: "image",
		ext: [
			".png",
			".jpg",
			".jpeg",
			".webp",
			".gif",
			".bmp",
			".avif"
		],
		note: "gravure par balayage ou vectorisation"
	},
	{
		id: "tiff",
		label: "TIFF",
		kind: "image",
		ext: [".tif", ".tiff"],
		note: "photos et scans"
	}
], __ = [
	...g_.flatMap((e) => e.ext),
	"image/*",
	"application/pdf",
	"image/svg+xml",
	"application/dxf",
	"application/postscript"
].join(","), v_ = {
	".cdr": "CorelDraw (.cdr) est un format fermé : l'exporter en SVG, PDF, DXF ou PLT",
	".xcs": "projet xTool Creative Space : l'exporter en SVG",
	".rld": "fichier machine Ruida (.rld) : ouvrir le projet d'origine et l'exporter en SVG ou DXF",
	".dwg": "DWG est un format fermé : l'enregistrer en DXF",
	".gfx": "fichier Glowforge : l'exporter en SVG",
	".skp": "SketchUp : exporter la vue en DXF ou PDF",
	".stl": "STL est un volume 3D : en tirer une coupe ou une projection en SVG / DXF",
	".lbrn2~": "",
	".heic": "photo HEIC : l'enregistrer en JPEG",
	".psd": "Photoshop : l'exporter en PNG"
}, y_ = (e) => {
	let t = /\.[a-z0-9~]+$/i.exec(e.trim());
	return t ? t[0].toLowerCase() : "";
}, b_ = /(?<![A-Z])G0*[0-3](?![\d.])/i;
function x_(e, t, n) {
	let r = y_(e), i = Ig(n.subarray(0, 2048)), a = i.replace(/^﻿|^\xEF\xBB\xBF/, "").trimStart();
	if (a.startsWith("%PDF")) return r === ".ai" ? "ai" : "pdf";
	if (n[0] === 197 && n[1] === 208 && n[2] === 211 && n[3] === 198 || a.startsWith("%!PS")) return r === ".ai" ? "ai" : "eps";
	if (n[0] === 31 && n[1] === 139) return "svg";
	if (n[0] === 73 && n[1] === 73 && n[2] === 42 || n[0] === 77 && n[1] === 77 && n[3] === 42) return "tiff";
	if (n[0] === 137 && n[1] === 80 || n[0] === 255 && n[1] === 216 || i.startsWith("GIF8") || i.startsWith("BM") && r === ".bmp" || i.startsWith("RIFF") && i.slice(8, 12) === "WEBP") return "image";
	if (/<LightBurnProject[\s>]/.test(i)) return "lightburn";
	if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i.test(a) || /<svg[\s>]/i.test(i) && (r === ".svg" || t === "image/svg+xml")) return "svg";
	if (/^\s*0\s*\r?\n\s*SECTION\s*\r?\n/.test(i) || /^\s*999\s*\r?\n/.test(i) || i.startsWith("AutoCAD Binary DXF")) return "dxf";
	for (let e of g_) if (e.ext.includes(r)) return e.id;
	return /^image\/(png|jpeg|webp|gif|bmp|avif)$/.test(t) ? "image" : t === "image/tiff" ? "tiff" : t === "application/pdf" ? "pdf" : /^(IN|IN;|PU|SP\d|\x1b\.)/i.test(a) || /;\s*(PU|PD)[\d\s,;-]/i.test(i.slice(0, 400)) ? "hpgl" : /^\s*(;|\(|%|N\d|G\d|M\d|\$H)/im.test(a) && b_.test(i) ? "gcode" : null;
}
var S_ = class extends Error {};
function C_(e) {
	return v_[y_(e)] || null;
}
var w_ = 8e7;
async function T_(e, t = {}) {
	let n = t.name ?? "";
	if (e.length > w_) throw new S_("fichier trop gros (80 Mo au plus)");
	if (!e.length) throw new S_("fichier vide");
	let r = t.format && t.format !== "auto" ? t.format : x_(n, t.mime ?? "", e.subarray(0, 4096));
	if (!r) throw new S_(C_(n) ?? `format non reconnu${y_(n) ? ` (${y_(n)})` : ""} : SVG, DXF, PDF, AI, EPS, PLT, LightBurn, G-code ou image`);
	let i = {
		format: r,
		kind: g_.find((e) => e.id === r).kind,
		svg: null,
		widthMm: 0,
		heightMm: 0,
		colors: [],
		ops: null,
		layers: [],
		gcode: null,
		pixels: null,
		pages: 1,
		skipped: {},
		issues: []
	}, a = (e, t, n, r, a, o) => {
		let s = ig(e, {
			unitMm: t,
			yUp: n,
			page: r
		});
		if (!s) throw new S_(Object.keys(a).length ? `aucun tracé lisible (ignorés : ${Object.entries(a).map(([e, t]) => `${t} ${e}`).join(", ")})` : "aucun tracé dans ce fichier");
		return s.svg.length > 4e6 && o.push("dessin très lourd : la préparation peut être lente"), {
			...i,
			svg: s.svg,
			widthMm: s.widthMm,
			heightMm: s.heightMm,
			colors: s.colors,
			skipped: a,
			issues: o
		};
	};
	switch (r) {
		case "svg": {
			let t = e;
			e[0] === 31 && e[1] === 139 && (t = await Rg(e, "gzip"));
			let n = new TextDecoder().decode(t);
			if (n.search(/<svg[\s>]/i) < 0) throw new S_("SVG illisible");
			let r = /<svg[^>]*\swidth\s*=\s*["']([\d.]+)(mm|cm|in|pt|px)?["'][^>]*\sheight\s*=\s*["']([\d.]+)(mm|cm|in|pt|px)?["']/i.exec(n), a = (e) => e === "mm" ? 1 : e === "cm" ? 10 : e === "in" ? 25.4 : e === "pt" ? 25.4 / 72 : 25.4 / 96, o = [...new Set((n.match(/(?:fill|stroke)\s*[:=]\s*["']?(#[0-9a-fA-F]{3,6})/g) ?? []).map((e) => e.replace(/.*(#[0-9a-fA-F]{3,6}).*/, "$1").toLowerCase()))];
			return {
				...i,
				svg: n,
				widthMm: r ? Math.round(Number(r[1]) * a(r[2]) * 100) / 100 : 0,
				heightMm: r ? Math.round(Number(r[3]) * a(r[4]) * 100) / 100 : 0,
				colors: o
			};
		}
		case "dxf": {
			let t = dg(new TextDecoder("latin1").decode(e));
			return {
				...a(t.shapes, t.unitMm, !0, null, t.skipped, t.issues),
				layers: t.layers
			};
		}
		case "hpgl": {
			let t = _g(Ig(e));
			return a(t.shapes, t.unitMm, !0, null, t.skipped, t.issues);
		}
		case "pdf":
		case "ai": {
			if (!Ig(e.subarray(0, 1024)).includes("%PDF")) {
				let t = $g(e);
				return a(t.shapes, t.unitMm, !0, t.page, t.skipped, t.issues);
			}
			let n = await Kg(e, t.page ?? 1);
			return {
				...a(n.shapes, n.unitMm, !0, n.page, n.skipped, n.issues),
				pages: n.pages
			};
		}
		case "eps": {
			let t = $g(e);
			return a(t.shapes, t.unitMm, !0, t.page, t.skipped, t.issues);
		}
		case "lightburn": {
			let t = wg(new TextDecoder().decode(e));
			return {
				...a(t.shapes, 1, !0, null, t.skipped, t.issues),
				ops: t.ops.length ? t.ops : null,
				layers: t.layers.map((e) => ({
					name: e.name,
					color: e.color,
					mode: e.mode,
					power: e.power,
					speed: e.speed,
					passes: e.passes
				}))
			};
		}
		case "gcode": {
			let t = E_(new TextDecoder().decode(e));
			if (!t.length) throw new S_("aucun mouvement G0 / G1 dans ce G-code");
			let n = [];
			if (t.length > 12e5) throw new S_(`programme trop long (${t.length} lignes, ${_i} au plus)`);
			return t.some((e) => /^\$/.test(e)) && n.push("commandes $ du programme retirées (réglages machine protégés)"), t.some((e) => /(?<![A-Z])G0*20(?![\d.])/i.test(e.replace(/\(.*?\)|;.*$/g, ""))) && n.push("programme en pouces (G20)"), {
				...i,
				gcode: t.filter((e) => !/^\$/.test(e)),
				issues: n
			};
		}
		case "tiff": {
			let t = await h_(e);
			return {
				...i,
				pixels: t,
				widthMm: t.dpi ? Math.round(t.width / t.dpi * 254) / 10 : 0,
				heightMm: t.dpi ? Math.round(t.height / t.dpi * 254) / 10 : 0
			};
		}
		case "image": return i;
	}
}
function E_(e) {
	let t = e.split(/\r\n|\r|\n/).map((e) => e.trim()).filter((e) => e && e !== "%");
	return t.some((e) => b_.test(e.replace(/\(.*?\)|;.*$/g, ""))) ? t : [];
}
// src/addons/grbl/import.ts
var D_ = "sonic-laser-import", O_ = (e) => {
	let t = e;
	return t && typeof t.url == "string" && /^(blob|data):/.test(t.url) ? {
		url: t.url,
		name: typeof t.name == "string" ? t.name : "",
		mime: typeof t.mime == "string" ? t.mime : ""
	} : null;
}, k_ = class extends pe {
	constructor(...e) {
		super(...e), this.from = "", this.drawingProvider = "", this.imageProvider = "", this.page = 1, this.format = "auto", this.feature = null, this.defaultCommand = "import", this.state = {
			status: "idle",
			error: null,
			supported: !0,
			allowed: "unknown",
			active: !1,
			ready: !1,
			seq: 0,
			name: "",
			format: null,
			formatLabel: "",
			kind: null,
			widthMm: 0,
			heightMm: 0,
			colors: [],
			ops: null,
			layers: [],
			pages: 0,
			page: 1,
			lines: 0,
			skipped: {},
			issues: [],
			formats: g_.map((e) => ({
				...e,
				ext: [...e.ext]
			})),
			accept: __
		}, this.file = null, this.livePage = null, this.offFrom = null, this.offLive = null, this.job = 0, this.madeUrl = null;
	}
	commands() {
		return {
			import: () => this.load(),
			clear: () => this.clear()
		};
	}
	disconnectedCallback() {
		this.offFrom?.(), this.offLive?.(), this.offFrom = this.offLive = null, this.revoke(), super.disconnectedCallback();
	}
	updated(e) {
		if (super.updated(e), e.has("from") && (this.offFrom?.(), this.offFrom = null, this.from)) {
			let e = (e) => {
				let t = O_(e);
				JSON.stringify(t) !== JSON.stringify(this.file) && (this.file = t, this.livePage = null, t && this.load());
			};
			e(se(v(this.from))), this.offFrom = P(this.from, e);
		}
		e.has("control") && (this.offLive?.(), this.offLive = this.control ? P(this.control, (e) => {
			let t = Number(e?.page);
			Number.isFinite(t) && t >= 1 && t !== this.livePage && (this.livePage = Math.round(t), this.file && (this.state.format === "pdf" || this.state.format === "ai") && this.load());
		}) : null), (e.has("page") && e.get("page") !== void 0 || e.has("format") && e.get("format") !== void 0) && this.file && this.load();
	}
	revoke() {
		this.madeUrl && URL.revokeObjectURL(this.madeUrl), this.madeUrl = null;
	}
	clear() {
		return this.file = null, this.revoke(), this.drawingProvider && y(this.drawingProvider, null), this.patch({
			status: "idle",
			error: null,
			active: !1,
			ready: !1,
			name: "",
			format: null,
			formatLabel: "",
			kind: null,
			widthMm: 0,
			heightMm: 0,
			colors: [],
			ops: null,
			layers: [],
			pages: 0,
			lines: 0,
			skipped: {},
			issues: []
		}), !0;
	}
	async load() {
		let e = this.file;
		if (!e) return this.patch({
			status: "error",
			error: "aucun fichier : from=\"<ref-provider de sonic-file-open>\""
		}), !1;
		let t = ++this.job, n = this.livePage ?? this.page;
		this.patch({
			status: "requesting",
			error: null,
			ready: !1,
			name: e.name ?? ""
		});
		try {
			let r = new Uint8Array(await (await fetch(e.url)).arrayBuffer());
			if (t !== this.job || !this.isConnected) return !1;
			let i = await T_(r, {
				name: e.name,
				mime: e.mime,
				page: n,
				format: this.format || "auto"
			});
			if (t !== this.job || !this.isConnected) return !1;
			let a = g_.find((e) => e.id === i.format), o = e.name ?? "";
			if (i.kind === "image") {
				this.revoke();
				let t = e;
				if (i.pixels) {
					let e = document.createElement("canvas");
					e.width = i.pixels.width, e.height = i.pixels.height;
					let n = e.getContext("2d");
					if (!n) throw Error("canvas 2D indisponible");
					n.putImageData(new ImageData(i.pixels.data, i.pixels.width, i.pixels.height), 0, 0);
					let r = await new Promise((t) => e.toBlob(t, "image/png"));
					if (!r) throw Error("conversion de l'image impossible");
					this.madeUrl = URL.createObjectURL(r), t = {
						url: this.madeUrl,
						mime: "image/png",
						name: o.replace(/\.tiff?$/i, ".png"),
						width: e.width,
						height: e.height
					};
				}
				this.imageProvider && y(this.imageProvider, { ...t });
			} else this.drawingProvider && y(this.drawingProvider, i.kind === "program" ? {
				gcode: i.gcode,
				name: o,
				format: i.format
			} : {
				svg: i.svg,
				name: o,
				format: i.format
			});
			return this.patch({
				status: "ready",
				error: null,
				active: !0,
				ready: !0,
				seq: this.state.seq + 1,
				name: o,
				format: i.format,
				formatLabel: a.label,
				kind: i.kind,
				widthMm: i.widthMm,
				heightMm: i.heightMm,
				colors: i.colors,
				ops: i.ops,
				layers: i.layers,
				pages: i.pages,
				page: Math.min(n, i.pages || 1),
				lines: i.gcode?.length ?? 0,
				skipped: i.skipped,
				issues: i.issues
			}), this.emit("sonic-laser-import-ready", {
				format: i.format,
				kind: i.kind
			}), !0;
		} catch (e) {
			return t === this.job && this.patch({
				status: "error",
				error: e instanceof Error && e.message ? e.message : "fichier illisible",
				ready: !1,
				active: !1
			}), !1;
		}
	}
};
F([s({ type: String })], k_.prototype, "from", void 0), F([s({
	type: String,
	attribute: "drawing-provider"
})], k_.prototype, "drawingProvider", void 0), F([s({
	type: String,
	attribute: "image-provider"
})], k_.prototype, "imageProvider", void 0), F([s({ type: Number })], k_.prototype, "page", void 0), F([s({ type: String })], k_.prototype, "format", void 0), k_ = F([o(D_)], k_);
export { Do as FAMILIES, Ue as GrblLink, __ as IMPORT_ACCEPT, g_ as IMPORT_FORMATS, mo as LEAF_FILLS, yg as LIGHTBURN_COLORS, ii as LINE_STYLES, We as MACHINES, _i as MAX_GCODE_LINES, ve as MAX_LINE, vc as PATTERNS, Be as PLANNER_LOOKBACK, lo as REPEATS, ge as RT, _e as RX_BUFFER, Vh as SIM_RATES, po as SUBDIV_MODES, z as SonicGcode, Uh as SonicGcodeView, tt as SonicGrbl, Wc as SonicLaser3d, k_ as SonicLaserImport, Sc as SonicLaserPattern, co as TILE_SHAPES, gi as TOOLPATH_DEFAULTS, sg as aciColor, Ae as analyzeGcode, ke as arcPoints, Le as burnPoints, hi as burnsToGcode, Oe as checkLine, Ee as cleanLine, Si as cleanOp, yi as colorsOf, Re as convexHull, Qa as coral, x_ as detectFormat, Pe as dryRunLines, Fi as emitPasses, Tc as eulerOf, qa as fitLines, ao as flowField, Hh as formatDuration, ze as frameLines, Ge as getMachine, yc as getPattern, Se as grblAlarmMessage, xe as grblErrorMessage, Zo as gridColor, Bh as gridSteps, to as guilloche, oo as harmonograph, Ti as hatch, No as heartPath, xi as hexColor, T_ as importBytes, Ke as isGcodeSource, io as maze, Fe as modalAt, Ka as noise2, I as num, Gi as optimizeStrokes, Ei as orderPaths, Te as parseGrblLine, zh as parseProgram, we as parseStatus, bc as patternParams, mi as photoBurns, Ec as placePoint, ki as planVector, je as prepareJob, Li as rasterToGcode, dg as readDxf, E_ as readGcodeText, _g as readHpgl, wg as readLightburn, Kg as readPdf, $g as readPostScript, wi as readSvgShapes, h_ as readTiff, fo as repeatTiles, Ve as resumeHint, Ie as resumeLines, no as rosette, Io as roundRect, $a as spirograph, Po as starPath, qi as strokeLength, Co as subdivide, Ii as svgToGcode, Bc as svgToMonde, Za as tree, ro as truchet, C_ as unsupportedHint, so as waves, Di as withTabs, ig as writeSvg };
