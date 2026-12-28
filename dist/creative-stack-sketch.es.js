import { c as e, i as t, o as n, r, s as i, t as a } from "./noise-BsKzUg1X.js";
import { LitElement as o, css as s, html as c, nothing as l, svg as u } from "lit";
import { customElement as d, property as f, query as p, state as m } from "lit/decorators.js";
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
var M = Object.create, N = Object.defineProperty, P = Object.getOwnPropertyDescriptor, F = Object.getOwnPropertyNames, I = Object.getPrototypeOf, L = Object.prototype.hasOwnProperty, R = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), ee = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (var i = F(t), a = 0, o = i.length, s; a < o; a++) s = i[a], !L.call(e, s) && s !== n && N(e, s, {
		get: ((e) => t[e]).bind(null, s),
		enumerable: !(r = P(t, s)) || r.enumerable
	});
	return e;
}, z = (e, t, n) => (n = e == null ? {} : M(I(e)), ee(t || !e || !e.__esModule || !L.call(e, "default") ? N(n, "default", {
	value: e,
	enumerable: !0
}) : n, e));
// src/shared/audio/dp.ts
function B(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var te = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function V(e, t) {
	let n = _(e), r = null, i = !1, a = (e) => {
		let n = B(e);
		r = te(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = B(n.get()), a = te(e);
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
var H = class {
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
function U(e) {
	return typeof e == "boolean" ? e : void 0;
}
function ne(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
var re = {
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
function ie(e) {
	let t = [], n = /([MmLlHhVvCcSsQqTtAaZz])|([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)|([\s,]+)/y, r = 0;
	for (; r < e.length;) {
		n.lastIndex = r;
		let i = n.exec(e);
		if (!i || (r = n.lastIndex, i[1] ? t.push(i[1]) : i[2] !== void 0 && t.push(Number(i[2])), t.length > 8e5)) return null;
	}
	return t;
}
function ae(e, t, n, r, i, a, o) {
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
function W(e) {
	if (typeof e != "string" || e.length > 2e6) return null;
	let t = ie(e);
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
			if (re[u] === void 0) return null;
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
				n.push(...ae(a, e, t, r, i, o, s)), a = s;
			}
			if (s = m, c = h, n.length > 1e5) return null;
		}
	} catch {
		return null;
	}
	return n;
}
var oe = (e) => String(+e.toFixed(3)), se = (e) => `${oe(e[0])},${oe(e[1])}`, G = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n];
function ce(e, t = .25) {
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
				G(i, s.c, 2 / 3),
				G(s.p, s.c, 2 / 3),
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
function le(e) {
	return e.filter((e) => e.length >= 2).map((e) => `M${e.map(se).join("L")}Z`).join("");
}
// src/addons/paint/brush.ts
var K = [
	"normal",
	"multiply",
	"screen",
	"overlay",
	"darken",
	"lighten",
	"color-dodge",
	"color-burn",
	"hard-light",
	"soft-light",
	"difference",
	"exclusion",
	"hue",
	"saturation",
	"color",
	"luminosity"
];
function ue(e) {
	return e === "normal" ? "source-over" : e;
}
var de = {
	size: 24,
	hardness: .7,
	opacity: 1,
	spacing: .12,
	color: "#000000",
	tool: "paint",
	smoothing: .5,
	pressure: !0,
	tip: "",
	angle: 0,
	angleFollow: !1,
	angleJitter: 0,
	sizeJitter: 0,
	scatter: 0,
	roundness: 1,
	tremble: 0,
	blend: "normal"
}, fe = (e, t, n) => Math.max(t, Math.min(n, e)), pe = /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/-]+\)|[a-z]{3,20})$/i;
function me(e, t) {
	let n = { ...e };
	if (!t || typeof t != "object") return n;
	let r = (e) => e === "" || e == null ? NaN : Number(e);
	if (Number.isFinite(r(t.size)) && (n.size = fe(r(t.size), 1, 512)), Number.isFinite(r(t.hardness)) && (n.hardness = fe(r(t.hardness), 0, 1)), Number.isFinite(r(t.opacity)) && (n.opacity = fe(r(t.opacity), .01, 1)), Number.isFinite(r(t.spacing)) && (n.spacing = fe(r(t.spacing), .02, 2)), Number.isFinite(r(t.smoothing)) && (n.smoothing = fe(r(t.smoothing), 0, .95)), typeof t.color == "string" && pe.test(t.color.trim()) && (n.color = t.color.trim()), (t.tool === "paint" || t.tool === "erase") && (n.tool = t.tool), typeof t.pressure == "boolean" && (n.pressure = t.pressure), typeof t.tip == "string") {
		let e = t.tip.trim();
		e ? e.length <= 2e4 && W(e) && (n.tip = e) : n.tip = "";
	}
	return Number.isFinite(r(t.angle)) && (n.angle = fe(r(t.angle), -360, 360)), typeof t.angleFollow == "boolean" && (n.angleFollow = t.angleFollow), Number.isFinite(r(t.angleJitter)) && (n.angleJitter = fe(r(t.angleJitter), 0, 180)), Number.isFinite(r(t.sizeJitter)) && (n.sizeJitter = fe(r(t.sizeJitter), 0, 1)), Number.isFinite(r(t.scatter)) && (n.scatter = fe(r(t.scatter), 0, 3)), Number.isFinite(r(t.roundness)) && (n.roundness = fe(r(t.roundness), .05, 1)), Number.isFinite(r(t.tremble)) && (n.tremble = fe(r(t.tremble), 0, 1)), typeof t.blend == "string" && K.includes(t.blend) && (n.blend = t.blend), n;
}
function he(e, t) {
	return Math.max(1, e.size * (e.pressure ? .2 + .8 * fe(t, 0, 1) : 1));
}
var ge = class {
	constructor() {
		this.cur = null;
	}
	reset() {
		this.cur = null;
	}
	feed(e, t) {
		if (!this.cur || t <= 0) return this.cur = { ...e };
		let n = 1 - fe(t, 0, .95);
		return this.cur = {
			x: this.cur.x + (e.x - this.cur.x) * n,
			y: this.cur.y + (e.y - this.cur.y) * n,
			p: this.cur.p + (e.p - this.cur.p) * n
		}, { ...this.cur };
	}
	get position() {
		return this.cur ? { ...this.cur } : null;
	}
}, _e = class {
	constructor() {
		this.last = null, this.carry = 0;
	}
	reset() {
		this.last = null, this.carry = 0;
	}
	walk(e, t, n = 2e3) {
		let r = [];
		if (!this.last) return this.last = { ...e }, r.push({
			...e,
			a: e.a ?? 0
		}), r;
		let i = this.last, a = e.x - i.x, o = e.y - i.y, s = Math.hypot(a, o);
		if (s === 0) return r;
		let c = Math.atan2(o, a), l = 0, u = this.carry;
		for (;;) {
			let d = i.p + (e.p - i.p) * l, f = Math.max(.5, he(t, d) * t.spacing) - u, p = s * (1 - l);
			if (f > p) {
				this.carry = u + p;
				break;
			}
			if (l += f / s, u = 0, r.push({
				x: i.x + a * l,
				y: i.y + o * l,
				p: i.p + (e.p - i.p) * l,
				a: c
			}), r.length >= n) {
				this.carry = 0;
				break;
			}
		}
		return this.last = { ...e }, r;
	}
};
function ve(e) {
	let t = e >>> 0;
	return () => {
		t = t + 1831565813 >>> 0;
		let e = t;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
function ye(e, t, n) {
	let r = he(t, e.p), i = t.sizeJitter > 0 ? 1 - t.sizeJitter * n() : (n(), 1), a = Math.max(.5, r * i), o = e.x, s = e.y, c = n() * Math.PI * 2, l = Math.sqrt(n());
	t.scatter > 0 && (o += Math.cos(c) * l * t.scatter * r, s += Math.sin(c) * l * t.scatter * r);
	let u = (n() * 2 - 1) * t.angleJitter, d = (t.angle + u) * Math.PI / 180 + (t.angleFollow ? e.a ?? 0 : 0);
	return {
		x: o,
		y: s,
		size: a,
		rot: d,
		squash: t.roundness
	};
}
function be(e, t) {
	let n = (e) => {
		let n = e * 374761393 + t * 668265263 | 0;
		return n = Math.imul(n ^ n >>> 13, 1274126177), ((n ^ n >>> 16) >>> 0) / 4294967296;
	}, r = Math.floor(e), i = e - r, a = i * i * (3 - 2 * i);
	return n(r) * (1 - a) + n(r + 1) * a;
}
var xe = class {
	constructor(e) {
		this.seed = e, this.dist = 0, this.prev = null, this.dir = {
			x: 1,
			y: 0
		};
	}
	apply(e, t, n, r, i) {
		if (!(r > 0)) return this.prev = {
			x: e,
			y: t
		}, {
			x: e,
			y: t,
			p: n
		};
		if (this.prev) {
			let n = e - this.prev.x, r = t - this.prev.y, i = Math.hypot(n, r);
			i > 1e-6 && (this.dist += i, this.dir = {
				x: n / i,
				y: r / i
			});
		}
		this.prev = {
			x: e,
			y: t
		};
		let a = Math.max(6, i * 1.6), o = this.dist / a, s = (be(o, this.seed) * 2 - 1 + (be(o * 3.1, this.seed + 7) * 2 - 1) * .35) * r * i * .5, c = 1 - r * .55 * be(o * 1.7, this.seed + 13);
		return {
			x: e - this.dir.y * s,
			y: t + this.dir.x * s,
			p: n * c
		};
	}
}, Se = [
	"tool",
	"color",
	"size",
	"hardness",
	"opacity",
	"spacing",
	"smoothing",
	"pressure",
	"tip",
	"angle",
	"angleFollow",
	"angleJitter",
	"sizeJitter",
	"scatter",
	"roundness",
	"tremble",
	"blend",
	"simplify",
	"flatten"
];
function Ce(e) {
	let t = typeof e == "string" ? e : e && typeof e == "object" && !Array.isArray(e) && typeof e.url == "string" && !Array.isArray(e.strokes) ? e.url : null;
	if (!t) return null;
	let n = t.trim();
	return /^(https:|blob:)/i.test(n) || /^data:application\/json[;,]/i.test(n) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(n) ? n : null;
}
var we = 2e4, Te = 1e6, Ee = 2e4, De = 1e5, Oe = (e) => typeof e == "number" && Number.isFinite(e);
function ke(e, t) {
	if (!Array.isArray(e)) return [];
	let n = [], r = (e, r, i) => {
		!Oe(e) || !Oe(r) || Math.abs(e) > De || Math.abs(r) > De || n.length / 3 >= Ee || t.n <= 0 || (t.n--, n.push(e, r, Oe(i) ? Math.max(0, Math.min(1, i)) : .7));
	};
	if (e.length && Array.isArray(e[0])) for (let t of e) Array.isArray(t) && r(t[0], t[1], t[2]);
	else for (let t = 0; t + 2 < e.length; t += 3) r(e[t], e[t + 1], e[t + 2]);
	return n;
}
function Ae(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : null;
	if (!t || !Array.isArray(t.strokes)) return null;
	let n = Oe(t.width) && t.width > 0 && t.width <= De ? t.width : 0, r = Oe(t.height) && t.height > 0 && t.height <= De ? t.height : 0, i = { n: Te }, a = [], o = t.strokes.length > we, s = {};
	for (let e of t.strokes.slice(0, we)) {
		if (!e || typeof e != "object" || Array.isArray(e)) continue;
		let t = e;
		t.reset === !0 && (s = {});
		let n = { ...s };
		for (let e of Se) t[e] !== void 0 && (n[e] = t[e]);
		s = n;
		let r = ke(t.pts, i);
		r.length && a.push({
			brush: { ...s },
			pts: r,
			curve: t.curve !== !1
		});
	}
	if (i.n <= 0 && (o = !0), !a.length) return null;
	let c = n, l = r;
	if (!(c > 0 && l > 0)) {
		let e = -Infinity, t = -Infinity;
		for (let n of a) for (let r = 0; r < n.pts.length; r += 3) e = Math.max(e, n.pts[r]), t = Math.max(t, n.pts[r + 1]);
		c ||= Math.max(1, e), l ||= Math.max(1, t);
	}
	return {
		width: c,
		height: l,
		strokes: a,
		truncated: o
	};
}
function je(e) {
	let t = Ce(e);
	if (t) return `url:${t}`;
	try {
		let t = JSON.stringify(e) ?? "", n = 2166136261;
		for (let e = 0; e < t.length; e++) n = Math.imul(n ^ t.charCodeAt(e), 16777619);
		return `${t.length}:${(n >>> 0).toString(36)}`;
	} catch {
		return "";
	}
}
function Me(e, t, n, r) {
	let i = Math.min(n * .9 / e, r * .9 / t);
	return {
		k: i,
		ox: (n - e * i) / 2,
		oy: (r - t * i) / 2
	};
}
function Ne(e, t, n, r = 2e4) {
	let i = e.length / 3;
	if (i < 2) return e.slice();
	let a = [
		e[0],
		e[1],
		e[2]
	], o = (t) => {
		let n = Math.max(0, Math.min(i - 1, t)) * 3;
		return [
			e[n],
			e[n + 1],
			e[n + 2]
		];
	};
	for (let e = 0; e < i - 1; e++) {
		let s = o(e - 1), c = o(e), l = o(e + 1), u = o(e + 2), d = Math.hypot(l[0] - c[0], l[1] - c[1]), f = Math.max(1, Math.min(200, Math.ceil(d / Math.max(.5, t))));
		for (let e = 1; e <= f; e++) {
			if (a.length / 3 >= r) return a;
			let t = e / f, o, d;
			if (n && i > 2) {
				let e = t * t, n = e * t, r = (r, i, a, o) => .5 * (2 * i + (-r + a) * t + (2 * r - 5 * i + 4 * a - o) * e + (-r + 3 * i - 3 * a + o) * n);
				o = r(s[0], c[0], l[0], u[0]), d = r(s[1], c[1], l[1], u[1]);
			} else o = c[0] + (l[0] - c[0]) * t, d = c[1] + (l[1] - c[1]) * t;
			a.push(o, d, c[2] + (l[2] - c[2]) * t);
		}
	}
	return a;
}
// src/addons/paint/tip.ts
var Pe = /* @__PURE__ */ new Map();
function Fe(e) {
	if (Pe.has(e)) return Pe.get(e) ?? null;
	Pe.size > 64 && Pe.clear();
	let t = null, n = W(e);
	if (n) {
		let r = Infinity, i = Infinity, a = -Infinity, o = -Infinity;
		for (let { ring: e } of ce(n, .05)) for (let [t, n] of e) t < r && (r = t), t > a && (a = t), n < i && (i = n), n > o && (o = n);
		let s = Math.max(a - r, o - i);
		Number.isFinite(s) && s > 1e-9 && (t = {
			d: e,
			cx: (r + a) / 2,
			cy: (i + o) / 2,
			k: 1 / s
		});
	}
	return Pe.set(e, t), t;
}
function Ie(e, t, n, r, i, a = 1) {
	let o = (e) => Number(e.toPrecision(7)), s = i * 180 / Math.PI, c = r * e.k;
	return `translate(${o(t)} ${o(n)})${s ? ` rotate(${o(s)})` : ""} scale(${o(c * a)} ${o(c)}) translate(${o(-e.cx)} ${o(-e.cy)})`;
}
function Le(e, t, n, r, i, a, o, s = 1) {
	e.save(), e.translate(r, i), o && e.rotate(o);
	let c = a * n.k;
	e.scale(c * s, c), e.translate(-n.cx, -n.cy), e.fill(t, "nonzero"), e.restore();
}
function Re(e) {
	if (typeof e == "string") return e;
	if (e && typeof e == "object") {
		let t = e;
		if (typeof t.d == "string") return t.d;
		if (t.shape && typeof t.shape.d == "string") return t.shape.d;
	}
	return "";
}
// src/addons/vector/geometry.ts
function ze(e) {
	let t = 0;
	for (let n = 0, r = e.length; n < r; n++) {
		let [i, a] = e[n], [o, s] = e[(n + 1) % r];
		t += i * s - o * a;
	}
	return t / 2;
}
var Be = (e) => Math.abs(ze(e));
function Ve(e) {
	return e.reduce((e, t, n) => e + (n === 0 ? Be(t) : -Be(t)), 0);
}
var He = (e) => e.reduce((e, t) => e + Ve(t), 0);
function Ue(e) {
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
function We(e) {
	let t = [];
	for (let n of e) n[0] && t.push(...n[0]);
	return Ue(t);
}
function Ge(e, t) {
	let n = Math.min(e.x, t.x), r = Math.min(e.y, t.y);
	return {
		x: n,
		y: r,
		w: Math.max(e.x + e.w, t.x + t.w) - n,
		h: Math.max(e.y + e.h, t.y + t.h) - r
	};
}
var Ke = (e, t) => e.x <= t.x + t.w && e.x + e.w >= t.x && e.y <= t.y + t.h && e.y + e.h >= t.y;
function qe(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
function Je(e, t = 1e-9) {
	let n = [];
	for (let r of e) {
		let e = n[n.length - 1];
		(!e || Math.abs(e[0] - r[0]) > t || Math.abs(e[1] - r[1]) > t) && n.push(r);
	}
	for (; n.length > 1 && Math.abs(n[0][0] - n[n.length - 1][0]) <= t && Math.abs(n[0][1] - n[n.length - 1][1]) <= t;) n.pop();
	return n;
}
function Ye(e) {
	let t = e.map((e) => Je(e)).filter((e) => e.length >= 3 && Be(e) > 1e-12), n = t.map((e, t) => ({
		r: e,
		i: t,
		a: Be(e)
	})).sort((e, t) => t.a - e.a), r = Array(t.length).fill(-1), i = Array(t.length).fill(0);
	for (let e = 0; e < n.length; e++) {
		let t = n[e], a = -1;
		for (let r = e - 1; r >= 0; r--) qe(t.r[0], n[r].r) && (a === -1 || n[r].a < n[a].a) && (a = r);
		a >= 0 && (r[t.i] = n[a].i, i[t.i] = i[n[a].i] + 1);
	}
	let a = /* @__PURE__ */ new Map();
	for (let { r: e, i: t } of n) i[t] % 2 == 0 && a.set(t, [e]);
	for (let { r: e, i: t } of n) i[t] % 2 == 1 && a.get(r[t])?.push(e);
	return [...a.values()];
}
// src/addons/vector/ops.ts
var Xe = /* @__PURE__ */ z((/* @__PURE__ */ R(((e, t, n) => {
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
			let s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, E, M, N = e - i, P = n - i, F = t - a, I = r - a;
			b = N * I, f = C * N, p = f - (f - N), m = N - p, f = C * I, h = f - (f - I), g = I - h, x = m * g - (b - p * h - m * h - p * g), S = F * P, f = C * F, p = f - (f - F), m = F - p, f = C * P, h = f - (f - P), g = P - h, E = m * g - (S - p * h - m * h - p * g), _ = x - E, d = x - _, D[0] = x - (_ + d) + (d - E), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, D[1] = y - (_ + d) + (d - S), M = v + _, d = M - v, D[2] = v - (M - d) + (_ - d), D[3] = M;
			let L = T(4, D), R = 22204460492503146e-32 * o;
			if (L >= R || -L >= R || (d = e - N, s = e - (N + d) + (d - i), d = n - P, l = n - (P + d) + (d - i), d = t - F, c = t - (F + d) + (d - a), d = r - I, u = r - (I + d) + (d - a), s === 0 && c === 0 && l === 0 && u === 0) || (R = 11093356479670487e-47 * o + 33306690738754706e-32 * Math.abs(L), L += N * u + I * s - (F * l + P * c), L >= R || -L >= R)) return L;
			b = s * I, f = C * s, p = f - (f - s), m = s - p, f = C * I, h = f - (f - I), g = I - h, x = m * g - (b - p * h - m * h - p * g), S = c * P, f = C * c, p = f - (f - c), m = c - p, f = C * P, h = f - (f - P), g = P - h, E = m * g - (S - p * h - m * h - p * g), _ = x - E, d = x - _, j[0] = x - (_ + d) + (d - E), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, j[1] = y - (_ + d) + (d - S), M = v + _, d = M - v, j[2] = v - (M - d) + (_ - d), j[3] = M;
			let ee = w(4, D, 4, j, O);
			b = N * u, f = C * N, p = f - (f - N), m = N - p, f = C * u, h = f - (f - u), g = u - h, x = m * g - (b - p * h - m * h - p * g), S = F * l, f = C * F, p = f - (f - F), m = F - p, f = C * l, h = f - (f - l), g = l - h, E = m * g - (S - p * h - m * h - p * g), _ = x - E, d = x - _, j[0] = x - (_ + d) + (d - E), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, j[1] = y - (_ + d) + (d - S), M = v + _, d = M - v, j[2] = v - (M - d) + (_ - d), j[3] = M;
			let z = w(ee, O, 4, j, k);
			b = s * u, f = C * s, p = f - (f - s), m = s - p, f = C * u, h = f - (f - u), g = u - h, x = m * g - (b - p * h - m * h - p * g), S = c * l, f = C * c, p = f - (f - c), m = c - p, f = C * l, h = f - (f - l), g = l - h, E = m * g - (S - p * h - m * h - p * g), _ = x - E, d = x - _, j[0] = x - (_ + d) + (d - E), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, j[1] = y - (_ + d) + (d - S), M = v + _, d = M - v, j[2] = v - (M - d) + (_ - d), j[3] = M;
			let B = w(z, k, 4, j, A);
			return A[B - 1];
		}
		function N(e, t, n, r, i, a) {
			let o = (t - a) * (n - i), s = (e - i) * (r - a), c = o - s, l = Math.abs(o + s);
			return Math.abs(c) >= 33306690738754716e-32 * l ? c : -M(e, t, n, r, i, a, l);
		}
		let P = (e, t) => e.x * t.y - e.y * t.x, F = (e, t) => e.x * t.x + e.y * t.y, I = (e, t, n) => {
			let r = N(e.x, e.y, t.x, t.y, n.x, n.y);
			return r > 0 ? -1 : +(r < 0);
		}, L = (e) => Math.sqrt(F(e, e)), R = (e, t, n) => {
			let r = {
				x: t.x - e.x,
				y: t.y - e.y
			}, i = {
				x: n.x - e.x,
				y: n.y - e.y
			};
			return P(i, r) / L(i) / L(r);
		}, ee = (e, t, n) => {
			let r = {
				x: t.x - e.x,
				y: t.y - e.y
			}, i = {
				x: n.x - e.x,
				y: n.y - e.y
			};
			return F(i, r) / L(i) / L(r);
		}, z = (e, t, n) => t.y === 0 ? null : {
			x: e.x + t.x / t.y * (n - e.y),
			y: n
		}, B = (e, t, n) => t.x === 0 ? null : {
			x: n,
			y: e.y + t.y / t.x * (n - e.x)
		}, te = (e, t, n, r) => {
			if (t.x === 0) return B(n, r, e.x);
			if (r.x === 0) return B(e, t, n.x);
			if (t.y === 0) return z(n, r, e.y);
			if (r.y === 0) return z(e, t, n.y);
			let i = P(t, r);
			if (i == 0) return null;
			let a = {
				x: n.x - e.x,
				y: n.y - e.y
			}, o = P(a, t) / i, s = P(a, r) / i, c = e.x + s * t.x, l = n.x + o * r.x, u = e.y + s * t.y, d = n.y + o * r.y;
			return {
				x: (c + l) / 2,
				y: (u + d) / 2
			};
		};
		class V {
			static compare(e, t) {
				let n = V.comparePoints(e.point, t.point);
				return n === 0 ? (e.point !== t.point && e.link(t), e.isLeft === t.isLeft ? U.compare(e.segment, t.segment) : e.isLeft ? 1 : -1) : n;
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
						sine: R(this.point, e.point, r.point),
						cosine: ee(this.point, e.point, r.point)
					});
				};
				return (e, r) => {
					t.has(e) || n(e), t.has(r) || n(r);
					let { sine: i, cosine: a } = t.get(e), { sine: o, cosine: s } = t.get(r);
					return i >= 0 && o >= 0 ? a < s ? 1 : a > s ? -1 : 0 : i < 0 && o < 0 ? a < s ? -1 : +(a > s) : o < i ? -1 : +(o > i);
				};
			}
		}
		let H = 0;
		class U {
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
				this.id = ++H, this.leftSE = e, e.segment = this, e.otherSE = t, this.rightSE = t, t.segment = this, t.otherSE = e, this.rings = n, this.windings = r;
			}
			static fromRing(e, t, n) {
				let r, i, a, o = V.comparePoints(e, t);
				if (o < 0) r = e, i = t, a = 1;
				else if (o > 0) r = t, i = e, a = -1;
				else throw Error(`Tried to create degenerate segment at [${e.x}, ${e.y}]`);
				let s = new V(r, !0), c = new V(i, !1);
				return new U(s, c, [n], [a]);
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
				let f = te(i, this.vector(), o, e.vector());
				return f === null || !h(r, f) ? null : S.round(f.x, f.y);
			}
			split(e) {
				let t = [], n = e.events !== void 0, r = new V(e, !0), i = new V(e, !1), a = this.rightSE;
				this.replaceRightSE(i), t.push(i), t.push(r);
				let o = new U(r, a, this.rings.slice(), this.windings.slice());
				return V.comparePoints(o.leftSE.point, o.rightSE.point) > 0 && o.swapEvents(), V.comparePoints(this.leftSE.point, this.rightSE.point) > 0 && this.swapEvents(), n && (r.checkForConsuming(), i.checkForConsuming()), t;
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
				let r = U.compare(t, n);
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
				switch (K.type) {
					case "union": {
						let n = e.length === 0, r = t.length === 0;
						this._isInResult = n !== r;
						break;
					}
					case "intersection": {
						let n, r;
						e.length < t.length ? (n = e.length, r = t.length) : (n = t.length, r = e.length), this._isInResult = r === K.numMultiPolys && n < r;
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
					default: throw Error(`Unrecognized operation type found ${K.type}`);
				}
				return this._isInResult;
			}
		}
		class ne {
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
					(n.x !== i.x || n.y !== i.y) && (this.segments.push(U.fromRing(i, n, this)), n.x < this.bbox.ll.x && (this.bbox.ll.x = n.x), n.y < this.bbox.ll.y && (this.bbox.ll.y = n.y), n.x > this.bbox.ur.x && (this.bbox.ur.x = n.x), n.y > this.bbox.ur.y && (this.bbox.ur.y = n.y), i = n);
				}
				(r.x !== i.x || r.y !== i.y) && this.segments.push(U.fromRing(i, r, this));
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
		class re {
			constructor(e, t) {
				if (!Array.isArray(e)) throw Error("Input geometry is not a valid Polygon or MultiPolygon");
				this.exteriorRing = new ne(e[0], this, !0), this.bbox = {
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
					let n = new ne(e[t], this, !1);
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
		class ie {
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
					let n = new re(e[t], this);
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
		class ae {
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
							r.unshift(r[0].otherSE), t.push(new ae(r.reverse()));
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
					t.push(new ae(s));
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
					I(r, e, i) !== 0 && (t.push(r), e = r);
				}
				if (t.length === 1) return null;
				let n = t[0], r = t[1];
				I(n, e, r) === 0 && t.shift(), t.push(t[0]);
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
					V.compare(e, n) > 0 && (e = n);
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
		class W {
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
		class oe {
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
						if (r.isExteriorRing()) t.push(new W(r));
						else {
							let e = r.enclosingRing();
							e.poly || t.push(new W(e)), e.poly.addInterior(r);
						}
					}
				}
				return t;
			}
		}
		class se {
			constructor(e) {
				let t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : U.compare;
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
						e = r === null ? i : i === null || V.comparePoints(r, i) <= 0 ? r : i, this.queue.remove(t.rightSE), n.push(t.rightSE);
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
		let G = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_QUEUE_SIZE || 1e6, ce = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS || 1e6;
		class le {
			run(e, t, n) {
				K.type = e, S.reset();
				let r = [new ie(t, !0)];
				for (let e = 0, t = n.length; e < t; e++) r.push(new ie(n[e], !1));
				if (K.numMultiPolys = r.length, K.type === "difference") {
					let e = r[0], t = 1;
					for (; t < r.length;) g(r[t].bbox, e.bbox) === null ? r.splice(t, 1) : t++;
				}
				if (K.type === "intersection") for (let e = 0, t = r.length; e < t; e++) {
					let t = r[e];
					for (let n = e + 1, i = r.length; n < i; n++) if (g(t.bbox, r[n].bbox) === null) return [];
				}
				let i = new c(V.compare);
				for (let e = 0, t = r.length; e < t; e++) {
					let t = r[e].getSweepEvents();
					for (let e = 0, n = t.length; e < n; e++) if (i.insert(t[e]), i.size > G) throw Error("Infinite loop when putting segment endpoints in a priority queue (queue size too big).");
				}
				let a = new se(i), o = i.size, s = i.pop();
				for (; s;) {
					let e = s.key;
					if (i.size === o) {
						let t = e.segment;
						throw Error(`Unable to pop() ${e.isLeft ? "left" : "right"} SweepEvent [${e.point.x}, ${e.point.y}] from segment #${t.id} [${t.leftSE.point.x}, ${t.leftSE.point.y}] -> [${t.rightSE.point.x}, ${t.rightSE.point.y}] from queue.`);
					}
					if (i.size > G) throw Error("Infinite loop when passing sweep line over endpoints (queue size too big).");
					if (a.segments.length > ce) throw Error("Infinite loop when passing sweep line over endpoints (too many sweep line segments).");
					let t = a.process(e);
					for (let e = 0, n = t.length; e < n; e++) {
						let n = t[e];
						n.consumedBy === void 0 && i.insert(n);
					}
					o = i.size, s = i.pop();
				}
				S.reset();
				let l = ae.factory(a.segments);
				return new oe(l).getGeom();
			}
		}
		let K = new le();
		return {
			union: function(e) {
				var t = [...arguments].slice(1);
				return K.run("union", e, t);
			},
			intersection: function(e) {
				var t = [...arguments].slice(1);
				return K.run("intersection", e, t);
			},
			xor: function(e) {
				var t = [...arguments].slice(1);
				return K.run("xor", e, t);
			},
			difference: function(e) {
				var t = [...arguments].slice(1);
				return K.run("difference", e, t);
			}
		};
	}));
})))(), 1), Ze = (e) => [...e, e[0]], Qe = (e) => e.map((e) => e.map(Ze)), $e = (e) => e.map((e) => e.map((e) => Je(e))).filter((e) => e.length && e[0].length >= 3);
function et(e, t = .25) {
	let n = W(e);
	return n ? Ye(ce(n, t).filter((e) => e.closed || e.ring.length >= 3).map((e) => e.ring)) : null;
}
function tt(e, t, ...n) {
	if (!t.length && e !== "union") return e === "xor" ? n.reduce((e, t) => e.length ? tt("union", e, t) : t, []) : [];
	let r = Qe(t), i = n.filter((e) => e.length).map(Qe);
	return i.length ? $e((e === "union" ? Xe.default.union : e === "intersect" ? Xe.default.intersection : e === "difference" ? Xe.default.difference : Xe.default.xor)(r, ...i)) : e === "intersect" && n.length ? [] : t;
}
function nt(e, t, n) {
	let r = [];
	for (let i = 0; i < n; i++) {
		let a = i / n * Math.PI * 2;
		r.push([e[0] + t * Math.cos(a), e[1] + t * Math.sin(a)]);
	}
	return r;
}
function rt(e, t, n) {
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
function it(e, t, n = 16) {
	if (!e.length || !Number.isFinite(t) || t === 0) return e;
	let r = Math.abs(t), i = Math.max(6, Math.min(64, Math.round(n))), a = [];
	for (let t of e) for (let e of t) for (let t = 0; t < e.length; t++) {
		let n = e[t], o = e[(t + 1) % e.length], s = rt(n, o, r);
		s && a.push(s), a.push(nt(n, r, i));
	}
	if (!a.length) return e;
	let o;
	for (let n of [
		r * 1e-6,
		r * 1e-4,
		r * .01
	]) try {
		let r = at(a.map((e) => [[e.map((e) => [Math.round(e[0] / n) * n, Math.round(e[1] / n) * n])]]));
		return tt(t > 0 ? "union" : "difference", e, r);
	} catch (e) {
		o = e;
	}
	throw o instanceof Error ? o : /* @__PURE__ */ Error("décalage impossible");
}
function at(e) {
	let t = e;
	for (; t.length > 1;) {
		let e = [];
		for (let n = 0; n < t.length; n += 8) e.push(tt("union", t[n], ...t.slice(n + 1, n + 8)));
		t = e;
	}
	return t[0] ?? [];
}
function ot(e, t, n) {
	let r = n[0] - t[0], i = n[1] - t[1], a = r * r + i * i;
	if (a === 0) return Math.hypot(e[0] - t[0], e[1] - t[1]);
	let o = Math.max(0, Math.min(1, ((e[0] - t[0]) * r + (e[1] - t[1]) * i) / a));
	return Math.hypot(e[0] - (t[0] + o * r), e[1] - (t[1] + o * i));
}
function st(e, t) {
	if (e.length <= 2 || !(t > 0)) return e;
	let n = new Uint8Array(e.length);
	n[0] = n[e.length - 1] = 1;
	let r = [[0, e.length - 1]];
	for (; r.length;) {
		let [i, a] = r.pop(), o = 0, s = -1;
		for (let t = i + 1; t < a; t++) {
			let n = ot(e[t], e[i], e[a]);
			n > o && (o = n, s = t);
		}
		s >= 0 && o > t && (n[s] = 1, r.push([i, s], [s, a]));
	}
	return e.filter((e, t) => n[t]);
}
function ct(e, t) {
	if (e.length <= 4 || !(t > 0)) return e;
	let n = 0, r = -1;
	for (let t = 0; t < e.length; t++) {
		let i = Math.hypot(e[t][0] - e[0][0], e[t][1] - e[0][1]);
		i > r && (r = i, n = t);
	}
	let i = st(e.slice(0, n + 1), t), a = st([...e.slice(n), e[0]], t), o = Je([...i.slice(0, -1), ...a.slice(0, -1)]);
	return o.length >= 3 ? o : e;
}
function lt(e, t) {
	return e.map((e) => e.map((e) => ct(e, t)).filter((e) => e.length >= 3 && Be(e) > t * t * .01)).filter((e) => e.length && e[0].length >= 3);
}
var ut = (e) => String(+e.toFixed(3)), dt = (e) => `${ut(e[0])},${ut(e[1])}`;
function ft(e, t) {
	let n = e.length;
	if (n < 3) return "";
	if (!(t > 0)) return `M${e.map(dt).join("L")}Z`;
	let r = "";
	for (let i = 0; i < n; i++) {
		let a = e[(i + n - 1) % n], o = e[i], s = e[(i + 1) % n], c = Math.hypot(a[0] - o[0], a[1] - o[1]), l = Math.hypot(s[0] - o[0], s[1] - o[1]), u = Math.min(t, c / 2, l / 2), d = [o[0] + (a[0] - o[0]) / (c || 1) * u, o[1] + (a[1] - o[1]) / (c || 1) * u], f = [o[0] + (s[0] - o[0]) / (l || 1) * u, o[1] + (s[1] - o[1]) / (l || 1) * u];
		r += `${i === 0 ? "M" : "L"}${dt(d)}Q${dt(o)} ${dt(f)}`;
	}
	return r + "Z";
}
var pt = (e, t) => [e[0] - t[0], e[1] - t[1]], mt = (e, t) => [e[0] + t[0], e[1] + t[1]], ht = (e, t) => [e[0] * t, e[1] * t], gt = (e, t) => e[0] * t[0] + e[1] * t[1], _t = (e) => {
	let t = Math.hypot(e[0], e[1]);
	return t === 0 ? [0, 0] : [e[0] / t, e[1] / t];
}, vt = (e, t) => {
	let n = 1 - t;
	return [n * n * n * e[0][0] + 3 * n * n * t * e[1][0] + 3 * n * t * t * e[2][0] + t * t * t * e[3][0], n * n * n * e[0][1] + 3 * n * n * t * e[1][1] + 3 * n * t * t * e[2][1] + t * t * t * e[3][1]];
}, yt = (e, t) => {
	let n = 1 - t;
	return [3 * n * n * (e[1][0] - e[0][0]) + 6 * n * t * (e[2][0] - e[1][0]) + 3 * t * t * (e[3][0] - e[2][0]), 3 * n * n * (e[1][1] - e[0][1]) + 6 * n * t * (e[2][1] - e[1][1]) + 3 * t * t * (e[3][1] - e[2][1])];
}, bt = (e, t) => {
	let n = 1 - t;
	return [6 * n * (e[2][0] - 2 * e[1][0] + e[0][0]) + 6 * t * (e[3][0] - 2 * e[2][0] + e[1][0]), 6 * n * (e[2][1] - 2 * e[1][1] + e[0][1]) + 6 * t * (e[3][1] - 2 * e[2][1] + e[1][1])];
};
function xt(e) {
	let t = [0];
	for (let n = 1; n < e.length; n++) t.push(t[n - 1] + Math.hypot(e[n][0] - e[n - 1][0], e[n][1] - e[n - 1][1]));
	let n = t[t.length - 1] || 1;
	return t.map((e) => e / n);
}
var St = (e, t) => Math.hypot(e[0] - t[0], e[1] - t[1]);
function Ct(e, t, n, r) {
	let i = e[0], a = e[e.length - 1], o = 0, s = 0, c = 0, l = 0, u = 0;
	for (let d = 0; d < e.length; d++) {
		let f = t[d], p = 1 - f, m = ht(n, 3 * p * p * f), h = ht(r, 3 * p * f * f);
		o += gt(m, m), s += gt(m, h), c += gt(h, h);
		let g = pt(e[d], mt(ht(i, p * p * p + 3 * p * p * f), ht(a, 3 * p * f * f + f * f * f)));
		l += gt(m, g), u += gt(h, g);
	}
	let d = o * c - s * s, f = St(i, a), p = Math.abs(d) > 1e-12 ? (l * c - u * s) / d : NaN, m = Math.abs(d) > 1e-12 ? (o * u - s * l) / d : NaN, h = 1e-6 * f;
	return !(p > h) || !(m > h) ? p = m = f / 3 : (p = Math.min(p, f / 2), m = Math.min(m, f / 2)), [
		i,
		mt(i, ht(n, p)),
		mt(a, ht(r, m)),
		a
	];
}
function wt(e, t, n) {
	return n.map((n, r) => {
		let i = pt(vt(e, n), t[r]), a = yt(e, n), o = bt(e, n), s = gt(a, a) + gt(i, o);
		return s === 0 ? n : Math.min(1, Math.max(0, n - gt(i, a) / s));
	});
}
function Tt(e, t, n) {
	let r = 0, i = Math.floor(t.length / 2);
	for (let a = 1; a < t.length - 1; a++) {
		let o = vt(e, n[a]), s = (o[0] - t[a][0]) ** 2 + (o[1] - t[a][1]) ** 2;
		s > r && (r = s, i = a);
	}
	return [r, i];
}
function Et(e, t, n, r) {
	let i = 0, a = t;
	for (;;) {
		let t = a + r;
		if (t < 0 || t >= e.length) return e[a];
		let o = St(e[a], e[t]);
		if (i + o >= n) {
			let r = o ? (n - i) / o : 0;
			return [e[a][0] + (e[t][0] - e[a][0]) * r, e[a][1] + (e[t][1] - e[a][1]) * r];
		}
		i += o, a = t;
	}
}
function Dt(e, t, n, r) {
	return _t(pt(Et(e, t, n, r), e[t]));
}
function Ot(e, t) {
	let n = [e[0]];
	for (let r = 1; r < e.length; r++) {
		let i = e[r - 1], a = e[r], o = Math.max(1, Math.ceil(St(i, a) / t));
		for (let e = 1; e <= o; e++) n.push([i[0] + (a[0] - i[0]) * e / o, i[1] + (a[1] - i[1]) * e / o]);
	}
	return n;
}
var kt = (e) => e.reduce((t, n, r) => r ? t + St(e[r - 1], n) : 0, 0);
function At(e, t) {
	let n = e[0], r = e[e.length - 1];
	return St(n, r) < 1e-9 ? !1 : e.every((e) => ot(e, n, r) <= t);
}
var jt = 4e3;
function Mt(e, t, n, r, i, a, o = 0) {
	let s = e.length, c = e[0], l = e[s - 1];
	if (s <= 2 || a.length >= jt) {
		let e = _t(pt(l, c)), t = St(c, l) / 3;
		a.push([
			c,
			mt(c, ht(e, t)),
			pt(l, ht(e, t)),
			l
		]);
		return;
	}
	let u = xt(e), d = Ct(e, u, t, n), [f, p] = Tt(d, e, u);
	if (f <= r) return void a.push(d);
	if (f <= r * 16) {
		for (let i = 0; i < 6; i++) if (u = wt(d, e, u), d = Ct(e, u, t, n), [f, p] = Tt(d, e, u), f <= r) return void a.push(d);
	}
	if (o > 40) return void a.push(d);
	p = Math.min(s - 2, Math.max(1, p));
	let m = Math.min(i, kt(e) / 4), h = _t(pt(Et(e, p, m, -1), Et(e, p, m, 1)));
	h[0] === 0 && h[1] === 0 && (h = _t(pt(e[p - 1], e[p + 1]))), Mt(e.slice(0, p + 1), t, h, r, i, a, o + 1), Mt(e.slice(p), ht(h, -1), n, r, i, a, o + 1);
}
function Nt(e, t, n) {
	let r = _t(pt(t, e)), i = _t(pt(n, t));
	return r[0] === 0 && r[1] === 0 || i[0] === 0 && i[1] === 0 ? 0 : Math.acos(Math.max(-1, Math.min(1, gt(r, i))));
}
function Pt(e, t, n, r) {
	let i = e.length, a = (t) => e[(t % i + i) % i], o = t ? [
		...e,
		...e,
		...e
	] : e, s = [];
	for (let e = +!t; e < (t ? i : i - 1); e++) {
		let c = t ? e + i : e, l = Nt(Et(o, c, n, -1), a(e), Et(o, c, n, 1));
		l >= r && s.push({
			i: e,
			a: l
		});
	}
	s.sort((e, t) => t.a - e.a);
	let c = [];
	for (let e of s) c.every((t) => St(a(t), a(e.i)) > n) && c.push(e.i);
	return c.sort((e, t) => e - t);
}
function Ft(e, t, n, r, i, a) {
	if (e.length < 2) return;
	if (e.length === 2 || At(e, t)) {
		Mt([e[0], e[e.length - 1]], [0, 0], [0, 0], 0, n, r);
		return;
	}
	let o = kt(e), s = Ot(e, Math.max(t, o / 800)), c = Math.min(n, o / 4);
	Mt(s, i ?? Dt(s, 0, c, 1), a ?? Dt(s, s.length - 1, c, -1), Math.max(t, 1e-6) ** 2, n, r);
}
function It(e, t, n = !1, r = {}) {
	let i = Je(e.filter((e) => Number.isFinite(e[0]) && Number.isFinite(e[1])));
	if (n && i.length > 1 && St(i[0], i[i.length - 1]) < 1e-9 && (i = i.slice(0, -1)), i.length < 2) return "";
	if (i.length === 2) return `M${dt(i[0])}L${dt(i[1])}${n ? "Z" : ""}`;
	t = Math.max(t, 1e-6);
	let a = kt(n ? [...i, i[0]] : i), o = Math.max(1e-9, Math.min(t * 4, a / 16)), s = (r.cornerDeg ?? 55) * Math.PI / 180, c = r.cornerDeg !== void 0 && r.cornerDeg >= 180 ? [] : Pt(i, n, o, s), l = [];
	if (!n) {
		let e = [
			0,
			...c,
			i.length - 1
		];
		for (let n = 0; n + 1 < e.length; n++) Ft(i.slice(e[n], e[n + 1] + 1), t, o, l);
	} else if (c.length) {
		let e = i.length, n = [...i.slice(c[0]), ...i.slice(0, c[0])], r = [...c.map((t) => (t - c[0] + e) % e), e], a = [...n, n[0]];
		for (let e = 0; e + 1 < r.length; e++) Ft(a.slice(r[e], r[e + 1] + 1), t, o, l);
	} else {
		let e = i.length, n = 1, r = -1;
		for (let t = 1; t < e; t++) {
			let e = St(i[t], i[0]);
			e > r && (r = e, n = t);
		}
		let a = [
			...i,
			...i,
			...i
		], s = (t) => _t(pt(Et(a, t + e, o, 1), Et(a, t + e, o, -1))), c = s(0), u = s(n);
		Ft(i.slice(0, n + 1), t, o, l, c, ht(u, -1)), Ft([...i.slice(n), i[0]], t, o, l, u, ht(c, -1));
	}
	if (!l.length) return "";
	let u = (e) => {
		let t = _t(pt(e[3], e[0])), n = St(e[0], e[3]) / 3;
		return St(e[1], mt(e[0], ht(t, n))) < 1e-9 && St(e[2], pt(e[3], ht(t, n))) < 1e-9;
	}, d = `M${dt(l[0][0])}`;
	for (let e of l) d += u(e) ? `L${dt(e[3])}` : `C${dt(e[1])} ${dt(e[2])} ${dt(e[3])}`;
	return d + (n ? "Z" : "");
}
function Lt(e, t, n = {}) {
	return e.flatMap((e) => e.map((e) => It(e, t, !0, n))).join("");
}
// src/addons/vector/centerline.ts
var Rt = 4e6;
function zt(e, t = {}) {
	let n = Infinity, r = Infinity, i = -Infinity, a = -Infinity;
	for (let t of e) for (let e of t) for (let [t, o] of e) t < n && (n = t), o < r && (r = o), t > i && (i = t), o > a && (a = o);
	let o = {
		lines: [],
		width: 0,
		cell: 0
	};
	if (!(i > n) || !(a > r)) return o;
	let s = Math.max(64, Math.min(2400, t.maxSide ?? 1200)), c = t.cell && t.cell > 0 ? t.cell : Math.max(i - n, a - r) / s, l = ((i - n) / c + 4) * ((a - r) / c + 4);
	l > Rt && (c *= Math.sqrt(l / Rt));
	let u = Math.ceil((i - n) / c) + 4, d = Math.ceil((a - r) / c) + 4, f = n - 2 * c, p = r - 2 * c, m = Bt(e, u, d, f, p, c), h = Vt(m, u, d);
	Ht(m, u, d);
	let g = qt(Gt(Wt(m, u, d), h, u, Math.max(0, (t.prune ?? 0) / c))), _ = t.tolerance && t.tolerance > 0 ? t.tolerance : .7 * c, v = [], y = [];
	for (let e of g) {
		if (e.length < 2) continue;
		let t = e[0], n = e[e.length - 1];
		e.length > 8 && t !== n && Math.abs(t % u - n % u) <= 3 && Math.abs(Math.floor(t / u) - Math.floor(n / u)) <= 3 && e.push(t);
		for (let t of e) y.push(Math.sqrt(h[t]));
		let r = Yt(Jt(e.map((e) => [f + (e % u + .5) * c, p + (Math.floor(e / u) + .5) * c]), e.length > 3 && e[0] === e[e.length - 1]), _);
		r.length >= 2 && v.push(r);
	}
	y.sort((e, t) => e - t);
	let b = y.length ? y[Math.floor(y.length / 2)] : 0;
	return {
		lines: v,
		width: Math.max(c, 2 * b * c),
		cell: c
	};
}
function Bt(e, t, n, r, i, a) {
	let o = new Uint8Array(t * n), s = [];
	for (let t of e) for (let e of t) for (let t = 0; t < e.length; t++) {
		let n = e[t], o = e[(t + 1) % e.length];
		n[1] !== o[1] && s.push([
			(n[0] - r) / a,
			(n[1] - i) / a,
			(o[0] - r) / a,
			(o[1] - i) / a
		]);
	}
	let c = Array.from({ length: n }, () => []);
	s.forEach(([, e, , t], r) => {
		let i = Math.max(0, Math.ceil(Math.min(e, t) - .5)), a = Math.min(n - 1, Math.floor(Math.max(e, t) - .5));
		for (let e = i; e <= a; e++) c[e].push(r);
	});
	let l = [];
	for (let e = 0; e < n; e++) {
		let n = e + .5;
		l.length = 0;
		for (let t of c[e]) {
			let [e, r, i, a] = s[t];
			(r <= n && a > n || a <= n && r > n) && l.push(e + (n - r) / (a - r) * (i - e));
		}
		l.sort((e, t) => e - t);
		for (let n = 0; n + 1 < l.length; n += 2) {
			let r = Math.max(0, Math.ceil(l[n] - .5)), i = Math.min(t - 1, Math.floor(l[n + 1] - .5));
			for (let n = r; n <= i; n++) o[e * t + n] = 1;
		}
	}
	return o;
}
function Vt(e, t, n) {
	let r = 0x56bc75e2d63100000, i = new Float32Array(t * n);
	for (let t = 0; t < i.length; t++) i[t] = e[t] ? r : 0;
	let a = Math.max(t, n), o = new Float64Array(a), s = new Float64Array(a), c = new Int32Array(a), l = new Float64Array(a + 1), u = (e) => {
		let t = 0;
		c[0] = 0, l[0] = -0x56bc75e2d63100000, l[1] = r;
		for (let n = 1; n < e; n++) {
			let e = (o[n] + n * n - (o[c[t]] + c[t] * c[t])) / (2 * n - 2 * c[t]);
			for (; e <= l[t];) t--, e = (o[n] + n * n - (o[c[t]] + c[t] * c[t])) / (2 * n - 2 * c[t]);
			t++, c[t] = n, l[t] = e, l[t + 1] = r;
		}
		t = 0;
		for (let n = 0; n < e; n++) {
			for (; l[t + 1] < n;) t++;
			s[n] = (n - c[t]) * (n - c[t]) + o[c[t]];
		}
	};
	for (let e = 0; e < t; e++) {
		for (let r = 0; r < n; r++) o[r] = i[r * t + e];
		u(n);
		for (let r = 0; r < n; r++) i[r * t + e] = s[r];
	}
	for (let e = 0; e < n; e++) {
		for (let n = 0; n < t; n++) o[n] = i[e * t + n];
		u(t);
		for (let n = 0; n < t; n++) i[e * t + n] = s[n];
	}
	return i;
}
function Ht(e, t, n) {
	let r = [], i = !0;
	for (; i;) {
		i = !1;
		for (let a = 0; a < 2; a++) {
			r.length = 0;
			for (let i = 1; i < n - 1; i++) for (let n = 1; n < t - 1; n++) {
				let o = i * t + n;
				if (!e[o]) continue;
				let s = e[o - t], c = e[o - t + 1], l = e[o + 1], u = e[o + t + 1], d = e[o + t], f = e[o + t - 1], p = e[o - 1], m = e[o - t - 1], h = s + c + l + u + d + f + p + m;
				h < 2 || h > 6 || +(!s && c) + +(!c && l) + +(!l && u) + +(!u && d) + +(!d && f) + +(!f && p) + +(!p && m) + +(!m && s) == 1 && ((a === 0 ? s && l && d || l && d && p : s && l && p || s && d && p) || r.push(o));
			}
			r.length && (i = !0);
			for (let t of r) e[t] = 0;
		}
	}
}
var Ut = (e, t) => [
	e - t - 1,
	e - t,
	e - t + 1,
	e - 1,
	e + 1,
	e + t - 1,
	e + t,
	e + t + 1
];
function Wt(e, t, n) {
	let r = t * n, i = new Uint8Array(r);
	for (let a = 0; a < r; a++) {
		if (!e[a]) continue;
		let r = a % t, o = a / t | 0;
		if (r === 0 || o === 0 || r === t - 1 || o === n - 1) {
			e[a] = 0;
			continue;
		}
		let s = 0;
		for (let n of Ut(a, t)) s += e[n];
		i[a] = s;
	}
	let a = new Int32Array(r).fill(-1), o = 0, s = /* @__PURE__ */ new Set();
	for (let n = 0; n < r; n++) {
		if (!e[n] || a[n] >= 0) continue;
		if (i[n] === 1 || i[n] === 0) {
			a[n] = o, i[n] === 1 && s.add(o), o++;
			continue;
		}
		if (i[n] < 3) continue;
		let r = o++, c = [n];
		for (a[n] = r; c.length;) {
			let n = c.pop();
			for (let o of Ut(n, t)) e[o] && i[o] >= 3 && a[o] < 0 && (a[o] = r, c.push(o));
		}
	}
	let c = [], l = new Uint8Array(r), u = (n, r) => {
		let i = a[n], o = [n, r], s = n, c = r;
		for (; a[c] < 0;) {
			l[c] = 1;
			let n = -1, r = -1;
			for (let u of Ut(c, t)) e[u] && u !== s && (a[u] >= 0 ? (a[u] !== i || o.length > 3) && (r = u) : l[u] || (n = u));
			let u = r >= 0 ? r : n;
			if (u < 0) break;
			o.push(u), s = c, c = u;
		}
		return {
			a: i,
			b: a[c] >= 0 ? a[c] : -1,
			path: o
		};
	};
	for (let n = 0; n < r; n++) if (!(!e[n] || a[n] < 0)) {
		for (let r of Ut(n, t)) if (e[r]) {
			if (a[r] < 0) l[r] || c.push(u(n, r));
			else if (a[r] !== a[n] && n < r) {
				let e = a[n], t = a[r];
				c.some((n) => n.path.length === 2 && (n.a === e && n.b === t || n.a === t && n.b === e)) || c.push({
					a: e,
					b: t,
					path: [n, r]
				});
			}
		}
	}
	for (let n = 0; n < r; n++) {
		if (!e[n] || a[n] >= 0 || l[n]) continue;
		let r = [n];
		l[n] = 1;
		let i = n;
		for (;;) {
			let n = -1;
			for (let r of Ut(i, t)) if (e[r] && !l[r]) {
				n = r;
				break;
			}
			if (n < 0) break;
			l[n] = 1, r.push(n), i = n;
		}
		r.push(n), c.push({
			a: -1,
			b: -1,
			path: r
		});
	}
	return {
		edges: c,
		nodeOf: a,
		endpoints: s
	};
}
function Gt(e, t, n, r) {
	let i = e.edges.filter((e) => e.path.length >= 2);
	for (let e = 0; e < 3; e++) {
		let e = /* @__PURE__ */ new Map();
		for (let t of i) t.a >= 0 && e.set(t.a, (e.get(t.a) ?? 0) + 1), t.b >= 0 && e.set(t.b, (e.get(t.b) ?? 0) + 1);
		let a = i.length;
		if (i = i.filter((i) => {
			let a = i.a >= 0 ? e.get(i.a) ?? 0 : 0, o = i.b >= 0 ? e.get(i.b) ?? 0 : 0;
			if (!(a === 1 && o >= 3 || o === 1 && a >= 3)) return !0;
			let s = a >= 3 ? i.path[0] : i.path[i.path.length - 1];
			return Kt(i.path, n) > Math.sqrt(t[s]) * 1.6 + r;
		}), i.length === a) break;
	}
	return i;
}
function Kt(e, t) {
	let n = 0;
	for (let r = 1; r < e.length; r++) {
		let i = e[r] % t - e[r - 1] % t, a = Math.floor(e[r] / t) - Math.floor(e[r - 1] / t);
		n += Math.hypot(i, a);
	}
	return n;
}
function qt(e) {
	let t = /* @__PURE__ */ new Map();
	e.forEach((e, n) => {
		e.a >= 0 && t.set(e.a, [...t.get(e.a) ?? [], n]), e.b >= 0 && e.b !== e.a && t.set(e.b, [...t.get(e.b) ?? [], n]);
	});
	let n = new Uint8Array(e.length), r = [], i = (r, i, a) => {
		let o = i, s = a;
		for (;;) {
			let i = t.get(o);
			if (!i || i.length !== 2) return r;
			let a = i[0] === s ? i[1] : i[0];
			if (n[a]) return r;
			n[a] = 1;
			let c = e[a], l = c.a === o, u = l ? c.path : [...c.path].reverse();
			if (r.push(...u.slice(1)), o = l ? c.b : c.a, s = a, o < 0) return r;
		}
	}, a = e.map((e, t) => t).sort((n, r) => {
		let i = (e) => +(t.get(e.a)?.length === 2) + +(t.get(e.b)?.length === 2);
		return i(e[n]) - i(e[r]);
	});
	for (let t of a) {
		if (n[t]) continue;
		n[t] = 1;
		let a = e[t], o = [...a.path];
		o = i(o, a.b, t);
		let s = i([...a.path].reverse().slice(0, 1), a.a, t).slice(1).reverse();
		r.push([...s, ...o]);
	}
	return r;
}
function Jt(e, t) {
	if (e.length < 4) return e;
	let n = e;
	for (let e = 0; e < 2; e++) {
		let e = n.length, r = n.map((r, i) => {
			if (!t && (i === 0 || i === e - 1)) return r;
			let a = n[(i - 1 + e) % e], o = n[(i + 1) % e];
			return [(a[0] + 2 * r[0] + o[0]) / 4, (a[1] + 2 * r[1] + o[1]) / 4];
		});
		t && (r[e - 1] = r[0]), n = r;
	}
	return n;
}
function Yt(e, t) {
	if (e.length < 3) return e;
	let n = new Uint8Array(e.length);
	n[0] = n[e.length - 1] = 1;
	let r = [[0, e.length - 1]], i = t * t;
	for (; r.length;) {
		let [t, a] = r.pop(), [o, s] = e[t], [c, l] = e[a], u = c - o, d = l - s, f = u * u + d * d, p = -1, m = i;
		for (let n = t + 1; n < a; n++) {
			let [t, r] = e[n], i;
			if (f === 0) i = (t - o) ** 2 + (r - s) ** 2;
			else {
				let e = Math.max(0, Math.min(1, ((t - o) * u + (r - s) * d) / f));
				i = (t - o - e * u) ** 2 + (r - s - e * d) ** 2;
			}
			i > m && (m = i, p = n);
		}
		p >= 0 && (n[p] = 1, r.push([t, p], [p, a]));
	}
	return e.filter((e, t) => n[t]);
}
// src/addons/vector/cull.ts
var Xt = (e, t) => ({
	x: e.x - t,
	y: e.y - t,
	w: e.w + 2 * t,
	h: e.h + 2 * t
});
function Zt(e, t, n = 0) {
	let r = n ? Xt(t, n) : t;
	if (!e.length) return e;
	let i = We(e);
	return i.x >= r.x && i.y >= r.y && i.x + i.w <= r.x + r.w && i.y + i.h <= r.y + r.h ? e : Ke(i, r) ? tt("intersect", e, [[[
		[r.x, r.y],
		[r.x + r.w, r.y],
		[r.x + r.w, r.y + r.h],
		[r.x, r.y + r.h]
	]]]) : [];
}
var Qt = /^[A-Za-z0-9_.:-]{1,64}$/, $t = (e) => e.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
function en(e) {
	if (!e || typeof e != "object") return { error: "forme invalide" };
	let t = e, n = typeof t.d == "string" ? t.d.trim() : "";
	if (!n) return { error: "chemin `d` manquant" };
	if (!W(n)) return { error: "chemin `d` illisible ou trop volumineux" };
	let r;
	if (t.id !== void 0) {
		if (typeof t.id != "string" || !Qt.test(t.id)) return { error: "id invalide (lettres, chiffres, _ . : -, 64 max)" };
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
var tn = class {
	constructor() {
		this.map = /* @__PURE__ */ new Map(), this.info = /* @__PURE__ */ new Map(), this.chars = 0;
	}
	get size() {
		return this.map.size;
	}
	add(e) {
		let { shape: t, error: n } = en(e);
		if (!t) return { error: n };
		let r = t.id;
		if (!r) {
			let e = $t(t.name) || "forme";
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
		let o = et(t.d) ?? [];
		return this.info.set(r, {
			...a,
			bbox: We(o),
			area: He(o)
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
};
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function q(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/vector/vector.ts
var nn = [
	"union",
	"intersect",
	"difference",
	"xor",
	"offset",
	"simplify",
	"round",
	"fit",
	"clip"
], rn = {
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
}, an = (e) => ({
	...rn,
	status: "error",
	error: e
}), on = (e, t) => ({
	status: "ready",
	d: e,
	polygons: t.length,
	bbox: We(t),
	area: He(t),
	error: null
});
function sn(e) {
	let t = e && typeof e == "object" ? e : {}, n = {};
	typeof t.op == "string" && t.op.trim() && (n.op = t.op.trim().slice(0, 40));
	let r = (e, r, i) => {
		let a = ne(t[e], r, i);
		a !== void 0 && (n[e] = a);
	};
	return r("delta", -1e4, 1e4), r("tolerance", 0, 1e3), r("radius", 0, 1e4), r("segments", 3, 64), n;
}
var cn = (e, t) => {
	let n = Object.keys(e);
	return n.length === Object.keys(t).length && n.every((n) => e[n] === t[n]);
};
function ln(e) {
	if (typeof e == "string") return e;
	if (e && typeof e == "object") {
		let t = e;
		if (typeof t.d == "string") return t.d;
		if (t.shape && typeof t.shape.d == "string") return t.shape.d;
	}
	return "";
}
var un = (e) => le(e.flatMap((e) => e));
function dn(e, t, n, r = {}) {
	if (!nn.includes(e)) return an(`opération inconnue : ${e}`);
	let i = et(t);
	if (!i) return an("chemin a illisible");
	let a = e === "union" || e === "intersect" || e === "difference" || e === "xor", o = n ? et(n) : [];
	if (n && !o) return an("chemin b illisible");
	let s;
	try {
		switch (e) {
			case "union":
			case "intersect":
			case "difference":
			case "xor":
				s = tt(e, i, ...a && o ? [o] : []);
				break;
			case "offset":
				s = it(i, r.delta ?? 1, r.segments ?? 8);
				break;
			case "simplify":
				s = lt(i, r.tolerance ?? 1);
				break;
			case "clip":
				s = r.view ? Zt(i, r.view) : i;
				break;
			case "round": {
				let e = i.flatMap((e) => e).map((e) => ft(e, r.radius ?? 4)).join(" ");
				return on(e, et(e) ?? []);
			}
			case "fit": {
				let e = Lt(i, r.tolerance ?? 1);
				return on(e, et(e) ?? []);
			}
			default: s = i;
		}
	} catch (e) {
		return an(e instanceof Error ? e.message : "échec de l'opération");
	}
	return on(un(s), s);
}
var fn = class extends o {
	constructor(...e) {
		super(...e), this.op = "union", this.a = "", this.b = "", this.aD = "", this.bD = "", this.delta = 1, this.tolerance = 1, this.radius = 4, this.segments = 8, this.view = "", this.control = "", this.params = "", this.outDataProvider = "", this.fromControl = {}, this.fromParams = {}, this.trigger = new H(), this.av = "", this.bv = "", this.vv = null, this.unsubs = [], this.subscribing = !1, this.result = { ...rn };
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
		this.drop(), this.subscribing = !0, this.a && this.unsubs.push(V(this.a, (e) => {
			this.av = e, this.compute();
		})), this.b && this.unsubs.push(V(this.b, (e) => {
			this.bv = e, this.compute();
		})), this.view && this.unsubs.push(V(this.view, (e) => {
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
		})), this.trigger.reset(), this.fromControl = {}, this.fromParams = {}, this.control && this.unsubs.push(V(this.control, (e) => {
			let t = sn(e), n = !cn(t, this.fromControl);
			this.fromControl = t, (this.trigger.feed(e) || n) && this.compute();
		})), this.params && this.unsubs.push(V(this.params, (e) => {
			let t = sn(e);
			cn(t, this.fromParams) || (this.fromParams = t, this.compute());
		})), this.subscribing = !1, this.compute();
	}
	compute() {
		if (this.subscribing) return;
		let e = this.aD || ln(this.av), t = this.bD || ln(this.bv), n = this.settings(), r = e ? dn(n.op, e, t, {
			delta: n.delta,
			tolerance: n.tolerance,
			radius: n.radius,
			segments: n.segments,
			view: this.vv
		}) : { ...rn };
		this.result = r, this.outDataProvider && y(this.outDataProvider, r), this.dispatchEvent(new CustomEvent("vector-result", {
			detail: r,
			bubbles: !0,
			composed: !0
		}));
	}
};
q([f({ type: String })], fn.prototype, "op", void 0), q([f({ type: String })], fn.prototype, "a", void 0), q([f({ type: String })], fn.prototype, "b", void 0), q([f({
	type: String,
	attribute: "a-d"
})], fn.prototype, "aD", void 0), q([f({
	type: String,
	attribute: "b-d"
})], fn.prototype, "bD", void 0), q([f({ type: Number })], fn.prototype, "delta", void 0), q([f({ type: Number })], fn.prototype, "tolerance", void 0), q([f({ type: Number })], fn.prototype, "radius", void 0), q([f({ type: Number })], fn.prototype, "segments", void 0), q([f({ type: String })], fn.prototype, "view", void 0), q([f({ type: String })], fn.prototype, "control", void 0), q([f({ type: String })], fn.prototype, "params", void 0), q([f({
	type: String,
	attribute: "out-data-provider"
})], fn.prototype, "outDataProvider", void 0), fn = q([d("sonic-vector-op")], fn);
var pn = class extends o {
	constructor(...e) {
		super(...e), this.control = "", this.filter = "", this.outDataProvider = "", this.library = new tn(), this.trigger = new H(), this.unsub = null, this.lastError = null;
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
		this.unsub?.(), this.unsub = null, this.trigger.reset(), this.control && (this.unsub = V(this.control, (e) => this.command(e)));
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
q([f({ type: String })], pn.prototype, "control", void 0), q([f({ type: String })], pn.prototype, "filter", void 0), q([f({
	type: String,
	attribute: "out-data-provider"
})], pn.prototype, "outDataProvider", void 0), pn = q([d("sonic-vector-library")], pn);
// src/shared/view2d.ts
var mn = Math.PI / 12;
function hn(e) {
	if (!Number.isFinite(e)) return 0;
	let t = 2 * Math.PI, n = e % t;
	return n <= -Math.PI && (n += t), n > Math.PI && (n -= t), n;
}
function gn(e, t, n) {
	return Math.max(t, Math.min(n, Number.isFinite(e) ? e : 1));
}
function _n(e, t, n, r) {
	if (!e || typeof e != "object") return { ...t };
	let i = e, a = (e, t) => i[e] !== "" && i[e] !== null && i[e] !== void 0 && Number.isFinite(Number(i[e])) ? Number(i[e]) : t;
	return {
		x: a("x", t.x),
		y: a("y", t.y),
		zoom: gn(a("zoom", t.zoom), n, r),
		rotation: hn(a("rotation", t.rotation))
	};
}
function vn(e, t, n, r, i) {
	let a = t - r / 2, o = n - i / 2, s = Math.cos(e.rotation), c = Math.sin(e.rotation);
	return [e.x + (a * s + o * c) / e.zoom, e.y + (-a * c + o * s) / e.zoom];
}
function yn(e, t, n, r, i) {
	let a = (t - e.x) * e.zoom, o = (n - e.y) * e.zoom, s = Math.cos(e.rotation), c = Math.sin(e.rotation);
	return [r / 2 + a * s - o * c, i / 2 + a * c + o * s];
}
function bn(e, t, n) {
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
function xn(e, t) {
	return [
		e[0] * t[0] + e[2] * t[1],
		e[1] * t[0] + e[3] * t[1],
		e[0] * t[2] + e[2] * t[3],
		e[1] * t[2] + e[3] * t[3],
		e[0] * t[4] + e[2] * t[5] + e[4],
		e[1] * t[4] + e[3] * t[5] + e[5]
	];
}
function Sn(e) {
	let t = e[0] * e[3] - e[1] * e[2] || 1e-300, n = e[3] / t, r = -e[1] / t, i = -e[2] / t, a = e[0] / t;
	return [
		n,
		r,
		i,
		a,
		-(n * e[4] + i * e[5]),
		-(r * e[4] + a * e[5])
	];
}
function Cn(e, t, n) {
	let r = [
		vn(e, 0, 0, t, n),
		vn(e, t, 0, t, n),
		vn(e, 0, n, t, n),
		vn(e, t, n, t, n)
	], i = r.map((e) => e[0]), a = r.map((e) => e[1]), o = Math.min(...i), s = Math.min(...a);
	return {
		x: o,
		y: s,
		w: Math.max(...i) - o,
		h: Math.max(...a) - s
	};
}
function wn(e, t, n) {
	let r = Math.cos(e.rotation), i = Math.sin(e.rotation);
	return {
		...e,
		x: e.x - (t * r + n * i) / e.zoom,
		y: e.y - (-t * i + n * r) / e.zoom
	};
}
function Tn(e, t, n, r, i, a, o, s, c) {
	let [l, u] = vn(e, r, i, a, o), d = {
		x: 0,
		y: 0,
		zoom: gn(e.zoom * t, s, c),
		rotation: hn(e.rotation + n)
	}, [f, p] = vn(d, r, i, a, o);
	return {
		...d,
		x: l - f,
		y: u - p
	};
}
function En(e) {
	let t = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1, n = e.ctrlKey ? .01 : .0018;
	return Math.exp(-Math.max(-300, Math.min(300, e.deltaY * t)) * n);
}
function Dn(e, t, n, r, i, a, o = .08) {
	if (!e || e.w <= 0 && e.h <= 0) return null;
	let s = Math.abs(Math.cos(r)), c = Math.abs(Math.sin(r)), l = e.w * s + e.h * c, u = e.w * c + e.h * s, d = t * (1 - 2 * o) / Math.max(l, 1e-12), f = n * (1 - 2 * o) / Math.max(u, 1e-12);
	return {
		x: e.x + e.w / 2,
		y: e.y + e.h / 2,
		zoom: gn(Math.min(d, f), i, a),
		rotation: hn(r)
	};
}
var On = class {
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
			let e = this.pinchOf(), t = wn(this.host.view(), e.cx - this.pinch.cx, e.cy - this.pinch.cy);
			return t = Tn(t, e.d / this.pinch.d, hn(e.a - this.pinch.a), e.cx, e.cy, n, r, i, a), this.pinch = e, this.host.setView(t, !1), !0;
		}
		return this.panId === e && (this.host.setView(wn(this.host.view(), t.x - this.panLast.x, t.y - this.panLast.y), !1), this.panLast = t, !0);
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
		this.host.setView(Tn(this.host.view(), En(e), 0, t.x, t.y, n, r, i, a), !1);
	}
	zoomBy(e) {
		let { w: t, h: n } = this.host.size(), [r, i] = this.host.zoomRange();
		this.host.setView(Tn(this.host.view(), e, 0, t / 2, n / 2, t, n, r, i), !0);
	}
	rotateBy(e) {
		let { w: t, h: n } = this.host.size(), [r, i] = this.host.zoomRange();
		this.host.setView(Tn(this.host.view(), 1, e, t / 2, n / 2, t, n, r, i), !0);
	}
	straighten() {
		this.rotateBy(-this.host.view().rotation);
	}
	key(e) {
		if (e.ctrlKey || e.metaKey || e.altKey) return !1;
		if (e.key === "+" || e.key === "=") this.zoomBy(1.6);
		else if (e.key === "-") this.zoomBy(1 / 1.6);
		else if (e.key === "0") this.host.fit();
		else if (e.key === "r" || e.key === "R") this.rotateBy(e.shiftKey ? -mn : mn);
		else return !1;
		return !0;
	}
};
// src/addons/sketch/merge.ts
function kn(e, t) {
	if (e.tip || e.hardness < .999 || e.scatter > 0 || e.sizeJitter > 0 || e.roundness !== 1) return !1;
	if (e.pressure) {
		let e = 1, n = 0;
		for (let r = 2; r < t.length; r += 3) e = Math.min(e, t[r]), n = Math.max(n, t[r]);
		if (n - e > .02) return !1;
	}
	return !0;
}
function An(e, t) {
	let n = e.pressure && t.length >= 3 ? t[2] : 1;
	return e.size * (e.pressure ? .2 + .8 * Math.max(0, Math.min(1, n)) : 1) / 2;
}
function jn(e, t) {
	return !(e > 0) || !(t > 0) || t >= e ? 12 : Math.max(12, Math.min(64, Math.ceil(Math.PI / Math.acos(1 - t / e))));
}
var Mn = (e, t) => t.map((t) => t.map((t) => t.map(([t, n]) => [t * e.k + e.ox, n * e.k + e.oy])));
function Nn(e, t, n, r) {
	let i = [];
	for (let a = 0; a < r; a++) {
		let o = a / r * Math.PI * 2;
		i.push([e + n * Math.cos(o), t + n * Math.sin(o)]);
	}
	return i;
}
function Pn(e, t, n, r, i) {
	let a = n - e, o = r - t, s = Math.hypot(a, o);
	if (s < 1e-12) return null;
	let c = -o / s * i, l = a / s * i;
	return [
		[e + c, t + l],
		[n + c, r + l],
		[n - c, r - l],
		[e - c, t - l]
	];
}
function Fn(e) {
	let t = e.filter((e) => e.length);
	for (; t.length > 1;) {
		let e = [];
		for (let n = 0; n < t.length; n += 8) e.push(tt("union", t[n], ...t.slice(n + 1, n + 8)));
		t = e;
	}
	return t[0] ?? [];
}
var In = (e, t) => e.map((e) => e.map((e) => e.map(([e, n]) => [Math.round(e / t) * t, Math.round(n / t) * t])));
function Ln(e, t, n) {
	if (e.length < 3 || !(t > 0)) return [];
	let r = {
		ox: e[0],
		oy: e[1],
		k: t
	}, i = [];
	for (let n = 0; n < e.length; n += 3) i.push([(e[n] - r.ox) / t, (e[n + 1] - r.oy) / t]);
	let a = st(i, n / t * .5), o = jn(t, n), s = [];
	for (let e = 0; e < a.length; e++) if (s.push([[Nn(a[e][0], a[e][1], 1, o)]]), e + 1 < a.length) {
		let t = Pn(a[e][0], a[e][1], a[e + 1][0], a[e + 1][1], 1);
		t && s.push([[t]]);
	}
	let c;
	for (let e of [
		1e-7,
		1e-5,
		.001
	]) try {
		return Mn(r, lt(Fn(s.map((t) => In(t, e))), n / t * .5));
	} catch (e) {
		c = e;
	}
	throw c instanceof Error ? c : /* @__PURE__ */ Error("contour impossible");
}
function Rn(e, t, n, r) {
	let i = !1;
	for (let a of e) for (let e of a) for (let a = 0, o = e.length - 1; a < e.length; o = a++) {
		let [s, c] = e[a], [l, u] = e[o];
		if (c > n != u > n && t < (l - s) * (n - c) / (u - c) + s && (i = !i), r > 0) {
			let e = s - l, i = c - u, a = e * e + i * i, o = a === 0 ? 0 : Math.max(0, Math.min(1, ((t - l) * e + (n - u) * i) / a));
			if (Math.hypot(t - (l + o * e), n - (u + o * i)) <= r) return !0;
		}
	}
	return i;
}
// src/addons/sketch/flat-color.ts
var zn = (e) => e < 0 ? 0 : e > 1 ? 1 : e, Bn = (e) => Math.round(zn(e) * 255) / 255, Vn = (e) => [
	Bn(e[0]),
	Bn(e[1]),
	Bn(e[2]),
	Bn(e[3])
];
function Hn(e) {
	if (typeof e != "string") return null;
	let t = e.trim().toLowerCase(), n = /^#([0-9a-f]{3,8})$/.exec(t);
	if (n) {
		let e = n[1];
		if ((e.length === 3 || e.length === 4) && (e = e.split("").map((e) => e + e).join("")), e.length !== 6 && e.length !== 8) return null;
		let t = (t) => parseInt(e.slice(t, t + 2), 16) / 255;
		return [
			t(0),
			t(2),
			t(4),
			e.length === 8 ? t(6) : 1
		];
	}
	if (n = /^(rgb|hsl)a?\(([^)]*)\)$/.exec(t), !n) return null;
	let r = n[2].split(/[\s,/]+/).filter(Boolean);
	if (r.length < 3) return null;
	let i = (e, t) => e.endsWith("%") ? parseFloat(e) / 100 * t : parseFloat(e), a = r[3] === void 0 ? 1 : zn(i(r[3], 1));
	if (n[1] === "rgb") {
		let [e, t, n] = r.slice(0, 3).map((e) => zn(i(e, 255) / 255));
		return [
			e,
			t,
			n,
			a
		].some((e) => Number.isNaN(e)) ? null : [
			e,
			t,
			n,
			a
		];
	}
	let o = (parseFloat(r[0]) % 360 + 360) % 360 / 360, s = zn(i(r[1], 1)), c = zn(i(r[2], 1));
	if ([
		o,
		s,
		c,
		a
	].some((e) => Number.isNaN(e))) return null;
	let l = (e) => (e + o * 12) % 12, u = s * Math.min(c, 1 - c), d = (e) => c - u * Math.max(-1, Math.min(l(e) - 3, 9 - l(e), 1));
	return [
		d(0),
		d(8),
		d(4),
		a
	];
}
function Un([e, t, n, r]) {
	let i = (e) => Math.round(zn(e) * 255).toString(16).padStart(2, "0");
	return "#" + i(e) + i(t) + i(n) + (r < .999 ? i(r) : "");
}
function Wn(e, t, n) {
	switch (e) {
		case "multiply": return t * n;
		case "screen": return t + n - t * n;
		case "overlay": return Wn("hard-light", n, t);
		case "darken": return Math.min(t, n);
		case "lighten": return Math.max(t, n);
		case "color-dodge": return t === 0 ? 0 : n >= 1 ? 1 : Math.min(1, t / (1 - n));
		case "color-burn": return t >= 1 ? 1 : n <= 0 ? 0 : 1 - Math.min(1, (1 - t) / n);
		case "hard-light": return n <= .5 ? t * 2 * n : Wn("screen", t, 2 * n - 1);
		case "soft-light": {
			if (n <= .5) return t - (1 - 2 * n) * t * (1 - t);
			let e = t <= .25 ? ((16 * t - 12) * t + 4) * t : Math.sqrt(t);
			return t + (2 * n - 1) * (e - t);
		}
		case "difference": return Math.abs(t - n);
		case "exclusion": return t + n - 2 * t * n;
		default: return n;
	}
}
var Gn = ([e, t, n]) => .3 * e + .59 * t + .11 * n;
function Kn(e) {
	let t = Gn(e), n = Math.min(...e), r = Math.max(...e), i = e.slice();
	return n < 0 && (i = i.map((e) => t + (e - t) * t / (t - n))), r > 1 && (i = i.map((e) => t + (e - t) * (1 - t) / (r - t))), i;
}
var qn = (e, t) => {
	let n = t - Gn(e);
	return Kn([
		e[0] + n,
		e[1] + n,
		e[2] + n
	]);
}, Jn = (e) => Math.max(...e) - Math.min(...e);
function Yn(e, t) {
	let [n, r, i] = [
		0,
		1,
		2
	].sort((t, n) => e[t] - e[n]), a = [
		0,
		0,
		0
	];
	return e[i] > e[n] && (a[r] = (e[r] - e[n]) * t / (e[i] - e[n]), a[i] = t), a;
}
function Xn(e, t, n) {
	switch (e) {
		case "hue": return qn(Yn(n, Jn(t)), Gn(t));
		case "saturation": return qn(Yn(t, Jn(n)), Gn(t));
		case "color": return qn(n, Gn(t));
		case "luminosity": return qn(t, Gn(n));
		default: return [
			Wn(e, t[0], n[0]),
			Wn(e, t[1], n[1]),
			Wn(e, t[2], n[2])
		];
	}
}
function Zn(e, t, n, r) {
	let i = zn(t[3] * n), a = [
		t[0],
		t[1],
		t[2]
	];
	if (!e || e[3] <= 0) return Vn([
		a[0],
		a[1],
		a[2],
		i
	]);
	let o = e[3], s = [
		e[0],
		e[1],
		e[2]
	], c = Xn(r, s, a), l = i + o * (1 - i);
	if (l <= 0) return [
		0,
		0,
		0,
		0
	];
	let u = [
		0,
		1,
		2
	].map((e) => {
		let t = (1 - o) * a[e] + o * c[e];
		return (i * t + (1 - i) * o * s[e]) / l;
	});
	return Vn([
		u[0],
		u[1],
		u[2],
		l
	]);
}
var Qn = ([e, t, n]) => {
	let r = Math.max(e, t, n), i = Math.min(e, t, n), a = (r + i) / 2, o = r - i;
	if (o === 0) return [
		0,
		0,
		a
	];
	let s = o / (1 - Math.abs(2 * a - 1));
	return [
		(r === e ? ((t - n) / o + 6) % 6 : r === t ? (n - e) / o + 2 : (e - t) / o + 4) * 60,
		s,
		a
	];
}, $n = (e, t, n, r) => {
	let i = (1 - Math.abs(2 * n - 1)) * t, a = i * (1 - Math.abs(e / 60 % 2 - 1)), o = n - i / 2, [s, c, l] = e < 60 ? [
		i,
		a,
		0
	] : e < 120 ? [
		a,
		i,
		0
	] : e < 180 ? [
		0,
		i,
		a
	] : e < 240 ? [
		0,
		a,
		i
	] : e < 300 ? [
		a,
		0,
		i
	] : [
		i,
		0,
		a
	];
	return Vn([
		s + o,
		c + o,
		l + o,
		r
	]);
};
function er(e, t) {
	if (typeof e != "string") return null;
	let n = e.trim().toLowerCase(), [r, i, a] = Qn(t);
	switch (n) {
		case "darker": return $n(r, i, Math.max(0, a * .45), 1);
		case "lighter": return $n(r, i, a + (1 - a) * .6, 1);
		case "complement": return $n((r + 180) % 360, Math.max(i, .35), Math.min(.75, Math.max(.3, a)), 1);
		case "muted": return $n(r, i * .3, a, 1);
		case "vivid": return $n(r, Math.min(1, i * 1.6 + .2), Math.min(.65, Math.max(.35, a)), 1);
		case "black": return [
			0,
			0,
			0,
			1
		];
		case "white": return [
			1,
			1,
			1,
			1
		];
		default: return Hn(n);
	}
}
var tr = (e) => e.reduce((e, t) => e + t.reduce((e, t) => e + t.length, 0), 0), nr = (e) => e.reduce((e, t) => e + tr(t.shape), 0), rr = (e, t) => e.x <= t.x + t.w && e.x + e.w >= t.x && e.y <= t.y + t.h && e.y + e.h >= t.y, ir = (e) => ({
	ox: e.x,
	oy: e.y,
	k: Math.max(e.w, e.h, 1e-300)
}), ar = (e, t) => t.map((t) => t.map((t) => t.map(([t, n]) => [(t - e.ox) / e.k, (n - e.oy) / e.k]))), or = (e, t) => t.map((t) => t.map((t) => t.map(([t, n]) => [t * e.k + e.ox, n * e.k + e.oy]))), sr = (e, t) => e.map((e) => e.map((e) => e.map(([e, n]) => [Math.round(e / t) * t, Math.round(n / t) * t])));
function cr(e, t, ...n) {
	try {
		return tt(e, t, ...n);
	} catch (r) {
		for (let r of [
			1e-9,
			1e-7,
			1e-5
		]) try {
			return tt(e, sr(t, r), ...n.map((e) => sr(e, r)));
		} catch {}
		throw r;
	}
}
var lr = 1e-9, ur = (e, t) => sr(ar(e, t), lr), dr = (e, t, ...n) => mr(sr(cr(e, t, ...n), lr)), fr = 1e-5;
function pr(e) {
	let t = 0, n = 0;
	for (let r = 0, i = e.length - 1; r < e.length; i = r++) t += e[i][0] * e[r][1] - e[r][0] * e[i][1], n += Math.hypot(e[r][0] - e[i][0], e[r][1] - e[i][1]);
	return n > 0 ? Math.abs(t) / n : 0;
}
var mr = (e) => e.filter((e) => e.length && pr(e[0]) >= fr).map((e) => [e[0], ...e.slice(1).filter((e) => pr(e) >= fr)]), hr = (e, t, n) => {
	let r = {
		rgba: e,
		color: Un(e),
		shape: t,
		bbox: We(t)
	};
	return n && n !== "normal" && (r.blend = n), r;
}, gr = (e) => e.rgba.join(",") + "|" + (e.blend ?? "normal"), _r = (e, t, n) => t.map((t) => hr(e, [t], n)), vr = (e, t) => ({
	x: e.x - t,
	y: e.y - t,
	w: e.w + 2 * t,
	h: e.h + 2 * t
});
function yr(e, t, n) {
	let r = [...e, ...t].filter((e) => e.shape.length && (e.rgba[3] > 0 || e.blend)), i = new Set(t), a = /* @__PURE__ */ new Set(), o = [], s = n.k * 1e-9;
	for (let e of t) {
		if (a.has(e) || !r.includes(e)) continue;
		let t = gr(e), i = [e];
		a.add(e);
		for (let e = 0; e < i.length; e++) {
			let n = vr(i[e].bbox, s);
			for (let e of r) !a.has(e) && gr(e) === t && rr(e.bbox, n) && (a.add(e), i.push(e));
		}
		if (i.length === 1) {
			o.push(e);
			continue;
		}
		let c = i.map((e) => ur(n, e.shape));
		o.push(..._r(e.rgba, or(n, dr("union", c[0], ...c.slice(1))), e.blend));
	}
	for (let e of r) !a.has(e) && !i.has(e) && o.push(e);
	return o;
}
function br(e, t, n, r, i, a) {
	if (!t.length) return e;
	let o = We(t), s = ir(o), c = ur(s, t), l = i === "normal" && n[3] * r >= .999, u = [], d = [];
	if (l) {
		for (let t of e) {
			if (!rr(t.bbox, o)) {
				u.push(t);
				continue;
			}
			let e = dr("difference", ur(s, t.shape), c);
			e.length && u.push(..._r(t.rgba, or(s, e), t.blend));
		}
		return d.push(..._r(Vn(n), or(s, c))), yr(u, d, s);
	}
	let f = /* @__PURE__ */ new Map(), p = [];
	for (let t of e) {
		if (!rr(t.bbox, o)) {
			u.push(t);
			continue;
		}
		let e = ur(s, t.shape);
		if (!dr("intersect", e, c).length) {
			u.push(t);
			continue;
		}
		p.push(e);
		let a = {
			rgba: Zn(t.rgba, n, r, i),
			blend: t.blend
		};
		if (gr(a) === gr(t)) {
			u.push(t);
			continue;
		}
		let l = dr("difference", e, c);
		l.length && u.push(..._r(t.rgba, or(s, l), t.blend));
		let d = gr(a), m = f.get(d);
		m ? m.shapes.push(e) : f.set(d, {
			...a,
			shapes: [e]
		});
	}
	for (let e of f.values()) {
		let t = dr("intersect", c, e.shapes.length === 1 ? e.shapes[0] : dr("union", e.shapes[0], ...e.shapes.slice(1)));
		t.length && d.push(..._r(e.rgba, or(s, t), e.blend));
	}
	let m = p.length ? dr("difference", c, ...p) : c;
	return m.length && (a.known ? d.push(..._r(Zn(a.color, n, r, i), or(s, m))) : d.push(..._r(Vn([
		n[0],
		n[1],
		n[2],
		n[3] * r
	]), or(s, m), i))), yr(u, d, s);
}
function xr(e, t) {
	if (!t.length) return e;
	let n = We(t), r = ir(n), i = ur(r, t), a = [];
	for (let t of e) {
		if (!rr(t.bbox, n)) {
			a.push(t);
			continue;
		}
		let e = dr("difference", ur(r, t.shape), i);
		e.length && a.push(..._r(t.rgba, or(r, e), t.blend));
	}
	return a;
}
function Sr(e, t, n) {
	if (n >= .999) return xr(e, t);
	if (!t.length || !(n > 0)) return e;
	let r = We(t), i = ir(r), a = ur(i, t), o = [], s = [];
	for (let t of e) {
		if (!rr(t.bbox, r)) {
			o.push(t);
			continue;
		}
		let e = ur(i, t.shape), c = dr("intersect", e, a);
		if (!c.length) {
			o.push(t);
			continue;
		}
		let l = dr("difference", e, a);
		l.length && o.push(..._r(t.rgba, or(i, l), t.blend));
		let u = t.rgba[3] * (1 - n);
		u >= 1 / 255 && s.push(..._r(Vn([
			t.rgba[0],
			t.rgba[1],
			t.rgba[2],
			u
		]), or(i, c), t.blend));
	}
	return yr(o, s, i);
}
function Cr(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let a of e) t = Math.min(t, a.bbox.x), n = Math.min(n, a.bbox.y), r = Math.max(r, a.bbox.x + a.bbox.w), i = Math.max(i, a.bbox.y + a.bbox.h);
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
function wr(e, t, n) {
	let r = e.filter((e) => t.has(e));
	if (!r.length) return {
		regions: e,
		fresh: []
	};
	let i = Vn(n), a = ir(Cr(r)), o = r.map((e) => hr(i, e.shape)), s = e.filter((e) => !t.has(e)), c = yr(s, o, a), l = new Set(s);
	return {
		regions: c,
		fresh: c.filter((e) => !l.has(e))
	};
}
function Tr(e, t) {
	return e.filter((e) => !t.has(e));
}
var Er = [
	"simplify",
	"grow",
	"smooth",
	"outline"
], Dr = (e, t) => t === 0 || !e.length ? e : mr(sr(it(e, t, 12), lr));
function Or(e, t) {
	let n = Dr(Dr(lt(e, t * .15), t), -t), r = Dr(Dr(n, -t), t);
	return mr(sr(lt(r.length ? r : n, t * .02), lr));
}
function kr(e, t, n) {
	let r = e, i = /* @__PURE__ */ new Set();
	for (let e of t) {
		if (!e.shape.length) continue;
		let t = We(or(n, e.shape)), a = [], o = /* @__PURE__ */ new Set();
		for (let s of r) {
			let r = i.has(s);
			if (!rr(s.bbox, t)) {
				a.push(s), r && o.add(s);
				continue;
			}
			let c = dr("difference", ur(n, s.shape), e.shape);
			if (!c.length) continue;
			let l = _r(s.rgba, or(n, c), s.blend);
			if (a.push(...l), r) for (let e of l) o.add(e);
		}
		let s = _r(Vn(e.rgba), or(n, e.shape), e.blend);
		for (let e of s) o.add(e);
		r = [...a, ...s], i = o;
	}
	return {
		regions: r,
		fresh: r.filter((e) => i.has(e))
	};
}
function Ar(e, t, n, r) {
	let i = e.filter((e) => t.has(e)), a = Number(r.amount);
	if (!i.length || !Number.isFinite(a) || a === 0) return {
		regions: e,
		fresh: i
	};
	let o = Cr(i), s = Math.abs(a) * ((r.colors?.length ?? 1) + 1), c = ir({
		x: o.x - s,
		y: o.y - s,
		w: o.w + 2 * s,
		h: o.h + 2 * s
	}), l = a / c.k, u = e.filter((e) => !t.has(e));
	if (n === "outline") {
		let e = (r.colors?.length ? r.colors : [[
			0,
			0,
			0,
			1
		]]).slice(0, 8), t = i.map((e) => ur(c, e.shape)), n = t.length === 1 ? t[0] : dr("union", t[0], ...t.slice(1)), a = Math.abs(l), o = n, s = [];
		for (let t of e) {
			let e = Dr(o, a);
			s.push({
				rgba: t,
				shape: dr("difference", e, o)
			}), o = e;
		}
		let d = jr(kr(u, s, c), c);
		return {
			regions: [...d.regions, ...i],
			fresh: [...i, ...d.fresh]
		};
	}
	return jr(kr(u, i.map((e) => {
		let t = ur(c, e.shape), r = n === "simplify" ? mr(sr(lt(t, Math.abs(l)), lr)) : n === "grow" ? Dr(t, l) : Or(t, Math.abs(l));
		return {
			rgba: e.rgba,
			blend: e.blend,
			shape: r
		};
	}), c), c);
}
function jr(e, t) {
	let n = new Set(e.fresh), r = e.regions.filter((e) => !n.has(e)), i = yr(r, e.fresh, t), a = new Set(r);
	return {
		regions: i,
		fresh: i.filter((e) => !a.has(e))
	};
}
function Mr(e, t) {
	let n = e.filter((e) => t.has(e));
	if (!n.length) return {
		regions: e,
		fresh: []
	};
	let r = ir(Cr(n)), i = n.map((e) => hr(Vn(t.get(e)), e.shape, e.blend)), a = e.filter((e) => !t.has(e)), o = yr(a, i, r), s = new Set(a);
	return {
		regions: o,
		fresh: o.filter((e) => !s.has(e))
	};
}
// src/addons/sketch/model.ts
var Nr = 1e-4, Pr = 1e7, Fr = 2e4, Ir = 2e4, Lr = 2e6;
function Rr(e, t = "normal") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "";
	return K.includes(n) ? n : t;
}
var zr = {
	x: 0,
	y: 0,
	zoom: 1,
	rotation: 0
}, Br = (e) => gn(e, Nr, Pr);
function Vr(e, t = zr) {
	return _n(e, {
		...zr,
		...t
	}, Nr, Pr);
}
function Hr(e, t, n, r, i) {
	return vn(e, t, n, r, i);
}
function Ur(e, t, n, r, i) {
	return yn(e, t, n, r, i);
}
function Wr(e, t, n, r, i, a) {
	return Tn(e, t, 0, n, r, i, a, Nr, Pr);
}
function Gr(e, t, n) {
	return wn(e, t, n);
}
function Kr(e, t, n) {
	return Cn(e, t, n);
}
function qr(e, t) {
	let n = Infinity, r = Infinity, i = -Infinity, a = -Infinity;
	for (let t = 0; t < e.length; t += 3) e[t] < n && (n = e[t]), e[t] > i && (i = e[t]), e[t + 1] < r && (r = e[t + 1]), e[t + 1] > a && (a = e[t + 1]);
	return Number.isFinite(n) ? {
		x: n - t,
		y: r - t,
		w: i - n + 2 * t,
		h: a - r + 2 * t
	} : {
		x: 0,
		y: 0,
		w: 0,
		h: 0
	};
}
function Jr(e) {
	return e.size / 2 * (1 + e.scatter * 2) + 1e-9;
}
function Yr(e, t, n = "normal") {
	let { hardness: r, opacity: i, spacing: a, color: o, pressure: s, tip: c, angle: l, angleFollow: u, angleJitter: d, sizeJitter: f, scatter: p, roundness: m } = e, h = {
		size: t,
		hardness: r,
		opacity: i,
		spacing: a,
		color: o,
		pressure: s,
		tip: c,
		angle: l,
		angleFollow: u,
		angleJitter: d,
		sizeJitter: f,
		scatter: p,
		roundness: m
	};
	return n !== "normal" && (h.blend = n), h;
}
function Xr(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let a of e) t = Math.min(t, a.bbox.x), n = Math.min(n, a.bbox.y), r = Math.max(r, a.bbox.x + a.bbox.w), i = Math.max(i, a.bbox.y + a.bbox.h);
	return Number.isFinite(t) ? {
		x: t,
		y: n,
		w: r - t,
		h: i - n
	} : null;
}
function Zr(e, t, n, r = .08, i = 0) {
	return Dn(e, t, n, i, 1e-4, 1e7, r) ?? {
		...zr,
		rotation: i
	};
}
function Qr(e, t, n = .04) {
	let r = Math.floor(e.length / 3);
	if (r <= 2 || !(t > 0)) return e.slice(0, r * 3);
	let i = [
		e[0],
		e[1],
		e[2]
	], a = t / 2;
	for (let t = 3; t < r * 3; t += 3) {
		let o = i.length - 3, s = t === r * 3 - 3;
		!s && Math.hypot(e[t] - i[o], e[t + 1] - i[o + 1]) < a && Math.abs(e[t + 2] - i[o + 2]) <= n || (s && i.length > 3 && Math.hypot(e[t] - i[o], e[t + 1] - i[o + 1]) < a && (i.length -= 3), i.push(e[t], e[t + 1], e[t + 2]));
	}
	let o = i.length / 3;
	if (o <= 2) return i;
	if (!Number.isFinite(n)) {
		let e = [];
		for (let t = 0; t < o; t++) e.push([i[t * 3], i[t * 3 + 1]]);
		let n = st(e, t), r = [], a = 0;
		for (let t = 0; t < o && a < n.length; t++) e[t] === n[a] && (r.push(i[t * 3], i[t * 3 + 1], i[t * 3 + 2]), a++);
		return r;
	}
	let s = new Uint8Array(o);
	s[0] = s[o - 1] = 1;
	let c = [[0, o - 1]];
	for (; c.length;) {
		let [e, r] = c.pop();
		if (r - e < 2) continue;
		let a = i[e * 3], o = i[e * 3 + 1], l = i[e * 3 + 2], u = i[r * 3], d = i[r * 3 + 1], f = i[r * 3 + 2], p = u - a, m = d - o, h = p * p + m * m, g = -1, _ = 1;
		for (let s = e + 1; s < r; s++) {
			let c = i[s * 3], u = i[s * 3 + 1], d = h === 0 ? 0 : Math.max(0, Math.min(1, ((c - a) * p + (u - o) * m) / h)), v = Math.hypot(c - (a + d * p), u - (o + d * m)) / t, y = h === 0 ? (s - e) / (r - e) : d, b = Math.max(v, Math.abs(i[s * 3 + 2] - (l + y * (f - l))) / n);
			b > _ && (_ = b, g = s);
		}
		g >= 0 && (s[g] = 1, c.push([e, g], [g, r]));
	}
	let l = [];
	for (let e = 0; e < o; e++) s[e] && l.push(i[e * 3], i[e * 3 + 1], i[e * 3 + 2]);
	return l;
}
function $r(e, t, n, r, i, a) {
	let o = i - n, s = a - r, c = o * o + s * s, l = c === 0 ? 0 : Math.max(0, Math.min(1, ((e - n) * o + (t - r) * s) / c));
	return Math.hypot(e - (n + l * o), t - (r + l * s));
}
function ei(e, t, n, r) {
	if (e.erase) return !1;
	if (e.flat || e.mask) {
		let i = e.bbox;
		return t < i.x - r || t > i.x + i.w + r || n < i.y - r || n > i.y + i.h + r ? !1 : !e.mask && e.flat.some((e) => Rn(e.shape, t, n, r));
	}
	let i = r + e.brush.size / 2, a = e.bbox;
	if (t < a.x - r || t > a.x + a.w + r || n < a.y - r || n > a.y + a.h + r) return !1;
	let o = ai(e);
	if (o.length === 3) return Math.hypot(t - o[0], n - o[1]) <= i;
	for (let e = 0; e + 5 < o.length + 0; e += 3) if ($r(t, n, o[e], o[e + 1], o[e + 3], o[e + 4]) <= i) return !0;
	return !1;
}
var ti = (e) => e.flat ? nr(e.flat) : e.mask ? tr(e.mask) : e.pts.length / 3, ni = 0, ri = class {
	constructor(e = 500) {
		this.maxOps = e, this.strokes = [], this.rev = 0, this.serial = ++ni, this.past = [], this.future = [], this.shared = !1, this.group = null, this.nextId = 1;
	}
	get canUndo() {
		return this.past.length > 0 || !!this.group && this.group.rev !== this.rev;
	}
	get canRedo() {
		return this.future.length > 0;
	}
	get grouping() {
		return !!this.group;
	}
	get totalPoints() {
		let e = 0;
		for (let t of this.strokes) e += ti(t);
		return e;
	}
	own() {
		this.shared &&= (this.strokes = this.strokes.slice(), !1);
	}
	adopt(e) {
		this.strokes = e, this.shared = !0;
	}
	record(e) {
		this.rev++, this.future = [], this.group || (this.past.push(e), this.past.length > this.maxOps && this.past.shift());
	}
	beginGroup() {
		this.group || (this.group = {
			before: this.strokes,
			rev: this.rev
		}, this.shared = !0);
	}
	endGroup() {
		let e = this.group;
		return !e || (this.group = null, e.rev === this.rev) ? !1 : (this.past.push({
			t: "replace",
			before: e.before,
			after: this.strokes
		}), this.shared = !0, this.past.length > this.maxOps && this.past.shift(), !0);
	}
	add(e) {
		return this.strokes.length >= 2e4 || this.totalPoints + e.pts.length / 3 > 2e6 ? !1 : (this.own(), this.strokes.push(e), this.record({
			t: "add",
			stroke: e
		}), !0);
	}
	addMany(e) {
		let t = e.reduce((e, t) => e + t.pts.length / 3, 0);
		return this.strokes.length + e.length > 2e4 || this.totalPoints + t > 2e6 ? !1 : (this.replace([...this.strokes, ...e]), !0);
	}
	replace(e) {
		let t = this.strokes;
		this.adopt(e), this.record({
			t: "replace",
			before: t,
			after: e
		});
	}
	remove(e) {
		let t = [];
		return this.strokes.forEach((n, r) => {
			e.has(n.id) && t.push({
				index: r,
				stroke: n
			});
		}), t.length ? (this.strokes = this.strokes.filter((t) => !e.has(t.id)), this.shared = !1, this.record({
			t: "remove",
			items: t
		}), t.length) : 0;
	}
	clear() {
		this.strokes.length && (this.record({
			t: "clear",
			strokes: this.strokes
		}), this.strokes = [], this.shared = !1);
	}
	undo() {
		this.endGroup();
		let e = this.past.pop();
		if (!e) return !1;
		if (e.t === "add") this.strokes = this.strokes.filter((t) => t !== e.stroke), this.shared = !1;
		else if (e.t === "replace") this.adopt(e.before);
		else if (e.t === "remove") {
			this.own();
			for (let t of e.items) this.strokes.splice(t.index, 0, t.stroke);
		} else this.adopt(e.strokes);
		return this.rev++, this.future.push(e), !0;
	}
	redo() {
		this.endGroup();
		let e = this.future.pop();
		if (!e) return !1;
		if (e.t === "add") this.own(), this.strokes.push(e.stroke);
		else if (e.t === "replace") this.adopt(e.after);
		else if (e.t === "remove") {
			let t = new Set(e.items.map((e) => e.stroke.id));
			this.strokes = this.strokes.filter((e) => !t.has(e.id)), this.shared = !1;
		} else this.strokes = [], this.shared = !1;
		return this.rev++, this.past.push(e), !0;
	}
}, ii = /* @__PURE__ */ new WeakMap();
function ai(e) {
	if (!e.curve || e.pts.length < 9) return e.pts;
	let t = ii.get(e);
	if (t && t.pts === e.pts) return t.path;
	let n = si(e.pts, Math.max(e.brush.size / 6, 1e-300));
	return ii.set(e, {
		pts: e.pts,
		path: n
	}), n;
}
function oi(e, t) {
	let n = ii.get(e);
	n && e.pts === t.pts && e.curve === t.curve && e.brush.size === t.brush.size && ii.set(t, n);
}
function si(e, t, n = 5e4) {
	let r = e.length / 3;
	if (r < 3) return e.slice();
	let i = (t) => {
		if (t < 0) return [
			2 * e[0] - e[3],
			2 * e[1] - e[4],
			e[2]
		];
		if (t >= r) {
			let t = (r - 1) * 3, n = (r - 2) * 3;
			return [
				2 * e[t] - e[n],
				2 * e[t + 1] - e[n + 1],
				e[t + 2]
			];
		}
		return [
			e[t * 3],
			e[t * 3 + 1],
			e[t * 3 + 2]
		];
	}, a = [
		e[0],
		e[1],
		e[2]
	];
	for (let o = 0; o < r - 1; o++) {
		let r = ci(i(o - 1), i(o), i(o + 1), i(o + 2)), s = Math.hypot(e[o * 3 + 3] - e[o * 3], e[o * 3 + 4] - e[o * 3 + 1]), c = Math.max(1, Math.min(400, Math.ceil(s / t)));
		for (let e = 1; e <= c; e++) {
			if (a.length / 3 >= n) return a;
			let [t, i, o] = r(e / c);
			a.push(t, i, o);
		}
	}
	return a;
}
function ci(e, t, n, r) {
	let i = (e, t) => Math.max(1e-12, Math.sqrt(Math.hypot(t[0] - e[0], t[1] - e[1]))), a = 0 + i(e, t), o = a + i(t, n), s = o + i(n, r), c = (e, t, n, r, i) => {
		let a = (i - n) / (r - n);
		return [e[0] + (t[0] - e[0]) * a, e[1] + (t[1] - e[1]) * a];
	};
	return (i) => {
		let l = a + (o - a) * i, u = c(e, t, 0, a, l), d = c(t, n, a, o, l), f = c(n, r, o, s, l), p = c(u, d, 0, o, l), m = c(d, f, a, s, l), h = c(p, m, a, o, l);
		return [
			h[0],
			h[1],
			t[2] + (n[2] - t[2]) * i
		];
	};
}
function li(e, t, n = Infinity) {
	let r = e.length / 3;
	if (r <= 3 || !(t > 0)) return e.slice();
	let i = new Float64Array(r);
	for (let t = 0; t < r; t++) {
		let n = 0, a = 0;
		for (let i = Math.max(0, t - 2); i <= Math.min(r - 1, t + 2); i++) n += e[i * 3 + 2], a++;
		i[t] = n / a;
	}
	let a = new Uint8Array(r);
	a[0] = a[r - 1] = 1;
	let o = [[0, r - 1]];
	for (; o.length;) {
		let [n, r] = o.pop();
		if (r - n < 2) continue;
		let i = -1, s = t * 3;
		for (let t = n + 1; t < r; t++) {
			let a = $r(e[t * 3], e[t * 3 + 1], e[n * 3], e[n * 3 + 1], e[r * 3], e[r * 3 + 1]);
			a > s && (s = a, i = t);
		}
		i >= 0 && (a[i] = 1, o.push([n, i], [i, r]));
	}
	let s = () => {
		let t = [];
		for (let n = 0; n < r; n++) a[n] && t.push(e[n * 3], e[n * 3 + 1], i[n]);
		return t;
	};
	for (let o = 0; o < 12; o++) {
		let o = [];
		for (let e = 0; e < r; e++) a[e] && o.push(e);
		let c = s(), l = o.length, u = (e) => {
			if (e < 0) return [
				2 * c[0] - c[3],
				2 * c[1] - c[4],
				c[2]
			];
			if (e >= l) {
				let e = (l - 1) * 3, t = (l - 2) * 3;
				return [
					2 * c[e] - c[t],
					2 * c[e + 1] - c[t + 1],
					c[e + 2]
				];
			}
			return [
				c[e * 3],
				c[e * 3 + 1],
				c[e * 3 + 2]
			];
		}, d = 0;
		for (let r = 0; r < l - 1; r++) {
			let s = o[r], f = o[r + 1];
			if (f - s < 2) continue;
			let p = l >= 3 ? ci(u(r - 1), u(r), u(r + 1), u(r + 2)) : null, m = [];
			for (let e = 0; e <= 16; e++) m.push(p ? p(e / 16) : [
				c[r * 3] + (c[r * 3 + 3] - c[r * 3]) * (e / 16),
				c[r * 3 + 1] + (c[r * 3 + 4] - c[r * 3 + 1]) * (e / 16),
				c[r * 3 + 2] + (c[r * 3 + 5] - c[r * 3 + 2]) * (e / 16)
			]);
			let h = -1, g = 1;
			for (let r = s + 1; r < f; r++) {
				let a = e[r * 3], o = e[r * 3 + 1], s = Infinity, c = 0;
				for (let e = 0; e < 16; e++) {
					let t = $r(a, o, m[e][0], m[e][1], m[e + 1][0], m[e + 1][1]);
					t < s && (s = t, c = e);
				}
				let l = Number.isFinite(n) ? Math.abs(i[r] - m[c][2]) / n : 0, u = Math.max(s / t, l);
				u > g && (g = u, h = r);
			}
			h >= 0 && (a[h] = 1, d++);
		}
		if (!d) break;
	}
	return s();
}
function ui(e) {
	return {
		...de,
		...e,
		size: 100,
		tool: "paint",
		smoothing: 0
	};
}
var di = class {
	constructor(e, t) {
		this.walker = new _e(), this.k = 100 / Math.max(e.size, 1e-300), this.b = ui(e), this.r = ve(t);
	}
	feed(e, t, n) {
		let r = this.k;
		return this.walker.walk({
			x: e * r,
			y: t * r,
			p: n
		}, this.b, 4e3).map((e) => {
			let t = ye(e, this.b, this.r);
			return {
				x: t.x / r,
				y: t.y / r,
				size: t.size / r,
				rot: t.rot,
				squash: t.squash
			};
		});
	}
};
function fi(e, t, n) {
	let r = new di(e, t), i = [];
	for (let e = 0; e < n.length; e += 3) for (let t of r.feed(n[e], n[e + 1], n[e + 2])) i.push(t);
	return i;
}
// src/addons/sketch/render.ts
function pi() {
	return typeof document < "u" ? document.createElement("canvas") : new OffscreenCanvas(1, 1);
}
var mi = (e) => e.getContext("2d"), hi = /* @__PURE__ */ new Map(), gi = /* @__PURE__ */ new Map(), _i = /* @__PURE__ */ new WeakMap();
function vi(e, t) {
	e.fillStyle = "#000", e.fillStyle = t;
	let n = String(e.fillStyle), r = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(n);
	if (r) return `rgba(${parseInt(r[1], 16)},${parseInt(r[2], 16)},${parseInt(r[3], 16)},0)`;
	let i = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(n);
	return i ? `rgba(${i[1]},${i[2]},${i[3]},0)` : "rgba(0,0,0,0)";
}
function yi(e, t, n) {
	let r = Math.max(8, Math.min(256, 2 ** Math.ceil(Math.log2(Math.max(2, e))))), i = `${r}|${t.toFixed(2)}|${n}`, a = hi.get(i);
	if (a) return a;
	hi.size > 96 && hi.clear();
	let o = pi();
	o.width = o.height = r;
	let s = mi(o);
	if (s) {
		let e = r / 2, i = s.createRadialGradient(e, e, 0, e, e, e);
		i.addColorStop(0, n), i.addColorStop(Math.min(.999, Math.max(0, t)), n), i.addColorStop(1, vi(s, n)), s.fillStyle = i, s.fillRect(0, 0, r, r);
	}
	return hi.set(i, o), o;
}
function bi(e, t, n, r = 1) {
	let { ctx: i, view: a, w: o, h: s } = e, [c, l] = Ur(a, n.x, n.y, o, s), u = n.size * a.zoom, d = n.rot + (a.rotation || 0), f = t.opacity * r;
	if (u < 1 && (f *= (u / 1) ** 2, u = 1), f < 1 / 512 || c < -u - 2 || l < -u - 2 || c > o + u + 2 || l > s + u + 2) return;
	i.globalAlpha = Math.min(1, f);
	let p = t.tip ? Fe(t.tip) : null;
	if (p) {
		let e = gi.get(t.tip);
		e || (gi.size > 32 && gi.clear(), gi.set(t.tip, e = new Path2D(t.tip))), i.fillStyle = t.color, Le(i, e, p, c, l, u, d, n.squash);
	} else {
		let e = yi(u, t.hardness, t.color);
		i.save(), i.translate(c, l), d && i.rotate(d), i.drawImage(e, -u * n.squash / 2, -u / 2, u * n.squash, u), i.restore();
	}
	i.globalAlpha = 1;
}
function xi(e) {
	let t = _i.get(e);
	return t || _i.set(e, t = fi(e.brush, e.seed, ai(e))), t;
}
function Si(e, t) {
	if (e.pts !== t.pts || e.seed !== t.seed || e.curve !== t.curve) return;
	let n = e.brush, r = t.brush;
	for (let e of Object.keys(n)) if (e !== "color" && n[e] !== r[e]) return;
	oi(e, t);
	let i = _i.get(e);
	i && _i.set(t, i);
}
function Ci(e) {
	return ue(Rr(e));
}
var wi = /* @__PURE__ */ new WeakMap(), Ti = /* @__PURE__ */ new Map();
function Ei(e, t = e.ctx.canvas, n) {
	let r = e.ctx.canvas, i = wi.get(t);
	i || wi.set(t, i = pi()), (i.width !== r.width || i.height !== r.height) && (i.width = r.width, i.height = r.height);
	let a = mi(i);
	return a ? (a.setTransform(1, 0, 0, 1, 0, 0), n ? a.clearRect(n[0], n[1], n[2], n[3]) : a.clearRect(0, 0, i.width, i.height), a.setTransform(e.ctx.getTransform()), {
		ctx: a,
		w: e.w,
		h: e.h,
		view: e.view
	}) : null;
}
var Di = (e) => e >= .999 ? "#000" : `rgba(0,0,0,${Math.max(0, Math.min(1, e)).toFixed(4)})`;
function Oi(e, t, n, r) {
	let { ctx: i } = e;
	i.save(), i.setTransform(1, 0, 0, 1, 0, 0), i.globalAlpha = Math.max(0, Math.min(1, n)), i.globalCompositeOperation = "destination-out", r ? i.drawImage(t, r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3]) : i.drawImage(t, 0, 0), i.restore();
}
function ki(e, t, n, r) {
	let { ctx: i, view: a, w: o, h: s } = e, [c, l] = Ur(a, t, n, o, s);
	i.save(), i.globalAlpha = 1, i.globalCompositeOperation = "destination-out", i.beginPath(), i.arc(c, l, Math.max(0, r * a.zoom), 0, Math.PI * 2), i.fill(), i.restore();
}
function Ai(e, t, n, r, i) {
	let { ctx: a, view: o, w: s, h: c } = e, [l, u] = Ur(o, t, n, s, c);
	a.save(), a.globalAlpha = 1, a.globalCompositeOperation = "source-over", a.fillStyle = i, a.beginPath(), a.arc(l, u, Math.max(0, r * o.zoom), 0, Math.PI * 2), a.fill(), a.restore();
}
function ji(e, t, n, r = 1, i) {
	let { ctx: a } = e;
	a.save(), a.setTransform(1, 0, 0, 1, 0, 0), a.globalAlpha = Math.max(0, Math.min(1, r)), a.globalCompositeOperation = Ci(n), i ? a.drawImage(t, i[0], i[1], i[2], i[3], i[0], i[1], i[2], i[3]) : a.drawImage(t, 0, 0), a.restore();
}
function Mi(e, t) {
	let n = 2 ** Math.ceil(Math.log2(Math.max(16, t[2]))), r = 2 ** Math.ceil(Math.log2(Math.max(16, t[3]))), i = n * r > 1 << 21 ? -1 : n * 65536 + r, a = Ti.get(i);
	a && a.width === n && a.height === r || (!a && Ti.size > 24 && Ti.clear(), a || Ti.set(i, a = pi()), a.width = n, a.height = r);
	let o = mi(a);
	if (!o) return null;
	o.setTransform(1, 0, 0, 1, 0, 0), o.globalAlpha = 1, o.globalCompositeOperation = "source-over", o.clearRect(0, 0, t[2], t[3]);
	let s = e.ctx.getTransform();
	return o.setTransform(s.a, s.b, s.c, s.d, s.e - t[0], s.f - t[1]), {
		ctx: o,
		w: e.w,
		h: e.h,
		view: e.view
	};
}
function Ni(e, t, n, r, i, a) {
	let { ctx: o } = e;
	o.save(), o.setTransform(1, 0, 0, 1, 0, 0), o.globalAlpha = Math.max(0, Math.min(1, r)), o.globalCompositeOperation = a ? "destination-out" : Ci(i), o.drawImage(t, 0, 0, n[2], n[3], n[0], n[1], n[2], n[3]), o.restore();
}
function Pi(e, t) {
	let { view: n, w: r, h: i, ctx: a } = e, o = (t.brush.size || 0) * (.25 + .5 * (t.brush.sizeJitter || 0)), s = {
		x: t.bbox.x - o,
		y: t.bbox.y - o,
		w: t.bbox.w + 2 * o,
		h: t.bbox.h + 2 * o
	}, c = Infinity, l = Infinity, u = -Infinity, d = -Infinity;
	for (let [e, t] of [
		[s.x, s.y],
		[s.x + s.w, s.y],
		[s.x, s.y + s.h],
		[s.x + s.w, s.y + s.h]
	]) {
		let [a, o] = Ur(n, e, t, r, i);
		c = Math.min(c, a), l = Math.min(l, o), u = Math.max(u, a), d = Math.max(d, o);
	}
	let f = typeof a.getTransform == "function" ? a.getTransform() : null, p = f && Number.isFinite(f.a) ? f.a : 1, m = f && Number.isFinite(f.d) ? f.d : 1, h = f && Number.isFinite(f.e) ? f.e : 0, g = f && Number.isFinite(f.f) ? f.f : 0, _ = a.canvas?.width ?? Infinity, v = a.canvas?.height ?? Infinity, y = Math.max(0, Math.floor(c * p + h - 2)), b = Math.max(0, Math.floor(l * m + g - 2)), x = Math.min(_, Math.ceil(u * p + h + 2)), S = Math.min(v, Math.ceil(d * m + g + 2));
	return x > y && S > b ? [
		y,
		b,
		x - y,
		S - b
	] : null;
}
function Fi(e, t) {
	let n = Ri(t, e.view.zoom);
	if (n.kind === "flat" || n.kind === "mask") return Ii(e, t);
	if (n.kind === "direct") {
		let r = n.blend && n.blend !== "normal";
		r && (e.ctx.save(), e.ctx.globalCompositeOperation = Ci(n.blend)), Ii(e, n.stampAlpha === t.brush.opacity ? t : {
			...t,
			brush: {
				...t.brush,
				opacity: n.stampAlpha
			}
		}), r && e.ctx.restore();
		return;
	}
	let r = Pi(e, t);
	if (!r) return;
	let i = Mi(e, r);
	i && (Ii(i, {
		...t,
		brush: {
			...t.brush,
			opacity: 1
		}
	}), Ni(e, i.ctx.canvas, r, n.alpha, n.blend, n.erase));
}
function Ii(e, t) {
	if (t.flat) for (let n of t.flat) zi(e, n.shape, n.color, n.blend ? ue(n.blend) : "source-over", !n.blend && n.rgba[3] >= .999);
	else {
		if (t.mask) return zi(e, t.mask, Di(t.brush.opacity), "destination-out");
		Li(t, e.view.zoom, (n, r) => bi(e, t.brush, n, r));
	}
}
function Li(e, t, n) {
	let r = xi(e);
	if (r.length > 2 && e.brush.size * t < 3 && !(e.brush.scatter > 0)) {
		let i = .5 / t, a = r[0].x, o = r[0].y, s = 0, c = Math.max(.001, Math.min(1, e.brush.opacity));
		for (let e = 0; e < r.length; e++) {
			let t = r[e];
			s++, e > 0 && e < r.length - 1 && Math.hypot(t.x - a, t.y - o) < i || (n(t, s > 1 ? (1 - (1 - c) ** s) / c : 1), a = t.x, o = t.y, s = 0);
		}
	} else for (let e of r) n(e, 1);
}
function Ri(e, t) {
	let n = e.brush.opacity, r = e.brush.blend;
	if (e.flat) return { kind: "flat" };
	if (e.mask) return { kind: "mask" };
	if (!e.erase && (!r || r === "normal") && n >= .999) return {
		kind: "direct",
		stampAlpha: n,
		blend: void 0
	};
	if (!e.erase && xi(e).length === 1) return {
		kind: "direct",
		stampAlpha: n,
		blend: r
	};
	let i = e.brush.size * t;
	if (!e.erase && i < 3 && !(e.brush.scatter > 0)) {
		let t = Math.max(1, Math.max(i, 1) / Math.max(.5, (e.brush.spacing || .1) * i));
		return {
			kind: "direct",
			stampAlpha: 1 - (1 - Math.min(.999, n)) ** (1 / t),
			blend: r
		};
	}
	return {
		kind: "group",
		alpha: n,
		blend: r,
		erase: !!e.erase
	};
}
function zi(e, t, n, r, i = !1) {
	let { ctx: a, view: o, w: s, h: c } = e, l = t;
	try {
		l = Zt(t, Kr(o, s, c), 2 / o.zoom);
	} catch {}
	let u = new Path2D();
	for (let e of l) for (let t of e) if (!(t.length < 3)) {
		for (let e = 0; e < t.length; e++) {
			let [n, r] = Ur(o, t[e][0], t[e][1], s, c);
			e ? u.lineTo(n, r) : u.moveTo(n, r);
		}
		u.closePath();
	}
	a.save(), a.globalAlpha = 1, a.globalCompositeOperation = r, a.fillStyle = n, a.fill(u, "evenodd"), i && (a.strokeStyle = n, a.lineWidth = .9, a.lineJoin = "round", a.stroke(u)), a.restore();
}
function Bi(e, t, n) {
	let r = 0;
	for (let i of t) Ke(i.bbox, n) && (Math.max(i.bbox.w, i.bbox.h) * e.view.zoom < .4 || (Fi(e, i), r++));
	return r;
}
// src/addons/sketch/export.ts
var Vi = (e) => String(+e.toPrecision(15)), Hi = (e) => e.flat().filter((e) => e.length >= 3).map((e) => "M" + e.map(([e, t]) => Vi(e) + "," + Vi(t)).join("L") + "Z").join(""), Ui = (e) => e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"), J = (e) => String(Number(e.toPrecision(8))), Wi = "sonic-sketch-source";
function Gi(e) {
	let t = e.brush;
	if (t.tip || t.hardness < .999 || t.opacity < .999 || t.scatter > 0 || t.sizeJitter > 0 || t.roundness !== 1) return !1;
	if (t.pressure) {
		let t = 1, n = 0;
		for (let r = 2; r < e.pts.length; r += 3) t = Math.min(t, e.pts[r]), n = Math.max(n, e.pts[r]);
		if (n - t > .02) return !1;
	}
	return !0;
}
function Ki(e, t = {}) {
	let n = t.maxStamps ?? 1e5, r = t.area ?? Xr(e) ?? {
		x: 0,
		y: 0,
		w: 1,
		h: 1
	}, i = Math.max(r.w, r.h) * Math.max(0, t.margin ?? .02), a = {
		x: r.x - i,
		y: r.y - i,
		w: Math.max(r.w + 2 * i, 1e-9),
		h: Math.max(r.h + 2 * i, 1e-9)
	}, o = [], s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = [], u = 0, d = 0;
	for (let n of e) {
		if (t.area && !Ke(n.bbox, t.area)) continue;
		if (n.mask) {
			let e = Hi(n.mask);
			if (!e || !l.length) continue;
			let t = `m${++d}`, r = n.brush.opacity < .999 ? ` fill-opacity="${J(n.brush.opacity)}"` : "";
			o.push(`<mask id="${t}" maskUnits="userSpaceOnUse" x="${J(a.x)}" y="${J(a.y)}" width="${J(a.w)}" height="${J(a.h)}"><rect x="${J(a.x)}" y="${J(a.y)}" width="${J(a.w)}" height="${J(a.h)}" fill="#fff"/><path d="${e}" fill="#000"${r} fill-rule="evenodd"/></mask>`), l.splice(0, l.length, `<g mask="url(#${t})">${l.join("")}</g>`);
			continue;
		}
		let e = n.brush, r = e.opacity < .999 ? ` opacity="${J(e.opacity)}"` : "", i = (t) => {
			l.length > t && e.opacity < .999 && !n.flat && l.splice(t, l.length - t, `<g opacity="${J(e.opacity)}">${l.slice(t).join("")}</g>`);
		};
		if (n.erase) {
			let t = l.length;
			f(n, {
				...e,
				color: "#000000"
			}, ""), i(t);
			let r = l.splice(t).join("");
			if (!r || !l.length) continue;
			let s = `m${++d}`;
			o.push(`<mask id="${s}" maskUnits="userSpaceOnUse" x="${J(a.x)}" y="${J(a.y)}" width="${J(a.w)}" height="${J(a.h)}"><rect x="${J(a.x)}" y="${J(a.y)}" width="${J(a.w)}" height="${J(a.h)}" fill="#fff"/>${r}</mask>`), l.splice(0, l.length, `<g mask="url(#${s})">${l.join("")}</g>`);
			continue;
		}
		let s = l.length;
		f(n, e, n.flat ? r : ""), i(s), e.blend && e.blend !== "normal" && l.length > s && l.splice(s, l.length - s, `<g style="mix-blend-mode:${e.blend}">${l.slice(s).join("")}</g>`);
	}
	function f(e, t, r) {
		if (e.flat) {
			for (let t of e.flat) {
				let e = Hi(t.shape);
				if (!e) continue;
				let n = t.color.slice(0, 7), r = t.rgba[3] < .999 ? ` fill-opacity="${J(t.rgba[3])}"` : "", i = t.blend ? ` style="mix-blend-mode:${t.blend}"` : "", a = !r && !i ? ` stroke="${n}" stroke-width="0.75" stroke-linejoin="round" vector-effect="non-scaling-stroke"` : "";
				l.push(`<path d="${e}" fill="${n}"${r} fill-rule="evenodd"${a}${i}/>`);
			}
			return;
		}
		if (Gi(e)) {
			let n = [], r = ai(e);
			for (let e = 0; e < r.length; e += 3) n.push([r[e], r[e + 1]]);
			let i = n[0];
			if (n.length === 1 || n.every((e) => e[0] === i[0] && e[1] === i[1])) l.push(`<circle cx="${J(i[0])}" cy="${J(i[1])}" r="${J(t.size / 2)}" fill="${Ui(t.color)}"/>`);
			else {
				let e = It(n, t.size * .04);
				e && l.push(`<path d="${e}" fill="none" stroke="${Ui(t.color)}" stroke-width="${J(t.size)}" stroke-linecap="round" stroke-linejoin="round"/>`);
			}
			return;
		}
		let i = xi(e);
		if (u += i.length, u > n) throw Error(`export SVG : trop d'empreintes (> ${n})`);
		let a = t.tip ? Fe(t.tip) : null;
		if (a) {
			let e = s.get(t.tip);
			e || (e = `t${s.size + 1}`, s.set(t.tip, e), o.push(`<path id="${e}" d="${Ui(t.tip)}"/>`));
			let n = [`<g fill="${Ui(t.color)}">`];
			for (let t of i) n.push(`<use href="#${e}" transform="${Ie(a, t.x, t.y, t.size, t.rot, t.squash)}"${r}/>`);
			n.push("</g>"), l.push(n.join(""));
			return;
		}
		let d = Ui(t.color);
		if (t.hardness < .999) {
			let e = `${t.color}|${t.hardness.toFixed(3)}`, n = c.get(e);
			n || (n = `g${c.size + 1}`, c.set(e, n), o.push(`<radialGradient id="${n}"><stop offset="0" stop-color="${Ui(t.color)}"/><stop offset="${J(t.hardness)}" stop-color="${Ui(t.color)}"/><stop offset="1" stop-color="${Ui(t.color)}" stop-opacity="0"/></radialGradient>`)), d = `url(#${n})`;
		}
		let f = [`<g fill="${d}">`];
		for (let e of i) {
			let t = e.size / 2;
			e.squash === 1 ? f.push(`<circle cx="${J(e.x)}" cy="${J(e.y)}" r="${J(t)}"${r}/>`) : f.push(`<ellipse cx="${J(e.x)}" cy="${J(e.y)}" rx="${J(t * e.squash)}" ry="${J(t)}" transform="rotate(${J(e.rot * 180 / Math.PI)} ${J(e.x)} ${J(e.y)})"${r}/>`);
		}
		f.push("</g>"), l.push(f.join(""));
	}
	Ji(l);
	let p = t.background && t.background !== "transparent" ? `<rect x="${J(a.x)}" y="${J(a.y)}" width="${J(a.w)}" height="${J(a.h)}" fill="${Ui(t.background)}"/>` : "", m = t.source ? `<metadata id="${Wi}" data-format="${t.source.format}">${Ui(t.source.data)}</metadata>` : "";
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${J(a.w)}" height="${J(a.h)}" viewBox="${J(a.x)} ${J(a.y)} ${J(a.w)} ${J(a.h)}">${m}${o.length ? `<defs>${o.join("")}</defs>` : ""}${p}${l.join("")}</svg>`;
}
var qi = /^<path d="([^"]+)" (fill="none" stroke="[^"]*" stroke-width="[^"]*" stroke-linecap="round" stroke-linejoin="round")\/>$/;
function Ji(e) {
	let t = 0, n = null, r = () => {
		n && (e[t++] = `<path d="${n.d}" ${n.attrs}/>`), n = null;
	}, i = e.slice();
	for (let a of i) {
		let i = qi.exec(a);
		i && n && n.attrs === i[2] ? n.d += i[1] : (r(), i ? n = {
			d: i[1],
			attrs: i[2]
		} : e[t++] = a);
	}
	r(), e.length = t;
}
var Yi = 4e5, Xi = 2e5, Zi = (e, t) => (typeof e == "string" ? e.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 80) : "") || t, Qi = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8), $i = /^[a-z0-9_-]{1,40}$/i, ea = (e) => typeof e == "string" && $i.test(e), ta = (e) => typeof e == "number" && Number.isFinite(e);
function na(e, t) {
	if (!Array.isArray(e) || e.length < 3) return null;
	let n = [];
	for (let t of e) {
		if (!Array.isArray(t) || !ta(t[0]) || !ta(t[1])) return null;
		n.push([t[0], t[1]]);
	}
	return t.n -= n.length, t.n >= 0 ? n : null;
}
function ra(e, t) {
	if (!Array.isArray(e) || !e.length || e.length > Xi) return null;
	let n = [];
	for (let r of e) {
		if (!Array.isArray(r) || !r.length) return null;
		let e = [];
		for (let n of r) {
			let r = na(n, t);
			if (!r) return null;
			e.push(r);
		}
		n.push(e);
	}
	return n;
}
function ia(e, t) {
	if (!e || typeof e != "object") return null;
	let n = e, r = n.rgba;
	if (!Array.isArray(r) || r.length !== 4 || !r.every((e) => ta(e) && e >= 0 && e <= 1)) return null;
	let i = ra(n.shape, t);
	if (!i) return null;
	let a = Vn(r), o = {
		rgba: a,
		color: Un(a),
		shape: i,
		bbox: We(i)
	}, s = Rr(n.blend);
	return s !== "normal" && (o.blend = s), o;
}
function aa(e) {
	if (!Array.isArray(e)) return null;
	let t = { n: Lr }, n = [], r = 1;
	for (let i of e.slice(0, Fr)) {
		if (!i || typeof i != "object") continue;
		let e = i, a = e.brush && typeof e.brush == "object" ? e.brush : {};
		if (!ta(a.size) || !(a.size > 0)) continue;
		let o = Yr(me({ ...de }, {
			...a,
			size: void 0
		}), a.size, Rr(a.blend)), s = ta(e.seed) ? e.seed : 0, c = {
			id: r++,
			brush: o,
			seed: s
		};
		if (Array.isArray(e.flat)) {
			let r = e.flat.map((e) => ia(e, t)).filter((e) => !!e);
			r.length && n.push({
				...c,
				pts: [],
				flat: r,
				bbox: Cr(r)
			});
			continue;
		}
		if (e.mask !== void 0) {
			let r = ra(e.mask, t);
			r && n.push({
				...c,
				pts: [],
				mask: r,
				bbox: We(r)
			});
			continue;
		}
		let l = e.pts;
		if (!Array.isArray(l) || l.length < 3 || l.length % 3 != 0 || !l.every(ta)) continue;
		if (t.n -= l.length / 3, t.n < 0) break;
		let u = {
			...c,
			pts: l.slice(),
			bbox: {
				x: 0,
				y: 0,
				w: 0,
				h: 0
			}
		};
		e.erase === !0 && (u.erase = !0), e.curve === !0 && !u.erase && (u.curve = !0), u.bbox = qr(ai(u), Jr(o)), n.push(u);
	}
	return n;
}
function oa(e) {
	if (!e || typeof e != "object") return null;
	let t = e;
	if (!ea(t.id)) return null;
	let n = typeof Blob < "u" && t.thumb instanceof Blob && t.thumb.type === "image/png" && t.thumb.size <= Yi ? t.thumb : null;
	return {
		id: t.id,
		name: Zi(t.name, "Sans titre"),
		created: ta(t.created) ? t.created : 0,
		updated: ta(t.updated) ? t.updated : 0,
		strokes: ta(t.strokes) ? Math.max(0, Math.floor(t.strokes)) : 0,
		thumb: n
	};
}
var sa = (e) => Vr(e, zr), ca = /* @__PURE__ */ new WeakMap();
function la(e) {
	return e.map((e) => {
		let t = ca.get(e);
		if (t) return t;
		let n = ua(e);
		return ca.set(e, n), n;
	});
}
function ua(e) {
	{
		let t = {
			brush: e.brush,
			seed: e.seed
		};
		return e.flat ? t.flat = e.flat.map((e) => e.blend ? {
			rgba: e.rgba,
			shape: e.shape,
			blend: e.blend
		} : {
			rgba: e.rgba,
			shape: e.shape
		}) : e.mask ? t.mask = e.mask : (t.pts = e.pts, e.erase && (t.erase = !0), e.curve && (t.curve = !0)), t;
	}
}
var da = "creative-stack-sketch", fa = "drawings";
function pa(e) {
	return new Promise((t, n) => {
		e.onsuccess = () => t(e.result), e.onerror = () => n(e.error ?? /* @__PURE__ */ Error("IndexedDB"));
	});
}
var ma = class {
	constructor() {
		this.db = null;
	}
	open() {
		return this.db || (this.db = new Promise((e, t) => {
			if (typeof indexedDB > "u") return t(/* @__PURE__ */ Error("stockage local indisponible"));
			let n = indexedDB.open(da, 1);
			n.onupgradeneeded = () => {
				n.result.createObjectStore(fa, { keyPath: ["ns", "id"] }).createIndex("ns", "ns");
			}, n.onsuccess = () => e(n.result), n.onerror = () => t(n.error ?? /* @__PURE__ */ Error("stockage local indisponible"));
		}), this.db.catch(() => {
			this.db = null;
		})), this.db;
	}
	async store(e) {
		return (await this.open()).transaction(fa, e).objectStore(fa);
	}
	async all(e) {
		return pa((await this.store("readonly")).index("ns").getAll(e));
	}
	async get(e, t) {
		return await pa((await this.store("readonly")).get([e, t])) ?? null;
	}
	async put(e) {
		await pa((await this.store("readwrite")).put(e));
	}
	async remove(e, t) {
		await pa((await this.store("readwrite")).delete([e, t]));
	}
};
async function ha(e, t) {
	return (await e.all(t)).filter((e) => !va(e.id)).map(oa).filter((e) => !!e).sort((e, t) => t.updated - e.updated).slice(0, 200);
}
var ga = "_current", _a = "_prefs", va = (e) => typeof e != "string" || e.startsWith("_");
async function ya(e, t) {
	return (await e.get(t, "_prefs"))?.prefs ?? null;
}
async function ba(e, t, n) {
	await e.put({
		ns: t,
		id: _a,
		prefs: n
	});
}
async function xa(e, t) {
	let n = (await e.get(t, ga))?.open;
	return ea(n) ? n : null;
}
async function Sa(e, t, n) {
	await e.put({
		ns: t,
		id: ga,
		open: n
	});
}
// src/addons/sketch/source.ts
var Ca = (e, t) => typeof t == "number" && Number.isFinite(t) && !Number.isInteger(t) ? Math.round(t * 1e3) / 1e3 : t;
async function wa(e) {
	let t = JSON.stringify({
		v: 1,
		strokes: la(e)
	}, Ca);
	if (typeof CompressionStream > "u") return {
		format: "json",
		data: t
	};
	try {
		let e = await new Response(new Response(t).body.pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
		return {
			format: "gz64",
			data: Oa(new Uint8Array(e))
		};
	} catch {
		return {
			format: "json",
			data: t
		};
	}
}
async function Ta(e) {
	if (typeof DOMParser > "u" || !e.includes("sonic-sketch-source")) return null;
	let t = [...new DOMParser().parseFromString(e, "image/svg+xml").getElementsByTagName("metadata")].find((e) => e.getAttribute("id") === Wi), n = t?.textContent?.trim() ?? "";
	if (!n) return null;
	let r = n;
	if (t.getAttribute("data-format") === "gz64") {
		if (typeof DecompressionStream > "u") return null;
		try {
			let e = ka(n);
			r = await Da(new Response(e).body.pipeThrough(new DecompressionStream("gzip")));
		} catch {
			return null;
		}
	}
	try {
		let e = JSON.parse(r);
		return e && e.v === 1 ? aa(e.strokes) : null;
	} catch {
		return null;
	}
}
async function Ea(e) {
	let t = typeof e == "string" ? e.trim() : e && typeof e == "object" && typeof e.url == "string" ? String(e.url).trim() : "";
	if (!t) return null;
	if (t.startsWith("<")) return t.length <= 16e6 ? t : null;
	let n = /^data:image\/svg\+xml(;[^,]*)?,/i.exec(t);
	if (n) {
		let e = t.slice(n[0].length);
		try {
			return /;base64/i.test(n[1] ?? "") ? new TextDecoder().decode(ka(e)) : decodeURIComponent(e);
		} catch {
			return null;
		}
	}
	if (t.startsWith("blob:")) try {
		let e = await (await fetch(t)).blob();
		return e.size <= 16e6 ? await e.text() : null;
	} catch {
		return null;
	}
	return null;
}
async function Da(e) {
	let t = e.getReader(), n = new TextDecoder(), r = "";
	for (;;) {
		let { done: e, value: i } = await t.read();
		if (e) break;
		if (r += n.decode(i, { stream: !0 }), r.length > 16e6) throw await t.cancel(), Error("source trop grande");
	}
	return r + n.decode();
}
function Oa(e) {
	let t = "";
	for (let n = 0; n < e.length; n += 32768) t += String.fromCharCode(...e.subarray(n, n + 32768));
	return btoa(t);
}
function ka(e) {
	let t = atob(e.replace(/\s+/g, "")), n = new Uint8Array(t.length);
	for (let e = 0; e < t.length; e++) n[e] = t.charCodeAt(e);
	return n;
}
// src/addons/sketch/layer-worker-source.ts
var Aa = "\"use strict\";(()=>{var ln=Object.create;var xe=Object.defineProperty;var an=Object.getOwnPropertyDescriptor;var cn=Object.getOwnPropertyNames;var hn=Object.getPrototypeOf,fn=Object.prototype.hasOwnProperty;var pn=(i,e)=>()=>{try{return e||i((e={exports:{}}).exports,e),e.exports}catch(n){throw e=0,n}};var mn=(i,e,n,l)=>{if(e&&typeof e==\"object\"||typeof e==\"function\")for(let a of cn(e))!fn.call(i,a)&&a!==n&&xe(i,a,{get:()=>e[a],enumerable:!(l=an(e,a))||l.enumerable});return i};var bn=(i,e,n)=>(n=i!=null?ln(hn(i)):{},mn(e||!i||!i.__esModule?xe(n,\"default\",{value:i,enumerable:!0}):n,i));var _e=pn((Jt,Kt)=>{(function(i,e){typeof Jt==\"object\"&&typeof Kt<\"u\"?Kt.exports=e():typeof define==\"function\"&&define.amd?define(e):(i=typeof globalThis<\"u\"?globalThis:i||self,i.polygonClipping=e())})(Jt,(function(){\"use strict\";function i(p,t){var r={label:0,sent:function(){if(s[0]&1)throw s[1];return s[1]},trys:[],ops:[]},o,u,s,d;return d={next:b(0),throw:b(1),return:b(2)},typeof Symbol==\"function\"&&(d[Symbol.iterator]=function(){return this}),d;function b(y){return function(_){return v([y,_])}}function v(y){if(o)throw new TypeError(\"Generator is already executing.\");for(;r;)try{if(o=1,u&&(s=y[0]&2?u.return:y[0]?u.throw||((s=u.return)&&s.call(u),0):u.next)&&!(s=s.call(u,y[1])).done)return s;switch(u=0,s&&(y=[y[0]&2,s.value]),y[0]){case 0:case 1:s=y;break;case 4:return r.label++,{value:y[1],done:!1};case 5:r.label++,u=y[1],y=[0];continue;case 7:y=r.ops.pop(),r.trys.pop();continue;default:if(s=r.trys,!(s=s.length>0&&s[s.length-1])&&(y[0]===6||y[0]===2)){r=0;continue}if(y[0]===3&&(!s||y[1]>s[0]&&y[1]<s[3])){r.label=y[1];break}if(y[0]===6&&r.label<s[1]){r.label=s[1],s=y;break}if(s&&r.label<s[2]){r.label=s[2],r.ops.push(y);break}s[2]&&r.ops.pop(),r.trys.pop();continue}y=t.call(p,r)}catch(_){y=[6,_],u=0}finally{o=s=0}if(y[0]&5)throw y[1];return{value:y[0]?y[1]:void 0,done:!0}}}var e=(function(){function p(t,r){this.next=null,this.key=t,this.data=r,this.left=null,this.right=null}return p})();function n(p,t){return p>t?1:p<t?-1:0}function l(p,t,r){for(var o=new e(null,null),u=o,s=o;;){var d=r(p,t.key);if(d<0){if(t.left===null)break;if(r(p,t.left.key)<0){var b=t.left;if(t.left=b.right,b.right=t,t=b,t.left===null)break}s.left=t,s=t,t=t.left}else if(d>0){if(t.right===null)break;if(r(p,t.right.key)>0){var b=t.right;if(t.right=b.left,b.left=t,t=b,t.right===null)break}u.right=t,u=t,t=t.right}else break}return u.right=t.left,s.left=t.right,t.left=o.right,t.right=o.left,t}function a(p,t,r,o){var u=new e(p,t);if(r===null)return u.left=u.right=null,u;r=l(p,r,o);var s=o(p,r.key);return s<0?(u.left=r.left,u.right=r,r.left=null):s>=0&&(u.right=r.right,u.left=r,r.right=null),u}function c(p,t,r){var o=null,u=null;if(t){t=l(p,t,r);var s=r(t.key,p);s===0?(o=t.left,u=t.right):s<0?(u=t.right,t.right=null,o=t):(o=t.left,t.left=null,u=t)}return{left:o,right:u}}function h(p,t,r){return t===null?p:(p===null||(t=l(p.key,t,r),t.left=p),t)}function f(p,t,r,o,u){if(p){o(\"\"+t+(r?\"\\u2514\\u2500\\u2500 \":\"\\u251C\\u2500\\u2500 \")+u(p)+`\n`);var s=t+(r?\"    \":\"\\u2502   \");p.left&&f(p.left,s,!1,o,u),p.right&&f(p.right,s,!0,o,u)}}var g=(function(){function p(t){t===void 0&&(t=n),this._root=null,this._size=0,this._comparator=t}return p.prototype.insert=function(t,r){return this._size++,this._root=a(t,r,this._root,this._comparator)},p.prototype.add=function(t,r){var o=new e(t,r);this._root===null&&(o.left=o.right=null,this._size++,this._root=o);var u=this._comparator,s=l(t,this._root,u),d=u(t,s.key);return d===0?this._root=s:(d<0?(o.left=s.left,o.right=s,s.left=null):d>0&&(o.right=s.right,o.left=s,s.right=null),this._size++,this._root=o),this._root},p.prototype.remove=function(t){this._root=this._remove(t,this._root,this._comparator)},p.prototype._remove=function(t,r,o){var u;if(r===null)return null;r=l(t,r,o);var s=o(t,r.key);return s===0?(r.left===null?u=r.right:(u=l(t,r.left,o),u.right=r.right),this._size--,u):r},p.prototype.pop=function(){var t=this._root;if(t){for(;t.left;)t=t.left;return this._root=l(t.key,this._root,this._comparator),this._root=this._remove(t.key,this._root,this._comparator),{key:t.key,data:t.data}}return null},p.prototype.findStatic=function(t){for(var r=this._root,o=this._comparator;r;){var u=o(t,r.key);if(u===0)return r;u<0?r=r.left:r=r.right}return null},p.prototype.find=function(t){return this._root&&(this._root=l(t,this._root,this._comparator),this._comparator(t,this._root.key)!==0)?null:this._root},p.prototype.contains=function(t){for(var r=this._root,o=this._comparator;r;){var u=o(t,r.key);if(u===0)return!0;u<0?r=r.left:r=r.right}return!1},p.prototype.forEach=function(t,r){for(var o=this._root,u=[],s=!1;!s;)o!==null?(u.push(o),o=o.left):u.length!==0?(o=u.pop(),t.call(r,o),o=o.right):s=!0;return this},p.prototype.range=function(t,r,o,u){for(var s=[],d=this._comparator,b=this._root,v;s.length!==0||b;)if(b)s.push(b),b=b.left;else{if(b=s.pop(),v=d(b.key,r),v>0)break;if(d(b.key,t)>=0&&o.call(u,b))return this;b=b.right}return this},p.prototype.keys=function(){var t=[];return this.forEach(function(r){var o=r.key;return t.push(o)}),t},p.prototype.values=function(){var t=[];return this.forEach(function(r){var o=r.data;return t.push(o)}),t},p.prototype.min=function(){return this._root?this.minNode(this._root).key:null},p.prototype.max=function(){return this._root?this.maxNode(this._root).key:null},p.prototype.minNode=function(t){if(t===void 0&&(t=this._root),t)for(;t.left;)t=t.left;return t},p.prototype.maxNode=function(t){if(t===void 0&&(t=this._root),t)for(;t.right;)t=t.right;return t},p.prototype.at=function(t){for(var r=this._root,o=!1,u=0,s=[];!o;)if(r)s.push(r),r=r.left;else if(s.length>0){if(r=s.pop(),u===t)return r;u++,r=r.right}else o=!0;return null},p.prototype.next=function(t){var r=this._root,o=null;if(t.right){for(o=t.right;o.left;)o=o.left;return o}for(var u=this._comparator;r;){var s=u(t.key,r.key);if(s===0)break;s<0?(o=r,r=r.left):r=r.right}return o},p.prototype.prev=function(t){var r=this._root,o=null;if(t.left!==null){for(o=t.left;o.right;)o=o.right;return o}for(var u=this._comparator;r;){var s=u(t.key,r.key);if(s===0)break;s<0?r=r.left:(o=r,r=r.right)}return o},p.prototype.clear=function(){return this._root=null,this._size=0,this},p.prototype.toList=function(){return E(this._root)},p.prototype.load=function(t,r,o){r===void 0&&(r=[]),o===void 0&&(o=!1);var u=t.length,s=this._comparator;if(o&&S(t,r,0,u-1,s),this._root===null)this._root=x(t,r,0,u),this._size=u;else{var d=B(this.toList(),M(t,r),s);u=this._size+u,this._root=P({head:d},0,u)}return this},p.prototype.isEmpty=function(){return this._root===null},Object.defineProperty(p.prototype,\"size\",{get:function(){return this._size},enumerable:!0,configurable:!0}),Object.defineProperty(p.prototype,\"root\",{get:function(){return this._root},enumerable:!0,configurable:!0}),p.prototype.toString=function(t){t===void 0&&(t=function(o){return String(o.key)});var r=[];return f(this._root,\"\",!0,function(o){return r.push(o)},t),r.join(\"\")},p.prototype.update=function(t,r,o){var u=this._comparator,s=c(t,this._root,u),d=s.left,b=s.right;u(t,r)<0?b=a(r,o,b,u):d=a(r,o,d,u),this._root=h(d,b,u)},p.prototype.split=function(t){return c(t,this._root,this._comparator)},p.prototype[Symbol.iterator]=function(){var t,r,o;return i(this,function(u){switch(u.label){case 0:t=this._root,r=[],o=!1,u.label=1;case 1:return o?[3,6]:t===null?[3,2]:(r.push(t),t=t.left,[3,5]);case 2:return r.length===0?[3,4]:(t=r.pop(),[4,t]);case 3:return u.sent(),t=t.right,[3,5];case 4:o=!0,u.label=5;case 5:return[3,1];case 6:return[2]}})},p})();function x(p,t,r,o){var u=o-r;if(u>0){var s=r+Math.floor(u/2),d=p[s],b=t[s],v=new e(d,b);return v.left=x(p,t,r,s),v.right=x(p,t,s+1,o),v}return null}function M(p,t){for(var r=new e(null,null),o=r,u=0;u<p.length;u++)o=o.next=new e(p[u],t[u]);return o.next=null,r.next}function E(p){for(var t=p,r=[],o=!1,u=new e(null,null),s=u;!o;)t?(r.push(t),t=t.left):r.length>0?(t=s=s.next=r.pop(),t=t.right):o=!0;return s.next=null,u.next}function P(p,t,r){var o=r-t;if(o>0){var u=t+Math.floor(o/2),s=P(p,t,u),d=p.head;return d.left=s,p.head=p.head.next,d.right=P(p,u+1,r),d}return null}function B(p,t,r){for(var o=new e(null,null),u=o,s=p,d=t;s!==null&&d!==null;)r(s.key,d.key)<0?(u.next=s,s=s.next):(u.next=d,d=d.next),u=u.next;return s!==null?u.next=s:d!==null&&(u.next=d),o.next}function S(p,t,r,o,u){if(!(r>=o)){for(var s=p[r+o>>1],d=r-1,b=o+1;;){do d++;while(u(p[d],s)<0);do b--;while(u(p[b],s)>0);if(d>=b)break;var v=p[d];p[d]=p[b],p[b]=v,v=t[d],t[d]=t[b],t[b]=v}S(p,t,r,b,u),S(p,t,b+1,o,u)}}let A=(p,t)=>p.ll.x<=t.x&&t.x<=p.ur.x&&p.ll.y<=t.y&&t.y<=p.ur.y,T=(p,t)=>{if(t.ur.x<p.ll.x||p.ur.x<t.ll.x||t.ur.y<p.ll.y||p.ur.y<t.ll.y)return null;let r=p.ll.x<t.ll.x?t.ll.x:p.ll.x,o=p.ur.x<t.ur.x?p.ur.x:t.ur.x,u=p.ll.y<t.ll.y?t.ll.y:p.ll.y,s=p.ur.y<t.ur.y?p.ur.y:t.ur.y;return{ll:{x:r,y:u},ur:{x:o,y:s}}},N=Number.EPSILON;N===void 0&&(N=Math.pow(2,-52));let F=N*N,z=(p,t)=>{if(-N<p&&p<N&&-N<t&&t<N)return 0;let r=p-t;return r*r<F*p*t?0:p<t?-1:1};class G{constructor(){this.reset()}reset(){this.xRounder=new L,this.yRounder=new L}round(t,r){return{x:this.xRounder.round(t),y:this.yRounder.round(r)}}}class L{constructor(){this.tree=new g,this.round(0)}round(t){let r=this.tree.add(t),o=this.tree.prev(r);if(o!==null&&z(r.key,o.key)===0)return this.tree.remove(t),o.key;let u=this.tree.next(r);return u!==null&&z(r.key,u.key)===0?(this.tree.remove(t),u.key):t}}let O=new G,V=11102230246251565e-32,$=134217729,at=(3+8*V)*V;function ot(p,t,r,o,u){let s,d,b,v,y=t[0],_=o[0],m=0,w=0;_>y==_>-y?(s=y,y=t[++m]):(s=_,_=o[++w]);let R=0;if(m<p&&w<r)for(_>y==_>-y?(d=y+s,b=s-(d-y),y=t[++m]):(d=_+s,b=s-(d-_),_=o[++w]),s=d,b!==0&&(u[R++]=b);m<p&&w<r;)_>y==_>-y?(d=s+y,v=d-s,b=s-(d-v)+(y-v),y=t[++m]):(d=s+_,v=d-s,b=s-(d-v)+(_-v),_=o[++w]),s=d,b!==0&&(u[R++]=b);for(;m<p;)d=s+y,v=d-s,b=s-(d-v)+(y-v),y=t[++m],s=d,b!==0&&(u[R++]=b);for(;w<r;)d=s+_,v=d-s,b=s-(d-v)+(_-v),_=o[++w],s=d,b!==0&&(u[R++]=b);return(s!==0||R===0)&&(u[R++]=s),R}function Mt(p,t){let r=t[0];for(let o=1;o<p;o++)r+=t[o];return r}function ct(p){return new Float64Array(p)}let vt=(3+16*V)*V,Tt=(2+12*V)*V,Ft=(9+64*V)*V*V,U=ct(4),st=ct(8),ht=ct(12),ut=ct(16),X=ct(4);function It(p,t,r,o,u,s,d){let b,v,y,_,m,w,R,I,k,D,C,j,q,W,Q,Y,J,H,tt=p-u,et=r-u,nt=t-s,rt=o-s;W=tt*rt,w=$*tt,R=w-(w-tt),I=tt-R,w=$*rt,k=w-(w-rt),D=rt-k,Q=I*D-(W-R*k-I*k-R*D),Y=nt*et,w=$*nt,R=w-(w-nt),I=nt-R,w=$*et,k=w-(w-et),D=et-k,J=I*D-(Y-R*k-I*k-R*D),C=Q-J,m=Q-C,U[0]=Q-(C+m)+(m-J),j=W+C,m=j-W,q=W-(j-m)+(C-m),C=q-Y,m=q-C,U[1]=q-(C+m)+(m-Y),H=j+C,m=H-j,U[2]=j-(H-m)+(C-m),U[3]=H;let lt=Mt(4,U),St=Tt*d;if(lt>=St||-lt>=St||(m=p-tt,b=p-(tt+m)+(m-u),m=r-et,y=r-(et+m)+(m-u),m=t-nt,v=t-(nt+m)+(m-s),m=o-rt,_=o-(rt+m)+(m-s),b===0&&v===0&&y===0&&_===0)||(St=Ft*d+at*Math.abs(lt),lt+=tt*_+rt*b-(nt*y+et*v),lt>=St||-lt>=St))return lt;W=b*rt,w=$*b,R=w-(w-b),I=b-R,w=$*rt,k=w-(w-rt),D=rt-k,Q=I*D-(W-R*k-I*k-R*D),Y=v*et,w=$*v,R=w-(w-v),I=v-R,w=$*et,k=w-(w-et),D=et-k,J=I*D-(Y-R*k-I*k-R*D),C=Q-J,m=Q-C,X[0]=Q-(C+m)+(m-J),j=W+C,m=j-W,q=W-(j-m)+(C-m),C=q-Y,m=q-C,X[1]=q-(C+m)+(m-Y),H=j+C,m=H-j,X[2]=j-(H-m)+(C-m),X[3]=H;let on=ot(4,U,4,X,st);W=tt*_,w=$*tt,R=w-(w-tt),I=tt-R,w=$*_,k=w-(w-_),D=_-k,Q=I*D-(W-R*k-I*k-R*D),Y=nt*y,w=$*nt,R=w-(w-nt),I=nt-R,w=$*y,k=w-(w-y),D=y-k,J=I*D-(Y-R*k-I*k-R*D),C=Q-J,m=Q-C,X[0]=Q-(C+m)+(m-J),j=W+C,m=j-W,q=W-(j-m)+(C-m),C=q-Y,m=q-C,X[1]=q-(C+m)+(m-Y),H=j+C,m=H-j,X[2]=j-(H-m)+(C-m),X[3]=H;let sn=ot(on,st,4,X,ht);W=b*_,w=$*b,R=w-(w-b),I=b-R,w=$*_,k=w-(w-_),D=_-k,Q=I*D-(W-R*k-I*k-R*D),Y=v*y,w=$*v,R=w-(w-v),I=v-R,w=$*y,k=w-(w-y),D=y-k,J=I*D-(Y-R*k-I*k-R*D),C=Q-J,m=Q-C,X[0]=Q-(C+m)+(m-J),j=W+C,m=j-W,q=W-(j-m)+(C-m),C=q-Y,m=q-C,X[1]=q-(C+m)+(m-Y),H=j+C,m=H-j,X[2]=j-(H-m)+(C-m),X[3]=H;let un=ot(sn,ht,4,X,ut);return ut[un-1]}function qe(p,t,r,o,u,s){let d=(t-s)*(r-u),b=(p-u)*(o-s),v=d-b,y=Math.abs(d+b);return Math.abs(v)>=vt*y?v:-It(p,t,r,o,u,s,y)}let Lt=(p,t)=>p.x*t.y-p.y*t.x,ce=(p,t)=>p.x*t.x+p.y*t.y,he=(p,t,r)=>{let o=qe(p.x,p.y,t.x,t.y,r.x,r.y);return o>0?-1:o<0?1:0},Ct=p=>Math.sqrt(ce(p,p)),Qe=(p,t,r)=>{let o={x:t.x-p.x,y:t.y-p.y},u={x:r.x-p.x,y:r.y-p.y};return Lt(u,o)/Ct(u)/Ct(o)},Ye=(p,t,r)=>{let o={x:t.x-p.x,y:t.y-p.y},u={x:r.x-p.x,y:r.y-p.y};return ce(u,o)/Ct(u)/Ct(o)},fe=(p,t,r)=>t.y===0?null:{x:p.x+t.x/t.y*(r-p.y),y:r},pe=(p,t,r)=>t.x===0?null:{x:r,y:p.y+t.y/t.x*(r-p.x)},He=(p,t,r,o)=>{if(t.x===0)return pe(r,o,p.x);if(o.x===0)return pe(p,t,r.x);if(t.y===0)return fe(r,o,p.y);if(o.y===0)return fe(p,t,r.y);let u=Lt(t,o);if(u==0)return null;let s={x:r.x-p.x,y:r.y-p.y},d=Lt(s,t)/u,b=Lt(s,o)/u,v=p.x+b*t.x,y=r.x+d*o.x,_=p.y+b*t.y,m=r.y+d*o.y,w=(v+y)/2,R=(_+m)/2;return{x:w,y:R}};class Z{static compare(t,r){let o=Z.comparePoints(t.point,r.point);return o!==0?o:(t.point!==r.point&&t.link(r),t.isLeft!==r.isLeft?t.isLeft?1:-1:ft.compare(t.segment,r.segment))}static comparePoints(t,r){return t.x<r.x?-1:t.x>r.x?1:t.y<r.y?-1:t.y>r.y?1:0}constructor(t,r){t.events===void 0?t.events=[this]:t.events.push(this),this.point=t,this.isLeft=r}link(t){if(t.point===this.point)throw new Error(\"Tried to link already linked events\");let r=t.point.events;for(let o=0,u=r.length;o<u;o++){let s=r[o];this.point.events.push(s),s.point=this.point}this.checkForConsuming()}checkForConsuming(){let t=this.point.events.length;for(let r=0;r<t;r++){let o=this.point.events[r];if(o.segment.consumedBy===void 0)for(let u=r+1;u<t;u++){let s=this.point.events[u];s.consumedBy===void 0&&o.otherSE.point.events===s.otherSE.point.events&&o.segment.consume(s.segment)}}}getAvailableLinkedEvents(){let t=[];for(let r=0,o=this.point.events.length;r<o;r++){let u=this.point.events[r];u!==this&&!u.segment.ringOut&&u.segment.isInResult()&&t.push(u)}return t}getLeftmostComparator(t){let r=new Map,o=u=>{let s=u.otherSE;r.set(u,{sine:Qe(this.point,t.point,s.point),cosine:Ye(this.point,t.point,s.point)})};return(u,s)=>{r.has(u)||o(u),r.has(s)||o(s);let{sine:d,cosine:b}=r.get(u),{sine:v,cosine:y}=r.get(s);return d>=0&&v>=0?b<y?1:b>y?-1:0:d<0&&v<0?b<y?-1:b>y?1:0:v<d?-1:v>d?1:0}}}let Ze=0;class ft{static compare(t,r){let o=t.leftSE.point.x,u=r.leftSE.point.x,s=t.rightSE.point.x,d=r.rightSE.point.x;if(d<o)return 1;if(s<u)return-1;let b=t.leftSE.point.y,v=r.leftSE.point.y,y=t.rightSE.point.y,_=r.rightSE.point.y;if(o<u){if(v<b&&v<y)return 1;if(v>b&&v>y)return-1;let m=t.comparePoint(r.leftSE.point);if(m<0)return 1;if(m>0)return-1;let w=r.comparePoint(t.rightSE.point);return w!==0?w:-1}if(o>u){if(b<v&&b<_)return-1;if(b>v&&b>_)return 1;let m=r.comparePoint(t.leftSE.point);if(m!==0)return m;let w=t.comparePoint(r.rightSE.point);return w<0?1:w>0?-1:1}if(b<v)return-1;if(b>v)return 1;if(s<d){let m=r.comparePoint(t.rightSE.point);if(m!==0)return m}if(s>d){let m=t.comparePoint(r.rightSE.point);if(m<0)return 1;if(m>0)return-1}if(s!==d){let m=y-b,w=s-o,R=_-v,I=d-u;if(m>w&&R<I)return 1;if(m<w&&R>I)return-1}return s>d?1:s<d||y<_?-1:y>_?1:t.id<r.id?-1:t.id>r.id?1:0}constructor(t,r,o,u){this.id=++Ze,this.leftSE=t,t.segment=this,t.otherSE=r,this.rightSE=r,r.segment=this,r.otherSE=t,this.rings=o,this.windings=u}static fromRing(t,r,o){let u,s,d,b=Z.comparePoints(t,r);if(b<0)u=t,s=r,d=1;else if(b>0)u=r,s=t,d=-1;else throw new Error(`Tried to create degenerate segment at [${t.x}, ${t.y}]`);let v=new Z(u,!0),y=new Z(s,!1);return new ft(v,y,[o],[d])}replaceRightSE(t){this.rightSE=t,this.rightSE.segment=this,this.rightSE.otherSE=this.leftSE,this.leftSE.otherSE=this.rightSE}bbox(){let t=this.leftSE.point.y,r=this.rightSE.point.y;return{ll:{x:this.leftSE.point.x,y:t<r?t:r},ur:{x:this.rightSE.point.x,y:t>r?t:r}}}vector(){return{x:this.rightSE.point.x-this.leftSE.point.x,y:this.rightSE.point.y-this.leftSE.point.y}}isAnEndpoint(t){return t.x===this.leftSE.point.x&&t.y===this.leftSE.point.y||t.x===this.rightSE.point.x&&t.y===this.rightSE.point.y}comparePoint(t){if(this.isAnEndpoint(t))return 0;let r=this.leftSE.point,o=this.rightSE.point,u=this.vector();if(r.x===o.x)return t.x===r.x?0:t.x<r.x?1:-1;let s=(t.y-r.y)/u.y,d=r.x+s*u.x;if(t.x===d)return 0;let b=(t.x-r.x)/u.x,v=r.y+b*u.y;return t.y===v?0:t.y<v?-1:1}getIntersection(t){let r=this.bbox(),o=t.bbox(),u=T(r,o);if(u===null)return null;let s=this.leftSE.point,d=this.rightSE.point,b=t.leftSE.point,v=t.rightSE.point,y=A(r,b)&&this.comparePoint(b)===0,_=A(o,s)&&t.comparePoint(s)===0,m=A(r,v)&&this.comparePoint(v)===0,w=A(o,d)&&t.comparePoint(d)===0;if(_&&y)return w&&!m?d:!w&&m?v:null;if(_)return m&&s.x===v.x&&s.y===v.y?null:s;if(y)return w&&d.x===b.x&&d.y===b.y?null:b;if(w&&m)return null;if(w)return d;if(m)return v;let R=He(s,this.vector(),b,t.vector());return R===null||!A(u,R)?null:O.round(R.x,R.y)}split(t){let r=[],o=t.events!==void 0,u=new Z(t,!0),s=new Z(t,!1),d=this.rightSE;this.replaceRightSE(s),r.push(s),r.push(u);let b=new ft(u,d,this.rings.slice(),this.windings.slice());return Z.comparePoints(b.leftSE.point,b.rightSE.point)>0&&b.swapEvents(),Z.comparePoints(this.leftSE.point,this.rightSE.point)>0&&this.swapEvents(),o&&(u.checkForConsuming(),s.checkForConsuming()),r}swapEvents(){let t=this.rightSE;this.rightSE=this.leftSE,this.leftSE=t,this.leftSE.isLeft=!0,this.rightSE.isLeft=!1;for(let r=0,o=this.windings.length;r<o;r++)this.windings[r]*=-1}consume(t){let r=this,o=t;for(;r.consumedBy;)r=r.consumedBy;for(;o.consumedBy;)o=o.consumedBy;let u=ft.compare(r,o);if(u!==0){if(u>0){let s=r;r=o,o=s}if(r.prev===o){let s=r;r=o,o=s}for(let s=0,d=o.rings.length;s<d;s++){let b=o.rings[s],v=o.windings[s],y=r.rings.indexOf(b);y===-1?(r.rings.push(b),r.windings.push(v)):r.windings[y]+=v}o.rings=null,o.windings=null,o.consumedBy=r,o.leftSE.consumedBy=r.leftSE,o.rightSE.consumedBy=r.rightSE}}prevInResult(){return this._prevInResult!==void 0?this._prevInResult:(this.prev?this.prev.isInResult()?this._prevInResult=this.prev:this._prevInResult=this.prev.prevInResult():this._prevInResult=null,this._prevInResult)}beforeState(){if(this._beforeState!==void 0)return this._beforeState;if(!this.prev)this._beforeState={rings:[],windings:[],multiPolys:[]};else{let t=this.prev.consumedBy||this.prev;this._beforeState=t.afterState()}return this._beforeState}afterState(){if(this._afterState!==void 0)return this._afterState;let t=this.beforeState();this._afterState={rings:t.rings.slice(0),windings:t.windings.slice(0),multiPolys:[]};let r=this._afterState.rings,o=this._afterState.windings,u=this._afterState.multiPolys;for(let b=0,v=this.rings.length;b<v;b++){let y=this.rings[b],_=this.windings[b],m=r.indexOf(y);m===-1?(r.push(y),o.push(_)):o[m]+=_}let s=[],d=[];for(let b=0,v=r.length;b<v;b++){if(o[b]===0)continue;let y=r[b],_=y.poly;if(d.indexOf(_)===-1)if(y.isExterior)s.push(_);else{d.indexOf(_)===-1&&d.push(_);let m=s.indexOf(y.poly);m!==-1&&s.splice(m,1)}}for(let b=0,v=s.length;b<v;b++){let y=s[b].multiPoly;u.indexOf(y)===-1&&u.push(y)}return this._afterState}isInResult(){if(this.consumedBy)return!1;if(this._isInResult!==void 0)return this._isInResult;let t=this.beforeState().multiPolys,r=this.afterState().multiPolys;switch(K.type){case\"union\":{let o=t.length===0,u=r.length===0;this._isInResult=o!==u;break}case\"intersection\":{let o,u;t.length<r.length?(o=t.length,u=r.length):(o=r.length,u=t.length),this._isInResult=u===K.numMultiPolys&&o<u;break}case\"xor\":{let o=Math.abs(t.length-r.length);this._isInResult=o%2===1;break}case\"difference\":{let o=u=>u.length===1&&u[0].isSubject;this._isInResult=o(t)!==o(r);break}default:throw new Error(`Unrecognized operation type found ${K.type}`)}return this._isInResult}}class me{constructor(t,r,o){if(!Array.isArray(t)||t.length===0)throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");if(this.poly=r,this.isExterior=o,this.segments=[],typeof t[0][0]!=\"number\"||typeof t[0][1]!=\"number\")throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");let u=O.round(t[0][0],t[0][1]);this.bbox={ll:{x:u.x,y:u.y},ur:{x:u.x,y:u.y}};let s=u;for(let d=1,b=t.length;d<b;d++){if(typeof t[d][0]!=\"number\"||typeof t[d][1]!=\"number\")throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");let v=O.round(t[d][0],t[d][1]);v.x===s.x&&v.y===s.y||(this.segments.push(ft.fromRing(s,v,this)),v.x<this.bbox.ll.x&&(this.bbox.ll.x=v.x),v.y<this.bbox.ll.y&&(this.bbox.ll.y=v.y),v.x>this.bbox.ur.x&&(this.bbox.ur.x=v.x),v.y>this.bbox.ur.y&&(this.bbox.ur.y=v.y),s=v)}(u.x!==s.x||u.y!==s.y)&&this.segments.push(ft.fromRing(s,u,this))}getSweepEvents(){let t=[];for(let r=0,o=this.segments.length;r<o;r++){let u=this.segments[r];t.push(u.leftSE),t.push(u.rightSE)}return t}}class Je{constructor(t,r){if(!Array.isArray(t))throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");this.exteriorRing=new me(t[0],this,!0),this.bbox={ll:{x:this.exteriorRing.bbox.ll.x,y:this.exteriorRing.bbox.ll.y},ur:{x:this.exteriorRing.bbox.ur.x,y:this.exteriorRing.bbox.ur.y}},this.interiorRings=[];for(let o=1,u=t.length;o<u;o++){let s=new me(t[o],this,!1);s.bbox.ll.x<this.bbox.ll.x&&(this.bbox.ll.x=s.bbox.ll.x),s.bbox.ll.y<this.bbox.ll.y&&(this.bbox.ll.y=s.bbox.ll.y),s.bbox.ur.x>this.bbox.ur.x&&(this.bbox.ur.x=s.bbox.ur.x),s.bbox.ur.y>this.bbox.ur.y&&(this.bbox.ur.y=s.bbox.ur.y),this.interiorRings.push(s)}this.multiPoly=r}getSweepEvents(){let t=this.exteriorRing.getSweepEvents();for(let r=0,o=this.interiorRings.length;r<o;r++){let u=this.interiorRings[r].getSweepEvents();for(let s=0,d=u.length;s<d;s++)t.push(u[s])}return t}}class be{constructor(t,r){if(!Array.isArray(t))throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");try{typeof t[0][0][0]==\"number\"&&(t=[t])}catch{}this.polys=[],this.bbox={ll:{x:Number.POSITIVE_INFINITY,y:Number.POSITIVE_INFINITY},ur:{x:Number.NEGATIVE_INFINITY,y:Number.NEGATIVE_INFINITY}};for(let o=0,u=t.length;o<u;o++){let s=new Je(t[o],this);s.bbox.ll.x<this.bbox.ll.x&&(this.bbox.ll.x=s.bbox.ll.x),s.bbox.ll.y<this.bbox.ll.y&&(this.bbox.ll.y=s.bbox.ll.y),s.bbox.ur.x>this.bbox.ur.x&&(this.bbox.ur.x=s.bbox.ur.x),s.bbox.ur.y>this.bbox.ur.y&&(this.bbox.ur.y=s.bbox.ur.y),this.polys.push(s)}this.isSubject=r}getSweepEvents(){let t=[];for(let r=0,o=this.polys.length;r<o;r++){let u=this.polys[r].getSweepEvents();for(let s=0,d=u.length;s<d;s++)t.push(u[s])}return t}}class zt{static factory(t){let r=[];for(let o=0,u=t.length;o<u;o++){let s=t[o];if(!s.isInResult()||s.ringOut)continue;let d=null,b=s.leftSE,v=s.rightSE,y=[b],_=b.point,m=[];for(;d=b,b=v,y.push(b),b.point!==_;)for(;;){let w=b.getAvailableLinkedEvents();if(w.length===0){let k=y[0].point,D=y[y.length-1].point;throw new Error(`Unable to complete output ring starting at [${k.x}, ${k.y}]. Last matching segment found ends at [${D.x}, ${D.y}].`)}if(w.length===1){v=w[0].otherSE;break}let R=null;for(let k=0,D=m.length;k<D;k++)if(m[k].point===b.point){R=k;break}if(R!==null){let k=m.splice(R)[0],D=y.splice(k.index);D.unshift(D[0].otherSE),r.push(new zt(D.reverse()));continue}m.push({index:y.length,point:b.point});let I=b.getLeftmostComparator(d);v=w.sort(I)[0].otherSE;break}r.push(new zt(y))}return r}constructor(t){this.events=t;for(let r=0,o=t.length;r<o;r++)t[r].segment.ringOut=this;this.poly=null}getGeom(){let t=this.events[0].point,r=[t];for(let y=1,_=this.events.length-1;y<_;y++){let m=this.events[y].point,w=this.events[y+1].point;he(m,t,w)!==0&&(r.push(m),t=m)}if(r.length===1)return null;let o=r[0],u=r[1];he(o,t,u)===0&&r.shift(),r.push(r[0]);let s=this.isExteriorRing()?1:-1,d=this.isExteriorRing()?0:r.length-1,b=this.isExteriorRing()?r.length:-1,v=[];for(let y=d;y!=b;y+=s)v.push([r[y].x,r[y].y]);return v}isExteriorRing(){if(this._isExteriorRing===void 0){let t=this.enclosingRing();this._isExteriorRing=t?!t.isExteriorRing():!0}return this._isExteriorRing}enclosingRing(){return this._enclosingRing===void 0&&(this._enclosingRing=this._calcEnclosingRing()),this._enclosingRing}_calcEnclosingRing(){let t=this.events[0];for(let u=1,s=this.events.length;u<s;u++){let d=this.events[u];Z.compare(t,d)>0&&(t=d)}let r=t.segment.prevInResult(),o=r?r.prevInResult():null;for(;;){if(!r)return null;if(!o)return r.ringOut;if(o.ringOut!==r.ringOut)return o.ringOut.enclosingRing()!==r.ringOut?r.ringOut:r.ringOut.enclosingRing();r=o.prevInResult(),o=r?r.prevInResult():null}}}class ge{constructor(t){this.exteriorRing=t,t.poly=this,this.interiorRings=[]}addInterior(t){this.interiorRings.push(t),t.poly=this}getGeom(){let t=[this.exteriorRing.getGeom()];if(t[0]===null)return null;for(let r=0,o=this.interiorRings.length;r<o;r++){let u=this.interiorRings[r].getGeom();u!==null&&t.push(u)}return t}}class Ke{constructor(t){this.rings=t,this.polys=this._composePolys(t)}getGeom(){let t=[];for(let r=0,o=this.polys.length;r<o;r++){let u=this.polys[r].getGeom();u!==null&&t.push(u)}return t}_composePolys(t){let r=[];for(let o=0,u=t.length;o<u;o++){let s=t[o];if(!s.poly)if(s.isExteriorRing())r.push(new ge(s));else{let d=s.enclosingRing();d.poly||r.push(new ge(d)),d.poly.addInterior(s)}}return r}}class tn{constructor(t){let r=arguments.length>1&&arguments[1]!==void 0?arguments[1]:ft.compare;this.queue=t,this.tree=new g(r),this.segments=[]}process(t){let r=t.segment,o=[];if(t.consumedBy)return t.isLeft?this.queue.remove(t.otherSE):this.tree.remove(r),o;let u=t.isLeft?this.tree.add(r):this.tree.find(r);if(!u)throw new Error(`Unable to find segment #${r.id} [${r.leftSE.point.x}, ${r.leftSE.point.y}] -> [${r.rightSE.point.x}, ${r.rightSE.point.y}] in SweepLine tree.`);let s=u,d=u,b,v;for(;b===void 0;)s=this.tree.prev(s),s===null?b=null:s.key.consumedBy===void 0&&(b=s.key);for(;v===void 0;)d=this.tree.next(d),d===null?v=null:d.key.consumedBy===void 0&&(v=d.key);if(t.isLeft){let y=null;if(b){let m=b.getIntersection(r);if(m!==null&&(r.isAnEndpoint(m)||(y=m),!b.isAnEndpoint(m))){let w=this._splitSafely(b,m);for(let R=0,I=w.length;R<I;R++)o.push(w[R])}}let _=null;if(v){let m=v.getIntersection(r);if(m!==null&&(r.isAnEndpoint(m)||(_=m),!v.isAnEndpoint(m))){let w=this._splitSafely(v,m);for(let R=0,I=w.length;R<I;R++)o.push(w[R])}}if(y!==null||_!==null){let m=null;y===null?m=_:_===null?m=y:m=Z.comparePoints(y,_)<=0?y:_,this.queue.remove(r.rightSE),o.push(r.rightSE);let w=r.split(m);for(let R=0,I=w.length;R<I;R++)o.push(w[R])}o.length>0?(this.tree.remove(r),o.push(t)):(this.segments.push(r),r.prev=b)}else{if(b&&v){let y=b.getIntersection(v);if(y!==null){if(!b.isAnEndpoint(y)){let _=this._splitSafely(b,y);for(let m=0,w=_.length;m<w;m++)o.push(_[m])}if(!v.isAnEndpoint(y)){let _=this._splitSafely(v,y);for(let m=0,w=_.length;m<w;m++)o.push(_[m])}}}this.tree.remove(r)}return o}_splitSafely(t,r){this.tree.remove(t);let o=t.rightSE;this.queue.remove(o);let u=t.split(r);return u.push(o),t.consumedBy===void 0&&this.tree.add(t),u}}let de=typeof process<\"u\"&&process.env.POLYGON_CLIPPING_MAX_QUEUE_SIZE||1e6,en=typeof process<\"u\"&&process.env.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS||1e6;class nn{run(t,r,o){K.type=t,O.reset();let u=[new be(r,!0)];for(let m=0,w=o.length;m<w;m++)u.push(new be(o[m],!1));if(K.numMultiPolys=u.length,K.type===\"difference\"){let m=u[0],w=1;for(;w<u.length;)T(u[w].bbox,m.bbox)!==null?w++:u.splice(w,1)}if(K.type===\"intersection\")for(let m=0,w=u.length;m<w;m++){let R=u[m];for(let I=m+1,k=u.length;I<k;I++)if(T(R.bbox,u[I].bbox)===null)return[]}let s=new g(Z.compare);for(let m=0,w=u.length;m<w;m++){let R=u[m].getSweepEvents();for(let I=0,k=R.length;I<k;I++)if(s.insert(R[I]),s.size>de)throw new Error(\"Infinite loop when putting segment endpoints in a priority queue (queue size too big).\")}let d=new tn(s),b=s.size,v=s.pop();for(;v;){let m=v.key;if(s.size===b){let R=m.segment;throw new Error(`Unable to pop() ${m.isLeft?\"left\":\"right\"} SweepEvent [${m.point.x}, ${m.point.y}] from segment #${R.id} [${R.leftSE.point.x}, ${R.leftSE.point.y}] -> [${R.rightSE.point.x}, ${R.rightSE.point.y}] from queue.`)}if(s.size>de)throw new Error(\"Infinite loop when passing sweep line over endpoints (queue size too big).\");if(d.segments.length>en)throw new Error(\"Infinite loop when passing sweep line over endpoints (too many sweep line segments).\");let w=d.process(m);for(let R=0,I=w.length;R<I;R++){let k=w[R];k.consumedBy===void 0&&s.insert(k)}b=s.size,v=s.pop()}O.reset();let y=zt.factory(d.segments);return new Ke(y).getGeom()}}let K=new nn;var rn={union:function(p){for(var t=arguments.length,r=new Array(t>1?t-1:0),o=1;o<t;o++)r[o-1]=arguments[o];return K.run(\"union\",p,r)},intersection:function(p){for(var t=arguments.length,r=new Array(t>1?t-1:0),o=1;o<t;o++)r[o-1]=arguments[o];return K.run(\"intersection\",p,r)},xor:function(p){for(var t=arguments.length,r=new Array(t>1?t-1:0),o=1;o<t;o++)r[o-1]=arguments[o];return K.run(\"xor\",p,r)},difference:function(p){for(var t=arguments.length,r=new Array(t>1?t-1:0),o=1;o<t;o++)r[o-1]=arguments[o];return K.run(\"difference\",p,r)}};return rn}))});var gn={M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7,Z:0};function dn(i){let e=[],n=/([MmLlHhVvCcSsQqTtAaZz])|([+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][+-]?\\d+)?)|([\\s,]+)/y,l=0;for(;l<i.length;){n.lastIndex=l;let a=n.exec(i);if(!a||(l=n.lastIndex,a[1]?e.push(a[1]):a[2]!==void 0&&e.push(Number(a[2])),e.length>1e5*8))return null}return e}function xn(i,e,n,l,a,c,h){if(e===0||n===0||i[0]===h[0]&&i[1]===h[1])return[{t:\"L\",p:h}];e=Math.abs(e),n=Math.abs(n);let f=l*Math.PI/180,g=Math.cos(f),x=Math.sin(f),M=(i[0]-h[0])/2,E=(i[1]-h[1])/2,P=g*M+x*E,B=-x*M+g*E,S=P*P/(e*e)+B*B/(n*n);if(S>1){let U=Math.sqrt(S);e*=U,n*=U}let A=e*e*n*n-e*e*B*B-n*n*P*P,T=e*e*B*B+n*n*P*P,N=(a===c?-1:1)*Math.sqrt(Math.max(0,A/T)),F=N*e*B/n,z=-N*n*P/e,G=g*F-x*z+(i[0]+h[0])/2,L=x*F+g*z+(i[1]+h[1])/2,O=(U,st,ht,ut)=>Math.atan2(U*ut-st*ht,U*ht+st*ut),V=O(1,0,(P-F)/e,(B-z)/n),$=O((P-F)/e,(B-z)/n,(-P-F)/e,(-B-z)/n);!c&&$>0?$-=2*Math.PI:c&&$<0&&($+=2*Math.PI);let at=Math.max(1,Math.ceil(Math.abs($)/(Math.PI/2)-1e-9)),ot=$/at,Mt=4/3*Math.tan(ot/4),ct=[],vt=V,Tt=U=>[G+e*Math.cos(U)*g-n*Math.sin(U)*x,L+e*Math.cos(U)*x+n*Math.sin(U)*g],Ft=U=>[-e*Math.sin(U)*g-n*Math.cos(U)*x,-e*Math.sin(U)*x+n*Math.cos(U)*g];for(let U=0;U<at;U++){let st=vt+ot,ht=Tt(vt),ut=U===at-1?h:Tt(st),X=Ft(vt),It=Ft(st);ct.push({t:\"C\",c1:[ht[0]+Mt*X[0],ht[1]+Mt*X[1]],c2:[ut[0]-Mt*It[0],ut[1]-Mt*It[1]],p:ut}),vt=st}return ct}function Ot(i){if(typeof i!=\"string\"||i.length>2e6)return null;let e=dn(i);if(!e)return null;let n=[],l=0,a=\"\",c=[0,0],h=[0,0],f=null,g=null,x=()=>{let M=e[l++];if(typeof M!=\"number\")throw new Error(\"nombre attendu\");return M};try{for(;l<e.length;){let M=e[l];if(typeof M==\"string\"){if(a=M,l++,a===\"Z\"||a===\"z\"){n.push({t:\"Z\"}),c=h,f=g=null;continue}}else if(!a||a===\"Z\"||a===\"z\")return null;let E=a.toUpperCase(),P=a!==E;if(gn[E]===void 0)return null;let S=P?c[0]:0,A=P?c[1]:0;if(n.length===0&&E!==\"M\")return null;let T=null,N=null;if(E===\"M\"){let F=[x()+S,x()+A];n.push({t:\"M\",p:F}),c=h=F,a=P?\"l\":\"L\"}else if(E===\"L\"){let F=[x()+S,x()+A];n.push({t:\"L\",p:F}),c=F}else if(E===\"H\"){let F=[x()+S,c[1]];n.push({t:\"L\",p:F}),c=F}else if(E===\"V\"){let F=[c[0],x()+A];n.push({t:\"L\",p:F}),c=F}else if(E===\"C\"){let F=[x()+S,x()+A],z=[x()+S,x()+A],G=[x()+S,x()+A];n.push({t:\"C\",c1:F,c2:z,p:G}),c=G,T=z}else if(E===\"S\"){let F=f?[2*c[0]-f[0],2*c[1]-f[1]]:c,z=[x()+S,x()+A],G=[x()+S,x()+A];n.push({t:\"C\",c1:F,c2:z,p:G}),c=G,T=z}else if(E===\"Q\"){let F=[x()+S,x()+A],z=[x()+S,x()+A];n.push({t:\"Q\",c:F,p:z}),c=z,N=F}else if(E===\"T\"){let F=g?[2*c[0]-g[0],2*c[1]-g[1]]:c,z=[x()+S,x()+A];n.push({t:\"Q\",c:F,p:z}),c=z,N=F}else if(E===\"A\"){let F=x(),z=x(),G=x(),L=x()!==0,O=x()!==0,V=[x()+S,x()+A];n.push(...xn(c,F,z,G,L,O,V)),c=V}if(f=T,g=N,n.length>1e5)return null}}catch{return null}return n}var ye=(i,e,n)=>[i[0]+(e[0]-i[0])*n,i[1]+(e[1]-i[1])*n];function Yt(i,e=.25){let n=[],l=null,a=[0,0],c=[0,0],h=()=>{l&&l.length&&n.push({ring:l,closed:!1}),l=null};for(let f of i)if(f.t===\"M\")h(),l=[f.p],a=c=f.p;else if(f.t===\"Z\")l&&(n.push({ring:l,closed:!0}),l=null),a=c;else{if(l||(l=[a]),f.t===\"L\")l.push(f.p);else{let[g,x,M,E]=f.t===\"Q\"?[a,ye(a,f.c,.6666666666666666),ye(f.p,f.c,.6666666666666666),f.p]:[a,f.c1,f.c2,f.p],P=Math.max(Math.hypot(x[0]-g[0]-(E[0]-g[0])/3,x[1]-g[1]-(E[1]-g[1])/3),Math.hypot(M[0]-g[0]-2*(E[0]-g[0])/3,M[1]-g[1]-2*(E[1]-g[1])/3)),B=Math.min(64,Math.max(2,Math.ceil(Math.sqrt(P/Math.max(e,1e-6))*1.6)+1));for(let S=1;S<=B;S++){let A=S/B,T=1-A;l.push([T*T*T*g[0]+3*T*T*A*x[0]+3*T*A*A*M[0]+A*A*A*E[0],T*T*T*g[1]+3*T*T*A*x[1]+3*T*A*A*M[1]+A*A*A*E[1]])}}a=f.p}return h(),n}var Et=[\"normal\",\"multiply\",\"screen\",\"overlay\",\"darken\",\"lighten\",\"color-dodge\",\"color-burn\",\"hard-light\",\"soft-light\",\"difference\",\"exclusion\",\"hue\",\"saturation\",\"color\",\"luminosity\"];function Ht(i){return i===\"normal\"?\"source-over\":i}var Me={size:24,hardness:.7,opacity:1,spacing:.12,color:\"#000000\",tool:\"paint\",smoothing:.5,pressure:!0,tip:\"\",angle:0,angleFollow:!1,angleJitter:0,sizeJitter:0,scatter:0,roundness:1,tremble:0,blend:\"normal\"};var yn=(i,e,n)=>Math.max(e,Math.min(n,i));function ve(i,e){return Math.max(1,i.size*(i.pressure?.2+.8*yn(e,0,1):1))}var Nt=class{constructor(){this.last=null;this.carry=0}reset(){this.last=null,this.carry=0}walk(e,n,l=2e3){let a=[];if(!this.last)return this.last={...e},a.push({...e,a:e.a??0}),a;let c=this.last,h=e.x-c.x,f=e.y-c.y,g=Math.hypot(h,f);if(g===0)return a;let x=Math.atan2(f,h),M=0,E=this.carry;for(;;){let P=c.p+(e.p-c.p)*M,S=Math.max(.5,ve(n,P)*n.spacing)-E,A=g*(1-M);if(S>A){this.carry=E+A;break}if(M+=S/g,E=0,a.push({x:c.x+h*M,y:c.y+f*M,p:c.p+(e.p-c.p)*M,a:x}),a.length>=l){this.carry=0;break}}return this.last={...e},a}};function we(i){let e=i>>>0;return()=>{e=e+1831565813>>>0;let n=e;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}function Se(i,e,n){let l=ve(e,i.p),a=e.sizeJitter>0?1-e.sizeJitter*n():(n(),1),c=Math.max(.5,l*a),h=i.x,f=i.y,g=n()*Math.PI*2,x=Math.sqrt(n());e.scatter>0&&(h+=Math.cos(g)*x*e.scatter*l,f+=Math.sin(g)*x*e.scatter*l);let M=(n()*2-1)*e.angleJitter,E=(e.angle+M)*Math.PI/180+(e.angleFollow?i.a??0:0);return{x:h,y:f,size:c,rot:E,squash:e.roundness}}var Rt=new Map;function Pt(i){if(Rt.has(i))return Rt.get(i)??null;Rt.size>64&&Rt.clear();let e=null,n=Ot(i);if(n){let l=1/0,a=1/0,c=-1/0,h=-1/0;for(let{ring:g}of Yt(n,.05))for(let[x,M]of g)x<l&&(l=x),x>c&&(c=x),M<a&&(a=M),M>h&&(h=M);let f=Math.max(c-l,h-a);Number.isFinite(f)&&f>1e-9&&(e={d:i,cx:(l+c)/2,cy:(a+h)/2,k:1/f})}return Rt.set(i,e),e}function Ee(i,e,n,l,a,c,h,f=1){i.save(),i.translate(l,a),h&&i.rotate(h);let g=c*n.k;i.scale(g*f,g),i.translate(-n.cx,-n.cy),i.fill(e,\"nonzero\"),i.restore()}function Mn(i){let e=1/0,n=1/0,l=-1/0,a=-1/0;for(let[c,h]of i)c<e&&(e=c),c>l&&(l=c),h<n&&(n=h),h>a&&(a=h);return Number.isFinite(e)?{x:e,y:n,w:l-e,h:a-n}:{x:0,y:0,w:0,h:0}}function Dt(i){let e=[];for(let n of i)n[0]&&e.push(...n[0]);return Mn(e)}var dt=(i,e)=>i.x<=e.x+e.w&&i.x+i.w>=e.x&&i.y<=e.y+e.h&&i.y+i.h>=e.y;function Re(i,e=1e-9){let n=[];for(let l of i){let a=n[n.length-1];(!a||Math.abs(a[0]-l[0])>e||Math.abs(a[1]-l[1])>e)&&n.push(l)}for(;n.length>1&&Math.abs(n[0][0]-n[n.length-1][0])<=e&&Math.abs(n[0][1]-n[n.length-1][1])<=e;)n.pop();return n}var Pe=100;function vn(i){return{...Me,...i,size:Pe,tool:\"paint\",smoothing:0}}var Zt=class{constructor(e,n){this.walker=new Nt;this.k=Pe/Math.max(e.size,1e-300),this.b=vn(e),this.r=we(n)}feed(e,n,l){let a=this.k;return this.walker.walk({x:e*a,y:n*a,p:l},this.b,4e3).map(c=>{let h=Se(c,this.b,this.r);return{x:h.x/a,y:h.y/a,size:h.size/a,rot:h.rot,squash:h.squash}})}};function Ae(i,e,n){let l=new Zt(i,e),a=[];for(let c=0;c<n.length;c+=3)for(let h of l.feed(n[c],n[c+1],n[c+2]))a.push(h);return a}var At=bn(_e(),1);var wn=i=>[...i,i[0]],Be=i=>i.map(e=>e.map(wn)),Sn=i=>i.map(e=>e.map(n=>Re(n))).filter(e=>e.length&&e[0].length>=3);function _t(i,e,...n){if(!e.length&&i!==\"union\")return i===\"xor\"?n.reduce((h,f)=>h.length?_t(\"union\",h,f):f,[]):[];let l=Be(e),a=n.filter(h=>h.length).map(Be);if(!a.length)return i===\"intersect\"&&n.length?[]:e;let c=i===\"union\"?At.default.union:i===\"intersect\"?At.default.intersection:i===\"difference\"?At.default.difference:At.default.xor;return Sn(c(l,...a))}var En=(i,e)=>({x:i.x-e,y:i.y-e,w:i.w+2*e,h:i.h+2*e});function Gt(i,e,n=0){let l=n?En(e,n):e;if(!i.length)return i;let a=Dt(i);if(a.x>=l.x&&a.y>=l.y&&a.x+a.w<=l.x+l.w&&a.y+a.h<=l.y+l.h)return i;if(!dt(a,l))return[];let c=[[[[l.x,l.y],[l.x+l.w,l.y],[l.x+l.w,l.y+l.h],[l.x,l.y+l.h]]]];return _t(\"intersect\",i,c)}var hr=Math.PI/12;function Bt(i,e,n,l,a){let c=e-l/2,h=n-a/2,f=Math.cos(i.rotation),g=Math.sin(i.rotation);return[i.x+(c*f+h*g)/i.zoom,i.y+(-c*g+h*f)/i.zoom]}function Te(i,e,n,l,a){let c=(e-i.x)*i.zoom,h=(n-i.y)*i.zoom,f=Math.cos(i.rotation),g=Math.sin(i.rotation);return[l/2+c*f-h*g,a/2+c*g+h*f]}function Fe(i,e,n){let l=[Bt(i,0,0,e,n),Bt(i,e,0,e,n),Bt(i,0,n,e,n),Bt(i,e,n,e,n)],a=l.map(g=>g[0]),c=l.map(g=>g[1]),h=Math.min(...a),f=Math.min(...c);return{x:h,y:f,w:Math.max(...a)-h,h:Math.max(...c)-f}}function Le(i,e=\"normal\"){let n=typeof i==\"string\"?i.trim().toLowerCase():\"\";return Et.includes(n)?n:e}function pt(i,e,n,l,a){return Te(i,e,n,l,a)}function xt(i,e,n){return Fe(i,e,n)}var Ie=new WeakMap;function Ce(i){if(!i.curve||i.pts.length<9)return i.pts;let e=Ie.get(i);if(e&&e.pts===i.pts)return e.path;let n=Pn(i.pts,Math.max(i.brush.size/6,1e-300));return Ie.set(i,{pts:i.pts,path:n}),n}function Pn(i,e,n=5e4){let l=i.length/3;if(l<3)return i.slice();let a=h=>{if(h<0)return[2*i[0]-i[3],2*i[1]-i[4],i[2]];if(h>=l){let f=(l-1)*3,g=(l-2)*3;return[2*i[f]-i[g],2*i[f+1]-i[g+1],i[f+2]]}return[i[h*3],i[h*3+1],i[h*3+2]]},c=[i[0],i[1],i[2]];for(let h=0;h<l-1;h++){let f=An(a(h-1),a(h),a(h+1),a(h+2)),g=Math.hypot(i[h*3+3]-i[h*3],i[h*3+4]-i[h*3+1]),x=Math.max(1,Math.min(400,Math.ceil(g/e)));for(let M=1;M<=x;M++){if(c.length/3>=n)return c;let[E,P,B]=f(M/x);c.push(E,P,B)}}return c}function An(i,e,n,l){let a=(M,E)=>Math.max(1e-12,Math.sqrt(Math.hypot(E[0]-M[0],E[1]-M[1]))),h=0+a(i,e),f=h+a(e,n),g=f+a(n,l),x=(M,E,P,B,S)=>{let A=(S-P)/(B-P);return[M[0]+(E[0]-M[0])*A,M[1]+(E[1]-M[1])*A]};return M=>{let E=h+(f-h)*M,P=x(i,e,0,h,E),B=x(e,n,h,f,E),S=x(n,l,f,g,E),A=x(P,B,0,f,E),T=x(B,S,h,g,E),N=x(A,T,h,f,E);return[N[0],N[1],e[2]+(n[2]-e[2])*M]}}function Ne(){return typeof document<\"u\"?document.createElement(\"canvas\"):new OffscreenCanvas(1,1)}var De=i=>i.getContext(\"2d\"),Vt=new Map,Ut=new Map,ze=new WeakMap;function _n(i,e){i.fillStyle=\"#000\",i.fillStyle=e;let n=String(i.fillStyle),l=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(n);if(l)return`rgba(${parseInt(l[1],16)},${parseInt(l[2],16)},${parseInt(l[3],16)},0)`;let a=/^rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/.exec(n);return a?`rgba(${a[1]},${a[2]},${a[3]},0)`:\"rgba(0,0,0,0)\"}function Bn(i,e,n){let l=Math.max(8,Math.min(256,2**Math.ceil(Math.log2(Math.max(2,i))))),a=`${l}|${e.toFixed(2)}|${n}`,c=Vt.get(a);if(c)return c;Vt.size>96&&Vt.clear();let h=Ne();h.width=h.height=l;let f=De(h);if(f){let g=l/2,x=f.createRadialGradient(g,g,0,g,g,g);x.addColorStop(0,n),x.addColorStop(Math.min(.999,Math.max(0,e)),n),x.addColorStop(1,_n(f,n)),f.fillStyle=x,f.fillRect(0,0,l,l)}return Vt.set(a,h),h}var mt=1;function kn(i,e,n,l=1){let{ctx:a,view:c,w:h,h:f}=i,[g,x]=pt(c,n.x,n.y,h,f),M=n.size*c.zoom,E=n.rot+(c.rotation||0),P=e.opacity*l;if(M<mt&&(P*=(M/mt)**2,M=mt),P<1/512||g<-M-2||x<-M-2||g>h+M+2||x>f+M+2)return;a.globalAlpha=Math.min(1,P);let B=e.tip?Pt(e.tip):null;if(B){let S=Ut.get(e.tip);S||(Ut.size>32&&Ut.clear(),Ut.set(e.tip,S=new Path2D(e.tip))),a.fillStyle=e.color,Ee(a,S,B,g,x,M,E,n.squash)}else{let S=Bn(M,e.hardness,e.color);a.save(),a.translate(g,x),E&&a.rotate(E),a.drawImage(S,-M*n.squash/2,-M/2,M*n.squash,M),a.restore()}a.globalAlpha=1}function Ge(i){let e=ze.get(i);return e||ze.set(i,e=Ae(i.brush,i.seed,Ce(i))),e}function Ve(i){return Ht(Le(i))}var $t=new Map;var ee=i=>i>=.999?\"#000\":`rgba(0,0,0,${Math.max(0,Math.min(1,i)).toFixed(4)})`;function Tn(i,e){let n=2**Math.ceil(Math.log2(Math.max(16,e[2]))),l=2**Math.ceil(Math.log2(Math.max(16,e[3]))),c=n*l>1<<21?-1:n*65536+l,h=$t.get(c);(!h||h.width!==n||h.height!==l)&&(!h&&$t.size>24&&$t.clear(),h||$t.set(c,h=Ne()),h.width=n,h.height=l);let f=De(h);if(!f)return null;f.setTransform(1,0,0,1,0,0),f.globalAlpha=1,f.globalCompositeOperation=\"source-over\",f.clearRect(0,0,e[2],e[3]);let g=i.ctx.getTransform();return f.setTransform(g.a,g.b,g.c,g.d,g.e-e[0],g.f-e[1]),{ctx:f,w:i.w,h:i.h,view:i.view}}function Fn(i,e,n,l,a,c){let{ctx:h}=i;h.save(),h.setTransform(1,0,0,1,0,0),h.globalAlpha=Math.max(0,Math.min(1,l)),h.globalCompositeOperation=c?\"destination-out\":Ve(a),h.drawImage(e,0,0,n[2],n[3],n[0],n[1],n[2],n[3]),h.restore()}function ne(i,e){let{view:n,w:l,h:a,ctx:c}=i,h=(e.brush.size||0)*(.25+.5*(e.brush.sizeJitter||0)),f={x:e.bbox.x-h,y:e.bbox.y-h,w:e.bbox.w+2*h,h:e.bbox.h+2*h},g=1/0,x=1/0,M=-1/0,E=-1/0;for(let[V,$]of[[f.x,f.y],[f.x+f.w,f.y],[f.x,f.y+f.h],[f.x+f.w,f.y+f.h]]){let[at,ot]=pt(n,V,$,l,a);g=Math.min(g,at),x=Math.min(x,ot),M=Math.max(M,at),E=Math.max(E,ot)}let P=typeof c.getTransform==\"function\"?c.getTransform():null,B=P&&Number.isFinite(P.a)?P.a:1,S=P&&Number.isFinite(P.d)?P.d:1,A=P&&Number.isFinite(P.e)?P.e:0,T=P&&Number.isFinite(P.f)?P.f:0,N=c.canvas?.width??1/0,F=c.canvas?.height??1/0,z=Math.max(0,Math.floor(g*B+A-2)),G=Math.max(0,Math.floor(x*S+T-2)),L=Math.min(N,Math.ceil(M*B+A+2)),O=Math.min(F,Math.ceil(E*S+T+2));return L>z&&O>G?[z,G,L-z,O-G]:null}function Ue(i,e){let n=ie(e,i.view.zoom);if(n.kind===\"flat\"||n.kind===\"mask\")return te(i,e);if(n.kind===\"direct\"){let c=n.blend&&n.blend!==\"normal\";c&&(i.ctx.save(),i.ctx.globalCompositeOperation=Ve(n.blend)),te(i,n.stampAlpha===e.brush.opacity?e:{...e,brush:{...e.brush,opacity:n.stampAlpha}}),c&&i.ctx.restore();return}let l=ne(i,e);if(!l)return;let a=Tn(i,l);a&&(te(a,{...e,brush:{...e.brush,opacity:1}}),Fn(i,a.ctx.canvas,l,n.alpha,n.blend,n.erase))}function te(i,e){if(e.flat){for(let n of e.flat)Oe(i,n.shape,n.color,n.blend?Ht(n.blend):\"source-over\",!n.blend&&n.rgba[3]>=.999);return}if(e.mask)return Oe(i,e.mask,ee(e.brush.opacity),\"destination-out\");re(e,i.view.zoom,(n,l)=>kn(i,e.brush,n,l))}function re(i,e,n){let l=Ge(i);if(l.length>2&&i.brush.size*e<$e&&!(i.brush.scatter>0)){let a=.5/e,c=l[0].x,h=l[0].y,f=0,g=Math.max(.001,Math.min(1,i.brush.opacity));for(let x=0;x<l.length;x++){let M=l[x];f++,!(x>0&&x<l.length-1&&Math.hypot(M.x-c,M.y-h)<a)&&(n(M,f>1?(1-(1-g)**f)/g:1),c=M.x,h=M.y,f=0)}return}for(let a of l)n(a,1)}function ie(i,e){let n=i.brush.opacity,l=i.brush.blend;if(i.flat)return{kind:\"flat\"};if(i.mask)return{kind:\"mask\"};if(!i.erase&&(!l||l===\"normal\")&&n>=.999)return{kind:\"direct\",stampAlpha:n,blend:void 0};if(!i.erase&&Ge(i).length===1)return{kind:\"direct\",stampAlpha:n,blend:l};let a=i.brush.size*e;if(!i.erase&&a<$e&&!(i.brush.scatter>0)){let c=Math.max(1,Math.max(a,mt)/Math.max(.5,(i.brush.spacing||.1)*a));return{kind:\"direct\",stampAlpha:1-Math.pow(1-Math.min(.999,n),1/c),blend:l}}return{kind:\"group\",alpha:n,blend:l,erase:!!i.erase}}var $e=3;function Oe(i,e,n,l,a=!1){let{ctx:c,view:h,w:f,h:g}=i,x=e;try{x=Gt(e,xt(h,f,g),2/h.zoom)}catch{}let M=new Path2D;for(let E of x)for(let P of E)if(!(P.length<3)){for(let B=0;B<P.length;B++){let[S,A]=pt(h,P[B][0],P[B][1],f,g);B?M.lineTo(S,A):M.moveTo(S,A)}M.closePath()}c.save(),c.globalAlpha=1,c.globalCompositeOperation=l,c.fillStyle=n,c.fill(M,\"evenodd\"),a&&(c.strokeStyle=n,c.lineWidth=.9,c.lineJoin=\"round\",c.stroke(M)),c.restore()}var yt=10,In=`#version 300 es\nlayout(location=0) in vec2 corner;\nlayout(location=1) in vec4 a0; // x, y, taille, rotation\nlayout(location=2) in vec2 a1; // aplatissement, duret\\xE9\nlayout(location=3) in vec4 col;\nuniform vec2 size;\nout vec2 loc; out vec2 half_; out float hard; out vec4 color;\nvoid main() {\n  half_ = vec2(a0.z * a1.x, a0.z) * 0.5;\n  vec2 l = corner * (half_ * 2.0 + 2.0);\n  loc = l;\n  hard = a1.y; color = col;\n  float c = cos(a0.w), s = sin(a0.w);\n  vec2 p = a0.xy + vec2(l.x * c - l.y * s, l.x * s + l.y * c);\n  gl_Position = vec4(p.x / size.x * 2.0 - 1.0, 1.0 - p.y / size.y * 2.0, 0.0, 1.0);\n}`,Ln=`#version 300 es\nprecision highp float;\nin vec2 loc; in vec2 half_; in float hard; in vec4 color;\nuniform sampler2D tip; uniform bool useTip;\nout vec4 o;\nvoid main() {\n  float a;\n  if (useTip) {\n    vec2 uv = loc / (half_ * 2.0) + 0.5;\n    a = (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) ? 0.0 : texture(tip, uv).a;\n  } else {\n    vec2 q = loc / max(half_, vec2(1e-4));\n    float d = length(q);\n    float r = min(half_.x, half_.y);\n    if (hard < 0.0) a = max(0.0, 1.0 - d);              // c\\xF4ne : empreinte plus petite qu'un pixel\n    else {\n      float w = max(1.0 - hard, 0.75 / max(r, 1e-4));    // rampe du bord, au moins ~0,75 px\n      a = clamp((1.0 - d) / w, 0.0, 1.0);\n    }\n  }\n  a *= color.a;\n  o = vec4(color.rgb * a, a);\n}`,oe=`#version 300 es\nlayout(location=0) in vec2 p;\nuniform vec2 size;\nvoid main() { gl_Position = vec4(p.x / size.x * 2.0 - 1.0, 1.0 - p.y / size.y * 2.0, 0.0, 1.0); }`,Cn=`#version 300 es\nprecision highp float;\nuniform vec4 color; out vec4 o;\nvoid main() { o = color; }`,zn=`#version 300 es\nlayout(location=0) in vec2 p;\nlayout(location=1) in float a;\nuniform vec2 size;\nout float va;\nvoid main() { va = a; gl_Position = vec4(p.x / size.x * 2.0 - 1.0, 1.0 - p.y / size.y * 2.0, 0.0, 1.0); }`,On=`#version 300 es\nprecision highp float;\nin float va; out vec4 o;\nvoid main() { o = vec4(0.0, 0.0, 0.0, va); }`,Nn=`#version 300 es\nprecision highp float;\nuniform sampler2D src; uniform vec2 size; uniform float alpha; out vec4 o;\nvoid main() { o = texture(src, gl_FragCoord.xy / size) * alpha; }`,Dn=`#version 300 es\nprecision highp float;\nuniform sampler2D src; uniform sampler2D dst; uniform vec2 size; uniform float alpha; uniform int mode;\nout vec4 o;\nfloat lum(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }\nvec3 clipColor(vec3 c) {\n  float l = lum(c), n = min(min(c.r, c.g), c.b), x = max(max(c.r, c.g), c.b);\n  if (n < 0.0) c = l + (c - l) * l / max(l - n, 1e-6);\n  if (x > 1.0) c = l + (c - l) * (1.0 - l) / max(x - l, 1e-6);\n  return c;\n}\nvec3 setLum(vec3 c, float l) { return clipColor(c + (l - lum(c))); }\nfloat sat(vec3 c) { return max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b); }\nvec3 setSat(vec3 c, float s) {\n  float mx = max(max(c.r, c.g), c.b), mn = min(min(c.r, c.g), c.b);\n  return mx > mn ? (c - mn) * s / (mx - mn) : vec3(0.0);\n}\nfloat softLight(float b, float s) {\n  float d = b <= 0.25 ? ((16.0 * b - 12.0) * b + 4.0) * b : sqrt(b);\n  return s <= 0.5 ? b - (1.0 - 2.0 * s) * b * (1.0 - b) : b + (2.0 * s - 1.0) * (d - b);\n}\nfloat hardLight(float b, float s) { return s <= 0.5 ? b * 2.0 * s : 1.0 - (1.0 - b) * (1.0 - (2.0 * s - 1.0)); }\nfloat dodge(float b, float s) { return b == 0.0 ? 0.0 : (s >= 1.0 ? 1.0 : min(1.0, b / (1.0 - s))); }\nfloat burn(float b, float s) { return b >= 1.0 ? 1.0 : (s <= 0.0 ? 0.0 : 1.0 - min(1.0, (1.0 - b) / s)); }\nvec3 mix3(vec3 b, vec3 s) {\n  if (mode == 1) return b * s;\n  if (mode == 2) return b + s - b * s;\n  if (mode == 3) return vec3(hardLight(s.r, b.r), hardLight(s.g, b.g), hardLight(s.b, b.b));\n  if (mode == 4) return min(b, s);\n  if (mode == 5) return max(b, s);\n  if (mode == 6) return vec3(dodge(b.r, s.r), dodge(b.g, s.g), dodge(b.b, s.b));\n  if (mode == 7) return vec3(burn(b.r, s.r), burn(b.g, s.g), burn(b.b, s.b));\n  if (mode == 8) return vec3(hardLight(b.r, s.r), hardLight(b.g, s.g), hardLight(b.b, s.b));\n  if (mode == 9) return vec3(softLight(b.r, s.r), softLight(b.g, s.g), softLight(b.b, s.b));\n  if (mode == 10) return abs(b - s);\n  if (mode == 11) return b + s - 2.0 * b * s;\n  if (mode == 12) return setLum(setSat(s, sat(b)), lum(b));\n  if (mode == 13) return setLum(setSat(b, sat(s)), lum(b));\n  if (mode == 14) return setLum(s, lum(b));\n  if (mode == 15) return setLum(b, lum(s));\n  return s;\n}\nvoid main() {\n  vec2 uv = gl_FragCoord.xy / size;\n  vec4 S = texture(src, uv) * alpha, D = texture(dst, uv);\n  float as_ = S.a, ab = D.a;\n  vec3 cs = as_ > 0.0 ? S.rgb / as_ : vec3(0.0), cb = ab > 0.0 ? D.rgb / ab : vec3(0.0);\n  vec3 c = S.rgb * (1.0 - ab) + D.rgb * (1.0 - as_) + as_ * ab * clamp(mix3(cb, cs), 0.0, 1.0);\n  o = vec4(c, as_ + ab * (1.0 - as_));\n}`,Xt=class{constructor(){this.arr=new Float32Array(yt*4096);this.n=0;this.tip=null}},jt=new Map,wt=null;function Wt(i){let e=jt.get(i);if(e)return e;wt||(wt=(typeof document<\"u\"?document.createElement(\"canvas\"):new OffscreenCanvas(1,1)).getContext(\"2d\"));let n=[0,0,0,1];if(wt){wt.fillStyle=\"#000\",wt.fillStyle=i;let l=String(wt.fillStyle),a=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(l);if(a)n=[parseInt(a[1],16)/255,parseInt(a[2],16)/255,parseInt(a[3],16)/255,1];else{let c=/^rgba?\\(([\\d.]+),\\s*([\\d.]+),\\s*([\\d.]+)(?:,\\s*([\\d.]+))?/.exec(l);c&&(n=[+c[1]/255,+c[2]/255,+c[3]/255,c[4]===void 0?1:+c[4]])}}return jt.size>512&&jt.clear(),jt.set(i,n),n}var se=new Map(Et.map((i,e)=>[i,e])),je=-1,Gn=384,ue=(i,e)=>{for(let n=0;n<e.length;n+=4)if(i[0]<e[n]+e[n+2]&&e[n]<i[0]+i[2]&&i[1]<e[n+1]+e[n+3]&&e[n+1]<i[1]+i[3])return!0;return!1},qt=class i{constructor(e,n){this.tips=new Map;this.main=null;this.scratch=null;this.dstCopy=null;this.W=0;this.H=0;this.samples=4;this.msaa=!1;this.bound=void 0;this.toMain=new Xt;this.toScratch=new Xt;this.batch=null;this.beside=[];this.stats={strokes:0,batches:0,switches:0,draws:0,msaa:!1,stamps:0,jsMs:0};this.lost=!1;this.timer=null;this.pendingQuery=null;this.w=0;this.h=0;this.dpr=1;this.gl=e,n.addEventListener?.(\"webglcontextlost\",()=>{this.lost=!0}),this.samples=Math.max(1,Math.min(4,e.getParameter(e.MAX_SAMPLES)));try{this.timer=e.getExtension(\"EXT_disjoint_timer_query_webgl2\")}catch{this.timer=null}this.stampProg=this.prog(In,Ln,[\"size\",\"tip\",\"useTip\"]),this.fillProg=this.prog(oe,Cn,[\"size\",\"color\"]),this.scaleProg=this.prog(zn,On,[\"size\"]),this.copyProg=this.prog(oe,Nn,[\"src\",\"size\",\"alpha\"]),this.blendProg=this.prog(oe,Dn,[\"src\",\"dst\",\"size\",\"alpha\",\"mode\"]),this.quadBuf=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.quadBuf),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,.5]),e.STATIC_DRAW),this.stampVao=e.createVertexArray(),e.bindVertexArray(this.stampVao),e.bindBuffer(e.ARRAY_BUFFER,this.quadBuf),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),this.instBuf=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.instBuf);let l=yt*4;e.enableVertexAttribArray(1),e.vertexAttribPointer(1,4,e.FLOAT,!1,l,0),e.vertexAttribDivisor(1,1),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,2,e.FLOAT,!1,l,16),e.vertexAttribDivisor(2,1),e.enableVertexAttribArray(3),e.vertexAttribPointer(3,4,e.FLOAT,!1,l,24),e.vertexAttribDivisor(3,1),this.fillVao=e.createVertexArray(),e.bindVertexArray(this.fillVao),this.fillBuf=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.fillBuf),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),this.scaleVao=e.createVertexArray(),e.bindVertexArray(this.scaleVao),this.scaleBuf=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.scaleBuf),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,12,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,1,e.FLOAT,!1,12,8),e.bindVertexArray(null)}static create(e){try{let n=e.getContext(\"webgl2\",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1,powerPreference:\"high-performance\"});return n?new i(n,e):null}catch{return null}}prog(e,n,l){let a=this.gl,c=(g,x)=>{let M=a.createShader(g);if(a.shaderSource(M,x),a.compileShader(M),!a.getShaderParameter(M,a.COMPILE_STATUS))throw new Error(a.getShaderInfoLog(M)||\"shader\");return M},h=a.createProgram();if(a.attachShader(h,c(a.VERTEX_SHADER,e)),a.attachShader(h,c(a.FRAGMENT_SHADER,n)),a.linkProgram(h),!a.getProgramParameter(h,a.LINK_STATUS))throw new Error(a.getProgramInfoLog(h)||\"programme\");let f={};for(let g of l)f[g]=a.getUniformLocation(h,g);return{p:h,u:f}}texture(e,n){let l=this.gl,a=l.createTexture();l.bindTexture(l.TEXTURE_2D,a),l.texStorage2D(l.TEXTURE_2D,1,l.RGBA8,e,n);for(let[c,h]of[[l.TEXTURE_MIN_FILTER,l.NEAREST],[l.TEXTURE_MAG_FILTER,l.NEAREST],[l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE],[l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE]])l.texParameteri(l.TEXTURE_2D,c,h);return a}target(e,n,l,a=!0){let c=this.gl,h=this.texture(e,n),f=c.createFramebuffer();c.bindFramebuffer(c.FRAMEBUFFER,f),c.framebufferTexture2D(c.FRAMEBUFFER,c.COLOR_ATTACHMENT0,c.TEXTURE_2D,h,0);let g=[],x=E=>{let P=c.createRenderbuffer();return c.bindRenderbuffer(c.RENDERBUFFER,P),l?c.renderbufferStorageMultisample(c.RENDERBUFFER,this.samples,E,e,n):c.renderbufferStorage(c.RENDERBUFFER,E,e,n),g.push(P),P},M=f;return l&&(M=c.createFramebuffer(),c.bindFramebuffer(c.FRAMEBUFFER,M),c.framebufferRenderbuffer(c.FRAMEBUFFER,c.COLOR_ATTACHMENT0,c.RENDERBUFFER,x(c.RGBA8))),a&&c.framebufferRenderbuffer(c.FRAMEBUFFER,c.DEPTH_STENCIL_ATTACHMENT,c.RENDERBUFFER,x(c.DEPTH24_STENCIL8)),this.bound=void 0,{fb:M,tex:h,texFb:f,rbs:g,own:M===f?[M]:[M,f]}}freeTarget(e){if(!e)return;let n=this.gl;for(let l of e.rbs)n.deleteRenderbuffer(l);for(let l of e.own)n.deleteFramebuffer(l);n.deleteTexture(e.tex)}resize(e,n,l){this.W===e&&this.H===n&&this.msaa===l&&this.main||(this.freeTarget(this.main),this.freeTarget(this.scratch),this.freeTarget(this.dstCopy),this.W=e,this.H=n,this.msaa=l,this.main=this.target(e,n,l),this.scratch=this.target(e,n,l),this.dstCopy=l?null:this.target(e,n,!1,!1))}bind(e){this.bound!==e&&(this.gl.bindFramebuffer(this.gl.FRAMEBUFFER,e),this.bound=e,this.stats.switches++)}blit(e,n,l){let a=this.gl,c=l[0],h=this.H-l[1]-l[3],f=c+l[2],g=h+l[3];a.bindFramebuffer(a.READ_FRAMEBUFFER,e),a.bindFramebuffer(a.DRAW_FRAMEBUFFER,n),a.blitFramebuffer(c,h,f,g,c,h,f,g,a.COLOR_BUFFER_BIT,a.NEAREST),this.bound=void 0,this.stats.switches++}tipTexture(e){let n=this.tips.get(e);if(n)return n;let l=Pt(e);if(!l)return null;let a=256,c=typeof document<\"u\"?Object.assign(document.createElement(\"canvas\"),{width:a,height:a}):new OffscreenCanvas(a,a),h=c.getContext(\"2d\");if(!h)return null;h.translate(a/2,a/2),h.scale(a*l.k,a*l.k),h.translate(-l.cx,-l.cy),h.fillStyle=\"#fff\",h.fill(new Path2D(e),\"nonzero\");let f=this.gl,g=f.createTexture();if(f.bindTexture(f.TEXTURE_2D,g),f.pixelStorei(f.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),f.texImage2D(f.TEXTURE_2D,0,f.RGBA,f.RGBA,f.UNSIGNED_BYTE,c),f.generateMipmap(f.TEXTURE_2D),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.LINEAR_MIPMAP_LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_S,f.CLAMP_TO_EDGE),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_T,f.CLAMP_TO_EDGE),this.tips.size>32){for(let x of this.tips.values())f.deleteTexture(x);this.tips.clear()}return this.tips.set(e,g),g}pushStamps(e,n,l,a){let{view:c,w:h,h:f,dpr:g}=this,x=n.brush,M=x.tip&&Pt(x.tip)?x.tip:null;M!==e.tip&&(this.drawStamps(e),e.tip=M);let E=Math.min(.999,Math.max(0,x.hardness)),P=c.rotation||0;re(n,c.zoom,(B,S)=>{let[A,T]=pt(c,B.x,B.y,h,f),N=B.size*c.zoom,F=l*S;if(N<mt&&(F*=(N/mt)**2,N=mt),F<1/512||A<-N-2||T<-N-2||A>h+N+2||T>f+N+2)return;F=Math.min(1,F);let z=N*g,G=E;if(!M&&z<1.5){let V=G*G+(1-G)*(1+2*G)/3;F=Math.min(1,F*z*z*V/(1.5*1.5/3)),z=1.5,G=-1}if(e.n*yt+yt>e.arr.length)if(e.arr.length<yt*262144){let V=new Float32Array(e.arr.length*2);V.set(e.arr),e.arr=V}else this.drawStamps(e);this.stats.stamps++;let L=e.n++*yt,O=e.arr;O[L]=A*g,O[L+1]=T*g,O[L+2]=z,O[L+3]=B.rot+P,O[L+4]=B.squash,O[L+5]=G,O[L+6]=a[0],O[L+7]=a[1],O[L+8]=a[2],O[L+9]=F})}drawStamps(e){if(!e.n)return;let n=this.gl;this.bind(e===this.toMain?this.main.fb:this.scratch.fb),n.useProgram(this.stampProg.p),n.uniform2f(this.stampProg.u.size,this.W,this.H);let l=e.tip?this.tipTexture(e.tip):null;n.uniform1i(this.stampProg.u.useTip,l?1:0),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,l),n.uniform1i(this.stampProg.u.tip,0),n.bindVertexArray(this.stampVao),n.bindBuffer(n.ARRAY_BUFFER,this.instBuf),n.bufferData(n.ARRAY_BUFFER,e.arr.subarray(0,e.n*yt),n.STREAM_DRAW),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE_MINUS_SRC_ALPHA),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,e.n),this.stats.draws++,e.n=0}fillShape(e,n,l){let{view:a,w:c,h,dpr:f}=this,g=e;try{g=Gt(e,xt(a,c,h),2/a.zoom)}catch{}let x=[],M=1/0,E=1/0,P=-1/0,B=-1/0;for(let z of g)for(let G of z){if(G.length<3)continue;let L=G.map(([O,V])=>pt(a,O,V,c,h));for(let[O,V]of L)M=Math.min(M,O),E=Math.min(E,V),P=Math.max(P,O),B=Math.max(B,V);for(let O=2;O<L.length;O++)x.push(L[0][0]*f,L[0][1]*f,L[O-1][0]*f,L[O-1][1]*f,L[O][0]*f,L[O][1]*f)}if(!x.length)return;let S=this.gl;S.useProgram(this.fillProg.p),S.uniform2f(this.fillProg.u.size,this.W,this.H),S.bindVertexArray(this.fillVao),S.bindBuffer(S.ARRAY_BUFFER,this.fillBuf),S.enable(S.STENCIL_TEST),S.stencilMask(255),S.colorMask(!1,!1,!1,!1),S.stencilFunc(S.ALWAYS,0,255),S.stencilOp(S.KEEP,S.KEEP,S.INVERT),S.bufferData(S.ARRAY_BUFFER,new Float32Array(x),S.STREAM_DRAW),S.drawArrays(S.TRIANGLES,0,x.length/2),S.colorMask(!0,!0,!0,!0),S.stencilFunc(S.NOTEQUAL,0,255),S.stencilOp(S.ZERO,S.ZERO,S.ZERO);let A=Math.max(0,M-2)*f,T=Math.max(0,E-2)*f,N=Math.min(c,P+2)*f,F=Math.min(h,B+2)*f;S.bufferData(S.ARRAY_BUFFER,new Float32Array([A,T,N,T,A,F,N,T,N,F,A,F]),S.STREAM_DRAW),S.uniform4f(this.fillProg.u.color,n[0]*n[3],n[1]*n[3],n[2]*n[3],n[3]),S.enable(S.BLEND),l?S.blendFunc(S.ZERO,S.ONE_MINUS_SRC_ALPHA):S.blendFunc(S.ONE,S.ONE_MINUS_SRC_ALPHA),S.drawArrays(S.TRIANGLES,0,6),S.disable(S.STENCIL_TEST),this.stats.draws+=2}zoneTris(e,n){let l=e.length/4,a=n?3:2,c=new Float32Array(l*6*a);for(let h=0,f=0;h<l;h++){let g=e[h*4],x=e[h*4+1],M=g+e[h*4+2],E=x+e[h*4+3],P=n?n[h]:0;for(let[B,S]of[[g,x],[M,x],[g,E],[M,x],[M,E],[g,E]])c[f++]=B,c[f++]=S,n&&(c[f++]=P)}return c}flushAll(){let e=this.batch;if(e){this.batch=null,this.beside=[];let n=this.gl;this.drawStamps(this.toScratch);let l=e.scales;if(l.length){let g=[],x=[];for(let M=0;M<l.length;M+=5)g.push(l[M],l[M+1],l[M+2],l[M+3]),x.push(l[M+4]);this.bind(this.scratch.fb),n.useProgram(this.scaleProg.p),n.uniform2f(this.scaleProg.u.size,this.W,this.H),n.bindVertexArray(this.scaleVao),n.bindBuffer(n.ARRAY_BUFFER,this.scaleBuf),n.bufferData(n.ARRAY_BUFFER,this.zoneTris(g,x),n.STREAM_DRAW),n.enable(n.BLEND),n.blendFunc(n.ZERO,n.SRC_ALPHA),n.drawArrays(n.TRIANGLES,0,g.length/4*6),this.stats.draws++}let a=this.scratch,c=this.main;this.msaa&&this.blit(a.fb,a.texFb,e.box);let h=e.key>0,f=null;if(h){let g=this.msaa?c:this.dstCopy;this.blit(c.fb,g.texFb,e.box),f=g.tex}this.bind(c.fb),n.bindVertexArray(this.fillVao),n.bindBuffer(n.ARRAY_BUFFER,this.fillBuf),n.bufferData(n.ARRAY_BUFFER,this.zoneTris(e.zones),n.STREAM_DRAW),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,a.tex),h?(n.useProgram(this.blendProg.p),n.uniform1i(this.blendProg.u.src,0),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,f),n.uniform1i(this.blendProg.u.dst,1),n.uniform2f(this.blendProg.u.size,this.W,this.H),n.uniform1f(this.blendProg.u.alpha,1),n.uniform1i(this.blendProg.u.mode,e.key),n.disable(n.BLEND)):(n.useProgram(this.copyProg.p),n.uniform1i(this.copyProg.u.src,0),n.uniform2f(this.copyProg.u.size,this.W,this.H),n.uniform1f(this.copyProg.u.alpha,1),n.enable(n.BLEND),e.key===je?n.blendFunc(n.ZERO,n.ONE_MINUS_SRC_ALPHA):n.blendFunc(n.ONE,n.ONE_MINUS_SRC_ALPHA)),n.drawArrays(n.TRIANGLES,0,e.zones.length/4*6),this.stats.draws++}this.drawStamps(this.toMain)}joinBatch(e,n){let l=this.batch;if(l&&(l.key!==e||l.zones.length>=Gn*4||ue(n,l.zones)||ue(n,this.beside))&&this.flushAll(),!this.batch){this.drawStamps(this.toMain),this.bind(this.scratch.fb);let x=this.gl;x.clearColor(0,0,0,0),x.clear(x.COLOR_BUFFER_BIT|x.STENCIL_BUFFER_BIT),this.batch={key:e,zones:[],scales:[],box:[n[0],n[1],n[2],n[3]]},this.stats.batches++}let a=this.batch;a.zones.push(n[0],n[1],n[2],n[3]);let c=Math.min(a.box[0],n[0]),h=Math.min(a.box[1],n[1]),f=Math.max(a.box[0]+a.box[2],n[0]+n[2]),g=Math.max(a.box[1]+a.box[3],n[1]+n[3]);a.box=[c,h,f-c,g-h]}zoneOf(e){let n={canvas:{width:this.W,height:this.H},getTransform:()=>({a:this.dpr,d:this.dpr,e:0,f:0})};return ne({ctx:n,w:this.w,h:this.h,view:this.view},e)}shapeZone(e){let n=1/0,l=1/0,a=-1/0,c=-1/0;for(let E of e)for(let P of E)for(let[B,S]of P){let[A,T]=pt(this.view,B,S,this.w,this.h);n=Math.min(n,A),l=Math.min(l,T),a=Math.max(a,A),c=Math.max(c,T)}let h=this.dpr,f=Math.max(0,Math.floor(n*h-2)),g=Math.max(0,Math.floor(l*h-2)),x=Math.min(this.W,Math.ceil(a*h+2)),M=Math.min(this.H,Math.ceil(c*h+2));return x>f&&M>g?[f,g,x-f,M-g]:null}drawOne(e){this.stats.strokes++;let n=ie(e,this.view.zoom);if(n.kind===\"flat\"){for(let c of e.flat){let h=Wt(c.color);if(!c.blend||c.blend===\"normal\"){this.flushAll(),this.bind(this.main.fb),this.fillShape(c.shape,h,!1);continue}let f=this.shapeZone(c.shape);f&&(this.joinBatch(se.get(c.blend)??0,f),this.drawStamps(this.toScratch),this.bind(this.scratch.fb),this.fillShape(c.shape,h,!1))}return}if(n.kind===\"mask\"){this.flushAll(),this.bind(this.main.fb),this.fillShape(e.mask,Wt(ee(e.brush.opacity)),!0);return}let l=Wt(e.brush.color);if(n.kind===\"direct\"&&(!n.blend||n.blend===\"normal\")){if(this.batch){let c=this.zoneOf(e);if(!c)return;ue(c,this.batch.zones)?this.flushAll():this.beside.push(c[0],c[1],c[2],c[3])}return this.pushStamps(this.toMain,e,n.stampAlpha,l)}let a=this.zoneOf(e);if(a){if(n.kind===\"direct\"){this.joinBatch(se.get(n.blend||\"normal\")??0,a),this.pushStamps(this.toScratch,e,n.stampAlpha,l);return}this.joinBatch(n.erase?je:se.get(n.blend||\"normal\")??0,a),this.pushStamps(this.toScratch,e,1,l),n.alpha<.999&&this.batch.scales.push(a[0],a[1],a[2],a[3],n.alpha)}}async render(e,n,l,a,c,h,f){let g=this.gl,x=Math.max(1,Math.round(l*c)),M=Math.max(1,Math.round(a*c)),E=g.canvas;(E.width!==x||E.height!==M)&&(E.width=x,E.height=M);let P=xt(n,l,a),B=L=>dt(L.bbox,P)&&Math.max(L.bbox.w,L.bbox.h)*n.zoom>=.4,S=e.some(L=>(L.flat||L.mask)&&B(L));this.resize(x,M,S),this.view=n,this.w=l,this.h=a,this.dpr=c,this.toMain.n=0,this.toMain.tip=null,this.toScratch.n=0,this.toScratch.tip=null,this.batch=null,this.beside=[],this.stats={strokes:0,batches:0,switches:0,draws:0,msaa:S,stamps:0,jsMs:0},g.viewport(0,0,x,M),this.bound=void 0,this.bind(this.main.fb);let A=h?Wt(h):null;g.clearColor(A?A[0]*A[3]:0,A?A[1]*A[3]:0,A?A[2]*A[3]:0,A?A[3]:0),g.clearStencil(0),g.clear(g.COLOR_BUFFER_BIT|g.STENCIL_BUFFER_BIT);let T=null;this.timer&&!this.pendingQuery&&(T=g.createQuery(),T&&g.beginQuery(this.timer.TIME_ELAPSED_EXT,T));let N=L=>{!T||!this.timer||(g.endQuery(this.timer.TIME_ELAPSED_EXT),L?this.pendingQuery=T:g.deleteQuery(T),T=null)},z=performance.now(),G=0;for(let L of e)if(B(L)&&(this.drawOne(L),f&&performance.now()-z>25)){if(g.flush(),G+=performance.now()-z,!await f()||this.lost)return N(!1),!1;this.bound=void 0,z=performance.now()}return this.flushAll(),this.blit(this.main.fb,null,[0,0,x,M]),g.bindFramebuffer(g.FRAMEBUFFER,null),this.bound=void 0,N(!0),this.stats.jsMs=G+(performance.now()-z),!this.lost&&!g.isContextLost()}get canTimeGpu(){return!!this.timer}gpuMs(){let e=this.gl,n=this.pendingQuery,l=this.timer;if(!l||!n)return null;if(!e.getQueryParameter(n,e.QUERY_RESULT_AVAILABLE))return;let a=e.getParameter(l.GPU_DISJOINT_EXT),c=e.getQueryParameter(n,e.QUERY_RESULT);return e.deleteQuery(n),this.pendingQuery=null,a?null:c/1e6}};var gt=self,kt=[],ae=-1,Qt=0,bt=null,it=null,le=null;function Xe(i,e,n=0){setTimeout(()=>{let l;try{l=i.gpuMs()}catch{l=null}if(l===void 0&&n<40)return Xe(i,e,n+1);gt.postMessage({gpu:!0,id:e,gpuMs:l??null})},n<5?16:50)}var We=()=>new Promise(i=>setTimeout(i,0));async function Vn(i){let e=performance.now(),n={id:i.id,rev:i.rev,len:i.len,view:i.view,w:i.w,h:i.h,dpr:i.dpr};if(i.rev!==ae||i.len>kt.length){gt.postMessage({...n,error:\"d\\xE9synchronis\\xE9\",ms:0});return}let l=kt.slice(0,i.len);if(i.gl!==!1&&it!==!1)try{if(it||(le=new OffscreenCanvas(1,1),it=qt.create(le)??!1),it){let E=await it.render(l,i.view,i.w,i.h,i.dpr,i.bg,async()=>(await We(),Qt===i.id));if(Qt!==i.id)return;if(E){let P=le.transferToImageBitmap();gt.postMessage({...n,bitmap:P,ms:performance.now()-e,engine:\"gl\",stats:{...it.stats}},[P]),it.canTimeGpu?Xe(it,i.id):gt.postMessage({gpu:!0,id:i.id,gpuMs:null});return}it.lost&&(it=!1)}}catch(E){console.warn(\"sonic-sketch : rendu WebGL indisponible\",E),it=!1}let a=Math.max(1,Math.round(i.w*i.dpr)),c=Math.max(1,Math.round(i.h*i.dpr));bt||(bt=new OffscreenCanvas(a,c)),(bt.width!==a||bt.height!==c)&&(bt.width=a,bt.height=c);let h=bt.getContext(\"2d\");if(!h){gt.postMessage({...n,error:\"pas de contexte 2d\",ms:0});return}h.setTransform(1,0,0,1,0,0),h.clearRect(0,0,a,c),h.setTransform(i.dpr,0,0,i.dpr,0,0),i.bg&&(h.fillStyle=i.bg,h.fillRect(0,0,i.w,i.h));let f={ctx:h,w:i.w,h:i.h,view:i.view},g=xt(i.view,i.w,i.h),x=performance.now();for(let E=0;E<l.length;E++){let P=l[E];if(!(!dt(P.bbox,g)||Math.max(P.bbox.w,P.bbox.h)*i.view.zoom<.4)&&(Ue(f,P),performance.now()-x>25)){if(await We(),Qt!==i.id)return;x=performance.now()}}let M=bt.transferToImageBitmap();gt.postMessage({...n,bitmap:M,ms:performance.now()-e,engine:\"2d\"},[M])}gt.onmessage=i=>{let e=i.data;if(e.type===\"set\"){kt=e.strokes,ae=e.rev;return}if(e.type===\"append\"){e.rev===ae&&(kt=kt.concat(e.strokes));return}Qt=e.id,Vn(e).catch(n=>gt.postMessage({id:e.id,rev:e.rev,len:e.len,view:e.view,w:e.w,h:e.h,dpr:e.dpr,error:n instanceof Error?n.message:String(n),ms:0}))};})();", ja = class e {
	constructor(t, n = !0) {
		this.onReply = t, this.worker = null, this.url = null, this.sent = [], this.rev = 0, this.seq = 0, this.wanted = null, this.onGpu = null, this.gl = !0, this.ok = n && e.supported();
	}
	static supported() {
		return typeof Worker < "u" && typeof OffscreenCanvas < "u" && typeof Blob < "u" && typeof URL?.createObjectURL == "function";
	}
	syncDoc(e) {
		let t = this.sent, n = e.length >= t.length;
		if (n) {
			for (let r = t.length - 1; r >= 0; r--) if (e[r] !== t[r]) {
				n = !1;
				break;
			}
		}
		if (n && e.length === t.length) return {
			rev: this.rev,
			len: t.length
		};
		let r = this.ensure();
		if (!r) return {
			rev: this.rev,
			len: t.length
		};
		try {
			n && t.length ? r.postMessage({
				type: "append",
				rev: this.rev,
				strokes: e.slice(t.length)
			}) : r.postMessage({
				type: "set",
				rev: ++this.rev,
				strokes: e
			});
		} catch {
			return this.fail(), {
				rev: this.rev,
				len: t.length
			};
		}
		return this.sent = e.slice(), {
			rev: this.rev,
			len: e.length
		};
	}
	state(e) {
		let t = this.sent;
		if (e.length < t.length) return null;
		for (let n = t.length - 1; n >= 0; n--) if (e[n] !== t[n]) return null;
		return {
			rev: this.rev,
			len: t.length
		};
	}
	request(e, t, n, r, i, a) {
		if (!this.ok) return !1;
		let { rev: o, len: s } = this.syncDoc(e);
		if (!this.ok) return !1;
		let c = this.wanted;
		if (c && c.rev === o && c.len === s && c.w === n && c.h === r && c.dpr === i && c.gl === this.gl && Ma(c.view, t)) return !0;
		let l = ++this.seq;
		this.wanted = {
			id: l,
			rev: o,
			len: s,
			view: { ...t },
			w: n,
			h: r,
			dpr: i,
			gl: this.gl,
			at: performance.now()
		};
		try {
			this.worker.postMessage({
				type: "render",
				id: l,
				rev: o,
				len: s,
				view: { ...t },
				w: n,
				h: r,
				dpr: i,
				bg: a,
				gl: this.gl
			});
		} catch {
			return this.fail(), !1;
		}
		return !0;
	}
	cancel() {
		this.wanted = null;
	}
	dispose() {
		this.wanted = null, this.stop();
	}
	ensure() {
		if (this.worker) return this.worker;
		if (!this.ok) return null;
		try {
			this.url = URL.createObjectURL(new Blob([Aa], { type: "text/javascript" }));
			let e = new Worker(this.url, { name: "sonic-sketch-layer" });
			return e.onmessage = (e) => {
				if ("gpu" in e.data) {
					this.onGpu?.(e.data.id, e.data.gpuMs);
					return;
				}
				let t = e.data, n = this.wanted;
				!n || t.id !== n.id ? t.bitmap?.close() : (this.wanted = null, t.latency = performance.now() - n.at, t.error === "désynchronisé" && (this.sent = [], t.bitmap?.close()), this.onReply(t));
			}, e.onerror = (e) => {
				e.preventDefault?.(), this.fail();
			}, this.worker = e, this.sent = [], e;
		} catch {
			return this.fail(), null;
		}
	}
	fail() {
		let e = this.wanted;
		if (this.ok = !1, this.stop(), e) {
			let { gl: t, at: n, ...r } = e;
			this.onReply({
				...r,
				error: "worker indisponible",
				ms: 0
			});
		}
		this.wanted = null;
	}
	stop() {
		this.worker?.terminate(), this.worker = null, this.url && URL.revokeObjectURL(this.url), this.url = null, this.sent = [], this.rev++;
	}
}, Ma = (e, t) => e.x === t.x && e.y === t.y && e.zoom === t.zoom && e.rotation === t.rotation, Na = /^[A-Za-z_][\w:-]{0,63}$/, Pa = /^[A-Za-z_$][\w$-]{0,63}$/;
function Fa(e) {
	if (typeof e != "string") return [];
	let t = [];
	for (let n of e.split(/\s+/).filter(Boolean)) {
		let e = n.indexOf("."), r = e < 0 ? n : n.slice(0, e), i = e < 0 ? "" : n.slice(e + 1);
		if (!Na.test(r)) continue;
		let a = i ? i.split(",").filter((e) => Pa.test(e)) : null;
		if (a && !a.length) continue;
		let o = t.find((e) => e.dp === r);
		if (o) o.keys = o.keys && a ? [.../* @__PURE__ */ new Set([...o.keys, ...a])] : null;
		else if (t.push({
			dp: r,
			keys: a
		}), t.length >= 16) break;
	}
	return t;
}
function Ia(e, t = 0) {
	if (e === null || typeof e == "string" || typeof e == "boolean") return e;
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (t > 8 || typeof e != "object") return;
	if (Array.isArray(e)) return e.slice(0, 256).map((e) => Ia(e, t + 1)).filter((e) => e !== void 0);
	let n = {};
	for (let [r, i] of Object.entries(e).slice(0, 256)) {
		if (r === "__proto__" || r === "constructor" || r === "prototype") continue;
		let e = Ia(i, t + 1);
		e !== void 0 && (n[r] = e);
	}
	return n;
}
function La(e, t) {
	let n = {};
	for (let r of e) {
		let e = t[r.dp];
		if (!e || typeof e != "object" || Array.isArray(e)) continue;
		let i = e, a = {};
		for (let e of r.keys ?? Object.keys(i).filter((e) => e !== "lastError")) e in i && (a[e] = i[e]);
		let o = Ia(a);
		Object.keys(o).length && (n[r.dp] = o);
	}
	return n;
}
function Ra(e, t) {
	if (!e || typeof e != "object" || Array.isArray(e)) return {};
	try {
		if (JSON.stringify(e).length > 65536) return {};
	} catch {
		return {};
	}
	return La(t, e);
}
function za(e) {
	let t = (e) => e && typeof e == "object" && !Array.isArray(e) ? Object.fromEntries(Object.keys(e).sort().map((n) => [n, t(e[n])])) : Array.isArray(e) ? e.map(t) : e;
	try {
		return JSON.stringify(t(e));
	} catch {
		return "";
	}
}
// src/addons/sketch/select.ts
var Ba = (e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
function Va([e, t, n]) {
	let r = Ba(e), i = Ba(t), a = Ba(n), o = Math.cbrt(.4122214708 * r + .5363325363 * i + .0514459929 * a), s = Math.cbrt(.2119034982 * r + .6806995451 * i + .1073969566 * a), c = Math.cbrt(.0883024619 * r + .2817188376 * i + .6299787005 * a);
	return [
		.2104542553 * o + .793617785 * s - .0040720468 * c,
		1.9779984951 * o - 2.428592205 * s + .4505937099 * c,
		.0259040371 * o + .7827717662 * s - .808675766 * c
	];
}
function Ha(e, t) {
	let n = Va(e), r = Va(t);
	return 100 * Math.hypot(n[0] - r[0], n[1] - r[1], n[2] - r[2], e[3] - t[3]);
}
var Ua = (e, t, n, r) => t >= e.x - r && t <= e.x + e.w + r && n >= e.y - r && n <= e.y + e.h + r, Wa = (e, t, n) => e.x <= t.x + t.w + n && e.x + e.w + n >= t.x && e.y <= t.y + t.h + n && e.y + e.h + n >= t.y;
function Ga(e, t, n, r) {
	for (let i = e.length - 1; i >= 0; i--) {
		let a = e[i];
		if (Ua(a.bbox, t, n, r)) {
			if (a.mask) {
				if (a.brush.opacity >= .999 && Rn(a.mask, t, n, 0)) return null;
			} else if (!a.erase) {
				if (a.flat) {
					let e = a.flat.find((e) => Ua(e.bbox, t, n, 0) && Rn(e.shape, t, n, 0));
					if (e) return e;
					let i = a.flat.find((e) => Ua(e.bbox, t, n, r) && Rn(e.shape, t, n, r));
					if (i) return i;
				} else if (ei(a, t, n, r)) return null;
			}
		}
	}
	return null;
}
function Ka(e) {
	let t = [];
	for (let n of e) n.flat && t.push(...n.flat);
	return t;
}
function qa(e, t, n) {
	if (!Wa(e.bbox, t.bbox, n)) return !1;
	let r = (e, t) => {
		for (let r of e.shape) for (let e of r) for (let [r, i] of e) if (Ua(t.bbox, r, i, n) && Rn(t.shape, r, i, n)) return !0;
		return !1;
	};
	return r(e, t) || r(t, e);
}
function Ja(e, t, n) {
	let r = Math.max(0, n.tolerance), i = (e) => r === 0 ? e.color === t.color && !e.blend == !t.blend : Ha(e.rgba, t.rgba) <= r && !e.blend == !t.blend;
	if (!n.contiguous) return Ka(e).filter((e) => e === t || i(e));
	let a = e.find((e) => e.flat?.includes(t))?.flat ?? [t], o = Math.max(t.bbox.w, t.bbox.h, 1e-300), s = [t], c = /* @__PURE__ */ new Set([t]);
	for (let e = 0; e < s.length; e++) {
		let t = s[e], n = Math.max(t.bbox.w, t.bbox.h, o) * 1e-6;
		for (let e of a) !c.has(e) && i(e) && qa(t, e, n) && (c.add(e), s.push(e));
	}
	return s;
}
function Ya(e) {
	let t = 0, n = 0, r = /* @__PURE__ */ new Set(), i = Infinity, a = Infinity, o = -Infinity, s = -Infinity;
	for (let c of e) t++, n += He(c.shape), r.add(c.color), i = Math.min(i, c.bbox.x), a = Math.min(a, c.bbox.y), o = Math.max(o, c.bbox.x + c.bbox.w), s = Math.max(s, c.bbox.y + c.bbox.h);
	return {
		count: t,
		colors: [...r],
		bbox: t ? {
			x: i,
			y: a,
			w: o - i,
			h: s - a
		} : null,
		area: n
	};
}
// src/shared/algo/contours.ts
var Xa = (e) => Math.round(e * 100) / 100 + 0;
function Za(e, t, n = {}) {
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
		let t = Qa(e.map((t, n) => {
			let r = e[(n + 1) % e.length];
			return [(t[0] + r[0]) / 2, (t[1] + r[1]) / 2];
		}));
		if (t.length < 3) continue;
		let n = eo(t);
		if (Math.abs(n) < S) continue;
		let r = t;
		for (let e = 0; e < C; e++) r = $a(r);
		w.push({
			points: r.map(([e, t]) => [Xa(e * y + b), Xa(t * y + x)]),
			hole: n < 0,
			depth: 0,
			area: Xa(Math.abs(n) * y * y)
		});
	}
	for (let e of w) {
		let t = e.points[0], n = 0;
		for (let r of w) r !== e && r.area > e.area && to(t, r.points) && n++;
		e.depth = n;
	}
	return w.sort((e, t) => e.depth - t.depth || t.area - e.area);
}
function Qa(e) {
	let t = e.length, n = [];
	for (let r = 0; r < t; r++) {
		let i = e[(r - 1 + t) % t], a = e[r], o = e[(r + 1) % t];
		(a[0] - i[0]) * (o[1] - a[1]) - (a[1] - i[1]) * (o[0] - a[0]) !== 0 && n.push(a);
	}
	return n;
}
function $a(e) {
	let t = [], n = e.length;
	for (let r = 0; r < n; r++) {
		let i = e[r], a = e[(r + 1) % n];
		t.push([i[0] * .75 + a[0] * .25, i[1] * .75 + a[1] * .25], [i[0] * .25 + a[0] * .75, i[1] * .25 + a[1] * .75]);
	}
	return t;
}
function eo(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r[0] * i[1] - i[0] * r[1];
	}
	return -t / 2;
}
function to(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
// src/addons/sketch/colormap.ts
var no = (e) => e <= .0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - .055;
function ro([e, t, n], r = 1) {
	let i = (e + .3963377774 * t + .2158037573 * n) ** 3, a = (e - .1055613458 * t - .0638541728 * n) ** 3, o = (e - .0894841775 * t - 1.291485548 * n) ** 3, s = (e) => Math.min(1, Math.max(0, no(e)));
	return [
		s(4.0767416621 * i - 3.3077115913 * a + .2309699292 * o),
		s(-1.2684380046 * i + 2.6097574011 * a - .3413193965 * o),
		s(-.0041960863 * i - .7034186147 * a + 1.707614701 * o),
		r
	];
}
var io = (e, t, n) => [
	e[0] + (t[0] - e[0]) * n,
	e[1] + (t[1] - e[1]) * n,
	e[2] + (t[2] - e[2]) * n
], ao = (e, t) => (e[0] - t[0]) ** 2 + (e[1] - t[1]) ** 2 + (e[2] - t[2]) ** 2;
function oo(e, t, n, r = 1) {
	let i = /* @__PURE__ */ new Map(), a = t.filter((e) => e[3] > 0).map((e) => ({
		c: e,
		lab: Va(e)
	}));
	if (!a.length || !e.length) return i;
	let o = Math.min(1, Math.max(0, r)), s = /* @__PURE__ */ new Map();
	for (let t of e) s.set(t.join(","), t);
	let c = [...s.entries()].map(([e, t]) => ({
		key: e,
		c: t,
		lab: Va(t)
	})), l = [...a].sort((e, t) => e.lab[0] - t.lab[0]), u = Infinity, d = -Infinity;
	for (let e of c) u = Math.min(u, e.lab[0]), d = Math.max(d, e.lab[0]);
	let f = d - u, p = [...c].sort((e, t) => e.lab[0] - t.lab[0]), m = new Map(p.map((e, t) => [e.key, p.length > 1 ? t / (p.length - 1) : .5]));
	for (let e of c) {
		let t, r = null;
		if (n === "nearest") {
			let n = a[0], i = Infinity;
			for (let t of a) {
				let r = ao(e.lab, t.lab);
				r < i && (i = r, n = t);
			}
			t = n.lab, r = n.c;
		} else {
			let i = n === "levels" ? m.get(e.key) : f > 1e-6 ? (e.lab[0] - u) / f : .5;
			if (n === "levels" || l.length === 1) {
				let e = l[Math.min(l.length - 1, Math.round(i * (l.length - 1)))];
				t = e.lab, r = e.c;
			} else {
				let e = i * (l.length - 1), n = Math.min(l.length - 2, Math.floor(e));
				t = io(l[n].lab, l[n + 1].lab, e - n);
			}
		}
		if (o >= 1 && r) {
			i.set(e.key, Vn([
				r[0],
				r[1],
				r[2],
				e.c[3]
			]));
			continue;
		}
		let s = o >= 1 ? t : io(e.lab, t, o);
		i.set(e.key, Vn(ro(s, e.c[3])));
	}
	return i;
}
function so(e, t, n = [], r = 2) {
	let i = r / 100, a = Math.max(1, Math.min(12, Math.round(t) || 1)), o = n.map((e) => Va(e)), s = /* @__PURE__ */ new Map();
	for (let { rgba: t, weight: n } of e) {
		if (!(n > 0) || t[3] < .05) continue;
		let e = Vn([
			t[0],
			t[1],
			t[2],
			1
		]), r = e.join(","), i = s.get(r);
		i ? i.w += n * t[3] : s.set(r, {
			rgba: e,
			w: n * t[3]
		});
	}
	let c = [...s.values()].filter((e) => !o.some((t) => ao(t, Va(e.rgba)) <= i ** 2)).sort((e, t) => t.w - e.w).map((e) => ({
		lab: Va(e.rgba),
		w: e.w,
		best: {
			rgba: e.rgba,
			w: e.w
		}
	}));
	if (!c.length) return [];
	let l = (e, t) => {
		let n = e.w + t.w;
		return {
			lab: io(e.lab, t.lab, t.w / n),
			w: n,
			best: e.w >= t.w ? e.best : t.best
		};
	};
	if (c.length > 96) {
		let e = /* @__PURE__ */ new Map();
		for (let t of c) {
			let n = t.lab.map((e) => Math.floor(e / .03)).join(","), r = e.get(n);
			e.set(n, r ? l(r, t) : t);
		}
		c = [...e.values()].sort((e, t) => t.w - e.w);
	}
	if (c.length > 96) {
		let e = c.slice(0, 96);
		for (let t of c.slice(96)) {
			let n = 0, r = Infinity;
			for (let i = 0; i < e.length; i++) {
				let a = ao(e[i].lab, t.lab);
				a < r && (r = a, n = i);
			}
			e[n] = l(e[n], t);
		}
		c = e;
	}
	for (; c.length > a;) {
		let e = 0, t = 1, n = Infinity;
		for (let r = 0; r < c.length; r++) for (let i = r + 1; i < c.length; i++) {
			let a = c[r], o = c[i], s = a.w * o.w / (a.w + o.w) * ao(a.lab, o.lab);
			s < n && (n = s, e = r, t = i);
		}
		c[e] = l(c[e], c[t]), c.splice(t, 1);
	}
	return c.sort((e, t) => t.w - e.w).map((e) => e.best.rgba);
}
var co = (e) => !e.flat && !e.mask && !e.erase && e.pts.length >= 3, lo = /* @__PURE__ */ new WeakMap();
function uo(e) {
	let t = lo.get(e.brush);
	if (t === void 0) {
		let n = Hn(e.brush.color);
		t = n ? [
			n[0],
			n[1],
			n[2],
			1
		] : null, lo.set(e.brush, t);
	}
	return t;
}
var fo = (e) => [
	e[0],
	e[1],
	e[2],
	1
];
function po(e, t) {
	let [n, r, i] = Va(e), [a, o, s] = Va(t), c = Math.hypot(r, i) - Math.hypot(o, s), l = Math.max(0, (r - o) ** 2 + (i - s) ** 2 - c * c);
	return 100 * Math.sqrt((.5 * (n - a)) ** 2 + c * c + 2.25 * l);
}
var mo = (e, t) => !!t && t[3] > 0 && Ha(fo(e), fo(t)) <= 4, ho = (e) => e.brush.size / 2 * (.4 + .5 * Math.max(0, Math.min(1, e.brush.hardness)));
function go(e, t, n, r, i = 24) {
	let a = [];
	for (let o = e.length - 1; o >= 0 && a.length < i; o--) {
		let i = e[o];
		co(i) && ei(i, t, n, r - i.brush.size / 2 + ho(i)) && a.push(i);
	}
	return a;
}
function _o(e, t) {
	if (!e.length) return null;
	if (!t) return e.find((e) => e.brush.opacity >= .5) ?? e[0];
	let n = e[0], r = Infinity;
	for (let i of e.slice(0, 16)) {
		let e = uo(i);
		if (!e) continue;
		let a = Ha(e, fo(t));
		a < r && (r = a, n = i);
	}
	return n;
}
function vo(e, t, n) {
	let r = ho(e), i = ho(t), a = e.bbox, o = t.bbox;
	if (a.x > o.x + o.w + n || o.x > a.x + a.w + n || a.y > o.y + o.h + n || o.y > a.y + a.h + n) return !1;
	let s = r + i + n, c = ai(e), l = ai(t);
	return yo(c, l, s) || yo(l, c, s);
}
function yo(e, t, n) {
	let r = n * n;
	for (let n = 0; n < e.length; n += 3) {
		let i = e[n], a = e[n + 1];
		if (t.length < 6) {
			if ((i - t[0]) ** 2 + (a - t[1]) ** 2 <= r) return !0;
		} else for (let e = 0; e + 5 < t.length; e += 3) if (bo(i, a, t[e], t[e + 1], t[e + 3], t[e + 4]) <= r) return !0;
	}
	return !1;
}
function bo(e, t, n, r, i, a) {
	let o = i - n, s = a - r, c = o * o + s * s, l = c > 0 ? Math.max(0, Math.min(1, ((e - n) * o + (t - r) * s) / c)) : 0;
	return (e - n - l * o) ** 2 + (t - r - l * s) ** 2;
}
function xo(e, t, n, r) {
	let i = 8 + Math.max(0, r.tolerance || 0), a = mo(t, r.paper), o = (e) => {
		if (!co(e)) return !1;
		let n = uo(e);
		return !!n && po(n, fo(t)) <= i && (a || !mo(n, r.paper));
	}, s = e.filter(o);
	if (!r.contiguous) return s;
	let c = Math.max(0, r.gap ?? 0), l = n.filter(o);
	if (!l.length) return [];
	let u = Infinity, d = Infinity, f = -Infinity, p = -Infinity;
	for (let e of s) u = Math.min(u, e.bbox.x), d = Math.min(d, e.bbox.y), f = Math.max(f, e.bbox.x + e.bbox.w), p = Math.max(p, e.bbox.y + e.bbox.h);
	let m = Math.max((f - u) / 64, 1e-300), h = Math.max((p - d) / 64, 1e-300), g = (e, t, n) => Math.max(0, Math.min(63, Math.floor((e - t) / n))), _ = Array.from({ length: 4096 }, () => []), v = (e, t) => [
		g(e.x - t, u, m),
		g(e.y - t, d, h),
		g(e.x + e.w + t, u, m),
		g(e.y + e.h + t, d, h)
	];
	for (let e of s) {
		let [t, n, r, i] = v(e.bbox, 0);
		for (let a = n; a <= i; a++) for (let n = t; n <= r; n++) _[a * 64 + n].push(e);
	}
	let y = new Set(l), b = [...l];
	for (let e = 0; e < b.length; e++) {
		let t = b[e], [n, r, i, a] = v(t.bbox, c);
		for (let e = r; e <= a; e++) for (let r = n; r <= i; r++) for (let n of _[e * 64 + r]) !y.has(n) && vo(t, n, c) && (y.add(n), b.push(n));
	}
	let x = new Map(e.map((e, t) => [e, t]));
	return b.sort((e, t) => x.get(e) - x.get(t));
}
function So(e, t, n = 256) {
	let r = Math.max(t.w, t.h, 1e-300) / Math.max(8, Math.min(1024, Math.round(n))), i = Math.max(1, Math.ceil(t.w / r)), a = Math.max(1, Math.ceil(t.h / r)), o = new Int32Array(i * a).fill(-1), s = new Int32Array((i + 1) * a);
	for (let e = 0; e < a; e++) for (let t = 0; t <= i; t++) s[e * (i + 1) + t] = t;
	let c = (e, t) => {
		let n = e * (i + 1), r = t;
		for (; s[n + r] !== r;) r = s[n + r];
		for (; s[n + t] !== r;) {
			let e = s[n + t];
			s[n + t] = r, t = e;
		}
		return r;
	}, l = i * a, u = (e, t, n, r) => {
		let a = 0;
		if (t > i - 1 || n < 0) return 0;
		for (let l = c(e, Math.max(0, t)); l <= Math.min(i - 1, n); l = c(e, l)) o[e * i + l] = r, s[e * (i + 1) + l] = l + 1, a++;
		return a;
	}, d = t.x, f = t.y;
	for (let n = e.length - 1; n >= 0 && l > 0; n--) {
		let p = e[n];
		if (p.flat || p.mask || p.pts.length < 3 || p.brush.opacity < .5) continue;
		let m = p.bbox;
		if (m.x > d + t.w || m.y > f + t.h || m.x + m.w < d || m.y + m.h < f) continue;
		let h = p.erase ? -2 : n, g = (p.erase ? p.brush.size / 2 : ho(p)) / r, _ = ai(p), v = 0, y = (e, t, n, r) => {
			let i = Math.max(0, Math.ceil(Math.min(t, r) - g - .5)), o = Math.min(a - 1, Math.floor(Math.max(t, r) + g - .5)), s = n - e, c = r - t, d = s * s + c * c, f = Math.sqrt(d);
			for (let a = i; a <= o; a++) {
				let i = a + .5, o = Infinity, p = -Infinity;
				for (let [a, s] of [[e, t], [n, r]]) {
					let e = g * g - (i - s) ** 2;
					if (e >= 0) {
						let t = Math.sqrt(e);
						o = Math.min(o, a - t), p = Math.max(p, a + t);
					}
				}
				if (f > 1e-9) {
					let n = -Infinity, r = Infinity, a = (e, t, i, a) => {
						if (Math.abs(e) < 1e-12) {
							(t < i || t > a) && (n = Infinity, r = -Infinity);
							return;
						}
						let o = (i - t) / e, s = (a - t) / e;
						n = Math.max(n, Math.min(o, s)), r = Math.min(r, Math.max(o, s));
					};
					a(c, -e * c - (i - t) * s, -g * f, g * f), a(s, -e * s + (i - t) * c, 0, d), n <= r && (o = Math.min(o, n), p = Math.max(p, r));
				}
				if (o > p) continue;
				let m = u(a, Math.ceil(o - .5), Math.floor(p - .5), h);
				v += m, l -= m;
			}
		}, b = (e) => (e - d) / r, x = (e) => (e - f) / r;
		if (_.length < 6) y(b(_[0]), x(_[1]), b(_[0]), x(_[1]));
		else for (let e = 0; e + 5 < _.length; e += 3) y(b(_[e]), x(_[e + 1]), b(_[e + 3]), x(_[e + 4]));
		if (!v) {
			let e = Math.floor(b(_[0])), t = Math.floor(x(_[1]));
			e >= 0 && t >= 0 && e < i && t < a && o[t * i + e] === -1 && (o[t * i + e] = h, s[t * (i + 1) + e] = c(t, e + 1), l--);
		}
	}
	return {
		x: d,
		y: f,
		cell: r,
		w: i,
		h: a,
		owner: o
	};
}
function Co(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.owner) n >= 0 && t.set(n, (t.get(n) ?? 0) + 1);
	return t;
}
function wo(e, t, n = 2) {
	return Za({
		w: e.w,
		h: e.h
	}, (n) => e.owner[n] >= 0 && t(e.owner[n]), {
		smooth: 2,
		minArea: n,
		max: 600
	}).map((t) => t.points.map(([t, n]) => [e.x + t * e.cell, e.y + n * e.cell]));
}
var To = (e) => {
	let [t, n, r] = Va(e);
	return [
		t,
		Math.hypot(n, r),
		Math.atan2(r, n)
	];
};
function Eo([e, t, n], r) {
	let i = (t) => [
		e,
		t * Math.cos(n),
		t * Math.sin(n)
	], a = (e) => {
		let [t, n, r] = i(e), a = [
			(t + .3963377774 * n + .2158037573 * r) ** 3,
			(t - .1055613458 * n - .0638541728 * r) ** 3,
			(t - .0894841775 * n - 1.291485548 * r) ** 3
		], o = 4.0767416621 * a[0] - 3.3077115913 * a[1] + .2309699292 * a[2], s = -1.2684380046 * a[0] + 2.6097574011 * a[1] - .3413193965 * a[2], c = -.0041960863 * a[0] - .7034186147 * a[1] + 1.707614701 * a[2];
		return o >= -1e-4 && o <= 1.0001 && s >= -1e-4 && s <= 1.0001 && c >= -1e-4 && c <= 1.0001;
	}, o = Math.max(0, t);
	if (!a(o)) {
		let e = 0, t = o;
		for (let n = 0; n < 18; n++) {
			let n = (e + t) / 2;
			a(n) ? e = n : t = n;
		}
		o = e;
	}
	return Vn(ro(i(o), r));
}
function Do(e) {
	let t = 0, n = 0, r = 0, i = 0;
	for (let { rgba: a, weight: o } of e) {
		if (!(o > 0)) continue;
		let [e, s, c] = Va(a);
		t += e * o, n += s * o, r += c * o, i += o;
	}
	return i > 0 ? ro([
		t / i,
		n / i,
		r / i
	], 1) : null;
}
var Oo = .02;
function ko(e, t, n) {
	let [r, i, a] = To(t), [o, s, c] = To(n), [l, u, d] = To(e), f = Math.max(0, Math.min(1, l + (o - r)));
	return Eo(i < Oo ? [
		f,
		Math.max(0, u - i + s),
		c
	] : [
		f,
		s / i * u,
		d + (c - a)
	], e[3]);
}
var Ao = (e) => {
	let t = ai(e), n = 0;
	for (let e = 3; e < t.length; e += 3) n += Math.hypot(t[e] - t[e - 3], t[e + 1] - t[e - 2]);
	return (n * e.brush.size + e.brush.size * e.brush.size) * e.brush.opacity;
};
function jo(e, t, n, r = {}) {
	let i = e.filter((e) => t.has(e.id) && co(e)), a = r.ref ?? Do(i.map((e) => ({
		rgba: uo(e) ?? [
			0,
			0,
			0,
			1
		],
		weight: r.weights?.get(e.id) ?? Ao(e)
	})));
	if (!a || !i.length) return {
		strokes: e,
		changed: [],
		ref: a
	};
	let o = /* @__PURE__ */ new Map(), s = [];
	return {
		strokes: e.map((e) => {
			if (!t.has(e.id) || !co(e)) return e;
			let r = uo(e);
			if (!r) return e;
			let i = e.brush.color, c = o.get(i);
			if (c === void 0 && (c = Un(ko(r, a, fo(n))), o.set(i, c)), c === e.brush.color) return e;
			let l = {
				...e,
				brush: {
					...e.brush,
					color: c
				}
			};
			return s.push(l), l;
		}),
		changed: s,
		ref: a
	};
}
// src/addons/sketch/turns.ts
var Mo = .85, No = class {
	constructor(e) {
		this.size = e, this.grid = /* @__PURE__ */ new Map(), this.last = null, this.len = 0, this.start = 0;
		let t = e > 0 ? e : 0;
		this.near2 = (t * Mo) ** 2, this.recent = t * 2, this.cell = t > 0 ? t : 1;
	}
	key(e, t) {
		return e + "," + t;
	}
	add(e, t, n) {
		let r = this.key(Math.floor(e / this.cell), Math.floor(t / this.cell)), i = this.grid.get(r);
		i ? i.push({
			x: e,
			y: t,
			d: n
		}) : this.grid.set(r, [{
			x: e,
			y: t,
			d: n
		}]);
	}
	hits(e, t, n) {
		let r = Math.floor(e / this.cell), i = Math.floor(t / this.cell), a = n - this.recent;
		if (a <= this.start) return !1;
		for (let n = -1; n <= 1; n++) for (let o = -1; o <= 1; o++) {
			let s = this.grid.get(this.key(r + n, i + o));
			if (s) {
				for (let n of s) if (n.d < a && (n.x - e) ** 2 + (n.y - t) ** 2 < this.near2) return !0;
			}
		}
		return !1;
	}
	feed(e, t) {
		if (!(this.size > 0)) return !1;
		let n = this.last;
		if (!n) return this.last = {
			x: e,
			y: t
		}, this.add(e, t, 0), !1;
		let r = Math.hypot(e - n.x, t - n.y);
		if (r <= 0) return !1;
		let i = Math.max(1, Math.ceil(r / (this.size * .5))), a = [], o = !1;
		for (let s = 1; s <= i && !o; s++) {
			let c = s / i, l = n.x + (e - n.x) * c, u = n.y + (t - n.y) * c, d = this.len + r * c;
			this.hits(l, u, d) ? o = !0 : a.push([
				l,
				u,
				d
			]);
		}
		if (o) {
			this.grid.clear(), this.start = this.len, this.add(n.x, n.y, this.len);
			for (let a = 1; a < i; a++) {
				let o = a / i;
				this.add(n.x + (e - n.x) * o, n.y + (t - n.y) * o, this.len + r * o);
			}
		} else for (let [e, t, n] of a.slice(0, -1)) this.add(e, t, n);
		return this.len += r, this.last = {
			x: e,
			y: t
		}, this.add(e, t, this.len), o;
	}
};
function Po(e, t) {
	if (!t.length) return [e];
	let n = [], r = 0;
	for (let i of [...t, e.length / 3 - 1]) i <= r || (n.push(e.slice(r * 3, (i + 1) * 3)), r = i);
	return n;
}
// src/addons/sketch/flatten-inc.ts
function Fo(e, t, n, r = 48) {
	let i = [];
	for (let a = 0; a < r; a++) i.push([e + Math.cos(a / r * Math.PI * 2) * n, t + Math.sin(a / r * Math.PI * 2) * n]);
	return i;
}
var Io = (e, t) => {
	if (!e) return t;
	let n = Math.min(e.x, t.x), r = Math.min(e.y, t.y);
	return {
		x: n,
		y: r,
		w: Math.max(e.x + e.w, t.x + t.w) - n,
		h: Math.max(e.y + e.h, t.y + t.h) - r
	};
}, Lo = class {
	constructor(e, t) {
		this.spec = e, this.pick = t, this.queue = [], this.prev = null, this.target = null, this.regions = [], this.box = null, this.r = 0, this.otol = 0, this.lo = Infinity, this.hi = -Infinity, this.points = 0, this.failed = !1, this.heavy = !1;
	}
	push(e) {
		!this.failed && e.pts.length >= 3 && this.queue.push(e);
	}
	get pending() {
		return this.queue.length;
	}
	step(e, t = !1) {
		let n = t;
		for (; this.queue.length && !this.failed && (n || !e());) n = !1, this.one(this.queue.shift());
	}
	finish() {
		return this.step(() => !1), this.failed || !this.target ? null : {
			...this.target,
			regions: this.regions
		};
	}
	one(e) {
		let t = this.spec;
		try {
			if (t.pressure) {
				for (let t = 2; t < e.pts.length; t += 3) this.lo = Math.min(this.lo, e.pts[t]), this.hi = Math.max(this.hi, e.pts[t]);
				if (this.hi - this.lo > .02) return this.fail();
			}
			if (!this.r && (this.r = t.radius(e.pts), this.otol = t.tolerance(this.r), !(this.r > 0))) return this.fail();
			let n = t.ztol > 0 ? Qr(e.pts, t.ztol, t.ptol) : e.pts;
			this.points += n.length / 3 - (e.joint === "start" ? 0 : 1);
			let r = Ln(n, this.r, this.otol);
			if (!r.length) return;
			let i = r;
			t.multi && e.joint === "pass" ? i = cr("difference", r, [[Fo(n[0], n[1], this.r)]]) : t.multi && e.joint === "chunk" && this.prev && (i = cr("difference", r, this.prev)), this.prev = r, this.box = Io(this.box, We(r));
			let a = this.pick(this.box);
			if (!this.target) this.target = a, this.regions = a.regions;
			else if (a.index !== this.target.index) {
				this.fail();
				return;
			}
			let o = performance.now();
			i.length && (this.regions = br(this.regions, i, t.src, t.alpha, t.mode, this.target.back)), t.budgetMs !== void 0 && performance.now() - o > t.budgetMs && nr(this.regions) > (t.heavyVertices ?? 0) && (this.heavy = !0, this.fail());
		} catch {
			this.fail();
		}
	}
	fail() {
		this.failed = !0, this.queue = [];
	}
}, Ro = 1500, zo = /* @__PURE__ */ new Map();
function Bo(e) {
	zo.set(e.id, e);
}
function Vo(e) {
	zo.delete(e);
}
function Ho(e, t) {
	let n = zo.get(e);
	n && n.dispatch({
		...t,
		t: t.t ?? performance.now()
	});
}
// src/shared/algo/fsm.ts
function Uo(e, t) {
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n) return;
		n = n[e];
	}
	return n;
}
function Wo(e, t) {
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
function Go(e, t) {
	if (!e) return !0;
	for (let [n, r] of Object.entries(e)) if (!Wo(Uo(t, n), r)) return !1;
	return !0;
}
function Ko(e, t, n, r) {
	let i = e && typeof e == "object" ? e : {}, a = i.states ?? {}, o = typeof t == "string" && t ? t : String(i.initial ?? ""), s = typeof n == "string" ? n : n?.type;
	if (typeof s != "string") return o;
	for (let e of [o, "*"]) {
		let t = a[e]?.on?.[s];
		if (t !== void 0) for (let e of Array.isArray(t) ? t : [t]) {
			if (typeof e == "string") return e;
			if (e && typeof e == "object" && typeof e.target == "string" && Go(e.when, r)) return e.target;
		}
	}
	return o;
}
// src/shared/algo/grid.ts
var qo = 65536, Jo = /* @__PURE__ */ new Map(), Yo = 16;
function Xo(e, t) {
	return e == null ? null : typeof e == "string" ? t === "rows" ? [...e] : [e] : Array.isArray(e) ? e.map((e) => typeof e == "number" ? e : String(e)) : typeof e == "number" ? [e] : null;
}
function Zo(e) {
	return JSON.stringify([
		e.walls ?? null,
		e.costs ?? null,
		e.opaque ?? null,
		!!e.diag,
		!!e.cut
	]);
}
function Qo(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function $o(e, t = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("grille : liste de lignes attendue");
	let n = Qo(t), r = typeof e[0] == "string" ? "rows" : "matrix", i = r === "rows" ? e.join("\n") : JSON.stringify(e), a = `${r}|${Zo(n)}|${i}`, o = Jo.get(a);
	if (o) return Jo.delete(a), Jo.set(a, o), o;
	let s = e.length, c = 0;
	for (let t of e) {
		let e = r === "rows" ? String(t).length : Array.isArray(t) ? t.length : 0;
		e > c && (c = e);
	}
	if (!c) throw Error("grille : lignes vides");
	if (c * s > 65536) throw Error(`grille trop grande : ${c}×${s} (${qo} cases au plus)`);
	let l = new Set(Xo(n.walls, r) ?? (r === "rows" ? ["#"] : [1])), u = Xo(n.opaque, r), d = u ? new Set(u) : l, f = n.costs && typeof n.costs == "object" ? n.costs : {}, p = c * s, m = new Int32Array(p), h = new Float32Array(p), g = new Uint8Array(p), _ = [], v = /* @__PURE__ */ new Map(), y = [], b = [], x = Infinity, S = (e) => {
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
	return Jo.set(a, w), Jo.size > Yo && Jo.delete(Jo.keys().next().value), w;
}
function es(e) {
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
function ts(e) {
	if (Array.isArray(e) && e.length && (Array.isArray(e[0]) || e[0] && typeof e[0] == "object")) {
		let t = [];
		for (let n of e) {
			let e = es(n);
			e && t.push(e);
		}
		return t;
	}
	let t = es(e);
	return t ? [t] : [];
}
function ns(e, t, n) {
	return t >= 0 && n >= 0 && t < e.w && n < e.h;
}
var rs = [
	1,
	0,
	-1,
	0
], is = [
	0,
	1,
	0,
	-1
], as = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], os = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function ss(e, t, n) {
	let r = e.w, i = e.h, a = e.cost, o = t % r, s = (t - o) / r, c = e.diag ? 8 : 4;
	for (let t = 0; t < c; t++) {
		let c = o + as[t], l = s + os[t];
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
function cs(e, t, n) {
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
function ls(e, t, n = e.values) {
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
function us(e, t) {
	let n = t % e.w;
	return [n, (t - n) / e.w];
}
// src/shared/algo/ops.ts
function ds(e, t, n = {}) {
	if (!ns(e, t[0], t[1])) return [];
	let r = e.w, i = e.h, a = t[1] * r + t[0], o = n.match === "walkable";
	if (o && e.cost[a] === Infinity) return [];
	let s = e.code[a], c = Math.max(1, Math.min(n.max ?? Infinity, r * i)), l = new Uint8Array(r * i), u = new Int32Array(r * i), d = 0, f = 0;
	u[f++] = a, l[a] = 1;
	let p = n.diag ? 8 : 4;
	for (; d < f && f < c;) {
		let t = u[d++], n = t % r, a = (t - n) / r;
		for (let t = 0; t < p; t++) {
			let d = n + as[t], p = a + os[t];
			if (d < 0 || p < 0 || d >= r || p >= i) continue;
			let m = p * r + d;
			if (!l[m] && !(o ? e.cost[m] === Infinity : e.code[m] !== s) && (l[m] = 1, u[f++] = m, f >= c)) break;
		}
	}
	return Array.from(u.subarray(0, f));
}
function fs(e, t = {}) {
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
		let n = o(t), r = d.get(n), [i, a] = us(e, t);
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
function ps(e, t, n = 4096) {
	let r = e.values.indexOf(t), i = [];
	if (r < 0) return i;
	for (let t = 0; t < e.code.length && i.length < n; t++) e.code[t] === r && i.push(us(e, t));
	return i;
}
function ms(e, t = 3, n = {}) {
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
		if (ns(e, u, d) && e.code[d * e.w + u] === l) continue;
		let f = 1;
		for (; ns(e, c + t * f, i + n * f) && e.code[(i + n * f) * e.w + c + t * f] === l;) f++;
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
function hs(e, t, n = "down") {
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
function gs(e) {
	let t = /^\s*B([0-8]*)\s*\/\s*S([0-8]*)\s*$/i.exec(e), n = Array(9).fill(!1), r = Array(9).fill(!1);
	if (!t) throw Error(`règle d'automate invalide : ${e} (ex. B3/S23)`);
	for (let e of t[1]) n[+e] = !0;
	for (let e of t[2]) r[+e] = !0;
	return {
		born: n,
		survive: r
	};
}
function _s(e, t, n, r, i = !1, a = !1) {
	let o = new Uint8Array(t * n);
	for (let s = 0; s < n; s++) for (let c = 0; c < t; c++) {
		let l = 0;
		for (let r = 0; r < 8; r++) {
			let o = c + as[r], u = s + os[r];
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
function vs(e, t, n = 256) {
	return [Math.max(1, Math.min(n, Math.floor(Number(e) || 0))), Math.max(1, Math.min(n, Math.floor(Number(t) || 0)))];
}
function ys(e, t, n, r = "backtracker") {
	let [i, a] = vs(e, t, 127), o = i * 2 + 1, s = a * 2 + 1, c = new Uint8Array(o * s), l = (e, t) => (2 * t + 1) * o + 2 * e + 1, u = (e, t) => c[l(e, t)] = 1, d = (e, t, n, r) => {
		u(e, t), u(n, r), c[(t + r + 1) * o + (e + n + 1)] = 1;
	}, f = i * a, p = (e) => {
		let t = e % i, n = (e - t) / i, r = [];
		for (let e = 0; e < 4; e++) {
			let o = t + rs[e], s = n + is[e];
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
		Cs(r, n);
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
function bs(e, t, n, r = .45, i = 4, a = "B5678/S45678", o = !0) {
	let [s, c] = vs(e, t), l = new Uint8Array(s * c);
	for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) l[e * s + t] = +(t === 0 || e === 0 || t === s - 1 || e === c - 1 || n.next() < r);
	let u = gs(a);
	for (let e = 0; e < Math.min(20, i); e++) l = _s(l, s, c, u, !1, !0);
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
					let o = n + rs[t], u = a + is[t];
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
function xs(e, t, n, r = {}) {
	let [i, a] = vs(e, t), o = Math.max(3, Math.floor(r.min ?? 4)), s = Math.max(o, Math.floor(r.max ?? 10)), c = Math.max(1, Math.min(8, Math.floor(r.depth ?? 4))), l = new Uint8Array(i * a), u = [], d = (e, t) => {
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
function Ss(e, t, n, r, i = 2e3, a = 20) {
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
function Cs(e, t) {
	for (let n = e.length - 1; n > 0; n--) {
		let r = t.int(n + 1), i = e[n];
		e[n] = e[r], e[r] = i;
	}
	return e;
}
function ws(e, t) {
	let n = 0;
	for (let t of e) t > 0 && (n += t);
	if (!(n > 0)) return -1;
	let r = t.next() * n;
	for (let t = 0; t < e.length; t++) if (e[t] > 0 && (r -= e[t], r < 0)) return t;
	for (let t = e.length - 1; t >= 0; t--) if (e[t] > 0) return t;
	return -1;
}
function Ts(e, t) {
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
var Es = class {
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
}, Ds = 1e5, Os = /* @__PURE__ */ new WeakMap();
function ks(e) {
	if (!e || typeof e != "object") throw Error("graphe : objet attendu");
	let t = Os.get(e);
	if (t) return t;
	let n = [], r = /* @__PURE__ */ new Map(), i = [], a = (e) => {
		let t = String(e), a = r.get(t);
		return a === void 0 && (a = n.length, r.set(t, a), n.push(t), i.push([])), a;
	}, o = 0, s = (e, t, n, r) => {
		let s = n == null ? 1 : Number(n);
		if (!(s >= 0) || !Number.isFinite(s)) return;
		if (++o > 1e5) throw Error(`graphe trop grand (${Ds} arêtes au plus)`);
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
	return Os.set(e, l), l;
}
function As(e, t, n = Infinity, r) {
	let i = e.names.length, a = new Float64Array(i).fill(Infinity), o = new Int32Array(i).fill(-1), s = new Es(64);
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
function js(e, t, n) {
	let r = ks(e), i = r.index.get(String(t)), a = new Set((Array.isArray(n) ? n : [n]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0));
	if (i === void 0 || !a.size) return {
		found: !1,
		path: [],
		cost: null
	};
	let { dist: o, prev: s, end: c } = As(r, [i], Infinity, a);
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
function Ms(e, t, n) {
	let r = ks(e), { dist: i } = As(r, (Array.isArray(t) ? t : [t]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0), n), a = {};
	return i.forEach((e, t) => {
		e !== Infinity && (a[r.names[t]] = e);
	}), a;
}
function Ns(e) {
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
var Ps = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function Fs(e, t) {
	let n = e[0] - t[0], r = e[1] - t[1];
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
function Is(e) {
	return Ps.map(([t, n]) => [e[0] + t, e[1] + n]);
}
function Ls(e, t) {
	let n = -e - t, r = Math.round(e), i = Math.round(t), a = Math.round(n), o = Math.abs(r - e), s = Math.abs(i - t), c = Math.abs(a - n);
	return o > s && o > c ? r = -i - a : s > c && (i = -r - a), [r + 0, i + 0];
}
function Rs(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t)));
	if (n === 0) return [[e[0], e[1]]];
	let r = [], i = [e[0] + Ps[4][0] * n, e[1] + Ps[4][1] * n];
	for (let e = 0; e < 6; e++) for (let t = 0; t < n; t++) r.push(i), i = [i[0] + Ps[e][0], i[1] + Ps[e][1]];
	return r;
}
function zs(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t))), r = [];
	for (let t = 0; t <= n; t++) r.push(...Rs(e, t));
	return r;
}
function Bs(e, t) {
	let n = Fs(e, t), r = [], i = e[0] + 1e-6, a = e[1] + 1e-6, o = t[0] + 1e-6, s = t[1] + 1e-6;
	for (let e = 0; e <= n; e++) {
		let t = n === 0 ? 0 : e / n;
		r.push(Ls(i + (o - i) * t, a + (s - a) * t));
	}
	return r;
}
function Vs(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? [t * 1.5 * r, t * Math.sqrt(3) * (i + r / 2)] : [t * Math.sqrt(3) * (r + i / 2), t * 1.5 * i];
}
function Hs(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? Ls(2 / 3 * r / t, (-r / 3 + Math.sqrt(3) / 3 * i) / t) : Ls((Math.sqrt(3) / 3 * r - i / 3) / t, 2 / 3 * i / t);
}
// src/shared/algo/interp.ts
var Us = 1.70158, Ws = Us * 1.525, Gs = 2.70158, Ks = 2 * Math.PI / 3, qs = 2 * Math.PI / 4.5;
function Js(e) {
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e -= 1.5 / n) * e + .75 : e < 2.5 / n ? t * (e -= 2.25 / n) * e + .9375 : t * (e -= 2.625 / n) * e + .984375;
}
var Ys = {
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
	inBack: (e) => Gs * e ** 3 - Us * e * e,
	outBack: (e) => 1 + Gs * (e - 1) ** 3 + Us * (e - 1) ** 2,
	inOutBack: (e) => e < .5 ? (2 * e) ** 2 * (7.189819 * e - Ws) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (e * 2 - 2) + Ws) + 2) / 2,
	inElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : -(2 ** (10 * e - 10)) * Math.sin((e * 10 - 10.75) * Ks),
	outElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : 2 ** (-10 * e) * Math.sin((e * 10 - .75) * Ks) + 1,
	inOutElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? -(2 ** (20 * e - 10) * Math.sin((20 * e - 11.125) * qs)) / 2 : 2 ** (-20 * e + 10) * Math.sin((20 * e - 11.125) * qs) / 2 + 1,
	inBounce: (e) => 1 - Js(1 - e),
	outBounce: Js,
	inOutBounce: (e) => e < .5 ? (1 - Js(1 - 2 * e)) / 2 : (1 + Js(2 * e - 1)) / 2,
	smoothstep: (e) => e * e * (3 - 2 * e),
	smootherstep: (e) => e * e * e * (e * (e * 6 - 15) + 10)
};
function Xs(e, t) {
	let n = Ys[e];
	if (!n) throw Error(`courbe inconnue : ${e} (${Object.keys(Ys).join(", ")})`);
	return n(Math.min(1, Math.max(0, t)));
}
var Zs = (e, t, n) => e + (t - e) * n;
function Qs(e, t, n, r, i, a = !1) {
	let o = n === t ? 0 : (e - t) / (n - t);
	return a && (o = Math.min(1, Math.max(0, o))), r + (i - r) * o;
}
function $s(e, t, n) {
	let r = Math.abs(n);
	return e < t ? Math.min(t, e + r) : Math.max(t, e - r);
}
function ec(e, t) {
	let n = (t - e) % 360;
	return n > 180 && (n -= 360), n <= -180 && (n += 360), n;
}
var tc = (e, t, n) => e + ec(e, t) * n;
function nc(e, t, n, r, i, a = Infinity) {
	let o = Math.max(1e-4, r), s = 2 / o, c = s * i, l = 1 / (1 + c + .48 * c * c + .235 * c * c * c), u = e - t, d = a * o;
	u = Math.min(d, Math.max(-d, u));
	let f = e - u, p = (n + s * u) * i, m = (n - s * p) * l, h = f + (u + p) * l;
	return t - e > 0 == h > t && (h = t, m = (h - t) / Math.max(i, 1e-6)), {
		value: h,
		velocity: m
	};
}
// src/shared/algo/sight.ts
function rc(e, t, n = 4096) {
	let [r, i] = e, [a, o] = t, s = Math.abs(a - r), c = -Math.abs(o - i), l = r < a ? 1 : -1, u = i < o ? 1 : -1, d = s + c, f = [];
	for (let e = 0; e <= n && (f.push([r, i]), r !== a || i !== o); e++) {
		let e = 2 * d;
		e >= c && (d += c, r += l), e <= s && (d += s, i += u);
	}
	return f;
}
function ic(e, t, n, r = "see") {
	let i = rc(t, n), a = r === "walk" ? i.length : i.length - 1;
	for (let t = 1; t < a; t++) {
		let [n, a] = i[t];
		if (!ns(e, n, a)) return !1;
		let o = a * e.w + n;
		if (r === "see" ? e.opaque[o] : e.cost[o] === Infinity) return !1;
	}
	if (r === "walk" && e.diag && !e.cut) for (let t = 1; t < i.length; t++) {
		let [n, r] = i[t - 1], [a, o] = i[t];
		if (n !== a && r !== o && (e.cost[r * e.w + a] === Infinity || e.cost[o * e.w + n] === Infinity)) return !1;
	}
	return !0;
}
var ac = [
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
function oc(e, t, n) {
	let r = new Uint8Array(e.w * e.h), [i, a] = t;
	if (!ns(e, i, a)) return r;
	r[a * e.w + i] = 1;
	let o = Math.max(0, Math.min(512, n)), s = (o + .5) * (o + .5), c = (t, n) => !ns(e, t, n) || e.opaque[n * e.w + t] === 1, l = (t, n, u, d, f, p, m) => {
		if (n < u) return;
		let h = 0;
		for (let g = t; g <= o; g++) {
			let t = !1;
			for (let _ = -g, v = -g; _ <= 0; _++) {
				let y = (_ - .5) / (v + .5), b = (_ + .5) / (v - .5);
				if (n < b) continue;
				if (u > y) break;
				let x = i + _ * d + v * f, S = a + _ * p + v * m;
				_ * _ + v * v <= s && ns(e, x, S) && (r[S * e.w + x] = 1), t ? c(x, S) ? h = b : (t = !1, n = h) : c(x, S) && g < o && (t = !0, l(g + 1, n, y, d, f, p, m), h = b);
			}
			if (t) break;
		}
	};
	for (let [e, t, n, r] of ac) l(1, 1, 0, e, t, n, r);
	return r;
}
// src/shared/algo/path.ts
var sc = 65536, cc = new Es(1024), lc = /* @__PURE__ */ new Float64Array(), uc = /* @__PURE__ */ new Int32Array(), dc = /* @__PURE__ */ new Uint32Array(), fc = /* @__PURE__ */ new Uint32Array(), pc = 0;
function mc(e) {
	lc.length < e && (lc = new Float64Array(e), uc = new Int32Array(e), dc = new Uint32Array(e), fc = new Uint32Array(e), pc = 0), pc = pc + 1 >>> 0, pc === 0 && (dc.fill(0), fc.fill(0), pc = 1);
}
function hc(e, t, n, r = sc) {
	let { w: i, h: a, diag: o, cut: s } = e, c = i * a, l = {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	};
	if (!t.length || !n.length) return l;
	mc(c);
	let u = lc, d = uc, f = dc, p = fc, m = pc, h = n.map((e) => e % i), g = n.map((e) => (e - e % i) / i), _ = new Set(n), v = e.minCost > 0 ? e.minCost : 1, y = (e) => {
		let t = e % i, n = (e - t) / i, r = Infinity;
		for (let e = 0; e < h.length; e++) {
			let i = Math.abs(t - h[e]), a = Math.abs(n - g[e]), s = o ? i + a + (Math.SQRT2 - 2) * Math.min(i, a) : i + a;
			s < r && (r = s);
		}
		return r * v;
	};
	cc.clear();
	for (let e of t) e < 0 || e >= c || (u[e] = 0, d[e] = -1, f[e] = m, cc.push(e, y(e)));
	let b = 0, x = -1;
	for (; cc.size && b < r;) {
		let t = cc.pop();
		if (p[t] === m) continue;
		if (p[t] = m, b++, _.has(t)) {
			x = t;
			break;
		}
		let n = t % i, r = (t - n) / i, c = u[t], l = o ? 8 : 4;
		for (let o = 0; o < l; o++) {
			let l = n + gc[o], h = r + _c[o];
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
			(f[g] !== m || v < u[g]) && (f[g] = m, u[g] = v, d[g] = t, cc.push(g, v + y(g) * 1.0000001));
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
var gc = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], _c = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function vc(e) {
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
function yc(e, t) {
	return ns(e, t[0], t[1]) ? t[1] * e.w + t[0] : -1;
}
function bc(e, t, n, r = sc) {
	let i = yc(e, t), a = n.map((t) => yc(e, t)).filter((t) => t >= 0 && e.cost[t] !== Infinity);
	return i < 0 ? {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	} : hc(vc(e), [i], a, r);
}
function xc(e, t) {
	if (t.length < 3) return t.slice();
	let n = [t[0]], r = t[0];
	for (let i = 2; i < t.length; i++) ic(e, us(e, r), us(e, t[i]), "walk") || (r = t[i - 1], n.push(r));
	return n.push(t[t.length - 1]), n;
}
function Sc(e, t, n = Infinity) {
	let r = e.w * e.h, i = new Float64Array(r).fill(Infinity), a = new Es(256);
	for (let n of t) {
		let t = yc(e, n);
		t < 0 || e.cost[t] === Infinity || (i[t] = 0, a.push(t, 0));
	}
	for (; a.size;) {
		let t = a.peekPriority(), r = a.pop();
		t > i[r] || ss(e, r, (e, r) => {
			let o = t + r;
			o <= n && o < i[e] && (i[e] = o, a.push(e, o));
		});
	}
	return i;
}
var Cc = /* @__PURE__ */ new Map(), wc = 8;
function Tc(e, t) {
	let n = `${e.key}|${t.map((e) => e.join(",")).join(";")}`, r = Cc.get(n);
	return r ? (Cc.delete(n), Cc.set(n, r), r) : (r = Sc(e, t), Cc.set(n, r), Cc.size > wc && Cc.delete(Cc.keys().next().value), r);
}
function Ec(e, t, n, r = !1) {
	let i = yc(e, n);
	if (i < 0 || !Number.isFinite(t[i]) || !r && t[i] === 0) return n;
	let a = i, o = r ? -t[i] : t[i], s = Infinity;
	return ss(e, i, (e, n) => {
		let c = t[e];
		if (!Number.isFinite(c)) return;
		let l = r ? -c : c;
		(l < o - 1e-9 || a !== i && Math.abs(l - o) <= 1e-9 && n < s) && (a = e, o = l, s = n);
	}), us(e, a);
}
function Dc(e, t, n) {
	let r = Sc(e, [t], n), i = [];
	for (let t = 0; t < r.length; t++) if (r[t] !== Infinity) {
		let [n, a] = us(e, t);
		i.push([
			n,
			a,
			Math.round(r[t] * 1e3) / 1e3
		]);
	}
	return i;
}
// src/shared/algo/rng.ts
var Oc = class {
	constructor(e) {
		this.seed = kc(e);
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
function kc(e) {
	if (typeof e == "string") {
		let t = 2166136261;
		for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
		return t >>> 0;
	}
	let t = Number(e);
	return Number.isFinite(t) ? t >>> 0 : 0;
}
// src/shared/algo/board.ts
var Ac = [
	[1, 0],
	[0, 1],
	[1, 1],
	[1, -1]
];
function jc(e, t, n, r = {}) {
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
	for (let e = 0; e < a; e++) for (let t = 0; t < o; t++) for (let [n, r] of Ac) {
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
function Mc(e, t = e.cells) {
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
function Nc(e, t, n) {
	let r = t[n], i = n % e.w, a = (n - i) / e.w;
	for (let [n, o] of Ac) {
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
function Pc(e, t = e.cells) {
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
function Fc(e, t, n) {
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
var Ic = 1e9;
function Lc(e, t = 12, n = 40) {
	let r = e.cells.slice(), i = performance.now(), a = 0, o = !1, s = /* @__PURE__ */ new Map(), c = (t, l, u, d, f) => {
		if (!(++a & 63) && performance.now() - i > n && (o = !0), o) return 0;
		let p = Pc(e, r);
		if (!p.length) return 0;
		if (l === 0) return Fc(e, r, t);
		let m = l > 2 ? r.join("") + t : "";
		if (m) {
			let e = s.get(m);
			if (e && e.d >= l) return e.v;
		}
		let h = -Infinity;
		for (let n of p) {
			r[n] = t;
			let i = Nc(e, r, n) ? Ic - f : -c(3 - t, l - 1, -d, -u, f + 1);
			if (r[n] = 0, o) return 0;
			if (i > h && (h = i), i > u && (u = i), u >= d) break;
		}
		return m && s.size < 2e5 && s.set(m, {
			d: l,
			v: h
		}), h;
	}, l = Pc(e, r);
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
		let n = Nc(e, r, t);
		if (r[t] = 0, n) return {
			move: t,
			score: Ic,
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
function Rc(e, t, n = 3e3, r = 40) {
	let i = Pc(e), a = (t, n, r, i, a) => ({
		move: t,
		parent: n,
		kids: [],
		untried: a ? [] : Pc(e, i),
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
			n = i, l[n.move] = n.who, Nc(e, l, n.move) && (r = n.who);
		}
		if (!r && n.untried.length) {
			let i = t.int(n.untried.length), o = n.untried[i];
			n.untried[i] = n.untried[n.untried.length - 1], n.untried.pop();
			let s = 3 - n.who;
			l[o] = s;
			let c = Nc(e, l, o), u = a(o, n, s, l, c);
			n.kids.push(u), n = u, c && (r = s);
		}
		let i = 3 - n.who;
		if (!r) {
			if (e.gravity) for (; !r;) {
				let n = Pc(e, l);
				if (!n.length) break;
				let a = n[t.int(n.length)];
				l[a] = i, Nc(e, l, a) && (r = i), i = 3 - i;
			}
			else {
				let n = 0;
				for (let e = 0; e < l.length; e++) l[e] || (u[n++] = e);
				for (; !r && n;) {
					let a = t.int(n), o = u[a];
					u[a] = u[--n], l[o] = i, Nc(e, l, o) && (r = i), i = 3 - i;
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
function zc(e, t, n, r, i = 0, a = "euclid") {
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
function Bc(e) {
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
function Vc(e) {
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
function Hc(e, t) {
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
var Uc = [
	1,
	0,
	-1,
	0
], Wc = [
	0,
	1,
	0,
	-1
];
function Gc(e, t, n, r, i = {}) {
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
			let c = t + Uc[r], u = e + Wc[r];
			i.wrapSample && (c = (c + o) % o, u = (u + a) % a), u < 0 || u >= a || c < 0 || c >= s[u].length || (f[r][n] |= 1 << l.get(s[u][c]));
		}
	}
	let p = d === 32 ? 4294967295 : (1 << d) - 1, m = u.map((e) => Math.log(e)), h = t * n, g = Math.max(1, Math.min(20, i.tries ?? 8)), _ = (e) => (e -= e >>> 1 & 1431655765, e = (e & 858993459) + (e >>> 2 & 858993459), (e + (e >>> 4) & 252645135) * 16843009 >>> 24);
	for (let e = 0; e < g; e++) {
		let e = new Uint32Array(h).fill(p >>> 0), a = 0, o = 0;
		for (let e = 0; e < d; e++) a += u[e], o += u[e] * m[e];
		let s = new Float64Array(h).fill(a), g = new Float64Array(h).fill(o), v = new Uint8Array(h).fill(d), y = new Float64Array(h);
		for (let e = 0; e < h; e++) y[e] = r.next() * 1e-6;
		let b = [], x = (e) => Math.log(s[e]) - g[e] / s[e] + y[e], S = new Es(h * 2), C = !0, w = (t, n) => {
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
					let c = a + Uc[s], l = o + Wc[s];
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
// src/shared/algo/jsonata.ts
var Kc = (e) => Qo(e), Y = (e, t) => Number.isFinite(Number(e)) && e !== null && e !== "" ? Number(e) : t, qc = (e, t) => t.map((t) => us(e, t)), Jc = (e, t) => {
	let n = es(e);
	if (!n) throw Error(`${t} : case [x, y] attendue`);
	return n;
}, Yc = (e) => Math.round(e * 1e3) / 1e3, Xc = (e, t) => e.kind === "rows" ? String(t ?? "").slice(0, 1) || " " : typeof t == "number" ? t : String(t);
function Zc(e, t, n, r, i) {
	let a = [];
	for (let o = 0; o < n; o++) {
		let n = "";
		for (let a = 0; a < t; a++) n += e[o * t + a] ? r : i;
		a.push(n);
	}
	return a;
}
function Qc(e, t, n) {
	let r = $o(e, n), i = es(t);
	if (!(!i || i[0] < 0 || i[1] < 0 || i[0] >= r.w || i[1] >= r.h)) return r.values[r.code[i[1] * r.w + i[0]]];
}
function $c(e, t, n) {
	let r = $o(e), i = /* @__PURE__ */ new Map();
	for (let e of ts(t)) e[0] >= 0 && e[1] >= 0 && e[0] < r.w && e[1] < r.h && i.set(e[1] * r.w + e[0], Xc(r, n));
	return cs(e, r, i);
}
function el(e, t) {
	let n = $o(e);
	return ps(n, Xc(n, t));
}
function tl(e, t, n) {
	let r = $o(e, n), i = Kc(n);
	return qc(r, ds(r, Jc(t, "$gridFlood"), {
		diag: !!i.diag,
		match: i.match === "walkable" ? "walkable" : "same",
		max: Y(i.max, Infinity)
	}));
}
function nl(e, t, n, r) {
	let i = $o(e, r), a = Kc(r), o = Xc(i, n), s = ds(i, Jc(t, "$gridFill"), {
		diag: !!a.diag,
		match: a.match === "walkable" ? "walkable" : "same",
		max: Y(a.max, Infinity)
	});
	return cs(e, i, new Map(s.map((e) => [e, o])));
}
function rl(e, t) {
	let n = $o(e, t), r = Kc(t), i = r.values == null ? null : (Array.isArray(r.values) ? r.values : n.kind === "rows" ? [...String(r.values)] : [r.values]).map((e) => Xc(n, e)), { labels: a, list: o } = fs(n, {
		diag: !!r.diag,
		values: i
	}), s = o.map((e) => ({ ...e }));
	if (r.cells) {
		let e = s.map(() => []);
		for (let t = 0; t < a.length; t++) a[t] >= 0 && e[a[t]].length < 4096 && e[a[t]].push(us(n, t));
		s.forEach((t, n) => t.cells = e[n]);
	}
	return s;
}
function il(e, t, n, r) {
	let i = $o(e, r), a = Kc(r), o = bc(i, Jc(t, "$gridPath"), ts(n), Math.min(sc, Y(a.maxVisits, sc))), s = o.found && a.smooth ? xc(i, o.cells) : o.cells;
	return {
		found: o.found,
		path: qc(i, s),
		cost: o.found ? Yc(o.cost) : null,
		visited: o.visited
	};
}
function al(e, t, n) {
	let r = $o(e, n), i = Sc(r, ts(t), Y(Kc(n).max, Infinity)), a = [];
	for (let e = 0; e < r.h; e++) {
		let t = [];
		for (let n = 0; n < r.w; n++) {
			let a = i[e * r.w + n];
			t.push(a === Infinity ? -1 : Yc(a));
		}
		a.push(t);
	}
	return a;
}
function ol(e, t, n, r) {
	let i = $o(e, r);
	return Ec(i, Tc(i, ts(n)), Jc(t, "$gridNext"), !!Kc(r).flee);
}
function sl(e, t, n, r) {
	return Dc($o(e, r), Jc(t, "$gridReach"), Y(n, 0));
}
function cl(e, t) {
	return rc(Jc(e, "$gridLine"), Jc(t, "$gridLine"));
}
function ll(e, t, n, r) {
	return ic($o(e, r), Jc(t, "$gridSight"), Jc(n, "$gridSight"), Kc(r).walk ? "walk" : "see");
}
function ul(e, t, n, r) {
	let i = $o(e, r), a = Kc(r), o = oc(i, Jc(t, "$gridFov"), Y(n, 8));
	if (a.as === "mask") {
		let e = String(a.on ?? "1").slice(0, 1) || "1", t = String(a.off ?? "0").slice(0, 1) || "0";
		return Array.isArray(a.into) && a.into.forEach((t, n) => {
			let r = String(t);
			for (let t = 0; t < Math.min(r.length, i.w) && n < i.h; t++) r[t] === e && (o[n * i.w + t] = 1);
		}), Zc(o, i.w, i.h, e, t);
	}
	let s = [];
	for (let e = 0; e < o.length; e++) o[e] && s.push(us(i, e));
	return s;
}
function dl(e, t, n) {
	let r = $o(e), i = Kc(n), a = i.ignore == null ? [] : (Array.isArray(i.ignore) ? i.ignore : r.kind === "rows" ? [...String(i.ignore)] : [i.ignore]).map((e) => Xc(r, e));
	return ms(r, Y(t, 3), {
		diag: !!i.diag,
		ignore: a
	});
}
function fl(e, t, n, r) {
	let i = $o(e, r), a = n === "up" || n === "left" || n === "right" ? n : "down", o = hs(i, Xc(i, t), a);
	return o ? ls(i, o) : e;
}
function pl(e, t, n) {
	let r = $o(e), i = Kc(n), a = Xc(r, i.alive ?? (r.kind === "rows" ? "#" : 1)), o = Xc(r, i.dead ?? (r.kind === "rows" ? "." : 0)), s = r.values.indexOf(a), c = new Uint8Array(r.w * r.h);
	for (let e = 0; e < c.length; e++) c[e] = +(r.code[e] === s);
	let l = gs(typeof t == "string" && t ? t : "B3/S23"), u = Math.max(1, Math.min(64, Math.floor(Y(i.steps, 1))));
	for (let e = 0; e < u; e++) c = _s(c, r.w, r.h, l, !!i.wrap, i.edge === "alive");
	return ls(r, c, [o, a]);
}
function ml(e, t) {
	let n = Kc(t), r = $o(e, t), i;
	if (n.values == null) i = (e) => r.cost[e] === Infinity;
	else {
		let e = (Array.isArray(n.values) ? n.values : r.kind === "rows" ? [...String(n.values)] : [n.values]).map((e) => Xc(r, e)), t = new Set(e.map((e) => r.values.indexOf(e)).filter((e) => e >= 0));
		i = (e) => t.has(r.code[e]);
	}
	let a = Array.isArray(n.offset) ? [Y(n.offset[0], 0), Y(n.offset[1], 0)] : void 0, o = Za(r, i, {
		border: n.border === "fill" ? "fill" : "empty",
		smooth: Y(n.smooth, 2),
		scale: Y(n.scale, 1),
		offset: a,
		minArea: Y(n.minArea, 0)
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
			z: Y(s.z, 0) + e.depth
		};
		return s.stroke && (n.stroke = s.stroke), s.line != null && (n.line = s.line), s.layer && (n.layer = s.layer), n;
	});
}
function hl(e, t, n, r) {
	return Zc(e, t, n, String(r.floor ?? ".").slice(0, 1) || ".", String(r.wall ?? "#").slice(0, 1) || "#");
}
function gl(e, t, n, r) {
	let i = Kc(r), a = [
		"backtracker",
		"prim",
		"kruskal",
		"wilson"
	].includes(String(i.algo)) ? i.algo : "backtracker", o = ys(e, t, new Oc(n), a);
	return hl(o.open, o.w, o.h, i);
}
function _l(e, t, n, r) {
	let i = Kc(r), a = Math.max(1, Math.min(256, Math.floor(Y(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(Y(t, 1))));
	return hl(bs(a, o, new Oc(n), Y(i.fill, .45), Y(i.steps, 4), typeof i.rule == "string" ? i.rule : void 0, i.keep !== "all"), a, o, i);
}
function vl(e, t, n, r) {
	let i = Kc(r), a = xs(e, t, new Oc(n), {
		min: Y(i.min, 4),
		max: Y(i.max, 10),
		depth: Y(i.depth, 4)
	});
	return {
		rows: hl(a.floor, a.w, a.h, i),
		rooms: a.rooms
	};
}
function yl(e, t, n, r, i) {
	return Ss(e, t, n, new Oc(r), Y(Kc(i).max, 2e3));
}
function bl(e, n, i) {
	let o = Kc(i), s = new Oc(o.seed ?? 0).next() * 1e3, c = Y(o.scale, 1), l = Math.max(1, Math.min(8, Math.floor(Y(o.octaves, 4)))), u = Y(e, 0) * c + s, d = Y(n, 0) * c - s * .7;
	return Yc(o.kind === "ridge" ? r(u, d, l) : o.kind === "warp" ? t(u, d, Y(o.warp, .8), l) : a(u, d, s * .37, l));
}
function xl(e, t, n) {
	let r = Kc(n), i = Math.max(1, Math.min(256, Math.floor(Y(e, 1)))), a = Math.max(1, Math.min(256, Math.floor(Y(t, 1)))), o = Y(r.scale, .1), s = Array.isArray(r.levels) ? r.levels.filter(Array.isArray).map((e) => [Y(e[0], Infinity), String(e[1] ?? "?").slice(0, 1)]) : null, c = {
		...r,
		scale: o
	}, l = [];
	for (let e = 0; e < a; e++) if (s) {
		let t = "";
		for (let n = 0; n < i; n++) {
			let r = bl(n, e, c), i = s.find(([e]) => r < e) ?? s[s.length - 1];
			t += i ? i[1] : "?";
		}
		l.push(t);
	} else {
		let t = [];
		for (let n = 0; n < i; n++) t.push(bl(n, e, c));
		l.push(t);
	}
	return l;
}
function Sl(e, t, n, r, i) {
	if (!Array.isArray(e) || !e.length) throw Error("$genWfc : exemple attendu (lignes de texte)");
	let a = Kc(i), o = Math.max(1, Math.min(128, Math.floor(Y(t, 1)))), s = Math.max(1, Math.min(128, Math.floor(Y(n, 1)))), c = Array.isArray(a.fixed) ? a.fixed.map(String) : void 0, l = Gc(e.map(String), o, s, new Oc(r), {
		periodic: !!a.periodic,
		wrapSample: !!a.wrapSample,
		fixed: c,
		tries: Y(a.tries, 8)
	});
	if (!l) throw Error(c ? "$genWfc : cases imposées incompatibles avec l'exemple" : "$genWfc : pas de solution trouvée (autre graine, exemple plus riche)");
	return l;
}
function Cl(e, t, n, r) {
	let i = Kc(r), a = Math.max(1, Math.min(256, Math.floor(Y(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(Y(t, 1)))), s = zc(a, o, new Oc(n), Y(i.count, 8), Y(i.relax, 0), i.metric === "manhattan" ? "manhattan" : "euclid"), c = [...String(i.values ?? "abcdefghijklmnopqrstuvwxyz")], l = [];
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
function wl(e, t) {
	if (!Array.isArray(e)) throw Error(`${t} : liste de points [x, y] attendue`);
	return e.map((e) => {
		let t = Array.isArray(e) ? e : [e?.x, e?.y];
		return [Y(t[0], 0), Y(t[1], 0)];
	});
}
function Tl(e) {
	let t = Bc(wl(e, "$delaunay"));
	return {
		triangles: t,
		edges: Vc(t)
	};
}
function El(e) {
	let t = wl(e, "$mst");
	if (t.length < 2) return [];
	let n = t.length === 2 ? [[0, 1]] : Vc(Bc(t));
	if (!n.length) {
		let e = t.map((e, t) => t).sort((e, n) => t[e][0] - t[n][0] || t[e][1] - t[n][1]);
		n = e.slice(1).map((t, n) => [e[n], t]);
	}
	let r = n.map(([e, n]) => [
		e,
		n,
		Math.hypot(t[e][0] - t[n][0], t[e][1] - t[n][1])
	]);
	return Hc(t.length, r).map(([e, t, n]) => [
		e,
		t,
		Yc(n)
	]);
}
function Dl(e) {
	return {
		n: e.n == null ? void 0 : Y(e.n, 3),
		gravity: !!e.gravity,
		empty: typeof e.empty == "string" ? e.empty : void 0
	};
}
var Ol = (e, t) => [t % e.w, Math.floor(t / e.w)];
function kl(e, t) {
	let n = typeof t.empty == "string" ? t.empty.slice(0, 1) : ".";
	for (let t of Array.isArray(e) ? e : []) for (let e of String(t)) if (e !== n) return e;
	return "x";
}
function Al(e, t) {
	let n = Kc(t), r = jc(e, kl(e, n), void 0, Dl(n)), i = Mc(r);
	return {
		winner: i.who ? r.chars[i.who] : null,
		line: i.line.map((e) => Ol(r, e)),
		draw: !i.who && !Pc(r).length
	};
}
function jl(e, t) {
	let n = Kc(t), r = jc(e, kl(e, n), void 0, Dl(n));
	return Mc(r).who ? [] : Pc(r).map((e) => Ol(r, e));
}
function Ml(e, t, n, r) {
	let i = Kc(r), a = String(n ?? "x").slice(0, 1), o = jc(e, a, void 0, Dl(i)), s = Y(Array.isArray(t) ? t[0] : t, -1), c = -1;
	if (o.gravity) {
		for (let e = o.h - 1; e >= 0; e--) if (s >= 0 && s < o.w && !o.cells[e * o.w + s]) {
			c = e * o.w + s;
			break;
		}
	} else {
		let e = es(t);
		e && e[0] >= 0 && e[1] >= 0 && e[0] < o.w && e[1] < o.h && !o.cells[e[1] * o.w + e[0]] && (c = e[1] * o.w + e[0]);
	}
	return c < 0 ? e : cs(e, $o(e), /* @__PURE__ */ new Map([[c, a]]));
}
function Nl(e, t, n) {
	let r = Kc(n), i = jc(e, String(t ?? "x").slice(0, 1), typeof r.opponent == "string" ? r.opponent : void 0, Dl(r));
	if (Mc(i).who) return null;
	let a = Pc(i);
	if (!a.length) return null;
	let o = Math.max(1, Math.min(200, Y(r.ms, 40))), s;
	if (r.algo === "mcts") {
		let e = i.cells, t = -1;
		for (let n of [1, 2]) {
			for (let r of a) {
				e[r] = n;
				let a = Mc(i, e).who === n;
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
		} : Rc(i, new Oc(r.seed ?? 1), Math.max(1, Math.min(1e5, Y(r.iterations, 3e3))), o);
	} else s = Lc(i, Math.max(1, Math.min(20, Y(r.depth, 12))), o);
	if (s.move < 0) return null;
	let c = Math.abs(s.score) >= 1e8 ? s.score > 0 ? "win" : "loss" : Yc(s.score);
	return {
		move: Ol(i, s.move),
		column: s.move % i.w,
		score: c,
		depth: s.depth,
		nodes: s.nodes
	};
}
function Pl(e, t) {
	let n = new Oc(t), r = Array.isArray(e) ? e.slice() : [];
	return Cs(r, n), {
		value: r,
		seed: n.seed
	};
}
function Fl(e, t, n) {
	let r = new Oc(t), i = Array.isArray(e) ? e : [];
	if (!i.length) return {
		value: null,
		index: -1,
		seed: r.seed
	};
	let a;
	return a = Array.isArray(n) ? ws(i.map((e, t) => Y(n[t], 0)), r) : typeof n == "string" ? ws(i.map((e) => Y(e?.[n], 0)), r) : r.int(i.length), {
		value: a >= 0 ? i[a] : null,
		index: a,
		seed: r.seed
	};
}
function Il(e, t, n) {
	let r = new Oc(n), i = Array.isArray(e) ? e.slice() : [];
	return i.length || (i = Cs(Array.isArray(t) ? t.slice() : [], r)), {
		value: i.length ? i.shift() : null,
		bag: i,
		seed: r.seed
	};
}
function Ll(e, t) {
	let n = new Oc(t);
	return {
		...Ts(String(e ?? ""), n),
		seed: n.seed
	};
}
var Rl = (e, t) => Jc(e, t);
function zl(e, t) {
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
function Bl(e) {
	let t = (t, n) => e.registerFunction(t, n);
	t("gridGet", Qc), t("gridSet", $c), t("gridFind", el), t("gridFlood", tl), t("gridFill", nl), t("gridRegions", rl), t("gridPath", il), t("gridDistance", al), t("gridNext", ol), t("gridReach", sl), t("gridLine", cl), t("gridSight", ll), t("gridFov", ul), t("gridMatches", dl), t("gridFall", fl), t("gridLife", pl), t("gridContours", ml), t("overwrite", zl), t("genMaze", gl), t("genCave", _l), t("genDungeon", vl), t("genPoisson", yl), t("genNoise", xl), t("noise", bl), t("genWfc", Sl), t("genVoronoi", Cl), t("delaunay", Tl), t("mst", El), t("boardWinner", Al), t("boardMoves", jl), t("boardPlay", Ml), t("boardBest", Nl), t("shuffled", Pl), t("pick", Fl), t("bag", Il), t("roll", Ll), t("lerp", (e, t, n) => Zs(Y(e, 0), Y(t, 0), Y(n, 0))), t("remap", (e, t, n, r, i, a) => Qs(Y(e, 0), Y(t, 0), Y(n, 1), Y(r, 0), Y(i, 1), !!a)), t("ease", (e, t) => Xs(String(e ?? "linear"), Y(t, 0))), t("approach", (e, t, n) => $s(Y(e, 0), Y(t, 0), Y(n, 0))), t("angleDelta", (e, t) => ec(Y(e, 0), Y(t, 0))), t("angleLerp", (e, t, n) => tc(Y(e, 0), Y(t, 0), Y(n, 0))), t("damp", (e, t, n, r, i, a) => nc(Y(e, 0), Y(t, 0), Y(n, 0), Y(r, .2), Y(i, 1 / 60), Y(a, Infinity)));
	let n = Math.PI / 180, r = (e) => Number.isFinite(e) ? Math.round(e * 1e6) / 1e6 + 0 : e;
	t("sin", (e) => r(Math.sin(Y(e, 0) * n))), t("cos", (e) => r(Math.cos(Y(e, 0) * n))), t("tan", (e) => r(Math.tan(Y(e, 0) * n))), t("asin", (e) => r(Math.asin(Math.max(-1, Math.min(1, Y(e, 0)))) / n)), t("acos", (e) => r(Math.acos(Math.max(-1, Math.min(1, Y(e, 0)))) / n)), t("atan2", (e, t) => r(Math.atan2(Y(e, 0), Y(t, 0)) / n)), t("polar", (e, t, i, a) => {
		let o = Y(e, 0), s = Y(t, 0) * n;
		return [r(Y(i, 0) + o * Math.cos(s)), r(Y(a, 0) + o * Math.sin(s))];
	}), t("fsm", Ko), t("hexDistance", (e, t) => Fs(Rl(e, "$hexDistance"), Rl(t, "$hexDistance"))), t("hexNeighbors", (e) => Is(Rl(e, "$hexNeighbors"))), t("hexRing", (e, t) => Rs(Rl(e, "$hexRing"), Y(t, 1))), t("hexRange", (e, t) => zs(Rl(e, "$hexRange"), Y(t, 1))), t("hexLine", (e, t) => Bs(Rl(e, "$hexLine"), Rl(t, "$hexLine"))), t("hexToPixel", (e, t, n) => Vs(Rl(e, "$hexToPixel"), Y(t, 1), n === "flat" ? "flat" : "pointy").map(Yc)), t("hexFromPixel", (e, t, n) => {
		let r = Array.isArray(e) ? e : [0, 0];
		return Hs([Y(r[0], 0), Y(r[1], 0)], Y(t, 1), n === "flat" ? "flat" : "pointy");
	}), t("graphPath", js), t("graphReach", (e, t, n) => Ms(e, t, Y(n, Infinity))), t("topoSort", Ns);
}
// src/addons/interactive/helpers.ts
function Vl(e) {
	let t = ((Number(e) || 0) >>> 0) + 1831565813 >>> 0, n = t;
	return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), {
		value: ((n ^ n >>> 14) >>> 0) / 4294967296,
		seed: t
	};
}
function Hl(e, t) {
	let n = Vl(e), r = Math.max(1, Math.floor(Number(t) || 1));
	return {
		value: Math.floor(n.value * r),
		seed: n.seed
	};
}
function Ul(e, t, n) {
	let r = Number(e), i = Number(t), a = Number(n);
	return Math.min(a, Math.max(i, r));
}
function Wl(e) {
	let t = Math.max(0, Math.min(1e4, Math.floor(Number(e) || 0)));
	return Array.from({ length: t }, (e, t) => t);
}
function Gl(e, t, n) {
	let r = String(t ?? "").split(".").filter(Boolean);
	if (!r.length) return n;
	let i = (e) => Array.isArray(e) ? e.slice() : e && typeof e == "object" ? { ...e } : e, a = i(e ?? {}), o = a;
	for (let e = 0; e < r.length - 1; e++) {
		let t = r[e], n = o[t];
		o[t] = i(n ?? (/^\d+$/.test(r[e + 1]) ? [] : {})), o = o[t];
	}
	return o[r[r.length - 1]] = n, a;
}
function Kl(e, t, n = 0) {
	let r = Math.max(0, Math.min(256, Math.floor(Number(e) || 0))), i = Math.max(0, Math.min(256, Math.floor(Number(t) || 0))), a = Number(n) || 0;
	return Array.from({ length: i }, () => Array.from({ length: r }, () => a));
}
function ql(e) {
	if (!Array.isArray(e) || !e.length) return [];
	let t = e, n = t.length, r = Array.isArray(t[0]) ? t[0].length : 0, i = Array.from({ length: r }, () => Array.from({ length: n }, () => 0));
	for (let e = 0; e < n; e++) {
		let a = t[e];
		if (Array.isArray(a)) for (let t = 0; t < r; t++) i[t][n - 1 - e] = Number(a[t]) || 0;
	}
	return i;
}
function Jl(t) {
	t.registerFunction("rand", Vl), t.registerFunction("randInt", Hl), t.registerFunction("clamp", Ul), t.registerFunction("range", Wl), t.registerFunction("set", Gl), t.registerFunction("matrix", Kl), t.registerFunction("rotate", ql), Bl(t), t.registerFunction("mondePlace", i), t.registerFunction("mondeRemove", e), t.registerFunction("mondeParams", n), t.registerFunction("mondeAdd", async (e, t, n) => (await import("./edit-add-C4zb_h2J.js")).mondeAdd(e, t, n)), t.registerFunction("mondeTurn", async (e, t, n, r) => (await import("./edit-add-C4zb_h2J.js")).mondeTurn(e, t, n, r));
}
// src/shared/perf.ts
var Yl = /* @__PURE__ */ new Map(), Xl = 0;
function Zl(e, t) {
	if (Xl === 0 || !Number.isFinite(t) || t < 0) return;
	let n = Yl.get(e);
	n ? (n.n++, n.sum += t, t > n.max && (n.max = t)) : Yl.set(e, {
		n: 1,
		sum: t,
		max: t
	});
}
// src/addons/interactive/store.ts
var Ql = "sonic-store", $l = 262144, eu = 8, tu = 5, nu = 60, ru = () => new Promise((e) => {
	if (typeof document > "u" || document.hidden) return e();
	let t = setTimeout(e, 60);
	requestAnimationFrame(() => setTimeout(() => (clearTimeout(t), e())));
}), iu = class extends o {
	constructor(...e) {
		super(...e), this.id = "", this.dataProvider = "", this.initial = null, this.reducer = "", this.maxStateBytes = $l, this.budgetMs = eu, this.history = 0, this.persist = "", this.historySkip = "", this.latest = "", this.pending = "", this.saveTimer = null, this.unwatchWrites = null, this.state = null, this.queue = [], this.evals = 0, this.draining = !1, this.compiled = null, this.historyStack = [], this.lastError = null, this.bootAction = "";
	}
	static {
		this.styles = s`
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
		this.unwatchWrites?.(), this.unwatchWrites = null, this.saveTimer && (clearTimeout(this.saveTimer), this.saveTimer = null, this.save()), this.id && Vo(this.id), super.disconnectedCallback();
	}
	updated(e) {
		if (e.has("id") || e.has("reducer") || e.has("initial") || e.has("dataProvider")) {
			let t = e.get("id");
			typeof t == "string" && t && t !== this.id && Vo(t), this.bootstrap();
		}
	}
	dpId() {
		return (this.dataProvider || this.id || "").trim();
	}
	bootstrap() {
		if (!this.id) return;
		this.compileReducer(), this.state = cu(this.restore() ?? this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish(), this.watchExternalWrites(), Bo({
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
				Jl(t), t.assign("random", () => {
					throw Error("$random interdit dans un reducer (utiliser $rand)");
				}), t.assign("now", () => {
					throw Error("$now interdit dans un reducer (utiliser $action.t)");
				}), t.assign("shuffle", () => {
					throw Error("$shuffle interdit dans un reducer (utiliser $shuffled(liste, graine))");
				}), this.compiled = t;
			} catch (e) {
				this.fail(au(e));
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
					e && (y(e, { on: !0 }), await ru());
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
			this.state = ou(this.state, v(e));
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
			Zl(`store:${this.id || "?"}`, a);
			let o = this.evals++ < tu ? Math.max(this.budgetMs, nu) : this.budgetMs;
			if (a > o) {
				this.fail(`budget ${o}ms dépassé (${a.toFixed(1)}ms) : action « ${e.type} » ignorée, augmenter budget-ms`);
				return;
			}
			if (i === void 0) return;
			let s = cu(i);
			if (uu(s) > this.maxStateBytes) {
				this.fail(`état trop gros (max ${this.maxStateBytes} octets)`);
				return;
			}
			this.history > 0 && !this.skipsHistory(e.type) && (this.historyStack.push(this.state), this.historyStack.length > this.history && this.historyStack.shift()), this.state = s, this.lastError = null, this.publish();
		} catch (e) {
			this.fail(au(e));
		}
	}
	reset() {
		this.state = cu(this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish();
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
		Ho(this.id, e);
	}
	render() {
		return c``;
	}
};
q([f({ type: String })], iu.prototype, "id", void 0), q([f({ type: String })], iu.prototype, "dataProvider", void 0), q([f({ type: Object })], iu.prototype, "initial", void 0), q([f({ type: String })], iu.prototype, "reducer", void 0), q([f({
	type: Number,
	attribute: "max-state-bytes"
})], iu.prototype, "maxStateBytes", void 0), q([f({
	type: Number,
	attribute: "budget-ms"
})], iu.prototype, "budgetMs", void 0), q([f({ type: Number })], iu.prototype, "history", void 0), q([f({ type: String })], iu.prototype, "persist", void 0), q([f({
	type: String,
	attribute: "history-skip"
})], iu.prototype, "historySkip", void 0), q([f({ type: String })], iu.prototype, "latest", void 0), q([f({ type: String })], iu.prototype, "pending", void 0), q([f({
	type: String,
	attribute: "boot-action"
})], iu.prototype, "bootAction", void 0), iu = q([d(Ql)], iu);
function au(e) {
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
function ou(e, t) {
	if (!e || typeof e != "object" || Array.isArray(e) || !t || typeof t != "object" || Array.isArray(t)) return e;
	let n = { ...t };
	return delete n.lastError, S() === x.Off ? cu(n) : JSON.parse(JSON.stringify(n));
}
function su(e) {
	if (Array.isArray(e)) return !0;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function cu(e) {
	if (typeof e != "object" || !e) return typeof e == "number" ? Number.isFinite(e) ? e === 0 ? 0 : e : null : e;
	if (Object.isFrozen(e)) return e;
	if (!su(e)) return cu(JSON.parse(JSON.stringify(e)));
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) {
		let n = e[t];
		e[t] = n === void 0 || typeof n == "function" || typeof n == "symbol" ? null : cu(n);
	}
	else {
		let t = e;
		for (let e of Object.keys(t)) {
			let n = t[e];
			n === void 0 || typeof n == "function" || typeof n == "symbol" ? delete t[e] : t[e] = cu(n);
		}
	}
	return Object.freeze(e);
}
var lu = /* @__PURE__ */ new WeakMap();
function uu(e) {
	if (e == null) return 4;
	if (typeof e == "string") return JSON.stringify(e).length;
	if (typeof e != "object") return String(JSON.stringify(e)).length;
	let t = lu.get(e);
	if (t !== void 0) return t;
	let n = 2;
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) n += +!!t + uu(e[t]);
	else {
		let t = !0;
		for (let r of Object.keys(e)) n += +!t + JSON.stringify(r).length + 1 + uu(e[r]), t = !1;
	}
	return Object.isFrozen(e) && lu.set(e, n), n;
}
// src/addons/interactive/keyboard.ts
var du = "sonic-keyboard", fu = 256, pu = 6e4;
function mu(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, fu)) if (typeof r == "string" && r) n[e] = r;
	else if (r && typeof r == "object" && typeof r.type == "string" && r.type) {
		let { type: t, payload: i } = r;
		n[e] = i === void 0 ? { type: t } : {
			type: t,
			payload: i
		};
	}
	return n;
}
function hu(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, fu)) {
		if (!Array.isArray(r) || r.length < 2) continue;
		let [t, i] = [Number(r[0]), Number(r[1])];
		Number.isFinite(t) && Number.isFinite(i) && (n[e] = [Math.min(pu, Math.max(0, t)), Math.min(pu, Math.max(0, i))]);
	}
	return n;
}
function gu(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = mu(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = hu(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	for (let e of ["keyup", "disabled"]) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = U(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var _u = class extends o {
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
		this.styles = s`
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
			keymap: mu(this.keymap) ?? {},
			repeat: hu(this.repeat) ?? {},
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
			t && this.unsubs.push(V(t, (t) => {
				let { settings: n, invalid: r } = gu(t);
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
		}, n === "repeat" && this.publish(), this.target && Ho(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return this.scope === "focus" ? c`<slot></slot>` : c``;
	}
};
q([f({ type: String })], _u.prototype, "target", void 0), q([f({ type: Object })], _u.prototype, "keymap", void 0), q([f({ type: String })], _u.prototype, "scope", void 0), q([f({ type: Object })], _u.prototype, "repeat", void 0), q([f({ type: Boolean })], _u.prototype, "keyup", void 0), q([f({
	type: Boolean,
	attribute: "dispatch-event"
})], _u.prototype, "dispatchEventFlag", void 0), q([f({ type: Boolean })], _u.prototype, "disabled", void 0), q([f({ type: String })], _u.prototype, "control", void 0), q([f({ type: String })], _u.prototype, "params", void 0), q([f({
	type: String,
	attribute: "out-data-provider"
})], _u.prototype, "outDataProvider", void 0), _u = q([d(du)], _u);
// src/shared/device/rumble.ts
var vu = (e, t) => {
	let n = Number(e);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : t;
};
function yu(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.duration ?? t.ms), r = t.pad, i = r == null || r === "" ? void 0 : Number(r);
	return {
		duration: Number.isFinite(n) && n > 0 ? Math.min(5e3, Math.round(n)) : 200,
		strong: vu(t.strong, .8),
		weak: vu(t.weak, .5),
		pad: i !== void 0 && Number.isInteger(i) && i >= 0 ? i : void 0
	};
}
function bu(e) {
	let t = e;
	if (!t) return !1;
	let n = t.vibrationActuator;
	return n && typeof n.playEffect == "function" ? !Array.isArray(n.effects) || n.effects.includes("dual-rumble") : typeof t.hapticActuators?.[0]?.pulse == "function";
}
async function xu(e, t) {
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
async function Su(e) {
	let t = e, n = t.vibrationActuator;
	try {
		n && typeof n.reset == "function" ? await n.reset() : typeof t.hapticActuators?.[0]?.pulse == "function" && await t.hapticActuators[0].pulse(0, 1);
	} catch {}
}
function Cu(e) {
	return e === void 0 ? "Aucune manette visible : appuyer sur un de ses boutons pour la montrer au navigateur." : `Aucune manette n° ${e} : appuyer sur un de ses boutons pour la montrer au navigateur.`;
}
var wu = class {
	constructor(e) {
		this.onChange = e, this.seq = 0, this.running = 0;
	}
	get active() {
		return this.running > 0;
	}
	async play(e, t) {
		let n = ++this.seq, r = e.map((e) => xu(e, t));
		this.running = e.length, this.onChange();
		let i = await Promise.allSettled(r);
		n === this.seq && (this.running = 0, this.onChange());
		let a = i.find((e) => e.status === "rejected");
		if (a) throw a.reason;
	}
	async stop(e) {
		this.seq++, await Promise.all(e.map((e) => Su(e))), this.running = 0, this.onChange();
	}
	reset() {
		this.seq++, this.running = 0;
	}
}, Tu = "sonic-gamepad";
function Eu(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.deadzone !== void 0 && t.deadzone !== null && t.deadzone !== "") {
		let e = typeof t.deadzone == "boolean" ? void 0 : ne(t.deadzone, 0, .95);
		e === void 0 ? r.push("deadzone") : n.deadzone = e;
	}
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = mu(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = hu(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	return {
		settings: n,
		invalid: r
	};
}
var Du = {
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
}, Ou = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.keymap = {
			"dpad-left": "left",
			"dpad-right": "right",
			"dpad-up": "rotate",
			"dpad-down": "soft-drop",
			a: "rotate",
			b: "drop",
			start: "pause"
		}, this.deadzone = .25, this.repeat = {}, this.dataProvider = "", this.outDataProvider = "", this.params = "", this.dispatchEventFlag = !1, this.control = "", this.connected = !1, this.raf = 0, this.prev = /* @__PURE__ */ new Map(), this.heldTimers = /* @__PURE__ */ new Map(), this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.published = "", this.unlistenControl = null, this.rumbleTrigger = new H(), this.stopTrigger = new H(), this.rumbleError = null, this.rumbles = new wu(() => this.publishStatus()), this.onConnect = () => this.scan(), this.onDisconnect = () => this.scan();
	}
	static {
		this.styles = s`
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
		e && (this.unlistenParams = V(e, (e) => {
			let { settings: t, invalid: n } = Eu(e);
			this.live = t, this.liveInvalid = n, this.publishStatus();
		}));
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, this.rumbleTrigger.reset(), this.stopTrigger.reset();
		let e = this.control.trim();
		e && (this.unlistenControl = V(e, (e) => {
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
		let t = yu(e), n = t.pad ?? 0, r = typeof navigator.getGamepads == "function" ? this.padAt(n) : void 0;
		if (!r) return this.rumbleFailed(Cu(n));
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
			keymap: mu(this.keymap) ?? {},
			repeat: hu(this.repeat) ?? {},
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
				supported: bu(i),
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
			let n = Du[r];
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
		t && (n.repeat = !0), this.target && Ho(this.target, n), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: n,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return c``;
	}
};
q([f({ type: String })], Ou.prototype, "target", void 0), q([f({ type: Object })], Ou.prototype, "keymap", void 0), q([f({ type: Number })], Ou.prototype, "deadzone", void 0), q([f({ type: Object })], Ou.prototype, "repeat", void 0), q([f({ type: String })], Ou.prototype, "dataProvider", void 0), q([f({
	type: String,
	attribute: "out-data-provider"
})], Ou.prototype, "outDataProvider", void 0), q([f({ type: String })], Ou.prototype, "params", void 0), q([f({
	type: Boolean,
	attribute: "dispatch-event"
})], Ou.prototype, "dispatchEventFlag", void 0), q([f({ type: String })], Ou.prototype, "control", void 0), q([m()], Ou.prototype, "connected", void 0), Ou = q([d(Tu)], Ou);
var X = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t, ku = (e) => Math.min(1, Math.max(0, e));
function Au(e, t, n, r) {
	return {
		x: X(e),
		y: X(t),
		nx: X(n ? ku(e / n) : 0, 4),
		ny: X(r ? ku(t / r) : 0, 4)
	};
}
var ju = 100, Mu = {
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
function Nu(e) {
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e < -Math.PI;) e += 2 * Math.PI;
	return e;
}
var Pu = class {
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
		}, this.multi = !1, this.moved = !1, this.longFired = !1, this.panned = !1, this.lastTap = -Infinity, this.base = null, this.dragging = !1, this.dragDone = !1, this.lastDragMove = -Infinity, this.pendingDrag = null, this.samples = [], this.dragInfo = { ...Mu }, this.lastOpts = null, this.scale = 1, this.rotation = 0;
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
			x: X(e),
			y: X(t),
			u: X(n.width ? e / n.width : 0, 4),
			v: X(n.height ? t / n.height : 0, 4)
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
					cx: X(e.x),
					cy: X(e.y)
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
				let t = this.base.scale * (e.d / this.base.d), n = this.base.rotation + Nu(e.a - this.base.a), a = t / this.scale, o = n - this.rotation;
				this.scale = t, this.rotation = n, (a !== 1 || o !== 0) && r.push({
					type: "pinch",
					payload: {
						scale: X(t, 4),
						dScale: X(a, 5),
						rotation: X(n, 4),
						dRotation: X(o, 5),
						cx: X(i.x),
						cy: X(i.y)
					}
				});
			}
		}
		let a = i.x - this.lastCentroid.x, o = i.y - this.lastCentroid.y;
		return this.lastCentroid = i, this.total.dx += a, this.total.dy += o, (Math.hypot(e.x - this.start.x, e.y - this.start.y) > 10 || this.multi) && (this.moved = !0), t.pan && (a !== 0 || o !== 0) && (this.panned = !0, r.push({
			type: "pan",
			payload: {
				dx: X(a),
				dy: X(o),
				x: X(i.x),
				y: X(i.y)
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
			vx: X((n.x - t.x) / r * 1e3),
			vy: X((n.y - t.y) / r * 1e3)
		};
	}
	sample(e) {
		for (this.samples.push({
			x: e.x,
			y: e.y,
			t: e.t
		}); this.samples.length > 2 && e.t - this.samples[0].t > ju;) this.samples.shift();
	}
	dragPayload(e, t, n) {
		let r = this.velocity(), i = {
			...Au(e, t, n.width, n.height),
			dx: X(e - this.start.x),
			dy: X(t - this.start.y),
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
				payload: Au(this.start.x, this.start.y, t.width, t.height)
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
		n && (this.sample(n), (this.dragInfo.x !== X(n.x) || this.dragInfo.y !== X(n.y)) && (this.pendingDrag = this.dragPayload(n.x, n.y, e))), this.pendingDrag && r.push({
			type: "drag:move",
			payload: this.pendingDrag
		}), this.pendingDrag = null, this.dragging = !1, this.dragDone = !0;
		let i = {
			...this.dragInfo,
			start: Au(this.start.x, this.start.y, e.width, e.height)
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
				scale: X(this.scale, 4),
				rotation: X(this.rotation, 4)
			}
		}), this.base = null) : t.pinch && this.pointers.size >= 2 && this.rebase(), this.pointers.size > 0) return this.lastCentroid = this.centroid(), r;
		let i = e.x - this.start.x, a = e.y - this.start.y, o = Math.hypot(i, a), s = Math.max(1, e.t - this.start.t);
		t.pan && this.panned && r.push({
			type: "pan-end",
			payload: {
				dx: X(this.total.dx),
				dy: X(this.total.dy),
				vx: X(this.total.dx / s * 1e3),
				vy: X(this.total.dy / s * 1e3)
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
				let n = Math.abs(i) > Math.abs(a) ? i > 0 ? "swipe-right" : "swipe-left" : a > 0 ? "swipe-down" : "swipe-up", o = Au(this.start.x, this.start.y, t.width, t.height);
				r.push({
					type: n,
					payload: {
						...o,
						dx: X(i),
						dy: X(a),
						start: o,
						end: Au(e.x, e.y, t.width, t.height)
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
				scale: X(this.scale, 4),
				dScale: X(r, 5),
				rotation: X(this.rotation, 4),
				dRotation: 0,
				cx: X(t),
				cy: X(n)
			}
		};
	}
	cancel(e) {
		let t = [], n = e ?? this.lastOpts;
		return this.dragging && n && t.push(...this.endDrag(n, !0)), this.dragging = !1, this.base && t.push({
			type: "pinch-end",
			payload: {
				scale: X(this.scale, 4),
				rotation: X(this.rotation, 4)
			}
		}), this.pointers.clear(), this.base = null, t;
	}
	state() {
		let e = this.centroid();
		return {
			active: this.active,
			pointers: this.pointers.size,
			scale: X(this.scale, 4),
			rotation: X(this.rotation, 4),
			panX: X(this.total.dx),
			panY: X(this.total.dy),
			x: X(e.x),
			y: X(e.y),
			drag: { ...this.dragInfo }
		};
	}
};
function Fu(e) {
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		if (e && e.type === n.type && n.payload && e.payload) {
			if (n.type === "pan") {
				e.payload = {
					...n.payload,
					dx: X(Number(e.payload.dx) + Number(n.payload.dx)),
					dy: X(Number(e.payload.dy) + Number(n.payload.dy))
				};
				continue;
			}
			if (n.type === "pinch") {
				e.payload = {
					...n.payload,
					dScale: X(Number(e.payload.dScale) * Number(n.payload.dScale), 5),
					dRotation: X(Number(e.payload.dRotation) + Number(n.payload.dRotation), 5)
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
var Iu = /* @__PURE__ */ new Set([
	"pan",
	"pinch",
	"drag",
	"drag:move"
]), Lu = "sonic-gesture", Ru = [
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
], zu = [
	"drag",
	"pan",
	"pinch",
	"wheel",
	"press",
	"dragEvents"
], Bu = /* @__PURE__ */ new Set([
	"tap",
	"double-tap",
	"long-press"
]);
function Vu(e) {
	if (!Bu.has(e.type) || !e.payload || "nx" in e.payload) return e;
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
var Hu = /* @__PURE__ */ new Set([
	"pan",
	"pan-end",
	"pinch-start",
	"pinch",
	"pinch-end"
]);
function Uu(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let [e, i, a] of Ru) {
		let o = t[e];
		if (o == null || o === "") continue;
		let s = typeof o == "boolean" ? void 0 : ne(o, i, a);
		s === void 0 ? r.push(e) : n[e] = s;
	}
	for (let e of zu) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = U(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var Wu = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.swipeThreshold = 40, this.longPressMs = 450, this.doubleTapMs = 280, this.drag = !1, this.pan = !1, this.pinch = !1, this.wheel = !1, this.press = !1, this.dragEvents = !1, this.rate = 30, this.scrollAxis = "", this.passthrough = !1, this.stateProvider = "", this.dispatchEventFlag = !1, this.params = "", this.live = {}, this.unlistenParams = null, this.tracker = new Pu(), this.longTimer = null, this.queue = [], this.frame = null, this.pressed = /* @__PURE__ */ new Set(), this.onDown = (e) => {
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
		this.styles = s`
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
		e && (this.unlistenParams = V(e, (e) => {
			this.live = Uu(e).settings;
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
			let e = Vu(t);
			Iu.has(e.type) ? (this.queue.push(e), this.frame ??= requestAnimationFrame(() => this.flush())) : (this.flush(), this.emit(e), this.publishState());
		}
	}
	passthroughFilter(e) {
		this.tracker.size >= 2 && (this.multi = !0);
		let t = e.filter((e) => {
			let t = e.payload;
			return e.type === "pinch" && t?.source === "wheel" || this.multi && Hu.has(e.type);
		});
		return this.tracker.size === 0 && (this.multi = !1), t;
	}
	flush() {
		if (this.frame != null && (cancelAnimationFrame(this.frame), this.frame = null), !this.queue.length) return;
		let e = Fu(this.queue);
		this.queue = [];
		for (let t of e) this.emit(t);
		this.publishState();
	}
	publishState() {
		this.stateProvider && y(this.stateProvider, this.tracker.state());
	}
	emit(e) {
		this.target && Ho(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
		return c`<slot></slot>`;
	}
};
q([f({ type: String })], Wu.prototype, "target", void 0), q([f({
	type: Number,
	attribute: "swipe-threshold"
})], Wu.prototype, "swipeThreshold", void 0), q([f({
	type: Number,
	attribute: "long-press-ms"
})], Wu.prototype, "longPressMs", void 0), q([f({
	type: Number,
	attribute: "double-tap-ms"
})], Wu.prototype, "doubleTapMs", void 0), q([f({ type: Boolean })], Wu.prototype, "drag", void 0), q([f({ type: Boolean })], Wu.prototype, "pan", void 0), q([f({ type: Boolean })], Wu.prototype, "pinch", void 0), q([f({ type: Boolean })], Wu.prototype, "wheel", void 0), q([f({ type: Boolean })], Wu.prototype, "press", void 0), q([f({
	type: Boolean,
	attribute: "drag-events"
})], Wu.prototype, "dragEvents", void 0), q([f({ type: Number })], Wu.prototype, "rate", void 0), q([f({
	type: String,
	reflect: !0,
	attribute: "scroll"
})], Wu.prototype, "scrollAxis", void 0), q([f({ type: Boolean })], Wu.prototype, "passthrough", void 0), q([f({
	type: String,
	attribute: "state-provider"
})], Wu.prototype, "stateProvider", void 0), q([f({
	type: Boolean,
	attribute: "dispatch-event"
})], Wu.prototype, "dispatchEventFlag", void 0), q([f({ type: String })], Wu.prototype, "params", void 0), Wu = q([d(Lu)], Wu);
// src/shared/dp-path.ts
function Gu(e) {
	return e.includes(".") ? _(e) : w.get(e);
}
// src/addons/interactive/action.ts
var Ku = "sonic-action", qu = class extends o {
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
		this.styles = s`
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
		e && (t.repeat = !0), this.target && Ho(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
			t = JSON.parse(JSON.stringify(Gu(e).get() ?? null));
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
		return c`<slot
      @click=${this.onClick}
      @pointerdown=${this.onPointerDown}
      @touchstart=${this.onTouchStart}
      @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerUp}
    ></slot>`;
	}
};
q([f({ type: String })], qu.prototype, "target", void 0), q([f({ type: String })], qu.prototype, "type", void 0), q([f({ type: Object })], qu.prototype, "payload", void 0), q([f({
	type: String,
	attribute: "payload-from"
})], qu.prototype, "payloadFrom", void 0), q([f({
	type: String,
	attribute: "hold-repeat"
})], qu.prototype, "holdRepeat", void 0), q([f({ type: String })], qu.prototype, "trigger", void 0), q([f({
	type: Boolean,
	attribute: "dispatch-event"
})], qu.prototype, "dispatchEventFlag", void 0), qu = q([d(Ku)], qu);
// src/addons/interactive/ticker.ts
var Ju = "sonic-ticker", Yu = 3e4, Xu = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.interval = 500, this.intervalKey = "", this.runningKey = "", this.mode = "interval", this.background = !1, this.patient = !1, this.since = "", this.dispatchEventFlag = !1, this.timer = null, this.raf = 0, this.last = 0, this.acc = 0, this.onVis = () => {
			this.background && this.mode === "interval" || (document.hidden ? this.stop() : this.restart());
		};
	}
	static {
		this.styles = s`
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
					t < r || (t = this.since ? Math.max(0, r - Yu) : 0, this.emit(1e3));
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
		this.target && Ho(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return c``;
	}
};
q([f({ type: String })], Xu.prototype, "target", void 0), q([f({ type: Number })], Xu.prototype, "interval", void 0), q([f({
	type: String,
	attribute: "interval-key"
})], Xu.prototype, "intervalKey", void 0), q([f({
	type: String,
	attribute: "running-key"
})], Xu.prototype, "runningKey", void 0), q([f({ type: String })], Xu.prototype, "mode", void 0), q([f({ type: Boolean })], Xu.prototype, "background", void 0), q([f({ type: Boolean })], Xu.prototype, "patient", void 0), q([f({ type: String })], Xu.prototype, "since", void 0), q([f({
	type: Boolean,
	attribute: "dispatch-event"
})], Xu.prototype, "dispatchEventFlag", void 0), Xu = q([d(Ju)], Xu);
// src/addons/interactive/trigger-core.ts
function Zu(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = e;
	for (let e of n.split(".")) {
		if (typeof r != "object" || !r || e === "__proto__" || e === "constructor" || e === "prototype") return;
		r = r[e];
	}
	return r;
}
function Qu(e) {
	return typeof e == "string" ? e !== "" && e !== "false" && e !== "0" : !!e;
}
function $u(e, t) {
	let n = (e) => Number(e), r = [];
	t.equals !== "" && r.push(String(e) === t.equals), t.not !== "" && r.push(e != null && String(e) !== t.not);
	let i = (t, r) => {
		let i = typeof e == "number" ? e : e == null || e === "" ? NaN : Number(e);
		return Number.isFinite(i) && Number.isFinite(n(t)) && r(i, n(t));
	};
	return t.gt !== "" && r.push(i(t.gt, (e, t) => e > t)), t.gte !== "" && r.push(i(t.gte, (e, t) => e >= t)), t.lt !== "" && r.push(i(t.lt, (e, t) => e < t)), t.lte !== "" && r.push(i(t.lte, (e, t) => e <= t)), (t.truthy || r.length === 0) && r.push(Qu(e)), r.every(Boolean);
}
var ed = class {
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
}, td = (e) => e < 0 ? 0 : e > 1 ? 1 : e, nd = .5, rd = .02, id = class {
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
			vel: td(Math.abs(this.speed) / e),
			peak: t,
			peakVel: td(t / e),
			moving: Math.abs(this.speed) > rd * e
		};
	}
	update(e, t) {
		this.lastValues = t;
		let n = this.prev ? (e - this.prevT) / 1e3 : 0;
		if (!this.prev || this.prev.length !== t.length || n <= 0 || n > nd) return this.prev = t, this.prevT = e, this.lastT = e, this.speed = 0, this.accel = 0, this.peaks = [], this.output();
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
function ad(e, t, n, r) {
	let i = Math.round(Math.min(t, n)), a = Math.round(Math.max(t, n)), o = i + td(Number.isFinite(e) ? e : 0) * (a - i), s = Math.round(o);
	if (!r || r.length === 0) return Math.max(i, Math.min(a, s));
	let c = new Set(r.map((e) => (Math.round(e) % 12 + 12) % 12)), l = Math.max(i, Math.min(a, s)), u = Infinity;
	for (let e = i; e <= a; e++) {
		if (!c.has((e - i) % 12)) continue;
		let t = Math.abs(e - o);
		t < u && (u = t, l = e);
	}
	return l;
}
function od(e) {
	let t = e.split(",").map((e) => Number(e.trim()));
	if (t.length === 2 && t.every((e) => Number.isFinite(e) && e >= 0 && e <= 127)) return [t[0], t[1]];
}
function sd(e) {
	let t = e.trim();
	if (!t) return;
	let n = t.split(",").map((e) => Number(e.trim()));
	return n.every((e) => Number.isFinite(e)) ? n : void 0;
}
// src/addons/interactive/trigger.ts
var cd = "sonic-trigger", ld = 100, ud = 2e3, dd = [
	"equals",
	"not",
	"gt",
	"gte",
	"lt",
	"lte"
], fd = [
	"gt",
	"gte",
	"lt",
	"lte"
], pd = 36e5;
function md(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of dd) {
		if (!(e in t)) continue;
		let i = t[e];
		i === null || i === "" ? n[e] = "" : typeof i == "string" || typeof i == "number" && Number.isFinite(i) || typeof i == "boolean" ? n[e] = String(i) : r.push(e);
	}
	let i = U(t.truthy);
	i !== void 0 && (n.truthy = i);
	let a = ne(t.holdMs, 0, pd);
	a !== void 0 && (n.holdMs = a);
	let o = ne(t.cooldownMs, 0, pd);
	o !== void 0 && (n.cooldownMs = o), t.mode === "edge" || t.mode === "repeat" ? n.mode = t.mode : t.mode !== void 0 && t.mode !== null && t.mode !== "" && r.push("mode");
	let s = U(t.disabled);
	return s !== void 0 && (n.disabled = s), {
		settings: n,
		invalid: r
	};
}
var Z = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.key = "", this.equals = "", this.not = "", this.gt = "", this.gte = "", this.lt = "", this.lte = "", this.truthy = !1, this.holdMs = 0, this.cooldownMs = 1e3, this.mode = "edge", this.target = "", this.type = "trigger", this.endType = "", this.payload = "", this.disabled = !1, this.emit = "", this.emitProvider = "", this.emitTrigger = "", this.note = "60", this.noteKey = "", this.noteRange = "48,72", this.scale = "", this.velSource = "", this.velKey = "vel", this.velMin = .3, this.durS = .25, this.ch = 0, this.stateProvider = "", this.outDataProvider = "", this.params = "", this.machine = new ed({
			holdMs: 0,
			cooldownMs: 1e3,
			mode: "edge"
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.velData = void 0, this.unlistenVel = null, this.emitCount = 0, this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.held = null, this.lastNote = null, this.lastVel = 0;
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenVelocity(), this.listenParams(), this.initEmit(), this.timer = window.setInterval(() => this.evaluate(), ld);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenVel?.(), this.unlistenVel = null, this.unlistenParams?.(), this.unlistenParams = null, this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]), this.held = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen(), e.has("velSource") && this.listenVelocity(), e.has("emitTrigger") && this.initEmit(), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("disabled") && this.settings().disabled && this.suspend(), (e.has("stateProvider") || e.has("outDataProvider")) && (this.published = "", this.publish(Zu(this.data, this.key)));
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
		e && (this.unlistenParams = V(e, (e) => {
			let t = this.settings().disabled, { settings: n, invalid: r } = md(e);
			this.live = n, this.liveInvalid = r, !t && this.settings().disabled && this.suspend(), this.evaluate();
		}));
	}
	configError(e) {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		for (let t of fd) if (e[t] !== "" && !Number.isFinite(Number(e[t]))) return `${t} : nombre attendu (reçu "${e[t]}")`;
		if (this.mode !== "edge" && this.mode !== "repeat" && this.live.mode === void 0) return `mode inconnu : "${String(this.mode)}" (edge | repeat)`;
		let t = this.payload.trim();
		if (t) {
			if (t.length > ud) return `payload trop long (> ${ud} caractères) : ignoré`;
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
		return c``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = V(e, (e) => {
			this.data = e, this.evaluate();
		}));
	}
	listenVelocity() {
		this.unlistenVel?.(), this.unlistenVel = null, this.velData = void 0;
		let e = this.velSource.trim();
		e && (this.unlistenVel = V(e, (e) => {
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
		let t = Zu(this.velSource.trim() === this.source.trim() ? this.data : this.velData, this.velKey.trim() || "vel"), n = typeof t == "number" ? t : Number(t), r = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
		return Math.round((e + (1 - e) * r) * 1e3) / 1e3;
	}
	pickNote(e) {
		let t = this.noteKey.trim();
		if (!t) {
			let e = Number(this.note);
			return Number.isFinite(e) && String(this.note).trim() !== "" ? Math.round(e) : this.note.trim() || 60;
		}
		let n = Zu(e, t), r = typeof n == "number" ? n : Number(n), [i, a] = od(this.noteRange) ?? [48, 72];
		return ad(r, i, a, sd(this.scale));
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
		let n = Zu(this.data, this.key), r = !t.disabled && $u(n, t), i = this.machine.step(e, r), a = this.target.trim();
		for (let e of i) e === "fire" ? this.emitFire(this.data) : this.emitEnd(), a && (e === "fire" ? Ho(a, {
			type: this.type || "trigger",
			payload: this.buildPayload(n)
		}) : this.endType.trim() && Ho(a, {
			type: this.endType.trim(),
			payload: { value: n }
		}));
		this.publish(n);
	}
	buildPayload(e) {
		let t = {}, n = this.payload.trim();
		if (n && n.length <= ud) try {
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
			value: Zu(this.data, this.key) ?? null,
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
q([f({ type: String })], Z.prototype, "source", void 0), q([f({ type: String })], Z.prototype, "key", void 0), q([f({ type: String })], Z.prototype, "equals", void 0), q([f({ type: String })], Z.prototype, "not", void 0), q([f({ type: String })], Z.prototype, "gt", void 0), q([f({ type: String })], Z.prototype, "gte", void 0), q([f({ type: String })], Z.prototype, "lt", void 0), q([f({ type: String })], Z.prototype, "lte", void 0), q([f({ type: Boolean })], Z.prototype, "truthy", void 0), q([f({
	type: Number,
	attribute: "hold-ms"
})], Z.prototype, "holdMs", void 0), q([f({
	type: Number,
	attribute: "cooldown-ms"
})], Z.prototype, "cooldownMs", void 0), q([f({ type: String })], Z.prototype, "mode", void 0), q([f({ type: String })], Z.prototype, "target", void 0), q([f({ type: String })], Z.prototype, "type", void 0), q([f({
	type: String,
	attribute: "end-type"
})], Z.prototype, "endType", void 0), q([f({ type: String })], Z.prototype, "payload", void 0), q([f({ type: Boolean })], Z.prototype, "disabled", void 0), q([f({ type: String })], Z.prototype, "emit", void 0), q([f({
	type: String,
	attribute: "emit-provider"
})], Z.prototype, "emitProvider", void 0), q([f({
	type: String,
	attribute: "emit-trigger"
})], Z.prototype, "emitTrigger", void 0), q([f({ type: String })], Z.prototype, "note", void 0), q([f({
	type: String,
	attribute: "note-key"
})], Z.prototype, "noteKey", void 0), q([f({
	type: String,
	attribute: "note-range"
})], Z.prototype, "noteRange", void 0), q([f({ type: String })], Z.prototype, "scale", void 0), q([f({
	type: String,
	attribute: "vel-source"
})], Z.prototype, "velSource", void 0), q([f({
	type: String,
	attribute: "vel-key"
})], Z.prototype, "velKey", void 0), q([f({
	type: Number,
	attribute: "vel-min"
})], Z.prototype, "velMin", void 0), q([f({
	type: Number,
	attribute: "dur-s"
})], Z.prototype, "durS", void 0), q([f({ type: Number })], Z.prototype, "ch", void 0), q([f({
	type: String,
	attribute: "state-provider"
})], Z.prototype, "stateProvider", void 0), q([f({
	type: String,
	attribute: "out-data-provider"
})], Z.prototype, "outDataProvider", void 0), q([f({ type: String })], Z.prototype, "params", void 0), Z = q([d(cd)], Z);
// src/addons/interactive/motion.ts
var hd = "sonic-motion", gd = 50, _d = 6e4, vd = [
	"smoothMs",
	"speedMax",
	"idleMs",
	"peakMs"
];
function yd(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of vd) {
		let i = t[e];
		if (i == null || i === "") continue;
		let a = e === "speedMax" ? ne(i, .001, 1e6) : ne(i, 0, _d);
		a === void 0 || typeof i == "boolean" || typeof i == "object" ? r.push(e) : n[e] = a;
	}
	return {
		settings: n,
		invalid: r
	};
}
var bd = {
	value: 0,
	values: [],
	speed: 0,
	accel: 0,
	vel: 0,
	peak: 0,
	peakVel: 0,
	moving: !1
}, xd = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.keys = "", this.smoothMs = 60, this.speedMax = 2, this.idleMs = 120, this.peakMs = 150, this.outDataProvider = "", this.params = "", this.tracker = new id({
			smoothMs: 60,
			speedMax: 2,
			idleMs: 120,
			peakMs: 150
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.last = bd, this.live = {}, this.liveInvalid = [], this.unlistenParams = null;
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenParams(), this.publish(this.last), this.timer = window.setInterval(() => this.idle(), gd);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenParams?.(), this.unlistenParams = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("keys")) && (this.tracker.reset(), this.last = bd, this.listen(), this.publish(this.last)), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("outDataProvider") && (this.published = "", this.publish(this.last));
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = V(e, (e) => {
			let { settings: t, invalid: n } = yd(e);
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
		return c``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = V(e, (e) => {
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
			let t = Zu(this.data, e), r = typeof t == "number" ? t : t == null || t === "" ? NaN : Number(t);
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
q([f({ type: String })], xd.prototype, "source", void 0), q([f({ type: String })], xd.prototype, "keys", void 0), q([f({
	type: Number,
	attribute: "smooth-ms"
})], xd.prototype, "smoothMs", void 0), q([f({
	type: Number,
	attribute: "speed-max"
})], xd.prototype, "speedMax", void 0), q([f({
	type: Number,
	attribute: "idle-ms"
})], xd.prototype, "idleMs", void 0), q([f({
	type: Number,
	attribute: "peak-ms"
})], xd.prototype, "peakMs", void 0), q([f({
	type: String,
	attribute: "out-data-provider"
})], xd.prototype, "outDataProvider", void 0), q([f({ type: String })], xd.prototype, "params", void 0), xd = q([d(hd)], xd);
// src/addons/interactive/matrix.ts
var Sd = "sonic-matrix";
function Cd(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function wd(e, t) {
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
function Td(e) {
	let t = (e ?? "").trim();
	if (!t) return;
	let n = Number(t);
	return Number.isFinite(n) ? n : t;
}
var Ed = class extends T(o) {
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
		this.styles = s`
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
		let e = this.props, t = e ? Cd(e, this.key) : void 0;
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
		let e = this.props, t = e ? Cd(e, this.ghostKey) : void 0;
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
			let e = this.props, t = e ? Cd(e, this.labelKey) : void 0;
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
		}, o = Td(this.paintValue);
		o !== void 0 && (a.paint = o);
		let s = {
			type: "matrix:cell",
			payload: a
		};
		this.target && Ho(this.target, s), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: s,
			bubbles: !0,
			composed: !0
		}));
	}
	paintTo(e) {
		let t = this.stroke;
		if (!t) return;
		let n = this.readGrid()[0]?.length ?? 0, r = t.last ? wd(t.last, e) : [e];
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
		return c`<canvas
      @click=${this.onClick}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onUp}
    ></canvas>`;
	}
};
q([f({ type: String })], Ed.prototype, "key", void 0), q([f({ type: Number })], Ed.prototype, "cols", void 0), q([f({ type: Object })], Ed.prototype, "palette", void 0), q([f({ type: String })], Ed.prototype, "cell", void 0), q([f({ type: Number })], Ed.prototype, "gap", void 0), q([f({ type: Number })], Ed.prototype, "radius", void 0), q([f({
	type: String,
	attribute: "ghost-key"
})], Ed.prototype, "ghostKey", void 0), q([f({
	type: String,
	attribute: "label-key"
})], Ed.prototype, "labelKey", void 0), q([f({ type: String })], Ed.prototype, "target", void 0), q([f({
	type: String,
	reflect: !0
})], Ed.prototype, "emit", void 0), q([f({
	type: Boolean,
	reflect: !0
})], Ed.prototype, "paint", void 0), q([f({
	type: String,
	attribute: "paint-value"
})], Ed.prototype, "paintValue", void 0), q([f({
	type: Boolean,
	attribute: "dispatch-event"
})], Ed.prototype, "dispatchEventFlag", void 0), q([p("canvas")], Ed.prototype, "canvas", void 0), Ed = q([d(Sd)], Ed);
// src/addons/interactive/notify.ts
var Dd = "sonic-notify", Od = [
	"success",
	"error",
	"warning",
	"info"
];
function kd(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function Ad(e, t = {}) {
	if (e == null || e === !1 || e === "") return [];
	if (Array.isArray(e)) return e.flatMap((e) => Ad(e, t));
	if (typeof e == "string" || typeof e == "number") return [{
		...t,
		text: String(e).slice(0, 500)
	}];
	if (typeof e != "object") return [];
	let n = e, r = n.text ?? n.message ?? n.content ?? n.error;
	if (typeof r != "string" || !r.trim()) return [];
	let i = typeof n.status == "string" && Od.includes(n.status) ? n.status : t.status;
	return [{
		text: r.slice(0, 500),
		label: typeof n.label == "string" ? n.label.slice(0, 120) : t.label,
		status: i,
		preserve: typeof n.preserve == "boolean" ? n.preserve : t.preserve
	}];
}
var jd = class extends o {
	constructor(...e) {
		super(...e), this.watch = "", this.status = "", this.label = "", this.preserve = !1, this.initial = !1, this.off = null, this.last = null, this.primed = !1;
	}
	static {
		this.styles = s`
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
		e && (this.off = V(e, (e) => this.onValue(e)), queueMicrotask(() => {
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
		let n = Ad(e).length === 0;
		if (t === this.last || (this.last = n ? null : t, !this.primed || n)) return;
		let r = {
			status: Od.includes(this.status) ? this.status : void 0,
			label: this.label || void 0,
			preserve: this.preserve || void 0
		};
		for (let t of Ad(e, r)) E.add({
			text: kd(t.text),
			...t.label ? { label: kd(t.label) } : {},
			...t.status ? { status: t.status } : {},
			...t.preserve ? { preserve: !0 } : {}
		});
	}
};
q([f({ type: String })], jd.prototype, "watch", void 0), q([f({ type: String })], jd.prototype, "status", void 0), q([f({ type: String })], jd.prototype, "label", void 0), q([f({ type: Boolean })], jd.prototype, "preserve", void 0), q([f({ type: Boolean })], jd.prototype, "initial", void 0), jd = q([d(Dd)], jd);
// src/addons/interactive/css-vars.ts
var Md = "sonic-css-vars", Nd = /^--sc-[a-z0-9-]{1,40}$/, Pd = "var\\(--sc-[a-z0-9-]{1,40}\\)", Fd = "#[0-9a-f]{3,8}", Id = RegExp(`^(${Fd}|rgba?\\(\\s*[0-9.,%\\s/]{3,40}\\)|hsla?\\(\\s*[0-9a-z.,%\\s/]{3,40}\\)|[a-z]{3,24}|${Pd}|color-mix\\(in srgb,\\s*(${Pd}|${Fd})\\s+[0-9]{1,3}%,\\s*(${Pd}|${Fd}|transparent)\\s*\\))$`, "i"), Ld = /^--sc-([a-z]{1,12}-)?rounded(-[a-z0-9]{1,8})?$/, Rd = RegExp(`^(0|[0-9]{1,3}(\\.[0-9]{1,3})?(px|rem|em|%)|${Pd})$`);
function zd(e, t) {
	return e === "color-scheme" ? t === "light" || t === "dark" || t === "light dark" : Nd.test(e) ? typeof t == "number" ? Number.isFinite(t) : typeof t != "string" || t.length > 120 ? !1 : Ld.test(e) ? Rd.test(t.trim()) : Id.test(t.trim()) : !1;
}
var Bd = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.global = !1, this.off = null, this.applied = /* @__PURE__ */ new Set();
	}
	static {
		this.styles = s`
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
			this.off = V(e, (e) => this.apply(e));
			try {
				this.apply(B(_(e).get?.()));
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
			for (let [r, i] of Object.entries(e)) if (zd(r, i)) {
				for (let e of n) e.style.setProperty(r, typeof i == "string" ? i.trim() : String(i));
				t.add(r);
			}
		}
		for (let e of this.applied) if (!t.has(e)) for (let t of n) t.style.removeProperty(e);
		this.applied = t;
	}
	render() {
		return c`<slot></slot>`;
	}
};
q([f({ type: String })], Bd.prototype, "source", void 0), q([f({ type: Boolean })], Bd.prototype, "global", void 0), Bd = q([d(Md)], Bd);
// src/addons/interactive/slider.ts
var Vd = class extends o {
	constructor(...e) {
		super(...e), this.formDataProvider = "", this.name = "", this.label = "", this.unit = "", this.min = 0, this.max = 100, this.step = 1, this.decimals = -1, this.disabled = !1, this.noGrouping = !1, this.value = NaN, this.displayFactor = 1, this.displayOffset = 0, this.current = null, this.stop = null, this.path = "";
	}
	static {
		this.styles = s`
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
		n === this.path && this.stop || (this.stop?.(), this.stop = null, this.path = n, n && (this.stop = V(n, (e) => {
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
		return c`
      <div class="head" part="head">
        ${this.label ? c`<span class="lab" part="label">${this.label}</span>` : l}
        <span class="val" part="value">${i}${this.unit ? c`<span class="unit">${a}</span>` : l}</span>
      </div>
      <input part="input" type="range" .min=${String(this.min)} .max=${String(this.max)} .step=${String(this.step)} .value=${String(t)}
        ?disabled=${this.disabled} aria-label=${this.label || this.name} aria-valuetext=${i + a} @input=${(e) => this.onInput(e)} />
    `;
	}
};
q([f({ type: String })], Vd.prototype, "formDataProvider", void 0), q([f({ type: String })], Vd.prototype, "name", void 0), q([f({ type: String })], Vd.prototype, "label", void 0), q([f({ type: String })], Vd.prototype, "unit", void 0), q([f({ type: Number })], Vd.prototype, "min", void 0), q([f({ type: Number })], Vd.prototype, "max", void 0), q([f({ type: Number })], Vd.prototype, "step", void 0), q([f({ type: Number })], Vd.prototype, "decimals", void 0), q([f({
	type: Boolean,
	reflect: !0
})], Vd.prototype, "disabled", void 0), q([f({
	type: Boolean,
	attribute: "no-grouping"
})], Vd.prototype, "noGrouping", void 0), q([f({ type: Number })], Vd.prototype, "value", void 0), q([f({
	type: Number,
	attribute: "display-factor"
})], Vd.prototype, "displayFactor", void 0), q([f({
	type: Number,
	attribute: "display-offset"
})], Vd.prototype, "displayOffset", void 0), q([m()], Vd.prototype, "current", void 0), Vd = q([d("sonic-slider")], Vd);
// src/addons/interactive/drag-core.ts
function Hd(e, t, n) {
	return e * e + t * t > n * n;
}
function Ud(e, t, n, r) {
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
function Wd(e, t) {
	return e ? t && e.id === t ? "origin" : e.disabled ? "blocked" : "valid" : "none";
}
function Gd(e, t, n) {
	return e === "valid" ? t ? `→ ${t}` : "→ Déposer ici" : e === "blocked" ? n.blocked : e === "origin" ? n.origin : n.hint;
}
// src/addons/interactive/drag.ts
var Kd = /* @__PURE__ */ new Set(), qd = class extends o {
	constructor(...e) {
		super(...e), this.dropId = "", this.group = "", this.label = "", this.disabled = !1, this.disabledLabel = "", this.saved = null;
	}
	static {
		this.styles = s`
    :host {
      display: block;
      position: relative;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), Kd.add(this);
	}
	disconnectedCallback() {
		Kd.delete(this), this.look("idle"), super.disconnectedCallback();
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
		return c`<slot></slot>`;
	}
};
q([f({
	type: String,
	attribute: "drop-id"
})], qd.prototype, "dropId", void 0), q([f({ type: String })], qd.prototype, "group", void 0), q([f({ type: String })], qd.prototype, "label", void 0), q([f({ type: Boolean })], qd.prototype, "disabled", void 0), q([f({
	type: String,
	attribute: "disabled-label"
})], qd.prototype, "disabledLabel", void 0), qd = q([d("sonic-drop")], qd);
function Jd(e) {
	let t = e;
	for (; t;) {
		if (t instanceof HTMLElement && t.tagName === "SONIC-THEME") return t;
		t = t.parentElement ?? null ?? t.getRootNode().host ?? null;
	}
	return document.body;
}
function Yd(e) {
	let t = e.parentElement;
	for (; t;) {
		let e = getComputedStyle(t);
		if (/(auto|scroll)/.test(e.overflowX) && t.scrollWidth > t.clientWidth || /(auto|scroll)/.test(e.overflowY) && t.scrollHeight > t.clientHeight) return t;
		t = t.parentElement;
	}
	return null;
}
var Xd = 48, Zd = class extends o {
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
			this.active ? (e.preventDefault(), this.follow()) : this.touch ? Hd(t, n, 8) && this.reset() : Hd(t, n, 5) && this.activate();
		}, this.onUp = (e) => {
			e.pointerId === this.pointerId && this.finish(this.active && this.state === "valid");
		}, this.onCancel = (e) => {
			e.pointerId === this.pointerId && (this.active ? this.finish(!1) : this.reset());
		}, this.onKey = (e) => {
			e.key === "Escape" && this.active && (e.preventDefault(), this.finish(!1));
		}, this.tick = () => {
			if (!this.active) return;
			let e = this.y < Xd ? -12 : this.y > innerHeight - Xd ? 12 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller, n = e !== 0;
			if (t) {
				let e = t.getBoundingClientRect(), r = this.x < e.left + Xd ? -14 : this.x > e.right - Xd ? 14 : 0, i = this.y < e.top + Xd ? -12 : this.y > e.bottom - Xd ? 12 : 0;
				(r || i) && (t.scrollBy(r, i), n = !0);
			}
			n && this.follow(), this.raf = requestAnimationFrame(this.tick);
		};
	}
	static {
		this.styles = s`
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
		this.grabDX = this.startX - e.left, this.grabDY = this.startY - e.top, this.scroller = Yd(this), this.sourceStyle = this.getAttribute("style"), this.setAttribute("style", `${this.sourceStyle ? this.sourceStyle + ";" : ""}opacity:.38;outline:1.5px dashed color-mix(in srgb, var(--sc-base-content, #000) 40%, transparent);outline-offset:-2px;`), this.buildGhost(e);
		for (let e of Kd) e.group === this.group && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available");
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
		a.style.cssText = "margin-top:6px;font-size:12px;font-weight:500;display:inline-block;padding:2px 6px;border-radius:4px", r.append(i, a), Jd(this).appendChild(r), this.ghost = r, this.badge = a;
	}
	follow() {
		if (!this.ghost || !this.badge) return;
		let e = this.reduced ? "" : " rotate(1.5deg) scale(1.02)";
		this.ghost.style.transform = `translate(${this.x - this.grabDX}px, ${this.y - this.grabDY}px)${e}`;
		let t = [...Kd].filter((e) => e.group === this.group && e.isConnected), n = Ud(t.map((e) => e.info()), this.x, this.y, this.group), r = n ? t.find((e) => e.dropId === n.id) ?? null : null, i = Wd(n, this.origin);
		if (r !== this.zone || i !== this.state) {
			let e = this.zone;
			e && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available"), r && r.look(i === "valid" ? "valid" : i === "blocked" ? "blocked" : "origin"), this.zone = r, this.state = i;
			let t = (r?.disabledLabel || "").trim() || this.blockedLabel;
			this.badge.textContent = Gd(i, r?.label ?? "", {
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
			this.target && this.type && Ho(this.target, {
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
		for (let e of Kd) e.look("idle");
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
		return c`<slot></slot>`;
	}
};
q([f({
	type: String,
	attribute: "drag-id"
})], Zd.prototype, "dragId", void 0), q([f({ type: String })], Zd.prototype, "group", void 0), q([f({ type: String })], Zd.prototype, "label", void 0), q([f({ type: String })], Zd.prototype, "origin", void 0), q([f({
	type: Boolean,
	reflect: !0
})], Zd.prototype, "disabled", void 0), q([f({ type: String })], Zd.prototype, "target", void 0), q([f({ type: String })], Zd.prototype, "type", void 0), q([f({
	type: Number,
	attribute: "hold-delay"
})], Zd.prototype, "holdDelay", void 0), q([f({ type: String })], Zd.prototype, "hint", void 0), q([f({
	type: String,
	attribute: "origin-label"
})], Zd.prototype, "originLabel", void 0), q([f({
	type: String,
	attribute: "blocked-label"
})], Zd.prototype, "blockedLabel", void 0), Zd = q([d("sonic-drag")], Zd);
var Qd = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl|oklch)a?\([\d\s.,%/deg+-]{3,60}\)|var\(--[\w-]{1,60}\))$/i;
function $d(e) {
	return typeof e == "string" && Qd.test(e.trim()) ? e.trim() : "";
}
var ef = (e) => typeof e == "string" ? e.trim() : typeof e == "number" && Number.isFinite(e) ? String(e) : "";
function tf(e) {
	let t = Array.isArray(e) ? e : e && typeof e == "object" ? [e] : [], n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (r.length >= 400) break;
		let t = e && typeof e == "object" ? e : {}, i = ef(t.from), a = ef(t.to), o = JSON.stringify([i, a]);
		if (!i || !a || n.has(o)) continue;
		n.add(o);
		let s = $d(t.color);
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
function nf(e) {
	let t = e.indexOf(".");
	return t < 0 ? e : e.slice(0, t);
}
function rf(e, t, n) {
	if (t === n) return !0;
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = nf(t.from);
		r.set(e, [...r.get(e) ?? [], nf(t.to)]);
	}
	let i = /* @__PURE__ */ new Set([n]), a = [n];
	for (; a.length;) for (let e of r.get(a.pop()) ?? []) {
		if (e === t) return !0;
		i.has(e) || (i.add(e), a.push(e));
	}
	return !1;
}
function af(e) {
	let t = nf(e), n = Number(t), r = Number.isFinite(n) && t !== "" ? n : 0;
	if (!Number.isFinite(n)) for (let e of t) r = (r * 31 + e.charCodeAt(0)) % 9973;
	return `hsl(${Math.round(((r * 137.508 + 15) % 360 + 360) % 360)} 85% 62%)`;
}
var of = {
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
}, sf = (e) => Math.round(e * 10) / 10;
function cf(e, t, n = "", r = "") {
	let i = Math.hypot(t.x - e.x, t.y - e.y), a = (n, r) => {
		if (r) {
			let e = Math.min(140, 16 + i * .4);
			return {
				x: n.x + of[r].x * e,
				y: n.y + of[r].y * e
			};
		}
		let a = n === e ? t : e;
		return {
			x: n.x + (a.x - n.x) * .25,
			y: Math.max(e.y, t.y) + Math.min(90, 10 + i * .22)
		};
	}, o = a(e, n), s = a(t, r);
	return `M${sf(e.x)} ${sf(e.y)}C${sf(o.x)} ${sf(o.y)} ${sf(s.x)} ${sf(s.y)} ${sf(t.x)} ${sf(t.y)}`;
}
function lf(e, t, n, r = 34) {
	let i = null, a = r;
	for (let r of e) {
		let e = Math.hypot(r.x - t, r.y - n);
		e <= a && (i = r, a = e);
	}
	return i;
}
// src/addons/interactive/cables.ts
var uf = /* @__PURE__ */ new Set(), df = /* @__PURE__ */ new Set();
function ff(e) {
	for (let t of df) if (t.group === e.group) return t;
}
function pf(e, t) {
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
var mf = class extends o {
	constructor(...e) {
		super(...e), this.jackId = "", this.kind = "in", this.group = "", this.label = "", this.color = "", this.side = "", this.multiple = !1, this.signal = "", this.disabled = !1, this.disabledLabel = "", this.look = "", this.tint = "";
	}
	static {
		this.styles = s`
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
		super.connectedCallback(), uf.add(this), ff(this)?.refresh();
	}
	disconnectedCallback() {
		uf.delete(this), ff(this)?.lost(this), super.disconnectedCallback();
	}
	updated(e) {
		this.toggleAttribute("absent", !this.jackId), [
			"jackId",
			"group",
			"kind",
			"side",
			"color"
		].some((t) => e.has(t)) && ff(this)?.refresh();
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
		(e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), ff(this)?.unplugAll(this));
	}
	render() {
		let e = $d(this.tint) || $d(this.color) || af(this.jackId);
		return c`<button
      type="button"
      style="--c:${e}"
      data-look=${this.look || l}
      aria-label=${`${this.kind === "out" ? "Sortie" : "Entrée"} ${this.label || this.jackId}`}
      aria-pressed=${this.look === "held" ? "true" : "false"}
      ?disabled=${!this.jackId}
      @pointerdown=${(e) => ff(this)?.press(this, e)}
      @click=${() => ff(this)?.tap(this)}
      @keydown=${(e) => this.onKey(e)}
    ><i part="socket"></i><slot></slot></button>`;
	}
};
q([f({
	type: String,
	attribute: "jack-id"
})], mf.prototype, "jackId", void 0), q([f({
	type: String,
	reflect: !0
})], mf.prototype, "kind", void 0), q([f({ type: String })], mf.prototype, "group", void 0), q([f({ type: String })], mf.prototype, "label", void 0), q([f({ type: String })], mf.prototype, "color", void 0), q([f({ type: String })], mf.prototype, "side", void 0), q([f({ type: Boolean })], mf.prototype, "multiple", void 0), q([f({ type: String })], mf.prototype, "signal", void 0), q([f({ type: Boolean })], mf.prototype, "disabled", void 0), q([f({
	type: String,
	attribute: "disabled-label"
})], mf.prototype, "disabledLabel", void 0), q([m()], mf.prototype, "look", void 0), q([m()], mf.prototype, "tint", void 0), mf = q([d("sonic-jack")], mf);
var hf = 48, gf = class extends o {
	constructor(...e) {
		super(...e), this.group = "", this.links = "", this.target = "", this.acyclic = !1, this.flow = !1, this.loopLabel = "Ça ferait une boucle", this.signalLabel = "Prises incompatibles", this.blockedLabel = "Impossible ici", this.wires = [], this.loose = null, this.notice = null, this.noticeTimer = 0, this.list = [], this.stop = null, this.resize = null, this.raf = 0, this.held = null, this.pressed = null, this.dragging = !1, this.x = 0, this.y = 0, this.aim = null, this.scroller = null, this.scrollRaf = 0, this.refresh = () => {
			!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
				this.raf = 0, this.draw();
			}));
		}, this.onMove = (e) => {
			let t = this.pressed;
			if (t && e.pointerId === t.id) {
				if (this.x = e.clientX, this.y = e.clientY, !this.dragging) {
					if (!Hd(this.x - t.x, this.y - t.y, 5)) return;
					this.held = null, this.dragging = !0, this.hold(t.jack), this.scroller = Yd(this), document.documentElement.style.cursor = "grabbing", this.scrollRaf = requestAnimationFrame(this.autoScroll);
				}
				e.preventDefault(), this.seek();
			}
		}, this.autoScroll = () => {
			if (!this.dragging) return;
			let e = this.y < hf ? -10 : this.y > innerHeight - hf ? 10 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller;
			if (t) {
				let e = t.getBoundingClientRect();
				t.scrollBy(this.x < e.left + hf ? -10 : this.x > e.right - hf ? 10 : 0, this.y < e.top + hf ? -10 : this.y > e.bottom - hf ? 10 : 0);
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
		this.styles = s`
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
		super.connectedCallback(), df.add(this), this.bind(), typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(this.refresh), this.resize.observe(this)), window.addEventListener("resize", this.refresh), window.addEventListener("scroll", this.refresh, {
			capture: !0,
			passive: !0
		});
	}
	disconnectedCallback() {
		this.release(), df.delete(this), this.stop?.(), this.stop = null, this.resize?.disconnect(), window.removeEventListener("resize", this.refresh), window.removeEventListener("scroll", this.refresh, !0), cancelAnimationFrame(this.raf), this.raf = 0, clearTimeout(this.noticeTimer), this.notice = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("links") && e.get("links") !== void 0 && this.bind(), e.has("group") && this.refresh();
	}
	bind() {
		this.stop?.(), this.stop = null;
		let e = this.links?.trim();
		e && (this.stop = V(e, (e) => {
			this.list = tf(e), this.refresh();
		}));
	}
	mine() {
		return [...uf].filter((e) => e.group === this.group && e.jackId);
	}
	colorOf(e, t) {
		return e.color || $d(t?.color) || af(e.from);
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
				d: cf(i(r.center()), i(s.center()), r.side, s.side),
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
			d: cf(a(i), a(r), t.fixed.side, this.aim && !n ? this.aim.side : ""),
			color: o ? $d(o.color) || af(o.jackId) : "var(--sc-primary, #2563eb)",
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
		return rf(this.list.filter((e) => (e.from !== t.fixed.jackId || e.to !== t.moved) && (r.multiple || e.to !== r.jackId)), nf(n.jackId), nf(r.jackId)) ? this.loopLabel : "";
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
		this.target && Ho(this.target, {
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
		let t = lf(this.mine().filter((t) => t.kind === e.seek && t !== e.fixed).map((e) => ({
			jack: e,
			...e.center()
		})).filter((e) => Math.hypot(e.x - this.x, e.y - this.y) < 60 && pf(e.jack, e)), this.x, this.y)?.jack ?? null;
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
		return u`<g class=${n ? "cable refused" : "cable"}>
      <path class="under" d=${e}></path><path class="wire" d=${e} style="stroke:${t}"></path>
      ${this.flow ? u`<path class="flow" d=${e}></path>` : l}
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
		return c`<slot></slot>
      <svg aria-hidden="true">${this.wires.map((e) => this.cable(e.d, e.color))}${e ? this.cable(e.d, e.color, e.refused) : l}</svg>
      ${t ? c`<div class=${t.refused ? "tip refused" : "tip"} role="status" style="left:${t.x}%;top:${t.y}px;transform:translate(-${t.x}%,-100%)">${t.text}</div>` : l}`;
	}
};
q([f({ type: String })], gf.prototype, "group", void 0), q([f({ type: String })], gf.prototype, "links", void 0), q([f({ type: String })], gf.prototype, "target", void 0), q([f({ type: Boolean })], gf.prototype, "acyclic", void 0), q([f({ type: Boolean })], gf.prototype, "flow", void 0), q([f({
	type: String,
	attribute: "loop-label"
})], gf.prototype, "loopLabel", void 0), q([f({
	type: String,
	attribute: "signal-label"
})], gf.prototype, "signalLabel", void 0), q([f({
	type: String,
	attribute: "blocked-label"
})], gf.prototype, "blockedLabel", void 0), q([m()], gf.prototype, "wires", void 0), q([m()], gf.prototype, "loose", void 0), q([m()], gf.prototype, "notice", void 0), gf = q([d("sonic-cables")], gf);
// src/shared/concorde-compat.ts
var _f = Symbol.for("creative-stack.compat.if"), vf = Symbol.for("creative-stack.compat.value"), yf = Symbol("sonicValueFormat"), bf = Symbol.for("creative-stack.compat.props");
function xf(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function Sf(e, t) {
	let n = xf(e, t.key);
	return t.equals === "" ? t.not === "" ? t.gt === "" ? t.lt === "" ? !!n : Number(n) < Number(t.lt) : Number(n) > Number(t.gt) : String(n) !== t.not : String(n) === t.equals;
}
var Cf = [
	"dataprovider",
	"key",
	"equals",
	"not",
	"truthy",
	"gt",
	"lt"
], wf = /* @__PURE__ */ new WeakMap();
function Tf(e) {
	return {
		key: e.getAttribute("key") ?? "",
		equals: e.getAttribute("equals") ?? "",
		not: e.getAttribute("not") ?? "",
		truthy: e.hasAttribute("truthy"),
		gt: e.getAttribute("gt") ?? "",
		lt: e.getAttribute("lt") ?? ""
	};
}
function Ef(e) {
	return e.getAttribute("dataProvider") || C.getAncestorAttributeValue(e, "dataProvider") || null;
}
function Df(e) {
	let t = wf.get(e);
	t || (t = {
		rule: null,
		publisher: null,
		update: () => {
			let t = wf.get(e);
			t?.rule && t.publisher && t.last !== null && Sf(t.publisher.get(), t.rule) === t.last || e.requestUpdate();
		},
		observer: null,
		last: null
	}, wf.set(e, t)), Of(t), t.last = null;
	let n = Tf(e), r = n.key !== "" || n.truthy || n.equals !== "" || n.not !== "" || n.gt !== "" || n.lt !== "" ? Ef(e) : null;
	if (r) {
		let e = Gu(r);
		t.rule = n, t.publisher = e, e.onAssign(t.update, !1), e.onInternalMutation(t.update);
	} else t.rule = null;
	!t.observer && typeof MutationObserver < "u" && (t.observer = new MutationObserver(() => {
		Df(e), e.requestUpdate();
	}), t.observer.observe(e, {
		attributes: !0,
		attributeFilter: Cf
	}));
}
function Of(e) {
	e.publisher &&= (e.publisher.offAssign(e.update), e.publisher.offInternalMutation(e.update), null);
}
function kf(e) {
	let t = wf.get(e);
	t && (Of(t), t.observer?.disconnect(), t.observer = null);
}
var Af = /* @__PURE__ */ new WeakSet();
function jf(e) {
	Af.has(e) || (Af.add(e), e.addController({
		hostConnected: () => Df(e),
		hostDisconnected: () => kf(e)
	}));
}
function Mf(e) {
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, _f)) return;
	t[_f] = !0;
	let n = t.render;
	t.render = function() {
		jf(this);
		let e = wf.get(this);
		if (!e?.rule || !e.publisher) return n.call(this);
		let t = Sf(e.publisher.get(), e.rule);
		return e.last = t, t ? c`<slot></slot>` : l;
	};
}
function Nf(e, t) {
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
function Pf(e) {
	if (typeof e != "string") return !1;
	let t = e.trim().charAt(0);
	if (t !== "{" && t !== "[") return !1;
	try {
		return JSON.parse(e), !1;
	} catch {
		return !0;
	}
}
function Ff(e, t) {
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
function If(e) {
	let t = Ff(e.prototype, "props");
	if (!t?.desc.set) return;
	let { owner: n, desc: r } = t, i = n;
	if (Object.prototype.hasOwnProperty.call(i, bf)) return;
	i[bf] = !0;
	let a = r.set;
	Object.defineProperty(n, "props", {
		...r,
		set(e) {
			Pf(e) ? e != this._props && (this._props = e, this.publisher && this.publisher.get() != e && this.publisher.set(e), this.requestUpdate()) : a.call(this, e);
		}
	});
}
function Lf(e) {
	If(e);
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, vf)) return;
	t[vf] = !0, Object.prototype.hasOwnProperty.call(t, "format") || Object.defineProperty(t, "format", {
		configurable: !0,
		get() {
			return this[yf] ?? this.getAttribute("format") ?? "";
		},
		set(e) {
			let t = e == null ? void 0 : String(e);
			t !== this[yf] && (this[yf] = t, this.requestUpdate());
		}
	});
	let n = t.render;
	t.render = function() {
		let e = this.getAttribute("format") ?? this[yf] ?? "", t = this.props;
		return !e || typeof t == "object" || t === void 0 ? n.call(this) : c`${Nf(t, e)}<slot name="prefix"></slot><slot></slot
      ><slot name="suffix"></slot>`;
	};
}
function Rf(e, t, n) {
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
function zf(e) {
	let t = e.prototype, n = t._handleClosePop;
	if (!n || t.__sonicNestedPop) return;
	t.__sonicNestedPop = !0;
	let r = (t) => {
		let n = e.pops;
		if (!n) return;
		let r = t.composedPath();
		for (let e of [...n]) e.open && Rf(e, r, t.type) && e.hide?.();
	};
	t._handleClosePop = r, e.pops && e.pops.size > 0 && typeof document < "u" && (document.removeEventListener("pointerdown", n), document.removeEventListener("click", n), document.addEventListener("pointerdown", r), document.addEventListener("click", r));
}
var Bf = Symbol.for("creative-stack.compat.states"), Vf = Symbol("guardedStateAssign");
function Hf(e, t) {
	if (e === t) return !0;
	let n = (e) => e == null || typeof e != "object" && typeof e != "function";
	return !n(e) || !n(t) || e == null || t == null ? !1 : String(e) === String(t);
}
function Uf(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return /new Date\(\)[\s\S]{0,4}\.getTime\(\)|Date\.now\(\)/.test(t);
}
var Wf = /* @__PURE__ */ new WeakMap(), Gf = 0;
function Kf(e) {
	let t = Wf.get(e);
	return t === void 0 && (t = ++Gf, Wf.set(e, t)), t;
}
function qf(e) {
	let t = e.onStateAssign;
	if (typeof t != "function" || t[Vf]) return;
	let n = ((n) => {
		Hf(e.state, n) || t(n);
	});
	n[Vf] = !0, e.onStateAssign = n;
	let r = e.statePublisher;
	e.statePath && r && e.isConnected && (r.offAssign(t), r.onAssign(n, !1));
}
function Jf() {
	let e = this.state;
	(!Array.isArray(e) && A.isObject(e) || e == null) && (e = "");
	let t = this.handleStates(e);
	if (t.length > 0) return c`${t}`;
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
	return c`${O(n, (e) => Kf(e) + "" + r, (t) => {
		if (t?.hasAttribute("dataProviderExpression")) {
			let n = t.getAttribute("dataProviderExpression"), r = "", i = e, a = t.getAttribute(this.templateValueAttribute);
			if (this.inverted && (i = a, a = e), a == "" && (a = this.inverted ? "*" : "^$"), t.getAttribute("mode") == "patternMatching") {
				let e = new j(a);
				r = new j(n).stringify(e.match(i));
			} else {
				let e = new RegExp(a), t = (i + "").match(e);
				t && (r = t.shift()?.replace(e, n));
			}
			return c`<div style="display:contents" dataProvider="${r}">
          ${k(t)}
        </div>`;
		}
		return k(t);
	})}`;
}
function Yf(e) {
	let t = e.prototype;
	Object.prototype.hasOwnProperty.call(t, Bf) || (t[Bf] = !0, Uf(t.render) && (t.render = function() {
		return qf(this), Jf.call(this);
	}));
}
var Xf = Symbol.for("creative-stack.compat.fill");
function Zf(e, t, n) {
	if (typeof e[t] == "function" && typeof n != "function") return !0;
	for (let n = e; n; n = Object.getPrototypeOf(n)) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e) return !!e.get && !e.set;
	}
	return !1;
}
function Qf(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return t.includes("_templateFillListeners_") && !/["']function["']/.test(t);
}
function $f(e) {
	let t = e;
	return !t || typeof t != "object" ? !1 : Object.prototype.hasOwnProperty.call(t, Xf) ? !0 : !Qf(t.startTemplateFilling) || !Qf(t._publishTemplateFilling_) ? !1 : (t[Xf] = !0, t.startTemplateFilling = function(e) {
		if (this._templateFillListeners_.add(e), typeof this._value_ != "object") return;
		let t = this._value_;
		for (let n in t) {
			let r = n, i = t[n];
			e.propertyMap && e.propertyMap[n] && (r = e.propertyMap[n]), Zf(e, r, i) || e[n] !== void 0 && e[n] !== i && (e[r] = i);
		}
	}, t._publishTemplateFilling_ = function(e, t) {
		this._templateFillListeners_.forEach((n) => {
			let r = Object.getOwnPropertyDescriptor(n, e);
			if (r && !r.set && !r.writable) return;
			let i = n.propertyMap && n.propertyMap[e] ? n.propertyMap[e] : e;
			Zf(n, i, t) || n[i] !== void 0 && n[i] !== t && (n[i] = t);
		});
	}, !0);
}
var ep = Symbol.for("creative-stack.compat.subscriber");
function tp(e) {
	let t = e.prototype;
	if (typeof t.startPublisher != "function" || Object.prototype.hasOwnProperty.call(t, ep)) return;
	t[ep] = !0;
	let n = t.startPublisher;
	t.startPublisher = function() {
		return this.publisher && typeof this.publisher == "object" && $f(Object.getPrototypeOf(this.publisher)), n.call(this);
	};
}
var np = [
	"sonic-subscriber",
	"sonic-value",
	"sonic-states",
	"sonic-list",
	"sonic-if"
], rp = s`
  @media (prefers-reduced-motion: no-preference) {
    progress::-webkit-progress-value {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
    progress::-moz-progress-bar {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
  }
`;
function ip(e) {
	return (Array.isArray(e) ? e.flat(Infinity) : [e]).some((e) => {
		if (e === rp) return !0;
		let t = "";
		try {
			t = typeof e?.cssText == "string" ? e.cssText : typeof CSSStyleSheet < "u" && e instanceof CSSStyleSheet ? [...e.cssRules].map((e) => e.cssText).join("\n") : "";
		} catch {}
		return /(-webkit-progress-value|-moz-progress-bar)[^{]*\{[^}]*transition/.test(t);
	});
}
var ap = Symbol.for("creative-stack.compat.progress");
function op(e, t = "sonic-progress") {
	let n = e;
	if (!Object.prototype.hasOwnProperty.call(n, ap) && (n[ap] = !0, Array.isArray(n.elementStyles) && !ip(n.elementStyles) && (n.elementStyles.push(rp), typeof document < "u" && typeof document.querySelectorAll == "function"))) for (let e of document.querySelectorAll(t)) {
		let t = e.shadowRoot, n = rp.styleSheet;
		if (t) {
			if (n && "adoptedStyleSheets" in t) t.adoptedStyleSheets.includes(n) || (t.adoptedStyleSheets = [...t.adoptedStyleSheets, n]);
			else if (!t.querySelector("style[data-progress-transition]")) {
				let e = document.createElement("style");
				e.setAttribute("data-progress-transition", ""), e.textContent = rp.cssText, t.append(e);
			}
		}
	}
}
var sp = !1;
function cp() {
	if (sp || typeof customElements > "u") return;
	sp = !0;
	let e = customElements.get("sonic-if");
	e ? Mf(e) : customElements.whenDefined("sonic-if").then((e) => Mf(e));
	let t = customElements.get("sonic-value");
	t ? Lf(t) : customElements.whenDefined("sonic-value").then((e) => Lf(e));
	let n = customElements.get("sonic-pop");
	n ? zf(n) : customElements.whenDefined("sonic-pop").then((e) => zf(e)), $f(g.prototype);
	for (let e of np) {
		let t = customElements.get(e);
		t ? tp(t) : customElements.whenDefined(e).then((e) => tp(e));
	}
	let r = customElements.get("sonic-states");
	r ? Yf(r) : customElements.whenDefined("sonic-states").then((e) => Yf(e));
	let i = customElements.get("sonic-progress");
	i ? op(i) : customElements.whenDefined("sonic-progress").then((e) => op(e));
}
cp();
// src/shared/pen.ts
var lp = Math.PI / 2;
function up(e, t) {
	if (!e && !t) return {
		azimuth: 0,
		altitude: lp
	};
	let n = Math.tan(e * Math.PI / 180), r = Math.tan(t * Math.PI / 180), i = Math.atan2(r, n), a = Math.atan(1 / Math.hypot(n, r));
	return {
		azimuth: i < 0 ? i + 2 * Math.PI : i,
		altitude: a
	};
}
function dp(e) {
	let t = e.pointerType === "pen", n = e, r = lp, i = 0, a = !1;
	t && (typeof n.altitudeAngle == "number" && typeof n.azimuthAngle == "number" && (n.altitudeAngle !== lp || n.azimuthAngle !== 0) ? (r = n.altitudeAngle, i = n.azimuthAngle, a = !0) : (e.tiltX || e.tiltY) && ({altitude: r, azimuth: i} = up(e.tiltX || 0, e.tiltY || 0), a = !0));
	let o = t && typeof e.twist == "number" && e.twist > 0 ? e.twist : null;
	return {
		pointerType: e.pointerType,
		pressure: t ? e.pressure > 0 ? e.pressure : .5 : 1,
		altitude: r,
		azimuth: i,
		hasTilt: a,
		twist: o,
		tangential: t && typeof e.tangentialPressure == "number" ? e.tangentialPressure : 0,
		eraser: t && (!!(e.buttons & 32) || e.button === 5),
		barrel: t && (!!(e.buttons & 2) || e.button === 2)
	};
}
function fp(e, t = 1, n = 0) {
	let r = Number.isFinite(t) && t > 0 ? Math.min(5, Math.max(.2, t)) : 1, i = Number.isFinite(n) ? Math.min(.95, Math.max(0, n)) : 0, a = Math.min(1, Math.max(0, e));
	return i + (1 - i) * a ** +r;
}
var pp = class {
	constructor(e = 2.5, t = .3, n = .75) {
		this.speed = e, this.min = t, this.smoothing = n, this.last = null, this.value = 1;
	}
	reset() {
		this.last = null, this.value = 1;
	}
	feed(e, t, n) {
		let r = this.last;
		if (this.last = {
			x: e,
			y: t,
			t: n
		}, !r) return this.value = 1, this.value;
		let i = Math.max(1, n - r.t), a = Math.hypot(e - r.x, t - r.y) / i, o = Math.max(this.min, 1 - (1 - this.min) * Math.min(1, a / this.speed));
		return this.value = this.value * this.smoothing + o * (1 - this.smoothing), this.value;
	}
}, mp = class {
	constructor(e = "auto") {
		this.mode = e, this.penSeen = !1;
	}
	note(e) {
		e.pointerType === "pen" && (this.penSeen = !0);
	}
	navigates(e) {
		return e.pointerType === "touch" ? this.mode === "navigate" || this.mode === "auto" && this.penSeen : !1;
	}
	get pen() {
		return this.penSeen;
	}
}, hp = (e) => e === "draw" || e === "navigate" ? e : "auto", gp = class e {
	constructor(e) {
		this.path = e, this.last = "";
	}
	static key(e) {
		return `${e.x},${e.y},${e.zoom},${e.rotation}`;
	}
	listen(t) {
		return V(this.path, (n) => {
			if (!n || typeof n != "object") return;
			let r = n;
			if (![
				r.x,
				r.y,
				r.zoom
			].every((e) => typeof e == "number" && Number.isFinite(e))) return;
			let i = e.key({
				x: r.x,
				y: r.y,
				zoom: r.zoom,
				rotation: Number(r.rotation) || 0
			});
			i !== this.last && (this.last = i, t(n));
		});
	}
	write(t) {
		let n = e.key(t);
		n !== this.last && (this.last = n, y(this.path, {
			x: t.x,
			y: t.y,
			zoom: t.zoom,
			rotation: t.rotation
		}));
	}
};
// src/shared/mediaRef.ts
function _p(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getFrameCanvas == "function" && typeof t.frameSeq == "number";
}
// src/shared/pick.ts
var vp = (e) => !!e && typeof e.pickAt == "function", yp = null;
function bp(e, t, n) {
	if (!(e.width > 0 && e.height > 0) || t < 0 || n < 0 || t >= e.width || n >= e.height) return null;
	try {
		if (!yp) {
			let e = document.createElement("canvas");
			e.width = e.height = 1, yp = e.getContext("2d", { willReadFrequently: !0 });
		}
		if (!yp) return null;
		yp.clearRect(0, 0, 1, 1), yp.drawImage(e, Math.floor(t), Math.floor(n), 1, 1, 0, 0, 1, 1);
		let r = yp.getImageData(0, 0, 1, 1).data;
		return [
			r[0],
			r[1],
			r[2],
			r[3]
		];
	} catch {
		return null;
	}
}
function xp(e, t = []) {
	for (let n of e.querySelectorAll("*")) (_p(n) || vp(n)) && t.push(n), n.shadowRoot && xp(n.shadowRoot, t);
	return t;
}
function Sp(e) {
	if (e.hasAttribute("hidden-preview") || e.hasAttribute("hidden")) return !1;
	let t = getComputedStyle(e);
	return t.display !== "none" && t.visibility !== "hidden" && Number(t.opacity) > 0;
}
var Cp = (e, t, n) => e.width > 0 && e.height > 0 && t >= e.left && t < e.right && n >= e.top && n < e.bottom;
function wp(e, t, n) {
	if (vp(e)) {
		let r = e.pickAt(t, n);
		if (r) return r;
	}
	if (!_p(e)) return null;
	let r = e.getFrameCanvas();
	if (!r) return null;
	let i = r.isConnected ? r.getBoundingClientRect() : e.getBoundingClientRect();
	if (!Cp(i, t, n)) return null;
	let a = bp(r, (t - i.left) / i.width * r.width, (n - i.top) / i.height * r.height);
	return a ? { pixel: a } : null;
}
function Tp(e, t, n = document) {
	let r = xp(n).filter((n) => Cp(n.getBoundingClientRect(), e, t) && Sp(n)).reverse(), i = 0, a = 0, o = 0, s = 0, c = !1;
	for (let n of r) {
		let r = wp(n, e, t);
		if (!r) continue;
		c = !0;
		let [l, u, d, f] = r.pixel, p = f / 255;
		if (s === 0 && r.exact && p >= .999) return Ep(l, u, d);
		let m = (1 - s) * p;
		if (i += m * l, a += m * u, o += m * d, s += m, s >= .999) break;
	}
	if (!c) return null;
	let l = (1 - s) * 255;
	return Ep(i + l, a + l, o + l);
}
var Ep = (e, t, n) => "#" + [
	e,
	t,
	n
].map((e) => Math.round(Math.max(0, Math.min(255, e))).toString(16).padStart(2, "0")).join("");
// src/shared/media/urls.ts
function Dp(e, t) {
	let n = String(e ?? "").trim();
	return !n || /^(javascript|vbscript|file):/i.test(n) ? !1 : /^data:/i.test(n) ? RegExp(`^data:${t}/`, "i").test(n) : /^blob:/i.test(n) ? !0 : /^[a-z][a-z0-9+.-]*:/i.test(n) ? /^https:/i.test(n) : !n.startsWith("//");
}
// src/shared/frame-geometry.ts
var Op = (e, t, n) => [e[0] * t + e[2] * n + e[4], e[1] * t + e[3] * n + e[5]], kp = 4, Ap = 4096, jp = 48, Mp = 6, Np = 6, Pp = 800, Fp = (e) => !!e.blend && e.blend !== "normal" || e.opacity < .999, Ip = 2e3, Lp = 3e4, Rp = [
	...Er,
	"palette",
	"levels",
	"gradient",
	"centerline"
], zp = {
	palette: "nearest",
	levels: "levels",
	gradient: "gradient"
}, Bp = (e) => e in zp, Vp = [
	"auto",
	"gpu",
	"cpu",
	"direct"
], Hp = "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cg%20stroke%3D%22%23fff%22%20stroke-width%3D%224%22%3E%3Cpath%20d%3D%22M3%2021l2-.5L15%2010.5%2013.5%209%203.5%2019z%22%2F%3E%3Cpath%20d%3D%22M13%207.5l3.5%203.5M15%206l2.5-2.5a2.1%202.1%200%200%201%203%203L18%209%22%2F%3E%3C%2Fg%3E%3Cg%20stroke%3D%22%23111%22%20stroke-width%3D%221.6%22%3E%3Cpath%20d%3D%22M3%2021l2-.5L15%2010.5%2013.5%209%203.5%2019z%22%2F%3E%3Cpath%20d%3D%22M13%207.5l3.5%203.5M15%206l2.5-2.5a2.1%202.1%200%200%201%203%203L18%209%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E\") 3 21, crosshair", Up = 400, Wp = 10, Gp = 150, Kp = 150, qp = 12;
function Jp() {
	let e = typeof customElements < "u" ? customElements.get("sonic-pop") : void 0;
	if (!e?.pops) return !1;
	for (let t of e.pops) if (t.open) return !0;
	return !1;
}
var Q = class extends o {
	constructor(...e) {
		super(...e), this.width = 800, this.height = 600, this.autoSize = !1, this.exportSource = !1, this.openFrom = "", this.pageWidth = 0, this.pageHeight = 0, this.pageFit = "contain", this.background = "#ffffff", this.backdropFrom = "", this.maxStrokes = 0, this.checker = "", this.settingsFrom = "", this.prefsFrom = "", this.sampleTo = "", this.brushCursor = !1, this.cursorAt = null, this.penEraser = "erase", this.penBarrel = "pick", this.penTilt = "angle", this.touchMode = "auto", this.pressureGamma = 1, this.pressureMin = 0, this.simulatePressure = !1, this.palm = new mp("auto"), this.velocity = new pp(), this.penAngle = null, this.overlayRaf = 0, this.sampleAction = "sampled", this.exportTo = "", this.exportAction = "exported", this.sampled = null, this.settingsVals = {}, this.settingsNow = "", this.savedSettings = "", this.prefsReady = !1, this.prefsTimer = 0, this.checkerSize = 8, this.checkerCache = null, this.color = de.color, this.size = de.size, this.sizeSpace = "screen", this.hardness = 1, this.opacity = de.opacity, this.spacing = de.spacing, this.smoothing = .3, this.tremble = 0, this.tool = "paint", this.tolerance = 0, this.contiguous = !1, this.pressure = !0, this.tip = "", this.angle = 0, this.angleFollow = !1, this.angleJitter = 0, this.sizeJitter = 0, this.scatter = 0, this.roundness = 1, this.blend = "normal", this.tipFrom = "", this.brushFrom = "", this.viewFrom = "", this.importFrom = "", this.importAuto = !1, this.gesturesFrom = "", this.importPlace = "auto", this.importSkip = "background", this.importReplace = !1, this.importMark = {
			serial: -1,
			rev: 0
		}, this.importTolerance = 0, this.importColorsFrom = "", this.paletteFrom = "", this.viewSync = "", this.sync = null, this.importRuns = /* @__PURE__ */ new Map(), this.importLast = null, this.importState = null, this.imported = null, this.scripted = null, this.gestureState = null, this.gestureJob = 0, this.replay = null, this.gestureSeen = /* @__PURE__ */ new Map(), this.deferRender = !1, this.control = "", this.outDataProvider = "", this.readonly = !1, this.simplify = .35, this.noWorker = !1, this.noGpu = !1, this.renderMode = "auto", this.liveRender = !1, this.renderFrom = "", this.renderPref = {}, this.exportScale = 1, this.exportArea = "view", this.flatten = !0, this.merge = !0, this.hiddenPreview = !1, this.persist = "", this.passes = !0, this.saveMode = "auto", this.nameFrom = "", this.doc = new ri(), this.view = { ...zr }, this.layerView = { ...zr }, this.layer = null, this.layerDirty = !0, this.raf = 0, this.settle = 0, this.seq = 0, this.consumers = /* @__PURE__ */ new Set(), this.live = {}, this.stab = new ge(), this.pointer = null, this.nav = new On({
			view: () => this.view,
			setView: (e, t) => this.setView(e, t),
			size: () => this.dims(),
			zoomRange: () => [Nr, Pr],
			fit: () => this.fit()
		}), this.mode = "none", this.dismissDown = null, this.selected = /* @__PURE__ */ new Set(), this.selectedStrokes = /* @__PURE__ */ new Set(), this.selCache = null, this.lastRecolorMs = 0, this.lastPatch = null, this.selectStart = null, this.picked = null, this.stroke = null, this.stamper = null, this.trembler = new xe(0), this.turns = null, this.cutIdx = [], this.flatInc = null, this.flatDoc = null, this.flatTimer = 0, this.pieceStart = 0, this.pieceJoint = "start", this.pieceLen = 0, this.liveBuf = null, this.liveKey = {}, this.erased = /* @__PURE__ */ new Set(), this.space = !1, this.alt = !1, this.hover = !1, this.lastPtr = null, this.triggers = /* @__PURE__ */ new Map(), this.unsubs = [], this.last = null, this.error = null, this.lastCompaction = {
			before: 0,
			after: 0
		}, this.flattened = 0, this.erasing = !1, this.liveBrush = null, this.liveAlpha = 1, this.liveJoint = null, this.eraseBuf = null, this.pending = null, this.liveEdit = {}, this.editSig = "", this.editTimer = 0, this.editError = null, this.selVersion = 0, this.libStatus = "off", this.drawingId = null, this.drawingName = "", this.drawingCreated = 0, this.drawings = [], this.thumbUrls = /* @__PURE__ */ new Map(), this.savedRef = {
			ref: null,
			len: 0
		}, this.saveTimer = 0, this.libToken = 0, this.atHome = !0, this.sizeObs = null, this.prog = null, this.layerWorker = (() => {
			let e = new ja((e) => this.onLayerReply(e));
			return e.onGpu = (e, t) => {
				e === this.lastLayerId ? (this.lastGpuMs = t, this.publishRender()) : this.pendingGpu = {
					id: e,
					ms: t
				};
			}, e;
		})(), this.lastLayerId = 0, this.pendingGpu = null, this.readyLayer = null, this.spareLayer = null, this.liveGlMs = Kp, this.lastLayerEngine = "", this.lastLayerMs = 0, this.patchCanvas = null, this.onWheel = (e) => {
			e.preventDefault(), this.nav.wheel(e, this.local(e));
		}, this.onSpace = (e) => {
			e.code === "Space" && (e.type !== "keydown" || this.hover || this.shadowRoot?.activeElement === this.canvasEl) && (e.type === "keydown" && e.preventDefault(), this.space = e.type === "keydown", this.refreshCursor());
		}, this.onAlt = (e) => {
			e.key === "Alt" && this.alt !== (e.type === "keydown") && (this.alt = e.type === "keydown", this.hover && this.refreshCursor());
		}, this.onBlur = () => {
			(this.space || this.alt) && (this.space = !1, this.alt = !1, this.refreshCursor());
		}, this.onKey = (e) => {
			if (!this.nav.key(e)) {
				if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") e.preventDefault(), e.shiftKey ? this.redo() : this.undo();
				else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") this.selectAll();
				else if ((e.key === "Delete" || e.key === "Backspace") && this.hasSelection() && !this.readonly) this.deleteSelection();
				else if (e.key === "Escape" && this.pending) this.cancelEdit();
				else if (e.key === "Escape" && this.hasSelection()) this.deselect();
				else return;
			}
			e.preventDefault();
		}, this.onDown = (e) => {
			this.down(e), this.lastPtr = e, this.alt = e.altKey, this.refreshCursor();
		}, this.onMove = (e) => {
			let t = this.local(e);
			if (this.lastPtr = e, this.alt = e.altKey, this.hover = !0, this.refreshCursor(), !this.nav.move(e.pointerId, t) && e.pointerId === this.pointer) {
				if (this.mode === "dismiss") {
					let e = this.dismissDown;
					if (!e || Math.hypot(t.x - e.p.x, t.y - e.p.y) < qp || (this.dismissDown = null, this.mode = "none", this.beginTool(e.p, e.e, this.currentTool(), e.pen, e.barrel), this.mode === "none")) return;
				}
				if (this.mode === "pick") this.pick(e, !1);
				else if (this.mode === "draw") {
					let t = typeof e.getCoalescedEvents == "function" ? e.getCoalescedEvents() : [];
					for (let n of t.length ? t : [e]) this.extendStroke(this.local(n), n);
					this.compose();
				}
			}
		}, this.onLeave = () => {
			this.hover = !1, this.pointer === null && (this.lastPtr = null, this.refreshCursor());
		}, this.onUp = (e) => {
			this.nav.up(e.pointerId);
			try {
				this.canvasEl.releasePointerCapture(e.pointerId);
			} catch {}
			e.pointerId === this.pointer && (this.mode === "draw" ? this.endStroke(e) : this.mode === "pick" ? this.pick(e, e.type === "pointerup") : this.mode === "select" && e.type === "pointerup" ? this.selectAt(this.local(e), e.shiftKey) : this.mode === "pan" && this.settleLater(), this.dismissDown = null, this.pointer = null, this.mode = "none", this.hover || (this.lastPtr = null), this.refreshCursor(), this.publish());
		}, this.openedKey = "", this.openToken = 0, this.opened = null, this.flushSave = () => {
			this.saveTimer && !this.manual() && (clearTimeout(this.saveTimer), this.saveTimer = 0, this.saveNow(!0));
		}, this.onVisibility = () => {
			document.visibilityState === "hidden" && (this.flushSave(), this.prefsTimer && this.persist && (clearTimeout(this.prefsTimer), this.prefsTimer = 0, ba(this.backend, this.persist, La(this.prefsRefs(), this.settingsVals)).catch(() => void 0)));
		}, this.thumbBlob = null, this.thumbAt = 0, this.thumbFor = "", this.libProgress = 0, this.savingP = null, this.exportUrls = [], this.liveExport = {}, this.backdrop = null, this.backdropUrl = "";
	}
	static {
		this.styles = s`
    :host { display: block; position: relative; line-height: 0; touch-action: none; }
    :host([hidden-preview]) { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; overflow: hidden; }
    canvas { display: block; width: 100%; height: auto; touch-action: none; outline: none; }
    :host([auto-size]) { overflow: hidden; }
    :host([auto-size]) canvas { height: 100%; }
    /* --sketch-overlay-z : place la sélection et le curseur-pinceau au-dessus d'une couche posée sur la toile (ex. effets). */
    canvas.overlay { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: var(--sketch-overlay-z, auto); }
  `;
	}
	effMode() {
		let e = this.renderPref.mode ?? this.renderMode;
		return Vp.includes(e) ? e : "auto";
	}
	effLive() {
		return this.renderPref.live ?? this.liveRender;
	}
	static {
		this.drawingBackend = new ma();
	}
	get frameSeq() {
		return this.seq;
	}
	get contentSeq() {
		return `${this.doc.serial}:${this.doc.rev}:${this.background}`;
	}
	getFrameCanvas() {
		return this.canvasEl ?? null;
	}
	registerFrameConsumer(e = {}) {
		this.consumers.add(e);
	}
	unregisterFrameConsumer(e = {}) {
		this.consumers.delete(e);
	}
	brush() {
		return this.scripted ? me(me({ ...de }, {
			smoothing: 0,
			pressure: !0,
			tremble: 0
		}), this.scripted) : me(me({ ...de }, {
			size: this.size,
			hardness: this.hardness,
			opacity: this.opacity,
			spacing: this.spacing,
			smoothing: this.smoothing,
			color: this.color,
			pressure: this.pressure,
			tip: this.tip,
			angle: this.angle,
			angleFollow: this.angleFollow,
			angleJitter: this.angleJitter,
			sizeJitter: this.sizeJitter,
			scatter: this.scatter,
			roundness: this.roundness,
			tremble: this.tremble
		}), this.live);
	}
	simplifyPx() {
		let e = this.scripted ?? this.live, t = Number(e.simplify), n = e.simplify !== void 0 && e.simplify !== "" && Number.isFinite(t) ? t : Number(this.simplify);
		return Math.max(0, Math.min(8, n || 0));
	}
	currentBlend() {
		return this.scripted ? Rr(this.scripted.blend) : Rr(this.live.blend, Rr(this.blend));
	}
	currentTool() {
		let e = typeof this.live.tool == "string" ? this.live.tool : this.tool;
		return e === "erase" || e === "hand" || e === "pick" || e === "select" || e === "select-color" ? e : "paint";
	}
	dims() {
		return {
			w: Math.round(Math.max(16, Math.min(Ap, Number(this.width) || 800))),
			h: Math.round(Math.max(16, Math.min(Ap, Number(this.height) || 600))),
			dpr: Math.max(1, Math.min(2, typeof devicePixelRatio == "number" && devicePixelRatio || 1))
		};
	}
	render() {
		let { w: e, h: t, dpr: n } = this.dims();
		return c`<canvas width=${Math.round(e * n)} height=${Math.round(t * n)} part="canvas" tabindex="0"
      @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp} @pointercancel=${this.onUp}
      @lostpointercapture=${this.onUp} @pointerenter=${() => this.hover = !0} @pointerleave=${this.onLeave}
      @keydown=${this.onKey} @contextmenu=${(e) => e.preventDefault()}></canvas><canvas class="overlay" aria-hidden="true"
      width=${Math.round(e * n)} height=${Math.round(t * n)}></canvas>`;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.observeSize(), window.addEventListener("keydown", this.onSpace), window.addEventListener("keyup", this.onSpace), window.addEventListener("keydown", this.onAlt), window.addEventListener("keyup", this.onAlt), window.addEventListener("blur", this.onBlur), window.addEventListener("pagehide", this.flushSave), document.addEventListener("visibilitychange", this.onVisibility);
	}
	disconnectedCallback() {
		this.sizeObs?.disconnect(), this.sizeObs = null;
		for (let e of this.unsubs) e();
		this.unsubs = [], window.removeEventListener("keydown", this.onSpace), window.removeEventListener("keyup", this.onSpace), window.removeEventListener("keydown", this.onAlt), window.removeEventListener("keyup", this.onAlt), window.removeEventListener("blur", this.onBlur), cancelAnimationFrame(this.raf), this.cancelProgressive(), this.layerWorker.dispose(), this.readyLayer?.bitmap?.close(), this.readyLayer = null, clearTimeout(this.settle), clearTimeout(this.editTimer), window.removeEventListener("pagehide", this.flushSave), document.removeEventListener("visibilitychange", this.onVisibility), this.saveTimer && this.flushSave();
		for (let e of this.exportUrls) URL.revokeObjectURL(e);
		this.exportUrls = [];
		for (let e of this.thumbUrls.values()) URL.revokeObjectURL(e);
		this.thumbUrls.clear(), super.disconnectedCallback();
	}
	pageRect() {
		let e = Number(this.pageWidth) || 0, t = Number(this.pageHeight) || 0;
		if (e > 0 && t > 0) return {
			x: -e / 2,
			y: -t / 2,
			w: e,
			h: t
		};
		let { w: n, h: r } = this.dims();
		return Kr(zr, n, r);
	}
	homeView(e = 0) {
		if (!(Number(this.pageWidth) > 0 && Number(this.pageHeight) > 0)) return {
			...zr,
			rotation: e
		};
		let { w: t, h: n } = this.dims(), r = this.pageRect(), i = Zr(r, t, n, 0, e);
		if (this.pageFit !== "cover" || !(t > 0 && n > 0)) return i;
		let a = t / r.w, o = n / r.h, s = Math.max(a, o) / Math.min(a, o);
		return Vr({
			...i,
			zoom: Math.min(Pr, i.zoom * s)
		});
	}
	observeSize() {
		this.sizeObs?.disconnect(), this.sizeObs = null, this.autoSize && (this.fitToBox(), typeof ResizeObserver < "u" && (this.sizeObs = new ResizeObserver(() => this.fitToBox()), this.sizeObs.observe(this)));
	}
	fitToBox() {
		let e = this.getBoundingClientRect();
		if (!(e.width >= 16 && e.height >= 16)) return;
		let t = Math.round(Math.min(Ap, e.width)), n = Math.round(Math.min(Ap, e.height));
		(t !== Math.round(Number(this.width)) || n !== Math.round(Number(this.height))) && (this.width = t, this.height = n);
	}
	firstUpdated() {
		this.canvasEl.addEventListener("wheel", this.onWheel, { passive: !1 }), this.layerDirty = !0, this.compose(), this.publish();
	}
	updated(e) {
		e.has("maxStrokes") && this.publish(), (e.has("control") || e.has("backdropFrom") || e.has("openFrom") || e.has("brushFrom") || e.has("tipFrom") || e.has("viewFrom") || e.has("viewSync") || e.has("importFrom") || e.has("gesturesFrom") || e.has("settingsFrom") || e.has("prefsFrom") || e.has("renderFrom")) && this.listen(), (e.has("renderMode") || e.has("liveRender") || e.has("noGpu") || e.has("noWorker")) && this.renderChanged(), e.has("autoSize") && this.observeSize(), (e.has("width") || e.has("height") || e.has("pageWidth") || e.has("pageHeight") || e.has("pageFit")) && (this.atHome && (this.view = this.homeView(this.view.rotation), this.layerView = { ...this.view }, this.sync?.write(this.view)), this.layer = null, this.layerDirty = !0, this.compose(), this.publish()), (e.has("background") || e.has("checker") || e.has("checkerSize")) && this.compose(), e.has("tool") && e.get("tool") !== void 0 && this.tool !== "select" && this.tool !== "select-color" && this.hasSelection() && (this.clearSelection(), this.drawOverlay()), (e.has("tool") || e.has("color") || e.has("size")) && this.publish(), e.has("persist") && this.openLibrary();
	}
	trigger(e) {
		let t = this.triggers.get(e);
		return t || this.triggers.set(e, t = new H()), t;
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.triggers.clear(), this.settingsVals = {};
		for (let e of new Set([...this.settingsRefs(), ...this.prefsRefs()].map((e) => e.dp))) this.unsubs.push(V(e, (t) => this.onSettingsValue(e, t)));
		this.backdropFrom ? this.unsubs.push(V(this.backdropFrom, (e) => this.setBackdrop(e))) : this.setBackdrop(null), this.openFrom && this.unsubs.push(V(this.openFrom, (e) => void this.openSvg(e))), this.brushFrom && this.unsubs.push(V(this.brushFrom, (e) => {
			let t = this.live.color;
			this.live = {
				...e && typeof e == "object" ? e : {},
				...this.live.tip !== void 0 && this.tipFrom ? { tip: this.live.tip } : {}
			};
			let n = this.currentTool();
			(n === "select" || n === "select-color") && this.hasSelection() && typeof this.live.color == "string" && this.live.color !== t ? this.recolor(this.live.color) : (n !== "select" && n !== "select-color" && this.hasSelection() && (this.clearSelection(), this.drawOverlay()), this.publish());
		})), this.renderFrom && this.unsubs.push(V(this.renderFrom, (e) => {
			let t = B(e), n = t && typeof t == "object" ? t : null, r = typeof t == "string" ? t : n ? n.mode ?? n.renderMode : void 0, i = n ? n.live ?? n.renderLive : void 0, a = typeof i == "boolean" ? i : i === "oui" || i === "true" ? !0 : i === "non" || i === "false" || i === "" || i === null ? !1 : void 0, o = {
				mode: Vp.includes(r) ? r : void 0,
				live: a
			};
			(o.mode !== this.renderPref.mode || o.live !== this.renderPref.live) && (this.renderPref = o, this.renderChanged());
		})), this.tipFrom && this.unsubs.push(V(this.tipFrom, (e) => {
			this.live = {
				...this.live,
				tip: Re(e)
			}, this.publish();
		})), this.importRuns.clear();
		for (let e of this.importSources()) {
			let t = !0, n = !1;
			this.unsubs.push(V(e, () => {
				t || (this.importLast = e), n || (n = !0, queueMicrotask(() => {
					if (n = !1, !this.importSources().includes(e)) return;
					let r = B(v(e));
					this.importState = r;
					let i = r && typeof r == "object" ? r : {}, a = typeof i.runs == "number" ? i.runs : -1;
					t ? (t = !1, this.importRuns.set(e, a)) : i.status === "ready" && a !== this.importRuns.get(e) && (this.importRuns.set(e, a), this.importAuto && this.importShapes(r, this.importReplace));
				}));
			}));
		}
		for (let e of String(this.gesturesFrom ?? "").split(/\s+/).filter(Boolean).slice(0, 4)) {
			this.gestureSeen.set(e, je(B(v(e))));
			let t = !1;
			this.unsubs.push(V(e, () => {
				t || (t = !0, queueMicrotask(() => {
					if (t = !1, !String(this.gesturesFrom ?? "").split(/\s+/).includes(e)) return;
					let n = B(v(e)), r = je(n);
					r !== this.gestureSeen.get(e) && (this.gestureSeen.set(e, r), this.receiveGestures(n));
				}));
			}));
		}
		this.sync = this.viewSync ? new gp(this.viewSync) : null, this.sync && this.unsubs.push(this.sync.listen((e) => {
			let t = Vr(e, this.view);
			(t.x !== this.view.x || t.y !== this.view.y || t.zoom !== this.view.zoom || t.rotation !== this.view.rotation) && this.setView(t);
		})), this.viewFrom && this.unsubs.push(V(this.viewFrom, (e) => {
			let t = Vr(e, this.view);
			(t.x !== this.view.x || t.y !== this.view.y || t.zoom !== this.view.zoom || t.rotation !== this.view.rotation) && this.setView(t);
		})), this.control && this.unsubs.push(V(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e;
			if ("import" in t && this.trigger("import").feed(t.import)) {
				let e = typeof t.importSource == "string" && t.importSource.trim() ? t.importSource.trim() : "";
				this.importShapes(e ? B(v(e)) : void 0, this.importReplace || t.importReplace === !0);
			}
			(typeof t.exportScale == "number" || typeof t.exportScale == "string") && (this.liveExport.scale = Number(t.exportScale)), (t.exportArea === "view" || t.exportArea === "content" || t.exportArea === "page") && (this.liveExport.area = t.exportArea);
			for (let e of [
				"undo",
				"redo",
				"clear",
				"save",
				"savePng",
				"fit",
				"reset",
				"zoomIn",
				"zoomOut",
				"rotateLeft",
				"rotateRight",
				"straighten",
				"selectAll",
				"deselect",
				"deleteSelection",
				"stopGestures"
			]) e in t && this.trigger(e).feed(t[e]) && this[e]();
			"recolor" in t && this.trigger("recolor").feed(t.recolor) && this.recolor(typeof t.color == "string" ? t.color : this.brush().color), "samplePalette" in t && this.trigger("samplePalette").feed(t.samplePalette) && this.samplePalette(Number(t.sampleCount) || 6), "editApply" in t && this.trigger("editApply").feed(t.editApply) && this.applyEdit(), "editCancel" in t && this.trigger("editCancel").feed(t.editCancel) && this.cancelEdit(), this.liveEdit = {
				op: t.edit,
				amount: t.editAmount,
				colors: t.editColors
			}, this.queueEdit();
			let n = ea(t.drawingId) ? t.drawingId : null;
			"newDrawing" in t && this.trigger("newDrawing").feed(t.newDrawing) && this.newDrawing(), "openDrawing" in t && this.trigger("openDrawing").feed(t.openDrawing) && n && this.openDrawing(n), "duplicateDrawing" in t && this.trigger("duplicateDrawing").feed(t.duplicateDrawing) && this.duplicateDrawing(), "deleteDrawing" in t && this.trigger("deleteDrawing").feed(t.deleteDrawing) && this.deleteDrawing(n ?? this.drawingId), "renameDrawing" in t && this.trigger("renameDrawing").feed(t.renameDrawing) && this.renameDrawing(t.drawingName), "saveDrawing" in t && this.trigger("saveDrawing").feed(t.saveDrawing) && this.saveDrawing(), "saveDrawingAs" in t && this.trigger("saveDrawingAs").feed(t.saveDrawingAs) && this.saveDrawingAs(this.nameFrom ? B(v(this.nameFrom))?.name : t.drawingName);
		}));
	}
	ensureLayer() {
		let { w: e, h: t, dpr: n } = this.dims();
		return this.layer && this.layer.width === Math.round(e * n) && this.layer.height === Math.round(t * n) || (this.layer = document.createElement("canvas"), this.layer.width = Math.round(e * n), this.layer.height = Math.round(t * n), this.layerDirty = !0), this.layer;
	}
	layerSurface() {
		let e = this.ensureLayer().getContext("2d");
		if (!e) return null;
		let { w: t, h: n, dpr: r } = this.dims();
		return e.setTransform(r, 0, 0, r, 0, 0), {
			ctx: e,
			w: t,
			h: n,
			view: this.layerView
		};
	}
	cancelProgressive() {
		this.layerWorker.cancel(), this.prog &&= (cancelAnimationFrame(this.prog.raf), null);
	}
	renderLayerSoon() {
		if (this.prog &&= (cancelAnimationFrame(this.prog.raf), null), this.layerAsync()) {
			this.requestLayer();
			return;
		}
		this.layerWorker.cancel();
		let e = this.pending?.strokes ?? this.doc.strokes, { w: t, h: n, dpr: r } = this.dims(), i = { ...this.view }, a = Kr(i, t, n), o = 0;
		for (let t of e) if (Ke(t.bbox, a) && ++o > Up) break;
		if (o <= Up || this.deferRender) {
			this.layerDirty = !0, this.compose();
			return;
		}
		let s = document.createElement("canvas");
		s.width = Math.round(t * r), s.height = Math.round(n * r);
		let c = s.getContext("2d");
		if (!c) {
			this.layerDirty = !0, this.compose();
			return;
		}
		c.setTransform(r, 0, 0, r, 0, 0);
		let l = this.backgroundColor();
		l && (c.fillStyle = l, c.fillRect(0, 0, t, n));
		let u = {
			canvas: s,
			view: i,
			strokes: e,
			i: 0,
			raf: 0,
			busy: 0
		};
		this.prog = u;
		let d = () => {
			if (this.prog !== u) return;
			let r = this.view;
			if (this.gestureActive() || r.x !== i.x || r.y !== i.y || r.zoom !== i.zoom || r.rotation !== i.rotation) {
				this.prog = null;
				return;
			}
			let o = performance.now(), l = {
				ctx: c,
				w: t,
				h: n,
				view: i
			};
			for (; u.i < e.length && performance.now() - o < Wp;) {
				let t = e[u.i++];
				!Ke(t.bbox, a) || Math.max(t.bbox.w, t.bbox.h) * i.zoom < .4 || Fi(l, t);
			}
			u.busy += performance.now() - o, u.i < e.length ? u.raf = requestAnimationFrame(d) : (this.prog = null, this.layer = s, this.layerView = i, this.layerDirty = !1, this.lastLayerMs = u.busy, this.lastLayerEngine = "direct", this.lastLayerStats = void 0, this.publishRender(), this.compose());
		};
		u.raf = requestAnimationFrame(d);
	}
	layerAsync() {
		if (this.noWorker || this.effMode() === "direct" || !this.layerWorker.ok || this.pending || this.deferRender) return !1;
		let { w: e, h: t } = this.dims(), n = Kr(this.view, e, t), r = 0;
		for (let e of this.doc.strokes) if (Ke(e.bbox, n) && ++r > Gp) return !0;
		return !1;
	}
	requestLayer() {
		let { w: e, h: t, dpr: n } = this.dims();
		this.layerWorker.gl = !this.noGpu && this.effMode() !== "cpu", this.layerWorker.request(this.doc.strokes, this.view, e, t, n, this.backgroundColor()) || (this.layerDirty = !0, this.schedule());
	}
	onLayerReply(e) {
		e.bitmap ? (this.readyLayer?.bitmap?.close(), this.readyLayer = e, this.schedule()) : (this.layerDirty = !0, this.schedule());
	}
	applyReadyLayer() {
		let e = this.readyLayer;
		if (!e || this.stroke) return;
		this.readyLayer = null;
		let t = e.bitmap, { w: n, h: r, dpr: i } = this.dims(), a = this.layerWorker.state(this.doc.strokes);
		if (!a || a.rev !== e.rev || e.w !== n || e.h !== r || e.dpr !== i || this.pending || this.deferRender) {
			t.close(), this.layerDirty = !0;
			return;
		}
		let o = performance.now(), s = Math.round(n * i), c = Math.round(r * i), l = this.spareLayer;
		l && l.width === s && l.height === c || (l = document.createElement("canvas"), l.width = s, l.height = c);
		let u = l.getContext("2d");
		if (!u) {
			t.close();
			return;
		}
		u.setTransform(1, 0, 0, 1, 0, 0), u.globalAlpha = 1, u.globalCompositeOperation = "copy", u.drawImage(t, 0, 0), u.globalCompositeOperation = "source-over", t.close(), u.setTransform(i, 0, 0, i, 0, 0);
		let d = this.doc.strokes.slice(e.len);
		d.length && Bi({
			ctx: u,
			w: n,
			h: r,
			view: e.view
		}, d, Kr(e.view, n, r)), this.spareLayer = this.layer && this.layer.width === s && this.layer.height === c ? this.layer : null, this.layer = l, this.layerView = e.view, this.layerDirty = !1, this.lastLayerMs = e.ms, this.lastLayerEngine = e.engine ?? "", this.lastLayerStats = e.stats, this.lastLatency = e.latency, this.lastApplyMs = performance.now() - o, this.lastLayerId = e.id, this.lastGpuMs = void 0, this.pendingGpu?.id === e.id && (this.lastGpuMs = this.pendingGpu.ms), this.pendingGpu = null, this.publishRender();
	}
	renderState() {
		let e = this.lastLayerStats;
		return {
			mode: this.effMode(),
			live: this.effLive(),
			engine: this.lastLayerEngine,
			ms: Math.round(this.lastLayerMs),
			...this.lastPatch ? { patch: this.lastPatch } : {},
			...e && this.lastLayerEngine === "gl" ? {
				batches: e.batches,
				switches: e.switches,
				msaa: e.msaa,
				stamps: e.stamps,
				...e.jsMs === void 0 ? {} : { jsMs: Math.round(e.jsMs) },
				...this.lastGpuMs === void 0 ? {} : { gpuMs: this.lastGpuMs === null ? null : Math.round(this.lastGpuMs * 10) / 10 }
			} : {},
			...this.lastLayerEngine === "gl" || this.lastLayerEngine === "2d" ? {
				...this.lastLatency === void 0 ? {} : { latencyMs: Math.round(this.lastLatency) },
				...this.lastApplyMs === void 0 ? {} : { applyMs: Math.round(this.lastApplyMs * 10) / 10 }
			} : {}
		};
	}
	renderChanged() {
		this.isConnected && (this.layerWorker.cancel(), this.lastLayerEngine = "", this.layerDirty = !0, this.renderLayerSoon(), this.publishRender());
	}
	publishRender() {
		this.outDataProvider && y(`${this.outDataProvider}.render`, this.renderState());
	}
	renderLayer() {
		this.cancelProgressive(), this.layerView = { ...this.view };
		let e = this.layerSurface();
		if (!e) return;
		e.ctx.clearRect(0, 0, e.w, e.h);
		let t = this.backgroundColor();
		t && (e.ctx.fillStyle = t, e.ctx.fillRect(0, 0, e.w, e.h));
		let n = performance.now();
		Bi(e, this.pending?.strokes ?? this.doc.strokes, Kr(this.layerView, e.w, e.h)), this.layerDirty = !1;
		let r = performance.now() - n;
		(r > 4 || this.lastLayerEngine !== "direct") && (this.lastLayerMs = r, this.lastLayerEngine = "direct", this.lastLayerStats = void 0, this.publishRender());
	}
	compose() {
		let e = this.canvasEl, t = e?.getContext("2d");
		if (!e || !t) return;
		let { w: n, h: r, dpr: i } = this.dims();
		this.applyReadyLayer(), this.effLive() && !this.stroke && !this.layerWorker.wanted && this.lastLayerEngine === "gl" && this.lastLayerMs < this.liveGlMs && !Ma(this.layerView, this.view) && this.layerAsync() && this.requestLayer(), this.layerDirty && !this.gestureActive() && !this.deferRender && (this.layerAsync() ? this.stroke || this.requestLayer() : this.renderLayer()), t.setTransform(i, 0, 0, i, 0, 0), t.clearRect(0, 0, n, r);
		let a = this.backgroundColor();
		if (a) t.fillStyle = a, t.fillRect(0, 0, n, r);
		else {
			let e = this.checkerPattern(t, i);
			e && (t.fillStyle = e, t.fillRect(0, 0, n, r));
		}
		if (this.backdrop) {
			t.save();
			let e = bn(this.view, n, r);
			t.transform(e[0], e[1], e[2], e[3], e[4], e[5]), t.imageSmoothingEnabled = !0, t.imageSmoothingQuality = "high";
			let i = this.pageRect();
			t.drawImage(this.backdrop, i.x, i.y, i.w, i.h), t.restore();
		}
		let o = this.ensureLayer();
		this.clearLiveJoint(), this.erasing && this.liveBuf && (o = this.holed(o, this.liveBuf.ctx.canvas, this.liveAlpha));
		let s = xn(bn(this.view, n, r), Sn(bn(this.layerView, n, r)));
		t.transform(s[0], s[1], s[2], s[3], s[4], s[5]), t.imageSmoothingEnabled = !0, t.imageSmoothingQuality = "high", t.drawImage(o, 0, 0, n, r), t.setTransform(i, 0, 0, i, 0, 0), this.liveBuf && this.stroke && !this.erasing && (t.save(), t.transform(s[0], s[1], s[2], s[3], s[4], s[5]), t.globalAlpha = Math.max(0, Math.min(1, this.liveAlpha)), t.globalCompositeOperation = Ci(this.stroke.brush.blend), t.drawImage(this.liveBuf.ctx.canvas, 0, 0, n, r), t.restore()), this.seq++, this.drawOverlay();
	}
	drawOverlay() {
		let e = this.overlayEl, t = e?.getContext("2d");
		if (!e || !t) return;
		let { w: n, h: r, dpr: i } = this.dims();
		t.setTransform(1, 0, 0, 1, 0, 0), t.clearRect(0, 0, e.width, e.height);
		let a = this.pending ? this.pending.fresh : this.selected;
		t.setTransform(i, 0, 0, i, 0, 0), this.drawBrushCursor(t);
		let o = this.paintedSelectionView();
		if (!a.size && !o) return;
		let s = new Path2D(), c = (e) => {
			e.forEach(([e, t], i) => {
				let [a, o] = Ur(this.view, e, t, n, r);
				i === 0 ? s.moveTo(a, o) : s.lineTo(a, o);
			}), s.closePath();
		};
		for (let e of a) for (let t of e.shape) for (let e of t) c(e);
		if (o) for (let e of o.outline) c(e);
		t.lineJoin = "round", t.lineWidth = 3, t.strokeStyle = "rgba(255,255,255,0.9)", t.setLineDash([]), t.stroke(s), t.lineWidth = 1.5, t.strokeStyle = "rgba(17,17,17,0.95)", t.setLineDash([5, 4]), t.stroke(s), t.setLineDash([]);
	}
	drawBrushCursor(e) {
		let t = this.cursorAt;
		if (!t || !this.brushCursor) return;
		let n = this.brush(), r = this.worldSize(n) * this.view.zoom * (n.pressure && this.mode === "draw" ? Math.max(.15, t.p) : 1), i = (n.angle + t.a) * Math.PI / 180 + (this.view.rotation || 0), a = new Path2D();
		if (r < 6) a.moveTo(t.x - 6, t.y), a.lineTo(t.x - 2, t.y), a.moveTo(t.x + 2, t.y), a.lineTo(t.x + 6, t.y), a.moveTo(t.x, t.y - 6), a.lineTo(t.x, t.y - 2), a.moveTo(t.x, t.y + 2), a.lineTo(t.x, t.y + 6);
		else {
			let e = n.tip ? Fe(n.tip) : null;
			if (e && typeof DOMMatrix == "function") {
				let o = r * e.k, s = new DOMMatrix().translate(t.x, t.y).rotate(i * 180 / Math.PI).scale(o * n.roundness, o).translate(-e.cx, -e.cy);
				a.addPath(new Path2D(n.tip), s);
			} else a.ellipse(t.x, t.y, Math.max(.5, r * n.roundness / 2), r / 2, i, 0, Math.PI * 2);
		}
		e.lineJoin = "round", e.lineCap = "round", e.setLineDash([]), e.lineWidth = 2.5, e.strokeStyle = "rgba(255,255,255,0.85)", e.stroke(a), e.lineWidth = 1, e.strokeStyle = "rgba(17,17,17,0.9)", e.stroke(a);
	}
	backgroundColor() {
		return !this.background || this.background === "transparent" ? "" : me({ ...de }, { color: this.background }).color;
	}
	checkerPattern(e, t) {
		let n = String(this.checker ?? "").trim();
		if (!n || n === "false") return null;
		let r = n === "true" ? [] : n.split(/[\s,]+/).filter(Boolean), i = (e, t) => e ? me({ ...de }, { color: e }).color : t, a = i(r[0], "#ffffff"), o = i(r[1], "#e6e6e6"), s = Math.max(2, Math.min(64, Number(this.checkerSize) || 8)), c = `${a}|${o}|${s}|${t}`;
		if (this.checkerCache?.key === c) return this.checkerCache.pattern;
		let l = Math.max(1, Math.round(s * t)), u = document.createElement("canvas");
		u.width = u.height = l * 2;
		let d = u.getContext("2d");
		if (!d) return null;
		d.fillStyle = a, d.fillRect(0, 0, l * 2, l * 2), d.fillStyle = o, d.fillRect(l, 0, l, l), d.fillRect(0, l, l, l);
		let f = e.createPattern(u, "repeat");
		return f ? (f.setTransform?.(new DOMMatrix([
			1 / t,
			0,
			0,
			1 / t,
			0,
			0
		])), this.checkerCache = {
			key: c,
			pattern: f
		}, f) : null;
	}
	gestureActive() {
		return this.mode === "pan" || this.nav.active;
	}
	schedule() {
		this.raf ||= requestAnimationFrame(() => {
			this.raf = 0, this.compose();
		});
	}
	settleLater() {
		clearTimeout(this.settle), this.settle = window.setTimeout(() => {
			if (this.gestureActive()) return this.settleLater();
			this.renderLayerSoon(), this.publish();
		}, 90);
	}
	setView(e, t = !1) {
		this.view = e, this.atHome = !1, this.sync?.write(e), t ? (this.layerDirty = !0, this.compose()) : (this.schedule(), this.settleLater()), this.publish();
	}
	invalidateChanged(e) {
		this.pending && (this.pending.base !== this.doc.strokes || this.pending.len !== this.doc.strokes.length) && (this.pending = null), this.redrawChanged(e) ? (this.pruneSelection(), this.compose(), this.publish(), this.publishRender()) : this.invalidate();
	}
	redrawChanged(e) {
		let t = this.doc.strokes;
		if (e === t) return !this.layerDirty;
		let n = this.layer;
		if (!n || this.layerDirty || this.pending || this.prog || this.stroke || this.deferRender || this.readyLayer || this.layerWorker.wanted || !Ma(this.layerView, this.view) || this.lastLayerEngine !== "direct" && this.lastLayerEngine !== "2d") return !1;
		let r = performance.now(), i = Infinity, a = Infinity, o = -Infinity, s = -Infinity, c = (e) => {
			let t = (e.brush.size || 0) * (.25 + .5 * (e.brush.sizeJitter || 0));
			i = Math.min(i, e.bbox.x - t), a = Math.min(a, e.bbox.y - t), o = Math.max(o, e.bbox.x + e.bbox.w + t), s = Math.max(s, e.bbox.y + e.bbox.h + t);
		};
		if (e.length === t.length) for (let n = 0; n < t.length; n++) e[n] !== t[n] && (c(e[n]), c(t[n]));
		else {
			let n = new Set(t), r = new Set(e), i = 0;
			for (let a of e) if (!n.has(a)) c(a);
			else {
				for (; i < t.length && !r.has(t[i]);) c(t[i++]);
				if (t[i++] !== a) return !1;
			}
			for (; i < t.length;) {
				if (r.has(t[i])) return !1;
				c(t[i++]);
			}
		}
		if (!Number.isFinite(i)) return !0;
		let { w: l, h: u, dpr: d } = this.dims(), f = this.layerView, p = Infinity, m = Infinity, h = -Infinity, g = -Infinity;
		for (let [e, t] of [
			[i, a],
			[o, a],
			[i, s],
			[o, s]
		]) {
			let [n, r] = Ur(f, e, t, l, u);
			p = Math.min(p, n), m = Math.min(m, r), h = Math.max(h, n), g = Math.max(g, r);
		}
		let _ = n.width, v = n.height, y = Math.max(0, Math.floor(p * d - 2)), b = Math.max(0, Math.floor(m * d - 2)), x = Math.min(_, Math.ceil(h * d + 2)) - y, S = Math.min(v, Math.ceil(g * d + 2)) - b;
		if (x <= 0 || S <= 0) return !0;
		if (x * S > .6 * _ * v) return !1;
		let C = this.patchCanvas;
		C ||= this.patchCanvas = document.createElement("canvas"), (C.width < x || C.height < S) && (C.width = Math.max(C.width, x), C.height = Math.max(C.height, S));
		let w = C.getContext("2d"), T = n.getContext("2d");
		if (!w || !T) return !1;
		w.setTransform(1, 0, 0, 1, 0, 0), w.globalAlpha = 1, w.globalCompositeOperation = "source-over", w.clearRect(0, 0, x, S);
		let E = this.backgroundColor();
		E && (w.fillStyle = E, w.fillRect(0, 0, x, S)), w.setTransform(d, 0, 0, d, -y, -b);
		let [D, O] = Hr(f, y / d, b / d, l, u), [k, A] = Hr(f, (y + x) / d, b / d, l, u), [j, M] = Hr(f, y / d, (b + S) / d, l, u), [N, P] = Hr(f, (y + x) / d, (b + S) / d, l, u), F = {
			x: Math.min(D, k, j, N),
			y: Math.min(O, A, M, P),
			w: 0,
			h: 0
		};
		F.w = Math.max(D, k, j, N) - F.x, F.h = Math.max(O, A, M, P) - F.y;
		let I = Bi({
			ctx: w,
			w: l,
			h: u,
			view: f
		}, t, F);
		return T.save(), T.setTransform(1, 0, 0, 1, 0, 0), T.globalAlpha = 1, T.globalCompositeOperation = "source-over", T.clearRect(y, b, x, S), T.drawImage(C, 0, 0, x, S, y, b, x, S), T.restore(), this.lastPatch = {
			ms: Math.round(performance.now() - r),
			strokes: I
		}, !0;
	}
	invalidate() {
		this.pending && (this.pending.base !== this.doc.strokes || this.pending.len !== this.doc.strokes.length) && (this.pending = null), this.pruneSelection(), this.cancelProgressive(), this.layerDirty = !0, this.compose(), this.publish();
	}
	local(e) {
		let t = this.canvasEl.getBoundingClientRect(), { w: n, h: r } = this.dims();
		return {
			x: (e.clientX - t.left) / Math.max(1, t.width) * n,
			y: (e.clientY - t.top) / Math.max(1, t.height) * r
		};
	}
	down(e) {
		if (this.readonly || this.gestureState?.playing) return;
		this.canvasEl.focus({ preventScroll: !0 });
		let t = this.local(e);
		try {
			this.canvasEl.setPointerCapture(e.pointerId);
		} catch {}
		e.preventDefault();
		let n = this.currentTool();
		this.palm.mode = hp(this.touchMode), this.palm.note(e);
		let r = dp(e), i = r.barrel && this.penBarrel !== "none" && this.penBarrel !== "draw", a = e.button === 1 || this.space || n === "hand" || i && this.penBarrel === "pan" || this.palm.navigates(e), o = this.nav.down(e.pointerId, t, this.pointer === null && a);
		o === "pinch" ? (this.cancelStroke(), this.dismissDown = null, this.mode = "none", this.pointer = null) : this.pointer !== null || this.nav.count > 1 || (o === "pan" ? (this.mode = "pan", this.pointer = e.pointerId) : e.pointerType === "mouse" && e.button !== 0 ? this.nav.up(e.pointerId) : (this.pointer = e.pointerId, Jp() ? (this.mode = "dismiss", this.dismissDown = {
			p: t,
			e,
			pen: r,
			barrel: i
		}) : this.beginTool(t, e, n, r, i)));
	}
	beginTool(e, t, n, r, i) {
		if (i && this.penBarrel === "pick") {
			this.mode = "pick", this.pick(t, !1);
			return;
		}
		if (n === "select" || n === "select-color") {
			this.mode = "select", this.selectStart = e;
			return;
		}
		if (n === "pick" || t.altKey && n === "paint") {
			this.mode = "pick", this.pick(t, !1);
			return;
		}
		let a = r.eraser && this.penEraser !== "none";
		this.penAngle = this.penTilt === "none" ? null : this.angleOfPen(r), this.startStroke(e, t, n === "erase" || a);
	}
	angleOfPen(e) {
		let t = e.twist === null ? e.hasTilt ? e.azimuth * 180 / Math.PI : null : e.twist;
		return t === null ? null : t - (this.view.rotation || 0) * 180 / Math.PI;
	}
	nativeCursor(e) {
		if (this.readonly || this.gestureState?.playing || e.pointerType === "touch") return "";
		if (this.mode === "pan" || this.pointer !== null && this.nav.active) return "grabbing";
		let t = this.currentTool();
		return this.space || t === "hand" ? "grab" : this.mode === "pick" || t === "pick" || this.alt && t === "paint" ? Hp : this.mode === "select" || t === "select" || t === "select-color" ? "pointer" : this.brushCursor ? "none" : "crosshair";
	}
	refreshCursor() {
		if (!this.canvasEl) return;
		let e = this.lastPtr, t = e ? this.nativeCursor(e) : "", n = null;
		if (e && t === "none") {
			let t = this.local(e), r = this.penTilt === "none" ? null : this.angleOfPen(dp(e));
			n = {
				x: t.x,
				y: t.y,
				p: e.pointerType === "pen" && e.pressure > 0 ? e.pressure : 1,
				a: r ?? 0
			};
		}
		this.canvasEl.style.cursor !== t && (this.canvasEl.style.cursor = t), (n || this.cursorAt) && (this.cursorAt = n, this.scheduleOverlay());
	}
	scheduleOverlay() {
		this.overlayRaf || (typeof requestAnimationFrame == "function" ? this.overlayRaf = requestAnimationFrame(() => {
			this.overlayRaf = 0, this.drawOverlay();
		}) : this.drawOverlay());
	}
	worldSize(e) {
		return this.sizeSpace === "world" ? e.size : e.size / this.view.zoom;
	}
	pressureOf(e) {
		let t = this.live, n = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t, r = n(t.pressureCurve, this.pressureGamma), i = n(t.pressureMin, this.pressureMin);
		return e.pointerType === "pen" ? fp(e.pressure > 0 ? e.pressure : .5, r, i) : (typeof t.simulatePressure == "boolean" ? t.simulatePressure : this.simulatePressure) ? fp(this.velocity.feed(e.clientX, e.clientY, e.timeStamp || performance.now()), r, i) : 1;
	}
	startStroke(e, t, n = !1) {
		if (!n && this.isFull()) {
			this.mode = "none", this.pointer = null, this.dispatchEvent(new CustomEvent("sketch-full", {
				detail: { max: this.strokeCap() },
				bubbles: !0,
				composed: !0
			})), this.publish();
			return;
		}
		let r = this.layerView, i = this.view;
		(this.layerDirty && !this.deferRender || !Ma(r, i)) && (this.applyReadyLayer(), (this.layerDirty && !this.deferRender || !Ma(this.layerView, i)) && (this.layerAsync() ? this.requestLayer() : this.renderLayer())), this.erasing = n;
		let a = n ? {
			...this.brush(),
			color: "#000000"
		} : this.brush(), o = this.penAngle === null ? a : {
			...a,
			angle: ((a.angle + this.penAngle) % 360 + 360) % 360
		};
		this.velocity.reset();
		let s = Yr(o, this.worldSize(o), n ? "normal" : this.currentBlend()), c = n && kn(s, []);
		this.liveBrush = {
			...s,
			opacity: 1
		}, this.liveJoint = null, this.liveAlpha = s.opacity;
		let l = Math.random() * 4294967296 >>> 0;
		if (this.stroke = {
			id: this.doc.nextId++,
			brush: s,
			pts: [],
			seed: l,
			bbox: {
				x: 0,
				y: 0,
				w: 0,
				h: 0
			}
		}, this.stamper = new di(s, l), this.trembler = new xe(l), this.cutIdx = [], this.turns = this.currentPasses() && Fp(s) && (!n || c) ? new No(s.size) : null, this.startFlatInc(s, n), this.liveBuf = null, s.blend || n || s.opacity < .999) {
			let e = this.layerSurface();
			this.liveBuf = e ? Ei(e, this.liveKey) : null;
		}
		this.stab.reset(), this.mode = "draw", this.extendStroke(e, t), this.compose(), this.publish();
	}
	extendStroke(e, t) {
		let n = this.stroke, r = this.stamper;
		if (!n || !r || n.pts.length >= 6e4) return;
		let i = this.brush(), a = this.stab.feed({
			x: e.x,
			y: e.y,
			p: this.pressureOf(t)
		}, i.smoothing), o = this.trembler.apply(a.x, a.y, a.p, i.tremble, i.size);
		this.addPoint(o.x, o.y, o.p);
	}
	addPoint(e, t, n) {
		let r = this.stroke, i = this.stamper;
		if (!r || !i) return;
		let { w: a, h: o } = this.dims(), [s, c] = Hr(this.view, e, t, a, o), l = r.pts.length;
		if (l >= 3 && r.pts[l - 3] === s && r.pts[l - 2] === c) return;
		if (l >= 3 && (this.pieceLen += Math.hypot(s - r.pts[l - 3], c - r.pts[l - 2])), l >= 3 && this.turns?.feed(s, c)) {
			let e = l / 3 - 1;
			this.cutIdx.push(e), this.clearLiveJoint(), this.pieceBoundary(e, "pass"), this.pieceLen = Math.hypot(s - r.pts[l - 3], c - r.pts[l - 2]);
			let t = this.layerSurface(), n = [
				r.pts[l - 3],
				r.pts[l - 2],
				An(r.brush, [
					0,
					0,
					r.pts[l - 1]
				])
			];
			this.liveBuf && kn(r.brush, []) && Ai(this.liveBuf, n[0], n[1], n[2] + 1 / this.liveBuf.view.zoom, (this.liveBrush ?? r.brush).color), this.liveBuf && t && (this.erasing ? Oi(t, this.liveBuf.ctx.canvas, this.liveAlpha) : ji(t, this.liveBuf.ctx.canvas, r.brush.blend, this.liveAlpha), this.liveBuf = Ei(t, this.liveKey)), this.liveJoint = n;
		} else l < 3 && this.turns?.feed(s, c);
		r.pts.push(s, c, n);
		let u = r.pts.length / 3 - 1;
		this.flatInc && u - this.pieceStart >= jp && this.pieceLen >= Mp * r.brush.size && (this.pieceBoundary(u, "chunk"), this.pieceLen = 0);
		let d = this.liveBuf ?? this.layerSurface();
		if (!d) return;
		d.view = this.layerView;
		let f = this.liveBrush ?? r.brush;
		for (let e of i.feed(s, c, n)) bi(d, f, e);
	}
	endStroke(e) {
		let t = this.stroke;
		if (t && e.type === "pointerup") {
			let t = this.brush();
			if (t.smoothing > 0) {
				let n = this.local(e);
				for (let r = 0; r < 8; r++) {
					let r = this.stab.feed({
						x: n.x,
						y: n.y,
						p: this.pressureOf(e)
					}, t.smoothing), i = this.trembler.apply(r.x, r.y, r.p, t.tremble, t.size);
					this.addPoint(i.x, i.y, i.p);
				}
			}
		}
		this.clearLiveJoint(), this.liveJoint = null;
		let n = this.liveBuf, r = this.erasing;
		if (this.stroke = null, this.stamper = null, this.liveBuf = null, this.erasing = !1, !t || !t.pts.length) return;
		let i = this.stopFlatInc();
		if (r) return this.endErase(t, [...new Set(this.cutIdx)].sort((e, t) => e - t));
		let a = t.pts.length / 3, o = this.simplifyPx();
		if (i && this.finishFlatInc(i, t)) {
			this.lastCompaction = {
				before: a,
				after: i.points
			}, this.cutIdx = [], this.turns = null, this.error = null, this.invalidate();
			return;
		}
		let s = [...new Set(this.cutIdx)].filter((e) => e > 0 && e < a - 1).sort((e, t) => e - t), c = t.pts, l = s;
		if (o > 0) {
			let e = o / this.layerView.zoom, n = t.brush.pressure ? .04 : Infinity, r = Po(t.pts, s).map((t) => Qr(t, e, n)), i = [], a = [];
			r.forEach((e, t) => {
				t > 0 && a.push(i.length / 3 - 1), i.push(...t > 0 ? e.slice(3) : e);
			}), t.pts = i, s = a;
		}
		if (this.cutIdx = [], this.turns = null, this.lastCompaction = {
			before: a,
			after: t.pts.length / 3
		}, t.bbox = qr(t.pts, Jr(t.brush)), i?.heavy) {
			if (s.length && Fp(t.brush)) {
				let e = Po(t.pts, s).map((e, n) => ({
					id: n ? this.doc.nextId++ : t.id,
					brush: t.brush,
					pts: e,
					seed: t.seed + n,
					bbox: qr(e, Jr(t.brush))
				}));
				if (this.doc.addMany(e)) {
					if (this.error = null, n) {
						let e = this.layerSurface();
						e && ji(e, n.ctx.canvas, t.brush.blend, t.brush.opacity);
					}
					this.compose();
					return;
				}
			}
		} else if (this.flattens() && this.flattenStroke(t, o, s)) {
			this.error = null, this.invalidate();
			return;
		}
		if (s.length && Fp(t.brush)) {
			let e = o > 0 ? Math.max(o, .35) / this.layerView.zoom : 0, r = t.brush.pressure ? .06 : Infinity, i = Po(c, l).map((n, i) => {
				let a = i ? this.doc.nextId++ : t.id, o = e > 0 && n.length >= 12 ? li(n, e, r) : null, s = !!o && o.length < n.length, c = s ? o : n, l = {
					id: a,
					brush: t.brush,
					pts: c,
					seed: t.seed + i,
					bbox: qr(c, Jr(t.brush))
				};
				return s && (l.curve = !0, l.bbox = qr(ai(l), Jr(t.brush))), l;
			});
			if (this.doc.addMany(i)) {
				if (this.error = null, this.lastCompaction = {
					before: a,
					after: i.reduce((e, t) => e + t.pts.length / 3, 0)
				}, n) {
					let e = this.layerSurface();
					e && ji(e, n.ctx.canvas, t.brush.blend, t.brush.opacity);
				}
				this.compose();
				return;
			}
			this.error = "limite de traits ou de points atteinte", this.invalidate();
		} else {
			if (o > 0 && c.length >= 12) {
				let e = Math.max(o, .35) / this.layerView.zoom, n = t.brush.pressure ? .06 : Infinity, r = [];
				for (let [t, i] of Po(c, l).entries()) {
					let a = i.length >= 12 ? li(i, e, n) : i;
					r.push(...t > 0 ? a.slice(3) : a);
				}
				r.length < t.pts.length && (t.pts = r, t.curve = !0, t.bbox = qr(ai(t), Jr(t.brush)), this.lastCompaction = {
					before: a,
					after: r.length / 3
				});
			}
			if (!this.doc.add(t)) this.error = "limite de traits ou de points atteinte", this.invalidate();
			else {
				if (this.error = null, n) {
					let e = this.layerSurface();
					e && ji(e, n.ctx.canvas, t.brush.blend, t.brush.opacity);
				}
				this.compose();
			}
		}
	}
	rgbaOf(e) {
		let t = Hn(e);
		if (t) return t;
		let n = document.createElement("canvas").getContext("2d");
		return n ? (n.fillStyle = "#000000", n.fillStyle = e, Hn(String(n.fillStyle))) : null;
	}
	backdropAt(e) {
		if (e > 0) return { known: !1 };
		let t = this.backgroundColor();
		return {
			known: !0,
			color: t ? this.rgbaOf(t) : null
		};
	}
	outlineTol(e, t) {
		return Math.min(Math.max(e, .25) / this.layerView.zoom, .08 * t);
	}
	importSources() {
		return String(this.importFrom ?? "").split(/\s+/).filter(Boolean).slice(0, 8);
	}
	importShapes(e, t = !1) {
		let n = performance.now(), r = (e) => (this.imported = { error: e }, this.publish(), 0);
		if (e !== void 0) this.importState = e;
		else {
			let e = this.importSources(), t = this.importLast && e.includes(this.importLast) ? this.importLast : e[0];
			t && (this.importState = B(v(t)));
		}
		let i = this.importState && typeof this.importState == "object" ? this.importState : {}, a = Number(i.width), o = Number(i.height), s = Array.isArray(i.paths) ? i.paths.filter((e) => !!e && typeof e.color == "string" && typeof e.d == "string" && e.d.length > 0) : [];
		if (i.status !== "ready" || !(a > 0 && o > 0) || !s.length) return r("rien à importer");
		let c = this.canvasEl;
		if (!c) return r("toile pas prête");
		let l = c.getBoundingClientRect();
		if (!(l.width > 0 && l.height > 0)) return r("toile non affichée");
		let { w: u, h: d } = this.dims(), f = Array.isArray(i.frame) && i.frame.length === 6 && i.frame.every((e) => Number.isFinite(e)) ? i.frame : null, p = f ? [
			[0, 0],
			[a, 0],
			[0, o],
			[a, o]
		].map(([e, t]) => Op(f, e, t)) : [], m = p.length > 0 && Math.min(...p.map((e) => e[0])) < l.right && Math.max(...p.map((e) => e[0])) > l.left && Math.min(...p.map((e) => e[1])) < l.bottom && Math.max(...p.map((e) => e[1])) > l.top, h;
		if (f && (this.importPlace === "screen" || this.importPlace !== "view" && m)) h = f;
		else {
			let e = Math.min(l.width * .9 / a, l.height * .9 / o);
			h = [
				e,
				0,
				0,
				e,
				l.left + (l.width - a * e) / 2,
				l.top + (l.height - o * e) / 2
			];
		}
		let g = (e, t) => {
			let [n, r] = Op(h, e, t);
			return Hr(this.view, (n - l.left) / l.width * u, (r - l.top) / l.height * d, u, d);
		}, _ = Math.hypot(h[0], h[1]) * (u / l.width) || 1, y = Math.max(.25, Math.min(8, Number(this.simplify) || .35)), b = Number(this.importTolerance), x = Number.isFinite(b) && b > 0 ? Math.max(.02, Math.min(8, b)) : 0, S = i.keepColors === !0 ? [] : this.skipColors(), C = this.importColorsFrom && i.keepColors !== !0 ? Yp(B(v(this.importColorsFrom))) : [], w = /* @__PURE__ */ new Map(), T = (e, t) => Math.abs(e[0] - t[0]) + Math.abs(e[1] - t[1]) + Math.abs(e[2] - t[2]) < .06, E = [];
		for (let e of s) {
			let t = Hn(e.color);
			if (!t || S.some((e) => T(e, t))) continue;
			if (C.length) {
				let n = e.color.toLowerCase();
				w.has(n) || w.set(n, w.size);
				let r = C[w.get(n) % C.length];
				t[0] = r[0], t[1] = r[1], t[2] = r[2];
			}
			let n = et(e.d, x > 0 ? x : y / _);
			if (!n?.length) continue;
			let r = lt(n.map((e) => e.map((e) => e.map(([e, t]) => g(e, t)))), x > 0 ? x * _ / this.view.zoom : y / this.view.zoom), i = typeof e.opacity == "number" && Number.isFinite(e.opacity) ? Math.max(0, Math.min(1, e.opacity)) : 1;
			r.length && i > 0 && E.push({
				rgba: [
					t[0],
					t[1],
					t[2],
					1
				],
				shape: r,
				alpha: i
			});
		}
		if (!E.length) return r("aucune forme à importer");
		try {
			let e = E.map((e) => We(e.shape)), i = Math.min(...e.map((e) => e.x)), a = Math.min(...e.map((e) => e.y)), o = {
				x: i,
				y: a,
				w: Math.max(...e.map((e) => e.x + e.w)) - i,
				h: Math.max(...e.map((e) => e.y + e.h)) - a
			}, s = t ? [] : this.doc.strokes, c = t ? 0 : this.targetFlat(o), l = c < s.length ? s[c] : null, u = this.backdropAt(c), d = l ? l.flat : [];
			for (let e of E) if (d = br(d, e.shape, e.rgba, e.alpha, "normal", u), nr(d) > 2e5) return r("trop de sommets : réduire les couleurs ou augmenter la tolérance");
			let f = {
				id: l ? l.id : this.doc.nextId++,
				brush: {
					...de,
					hardness: 1,
					opacity: 1,
					pressure: !1,
					blend: void 0
				},
				pts: [],
				seed: 1,
				flat: d,
				bbox: Cr(d)
			};
			return this.doc.replace([
				...s.slice(0, c),
				...d.length ? [f] : [],
				...s.slice(c + +!!l)
			]), this.importMark = {
				serial: this.doc.serial,
				rev: this.doc.rev
			}, t && this.hasSelection() && (this.clearSelection(), this.drawOverlay()), this.imported = {
				layers: E.length,
				regions: d.length,
				ms: Math.round(performance.now() - n)
			}, this.invalidate(), this.dispatchEvent(new CustomEvent("sketch-import", {
				detail: this.imported,
				bubbles: !0,
				composed: !0
			})), E.length;
		} catch (e) {
			return r(e instanceof Error ? e.message : "import impossible");
		}
	}
	skipColors() {
		return this.importSkip.split(",").map((e) => e.trim()).filter(Boolean).flatMap((e) => {
			if (e === "background") {
				let e = this.rgbaOf(this.backgroundColor());
				return e && e[3] >= .999 ? [e] : [];
			}
			let t = Hn(e);
			return t ? [t] : [];
		});
	}
	targetFlat(e) {
		let t = this.doc.strokes, n = (t) => t.x <= e.x + e.w && t.x + t.w >= e.x && t.y <= e.y + e.h && t.y + t.h >= e.y;
		for (let e = t.length - 1; e >= 0; e--) {
			if (t[e].flat) return e;
			if (n(t[e].bbox)) break;
		}
		return t.length;
	}
	commitFlat(e, t, n) {
		if (nr(n) > 2e5) return !1;
		let r = this.doc.strokes, i = t < r.length ? r[t] : null, a = {
			...e.brush,
			blend: void 0,
			opacity: 1,
			pressure: !1
		}, o = {
			id: i ? i.id : e.id,
			brush: a,
			pts: [],
			seed: e.seed,
			flat: n,
			bbox: Cr(n)
		};
		return this.doc.replace([
			...r.slice(0, t),
			...n.length ? [o] : [],
			...r.slice(t + +!!i)
		]), this.flattened++, !0;
	}
	flatTarget(e) {
		let t = this.targetFlat(e);
		return {
			index: t,
			regions: (t < this.doc.strokes.length ? this.doc.strokes[t] : null)?.flat ?? [],
			back: this.backdropAt(t)
		};
	}
	startFlatInc(e, t) {
		if (this.stopFlatInc(), this.pieceStart = 0, this.pieceJoint = "start", this.pieceLen = 0, t || !this.flattens() || !kn(e, [])) return;
		let n = this.rgbaOf(e.color);
		if (!n) return;
		let r = this.simplifyPx();
		this.flatInc = new Lo({
			radius: (t) => An(e, t),
			tolerance: (e) => this.outlineTol(r, e),
			pressure: !!e.pressure,
			ztol: r > 0 ? r / this.layerView.zoom : 0,
			ptol: e.pressure ? .04 : Infinity,
			src: n,
			alpha: e.opacity,
			mode: e.blend ?? "normal",
			multi: Fp(e),
			budgetMs: 40,
			heavyVertices: Ro
		}, (e) => this.flatTarget(e)), this.flatDoc = {
			arr: this.doc.strokes,
			len: this.doc.strokes.length
		};
	}
	pieceBoundary(e, t) {
		let n = this.stroke, r = this.flatInc;
		n && r && e > this.pieceStart && (r.push({
			pts: n.pts.slice(this.pieceStart * 3, (e + 1) * 3),
			joint: this.pieceJoint
		}), this.scheduleFlat()), this.pieceStart = e, this.pieceJoint = t;
	}
	scheduleFlat() {
		this.flatTimer ||= window.setTimeout(() => {
			this.flatTimer = 0;
			let e = this.flatInc;
			if (!e) return;
			let t = performance.now() + Np;
			e.step(() => performance.now() > t, !0), e.pending && this.scheduleFlat();
		}, 0);
	}
	stopFlatInc() {
		let e = this.flatInc;
		return this.flatInc = null, this.flatTimer && window.clearTimeout(this.flatTimer), this.flatTimer = 0, e;
	}
	finishFlatInc(e, t) {
		let n = this.flatDoc;
		this.flatDoc = null, e.push({
			pts: t.pts.slice(this.pieceStart * 3),
			joint: this.pieceJoint
		});
		let r = e.finish();
		if (!r || !n || this.doc.strokes !== n.arr || this.doc.strokes.length !== n.len || !kn(t.brush, t.pts)) return !1;
		try {
			return this.commitFlat(t, r.index, r.regions);
		} catch {
			return !1;
		}
	}
	flattens() {
		return this.flatten && this.merge && this.scripted?.flatten !== !1;
	}
	flattenStroke(e, t, n = []) {
		if (!kn(e.brush, e.pts)) return !1;
		let r = this.rgbaOf(e.brush.color), i = An(e.brush, e.pts);
		if (!r || !(i > 0)) return !1;
		let a = this.doc.strokes;
		try {
			let o = this.outlineTol(t, i), s = (Fp(e.brush) ? Po(e.pts, n) : [e.pts]).map((e, t) => {
				let n = Ln(e, i, o);
				return t > 0 && n.length ? cr("difference", n, [[Fo(e[0], e[1], i)]]) : n;
			}).filter((e) => e.length), c = s.length === 1 ? s[0] : s.flat();
			if (!c.length) return !1;
			let l = this.targetFlat(We(c)), u = l < a.length ? a[l] : null, d = this.backdropAt(l), f = u ? u.flat : [];
			for (let t of s) f = br(f, t, r, e.brush.opacity, e.brush.blend ?? "normal", d);
			return this.commitFlat(e, l, f);
		} catch {
			return !1;
		}
	}
	endErase(e, t = []) {
		let n = Math.max(0, Math.min(8, Number(this.simplify) || 0));
		if (!kn(e.brush, e.pts)) {
			let t = this.simplifyPx();
			t > 0 && (e.pts = Qr(e.pts, t / this.layerView.zoom, e.brush.pressure ? .04 : Infinity)), e.erase = !0, e.bbox = qr(e.pts, Jr(e.brush)), this.error = this.doc.add(e) ? null : "limite de traits ou de points atteinte", this.invalidate();
			return;
		}
		let r = An(e.brush, e.pts), i = e.brush.opacity, a = i < .999, o;
		try {
			let i = this.outlineTol(n, r);
			o = (a ? Po(e.pts, t) : [e.pts]).map((e, t) => {
				let n = Ln(e, r, i);
				return t > 0 && n.length ? cr("difference", n, [[Fo(e[0], e[1], r)]]) : n;
			}).filter((e) => e.length);
		} catch {
			this.error = "gomme : découpage impossible", this.invalidate();
			return;
		}
		if (!o.length) {
			this.invalidate();
			return;
		}
		let s = We(o.flat()), c = (e) => e.x <= s.x + s.w && e.x + e.w >= s.x && e.y <= s.y + s.h && e.y + e.h >= s.y, l = [], u = !1, d = !1;
		try {
			for (let e of this.doc.strokes) if (e.flat) {
				if (!c(e.bbox)) {
					l.push(e);
					continue;
				}
				let t = e.flat;
				for (let e of o) t = a ? Sr(t, e, i) : xr(t, e);
				u = !0, t.length && l.push({
					...e,
					flat: t,
					bbox: Cr(t)
				});
			} else l.push(e), !e.mask && !e.erase && c(e.bbox) && (d = !0);
		} catch {
			this.error = "gomme : découpage impossible", this.invalidate();
			return;
		}
		d && o.forEach((t, n) => {
			l.push({
				id: n ? this.doc.nextId++ : e.id,
				brush: e.brush,
				pts: [],
				seed: e.seed,
				mask: t,
				bbox: We(t)
			});
		}), (u || d) && this.doc.replace(l), this.error = null, this.invalidate();
	}
	clearLiveJoint() {
		let e = this.liveJoint;
		e && this.liveBuf && ki(this.liveBuf, e[0], e[1], e[2]);
	}
	holed(e, t, n = 1) {
		let r = this.eraseBuf ??= document.createElement("canvas");
		(r.width !== e.width || r.height !== e.height) && (r.width = e.width, r.height = e.height);
		let i = r.getContext("2d");
		return i ? (i.setTransform(1, 0, 0, 1, 0, 0), i.globalCompositeOperation = "copy", i.drawImage(e, 0, 0), i.globalCompositeOperation = "destination-out", i.globalAlpha = n, i.drawImage(t, 0, 0), i.globalAlpha = 1, i.globalCompositeOperation = "source-over", r) : e;
	}
	pickAt(e, t) {
		let n = this.canvasEl;
		if (!n) return null;
		let r = n.getBoundingClientRect();
		if (!(r.width > 0) || e < r.left || e >= r.right || t < r.top || t >= r.bottom) return null;
		let { w: i, h: a } = this.dims(), o = (e - r.left) / r.width * i, s = (t - r.top) / r.height * a, [c, l] = Hr(this.view, o, s, i, a), u = .5 / this.view.zoom, d = (e) => [
			e[0] * 255,
			e[1] * 255,
			e[2] * 255,
			e[3] * 255
		].map(Math.round), f = () => {
			let e = this.backgroundColor();
			return (e ? this.rgbaOf(e) : null) ?? [
				0,
				0,
				0,
				0
			];
		}, p = this.doc.strokes, m;
		for (let e = p.length - 1; e >= 0 && m === void 0; e--) {
			let t = p[e], n = t.bbox;
			if (!(c < n.x - u || c > n.x + n.w + u || l < n.y - u || l > n.y + n.h + u)) {
				if (t.erase) m = null;
				else if (t.mask) Rn(t.mask, c, l, 0) && (m = t.brush.opacity >= .999 ? f() : null);
				else if (t.flat) {
					let e = t.flat.filter((e) => Rn(e.shape, c, l, u));
					if (!e.length) continue;
					let n = e.length === 1 && Rn(e[0].shape, c, l, 0) ? e[0] : null;
					m = n && n.rgba[3] >= .999 && !n.blend ? n.rgba : null;
				} else ei(t, c, l, u) && (m = null);
			}
		}
		if (m === void 0 && (m = f()), m) return {
			pixel: d(m),
			exact: !0
		};
		let h = bp(n, (e - r.left) / r.width * n.width, (t - r.top) / r.height * n.height);
		return h ? { pixel: h } : null;
	}
	pick(e, t) {
		let n = Tp(e.clientX, e.clientY);
		n && (this.picked = n, this.live = {
			...this.live,
			color: n
		}, this.brushFrom && y(`${this.brushFrom}.color`, n), this.dispatchEvent(new CustomEvent("sketch-pick", {
			detail: {
				color: n,
				done: t
			},
			bubbles: !0,
			composed: !0
		}))), t && this.brushFrom && this.live.tool === "pick" && (this.live = {
			...this.live,
			tool: "paint"
		}, y(`${this.brushFrom}.tool`, "paint")), this.publish();
	}
	selectionTolerance() {
		let e = this.live.tolerance ?? this.tolerance, t = Number(e);
		return Number.isFinite(t) ? Math.max(0, Math.min(100, t)) : 0;
	}
	selectionContiguous() {
		return typeof this.live.contiguous == "boolean" ? this.live.contiguous : this.contiguous;
	}
	currentPasses() {
		return typeof this.live.passes == "boolean" ? this.live.passes : this.passes;
	}
	selectAt(e, t) {
		let n = this.selectStart;
		if (this.selectStart = null, n && Math.hypot(e.x - n.x, e.y - n.y) > 6) return;
		let { w: r, h: i } = this.dims(), [a, o] = Hr(this.view, e.x, e.y, r, i), s = 3 / this.view.zoom, c = this.currentTool() === "select-color", l = Ga(this.doc.strokes, a, o, s), u = l ? c ? Ja(this.doc.strokes, l, {
			tolerance: this.selectionTolerance(),
			contiguous: this.selectionContiguous()
		}) : [l] : [], d = [];
		if (!l) {
			let t = go(this.doc.strokes, a, o, s), n = _o(t, this.layerColorAt(e.x, e.y)), r = n && uo(n);
			r && (d = xo(this.doc.strokes, r, t, {
				tolerance: this.selectionTolerance(),
				contiguous: !c || this.selectionContiguous(),
				paper: this.paperRgba(),
				gap: 2 / this.view.zoom
			}).map((e) => e.id));
		}
		if (!t) this.selected = new Set(u), this.selectedStrokes = new Set(d);
		else if ((u.length || d.length) && u.every((e) => this.selected.has(e)) && d.every((e) => this.selectedStrokes.has(e))) {
			for (let e of u) this.selected.delete(e);
			for (let e of d) this.selectedStrokes.delete(e);
		} else {
			for (let e of u) this.selected.add(e);
			for (let e of d) this.selectedStrokes.add(e);
		}
		this.selectionChanged();
	}
	layerColorAt(e, t) {
		let n = this.layer;
		if (!n || this.layerDirty || !Ma(this.layerView, this.view)) return null;
		let { dpr: r } = this.dims(), i = bp(n, e * r, t * r);
		return i && i[3] > 0 ? [
			i[0] / 255,
			i[1] / 255,
			i[2] / 255,
			1
		] : null;
	}
	paperRgba() {
		let e = this.rgbaOf(this.backgroundColor());
		return e && e[3] > 0 ? e : null;
	}
	hasSelection() {
		return this.selected.size > 0 || this.selectedStrokes.size > 0;
	}
	clearSelection() {
		this.selected.clear(), this.selectedStrokes.clear();
	}
	pruneSelection() {
		if (this.selected.size) {
			let e = new Set(Ka(this.doc.strokes));
			for (let t of [...this.selected]) e.has(t) || this.selected.delete(t);
		}
		if (this.selectedStrokes.size) {
			let e = /* @__PURE__ */ new Set();
			for (let t of this.doc.strokes) co(t) && e.add(t.id);
			for (let t of [...this.selectedStrokes]) e.has(t) || this.selectedStrokes.delete(t);
		}
	}
	selectionChanged() {
		this.selVersion++, this.queueEdit(), this.drawOverlay(), this.publish(), this.dispatchEvent(new CustomEvent("sketch-select", {
			detail: this.selectionState(),
			bubbles: !0,
			composed: !0
		}));
	}
	selectedPainted() {
		return this.selectedStrokes.size ? this.doc.strokes.filter((e) => this.selectedStrokes.has(e.id) && co(e)) : [];
	}
	paintedSelectionView() {
		let e = this.selectedPainted();
		if (!e.length) return this.selCache = null, null;
		let t = `${this.doc.serial}|${this.doc.rev}|${this.selVersion}|${e.length}|${e[0].id}|${e[e.length - 1].id}`;
		if (this.selCache?.key === t) return this.selCache.value;
		let n = Infinity, r = Infinity, i = -Infinity, a = -Infinity;
		for (let t of e) n = Math.min(n, t.bbox.x), r = Math.min(r, t.bbox.y), i = Math.max(i, t.bbox.x + t.bbox.w), a = Math.max(a, t.bbox.y + t.bbox.h);
		let o = {
			x: n,
			y: r,
			w: i - n,
			h: a - r
		}, s = So(this.doc.strokes, o, 320), c = Co(s), l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Map();
		this.doc.strokes.forEach((e, t) => {
			this.selectedStrokes.has(e.id) && (l.add(t), u.set(e.id, c.get(t) ?? 0));
		});
		let d = wo(s, (e) => l.has(e), 3), f = so(e.map((e) => ({
			rgba: uo(e) ?? [
				0,
				0,
				0,
				1
			],
			weight: (u.get(e.id) ?? 0) + 1e-6 * Ao(e)
		})), 6).map((e) => Un([
			e[0],
			e[1],
			e[2],
			1
		])), p = {
			cells: u,
			cellArea: s.cell * s.cell,
			bbox: o,
			outline: d,
			colors: f
		};
		return this.selCache = {
			key: t,
			value: p
		}, p;
	}
	selectionState() {
		let e = Ya(this.selected), t = this.paintedSelectionView();
		if (!t) return e;
		let n = 0;
		for (let e of t.cells.values()) n += e;
		let r = e.bbox, i = t.bbox, a = r ? {
			x: Math.min(r.x, i.x),
			y: Math.min(r.y, i.y),
			w: Math.max(r.x + r.w, i.x + i.w) - Math.min(r.x, i.x),
			h: Math.max(r.y + r.h, i.y + i.h) - Math.min(r.y, i.y)
		} : i;
		return {
			count: e.count + t.cells.size,
			colors: [.../* @__PURE__ */ new Set([...e.colors, ...t.colors])],
			bbox: a,
			area: e.area + n * t.cellArea,
			strokes: t.cells.size
		};
	}
	selectAll() {
		this.selected = new Set(Ka(this.doc.strokes));
		let e = this.paperRgba();
		this.selectedStrokes = new Set(this.doc.strokes.filter((t) => co(t) && !mo(uo(t) ?? [
			0,
			0,
			0,
			0
		], e)).map((e) => e.id)), this.selectionChanged();
	}
	deselect() {
		this.hasSelection() && (this.clearSelection(), this.selectionChanged());
	}
	recolor(e) {
		if (!this.hasSelection() || this.readonly) return !1;
		let t = this.rgbaOf(e);
		if (!t) return this.error = `couleur illisible : ${e}`, this.publish(), !1;
		let n = this.doc.strokes, r = performance.now();
		try {
			let e = /* @__PURE__ */ new Set(), r = this.selected.size ? n.map((n) => {
				if (!n.flat || !n.flat.some((e) => this.selected.has(e))) return n;
				let { regions: r, fresh: i } = wr(n.flat, this.selected, t);
				for (let t of i) e.add(t);
				return {
					...n,
					flat: r,
					bbox: Cr(r)
				};
			}) : n;
			if (this.selectedStrokes.size) {
				let e = this.paintedSelectionView();
				r = jo(r, this.selectedStrokes, t, { weights: e?.cells }).strokes;
			}
			if (r !== n && r.some((e, t) => e !== n[t])) {
				for (let e = 0; e < r.length; e++) r[e] !== n[e] && !r[e].flat && Si(n[e], r[e]);
				this.doc.replace(r);
			}
			this.selected = e, this.error = null;
		} catch {
			this.error = "recoloration impossible";
		}
		return this.lastRecolorMs = performance.now() - r, this.invalidateChanged(n), this.dispatchEvent(new CustomEvent("sketch-select", {
			detail: this.selectionState(),
			bubbles: !0,
			composed: !0
		})), !this.error;
	}
	deleteSelection() {
		if (!this.hasSelection() || this.readonly) return;
		let e = this.doc.strokes, t = [];
		for (let n of e) {
			if (this.selectedStrokes.has(n.id) && co(n)) continue;
			if (!n.flat || !n.flat.some((e) => this.selected.has(e))) {
				t.push(n);
				continue;
			}
			let e = Tr(n.flat, this.selected);
			e.length && t.push({
				...n,
				flat: e,
				bbox: Cr(e)
			});
		}
		this.doc.replace(t), this.clearSelection(), this.invalidateChanged(e), this.dispatchEvent(new CustomEvent("sketch-select", {
			detail: this.selectionState(),
			bubbles: !0,
			composed: !0
		}));
	}
	editOp() {
		let e = this.liveEdit.op;
		return typeof e == "string" && Rp.includes(e) ? e : null;
	}
	editTargets() {
		return this.hasSelection() ? this.selected : new Set(Ka(this.doc.strokes));
	}
	queueEdit() {
		let e = this.editOp(), t = `${e}|${String(this.liveEdit.amount)}|${JSON.stringify(this.liveEdit.colors ?? null)}|${this.selVersion}`;
		t !== this.editSig && (this.editSig = t, clearTimeout(this.editTimer), e ? this.editTimer = window.setTimeout(() => this.previewEdit(e, Number(this.liveEdit.amount), this.liveEdit.colors), 40) : this.pending && this.cancelEdit());
	}
	editColors(e) {
		let t = Array.isArray(e) ? e : typeof e == "string" ? e.split(/[\s,;]+/) : [], n = [
			0,
			0,
			0,
			1
		], r = -1;
		for (let e of this.selected) {
			let t = He(e.shape);
			t > r && (r = t, n = e.rgba);
		}
		let i = t.map((e) => er(e, n)).filter((e) => !!e).slice(0, 8);
		return i.length ? i : [er("darker", n)];
	}
	previewEdit(e, t, n) {
		this.pending = null, this.editError = null;
		let r = this.editTargets(), i = !this.hasSelection();
		if (!r.size && !(Bp(e) && this.doc.strokes.some((e) => co(e) && (i || this.selectedStrokes.has(e.id)))) || this.readonly || !Rp.includes(e) || !Number.isFinite(t) || t === 0) return this.layerDirty = !0, this.compose(), this.publish(), !1;
		try {
			let a = /* @__PURE__ */ new Set(), o = this.doc.strokes, s;
			if (Bp(e)) s = this.mapColors(o, r, zp[e], Math.max(0, Math.min(100, t)) / 100, i, a);
			else if (e === "centerline") s = this.centerlines(o, r, Math.max(0, Math.min(400, Math.abs(t))) / this.view.zoom, i);
			else {
				let i = (e === "grow" ? Math.max(-400, Math.min(400, t)) : Math.max(.1, Math.min(400, Math.abs(t)))) / this.view.zoom, c = e === "outline" ? this.editColors(n) : void 0;
				s = o.map((t) => {
					if (!t.flat || !t.flat.some((e) => r.has(e))) return t;
					let n = Ar(t.flat, r, e, {
						amount: i,
						colors: c
					});
					for (let e of n.fresh) a.add(e);
					return n.regions.length ? {
						...t,
						flat: n.regions,
						bbox: Cr(n.regions)
					} : null;
				}).filter((e) => !!e);
			}
			this.pending = {
				strokes: s,
				fresh: a,
				base: o,
				len: o.length,
				global: i
			};
		} catch {
			this.editError = "retouche impossible";
		}
		return this.layerDirty = !0, this.compose(), this.publish(), !!this.pending;
	}
	centerlines(e, t, n, r = !1) {
		let i = Hn(this.background), a = (e) => !!i && i[3] > 0 && e.rgba[0] === i[0] && e.rgba[1] === i[1] && e.rgba[2] === i[2], o = r && i ? new Set([...t].filter((e) => !a(e))) : t, s = [], c = [], l = Ir * 40;
		for (let t of e) {
			if (!t.flat || !t.flat.some((e) => o.has(e))) {
				s.push(t);
				continue;
			}
			let e = t.flat.filter((e) => !o.has(e));
			e.length && s.push({
				...t,
				flat: e,
				bbox: Cr(e)
			});
			for (let e of t.flat) {
				if (!o.has(e)) continue;
				let t = zt(e.shape, {
					maxSide: 1600,
					prune: n
				});
				if (!t.lines.length) continue;
				let r = Yr({
					...this.brush(),
					color: Un([
						e.rgba[0],
						e.rgba[1],
						e.rgba[2],
						1
					]),
					hardness: 1,
					opacity: 1,
					pressure: !1,
					tip: "",
					scatter: 0,
					sizeJitter: 0,
					roundness: 1,
					angleJitter: 0
				}, t.width, e.blend ?? "normal");
				for (let e of t.lines) {
					let n = Math.min(e.length, Ir);
					if (n < 2 || (l -= n) < 0) continue;
					let i = [];
					for (let t = 0; t < n; t++) i.push(e[t][0], e[t][1], 1);
					c.push({
						id: this.doc.nextId++,
						brush: r,
						pts: i,
						curve: !0,
						seed: Math.random() * 4294967296 >>> 0,
						bbox: qr(i, t.width / 2)
					});
				}
			}
		}
		return [...s, ...c];
	}
	conversionPalette() {
		let e = this.paletteFrom || this.importColorsFrom;
		return e ? Yp(B(v(e))) : [];
	}
	mapColors(e, t, n, r, i, a) {
		let o = this.conversionPalette();
		if (!o.length) throw Error("palette vide");
		let s = [];
		for (let n of e) if (n.flat) for (let e of n.flat) t.has(e) && s.push(e.rgba);
		else if ((i || this.selectedStrokes.has(n.id)) && !n.mask && !n.erase) {
			let e = Hn(n.brush.color);
			e && s.push(e);
		}
		let c = oo(s, o, n, r);
		return e.map((e) => {
			if (e.flat) {
				let n = /* @__PURE__ */ new Map();
				for (let r of e.flat) if (t.has(r)) {
					let e = c.get(r.rgba.join(","));
					e && n.set(r, e);
				}
				if (!n.size) return e;
				let r = Mr(e.flat, n);
				for (let e of r.fresh) a.add(e);
				return {
					...e,
					flat: r.regions,
					bbox: Cr(r.regions)
				};
			}
			if (!(i || this.selectedStrokes.has(e.id)) || e.mask || e.erase) return e;
			let n = Hn(e.brush.color), r = n ? c.get(n.join(",")) : void 0;
			return r ? {
				...e,
				brush: {
					...e.brush,
					color: Un([
						r[0],
						r[1],
						r[2],
						1
					])
				}
			} : e;
		});
	}
	applyEdit() {
		let e = this.pending;
		return !e || e.base !== this.doc.strokes ? (this.pending = null, !1) : (this.pending = null, this.doc.replace(e.strokes), this.selected = e.global ? /* @__PURE__ */ new Set() : new Set(e.fresh), this.invalidate(), this.dispatchEvent(new CustomEvent("sketch-select", {
			detail: this.selectionState(),
			bubbles: !0,
			composed: !0
		})), !0);
	}
	cancelEdit() {
		clearTimeout(this.editTimer), (this.pending || this.editError) && (this.pending = null, this.editError = null, this.layerDirty = !0, this.compose(), this.publish());
	}
	get backend() {
		return this.constructor.drawingBackend;
	}
	thumbUrl(e) {
		if (!e) return "";
		let t = this.thumbUrls.get(e);
		return t || (t = URL.createObjectURL(e), this.thumbUrls.set(e, t)), t;
	}
	setDrawings(e) {
		let t = new Set(e.map((e) => e.thumb).filter((e) => !!e));
		for (let [e, n] of this.thumbUrls) t.has(e) || (URL.revokeObjectURL(n), this.thumbUrls.delete(e));
		this.drawings = e;
	}
	defaultName() {
		let e = /* @__PURE__ */ new Date(), t = (e) => String(e).padStart(2, "0");
		return `Dessin du ${t(e.getDate())}/${t(e.getMonth() + 1)} ${t(e.getHours())}:${t(e.getMinutes())}`;
	}
	async openLibrary() {
		let e = ++this.libToken;
		if (clearTimeout(this.saveTimer), this.saveTimer = 0, this.prefsReady = !1, !this.persist) this.libStatus = "off", this.setDrawings([]), this.publish();
		else {
			this.libStatus = "loading", this.publish();
			try {
				let t = this.persist, n = await ha(this.backend, t), r = await xa(this.backend, t), i = this.prefsRefs().length ? await ya(this.backend, t).catch(() => null) : null;
				if (e !== this.libToken) return;
				this.setDrawings(n), i && this.applySettings(Ra(i, this.prefsRefs())), this.prefsReady = !0;
				let a = r && !this.doc.strokes.length ? await this.backend.get(t, r) : null;
				if (e !== this.libToken) return;
				a ? this.load(a) : this.markSaved(), this.libStatus = "saved";
			} catch {
				e === this.libToken && (this.libStatus = "error");
			}
			this.publish();
		}
	}
	async openSvg(e) {
		let t = typeof e == "string" ? e : e && typeof e == "object" && typeof e.url == "string" ? e.url : "";
		if (!t || t === this.openedKey) return !1;
		this.openedKey = t;
		let n = ++this.openToken, r = await Ea(e), i = r ? await Ta(r) : null;
		if (n !== this.openToken) return !1;
		if (!i) return this.opened = { error: "dessin sans traits d'origine" }, this.publish(), !1;
		let a = this.strokeCap(), o = a > 0 ? i.slice(0, a) : i;
		return this.cancelStroke(), this.pending = null, this.clearSelection(), this.doc = new ri(), this.doc.strokes = o, this.doc.nextId = o.length + 1, this.opened = { strokes: o.length }, this.setView(this.homeView(), !0), this.atHome = !0, this.invalidate(), this.selectionChanged(), !0;
	}
	load(e) {
		let t = aa(e.data) ?? [];
		this.cancelStroke(), this.pending = null, this.clearSelection(), this.doc = new ri(), this.doc.strokes = t, this.doc.nextId = t.length + 1, this.drawingId = e.id, this.drawingName = e.name, this.drawingCreated = e.created, e.settings !== void 0 && this.applySettings(Ra(e.settings, this.settingsRefs())), this.markSaved(), this.setView(sa(e.view), !0), this.invalidate(), this.selectionChanged();
	}
	markSaved() {
		this.savedRef = {
			ref: this.doc.strokes,
			len: this.doc.strokes.length
		}, this.savedSettings = this.settingsNow;
	}
	dirty() {
		return this.savedRef.ref !== this.doc.strokes || this.savedRef.len !== this.doc.strokes.length || this.savedSettings !== this.settingsNow;
	}
	settingsRefs() {
		return Fa(this.settingsFrom);
	}
	prefsRefs() {
		return Fa(this.prefsFrom);
	}
	onSettingsValue(e, t) {
		if (this.settingsVals[e] = t, this.settingsRefs().some((t) => t.dp === e)) {
			let e = this.dirty();
			this.settingsNow = za(La(this.settingsRefs(), this.settingsVals)), this.dirty() !== e && this.publish(), this.queueSave();
		}
		this.prefsReady && this.prefsRefs().some((t) => t.dp === e) && this.queuePrefs();
	}
	applySettings(e) {
		for (let [t, n] of Object.entries(e)) {
			let e = this.settingsVals[t] ?? B(v(t)), r = {
				...e && typeof e == "object" && !Array.isArray(e) ? e : {},
				...n
			};
			this.settingsVals[t] = r;
			try {
				y(t, r);
			} catch {}
		}
		this.settingsNow = za(La(this.settingsRefs(), this.settingsVals));
	}
	queuePrefs() {
		this.persist && (clearTimeout(this.prefsTimer), this.prefsTimer = window.setTimeout(() => {
			this.prefsTimer = 0;
			let e = this.persist;
			e && ba(this.backend, e, La(this.prefsRefs(), this.settingsVals)).catch(() => void 0);
		}, Pp));
	}
	manual() {
		return this.saveMode === "manual";
	}
	queueSave() {
		!this.manual() && this.persist && this.libStatus !== "loading" && this.libStatus !== "off" && this.dirty() && (clearTimeout(this.saveTimer), this.saveTimer = window.setTimeout(() => {
			if (this.stroke || this.gestureActive()) {
				this.saveTimer = 0, this.queueSave();
				return;
			}
			let e = () => {
				this.saveTimer = 0, this.stroke || this.gestureActive() ? this.queueSave() : this.saveNow();
			}, t = window.requestIdleCallback;
			t ? t(e, { timeout: 4e3 }) : e();
		}, Ip));
	}
	async thumbnail(e = !1) {
		if (!this.doc.strokes.length) return null;
		let t = this.drawingId ?? "";
		if (!e && this.thumbBlob && this.thumbFor === t && Date.now() - this.thumbAt < Lp) return this.thumbBlob;
		let n = await this.renderThumbnail();
		return this.thumbBlob = n, this.thumbAt = Date.now(), this.thumbFor = t, n;
	}
	renderThumbnail() {
		let { w: e, h: t } = this.dims(), n = this.renderImage({
			area: "content",
			scale: Math.max(.25, 160 / Math.max(e, t, 1))
		});
		return new Promise((e) => {
			!n || typeof n.toBlob != "function" ? e(null) : n.toBlob((t) => e(t), "image/png");
		});
	}
	async saveNow(e = !1) {
		if (!this.persist) return !1;
		let t = this.persist, n = this.doc.strokes, r = n.length;
		if (!this.drawingId && !r) return this.markSaved(), !0;
		this.drawingId || (this.drawingId = Qi(), this.drawingName = this.drawingName || this.defaultName(), this.drawingCreated = Date.now());
		let i = this.drawingId, a = this.manual() || e, o = async (e) => {
			this.libProgress = e, a && (this.publish(), await new Promise((e) => requestAnimationFrame(() => e(null))));
		};
		this.libStatus = "saving";
		let s = { ...this.view }, c = this.doc.nextId, l = this.drawingName, u = this.drawingCreated || Date.now(), d = this.settingsRefs(), f = d.length ? La(d, this.settingsVals) : void 0, p = this.settingsNow, m = this.thumbnail(e), h;
		this.savingP = new Promise((e) => h = e);
		try {
			await o(5);
			let e = await m;
			await o(40);
			let a = la(n.slice(0, r));
			await o(65);
			let d = {
				ns: t,
				id: i,
				name: l,
				created: u,
				updated: Date.now(),
				strokes: r,
				thumb: e,
				view: s,
				nextId: c,
				data: a,
				...f ? { settings: f } : {}
			};
			if (await this.backend.put(d), await o(90), await Sa(this.backend, t, i), this.libProgress = 100, t !== this.persist) return !1;
			this.doc.strokes === n && (this.savedRef = {
				ref: n,
				len: r
			}), this.savedSettings = p;
			let h = {
				id: i,
				name: d.name,
				created: d.created,
				updated: d.updated,
				strokes: r,
				thumb: e
			};
			this.setDrawings([h, ...this.drawings.filter((e) => e.id !== i)]), this.libStatus = "saved";
		} catch {
			this.libStatus = "error";
		} finally {
			h();
		}
		return this.publish(), this.dirty() && this.queueSave(), this.libStatus === "saved";
	}
	async saveDrawing() {
		return !this.persist || (clearTimeout(this.saveTimer), this.saveTimer = 0, !this.drawingId && !this.doc.strokes.length) ? !1 : this.saveNow(!0);
	}
	async saveDrawingAs(e) {
		return !this.persist || !this.doc.strokes.length ? !1 : (clearTimeout(this.saveTimer), this.saveTimer = 0, this.drawingId = null, this.drawingName = Zi(e, Zi(`${this.drawingName || "Dessin"} (copie)`, "Copie")), this.drawingCreated = 0, this.savedRef = {
			ref: null,
			len: -1
		}, this.saveNow(!0));
	}
	async newDrawing() {
		this.savingP && await this.savingP, !this.manual() && (this.saveTimer || this.dirty()) && (clearTimeout(this.saveTimer), this.saveTimer = 0, await this.saveNow(!0)), this.cancelStroke(), this.pending = null, this.clearSelection(), this.doc = new ri(), this.drawingId = null, this.drawingName = this.defaultName(), this.drawingCreated = 0, this.markSaved(), this.persist && await Sa(this.backend, this.persist, null).catch(() => void 0), this.setView(this.homeView(), !0), this.atHome = !0, this.invalidate(), this.selectionChanged();
	}
	async openDrawing(e) {
		if (!this.persist || !ea(e) || va(e)) return !1;
		if (e === this.drawingId) return !0;
		this.savingP && await this.savingP, !this.manual() && (this.saveTimer || this.dirty()) && (clearTimeout(this.saveTimer), this.saveTimer = 0, await this.saveNow(!0));
		try {
			let t = await this.backend.get(this.persist, e);
			return t ? (this.load(t), await Sa(this.backend, this.persist, e), !0) : !1;
		} catch {
			return this.libStatus = "error", this.publish(), !1;
		}
	}
	async duplicateDrawing() {
		this.persist && this.doc.strokes.length && (this.savingP && await this.savingP, !this.manual() && (this.saveTimer || this.dirty()) && (clearTimeout(this.saveTimer), this.saveTimer = 0, await this.saveNow(!0)), this.drawingId = null, this.drawingName = Zi(`${this.drawingName || "Dessin"} (copie)`, "Copie"), this.drawingCreated = 0, this.savedRef = {
			ref: null,
			len: -1
		}, await this.saveNow());
	}
	async deleteDrawing(e) {
		if (this.persist && e && ea(e) && !va(e)) {
			try {
				await this.backend.remove(this.persist, e);
			} catch {
				this.libStatus = "error";
			}
			this.setDrawings(this.drawings.filter((t) => t.id !== e)), e === this.drawingId ? (clearTimeout(this.saveTimer), this.saveTimer = 0, this.drawingId = null, this.markSaved(), await this.newDrawing()) : this.publish();
		}
	}
	async renameDrawing(e) {
		this.drawingName = Zi(e, this.drawingName || this.defaultName()), this.drawingId && (this.savedRef = {
			ref: null,
			len: -1
		}), this.publish();
	}
	samplePalette(e = 6) {
		let t = [], n = this.hasSelection(), r = n ? "selection" : "drawing", i = (e, n) => {
			let r = uo(e);
			r && n > 0 && t.push({
				rgba: [
					r[0],
					r[1],
					r[2],
					e.brush.opacity
				],
				weight: n
			});
		};
		if (n) {
			for (let e of this.selected) t.push({
				rgba: e.rgba,
				weight: He(e.shape)
			});
			let e = this.paintedSelectionView();
			if (e) for (let t of this.selectedPainted()) i(t, (e.cells.get(t.id) ?? 0) * e.cellArea);
		} else {
			let e = this.doc.strokes;
			for (let n of e) if (n.flat) for (let e of n.flat) t.push({
				rgba: e.rgba,
				weight: He(e.shape)
			});
			let n = null;
			for (let t of e) co(t) && (n = n ? Ge(n, t.bbox) : t.bbox);
			if (n) {
				let t = So(e, n, 384), r = t.cell * t.cell;
				for (let [n, a] of Co(t)) i(e[n], a * r);
			}
		}
		let a = this.paperRgba(), o = so(t, e, a ? [a] : [], 4).map((e) => Un([
			e[0],
			e[1],
			e[2],
			1
		]));
		return this.sampled = {
			colors: o,
			from: r
		}, this.sampleTo && o.length && Ho(this.sampleTo, {
			type: this.sampleAction || "sampled",
			payload: {
				colors: o,
				from: r
			}
		}), this.publish(), o;
	}
	flatStats() {
		let e = 0, t = 0, n = 0, r = /* @__PURE__ */ new Set();
		for (let i of this.doc.strokes) if (i.mask && n++, i.flat) {
			t++, e += i.flat.length;
			for (let e of i.flat) r.add(e.color);
		}
		return {
			regions: e,
			colors: r.size,
			flats: t,
			masks: n,
			flattened: this.flattened
		};
	}
	async receiveGestures(e) {
		let t = Ce(e);
		if (!t) {
			let t = Ae(e);
			t && this.playGestures(t);
			return;
		}
		this.replay && this.endReplay(!0);
		let n = ++this.gestureJob;
		this.gestureState = {
			playing: !1,
			done: 0,
			total: 0,
			truncated: !1,
			loading: !0,
			stopped: !1,
			error: null
		}, this.publish();
		try {
			let e = await fetch(t, { credentials: "omit" });
			if (!e.ok) throw Error(`fichier de gestes : HTTP ${e.status}`);
			let r = await e.text();
			if (r.length > 3e7) throw Error("fichier de gestes trop volumineux");
			if (n !== this.gestureJob) return;
			let i = Ae(JSON.parse(r));
			if (!i) throw Error("fichier de gestes sans trait jouable");
			this.playGestures(i);
		} catch (e) {
			if (n !== this.gestureJob) return;
			this.gestureState = {
				playing: !1,
				done: 0,
				total: 0,
				truncated: !1,
				loading: !1,
				stopped: !1,
				error: e instanceof Error ? e.message : "fichier de gestes illisible"
			}, this.publish();
		}
	}
	async playGestures(e) {
		this.replay && this.endReplay(!0);
		let t = ++this.gestureJob;
		this.cancelStroke(), this.mode = "none", this.pointer = null;
		let { w: n, h: r } = this.dims(), i = Me(e.width, e.height, n, r), a = {
			playing: !0,
			done: 0,
			total: e.strokes.length,
			truncated: e.truncated,
			loading: !1,
			stopped: !1,
			error: null
		}, o = this.doc;
		o.beginGroup(), this.replay = {
			job: t,
			st: a,
			doc: o
		}, this.gestureState = { ...a }, this.publishNow();
		let s = performance.now(), c = s, l = s;
		this.deferRender = !0;
		try {
			for (let n of e.strokes) {
				if (t !== this.gestureJob) return a.done;
				if (!this.isConnected || this.doc !== o) return this.endReplay(!0), a.done;
				this.playStroke(n, i), a.done++;
				let e = performance.now();
				e - s > 24 && (e - c > 400 && (this.deferRender = !1, this.compose(), this.deferRender = !0, c = performance.now()), e - l >= 150 && (this.gestureState = { ...a }, this.publishNow(), l = e), await new Promise((e) => typeof requestAnimationFrame == "function" ? requestAnimationFrame(() => e()) : setTimeout(e, 0)), s = performance.now());
			}
		} finally {
			t === this.gestureJob && this.replay?.job === t && (this.deferRender = !1);
		}
		return t === this.gestureJob && this.replay?.job === t && this.endReplay(!1), a.done;
	}
	stopGestures() {
		this.replay ? (this.gestureJob++, this.endReplay(!0)) : this.gestureState?.loading && (this.gestureJob++, this.gestureState = {
			...this.gestureState,
			loading: !1,
			playing: !1,
			stopped: !0
		}, this.publish());
	}
	endReplay(e) {
		let t = this.replay;
		t && (this.replay = null, t.doc.endGroup(), this.deferRender = !1, this.gestureState = {
			...t.st,
			playing: !1,
			stopped: e
		}, this.compose(), this.publish());
	}
	playStroke(e, t) {
		let n = Number(e.brush.size);
		this.scripted = {
			...e.brush,
			size: (Number.isFinite(n) && n > 0 ? n : 8) * t.k
		};
		let r = Ne(e.pts.map((e, n) => n % 3 == 0 ? t.ox + e * t.k : n % 3 == 1 ? t.oy + e * t.k : e), 3, e.curve), i = (e) => ({
			type: "pointermove",
			pointerType: "pen",
			pressure: Math.max(.001, e),
			clientX: 0,
			clientY: 0,
			timeStamp: 0
		}), a = (e) => ({
			x: r[e],
			y: r[e + 1]
		});
		try {
			this.penAngle = null, this.startStroke(a(0), i(r[2]), e.brush.tool === "erase");
			for (let e = 3; e < r.length; e += 3) this.extendStroke(a(e), i(r[e + 2]));
			this.compose(), this.endStroke({ type: "gesture" });
		} catch {
			this.cancelStroke();
		} finally {
			this.scripted = null, this.mode = "none";
		}
	}
	cancelStroke() {
		this.erasing = !1, this.stroke && (this.stroke = null, this.stamper = null, this.liveBuf = null, this.layerDirty = !0);
	}
	undo() {
		this.stopGestures();
		let e = this.doc.strokes;
		this.doc.undo() && this.invalidateChanged(e);
	}
	redo() {
		this.stopGestures();
		let e = this.doc.strokes;
		this.doc.redo() && this.invalidateChanged(e);
	}
	clear() {
		this.stopGestures(), this.doc.clear(), this.invalidate();
	}
	fit() {
		let { w: e, h: t } = this.dims();
		this.setView(Zr(Xr(this.doc.strokes), e, t, .08, this.view.rotation), !0);
	}
	reset() {
		this.setView(this.homeView(), !0), this.atHome = !0;
	}
	zoomIn() {
		this.nav.zoomBy(1.6);
	}
	zoomOut() {
		this.nav.zoomBy(1 / 1.6);
	}
	rotateLeft() {
		this.nav.rotateBy(-mn);
	}
	rotateRight() {
		this.nav.rotateBy(mn);
	}
	straighten() {
		this.nav.straighten();
	}
	toSvg(e = {}) {
		try {
			let t;
			if (e.area === "view" || e.area === "page") {
				let { w: n, h: r } = this.dims();
				t = Ki(this.doc.strokes, {
					background: this.background,
					area: e.area === "page" ? this.pageRect() : Kr(this.view, n, r),
					margin: 0,
					source: e.source
				});
			} else t = Ki(this.doc.strokes, {
				background: this.background,
				source: e.source
			});
			return this.error = null, t;
		} catch (e) {
			return this.error = e instanceof Error ? e.message : "export impossible", this.publish(), null;
		}
	}
	setLast(e, t, n) {
		let r = URL.createObjectURL(e);
		for (this.exportUrls.push(r); this.exportUrls.length > kp;) URL.revokeObjectURL(this.exportUrls.shift());
		this.last = {
			url: r,
			mime: e.type,
			width: t,
			height: n,
			size: e.size
		}, this.publish(), this.exportTo && Ho(this.exportTo, {
			type: this.exportAction || "exported",
			payload: { ...this.last }
		});
	}
	save() {
		this.exportSource ? this.saveWithSource() : this.saveSvg();
	}
	async saveWithSource() {
		let e = this.doc.strokes, t = await wa(e);
		this.saveSvg(t);
	}
	saveSvg(e) {
		let t = this.liveExport.area ?? (this.hasAttribute("export-area") ? this.exportArea : "content");
		if (t === "view" || t === "page") {
			let { w: n, h: r } = t === "page" ? this.pageRect() : this.dims(), i = this.toSvg({
				area: t,
				source: e
			});
			i !== null && this.setLast(new Blob([i], { type: "image/svg+xml" }), Math.round(n), Math.round(r));
			return;
		}
		let n = this.toSvg({ source: e });
		if (n === null) return;
		let r = Xr(this.doc.strokes);
		this.setLast(new Blob([n], { type: "image/svg+xml" }), Math.round(r?.w ?? 0), Math.round(r?.h ?? 0));
	}
	renderImage(e = {}) {
		let { w: t, h: n } = this.dims(), r = Math.min(8, Math.max(.25, Number(e.scale) || 1)), i = t, a = n, o = { ...this.view };
		if (e.area === "page") {
			let e = this.pageRect();
			i = e.w, a = e.h, o = {
				x: e.x + e.w / 2,
				y: e.y + e.h / 2,
				zoom: 1,
				rotation: 0
			};
		}
		if (e.area === "content") {
			let e = Xr(this.doc.strokes);
			if (e && e.w > 0 && e.h > 0) {
				let r = Math.max(t, n) / Math.max(e.w, e.h);
				i = Math.max(1, e.w * r), a = Math.max(1, e.h * r), o = Zr(e, i, a, .04, 0);
			}
		}
		let s = Math.min(r, 8192 / Math.max(i, a)), c = document.createElement("canvas");
		c.width = Math.max(1, Math.round(i * s)), c.height = Math.max(1, Math.round(a * s));
		let l = c.getContext("2d");
		if (!l) return null;
		l.setTransform(s, 0, 0, s, 0, 0);
		let u = this.backgroundColor();
		return u && (l.fillStyle = u, l.fillRect(0, 0, i, a)), Bi({
			ctx: l,
			w: i,
			h: a,
			view: o
		}, this.doc.strokes, Kr(o, i, a)), c;
	}
	savePng() {
		let e = this.renderImage({
			scale: this.liveExport.scale ?? this.exportScale,
			area: this.liveExport.area ?? this.exportArea
		});
		e?.toBlob((t) => {
			t && this.setLast(t, e.width, e.height);
		}, "image/png");
	}
	strokeCap() {
		let e = Math.floor(Number(this.maxStrokes) || 0);
		return e > 0 ? e : 0;
	}
	isFull() {
		let e = this.strokeCap();
		return e > 0 && this.doc.strokes.length >= e;
	}
	setBackdrop(e) {
		let t = B(e), n = typeof t == "string" ? t.trim() : t && typeof t == "object" && typeof t.url == "string" ? String(t.url).trim() : "";
		if (n === this.backdropUrl) return;
		if (this.backdropUrl = n, this.backdrop = null, !n || !Dp(n, "image")) {
			this.compose();
			return;
		}
		let r = new Image();
		r.decoding = "async", r.onload = () => {
			this.backdropUrl === n && (this.backdrop = r, this.compose());
		}, r.src = n;
	}
	getState() {
		let e = this.brush();
		return {
			status: this.error ? "error" : "ready",
			error: this.error,
			zoom: this.view.zoom,
			x: this.view.x,
			y: this.view.y,
			rotation: this.view.rotation,
			strokes: this.doc.strokes.length,
			maxStrokes: this.strokeCap(),
			full: this.isFull(),
			points: this.doc.totalPoints,
			lastStroke: { ...this.lastCompaction },
			...this.flatStats(),
			drawing: this.mode === "draw",
			canUndo: this.doc.canUndo,
			canRedo: this.doc.canRedo,
			modified: this.doc.rev > (this.importMark.serial === this.doc.serial ? this.importMark.rev : 0),
			tool: this.currentTool(),
			color: e.color,
			picked: this.picked,
			sampled: this.sampled,
			imported: this.imported,
			opened: this.opened,
			gestures: this.gestureState,
			selection: this.selectionState(),
			size: e.size,
			blend: this.currentBlend(),
			bbox: Xr(this.doc.strokes),
			last: this.last,
			edit: {
				op: this.editOp(),
				preview: !!this.pending,
				error: this.editError,
				scope: this.hasSelection() ? "selection" : "all"
			},
			render: this.renderState(),
			library: {
				enabled: !!this.persist,
				status: this.libStatus,
				id: this.drawingId,
				name: this.drawingName,
				dirty: !!this.persist && this.dirty() && (this.doc.strokes.length > 0 || !!this.drawingId),
				progress: this.libProgress,
				mode: this.saveMode,
				drawings: this.drawings.map((e) => ({
					id: e.id,
					name: e.name,
					created: e.created,
					updated: e.updated,
					strokes: e.strokes,
					thumb: this.thumbUrl(e.thumb),
					current: e.id === this.drawingId
				}))
			}
		};
	}
	publish() {
		this.replay || this.publishNow();
	}
	publishNow() {
		this.queueSave();
		let e = this.getState();
		this.outDataProvider && y(this.outDataProvider, e), this.dispatchEvent(new CustomEvent("sketch-state", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
};
q([f({ type: Number })], Q.prototype, "width", void 0), q([f({ type: Number })], Q.prototype, "height", void 0), q([f({
	type: Boolean,
	attribute: "auto-size"
})], Q.prototype, "autoSize", void 0), q([f({
	type: Boolean,
	attribute: "export-source"
})], Q.prototype, "exportSource", void 0), q([f({
	type: String,
	attribute: "open-from"
})], Q.prototype, "openFrom", void 0), q([f({
	type: Number,
	attribute: "page-width"
})], Q.prototype, "pageWidth", void 0), q([f({
	type: Number,
	attribute: "page-height"
})], Q.prototype, "pageHeight", void 0), q([f({
	type: String,
	attribute: "page-fit"
})], Q.prototype, "pageFit", void 0), q([f({ type: String })], Q.prototype, "background", void 0), q([f({
	type: String,
	attribute: "backdrop-from"
})], Q.prototype, "backdropFrom", void 0), q([f({
	type: Number,
	attribute: "max-strokes"
})], Q.prototype, "maxStrokes", void 0), q([f({ type: String })], Q.prototype, "checker", void 0), q([f({
	type: String,
	attribute: "settings-from"
})], Q.prototype, "settingsFrom", void 0), q([f({
	type: String,
	attribute: "prefs-from"
})], Q.prototype, "prefsFrom", void 0), q([f({
	type: String,
	attribute: "sample-to"
})], Q.prototype, "sampleTo", void 0), q([f({
	type: Boolean,
	attribute: "brush-cursor"
})], Q.prototype, "brushCursor", void 0), q([f({
	type: String,
	attribute: "pen-eraser"
})], Q.prototype, "penEraser", void 0), q([f({
	type: String,
	attribute: "pen-barrel"
})], Q.prototype, "penBarrel", void 0), q([f({
	type: String,
	attribute: "pen-tilt"
})], Q.prototype, "penTilt", void 0), q([f({
	type: String,
	attribute: "touch"
})], Q.prototype, "touchMode", void 0), q([f({
	type: Number,
	attribute: "pressure-curve"
})], Q.prototype, "pressureGamma", void 0), q([f({
	type: Number,
	attribute: "pressure-min"
})], Q.prototype, "pressureMin", void 0), q([f({
	type: Boolean,
	attribute: "simulate-pressure"
})], Q.prototype, "simulatePressure", void 0), q([f({
	type: String,
	attribute: "sample-action"
})], Q.prototype, "sampleAction", void 0), q([f({
	type: String,
	attribute: "export-to"
})], Q.prototype, "exportTo", void 0), q([f({
	type: String,
	attribute: "export-action"
})], Q.prototype, "exportAction", void 0), q([f({
	type: Number,
	attribute: "checker-size"
})], Q.prototype, "checkerSize", void 0), q([f({ type: String })], Q.prototype, "color", void 0), q([f({ type: Number })], Q.prototype, "size", void 0), q([f({
	type: String,
	attribute: "size-space"
})], Q.prototype, "sizeSpace", void 0), q([f({ type: Number })], Q.prototype, "hardness", void 0), q([f({ type: Number })], Q.prototype, "opacity", void 0), q([f({ type: Number })], Q.prototype, "spacing", void 0), q([f({ type: Number })], Q.prototype, "smoothing", void 0), q([f({ type: Number })], Q.prototype, "tremble", void 0), q([f({ type: String })], Q.prototype, "tool", void 0), q([f({ type: Number })], Q.prototype, "tolerance", void 0), q([f({ type: Boolean })], Q.prototype, "contiguous", void 0), q([f({ type: Boolean })], Q.prototype, "pressure", void 0), q([f({ type: String })], Q.prototype, "tip", void 0), q([f({ type: Number })], Q.prototype, "angle", void 0), q([f({
	type: Boolean,
	attribute: "angle-follow"
})], Q.prototype, "angleFollow", void 0), q([f({
	type: Number,
	attribute: "angle-jitter"
})], Q.prototype, "angleJitter", void 0), q([f({
	type: Number,
	attribute: "size-jitter"
})], Q.prototype, "sizeJitter", void 0), q([f({ type: Number })], Q.prototype, "scatter", void 0), q([f({ type: Number })], Q.prototype, "roundness", void 0), q([f({ type: String })], Q.prototype, "blend", void 0), q([f({
	type: String,
	attribute: "tip-from"
})], Q.prototype, "tipFrom", void 0), q([f({
	type: String,
	attribute: "brush-from"
})], Q.prototype, "brushFrom", void 0), q([f({
	type: String,
	attribute: "view-from"
})], Q.prototype, "viewFrom", void 0), q([f({
	type: String,
	attribute: "import-from"
})], Q.prototype, "importFrom", void 0), q([f({
	type: Boolean,
	attribute: "import-auto"
})], Q.prototype, "importAuto", void 0), q([f({
	type: String,
	attribute: "gestures-from"
})], Q.prototype, "gesturesFrom", void 0), q([f({
	type: String,
	attribute: "import-place"
})], Q.prototype, "importPlace", void 0), q([f({
	type: String,
	attribute: "import-skip"
})], Q.prototype, "importSkip", void 0), q([f({
	type: Boolean,
	attribute: "import-replace"
})], Q.prototype, "importReplace", void 0), q([f({
	type: Number,
	attribute: "import-tolerance"
})], Q.prototype, "importTolerance", void 0), q([f({
	type: String,
	attribute: "import-colors-from"
})], Q.prototype, "importColorsFrom", void 0), q([f({
	type: String,
	attribute: "palette-from"
})], Q.prototype, "paletteFrom", void 0), q([f({
	type: String,
	attribute: "view-sync"
})], Q.prototype, "viewSync", void 0), q([f({ type: String })], Q.prototype, "control", void 0), q([f({
	type: String,
	attribute: "out-data-provider"
})], Q.prototype, "outDataProvider", void 0), q([f({ type: Boolean })], Q.prototype, "readonly", void 0), q([f({ type: Number })], Q.prototype, "simplify", void 0), q([f({
	type: Boolean,
	attribute: "no-worker"
})], Q.prototype, "noWorker", void 0), q([f({
	type: Boolean,
	attribute: "no-gpu"
})], Q.prototype, "noGpu", void 0), q([f({
	type: String,
	attribute: "render-mode"
})], Q.prototype, "renderMode", void 0), q([f({
	type: Boolean,
	attribute: "live-render"
})], Q.prototype, "liveRender", void 0), q([f({
	type: String,
	attribute: "render-from"
})], Q.prototype, "renderFrom", void 0), q([f({
	type: Number,
	attribute: "export-scale"
})], Q.prototype, "exportScale", void 0), q([f({
	type: String,
	attribute: "export-area"
})], Q.prototype, "exportArea", void 0), q([f({ type: Boolean })], Q.prototype, "flatten", void 0), q([f({ type: Boolean })], Q.prototype, "merge", void 0), q([f({
	type: Boolean,
	attribute: "hidden-preview"
})], Q.prototype, "hiddenPreview", void 0), q([f({ type: String })], Q.prototype, "persist", void 0), q([f({
	type: Boolean,
	attribute: "passes",
	converter: { fromAttribute: (e) => e !== "false" }
})], Q.prototype, "passes", void 0), q([f({
	type: String,
	attribute: "save-mode"
})], Q.prototype, "saveMode", void 0), q([f({
	type: String,
	attribute: "name-from"
})], Q.prototype, "nameFrom", void 0), q([p("canvas")], Q.prototype, "canvasEl", void 0), q([p("canvas.overlay")], Q.prototype, "overlayEl", void 0), Q = q([d("sonic-sketch")], Q);
function Yp(e) {
	return e && typeof e == "object" && !Array.isArray(e) && Array.isArray(e.colors) ? Yp(e.colors) : (Array.isArray(e) ? e : typeof e == "string" ? e.split(/[\s,;]+/) : []).flatMap((e) => {
		let t = typeof e == "string" ? Hn(e.trim()) : null;
		return t ? [t] : [];
	});
}
// src/addons/sketch/guide.ts
var Xp = [
	"none",
	"grid",
	"iso",
	"perspective1",
	"perspective2",
	"perspective3",
	"thirds",
	"golden",
	"diagonals",
	"radial",
	"face",
	"figure"
], Zp = [
	"debout",
	"contrapposto",
	"marche",
	"course",
	"assis",
	"bras-leves",
	"danse",
	"accroupi"
], Qp = {
	type: "none",
	color: "#2f7fd8",
	opacity: .55,
	anchor: "screen",
	spacing: 48,
	subdiv: 4,
	angle: 30,
	rotation: 0,
	horizon: .42,
	vp1: .5,
	vp2: 1.25,
	vp3: 1.9,
	rays: 24,
	yaw: 0,
	pitch: 0,
	pose: "debout",
	heads: 8,
	mirror: !1
}, $p = /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/-]+\)|[a-z]{3,20})$/i, em = (e, t, n) => Math.min(n, Math.max(t, e)), tm = (e) => e === "" || e == null || typeof e == "boolean" ? NaN : Number(e);
function nm(e, t = Qp) {
	let n = { ...t };
	if (!e || typeof e != "object") return n;
	let r = e;
	typeof r.type == "string" && Xp.includes(r.type) && (n.type = r.type), typeof r.color == "string" && $p.test(r.color.trim()) && (n.color = r.color.trim()), (r.anchor === "screen" || r.anchor === "world") && (n.anchor = r.anchor), typeof r.pose == "string" && Zp.includes(r.pose) && (n.pose = r.pose), typeof r.mirror == "boolean" && (n.mirror = r.mirror);
	let i = (e, t, i, a = !1) => {
		let o = tm(r[e]);
		Number.isFinite(o) && (n[e] = em(a ? Math.round(o) : o, t, i));
	};
	return i("opacity", 0, 1), i("spacing", 8, 400), i("subdiv", 1, 10, !0), i("angle", 10, 80), i("rotation", -90, 90), i("horizon", -1, 2), i("vp1", -3, 4), i("vp2", -3, 4), i("vp3", -3, 4), i("rays", 4, 96, !0), i("yaw", -1, 1), i("pitch", -1, 1), i("heads", 6, 9), n;
}
var rm = {
	to: (e) => e,
	from: (e) => e,
	k: 1
}, im = (e, t, n, r, i = 0, a = 0, o = Math.PI * 2, s = 48) => {
	let c = [], l = Math.cos(i), u = Math.sin(i);
	for (let i = 0; i <= s; i++) {
		let d = a + (o - a) * i / s, f = Math.cos(d) * n, p = Math.sin(d) * r;
		c.push([e + f * l - p * u, t + f * u + p * l]);
	}
	return c;
};
function am(e, t, n, r, i, a, o) {
	let s = Math.max(2, n), c = t * s ** +Math.ceil(Math.log(1 / a.k) / Math.log(s) - 1e-9), l = Math.cos(e), u = Math.sin(e), d = -u, f = l, p = [
		a.from([0, 0]),
		a.from([r, 0]),
		a.from([r, i]),
		a.from([0, i])
	], m = p.map(([e, t]) => e * l + t * u), h = p.map(([e, t]) => e * d + t * f), g = Math.ceil(Math.min(...m) / c), _ = Math.floor(Math.max(...m) / c), v = Math.min(...h), y = Math.max(...h);
	if (!(_ - g > 600)) for (let e = g; e <= _; e++) {
		let t = e * c, r = n > 1 && (e % n + n) % n === 0;
		o.push({
			pts: [a.to([l * t + d * v, u * t + f * v]), a.to([l * t + d * y, u * t + f * y])],
			w: +!!r
		});
	}
}
function om(e, t, n, r, i) {
	for (let a = 0; a < n; a++) {
		let o = a / n * Math.PI * 2;
		i.push([[e, t], [e + Math.cos(o) * r, t + Math.sin(o) * r]]);
	}
}
var sm = {
	debout: {
		lean: 0,
		head: 0,
		shoulder: 0,
		hip: 0,
		armL: [8, 4],
		armR: [-8, -4],
		legL: [4, 0],
		legR: [-4, 0]
	},
	contrapposto: {
		lean: 4,
		head: -6,
		shoulder: -6,
		hip: 7,
		armL: [14, 30],
		armR: [-6, -2],
		legL: [-2, 4],
		legR: [-12, 10]
	},
	marche: {
		lean: 3,
		head: 0,
		shoulder: 3,
		hip: -3,
		armL: [-28, -18],
		armR: [26, 30],
		legL: [24, -14],
		legR: [-22, -30]
	},
	course: {
		lean: 14,
		head: 6,
		shoulder: 5,
		hip: -5,
		armL: [-60, -100],
		armR: [55, 95],
		legL: [45, -10],
		legR: [-35, -95]
	},
	assis: {
		lean: -4,
		head: 0,
		shoulder: 0,
		hip: 0,
		armL: [10, 70],
		armR: [-10, -70],
		legL: [92, -92],
		legR: [86, -86]
	},
	"bras-leves": {
		lean: 0,
		head: -4,
		shoulder: 0,
		hip: 0,
		armL: [150, 20],
		armR: [-150, -20],
		legL: [6, 0],
		legR: [-6, 0]
	},
	danse: {
		lean: -8,
		head: -12,
		shoulder: 8,
		hip: -6,
		armL: [130, 40],
		armR: [-85, -50],
		legL: [-4, 2],
		legR: [-70, 75]
	},
	accroupi: {
		lean: 18,
		head: 0,
		shoulder: 0,
		hip: 0,
		armL: [30, 60],
		armR: [-30, -60],
		legL: [125, -150],
		legR: [118, -145]
	}
};
function cm(e, t, n) {
	let r = [], i = n * .88 / e.heads, a = t / 2, o = n * .06, s = sm[e.pose], c = e.mirror ? -1 : 1, l = (e) => e * Math.PI * c / 180, u = (e) => [Math.sin(e), Math.cos(e)], d = (e, t, n) => {
		let [r, i] = u(t);
		return [e[0] + r * n, e[1] + i * n];
	};
	for (let t = 0; t <= Math.floor(e.heads); t++) r.push({
		pts: [[a - 2.2 * i, o + t * i], [a - 1.9 * i, o + t * i]],
		w: +(t === 0)
	});
	r.push({
		pts: [[a - 2.05 * i, o], [a - 2.05 * i, o + e.heads * i]],
		w: 0
	});
	let f = l(s.lean), p = [a, o + (e.pose === "assis" || e.pose === "accroupi" ? .55 : .5) * e.heads * i + (e.pose === "accroupi" ? 1.2 * i : 0)], m = d(p, Math.PI + f, 2.6 * i), h = d(m, Math.PI + f + l(s.head), .62 * i);
	r.push({
		pts: im(h[0], h[1], .4 * i, .52 * i, l(s.head) + f),
		closed: !0,
		w: 2
	});
	let g = d(p, Math.PI + f, 1.75 * i);
	r.push({
		pts: im(g[0], g[1], .78 * i, .95 * i, f),
		closed: !0,
		w: 1
	});
	let _ = l(s.shoulder), v = l(s.hip), y = [m[0] - Math.cos(_ + f) * .95 * i, m[1] - Math.sin(_ + f) * .95 * i + .15 * i], b = [m[0] + Math.cos(_ + f) * .95 * i, m[1] + Math.sin(_ + f) * .95 * i + .15 * i], x = [p[0] - Math.cos(v) * .7 * i, p[1] - Math.sin(v) * .7 * i], S = [p[0] + Math.cos(v) * .7 * i, p[1] + Math.sin(v) * .7 * i];
	r.push({
		pts: [
			x,
			S,
			d(S, Math.PI + v * .5, .55 * i),
			d(x, Math.PI + v * .5, .55 * i)
		],
		closed: !0,
		w: 1
	}), r.push({
		pts: [y, b],
		w: 1
	}), r.push({
		pts: [
			p,
			d(p, Math.PI + f, 1 * i),
			g,
			m,
			h
		],
		w: 2
	});
	let C = (e, [t, n], i, a, o) => {
		let s = d(e, l(t), i), c = d(s, l(t + n), a), u = d(c, l(t + n), o);
		r.push({
			pts: [
				e,
				s,
				c
			],
			w: 2
		}), r.push({
			pts: [c, u],
			w: 1
		});
		for (let t of [
			e,
			s,
			c
		]) r.push({
			pts: [t],
			w: 1,
			dot: !0
		});
	};
	return C(y, [s.armL[0], s.armL[1]], 1.5 * i, 1.3 * i, .75 * i), C(b, [s.armR[0], s.armR[1]], 1.5 * i, 1.3 * i, .75 * i), C(x, [s.legL[0], s.legL[1]], 2 * i, 2 * i, .35 * i), C(S, [s.legR[0], s.legR[1]], 2 * i, 2 * i, .35 * i), r;
}
function lm(e, t, n) {
	let r = [], i = Math.min(n * .82, t * 1.05), a = t / 2, o = (n - i) / 2, s = i * .34, c = o + s, l = e.yaw, u = e.pitch;
	r.push({
		pts: im(a, c, s, s),
		closed: !0,
		w: 2
	});
	let d = a - l * s * .55;
	r.push({
		pts: im(d, c, s * .62 * (.35 + .65 * Math.abs(l)), s * .62, 0),
		closed: !0,
		w: 0
	});
	let f = (e, t, n) => {
		let i = [];
		for (let n = 0; n <= 24; n++) {
			let r = -1 + 2 * n / 24, o = a + (r + l * .35) * t;
			i.push([o, e + u * t * .35 * (1 - r * r)]);
		}
		r.push({
			pts: i,
			w: n
		});
	}, p = c, m = c + s * 1, h = c + s * 1.95, g = l * s * .3, _ = [];
	for (let e = 0; e <= 32; e++) {
		let t = e / 32 * Math.PI, n = a + g * Math.sin(t) + Math.cos(t) * s * (.92 - .25 * Math.sin(t) * Math.sin(t)), r = p + Math.sin(t) * (h - p);
		_.push([n, r]);
	}
	r.push({
		pts: _,
		w: 2
	});
	let v = [];
	for (let e = 0; e <= 32; e++) {
		let t = c - s + e / 32 * (h - (c - s)), n = Math.sqrt(Math.max(0, 1 - ((t - c) / (h - c + s * .01)) ** 2));
		v.push([a + l * s * .85 * (t < h ? Math.max(n, .25) : .25), t]);
	}
	r.push({
		pts: v,
		w: 1
	}), f(c - s * .55, s * .8, 0), f(p, s, 1), f((p + m) / 2 + s * .05, s * .95, 1), f(m, s * .85, 1), f(m + (h - m) * .38, s * .6, 0), f(h, s * .3, 0);
	let y = (p + m) / 2 + s * .05, b = s * .36;
	for (let e of [-1, 1]) {
		let t = a + l * s * .35 + e * b * (1 - e * l * .3);
		r.push({
			pts: im(t, y + u * s * .3, b * .5 * (1 - e * l * .35), b * .22),
			closed: !0,
			w: 0
		});
	}
	let x = d + (l >= 0 ? -1 : 1) * s * .05 * 0;
	return r.push({
		pts: im(x, (p + m) / 2, s * .13, (m - p) / 2),
		closed: !0,
		w: 0
	}), r;
}
function um(e, t, n, r = rm, i = {
	w: t,
	h: n
}) {
	let a = [], o = i.w, s = i.h, c = (e) => e.map((e) => ({
		...e,
		pts: e.pts.map(r.to)
	})), l = [], u = Math.hypot(o, s) * 6;
	switch (e.type) {
		case "grid": {
			let i = e.rotation * Math.PI / 180;
			return am(i, e.spacing, e.subdiv, t, n, r, a), am(i + Math.PI / 2, e.spacing, e.subdiv, t, n, r, a), a;
		}
		case "iso": {
			let i = e.angle * Math.PI / 180;
			return am(0, e.spacing, e.subdiv, t, n, r, a), am(Math.PI / 2 + i, e.spacing, e.subdiv, t, n, r, a), am(Math.PI / 2 - i, e.spacing, e.subdiv, t, n, r, a), a;
		}
		case "perspective1":
		case "perspective2":
		case "perspective3": {
			let t = s * e.horizon, n = [{
				pts: [[-u, t], [o + u, t]],
				w: 2
			}], r = [[o * e.vp1, t]];
			e.type !== "perspective1" && r.push([o * e.vp2, t]), e.type === "perspective3" && r.push([o * .5 * (e.vp1 + e.vp2), s * e.vp3]);
			for (let t of r) om(t[0], t[1], e.rays, u, l), n.push({
				pts: [t],
				w: 2,
				dot: !0
			});
			if (e.type === "perspective1") {
				let t = Math.max(2, Math.round(e.rays / 3));
				for (let e = 1; e < t; e++) n.push({
					pts: [[o * e / t, 0], [o * e / t, s]],
					w: 0
				});
			}
			return [...c(l.map((e) => ({
				pts: e,
				w: 0
			}))), ...c(n)];
		}
		case "thirds":
			for (let e of [1 / 3, 2 / 3]) {
				a.push({
					pts: [[o * e, 0], [o * e, s]],
					w: 1
				}, {
					pts: [[0, s * e], [o, s * e]],
					w: 1
				});
				for (let t of [1 / 3, 2 / 3]) a.push({
					pts: [[o * e, s * t]],
					w: 2,
					dot: !0
				});
			}
			return a.push({
				pts: [
					[0, 0],
					[o, 0],
					[o, s],
					[0, s]
				],
				closed: !0,
				w: 0
			}), c(a);
		case "golden": {
			for (let e of [.381966, .618034]) a.push({
				pts: [[o * e, 0], [o * e, s]],
				w: 1
			}, {
				pts: [[0, s * e], [o, s * e]],
				w: 1
			});
			let e = 0, t = 0, n = o, r = s, i = [];
			for (let a = 0; a < 9 && n > 1 && r > 1; a++) {
				let o = Math.min(n, r), s = a % 4, c = 0, l = 0, u = 0;
				s === 0 ? (c = e + o, l = t + o, u = Math.PI, e += o, n -= o) : s === 1 ? (c = e, l = t + o, u = -Math.PI / 2, t += o, r -= o) : s === 2 ? (c = e + n - o, l = t + r - o, u = 0, n -= o) : (c = e + o, l = t + r - o, u = Math.PI / 2, r -= o), i.push(...im(c, l, o, o, 0, u, u + Math.PI / 2, 16));
			}
			return a.push({
				pts: i,
				w: 2
			}), c(a);
		}
		case "diagonals": {
			a.push({
				pts: [[0, 0], [o, s]],
				w: 1
			}, {
				pts: [[o, 0], [0, s]],
				w: 1
			});
			let e = s * s / o;
			return a.push({
				pts: [[0, s], [Math.min(o, e), 0]],
				w: 0
			}, {
				pts: [[o, s], [Math.max(0, o - e), 0]],
				w: 0
			}), a.push({
				pts: [[0, 0], [Math.min(o, e), s]],
				w: 0
			}, {
				pts: [[o, 0], [Math.max(0, o - e), s]],
				w: 0
			}), a.push({
				pts: [[o / 2, 0], [o / 2, s]],
				w: 0
			}, {
				pts: [[0, s / 2], [o, s / 2]],
				w: 0
			}), c(a);
		}
		case "radial": {
			let t = [o / 2, s / 2];
			om(t[0], t[1], e.rays, u, l);
			let n = Math.hypot(o, s) / 2;
			for (let r = e.spacing, i = 1; r < n && i < 80; r += e.spacing, i++) a.push({
				pts: im(t[0], t[1], r, r, 0, 0, Math.PI * 2, 64),
				closed: !0,
				w: +(i % e.subdiv === 0)
			});
			return a.push({
				pts: [t],
				w: 2,
				dot: !0
			}), [...c(l.map((t, n) => ({
				pts: t,
				w: +(n % Math.max(1, Math.round(e.rays / 4)) === 0)
			}))), ...c(a)];
		}
		case "face": return c(lm(e, o, s));
		case "figure": return c(cm(e, o, s));
		default: return a;
	}
}
// src/addons/sketch/guide-element.ts
var dm = class extends o {
	constructor(...e) {
		super(...e), this.type = "none", this.color = Qp.color, this.opacity = Qp.opacity, this.anchor = "screen", this.spacing = Qp.spacing, this.subdiv = Qp.subdiv, this.pose = Qp.pose, this.settingsFrom = "", this.viewFrom = "", this.live = {}, this.view = { ...zr }, this.pinned = null, this.pinKey = "", this.unsubs = [], this.raf = 0, this.ro = null;
	}
	static {
		this.styles = s`
    :host { display: block; position: absolute; inset: 0; pointer-events: none; }
    canvas { display: block; width: 100%; height: 100%; pointer-events: none; }
  `;
	}
	settings() {
		let e = nm({
			type: this.type,
			color: this.color,
			opacity: this.opacity,
			anchor: this.anchor,
			spacing: this.spacing,
			subdiv: this.subdiv,
			pose: this.pose
		});
		return nm(this.live, e);
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), typeof ResizeObserver < "u" && (this.ro = new ResizeObserver(() => this.schedule()), this.ro.observe(this));
	}
	disconnectedCallback() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.ro?.disconnect(), this.ro = null, cancelAnimationFrame(this.raf), this.raf = 0, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("settingsFrom") || e.has("viewFrom")) && this.listen(), this.schedule();
	}
	listen() {
		for (let e of this.unsubs) e();
		if (this.unsubs = [], this.settingsFrom) {
			let e = this.settingsFrom, t = !1;
			this.unsubs.push(V(e, () => {
				t || (t = !0, queueMicrotask(() => {
					t = !1;
					let n = B(v(e));
					this.live = n && typeof n == "object" ? n : {}, this.schedule();
				}));
			}));
		}
		this.viewFrom && this.unsubs.push(V(this.viewFrom, (e) => {
			this.view = Vr(e, this.view), this.schedule();
		}));
	}
	repin() {
		this.pinned = { ...this.view }, this.schedule();
	}
	schedule() {
		this.raf || typeof requestAnimationFrame > "u" || (this.raf = requestAnimationFrame(() => {
			this.raf = 0, this.draw();
		}));
	}
	map(e, t, n) {
		let r = `${e.anchor}|${e.type}`;
		if (r !== this.pinKey && (this.pinKey = r, this.pinned = { ...this.view }), e.anchor !== "world" || !this.pinned) return {
			to: (e) => e,
			from: (e) => e,
			k: 1
		};
		let i = this.pinned, a = this.view;
		return {
			to: ([e, r]) => {
				let [o, s] = Hr(i, e, r, t, n);
				return Ur(a, o, s, t, n);
			},
			from: ([e, r]) => {
				let [o, s] = Hr(a, e, r, t, n);
				return Ur(i, o, s, t, n);
			},
			k: a.zoom / i.zoom
		};
	}
	draw() {
		let e = this.canvasEl;
		if (!e) return;
		let t = this.clientWidth, n = this.clientHeight, r = Math.min(2, window.devicePixelRatio || 1), i = Math.max(1, Math.round(t * r)), a = Math.max(1, Math.round(n * r));
		(e.width !== i || e.height !== a) && (e.width = i, e.height = a);
		let o = null;
		try {
			o = e.getContext("2d");
		} catch {
			o = null;
		}
		if (!o) return;
		o.setTransform(1, 0, 0, 1, 0, 0), o.clearRect(0, 0, i, a);
		let s = this.settings();
		if (s.type === "none" || !t || !n || s.opacity <= 0) return;
		o.setTransform(r, 0, 0, r, 0, 0), o.lineCap = "round", o.lineJoin = "round", o.strokeStyle = s.color, o.fillStyle = s.color;
		let c = um(s, t, n, this.map(s, t, n)), l = [
			.45,
			.8,
			1
		], u = [
			.75,
			1.1,
			1.6
		];
		for (let e of [
			0,
			1,
			2
		]) {
			o.globalAlpha = s.opacity * l[e], o.lineWidth = u[e];
			let t = new Path2D();
			for (let n of c) if (n.w === e) {
				if (n.dot) {
					let [e, t] = n.pts[0];
					o.beginPath(), o.arc(e, t, 2.6, 0, Math.PI * 2), o.fill();
				} else n.pts.forEach(([e, n], r) => r ? t.lineTo(e, n) : t.moveTo(e, n)), n.closed && t.closePath();
			}
			o.stroke(t);
		}
		o.globalAlpha = 1;
	}
	render() {
		return c`<canvas aria-hidden="true"></canvas>`;
	}
};
q([f({ type: String })], dm.prototype, "type", void 0), q([f({ type: String })], dm.prototype, "color", void 0), q([f({ type: Number })], dm.prototype, "opacity", void 0), q([f({ type: String })], dm.prototype, "anchor", void 0), q([f({ type: Number })], dm.prototype, "spacing", void 0), q([f({ type: Number })], dm.prototype, "subdiv", void 0), q([f({ type: String })], dm.prototype, "pose", void 0), q([f({
	type: String,
	attribute: "settings-from"
})], dm.prototype, "settingsFrom", void 0), q([f({
	type: String,
	attribute: "view-from"
})], dm.prototype, "viewFrom", void 0), q([p("canvas")], dm.prototype, "canvasEl", void 0), dm = q([d("sonic-sketch-guide")], dm);
// src/addons/sketch/subject.ts
var fm = [
	"garder",
	"simplifier",
	"retirer"
], pm = 1 / 3, mm = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
function hm(e) {
	let t = e.width * e.height, n = e.data, r = !1;
	for (let e = 0; e < t; e++) if ((n[e * 4 + 3] ?? 255) < 250) {
		r = !0;
		break;
	}
	let i = new Float32Array(t);
	for (let e = 0; e < t; e++) i[e] = r ? (n[e * 4 + 3] ?? 255) / 255 : (.3 * n[e * 4] + .59 * n[e * 4 + 1] + .11 * n[e * 4 + 2]) / 255;
	return i;
}
function gm(e, t, n, r) {
	if (r < .3) return e.slice();
	let i = Math.ceil(r * 2.5), a = [], o = 0;
	for (let e = -i; e <= i; e++) {
		let t = Math.exp(-(e * e) / (2 * r * r));
		a.push(t), o += t;
	}
	for (let e = 0; e < a.length; e++) a[e] /= o;
	let s = new Float32Array(t * n), c = new Float32Array(t * n);
	for (let r = 0; r < n; r++) for (let n = 0; n < t; n++) {
		let o = 0;
		for (let s = -i; s <= i; s++) o += e[r * t + Math.min(t - 1, Math.max(0, n + s))] * a[s + i];
		s[r * t + n] = o;
	}
	for (let e = 0; e < n; e++) for (let r = 0; r < t; r++) {
		let o = 0;
		for (let c = -i; c <= i; c++) o += s[Math.min(n - 1, Math.max(0, e + c)) * t + r] * a[c + i];
		c[e * t + r] = o;
	}
	return c;
}
function _m(e, t, n, r, i) {
	let a = new Float32Array(r * i), o = (r, i) => {
		let a = Math.min(t - 1, Math.max(0, r * t - .5)), o = Math.min(n - 1, Math.max(0, i * n - .5)), s = Math.floor(a), c = Math.floor(o), l = Math.min(t - 1, s + 1), u = Math.min(n - 1, c + 1), d = a - s, f = o - c, p = e[c * t + s] * (1 - d) + e[c * t + l] * d, m = e[u * t + s] * (1 - d) + e[u * t + l] * d;
		return p * (1 - f) + m * f;
	};
	for (let e = 0; e < i; e++) for (let t = 0; t < r; t++) {
		let n = 0;
		for (let [a, s] of [
			[.25, .25],
			[.75, .25],
			[.25, .75],
			[.75, .75]
		]) n += o((t + a) / r, (e + s) / i);
		a[e * r + t] = n / 4;
	}
	return a;
}
function vm(e, t, n, r = !1) {
	let i = new Float32Array(t * n);
	for (let a = 0; a < t * n; a++) i[a] = e[a] >= .5 === r ? 0 : 1e6;
	let a = Math.SQRT2;
	for (let e = 0; e < n; e++) for (let n = 0; n < t; n++) {
		let r = e * t + n;
		i[r] && (n > 0 && (i[r] = Math.min(i[r], i[r - 1] + 1)), e > 0 && (i[r] = Math.min(i[r], i[r - t] + 1), n > 0 && (i[r] = Math.min(i[r], i[r - t - 1] + a)), n < t - 1 && (i[r] = Math.min(i[r], i[r - t + 1] + a))));
	}
	for (let e = n - 1; e >= 0; e--) for (let r = t - 1; r >= 0; r--) {
		let o = e * t + r;
		i[o] && (r < t - 1 && (i[o] = Math.min(i[o], i[o + 1] + 1)), e < n - 1 && (i[o] = Math.min(i[o], i[o + t] + 1), r < t - 1 && (i[o] = Math.min(i[o], i[o + t + 1] + a)), r > 0 && (i[o] = Math.min(i[o], i[o + t - 1] + a))));
	}
	for (let e = 0; e < t * n; e++) i[e] && (i[e] = Math.min(i[e], 1e5) - .5);
	return i;
}
function ym(e, t, n) {
	let r = e.mask;
	if (!r || !(r.width > 0) || !(r.height > 0) || !r.data || r.data.length < r.width * r.height * 4) return null;
	let i = e.backgroundMode && fm.includes(e.backgroundMode) ? e.backgroundMode : "garder", a = Math.max(0, Math.min(8, Number.isFinite(e.feather) ? Number(e.feather) : 1.5)), o = gm(_m(hm(r), r.width, r.height, t, n), t, n, a * .6), s = 0;
	for (let e = 0; e < t * n; e++) o[e] >= .5 && s++;
	if (!s) return null;
	let c = vm(o, t, n), l = (e, r) => Math.min(n - 1, Math.max(0, Math.round(r))) * t + Math.min(t - 1, Math.max(0, Math.round(e))), u = (e, t) => c[l(e, t)] + .5 + a * .5, d = (e, t) => {
		if (t <= 0) return null;
		if (e.length === 3) {
			if (!(c[l(e[0], e[1])] > 0)) return null;
			let n = t * (.2 + .8 * e[2]), r = u(e[0], e[1]);
			return r >= n ? {
				pts: e,
				scale: 1
			} : r < .5 ? null : {
				pts: e,
				scale: r / n
			};
		}
		let n = [0, -1], r = -1, i = [], a = e.length / 3;
		for (let o = 0; o <= a; o++) {
			let s = -1;
			o < a && c[l(e[o * 3], e[o * 3 + 1])] > 0 && (s = (u(e[o * 3], e[o * 3 + 1]) / t - .2) / .8), i[o] = s, s >= .05 ? r < 0 && (r = o) : (r >= 0 && o - r > n[1] - n[0] + 1 && (n = [r, o - 1]), r = -1);
		}
		if (n[1] < n[0]) {
			let n = Math.floor(a / 2);
			return d([
				e[n * 3],
				e[n * 3 + 1],
				1
			], t);
		}
		let o = [];
		for (let t = n[0]; t <= n[1]; t++) o.push(e[t * 3], e[t * 3 + 1], Math.round(Math.min(e[t * 3 + 2], mm(i[t])) * 100) / 100);
		return {
			pts: o,
			scale: 1
		};
	};
	return {
		mode: i,
		w: t,
		h: n,
		m: o,
		din: c,
		feather: a,
		coverage: s / (t * n),
		fit: d,
		inside: (e) => o[e] >= .5,
		at: (e, t) => o[l(e, t)] >= .5
	};
}
function bm(e, t, n) {
	let { w: r, h: i } = e, a = r * i, o = vm(t.m, r, i, !0), s = 1.5 + t.feather, c = new Float32Array(a);
	for (let e = 0; e < a; e++) c[e] = mm((o[e] - s) / 2);
	let l = gm(c, r, i, n), u = (e) => {
		let o = new Float32Array(a);
		for (let t = 0; t < a; t++) o[t] = e[t] * c[t];
		let s = gm(o, r, i, n), u = new Float32Array(a), d = new Float32Array(a);
		for (let n = 0; n < a; n++) {
			d[n] = l[n] > .001 ? s[n] / l[n] : e[n];
			let r = mm((t.m[n] - .5) / .4), i = r * r * (3 - 2 * r);
			u[n] = i * e[n] + (1 - i) * d[n];
		}
		return [u, d];
	}, [d, f] = u(e.r), [p, m] = u(e.g), [h, g] = u(e.b);
	return {
		im: {
			...e,
			r: d,
			g: p,
			b: h
		},
		bg: {
			...e,
			r: f,
			g: m,
			b: g
		}
	};
}
function xm(e, t, n, r, i, a) {
	if (e.mode === "retirer") return t.filter((t) => e.inside(n(t)));
	if (r) return t;
	if (e.mode === "simplifier" && i) return t.filter((t) => e.inside(n(t)));
	if (a) {
		let r = t.filter((t) => e.inside(n(t))).length, i = t.filter((t) => !e.inside(n(t))).sort((e, t) => a(t) - a(e)), o = new Set(i.slice(0, Math.floor(pm * r) + 2));
		return t.filter((t) => e.inside(n(t)) || o.has(t));
	}
	let o = [], s = 0, c = 0;
	for (let r of t) e.inside(n(r)) ? (s++, o.push(r)) : c + 1 > .3333333333333333 * s + 2 || (c++, o.push(r));
	return o;
}
function Sm(e, t, n) {
	let { w: r, h: i, din: a } = e, o = r * i, s = new Float32Array(o), c = [], l = .7, u = [
		t / 22,
		t / 44,
		t / 90,
		Math.max(.9, t / 220)
	];
	for (let t of u) {
		let o = Math.max(1, Math.round(t * .9));
		for (let u = 0; u < i; u += o) for (let d = 0; d < r; d += o) {
			let f = -1;
			for (let e = u; e < Math.min(i, u + o); e++) for (let t = d; t < Math.min(r, d + o); t++) {
				let n = e * r + t;
				!(a[n] > 0) || s[n] >= .92 || (f < 0 || s[n] < s[f] - 1e-6 || Math.abs(s[n] - s[f]) <= 1e-6 && a[n] > a[f]) && (f = n);
			}
			if (f < 0) continue;
			let p = d + (Math.min(r, d + o) - d - 1) / 2, m = u + (Math.min(i, u + o) - u - 1) / 2, h = Math.round(m) * r + Math.round(p);
			(!(a[h] > 0) || s[h] >= .92) && (p = f % r, m = Math.floor(f / r));
			let g = e.fit([
				p,
				m,
				1
			], t);
			if (!g) continue;
			let _ = t * g.scale;
			if (_ < .6) continue;
			let v = Math.round(m) * r + Math.round(p);
			c.push({
				x: p,
				y: m,
				R: _,
				hard: l,
				color: n(v, _)
			});
			let y = Math.max(0, Math.floor(p - _)), b = Math.min(r - 1, Math.ceil(p + _)), x = Math.max(0, Math.floor(m - _)), S = Math.min(i - 1, Math.ceil(m + _));
			for (let e = x; e <= S; e++) for (let t = y; t <= b; t++) {
				let n = Math.hypot(t - p, e - m) / _, i = n <= l ? 1 : n >= 1 ? 0 : (1 - n) / .30000000000000004, a = e * r + t;
				s[a] = s[a] + (1 - s[a]) * i;
			}
		}
	}
	return c;
}
// src/addons/sketch/painterly.ts
function Cm(e) {
	let t = e >>> 0 || 1;
	return () => (t ^= t << 13, t >>>= 0, t ^= t >> 17, t ^= t << 5, t >>>= 0, t / 4294967296);
}
function wm(e, t) {
	let n = Math.min(1, t / Math.max(e.width, e.height)), r = Math.max(2, Math.round(e.width * n)), i = Math.max(2, Math.round(e.height * n)), a = new Float32Array(r * i), o = new Float32Array(r * i), s = new Float32Array(r * i), c = new Float32Array(r * i), l = e.data;
	for (let t = 0; t < e.height; t++) {
		let n = Math.min(i - 1, Math.floor(t * i / e.height));
		for (let i = 0; i < e.width; i++) {
			let u = Math.min(r - 1, Math.floor(i * r / e.width)), d = (t * e.width + i) * 4, f = n * r + u, p = (l[d + 3] ?? 255) / 255;
			a[f] += l[d] / 255 * p + (1 - p), o[f] += l[d + 1] / 255 * p + (1 - p), s[f] += l[d + 2] / 255 * p + (1 - p), c[f]++;
		}
	}
	for (let e = 0; e < r * i; e++) {
		let t = c[e] || 1;
		a[e] /= t, o[e] /= t, s[e] /= t;
	}
	return {
		w: r,
		h: i,
		r: a,
		g: o,
		b: s
	};
}
function Tm(e, t, n, r, i) {
	if (r < .3) return e.slice();
	let a = Math.ceil(r * 2.5), o = [], s = 0;
	for (let e = -a; e <= a; e++) {
		let t = Math.exp(-(e * e) / (2 * r * r));
		o.push(t), s += t;
	}
	for (let e = 0; e < o.length; e++) o[e] /= s;
	let c = new Float32Array(t * n), l = new Float32Array(t * n);
	for (let r = 0; r < n; r++) for (let s = 0; s < t; s++) {
		i && s === 0 && !(r & 15) && i(.5 * r / n);
		let l = 0;
		for (let n = -a; n <= a; n++) l += e[r * t + Math.min(t - 1, Math.max(0, s + n))] * o[n + a];
		c[r * t + s] = l;
	}
	for (let e = 0; e < n; e++) for (let r = 0; r < t; r++) {
		i && r === 0 && !(e & 15) && i(.5 + .5 * e / n);
		let s = 0;
		for (let i = -a; i <= a; i++) s += c[Math.min(n - 1, Math.max(0, e + i)) * t + r] * o[i + a];
		l[e * t + r] = s;
	}
	return l;
}
function $(e, t, n) {
	let r = (e) => n ? (t) => n((e + t) / 3) : void 0;
	return {
		w: e.w,
		h: e.h,
		r: Tm(e.r, e.w, e.h, t, r(0)),
		g: Tm(e.g, e.w, e.h, t, r(1)),
		b: Tm(e.b, e.w, e.h, t, r(2))
	};
}
var Em = (e, t, n) => "#" + [
	e,
	t,
	n
].map((e) => Math.round(Math.max(0, Math.min(1, e)) * 255).toString(16).padStart(2, "0")).join(""), Dm = {
	tap: 1.3,
	scan: 12,
	cover: 3.8
}, Om = 2.5, km = class {
	constructor(e) {
		this.report = e, this.done = 0, this.stageCost = 0, this.stageFuture = 0, this.last = 0, this.from = 0;
	}
	begin(e, t) {
		this.done += this.stageCost, this.stageCost = e, this.stageFuture = t, this.at(0);
	}
	rebase(e, t) {
		this.from = this.last, this.done = 0, this.stageCost = e, this.stageFuture = t;
	}
	at(e) {
		if (!this.report) return;
		let t = this.done + this.stageCost + this.stageFuture, n = t > 0 ? (this.done + this.stageCost * Math.min(1, Math.max(0, e))) / t : 0, r = this.from + (1 - this.from) * n;
		r > this.last && r < 1 && (this.last = r, this.report(r));
	}
}, Am = class extends km {
	constructor(e, t) {
		super(e), this.plan = t, this.i = 0, this.f = (e) => this.at(e), this.rest = t.reduce((e, t) => e + t, 0);
	}
	next() {
		let e = this.plan[this.i++] ?? 0;
		this.rest = Math.max(0, this.rest - e), this.begin(e, this.rest);
	}
	revise(e) {
		this.rebase(e, this.rest);
	}
}, jm = class extends km {
	constructor(e, t, n, r, i, a) {
		super(e), this.w = t, this.h = n, this.radii = r, this.steps = i, this.maxStrokes = a, this.frac = 1, this.fracAt = -1, this.wps = 0, this.wpsR = 0, this.plannedNow = 0, this.emitCost = null, this.N = t * n, this.budgetLeft = a;
	}
	blurCost(e) {
		let t = Math.max(.4, this.radii[e] * .5);
		return this.N * (2 * Math.ceil(t * 2.5) + 1) * Dm.tap;
	}
	cells(e) {
		return Math.ceil(this.w / this.steps[e]) * Math.ceil(this.h / this.steps[e]);
	}
	emitGuess(e, t) {
		let n = this.fracAt < 0 ? .65 ** e : this.frac * .65 ** (e - this.fracAt), r = Math.min(Math.max(1, this.cells(e) * Math.min(1, n)), t), i = this.radii[e], a = this.wps ? this.wps : 14 * this.radii[0] * this.radii[0], o = this.wps ? this.fracAt : 0;
		return [r * (a * (i / (this.wps ? this.wpsR : this.radii[0])) ** 1.5 * (o === 0 && e > 0 ? Om : 1)) * Dm.cover, r];
	}
	future(e, t) {
		let n = 0, r = this.budgetLeft;
		if (t === "emit") r -= this.plannedNow;
		else {
			t === "blur" && (n += this.N * Dm.scan);
			let [i, a] = this.emitGuess(e, r);
			n += i, r -= a;
		}
		for (let t = e + 1; t < this.radii.length && r > 0; t++) {
			let [e, i] = this.emitGuess(t, r);
			n += this.blurCost(t) + this.N * Dm.scan + e, r -= i;
		}
		return n;
	}
	prepare(e) {
		this.begin(e, this.blurCost(0) + this.future(0, "blur"));
	}
	stage(e, t, n) {
		this.budgetLeft = this.maxStrokes - n, t === "blur" && (this.emitCost = null), this.begin(t === "blur" ? this.blurCost(e) : t === "scan" ? this.N * Dm.scan : this.emitCost ?? 0, this.future(e, t));
	}
	scanned(e, t, n) {
		let r = Math.min(t, this.budgetLeft);
		this.plannedNow = r, this.emitCost = n * Dm.cover, this.frac = t / this.cells(e), this.fracAt = e, r > 0 && (this.wps = n / r, this.wpsR = this.radii[e]);
	}
};
function Mm(e, t = {}, n = {}) {
	n.progress?.(0);
	let r = Math.max(0, Math.min(1, t.detail ?? .6)), i = wm(e, Math.max(32, Math.min(1200, t.maxSide ?? 360))), { w: a, h: o } = i, s = a * o, c = Cm(t.seed ?? 7), l = Math.max(1, Math.min(2e4, t.maxStrokes ?? 12e3)), u = Math.max(.05, Math.min(1, t.opacity ?? .92)), d = Math.max(0, Math.min(.2, t.jitter ?? .025)), f = Math.max(0, Math.min(1, t.curvature ?? .5)), p = Math.max(1, Math.min(40, t.maxLength ?? 10)), m = t.threshold ?? .09 - .06 * r, h = Math.max(a, o), g = Math.max(2, Math.min(9, t.layers ?? 6)), _ = h / 14, v = Math.max(.9, 2.4 - 1.6 * r), y = [];
	for (let e = 0; e < g; e++) y.push(_ * (v / _) ** (e / (g - 1)));
	let b = y.map((e) => Math.max(1, Math.round(e))), x = new jm(n.progress, a, o, y, b, l);
	x.prepare(Km(a, o, {
		...t,
		style: "huile"
	}));
	let S = qm(i, {
		...t,
		style: "huile"
	}, (e) => x.at(e)), C = ym(t, a, o), w = C?.mode === "retirer", T = null;
	C?.mode === "simplifier" && ({im: S, bg: T} = bm(S, C, h / 40));
	let E = new Float32Array(s), D = new Float32Array(s), O = new Float32Array(s), k = 0, A = 0, j = 0;
	for (let e = 0; e < s; e++) k += S.r[e], A += S.g[e], j += S.b[e];
	k /= s, A /= s, j /= s;
	let M = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(t.background ?? "");
	M && (k = parseInt(M[1], 16) / 255, A = parseInt(M[2], 16) / 255, j = parseInt(M[3], 16) / 255), E.fill(k), D.fill(A), O.fill(j), w && (E.fill(-1), D.fill(-1), O.fill(-1));
	let N = (t.frame ?? 1e3) / h, P = [], F = [], I = {}, L = (e, t) => {
		let n = {};
		for (let [t, r] of Object.entries(e)) I[t] !== r && (n[t] = r);
		I = {
			...I,
			...e
		}, n.pts = t, P.push(n);
	}, R = {
		reset: !0,
		tool: "paint",
		blend: "normal",
		tip: "",
		angle: 0,
		angleFollow: !1,
		angleJitter: 0,
		scatter: 0,
		roundness: 1,
		spacing: .15,
		pressure: !0,
		sizeJitter: 0,
		tremble: 0
	};
	if (C && w) {
		let e = $(S, Math.max(.5, h / 120)), t = !0;
		for (let n of Sm(C, h, (t) => [
			e.r[t],
			e.g[t],
			e.b[t]
		])) {
			let [e, r, i] = n.color, s = Math.max(0, Math.floor(n.x - n.R)), c = Math.min(a - 1, Math.ceil(n.x + n.R)), l = Math.max(0, Math.floor(n.y - n.R)), u = Math.min(o - 1, Math.ceil(n.y + n.R));
			for (let t = l; t <= u; t++) for (let o = s; o <= c; o++) {
				let s = Math.hypot(o - n.x, t - n.y) / n.R, c = s <= n.hard ? 1 : s >= 1 ? 0 : (1 - s) / (1 - n.hard), l = t * a + o;
				E[l] += (e - E[l]) * c, D[l] += (r - D[l]) * c, O[l] += (i - O[l]) * c;
			}
			L({
				...t ? R : {},
				color: Em(e, r, i),
				size: Math.max(1, Math.round(2 * n.R * N)),
				hardness: n.hard,
				opacity: 1
			}, [
				Math.round(n.x * N),
				Math.round(n.y * N),
				1
			]), t = !1;
		}
	} else {
		let e = h / 6, t = !0;
		for (let n = e * .6; n < o + e * .6; n += e * 1.2) L({
			...t ? R : {},
			color: Em(k, A, j),
			size: Math.round(2 * e * N),
			hardness: .5,
			opacity: 1
		}, [
			Math.round(-e * .3 * N),
			Math.round(n * N),
			1,
			Math.round((a + e * .3) * N),
			Math.round(n * N),
			1
		]), t = !1;
	}
	let ee = (e, t, n, r, i, o, s, c) => {
		let l = e.length / 3;
		for (let u = i; u <= s; u++) for (let i = r; i <= o; i++) {
			let r = 0;
			for (let a = 0; a < l; a++) {
				let o = e[a * 3], s = e[a * 3 + 1], c = e[a * 3 + 2], d = a + 1 < l ? e[a * 3 + 3] : o, f = a + 1 < l ? e[a * 3 + 4] : s, p = a + 1 < l ? e[a * 3 + 5] : c, m = d - o, h = f - s, g = m * m + h * h, _ = g > 0 ? ((i - o) * m + (u - s) * h) / g : 0;
				_ = Math.max(0, Math.min(1, _));
				let v = o + m * _, y = s + h * _, b = t * (.2 + .8 * (c + (p - c) * _)), x = Math.hypot(i - v, u - y) / Math.max(.5, b), S = x <= n ? 1 : x >= 1 ? 0 : 1 - (x - n) / (1 - n);
				if (S > r && (r = S), r >= 1) break;
			}
			r > 0 && c(u * a + i, r);
		}
	};
	for (let e = 0; e < y.length && P.length < l; e++) {
		let t = y[e];
		x.stage(e, "blur", P.length);
		let n = $(S, Math.max(.4, t * .5), (e) => x.at(e));
		x.stage(e, "scan", P.length);
		let i = new Float32Array(s);
		for (let e = 0; e < s; e++) i[e] = .3 * n.r[e] + .59 * n.g[e] + .11 * n.b[e];
		let g = (e, t) => Math.min(o - 1, Math.max(0, Math.round(t))) * a + Math.min(a - 1, Math.max(0, Math.round(e))), _ = (e, t) => {
			let n = Math.min(a - 2, Math.max(1, Math.round(e))), r = Math.min(o - 2, Math.max(1, Math.round(t))), s = (e, t) => i[t * a + e];
			return [s(n + 1, r - 1) + 2 * s(n + 1, r) + s(n + 1, r + 1) - (s(n - 1, r - 1) + 2 * s(n - 1, r) + s(n - 1, r + 1)), s(n - 1, r + 1) + 2 * s(n, r + 1) + s(n + 1, r + 1) - (s(n - 1, r - 1) + 2 * s(n, r - 1) + s(n + 1, r - 1))];
		}, v = (e, t, r, i) => Math.hypot(n.r[e] - t, n.g[e] - r, n.b[e] - i), k = b[e], A = Math.max(.15, Math.min(.85, .25 + .6 * (e / Math.max(1, y.length - 1)))), j = [];
		for (let e = 0; e < o; e += k) for (let i = 0; i < a; i += k) {
			i === 0 && !(e & 7) && x.at(e / o);
			let s = 0, l = 0, u = -1, h = 0;
			for (let t = e; t < Math.min(o, e + k); t++) for (let e = i; e < Math.min(a, i + k); e++) {
				let n = t * a + e;
				if (w && !C.inside(n)) continue;
				let r = v(n, E[n], D[n], O[n]);
				s += r, l++, r > u && (u = r, h = n);
			}
			if (!l || s / l <= m) continue;
			let y = h % a, b = Math.floor(h / a), S = g(y, b), T = [
				n.r[S],
				n.g[S],
				n.b[S]
			], M = [
				y,
				b,
				.65
			], N = 0, P = 0;
			for (let e = 1; e <= p; e++) {
				let n = g(y, b);
				if (e > 1 && v(n, E[n], D[n], O[n]) < v(n, T[0], T[1], T[2])) break;
				let [i, s] = _(y, b), c = Math.hypot(i, s);
				if (c < 1e-4) break;
				let l = -s / c, u = i / c;
				if (N * l + P * u < 0 && (l = -l, u = -u), e > 1) {
					l = f * N + (1 - f) * l, u = f * P + (1 - f) * u;
					let e = Math.hypot(l, u) || 1;
					l /= e, u /= e;
				}
				let d = y + t * l, p = b + t * u;
				if (d < 0 || p < 0 || d > a - 1 || p > o - 1 || v(g(d, p), T[0], T[1], T[2]) > .18 + .1 * (1 - r)) break;
				y = d, b = p, N = l, P = u, M.push(y, b, 1);
			}
			if (M[M.length - 1] = M.length > 3 ? .55 : .8, d > 0) {
				let e = (c() - .5) * 2 * d;
				T[0] += e + (c() - .5) * d, T[1] += e + (c() - .5) * d, T[2] += e + (c() - .5) * d;
			}
			j.push({
				pts: M,
				color: T,
				seed: h,
				R: t,
				hard: A,
				err: s / l
			});
		}
		for (let e = j.length - 1; e > 0; e--) {
			let t = Math.floor(c() * (e + 1));
			[j[e], j[t]] = [j[t], j[e]];
		}
		C && (j = xm(C, j, (e) => e.seed, e < 2, t < h / 40, (e) => e.err).flatMap((e) => {
			if (!C.inside(e.seed)) {
				if (!T) return [e];
				let t = e.seed, r = T, i = [
					r.r[t] + e.color[0] - n.r[t],
					r.g[t] + e.color[1] - n.g[t],
					r.b[t] + e.color[2] - n.b[t]
				];
				return [{
					...e,
					color: i,
					hard: Math.max(.1, e.hard * .5)
				}];
			}
			if (C.mode === "garder") return [e];
			let r = C.fit(e.pts, t);
			return r ? [{
				...e,
				pts: r.pts,
				R: t * r.scale
			}] : [];
		}));
		let M = Math.min(j.length, l - P.length), I = new Int32Array(M * 4), R = 0;
		for (let e = 0; e < M; e++) {
			let t = j[e], n = Infinity, r = Infinity, i = -Infinity, s = -Infinity;
			for (let e = 0; e < t.pts.length; e += 3) n = Math.min(n, t.pts[e]), r = Math.min(r, t.pts[e + 1]), i = Math.max(i, t.pts[e]), s = Math.max(s, t.pts[e + 1]);
			let c = Math.max(0, Math.floor(n - t.R)), l = Math.max(0, Math.floor(r - t.R)), u = Math.min(a - 1, Math.ceil(i + t.R)), d = Math.min(o - 1, Math.ceil(s + t.R));
			I.set([
				c,
				l,
				u,
				d
			], e * 4), R += (u - c + 1) * (d - l + 1) * (t.pts.length / 3);
		}
		x.scanned(e, j.length, R), x.stage(e, "emit", P.length);
		let z = 0, B = 0;
		for (let e of j) {
			if (P.length >= l) break;
			let t = I[z * 4], n = I[z * 4 + 1], r = I[z * 4 + 2], i = I[z * 4 + 3];
			z & 15 || x.at(B / (R || 1)), B += (r - t + 1) * (i - n + 1) * (e.pts.length / 3);
			let [a, o, s] = e.color;
			ee(e.pts, e.R, e.hard, t, n, r, i, (e, t) => {
				let n = t * u;
				E[e] += (a - E[e]) * n, D[e] += (o - D[e]) * n, O[e] += (s - O[e]) * n;
			});
			let c = [];
			for (let t = 0; t < e.pts.length; t += 3) c.push(Math.round(e.pts[t] * N), Math.round(e.pts[t + 1] * N), Math.round(e.pts[t + 2] * 100) / 100);
			L({
				color: Em(a, o, s),
				size: Math.max(1, Math.round(2 * e.R * N)),
				hardness: Math.round(e.hard * 100) / 100,
				opacity: u
			}, c), z++;
		}
		F.push({
			radius: Math.round(t * N * 10) / 10,
			strokes: z
		});
	}
	n.progress?.(1);
	let { error: z, preview: B } = Nm(S, E, D, O, w ? C.inside : null, t.preview);
	return {
		width: Math.round(a * N),
		height: Math.round(o * N),
		strokes: P,
		error: z,
		layers: F,
		preview: B,
		subject: C?.coverage
	};
}
function Nm(e, t, n, r, i, a) {
	let o = e.w * e.h, s = 0, c = 0;
	for (let a = 0; a < o; a++) (!i || i(a)) && (s += Math.hypot(e.r[a] - t[a], e.g[a] - n[a], e.b[a] - r[a]), c++);
	let l;
	if (a) {
		let a = new Uint8ClampedArray(o * 4);
		for (let e = 0; e < o; e++) a[e * 4] = t[e] * 255, a[e * 4 + 1] = n[e] * 255, a[e * 4 + 2] = r[e] * 255, a[e * 4 + 3] = i && !i(e) ? 0 : 255;
		l = {
			width: e.w,
			height: e.h,
			data: a
		};
	}
	return {
		error: (i ? s / Math.max(1, c) : s / o) / Math.sqrt(3),
		preview: l
	};
}
// src/addons/sketch/prefilter.ts
var Pm = [
	"auto",
	"aucun",
	"median",
	"bilateral",
	"kuwahara",
	"kuwahara-aniso",
	"trame-aniso",
	"aplats"
], Fm = (e, t, n) => .299 * e + .587 * t + .114 * n, Im = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
function Lm(e, t, n) {
	let { w: r, h: i } = e;
	t = Math.max(1, Math.round(t));
	let a = new Float32Array((2 * t + 1) * (2 * t + 1)), o = (e, o) => {
		let s = new Float32Array(r * i);
		for (let c = 0; c < i; c++) for (let l = 0; l < r; l++) {
			n && l === 0 && !(c & 7) && n((o + c / i) / 3);
			let u = 0, d = Math.max(0, c - t), f = Math.min(i - 1, c + t), p = Math.max(0, l - t), m = Math.min(r - 1, l + t);
			for (let t = d; t <= f; t++) {
				let n = t * r;
				for (let t = p; t <= m; t++) a[u++] = e[n + t];
			}
			s[c * r + l] = Rm(a, u, u >> 1);
		}
		return s;
	};
	return {
		w: r,
		h: i,
		r: o(e.r, 0),
		g: o(e.g, 1),
		b: o(e.b, 2)
	};
}
function Rm(e, t, n) {
	let r = 0, i = t - 1;
	for (; i > r;) {
		let t = e[r + i >> 1], a = r, o = i;
		for (; a <= o;) {
			for (; e[a] < t;) a++;
			for (; e[o] > t;) o--;
			if (a <= o) {
				let t = e[a];
				e[a] = e[o], e[o] = t, a++, o--;
			}
		}
		if (n <= o) i = o;
		else if (n >= a) r = a;
		else return e[n];
	}
	return e[n];
}
function zm(e, t, n, r) {
	let { w: i, h: a } = e, o = Math.max(1, Math.ceil(2 * t)), s = new Float32Array((2 * o + 1) * (2 * o + 1));
	for (let e = -o; e <= o; e++) for (let n = -o; n <= o; n++) s[(e + o) * (2 * o + 1) + n + o] = Math.exp(-(n * n + e * e) / (2 * t * t));
	let c = 1 / (2 * n * n), l = 1024, u = /* @__PURE__ */ new Float32Array(1025);
	for (let e = 0; e <= l; e++) u[e] = Math.exp(-(3 * e / l) * c);
	let d = new Float32Array(i * a), f = new Float32Array(i * a), p = new Float32Array(i * a), { r: m, g: h, b: g } = e;
	for (let e = 0; e < a; e++) for (let t = 0; t < i; t++) {
		r && t === 0 && !(e & 7) && r(e / a);
		let n = e * i + t, c = m[n], _ = h[n], v = g[n], y = 0, b = 0, x = 0, S = 0, C = Math.max(0, e - o), w = Math.min(a - 1, e + o), T = Math.max(0, t - o), E = Math.min(i - 1, t + o);
		for (let n = C; n <= w; n++) {
			let r = n * i, a = (n - e + o) * (2 * o + 1) - t + o;
			for (let e = T; e <= E; e++) {
				let t = r + e, n = m[t] - c, i = h[t] - _, o = g[t] - v, d = n * n + i * i + o * o, f = s[a + e] * u[Math.min(l, d * l / 3 | 0)];
				y += m[t] * f, b += h[t] * f, x += g[t] * f, S += f;
			}
		}
		d[n] = y / S, f[n] = b / S, p[n] = x / S;
	}
	return {
		w: i,
		h: a,
		r: d,
		g: f,
		b: p
	};
}
function Bm(e, t, n) {
	let { w: r, h: i } = e;
	t = Math.max(1, Math.round(t));
	let a = r + 1, o = [
		new Float64Array(a * (i + 1)),
		new Float64Array(a * (i + 1)),
		new Float64Array(a * (i + 1))
	], s = new Float64Array(a * (i + 1)), c = [
		e.r,
		e.g,
		e.b
	];
	for (let e = 0; e < i; e++) {
		let t = 0, n = 0, i = 0, l = 0;
		for (let u = 0; u < r; u++) {
			let d = e * r + u, f = c[0][d], p = c[1][d], m = c[2][d];
			t += f, n += p, i += m, l += f * f + p * p + m * m;
			let h = (e + 1) * a + u + 1, g = e * a + u + 1;
			o[0][h] = o[0][g] + t, o[1][h] = o[1][g] + n, o[2][h] = o[2][g] + i, s[h] = s[g] + l;
		}
	}
	let l = (e, t, n, r, i) => e[(i + 1) * a + r + 1] - e[n * a + r + 1] - e[(i + 1) * a + t] + e[n * a + t], u = {
		w: r,
		h: i,
		r: new Float32Array(r * i),
		g: new Float32Array(r * i),
		b: new Float32Array(r * i)
	};
	for (let e = 0; e < i; e++) for (let a = 0; a < r; a++) {
		n && a === 0 && !(e & 7) && n(e / i);
		let c = Infinity, d = 0, f = 0, p = 0;
		for (let n = 0; n < 4; n++) {
			let u = Math.max(0, n & 1 ? a : a - t), m = Math.min(r - 1, n & 1 ? a + t : a), h = Math.max(0, n & 2 ? e : e - t), g = Math.min(i - 1, n & 2 ? e + t : e), _ = (m - u + 1) * (g - h + 1), v = l(o[0], u, h, m, g) / _, y = l(o[1], u, h, m, g) / _, b = l(o[2], u, h, m, g) / _, x = l(s, u, h, m, g) / _ - (v * v + y * y + b * b);
			x < c && (c = x, d = v, f = y, p = b);
		}
		let m = e * r + a;
		u.r[m] = d, u.g[m] = f, u.b[m] = p;
	}
	return u;
}
function Vm(e, t, n = 8, r) {
	let { w: i, h: a } = e, o = i * a;
	t = Math.max(2, t);
	let s = new Float32Array(o), c = new Float32Array(o), l = new Float32Array(o), u = [
		e.r,
		e.g,
		e.b
	], d = (e, t, n) => e[Math.min(a - 1, Math.max(0, n)) * i + Math.min(i - 1, Math.max(0, t))];
	for (let e = 0; e < a; e++) for (let t = 0; t < i; t++) {
		let n = 0, r = 0, a = 0;
		for (let i of u) {
			let o = (d(i, t + 1, e - 1) + 2 * d(i, t + 1, e) + d(i, t + 1, e + 1) - d(i, t - 1, e - 1) - 2 * d(i, t - 1, e) - d(i, t - 1, e + 1)) / 4, s = (d(i, t - 1, e + 1) + 2 * d(i, t, e + 1) + d(i, t + 1, e + 1) - d(i, t - 1, e - 1) - 2 * d(i, t, e - 1) - d(i, t + 1, e - 1)) / 4;
			n += o * o, r += o * s, a += s * s;
		}
		let o = e * i + t;
		s[o] = n, c[o] = r, l[o] = a;
	}
	let f = Math.max(1, t / 3), p = $({
		w: i,
		h: a,
		r: s,
		g: c,
		b: l
	}, f, r ? (e) => r(.05 * e) : void 0), m = .33, h = (m + Math.cos(Math.PI / 8)) / Math.sin(Math.PI / 8) ** 2, g = /* @__PURE__ */ new Float32Array(8), _ = /* @__PURE__ */ new Float32Array(8);
	for (let e = 0; e < 8; e++) g[e] = Math.cos(2 * Math.PI * e / 8), _[e] = Math.sin(2 * Math.PI * e / 8);
	let v = {
		w: i,
		h: a,
		r: new Float32Array(o),
		g: new Float32Array(o),
		b: new Float32Array(o)
	}, y = /* @__PURE__ */ new Float64Array(24), b = /* @__PURE__ */ new Float64Array(24), x = /* @__PURE__ */ new Float64Array(8), S = Math.ceil(t * 2 / 1);
	for (let o = 0; o < a; o++) for (let s = 0; s < i; s++) {
		r && s === 0 && !(o & 7) && r(.05 + .95 * o / a);
		let c = o * i + s, l = p.r[c], u = p.g[c], d = p.b[c], f = Math.sqrt((l - d) * (l - d) + 4 * u * u), C = (l + d + f) / 2, w = (l + d - f) / 2, T = C - l, E = -u, D = Math.hypot(T, E);
		D > 1e-12 ? (T /= D, E /= D) : (T = 0, E = 1);
		let O = C + w > 1e-12 ? (C - w) / (C + w) : 0, k = t * (1 + O) / 1, A = t * 1 / (1 + O);
		y.fill(0), b.fill(0), x.fill(0);
		let j = Math.ceil(Math.min(S, Math.sqrt(k * k * T * T + A * A * E * E))), M = Math.ceil(Math.min(S, Math.sqrt(k * k * E * E + A * A * T * T)));
		for (let t = -M; t <= M; t++) {
			let n = Math.min(a - 1, Math.max(0, o + t));
			for (let r = -j; r <= j; r++) {
				let a = (r * T + t * E) / k, o = (-r * E + t * T) / A, c = a * a + o * o;
				if (c > 1) continue;
				let l = n * i + Math.min(i - 1, Math.max(0, s + r)), u = e.r[l], d = e.g[l], f = e.b[l], p = Math.exp(-3.125 * c);
				for (let e = 0; e < 8; e++) {
					let t = a * g[e] + o * _[e], n = -a * _[e] + o * g[e], r = t + m - h * n * n;
					if (r <= 0) continue;
					let i = r * r * p;
					x[e] += i, y[e * 3] += u * i, y[e * 3 + 1] += d * i, y[e * 3 + 2] += f * i, b[e * 3] += u * u * i, b[e * 3 + 1] += d * d * i, b[e * 3 + 2] += f * f * i;
				}
			}
		}
		let N = 0, P = 0, F = 0, I = 0;
		for (let e = 0; e < 8; e++) {
			if (x[e] <= 0) continue;
			let t = y[e * 3] / x[e], r = y[e * 3 + 1] / x[e], i = y[e * 3 + 2] / x[e], a = Math.max(0, b[e * 3] / x[e] - t * t) + Math.max(0, b[e * 3 + 1] / x[e] - r * r) + Math.max(0, b[e * 3 + 2] / x[e] - i * i), o = 1 / (1 + (255 * Math.sqrt(a)) ** (n / 2));
			N += t * o, P += r * o, F += i * o, I += o;
		}
		I > 0 ? (v.r[c] = N / I, v.g[c] = P / I, v.b[c] = F / I) : (v.r[c] = e.r[c], v.g[c] = e.g[c], v.b[c] = e.b[c]);
	}
	return v;
}
function Hm(e, t, n = !1, r) {
	let { w: i, h: a } = e, o = i * a, s = Math.max(1, Math.floor(o / 2e4)), c = [];
	for (let e = 0; e < o; e += s) c.push(e);
	let l = c.slice().sort((t, n) => Fm(e.r[t], e.g[t], e.b[t]) - Fm(e.r[n], e.g[n], e.b[n])), u = new Float64Array(t * 3);
	for (let n = 0; n < t; n++) {
		let r = l[Math.min(l.length - 1, Math.floor((n + .5) * l.length / t))];
		u[n * 3] = e.r[r], u[n * 3 + 1] = e.g[r], u[n * 3 + 2] = e.b[r];
	}
	let d = (e, n, r) => {
		let i = 0, a = Infinity;
		for (let o = 0; o < t; o++) {
			let t = (e - u[o * 3]) ** 2 + (n - u[o * 3 + 1]) ** 2 + (r - u[o * 3 + 2]) ** 2;
			t < a && (a = t, i = o);
		}
		return i;
	};
	for (let n = 0; n < 10; n++) {
		let n = new Float64Array(t * 4);
		for (let t of c) {
			let r = d(e.r[t], e.g[t], e.b[t]);
			n[r * 4] += e.r[t], n[r * 4 + 1] += e.g[t], n[r * 4 + 2] += e.b[t], n[r * 4 + 3]++;
		}
		for (let e = 0; e < t; e++) if (n[e * 4 + 3]) for (let t = 0; t < 3; t++) u[e * 3 + t] = n[e * 4 + t] / n[e * 4 + 3];
	}
	let f = {
		w: i,
		h: a,
		r: new Float32Array(o),
		g: new Float32Array(o),
		b: new Float32Array(o)
	};
	if (!n) {
		for (let t = 0; t < o; t++) {
			r && !(t & 8191) && r(t / o);
			let n = d(e.r[t], e.g[t], e.b[t]);
			f.r[t] = u[n * 3], f.g[t] = u[n * 3 + 1], f.b[t] = u[n * 3 + 2];
		}
		return f;
	}
	let p = Float32Array.from(e.r), m = Float32Array.from(e.g), h = Float32Array.from(e.b), g = (e, t, n, r, o, s) => {
		if (e < 0 || e >= i || t >= a) return;
		let c = t * i + e;
		p[c] += r * n, m[c] += o * n, h[c] += s * n;
	};
	for (let e = 0; e < a; e++) {
		r && !(e & 7) && r(e / a);
		let t = !(e & 1), n = t ? 1 : -1;
		for (let r = 0; r < i; r++) {
			let a = t ? r : i - 1 - r, o = e * i + a, s = d(p[o], m[o], h[o]);
			f.r[o] = u[s * 3], f.g[o] = u[s * 3 + 1], f.b[o] = u[s * 3 + 2];
			let c = p[o] - f.r[o], l = m[o] - f.g[o], _ = h[o] - f.b[o];
			g(a + n, e, 7 / 16, c, l, _), g(a - n, e + 1, 3 / 16, c, l, _), g(a, e + 1, 5 / 16, c, l, _), g(a + n, e + 1, 1 / 16, c, l, _);
		}
	}
	return f;
}
function Um(e) {
	let t = e.w * e.h, n = /* @__PURE__ */ new Uint32Array(256);
	for (let r = 0; r < t; r++) n[Math.min(255, Fm(e.r[r], e.g[r], e.b[r]) * 255 | 0)]++;
	let r = 0, i = 0, a = 255;
	for (let e = 0; e < 256; e++) if (r += n[e], r >= t * .01) {
		i = e;
		break;
	}
	r = 0;
	for (let e = 255; e >= 0; e--) if (r += n[e], r >= t * .01) {
		a = e;
		break;
	}
	let o = i / 255, s = a / 255;
	if (s - o > .92 || s - o < .05) return e;
	let c = 1 / (s - o), l = (e) => {
		let n = new Float32Array(t);
		for (let r = 0; r < t; r++) n[r] = Im((e[r] - o) * c);
		return n;
	};
	return {
		w: e.w,
		h: e.h,
		r: l(e.r),
		g: l(e.g),
		b: l(e.b)
	};
}
function Wm(e) {
	return e === "illustration" || e === "aquarelle" ? "kuwahara-aniso" : "aucun";
}
function Gm(e, t, n) {
	let r = n.prepare && Pm.includes(n.prepare) ? n.prepare : "auto", i = r === "auto" ? Wm(n.style) : r, a = Im(n.prepareForce ?? .4), o = Math.max(e, t) / 360, s = e * t, c = [], l = (e) => ({
		cost: s * (50 + 1.15 * (2 * Math.max(1, Math.round(e)) + 1) ** 2),
		run: (t, n) => Lm(t, e, n)
	}), u = (e) => ({
		cost: s * 15,
		run: (t, n) => Bm(t, e, n)
	}), d = (e) => ({
		cost: s * (160 + 17.9 * Math.max(2, e) ** 2),
		run: (t, n) => Vm(t, e, 8, n)
	}), f = (e, t) => ({
		cost: s * (20 + .3 * e),
		run: (n, r) => Hm(n, e, t, r)
	});
	switch (n.contrast && c.push({
		cost: s * 3,
		run: (e) => Um(e)
	}), i) {
		case "median":
			c.push(l(o * (1 + 2 * a)));
			break;
		case "bilateral": {
			c.push(l(o));
			let e = o * (1 + 3 * a), t = Math.max(1, Math.ceil(2 * e));
			c.push({
				cost: s * (45 + .92 * (2 * t + 1) ** 2),
				run: (t, n) => zm(t, e, .05 + .12 * a, n)
			});
			break;
		}
		case "kuwahara":
			c.push(u(o * (2 + 4 * a)));
			break;
		case "kuwahara-aniso":
			c.push(d(o * (2 + 4 * a)));
			break;
		case "trame-aniso":
			c.push(f(Math.round(48 - 32 * a), !0)), c.push(d(o * (3 + 3 * a)));
			break;
		case "aplats": c.push(u(o * (2 + 3 * a))), c.push(f(Math.round(24 - 16 * a), !!n.dither)), n.dither || c.push(l(o * 1.5));
	}
	return c;
}
function Km(e, t, n) {
	return Gm(e, t, n).reduce((e, t) => e + t.cost, 0);
}
function qm(e, t, n) {
	let r = Gm(e.w, e.h, t), i = r.reduce((e, t) => e + t.cost, 0), a = e, o = 0;
	for (let e of r) {
		let t = o;
		a = e.run(a, n ? (r) => n((t + e.cost * r) / i) : void 0), o += e.cost;
	}
	return a;
}
// src/addons/sketch/illustrate.ts
var Jm = "M0,0 L100,0 L100,100 L0,100 Z", Ym = "M10,30 L35,5 L70,12 L95,40 L88,75 L60,95 L25,88 L5,62 Z", Xm = {
	realiste: 5e3,
	illustration: 3e3,
	huile: 12e3,
	hachures: 6e3,
	aquarelle: 4e3
}, Zm = Math.cos(-.4), Qm = Math.sin(-.4), $m = (e, t, n) => .3 * e + .59 * t + .11 * n, eh = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
function th(e, t = {}, n = {}) {
	let r = eh(t.detail ?? .6);
	n.progress?.(0);
	let i = wm(e, Math.max(48, Math.min(1200, t.maxSide ?? 360))), { w: a, h: o } = i, s = a * o, c = Math.max(a, o), l = Cm(t.seed ?? 7), u = Math.max(1, Math.min(2e4, t.maxStrokes ?? (t.style === "realiste" ? Xm.realiste : Xm.illustration))), d = (t.frame ?? 1e3) / c, f = t.style === "realiste", p = t.optimizeMs ?? (f ? 4e3 : 0), m = Math.min(u, 4e3), h = (e) => Math.max(1, Math.round(m * e)), g = [
		c / 8,
		c / 13,
		c / 21
	], _ = (e) => g.slice(0, e).reduce((e, t) => e + Math.ceil(a / (t * .7)) * Math.ceil(o / (t * .7)), 0), v = _(3) <= u / 3 ? 3 : _(2) <= u / 3 ? 2 : 1, y = {
		grid: g.slice(0, v),
		shadows: [c / 30, c / 50],
		lights: [c / 34, c / 56],
		details: [
			c / 34,
			c / 55,
			c / 90,
			c / 150,
			c / 250
		].map((e) => Math.max(.8, e))
	}, b = {
		masses: [
			c / 13,
			c / 22,
			c / 36,
			...r > .5 ? [c / 56] : []
		],
		shadows: [
			c / 18,
			c / 34,
			c / 60
		],
		lights: [
			c / 22,
			c / 42,
			c / 75
		],
		color: c / 40,
		texture: Math.max(1.2, c / 110),
		details: [c / 90, c / 150].map((e) => Math.max(.9, e * (1.4 - .6 * r))),
		contour: Math.max(.55, c / 520)
	}, x = [], S = (e) => s * (e < .3 ? .5 : 1.3 * (2 * Math.ceil(e * 2.5) + 1) + 1), C = (e) => Math.ceil(a / e) * Math.ceil(o / e), w = (e, t, n) => {
		x.push(S(e), S(Math.max(.5, t * .5)) + 4 * s, S(Math.max(1, t)) + 16 * s, 6 * s + n);
	};
	x.push(Km(a, o, t)), x.push(S(.7) + 8 * s, S(1.5), S(Math.max(1.5, c / 200)) + 6 * s), x.push(S(c / 40), S(c / 30) + 6 * s, S(c / 60) + 2 * s);
	let T = (() => {
		let e = Math.max(1, Math.round(a / (Math.min(a, o) / 12))), t = Math.max(1, Math.round(o / (Math.min(a, o) / 12)));
		return {
			nx: e,
			ny: t,
			tw: a / e,
			th: o / t
		};
	})();
	x.push(S(Math.min(T.tw, T.th) * .35) + T.nx * T.ny * (1.1 * T.th) ** 2 * 3);
	let E = 3.6, D = 107 * c * c * (c / 1e3);
	if (f) {
		for (let e of y.grid) w(Math.max(.4, e * .45), Math.max(1, e * .8), .6 * C(Math.max(1, Math.round(e * .7))) * (2 * e) ** 2 * 2.2);
		for (let e of [
			...y.shadows,
			...y.lights,
			...y.details
		]) w(Math.max(.4, e * .45), Math.max(1, e * .8), 0);
		p > 0 && x.push(Math.min(p * 1e5, 3 * Math.min(u, 2e3) * 1.1 * c * c));
	} else {
		let e = (e, t, n) => Math.min(e, t) * n * E, t = [
			.04,
			.07,
			.1,
			.12
		];
		b.masses.forEach((n, r) => w(n * .55, n * .8, e(h(t[r]), .25 * C(Math.max(2, Math.round(n))), .18 * c * c)));
		let n = (t, n) => t.forEach((t, r) => w(t * .5, t * .7, e(h(n[r]), .05 * C(Math.max(2, Math.round(t))), 40 * t * t)));
		n(b.shadows, [
			.06,
			.08,
			.08
		]), n(b.lights, [
			.04,
			.06,
			.06
		]), w(b.color * .5, b.color, 7 * c * c * E), x.push(S(1.2) + 2 * s, S(3), S(.8), S(1) + 4 * s, S(2) + 16 * s, 6 * s + 3 * c * c * E);
		for (let e of b.details) w(Math.max(.4, e * .5), Math.max(1, e), 4.5 * c * c * E);
		x.push(S(.8) + s * (13 + .5 * Math.log2(s)), D * E), x.push(S(3) + 3 * s);
	}
	let O = new Am(n.progress, x);
	O.next();
	let k = qm(i, t, O.f), A = ym(t, a, o), j = A?.mode === "retirer", M = null;
	A?.mode === "simplifier" && ({im: k, bg: M} = bm(k, A, c / 40));
	let N = new Float32Array(s), P = new Float32Array(s), F = new Float32Array(s), I = new Float32Array(s);
	for (let e = 0; e < s; e++) I[e] = $m(k.r[e], k.g[e], k.b[e]);
	let L = (() => {
		O.next();
		let e = $({
			w: a,
			h: o,
			r: I,
			g: I,
			b: I
		}, .7, O.f).r, t = new Float32Array(s);
		for (let n = 1; n < o - 1; n++) for (let r = 1; r < a - 1; r++) {
			let i = n * a + r;
			t[i] = Math.min(1, Math.hypot(e[i + 1] - e[i - 1], e[i + a] - e[i - a]) / .12);
		}
		return O.next(), $({
			w: a,
			h: o,
			r: t,
			g: t,
			b: t
		}, 1.5, O.f).r;
	})(), R = (() => {
		O.next();
		let e = $({
			w: a,
			h: o,
			r: I,
			g: I,
			b: I
		}, Math.max(1.5, c / 200), O.f).r, t = new Float32Array(s);
		for (let n = 1; n < o - 1; n++) for (let r = 1; r < a - 1; r++) {
			let i = n * a + r;
			t[i] = Math.hypot(e[i + 1] - e[i - 1], e[i + a] - e[i - a]) > .07 ? 0 : 1e6;
		}
		for (let e = 0; e < a; e++) t[e] = 1e6, t[(o - 1) * a + e] = 1e6;
		for (let e = 0; e < o; e++) t[e * a] = 1e6, t[e * a + a - 1] = 1e6;
		let n = 1.414;
		for (let e = 0; e < o; e++) for (let r = 0; r < a; r++) {
			let i = e * a + r;
			r > 0 && (t[i] = Math.min(t[i], t[i - 1] + 1)), e > 0 && (t[i] = Math.min(t[i], t[i - a] + 1), r > 0 && (t[i] = Math.min(t[i], t[i - a - 1] + n)), r < a - 1 && (t[i] = Math.min(t[i], t[i - a + 1] + n)));
		}
		for (let e = o - 1; e >= 0; e--) for (let r = a - 1; r >= 0; r--) {
			let i = e * a + r;
			r < a - 1 && (t[i] = Math.min(t[i], t[i + 1] + 1)), e < o - 1 && (t[i] = Math.min(t[i], t[i + a] + 1), r < a - 1 && (t[i] = Math.min(t[i], t[i + a + 1] + n)), r > 0 && (t[i] = Math.min(t[i], t[i + a - 1] + n)));
		}
		return t;
	})(), ee = (() => {
		O.next();
		let e = $({
			w: a,
			h: o,
			r: L,
			g: L,
			b: L
		}, c / 40, O.f).r;
		O.next();
		let n = $(k, c / 30, O.f), r = 0, i = 0, l = 0;
		for (let e = 0; e < s; e++) r += n.r[e], i += n.g[e], l += n.b[e];
		r /= s, i /= s, l /= s;
		let u = new Float32Array(s), d = 1e-6, f = 1e-6, p = new Float32Array(s);
		for (let t = 0; t < s; t++) p[t] = Math.hypot(n.r[t] - r, n.g[t] - i, n.b[t] - l), e[t] > d && (d = e[t]), p[t] > f && (f = p[t]);
		let m = t.focus, h = m ? m.x * a : a / 2, g = m ? m.y * o : o / 2, _ = (m ? Math.max(.05, m.r ?? .25) : .6) * c, v = 1e-6;
		for (let t = 0; t < o; t++) for (let n = 0; n < a; n++) {
			let r = t * a + n, i = Math.exp(-((n - h) ** 2 + (t - g) ** 2) / (2 * _ * _)), o = (.6 * e[r] / d + .4 * p[r] / f) * (m ? .35 + .65 * i : .6 + .4 * i);
			m && (o = Math.max(o, i)), u[r] = o, o > v && (v = o);
		}
		O.next();
		let y = $({
			w: a,
			h: o,
			r: u,
			g: u,
			b: u
		}, c / 60, O.f).r, b = 1e-6;
		for (let e = 0; e < s; e++) y[e] > b && (b = y[e]);
		for (let e = 0; e < s; e++) y[e] = .25 + .75 * Math.min(1, y[e] / b);
		if (A) for (let e = 0; e < s; e++) y[e] = .25 + .75 * (.75 * A.m[e] + (y[e] - .25) / 3);
		return y;
	})(), z = (e) => {
		O.next();
		let t = $({
			w: a,
			h: o,
			r: I,
			g: I,
			b: I
		}, Math.max(.5, e * .5), O.f).r, n = new Float32Array(s), r = new Float32Array(s), i = new Float32Array(s);
		for (let e = 1; e < o - 1; e++) for (let o = 1; o < a - 1; o++) {
			let s = e * a + o, c = t[s + 1] - t[s - 1], l = t[s + a] - t[s - a];
			n[s] = c * c, r[s] = l * l, i[s] = c * l;
		}
		let c = Math.max(1, e);
		O.next();
		let l = $({
			w: a,
			h: o,
			r: n,
			g: r,
			b: i
		}, c, O.f), u = new Float32Array(s), d = new Float32Array(s), f = new Float32Array(s);
		for (let e = 0; e < s; e++) {
			let t = l.r[e], n = l.g[e], r = l.b[e], i = .5 * Math.atan2(2 * r, t - n) + Math.PI / 2, a = (t + n) / 2 + Math.sqrt(((t - n) / 2) ** 2 + r * r), o = (t + n) / 2 - Math.sqrt(((t - n) / 2) ** 2 + r * r);
			f[e] = a + o > 1e-9 ? (a - o) / (a + o) : 0;
			let s = Math.min(1, f[e] * 3 * Math.min(1, (a + o) * 4e3)), c = Math.cos(i), p = Math.sin(i);
			c * Zm + p * Qm < 0 && (c = -c, p = -p);
			let m = s * c + (1 - s) * Zm, h = s * p + (1 - s) * Qm, g = Math.hypot(m, h) || 1;
			u[e] = m / g, d[e] = h / g;
		}
		return {
			dx: u,
			dy: d,
			coh: f
		};
	}, B = (e, t) => Math.min(o - 1, Math.max(0, Math.round(t))) * a + Math.min(a - 1, Math.max(0, Math.round(e))), te = [], V = [], H = [], U = {}, ne = (e, t) => {
		let n = {};
		for (let [t, r] of Object.entries(e)) U[t] !== r && (n[t] = r);
		U = {
			...U,
			...e
		}, n.pts = t, te.push(n);
	}, re = () => V.length >= u, ie, ae = (e, t, n) => {
		let r = Infinity, i = Infinity, s = -Infinity, c = -Infinity;
		for (let t = 0; t < e.length; t += 3) r = Math.min(r, e[t]), i = Math.min(i, e[t + 1]), s = Math.max(s, e[t]), c = Math.max(c, e[t + 1]);
		let l = t * (1 + (n.scatter ?? 0)) * (n.tip === Jm ? 1.42 : 1);
		return [
			Math.max(0, Math.floor(r - l)),
			Math.max(0, Math.floor(i - l)),
			Math.min(a - 1, Math.ceil(s + l)),
			Math.min(o - 1, Math.ceil(c + l))
		];
	}, W = (e, t, n, r, i = {
		r: N,
		g: P,
		b: F,
		ox: 0,
		oy: 0,
		cw: a
	}, o) => {
		let s = t * (1 + (r.scatter ?? 0)), [c, l, u, d] = ae(e, t, r);
		o && (c = Math.max(c, o[0]), l = Math.max(l, o[1]), u = Math.min(u, o[2]), d = Math.min(d, o[3]));
		let f = i.r, p = i.g, m = i.b, h = e.length / 3, g = r.hardness, _ = r.tip && r.tip !== Jm || (r.scatter ?? 0) > 0 ? .55 : 1, v = r.tip === Jm, y = r.opacity * _, b = e.length === 3 ? 1 : Math.max(1, .65 / Math.max(.05, r.spacing)), [x, S, C] = n, w = h === 1 ? {
			c: Math.cos((r.angle ?? 0) * Math.PI / 180),
			s: Math.sin((r.angle ?? 0) * Math.PI / 180),
			q: r.roundness ?? 1,
			r: s * (.2 + .8 * e[2])
		} : null;
		for (let t = l; t <= d; t++) for (let n = c; n <= u; n++) {
			ie && n === c && !(t - l & 15) && ie((t - l) / (d - l + 1));
			let a = 0;
			if (w) {
				let r = n - e[0], i = t - e[1], o = (r * w.c + i * w.s) / Math.max(.3, w.r * w.q), s = (-r * w.s + i * w.c) / Math.max(.3, w.r), c = v ? Math.max(Math.abs(o), Math.abs(s)) : Math.sqrt(o * o + s * s);
				a = c <= g ? 1 : c >= 1 ? 0 : (1 - c) / (1 - g);
			} else for (let r = 0; r < h; r++) {
				let i = e[r * 3], o = e[r * 3 + 1], c = e[r * 3 + 2], l = r + 1 >= h, u = l ? i : e[r * 3 + 3], d = l ? o : e[r * 3 + 4], f = l ? c : e[r * 3 + 5], p = u - i, m = d - o, _ = p * p + m * m, v = _ > 0 ? ((n - i) * p + (t - o) * m) / _ : 0;
				v = v < 0 ? 0 : v > 1 ? 1 : v;
				let y = s * (.2 + .8 * (c + (f - c) * v)), b = Math.hypot(n - (i + p * v), t - (o + m * v)) / Math.max(.5, y), x = b <= g ? 1 : b >= 1 ? 0 : (1 - b) / (1 - g);
				if (x > a && (a = x), a >= 1) break;
			}
			if (a <= 0) continue;
			let o = (t - i.oy) * i.cw + (n - i.ox), u = (1 - (1 - Math.min(.999, a)) ** b) * y, _, T, E;
			r.blend === "multiply" ? (_ = f[o] * x, T = p[o] * S, E = m[o] * C) : r.blend === "screen" ? (_ = 1 - (1 - f[o]) * (1 - x), T = 1 - (1 - p[o]) * (1 - S), E = 1 - (1 - m[o]) * (1 - C)) : (_ = x, T = S, E = C), f[o] += (_ - f[o]) * u, p[o] += (T - p[o]) * u, m[o] += (E - m[o]) * u;
		}
	}, oe = !1, se = !1, G = (e, t, n, r, i = {}, s = 0) => {
		if (A && !se) {
			let i = e.length / 3 >> 1;
			if (!A.at(e[i * 3], e[i * 3 + 1])) {
				if (j) return;
				if (M) {
					if (t < c / 45) return;
					if (r = {
						...r,
						hardness: Math.round(r.hardness * 50) / 100
					}, r.blend === "normal") {
						let t = B(e[i * 3], e[i * 3 + 1]);
						n = [
							M.r[t],
							M.g[t],
							M.b[t]
						];
					}
				}
			} else if (A.mode !== "garder") {
				let n = A.fit(e, t * (1 + (r.scatter ?? 0)) * (r.tip === Jm ? 1.42 : 1));
				if (!n) return;
				e = n.pts, n.scale < 1 && (t *= n.scale, r = {
					...r,
					size: r.size * n.scale
				});
			}
		}
		let l = t * (1 + (r.scatter ?? 0)) * (1 - s), u = e.slice();
		for (let e = 0; e < u.length; e += 3) {
			let t = .6 * l;
			u[e] = Math.min(a - 1 - t, Math.max(t, u[e])), u[e + 1] = Math.min(o - 1 - t, Math.max(t, u[e + 1]));
			let n = Math.min(u[e], u[e + 1], a - 1 - u[e], o - 1 - u[e + 1]) + .5, r = Math.max(0, Math.min(1, (n / l - .2) / .8));
			u[e + 2] > r && (u[e + 2] = Math.round(r * 100) / 100);
		}
		let d = {
			pts: u,
			R: t,
			color: n,
			b: r,
			extra: i,
			box: ae(u, t, r)
		};
		if (oe && u.length === 3 && t <= c / 34) {
			let e = Math.ceil(t * .6) + 1, n = [
				Math.max(0, d.box[0] - e),
				Math.max(0, d.box[1] - e),
				Math.min(a - 1, d.box[2] + e),
				Math.min(o - 1, d.box[3] + e)
			], r = n[2] - n[0] + 1, i = r * (n[3] - n[1] + 1), s = new Float32Array(i * 3);
			for (let e = n[1]; e <= n[3]; e++) for (let t = n[0]; t <= n[2]; t++) {
				let i = e * a + t, o = ((e - n[1]) * r + (t - n[0])) * 3;
				s[o] = N[i], s[o + 1] = P[i], s[o + 2] = F[i];
			}
			d.under = s, d.ubox = n;
		}
		W(u, t, n, r), V.push(d);
	}, ce = ({ pts: e, R: t, color: n, b: r, extra: i }) => {
		let a = [];
		for (let t = 0; t < e.length; t += 3) a.push(Math.round(e[t] * d * 10) / 10, Math.round(e[t + 1] * d * 10) / 10, Math.round(e[t + 2] * 100) / 100);
		ne({
			tool: "paint",
			...i,
			color: Em(n[0], n[1], n[2]),
			size: Math.max(.6, Math.round(2 * t * d * 10) / 10),
			hardness: Math.round(r.hardness * 100) / 100,
			opacity: Math.round(r.opacity * 100) / 100,
			blend: r.blend,
			spacing: r.spacing,
			tip: r.tip ?? "",
			roundness: r.roundness ?? 1,
			angle: r.angle ?? 0,
			angleFollow: r.angleFollow ?? !1,
			angleJitter: r.angleJitter ?? 0,
			sizeJitter: r.sizeJitter ?? 0,
			scatter: r.scatter ?? 0
		}, a);
	}, le = (e, t, n, r, i, s) => {
		let c = (e, t, c) => {
			let l = [], u = e, d = t, f = 0, p = 0;
			for (let e = 0; e < r; e++) {
				let t = B(u, d), r = i.dx[t] * c, m = i.dy[t] * c;
				if (e === 0 && (f = r, p = m), r * f + m * p < 0 && (r = -r, m = -m), r * f + m * p < .5) break;
				r = .5 * f + .5 * r, m = .5 * p + .5 * m;
				let h = Math.hypot(r, m) || 1;
				r /= h, m /= h;
				let g = u + r * n * .9, _ = d + m * n * .9;
				if (g < 0 || _ < 0 || g > a - 1 || _ > o - 1 || !s(B(g, _))) break;
				u = g, d = _, f = r, p = m, l.push([u, d]);
			}
			return l;
		}, l = c(e, t, 1), u = [
			...c(e, t, -1).reverse(),
			[e, t],
			...l
		], d = u.length, f = [];
		return u.forEach(([e, t], n) => {
			let r = d > 1 ? n / (d - 1) : .5, i = d > 1 ? .45 + .55 * Math.sin(Math.PI * Math.min(1, Math.max(0, r))) : .9;
			f.push(e, t, Math.round(i * 100) / 100);
		}), f;
	}, K = (e, t) => {
		let n = 0, r = 0, i = 0, a = 0;
		for (let o = 0; o < e.length; o += 3) {
			let s = t(B(e[o], e[o + 1]));
			n += s[0], r += s[1], i += s[2], a++;
		}
		return [
			n / a,
			r / a,
			i / a
		];
	}, ue = (e, t, n, r = !1) => {
		let i = [];
		for (let r = 0; r < o; r += e) for (let s = 0; s < a; s += e) {
			let c = 0, l = 0, u = -1, d = 0;
			for (let n = r; n < Math.min(o, r + e); n++) for (let r = s; r < Math.min(a, s + e); r++) {
				if (j && !A.inside(n * a + r)) continue;
				let e = n * a + r, i = t(e);
				c += i, l++, i > u && (u = i, d = e);
			}
			l && c / l > n && i.push({
				i: d,
				e: c / l
			});
		}
		return i.sort((e, t) => t.e * (.85 + .3 * l()) - e.e * (.85 + .3 * l())), A ? xm(A, i, (e) => e.i, r, e < c / 45) : i;
	}, de = (e, t = .12, n = .85) => {
		let r = 0, i = 0;
		for (let t = 0; t < e.length; t += 3) r += L[B(e[t], e[t + 1])], i++;
		return Math.round((t + (n - t) * Math.min(1, r / Math.max(1, i) * 1.4)) * 100) / 100;
	}, fe = 0, pe = 0, me = 0;
	for (let e = 0; e < s; e++) fe += k.r[e], pe += k.g[e], me += k.b[e];
	fe /= s, pe /= s, me /= s;
	let he = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(t.background ?? "");
	if (he && (fe = parseInt(he[1], 16) / 255, pe = parseInt(he[2], 16) / 255, me = parseInt(he[3], 16) / 255), N.fill(fe), P.fill(pe), F.fill(me), A && j) {
		N.fill(-1), P.fill(-1), F.fill(-1), O.next();
		let e = $(k, Math.max(.5, c / 120), O.f), t = {
			reset: !0,
			tool: "paint",
			pressure: !0,
			angle: 0,
			angleFollow: !1,
			tremble: 0
		};
		for (let n of Sm(A, c, (t) => [
			e.r[t],
			e.g[t],
			e.b[t]
		])) G([
			n.x,
			n.y,
			1
		], n.R, n.color, {
			size: 2 * n.R,
			hardness: n.hard,
			opacity: 1,
			blend: "normal",
			spacing: .25
		}, V.length ? {} : t, 0);
		H.push({
			radius: Math.round(c / 22 * d),
			strokes: V.length,
			name: "silhouette"
		});
	} else {
		let { nx: e, ny: t, tw: n, th: r } = T;
		O.next();
		let i = $(M ?? k, Math.min(n, r) * .35, O.f), s = {
			reset: !0,
			tool: "paint",
			pressure: !0,
			angle: 0,
			angleFollow: !1,
			tremble: 0
		};
		for (let c = 0; c < t; c++) for (let l = 0; l < e; l++) {
			let u = B((l + .5) * n, (c + .5) * r), d = he ? [
				fe,
				pe,
				me
			] : [
				i.r[u],
				i.g[u],
				i.b[u]
			], f = r * 1.1 / 2, p = n * .05, m = r * .05, h = (l + .5) * n + (l === 0 ? p : l === e - 1 ? -p : 0), g = (c + .5) * r + (c === 0 ? m : c === t - 1 ? -m : 0);
			se = !0, G([
				e === 1 ? a / 2 : h,
				t === 1 ? o / 2 : g,
				1
			], f, d, {
				size: 2 * f,
				hardness: 1,
				opacity: 1,
				blend: "normal",
				spacing: .25,
				tip: Jm,
				roundness: Math.round(n / r * 1e3) / 1e3,
				angle: 0
			}, V.length ? {} : s, 1), se = !1;
		}
		if (M) {
			se = !0;
			for (let s = 0; s <= t; s++) for (let t = 0; t <= e; t++) {
				let e = Math.min(a - 1, t * n), c = Math.min(o - 1, s * r), l = B(e, c);
				G([
					e,
					c,
					1
				], r * 1.1, [
					i.r[l],
					i.g[l],
					i.b[l]
				], {
					size: 2.2 * r,
					hardness: .35,
					opacity: .85,
					blend: "normal",
					spacing: .25
				}, {}, .5);
			}
			se = !1;
		}
		H.push({
			radius: Math.round(r * d),
			strokes: V.length,
			name: "fond"
		});
	}
	let ge = V.length, _e = N.slice(), ve = P.slice(), ye = F.slice();
	oe = f && p > 0;
	let be = (e, t, n, i, s = "normal", u = !1) => {
		e.forEach((f, p) => {
			O.next();
			let m = $(k, Math.max(.4, f * .45), O.f), g = z(Math.max(1, f * .8)), _ = !u && f < c / 45, v = s === "normal" ? (e) => Math.hypot(m.r[e] - N[e], m.g[e] - P[e], m.b[e] - F[e]) * (_ ? .3 + .7 * Math.min(1, L[e] * 1.5) : 1) * (_ ? ee[e] : 1) : (e) => {
				let t = $m(m.r[e], m.g[e], m.b[e]), n = $m(N[e], P[e], F[e]);
				return s === "multiply" ? n - t : t - n;
			}, y = u ? .012 : (.03 + .035 * (1 - r)) * (1 + .5 * (p / Math.max(1, e.length - 1))), b = Math.max(1, Math.round(f * (u ? .7 : .8)));
			O.next();
			let x = ue(b, v, y, u), S = typeof t == "function" ? t(p) : h(t[p]), C = 0, w = 0;
			for (let e of x) {
				if (++w & 7 || O.at(Math.max(C / Math.max(1, S), w / x.length)), C >= S || re()) break;
				if (v(e.i) < y) continue;
				let t = e.i % a, r = Math.floor(e.i / a);
				u && (t = Math.floor(t / b) * b + b / 2 + (l() - .5) * .5 * b, r = Math.floor(r / b) * b + b / 2 + (l() - .5) * .5 * b), t = Math.min(a - 1, Math.max(0, t)), r = Math.min(o - 1, Math.max(0, r));
				let i = B(t, r), d = L[i], h = g.coh[i], _ = h > .3 && d > .25 ? Math.max(.35, 1 - .7 * h) : 1, T = Math.round(Math.atan2(-g.dx[i], g.dy[i]) * 180 / Math.PI), E = (e, t) => s === "multiply" ? eh(1 - (1 - Math.min(1, e / Math.max(.02, t))) / n) : s === "screen" ? eh(Math.max(0, e - t) / (n * Math.max(.02, 1 - t))) : e, D = [
					E(m.r[i], N[i]),
					E(m.g[i], P[i]),
					E(m.b[i], F[i])
				];
				if (!u && s === "normal" && f <= c / 200 && h > .55 && d > .3) {
					let e = D, i = le(t, r, f, 6, g, (t) => Math.hypot(m.r[t] - e[0], m.g[t] - e[1], m.b[t] - e[2]) < .06);
					if (i.length >= 9) {
						G(i, f, K(i, (e) => [
							m.r[e],
							m.g[e],
							m.b[e]
						]), {
							size: 2 * f,
							hardness: Math.round((.2 + .4 * Math.min(1, d * 1.3)) * 100) / 100,
							opacity: n,
							blend: "normal",
							spacing: .25
						}, {}, 0), C++;
						continue;
					}
				}
				let k = u && p === 0 ? f : Math.max(Math.min(f, 1.2), Math.min(f, Math.max(f * (u ? .55 : .4), R[i] * 1.3 + 1)));
				G([
					t,
					r,
					1
				], k, D, {
					size: 2 * k,
					hardness: Math.round((.04 + .8 * Math.min(1, d * 1.3)) * (u ? .5 : 1) * 100) / 100,
					opacity: n,
					blend: s,
					spacing: .25,
					roundness: Math.round(_ * 100) / 100,
					angle: T
				}, {}, 0), C++;
			}
			H.push({
				radius: Math.round(f * d * 10) / 10,
				strokes: C,
				name: i
			});
		});
	};
	if (f) {
		let e = () => Math.max(0, u - V.length);
		be(y.grid, () => e(), .6, "masses", "normal", !0), be(y.shadows, () => Math.round(e() * .06), .35, "ombres", "multiply"), be(y.lights, () => Math.round(e() * .05), .35, "lumières", "screen");
		let t = [
			.12,
			.2,
			.3,
			.45,
			1
		];
		be(y.details, (n) => Math.round(e() * t[n]), .7, "détails");
	}
	if (!f) {
		let e = b.masses, t = [
			.04,
			.07,
			.1,
			.12
		];
		e.forEach((e, n) => {
			O.next();
			let i = $(k, e * .55, O.f), o = z(e * .8), s = .1 - .03 * n - .02 * r, c = (e) => Math.hypot(i.r[e] - N[e], i.g[e] - P[e], i.b[e] - F[e]);
			O.next();
			let u = ue(Math.max(2, Math.round(e)), c, s, n === 0), p = h(t[n]), m = 0, g = 0;
			for (let t of u) {
				if (++g & 7 || O.at(Math.max(m / Math.max(1, p), g / u.length)), m >= p || re()) break;
				if (c(t.i) < s) continue;
				let n = t.i % a, d = Math.floor(t.i / a), h = [
					i.r[t.i],
					i.g[t.i],
					i.b[t.i]
				], _ = le(n, d, e, f ? 10 : 7, o, (e) => Math.hypot(i.r[e] - h[0], i.g[e] - h[1], i.b[e] - h[2]) < .12 + .05 * (1 - r)), v = (l() - .5) * .03, y = K(_, (e) => [
					i.r[e],
					i.g[e],
					i.b[e]
				]).map((e) => eh(e + v));
				G(_, e, y, f ? {
					size: 2 * e,
					hardness: de(_, .1, .7),
					opacity: .8,
					blend: "normal",
					spacing: .2
				} : {
					size: 2 * e,
					hardness: .6,
					opacity: .92,
					blend: "normal",
					spacing: .2,
					roundness: .6,
					angleFollow: !0,
					sizeJitter: .1
				}), m++;
			}
			H.push({
				radius: Math.round(e * d * 10) / 10,
				strokes: m,
				name: "masses"
			});
		});
	}
	let xe = (e, t, n, i) => {
		t.forEach((t, o) => {
			O.next();
			let s = $(k, t * .5, O.f), c = z(t * .7), l = (t) => {
				let n = $m(s.r[t], s.g[t], s.b[t]), r = $m(N[t], P[t], F[t]);
				return e === "multiply" ? r - n : n - r;
			}, u = .035 + .02 * (1 - r);
			O.next();
			let p = ue(Math.max(2, Math.round(t)), l, u), m = h(n[o]), g = 0, _ = 0;
			for (let n of p) {
				if (++_ & 7 || O.at(Math.max(g / Math.max(1, m), _ / p.length)), g >= m || re()) break;
				if (l(n.i) < u) continue;
				let r = n.i % a, o = Math.floor(n.i / a), d = le(r, o, t, 8, c, (e) => l(e) > u * .6), h = K(d, (t) => {
					let n = (t, n) => eh(e === "multiply" ? 1 - (1 - Math.min(1, t / Math.max(.02, n))) / i : Math.max(0, t - n) / (i * Math.max(.02, 1 - n)));
					return [
						n(s.r[t], N[t]),
						n(s.g[t], P[t]),
						n(s.b[t], F[t])
					];
				});
				G(d, t, h, {
					size: 2 * t,
					hardness: f ? de(d, .05, .6) : .1,
					opacity: i,
					blend: e,
					spacing: .25,
					sizeJitter: f ? 0 : .08
				}), g++;
			}
			H.push({
				radius: Math.round(t * d * 10) / 10,
				strokes: g,
				name: e === "multiply" ? "ombres" : "lumières"
			});
		});
	};
	f || (xe("multiply", b.shadows, [
		.06,
		.08,
		.08
	], .5), xe("screen", b.lights, [
		.04,
		.06,
		.06
	], .45));
	for (let e of f ? [] : [b.color]) {
		O.next();
		let t = $(k, e * .5, O.f), n = z(e), i = (e) => Math.hypot(t.r[e] - N[e], t.g[e] - P[e], t.b[e] - F[e]), o = .06 + .03 * (1 - r);
		O.next();
		let s = ue(Math.max(2, Math.round(e)), i, o), c = h(.06), l = 0, u = 0;
		for (let r of s) {
			if (++u & 7 || O.at(Math.max(l / Math.max(1, c), u / s.length)), l >= c || re()) break;
			if (i(r.i) < o) continue;
			let d = r.i % a, p = Math.floor(r.i / a), m = [
				t.r[r.i],
				t.g[r.i],
				t.b[r.i]
			], h = le(d, p, e, 6, n, (e) => i(e) > o * .6 && Math.hypot(t.r[e] - m[0], t.g[e] - m[1], t.b[e] - m[2]) < .15);
			G(h, e, K(h, (e) => [
				t.r[e],
				t.g[e],
				t.b[e]
			]), {
				size: 2 * e,
				hardness: f ? de(h, .05, .6) : .2,
				opacity: f ? .35 : .4,
				blend: "normal",
				spacing: .25
			}), l++;
		}
		H.push({
			radius: Math.round(e * d * 10) / 10,
			strokes: l,
			name: "couleur"
		});
	}
	if (!f) {
		O.next();
		let e = $({
			w: a,
			h: o,
			r: I,
			g: I,
			b: I
		}, 1.2, O.f).r, t = new Float32Array(s);
		for (let n = 0; n < s; n++) t[n] = (I[n] - e[n]) ** 2;
		O.next();
		let n = $({
			w: a,
			h: o,
			r: t,
			g: t,
			b: t
		}, 3, O.f).r, i = b.texture;
		O.next();
		let c = $(k, .8, O.f), l = z(2), u = .0012 + .002 * (1 - r);
		O.next();
		let f = ue(Math.max(2, Math.round(i * 1.6)), (e) => n[e], u), p = h(.14), m = 0, g = 0;
		for (let e of f) {
			if (++g & 7 || O.at(Math.max(m / Math.max(1, p), g / f.length)), m >= p || re()) break;
			let t = e.i % a, n = Math.floor(e.i / a), r = l.coh[e.i] > .4, o = le(t, n, i, r ? 4 : 2, l, () => !0);
			G(o, i, K(o, (e) => [
				.6 * c.r[e] + .4 * N[e],
				.6 * c.g[e] + .4 * P[e],
				.6 * c.b[e] + .4 * F[e]
			]), r ? {
				size: 2 * i,
				hardness: .5,
				opacity: .3,
				blend: "normal",
				spacing: .3,
				roundness: .35,
				angleFollow: !0,
				sizeJitter: .3
			} : {
				size: 2 * i,
				hardness: .9,
				opacity: .55,
				blend: "normal",
				spacing: .35,
				tip: Ym,
				angleJitter: 180,
				sizeJitter: .5,
				scatter: .35
			}), m++;
		}
		H.push({
			radius: Math.round(i * d * 10) / 10,
			strokes: m,
			name: "matière"
		});
	}
	if (f || b.details.forEach((e, t) => {
		O.next();
		let n = $(k, Math.max(.4, e * .5), O.f), i = z(Math.max(1, e)), o = (e) => Math.hypot(n.r[e] - N[e], n.g[e] - P[e], n.b[e] - F[e]), s = f ? .08 - .03 * r : .12 - .04 * r;
		O.next();
		let c = ue(Math.max(1, Math.round(e * 1.5)), o, s), l = h(f ? [
			.1,
			.12,
			.12
		][t] : t ? .08 : .07), u = 0, p = 0;
		for (let t of c) {
			if (++p & 7 || O.at(Math.max(u / Math.max(1, l), p / c.length)), u >= l || re()) break;
			if (o(t.i) < s) continue;
			let r = t.i % a, d = Math.floor(t.i / a), m = [
				n.r[t.i],
				n.g[t.i],
				n.b[t.i]
			], h = le(r, d, e, 5, i, (e) => Math.hypot(n.r[e] - m[0], n.g[e] - m[1], n.b[e] - m[2]) < .1);
			G(h, e, m, {
				size: 2 * e,
				hardness: f ? de(h, .2, .9) : .75,
				opacity: f ? .85 : .9,
				blend: "normal",
				spacing: .25
			}), u++;
		}
		H.push({
			radius: Math.round(e * d * 10) / 10,
			strokes: u,
			name: "détails"
		});
	}), !f) {
		O.next();
		let e = $({
			w: a,
			h: o,
			r: I,
			g: I,
			b: I
		}, .8, O.f).r, t = new Float32Array(s), n = new Float32Array(s), i = new Float32Array(s);
		for (let r = 1; r < o - 1; r++) for (let o = 1; o < a - 1; o++) {
			let s = r * a + o, c = e[s - a + 1] + 2 * e[s + 1] + e[s + a + 1] - (e[s - a - 1] + 2 * e[s - 1] + e[s + a - 1]), l = e[s + a - 1] + 2 * e[s + a] + e[s + a + 1] - (e[s - a - 1] + 2 * e[s - a] + e[s - a + 1]);
			t[s] = Math.hypot(c, l), n[s] = c, i[s] = l;
		}
		let c = Float32Array.from(t).sort(), l = Math.max(.25, c[Math.floor(s * (.965 - .02 * r))]), u = new Uint8Array(s);
		for (let e = 1; e < o - 1; e++) for (let r = 1; r < a - 1; r++) {
			let o = e * a + r;
			if (t[o] < l) continue;
			let s = t[o] || 1, c = n[o] / s, d = i[o] / s;
			t[B(r + c, e + d)] > t[o] || t[B(r - c, e - d)] > t[o] || (u[o] = 1);
		}
		let f = new Uint8Array(s), p = h(.08), m = b.contour, g = 0, _ = 0, v = 0, y = [];
		for (let e = 0; e < s; e++) u[e] && y.push(e);
		y.sort((e, n) => t[n] - t[e]), O.next();
		for (let e of A ? xm(A, y, (e) => e, !1, !0) : y) {
			if (O.at(Math.max(g / p, ++_ / y.length, v / D)), g >= p || re()) break;
			if (f[e]) continue;
			let r = (e, t) => {
				let r = [], o = e, c = i[o] * -t, l = n[o] * t;
				for (let e = 0; e < 400; e++) {
					f[o] = 1;
					let e = o % a, t = Math.floor(o / a), n = -1, i = -2;
					for (let r = -1; r <= 1; r++) for (let o = -1; o <= 1; o++) {
						if (!o && !r) continue;
						let d = (t + r) * a + (e + o);
						if (d < 0 || d >= s || !u[d] || f[d]) continue;
						let p = (o * c + r * l) / Math.hypot(o, r);
						p > i && (i = p, n = d);
					}
					if (n < 0 || i < -.2) break;
					c = n % a - e, l = Math.floor(n / a) - t, o = n, r.push(o);
				}
				return r;
			}, o = r(e, 1), c = [
				...r(e, -1).reverse(),
				e,
				...o
			];
			if (c.length < 6) continue;
			let l = [];
			for (let e = 0; e < c.length; e += 2) {
				let t = c[e], n = e / (c.length - 1);
				l.push(t % a, Math.floor(t / a), Math.round((.25 + .75 * Math.sin(Math.PI * n)) * 100) / 100);
			}
			let d = K(l, (e) => {
				let r = t[e] || 1, o = e % a, s = Math.floor(e / a), c = B(o - n[e] / r * 1.5, s - i[e] / r * 1.5);
				return [
					eh(k.r[c] * .75 + .1),
					eh(k.g[c] * .7 + .1),
					eh(k.b[c] * .7 + .12)
				];
			}), h = {
				size: 2 * m,
				hardness: .85,
				opacity: .55,
				blend: "multiply",
				spacing: .3
			}, b = ae(l, m, h), x = (b[2] - b[0] + 1) * (b[3] - b[1] + 1) * (l.length / 3);
			ie = (e) => O.at(Math.max(g / p, _ / y.length, (v + x * e) / D)), G(l, m, d, h), ie = void 0, v += x, g++;
		}
		H.push({
			radius: Math.round(m * d * 10) / 10,
			strokes: g,
			name: "contours"
		});
	}
	if (!f) {
		O.next();
		let e = $({
			w: a,
			h: o,
			r: I,
			g: I,
			b: I
		}, 3, O.f).r, t = Math.max(.8, c / 260), n = [];
		for (let t = 1; t < o - 1; t++) for (let r = 1; r < a - 1; r++) {
			let i = t * a + r, o = I[i];
			o < .62 || o - e[i] < .1 || o < I[i - 1] || o < I[i + 1] || o < I[i - a] || o < I[i + a] || $m(N[i], P[i], F[i]) > o - .04 || n.push(i);
		}
		n.sort((t, n) => I[n] - e[n] - (I[t] - e[t]));
		let r = h(.015), i = 0, s = [];
		for (let e of A ? xm(A, n, (e) => e, !1, !0) : n) {
			if (i >= r || re()) break;
			let n = e % a, o = Math.floor(e / a);
			s.some((e) => Math.hypot(e % a - n, Math.floor(e / a) - o) < t * 6) || (s.push(e), G([
				n,
				o,
				.8,
				n + .4,
				o + .2,
				1
			], t, [
				k.r[e],
				k.g[e],
				k.b[e]
			], {
				size: 2 * t,
				hardness: .6,
				opacity: .8,
				blend: "screen",
				spacing: .25
			}), i++);
		}
		H.push({
			radius: Math.round(t * d * 10) / 10,
			strokes: i,
			name: "accents"
		});
	}
	let Se = 0, Ce = 0;
	if (p > 0 && V.length > ge) {
		O.next();
		let e = Date.now(), t = Math.ceil(a / 16), n = Math.ceil(o / 16), r = Array.from({ length: t * n }, () => []), i = (e, n) => {
			for (let i = Math.floor(n[1] / 16); i <= Math.floor(n[3] / 16); i++) for (let a = Math.floor(n[0] / 16); a <= Math.floor(n[2] / 16); a++) {
				let n = r[i * t + a];
				n[n.length - 1] !== e && n.push(e);
			}
		};
		for (let e = ge; e < V.length; e++) i(e, V[e].box);
		let s = [];
		for (let e = ge; e < V.length; e++) {
			let n = V[e].ubox;
			if (!n) continue;
			let i = /* @__PURE__ */ new Set();
			for (let a = Math.floor(n[1] / 16); a <= Math.floor(n[3] / 16); a++) for (let o = Math.floor(n[0] / 16); o <= Math.floor(n[2] / 16); o++) for (let s of r[a * t + o]) {
				if (s <= e) continue;
				let t = V[s].box;
				t[2] < n[0] || t[0] > n[2] || t[3] < n[1] || t[1] > n[3] || i.add(s);
			}
			s[e] = [...i].sort((e, t) => e - t);
		}
		let u = (e, n, i) => {
			let [o, c, l, u] = e, d = l - o + 1, f = d * (u - c + 1), p = {
				r: new Float32Array(f),
				g: new Float32Array(f),
				b: new Float32Array(f),
				ox: o,
				oy: c,
				cw: d
			}, m = V[n], h = m.ubox, g = !!(m.under && h && o >= h[0] && c >= h[1] && l <= h[2] && u <= h[3]), _ = h ? h[2] - h[0] + 1 : 0;
			for (let e = c; e <= u; e++) for (let t = o; t <= l; t++) {
				let n = (e - c) * d + (t - o);
				if (g) {
					let r = ((e - h[1]) * _ + (t - h[0])) * 3;
					p.r[n] = m.under[r], p.g[n] = m.under[r + 1], p.b[n] = m.under[r + 2];
				} else {
					let r = e * a + t;
					p.r[n] = _e[r], p.g[n] = ve[r], p.b[n] = ye[r];
				}
			}
			let v;
			if (g) v = [n, ...s[n] ?? []];
			else {
				let e = /* @__PURE__ */ new Set();
				for (let n = Math.floor(c / 16); n <= Math.floor(u / 16); n++) for (let i = Math.floor(o / 16); i <= Math.floor(l / 16); i++) for (let a of r[n * t + i]) e.add(a);
				e.add(n), v = [...e].sort((e, t) => e - t);
			}
			for (let t of v) {
				let r = t === n ? i : V[t];
				r.box[2] < o || r.box[0] > l || r.box[3] < c || r.box[1] > u || W(r.pts, r.R, r.color, r.b, p, e);
			}
			let y = 0;
			for (let e = c; e <= u; e++) for (let t = o; t <= l; t++) {
				let n = e * a + t, r = (e - c) * d + (t - o), i = p.r[r] - k.r[n], s = p.g[r] - k.g[n], l = p.b[r] - k.b[n];
				y += ee[n] * (i * i + s * s + l * l);
			}
			return {
				e: y,
				C: p
			};
		}, d = (e, t) => [
			Math.min(e[0], t[0]),
			Math.min(e[1], t[1]),
			Math.max(e[2], t[2]),
			Math.max(e[3], t[3])
		], f = [];
		for (let e = ge; e < V.length; e++) V[e].pts.length === 3 && V[e].R <= c / 34 && f.push(e);
		f.sort((e, t) => ee[B(V[t].pts[0], V[t].pts[1])] * (.8 + .4 * l()) - ee[B(V[e].pts[0], V[e].pts[1])] * (.8 + .4 * l())), O.revise(Math.min(p * 1e5, 3 * f.length * 1.1 * c * c));
		outer: for (let t = 0; t < 3; t++) for (let t of f) {
			let n = Date.now() - e;
			if (n > p) break outer;
			Ce & 31 || O.at(Math.max(n / p, Ce / (3 * f.length)));
			let r = V[t];
			Ce++;
			let s = u(r.box, t, r), c = 0, m = 0, h = 0, g = 0, [_, v, y, b] = r.box;
			for (let e = v; e <= b; e++) for (let t = _; t <= y; t++) {
				let n = t - r.pts[0], i = e - r.pts[1], o = Math.max(0, 1 - Math.hypot(n, i) / r.R);
				if (!o) continue;
				let l = e * a + t, u = (e - v) * (y - _ + 1) + (t - _);
				c += o * (k.r[l] - s.C.r[u]), m += o * (k.g[l] - s.C.g[u]), h += o * (k.b[l] - s.C.b[u]), g += o;
			}
			let x = [], S = .8 / Math.max(.2, r.b.opacity);
			g > 0 && r.b.blend === "normal" && x.push({
				...r,
				color: [
					eh(r.color[0] + c / g * S),
					eh(r.color[1] + m / g * S),
					eh(r.color[2] + h / g * S)
				]
			});
			let C = l() * Math.PI * 2, w = r.R * .35, T = [
				Math.min(a - 1, Math.max(0, r.pts[0] + Math.cos(C) * w)),
				Math.min(o - 1, Math.max(0, r.pts[1] + Math.sin(C) * w)),
				r.pts[2]
			];
			x.push({
				...r,
				pts: T,
				box: ae(T, r.R, r.b)
			});
			let E = l() < .5 ? .8 : 1.22;
			x.push({
				...r,
				R: r.R * E,
				b: {
					...r.b,
					size: r.b.size * E
				},
				box: ae(r.pts, r.R * E, r.b)
			}), (r.b.roundness ?? 1) < 1 ? x.push({
				...r,
				b: {
					...r.b,
					angle: (r.b.angle ?? 0) + (l() < .5 ? -18 : 18)
				}
			}) : r.b.blend === "normal" && L[B(r.pts[0], r.pts[1])] < .3 && x.push({
				...r,
				b: {
					...r.b,
					hardness: Math.max(0, r.b.hardness - .15)
				}
			});
			let D = r, j = s.e, M = r.box, I = (e) => {
				let t = e.R * (.2 + .8 * e.pts[2]);
				return e.pts[0] - t >= -.5 && e.pts[1] - t >= -.5 && e.pts[0] + t <= a - .5 && e.pts[1] + t <= o - .5;
			}, R = I(r), ee = A && A.mode !== "garder" && A.at(r.pts[0], r.pts[1]), z = (e) => {
				let t = A.fit(e.pts, e.R * (1 + (e.b.scatter ?? 0)));
				return !!t && t.scale === 1;
			};
			for (let e of x) {
				if (R && !I(e) || ee && !z(e)) continue;
				let n = d(r.box, e.box), i = n === r.box ? s.e : u(n, t, r).e, a = u(n, t, e).e;
				a < i - 1e-6 && a - i < j - s.e && (D = e, j = s.e + (a - i), M = n);
			}
			if (D !== r) {
				V[t] = D, i(t, D.box);
				let { C: e } = u(M, t, D);
				for (let t = M[1]; t <= M[3]; t++) for (let n = M[0]; n <= M[2]; n++) {
					let r = t * a + n, i = (t - M[1]) * e.cw + (n - M[0]);
					N[r] = e.r[i], P[r] = e.g[i], F[r] = e.b[i];
				}
				Se++;
			}
		}
		H.push({
			radius: 0,
			strokes: Se,
			name: "ajustement",
			visited: Ce
		}), N.set(_e), P.set(ve), F.set(ye);
		for (let e = ge; e < V.length; e++) W(V[e].pts, V[e].R, V[e].color, V[e].b);
	}
	for (let e of V) ce(e);
	n.progress?.(1);
	let { error: we, preview: Te } = Nm(k, N, P, F, j ? A.inside : null, t.preview);
	return {
		width: Math.round(a * d),
		height: Math.round(o * d),
		strokes: te,
		error: we,
		layers: H,
		preview: Te,
		subject: A?.coverage
	};
}
var nh = "M0,0 L100,0 L100,100 L0,100 Z", rh = [
	[.12, .28],
	[.45, .58],
	[.74, .86]
], ih = [
	0,
	6,
	3
], ah = 12, oh = (e) => e < 0 ? 0 : e > 1 ? 1 : e, sh = (e, t, n) => .299 * e + .587 * t + .114 * n;
function ch(e) {
	let t = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(e ?? "");
	return t ? [
		parseInt(t[1], 16) / 255,
		parseInt(t[2], 16) / 255,
		parseInt(t[3], 16) / 255
	] : null;
}
function lh(e, t, n, r) {
	return $({
		w: t,
		h: n,
		r: e,
		g: e,
		b: e
	}, r).r;
}
function uh(e, t, n, r, i, a) {
	let o = t * n, s = new Float32Array(o), c = new Uint8Array(o);
	for (let r = 1; r < n - 1; r++) for (let n = 1; n < t - 1; n++) {
		let i = (n, r) => e[r * t + n], a = i(n + 1, r - 1) + 2 * i(n + 1, r) + i(n + 1, r + 1) - i(n - 1, r - 1) - 2 * i(n - 1, r) - i(n - 1, r + 1), o = i(n - 1, r + 1) + 2 * i(n, r + 1) + i(n + 1, r + 1) - i(n - 1, r - 1) - 2 * i(n, r - 1) - i(n + 1, r - 1), l = r * t + n;
		s[l] = Math.hypot(a, o);
		let u = (Math.atan2(o, a) * 180 / Math.PI + 180) % 180;
		c[l] = u < 22.5 || u >= 157.5 ? 0 : u < 67.5 ? 1 : u < 112.5 ? 2 : 3;
	}
	let l = [
		[1, 0],
		[1, 1],
		[0, 1],
		[-1, 1]
	], u = new Float32Array(o);
	for (let e = 1; e < n - 1; e++) for (let n = 1; n < t - 1; n++) {
		let r = e * t + n, i = s[r];
		if (!i) continue;
		let [a, o] = l[c[r]];
		i >= s[r + o * t + a] && i > s[r - o * t - a] && (u[r] = i);
	}
	let d = [];
	for (let e = 0; e < o; e++) u[e] > 0 && (!a || a(e)) && d.push(u[e]);
	if (!d.length) return [];
	d.sort((e, t) => e - t);
	let f = Math.max(.35, d[Math.min(d.length - 1, Math.floor(r * d.length))]), p = f * .45, m = new Uint8Array(o), h = [];
	for (let e = 0; e < o; e++) u[e] >= f && (!a || a(e)) && (m[e] = 2, h.push(e));
	for (; h.length;) {
		let e = h.pop(), r = e % t, i = (e - r) / t;
		for (let e = -1; e <= 1; e++) for (let o = -1; o <= 1; o++) {
			let s = r + o, c = i + e;
			if (s < 0 || c < 0 || s >= t || c >= n) continue;
			let l = c * t + s;
			!m[l] && u[l] >= p && (!a || a(l)) && (m[l] = 2, h.push(l));
		}
	}
	let g = (e) => {
		let r = e % t, i = (e - r) / t, a = [];
		for (let e = -1; e <= 1; e++) for (let o = -1; o <= 1; o++) {
			if (!o && !e) continue;
			let s = r + o, c = i + e;
			s >= 0 && c >= 0 && s < t && c < n && m[c * t + s] === 2 && a.push(c * t + s);
		}
		return a;
	}, _ = [], v = (e) => {
		let n = [e];
		m[e] = 1;
		let r = e, a = 0, o = 0;
		for (;;) {
			let e = g(r);
			if (!e.length) break;
			let i = r % t, s = (r - i) / t, c = e[0], l = -Infinity;
			for (let n of e) {
				let e = n % t, r = (n - e) / t, u = e - i, d = r - s, f = (u * a + d * o) / Math.hypot(u, d) - .01 * Math.hypot(u, d);
				f > l && (l = f, c = n);
			}
			let u = c % t, d = (c - u) / t;
			a = u - i, o = d - s, m[c] = 1, n.push(c), r = c;
		}
		if (n.length < 2) return;
		let s = n.map((e) => [e % t, Math.floor(e / t)]), c = 0;
		for (let e = 1; e < s.length; e++) c += Math.hypot(s[e][0] - s[e - 1][0], s[e][1] - s[e - 1][1]);
		c < i || _.push(dh(s, .75).flat());
	};
	for (let e = 0; e < o; e++) m[e] === 2 && g(e).length <= 1 && v(e);
	for (let e = 0; e < o; e++) m[e] === 2 && v(e);
	return _;
}
function dh(e, t) {
	if (e.length < 3) return e;
	let n = new Uint8Array(e.length);
	n[0] = n[e.length - 1] = 1;
	let r = [[0, e.length - 1]];
	for (; r.length;) {
		let [i, a] = r.pop(), [o, s] = e[i], [c, l] = e[a], u = Math.hypot(c - o, l - s) || 1, d = 0, f = -1;
		for (let t = i + 1; t < a; t++) {
			let n = Math.abs((c - o) * (s - e[t][1]) - (o - e[t][0]) * (l - s)) / u;
			n > d && (d = n, f = t);
		}
		d > t && f > 0 && (n[f] = 1, r.push([i, f], [f, a]));
	}
	return e.filter((e, t) => n[t]);
}
function fh(e, t, n) {
	let r = e * n, i = t * n, a = 491.52, o = Math.max(1, Math.ceil(r / a)), s = Math.max(1, Math.ceil(i / a)), c = r / o, l = i / s, u = Math.min(512, Math.max(c, l) * 1.02), d = Math.min(c, l) * 1.02, f = [];
	for (let e = 0; e < s; e++) for (let t = 0; t < o; t++) f.push({
		x: Math.round((t + .5) * c * 10) / 10,
		y: Math.round((e + .5) * l * 10) / 10,
		size: Math.round(u * 10) / 10,
		roundness: Math.round(Math.min(1, d / u) * 1e3) / 1e3,
		angle: c <= l ? 0 : 90
	});
	return f;
}
function ph(e, t = {}, n = {}) {
	n.progress?.(0);
	let r = oh(t.detail ?? .6), i = wm(e, Math.max(48, Math.min(1200, t.maxSide ?? 360))), { w: a, h: o } = i, s = a * o, c = Math.max(a, o), l = (t.frame ?? 1e3) / c, u = Cm(t.seed ?? 7), d = Math.max(1, Math.min(2e4, t.maxStrokes ?? 6e3)), f = t.hatchFollow !== !1, p = Number.isFinite(t.hatchAngle) ? Number(t.hatchAngle) : 45, m = (Math.round(p / 15) % ah + ah) % ah, h = t.ink === "image", g = ch(t.ink) ?? ch("#1f1b24"), _ = ch(t.background) ?? ch("#f6f2e8"), v = c / (70 + 90 * r), y = Math.max(.45, v * .24), b = c / (8 + 8 * r), x = (e) => s * (e < .3 ? .5 : 1.3 * (2 * Math.ceil(e * 2.5) + 1) + 1), S = new Am(n.progress, [
		Km(a, o, t),
		3 * x(v * .5) + 10 * s,
		f ? 3 * x(b * .5) + 30 * s : s,
		40 * s,
		40 * s,
		40 * s,
		40 * s,
		25 * s,
		20 * s
	]);
	S.next();
	let C = qm(i, t, S.f), w = ym(t, a, o), T = w?.mode === "retirer", E = null;
	w?.mode === "simplifier" && ({im: C, bg: E} = bm(C, w, c / 40)), S.next();
	let D = (e) => {
		let t = new Float32Array(s);
		for (let n = 0; n < s; n++) t[n] = sh(e.r[n], e.g[n], e.b[n]);
		let n = lh(t, a, o, Math.max(.5, v * .5)), r = /* @__PURE__ */ new Uint32Array(256), i = 0;
		for (let e = 0; e < s; e++) (!T || w.inside(e)) && (r[Math.min(255, Math.max(0, Math.round(n[e] * 255)))]++, i++);
		let c = (e) => {
			let t = 0;
			for (let n = 0; n < 256; n++) if (t += r[n], t >= e * i) return n / 255;
			return 1;
		}, l = c(.02), u = c(.98);
		if (u - l < .2) {
			let e = (u + l) / 2;
			l = Math.max(0, e - .1), u = Math.min(1, e + .1);
		}
		let d = new Float32Array(s);
		for (let e = 0; e < s; e++) d[e] = (1 - oh((n[e] - l) / (u - l))) ** 1.6;
		return d;
	}, O = D(C), k = E ? D(E) : null;
	S.next();
	let A = w && w.mode !== "garder" ? w.inside : null, j = new Float32Array(s);
	for (let e = 0; e < s; e++) j[e] = sh(C.r[e], C.g[e], C.b[e]);
	let M = Math.max(3, v * 1.2), N = uh(lh(j, a, o, Math.max(.7, v * .25)), a, o, .86 - .12 * r, M, A);
	w && w.mode !== "garder" && N.unshift(...uh(w.m, a, o, .3, M, null)), S.next();
	let P = [], F = new Int32Array(s).fill(-1);
	if (f) {
		let e = new Float32Array(s);
		for (let t = 0; t < s; t++) e[t] = sh(C.r[t], C.g[t], C.b[t]);
		let t = lh(e, a, o, Math.max(.7, v * .4)), n = new Float32Array(s), r = new Float32Array(s), i = new Float32Array(s);
		for (let e = 0; e < o; e++) for (let s = 0; s < a; s++) {
			let c = Math.max(0, s - 1), l = Math.min(a - 1, s + 1), u = Math.max(0, e - 1), d = Math.min(o - 1, e + 1), f = t[e * a + l] - t[e * a + c], p = t[d * a + s] - t[u * a + s], m = e * a + s;
			n[m] = f * f, r[m] = f * p, i[m] = p * p;
		}
		let c = lh(n, a, o, b * .5), l = lh(r, a, o, b * .5), d = lh(i, a, o, b * .5), f = 0;
		for (let e = 0; e < s; e++) f += c[e] + d[e];
		f /= s;
		let p = Math.ceil(a / b), h = Math.ceil(o / b), g = [];
		for (let e = 0; e < h; e++) for (let t = 0; t < p; t++) g.push([Math.min(a - 1, (t + .5 + (u() - .5) * .7) * b), Math.min(o - 1, (e + .5 + (u() - .5) * .7) * b)]);
		for (let [e, t] of g) {
			let n = Math.round(t) * a + Math.round(e), r = c[n], i = l[n], s = d[n], u = r + s, p = Math.hypot(r - s, 2 * i) / (u + 1e-9), h = m;
			if (u > .3 * f && p > .35) {
				let e = -(.5 * Math.atan2(2 * i, r - s) + Math.PI / 2) * 180 / Math.PI;
				h = (Math.round(e / 15) % ah + ah) % ah;
			}
			P.push({
				a: h,
				x0: a,
				y0: o,
				x1: -1,
				y1: -1
			});
		}
		for (let e = 0; e < o; e++) for (let t = 0; t < a; t++) {
			let n = Math.floor(t / b), r = Math.floor(e / b), i = -1, o = Infinity;
			for (let a = Math.max(0, r - 1); a <= Math.min(h - 1, r + 1); a++) for (let r = Math.max(0, n - 1); r <= Math.min(p - 1, n + 1); r++) {
				let n = a * p + r, s = (g[n][0] - t) ** 2 + (g[n][1] - e) ** 2;
				s < o && (o = s, i = n);
			}
			F[e * a + t] = i;
		}
	} else P.push({
		a: m,
		x0: a,
		y0: o,
		x1: -1,
		y1: -1
	}), F.fill(0);
	if (w && w.mode !== "garder") for (let e = 0; e < s; e++) w.inside(e) || (F[e] = T ? -1 : -2);
	let I = P.length;
	w?.mode === "simplifier" && P.push({
		a: m,
		x0: a,
		y0: o,
		x1: -1,
		y1: -1
	});
	for (let e = 0; e < o; e++) for (let t = 0; t < a; t++) {
		let n = F[e * a + t];
		if (n === -1) continue;
		n === -2 && (n = I);
		let r = P[n];
		t < r.x0 && (r.x0 = t), t > r.x1 && (r.x1 = t), e < r.y0 && (r.y0 = e), e > r.y1 && (r.y1 = e);
	}
	let L = [];
	for (let e = 0; e < 3; e++) {
		L.push([]);
		for (let t = 0; t < ah; t++) L[e].push(u() * v);
	}
	let R = [], ee = w?.mode === "garder";
	for (let e = 0; e < 3; e++) {
		S.next();
		let t = /* @__PURE__ */ new Map();
		P.forEach((n, r) => {
			if (n.x1 < n.x0 || r === I && e === 2) return;
			let i = r === I, s = (n.a + ih[e]) % ah, c = s * 15 * Math.PI / 180, l = Math.cos(c), u = -Math.sin(c), d = -u, f = l, p = Infinity, m = -Infinity, h = Infinity, g = -Infinity;
			for (let [e, t] of [
				[n.x0, n.y0],
				[n.x1 + 1, n.y0],
				[n.x0, n.y1 + 1],
				[n.x1 + 1, n.y1 + 1]
			]) {
				let n = e * d + t * f, r = e * l + t * u;
				p = Math.min(p, n), m = Math.max(m, n), h = Math.min(h, r), g = Math.max(g, r);
			}
			let _ = L[e][s], y = i ? k : O;
			for (let n = Math.ceil((p - _) / v); n <= Math.floor((m - _) / v); n++) {
				if (i && n & 1) continue;
				let c = rh[e][n & 1], p = n * v + _, m = !1, b = 0, x = s * 1e5 + n + 5e4, S = t.get(x) ?? [];
				for (let e = h; e <= g + .5; e += .75) {
					let t = p * d + e * l, n = p * f + e * u, i = Math.round(t), s = Math.round(n), h = !1;
					if (i >= 0 && s >= 0 && i < a && s < o) {
						let e = s * a + i, t = F[e];
						if (t === -2 && (t = I), t === r) {
							let t = c + (ee && !w.inside(e) ? .05 : 0);
							h = y[e] > (m ? t - .04 : t + .02);
						}
					}
					h && !m ? (m = !0, b = e) : !h && m && (m = !1, S.push([b, e - .75]));
				}
				m && S.push([b, g]), S.length && t.set(x, S);
			}
		});
		for (let [n, r] of t) {
			let t = Math.floor(n / 1e5), i = n - t * 1e5 - 5e4;
			r.sort((e, t) => e[0] - t[0]);
			let a = [];
			for (let e of r) {
				let t = a[a.length - 1];
				t && e[0] - t[1] <= Math.max(1.6, v * .35) ? t[1] = Math.max(t[1], e[1]) : a.push([e[0], e[1]]);
			}
			for (let [n, r] of a) r - n >= Math.max(1, v * .5) && R.push({
				layer: e,
				a: t,
				t0: n,
				t1: r,
				c: i * v + L[e][t]
			});
		}
	}
	S.next();
	let z = [], B = (e) => Math.min(a - .5, Math.max(.5, e)), te = (e) => Math.min(o - .5, Math.max(.5, e)), V = !!w && w.mode !== "garder";
	for (let e of R) {
		let t = e.a * 15 * Math.PI / 180, n = Math.cos(t), r = -Math.sin(t), i = -r, a = n, o = e.t1 - e.t0, s = c * (.1 + .1 * u()), l = Math.max(1, Math.ceil(o / s));
		for (let t = 0; t < l; t++) {
			let s = e.t0 + o * t / l, c = e.t0 + o * (t + 1) / l, d = (u() - (V ? 1 : .45)) * v * .5, f = (u() - (V ? 1 : .45)) * v * .5;
			if (t > 0 ? s += Math.abs(d) * .3 : s -= d, t < l - 1 ? c -= Math.abs(f) * .3 : c += f, c - s < .8) continue;
			let p = (u() - .5) * v * .22, m = (u() - .5) * .042, h = (s + c) / 2, g = (c - s) / 2, _ = {
				x: (e.c + p) * i + h * n,
				y: (e.c + p) * a + h * r
			}, y = n + i * m, b = r + a * m, x = B(_.x - y * g), S = te(_.y - b * g), C = B(_.x + y * g), w = te(_.y + b * g), T = [
				x,
				S,
				1
			];
			if (c - s > 4 * v) {
				let e = (u() - .5) * v * .25;
				T.push(B(_.x + i * e), te(_.y + a * e), 1);
			}
			T.push(C, w, 1), z.push({
				layer: e.layer,
				pts: T,
				mx: _.x,
				my: _.y
			});
		}
	}
	for (let e of N) {
		let t = c * (.18 + .1 * u()), n = [
			e[0],
			e[1],
			1
		], r = 0;
		for (let i = 2; i < e.length; i += 2) r += Math.hypot(e[i] - e[i - 2], e[i + 1] - e[i - 1]), n.push(e[i], e[i + 1], 1), r >= t && i < e.length - 2 && (z.push({
			layer: -1,
			pts: n,
			mx: n[0],
			my: n[1]
		}), n = [
			e[i],
			e[i + 1],
			1
		], r = 0);
		n.length >= 6 && z.push({
			layer: -1,
			pts: n,
			mx: n[0],
			my: n[1]
		});
	}
	let H = c / 7;
	z.sort((e, t) => e.layer - t.layer || Math.floor(e.my / H) - Math.floor(t.my / H) || e.mx - t.mx), S.next();
	let U = new Float32Array(s), ne = new Float32Array(s), re = new Float32Array(s);
	U.fill(_[0]), ne.fill(_[1]), re.fill(_[2]);
	let ie = [], ae = {}, W = (e, t) => {
		let n = {};
		for (let [t, r] of Object.entries(e)) ae[t] !== r && (n[t] = r);
		ae = {
			...ae,
			...e
		}, n.pts = t, ie.push(n);
	}, oe = {
		reset: !0,
		tool: "paint",
		blend: "normal",
		angle: 0,
		angleFollow: !1,
		angleJitter: 0,
		scatter: 0,
		roundness: 1,
		spacing: .15,
		pressure: !1,
		sizeJitter: 0,
		tremble: 0,
		flatten: !1
	}, se = [], G = (e, t) => [
		Math.round(e * l * 10) / 10,
		Math.round(t * l * 10) / 10,
		1
	], ce = Em(_[0], _[1], _[2]);
	if (w && T) {
		U.fill(-1), ne.fill(-1), re.fill(-1);
		let e = 0;
		for (let t of Sm(w, c, () => _)) {
			let n = Math.max(0, Math.floor(t.x - t.R)), r = Math.min(a - 1, Math.ceil(t.x + t.R)), i = Math.max(0, Math.floor(t.y - t.R)), s = Math.min(o - 1, Math.ceil(t.y + t.R));
			for (let e = i; e <= s; e++) for (let i = n; i <= r; i++) {
				let n = Math.hypot(i - t.x, e - t.y) / t.R, r = n <= t.hard ? 1 : n >= 1 ? 0 : (1 - n) / (1 - t.hard), o = e * a + i;
				U[o] += (_[0] - U[o]) * r, ne[o] += (_[1] - ne[o]) * r, re[o] += (_[2] - re[o]) * r;
			}
			W({
				...e ? {} : oe,
				tip: "",
				color: ce,
				size: Math.max(1, Math.round(2 * t.R * l)),
				hardness: t.hard,
				opacity: 1
			}, G(t.x, t.y)), e++;
		}
		se.push({
			radius: Math.round(c / 22 * l),
			strokes: e,
			name: "silhouette"
		});
	} else {
		let e = fh(a, o, l);
		e.forEach((e, t) => W({
			...t ? {} : oe,
			tip: nh,
			color: ce,
			size: e.size,
			roundness: e.roundness,
			angle: e.angle,
			hardness: 1,
			opacity: 1
		}, [
			e.x,
			e.y,
			1
		])), se.push({
			radius: Math.round(Math.max(...e.map((e) => e.size))),
			strokes: e.length,
			name: "papier"
		});
	}
	let le = new Int32Array(s).fill(-1), K = new Float32Array(s), ue = y * 1.15, de = z.slice(0, Math.max(0, d - ie.length)), fe = 0, pe = [
		0,
		0,
		0,
		0
	], me = (e) => {
		let t = 0, n = 0, r = 0, i = 0;
		for (let s = 0; s + 3 < e.length; s += 3) for (let c of [
			0,
			.5,
			1
		]) {
			let l = e[s] + (e[s + 3] - e[s]) * c, u = e[s + 1] + (e[s + 4] - e[s + 1]) * c, d = Math.min(o - 1, Math.max(0, Math.round(u))) * a + Math.min(a - 1, Math.max(0, Math.round(l)));
			t += C.r[d], n += C.g[d], r += C.b[d], i++;
		}
		return [
			t / i,
			n / i,
			r / i
		];
	};
	for (let e of de) {
		let t = g;
		if (h) {
			let [n, r, i] = me(e.pts), a = (n + r + i) / 3, o = e.layer < 0 ? .42 : .62 - .12 * e.layer, s = (e) => Math.round(oh((a + (e - a) * 1.25) * o) * 15) / 15;
			t = [
				s(n),
				s(r),
				s(i)
			];
		}
		fe++;
		let n = (e.layer < 0 ? ue : y) / 2;
		for (let r = 0; r + 3 < e.pts.length; r += 3) {
			let i = e.pts[r], s = e.pts[r + 1], c = e.pts[r + 3], l = e.pts[r + 4], u = Math.hypot(c - i, l - s), d = Math.max(1, Math.ceil(u / .5));
			for (let e = 0; e <= d; e++) {
				let r = i + (c - i) * e / d, u = s + (l - s) * e / d;
				for (let e = Math.max(0, Math.floor(u - n - 1)); e <= Math.min(o - 1, Math.ceil(u + n + 1)); e++) for (let i = Math.max(0, Math.floor(r - n - 1)); i <= Math.min(a - 1, Math.ceil(r + n + 1)); i++) {
					let o = oh(n + .5 - Math.hypot(i - r, e - u));
					if (o <= 0) continue;
					let s = e * a + i;
					if (le[s] !== fe && (le[s] = fe, K[s] = 0), o <= K[s]) continue;
					let c = (o - K[s]) / (1 - K[s] + 1e-6);
					K[s] = o, U[s] < 0 ? (U[s] = t[0], ne[s] = t[1], re[s] = t[2]) : (U[s] += (t[0] - U[s]) * c, ne[s] += (t[1] - ne[s]) * c, re[s] += (t[2] - re[s]) * c);
				}
			}
		}
		let r = [];
		for (let t = 0; t < e.pts.length; t += 3) r.push(...G(e.pts[t], e.pts[t + 1]));
		W({
			tip: "",
			angle: 0,
			roundness: 1,
			color: Em(t[0], t[1], t[2]),
			size: Math.round((e.layer < 0 ? ue : y) * l * 100) / 100,
			hardness: 1,
			opacity: 1
		}, r), pe[e.layer + 1]++;
	}
	[
		"contours",
		"hachures",
		"contre-hachures",
		"diagonales"
	].forEach((e, t) => se.push({
		radius: Math.round((t ? y : ue) * l * 100) / 100,
		strokes: pe[t],
		name: e
	})), n.progress?.(1);
	let he = T ? w.inside : null, ge = Math.max(.6, v * .7), _e = (e) => {
		let t = new Float32Array(s);
		for (let n = 0; n < s; n++) t[n] = e[n] < 0 ? _[0] : e[n];
		return t;
	}, ve = $({
		w: a,
		h: o,
		r: _e(U),
		g: _e(ne),
		b: _e(re)
	}, ge), { error: ye } = Nm($(C, ge), ve.r, ve.g, ve.b, he, !1), { preview: be } = Nm(C, U, ne, re, he, t.preview);
	return {
		width: Math.round(a * l),
		height: Math.round(o * l),
		strokes: ie,
		error: ye,
		layers: se,
		preview: be,
		subject: w?.coverage
	};
}
var mh = "M0,0 L100,0 L100,100 L0,100 Z", hh = [
	{
		name: "lavis de fond",
		sigma: 1 / 20,
		radius: 1 / 14,
		level: .5,
		wet: !0,
		structure: !0,
		fine: !1,
		band: !0
	},
	{
		name: "lavis moyen",
		sigma: 1 / 48,
		radius: 1 / 28,
		level: .55,
		wet: !0,
		structure: !0,
		fine: !1
	},
	{
		name: "lavis foncé",
		sigma: 1 / 110,
		radius: 1 / 60,
		level: .82,
		wet: !1,
		structure: !1,
		fine: !1
	},
	{
		name: "accents",
		sigma: 1 / 260,
		radius: 1 / 150,
		level: 1,
		wet: !1,
		structure: !1,
		fine: !0
	}
], gh = (e, t, n, r, i, a) => {
	let o = .299 * e + .587 * t + .114 * n, s = .299 * r[0] + .587 * r[1] + .114 * r[2], c = Math.max(Math.abs(e - o - r[0] + s), Math.abs(t - o - r[1] + s), Math.abs(n - o - r[2] + s));
	return Math.max(Math.abs(o - s) / i, c / a);
}, _h = (e) => e < 0 ? 0 : e > 1 ? 1 : e, vh = (e, t, n) => .299 * e + .587 * t + .114 * n;
function yh(e) {
	let t = Math.max(1, e.w >> 1), n = Math.max(1, e.h >> 1), r = {
		w: t,
		h: n,
		r: new Float32Array(t * n),
		g: new Float32Array(t * n),
		b: new Float32Array(t * n)
	};
	for (let i of [
		"r",
		"g",
		"b"
	]) {
		let a = e[i], o = r[i];
		for (let r = 0; r < n; r++) for (let n = 0; n < t; n++) {
			let i = 2 * n, s = 2 * r, c = Math.min(e.w - 1, i + 1), l = Math.min(e.h - 1, s + 1);
			o[r * t + n] = (a[s * e.w + i] + a[s * e.w + c] + a[l * e.w + i] + a[l * e.w + c]) / 4;
		}
	}
	return r;
}
function bh(e, t, n) {
	let r = {
		w: t,
		h: n,
		r: new Float32Array(t * n),
		g: new Float32Array(t * n),
		b: new Float32Array(t * n)
	}, i = e.w / t, a = e.h / n;
	for (let o = 0; o < n; o++) {
		let n = Math.min(e.h - 1, Math.max(0, (o + .5) * a - .5)), s = Math.floor(n), c = Math.min(e.h - 1, s + 1), l = n - s;
		for (let n = 0; n < t; n++) {
			let a = Math.min(e.w - 1, Math.max(0, (n + .5) * i - .5)), u = Math.floor(a), d = Math.min(e.w - 1, u + 1), f = a - u;
			for (let i of [
				"r",
				"g",
				"b"
			]) {
				let a = e[i], p = a[s * e.w + u] + (a[s * e.w + d] - a[s * e.w + u]) * f, m = a[c * e.w + u] + (a[c * e.w + d] - a[c * e.w + u]) * f;
				r[i][o * t + n] = p + (m - p) * l;
			}
		}
	}
	return r;
}
function xh(e, t, n) {
	if (t.prepare && t.prepare !== "auto") return qm(e, t, n);
	if (Math.max(e.w, e.h) < 160) return e;
	let r = _h(t.prepareForce ?? .4), i = Math.max(e.w, e.h) / 360 * (2 + 4 * r) * .5;
	return bh(Vm(yh(e), i, 8, n), e.w, e.h);
}
var Sh = (e, t, n) => {
	if (n.prepare && n.prepare !== "auto") return Km(e, t, n);
	let r = Math.max(e, t) / 360 * (2 + 4 * _h(n.prepareForce ?? .4)) * .5;
	return e * t / 4 * (160 + 17.9 * Math.max(2, r) ** 2) + 12 * e * t;
};
function Ch(e) {
	let t = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(e ?? "");
	return t ? [
		parseInt(t[1], 16) / 255,
		parseInt(t[2], 16) / 255,
		parseInt(t[3], 16) / 255
	] : null;
}
var wh = class {
	constructor(e, t) {
		this.w = e, this.h = t, this.id = 0, this.touched = [], this.cov = new Float32Array(e * t), this.mark = new Int32Array(e * t).fill(-1);
	}
	stroke(e, t, n, r) {
		let { w: i, h: a } = this, o = ++this.id;
		this.touched = [];
		let s = e.length / 3;
		for (let c = 0; c < s; c++) {
			let l = e[c * 3], u = e[c * 3 + 1], d = e[c * 3 + 2], f = c + 1 >= s;
			if (!f || s === 1) {
				let s = f ? l : e[c * 3 + 3], p = f ? u : e[c * 3 + 4], m = f ? d : e[c * 3 + 5], h = r ? t * (.2 + .8 * d) : t, g = r ? t * (.2 + .8 * m) : t, _ = Math.max(h, g), v = Math.max(0, Math.floor(Math.min(l, s) - _ - 1)), y = Math.min(i - 1, Math.ceil(Math.max(l, s) + _ + 1)), b = Math.max(0, Math.floor(Math.min(u, p) - _ - 1)), x = Math.min(a - 1, Math.ceil(Math.max(u, p) + _ + 1)), S = s - l, C = p - u, w = S * S + C * C;
				for (let e = b; e <= x; e++) for (let t = v; t <= y; t++) {
					let r = w > 0 ? ((t - l) * S + (e - u) * C) / w : 0;
					r = r < 0 ? 0 : r > 1 ? 1 : r;
					let a = Math.max(.5, h + (g - h) * r), s = Math.hypot(t - l - S * r, e - u - C * r), c;
					if (n >= .999) c = _h(a + .5 - s);
					else {
						let e = s / a;
						c = e <= n ? 1 : e >= 1 ? 0 : (1 - e) / (1 - n);
					}
					if (c <= 0) continue;
					let d = e * i + t;
					this.mark[d] !== o && (this.mark[d] = o, this.cov[d] = 0, this.touched.push(d)), c > this.cov[d] && (this.cov[d] = c);
				}
			}
		}
		return this.touched;
	}
};
function Th(e, t, n) {
	let r = t * n, i = new Float32Array(r);
	for (let a = 0; a < r; a++) {
		if (e[a] < 0) {
			i[a] = 0;
			continue;
		}
		let r = a % t, o = (a - r) / t, s = e[a], c = r > 0 && e[a - 1] !== s || r < t - 1 && e[a + 1] !== s || o > 0 && e[a - t] !== s || o < n - 1 && e[a + t] !== s;
		i[a] = c ? .5 : 1e6;
	}
	let a = Math.SQRT2, o = (t, n, r) => {
		e[n] === e[t] && i[n] + r < i[t] && (i[t] = i[n] + r);
	};
	for (let r = 0; r < n; r++) for (let n = 0; n < t; n++) {
		let i = r * t + n;
		e[i] < 0 || (n > 0 && o(i, i - 1, 1), r > 0 && (o(i, i - t, 1), n > 0 && o(i, i - t - 1, a), n < t - 1 && o(i, i - t + 1, a)));
	}
	for (let r = n - 1; r >= 0; r--) for (let i = t - 1; i >= 0; i--) {
		let s = r * t + i;
		e[s] < 0 || (i < t - 1 && o(s, s + 1, 1), r < n - 1 && (o(s, s + t, 1), i < t - 1 && o(s, s + t + 1, a), i > 0 && o(s, s + t - 1, a)));
	}
	return i;
}
function Eh(e, t, n, r, i, a, o) {
	let s = [];
	for (let e = 0; e < i; e++) r[e] && s.push(e);
	if (!s.length) return [[
		1,
		1,
		1
	]];
	let c = Math.max(1, Math.floor(s.length / 6e3)), l = [];
	for (let e = Math.floor(o() * c); e < s.length; e += c) l.push(s[e]);
	l.sort((r, i) => vh(e[r], t[r], n[r]) - vh(e[i], t[i], n[i]));
	let u = Math.max(1, Math.min(a, l.length)), d = [];
	for (let r = 0; r < u; r++) {
		let i = l[Math.floor((r + .5) / u * l.length)];
		d.push([
			e[i],
			t[i],
			n[i]
		]);
	}
	for (let r = 0; r < 6; r++) {
		let r = d.map(() => [
			0,
			0,
			0,
			0
		]);
		for (let i of l) {
			let a = 0, o = Infinity;
			for (let r = 0; r < u; r++) {
				let s = (e[i] - d[r][0]) ** 2 + (t[i] - d[r][1]) ** 2 + (n[i] - d[r][2]) ** 2;
				s < o && (o = s, a = r);
			}
			let s = r[a];
			s[0] += e[i], s[1] += t[i], s[2] += n[i], s[3]++;
		}
		for (let e = 0; e < u; e++) r[e][3] && (d[e] = [
			r[e][0] / r[e][3],
			r[e][1] / r[e][3],
			r[e][2] / r[e][3]
		]);
	}
	return d;
}
function Dh(e, t, n, r, i, a) {
	let o = t * n, s = new Int32Array(o).fill(-1), c = new Float32Array(o).fill(-1), l = new Float32Array(o), u = new Float32Array(o);
	for (let a = -1; a < r; a++) {
		for (let r = 0; r < n; r++) {
			let n = 0;
			for (let o = -i; o <= i; o++) o >= 0 && o < t && e[r * t + o] === a && n++;
			for (let o = 0; o < t; o++) {
				l[r * t + o] = n;
				let s = o - i, c = o + i + 1;
				s >= 0 && e[r * t + s] === a && n--, c < t && e[r * t + c] === a && n++;
			}
		}
		for (let e = 0; e < t; e++) {
			let r = 0;
			for (let a = -i; a <= i; a++) a >= 0 && a < n && (r += l[a * t + e]);
			for (let a = 0; a < n; a++) {
				u[a * t + e] = r;
				let o = a - i, s = a + i + 1;
				o >= 0 && (r -= l[o * t + e]), s < n && (r += l[s * t + e]);
			}
		}
		for (let e = 0; e < o; e++) u[e] > c[e] && (c[e] = u[e], s[e] = a);
	}
	for (let e = 0; e < o; e++) a(e) || (s[e] = -1);
	return s;
}
function Oh(e, t = {}, n = {}) {
	n.progress?.(0);
	let r = _h(t.detail ?? .6), i = wm(e, Math.max(48, Math.min(1200, t.maxSide ?? 360))), { w: a, h: o } = i, s = a * o, c = Math.max(a, o), l = (t.frame ?? 1e3) / c, u = Cm(t.seed ?? 7), d = Math.max(1, Math.min(2e4, t.maxStrokes ?? 4e3)), f = Ch(t.background) ?? Ch("#fbf8f1"), p = (e) => s * (e < .3 ? .5 : 1.3 * (2 * Math.ceil(e * 2.5) + 1) + 1), m = [Sh(a, o, t), p(c / 400) + 10 * s];
	for (let e of hh) m.push(p(e.sigma * c * .6) + 12 * s, 30 * s, 14 * s);
	m.push(45 * s, 10 * s);
	let h = new Am(n.progress, m);
	h.next();
	let g = xh(i, t, h.f), _ = ym(t, a, o), v = _?.mode === "retirer", y = _?.mode === "simplifier", b = null;
	y && ({im: g, bg: b} = bm(g, _, c / 30));
	let x = c;
	if (v) {
		let e = a, t = o, n = -1, r = -1;
		for (let i = 0; i < s; i++) if (_.inside(i)) {
			let o = i % a, s = (i - o) / a;
			o < e && (e = o), o > n && (n = o), s < t && (t = s), s > r && (r = s);
		}
		n >= e && (x = Math.max(c * .3, Math.min(c, Math.max(n - e + 1, r - t + 1) * 1.15)));
	}
	h.next();
	let S = (e) => {
		let t = new Float32Array(s), n = new Float32Array(s), r = new Float32Array(s);
		for (let i = 0; i < s; i++) {
			let a = vh(e.r[i], e.g[i], e.b[i]), o = a > .001 ? (1 - (1 - a) ** 1.25) / a : 1, s = (e) => _h(1 - (1 - (a + (e - a) * .82) * o) * .93);
			t[i] = s(e.r[i]) * f[0], n[i] = s(e.g[i]) * f[1], r[i] = s(e.b[i]) * f[2];
		}
		return {
			w: a,
			h: o,
			r: t,
			g: n,
			b: r
		};
	}, C = $(S(g), Math.max(.5, x / 400)), w = b ? S(b) : null, T = new Float32Array(s), E = new Float32Array(s), D = new Float32Array(s);
	T.fill(f[0]), E.fill(f[1]), D.fill(f[2]);
	let O = [], k = {}, A = (e, t, n = !0) => {
		let r = {};
		for (let [t, n] of Object.entries(e)) k[t] !== n && (r[t] = n);
		k = {
			...k,
			...e
		}, n || (r.curve = !1), r.pts = t, O.push(r);
	}, j = {
		reset: !0,
		tool: "paint",
		blend: "normal",
		angle: 0,
		angleFollow: !1,
		angleJitter: 0,
		scatter: 0,
		roundness: 1,
		spacing: .15,
		pressure: !1,
		sizeJitter: 0,
		tremble: 0,
		flatten: !1
	}, M = [], N = (e) => Math.round(e * l * 10) / 10, P = (e) => {
		let t = [];
		for (let n = 0; n < e.length; n += 3) t.push(N(e[n]), N(e[n + 1]), Math.round(e[n + 2] * 100) / 100);
		return t;
	}, F = Em(f[0], f[1], f[2]);
	if (_ && v) {
		T.fill(-1), E.fill(-1), D.fill(-1);
		let e = 0;
		for (let t of Sm(_, c, () => f)) {
			let n = Math.max(0, Math.floor(t.x - t.R)), r = Math.min(a - 1, Math.ceil(t.x + t.R)), i = Math.max(0, Math.floor(t.y - t.R)), s = Math.min(o - 1, Math.ceil(t.y + t.R));
			for (let e = i; e <= s; e++) for (let i = n; i <= r; i++) {
				let n = Math.hypot(i - t.x, e - t.y) / t.R, r = n <= t.hard ? 1 : n >= 1 ? 0 : (1 - n) / (1 - t.hard), o = e * a + i;
				T[o] < 0 ? r >= .5 && (T[o] = f[0], E[o] = f[1], D[o] = f[2]) : (T[o] += (f[0] - T[o]) * r, E[o] += (f[1] - E[o]) * r, D[o] += (f[2] - D[o]) * r);
			}
			A({
				...e ? {} : j,
				tip: "",
				color: F,
				size: Math.max(1, Math.round(2 * t.R * l)),
				hardness: t.hard,
				opacity: 1
			}, P([
				t.x,
				t.y,
				1
			])), e++;
		}
		M.push({
			radius: Math.round(c / 22 * l),
			strokes: e,
			name: "silhouette"
		});
	} else {
		let e = fh(a, o, l);
		e.forEach((e, t) => A({
			...t ? {} : j,
			tip: mh,
			color: F,
			size: e.size,
			roundness: e.roundness,
			angle: e.angle,
			hardness: 1,
			opacity: 1
		}, [
			e.x,
			e.y,
			1
		])), M.push({
			radius: Math.round(Math.max(...e.map((e) => e.size))),
			strokes: e.length,
			name: "papier"
		});
	}
	let I = (e) => !_ || _.inside(e), L = (e, t) => _ && (v || y && t.fine) ? _.inside(e) : !0, R = new wh(a, o), ee = (e, t) => {
		let n = R.cov;
		for (let r of e) {
			if (T[r] < 0) continue;
			let e = n[r];
			T[r] *= 1 - e * (1 - t[0]), E[r] *= 1 - e * (1 - t[1]), D[r] *= 1 - e * (1 - t[2]);
		}
	}, z = (e, t) => {
		let n = R.cov;
		for (let r of e) {
			if (T[r] < 0) continue;
			let e = n[r];
			T[r] += e * t[0] * (1 - T[r]), E[r] += e * t[1] * (1 - E[r]), D[r] += e * t[2] * (1 - D[r]);
		}
	}, B = () => d - O.length, te = (e, t) => [
		e[0] ** +t,
		e[1] ** +t,
		e[2] ** +t
	], V = 0, H = Math.round(2 + 4 * r), U = [], ne = { n: 0 }, re = { n: 0 };
	for (let e = 0; e < hh.length; e++) {
		let t = hh[e], n = Math.max(.8, x * t.radius * (e >= 3 ? 1.25 - .5 * r : 1));
		h.next();
		let i = $(C, Math.max(.5, x * t.sigma), h.f), d = w && !t.fine ? $(w, Math.max(.5, c * t.sigma * 1.6)) : null, p = new Float32Array(s), m = new Float32Array(s), g = new Float32Array(s), v = new Float32Array(s), y = new Float32Array(s), b = new Float32Array(s), S = new Uint8Array(s);
		for (let e = 0; e < s; e++) {
			if (T[e] < 0 || !L(e, t)) continue;
			let n = d && !_.inside(e) ? d : i, r = _h(n.r[e] / Math.max(.001, T[e])), a = _h(n.g[e] / Math.max(.001, E[e])), o = _h(n.b[e] / Math.max(.001, D[e])), s = Math.max(.001, vh(n.r[e] / f[0], n.g[e] / f[1], n.b[e] / f[2])), c = Math.max(.001, vh(T[e] / f[0], E[e] / f[1], D[e] / f[2]));
			if (c - s < .045 || c - Math.max(.001, vh(C.r[e] / f[0], C.g[e] / f[1], C.b[e] / f[2])) < .045) continue;
			let l = Math.max(s, 1 - t.level);
			if (c - l < .025) continue;
			let u = _h(Math.log(l / c) / Math.log(s / c));
			S[e] = 1, p[e] = r ** +u, m[e] = a ** +u, g[e] = o ** +u, v[e] = n.r[e] / f[0], y[e] = n.g[e] / f[1], b[e] = n.b[e] / f[2];
		}
		h.next();
		let k = Eh(v, y, b, S, s, Math.round(t.wet ? 4 + 2 * r : 3 + 3 * r), u), j = new Int32Array(s).fill(-1);
		for (let e = 0; e < s; e++) if (S[e]) {
			let t = 0, n = Infinity;
			for (let r = 0; r < k.length; r++) {
				let i = (v[e] - k[r][0]) ** 2 + (y[e] - k[r][1]) ** 2 + (b[e] - k[r][2]) ** 2;
				i < n && (n = i, t = r);
			}
			j[e] = t;
		}
		if (j = Dh(j, a, o, k.length, Math.max(1, Math.round(n * .9)), (e) => S[e] === 1), t.band) {
			let e = [];
			for (let t = 0; t < o; t++) {
				let n = 0, r = 0, i = 0, o = 0;
				for (let e = 0; e < a; e++) {
					let s = t * a + e;
					S[s] && (n += v[s], r += y[s], i += b[s], o++);
				}
				e.push(o > a * .05 ? [
					n / o,
					r / o,
					i / o
				] : null);
			}
			let t = new Int32Array(o), r = 0, i = [
				0,
				0,
				0
			], c = 0, l = 0;
			for (let a = 0; a < o; a++) {
				let o = e[a];
				o && c && a - l >= n * 1.2 && Math.max(Math.abs(o[0] - i[0] / c), Math.abs(o[1] - i[1] / c), Math.abs(o[2] - i[2] / c)) > .035 && (r++, i = [
					0,
					0,
					0
				], c = 0, l = a), o && (i[0] += o[0], i[1] += o[1], i[2] += o[2], c++), t[a] = r;
			}
			r++;
			let u = Array.from({ length: r }, () => [
				[],
				[],
				[]
			]);
			for (let e = 0; e < s; e++) if (S[e]) {
				let n = t[(e - e % a) / a];
				u[n][0].push(p[e]), u[n][1].push(m[e]), u[n][2].push(g[e]);
			}
			let d = Array.from({ length: r }, () => [
				[],
				[],
				[]
			]);
			for (let e = 0; e < s; e++) if (S[e]) {
				let n = t[(e - e % a) / a];
				d[n][0].push(v[e]), d[n][1].push(y[e]), d[n][2].push(b[e]);
			}
			let f = d.map((e) => e[0].length ? e.map((e) => (e.sort((e, t) => e - t), e[Math.floor(.5 * e.length)])) : [
				1,
				1,
				1
			]), h = u.map((e) => e[0].length ? e.map((e) => (e.sort((e, t) => e - t), e[Math.min(e.length - 1, Math.floor(.8 * e.length))])) : [
				1,
				1,
				1
			]);
			j = new Int32Array(s).fill(-1);
			for (let e = 0; e < s; e++) {
				if (!S[e]) continue;
				let n = h[t[(e - e % a) / a]];
				if (Math.max(p[e] - n[0], m[e] - n[1], g[e] - n[2]) > .07) continue;
				let r = f[t[(e - e % a) / a]];
				gh(v[e], y[e], b[e], r, .18, .05) > 1 || (j[e] = t[(e - e % a) / a]);
			}
			j = Dh(j, a, o, r, Math.max(1, Math.round(n * .8)), (e) => {
				if (!S[e]) return !1;
				let n = h[t[(e - e % a) / a]], r = f[t[(e - e % a) / a]];
				return Math.max(p[e] - n[0], m[e] - n[1], g[e] - n[2]) <= .1 && gh(v[e], y[e], b[e], r, .22, .06) <= 1;
			});
		}
		let N = [], F = Math.max(4, n * n * (t.wet ? 1.5 : 2.5)), ie = new Int32Array(s).fill(-1), ae = [];
		for (let e = 0; e < s; e++) {
			if (j[e] < 0 || ie[e] >= 0) continue;
			let t = N.length, n = {
				k: t,
				px: [],
				F: [
					0,
					0,
					0
				],
				deep: e,
				maxD: 0,
				need: 0,
				x0: a,
				y0: o,
				x1: -1,
				y1: -1
			}, r = j[e], i = I(e);
			for (ie[e] = t, ae.push(e); ae.length;) {
				let e = ae.pop();
				n.px.push(e);
				let s = e % a, c = (e - s) / a;
				for (let n of [
					s > 0 ? e - 1 : -1,
					s < a - 1 ? e + 1 : -1,
					c > 0 ? e - a : -1,
					c < o - 1 ? e + a : -1
				]) n < 0 || j[n] !== r || ie[n] >= 0 || _ && _.mode !== "garder" && I(n) !== i || (ie[n] = t, ae.push(n));
			}
			N.push(n);
		}
		let W = N.length, oe = new Float64Array(W * 4);
		for (let e = 0; e < s; e++) {
			let t = ie[e];
			t < 0 || !S[e] || (oe[t * 4] += v[e], oe[t * 4 + 1] += y[e], oe[t * 4 + 2] += b[e], oe[t * 4 + 3]++);
		}
		let se = new Float64Array(W);
		N.forEach((e, t) => {
			se[t] = e.px.length;
		});
		let G = new Int32Array(W);
		for (let e = 0; e < W; e++) G[e] = e;
		let ce = (e) => {
			for (; G[e] !== e;) G[e] = G[G[e]], e = G[e];
			return e;
		}, le = /* @__PURE__ */ new Map();
		for (let e = 0; e < o; e++) for (let t = 0; t < a; t++) {
			let n = e * a + t, r = ie[n];
			if (!(r < 0)) for (let i of [t < a - 1 ? n + 1 : -1, e < o - 1 ? n + a : -1]) {
				let e = i < 0 ? -1 : ie[i];
				if (e < 0 || e === r) continue;
				let t = Math.min(r, e), n = Math.max(r, e);
				le.set(t * W + n, (le.get(t * W + n) ?? 0) + 1);
			}
		}
		let K = (e, t) => {
			let n = Math.max(1, oe[e * 4 + 3]), r = Math.max(1, oe[t * 4 + 3]), i = 0;
			for (let a = 0; a < 3; a++) i = Math.max(i, Math.abs(oe[e * 4 + a] / n - oe[t * 4 + a] / r));
			return i;
		}, ue = t.wet ? .08 : .06, de = [...le.keys()].map((e) => {
			let t = Math.floor(e / W), n = e % W;
			return {
				a0: t,
				b0: n,
				d: K(t, n)
			};
		}).sort((e, t) => e.d - t.d), fe = (e, t) => {
			G[t] = e, se[e] += se[t];
			for (let n = 0; n < 4; n++) oe[e * 4 + n] += oe[t * 4 + n];
		};
		for (let e of [0, 1]) for (let n of de) {
			let r = ce(n.a0), i = ce(n.b0);
			if (r === i) continue;
			let a = Math.min(se[r], se[i]) < F;
			(e === 0 ? t.band || K(r, i) >= ue : !a || K(r, i) >= ue * 2.5) || (se[r] >= se[i] ? fe(r, i) : fe(i, r));
		}
		let pe = [], me = new Int32Array(W).fill(-1);
		for (let e = 0; e < s; e++) {
			if (ie[e] < 0) {
				j[e] = -1;
				continue;
			}
			let t = ce(ie[e]);
			se[t] < F ? j[e] = -1 : (me[t] < 0 && (me[t] = pe.length, pe.push({
				k: pe.length,
				px: [],
				F: [
					0,
					0,
					0
				],
				deep: e,
				maxD: 0,
				need: 0,
				x0: a,
				y0: o,
				x1: -1,
				y1: -1
			})), j[e] = me[t], pe[me[t]].px.push(e));
		}
		let he = Th(j, a, o), ge = pe, _e = (e, t) => (e.sort((e, t) => e - t), e[Math.min(e.length - 1, Math.floor(t * e.length))]);
		for (let e of ge) {
			let n = [], r = [], i = [], o = 0;
			for (let t of e.px) {
				S[t] && (n.push(p[t]), r.push(m[t]), i.push(g[t]), o += 1 - vh(p[t], m[t], g[t])), he[t] > e.maxD && (e.maxD = he[t], e.deep = t);
				let s = t % a, c = (t - s) / a;
				s < e.x0 && (e.x0 = s), s > e.x1 && (e.x1 = s), c < e.y0 && (e.y0 = c), c > e.y1 && (e.y1 = c);
			}
			let s = t.band ? .8 : .68, c = n.length ? [
				_e(n, s),
				_e(r, s),
				_e(i, s)
			] : [
				1,
				1,
				1
			], l = vh(c[0], c[1], c[2]), u = t.wet ? .85 : .95;
			e.F = [
				_h(l + (c[0] - l) * u),
				_h(l + (c[1] - l) * u),
				_h(l + (c[2] - l) * u)
			], e.need = o;
		}
		_ && (ge = xm(_, ge, (e) => e.deep, t.structure, t.fine, (e) => e.need));
		let ve = x / 6;
		ge.sort((e, t) => Math.floor(e.y0 / ve) - Math.floor(t.y0 / ve) || e.x0 - t.x0), h.next();
		let ye = t.wet ? .55 + .1 * e : 1, be = new Int32Array(s).fill(-1), xe = O.length;
		for (let r of ge) {
			if (B() <= 0) break;
			if (r.maxD < n * (t.wet ? .5 : .25) || r.px.length > 30 * r.maxD * r.maxD && r.maxD < n) continue;
			let i = t.wet ? Math.max(.7, Math.min(n * .7, r.maxD * .55)) : Math.max(.7, Math.min(n * .6, r.maxD * .45)), s = (e, t) => {
				let n = e * (ye < 1 ? 1 - .5 * (1 - ye) : .9), i = Math.max(1, e * (ye < 1 ? .5 : .6)), o = [];
				for (let e = r.y0 + Math.min(i * .5, (r.y1 - r.y0) / 2) + (u() - .5) * i * .3; e <= r.y1 + .01; e += i) {
					let i = Math.min(r.y1, Math.max(r.y0, Math.round(e))), s = [], c = -1;
					for (let e = r.x0; e <= r.x1 + 1; e++) {
						let o = i * a + e, l = e <= r.x1 && j[o] === r.k && he[o] >= n && t(o);
						l && c < 0 ? c = e : !l && c >= 0 && (s.push([
							c,
							e - 1,
							!1
						]), c = -1);
					}
					s.length && o.push({
						y: i,
						runs: s
					});
				}
				let s = [], l = (e, t) => {
					let i = Math.round(t) * a + Math.round(e);
					return j[i] === r.k && he[i] >= n * .5;
				};
				for (let t = 0; t < o.length; t++) for (let n of o[t].runs) {
					if (n[2]) continue;
					n[2] = !0;
					let r = [], i = () => (u() - .5) * e * .3, a = 1, c = n, d = o[t].y;
					r.push(c[0] + Math.abs(i()) * .5, d + i() * .5, 1, c[1] - Math.abs(i()) * .5, d + i() * .5, 1), r[3] < r[0] && (r[3] = r[0]);
					for (let n = t + 1; n < o.length && !(o[n].y - d > e * 1.6); n++) {
						let t = a > 0 ? c[1] : c[0], s = null, u = Infinity, f = 0;
						for (let r of o[n].runs) if (!(r[2] || r[1] < c[0] - e * .5 || r[0] > c[1] + e * .5)) for (let e of [0, 1]) {
							let n = Math.abs(r[e] - t);
							n < u && (u = n, s = r, f = e);
						}
						if (!s || u > e * 1.5) break;
						let p = s[f], m = o[n].y, h = !0;
						for (let e = 1; e < 4 && h; e++) h = l(t + (p - t) * e / 4, d + (m - d) * e / 4);
						if (!h) break;
						s[2] = !0, a = f === 0 ? 1 : -1, c = s, d = m;
						let g = a > 0 ? c[0] : c[1], _ = a > 0 ? c[1] : c[0];
						r.push(g, d + i() * .5, 1, _ + (a > 0 ? -1 : 1) * Math.abs(i()) * .5, d + i() * .5, 1);
					}
					s.push(r);
				}
				return c(s, e);
			}, c = (e, t) => {
				if (e.length < 2) return e;
				let n = r.x1 - r.x0 + 1, i = r.y1 - r.y0 + 1, o = (e, n) => {
					let i = n * a + e;
					return j[i] === r.k && he[i] >= t * .5;
				}, s = new Int32Array(n * i), c = (e, a, c, l) => {
					let u = Math.round(e), d = Math.round(a), f = Math.round(c), p = Math.round(l);
					if (u < r.x0 || u > r.x1 || d < r.y0 || d > r.y1 || f < r.x0 || f > r.x1 || p < r.y0 || p > r.y1) return null;
					s.fill(-1);
					let m = (d - r.y0) * n + (u - r.x0), h = (p - r.y0) * n + (f - r.x0);
					s[m] = m;
					let g = [m];
					for (let e = 0; e < g.length; e++) {
						let t = g[e];
						if (t === h) break;
						let a = t % n, c = (t - a) / n;
						for (let [e, l] of [
							[1, 0],
							[-1, 0],
							[0, 1],
							[0, -1]
						]) {
							let u = a + e, d = c + l;
							if (u < 0 || d < 0 || u >= n || d >= i) continue;
							let f = d * n + u;
							s[f] >= 0 || !o(u + r.x0, d + r.y0) || (s[f] = t, g.push(f));
						}
					}
					if (s[h] < 0) return null;
					let _ = [];
					for (let e = h; _.push(e), e !== m; e = s[e]);
					_.reverse();
					let v = [], y = Math.max(1, Math.round(t * .7));
					for (let e = y; e < _.length - 1; e += y) {
						let t = _[e], i = t % n;
						v.push(i + r.x0, (t - i) / n + r.y0, 1);
					}
					return v;
				}, l = e.slice(1), u = [], d = e[0].slice();
				for (; l.length;) {
					let e = d[d.length - 3], t = d[d.length - 2], n = -1, r = Infinity, i = !1;
					l.forEach((a, o) => {
						let s = Math.hypot(a[0] - e, a[1] - t), c = Math.hypot(a[a.length - 3] - e, a[a.length - 2] - t);
						s < r && (r = s, n = o, i = !1), c < r && (r = c, n = o, i = !0);
					});
					let a = l.splice(n, 1)[0];
					if (i) {
						let e = [];
						for (let t = a.length - 3; t >= 0; t -= 3) e.push(a[t], a[t + 1], a[t + 2]);
						a = e;
					}
					let o = c(e, t, a[0], a[1]);
					o ? d.push(...o, ...a) : (u.push(d), d = a.slice());
				}
				return u.push(d), u;
			}, d = (e, t, n = r.F, i = ye) => {
				if (B() <= 0) return;
				for (let t = 0; t < e.length; t += 3) e[t] = Math.min(a - .5, Math.max(.5, e[t])), e[t + 1] = Math.min(o - .5, Math.max(.5, e[t + 1]));
				let s = R.stroke(e, t, i, !1);
				if (ee(s, n), n === r.F) for (let e of s) R.cov[e] >= .5 && (be[e] = r.k);
				A({
					tip: "",
					angle: 0,
					roundness: 1,
					blend: "multiply",
					color: Em(n[0], n[1], n[2]),
					size: Math.max(.5, Math.round(2 * t * l * 10) / 10),
					hardness: Math.round(i * 100) / 100,
					opacity: 1,
					scatter: 0,
					sizeJitter: 0,
					spacing: .15
				}, P(e), !1);
			}, f = s(i, () => !0), h = (e) => e.length <= 6 && Math.hypot(e[3] - e[0], e[4] - e[1]) < i * 1.2, v = 0;
			for (let e of f) v && h(e) || (d(e, i), v++);
			if (v && r.px.length > n * n * 4) {
				let e = vh(r.F[0], r.F[1], r.F[2]), t = 0, a = 0, o = 0, c = 0, l = /* @__PURE__ */ new Set();
				for (let n of r.px) S[n] && vh(p[n], m[n], g[n]) < e - .05 && (l.add(n), t += p[n], a += m[n], o += g[n], c++);
				if (c > n * n * 1.5) {
					let e = [
						_h(t / c / Math.max(.001, r.F[0])),
						_h(a / c / Math.max(.001, r.F[1])),
						_h(o / c / Math.max(.001, r.F[2]))
					], n = Math.max(.7, i * .8);
					if (vh(e[0], e[1], e[2]) < .97) for (let t of s(n, (e) => l.has(e))) h(t) || d(t, n, e, .3);
				}
			}
			if (f.length && e >= 1 && e <= 2 && r.px.length > n * n * 10 && vh(r.F[0], r.F[1], r.F[2]) < .9 && U.push({
				zone: r,
				rows: f,
				Rb: i,
				layer: e
			}), t.wet && V < H && r.maxD > n * 1.5 && r.px.length > n * n * 8 && u() < .3 && B() > 2 && (!_ || _.mode === "garder" || _.inside(r.deep))) {
				let e = r.deep % a, t = (r.deep - e) / a, i = Math.min(r.maxD * .7, n * 1.3), s = [
					.32,
					.32,
					.3
				];
				z(R.stroke([
					e,
					t,
					1
				], i, .2, !1), s), A({
					tip: "",
					angle: 0,
					roundness: 1,
					blend: "screen",
					color: Em(s[0], s[1], s[2]),
					size: Math.max(1, Math.round(2 * i * l * 10) / 10),
					hardness: .2,
					opacity: 1
				}, P([
					e,
					t,
					1
				]));
				let c = [], d = u() * Math.PI * 2, f = u() * Math.PI * 2, p = 3 + Math.floor(u() * 3), m = u() * Math.PI * 2, h = Math.PI * (1.3 + .4 * u());
				for (let n = 0; n <= 20; n++) {
					let r = m + n / 20 * h, s = i * (.9 + .06 * Math.sin(2 * r + d) + .035 * Math.sin(p * r + f) + (u() - .5) * .03);
					c.push(Math.min(a - .5, Math.max(.5, e + Math.cos(r) * s)), Math.min(o - .5, Math.max(.5, t + Math.sin(r) * s)), 1);
				}
				let g = te(r.F, .25), _ = Math.max(.5, n * .06);
				ee(R.stroke(c, _, .4, !1), g), A({
					tip: "",
					angle: 0,
					roundness: 1,
					blend: "multiply",
					color: Em(g[0], g[1], g[2]),
					size: Math.max(.5, Math.round(2 * _ * l * 10) / 10),
					hardness: .4,
					opacity: 1
				}, P(c)), V++, ne.n += 2;
			}
		}
		if (M.push({
			radius: Math.round(n * l * 10) / 10,
			strokes: O.length - xe,
			name: t.name
		}), !t.wet && B() > 0) {
			let e = new Float32Array(s);
			for (let t = 0; t < s; t++) if (be[t] >= 0) {
				let n = pe[be[t]].F;
				e[t] = 4 * (1 - vh(n[0], n[1], n[2]));
			}
			let r = uh(e, a, o, .5, Math.max(3, n * 4), _ && _.mode !== "garder" ? (e) => L(e, t) : null), i = Math.max(.45, n * .09), c = O.length;
			for (let e of r) {
				if (B() <= 0) break;
				let t = -1, n = 2;
				for (let r = 0; r < e.length; r += 2) {
					let i = Math.round(e[r]), s = Math.round(e[r + 1]);
					for (let e = -1; e <= 1; e++) for (let r = -1; r <= 1; r++) {
						let c = i + r, l = s + e;
						if (c < 0 || l < 0 || c >= a || l >= o) continue;
						let u = be[l * a + c];
						if (u < 0) continue;
						let d = pe[u].F, f = vh(d[0], d[1], d[2]);
						f < n && (n = f, t = u);
					}
				}
				if (t < 0 || n > .7 || u() < .45) continue;
				let r = te(pe[t].F, .35), s = x * (.15 + .1 * u()), c = [
					e[0],
					e[1],
					1
				], d = 0, f = () => {
					c.length < 6 || B() <= 0 || (ee(R.stroke(c, i, 1, !1), r), A({
						tip: "",
						angle: 0,
						roundness: 1,
						blend: "multiply",
						color: Em(r[0], r[1], r[2]),
						size: Math.max(.3, Math.round(2 * i * l * 100) / 100),
						hardness: 1,
						opacity: 1,
						scatter: 0,
						sizeJitter: 0
					}, P(c)));
				};
				for (let t = 2; t < e.length; t += 2) d += Math.hypot(e[t] - e[t - 2], e[t + 1] - e[t - 1]), c.push(e[t], e[t + 1], 1), d >= s && t < e.length - 2 && (f(), c = [
					e[t],
					e[t + 1],
					1
				], d = 0);
				f();
			}
			re.n += O.length - c;
		}
	}
	ne.n && M.push({
		radius: 0,
		strokes: ne.n,
		name: "fleurs"
	}), M.push({
		radius: 0,
		strokes: re.n,
		name: "bords"
	}), h.next();
	{
		let e = O.length, t = Math.round(3 + 6 * r);
		U.sort((e, t) => t.zone.px.length - e.zone.px.length);
		for (let e of U.slice(0, t)) {
			if (B() <= 0) break;
			let t = te(e.zone.F, .8), n = Math.max(.3, e.Rb * .07), r = e.rows.reduce((e, t) => t.length > e.length ? t : e);
			A({
				tip: "",
				angle: 0,
				roundness: 1,
				blend: "multiply",
				color: Em(t[0], t[1], t[2]),
				size: Math.max(.3, Math.round(2 * n * l * 100) / 100),
				hardness: .5,
				opacity: 1,
				scatter: 5,
				sizeJitter: .7,
				spacing: .9
			}, P(r), !1);
		}
		M.push({
			radius: 0,
			strokes: O.length - e,
			name: "granulation"
		});
	}
	h.next();
	{
		let e = O.length, t = new Float32Array(s);
		for (let e = 0; e < s; e++) t[e] = vh(i.r[e], i.g[e], i.b[e]);
		let n = _ && _.mode !== "garder" ? _.inside : null, c = $({
			w: a,
			h: o,
			r: t,
			g: t,
			b: t
		}, Math.max(.7, x / 600)).r, u = uh(c, a, o, .86 - .1 * r, Math.max(4, x / 100), n);
		u = u.map((e) => ({
			c: e,
			len: e.length
		})).sort((e, t) => t.len - e.len).map((e) => e.c), _ && _.mode === "garder" && (u = xm(_, u, (e) => Math.round(e[1]) * a + Math.round(e[0]), !1, !0)), u = u.slice(0, Math.round(120 + 480 * r));
		let d = Math.max(.45, x / 520) * (1.3 - .5 * r);
		for (let e of u) {
			if (B() <= 0) break;
			let t = 0, n = 0, r = 0, i = 0;
			for (let s = 0; s < e.length; s += 2) {
				let c = -1, l = 2, u = Math.round(e[s]), d = Math.round(e[s + 1]);
				for (let e = -2; e <= 2; e++) for (let t = -2; t <= 2; t++) {
					let n = u + t, r = d + e;
					if (n < 0 || r < 0 || n >= a || r >= o) continue;
					let i = r * a + n;
					if (T[i] < 0) continue;
					let s = vh(C.r[i], C.g[i], C.b[i]);
					s < l && (l = s, c = i);
				}
				c < 0 || (t += _h(C.r[c] / Math.max(.001, T[c])), n += _h(C.g[c] / Math.max(.001, E[c])), r += _h(C.b[c] / Math.max(.001, D[c])), i++);
			}
			if (!i) continue;
			let s = te([
				t / i,
				n / i,
				r / i
			], 1.4);
			if (vh(s[0], s[1], s[2]) > .93) continue;
			e.length === 4 && e.splice(2, 0, (e[0] + e[2]) / 2, (e[1] + e[3]) / 2);
			let c = [], u = e.length / 2;
			for (let t = 0; t < e.length; t += 2) {
				let n = u > 1 ? t / 2 / (u - 1) : .5;
				c.push(e[t], e[t + 1], Math.round((.3 + .7 * Math.sin(Math.PI * n)) * 100) / 100);
			}
			ee(R.stroke(c, d, .8, !0), s), A({
				tip: "",
				angle: 0,
				roundness: 1,
				blend: "multiply",
				color: Em(s[0], s[1], s[2]),
				size: Math.max(.3, Math.round(2 * d * l * 100) / 100),
				hardness: .8,
				opacity: 1,
				scatter: 0,
				sizeJitter: 0,
				spacing: .3,
				pressure: !0
			}, P(c));
		}
		M.push({
			radius: Math.round(d * l * 100) / 100,
			strokes: O.length - e,
			name: "détails"
		});
	}
	{
		let e = O.length, t = new Float32Array(s);
		for (let e = 0; e < s; e++) t[e] = vh(i.r[e], i.g[e], i.b[e]);
		let n = $({
			w: a,
			h: o,
			r: t,
			g: t,
			b: t
		}, .7).r, c = $({
			w: a,
			h: o,
			r: t,
			g: t,
			b: t
		}, Math.max(2, x / 50)).r, u = S(i), d = new Uint8Array(s);
		for (let e = 0; e < s; e++) {
			if (T[e] < 0 || _ && _.mode !== "garder" && !_.inside(e)) continue;
			let t = vh(u.r[e], u.g[e], u.b[e]);
			n[e] > .75 && n[e] - c[e] > .18 && t - vh(T[e], E[e], D[e]) > .1 && (d[e] = 1);
		}
		let f = (x / 22) ** 2, p = [], m = new Uint8Array(s), h = [];
		for (let e = 0; e < s; e++) {
			if (!d[e] || m[e]) continue;
			let t = [];
			for (m[e] = 1, h.push(e); h.length;) {
				let e = h.pop();
				t.push(e);
				let n = e % a, r = (e - n) / a;
				for (let t of [
					n > 0 ? e - 1 : -1,
					n < a - 1 ? e + 1 : -1,
					r > 0 ? e - a : -1,
					r < o - 1 ? e + a : -1
				]) t >= 0 && d[t] && !m[t] && (m[t] = 1, h.push(t));
			}
			if (t.length < 3 || t.length > f) continue;
			let r = 0;
			for (let e of t) r += n[e] - c[e];
			p.push({
				px: t,
				c: r / t.length * Math.sqrt(t.length)
			});
		}
		p.sort((e, t) => t.c - e.c);
		for (let e of p.slice(0, Math.round(20 + 60 * r))) {
			if (B() <= 0) break;
			let t = 0, n = 0, r = 0, i = 0, o = 0;
			for (let s of e.px) {
				let e = s % a;
				t += e, n += (s - e) / a, r += u.r[s], i += u.g[s], o += u.b[s];
			}
			let s = e.px.length;
			t /= s, n /= s;
			let c = 0, d = 0, f = 0;
			for (let r of e.px) {
				let e = r % a, i = (r - e) / a;
				c += (e - t) ** 2, d += (i - n) ** 2, f += (e - t) * (i - n);
			}
			c /= s, d /= s, f /= s;
			let p = c + d, m = Math.sqrt(Math.max(0, (c - d) ** 2 / 4 + f * f)), h = p / 2 + m, g = Math.max(0, p / 2 - m), _ = .5 * Math.atan2(2 * f, c - d), v = Math.max(.6, Math.min(Math.sqrt(3 * g) * .9, x / 60)), y = Math.min(Math.sqrt(3 * h), v * 3), b = [
				_h(r / s),
				_h(i / s),
				_h(o / s)
			], S = y > v * 1.5 ? [
				t - Math.cos(_) * (y - v),
				n - Math.sin(_) * (y - v),
				.6,
				t,
				n,
				1,
				t + Math.cos(_) * (y - v),
				n + Math.sin(_) * (y - v),
				.6
			] : [
				t,
				n,
				1
			], C = R.stroke(S, v, .6, S.length > 3);
			for (let e of C) {
				if (T[e] < 0) continue;
				let t = R.cov[e];
				T[e] += (b[0] - T[e]) * t, E[e] += (b[1] - E[e]) * t, D[e] += (b[2] - D[e]) * t;
			}
			A({
				tip: "",
				angle: 0,
				roundness: 1,
				blend: "normal",
				color: Em(b[0], b[1], b[2]),
				size: Math.max(.5, Math.round(2 * v * l * 10) / 10),
				hardness: .6,
				opacity: 1,
				scatter: 0,
				sizeJitter: 0,
				spacing: .15,
				pressure: S.length > 3
			}, P(S));
		}
		M.push({
			radius: 0,
			strokes: O.length - e,
			name: "rehauts"
		});
	}
	n.progress?.(1);
	let ie = v ? _.inside : null, ae = (e, t) => {
		let n = new Float32Array(s);
		for (let r = 0; r < s; r++) n[r] = e[r] < 0 ? t : e[r];
		return n;
	}, W = Math.max(.6, c / 200), oe = $({
		w: a,
		h: o,
		r: ae(T, f[0]),
		g: ae(E, f[1]),
		b: ae(D, f[2])
	}, W), { error: se } = Nm($(C, W), oe.r, oe.g, oe.b, ie, !1), { preview: G } = Nm(C, T, E, D, ie, t.preview);
	return {
		width: Math.round(a * l),
		height: Math.round(o * l),
		strokes: O,
		error: se,
		layers: M,
		preview: G,
		subject: _?.coverage
	};
}
// src/addons/sketch/painterly-run.ts
function kh(e, t, n = {}) {
	let r = t.style === "huile" ? Mm(e, t, n) : t.style === "hachures" ? ph(e, t, n) : t.style === "aquarelle" ? Oh(e, t, n) : th(e, t, n);
	return {
		doc: JSON.stringify({
			width: r.width,
			height: r.height,
			strokes: r.strokes
		}),
		width: r.width,
		height: r.height,
		strokes: r.strokes.length,
		layers: r.layers,
		error: r.error,
		...r.subject === void 0 ? {} : { subject: r.subject }
	};
}
// src/addons/sketch/painterly-worker-source.ts
var Ah = "\"use strict\";(()=>{var Ae=[\"garder\",\"simplifier\",\"retirer\"],re=.3333333333333333,Gn=o=>o<0?0:o>1?1:o;function ke(o){let n=o.width*o.height,l=o.data,m=!1;for(let t=0;t<n;t++)if((l[t*4+3]??255)<250){m=!0;break}let h=new Float32Array(n);for(let t=0;t<n;t++)h[t]=m?(l[t*4+3]??255)/255:(.3*l[t*4]+.59*l[t*4+1]+.11*l[t*4+2])/255;return h}function Zn(o,n,l,m){if(m<.3)return o.slice();let h=Math.ceil(m*2.5),t=[],r=0;for(let u=-h;u<=h;u++){let b=Math.exp(-(u*u)/(2*m*m));t.push(b),r+=b}for(let u=0;u<t.length;u++)t[u]/=r;let e=new Float32Array(n*l),i=new Float32Array(n*l);for(let u=0;u<l;u++)for(let b=0;b<n;b++){let x=0;for(let c=-h;c<=h;c++)x+=o[u*n+Math.min(n-1,Math.max(0,b+c))]*t[c+h];e[u*n+b]=x}for(let u=0;u<l;u++)for(let b=0;b<n;b++){let x=0;for(let c=-h;c<=h;c++)x+=e[Math.min(l-1,Math.max(0,u+c))*n+b]*t[c+h];i[u*n+b]=x}return i}function Fe(o,n,l,m,h){let t=new Float32Array(m*h),r=(e,i)=>{let u=Math.min(n-1,Math.max(0,e*n-.5)),b=Math.min(l-1,Math.max(0,i*l-.5)),x=Math.floor(u),c=Math.floor(b),L=Math.min(n-1,x+1),j=Math.min(l-1,c+1),X=u-x,ht=b-c,p=o[c*n+x]*(1-X)+o[c*n+L]*X,Y=o[j*n+x]*(1-X)+o[j*n+L]*X;return p*(1-ht)+Y*ht};for(let e=0;e<h;e++)for(let i=0;i<m;i++){let u=0;for(let[b,x]of[[.25,.25],[.75,.25],[.25,.75],[.75,.75]])u+=r((i+b)/m,(e+x)/h);t[e*m+i]=u/4}return t}function oe(o,n,l,m=!1){let h=new Float32Array(n*l);for(let e=0;e<n*l;e++)h[e]=o[e]>=.5!==m?1e6:0;let t=1,r=Math.SQRT2;for(let e=0;e<l;e++)for(let i=0;i<n;i++){let u=e*n+i;h[u]&&(i>0&&(h[u]=Math.min(h[u],h[u-1]+t)),e>0&&(h[u]=Math.min(h[u],h[u-n]+t),i>0&&(h[u]=Math.min(h[u],h[u-n-1]+r)),i<n-1&&(h[u]=Math.min(h[u],h[u-n+1]+r))))}for(let e=l-1;e>=0;e--)for(let i=n-1;i>=0;i--){let u=e*n+i;h[u]&&(i<n-1&&(h[u]=Math.min(h[u],h[u+1]+t)),e<l-1&&(h[u]=Math.min(h[u],h[u+n]+t),i<n-1&&(h[u]=Math.min(h[u],h[u+n+1]+r)),i>0&&(h[u]=Math.min(h[u],h[u+n-1]+r))))}for(let e=0;e<n*l;e++)h[e]&&(h[e]=Math.min(h[e],1e5)-.5);return h}function Fn(o,n,l){let m=o.mask;if(!m||!(m.width>0)||!(m.height>0)||!m.data||m.data.length<m.width*m.height*4)return null;let h=o.backgroundMode&&Ae.includes(o.backgroundMode)?o.backgroundMode:\"garder\",t=Math.max(0,Math.min(8,Number.isFinite(o.feather)?Number(o.feather):1.5)),r=Zn(Fe(ke(m),m.width,m.height,n,l),n,l,t*.6),e=0;for(let c=0;c<n*l;c++)r[c]>=.5&&e++;if(!e)return null;let i=oe(r,n,l),u=(c,L)=>Math.min(l-1,Math.max(0,Math.round(L)))*n+Math.min(n-1,Math.max(0,Math.round(c))),b=(c,L)=>i[u(c,L)]+.5+t*.5,x=(c,L)=>{if(L<=0)return null;if(c.length===3){if(!(i[u(c[0],c[1])]>0))return null;let k=L*(.2+.8*c[2]),N=b(c[0],c[1]);return N>=k?{pts:c,scale:1}:N<.5?null:{pts:c,scale:N/k}}let j=[0,-1],X=-1,ht=[],p=c.length/3;for(let k=0;k<=p;k++){let N=-1;if(k<p&&i[u(c[k*3],c[k*3+1])]>0&&(N=(b(c[k*3],c[k*3+1])/L-.2)/.8),ht[k]=N,N>=.05){X<0&&(X=k);continue}X>=0&&k-X>j[1]-j[0]+1&&(j=[X,k-1]),X=-1}if(j[1]<j[0]){let k=Math.floor(p/2);return x([c[k*3],c[k*3+1],1],L)}let Y=[];for(let k=j[0];k<=j[1];k++)Y.push(c[k*3],c[k*3+1],Math.round(Math.min(c[k*3+2],Gn(ht[k]))*100)/100);return{pts:Y,scale:1}};return{mode:h,w:n,h:l,m:r,din:i,feather:t,coverage:e/(n*l),fit:x,inside:c=>r[c]>=.5,at:(c,L)=>r[u(c,L)]>=.5}}function In(o,n,l){let{w:m,h}=o,t=m*h,r=oe(n.m,m,h,!0),e=1.5+n.feather,i=new Float32Array(t);for(let p=0;p<t;p++)i[p]=Gn((r[p]-e)/2);let u=Zn(i,m,h,l),b=p=>{let Y=new Float32Array(t);for(let D=0;D<t;D++)Y[D]=p[D]*i[D];let k=Zn(Y,m,h,l),N=new Float32Array(t),Z=new Float32Array(t);for(let D=0;D<t;D++){Z[D]=u[D]>.001?k[D]/u[D]:p[D];let W=Gn((n.m[D]-.5)/.4),it=W*W*(3-2*W);N[D]=it*p[D]+(1-it)*Z[D]}return[N,Z]},[x,c]=b(o.r),[L,j]=b(o.g),[X,ht]=b(o.b);return{im:{...o,r:x,g:L,b:X},bg:{...o,r:c,g:j,b:ht}}}function gn(o,n,l,m,h,t){if(o.mode===\"retirer\")return n.filter(u=>o.inside(l(u)));if(m)return n;if(o.mode===\"simplifier\"&&h)return n.filter(u=>o.inside(l(u)));if(t){let u=n.filter(c=>o.inside(l(c))).length,b=n.filter(c=>!o.inside(l(c))).sort((c,L)=>t(L)-t(c)),x=new Set(b.slice(0,Math.floor(re*u)+2));return n.filter(c=>o.inside(l(c))||x.has(c))}let r=[],e=0,i=0;for(let u of n){if(o.inside(l(u))){e++,r.push(u);continue}i+1>re*e+2||(i++,r.push(u))}return r}function vn(o,n,l){let{w:m,h,din:t}=o,r=m*h,e=new Float32Array(r),i=[],u=.7,b=[n/22,n/44,n/90,Math.max(.9,n/220)];for(let x of b){let c=Math.max(1,Math.round(x*.9));for(let L=0;L<h;L+=c)for(let j=0;j<m;j+=c){let X=-1;for(let H=L;H<Math.min(h,L+c);H++)for(let mt=j;mt<Math.min(m,j+c);mt++){let U=H*m+mt;!(t[U]>0)||e[U]>=.92||(X<0||e[U]<e[X]-1e-6||Math.abs(e[U]-e[X])<=1e-6&&t[U]>t[X])&&(X=U)}if(X<0)continue;let ht=j+(Math.min(m,j+c)-j-1)/2,p=L+(Math.min(h,L+c)-L-1)/2,Y=Math.round(p)*m+Math.round(ht);(!(t[Y]>0)||e[Y]>=.92)&&(ht=X%m,p=Math.floor(X/m));let k=o.fit([ht,p,1],x);if(!k)continue;let N=x*k.scale;if(N<.6)continue;let Z=Math.round(p)*m+Math.round(ht);i.push({x:ht,y:p,R:N,hard:u,color:l(Z,N)});let D=Math.max(0,Math.floor(ht-N)),W=Math.min(m-1,Math.ceil(ht+N)),it=Math.max(0,Math.floor(p-N)),_=Math.min(h-1,Math.ceil(p+N));for(let H=it;H<=_;H++)for(let mt=D;mt<=W;mt++){let U=Math.hypot(mt-ht,H-p)/N,yt=U<=u?1:U>=1?0:(1-U)/(1-u),wt=H*m+mt;e[wt]=e[wt]+(1-e[wt])*yt}}}return i}function Rn(o){let n=o>>>0||1;return()=>(n^=n<<13,n>>>=0,n^=n>>17,n^=n<<5,n>>>=0,n/4294967296)}function Ln(o,n){let l=Math.min(1,n/Math.max(o.width,o.height)),m=Math.max(2,Math.round(o.width*l)),h=Math.max(2,Math.round(o.height*l)),t=new Float32Array(m*h),r=new Float32Array(m*h),e=new Float32Array(m*h),i=new Float32Array(m*h),u=o.data;for(let b=0;b<o.height;b++){let x=Math.min(h-1,Math.floor(b*h/o.height));for(let c=0;c<o.width;c++){let L=Math.min(m-1,Math.floor(c*m/o.width)),j=(b*o.width+c)*4,X=x*m+L,ht=(u[j+3]??255)/255;t[X]+=u[j]/255*ht+(1-ht),r[X]+=u[j+1]/255*ht+(1-ht),e[X]+=u[j+2]/255*ht+(1-ht),i[X]++}}for(let b=0;b<m*h;b++){let x=i[b]||1;t[b]/=x,r[b]/=x,e[b]/=x}return{w:m,h,r:t,g:r,b:e}}function Qn(o,n,l,m,h){if(m<.3)return o.slice();let t=Math.ceil(m*2.5),r=[],e=0;for(let b=-t;b<=t;b++){let x=Math.exp(-(b*b)/(2*m*m));r.push(x),e+=x}for(let b=0;b<r.length;b++)r[b]/=e;let i=new Float32Array(n*l),u=new Float32Array(n*l);for(let b=0;b<l;b++)for(let x=0;x<n;x++){h&&x===0&&(b&15)===0&&h(.5*b/l);let c=0;for(let L=-t;L<=t;L++)c+=o[b*n+Math.min(n-1,Math.max(0,x+L))]*r[L+t];i[b*n+x]=c}for(let b=0;b<l;b++)for(let x=0;x<n;x++){h&&x===0&&(b&15)===0&&h(.5+.5*b/l);let c=0;for(let L=-t;L<=t;L++)c+=i[Math.min(l-1,Math.max(0,b+L))*n+x]*r[L+t];u[b*n+x]=c}return u}function Gt(o,n,l){let m=h=>l?t=>l((h+t)/3):void 0;return{w:o.w,h:o.h,r:Qn(o.r,o.w,o.h,n,m(0)),g:Qn(o.g,o.w,o.h,n,m(1)),b:Qn(o.b,o.w,o.h,n,m(2))}}var Mn=(o,n,l)=>\"#\"+[o,n,l].map(m=>Math.round(Math.max(0,Math.min(1,m))*255).toString(16).padStart(2,\"0\")).join(\"\"),On={tap:1.3,scan:12,cover:3.8},Ie=2.5,Un=class{constructor(n){this.report=n;this.done=0;this.stageCost=0;this.stageFuture=0;this.last=0;this.from=0}begin(n,l){this.done+=this.stageCost,this.stageCost=n,this.stageFuture=l,this.at(0)}rebase(n,l){this.from=this.last,this.done=0,this.stageCost=n,this.stageFuture=l}at(n){if(!this.report)return;let l=this.done+this.stageCost+this.stageFuture,m=l>0?(this.done+this.stageCost*Math.min(1,Math.max(0,n)))/l:0,h=this.from+(1-this.from)*m;h>this.last&&h<1&&(this.last=h,this.report(h))}},Pn=class extends Un{constructor(l,m){super(l);this.plan=m;this.i=0;this.f=l=>this.at(l);this.rest=m.reduce((h,t)=>h+t,0)}next(){let l=this.plan[this.i++]??0;this.rest=Math.max(0,this.rest-l),this.begin(l,this.rest)}revise(l){this.rebase(l,this.rest)}},Kn=class extends Un{constructor(l,m,h,t,r,e){super(l);this.w=m;this.h=h;this.radii=t;this.steps=r;this.maxStrokes=e;this.frac=1;this.fracAt=-1;this.wps=0;this.wpsR=0;this.plannedNow=0;this.emitCost=null;this.N=m*h,this.budgetLeft=e}blurCost(l){let m=Math.max(.4,this.radii[l]*.5);return this.N*(2*Math.ceil(m*2.5)+1)*On.tap}cells(l){return Math.ceil(this.w/this.steps[l])*Math.ceil(this.h/this.steps[l])}emitGuess(l,m){let h=this.fracAt<0?Math.pow(.65,l):this.frac*Math.pow(.65,l-this.fracAt),t=Math.min(Math.max(1,this.cells(l)*Math.min(1,h)),m),r=this.radii[l],e=this.wps?this.wps:14*this.radii[0]*this.radii[0],i=this.wps?this.fracAt:0,u=this.wps?this.wpsR:this.radii[0],b=e*Math.pow(r/u,1.5)*(i===0&&l>0?Ie:1);return[t*b*On.cover,t]}future(l,m){let h=0,t=this.budgetLeft;if(m===\"emit\")t-=this.plannedNow;else{m===\"blur\"&&(h+=this.N*On.scan);let[r,e]=this.emitGuess(l,t);h+=r,t-=e}for(let r=l+1;r<this.radii.length&&t>0;r++){let[e,i]=this.emitGuess(r,t);h+=this.blurCost(r)+this.N*On.scan+e,t-=i}return h}prepare(l){this.begin(l,this.blurCost(0)+this.future(0,\"blur\"))}stage(l,m,h){this.budgetLeft=this.maxStrokes-h,m===\"blur\"&&(this.emitCost=null),this.begin(m===\"blur\"?this.blurCost(l):m===\"scan\"?this.N*On.scan:this.emitCost??0,this.future(l,m))}scanned(l,m,h){let t=Math.min(m,this.budgetLeft);this.plannedNow=t,this.emitCost=h*On.cover,this.frac=m/this.cells(l),this.fracAt=l,t>0&&(this.wps=h/t,this.wpsR=this.radii[l])}};function ae(o,n={},l={}){l.progress?.(0);let m=Math.max(0,Math.min(1,n.detail??.6)),h=Ln(o,Math.max(32,Math.min(1200,n.maxSide??360))),{w:t,h:r}=h,e=t*r,i=Rn(n.seed??7),u=Math.max(1,Math.min(2e4,n.maxStrokes??12e3)),b=Math.max(.05,Math.min(1,n.opacity??.92)),x=Math.max(0,Math.min(.2,n.jitter??.025)),c=Math.max(0,Math.min(1,n.curvature??.5)),L=Math.max(1,Math.min(40,n.maxLength??10)),j=n.threshold??.09-.06*m,X=Math.max(t,r),ht=Math.max(2,Math.min(9,n.layers??6)),p=X/14,Y=Math.max(.9,2.4-1.6*m),k=[];for(let Ft=0;Ft<ht;Ft++)k.push(p*Math.pow(Y/p,Ft/(ht-1)));let N=k.map(Ft=>Math.max(1,Math.round(Ft))),Z=new Kn(l.progress,t,r,k,N,u);Z.prepare(zn(t,r,{...n,style:\"huile\"}));let D=jn(h,{...n,style:\"huile\"},Ft=>Z.at(Ft)),W=Fn(n,t,r),it=W?.mode===\"retirer\",_=null;W?.mode===\"simplifier\"&&({im:D,bg:_}=In(D,W,X/40));let H=new Float32Array(e),mt=new Float32Array(e),U=new Float32Array(e),yt=0,wt=0,Jt=0;for(let Ft=0;Ft<e;Ft++)yt+=D.r[Ft],wt+=D.g[Ft],Jt+=D.b[Ft];yt/=e,wt/=e,Jt/=e;let Dt=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(n.background??\"\");Dt&&(yt=parseInt(Dt[1],16)/255,wt=parseInt(Dt[2],16)/255,Jt=parseInt(Dt[3],16)/255),H.fill(yt),mt.fill(wt),U.fill(Jt),it&&(H.fill(-1),mt.fill(-1),U.fill(-1));let vt=(n.frame??1e3)/X,pt=[],qt=[],Ct={},en=(Ft,Pt)=>{let gt={};for(let[Vt,Ot]of Object.entries(Ft))Ct[Vt]!==Ot&&(gt[Vt]=Ot);Ct={...Ct,...Ft},gt.pts=Pt,pt.push(gt)},$t={reset:!0,tool:\"paint\",blend:\"normal\",tip:\"\",angle:0,angleFollow:!1,angleJitter:0,scatter:0,roundness:1,spacing:.15,pressure:!0,sizeJitter:0,tremble:0};if(W&&it){let Ft=Gt(D,Math.max(.5,X/120)),Pt=!0;for(let gt of vn(W,X,Vt=>[Ft.r[Vt],Ft.g[Vt],Ft.b[Vt]])){let[Vt,Ot,Wt]=gt.color,Qt=Math.max(0,Math.floor(gt.x-gt.R)),tn=Math.min(t-1,Math.ceil(gt.x+gt.R)),on=Math.max(0,Math.floor(gt.y-gt.R)),_t=Math.min(r-1,Math.ceil(gt.y+gt.R));for(let rn=on;rn<=_t;rn++)for(let Ht=Qt;Ht<=tn;Ht++){let nt=Math.hypot(Ht-gt.x,rn-gt.y)/gt.R,J=nt<=gt.hard?1:nt>=1?0:(1-nt)/(1-gt.hard),ot=rn*t+Ht;H[ot]+=(Vt-H[ot])*J,mt[ot]+=(Ot-mt[ot])*J,U[ot]+=(Wt-U[ot])*J}en({...Pt?$t:{},color:Mn(Vt,Ot,Wt),size:Math.max(1,Math.round(2*gt.R*vt)),hardness:gt.hard,opacity:1},[Math.round(gt.x*vt),Math.round(gt.y*vt),1]),Pt=!1}}else{let Ft=X/6,Pt=!0;for(let gt=Ft*.6;gt<r+Ft*.6;gt+=Ft*1.2)en({...Pt?$t:{},color:Mn(yt,wt,Jt),size:Math.round(2*Ft*vt),hardness:.5,opacity:1},[Math.round(-Ft*.3*vt),Math.round(gt*vt),1,Math.round((t+Ft*.3)*vt),Math.round(gt*vt),1]),Pt=!1}let ln=(Ft,Pt,gt,Vt,Ot,Wt,Qt,tn)=>{let on=Ft.length/3;for(let _t=Ot;_t<=Qt;_t++)for(let rn=Vt;rn<=Wt;rn++){let Ht=0;for(let nt=0;nt<on;nt++){let J=Ft[nt*3],ot=Ft[nt*3+1],O=Ft[nt*3+2],tt=nt+1<on?Ft[nt*3+3]:J,ut=nt+1<on?Ft[nt*3+4]:ot,Q=nt+1<on?Ft[nt*3+5]:O,ft=tt-J,Et=ut-ot,Tt=ft*ft+Et*Et,st=Tt>0?((rn-J)*ft+(_t-ot)*Et)/Tt:0;st=Math.max(0,Math.min(1,st));let kt=J+ft*st,Rt=ot+Et*st,St=O+(Q-O)*st,Zt=Pt*(.2+.8*St),S=Math.hypot(rn-kt,_t-Rt)/Math.max(.5,Zt),E=S<=gt?1:S>=1?0:1-(S-gt)/(1-gt);if(E>Ht&&(Ht=E),Ht>=1)break}Ht>0&&tn(_t*t+rn,Ht)}};for(let Ft=0;Ft<k.length&&pt.length<u;Ft++){let Pt=k[Ft];Z.stage(Ft,\"blur\",pt.length);let gt=Gt(D,Math.max(.4,Pt*.5),O=>Z.at(O));Z.stage(Ft,\"scan\",pt.length);let Vt=new Float32Array(e);for(let O=0;O<e;O++)Vt[O]=.3*gt.r[O]+.59*gt.g[O]+.11*gt.b[O];let Ot=(O,tt)=>Math.min(r-1,Math.max(0,Math.round(tt)))*t+Math.min(t-1,Math.max(0,Math.round(O))),Wt=(O,tt)=>{let ut=Math.min(t-2,Math.max(1,Math.round(O))),Q=Math.min(r-2,Math.max(1,Math.round(tt))),ft=(st,kt)=>Vt[kt*t+st],Et=ft(ut+1,Q-1)+2*ft(ut+1,Q)+ft(ut+1,Q+1)-(ft(ut-1,Q-1)+2*ft(ut-1,Q)+ft(ut-1,Q+1)),Tt=ft(ut-1,Q+1)+2*ft(ut,Q+1)+ft(ut+1,Q+1)-(ft(ut-1,Q-1)+2*ft(ut,Q-1)+ft(ut+1,Q-1));return[Et,Tt]},Qt=(O,tt,ut,Q)=>Math.hypot(gt.r[O]-tt,gt.g[O]-ut,gt.b[O]-Q),tn=N[Ft],on=Math.max(.15,Math.min(.85,.25+.6*(Ft/Math.max(1,k.length-1)))),_t=[];for(let O=0;O<r;O+=tn)for(let tt=0;tt<t;tt+=tn){tt===0&&(O&7)===0&&Z.at(O/r);let ut=0,Q=0,ft=-1,Et=0;for(let E=O;E<Math.min(r,O+tn);E++)for(let ct=tt;ct<Math.min(t,tt+tn);ct++){let dt=E*t+ct;if(it&&!W.inside(dt))continue;let s=Qt(dt,H[dt],mt[dt],U[dt]);ut+=s,Q++,s>ft&&(ft=s,Et=dt)}if(!Q||ut/Q<=j)continue;let Tt=Et%t,st=Math.floor(Et/t),kt=Ot(Tt,st),Rt=[gt.r[kt],gt.g[kt],gt.b[kt]],St=[Tt,st,.65],Zt=0,S=0;for(let E=1;E<=L;E++){let ct=Ot(Tt,st);if(E>1&&Qt(ct,H[ct],mt[ct],U[ct])<Qt(ct,Rt[0],Rt[1],Rt[2]))break;let[dt,s]=Wt(Tt,st),f=Math.hypot(dt,s);if(f<1e-4)break;let A=-s/f,M=dt/f;if(Zt*A+S*M<0&&(A=-A,M=-M),E>1){A=c*Zt+(1-c)*A,M=c*S+(1-c)*M;let C=Math.hypot(A,M)||1;A/=C,M/=C}let y=Tt+Pt*A,F=st+Pt*M;if(y<0||F<0||y>t-1||F>r-1)break;let g=Ot(y,F);if(Qt(g,Rt[0],Rt[1],Rt[2])>.18+.1*(1-m))break;Tt=y,st=F,Zt=A,S=M,St.push(Tt,st,1)}if(St[St.length-1]=St.length>3?.55:.8,x>0){let E=(i()-.5)*2*x;Rt[0]+=E+(i()-.5)*x,Rt[1]+=E+(i()-.5)*x,Rt[2]+=E+(i()-.5)*x}_t.push({pts:St,color:Rt,seed:Et,R:Pt,hard:on,err:ut/Q})}for(let O=_t.length-1;O>0;O--){let tt=Math.floor(i()*(O+1));[_t[O],_t[tt]]=[_t[tt],_t[O]]}W&&(_t=gn(W,_t,O=>O.seed,Ft<2,Pt<X/40,O=>O.err).flatMap(O=>{if(!W.inside(O.seed)){if(!_)return[O];let ut=O.seed,Q=_,ft=[Q.r[ut]+O.color[0]-gt.r[ut],Q.g[ut]+O.color[1]-gt.g[ut],Q.b[ut]+O.color[2]-gt.b[ut]];return[{...O,color:ft,hard:Math.max(.1,O.hard*.5)}]}if(W.mode===\"garder\")return[O];let tt=W.fit(O.pts,Pt);return tt?[{...O,pts:tt.pts,R:Pt*tt.scale}]:[]}));let rn=Math.min(_t.length,u-pt.length),Ht=new Int32Array(rn*4),nt=0;for(let O=0;O<rn;O++){let tt=_t[O],ut=1/0,Q=1/0,ft=-1/0,Et=-1/0;for(let St=0;St<tt.pts.length;St+=3)ut=Math.min(ut,tt.pts[St]),Q=Math.min(Q,tt.pts[St+1]),ft=Math.max(ft,tt.pts[St]),Et=Math.max(Et,tt.pts[St+1]);let Tt=Math.max(0,Math.floor(ut-tt.R)),st=Math.max(0,Math.floor(Q-tt.R)),kt=Math.min(t-1,Math.ceil(ft+tt.R)),Rt=Math.min(r-1,Math.ceil(Et+tt.R));Ht.set([Tt,st,kt,Rt],O*4),nt+=(kt-Tt+1)*(Rt-st+1)*(tt.pts.length/3)}Z.scanned(Ft,_t.length,nt),Z.stage(Ft,\"emit\",pt.length);let J=0,ot=0;for(let O of _t){if(pt.length>=u)break;let tt=Ht[J*4],ut=Ht[J*4+1],Q=Ht[J*4+2],ft=Ht[J*4+3];(J&15)===0&&Z.at(ot/(nt||1)),ot+=(Q-tt+1)*(ft-ut+1)*(O.pts.length/3);let[Et,Tt,st]=O.color;ln(O.pts,O.R,O.hard,tt,ut,Q,ft,(Rt,St)=>{let Zt=St*b;H[Rt]+=(Et-H[Rt])*Zt,mt[Rt]+=(Tt-mt[Rt])*Zt,U[Rt]+=(st-U[Rt])*Zt});let kt=[];for(let Rt=0;Rt<O.pts.length;Rt+=3)kt.push(Math.round(O.pts[Rt]*vt),Math.round(O.pts[Rt+1]*vt),Math.round(O.pts[Rt+2]*100)/100);en({color:Mn(Et,Tt,st),size:Math.max(1,Math.round(2*O.R*vt)),hardness:Math.round(O.hard*100)/100,opacity:b},kt),J++}qt.push({radius:Math.round(Pt*vt*10)/10,strokes:J})}l.progress?.(1);let{error:hn,preview:Kt}=wn(D,H,mt,U,it?W.inside:null,n.preview);return{width:Math.round(t*vt),height:Math.round(r*vt),strokes:pt,error:hn,layers:qt,preview:Kt,subject:W?.coverage}}function wn(o,n,l,m,h,t){let r=o.w*o.h,e=0,i=0;for(let b=0;b<r;b++)h&&!h(b)||(e+=Math.hypot(o.r[b]-n[b],o.g[b]-l[b],o.b[b]-m[b]),i++);let u;if(t){let b=new Uint8ClampedArray(r*4);for(let x=0;x<r;x++)b[x*4]=n[x]*255,b[x*4+1]=l[x]*255,b[x*4+2]=m[x]*255,b[x*4+3]=h&&!h(x)?0:255;u={width:o.w,height:o.h,data:b}}return{error:(h?e/Math.max(1,i):e/r)/Math.sqrt(3),preview:u}}var ve=[\"auto\",\"aucun\",\"median\",\"bilateral\",\"kuwahara\",\"kuwahara-aniso\",\"trame-aniso\",\"aplats\"],Wn=(o,n,l)=>.299*o+.587*n+.114*l,se=o=>o<0?0:o>1?1:o;function Pe(o,n,l){let{w:m,h}=o;n=Math.max(1,Math.round(n));let t=new Float32Array((2*n+1)*(2*n+1)),r=(e,i)=>{let u=new Float32Array(m*h);for(let b=0;b<h;b++)for(let x=0;x<m;x++){l&&x===0&&(b&7)===0&&l((i+b/h)/3);let c=0,L=Math.max(0,b-n),j=Math.min(h-1,b+n),X=Math.max(0,x-n),ht=Math.min(m-1,x+n);for(let p=L;p<=j;p++){let Y=p*m;for(let k=X;k<=ht;k++)t[c++]=e[Y+k]}u[b*m+x]=ze(t,c,c>>1)}return u};return{w:m,h,r:r(o.r,0),g:r(o.g,1),b:r(o.b,2)}}function ze(o,n,l){let m=0,h=n-1;for(;h>m;){let t=o[m+h>>1],r=m,e=h;for(;r<=e;){for(;o[r]<t;)r++;for(;o[e]>t;)e--;if(r<=e){let i=o[r];o[r]=o[e],o[e]=i,r++,e--}}if(l<=e)h=e;else if(l>=r)m=r;else return o[l]}return o[l]}function je(o,n,l,m){let{w:h,h:t}=o,r=Math.max(1,Math.ceil(2*n)),e=new Float32Array((2*r+1)*(2*r+1));for(let p=-r;p<=r;p++)for(let Y=-r;Y<=r;Y++)e[(p+r)*(2*r+1)+Y+r]=Math.exp(-(Y*Y+p*p)/(2*n*n));let i=1/(2*l*l),u=1024,b=new Float32Array(u+1);for(let p=0;p<=u;p++)b[p]=Math.exp(-(3*p/u)*i);let x=new Float32Array(h*t),c=new Float32Array(h*t),L=new Float32Array(h*t),{r:j,g:X,b:ht}=o;for(let p=0;p<t;p++)for(let Y=0;Y<h;Y++){m&&Y===0&&(p&7)===0&&m(p/t);let k=p*h+Y,N=j[k],Z=X[k],D=ht[k],W=0,it=0,_=0,H=0,mt=Math.max(0,p-r),U=Math.min(t-1,p+r),yt=Math.max(0,Y-r),wt=Math.min(h-1,Y+r);for(let Jt=mt;Jt<=U;Jt++){let Dt=Jt*h,vt=(Jt-p+r)*(2*r+1)-Y+r;for(let pt=yt;pt<=wt;pt++){let qt=Dt+pt,Ct=j[qt]-N,en=X[qt]-Z,$t=ht[qt]-D,ln=Ct*Ct+en*en+$t*$t,hn=e[vt+pt]*b[Math.min(u,ln*u/3|0)];W+=j[qt]*hn,it+=X[qt]*hn,_+=ht[qt]*hn,H+=hn}}x[k]=W/H,c[k]=it/H,L[k]=_/H}return{w:h,h:t,r:x,g:c,b:L}}function Se(o,n,l){let{w:m,h}=o;n=Math.max(1,Math.round(n));let t=m+1,r=[new Float64Array(t*(h+1)),new Float64Array(t*(h+1)),new Float64Array(t*(h+1))],e=new Float64Array(t*(h+1)),i=[o.r,o.g,o.b];for(let x=0;x<h;x++){let c=0,L=0,j=0,X=0;for(let ht=0;ht<m;ht++){let p=x*m+ht,Y=i[0][p],k=i[1][p],N=i[2][p];c+=Y,L+=k,j+=N,X+=Y*Y+k*k+N*N;let Z=(x+1)*t+ht+1,D=x*t+ht+1;r[0][Z]=r[0][D]+c,r[1][Z]=r[1][D]+L,r[2][Z]=r[2][D]+j,e[Z]=e[D]+X}}let u=(x,c,L,j,X)=>x[(X+1)*t+j+1]-x[L*t+j+1]-x[(X+1)*t+c]+x[L*t+c],b={w:m,h,r:new Float32Array(m*h),g:new Float32Array(m*h),b:new Float32Array(m*h)};for(let x=0;x<h;x++)for(let c=0;c<m;c++){l&&c===0&&(x&7)===0&&l(x/h);let L=1/0,j=0,X=0,ht=0;for(let Y=0;Y<4;Y++){let k=Math.max(0,Y&1?c:c-n),N=Math.min(m-1,Y&1?c+n:c),Z=Math.max(0,Y&2?x:x-n),D=Math.min(h-1,Y&2?x+n:x),W=(N-k+1)*(D-Z+1),it=u(r[0],k,Z,N,D)/W,_=u(r[1],k,Z,N,D)/W,H=u(r[2],k,Z,N,D)/W,mt=u(e,k,Z,N,D)/W-(it*it+_*_+H*H);mt<L&&(L=mt,j=it,X=_,ht=H)}let p=x*m+c;b.r[p]=j,b.g[p]=X,b.b[p]=ht}return b}function $n(o,n,l=8,m){let{w:h,h:t}=o,r=h*t;n=Math.max(2,n);let e=new Float32Array(r),i=new Float32Array(r),u=new Float32Array(r),b=[o.r,o.g,o.b],x=(_,H,mt)=>_[Math.min(t-1,Math.max(0,mt))*h+Math.min(h-1,Math.max(0,H))];for(let _=0;_<t;_++)for(let H=0;H<h;H++){let mt=0,U=0,yt=0;for(let Jt of b){let Dt=(x(Jt,H+1,_-1)+2*x(Jt,H+1,_)+x(Jt,H+1,_+1)-x(Jt,H-1,_-1)-2*x(Jt,H-1,_)-x(Jt,H-1,_+1))/4,vt=(x(Jt,H-1,_+1)+2*x(Jt,H,_+1)+x(Jt,H+1,_+1)-x(Jt,H-1,_-1)-2*x(Jt,H,_-1)-x(Jt,H+1,_-1))/4;mt+=Dt*Dt,U+=Dt*vt,yt+=vt*vt}let wt=_*h+H;e[wt]=mt,i[wt]=U,u[wt]=yt}let c=Math.max(1,n/3),L=Gt({w:h,h:t,r:e,g:i,b:u},c,m?_=>m(.05*_):void 0),j=8,X=1,ht=.33,p=(ht+Math.cos(Math.PI/j))/Math.sin(Math.PI/j)**2,Y=new Float32Array(j),k=new Float32Array(j);for(let _=0;_<j;_++)Y[_]=Math.cos(2*Math.PI*_/j),k[_]=Math.sin(2*Math.PI*_/j);let N={w:h,h:t,r:new Float32Array(r),g:new Float32Array(r),b:new Float32Array(r)},Z=new Float64Array(j*3),D=new Float64Array(j*3),W=new Float64Array(j),it=Math.ceil(n*(1+X)/X);for(let _=0;_<t;_++)for(let H=0;H<h;H++){m&&H===0&&(_&7)===0&&m(.05+.95*_/t);let mt=_*h+H,U=L.r[mt],yt=L.g[mt],wt=L.b[mt],Jt=Math.sqrt((U-wt)*(U-wt)+4*yt*yt),Dt=(U+wt+Jt)/2,vt=(U+wt-Jt)/2,pt=Dt-U,qt=-yt,Ct=Math.hypot(pt,qt);Ct>1e-12?(pt/=Ct,qt/=Ct):(pt=0,qt=1);let en=Dt+vt>1e-12?(Dt-vt)/(Dt+vt):0,$t=n*(X+en)/X,ln=n*X/(X+en);Z.fill(0),D.fill(0),W.fill(0);let hn=Math.ceil(Math.min(it,Math.sqrt($t*$t*pt*pt+ln*ln*qt*qt))),Kt=Math.ceil(Math.min(it,Math.sqrt($t*$t*qt*qt+ln*ln*pt*pt)));for(let Ot=-Kt;Ot<=Kt;Ot++){let Wt=Math.min(t-1,Math.max(0,_+Ot));for(let Qt=-hn;Qt<=hn;Qt++){let tn=(Qt*pt+Ot*qt)/$t,on=(-Qt*qt+Ot*pt)/ln,_t=tn*tn+on*on;if(_t>1)continue;let rn=Wt*h+Math.min(h-1,Math.max(0,H+Qt)),Ht=o.r[rn],nt=o.g[rn],J=o.b[rn],ot=Math.exp(-3.125*_t);for(let O=0;O<j;O++){let tt=tn*Y[O]+on*k[O],ut=-tn*k[O]+on*Y[O],Q=tt+ht-p*ut*ut;if(Q<=0)continue;let ft=Q*Q*ot;W[O]+=ft,Z[O*3]+=Ht*ft,Z[O*3+1]+=nt*ft,Z[O*3+2]+=J*ft,D[O*3]+=Ht*Ht*ft,D[O*3+1]+=nt*nt*ft,D[O*3+2]+=J*J*ft}}}let Ft=0,Pt=0,gt=0,Vt=0;for(let Ot=0;Ot<j;Ot++){if(W[Ot]<=0)continue;let Wt=Z[Ot*3]/W[Ot],Qt=Z[Ot*3+1]/W[Ot],tn=Z[Ot*3+2]/W[Ot],on=Math.max(0,D[Ot*3]/W[Ot]-Wt*Wt)+Math.max(0,D[Ot*3+1]/W[Ot]-Qt*Qt)+Math.max(0,D[Ot*3+2]/W[Ot]-tn*tn),_t=1/(1+Math.pow(255*Math.sqrt(on),l/2));Ft+=Wt*_t,Pt+=Qt*_t,gt+=tn*_t,Vt+=_t}Vt>0?(N.r[mt]=Ft/Vt,N.g[mt]=Pt/Vt,N.b[mt]=gt/Vt):(N.r[mt]=o.r[mt],N.g[mt]=o.g[mt],N.b[mt]=o.b[mt])}return N}function Re(o,n,l=!1,m){let{w:h,h:t}=o,r=h*t,e=Math.max(1,Math.floor(r/2e4)),i=[];for(let p=0;p<r;p+=e)i.push(p);let u=i.slice().sort((p,Y)=>Wn(o.r[p],o.g[p],o.b[p])-Wn(o.r[Y],o.g[Y],o.b[Y])),b=new Float64Array(n*3);for(let p=0;p<n;p++){let Y=u[Math.min(u.length-1,Math.floor((p+.5)*u.length/n))];b[p*3]=o.r[Y],b[p*3+1]=o.g[Y],b[p*3+2]=o.b[Y]}let x=(p,Y,k)=>{let N=0,Z=1/0;for(let D=0;D<n;D++){let W=(p-b[D*3])**2+(Y-b[D*3+1])**2+(k-b[D*3+2])**2;W<Z&&(Z=W,N=D)}return N};for(let p=0;p<10;p++){let Y=new Float64Array(n*4);for(let k of i){let N=x(o.r[k],o.g[k],o.b[k]);Y[N*4]+=o.r[k],Y[N*4+1]+=o.g[k],Y[N*4+2]+=o.b[k],Y[N*4+3]++}for(let k=0;k<n;k++)if(Y[k*4+3])for(let N=0;N<3;N++)b[k*3+N]=Y[k*4+N]/Y[k*4+3]}let c={w:h,h:t,r:new Float32Array(r),g:new Float32Array(r),b:new Float32Array(r)};if(!l){for(let p=0;p<r;p++){m&&(p&8191)===0&&m(p/r);let Y=x(o.r[p],o.g[p],o.b[p]);c.r[p]=b[Y*3],c.g[p]=b[Y*3+1],c.b[p]=b[Y*3+2]}return c}let L=Float32Array.from(o.r),j=Float32Array.from(o.g),X=Float32Array.from(o.b),ht=(p,Y,k,N,Z,D)=>{if(p<0||p>=h||Y>=t)return;let W=Y*h+p;L[W]+=N*k,j[W]+=Z*k,X[W]+=D*k};for(let p=0;p<t;p++){m&&(p&7)===0&&m(p/t);let Y=(p&1)===0,k=Y?1:-1;for(let N=0;N<h;N++){let Z=Y?N:h-1-N,D=p*h+Z,W=x(L[D],j[D],X[D]);c.r[D]=b[W*3],c.g[D]=b[W*3+1],c.b[D]=b[W*3+2];let it=L[D]-c.r[D],_=j[D]-c.g[D],H=X[D]-c.b[D];ht(Z+k,p,7/16,it,_,H),ht(Z-k,p+1,3/16,it,_,H),ht(Z,p+1,5/16,it,_,H),ht(Z+k,p+1,1/16,it,_,H)}}return c}function Le(o){let n=o.w*o.h,l=new Uint32Array(256);for(let b=0;b<n;b++)l[Math.min(255,Wn(o.r[b],o.g[b],o.b[b])*255|0)]++;let m=0,h=0,t=255;for(let b=0;b<256;b++)if(m+=l[b],m>=n*.01){h=b;break}m=0;for(let b=255;b>=0;b--)if(m+=l[b],m>=n*.01){t=b;break}let r=h/255,e=t/255;if(e-r>.92||e-r<.05)return o;let i=1/(e-r),u=b=>{let x=new Float32Array(n);for(let c=0;c<n;c++)x[c]=se((b[c]-r)*i);return x};return{w:o.w,h:o.h,r:u(o.r),g:u(o.g),b:u(o.b)}}function Oe(o){return o===\"illustration\"||o===\"aquarelle\"?\"kuwahara-aniso\":\"aucun\"}function ce(o,n,l){let m=l.prepare&&ve.includes(l.prepare)?l.prepare:\"auto\",h=m===\"auto\"?Oe(l.style):m,t=se(l.prepareForce??.4),r=Math.max(o,n)/360,e=o*n,i=[],u=L=>({cost:e*(50+1.15*(2*Math.max(1,Math.round(L))+1)**2),run:(j,X)=>Pe(j,L,X)}),b=L=>({cost:e*15,run:(j,X)=>Se(j,L,X)}),x=L=>({cost:e*(160+17.9*Math.max(2,L)**2),run:(j,X)=>$n(j,L,8,X)}),c=(L,j)=>({cost:e*(20+.3*L),run:(X,ht)=>Re(X,L,j,ht)});switch(l.contrast&&i.push({cost:e*3,run:L=>Le(L)}),h){case\"median\":i.push(u(r*(1+2*t)));break;case\"bilateral\":{i.push(u(r));let L=r*(1+3*t),j=Math.max(1,Math.ceil(2*L));i.push({cost:e*(45+.92*(2*j+1)**2),run:(X,ht)=>je(X,L,.05+.12*t,ht)});break}case\"kuwahara\":i.push(b(r*(2+4*t)));break;case\"kuwahara-aniso\":i.push(x(r*(2+4*t)));break;case\"trame-aniso\":i.push(c(Math.round(48-32*t),!0)),i.push(x(r*(3+3*t)));break;case\"aplats\":i.push(b(r*(2+3*t))),i.push(c(Math.round(24-16*t),!!l.dither)),l.dither||i.push(u(r*1.5));break}return i}function zn(o,n,l){return ce(o,n,l).reduce((m,h)=>m+h.cost,0)}function jn(o,n,l){let m=ce(o.w,o.h,n),h=m.reduce((e,i)=>e+i.cost,0),t=o,r=0;for(let e of m){let i=r;t=e.run(t,l?u=>l((i+e.cost*u)/h):void 0),r+=e.cost}return t}var qe=\"#1f1b24\",Ce=\"#f6f2e8\",Ee=\"M0,0 L100,0 L100,100 L0,100 Z\",Te=[[.12,.28],[.45,.58],[.74,.86]],Be=[0,6,3],Sn=12,Xn=o=>o<0?0:o>1?1:o,Vn=(o,n,l)=>.299*o+.587*n+.114*l;function Yn(o){let n=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(o??\"\");return n?[parseInt(n[1],16)/255,parseInt(n[2],16)/255,parseInt(n[3],16)/255]:null}function qn(o,n,l,m){return Gt({w:n,h:l,r:o,g:o,b:o},m).r}function En(o,n,l,m,h,t){let r=n*l,e=new Float32Array(r),i=new Uint8Array(r);for(let k=1;k<l-1;k++)for(let N=1;N<n-1;N++){let Z=(H,mt)=>o[mt*n+H],D=Z(N+1,k-1)+2*Z(N+1,k)+Z(N+1,k+1)-Z(N-1,k-1)-2*Z(N-1,k)-Z(N-1,k+1),W=Z(N-1,k+1)+2*Z(N,k+1)+Z(N+1,k+1)-Z(N-1,k-1)-2*Z(N,k-1)-Z(N+1,k-1),it=k*n+N;e[it]=Math.hypot(D,W);let _=(Math.atan2(W,D)*180/Math.PI+180)%180;i[it]=_<22.5||_>=157.5?0:_<67.5?1:_<112.5?2:3}let u=[[1,0],[1,1],[0,1],[-1,1]],b=new Float32Array(r);for(let k=1;k<l-1;k++)for(let N=1;N<n-1;N++){let Z=k*n+N,D=e[Z];if(!D)continue;let[W,it]=u[i[Z]];D>=e[Z+it*n+W]&&D>e[Z-it*n-W]&&(b[Z]=D)}let x=[];for(let k=0;k<r;k++)b[k]>0&&(!t||t(k))&&x.push(b[k]);if(!x.length)return[];x.sort((k,N)=>k-N);let c=Math.max(.35,x[Math.min(x.length-1,Math.floor(m*x.length))]),L=c*.45,j=new Uint8Array(r),X=[];for(let k=0;k<r;k++)b[k]>=c&&(!t||t(k))&&(j[k]=2,X.push(k));for(;X.length;){let k=X.pop(),N=k%n,Z=(k-N)/n;for(let D=-1;D<=1;D++)for(let W=-1;W<=1;W++){let it=N+W,_=Z+D;if(it<0||_<0||it>=n||_>=l)continue;let H=_*n+it;!j[H]&&b[H]>=L&&(!t||t(H))&&(j[H]=2,X.push(H))}}let ht=k=>{let N=k%n,Z=(k-N)/n,D=[];for(let W=-1;W<=1;W++)for(let it=-1;it<=1;it++){if(!it&&!W)continue;let _=N+it,H=Z+W;_>=0&&H>=0&&_<n&&H<l&&j[H*n+_]===2&&D.push(H*n+_)}return D},p=[],Y=k=>{let N=[k];j[k]=1;let Z=k,D=0,W=0;for(;;){let H=ht(Z);if(!H.length)break;let mt=Z%n,U=(Z-mt)/n,yt=H[0],wt=-1/0;for(let vt of H){let pt=vt%n,qt=(vt-pt)/n,Ct=pt-mt,en=qt-U,$t=(Ct*D+en*W)/Math.hypot(Ct,en)-.01*Math.hypot(Ct,en);$t>wt&&(wt=$t,yt=vt)}let Jt=yt%n,Dt=(yt-Jt)/n;D=Jt-mt,W=Dt-U,j[yt]=1,N.push(yt),Z=yt}if(N.length<2)return;let it=N.map(H=>[H%n,Math.floor(H/n)]),_=0;for(let H=1;H<it.length;H++)_+=Math.hypot(it[H][0]-it[H-1][0],it[H][1]-it[H-1][1]);_<h||p.push(Ne(it,.75).flat())};for(let k=0;k<r;k++)j[k]===2&&ht(k).length<=1&&Y(k);for(let k=0;k<r;k++)j[k]===2&&Y(k);return p}function Ne(o,n){if(o.length<3)return o;let l=new Uint8Array(o.length);l[0]=l[o.length-1]=1;let m=[[0,o.length-1]];for(;m.length;){let[h,t]=m.pop(),[r,e]=o[h],[i,u]=o[t],b=Math.hypot(i-r,u-e)||1,x=0,c=-1;for(let L=h+1;L<t;L++){let j=Math.abs((i-r)*(e-o[L][1])-(r-o[L][0])*(u-e))/b;j>x&&(x=j,c=L)}x>n&&c>0&&(l[c]=1,m.push([h,c],[c,t]))}return o.filter((h,t)=>l[t])}var ie=512;function te(o,n,l){let m=o*l,h=n*l,t=ie*.96,r=Math.max(1,Math.ceil(m/t)),e=Math.max(1,Math.ceil(h/t)),i=m/r,u=h/e,b=Math.min(ie,Math.max(i,u)*1.02),x=Math.min(i,u)*1.02,c=[];for(let L=0;L<e;L++)for(let j=0;j<r;j++)c.push({x:Math.round((j+.5)*i*10)/10,y:Math.round((L+.5)*u*10)/10,size:Math.round(b*10)/10,roundness:Math.round(Math.min(1,x/b)*1e3)/1e3,angle:i<=u?0:90});return c}function le(o,n={},l={}){l.progress?.(0);let m=Xn(n.detail??.6),h=Ln(o,Math.max(48,Math.min(1200,n.maxSide??360))),{w:t,h:r}=h,e=t*r,i=Math.max(t,r),u=(n.frame??1e3)/i,b=Rn(n.seed??7),x=Math.max(1,Math.min(2e4,n.maxStrokes??6e3)),c=n.hatchFollow!==!1,L=Number.isFinite(n.hatchAngle)?Number(n.hatchAngle):45,j=(Math.round(L/15)%Sn+Sn)%Sn,X=n.ink===\"image\",ht=Yn(n.ink)??Yn(qe),p=Yn(n.background)??Yn(Ce),Y=i/(70+90*m),k=Math.max(.45,Y*.24),N=i/(8+8*m),Z=S=>e*(S<.3?.5:1.3*(2*Math.ceil(S*2.5)+1)+1),D=new Pn(l.progress,[zn(t,r,n),3*Z(Y*.5)+10*e,c?3*Z(N*.5)+30*e:e,40*e,40*e,40*e,40*e,25*e,20*e]);D.next();let W=jn(h,n,D.f),it=Fn(n,t,r),_=it?.mode===\"retirer\",H=null;it?.mode===\"simplifier\"&&({im:W,bg:H}=In(W,it,i/40)),D.next();let mt=S=>{let E=new Float32Array(e);for(let F=0;F<e;F++)E[F]=Vn(S.r[F],S.g[F],S.b[F]);let ct=qn(E,t,r,Math.max(.5,Y*.5)),dt=new Uint32Array(256),s=0;for(let F=0;F<e;F++)_&&!it.inside(F)||(dt[Math.min(255,Math.max(0,Math.round(ct[F]*255)))]++,s++);let f=F=>{let g=0;for(let C=0;C<256;C++)if(g+=dt[C],g>=F*s)return C/255;return 1},A=f(.02),M=f(.98);if(M-A<.2){let F=(M+A)/2;A=Math.max(0,F-.1),M=Math.min(1,F+.1)}let y=new Float32Array(e);for(let F=0;F<e;F++)y[F]=Math.pow(1-Xn((ct[F]-A)/(M-A)),1.6);return y},U=mt(W),yt=H?mt(H):null;D.next();let wt=it&&it.mode!==\"garder\"?it.inside:null,Jt=new Float32Array(e);for(let S=0;S<e;S++)Jt[S]=Vn(W.r[S],W.g[S],W.b[S]);let Dt=Math.max(3,Y*1.2),vt=En(qn(Jt,t,r,Math.max(.7,Y*.25)),t,r,.86-.12*m,Dt,wt);it&&it.mode!==\"garder\"&&vt.unshift(...En(it.m,t,r,.3,Dt,null)),D.next();let pt=[],qt=new Int32Array(e).fill(-1),Ct=-2;if(c){let S=new Float32Array(e);for(let z=0;z<e;z++)S[z]=Vn(W.r[z],W.g[z],W.b[z]);let E=qn(S,t,r,Math.max(.7,Y*.4)),ct=new Float32Array(e),dt=new Float32Array(e),s=new Float32Array(e);for(let z=0;z<r;z++)for(let v=0;v<t;v++){let w=Math.max(0,v-1),T=Math.min(t-1,v+1),B=Math.max(0,z-1),d=Math.min(r-1,z+1),P=E[z*t+T]-E[z*t+w],V=E[d*t+v]-E[B*t+v],R=z*t+v;ct[R]=P*P,dt[R]=P*V,s[R]=V*V}let f=qn(ct,t,r,N*.5),A=qn(dt,t,r,N*.5),M=qn(s,t,r,N*.5),y=0;for(let z=0;z<e;z++)y+=f[z]+M[z];y/=e;let F=Math.ceil(t/N),g=Math.ceil(r/N),C=[];for(let z=0;z<g;z++)for(let v=0;v<F;v++)C.push([Math.min(t-1,(v+.5+(b()-.5)*.7)*N),Math.min(r-1,(z+.5+(b()-.5)*.7)*N)]);for(let[z,v]of C){let w=Math.round(v)*t+Math.round(z),T=f[w],B=A[w],d=M[w],P=T+d,V=Math.hypot(T-d,2*B)/(P+1e-9),R=j;if(P>.3*y&&V>.35){let I=-(.5*Math.atan2(2*B,T-d)+Math.PI/2)*180/Math.PI;R=(Math.round(I/15)%Sn+Sn)%Sn}pt.push({a:R,x0:t,y0:r,x1:-1,y1:-1})}for(let z=0;z<r;z++)for(let v=0;v<t;v++){let w=Math.floor(v/N),T=Math.floor(z/N),B=-1,d=1/0;for(let P=Math.max(0,T-1);P<=Math.min(g-1,T+1);P++)for(let V=Math.max(0,w-1);V<=Math.min(F-1,w+1);V++){let R=P*F+V,At=(C[R][0]-v)**2+(C[R][1]-z)**2;At<d&&(d=At,B=R)}qt[z*t+v]=B}}else pt.push({a:j,x0:t,y0:r,x1:-1,y1:-1}),qt.fill(0);if(it&&it.mode!==\"garder\")for(let S=0;S<e;S++)it.inside(S)||(qt[S]=_?-1:Ct);let en=pt.length;it?.mode===\"simplifier\"&&pt.push({a:j,x0:t,y0:r,x1:-1,y1:-1});for(let S=0;S<r;S++)for(let E=0;E<t;E++){let ct=qt[S*t+E];if(ct===-1)continue;ct===Ct&&(ct=en);let dt=pt[ct];E<dt.x0&&(dt.x0=E),E>dt.x1&&(dt.x1=E),S<dt.y0&&(dt.y0=S),S>dt.y1&&(dt.y1=S)}let $t=[];for(let S=0;S<3;S++){$t.push([]);for(let E=0;E<Sn;E++)$t[S].push(b()*Y)}let ln=[],hn=it?.mode===\"garder\";for(let S=0;S<3;S++){D.next();let E=new Map;pt.forEach((ct,dt)=>{if(ct.x1<ct.x0||dt===en&&S===2)return;let s=dt===en,f=(ct.a+Be[S])%Sn,A=f*15*Math.PI/180,M=Math.cos(A),y=-Math.sin(A),F=-y,g=M,C=1/0,z=-1/0,v=1/0,w=-1/0;for(let[d,P]of[[ct.x0,ct.y0],[ct.x1+1,ct.y0],[ct.x0,ct.y1+1],[ct.x1+1,ct.y1+1]]){let V=d*F+P*g,R=d*M+P*y;C=Math.min(C,V),z=Math.max(z,V),v=Math.min(v,R),w=Math.max(w,R)}let T=$t[S][f],B=s?yt:U;for(let d=Math.ceil((C-T)/Y);d<=Math.floor((z-T)/Y);d++){if(s&&d&1)continue;let P=Te[S][d&1],V=d*Y+T,R=!1,At=0,a=f*1e5+d+5e4,I=E.get(a)??[];for(let $=v;$<=w+.5;$+=.75){let at=V*F+$*M,et=V*g+$*y,lt=Math.round(at),zt=Math.round(et),xt=!1;if(lt>=0&&zt>=0&&lt<t&&zt<r){let G=zt*t+lt,rt=qt[G];if(rt===Ct&&(rt=en),rt===dt){let q=P+(hn&&!it.inside(G)?.05:0);xt=B[G]>(R?q-.04:q+.02)}}xt&&!R?(R=!0,At=$):!xt&&R&&(R=!1,I.push([At,$-.75]))}R&&I.push([At,w]),I.length&&E.set(a,I)}});for(let[ct,dt]of E){let s=Math.floor(ct/1e5),f=ct-s*1e5-5e4;dt.sort((M,y)=>M[0]-y[0]);let A=[];for(let M of dt){let y=A[A.length-1];y&&M[0]-y[1]<=Math.max(1.6,Y*.35)?y[1]=Math.max(y[1],M[1]):A.push([M[0],M[1]])}for(let[M,y]of A)y-M>=Math.max(1,Y*.5)&&ln.push({layer:S,a:s,t0:M,t1:y,c:f*Y+$t[S][s]})}}D.next();let Kt=[],Ft=S=>Math.min(t-.5,Math.max(.5,S)),Pt=S=>Math.min(r-.5,Math.max(.5,S)),gt=!!it&&it.mode!==\"garder\";for(let S of ln){let E=S.a*15*Math.PI/180,ct=Math.cos(E),dt=-Math.sin(E),s=-dt,f=ct,A=S.t1-S.t0,M=i*(.1+.1*b()),y=Math.max(1,Math.ceil(A/M));for(let F=0;F<y;F++){let g=S.t0+A*F/y,C=S.t0+A*(F+1)/y,z=(b()-(gt?1:.45))*Y*.5,v=(b()-(gt?1:.45))*Y*.5;if(F>0?g+=Math.abs(z)*.3:g-=z,F<y-1?C-=Math.abs(v)*.3:C+=v,C-g<.8)continue;let w=(b()-.5)*Y*.22,T=(b()-.5)*.042,B=(g+C)/2,d=(C-g)/2,P={x:(S.c+w)*s+B*ct,y:(S.c+w)*f+B*dt},V=ct+s*T,R=dt+f*T,At=Ft(P.x-V*d),a=Pt(P.y-R*d),I=Ft(P.x+V*d),$=Pt(P.y+R*d),at=[At,a,1];if(C-g>4*Y){let et=(b()-.5)*Y*.25;at.push(Ft(P.x+s*et),Pt(P.y+f*et),1)}at.push(I,$,1),Kt.push({layer:S.layer,pts:at,mx:P.x,my:P.y})}}for(let S of vt){let E=i*(.18+.1*b()),ct=[S[0],S[1],1],dt=0;for(let s=2;s<S.length;s+=2)dt+=Math.hypot(S[s]-S[s-2],S[s+1]-S[s-1]),ct.push(S[s],S[s+1],1),dt>=E&&s<S.length-2&&(Kt.push({layer:-1,pts:ct,mx:ct[0],my:ct[1]}),ct=[S[s],S[s+1],1],dt=0);ct.length>=6&&Kt.push({layer:-1,pts:ct,mx:ct[0],my:ct[1]})}let Vt=i/7;Kt.sort((S,E)=>S.layer-E.layer||Math.floor(S.my/Vt)-Math.floor(E.my/Vt)||S.mx-E.mx),D.next();let Ot=new Float32Array(e),Wt=new Float32Array(e),Qt=new Float32Array(e);Ot.fill(p[0]),Wt.fill(p[1]),Qt.fill(p[2]);let tn=[],on={},_t=(S,E)=>{let ct={};for(let[dt,s]of Object.entries(S))on[dt]!==s&&(ct[dt]=s);on={...on,...S},ct.pts=E,tn.push(ct)},rn={reset:!0,tool:\"paint\",blend:\"normal\",angle:0,angleFollow:!1,angleJitter:0,scatter:0,roundness:1,spacing:.15,pressure:!1,sizeJitter:0,tremble:0,flatten:!1},Ht=[],nt=(S,E)=>[Math.round(S*u*10)/10,Math.round(E*u*10)/10,1],J=Mn(p[0],p[1],p[2]);if(it&&_){Ot.fill(-1),Wt.fill(-1),Qt.fill(-1);let S=0;for(let E of vn(it,i,()=>p)){let ct=Math.max(0,Math.floor(E.x-E.R)),dt=Math.min(t-1,Math.ceil(E.x+E.R)),s=Math.max(0,Math.floor(E.y-E.R)),f=Math.min(r-1,Math.ceil(E.y+E.R));for(let A=s;A<=f;A++)for(let M=ct;M<=dt;M++){let y=Math.hypot(M-E.x,A-E.y)/E.R,F=y<=E.hard?1:y>=1?0:(1-y)/(1-E.hard),g=A*t+M;Ot[g]+=(p[0]-Ot[g])*F,Wt[g]+=(p[1]-Wt[g])*F,Qt[g]+=(p[2]-Qt[g])*F}_t({...S?{}:rn,tip:\"\",color:J,size:Math.max(1,Math.round(2*E.R*u)),hardness:E.hard,opacity:1},nt(E.x,E.y)),S++}Ht.push({radius:Math.round(i/22*u),strokes:S,name:\"silhouette\"})}else{let S=te(t,r,u);S.forEach((E,ct)=>_t({...ct?{}:rn,tip:Ee,color:J,size:E.size,roundness:E.roundness,angle:E.angle,hardness:1,opacity:1},[E.x,E.y,1])),Ht.push({radius:Math.round(Math.max(...S.map(E=>E.size))),strokes:S.length,name:\"papier\"})}let ot=new Int32Array(e).fill(-1),O=new Float32Array(e),tt=k*1.15,ut=Kt.slice(0,Math.max(0,x-tn.length)),Q=0,ft=[0,0,0,0],Et=S=>{let E=0,ct=0,dt=0,s=0;for(let f=0;f+3<S.length;f+=3)for(let A of[0,.5,1]){let M=S[f]+(S[f+3]-S[f])*A,y=S[f+1]+(S[f+4]-S[f+1])*A,F=Math.min(r-1,Math.max(0,Math.round(y)))*t+Math.min(t-1,Math.max(0,Math.round(M)));E+=W.r[F],ct+=W.g[F],dt+=W.b[F],s++}return[E/s,ct/s,dt/s]};for(let S of ut){let E=ht;if(X){let[s,f,A]=Et(S.pts),M=(s+f+A)/3,y=S.layer<0?.42:.62-.12*S.layer,F=1.25,g=C=>Math.round(Xn((M+(C-M)*F)*y)*15)/15;E=[g(s),g(f),g(A)]}Q++;let ct=(S.layer<0?tt:k)/2;for(let s=0;s+3<S.pts.length;s+=3){let f=S.pts[s],A=S.pts[s+1],M=S.pts[s+3],y=S.pts[s+4],F=Math.hypot(M-f,y-A),g=Math.max(1,Math.ceil(F/.5));for(let C=0;C<=g;C++){let z=f+(M-f)*C/g,v=A+(y-A)*C/g;for(let w=Math.max(0,Math.floor(v-ct-1));w<=Math.min(r-1,Math.ceil(v+ct+1));w++)for(let T=Math.max(0,Math.floor(z-ct-1));T<=Math.min(t-1,Math.ceil(z+ct+1));T++){let B=Xn(ct+.5-Math.hypot(T-z,w-v));if(B<=0)continue;let d=w*t+T;if(ot[d]!==Q&&(ot[d]=Q,O[d]=0),B<=O[d])continue;let P=(B-O[d])/(1-O[d]+1e-6);if(O[d]=B,Ot[d]<0){Ot[d]=E[0],Wt[d]=E[1],Qt[d]=E[2];continue}Ot[d]+=(E[0]-Ot[d])*P,Wt[d]+=(E[1]-Wt[d])*P,Qt[d]+=(E[2]-Qt[d])*P}}}let dt=[];for(let s=0;s<S.pts.length;s+=3)dt.push(...nt(S.pts[s],S.pts[s+1]));_t({tip:\"\",angle:0,roundness:1,color:Mn(E[0],E[1],E[2]),size:Math.round((S.layer<0?tt:k)*u*100)/100,hardness:1,opacity:1},dt),ft[S.layer+1]++}[\"contours\",\"hachures\",\"contre-hachures\",\"diagonales\"].forEach((S,E)=>Ht.push({radius:Math.round((E?k:tt)*u*100)/100,strokes:ft[E],name:S})),l.progress?.(1);let Tt=_?it.inside:null,st=Math.max(.6,Y*.7),kt=S=>{let E=new Float32Array(e);for(let ct=0;ct<e;ct++)E[ct]=S[ct]<0?p[0]:S[ct];return E},Rt=Gt({w:t,h:r,r:kt(Ot),g:kt(Wt),b:kt(Qt)},st),{error:St}=wn(Gt(W,st),Rt.r,Rt.g,Rt.b,Tt,!1),{preview:Zt}=wn(W,Ot,Wt,Qt,Tt,n.preview);return{width:Math.round(t*u),height:Math.round(r*u),strokes:tn,error:St,layers:Ht,preview:Zt,subject:it?.coverage}}var De=\"#fbf8f1\",Je=\"M0,0 L100,0 L100,100 L0,100 Z\",ne=[{name:\"lavis de fond\",sigma:1/20,radius:1/14,level:.5,wet:!0,structure:!0,fine:!1,band:!0},{name:\"lavis moyen\",sigma:1/48,radius:1/28,level:.55,wet:!0,structure:!0,fine:!1},{name:\"lavis fonc\\xE9\",sigma:1/110,radius:1/60,level:.82,wet:!1,structure:!1,fine:!1},{name:\"accents\",sigma:1/260,radius:1/150,level:1,wet:!1,structure:!1,fine:!0}],ue=(o,n,l,m,h,t)=>{let r=.299*o+.587*n+.114*l,e=.299*m[0]+.587*m[1]+.114*m[2],i=Math.max(Math.abs(o-r-m[0]+e),Math.abs(n-r-m[1]+e),Math.abs(l-r-m[2]+e));return Math.max(Math.abs(r-e)/h,i/t)},un=o=>o<0?0:o>1?1:o,mn=(o,n,l)=>.299*o+.587*n+.114*l;function Ue(o){let n=Math.max(1,o.w>>1),l=Math.max(1,o.h>>1),m={w:n,h:l,r:new Float32Array(n*l),g:new Float32Array(n*l),b:new Float32Array(n*l)};for(let h of[\"r\",\"g\",\"b\"]){let t=o[h],r=m[h];for(let e=0;e<l;e++)for(let i=0;i<n;i++){let u=2*i,b=2*e,x=Math.min(o.w-1,u+1),c=Math.min(o.h-1,b+1);r[e*n+i]=(t[b*o.w+u]+t[b*o.w+x]+t[c*o.w+u]+t[c*o.w+x])/4}}return m}function Xe(o,n,l){let m={w:n,h:l,r:new Float32Array(n*l),g:new Float32Array(n*l),b:new Float32Array(n*l)},h=o.w/n,t=o.h/l;for(let r=0;r<l;r++){let e=Math.min(o.h-1,Math.max(0,(r+.5)*t-.5)),i=Math.floor(e),u=Math.min(o.h-1,i+1),b=e-i;for(let x=0;x<n;x++){let c=Math.min(o.w-1,Math.max(0,(x+.5)*h-.5)),L=Math.floor(c),j=Math.min(o.w-1,L+1),X=c-L;for(let ht of[\"r\",\"g\",\"b\"]){let p=o[ht],Y=p[i*o.w+L]+(p[i*o.w+j]-p[i*o.w+L])*X,k=p[u*o.w+L]+(p[u*o.w+j]-p[u*o.w+L])*X;m[ht][r*n+x]=Y+(k-Y)*b}}}return m}function Ye(o,n,l){if(n.prepare&&n.prepare!==\"auto\")return jn(o,n,l);if(Math.max(o.w,o.h)<160)return o;let m=un(n.prepareForce??.4),h=Math.max(o.w,o.h)/360*(2+4*m)*.5;return Xe($n(Ue(o),h,8,l),o.w,o.h)}var He=(o,n,l)=>{if(l.prepare&&l.prepare!==\"auto\")return zn(o,n,l);let m=Math.max(o,n)/360*(2+4*un(l.prepareForce??.4))*.5;return o*n/4*(160+17.9*Math.max(2,m)**2)+12*o*n};function he(o){let n=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(o??\"\");return n?[parseInt(n[1],16)/255,parseInt(n[2],16)/255,parseInt(n[3],16)/255]:null}var ee=class{constructor(n,l){this.w=n;this.h=l;this.id=0;this.touched=[];this.cov=new Float32Array(n*l),this.mark=new Int32Array(n*l).fill(-1)}stroke(n,l,m,h){let{w:t,h:r}=this,e=++this.id;this.touched=[];let i=n.length/3;for(let u=0;u<i;u++){let b=n[u*3],x=n[u*3+1],c=n[u*3+2],L=u+1>=i;if(!L||i===1){let j=L?b:n[u*3+3],X=L?x:n[u*3+4],ht=L?c:n[u*3+5],p=h?l*(.2+.8*c):l,Y=h?l*(.2+.8*ht):l,k=Math.max(p,Y),N=Math.max(0,Math.floor(Math.min(b,j)-k-1)),Z=Math.min(t-1,Math.ceil(Math.max(b,j)+k+1)),D=Math.max(0,Math.floor(Math.min(x,X)-k-1)),W=Math.min(r-1,Math.ceil(Math.max(x,X)+k+1)),it=j-b,_=X-x,H=it*it+_*_;for(let mt=D;mt<=W;mt++)for(let U=N;U<=Z;U++){let yt=H>0?((U-b)*it+(mt-x)*_)/H:0;yt=yt<0?0:yt>1?1:yt;let wt=Math.max(.5,p+(Y-p)*yt),Jt=Math.hypot(U-b-it*yt,mt-x-_*yt),Dt;if(m>=.999)Dt=un(wt+.5-Jt);else{let pt=Jt/wt;Dt=pt<=m?1:pt>=1?0:(1-pt)/(1-m)}if(Dt<=0)continue;let vt=mt*t+U;this.mark[vt]!==e&&(this.mark[vt]=e,this.cov[vt]=0,this.touched.push(vt)),Dt>this.cov[vt]&&(this.cov[vt]=Dt)}}}return this.touched}};function _e(o,n,l){let m=n*l,h=new Float32Array(m);for(let e=0;e<m;e++){if(o[e]<0){h[e]=0;continue}let i=e%n,u=(e-i)/n,b=o[e],x=i>0&&o[e-1]!==b||i<n-1&&o[e+1]!==b||u>0&&o[e-n]!==b||u<l-1&&o[e+n]!==b;h[e]=x?.5:1e6}let t=Math.SQRT2,r=(e,i,u)=>{o[i]===o[e]&&h[i]+u<h[e]&&(h[e]=h[i]+u)};for(let e=0;e<l;e++)for(let i=0;i<n;i++){let u=e*n+i;o[u]<0||(i>0&&r(u,u-1,1),e>0&&(r(u,u-n,1),i>0&&r(u,u-n-1,t),i<n-1&&r(u,u-n+1,t)))}for(let e=l-1;e>=0;e--)for(let i=n-1;i>=0;i--){let u=e*n+i;o[u]<0||(i<n-1&&r(u,u+1,1),e<l-1&&(r(u,u+n,1),i<n-1&&r(u,u+n+1,t),i>0&&r(u,u+n-1,t)))}return h}function Ge(o,n,l,m,h,t,r){let e=[];for(let c=0;c<h;c++)m[c]&&e.push(c);if(!e.length)return[[1,1,1]];let i=Math.max(1,Math.floor(e.length/6e3)),u=[];for(let c=Math.floor(r()*i);c<e.length;c+=i)u.push(e[c]);u.sort((c,L)=>mn(o[c],n[c],l[c])-mn(o[L],n[L],l[L]));let b=Math.max(1,Math.min(t,u.length)),x=[];for(let c=0;c<b;c++){let L=u[Math.floor((c+.5)/b*u.length)];x.push([o[L],n[L],l[L]])}for(let c=0;c<6;c++){let L=x.map(()=>[0,0,0,0]);for(let j of u){let X=0,ht=1/0;for(let Y=0;Y<b;Y++){let k=(o[j]-x[Y][0])**2+(n[j]-x[Y][1])**2+(l[j]-x[Y][2])**2;k<ht&&(ht=k,X=Y)}let p=L[X];p[0]+=o[j],p[1]+=n[j],p[2]+=l[j],p[3]++}for(let j=0;j<b;j++)L[j][3]&&(x[j]=[L[j][0]/L[j][3],L[j][1]/L[j][3],L[j][2]/L[j][3]])}return x}function me(o,n,l,m,h,t){let r=n*l,e=new Int32Array(r).fill(-1),i=new Float32Array(r).fill(-1),u=new Float32Array(r),b=new Float32Array(r);for(let x=-1;x<m;x++){for(let c=0;c<l;c++){let L=0;for(let j=-h;j<=h;j++)j>=0&&j<n&&o[c*n+j]===x&&L++;for(let j=0;j<n;j++){u[c*n+j]=L;let X=j-h,ht=j+h+1;X>=0&&o[c*n+X]===x&&L--,ht<n&&o[c*n+ht]===x&&L++}}for(let c=0;c<n;c++){let L=0;for(let j=-h;j<=h;j++)j>=0&&j<l&&(L+=u[j*n+c]);for(let j=0;j<l;j++){b[j*n+c]=L;let X=j-h,ht=j+h+1;X>=0&&(L-=u[X*n+c]),ht<l&&(L+=u[ht*n+c])}}for(let c=0;c<r;c++)b[c]>i[c]&&(i[c]=b[c],e[c]=x)}for(let x=0;x<r;x++)t(x)||(e[x]=-1);return e}function fe(o,n={},l={}){l.progress?.(0);let m=un(n.detail??.6),h=Ln(o,Math.max(48,Math.min(1200,n.maxSide??360))),{w:t,h:r}=h,e=t*r,i=Math.max(t,r),u=(n.frame??1e3)/i,b=Rn(n.seed??7),x=Math.max(1,Math.min(2e4,n.maxStrokes??4e3)),c=he(n.background)??he(De),L=nt=>e*(nt<.3?.5:1.3*(2*Math.ceil(nt*2.5)+1)+1),j=[He(t,r,n),L(i/400)+10*e];for(let nt of ne)j.push(L(nt.sigma*i*.6)+12*e,30*e,14*e);j.push(45*e,10*e);let X=new Pn(l.progress,j);X.next();let ht=Ye(h,n,X.f),p=Fn(n,t,r),Y=p?.mode===\"retirer\",k=p?.mode===\"simplifier\",N=null;k&&({im:ht,bg:N}=In(ht,p,i/30));let Z=i;if(Y){let nt=t,J=r,ot=-1,O=-1;for(let tt=0;tt<e;tt++)if(p.inside(tt)){let ut=tt%t,Q=(tt-ut)/t;ut<nt&&(nt=ut),ut>ot&&(ot=ut),Q<J&&(J=Q),Q>O&&(O=Q)}ot>=nt&&(Z=Math.max(i*.3,Math.min(i,Math.max(ot-nt+1,O-J+1)*1.15)))}X.next();let D=nt=>{let J=new Float32Array(e),ot=new Float32Array(e),O=new Float32Array(e);for(let tt=0;tt<e;tt++){let ut=mn(nt.r[tt],nt.g[tt],nt.b[tt]),Q=ut>.001?(1-Math.pow(1-ut,1.25))/ut:1,ft=Et=>un(1-(1-(ut+(Et-ut)*.82)*Q)*.93);J[tt]=ft(nt.r[tt])*c[0],ot[tt]=ft(nt.g[tt])*c[1],O[tt]=ft(nt.b[tt])*c[2]}return{w:t,h:r,r:J,g:ot,b:O}},W=Gt(D(ht),Math.max(.5,Z/400)),it=N?D(N):null,_=new Float32Array(e),H=new Float32Array(e),mt=new Float32Array(e);_.fill(c[0]),H.fill(c[1]),mt.fill(c[2]);let U=[],yt={},wt=(nt,J,ot=!0)=>{let O={};for(let[tt,ut]of Object.entries(nt))yt[tt]!==ut&&(O[tt]=ut);yt={...yt,...nt},ot||(O.curve=!1),O.pts=J,U.push(O)},Jt={reset:!0,tool:\"paint\",blend:\"normal\",angle:0,angleFollow:!1,angleJitter:0,scatter:0,roundness:1,spacing:.15,pressure:!1,sizeJitter:0,tremble:0,flatten:!1},Dt=[],vt=nt=>Math.round(nt*u*10)/10,pt=nt=>{let J=[];for(let ot=0;ot<nt.length;ot+=3)J.push(vt(nt[ot]),vt(nt[ot+1]),Math.round(nt[ot+2]*100)/100);return J},qt=Mn(c[0],c[1],c[2]);if(p&&Y){_.fill(-1),H.fill(-1),mt.fill(-1);let nt=0;for(let J of vn(p,i,()=>c)){let ot=Math.max(0,Math.floor(J.x-J.R)),O=Math.min(t-1,Math.ceil(J.x+J.R)),tt=Math.max(0,Math.floor(J.y-J.R)),ut=Math.min(r-1,Math.ceil(J.y+J.R));for(let Q=tt;Q<=ut;Q++)for(let ft=ot;ft<=O;ft++){let Et=Math.hypot(ft-J.x,Q-J.y)/J.R,Tt=Et<=J.hard?1:Et>=1?0:(1-Et)/(1-J.hard),st=Q*t+ft;if(_[st]<0){Tt>=.5&&(_[st]=c[0],H[st]=c[1],mt[st]=c[2]);continue}_[st]+=(c[0]-_[st])*Tt,H[st]+=(c[1]-H[st])*Tt,mt[st]+=(c[2]-mt[st])*Tt}wt({...nt?{}:Jt,tip:\"\",color:qt,size:Math.max(1,Math.round(2*J.R*u)),hardness:J.hard,opacity:1},pt([J.x,J.y,1])),nt++}Dt.push({radius:Math.round(i/22*u),strokes:nt,name:\"silhouette\"})}else{let nt=te(t,r,u);nt.forEach((J,ot)=>wt({...ot?{}:Jt,tip:Je,color:qt,size:J.size,roundness:J.roundness,angle:J.angle,hardness:1,opacity:1},[J.x,J.y,1])),Dt.push({radius:Math.round(Math.max(...nt.map(J=>J.size))),strokes:nt.length,name:\"papier\"})}let Ct=nt=>!p||p.inside(nt),en=(nt,J)=>p&&(Y||k&&J.fine)?p.inside(nt):!0,$t=new ee(t,r),ln=(nt,J)=>{let ot=$t.cov;for(let O of nt){if(_[O]<0)continue;let tt=ot[O];_[O]*=1-tt*(1-J[0]),H[O]*=1-tt*(1-J[1]),mt[O]*=1-tt*(1-J[2])}},hn=(nt,J)=>{let ot=$t.cov;for(let O of nt){if(_[O]<0)continue;let tt=ot[O];_[O]+=tt*J[0]*(1-_[O]),H[O]+=tt*J[1]*(1-H[O]),mt[O]+=tt*J[2]*(1-mt[O])}},Kt=()=>x-U.length,Ft=(nt,J)=>[Math.pow(nt[0],J),Math.pow(nt[1],J),Math.pow(nt[2],J)],Pt=0,gt=Math.round(2+4*m),Vt=[],Ot={n:0},Wt={n:0};for(let nt=0;nt<ne.length;nt++){let J=ne[nt],ot=Math.max(.8,Z*J.radius*(nt>=3?1.25-.5*m:1));X.next();let O=Gt(W,Math.max(.5,Z*J.sigma),X.f),tt=it&&!J.fine?Gt(it,Math.max(.5,i*J.sigma*1.6)):null,ut=new Float32Array(e),Q=new Float32Array(e),ft=new Float32Array(e),Et=new Float32Array(e),Tt=new Float32Array(e),st=new Float32Array(e),kt=new Uint8Array(e);for(let a=0;a<e;a++){if(_[a]<0||!en(a,J))continue;let I=tt&&!p.inside(a)?tt:O,$=un(I.r[a]/Math.max(.001,_[a])),at=un(I.g[a]/Math.max(.001,H[a])),et=un(I.b[a]/Math.max(.001,mt[a])),lt=Math.max(.001,mn(I.r[a]/c[0],I.g[a]/c[1],I.b[a]/c[2])),zt=Math.max(.001,mn(_[a]/c[0],H[a]/c[1],mt[a]/c[2]));if(zt-lt<.045||zt-Math.max(.001,mn(W.r[a]/c[0],W.g[a]/c[1],W.b[a]/c[2]))<.045)continue;let xt=Math.max(lt,1-J.level);if(zt-xt<.025)continue;let G=un(Math.log(xt/zt)/Math.log(lt/zt));kt[a]=1,ut[a]=Math.pow($,G),Q[a]=Math.pow(at,G),ft[a]=Math.pow(et,G),Et[a]=I.r[a]/c[0],Tt[a]=I.g[a]/c[1],st[a]=I.b[a]/c[2]}X.next();let Rt=Ge(Et,Tt,st,kt,e,Math.round(J.wet?4+2*m:3+3*m),b),St=new Int32Array(e).fill(-1);for(let a=0;a<e;a++)if(kt[a]){let I=0,$=1/0;for(let at=0;at<Rt.length;at++){let et=(Et[a]-Rt[at][0])**2+(Tt[a]-Rt[at][1])**2+(st[a]-Rt[at][2])**2;et<$&&($=et,I=at)}St[a]=I}if(St=me(St,t,r,Rt.length,Math.max(1,Math.round(ot*.9)),a=>kt[a]===1),J.band){let a=[];for(let q=0;q<r;q++){let K=0,bt=0,It=0,Bt=0;for(let Xt=0;Xt<t;Xt++){let Ut=q*t+Xt;kt[Ut]&&(K+=Et[Ut],bt+=Tt[Ut],It+=st[Ut],Bt++)}a.push(Bt>t*.05?[K/Bt,bt/Bt,It/Bt]:null)}let I=new Int32Array(r),$=0,at=[0,0,0],et=0,lt=0;for(let q=0;q<r;q++){let K=a[q];K&&et&&q-lt>=ot*1.2&&Math.max(Math.abs(K[0]-at[0]/et),Math.abs(K[1]-at[1]/et),Math.abs(K[2]-at[2]/et))>.035&&($++,at=[0,0,0],et=0,lt=q),K&&(at[0]+=K[0],at[1]+=K[1],at[2]+=K[2],et++),I[q]=$}$++;let zt=Array.from({length:$},()=>[[],[],[]]);for(let q=0;q<e;q++)if(kt[q]){let K=I[(q-q%t)/t];zt[K][0].push(ut[q]),zt[K][1].push(Q[q]),zt[K][2].push(ft[q])}let xt=Array.from({length:$},()=>[[],[],[]]);for(let q=0;q<e;q++)if(kt[q]){let K=I[(q-q%t)/t];xt[K][0].push(Et[q]),xt[K][1].push(Tt[q]),xt[K][2].push(st[q])}let G=xt.map(q=>q[0].length?q.map(K=>(K.sort((bt,It)=>bt-It),K[Math.floor(.5*K.length)])):[1,1,1]),rt=zt.map(q=>q[0].length?q.map(K=>(K.sort((bt,It)=>bt-It),K[Math.min(K.length-1,Math.floor(.8*K.length))])):[1,1,1]);St=new Int32Array(e).fill(-1);for(let q=0;q<e;q++){if(!kt[q])continue;let K=rt[I[(q-q%t)/t]];if(Math.max(ut[q]-K[0],Q[q]-K[1],ft[q]-K[2])>.07)continue;let bt=G[I[(q-q%t)/t]];ue(Et[q],Tt[q],st[q],bt,.18,.05)>1||(St[q]=I[(q-q%t)/t])}St=me(St,t,r,$,Math.max(1,Math.round(ot*.8)),q=>{if(!kt[q])return!1;let K=rt[I[(q-q%t)/t]],bt=G[I[(q-q%t)/t]];return Math.max(ut[q]-K[0],Q[q]-K[1],ft[q]-K[2])<=.1&&ue(Et[q],Tt[q],st[q],bt,.22,.06)<=1})}let Zt=[],S=Math.max(4,ot*ot*(J.wet?1.5:2.5)),E=new Int32Array(e).fill(-1),ct=[];for(let a=0;a<e;a++){if(St[a]<0||E[a]>=0)continue;let I=Zt.length,$={k:I,px:[],F:[0,0,0],deep:a,maxD:0,need:0,x0:t,y0:r,x1:-1,y1:-1},at=St[a],et=Ct(a);for(E[a]=I,ct.push(a);ct.length;){let lt=ct.pop();$.px.push(lt);let zt=lt%t,xt=(lt-zt)/t;for(let G of[zt>0?lt-1:-1,zt<t-1?lt+1:-1,xt>0?lt-t:-1,xt<r-1?lt+t:-1])G<0||St[G]!==at||E[G]>=0||p&&p.mode!==\"garder\"&&Ct(G)!==et||(E[G]=I,ct.push(G))}Zt.push($)}let dt=Zt.length,s=new Float64Array(dt*4);for(let a=0;a<e;a++){let I=E[a];I<0||!kt[a]||(s[I*4]+=Et[a],s[I*4+1]+=Tt[a],s[I*4+2]+=st[a],s[I*4+3]++)}let f=new Float64Array(dt);Zt.forEach((a,I)=>{f[I]=a.px.length});let A=new Int32Array(dt);for(let a=0;a<dt;a++)A[a]=a;let M=a=>{for(;A[a]!==a;)A[a]=A[A[a]],a=A[a];return a},y=new Map;for(let a=0;a<r;a++)for(let I=0;I<t;I++){let $=a*t+I,at=E[$];if(!(at<0))for(let et of[I<t-1?$+1:-1,a<r-1?$+t:-1]){let lt=et<0?-1:E[et];if(lt<0||lt===at)continue;let zt=Math.min(at,lt),xt=Math.max(at,lt);y.set(zt*dt+xt,(y.get(zt*dt+xt)??0)+1)}}let F=(a,I)=>{let $=Math.max(1,s[a*4+3]),at=Math.max(1,s[I*4+3]),et=0;for(let lt=0;lt<3;lt++)et=Math.max(et,Math.abs(s[a*4+lt]/$-s[I*4+lt]/at));return et},g=J.wet?.08:.06,C=[...y.keys()].map(a=>{let I=Math.floor(a/dt),$=a%dt;return{a0:I,b0:$,d:F(I,$)}}).sort((a,I)=>a.d-I.d),z=(a,I)=>{A[I]=a,f[a]+=f[I];for(let $=0;$<4;$++)s[a*4+$]+=s[I*4+$]};for(let a of[0,1])for(let I of C){let $=M(I.a0),at=M(I.b0);if($===at)continue;let et=Math.min(f[$],f[at])<S;(a===0?J.band||F($,at)>=g:!et||F($,at)>=g*2.5)||(f[$]>=f[at]?z($,at):z(at,$))}let v=[],w=new Int32Array(dt).fill(-1);for(let a=0;a<e;a++){if(E[a]<0){St[a]=-1;continue}let I=M(E[a]);if(f[I]<S){St[a]=-1;continue}w[I]<0&&(w[I]=v.length,v.push({k:v.length,px:[],F:[0,0,0],deep:a,maxD:0,need:0,x0:t,y0:r,x1:-1,y1:-1})),St[a]=w[I],v[w[I]].px.push(a)}let T=_e(St,t,r),B=v,d=(a,I)=>(a.sort(($,at)=>$-at),a[Math.min(a.length-1,Math.floor(I*a.length))]);for(let a of B){let I=[],$=[],at=[],et=0;for(let rt of a.px){kt[rt]&&(I.push(ut[rt]),$.push(Q[rt]),at.push(ft[rt]),et+=1-mn(ut[rt],Q[rt],ft[rt])),T[rt]>a.maxD&&(a.maxD=T[rt],a.deep=rt);let q=rt%t,K=(rt-q)/t;q<a.x0&&(a.x0=q),q>a.x1&&(a.x1=q),K<a.y0&&(a.y0=K),K>a.y1&&(a.y1=K)}let lt=J.band?.8:.68,zt=I.length?[d(I,lt),d($,lt),d(at,lt)]:[1,1,1],xt=mn(zt[0],zt[1],zt[2]),G=J.wet?.85:.95;a.F=[un(xt+(zt[0]-xt)*G),un(xt+(zt[1]-xt)*G),un(xt+(zt[2]-xt)*G)],a.need=et}p&&(B=gn(p,B,a=>a.deep,J.structure,J.fine,a=>a.need));let P=Z/6;B.sort((a,I)=>Math.floor(a.y0/P)-Math.floor(I.y0/P)||a.x0-I.x0),X.next();let V=J.wet?.55+.1*nt:1,R=new Int32Array(e).fill(-1),At=U.length;for(let a of B){if(Kt()<=0)break;if(a.maxD<ot*(J.wet?.5:.25)||a.px.length>30*a.maxD*a.maxD&&a.maxD<ot)continue;let I=J.wet?Math.max(.7,Math.min(ot*.7,a.maxD*.55)):Math.max(.7,Math.min(ot*.6,a.maxD*.45)),$=(G,rt)=>{let q=G*(V<1?1-.5*(1-V):.9),K=Math.max(1,G*(V<1?.5:.6)),bt=[];for(let Xt=a.y0+Math.min(K*.5,(a.y1-a.y0)/2)+(b()-.5)*K*.3;Xt<=a.y1+.01;Xt+=K){let Ut=Math.min(a.y1,Math.max(a.y0,Math.round(Xt))),Nt=[],Mt=-1;for(let jt=a.x0;jt<=a.x1+1;jt++){let Lt=Ut*t+jt,Yt=jt<=a.x1&&St[Lt]===a.k&&T[Lt]>=q&&rt(Lt);Yt&&Mt<0?Mt=jt:!Yt&&Mt>=0&&(Nt.push([Mt,jt-1,!1]),Mt=-1)}Nt.length&&bt.push({y:Ut,runs:Nt})}let It=[],Bt=(Xt,Ut)=>{let Nt=Math.round(Ut)*t+Math.round(Xt);return St[Nt]===a.k&&T[Nt]>=q*.5};for(let Xt=0;Xt<bt.length;Xt++)for(let Ut of bt[Xt].runs){if(Ut[2])continue;Ut[2]=!0;let Nt=[],Mt=()=>(b()-.5)*G*.3,jt=1,Lt=Ut,Yt=bt[Xt].y;Nt.push(Lt[0]+Math.abs(Mt())*.5,Yt+Mt()*.5,1,Lt[1]-Math.abs(Mt())*.5,Yt+Mt()*.5,1),Nt[3]<Nt[0]&&(Nt[3]=Nt[0]);for(let nn=Xt+1;nn<bt.length&&!(bt[nn].y-Yt>G*1.6);nn++){let an=jt>0?Lt[1]:Lt[0],fn=null,sn=1/0,bn=0;for(let cn of bt[nn].runs)if(!(cn[2]||cn[1]<Lt[0]-G*.5||cn[0]>Lt[1]+G*.5))for(let pn of[0,1]){let kn=Math.abs(cn[pn]-an);kn<sn&&(sn=kn,fn=cn,bn=pn)}if(!fn||sn>G*1.5)break;let dn=fn[bn],xn=bt[nn].y,An=!0;for(let cn=1;cn<4&&An;cn++)An=Bt(an+(dn-an)*cn/4,Yt+(xn-Yt)*cn/4);if(!An)break;fn[2]=!0,jt=bn===0?1:-1,Lt=fn,Yt=xn;let Bn=jt>0?Lt[0]:Lt[1],Nn=jt>0?Lt[1]:Lt[0];Nt.push(Bn,Yt+Mt()*.5,1,Nn+(jt>0?-1:1)*Math.abs(Mt())*.5,Yt+Mt()*.5,1)}It.push(Nt)}return at(It,G)},at=(G,rt)=>{if(G.length<2)return G;let q=a.x1-a.x0+1,K=a.y1-a.y0+1,bt=(Mt,jt)=>{let Lt=jt*t+Mt;return St[Lt]===a.k&&T[Lt]>=rt*.5},It=new Int32Array(q*K),Bt=(Mt,jt,Lt,Yt)=>{let nn=Math.round(Mt),an=Math.round(jt),fn=Math.round(Lt),sn=Math.round(Yt);if(nn<a.x0||nn>a.x1||an<a.y0||an>a.y1||fn<a.x0||fn>a.x1||sn<a.y0||sn>a.y1)return null;It.fill(-1);let bn=(an-a.y0)*q+(nn-a.x0),dn=(sn-a.y0)*q+(fn-a.x0);It[bn]=bn;let xn=[bn];for(let cn=0;cn<xn.length;cn++){let pn=xn[cn];if(pn===dn)break;let kn=pn%q,pe=(pn-kn)/q;for(let[ge,we]of[[1,0],[-1,0],[0,1],[0,-1]]){let Dn=kn+ge,Jn=pe+we;if(Dn<0||Jn<0||Dn>=q||Jn>=K)continue;let _n=Jn*q+Dn;It[_n]>=0||!bt(Dn+a.x0,Jn+a.y0)||(It[_n]=pn,xn.push(_n))}}if(It[dn]<0)return null;let An=[];for(let cn=dn;An.push(cn),cn!==bn;cn=It[cn]);An.reverse();let Bn=[],Nn=Math.max(1,Math.round(rt*.7));for(let cn=Nn;cn<An.length-1;cn+=Nn){let pn=An[cn],kn=pn%q;Bn.push(kn+a.x0,(pn-kn)/q+a.y0,1)}return Bn},Xt=G.slice(1),Ut=[],Nt=G[0].slice();for(;Xt.length;){let Mt=Nt[Nt.length-3],jt=Nt[Nt.length-2],Lt=-1,Yt=1/0,nn=!1;Xt.forEach((sn,bn)=>{let dn=Math.hypot(sn[0]-Mt,sn[1]-jt),xn=Math.hypot(sn[sn.length-3]-Mt,sn[sn.length-2]-jt);dn<Yt&&(Yt=dn,Lt=bn,nn=!1),xn<Yt&&(Yt=xn,Lt=bn,nn=!0)});let an=Xt.splice(Lt,1)[0];if(nn){let sn=[];for(let bn=an.length-3;bn>=0;bn-=3)sn.push(an[bn],an[bn+1],an[bn+2]);an=sn}let fn=Bt(Mt,jt,an[0],an[1]);fn?Nt.push(...fn,...an):(Ut.push(Nt),Nt=an.slice())}return Ut.push(Nt),Ut},et=(G,rt,q=a.F,K=V)=>{if(Kt()<=0)return;for(let It=0;It<G.length;It+=3)G[It]=Math.min(t-.5,Math.max(.5,G[It])),G[It+1]=Math.min(r-.5,Math.max(.5,G[It+1]));let bt=$t.stroke(G,rt,K,!1);if(ln(bt,q),q===a.F)for(let It of bt)$t.cov[It]>=.5&&(R[It]=a.k);wt({tip:\"\",angle:0,roundness:1,blend:\"multiply\",color:Mn(q[0],q[1],q[2]),size:Math.max(.5,Math.round(2*rt*u*10)/10),hardness:Math.round(K*100)/100,opacity:1,scatter:0,sizeJitter:0,spacing:.15},pt(G),!1)},lt=$(I,()=>!0),zt=G=>G.length<=6&&Math.hypot(G[3]-G[0],G[4]-G[1])<I*1.2,xt=0;for(let G of lt)(!xt||!zt(G))&&(et(G,I),xt++);if(xt&&a.px.length>ot*ot*4){let G=mn(a.F[0],a.F[1],a.F[2]),rt=0,q=0,K=0,bt=0,It=new Set;for(let Bt of a.px)kt[Bt]&&mn(ut[Bt],Q[Bt],ft[Bt])<G-.05&&(It.add(Bt),rt+=ut[Bt],q+=Q[Bt],K+=ft[Bt],bt++);if(bt>ot*ot*1.5){let Bt=[un(rt/bt/Math.max(.001,a.F[0])),un(q/bt/Math.max(.001,a.F[1])),un(K/bt/Math.max(.001,a.F[2]))],Xt=Math.max(.7,I*.8);if(mn(Bt[0],Bt[1],Bt[2])<.97)for(let Ut of $(Xt,Nt=>It.has(Nt)))zt(Ut)||et(Ut,Xt,Bt,.3)}}if(lt.length&&nt>=1&&nt<=2&&a.px.length>ot*ot*10&&mn(a.F[0],a.F[1],a.F[2])<.9&&Vt.push({zone:a,rows:lt,Rb:I,layer:nt}),J.wet&&Pt<gt&&a.maxD>ot*1.5&&a.px.length>ot*ot*8&&b()<.3&&Kt()>2&&(!p||p.mode===\"garder\"||p.inside(a.deep))){let G=a.deep%t,rt=(a.deep-G)/t,q=Math.min(a.maxD*.7,ot*1.3),K=[.32,.32,.3];hn($t.stroke([G,rt,1],q,.2,!1),K),wt({tip:\"\",angle:0,roundness:1,blend:\"screen\",color:Mn(K[0],K[1],K[2]),size:Math.max(1,Math.round(2*q*u*10)/10),hardness:.2,opacity:1},pt([G,rt,1]));let bt=[],It=b()*Math.PI*2,Bt=b()*Math.PI*2,Xt=3+Math.floor(b()*3),Ut=b()*Math.PI*2,Nt=Math.PI*(1.3+.4*b());for(let Lt=0;Lt<=20;Lt++){let Yt=Ut+Lt/20*Nt,nn=q*(.9+.06*Math.sin(2*Yt+It)+.035*Math.sin(Xt*Yt+Bt)+(b()-.5)*.03);bt.push(Math.min(t-.5,Math.max(.5,G+Math.cos(Yt)*nn)),Math.min(r-.5,Math.max(.5,rt+Math.sin(Yt)*nn)),1)}let Mt=Ft(a.F,.25),jt=Math.max(.5,ot*.06);ln($t.stroke(bt,jt,.4,!1),Mt),wt({tip:\"\",angle:0,roundness:1,blend:\"multiply\",color:Mn(Mt[0],Mt[1],Mt[2]),size:Math.max(.5,Math.round(2*jt*u*10)/10),hardness:.4,opacity:1},pt(bt)),Pt++,Ot.n+=2}}if(Dt.push({radius:Math.round(ot*u*10)/10,strokes:U.length-At,name:J.name}),!J.wet&&Kt()>0){let a=new Float32Array(e);for(let et=0;et<e;et++)if(R[et]>=0){let lt=v[R[et]].F;a[et]=4*(1-mn(lt[0],lt[1],lt[2]))}let I=En(a,t,r,.5,Math.max(3,ot*4),p&&p.mode!==\"garder\"?et=>en(et,J):null),$=Math.max(.45,ot*.09),at=U.length;for(let et of I){if(Kt()<=0)break;let lt=-1,zt=2;for(let bt=0;bt<et.length;bt+=2){let It=Math.round(et[bt]),Bt=Math.round(et[bt+1]);for(let Xt=-1;Xt<=1;Xt++)for(let Ut=-1;Ut<=1;Ut++){let Nt=It+Ut,Mt=Bt+Xt;if(Nt<0||Mt<0||Nt>=t||Mt>=r)continue;let jt=R[Mt*t+Nt];if(jt<0)continue;let Lt=v[jt].F,Yt=mn(Lt[0],Lt[1],Lt[2]);Yt<zt&&(zt=Yt,lt=jt)}}if(lt<0||zt>.7||b()<.45)continue;let xt=Ft(v[lt].F,.35),G=Z*(.15+.1*b()),rt=[et[0],et[1],1],q=0,K=()=>{rt.length<6||Kt()<=0||(ln($t.stroke(rt,$,1,!1),xt),wt({tip:\"\",angle:0,roundness:1,blend:\"multiply\",color:Mn(xt[0],xt[1],xt[2]),size:Math.max(.3,Math.round(2*$*u*100)/100),hardness:1,opacity:1,scatter:0,sizeJitter:0},pt(rt)))};for(let bt=2;bt<et.length;bt+=2)q+=Math.hypot(et[bt]-et[bt-2],et[bt+1]-et[bt-1]),rt.push(et[bt],et[bt+1],1),q>=G&&bt<et.length-2&&(K(),rt=[et[bt],et[bt+1],1],q=0);K()}Wt.n+=U.length-at}}Ot.n&&Dt.push({radius:0,strokes:Ot.n,name:\"fleurs\"}),Dt.push({radius:0,strokes:Wt.n,name:\"bords\"}),X.next();{let nt=U.length,J=Math.round(3+6*m);Vt.sort((ot,O)=>O.zone.px.length-ot.zone.px.length);for(let ot of Vt.slice(0,J)){if(Kt()<=0)break;let O=Ft(ot.zone.F,.8),tt=Math.max(.3,ot.Rb*.07),ut=ot.rows.reduce((Q,ft)=>ft.length>Q.length?ft:Q);wt({tip:\"\",angle:0,roundness:1,blend:\"multiply\",color:Mn(O[0],O[1],O[2]),size:Math.max(.3,Math.round(2*tt*u*100)/100),hardness:.5,opacity:1,scatter:5,sizeJitter:.7,spacing:.9},pt(ut),!1)}Dt.push({radius:0,strokes:U.length-nt,name:\"granulation\"})}X.next();{let nt=U.length,J=new Float32Array(e);for(let Q=0;Q<e;Q++)J[Q]=mn(h.r[Q],h.g[Q],h.b[Q]);let ot=p&&p.mode!==\"garder\"?p.inside:null,O=Gt({w:t,h:r,r:J,g:J,b:J},Math.max(.7,Z/600)).r,tt=En(O,t,r,.86-.1*m,Math.max(4,Z/100),ot);tt=tt.map(Q=>({c:Q,len:Q.length})).sort((Q,ft)=>ft.len-Q.len).map(Q=>Q.c),p&&p.mode===\"garder\"&&(tt=gn(p,tt,Q=>Math.round(Q[1])*t+Math.round(Q[0]),!1,!0)),tt=tt.slice(0,Math.round(120+480*m));let ut=Math.max(.45,Z/520)*(1.3-.5*m);for(let Q of tt){if(Kt()<=0)break;let ft=0,Et=0,Tt=0,st=0;for(let Zt=0;Zt<Q.length;Zt+=2){let S=-1,E=2,ct=Math.round(Q[Zt]),dt=Math.round(Q[Zt+1]);for(let s=-2;s<=2;s++)for(let f=-2;f<=2;f++){let A=ct+f,M=dt+s;if(A<0||M<0||A>=t||M>=r)continue;let y=M*t+A;if(_[y]<0)continue;let F=mn(W.r[y],W.g[y],W.b[y]);F<E&&(E=F,S=y)}S<0||(ft+=un(W.r[S]/Math.max(.001,_[S])),Et+=un(W.g[S]/Math.max(.001,H[S])),Tt+=un(W.b[S]/Math.max(.001,mt[S])),st++)}if(!st)continue;let kt=Ft([ft/st,Et/st,Tt/st],1.4);if(mn(kt[0],kt[1],kt[2])>.93)continue;Q.length===4&&Q.splice(2,0,(Q[0]+Q[2])/2,(Q[1]+Q[3])/2);let Rt=[],St=Q.length/2;for(let Zt=0;Zt<Q.length;Zt+=2){let S=St>1?Zt/2/(St-1):.5;Rt.push(Q[Zt],Q[Zt+1],Math.round((.3+.7*Math.sin(Math.PI*S))*100)/100)}ln($t.stroke(Rt,ut,.8,!0),kt),wt({tip:\"\",angle:0,roundness:1,blend:\"multiply\",color:Mn(kt[0],kt[1],kt[2]),size:Math.max(.3,Math.round(2*ut*u*100)/100),hardness:.8,opacity:1,scatter:0,sizeJitter:0,spacing:.3,pressure:!0},pt(Rt))}Dt.push({radius:Math.round(ut*u*100)/100,strokes:U.length-nt,name:\"d\\xE9tails\"})}{let nt=U.length,J=new Float32Array(e);for(let st=0;st<e;st++)J[st]=mn(h.r[st],h.g[st],h.b[st]);let ot=Gt({w:t,h:r,r:J,g:J,b:J},.7).r,O=Gt({w:t,h:r,r:J,g:J,b:J},Math.max(2,Z/50)).r,tt=D(h),ut=new Uint8Array(e);for(let st=0;st<e;st++){if(_[st]<0||p&&p.mode!==\"garder\"&&!p.inside(st))continue;let kt=mn(tt.r[st],tt.g[st],tt.b[st]);ot[st]>.75&&ot[st]-O[st]>.18&&kt-mn(_[st],H[st],mt[st])>.1&&(ut[st]=1)}let Q=(Z/22)**2,ft=[],Et=new Uint8Array(e),Tt=[];for(let st=0;st<e;st++){if(!ut[st]||Et[st])continue;let kt=[];for(Et[st]=1,Tt.push(st);Tt.length;){let St=Tt.pop();kt.push(St);let Zt=St%t,S=(St-Zt)/t;for(let E of[Zt>0?St-1:-1,Zt<t-1?St+1:-1,S>0?St-t:-1,S<r-1?St+t:-1])E>=0&&ut[E]&&!Et[E]&&(Et[E]=1,Tt.push(E))}if(kt.length<3||kt.length>Q)continue;let Rt=0;for(let St of kt)Rt+=ot[St]-O[St];ft.push({px:kt,c:Rt/kt.length*Math.sqrt(kt.length)})}ft.sort((st,kt)=>kt.c-st.c);for(let st of ft.slice(0,Math.round(20+60*m))){if(Kt()<=0)break;let kt=0,Rt=0,St=0,Zt=0,S=0;for(let B of st.px){let d=B%t;kt+=d,Rt+=(B-d)/t,St+=tt.r[B],Zt+=tt.g[B],S+=tt.b[B]}let E=st.px.length;kt/=E,Rt/=E;let ct=0,dt=0,s=0;for(let B of st.px){let d=B%t,P=(B-d)/t;ct+=(d-kt)**2,dt+=(P-Rt)**2,s+=(d-kt)*(P-Rt)}ct/=E,dt/=E,s/=E;let f=ct+dt,A=Math.sqrt(Math.max(0,(ct-dt)**2/4+s*s)),M=f/2+A,y=Math.max(0,f/2-A),F=.5*Math.atan2(2*s,ct-dt),C=Math.max(.6,Math.min(Math.sqrt(3*y)*.9,Z/60)),z=Math.min(Math.sqrt(3*M),C*3),v=[un(St/E),un(Zt/E),un(S/E)],w=z>C*1.5?[kt-Math.cos(F)*(z-C),Rt-Math.sin(F)*(z-C),.6,kt,Rt,1,kt+Math.cos(F)*(z-C),Rt+Math.sin(F)*(z-C),.6]:[kt,Rt,1],T=$t.stroke(w,C,.6,w.length>3);for(let B of T){if(_[B]<0)continue;let d=$t.cov[B];_[B]+=(v[0]-_[B])*d,H[B]+=(v[1]-H[B])*d,mt[B]+=(v[2]-mt[B])*d}wt({tip:\"\",angle:0,roundness:1,blend:\"normal\",color:Mn(v[0],v[1],v[2]),size:Math.max(.5,Math.round(2*C*u*10)/10),hardness:.6,opacity:1,scatter:0,sizeJitter:0,spacing:.15,pressure:w.length>3},pt(w))}Dt.push({radius:0,strokes:U.length-nt,name:\"rehauts\"})}l.progress?.(1);let Qt=Y?p.inside:null,tn=(nt,J)=>{let ot=new Float32Array(e);for(let O=0;O<e;O++)ot[O]=nt[O]<0?J:nt[O];return ot},on=Math.max(.6,i/200),_t=Gt({w:t,h:r,r:tn(_,c[0]),g:tn(H,c[1]),b:tn(mt,c[2])},on),{error:rn}=wn(Gt(W,on),_t.r,_t.g,_t.b,Qt,!1),{preview:Ht}=wn(W,_,H,mt,Qt,n.preview);return{width:Math.round(t*u),height:Math.round(r*u),strokes:U,error:rn,layers:Dt,preview:Ht,subject:p?.coverage}}var Tn=\"M0,0 L100,0 L100,100 L0,100 Z\",Ze=\"M10,30 L35,5 L70,12 L95,40 L88,75 L60,95 L25,88 L5,62 Z\",be={realiste:5e3,illustration:3e3,huile:12e3,hachures:6e3,aquarelle:4e3},Me=Math.cos(-.4),de=Math.sin(-.4),Cn=(o,n,l)=>.3*o+.59*n+.11*l,yn=o=>o<0?0:o>1?1:o;function xe(o,n={},l={}){let m=yn(n.detail??.6);l.progress?.(0);let h=Ln(o,Math.max(48,Math.min(1200,n.maxSide??360))),{w:t,h:r}=h,e=t*r,i=Math.max(t,r),u=Rn(n.seed??7),b=Math.max(1,Math.min(2e4,n.maxStrokes??(n.style===\"realiste\"?be.realiste:be.illustration))),x=(n.frame??1e3)/i,c=n.style===\"realiste\",L=n.optimizeMs??(c?4e3:0),j=Math.min(b,4e3),X=s=>Math.max(1,Math.round(j*s)),ht=[i/8,i/13,i/21],p=s=>ht.slice(0,s).reduce((f,A)=>f+Math.ceil(t/(A*.7))*Math.ceil(r/(A*.7)),0),Y=p(3)<=b/3?3:p(2)<=b/3?2:1,k={grid:ht.slice(0,Y),shadows:[i/30,i/50],lights:[i/34,i/56],details:[i/34,i/55,i/90,i/150,i/250].map(s=>Math.max(.8,s))},N={masses:[i/13,i/22,i/36,...m>.5?[i/56]:[]],shadows:[i/18,i/34,i/60],lights:[i/22,i/42,i/75],color:i/40,texture:Math.max(1.2,i/110),details:[i/90,i/150].map(s=>Math.max(.9,s*(1.4-.6*m))),contour:Math.max(.55,i/520)},Z=[],D=s=>e*(s<.3?.5:1.3*(2*Math.ceil(s*2.5)+1)+1),W=s=>Math.ceil(t/s)*Math.ceil(r/s),it=(s,f,A)=>{Z.push(D(s),D(Math.max(.5,f*.5))+4*e,D(Math.max(1,f))+16*e,6*e+A)};Z.push(zn(t,r,n)),Z.push(D(.7)+8*e,D(1.5),D(Math.max(1.5,i/200))+6*e),Z.push(D(i/40),D(i/30)+6*e,D(i/60)+2*e);let _=(()=>{let s=Math.max(1,Math.round(t/(Math.min(t,r)/12))),f=Math.max(1,Math.round(r/(Math.min(t,r)/12)));return{nx:s,ny:f,tw:t/s,th:r/f}})();Z.push(D(Math.min(_.tw,_.th)*.35)+_.nx*_.ny*(1.1*_.th)**2*3);let H=3.6,mt=107*i*i*(i/1e3);if(c){for(let s of k.grid)it(Math.max(.4,s*.45),Math.max(1,s*.8),.6*W(Math.max(1,Math.round(s*.7)))*(2*s)**2*2.2);for(let s of[...k.shadows,...k.lights,...k.details])it(Math.max(.4,s*.45),Math.max(1,s*.8),0);L>0&&Z.push(Math.min(L*1e5,3*Math.min(b,2e3)*1.1*i*i))}else{let s=(M,y,F)=>Math.min(M,y)*F*H,f=[.04,.07,.1,.12];N.masses.forEach((M,y)=>it(M*.55,M*.8,s(X(f[y]),.25*W(Math.max(2,Math.round(M))),.18*i*i)));let A=(M,y)=>M.forEach((F,g)=>it(F*.5,F*.7,s(X(y[g]),.05*W(Math.max(2,Math.round(F))),40*F*F)));A(N.shadows,[.06,.08,.08]),A(N.lights,[.04,.06,.06]),it(N.color*.5,N.color,7*i*i*H),Z.push(D(1.2)+2*e,D(3),D(.8),D(1)+4*e,D(2)+16*e,6*e+3*i*i*H);for(let M of N.details)it(Math.max(.4,M*.5),Math.max(1,M),4.5*i*i*H);Z.push(D(.8)+e*(13+.5*Math.log2(e)),mt*H),Z.push(D(3)+3*e)}let U=new Pn(l.progress,Z);U.next();let yt=jn(h,n,U.f),wt=Fn(n,t,r),Jt=wt?.mode===\"retirer\",Dt=null;wt?.mode===\"simplifier\"&&({im:yt,bg:Dt}=In(yt,wt,i/40));let vt=new Float32Array(e),pt=new Float32Array(e),qt=new Float32Array(e),Ct=new Float32Array(e);for(let s=0;s<e;s++)Ct[s]=Cn(yt.r[s],yt.g[s],yt.b[s]);let en=(()=>{U.next();let s=Gt({w:t,h:r,r:Ct,g:Ct,b:Ct},.7,U.f).r,f=new Float32Array(e);for(let A=1;A<r-1;A++)for(let M=1;M<t-1;M++){let y=A*t+M;f[y]=Math.min(1,Math.hypot(s[y+1]-s[y-1],s[y+t]-s[y-t])/.12)}return U.next(),Gt({w:t,h:r,r:f,g:f,b:f},1.5,U.f).r})(),$t=(()=>{U.next();let s=Gt({w:t,h:r,r:Ct,g:Ct,b:Ct},Math.max(1.5,i/200),U.f).r,f=new Float32Array(e);for(let y=1;y<r-1;y++)for(let F=1;F<t-1;F++){let g=y*t+F;f[g]=Math.hypot(s[g+1]-s[g-1],s[g+t]-s[g-t])>.07?0:1e6}for(let y=0;y<t;y++)f[y]=1e6,f[(r-1)*t+y]=1e6;for(let y=0;y<r;y++)f[y*t]=1e6,f[y*t+t-1]=1e6;let A=1,M=1.414;for(let y=0;y<r;y++)for(let F=0;F<t;F++){let g=y*t+F;F>0&&(f[g]=Math.min(f[g],f[g-1]+A)),y>0&&(f[g]=Math.min(f[g],f[g-t]+A),F>0&&(f[g]=Math.min(f[g],f[g-t-1]+M)),F<t-1&&(f[g]=Math.min(f[g],f[g-t+1]+M)))}for(let y=r-1;y>=0;y--)for(let F=t-1;F>=0;F--){let g=y*t+F;F<t-1&&(f[g]=Math.min(f[g],f[g+1]+A)),y<r-1&&(f[g]=Math.min(f[g],f[g+t]+A),F<t-1&&(f[g]=Math.min(f[g],f[g+t+1]+M)),F>0&&(f[g]=Math.min(f[g],f[g+t-1]+M)))}return f})(),ln=(()=>{U.next();let s=Gt({w:t,h:r,r:en,g:en,b:en},i/40,U.f).r;U.next();let f=Gt(yt,i/30,U.f),A=0,M=0,y=0;for(let R=0;R<e;R++)A+=f.r[R],M+=f.g[R],y+=f.b[R];A/=e,M/=e,y/=e;let F=new Float32Array(e),g=1e-6,C=1e-6,z=new Float32Array(e);for(let R=0;R<e;R++)z[R]=Math.hypot(f.r[R]-A,f.g[R]-M,f.b[R]-y),s[R]>g&&(g=s[R]),z[R]>C&&(C=z[R]);let v=n.focus,w=v?v.x*t:t/2,T=v?v.y*r:r/2,B=(v?Math.max(.05,v.r??.25):.6)*i,d=1e-6;for(let R=0;R<r;R++)for(let At=0;At<t;At++){let a=R*t+At,I=Math.exp(-((At-w)**2+(R-T)**2)/(2*B*B)),$=(.6*s[a]/g+.4*z[a]/C)*(v?.35+.65*I:.6+.4*I);v&&($=Math.max($,I)),F[a]=$,$>d&&(d=$)}U.next();let P=Gt({w:t,h:r,r:F,g:F,b:F},i/60,U.f).r,V=1e-6;for(let R=0;R<e;R++)P[R]>V&&(V=P[R]);for(let R=0;R<e;R++)P[R]=.25+.75*Math.min(1,P[R]/V);if(wt)for(let R=0;R<e;R++)P[R]=.25+.75*(.75*wt.m[R]+(P[R]-.25)/3);return P})(),hn=s=>{U.next();let f=Gt({w:t,h:r,r:Ct,g:Ct,b:Ct},Math.max(.5,s*.5),U.f).r,A=new Float32Array(e),M=new Float32Array(e),y=new Float32Array(e);for(let w=1;w<r-1;w++)for(let T=1;T<t-1;T++){let B=w*t+T,d=f[B+1]-f[B-1],P=f[B+t]-f[B-t];A[B]=d*d,M[B]=P*P,y[B]=d*P}let F=Math.max(1,s);U.next();let g=Gt({w:t,h:r,r:A,g:M,b:y},F,U.f),C=new Float32Array(e),z=new Float32Array(e),v=new Float32Array(e);for(let w=0;w<e;w++){let T=g.r[w],B=g.g[w],d=g.b[w],P=.5*Math.atan2(2*d,T-B)+Math.PI/2,V=(T+B)/2+Math.sqrt(((T-B)/2)**2+d*d),R=(T+B)/2-Math.sqrt(((T-B)/2)**2+d*d);v[w]=V+R>1e-9?(V-R)/(V+R):0;let At=Math.min(1,v[w]*3*Math.min(1,(V+R)*4e3)),a=Math.cos(P),I=Math.sin(P);a*Me+I*de<0&&(a=-a,I=-I);let $=At*a+(1-At)*Me,at=At*I+(1-At)*de,et=Math.hypot($,at)||1;C[w]=$/et,z[w]=at/et}return{dx:C,dy:z,coh:v}},Kt=(s,f)=>Math.min(r-1,Math.max(0,Math.round(f)))*t+Math.min(t-1,Math.max(0,Math.round(s))),Ft=[],Pt=[],gt=[],Vt={},Ot=(s,f)=>{let A={};for(let[M,y]of Object.entries(s))Vt[M]!==y&&(A[M]=y);Vt={...Vt,...s},A.pts=f,Ft.push(A)},Wt=()=>Pt.length>=b,Qt,tn=(s,f,A)=>{let M=1/0,y=1/0,F=-1/0,g=-1/0;for(let z=0;z<s.length;z+=3)M=Math.min(M,s[z]),y=Math.min(y,s[z+1]),F=Math.max(F,s[z]),g=Math.max(g,s[z+1]);let C=f*(1+(A.scatter??0))*(A.tip===Tn?1.42:1);return[Math.max(0,Math.floor(M-C)),Math.max(0,Math.floor(y-C)),Math.min(t-1,Math.ceil(F+C)),Math.min(r-1,Math.ceil(g+C))]},on=(s,f,A,M,y={r:vt,g:pt,b:qt,ox:0,oy:0,cw:t},F)=>{let g=f*(1+(M.scatter??0)),[C,z,v,w]=tn(s,f,M);F&&(C=Math.max(C,F[0]),z=Math.max(z,F[1]),v=Math.min(v,F[2]),w=Math.min(w,F[3]));let T=y.r,B=y.g,d=y.b,P=s.length/3,V=M.hardness,R=M.tip&&M.tip!==Tn||(M.scatter??0)>0?.55:1,At=M.tip===Tn,a=M.opacity*R,I=s.length===3?1:Math.max(1,.65/Math.max(.05,M.spacing)),[$,at,et]=A,lt=P===1?{c:Math.cos((M.angle??0)*Math.PI/180),s:Math.sin((M.angle??0)*Math.PI/180),q:M.roundness??1,r:g*(.2+.8*s[2])}:null;for(let zt=z;zt<=w;zt++)for(let xt=C;xt<=v;xt++){Qt&&xt===C&&(zt-z&15)===0&&Qt((zt-z)/(w-z+1));let G=0;if(lt){let Bt=xt-s[0],Xt=zt-s[1],Ut=(Bt*lt.c+Xt*lt.s)/Math.max(.3,lt.r*lt.q),Nt=(-Bt*lt.s+Xt*lt.c)/Math.max(.3,lt.r),Mt=At?Math.max(Math.abs(Ut),Math.abs(Nt)):Math.sqrt(Ut*Ut+Nt*Nt);G=Mt<=V?1:Mt>=1?0:(1-Mt)/(1-V)}else for(let Bt=0;Bt<P;Bt++){let Xt=s[Bt*3],Ut=s[Bt*3+1],Nt=s[Bt*3+2],Mt=Bt+1>=P,jt=Mt?Xt:s[Bt*3+3],Lt=Mt?Ut:s[Bt*3+4],Yt=Mt?Nt:s[Bt*3+5],nn=jt-Xt,an=Lt-Ut,fn=nn*nn+an*an,sn=fn>0?((xt-Xt)*nn+(zt-Ut)*an)/fn:0;sn=sn<0?0:sn>1?1:sn;let bn=g*(.2+.8*(Nt+(Yt-Nt)*sn)),dn=Math.hypot(xt-(Xt+nn*sn),zt-(Ut+an*sn))/Math.max(.5,bn),xn=dn<=V?1:dn>=1?0:(1-dn)/(1-V);if(xn>G&&(G=xn),G>=1)break}if(G<=0)continue;let rt=(zt-y.oy)*y.cw+(xt-y.ox),q=(1-Math.pow(1-Math.min(.999,G),I))*a,K,bt,It;M.blend===\"multiply\"?(K=T[rt]*$,bt=B[rt]*at,It=d[rt]*et):M.blend===\"screen\"?(K=1-(1-T[rt])*(1-$),bt=1-(1-B[rt])*(1-at),It=1-(1-d[rt])*(1-et)):(K=$,bt=at,It=et),T[rt]+=(K-T[rt])*q,B[rt]+=(bt-B[rt])*q,d[rt]+=(It-d[rt])*q}},_t=!1,rn=!1,Ht=(s,f,A,M,y={},F=0)=>{if(wt&&!rn){let v=s.length/3>>1;if(wt.at(s[v*3],s[v*3+1])){if(wt.mode!==\"garder\"){let w=wt.fit(s,f*(1+(M.scatter??0))*(M.tip===Tn?1.42:1));if(!w)return;s=w.pts,w.scale<1&&(f*=w.scale,M={...M,size:M.size*w.scale})}}else{if(Jt)return;if(Dt){if(f<i/45)return;if(M={...M,hardness:Math.round(M.hardness*50)/100},M.blend===\"normal\"){let w=Kt(s[v*3],s[v*3+1]);A=[Dt.r[w],Dt.g[w],Dt.b[w]]}}}}let g=f*(1+(M.scatter??0))*(1-F),C=s.slice();for(let v=0;v<C.length;v+=3){let w=.6*g;C[v]=Math.min(t-1-w,Math.max(w,C[v])),C[v+1]=Math.min(r-1-w,Math.max(w,C[v+1]));let T=Math.min(C[v],C[v+1],t-1-C[v],r-1-C[v+1])+.5,B=Math.max(0,Math.min(1,(T/g-.2)/.8));C[v+2]>B&&(C[v+2]=Math.round(B*100)/100)}let z={pts:C,R:f,color:A,b:M,extra:y,box:tn(C,f,M)};if(_t&&C.length===3&&f<=i/34){let v=Math.ceil(f*.6)+1,w=[Math.max(0,z.box[0]-v),Math.max(0,z.box[1]-v),Math.min(t-1,z.box[2]+v),Math.min(r-1,z.box[3]+v)],T=w[2]-w[0]+1,B=T*(w[3]-w[1]+1),d=new Float32Array(B*3);for(let P=w[1];P<=w[3];P++)for(let V=w[0];V<=w[2];V++){let R=P*t+V,At=((P-w[1])*T+(V-w[0]))*3;d[At]=vt[R],d[At+1]=pt[R],d[At+2]=qt[R]}z.under=d,z.ubox=w}on(C,f,A,M),Pt.push(z)},nt=({pts:s,R:f,color:A,b:M,extra:y})=>{let F=[];for(let g=0;g<s.length;g+=3)F.push(Math.round(s[g]*x*10)/10,Math.round(s[g+1]*x*10)/10,Math.round(s[g+2]*100)/100);Ot({tool:\"paint\",...y,color:Mn(A[0],A[1],A[2]),size:Math.max(.6,Math.round(2*f*x*10)/10),hardness:Math.round(M.hardness*100)/100,opacity:Math.round(M.opacity*100)/100,blend:M.blend,spacing:M.spacing,tip:M.tip??\"\",roundness:M.roundness??1,angle:M.angle??0,angleFollow:M.angleFollow??!1,angleJitter:M.angleJitter??0,sizeJitter:M.sizeJitter??0,scatter:M.scatter??0},F)},J=(s,f,A,M,y,F)=>{let g=(B,d,P)=>{let V=[],R=B,At=d,a=0,I=0;for(let $=0;$<M;$++){let at=Kt(R,At),et=y.dx[at]*P,lt=y.dy[at]*P;if($===0&&(a=et,I=lt),et*a+lt*I<0&&(et=-et,lt=-lt),et*a+lt*I<.5)break;et=.5*a+.5*et,lt=.5*I+.5*lt;let zt=Math.hypot(et,lt)||1;et/=zt,lt/=zt;let xt=R+et*A*.9,G=At+lt*A*.9;if(xt<0||G<0||xt>t-1||G>r-1||!F(Kt(xt,G)))break;R=xt,At=G,a=et,I=lt,V.push([R,At])}return V},C=g(s,f,1),v=[...g(s,f,-1).reverse(),[s,f],...C],w=v.length,T=[];return v.forEach(([B,d],P)=>{let V=w>1?P/(w-1):.5,R=w>1?.45+.55*Math.sin(Math.PI*Math.min(1,Math.max(0,V))):.9;T.push(B,d,Math.round(R*100)/100)}),T},ot=(s,f)=>{let A=0,M=0,y=0,F=0;for(let g=0;g<s.length;g+=3){let C=f(Kt(s[g],s[g+1]));A+=C[0],M+=C[1],y+=C[2],F++}return[A/F,M/F,y/F]},O=(s,f,A,M=!1)=>{let y=[];for(let F=0;F<r;F+=s)for(let g=0;g<t;g+=s){let C=0,z=0,v=-1,w=0;for(let T=F;T<Math.min(r,F+s);T++)for(let B=g;B<Math.min(t,g+s);B++){if(Jt&&!wt.inside(T*t+B))continue;let d=T*t+B,P=f(d);C+=P,z++,P>v&&(v=P,w=d)}z&&C/z>A&&y.push({i:w,e:C/z})}return y.sort((F,g)=>g.e*(.85+.3*u())-F.e*(.85+.3*u())),wt?gn(wt,y,F=>F.i,M,s<i/45):y},tt=(s,f=.12,A=.85)=>{let M=0,y=0;for(let F=0;F<s.length;F+=3)M+=en[Kt(s[F],s[F+1])],y++;return Math.round((f+(A-f)*Math.min(1,M/Math.max(1,y)*1.4))*100)/100},ut=0,Q=0,ft=0;for(let s=0;s<e;s++)ut+=yt.r[s],Q+=yt.g[s],ft+=yt.b[s];ut/=e,Q/=e,ft/=e;let Et=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(n.background??\"\");if(Et&&(ut=parseInt(Et[1],16)/255,Q=parseInt(Et[2],16)/255,ft=parseInt(Et[3],16)/255),vt.fill(ut),pt.fill(Q),qt.fill(ft),wt&&Jt){vt.fill(-1),pt.fill(-1),qt.fill(-1),U.next();let s=Gt(yt,Math.max(.5,i/120),U.f),f={reset:!0,tool:\"paint\",pressure:!0,angle:0,angleFollow:!1,tremble:0};for(let A of vn(wt,i,M=>[s.r[M],s.g[M],s.b[M]]))Ht([A.x,A.y,1],A.R,A.color,{size:2*A.R,hardness:A.hard,opacity:1,blend:\"normal\",spacing:.25},Pt.length?{}:f,0);gt.push({radius:Math.round(i/22*x),strokes:Pt.length,name:\"silhouette\"})}else{let{nx:s,ny:f,tw:A,th:M}=_;U.next();let y=Gt(Dt??yt,Math.min(A,M)*.35,U.f),F={reset:!0,tool:\"paint\",pressure:!0,angle:0,angleFollow:!1,tremble:0};for(let g=0;g<f;g++)for(let C=0;C<s;C++){let z=Kt((C+.5)*A,(g+.5)*M),v=Et?[ut,Q,ft]:[y.r[z],y.g[z],y.b[z]],w=M*1.1/2,T=A*.05,B=M*.05,d=(C+.5)*A+(C===0?T:C===s-1?-T:0),P=(g+.5)*M+(g===0?B:g===f-1?-B:0);rn=!0,Ht([s===1?t/2:d,f===1?r/2:P,1],w,v,{size:2*w,hardness:1,opacity:1,blend:\"normal\",spacing:.25,tip:Tn,roundness:Math.round(A/M*1e3)/1e3,angle:0},Pt.length?{}:F,1),rn=!1}if(Dt){rn=!0;for(let g=0;g<=f;g++)for(let C=0;C<=s;C++){let z=Math.min(t-1,C*A),v=Math.min(r-1,g*M),w=Kt(z,v);Ht([z,v,1],M*1.1,[y.r[w],y.g[w],y.b[w]],{size:2.2*M,hardness:.35,opacity:.85,blend:\"normal\",spacing:.25},{},.5)}rn=!1}gt.push({radius:Math.round(M*x),strokes:Pt.length,name:\"fond\"})}let Tt=Pt.length,st=vt.slice(),kt=pt.slice(),Rt=qt.slice();_t=c&&L>0;let St=(s,f,A,M,y=\"normal\",F=!1)=>{s.forEach((g,C)=>{U.next();let z=Gt(yt,Math.max(.4,g*.45),U.f),v=hn(Math.max(1,g*.8)),w=!F&&g<i/45,T=y===\"normal\"?a=>Math.hypot(z.r[a]-vt[a],z.g[a]-pt[a],z.b[a]-qt[a])*(w?.3+.7*Math.min(1,en[a]*1.5):1)*(w?ln[a]:1):a=>{let I=Cn(z.r[a],z.g[a],z.b[a]),$=Cn(vt[a],pt[a],qt[a]);return y===\"multiply\"?$-I:I-$},B=F?.012:(.03+.035*(1-m))*(1+.5*(C/Math.max(1,s.length-1))),d=Math.max(1,Math.round(g*(F?.7:.8)));U.next();let P=O(d,T,B,F),V=typeof f==\"function\"?f(C):X(f[C]),R=0,At=0;for(let a of P){if((++At&7)===0&&U.at(Math.max(R/Math.max(1,V),At/P.length)),R>=V||Wt())break;if(T(a.i)<B)continue;let I=a.i%t,$=Math.floor(a.i/t);F&&(I=Math.floor(I/d)*d+d/2+(u()-.5)*.5*d,$=Math.floor($/d)*d+d/2+(u()-.5)*.5*d),I=Math.min(t-1,Math.max(0,I)),$=Math.min(r-1,Math.max(0,$));let at=Kt(I,$),et=en[at],lt=v.coh[at],zt=lt>.3&&et>.25?Math.max(.35,1-.7*lt):1,xt=Math.round(Math.atan2(-v.dx[at],v.dy[at])*180/Math.PI),G=(K,bt)=>y===\"multiply\"?yn(1-(1-Math.min(1,K/Math.max(.02,bt)))/A):y===\"screen\"?yn(Math.max(0,K-bt)/(A*Math.max(.02,1-bt))):K,rt=[G(z.r[at],vt[at]),G(z.g[at],pt[at]),G(z.b[at],qt[at])];if(!F&&y===\"normal\"&&g<=i/200&&lt>.55&&et>.3){let K=rt,bt=J(I,$,g,6,v,It=>Math.hypot(z.r[It]-K[0],z.g[It]-K[1],z.b[It]-K[2])<.06);if(bt.length>=9){Ht(bt,g,ot(bt,It=>[z.r[It],z.g[It],z.b[It]]),{size:2*g,hardness:Math.round((.2+.4*Math.min(1,et*1.3))*100)/100,opacity:A,blend:\"normal\",spacing:.25},{},0),R++;continue}}let q=F&&C===0?g:Math.max(Math.min(g,1.2),Math.min(g,Math.max(g*(F?.55:.4),$t[at]*1.3+1)));Ht([I,$,1],q,rt,{size:2*q,hardness:Math.round((.04+.8*Math.min(1,et*1.3))*(F?.5:1)*100)/100,opacity:A,blend:y,spacing:.25,roundness:Math.round(zt*100)/100,angle:xt},{},0),R++}gt.push({radius:Math.round(g*x*10)/10,strokes:R,name:M})})};if(c){let s=()=>Math.max(0,b-Pt.length);St(k.grid,()=>s(),.6,\"masses\",\"normal\",!0),St(k.shadows,()=>Math.round(s()*.06),.35,\"ombres\",\"multiply\"),St(k.lights,()=>Math.round(s()*.05),.35,\"lumi\\xE8res\",\"screen\");let f=[.12,.2,.3,.45,1];St(k.details,A=>Math.round(s()*f[A]),.7,\"d\\xE9tails\")}if(!c){let s=N.masses,f=[.04,.07,.1,.12];s.forEach((A,M)=>{U.next();let y=Gt(yt,A*.55,U.f),F=hn(A*.8),g=.1-.03*M-.02*m,C=B=>Math.hypot(y.r[B]-vt[B],y.g[B]-pt[B],y.b[B]-qt[B]);U.next();let z=O(Math.max(2,Math.round(A)),C,g,M===0),v=X(f[M]),w=0,T=0;for(let B of z){if((++T&7)===0&&U.at(Math.max(w/Math.max(1,v),T/z.length)),w>=v||Wt())break;if(C(B.i)<g)continue;let d=B.i%t,P=Math.floor(B.i/t),V=[y.r[B.i],y.g[B.i],y.b[B.i]],R=J(d,P,A,c?10:7,F,I=>Math.hypot(y.r[I]-V[0],y.g[I]-V[1],y.b[I]-V[2])<.12+.05*(1-m)),At=(u()-.5)*.03,a=ot(R,I=>[y.r[I],y.g[I],y.b[I]]).map(I=>yn(I+At));Ht(R,A,a,c?{size:2*A,hardness:tt(R,.1,.7),opacity:.8,blend:\"normal\",spacing:.2}:{size:2*A,hardness:.6,opacity:.92,blend:\"normal\",spacing:.2,roundness:.6,angleFollow:!0,sizeJitter:.1}),w++}gt.push({radius:Math.round(A*x*10)/10,strokes:w,name:\"masses\"})})}let Zt=(s,f,A,M)=>{f.forEach((y,F)=>{U.next();let g=Gt(yt,y*.5,U.f),C=hn(y*.7),z=P=>{let V=Cn(g.r[P],g.g[P],g.b[P]),R=Cn(vt[P],pt[P],qt[P]);return s===\"multiply\"?R-V:V-R},v=.035+.02*(1-m);U.next();let w=O(Math.max(2,Math.round(y)),z,v),T=X(A[F]),B=0,d=0;for(let P of w){if((++d&7)===0&&U.at(Math.max(B/Math.max(1,T),d/w.length)),B>=T||Wt())break;if(z(P.i)<v)continue;let V=P.i%t,R=Math.floor(P.i/t),At=J(V,R,y,8,C,I=>z(I)>v*.6),a=ot(At,I=>{let $=(at,et)=>yn(s===\"multiply\"?1-(1-Math.min(1,at/Math.max(.02,et)))/M:Math.max(0,at-et)/(M*Math.max(.02,1-et)));return[$(g.r[I],vt[I]),$(g.g[I],pt[I]),$(g.b[I],qt[I])]});Ht(At,y,a,{size:2*y,hardness:c?tt(At,.05,.6):.1,opacity:M,blend:s,spacing:.25,sizeJitter:c?0:.08}),B++}gt.push({radius:Math.round(y*x*10)/10,strokes:B,name:s===\"multiply\"?\"ombres\":\"lumi\\xE8res\"})})};c||(Zt(\"multiply\",N.shadows,[.06,.08,.08],.5),Zt(\"screen\",N.lights,[.04,.06,.06],.45));for(let s of c?[]:[N.color]){U.next();let f=Gt(yt,s*.5,U.f),A=hn(s),M=v=>Math.hypot(f.r[v]-vt[v],f.g[v]-pt[v],f.b[v]-qt[v]),y=.06+.03*(1-m);U.next();let F=O(Math.max(2,Math.round(s)),M,y),g=X(.06),C=0,z=0;for(let v of F){if((++z&7)===0&&U.at(Math.max(C/Math.max(1,g),z/F.length)),C>=g||Wt())break;if(M(v.i)<y)continue;let w=v.i%t,T=Math.floor(v.i/t),B=[f.r[v.i],f.g[v.i],f.b[v.i]],d=J(w,T,s,6,A,P=>M(P)>y*.6&&Math.hypot(f.r[P]-B[0],f.g[P]-B[1],f.b[P]-B[2])<.15);Ht(d,s,ot(d,P=>[f.r[P],f.g[P],f.b[P]]),{size:2*s,hardness:c?tt(d,.05,.6):.2,opacity:c?.35:.4,blend:\"normal\",spacing:.25}),C++}gt.push({radius:Math.round(s*x*10)/10,strokes:C,name:\"couleur\"})}if(!c){U.next();let s=Gt({w:t,h:r,r:Ct,g:Ct,b:Ct},1.2,U.f).r,f=new Float32Array(e);for(let T=0;T<e;T++)f[T]=(Ct[T]-s[T])**2;U.next();let A=Gt({w:t,h:r,r:f,g:f,b:f},3,U.f).r,M=N.texture;U.next();let y=Gt(yt,.8,U.f),F=hn(2),g=.0012+.002*(1-m);U.next();let C=O(Math.max(2,Math.round(M*1.6)),T=>A[T],g),z=X(.14),v=0,w=0;for(let T of C){if((++w&7)===0&&U.at(Math.max(v/Math.max(1,z),w/C.length)),v>=z||Wt())break;let B=T.i%t,d=Math.floor(T.i/t),P=F.coh[T.i]>.4,V=J(B,d,M,P?4:2,F,()=>!0),R=ot(V,At=>[.6*y.r[At]+.4*vt[At],.6*y.g[At]+.4*pt[At],.6*y.b[At]+.4*qt[At]]);Ht(V,M,R,P?{size:2*M,hardness:.5,opacity:.3,blend:\"normal\",spacing:.3,roundness:.35,angleFollow:!0,sizeJitter:.3}:{size:2*M,hardness:.9,opacity:.55,blend:\"normal\",spacing:.35,tip:Ze,angleJitter:180,sizeJitter:.5,scatter:.35}),v++}gt.push({radius:Math.round(M*x*10)/10,strokes:v,name:\"mati\\xE8re\"})}if(c||N.details.forEach((s,f)=>{U.next();let A=Gt(yt,Math.max(.4,s*.5),U.f),M=hn(Math.max(1,s)),y=w=>Math.hypot(A.r[w]-vt[w],A.g[w]-pt[w],A.b[w]-qt[w]),F=c?.08-.03*m:.12-.04*m;U.next();let g=O(Math.max(1,Math.round(s*1.5)),y,F),C=X(c?[.1,.12,.12][f]:f?.08:.07),z=0,v=0;for(let w of g){if((++v&7)===0&&U.at(Math.max(z/Math.max(1,C),v/g.length)),z>=C||Wt())break;if(y(w.i)<F)continue;let T=w.i%t,B=Math.floor(w.i/t),d=[A.r[w.i],A.g[w.i],A.b[w.i]],P=J(T,B,s,5,M,V=>Math.hypot(A.r[V]-d[0],A.g[V]-d[1],A.b[V]-d[2])<.1);Ht(P,s,d,{size:2*s,hardness:c?tt(P,.2,.9):.75,opacity:c?.85:.9,blend:\"normal\",spacing:.25}),z++}gt.push({radius:Math.round(s*x*10)/10,strokes:z,name:\"d\\xE9tails\"})}),!c){U.next();let s=Gt({w:t,h:r,r:Ct,g:Ct,b:Ct},.8,U.f).r,f=new Float32Array(e),A=new Float32Array(e),M=new Float32Array(e);for(let P=1;P<r-1;P++)for(let V=1;V<t-1;V++){let R=P*t+V,At=s[R-t+1]+2*s[R+1]+s[R+t+1]-(s[R-t-1]+2*s[R-1]+s[R+t-1]),a=s[R+t-1]+2*s[R+t]+s[R+t+1]-(s[R-t-1]+2*s[R-t]+s[R-t+1]);f[R]=Math.hypot(At,a),A[R]=At,M[R]=a}let y=Float32Array.from(f).sort(),F=Math.max(.25,y[Math.floor(e*(.965-.02*m))]),g=new Uint8Array(e);for(let P=1;P<r-1;P++)for(let V=1;V<t-1;V++){let R=P*t+V;if(f[R]<F)continue;let At=f[R]||1,a=A[R]/At,I=M[R]/At;f[Kt(V+a,P+I)]>f[R]||f[Kt(V-a,P-I)]>f[R]||(g[R]=1)}let C=new Uint8Array(e),z=X(.08),v=N.contour,w=0,T=0,B=0,d=[];for(let P=0;P<e;P++)g[P]&&d.push(P);d.sort((P,V)=>f[V]-f[P]),U.next();for(let P of wt?gn(wt,d,V=>V,!1,!0):d){if(U.at(Math.max(w/z,++T/d.length,B/mt)),w>=z||Wt())break;if(C[P])continue;let V=(xt,G)=>{let rt=[],q=xt,K=M[q]*-G,bt=A[q]*G;for(let It=0;It<400;It++){C[q]=1;let Bt=q%t,Xt=Math.floor(q/t),Ut=-1,Nt=-2;for(let Mt=-1;Mt<=1;Mt++)for(let jt=-1;jt<=1;jt++){if(!jt&&!Mt)continue;let Lt=(Xt+Mt)*t+(Bt+jt);if(Lt<0||Lt>=e||!g[Lt]||C[Lt])continue;let Yt=(jt*K+Mt*bt)/Math.hypot(jt,Mt);Yt>Nt&&(Nt=Yt,Ut=Lt)}if(Ut<0||Nt<-.2)break;K=Ut%t-Bt,bt=Math.floor(Ut/t)-Xt,q=Ut,rt.push(q)}return rt},R=V(P,1),a=[...V(P,-1).reverse(),P,...R];if(a.length<6)continue;let I=[],$=2;for(let xt=0;xt<a.length;xt+=$){let G=a[xt],rt=xt/(a.length-1);I.push(G%t,Math.floor(G/t),Math.round((.25+.75*Math.sin(Math.PI*rt))*100)/100)}let at=ot(I,xt=>{let G=f[xt]||1,rt=xt%t,q=Math.floor(xt/t),K=Kt(rt-A[xt]/G*1.5,q-M[xt]/G*1.5);return[yn(yt.r[K]*.75+.1),yn(yt.g[K]*.7+.1),yn(yt.b[K]*.7+.12)]}),et={size:2*v,hardness:.85,opacity:.55,blend:\"multiply\",spacing:.3},lt=tn(I,v,et),zt=(lt[2]-lt[0]+1)*(lt[3]-lt[1]+1)*(I.length/3);Qt=xt=>U.at(Math.max(w/z,T/d.length,(B+zt*xt)/mt)),Ht(I,v,at,et),Qt=void 0,B+=zt,w++}gt.push({radius:Math.round(v*x*10)/10,strokes:w,name:\"contours\"})}if(!c){U.next();let s=Gt({w:t,h:r,r:Ct,g:Ct,b:Ct},3,U.f).r,f=Math.max(.8,i/260),A=[];for(let g=1;g<r-1;g++)for(let C=1;C<t-1;C++){let z=g*t+C,v=Ct[z];v<.62||v-s[z]<.1||v<Ct[z-1]||v<Ct[z+1]||v<Ct[z-t]||v<Ct[z+t]||Cn(vt[z],pt[z],qt[z])>v-.04||A.push(z)}A.sort((g,C)=>Ct[C]-s[C]-(Ct[g]-s[g]));let M=X(.015),y=0,F=[];for(let g of wt?gn(wt,A,C=>C,!1,!0):A){if(y>=M||Wt())break;let C=g%t,z=Math.floor(g/t);if(F.some(w=>Math.hypot(w%t-C,Math.floor(w/t)-z)<f*6))continue;F.push(g);let v=[C,z,.8,C+.4,z+.2,1];Ht(v,f,[yt.r[g],yt.g[g],yt.b[g]],{size:2*f,hardness:.6,opacity:.8,blend:\"screen\",spacing:.25}),y++}gt.push({radius:Math.round(f*x*10)/10,strokes:y,name:\"accents\"})}let S=0,E=0;if(L>0&&Pt.length>Tt){U.next();let s=Date.now(),f=16,A=Math.ceil(t/f),M=Math.ceil(r/f),y=Array.from({length:A*M},()=>[]),F=(w,T)=>{for(let B=Math.floor(T[1]/f);B<=Math.floor(T[3]/f);B++)for(let d=Math.floor(T[0]/f);d<=Math.floor(T[2]/f);d++){let P=y[B*A+d];P[P.length-1]!==w&&P.push(w)}};for(let w=Tt;w<Pt.length;w++)F(w,Pt[w].box);let g=[];for(let w=Tt;w<Pt.length;w++){let T=Pt[w].ubox;if(!T)continue;let B=new Set;for(let d=Math.floor(T[1]/f);d<=Math.floor(T[3]/f);d++)for(let P=Math.floor(T[0]/f);P<=Math.floor(T[2]/f);P++)for(let V of y[d*A+P]){if(V<=w)continue;let R=Pt[V].box;R[2]<T[0]||R[0]>T[2]||R[3]<T[1]||R[1]>T[3]||B.add(V)}g[w]=[...B].sort((d,P)=>d-P)}let C=(w,T,B)=>{let[d,P,V,R]=w,At=V-d+1,a=At*(R-P+1),I={r:new Float32Array(a),g:new Float32Array(a),b:new Float32Array(a),ox:d,oy:P,cw:At},$=Pt[T],at=$.ubox,et=!!($.under&&at&&d>=at[0]&&P>=at[1]&&V<=at[2]&&R<=at[3]),lt=at?at[2]-at[0]+1:0;for(let G=P;G<=R;G++)for(let rt=d;rt<=V;rt++){let q=(G-P)*At+(rt-d);if(et){let K=((G-at[1])*lt+(rt-at[0]))*3;I.r[q]=$.under[K],I.g[q]=$.under[K+1],I.b[q]=$.under[K+2]}else{let K=G*t+rt;I.r[q]=st[K],I.g[q]=kt[K],I.b[q]=Rt[K]}}let zt;if(et)zt=[T,...g[T]??[]];else{let G=new Set;for(let rt=Math.floor(P/f);rt<=Math.floor(R/f);rt++)for(let q=Math.floor(d/f);q<=Math.floor(V/f);q++)for(let K of y[rt*A+q])G.add(K);G.add(T),zt=[...G].sort((rt,q)=>rt-q)}for(let G of zt){let rt=G===T?B:Pt[G];rt.box[2]<d||rt.box[0]>V||rt.box[3]<P||rt.box[1]>R||on(rt.pts,rt.R,rt.color,rt.b,I,w)}let xt=0;for(let G=P;G<=R;G++)for(let rt=d;rt<=V;rt++){let q=G*t+rt,K=(G-P)*At+(rt-d),bt=I.r[K]-yt.r[q],It=I.g[K]-yt.g[q],Bt=I.b[K]-yt.b[q];xt+=ln[q]*(bt*bt+It*It+Bt*Bt)}return{e:xt,C:I}},z=(w,T)=>[Math.min(w[0],T[0]),Math.min(w[1],T[1]),Math.max(w[2],T[2]),Math.max(w[3],T[3])],v=[];for(let w=Tt;w<Pt.length;w++)Pt[w].pts.length===3&&Pt[w].R<=i/34&&v.push(w);v.sort((w,T)=>ln[Kt(Pt[T].pts[0],Pt[T].pts[1])]*(.8+.4*u())-ln[Kt(Pt[w].pts[0],Pt[w].pts[1])]*(.8+.4*u())),U.revise(Math.min(L*1e5,3*v.length*1.1*i*i));t:for(let w=0;w<3;w++)for(let T of v){let B=Date.now()-s;if(B>L)break t;(E&31)===0&&U.at(Math.max(B/L,E/(3*v.length)));let d=Pt[T];E++;let P=C(d.box,T,d),V=0,R=0,At=0,a=0,[I,$,at,et]=d.box;for(let Mt=$;Mt<=et;Mt++)for(let jt=I;jt<=at;jt++){let Lt=jt-d.pts[0],Yt=Mt-d.pts[1],nn=Math.max(0,1-Math.hypot(Lt,Yt)/d.R);if(!nn)continue;let an=Mt*t+jt,fn=(Mt-$)*(at-I+1)+(jt-I);V+=nn*(yt.r[an]-P.C.r[fn]),R+=nn*(yt.g[an]-P.C.g[fn]),At+=nn*(yt.b[an]-P.C.b[fn]),a+=nn}let lt=[],zt=.8/Math.max(.2,d.b.opacity);a>0&&d.b.blend===\"normal\"&&lt.push({...d,color:[yn(d.color[0]+V/a*zt),yn(d.color[1]+R/a*zt),yn(d.color[2]+At/a*zt)]});let xt=u()*Math.PI*2,G=d.R*.35,rt=[Math.min(t-1,Math.max(0,d.pts[0]+Math.cos(xt)*G)),Math.min(r-1,Math.max(0,d.pts[1]+Math.sin(xt)*G)),d.pts[2]];lt.push({...d,pts:rt,box:tn(rt,d.R,d.b)});let q=u()<.5?.8:1.22;lt.push({...d,R:d.R*q,b:{...d.b,size:d.b.size*q},box:tn(d.pts,d.R*q,d.b)}),(d.b.roundness??1)<1?lt.push({...d,b:{...d.b,angle:(d.b.angle??0)+(u()<.5?-18:18)}}):d.b.blend===\"normal\"&&en[Kt(d.pts[0],d.pts[1])]<.3&&lt.push({...d,b:{...d.b,hardness:Math.max(0,d.b.hardness-.15)}});let K=d,bt=P.e,It=d.box,Bt=Mt=>{let jt=Mt.R*(.2+.8*Mt.pts[2]);return Mt.pts[0]-jt>=-.5&&Mt.pts[1]-jt>=-.5&&Mt.pts[0]+jt<=t-.5&&Mt.pts[1]+jt<=r-.5},Xt=Bt(d),Ut=wt&&wt.mode!==\"garder\"&&wt.at(d.pts[0],d.pts[1]),Nt=Mt=>{let jt=wt.fit(Mt.pts,Mt.R*(1+(Mt.b.scatter??0)));return!!jt&&jt.scale===1};for(let Mt of lt){if(Xt&&!Bt(Mt)||Ut&&!Nt(Mt))continue;let jt=z(d.box,Mt.box),Lt=jt===d.box?P.e:C(jt,T,d).e,Yt=C(jt,T,Mt).e;Yt<Lt-1e-6&&Yt-Lt<bt-P.e&&(K=Mt,bt=P.e+(Yt-Lt),It=jt)}if(K!==d){Pt[T]=K,F(T,K.box);let{C:Mt}=C(It,T,K);for(let jt=It[1];jt<=It[3];jt++)for(let Lt=It[0];Lt<=It[2];Lt++){let Yt=jt*t+Lt,nn=(jt-It[1])*Mt.cw+(Lt-It[0]);vt[Yt]=Mt.r[nn],pt[Yt]=Mt.g[nn],qt[Yt]=Mt.b[nn]}S++}}gt.push({radius:0,strokes:S,name:\"ajustement\",visited:E}),vt.set(st),pt.set(kt),qt.set(Rt);for(let w=Tt;w<Pt.length;w++)on(Pt[w].pts,Pt[w].R,Pt[w].color,Pt[w].b)}for(let s of Pt)nt(s);l.progress?.(1);let{error:ct,preview:dt}=wn(yt,vt,pt,qt,Jt?wt.inside:null,n.preview);return{width:Math.round(t*x),height:Math.round(r*x),strokes:Ft,error:ct,layers:gt,preview:dt,subject:wt?.coverage}}function ye(o,n,l={}){let m=n.style===\"huile\"?ae(o,n,l):n.style===\"hachures\"?le(o,n,l):n.style===\"aquarelle\"?fe(o,n,l):xe(o,n,l);return{doc:JSON.stringify({width:m.width,height:m.height,strokes:m.strokes}),width:m.width,height:m.height,strokes:m.strokes.length,layers:m.layers,error:m.error,...m.subject!==void 0?{subject:m.subject}:{}}}var Hn=self;Hn.onmessage=o=>{let{id:n,width:l,height:m,data:h,mask:t}=o.data,r=t?{...o.data.opts,mask:{width:t.width,height:t.height,data:new Uint8ClampedArray(t.data)}}:o.data.opts,e=0,i=u=>{let b=Date.now();b-e<80||(e=b,Hn.postMessage({id:n,progress:Math.max(0,Math.min(1,u))}))};try{let u=ye({width:l,height:m,data:new Uint8ClampedArray(h)},r,{progress:i});Hn.postMessage({id:n,result:u})}catch(u){Hn.postMessage({id:n,error:u instanceof Error?u.message:String(u)})}};})();", jh = class e {
	constructor(e = !0) {
		this.useWorker = e, this.worker = null, this.url = null, this.busy = null, this.seq = 0, this.engine = "main";
	}
	static supported() {
		return typeof Worker < "u" && typeof Blob < "u" && typeof URL?.createObjectURL == "function";
	}
	get running() {
		return !!this.busy;
	}
	run(t, n, r) {
		if (this.cancel(), !this.useWorker || !e.supported()) return this.main(t, n, r);
		let i;
		try {
			i = this.ensure();
		} catch {
			return this.useWorker = !1, this.main(t, n, r);
		}
		let a = ++this.seq, o = new Uint8ClampedArray(t.data), { mask: s, ...c } = n, l = s ? new Uint8ClampedArray(s.data) : null;
		return new Promise((e, u) => {
			this.busy = {
				id: a,
				reject: u
			}, i.onmessage = (t) => {
				let n = t.data;
				n.id === a && this.busy?.id === a && (typeof n.progress == "number" ? r?.(n.progress) : (this.busy = null, this.engine = "worker", n.error ? u(Error(n.error)) : e(n.result)));
			}, i.onerror = (i) => {
				i.preventDefault?.(), this.busy?.id === a && (this.busy = null, this.stop(), this.useWorker = !1, this.main(t, n, r).then(e, u));
			};
			let d = s && l ? {
				width: s.width,
				height: s.height,
				data: l.buffer
			} : void 0;
			i.postMessage({
				id: a,
				width: t.width,
				height: t.height,
				data: o.buffer,
				opts: c,
				mask: d
			}, l ? [o.buffer, l.buffer] : [o.buffer]);
		});
	}
	cancel() {
		let e = this.busy;
		return e ? (this.busy = null, this.stop(), e.reject(new Mh()), !0) : !1;
	}
	dispose() {
		this.cancel(), this.stop();
	}
	main(e, t, n) {
		this.engine = "main";
		try {
			return Promise.resolve(kh(e, t, { progress: n }));
		} catch (e) {
			return Promise.reject(e);
		}
	}
	ensure() {
		return this.worker ||= (this.url = URL.createObjectURL(new Blob([Ah], { type: "text/javascript" })), new Worker(this.url, { name: "sonic-painterly" })), this.worker;
	}
	stop() {
		this.worker?.terminate(), this.worker = null, this.url && URL.revokeObjectURL(this.url), this.url = null;
	}
}, Mh = class extends Error {
	constructor() {
		super("calcul arrêté"), this.name = "CancelledError";
	}
}, Nh = {
	status: "idle",
	error: null,
	phase: "",
	progress: 0,
	engine: null,
	url: null,
	width: 0,
	height: 0,
	strokes: 0,
	layers: [],
	residual: 0,
	ms: 0,
	runs: 0,
	subject: 0
}, Ph = [
	"maxSide",
	"detail",
	"layers",
	"threshold",
	"maxLength",
	"curvature",
	"opacity",
	"jitter",
	"maxStrokes",
	"frame",
	"seed",
	"background",
	"style",
	"focus",
	"optimizeMs",
	"prepare",
	"prepareForce",
	"contrast",
	"dither",
	"backgroundMode",
	"feather",
	"ink",
	"hatchFollow",
	"hatchAngle"
];
function Fh(e) {
	let t = typeof e == "string" ? e : e && typeof e == "object" && typeof e.url == "string" ? e.url : null;
	if (!t) return null;
	let n = t.trim();
	return /^(https:|blob:)/i.test(n) || /^data:image\/(png|jpeg|webp|gif|avif)[;,]/i.test(n) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(n) ? n : null;
}
function Ih(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {};
	for (let e of Ph) {
		let r = t[e];
		if (e === "style") {
			(r === "realiste" || r === "illustration" || r === "huile" || r === "hachures" || r === "aquarelle") && (n.style = r);
			continue;
		}
		if (e === "ink") {
			typeof r == "string" && (r === "image" || /^#[0-9a-f]{6}$/i.test(r)) && (n.ink = r);
			continue;
		}
		if (e === "backgroundMode") {
			fm.includes(r) && (n.backgroundMode = r);
			continue;
		}
		if (e === "focus") {
			let e = r, t = (e) => typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : void 0;
			e && typeof e == "object" && t(e.x) !== void 0 && t(e.y) !== void 0 && (n.focus = {
				x: t(e.x),
				y: t(e.y),
				...t(e.r) === void 0 ? {} : { r: t(e.r) }
			});
			continue;
		}
		if (e === "prepare") {
			typeof r == "string" && Pm.includes(r) && (n.prepare = r);
			continue;
		}
		if (e === "contrast" || e === "dither" || e === "hatchFollow") {
			typeof r == "boolean" ? n[e] = r : (r === "oui" || r === "non") && (n[e] = r === "oui");
			continue;
		}
		if (e === "background") {
			typeof r == "string" && /^#[0-9a-f]{6}$/i.test(r) && (n.background = r);
			continue;
		}
		let i = typeof r == "number" ? r : typeof r == "string" && r.trim() !== "" ? Number(r) : NaN;
		Number.isFinite(i) && (n[e] = i);
	}
	return n;
}
function Lh(e) {
	if (typeof e == "string" && /^#[A-Za-z][\w-]*$/.test(e.trim())) return { id: e.trim().slice(1) };
	let t = Fh(e);
	return t ? { url: t } : null;
}
var Rh = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.srcFrom = "", this.params = "", this.control = "", this.auto = !1, this.maxSide = 360, this.detail = .6, this.maxStrokes = 0, this.paintStyle = "realiste", this.paintPrepare = "auto", this.outDataProvider = "", this.mask = "", this.maskFrom = "", this.backgroundMode = "garder", this.feather = 1.5, this.state = { ...Nh }, this.unsubs = [], this.trigger = new H(), this.cancelTrigger = new H(), this.runner = new jh(), this.live = {}, this.liveMask = void 0, this.srcUrl = null, this.job = 0, this.blobUrl = null, this.timer = null, this.lastSeq = -1;
	}
	static {
		this.styles = s`:host { display: none; }`;
	}
	getState() {
		return this.state;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.publish({ ...Nh });
	}
	disconnectedCallback() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.timer && clearInterval(this.timer), this.timer = null, this.job++, this.runner.dispose(), this.blobUrl && URL.revokeObjectURL(this.blobUrl), this.blobUrl = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("srcFrom") || e.has("params") || e.has("control") || e.has("auto") || e.has("source")) && this.isConnected && e.get("srcFrom") !== void 0 && this.listen();
	}
	listen() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.trigger.reset(), this.cancelTrigger.reset(), this.timer && clearInterval(this.timer), this.timer = null, this.params && this.unsubs.push(V(this.params, (e) => {
			this.live = Ih(e), this.liveMask = e && typeof e == "object" ? e.mask : void 0;
		})), this.control && this.unsubs.push(V(this.control, (e) => {
			let t = e && typeof e == "object" ? e : {};
			this.cancelTrigger.feed(t.cancel) && this.cancel(), this.trigger.feed(t.paint) && this.paint();
		})), this.srcFrom && (this.srcUrl = Fh(B(v(this.srcFrom))), this.unsubs.push(V(this.srcFrom, (e) => {
			let t = Fh(e);
			t !== this.srcUrl && (this.srcUrl = t, t && this.auto && this.paint());
		}))), this.source && this.auto && (this.timer = setInterval(() => {
			let e = this.resolve();
			e && _p(e) && e.frameSeq !== this.lastSeq && this.state.status !== "working" && (this.lastSeq = e.frameSeq, this.paint());
		}, 250));
	}
	resolve() {
		if (!this.source.startsWith("#")) return null;
		let e = this.source.slice(1);
		return this.getRootNode().getElementById?.(e) ?? document.getElementById(e);
	}
	options() {
		let e = {
			maxSide: this.maxSide,
			detail: this.detail,
			style: this.paintStyle === "huile" || this.paintStyle === "illustration" || this.paintStyle === "hachures" || this.paintStyle === "aquarelle" ? this.paintStyle : "realiste",
			prepare: Pm.includes(this.paintPrepare) ? this.paintPrepare : "auto",
			backgroundMode: fm.includes(this.backgroundMode) ? this.backgroundMode : "garder",
			feather: Number.isFinite(this.feather) ? this.feather : 1.5,
			...this.live
		};
		return this.maxStrokes > 0 && this.live.maxStrokes === void 0 && (e.maxStrokes = this.maxStrokes), e.maxStrokes ||= Xm[e.style ?? "realiste"], e;
	}
	maskRef() {
		if (this.liveMask !== void 0 && this.liveMask !== null && this.liveMask !== "") return Lh(this.liveMask);
		if (this.maskFrom) {
			let e = Lh(B(v(this.maskFrom)));
			if (e) return e;
		}
		return this.mask ? Lh(this.mask) : null;
	}
	async readMask(e, t) {
		let n = this.maskRef();
		if (!n) return null;
		let r = null;
		if ("url" in n) try {
			r = await zh(n.url);
		} catch {
			return null;
		}
		else {
			let e = this.getRootNode().getElementById?.(n.id) ?? document.getElementById(n.id);
			e && _p(e) ? r = e.getFrameCanvas() : (e instanceof HTMLCanvasElement || e instanceof HTMLImageElement && e.complete && e.naturalWidth) && (r = e);
		}
		if (!r || r instanceof HTMLCanvasElement && !r.width) return null;
		let i = document.createElement("canvas");
		i.width = e, i.height = t;
		let a = i.getContext("2d", { willReadFrequently: !0 });
		return a ? (a.drawImage(r, 0, 0, e, t), a.getImageData(0, 0, e, t)) : null;
	}
	async paint() {
		let e = ++this.job;
		this.runner.cancel();
		let t = performance.now(), n = null, r = null;
		try {
			let t = Math.max(32, Math.min(1200, Number(this.options().maxSide) || 360)), i = null, a = 0, o = 0;
			if (this.srcUrl) {
				this.publish({
					...this.state,
					status: "loading",
					phase: "chargement",
					progress: 0,
					error: null
				});
				let e = await zh(this.srcUrl);
				i = e, a = e.naturalWidth, o = e.naturalHeight;
			} else {
				let e = this.resolve();
				if (!e || !_p(e)) throw Error("ni image (src-from) ni source (source=\"#id\")");
				let t = e.getFrameCanvas();
				if (!t || !t.width || !t.height) throw Error("image pas encore prête");
				i = t, a = t.width, o = t.height;
			}
			if (e !== this.job) return 0;
			let s = Math.min(1, t * 2 / Math.max(a, o)), c = Math.max(1, Math.round(a * s)), l = Math.max(1, Math.round(o * s)), u = document.createElement("canvas");
			u.width = c, u.height = l;
			let d = u.getContext("2d", { willReadFrequently: !0 });
			if (!d) throw Error("canvas 2D indisponible");
			if (d.drawImage(i, 0, 0, c, l), n = d.getImageData(0, 0, c, l), r = await this.readMask(c, l), e !== this.job) return 0;
		} catch (t) {
			return e === this.job && this.publish({
				...this.state,
				status: "error",
				phase: "",
				error: t instanceof Error ? t.message : "image illisible"
			}), 0;
		}
		return this.compute(e, n, t, r);
	}
	paintPixels(e, t) {
		let n = ++this.job;
		return this.runner.cancel(), this.compute(n, e, performance.now(), t ?? null);
	}
	cancel() {
		let e = this.state.status === "loading" || this.state.status === "working";
		return this.job++, this.runner.cancel(), e && this.publish({
			...this.state,
			status: "cancelled",
			phase: "",
			error: null
		}), e;
	}
	async compute(e, t, n, r) {
		if (this.publish({
			...this.state,
			status: "working",
			phase: "calcul",
			progress: 0,
			error: null
		}), await new Promise((e) => setTimeout(e, 0)), e !== this.job) return 0;
		let i = 0, a = (t) => {
			let n = performance.now();
			e !== this.job || n - i < 120 || (i = n, this.publish({
				...this.state,
				progress: Math.round(t * 1e3) / 1e3
			}));
		};
		try {
			let i = await this.runner.run(t, r ? {
				...this.options(),
				mask: r
			} : this.options(), a);
			return e === this.job ? (this.blobUrl && URL.revokeObjectURL(this.blobUrl), this.blobUrl = URL.createObjectURL(new Blob([i.doc], { type: "application/json" })), this.publish({
				status: "ready",
				error: null,
				phase: "",
				progress: 1,
				engine: this.runner.engine,
				url: this.blobUrl,
				width: i.width,
				height: i.height,
				strokes: i.strokes,
				layers: i.layers,
				residual: Math.round(i.error * 1e4) / 1e4,
				ms: Math.round(performance.now() - n),
				runs: this.state.runs + 1,
				subject: Math.round((i.subject ?? 0) * 1e3) / 1e3
			}), i.strokes) : 0;
		} catch (t) {
			return t instanceof Mh || e !== this.job || this.publish({
				...this.state,
				status: "error",
				phase: "",
				error: t instanceof Error ? t.message : "peinture impossible"
			}), 0;
		}
	}
	publish(e) {
		this.state = e, this.outDataProvider && y(this.outDataProvider, e), this.dispatchEvent(new CustomEvent("painterly-state", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return c``;
	}
};
q([f({ type: String })], Rh.prototype, "source", void 0), q([f({
	type: String,
	attribute: "src-from"
})], Rh.prototype, "srcFrom", void 0), q([f({ type: String })], Rh.prototype, "params", void 0), q([f({ type: String })], Rh.prototype, "control", void 0), q([f({ type: Boolean })], Rh.prototype, "auto", void 0), q([f({
	type: Number,
	attribute: "max-side"
})], Rh.prototype, "maxSide", void 0), q([f({ type: Number })], Rh.prototype, "detail", void 0), q([f({
	type: Number,
	attribute: "max-strokes"
})], Rh.prototype, "maxStrokes", void 0), q([f({
	type: String,
	attribute: "paint-style"
})], Rh.prototype, "paintStyle", void 0), q([f({
	type: String,
	attribute: "paint-prepare"
})], Rh.prototype, "paintPrepare", void 0), q([f({
	type: String,
	attribute: "out-data-provider"
})], Rh.prototype, "outDataProvider", void 0), q([f({ type: String })], Rh.prototype, "mask", void 0), q([f({
	type: String,
	attribute: "mask-from"
})], Rh.prototype, "maskFrom", void 0), q([f({
	type: String,
	attribute: "background-mode"
})], Rh.prototype, "backgroundMode", void 0), q([f({ type: Number })], Rh.prototype, "feather", void 0), Rh = q([d("sonic-painterly")], Rh);
function zh(e) {
	return new Promise((t, n) => {
		let r = new Image();
		/^(blob:|data:)/i.test(e) || (r.crossOrigin = "anonymous"), r.decoding = "async", r.onload = () => t(r), r.onerror = () => n(/* @__PURE__ */ Error("image introuvable ou refusée")), r.src = e;
	});
}
export { ri as Doc, Qp as GUIDE_DEFAULTS, Xp as GUIDE_TYPES, Pr as MAX_ZOOM, Nr as MIN_ZOOM, Zp as POSES, Rh as SonicPainterly, Q as SonicSketch, dm as SonicSketchGuide, Br as clampZoom, Xr as contentBBox, Ki as exportSvg, Zr as fitView, Ce as gesturesUrl, um as guidePaths, Fh as imageUrlOf, Mm as paintImage, Gr as panBy, Ae as readGestures, Ih as readPainterlyOptions, aa as readStrokes, nm as sanitizeGuide, Vr as sanitizeView, ei as strokeHit, Ur as toScreen, Hr as toWorld, Kr as visibleRect, la as writeStrokes, Wr as zoomAt };
