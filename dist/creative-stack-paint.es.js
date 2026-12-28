import { c as e, i as t, o as n, r, s as i, t as a } from "./noise-BsKzUg1X.js";
import { LitElement as o, css as s, html as c, nothing as l, svg as u } from "lit";
import { customElement as d, property as f, query as p, state as m } from "lit/decorators.js";
import { PublisherManager as h, PublisherProxy as g, dp as _, get as v, set as y } from "@supersoniks/concorde/core/utils/PublisherProxy";
import b from "jsonata";
import { StrictGetMode as x, getStrictGetMode as S } from "@supersoniks/concorde/utils/strictGet";
import { HTML as C, PublisherManager as w } from "@supersoniks/concorde/utils";
import { Subscriber as ee } from "@supersoniks/concorde/mixins";
import { SonicToast as te } from "@supersoniks/concorde/toast";
import ne from "@supersoniks/concorde/core/utils/HTML";
import { repeat as re } from "lit/directives/repeat.js";
import { templateContent as ie } from "lit/directives/template-content.js";
import ae from "@supersoniks/concorde/core/utils/Objects";
import oe from "@supersoniks/concorde/core/utils/url-pattern";
import "@supersoniks/concorde/if";
import "@supersoniks/concorde/value";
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
function T(e, t) {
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
// src/shared/media/urls.ts
function fe(e, t) {
	let n = String(e ?? "").trim();
	return !n || /^(javascript|vbscript|file):/i.test(n) ? !1 : /^data:/i.test(n) ? RegExp(`^data:${t}/`, "i").test(n) : /^blob:/i.test(n) ? !0 : /^[a-z][a-z0-9+.-]*:/i.test(n) ? /^https:/i.test(n) : !n.startsWith("//");
}
// src/shared/mediaRef.ts
function pe(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getFrameCanvas == "function" && typeof t.frameSeq == "number";
}
var me = {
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
function he(e) {
	let t = [], n = /([MmLlHhVvCcSsQqTtAaZz])|([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)|([\s,]+)/y, r = 0;
	for (; r < e.length;) {
		n.lastIndex = r;
		let i = n.exec(e);
		if (!i || (r = n.lastIndex, i[1] ? t.push(i[1]) : i[2] !== void 0 && t.push(Number(i[2])), t.length > 8e5)) return null;
	}
	return t;
}
function ge(e, t, n, r, i, a, o) {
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
	let ee = Math.max(1, Math.ceil(Math.abs(w) / (Math.PI / 2) - 1e-9)), te = w / ee, ne = 4 / 3 * Math.tan(te / 4), re = [], ie = C, ae = (e) => [b + t * Math.cos(e) * c - n * Math.sin(e) * l, x + t * Math.cos(e) * l + n * Math.sin(e) * c], oe = (e) => [-t * Math.sin(e) * c - n * Math.cos(e) * l, -t * Math.sin(e) * l + n * Math.cos(e) * c];
	for (let e = 0; e < ee; e++) {
		let t = ie + te, n = ae(ie), r = e === ee - 1 ? o : ae(t), i = oe(ie), a = oe(t);
		re.push({
			t: "C",
			c1: [n[0] + ne * i[0], n[1] + ne * i[1]],
			c2: [r[0] - ne * a[0], r[1] - ne * a[1]],
			p: r
		}), ie = t;
	}
	return re;
}
function _e(e) {
	if (typeof e != "string" || e.length > 2e6) return null;
	let t = he(e);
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
			if (me[u] === void 0) return null;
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
				n.push(...ge(a, e, t, r, i, o, s)), a = s;
			}
			if (s = m, c = h, n.length > 1e5) return null;
		}
	} catch {
		return null;
	}
	return n;
}
var ve = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n];
function ye(e, t = .25) {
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
				ve(i, s.c, 2 / 3),
				ve(s.p, s.c, 2 / 3),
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
// src/addons/paint/brush.ts
var be = [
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
function xe(e) {
	return e === "normal" ? "source-over" : e;
}
var E = {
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
}, D = (e, t, n) => Math.max(t, Math.min(n, e)), Se = /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/-]+\)|[a-z]{3,20})$/i;
function Ce(e, t) {
	let n = { ...e };
	if (!t || typeof t != "object") return n;
	let r = (e) => e === "" || e == null ? NaN : Number(e);
	if (Number.isFinite(r(t.size)) && (n.size = D(r(t.size), 1, 512)), Number.isFinite(r(t.hardness)) && (n.hardness = D(r(t.hardness), 0, 1)), Number.isFinite(r(t.opacity)) && (n.opacity = D(r(t.opacity), .01, 1)), Number.isFinite(r(t.spacing)) && (n.spacing = D(r(t.spacing), .02, 2)), Number.isFinite(r(t.smoothing)) && (n.smoothing = D(r(t.smoothing), 0, .95)), typeof t.color == "string" && Se.test(t.color.trim()) && (n.color = t.color.trim()), (t.tool === "paint" || t.tool === "erase") && (n.tool = t.tool), typeof t.pressure == "boolean" && (n.pressure = t.pressure), typeof t.tip == "string") {
		let e = t.tip.trim();
		e ? e.length <= 2e4 && _e(e) && (n.tip = e) : n.tip = "";
	}
	return Number.isFinite(r(t.angle)) && (n.angle = D(r(t.angle), -360, 360)), typeof t.angleFollow == "boolean" && (n.angleFollow = t.angleFollow), Number.isFinite(r(t.angleJitter)) && (n.angleJitter = D(r(t.angleJitter), 0, 180)), Number.isFinite(r(t.sizeJitter)) && (n.sizeJitter = D(r(t.sizeJitter), 0, 1)), Number.isFinite(r(t.scatter)) && (n.scatter = D(r(t.scatter), 0, 3)), Number.isFinite(r(t.roundness)) && (n.roundness = D(r(t.roundness), .05, 1)), Number.isFinite(r(t.tremble)) && (n.tremble = D(r(t.tremble), 0, 1)), typeof t.blend == "string" && be.includes(t.blend) && (n.blend = t.blend), n;
}
function we(e, t) {
	return Math.max(1, e.size * (e.pressure ? .2 + .8 * D(t, 0, 1) : 1));
}
var Te = class {
	constructor() {
		this.cur = null;
	}
	reset() {
		this.cur = null;
	}
	feed(e, t) {
		if (!this.cur || t <= 0) return this.cur = { ...e };
		let n = 1 - D(t, 0, .95);
		return this.cur = {
			x: this.cur.x + (e.x - this.cur.x) * n,
			y: this.cur.y + (e.y - this.cur.y) * n,
			p: this.cur.p + (e.p - this.cur.p) * n
		}, { ...this.cur };
	}
	get position() {
		return this.cur ? { ...this.cur } : null;
	}
}, Ee = class {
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
			let d = i.p + (e.p - i.p) * l, f = Math.max(.5, we(t, d) * t.spacing) - u, p = s * (1 - l);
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
function De(e) {
	let t = e >>> 0;
	return () => {
		t = t + 1831565813 >>> 0;
		let e = t;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
function Oe(e, t, n) {
	let r = we(t, e.p), i = t.sizeJitter > 0 ? 1 - t.sizeJitter * n() : (n(), 1), a = Math.max(.5, r * i), o = e.x, s = e.y, c = n() * Math.PI * 2, l = Math.sqrt(n());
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
var ke = class {
	constructor(e = 20, t = 64e6) {
		this.maxSteps = e, this.maxCost = t, this.past = [], this.future = [];
	}
	get canUndo() {
		return this.past.length > 0;
	}
	get canRedo() {
		return this.future.length > 0;
	}
	get undoDepth() {
		return this.past.length;
	}
	push(e, t) {
		this.past.push({
			v: e,
			cost: t
		}), this.future = [];
		let n = this.past.reduce((e, t) => e + t.cost, 0);
		for (; this.past.length > this.maxSteps || n > this.maxCost && this.past.length > 1;) n -= this.past.shift().cost;
	}
	undo(e, t) {
		let n = this.past.pop();
		return n ? (this.future.push({
			v: e,
			cost: t
		}), n.v) : null;
	}
	dropLast() {
		return this.past.pop()?.v ?? null;
	}
	redo(e, t) {
		let n = this.future.pop();
		return n ? (this.past.push({
			v: e,
			cost: t
		}), n.v) : null;
	}
	clear() {
		this.past = [], this.future = [];
	}
}, Ae = /* @__PURE__ */ new Map();
function je(e) {
	if (Ae.has(e)) return Ae.get(e) ?? null;
	Ae.size > 64 && Ae.clear();
	let t = null, n = _e(e);
	if (n) {
		let r = Infinity, i = Infinity, a = -Infinity, o = -Infinity;
		for (let { ring: e } of ye(n, .05)) for (let [t, n] of e) t < r && (r = t), t > a && (a = t), n < i && (i = n), n > o && (o = n);
		let s = Math.max(a - r, o - i);
		Number.isFinite(s) && s > 1e-9 && (t = {
			d: e,
			cx: (r + a) / 2,
			cy: (i + o) / 2,
			k: 1 / s
		});
	}
	return Ae.set(e, t), t;
}
function Me(e, t, n, r, i, a, o, s = 1) {
	e.save(), e.translate(r, i), o && e.rotate(o);
	let c = a * n.k;
	e.scale(c * s, c), e.translate(-n.cx, -n.cy), e.fill(t, "nonzero"), e.restore();
}
function Ne(e) {
	if (typeof e == "string") return e;
	if (e && typeof e == "object") {
		let t = e;
		if (typeof t.d == "string") return t.d;
		if (t.shape && typeof t.shape.d == "string") return t.shape.d;
	}
	return "";
}
// src/addons/paint/shapes.ts
var Pe = [
	"line",
	"arrow",
	"rect",
	"ellipse",
	"text",
	"badge",
	"pixelate"
];
function Fe(e) {
	return typeof e == "string" && Pe.includes(e);
}
function Ie(e) {
	return e !== "text" && e !== "badge";
}
function Le(e, t) {
	return Math.hypot(t.x - e.x, t.y - e.y);
}
function Re(e, t) {
	return {
		x: Math.min(e.x, t.x),
		y: Math.min(e.y, t.y),
		w: Math.abs(t.x - e.x),
		h: Math.abs(t.y - e.y)
	};
}
function ze(e) {
	return Math.max(12, Math.round(e * 4));
}
function Be(e) {
	return Math.max(10, Math.round(e * 2.6));
}
function Ve(e) {
	return Math.max(4, Math.round(e * 2));
}
function He(e, t, n) {
	let r = Le(e, t) || 1, i = (t.x - e.x) / r, a = (t.y - e.y) / r, o = Math.min(r, Math.max(12, n * 4)), s = o * .42, c = {
		x: t.x - i * o,
		y: t.y - a * o
	};
	return {
		base: c,
		left: {
			x: c.x - a * s,
			y: c.y + i * s
		},
		right: {
			x: c.x + a * s,
			y: c.y - i * s
		}
	};
}
function Ue(e, t) {
	let n = e.fillStyle;
	e.fillStyle = "#000000", e.fillStyle = t;
	let r = String(e.fillStyle);
	e.fillStyle = n;
	let i = 0, a = 0, o = 0, s = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(r), c = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(r);
	return s ? (i = parseInt(s[1], 16), a = parseInt(s[2], 16), o = parseInt(s[3], 16)) : c && (i = +c[1], a = +c[2], o = +c[3]), .299 * i + .587 * a + .114 * o > 150 ? "#000000" : "#ffffff";
}
var We = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
function Ge(e, t, n, r, i, a, o) {
	if (Ie(t) && Le(n, r) < 3) return !1;
	let s = Math.max(1, i.size);
	e.save(), e.globalCompositeOperation = "source-over", e.globalAlpha = Math.max(.02, Math.min(1, i.opacity)), e.strokeStyle = i.color, e.fillStyle = i.color, e.lineWidth = s, e.lineCap = "round", e.lineJoin = "round";
	let c = !0;
	switch (t) {
		case "line":
			e.beginPath(), e.moveTo(n.x, n.y), e.lineTo(r.x, r.y), e.stroke();
			break;
		case "arrow": {
			let t = He(n, r, s);
			e.beginPath(), e.moveTo(n.x, n.y), e.lineTo(t.base.x, t.base.y), e.stroke(), e.beginPath(), e.moveTo(r.x, r.y), e.lineTo(t.left.x, t.left.y), e.lineTo(t.right.x, t.right.y), e.closePath(), e.fill();
			break;
		}
		case "rect": {
			let t = Re(n, r);
			i.fill ? e.fillRect(t.x, t.y, t.w, t.h) : e.strokeRect(t.x, t.y, t.w, t.h);
			break;
		}
		case "ellipse": {
			let t = Re(n, r);
			e.beginPath(), e.ellipse(t.x + t.w / 2, t.y + t.h / 2, t.w / 2, t.h / 2, 0, 0, Math.PI * 2), i.fill ? e.fill() : e.stroke();
			break;
		}
		case "text": {
			let t = String(i.text ?? "").slice(0, 500).split("\n").filter((e, t, n) => e.trim() || n.length > 1);
			if (!t.some((e) => e.trim())) {
				c = !1;
				break;
			}
			let n = ze(s);
			e.font = `600 ${n}px ${We}`, e.textBaseline = "middle", e.textAlign = "left", e.strokeStyle = Ue(e, i.color), e.lineWidth = Math.max(2, n / 6), t.forEach((t, i) => {
				let a = r.y + i * n * 1.25;
				e.strokeText(t, r.x, a), e.fillText(t, r.x, a);
			});
			break;
		}
		case "badge": {
			let t = Be(s), n = Ue(e, i.color);
			e.beginPath(), e.arc(r.x, r.y, t, 0, Math.PI * 2), e.fill(), e.strokeStyle = n, e.lineWidth = Math.max(1.5, t / 9), e.stroke();
			let a = String(Math.max(0, Math.round(i.n)));
			e.fillStyle = n, e.font = `700 ${Math.round(t * (a.length > 2 ? .8 : a.length > 1 ? 1 : 1.25))}px ${We}`, e.textBaseline = "middle", e.textAlign = "center", e.fillText(a, r.x, r.y + t * .06);
			break;
		}
		case "pixelate": {
			let t = Re(n, r), i = Math.max(0, Math.floor(t.x)), l = Math.max(0, Math.floor(t.y)), u = Math.min(a, Math.ceil(t.x + t.w)), d = Math.min(o, Math.ceil(t.y + t.h)), f = u - i, p = d - l;
			if (f < 2 || p < 2) {
				c = !1;
				break;
			}
			let m = Ve(s), h = Math.max(1, Math.round(f / m)), g = Math.max(1, Math.round(p / m)), _ = document.createElement("canvas");
			_.width = h, _.height = g;
			let v = _.getContext("2d");
			if (!v) {
				c = !1;
				break;
			}
			v.imageSmoothingEnabled = !0, v.drawImage(e.canvas, i, l, f, p, 0, 0, h, g), e.globalAlpha = 1, e.imageSmoothingEnabled = !1, e.drawImage(_, 0, 0, h, g, i, l, f, p), e.imageSmoothingEnabled = !0;
			break;
		}
	}
	return e.restore(), c;
}
// src/shared/view2d.ts
var Ke = Math.PI / 12;
function qe(e) {
	if (!Number.isFinite(e)) return 0;
	let t = 2 * Math.PI, n = e % t;
	return n <= -Math.PI && (n += t), n > Math.PI && (n -= t), n;
}
function Je(e, t, n) {
	return Math.max(t, Math.min(n, Number.isFinite(e) ? e : 1));
}
function Ye(e, t, n, r) {
	if (!e || typeof e != "object") return { ...t };
	let i = e, a = (e, t) => i[e] !== "" && i[e] !== null && i[e] !== void 0 && Number.isFinite(Number(i[e])) ? Number(i[e]) : t;
	return {
		x: a("x", t.x),
		y: a("y", t.y),
		zoom: Je(a("zoom", t.zoom), n, r),
		rotation: qe(a("rotation", t.rotation))
	};
}
function Xe(e, t, n, r, i) {
	let a = t - r / 2, o = n - i / 2, s = Math.cos(e.rotation), c = Math.sin(e.rotation);
	return [e.x + (a * s + o * c) / e.zoom, e.y + (-a * c + o * s) / e.zoom];
}
function Ze(e, t, n) {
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
function Qe(e, t) {
	return [
		e[0] * t[0] + e[2] * t[1],
		e[1] * t[0] + e[3] * t[1],
		e[0] * t[2] + e[2] * t[3],
		e[1] * t[2] + e[3] * t[3],
		e[0] * t[4] + e[2] * t[5] + e[4],
		e[1] * t[4] + e[3] * t[5] + e[5]
	];
}
function $e(e) {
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
function et(e, t, n) {
	let r = Math.cos(e.rotation), i = Math.sin(e.rotation);
	return {
		...e,
		x: e.x - (t * r + n * i) / e.zoom,
		y: e.y - (-t * i + n * r) / e.zoom
	};
}
function tt(e, t, n, r, i, a, o, s, c) {
	let [l, u] = Xe(e, r, i, a, o), d = {
		x: 0,
		y: 0,
		zoom: Je(e.zoom * t, s, c),
		rotation: qe(e.rotation + n)
	}, [f, p] = Xe(d, r, i, a, o);
	return {
		...d,
		x: l - f,
		y: u - p
	};
}
function nt(e) {
	let t = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1, n = e.ctrlKey ? .01 : .0018;
	return Math.exp(-Math.max(-300, Math.min(300, e.deltaY * t)) * n);
}
function rt(e, t, n, r, i, a, o = .08) {
	if (!e || e.w <= 0 && e.h <= 0) return null;
	let s = Math.abs(Math.cos(r)), c = Math.abs(Math.sin(r)), l = e.w * s + e.h * c, u = e.w * c + e.h * s, d = t * (1 - 2 * o) / Math.max(l, 1e-12), f = n * (1 - 2 * o) / Math.max(u, 1e-12);
	return {
		x: e.x + e.w / 2,
		y: e.y + e.h / 2,
		zoom: Je(Math.min(d, f), i, a),
		rotation: qe(r)
	};
}
var it = class {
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
			let e = this.pinchOf(), t = et(this.host.view(), e.cx - this.pinch.cx, e.cy - this.pinch.cy);
			return t = tt(t, e.d / this.pinch.d, qe(e.a - this.pinch.a), e.cx, e.cy, n, r, i, a), this.pinch = e, this.host.setView(t, !1), !0;
		}
		return this.panId === e && (this.host.setView(et(this.host.view(), t.x - this.panLast.x, t.y - this.panLast.y), !1), this.panLast = t, !0);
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
		this.host.setView(tt(this.host.view(), nt(e), 0, t.x, t.y, n, r, i, a), !1);
	}
	zoomBy(e) {
		let { w: t, h: n } = this.host.size(), [r, i] = this.host.zoomRange();
		this.host.setView(tt(this.host.view(), e, 0, t / 2, n / 2, t, n, r, i), !0);
	}
	rotateBy(e) {
		let { w: t, h: n } = this.host.size(), [r, i] = this.host.zoomRange();
		this.host.setView(tt(this.host.view(), 1, e, t / 2, n / 2, t, n, r, i), !0);
	}
	straighten() {
		this.rotateBy(-this.host.view().rotation);
	}
	key(e) {
		if (e.ctrlKey || e.metaKey || e.altKey) return !1;
		if (e.key === "+" || e.key === "=") this.zoomBy(1.6);
		else if (e.key === "-") this.zoomBy(1 / 1.6);
		else if (e.key === "0") this.host.fit();
		else if (e.key === "r" || e.key === "R") this.rotateBy(e.shiftKey ? -Ke : Ke);
		else return !1;
		return !0;
	}
}, at = class e {
	constructor(e) {
		this.path = e, this.last = "";
	}
	static key(e) {
		return `${e.x},${e.y},${e.zoom},${e.rotation}`;
	}
	listen(t) {
		return T(this.path, (n) => {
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
}, ot = (e) => !!e && typeof e.pickAt == "function", st = null;
function ct(e, t, n) {
	if (!(e.width > 0 && e.height > 0) || t < 0 || n < 0 || t >= e.width || n >= e.height) return null;
	try {
		if (!st) {
			let e = document.createElement("canvas");
			e.width = e.height = 1, st = e.getContext("2d", { willReadFrequently: !0 });
		}
		if (!st) return null;
		st.clearRect(0, 0, 1, 1), st.drawImage(e, Math.floor(t), Math.floor(n), 1, 1, 0, 0, 1, 1);
		let r = st.getImageData(0, 0, 1, 1).data;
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
function lt(e, t = []) {
	for (let n of e.querySelectorAll("*")) (pe(n) || ot(n)) && t.push(n), n.shadowRoot && lt(n.shadowRoot, t);
	return t;
}
function ut(e) {
	if (e.hasAttribute("hidden-preview") || e.hasAttribute("hidden")) return !1;
	let t = getComputedStyle(e);
	return t.display !== "none" && t.visibility !== "hidden" && Number(t.opacity) > 0;
}
var dt = (e, t, n) => e.width > 0 && e.height > 0 && t >= e.left && t < e.right && n >= e.top && n < e.bottom;
function ft(e, t, n) {
	if (ot(e)) {
		let r = e.pickAt(t, n);
		if (r) return r;
	}
	if (!pe(e)) return null;
	let r = e.getFrameCanvas();
	if (!r) return null;
	let i = r.isConnected ? r.getBoundingClientRect() : e.getBoundingClientRect();
	if (!dt(i, t, n)) return null;
	let a = ct(r, (t - i.left) / i.width * r.width, (n - i.top) / i.height * r.height);
	return a ? { pixel: a } : null;
}
function pt(e, t, n = document) {
	let r = lt(n).filter((n) => dt(n.getBoundingClientRect(), e, t) && ut(n)).reverse(), i = 0, a = 0, o = 0, s = 0, c = !1;
	for (let n of r) {
		let r = ft(n, e, t);
		if (!r) continue;
		c = !0;
		let [l, u, d, f] = r.pixel, p = f / 255;
		if (s === 0 && r.exact && p >= .999) return mt(l, u, d);
		let m = (1 - s) * p;
		if (i += m * l, a += m * u, o += m * d, s += m, s >= .999) break;
	}
	if (!c) return null;
	let l = (1 - s) * 255;
	return mt(i + l, a + l, o + l);
}
var mt = (e, t, n) => "#" + [
	e,
	t,
	n
].map((e) => Math.round(Math.max(0, Math.min(255, e))).toString(16).padStart(2, "0")).join(""), ht = Math.PI / 2;
function gt(e, t) {
	if (!e && !t) return {
		azimuth: 0,
		altitude: ht
	};
	let n = Math.tan(e * Math.PI / 180), r = Math.tan(t * Math.PI / 180), i = Math.atan2(r, n), a = Math.atan(1 / Math.hypot(n, r));
	return {
		azimuth: i < 0 ? i + 2 * Math.PI : i,
		altitude: a
	};
}
function _t(e) {
	let t = e.pointerType === "pen", n = e, r = ht, i = 0, a = !1;
	t && (typeof n.altitudeAngle == "number" && typeof n.azimuthAngle == "number" && (n.altitudeAngle !== ht || n.azimuthAngle !== 0) ? (r = n.altitudeAngle, i = n.azimuthAngle, a = !0) : (e.tiltX || e.tiltY) && ({altitude: r, azimuth: i} = gt(e.tiltX || 0, e.tiltY || 0), a = !0));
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
function vt(e, t = 1, n = 0) {
	let r = Number.isFinite(t) && t > 0 ? Math.min(5, Math.max(.2, t)) : 1, i = Number.isFinite(n) ? Math.min(.95, Math.max(0, n)) : 0, a = Math.min(1, Math.max(0, e));
	return i + (1 - i) * a ** +r;
}
var yt = class {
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
}, bt = class {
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
}, xt = (e) => e === "draw" || e === "navigate" ? e : "auto", St = "sonic-paint", Ct = "images";
function wt(e) {
	let t = typeof e == "string" ? e.trim() : "";
	return /^[A-Za-z0-9._-]{1,64}$/.test(t) ? t : "";
}
function Tt(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.key == "string" && typeof Blob < "u" && t.blob instanceof Blob && t.blob.size > 0 && Number.isFinite(t.width) && Number.isFinite(t.height) && t.width > 0 && t.height > 0;
}
var Et = null;
function Dt() {
	return Et || (Et = new Promise((e, t) => {
		if (typeof indexedDB > "u") return t(/* @__PURE__ */ Error("stockage local indisponible"));
		let n = indexedDB.open(St, 1);
		n.onupgradeneeded = () => {
			n.result.createObjectStore(Ct, { keyPath: "key" });
		}, n.onsuccess = () => e(n.result), n.onerror = () => t(n.error ?? /* @__PURE__ */ Error("stockage local indisponible"));
	}), Et.catch(() => {
		Et = null;
	})), Et;
}
function Ot(e) {
	return new Promise((t, n) => {
		e.onsuccess = () => t(e.result), e.onerror = () => n(e.error ?? /* @__PURE__ */ Error("stockage local indisponible"));
	});
}
async function kt(e) {
	let t = await Ot((await Dt()).transaction(Ct, "readonly").objectStore(Ct).get(e));
	return Tt(t) ? t : null;
}
async function At(e) {
	await Ot((await Dt()).transaction(Ct, "readwrite").objectStore(Ct).put(e));
}
// src/addons/interactive/registry.ts
var jt = /* @__PURE__ */ new Map();
function Mt(e) {
	jt.set(e.id, e);
}
function Nt(e) {
	jt.delete(e);
}
function O(e, t) {
	let n = jt.get(e);
	n && n.dispatch({
		...t,
		t: t.t ?? performance.now()
	});
}
// src/shared/algo/fsm.ts
function Pt(e, t) {
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n) return;
		n = n[e];
	}
	return n;
}
function Ft(e, t) {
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
function It(e, t) {
	if (!e) return !0;
	for (let [n, r] of Object.entries(e)) if (!Ft(Pt(t, n), r)) return !1;
	return !0;
}
function Lt(e, t, n, r) {
	let i = e && typeof e == "object" ? e : {}, a = i.states ?? {}, o = typeof t == "string" && t ? t : String(i.initial ?? ""), s = typeof n == "string" ? n : n?.type;
	if (typeof s != "string") return o;
	for (let e of [o, "*"]) {
		let t = a[e]?.on?.[s];
		if (t !== void 0) for (let e of Array.isArray(t) ? t : [t]) {
			if (typeof e == "string") return e;
			if (e && typeof e == "object" && typeof e.target == "string" && It(e.when, r)) return e.target;
		}
	}
	return o;
}
// src/shared/algo/grid.ts
var Rt = 65536, zt = /* @__PURE__ */ new Map(), Bt = 16;
function Vt(e, t) {
	return e == null ? null : typeof e == "string" ? t === "rows" ? [...e] : [e] : Array.isArray(e) ? e.map((e) => typeof e == "number" ? e : String(e)) : typeof e == "number" ? [e] : null;
}
function Ht(e) {
	return JSON.stringify([
		e.walls ?? null,
		e.costs ?? null,
		e.opaque ?? null,
		!!e.diag,
		!!e.cut
	]);
}
function Ut(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function k(e, t = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("grille : liste de lignes attendue");
	let n = Ut(t), r = typeof e[0] == "string" ? "rows" : "matrix", i = r === "rows" ? e.join("\n") : JSON.stringify(e), a = `${r}|${Ht(n)}|${i}`, o = zt.get(a);
	if (o) return zt.delete(a), zt.set(a, o), o;
	let s = e.length, c = 0;
	for (let t of e) {
		let e = r === "rows" ? String(t).length : Array.isArray(t) ? t.length : 0;
		e > c && (c = e);
	}
	if (!c) throw Error("grille : lignes vides");
	if (c * s > 65536) throw Error(`grille trop grande : ${c}×${s} (${Rt} cases au plus)`);
	let l = new Set(Vt(n.walls, r) ?? (r === "rows" ? ["#"] : [1])), u = Vt(n.opaque, r), d = u ? new Set(u) : l, f = n.costs && typeof n.costs == "object" ? n.costs : {}, p = c * s, m = new Int32Array(p), h = new Float32Array(p), g = new Uint8Array(p), _ = [], v = /* @__PURE__ */ new Map(), y = [], b = [], x = Infinity, S = (e) => {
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
	return zt.set(a, w), zt.size > Bt && zt.delete(zt.keys().next().value), w;
}
function Wt(e) {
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
function Gt(e) {
	if (Array.isArray(e) && e.length && (Array.isArray(e[0]) || e[0] && typeof e[0] == "object")) {
		let t = [];
		for (let n of e) {
			let e = Wt(n);
			e && t.push(e);
		}
		return t;
	}
	let t = Wt(e);
	return t ? [t] : [];
}
function A(e, t, n) {
	return t >= 0 && n >= 0 && t < e.w && n < e.h;
}
var Kt = [
	1,
	0,
	-1,
	0
], qt = [
	0,
	1,
	0,
	-1
], Jt = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], Yt = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function Xt(e, t, n) {
	let r = e.w, i = e.h, a = e.cost, o = t % r, s = (t - o) / r, c = e.diag ? 8 : 4;
	for (let t = 0; t < c; t++) {
		let c = o + Jt[t], l = s + Yt[t];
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
function Zt(e, t, n) {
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
function Qt(e, t, n = e.values) {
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
function j(e, t) {
	let n = t % e.w;
	return [n, (t - n) / e.w];
}
// src/shared/algo/ops.ts
function $t(e, t, n = {}) {
	if (!A(e, t[0], t[1])) return [];
	let r = e.w, i = e.h, a = t[1] * r + t[0], o = n.match === "walkable";
	if (o && e.cost[a] === Infinity) return [];
	let s = e.code[a], c = Math.max(1, Math.min(n.max ?? Infinity, r * i)), l = new Uint8Array(r * i), u = new Int32Array(r * i), d = 0, f = 0;
	u[f++] = a, l[a] = 1;
	let p = n.diag ? 8 : 4;
	for (; d < f && f < c;) {
		let t = u[d++], n = t % r, a = (t - n) / r;
		for (let t = 0; t < p; t++) {
			let d = n + Jt[t], p = a + Yt[t];
			if (d < 0 || p < 0 || d >= r || p >= i) continue;
			let m = p * r + d;
			if (!l[m] && !(o ? e.cost[m] === Infinity : e.code[m] !== s) && (l[m] = 1, u[f++] = m, f >= c)) break;
		}
	}
	return Array.from(u.subarray(0, f));
}
function en(e, t = {}) {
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
		let n = o(t), r = d.get(n), [i, a] = j(e, t);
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
function tn(e, t, n = 4096) {
	let r = e.values.indexOf(t), i = [];
	if (r < 0) return i;
	for (let t = 0; t < e.code.length && i.length < n; t++) e.code[t] === r && i.push(j(e, t));
	return i;
}
function nn(e, t = 3, n = {}) {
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
		if (A(e, u, d) && e.code[d * e.w + u] === l) continue;
		let f = 1;
		for (; A(e, c + t * f, i + n * f) && e.code[(i + n * f) * e.w + c + t * f] === l;) f++;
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
function rn(e, t, n = "down") {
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
function an(e) {
	let t = /^\s*B([0-8]*)\s*\/\s*S([0-8]*)\s*$/i.exec(e), n = Array(9).fill(!1), r = Array(9).fill(!1);
	if (!t) throw Error(`règle d'automate invalide : ${e} (ex. B3/S23)`);
	for (let e of t[1]) n[+e] = !0;
	for (let e of t[2]) r[+e] = !0;
	return {
		born: n,
		survive: r
	};
}
function on(e, t, n, r, i = !1, a = !1) {
	let o = new Uint8Array(t * n);
	for (let s = 0; s < n; s++) for (let c = 0; c < t; c++) {
		let l = 0;
		for (let r = 0; r < 8; r++) {
			let o = c + Jt[r], u = s + Yt[r];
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
function sn(e, t, n = 256) {
	return [Math.max(1, Math.min(n, Math.floor(Number(e) || 0))), Math.max(1, Math.min(n, Math.floor(Number(t) || 0)))];
}
function cn(e, t, n, r = "backtracker") {
	let [i, a] = sn(e, t, 127), o = i * 2 + 1, s = a * 2 + 1, c = new Uint8Array(o * s), l = (e, t) => (2 * t + 1) * o + 2 * e + 1, u = (e, t) => c[l(e, t)] = 1, d = (e, t, n, r) => {
		u(e, t), u(n, r), c[(t + r + 1) * o + (e + n + 1)] = 1;
	}, f = i * a, p = (e) => {
		let t = e % i, n = (e - t) / i, r = [];
		for (let e = 0; e < 4; e++) {
			let o = t + Kt[e], s = n + qt[e];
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
		fn(r, n);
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
function ln(e, t, n, r = .45, i = 4, a = "B5678/S45678", o = !0) {
	let [s, c] = sn(e, t), l = new Uint8Array(s * c);
	for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) l[e * s + t] = +(t === 0 || e === 0 || t === s - 1 || e === c - 1 || n.next() < r);
	let u = an(a);
	for (let e = 0; e < Math.min(20, i); e++) l = on(l, s, c, u, !1, !0);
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
					let o = n + Kt[t], u = a + qt[t];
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
function un(e, t, n, r = {}) {
	let [i, a] = sn(e, t), o = Math.max(3, Math.floor(r.min ?? 4)), s = Math.max(o, Math.floor(r.max ?? 10)), c = Math.max(1, Math.min(8, Math.floor(r.depth ?? 4))), l = new Uint8Array(i * a), u = [], d = (e, t) => {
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
function dn(e, t, n, r, i = 2e3, a = 20) {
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
function fn(e, t) {
	for (let n = e.length - 1; n > 0; n--) {
		let r = t.int(n + 1), i = e[n];
		e[n] = e[r], e[r] = i;
	}
	return e;
}
function pn(e, t) {
	let n = 0;
	for (let t of e) t > 0 && (n += t);
	if (!(n > 0)) return -1;
	let r = t.next() * n;
	for (let t = 0; t < e.length; t++) if (e[t] > 0 && (r -= e[t], r < 0)) return t;
	for (let t = e.length - 1; t >= 0; t--) if (e[t] > 0) return t;
	return -1;
}
function mn(e, t) {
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
var hn = class {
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
}, gn = 1e5, _n = /* @__PURE__ */ new WeakMap();
function vn(e) {
	if (!e || typeof e != "object") throw Error("graphe : objet attendu");
	let t = _n.get(e);
	if (t) return t;
	let n = [], r = /* @__PURE__ */ new Map(), i = [], a = (e) => {
		let t = String(e), a = r.get(t);
		return a === void 0 && (a = n.length, r.set(t, a), n.push(t), i.push([])), a;
	}, o = 0, s = (e, t, n, r) => {
		let s = n == null ? 1 : Number(n);
		if (!(s >= 0) || !Number.isFinite(s)) return;
		if (++o > 1e5) throw Error(`graphe trop grand (${gn} arêtes au plus)`);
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
	return _n.set(e, l), l;
}
function yn(e, t, n = Infinity, r) {
	let i = e.names.length, a = new Float64Array(i).fill(Infinity), o = new Int32Array(i).fill(-1), s = new hn(64);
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
function bn(e, t, n) {
	let r = vn(e), i = r.index.get(String(t)), a = new Set((Array.isArray(n) ? n : [n]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0));
	if (i === void 0 || !a.size) return {
		found: !1,
		path: [],
		cost: null
	};
	let { dist: o, prev: s, end: c } = yn(r, [i], Infinity, a);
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
function xn(e, t, n) {
	let r = vn(e), { dist: i } = yn(r, (Array.isArray(t) ? t : [t]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0), n), a = {};
	return i.forEach((e, t) => {
		e !== Infinity && (a[r.names[t]] = e);
	}), a;
}
function Sn(e) {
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
var Cn = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function wn(e, t) {
	let n = e[0] - t[0], r = e[1] - t[1];
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
function Tn(e) {
	return Cn.map(([t, n]) => [e[0] + t, e[1] + n]);
}
function En(e, t) {
	let n = -e - t, r = Math.round(e), i = Math.round(t), a = Math.round(n), o = Math.abs(r - e), s = Math.abs(i - t), c = Math.abs(a - n);
	return o > s && o > c ? r = -i - a : s > c && (i = -r - a), [r + 0, i + 0];
}
function Dn(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t)));
	if (n === 0) return [[e[0], e[1]]];
	let r = [], i = [e[0] + Cn[4][0] * n, e[1] + Cn[4][1] * n];
	for (let e = 0; e < 6; e++) for (let t = 0; t < n; t++) r.push(i), i = [i[0] + Cn[e][0], i[1] + Cn[e][1]];
	return r;
}
function On(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t))), r = [];
	for (let t = 0; t <= n; t++) r.push(...Dn(e, t));
	return r;
}
function kn(e, t) {
	let n = wn(e, t), r = [], i = e[0] + 1e-6, a = e[1] + 1e-6, o = t[0] + 1e-6, s = t[1] + 1e-6;
	for (let e = 0; e <= n; e++) {
		let t = n === 0 ? 0 : e / n;
		r.push(En(i + (o - i) * t, a + (s - a) * t));
	}
	return r;
}
function An(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? [t * 1.5 * r, t * Math.sqrt(3) * (i + r / 2)] : [t * Math.sqrt(3) * (r + i / 2), t * 1.5 * i];
}
function jn(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? En(2 / 3 * r / t, (-r / 3 + Math.sqrt(3) / 3 * i) / t) : En((Math.sqrt(3) / 3 * r - i / 3) / t, 2 / 3 * i / t);
}
// src/shared/algo/interp.ts
var Mn = 1.70158, Nn = Mn * 1.525, Pn = 2.70158, Fn = 2 * Math.PI / 3, In = 2 * Math.PI / 4.5;
function Ln(e) {
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e -= 1.5 / n) * e + .75 : e < 2.5 / n ? t * (e -= 2.25 / n) * e + .9375 : t * (e -= 2.625 / n) * e + .984375;
}
var Rn = {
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
	inBack: (e) => Pn * e ** 3 - Mn * e * e,
	outBack: (e) => 1 + Pn * (e - 1) ** 3 + Mn * (e - 1) ** 2,
	inOutBack: (e) => e < .5 ? (2 * e) ** 2 * (7.189819 * e - Nn) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (e * 2 - 2) + Nn) + 2) / 2,
	inElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : -(2 ** (10 * e - 10)) * Math.sin((e * 10 - 10.75) * Fn),
	outElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : 2 ** (-10 * e) * Math.sin((e * 10 - .75) * Fn) + 1,
	inOutElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? -(2 ** (20 * e - 10) * Math.sin((20 * e - 11.125) * In)) / 2 : 2 ** (-20 * e + 10) * Math.sin((20 * e - 11.125) * In) / 2 + 1,
	inBounce: (e) => 1 - Ln(1 - e),
	outBounce: Ln,
	inOutBounce: (e) => e < .5 ? (1 - Ln(1 - 2 * e)) / 2 : (1 + Ln(2 * e - 1)) / 2,
	smoothstep: (e) => e * e * (3 - 2 * e),
	smootherstep: (e) => e * e * e * (e * (e * 6 - 15) + 10)
};
function zn(e, t) {
	let n = Rn[e];
	if (!n) throw Error(`courbe inconnue : ${e} (${Object.keys(Rn).join(", ")})`);
	return n(Math.min(1, Math.max(0, t)));
}
var Bn = (e, t, n) => e + (t - e) * n;
function Vn(e, t, n, r, i, a = !1) {
	let o = n === t ? 0 : (e - t) / (n - t);
	return a && (o = Math.min(1, Math.max(0, o))), r + (i - r) * o;
}
function Hn(e, t, n) {
	let r = Math.abs(n);
	return e < t ? Math.min(t, e + r) : Math.max(t, e - r);
}
function Un(e, t) {
	let n = (t - e) % 360;
	return n > 180 && (n -= 360), n <= -180 && (n += 360), n;
}
var Wn = (e, t, n) => e + Un(e, t) * n;
function Gn(e, t, n, r, i, a = Infinity) {
	let o = Math.max(1e-4, r), s = 2 / o, c = s * i, l = 1 / (1 + c + .48 * c * c + .235 * c * c * c), u = e - t, d = a * o;
	u = Math.min(d, Math.max(-d, u));
	let f = e - u, p = (n + s * u) * i, m = (n - s * p) * l, h = f + (u + p) * l;
	return t - e > 0 == h > t && (h = t, m = (h - t) / Math.max(i, 1e-6)), {
		value: h,
		velocity: m
	};
}
// src/shared/algo/sight.ts
function Kn(e, t, n = 4096) {
	let [r, i] = e, [a, o] = t, s = Math.abs(a - r), c = -Math.abs(o - i), l = r < a ? 1 : -1, u = i < o ? 1 : -1, d = s + c, f = [];
	for (let e = 0; e <= n && (f.push([r, i]), r !== a || i !== o); e++) {
		let e = 2 * d;
		e >= c && (d += c, r += l), e <= s && (d += s, i += u);
	}
	return f;
}
function qn(e, t, n, r = "see") {
	let i = Kn(t, n), a = r === "walk" ? i.length : i.length - 1;
	for (let t = 1; t < a; t++) {
		let [n, a] = i[t];
		if (!A(e, n, a)) return !1;
		let o = a * e.w + n;
		if (r === "see" ? e.opaque[o] : e.cost[o] === Infinity) return !1;
	}
	if (r === "walk" && e.diag && !e.cut) for (let t = 1; t < i.length; t++) {
		let [n, r] = i[t - 1], [a, o] = i[t];
		if (n !== a && r !== o && (e.cost[r * e.w + a] === Infinity || e.cost[o * e.w + n] === Infinity)) return !1;
	}
	return !0;
}
var Jn = [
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
function Yn(e, t, n) {
	let r = new Uint8Array(e.w * e.h), [i, a] = t;
	if (!A(e, i, a)) return r;
	r[a * e.w + i] = 1;
	let o = Math.max(0, Math.min(512, n)), s = (o + .5) * (o + .5), c = (t, n) => !A(e, t, n) || e.opaque[n * e.w + t] === 1, l = (t, n, u, d, f, p, m) => {
		if (n < u) return;
		let h = 0;
		for (let g = t; g <= o; g++) {
			let t = !1;
			for (let _ = -g, v = -g; _ <= 0; _++) {
				let y = (_ - .5) / (v + .5), b = (_ + .5) / (v - .5);
				if (n < b) continue;
				if (u > y) break;
				let x = i + _ * d + v * f, S = a + _ * p + v * m;
				_ * _ + v * v <= s && A(e, x, S) && (r[S * e.w + x] = 1), t ? c(x, S) ? h = b : (t = !1, n = h) : c(x, S) && g < o && (t = !0, l(g + 1, n, y, d, f, p, m), h = b);
			}
			if (t) break;
		}
	};
	for (let [e, t, n, r] of Jn) l(1, 1, 0, e, t, n, r);
	return r;
}
// src/shared/algo/path.ts
var Xn = 65536, Zn = new hn(1024), Qn = /* @__PURE__ */ new Float64Array(), $n = /* @__PURE__ */ new Int32Array(), er = /* @__PURE__ */ new Uint32Array(), tr = /* @__PURE__ */ new Uint32Array(), nr = 0;
function rr(e) {
	Qn.length < e && (Qn = new Float64Array(e), $n = new Int32Array(e), er = new Uint32Array(e), tr = new Uint32Array(e), nr = 0), nr = nr + 1 >>> 0, nr === 0 && (er.fill(0), tr.fill(0), nr = 1);
}
function ir(e, t, n, r = Xn) {
	let { w: i, h: a, diag: o, cut: s } = e, c = i * a, l = {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	};
	if (!t.length || !n.length) return l;
	rr(c);
	let u = Qn, d = $n, f = er, p = tr, m = nr, h = n.map((e) => e % i), g = n.map((e) => (e - e % i) / i), _ = new Set(n), v = e.minCost > 0 ? e.minCost : 1, y = (e) => {
		let t = e % i, n = (e - t) / i, r = Infinity;
		for (let e = 0; e < h.length; e++) {
			let i = Math.abs(t - h[e]), a = Math.abs(n - g[e]), s = o ? i + a + (Math.SQRT2 - 2) * Math.min(i, a) : i + a;
			s < r && (r = s);
		}
		return r * v;
	};
	Zn.clear();
	for (let e of t) e < 0 || e >= c || (u[e] = 0, d[e] = -1, f[e] = m, Zn.push(e, y(e)));
	let b = 0, x = -1;
	for (; Zn.size && b < r;) {
		let t = Zn.pop();
		if (p[t] === m) continue;
		if (p[t] = m, b++, _.has(t)) {
			x = t;
			break;
		}
		let n = t % i, r = (t - n) / i, c = u[t], l = o ? 8 : 4;
		for (let o = 0; o < l; o++) {
			let l = n + ar[o], h = r + or[o];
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
			(f[g] !== m || v < u[g]) && (f[g] = m, u[g] = v, d[g] = t, Zn.push(g, v + y(g) * 1.0000001));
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
var ar = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], or = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function sr(e) {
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
function cr(e, t) {
	return A(e, t[0], t[1]) ? t[1] * e.w + t[0] : -1;
}
function lr(e, t, n, r = Xn) {
	let i = cr(e, t), a = n.map((t) => cr(e, t)).filter((t) => t >= 0 && e.cost[t] !== Infinity);
	return i < 0 ? {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	} : ir(sr(e), [i], a, r);
}
function ur(e, t) {
	if (t.length < 3) return t.slice();
	let n = [t[0]], r = t[0];
	for (let i = 2; i < t.length; i++) qn(e, j(e, r), j(e, t[i]), "walk") || (r = t[i - 1], n.push(r));
	return n.push(t[t.length - 1]), n;
}
function dr(e, t, n = Infinity) {
	let r = e.w * e.h, i = new Float64Array(r).fill(Infinity), a = new hn(256);
	for (let n of t) {
		let t = cr(e, n);
		t < 0 || e.cost[t] === Infinity || (i[t] = 0, a.push(t, 0));
	}
	for (; a.size;) {
		let t = a.peekPriority(), r = a.pop();
		t > i[r] || Xt(e, r, (e, r) => {
			let o = t + r;
			o <= n && o < i[e] && (i[e] = o, a.push(e, o));
		});
	}
	return i;
}
var fr = /* @__PURE__ */ new Map(), pr = 8;
function mr(e, t) {
	let n = `${e.key}|${t.map((e) => e.join(",")).join(";")}`, r = fr.get(n);
	return r ? (fr.delete(n), fr.set(n, r), r) : (r = dr(e, t), fr.set(n, r), fr.size > pr && fr.delete(fr.keys().next().value), r);
}
function hr(e, t, n, r = !1) {
	let i = cr(e, n);
	if (i < 0 || !Number.isFinite(t[i]) || !r && t[i] === 0) return n;
	let a = i, o = r ? -t[i] : t[i], s = Infinity;
	return Xt(e, i, (e, n) => {
		let c = t[e];
		if (!Number.isFinite(c)) return;
		let l = r ? -c : c;
		(l < o - 1e-9 || a !== i && Math.abs(l - o) <= 1e-9 && n < s) && (a = e, o = l, s = n);
	}), j(e, a);
}
function gr(e, t, n) {
	let r = dr(e, [t], n), i = [];
	for (let t = 0; t < r.length; t++) if (r[t] !== Infinity) {
		let [n, a] = j(e, t);
		i.push([
			n,
			a,
			Math.round(r[t] * 1e3) / 1e3
		]);
	}
	return i;
}
// src/shared/algo/rng.ts
var M = class {
	constructor(e) {
		this.seed = _r(e);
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
function _r(e) {
	if (typeof e == "string") {
		let t = 2166136261;
		for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
		return t >>> 0;
	}
	let t = Number(e);
	return Number.isFinite(t) ? t >>> 0 : 0;
}
// src/shared/algo/board.ts
var vr = [
	[1, 0],
	[0, 1],
	[1, 1],
	[1, -1]
];
function yr(e, t, n, r = {}) {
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
	for (let e = 0; e < a; e++) for (let t = 0; t < o; t++) for (let [n, r] of vr) {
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
function br(e, t = e.cells) {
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
function xr(e, t, n) {
	let r = t[n], i = n % e.w, a = (n - i) / e.w;
	for (let [n, o] of vr) {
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
function Sr(e, t = e.cells) {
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
function Cr(e, t, n) {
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
var wr = 1e9;
function Tr(e, t = 12, n = 40) {
	let r = e.cells.slice(), i = performance.now(), a = 0, o = !1, s = /* @__PURE__ */ new Map(), c = (t, l, u, d, f) => {
		if (!(++a & 63) && performance.now() - i > n && (o = !0), o) return 0;
		let p = Sr(e, r);
		if (!p.length) return 0;
		if (l === 0) return Cr(e, r, t);
		let m = l > 2 ? r.join("") + t : "";
		if (m) {
			let e = s.get(m);
			if (e && e.d >= l) return e.v;
		}
		let h = -Infinity;
		for (let n of p) {
			r[n] = t;
			let i = xr(e, r, n) ? wr - f : -c(3 - t, l - 1, -d, -u, f + 1);
			if (r[n] = 0, o) return 0;
			if (i > h && (h = i), i > u && (u = i), u >= d) break;
		}
		return m && s.size < 2e5 && s.set(m, {
			d: l,
			v: h
		}), h;
	}, l = Sr(e, r);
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
		let n = xr(e, r, t);
		if (r[t] = 0, n) return {
			move: t,
			score: wr,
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
function Er(e, t, n = 3e3, r = 40) {
	let i = Sr(e), a = (t, n, r, i, a) => ({
		move: t,
		parent: n,
		kids: [],
		untried: a ? [] : Sr(e, i),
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
			n = i, l[n.move] = n.who, xr(e, l, n.move) && (r = n.who);
		}
		if (!r && n.untried.length) {
			let i = t.int(n.untried.length), o = n.untried[i];
			n.untried[i] = n.untried[n.untried.length - 1], n.untried.pop();
			let s = 3 - n.who;
			l[o] = s;
			let c = xr(e, l, o), u = a(o, n, s, l, c);
			n.kids.push(u), n = u, c && (r = s);
		}
		let i = 3 - n.who;
		if (!r) {
			if (e.gravity) for (; !r;) {
				let n = Sr(e, l);
				if (!n.length) break;
				let a = n[t.int(n.length)];
				l[a] = i, xr(e, l, a) && (r = i), i = 3 - i;
			}
			else {
				let n = 0;
				for (let e = 0; e < l.length; e++) l[e] || (u[n++] = e);
				for (; !r && n;) {
					let a = t.int(n), o = u[a];
					u[a] = u[--n], l[o] = i, xr(e, l, o) && (r = i), i = 3 - i;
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
function Dr(e, t, n, r, i = 0, a = "euclid") {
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
function Or(e) {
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
function kr(e) {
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
function Ar(e, t) {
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
var jr = [
	1,
	0,
	-1,
	0
], Mr = [
	0,
	1,
	0,
	-1
];
function Nr(e, t, n, r, i = {}) {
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
			let c = t + jr[r], u = e + Mr[r];
			i.wrapSample && (c = (c + o) % o, u = (u + a) % a), u < 0 || u >= a || c < 0 || c >= s[u].length || (f[r][n] |= 1 << l.get(s[u][c]));
		}
	}
	let p = d === 32 ? 4294967295 : (1 << d) - 1, m = u.map((e) => Math.log(e)), h = t * n, g = Math.max(1, Math.min(20, i.tries ?? 8)), _ = (e) => (e -= e >>> 1 & 1431655765, e = (e & 858993459) + (e >>> 2 & 858993459), (e + (e >>> 4) & 252645135) * 16843009 >>> 24);
	for (let e = 0; e < g; e++) {
		let e = new Uint32Array(h).fill(p >>> 0), a = 0, o = 0;
		for (let e = 0; e < d; e++) a += u[e], o += u[e] * m[e];
		let s = new Float64Array(h).fill(a), g = new Float64Array(h).fill(o), v = new Uint8Array(h).fill(d), y = new Float64Array(h);
		for (let e = 0; e < h; e++) y[e] = r.next() * 1e-6;
		let b = [], x = (e) => Math.log(s[e]) - g[e] / s[e] + y[e], S = new hn(h * 2), C = !0, w = (t, n) => {
			let r = (e[t] & n) >>> 0;
			if (r === e[t]) return !0;
			for (let n = (e[t] & ~r) >>> 0; n; n &= n - 1) {
				let e = 31 - Math.clz32(n & -n);
				s[t] -= u[e], g[t] -= u[e] * m[e];
			}
			return e[t] = r, v[t] = _(r), r ? (v[t] > 1 && S.push(t, x(t)), b.push(t), !0) : !1;
		}, ee = () => {
			for (; b.length;) {
				let r = b.pop(), a = r % t, o = (r - a) / t;
				for (let s = 0; s < 4; s++) {
					let c = a + jr[s], l = o + Mr[s];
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
		})), C &&= ee(), !C)) return null;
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
			C = w(t, 1 << o) && ee();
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
var Pr = (e) => Math.round(e * 100) / 100 + 0;
function Fr(e, t, n = {}) {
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
		let t = Ir(e.map((t, n) => {
			let r = e[(n + 1) % e.length];
			return [(t[0] + r[0]) / 2, (t[1] + r[1]) / 2];
		}));
		if (t.length < 3) continue;
		let n = Rr(t);
		if (Math.abs(n) < S) continue;
		let r = t;
		for (let e = 0; e < C; e++) r = Lr(r);
		w.push({
			points: r.map(([e, t]) => [Pr(e * y + b), Pr(t * y + x)]),
			hole: n < 0,
			depth: 0,
			area: Pr(Math.abs(n) * y * y)
		});
	}
	for (let e of w) {
		let t = e.points[0], n = 0;
		for (let r of w) r !== e && r.area > e.area && zr(t, r.points) && n++;
		e.depth = n;
	}
	return w.sort((e, t) => e.depth - t.depth || t.area - e.area);
}
function Ir(e) {
	let t = e.length, n = [];
	for (let r = 0; r < t; r++) {
		let i = e[(r - 1 + t) % t], a = e[r], o = e[(r + 1) % t];
		(a[0] - i[0]) * (o[1] - a[1]) - (a[1] - i[1]) * (o[0] - a[0]) !== 0 && n.push(a);
	}
	return n;
}
function Lr(e) {
	let t = [], n = e.length;
	for (let r = 0; r < n; r++) {
		let i = e[r], a = e[(r + 1) % n];
		t.push([i[0] * .75 + a[0] * .25, i[1] * .75 + a[1] * .25], [i[0] * .25 + a[0] * .75, i[1] * .25 + a[1] * .75]);
	}
	return t;
}
function Rr(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r[0] * i[1] - i[0] * r[1];
	}
	return -t / 2;
}
function zr(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
// src/shared/algo/jsonata.ts
var N = (e) => Ut(e), P = (e, t) => Number.isFinite(Number(e)) && e !== null && e !== "" ? Number(e) : t, Br = (e, t) => t.map((t) => j(e, t)), F = (e, t) => {
	let n = Wt(e);
	if (!n) throw Error(`${t} : case [x, y] attendue`);
	return n;
}, Vr = (e) => Math.round(e * 1e3) / 1e3, I = (e, t) => e.kind === "rows" ? String(t ?? "").slice(0, 1) || " " : typeof t == "number" ? t : String(t);
function Hr(e, t, n, r, i) {
	let a = [];
	for (let o = 0; o < n; o++) {
		let n = "";
		for (let a = 0; a < t; a++) n += e[o * t + a] ? r : i;
		a.push(n);
	}
	return a;
}
function Ur(e, t, n) {
	let r = k(e, n), i = Wt(t);
	if (!(!i || i[0] < 0 || i[1] < 0 || i[0] >= r.w || i[1] >= r.h)) return r.values[r.code[i[1] * r.w + i[0]]];
}
function Wr(e, t, n) {
	let r = k(e), i = /* @__PURE__ */ new Map();
	for (let e of Gt(t)) e[0] >= 0 && e[1] >= 0 && e[0] < r.w && e[1] < r.h && i.set(e[1] * r.w + e[0], I(r, n));
	return Zt(e, r, i);
}
function Gr(e, t) {
	let n = k(e);
	return tn(n, I(n, t));
}
function Kr(e, t, n) {
	let r = k(e, n), i = N(n);
	return Br(r, $t(r, F(t, "$gridFlood"), {
		diag: !!i.diag,
		match: i.match === "walkable" ? "walkable" : "same",
		max: P(i.max, Infinity)
	}));
}
function qr(e, t, n, r) {
	let i = k(e, r), a = N(r), o = I(i, n), s = $t(i, F(t, "$gridFill"), {
		diag: !!a.diag,
		match: a.match === "walkable" ? "walkable" : "same",
		max: P(a.max, Infinity)
	});
	return Zt(e, i, new Map(s.map((e) => [e, o])));
}
function Jr(e, t) {
	let n = k(e, t), r = N(t), i = r.values == null ? null : (Array.isArray(r.values) ? r.values : n.kind === "rows" ? [...String(r.values)] : [r.values]).map((e) => I(n, e)), { labels: a, list: o } = en(n, {
		diag: !!r.diag,
		values: i
	}), s = o.map((e) => ({ ...e }));
	if (r.cells) {
		let e = s.map(() => []);
		for (let t = 0; t < a.length; t++) a[t] >= 0 && e[a[t]].length < 4096 && e[a[t]].push(j(n, t));
		s.forEach((t, n) => t.cells = e[n]);
	}
	return s;
}
function Yr(e, t, n, r) {
	let i = k(e, r), a = N(r), o = lr(i, F(t, "$gridPath"), Gt(n), Math.min(Xn, P(a.maxVisits, Xn))), s = o.found && a.smooth ? ur(i, o.cells) : o.cells;
	return {
		found: o.found,
		path: Br(i, s),
		cost: o.found ? Vr(o.cost) : null,
		visited: o.visited
	};
}
function Xr(e, t, n) {
	let r = k(e, n), i = dr(r, Gt(t), P(N(n).max, Infinity)), a = [];
	for (let e = 0; e < r.h; e++) {
		let t = [];
		for (let n = 0; n < r.w; n++) {
			let a = i[e * r.w + n];
			t.push(a === Infinity ? -1 : Vr(a));
		}
		a.push(t);
	}
	return a;
}
function Zr(e, t, n, r) {
	let i = k(e, r);
	return hr(i, mr(i, Gt(n)), F(t, "$gridNext"), !!N(r).flee);
}
function Qr(e, t, n, r) {
	return gr(k(e, r), F(t, "$gridReach"), P(n, 0));
}
function $r(e, t) {
	return Kn(F(e, "$gridLine"), F(t, "$gridLine"));
}
function ei(e, t, n, r) {
	return qn(k(e, r), F(t, "$gridSight"), F(n, "$gridSight"), N(r).walk ? "walk" : "see");
}
function ti(e, t, n, r) {
	let i = k(e, r), a = N(r), o = Yn(i, F(t, "$gridFov"), P(n, 8));
	if (a.as === "mask") {
		let e = String(a.on ?? "1").slice(0, 1) || "1", t = String(a.off ?? "0").slice(0, 1) || "0";
		return Array.isArray(a.into) && a.into.forEach((t, n) => {
			let r = String(t);
			for (let t = 0; t < Math.min(r.length, i.w) && n < i.h; t++) r[t] === e && (o[n * i.w + t] = 1);
		}), Hr(o, i.w, i.h, e, t);
	}
	let s = [];
	for (let e = 0; e < o.length; e++) o[e] && s.push(j(i, e));
	return s;
}
function ni(e, t, n) {
	let r = k(e), i = N(n), a = i.ignore == null ? [] : (Array.isArray(i.ignore) ? i.ignore : r.kind === "rows" ? [...String(i.ignore)] : [i.ignore]).map((e) => I(r, e));
	return nn(r, P(t, 3), {
		diag: !!i.diag,
		ignore: a
	});
}
function ri(e, t, n, r) {
	let i = k(e, r), a = n === "up" || n === "left" || n === "right" ? n : "down", o = rn(i, I(i, t), a);
	return o ? Qt(i, o) : e;
}
function ii(e, t, n) {
	let r = k(e), i = N(n), a = I(r, i.alive ?? (r.kind === "rows" ? "#" : 1)), o = I(r, i.dead ?? (r.kind === "rows" ? "." : 0)), s = r.values.indexOf(a), c = new Uint8Array(r.w * r.h);
	for (let e = 0; e < c.length; e++) c[e] = +(r.code[e] === s);
	let l = an(typeof t == "string" && t ? t : "B3/S23"), u = Math.max(1, Math.min(64, Math.floor(P(i.steps, 1))));
	for (let e = 0; e < u; e++) c = on(c, r.w, r.h, l, !!i.wrap, i.edge === "alive");
	return Qt(r, c, [o, a]);
}
function ai(e, t) {
	let n = N(t), r = k(e, t), i;
	if (n.values == null) i = (e) => r.cost[e] === Infinity;
	else {
		let e = (Array.isArray(n.values) ? n.values : r.kind === "rows" ? [...String(n.values)] : [n.values]).map((e) => I(r, e)), t = new Set(e.map((e) => r.values.indexOf(e)).filter((e) => e >= 0));
		i = (e) => t.has(r.code[e]);
	}
	let a = Array.isArray(n.offset) ? [P(n.offset[0], 0), P(n.offset[1], 0)] : void 0, o = Fr(r, i, {
		border: n.border === "fill" ? "fill" : "empty",
		smooth: P(n.smooth, 2),
		scale: P(n.scale, 1),
		offset: a,
		minArea: P(n.minArea, 0)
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
			z: P(s.z, 0) + e.depth
		};
		return s.stroke && (n.stroke = s.stroke), s.line != null && (n.line = s.line), s.layer && (n.layer = s.layer), n;
	});
}
function oi(e, t, n, r) {
	return Hr(e, t, n, String(r.floor ?? ".").slice(0, 1) || ".", String(r.wall ?? "#").slice(0, 1) || "#");
}
function si(e, t, n, r) {
	let i = N(r), a = [
		"backtracker",
		"prim",
		"kruskal",
		"wilson"
	].includes(String(i.algo)) ? i.algo : "backtracker", o = cn(e, t, new M(n), a);
	return oi(o.open, o.w, o.h, i);
}
function ci(e, t, n, r) {
	let i = N(r), a = Math.max(1, Math.min(256, Math.floor(P(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(P(t, 1))));
	return oi(ln(a, o, new M(n), P(i.fill, .45), P(i.steps, 4), typeof i.rule == "string" ? i.rule : void 0, i.keep !== "all"), a, o, i);
}
function li(e, t, n, r) {
	let i = N(r), a = un(e, t, new M(n), {
		min: P(i.min, 4),
		max: P(i.max, 10),
		depth: P(i.depth, 4)
	});
	return {
		rows: oi(a.floor, a.w, a.h, i),
		rooms: a.rooms
	};
}
function ui(e, t, n, r, i) {
	return dn(e, t, n, new M(r), P(N(i).max, 2e3));
}
function di(e, n, i) {
	let o = N(i), s = new M(o.seed ?? 0).next() * 1e3, c = P(o.scale, 1), l = Math.max(1, Math.min(8, Math.floor(P(o.octaves, 4)))), u = P(e, 0) * c + s, d = P(n, 0) * c - s * .7;
	return Vr(o.kind === "ridge" ? r(u, d, l) : o.kind === "warp" ? t(u, d, P(o.warp, .8), l) : a(u, d, s * .37, l));
}
function fi(e, t, n) {
	let r = N(n), i = Math.max(1, Math.min(256, Math.floor(P(e, 1)))), a = Math.max(1, Math.min(256, Math.floor(P(t, 1)))), o = P(r.scale, .1), s = Array.isArray(r.levels) ? r.levels.filter(Array.isArray).map((e) => [P(e[0], Infinity), String(e[1] ?? "?").slice(0, 1)]) : null, c = {
		...r,
		scale: o
	}, l = [];
	for (let e = 0; e < a; e++) if (s) {
		let t = "";
		for (let n = 0; n < i; n++) {
			let r = di(n, e, c), i = s.find(([e]) => r < e) ?? s[s.length - 1];
			t += i ? i[1] : "?";
		}
		l.push(t);
	} else {
		let t = [];
		for (let n = 0; n < i; n++) t.push(di(n, e, c));
		l.push(t);
	}
	return l;
}
function pi(e, t, n, r, i) {
	if (!Array.isArray(e) || !e.length) throw Error("$genWfc : exemple attendu (lignes de texte)");
	let a = N(i), o = Math.max(1, Math.min(128, Math.floor(P(t, 1)))), s = Math.max(1, Math.min(128, Math.floor(P(n, 1)))), c = Array.isArray(a.fixed) ? a.fixed.map(String) : void 0, l = Nr(e.map(String), o, s, new M(r), {
		periodic: !!a.periodic,
		wrapSample: !!a.wrapSample,
		fixed: c,
		tries: P(a.tries, 8)
	});
	if (!l) throw Error(c ? "$genWfc : cases imposées incompatibles avec l'exemple" : "$genWfc : pas de solution trouvée (autre graine, exemple plus riche)");
	return l;
}
function mi(e, t, n, r) {
	let i = N(r), a = Math.max(1, Math.min(256, Math.floor(P(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(P(t, 1)))), s = Dr(a, o, new M(n), P(i.count, 8), P(i.relax, 0), i.metric === "manhattan" ? "manhattan" : "euclid"), c = [...String(i.values ?? "abcdefghijklmnopqrstuvwxyz")], l = [];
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
function hi(e, t) {
	if (!Array.isArray(e)) throw Error(`${t} : liste de points [x, y] attendue`);
	return e.map((e) => {
		let t = Array.isArray(e) ? e : [e?.x, e?.y];
		return [P(t[0], 0), P(t[1], 0)];
	});
}
function gi(e) {
	let t = Or(hi(e, "$delaunay"));
	return {
		triangles: t,
		edges: kr(t)
	};
}
function _i(e) {
	let t = hi(e, "$mst");
	if (t.length < 2) return [];
	let n = t.length === 2 ? [[0, 1]] : kr(Or(t));
	if (!n.length) {
		let e = t.map((e, t) => t).sort((e, n) => t[e][0] - t[n][0] || t[e][1] - t[n][1]);
		n = e.slice(1).map((t, n) => [e[n], t]);
	}
	let r = n.map(([e, n]) => [
		e,
		n,
		Math.hypot(t[e][0] - t[n][0], t[e][1] - t[n][1])
	]);
	return Ar(t.length, r).map(([e, t, n]) => [
		e,
		t,
		Vr(n)
	]);
}
function vi(e) {
	return {
		n: e.n == null ? void 0 : P(e.n, 3),
		gravity: !!e.gravity,
		empty: typeof e.empty == "string" ? e.empty : void 0
	};
}
var yi = (e, t) => [t % e.w, Math.floor(t / e.w)];
function bi(e, t) {
	let n = typeof t.empty == "string" ? t.empty.slice(0, 1) : ".";
	for (let t of Array.isArray(e) ? e : []) for (let e of String(t)) if (e !== n) return e;
	return "x";
}
function xi(e, t) {
	let n = N(t), r = yr(e, bi(e, n), void 0, vi(n)), i = br(r);
	return {
		winner: i.who ? r.chars[i.who] : null,
		line: i.line.map((e) => yi(r, e)),
		draw: !i.who && !Sr(r).length
	};
}
function Si(e, t) {
	let n = N(t), r = yr(e, bi(e, n), void 0, vi(n));
	return br(r).who ? [] : Sr(r).map((e) => yi(r, e));
}
function Ci(e, t, n, r) {
	let i = N(r), a = String(n ?? "x").slice(0, 1), o = yr(e, a, void 0, vi(i)), s = P(Array.isArray(t) ? t[0] : t, -1), c = -1;
	if (o.gravity) {
		for (let e = o.h - 1; e >= 0; e--) if (s >= 0 && s < o.w && !o.cells[e * o.w + s]) {
			c = e * o.w + s;
			break;
		}
	} else {
		let e = Wt(t);
		e && e[0] >= 0 && e[1] >= 0 && e[0] < o.w && e[1] < o.h && !o.cells[e[1] * o.w + e[0]] && (c = e[1] * o.w + e[0]);
	}
	return c < 0 ? e : Zt(e, k(e), /* @__PURE__ */ new Map([[c, a]]));
}
function wi(e, t, n) {
	let r = N(n), i = yr(e, String(t ?? "x").slice(0, 1), typeof r.opponent == "string" ? r.opponent : void 0, vi(r));
	if (br(i).who) return null;
	let a = Sr(i);
	if (!a.length) return null;
	let o = Math.max(1, Math.min(200, P(r.ms, 40))), s;
	if (r.algo === "mcts") {
		let e = i.cells, t = -1;
		for (let n of [1, 2]) {
			for (let r of a) {
				e[r] = n;
				let a = br(i, e).who === n;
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
		} : Er(i, new M(r.seed ?? 1), Math.max(1, Math.min(1e5, P(r.iterations, 3e3))), o);
	} else s = Tr(i, Math.max(1, Math.min(20, P(r.depth, 12))), o);
	if (s.move < 0) return null;
	let c = Math.abs(s.score) >= 1e8 ? s.score > 0 ? "win" : "loss" : Vr(s.score);
	return {
		move: yi(i, s.move),
		column: s.move % i.w,
		score: c,
		depth: s.depth,
		nodes: s.nodes
	};
}
function Ti(e, t) {
	let n = new M(t), r = Array.isArray(e) ? e.slice() : [];
	return fn(r, n), {
		value: r,
		seed: n.seed
	};
}
function Ei(e, t, n) {
	let r = new M(t), i = Array.isArray(e) ? e : [];
	if (!i.length) return {
		value: null,
		index: -1,
		seed: r.seed
	};
	let a;
	return a = Array.isArray(n) ? pn(i.map((e, t) => P(n[t], 0)), r) : typeof n == "string" ? pn(i.map((e) => P(e?.[n], 0)), r) : r.int(i.length), {
		value: a >= 0 ? i[a] : null,
		index: a,
		seed: r.seed
	};
}
function Di(e, t, n) {
	let r = new M(n), i = Array.isArray(e) ? e.slice() : [];
	return i.length || (i = fn(Array.isArray(t) ? t.slice() : [], r)), {
		value: i.length ? i.shift() : null,
		bag: i,
		seed: r.seed
	};
}
function Oi(e, t) {
	let n = new M(t);
	return {
		...mn(String(e ?? ""), n),
		seed: n.seed
	};
}
var ki = (e, t) => F(e, t);
function Ai(e, t) {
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
function ji(e) {
	let t = (t, n) => e.registerFunction(t, n);
	t("gridGet", Ur), t("gridSet", Wr), t("gridFind", Gr), t("gridFlood", Kr), t("gridFill", qr), t("gridRegions", Jr), t("gridPath", Yr), t("gridDistance", Xr), t("gridNext", Zr), t("gridReach", Qr), t("gridLine", $r), t("gridSight", ei), t("gridFov", ti), t("gridMatches", ni), t("gridFall", ri), t("gridLife", ii), t("gridContours", ai), t("overwrite", Ai), t("genMaze", si), t("genCave", ci), t("genDungeon", li), t("genPoisson", ui), t("genNoise", fi), t("noise", di), t("genWfc", pi), t("genVoronoi", mi), t("delaunay", gi), t("mst", _i), t("boardWinner", xi), t("boardMoves", Si), t("boardPlay", Ci), t("boardBest", wi), t("shuffled", Ti), t("pick", Ei), t("bag", Di), t("roll", Oi), t("lerp", (e, t, n) => Bn(P(e, 0), P(t, 0), P(n, 0))), t("remap", (e, t, n, r, i, a) => Vn(P(e, 0), P(t, 0), P(n, 1), P(r, 0), P(i, 1), !!a)), t("ease", (e, t) => zn(String(e ?? "linear"), P(t, 0))), t("approach", (e, t, n) => Hn(P(e, 0), P(t, 0), P(n, 0))), t("angleDelta", (e, t) => Un(P(e, 0), P(t, 0))), t("angleLerp", (e, t, n) => Wn(P(e, 0), P(t, 0), P(n, 0))), t("damp", (e, t, n, r, i, a) => Gn(P(e, 0), P(t, 0), P(n, 0), P(r, .2), P(i, 1 / 60), P(a, Infinity)));
	let n = Math.PI / 180, r = (e) => Number.isFinite(e) ? Math.round(e * 1e6) / 1e6 + 0 : e;
	t("sin", (e) => r(Math.sin(P(e, 0) * n))), t("cos", (e) => r(Math.cos(P(e, 0) * n))), t("tan", (e) => r(Math.tan(P(e, 0) * n))), t("asin", (e) => r(Math.asin(Math.max(-1, Math.min(1, P(e, 0)))) / n)), t("acos", (e) => r(Math.acos(Math.max(-1, Math.min(1, P(e, 0)))) / n)), t("atan2", (e, t) => r(Math.atan2(P(e, 0), P(t, 0)) / n)), t("polar", (e, t, i, a) => {
		let o = P(e, 0), s = P(t, 0) * n;
		return [r(P(i, 0) + o * Math.cos(s)), r(P(a, 0) + o * Math.sin(s))];
	}), t("fsm", Lt), t("hexDistance", (e, t) => wn(ki(e, "$hexDistance"), ki(t, "$hexDistance"))), t("hexNeighbors", (e) => Tn(ki(e, "$hexNeighbors"))), t("hexRing", (e, t) => Dn(ki(e, "$hexRing"), P(t, 1))), t("hexRange", (e, t) => On(ki(e, "$hexRange"), P(t, 1))), t("hexLine", (e, t) => kn(ki(e, "$hexLine"), ki(t, "$hexLine"))), t("hexToPixel", (e, t, n) => An(ki(e, "$hexToPixel"), P(t, 1), n === "flat" ? "flat" : "pointy").map(Vr)), t("hexFromPixel", (e, t, n) => {
		let r = Array.isArray(e) ? e : [0, 0];
		return jn([P(r[0], 0), P(r[1], 0)], P(t, 1), n === "flat" ? "flat" : "pointy");
	}), t("graphPath", bn), t("graphReach", (e, t, n) => xn(e, t, P(n, Infinity))), t("topoSort", Sn);
}
// src/addons/interactive/helpers.ts
function Mi(e) {
	let t = ((Number(e) || 0) >>> 0) + 1831565813 >>> 0, n = t;
	return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), {
		value: ((n ^ n >>> 14) >>> 0) / 4294967296,
		seed: t
	};
}
function Ni(e, t) {
	let n = Mi(e), r = Math.max(1, Math.floor(Number(t) || 1));
	return {
		value: Math.floor(n.value * r),
		seed: n.seed
	};
}
function Pi(e, t, n) {
	let r = Number(e), i = Number(t), a = Number(n);
	return Math.min(a, Math.max(i, r));
}
function Fi(e) {
	let t = Math.max(0, Math.min(1e4, Math.floor(Number(e) || 0)));
	return Array.from({ length: t }, (e, t) => t);
}
function Ii(e, t, n) {
	let r = String(t ?? "").split(".").filter(Boolean);
	if (!r.length) return n;
	let i = (e) => Array.isArray(e) ? e.slice() : e && typeof e == "object" ? { ...e } : e, a = i(e ?? {}), o = a;
	for (let e = 0; e < r.length - 1; e++) {
		let t = r[e], n = o[t];
		o[t] = i(n ?? (/^\d+$/.test(r[e + 1]) ? [] : {})), o = o[t];
	}
	return o[r[r.length - 1]] = n, a;
}
function Li(e, t, n = 0) {
	let r = Math.max(0, Math.min(256, Math.floor(Number(e) || 0))), i = Math.max(0, Math.min(256, Math.floor(Number(t) || 0))), a = Number(n) || 0;
	return Array.from({ length: i }, () => Array.from({ length: r }, () => a));
}
function Ri(e) {
	if (!Array.isArray(e) || !e.length) return [];
	let t = e, n = t.length, r = Array.isArray(t[0]) ? t[0].length : 0, i = Array.from({ length: r }, () => Array.from({ length: n }, () => 0));
	for (let e = 0; e < n; e++) {
		let a = t[e];
		if (Array.isArray(a)) for (let t = 0; t < r; t++) i[t][n - 1 - e] = Number(a[t]) || 0;
	}
	return i;
}
function zi(t) {
	t.registerFunction("rand", Mi), t.registerFunction("randInt", Ni), t.registerFunction("clamp", Pi), t.registerFunction("range", Fi), t.registerFunction("set", Ii), t.registerFunction("matrix", Li), t.registerFunction("rotate", Ri), ji(t), t.registerFunction("mondePlace", i), t.registerFunction("mondeRemove", e), t.registerFunction("mondeParams", n), t.registerFunction("mondeAdd", async (e, t, n) => (await import("./edit-add-C4zb_h2J.js")).mondeAdd(e, t, n)), t.registerFunction("mondeTurn", async (e, t, n, r) => (await import("./edit-add-C4zb_h2J.js")).mondeTurn(e, t, n, r));
}
// src/shared/perf.ts
var Bi = /* @__PURE__ */ new Map(), Vi = 0;
function Hi(e, t) {
	if (Vi === 0 || !Number.isFinite(t) || t < 0) return;
	let n = Bi.get(e);
	n ? (n.n++, n.sum += t, t > n.max && (n.max = t)) : Bi.set(e, {
		n: 1,
		sum: t,
		max: t
	});
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function L(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/interactive/store.ts
var Ui = "sonic-store", Wi = 262144, Gi = 8, Ki = 5, qi = 60, Ji = () => new Promise((e) => {
	if (typeof document > "u" || document.hidden) return e();
	let t = setTimeout(e, 60);
	requestAnimationFrame(() => setTimeout(() => (clearTimeout(t), e())));
}), R = class extends o {
	constructor(...e) {
		super(...e), this.id = "", this.dataProvider = "", this.initial = null, this.reducer = "", this.maxStateBytes = Wi, this.budgetMs = Gi, this.history = 0, this.persist = "", this.historySkip = "", this.latest = "", this.pending = "", this.saveTimer = null, this.unwatchWrites = null, this.state = null, this.queue = [], this.evals = 0, this.draining = !1, this.compiled = null, this.historyStack = [], this.lastError = null, this.bootAction = "";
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
		this.unwatchWrites?.(), this.unwatchWrites = null, this.saveTimer && (clearTimeout(this.saveTimer), this.saveTimer = null, this.save()), this.id && Nt(this.id), super.disconnectedCallback();
	}
	updated(e) {
		if (e.has("id") || e.has("reducer") || e.has("initial") || e.has("dataProvider")) {
			let t = e.get("id");
			typeof t == "string" && t && t !== this.id && Nt(t), this.bootstrap();
		}
	}
	dpId() {
		return (this.dataProvider || this.id || "").trim();
	}
	bootstrap() {
		if (!this.id) return;
		this.compileReducer(), this.state = Qi(this.restore() ?? this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish(), this.watchExternalWrites(), Mt({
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
				zi(t), t.assign("random", () => {
					throw Error("$random interdit dans un reducer (utiliser $rand)");
				}), t.assign("now", () => {
					throw Error("$now interdit dans un reducer (utiliser $action.t)");
				}), t.assign("shuffle", () => {
					throw Error("$shuffle interdit dans un reducer (utiliser $shuffled(liste, graine))");
				}), this.compiled = t;
			} catch (e) {
				this.fail(Yi(e));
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
					e && (y(e, { on: !0 }), await Ji());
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
			this.state = Xi(this.state, v(e));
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
			Hi(`store:${this.id || "?"}`, a);
			let o = this.evals++ < Ki ? Math.max(this.budgetMs, qi) : this.budgetMs;
			if (a > o) {
				this.fail(`budget ${o}ms dépassé (${a.toFixed(1)}ms) : action « ${e.type} » ignorée, augmenter budget-ms`);
				return;
			}
			if (i === void 0) return;
			let s = Qi(i);
			if (ea(s) > this.maxStateBytes) {
				this.fail(`état trop gros (max ${this.maxStateBytes} octets)`);
				return;
			}
			this.history > 0 && !this.skipsHistory(e.type) && (this.historyStack.push(this.state), this.historyStack.length > this.history && this.historyStack.shift()), this.state = s, this.lastError = null, this.publish();
		} catch (e) {
			this.fail(Yi(e));
		}
	}
	reset() {
		this.state = Qi(this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish();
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
		O(this.id, e);
	}
	render() {
		return c``;
	}
};
L([f({ type: String })], R.prototype, "id", void 0), L([f({ type: String })], R.prototype, "dataProvider", void 0), L([f({ type: Object })], R.prototype, "initial", void 0), L([f({ type: String })], R.prototype, "reducer", void 0), L([f({
	type: Number,
	attribute: "max-state-bytes"
})], R.prototype, "maxStateBytes", void 0), L([f({
	type: Number,
	attribute: "budget-ms"
})], R.prototype, "budgetMs", void 0), L([f({ type: Number })], R.prototype, "history", void 0), L([f({ type: String })], R.prototype, "persist", void 0), L([f({
	type: String,
	attribute: "history-skip"
})], R.prototype, "historySkip", void 0), L([f({ type: String })], R.prototype, "latest", void 0), L([f({ type: String })], R.prototype, "pending", void 0), L([f({
	type: String,
	attribute: "boot-action"
})], R.prototype, "bootAction", void 0), R = L([d(Ui)], R);
function Yi(e) {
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
function Xi(e, t) {
	if (!e || typeof e != "object" || Array.isArray(e) || !t || typeof t != "object" || Array.isArray(t)) return e;
	let n = { ...t };
	return delete n.lastError, S() === x.Off ? Qi(n) : JSON.parse(JSON.stringify(n));
}
function Zi(e) {
	if (Array.isArray(e)) return !0;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function Qi(e) {
	if (typeof e != "object" || !e) return typeof e == "number" ? Number.isFinite(e) ? e === 0 ? 0 : e : null : e;
	if (Object.isFrozen(e)) return e;
	if (!Zi(e)) return Qi(JSON.parse(JSON.stringify(e)));
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) {
		let n = e[t];
		e[t] = n === void 0 || typeof n == "function" || typeof n == "symbol" ? null : Qi(n);
	}
	else {
		let t = e;
		for (let e of Object.keys(t)) {
			let n = t[e];
			n === void 0 || typeof n == "function" || typeof n == "symbol" ? delete t[e] : t[e] = Qi(n);
		}
	}
	return Object.freeze(e);
}
var $i = /* @__PURE__ */ new WeakMap();
function ea(e) {
	if (e == null) return 4;
	if (typeof e == "string") return JSON.stringify(e).length;
	if (typeof e != "object") return String(JSON.stringify(e)).length;
	let t = $i.get(e);
	if (t !== void 0) return t;
	let n = 2;
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) n += +!!t + ea(e[t]);
	else {
		let t = !0;
		for (let r of Object.keys(e)) n += +!t + JSON.stringify(r).length + 1 + ea(e[r]), t = !1;
	}
	return Object.isFrozen(e) && $i.set(e, n), n;
}
// src/addons/interactive/keyboard.ts
var ta = "sonic-keyboard", na = 256, ra = 6e4;
function ia(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, na)) if (typeof r == "string" && r) n[e] = r;
	else if (r && typeof r == "object" && typeof r.type == "string" && r.type) {
		let { type: t, payload: i } = r;
		n[e] = i === void 0 ? { type: t } : {
			type: t,
			payload: i
		};
	}
	return n;
}
function aa(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, na)) {
		if (!Array.isArray(r) || r.length < 2) continue;
		let [t, i] = [Number(r[0]), Number(r[1])];
		Number.isFinite(t) && Number.isFinite(i) && (n[e] = [Math.min(ra, Math.max(0, t)), Math.min(ra, Math.max(0, i))]);
	}
	return n;
}
function oa(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = ia(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = aa(t.repeat);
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
var z = class extends o {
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
			keymap: ia(this.keymap) ?? {},
			repeat: aa(this.repeat) ?? {},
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
			t && this.unsubs.push(T(t, (t) => {
				let { settings: n, invalid: r } = oa(t);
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
		}, n === "repeat" && this.publish(), this.target && O(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return this.scope === "focus" ? c`<slot></slot>` : c``;
	}
};
L([f({ type: String })], z.prototype, "target", void 0), L([f({ type: Object })], z.prototype, "keymap", void 0), L([f({ type: String })], z.prototype, "scope", void 0), L([f({ type: Object })], z.prototype, "repeat", void 0), L([f({ type: Boolean })], z.prototype, "keyup", void 0), L([f({
	type: Boolean,
	attribute: "dispatch-event"
})], z.prototype, "dispatchEventFlag", void 0), L([f({ type: Boolean })], z.prototype, "disabled", void 0), L([f({ type: String })], z.prototype, "control", void 0), L([f({ type: String })], z.prototype, "params", void 0), L([f({
	type: String,
	attribute: "out-data-provider"
})], z.prototype, "outDataProvider", void 0), z = L([d(ta)], z);
// src/shared/device/rumble.ts
var sa = (e, t) => {
	let n = Number(e);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : t;
};
function ca(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.duration ?? t.ms), r = t.pad, i = r == null || r === "" ? void 0 : Number(r);
	return {
		duration: Number.isFinite(n) && n > 0 ? Math.min(5e3, Math.round(n)) : 200,
		strong: sa(t.strong, .8),
		weak: sa(t.weak, .5),
		pad: i !== void 0 && Number.isInteger(i) && i >= 0 ? i : void 0
	};
}
function la(e) {
	let t = e;
	if (!t) return !1;
	let n = t.vibrationActuator;
	return n && typeof n.playEffect == "function" ? !Array.isArray(n.effects) || n.effects.includes("dual-rumble") : typeof t.hapticActuators?.[0]?.pulse == "function";
}
async function ua(e, t) {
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
async function da(e) {
	let t = e, n = t.vibrationActuator;
	try {
		n && typeof n.reset == "function" ? await n.reset() : typeof t.hapticActuators?.[0]?.pulse == "function" && await t.hapticActuators[0].pulse(0, 1);
	} catch {}
}
function fa(e) {
	return e === void 0 ? "Aucune manette visible : appuyer sur un de ses boutons pour la montrer au navigateur." : `Aucune manette n° ${e} : appuyer sur un de ses boutons pour la montrer au navigateur.`;
}
var pa = class {
	constructor(e) {
		this.onChange = e, this.seq = 0, this.running = 0;
	}
	get active() {
		return this.running > 0;
	}
	async play(e, t) {
		let n = ++this.seq, r = e.map((e) => ua(e, t));
		this.running = e.length, this.onChange();
		let i = await Promise.allSettled(r);
		n === this.seq && (this.running = 0, this.onChange());
		let a = i.find((e) => e.status === "rejected");
		if (a) throw a.reason;
	}
	async stop(e) {
		this.seq++, await Promise.all(e.map((e) => da(e))), this.running = 0, this.onChange();
	}
	reset() {
		this.seq++, this.running = 0;
	}
}, ma = "sonic-gamepad";
function ha(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.deadzone !== void 0 && t.deadzone !== null && t.deadzone !== "") {
		let e = typeof t.deadzone == "boolean" ? void 0 : de(t.deadzone, 0, .95);
		e === void 0 ? r.push("deadzone") : n.deadzone = e;
	}
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = ia(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = aa(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	return {
		settings: n,
		invalid: r
	};
}
var ga = {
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
}, B = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.keymap = {
			"dpad-left": "left",
			"dpad-right": "right",
			"dpad-up": "rotate",
			"dpad-down": "soft-drop",
			a: "rotate",
			b: "drop",
			start: "pause"
		}, this.deadzone = .25, this.repeat = {}, this.dataProvider = "", this.outDataProvider = "", this.params = "", this.dispatchEventFlag = !1, this.control = "", this.connected = !1, this.raf = 0, this.prev = /* @__PURE__ */ new Map(), this.heldTimers = /* @__PURE__ */ new Map(), this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.published = "", this.unlistenControl = null, this.rumbleTrigger = new le(), this.stopTrigger = new le(), this.rumbleError = null, this.rumbles = new pa(() => this.publishStatus()), this.onConnect = () => this.scan(), this.onDisconnect = () => this.scan();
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
		e && (this.unlistenParams = T(e, (e) => {
			let { settings: t, invalid: n } = ha(e);
			this.live = t, this.liveInvalid = n, this.publishStatus();
		}));
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, this.rumbleTrigger.reset(), this.stopTrigger.reset();
		let e = this.control.trim();
		e && (this.unlistenControl = T(e, (e) => {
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
		let t = ca(e), n = t.pad ?? 0, r = typeof navigator.getGamepads == "function" ? this.padAt(n) : void 0;
		if (!r) return this.rumbleFailed(fa(n));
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
			keymap: ia(this.keymap) ?? {},
			repeat: aa(this.repeat) ?? {},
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
				supported: la(i),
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
			let n = ga[r];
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
		t && (n.repeat = !0), this.target && O(this.target, n), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: n,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return c``;
	}
};
L([f({ type: String })], B.prototype, "target", void 0), L([f({ type: Object })], B.prototype, "keymap", void 0), L([f({ type: Number })], B.prototype, "deadzone", void 0), L([f({ type: Object })], B.prototype, "repeat", void 0), L([f({ type: String })], B.prototype, "dataProvider", void 0), L([f({
	type: String,
	attribute: "out-data-provider"
})], B.prototype, "outDataProvider", void 0), L([f({ type: String })], B.prototype, "params", void 0), L([f({
	type: Boolean,
	attribute: "dispatch-event"
})], B.prototype, "dispatchEventFlag", void 0), L([f({ type: String })], B.prototype, "control", void 0), L([m()], B.prototype, "connected", void 0), B = L([d(ma)], B);
var V = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t, _a = (e) => Math.min(1, Math.max(0, e));
function va(e, t, n, r) {
	return {
		x: V(e),
		y: V(t),
		nx: V(n ? _a(e / n) : 0, 4),
		ny: V(r ? _a(t / r) : 0, 4)
	};
}
var ya = 100, ba = {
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
function xa(e) {
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e < -Math.PI;) e += 2 * Math.PI;
	return e;
}
var Sa = class {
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
		}, this.multi = !1, this.moved = !1, this.longFired = !1, this.panned = !1, this.lastTap = -Infinity, this.base = null, this.dragging = !1, this.dragDone = !1, this.lastDragMove = -Infinity, this.pendingDrag = null, this.samples = [], this.dragInfo = { ...ba }, this.lastOpts = null, this.scale = 1, this.rotation = 0;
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
			x: V(e),
			y: V(t),
			u: V(n.width ? e / n.width : 0, 4),
			v: V(n.height ? t / n.height : 0, 4)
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
					cx: V(e.x),
					cy: V(e.y)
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
				let t = this.base.scale * (e.d / this.base.d), n = this.base.rotation + xa(e.a - this.base.a), a = t / this.scale, o = n - this.rotation;
				this.scale = t, this.rotation = n, (a !== 1 || o !== 0) && r.push({
					type: "pinch",
					payload: {
						scale: V(t, 4),
						dScale: V(a, 5),
						rotation: V(n, 4),
						dRotation: V(o, 5),
						cx: V(i.x),
						cy: V(i.y)
					}
				});
			}
		}
		let a = i.x - this.lastCentroid.x, o = i.y - this.lastCentroid.y;
		return this.lastCentroid = i, this.total.dx += a, this.total.dy += o, (Math.hypot(e.x - this.start.x, e.y - this.start.y) > 10 || this.multi) && (this.moved = !0), t.pan && (a !== 0 || o !== 0) && (this.panned = !0, r.push({
			type: "pan",
			payload: {
				dx: V(a),
				dy: V(o),
				x: V(i.x),
				y: V(i.y)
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
			vx: V((n.x - t.x) / r * 1e3),
			vy: V((n.y - t.y) / r * 1e3)
		};
	}
	sample(e) {
		for (this.samples.push({
			x: e.x,
			y: e.y,
			t: e.t
		}); this.samples.length > 2 && e.t - this.samples[0].t > ya;) this.samples.shift();
	}
	dragPayload(e, t, n) {
		let r = this.velocity(), i = {
			...va(e, t, n.width, n.height),
			dx: V(e - this.start.x),
			dy: V(t - this.start.y),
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
				payload: va(this.start.x, this.start.y, t.width, t.height)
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
		n && (this.sample(n), (this.dragInfo.x !== V(n.x) || this.dragInfo.y !== V(n.y)) && (this.pendingDrag = this.dragPayload(n.x, n.y, e))), this.pendingDrag && r.push({
			type: "drag:move",
			payload: this.pendingDrag
		}), this.pendingDrag = null, this.dragging = !1, this.dragDone = !0;
		let i = {
			...this.dragInfo,
			start: va(this.start.x, this.start.y, e.width, e.height)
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
				scale: V(this.scale, 4),
				rotation: V(this.rotation, 4)
			}
		}), this.base = null) : t.pinch && this.pointers.size >= 2 && this.rebase(), this.pointers.size > 0) return this.lastCentroid = this.centroid(), r;
		let i = e.x - this.start.x, a = e.y - this.start.y, o = Math.hypot(i, a), s = Math.max(1, e.t - this.start.t);
		t.pan && this.panned && r.push({
			type: "pan-end",
			payload: {
				dx: V(this.total.dx),
				dy: V(this.total.dy),
				vx: V(this.total.dx / s * 1e3),
				vy: V(this.total.dy / s * 1e3)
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
				let n = Math.abs(i) > Math.abs(a) ? i > 0 ? "swipe-right" : "swipe-left" : a > 0 ? "swipe-down" : "swipe-up", o = va(this.start.x, this.start.y, t.width, t.height);
				r.push({
					type: n,
					payload: {
						...o,
						dx: V(i),
						dy: V(a),
						start: o,
						end: va(e.x, e.y, t.width, t.height)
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
				scale: V(this.scale, 4),
				dScale: V(r, 5),
				rotation: V(this.rotation, 4),
				dRotation: 0,
				cx: V(t),
				cy: V(n)
			}
		};
	}
	cancel(e) {
		let t = [], n = e ?? this.lastOpts;
		return this.dragging && n && t.push(...this.endDrag(n, !0)), this.dragging = !1, this.base && t.push({
			type: "pinch-end",
			payload: {
				scale: V(this.scale, 4),
				rotation: V(this.rotation, 4)
			}
		}), this.pointers.clear(), this.base = null, t;
	}
	state() {
		let e = this.centroid();
		return {
			active: this.active,
			pointers: this.pointers.size,
			scale: V(this.scale, 4),
			rotation: V(this.rotation, 4),
			panX: V(this.total.dx),
			panY: V(this.total.dy),
			x: V(e.x),
			y: V(e.y),
			drag: { ...this.dragInfo }
		};
	}
};
function Ca(e) {
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		if (e && e.type === n.type && n.payload && e.payload) {
			if (n.type === "pan") {
				e.payload = {
					...n.payload,
					dx: V(Number(e.payload.dx) + Number(n.payload.dx)),
					dy: V(Number(e.payload.dy) + Number(n.payload.dy))
				};
				continue;
			}
			if (n.type === "pinch") {
				e.payload = {
					...n.payload,
					dScale: V(Number(e.payload.dScale) * Number(n.payload.dScale), 5),
					dRotation: V(Number(e.payload.dRotation) + Number(n.payload.dRotation), 5)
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
var wa = /* @__PURE__ */ new Set([
	"pan",
	"pinch",
	"drag",
	"drag:move"
]), Ta = "sonic-gesture", Ea = [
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
], Da = [
	"drag",
	"pan",
	"pinch",
	"wheel",
	"press",
	"dragEvents"
], Oa = /* @__PURE__ */ new Set([
	"tap",
	"double-tap",
	"long-press"
]);
function ka(e) {
	if (!Oa.has(e.type) || !e.payload || "nx" in e.payload) return e;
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
var Aa = /* @__PURE__ */ new Set([
	"pan",
	"pan-end",
	"pinch-start",
	"pinch",
	"pinch-end"
]);
function ja(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let [e, i, a] of Ea) {
		let o = t[e];
		if (o == null || o === "") continue;
		let s = typeof o == "boolean" ? void 0 : de(o, i, a);
		s === void 0 ? r.push(e) : n[e] = s;
	}
	for (let e of Da) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = ue(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var H = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.swipeThreshold = 40, this.longPressMs = 450, this.doubleTapMs = 280, this.drag = !1, this.pan = !1, this.pinch = !1, this.wheel = !1, this.press = !1, this.dragEvents = !1, this.rate = 30, this.scrollAxis = "", this.passthrough = !1, this.stateProvider = "", this.dispatchEventFlag = !1, this.params = "", this.live = {}, this.unlistenParams = null, this.tracker = new Sa(), this.longTimer = null, this.queue = [], this.frame = null, this.pressed = /* @__PURE__ */ new Set(), this.onDown = (e) => {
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
		e && (this.unlistenParams = T(e, (e) => {
			this.live = ja(e).settings;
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
			let e = ka(t);
			wa.has(e.type) ? (this.queue.push(e), this.frame ??= requestAnimationFrame(() => this.flush())) : (this.flush(), this.emit(e), this.publishState());
		}
	}
	passthroughFilter(e) {
		this.tracker.size >= 2 && (this.multi = !0);
		let t = e.filter((e) => {
			let t = e.payload;
			return e.type === "pinch" && t?.source === "wheel" || this.multi && Aa.has(e.type);
		});
		return this.tracker.size === 0 && (this.multi = !1), t;
	}
	flush() {
		if (this.frame != null && (cancelAnimationFrame(this.frame), this.frame = null), !this.queue.length) return;
		let e = Ca(this.queue);
		this.queue = [];
		for (let t of e) this.emit(t);
		this.publishState();
	}
	publishState() {
		this.stateProvider && y(this.stateProvider, this.tracker.state());
	}
	emit(e) {
		this.target && O(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
L([f({ type: String })], H.prototype, "target", void 0), L([f({
	type: Number,
	attribute: "swipe-threshold"
})], H.prototype, "swipeThreshold", void 0), L([f({
	type: Number,
	attribute: "long-press-ms"
})], H.prototype, "longPressMs", void 0), L([f({
	type: Number,
	attribute: "double-tap-ms"
})], H.prototype, "doubleTapMs", void 0), L([f({ type: Boolean })], H.prototype, "drag", void 0), L([f({ type: Boolean })], H.prototype, "pan", void 0), L([f({ type: Boolean })], H.prototype, "pinch", void 0), L([f({ type: Boolean })], H.prototype, "wheel", void 0), L([f({ type: Boolean })], H.prototype, "press", void 0), L([f({
	type: Boolean,
	attribute: "drag-events"
})], H.prototype, "dragEvents", void 0), L([f({ type: Number })], H.prototype, "rate", void 0), L([f({
	type: String,
	reflect: !0,
	attribute: "scroll"
})], H.prototype, "scrollAxis", void 0), L([f({ type: Boolean })], H.prototype, "passthrough", void 0), L([f({
	type: String,
	attribute: "state-provider"
})], H.prototype, "stateProvider", void 0), L([f({
	type: Boolean,
	attribute: "dispatch-event"
})], H.prototype, "dispatchEventFlag", void 0), L([f({ type: String })], H.prototype, "params", void 0), H = L([d(Ta)], H);
// src/shared/dp-path.ts
function Ma(e) {
	return e.includes(".") ? _(e) : w.get(e);
}
// src/addons/interactive/action.ts
var Na = "sonic-action", U = class extends o {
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
		e && (t.repeat = !0), this.target && O(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
			t = JSON.parse(JSON.stringify(Ma(e).get() ?? null));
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
L([f({ type: String })], U.prototype, "target", void 0), L([f({ type: String })], U.prototype, "type", void 0), L([f({ type: Object })], U.prototype, "payload", void 0), L([f({
	type: String,
	attribute: "payload-from"
})], U.prototype, "payloadFrom", void 0), L([f({
	type: String,
	attribute: "hold-repeat"
})], U.prototype, "holdRepeat", void 0), L([f({ type: String })], U.prototype, "trigger", void 0), L([f({
	type: Boolean,
	attribute: "dispatch-event"
})], U.prototype, "dispatchEventFlag", void 0), U = L([d(Na)], U);
// src/addons/interactive/ticker.ts
var Pa = "sonic-ticker", Fa = 3e4, W = class extends o {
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
					t < r || (t = this.since ? Math.max(0, r - Fa) : 0, this.emit(1e3));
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
		this.target && O(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return c``;
	}
};
L([f({ type: String })], W.prototype, "target", void 0), L([f({ type: Number })], W.prototype, "interval", void 0), L([f({
	type: String,
	attribute: "interval-key"
})], W.prototype, "intervalKey", void 0), L([f({
	type: String,
	attribute: "running-key"
})], W.prototype, "runningKey", void 0), L([f({ type: String })], W.prototype, "mode", void 0), L([f({ type: Boolean })], W.prototype, "background", void 0), L([f({ type: Boolean })], W.prototype, "patient", void 0), L([f({ type: String })], W.prototype, "since", void 0), L([f({
	type: Boolean,
	attribute: "dispatch-event"
})], W.prototype, "dispatchEventFlag", void 0), W = L([d(Pa)], W);
// src/addons/interactive/trigger-core.ts
function Ia(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = e;
	for (let e of n.split(".")) {
		if (typeof r != "object" || !r || e === "__proto__" || e === "constructor" || e === "prototype") return;
		r = r[e];
	}
	return r;
}
function La(e) {
	return typeof e == "string" ? e !== "" && e !== "false" && e !== "0" : !!e;
}
function Ra(e, t) {
	let n = (e) => Number(e), r = [];
	t.equals !== "" && r.push(String(e) === t.equals), t.not !== "" && r.push(e != null && String(e) !== t.not);
	let i = (t, r) => {
		let i = typeof e == "number" ? e : e == null || e === "" ? NaN : Number(e);
		return Number.isFinite(i) && Number.isFinite(n(t)) && r(i, n(t));
	};
	return t.gt !== "" && r.push(i(t.gt, (e, t) => e > t)), t.gte !== "" && r.push(i(t.gte, (e, t) => e >= t)), t.lt !== "" && r.push(i(t.lt, (e, t) => e < t)), t.lte !== "" && r.push(i(t.lte, (e, t) => e <= t)), (t.truthy || r.length === 0) && r.push(La(e)), r.every(Boolean);
}
var za = class {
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
}, Ba = (e) => e < 0 ? 0 : e > 1 ? 1 : e, Va = .5, Ha = .02, Ua = class {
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
			vel: Ba(Math.abs(this.speed) / e),
			peak: t,
			peakVel: Ba(t / e),
			moving: Math.abs(this.speed) > Ha * e
		};
	}
	update(e, t) {
		this.lastValues = t;
		let n = this.prev ? (e - this.prevT) / 1e3 : 0;
		if (!this.prev || this.prev.length !== t.length || n <= 0 || n > Va) return this.prev = t, this.prevT = e, this.lastT = e, this.speed = 0, this.accel = 0, this.peaks = [], this.output();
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
function Wa(e, t, n, r) {
	let i = Math.round(Math.min(t, n)), a = Math.round(Math.max(t, n)), o = i + Ba(Number.isFinite(e) ? e : 0) * (a - i), s = Math.round(o);
	if (!r || r.length === 0) return Math.max(i, Math.min(a, s));
	let c = new Set(r.map((e) => (Math.round(e) % 12 + 12) % 12)), l = Math.max(i, Math.min(a, s)), u = Infinity;
	for (let e = i; e <= a; e++) {
		if (!c.has((e - i) % 12)) continue;
		let t = Math.abs(e - o);
		t < u && (u = t, l = e);
	}
	return l;
}
function Ga(e) {
	let t = e.split(",").map((e) => Number(e.trim()));
	if (t.length === 2 && t.every((e) => Number.isFinite(e) && e >= 0 && e <= 127)) return [t[0], t[1]];
}
function Ka(e) {
	let t = e.trim();
	if (!t) return;
	let n = t.split(",").map((e) => Number(e.trim()));
	return n.every((e) => Number.isFinite(e)) ? n : void 0;
}
// src/addons/interactive/trigger.ts
var qa = "sonic-trigger", Ja = 100, Ya = 2e3, Xa = [
	"equals",
	"not",
	"gt",
	"gte",
	"lt",
	"lte"
], Za = [
	"gt",
	"gte",
	"lt",
	"lte"
], Qa = 36e5;
function $a(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of Xa) {
		if (!(e in t)) continue;
		let i = t[e];
		i === null || i === "" ? n[e] = "" : typeof i == "string" || typeof i == "number" && Number.isFinite(i) || typeof i == "boolean" ? n[e] = String(i) : r.push(e);
	}
	let i = ue(t.truthy);
	i !== void 0 && (n.truthy = i);
	let a = de(t.holdMs, 0, Qa);
	a !== void 0 && (n.holdMs = a);
	let o = de(t.cooldownMs, 0, Qa);
	o !== void 0 && (n.cooldownMs = o), t.mode === "edge" || t.mode === "repeat" ? n.mode = t.mode : t.mode !== void 0 && t.mode !== null && t.mode !== "" && r.push("mode");
	let s = ue(t.disabled);
	return s !== void 0 && (n.disabled = s), {
		settings: n,
		invalid: r
	};
}
var G = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.key = "", this.equals = "", this.not = "", this.gt = "", this.gte = "", this.lt = "", this.lte = "", this.truthy = !1, this.holdMs = 0, this.cooldownMs = 1e3, this.mode = "edge", this.target = "", this.type = "trigger", this.endType = "", this.payload = "", this.disabled = !1, this.emit = "", this.emitProvider = "", this.emitTrigger = "", this.note = "60", this.noteKey = "", this.noteRange = "48,72", this.scale = "", this.velSource = "", this.velKey = "vel", this.velMin = .3, this.durS = .25, this.ch = 0, this.stateProvider = "", this.outDataProvider = "", this.params = "", this.machine = new za({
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
		super.connectedCallback(), this.listen(), this.listenVelocity(), this.listenParams(), this.initEmit(), this.timer = window.setInterval(() => this.evaluate(), Ja);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenVel?.(), this.unlistenVel = null, this.unlistenParams?.(), this.unlistenParams = null, this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]), this.held = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen(), e.has("velSource") && this.listenVelocity(), e.has("emitTrigger") && this.initEmit(), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("disabled") && this.settings().disabled && this.suspend(), (e.has("stateProvider") || e.has("outDataProvider")) && (this.published = "", this.publish(Ia(this.data, this.key)));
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
		e && (this.unlistenParams = T(e, (e) => {
			let t = this.settings().disabled, { settings: n, invalid: r } = $a(e);
			this.live = n, this.liveInvalid = r, !t && this.settings().disabled && this.suspend(), this.evaluate();
		}));
	}
	configError(e) {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		for (let t of Za) if (e[t] !== "" && !Number.isFinite(Number(e[t]))) return `${t} : nombre attendu (reçu "${e[t]}")`;
		if (this.mode !== "edge" && this.mode !== "repeat" && this.live.mode === void 0) return `mode inconnu : "${String(this.mode)}" (edge | repeat)`;
		let t = this.payload.trim();
		if (t) {
			if (t.length > Ya) return `payload trop long (> ${Ya} caractères) : ignoré`;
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
		e && (this.unlisten = T(e, (e) => {
			this.data = e, this.evaluate();
		}));
	}
	listenVelocity() {
		this.unlistenVel?.(), this.unlistenVel = null, this.velData = void 0;
		let e = this.velSource.trim();
		e && (this.unlistenVel = T(e, (e) => {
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
		let t = Ia(this.velSource.trim() === this.source.trim() ? this.data : this.velData, this.velKey.trim() || "vel"), n = typeof t == "number" ? t : Number(t), r = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
		return Math.round((e + (1 - e) * r) * 1e3) / 1e3;
	}
	pickNote(e) {
		let t = this.noteKey.trim();
		if (!t) {
			let e = Number(this.note);
			return Number.isFinite(e) && String(this.note).trim() !== "" ? Math.round(e) : this.note.trim() || 60;
		}
		let n = Ia(e, t), r = typeof n == "number" ? n : Number(n), [i, a] = Ga(this.noteRange) ?? [48, 72];
		return Wa(r, i, a, Ka(this.scale));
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
		let n = Ia(this.data, this.key), r = !t.disabled && Ra(n, t), i = this.machine.step(e, r), a = this.target.trim();
		for (let e of i) e === "fire" ? this.emitFire(this.data) : this.emitEnd(), a && (e === "fire" ? O(a, {
			type: this.type || "trigger",
			payload: this.buildPayload(n)
		}) : this.endType.trim() && O(a, {
			type: this.endType.trim(),
			payload: { value: n }
		}));
		this.publish(n);
	}
	buildPayload(e) {
		let t = {}, n = this.payload.trim();
		if (n && n.length <= Ya) try {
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
			value: Ia(this.data, this.key) ?? null,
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
L([f({ type: String })], G.prototype, "source", void 0), L([f({ type: String })], G.prototype, "key", void 0), L([f({ type: String })], G.prototype, "equals", void 0), L([f({ type: String })], G.prototype, "not", void 0), L([f({ type: String })], G.prototype, "gt", void 0), L([f({ type: String })], G.prototype, "gte", void 0), L([f({ type: String })], G.prototype, "lt", void 0), L([f({ type: String })], G.prototype, "lte", void 0), L([f({ type: Boolean })], G.prototype, "truthy", void 0), L([f({
	type: Number,
	attribute: "hold-ms"
})], G.prototype, "holdMs", void 0), L([f({
	type: Number,
	attribute: "cooldown-ms"
})], G.prototype, "cooldownMs", void 0), L([f({ type: String })], G.prototype, "mode", void 0), L([f({ type: String })], G.prototype, "target", void 0), L([f({ type: String })], G.prototype, "type", void 0), L([f({
	type: String,
	attribute: "end-type"
})], G.prototype, "endType", void 0), L([f({ type: String })], G.prototype, "payload", void 0), L([f({ type: Boolean })], G.prototype, "disabled", void 0), L([f({ type: String })], G.prototype, "emit", void 0), L([f({
	type: String,
	attribute: "emit-provider"
})], G.prototype, "emitProvider", void 0), L([f({
	type: String,
	attribute: "emit-trigger"
})], G.prototype, "emitTrigger", void 0), L([f({ type: String })], G.prototype, "note", void 0), L([f({
	type: String,
	attribute: "note-key"
})], G.prototype, "noteKey", void 0), L([f({
	type: String,
	attribute: "note-range"
})], G.prototype, "noteRange", void 0), L([f({ type: String })], G.prototype, "scale", void 0), L([f({
	type: String,
	attribute: "vel-source"
})], G.prototype, "velSource", void 0), L([f({
	type: String,
	attribute: "vel-key"
})], G.prototype, "velKey", void 0), L([f({
	type: Number,
	attribute: "vel-min"
})], G.prototype, "velMin", void 0), L([f({
	type: Number,
	attribute: "dur-s"
})], G.prototype, "durS", void 0), L([f({ type: Number })], G.prototype, "ch", void 0), L([f({
	type: String,
	attribute: "state-provider"
})], G.prototype, "stateProvider", void 0), L([f({
	type: String,
	attribute: "out-data-provider"
})], G.prototype, "outDataProvider", void 0), L([f({ type: String })], G.prototype, "params", void 0), G = L([d(qa)], G);
// src/addons/interactive/motion.ts
var eo = "sonic-motion", to = 50, no = 6e4, ro = [
	"smoothMs",
	"speedMax",
	"idleMs",
	"peakMs"
];
function io(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of ro) {
		let i = t[e];
		if (i == null || i === "") continue;
		let a = e === "speedMax" ? de(i, .001, 1e6) : de(i, 0, no);
		a === void 0 || typeof i == "boolean" || typeof i == "object" ? r.push(e) : n[e] = a;
	}
	return {
		settings: n,
		invalid: r
	};
}
var ao = {
	value: 0,
	values: [],
	speed: 0,
	accel: 0,
	vel: 0,
	peak: 0,
	peakVel: 0,
	moving: !1
}, K = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.keys = "", this.smoothMs = 60, this.speedMax = 2, this.idleMs = 120, this.peakMs = 150, this.outDataProvider = "", this.params = "", this.tracker = new Ua({
			smoothMs: 60,
			speedMax: 2,
			idleMs: 120,
			peakMs: 150
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.last = ao, this.live = {}, this.liveInvalid = [], this.unlistenParams = null;
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenParams(), this.publish(this.last), this.timer = window.setInterval(() => this.idle(), to);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenParams?.(), this.unlistenParams = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("keys")) && (this.tracker.reset(), this.last = ao, this.listen(), this.publish(this.last)), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("outDataProvider") && (this.published = "", this.publish(this.last));
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = T(e, (e) => {
			let { settings: t, invalid: n } = io(e);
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
		e && (this.unlisten = T(e, (e) => {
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
			let t = Ia(this.data, e), r = typeof t == "number" ? t : t == null || t === "" ? NaN : Number(t);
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
L([f({ type: String })], K.prototype, "source", void 0), L([f({ type: String })], K.prototype, "keys", void 0), L([f({
	type: Number,
	attribute: "smooth-ms"
})], K.prototype, "smoothMs", void 0), L([f({
	type: Number,
	attribute: "speed-max"
})], K.prototype, "speedMax", void 0), L([f({
	type: Number,
	attribute: "idle-ms"
})], K.prototype, "idleMs", void 0), L([f({
	type: Number,
	attribute: "peak-ms"
})], K.prototype, "peakMs", void 0), L([f({
	type: String,
	attribute: "out-data-provider"
})], K.prototype, "outDataProvider", void 0), L([f({ type: String })], K.prototype, "params", void 0), K = L([d(eo)], K);
// src/addons/interactive/matrix.ts
var oo = "sonic-matrix";
function so(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function co(e, t) {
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
function lo(e) {
	let t = (e ?? "").trim();
	if (!t) return;
	let n = Number(t);
	return Number.isFinite(n) ? n : t;
}
var q = class extends ee(o) {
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
		let e = this.props, t = e ? so(e, this.key) : void 0;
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
		let e = this.props, t = e ? so(e, this.ghostKey) : void 0;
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
			let e = this.props, t = e ? so(e, this.labelKey) : void 0;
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
		}, o = lo(this.paintValue);
		o !== void 0 && (a.paint = o);
		let s = {
			type: "matrix:cell",
			payload: a
		};
		this.target && O(this.target, s), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: s,
			bubbles: !0,
			composed: !0
		}));
	}
	paintTo(e) {
		let t = this.stroke;
		if (!t) return;
		let n = this.readGrid()[0]?.length ?? 0, r = t.last ? co(t.last, e) : [e];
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
L([f({ type: String })], q.prototype, "key", void 0), L([f({ type: Number })], q.prototype, "cols", void 0), L([f({ type: Object })], q.prototype, "palette", void 0), L([f({ type: String })], q.prototype, "cell", void 0), L([f({ type: Number })], q.prototype, "gap", void 0), L([f({ type: Number })], q.prototype, "radius", void 0), L([f({
	type: String,
	attribute: "ghost-key"
})], q.prototype, "ghostKey", void 0), L([f({
	type: String,
	attribute: "label-key"
})], q.prototype, "labelKey", void 0), L([f({ type: String })], q.prototype, "target", void 0), L([f({
	type: String,
	reflect: !0
})], q.prototype, "emit", void 0), L([f({
	type: Boolean,
	reflect: !0
})], q.prototype, "paint", void 0), L([f({
	type: String,
	attribute: "paint-value"
})], q.prototype, "paintValue", void 0), L([f({
	type: Boolean,
	attribute: "dispatch-event"
})], q.prototype, "dispatchEventFlag", void 0), L([p("canvas")], q.prototype, "canvas", void 0), q = L([d(oo)], q);
// src/addons/interactive/notify.ts
var uo = "sonic-notify", fo = [
	"success",
	"error",
	"warning",
	"info"
];
function po(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function mo(e, t = {}) {
	if (e == null || e === !1 || e === "") return [];
	if (Array.isArray(e)) return e.flatMap((e) => mo(e, t));
	if (typeof e == "string" || typeof e == "number") return [{
		...t,
		text: String(e).slice(0, 500)
	}];
	if (typeof e != "object") return [];
	let n = e, r = n.text ?? n.message ?? n.content ?? n.error;
	if (typeof r != "string" || !r.trim()) return [];
	let i = typeof n.status == "string" && fo.includes(n.status) ? n.status : t.status;
	return [{
		text: r.slice(0, 500),
		label: typeof n.label == "string" ? n.label.slice(0, 120) : t.label,
		status: i,
		preserve: typeof n.preserve == "boolean" ? n.preserve : t.preserve
	}];
}
var ho = class extends o {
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
		e && (this.off = T(e, (e) => this.onValue(e)), queueMicrotask(() => {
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
		let n = mo(e).length === 0;
		if (t === this.last || (this.last = n ? null : t, !this.primed || n)) return;
		let r = {
			status: fo.includes(this.status) ? this.status : void 0,
			label: this.label || void 0,
			preserve: this.preserve || void 0
		};
		for (let t of mo(e, r)) te.add({
			text: po(t.text),
			...t.label ? { label: po(t.label) } : {},
			...t.status ? { status: t.status } : {},
			...t.preserve ? { preserve: !0 } : {}
		});
	}
};
L([f({ type: String })], ho.prototype, "watch", void 0), L([f({ type: String })], ho.prototype, "status", void 0), L([f({ type: String })], ho.prototype, "label", void 0), L([f({ type: Boolean })], ho.prototype, "preserve", void 0), L([f({ type: Boolean })], ho.prototype, "initial", void 0), ho = L([d(uo)], ho);
// src/addons/interactive/css-vars.ts
var go = "sonic-css-vars", _o = /^--sc-[a-z0-9-]{1,40}$/, vo = "var\\(--sc-[a-z0-9-]{1,40}\\)", yo = "#[0-9a-f]{3,8}", bo = RegExp(`^(${yo}|rgba?\\(\\s*[0-9.,%\\s/]{3,40}\\)|hsla?\\(\\s*[0-9a-z.,%\\s/]{3,40}\\)|[a-z]{3,24}|${vo}|color-mix\\(in srgb,\\s*(${vo}|${yo})\\s+[0-9]{1,3}%,\\s*(${vo}|${yo}|transparent)\\s*\\))$`, "i"), xo = /^--sc-([a-z]{1,12}-)?rounded(-[a-z0-9]{1,8})?$/, So = RegExp(`^(0|[0-9]{1,3}(\\.[0-9]{1,3})?(px|rem|em|%)|${vo})$`);
function Co(e, t) {
	return e === "color-scheme" ? t === "light" || t === "dark" || t === "light dark" : _o.test(e) ? typeof t == "number" ? Number.isFinite(t) : typeof t != "string" || t.length > 120 ? !1 : xo.test(e) ? So.test(t.trim()) : bo.test(t.trim()) : !1;
}
var wo = class extends o {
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
			this.off = T(e, (e) => this.apply(e));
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
			for (let [r, i] of Object.entries(e)) if (Co(r, i)) {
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
L([f({ type: String })], wo.prototype, "source", void 0), L([f({ type: Boolean })], wo.prototype, "global", void 0), wo = L([d(go)], wo);
// src/addons/interactive/slider.ts
var J = class extends o {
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
		return this.formDataProvider?.trim() || ne.getAncestorAttributeValue(this, "formDataProvider") || ne.getAncestorAttributeValue(this, "dataProvider") || "";
	}
	bind() {
		let e = this.providerId(), t = this.name?.trim(), n = e && t ? `${e}.${t}` : "";
		n === this.path && this.stop || (this.stop?.(), this.stop = null, this.path = n, n && (this.stop = T(n, (e) => {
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
L([f({ type: String })], J.prototype, "formDataProvider", void 0), L([f({ type: String })], J.prototype, "name", void 0), L([f({ type: String })], J.prototype, "label", void 0), L([f({ type: String })], J.prototype, "unit", void 0), L([f({ type: Number })], J.prototype, "min", void 0), L([f({ type: Number })], J.prototype, "max", void 0), L([f({ type: Number })], J.prototype, "step", void 0), L([f({ type: Number })], J.prototype, "decimals", void 0), L([f({
	type: Boolean,
	reflect: !0
})], J.prototype, "disabled", void 0), L([f({
	type: Boolean,
	attribute: "no-grouping"
})], J.prototype, "noGrouping", void 0), L([f({ type: Number })], J.prototype, "value", void 0), L([f({
	type: Number,
	attribute: "display-factor"
})], J.prototype, "displayFactor", void 0), L([f({
	type: Number,
	attribute: "display-offset"
})], J.prototype, "displayOffset", void 0), L([m()], J.prototype, "current", void 0), J = L([d("sonic-slider")], J);
// src/addons/interactive/drag-core.ts
function To(e, t, n) {
	return e * e + t * t > n * n;
}
function Eo(e, t, n, r) {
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
function Do(e, t) {
	return e ? t && e.id === t ? "origin" : e.disabled ? "blocked" : "valid" : "none";
}
function Oo(e, t, n) {
	return e === "valid" ? t ? `→ ${t}` : "→ Déposer ici" : e === "blocked" ? n.blocked : e === "origin" ? n.origin : n.hint;
}
// src/addons/interactive/drag.ts
var ko = /* @__PURE__ */ new Set(), Ao = class extends o {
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
		super.connectedCallback(), ko.add(this);
	}
	disconnectedCallback() {
		ko.delete(this), this.look("idle"), super.disconnectedCallback();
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
L([f({
	type: String,
	attribute: "drop-id"
})], Ao.prototype, "dropId", void 0), L([f({ type: String })], Ao.prototype, "group", void 0), L([f({ type: String })], Ao.prototype, "label", void 0), L([f({ type: Boolean })], Ao.prototype, "disabled", void 0), L([f({
	type: String,
	attribute: "disabled-label"
})], Ao.prototype, "disabledLabel", void 0), Ao = L([d("sonic-drop")], Ao);
function jo(e) {
	let t = e;
	for (; t;) {
		if (t instanceof HTMLElement && t.tagName === "SONIC-THEME") return t;
		t = t.parentElement ?? null ?? t.getRootNode().host ?? null;
	}
	return document.body;
}
function Mo(e) {
	let t = e.parentElement;
	for (; t;) {
		let e = getComputedStyle(t);
		if (/(auto|scroll)/.test(e.overflowX) && t.scrollWidth > t.clientWidth || /(auto|scroll)/.test(e.overflowY) && t.scrollHeight > t.clientHeight) return t;
		t = t.parentElement;
	}
	return null;
}
var No = 48, Y = class extends o {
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
			this.active ? (e.preventDefault(), this.follow()) : this.touch ? To(t, n, 8) && this.reset() : To(t, n, 5) && this.activate();
		}, this.onUp = (e) => {
			e.pointerId === this.pointerId && this.finish(this.active && this.state === "valid");
		}, this.onCancel = (e) => {
			e.pointerId === this.pointerId && (this.active ? this.finish(!1) : this.reset());
		}, this.onKey = (e) => {
			e.key === "Escape" && this.active && (e.preventDefault(), this.finish(!1));
		}, this.tick = () => {
			if (!this.active) return;
			let e = this.y < No ? -12 : this.y > innerHeight - No ? 12 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller, n = e !== 0;
			if (t) {
				let e = t.getBoundingClientRect(), r = this.x < e.left + No ? -14 : this.x > e.right - No ? 14 : 0, i = this.y < e.top + No ? -12 : this.y > e.bottom - No ? 12 : 0;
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
		this.grabDX = this.startX - e.left, this.grabDY = this.startY - e.top, this.scroller = Mo(this), this.sourceStyle = this.getAttribute("style"), this.setAttribute("style", `${this.sourceStyle ? this.sourceStyle + ";" : ""}opacity:.38;outline:1.5px dashed color-mix(in srgb, var(--sc-base-content, #000) 40%, transparent);outline-offset:-2px;`), this.buildGhost(e);
		for (let e of ko) e.group === this.group && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available");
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
		a.style.cssText = "margin-top:6px;font-size:12px;font-weight:500;display:inline-block;padding:2px 6px;border-radius:4px", r.append(i, a), jo(this).appendChild(r), this.ghost = r, this.badge = a;
	}
	follow() {
		if (!this.ghost || !this.badge) return;
		let e = this.reduced ? "" : " rotate(1.5deg) scale(1.02)";
		this.ghost.style.transform = `translate(${this.x - this.grabDX}px, ${this.y - this.grabDY}px)${e}`;
		let t = [...ko].filter((e) => e.group === this.group && e.isConnected), n = Eo(t.map((e) => e.info()), this.x, this.y, this.group), r = n ? t.find((e) => e.dropId === n.id) ?? null : null, i = Do(n, this.origin);
		if (r !== this.zone || i !== this.state) {
			let e = this.zone;
			e && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available"), r && r.look(i === "valid" ? "valid" : i === "blocked" ? "blocked" : "origin"), this.zone = r, this.state = i;
			let t = (r?.disabledLabel || "").trim() || this.blockedLabel;
			this.badge.textContent = Oo(i, r?.label ?? "", {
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
			this.target && this.type && O(this.target, {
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
		for (let e of ko) e.look("idle");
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
L([f({
	type: String,
	attribute: "drag-id"
})], Y.prototype, "dragId", void 0), L([f({ type: String })], Y.prototype, "group", void 0), L([f({ type: String })], Y.prototype, "label", void 0), L([f({ type: String })], Y.prototype, "origin", void 0), L([f({
	type: Boolean,
	reflect: !0
})], Y.prototype, "disabled", void 0), L([f({ type: String })], Y.prototype, "target", void 0), L([f({ type: String })], Y.prototype, "type", void 0), L([f({
	type: Number,
	attribute: "hold-delay"
})], Y.prototype, "holdDelay", void 0), L([f({ type: String })], Y.prototype, "hint", void 0), L([f({
	type: String,
	attribute: "origin-label"
})], Y.prototype, "originLabel", void 0), L([f({
	type: String,
	attribute: "blocked-label"
})], Y.prototype, "blockedLabel", void 0), Y = L([d("sonic-drag")], Y);
var Po = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl|oklch)a?\([\d\s.,%/deg+-]{3,60}\)|var\(--[\w-]{1,60}\))$/i;
function Fo(e) {
	return typeof e == "string" && Po.test(e.trim()) ? e.trim() : "";
}
var Io = (e) => typeof e == "string" ? e.trim() : typeof e == "number" && Number.isFinite(e) ? String(e) : "";
function Lo(e) {
	let t = Array.isArray(e) ? e : e && typeof e == "object" ? [e] : [], n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (r.length >= 400) break;
		let t = e && typeof e == "object" ? e : {}, i = Io(t.from), a = Io(t.to), o = JSON.stringify([i, a]);
		if (!i || !a || n.has(o)) continue;
		n.add(o);
		let s = Fo(t.color);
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
function Ro(e) {
	let t = e.indexOf(".");
	return t < 0 ? e : e.slice(0, t);
}
function zo(e, t, n) {
	if (t === n) return !0;
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = Ro(t.from);
		r.set(e, [...r.get(e) ?? [], Ro(t.to)]);
	}
	let i = /* @__PURE__ */ new Set([n]), a = [n];
	for (; a.length;) for (let e of r.get(a.pop()) ?? []) {
		if (e === t) return !0;
		i.has(e) || (i.add(e), a.push(e));
	}
	return !1;
}
function Bo(e) {
	let t = Ro(e), n = Number(t), r = Number.isFinite(n) && t !== "" ? n : 0;
	if (!Number.isFinite(n)) for (let e of t) r = (r * 31 + e.charCodeAt(0)) % 9973;
	return `hsl(${Math.round(((r * 137.508 + 15) % 360 + 360) % 360)} 85% 62%)`;
}
var Vo = {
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
}, X = (e) => Math.round(e * 10) / 10;
function Ho(e, t, n = "", r = "") {
	let i = Math.hypot(t.x - e.x, t.y - e.y), a = (n, r) => {
		if (r) {
			let e = Math.min(140, 16 + i * .4);
			return {
				x: n.x + Vo[r].x * e,
				y: n.y + Vo[r].y * e
			};
		}
		let a = n === e ? t : e;
		return {
			x: n.x + (a.x - n.x) * .25,
			y: Math.max(e.y, t.y) + Math.min(90, 10 + i * .22)
		};
	}, o = a(e, n), s = a(t, r);
	return `M${X(e.x)} ${X(e.y)}C${X(o.x)} ${X(o.y)} ${X(s.x)} ${X(s.y)} ${X(t.x)} ${X(t.y)}`;
}
function Uo(e, t, n, r = 34) {
	let i = null, a = r;
	for (let r of e) {
		let e = Math.hypot(r.x - t, r.y - n);
		e <= a && (i = r, a = e);
	}
	return i;
}
// src/addons/interactive/cables.ts
var Wo = /* @__PURE__ */ new Set(), Go = /* @__PURE__ */ new Set();
function Ko(e) {
	for (let t of Go) if (t.group === e.group) return t;
}
function qo(e, t) {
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
var Z = class extends o {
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
		super.connectedCallback(), Wo.add(this), Ko(this)?.refresh();
	}
	disconnectedCallback() {
		Wo.delete(this), Ko(this)?.lost(this), super.disconnectedCallback();
	}
	updated(e) {
		this.toggleAttribute("absent", !this.jackId), [
			"jackId",
			"group",
			"kind",
			"side",
			"color"
		].some((t) => e.has(t)) && Ko(this)?.refresh();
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
		(e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), Ko(this)?.unplugAll(this));
	}
	render() {
		let e = Fo(this.tint) || Fo(this.color) || Bo(this.jackId);
		return c`<button
      type="button"
      style="--c:${e}"
      data-look=${this.look || l}
      aria-label=${`${this.kind === "out" ? "Sortie" : "Entrée"} ${this.label || this.jackId}`}
      aria-pressed=${this.look === "held" ? "true" : "false"}
      ?disabled=${!this.jackId}
      @pointerdown=${(e) => Ko(this)?.press(this, e)}
      @click=${() => Ko(this)?.tap(this)}
      @keydown=${(e) => this.onKey(e)}
    ><i part="socket"></i><slot></slot></button>`;
	}
};
L([f({
	type: String,
	attribute: "jack-id"
})], Z.prototype, "jackId", void 0), L([f({
	type: String,
	reflect: !0
})], Z.prototype, "kind", void 0), L([f({ type: String })], Z.prototype, "group", void 0), L([f({ type: String })], Z.prototype, "label", void 0), L([f({ type: String })], Z.prototype, "color", void 0), L([f({ type: String })], Z.prototype, "side", void 0), L([f({ type: Boolean })], Z.prototype, "multiple", void 0), L([f({ type: String })], Z.prototype, "signal", void 0), L([f({ type: Boolean })], Z.prototype, "disabled", void 0), L([f({
	type: String,
	attribute: "disabled-label"
})], Z.prototype, "disabledLabel", void 0), L([m()], Z.prototype, "look", void 0), L([m()], Z.prototype, "tint", void 0), Z = L([d("sonic-jack")], Z);
var Jo = 48, Q = class extends o {
	constructor(...e) {
		super(...e), this.group = "", this.links = "", this.target = "", this.acyclic = !1, this.flow = !1, this.loopLabel = "Ça ferait une boucle", this.signalLabel = "Prises incompatibles", this.blockedLabel = "Impossible ici", this.wires = [], this.loose = null, this.notice = null, this.noticeTimer = 0, this.list = [], this.stop = null, this.resize = null, this.raf = 0, this.held = null, this.pressed = null, this.dragging = !1, this.x = 0, this.y = 0, this.aim = null, this.scroller = null, this.scrollRaf = 0, this.refresh = () => {
			!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
				this.raf = 0, this.draw();
			}));
		}, this.onMove = (e) => {
			let t = this.pressed;
			if (t && e.pointerId === t.id) {
				if (this.x = e.clientX, this.y = e.clientY, !this.dragging) {
					if (!To(this.x - t.x, this.y - t.y, 5)) return;
					this.held = null, this.dragging = !0, this.hold(t.jack), this.scroller = Mo(this), document.documentElement.style.cursor = "grabbing", this.scrollRaf = requestAnimationFrame(this.autoScroll);
				}
				e.preventDefault(), this.seek();
			}
		}, this.autoScroll = () => {
			if (!this.dragging) return;
			let e = this.y < Jo ? -10 : this.y > innerHeight - Jo ? 10 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller;
			if (t) {
				let e = t.getBoundingClientRect();
				t.scrollBy(this.x < e.left + Jo ? -10 : this.x > e.right - Jo ? 10 : 0, this.y < e.top + Jo ? -10 : this.y > e.bottom - Jo ? 10 : 0);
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
		super.connectedCallback(), Go.add(this), this.bind(), typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(this.refresh), this.resize.observe(this)), window.addEventListener("resize", this.refresh), window.addEventListener("scroll", this.refresh, {
			capture: !0,
			passive: !0
		});
	}
	disconnectedCallback() {
		this.release(), Go.delete(this), this.stop?.(), this.stop = null, this.resize?.disconnect(), window.removeEventListener("resize", this.refresh), window.removeEventListener("scroll", this.refresh, !0), cancelAnimationFrame(this.raf), this.raf = 0, clearTimeout(this.noticeTimer), this.notice = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("links") && e.get("links") !== void 0 && this.bind(), e.has("group") && this.refresh();
	}
	bind() {
		this.stop?.(), this.stop = null;
		let e = this.links?.trim();
		e && (this.stop = T(e, (e) => {
			this.list = Lo(e), this.refresh();
		}));
	}
	mine() {
		return [...Wo].filter((e) => e.group === this.group && e.jackId);
	}
	colorOf(e, t) {
		return e.color || Fo(t?.color) || Bo(e.from);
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
				d: Ho(i(r.center()), i(s.center()), r.side, s.side),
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
			d: Ho(a(i), a(r), t.fixed.side, this.aim && !n ? this.aim.side : ""),
			color: o ? Fo(o.color) || Bo(o.jackId) : "var(--sc-primary, #2563eb)",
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
		return zo(this.list.filter((e) => (e.from !== t.fixed.jackId || e.to !== t.moved) && (r.multiple || e.to !== r.jackId)), Ro(n.jackId), Ro(r.jackId)) ? this.loopLabel : "";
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
		this.target && O(this.target, {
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
		let t = Uo(this.mine().filter((t) => t.kind === e.seek && t !== e.fixed).map((e) => ({
			jack: e,
			...e.center()
		})).filter((e) => Math.hypot(e.x - this.x, e.y - this.y) < 60 && qo(e.jack, e)), this.x, this.y)?.jack ?? null;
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
L([f({ type: String })], Q.prototype, "group", void 0), L([f({ type: String })], Q.prototype, "links", void 0), L([f({ type: String })], Q.prototype, "target", void 0), L([f({ type: Boolean })], Q.prototype, "acyclic", void 0), L([f({ type: Boolean })], Q.prototype, "flow", void 0), L([f({
	type: String,
	attribute: "loop-label"
})], Q.prototype, "loopLabel", void 0), L([f({
	type: String,
	attribute: "signal-label"
})], Q.prototype, "signalLabel", void 0), L([f({
	type: String,
	attribute: "blocked-label"
})], Q.prototype, "blockedLabel", void 0), L([m()], Q.prototype, "wires", void 0), L([m()], Q.prototype, "loose", void 0), L([m()], Q.prototype, "notice", void 0), Q = L([d("sonic-cables")], Q);
// src/shared/concorde-compat.ts
var Yo = Symbol.for("creative-stack.compat.if"), Xo = Symbol.for("creative-stack.compat.value"), Zo = Symbol("sonicValueFormat"), Qo = Symbol.for("creative-stack.compat.props");
function $o(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function es(e, t) {
	let n = $o(e, t.key);
	return t.equals === "" ? t.not === "" ? t.gt === "" ? t.lt === "" ? !!n : Number(n) < Number(t.lt) : Number(n) > Number(t.gt) : String(n) !== t.not : String(n) === t.equals;
}
var ts = [
	"dataprovider",
	"key",
	"equals",
	"not",
	"truthy",
	"gt",
	"lt"
], ns = /* @__PURE__ */ new WeakMap();
function rs(e) {
	return {
		key: e.getAttribute("key") ?? "",
		equals: e.getAttribute("equals") ?? "",
		not: e.getAttribute("not") ?? "",
		truthy: e.hasAttribute("truthy"),
		gt: e.getAttribute("gt") ?? "",
		lt: e.getAttribute("lt") ?? ""
	};
}
function is(e) {
	return e.getAttribute("dataProvider") || C.getAncestorAttributeValue(e, "dataProvider") || null;
}
function as(e) {
	let t = ns.get(e);
	t || (t = {
		rule: null,
		publisher: null,
		update: () => {
			let t = ns.get(e);
			t?.rule && t.publisher && t.last !== null && es(t.publisher.get(), t.rule) === t.last || e.requestUpdate();
		},
		observer: null,
		last: null
	}, ns.set(e, t)), os(t), t.last = null;
	let n = rs(e), r = n.key !== "" || n.truthy || n.equals !== "" || n.not !== "" || n.gt !== "" || n.lt !== "" ? is(e) : null;
	if (r) {
		let e = Ma(r);
		t.rule = n, t.publisher = e, e.onAssign(t.update, !1), e.onInternalMutation(t.update);
	} else t.rule = null;
	!t.observer && typeof MutationObserver < "u" && (t.observer = new MutationObserver(() => {
		as(e), e.requestUpdate();
	}), t.observer.observe(e, {
		attributes: !0,
		attributeFilter: ts
	}));
}
function os(e) {
	e.publisher &&= (e.publisher.offAssign(e.update), e.publisher.offInternalMutation(e.update), null);
}
function ss(e) {
	let t = ns.get(e);
	t && (os(t), t.observer?.disconnect(), t.observer = null);
}
var cs = /* @__PURE__ */ new WeakSet();
function ls(e) {
	cs.has(e) || (cs.add(e), e.addController({
		hostConnected: () => as(e),
		hostDisconnected: () => ss(e)
	}));
}
function us(e) {
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, Yo)) return;
	t[Yo] = !0;
	let n = t.render;
	t.render = function() {
		ls(this);
		let e = ns.get(this);
		if (!e?.rule || !e.publisher) return n.call(this);
		let t = es(e.publisher.get(), e.rule);
		return e.last = t, t ? c`<slot></slot>` : l;
	};
}
function ds(e, t) {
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
function fs(e) {
	if (typeof e != "string") return !1;
	let t = e.trim().charAt(0);
	if (t !== "{" && t !== "[") return !1;
	try {
		return JSON.parse(e), !1;
	} catch {
		return !0;
	}
}
function ps(e, t) {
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
function ms(e) {
	let t = ps(e.prototype, "props");
	if (!t?.desc.set) return;
	let { owner: n, desc: r } = t, i = n;
	if (Object.prototype.hasOwnProperty.call(i, Qo)) return;
	i[Qo] = !0;
	let a = r.set;
	Object.defineProperty(n, "props", {
		...r,
		set(e) {
			fs(e) ? e != this._props && (this._props = e, this.publisher && this.publisher.get() != e && this.publisher.set(e), this.requestUpdate()) : a.call(this, e);
		}
	});
}
function hs(e) {
	ms(e);
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, Xo)) return;
	t[Xo] = !0, Object.prototype.hasOwnProperty.call(t, "format") || Object.defineProperty(t, "format", {
		configurable: !0,
		get() {
			return this[Zo] ?? this.getAttribute("format") ?? "";
		},
		set(e) {
			let t = e == null ? void 0 : String(e);
			t !== this[Zo] && (this[Zo] = t, this.requestUpdate());
		}
	});
	let n = t.render;
	t.render = function() {
		let e = this.getAttribute("format") ?? this[Zo] ?? "", t = this.props;
		return !e || typeof t == "object" || t === void 0 ? n.call(this) : c`${ds(t, e)}<slot name="prefix"></slot><slot></slot
      ><slot name="suffix"></slot>`;
	};
}
function gs(e, t, n) {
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
function _s(e) {
	let t = e.prototype, n = t._handleClosePop;
	if (!n || t.__sonicNestedPop) return;
	t.__sonicNestedPop = !0;
	let r = (t) => {
		let n = e.pops;
		if (!n) return;
		let r = t.composedPath();
		for (let e of [...n]) e.open && gs(e, r, t.type) && e.hide?.();
	};
	t._handleClosePop = r, e.pops && e.pops.size > 0 && typeof document < "u" && (document.removeEventListener("pointerdown", n), document.removeEventListener("click", n), document.addEventListener("pointerdown", r), document.addEventListener("click", r));
}
var vs = Symbol.for("creative-stack.compat.states"), ys = Symbol("guardedStateAssign");
function bs(e, t) {
	if (e === t) return !0;
	let n = (e) => e == null || typeof e != "object" && typeof e != "function";
	return !n(e) || !n(t) || e == null || t == null ? !1 : String(e) === String(t);
}
function xs(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return /new Date\(\)[\s\S]{0,4}\.getTime\(\)|Date\.now\(\)/.test(t);
}
var Ss = /* @__PURE__ */ new WeakMap(), Cs = 0;
function ws(e) {
	let t = Ss.get(e);
	return t === void 0 && (t = ++Cs, Ss.set(e, t)), t;
}
function Ts(e) {
	let t = e.onStateAssign;
	if (typeof t != "function" || t[ys]) return;
	let n = ((n) => {
		bs(e.state, n) || t(n);
	});
	n[ys] = !0, e.onStateAssign = n;
	let r = e.statePublisher;
	e.statePath && r && e.isConnected && (r.offAssign(t), r.onAssign(n, !1));
}
function Es() {
	let e = this.state;
	(!Array.isArray(e) && ae.isObject(e) || e == null) && (e = "");
	let t = this.handleStates(e);
	if (t.length > 0) return c`${t}`;
	let n = [];
	for (let t of this.templatePartsList) {
		let r = t.getAttribute(this.templateValueAttribute), i = e;
		if (this.inverted && (i = r, r = e), r == "" && (r = this.inverted ? ".*?" : "^$"), new RegExp(r).test(i + "")) n.push(t), t.removeAttribute("mode");
		else {
			let e = new oe(r);
			e.names.length > 0 && e.match(i) && (t.setAttribute("mode", "patternMatching"), n.push(t));
		}
	}
	let r = String(e);
	return c`${re(n, (e) => ws(e) + "" + r, (t) => {
		if (t?.hasAttribute("dataProviderExpression")) {
			let n = t.getAttribute("dataProviderExpression"), r = "", i = e, a = t.getAttribute(this.templateValueAttribute);
			if (this.inverted && (i = a, a = e), a == "" && (a = this.inverted ? "*" : "^$"), t.getAttribute("mode") == "patternMatching") {
				let e = new oe(a);
				r = new oe(n).stringify(e.match(i));
			} else {
				let e = new RegExp(a), t = (i + "").match(e);
				t && (r = t.shift()?.replace(e, n));
			}
			return c`<div style="display:contents" dataProvider="${r}">
          ${ie(t)}
        </div>`;
		}
		return ie(t);
	})}`;
}
function Ds(e) {
	let t = e.prototype;
	Object.prototype.hasOwnProperty.call(t, vs) || (t[vs] = !0, xs(t.render) && (t.render = function() {
		return Ts(this), Es.call(this);
	}));
}
var Os = Symbol.for("creative-stack.compat.fill");
function ks(e, t, n) {
	if (typeof e[t] == "function" && typeof n != "function") return !0;
	for (let n = e; n; n = Object.getPrototypeOf(n)) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e) return !!e.get && !e.set;
	}
	return !1;
}
function As(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return t.includes("_templateFillListeners_") && !/["']function["']/.test(t);
}
function js(e) {
	let t = e;
	return !t || typeof t != "object" ? !1 : Object.prototype.hasOwnProperty.call(t, Os) ? !0 : !As(t.startTemplateFilling) || !As(t._publishTemplateFilling_) ? !1 : (t[Os] = !0, t.startTemplateFilling = function(e) {
		if (this._templateFillListeners_.add(e), typeof this._value_ != "object") return;
		let t = this._value_;
		for (let n in t) {
			let r = n, i = t[n];
			e.propertyMap && e.propertyMap[n] && (r = e.propertyMap[n]), ks(e, r, i) || e[n] !== void 0 && e[n] !== i && (e[r] = i);
		}
	}, t._publishTemplateFilling_ = function(e, t) {
		this._templateFillListeners_.forEach((n) => {
			let r = Object.getOwnPropertyDescriptor(n, e);
			if (r && !r.set && !r.writable) return;
			let i = n.propertyMap && n.propertyMap[e] ? n.propertyMap[e] : e;
			ks(n, i, t) || n[i] !== void 0 && n[i] !== t && (n[i] = t);
		});
	}, !0);
}
var Ms = Symbol.for("creative-stack.compat.subscriber");
function Ns(e) {
	let t = e.prototype;
	if (typeof t.startPublisher != "function" || Object.prototype.hasOwnProperty.call(t, Ms)) return;
	t[Ms] = !0;
	let n = t.startPublisher;
	t.startPublisher = function() {
		return this.publisher && typeof this.publisher == "object" && js(Object.getPrototypeOf(this.publisher)), n.call(this);
	};
}
var Ps = [
	"sonic-subscriber",
	"sonic-value",
	"sonic-states",
	"sonic-list",
	"sonic-if"
], Fs = s`
  @media (prefers-reduced-motion: no-preference) {
    progress::-webkit-progress-value {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
    progress::-moz-progress-bar {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
  }
`;
function Is(e) {
	return (Array.isArray(e) ? e.flat(Infinity) : [e]).some((e) => {
		if (e === Fs) return !0;
		let t = "";
		try {
			t = typeof e?.cssText == "string" ? e.cssText : typeof CSSStyleSheet < "u" && e instanceof CSSStyleSheet ? [...e.cssRules].map((e) => e.cssText).join("\n") : "";
		} catch {}
		return /(-webkit-progress-value|-moz-progress-bar)[^{]*\{[^}]*transition/.test(t);
	});
}
var Ls = Symbol.for("creative-stack.compat.progress");
function Rs(e, t = "sonic-progress") {
	let n = e;
	if (!Object.prototype.hasOwnProperty.call(n, Ls) && (n[Ls] = !0, Array.isArray(n.elementStyles) && !Is(n.elementStyles) && (n.elementStyles.push(Fs), typeof document < "u" && typeof document.querySelectorAll == "function"))) for (let e of document.querySelectorAll(t)) {
		let t = e.shadowRoot, n = Fs.styleSheet;
		if (t) {
			if (n && "adoptedStyleSheets" in t) t.adoptedStyleSheets.includes(n) || (t.adoptedStyleSheets = [...t.adoptedStyleSheets, n]);
			else if (!t.querySelector("style[data-progress-transition]")) {
				let e = document.createElement("style");
				e.setAttribute("data-progress-transition", ""), e.textContent = Fs.cssText, t.append(e);
			}
		}
	}
}
var zs = !1;
function Bs() {
	if (zs || typeof customElements > "u") return;
	zs = !0;
	let e = customElements.get("sonic-if");
	e ? us(e) : customElements.whenDefined("sonic-if").then((e) => us(e));
	let t = customElements.get("sonic-value");
	t ? hs(t) : customElements.whenDefined("sonic-value").then((e) => hs(e));
	let n = customElements.get("sonic-pop");
	n ? _s(n) : customElements.whenDefined("sonic-pop").then((e) => _s(e)), js(g.prototype);
	for (let e of Ps) {
		let t = customElements.get(e);
		t ? Ns(t) : customElements.whenDefined(e).then((e) => Ns(e));
	}
	let r = customElements.get("sonic-states");
	r ? Ds(r) : customElements.whenDefined("sonic-states").then((e) => Ds(e));
	let i = customElements.get("sonic-progress");
	i ? Rs(i) : customElements.whenDefined("sonic-progress").then((e) => Rs(e));
}
Bs();
// src/addons/paint/paint.ts
var Vs = .01, Hs = 64, Us = 4096, Ws = 16e6, $ = class extends o {
	constructor(...e) {
		super(...e), this.width = 1024, this.height = 1024, this.background = "#ffffff", this.color = E.color, this.size = E.size, this.hardness = E.hardness, this.opacity = E.opacity, this.spacing = E.spacing, this.smoothing = E.smoothing, this.tool = E.tool, this.text = "", this.fill = !1, this.sizeFromImage = !1, this.pressure = !0, this.penEraser = "erase", this.penBarrel = "pick", this.penTilt = "angle", this.touchMode = "auto", this.pressureGamma = 1, this.pressureMin = 0, this.simulatePressure = !1, this.palm = new bt("auto"), this.velocity = new yt(), this.penOverride = null, this.tip = "", this.angle = 0, this.angleFollow = !1, this.angleJitter = 0, this.sizeJitter = 0, this.scatter = 0, this.roundness = 1, this.blend = "normal", this.tipFrom = "", this.brushFrom = "", this.stampFrom = "", this.control = "", this.inDataProvider = "", this.outDataProvider = "", this.undoLevels = 20, this.persist = "", this.target = "", this.exportAction = "export", this.exportSize = 512, this.exportType = "jpeg", this.exportFor = "", this.readonly = !1, this.hiddenPreview = !1, this.navigable = !1, this.viewFrom = "", this.viewSync = "", this.sync = null, this.seq = 0, this.picking = !1, this.picked = null, this.consumers = /* @__PURE__ */ new Set(), this.strokes = 0, this.drawing = !1, this.pointer = null, this.live = {}, this.stab = new Te(), this.walker = new Ee(), this.draw = De(1), this.tipPaths = /* @__PURE__ */ new Map(), this.history = new ke(20), this.dabs = /* @__PURE__ */ new Map(), this.triggers = /* @__PURE__ */ new Map(), this.unsubs = [], this.last = null, this.stored = "off", this.storeTimer = null, this.storeDirty = !1, this.restoring = !1, this.storeReady = !1, this.error = null, this.loadToken = 0, this.blendBase = null, this.blendLayer = null, this.blendMode = "source-over", this.shape = null, this.badges = [], this.buf = null, this.view = {
			x: 512,
			y: 512,
			zoom: 1,
			rotation: 0
		}, this.autoFit = !0, this.disp = {
			w: 0,
			h: 0,
			dpr: 1
		}, this.ro = null, this.presentRaf = 0, this.space = !1, this.hover = !1, this.panning = null, this.checker = null, this.nav = new it({
			view: () => this.view,
			setView: (e) => this.setView(e),
			size: () => ({
				w: this.disp.w || 1,
				h: this.disp.h || 1
			}),
			zoomRange: () => [Vs, Hs],
			fit: () => this.fit()
		}), this.onHidden = () => {
			document.visibilityState === "hidden" && this.flushStore();
		}, this.onWheel = (e) => {
			this.navigable && (e.preventDefault(), this.nav.wheel(e, this.local(e)));
		}, this.onSpace = (e) => {
			if (!this.navigable || e.code !== "Space" || e.type === "keydown" && !this.hover && this.shadowRoot?.activeElement !== this.canvasEl) return;
			e.type === "keydown" && e.preventDefault();
			let t = this.space;
			this.space = e.type === "keydown", t !== this.space && this.requestUpdate();
		}, this.onKey = (e) => {
			this.nav.key(e) ? e.preventDefault() : (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && (e.preventDefault(), e.shiftKey ? this.redo() : this.undo());
		}, this.heldTouches = /* @__PURE__ */ new Set(), this.onOtherDown = (e) => {
			e.pointerType === "touch" && e.pointerId !== this.pointer && this.drawing && this.pointerType === "touch" && this.abortStroke(e.pointerId);
		}, this.onHeldUp = (e) => {
			this.heldTouches.delete(e.pointerId), this.heldTouches.size || (window.removeEventListener("pointerup", this.onHeldUp, !0), window.removeEventListener("pointercancel", this.onHeldUp, !0));
		}, this.pointerType = "", this.onDown = (e) => {
			if (this.navigable) this.onNavDown(e);
			else if (!(this.readonly || this.pointer !== null || e.pointerType === "mouse" && e.button !== 0) && (this.palm.mode = xt(this.touchMode), this.palm.note(e), !this.palm.navigates(e))) {
				if (e.pointerType === "touch" && this.heldTouches.size) this.heldTouches.add(e.pointerId);
				else if (this.pointer = e.pointerId, this.pointerType = e.pointerType, this.wantsPick(e) || this.penBarrelPicks(e)) {
					try {
						this.canvasEl.setPointerCapture(e.pointerId);
					} catch {}
					e.preventDefault(), this.startPick(e);
				} else {
					this.startStrokeWatch();
					try {
						this.canvasEl.setPointerCapture(e.pointerId);
					} catch {}
					e.preventDefault(), this.beginStroke(e);
				}
			}
		}, this.onMove = (e) => {
			if (this.navigable && this.nav.move(e.pointerId, this.local(e))) return;
			if (this.picking && e.pointerId === this.pointer) {
				this.pick(e, !1);
				return;
			}
			if (!this.drawing || e.pointerId !== this.pointer) return;
			if (this.shape) {
				this.drawShapeTo(this.toCanvas(e)), this.touch();
				return;
			}
			let t = this.brush(), n = typeof e.getCoalescedEvents == "function" ? e.getCoalescedEvents() : [];
			for (let r of n.length ? n : [e]) {
				let e = this.stab.feed(this.toCanvas(r), t.smoothing);
				for (let n of this.walker.walk(e, t)) this.stamp(n, t);
			}
			this.composeBlend(), this.touch();
		}, this.onUp = (e) => {
			if (this.picking && e.pointerId === this.pointer) {
				this.navigable && this.nav.up(e.pointerId);
				try {
					this.canvasEl.releasePointerCapture(e.pointerId);
				} catch {}
				this.picking = !1, this.pointer = null, this.pick(e, e.type === "pointerup");
				return;
			}
			if (this.navigable) {
				if (this.nav.up(e.pointerId), this.panning === e.pointerId) {
					this.panning = null;
					try {
						this.canvasEl.releasePointerCapture(e.pointerId);
					} catch {}
					this.requestUpdate();
					return;
				}
				if (e.pointerId !== this.pointer) {
					try {
						this.canvasEl.releasePointerCapture(e.pointerId);
					} catch {}
					return;
				}
				if (!this.drawing) {
					this.pointer = null;
					return;
				}
			}
			if (!this.drawing || e.pointerId !== void 0 && e.pointerId !== this.pointer) return;
			if (this.shape) {
				this.endShape(e);
				return;
			}
			let t = this.brush();
			if (e.type === "pointerup" && t.smoothing > 0) {
				let n = this.toCanvas(e);
				for (let e = 0; e < 8; e++) {
					let e = this.stab.feed(n, t.smoothing);
					for (let n of this.walker.walk(e, t)) this.stamp(n, t);
				}
			}
			this.composeBlend(), this.endBlend(), this.stopStrokeWatch();
			try {
				this.canvasEl.releasePointerCapture(e.pointerId);
			} catch {}
			this.pointer = null, this.drawing = !1, this.penOverride = null, this.strokes++, this.touch();
		}, this.exported = null;
	}
	static {
		this.styles = s`
    :host { display: block; position: relative; line-height: 0; touch-action: none; }
    :host([hidden-preview]) { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; overflow: hidden; }
    canvas { display: block; width: 100%; height: auto; cursor: crosshair; touch-action: none; }
    :host([navigable]) { height: 100%; min-height: 160px; overflow: hidden; }
    :host([navigable]) canvas { height: 100%; outline: none; }
    :host([navigable]) canvas.pan { cursor: grab; }
  `;
	}
	image() {
		if (!this.navigable) return this.canvasEl ?? null;
		let { w: e, h: t } = this.dims();
		return this.buf ||= document.createElement("canvas"), (this.buf.width !== e || this.buf.height !== t) && (this.buf.width = e, this.buf.height = t), this.buf;
	}
	get frameSeq() {
		return this.seq;
	}
	getFrameCanvas() {
		return this.image();
	}
	registerFrameConsumer(e = {}) {
		this.consumers.add(e);
	}
	unregisterFrameConsumer(e = {}) {
		this.consumers.delete(e);
	}
	brush() {
		let e = Ce(Ce({ ...E }, {
			size: this.size,
			hardness: this.hardness,
			opacity: this.opacity,
			spacing: this.spacing,
			smoothing: this.smoothing,
			color: this.color,
			tool: this.tool,
			pressure: this.pressure,
			tip: this.tip,
			angle: this.angle,
			angleFollow: this.angleFollow,
			angleJitter: this.angleJitter,
			sizeJitter: this.sizeJitter,
			scatter: this.scatter,
			roundness: this.roundness,
			blend: this.blend
		}), this.live);
		return this.penOverride ? {
			...e,
			...this.penOverride,
			angle: (e.angle + (this.penOverride.angle ?? 0)) % 360
		} : e;
	}
	dims() {
		let e = Math.round(Math.max(16, Math.min(Us, Number(this.width) || 1024))), t = Math.round(Math.max(16, Math.min(Us, Number(this.height) || 1024)));
		if (e * t > Ws) {
			let n = Math.sqrt(Ws / (e * t));
			e = Math.floor(e * n), t = Math.floor(t * n);
		}
		return {
			w: e,
			h: t
		};
	}
	ctx() {
		return this.image()?.getContext("2d", { willReadFrequently: !1 }) ?? null;
	}
	render() {
		if (this.navigable) return c`<canvas part="canvas" tabindex="0" class=${this.panning !== null || this.space || this.toolName() === "hand" ? "pan" : ""}
        @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp} @pointercancel=${this.onUp} @lostpointercapture=${this.onUp}
        @pointerenter=${() => this.hover = !0} @pointerleave=${() => this.hover = !1}
        @keydown=${this.onKey} @contextmenu=${(e) => e.preventDefault()}></canvas>`;
		let { w: e, h: t } = this.dims();
		return c`<canvas width=${e} height=${t} part="canvas"
      @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp} @pointercancel=${this.onUp} @lostpointercapture=${this.onUp}></canvas>`;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), window.addEventListener("keydown", this.onSpace), window.addEventListener("keyup", this.onSpace), document.addEventListener("visibilitychange", this.onHidden), window.addEventListener("pagehide", this.onHidden);
	}
	disconnectedCallback() {
		window.removeEventListener("keydown", this.onSpace), window.removeEventListener("keyup", this.onSpace), this.ro?.disconnect(), this.ro = null, cancelAnimationFrame(this.presentRaf), this.stopStrokeWatch(), window.removeEventListener("pointerup", this.onHeldUp, !0), window.removeEventListener("pointercancel", this.onHeldUp, !0);
		for (let e of this.unsubs) e();
		this.unsubs = [], document.removeEventListener("visibilitychange", this.onHidden), window.removeEventListener("pagehide", this.onHidden), this.flushStore(), this.last && URL.revokeObjectURL(this.last.url), super.disconnectedCallback();
	}
	firstUpdated() {
		this.fillBackground(), this.navigable && this.setupDisplay(), this.publish(), this.restoreStored();
	}
	updated(e) {
		if (e.has("navigable") && e.get("navigable") !== void 0) {
			let e = this.navigable ? this.renderRoot.querySelector("canvas") : this.buf;
			this.navigable && this.setupDisplay();
			let t = this.image();
			e && t && e !== t && t.getContext("2d")?.drawImage(e, 0, 0);
		}
		(e.has("width") || e.has("height")) && this.navigable && this.autoFit && this.fit(), (e.has("width") || e.has("height") || e.has("background")) && (this.canvasEl && (e.has("width") || e.has("height")) && !e.has("background") || e.has("background") && this.strokes === 0) && this.fillBackground(), (e.has("control") || e.has("brushFrom") || e.has("tipFrom") || e.has("inDataProvider") || e.has("viewFrom") || e.has("viewSync")) && this.listen(), (e.has("tool") || e.has("color") || e.has("size")) && this.publish(), e.has("undoLevels") && (this.history = new ke(Math.max(0, Math.min(100, this.undoLevels))));
	}
	trigger(e) {
		let t = this.triggers.get(e);
		return t || this.triggers.set(e, t = new le()), t;
	}
	listen() {
		for (let e of this.unsubs) e();
		if (this.unsubs = [], this.triggers.clear(), this.brushFrom && this.unsubs.push(T(this.brushFrom, (e) => {
			this.live = {
				...e && typeof e == "object" ? e : {},
				...this.live.tip !== void 0 && this.tipFrom ? { tip: this.live.tip } : {}
			}, this.publish();
		})), this.tipFrom && this.unsubs.push(T(this.tipFrom, (e) => {
			this.live = {
				...this.live,
				tip: Ne(e)
			}, this.publish();
		})), this.control && this.unsubs.push(T(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e;
			"stamp" in t && this.trigger("stamp").feed(t.stamp) && this.stampSources(), "export" in t && this.trigger("export").feed(t.export) && this.exportImage();
			for (let e of [
				"undo",
				"redo",
				"clear",
				"save",
				"fit",
				"reset",
				"zoomIn",
				"zoomOut",
				"rotateLeft",
				"rotateRight",
				"straighten"
			]) e in t && this.trigger(e).feed(t[e]) && this[e]();
		})), this.inDataProvider && this.unsubs.push(T(this.inDataProvider, (e) => void this.loadBase(e))), this.exportFor) {
			let e = (e) => {
				let t = this.exportFor.split(",").map((e) => e.trim()).filter(Boolean);
				e.composedPath().some((e) => e instanceof Element && t.includes(e.id)) && this.exportImage();
			}, t = this.getRootNode();
			t.addEventListener("click", e, !0), this.unsubs.push(() => t.removeEventListener("click", e, !0));
		}
		this.sync = this.viewSync ? new at(this.viewSync) : null, this.sync && this.unsubs.push(this.sync.listen((e) => {
			if (!this.navigable) return;
			let t = Ye(e, this.view, Vs, Hs), n = this.view;
			t.x === n.x && t.y === n.y && t.zoom === n.zoom && t.rotation === n.rotation ? this.sync?.write(t) : this.setView(t);
		})), this.viewFrom && this.unsubs.push(T(this.viewFrom, (e) => {
			if (!this.navigable) return;
			let t = Ye(e, this.view, Vs, Hs), n = this.view;
			(t.x !== n.x || t.y !== n.y || t.zoom !== n.zoom || t.rotation !== n.rotation) && this.setView(t);
		}));
	}
	async loadBase(e) {
		let t = typeof e == "string" ? { url: e } : e, n = t?.blobUrl ?? t?.url;
		if (!n) return;
		if (!fe(n, "image")) {
			this.error = "origine d'image refusée", this.publish();
			return;
		}
		let r = ++this.loadToken;
		try {
			let e = new Image();
			if (e.crossOrigin = "anonymous", e.src = n, await e.decode(), r !== this.loadToken || !this.image()) return;
			if (this.sizeFromImage && e.naturalWidth > 0 && e.naturalHeight > 0) {
				let t = e.naturalWidth, n = e.naturalHeight, i = Math.min(1, Us / Math.max(t, n), Math.sqrt(Ws / (t * n)));
				if (t = Math.max(16, Math.floor(t * i)), n = Math.max(16, Math.floor(n * i)), this.width = t, this.height = n, this.autoFit = !0, await this.updateComplete, r !== this.loadToken || !this.image()) return;
				this.history = new ke(Math.max(0, Math.min(100, this.undoLevels))), this.strokes = 0, this.navigable && this.fit();
			} else this.pushHistory();
			this.badges = [], this.fillBackground();
			let t = this.ctx();
			if (!t) return;
			let { w: i, h: a } = this.dims(), o = Math.min(i / e.naturalWidth, a / e.naturalHeight), s = e.naturalWidth * o, c = e.naturalHeight * o;
			t.drawImage(e, (i - s) / 2, (a - c) / 2, s, c), this.error = null, this.touch();
		} catch {
			this.error = "image illisible", this.publish();
		}
	}
	fillBackground() {
		let e = this.ctx();
		if (!e) return;
		let { w: t, h: n } = this.dims();
		e.globalCompositeOperation = "source-over", e.clearRect(0, 0, t, n), this.background && this.background !== "transparent" && (e.fillStyle = Ce({ ...E }, { color: this.background }).color, e.fillRect(0, 0, t, n)), this.touch();
	}
	touch() {
		this.seq++, this.schedulePresent(), this.scheduleStore(), this.publish();
	}
	scheduleStore() {
		!this.restoring && this.storeReady && wt(this.persist) && (this.storeDirty = !0, this.storeTimer != null && clearTimeout(this.storeTimer), this.storeTimer = window.setTimeout(() => this.flushStore(), 600));
	}
	flushStore() {
		this.storeTimer != null && clearTimeout(this.storeTimer), this.storeTimer = null;
		let e = wt(this.persist), t = this.image();
		if (!this.storeDirty || !e || !t) return;
		this.storeDirty = !1;
		let { w: n, h: r } = this.dims();
		this.stored = "saving", t.toBlob((t) => {
			t ? At({
				key: e,
				blob: t,
				width: n,
				height: r,
				updated: Date.now()
			}).then(() => {
				this.storeDirty || (this.stored = "saved", this.publish());
			}, () => {
				this.stored = "error", this.publish();
			}) : (this.stored = "error", this.publish());
		}, "image/png");
	}
	async restoreStored() {
		let e = wt(this.persist);
		if (!e) this.storeReady = !0;
		else {
			this.stored = "loading", this.publish();
			try {
				let t = await kt(e);
				if (!t) {
					this.stored = "saved", this.publish();
					return;
				}
				let n = await createImageBitmap(t.blob), r = this.ctx();
				if (!r || this.strokes > 0 || this.drawing) {
					n.close(), this.stored = "saved", this.publish();
					return;
				}
				let { w: i, h: a } = this.dims(), o = Math.min(i / n.width, a / n.height), s = n.width * o, c = n.height * o;
				this.restoring = !0, r.save(), r.globalCompositeOperation = "source-over", r.globalAlpha = 1, r.imageSmoothingEnabled = n.width !== i || n.height !== a, r.clearRect(0, 0, i, a), r.drawImage(n, (i - s) / 2, (a - c) / 2, s, c), r.restore(), n.close(), this.strokes = 1, this.stored = "saved", this.touch();
			} catch {
				this.stored = "error", this.publish();
			} finally {
				this.restoring = !1, this.storeReady = !0;
			}
		}
	}
	setupDisplay() {
		let e = this.renderRoot.querySelector("canvas");
		e && this.navigable && (e.addEventListener("wheel", this.onWheel, { passive: !1 }), this.ro?.disconnect(), typeof ResizeObserver == "function" && (this.ro = new ResizeObserver(() => this.measure()), this.ro.observe(e)), this.measure());
	}
	measure() {
		let e = this.canvasEl;
		if (!e || !this.navigable) return;
		let t = e.getBoundingClientRect(), n = Math.max(1, Math.min(3, typeof devicePixelRatio == "number" && devicePixelRatio || 1)), r = Math.max(1, Math.round(t.width)), i = Math.max(1, Math.round(t.height));
		(r !== this.disp.w || i !== this.disp.h || n !== this.disp.dpr) && (this.disp = {
			w: r,
			h: i,
			dpr: n
		}, e.width = Math.round(r * n), e.height = Math.round(i * n), this.autoFit ? this.fit() : this.present(), this.publish());
	}
	schedulePresent() {
		this.navigable && !this.presentRaf && (this.presentRaf = requestAnimationFrame(() => {
			this.presentRaf = 0, this.present();
		}));
	}
	present() {
		let e = this.canvasEl, t = this.image(), n = e?.getContext("2d");
		if (!e || !t || !n || !this.navigable) return;
		let { w: r, h: i, dpr: a } = this.disp, { w: o, h: s } = this.dims();
		n.setTransform(1, 0, 0, 1, 0, 0), n.clearRect(0, 0, e.width, e.height);
		let c = Ze(this.view, r, i);
		if (n.setTransform(a, 0, 0, a, 0, 0), n.save(), n.transform(c[0], c[1], c[2], c[3], c[4], c[5]), n.beginPath(), n.rect(0, 0, o, s), n.restore(), n.save(), n.clip(), !this.checker) {
			let e = document.createElement("canvas");
			e.width = e.height = 16;
			let t = e.getContext("2d");
			t && (t.fillStyle = "#f2f2f4", t.fillRect(0, 0, 16, 16), t.fillStyle = "#d8d8de", t.fillRect(0, 0, 8, 8), t.fillRect(8, 8, 8, 8)), this.checker = n.createPattern(e, "repeat");
		}
		this.checker && (n.fillStyle = this.checker, n.fillRect(0, 0, r, i)), n.restore(), n.save(), n.transform(c[0], c[1], c[2], c[3], c[4], c[5]), n.imageSmoothingEnabled = this.view.zoom < 1, n.drawImage(t, 0, 0), n.lineWidth = 1 / this.view.zoom, n.strokeStyle = "rgba(0,0,0,.25)", n.strokeRect(0, 0, o, s), n.restore();
	}
	setView(e, t = !1) {
		this.view = e, this.navigable && this.sync?.write(e), this.autoFit = t, this.schedulePresent(), this.publish();
	}
	toolName() {
		let e = typeof this.live.tool == "string" ? this.live.tool : this.tool;
		return e === "hand" || e === "erase" || e === "pick" ? e : "paint";
	}
	shapeTool() {
		let e = typeof this.live.tool == "string" ? this.live.tool : this.tool;
		return Fe(e) ? e : null;
	}
	nextBadge() {
		return this.badges.filter((e) => e <= this.strokes).length + 1;
	}
	drawShapeTo(e) {
		let t = this.shape, n = this.ctx();
		if (!t || !n) return;
		let { w: r, h: i } = this.dims(), a = this.brush();
		n.save(), n.globalAlpha = 1, n.globalCompositeOperation = "copy", n.drawImage(t.base, 0, 0), n.restore();
		let o = typeof this.live.text == "string" ? this.live.text : this.text, s = typeof this.live.fill == "boolean" ? this.live.fill : this.live.fill === "true" || this.live.fill !== "false" && this.fill;
		t.drawn = Ge(n, t.tool, t.from, e, {
			color: a.color,
			size: a.size,
			opacity: a.opacity,
			fill: s,
			text: o,
			n: this.nextBadge()
		}, r, i);
	}
	local(e) {
		let t = this.canvasEl.getBoundingClientRect();
		return {
			x: e.clientX - t.left,
			y: e.clientY - t.top
		};
	}
	fit() {
		if (!this.navigable) return;
		let { w: e, h: t } = this.dims(), n = rt({
			x: 0,
			y: 0,
			w: e,
			h: t
		}, this.disp.w || e, this.disp.h || t, this.view.rotation, Vs, Hs, .04);
		n && this.setView(n, !0);
	}
	reset() {
		this.navigable && (this.view = {
			...this.view,
			rotation: 0
		}, this.fit());
	}
	zoomIn() {
		this.navigable && this.nav.zoomBy(1.6);
	}
	zoomOut() {
		this.navigable && this.nav.zoomBy(1 / 1.6);
	}
	rotateLeft() {
		this.navigable && this.nav.rotateBy(-Ke);
	}
	rotateRight() {
		this.navigable && this.nav.rotateBy(Ke);
	}
	straighten() {
		this.navigable && this.nav.straighten();
	}
	dab(e, t, n) {
		let r = Math.max(2, Math.ceil(e)), i = `${r}|${t.toFixed(2)}|${n}`, a = this.dabs.get(i);
		if (a) return a;
		this.dabs.size > 64 && this.dabs.clear();
		let o = document.createElement("canvas");
		o.width = o.height = r;
		let s = o.getContext("2d");
		if (s) {
			let e = r / 2, i = s.createRadialGradient(e, e, 0, e, e, e);
			i.addColorStop(0, n), i.addColorStop(Math.min(.999, Math.max(0, t)), n), i.addColorStop(1, Gs(s, n)), s.fillStyle = i, s.fillRect(0, 0, r, r);
		}
		return this.dabs.set(i, o), o;
	}
	stamp(e, t) {
		let n = this.blendLayer ? this.blendLayer.getContext("2d") : this.ctx();
		if (!n) return;
		let r = Oe(e, t, this.draw), i = t.tool === "erase";
		n.globalCompositeOperation = i ? "destination-out" : "source-over", n.globalAlpha = t.opacity;
		let a = t.tip ? je(t.tip) : null;
		if (a) {
			let e = this.tipPaths.get(t.tip);
			e || (this.tipPaths.size > 16 && this.tipPaths.clear(), this.tipPaths.set(t.tip, e = new Path2D(t.tip))), n.fillStyle = i ? "#000000" : t.color, Me(n, e, a, r.x, r.y, r.size, r.rot, r.squash);
		} else {
			let e = this.dab(r.size, t.hardness, i ? "#000000" : t.color);
			n.save(), n.translate(r.x, r.y), r.rot && n.rotate(r.rot), n.drawImage(e, -r.size * r.squash / 2, -r.size / 2, r.size * r.squash, r.size), n.restore();
		}
		n.globalAlpha = 1, n.globalCompositeOperation = "source-over";
	}
	beginBlend(e) {
		this.endBlend();
		let t = this.image();
		if (e.tool === "erase" || e.blend === "normal" || !t) return;
		let { w: n, h: r } = this.dims(), i = () => {
			let e = document.createElement("canvas");
			return e.width = n, e.height = r, e;
		}, a = i(), o = i();
		a.getContext("2d")?.drawImage(t, 0, 0), this.blendBase = a, this.blendLayer = o, this.blendMode = xe(e.blend);
	}
	composeBlend() {
		let e = this.ctx();
		if (!e || !this.blendBase || !this.blendLayer) return;
		let { w: t, h: n } = this.dims();
		e.save(), e.globalAlpha = 1, e.globalCompositeOperation = "copy", e.drawImage(this.blendBase, 0, 0), e.globalCompositeOperation = this.blendMode, e.drawImage(this.blendLayer, 0, 0, t, n), e.restore();
	}
	endBlend() {
		this.blendBase = null, this.blendLayer = null;
	}
	toCanvas(e) {
		let { w: t, h: n } = this.dims(), r = this.pressureOf(e);
		if (this.navigable) {
			let t = this.local(e), [n, i] = Xe(this.view, t.x, t.y, this.disp.w || 1, this.disp.h || 1);
			return {
				x: n,
				y: i,
				p: r
			};
		}
		let i = this.canvasEl.offsetWidth, a = this.canvasEl.offsetHeight;
		if (e.target === this.canvasEl && i > 0 && a > 0 && Number.isFinite(e.offsetX) && Number.isFinite(e.offsetY)) return {
			x: e.offsetX / i * t,
			y: e.offsetY / a * n,
			p: r
		};
		let o = this.canvasEl.getBoundingClientRect();
		return {
			x: (e.clientX - o.left) / Math.max(1, o.width) * t,
			y: (e.clientY - o.top) / Math.max(1, o.height) * n,
			p: r
		};
	}
	pressureOf(e) {
		let t = this.live, n = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t, r = n(t.pressureCurve, this.pressureGamma), i = n(t.pressureMin, this.pressureMin);
		return e.pointerType === "pen" ? vt(e.pressure > 0 ? e.pressure : .5, r, i) : (typeof t.simulatePressure == "boolean" ? t.simulatePressure : this.simulatePressure) ? vt(this.velocity.feed(e.clientX, e.clientY, e.timeStamp || performance.now()), r, i) : 1;
	}
	penStart(e) {
		let t = _t(e), n = {};
		if (t.eraser && this.penEraser !== "none" && (n.tool = "erase"), this.penTilt !== "none") {
			let e = t.twist === null ? t.hasTilt ? t.azimuth * 180 / Math.PI : null : t.twist;
			e !== null && (n.angle = e - (this.navigable ? (this.view.rotation || 0) * 180 / Math.PI : 0));
		}
		this.penOverride = Object.keys(n).length ? n : null, this.velocity.reset();
	}
	penBarrelPicks(e) {
		return _t(e).barrel && this.penBarrel === "pick";
	}
	abortStroke(e) {
		let t = this.ctx(), n = this.undoLevels > 0 ? this.history.dropLast() : null;
		if (t && n && t.putImageData(n, 0, 0), this.endBlend(), this.shape = null, this.pointer !== null) {
			try {
				this.canvasEl.releasePointerCapture(this.pointer);
			} catch {}
			this.heldTouches.add(this.pointer);
		}
		this.heldTouches.add(e), window.addEventListener("pointerup", this.onHeldUp, !0), window.addEventListener("pointercancel", this.onHeldUp, !0), this.stopStrokeWatch(), this.pointer = null, this.drawing = !1, this.penOverride = null, this.touch();
	}
	startStrokeWatch() {
		window.addEventListener("pointerdown", this.onOtherDown, !0);
	}
	stopStrokeWatch() {
		window.removeEventListener("pointerdown", this.onOtherDown, !0);
	}
	pushHistory() {
		let e = this.ctx();
		if (!e || this.undoLevels <= 0) return;
		let { w: t, h: n } = this.dims();
		this.history.push(e.getImageData(0, 0, t, n), t * n);
	}
	onNavDown(e) {
		this.canvasEl.focus({ preventScroll: !0 });
		try {
			this.canvasEl.setPointerCapture(e.pointerId);
		} catch {}
		e.preventDefault(), this.palm.mode = xt(this.touchMode), this.palm.note(e);
		let t = _t(e).barrel, n = e.button === 1 || this.space || this.toolName() === "hand" || this.readonly || t && this.penBarrel === "pan" || this.palm.navigates(e), r = this.nav.down(e.pointerId, this.local(e), this.pointer === null && n);
		r === "pinch" ? (this.drawing && this.cancelStroke(), this.pointer = null, this.panning = null) : this.pointer !== null || this.panning !== null || this.nav.count > 1 || (r === "pan" ? (this.panning = e.pointerId, this.requestUpdate()) : e.pointerType === "mouse" && e.button !== 0 ? this.nav.up(e.pointerId) : (this.pointer = e.pointerId, this.pointerType = e.pointerType, this.wantsPick(e) || this.penBarrelPicks(e) ? this.startPick(e) : this.beginStroke(e)));
	}
	cancelStroke() {
		let e = this.ctx(), t = this.undoLevels > 0 ? this.history.dropLast() : null;
		e && t && e.putImageData(t, 0, 0), this.endBlend(), this.shape = null, this.drawing = !1, this.penOverride = null, this.touch();
	}
	beginStroke(e) {
		this.penStart(e), this.pushHistory(), this.drawing = !0;
		let t = this.shapeTool(), n = this.image();
		if (t && n) {
			let { w: r, h: i } = this.dims(), a = document.createElement("canvas");
			a.width = r, a.height = i, a.getContext("2d")?.drawImage(n, 0, 0);
			let o = this.toCanvas(e);
			this.shape = {
				tool: t,
				from: {
					x: o.x,
					y: o.y
				},
				base: a,
				drawn: !1
			}, this.drawShapeTo(o), this.touch();
			return;
		}
		this.stab.reset(), this.walker.reset(), this.draw = De(Math.random() * 4294967296 >>> 0);
		let r = this.brush();
		this.beginBlend(r);
		let i = this.stab.feed(this.toCanvas(e), r.smoothing);
		for (let e of this.walker.walk(i, r)) this.stamp(e, r);
		this.composeBlend(), this.touch();
	}
	endShape(e) {
		let t = this.shape;
		if (t) {
			e.type === "pointerup" ? this.drawShapeTo(this.toCanvas(e)) : t.drawn = !1, this.shape = null, this.stopStrokeWatch();
			try {
				this.canvasEl.releasePointerCapture(e.pointerId);
			} catch {}
			if (this.pointer = null, this.drawing = !1, this.penOverride = null, t.drawn) this.strokes++, this.badges = this.badges.filter((e) => e < this.strokes), t.tool === "badge" && this.badges.push(this.strokes);
			else {
				let e = this.ctx(), n = this.undoLevels > 0 ? this.history.dropLast() : null;
				e && n ? e.putImageData(n, 0, 0) : e && (e.save(), e.globalCompositeOperation = "copy", e.drawImage(t.base, 0, 0), e.restore());
			}
			this.touch();
		}
	}
	wantsPick(e) {
		let t = this.toolName();
		return t === "pick" || e.altKey && t === "paint";
	}
	startPick(e) {
		this.picking = !0, this.pick(e, !1);
	}
	imagePoint(e, t) {
		let n = this.canvasEl;
		if (!n) return null;
		let r = n.getBoundingClientRect();
		if (!(r.width > 0 && r.height > 0)) return null;
		let { w: i, h: a } = this.dims();
		return this.navigable ? Xe(this.view, e - r.left, t - r.top, this.disp.w || 1, this.disp.h || 1) : [(e - r.left) / r.width * i, (t - r.top) / r.height * a];
	}
	frameToClient() {
		let e = this.canvasEl;
		if (!e) return null;
		let t = e.getBoundingClientRect();
		if (!(t.width > 0 && t.height > 0)) return null;
		if (this.navigable) {
			let e = Ze(this.view, this.disp.w || 1, this.disp.h || 1);
			return [
				e[0],
				e[1],
				e[2],
				e[3],
				e[4] + t.left,
				e[5] + t.top
			];
		}
		let { w: n, h: r } = this.dims();
		return [
			t.width / n,
			0,
			0,
			t.height / r,
			t.left,
			t.top
		];
	}
	pickAt(e, t) {
		let n = this.canvasEl, r = this.image();
		if (!n || !r) return null;
		let i = n.getBoundingClientRect();
		if (e < i.left || e >= i.right || t < i.top || t >= i.bottom) return null;
		let a = this.imagePoint(e, t);
		return a ? { pixel: ct(r, a[0], a[1]) ?? [
			0,
			0,
			0,
			0
		] } : null;
	}
	pick(e, t) {
		let n = pt(e.clientX, e.clientY);
		n && (this.picked = n, this.live = {
			...this.live,
			color: n
		}, this.brushFrom && y(`${this.brushFrom}.color`, n), this.dispatchEvent(new CustomEvent("paint-pick", {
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
	stampSources() {
		let e = this.ctx(), t = this.canvasEl;
		if (!e || !t || !this.stampFrom) return;
		let n = t.getBoundingClientRect();
		if (!(n.width > 0 && n.height > 0)) return;
		let { w: r, h: i } = this.dims(), a = this.navigable ? Qe($e(Ze(this.view, this.disp.w || 1, this.disp.h || 1)), [
			1,
			0,
			0,
			1,
			-n.left,
			-n.top
		]) : [
			r / n.width,
			0,
			0,
			i / n.height,
			-n.left * r / n.width,
			-n.top * i / n.height
		], o = this.getRootNode(), s = [];
		for (let e of this.stampFrom.split(",").map((e) => e.trim()).filter(Boolean)) {
			let t = null;
			try {
				t = o.querySelector(e) ?? document.querySelector(e);
			} catch {
				t = null;
			}
			if (!t || t === this || !pe(t)) continue;
			let n = t.getFrameCanvas();
			if (!n) continue;
			let r = n.isConnected ? n.getBoundingClientRect() : t.getBoundingClientRect();
			r.width > 0 && r.height > 0 && s.push({
				canvas: n,
				r
			});
		}
		if (s.length) {
			this.pushHistory(), e.save(), e.setTransform(a[0], a[1], a[2], a[3], a[4], a[5]), e.globalCompositeOperation = "source-over", e.globalAlpha = 1, e.imageSmoothingEnabled = !0;
			for (let { canvas: t, r: n } of s) try {
				e.drawImage(t, n.left, n.top, n.width, n.height);
			} catch {}
			e.restore(), this.strokes++, this.touch();
		}
	}
	undo() {
		let e = this.ctx();
		if (!e) return;
		let { w: t, h: n } = this.dims(), r = this.history.undo(e.getImageData(0, 0, t, n), t * n);
		r && (e.putImageData(r, 0, 0), this.strokes = Math.max(0, this.strokes - 1), this.touch());
	}
	redo() {
		let e = this.ctx();
		if (!e) return;
		let { w: t, h: n } = this.dims(), r = this.history.redo(e.getImageData(0, 0, t, n), t * n);
		r && (e.putImageData(r, 0, 0), this.strokes++, this.touch());
	}
	clear() {
		this.badges = [], this.pushHistory(), this.fillBackground();
	}
	exportImage() {
		let e = this.image(), t = this.canvasEl;
		if (!e || !t) return;
		let { w: n, h: r } = this.dims(), i = Math.min(1, Math.max(32, Math.min(4096, this.exportSize || 512)) / Math.max(n, r)), a = Math.max(1, Math.round(n * i)), o = Math.max(1, Math.round(r * i)), s = document.createElement("canvas");
		s.width = a, s.height = o;
		let c = s.getContext("2d");
		if (!c) return;
		let l = this.exportType === "png" ? "image/png" : this.exportType === "webp" ? "image/webp" : "image/jpeg";
		l !== "image/png" && (c.fillStyle = "#ffffff", c.fillRect(0, 0, a, o));
		let u = t.getBoundingClientRect();
		if (this.stampFrom && u.width > 0 && u.height > 0 && !this.navigable) {
			let e = this.getRootNode();
			for (let t of this.stampFrom.split(",").map((e) => e.trim()).filter(Boolean)) {
				let n = null;
				try {
					n = e.querySelector(t) ?? document.querySelector(t);
				} catch {
					n = null;
				}
				if (!n || n === this || !pe(n)) continue;
				let r = n.getFrameCanvas();
				if (!r) continue;
				let i = r.isConnected ? r.getBoundingClientRect() : n.getBoundingClientRect();
				if (!(i.width > 0 && i.height > 0)) continue;
				let s = a / u.width, l = o / u.height;
				try {
					c.drawImage(r, (i.left - u.left) * s, (i.top - u.top) * l, i.width * s, i.height * l);
				} catch {}
			}
		}
		c.imageSmoothingQuality = "high", c.drawImage(e, 0, 0, a, o);
		let d = "";
		try {
			d = s.toDataURL(l, .86);
		} catch {
			return;
		}
		this.exported = {
			width: a,
			height: o,
			size: d.length,
			n: (this.exported?.n ?? 0) + 1
		}, this.target && O(this.target, {
			type: this.exportAction || "export",
			payload: {
				image: d,
				width: a,
				height: o
			}
		}), this.dispatchEvent(new CustomEvent("paint-export", {
			detail: {
				image: d,
				width: a,
				height: o
			},
			bubbles: !0,
			composed: !0
		})), this.publish();
	}
	save() {
		this.image()?.toBlob((e) => {
			if (!e) return;
			this.last && URL.revokeObjectURL(this.last.url);
			let { w: t, h: n } = this.dims();
			this.last = {
				url: URL.createObjectURL(e),
				mime: "image/png",
				width: t,
				height: n,
				size: e.size
			}, this.publish();
		}, "image/png");
	}
	getState() {
		let { w: e, h: t } = this.dims(), n = this.brush();
		return {
			status: this.error ? "error" : "ready",
			error: this.error,
			width: e,
			height: t,
			strokes: this.strokes,
			drawing: this.drawing,
			canUndo: this.history.canUndo,
			canRedo: this.history.canRedo,
			tool: this.toolName() === "hand" || this.toolName() === "pick" ? this.toolName() : this.shapeTool() ?? n.tool,
			badge: this.nextBadge(),
			color: n.color,
			picked: this.picked,
			size: n.size,
			last: this.last,
			stored: this.stored,
			exported: this.exported,
			x: this.navigable ? this.view.x : e / 2,
			y: this.navigable ? this.view.y : t / 2,
			zoom: this.navigable ? this.view.zoom : 1,
			rotation: this.navigable ? this.view.rotation : 0,
			viewWidth: this.navigable ? this.disp.w : 0,
			viewHeight: this.navigable ? this.disp.h : 0
		};
	}
	publish() {
		let e = this.getState();
		this.outDataProvider && y(this.outDataProvider, e), this.dispatchEvent(new CustomEvent("paint-state", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
};
L([f({ type: Number })], $.prototype, "width", void 0), L([f({ type: Number })], $.prototype, "height", void 0), L([f({ type: String })], $.prototype, "background", void 0), L([f({ type: String })], $.prototype, "color", void 0), L([f({ type: Number })], $.prototype, "size", void 0), L([f({ type: Number })], $.prototype, "hardness", void 0), L([f({ type: Number })], $.prototype, "opacity", void 0), L([f({ type: Number })], $.prototype, "spacing", void 0), L([f({ type: Number })], $.prototype, "smoothing", void 0), L([f({ type: String })], $.prototype, "tool", void 0), L([f({ type: String })], $.prototype, "text", void 0), L([f({ type: Boolean })], $.prototype, "fill", void 0), L([f({
	type: Boolean,
	attribute: "size-from-image"
})], $.prototype, "sizeFromImage", void 0), L([f({ type: Boolean })], $.prototype, "pressure", void 0), L([f({
	type: String,
	attribute: "pen-eraser"
})], $.prototype, "penEraser", void 0), L([f({
	type: String,
	attribute: "pen-barrel"
})], $.prototype, "penBarrel", void 0), L([f({
	type: String,
	attribute: "pen-tilt"
})], $.prototype, "penTilt", void 0), L([f({
	type: String,
	attribute: "touch"
})], $.prototype, "touchMode", void 0), L([f({
	type: Number,
	attribute: "pressure-curve"
})], $.prototype, "pressureGamma", void 0), L([f({
	type: Number,
	attribute: "pressure-min"
})], $.prototype, "pressureMin", void 0), L([f({
	type: Boolean,
	attribute: "simulate-pressure"
})], $.prototype, "simulatePressure", void 0), L([f({ type: String })], $.prototype, "tip", void 0), L([f({ type: Number })], $.prototype, "angle", void 0), L([f({
	type: Boolean,
	attribute: "angle-follow"
})], $.prototype, "angleFollow", void 0), L([f({
	type: Number,
	attribute: "angle-jitter"
})], $.prototype, "angleJitter", void 0), L([f({
	type: Number,
	attribute: "size-jitter"
})], $.prototype, "sizeJitter", void 0), L([f({ type: Number })], $.prototype, "scatter", void 0), L([f({ type: Number })], $.prototype, "roundness", void 0), L([f({ type: String })], $.prototype, "blend", void 0), L([f({
	type: String,
	attribute: "tip-from"
})], $.prototype, "tipFrom", void 0), L([f({
	type: String,
	attribute: "brush-from"
})], $.prototype, "brushFrom", void 0), L([f({
	type: String,
	attribute: "stamp-from"
})], $.prototype, "stampFrom", void 0), L([f({ type: String })], $.prototype, "control", void 0), L([f({
	type: String,
	attribute: "in-data-provider"
})], $.prototype, "inDataProvider", void 0), L([f({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), L([f({
	type: Number,
	attribute: "undo-levels"
})], $.prototype, "undoLevels", void 0), L([f({ type: String })], $.prototype, "persist", void 0), L([f({ type: String })], $.prototype, "target", void 0), L([f({
	type: String,
	attribute: "export-action"
})], $.prototype, "exportAction", void 0), L([f({
	type: Number,
	attribute: "export-size"
})], $.prototype, "exportSize", void 0), L([f({
	type: String,
	attribute: "export-type"
})], $.prototype, "exportType", void 0), L([f({
	type: String,
	attribute: "export-for"
})], $.prototype, "exportFor", void 0), L([f({ type: Boolean })], $.prototype, "readonly", void 0), L([f({
	type: Boolean,
	attribute: "hidden-preview"
})], $.prototype, "hiddenPreview", void 0), L([f({
	type: Boolean,
	reflect: !0
})], $.prototype, "navigable", void 0), L([f({
	type: String,
	attribute: "view-from"
})], $.prototype, "viewFrom", void 0), L([f({
	type: String,
	attribute: "view-sync"
})], $.prototype, "viewSync", void 0), L([p("canvas")], $.prototype, "canvasEl", void 0), $ = L([d("sonic-paint")], $);
function Gs(e, t) {
	e.fillStyle = "#000", e.fillStyle = t;
	let n = String(e.fillStyle), r = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(n);
	if (r) return `rgba(${parseInt(r[1], 16)},${parseInt(r[2], 16)},${parseInt(r[3], 16)},0)`;
	let i = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(n);
	return i ? `rgba(${i[1]},${i[2]},${i[3]},0)` : "rgba(0,0,0,0)";
}
export { E as BRUSH_DEFAULTS, ke as History, Pe as SHAPE_TOOLS, $ as SonicPaint, Te as Stabilizer, Ee as StampWalker, He as arrowHead, Be as badgeRadius, Re as box, we as dabSize, Ge as drawShape, Fe as isShapeTool, Ie as needsDrag, Ve as pixelBlock, Ce as sanitizeBrush, ze as textSize };
