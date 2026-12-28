import { LitElement as e, css as t, nothing as n, svg as r } from "lit";
import { customElement as i, property as a, state as o } from "lit/decorators.js";
import { dp as s, set as c } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/audio/dp.ts
function l(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var u = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function d(e, t) {
	let n = s(e), r = null, i = !1, a = (e) => {
		let n = l(e);
		r = u(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = l(n.get()), a = u(e);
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
var f = class {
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
function p(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/shared/mediaRef.ts
function m(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getFrameCanvas == "function" && typeof t.frameSeq == "number";
}
// src/addons/blobs/detect.ts
var h = 25e5, g = {
	polarity: "auto",
	flatten: .12,
	bias: 0,
	open: 1,
	minAreaFrac: 2e-4,
	minAreaRel: .3,
	split: !0,
	splitRatio: 1.6,
	peakRel: .55,
	minPartRel: .6,
	dropBorder: !1
};
function _(e, t, n, r = {}) {
	let i = typeof performance < "u" ? performance.now() : Date.now(), a = {
		...g,
		...r
	}, o = t, s = n, c = o * s;
	if (!(o > 0 && s > 0) || c > 25e5) throw Error(`taille d'image invalide (${o}×${s})`);
	if (e.length < c * 4) throw Error("données d'image incomplètes");
	let l = new Float32Array(c);
	for (let t = 0, n = 0; t < c; t++, n += 4) l[t] = .299 * e[n] + .587 * e[n + 1] + .114 * e[n + 2];
	let u = v(l, o, s, Math.max(2, Math.round(Math.min(o, s) * a.flatten))), d = new Float32Array(c);
	for (let e = 0; e < c; e++) d[e] = l[e] / Math.max(1, u[e]);
	let f = Infinity, p = -Infinity;
	for (let e = 0; e < c; e++) {
		let t = d[e];
		t < f && (f = t), t > p && (p = t);
	}
	let m = Math.max(1e-6, p - f), h = /* @__PURE__ */ new Float64Array(256);
	for (let e = 0; e < c; e++) h[Math.min(255, (d[e] - f) / m * 255 | 0)]++;
	let _ = y(h, c), w = 0;
	for (let e = 0; e < c; e++) w += d[e];
	w /= c;
	let D = 0;
	for (let e = 0; e < c; e++) D += (d[e] - w) ** 2;
	D = Math.sqrt(D / c);
	let O = f + (_ + .5) / 255 * m + a.bias * D, k = 0;
	for (let e = 0; e < c; e++) d[e] < O && k++;
	let A = a.polarity === "auto" ? k <= c - k ? "dark" : "light" : a.polarity, j = new Uint8Array(c);
	for (let e = 0; e < c; e++) j[e] = +(A === "dark" ? d[e] < O : d[e] > O);
	for (let e = 0; e < a.open; e++) j = b(j, o, s);
	for (let e = 0; e < a.open; e++) j = x(j, o, s);
	let { labels: M, comps: N } = S(j, o, s), P = c * a.minAreaFrac, F = N.filter((e) => e.area >= P && !(a.dropBorder && e.border)), I;
	if (a.refPoint) {
		let e = Math.round(a.refPoint.x), t = Math.round(a.refPoint.y), n = e >= 0 && t >= 0 && e < o && t < s ? M[t * o + e] : 0, r = n ? N.find((e) => e.label === n && e.area >= P) : void 0;
		r && (I = r.area);
	}
	let L = E(F.map((e) => e.area));
	F = F.filter((e) => e.area >= a.minAreaRel * (a.refArea ?? I ?? L));
	let R = a.refArea ?? I ?? T(F.map((e) => e.area));
	F = F.filter((e) => e.area >= a.minAreaRel * R);
	let z = [], B = 1, V = Math.sqrt(R / Math.PI);
	for (let e of F) {
		let t = Math.max(1, Math.round(e.area / R));
		if (a.split && e.area > a.splitRatio * R) {
			let t = C(M, o, e, V, a.peakRel, a.minPartRel);
			if (t.length > 1) {
				for (let n of t) z.push({
					...n,
					id: B++,
					k: Math.max(1, Math.round(n.area / R)),
					split: !0,
					border: e.border
				});
				continue;
			}
		}
		z.push({
			id: B++,
			x: e.x0,
			y: e.y0,
			w: e.x1 - e.x0 + 1,
			h: e.y1 - e.y0 + 1,
			cx: e.sx / e.area,
			cy: e.sy / e.area,
			area: e.area,
			k: t,
			split: !1,
			border: e.border
		});
	}
	let H = typeof performance < "u" ? performance.now() : Date.now();
	return {
		width: o,
		height: s,
		count: z.length,
		estimate: z.reduce((e, t) => e + t.k, 0),
		median: R,
		reference: I === void 0 ? a.refArea === void 0 ? "median" : "area" : "point",
		polarity: A,
		threshold: O,
		blobs: z,
		labels: M,
		ms: Math.round(H - i)
	};
}
function v(e, t, n, r) {
	let i = new Float64Array((t + 1) * (n + 1));
	for (let r = 0; r < n; r++) {
		let n = 0;
		for (let a = 0; a < t; a++) n += e[r * t + a], i[(r + 1) * (t + 1) + a + 1] = i[r * (t + 1) + a + 1] + n;
	}
	let a = new Float32Array(t * n);
	for (let e = 0; e < n; e++) {
		let o = Math.max(0, e - r), s = Math.min(n, e + r + 1);
		for (let n = 0; n < t; n++) {
			let c = Math.max(0, n - r), l = Math.min(t, n + r + 1), u = i[s * (t + 1) + l] - i[o * (t + 1) + l] - i[s * (t + 1) + c] + i[o * (t + 1) + c];
			a[e * t + n] = u / ((l - c) * (s - o));
		}
	}
	return a;
}
function y(e, t) {
	let n = 0;
	for (let t = 0; t < 256; t++) n += t * e[t];
	let r = 0, i = 0, a = 0, o = 127;
	for (let s = 0; s < 256; s++) {
		if (i += e[s], !i) continue;
		let c = t - i;
		if (!c) break;
		r += s * e[s];
		let l = r / i, u = (n - r) / c, d = i * c * (l - u) ** 2;
		d > a && (a = d, o = s);
	}
	return o;
}
function b(e, t, n) {
	let r = new Uint8Array(t * n);
	for (let i = 1; i < n - 1; i++) for (let n = 1; n < t - 1; n++) {
		let a = i * t + n;
		r[a] = e[a] & e[a - 1] & e[a + 1] & e[a - t] & e[a + t] & e[a - t - 1] & e[a - t + 1] & e[a + t - 1] & e[a + t + 1];
	}
	return r;
}
function x(e, t, n) {
	let r = new Uint8Array(t * n);
	for (let i = 0; i < n; i++) for (let a = 0; a < t; a++) {
		let o = 0;
		for (let r = -1; r <= 1 && !o; r++) {
			let s = i + r;
			if (!(s < 0 || s >= n)) for (let n = -1; n <= 1; n++) {
				let r = a + n;
				if (!(r < 0 || r >= t) && e[s * t + r]) {
					o = 1;
					break;
				}
			}
		}
		r[i * t + a] = o;
	}
	return r;
}
function S(e, t, n) {
	let r = new Int32Array(t * n), i = [0], a = (e) => {
		for (; i[e] !== e;) i[e] = i[i[e]], e = i[e];
		return e;
	}, o = (e, t) => {
		e = a(e), t = a(t), e !== t && (i[Math.max(e, t)] = Math.min(e, t));
	}, s = 1;
	for (let a = 0; a < n; a++) for (let n = 0; n < t; n++) {
		let c = a * t + n;
		if (!e[c]) continue;
		let l = [];
		if (n > 0 && r[c - 1] && l.push(r[c - 1]), a > 0 && (r[c - t] && l.push(r[c - t]), n > 0 && r[c - t - 1] && l.push(r[c - t - 1]), n < t - 1 && r[c - t + 1] && l.push(r[c - t + 1])), !l.length) i.push(s), r[c] = s++;
		else {
			let e = Math.min(...l);
			r[c] = e;
			for (let t of l) o(e, t);
		}
	}
	let c = /* @__PURE__ */ new Map(), l = new Int32Array(s), u = 0;
	for (let e = 1; e < s; e++) {
		let t = a(e);
		l[t] || (l[t] = ++u), l[e] = l[t];
	}
	for (let e = 0; e < n; e++) for (let i = 0; i < t; i++) {
		let a = e * t + i;
		if (!r[a]) continue;
		let o = l[r[a]];
		r[a] = o;
		let s = c.get(o);
		s || (s = {
			label: o,
			area: 0,
			x0: i,
			y0: e,
			x1: i,
			y1: e,
			sx: 0,
			sy: 0,
			border: !1
		}, c.set(o, s)), s.area++, s.sx += i, s.sy += e, i < s.x0 && (s.x0 = i), i > s.x1 && (s.x1 = i), e < s.y0 && (s.y0 = e), e > s.y1 && (s.y1 = e), (i === 0 || e === 0 || i === t - 1 || e === n - 1) && (s.border = !0);
	}
	return {
		labels: r,
		comps: [...c.values()]
	};
}
function C(e, t, n, r, i, a) {
	let o = n.x1 - n.x0 + 3, s = n.y1 - n.y0 + 3, c = new Uint8Array(o * s);
	for (let r = n.y0; r <= n.y1; r++) for (let i = n.x0; i <= n.x1; i++) e[r * t + i] === n.label && (c[(r - n.y0 + 1) * o + (i - n.x0 + 1)] = 1);
	let l = new Float32Array(o * s);
	for (let e = 0; e < l.length; e++) l[e] = c[e] ? 1e9 : 0;
	for (let e = 1; e < s - 1; e++) for (let t = 1; t < o - 1; t++) {
		let n = e * o + t;
		c[n] && (l[n] = Math.min(l[n], l[n - 1] + 3, l[n - o] + 3, l[n - o - 1] + 4, l[n - o + 1] + 4));
	}
	for (let e = s - 2; e > 0; e--) for (let t = o - 2; t > 0; t--) {
		let n = e * o + t;
		c[n] && (l[n] = Math.min(l[n], l[n + 1] + 3, l[n + o] + 3, l[n + o + 1] + 4, l[n + o - 1] + 4));
	}
	let u = 0;
	for (let e = 0; e < l.length; e++) l[e] > u && (u = l[e]);
	let d = [];
	for (let e = 1; e < s - 1; e++) for (let t = 1; t < o - 1; t++) {
		let n = e * o + t, r = l[n];
		!c[n] || r < i * u || r >= l[n - 1] && r >= l[n + 1] && r >= l[n - o] && r >= l[n + o] && r >= l[n - o - 1] && r >= l[n - o + 1] && r >= l[n + o - 1] && r >= l[n + o + 1] && d.push({
			i: n,
			v: r
		});
	}
	d.sort((e, t) => t.v - e.v);
	let f = Math.max(2, .8 * r), p = [];
	for (let e of d) {
		let t = e.i % o, n = e.i / o | 0;
		p.every((e) => Math.hypot(e % o - t, (e / o | 0) - n) > f) && p.push(e.i);
	}
	if (p.length < 2) return [];
	let m = [];
	for (let e = 0; e < l.length; e++) c[e] && m.push(e);
	m.sort((e, t) => l[t] - l[e]);
	let h = Math.PI * r * r, g = w(p, m, l, o, s, n);
	for (; p.length > 2;) {
		let e = -1;
		if (g.forEach((t, n) => {
			t.area < a * h && (e < 0 || t.area < g[e].area) && (e = n);
		}), e < 0) break;
		p.splice(e, 1), g = w(p, m, l, o, s, n);
	}
	return p.length === 2 && g.some((e) => e.area < a * h) ? [] : g.filter((e) => e.area > 0).map((e) => ({
		x: e.x0,
		y: e.y0,
		w: e.x1 - e.x0 + 1,
		h: e.y1 - e.y0 + 1,
		cx: e.sx / e.area,
		cy: e.sy / e.area,
		area: e.area
	}));
}
function w(e, t, n, r, i, a) {
	let o = new Int32Array(r * i);
	e.forEach((e, t) => o[e] = t + 1);
	for (let e = 0; e < 6; e++) {
		let e = !1;
		for (let i of t) {
			if (o[i]) continue;
			let t = [
				i - 1,
				i + 1,
				i - r,
				i + r,
				i - r - 1,
				i - r + 1,
				i + r - 1,
				i + r + 1
			], a = 0, s = -1;
			for (let e of t) o[e] && n[e] > s && (s = n[e], a = o[e]);
			a && (o[i] = a, e = !0);
		}
		if (!e) break;
	}
	let s = e.map(() => ({
		area: 0,
		sx: 0,
		sy: 0,
		x0: Infinity,
		y0: Infinity,
		x1: -Infinity,
		y1: -Infinity
	}));
	for (let e = 0; e < o.length; e++) {
		let t = o[e];
		if (!t) continue;
		let n = s[t - 1], i = e % r - 1 + a.x0, c = (e / r | 0) - 1 + a.y0;
		n.area++, n.sx += i, n.sy += c, i < n.x0 && (n.x0 = i), i > n.x1 && (n.x1 = i), c < n.y0 && (n.y0 = c), c > n.y1 && (n.y1 = c);
	}
	return s;
}
function T(e) {
	if (!e.length) return 1;
	let t = [...e].sort((e, t) => e - t), n = t[Math.floor((t.length - 1) / 4)];
	return E(t.filter((e) => e >= .6 * n && e <= 1.6 * n));
}
function E(e) {
	if (!e.length) return 1;
	let t = [...e].sort((e, t) => e - t);
	return t[t.length / 2 | 0];
}
function D(e, t = {
	single: "#f5c400",
	split: "#ff7a00"
}) {
	let n = e.width, r = e.height, i = Math.max(1, +(Math.min(n, r) / 160).toFixed(2)), a = Math.max(8, +(Math.min(n, r) / 22).toFixed(1)), o = (e) => /^#[0-9a-f]{3,8}$/i.test(e) ? e : "#f5c400";
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${r}" width="${n}" height="${r}">${e.blobs.map((e, n) => {
		let r = +(Math.max(e.w, e.h) / 2 + i * 2).toFixed(1), s = +e.cx.toFixed(1), c = +e.cy.toFixed(1), l = e.k > 1 ? `×${e.k}` : String(n + 1);
		return `<circle cx="${s}" cy="${c}" r="${r}" fill="none" stroke="${o(e.split ? t.split : t.single)}" stroke-width="${i}"/><text x="${s}" y="${+(c + a * .35).toFixed(1)}" font-size="${a}" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" fill="#fff" stroke="#111" stroke-width="${+(i * .9).toFixed(2)}" paint-order="stroke">${l}</text>`;
	}).join("")}</svg>`;
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function O(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/blobs/blobs.ts
var k = {
	status: "idle",
	error: null,
	width: 0,
	height: 0,
	count: 0,
	estimate: 0,
	clusters: 0,
	median: 0,
	reference: "median",
	polarity: null,
	ms: 0,
	runs: 0,
	blobs: [],
	overlay: { url: "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%2F%3E" }
}, A = 2e3, j = [
	"auto",
	"dark",
	"light"
], M = class extends e {
	constructor(...e) {
		super(...e), this.source = "", this.control = "", this.auto = !1, this.interval = 500, this.maxSize = 640, this.polarity = "auto", this.flatten = .12, this.bias = 0, this.open = 1, this.minAreaFrac = 2e-4, this.minAreaRel = .3, this.noSplit = !1, this.splitRatio = 1.6, this.peakRel = .55, this.minPartRel = .6, this.dropBorder = !1, this.refFrom = "", this.params = "", this.fit = "contain", this.hiddenPreview = !1, this.outDataProvider = "", this.result = null, this.stateValue = { ...k }, this.trigger = new f(), this.unsubs = [], this.live = {}, this.refPoint = null, this.image = null, this.lastSeq = -1, this.lastRun = 0, this.timer = null, this.runs = 0;
	}
	static {
		this.styles = t`
    :host { display: block; line-height: 0; pointer-events: none; }
    :host([hidden-preview]) { display: none; }
    svg { display: block; width: 100%; height: 100%; overflow: visible; }
    text { font-family: ui-monospace, monospace; font-weight: 700; paint-order: stroke; }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.publish(k), this.syncAuto();
	}
	disconnectedCallback() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.timer && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("control") || e.has("refFrom") || e.has("params")) && this.listen(), (e.has("auto") || e.has("interval")) && this.syncAuto();
	}
	listen() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.trigger.reset(), this.control && this.unsubs.push(d(this.control, (e) => {
			this.trigger.feed(e) && this.run();
		})), this.refFrom && this.unsubs.push(d(this.refFrom, (e) => {
			let t = e, n = p(t?.x, 0, 1), r = p(t?.y, 0, 1);
			this.refPoint = n !== void 0 && r !== void 0 ? {
				x: n,
				y: r
			} : null, this.recompute();
		})), this.params && this.unsubs.push(d(this.params, (e) => {
			this.live = N(e), this.recompute();
		}));
	}
	syncAuto() {
		if (this.timer && clearInterval(this.timer), this.timer = null, !this.auto) return;
		let e = () => {
			let e = this.resolve();
			if (!e || !m(e)) return;
			let t = e.frameSeq;
			t !== this.lastSeq && (performance.now() - this.lastRun < Math.max(100, this.interval) || this.run(!0) && (this.lastSeq = t));
		};
		this.timer = setInterval(e, 100), e();
	}
	resolve() {
		if (!this.source.startsWith("#")) return null;
		let e = this.source.slice(1);
		return this.getRootNode().getElementById?.(e) ?? document.getElementById(e);
	}
	options() {
		let e = {
			polarity: j.includes(this.polarity) ? this.polarity : "auto",
			flatten: P(this.flatten, .02, .5),
			bias: P(this.bias, -3, 3),
			open: Math.round(P(this.open, 0, 4)),
			minAreaFrac: P(this.minAreaFrac, 0, .5),
			minAreaRel: P(this.minAreaRel, 0, 1),
			split: !this.noSplit,
			splitRatio: P(this.splitRatio, 1.1, 5),
			peakRel: P(this.peakRel, .1, .95),
			minPartRel: P(this.minPartRel, .1, 1),
			dropBorder: this.dropBorder,
			...this.live
		};
		return this.refPoint && this.image && (e.refPoint = {
			x: this.refPoint.x * (this.image.width - 1),
			y: this.refPoint.y * (this.image.height - 1)
		}), e;
	}
	fail(e) {
		this.result = null, this.publish({
			...k,
			status: "error",
			error: e,
			runs: this.runs
		});
	}
	publish(e) {
		this.stateValue = e, this.outDataProvider && c(this.outDataProvider, e), this.dispatchEvent(new CustomEvent("blobs-state", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	run(e = !1) {
		let t = this.resolve();
		if (!t || !m(t)) return e || this.fail("source introuvable ou sans image"), !1;
		let n = t.getFrameCanvas();
		if (!n || !n.width || !n.height) return e || this.fail("image pas encore prête"), !1;
		this.lastRun = performance.now();
		try {
			let e = Math.min(1, Math.max(64, Math.min(1600, this.maxSize)) / Math.max(n.width, n.height)), t = Math.max(1, Math.round(n.width * e)), r = Math.max(1, Math.round(n.height * e)), i = document.createElement("canvas");
			i.width = t, i.height = r;
			let a = i.getContext("2d", { willReadFrequently: !0 });
			if (!a) throw Error("canvas 2D indisponible");
			a.drawImage(n, 0, 0, t, r), this.image = a.getImageData(0, 0, t, r);
		} catch (e) {
			return this.fail(e instanceof Error && e.name === "SecurityError" ? "image non lisible (CORS)" : e instanceof Error ? e.message : "lecture de l'image impossible"), !0;
		}
		return this.recompute(), !0;
	}
	recompute() {
		let e = this.image;
		if (e) {
			this.publish({
				...this.stateValue,
				status: "working",
				error: null
			});
			try {
				let t = _(e.data, e.width, e.height, this.options());
				this.result = t, this.runs++;
				let n = t.blobs.slice(0, A);
				this.publish({
					status: "ready",
					error: null,
					width: t.width,
					height: t.height,
					count: t.count,
					estimate: t.estimate,
					clusters: t.blobs.filter((e) => e.k > 1).length,
					median: Math.round(t.median),
					reference: t.reference,
					polarity: t.polarity,
					ms: t.ms,
					runs: this.runs,
					blobs: n.map((e) => ({
						id: e.id,
						cx: F(e.cx),
						cy: F(e.cy),
						x: e.x,
						y: e.y,
						w: e.w,
						h: e.h,
						nx: I(e.cx / t.width),
						ny: I(e.cy / t.height),
						nw: I(e.w / t.width),
						nh: I(e.h / t.height),
						area: e.area,
						k: e.k,
						split: e.split,
						border: e.border
					})),
					overlay: { url: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(D({
						width: t.width,
						height: t.height,
						blobs: n
					})) }
				});
			} catch (e) {
				this.fail(e instanceof Error ? e.message : "échec de l'analyse");
			}
		}
	}
	render() {
		let e = this.result;
		if (!e || this.hiddenPreview) return n;
		let t = Math.max(1, Math.min(e.width, e.height) / 160), i = Math.max(8, Math.min(e.width, e.height) / 22);
		return r`<svg viewBox="0 0 ${e.width} ${e.height}" preserveAspectRatio=${this.fit === "cover" ? "xMidYMid slice" : "xMidYMid meet"} role="img" aria-label=${`${e.count} objets`}>
      ${e.blobs.slice(0, A).map((e, n) => r`
        <circle cx=${e.cx} cy=${e.cy} r=${Math.max(e.w, e.h) / 2 + t * 2} fill="none" stroke=${e.split ? "var(--sonic-blobs-split, #ff7a00)" : "var(--sonic-blobs-color, #f5c400)"} stroke-width=${t}></circle>
        <text x=${e.cx} y=${e.cy + i * .35} font-size=${i} text-anchor="middle" fill="#fff" stroke="#111" stroke-width=${t * .9}>${e.k > 1 ? `×${e.k}` : n + 1}</text>`)}
    </svg>`;
	}
};
O([a({ type: String })], M.prototype, "source", void 0), O([a({ type: String })], M.prototype, "control", void 0), O([a({ type: Boolean })], M.prototype, "auto", void 0), O([a({ type: Number })], M.prototype, "interval", void 0), O([a({
	type: Number,
	attribute: "max-size"
})], M.prototype, "maxSize", void 0), O([a({ type: String })], M.prototype, "polarity", void 0), O([a({ type: Number })], M.prototype, "flatten", void 0), O([a({ type: Number })], M.prototype, "bias", void 0), O([a({ type: Number })], M.prototype, "open", void 0), O([a({
	type: Number,
	attribute: "min-area-frac"
})], M.prototype, "minAreaFrac", void 0), O([a({
	type: Number,
	attribute: "min-area-rel"
})], M.prototype, "minAreaRel", void 0), O([a({
	type: Boolean,
	attribute: "no-split"
})], M.prototype, "noSplit", void 0), O([a({
	type: Number,
	attribute: "split-ratio"
})], M.prototype, "splitRatio", void 0), O([a({
	type: Number,
	attribute: "peak-rel"
})], M.prototype, "peakRel", void 0), O([a({
	type: Number,
	attribute: "min-part-rel"
})], M.prototype, "minPartRel", void 0), O([a({
	type: Boolean,
	attribute: "drop-border"
})], M.prototype, "dropBorder", void 0), O([a({
	type: String,
	attribute: "ref-from"
})], M.prototype, "refFrom", void 0), O([a({ type: String })], M.prototype, "params", void 0), O([a({ type: String })], M.prototype, "fit", void 0), O([a({
	type: Boolean,
	attribute: "hidden-preview"
})], M.prototype, "hiddenPreview", void 0), O([a({
	type: String,
	attribute: "out-data-provider"
})], M.prototype, "outDataProvider", void 0), O([o()], M.prototype, "result", void 0), M = O([i("sonic-blobs")], M);
function N(e) {
	let t = e && typeof e == "object" ? e : {}, n = {};
	typeof t.polarity == "string" && j.includes(t.polarity) && (n.polarity = t.polarity);
	let r = p(t.bias, -3, 3);
	r !== void 0 && (n.bias = r);
	let i = p(t.flatten, .02, .5);
	i !== void 0 && (n.flatten = i);
	let a = p(t.open, 0, 4);
	a !== void 0 && (n.open = Math.round(a));
	let o = p(t.minAreaRel, 0, 1);
	return o !== void 0 && (n.minAreaRel = o), typeof t.split == "boolean" && (n.split = t.split), typeof t.split == "number" && (n.split = t.split !== 0), typeof t.dropBorder == "boolean" && (n.dropBorder = t.dropBorder), n;
}
var P = (e, t, n) => Number.isFinite(e) ? Math.min(n, Math.max(t, e)) : t, F = (e) => Math.round(e * 10) / 10, I = (e) => Math.round(e * 1e4) / 1e4;
export { h as MAX_PIXELS, M as SonicBlobs, _ as detectBlobs, D as toOverlaySvg };
