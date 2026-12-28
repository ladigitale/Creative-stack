import { $ as e, A as t, B as n, C as r, D as i, E as a, F as o, G as s, H as c, I as l, J as u, K as d, L as f, M as p, N as m, O as h, P as g, Q as _, R as v, S as y, T as b, U as x, V as S, W as C, X as w, Y as T, Z as ee, _ as E, a as D, at as te, b as ne, c as re, ct as ie, d as ae, et as oe, f as se, g as ce, h as le, i as ue, it as de, j as fe, k as pe, l as me, lt as he, m as ge, n as _e, nt as ve, o as ye, p as be, q as xe, r as O, rt as Se, s as Ce, st as we, t as Te, tt as Ee, u as De, v as Oe, w as ke, x as Ae, y as je, z as Me } from "./driver-CDRVjkDU.js";
import { LitElement as k, css as A, html as j, nothing as Ne, svg as Pe } from "lit";
import { customElement as M, property as N, query as Fe, state as Ie } from "lit/decorators.js";
import { HTML as Le, PublisherManager as Re } from "@supersoniks/concorde/utils";
import { PublisherManager as ze, PublisherProxy as Be, dp as Ve, get as He, set as Ue } from "@supersoniks/concorde/core/utils/PublisherProxy";
import We from "jsonata";
import { StrictGetMode as Ge, getStrictGetMode as Ke } from "@supersoniks/concorde/utils/strictGet";
import { Subscriber as qe } from "@supersoniks/concorde/mixins";
import { SonicToast as Je } from "@supersoniks/concorde/toast";
import Ye from "@supersoniks/concorde/core/utils/HTML";
import { repeat as Xe } from "lit/directives/repeat.js";
import { templateContent as Ze } from "lit/directives/template-content.js";
import Qe from "@supersoniks/concorde/core/utils/Objects";
import $e from "@supersoniks/concorde/core/utils/url-pattern";
import "@supersoniks/concorde/if";
import "@supersoniks/concorde/value";
import { Application as et, BufferImageSource as tt, CanvasSource as nt, Color as rt, ColorMatrixFilter as it, Container as at, FillGradient as ot, FillPattern as st, Graphics as ct, GraphicsContext as lt, Matrix as ut, Mesh as dt, MeshGeometry as ft, NoiseFilter as pt, RenderTexture as mt, Sprite as ht, Text as gt, Texture as _t } from "pixi.js";
import "pixi.js/unsafe-eval";
// src/addons/interactive/registry.ts
var vt = /* @__PURE__ */ new Map();
function yt(e) {
	vt.set(e.id, e);
}
function bt(e) {
	vt.delete(e);
}
function P(e, t) {
	let n = vt.get(e);
	n && n.dispatch({
		...t,
		t: t.t ?? performance.now()
	});
}
// src/shared/algo/fsm.ts
function xt(e, t) {
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n) return;
		n = n[e];
	}
	return n;
}
function St(e, t) {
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
function Ct(e, t) {
	if (!e) return !0;
	for (let [n, r] of Object.entries(e)) if (!St(xt(t, n), r)) return !1;
	return !0;
}
function wt(e, t, n, r) {
	let i = e && typeof e == "object" ? e : {}, a = i.states ?? {}, o = typeof t == "string" && t ? t : String(i.initial ?? ""), s = typeof n == "string" ? n : n?.type;
	if (typeof s != "string") return o;
	for (let e of [o, "*"]) {
		let t = a[e]?.on?.[s];
		if (t !== void 0) for (let e of Array.isArray(t) ? t : [t]) {
			if (typeof e == "string") return e;
			if (e && typeof e == "object" && typeof e.target == "string" && Ct(e.when, r)) return e.target;
		}
	}
	return o;
}
// src/shared/algo/grid.ts
var Tt = 65536, Et = /* @__PURE__ */ new Map(), Dt = 16;
function Ot(e, t) {
	return e == null ? null : typeof e == "string" ? t === "rows" ? [...e] : [e] : Array.isArray(e) ? e.map((e) => typeof e == "number" ? e : String(e)) : typeof e == "number" ? [e] : null;
}
function kt(e) {
	return JSON.stringify([
		e.walls ?? null,
		e.costs ?? null,
		e.opaque ?? null,
		!!e.diag,
		!!e.cut
	]);
}
function At(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function F(e, t = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("grille : liste de lignes attendue");
	let n = At(t), r = typeof e[0] == "string" ? "rows" : "matrix", i = r === "rows" ? e.join("\n") : JSON.stringify(e), a = `${r}|${kt(n)}|${i}`, o = Et.get(a);
	if (o) return Et.delete(a), Et.set(a, o), o;
	let s = e.length, c = 0;
	for (let t of e) {
		let e = r === "rows" ? String(t).length : Array.isArray(t) ? t.length : 0;
		e > c && (c = e);
	}
	if (!c) throw Error("grille : lignes vides");
	if (c * s > 65536) throw Error(`grille trop grande : ${c}×${s} (${Tt} cases au plus)`);
	let l = new Set(Ot(n.walls, r) ?? (r === "rows" ? ["#"] : [1])), u = Ot(n.opaque, r), d = u ? new Set(u) : l, f = n.costs && typeof n.costs == "object" ? n.costs : {}, p = c * s, m = new Int32Array(p), h = new Float32Array(p), g = new Uint8Array(p), _ = [], v = /* @__PURE__ */ new Map(), y = [], b = [], x = Infinity, S = (e) => {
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
	return Et.set(a, w), Et.size > Dt && Et.delete(Et.keys().next().value), w;
}
function jt(e) {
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
function Mt(e) {
	if (Array.isArray(e) && e.length && (Array.isArray(e[0]) || e[0] && typeof e[0] == "object")) {
		let t = [];
		for (let n of e) {
			let e = jt(n);
			e && t.push(e);
		}
		return t;
	}
	let t = jt(e);
	return t ? [t] : [];
}
function Nt(e, t, n) {
	return t >= 0 && n >= 0 && t < e.w && n < e.h;
}
var Pt = [
	1,
	0,
	-1,
	0
], Ft = [
	0,
	1,
	0,
	-1
], It = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], Lt = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function Rt(e, t, n) {
	let r = e.w, i = e.h, a = e.cost, o = t % r, s = (t - o) / r, c = e.diag ? 8 : 4;
	for (let t = 0; t < c; t++) {
		let c = o + It[t], l = s + Lt[t];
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
function zt(e, t, n) {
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
function Bt(e, t, n = e.values) {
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
function Vt(e, t) {
	let n = t % e.w;
	return [n, (t - n) / e.w];
}
// src/shared/algo/ops.ts
function Ht(e, t, n = {}) {
	if (!Nt(e, t[0], t[1])) return [];
	let r = e.w, i = e.h, a = t[1] * r + t[0], o = n.match === "walkable";
	if (o && e.cost[a] === Infinity) return [];
	let s = e.code[a], c = Math.max(1, Math.min(n.max ?? Infinity, r * i)), l = new Uint8Array(r * i), u = new Int32Array(r * i), d = 0, f = 0;
	u[f++] = a, l[a] = 1;
	let p = n.diag ? 8 : 4;
	for (; d < f && f < c;) {
		let t = u[d++], n = t % r, a = (t - n) / r;
		for (let t = 0; t < p; t++) {
			let d = n + It[t], p = a + Lt[t];
			if (d < 0 || p < 0 || d >= r || p >= i) continue;
			let m = p * r + d;
			if (!l[m] && !(o ? e.cost[m] === Infinity : e.code[m] !== s) && (l[m] = 1, u[f++] = m, f >= c)) break;
		}
	}
	return Array.from(u.subarray(0, f));
}
function Ut(e, t = {}) {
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
		let n = o(t), r = d.get(n), [i, a] = Vt(e, t);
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
function Wt(e, t, n = 4096) {
	let r = e.values.indexOf(t), i = [];
	if (r < 0) return i;
	for (let t = 0; t < e.code.length && i.length < n; t++) e.code[t] === r && i.push(Vt(e, t));
	return i;
}
function Gt(e, t = 3, n = {}) {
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
		if (Nt(e, u, d) && e.code[d * e.w + u] === l) continue;
		let f = 1;
		for (; Nt(e, c + t * f, i + n * f) && e.code[(i + n * f) * e.w + c + t * f] === l;) f++;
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
function Kt(e, t, n = "down") {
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
function qt(e) {
	let t = /^\s*B([0-8]*)\s*\/\s*S([0-8]*)\s*$/i.exec(e), n = Array(9).fill(!1), r = Array(9).fill(!1);
	if (!t) throw Error(`règle d'automate invalide : ${e} (ex. B3/S23)`);
	for (let e of t[1]) n[+e] = !0;
	for (let e of t[2]) r[+e] = !0;
	return {
		born: n,
		survive: r
	};
}
function Jt(e, t, n, r, i = !1, a = !1) {
	let o = new Uint8Array(t * n);
	for (let s = 0; s < n; s++) for (let c = 0; c < t; c++) {
		let l = 0;
		for (let r = 0; r < 8; r++) {
			let o = c + It[r], u = s + Lt[r];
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
function Yt(e, t, n = 256) {
	return [Math.max(1, Math.min(n, Math.floor(Number(e) || 0))), Math.max(1, Math.min(n, Math.floor(Number(t) || 0)))];
}
function Xt(e, t, n, r = "backtracker") {
	let [i, a] = Yt(e, t, 127), o = i * 2 + 1, s = a * 2 + 1, c = new Uint8Array(o * s), l = (e, t) => (2 * t + 1) * o + 2 * e + 1, u = (e, t) => c[l(e, t)] = 1, d = (e, t, n, r) => {
		u(e, t), u(n, r), c[(t + r + 1) * o + (e + n + 1)] = 1;
	}, f = i * a, p = (e) => {
		let t = e % i, n = (e - t) / i, r = [];
		for (let e = 0; e < 4; e++) {
			let o = t + Pt[e], s = n + Ft[e];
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
		en(r, n);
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
function Zt(e, t, n, r = .45, i = 4, a = "B5678/S45678", o = !0) {
	let [s, c] = Yt(e, t), l = new Uint8Array(s * c);
	for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) l[e * s + t] = +(t === 0 || e === 0 || t === s - 1 || e === c - 1 || n.next() < r);
	let u = qt(a);
	for (let e = 0; e < Math.min(20, i); e++) l = Jt(l, s, c, u, !1, !0);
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
					let o = n + Pt[t], u = a + Ft[t];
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
function Qt(e, t, n, r = {}) {
	let [i, a] = Yt(e, t), o = Math.max(3, Math.floor(r.min ?? 4)), s = Math.max(o, Math.floor(r.max ?? 10)), c = Math.max(1, Math.min(8, Math.floor(r.depth ?? 4))), l = new Uint8Array(i * a), u = [], d = (e, t) => {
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
function $t(e, t, n, r, i = 2e3, a = 20) {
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
function en(e, t) {
	for (let n = e.length - 1; n > 0; n--) {
		let r = t.int(n + 1), i = e[n];
		e[n] = e[r], e[r] = i;
	}
	return e;
}
function tn(e, t) {
	let n = 0;
	for (let t of e) t > 0 && (n += t);
	if (!(n > 0)) return -1;
	let r = t.next() * n;
	for (let t = 0; t < e.length; t++) if (e[t] > 0 && (r -= e[t], r < 0)) return t;
	for (let t = e.length - 1; t >= 0; t--) if (e[t] > 0) return t;
	return -1;
}
function nn(e, t) {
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
var rn = class {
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
}, an = 1e5, on = /* @__PURE__ */ new WeakMap();
function sn(e) {
	if (!e || typeof e != "object") throw Error("graphe : objet attendu");
	let t = on.get(e);
	if (t) return t;
	let n = [], r = /* @__PURE__ */ new Map(), i = [], a = (e) => {
		let t = String(e), a = r.get(t);
		return a === void 0 && (a = n.length, r.set(t, a), n.push(t), i.push([])), a;
	}, o = 0, s = (e, t, n, r) => {
		let s = n == null ? 1 : Number(n);
		if (!(s >= 0) || !Number.isFinite(s)) return;
		if (++o > 1e5) throw Error(`graphe trop grand (${an} arêtes au plus)`);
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
	return on.set(e, l), l;
}
function cn(e, t, n = Infinity, r) {
	let i = e.names.length, a = new Float64Array(i).fill(Infinity), o = new Int32Array(i).fill(-1), s = new rn(64);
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
function ln(e, t, n) {
	let r = sn(e), i = r.index.get(String(t)), a = new Set((Array.isArray(n) ? n : [n]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0));
	if (i === void 0 || !a.size) return {
		found: !1,
		path: [],
		cost: null
	};
	let { dist: o, prev: s, end: c } = cn(r, [i], Infinity, a);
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
function un(e, t, n) {
	let r = sn(e), { dist: i } = cn(r, (Array.isArray(t) ? t : [t]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0), n), a = {};
	return i.forEach((e, t) => {
		e !== Infinity && (a[r.names[t]] = e);
	}), a;
}
function dn(e) {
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
var fn = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function pn(e, t) {
	let n = e[0] - t[0], r = e[1] - t[1];
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
function mn(e) {
	return fn.map(([t, n]) => [e[0] + t, e[1] + n]);
}
function hn(e, t) {
	let n = -e - t, r = Math.round(e), i = Math.round(t), a = Math.round(n), o = Math.abs(r - e), s = Math.abs(i - t), c = Math.abs(a - n);
	return o > s && o > c ? r = -i - a : s > c && (i = -r - a), [r + 0, i + 0];
}
function gn(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t)));
	if (n === 0) return [[e[0], e[1]]];
	let r = [], i = [e[0] + fn[4][0] * n, e[1] + fn[4][1] * n];
	for (let e = 0; e < 6; e++) for (let t = 0; t < n; t++) r.push(i), i = [i[0] + fn[e][0], i[1] + fn[e][1]];
	return r;
}
function _n(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t))), r = [];
	for (let t = 0; t <= n; t++) r.push(...gn(e, t));
	return r;
}
function vn(e, t) {
	let n = pn(e, t), r = [], i = e[0] + 1e-6, a = e[1] + 1e-6, o = t[0] + 1e-6, s = t[1] + 1e-6;
	for (let e = 0; e <= n; e++) {
		let t = n === 0 ? 0 : e / n;
		r.push(hn(i + (o - i) * t, a + (s - a) * t));
	}
	return r;
}
function yn(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? [t * 1.5 * r, t * Math.sqrt(3) * (i + r / 2)] : [t * Math.sqrt(3) * (r + i / 2), t * 1.5 * i];
}
function bn(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? hn(2 / 3 * r / t, (-r / 3 + Math.sqrt(3) / 3 * i) / t) : hn((Math.sqrt(3) / 3 * r - i / 3) / t, 2 / 3 * i / t);
}
// src/shared/algo/interp.ts
var xn = 1.70158, Sn = xn * 1.525, Cn = 2.70158, wn = 2 * Math.PI / 3, Tn = 2 * Math.PI / 4.5;
function En(e) {
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e -= 1.5 / n) * e + .75 : e < 2.5 / n ? t * (e -= 2.25 / n) * e + .9375 : t * (e -= 2.625 / n) * e + .984375;
}
var Dn = {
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
	inBack: (e) => Cn * e ** 3 - xn * e * e,
	outBack: (e) => 1 + Cn * (e - 1) ** 3 + xn * (e - 1) ** 2,
	inOutBack: (e) => e < .5 ? (2 * e) ** 2 * (7.189819 * e - Sn) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (e * 2 - 2) + Sn) + 2) / 2,
	inElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : -(2 ** (10 * e - 10)) * Math.sin((e * 10 - 10.75) * wn),
	outElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : 2 ** (-10 * e) * Math.sin((e * 10 - .75) * wn) + 1,
	inOutElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? -(2 ** (20 * e - 10) * Math.sin((20 * e - 11.125) * Tn)) / 2 : 2 ** (-20 * e + 10) * Math.sin((20 * e - 11.125) * Tn) / 2 + 1,
	inBounce: (e) => 1 - En(1 - e),
	outBounce: En,
	inOutBounce: (e) => e < .5 ? (1 - En(1 - 2 * e)) / 2 : (1 + En(2 * e - 1)) / 2,
	smoothstep: (e) => e * e * (3 - 2 * e),
	smootherstep: (e) => e * e * e * (e * (e * 6 - 15) + 10)
};
function On(e, t) {
	let n = Dn[e];
	if (!n) throw Error(`courbe inconnue : ${e} (${Object.keys(Dn).join(", ")})`);
	return n(Math.min(1, Math.max(0, t)));
}
var kn = (e, t, n) => e + (t - e) * n;
function An(e, t, n, r, i, a = !1) {
	let o = n === t ? 0 : (e - t) / (n - t);
	return a && (o = Math.min(1, Math.max(0, o))), r + (i - r) * o;
}
function jn(e, t, n) {
	let r = Math.abs(n);
	return e < t ? Math.min(t, e + r) : Math.max(t, e - r);
}
function Mn(e, t) {
	let n = (t - e) % 360;
	return n > 180 && (n -= 360), n <= -180 && (n += 360), n;
}
var Nn = (e, t, n) => e + Mn(e, t) * n;
function Pn(e, t, n, r, i, a = Infinity) {
	let o = Math.max(1e-4, r), s = 2 / o, c = s * i, l = 1 / (1 + c + .48 * c * c + .235 * c * c * c), u = e - t, d = a * o;
	u = Math.min(d, Math.max(-d, u));
	let f = e - u, p = (n + s * u) * i, m = (n - s * p) * l, h = f + (u + p) * l;
	return t - e > 0 == h > t && (h = t, m = (h - t) / Math.max(i, 1e-6)), {
		value: h,
		velocity: m
	};
}
// src/shared/algo/sight.ts
function Fn(e, t, n = 4096) {
	let [r, i] = e, [a, o] = t, s = Math.abs(a - r), c = -Math.abs(o - i), l = r < a ? 1 : -1, u = i < o ? 1 : -1, d = s + c, f = [];
	for (let e = 0; e <= n && (f.push([r, i]), r !== a || i !== o); e++) {
		let e = 2 * d;
		e >= c && (d += c, r += l), e <= s && (d += s, i += u);
	}
	return f;
}
function In(e, t, n, r = "see") {
	let i = Fn(t, n), a = r === "walk" ? i.length : i.length - 1;
	for (let t = 1; t < a; t++) {
		let [n, a] = i[t];
		if (!Nt(e, n, a)) return !1;
		let o = a * e.w + n;
		if (r === "see" ? e.opaque[o] : e.cost[o] === Infinity) return !1;
	}
	if (r === "walk" && e.diag && !e.cut) for (let t = 1; t < i.length; t++) {
		let [n, r] = i[t - 1], [a, o] = i[t];
		if (n !== a && r !== o && (e.cost[r * e.w + a] === Infinity || e.cost[o * e.w + n] === Infinity)) return !1;
	}
	return !0;
}
var Ln = [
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
function Rn(e, t, n) {
	let r = new Uint8Array(e.w * e.h), [i, a] = t;
	if (!Nt(e, i, a)) return r;
	r[a * e.w + i] = 1;
	let o = Math.max(0, Math.min(512, n)), s = (o + .5) * (o + .5), c = (t, n) => !Nt(e, t, n) || e.opaque[n * e.w + t] === 1, l = (t, n, u, d, f, p, m) => {
		if (n < u) return;
		let h = 0;
		for (let g = t; g <= o; g++) {
			let t = !1;
			for (let _ = -g, v = -g; _ <= 0; _++) {
				let y = (_ - .5) / (v + .5), b = (_ + .5) / (v - .5);
				if (n < b) continue;
				if (u > y) break;
				let x = i + _ * d + v * f, S = a + _ * p + v * m;
				_ * _ + v * v <= s && Nt(e, x, S) && (r[S * e.w + x] = 1), t ? c(x, S) ? h = b : (t = !1, n = h) : c(x, S) && g < o && (t = !0, l(g + 1, n, y, d, f, p, m), h = b);
			}
			if (t) break;
		}
	};
	for (let [e, t, n, r] of Ln) l(1, 1, 0, e, t, n, r);
	return r;
}
// src/shared/algo/path.ts
var zn = 65536, Bn = new rn(1024), Vn = /* @__PURE__ */ new Float64Array(), Hn = /* @__PURE__ */ new Int32Array(), Un = /* @__PURE__ */ new Uint32Array(), Wn = /* @__PURE__ */ new Uint32Array(), Gn = 0;
function Kn(e) {
	Vn.length < e && (Vn = new Float64Array(e), Hn = new Int32Array(e), Un = new Uint32Array(e), Wn = new Uint32Array(e), Gn = 0), Gn = Gn + 1 >>> 0, Gn === 0 && (Un.fill(0), Wn.fill(0), Gn = 1);
}
function qn(e, t, n, r = zn) {
	let { w: i, h: a, diag: o, cut: s } = e, c = i * a, l = {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	};
	if (!t.length || !n.length) return l;
	Kn(c);
	let u = Vn, d = Hn, f = Un, p = Wn, m = Gn, h = n.map((e) => e % i), g = n.map((e) => (e - e % i) / i), _ = new Set(n), v = e.minCost > 0 ? e.minCost : 1, y = (e) => {
		let t = e % i, n = (e - t) / i, r = Infinity;
		for (let e = 0; e < h.length; e++) {
			let i = Math.abs(t - h[e]), a = Math.abs(n - g[e]), s = o ? i + a + (Math.SQRT2 - 2) * Math.min(i, a) : i + a;
			s < r && (r = s);
		}
		return r * v;
	};
	Bn.clear();
	for (let e of t) e < 0 || e >= c || (u[e] = 0, d[e] = -1, f[e] = m, Bn.push(e, y(e)));
	let b = 0, x = -1;
	for (; Bn.size && b < r;) {
		let t = Bn.pop();
		if (p[t] === m) continue;
		if (p[t] = m, b++, _.has(t)) {
			x = t;
			break;
		}
		let n = t % i, r = (t - n) / i, c = u[t], l = o ? 8 : 4;
		for (let o = 0; o < l; o++) {
			let l = n + Jn[o], h = r + Yn[o];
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
			(f[g] !== m || v < u[g]) && (f[g] = m, u[g] = v, d[g] = t, Bn.push(g, v + y(g) * 1.0000001));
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
var Jn = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], Yn = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function Xn(e) {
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
function Zn(e, t) {
	return Nt(e, t[0], t[1]) ? t[1] * e.w + t[0] : -1;
}
function Qn(e, t, n, r = zn) {
	let i = Zn(e, t), a = n.map((t) => Zn(e, t)).filter((t) => t >= 0 && e.cost[t] !== Infinity);
	return i < 0 ? {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	} : qn(Xn(e), [i], a, r);
}
function $n(e, t) {
	if (t.length < 3) return t.slice();
	let n = [t[0]], r = t[0];
	for (let i = 2; i < t.length; i++) In(e, Vt(e, r), Vt(e, t[i]), "walk") || (r = t[i - 1], n.push(r));
	return n.push(t[t.length - 1]), n;
}
function er(e, t, n = Infinity) {
	let r = e.w * e.h, i = new Float64Array(r).fill(Infinity), a = new rn(256);
	for (let n of t) {
		let t = Zn(e, n);
		t < 0 || e.cost[t] === Infinity || (i[t] = 0, a.push(t, 0));
	}
	for (; a.size;) {
		let t = a.peekPriority(), r = a.pop();
		t > i[r] || Rt(e, r, (e, r) => {
			let o = t + r;
			o <= n && o < i[e] && (i[e] = o, a.push(e, o));
		});
	}
	return i;
}
var tr = /* @__PURE__ */ new Map(), nr = 8;
function rr(e, t) {
	let n = `${e.key}|${t.map((e) => e.join(",")).join(";")}`, r = tr.get(n);
	return r ? (tr.delete(n), tr.set(n, r), r) : (r = er(e, t), tr.set(n, r), tr.size > nr && tr.delete(tr.keys().next().value), r);
}
function ir(e, t, n, r = !1) {
	let i = Zn(e, n);
	if (i < 0 || !Number.isFinite(t[i]) || !r && t[i] === 0) return n;
	let a = i, o = r ? -t[i] : t[i], s = Infinity;
	return Rt(e, i, (e, n) => {
		let c = t[e];
		if (!Number.isFinite(c)) return;
		let l = r ? -c : c;
		(l < o - 1e-9 || a !== i && Math.abs(l - o) <= 1e-9 && n < s) && (a = e, o = l, s = n);
	}), Vt(e, a);
}
function ar(e, t, n) {
	let r = er(e, [t], n), i = [];
	for (let t = 0; t < r.length; t++) if (r[t] !== Infinity) {
		let [n, a] = Vt(e, t);
		i.push([
			n,
			a,
			Math.round(r[t] * 1e3) / 1e3
		]);
	}
	return i;
}
// src/shared/algo/rng.ts
var or = class {
	constructor(e) {
		this.seed = sr(e);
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
function sr(e) {
	if (typeof e == "string") {
		let t = 2166136261;
		for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
		return t >>> 0;
	}
	let t = Number(e);
	return Number.isFinite(t) ? t >>> 0 : 0;
}
// src/shared/algo/board.ts
var cr = [
	[1, 0],
	[0, 1],
	[1, 1],
	[1, -1]
];
function lr(e, t, n, r = {}) {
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
	for (let e = 0; e < a; e++) for (let t = 0; t < o; t++) for (let [n, r] of cr) {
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
function ur(e, t = e.cells) {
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
function dr(e, t, n) {
	let r = t[n], i = n % e.w, a = (n - i) / e.w;
	for (let [n, o] of cr) {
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
function fr(e, t = e.cells) {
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
function pr(e, t, n) {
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
var mr = 1e9;
function hr(e, t = 12, n = 40) {
	let r = e.cells.slice(), i = performance.now(), a = 0, o = !1, s = /* @__PURE__ */ new Map(), c = (t, l, u, d, f) => {
		if (!(++a & 63) && performance.now() - i > n && (o = !0), o) return 0;
		let p = fr(e, r);
		if (!p.length) return 0;
		if (l === 0) return pr(e, r, t);
		let m = l > 2 ? r.join("") + t : "";
		if (m) {
			let e = s.get(m);
			if (e && e.d >= l) return e.v;
		}
		let h = -Infinity;
		for (let n of p) {
			r[n] = t;
			let i = dr(e, r, n) ? mr - f : -c(3 - t, l - 1, -d, -u, f + 1);
			if (r[n] = 0, o) return 0;
			if (i > h && (h = i), i > u && (u = i), u >= d) break;
		}
		return m && s.size < 2e5 && s.set(m, {
			d: l,
			v: h
		}), h;
	}, l = fr(e, r);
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
		let n = dr(e, r, t);
		if (r[t] = 0, n) return {
			move: t,
			score: mr,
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
function gr(e, t, n = 3e3, r = 40) {
	let i = fr(e), a = (t, n, r, i, a) => ({
		move: t,
		parent: n,
		kids: [],
		untried: a ? [] : fr(e, i),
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
			n = i, l[n.move] = n.who, dr(e, l, n.move) && (r = n.who);
		}
		if (!r && n.untried.length) {
			let i = t.int(n.untried.length), o = n.untried[i];
			n.untried[i] = n.untried[n.untried.length - 1], n.untried.pop();
			let s = 3 - n.who;
			l[o] = s;
			let c = dr(e, l, o), u = a(o, n, s, l, c);
			n.kids.push(u), n = u, c && (r = s);
		}
		let i = 3 - n.who;
		if (!r) {
			if (e.gravity) for (; !r;) {
				let n = fr(e, l);
				if (!n.length) break;
				let a = n[t.int(n.length)];
				l[a] = i, dr(e, l, a) && (r = i), i = 3 - i;
			}
			else {
				let n = 0;
				for (let e = 0; e < l.length; e++) l[e] || (u[n++] = e);
				for (; !r && n;) {
					let a = t.int(n), o = u[a];
					u[a] = u[--n], l[o] = i, dr(e, l, o) && (r = i), i = 3 - i;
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
function _r(e, t, n, r, i = 0, a = "euclid") {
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
function vr(e) {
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
function yr(e) {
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
function br(e, t) {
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
var xr = [
	1,
	0,
	-1,
	0
], Sr = [
	0,
	1,
	0,
	-1
];
function Cr(e, t, n, r, i = {}) {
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
			let c = t + xr[r], u = e + Sr[r];
			i.wrapSample && (c = (c + o) % o, u = (u + a) % a), u < 0 || u >= a || c < 0 || c >= s[u].length || (f[r][n] |= 1 << l.get(s[u][c]));
		}
	}
	let p = d === 32 ? 4294967295 : (1 << d) - 1, m = u.map((e) => Math.log(e)), h = t * n, g = Math.max(1, Math.min(20, i.tries ?? 8)), _ = (e) => (e -= e >>> 1 & 1431655765, e = (e & 858993459) + (e >>> 2 & 858993459), (e + (e >>> 4) & 252645135) * 16843009 >>> 24);
	for (let e = 0; e < g; e++) {
		let e = new Uint32Array(h).fill(p >>> 0), a = 0, o = 0;
		for (let e = 0; e < d; e++) a += u[e], o += u[e] * m[e];
		let s = new Float64Array(h).fill(a), g = new Float64Array(h).fill(o), v = new Uint8Array(h).fill(d), y = new Float64Array(h);
		for (let e = 0; e < h; e++) y[e] = r.next() * 1e-6;
		let b = [], x = (e) => Math.log(s[e]) - g[e] / s[e] + y[e], S = new rn(h * 2), C = !0, w = (t, n) => {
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
					let c = a + xr[s], l = o + Sr[s];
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
var wr = (e) => Math.round(e * 100) / 100 + 0;
function Tr(e, t, n = {}) {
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
		let t = Er(e.map((t, n) => {
			let r = e[(n + 1) % e.length];
			return [(t[0] + r[0]) / 2, (t[1] + r[1]) / 2];
		}));
		if (t.length < 3) continue;
		let n = Or(t);
		if (Math.abs(n) < S) continue;
		let r = t;
		for (let e = 0; e < C; e++) r = Dr(r);
		w.push({
			points: r.map(([e, t]) => [wr(e * y + b), wr(t * y + x)]),
			hole: n < 0,
			depth: 0,
			area: wr(Math.abs(n) * y * y)
		});
	}
	for (let e of w) {
		let t = e.points[0], n = 0;
		for (let r of w) r !== e && r.area > e.area && kr(t, r.points) && n++;
		e.depth = n;
	}
	return w.sort((e, t) => e.depth - t.depth || t.area - e.area);
}
function Er(e) {
	let t = e.length, n = [];
	for (let r = 0; r < t; r++) {
		let i = e[(r - 1 + t) % t], a = e[r], o = e[(r + 1) % t];
		(a[0] - i[0]) * (o[1] - a[1]) - (a[1] - i[1]) * (o[0] - a[0]) !== 0 && n.push(a);
	}
	return n;
}
function Dr(e) {
	let t = [], n = e.length;
	for (let r = 0; r < n; r++) {
		let i = e[r], a = e[(r + 1) % n];
		t.push([i[0] * .75 + a[0] * .25, i[1] * .75 + a[1] * .25], [i[0] * .25 + a[0] * .75, i[1] * .25 + a[1] * .75]);
	}
	return t;
}
function Or(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r[0] * i[1] - i[0] * r[1];
	}
	return -t / 2;
}
function kr(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
// src/shared/algo/jsonata.ts
var I = (e) => At(e), L = (e, t) => Number.isFinite(Number(e)) && e !== null && e !== "" ? Number(e) : t, Ar = (e, t) => t.map((t) => Vt(e, t)), jr = (e, t) => {
	let n = jt(e);
	if (!n) throw Error(`${t} : case [x, y] attendue`);
	return n;
}, Mr = (e) => Math.round(e * 1e3) / 1e3, Nr = (e, t) => e.kind === "rows" ? String(t ?? "").slice(0, 1) || " " : typeof t == "number" ? t : String(t);
function Pr(e, t, n, r, i) {
	let a = [];
	for (let o = 0; o < n; o++) {
		let n = "";
		for (let a = 0; a < t; a++) n += e[o * t + a] ? r : i;
		a.push(n);
	}
	return a;
}
function Fr(e, t, n) {
	let r = F(e, n), i = jt(t);
	if (!(!i || i[0] < 0 || i[1] < 0 || i[0] >= r.w || i[1] >= r.h)) return r.values[r.code[i[1] * r.w + i[0]]];
}
function Ir(e, t, n) {
	let r = F(e), i = /* @__PURE__ */ new Map();
	for (let e of Mt(t)) e[0] >= 0 && e[1] >= 0 && e[0] < r.w && e[1] < r.h && i.set(e[1] * r.w + e[0], Nr(r, n));
	return zt(e, r, i);
}
function Lr(e, t) {
	let n = F(e);
	return Wt(n, Nr(n, t));
}
function Rr(e, t, n) {
	let r = F(e, n), i = I(n);
	return Ar(r, Ht(r, jr(t, "$gridFlood"), {
		diag: !!i.diag,
		match: i.match === "walkable" ? "walkable" : "same",
		max: L(i.max, Infinity)
	}));
}
function zr(e, t, n, r) {
	let i = F(e, r), a = I(r), o = Nr(i, n), s = Ht(i, jr(t, "$gridFill"), {
		diag: !!a.diag,
		match: a.match === "walkable" ? "walkable" : "same",
		max: L(a.max, Infinity)
	});
	return zt(e, i, new Map(s.map((e) => [e, o])));
}
function Br(e, t) {
	let n = F(e, t), r = I(t), i = r.values == null ? null : (Array.isArray(r.values) ? r.values : n.kind === "rows" ? [...String(r.values)] : [r.values]).map((e) => Nr(n, e)), { labels: a, list: o } = Ut(n, {
		diag: !!r.diag,
		values: i
	}), s = o.map((e) => ({ ...e }));
	if (r.cells) {
		let e = s.map(() => []);
		for (let t = 0; t < a.length; t++) a[t] >= 0 && e[a[t]].length < 4096 && e[a[t]].push(Vt(n, t));
		s.forEach((t, n) => t.cells = e[n]);
	}
	return s;
}
function Vr(e, t, n, r) {
	let i = F(e, r), a = I(r), o = Qn(i, jr(t, "$gridPath"), Mt(n), Math.min(zn, L(a.maxVisits, zn))), s = o.found && a.smooth ? $n(i, o.cells) : o.cells;
	return {
		found: o.found,
		path: Ar(i, s),
		cost: o.found ? Mr(o.cost) : null,
		visited: o.visited
	};
}
function Hr(e, t, n) {
	let r = F(e, n), i = er(r, Mt(t), L(I(n).max, Infinity)), a = [];
	for (let e = 0; e < r.h; e++) {
		let t = [];
		for (let n = 0; n < r.w; n++) {
			let a = i[e * r.w + n];
			t.push(a === Infinity ? -1 : Mr(a));
		}
		a.push(t);
	}
	return a;
}
function Ur(e, t, n, r) {
	let i = F(e, r);
	return ir(i, rr(i, Mt(n)), jr(t, "$gridNext"), !!I(r).flee);
}
function Wr(e, t, n, r) {
	return ar(F(e, r), jr(t, "$gridReach"), L(n, 0));
}
function Gr(e, t) {
	return Fn(jr(e, "$gridLine"), jr(t, "$gridLine"));
}
function Kr(e, t, n, r) {
	return In(F(e, r), jr(t, "$gridSight"), jr(n, "$gridSight"), I(r).walk ? "walk" : "see");
}
function qr(e, t, n, r) {
	let i = F(e, r), a = I(r), o = Rn(i, jr(t, "$gridFov"), L(n, 8));
	if (a.as === "mask") {
		let e = String(a.on ?? "1").slice(0, 1) || "1", t = String(a.off ?? "0").slice(0, 1) || "0";
		return Array.isArray(a.into) && a.into.forEach((t, n) => {
			let r = String(t);
			for (let t = 0; t < Math.min(r.length, i.w) && n < i.h; t++) r[t] === e && (o[n * i.w + t] = 1);
		}), Pr(o, i.w, i.h, e, t);
	}
	let s = [];
	for (let e = 0; e < o.length; e++) o[e] && s.push(Vt(i, e));
	return s;
}
function Jr(e, t, n) {
	let r = F(e), i = I(n), a = i.ignore == null ? [] : (Array.isArray(i.ignore) ? i.ignore : r.kind === "rows" ? [...String(i.ignore)] : [i.ignore]).map((e) => Nr(r, e));
	return Gt(r, L(t, 3), {
		diag: !!i.diag,
		ignore: a
	});
}
function Yr(e, t, n, r) {
	let i = F(e, r), a = n === "up" || n === "left" || n === "right" ? n : "down", o = Kt(i, Nr(i, t), a);
	return o ? Bt(i, o) : e;
}
function Xr(e, t, n) {
	let r = F(e), i = I(n), a = Nr(r, i.alive ?? (r.kind === "rows" ? "#" : 1)), o = Nr(r, i.dead ?? (r.kind === "rows" ? "." : 0)), s = r.values.indexOf(a), c = new Uint8Array(r.w * r.h);
	for (let e = 0; e < c.length; e++) c[e] = +(r.code[e] === s);
	let l = qt(typeof t == "string" && t ? t : "B3/S23"), u = Math.max(1, Math.min(64, Math.floor(L(i.steps, 1))));
	for (let e = 0; e < u; e++) c = Jt(c, r.w, r.h, l, !!i.wrap, i.edge === "alive");
	return Bt(r, c, [o, a]);
}
function Zr(e, t) {
	let n = I(t), r = F(e, t), i;
	if (n.values == null) i = (e) => r.cost[e] === Infinity;
	else {
		let e = (Array.isArray(n.values) ? n.values : r.kind === "rows" ? [...String(n.values)] : [n.values]).map((e) => Nr(r, e)), t = new Set(e.map((e) => r.values.indexOf(e)).filter((e) => e >= 0));
		i = (e) => t.has(r.code[e]);
	}
	let a = Array.isArray(n.offset) ? [L(n.offset[0], 0), L(n.offset[1], 0)] : void 0, o = Tr(r, i, {
		border: n.border === "fill" ? "fill" : "empty",
		smooth: L(n.smooth, 2),
		scale: L(n.scale, 1),
		offset: a,
		minArea: L(n.minArea, 0)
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
			z: L(s.z, 0) + e.depth
		};
		return s.stroke && (n.stroke = s.stroke), s.line != null && (n.line = s.line), s.layer && (n.layer = s.layer), n;
	});
}
function Qr(e, t, n, r) {
	return Pr(e, t, n, String(r.floor ?? ".").slice(0, 1) || ".", String(r.wall ?? "#").slice(0, 1) || "#");
}
function $r(e, t, n, r) {
	let i = I(r), a = [
		"backtracker",
		"prim",
		"kruskal",
		"wilson"
	].includes(String(i.algo)) ? i.algo : "backtracker", o = Xt(e, t, new or(n), a);
	return Qr(o.open, o.w, o.h, i);
}
function ei(e, t, n, r) {
	let i = I(r), a = Math.max(1, Math.min(256, Math.floor(L(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(L(t, 1))));
	return Qr(Zt(a, o, new or(n), L(i.fill, .45), L(i.steps, 4), typeof i.rule == "string" ? i.rule : void 0, i.keep !== "all"), a, o, i);
}
function ti(e, t, n, r) {
	let i = I(r), a = Qt(e, t, new or(n), {
		min: L(i.min, 4),
		max: L(i.max, 10),
		depth: L(i.depth, 4)
	});
	return {
		rows: Qr(a.floor, a.w, a.h, i),
		rooms: a.rooms
	};
}
function ni(e, t, n, r, i) {
	return $t(e, t, n, new or(r), L(I(i).max, 2e3));
}
function ri(e, t, n) {
	let r = I(n), i = new or(r.seed ?? 0).next() * 1e3, a = L(r.scale, 1), o = Math.max(1, Math.min(8, Math.floor(L(r.octaves, 4)))), s = L(e, 0) * a + i, c = L(t, 0) * a - i * .7;
	return Mr(r.kind === "ridge" ? de(s, c, o) : r.kind === "warp" ? te(s, c, L(r.warp, .8), o) : Se(s, c, i * .37, o));
}
function ii(e, t, n) {
	let r = I(n), i = Math.max(1, Math.min(256, Math.floor(L(e, 1)))), a = Math.max(1, Math.min(256, Math.floor(L(t, 1)))), o = L(r.scale, .1), s = Array.isArray(r.levels) ? r.levels.filter(Array.isArray).map((e) => [L(e[0], Infinity), String(e[1] ?? "?").slice(0, 1)]) : null, c = {
		...r,
		scale: o
	}, l = [];
	for (let e = 0; e < a; e++) if (s) {
		let t = "";
		for (let n = 0; n < i; n++) {
			let r = ri(n, e, c), i = s.find(([e]) => r < e) ?? s[s.length - 1];
			t += i ? i[1] : "?";
		}
		l.push(t);
	} else {
		let t = [];
		for (let n = 0; n < i; n++) t.push(ri(n, e, c));
		l.push(t);
	}
	return l;
}
function ai(e, t, n, r, i) {
	if (!Array.isArray(e) || !e.length) throw Error("$genWfc : exemple attendu (lignes de texte)");
	let a = I(i), o = Math.max(1, Math.min(128, Math.floor(L(t, 1)))), s = Math.max(1, Math.min(128, Math.floor(L(n, 1)))), c = Array.isArray(a.fixed) ? a.fixed.map(String) : void 0, l = Cr(e.map(String), o, s, new or(r), {
		periodic: !!a.periodic,
		wrapSample: !!a.wrapSample,
		fixed: c,
		tries: L(a.tries, 8)
	});
	if (!l) throw Error(c ? "$genWfc : cases imposées incompatibles avec l'exemple" : "$genWfc : pas de solution trouvée (autre graine, exemple plus riche)");
	return l;
}
function oi(e, t, n, r) {
	let i = I(r), a = Math.max(1, Math.min(256, Math.floor(L(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(L(t, 1)))), s = _r(a, o, new or(n), L(i.count, 8), L(i.relax, 0), i.metric === "manhattan" ? "manhattan" : "euclid"), c = [...String(i.values ?? "abcdefghijklmnopqrstuvwxyz")], l = [];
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
function si(e, t) {
	if (!Array.isArray(e)) throw Error(`${t} : liste de points [x, y] attendue`);
	return e.map((e) => {
		let t = Array.isArray(e) ? e : [e?.x, e?.y];
		return [L(t[0], 0), L(t[1], 0)];
	});
}
function ci(e) {
	let t = vr(si(e, "$delaunay"));
	return {
		triangles: t,
		edges: yr(t)
	};
}
function li(e) {
	let t = si(e, "$mst");
	if (t.length < 2) return [];
	let n = t.length === 2 ? [[0, 1]] : yr(vr(t));
	if (!n.length) {
		let e = t.map((e, t) => t).sort((e, n) => t[e][0] - t[n][0] || t[e][1] - t[n][1]);
		n = e.slice(1).map((t, n) => [e[n], t]);
	}
	let r = n.map(([e, n]) => [
		e,
		n,
		Math.hypot(t[e][0] - t[n][0], t[e][1] - t[n][1])
	]);
	return br(t.length, r).map(([e, t, n]) => [
		e,
		t,
		Mr(n)
	]);
}
function ui(e) {
	return {
		n: e.n == null ? void 0 : L(e.n, 3),
		gravity: !!e.gravity,
		empty: typeof e.empty == "string" ? e.empty : void 0
	};
}
var di = (e, t) => [t % e.w, Math.floor(t / e.w)];
function fi(e, t) {
	let n = typeof t.empty == "string" ? t.empty.slice(0, 1) : ".";
	for (let t of Array.isArray(e) ? e : []) for (let e of String(t)) if (e !== n) return e;
	return "x";
}
function pi(e, t) {
	let n = I(t), r = lr(e, fi(e, n), void 0, ui(n)), i = ur(r);
	return {
		winner: i.who ? r.chars[i.who] : null,
		line: i.line.map((e) => di(r, e)),
		draw: !i.who && !fr(r).length
	};
}
function mi(e, t) {
	let n = I(t), r = lr(e, fi(e, n), void 0, ui(n));
	return ur(r).who ? [] : fr(r).map((e) => di(r, e));
}
function hi(e, t, n, r) {
	let i = I(r), a = String(n ?? "x").slice(0, 1), o = lr(e, a, void 0, ui(i)), s = L(Array.isArray(t) ? t[0] : t, -1), c = -1;
	if (o.gravity) {
		for (let e = o.h - 1; e >= 0; e--) if (s >= 0 && s < o.w && !o.cells[e * o.w + s]) {
			c = e * o.w + s;
			break;
		}
	} else {
		let e = jt(t);
		e && e[0] >= 0 && e[1] >= 0 && e[0] < o.w && e[1] < o.h && !o.cells[e[1] * o.w + e[0]] && (c = e[1] * o.w + e[0]);
	}
	return c < 0 ? e : zt(e, F(e), /* @__PURE__ */ new Map([[c, a]]));
}
function gi(e, t, n) {
	let r = I(n), i = lr(e, String(t ?? "x").slice(0, 1), typeof r.opponent == "string" ? r.opponent : void 0, ui(r));
	if (ur(i).who) return null;
	let a = fr(i);
	if (!a.length) return null;
	let o = Math.max(1, Math.min(200, L(r.ms, 40))), s;
	if (r.algo === "mcts") {
		let e = i.cells, t = -1;
		for (let n of [1, 2]) {
			for (let r of a) {
				e[r] = n;
				let a = ur(i, e).who === n;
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
		} : gr(i, new or(r.seed ?? 1), Math.max(1, Math.min(1e5, L(r.iterations, 3e3))), o);
	} else s = hr(i, Math.max(1, Math.min(20, L(r.depth, 12))), o);
	if (s.move < 0) return null;
	let c = Math.abs(s.score) >= 1e8 ? s.score > 0 ? "win" : "loss" : Mr(s.score);
	return {
		move: di(i, s.move),
		column: s.move % i.w,
		score: c,
		depth: s.depth,
		nodes: s.nodes
	};
}
function _i(e, t) {
	let n = new or(t), r = Array.isArray(e) ? e.slice() : [];
	return en(r, n), {
		value: r,
		seed: n.seed
	};
}
function vi(e, t, n) {
	let r = new or(t), i = Array.isArray(e) ? e : [];
	if (!i.length) return {
		value: null,
		index: -1,
		seed: r.seed
	};
	let a;
	return a = Array.isArray(n) ? tn(i.map((e, t) => L(n[t], 0)), r) : typeof n == "string" ? tn(i.map((e) => L(e?.[n], 0)), r) : r.int(i.length), {
		value: a >= 0 ? i[a] : null,
		index: a,
		seed: r.seed
	};
}
function yi(e, t, n) {
	let r = new or(n), i = Array.isArray(e) ? e.slice() : [];
	return i.length || (i = en(Array.isArray(t) ? t.slice() : [], r)), {
		value: i.length ? i.shift() : null,
		bag: i,
		seed: r.seed
	};
}
function bi(e, t) {
	let n = new or(t);
	return {
		...nn(String(e ?? ""), n),
		seed: n.seed
	};
}
var xi = (e, t) => jr(e, t);
function Si(e, t) {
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
function Ci(e) {
	let t = (t, n) => e.registerFunction(t, n);
	t("gridGet", Fr), t("gridSet", Ir), t("gridFind", Lr), t("gridFlood", Rr), t("gridFill", zr), t("gridRegions", Br), t("gridPath", Vr), t("gridDistance", Hr), t("gridNext", Ur), t("gridReach", Wr), t("gridLine", Gr), t("gridSight", Kr), t("gridFov", qr), t("gridMatches", Jr), t("gridFall", Yr), t("gridLife", Xr), t("gridContours", Zr), t("overwrite", Si), t("genMaze", $r), t("genCave", ei), t("genDungeon", ti), t("genPoisson", ni), t("genNoise", ii), t("noise", ri), t("genWfc", ai), t("genVoronoi", oi), t("delaunay", ci), t("mst", li), t("boardWinner", pi), t("boardMoves", mi), t("boardPlay", hi), t("boardBest", gi), t("shuffled", _i), t("pick", vi), t("bag", yi), t("roll", bi), t("lerp", (e, t, n) => kn(L(e, 0), L(t, 0), L(n, 0))), t("remap", (e, t, n, r, i, a) => An(L(e, 0), L(t, 0), L(n, 1), L(r, 0), L(i, 1), !!a)), t("ease", (e, t) => On(String(e ?? "linear"), L(t, 0))), t("approach", (e, t, n) => jn(L(e, 0), L(t, 0), L(n, 0))), t("angleDelta", (e, t) => Mn(L(e, 0), L(t, 0))), t("angleLerp", (e, t, n) => Nn(L(e, 0), L(t, 0), L(n, 0))), t("damp", (e, t, n, r, i, a) => Pn(L(e, 0), L(t, 0), L(n, 0), L(r, .2), L(i, 1 / 60), L(a, Infinity)));
	let n = Math.PI / 180, r = (e) => Number.isFinite(e) ? Math.round(e * 1e6) / 1e6 + 0 : e;
	t("sin", (e) => r(Math.sin(L(e, 0) * n))), t("cos", (e) => r(Math.cos(L(e, 0) * n))), t("tan", (e) => r(Math.tan(L(e, 0) * n))), t("asin", (e) => r(Math.asin(Math.max(-1, Math.min(1, L(e, 0)))) / n)), t("acos", (e) => r(Math.acos(Math.max(-1, Math.min(1, L(e, 0)))) / n)), t("atan2", (e, t) => r(Math.atan2(L(e, 0), L(t, 0)) / n)), t("polar", (e, t, i, a) => {
		let o = L(e, 0), s = L(t, 0) * n;
		return [r(L(i, 0) + o * Math.cos(s)), r(L(a, 0) + o * Math.sin(s))];
	}), t("fsm", wt), t("hexDistance", (e, t) => pn(xi(e, "$hexDistance"), xi(t, "$hexDistance"))), t("hexNeighbors", (e) => mn(xi(e, "$hexNeighbors"))), t("hexRing", (e, t) => gn(xi(e, "$hexRing"), L(t, 1))), t("hexRange", (e, t) => _n(xi(e, "$hexRange"), L(t, 1))), t("hexLine", (e, t) => vn(xi(e, "$hexLine"), xi(t, "$hexLine"))), t("hexToPixel", (e, t, n) => yn(xi(e, "$hexToPixel"), L(t, 1), n === "flat" ? "flat" : "pointy").map(Mr)), t("hexFromPixel", (e, t, n) => {
		let r = Array.isArray(e) ? e : [0, 0];
		return bn([L(r[0], 0), L(r[1], 0)], L(t, 1), n === "flat" ? "flat" : "pointy");
	}), t("graphPath", ln), t("graphReach", (e, t, n) => un(e, t, L(n, Infinity))), t("topoSort", dn);
}
// src/addons/interactive/helpers.ts
function wi(e) {
	let t = ((Number(e) || 0) >>> 0) + 1831565813 >>> 0, n = t;
	return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), {
		value: ((n ^ n >>> 14) >>> 0) / 4294967296,
		seed: t
	};
}
function Ti(e, t) {
	let n = wi(e), r = Math.max(1, Math.floor(Number(t) || 1));
	return {
		value: Math.floor(n.value * r),
		seed: n.seed
	};
}
function Ei(e, t, n) {
	let r = Number(e), i = Number(t), a = Number(n);
	return Math.min(a, Math.max(i, r));
}
function Di(e) {
	let t = Math.max(0, Math.min(1e4, Math.floor(Number(e) || 0)));
	return Array.from({ length: t }, (e, t) => t);
}
function Oi(e, t, n) {
	let r = String(t ?? "").split(".").filter(Boolean);
	if (!r.length) return n;
	let i = (e) => Array.isArray(e) ? e.slice() : e && typeof e == "object" ? { ...e } : e, a = i(e ?? {}), o = a;
	for (let e = 0; e < r.length - 1; e++) {
		let t = r[e], n = o[t];
		o[t] = i(n ?? (/^\d+$/.test(r[e + 1]) ? [] : {})), o = o[t];
	}
	return o[r[r.length - 1]] = n, a;
}
function ki(e, t, n = 0) {
	let r = Math.max(0, Math.min(256, Math.floor(Number(e) || 0))), i = Math.max(0, Math.min(256, Math.floor(Number(t) || 0))), a = Number(n) || 0;
	return Array.from({ length: i }, () => Array.from({ length: r }, () => a));
}
function Ai(e) {
	if (!Array.isArray(e) || !e.length) return [];
	let t = e, n = t.length, r = Array.isArray(t[0]) ? t[0].length : 0, i = Array.from({ length: r }, () => Array.from({ length: n }, () => 0));
	for (let e = 0; e < n; e++) {
		let a = t[e];
		if (Array.isArray(a)) for (let t = 0; t < r; t++) i[t][n - 1 - e] = Number(a[t]) || 0;
	}
	return i;
}
function ji(e) {
	e.registerFunction("rand", wi), e.registerFunction("randInt", Ti), e.registerFunction("clamp", Ei), e.registerFunction("range", Di), e.registerFunction("set", Oi), e.registerFunction("matrix", ki), e.registerFunction("rotate", Ai), Ci(e), e.registerFunction("mondePlace", ie), e.registerFunction("mondeRemove", he), e.registerFunction("mondeParams", we), e.registerFunction("mondeAdd", async (e, t, n) => (await import("./edit-add-DxRgZ3-a.js")).mondeAdd(e, t, n)), e.registerFunction("mondeTurn", async (e, t, n, r) => (await import("./edit-add-DxRgZ3-a.js")).mondeTurn(e, t, n, r));
}
// src/shared/perf.ts
var Mi = /* @__PURE__ */ new Map(), Ni = 0;
function Pi(e, t) {
	if (Ni === 0 || !Number.isFinite(t) || t < 0) return;
	let n = Mi.get(e);
	n ? (n.n++, n.sum += t, t > n.max && (n.max = t)) : Mi.set(e, {
		n: 1,
		sum: t,
		max: t
	});
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function R(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/interactive/store.ts
var Fi = "sonic-store", Ii = 262144, Li = 8, Ri = 5, zi = 60, Bi = () => new Promise((e) => {
	if (typeof document > "u" || document.hidden) return e();
	let t = setTimeout(e, 60);
	requestAnimationFrame(() => setTimeout(() => (clearTimeout(t), e())));
}), Vi = class extends k {
	constructor(...e) {
		super(...e), this.id = "", this.dataProvider = "", this.initial = null, this.reducer = "", this.maxStateBytes = Ii, this.budgetMs = Li, this.history = 0, this.persist = "", this.historySkip = "", this.latest = "", this.pending = "", this.saveTimer = null, this.unwatchWrites = null, this.state = null, this.queue = [], this.evals = 0, this.draining = !1, this.compiled = null, this.historyStack = [], this.lastError = null, this.bootAction = "";
	}
	static {
		this.styles = A`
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
		this.unwatchWrites?.(), this.unwatchWrites = null, this.saveTimer && (clearTimeout(this.saveTimer), this.saveTimer = null, this.save()), this.id && bt(this.id), super.disconnectedCallback();
	}
	updated(e) {
		if (e.has("id") || e.has("reducer") || e.has("initial") || e.has("dataProvider")) {
			let t = e.get("id");
			typeof t == "string" && t && t !== this.id && bt(t), this.bootstrap();
		}
	}
	dpId() {
		return (this.dataProvider || this.id || "").trim();
	}
	bootstrap() {
		if (!this.id) return;
		this.compileReducer(), this.state = Gi(this.restore() ?? this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish(), this.watchExternalWrites(), yt({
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
				let t = We(e);
				ji(t), t.assign("random", () => {
					throw Error("$random interdit dans un reducer (utiliser $rand)");
				}), t.assign("now", () => {
					throw Error("$now interdit dans un reducer (utiliser $action.t)");
				}), t.assign("shuffle", () => {
					throw Error("$shuffle interdit dans un reducer (utiliser $shuffled(liste, graine))");
				}), this.compiled = t;
			} catch (e) {
				this.fail(Hi(e));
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
					e && (Ue(e, { on: !0 }), await Bi());
					let t = this.queue.shift();
					await this.apply(t), e && Ue(e, { on: !1 });
				}
			} finally {
				this.draining = !1;
			}
		}
	}
	syncFromProvider() {
		let e = this.dpId();
		if (e) try {
			this.state = Ui(this.state, He(e));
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
			Pi(`store:${this.id || "?"}`, a);
			let o = this.evals++ < Ri ? Math.max(this.budgetMs, zi) : this.budgetMs;
			if (a > o) {
				this.fail(`budget ${o}ms dépassé (${a.toFixed(1)}ms) : action « ${e.type} » ignorée, augmenter budget-ms`);
				return;
			}
			if (i === void 0) return;
			let s = Gi(i);
			if (qi(s) > this.maxStateBytes) {
				this.fail(`état trop gros (max ${this.maxStateBytes} octets)`);
				return;
			}
			this.history > 0 && !this.skipsHistory(e.type) && (this.historyStack.push(this.state), this.historyStack.length > this.history && this.historyStack.shift()), this.state = s, this.lastError = null, this.publish();
		} catch (e) {
			this.fail(Hi(e));
		}
	}
	reset() {
		this.state = Gi(this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish();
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
		Ue(e, t), this.scheduleSave();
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
			let t = ze.get(e), n = !0, r = () => {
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
		P(this.id, e);
	}
	render() {
		return j``;
	}
};
R([N({ type: String })], Vi.prototype, "id", void 0), R([N({ type: String })], Vi.prototype, "dataProvider", void 0), R([N({ type: Object })], Vi.prototype, "initial", void 0), R([N({ type: String })], Vi.prototype, "reducer", void 0), R([N({
	type: Number,
	attribute: "max-state-bytes"
})], Vi.prototype, "maxStateBytes", void 0), R([N({
	type: Number,
	attribute: "budget-ms"
})], Vi.prototype, "budgetMs", void 0), R([N({ type: Number })], Vi.prototype, "history", void 0), R([N({ type: String })], Vi.prototype, "persist", void 0), R([N({
	type: String,
	attribute: "history-skip"
})], Vi.prototype, "historySkip", void 0), R([N({ type: String })], Vi.prototype, "latest", void 0), R([N({ type: String })], Vi.prototype, "pending", void 0), R([N({
	type: String,
	attribute: "boot-action"
})], Vi.prototype, "bootAction", void 0), Vi = R([M(Fi)], Vi);
function Hi(e) {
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
function Ui(e, t) {
	if (!e || typeof e != "object" || Array.isArray(e) || !t || typeof t != "object" || Array.isArray(t)) return e;
	let n = { ...t };
	return delete n.lastError, Ke() === Ge.Off ? Gi(n) : JSON.parse(JSON.stringify(n));
}
function Wi(e) {
	if (Array.isArray(e)) return !0;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function Gi(e) {
	if (typeof e != "object" || !e) return typeof e == "number" ? Number.isFinite(e) ? e === 0 ? 0 : e : null : e;
	if (Object.isFrozen(e)) return e;
	if (!Wi(e)) return Gi(JSON.parse(JSON.stringify(e)));
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) {
		let n = e[t];
		e[t] = n === void 0 || typeof n == "function" || typeof n == "symbol" ? null : Gi(n);
	}
	else {
		let t = e;
		for (let e of Object.keys(t)) {
			let n = t[e];
			n === void 0 || typeof n == "function" || typeof n == "symbol" ? delete t[e] : t[e] = Gi(n);
		}
	}
	return Object.freeze(e);
}
var Ki = /* @__PURE__ */ new WeakMap();
function qi(e) {
	if (e == null) return 4;
	if (typeof e == "string") return JSON.stringify(e).length;
	if (typeof e != "object") return String(JSON.stringify(e)).length;
	let t = Ki.get(e);
	if (t !== void 0) return t;
	let n = 2;
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) n += +!!t + qi(e[t]);
	else {
		let t = !0;
		for (let r of Object.keys(e)) n += +!t + JSON.stringify(r).length + 1 + qi(e[r]), t = !1;
	}
	return Object.isFrozen(e) && Ki.set(e, n), n;
}
// src/shared/audio/dp.ts
function Ji(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var Yi = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function z(e, t) {
	let n = Ve(e), r = null, i = !1, a = (e) => {
		let n = Ji(e);
		r = Yi(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = Ji(n.get()), a = Yi(e);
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
var Xi = class {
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
function Zi(e) {
	return typeof e == "boolean" ? e : void 0;
}
function Qi(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/addons/interactive/keyboard.ts
var $i = "sonic-keyboard", ea = 256, ta = 6e4;
function na(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, ea)) if (typeof r == "string" && r) n[e] = r;
	else if (r && typeof r == "object" && typeof r.type == "string" && r.type) {
		let { type: t, payload: i } = r;
		n[e] = i === void 0 ? { type: t } : {
			type: t,
			payload: i
		};
	}
	return n;
}
function ra(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, ea)) {
		if (!Array.isArray(r) || r.length < 2) continue;
		let [t, i] = [Number(r[0]), Number(r[1])];
		Number.isFinite(t) && Number.isFinite(i) && (n[e] = [Math.min(ta, Math.max(0, t)), Math.min(ta, Math.max(0, i))]);
	}
	return n;
}
function ia(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = na(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = ra(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	for (let e of ["keyup", "disabled"]) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = Zi(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var aa = class extends k {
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
		this.styles = A`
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
			keymap: na(this.keymap) ?? {},
			repeat: ra(this.repeat) ?? {},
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
			t && this.unsubs.push(z(t, (t) => {
				let { settings: n, invalid: r } = ia(t);
				e === "control" ? this.fromControl = n : this.fromParams = n, this.invalid[e] = r, this.settings().disabled && this.releaseAll(), this.publish();
			}));
		}
	}
	publish() {
		let e = this.outDataProvider.trim();
		if (!e) return;
		let t = this.getState(), n = JSON.stringify(t);
		n !== this.published && (this.published = n, Ue(e, t));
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
		}, n === "repeat" && this.publish(), this.target && P(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return this.scope === "focus" ? j`<slot></slot>` : j``;
	}
};
R([N({ type: String })], aa.prototype, "target", void 0), R([N({ type: Object })], aa.prototype, "keymap", void 0), R([N({ type: String })], aa.prototype, "scope", void 0), R([N({ type: Object })], aa.prototype, "repeat", void 0), R([N({ type: Boolean })], aa.prototype, "keyup", void 0), R([N({
	type: Boolean,
	attribute: "dispatch-event"
})], aa.prototype, "dispatchEventFlag", void 0), R([N({ type: Boolean })], aa.prototype, "disabled", void 0), R([N({ type: String })], aa.prototype, "control", void 0), R([N({ type: String })], aa.prototype, "params", void 0), R([N({
	type: String,
	attribute: "out-data-provider"
})], aa.prototype, "outDataProvider", void 0), aa = R([M($i)], aa);
// src/shared/device/rumble.ts
var oa = (e, t) => {
	let n = Number(e);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : t;
};
function sa(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.duration ?? t.ms), r = t.pad, i = r == null || r === "" ? void 0 : Number(r);
	return {
		duration: Number.isFinite(n) && n > 0 ? Math.min(5e3, Math.round(n)) : 200,
		strong: oa(t.strong, .8),
		weak: oa(t.weak, .5),
		pad: i !== void 0 && Number.isInteger(i) && i >= 0 ? i : void 0
	};
}
function ca(e) {
	let t = e;
	if (!t) return !1;
	let n = t.vibrationActuator;
	return n && typeof n.playEffect == "function" ? !Array.isArray(n.effects) || n.effects.includes("dual-rumble") : typeof t.hapticActuators?.[0]?.pulse == "function";
}
async function la(e, t) {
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
async function ua(e) {
	let t = e, n = t.vibrationActuator;
	try {
		n && typeof n.reset == "function" ? await n.reset() : typeof t.hapticActuators?.[0]?.pulse == "function" && await t.hapticActuators[0].pulse(0, 1);
	} catch {}
}
function da(e) {
	return e === void 0 ? "Aucune manette visible : appuyer sur un de ses boutons pour la montrer au navigateur." : `Aucune manette n° ${e} : appuyer sur un de ses boutons pour la montrer au navigateur.`;
}
var fa = class {
	constructor(e) {
		this.onChange = e, this.seq = 0, this.running = 0;
	}
	get active() {
		return this.running > 0;
	}
	async play(e, t) {
		let n = ++this.seq, r = e.map((e) => la(e, t));
		this.running = e.length, this.onChange();
		let i = await Promise.allSettled(r);
		n === this.seq && (this.running = 0, this.onChange());
		let a = i.find((e) => e.status === "rejected");
		if (a) throw a.reason;
	}
	async stop(e) {
		this.seq++, await Promise.all(e.map((e) => ua(e))), this.running = 0, this.onChange();
	}
	reset() {
		this.seq++, this.running = 0;
	}
}, pa = "sonic-gamepad";
function ma(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.deadzone !== void 0 && t.deadzone !== null && t.deadzone !== "") {
		let e = typeof t.deadzone == "boolean" ? void 0 : Qi(t.deadzone, 0, .95);
		e === void 0 ? r.push("deadzone") : n.deadzone = e;
	}
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = na(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = ra(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	return {
		settings: n,
		invalid: r
	};
}
var ha = {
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
}, ga = class extends k {
	constructor(...e) {
		super(...e), this.target = "", this.keymap = {
			"dpad-left": "left",
			"dpad-right": "right",
			"dpad-up": "rotate",
			"dpad-down": "soft-drop",
			a: "rotate",
			b: "drop",
			start: "pause"
		}, this.deadzone = .25, this.repeat = {}, this.dataProvider = "", this.outDataProvider = "", this.params = "", this.dispatchEventFlag = !1, this.control = "", this.connected = !1, this.raf = 0, this.prev = /* @__PURE__ */ new Map(), this.heldTimers = /* @__PURE__ */ new Map(), this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.published = "", this.unlistenControl = null, this.rumbleTrigger = new Xi(), this.stopTrigger = new Xi(), this.rumbleError = null, this.rumbles = new fa(() => this.publishStatus()), this.onConnect = () => this.scan(), this.onDisconnect = () => this.scan();
	}
	static {
		this.styles = A`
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
		e && (this.unlistenParams = z(e, (e) => {
			let { settings: t, invalid: n } = ma(e);
			this.live = t, this.liveInvalid = n, this.publishStatus();
		}));
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, this.rumbleTrigger.reset(), this.stopTrigger.reset();
		let e = this.control.trim();
		e && (this.unlistenControl = z(e, (e) => {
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
		let t = sa(e), n = t.pad ?? 0, r = typeof navigator.getGamepads == "function" ? this.padAt(n) : void 0;
		if (!r) return this.rumbleFailed(da(n));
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
			keymap: na(this.keymap) ?? {},
			repeat: ra(this.repeat) ?? {},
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
				supported: ca(i),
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
			for (let n of e) Ue(n, t);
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
			let n = ha[r];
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
		t && (n.repeat = !0), this.target && P(this.target, n), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: n,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return j``;
	}
};
R([N({ type: String })], ga.prototype, "target", void 0), R([N({ type: Object })], ga.prototype, "keymap", void 0), R([N({ type: Number })], ga.prototype, "deadzone", void 0), R([N({ type: Object })], ga.prototype, "repeat", void 0), R([N({ type: String })], ga.prototype, "dataProvider", void 0), R([N({
	type: String,
	attribute: "out-data-provider"
})], ga.prototype, "outDataProvider", void 0), R([N({ type: String })], ga.prototype, "params", void 0), R([N({
	type: Boolean,
	attribute: "dispatch-event"
})], ga.prototype, "dispatchEventFlag", void 0), R([N({ type: String })], ga.prototype, "control", void 0), R([Ie()], ga.prototype, "connected", void 0), ga = R([M(pa)], ga);
var B = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t, _a = (e) => Math.min(1, Math.max(0, e));
function va(e, t, n, r) {
	return {
		x: B(e),
		y: B(t),
		nx: B(n ? _a(e / n) : 0, 4),
		ny: B(r ? _a(t / r) : 0, 4)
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
			x: B(e),
			y: B(t),
			u: B(n.width ? e / n.width : 0, 4),
			v: B(n.height ? t / n.height : 0, 4)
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
					cx: B(e.x),
					cy: B(e.y)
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
						scale: B(t, 4),
						dScale: B(a, 5),
						rotation: B(n, 4),
						dRotation: B(o, 5),
						cx: B(i.x),
						cy: B(i.y)
					}
				});
			}
		}
		let a = i.x - this.lastCentroid.x, o = i.y - this.lastCentroid.y;
		return this.lastCentroid = i, this.total.dx += a, this.total.dy += o, (Math.hypot(e.x - this.start.x, e.y - this.start.y) > 10 || this.multi) && (this.moved = !0), t.pan && (a !== 0 || o !== 0) && (this.panned = !0, r.push({
			type: "pan",
			payload: {
				dx: B(a),
				dy: B(o),
				x: B(i.x),
				y: B(i.y)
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
			vx: B((n.x - t.x) / r * 1e3),
			vy: B((n.y - t.y) / r * 1e3)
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
			dx: B(e - this.start.x),
			dy: B(t - this.start.y),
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
		n && (this.sample(n), (this.dragInfo.x !== B(n.x) || this.dragInfo.y !== B(n.y)) && (this.pendingDrag = this.dragPayload(n.x, n.y, e))), this.pendingDrag && r.push({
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
				scale: B(this.scale, 4),
				rotation: B(this.rotation, 4)
			}
		}), this.base = null) : t.pinch && this.pointers.size >= 2 && this.rebase(), this.pointers.size > 0) return this.lastCentroid = this.centroid(), r;
		let i = e.x - this.start.x, a = e.y - this.start.y, o = Math.hypot(i, a), s = Math.max(1, e.t - this.start.t);
		t.pan && this.panned && r.push({
			type: "pan-end",
			payload: {
				dx: B(this.total.dx),
				dy: B(this.total.dy),
				vx: B(this.total.dx / s * 1e3),
				vy: B(this.total.dy / s * 1e3)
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
						dx: B(i),
						dy: B(a),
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
				scale: B(this.scale, 4),
				dScale: B(r, 5),
				rotation: B(this.rotation, 4),
				dRotation: 0,
				cx: B(t),
				cy: B(n)
			}
		};
	}
	cancel(e) {
		let t = [], n = e ?? this.lastOpts;
		return this.dragging && n && t.push(...this.endDrag(n, !0)), this.dragging = !1, this.base && t.push({
			type: "pinch-end",
			payload: {
				scale: B(this.scale, 4),
				rotation: B(this.rotation, 4)
			}
		}), this.pointers.clear(), this.base = null, t;
	}
	state() {
		let e = this.centroid();
		return {
			active: this.active,
			pointers: this.pointers.size,
			scale: B(this.scale, 4),
			rotation: B(this.rotation, 4),
			panX: B(this.total.dx),
			panY: B(this.total.dy),
			x: B(e.x),
			y: B(e.y),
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
					dx: B(Number(e.payload.dx) + Number(n.payload.dx)),
					dy: B(Number(e.payload.dy) + Number(n.payload.dy))
				};
				continue;
			}
			if (n.type === "pinch") {
				e.payload = {
					...n.payload,
					dScale: B(Number(e.payload.dScale) * Number(n.payload.dScale), 5),
					dRotation: B(Number(e.payload.dRotation) + Number(n.payload.dRotation), 5)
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
		let s = typeof o == "boolean" ? void 0 : Qi(o, i, a);
		s === void 0 ? r.push(e) : n[e] = s;
	}
	for (let e of Da) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = Zi(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var V = class extends k {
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
		this.styles = A`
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
		e && (this.unlistenParams = z(e, (e) => {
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
		this.stateProvider && Ue(this.stateProvider, this.tracker.state());
	}
	emit(e) {
		this.target && P(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
		return j`<slot></slot>`;
	}
};
R([N({ type: String })], V.prototype, "target", void 0), R([N({
	type: Number,
	attribute: "swipe-threshold"
})], V.prototype, "swipeThreshold", void 0), R([N({
	type: Number,
	attribute: "long-press-ms"
})], V.prototype, "longPressMs", void 0), R([N({
	type: Number,
	attribute: "double-tap-ms"
})], V.prototype, "doubleTapMs", void 0), R([N({ type: Boolean })], V.prototype, "drag", void 0), R([N({ type: Boolean })], V.prototype, "pan", void 0), R([N({ type: Boolean })], V.prototype, "pinch", void 0), R([N({ type: Boolean })], V.prototype, "wheel", void 0), R([N({ type: Boolean })], V.prototype, "press", void 0), R([N({
	type: Boolean,
	attribute: "drag-events"
})], V.prototype, "dragEvents", void 0), R([N({ type: Number })], V.prototype, "rate", void 0), R([N({
	type: String,
	reflect: !0,
	attribute: "scroll"
})], V.prototype, "scrollAxis", void 0), R([N({ type: Boolean })], V.prototype, "passthrough", void 0), R([N({
	type: String,
	attribute: "state-provider"
})], V.prototype, "stateProvider", void 0), R([N({
	type: Boolean,
	attribute: "dispatch-event"
})], V.prototype, "dispatchEventFlag", void 0), R([N({ type: String })], V.prototype, "params", void 0), V = R([M(Ta)], V);
// src/shared/dp-path.ts
function Ma(e) {
	return e.includes(".") ? Ve(e) : Re.get(e);
}
// src/addons/interactive/action.ts
var Na = "sonic-action", Pa = class extends k {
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
		this.styles = A`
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
		e && (t.repeat = !0), this.target && P(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
		return j`<slot
      @click=${this.onClick}
      @pointerdown=${this.onPointerDown}
      @touchstart=${this.onTouchStart}
      @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerUp}
    ></slot>`;
	}
};
R([N({ type: String })], Pa.prototype, "target", void 0), R([N({ type: String })], Pa.prototype, "type", void 0), R([N({ type: Object })], Pa.prototype, "payload", void 0), R([N({
	type: String,
	attribute: "payload-from"
})], Pa.prototype, "payloadFrom", void 0), R([N({
	type: String,
	attribute: "hold-repeat"
})], Pa.prototype, "holdRepeat", void 0), R([N({ type: String })], Pa.prototype, "trigger", void 0), R([N({
	type: Boolean,
	attribute: "dispatch-event"
})], Pa.prototype, "dispatchEventFlag", void 0), Pa = R([M(Na)], Pa);
// src/addons/interactive/ticker.ts
var Fa = "sonic-ticker", Ia = 3e4, La = class extends k {
	constructor(...e) {
		super(...e), this.target = "", this.interval = 500, this.intervalKey = "", this.runningKey = "", this.mode = "interval", this.background = !1, this.patient = !1, this.since = "", this.dispatchEventFlag = !1, this.timer = null, this.raf = 0, this.last = 0, this.acc = 0, this.onVis = () => {
			this.background && this.mode === "interval" || (document.hidden ? this.stop() : this.restart());
		};
	}
	static {
		this.styles = A`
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
					t < r || (t = this.since ? Math.max(0, r - Ia) : 0, this.emit(1e3));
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
			let t = He(this.target), n = this.path(t, this.intervalKey);
			typeof n == "number" && Number.isFinite(n) && (e = n);
		} catch {}
		return Math.max(16, e);
	}
	isRunning() {
		if (!this.runningKey || !this.target) return !0;
		try {
			let e = He(this.target);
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
		this.target && P(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return j``;
	}
};
R([N({ type: String })], La.prototype, "target", void 0), R([N({ type: Number })], La.prototype, "interval", void 0), R([N({
	type: String,
	attribute: "interval-key"
})], La.prototype, "intervalKey", void 0), R([N({
	type: String,
	attribute: "running-key"
})], La.prototype, "runningKey", void 0), R([N({ type: String })], La.prototype, "mode", void 0), R([N({ type: Boolean })], La.prototype, "background", void 0), R([N({ type: Boolean })], La.prototype, "patient", void 0), R([N({ type: String })], La.prototype, "since", void 0), R([N({
	type: Boolean,
	attribute: "dispatch-event"
})], La.prototype, "dispatchEventFlag", void 0), La = R([M(Fa)], La);
// src/addons/interactive/trigger-core.ts
function Ra(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = e;
	for (let e of n.split(".")) {
		if (typeof r != "object" || !r || e === "__proto__" || e === "constructor" || e === "prototype") return;
		r = r[e];
	}
	return r;
}
function za(e) {
	return typeof e == "string" ? e !== "" && e !== "false" && e !== "0" : !!e;
}
function Ba(e, t) {
	let n = (e) => Number(e), r = [];
	t.equals !== "" && r.push(String(e) === t.equals), t.not !== "" && r.push(e != null && String(e) !== t.not);
	let i = (t, r) => {
		let i = typeof e == "number" ? e : e == null || e === "" ? NaN : Number(e);
		return Number.isFinite(i) && Number.isFinite(n(t)) && r(i, n(t));
	};
	return t.gt !== "" && r.push(i(t.gt, (e, t) => e > t)), t.gte !== "" && r.push(i(t.gte, (e, t) => e >= t)), t.lt !== "" && r.push(i(t.lt, (e, t) => e < t)), t.lte !== "" && r.push(i(t.lte, (e, t) => e <= t)), (t.truthy || r.length === 0) && r.push(za(e)), r.every(Boolean);
}
var Va = class {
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
}, Ha = (e) => e < 0 ? 0 : e > 1 ? 1 : e, Ua = .5, Wa = .02, Ga = class {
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
			vel: Ha(Math.abs(this.speed) / e),
			peak: t,
			peakVel: Ha(t / e),
			moving: Math.abs(this.speed) > Wa * e
		};
	}
	update(e, t) {
		this.lastValues = t;
		let n = this.prev ? (e - this.prevT) / 1e3 : 0;
		if (!this.prev || this.prev.length !== t.length || n <= 0 || n > Ua) return this.prev = t, this.prevT = e, this.lastT = e, this.speed = 0, this.accel = 0, this.peaks = [], this.output();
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
function Ka(e, t, n, r) {
	let i = Math.round(Math.min(t, n)), a = Math.round(Math.max(t, n)), o = i + Ha(Number.isFinite(e) ? e : 0) * (a - i), s = Math.round(o);
	if (!r || r.length === 0) return Math.max(i, Math.min(a, s));
	let c = new Set(r.map((e) => (Math.round(e) % 12 + 12) % 12)), l = Math.max(i, Math.min(a, s)), u = Infinity;
	for (let e = i; e <= a; e++) {
		if (!c.has((e - i) % 12)) continue;
		let t = Math.abs(e - o);
		t < u && (u = t, l = e);
	}
	return l;
}
function qa(e) {
	let t = e.split(",").map((e) => Number(e.trim()));
	if (t.length === 2 && t.every((e) => Number.isFinite(e) && e >= 0 && e <= 127)) return [t[0], t[1]];
}
function Ja(e) {
	let t = e.trim();
	if (!t) return;
	let n = t.split(",").map((e) => Number(e.trim()));
	return n.every((e) => Number.isFinite(e)) ? n : void 0;
}
// src/addons/interactive/trigger.ts
var Ya = "sonic-trigger", Xa = 100, Za = 2e3, Qa = [
	"equals",
	"not",
	"gt",
	"gte",
	"lt",
	"lte"
], $a = [
	"gt",
	"gte",
	"lt",
	"lte"
], eo = 36e5;
function to(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of Qa) {
		if (!(e in t)) continue;
		let i = t[e];
		i === null || i === "" ? n[e] = "" : typeof i == "string" || typeof i == "number" && Number.isFinite(i) || typeof i == "boolean" ? n[e] = String(i) : r.push(e);
	}
	let i = Zi(t.truthy);
	i !== void 0 && (n.truthy = i);
	let a = Qi(t.holdMs, 0, eo);
	a !== void 0 && (n.holdMs = a);
	let o = Qi(t.cooldownMs, 0, eo);
	o !== void 0 && (n.cooldownMs = o), t.mode === "edge" || t.mode === "repeat" ? n.mode = t.mode : t.mode !== void 0 && t.mode !== null && t.mode !== "" && r.push("mode");
	let s = Zi(t.disabled);
	return s !== void 0 && (n.disabled = s), {
		settings: n,
		invalid: r
	};
}
var H = class extends k {
	constructor(...e) {
		super(...e), this.source = "", this.key = "", this.equals = "", this.not = "", this.gt = "", this.gte = "", this.lt = "", this.lte = "", this.truthy = !1, this.holdMs = 0, this.cooldownMs = 1e3, this.mode = "edge", this.target = "", this.type = "trigger", this.endType = "", this.payload = "", this.disabled = !1, this.emit = "", this.emitProvider = "", this.emitTrigger = "", this.note = "60", this.noteKey = "", this.noteRange = "48,72", this.scale = "", this.velSource = "", this.velKey = "vel", this.velMin = .3, this.durS = .25, this.ch = 0, this.stateProvider = "", this.outDataProvider = "", this.params = "", this.machine = new Va({
			holdMs: 0,
			cooldownMs: 1e3,
			mode: "edge"
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.velData = void 0, this.unlistenVel = null, this.emitCount = 0, this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.held = null, this.lastNote = null, this.lastVel = 0;
	}
	static {
		this.styles = A`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenVelocity(), this.listenParams(), this.initEmit(), this.timer = window.setInterval(() => this.evaluate(), Xa);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenVel?.(), this.unlistenVel = null, this.unlistenParams?.(), this.unlistenParams = null, this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]), this.held = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen(), e.has("velSource") && this.listenVelocity(), e.has("emitTrigger") && this.initEmit(), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("disabled") && this.settings().disabled && this.suspend(), (e.has("stateProvider") || e.has("outDataProvider")) && (this.published = "", this.publish(Ra(this.data, this.key)));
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
		e && (this.unlistenParams = z(e, (e) => {
			let t = this.settings().disabled, { settings: n, invalid: r } = to(e);
			this.live = n, this.liveInvalid = r, !t && this.settings().disabled && this.suspend(), this.evaluate();
		}));
	}
	configError(e) {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		for (let t of $a) if (e[t] !== "" && !Number.isFinite(Number(e[t]))) return `${t} : nombre attendu (reçu "${e[t]}")`;
		if (this.mode !== "edge" && this.mode !== "repeat" && this.live.mode === void 0) return `mode inconnu : "${String(this.mode)}" (edge | repeat)`;
		let t = this.payload.trim();
		if (t) {
			if (t.length > Za) return `payload trop long (> ${Za} caractères) : ignoré`;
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
		return j``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = z(e, (e) => {
			this.data = e, this.evaluate();
		}));
	}
	listenVelocity() {
		this.unlistenVel?.(), this.unlistenVel = null, this.velData = void 0;
		let e = this.velSource.trim();
		e && (this.unlistenVel = z(e, (e) => {
			this.velData = e;
		}));
	}
	initEmit() {
		let e = this.emitTrigger.trim();
		e && Ue(e, this.emitCount);
	}
	velocity() {
		let e = Math.min(1, Math.max(0, Number(this.velMin) || 0));
		if (!this.velSource.trim()) return e > 0 ? e : .8;
		let t = Ra(this.velSource.trim() === this.source.trim() ? this.data : this.velData, this.velKey.trim() || "vel"), n = typeof t == "number" ? t : Number(t), r = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
		return Math.round((e + (1 - e) * r) * 1e3) / 1e3;
	}
	pickNote(e) {
		let t = this.noteKey.trim();
		if (!t) {
			let e = Number(this.note);
			return Number.isFinite(e) && String(this.note).trim() !== "" ? Math.round(e) : this.note.trim() || 60;
		}
		let n = Ra(e, t), r = typeof n == "number" ? n : Number(n), [i, a] = qa(this.noteRange) ?? [48, 72];
		return Ka(r, i, a, Ja(this.scale));
	}
	emitEvents(e) {
		let t = this.emitProvider.trim();
		if (!t || !e.length) return;
		Ue(t, e);
		let n = this.emitTrigger.trim();
		n && Ue(n, ++this.emitCount);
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
		let n = Ra(this.data, this.key), r = !t.disabled && Ba(n, t), i = this.machine.step(e, r), a = this.target.trim();
		for (let e of i) e === "fire" ? this.emitFire(this.data) : this.emitEnd(), a && (e === "fire" ? P(a, {
			type: this.type || "trigger",
			payload: this.buildPayload(n)
		}) : this.endType.trim() && P(a, {
			type: this.endType.trim(),
			payload: { value: n }
		}));
		this.publish(n);
	}
	buildPayload(e) {
		let t = {}, n = this.payload.trim();
		if (n && n.length <= Za) try {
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
			value: Ra(this.data, this.key) ?? null,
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
			for (let e of t) Ue(e, n);
		}
	}
};
R([N({ type: String })], H.prototype, "source", void 0), R([N({ type: String })], H.prototype, "key", void 0), R([N({ type: String })], H.prototype, "equals", void 0), R([N({ type: String })], H.prototype, "not", void 0), R([N({ type: String })], H.prototype, "gt", void 0), R([N({ type: String })], H.prototype, "gte", void 0), R([N({ type: String })], H.prototype, "lt", void 0), R([N({ type: String })], H.prototype, "lte", void 0), R([N({ type: Boolean })], H.prototype, "truthy", void 0), R([N({
	type: Number,
	attribute: "hold-ms"
})], H.prototype, "holdMs", void 0), R([N({
	type: Number,
	attribute: "cooldown-ms"
})], H.prototype, "cooldownMs", void 0), R([N({ type: String })], H.prototype, "mode", void 0), R([N({ type: String })], H.prototype, "target", void 0), R([N({ type: String })], H.prototype, "type", void 0), R([N({
	type: String,
	attribute: "end-type"
})], H.prototype, "endType", void 0), R([N({ type: String })], H.prototype, "payload", void 0), R([N({ type: Boolean })], H.prototype, "disabled", void 0), R([N({ type: String })], H.prototype, "emit", void 0), R([N({
	type: String,
	attribute: "emit-provider"
})], H.prototype, "emitProvider", void 0), R([N({
	type: String,
	attribute: "emit-trigger"
})], H.prototype, "emitTrigger", void 0), R([N({ type: String })], H.prototype, "note", void 0), R([N({
	type: String,
	attribute: "note-key"
})], H.prototype, "noteKey", void 0), R([N({
	type: String,
	attribute: "note-range"
})], H.prototype, "noteRange", void 0), R([N({ type: String })], H.prototype, "scale", void 0), R([N({
	type: String,
	attribute: "vel-source"
})], H.prototype, "velSource", void 0), R([N({
	type: String,
	attribute: "vel-key"
})], H.prototype, "velKey", void 0), R([N({
	type: Number,
	attribute: "vel-min"
})], H.prototype, "velMin", void 0), R([N({
	type: Number,
	attribute: "dur-s"
})], H.prototype, "durS", void 0), R([N({ type: Number })], H.prototype, "ch", void 0), R([N({
	type: String,
	attribute: "state-provider"
})], H.prototype, "stateProvider", void 0), R([N({
	type: String,
	attribute: "out-data-provider"
})], H.prototype, "outDataProvider", void 0), R([N({ type: String })], H.prototype, "params", void 0), H = R([M(Ya)], H);
// src/addons/interactive/motion.ts
var no = "sonic-motion", ro = 50, io = 6e4, ao = [
	"smoothMs",
	"speedMax",
	"idleMs",
	"peakMs"
];
function oo(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of ao) {
		let i = t[e];
		if (i == null || i === "") continue;
		let a = e === "speedMax" ? Qi(i, .001, 1e6) : Qi(i, 0, io);
		a === void 0 || typeof i == "boolean" || typeof i == "object" ? r.push(e) : n[e] = a;
	}
	return {
		settings: n,
		invalid: r
	};
}
var so = {
	value: 0,
	values: [],
	speed: 0,
	accel: 0,
	vel: 0,
	peak: 0,
	peakVel: 0,
	moving: !1
}, co = class extends k {
	constructor(...e) {
		super(...e), this.source = "", this.keys = "", this.smoothMs = 60, this.speedMax = 2, this.idleMs = 120, this.peakMs = 150, this.outDataProvider = "", this.params = "", this.tracker = new Ga({
			smoothMs: 60,
			speedMax: 2,
			idleMs: 120,
			peakMs: 150
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.last = so, this.live = {}, this.liveInvalid = [], this.unlistenParams = null;
	}
	static {
		this.styles = A`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenParams(), this.publish(this.last), this.timer = window.setInterval(() => this.idle(), ro);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenParams?.(), this.unlistenParams = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("keys")) && (this.tracker.reset(), this.last = so, this.listen(), this.publish(this.last)), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("outDataProvider") && (this.published = "", this.publish(this.last));
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = z(e, (e) => {
			let { settings: t, invalid: n } = oo(e);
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
		return j``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = z(e, (e) => {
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
			let t = Ra(this.data, e), r = typeof t == "number" ? t : t == null || t === "" ? NaN : Number(t);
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
		i !== this.published && (this.published = i, Ue(t, r));
	}
};
R([N({ type: String })], co.prototype, "source", void 0), R([N({ type: String })], co.prototype, "keys", void 0), R([N({
	type: Number,
	attribute: "smooth-ms"
})], co.prototype, "smoothMs", void 0), R([N({
	type: Number,
	attribute: "speed-max"
})], co.prototype, "speedMax", void 0), R([N({
	type: Number,
	attribute: "idle-ms"
})], co.prototype, "idleMs", void 0), R([N({
	type: Number,
	attribute: "peak-ms"
})], co.prototype, "peakMs", void 0), R([N({
	type: String,
	attribute: "out-data-provider"
})], co.prototype, "outDataProvider", void 0), R([N({ type: String })], co.prototype, "params", void 0), co = R([M(no)], co);
// src/addons/interactive/matrix.ts
var lo = "sonic-matrix";
function uo(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function fo(e, t) {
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
function po(e) {
	let t = (e ?? "").trim();
	if (!t) return;
	let n = Number(t);
	return Number.isFinite(n) ? n : t;
}
var U = class extends qe(k) {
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
		this.styles = A`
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
		let e = this.props, t = e ? uo(e, this.key) : void 0;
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
		let e = this.props, t = e ? uo(e, this.ghostKey) : void 0;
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
			let e = this.props, t = e ? uo(e, this.labelKey) : void 0;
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
		}, o = po(this.paintValue);
		o !== void 0 && (a.paint = o);
		let s = {
			type: "matrix:cell",
			payload: a
		};
		this.target && P(this.target, s), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: s,
			bubbles: !0,
			composed: !0
		}));
	}
	paintTo(e) {
		let t = this.stroke;
		if (!t) return;
		let n = this.readGrid()[0]?.length ?? 0, r = t.last ? fo(t.last, e) : [e];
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
		return j`<canvas
      @click=${this.onClick}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onUp}
    ></canvas>`;
	}
};
R([N({ type: String })], U.prototype, "key", void 0), R([N({ type: Number })], U.prototype, "cols", void 0), R([N({ type: Object })], U.prototype, "palette", void 0), R([N({ type: String })], U.prototype, "cell", void 0), R([N({ type: Number })], U.prototype, "gap", void 0), R([N({ type: Number })], U.prototype, "radius", void 0), R([N({
	type: String,
	attribute: "ghost-key"
})], U.prototype, "ghostKey", void 0), R([N({
	type: String,
	attribute: "label-key"
})], U.prototype, "labelKey", void 0), R([N({ type: String })], U.prototype, "target", void 0), R([N({
	type: String,
	reflect: !0
})], U.prototype, "emit", void 0), R([N({
	type: Boolean,
	reflect: !0
})], U.prototype, "paint", void 0), R([N({
	type: String,
	attribute: "paint-value"
})], U.prototype, "paintValue", void 0), R([N({
	type: Boolean,
	attribute: "dispatch-event"
})], U.prototype, "dispatchEventFlag", void 0), R([Fe("canvas")], U.prototype, "canvas", void 0), U = R([M(lo)], U);
// src/addons/interactive/notify.ts
var mo = "sonic-notify", ho = [
	"success",
	"error",
	"warning",
	"info"
];
function go(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function _o(e, t = {}) {
	if (e == null || e === !1 || e === "") return [];
	if (Array.isArray(e)) return e.flatMap((e) => _o(e, t));
	if (typeof e == "string" || typeof e == "number") return [{
		...t,
		text: String(e).slice(0, 500)
	}];
	if (typeof e != "object") return [];
	let n = e, r = n.text ?? n.message ?? n.content ?? n.error;
	if (typeof r != "string" || !r.trim()) return [];
	let i = typeof n.status == "string" && ho.includes(n.status) ? n.status : t.status;
	return [{
		text: r.slice(0, 500),
		label: typeof n.label == "string" ? n.label.slice(0, 120) : t.label,
		status: i,
		preserve: typeof n.preserve == "boolean" ? n.preserve : t.preserve
	}];
}
var vo = class extends k {
	constructor(...e) {
		super(...e), this.watch = "", this.status = "", this.label = "", this.preserve = !1, this.initial = !1, this.off = null, this.last = null, this.primed = !1;
	}
	static {
		this.styles = A`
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
		e && (this.off = z(e, (e) => this.onValue(e)), queueMicrotask(() => {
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
		let n = _o(e).length === 0;
		if (t === this.last || (this.last = n ? null : t, !this.primed || n)) return;
		let r = {
			status: ho.includes(this.status) ? this.status : void 0,
			label: this.label || void 0,
			preserve: this.preserve || void 0
		};
		for (let t of _o(e, r)) Je.add({
			text: go(t.text),
			...t.label ? { label: go(t.label) } : {},
			...t.status ? { status: t.status } : {},
			...t.preserve ? { preserve: !0 } : {}
		});
	}
};
R([N({ type: String })], vo.prototype, "watch", void 0), R([N({ type: String })], vo.prototype, "status", void 0), R([N({ type: String })], vo.prototype, "label", void 0), R([N({ type: Boolean })], vo.prototype, "preserve", void 0), R([N({ type: Boolean })], vo.prototype, "initial", void 0), vo = R([M(mo)], vo);
// src/addons/interactive/css-vars.ts
var yo = "sonic-css-vars", bo = /^--sc-[a-z0-9-]{1,40}$/, xo = "var\\(--sc-[a-z0-9-]{1,40}\\)", So = "#[0-9a-f]{3,8}", Co = RegExp(`^(${So}|rgba?\\(\\s*[0-9.,%\\s/]{3,40}\\)|hsla?\\(\\s*[0-9a-z.,%\\s/]{3,40}\\)|[a-z]{3,24}|${xo}|color-mix\\(in srgb,\\s*(${xo}|${So})\\s+[0-9]{1,3}%,\\s*(${xo}|${So}|transparent)\\s*\\))$`, "i"), wo = /^--sc-([a-z]{1,12}-)?rounded(-[a-z0-9]{1,8})?$/, To = RegExp(`^(0|[0-9]{1,3}(\\.[0-9]{1,3})?(px|rem|em|%)|${xo})$`);
function Eo(e, t) {
	return e === "color-scheme" ? t === "light" || t === "dark" || t === "light dark" : bo.test(e) ? typeof t == "number" ? Number.isFinite(t) : typeof t != "string" || t.length > 120 ? !1 : wo.test(e) ? To.test(t.trim()) : Co.test(t.trim()) : !1;
}
var Do = class extends k {
	constructor(...e) {
		super(...e), this.source = "", this.global = !1, this.off = null, this.applied = /* @__PURE__ */ new Set();
	}
	static {
		this.styles = A`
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
			this.off = z(e, (e) => this.apply(e));
			try {
				this.apply(Ji(Ve(e).get?.()));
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
			for (let [r, i] of Object.entries(e)) if (Eo(r, i)) {
				for (let e of n) e.style.setProperty(r, typeof i == "string" ? i.trim() : String(i));
				t.add(r);
			}
		}
		for (let e of this.applied) if (!t.has(e)) for (let t of n) t.style.removeProperty(e);
		this.applied = t;
	}
	render() {
		return j`<slot></slot>`;
	}
};
R([N({ type: String })], Do.prototype, "source", void 0), R([N({ type: Boolean })], Do.prototype, "global", void 0), Do = R([M(yo)], Do);
// src/addons/interactive/slider.ts
var W = class extends k {
	constructor(...e) {
		super(...e), this.formDataProvider = "", this.name = "", this.label = "", this.unit = "", this.min = 0, this.max = 100, this.step = 1, this.decimals = -1, this.disabled = !1, this.noGrouping = !1, this.value = NaN, this.displayFactor = 1, this.displayOffset = 0, this.current = null, this.stop = null, this.path = "";
	}
	static {
		this.styles = A`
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
		return this.formDataProvider?.trim() || Ye.getAncestorAttributeValue(this, "formDataProvider") || Ye.getAncestorAttributeValue(this, "dataProvider") || "";
	}
	bind() {
		let e = this.providerId(), t = this.name?.trim(), n = e && t ? `${e}.${t}` : "";
		n === this.path && this.stop || (this.stop?.(), this.stop = null, this.path = n, n && (this.stop = z(n, (e) => {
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
		this.current = n, Ve(this.path).set(n), this.dispatchEvent(new CustomEvent("sonic-slider", {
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
		return j`
      <div class="head" part="head">
        ${this.label ? j`<span class="lab" part="label">${this.label}</span>` : Ne}
        <span class="val" part="value">${i}${this.unit ? j`<span class="unit">${a}</span>` : Ne}</span>
      </div>
      <input part="input" type="range" .min=${String(this.min)} .max=${String(this.max)} .step=${String(this.step)} .value=${String(t)}
        ?disabled=${this.disabled} aria-label=${this.label || this.name} aria-valuetext=${i + a} @input=${(e) => this.onInput(e)} />
    `;
	}
};
R([N({ type: String })], W.prototype, "formDataProvider", void 0), R([N({ type: String })], W.prototype, "name", void 0), R([N({ type: String })], W.prototype, "label", void 0), R([N({ type: String })], W.prototype, "unit", void 0), R([N({ type: Number })], W.prototype, "min", void 0), R([N({ type: Number })], W.prototype, "max", void 0), R([N({ type: Number })], W.prototype, "step", void 0), R([N({ type: Number })], W.prototype, "decimals", void 0), R([N({
	type: Boolean,
	reflect: !0
})], W.prototype, "disabled", void 0), R([N({
	type: Boolean,
	attribute: "no-grouping"
})], W.prototype, "noGrouping", void 0), R([N({ type: Number })], W.prototype, "value", void 0), R([N({
	type: Number,
	attribute: "display-factor"
})], W.prototype, "displayFactor", void 0), R([N({
	type: Number,
	attribute: "display-offset"
})], W.prototype, "displayOffset", void 0), R([Ie()], W.prototype, "current", void 0), W = R([M("sonic-slider")], W);
// src/addons/interactive/drag-core.ts
function Oo(e, t, n) {
	return e * e + t * t > n * n;
}
function ko(e, t, n, r) {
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
function Ao(e, t) {
	return e ? t && e.id === t ? "origin" : e.disabled ? "blocked" : "valid" : "none";
}
function jo(e, t, n) {
	return e === "valid" ? t ? `→ ${t}` : "→ Déposer ici" : e === "blocked" ? n.blocked : e === "origin" ? n.origin : n.hint;
}
// src/addons/interactive/drag.ts
var Mo = /* @__PURE__ */ new Set(), No = class extends k {
	constructor(...e) {
		super(...e), this.dropId = "", this.group = "", this.label = "", this.disabled = !1, this.disabledLabel = "", this.saved = null;
	}
	static {
		this.styles = A`
    :host {
      display: block;
      position: relative;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), Mo.add(this);
	}
	disconnectedCallback() {
		Mo.delete(this), this.look("idle"), super.disconnectedCallback();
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
		return j`<slot></slot>`;
	}
};
R([N({
	type: String,
	attribute: "drop-id"
})], No.prototype, "dropId", void 0), R([N({ type: String })], No.prototype, "group", void 0), R([N({ type: String })], No.prototype, "label", void 0), R([N({ type: Boolean })], No.prototype, "disabled", void 0), R([N({
	type: String,
	attribute: "disabled-label"
})], No.prototype, "disabledLabel", void 0), No = R([M("sonic-drop")], No);
function Po(e) {
	let t = e;
	for (; t;) {
		if (t instanceof HTMLElement && t.tagName === "SONIC-THEME") return t;
		t = t.parentElement ?? null ?? t.getRootNode().host ?? null;
	}
	return document.body;
}
function Fo(e) {
	let t = e.parentElement;
	for (; t;) {
		let e = getComputedStyle(t);
		if (/(auto|scroll)/.test(e.overflowX) && t.scrollWidth > t.clientWidth || /(auto|scroll)/.test(e.overflowY) && t.scrollHeight > t.clientHeight) return t;
		t = t.parentElement;
	}
	return null;
}
var Io = 48, Lo = class extends k {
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
			this.active ? (e.preventDefault(), this.follow()) : this.touch ? Oo(t, n, 8) && this.reset() : Oo(t, n, 5) && this.activate();
		}, this.onUp = (e) => {
			e.pointerId === this.pointerId && this.finish(this.active && this.state === "valid");
		}, this.onCancel = (e) => {
			e.pointerId === this.pointerId && (this.active ? this.finish(!1) : this.reset());
		}, this.onKey = (e) => {
			e.key === "Escape" && this.active && (e.preventDefault(), this.finish(!1));
		}, this.tick = () => {
			if (!this.active) return;
			let e = this.y < Io ? -12 : this.y > innerHeight - Io ? 12 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller, n = e !== 0;
			if (t) {
				let e = t.getBoundingClientRect(), r = this.x < e.left + Io ? -14 : this.x > e.right - Io ? 14 : 0, i = this.y < e.top + Io ? -12 : this.y > e.bottom - Io ? 12 : 0;
				(r || i) && (t.scrollBy(r, i), n = !0);
			}
			n && this.follow(), this.raf = requestAnimationFrame(this.tick);
		};
	}
	static {
		this.styles = A`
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
		this.grabDX = this.startX - e.left, this.grabDY = this.startY - e.top, this.scroller = Fo(this), this.sourceStyle = this.getAttribute("style"), this.setAttribute("style", `${this.sourceStyle ? this.sourceStyle + ";" : ""}opacity:.38;outline:1.5px dashed color-mix(in srgb, var(--sc-base-content, #000) 40%, transparent);outline-offset:-2px;`), this.buildGhost(e);
		for (let e of Mo) e.group === this.group && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available");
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
		a.style.cssText = "margin-top:6px;font-size:12px;font-weight:500;display:inline-block;padding:2px 6px;border-radius:4px", r.append(i, a), Po(this).appendChild(r), this.ghost = r, this.badge = a;
	}
	follow() {
		if (!this.ghost || !this.badge) return;
		let e = this.reduced ? "" : " rotate(1.5deg) scale(1.02)";
		this.ghost.style.transform = `translate(${this.x - this.grabDX}px, ${this.y - this.grabDY}px)${e}`;
		let t = [...Mo].filter((e) => e.group === this.group && e.isConnected), n = ko(t.map((e) => e.info()), this.x, this.y, this.group), r = n ? t.find((e) => e.dropId === n.id) ?? null : null, i = Ao(n, this.origin);
		if (r !== this.zone || i !== this.state) {
			let e = this.zone;
			e && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available"), r && r.look(i === "valid" ? "valid" : i === "blocked" ? "blocked" : "origin"), this.zone = r, this.state = i;
			let t = (r?.disabledLabel || "").trim() || this.blockedLabel;
			this.badge.textContent = jo(i, r?.label ?? "", {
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
			this.target && this.type && P(this.target, {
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
		for (let e of Mo) e.look("idle");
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
		return j`<slot></slot>`;
	}
};
R([N({
	type: String,
	attribute: "drag-id"
})], Lo.prototype, "dragId", void 0), R([N({ type: String })], Lo.prototype, "group", void 0), R([N({ type: String })], Lo.prototype, "label", void 0), R([N({ type: String })], Lo.prototype, "origin", void 0), R([N({
	type: Boolean,
	reflect: !0
})], Lo.prototype, "disabled", void 0), R([N({ type: String })], Lo.prototype, "target", void 0), R([N({ type: String })], Lo.prototype, "type", void 0), R([N({
	type: Number,
	attribute: "hold-delay"
})], Lo.prototype, "holdDelay", void 0), R([N({ type: String })], Lo.prototype, "hint", void 0), R([N({
	type: String,
	attribute: "origin-label"
})], Lo.prototype, "originLabel", void 0), R([N({
	type: String,
	attribute: "blocked-label"
})], Lo.prototype, "blockedLabel", void 0), Lo = R([M("sonic-drag")], Lo);
var Ro = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl|oklch)a?\([\d\s.,%/deg+-]{3,60}\)|var\(--[\w-]{1,60}\))$/i;
function zo(e) {
	return typeof e == "string" && Ro.test(e.trim()) ? e.trim() : "";
}
var Bo = (e) => typeof e == "string" ? e.trim() : typeof e == "number" && Number.isFinite(e) ? String(e) : "";
function Vo(e) {
	let t = Array.isArray(e) ? e : e && typeof e == "object" ? [e] : [], n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (r.length >= 400) break;
		let t = e && typeof e == "object" ? e : {}, i = Bo(t.from), a = Bo(t.to), o = JSON.stringify([i, a]);
		if (!i || !a || n.has(o)) continue;
		n.add(o);
		let s = zo(t.color);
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
function Ho(e) {
	let t = e.indexOf(".");
	return t < 0 ? e : e.slice(0, t);
}
function Uo(e, t, n) {
	if (t === n) return !0;
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = Ho(t.from);
		r.set(e, [...r.get(e) ?? [], Ho(t.to)]);
	}
	let i = /* @__PURE__ */ new Set([n]), a = [n];
	for (; a.length;) for (let e of r.get(a.pop()) ?? []) {
		if (e === t) return !0;
		i.has(e) || (i.add(e), a.push(e));
	}
	return !1;
}
function Wo(e) {
	let t = Ho(e), n = Number(t), r = Number.isFinite(n) && t !== "" ? n : 0;
	if (!Number.isFinite(n)) for (let e of t) r = (r * 31 + e.charCodeAt(0)) % 9973;
	return `hsl(${Math.round(((r * 137.508 + 15) % 360 + 360) % 360)} 85% 62%)`;
}
var Go = {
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
}, Ko = (e) => Math.round(e * 10) / 10;
function qo(e, t, n = "", r = "") {
	let i = Math.hypot(t.x - e.x, t.y - e.y), a = (n, r) => {
		if (r) {
			let e = Math.min(140, 16 + i * .4);
			return {
				x: n.x + Go[r].x * e,
				y: n.y + Go[r].y * e
			};
		}
		let a = n === e ? t : e;
		return {
			x: n.x + (a.x - n.x) * .25,
			y: Math.max(e.y, t.y) + Math.min(90, 10 + i * .22)
		};
	}, o = a(e, n), s = a(t, r);
	return `M${Ko(e.x)} ${Ko(e.y)}C${Ko(o.x)} ${Ko(o.y)} ${Ko(s.x)} ${Ko(s.y)} ${Ko(t.x)} ${Ko(t.y)}`;
}
function Jo(e, t, n, r = 34) {
	let i = null, a = r;
	for (let r of e) {
		let e = Math.hypot(r.x - t, r.y - n);
		e <= a && (i = r, a = e);
	}
	return i;
}
// src/addons/interactive/cables.ts
var Yo = /* @__PURE__ */ new Set(), Xo = /* @__PURE__ */ new Set();
function Zo(e) {
	for (let t of Xo) if (t.group === e.group) return t;
}
function Qo(e, t) {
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
var $o = class extends k {
	constructor(...e) {
		super(...e), this.jackId = "", this.kind = "in", this.group = "", this.label = "", this.color = "", this.side = "", this.multiple = !1, this.signal = "", this.disabled = !1, this.disabledLabel = "", this.look = "", this.tint = "";
	}
	static {
		this.styles = A`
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
		super.connectedCallback(), Yo.add(this), Zo(this)?.refresh();
	}
	disconnectedCallback() {
		Yo.delete(this), Zo(this)?.lost(this), super.disconnectedCallback();
	}
	updated(e) {
		this.toggleAttribute("absent", !this.jackId), [
			"jackId",
			"group",
			"kind",
			"side",
			"color"
		].some((t) => e.has(t)) && Zo(this)?.refresh();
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
		(e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), Zo(this)?.unplugAll(this));
	}
	render() {
		let e = zo(this.tint) || zo(this.color) || Wo(this.jackId);
		return j`<button
      type="button"
      style="--c:${e}"
      data-look=${this.look || Ne}
      aria-label=${`${this.kind === "out" ? "Sortie" : "Entrée"} ${this.label || this.jackId}`}
      aria-pressed=${this.look === "held" ? "true" : "false"}
      ?disabled=${!this.jackId}
      @pointerdown=${(e) => Zo(this)?.press(this, e)}
      @click=${() => Zo(this)?.tap(this)}
      @keydown=${(e) => this.onKey(e)}
    ><i part="socket"></i><slot></slot></button>`;
	}
};
R([N({
	type: String,
	attribute: "jack-id"
})], $o.prototype, "jackId", void 0), R([N({
	type: String,
	reflect: !0
})], $o.prototype, "kind", void 0), R([N({ type: String })], $o.prototype, "group", void 0), R([N({ type: String })], $o.prototype, "label", void 0), R([N({ type: String })], $o.prototype, "color", void 0), R([N({ type: String })], $o.prototype, "side", void 0), R([N({ type: Boolean })], $o.prototype, "multiple", void 0), R([N({ type: String })], $o.prototype, "signal", void 0), R([N({ type: Boolean })], $o.prototype, "disabled", void 0), R([N({
	type: String,
	attribute: "disabled-label"
})], $o.prototype, "disabledLabel", void 0), R([Ie()], $o.prototype, "look", void 0), R([Ie()], $o.prototype, "tint", void 0), $o = R([M("sonic-jack")], $o);
var es = 48, ts = class extends k {
	constructor(...e) {
		super(...e), this.group = "", this.links = "", this.target = "", this.acyclic = !1, this.flow = !1, this.loopLabel = "Ça ferait une boucle", this.signalLabel = "Prises incompatibles", this.blockedLabel = "Impossible ici", this.wires = [], this.loose = null, this.notice = null, this.noticeTimer = 0, this.list = [], this.stop = null, this.resize = null, this.raf = 0, this.held = null, this.pressed = null, this.dragging = !1, this.x = 0, this.y = 0, this.aim = null, this.scroller = null, this.scrollRaf = 0, this.refresh = () => {
			!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
				this.raf = 0, this.draw();
			}));
		}, this.onMove = (e) => {
			let t = this.pressed;
			if (t && e.pointerId === t.id) {
				if (this.x = e.clientX, this.y = e.clientY, !this.dragging) {
					if (!Oo(this.x - t.x, this.y - t.y, 5)) return;
					this.held = null, this.dragging = !0, this.hold(t.jack), this.scroller = Fo(this), document.documentElement.style.cursor = "grabbing", this.scrollRaf = requestAnimationFrame(this.autoScroll);
				}
				e.preventDefault(), this.seek();
			}
		}, this.autoScroll = () => {
			if (!this.dragging) return;
			let e = this.y < es ? -10 : this.y > innerHeight - es ? 10 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller;
			if (t) {
				let e = t.getBoundingClientRect();
				t.scrollBy(this.x < e.left + es ? -10 : this.x > e.right - es ? 10 : 0, this.y < e.top + es ? -10 : this.y > e.bottom - es ? 10 : 0);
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
		this.styles = A`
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
		super.connectedCallback(), Xo.add(this), this.bind(), typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(this.refresh), this.resize.observe(this)), window.addEventListener("resize", this.refresh), window.addEventListener("scroll", this.refresh, {
			capture: !0,
			passive: !0
		});
	}
	disconnectedCallback() {
		this.release(), Xo.delete(this), this.stop?.(), this.stop = null, this.resize?.disconnect(), window.removeEventListener("resize", this.refresh), window.removeEventListener("scroll", this.refresh, !0), cancelAnimationFrame(this.raf), this.raf = 0, clearTimeout(this.noticeTimer), this.notice = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("links") && e.get("links") !== void 0 && this.bind(), e.has("group") && this.refresh();
	}
	bind() {
		this.stop?.(), this.stop = null;
		let e = this.links?.trim();
		e && (this.stop = z(e, (e) => {
			this.list = Vo(e), this.refresh();
		}));
	}
	mine() {
		return [...Yo].filter((e) => e.group === this.group && e.jackId);
	}
	colorOf(e, t) {
		return e.color || zo(t?.color) || Wo(e.from);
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
				d: qo(i(r.center()), i(s.center()), r.side, s.side),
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
			d: qo(a(i), a(r), t.fixed.side, this.aim && !n ? this.aim.side : ""),
			color: o ? zo(o.color) || Wo(o.jackId) : "var(--sc-primary, #2563eb)",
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
		return Uo(this.list.filter((e) => (e.from !== t.fixed.jackId || e.to !== t.moved) && (r.multiple || e.to !== r.jackId)), Ho(n.jackId), Ho(r.jackId)) ? this.loopLabel : "";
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
		this.target && P(this.target, {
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
		let t = Jo(this.mine().filter((t) => t.kind === e.seek && t !== e.fixed).map((e) => ({
			jack: e,
			...e.center()
		})).filter((e) => Math.hypot(e.x - this.x, e.y - this.y) < 60 && Qo(e.jack, e)), this.x, this.y)?.jack ?? null;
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
		return Pe`<g class=${n ? "cable refused" : "cable"}>
      <path class="under" d=${e}></path><path class="wire" d=${e} style="stroke:${t}"></path>
      ${this.flow ? Pe`<path class="flow" d=${e}></path>` : Ne}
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
		return j`<slot></slot>
      <svg aria-hidden="true">${this.wires.map((e) => this.cable(e.d, e.color))}${e ? this.cable(e.d, e.color, e.refused) : Ne}</svg>
      ${t ? j`<div class=${t.refused ? "tip refused" : "tip"} role="status" style="left:${t.x}%;top:${t.y}px;transform:translate(-${t.x}%,-100%)">${t.text}</div>` : Ne}`;
	}
};
R([N({ type: String })], ts.prototype, "group", void 0), R([N({ type: String })], ts.prototype, "links", void 0), R([N({ type: String })], ts.prototype, "target", void 0), R([N({ type: Boolean })], ts.prototype, "acyclic", void 0), R([N({ type: Boolean })], ts.prototype, "flow", void 0), R([N({
	type: String,
	attribute: "loop-label"
})], ts.prototype, "loopLabel", void 0), R([N({
	type: String,
	attribute: "signal-label"
})], ts.prototype, "signalLabel", void 0), R([N({
	type: String,
	attribute: "blocked-label"
})], ts.prototype, "blockedLabel", void 0), R([Ie()], ts.prototype, "wires", void 0), R([Ie()], ts.prototype, "loose", void 0), R([Ie()], ts.prototype, "notice", void 0), ts = R([M("sonic-cables")], ts);
// src/shared/concorde-compat.ts
var ns = Symbol.for("creative-stack.compat.if"), rs = Symbol.for("creative-stack.compat.value"), is = Symbol("sonicValueFormat"), as = Symbol.for("creative-stack.compat.props");
function os(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function ss(e, t) {
	let n = os(e, t.key);
	return t.equals === "" ? t.not === "" ? t.gt === "" ? t.lt === "" ? !!n : Number(n) < Number(t.lt) : Number(n) > Number(t.gt) : String(n) !== t.not : String(n) === t.equals;
}
var cs = [
	"dataprovider",
	"key",
	"equals",
	"not",
	"truthy",
	"gt",
	"lt"
], ls = /* @__PURE__ */ new WeakMap();
function us(e) {
	return {
		key: e.getAttribute("key") ?? "",
		equals: e.getAttribute("equals") ?? "",
		not: e.getAttribute("not") ?? "",
		truthy: e.hasAttribute("truthy"),
		gt: e.getAttribute("gt") ?? "",
		lt: e.getAttribute("lt") ?? ""
	};
}
function ds(e) {
	return e.getAttribute("dataProvider") || Le.getAncestorAttributeValue(e, "dataProvider") || null;
}
function fs(e) {
	let t = ls.get(e);
	t || (t = {
		rule: null,
		publisher: null,
		update: () => {
			let t = ls.get(e);
			t?.rule && t.publisher && t.last !== null && ss(t.publisher.get(), t.rule) === t.last || e.requestUpdate();
		},
		observer: null,
		last: null
	}, ls.set(e, t)), ps(t), t.last = null;
	let n = us(e), r = n.key !== "" || n.truthy || n.equals !== "" || n.not !== "" || n.gt !== "" || n.lt !== "" ? ds(e) : null;
	if (r) {
		let e = Ma(r);
		t.rule = n, t.publisher = e, e.onAssign(t.update, !1), e.onInternalMutation(t.update);
	} else t.rule = null;
	!t.observer && typeof MutationObserver < "u" && (t.observer = new MutationObserver(() => {
		fs(e), e.requestUpdate();
	}), t.observer.observe(e, {
		attributes: !0,
		attributeFilter: cs
	}));
}
function ps(e) {
	e.publisher &&= (e.publisher.offAssign(e.update), e.publisher.offInternalMutation(e.update), null);
}
function ms(e) {
	let t = ls.get(e);
	t && (ps(t), t.observer?.disconnect(), t.observer = null);
}
var hs = /* @__PURE__ */ new WeakSet();
function gs(e) {
	hs.has(e) || (hs.add(e), e.addController({
		hostConnected: () => fs(e),
		hostDisconnected: () => ms(e)
	}));
}
function _s(e) {
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, ns)) return;
	t[ns] = !0;
	let n = t.render;
	t.render = function() {
		gs(this);
		let e = ls.get(this);
		if (!e?.rule || !e.publisher) return n.call(this);
		let t = ss(e.publisher.get(), e.rule);
		return e.last = t, t ? j`<slot></slot>` : Ne;
	};
}
function vs(e, t) {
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
function ys(e) {
	if (typeof e != "string") return !1;
	let t = e.trim().charAt(0);
	if (t !== "{" && t !== "[") return !1;
	try {
		return JSON.parse(e), !1;
	} catch {
		return !0;
	}
}
function bs(e, t) {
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
function xs(e) {
	let t = bs(e.prototype, "props");
	if (!t?.desc.set) return;
	let { owner: n, desc: r } = t, i = n;
	if (Object.prototype.hasOwnProperty.call(i, as)) return;
	i[as] = !0;
	let a = r.set;
	Object.defineProperty(n, "props", {
		...r,
		set(e) {
			ys(e) ? e != this._props && (this._props = e, this.publisher && this.publisher.get() != e && this.publisher.set(e), this.requestUpdate()) : a.call(this, e);
		}
	});
}
function Ss(e) {
	xs(e);
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, rs)) return;
	t[rs] = !0, Object.prototype.hasOwnProperty.call(t, "format") || Object.defineProperty(t, "format", {
		configurable: !0,
		get() {
			return this[is] ?? this.getAttribute("format") ?? "";
		},
		set(e) {
			let t = e == null ? void 0 : String(e);
			t !== this[is] && (this[is] = t, this.requestUpdate());
		}
	});
	let n = t.render;
	t.render = function() {
		let e = this.getAttribute("format") ?? this[is] ?? "", t = this.props;
		return !e || typeof t == "object" || t === void 0 ? n.call(this) : j`${vs(t, e)}<slot name="prefix"></slot><slot></slot
      ><slot name="suffix"></slot>`;
	};
}
function Cs(e, t, n) {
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
function ws(e) {
	let t = e.prototype, n = t._handleClosePop;
	if (!n || t.__sonicNestedPop) return;
	t.__sonicNestedPop = !0;
	let r = (t) => {
		let n = e.pops;
		if (!n) return;
		let r = t.composedPath();
		for (let e of [...n]) e.open && Cs(e, r, t.type) && e.hide?.();
	};
	t._handleClosePop = r, e.pops && e.pops.size > 0 && typeof document < "u" && (document.removeEventListener("pointerdown", n), document.removeEventListener("click", n), document.addEventListener("pointerdown", r), document.addEventListener("click", r));
}
var Ts = Symbol.for("creative-stack.compat.states"), Es = Symbol("guardedStateAssign");
function Ds(e, t) {
	if (e === t) return !0;
	let n = (e) => e == null || typeof e != "object" && typeof e != "function";
	return !n(e) || !n(t) || e == null || t == null ? !1 : String(e) === String(t);
}
function Os(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return /new Date\(\)[\s\S]{0,4}\.getTime\(\)|Date\.now\(\)/.test(t);
}
var ks = /* @__PURE__ */ new WeakMap(), As = 0;
function js(e) {
	let t = ks.get(e);
	return t === void 0 && (t = ++As, ks.set(e, t)), t;
}
function Ms(e) {
	let t = e.onStateAssign;
	if (typeof t != "function" || t[Es]) return;
	let n = ((n) => {
		Ds(e.state, n) || t(n);
	});
	n[Es] = !0, e.onStateAssign = n;
	let r = e.statePublisher;
	e.statePath && r && e.isConnected && (r.offAssign(t), r.onAssign(n, !1));
}
function Ns() {
	let e = this.state;
	(!Array.isArray(e) && Qe.isObject(e) || e == null) && (e = "");
	let t = this.handleStates(e);
	if (t.length > 0) return j`${t}`;
	let n = [];
	for (let t of this.templatePartsList) {
		let r = t.getAttribute(this.templateValueAttribute), i = e;
		if (this.inverted && (i = r, r = e), r == "" && (r = this.inverted ? ".*?" : "^$"), new RegExp(r).test(i + "")) n.push(t), t.removeAttribute("mode");
		else {
			let e = new $e(r);
			e.names.length > 0 && e.match(i) && (t.setAttribute("mode", "patternMatching"), n.push(t));
		}
	}
	let r = String(e);
	return j`${Xe(n, (e) => js(e) + "" + r, (t) => {
		if (t?.hasAttribute("dataProviderExpression")) {
			let n = t.getAttribute("dataProviderExpression"), r = "", i = e, a = t.getAttribute(this.templateValueAttribute);
			if (this.inverted && (i = a, a = e), a == "" && (a = this.inverted ? "*" : "^$"), t.getAttribute("mode") == "patternMatching") {
				let e = new $e(a);
				r = new $e(n).stringify(e.match(i));
			} else {
				let e = new RegExp(a), t = (i + "").match(e);
				t && (r = t.shift()?.replace(e, n));
			}
			return j`<div style="display:contents" dataProvider="${r}">
          ${Ze(t)}
        </div>`;
		}
		return Ze(t);
	})}`;
}
function Ps(e) {
	let t = e.prototype;
	Object.prototype.hasOwnProperty.call(t, Ts) || (t[Ts] = !0, Os(t.render) && (t.render = function() {
		return Ms(this), Ns.call(this);
	}));
}
var Fs = Symbol.for("creative-stack.compat.fill");
function Is(e, t, n) {
	if (typeof e[t] == "function" && typeof n != "function") return !0;
	for (let n = e; n; n = Object.getPrototypeOf(n)) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e) return !!e.get && !e.set;
	}
	return !1;
}
function Ls(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return t.includes("_templateFillListeners_") && !/["']function["']/.test(t);
}
function Rs(e) {
	let t = e;
	return !t || typeof t != "object" ? !1 : Object.prototype.hasOwnProperty.call(t, Fs) ? !0 : !Ls(t.startTemplateFilling) || !Ls(t._publishTemplateFilling_) ? !1 : (t[Fs] = !0, t.startTemplateFilling = function(e) {
		if (this._templateFillListeners_.add(e), typeof this._value_ != "object") return;
		let t = this._value_;
		for (let n in t) {
			let r = n, i = t[n];
			e.propertyMap && e.propertyMap[n] && (r = e.propertyMap[n]), Is(e, r, i) || e[n] !== void 0 && e[n] !== i && (e[r] = i);
		}
	}, t._publishTemplateFilling_ = function(e, t) {
		this._templateFillListeners_.forEach((n) => {
			let r = Object.getOwnPropertyDescriptor(n, e);
			if (r && !r.set && !r.writable) return;
			let i = n.propertyMap && n.propertyMap[e] ? n.propertyMap[e] : e;
			Is(n, i, t) || n[i] !== void 0 && n[i] !== t && (n[i] = t);
		});
	}, !0);
}
var zs = Symbol.for("creative-stack.compat.subscriber");
function Bs(e) {
	let t = e.prototype;
	if (typeof t.startPublisher != "function" || Object.prototype.hasOwnProperty.call(t, zs)) return;
	t[zs] = !0;
	let n = t.startPublisher;
	t.startPublisher = function() {
		return this.publisher && typeof this.publisher == "object" && Rs(Object.getPrototypeOf(this.publisher)), n.call(this);
	};
}
var Vs = [
	"sonic-subscriber",
	"sonic-value",
	"sonic-states",
	"sonic-list",
	"sonic-if"
], Hs = A`
  @media (prefers-reduced-motion: no-preference) {
    progress::-webkit-progress-value {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
    progress::-moz-progress-bar {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
  }
`;
function Us(e) {
	return (Array.isArray(e) ? e.flat(Infinity) : [e]).some((e) => {
		if (e === Hs) return !0;
		let t = "";
		try {
			t = typeof e?.cssText == "string" ? e.cssText : typeof CSSStyleSheet < "u" && e instanceof CSSStyleSheet ? [...e.cssRules].map((e) => e.cssText).join("\n") : "";
		} catch {}
		return /(-webkit-progress-value|-moz-progress-bar)[^{]*\{[^}]*transition/.test(t);
	});
}
var Ws = Symbol.for("creative-stack.compat.progress");
function Gs(e, t = "sonic-progress") {
	let n = e;
	if (!Object.prototype.hasOwnProperty.call(n, Ws) && (n[Ws] = !0, Array.isArray(n.elementStyles) && !Us(n.elementStyles) && (n.elementStyles.push(Hs), typeof document < "u" && typeof document.querySelectorAll == "function"))) for (let e of document.querySelectorAll(t)) {
		let t = e.shadowRoot, n = Hs.styleSheet;
		if (t) {
			if (n && "adoptedStyleSheets" in t) t.adoptedStyleSheets.includes(n) || (t.adoptedStyleSheets = [...t.adoptedStyleSheets, n]);
			else if (!t.querySelector("style[data-progress-transition]")) {
				let e = document.createElement("style");
				e.setAttribute("data-progress-transition", ""), e.textContent = Hs.cssText, t.append(e);
			}
		}
	}
}
var Ks = !1;
function qs() {
	if (Ks || typeof customElements > "u") return;
	Ks = !0;
	let e = customElements.get("sonic-if");
	e ? _s(e) : customElements.whenDefined("sonic-if").then((e) => _s(e));
	let t = customElements.get("sonic-value");
	t ? Ss(t) : customElements.whenDefined("sonic-value").then((e) => Ss(e));
	let n = customElements.get("sonic-pop");
	n ? ws(n) : customElements.whenDefined("sonic-pop").then((e) => ws(e)), Rs(Be.prototype);
	for (let e of Vs) {
		let t = customElements.get(e);
		t ? Bs(t) : customElements.whenDefined(e).then((e) => Bs(e));
	}
	let r = customElements.get("sonic-states");
	r ? Ps(r) : customElements.whenDefined("sonic-states").then((e) => Ps(e));
	let i = customElements.get("sonic-progress");
	i ? Gs(i) : customElements.whenDefined("sonic-progress").then((e) => Gs(e));
}
qs();
// src/shared/monde/view2d.ts
var Js = Math.cos(Math.PI / 6), Ys = .5;
function Xs(e) {
	switch (e) {
		case "side": return {
			px: [
				1,
				0,
				0
			],
			py: [
				0,
				-1,
				0
			],
			depth: [
				0,
				0,
				1
			],
			dir: [
				0,
				0,
				-1
			]
		};
		case "front": return {
			px: [
				0,
				0,
				-1
			],
			py: [
				0,
				-1,
				0
			],
			depth: [
				1,
				0,
				0
			],
			dir: [
				-1,
				0,
				0
			]
		};
		case "iso": {
			let e = Zs([
				-1,
				-1,
				-1
			]);
			return {
				px: [
					Js,
					0,
					-Js
				],
				py: [
					Ys,
					-1,
					Ys
				],
				depth: [
					-e[0],
					-e[1],
					-e[2]
				],
				dir: e
			};
		}
		default: return {
			px: [
				1,
				0,
				0
			],
			py: [
				0,
				0,
				1
			],
			depth: [
				0,
				1,
				0
			],
			dir: [
				0,
				-1,
				0
			]
		};
	}
}
function Zs(e) {
	let t = Math.hypot(e[0], e[1], e[2]) || 1;
	return [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}
function Qs(e) {
	let t = e.length / 2;
	if (t < 3) return e.slice();
	let n = [...Array(t).keys()].sort((t, n) => e[t * 2] - e[n * 2] || e[t * 2 + 1] - e[n * 2 + 1]), r = (t, n, r) => (e[n * 2] - e[t * 2]) * (e[r * 2 + 1] - e[t * 2 + 1]) - (e[n * 2 + 1] - e[t * 2 + 1]) * (e[r * 2] - e[t * 2]), i = [];
	for (let e of n) {
		for (; i.length >= 2 && r(i[i.length - 2], i[i.length - 1], e) <= 0;) i.pop();
		i.push(e);
	}
	let a = [];
	for (let e = n.length - 1; e >= 0; e--) {
		let t = n[e];
		for (; a.length >= 2 && r(a[a.length - 2], a[a.length - 1], t) <= 0;) a.pop();
		a.push(t);
	}
	let o = i.slice(0, -1).concat(a.slice(0, -1)), s = [];
	for (let t of o) s.push(e[t * 2], e[t * 2 + 1]);
	return s;
}
function $s(e, t = 96) {
	let n = e.length / 3;
	if (n <= t) return e;
	let r = new Float32Array(t * 3);
	for (let i = 0; i < t; i++) {
		let a = Math.floor(i * n / t);
		r[i * 3] = e[a * 3], r[i * 3 + 1] = e[a * 3 + 1], r[i * 3 + 2] = e[a * 3 + 2];
	}
	return r;
}
var ec = 24, tc = 12;
function nc(e) {
	let t = Math.min(11, Math.floor((Math.asin(Math.max(-1, Math.min(1, e[1]))) / Math.PI + .5) * tc)), n = Math.floor((Math.atan2(e[2], e[0]) / (2 * Math.PI) + .5) * ec) % ec;
	return t * ec + n;
}
function rc(e) {
	let t = Math.floor(e / ec), n = e % ec, r = ((t + .5) / tc - .5) * Math.PI, i = ((n + .5) / ec - .5) * 2 * Math.PI;
	return [
		Math.cos(r) * Math.cos(i),
		Math.sin(r),
		Math.cos(r) * Math.sin(i)
	];
}
function ic(e) {
	let t = Math.abs(e[1]) < .95 ? [
		0,
		1,
		0
	] : [
		0,
		0,
		1
	], n = [
		t[1] * e[2] - t[2] * e[1],
		t[2] * e[0] - t[0] * e[2],
		t[0] * e[1] - t[1] * e[0]
	];
	n = Zs(n);
	let r = [
		e[1] * n[2] - e[2] * n[1],
		e[2] * n[0] - e[0] * n[2],
		e[0] * n[1] - e[1] * n[0]
	];
	return [n, r];
}
function ac(e, t, n) {
	let r = [];
	for (let i = 0; i < e.length; i += 3) r.push(e[i] * t[0] + e[i + 1] * t[1] + e[i + 2] * t[2], e[i] * n[0] + e[i + 1] * n[1] + e[i + 2] * n[2]);
	return Qs(r);
}
function oc(e, t, n) {
	let r = Math.hypot(e[0], e[1], e[2]) || 1, i = Math.hypot(e[4], e[5], e[6]) || 1, a = Math.hypot(e[8], e[9], e[10]) || 1;
	n[0] = (e[0] * t[0] + e[1] * t[1] + e[2] * t[2]) / r, n[1] = (e[4] * t[0] + e[5] * t[1] + e[6] * t[2]) / i, n[2] = (e[8] * t[0] + e[9] * t[1] + e[10] * t[2]) / a;
	let o = Math.hypot(n[0], n[1], n[2]) || 1;
	return n[0] /= o, n[1] /= o, n[2] /= o, n;
}
function sc(e, t, n, r, i, a, o, s) {
	let c = e[0] * t[0] + e[4] * t[1] + e[8] * t[2], l = e[1] * t[0] + e[5] * t[1] + e[9] * t[2], u = e[2] * t[0] + e[6] * t[1] + e[10] * t[2], d = e[0] * n[0] + e[4] * n[1] + e[8] * n[2], f = e[1] * n[0] + e[5] * n[1] + e[9] * n[2], p = e[2] * n[0] + e[6] * n[1] + e[10] * n[2];
	return s[0] = (r.px[0] * c + r.px[1] * l + r.px[2] * u) * i, s[1] = (r.py[0] * c + r.py[1] * l + r.py[2] * u) * i, s[2] = (r.px[0] * d + r.px[1] * f + r.px[2] * p) * i, s[3] = (r.py[0] * d + r.py[1] * f + r.py[2] * p) * i, s[4] = a + (r.px[0] * e[12] + r.px[1] * e[13] + r.px[2] * e[14]) * i, s[5] = o + (r.py[0] * e[12] + r.py[1] * e[13] + r.py[2] * e[14]) * i, s;
}
function cc(e, t, n, r) {
	return e.depth[0] * t + e.depth[1] * n + e.depth[2] * r;
}
function lc(e, t, n, r, i, a, o, s) {
	let c = (i - n) / t - e.px[1] * o, l = (a - r) / t - e.py[1] * o, u = e.px[0] * e.py[2] - e.px[2] * e.py[0];
	return Math.abs(u) > 1e-6 ? [(c * e.py[2] - l * e.px[2]) / u, (e.px[0] * l - e.py[0] * c) / u] : Math.abs(e.px[0]) >= Math.abs(e.px[2]) ? [(c - e.px[2] * s[1]) / e.px[0], s[1]] : [s[0], (c - e.px[0] * s[0]) / e.px[2]];
}
// src/shared/sim/infini-shapes.ts
var uc = /* @__PURE__ */ new WeakMap();
function dc(e, t) {
	let n = t.split("~")[0], r = Object.prototype.hasOwnProperty.call(e.prefabs, n) ? e.prefabs[n] : null;
	return [
		n,
		...r?.tags ?? [],
		...r?.famille ? [r.famille] : [],
		"infini",
		"decor"
	];
}
function fc(e, t) {
	let n = uc.get(t);
	if (n) return n;
	let r = [];
	for (let n of t.items) {
		let t = e.models.get(n.model);
		if (!t) continue;
		let i = g(t, [
			n.x,
			n.y,
			n.z
		], [
			0,
			n.ry,
			0
		], [
			n.s,
			n.s,
			n.s
		]);
		if (!i.length) continue;
		let a = fe(i);
		r.push({
			name: n.id,
			model: n.model,
			tags: dc(e, n.model),
			sensor: !1,
			boxes: i,
			lo: a.lo,
			hi: a.hi
		});
	}
	return uc.set(t, r), r;
}
function pc(e, t = 1) {
	let n = e.spec;
	if (!n) return [];
	let r = Math.floor(e.center[0] / n.tile), i = n.axes === "x" ? 0 : Math.floor(e.center[1] / n.tile), a = [];
	for (let n of e.tiles.values()) Math.abs(n.cx - r) <= t && Math.abs(n.cz - i) <= t && a.push(n);
	return a;
}
function mc(e) {
	let t = e?.infini;
	return !t || !t.relief ? () => 0 : (e, n) => Oe(t, e, n);
}
function hc(e, t, n) {
	if (!e.infini || !t.spec) return;
	let r = pc(t, 1), i = r.map((e) => e.key).sort().join(";"), a = gc.get(t);
	if (!a || a.m !== e || a.sig !== i) {
		gc.set(t, {
			m: e,
			sig: i
		});
		let a = [];
		for (let t of r) a.push(...fc(e, t));
		n.probe?.setExtra(i, a), n.emitters?.setFixed(i, a);
	}
	n.rigid?.syncInfini(t);
}
var gc = /* @__PURE__ */ new WeakMap();
// src/shared/sim/pool.ts
function _c(e) {
	return JSON.stringify([
		e.model,
		e.variants,
		e.behavior,
		e.max,
		e.spawn,
		e.seed,
		e.flock?.altitude ?? null
	]);
}
var vc = class {
	constructor() {
		this.slots = /* @__PURE__ */ new Map(), this.sims = [], this.orderCounts = /* @__PURE__ */ new Map(), this.unit = 1, this.hits = [], this.onHits = null, this.onExpire = null, this.onExit = null;
	}
	get active() {
		for (let e of this.sims) if (e.n > 0 || e.spec.rate > 0) return !0;
		return !1;
	}
	sim(e) {
		return this.slots.get(e)?.sim ?? null;
	}
	mountSpecs(e, t) {
		let n = /* @__PURE__ */ new Map();
		for (let t of e) {
			let e = _c(t), r = this.slots.get(t.id), a;
			r && r.sig === e ? (Object.assign(r.sim.spec, t), a = r) : a = {
				sig: e,
				sim: new i(t),
				seeded: !1
			}, n.set(t.id, a);
		}
		this.slots = n, this.sims = [...n.values()].map((e) => e.sim);
		for (let e of [...this.orderCounts.keys()]) n.has(e) || this.orderCounts.delete(e);
		let r = null;
		for (let e of this.slots.values()) e.seeded || (e.seeded = !0, e.sim.seed(r ??= t()));
	}
	ordersWith(e, t) {
		if (!e || typeof e != "object") return !1;
		let n = !1;
		for (let [r, i] of Object.entries(e)) {
			let e = this.slots.get(r);
			if (!e || !i || typeof i != "object") continue;
			let a = i, o = typeof a.n == "number" ? a.n : 0, s = typeof a.clear == "number" ? a.clear : 0, c = a.kill && typeof a.kill == "object" && typeof a.kill.n == "number" ? a.kill.n : 0, l = this.orderCounts.get(r);
			if (this.orderCounts.set(r, {
				n: o,
				clear: s,
				kill: c
			}), l && (s > l.clear && (e.sim.clear(), n = !0), c > l.kill && Array.isArray(a.kill.ids) && (e.sim.kill(a.kill.ids.filter((e) => typeof e == "number")), n = !0), o > l.n)) {
				let r = h(i, this.unit), a = Math.min(16, o - l.n);
				for (let n = 0; n < a; n++) e.sim.emit(r.count ?? 1, t(), r);
				n = !0;
			}
		}
		return n;
	}
	stepWith(e, t) {
		this.hits.length = 0;
		let n = !1;
		for (let r of this.sims) {
			let i = r.expired, a = r.exited;
			r.advance(e, t, this.hits) && (n = !0), r.expired > i && r.spec.events.includes("expire") && this.onExpire?.({
				emitter: r.spec.id,
				count: r.expired - i
			}), r.exited > a && r.spec.events.includes("exit") && this.onExit?.({
				emitter: r.spec.id,
				count: r.exited - a
			});
		}
		return this.hits.length && this.onHits?.(this.hits.slice()), n;
	}
	statsWith(e) {
		let t = {};
		for (let n of this.sims) {
			let r = {
				alive: n.n,
				emitted: n.emitted,
				dropped: n.dropped,
				expired: n.expired,
				ms: Math.round(n.ms * 100) / 100
			};
			if (n.exited && (r.exited = n.exited), n.spec.publish > 0) {
				let t = n.spec.flock?.seek || n.spec.flock?.flee || n.spec.from, i = t ? e(t) : null;
				i && (r.near = n.near(i.x, i.z, n.spec.publish));
			}
			t[n.spec.id] = r;
		}
		return t;
	}
	dispose() {
		this.slots.clear(), this.sims = [], this.orderCounts.clear();
	}
}, yc = class extends vc {
	constructor(...e) {
		super(...e), this.grid = new pe(2), this.fixed = new pe(2), this.fixedSig = "", this.pair = new t(this.grid, this.fixed), this.ground = () => 0, this.staticBoxes = [], this.needsBoxes = !1, this.poseOf = null;
	}
	set(e, t) {
		this.unit = e.unit, this.ground = mc(e), this.fixedSig = "", this.fixed.clear(), this.needsBoxes = e.emitters.some((e) => e.mask.length > 0 || (e.flock?.avoid.length ?? 0) > 0), this.staticBoxes = this.needsBoxes ? xc(e) : [], this.mountSpecs(e.emitters, () => this.world(t));
	}
	applyOrders(e, t) {
		return this.ordersWith(e, () => this.world(t));
	}
	world(e) {
		return {
			boxes: this.pair,
			emitter: (e) => this.sim(e),
			ground: (e, t) => this.ground(e, t),
			pose: (t) => {
				if (this.poseOf) return this.poseOf(t);
				let n = e.instances.get(t);
				return !n || !n.visible ? null : {
					x: n.t.x,
					y: n.t.y,
					z: n.t.z,
					ry: n.t.ry
				};
			}
		};
	}
	rebuildGrid(e) {
		this.grid.clear();
		for (let e of this.staticBoxes) this.grid.add(e);
		let t = e.monde;
		for (let n of e.instances.values()) {
			if (!n.visible || n.placement.sensor) continue;
			let e = n.t, r = g(n.model, [
				e.x,
				e.y,
				e.z
			], [
				e.rx,
				e.ry,
				e.rz
			], [
				e.sx,
				e.sy,
				e.sz
			]);
			if (!r.length) continue;
			let i = fe(r);
			this.grid.add({
				name: n.name,
				tags: bc(t, n.name, n.model.name),
				lo: i.lo,
				hi: i.hi
			});
		}
	}
	setFixed(e, t) {
		if (e !== this.fixedSig) {
			this.fixedSig = e, this.fixed.clear();
			for (let e of t) this.fixed.add(e);
		}
	}
	step(e, t) {
		return this.sims.length ? (this.needsBoxes && this.rebuildGrid(t), this.stepWith(e, this.world(t))) : !1;
	}
	stats(e) {
		return this.statsWith((t) => this.poseOf?.(t) ?? e.instances.get(t)?.t ?? null);
	}
};
function bc(e, t, n) {
	let r = n.split("~")[0], i = e && Object.prototype.hasOwnProperty.call(e.prefabs, r) ? e.prefabs[r] : null, a = [r, ...i?.tags ?? []];
	return t ? a.unshift(t) : a.push("decor"), i?.famille && a.push(i.famille), a;
}
function xc(e) {
	let t = [];
	for (let n of e.place) {
		if (n.name || n.hidden) continue;
		let r = e.models.get(n.model);
		if (!r) continue;
		let i = g(r, n.at, n.rot, n.scale);
		if (!i.length) continue;
		let a = fe(i);
		if (t.push({
			name: "",
			tags: bc(e, "", n.model),
			lo: a.lo,
			hi: a.hi
		}), t.length >= 4e3) break;
	}
	return t;
}
function Sc(e, t, n, r, i, a, o) {
	let s = Math.cos(i), c = Math.sin(i), l = Math.cos(a), u = Math.sin(a);
	e[0] = s * o, e[1] = 0, e[2] = -c * o, e[3] = 0, e[4] = c * u * o, e[5] = l * o, e[6] = s * u * o, e[7] = 0, e[8] = c * l * o, e[9] = -u * o, e[10] = s * l * o, e[11] = 0, e[12] = t, e[13] = n, e[14] = r, e[15] = 1;
}
// src/shared/sim/particle-set.ts
function Cc(e) {
	return JSON.stringify([e.max, e.seed]);
}
var wc = class {
	constructor() {
		this.systems = [], this.byId = /* @__PURE__ */ new Map(), this.orders = /* @__PURE__ */ new Map(), this.vent = [
			0,
			0,
			0
		], this.unit = 1, this.now = 0, this.poseOf = null, this.trailed = /* @__PURE__ */ new Set();
	}
	get active() {
		for (let e of this.systems) if (e.alive(this.now)) return !0;
		return !1;
	}
	set(e) {
		this.unit = e.unit, this.vent = e.vent;
		let t = /* @__PURE__ */ new Map();
		for (let n of e.particles) {
			let e = this.byId.get(n.id);
			e && Cc(e.spec) === Cc(n) ? (Object.assign(e.spec, n), t.set(n.id, e)) : t.set(n.id, new je(n));
		}
		this.byId = t, this.systems = [...t.values()];
		for (let e of [...this.orders.keys()]) t.has(e) || this.orders.delete(e);
	}
	get(e) {
		return this.byId.get(e);
	}
	source(e) {
		let t = e.from ? this.poseOf?.(e.from) : null, [n, r, i] = e.offset;
		if (t) {
			let e = Math.cos(t.ry), a = Math.sin(t.ry);
			return {
				at: [
					t.x + n * e + i * a,
					t.y + r,
					t.z - n * a + i * e
				],
				yaw: t.ry
			};
		}
		return {
			at: [
				e.at[0] + n,
				e.at[1] + r,
				e.at[2] + i
			],
			yaw: 0
		};
	}
	applyOrders(e) {
		if (!e || typeof e != "object") return !1;
		let t = !1;
		for (let [n, r] of Object.entries(e)) {
			let e = this.byId.get(n);
			if (!e || !r || typeof r != "object") continue;
			let i = typeof r.n == "number" ? r.n : 0, a = this.orders.get(n);
			if (this.orders.set(n, i), a === void 0 || i <= a) continue;
			let o = ke(r, this.unit), s = this.source(e.spec);
			for (let t = 0; t < Math.min(8, i - a); t++) this.burst(e, o.at ?? s.at, o, o.at ? 0 : s.yaw);
			t = !0;
		}
		return t;
	}
	burst(e, t, n = {}, r = 0) {
		e.burstAt(this.now, t, n, r), e.spec.then && e.pending.push({
			t: this.now + e.spec.life[1] * .6,
			at: [...t],
			scale: n.scale ?? 1
		});
	}
	impact(e, t) {
		let n = this.byId.get(e);
		n && this.burst(n, [
			t.x,
			t.y,
			t.z
		]);
	}
	trail(e, t, n) {
		let r = this.byId.get(e);
		if (!r || !t.n) return;
		let i = (r.spec.rate > 0 ? r.spec.rate : 30) * n;
		for (let e = 0; e < t.n; e++) {
			let n = Math.floor(i);
			Math.random() < i - n && n++, n > 0 && r.spawn(n, this.now, [
				t.px[e],
				t.py[e],
				t.pz[e]
			], t.heading(e), 1, 0, [
				t.vx[e] * .2,
				t.vy[e] * .2,
				t.vz[e] * .2
			]);
		}
	}
	step(e) {
		this.now += e;
		for (let t of this.systems) {
			let n = t.spec;
			if (n.rate > 0 && !this.trailed.has(n.id)) {
				let r = this.source(n);
				n.mode === "nappe" && !t.filled && t.prefill(t.steady(), this.now, r.at, r.yaw), t.continuous(e, this.now, r.at, r.yaw);
			}
			if (t.pending.length) {
				let e = t.pending.filter((e) => e.t <= this.now);
				if (e.length) {
					t.pending = t.pending.filter((e) => e.t > this.now);
					let r = this.byId.get(n.then);
					if (r && r !== t) for (let t of e) r.burstAt(this.now, t.at, { scale: t.scale });
				}
			}
		}
	}
	lights() {
		let e = [];
		for (let t of this.systems) {
			let n = t.spec.light;
			if (!n) continue;
			let r, i;
			if (t.spec.rate > 0) r = 0, i = this.source(t.spec).at;
			else {
				let e = this.now - t.lastBurst, n = Math.max(.05, t.spec.life[1]);
				if (e > n) continue;
				r = e / n, i = t.lastBurstAt;
			}
			let a = n.intensity[0] + (n.intensity[1] - n.intensity[0]) * r;
			if (!(a <= .01) && (e.push({
				color: n.color,
				intensity: a,
				radius: n.radius,
				at: i
			}), e.length >= 4)) break;
		}
		return e;
	}
	dispose() {
		this.systems = [], this.byId.clear(), this.orders.clear();
	}
}, Tc = null;
function Ec() {
	try {
		return typeof WebAssembly == "object" && WebAssembly.validate(new Uint8Array([
			0,
			97,
			115,
			109,
			1,
			0,
			0,
			0,
			1,
			5,
			1,
			96,
			0,
			1,
			123,
			3,
			2,
			1,
			0,
			10,
			10,
			1,
			8,
			0,
			65,
			0,
			253,
			15,
			253,
			98,
			11
		]));
	} catch {
		return !1;
	}
}
function Dc() {
	let e = async (e) => {
		let t = e.default ?? e;
		return await t.init(), t;
	};
	return Tc ??= Ec() ? import("./rapier-CjqJnS_c.js").then(e).catch(() => import("./rapier-BeAcGo0E.js").then(e)) : import("./rapier-BeAcGo0E.js").then(e);
}
function Oc(e, t, n) {
	let r = Math.cos(e / 2), i = Math.cos(t / 2), a = Math.cos(n / 2), o = Math.sin(e / 2), s = Math.sin(t / 2), c = Math.sin(n / 2);
	return {
		x: o * i * a + r * s * c,
		y: r * s * a - o * i * c,
		z: r * i * c + o * s * a,
		w: r * i * a - o * s * c
	};
}
function kc(e) {
	let { x: t, y: n, z: r, w: i } = e, a = 1 - 2 * (n * n + r * r), o = 2 * (t * n - r * i), s = 2 * (t * r + n * i), c = 1 - 2 * (t * t + r * r), l = 2 * (n * r - t * i), u = 2 * (n * r + t * i), d = 1 - 2 * (t * t + n * n), f = Math.asin(Math.max(-1, Math.min(1, s)));
	return Math.abs(s) < .9999999 ? [
		Math.atan2(-l, d),
		f,
		Math.atan2(-o, a)
	] : [
		Math.atan2(u, c),
		f,
		0
	];
}
function Ac(e) {
	let [t, n, r] = e, i = t[0], a = t[1], o = t[2], s = n[0], c = n[1], l = n[2], u = r[0], d = r[1], f = r[2], p = i + c + f;
	if (p > 0) {
		let e = .5 / Math.sqrt(p + 1);
		return {
			w: .25 / e,
			x: (l - d) * e,
			y: (u - o) * e,
			z: (a - s) * e
		};
	}
	if (i > c && i > f) {
		let e = 2 * Math.sqrt(1 + i - c - f);
		return {
			w: (l - d) / e,
			x: .25 * e,
			y: (s + a) / e,
			z: (u + o) / e
		};
	}
	if (c > f) {
		let e = 2 * Math.sqrt(1 + c - i - f);
		return {
			w: (u - o) / e,
			x: (s + a) / e,
			y: .25 * e,
			z: (d + l) / e
		};
	}
	let m = 2 * Math.sqrt(1 + f - i - c);
	return {
		w: (a - s) / m,
		x: (u + o) / m,
		y: (d + l) / m,
		z: .25 * m
	};
}
function jc(e, t) {
	let { x: n, y: r, z: i, w: a } = e, o = a * t[0] + r * t[2] - i * t[1], s = a * t[1] + i * t[0] - n * t[2], c = a * t[2] + n * t[1] - r * t[0], l = -n * t[0] - r * t[1] - i * t[2];
	return [
		o * a + l * -n + s * -i - c * -r,
		s * a + l * -r + c * -n - o * -i,
		c * a + l * -i + o * -r - s * -n
	];
}
var Mc = (e) => ({
	x: -e.x,
	y: -e.y,
	z: -e.z,
	w: e.w
}), Nc = {
	kind: "kinematic",
	mass: 0,
	density: 500,
	friction: .6,
	restitution: .1,
	damping: 0,
	angularDamping: 0,
	gravity: 1,
	ccd: !1,
	lockRot: [
		!1,
		!1,
		!1
	],
	lockPos: [
		!1,
		!1,
		!1
	],
	shape: "auto",
	vel: [
		0,
		0,
		0
	],
	sleep: !0
}, Pc = class {
	constructor(e, t) {
		this.bodies = /* @__PURE__ */ new Map(), this.byCollider = /* @__PURE__ */ new Map(), this.labelOf = /* @__PURE__ */ new Map(), this.acc = 0, this.time = 0, this.fresh = /* @__PURE__ */ new Map(), this.firstOrders = !0, this.restSent = !1, this.everAwake = !1, this.contacts = [], this.rested = null, this.issues = [], this.R = e, this.stepDt = t.step, this.contactMin = t.contactMin, this.world = new e.World({
			x: t.gravity[0],
			y: t.gravity[1],
			z: t.gravity[2]
		}), this.world.timestep = this.stepDt, this.queue = new e.EventQueue(!0);
	}
	readPose(e) {
		return null;
	}
	writePose(e, t, n) {}
	beforeStep(e) {}
	addPlaneGround(e = 0) {
		let t = this.world.createRigidBody(this.R.RigidBodyDesc.fixed().setTranslation(0, e - .5, 0)), n = this.world.createCollider(this.R.ColliderDesc.cuboid(2e3, .5, 2e3).setFriction(.8), t);
		this.byCollider.set(n.handle, null);
	}
	colliderDesc(e) {
		let t = this.R;
		return (e.kind === "mesh" && e.pts && e.idx ? t.ColliderDesc.trimesh(e.pts, e.idx, t.TriMeshFlags.FIX_INTERNAL_EDGES | t.TriMeshFlags.MERGE_DUPLICATE_VERTICES) : e.kind === "hull" && e.pts ? t.ColliderDesc.convexHull(e.pts) ?? t.ColliderDesc.cuboid(e.h[0], e.h[1], e.h[2]) : e.kind === "ball" ? t.ColliderDesc.ball(Math.max(e.h[0], e.h[1], e.h[2])) : e.kind === "cyl" ? t.ColliderDesc.cylinder(e.h[1], Math.max(e.h[0], e.h[2])) : e.kind === "capsule" ? t.ColliderDesc.capsule(Math.max(.001, e.h[1] - Math.max(e.h[0], e.h[2])), Math.max(e.h[0], e.h[2])) : t.ColliderDesc.cuboid(e.h[0], e.h[1], e.h[2])).setTranslation(e.c[0], e.c[1], e.c[2]).setRotation(e.q);
	}
	addFixed(e, t = null, n = null, r = .7) {
		let i = this.R.RigidBodyDesc.fixed();
		t && i.setTranslation(t.x, t.y, t.z).setRotation(t.q);
		let a = this.world.createRigidBody(i), o = [];
		for (let t of e) {
			let e = this.world.createCollider(this.colliderDesc(t).setFriction(r), a);
			this.byCollider.set(e.handle, null), n && this.labelOf.set(e.handle, n), o.push(e.handle);
		}
		return o;
	}
	addBody(e, t, n, r, i) {
		let a = this.R;
		if (!r.length) return null;
		let o = t?.kind === "dynamic" ? a.RigidBodyDesc.dynamic().setLinearDamping(t.damping).setAngularDamping(t.angularDamping).setGravityScale(t.gravity).setCcdEnabled(t.ccd).setCanSleep(t.sleep).setLinvel(t.vel[0], t.vel[1], t.vel[2]).enabledRotations(!t.lockRot[0], !t.lockRot[1], !t.lockRot[2]).enabledTranslations(!t.lockPos[0], !t.lockPos[1], !t.lockPos[2]) : t?.kind === "static" ? a.RigidBodyDesc.fixed() : a.RigidBodyDesc.kinematicPositionBased();
		o.setTranslation(n.x, n.y, n.z).setRotation(n.q);
		let s = this.world.createRigidBody(o), c = t ?? Nc, l = {
			name: e,
			spec: t,
			body: s,
			tags: i,
			impulseN: NaN,
			setN: NaN,
			order: null,
			wasAwake: !1,
			fixed: t?.kind === "static"
		}, u = r.map((e) => Math.max(1e-6, e.kind === "ball" ? 4 / 3 * Math.PI * Math.max(...e.h) ** 3 : 8 * e.h[0] * e.h[1] * e.h[2])), d = u.reduce((e, t) => e + t, 0);
		return r.forEach((e, t) => {
			let n = this.colliderDesc(e).setFriction(c.friction).setRestitution(c.restitution);
			c.kind === "dynamic" && (c.mass > 0 ? n.setMass(c.mass * u[t] / d) : n.setDensity(c.density), n.setActiveEvents(a.ActiveEvents.COLLISION_EVENTS | a.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(this.contactMin / this.stepDt));
			let r = this.world.createCollider(n, s);
			this.byCollider.set(r.handle, l);
		}), this.bodies.set(e, l), l;
	}
	addJoint(e) {
		let t = this.R, n = this.bodies.get(e.a);
		if (!n) {
			this.issues.push(`liaison : corps « ${e.a} » introuvable`);
			return;
		}
		let r = e.b ? this.bodies.get(e.b) : null;
		if (e.b && !r) {
			this.issues.push(`liaison : corps « ${e.b} » introuvable`);
			return;
		}
		let i = n.body, a = r?.body ?? this.world.createRigidBody(t.RigidBodyDesc.fixed()), o = i.translation(), s = i.rotation(), c = a.translation(), l = a.rotation(), u = e.at ?? [
			o.x,
			o.y,
			o.z
		], d = (e, t, n) => {
			let r = jc(Mc(t), [
				n[0] - e.x,
				n[1] - e.y,
				n[2] - e.z
			]);
			return {
				x: r[0],
				y: r[1],
				z: r[2]
			};
		}, f = d(o, s, u), p = d(c, l, u), m = jc(Mc(s), e.axis), h = {
			x: m[0],
			y: m[1],
			z: m[2]
		}, g, _ = () => {
			let e = r ? [
				c.x,
				c.y,
				c.z
			] : u;
			return Math.hypot(o.x - e[0], o.y - e[1], o.z - e[2]);
		}, v = {
			x: 0,
			y: 0,
			z: 0
		}, y = r ? {
			x: 0,
			y: 0,
			z: 0
		} : d(c, l, u);
		switch (e.kind) {
			case "hinge":
				g = t.JointData.revolute(f, p, h);
				break;
			case "ball":
				g = t.JointData.spherical(f, p);
				break;
			case "fixed":
				g = t.JointData.fixed(f, {
					x: 0,
					y: 0,
					z: 0,
					w: 1
				}, p, Fc(Mc(l), s));
				break;
			case "slider":
				g = t.JointData.prismatic(f, p, h);
				break;
			case "spring":
				g = t.JointData.spring(e.length >= 0 ? e.length : _(), e.stiffness, e.damping, v, y);
				break;
			case "rope": g = t.JointData.rope(e.length >= 0 ? e.length : _(), v, y);
		}
		let b = this.world.createImpulseJoint(g, i, a, !0);
		b.setContactsEnabled(e.collide);
		let x = e.kind === "hinge" ? Math.PI / 180 : 1, S = b;
		e.limits && S.setLimits && S.setLimits(e.limits[0] * x, e.limits[1] * x), e.motor && S.configureMotorVelocity && S.configureMotorVelocity(e.motor.speed * x, e.motor.force);
	}
	applyOrders(e) {
		if (!e || typeof e != "object") return;
		let t = this.firstOrders;
		this.firstOrders = !1;
		let n = (e) => typeof e == "number" && Number.isFinite(e) ? e : void 0, r = (e) => Array.isArray(e) && e.length >= 3 && e.slice(0, 3).every((e) => typeof e == "number" && Number.isFinite(e)) ? [
			e[0],
			e[1],
			e[2]
		] : void 0;
		for (let [i, a] of Object.entries(e)) {
			let e = this.bodies.get(i);
			if (!e || !a || typeof a != "object") continue;
			let o = a, s = e.body, c = e.spec?.kind === "dynamic", l = {
				vx: n(o.vx),
				vy: n(o.vy),
				vz: n(o.vz),
				fx: n(o.fx),
				fy: n(o.fy),
				fz: n(o.fz),
				torque: r(o.torque),
				spin: r(o.spin)
			};
			e.order = Object.values(l).some((e) => e !== void 0) ? l : null, (e.order || o.wake === !0) && s.wakeUp();
			let u = o.set && typeof o.set == "object" ? o.set : null;
			if (u) {
				let r = n(u.n) ?? 0;
				if (!t && r > (Number.isNaN(e.setN) ? 0 : e.setN)) {
					let e = s.translation();
					if (s.setTranslation({
						x: n(u.x) ?? e.x,
						y: n(u.y) ?? e.y,
						z: n(u.z) ?? e.z
					}, !0), u.rx !== void 0 || u.ry !== void 0 || u.rz !== void 0) {
						let [e, t, r] = kc(s.rotation()), i = Math.PI / 180;
						s.setRotation(Oc(n(u.rx) === void 0 ? e : n(u.rx) * i, n(u.ry) === void 0 ? t : n(u.ry) * i, n(u.rz) === void 0 ? r : n(u.rz) * i), !0);
					}
					c && (s.setLinvel({
						x: n(u.vx) ?? 0,
						y: n(u.vy) ?? 0,
						z: n(u.vz) ?? 0
					}, !0), s.setAngvel({
						x: 0,
						y: 0,
						z: 0
					}, !0)), this.restSent = !1;
				}
				e.setN = r;
			}
			let d = o.impulse && typeof o.impulse == "object" ? o.impulse : null;
			if (d) {
				let i = n(d.n) ?? 0;
				if (!t && i > (Number.isNaN(e.impulseN) ? 0 : e.impulseN) && c) {
					let e = [
						n(d.x) ?? 0,
						n(d.y) ?? 0,
						n(d.z) ?? 0
					], t = r(d.toward);
					if (t) {
						let r = s.translation(), i = [
							t[0] - r.x,
							t[1] - r.y,
							t[2] - r.z
						], a = Math.hypot(i[0], i[1], i[2]) || 1, o = n(d.power) ?? 1;
						e = [
							i[0] / a * o,
							i[1] / a * o,
							i[2] / a * o
						];
					}
					let i = r(d.at);
					i ? s.applyImpulseAtPoint({
						x: e[0],
						y: e[1],
						z: e[2]
					}, {
						x: i[0],
						y: i[1],
						z: i[2]
					}, !0) : s.applyImpulse({
						x: e[0],
						y: e[1],
						z: e[2]
					}, !0), this.restSent = !1;
				}
				e.impulseN = i;
			}
		}
	}
	grab(e, t = !1) {
		let n = this.bodies.get(e);
		return !n || n.spec?.kind !== "dynamic" && !(t && n.fixed) ? !1 : (n.body.setBodyType(this.R.RigidBodyType.KinematicPositionBased, !0), !0);
	}
	release(e, t, n) {
		let r = this.bodies.get(e);
		r && (r.fixed ? (n && (r.body.setTranslation({
			x: n.x,
			y: n.y,
			z: n.z
		}, !0), r.body.setRotation(n.q, !0)), r.body.setBodyType(this.R.RigidBodyType.Fixed, !0)) : r.spec?.kind === "dynamic" && (r.body.setBodyType(this.R.RigidBodyType.Dynamic, !0), t && r.body.setLinvel({
			x: t[0],
			y: t[1],
			z: t[2]
		}, !0), this.restSent = !1));
	}
	push(e, t, n) {
		let r = this.bodies.get(e);
		r && r.spec?.kind === "dynamic" && r.body.bodyType() === this.R.RigidBodyType.Dynamic && (r.body.applyImpulseAtPoint({
			x: t[0],
			y: t[1],
			z: t[2]
		}, {
			x: n[0],
			y: n[1],
			z: n[2]
		}, !0), this.restSent = !1);
	}
	hits(e, t) {
		for (let n of e) {
			let e = n.dir ? t(n.emitter) : 0;
			e > 0 && this.push(n.target, [
				n.dir[0] * e,
				n.dir[1] * e,
				n.dir[2] * e
			], [
				n.x,
				n.y,
				n.z
			]);
		}
	}
	isBody(e) {
		return this.bodies.get(e)?.spec?.kind === "dynamic";
	}
	step(e) {
		let t = this.R.RigidBodyType;
		for (let e of this.bodies.values()) {
			let n = e.body.bodyType();
			if (n === t.Dynamic || n === t.Fixed) continue;
			let r = this.readPose(e.name);
			if (!r) continue;
			let i = e.body.translation();
			(i.x !== r.x || i.y !== r.y || i.z !== r.z) && e.body.setNextKinematicTranslation({
				x: r.x,
				y: r.y,
				z: r.z
			}), e.body.setNextKinematicRotation(r.q);
		}
		this.acc = Math.min(this.acc + Math.max(0, e), this.stepDt * 4);
		let n = 0;
		for (; this.acc >= this.stepDt;) {
			this.acc -= this.stepDt;
			for (let e of this.bodies.values()) {
				let t = e.order;
				if (!t || e.spec?.kind !== "dynamic") continue;
				let n = e.body;
				if (t.vx !== void 0 || t.vy !== void 0 || t.vz !== void 0) {
					let e = n.linvel();
					n.setLinvel({
						x: t.vx ?? e.x,
						y: t.vy ?? e.y,
						z: t.vz ?? e.z
					}, !0);
				}
				n.resetForces(!1), n.resetTorques(!1), (t.fx !== void 0 || t.fy !== void 0 || t.fz !== void 0) && n.addForce({
					x: t.fx ?? 0,
					y: t.fy ?? 0,
					z: t.fz ?? 0
				}, !0), t.torque && n.addTorque({
					x: t.torque[0],
					y: t.torque[1],
					z: t.torque[2]
				}, !0), t.spin && n.setAngvel({
					x: t.spin[0] * Math.PI / 180,
					y: t.spin[1] * Math.PI / 180,
					z: t.spin[2] * Math.PI / 180
				}, !0);
			}
			this.beforeStep(this.stepDt), this.world.step(this.queue), this.time += this.stepDt, n++, this.drainContacts();
		}
		let r = [];
		if (!n) return r;
		let i = 0, a = 0;
		for (let e of this.bodies.values()) {
			if (e.spec?.kind !== "dynamic") continue;
			a++;
			let t = e.body, n = t.isSleeping();
			n || i++, (!n || e.wasAwake) && (e.wasAwake = !n, this.writePose(e.name, t.translation(), t.rotation()), r.push(e.name));
		}
		return i ? (this.everAwake = !0, this.restSent = !1) : a && this.everAwake && !this.restSent && (this.restSent = !0, this.rested = this.state().bodies), r;
	}
	drainContacts() {
		let e = this.time, t = (e, t) => e < t ? `${e}|${t}` : `${t}|${e}`;
		this.queue.drainCollisionEvents((n, r, i) => {
			i ? this.fresh.set(t(n, r), e) : this.fresh.delete(t(n, r));
		}), this.queue.drainContactForceEvents((n) => {
			let r = n.collider1(), i = n.collider2(), a = t(r, i), o = this.fresh.get(a);
			if (o === void 0 || e - o > this.stepDt * 3) return;
			let s = n.totalForceMagnitude() * this.stepDt;
			if (s < this.contactMin || this.contacts.length >= 32) return;
			this.fresh.delete(a);
			let c = this.byCollider.get(r) ?? null, l = this.byCollider.get(i) ?? null, u = c?.body.translation(), d = l?.body.translation(), f = u && d ? {
				x: (u.x + d.x) / 2,
				y: (u.y + d.y) / 2,
				z: (u.z + d.z) / 2
			} : u ?? d ?? {
				x: 0,
				y: 0,
				z: 0
			}, p = this.labelOf.get(r), m = this.labelOf.get(i);
			this.contacts.push({
				a: c?.name ?? p?.name ?? "",
				b: l?.name ?? m?.name ?? "",
				tagsA: c?.tags ?? p?.tags ?? ["decor"],
				tagsB: l?.tags ?? m?.tags ?? ["decor"],
				impulse: +s.toFixed(3),
				x: +f.x.toFixed(3),
				y: +f.y.toFixed(3),
				z: +f.z.toFixed(3)
			});
		}), this.fresh.size > 4096 && this.fresh.clear();
	}
	get active() {
		for (let e of this.bodies.values()) if (e.spec?.kind === "dynamic" && !e.body.isSleeping()) return !0;
		return !1;
	}
	state() {
		let e = {}, t = 0;
		for (let n of this.bodies.values()) {
			if (n.spec?.kind !== "dynamic") continue;
			let r = n.body, i = r.translation(), a = r.linvel(), [o, s, c] = kc(r.rotation()), l = (e) => +e.toFixed(3), u = (e) => +(e * 180 / Math.PI).toFixed(1), d = !r.isSleeping();
			d && t++, e[n.name] = {
				x: l(i.x),
				y: l(i.y),
				z: l(i.z),
				rx: u(o),
				ry: u(s),
				rz: u(c),
				vx: l(a.x),
				vy: l(a.y),
				vz: l(a.z),
				awake: d
			};
		}
		return {
			time: +this.time.toFixed(3),
			count: Object.keys(e).length,
			awake: t,
			bodies: e
		};
	}
	dispose() {
		this.queue.free(), this.world.free(), this.bodies.clear(), this.byCollider.clear(), this.labelOf.clear();
	}
};
function Fc(e, t) {
	return {
		x: e.w * t.x + e.x * t.w + e.y * t.z - e.z * t.y,
		y: e.w * t.y - e.x * t.z + e.y * t.w + e.z * t.x,
		z: e.w * t.z + e.x * t.y - e.y * t.x + e.z * t.w,
		w: e.w * t.w - e.x * t.x - e.y * t.y - e.z * t.z
	};
}
// src/shared/sim/rigid.ts
function Ic(e, t, n) {
	let r = (e.collider === "none" ? [] : e.collider ? e.collider.map((e) => ({
		box: e,
		kind: e.round ?? "box"
	})) : e.gen ? g(e, [
		0,
		0,
		0
	], [
		0,
		0,
		0
	], [
		1,
		1,
		1
	]).map((e) => ({
		box: e,
		kind: "box"
	})) : p(e).map(({ box: t, part: n }) => ({
		box: t,
		kind: e.parts[n].shape?.kind ?? "box"
	}))).map(({ box: e, kind: n }) => ({
		kind: n,
		box: {
			c: [
				e.c[0] * t[0],
				e.c[1] * t[1],
				e.c[2] * t[2]
			],
			ax: e.ax,
			h: e.h.map((n, r) => n * Math.hypot(e.ax[r][0] * t[0], e.ax[r][1] * t[1], e.ax[r][2] * t[2]))
		}
	}));
	if (!r.length) return [];
	let i = () => {
		let e = [
			Infinity,
			Infinity,
			Infinity
		], t = [
			-Infinity,
			-Infinity,
			-Infinity
		];
		for (let { box: n } of r) for (let r = 0; r < 3; r++) {
			let i = Math.abs(n.ax[0][r]) * n.h[0] + Math.abs(n.ax[1][r]) * n.h[1] + Math.abs(n.ax[2][r]) * n.h[2];
			e[r] = Math.min(e[r], n.c[r] - i), t[r] = Math.max(t[r], n.c[r] + i);
		}
		return {
			kind: "box",
			c: [
				(e[0] + t[0]) / 2,
				(e[1] + t[1]) / 2,
				(e[2] + t[2]) / 2
			],
			q: {
				x: 0,
				y: 0,
				z: 0,
				w: 1
			},
			h: [
				(t[0] - e[0]) / 2,
				(t[1] - e[1]) / 2,
				(t[2] - e[2]) / 2
			]
		};
	};
	return n.shape === "boite" || r.length > 24 ? [i()] : n.shape === "sphere" || n.shape === "capsule" || n.shape === "cylindre" ? [{
		...i(),
		kind: n.shape === "sphere" ? "ball" : n.shape === "cylindre" ? "cyl" : "capsule"
	}] : r.filter(({ box: e }) => e.h[0] + e.h[1] + e.h[2] > 1e-4).map(({ box: e, kind: t }) => {
		let n = Ac(e.ax), r = e.h.map((e) => Math.max(.005, e));
		return {
			kind: t === "sphere" ? "ball" : t === "cylinder" || t === "cone" ? "cyl" : t === "capsule" ? "capsule" : "box",
			c: e.c,
			q: n,
			h: r
		};
	});
}
var Lc = class extends Pc {
	constructor(e, t, n) {
		super(e, t.physics), this.monde = t, this.driver = n, this.infiniTiles = /* @__PURE__ */ new Map(), this.infiniHandles = /* @__PURE__ */ new Map();
		let r = t.physics;
		r.ground && !t.infini?.relief && this.addPlaneGround(0);
		for (let e of t.place) {
			if (e.name || e.hidden || e.sensor) continue;
			let n = t.models.get(e.model);
			if (!n) continue;
			let r = g(n, e.at, e.rot, e.scale);
			r.length && this.addFixed(r.slice(0, 24).map((e) => ({
				kind: e.round === "sphere" ? "ball" : "box",
				c: e.c,
				q: Ac(e.ax),
				h: e.h
			})));
		}
		for (let e of n.instances.values()) this.addInstance(e.name);
		for (let e of r.joints) this.addJoint(e);
		if (r.paused) for (let e of this.bodies.values()) e.spec?.kind === "dynamic" && e.body.sleep();
	}
	addInstance(e) {
		let t = this.driver.instances.get(e);
		if (!t || t.placement.sensor || t.placement.hidden) return;
		let n = t.placement.body ?? null, r = t.t, i = Ic(t.model, [
			r.sx,
			r.sy,
			r.sz
		], n ?? Nc), a = [...t.placement.tags ?? [], t.placement.model.split("~")[0]];
		this.addBody(e, n, {
			x: r.x,
			y: r.y,
			z: r.z,
			q: Oc(r.rx, r.ry, r.rz)
		}, i, a);
	}
	readPose(e) {
		let t = this.driver.instances.get(e)?.t;
		return t ? {
			x: t.x,
			y: t.y,
			z: t.z,
			q: Oc(t.rx, t.ry, t.rz)
		} : null;
	}
	writePose(e, t, n) {
		let r = this.driver.instances.get(e);
		if (!r) return;
		let [i, a, o] = kc(n);
		Object.assign(r.t, {
			x: t.x,
			y: t.y,
			z: t.z,
			rx: i,
			ry: a,
			rz: o
		}), r.transformDirty = !0;
	}
	syncInfini(e) {
		let t = e.spec;
		if (!t) return;
		let n = this.R, r = pc(e, 1), i = new Set(r.map((e) => e.key));
		for (let [t, n] of this.infiniTiles) if (!i.has(t) || e.tiles.get(t) !== n.userData?.tile) {
			this.world.removeRigidBody(n), this.infiniTiles.delete(t);
			for (let e of this.infiniHandles.get(t) ?? []) this.byCollider.delete(e), this.labelOf.delete(e);
			this.infiniHandles.delete(t);
		}
		for (let e of r) {
			if (this.infiniTiles.has(e.key)) continue;
			let r = t.tile, i = this.world.createRigidBody(n.RigidBodyDesc.fixed().setTranslation((e.cx + .5) * r, 0, (e.cz + .5) * r));
			i.userData = { tile: e };
			let a = [];
			if (this.infiniHandles.set(e.key, a), t.relief) {
				let o = /* @__PURE__ */ new Float32Array(289);
				for (let n = 0; n <= 16; n++) for (let i = 0; i <= 16; i++) o[n * 17 + i] = Oe(t, e.cx * r + n / 16 * r, e.cz * r + i / 16 * r);
				let s = this.world.createCollider(n.ColliderDesc.heightfield(16, 16, o, {
					x: r,
					y: 1,
					z: r
				}).setFriction(.8), i);
				this.byCollider.set(s.handle, null), a.push(s.handle);
			}
			for (let t of fc(this.monde, e)) for (let n of t.boxes.slice(0, 4)) {
				let o = this.colliderDesc({
					kind: n.round === "sphere" ? "ball" : "box",
					c: [
						n.c[0] - (e.cx + .5) * r,
						n.c[1],
						n.c[2] - (e.cz + .5) * r
					],
					q: Ac(n.ax),
					h: n.h
				}), s = this.world.createCollider(o.setFriction(.7), i);
				this.byCollider.set(s.handle, null), this.labelOf.set(s.handle, {
					name: t.name,
					tags: t.tags
				}), a.push(s.handle);
			}
			this.infiniTiles.set(e.key, i);
		}
	}
}, Rc = (e) => typeof e == "number" && Number.isFinite(e), zc = (e) => !!e && typeof e == "object" && !Array.isArray(e), Bc = (e, t) => Array.isArray(e) && e.length >= 3 && e.slice(0, 3).every(Rc) ? [
	e[0] * t,
	e[1] * t,
	e[2] * t
] : null, Vc = (e) => Array.isArray(e) ? e.filter((e) => typeof e == "string" && e.length > 0).slice(0, 16) : typeof e == "string" && e ? [e] : [], Hc = (e) => Math.round(e * 1e3) / 1e3 + 0;
function Uc(e, t) {
	if (!zc(e)) return null;
	let n = {
		mask: Vc(e.mask),
		ignore: Vc(e.ignore),
		live: e.live === !0
	};
	if (zc(e.ray)) {
		let r = Bc(e.ray.from, t), i = Bc(e.ray.dir, 1);
		if (r && i) {
			let a = Math.hypot(i[0], i[1], i[2]);
			a > 1e-9 && (n.ray = {
				from: r,
				dir: [
					i[0] / a,
					i[1] / a,
					i[2] / a
				],
				max: Rc(e.ray.max) ? Math.max(0, e.ray.max * t) : 100
			});
		}
	}
	if (zc(e.sphere)) {
		let r = Bc(e.sphere.at, t);
		r && Rc(e.sphere.r) && (n.sphere = {
			at: r,
			r: Math.max(0, e.sphere.r * t)
		});
	}
	if (zc(e.box)) {
		let r = Bc(e.box.lo, t), i = Bc(e.box.hi, t);
		r && i && (n.box = {
			lo: [
				Math.min(r[0], i[0]),
				Math.min(r[1], i[1]),
				Math.min(r[2], i[2])
			],
			hi: [
				Math.max(r[0], i[0]),
				Math.max(r[1], i[1]),
				Math.max(r[2], i[2])
			]
		});
	}
	return n.ray || n.sphere || n.box ? n : null;
}
function Wc(e, t, n, r) {
	let i = n.split("~")[0], a = e && Object.prototype.hasOwnProperty.call(e.prefabs, i) ? e.prefabs[i] : null, o = [
		i,
		...a?.tags ?? [],
		...r ?? []
	];
	return t ? o.unshift(t) : o.push("decor"), a?.famille && o.push(a.famille), o;
}
function Gc(e, t) {
	let n = e.monde, r = [];
	for (let t of e.instances.values()) {
		if (!t.visible) continue;
		let e = t.t, i = g(t.model, [
			e.x,
			e.y,
			e.z
		], [
			e.rx,
			e.ry,
			e.rz
		], [
			e.sx,
			e.sy,
			e.sz
		]);
		if (!i.length) continue;
		let a = fe(i);
		r.push({
			name: t.name,
			model: t.placement.model,
			tags: Wc(n, t.name, t.placement.model, t.placement.tags),
			sensor: t.placement.sensor === !0,
			boxes: i,
			lo: a.lo,
			hi: a.hi
		});
	}
	return t && r.push(...t), r;
}
function Kc(e) {
	let t = [];
	for (let n of e.place) {
		if (n.name || n.hidden) continue;
		let r = e.models.get(n.model);
		if (!r) continue;
		let i = g(r, n.at, n.rot, n.scale);
		if (!i.length) continue;
		let a = fe(i);
		if (t.push({
			name: "",
			model: n.model,
			tags: Wc(e, "", n.model, n.tags),
			sensor: n.sensor === !0,
			boxes: i,
			lo: a.lo,
			hi: a.hi
		}), t.length >= 4e3) break;
	}
	return t;
}
var qc = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
function Jc(e, t, n, r) {
	let i = 0, a = r, o = -1, s = 1, c = [
		n.c[0] - e[0],
		n.c[1] - e[1],
		n.c[2] - e[2]
	];
	for (let e = 0; e < 3; e++) {
		let r = n.ax[e], l = qc(r, c), u = qc(r, t), d = Math.max(n.h[e], 1e-4);
		if (Math.abs(u) > 1e-9) {
			let t = (l + d) / u, n = (l - d) / u;
			if (t > n) {
				let e = t;
				t = n, n = e;
			}
			if (t > i && (i = t, o = e, s = u > 0 ? -1 : 1), n < a && (a = n), i > a) return null;
		} else if (-l - d > 0 || -l + d < 0) return null;
	}
	if (o < 0) return {
		t: 0,
		n: [
			-t[0],
			-t[1],
			-t[2]
		]
	};
	let l = n.ax[o];
	return {
		t: i,
		n: [
			l[0] * s,
			l[1] * s,
			l[2] * s
		]
	};
}
function Yc(e, t) {
	return e.name && t.ignore.includes(e.name) ? !1 : t.mask.length ? e.tags.some((e) => t.mask.includes(e)) || e.sensor && t.mask.includes("sensor") : !e.sensor;
}
function Xc(e, t) {
	return {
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
	};
}
function Zc(e, t, n) {
	if (e.ray) {
		let { from: r, dir: i, max: a } = e.ray, o = null;
		for (let n of t) if (Yc(n, e)) for (let e of n.boxes) {
			let t = Jc(r, i, e, o ? o.t : a);
			t && (!o || t.t < o.t) && (o = {
				...t,
				s: n
			});
		}
		if (i[1] < -1e-6 && (!e.mask.length || e.mask.includes("sol"))) {
			let e = -r[1] / i[1];
			if (e >= 0 && e <= a && (!o || e < o.t)) return {
				n,
				hit: !0,
				instance: "",
				model: "sol",
				tags: ["sol"],
				x: Hc(r[0] + i[0] * e),
				y: 0,
				z: Hc(r[2] + i[2] * e),
				normal: [
					0,
					1,
					0
				],
				dist: Hc(e)
			};
		}
		if (!o) return {
			n,
			hit: !1
		};
		let s = o.t;
		return {
			n,
			hit: !0,
			instance: o.s.name,
			model: o.s.model.split("~")[0],
			tags: o.s.tags,
			x: Hc(r[0] + i[0] * s),
			y: Hc(r[1] + i[1] * s),
			z: Hc(r[2] + i[2] * s),
			normal: o.n.map(Hc),
			dist: Hc(s)
		};
	}
	let r = e.sphere ? Xc([
		e.sphere.at[0] - e.sphere.r,
		e.sphere.at[1] - e.sphere.r,
		e.sphere.at[2] - e.sphere.r
	], [
		e.sphere.at[0] + e.sphere.r,
		e.sphere.at[1] + e.sphere.r,
		e.sphere.at[2] + e.sphere.r
	]) : Xc(e.box.lo, e.box.hi), i = [];
	for (let n of t) {
		if (!Yc(n, e)) continue;
		let t = r.c.map((e, t) => e - r.h[t]), a = r.c.map((e, t) => e + r.h[t]);
		if (!(n.hi[0] < t[0] || n.lo[0] > a[0] || n.hi[1] < t[1] || n.lo[1] > a[1] || n.hi[2] < t[2] || n.lo[2] > a[2]) && n.boxes.some((e) => m(r, e) > 0) && (!e.sphere || n.boxes.some((t) => Qc(e.sphere.at, t) <= e.sphere.r)) && (i.push({
			instance: n.name,
			model: n.model.split("~")[0],
			tags: n.tags
		}), i.length >= 16)) break;
	}
	let a = i[0];
	return a ? {
		n,
		hit: !0,
		instance: a.instance,
		model: a.model,
		tags: a.tags,
		all: i
	} : {
		n,
		hit: !1,
		all: []
	};
}
function Qc(e, t) {
	let n = [
		e[0] - t.c[0],
		e[1] - t.c[1],
		e[2] - t.c[2]
	], r = 0;
	for (let e = 0; e < 3; e++) {
		let i = Math.abs(qc(n, t.ax[e])) - t.h[e];
		i > 0 && (r += i * i);
	}
	return Math.sqrt(r);
}
var $c = class {
	constructor() {
		this.seen = /* @__PURE__ */ new Map(), this.specs = /* @__PURE__ */ new Map(), this.decor = null, this.own = [], this.extraSig = "", this.inside = /* @__PURE__ */ new Map(), this.unit = 1, this.hasSensors = !1;
	}
	set(e) {
		this.unit = e.unit, this.own = Kc(e), this.decor = this.own, this.extraSig = "", this.hasSensors = e.place.some((e) => e.sensor);
		for (let t of [...this.inside.keys()]) e.place.some((e) => e.sensor && e.name === t) || this.inside.delete(t);
	}
	setExtra(e, t) {
		e !== this.extraSig && (this.extraSig = e, this.decor = t.length ? [...this.own, ...t] : this.own);
	}
	get busy() {
		return this.hasSensors || [...this.specs.values()].some((e) => e.live);
	}
	apply(e, t) {
		if (!zc(e)) return null;
		let n = null, r = null;
		for (let [i, a] of Object.entries(e).slice(0, 16)) {
			let e = Uc(a, this.unit);
			if (!e) {
				this.specs.delete(i);
				continue;
			}
			this.specs.set(i, e);
			let o = zc(a) && Rc(a.n) ? a.n : 0, s = this.seen.get(i);
			this.seen.set(i, o), s !== void 0 && o <= s && !e.live || (r ??= Gc(t, this.decor), (n ??= {})[i] = Zc(e, r, o));
		}
		return n;
	}
	step(e) {
		let t = [], n = null;
		if (!this.busy) return {
			results: n,
			events: t
		};
		let r = Gc(e, this.decor);
		for (let [e, t] of this.specs) t.live && ((n ??= {})[e] = Zc(t, r, this.seen.get(e) ?? 0));
		if (this.hasSensors) {
			let e = r.filter((e) => e.name && !e.sensor);
			for (let n of r) {
				if (!n.sensor || !n.name) continue;
				let r = /* @__PURE__ */ new Set();
				for (let t of e) t.hi[0] < n.lo[0] || t.lo[0] > n.hi[0] || t.hi[1] < n.lo[1] || t.lo[1] > n.hi[1] || t.hi[2] < n.lo[2] || t.lo[2] > n.hi[2] || n.boxes.some((e) => t.boxes.some((t) => m(e, t) > 0)) && r.add(t.name);
				let i = this.inside.get(n.name) ?? /* @__PURE__ */ new Set();
				for (let a of r) i.has(a) || t.push({
					type: "enter",
					sensor: n.name,
					instance: a,
					tags: e.find((e) => e.name === a).tags
				});
				for (let a of i) r.has(a) || t.push({
					type: "leave",
					sensor: n.name,
					instance: a,
					tags: e.find((e) => e.name === a)?.tags ?? [a]
				});
				this.inside.set(n.name, r);
			}
		}
		return {
			results: n,
			events: t
		};
	}
}, el = /* @__PURE__ */ new Map(), tl = /* @__PURE__ */ new Map();
function nl(e, t) {
	let n = `${xe(e, t)}|${e.scale}|${e.angle}`, r = tl.get(n);
	if (!r) {
		r = new st({
			texture: rl(e, t),
			repetition: "repeat",
			textureSpace: "global"
		});
		let i = 1 / (128 * e.scale);
		r.setTransform(new ut().rotate(e.angle * Math.PI / 180).scale(i, i)), tl.size > 256 && tl.clear(), tl.set(n, r);
	}
	return r;
}
function rl(e, t) {
	let n = xe(e, t), r = el.get(n);
	if (!r) {
		let i = new tt({
			resource: u(e, t),
			width: 128,
			height: 128
		});
		i.style.addressMode = "repeat", r = new _t({ source: i }), el.size > 256 && el.clear(), el.set(n, r);
	}
	return r;
}
function il(e, t, n, r, i, a, o, s = !1, c = null) {
	if (e.clear(), t.length < 6) return;
	let l = c ? Math.min(c.opacity, 1 - c.glass * .6) : 1;
	if (e.poly(t, !0), r ? e.fill({
		fill: nl(r, n),
		alpha: l
	}) : e.fill({
		color: n,
		alpha: l
	}), c && i <= 0 && !s && (c.metal > .3 || c.glass > 0 || c.clear > .3 || c.rough >= 0 && c.rough < .3)) {
		let r = 0, i = 0, a = Infinity, o = -Infinity, s = t.length / 2;
		for (let e = 0; e < t.length; e += 2) r += t[e], i += t[e + 1], a = Math.min(a, t[e + 1]), o = Math.max(o, t[e + 1]);
		r /= s, i /= s, c.metal > .3 && e.poly(t, !0).fill({
			color: Ee(n, -.35),
			alpha: .35 * c.metal
		});
		let l = c.glass > 0 ? .35 : .45, u = [];
		for (let e = 0; e < t.length; e += 2) u.push(r + (t[e] - r) * l, i + (t[e + 1] - i) * l - (o - a) * .18);
		e.poly(u, !0).fill({
			color: Ee(n, .75),
			alpha: c.glass > 0 ? .55 : .4 + .3 * (1 - Math.max(0, c.rough))
		});
	} else if (i <= 0 && !s && !(c && c.rough > .8)) {
		let r = 0, i = 0, a = t.length / 2;
		for (let e = 0; e < t.length; e += 2) r += t[e], i += t[e + 1];
		r /= a, i /= a;
		let o = [];
		for (let e = 0; e < t.length; e += 2) o.push(r + (t[e] - r) * .58, i + (t[e + 1] - i) * .58);
		e.poly(o, !0).fill({
			color: Ee(n, .35),
			alpha: .28
		});
	}
	a > 0 && i < .5 && e.poly(t, !0).stroke({
		color: Ee(n, -.55),
		width: a / o,
		alpha: .9,
		join: "round"
	});
}
var al = class {
	constructor(e) {
		this.invalidate = e, this.driver = new Te(), this.container = new at(), this.monde = null, this.proj = Xs("top"), this.built = /* @__PURE__ */ new Map(), this.partIndex = /* @__PURE__ */ new Map(), this.statics = [], this.points = /* @__PURE__ */ new WeakMap(), this.hulls = /* @__PURE__ */ new WeakMap(), this.contexts = /* @__PURE__ */ new Map(), this.root = _(), this.tmp = _(), this.dir = [
			0,
			0,
			0
		], this.aff = [
			0,
			0,
			0,
			0,
			0,
			0
		], this.mat = new ut(), this.emitters = new yc(), this.particles = new wc(), this.particleViews = [], this.emitDraw = [], this.emitWorld = /* @__PURE__ */ new Float32Array(16), this.lastStep = 0, this.lastStats = 0, this.infini = new ce(), this.tileViews = /* @__PURE__ */ new Map(), this.restOf = /* @__PURE__ */ new Map(), this.lastInfiniState = 0, this.onInfiniState = null, this.probe = new $c(), this.onQueries = null, this.onSensor = null, this.rigid = null, this.rigidTok = 0, this.lastPhysState = 0, this.pendingForces = null, this.firstForces = null, this.onContacts = null, this.onRest = null, this.onPhysics = null, this.onHits = null, this.onExpire = null, this.onEmitStats = null, this.onPlaced = null, this.onConflicts = null, this.marks = null, this.selection = null, this.selName = "", this.onContact = null, this.container.sortableChildren = !0, this.container.label = "monde", this.emitters.onHits = (e) => {
			this.rigid?.hits(e, (e) => this.emitters.sims.find((t) => t.spec.id === e)?.spec.push ?? 0);
			for (let t of e) {
				let e = this.emitters.sims.find((e) => e.spec.id === t.emitter)?.spec.burst;
				e && this.particles.impact(e, t);
			}
			this.onHits?.(e);
		}, this.particles.poseOf = (e) => {
			let t = this.driver.instances.get(e);
			return t && t.visible ? {
				x: t.t.x,
				y: t.t.y,
				z: t.t.z,
				ry: t.t.ry
			} : null;
		}, this.emitters.onExpire = (e) => this.onExpire?.(e);
	}
	applyEmit(e) {
		if (!this.monde) return !1;
		let t = this.emitters.applyOrders(e, this.driver);
		return t && this.invalidate(), t;
	}
	get emitting() {
		return this.emitters.active || this.particles.active;
	}
	applyGrade(e) {
		if (!e) {
			this.container.filters = [];
			return;
		}
		let t = new it();
		e.silhouette > .5 ? t.matrix = [
			0,
			0,
			0,
			0,
			.03,
			0,
			0,
			0,
			0,
			.03,
			0,
			0,
			0,
			0,
			.035,
			0,
			0,
			0,
			1,
			0
		] : (e.bw > .5 ? t.desaturate() : e.saturation !== 1 && t.saturate(e.saturation - 1, !0), e.sepia > .3 && t.sepia(!0), e.contrast !== 1 && t.contrast(e.contrast - 1, !0), e.brightness !== 1 && t.brightness(e.brightness, !0), e.tint && t.tint(parseInt(e.tint.slice(1), 16), !0));
		let n = [t];
		e.grain > 0 && n.push(new pt({ noise: Math.min(.5, e.grain * .6) })), this.container.filters = n;
	}
	applyForces(e) {
		return this.pendingForces = e, this.rigid ? (this.rigid.applyOrders(e), this.invalidate(), !0) : (this.firstForces ??= e, !1);
	}
	mountRigid(e) {
		this.rigid?.dispose(), this.rigid = null;
		let t = ++this.rigidTok;
		e.physics && (this.firstForces = this.pendingForces, this.onPhysics?.({ status: "loading" }), Dc().then((n) => {
			if (t === this.rigidTok && this.monde === e) try {
				this.rigid = new Lc(n, e, this.driver);
				let t = this.firstForces ?? this.pendingForces;
				t && this.rigid.applyOrders(t), this.pendingForces && this.pendingForces !== t && this.rigid.applyOrders(this.pendingForces), this.firstForces = null, this.invalidate();
			} catch (e) {
				this.onPhysics?.({
					status: "error",
					error: e instanceof Error ? e.message : String(e)
				});
			}
		}, (e) => this.onPhysics?.({
			status: "error",
			error: `moteur : ${e instanceof Error ? e.message : String(e)}`
		})));
	}
	applyTiles(e) {
		this.infini.setEdits(e), this.invalidate();
	}
	rest(e) {
		let t = this.restOf.get(e.name);
		if (!t) {
			let n = new Float32Array(e.parts.length * 7);
			for (let e = 6; e < n.length; e += 7) n[e] = 1;
			t = new Float32Array(e.parts.length * 16), l(e, n, _(), t, _()), this.restOf.set(e.name, t);
		}
		return t;
	}
	syncTiles(e) {
		let t = e.infini;
		for (let [e, t] of this.tileViews) if (!this.infini.tiles.has(e)) {
			for (let e of t.items) {
				for (let t of e.parts) t && (t.context = new lt());
				e.c.destroy({ children: !0 });
			}
			t.c.destroy({ children: !0 }), this.tileViews.delete(e);
		}
		let { unit: n, origin: r } = e.view2d, i = this.proj, a = (e, t, a) => [r[0] + (i.px[0] * e + i.px[1] * t + i.px[2] * a) * n, r[1] + (i.py[0] * e + i.py[1] * t + i.py[2] * a) * n];
		for (let n of this.infini.tiles.values()) {
			if (this.tileViews.has(n.key)) continue;
			let r = new at();
			r.label = `infini~${n.key}`;
			let i = new ct(), o = t.tile, s = n.cx * o, c = n.cz * o;
			for (let e = 0; e < 6; e++) for (let n = 0; n < 6; n++) {
				let r = s + e / 6 * o, l = s + (e + 1) / 6 * o, u = c + n / 6 * o, d = c + (n + 1) / 6 * o, f = E(t, (r + l) / 2, (u + d) / 2).color, p = [
					a(r, 0, u),
					a(l, 0, u),
					a(l, 0, d),
					a(r, 0, d)
				].flat();
				i.poly(p, !0).fill({ color: f });
			}
			let l = [];
			for (let t of n.items) {
				let n = e.models.get(t.model);
				if (!n) continue;
				let r = new at();
				this.container.addChild(r);
				let i = {
					c: r,
					parts: n.parts.map((e) => e.shape && !e.hidden ? r.addChild(new ct()) : null),
					buckets: n.parts.map(() => -1),
					variant: 0
				};
				Sc(this.root, t.x, t.y, t.z, t.ry, 0, t.s), this.poseRigid(i, n, {}, this.rest(n), e, t.s), l.push(i);
			}
			r.addChild(i), r.zIndex = -1e9, this.container.addChild(r), this.tileViews.set(n.key, {
				c: r,
				items: l
			});
		}
	}
	applyQueries(e) {
		if (!this.monde) return !1;
		let t = this.probe.apply(e, this.driver);
		return t && this.onQueries?.(t), !!t;
	}
	applyParticles(e) {
		if (!this.monde) return !1;
		let t = this.particles.applyOrders(e);
		return t && this.invalidate(), t;
	}
	mountParticles(e) {
		this.particles.set(e), this.particles.trailed = new Set(e.emitters.map((e) => e.trail).filter((e) => e)), this.particleViews = this.particles.systems.map((e) => {
			let t = new ct();
			return t.label = `${e.spec.id}~particles`, e.spec.blend === "add" && (t.blendMode = "add"), this.container.addChild(t), t;
		});
	}
	drawParticles(e) {
		let { unit: t, origin: n } = e.view2d, i = this.proj, o = [
			0,
			0,
			0
		], s = [
			0,
			0,
			0
		], c = [
			0,
			0,
			0
		], l = [
			0,
			0,
			0
		];
		this.particles.systems.forEach((e, u) => {
			let d = this.particleViews[u];
			if (!d) return;
			d.clear();
			let f = e.spec, p = ne(f, this.particles.vent), m = f.color.map(b), h = this.particles.now, g = e.presence(h), _ = 0, v = 0;
			for (let u = 0; u < f.max; u++) {
				let b = h - e.born[u], x = e.life[u];
				if (b < 0 || b > x) continue;
				let S = b / x;
				y(e, u, b, p, o);
				let C = n[0] + (i.px[0] * o[0] + i.px[1] * o[1] + i.px[2] * o[2]) * t, w = n[1] + (i.py[0] * o[0] + i.py[1] * o[1] + i.py[2] * o[2]) * t, T = Math.max(.5, (f.size[0] + (f.size[1] - f.size[0]) * S) * e.scale[u] * t / 2);
				if (r(m, S, c), e.tint[u] > 0) {
					a(e.tint[u], l);
					for (let e = 0; e < 3; e++) c[e] = c[e] * .25 + l[e] * .75;
				}
				let ee = c[0] * 255 << 16 | c[1] * 255 << 8 | c[2] * 255, E = Math.max(0, Math.min(1, Ae(f, S) * g));
				if (!(E < .01)) {
					if (f.sprite === "trait" || f.stretch > 0) {
						y(e, u, Math.max(0, b - .03 - f.stretch), p, s);
						let r = n[0] + (i.px[0] * s[0] + i.px[1] * s[1] + i.px[2] * s[2]) * t, a = n[1] + (i.py[0] * s[0] + i.py[1] * s[1] + i.py[2] * s[2]) * t;
						d.moveTo(r, a).lineTo(C, w).stroke({
							color: ee,
							alpha: E,
							width: Math.max(1, T),
							cap: "round"
						});
					} else if (f.sprite === "eclat") {
						let t = f.spin * b * 6.283 + e.seed[u] * 6.283, n = Math.cos(t) * T, r = Math.sin(t) * T;
						d.poly([
							C + n,
							w + r,
							C - r * .6,
							w + n * .6,
							C - n,
							w - r,
							C + r * .6,
							w - n * .6
						], !0).fill({
							color: ee,
							alpha: E
						});
					} else d.circle(C, w, T).fill({
						color: ee,
						alpha: f.sprite === "volute" ? E * .8 : E
					});
					_ += cc(i, o[0], o[1], o[2]), v++;
				}
			}
			d.zIndex = v ? sl(_ / v) + (f.blend === "add" ? 2e3 : 0) : 0;
		});
	}
	mountEmitters(e) {
		this.emitters.set(e, this.driver), this.emitDraw = this.emitters.sims.map((t) => ({
			sim: t,
			variants: t.spec.variants.map((t) => {
				let n = e.models.get(t.model), r = new Float32Array(n.parts.length * 7);
				for (let e = 6; e < r.length; e += 7) r[e] = 1;
				let i = new Float32Array(n.parts.length * 16);
				return l(n, r, _(), i, _()), {
					model: n,
					roles: t.roles,
					rest: i
				};
			}),
			pool: []
		}));
	}
	drawEmitters(e) {
		let { unit: t, origin: n } = e.view2d;
		for (let t of this.emitDraw) {
			let n = t.sim;
			for (let r = 0; r < n.n; r++) {
				let i = t.variants.length > 1 ? n.variant[r] % t.variants.length : 0, a = t.variants[i], o = t.pool[r];
				if (!o || o.variant !== i) {
					o && o.c.destroy({ children: !0 });
					let e = new at();
					e.label = `${n.spec.id}~emit`, this.container.addChild(e), o = {
						c: e,
						parts: a.model.parts.map((t) => t.shape && !t.hidden ? e.addChild(new ct()) : null),
						buckets: a.model.parts.map(() => -1),
						variant: i
					}, t.pool[r] = o;
				}
				o.c.visible = !0, Sc(this.root, n.px[r], n.py[r], n.pz[r], n.heading(r), n.pitch(r), n.size[r]), this.poseRigid(o, a.model, a.roles, a.rest, e, n.size[r] || 1);
			}
			for (let e = n.n; e < t.pool.length; e++) t.pool[e].c.visible = !1;
		}
	}
	poseRigid(e, t, n, r, i, a) {
		let { unit: o, origin: s } = i.view2d, c = -Infinity;
		t.parts.forEach((l, u) => {
			let d = e.parts[u];
			if (!d) return;
			let f = this.emitWorld;
			oe(f, this.root, r.subarray(u * 16, u * 16 + 16)), oc(f, this.proj.dir, this.dir);
			let p = nc(this.dir), m = se(t, l, n, i.palette), [h, g] = ic(rc(p));
			if (p !== e.buckets[u]) {
				e.buckets[u] = p;
				let n = this.hulls.get(l);
				n || this.hulls.set(l, n = /* @__PURE__ */ new Map());
				let r = n.get(p);
				if (!r) {
					let e = this.pointsOf(l, i.detail);
					if (!e) return;
					r = ac(e, h, g), n.set(p, r);
				}
				let s = `${t.name}#${u}|${p}|${m}`, c = this.contexts.get(s);
				c || (c = new lt(), il(c, r, m, be(i, l), l.glow, i.outline, o * a, l.shape?.kind === "plane", l.finish), this.contexts.set(s, c)), d.context = c;
			}
			sc(f, h, g, this.proj, o, s[0], s[1], this.aff), d.setFromMatrix(this.mat.set(this.aff[0], this.aff[1], this.aff[2], this.aff[3], this.aff[4], this.aff[5]));
			let _ = cc(this.proj, f[12], f[13], f[14]);
			c = Math.max(c, _);
		}), e.c.zIndex = sl(c);
	}
	get issues() {
		return this.monde?.issues ?? [];
	}
	set(e, t) {
		this.clear(), this.monde = e, this.proj = Xs(e.view2d.view), this.driver.setMonde(e, t), this.mountRigid(e), this.applyGrade(e.grade), this.buildStatics(e);
		for (let t of this.driver.instances.values()) this.buildInstance(e, t);
		this.mountEmitters(e), this.mountParticles(e), this.probe.set(e), this.infini.set(e.infini), this.step(t, !0), this.drawMarks(e.marks), this.drawSelection(), this.invalidate();
	}
	select(e) {
		this.selName = e, this.drawSelection();
	}
	selectionTop() {
		if (!this.selection) return null;
		let e = this.selection.getBounds();
		return {
			x: e.x + e.width / 2,
			y: e.y
		};
	}
	drawSelection() {
		this.selection &&= (this.selection.destroy(), null);
		let e = this.selName && this.monde ? this.driver.bodies().find((e) => e.name === this.selName) : void 0;
		if (!e) return;
		let t = Ce(e);
		this.selection = this.outline([{
			...t,
			h: [
				t.h[0] + .02,
				t.h[1] + .02,
				t.h[2] + .02
			]
		}], "#2f7bf6", 2.5, 1e9 + 1);
	}
	drawMarks(e) {
		this.marks && (this.marks.destroy(), this.marks = null, this.selection = null), this.marks = this.outline(e, "#ff2d2d", 1.5, 1e9);
	}
	outline(e, t, n, r) {
		let i = this.monde;
		if (!i || !e.length) return null;
		let a = new ct();
		a.zIndex = r;
		let { unit: o, origin: s } = i.view2d, c = this.proj;
		for (let r of e) {
			let e = [];
			for (let t = 0; t < 8; t++) {
				let n = [
					t & 1 ? 1 : -1,
					t & 2 ? 1 : -1,
					t & 4 ? 1 : -1
				], i = [
					0,
					1,
					2
				].map((e) => r.c[e] + n[0] * r.ax[0][e] * r.h[0] + n[1] * r.ax[1][e] * r.h[1] + n[2] * r.ax[2][e] * r.h[2]);
				e.push(s[0] + (c.px[0] * i[0] + c.px[1] * i[1] + c.px[2] * i[2]) * o, s[1] + (c.py[0] * i[0] + c.py[1] * i[1] + c.py[2] * i[2]) * o);
			}
			let i = Qs(e);
			i.length >= 6 && a.poly(i, !0).stroke({
				color: t,
				width: n,
				alpha: .9
			});
		}
		return this.container.addChild(a), a;
	}
	grab(e, t, n) {
		let r = null;
		try {
			r = n && n !== ".*" ? new RegExp(n) : null;
		} catch {
			return "";
		}
		return this.pick(e, t, (e) => this.driver.movable(e) && (!r || r.test(e)))?.instance ?? "";
	}
	dragTo(e, t, n, r, i) {
		let a = this.monde, o = this.driver.instances.get(e);
		if (!a || !o) return null;
		let [s, c] = lc(this.proj, a.view2d.unit, a.view2d.origin[0], a.view2d.origin[1], t, n, o.t.y, [o.t.x, o.t.z]), l = this.driver.arrangeTo(e, s, c, r, 0, "inOut", i === void 0 ? {} : { ry: i });
		return l ? (this.refreshConflicts(!0), this.invalidate(), re(e, l, this.driver.bodies(), a.unit)) : null;
	}
	dropped(e) {
		let t = this.driver.instances.get(e);
		t?.placed && this.monde && this.onPlaced?.(re(e, t.placed, this.driver.bodies(), this.monde.unit)), this.refreshConflicts();
	}
	refreshConflicts(e = !1) {
		this.drawSelection();
		let t = this.driver.collisions();
		t && (this.drawMarks(t.marks), e || this.onConflicts?.(t.conflicts));
	}
	pointsOf(e, t) {
		let n = this.points.get(e);
		if (!n) {
			let r = ve(e, t);
			if (!r) return null;
			n = $s(r.pos, t === 2 ? 160 : 96), this.points.set(e, n);
		}
		return n;
	}
	buildInstance(e, t) {
		let n = t.model, r = null;
		e.shadows && !t.placement.noShadow && (r = new ct(), r.label = `${t.name}~ombre`, this.container.addChild(r));
		let i = {
			inst: t,
			parts: n.parts.map((e, n) => {
				if (!e.shape) return null;
				let r = new ct();
				return r.label = `${t.name}_${e.name}`, this.container.addChild(r), {
					g: r,
					bucket: -1,
					u: [
						1,
						0,
						0
					],
					v: [
						0,
						1,
						0
					],
					hull: [],
					color: "",
					over: {}
				};
			}),
			shadow: r,
			shadowSig: "",
			rolesRev: -1,
			world: new Float32Array(n.parts.length * 16),
			radius: fl(n)
		};
		this.built.set(t.name, i), n.parts.forEach((e, n) => this.partIndex.set(`${t.name}_${e.name}`, {
			b: i,
			i: n
		}));
	}
	buildStatics(e) {
		let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), { unit: r, origin: i } = e.view2d;
		for (let a of e.place) {
			if (a.name || a.hidden) continue;
			let o = e.models.get(a.model), s = t.get(o.name);
			if (!s) {
				s = new Float32Array(o.parts.length * 7);
				for (let e = 6; e < s.length; e += 7) s[e] = 1;
				t.set(o.name, s);
			}
			let c = n.get(o.name);
			c || (c = new Float32Array(o.parts.length * 16), n.set(o.name, c)), dl(a, this.root), l(o, s, this.root, c, this.tmp);
			let u = new at();
			u.label = `${o.name}~decor`;
			let d = o.parts.map((e, t) => ({
				p: e,
				i: t,
				d: cc(this.proj, c[t * 16 + 12], c[t * 16 + 13], c[t * 16 + 14])
			})).filter((e) => e.p.shape && !e.p.hidden).sort((e, t) => e.d - t.d), f = -Infinity;
			for (let { p: t, i: n, d: s } of d) {
				let l = c.subarray(n * 16, n * 16 + 16), d = this.pointsOf(t, e.detail);
				if (!d || (oc(l, this.proj.dir, this.dir), pl(t, this.dir))) continue;
				let [p, m] = ic(this.dir), h = ac(d, p, m);
				sc(l, p, m, this.proj, r, i[0], i[1], this.aff);
				let g = se(o, t, a.roles, e.palette), _ = new ct();
				il(_, h, g, be(e, t), t.glow, e.outline, Math.hypot(this.aff[0], this.aff[1]) || 1, t.shape?.kind === "plane", t.finish), _.setFromMatrix(this.mat.set(this.aff[0], this.aff[1], this.aff[2], this.aff[3], this.aff[4], this.aff[5])), u.addChild(_), f = Math.max(f, s);
			}
			u.zIndex = d.every((e) => e.p.shape?.kind === "plane") ? sl(f) - 1e6 : sl(f), this.container.addChild(u), this.statics.push(u);
		}
	}
	guard(e, t) {
		let n = this.driver.guard(e, t);
		return n ? (n.walked.hits.length && this.onContact?.({
			objectId: e,
			...n.walked
		}), n.patch) : t;
	}
	apply(e, t, n, r) {
		let i = this.driver.apply(e, t, n, r, !0);
		if (i) {
			if (t && typeof t == "object" && Array.isArray(t.move)) {
				let t = this.driver.instances.get(e);
				t?.placed && this.monde && this.onPlaced?.(re(e, t.placed, this.driver.bodies(), this.monde.unit)), this.refreshConflicts();
			}
			return i.pose || i.roles || i.transform;
		}
		let a = this.partIndex.get(e);
		if (!a) return !1;
		let o = D(t), s = a.b.parts[a.i];
		return !o || !s ? !1 : (typeof o.visible == "boolean" && (s.over.visible = o.visible), me(o.color) && (s.over.color = o.color), O(o.opacity) && (s.over.opacity = Math.max(0, Math.min(1, o.opacity))), s.bucket = -1, a.b.inst.poseDirty = !0, !0);
	}
	get instanceCount() {
		return this.built.size;
	}
	has(e) {
		return this.built.has(e) || this.partIndex.has(e);
	}
	step(t, n = !1) {
		let r = this.monde;
		if (!r) return !1;
		let i = this.driver.step(t), { unit: a, origin: o } = r.view2d, s = this.lastStep ? Math.min(.1, Math.max(0, (t - this.lastStep) / 1e3)) : 0;
		if (r.infini) {
			let e = r.infini, n = e.follow ? this.driver.instances.get(e.follow) : null;
			this.infini.update(n ? n.t.x : e.center[0], n ? n.t.z : e.center[1]) && this.syncTiles(r), hc(r, this.infini, {
				probe: this.probe,
				emitters: this.emitters,
				rigid: this.rigid
			}), this.onInfiniState && t - this.lastInfiniState > 250 && (this.lastInfiniState = t, this.onInfiniState(this.infini.state()));
		}
		if (this.rigid) {
			let e = this.rigid, n = e.step(s);
			(n.length || e.active) && (i = !0), e.contacts.length && (this.onContacts?.(e.contacts), e.contacts = []), e.rested &&= (this.onRest?.(e.rested), null), this.onPhysics && (n.length || !this.lastPhysState) && t - this.lastPhysState >= 100 && (this.lastPhysState = t, this.onPhysics(e.state()));
		}
		if (this.probe.busy) {
			let e = this.probe.step(this.driver);
			e.results && this.onQueries?.(e.results);
			for (let t of e.events) this.onSensor?.(t);
			i = !0;
		}
		if (this.particleViews.length) {
			for (let e of this.emitters.sims) e.spec.trail && this.particles.trail(e.spec.trail, e, s);
			this.particles.step(s), this.drawParticles(r), this.particles.active && (i = !0);
		}
		if (this.emitDraw.length && (this.emitters.step(s, this.driver), this.drawEmitters(r), this.emitters.active && (i = !0), this.onEmitStats && t - this.lastStats >= 100 && (this.lastStats = t, this.onEmitStats(this.emitters.stats(this.driver)))), this.lastStep = t, this.contexts.size > cl) {
			for (let e of this.built.values()) for (let t of e.parts) t && (t.bucket = -1, t.g.context = ll);
			for (let e of this.emitDraw) for (let t of e.pool) {
				t.buckets.fill(-1);
				for (let e of t.parts) e && (e.context = ll);
			}
			this.clearContexts(), n = !0;
		}
		for (let t of this.built.values()) {
			let i = t.inst, s = t.rolesRev !== i.rolesRev;
			if (!n && !s && !i.poseChanged && !i.transformDirty) continue;
			i.poseChanged = !1, i.transformDirty = !1, t.rolesRev = i.rolesRev;
			let c = i.t;
			e(this.root, c.x, c.y + i.liftY, c.z, c.rx, c.ry, c.rz, c.sx, c.sy, c.sz), l(i.model, i.offs, this.root, t.world, this.tmp);
			let u = i.model.parts;
			for (let e = 0; e < u.length; e++) {
				let n = t.parts[e];
				if (!n) continue;
				let s = u[e], l = t.world.subarray(e * 16, e * 16 + 16), d = i.visible && !s.hidden && n.over.visible !== !1 && !ol(u, e, t);
				if (n.g.visible = d, !d) continue;
				if (oc(l, this.proj.dir, this.dir), pl(s, this.dir)) {
					n.g.visible = !1;
					continue;
				}
				let f = nc(this.dir), p = n.over.color ?? se(i.model, s, i.roles, r.palette);
				if (f !== n.bucket || p !== n.color) {
					n.bucket = f, n.color = p, [n.u, n.v] = ic(rc(f));
					let t = this.hulls.get(s);
					t || this.hulls.set(s, t = /* @__PURE__ */ new Map());
					let o = t.get(f);
					if (!o) {
						let e = this.pointsOf(s, r.detail);
						if (!e) continue;
						o = ac(e, n.u, n.v), t.set(f, o);
					}
					n.hull = o;
					let c = `${i.model.name}#${e}|${f}|${p}`, u = this.contexts.get(c);
					if (!u) {
						u = new lt();
						let e = Math.cbrt(Math.abs(l[0] * (l[5] * l[10] - l[6] * l[9]) - l[4] * (l[1] * l[10] - l[2] * l[9]) + l[8] * (l[1] * l[6] - l[2] * l[5]))) || 1;
						il(u, o, p, be(r, s), s.glow, r.outline, a * e, s.shape?.kind === "plane", s.finish), this.contexts.set(c, u);
					}
					n.g.context = u;
				}
				sc(l, n.u, n.v, this.proj, a, o[0], o[1], this.aff), n.g.setFromMatrix(this.mat.set(this.aff[0], this.aff[1], this.aff[2], this.aff[3], this.aff[4], this.aff[5])), n.g.alpha = (n.over.opacity ?? 1) * c.opacity, n.g.zIndex = sl(cc(this.proj, l[12], l[13], l[14]) + e * 1e-5);
			}
			let d = `${c.x}|${c.z}|${c.sx}|${c.sz}|${i.liftY}|${c.opacity}|${i.visible}`;
			if (t.shadow && d !== t.shadowSig) {
				t.shadowSig = d;
				let e = t.shadow;
				if (e.visible = i.visible, i.visible) {
					let n = t.radius * Math.max(c.sx, c.sz);
					e.clear();
					let r = [];
					for (let e = 0; e < 20; e++) {
						let t = e / 20 * Math.PI * 2, i = c.x + Math.cos(t) * n, s = c.z + Math.sin(t) * n;
						r.push(o[0] + (this.proj.px[0] * i + this.proj.px[2] * s) * a, o[1] + (this.proj.py[0] * i + this.proj.py[2] * s) * a);
					}
					e.poly(r, !0).fill({
						color: "#000000",
						alpha: Math.max(.08, .26 - i.liftY * .2) * c.opacity
					}), e.zIndex = sl(cc(this.proj, c.x, 0, c.z)) - 5e3;
				}
			}
		}
		return this.invalidate(), i;
	}
	pick(e, t, n) {
		let r = null;
		for (let i of this.built.values()) !i.inst.visible || n && !n(i.inst.name) || i.parts.forEach((n, a) => {
			if (!n || !n.g.visible || n.hull.length < 6) return;
			let o = n.g.localTransform, s = o.a * o.d - o.b * o.c;
			if (!s) return;
			let c = e - o.tx, l = t - o.ty, u = (o.d * c - o.c * l) / s, d = (-o.b * c + o.a * l) / s;
			ul(n.hull, u, d) && (!r || n.g.zIndex > r.z) && (r = {
				instance: i.inst.name,
				part: i.inst.model.parts[a].name,
				z: n.g.zIndex
			});
		});
		return r ? {
			instance: r.instance,
			part: r.part
		} : null;
	}
	clearContexts() {
		for (let e of this.contexts.values()) e.destroy();
		this.contexts.clear();
	}
	clear() {
		this.rigidTok++, this.rigid?.dispose(), this.rigid = null;
		for (let e of this.built.values()) for (let t of e.parts) t && (t.g.context = new lt());
		for (let e of this.emitDraw) for (let t of e.pool) for (let e of t.parts) e && (e.context = new lt());
		for (let e of this.tileViews.values()) for (let t of e.items) for (let e of t.parts) e && (e.context = new lt());
		for (let e of this.container.removeChildren()) e.destroy({
			children: !0,
			context: !0
		});
		this.clearContexts(), this.built.clear(), this.partIndex.clear(), this.statics = [], this.marks = null, this.emitDraw = [], this.particleViews = [], this.tileViews.clear(), this.restOf.clear();
	}
	destroy() {
		this.clear(), this.emitters.dispose(), this.particles.dispose(), this.container.destroy();
	}
};
function ol(e, t, n) {
	let r = e[t].parent;
	for (; r >= 0;) {
		if (e[r].hidden || n.parts[r]?.over.visible === !1) return !0;
		r = e[r].parent;
	}
	return !1;
}
var sl = (e) => Math.round(e * 1e3), cl = 4e3, ll = new lt();
function ul(e, t, n) {
	let r = !1;
	for (let i = 0, a = e.length - 2; i < e.length; a = i, i += 2) {
		let o = e[i], s = e[i + 1], c = e[a], l = e[a + 1];
		s > n != l > n && t < (c - o) * (n - s) / (l - s) + o && (r = !r);
	}
	return r;
}
function dl(t, n) {
	return e(n, t.at[0], t.at[1], t.at[2], t.rot[0], t.rot[1], t.rot[2], t.scale[0], t.scale[1], t.scale[2]);
}
function fl(e) {
	let t = new Float32Array(e.parts.length * 7);
	for (let e = 6; e < t.length; e += 7) t[e] = 1;
	let n = new Float32Array(e.parts.length * 16);
	l(e, t, _(), n, _());
	let r = .15;
	return e.parts.forEach((e, t) => {
		e.shape && (r = Math.max(r, Math.min(3, Math.hypot(n[t * 16 + 12], n[t * 16 + 14]) + Math.min(e.shape.a[0] ?? .1, 1) * .6)));
	}), r * .85;
}
function pl(e, t) {
	let n = e.shape?.kind === "extrude" ? e.shape.a[1] ?? 0 : 0;
	return n !== 0 && n * t[2] > 0;
}
// src/shared/monde2d/presets.ts
var ml = (e) => typeof e == "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e), hl = (e, t, n) => typeof e == "string" && t.includes(e) ? e : n.pick(t), gl = (e, t, n, r) => typeof e == "number" && Number.isFinite(e) ? Math.max(t, Math.min(n, e)) : r.range(t, n), _l = (e, t, n) => typeof e == "string" && t.includes(e) ? e : n, G = (e, t, n, r) => typeof e == "number" && Number.isFinite(e) ? Math.max(t, Math.min(n, e)) : r, vl = (e, t, n) => typeof e == "boolean" ? e : n.chance(t), K = (e) => Math.round(e * 10) / 10, q = (e) => e.map(K), J = (e) => e.map(q), yl = {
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
		museau: .85,
		queue: "touffue",
		cornes: "aucune",
		cheveux: "aucun",
		yeux: "amande",
		peau: ["#ea580c", "#c2410c"]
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
function bl(e, t) {
	let n = hl(t.espece, Object.keys(yl), e), r = yl[n], i = (n, i) => hl(t[n] ?? r[n], i, e), a = _l(t.vue, [
		"profil",
		"face",
		"dessus"
	], "profil"), o = G(t.taille, 24, 600, 64), s = gl(t.corpulence, .75, 1.35, e), c = o * gl(t.grosseTete, .26, .42, e) / 2, l = o - c * 2;
	return {
		vue: a,
		h: o,
		hr: c,
		legL: l * .46,
		th: l * .44,
		tw: o * .15 * s,
		lr: o * .04 * Math.sqrt(s),
		armL: l * .46,
		tete: i("tete", [
			"ronde",
			"ovale",
			"carree",
			"large"
		]),
		oreilles: i("oreilles", [
			"aucune",
			"rondes",
			"pointues",
			"longues",
			"humaines",
			"antennes"
		]),
		queue: i("queue", [
			"aucune",
			"courte",
			"longue",
			"touffue"
		]),
		cornes: i("cornes", [
			"aucune",
			"petites",
			"grandes"
		]),
		cheveux: i("cheveux", [
			"aucun",
			"court",
			"epis",
			"crete",
			"bol"
		]),
		yeux: i("yeux", [
			"ronds",
			"grands",
			"amande",
			"globes",
			"visiere"
		]),
		museau: gl(t.museau ?? r.museau, 0, 1, e),
		numero: typeof t.numero == "number" || typeof t.numero == "string" ? String(t.numero).slice(0, 3) : "",
		espece: n
	};
}
function xl(e) {
	let t = e.hr;
	return e.tete === "carree" ? { rect: q([
		t * 2,
		t * 1.85,
		t * .45
	]) } : e.tete === "ovale" ? { ellipse: q([t * .9, t * 1.08]) } : e.tete === "large" ? { ellipse: q([t * 1.15, t * .92]) } : { circle: K(t) };
}
function Sl(e) {
	let { h: t, hr: n, legL: r, th: i, tw: a, lr: o, armL: s } = e, c = [
		{
			name: "bassin",
			at: [0, K(-r)],
			ellipse: q([a * .95, t * .06]),
			role: "short",
			z: 1
		},
		{
			name: "cuisse",
			parent: "bassin",
			mirror: "x",
			at: q([a * .48, 0]),
			capsule: q([o * 1.25, r * .5 - o]),
			off: q([0, r * .25]),
			role: "short",
			z: .5
		},
		{
			name: "mollet",
			parent: "cuisse",
			at: q([0, r * .5]),
			capsule: q([o, r * .42 - o]),
			off: q([0, r * .22]),
			role: "chaussette",
			z: .6
		},
		{
			name: "pied",
			parent: "mollet",
			at: q([0, r * .47]),
			ellipse: q([o * 1.8, o * 1.1]),
			off: q([o * .3, o * .2]),
			role: "chaussure",
			z: .7
		},
		{
			name: "torse",
			parent: "bassin",
			at: q([0, -t * .02]),
			rect: q([
				a * 2,
				i,
				a * .7
			]),
			off: q([0, -i / 2]),
			role: "maillot",
			z: 2
		},
		{
			name: "bras",
			parent: "torse",
			mirror: "x",
			at: q([a * 1.02, -i * .86]),
			rot: -8,
			capsule: q([o * 1.1, s * .5 - o]),
			off: q([0, s * .25]),
			role: "maillot",
			z: 2.5
		},
		{
			name: "avantbras",
			parent: "bras",
			at: q([0, s * .5]),
			capsule: q([o * .95, s * .42 - o]),
			off: q([0, s * .21]),
			role: "peau",
			z: 2.6
		},
		{
			name: "main",
			parent: "avantbras",
			at: q([0, s * .46]),
			circle: K(o * 1.35),
			role: "peau",
			z: 2.7
		},
		{
			name: "tete",
			parent: "torse",
			at: q([0, -i + 1]),
			...xl(e),
			off: q([0, -n * .92]),
			role: "peau",
			z: 4
		}
	];
	if (e.numero && c.push({
		name: "numero",
		parent: "torse",
		at: q([0, -i * .5]),
		text: {
			text: e.numero,
			size: K(i * .5)
		},
		role: "numero",
		z: 2.2
	}), Tl(c, e, "x", [n * .62, -n * 1.62], 3.9), e.yeux === "visiere") c.push({
		name: "visiere",
		parent: "tete",
		at: q([0, -n * 1.05]),
		rect: q([
			n * 1.5,
			n * .4,
			n * .18
		]),
		role: "oeil",
		glow: .6,
		z: 4.3
	});
	else {
		let t = n * (e.yeux === "grands" ? .3 : e.yeux === "globes" ? .32 : .22), r = e.yeux === "globes" ? -n * 1.85 : -n * (e.museau > .5 ? 1.12 : 1.02);
		c.push({
			name: "oeil",
			parent: "tete",
			mirror: "x",
			at: q([n * (e.yeux === "globes" ? .55 : .38), r]),
			ellipse: q([t, e.yeux === "amande" ? t * .75 : t * 1.1]),
			role: "oeil",
			z: 4.2,
			line: .8
		}), c.push({
			name: "pupille",
			parent: "oeil",
			at: q([-t * .08, t * .12]),
			circle: K(t * .56),
			role: "pupille",
			z: 4.25,
			line: 0
		}), c.push({
			name: "reflet",
			parent: "pupille",
			at: q([-t * .18, -t * .2]),
			circle: K(t * .2),
			role: "blanc",
			glow: 1,
			z: 4.26
		});
	}
	return e.museau > .05 ? (c.push({
		name: "museau",
		parent: "tete",
		at: q([0, -n * .6]),
		ellipse: q([n * (.32 + e.museau * .2), n * (.24 + e.museau * .08)]),
		role: "museau",
		z: 4.3
	}), c.push({
		name: "nez",
		parent: "museau",
		at: q([0, -n * .12]),
		ellipse: q([n * .13, n * .09]),
		role: "pupille",
		z: 4.35,
		line: 0
	})) : e.espece !== "robot" && c.push({
		name: "nez",
		parent: "tete",
		at: q([0, -n * .72]),
		ellipse: q([n * .08, n * .06]),
		role: "joue",
		z: 4.3,
		line: 0
	}), c.push({
		name: "bouche",
		parent: "tete",
		at: q([0, -n * .5]),
		arc: q([
			n * .2,
			20,
			160,
			Math.max(1, t * .014)
		]),
		role: "pupille",
		z: 4.4,
		line: 0
	}), El(c, e, "x", [n * .45, -n * 1.7], 3.95), Dl(c, e, [0, -n * 1.45], 4.5), Ol(c, e, "bassin", [a * .9, -t * .02], 60, -1), c;
}
function Cl(e) {
	let { h: t, hr: n, legL: r, th: i, tw: a, lr: o, armL: s } = e, c = [
		{
			name: "bassin",
			at: [0, K(-r)],
			ellipse: q([a * .8, t * .06]),
			role: "short",
			z: 1
		},
		{
			name: "cuisse",
			parent: "bassin",
			mirror: "z",
			at: [0, 0],
			capsule: q([o * 1.3, r * .5 - o]),
			off: q([0, r * .25]),
			role: "short",
			z: .5
		},
		{
			name: "mollet",
			parent: "cuisse",
			at: q([0, r * .5]),
			capsule: q([o * 1.05, r * .42 - o]),
			off: q([0, r * .22]),
			role: "chaussette",
			z: .6
		},
		{
			name: "pied",
			parent: "mollet",
			at: q([0, r * .47]),
			ellipse: q([o * 2.1, o * 1.1]),
			off: q([o * .9, o * .2]),
			role: "chaussure",
			z: .7
		},
		{
			name: "torse",
			parent: "bassin",
			at: q([0, -t * .02]),
			rect: q([
				a * 1.45,
				i,
				a * .6
			]),
			off: q([0, -i / 2]),
			role: "maillot",
			z: 2
		},
		{
			name: "bras",
			parent: "torse",
			mirror: "z",
			mirrorZ: -3.2,
			at: q([0, -i * .86]),
			capsule: q([o * 1.1, s * .5 - o]),
			off: q([0, s * .25]),
			role: "maillot",
			z: 4.8
		},
		{
			name: "avantbras",
			parent: "bras",
			at: q([0, s * .5]),
			capsule: q([o * .95, s * .42 - o]),
			off: q([0, s * .21]),
			role: "peau",
			z: 4.9
		},
		{
			name: "main",
			parent: "avantbras",
			at: q([0, s * .46]),
			circle: K(o * 1.35),
			role: "peau",
			z: 4.95
		},
		{
			name: "tete",
			parent: "torse",
			at: q([a * .1, -i + 1]),
			...xl(e),
			off: q([n * .08, -n * .92]),
			role: "peau",
			z: 4
		}
	];
	if (e.numero && c.push({
		name: "numero",
		parent: "torse",
		at: q([-a * .2, -i * .5]),
		text: {
			text: e.numero,
			size: K(i * .5)
		},
		role: "numero",
		z: 2.2,
		opacity: .9
	}), Tl(c, e, "z", [-n * .15, -n * 1.65], 3.8), e.yeux === "visiere") c.push({
		name: "visiere",
		parent: "tete",
		at: q([n * .55, -n * 1.02]),
		rect: q([
			n * .8,
			n * .4,
			n * .18
		]),
		role: "oeil",
		glow: .6,
		z: 4.3
	});
	else {
		let t = n * (e.yeux === "grands" || e.yeux === "globes" ? .3 : .22), r = e.yeux === "globes" ? [n * .35, -n * 1.85] : [n * .5, -n * (e.museau > .5 ? 1.15 : 1.02)];
		c.push({
			name: "oeil",
			parent: "tete",
			at: q(r),
			ellipse: q([t * .8, e.yeux === "amande" ? t * .75 : t * 1.1]),
			role: "oeil",
			z: 4.2,
			line: .8
		}), c.push({
			name: "pupille",
			parent: "oeil",
			at: q([t * .25, t * .1]),
			circle: K(t * .5),
			role: "pupille",
			z: 4.25,
			line: 0
		}), c.push({
			name: "reflet",
			parent: "pupille",
			at: q([-t * .12, -t * .18]),
			circle: K(t * .18),
			role: "blanc",
			glow: 1,
			z: 4.26
		});
	}
	if (e.museau > .05) {
		let t = n * (.3 + e.museau * .55);
		c.push({
			name: "museau",
			parent: "tete",
			at: q([n * .75, -n * .62]),
			ellipse: q([t, n * .28]),
			off: q([t * .45, 0]),
			role: "museau",
			z: 4.3
		}), c.push({
			name: "nez",
			parent: "museau",
			at: q([t * 1.35, -n * .1]),
			ellipse: q([n * .12, n * .09]),
			role: "pupille",
			z: 4.35,
			line: 0
		});
	} else e.espece !== "robot" && c.push({
		name: "nez",
		parent: "tete",
		at: q([n * .98, -n * .75]),
		ellipse: q([n * .1, n * .08]),
		role: "peau",
		z: 4.3
	});
	return c.push({
		name: "bouche",
		parent: "tete",
		at: q([n * (e.museau > .05 ? 1 : .72), -n * .45]),
		arc: q([
			n * .14,
			30,
			120,
			Math.max(1, t * .014)
		]),
		role: "pupille",
		z: 4.4,
		line: 0
	}), El(c, e, "z", [n * .15, -n * 1.75], 3.95), Dl(c, e, [-n * .2, -n * 1.4], 4.5), Ol(c, e, "bassin", [-a * .75, -t * .02], 115, -1.5), c;
}
function wl(e) {
	let { hr: t, tw: n, lr: r } = e, i = [
		{
			name: "pied",
			mirror: "y",
			at: q([0, n * .45]),
			ellipse: q([r * 2.4, r * 1.3]),
			off: q([r * .8, 0]),
			role: "chaussure",
			z: 0
		},
		{
			name: "corps",
			ellipse: q([n * .95, n * 1.55]),
			role: "maillot",
			z: 2
		},
		{
			name: "bras",
			parent: "corps",
			mirror: "y",
			at: q([0, n * 1.45]),
			ellipse: q([r * 1.7, r * 1.25]),
			role: "maillot",
			z: 1.9
		},
		{
			name: "main",
			parent: "bras",
			at: q([r * 1.5, r * .2]),
			circle: K(r * 1.15),
			role: "peau",
			z: 1.95
		},
		{
			name: "tete",
			parent: "corps",
			at: q([n * .12, 0]),
			...e.tete === "carree" ? { rect: q([
				t * 1.8,
				t * 1.8,
				t * .45
			]) } : { circle: K(t * .95) },
			role: "peau",
			z: 4
		}
	];
	e.numero && i.push({
		name: "numero",
		parent: "corps",
		at: q([-n * .55, 0]),
		rot: 90,
		text: {
			text: e.numero,
			size: K(n * 1.15)
		},
		role: "numero",
		z: 2.2
	}), e.cheveux !== "aucun" && i.push({
		name: "cheveux",
		parent: "tete",
		at: q([-t * .22, 0]),
		ellipse: q([t * .72, t * .9]),
		role: "cheveux",
		z: 4.1
	}), e.cheveux === "crete" && i.push({
		name: "crete",
		parent: "tete",
		at: q([t * .3, 0]),
		repeat: {
			n: 4,
			at: [K(-t * .32), 0]
		},
		poly: J([
			[-t * .12, -t * .12],
			[t * .18, 0],
			[-t * .12, t * .12]
		]),
		role: "crete",
		z: 4.2
	});
	let a = e.oreilles;
	if (a === "pointues" ? i.push({
		name: "oreille",
		parent: "tete",
		mirror: "y",
		at: q([-t * .05, t * .7]),
		poly: J([
			[-t * .3, 0],
			[t * .25, 0],
			[-t * .05, t * .55]
		]),
		role: "peau",
		z: 3.9
	}) : a === "rondes" ? i.push({
		name: "oreille",
		parent: "tete",
		mirror: "y",
		at: q([-t * .1, t * .85]),
		circle: K(t * .3),
		role: "peau",
		z: 3.9
	}) : a === "longues" ? i.push({
		name: "oreille",
		parent: "tete",
		mirror: "y",
		at: q([-t * .2, t * .35]),
		rot: -70,
		capsule: q([t * .2, t * 1.1]),
		off: q([0, t * .7]),
		role: "peau",
		z: 4.3
	}) : a === "humaines" ? i.push({
		name: "oreille",
		parent: "tete",
		mirror: "y",
		at: q([0, t * .95]),
		ellipse: q([t * .16, t * .12]),
		role: "peau",
		z: 3.9
	}) : a === "antennes" && i.push({
		name: "oreille",
		parent: "tete",
		mirror: "y",
		at: q([0, t * .5]),
		circle: K(t * .16),
		role: "accent",
		glow: .6,
		z: 4.3
	}), e.museau > .05) {
		let n = t * (.3 + e.museau * .5);
		i.push({
			name: "museau",
			parent: "tete",
			at: q([t * .72, 0]),
			ellipse: q([n, t * .36]),
			off: q([n * .4, 0]),
			role: "museau",
			z: 4.2
		}), i.push({
			name: "nez",
			parent: "museau",
			at: q([n * 1.25, 0]),
			ellipse: q([t * .1, t * .14]),
			role: "pupille",
			z: 4.3,
			line: 0
		});
	} else i.push({
		name: "nez",
		parent: "tete",
		at: q([t * .9, 0]),
		ellipse: q([t * .1, t * .12]),
		role: "peau",
		z: 4.2
	});
	return e.yeux === "visiere" ? i.push({
		name: "visiere",
		parent: "tete",
		at: q([t * .75, 0]),
		rect: q([
			t * .25,
			t * 1.2,
			t * .1
		]),
		role: "oeil",
		glow: .6,
		z: 4.25
	}) : i.push({
		name: "oeil",
		parent: "tete",
		mirror: "y",
		at: q([t * .66, t * .36]),
		ellipse: q([t * .1, t * .13]),
		role: "pupille",
		z: 4.25,
		line: 0
	}), e.cornes !== "aucune" && i.push({
		name: "corne",
		parent: "tete",
		mirror: "y",
		at: q([t * .15, t * .55]),
		poly: J([
			[-t * .15, 0],
			[t * .15, 0],
			[0, t * (e.cornes === "grandes" ? .75 : .45)]
		]),
		role: "corne",
		z: 4.3
	}), Ol(i, e, "corps", [-n * .8, 0], 90, 1), i;
}
function Tl(e, t, n, r, i) {
	let a = t.hr, o = t.oreilles, s = {
		name: "oreille",
		parent: "tete",
		mirror: n,
		z: i,
		role: "peau"
	};
	o === "pointues" ? (e.push({
		...s,
		at: q(r),
		rot: n === "x" ? 12 : -10,
		poly: J([
			[-a * .32, 0],
			[a * .28, 0],
			[0, -a * .75]
		])
	}), e.push({
		name: "oreilleInt",
		parent: "oreille",
		at: q([0, -a * .08]),
		poly: J([
			[-a * .16, 0],
			[a * .14, 0],
			[0, -a * .45]
		]),
		role: "interieur",
		z: i + .01,
		line: 0
	})) : o === "rondes" ? (e.push({
		...s,
		at: q([r[0] + (n === "x" ? a * .1 : 0), r[1] + a * .1]),
		circle: K(a * .32)
	}), e.push({
		name: "oreilleInt",
		parent: "oreille",
		at: [0, 0],
		circle: K(a * .17),
		role: "interieur",
		z: i + .01,
		line: 0
	})) : o === "longues" ? (e.push({
		...s,
		at: q([r[0] * (n === "x" ? .6 : 1), r[1]]),
		rot: n === "x" ? 8 : -12,
		capsule: q([a * .24, a * 1.2]),
		off: q([0, -a * .75])
	}), e.push({
		name: "oreilleInt",
		parent: "oreille",
		at: [0, 0],
		capsule: q([a * .11, a * .95]),
		off: q([0, -a * .72]),
		role: "interieur",
		z: i + .01,
		line: 0
	})) : o === "humaines" && n === "x" ? e.push({
		...s,
		at: q([a * .98, -a * .95]),
		ellipse: q([a * .14, a * .22])
	}) : o === "humaines" ? e.push({
		...s,
		mirror: void 0,
		at: q([-a * .1, -a * .95]),
		ellipse: q([a * .16, a * .22]),
		z: 4.1
	}) : o === "antennes" && (e.push({
		...s,
		at: q(r),
		rot: n === "x" ? 15 : 0,
		trait: { pts: J([[0, 0], [0, -a * .6]]) },
		fill: !1,
		line: K(Math.max(1, a * .08)),
		role: "metal",
		z: i
	}), e.push({
		name: "lampe",
		parent: "oreille",
		at: q([0, -a * .65]),
		circle: K(a * .14),
		role: "accent",
		glow: .8,
		z: i + .01
	}));
}
function El(e, t, n, r, i) {
	if (t.cornes === "aucune") return;
	let a = t.hr, o = t.cornes === "grandes" ? 1 : .55;
	e.push({
		name: "corne",
		parent: "tete",
		mirror: n,
		at: q(r),
		rot: n === "x" ? 20 : 15,
		poly: J([
			[-a * .15, 0],
			[a * .15, 0],
			[a * .05, -a * .9 * o]
		]),
		role: "corne",
		z: i
	});
}
function Dl(e, t, n, r) {
	let i = t.hr;
	t.cheveux === "court" ? e.push({
		name: "cheveux",
		parent: "tete",
		at: q(n),
		blob: J([
			[-i * .95, i * .15],
			[-i * .8, -i * .45],
			[0, -i * .62],
			[i * .8, -i * .45],
			[i * .95, i * .15],
			[0, -i * .2]
		]),
		role: "cheveux",
		z: r
	}) : t.cheveux === "bol" ? e.push({
		name: "cheveux",
		parent: "tete",
		at: q(n),
		blob: J([
			[-i * 1.02, i * .45],
			[-i * .9, -i * .45],
			[0, -i * .65],
			[i * .9, -i * .45],
			[i * 1.02, i * .45],
			[0, i * .05]
		]),
		role: "cheveux",
		z: r
	}) : t.cheveux === "epis" ? e.push({
		name: "meche",
		parent: "tete",
		at: q(n),
		repeat: {
			n: 5,
			rot: 22
		},
		rot: -44,
		poly: J([
			[-i * .2, 0],
			[i * .2, 0],
			[0, -i * .7]
		]),
		off: q([0, -i * .2]),
		role: "cheveux",
		z: r
	}) : t.cheveux === "crete" && e.push({
		name: "crete",
		parent: "tete",
		at: q([n[0] - i * .5, n[1]]),
		repeat: {
			n: 4,
			at: [K(i * .33), 0]
		},
		poly: J([
			[-i * .16, 0],
			[i * .16, 0],
			[0, -i * .5]
		]),
		role: "crete",
		z: r - .6
	});
}
function Ol(e, t, n, r, i, a) {
	if (t.queue === "aucune") return;
	let o = t.h, s = t.lr, c = t.queue === "courte" ? 1 : 3, l = t.queue === "courte" ? o * .06 : o * .13, u = n;
	for (let n = 0; n < c; n++) {
		let o = t.queue === "touffue" ? s * (1.4 + n * .6) : t.queue === "courte" ? s * 1.8 : s * (1.1 - n * .18);
		e.push({
			name: `queue${n}`,
			parent: u,
			at: n ? [0, K(l)] : q(r),
			rot: n ? -18 : i,
			capsule: q([o, l]),
			off: q([0, l / 2]),
			role: t.queue === "touffue" && n === c - 1 ? "blanc" : "peau",
			z: a - n * .01
		}), u = `queue${n}`;
	}
}
function kl(e) {
	let t = e.h;
	if (e.vue === "dessus") {
		let t = e.tw;
		return {
			idle: {
				ms: 1800,
				tracks: {
					corps: { r: [-2, 2] },
					tete: { r: [-6, 6] },
					queue0: { r: [70, 110] }
				}
			},
			marche: {
				ms: 700,
				tracks: {
					pied: { x: q([-t * .5, t * .5]) },
					bras: { x: q([t * .35, -t * .35]) },
					corps: { r: [-5, 5] },
					tete: { r: [3, -3] },
					queue0: { r: [75, 105] }
				}
			},
			course: {
				ms: 420,
				tracks: {
					pied: { x: q([-t * .9, t * .9]) },
					bras: { x: q([t * .6, -t * .6]) },
					corps: { r: [-8, 8] },
					tete: { r: [5, -5] },
					queue0: { r: [70, 110] }
				}
			},
			controle: {
				ms: 520,
				tracks: {
					pied: { x: q([-t * .3, t * .45]) },
					corps: { r: [-4, 4] },
					tete: { r: [0, 0] }
				}
			},
			tir: {
				ms: 520,
				loop: !1,
				then: "idle",
				tracks: {
					piedR: { x: q([
						0,
						-t * .8,
						t * 1.4,
						t * .7,
						0
					]) },
					corps: { r: [
						0,
						-14,
						18,
						8,
						0
					] },
					brasL: { x: q([
						0,
						t * .5,
						-t * .4,
						0,
						0
					]) }
				}
			},
			passe: {
				ms: 420,
				loop: !1,
				then: "idle",
				tracks: {
					piedR: {
						x: q([
							0,
							-t * .4,
							t * .9,
							0
						]),
						y: q([
							0,
							0,
							-t * .3,
							0
						])
					},
					corps: { r: [
						0,
						-8,
						10,
						0
					] }
				}
			},
			tacle: {
				ms: 700,
				loop: !1,
				then: "idle",
				tracks: {
					piedL: { x: q([
						0,
						t * 2.2,
						t * 2.4,
						t * 1.5,
						0
					]) },
					corps: {
						r: [
							0,
							25,
							30,
							20,
							0
						],
						sx: [
							1,
							1.25,
							1.3,
							1.15,
							1
						]
					},
					tete: { x: q([
						0,
						-t * .5,
						-t * .6,
						-t * .3,
						0
					]) }
				}
			},
			chute: {
				ms: 800,
				loop: !1,
				tracks: {
					corps: {
						sx: [
							1,
							1.5,
							1.75
						],
						r: [
							0,
							20,
							30
						]
					},
					tete: { x: q([
						0,
						-t * 1.2,
						-t * 1.7
					]) },
					pied: {
						x: q([
							0,
							t * 1.2,
							t * 1.8
						]),
						sync: !0
					},
					bras: {
						y: q([
							0,
							t * .5,
							t * .8
						]),
						sync: !0
					}
				}
			},
			saut: {
				ms: 600,
				loop: !1,
				then: "idle",
				tracks: {
					corps: { s: [
						1,
						1.18,
						1.25,
						1.1,
						1
					] },
					pied: {
						x: q([
							0,
							-t * .3,
							-t * .3,
							0,
							0
						]),
						sync: !0
					}
				}
			},
			joie: {
				ms: 650,
				tracks: {
					bras: {
						y: q([t * .9, t * 1.2]),
						x: q([t * .3, t * .5]),
						sync: !0
					},
					corps: { s: [1, 1.08] },
					tete: { r: [-10, 10] }
				}
			},
			plongeon: {
				ms: 650,
				loop: !1,
				tracks: {
					corps: {
						r: [
							0,
							60,
							85
						],
						sx: [
							1,
							1.3,
							1.5
						]
					},
					bras: {
						x: q([
							0,
							t * 1.5,
							t * 2
						]),
						sync: !0
					}
				}
			}
		};
	}
	return e.vue === "face" ? {
		idle: {
			ms: 1800,
			tracks: {
				bassin: { y: q([0, t * .008]) },
				bras: {
					r: [-2, -6],
					sync: !0
				},
				tete: { r: [-3, 3] },
				queue0: { r: [50, 70] }
			}
		},
		marche: {
			ms: 700,
			tracks: {
				cuisse: {
					y: q([
						0,
						-t * .03,
						0,
						0
					]),
					sy: [
						1,
						.93,
						1,
						1
					]
				},
				bras: { r: [
					-12,
					-2,
					6,
					-2
				] },
				bassin: {
					y: q([
						0,
						-t * .015,
						0,
						-t * .015
					]),
					r: [
						-3,
						0,
						3,
						0
					]
				},
				tete: { r: [
					2,
					0,
					-2,
					0
				] }
			}
		},
		course: {
			ms: 420,
			tracks: {
				cuisse: {
					y: q([
						0,
						-t * .06,
						0,
						0
					]),
					sy: [
						1,
						.85,
						1,
						1
					]
				},
				bras: { r: [
					-30,
					-5,
					20,
					-5
				] },
				avantbras: { r: [-40, -40] },
				bassin: {
					y: q([
						0,
						-t * .03,
						0,
						-t * .03
					]),
					r: [
						-5,
						0,
						5,
						0
					]
				}
			}
		},
		controle: {
			ms: 520,
			tracks: {
				cuisseL: { y: q([
					0,
					-t * .05,
					0
				]) },
				bras: {
					r: [-25, -20],
					sync: !0
				},
				tete: { r: [0, 8] }
			}
		},
		tir: {
			ms: 520,
			loop: !1,
			then: "idle",
			tracks: {
				cuisseR: {
					y: q([
						0,
						-t * .02,
						-t * .1,
						-t * .04,
						0
					]),
					sy: [
						1,
						1,
						.75,
						.9,
						1
					]
				},
				bras: {
					r: [
						-8,
						-40,
						-60,
						-30,
						-8
					],
					sync: !0
				},
				bassin: { r: [
					0,
					-6,
					6,
					3,
					0
				] }
			}
		},
		passe: {
			ms: 420,
			loop: !1,
			then: "idle",
			tracks: {
				cuisseR: { r: [
					0,
					20,
					-10,
					0
				] },
				bassin: { r: [
					0,
					-4,
					4,
					0
				] }
			}
		},
		tacle: {
			ms: 700,
			loop: !1,
			then: "idle",
			tracks: {
				bassin: { y: q([
					0,
					t * .25,
					t * .28,
					t * .15,
					0
				]) },
				cuisseR: { r: [
					0,
					-70,
					-80,
					-50,
					0
				] },
				bras: {
					r: [
						-8,
						-70,
						-80,
						-50,
						-8
					],
					sync: !0
				}
			}
		},
		chute: {
			ms: 800,
			loop: !1,
			tracks: {
				bassin: {
					r: [
						0,
						50,
						88
					],
					y: q([
						0,
						t * .12,
						t * .3
					])
				},
				bras: {
					r: [
						-8,
						-60,
						-100
					],
					sync: !0
				}
			}
		},
		saut: {
			ms: 600,
			loop: !1,
			then: "idle",
			tracks: {
				bassin: { y: q([
					0,
					t * .05,
					-t * .3,
					-t * .15,
					0
				]) },
				cuisse: {
					sy: [
						1,
						.8,
						.85,
						.95,
						1
					],
					sync: !0
				},
				bras: {
					r: [
						-8,
						-20,
						-150,
						-100,
						-8
					],
					sync: !0
				}
			}
		},
		joie: {
			ms: 650,
			tracks: {
				bassin: { y: q([
					0,
					-t * .12,
					0
				]) },
				bras: {
					r: [
						-150,
						-165,
						-150
					],
					sync: !0
				},
				tete: { r: [
					-5,
					5,
					-5
				] }
			}
		},
		plongeon: {
			ms: 650,
			loop: !1,
			tracks: {
				bassin: {
					r: [
						0,
						-60,
						-85
					],
					x: q([
						0,
						-t * .25,
						-t * .45
					]),
					y: q([
						0,
						-t * .05,
						t * .25
					])
				},
				bras: {
					r: [
						-8,
						-150,
						-170
					],
					sync: !0
				}
			}
		}
	} : {
		idle: {
			ms: 1800,
			tracks: {
				bassin: { y: q([0, t * .008]) },
				bras: { r: [2, -3] },
				tete: { r: [-2, 2] },
				queue0: { r: [105, 125] }
			}
		},
		marche: {
			ms: 760,
			tracks: {
				cuisse: { r: [
					-28,
					0,
					26,
					0
				] },
				mollet: { r: [
					4,
					32,
					10,
					0
				] },
				bras: { r: [
					24,
					0,
					-24,
					0
				] },
				avantbras: { r: [
					-12,
					-22,
					-12,
					-4
				] },
				bassin: { y: q([
					0,
					-t * .02,
					0,
					-t * .02
				]) },
				torse: { r: [-3, -3] },
				queue0: { r: [100, 125] }
			}
		},
		course: {
			ms: 440,
			tracks: {
				cuisse: { r: [
					-60,
					-10,
					40,
					0
				] },
				mollet: { r: [
					20,
					90,
					40,
					10
				] },
				bras: { r: [
					55,
					0,
					-50,
					0
				] },
				avantbras: { r: [
					-80,
					-90,
					-80,
					-70
				] },
				bassin: { y: q([
					-t * .02,
					-t * .05,
					-t * .02,
					-t * .05
				]) },
				torse: { r: [
					-12,
					-14,
					-12,
					-14
				] },
				queue0: { r: [95, 115] }
			}
		},
		controle: {
			ms: 520,
			tracks: {
				cuisse: { r: [
					-20,
					0,
					14,
					0
				] },
				mollet: { r: [
					10,
					40,
					15,
					5
				] },
				bras: { r: [
					10,
					0,
					-10,
					0
				] },
				torse: { r: [-10, -10] },
				tete: { r: [14, 14] }
			}
		},
		tir: {
			ms: 560,
			loop: !1,
			then: "idle",
			tracks: {
				cuisseL: { r: [
					0,
					45,
					50,
					-80,
					-40,
					0
				] },
				molletL: { r: [
					0,
					60,
					85,
					5,
					10,
					0
				] },
				cuisseR: { r: [
					0,
					-8,
					-10,
					5,
					0,
					0
				] },
				bras: { r: [
					0,
					-30,
					-45,
					30,
					10,
					0
				] },
				torse: { r: [
					0,
					8,
					12,
					-14,
					-6,
					0
				] },
				bassin: { y: q([
					0,
					t * .02,
					t * .03,
					-t * .01,
					0,
					0
				]) }
			}
		},
		passe: {
			ms: 440,
			loop: !1,
			then: "idle",
			tracks: {
				cuisseL: { r: [
					0,
					25,
					-40,
					0
				] },
				molletL: { r: [
					0,
					30,
					10,
					0
				] },
				torse: { r: [
					0,
					5,
					-6,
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
					r: [
						0,
						50,
						62,
						45,
						0
					],
					y: q([
						0,
						e.legL * .75,
						e.legL * .85,
						e.legL * .55,
						0
					])
				},
				cuisseL: { r: [
					0,
					-75,
					-85,
					-70,
					0
				] },
				cuisseR: { r: [
					0,
					20,
					30,
					25,
					0
				] },
				molletR: { r: [
					0,
					70,
					90,
					70,
					0
				] },
				bras: {
					r: [
						0,
						-60,
						-70,
						-50,
						0
					],
					sync: !0
				},
				torse: { r: [
					0,
					-25,
					-30,
					-20,
					0
				] }
			}
		},
		chute: {
			ms: 900,
			loop: !1,
			tracks: {
				bassin: {
					r: [
						0,
						40,
						82,
						88
					],
					y: q([
						0,
						e.legL * .35,
						e.legL * .78,
						e.legL * .8
					])
				},
				bras: {
					r: [
						0,
						-70,
						-95,
						-100
					],
					sync: !0
				},
				cuisse: {
					r: [
						0,
						-30,
						-20,
						-10
					],
					sync: !0
				}
			}
		},
		saut: {
			ms: 650,
			loop: !1,
			then: "idle",
			tracks: {
				bassin: { y: q([
					0,
					t * .06,
					-t * .32,
					-t * .2,
					0
				]) },
				cuisse: {
					r: [
						0,
						-20,
						-50,
						-30,
						0
					],
					sync: !0
				},
				mollet: {
					r: [
						0,
						40,
						80,
						40,
						0
					],
					sync: !0
				},
				bras: {
					r: [
						0,
						20,
						-150,
						-110,
						0
					],
					sync: !0
				}
			}
		},
		joie: {
			ms: 700,
			tracks: {
				bassin: { y: q([
					0,
					-t * .12,
					0
				]) },
				bras: {
					r: [
						-150,
						-165,
						-150
					],
					sync: !0
				},
				avantbras: {
					r: [
						-20,
						0,
						-20
					],
					sync: !0
				},
				cuisse: {
					r: [
						0,
						-15,
						0
					],
					sync: !0
				},
				mollet: {
					r: [
						0,
						30,
						0
					],
					sync: !0
				},
				tete: { r: [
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
					r: [
						0,
						-50,
						-85,
						-88
					],
					x: q([
						0,
						t * .2,
						t * .45,
						t * .5
					]),
					y: q([
						0,
						-t * .1,
						e.legL * .55,
						e.legL * .75
					])
				},
				bras: {
					r: [
						0,
						-120,
						-170,
						-170
					],
					sync: !0
				}
			}
		}
	};
}
function Al(e, t) {
	let n = bl(e, t), r = yl[n.espece].peau ?? ["#f2c29b"], i = ml(t.peau) ? t.peau : e.pick(r);
	return {
		parts: n.vue === "dessus" ? wl(n) : n.vue === "face" ? Sl(n) : Cl(n),
		clips: kl(n),
		clip: "idle",
		height: n.h,
		...n.vue === "dessus" ? { shadow: [n.tw * 1.15, n.tw * 1.8] } : {},
		roles: {
			peau: i,
			museau: "#f8fafc",
			interieur: "#fda4af",
			joue: "#f9a8d4",
			corne: "#f8fafc",
			crete: "#f97316",
			numero: "#f8fafc",
			chaussette: "#f8fafc",
			metal: "#94a3b8"
		}
	};
}
function jl(e, t) {
	let n = _l(t.vue, ["profil", "dessus"], "profil"), r = G(t.taille, 16, 400, 40), i = gl(t.longueur, 1.1, 1.9, e), a = hl(t.oreilles, [
		"pointues",
		"rondes",
		"tombantes"
	], e), o = hl(t.queue, [
		"courte",
		"longue",
		"touffue"
	], e), s = ml(t.peau) ? t.peau : e.pick([
		"#a16207",
		"#78350f",
		"#f5f5f4",
		"#57534e",
		"#ea580c",
		"#1c1917"
	]), c = r * i * .5, l = r * .22, u = r * .2, d = r * .45, f = r * .055, p = [], m;
	if (n === "dessus") {
		p.push({
			name: "corps",
			ellipse: q([c, l]),
			role: "peau",
			z: 2
		});
		for (let [e, t] of [["avant", c * .6], ["arriere", -c * .6]]) p.push({
			name: e,
			parent: "corps",
			mirror: "y",
			at: q([t, l * .85]),
			ellipse: q([f * 1.6, f * 1.1]),
			role: "patte",
			z: 1
		});
		p.push({
			name: "tete",
			parent: "corps",
			at: q([c * .95, 0]),
			circle: K(u),
			role: "peau",
			z: 3
		}), p.push({
			name: "museau",
			parent: "tete",
			at: q([u * .75, 0]),
			ellipse: q([u * .5, u * .4]),
			role: "museau",
			z: 3.1
		}), p.push({
			name: "nez",
			parent: "museau",
			at: q([u * .45, 0]),
			circle: K(u * .15),
			role: "pupille",
			z: 3.2,
			line: 0
		}), p.push({
			name: "oreille",
			parent: "tete",
			mirror: "y",
			at: q([-u * .2, u * .75]),
			[a === "rondes" ? "circle" : "ellipse"]: a === "rondes" ? K(u * .3) : q([u * .3, u * .45]),
			role: a === "tombantes" ? "taches" : "peau",
			z: 3.05
		}), p.push({
			name: "queue",
			parent: "corps",
			at: q([-c * .95, 0]),
			rot: 90,
			capsule: q([f * (o === "touffue" ? 2.2 : 1), o === "courte" ? r * .1 : r * .35]),
			off: q([0, (o === "courte" ? r * .1 : r * .35) / 2]),
			role: o === "touffue" ? "blanc" : "peau",
			z: 1.5
		}), m = {
			idle: {
				ms: 2e3,
				tracks: {
					queue: { r: [70, 110] },
					tete: { r: [-8, 8] }
				}
			},
			marche: {
				ms: 800,
				tracks: {
					avant: { x: q([-f * 2, f * 2]) },
					arriere: { x: q([f * 2, -f * 2]) },
					queue: { r: [75, 105] },
					corps: { r: [-3, 3] }
				}
			},
			course: {
				ms: 420,
				tracks: {
					avant: {
						x: q([-f * 3.5, f * 3.5]),
						sync: !0
					},
					arriere: {
						x: q([f * 3.5, -f * 3.5]),
						sync: !0
					},
					corps: { sx: [.95, 1.08] },
					queue: { r: [80, 100] }
				}
			},
			assis: {
				ms: 500,
				loop: !1,
				tracks: {
					corps: { sx: [1, .75] },
					arriere: {
						x: q([0, c * .25]),
						sync: !0
					}
				}
			}
		};
	} else {
		p.push({
			name: "corps",
			at: [0, K(-d - l * .6)],
			ellipse: q([c, l]),
			role: "peau",
			z: 2
		});
		for (let [e, t] of [["avant", c * .62], ["arriere", -c * .62]]) p.push({
			name: e,
			parent: "corps",
			mirror: "z",
			at: q([t, l * .4]),
			capsule: q([f * 1.25, d * .5 - f]),
			off: q([0, d * .25]),
			role: "peau",
			z: 1.5
		}), p.push({
			name: `${e}Bas`,
			parent: e,
			at: q([0, d * .5]),
			capsule: q([f, d * .48 - f]),
			off: q([0, d * .25]),
			role: "patte",
			z: 1.6
		});
		p.push({
			name: "cou",
			parent: "corps",
			at: q([c * .75, -l * .4]),
			rot: 145,
			capsule: q([u * .5, u * .8]),
			off: q([0, u * .5]),
			role: "peau",
			z: 2.5
		}), p.push({
			name: "tete",
			parent: "cou",
			at: q([0, u * 1.15]),
			rot: -145,
			circle: K(u),
			role: "peau",
			z: 3
		}), p.push({
			name: "museau",
			parent: "tete",
			at: q([u * .8, u * .15]),
			ellipse: q([u * .55, u * .38]),
			role: "museau",
			z: 3.1
		}), p.push({
			name: "nez",
			parent: "museau",
			at: q([u * .5, -u * .1]),
			ellipse: q([u * .15, u * .11]),
			role: "pupille",
			z: 3.2,
			line: 0
		}), p.push({
			name: "oeil",
			parent: "tete",
			at: q([u * .35, -u * .25]),
			ellipse: q([u * .14, u * .17]),
			role: "pupille",
			z: 3.2,
			line: 0
		}), p.push({
			name: "reflet",
			parent: "oeil",
			at: q([-u * .04, -u * .06]),
			circle: K(u * .05),
			role: "blanc",
			glow: 1,
			z: 3.21
		}), a === "tombantes" ? p.push({
			name: "oreille",
			parent: "tete",
			at: q([-u * .2, -u * .55]),
			rot: 20,
			capsule: q([u * .25, u * .6]),
			off: q([0, u * .35]),
			role: "taches",
			z: 3.15
		}) : p.push({
			name: "oreille",
			parent: "tete",
			mirror: "z",
			mirrorZ: -.3,
			at: q([-u * .15, -u * .75]),
			[a === "rondes" ? "circle" : "poly"]: a === "rondes" ? K(u * .32) : J([
				[-u * .28, 0],
				[u * .22, 0],
				[-u * .05, -u * .65]
			]),
			role: "peau",
			z: 3.05
		});
		let e = o === "courte" ? r * .12 : r * .4;
		p.push({
			name: "queue",
			parent: "corps",
			at: q([-c * .92, -l * .3]),
			rot: o === "longue" ? 120 : 140,
			capsule: q([f * (o === "touffue" ? 2.4 : 1), e]),
			off: q([0, e / 2]),
			role: o === "touffue" ? "blanc" : "peau",
			z: 1.8
		}), m = {
			idle: {
				ms: 2e3,
				tracks: {
					corps: { y: q([0, r * .01]) },
					cou: { r: [-4, 4] },
					queue: { r: [-10, 10] }
				}
			},
			marche: {
				ms: 900,
				tracks: {
					avant: { r: [
						-25,
						0,
						25,
						0
					] },
					avantBas: { r: [
						0,
						10,
						35,
						10
					] },
					arriere: {
						r: [
							25,
							0,
							-25,
							0
						],
						phase: .5
					},
					arriereBas: {
						r: [
							35,
							10,
							0,
							10
						],
						phase: .5
					},
					corps: { y: q([
						0,
						-r * .02,
						0,
						-r * .02
					]) },
					queue: { r: [-12, 12] }
				}
			},
			course: {
				ms: 460,
				tracks: {
					avant: {
						r: [-55, 40],
						sync: !0
					},
					avantBas: {
						r: [10, 60],
						sync: !0
					},
					arriere: {
						r: [50, -45],
						sync: !0,
						phase: .5
					},
					arriereBas: {
						r: [60, 5],
						sync: !0,
						phase: .5
					},
					corps: {
						y: q([0, -r * .1]),
						r: [-6, 6]
					},
					queue: { r: [-15, 15] }
				}
			},
			assis: {
				ms: 500,
				loop: !1,
				tracks: {
					corps: {
						r: [0, -30],
						y: q([0, r * .18])
					},
					arriere: {
						r: [0, -60],
						sync: !0
					},
					arriereBas: {
						r: [0, 90],
						sync: !0
					},
					avant: {
						r: [0, 30],
						sync: !0
					}
				}
			},
			saut: {
				ms: 700,
				loop: !1,
				then: "idle",
				tracks: {
					corps: {
						y: q([
							0,
							r * .04,
							-r * .5,
							-r * .2,
							0
						]),
						r: [
							0,
							8,
							-15,
							10,
							0
						]
					},
					avant: {
						r: [
							0,
							20,
							-70,
							30,
							0
						],
						sync: !0
					},
					arriere: {
						r: [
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
		};
	}
	return {
		parts: p,
		clips: m,
		clip: "idle",
		height: r,
		...n === "dessus" ? { shadow: [c * 1.1, l * 1.2] } : {},
		roles: {
			peau: s,
			museau: "#f5f5f4",
			patte: s,
			taches: "#44403c"
		}
	};
}
function Ml(e, t) {
	let n = _l(t.vue, ["profil", "dessus"], "profil"), r = G(t.taille, 20, 1200, 140), i = hl(t.forme, [
		"rond",
		"sapin",
		"boules",
		"palmier"
	], e), a = [], o = e.pick([
		"#3f9d4a",
		"#65a30d",
		"#15803d",
		"#ca8a04",
		"#ea580c",
		"#16a34a"
	]);
	if (n === "dessus") {
		if (i === "sapin") a.push({
			name: "cime",
			star: [
				12,
				K(r * .3),
				K(r * .22)
			],
			role: "sapin",
			z: 1
		}, {
			name: "cime2",
			star: [
				12,
				K(r * .2),
				K(r * .14)
			],
			rot: 15,
			role: "sapin2",
			z: 2
		});
		else {
			let t = i === "boules" ? e.int(3, 5) : 1;
			for (let n = 0; n < t; n++) {
				let o = i === "boules" ? r * e.range(.14, .2) : r * .3, s = n / t * Math.PI * 2;
				a.push({
					name: `feuilles${n}`,
					at: i === "boules" ? q([Math.cos(s) * r * .12, Math.sin(s) * r * .12]) : [0, 0],
					blob: J(Array.from({ length: 8 }, (t, n) => {
						let r = n / 8 * Math.PI * 2, i = o * e.range(.85, 1.1);
						return [Math.cos(r) * i, Math.sin(r) * i];
					})),
					role: "feuillage",
					z: 1 + n * .1
				});
			}
		}
		return {
			parts: a,
			roles: {
				feuillage: o,
				sapin: "#166534",
				sapin2: "#15803d"
			}
		};
	}
	let s = r * .07;
	if (a.push({
		name: "tronc",
		poly: J([
			[-s, 0],
			[s, 0],
			[s * .6, -r * .55],
			[-s * .6, -r * .55]
		]),
		role: "bois",
		z: 1
	}), i === "sapin") for (let e = 0; e < 4; e++) {
		let t = r * (.36 - e * .07), n = -r * (.18 + e * .18);
		a.push({
			name: `etage${e}`,
			parent: "tronc",
			at: [0, K(n)],
			poly: J([
				[-t, 0],
				[t, 0],
				[0, -r * .3]
			]),
			role: e % 2 ? "sapin2" : "sapin",
			z: 2 + e * .1
		});
	}
	else if (i === "palmier") {
		a[0].poly = J([
			[-s, 0],
			[s, 0],
			[s * .3 + r * .08, -r * .75],
			[-s * .3 + r * .08, -r * .75]
		]);
		for (let t = 0; t < 6; t++) a.push({
			name: `palme${t}`,
			parent: "tronc",
			at: q([r * .08, -r * .75]),
			rot: -150 + t * 60 + e.range(-10, 10),
			blob: J([
				[0, 0],
				[r * .15, -r * .06],
				[r * .35, r * .02],
				[r * .15, r * .02]
			]),
			role: "feuillage",
			z: 2
		});
	} else {
		let t = i === "boules" ? e.int(3, 5) : 1;
		for (let n = 0; n < t; n++) {
			let t = i === "boules" ? r * e.range(.16, .24) : r * .34, o = i === "boules" ? [e.range(-.18, .18) * r, -r * e.range(.55, .8)] : [0, -r * .66];
			a.push({
				name: `feuilles${n}`,
				parent: "tronc",
				at: q(o),
				blob: J(Array.from({ length: 9 }, (n, r) => {
					let i = r / 9 * Math.PI * 2, a = t * e.range(.85, 1.08);
					return [Math.cos(i) * a, Math.sin(i) * a * .9];
				})),
				role: "feuillage",
				z: 2 + n * .1
			});
		}
	}
	return {
		parts: a,
		roles: {
			feuillage: o,
			sapin: "#166534",
			sapin2: "#15803d"
		},
		clips: { vent: {
			ms: 3e3,
			tracks: { tronc: { r: [-1.5, 1.5] } }
		} },
		clip: "vent"
	};
}
function Nl(e, t) {
	let n = G(t.taille, 10, 400, 40), r = Array.from({ length: 9 }, (t, r) => {
		let i = Math.PI + r / 8 * Math.PI, a = n * e.range(.8, 1.1);
		return [Math.cos(i) * a * 1.2, Math.sin(i) * a * .8];
	}), i = [{
		name: "buisson",
		blob: J([
			[n * 1.2, 0],
			...r.slice(1, -1),
			[-n * 1.2, 0]
		]),
		role: "feuillage",
		z: 1
	}];
	if (vl(t.fleurs, .5, e)) for (let t = 0; t < 4; t++) i.push({
		name: `fleur${t}`,
		at: q([e.range(-.8, .8) * n, -e.range(.2, .6) * n]),
		star: [
			5,
			K(n * .1),
			K(n * .05)
		],
		role: "fleur",
		z: 2
	});
	return {
		parts: i,
		roles: {
			feuillage: e.pick([
				"#3f9d4a",
				"#65a30d",
				"#15803d"
			]),
			fleur: e.pick([
				"#f43f5e",
				"#facc15",
				"#f8fafc",
				"#a855f7"
			])
		}
	};
}
function Pl(e, t) {
	let n = G(t.taille, 6, 600, 30), r = e.int(6, 9);
	return { parts: [{
		name: "bloc",
		poly: J(Array.from({ length: r }, (t, i) => {
			let a = Math.PI + i / (r - 1) * Math.PI, o = n * e.range(.75, 1.1);
			return [Math.cos(a) * o * 1.3, Math.min(0, Math.sin(a) * o)];
		})),
		role: "pierre",
		z: 1
	}] };
}
function Fl(e, t) {
	let n = _l(t.vue, ["profil", "dessus"], "profil"), r = G(t.largeur, 40, 2e3, 160), i = G(t.hauteur, 30, 2e3, r * .7), a = hl(t.toit, [
		"pente",
		"plat",
		"pointu"
	], e), o = {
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
	};
	if (n === "dessus") {
		let e = r * .75;
		return {
			parts: [
				{
					name: "toit",
					rect: q([
						r,
						e,
						4
					]),
					role: "toit",
					z: 1
				},
				{
					name: "faitage",
					rect: q([
						r * .96,
						e * .06,
						2
					]),
					role: "faitage",
					z: 2
				},
				{
					name: "pente",
					at: [0, K(e * .25)],
					rect: q([
						r * .98,
						e * .48,
						2
					]),
					role: "toitOmbre",
					z: 1.5
				}
			],
			roles: {
				...o,
				faitage: "#0f172a",
				toitOmbre: "#7f1d1d"
			}
		};
	}
	let s = [{
		name: "murs",
		at: [0, K(-i / 2)],
		rect: q([
			r,
			i,
			2
		]),
		role: "mur",
		z: 1
	}];
	a === "pente" ? s.push({
		name: "toit",
		parent: "murs",
		at: [0, K(-i / 2)],
		poly: J([
			[-r * .6, 0],
			[r * .6, 0],
			[0, -r * .38]
		]),
		role: "toit",
		z: 2
	}) : a === "pointu" ? s.push({
		name: "toit",
		parent: "murs",
		at: [0, K(-i / 2)],
		poly: J([
			[-r * .56, 0],
			[r * .56, 0],
			[r * .3, -r * .5],
			[-r * .3, -r * .5]
		]),
		role: "toit",
		z: 2
	}) : s.push({
		name: "toit",
		parent: "murs",
		at: [0, K(-i / 2)],
		rect: q([
			r * 1.08,
			i * .1,
			2
		]),
		role: "toit",
		z: 2
	}), s.push({
		name: "porte",
		parent: "murs",
		at: [0, K(i / 2 - i * .22)],
		rect: q([
			r * .16,
			i * .44,
			3
		]),
		role: "bois",
		z: 3
	}), s.push({
		name: "poignee",
		parent: "porte",
		at: q([r * .05, 0]),
		circle: K(Math.max(1.2, r * .012)),
		role: "accent",
		z: 3.1,
		line: 0
	});
	let c = Math.max(1, Math.min(8, Math.floor(r / 70)));
	for (let e = 0; e < c * 2; e++) {
		let t = -r / 2 + (e + .5) * r / (c * 2);
		Math.abs(t) < r * .14 || (s.push({
			name: `fenetre${e}`,
			parent: "murs",
			at: q([t, -i * .08]),
			rect: q([
				r * .14,
				r * .14,
				2
			]),
			role: "vitre",
			z: 3,
			glow: .15
		}), s.push({
			name: `croisillon${e}`,
			parent: `fenetre${e}`,
			trait: { pts: J([[-r * .07, 0], [r * .07, 0]]) },
			fill: !1,
			line: K(Math.max(1, r * .012)),
			stroke: "#f8fafc",
			role: "mur",
			z: 3.1
		}));
	}
	return vl(t.cheminee, .6, e) && s.push({
		name: "cheminee",
		parent: "murs",
		at: q([r * .28, -i / 2 - r * .22]),
		rect: q([
			r * .1,
			r * .3,
			1
		]),
		role: "brique",
		z: 1.5
	}), {
		parts: s,
		roles: o
	};
}
function Il(e, t) {
	let n = G(t.taille, 10, 2e3, 70), r = e.int(4, 7), i = [[n, 0]];
	for (let t = 1; t < r; t++) {
		let a = t / r * Math.PI;
		i.push([Math.cos(a) * n * e.range(.85, 1.1), -Math.sin(a) * n * e.range(.45, .75)]);
	}
	return i.push([-n, 0], [0, n * .12]), {
		parts: [{
			name: "nuage",
			blob: J(i),
			role: "nuage",
			z: 1
		}],
		roles: { nuage: "#f8fafc" },
		clips: { derive: {
			ms: 9e3,
			tracks: { nuage: { x: q([0, n * .15]) } }
		} },
		clip: "derive"
	};
}
function Ll(e, t) {
	let n = G(t.taille, 4, 200, 14);
	return {
		parts: [
			{
				name: "tige",
				trait: {
					pts: J([
						[0, 0],
						[n * .2, -n * .8],
						[0, -n * 1.6]
					]),
					smooth: !0
				},
				fill: !1,
				line: K(Math.max(1, n * .12)),
				role: "tige",
				z: 1
			},
			{
				name: "corolle",
				at: [0, K(-n * 1.6)],
				star: [
					e.int(5, 8),
					K(n * .5),
					K(n * .28)
				],
				role: "fleur",
				z: 2
			},
			{
				name: "coeur",
				parent: "corolle",
				circle: K(n * .16),
				role: "accent",
				z: 2.1,
				line: 0
			}
		],
		roles: {
			tige: "#15803d",
			fleur: e.pick([
				"#f43f5e",
				"#f8fafc",
				"#a855f7",
				"#fb923c",
				"#38bdf8"
			])
		},
		clips: { vent: {
			ms: 2600,
			tracks: { tige: { r: [-6, 6] } }
		} },
		clip: "vent"
	};
}
function Rl(e, t) {
	let n = G(t.taille, 4, 200, 12), r = e.int(3, 6), i = [];
	for (let t = 0; t < r; t++) {
		let a = (t - (r - 1) / 2) * n * .3;
		i.push({
			name: `brin${t}`,
			at: [K(a), 0],
			rot: (t - (r - 1) / 2) * 12,
			poly: J([
				[-n * .08, 0],
				[n * .08, 0],
				[0, -n * e.range(.8, 1.3)]
			]),
			role: "feuillage",
			z: 1
		});
	}
	return {
		parts: i,
		roles: { feuillage: e.pick([
			"#4d7c0f",
			"#65a30d",
			"#3f6212"
		]) },
		clips: { vent: {
			ms: 2200,
			tracks: {
				brin0: { r: [-8, 8] },
				[`brin${r - 1}`]: { r: [6, -6] }
			}
		} },
		clip: "vent"
	};
}
function zl(e, t) {
	let n = typeof t.taille == "number" && t.taille > 0 ? Math.min(200, t.taille) : 8, r = [{
		name: "ballon",
		circle: K(n),
		role: "blanc",
		z: 1,
		relief: !0
	}, {
		name: "penta",
		parent: "ballon",
		star: [
			5,
			K(n * .38),
			K(n * .3)
		],
		role: "noir",
		z: 1.1,
		line: 0
	}];
	for (let e = 0; e < 5; e++) {
		let t = -Math.PI / 2 + e / 5 * Math.PI * 2;
		r.push({
			name: `bord${e}`,
			parent: "ballon",
			at: q([Math.cos(t) * n * .88, Math.sin(t) * n * .88]),
			rot: e * 72,
			ellipse: q([n * .2, n * .12]),
			role: "noir",
			z: 1.05,
			line: 0
		});
	}
	return {
		parts: r,
		clips: { roule: {
			ms: 500,
			tracks: { ballon: { r: [
				0,
				120,
				240
			] } }
		} }
	};
}
function Bl(e, t) {
	let n = _l(t.vue, ["dessus", "profil"], "dessus"), r = G(t.largeur, 20, 2e3, 160), i = G(t.profondeur, 6, 400, 36), a = Math.max(2, r * .03);
	if (n === "profil") {
		let e = r * .33;
		return {
			parts: [{
				name: "filet",
				poly: J([
					[0, 0],
					[0, -e],
					[-i, -e * .8],
					[-i, 0]
				]),
				role: "filet",
				tex: {
					kind: "damier",
					scale: 12,
					contrast: .5
				},
				opacity: .6,
				z: 1
			}, {
				name: "poteau",
				at: [0, 0],
				rect: q([
					a,
					e * 2,
					1
				]),
				off: [0, K(-e / 2)],
				role: "blanc",
				z: 2
			}],
			roles: { filet: "#e2e8f0" }
		};
	}
	let o = [{
		name: "filet",
		at: q([-i / 2, 0]),
		rect: q([
			i,
			r,
			2
		]),
		role: "filet",
		tex: {
			kind: "damier",
			scale: 14,
			contrast: .45
		},
		opacity: .7,
		z: 1
	}];
	return o.push({
		name: "poteau",
		mirror: "y",
		at: q([0, r / 2]),
		circle: K(a),
		role: "blanc",
		z: 3
	}), o.push({
		name: "barre",
		rect: q([
			a * 1.2,
			r,
			a * .6
		]),
		role: "blanc",
		z: 2.5
	}), {
		parts: o,
		roles: { filet: "#e2e8f0" }
	};
}
function Vl(e, t) {
	let n = G(t.largeur, 100, 8e3, 1050), r = G(t.hauteur, 60, 8e3, 680), i = Math.max(2, n * .004), a = Math.round(G(t.bandes, 0, 30, 10)), o = [{
		name: "pelouse",
		rect: q([
			n + i * 8,
			r + i * 8,
			4
		]),
		role: "pelouse",
		tex: {
			kind: "herbe",
			scale: 3,
			contrast: .35
		},
		z: 0,
		relief: !1,
		line: 0
	}];
	for (let e = 0; e < a; e += 2) o.push({
		name: `bande${e}`,
		at: q([-n / 2 + (e + .5) * n / a, 0]),
		rect: q([
			n / a,
			r,
			0
		]),
		role: "bande",
		opacity: .18,
		z: .1,
		relief: !1,
		line: 0
	});
	let s = (e, t, n = !1) => o.push({
		name: e,
		[n ? "poly" : "trait"]: n ? J(t) : { pts: J(t) },
		fill: !1,
		line: K(i),
		stroke: "#f8fafc",
		role: "ligne",
		z: 1,
		relief: !1
	});
	s("bordure", [
		[-n / 2, -r / 2],
		[n / 2, -r / 2],
		[n / 2, r / 2],
		[-n / 2, r / 2]
	], !0), s("mediane", [[0, -r / 2], [0, r / 2]]), o.push({
		name: "rond",
		arc: q([
			r * .14,
			0,
			360,
			i
		]),
		role: "ligne",
		z: 1,
		relief: !1,
		line: 0
	}), o.push({
		name: "point",
		circle: K(i * 1.5),
		role: "ligne",
		z: 1,
		line: 0
	});
	for (let e of [-1, 1]) {
		let t = e * n / 2, i = -e;
		s(`surface${e > 0 ? "D" : "G"}`, [
			[t, -r * .3],
			[t + i * n * .16, -r * .3],
			[t + i * n * .16, r * .3],
			[t, r * .3]
		]), s(`but${e > 0 ? "D" : "G"}zone`, [
			[t, -r * .13],
			[t + i * n * .055, -r * .13],
			[t + i * n * .055, r * .13],
			[t, r * .13]
		]);
	}
	return {
		parts: o,
		roles: {
			pelouse: "#3f8f3a",
			bande: "#ffffff",
			ligne: "#f8fafc"
		}
	};
}
function Hl(e, t) {
	let n = G(t.largeur, 100, 2e4, 1200), r = G(t.epaisseur, 10, 4e3, 140), i = G(t.relief, 0, 400, 18), a = Math.max(6, Math.min(120, Math.round(n / 40))), o = [], s = 0;
	for (let t = 0; t <= a; t++) s = Math.max(-i, Math.min(i, s + e.range(-i, i) * .5)), o.push([-n / 2 + t * n / a, s]);
	let c = [
		...o,
		[n / 2, r],
		[-n / 2, r]
	], l = [...o, ...o.slice().reverse().map(([e, t]) => [e, t + r * .12])];
	return { parts: [{
		name: "terre",
		poly: J(c),
		role: "terre",
		tex: {
			kind: "pierre",
			scale: 2.5,
			contrast: .25
		},
		z: 0,
		relief: !1
	}, {
		name: "herbe",
		poly: J(l),
		role: "sol",
		tex: {
			kind: "herbe",
			scale: 4,
			contrast: .3
		},
		z: 1,
		relief: !1
	}] };
}
function Ul(e, t) {
	let n = G(t.largeur, 100, 2e4, 1600), r = G(t.hauteur, 10, 4e3, 160), i = e.int(4, 8), a = [[n / 2, r * 2], [n / 2, 0]];
	for (let t = i; t >= 0; t--) a.push([-n / 2 + t * n / i, -r * e.range(.3, 1)]);
	return a.push([-n / 2, 0], [-n / 2, r * 2]), {
		parts: [{
			name: "colline",
			blob: J(a),
			role: "colline",
			z: 0,
			relief: !1,
			line: 0
		}],
		roles: { colline: e.pick([
			"#86b37a",
			"#6ea36a",
			"#a3c49a",
			"#7aa8c7"
		]) }
	};
}
function Wl(e, t) {
	let n = G(t.largeur, 40, 6e3, 600), r = Math.round(G(t.rangs, 1, 12, 3)), i = G(t.taille, 3, 60, 9), a = [{
		name: "gradin",
		rect: q([
			n,
			r * i * 2.4,
			2
		]),
		off: [0, K(-(r * i * 2.4) / 2)],
		role: "gradin",
		z: 0,
		relief: !1
	}], o = [
		"#ef4444",
		"#facc15",
		"#22d3ee",
		"#f8fafc",
		"#a855f7",
		"#f97316",
		"#3b82f6",
		"#22c55e"
	], s = { gradin: "#334155" }, c = Math.min(80, Math.floor(n / (i * 2.4))), l = 0;
	for (let t = 0; t < r && l < 110; t++) for (let r = 0; r < c && l < 110; r += Math.max(1, Math.round(c / 36))) {
		let c = `fan${l % o.length}`;
		s[c] = o[l % o.length], a.push({
			name: `fan${l}`,
			at: q([-n / 2 + (r + .5) * i * 2.4 + e.range(-2, 2), -(t + .5) * i * 2.4]),
			circle: K(i * e.range(.8, 1)),
			role: c,
			z: 1 + t * .01,
			line: 0,
			relief: !1
		}), l++;
	}
	return {
		parts: a,
		roles: s,
		clips: { ola: {
			ms: 1600,
			tracks: Object.fromEntries(Array.from({ length: Math.min(l, 40) }, (e, t) => [`fan${t}`, {
				y: [
					0,
					-i * .8,
					0,
					0
				],
				phase: t / 40
			}]))
		} },
		clip: "ola"
	};
}
var Gl = {
	poisson: [
		"#f97316",
		"#facc15",
		"#38bdf8",
		"#f472b6",
		"#a3e635",
		"#2dd4bf"
	],
	banc: [
		"#7dd3fc",
		"#fde68a",
		"#a5f3fc",
		"#bbf7d0",
		"#f9a8d4"
	],
	requin: [
		"#64748b",
		"#475569",
		"#78716c"
	],
	meduse: [
		"#f0abfc",
		"#a5b4fc",
		"#67e8f9",
		"#fda4af"
	],
	anguille: [
		"#365314",
		"#3f6212",
		"#44403c",
		"#1e3a8a"
	],
	raie: [
		"#a8a29e",
		"#78716c",
		"#57534e",
		"#0f766e"
	],
	plongeur: [
		"#0ea5e9",
		"#f97316",
		"#eab308",
		"#ef4444",
		"#22c55e"
	]
};
function Kl(e, t) {
	let n = _l(t.espece, Object.keys(Gl), "poisson"), r = _l(t.vue, ["dessus", "profil"], "dessus"), i = G(t.taille, 4, 600, n === "banc" ? 10 : n === "requin" ? 90 : n === "anguille" ? 70 : n === "raie" ? 60 : n === "plongeur" ? 48 : n === "meduse" ? 30 : 26), a = ml(t.peau) ? t.peau : e.pick(Gl[n]), o = G(t.lueur, 0, 1, n === "banc" || n === "meduse" ? .8 : 0), s = r === "dessus", c = [], l = {}, u = {
		peau: a,
		ventre: "#f8fafc",
		nageoire: a,
		oeil: "#0f172a",
		lueur: "#fef9c3"
	}, d = (e, t, n) => {
		s ? c.push({
			name: "oeil",
			parent: e,
			mirror: "y",
			at: q(t),
			circle: K(n),
			role: "oeil",
			z: 4,
			line: 0
		}) : c.push({
			name: "oeil",
			parent: e,
			at: q([t[0], -Math.abs(t[1]) * .3]),
			circle: K(n),
			role: "oeil",
			z: 4,
			line: 0
		});
	}, f = (e) => s ? i * e * .8 : i * e;
	switch (n) {
		case "banc":
			c.push({
				name: "corps",
				ellipse: q([i * .38, f(.16)]),
				role: "peau",
				z: 2,
				line: 0,
				glow: o,
				relief: !1
			}), c.push({
				name: "queue",
				parent: "corps",
				at: q([-i * .32, 0]),
				poly: J([
					[0, 0],
					[-i * .3, -i * .17],
					[-i * .3, i * .17]
				]),
				role: "peau",
				z: 1,
				line: 0,
				glow: o * .6,
				relief: !1
			}), l = {
				nage: {
					ms: 500,
					tracks: { queue: { r: [-28, 28] } }
				},
				rapide: {
					ms: 220,
					tracks: { queue: { r: [-35, 35] } }
				}
			};
			break;
		case "poisson":
			c.push({
				name: "corps",
				ellipse: q([i * .36, f(.2)]),
				role: "peau",
				z: 2,
				grad: s ? void 0 : [a, "#0f172a"],
				glow: o
			}), c.push({
				name: "queue",
				parent: "corps",
				at: q([-i * .32, 0]),
				poly: J([
					[0, 0],
					[-i * .3, -i * .2],
					[-i * .22, 0],
					[-i * .3, i * .2]
				]),
				role: "nageoire",
				z: 1
			}), s ? c.push({
				name: "nageoire",
				parent: "corps",
				mirror: "y",
				at: q([i * .05, i * .12]),
				rot: 35,
				ellipse: q([i * .1, i * .045]),
				role: "nageoire",
				z: 1.5
			}) : (c.push({
				name: "dorsale",
				parent: "corps",
				at: q([0, -i * .17]),
				poly: J([
					[-i * .15, 0],
					[i * .1, 0],
					[-i * .08, -i * .13]
				]),
				role: "nageoire",
				z: 1.5
			}), c.push({
				name: "ventre",
				parent: "corps",
				at: q([-i * .02, i * .11]),
				ellipse: q([i * .24, i * .05]),
				role: "ventre",
				z: 2.1,
				line: 0,
				relief: !1,
				opacity: .45
			})), d("corps", [i * .22, i * .08], i * .035), l = {
				nage: {
					ms: 700,
					tracks: {
						queue: { r: [-22, 22] },
						corps: { r: [-4, 4] },
						...s ? { nageoire: { r: [20, 45] } } : {}
					}
				},
				rapide: {
					ms: 280,
					tracks: {
						queue: { r: [-32, 32] },
						corps: { r: [-7, 7] }
					}
				}
			};
			break;
		case "requin":
			c.push({
				name: "corps",
				ellipse: q([i * .34, f(.13)]),
				role: "peau",
				z: 2,
				grad: s ? void 0 : [a, "#e2e8f0"],
				gradAngle: 0
			}), c.push({
				name: "tete",
				parent: "corps",
				at: q([i * .3, 0]),
				ellipse: q([i * .16, s ? i * .09 : i * .1]),
				role: "peau",
				z: 2.2
			}), c.push({
				name: "queue",
				parent: "corps",
				at: q([-i * .32, 0]),
				poly: J(s ? [
					[0, 0],
					[-i * .18, -i * .03],
					[-i * .3, -i * .12],
					[-i * .24, 0],
					[-i * .3, i * .12],
					[-i * .18, i * .03]
				] : [
					[0, 0],
					[-i * .26, -i * .2],
					[-i * .16, 0],
					[-i * .22, i * .1]
				]),
				role: "peau",
				z: 1.5
			}), s ? (c.push({
				name: "pectorale",
				parent: "corps",
				mirror: "y",
				at: q([i * .1, i * .08]),
				poly: J([
					[0, 0],
					[-i * .08, i * .18],
					[-i * .14, i * .16]
				]),
				role: "peau",
				z: 1.8
			}), c.push({
				name: "dorsale",
				parent: "corps",
				at: q([0, 0]),
				poly: J([
					[i * .08, 0],
					[-i * .1, -i * .02],
					[-i * .1, i * .02]
				]),
				role: "aileron",
				z: 3,
				line: 0
			}), u.aileron = "#1e293b") : (c.push({
				name: "dorsale",
				parent: "corps",
				at: q([0, -i * .11]),
				poly: J([
					[-i * .08, 0],
					[i * .08, 0],
					[-i * .06, -i * .16]
				]),
				role: "peau",
				z: 1.6
			}), c.push({
				name: "pectorale",
				parent: "corps",
				at: q([i * .1, i * .08]),
				poly: J([
					[0, 0],
					[-i * .06, i * .12],
					[-i * .12, i * .1]
				]),
				role: "peau",
				z: 2.4
			}), c.push({
				name: "machoire",
				parent: "tete",
				at: q([i * .02, i * .05]),
				poly: J([
					[-i * .06, 0],
					[i * .12, 0],
					[i * .1, i * .03],
					[-i * .04, i * .03]
				]),
				role: "ventre",
				z: 2.3
			}), c.push({
				name: "branchies",
				parent: "tete",
				at: q([-i * .08, 0]),
				trait: { pts: J([[0, -i * .04], [0, i * .04]]) },
				role: "oeil",
				z: 2.5,
				line: 1
			})), d("tete", [i * .06, i * .05], i * .018), l = {
				nage: {
					ms: 1400,
					tracks: {
						queue: { r: [-16, 16] },
						corps: { r: [-3, 3] },
						tete: { r: [2, -2] }
					}
				},
				rapide: {
					ms: 600,
					tracks: {
						queue: { r: [-26, 26] },
						corps: { r: [-5, 5] }
					}
				},
				morsure: {
					ms: 380,
					loop: !1,
					then: "nage",
					tracks: s ? {
						tete: {
							sx: [
								1,
								1.25,
								.9,
								1
							],
							sy: [
								1,
								.85,
								1.1,
								1
							]
						},
						corps: { x: q([
							0,
							i * .06,
							0
						]) }
					} : {
						machoire: { r: [
							0,
							25,
							0
						] },
						tete: { r: [
							0,
							-10,
							0
						] },
						corps: { x: q([
							0,
							i * .06,
							0
						]) }
					}
				}
			};
			break;
		case "meduse":
			if (s) {
				c.push({
					name: "cloche",
					circle: K(i * .35),
					role: "peau",
					z: 2,
					grad: ["#ffffff", a],
					glow: o,
					opacity: .85
				}), c.push({
					name: "coeur",
					parent: "cloche",
					star: [
						4,
						K(i * .12),
						K(i * .05)
					],
					role: "lueur",
					z: 2.5,
					glow: Math.max(.4, o),
					line: 0
				});
				for (let e = 0; e < 6; e++) {
					let t = e / 6 * Math.PI * 2;
					c.push({
						name: `tentacule${e}`,
						parent: "cloche",
						at: q([Math.cos(t) * i * .3, Math.sin(t) * i * .3]),
						rot: t * 180 / Math.PI - 90,
						trait: {
							pts: J([
								[0, 0],
								[i * .05, i * .15],
								[0, i * .3]
							]),
							smooth: !0
						},
						role: "peau",
						z: 1,
						line: 1.2,
						opacity: .7
					});
				}
				l = { nage: {
					ms: 1600,
					tracks: {
						cloche: { s: [
							1,
							.86,
							1
						] },
						...Object.fromEntries(Array.from({ length: 6 }, (e, t) => [`tentacule${t}`, {
							s: [
								1,
								1.15,
								1
							],
							phase: t / 6
						}]))
					}
				} };
			} else {
				c.push({
					name: "cloche",
					blob: J([
						[-i * .35, 0],
						[-i * .3, -i * .25],
						[0, -i * .38],
						[i * .3, -i * .25],
						[i * .35, 0]
					]),
					role: "peau",
					z: 2,
					grad: ["#ffffff", a],
					glow: o,
					opacity: .85
				});
				for (let e = 0; e < 6; e++) c.push({
					name: `tentacule${e}`,
					parent: "cloche",
					at: q([-i * .28 + e * i * .56 / 5, 0]),
					trait: {
						pts: J([
							[0, 0],
							[i * .04, i * .25],
							[-i * .03, i * .5],
							[i * .02, i * .7]
						]),
						smooth: !0
					},
					role: "peau",
					z: 1,
					line: 1.2,
					opacity: .7
				});
				l = { nage: {
					ms: 1600,
					tracks: {
						cloche: {
							sy: [
								1,
								.8,
								1
							],
							sx: [
								1,
								1.1,
								1
							]
						},
						...Object.fromEntries(Array.from({ length: 6 }, (e, t) => [`tentacule${t}`, {
							r: [-8, 8],
							phase: t / 6
						}]))
					}
				} };
			}
			u.lueur = "#fef08a";
			break;
		case "anguille": {
			let e = i / 6, t = i * .07, n = "";
			for (let r = 0; r < 6; r++) {
				let a = r === 0 ? "tete" : `segment${r}`;
				c.push({
					name: a,
					...n ? { parent: n } : {},
					at: q(n ? [-e, 0] : [i * .42, 0]),
					rot: 0,
					ellipse: q([e * .62, t * (1 - r * .1)]),
					role: r === 0 || r % 2 ? "peau" : "peau2",
					z: 2 + (6 - r) * .01
				}), n = a;
			}
			c.push({
				name: "nageoire",
				parent: n,
				at: q([-e * .5, 0]),
				poly: J([
					[0, -t * .5],
					[-e * .6, 0],
					[0, t * .5]
				]),
				role: "nageoire",
				z: 1.9
			}), d("tete", [e * .25, t * .5], t * .28), u.peau2 = a;
			let r = Object.fromEntries(Array.from({ length: 5 }, (e, t) => [`segment${t + 1}`, {
				r: [-14, 14],
				phase: (t + 1) / 6
			}]));
			l = {
				nage: {
					ms: 1100,
					tracks: {
						tete: { r: [-5, 5] },
						...r
					}
				},
				rapide: {
					ms: 500,
					tracks: {
						tete: { r: [-7, 7] },
						...r
					}
				},
				morsure: {
					ms: 340,
					loop: !1,
					then: "nage",
					tracks: { tete: {
						x: q([
							0,
							i * .08,
							0
						]),
						sx: [
							1,
							1.2,
							1
						]
					} }
				}
			};
			break;
		}
		case "raie":
			s ? (c.push({
				name: "corps",
				blob: J([
					[i * .32, 0],
					[i * .05, -i * .42],
					[-i * .2, -i * .1],
					[-i * .22, 0],
					[-i * .2, i * .1],
					[i * .05, i * .42]
				]),
				role: "peau",
				z: 2,
				tex: {
					kind: "pois",
					scale: .6,
					color2: "#f8fafc"
				}
			}), c.push({
				name: "aileL",
				parent: "corps",
				at: q([i * .02, -i * .25]),
				ellipse: q([i * .12, i * .14]),
				role: "peau",
				z: 2.1,
				line: 0,
				relief: !1
			}), c.push({
				name: "aileR",
				parent: "corps",
				at: q([i * .02, i * .25]),
				ellipse: q([i * .12, i * .14]),
				role: "peau",
				z: 2.1,
				line: 0,
				relief: !1
			})) : c.push({
				name: "corps",
				blob: J([
					[i * .32, 0],
					[0, -i * .07],
					[-i * .22, -i * .02],
					[-i * .22, i * .02],
					[0, i * .03]
				]),
				role: "peau",
				z: 2
			}), c.push({
				name: "queue",
				parent: "corps",
				at: q([-i * .2, 0]),
				trait: {
					pts: J([
						[0, 0],
						[-i * .25, i * .02],
						[-i * .5, -i * .02]
					]),
					smooth: !0
				},
				role: "peau",
				z: 1,
				line: 1.5
			}), d("corps", [i * .18, i * .06], i * .02), l = { nage: {
				ms: 1800,
				tracks: s ? {
					aileL: { sy: [
						1,
						.6,
						1
					] },
					aileR: { sy: [
						1,
						.6,
						1
					] },
					corps: { sy: [
						1,
						.9,
						1
					] },
					queue: { r: [-10, 10] }
				} : {
					corps: { y: q([
						0,
						-i * .04,
						0
					]) },
					queue: { r: [-10, 10] }
				}
			} };
			break;
		case "plongeur": {
			let e = i * .11;
			Object.assign(u, {
				combinaison: "#0f172a",
				bande: a,
				bouteille: "#facc15",
				palme: a,
				lampe: "#fef9c3"
			}), s ? (c.push({
				name: "corps",
				ellipse: q([i * .2, e]),
				role: "combinaison",
				z: 2
			}), c.push({
				name: "bande",
				parent: "corps",
				at: q([i * .04, 0]),
				rect: q([
					i * .05,
					e * 2,
					1
				]),
				role: "bande",
				z: 2.1,
				line: 0
			}), c.push({
				name: "bouteille",
				parent: "corps",
				at: q([-i * .03, 0]),
				ellipse: q([i * .13, e * .55]),
				role: "bouteille",
				z: 3
			}), c.push({
				name: "tete",
				parent: "corps",
				at: q([i * .24, 0]),
				circle: K(e * .95),
				role: "combinaison",
				z: 2.5
			}), c.push({
				name: "masque",
				parent: "tete",
				at: q([e * .5, 0]),
				ellipse: q([e * .35, e * .7]),
				role: "lampe",
				z: 2.6,
				glow: .3
			}), c.push({
				name: "lampe",
				parent: "tete",
				at: q([e * .95, 0]),
				circle: K(e * .3),
				role: "lampe",
				z: 2.7,
				glow: 1,
				line: 0
			}), c.push({
				name: "bras",
				parent: "corps",
				mirror: "y",
				at: q([i * .12, e * .85]),
				rot: -70,
				capsule: q([e * .38, i * .2]),
				off: q([0, i * .1]),
				role: "combinaison",
				z: 1.8
			}), c.push({
				name: "jambe",
				parent: "corps",
				mirror: "y",
				at: q([-i * .16, e * .5]),
				rot: 85,
				capsule: q([e * .45, i * .24]),
				off: q([0, i * .12]),
				role: "combinaison",
				z: 1.6
			}), c.push({
				name: "palme",
				parent: "jambe",
				at: q([0, i * .24]),
				poly: J([
					[-e * .5, 0],
					[e * .5, 0],
					[e * .8, i * .18],
					[-e * .8, i * .18]
				]),
				role: "palme",
				z: 1.5
			}), l = {
				nage: {
					ms: 900,
					tracks: {
						jambe: { r: [-12, 12] },
						palme: { r: [-18, 18] },
						bras: { r: [-6, 6] },
						corps: { r: [-3, 3] }
					}
				},
				rapide: {
					ms: 450,
					tracks: {
						jambe: { r: [-22, 22] },
						palme: { r: [-30, 30] },
						bras: { r: [-14, 14] }
					}
				},
				eclat: {
					ms: 500,
					loop: !1,
					then: "nage",
					tracks: {
						lampe: { s: [
							1,
							3,
							1
						] },
						masque: { s: [
							1,
							1.3,
							1
						] }
					}
				}
			}) : (c.push({
				name: "corps",
				ellipse: q([i * .22, e * .9]),
				role: "combinaison",
				z: 2
			}), c.push({
				name: "bande",
				parent: "corps",
				at: q([i * .04, 0]),
				rect: q([
					i * .05,
					e * 1.8,
					1
				]),
				role: "bande",
				z: 2.1,
				line: 0
			}), c.push({
				name: "bouteille",
				parent: "corps",
				at: q([-i * .02, -e * .95]),
				ellipse: q([i * .14, e * .48]),
				role: "bouteille",
				z: 1.9
			}), c.push({
				name: "tete",
				parent: "corps",
				at: q([i * .26, -e * .2]),
				circle: K(e * .95),
				role: "combinaison",
				z: 2.5
			}), c.push({
				name: "masque",
				parent: "tete",
				at: q([e * .55, 0]),
				ellipse: q([e * .35, e * .55]),
				role: "lampe",
				z: 2.6,
				glow: .3
			}), c.push({
				name: "lampe",
				parent: "tete",
				at: q([e * .25, -e * .85]),
				circle: K(e * .28),
				role: "lampe",
				z: 2.7,
				glow: 1,
				line: 0
			}), c.push({
				name: "bras",
				parent: "corps",
				mirror: "z",
				at: q([i * .12, e * .1]),
				rot: -65,
				capsule: q([e * .38, i * .2]),
				off: q([0, i * .1]),
				role: "combinaison",
				z: 2.2
			}), c.push({
				name: "jambe",
				parent: "corps",
				mirror: "z",
				at: q([-i * .18, e * .2]),
				rot: 80,
				capsule: q([e * .45, i * .24]),
				off: q([0, i * .12]),
				role: "combinaison",
				z: 2.1
			}), c.push({
				name: "palme",
				parent: "jambe",
				at: q([0, i * .24]),
				poly: J([
					[-e * .4, 0],
					[e * .4, 0],
					[e * .6, i * .18],
					[-e * .6, i * .18]
				]),
				role: "palme",
				z: 2.05
			}), l = {
				nage: {
					ms: 900,
					tracks: {
						jambe: { r: [-16, 16] },
						palme: { r: [-22, 22] },
						bras: { r: [-6, 6] }
					}
				},
				rapide: {
					ms: 450,
					tracks: {
						jambe: { r: [-26, 26] },
						palme: { r: [-34, 34] },
						bras: { r: [-14, 14] }
					}
				},
				eclat: {
					ms: 500,
					loop: !1,
					then: "nage",
					tracks: { lampe: { s: [
						1,
						3,
						1
					] } }
				}
			});
			break;
		}
	}
	return {
		parts: c,
		clips: l,
		clip: "nage",
		roles: u
	};
}
var ql = {
	personnage: {
		doc: "Personnage ou créature articulé, vue profil (regard +x), face ou dessus (regard +x) ; clips idle marche course controle tir passe tacle chute saut joie plongeon",
		params: {
			vue: "profil|face|dessus",
			espece: Object.keys(yl).join("|"),
			taille: "hauteur en px (défaut 64)",
			corpulence: "0.75..1.35",
			grosseTete: "0.26..0.42",
			tete: "ronde|ovale|carree|large",
			oreilles: "aucune|rondes|pointues|longues|humaines|antennes",
			queue: "aucune|courte|longue|touffue",
			cornes: "aucune|petites|grandes",
			cheveux: "aucun|court|epis|crete|bol",
			yeux: "ronds|grands|amande|globes|visiere",
			museau: "0..1",
			numero: "texte court (dos / poitrine)",
			peau: "#rrggbb"
		},
		build: Al
	},
	animal: {
		doc: "Animal à quatre pattes, vue profil ou dessus ; clips idle marche course assis (saut en profil)",
		params: {
			vue: "profil|dessus",
			taille: "px",
			longueur: "1.1..1.9",
			oreilles: "pointues|rondes|tombantes",
			queue: "courte|longue|touffue",
			peau: "#rrggbb"
		},
		build: jl
	},
	arbre: {
		doc: "Arbre (profil ou dessus) ; clip vent en profil",
		params: {
			vue: "profil|dessus",
			taille: "px",
			forme: "rond|sapin|boules|palmier"
		},
		build: Ml
	},
	buisson: {
		doc: "Buisson (profil), fleurs possibles",
		params: {
			taille: "px",
			fleurs: "booléen"
		},
		build: Nl
	},
	rocher: {
		doc: "Rocher (profil)",
		params: { taille: "px" },
		build: Pl
	},
	maison: {
		doc: "Maison (façade de profil, toit vu de dessus)",
		params: {
			vue: "profil|dessus",
			largeur: "px",
			hauteur: "px",
			toit: "pente|plat|pointu",
			cheminee: "booléen"
		},
		build: Fl
	},
	nuage: {
		doc: "Nuage ; clip derive",
		params: { taille: "px" },
		build: Il
	},
	fleur: {
		doc: "Fleur ; clip vent",
		params: { taille: "px" },
		build: Ll
	},
	herbe: {
		doc: "Touffe d'herbe ; clip vent",
		params: { taille: "px" },
		build: Rl
	},
	ballon: {
		doc: "Ballon de foot ; clip roule",
		params: { taille: "rayon px (défaut 8)" },
		build: zl
	},
	but: {
		doc: "But de foot (dessus : ouverture vers +x ; profil)",
		params: {
			vue: "dessus|profil",
			largeur: "px",
			profondeur: "px"
		},
		build: Bl
	},
	terrain: {
		doc: "Terrain de foot vu de dessus (pelouse à bandes, lignes, surfaces)",
		params: {
			largeur: "px",
			hauteur: "px",
			bandes: "nombre"
		},
		build: Vl
	},
	sol: {
		doc: "Sol de profil (herbe sur terre, relief)",
		params: {
			largeur: "px",
			epaisseur: "px",
			relief: "px"
		},
		build: Hl
	},
	collines: {
		doc: "Collines d'arrière-plan (profil)",
		params: {
			largeur: "px",
			hauteur: "px"
		},
		build: Ul
	},
	foule: {
		doc: "Gradin et supporters ; clip ola",
		params: {
			largeur: "px",
			rangs: "1..12",
			taille: "px"
		},
		build: Wl
	},
	marin: {
		doc: "Créature marine ou plongeur, vue dessus (regard +x, défaut) ou profil, origine au centre ; clips nage rapide (+ morsure : requin, anguille ; eclat : plongeur, la lampe s'allume). banc = poisson en 2 pièces pour des centaines de copies (sonic-swarm)",
		params: {
			espece: Object.keys(Gl).join("|"),
			vue: "dessus|profil",
			taille: "longueur en px",
			peau: "#rrggbb",
			lueur: "0..1 (pièces lumineuses ; banc et méduse : 0,8)"
		},
		build: Kl
	}
}, Jl = [
	"rect",
	"ellipse",
	"circle",
	"capsule",
	"poly",
	"blob",
	"path",
	"star",
	"arc",
	"trait",
	"text"
], Yl = [
	"r",
	"x",
	"y",
	"s",
	"sx",
	"sy",
	"o"
], Y = {
	models: 64,
	partsPerModel: 120,
	points: 256,
	entries: 2e3,
	placements: 3e3,
	named: 300,
	parts: 3e4,
	namedParts: 6e3,
	clips: 32,
	keys: 32,
	layers: 12,
	text: 40
}, Xl = {
	peau: "#f2c29b",
	maillot: "#2563eb",
	short: "#1e293b",
	chaussette: "#f8fafc",
	chaussure: "#111827",
	cheveux: "#3b2416",
	oeil: "#ffffff",
	pupille: "#111827",
	accent: "#facc15",
	bois: "#8b5a2b",
	feuillage: "#3f9d4a",
	pierre: "#9ca3af",
	sol: "#6b8f4e",
	terre: "#8b6b47",
	eau: "#38bdf8",
	blanc: "#f8fafc",
	noir: "#0f172a",
	ligne: "#f8fafc"
}, X = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t, Z = (e, t, n) => e < t ? t : e > n ? n : e, Zl = (e) => Z(Math.abs(e), .01, 2e4);
function Ql(e, t) {
	return Array.isArray(e) ? [X(e[0], t[0]), X(e[1], t[1])] : [...t];
}
function $l(e) {
	return typeof e == "number" && Number.isFinite(e) ? [e, e] : Ql(e, [1, 1]);
}
var eu = [
	14,
	24,
	40
];
function tu(e, t, n, r = []) {
	for (let i = 0; i < n; i++) {
		let a = i / n * Math.PI * 2;
		r.push(Math.cos(a) * e, Math.sin(a) * t);
	}
	return r;
}
function nu(e, t, n, r) {
	let i = e / 2, a = t / 2;
	if (n = Math.min(n, i, a), n <= .01) return [
		-i,
		-a,
		i,
		-a,
		i,
		a,
		-i,
		a
	];
	let o = Math.max(2, Math.round(r / 4)), s = [], c = [
		[
			i - n,
			-a + n,
			-Math.PI / 2
		],
		[
			i - n,
			a - n,
			0
		],
		[
			-i + n,
			a - n,
			Math.PI / 2
		],
		[
			-i + n,
			-a + n,
			Math.PI
		]
	];
	for (let [e, t, r] of c) for (let i = 0; i <= o; i++) {
		let a = r + i / o * (Math.PI / 2);
		s.push(e + Math.cos(a) * n, t + Math.sin(a) * n);
	}
	return s;
}
function ru(e, t, n = !0) {
	let r = e.length, i = [], a = Math.max(2, Math.round(t / 6)), o = n ? r : r - 1;
	for (let t = 0; t < o; t++) {
		let o = e[n ? (t - 1 + r) % r : Math.max(0, t - 1)], s = e[t], c = e[n ? (t + 1) % r : t + 1], l = e[n ? (t + 2) % r : Math.min(r - 1, t + 2)];
		for (let e = 0; e < a; e++) {
			let t = e / a, n = t * t, r = n * t, u = (e, i, a, o) => .5 * (2 * i + (-e + a) * t + (2 * e - 5 * i + 4 * a - o) * n + (-e + 3 * i - 3 * a + o) * r);
			i.push(u(o[0], s[0], c[0], l[0]), u(o[1], s[1], c[1], l[1]));
		}
	}
	return n || i.push(e[r - 1][0], e[r - 1][1]), i;
}
function iu(e, t) {
	let n = e.match(/[MLHVQCZmlhvqcz]|-?\d*\.?\d+(?:e-?\d+)?/g);
	if (!n || n.length > 2e3) return null;
	let r = [], i = 0, a = "", o = 0, s = 0, c = 0, l = 0, u = !1, d = () => Number(n[i++]), f = Math.max(3, Math.round(t / 3));
	for (; i < n.length;) {
		let e = i;
		/[A-Za-z]/.test(n[i]) && (a = n[i++]);
		let t = a === a.toLowerCase(), p = a.toUpperCase();
		if (p === "Z") u = !0, o = c, s = l, a = t ? "l" : "L", i === e && i++;
		else if (i >= n.length || /[A-Za-z]/.test(n[i])) i === e && i++;
		else {
			if (p === "M" || p === "L") {
				let e = d() + (t ? o : 0), n = d() + (t ? s : 0);
				o = e, s = n, p === "M" && (c = o, l = s, a = t ? "l" : "L"), r.push(o, s);
			} else if (p === "H") o = d() + (t ? o : 0), r.push(o, s);
			else if (p === "V") s = d() + (t ? s : 0), r.push(o, s);
			else if (p === "Q") {
				let e = d() + (t ? o : 0), n = d() + (t ? s : 0), i = d() + (t ? o : 0), a = d() + (t ? s : 0);
				for (let t = 1; t <= f; t++) {
					let c = t / f, l = 1 - c;
					r.push(l * l * o + 2 * l * c * e + c * c * i, l * l * s + 2 * l * c * n + c * c * a);
				}
				o = i, s = a;
			} else if (p === "C") {
				let e = d() + (t ? o : 0), n = d() + (t ? s : 0), i = d() + (t ? o : 0), a = d() + (t ? s : 0), c = d() + (t ? o : 0), l = d() + (t ? s : 0);
				for (let t = 1; t <= f; t++) {
					let u = t / f, d = 1 - u;
					r.push(d * d * d * o + 3 * d * d * u * e + 3 * d * u * u * i + u * u * u * c, d * d * d * s + 3 * d * d * u * n + 3 * d * u * u * a + u * u * u * l);
				}
				o = c, s = l;
			} else i++;
			if (i === e && i++, r.length / 2 > Y.points) break;
			if (!r.every(Number.isFinite)) return null;
		}
	}
	return r.length >= 4 ? {
		pts: r,
		closed: u
	} : null;
}
function au(e, t, n, r) {
	let i = Jl.filter((t) => e[t] !== void 0);
	if (!i.length) return null;
	i.length > 1 && r.push({
		path: n,
		message: `une seule forme par pièce (${i.join(", ")}) : ${i[0]} retenue`
	});
	let a = i[0], o = e[a], s = (e) => (Array.isArray(e) ? e : typeof e == "number" ? [e] : []).filter((e) => typeof e == "number" && Number.isFinite(e)), c = (e) => (Array.isArray(e) ? e : []).filter((e) => Array.isArray(e) && e.length >= 2 && Number.isFinite(e[0]) && Number.isFinite(e[1])).slice(0, Y.points), l = [], u = !0;
	switch (a) {
		case "rect": {
			let e = s(o);
			l = nu(Zl(X(e[0], 20)), Zl(X(e[1], X(e[0], 20))), Math.max(0, X(e[2], 0)), t);
			break;
		}
		case "circle": {
			let e = Zl(X(s(o)[0], 10));
			l = tu(e, e, t);
			break;
		}
		case "ellipse": {
			let e = s(o);
			l = tu(Zl(X(e[0], 10)), Zl(X(e[1], X(e[0], 10))), t);
			break;
		}
		case "capsule": {
			let e = s(o), n = Zl(X(e[0], 5)), r = Math.max(0, X(e[1], 20));
			l = nu(n * 2, r + n * 2, n, t * 2);
			break;
		}
		case "star": {
			let e = s(o), t = Z(Math.round(X(e[0], 5)), 3, 32), n = Zl(X(e[1], 10)), r = Zl(X(e[2], n * .45));
			for (let e = 0; e < t * 2; e++) {
				let i = e / (t * 2) * Math.PI * 2 - Math.PI / 2, a = e % 2 ? r : n;
				l.push(Math.cos(i) * a, Math.sin(i) * a);
			}
			break;
		}
		case "arc": {
			let e = s(o), n = Zl(X(e[0], 20)), r = X(e[1], 0) * T, i = X(e[2], 180) * T, a = Zl(X(e[3], 4)), c = Math.max(4, Math.round(t * Math.abs(i - r) / (Math.PI * 2)));
			for (let e = 0; e <= c; e++) {
				let t = r + (i - r) * e / c;
				l.push(Math.cos(t) * (n + a / 2), Math.sin(t) * (n + a / 2));
			}
			for (let e = c; e >= 0; e--) {
				let t = r + (i - r) * e / c;
				l.push(Math.cos(t) * (n - a / 2), Math.sin(t) * (n - a / 2));
			}
			break;
		}
		case "poly": {
			let e = c(o);
			if (e.length < 3) return r.push({
				path: n,
				message: "poly : au moins 3 points [x, y]"
			}), null;
			l = e.flatMap((e) => [e[0], e[1]]);
			break;
		}
		case "blob": {
			let e = c(o && typeof o == "object" && !Array.isArray(o) ? o.pts : o);
			if (e.length < 3) return r.push({
				path: n,
				message: "blob : au moins 3 points [x, y]"
			}), null;
			l = ru(e, t);
			break;
		}
		case "trait": {
			let e = o && typeof o == "object" && !Array.isArray(o) ? o : { pts: o }, i = c(e.pts);
			if (i.length < 2) return r.push({
				path: n,
				message: "trait : au moins 2 points [x, y]"
			}), null;
			l = e.smooth ? ru(i, t, !1) : i.flatMap((e) => [e[0], e[1]]), u = !1;
			break;
		}
		case "path": {
			let e = typeof o == "string" ? iu(o, t) : null;
			if (!e) return r.push({
				path: n,
				message: "path : chemin SVG invalide (commandes M L H V Q C Z)"
			}), null;
			l = e.pts, u = e.closed;
			break;
		}
		case "text": {
			let t = typeof o == "string" ? { text: o } : o && typeof o == "object" ? o : {}, n = String(t.text ?? "").slice(0, Y.text), r = Z(X(t.size, 16), 4, 400), i = Ql(e.off, [0, 0]), s = n.length * r * .3;
			return {
				kind: a,
				pts: [
					i[0] - s,
					i[1] - r / 2,
					i[0] + s,
					i[1] - r / 2,
					i[0] + s,
					i[1] + r / 2,
					i[0] - s,
					i[1] + r / 2
				],
				closed: !0,
				text: n,
				size: r
			};
		}
	}
	l.length / 2 > Y.points && (l = l.slice(0, Y.points * 2));
	let d = Ql(e.off, [0, 0]);
	if (d[0] || d[1]) for (let e = 0; e < l.length; e += 2) l[e] += d[0], l[e + 1] += d[1];
	return {
		kind: a,
		pts: l,
		closed: u
	};
}
function ou(e, t, n, r, i, a) {
	let o = `models.${e}`;
	if (t.gen !== void 0) {
		if (s(t.gen)) return cu(e, t, a);
		a.push({
			path: `${o}.gen`,
			message: `générateur inconnu « ${String(t.gen)} » (${S.join(", ")})`
		});
	}
	let c = null;
	if (typeof t.preset == "string") {
		let n = ae(ql, t.preset);
		n ? c = n.build(new w(`${t.seed ?? e}`), t.params && typeof t.params == "object" ? t.params : {}) : a.push({
			path: `${o}.preset`,
			message: `préréglage inconnu « ${t.preset} » (${Object.keys(ql).join(", ")})`
		});
	}
	let l = [...c?.parts ?? []];
	for (let e of Array.isArray(t.parts) ? t.parts : []) {
		if (!e || typeof e != "object") continue;
		let t = typeof e.name == "string" ? l.findIndex((t) => t.name === e.name) : -1;
		if (t >= 0) {
			let n = { ...l[t] };
			if (Jl.some((t) => e[t] !== void 0)) for (let e of Jl) delete n[e];
			l[t] = {
				...n,
				...e
			};
		} else l.push(e);
	}
	let u = [], f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map(), v = (e, t, n) => {
		u.length >= Y.partsPerModel ? a.push({
			path: n,
			message: `plus de ${Y.partsPerModel} pièces : ignorée`
		}) : f.has(e.name) ? a.push({
			path: n,
			message: `nom de pièce en double « ${e.name} »`
		}) : (f.set(e.name, u.length), u.push(e), _.set(e, t));
	};
	l.forEach((e, t) => {
		let n = `${o}.parts.${t}`, r = typeof e.name == "string" && e.name ? e.name.replace(/[^\w-]/g, "") : `piece${t}`, s = typeof e.parent == "string" ? e.parent : "", c = Array.isArray(e.grad) && e.grad.length >= 2 && me(e.grad[0]) && me(e.grad[1]) ? [e.grad[0], e.grad[1]] : null, l = (t, r, i, o, s, l) => ({
			name: t,
			parent: -1,
			at: r,
			rot: i,
			scale: $l(e.scale),
			z: o,
			role: typeof e.role == "string" ? e.role : "",
			color: me(e.color) ? e.color : "",
			grad: c,
			gradAngle: X(e.gradAngle, 0),
			tex: d(e.tex, (e) => a.push({
				path: `${n}.tex`,
				message: e
			})),
			line: Z(X(e.line, -1), -1, 40),
			stroke: me(e.stroke) ? e.stroke : "",
			fill: e.fill !== !1,
			relief: typeof e.relief == "boolean" ? e.relief : null,
			glow: Z(X(e.glow, 0), 0, 1),
			opacity: Z(X(e.opacity, 1), 0, 1),
			shade: s,
			hidden: e.hidden === !0,
			shape: l
		}), u = au(e, i, n, a), _ = Ql(e.at, [0, 0]), y = X(e.rot, 0) * T, b = X(e.z, t * .001), x = s !== "" && p.has(s) && !f.has(s) ? m.get(s) : null, S = e.mirror === "x" || e.mirror === "y" || e.mirror === "z" ? e.mirror : x;
		if (S) {
			let t = x ? h.get(s) : null, i = X(e.mirrorZ, t ? t.mz : S === "z" ? -1 : 0), a = Z(X(e.mirrorShade, t ? t.ms : S === "z" ? -.18 : 0), -1, 1), o = S === "x" ? 0 : 1, c = u && S !== "z" ? {
				...u,
				pts: u.pts.map((e, t) => t % 2 === o ? -e : e)
			} : u, d = S === "x" ? [-_[0], _[1]] : S === "y" ? [_[0], -_[1]] : [_[0], _[1]];
			v(l(`${r}L`, _, y, b, 0, u), s, n), v(l(`${r}R`, d, S === "z" ? y : -y, b + i, a, c), s, n), p.set(r, [`${r}L`, `${r}R`]), m.set(r, S), h.set(r, {
				mz: i,
				ms: a
			});
		} else if (e.repeat && typeof e.repeat == "object") {
			let t = Z(Math.round(X(e.repeat.n, 2)), 1, 64), i = Ql(e.repeat.at, [0, 0]), a = X(e.repeat.rot, 0) * T, o = [];
			for (let e = 0; e < t; e++) o.push(`${r}${e}`), v(l(`${r}${e}`, [_[0] + i[0] * e, _[1] + i[1] * e], y + a * e, b + e * 1e-4, 0, u), s, n);
			g.set(r, o);
		} else v(l(r, _, y, b, 0, u), s, n);
	});
	for (let e of u) {
		let t = _.get(e);
		if (!t) continue;
		let n = f.get(t);
		n === void 0 && p.has(t) && (n = f.get(p.get(t)[+!!e.name.endsWith("R")])), n === void 0 || n === f.get(e.name) ? a.push({
			path: `${o}.parts.${e.name}`,
			message: `parent inconnu « ${t} »`
		}) : e.parent = n;
	}
	let y = [], b = new Uint8Array(u.length), x = (e) => {
		b[e] !== 2 && (b[e] === 1 ? (u[e].parent = -1, a.push({
			path: `${o}.parts.${u[e].name}`,
			message: "cycle de parents : pièce détachée"
		})) : (b[e] = 1, u[e].parent >= 0 && x(u[e].parent), b[e] = 2, y.push(e)));
	};
	u.forEach((e, t) => x(t));
	let C = /* @__PURE__ */ new Map();
	y.forEach((e, t) => C.set(e, t));
	let ee = y.map((e) => ({
		...u[e],
		parent: u[e].parent >= 0 ? C.get(u[e].parent) : -1
	})), E = new Map(ee.map((e, t) => [e.name, t])), D = /* @__PURE__ */ new Map(), te = t.clips && typeof t.clips == "object" ? t.clips : {}, ne = {
		...c?.clips ?? {},
		...te
	}, re = 0;
	for (let [e, t] of Object.entries(ne)) {
		if (!t || typeof t != "object") continue;
		if (++re > Y.clips) break;
		let n = [];
		for (let [r, i] of Object.entries(t.tracks ?? {})) {
			if (!i || typeof i != "object") continue;
			let t = X(i.phase, 0), s = [];
			if (E.has(r)) s.push({
				i: E.get(r),
				phase: t,
				flip: !1
			});
			else if (p.has(r)) {
				let [e, n] = p.get(r), a = m.get(r);
				s.push({
					i: E.get(e),
					phase: t,
					flip: !1
				}, {
					i: E.get(n),
					phase: t + (i.sync ? 0 : .5),
					flip: a !== "z"
				}), a === "y" && (s[s.length - 1].flipY = !0);
			} else if (g.has(r)) {
				let e = g.get(r);
				e.forEach((n, r) => s.push({
					i: E.get(n),
					phase: t + (i.sync ? 0 : r / e.length),
					flip: !1
				}));
			} else {
				Object.prototype.hasOwnProperty.call(te, e) && a.push({
					path: `${o}.clips.${e}.tracks.${r}`,
					message: "pièce inconnue"
				});
				continue;
			}
			Yl.forEach((e, t) => {
				let r = i[e];
				if (!Array.isArray(r)) return;
				let a = r.filter((e) => typeof e == "number" && Number.isFinite(e)).slice(0, Y.keys);
				if (!a.length) return;
				let o = t === 0 ? a.map((e) => e * T) : a;
				for (let e of s) {
					if (e.i === void 0) continue;
					let r = e.flip && (t === 0 || t === 1 && !e.flipY || t === 2 && e.flipY);
					n.push({
						part: e.i,
						ch: t,
						keys: r ? o.map((e) => -e) : o,
						phase: e.phase
					});
				}
			});
		}
		D.set(e, {
			name: e,
			ms: Z(X(t.ms, 800), 30, 6e4),
			loop: t.loop !== !1,
			then: typeof t.then == "string" ? t.then : "",
			smooth: t.ease !== "linear",
			tracks: n,
			action: "",
			move: null
		});
	}
	let ie = {};
	for (let e of ee) if (e.role && !Object.prototype.hasOwnProperty.call(ie, e.role)) {
		let t = ae(c?.roles, e.role);
		ie[e.role] = ae(r, e.role) ?? (me(t) ? t : void 0) ?? ae(n, e.role) ?? "#94a3b8";
	}
	return {
		name: e,
		sig: "",
		parts: ee,
		clips: D,
		clip: typeof t.clip == "string" ? t.clip : c?.clip ?? (D.has("idle") ? "idle" : ""),
		roles: ie,
		height: c?.height ?? 0,
		shadow: c?.shadow ?? null,
		gen: null,
		issues: []
	};
}
var su = [
	"profil",
	"face",
	"dessus",
	"plongee"
];
function cu(e, t, n) {
	let r = `models.${e}`, i = t.params && typeof t.params == "object" && !Array.isArray(t.params) ? { ...t.params } : {}, a = le({ models: { [e]: {
		gen: t.gen,
		params: i,
		seed: t.seed ?? e,
		clips: t.clips,
		clip: t.clip
	} } });
	for (let e of a.issues) n.push({
		path: e.path,
		message: e.message
	});
	let o = a.models.get(e);
	t.parts !== void 0 && n.push({
		path: `${r}.parts`,
		message: "ignorées : un modèle gen n'a que ses os"
	});
	let s = su.includes(String(t.vue)) ? t.vue : "profil";
	t.vue !== void 0 && s !== t.vue && n.push({
		path: `${r}.vue`,
		message: `vue inconnue (${su.join(", ")})`
	});
	let c = String(t.gen).split(".")[0], l = c === "character" ? 1.7 : c === "animal" ? .8 : c === "tree" ? 6 : c === "building" ? 7 : 1, u = Z(X(t.taille, 64), 4, 2e3), d = /* @__PURE__ */ new Map();
	for (let [e, t] of o.clips) d.set(e, {
		...t,
		tracks: []
	});
	return {
		name: e,
		sig: "",
		parts: [],
		clips: d,
		clip: o.clip,
		roles: { ...o.roles },
		height: 0,
		shadow: null,
		gen: {
			id: String(t.gen),
			params: i,
			seed: `${t.seed ?? e}`,
			rig: o.gen.rig,
			view: s,
			pxPerM: u / l,
			pitch: Z(X(t.pitch, s === "dessus" ? 90 : 55), 20, 90),
			model3: o
		},
		issues: []
	};
}
function lu(e, t, n, r) {
	let i = [], a = /* @__PURE__ */ new Set(), o = 0, s = Y.parts, c = 0, l = Array.isArray(e) ? e : [];
	l.length > Y.entries && r.push({
		path: "place",
		message: `plus de ${Y.entries} entrées : la suite est ignorée`
	});
	let u = n.find((e) => e.parallax === 1)?.name ?? n[n.length - 1]?.name ?? "monde";
	return l.slice(0, Y.entries).forEach((e, l) => {
		let d = e && typeof e == "object" ? e : {}, f = `place.${l}`, p = typeof d.model == "string" ? d.model : "";
		if (!t.get(p)) {
			r.push({
				path: f,
				message: `modèle inconnu « ${p.split("~")[0]} »`
			});
			return;
		}
		let m = (e) => t.get(e).parts.filter((e) => e.shape).length || 1, h = m(p), g = Array.isArray(d.copies) ? d.copies : null, _ = 0, v = {};
		if (d.roles && typeof d.roles == "object") for (let [e, t] of Object.entries(d.roles)) me(t) && (v[e] = t);
		let y = typeof d.layer == "string" && n.some((e) => e.name === d.layer) ? d.layer : u;
		typeof d.layer == "string" && y !== d.layer && r.push({
			path: `${f}.layer`,
			message: `calque inconnu « ${d.layer} »`
		});
		let b = {
			model: p,
			name: "",
			at: Ql(d.at, [0, 0]),
			rot: X(d.rot, 0) * T,
			scale: $l(d.scale),
			flip: d.flip === !0,
			roles: v,
			clip: typeof d.clip == "string" ? d.clip : "",
			layer: y,
			z: X(d.z, 0),
			hidden: d.hidden === !0,
			order: l
		}, x = () => i.length >= Y.placements || s < h, S = (e) => {
			if (x()) return;
			let n = g?.[_++];
			if (n && typeof n.model == "string" && t.has(n.model)) {
				let t = {};
				if (n.roles && typeof n.roles == "object") for (let [e, r] of Object.entries(n.roles)) me(r) && (t[e] = r);
				if (e = {
					...e,
					model: n.model,
					roles: {
						...t,
						...e.roles
					}
				}, h = m(n.model), s < h) return;
			}
			if (e.name) {
				if (c + h > Y.namedParts) {
					r.push({
						path: f,
						message: `plus de ${Y.namedParts} pièces animées : instance ignorée`
					});
					return;
				}
				c += h;
			}
			s -= h, i.push(e);
		}, C = new w(`${d.seed ?? l}/${p}`), ee = Math.max(0, X(d.jitter, 0)), E = Math.abs(X(d.turn, 0)) * T, D = Array.isArray(d.size) ? [X(d.size[0], 1), X(d.size[1], X(d.size[0], 1))] : null, te = (e, t) => {
			let n = D ? C.range(D[0], D[1]) : 1;
			return {
				...e,
				at: [e.at[0] + C.range(-1, 1) * ee * t, e.at[1] + C.range(-1, 1) * ee * t],
				rot: e.rot + C.range(-1, 1) * E,
				scale: [e.scale[0] * n, e.scale[1] * n],
				flip: D || ee ? C.chance(.5) !== e.flip : e.flip
			};
		};
		if (Array.isArray(d.grid)) {
			let e = Z(Math.round(X(d.grid[0], 1)), 1, 500), t = Z(Math.round(X(d.grid[1], 1)), 1, 500), n = Ql(d.step, [40, 40]);
			for (let r = 0; r < e && !x(); r++) for (let e = 0; e < t && !x(); e++) S(te({
				...b,
				at: [b.at[0] + r * n[0], b.at[1] + e * n[1]]
			}, Math.min(Math.abs(n[0]) || 40, Math.abs(n[1]) || 40)));
			return;
		}
		if (typeof d.scatter == "number") {
			let e = Z(Math.round(d.scatter), 0, Y.placements), t = Array.isArray(d.area) ? d.area.map((e) => X(e, 0)) : [
				0,
				0,
				400,
				400
			];
			for (let n = 0; n < e && !x(); n++) S(te({
				...b,
				at: [C.range(t[0], t[2]), C.range(t[1], t[3])]
			}, 0));
			return;
		}
		let ne = typeof d.name == "string" ? d.name.replace(/[^\w-]/g, "") : "";
		if (ne) {
			if (a.has(ne)) {
				r.push({
					path: f,
					message: `nom d'instance en double « ${ne} »`
				});
				return;
			}
			if (++o > Y.named) {
				r.push({
					path: f,
					message: `plus de ${Y.named} instances nommées`
				});
				return;
			}
			a.add(ne);
		}
		S({
			...b,
			name: ne
		});
	}), (i.length >= Y.placements || s <= 0) && r.push({
		path: "place",
		message: `budget atteint (${Y.placements} copies, ${Y.parts} pièces)`
	}), i;
}
var uu = [
	"plat",
	"doux",
	"bd",
	"encre",
	"gouache"
];
function du(e, t) {
	try {
		return fu(e, t);
	} catch (e) {
		let t = fu({}, null);
		return t.issues.push({
			path: "",
			message: `monde2d illisible : ${e instanceof Error ? e.message : String(e)}`
		}), t;
	}
}
function fu(e, t) {
	let r = [], i = e && typeof e == "object" && !Array.isArray(e) ? e : {}, a = (e) => e, o = n(i, r, {
		unit: 1,
		scalePart: a,
		scaleClip: a,
		scalePlace: a,
		isGen: (e) => e.gen !== void 0,
		matieres: ge(i.materiaux, r),
		copies: (e) => Array.isArray(e.grid) ? Math.min(Y.placements, Z(Math.round(X(e.grid[0], 1)), 1, 500) * Z(Math.round(X(e.grid[1], 1)), 1, 500)) : typeof e.scatter == "number" ? Z(Math.round(e.scatter), 0, Y.placements) : 1,
		presetParts(e, t, n) {
			let r = typeof e.preset == "string" ? ae(ql, e.preset) : void 0;
			if (!r) return null;
			let i = r.build(new w(n), t);
			return {
				parts: i.parts,
				roles: i.roles
			};
		}
	}), s = C(o.src, r), c = { ...Xl }, l = {};
	if (s.palette && typeof s.palette == "object") for (let [e, t] of Object.entries(s.palette)) me(t) ? c[e] = l[e] = t : r.push({
		path: `palette.${e}`,
		message: "couleur #rrggbb attendue"
	});
	let u = s.detail === "low" ? 0 : s.detail === "high" ? 2 : 1, f = eu[u], p = /* @__PURE__ */ new Map(), m = Object.entries(s.models && typeof s.models == "object" ? s.models : {}), h = m.filter(([e]) => !e.includes("~"));
	h.length > Y.models && r.push({
		path: "models",
		message: `plus de ${Y.models} modèles`
	});
	let g = [...h.slice(0, Y.models), ...m.filter(([e]) => e.includes("~"))], _ = ee(JSON.stringify(s.palette ?? {}));
	for (let [e, n] of g) {
		if (!n || typeof n != "object") continue;
		let i = `${ee(JSON.stringify(n))}/${_}/${u}`, a = t?.models.get(e);
		if (a && a.sig === i) {
			p.set(e, a), r.push(...a.issues);
			continue;
		}
		let o = r.length, s = ou(e, n, c, l, f, r);
		s.sig = i, s.issues = r.slice(o), p.set(e, s);
	}
	let v = [];
	for (let e of (Array.isArray(s.layers) ? s.layers : []).slice(0, Y.layers)) e && typeof e == "object" && typeof e.name == "string" && /^[\w-]+$/.test(e.name) && v.push({
		name: e.name,
		parallax: Z(X(e.parallax, 1), -2, 4),
		ysort: e.ysort === !0
	});
	let y = {};
	if (s.textures && typeof s.textures == "object") for (let [e, t] of Object.entries(s.textures)) {
		let n = d(t, (t) => r.push({
			path: `textures.${e}`,
			message: t
		}));
		n && (y[e] = n);
	}
	let b = Array.isArray(s.ciel) && me(s.ciel[0]) && me(s.ciel[1]) ? [s.ciel[0], s.ciel[1]] : me(s.ciel) ? [s.ciel, s.ciel] : null, x = {
		flat: "plat",
		"ligne-claire": "bd",
		gravure: "encre",
		affiche: "gouache",
		"papier-decoupe": "doux"
	}, S = {
		plat: "flat",
		doux: "flat",
		bd: "ligne-claire",
		encre: "gravure",
		gouache: "affiche"
	}, T = Object.prototype.hasOwnProperty.call(x, String(s.style)) ? String(s.style) : "", E = T ? x[T] : uu.includes(String(s.style)) ? s.style : "plat", D = s.styleGen, te = typeof D == "string" && Object.prototype.hasOwnProperty.call(x, D) ? D : T || S[E];
	if (D && typeof D == "object" && !Array.isArray(D)) {
		let e = JSON.stringify(D);
		if (e.length > 4e3) r.push({
			path: "styleGen",
			message: "réglages trop volumineux (4000 caractères max)"
		});
		else {
			let t = JSON.parse(e);
			typeof t.vector == "string" && Object.prototype.hasOwnProperty.call(x, t.vector) || (t.vector !== void 0 && r.push({
				path: "styleGen.vector",
				message: `style vectoriel inconnu (${Object.keys(x).join(", ")})`
			}), t.vector = te), te = t;
		}
	} else D !== void 0 && te !== D && r.push({
		path: "styleGen",
		message: `style vectoriel inconnu (${Object.keys(x).join(", ")})`
	});
	return {
		styleGen: te,
		styleKey: `${typeof te == "string" ? te : JSON.stringify(te)}|${Z(X(s.fpsGen, 24), 6, 60)}|${Z(X(s.resGen, 2), .5, 3)}`,
		fpsGen: Z(X(s.fpsGen, 24), 6, 60),
		resGen: Z(X(s.resGen, 2), .5, 3),
		traits: Z(X(s.traits, 1), 0, 3),
		palette: c,
		models: p,
		place: lu(s.place, p, v, r),
		layers: v,
		ciel: b,
		style: E,
		outline: Z(X(s.outline, E === "bd" ? 3 : E === "encre" ? 2 : E === "plat" ? 1.5 : 1), 0, 12),
		relief: typeof s.relief == "boolean" ? s.relief : E !== "plat" && E !== "encre",
		textures: y,
		texture: d(s.texture ?? (E === "gouache" ? "grain" : void 0), (e) => r.push({
			path: "texture",
			message: e
		})),
		detail: u,
		prefabs: o.prefabs,
		issues: r
	};
}
function pu(e, t, n, r) {
	if (t.color) return t.color;
	if (t.role) {
		let i = ae(n, t.role);
		return (me(i) ? i : void 0) ?? ae(e.roles, t.role) ?? ae(r, t.role) ?? "#94a3b8";
	}
	return "#94a3b8";
}
function mu(e, t) {
	return t.glow > 0 || !t.fill ? t.tex : t.tex ?? (t.role ? ae(e.textures, t.role) : void 0) ?? e.texture;
}
function hu(e) {
	let t = {};
	for (let [n, r] of e.models) t[n] = {
		parts: r.parts.map((e) => e.name),
		clips: [...r.clips.keys()],
		roles: r.roles,
		clip: r.clip
	};
	return {
		models: t,
		instances: e.place.filter((e) => e.name).map((t) => ({
			name: t.name,
			model: t.model,
			layer: t.layer,
			...ae(e.prefabs, t.model.split("~")[0]) ? { prefab: t.model.split("~")[0] } : {}
		})),
		...Object.keys(e.prefabs).length ? { prefabs: e.prefabs } : {},
		decor: e.place.filter((e) => !e.name).length,
		layers: e.layers.map((e) => e.name),
		issues: e.issues.slice(0, 50)
	};
}
// src/shared/monde2d/driver.ts
var gu = class {
	constructor() {
		this.instances = /* @__PURE__ */ new Map(), this.parts = /* @__PURE__ */ new Map();
	}
	setMonde(e, t) {
		let n = new Map(this.instances);
		this.instances.clear(), this.parts.clear();
		for (let r of e.place) {
			if (!r.name) continue;
			let i = e.models.get(r.model);
			if (!i) continue;
			let a = n.get(r.name), s;
			if (a && a.model.name === i.name && a.model.parts.length === i.parts.length) {
				let e = a.placement;
				(e.at[0] !== r.at[0] || e.at[1] !== r.at[1] || e.rot !== r.rot || e.scale[0] !== r.scale[0] || e.scale[1] !== r.scale[1]) && (Object.assign(a.t, {
					x: r.at[0],
					y: r.at[1],
					rz: r.rot,
					sx: r.scale[0],
					sy: r.scale[1]
				}), a.tween = null, a.liftY = 0), JSON.stringify(e.roles) !== JSON.stringify(r.roles) && (a.roles = { ...r.roles }, a.rolesRev++), e.flip !== r.flip && (a.flip = r.flip), e.z !== r.z && (a.z = r.z), e.hidden !== r.hidden && (a.visible = !r.hidden), e.clip !== r.clip && Me(a.clip, t, r.clip || i.clip), a.model.sig !== i.sig && a.over.clear(), a.model = i, a.placement = r, a.poseDirty = !0, a.transformDirty = !0, a.overRev++, s = a;
			} else s = {
				name: r.name,
				model: i,
				placement: r,
				clip: o(r.clip || i.clip, t),
				roles: { ...r.roles },
				rolesRev: 0,
				offs: new Float32Array(i.parts.length * 7),
				poseDirty: !0,
				active: !0,
				poseChanged: !1,
				t: {
					x: r.at[0],
					y: r.at[1],
					rz: r.rot,
					sx: r.scale[0],
					sy: r.scale[1],
					opacity: 1
				},
				flip: r.flip,
				z: r.z,
				visible: !r.hidden,
				transformDirty: !0,
				tween: null,
				liftY: 0,
				over: /* @__PURE__ */ new Map(),
				overRev: 0
			};
			this.instances.set(r.name, s), i.parts.forEach((e, t) => this.parts.set(`${r.name}_${e.name}`, {
				inst: s,
				i: t
			}));
		}
	}
	clear() {
		this.instances.clear(), this.parts.clear();
	}
	has(e) {
		return this.instances.has(e) || this.parts.has(e);
	}
	apply(e, t, n, r) {
		let i = D(t), a = this.instances.get(e);
		if (!a) {
			let t = this.parts.get(e);
			if (!t || !i) return !!t;
			let n = t.inst.over.get(t.i) ?? {};
			return typeof i.visible == "boolean" && (n.visible = i.visible), me(i.color) && (n.color = i.color), O(i.opacity) && (n.opacity = Math.max(0, Math.min(1, i.opacity))), t.inst.over.set(t.i, n), t.inst.overRev++, !0;
		}
		if (!i) return !0;
		let o = i.clipT === null ? null : O(i.clipT) ? Math.max(0, Math.min(1, i.clipT)) : void 0;
		if (Me(a.clip, n, typeof i.clip == "string" ? i.clip : void 0, O(i.clipSpeed) ? i.clipSpeed : void 0, o) && (a.poseDirty = !0), i.roles && typeof i.roles == "object") {
			let e = !1;
			for (let [t, n] of Object.entries(i.roles)) me(n) && Object.prototype.hasOwnProperty.call(a.model.roles, t) && a.roles[t] !== n && (a.roles[t] = n, e = !0);
			e && a.rolesRev++;
		}
		typeof i.flip == "boolean" && i.flip !== a.flip && (a.flip = i.flip, a.transformDirty = !0), typeof i.visible == "boolean" && i.visible !== a.visible && (a.visible = i.visible, a.transformDirty = !0, a.poseDirty = !0), O(i.z) && i.z !== a.z && (a.z = i.z, a.transformDirty = !0);
		let s = {};
		O(i.x) && (s.x = i.x), O(i.y) && (s.y = i.y), O(i.rz) && (s.rz = i.rz), O(i.opacity) && (s.opacity = Math.max(0, Math.min(1, i.opacity))), O(i.scale) ? s.sx = s.sy = i.scale : Array.isArray(i.scale) && O(i.scale[0]) && O(i.scale[1]) && ([s.sx, s.sy] = [i.scale[0], i.scale[1]]);
		let c = Object.keys(s);
		if (c.length) {
			let e = O(i.ease?.ms) ? Math.max(0, i.ease.ms) : 0;
			if (r && e > 0) {
				let t = {};
				for (let e of c) t[e] = a.t[e];
				a.tween = {
					start: n,
					ms: e,
					curve: i.ease?.curve ?? "linear",
					keys: c,
					from: t,
					to: s,
					lift: O(i.lift) ? i.lift : 0
				};
			} else {
				for (let e of c) a.t[e] = s[e];
				a.tween = null, a.liftY = 0;
			}
			a.transformDirty = !0;
		}
		return !0;
	}
	step(e) {
		let t = !1;
		for (let n of this.instances.values()) {
			let r = n.tween;
			if (r) {
				let i = Math.min(1, (e - r.start) / r.ms), a = _e(r.curve, i);
				for (let e of r.keys) n.t[e] = r.from[e] + (r.to[e] - r.from[e]) * a;
				n.liftY = r.lift ? r.lift * 4 * i * (1 - i) : 0, n.transformDirty = !0, i >= 1 ? (n.tween = null, n.liftY = 0) : t = !0;
			}
			(n.poseDirty || n.active) && n.visible && (n.active = f(n.model.clips, n.clip, e, n.offs, 7, 120), n.poseDirty = !1, n.poseChanged = !0, n.active && (t = !0));
		}
		return t;
	}
};
// src/shared/procgen-loader.ts
function _u(e) {
	globalThis.__creativeStackProcgen ??= e;
}
var vu = null;
function yu() {
	let e = globalThis.__creativeStackProcgen;
	return e ? Promise.resolve(e) : (vu ??= import("./creative-stack-procgen.es.js").then((e) => {
		let t = {
			GenKit: e.GenKit,
			GenActor: e.GenActor,
			GenSprite: e.GenSprite
		};
		return _u(t), t;
	}), vu);
}
// src/addons/2d/monde2d.ts
var bu = 3e3, xu = Math.PI / 180, Su = /* @__PURE__ */ new Map(), Cu = /* @__PURE__ */ new Map();
function wu(e, t) {
	let n = `${xe(e, t)}|${e.scale}|${e.angle}`, r = Cu.get(n);
	if (!r) {
		let i = Su.get(xe(e, t));
		if (!i) {
			let n = new tt({
				resource: u(e, t),
				width: 128,
				height: 128
			});
			n.style.addressMode = "repeat", i = new _t({ source: n }), Su.size > 256 && Su.clear(), Su.set(xe(e, t), i);
		}
		r = new st({
			texture: i,
			repetition: "repeat",
			textureSpace: "global"
		});
		let a = 100 / (128 * e.scale);
		r.setTransform(new ut().rotate(e.angle * xu).scale(a, a)), Cu.size > 256 && Cu.clear(), Cu.set(n, r);
	}
	return r;
}
function Tu(e) {
	let t = 0, n = 0, r = 0, i = e.length / 2;
	for (let r = 0; r < e.length; r += 2) t += e[r], n += e[r + 1];
	t /= i, n /= i;
	for (let i = 0; i < e.length; i += 2) r = Math.max(r, Math.hypot(e[i] - t, e[i + 1] - n));
	return [
		t,
		n,
		r
	];
}
function Eu(e, t, n, r, i, a) {
	let o = Array(e.length);
	for (let s = 0; s < e.length; s += 2) o[s] = t + (e[s] - t) * r + i, o[s + 1] = n + (e[s + 1] - n) * r + a;
	return o;
}
function Du(e, t, n, r, i) {
	let a = n.shape, o = n.shade ? Ee(r, n.shade) : r, s = n.glow > 0 ? Ee(o, n.glow * .35) : t.style === "encre" ? Ee(o, .25) : o, c = n.line >= 0 ? n.line : n.glow > 0 ? 0 : t.outline, l = n.stroke || (t.style === "encre" || t.style === "bd" ? "#111827" : Ee(o, -.55));
	if (!a.closed || !n.fill) {
		e.poly(a.pts, a.closed).stroke({
			color: n.stroke || s,
			width: Math.max(.5, n.line >= 0 ? n.line : 2),
			cap: "round",
			join: "round"
		});
		return;
	}
	let u = (n.relief ?? t.relief) && n.glow <= 0, [d, f, p] = Tu(a.pts);
	if (u) {
		e.poly(a.pts, !0).fill({ color: Ee(s, -.28) });
		let t = Math.min(p * .12, 6);
		e.poly(Eu(a.pts, d, f, .9, -t * .6, -t * .8), !0);
	} else e.poly(a.pts, !0);
	if (n.tex) e.fill({ fill: wu(n.tex, s) });
	else if (n.grad) {
		let t = n.gradAngle * xu, r = new ot({
			type: "linear",
			start: {
				x: .5 - Math.sin(t) * .5,
				y: .5 - Math.cos(t) * .5
			},
			end: {
				x: .5 + Math.sin(t) * .5,
				y: .5 + Math.cos(t) * .5
			},
			colorStops: [{
				offset: 0,
				color: n.shade ? Ee(n.grad[0], n.shade) : n.grad[0]
			}, {
				offset: 1,
				color: n.shade ? Ee(n.grad[1], n.shade) : n.grad[1]
			}],
			textureSpace: "local"
		});
		i.push(r), e.fill({ fill: r });
	} else e.fill({
		color: s,
		alpha: 1
	});
	if (u && p > 3) {
		let n = p * .18;
		e.poly(Eu(a.pts, d, f, .38, -n, -n * 1.2), !0).fill({
			color: Ee(s, .45),
			alpha: t.style === "gouache" ? .22 : .3
		});
	}
	c > 0 && e.poly(a.pts, !0).stroke({
		color: l,
		width: c,
		join: "round",
		alpha: t.style === "doux" ? .55 : .95
	});
}
function Ou(e, t, n, r, i, a) {
	let o = n[r], s = n[r + 1], c = n[r + 2], l = n[r + 3], u = n[r + 4], d = n[r + 5], f = i[a], p = i[a + 1], m = i[a + 2], h = i[a + 3], g = i[a + 4], _ = i[a + 5];
	e[t] = o * f + c * p, e[t + 1] = s * f + l * p, e[t + 2] = o * m + c * h, e[t + 3] = s * m + l * h, e[t + 4] = o * g + c * _ + u, e[t + 5] = s * g + l * _ + d;
}
var ku = new Float32Array([
	1,
	0,
	0,
	1,
	0,
	0
]), Au = /* @__PURE__ */ new Float32Array(6);
function ju(e, t, n) {
	let r = Au, i = e.parts;
	for (let e = 0; e < i.length; e++) {
		let a = i[e], o = e * 7, s = a.rot + (t ? t[o] : 0), c = t ? t[o + 3] : 1, l = a.scale[0] * c * (t ? t[o + 4] : 1), u = a.scale[1] * c * (t ? t[o + 5] : 1), d = Math.cos(s), f = Math.sin(s);
		r[0] = d * l, r[1] = f * l, r[2] = -f * u, r[3] = d * u, r[4] = a.at[0] + (t ? t[o + 1] : 0), r[5] = a.at[1] + (t ? t[o + 2] : 0), Ou(n, e * 6, a.parent >= 0 ? n : ku, a.parent >= 0 ? a.parent * 6 : 0, r, 0);
	}
}
var Mu = class {
	constructor(e, t, n) {
		this.invalidate = e, this.attach = t, this.size = n, this.driver = new gu(), this.layers = /* @__PURE__ */ new Map(), this.sky = new at(), this.monde = null, this.built = /* @__PURE__ */ new Map(), this.contexts = /* @__PURE__ */ new Map(), this.refs = /* @__PURE__ */ new Map(), this.grads = /* @__PURE__ */ new Map(), this.nextRecycle = bu, this.skyGrad = null, this.ysort = /* @__PURE__ */ new Map(), this.mat = new ut(), this.pg = null, this.pgLoad = null, this.jobs = [], this.jobTimer = 0, this.token = 0, this.lastStep = 0, this.genActors = /* @__PURE__ */ new Map(), this.genDecor = /* @__PURE__ */ new Map(), this.sky.label = "monde2d:ciel";
	}
	get instanceCount() {
		return this.built.size;
	}
	get issues() {
		return this.monde?.issues ?? [];
	}
	has(e) {
		return this.driver.has(e);
	}
	positionOf(e) {
		let t = this.built.get(e);
		return t && t.holder.visible && t.holder.parent ? [t.holder.x, t.holder.y] : null;
	}
	layer(e) {
		let t = this.layers.get(e);
		return t || (t = new at({ sortableChildren: !0 }), t.label = `monde2d:${e}`, this.layers.set(e, t), this.attach(t, e)), t;
	}
	context(e, t, n, r) {
		let i = this.contexts.get(e);
		if (!i) {
			this.contexts.size > this.nextRecycle && this.recycle(), i = new lt();
			let a = [];
			Du(i, t, n, r, a), a.length && this.grads.set(i, a), this.contexts.set(e, i), this.refs.set(i, 0);
		}
		return i;
	}
	use(e, t) {
		let n = e.context;
		n !== t && (this.refs.has(n) && this.refs.set(n, this.refs.get(n) - 1), this.refs.set(t, (this.refs.get(t) ?? 0) + 1), e.context = t);
	}
	release(e) {
		this.refs.delete(e);
		for (let t of this.grads.get(e) ?? []) t.destroy();
		this.grads.delete(e), e.destroy();
	}
	recycle() {
		for (let [e, t] of this.contexts) this.refs.get(t) || (this.contexts.delete(e), this.release(t));
		this.nextRecycle = Math.max(bu, this.contexts.size * 2);
	}
	set(e, t) {
		this.clearScene(), this.token++, this.monde = e, this.ysort = new Map(e.layers.map((e) => [e.name, e.ysort])), this.drawSky(e), this.driver.setMonde(e, t);
		for (let t of e.place) !t.name && !t.hidden && this.buildStatic(e, t);
		for (let t of this.driver.instances.values()) this.buildInstance(e, t);
		this.purgeGen(), this.step(t, !0), this.invalidate();
	}
	clearSky() {
		this.sky.removeChildren().forEach((e) => e.destroy({ context: !0 })), this.skyGrad?.destroy(), this.skyGrad = null;
	}
	drawSky(e) {
		if (this.clearSky(), !e.ciel) return;
		let [t, n] = this.size(), r = new ct();
		this.skyGrad = new ot({
			type: "linear",
			start: {
				x: 0,
				y: .33
			},
			end: {
				x: 0,
				y: .66
			},
			colorStops: [{
				offset: 0,
				color: e.ciel[0]
			}, {
				offset: 1,
				color: e.ciel[1]
			}],
			textureSpace: "local"
		}), r.rect(-t * 2, -n * 2, t * 5, n * 5).fill({ fill: this.skyGrad }), this.sky.addChild(r), this.invalidate();
	}
	zOf(e, t, n, r, i) {
		return this.ysort.get(t) ? n * 10 + r : r * 1e5 + i;
	}
	withProcgen(e) {
		if (this.jobs.push({
			token: this.token,
			run: () => e(this.pg)
		}), this.pg) return this.schedule();
		this.pgLoad ??= yu().then((e) => {
			this.pg = e, this.schedule();
		}, (e) => {
			this.pgLoad = null, this.jobs = [], this.monde?.issues.push({
				path: "",
				message: `procgen indisponible : ${e instanceof Error ? e.message : String(e)}`
			}), this.invalidate();
		});
	}
	schedule() {
		!this.jobTimer && this.jobs.length && this.pg && (this.jobTimer = setTimeout(() => {
			this.jobTimer = 0;
			let e = performance.now(), t = 0;
			for (; this.jobs.length && (t === 0 || performance.now() - e < 12);) {
				let e = this.jobs.shift();
				if (e.token === this.token) {
					try {
						e.run();
					} catch (e) {
						this.monde?.issues.push({
							path: "",
							message: `procgen : ${e instanceof Error ? e.message : String(e)}`
						});
					}
					t++;
				}
			}
			t && this.invalidate(), this.schedule();
		}, 0));
	}
	genEntry(e, t, n, r, i = 0) {
		let a = n.gen, o = new e.GenSprite({
			id: a.id,
			params: a.params,
			seed: a.seed
		}, {
			view: a.view,
			pxPerM: a.pxPerM,
			resolution: t.resGen,
			fps: t.fpsGen,
			style: t.styleGen,
			pitch: a.pitch,
			traits: t.traits
		});
		for (let e of o.issues.slice(0, 8)) {
			let r = `models.${n.name}.${e.path}`;
			t.issues.some((t) => t.path === r && t.message === e.message) || t.issues.push({
				path: r,
				message: e.message
			});
		}
		return o.setRoles(r), o.animated || (o.setStaticYaw(i), o.draw(0, null)), {
			sprite: o,
			tex: new _t({ source: new nt({
				resource: o.canvas,
				autoGenerateMipmaps: !1
			}) }),
			token: this.token
		};
	}
	spriteOf(e, t) {
		let n = new ht(t.tex), r = t.sprite.canvas;
		return n.anchor.set(t.sprite.anchor[0] / Math.max(1, r.width), t.sprite.anchor[1] / Math.max(1, r.height)), n.scale.set(e.gen.pxPerM / t.sprite.pxScale), n;
	}
	purgeGen() {
		for (let [e, t] of this.genActors) t.token !== this.token && (t.tex.destroy(!0), this.genActors.delete(e));
		for (let [e, t] of this.genDecor) t.token !== this.token && (t.tex.destroy(!0), this.genDecor.delete(e));
	}
	buildStatic(e, t) {
		let n = e.models.get(t.model);
		if (n.gen) {
			let r = new at();
			r.label = `${n.name}~decor`, r.position.set(t.at[0], t.at[1]);
			let i = n.gen.view === "dessus" || n.gen.view === "plongee";
			r.rotation = i ? 0 : t.rot, r.scale.set(t.scale[0] * (t.flip ? -1 : 1), t.scale[1]), r.zIndex = this.zOf(e, t.layer, t.at[1], t.z, t.order), this.layer(t.layer).addChild(r);
			let a = i ? Math.round(-t.rot * 100) / 100 : 0, o = `${n.sig}|${e.styleKey}|${e.traits}|${JSON.stringify(t.roles)}|${a}`, s = (i) => {
				if (r.destroyed) return;
				let s = this.genDecor.get(o);
				s || this.genDecor.set(o, s = this.genEntry(i, e, n, t.roles, a)), s.token = this.token, r.addChild(this.spriteOf(n, s));
			};
			this.pg && this.genDecor.has(o) ? s(this.pg) : this.withProcgen(s);
			return;
		}
		let r = new Float32Array(n.parts.length * 6);
		ju(n, null, r);
		let i = new at();
		i.label = `${n.name}~decor`;
		let a = n.parts.map((e, t) => ({
			p: e,
			i: t
		})).filter((e) => e.p.shape && !e.p.hidden).sort((e, t) => e.p.z - t.p.z);
		for (let { p: o, i: s } of a) {
			let a = pu(n, o, t.roles, e.palette), c = this.partView(e, n, o, s, a, mu(e, o));
			c.g.setFromMatrix(this.mat.set(r[s * 6], r[s * 6 + 1], r[s * 6 + 2], r[s * 6 + 3], r[s * 6 + 4], r[s * 6 + 5])), c.g.alpha = o.opacity, i.addChild(c.g);
		}
		i.position.set(t.at[0], t.at[1]), i.rotation = t.rot, i.scale.set(t.scale[0] * (t.flip ? -1 : 1), t.scale[1]), i.zIndex = this.zOf(e, t.layer, t.at[1], t.z, t.order), this.layer(t.layer).addChild(i);
	}
	partView(e, t, n, r, i, a) {
		if (n.shape.kind === "text") {
			let e = new gt({
				text: n.shape.text ?? "",
				style: {
					fill: i,
					fontSize: n.shape.size ?? 16,
					fontWeight: "900",
					fontFamily: "system-ui, sans-serif",
					stroke: {
						color: Ee(i, -.7),
						width: Math.max(1, (n.shape.size ?? 16) * .12)
					}
				}
			});
			e.anchor.set(.5);
			let [t, r] = Tu(n.shape.pts);
			return e.pivot.set(-t, -r), {
				g: e,
				key: ""
			};
		}
		let o = `${t.name}#${r}|${i}|${a ? xe(a, "") : ""}`, s = new ct();
		return this.use(s, this.context(o, e, {
			...n,
			tex: a
		}, i)), {
			g: s,
			key: o
		};
	}
	buildInstance(e, t) {
		let n = new at({ sortableChildren: !0 });
		n.label = t.name;
		let r = t.model;
		if (r.gen) {
			let i = r.gen, a = {
				sprite: null,
				spr: null,
				tex: null,
				bones: i.model3.parts.map((e) => c(e.name)),
				offs: new Float32Array(i.model3.parts.length * 7),
				last: null,
				step: /* @__PURE__ */ new Map(),
				ro: [
					0,
					0,
					0
				]
			};
			this.layer(t.placement.layer).addChild(n);
			let o = {
				inst: t,
				holder: n,
				parts: [],
				shadow: null,
				rolesRev: t.rolesRev,
				overRev: t.overRev,
				world: /* @__PURE__ */ new Float32Array(),
				gen: a
			};
			this.built.set(t.name, o);
			let s = `${r.sig}|${e.styleKey}|${e.traits}`, l = (i) => {
				if (this.built.get(t.name) !== o) return;
				let c = this.genActors.get(t.name);
				!c || c.sig !== s ? (c?.tex.destroy(!0), this.genActors.set(t.name, c = {
					...this.genEntry(i, e, r, t.roles),
					sig: s
				})) : c.sprite.setRoles(t.roles), c.token = this.token, a.sprite = c.sprite, a.tex = c.tex, a.spr = this.spriteOf(r, c), o.rolesRev = t.rolesRev, n.addChild(a.spr);
			};
			this.pg && this.genActors.get(t.name)?.sig === s ? l(this.pg) : this.withProcgen(l);
			return;
		}
		let i = r.parts.map((i, a) => {
			if (!i.shape) return null;
			let o = this.partView(e, r, i, a, pu(r, i, t.roles, e.palette), mu(e, i));
			return o.g.zIndex = i.z, n.addChild(o.g), o;
		}), a = null, o = r.height;
		if (o > 0) {
			a = new ct();
			let [e, t] = r.shadow ?? [o * .32, o * .09];
			a.ellipse(r.shadow ? o * .03 : 0, 0, e, t).fill({
				color: "#000000",
				alpha: .22
			}), a.zIndex = -1e3, n.addChild(a);
		}
		this.layer(t.placement.layer).addChild(n), this.built.set(t.name, {
			inst: t,
			holder: n,
			parts: i,
			shadow: a,
			rolesRev: -1,
			overRev: -1,
			world: new Float32Array(r.parts.length * 6),
			gen: null
		});
	}
	apply(e, t, n, r) {
		return this.driver.apply(e, t, n, r);
	}
	step(e, t = !1) {
		let n = this.monde;
		if (!n) return !1;
		let r = this.driver.step(e), i = !1, a = this.lastStep ? Math.min(.1, Math.max(0, (e - this.lastStep) / 1e3)) : 0;
		this.lastStep = e;
		for (let o of this.built.values()) {
			let s = o.inst;
			if (o.gen) {
				let s = this.stepGen(n, o, e, a, t);
				i = s.drew || i, r = s.busy || r;
				continue;
			}
			let c = o.rolesRev !== s.rolesRev || o.overRev !== s.overRev;
			if (!t && !c && !s.poseChanged && !s.transformDirty) continue;
			i = !0;
			let l = s.model;
			if (c && (o.rolesRev = s.rolesRev, o.overRev = s.overRev, l.parts.forEach((e, t) => {
				let r = o.parts[t];
				if (!r) return;
				let i = s.over.get(t), a = i?.color ?? pu(l, e, s.roles, n.palette);
				if (r.g instanceof gt) r.g.style.fill = a;
				else {
					let i = mu(n, e), o = `${l.name}#${t}|${a}|${i ? xe(i, "") : ""}`;
					o !== r.key && (r.key = o, this.use(r.g, this.context(o, n, {
						...e,
						tex: i
					}, a)));
				}
				r.g.visible = !e.hidden && i?.visible !== !1;
			})), s.poseChanged || t || c) {
				s.poseChanged = !1, ju(l, s.offs, o.world);
				let e = o.world;
				for (let t = 0; t < l.parts.length; t++) {
					let n = o.parts[t];
					n && (n.g.setFromMatrix(this.mat.set(e[t * 6], e[t * 6 + 1], e[t * 6 + 2], e[t * 6 + 3], e[t * 6 + 4], e[t * 6 + 5])), n.g.alpha = l.parts[t].opacity * s.offs[t * 7 + 6] * (s.over.get(t)?.opacity ?? 1));
				}
			}
			if (s.transformDirty || t) {
				s.transformDirty = !1;
				let e = s.t, t = o.holder;
				t.position.set(e.x, e.y - s.liftY), t.rotation = e.rz, t.scale.set(e.sx * (s.flip ? -1 : 1), e.sy), t.alpha = e.opacity, t.visible = s.visible, t.zIndex = this.zOf(n, s.placement.layer, e.y, s.z, s.placement.order), o.shadow && (o.shadow.position.set(0, s.liftY / Math.max(.01, Math.abs(e.sy))), o.shadow.alpha = Math.max(.3, 1 - s.liftY / 120));
			}
		}
		return i && this.invalidate(), r;
	}
	stepGen(e, t, n, r, i) {
		let a = t.inst, o = t.gen, s = a.model.gen, c = a.t, l = t.holder, u = !1, d = s.view === "dessus" || s.view === "plongee";
		(a.transformDirty || i) && (a.transformDirty = !1, l.position.set(c.x, c.y - a.liftY), l.rotation = d ? 0 : c.rz, l.scale.set(c.sx, c.sy), l.alpha = c.opacity, l.visible = a.visible, l.zIndex = this.zOf(e, a.placement.layer, c.y, a.z, a.placement.order), u = !0);
		let f = o.sprite, p = Math.max(.001, Math.abs(c.sx)), m = o.last ? Math.hypot(c.x - o.last[0], c.y - o.last[1]) / s.pxPerM / p : 0;
		if (m > 2 && (m = 0), o.last = [c.x, c.y], !f || !l.visible || (t.rolesRev !== a.rolesRev && (t.rolesRev = a.rolesRev, f.setRoles(a.roles), !f.animated && f.draw(0, null) && o.tex.source.update(), u = !0), !f.animated)) return {
			drew: u,
			busy: !1
		};
		v(s.model3, a.clip, n, o.offs);
		let h = o.step;
		h.clear();
		let g = o.ro;
		g[0] = g[1] = g[2] = 0;
		let _ = o.offs;
		for (let e = 0; e < o.bones.length; e++) {
			let t = o.bones[e];
			if (!t) continue;
			let n = e * 7;
			(_[n] || _[n + 1] || _[n + 2]) && h.set(t, [
				_[n],
				_[n + 1],
				_[n + 2]
			]), t === "root" && (g[0] = _[n + 3], g[1] = _[n + 4], g[2] = _[n + 5]);
		}
		let y = a.clip.clip, b = x(y, a.model.clips.get(y)), S = d ? Math.PI / 2 - c.rz : s.view === "face" ? 0 : a.flip ? -Math.PI / 2 : Math.PI / 2, C = a.clip.speed ?? 1, w = C === 0 || a.clip.fixed !== null;
		return f.draw(w ? 0 : r * C, {
			clipSpeed: b.speed * C,
			action: b.action || "idle",
			moved: m,
			yaw: S,
			bones: h,
			rootOff: g
		}) && (o.tex.source.update(), u = !0), {
			drew: u,
			busy: !0
		};
	}
	pick(e, t, n) {
		let r = null;
		for (let i of this.built.values()) {
			if (!i.holder.visible || i.inst.placement.layer !== e) continue;
			if (i.gen) {
				let e = i.gen.spr, a = i.gen.sprite, o = e ? e.toLocal({
					x: t,
					y: n
				}, i.holder.parent ?? void 0) : null;
				if (e && a && o && e.containsPoint(o) && a.alphaAt(o.x + e.anchor.x * e.texture.width, o.y + e.anchor.y * e.texture.height) > .1) {
					let e = i.holder.zIndex * 1e3 + 500;
					(!r || e > r.z) && (r = {
						instance: i.inst.name,
						part: "",
						z: e
					});
				}
				continue;
			}
			let a = i.holder.toLocal({
				x: t,
				y: n
			}, i.holder.parent ?? void 0);
			i.parts.forEach((e, t) => {
				if (!e || !e.g.visible) return;
				let n = i.inst.model.parts[t], o = e.g.toLocal(a, i.holder);
				if (e.g instanceof gt) {
					let [e, t] = Tu(n.shape.pts);
					o.x += e, o.y += t;
				}
				if (n.shape && n.shape.closed && Nu(n.shape.pts, o.x, o.y)) {
					let t = i.holder.zIndex * 1e3 + e.g.zIndex;
					(!r || t > r.z) && (r = {
						instance: i.inst.name,
						part: n.name,
						z: t
					});
				}
			});
		}
		let i = r;
		return i ? {
			instance: i.instance,
			part: i.part
		} : null;
	}
	clear() {
		this.clearScene(), this.clearSky(), this.driver.clear(), this.monde = null, this.token++, this.jobs = [], this.purgeGen();
	}
	clearScene() {
		let e = (t) => {
			for (let n of t.children) n instanceof ct && this.refs.has(n.context) ? n.context = new lt() : n instanceof at && e(n);
		};
		for (let t of this.layers.values()) {
			e(t);
			for (let e of t.removeChildren()) e.destroy({
				children: !0,
				context: !0
			});
		}
		this.built.clear();
		for (let e of this.refs.keys()) this.release(e);
		this.contexts.clear(), this.nextRecycle = bu;
	}
	destroy() {
		this.clear(), this.sky.destroy({ children: !0 });
		for (let e of this.layers.values()) e.destroy();
		this.layers.clear();
	}
};
function Nu(e, t, n) {
	let r = !1;
	for (let i = 0, a = e.length - 2; i < e.length; a = i, i += 2) {
		let o = e[i], s = e[i + 1], c = e[a], l = e[a + 1];
		s > n != l > n && t < (c - o) * (n - s) / (l - s) + o && (r = !r);
	}
	return r;
}
// src/shared/monde/turn-keys.ts
var Pu = Math.PI / 2, Fu = Math.PI / 12;
function Iu(e, t) {
	let n = (e) => {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		let n = e.key.toLowerCase(), r = n === "r" ? e.shiftKey ? -Pu : Pu : n === "q" ? Fu : n === "e" ? -Fu : 0;
		r && (e.preventDefault(), t(r));
	}, r = (e) => {
		e.deltaY && (e.preventDefault(), e.stopPropagation(), t(e.deltaY > 0 ? -Fu : Fu));
	};
	return window.addEventListener("keydown", n), e.addEventListener("wheel", r, {
		passive: !1,
		capture: !0
	}), () => {
		window.removeEventListener("keydown", n), e.removeEventListener("wheel", r, { capture: !0 });
	};
}
function Lu(e) {
	let t = Math.atan2(Math.sin(e), Math.cos(e));
	return Math.abs(t) < 1e-9 ? 0 : t;
}
// src/addons/2d/model.ts
var Ru = [
	"normal",
	"add",
	"screen",
	"multiply"
], zu = [
	"box",
	"circle",
	"polygon",
	"text",
	"image",
	"mesh"
], Q = (e, t) => {
	if (e == null || e === "") return t;
	let n = Number(e);
	return Number.isFinite(n) ? n : t;
}, Bu = (e) => e === !0 || e === "" || e === "true" || e === 1 || e === "1", Vu = (e) => {
	if (Array.isArray(e) && e.length >= 2) return [Q(e[0], 0), Q(e[1], 0)];
	if (typeof e == "string" && e.trim()) {
		let t = e.trim().split(/[\s,]+/).map(Number);
		if (t.length >= 2 && t.every(Number.isFinite)) return [t[0], t[1]];
	}
	return null;
}, Hu = (e) => Array.isArray(e) ? e.map((e) => Vu(e)).filter((e) => !!e) : typeof e == "string" ? e.trim().split(/\s+/).map((e) => Vu(e.replace(/,/g, " "))).filter((e) => !!e) : [], Uu = (e) => Object.fromEntries(Object.entries(e).map(([e, t]) => [e.toLowerCase().replace(/[-_]/g, ""), t]));
function Wu(e) {
	let t = String(e ?? "").trim();
	return /^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,[a-z0-9+/=\s]+$/i.test(t) || /^https:\/\/[^\s"'<>]+$/i.test(t) ? t : "";
}
function Gu(e, t) {
	let n = Uu(e), r = [], i = String(n.name ?? n.id ?? "").trim() || t, a = String(n.shape ?? (n.src !== void 0 || n.source !== void 0 ? "image" : n.text === void 0 ? n.r === void 0 ? "box" : "circle" : "text")), o = zu.includes(a) ? a : "box";
	a !== o && r.push(`${i} : forme "${a}" inconnue (${zu.join(", ")})`);
	let s = Hu(n.points);
	o === "polygon" && s.length < 3 && r.push(`${i} : un polygon demande au moins 3 points`);
	let c = Wu(n.src), l = Vu(n.pivot);
	n.pivot !== void 0 && n.pivot !== "" && !l && r.push(`${i} : pivot doit être « x,y » (ex. "0.5,0")`);
	let u = String(n.source ?? "").trim(), d = /^#[A-Za-z_][\w-]*$/.test(u) ? u : "";
	u && !d && r.push(`${i} : source doit être un #id (ex. "#personne")`), o !== "image" && o !== "mesh" || c || d || r.push(`${i} : src (image data:image/… ou https://) ou source (#id) est requis`);
	let f = n.grid === void 0 || n.grid === "" ? [8, 8] : Vu(n.grid);
	f || r.push(`${i} : grid doit être « colonnes,lignes » (ex. "8,12")`);
	let p = f ?? [8, 8], m = (Array.isArray(n.skinbones) ? n.skinbones.map(String) : String(n.skinbones ?? "").split(/[\s,]+/)).map((e) => e.trim()).filter(Boolean);
	return {
		spec: {
			name: i,
			shape: o,
			x: Q(n.x, 0),
			y: Q(n.y, 0),
			w: Math.max(.5, Q(n.w, 40)),
			h: Math.max(.5, Q(n.h, 40)),
			r: Math.max(.5, Q(n.r, 20)),
			points: s,
			radius: Math.max(0, Q(n.radius, 0)),
			fill: String(n.fill ?? (o === "text" ? "#ffffff" : "")),
			stroke: String(n.stroke ?? ""),
			line: Math.max(0, Q(n.line, 1.5)),
			text: String(n.text ?? n.label ?? ""),
			fontSize: Math.max(4, Q(n.fontsize, 24)),
			font: n.font == null ? "" : String(n.font),
			src: c,
			source: d,
			cols: Math.max(2, Math.min(40, Math.round(p[0]))),
			rows: Math.max(2, Math.min(40, Math.round(p[1]))),
			falloff: Math.max(.1, Q(n.falloff, 2)),
			influences: Math.max(1, Math.min(4, Math.round(Q(n.influences, 3)))),
			skinBones: m,
			pivotX: l ? l[0] : .5,
			pivotY: l ? l[1] : .5,
			angle: Q(n.angle, 0),
			opacity: Math.max(0, Math.min(1, Q(n.opacity, 1))),
			blend: Ru.includes(String(n.blend)) ? String(n.blend) : "normal",
			layer: String(n.layer ?? "").trim(),
			z: Q(n.z, 0),
			hidden: Bu(n.hidden)
		},
		errors: r
	};
}
function Ku(e) {
	let { name: t, x: n, y: r, angle: i, ...a } = e;
	return JSON.stringify(a);
}
var qu = "monde";
function Ju(e) {
	let t = [], n = [];
	for (let r of e.trim().split(/\s+/).filter(Boolean)) {
		let [e, i, a] = r.split(":");
		if (!e || n.some((t) => t.name === e)) {
			t.push(`calque "${r}" ignoré (nom vide ou en double)`);
			continue;
		}
		let o = i === void 0 || i === "" ? 1 : Number(i);
		Number.isFinite(o) || t.push(`calque ${e} : parallaxe "${i}" invalide`), n.push({
			name: e,
			parallax: Number.isFinite(o) ? Math.max(0, o) : 1,
			sortY: a === "y"
		});
	}
	return n.length || n.push({
		name: qu,
		parallax: 1,
		sortY: !1
	}), {
		layers: n,
		errors: t
	};
}
var Yu = (e, t) => ({
	x: e / 2,
	y: t / 2,
	zoom: 1
}), Xu = 1e3 / 60;
function Zu(e, t) {
	(e.start == null || t < e.start) && (e.start = t - Xu);
	let n = Math.min(1, Math.max(0, (t - e.start) / e.ms)), r = _e(e.curve, n);
	return {
		cam: {
			x: e.from.x + (e.to.x - e.from.x) * r,
			y: e.from.y + (e.to.y - e.from.y) * r,
			zoom: e.from.zoom + (e.to.zoom - e.from.zoom) * r
		},
		done: n >= 1
	};
}
function Qu(e, t) {
	if (!e || typeof e != "object") return t;
	let n = e;
	return {
		x: Q(n.x, t.x),
		y: Q(n.y, t.y),
		zoom: Math.max(.05, Q(n.zoom, t.zoom))
	};
}
function $u(e, t, n, r) {
	let i = n / 2, a = r / 2, o = 1 + (t.zoom - 1) * e, s = i + e * (t.x - i), c = a + e * (t.y - a);
	return {
		x: i - o * s,
		y: a - o * c,
		scale: o
	};
}
function ed(e, t, n, r, i, a) {
	let o = $u(n, r, i, a);
	return [(e - o.x) / o.scale, (t - o.y) / o.scale];
}
function td(e, t, n) {
	return e.shape === "polygon" || e.shape === "mesh" ? [0, 0] : [(.5 - e.pivotX) * t, (.5 - e.pivotY) * n];
}
function nd(e, t, n, r) {
	let i = e.shape === "circle" ? [2 * e.r, 2 * e.r] : e.shape === "text" ? r ?? [e.w, e.h] : [e.w, e.h], [a, o] = td(e, i[0], i[1]), s = t - a, c = n - o;
	switch (e.shape) {
		case "circle": return s * s + c * c <= e.r * e.r;
		case "polygon": {
			let t = !1, n = e.points;
			for (let e = 0, r = n.length - 1; e < n.length; r = e++) {
				let [i, a] = n[e], [o, l] = n[r];
				a > c != l > c && s < (o - i) * (c - a) / (l - a) + i && (t = !t);
			}
			return t;
		}
		case "text": {
			let [t, n] = r ?? [e.w, e.h];
			return Math.abs(s) <= t / 2 && Math.abs(c) <= n / 2;
		}
		default: return Math.abs(s) <= e.w / 2 && Math.abs(c) <= e.h / 2;
	}
}
var rd = /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/-]+\)|[a-z]+)$/i, id = (e, t) => typeof e == "string" && rd.test(e.trim()) ? e.trim() : t;
function ad(e) {
	if (e == null || e === !1) return null;
	let t = Array.isArray(e) ? { lights: e } : typeof e == "object" ? e : null;
	if (!t) return null;
	let n = Array.isArray(t.lights) ? t.lights : t.lights && typeof t.lights == "object" ? Object.values(t.lights) : [], r = Math.min(1, Math.max(0, Q(t.darkness, .85))), i = Math.round((1 - r) * 255).toString(16).padStart(2, "0"), a = [];
	return n.slice(0, 200).forEach((e, t) => {
		if (!e || typeof e != "object") return;
		let n = e;
		n.visible !== !1 && a.push({
			name: typeof n.name == "string" ? n.name : `light${t}`,
			x: Q(n.x, 0),
			y: Q(n.y, 0),
			r: Math.max(1, Q(n.r, 120)),
			color: id(n.color, "#ffffff"),
			intensity: Math.min(2, Math.max(0, Q(n.intensity, 1))),
			follow: typeof n.follow == "string" ? n.follow : "",
			flicker: Math.min(1, Math.max(0, Q(n.flicker, 0)))
		});
	}), {
		ambient: id(t.ambient, `#${i}${i}${i}`),
		lights: a
	};
}
function od(e, t, n, r, i, a) {
	let o = $u(1, n, r, i), s = e.intensity;
	if (e.flicker > 0) {
		let t = 0;
		for (let n = 0; n < e.name.length; n++) t = (t * 31 + e.name.charCodeAt(n)) % 6283;
		let n = Math.sin(a * .011 + t) * .6 + Math.sin(a * .037 + t * 1.7) * .4;
		s *= 1 - e.flicker * .35 * (.5 + .5 * n);
	}
	return {
		x: o.x + o.scale * t[0],
		y: o.y + o.scale * t[1],
		r: e.r * o.scale,
		intensity: s
	};
}
// src/shared/mediaRef.ts
function sd(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getFrameCanvas == "function" && typeof t.frameSeq == "number";
}
// src/shared/node-state.ts
var cd = [
	"x",
	"y",
	"rz",
	"sx",
	"sy",
	"opacity"
], ld = {
	x: 0,
	y: 0,
	rz: 0,
	sx: 1,
	sy: 1,
	opacity: 1
};
function ud(e) {
	let t = {};
	O(e.x) && (t.x = e.x), O(e.y) && (t.y = e.y), O(e.rz) && (t.rz = e.rz);
	let n = ye(e.scale);
	n && ([t.sx, t.sy] = n), O(e.opacity) && (t.opacity = Math.max(0, Math.min(1, e.opacity)));
	let r = {};
	return O(e.z) && (r.z = e.z), typeof e.visible == "boolean" && (r.visible = e.visible), typeof e.color == "string" ? r.color = e.color : O(e.color) && (r.color = `#${(e.color & 16777215).toString(16).padStart(6, "0")}`), {
		num: t,
		discrete: r
	};
}
var dd = class {
	constructor(e) {
		this.opts = e, this.states = /* @__PURE__ */ new Map(), this.sigs = /* @__PURE__ */ new Map(), this.tweens = /* @__PURE__ */ new Map(), this.missing = 0;
	}
	get active() {
		return this.tweens.size > 0;
	}
	get names() {
		return [...this.states.keys()];
	}
	state(e) {
		return this.states.get(e);
	}
	apply(e, t, n = !0) {
		if (!e || typeof e != "object" || Array.isArray(e)) return;
		let r = e;
		r.$reset === !0 && this.reset(), this.missing = 0;
		let i = 0;
		for (let [e, a] of Object.entries(r)) {
			if (e === "$reset") continue;
			let r = D(a);
			if (!r) continue;
			if (++i > 200) break;
			let o = JSON.stringify(r);
			this.sigs.get(e) !== o && (this.sigs.set(e, o), this.applyOne(e, r, t, n)), this.opts.exists(e) || this.missing++;
		}
	}
	applyOne(e, t, n, r) {
		let i = this.states.get(e) ?? {};
		this.states.set(e, i);
		let { num: a, discrete: o } = ud(t);
		Object.assign(i, o);
		let s = r && O(t.ease?.ms) ? Math.max(0, t.ease.ms) : 0, c = this.tweens.get(e);
		if (s > 0 && Object.keys(a).length) {
			let r = {};
			for (let e of Object.keys(a)) r[e] = i[e] ?? ld[e];
			let o = {
				...c?.to ?? {},
				...a
			};
			for (let e of Object.keys(c?.to ?? {})) e in a || (r[e] = i[e] ?? ld[e]);
			this.tweens.set(e, {
				start: n,
				ms: s,
				curve: t.ease?.curve ?? "linear",
				from: r,
				to: o
			});
		} else {
			if (c) {
				for (let e of Object.keys(a)) delete c.to[e];
				Object.keys(c.to).length || this.tweens.delete(e);
			}
			Object.assign(i, a);
		}
		this.render(e);
	}
	step(e) {
		for (let [t, n] of this.tweens) {
			let r = this.states.get(t);
			if (!r) {
				this.tweens.delete(t);
				continue;
			}
			let i = n.ms > 0 ? Math.min(1, Math.max(0, (e - n.start) / n.ms)) : 1, a = _e(n.curve, i);
			for (let e of cd) {
				let t = n.to[e];
				if (t === void 0) continue;
				let i = n.from[e] ?? t;
				r[e] = i + (t - i) * a;
			}
			i >= 1 && this.tweens.delete(t), this.render(t);
		}
		return this.active;
	}
	finish() {
		for (let [e, t] of this.tweens) {
			let n = this.states.get(e);
			n && Object.assign(n, t.to);
		}
		this.tweens.clear();
		for (let e of this.states.keys()) this.render(e);
	}
	renderAll() {
		for (let e of this.states.keys()) this.render(e);
	}
	reset() {
		this.opts.onReset?.(), this.states.clear(), this.sigs.clear(), this.tweens.clear();
	}
	render(e) {
		let t = this.states.get(e);
		t && this.opts.render(e, t);
	}
}, fd = Math.PI / 180, pd = (e, t, n, r) => Math.max(t, Math.min(n, Math.round(Number.isFinite(e) ? e : r)));
function md(e, t, n, r, i, a) {
	let o = i - n, s = a - r, c = o * o + s * s, l = c > 1e-12 ? Math.max(0, Math.min(1, ((e - n) * o + (t - r) * s) / c)) : 0;
	return Math.hypot(e - (n + o * l), t - (r + s * l));
}
function hd(e, t, n) {
	let r = Math.cos(e * fd), i = Math.sin(e * fd);
	return [t * r - n * i, t * i + n * r];
}
function gd(e) {
	let t = e.rest;
	if (t.length === 0) return null;
	let n = pd(e.cols, 2, 40, 8), r = pd(e.rows, 2, 40, 8), i = Math.min(pd(e.influences, 1, 4, 3), t.length), a = Number.isFinite(e.falloff) && e.falloff > 0 ? e.falloff : 2, o = e.w > 0 ? e.w : 1, s = e.h > 0 ? e.h : 1, c = (n + 1) * (r + 1), l = new Float32Array(c * 2), u = new Float32Array(c * 2), d = new Uint8Array(c * i), f = new Float32Array(c * i), p = new Float32Array(c * i * 2), m = Math.max(o, s) * .01, h = t.some((e) => (e.radius ?? 0) > 0), g = Math.max(o, s) * .08 / a;
	for (let c = 0; c <= r; c++) for (let _ = 0; _ <= n; _++) {
		let v = c * (n + 1) + _, y = _ / n, b = c / r;
		l[v * 2] = y, l[v * 2 + 1] = b;
		let x = e.x - o / 2 + y * o, S = e.y - s / 2 + b * s;
		u[v * 2] = x, u[v * 2 + 1] = S;
		let C = t.map((e, t) => ({
			bi: t,
			d: md(x, S, e.x, e.y, e.x2, e.y2) - (e.radius ?? 0)
		}));
		C.sort((e, t) => e.d - t.d || e.bi - t.bi);
		let w = 0;
		C.slice(0, i).map((e) => {
			let t = h ? Math.exp(-(e.d - C[0].d) / g) : 1 / (e.d + m) ** +a;
			return w += t, {
				bi: e.bi,
				wgt: t
			};
		}).forEach((e, n) => {
			let r = v * i + n;
			d[r] = e.bi, f[r] = e.wgt / w;
			let a = t[e.bi], [o, s] = hd(-a.angle, x - a.x, S - a.y);
			p[r * 2] = o, p[r * 2 + 1] = s;
		});
	}
	let _ = new Uint32Array(n * r * 6), v = 0;
	for (let e = 0; e < r; e++) for (let t = 0; t < n; t++) {
		let r = e * (n + 1) + t, i = r + 1, a = r + n + 1, o = a + 1;
		_.set([
			r,
			i,
			a,
			i,
			o,
			a
		], v), v += 6;
	}
	return {
		cols: n,
		rows: r,
		count: c,
		influences: i,
		uvs: l,
		indices: _,
		restPositions: u,
		bone: d,
		weight: f,
		local: p
	};
}
function _d(e, t, n, r) {
	let i = e.influences;
	for (let a = 0; a < e.count; a++) {
		let o = 0, s = 0;
		for (let r = 0; r < i; r++) {
			let c = a * i + r, l = e.bone[c], u = n[l] ?? t[l], [d, f] = hd(u.angle, e.local[c * 2], e.local[c * 2 + 1]), p = e.weight[c];
			o += p * (u.x + d), s += p * (u.y + f);
		}
		r[a * 2] = o, r[a * 2 + 1] = s;
	}
}
// src/addons/2d/scene.ts
var vd = new Float32Array([
	0,
	0,
	1,
	0,
	0,
	1,
	1,
	1
]), yd = new Uint32Array([
	0,
	1,
	2,
	1,
	3,
	2
]), bd = (e) => new Float32Array([
	-e.w / 2,
	-e.h / 2,
	e.w / 2,
	-e.h / 2,
	-e.w / 2,
	e.h / 2,
	e.w / 2,
	e.h / 2
]);
function xd(e, t) {
	let n = e / Math.max(1, t) * 360, r = (e) => (e + n / 30) % 12, i = (e) => .5 - .5 * Math.max(-1, Math.min(r(e) - 3, 9 - r(e), 1));
	return Math.round(255 * i(0)) << 16 | Math.round(255 * i(8)) << 8 | Math.round(255 * i(4));
}
function Sd(e) {
	if (!e || typeof e != "object") return null;
	let t = e, n = {
		x: Number(t.x),
		y: Number(t.y),
		x2: Number(t.x2),
		y2: Number(t.y2),
		angle: Number(t.angle)
	};
	if (!Object.values(n).every(Number.isFinite)) return null;
	let r = Number(t.radius);
	return Number.isFinite(r) && r > 0 ? {
		...n,
		radius: r
	} : n;
}
var Cd = Math.PI / 180, wd = class e {
	constructor(e) {
		this.opts = e, this.app = new et(), this.entries = /* @__PURE__ */ new Map(), this.textResolution = 2, this.layers = /* @__PURE__ */ new Map(), this.order = [], this.ready = !1, this.destroyed = !1, this.restRef = void 0, this.restSig = "", this.rest = null, this.bones = null, this.debug = "", this.lighting = null, this.extras = [], this.width = e.width, this.height = e.height, this.camera = {
			x: e.width / 2,
			y: e.height / 2,
			zoom: 1
		}, this.nodes = new dd({
			render: (t, n) => {
				let r = this.entries.get(t);
				if (!r) return;
				let i = r.holder;
				n.x !== void 0 && (i.x = n.x), n.y !== void 0 && (i.y = n.y), n.rz !== void 0 && (i.rotation = n.rz), (n.sx !== void 0 || n.sy !== void 0) && i.scale.set(n.sx ?? 1, n.sy ?? 1), n.opacity !== void 0 && (i.alpha = n.opacity), n.visible !== void 0 && (i.visible = n.visible), n.z !== void 0 && (i.zIndex = n.z), n.color !== void 0 && n.color !== r.spec.fill && this.redraw(r, n.color), this.sortIfY(r), e.invalidate();
			},
			exists: (e) => this.entries.has(e),
			onReset: () => {
				for (let e of this.entries.values()) this.place(e);
				e.invalidate();
			}
		});
	}
	async init() {
		let e = this.opts, t = e.background.trim();
		await this.app.init({
			canvas: e.canvas,
			width: e.width,
			height: e.height,
			resolution: e.resolution,
			autoDensity: !1,
			antialias: !0,
			autoStart: !1,
			sharedTicker: !1,
			backgroundAlpha: t && t !== "transparent" ? 1 : 0,
			...t && t !== "transparent" ? { background: t } : {},
			preference: "webgl",
			preserveDrawingBuffer: !0
		}), this.destroyed ? this.app.destroy() : (this.app.ticker.stop(), this.ready = !0);
	}
	get isReady() {
		return this.ready;
	}
	resize(e, t) {
		if (!this.ready) return;
		let n = e / this.width, r = this.app.renderer;
		r.resolution = t, r.resize(Math.max(1, Math.round(e)), Math.max(1, Math.round(this.height * n))), this.app.stage.scale.set(n);
		let i = Math.min(8, Math.max(1, t * n * 1.5));
		if (Math.abs(i - this.textResolution) > .01) {
			this.textResolution = i;
			for (let e of this.entries.values()) e.art instanceof gt && (e.art.resolution = i);
		}
	}
	render() {
		this.ready && !this.destroyed && (this.lighting && this.drawLights(), this.app.render());
	}
	static {
		this.glow = null;
	}
	static glowTexture() {
		if (e.glow) return e.glow;
		let t = document.createElement("canvas");
		t.width = t.height = 256;
		let n = t.getContext("2d");
		if (n) {
			let e = n.createRadialGradient(128, 128, 0, 128, 128, 128);
			e.addColorStop(0, "rgba(255,255,255,1)"), e.addColorStop(.25, "rgba(255,255,255,0.75)"), e.addColorStop(.55, "rgba(255,255,255,0.3)"), e.addColorStop(.8, "rgba(255,255,255,0.08)"), e.addColorStop(1, "rgba(255,255,255,0)"), n.fillStyle = e, n.fillRect(0, 0, 256, 256);
		}
		return e.glow = _t.from(t), e.glow;
	}
	setLights(e, t) {
		if (!e) this.lighting && (this.lighting.overlay.destroy(), this.lighting.root.destroy({ children: !0 }), this.lighting.rt.destroy(!0), this.lighting = null, this.opts.invalidate());
		else if (this.ready) {
			if (!this.lighting) {
				let n = mt.create({
					width: this.width,
					height: this.height,
					resolution: .25
				}), r = new at(), i = new ct();
				r.addChild(i);
				let a = new ht(n);
				a.label = "lumieres", a.blendMode = "multiply", a.width = this.width, a.height = this.height, this.app.stage.addChild(a), this.lighting = {
					spec: e,
					resolve: t,
					root: r,
					base: i,
					pool: [],
					rt: n,
					overlay: a
				}, this.placeLightOverlay();
			}
			this.lighting.spec = e, this.lighting.resolve = t, this.opts.invalidate();
		}
	}
	get lightsLive() {
		return !!this.lighting && this.lighting.spec.lights.some((e) => e.flicker > 0);
	}
	placeLightOverlay() {
		if (!this.lighting) return;
		let e = this.order.findIndex((e) => e.parallax === 0);
		this.lighting.overlay.zIndex = e >= 0 ? e - .5 : this.order.length + 1;
	}
	drawLights() {
		let t = this.lighting, { spec: n } = t;
		t.base.clear().rect(0, 0, this.width, this.height).fill(new rt(n.ambient));
		let r = performance.now(), i = e.glowTexture(), a = 0;
		for (let e of n.lights) {
			let n = [e.x, e.y];
			if (e.follow) {
				let r = t.resolve(e.follow);
				if (!r) continue;
				n = [r[0] + e.x, r[1] + e.y];
			}
			let o = od(e, n, this.camera, this.width, this.height, r);
			if (!(o.x + o.r < 0 || o.y + o.r < 0 || o.x - o.r > this.width || o.y - o.r > this.height || o.intensity <= 0)) for (let n = 0; n < (o.intensity > 1 ? 2 : 1); n++) {
				let r = t.pool[a];
				r || (r = new ht(i), r.anchor.set(.5), r.blendMode = "add", t.pool.push(r), t.root.addChild(r));
				let s = n ? o.r * .5 : o.r;
				r.visible = !0, r.position.set(o.x, o.y), r.width = r.height = s * 2, r.tint = e.color, r.alpha = n ? o.intensity - 1 : Math.min(1, o.intensity), a++;
			}
		}
		for (let e = a; e < t.pool.length; e++) t.pool[e].visible = !1;
		this.app.renderer.render({
			container: t.root,
			target: t.rt,
			clear: !0
		});
	}
	destroy() {
		this.destroyed = !0, this.lighting = null, this.ready && this.app.destroy({ removeView: !1 }, {
			children: !0,
			texture: !0
		}), this.ready = !1, this.entries.clear(), this.layers.clear();
	}
	setLayers(e) {
		this.order = e;
		let t = this.app.stage, n = new Set(e.map((e) => e.name));
		for (let [e, r] of this.layers) n.has(e) || (t.removeChild(r.container), r.container.destroy({ children: !1 }), this.layers.delete(e));
		e.forEach((e, n) => {
			let r = this.layers.get(e.name);
			r || (r = {
				layer: e,
				container: new at({ sortableChildren: !0 })
			}, r.container.label = `layer:${e.name}`, this.layers.set(e.name, r), t.addChild(r.container)), r.layer = e, r.container.zIndex = n;
		}), t.sortableChildren = !0;
		for (let e of this.entries.values()) this.attach(e);
		for (let e of this.extras) {
			let t = this.layerOf(e.layer).container;
			e.c.zIndex < 0 ? t.addChildAt(e.c, 0) : t.addChild(e.c);
		}
		this.applyCamera(), this.placeLightOverlay();
	}
	attachExtra(e, t) {
		let n = this.extras.findIndex((t) => t.c === e);
		if (n >= 0 && this.extras.splice(n, 1), this.extras.push({
			c: e,
			layer: t
		}), this.ready) {
			let n = this.layerOf(t).container;
			e.parent !== n && (e.zIndex < 0 ? n.addChildAt(e, 0) : n.addChild(e));
		}
		this.opts.invalidate();
	}
	layerPoint(e, t, n) {
		return ed(t, n, this.layerOf(e).layer.parallax, this.camera, this.width, this.height);
	}
	setCamera(e) {
		this.camera = e, this.applyCamera();
	}
	applyCamera() {
		for (let { layer: e, container: t } of this.layers.values()) {
			let n = $u(e.parallax, this.camera, this.width, this.height);
			t.position.set(n.x, n.y), t.scale.set(n.scale);
		}
		this.opts.invalidate();
	}
	layerOf(e) {
		return this.layers.get(e) ?? this.layers.get("monde") ?? this.layers.get(this.order[this.order.length - 1]?.name ?? "");
	}
	syncSet(e, t) {
		let n = /* @__PURE__ */ new Set();
		for (let e of t) this.upsert(e), n.add(e.name);
		for (let t of e) n.has(t) || this.remove(t);
		return this.nodes.renderAll(), this.opts.invalidate(), n;
	}
	has(e) {
		return this.entries.has(e);
	}
	positionOf(e) {
		let t = this.entries.get(e);
		return t && t.holder.visible ? [t.holder.x, t.holder.y] : null;
	}
	get count() {
		return this.entries.size;
	}
	upsert(e) {
		let t = Ku(e), n = this.entries.get(e.name);
		if (!n) {
			let n = new at();
			n.label = e.name;
			let r = {
				spec: e,
				key: t,
				holder: n,
				art: null,
				layer: ""
			};
			this.entries.set(e.name, r), this.redraw(r), this.place(r), this.attach(r);
			return;
		}
		let r = n.spec.layer !== e.layer;
		n.spec = e, n.key !== t && (n.key = t, this.redraw(n, this.nodes.state(e.name)?.color), this.nodes.state(e.name)?.visible === void 0 && (n.holder.visible = !e.hidden), this.nodes.state(e.name)?.opacity === void 0 && (n.holder.alpha = e.opacity), n.holder.blendMode = e.blend, this.nodes.state(e.name)?.z === void 0 && (n.holder.zIndex = e.z)), r && this.attach(n);
	}
	remove(e) {
		let t = this.entries.get(e);
		t && (t.holder.parent?.removeChild(t.holder), t.holder.destroy({ children: !0 }), this.entries.delete(e));
	}
	place(e) {
		let t = e.spec;
		e.holder.position.set(t.x, t.y), e.holder.rotation = t.angle * Cd, e.holder.scale.set(1), e.holder.alpha = t.opacity, e.holder.blendMode = t.blend, e.holder.visible = !t.hidden, e.holder.zIndex = t.z, this.sortIfY(e);
	}
	attach(e) {
		let t = this.layerOf(e.spec.layer);
		t && (e.layer = t.layer.name, e.holder.parent !== t.container && t.container.addChild(e.holder), this.sortIfY(e));
	}
	sortIfY(e) {
		this.layers.get(e.layer)?.layer.sortY && (e.holder.zIndex = e.holder.y + (this.nodes.state(e.spec.name)?.z ?? e.spec.z) * 1e4);
	}
	get hasLive() {
		for (let e of this.entries.values()) if (e.live) return !0;
		return !1;
	}
	refreshLive() {
		let e = !1;
		for (let t of this.entries.values()) {
			let n = t.live;
			if (!n || n.sp.destroyed) continue;
			let r = t.spec.source.slice(1), i = this.opts.lookup?.(r) ?? document.getElementById(r);
			if (!sd(i) || i.frameSeq === n.seq) continue;
			n.seq = i.frameSeq;
			let a = i.getFrameCanvas();
			if (!(!a || a.width < 1 || a.height < 1)) {
				if (n.canvas !== a || n.w !== a.width || n.h !== a.height) {
					let e = n.sp.texture;
					n.sp.texture = new _t({ source: new nt({
						resource: a,
						width: a.width,
						height: a.height,
						resolution: 1
					}) }), e !== _t.EMPTY && e.destroy(!0), n.canvas = a, n.w = a.width, n.h = a.height;
				} else n.sp.texture.source.update();
				if (n.sp instanceof ht) {
					let e = Math.min(t.spec.w / a.width, t.spec.h / a.height);
					n.sp.width = a.width * e, n.sp.height = a.height * e;
				}
				this.applyPivot(t), e = !0;
			}
		}
		return e;
	}
	redraw(e, t) {
		let n = e.spec, r = t ?? n.fill;
		e.live = void 0, e.mesh = void 0, e.art &&= (e.holder.removeChild(e.art), e.art.destroy(), null);
		let i;
		if (n.shape === "text") {
			let e = new gt({
				text: n.text,
				resolution: this.textResolution,
				style: {
					fill: r || "#ffffff",
					fontSize: n.fontSize,
					fontFamily: n.font || this.opts.font || "system-ui, sans-serif",
					align: "center"
				}
			});
			e.anchor.set(.5), i = e;
		} else if (n.shape === "image") {
			let t = new ht(_t.EMPTY);
			if (t.anchor.set(.5), t.width = n.w, t.height = n.h, n.source && !n.src && (e.live = {
				sp: t,
				seq: -1,
				canvas: null,
				w: 0,
				h: 0
			}), n.src) {
				let r = new Image();
				r.crossOrigin = "anonymous", r.decoding = "async", r.onload = () => {
					t.destroyed || (t.texture = _t.from(r), t.width = n.w, t.height = n.h, this.applyPivot(e), this.opts.invalidate());
				}, r.src = n.src;
			}
			i = t;
		} else if (n.shape === "mesh") {
			let t = new ft({
				positions: bd(n),
				uvs: vd,
				indices: yd
			}), r = new dt({
				geometry: t,
				texture: _t.EMPTY
			});
			if (e.mesh = {
				m: r,
				geom: t,
				skin: null,
				frames: [],
				names: [],
				sig: ""
			}, n.source && !n.src && (e.live = {
				sp: r,
				seq: -1,
				canvas: null,
				w: 0,
				h: 0
			}), n.src) {
				let e = new Image();
				e.crossOrigin = "anonymous", e.decoding = "async", e.onload = () => {
					r.destroyed || (r.texture = _t.from(e), this.opts.invalidate());
				}, e.src = n.src;
			}
			i = r;
		} else {
			let e = new ct();
			n.shape === "circle" ? e.circle(0, 0, n.r) : n.shape === "polygon" ? e.poly(n.points.flat(), !0) : n.radius > 0 ? e.roundRect(-n.w / 2, -n.h / 2, n.w, n.h, n.radius) : e.rect(-n.w / 2, -n.h / 2, n.w, n.h), r && e.fill({ color: r }), n.stroke && n.line > 0 && e.stroke({
				color: n.stroke,
				width: n.line
			}), !r && !(n.stroke && n.line > 0) && e.fill({ color: "#94a3b8" }), i = e;
		}
		e.art = i, e.holder.addChild(i), this.applyPivot(e), this.skinMesh(e), this.opts.invalidate();
	}
	setSkeleton(e, t) {
		let n = (e) => e && typeof e == "object" ? e : null;
		e !== this.restRef && (this.restRef = e, this.rest = n(e), this.restSig = this.rest ? JSON.stringify(this.rest) : ""), this.bones = n(t);
		for (let e of this.entries.values()) this.skinMesh(e);
	}
	skinMesh(e) {
		let t = e.mesh;
		if (!t) return;
		let n = e.spec, r = this.rest, i = r ? (n.skinBones.length ? n.skinBones : Object.keys(r)).filter((e) => Sd(r[e])) : [], a = `${this.restSig}|${i.join(",")}|${n.x},${n.y}`;
		if (t.sig !== a) {
			t.sig = a;
			let e = i.map((e) => Sd(r?.[e])), o = e.length ? gd({
				x: n.x,
				y: n.y,
				w: n.w,
				h: n.h,
				cols: n.cols,
				rows: n.rows,
				rest: e,
				falloff: n.falloff,
				influences: n.influences
			}) : null;
			t.skin = o, t.frames = e, t.names = i, o ? (t.geom.indices = o.indices, t.geom.uvs = o.uvs, t.geom.positions = new Float32Array(o.count * 2)) : (t.geom.indices = yd, t.geom.uvs = vd, t.geom.positions = bd(n));
		}
		let o = t.skin;
		if (!o) return;
		let s = t.names.map((e) => Sd(this.bones?.[e])), c = t.geom.positions;
		_d(o, t.frames, s, c);
		for (let e = 0; e < o.count; e++) c[e * 2] -= n.x, c[e * 2 + 1] -= n.y;
		t.geom.buffers[0].update(), this.drawDebug(e), this.opts.invalidate();
	}
	setDebug(e) {
		this.debug = e.trim();
		for (let e of this.entries.values()) this.skinMesh(e);
	}
	drawDebug(e) {
		let t = e.mesh;
		if (!t) return;
		let n = this.debug, r = n === "bones" || n === "all" || n === "true", i = n === "mesh" || n === "all" || n === "true";
		if (!r && !i) {
			t.dbg &&= (t.dbg.destroy(), void 0);
			return;
		}
		let a = t.skin;
		if (!a) return;
		t.dbg || (t.dbg = new ct(), e.holder.addChild(t.dbg));
		let o = t.dbg;
		o.clear();
		let s = e.spec.x, c = e.spec.y, l = t.geom.positions;
		if (i) {
			let e = a.cols + 1;
			for (let t = 0; t <= a.rows; t++) for (let n = 0; n <= a.cols; n++) {
				let r = t * e + n;
				n < a.cols && o.moveTo(l[r * 2], l[r * 2 + 1]).lineTo(l[(r + 1) * 2], l[(r + 1) * 2 + 1]), t < a.rows && o.moveTo(l[r * 2], l[r * 2 + 1]).lineTo(l[(r + e) * 2], l[(r + e) * 2 + 1]);
			}
			o.stroke({
				color: 16777215,
				width: .6,
				alpha: .35
			});
			for (let e = 0; e < a.count; e++) {
				let n = a.bone[e * a.influences];
				o.circle(l[e * 2], l[e * 2 + 1], 1.8).fill({ color: xd(n, t.names.length) });
			}
		}
		if (r) {
			for (let e of t.frames) o.moveTo(e.x - s, e.y - c).lineTo(e.x2 - s, e.y2 - c);
			o.stroke({
				color: 9741240,
				width: 2,
				alpha: .8
			}), t.names.forEach((e, n) => {
				let r = Sd(this.bones?.[e]);
				r && (o.moveTo(r.x - s, r.y - c).lineTo(r.x2 - s, r.y2 - c).stroke({
					color: xd(n, t.names.length),
					width: 3
				}), o.circle(r.x - s, r.y - c, 4).fill({ color: 16436245 }));
			});
		}
	}
	applyPivot(e) {
		let t = e.art;
		if (!t) return;
		let n = e.spec, [r, i] = n.shape === "text" || n.shape === "image" || n.shape === "mesh" ? [t.width, t.height] : n.shape === "circle" ? [2 * n.r, 2 * n.r] : [n.w, n.h], [a, o] = td(n, r, i);
		t.position.set(a, o);
	}
	pick(e, t, n) {
		for (let r = this.order.length - 1; r >= 0; r--) {
			let i = this.order[r], a = this.layers.get(i.name);
			if (!a) continue;
			let [o, s] = ed(e, t, i.parallax, this.camera, this.width, this.height), c = [...a.container.children].sort((e, t) => t.zIndex - e.zIndex);
			for (let e of c) {
				let t = this.entries.get(e.label);
				if (!t || !e.visible || e.alpha <= 0 || !n(t.spec.name)) continue;
				let r = e.toLocal({
					x: o,
					y: s
				}, a.container), i = t.art && t.spec.shape === "text" ? [t.art.width, t.art.height] : void 0;
				if (nd(t.spec, r.x, r.y, i)) return {
					name: t.spec.name,
					x: o,
					y: s
				};
			}
		}
		return null;
	}
	worldPoint(e, t) {
		return ed(e, t, (this.order.find((e) => e.name === "monde") ?? this.order.find((e) => e.parallax === 1) ?? this.order[0])?.parallax ?? 1, this.camera, this.width, this.height);
	}
}, Td = class extends HTMLElement {
	connectedCallback() {
		this.style.display = "none";
	}
};
customElements.get("sonic-sprite") || customElements.define("sonic-sprite", Td);
// src/addons/2d/2d.ts
var Ed = "sonic-2d";
function Dd() {
	try {
		return typeof window < "u" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	} catch {
		return !1;
	}
}
var $ = class extends k {
	constructor(...e) {
		super(...e), this.dataProvider = "", this.width = 800, this.height = 450, this.background = "", this.layers = "", this.camera = "", this.lights = "", this.sprites = "", this.target = "", this.pickActionType = "", this.pickNames = "", this.pickEmpty = !1, this.outDataProvider = "", this.maxDpr = 2, this.debug = "", this.monde = "", this.mondeLayer = "", this.monde2d = "", this.drag = "", this.dragSelected = !1, this.keepHeading = !1, this.selectedName = "", this.m2 = null, this.m2Ref = void 0, this.m2Sig = "", this.m2Parsed = null, this.mondeR = null, this.mondeRef = void 0, this.mondeSig = "", this.mondeParsed = null, this.mondePatch = /* @__PURE__ */ new Map(), this.dragging = null, this.placedOut = null, this.contactOut = null, this.hitsOut = null, this.emitOut = null, this.physOut = null, this.lastForcesJson = "", this.lastEmitJson = "", this.lastFxJson = "", this.lastQueriesJson = "", this.queriesOut = null, this.infiniOut = null, this.liveConflicts = null, this.scene = null, this.canvas = null, this.publisher = null, this.unsubs = [], this.observer = null, this.resizeObserver = null, this.childOwned = /* @__PURE__ */ new Set(), this.listOwned = /* @__PURE__ */ new Set(), this.listSpecs = [], this.childErrors = [], this.listErrors = [], this.layerErrors = [], this.status = "loading", this.error = "", this.raf = 0, this.dirty = !1, this.camTween = null, this.cam = Yu(800, 450), this.camSig = "", this.tap = null, this.lastOut = "", this.resyncQueued = !1, this.frameSeq = 0, this.onData = () => {
			let e = this.scene;
			if (!e?.isReady) return;
			let t = this.publisher?.get();
			if (!t || typeof t != "object") return;
			let n = !Dd() && document.visibilityState !== "hidden", r = performance.now();
			if (t.monde !== void 0 && this.syncMonde(t.monde), this.syncSelection(t.selection), t.monde2d !== void 0 && this.syncMonde2d(t.monde2d), t.nodes !== void 0) {
				let i = t.nodes;
				this.m2?.instanceCount && (i = this.routeNodes2(i, r, n)), this.mondeR?.instanceCount && (i = this.routeNodes(i, r, n)), e.nodes.apply(i, r, n);
			}
			if (t.emit !== void 0 && this.mondeR) {
				let e = "";
				try {
					e = JSON.stringify(t.emit);
				} catch {}
				e && e !== this.lastEmitJson && (this.lastEmitJson = e, this.mondeR.applyEmit(JSON.parse(e)) && (this.mondeBusy = !0));
			}
			if (t.forces !== void 0 && this.mondeR) {
				let e = "";
				try {
					e = JSON.stringify(t.forces);
				} catch {}
				e && e !== this.lastForcesJson && (this.lastForcesJson = e, this.mondeR.applyForces(JSON.parse(e)) && (this.mondeBusy = !0));
			}
			if (t.tiles !== void 0 && this.mondeR && this.mondeR.applyTiles(JSON.parse(JSON.stringify(t.tiles))), t.queries !== void 0 && this.mondeR) {
				let e = "";
				try {
					e = JSON.stringify(t.queries);
				} catch {}
				e && e !== this.lastQueriesJson && (this.lastQueriesJson = e, this.mondeR.applyQueries(JSON.parse(e)), this.mondeBusy = !0);
			}
			if (t.fx !== void 0 && this.mondeR) {
				let e = "";
				try {
					e = JSON.stringify(t.fx);
				} catch {}
				e && e !== this.lastFxJson && (this.lastFxJson = e, this.mondeR.applyParticles(JSON.parse(e)) && (this.mondeBusy = !0));
			}
			(t.rest !== void 0 || t.bones !== void 0) && e.setSkeleton(t.rest, t.bones), t.camera !== void 0 && !this.camera.trim() && this.applyCameraSpec(t.camera, n), t.lights !== void 0 && !this.lights.trim() && this.applyLights(t.lights), this.publishOut(), this.invalidate();
		}, this.m2Patch = /* @__PURE__ */ new Map(), this.m2Info = null, this.lightsSig = "", this.inFrame = !1, this.frame = (e) => {
			this.raf = 0;
			let t = this.scene;
			if (t?.isReady) {
				this.inFrame = !0;
				try {
					this.drawFrame(t, e);
				} finally {
					this.inFrame = !1;
				}
				(this.dirty || t.nodes.active || this.camTween || t.hasLive || t.lightsLive || this.mondeBusy) && (this.raf = requestAnimationFrame(this.frame));
			}
		}, this.mondeBusy = !1, this.onVisibility = () => {
			document.visibilityState === "hidden" && this.scene && (this.scene.nodes.finish(), this.camTween &&= (this.cam = this.camTween.to, this.scene.setCamera(this.cam), null));
		}, this.onDown = (e) => {
			if (e.composedPath().some((e) => e instanceof HTMLElement && e.hasAttribute("data-overlay"))) {
				this.tap = null;
				return;
			}
			if (e.button !== 0) return;
			this.tap = {
				x: e.clientX,
				y: e.clientY,
				t: performance.now()
			};
			let t = this.mondeR, n = this.scene;
			if (!this.drag || !t?.instanceCount || !n?.isReady || this.dragging) return;
			let [r, i] = this.scenePoint(e), [a, o] = n.layerPoint(this.mondeLayer || "monde", r, i), s = t.grab(a, o, this.drag);
			if (this.dragSelected && (!this.selectedName || s !== this.selectedName) && (s = ""), !s) return;
			let c = {
				name: s,
				id: e.pointerId,
				sx: r,
				sy: i,
				ry: this.keepHeading ? t.driver.instances.get(s)?.t.ry : void 0,
				last: null,
				stop: () => {}
			};
			c.stop = Iu(this, (e) => {
				let t = this.mondeR?.driver.instances.get(s)?.t;
				c.ry = Lu((c.ry ?? t?.ry ?? 0) + e), this.moveDrag();
			}), this.dragging = c;
			try {
				this.setPointerCapture(e.pointerId);
			} catch {}
		}, this.onMove = (e) => {
			let t = this.dragging;
			t && e.pointerId === t.id && (!t.last && this.tap && Math.hypot(e.clientX - this.tap.x, e.clientY - this.tap.y) < 4 || ([t.sx, t.sy] = this.scenePoint(e), this.moveDrag()));
		}, this.onUp = (e) => {
			if (!this.dragging && e.composedPath().some((e) => e instanceof HTMLElement && e.hasAttribute("data-overlay"))) return;
			let t = this.dragging;
			if (t && e.pointerId === t.id) {
				this.dragging = null, t.stop();
				try {
					this.releasePointerCapture(t.id);
				} catch {}
				if (t.last && this.mondeR) {
					this.mondeR.dropped(t.name);
					let e = this.placedOut ?? t.last;
					this.target && P(this.target, {
						type: "place",
						payload: e
					}), this.dispatchEvent(new CustomEvent("place", {
						detail: e,
						bubbles: !0,
						composed: !0
					})), this.tap = null;
					return;
				}
			}
			let n = this.tap;
			this.tap = null;
			let r = this.scene;
			if (!n || e.button !== 0 || !this.target || !r?.isReady || Math.hypot(e.clientX - n.x, e.clientY - n.y) >= 6 || performance.now() - n.t >= 400) return;
			let i = this.getBoundingClientRect(), a = i.width / this.width || 1, o = (e.clientX - i.left) / a, s = (e.clientY - i.top) / a, c = ue(this.pickNames), l = (e) => Math.round(e * 100) / 100, u = this.pickActionType || "pick";
			if (this.m2?.instanceCount && this.m2Parsed) {
				let e = this.m2Parsed.layers.length ? this.m2Parsed.layers.map((e) => e.name).reverse() : ["monde"];
				for (let t of e) {
					let [e, n] = r.layerPoint(t, o, s), i = this.m2.pick(t, e, n);
					if (i && (!c || c.test(i.instance))) {
						P(this.target, {
							type: u,
							payload: {
								objectId: i.instance,
								part: i.part,
								x: l(e),
								y: l(n)
							}
						});
						return;
					}
				}
			}
			if (this.mondeR?.instanceCount) {
				let [e, t] = r.layerPoint(this.mondeLayer || "monde", o, s), n = this.mondeR.driver, i = this.mondeR.pick(e, t, (e) => n.movable(e) && (!c || c.test(e))) ?? this.mondeR.pick(e, t);
				if (i && (!c || c.test(i.instance))) {
					let r = n.movable(i.instance) ? {
						instance: i.instance,
						src: n.instances.get(i.instance)?.placement.src ?? -1
					} : {};
					P(this.target, {
						type: u,
						payload: {
							objectId: i.instance,
							part: i.part,
							x: l(e),
							y: l(t),
							...r
						}
					});
					return;
				}
			}
			let d = r.pick(o, s, (e) => !c || c.test(e));
			if (d) P(this.target, {
				type: u,
				payload: {
					objectId: d.name,
					x: l(d.x),
					y: l(d.y)
				}
			});
			else if (this.pickEmpty) {
				let [e, t] = r.worldPoint(o, s);
				P(this.target, {
					type: u,
					payload: {
						objectId: null,
						x: l(e),
						y: l(t)
					}
				});
			}
		};
	}
	static {
		this.styles = A`
    :host {
      display: block;
      position: relative;
      aspect-ratio: var(--sonic-2d-ar, 16 / 9);
      overflow: hidden;
      touch-action: manipulation;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
    .anchor {
      position: absolute;
      left: 0;
      top: 0;
      z-index: 2;
      width: 0;
      height: 0;
      pointer-events: none;
    }
    .anchor[hidden] {
      display: none;
    }
    .bubble {
      position: absolute;
      left: 0;
      bottom: 10px;
      transform: translateX(-50%);
      pointer-events: auto;
      white-space: nowrap;
    }
    .msg {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      font: 0.9rem system-ui, sans-serif;
      opacity: 0.7;
    }
  `;
	}
	get runtime() {
		return this.scene;
	}
	connectedCallback() {
		super.connectedCallback(), this.observer = new MutationObserver(() => this.queueResync()), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0
		}), document.addEventListener("visibilitychange", this.onVisibility);
	}
	disconnectedCallback() {
		this.observer?.disconnect(), this.observer = null, this.resizeObserver?.disconnect(), this.resizeObserver = null, document.removeEventListener("visibilitychange", this.onVisibility), this.unbind();
		for (let e of this.unsubs) e();
		this.unsubs = [], this.raf && cancelAnimationFrame(this.raf), this.raf = 0, this.mondeR?.destroy(), this.mondeR = null, this.m2?.destroy(), this.m2 = null, this.scene?.destroy(), this.scene = null, super.disconnectedCallback();
	}
	render() {
		return j`<canvas part="canvas"></canvas><div class="anchor" part="selection-anchor" data-overlay hidden><div class="bubble"><slot name="selection"></slot></div></div>${this.status === "error" ? j`<div class="msg">${this.error}</div>` : null}`;
	}
	placeAnchor() {
		let e = this.renderRoot.querySelector(".anchor"), t = this.mondeR?.selectionTop() ?? null;
		if (!e) return;
		if (!t || !this.canvas) {
			e.hidden = !0;
			return;
		}
		let n = this.canvas.clientWidth / (this.width || 1);
		e.hidden = !1, e.style.transform = `translate(${Math.round(t.x * n + this.canvas.offsetLeft)}px, ${Math.round(t.y * n + this.canvas.offsetTop)}px)`;
	}
	getFrameCanvas() {
		return this.scene?.isReady ? this.canvas : null;
	}
	firstUpdated() {
		this.canvas = this.renderRoot.querySelector("canvas"), this.addEventListener("pointerdown", this.onDown), this.addEventListener("pointerup", this.onUp), this.addEventListener("pointermove", this.onMove), this.resizeObserver = new ResizeObserver(() => this.syncSize()), this.resizeObserver.observe(this), this.build();
	}
	updated(e) {
		this.style.setProperty("--sonic-2d-ar", `${this.width} / ${this.height}`), this.scene && ((e.has("width") || e.has("height") || e.has("background")) && e.get("width") !== void 0 ? this.build() : (e.has("layers") && this.applyLayers(), e.has("debug") && this.scene.setDebug(this.debug), e.has("dataProvider") && this.bind(), (e.has("sprites") || e.has("camera") || e.has("lights")) && this.listen(), e.has("monde") && this.syncMonde(this.publisher?.get()?.monde), e.has("mondeLayer") && this.mondeR && this.scene.attachExtra(this.mondeR.container, this.mondeLayer || "monde"), e.has("monde2d") && this.syncMonde2d(this.publisher?.get()?.monde2d)));
	}
	async build() {
		if (!this.canvas) return;
		this.mondeR?.destroy(), this.mondeR = null, this.m2?.destroy(), this.m2 = null, this.scene?.destroy();
		let e = document.createElement("canvas");
		e.setAttribute("part", "canvas"), this.canvas.replaceWith(e), this.canvas = e, this.childOwned = /* @__PURE__ */ new Set(), this.listOwned = /* @__PURE__ */ new Set();
		let t = new wd({
			canvas: e,
			width: Math.max(10, this.width),
			height: Math.max(10, this.height),
			background: this.background,
			resolution: this.dpr(),
			font: this.parentElement && getComputedStyle(this.parentElement).fontFamily || void 0,
			invalidate: () => this.invalidate(),
			lookup: (e) => {
				let t = this.getRootNode();
				return (t instanceof Document || t instanceof ShadowRoot ? t.getElementById(e) : null) ?? document.getElementById(e);
			}
		});
		this.scene = t, this.status = "loading", this.publishOut();
		try {
			await t.init(), e.style.touchAction = "inherit";
		} catch (e) {
			if (this.scene !== t) return;
			this.status = "error", this.error = `Rendu 2D indisponible (WebGL) : ${e instanceof Error ? e.message : String(e)}`, this.scene = null, this.requestUpdate(), this.publishOut();
			return;
		}
		this.scene === t && (this.cam = Yu(this.width, this.height), this.camSig = "", this.lightsSig = "", this.applyLayers(), t.setDebug(this.debug), this.m2 = new Mu(() => this.invalidate(), (e, n) => t.attachExtra(e, n), () => [this.width, this.height]), this.m2Ref = void 0, this.m2Sig = "", this.syncMonde2d(this.publisher?.get()?.monde2d), this.mondeR = new al(() => this.invalidate()), this.mondeR.onPlaced = (e) => {
			this.placedOut = e, this.publishOut();
		}, this.mondeR.onContact = (e) => {
			this.contactOut = {
				...e,
				t: Date.now()
			}, this.publishOut();
		}, this.mondeR.onHits = (e) => {
			let t = {
				hits: e.slice(0, 64),
				t: Date.now()
			};
			if (this.target) {
				let e = this.target;
				setTimeout(() => P(e, {
					type: "hit",
					payload: t
				}), 0);
			}
			this.dispatchEvent(new CustomEvent("monde-hit", {
				detail: t,
				bubbles: !0,
				composed: !0
			})), this.hitsOut = t, this.publishOut();
		}, this.mondeR.onExpire = (e) => {
			if (this.target) {
				let t = this.target;
				setTimeout(() => P(t, {
					type: "expire",
					payload: e
				}), 0);
			}
		}, this.mondeR.onInfiniState = (e) => {
			this.infiniOut = e, this.publishOut();
		}, this.mondeR.infini.onEnter = (e) => {
			if (this.target) {
				let t = this.target;
				setTimeout(() => P(t, {
					type: "tileEnter",
					payload: e
				}), 0);
			}
		}, this.mondeR.onQueries = (e) => {
			this.queriesOut = {
				...this.queriesOut ?? {},
				...e
			}, this.publishOut();
		}, this.mondeR.onSensor = (e) => {
			let { type: t, ...n } = e;
			if (this.target) {
				let e = this.target;
				setTimeout(() => P(e, {
					type: t,
					payload: n
				}), 0);
			}
			this.dispatchEvent(new CustomEvent(`monde-${t}`, {
				detail: n,
				bubbles: !0,
				composed: !0
			}));
		}, this.mondeR.onPhysics = (e) => {
			this.physOut = e, this.publishOut();
		}, this.mondeR.onContacts = (e) => {
			for (let t of e.slice(0, 16)) {
				if (this.target) {
					let e = this.target;
					setTimeout(() => P(e, {
						type: "contact",
						payload: t
					}), 0);
				}
				this.dispatchEvent(new CustomEvent("monde-contact", {
					detail: t,
					bubbles: !0,
					composed: !0
				}));
			}
		}, this.mondeR.onRest = (e) => {
			if (this.target) {
				let t = this.target;
				setTimeout(() => P(t, {
					type: "rest",
					payload: { bodies: e }
				}), 0);
			}
		}, this.mondeR.onEmitStats = (e) => {
			this.emitOut = e, this.publishOut();
		}, this.mondeR.onConflicts = (e) => {
			this.liveConflicts = e, this.publishOut();
		}, t.attachExtra(this.mondeR.container, this.mondeLayer || "monde"), this.mondeRef = void 0, this.mondeSig = "", this.mondePatch.clear(), this.syncMonde(this.publisher?.get()?.monde), this.syncSize(), this.resync(), this.listen(), this.bind(), this.status = "ready", this.publishOut(), this.invalidate());
	}
	dpr() {
		return Math.max(1, Math.min(this.maxDpr || 2, window.devicePixelRatio || 1));
	}
	syncSize() {
		if (!this.scene?.isReady) return;
		let e = this.clientWidth || this.width;
		this.scene.resize(e, this.dpr()), this.invalidate();
	}
	applyLayers() {
		if (!this.scene) return;
		let { layers: e, errors: t } = Ju(this.layers);
		this.layerErrors = t, this.scene.setLayers(e);
	}
	queueResync() {
		this.resyncQueued || (this.resyncQueued = !0, queueMicrotask(() => {
			this.resyncQueued = !1, this.resync();
		}));
	}
	resync() {
		let e = this.scene;
		if (!e?.isReady) return;
		let t = [], n = [], r = /* @__PURE__ */ new Set(), i = 0;
		for (let e of this.querySelectorAll("sonic-sprite")) {
			let { spec: a, errors: o } = Gu(Object.fromEntries([...e.attributes].map((e) => [e.name, e.value])), `sprite${++i}`);
			t.push(...o), r.has(a.name) && t.push(`sprite "${a.name}" déclaré deux fois`), r.add(a.name), n.push(a);
		}
		this.childErrors = t, this.childOwned = e.syncSet(this.childOwned, n), this.publishOut();
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [];
		let e = this.camera.trim();
		if (e) {
			this.unsubs.push(z(e, (e) => {
				let t = !Dd() && document.visibilityState !== "hidden";
				this.applyCameraSpec(e, t), this.invalidate();
			}));
			try {
				let t = Ma(e).get();
				t && typeof t == "object" && Object.keys(t).length && this.applyCameraSpec(JSON.parse(JSON.stringify(t)), !1);
			} catch {}
		}
		let t = this.lights.trim();
		if (t) {
			this.unsubs.push(z(t, (e) => this.applyLights(e)));
			try {
				this.applyLights(Ma(t).get());
			} catch {}
		} else this.applyLights(this.publisher?.get()?.lights ?? null);
		let n = this.sprites.trim();
		n ? this.unsubs.push(z(n, (e) => {
			let t = Array.isArray(e) ? e : e && typeof e == "object" ? Object.values(e) : [], n = [], r = [];
			t.length > 500 && n.push(`sprites : ${t.length} éléments, 500 au plus`), t.slice(0, 500).forEach((e, t) => {
				if (!e || typeof e != "object") return;
				let { spec: i, errors: a } = Gu(e, `item${t}`);
				n.push(...a), this.childOwned.has(i.name) ? n.push(`"${i.name}" existe déjà (enfant sonic-sprite)`) : r.push(i);
			}), this.listSpecs = r, this.listErrors = n, this.scene?.isReady && (this.listOwned = this.scene.syncSet(this.listOwned, r)), this.publishOut();
		})) : this.scene && this.listOwned.size && (this.listOwned = this.scene.syncSet(this.listOwned, []));
	}
	syncSelection(e) {
		let t = typeof e == "object" && e ? e.valueOf() : e, n = typeof t == "string" ? t : "";
		n !== this.selectedName && (this.selectedName = n, this.mondeR?.select(n), this.invalidate());
	}
	syncMonde(e) {
		let t = this.mondeR;
		if (!t) return;
		let n = e, r = !1;
		if (!n && this.monde.trim()) try {
			n = JSON.parse(this.monde);
		} catch {
			n = { invalide: this.monde.length }, r = !0;
		}
		this.mondeRef = n;
		let i = n ? String(ee(JSON.stringify(n))) : "";
		if (i === this.mondeSig) return;
		if (this.mondeSig = i, this.mondePatch.clear(), !n) {
			this.mondeParsed = null, t.clear();
			return;
		}
		this.mondeParsed = le(n, this.mondeParsed), this.liveConflicts = null, r && this.mondeParsed.issues.push({
			path: "",
			message: "attribut monde : JSON invalide"
		});
		try {
			t.set(this.mondeParsed, performance.now());
		} catch (e) {
			this.mondeParsed.issues.push({
				path: "",
				message: `rendu 2D : ${e instanceof Error ? e.message : String(e)}`
			}), t.clear();
		}
		this.publishOut();
		let a = this.publisher?.get();
		a?.nodes && typeof a.nodes == "object" && this.routeNodes(a.nodes, performance.now(), !1);
	}
	syncMonde2d(e) {
		let t = this.m2, n = this.scene;
		if (!t || !n) return;
		let r = e, i = !1;
		if (!r && this.monde2d.trim()) try {
			r = JSON.parse(this.monde2d);
		} catch {
			r = { invalide: this.monde2d.length }, i = !0;
		}
		if (r === this.m2Ref) return;
		this.m2Ref = r;
		let a = r ? String(ee(JSON.stringify(r))) : "";
		if (a === this.m2Sig) return;
		if (this.m2Sig = a, this.m2Patch.clear(), !r) {
			this.m2Parsed = null, this.m2Info = null, t.clear(), this.layers.trim() || this.applyLayers(), this.publishOut();
			return;
		}
		let o = du(r, this.m2Parsed);
		if (this.m2Parsed = o, this.m2Info = null, i && o.issues.push({
			path: "",
			message: "attribut monde2d : JSON invalide"
		}), this.layers.trim() || o.layers.length || this.applyLayers(), o.layers.length && !this.layers.trim()) {
			let e = o.layers.map((e) => ({
				name: e.name,
				parallax: Math.max(0, e.parallax),
				sortY: e.ysort
			}));
			n.setLayers(e);
		}
		t.sky.zIndex = -1e9, n.attachExtra(t.sky, o.layers[0]?.name ?? "monde");
		try {
			t.set(o, performance.now());
		} catch (e) {
			o.issues.push({
				path: "",
				message: `rendu monde2d : ${e instanceof Error ? e.message : String(e)}`
			}), t.clear(), this.m2Info = null;
		}
		this.publishOut();
		let s = this.publisher?.get();
		s?.nodes && typeof s.nodes == "object" && this.routeNodes2(s.nodes, performance.now(), !1);
	}
	routeNodes2(e, t, n) {
		let r = this.m2;
		if (!r || !e || typeof e != "object") return e;
		let i = {};
		for (let [a, o] of Object.entries(e)) {
			if (!r.has(a)) {
				i[a] = o;
				continue;
			}
			let e = JSON.stringify(o);
			this.m2Patch.get(a) !== e && (this.m2Patch.set(a, e), r.apply(a, o, t, n));
		}
		return i;
	}
	routeNodes(e, t, n) {
		let r = this.mondeR;
		if (!r || !e || typeof e != "object") return e;
		let i = {};
		for (let [a, o] of Object.entries(e)) {
			if (!r.has(a)) {
				i[a] = o;
				continue;
			}
			let e = JSON.stringify(o);
			this.mondePatch.get(a) !== e && (this.mondePatch.set(a, e), r.apply(a, r.guard(a, o), t, n));
		}
		return i;
	}
	applyLights(e) {
		let t = "";
		try {
			t = JSON.stringify(e) ?? "";
		} catch {}
		if (t === this.lightsSig && this.scene?.isReady) return;
		this.lightsSig = t;
		let n = this.scene;
		n?.isReady && (n.setLights(ad(e && typeof e == "object" ? JSON.parse(t) : e), (e) => this.m2?.positionOf(e) ?? n.positionOf(e)), this.invalidate());
	}
	applyCameraSpec(e, t) {
		let n = JSON.stringify(e);
		if (n === this.camSig) return;
		this.camSig = n;
		let r = Qu(e, this.cam), i = e?.ease;
		t && i && O(i.ms) && i.ms > 0 ? this.camTween = {
			from: { ...this.cam },
			to: r,
			start: null,
			ms: i.ms,
			curve: i.curve ?? "linear"
		} : (this.camTween = null, this.cam = r, this.scene?.setCamera(r));
	}
	bind() {
		this.unbind();
		let e = this.dataProvider.trim() || Le.getAncestorAttributeValue(this.parentElement, "dataProvider") || "";
		if (!e) return;
		let t = Ma(e);
		this.publisher = t, t.onAssign(this.onData, !1), t.onInternalMutation(this.onData), this.onData();
	}
	unbind() {
		this.publisher &&= (this.publisher.offAssign(this.onData), this.publisher.offInternalMutation(this.onData), null);
	}
	invalidate() {
		this.dirty = !0, !this.raf && !this.inFrame && (this.raf = requestAnimationFrame(this.frame));
	}
	drawFrame(e, t) {
		let n = e.nodes.step(t);
		if (this.mondeR || this.m2) {
			let e = this.mondeR ? this.mondeR.step(t) : !1, r = this.m2 ? this.m2.step(t) : !1;
			this.mondeBusy = e || r, n ||= this.mondeBusy;
		}
		if (this.camTween) {
			let { cam: r, done: i } = Zu(this.camTween, t);
			this.cam = r, e.setCamera(this.cam), i ? this.camTween = null : n = !0;
		}
		e.hasLive && e.refreshLive() && (this.dirty = !0), e.lightsLive && (this.dirty = !0), (this.dirty || n) && (this.dirty = !1, e.render(), this.placeAnchor(), this.frameSeq++);
	}
	publishOut() {
		let e = this.outDataProvider.trim();
		if (!e) return;
		let t = this.scene, n = {
			status: this.status,
			error: this.error,
			count: t?.count ?? 0,
			missing: t?.nodes.missing ?? 0,
			errors: [
				...this.layerErrors,
				...this.childErrors,
				...this.listErrors
			],
			...this.mondeParsed ? { mondeInfo: this.mondeInfo(this.mondeParsed) } : {},
			...this.placedOut ? { placed: this.placedOut } : {},
			...this.contactOut ? { contact: this.contactOut } : {},
			...this.hitsOut ? { hits: this.hitsOut } : {},
			...this.emitOut ? { emitters: this.emitOut } : {},
			...this.physOut ? { physique: this.physOut } : {},
			...this.queriesOut ? { queries: this.queriesOut } : {},
			...this.infiniOut ? { infini: this.infiniOut } : {},
			...this.m2Parsed ? { monde2dInfo: this.m2Info ??= hu(this.m2Parsed) } : {}
		}, r = JSON.stringify(n);
		r !== this.lastOut && (this.lastOut = r, Ue(e, n));
	}
	mondeInfo(e) {
		let t = De(e);
		return this.liveConflicts && (delete t.conflicts, this.liveConflicts.length && (t.conflicts = this.liveConflicts.slice(0, 50))), t;
	}
	scenePoint(e) {
		let t = this.getBoundingClientRect(), n = t.width / this.width || 1;
		return [(e.clientX - t.left) / n, (e.clientY - t.top) / n];
	}
	moveDrag() {
		let e = this.dragging, t = this.mondeR, n = this.scene;
		if (!e || !t || !n) return;
		let [r, i] = n.layerPoint(this.mondeLayer || "monde", e.sx, e.sy), a = t.dragTo(e.name, r, i, performance.now(), e.ry);
		a && (e.last = a), this.invalidate();
	}
};
R([N({ type: String })], $.prototype, "dataProvider", void 0), R([N({ type: Number })], $.prototype, "width", void 0), R([N({ type: Number })], $.prototype, "height", void 0), R([N({ type: String })], $.prototype, "background", void 0), R([N({ type: String })], $.prototype, "layers", void 0), R([N({ type: String })], $.prototype, "camera", void 0), R([N({ type: String })], $.prototype, "lights", void 0), R([N({ type: String })], $.prototype, "sprites", void 0), R([N({ type: String })], $.prototype, "target", void 0), R([N({
	type: String,
	attribute: "pick-action-type"
})], $.prototype, "pickActionType", void 0), R([N({
	type: String,
	attribute: "pick-names"
})], $.prototype, "pickNames", void 0), R([N({
	type: Boolean,
	attribute: "pick-empty"
})], $.prototype, "pickEmpty", void 0), R([N({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), R([N({
	type: Number,
	attribute: "max-dpr"
})], $.prototype, "maxDpr", void 0), R([N({ type: String })], $.prototype, "debug", void 0), R([N({ type: String })], $.prototype, "monde", void 0), R([N({
	type: String,
	attribute: "monde-layer"
})], $.prototype, "mondeLayer", void 0), R([N({ type: String })], $.prototype, "monde2d", void 0), R([N({ type: String })], $.prototype, "drag", void 0), R([N({
	type: Boolean,
	attribute: "drag-selected"
})], $.prototype, "dragSelected", void 0), R([N({
	type: Boolean,
	attribute: "keep-heading"
})], $.prototype, "keepHeading", void 0), $ = R([M(Ed)], $);
export { wd as Scene2D, $ as Sonic2d, nd as hitShape, $u as layerTransform, Ju as parseLayers, Gu as parseSprite, Wu as safeImageSrc, ed as screenToLayer };
