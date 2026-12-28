import { c as e, i as t, o as n, r, s as i, t as a } from "./noise-BsKzUg1X.js";
import { LitElement as o, css as s, html as c, nothing as l, svg as u } from "lit";
import { customElement as d, property as f, query as p, state as m } from "lit/decorators.js";
import { PublisherManager as h, PublisherProxy as g, dp as _, get as v, set as y } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { HTML as b, PublisherManager as x } from "@supersoniks/concorde/utils";
import S from "jsonata";
import { StrictGetMode as C, getStrictGetMode as w } from "@supersoniks/concorde/utils/strictGet";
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
// src/shared/dp-path.ts
function le(e) {
	return e.includes(".") ? _(e) : x.get(e);
}
// src/shared/media/control.ts
var ue = class {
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
function de(e) {
	return typeof e == "boolean" ? e : void 0;
}
function fe(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/addons/interactive/registry.ts
var pe = /* @__PURE__ */ new Map();
function me(e) {
	pe.set(e.id, e);
}
function he(e) {
	pe.delete(e);
}
function E(e, t) {
	let n = pe.get(e);
	n && n.dispatch({
		...t,
		t: t.t ?? performance.now()
	});
}
// src/shared/algo/fsm.ts
function ge(e, t) {
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n) return;
		n = n[e];
	}
	return n;
}
function _e(e, t) {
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
function ve(e, t) {
	if (!e) return !0;
	for (let [n, r] of Object.entries(e)) if (!_e(ge(t, n), r)) return !1;
	return !0;
}
function ye(e, t, n, r) {
	let i = e && typeof e == "object" ? e : {}, a = i.states ?? {}, o = typeof t == "string" && t ? t : String(i.initial ?? ""), s = typeof n == "string" ? n : n?.type;
	if (typeof s != "string") return o;
	for (let e of [o, "*"]) {
		let t = a[e]?.on?.[s];
		if (t !== void 0) for (let e of Array.isArray(t) ? t : [t]) {
			if (typeof e == "string") return e;
			if (e && typeof e == "object" && typeof e.target == "string" && ve(e.when, r)) return e.target;
		}
	}
	return o;
}
// src/shared/algo/grid.ts
var be = 65536, xe = /* @__PURE__ */ new Map(), Se = 16;
function Ce(e, t) {
	return e == null ? null : typeof e == "string" ? t === "rows" ? [...e] : [e] : Array.isArray(e) ? e.map((e) => typeof e == "number" ? e : String(e)) : typeof e == "number" ? [e] : null;
}
function we(e) {
	return JSON.stringify([
		e.walls ?? null,
		e.costs ?? null,
		e.opaque ?? null,
		!!e.diag,
		!!e.cut
	]);
}
function Te(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function D(e, t = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("grille : liste de lignes attendue");
	let n = Te(t), r = typeof e[0] == "string" ? "rows" : "matrix", i = r === "rows" ? e.join("\n") : JSON.stringify(e), a = `${r}|${we(n)}|${i}`, o = xe.get(a);
	if (o) return xe.delete(a), xe.set(a, o), o;
	let s = e.length, c = 0;
	for (let t of e) {
		let e = r === "rows" ? String(t).length : Array.isArray(t) ? t.length : 0;
		e > c && (c = e);
	}
	if (!c) throw Error("grille : lignes vides");
	if (c * s > 65536) throw Error(`grille trop grande : ${c}×${s} (${be} cases au plus)`);
	let l = new Set(Ce(n.walls, r) ?? (r === "rows" ? ["#"] : [1])), u = Ce(n.opaque, r), d = u ? new Set(u) : l, f = n.costs && typeof n.costs == "object" ? n.costs : {}, p = c * s, m = new Int32Array(p), h = new Float32Array(p), g = new Uint8Array(p), _ = [], v = /* @__PURE__ */ new Map(), y = [], b = [], x = Infinity, S = (e) => {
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
	return xe.set(a, w), xe.size > Se && xe.delete(xe.keys().next().value), w;
}
function Ee(e) {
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
function De(e) {
	if (Array.isArray(e) && e.length && (Array.isArray(e[0]) || e[0] && typeof e[0] == "object")) {
		let t = [];
		for (let n of e) {
			let e = Ee(n);
			e && t.push(e);
		}
		return t;
	}
	let t = Ee(e);
	return t ? [t] : [];
}
function O(e, t, n) {
	return t >= 0 && n >= 0 && t < e.w && n < e.h;
}
var Oe = [
	1,
	0,
	-1,
	0
], ke = [
	0,
	1,
	0,
	-1
], Ae = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], je = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function Me(e, t, n) {
	let r = e.w, i = e.h, a = e.cost, o = t % r, s = (t - o) / r, c = e.diag ? 8 : 4;
	for (let t = 0; t < c; t++) {
		let c = o + Ae[t], l = s + je[t];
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
function Ne(e, t, n) {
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
function Pe(e, t, n = e.values) {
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
function k(e, t) {
	let n = t % e.w;
	return [n, (t - n) / e.w];
}
// src/shared/algo/ops.ts
function Fe(e, t, n = {}) {
	if (!O(e, t[0], t[1])) return [];
	let r = e.w, i = e.h, a = t[1] * r + t[0], o = n.match === "walkable";
	if (o && e.cost[a] === Infinity) return [];
	let s = e.code[a], c = Math.max(1, Math.min(n.max ?? Infinity, r * i)), l = new Uint8Array(r * i), u = new Int32Array(r * i), d = 0, f = 0;
	u[f++] = a, l[a] = 1;
	let p = n.diag ? 8 : 4;
	for (; d < f && f < c;) {
		let t = u[d++], n = t % r, a = (t - n) / r;
		for (let t = 0; t < p; t++) {
			let d = n + Ae[t], p = a + je[t];
			if (d < 0 || p < 0 || d >= r || p >= i) continue;
			let m = p * r + d;
			if (!l[m] && !(o ? e.cost[m] === Infinity : e.code[m] !== s) && (l[m] = 1, u[f++] = m, f >= c)) break;
		}
	}
	return Array.from(u.subarray(0, f));
}
function Ie(e, t = {}) {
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
		let n = o(t), r = d.get(n), [i, a] = k(e, t);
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
function Le(e, t, n = 4096) {
	let r = e.values.indexOf(t), i = [];
	if (r < 0) return i;
	for (let t = 0; t < e.code.length && i.length < n; t++) e.code[t] === r && i.push(k(e, t));
	return i;
}
function Re(e, t = 3, n = {}) {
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
		if (O(e, u, d) && e.code[d * e.w + u] === l) continue;
		let f = 1;
		for (; O(e, c + t * f, i + n * f) && e.code[(i + n * f) * e.w + c + t * f] === l;) f++;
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
function ze(e, t, n = "down") {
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
function Be(e) {
	let t = /^\s*B([0-8]*)\s*\/\s*S([0-8]*)\s*$/i.exec(e), n = Array(9).fill(!1), r = Array(9).fill(!1);
	if (!t) throw Error(`règle d'automate invalide : ${e} (ex. B3/S23)`);
	for (let e of t[1]) n[+e] = !0;
	for (let e of t[2]) r[+e] = !0;
	return {
		born: n,
		survive: r
	};
}
function Ve(e, t, n, r, i = !1, a = !1) {
	let o = new Uint8Array(t * n);
	for (let s = 0; s < n; s++) for (let c = 0; c < t; c++) {
		let l = 0;
		for (let r = 0; r < 8; r++) {
			let o = c + Ae[r], u = s + je[r];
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
function He(e, t, n = 256) {
	return [Math.max(1, Math.min(n, Math.floor(Number(e) || 0))), Math.max(1, Math.min(n, Math.floor(Number(t) || 0)))];
}
function Ue(e, t, n, r = "backtracker") {
	let [i, a] = He(e, t, 127), o = i * 2 + 1, s = a * 2 + 1, c = new Uint8Array(o * s), l = (e, t) => (2 * t + 1) * o + 2 * e + 1, u = (e, t) => c[l(e, t)] = 1, d = (e, t, n, r) => {
		u(e, t), u(n, r), c[(t + r + 1) * o + (e + n + 1)] = 1;
	}, f = i * a, p = (e) => {
		let t = e % i, n = (e - t) / i, r = [];
		for (let e = 0; e < 4; e++) {
			let o = t + Oe[e], s = n + ke[e];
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
		qe(r, n);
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
function We(e, t, n, r = .45, i = 4, a = "B5678/S45678", o = !0) {
	let [s, c] = He(e, t), l = new Uint8Array(s * c);
	for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) l[e * s + t] = +(t === 0 || e === 0 || t === s - 1 || e === c - 1 || n.next() < r);
	let u = Be(a);
	for (let e = 0; e < Math.min(20, i); e++) l = Ve(l, s, c, u, !1, !0);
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
					let o = n + Oe[t], u = a + ke[t];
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
function Ge(e, t, n, r = {}) {
	let [i, a] = He(e, t), o = Math.max(3, Math.floor(r.min ?? 4)), s = Math.max(o, Math.floor(r.max ?? 10)), c = Math.max(1, Math.min(8, Math.floor(r.depth ?? 4))), l = new Uint8Array(i * a), u = [], d = (e, t) => {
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
function Ke(e, t, n, r, i = 2e3, a = 20) {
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
function qe(e, t) {
	for (let n = e.length - 1; n > 0; n--) {
		let r = t.int(n + 1), i = e[n];
		e[n] = e[r], e[r] = i;
	}
	return e;
}
function Je(e, t) {
	let n = 0;
	for (let t of e) t > 0 && (n += t);
	if (!(n > 0)) return -1;
	let r = t.next() * n;
	for (let t = 0; t < e.length; t++) if (e[t] > 0 && (r -= e[t], r < 0)) return t;
	for (let t = e.length - 1; t >= 0; t--) if (e[t] > 0) return t;
	return -1;
}
function Ye(e, t) {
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
var Xe = class {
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
}, Ze = 1e5, Qe = /* @__PURE__ */ new WeakMap();
function $e(e) {
	if (!e || typeof e != "object") throw Error("graphe : objet attendu");
	let t = Qe.get(e);
	if (t) return t;
	let n = [], r = /* @__PURE__ */ new Map(), i = [], a = (e) => {
		let t = String(e), a = r.get(t);
		return a === void 0 && (a = n.length, r.set(t, a), n.push(t), i.push([])), a;
	}, o = 0, s = (e, t, n, r) => {
		let s = n == null ? 1 : Number(n);
		if (!(s >= 0) || !Number.isFinite(s)) return;
		if (++o > 1e5) throw Error(`graphe trop grand (${Ze} arêtes au plus)`);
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
	return Qe.set(e, l), l;
}
function et(e, t, n = Infinity, r) {
	let i = e.names.length, a = new Float64Array(i).fill(Infinity), o = new Int32Array(i).fill(-1), s = new Xe(64);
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
function tt(e, t, n) {
	let r = $e(e), i = r.index.get(String(t)), a = new Set((Array.isArray(n) ? n : [n]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0));
	if (i === void 0 || !a.size) return {
		found: !1,
		path: [],
		cost: null
	};
	let { dist: o, prev: s, end: c } = et(r, [i], Infinity, a);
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
function nt(e, t, n) {
	let r = $e(e), { dist: i } = et(r, (Array.isArray(t) ? t : [t]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0), n), a = {};
	return i.forEach((e, t) => {
		e !== Infinity && (a[r.names[t]] = e);
	}), a;
}
function rt(e) {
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
var it = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function at(e, t) {
	let n = e[0] - t[0], r = e[1] - t[1];
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
function ot(e) {
	return it.map(([t, n]) => [e[0] + t, e[1] + n]);
}
function st(e, t) {
	let n = -e - t, r = Math.round(e), i = Math.round(t), a = Math.round(n), o = Math.abs(r - e), s = Math.abs(i - t), c = Math.abs(a - n);
	return o > s && o > c ? r = -i - a : s > c && (i = -r - a), [r + 0, i + 0];
}
function ct(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t)));
	if (n === 0) return [[e[0], e[1]]];
	let r = [], i = [e[0] + it[4][0] * n, e[1] + it[4][1] * n];
	for (let e = 0; e < 6; e++) for (let t = 0; t < n; t++) r.push(i), i = [i[0] + it[e][0], i[1] + it[e][1]];
	return r;
}
function lt(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t))), r = [];
	for (let t = 0; t <= n; t++) r.push(...ct(e, t));
	return r;
}
function ut(e, t) {
	let n = at(e, t), r = [], i = e[0] + 1e-6, a = e[1] + 1e-6, o = t[0] + 1e-6, s = t[1] + 1e-6;
	for (let e = 0; e <= n; e++) {
		let t = n === 0 ? 0 : e / n;
		r.push(st(i + (o - i) * t, a + (s - a) * t));
	}
	return r;
}
function dt(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? [t * 1.5 * r, t * Math.sqrt(3) * (i + r / 2)] : [t * Math.sqrt(3) * (r + i / 2), t * 1.5 * i];
}
function ft(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? st(2 / 3 * r / t, (-r / 3 + Math.sqrt(3) / 3 * i) / t) : st((Math.sqrt(3) / 3 * r - i / 3) / t, 2 / 3 * i / t);
}
// src/shared/algo/interp.ts
var pt = 1.70158, mt = pt * 1.525, ht = 2.70158, gt = 2 * Math.PI / 3, _t = 2 * Math.PI / 4.5;
function vt(e) {
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e -= 1.5 / n) * e + .75 : e < 2.5 / n ? t * (e -= 2.25 / n) * e + .9375 : t * (e -= 2.625 / n) * e + .984375;
}
var yt = {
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
	inBack: (e) => ht * e ** 3 - pt * e * e,
	outBack: (e) => 1 + ht * (e - 1) ** 3 + pt * (e - 1) ** 2,
	inOutBack: (e) => e < .5 ? (2 * e) ** 2 * (7.189819 * e - mt) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (e * 2 - 2) + mt) + 2) / 2,
	inElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : -(2 ** (10 * e - 10)) * Math.sin((e * 10 - 10.75) * gt),
	outElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : 2 ** (-10 * e) * Math.sin((e * 10 - .75) * gt) + 1,
	inOutElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? -(2 ** (20 * e - 10) * Math.sin((20 * e - 11.125) * _t)) / 2 : 2 ** (-20 * e + 10) * Math.sin((20 * e - 11.125) * _t) / 2 + 1,
	inBounce: (e) => 1 - vt(1 - e),
	outBounce: vt,
	inOutBounce: (e) => e < .5 ? (1 - vt(1 - 2 * e)) / 2 : (1 + vt(2 * e - 1)) / 2,
	smoothstep: (e) => e * e * (3 - 2 * e),
	smootherstep: (e) => e * e * e * (e * (e * 6 - 15) + 10)
};
function bt(e, t) {
	let n = yt[e];
	if (!n) throw Error(`courbe inconnue : ${e} (${Object.keys(yt).join(", ")})`);
	return n(Math.min(1, Math.max(0, t)));
}
var xt = (e, t, n) => e + (t - e) * n;
function St(e, t, n, r, i, a = !1) {
	let o = n === t ? 0 : (e - t) / (n - t);
	return a && (o = Math.min(1, Math.max(0, o))), r + (i - r) * o;
}
function Ct(e, t, n) {
	let r = Math.abs(n);
	return e < t ? Math.min(t, e + r) : Math.max(t, e - r);
}
function wt(e, t) {
	let n = (t - e) % 360;
	return n > 180 && (n -= 360), n <= -180 && (n += 360), n;
}
var Tt = (e, t, n) => e + wt(e, t) * n;
function Et(e, t, n, r, i, a = Infinity) {
	let o = Math.max(1e-4, r), s = 2 / o, c = s * i, l = 1 / (1 + c + .48 * c * c + .235 * c * c * c), u = e - t, d = a * o;
	u = Math.min(d, Math.max(-d, u));
	let f = e - u, p = (n + s * u) * i, m = (n - s * p) * l, h = f + (u + p) * l;
	return t - e > 0 == h > t && (h = t, m = (h - t) / Math.max(i, 1e-6)), {
		value: h,
		velocity: m
	};
}
// src/shared/algo/sight.ts
function Dt(e, t, n = 4096) {
	let [r, i] = e, [a, o] = t, s = Math.abs(a - r), c = -Math.abs(o - i), l = r < a ? 1 : -1, u = i < o ? 1 : -1, d = s + c, f = [];
	for (let e = 0; e <= n && (f.push([r, i]), r !== a || i !== o); e++) {
		let e = 2 * d;
		e >= c && (d += c, r += l), e <= s && (d += s, i += u);
	}
	return f;
}
function Ot(e, t, n, r = "see") {
	let i = Dt(t, n), a = r === "walk" ? i.length : i.length - 1;
	for (let t = 1; t < a; t++) {
		let [n, a] = i[t];
		if (!O(e, n, a)) return !1;
		let o = a * e.w + n;
		if (r === "see" ? e.opaque[o] : e.cost[o] === Infinity) return !1;
	}
	if (r === "walk" && e.diag && !e.cut) for (let t = 1; t < i.length; t++) {
		let [n, r] = i[t - 1], [a, o] = i[t];
		if (n !== a && r !== o && (e.cost[r * e.w + a] === Infinity || e.cost[o * e.w + n] === Infinity)) return !1;
	}
	return !0;
}
var kt = [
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
function At(e, t, n) {
	let r = new Uint8Array(e.w * e.h), [i, a] = t;
	if (!O(e, i, a)) return r;
	r[a * e.w + i] = 1;
	let o = Math.max(0, Math.min(512, n)), s = (o + .5) * (o + .5), c = (t, n) => !O(e, t, n) || e.opaque[n * e.w + t] === 1, l = (t, n, u, d, f, p, m) => {
		if (n < u) return;
		let h = 0;
		for (let g = t; g <= o; g++) {
			let t = !1;
			for (let _ = -g, v = -g; _ <= 0; _++) {
				let y = (_ - .5) / (v + .5), b = (_ + .5) / (v - .5);
				if (n < b) continue;
				if (u > y) break;
				let x = i + _ * d + v * f, S = a + _ * p + v * m;
				_ * _ + v * v <= s && O(e, x, S) && (r[S * e.w + x] = 1), t ? c(x, S) ? h = b : (t = !1, n = h) : c(x, S) && g < o && (t = !0, l(g + 1, n, y, d, f, p, m), h = b);
			}
			if (t) break;
		}
	};
	for (let [e, t, n, r] of kt) l(1, 1, 0, e, t, n, r);
	return r;
}
// src/shared/algo/path.ts
var jt = 65536, Mt = new Xe(1024), Nt = /* @__PURE__ */ new Float64Array(), Pt = /* @__PURE__ */ new Int32Array(), Ft = /* @__PURE__ */ new Uint32Array(), It = /* @__PURE__ */ new Uint32Array(), Lt = 0;
function Rt(e) {
	Nt.length < e && (Nt = new Float64Array(e), Pt = new Int32Array(e), Ft = new Uint32Array(e), It = new Uint32Array(e), Lt = 0), Lt = Lt + 1 >>> 0, Lt === 0 && (Ft.fill(0), It.fill(0), Lt = 1);
}
function zt(e, t, n, r = jt) {
	let { w: i, h: a, diag: o, cut: s } = e, c = i * a, l = {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	};
	if (!t.length || !n.length) return l;
	Rt(c);
	let u = Nt, d = Pt, f = Ft, p = It, m = Lt, h = n.map((e) => e % i), g = n.map((e) => (e - e % i) / i), _ = new Set(n), v = e.minCost > 0 ? e.minCost : 1, y = (e) => {
		let t = e % i, n = (e - t) / i, r = Infinity;
		for (let e = 0; e < h.length; e++) {
			let i = Math.abs(t - h[e]), a = Math.abs(n - g[e]), s = o ? i + a + (Math.SQRT2 - 2) * Math.min(i, a) : i + a;
			s < r && (r = s);
		}
		return r * v;
	};
	Mt.clear();
	for (let e of t) e < 0 || e >= c || (u[e] = 0, d[e] = -1, f[e] = m, Mt.push(e, y(e)));
	let b = 0, x = -1;
	for (; Mt.size && b < r;) {
		let t = Mt.pop();
		if (p[t] === m) continue;
		if (p[t] = m, b++, _.has(t)) {
			x = t;
			break;
		}
		let n = t % i, r = (t - n) / i, c = u[t], l = o ? 8 : 4;
		for (let o = 0; o < l; o++) {
			let l = n + Bt[o], h = r + Vt[o];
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
			(f[g] !== m || v < u[g]) && (f[g] = m, u[g] = v, d[g] = t, Mt.push(g, v + y(g) * 1.0000001));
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
var Bt = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], Vt = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function Ht(e) {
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
function Ut(e, t) {
	return O(e, t[0], t[1]) ? t[1] * e.w + t[0] : -1;
}
function Wt(e, t, n, r = jt) {
	let i = Ut(e, t), a = n.map((t) => Ut(e, t)).filter((t) => t >= 0 && e.cost[t] !== Infinity);
	return i < 0 ? {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	} : zt(Ht(e), [i], a, r);
}
function Gt(e, t) {
	if (t.length < 3) return t.slice();
	let n = [t[0]], r = t[0];
	for (let i = 2; i < t.length; i++) Ot(e, k(e, r), k(e, t[i]), "walk") || (r = t[i - 1], n.push(r));
	return n.push(t[t.length - 1]), n;
}
function Kt(e, t, n = Infinity) {
	let r = e.w * e.h, i = new Float64Array(r).fill(Infinity), a = new Xe(256);
	for (let n of t) {
		let t = Ut(e, n);
		t < 0 || e.cost[t] === Infinity || (i[t] = 0, a.push(t, 0));
	}
	for (; a.size;) {
		let t = a.peekPriority(), r = a.pop();
		t > i[r] || Me(e, r, (e, r) => {
			let o = t + r;
			o <= n && o < i[e] && (i[e] = o, a.push(e, o));
		});
	}
	return i;
}
var qt = /* @__PURE__ */ new Map(), Jt = 8;
function Yt(e, t) {
	let n = `${e.key}|${t.map((e) => e.join(",")).join(";")}`, r = qt.get(n);
	return r ? (qt.delete(n), qt.set(n, r), r) : (r = Kt(e, t), qt.set(n, r), qt.size > Jt && qt.delete(qt.keys().next().value), r);
}
function Xt(e, t, n, r = !1) {
	let i = Ut(e, n);
	if (i < 0 || !Number.isFinite(t[i]) || !r && t[i] === 0) return n;
	let a = i, o = r ? -t[i] : t[i], s = Infinity;
	return Me(e, i, (e, n) => {
		let c = t[e];
		if (!Number.isFinite(c)) return;
		let l = r ? -c : c;
		(l < o - 1e-9 || a !== i && Math.abs(l - o) <= 1e-9 && n < s) && (a = e, o = l, s = n);
	}), k(e, a);
}
function Zt(e, t, n) {
	let r = Kt(e, [t], n), i = [];
	for (let t = 0; t < r.length; t++) if (r[t] !== Infinity) {
		let [n, a] = k(e, t);
		i.push([
			n,
			a,
			Math.round(r[t] * 1e3) / 1e3
		]);
	}
	return i;
}
// src/shared/algo/rng.ts
var A = class {
	constructor(e) {
		this.seed = Qt(e);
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
function Qt(e) {
	if (typeof e == "string") {
		let t = 2166136261;
		for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
		return t >>> 0;
	}
	let t = Number(e);
	return Number.isFinite(t) ? t >>> 0 : 0;
}
// src/shared/algo/board.ts
var $t = [
	[1, 0],
	[0, 1],
	[1, 1],
	[1, -1]
];
function en(e, t, n, r = {}) {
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
	for (let e = 0; e < a; e++) for (let t = 0; t < o; t++) for (let [n, r] of $t) {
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
function tn(e, t = e.cells) {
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
function nn(e, t, n) {
	let r = t[n], i = n % e.w, a = (n - i) / e.w;
	for (let [n, o] of $t) {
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
function j(e, t = e.cells) {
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
function rn(e, t, n) {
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
var an = 1e9;
function on(e, t = 12, n = 40) {
	let r = e.cells.slice(), i = performance.now(), a = 0, o = !1, s = /* @__PURE__ */ new Map(), c = (t, l, u, d, f) => {
		if (!(++a & 63) && performance.now() - i > n && (o = !0), o) return 0;
		let p = j(e, r);
		if (!p.length) return 0;
		if (l === 0) return rn(e, r, t);
		let m = l > 2 ? r.join("") + t : "";
		if (m) {
			let e = s.get(m);
			if (e && e.d >= l) return e.v;
		}
		let h = -Infinity;
		for (let n of p) {
			r[n] = t;
			let i = nn(e, r, n) ? an - f : -c(3 - t, l - 1, -d, -u, f + 1);
			if (r[n] = 0, o) return 0;
			if (i > h && (h = i), i > u && (u = i), u >= d) break;
		}
		return m && s.size < 2e5 && s.set(m, {
			d: l,
			v: h
		}), h;
	}, l = j(e, r);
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
		let n = nn(e, r, t);
		if (r[t] = 0, n) return {
			move: t,
			score: an,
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
function sn(e, t, n = 3e3, r = 40) {
	let i = j(e), a = (t, n, r, i, a) => ({
		move: t,
		parent: n,
		kids: [],
		untried: a ? [] : j(e, i),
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
			n = i, l[n.move] = n.who, nn(e, l, n.move) && (r = n.who);
		}
		if (!r && n.untried.length) {
			let i = t.int(n.untried.length), o = n.untried[i];
			n.untried[i] = n.untried[n.untried.length - 1], n.untried.pop();
			let s = 3 - n.who;
			l[o] = s;
			let c = nn(e, l, o), u = a(o, n, s, l, c);
			n.kids.push(u), n = u, c && (r = s);
		}
		let i = 3 - n.who;
		if (!r) {
			if (e.gravity) for (; !r;) {
				let n = j(e, l);
				if (!n.length) break;
				let a = n[t.int(n.length)];
				l[a] = i, nn(e, l, a) && (r = i), i = 3 - i;
			}
			else {
				let n = 0;
				for (let e = 0; e < l.length; e++) l[e] || (u[n++] = e);
				for (; !r && n;) {
					let a = t.int(n), o = u[a];
					u[a] = u[--n], l[o] = i, nn(e, l, o) && (r = i), i = 3 - i;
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
function cn(e, t, n, r, i = 0, a = "euclid") {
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
function ln(e) {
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
function un(e) {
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
function dn(e, t) {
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
var fn = [
	1,
	0,
	-1,
	0
], pn = [
	0,
	1,
	0,
	-1
];
function mn(e, t, n, r, i = {}) {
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
			let c = t + fn[r], u = e + pn[r];
			i.wrapSample && (c = (c + o) % o, u = (u + a) % a), u < 0 || u >= a || c < 0 || c >= s[u].length || (f[r][n] |= 1 << l.get(s[u][c]));
		}
	}
	let p = d === 32 ? 4294967295 : (1 << d) - 1, m = u.map((e) => Math.log(e)), h = t * n, g = Math.max(1, Math.min(20, i.tries ?? 8)), _ = (e) => (e -= e >>> 1 & 1431655765, e = (e & 858993459) + (e >>> 2 & 858993459), (e + (e >>> 4) & 252645135) * 16843009 >>> 24);
	for (let e = 0; e < g; e++) {
		let e = new Uint32Array(h).fill(p >>> 0), a = 0, o = 0;
		for (let e = 0; e < d; e++) a += u[e], o += u[e] * m[e];
		let s = new Float64Array(h).fill(a), g = new Float64Array(h).fill(o), v = new Uint8Array(h).fill(d), y = new Float64Array(h);
		for (let e = 0; e < h; e++) y[e] = r.next() * 1e-6;
		let b = [], x = (e) => Math.log(s[e]) - g[e] / s[e] + y[e], S = new Xe(h * 2), C = !0, w = (t, n) => {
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
					let c = a + fn[s], l = o + pn[s];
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
var hn = (e) => Math.round(e * 100) / 100 + 0;
function gn(e, t, n = {}) {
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
		let t = _n(e.map((t, n) => {
			let r = e[(n + 1) % e.length];
			return [(t[0] + r[0]) / 2, (t[1] + r[1]) / 2];
		}));
		if (t.length < 3) continue;
		let n = yn(t);
		if (Math.abs(n) < S) continue;
		let r = t;
		for (let e = 0; e < C; e++) r = vn(r);
		w.push({
			points: r.map(([e, t]) => [hn(e * y + b), hn(t * y + x)]),
			hole: n < 0,
			depth: 0,
			area: hn(Math.abs(n) * y * y)
		});
	}
	for (let e of w) {
		let t = e.points[0], n = 0;
		for (let r of w) r !== e && r.area > e.area && bn(t, r.points) && n++;
		e.depth = n;
	}
	return w.sort((e, t) => e.depth - t.depth || t.area - e.area);
}
function _n(e) {
	let t = e.length, n = [];
	for (let r = 0; r < t; r++) {
		let i = e[(r - 1 + t) % t], a = e[r], o = e[(r + 1) % t];
		(a[0] - i[0]) * (o[1] - a[1]) - (a[1] - i[1]) * (o[0] - a[0]) !== 0 && n.push(a);
	}
	return n;
}
function vn(e) {
	let t = [], n = e.length;
	for (let r = 0; r < n; r++) {
		let i = e[r], a = e[(r + 1) % n];
		t.push([i[0] * .75 + a[0] * .25, i[1] * .75 + a[1] * .25], [i[0] * .25 + a[0] * .75, i[1] * .25 + a[1] * .75]);
	}
	return t;
}
function yn(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r[0] * i[1] - i[0] * r[1];
	}
	return -t / 2;
}
function bn(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
// src/shared/algo/jsonata.ts
var M = (e) => Te(e), N = (e, t) => Number.isFinite(Number(e)) && e !== null && e !== "" ? Number(e) : t, xn = (e, t) => t.map((t) => k(e, t)), P = (e, t) => {
	let n = Ee(e);
	if (!n) throw Error(`${t} : case [x, y] attendue`);
	return n;
}, Sn = (e) => Math.round(e * 1e3) / 1e3, F = (e, t) => e.kind === "rows" ? String(t ?? "").slice(0, 1) || " " : typeof t == "number" ? t : String(t);
function Cn(e, t, n, r, i) {
	let a = [];
	for (let o = 0; o < n; o++) {
		let n = "";
		for (let a = 0; a < t; a++) n += e[o * t + a] ? r : i;
		a.push(n);
	}
	return a;
}
function wn(e, t, n) {
	let r = D(e, n), i = Ee(t);
	if (!(!i || i[0] < 0 || i[1] < 0 || i[0] >= r.w || i[1] >= r.h)) return r.values[r.code[i[1] * r.w + i[0]]];
}
function Tn(e, t, n) {
	let r = D(e), i = /* @__PURE__ */ new Map();
	for (let e of De(t)) e[0] >= 0 && e[1] >= 0 && e[0] < r.w && e[1] < r.h && i.set(e[1] * r.w + e[0], F(r, n));
	return Ne(e, r, i);
}
function En(e, t) {
	let n = D(e);
	return Le(n, F(n, t));
}
function Dn(e, t, n) {
	let r = D(e, n), i = M(n);
	return xn(r, Fe(r, P(t, "$gridFlood"), {
		diag: !!i.diag,
		match: i.match === "walkable" ? "walkable" : "same",
		max: N(i.max, Infinity)
	}));
}
function On(e, t, n, r) {
	let i = D(e, r), a = M(r), o = F(i, n), s = Fe(i, P(t, "$gridFill"), {
		diag: !!a.diag,
		match: a.match === "walkable" ? "walkable" : "same",
		max: N(a.max, Infinity)
	});
	return Ne(e, i, new Map(s.map((e) => [e, o])));
}
function kn(e, t) {
	let n = D(e, t), r = M(t), i = r.values == null ? null : (Array.isArray(r.values) ? r.values : n.kind === "rows" ? [...String(r.values)] : [r.values]).map((e) => F(n, e)), { labels: a, list: o } = Ie(n, {
		diag: !!r.diag,
		values: i
	}), s = o.map((e) => ({ ...e }));
	if (r.cells) {
		let e = s.map(() => []);
		for (let t = 0; t < a.length; t++) a[t] >= 0 && e[a[t]].length < 4096 && e[a[t]].push(k(n, t));
		s.forEach((t, n) => t.cells = e[n]);
	}
	return s;
}
function An(e, t, n, r) {
	let i = D(e, r), a = M(r), o = Wt(i, P(t, "$gridPath"), De(n), Math.min(jt, N(a.maxVisits, jt))), s = o.found && a.smooth ? Gt(i, o.cells) : o.cells;
	return {
		found: o.found,
		path: xn(i, s),
		cost: o.found ? Sn(o.cost) : null,
		visited: o.visited
	};
}
function jn(e, t, n) {
	let r = D(e, n), i = Kt(r, De(t), N(M(n).max, Infinity)), a = [];
	for (let e = 0; e < r.h; e++) {
		let t = [];
		for (let n = 0; n < r.w; n++) {
			let a = i[e * r.w + n];
			t.push(a === Infinity ? -1 : Sn(a));
		}
		a.push(t);
	}
	return a;
}
function Mn(e, t, n, r) {
	let i = D(e, r);
	return Xt(i, Yt(i, De(n)), P(t, "$gridNext"), !!M(r).flee);
}
function Nn(e, t, n, r) {
	return Zt(D(e, r), P(t, "$gridReach"), N(n, 0));
}
function Pn(e, t) {
	return Dt(P(e, "$gridLine"), P(t, "$gridLine"));
}
function Fn(e, t, n, r) {
	return Ot(D(e, r), P(t, "$gridSight"), P(n, "$gridSight"), M(r).walk ? "walk" : "see");
}
function In(e, t, n, r) {
	let i = D(e, r), a = M(r), o = At(i, P(t, "$gridFov"), N(n, 8));
	if (a.as === "mask") {
		let e = String(a.on ?? "1").slice(0, 1) || "1", t = String(a.off ?? "0").slice(0, 1) || "0";
		return Array.isArray(a.into) && a.into.forEach((t, n) => {
			let r = String(t);
			for (let t = 0; t < Math.min(r.length, i.w) && n < i.h; t++) r[t] === e && (o[n * i.w + t] = 1);
		}), Cn(o, i.w, i.h, e, t);
	}
	let s = [];
	for (let e = 0; e < o.length; e++) o[e] && s.push(k(i, e));
	return s;
}
function Ln(e, t, n) {
	let r = D(e), i = M(n), a = i.ignore == null ? [] : (Array.isArray(i.ignore) ? i.ignore : r.kind === "rows" ? [...String(i.ignore)] : [i.ignore]).map((e) => F(r, e));
	return Re(r, N(t, 3), {
		diag: !!i.diag,
		ignore: a
	});
}
function Rn(e, t, n, r) {
	let i = D(e, r), a = n === "up" || n === "left" || n === "right" ? n : "down", o = ze(i, F(i, t), a);
	return o ? Pe(i, o) : e;
}
function zn(e, t, n) {
	let r = D(e), i = M(n), a = F(r, i.alive ?? (r.kind === "rows" ? "#" : 1)), o = F(r, i.dead ?? (r.kind === "rows" ? "." : 0)), s = r.values.indexOf(a), c = new Uint8Array(r.w * r.h);
	for (let e = 0; e < c.length; e++) c[e] = +(r.code[e] === s);
	let l = Be(typeof t == "string" && t ? t : "B3/S23"), u = Math.max(1, Math.min(64, Math.floor(N(i.steps, 1))));
	for (let e = 0; e < u; e++) c = Ve(c, r.w, r.h, l, !!i.wrap, i.edge === "alive");
	return Pe(r, c, [o, a]);
}
function Bn(e, t) {
	let n = M(t), r = D(e, t), i;
	if (n.values == null) i = (e) => r.cost[e] === Infinity;
	else {
		let e = (Array.isArray(n.values) ? n.values : r.kind === "rows" ? [...String(n.values)] : [n.values]).map((e) => F(r, e)), t = new Set(e.map((e) => r.values.indexOf(e)).filter((e) => e >= 0));
		i = (e) => t.has(r.code[e]);
	}
	let a = Array.isArray(n.offset) ? [N(n.offset[0], 0), N(n.offset[1], 0)] : void 0, o = gn(r, i, {
		border: n.border === "fill" ? "fill" : "empty",
		smooth: N(n.smooth, 2),
		scale: N(n.scale, 1),
		offset: a,
		minArea: N(n.minArea, 0)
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
			z: N(s.z, 0) + e.depth
		};
		return s.stroke && (n.stroke = s.stroke), s.line != null && (n.line = s.line), s.layer && (n.layer = s.layer), n;
	});
}
function Vn(e, t, n, r) {
	return Cn(e, t, n, String(r.floor ?? ".").slice(0, 1) || ".", String(r.wall ?? "#").slice(0, 1) || "#");
}
function Hn(e, t, n, r) {
	let i = M(r), a = [
		"backtracker",
		"prim",
		"kruskal",
		"wilson"
	].includes(String(i.algo)) ? i.algo : "backtracker", o = Ue(e, t, new A(n), a);
	return Vn(o.open, o.w, o.h, i);
}
function Un(e, t, n, r) {
	let i = M(r), a = Math.max(1, Math.min(256, Math.floor(N(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(N(t, 1))));
	return Vn(We(a, o, new A(n), N(i.fill, .45), N(i.steps, 4), typeof i.rule == "string" ? i.rule : void 0, i.keep !== "all"), a, o, i);
}
function Wn(e, t, n, r) {
	let i = M(r), a = Ge(e, t, new A(n), {
		min: N(i.min, 4),
		max: N(i.max, 10),
		depth: N(i.depth, 4)
	});
	return {
		rows: Vn(a.floor, a.w, a.h, i),
		rooms: a.rooms
	};
}
function Gn(e, t, n, r, i) {
	return Ke(e, t, n, new A(r), N(M(i).max, 2e3));
}
function Kn(e, n, i) {
	let o = M(i), s = new A(o.seed ?? 0).next() * 1e3, c = N(o.scale, 1), l = Math.max(1, Math.min(8, Math.floor(N(o.octaves, 4)))), u = N(e, 0) * c + s, d = N(n, 0) * c - s * .7;
	return Sn(o.kind === "ridge" ? r(u, d, l) : o.kind === "warp" ? t(u, d, N(o.warp, .8), l) : a(u, d, s * .37, l));
}
function qn(e, t, n) {
	let r = M(n), i = Math.max(1, Math.min(256, Math.floor(N(e, 1)))), a = Math.max(1, Math.min(256, Math.floor(N(t, 1)))), o = N(r.scale, .1), s = Array.isArray(r.levels) ? r.levels.filter(Array.isArray).map((e) => [N(e[0], Infinity), String(e[1] ?? "?").slice(0, 1)]) : null, c = {
		...r,
		scale: o
	}, l = [];
	for (let e = 0; e < a; e++) if (s) {
		let t = "";
		for (let n = 0; n < i; n++) {
			let r = Kn(n, e, c), i = s.find(([e]) => r < e) ?? s[s.length - 1];
			t += i ? i[1] : "?";
		}
		l.push(t);
	} else {
		let t = [];
		for (let n = 0; n < i; n++) t.push(Kn(n, e, c));
		l.push(t);
	}
	return l;
}
function Jn(e, t, n, r, i) {
	if (!Array.isArray(e) || !e.length) throw Error("$genWfc : exemple attendu (lignes de texte)");
	let a = M(i), o = Math.max(1, Math.min(128, Math.floor(N(t, 1)))), s = Math.max(1, Math.min(128, Math.floor(N(n, 1)))), c = Array.isArray(a.fixed) ? a.fixed.map(String) : void 0, l = mn(e.map(String), o, s, new A(r), {
		periodic: !!a.periodic,
		wrapSample: !!a.wrapSample,
		fixed: c,
		tries: N(a.tries, 8)
	});
	if (!l) throw Error(c ? "$genWfc : cases imposées incompatibles avec l'exemple" : "$genWfc : pas de solution trouvée (autre graine, exemple plus riche)");
	return l;
}
function Yn(e, t, n, r) {
	let i = M(r), a = Math.max(1, Math.min(256, Math.floor(N(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(N(t, 1)))), s = cn(a, o, new A(n), N(i.count, 8), N(i.relax, 0), i.metric === "manhattan" ? "manhattan" : "euclid"), c = [...String(i.values ?? "abcdefghijklmnopqrstuvwxyz")], l = [];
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
function Xn(e, t) {
	if (!Array.isArray(e)) throw Error(`${t} : liste de points [x, y] attendue`);
	return e.map((e) => {
		let t = Array.isArray(e) ? e : [e?.x, e?.y];
		return [N(t[0], 0), N(t[1], 0)];
	});
}
function Zn(e) {
	let t = ln(Xn(e, "$delaunay"));
	return {
		triangles: t,
		edges: un(t)
	};
}
function Qn(e) {
	let t = Xn(e, "$mst");
	if (t.length < 2) return [];
	let n = t.length === 2 ? [[0, 1]] : un(ln(t));
	if (!n.length) {
		let e = t.map((e, t) => t).sort((e, n) => t[e][0] - t[n][0] || t[e][1] - t[n][1]);
		n = e.slice(1).map((t, n) => [e[n], t]);
	}
	let r = n.map(([e, n]) => [
		e,
		n,
		Math.hypot(t[e][0] - t[n][0], t[e][1] - t[n][1])
	]);
	return dn(t.length, r).map(([e, t, n]) => [
		e,
		t,
		Sn(n)
	]);
}
function $n(e) {
	return {
		n: e.n == null ? void 0 : N(e.n, 3),
		gravity: !!e.gravity,
		empty: typeof e.empty == "string" ? e.empty : void 0
	};
}
var er = (e, t) => [t % e.w, Math.floor(t / e.w)];
function tr(e, t) {
	let n = typeof t.empty == "string" ? t.empty.slice(0, 1) : ".";
	for (let t of Array.isArray(e) ? e : []) for (let e of String(t)) if (e !== n) return e;
	return "x";
}
function nr(e, t) {
	let n = M(t), r = en(e, tr(e, n), void 0, $n(n)), i = tn(r);
	return {
		winner: i.who ? r.chars[i.who] : null,
		line: i.line.map((e) => er(r, e)),
		draw: !i.who && !j(r).length
	};
}
function rr(e, t) {
	let n = M(t), r = en(e, tr(e, n), void 0, $n(n));
	return tn(r).who ? [] : j(r).map((e) => er(r, e));
}
function ir(e, t, n, r) {
	let i = M(r), a = String(n ?? "x").slice(0, 1), o = en(e, a, void 0, $n(i)), s = N(Array.isArray(t) ? t[0] : t, -1), c = -1;
	if (o.gravity) {
		for (let e = o.h - 1; e >= 0; e--) if (s >= 0 && s < o.w && !o.cells[e * o.w + s]) {
			c = e * o.w + s;
			break;
		}
	} else {
		let e = Ee(t);
		e && e[0] >= 0 && e[1] >= 0 && e[0] < o.w && e[1] < o.h && !o.cells[e[1] * o.w + e[0]] && (c = e[1] * o.w + e[0]);
	}
	return c < 0 ? e : Ne(e, D(e), /* @__PURE__ */ new Map([[c, a]]));
}
function ar(e, t, n) {
	let r = M(n), i = en(e, String(t ?? "x").slice(0, 1), typeof r.opponent == "string" ? r.opponent : void 0, $n(r));
	if (tn(i).who) return null;
	let a = j(i);
	if (!a.length) return null;
	let o = Math.max(1, Math.min(200, N(r.ms, 40))), s;
	if (r.algo === "mcts") {
		let e = i.cells, t = -1;
		for (let n of [1, 2]) {
			for (let r of a) {
				e[r] = n;
				let a = tn(i, e).who === n;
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
		} : sn(i, new A(r.seed ?? 1), Math.max(1, Math.min(1e5, N(r.iterations, 3e3))), o);
	} else s = on(i, Math.max(1, Math.min(20, N(r.depth, 12))), o);
	if (s.move < 0) return null;
	let c = Math.abs(s.score) >= 1e8 ? s.score > 0 ? "win" : "loss" : Sn(s.score);
	return {
		move: er(i, s.move),
		column: s.move % i.w,
		score: c,
		depth: s.depth,
		nodes: s.nodes
	};
}
function or(e, t) {
	let n = new A(t), r = Array.isArray(e) ? e.slice() : [];
	return qe(r, n), {
		value: r,
		seed: n.seed
	};
}
function sr(e, t, n) {
	let r = new A(t), i = Array.isArray(e) ? e : [];
	if (!i.length) return {
		value: null,
		index: -1,
		seed: r.seed
	};
	let a;
	return a = Array.isArray(n) ? Je(i.map((e, t) => N(n[t], 0)), r) : typeof n == "string" ? Je(i.map((e) => N(e?.[n], 0)), r) : r.int(i.length), {
		value: a >= 0 ? i[a] : null,
		index: a,
		seed: r.seed
	};
}
function cr(e, t, n) {
	let r = new A(n), i = Array.isArray(e) ? e.slice() : [];
	return i.length || (i = qe(Array.isArray(t) ? t.slice() : [], r)), {
		value: i.length ? i.shift() : null,
		bag: i,
		seed: r.seed
	};
}
function lr(e, t) {
	let n = new A(t);
	return {
		...Ye(String(e ?? ""), n),
		seed: n.seed
	};
}
var I = (e, t) => P(e, t);
function ur(e, t) {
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
function dr(e) {
	let t = (t, n) => e.registerFunction(t, n);
	t("gridGet", wn), t("gridSet", Tn), t("gridFind", En), t("gridFlood", Dn), t("gridFill", On), t("gridRegions", kn), t("gridPath", An), t("gridDistance", jn), t("gridNext", Mn), t("gridReach", Nn), t("gridLine", Pn), t("gridSight", Fn), t("gridFov", In), t("gridMatches", Ln), t("gridFall", Rn), t("gridLife", zn), t("gridContours", Bn), t("overwrite", ur), t("genMaze", Hn), t("genCave", Un), t("genDungeon", Wn), t("genPoisson", Gn), t("genNoise", qn), t("noise", Kn), t("genWfc", Jn), t("genVoronoi", Yn), t("delaunay", Zn), t("mst", Qn), t("boardWinner", nr), t("boardMoves", rr), t("boardPlay", ir), t("boardBest", ar), t("shuffled", or), t("pick", sr), t("bag", cr), t("roll", lr), t("lerp", (e, t, n) => xt(N(e, 0), N(t, 0), N(n, 0))), t("remap", (e, t, n, r, i, a) => St(N(e, 0), N(t, 0), N(n, 1), N(r, 0), N(i, 1), !!a)), t("ease", (e, t) => bt(String(e ?? "linear"), N(t, 0))), t("approach", (e, t, n) => Ct(N(e, 0), N(t, 0), N(n, 0))), t("angleDelta", (e, t) => wt(N(e, 0), N(t, 0))), t("angleLerp", (e, t, n) => Tt(N(e, 0), N(t, 0), N(n, 0))), t("damp", (e, t, n, r, i, a) => Et(N(e, 0), N(t, 0), N(n, 0), N(r, .2), N(i, 1 / 60), N(a, Infinity)));
	let n = Math.PI / 180, r = (e) => Number.isFinite(e) ? Math.round(e * 1e6) / 1e6 + 0 : e;
	t("sin", (e) => r(Math.sin(N(e, 0) * n))), t("cos", (e) => r(Math.cos(N(e, 0) * n))), t("tan", (e) => r(Math.tan(N(e, 0) * n))), t("asin", (e) => r(Math.asin(Math.max(-1, Math.min(1, N(e, 0)))) / n)), t("acos", (e) => r(Math.acos(Math.max(-1, Math.min(1, N(e, 0)))) / n)), t("atan2", (e, t) => r(Math.atan2(N(e, 0), N(t, 0)) / n)), t("polar", (e, t, i, a) => {
		let o = N(e, 0), s = N(t, 0) * n;
		return [r(N(i, 0) + o * Math.cos(s)), r(N(a, 0) + o * Math.sin(s))];
	}), t("fsm", ye), t("hexDistance", (e, t) => at(I(e, "$hexDistance"), I(t, "$hexDistance"))), t("hexNeighbors", (e) => ot(I(e, "$hexNeighbors"))), t("hexRing", (e, t) => ct(I(e, "$hexRing"), N(t, 1))), t("hexRange", (e, t) => lt(I(e, "$hexRange"), N(t, 1))), t("hexLine", (e, t) => ut(I(e, "$hexLine"), I(t, "$hexLine"))), t("hexToPixel", (e, t, n) => dt(I(e, "$hexToPixel"), N(t, 1), n === "flat" ? "flat" : "pointy").map(Sn)), t("hexFromPixel", (e, t, n) => {
		let r = Array.isArray(e) ? e : [0, 0];
		return ft([N(r[0], 0), N(r[1], 0)], N(t, 1), n === "flat" ? "flat" : "pointy");
	}), t("graphPath", tt), t("graphReach", (e, t, n) => nt(e, t, N(n, Infinity))), t("topoSort", rt);
}
// src/addons/interactive/helpers.ts
function fr(e) {
	let t = ((Number(e) || 0) >>> 0) + 1831565813 >>> 0, n = t;
	return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), {
		value: ((n ^ n >>> 14) >>> 0) / 4294967296,
		seed: t
	};
}
function pr(e, t) {
	let n = fr(e), r = Math.max(1, Math.floor(Number(t) || 1));
	return {
		value: Math.floor(n.value * r),
		seed: n.seed
	};
}
function mr(e, t, n) {
	let r = Number(e), i = Number(t), a = Number(n);
	return Math.min(a, Math.max(i, r));
}
function hr(e) {
	let t = Math.max(0, Math.min(1e4, Math.floor(Number(e) || 0)));
	return Array.from({ length: t }, (e, t) => t);
}
function gr(e, t, n) {
	let r = String(t ?? "").split(".").filter(Boolean);
	if (!r.length) return n;
	let i = (e) => Array.isArray(e) ? e.slice() : e && typeof e == "object" ? { ...e } : e, a = i(e ?? {}), o = a;
	for (let e = 0; e < r.length - 1; e++) {
		let t = r[e], n = o[t];
		o[t] = i(n ?? (/^\d+$/.test(r[e + 1]) ? [] : {})), o = o[t];
	}
	return o[r[r.length - 1]] = n, a;
}
function _r(e, t, n = 0) {
	let r = Math.max(0, Math.min(256, Math.floor(Number(e) || 0))), i = Math.max(0, Math.min(256, Math.floor(Number(t) || 0))), a = Number(n) || 0;
	return Array.from({ length: i }, () => Array.from({ length: r }, () => a));
}
function vr(e) {
	if (!Array.isArray(e) || !e.length) return [];
	let t = e, n = t.length, r = Array.isArray(t[0]) ? t[0].length : 0, i = Array.from({ length: r }, () => Array.from({ length: n }, () => 0));
	for (let e = 0; e < n; e++) {
		let a = t[e];
		if (Array.isArray(a)) for (let t = 0; t < r; t++) i[t][n - 1 - e] = Number(a[t]) || 0;
	}
	return i;
}
function yr(t) {
	t.registerFunction("rand", fr), t.registerFunction("randInt", pr), t.registerFunction("clamp", mr), t.registerFunction("range", hr), t.registerFunction("set", gr), t.registerFunction("matrix", _r), t.registerFunction("rotate", vr), dr(t), t.registerFunction("mondePlace", i), t.registerFunction("mondeRemove", e), t.registerFunction("mondeParams", n), t.registerFunction("mondeAdd", async (e, t, n) => (await import("./edit-add-C4zb_h2J.js")).mondeAdd(e, t, n)), t.registerFunction("mondeTurn", async (e, t, n, r) => (await import("./edit-add-C4zb_h2J.js")).mondeTurn(e, t, n, r));
}
// src/shared/perf.ts
var br = /* @__PURE__ */ new Map(), xr = 0;
function Sr(e, t) {
	if (xr === 0 || !Number.isFinite(t) || t < 0) return;
	let n = br.get(e);
	n ? (n.n++, n.sum += t, t > n.max && (n.max = t)) : br.set(e, {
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
var Cr = "sonic-store", wr = 262144, Tr = 8, Er = 5, Dr = 60, Or = () => new Promise((e) => {
	if (typeof document > "u" || document.hidden) return e();
	let t = setTimeout(e, 60);
	requestAnimationFrame(() => setTimeout(() => (clearTimeout(t), e())));
}), R = class extends o {
	constructor(...e) {
		super(...e), this.id = "", this.dataProvider = "", this.initial = null, this.reducer = "", this.maxStateBytes = wr, this.budgetMs = Tr, this.history = 0, this.persist = "", this.historySkip = "", this.latest = "", this.pending = "", this.saveTimer = null, this.unwatchWrites = null, this.state = null, this.queue = [], this.evals = 0, this.draining = !1, this.compiled = null, this.historyStack = [], this.lastError = null, this.bootAction = "";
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
		this.unwatchWrites?.(), this.unwatchWrites = null, this.saveTimer && (clearTimeout(this.saveTimer), this.saveTimer = null, this.save()), this.id && he(this.id), super.disconnectedCallback();
	}
	updated(e) {
		if (e.has("id") || e.has("reducer") || e.has("initial") || e.has("dataProvider")) {
			let t = e.get("id");
			typeof t == "string" && t && t !== this.id && he(t), this.bootstrap();
		}
	}
	dpId() {
		return (this.dataProvider || this.id || "").trim();
	}
	bootstrap() {
		if (!this.id) return;
		this.compileReducer(), this.state = Mr(this.restore() ?? this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish(), this.watchExternalWrites(), me({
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
				let t = S(e);
				yr(t), t.assign("random", () => {
					throw Error("$random interdit dans un reducer (utiliser $rand)");
				}), t.assign("now", () => {
					throw Error("$now interdit dans un reducer (utiliser $action.t)");
				}), t.assign("shuffle", () => {
					throw Error("$shuffle interdit dans un reducer (utiliser $shuffled(liste, graine))");
				}), this.compiled = t;
			} catch (e) {
				this.fail(kr(e));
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
					e && (y(e, { on: !0 }), await Or());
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
			this.state = Ar(this.state, v(e));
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
			Sr(`store:${this.id || "?"}`, a);
			let o = this.evals++ < Er ? Math.max(this.budgetMs, Dr) : this.budgetMs;
			if (a > o) {
				this.fail(`budget ${o}ms dépassé (${a.toFixed(1)}ms) : action « ${e.type} » ignorée, augmenter budget-ms`);
				return;
			}
			if (i === void 0) return;
			let s = Mr(i);
			if (Pr(s) > this.maxStateBytes) {
				this.fail(`état trop gros (max ${this.maxStateBytes} octets)`);
				return;
			}
			this.history > 0 && !this.skipsHistory(e.type) && (this.historyStack.push(this.state), this.historyStack.length > this.history && this.historyStack.shift()), this.state = s, this.lastError = null, this.publish();
		} catch (e) {
			this.fail(kr(e));
		}
	}
	reset() {
		this.state = Mr(this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish();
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
		E(this.id, e);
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
})], R.prototype, "bootAction", void 0), R = L([d(Cr)], R);
function kr(e) {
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
function Ar(e, t) {
	if (!e || typeof e != "object" || Array.isArray(e) || !t || typeof t != "object" || Array.isArray(t)) return e;
	let n = { ...t };
	return delete n.lastError, w() === C.Off ? Mr(n) : JSON.parse(JSON.stringify(n));
}
function jr(e) {
	if (Array.isArray(e)) return !0;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function Mr(e) {
	if (typeof e != "object" || !e) return typeof e == "number" ? Number.isFinite(e) ? e === 0 ? 0 : e : null : e;
	if (Object.isFrozen(e)) return e;
	if (!jr(e)) return Mr(JSON.parse(JSON.stringify(e)));
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) {
		let n = e[t];
		e[t] = n === void 0 || typeof n == "function" || typeof n == "symbol" ? null : Mr(n);
	}
	else {
		let t = e;
		for (let e of Object.keys(t)) {
			let n = t[e];
			n === void 0 || typeof n == "function" || typeof n == "symbol" ? delete t[e] : t[e] = Mr(n);
		}
	}
	return Object.freeze(e);
}
var Nr = /* @__PURE__ */ new WeakMap();
function Pr(e) {
	if (e == null) return 4;
	if (typeof e == "string") return JSON.stringify(e).length;
	if (typeof e != "object") return String(JSON.stringify(e)).length;
	let t = Nr.get(e);
	if (t !== void 0) return t;
	let n = 2;
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) n += +!!t + Pr(e[t]);
	else {
		let t = !0;
		for (let r of Object.keys(e)) n += +!t + JSON.stringify(r).length + 1 + Pr(e[r]), t = !1;
	}
	return Object.isFrozen(e) && Nr.set(e, n), n;
}
// src/addons/interactive/keyboard.ts
var Fr = "sonic-keyboard", Ir = 256, Lr = 6e4;
function Rr(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, Ir)) if (typeof r == "string" && r) n[e] = r;
	else if (r && typeof r == "object" && typeof r.type == "string" && r.type) {
		let { type: t, payload: i } = r;
		n[e] = i === void 0 ? { type: t } : {
			type: t,
			payload: i
		};
	}
	return n;
}
function zr(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, Ir)) {
		if (!Array.isArray(r) || r.length < 2) continue;
		let [t, i] = [Number(r[0]), Number(r[1])];
		Number.isFinite(t) && Number.isFinite(i) && (n[e] = [Math.min(Lr, Math.max(0, t)), Math.min(Lr, Math.max(0, i))]);
	}
	return n;
}
function Br(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = Rr(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = zr(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	for (let e of ["keyup", "disabled"]) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = de(t[e]);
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
			keymap: Rr(this.keymap) ?? {},
			repeat: zr(this.repeat) ?? {},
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
				let { settings: n, invalid: r } = Br(t);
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
		}, n === "repeat" && this.publish(), this.target && E(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
})], z.prototype, "outDataProvider", void 0), z = L([d(Fr)], z);
// src/shared/device/rumble.ts
var Vr = (e, t) => {
	let n = Number(e);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : t;
};
function Hr(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.duration ?? t.ms), r = t.pad, i = r == null || r === "" ? void 0 : Number(r);
	return {
		duration: Number.isFinite(n) && n > 0 ? Math.min(5e3, Math.round(n)) : 200,
		strong: Vr(t.strong, .8),
		weak: Vr(t.weak, .5),
		pad: i !== void 0 && Number.isInteger(i) && i >= 0 ? i : void 0
	};
}
function Ur(e) {
	let t = e;
	if (!t) return !1;
	let n = t.vibrationActuator;
	return n && typeof n.playEffect == "function" ? !Array.isArray(n.effects) || n.effects.includes("dual-rumble") : typeof t.hapticActuators?.[0]?.pulse == "function";
}
async function Wr(e, t) {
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
async function Gr(e) {
	let t = e, n = t.vibrationActuator;
	try {
		n && typeof n.reset == "function" ? await n.reset() : typeof t.hapticActuators?.[0]?.pulse == "function" && await t.hapticActuators[0].pulse(0, 1);
	} catch {}
}
function Kr(e) {
	return e === void 0 ? "Aucune manette visible : appuyer sur un de ses boutons pour la montrer au navigateur." : `Aucune manette n° ${e} : appuyer sur un de ses boutons pour la montrer au navigateur.`;
}
var qr = class {
	constructor(e) {
		this.onChange = e, this.seq = 0, this.running = 0;
	}
	get active() {
		return this.running > 0;
	}
	async play(e, t) {
		let n = ++this.seq, r = e.map((e) => Wr(e, t));
		this.running = e.length, this.onChange();
		let i = await Promise.allSettled(r);
		n === this.seq && (this.running = 0, this.onChange());
		let a = i.find((e) => e.status === "rejected");
		if (a) throw a.reason;
	}
	async stop(e) {
		this.seq++, await Promise.all(e.map((e) => Gr(e))), this.running = 0, this.onChange();
	}
	reset() {
		this.seq++, this.running = 0;
	}
}, Jr = "sonic-gamepad";
function Yr(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.deadzone !== void 0 && t.deadzone !== null && t.deadzone !== "") {
		let e = typeof t.deadzone == "boolean" ? void 0 : fe(t.deadzone, 0, .95);
		e === void 0 ? r.push("deadzone") : n.deadzone = e;
	}
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = Rr(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = zr(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	return {
		settings: n,
		invalid: r
	};
}
var Xr = {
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
		}, this.deadzone = .25, this.repeat = {}, this.dataProvider = "", this.outDataProvider = "", this.params = "", this.dispatchEventFlag = !1, this.control = "", this.connected = !1, this.raf = 0, this.prev = /* @__PURE__ */ new Map(), this.heldTimers = /* @__PURE__ */ new Map(), this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.published = "", this.unlistenControl = null, this.rumbleTrigger = new ue(), this.stopTrigger = new ue(), this.rumbleError = null, this.rumbles = new qr(() => this.publishStatus()), this.onConnect = () => this.scan(), this.onDisconnect = () => this.scan();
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
			let { settings: t, invalid: n } = Yr(e);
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
		let t = Hr(e), n = t.pad ?? 0, r = typeof navigator.getGamepads == "function" ? this.padAt(n) : void 0;
		if (!r) return this.rumbleFailed(Kr(n));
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
			keymap: Rr(this.keymap) ?? {},
			repeat: zr(this.repeat) ?? {},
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
				supported: Ur(i),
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
			let n = Xr[r];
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
		t && (n.repeat = !0), this.target && E(this.target, n), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
})], B.prototype, "dispatchEventFlag", void 0), L([f({ type: String })], B.prototype, "control", void 0), L([m()], B.prototype, "connected", void 0), B = L([d(Jr)], B);
var V = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t, Zr = (e) => Math.min(1, Math.max(0, e));
function Qr(e, t, n, r) {
	return {
		x: V(e),
		y: V(t),
		nx: V(n ? Zr(e / n) : 0, 4),
		ny: V(r ? Zr(t / r) : 0, 4)
	};
}
var $r = 100, ei = {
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
function ti(e) {
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e < -Math.PI;) e += 2 * Math.PI;
	return e;
}
var ni = class {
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
		}, this.multi = !1, this.moved = !1, this.longFired = !1, this.panned = !1, this.lastTap = -Infinity, this.base = null, this.dragging = !1, this.dragDone = !1, this.lastDragMove = -Infinity, this.pendingDrag = null, this.samples = [], this.dragInfo = { ...ei }, this.lastOpts = null, this.scale = 1, this.rotation = 0;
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
				let t = this.base.scale * (e.d / this.base.d), n = this.base.rotation + ti(e.a - this.base.a), a = t / this.scale, o = n - this.rotation;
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
		}); this.samples.length > 2 && e.t - this.samples[0].t > $r;) this.samples.shift();
	}
	dragPayload(e, t, n) {
		let r = this.velocity(), i = {
			...Qr(e, t, n.width, n.height),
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
				payload: Qr(this.start.x, this.start.y, t.width, t.height)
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
			start: Qr(this.start.x, this.start.y, e.width, e.height)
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
				let n = Math.abs(i) > Math.abs(a) ? i > 0 ? "swipe-right" : "swipe-left" : a > 0 ? "swipe-down" : "swipe-up", o = Qr(this.start.x, this.start.y, t.width, t.height);
				r.push({
					type: n,
					payload: {
						...o,
						dx: V(i),
						dy: V(a),
						start: o,
						end: Qr(e.x, e.y, t.width, t.height)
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
function ri(e) {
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
var ii = /* @__PURE__ */ new Set([
	"pan",
	"pinch",
	"drag",
	"drag:move"
]), ai = "sonic-gesture", oi = [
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
], si = [
	"drag",
	"pan",
	"pinch",
	"wheel",
	"press",
	"dragEvents"
], ci = /* @__PURE__ */ new Set([
	"tap",
	"double-tap",
	"long-press"
]);
function li(e) {
	if (!ci.has(e.type) || !e.payload || "nx" in e.payload) return e;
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
var ui = /* @__PURE__ */ new Set([
	"pan",
	"pan-end",
	"pinch-start",
	"pinch",
	"pinch-end"
]);
function di(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let [e, i, a] of oi) {
		let o = t[e];
		if (o == null || o === "") continue;
		let s = typeof o == "boolean" ? void 0 : fe(o, i, a);
		s === void 0 ? r.push(e) : n[e] = s;
	}
	for (let e of si) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = de(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var H = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.swipeThreshold = 40, this.longPressMs = 450, this.doubleTapMs = 280, this.drag = !1, this.pan = !1, this.pinch = !1, this.wheel = !1, this.press = !1, this.dragEvents = !1, this.rate = 30, this.scrollAxis = "", this.passthrough = !1, this.stateProvider = "", this.dispatchEventFlag = !1, this.params = "", this.live = {}, this.unlistenParams = null, this.tracker = new ni(), this.longTimer = null, this.queue = [], this.frame = null, this.pressed = /* @__PURE__ */ new Set(), this.onDown = (e) => {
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
			this.live = di(e).settings;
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
			let e = li(t);
			ii.has(e.type) ? (this.queue.push(e), this.frame ??= requestAnimationFrame(() => this.flush())) : (this.flush(), this.emit(e), this.publishState());
		}
	}
	passthroughFilter(e) {
		this.tracker.size >= 2 && (this.multi = !0);
		let t = e.filter((e) => {
			let t = e.payload;
			return e.type === "pinch" && t?.source === "wheel" || this.multi && ui.has(e.type);
		});
		return this.tracker.size === 0 && (this.multi = !1), t;
	}
	flush() {
		if (this.frame != null && (cancelAnimationFrame(this.frame), this.frame = null), !this.queue.length) return;
		let e = ri(this.queue);
		this.queue = [];
		for (let t of e) this.emit(t);
		this.publishState();
	}
	publishState() {
		this.stateProvider && y(this.stateProvider, this.tracker.state());
	}
	emit(e) {
		this.target && E(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
})], H.prototype, "dispatchEventFlag", void 0), L([f({ type: String })], H.prototype, "params", void 0), H = L([d(ai)], H);
// src/addons/interactive/action.ts
var fi = "sonic-action", U = class extends o {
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
		e && (t.repeat = !0), this.target && E(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
			t = JSON.parse(JSON.stringify(le(e).get() ?? null));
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
})], U.prototype, "dispatchEventFlag", void 0), U = L([d(fi)], U);
// src/addons/interactive/ticker.ts
var pi = "sonic-ticker", mi = 3e4, W = class extends o {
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
					t < r || (t = this.since ? Math.max(0, r - mi) : 0, this.emit(1e3));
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
		this.target && E(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
})], W.prototype, "dispatchEventFlag", void 0), W = L([d(pi)], W);
// src/addons/interactive/trigger-core.ts
function hi(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = e;
	for (let e of n.split(".")) {
		if (typeof r != "object" || !r || e === "__proto__" || e === "constructor" || e === "prototype") return;
		r = r[e];
	}
	return r;
}
function gi(e) {
	return typeof e == "string" ? e !== "" && e !== "false" && e !== "0" : !!e;
}
function _i(e, t) {
	let n = (e) => Number(e), r = [];
	t.equals !== "" && r.push(String(e) === t.equals), t.not !== "" && r.push(e != null && String(e) !== t.not);
	let i = (t, r) => {
		let i = typeof e == "number" ? e : e == null || e === "" ? NaN : Number(e);
		return Number.isFinite(i) && Number.isFinite(n(t)) && r(i, n(t));
	};
	return t.gt !== "" && r.push(i(t.gt, (e, t) => e > t)), t.gte !== "" && r.push(i(t.gte, (e, t) => e >= t)), t.lt !== "" && r.push(i(t.lt, (e, t) => e < t)), t.lte !== "" && r.push(i(t.lte, (e, t) => e <= t)), (t.truthy || r.length === 0) && r.push(gi(e)), r.every(Boolean);
}
var vi = class {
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
}, yi = (e) => e < 0 ? 0 : e > 1 ? 1 : e, bi = .5, xi = .02, Si = class {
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
			vel: yi(Math.abs(this.speed) / e),
			peak: t,
			peakVel: yi(t / e),
			moving: Math.abs(this.speed) > xi * e
		};
	}
	update(e, t) {
		this.lastValues = t;
		let n = this.prev ? (e - this.prevT) / 1e3 : 0;
		if (!this.prev || this.prev.length !== t.length || n <= 0 || n > bi) return this.prev = t, this.prevT = e, this.lastT = e, this.speed = 0, this.accel = 0, this.peaks = [], this.output();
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
function Ci(e, t, n, r) {
	let i = Math.round(Math.min(t, n)), a = Math.round(Math.max(t, n)), o = i + yi(Number.isFinite(e) ? e : 0) * (a - i), s = Math.round(o);
	if (!r || r.length === 0) return Math.max(i, Math.min(a, s));
	let c = new Set(r.map((e) => (Math.round(e) % 12 + 12) % 12)), l = Math.max(i, Math.min(a, s)), u = Infinity;
	for (let e = i; e <= a; e++) {
		if (!c.has((e - i) % 12)) continue;
		let t = Math.abs(e - o);
		t < u && (u = t, l = e);
	}
	return l;
}
function wi(e) {
	let t = e.split(",").map((e) => Number(e.trim()));
	if (t.length === 2 && t.every((e) => Number.isFinite(e) && e >= 0 && e <= 127)) return [t[0], t[1]];
}
function Ti(e) {
	let t = e.trim();
	if (!t) return;
	let n = t.split(",").map((e) => Number(e.trim()));
	return n.every((e) => Number.isFinite(e)) ? n : void 0;
}
// src/addons/interactive/trigger.ts
var Ei = "sonic-trigger", Di = 100, Oi = 2e3, ki = [
	"equals",
	"not",
	"gt",
	"gte",
	"lt",
	"lte"
], Ai = [
	"gt",
	"gte",
	"lt",
	"lte"
], ji = 36e5;
function Mi(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of ki) {
		if (!(e in t)) continue;
		let i = t[e];
		i === null || i === "" ? n[e] = "" : typeof i == "string" || typeof i == "number" && Number.isFinite(i) || typeof i == "boolean" ? n[e] = String(i) : r.push(e);
	}
	let i = de(t.truthy);
	i !== void 0 && (n.truthy = i);
	let a = fe(t.holdMs, 0, ji);
	a !== void 0 && (n.holdMs = a);
	let o = fe(t.cooldownMs, 0, ji);
	o !== void 0 && (n.cooldownMs = o), t.mode === "edge" || t.mode === "repeat" ? n.mode = t.mode : t.mode !== void 0 && t.mode !== null && t.mode !== "" && r.push("mode");
	let s = de(t.disabled);
	return s !== void 0 && (n.disabled = s), {
		settings: n,
		invalid: r
	};
}
var G = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.key = "", this.equals = "", this.not = "", this.gt = "", this.gte = "", this.lt = "", this.lte = "", this.truthy = !1, this.holdMs = 0, this.cooldownMs = 1e3, this.mode = "edge", this.target = "", this.type = "trigger", this.endType = "", this.payload = "", this.disabled = !1, this.emit = "", this.emitProvider = "", this.emitTrigger = "", this.note = "60", this.noteKey = "", this.noteRange = "48,72", this.scale = "", this.velSource = "", this.velKey = "vel", this.velMin = .3, this.durS = .25, this.ch = 0, this.stateProvider = "", this.outDataProvider = "", this.params = "", this.machine = new vi({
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
		super.connectedCallback(), this.listen(), this.listenVelocity(), this.listenParams(), this.initEmit(), this.timer = window.setInterval(() => this.evaluate(), Di);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenVel?.(), this.unlistenVel = null, this.unlistenParams?.(), this.unlistenParams = null, this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]), this.held = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen(), e.has("velSource") && this.listenVelocity(), e.has("emitTrigger") && this.initEmit(), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("disabled") && this.settings().disabled && this.suspend(), (e.has("stateProvider") || e.has("outDataProvider")) && (this.published = "", this.publish(hi(this.data, this.key)));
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
			let t = this.settings().disabled, { settings: n, invalid: r } = Mi(e);
			this.live = n, this.liveInvalid = r, !t && this.settings().disabled && this.suspend(), this.evaluate();
		}));
	}
	configError(e) {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		for (let t of Ai) if (e[t] !== "" && !Number.isFinite(Number(e[t]))) return `${t} : nombre attendu (reçu "${e[t]}")`;
		if (this.mode !== "edge" && this.mode !== "repeat" && this.live.mode === void 0) return `mode inconnu : "${String(this.mode)}" (edge | repeat)`;
		let t = this.payload.trim();
		if (t) {
			if (t.length > Oi) return `payload trop long (> ${Oi} caractères) : ignoré`;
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
		let t = hi(this.velSource.trim() === this.source.trim() ? this.data : this.velData, this.velKey.trim() || "vel"), n = typeof t == "number" ? t : Number(t), r = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
		return Math.round((e + (1 - e) * r) * 1e3) / 1e3;
	}
	pickNote(e) {
		let t = this.noteKey.trim();
		if (!t) {
			let e = Number(this.note);
			return Number.isFinite(e) && String(this.note).trim() !== "" ? Math.round(e) : this.note.trim() || 60;
		}
		let n = hi(e, t), r = typeof n == "number" ? n : Number(n), [i, a] = wi(this.noteRange) ?? [48, 72];
		return Ci(r, i, a, Ti(this.scale));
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
		let n = hi(this.data, this.key), r = !t.disabled && _i(n, t), i = this.machine.step(e, r), a = this.target.trim();
		for (let e of i) e === "fire" ? this.emitFire(this.data) : this.emitEnd(), a && (e === "fire" ? E(a, {
			type: this.type || "trigger",
			payload: this.buildPayload(n)
		}) : this.endType.trim() && E(a, {
			type: this.endType.trim(),
			payload: { value: n }
		}));
		this.publish(n);
	}
	buildPayload(e) {
		let t = {}, n = this.payload.trim();
		if (n && n.length <= Oi) try {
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
			value: hi(this.data, this.key) ?? null,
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
})], G.prototype, "outDataProvider", void 0), L([f({ type: String })], G.prototype, "params", void 0), G = L([d(Ei)], G);
// src/addons/interactive/motion.ts
var Ni = "sonic-motion", Pi = 50, Fi = 6e4, Ii = [
	"smoothMs",
	"speedMax",
	"idleMs",
	"peakMs"
];
function Li(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of Ii) {
		let i = t[e];
		if (i == null || i === "") continue;
		let a = e === "speedMax" ? fe(i, .001, 1e6) : fe(i, 0, Fi);
		a === void 0 || typeof i == "boolean" || typeof i == "object" ? r.push(e) : n[e] = a;
	}
	return {
		settings: n,
		invalid: r
	};
}
var Ri = {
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
		super(...e), this.source = "", this.keys = "", this.smoothMs = 60, this.speedMax = 2, this.idleMs = 120, this.peakMs = 150, this.outDataProvider = "", this.params = "", this.tracker = new Si({
			smoothMs: 60,
			speedMax: 2,
			idleMs: 120,
			peakMs: 150
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.last = Ri, this.live = {}, this.liveInvalid = [], this.unlistenParams = null;
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenParams(), this.publish(this.last), this.timer = window.setInterval(() => this.idle(), Pi);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenParams?.(), this.unlistenParams = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("keys")) && (this.tracker.reset(), this.last = Ri, this.listen(), this.publish(this.last)), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("outDataProvider") && (this.published = "", this.publish(this.last));
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = T(e, (e) => {
			let { settings: t, invalid: n } = Li(e);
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
			let t = hi(this.data, e), r = typeof t == "number" ? t : t == null || t === "" ? NaN : Number(t);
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
})], K.prototype, "outDataProvider", void 0), L([f({ type: String })], K.prototype, "params", void 0), K = L([d(Ni)], K);
// src/addons/interactive/matrix.ts
var zi = "sonic-matrix";
function Bi(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function Vi(e, t) {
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
function Hi(e) {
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
		let e = this.props, t = e ? Bi(e, this.key) : void 0;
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
		let e = this.props, t = e ? Bi(e, this.ghostKey) : void 0;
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
			let e = this.props, t = e ? Bi(e, this.labelKey) : void 0;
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
		}, o = Hi(this.paintValue);
		o !== void 0 && (a.paint = o);
		let s = {
			type: "matrix:cell",
			payload: a
		};
		this.target && E(this.target, s), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: s,
			bubbles: !0,
			composed: !0
		}));
	}
	paintTo(e) {
		let t = this.stroke;
		if (!t) return;
		let n = this.readGrid()[0]?.length ?? 0, r = t.last ? Vi(t.last, e) : [e];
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
})], q.prototype, "dispatchEventFlag", void 0), L([p("canvas")], q.prototype, "canvas", void 0), q = L([d(zi)], q);
// src/addons/interactive/notify.ts
var Ui = "sonic-notify", Wi = [
	"success",
	"error",
	"warning",
	"info"
];
function Gi(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function Ki(e, t = {}) {
	if (e == null || e === !1 || e === "") return [];
	if (Array.isArray(e)) return e.flatMap((e) => Ki(e, t));
	if (typeof e == "string" || typeof e == "number") return [{
		...t,
		text: String(e).slice(0, 500)
	}];
	if (typeof e != "object") return [];
	let n = e, r = n.text ?? n.message ?? n.content ?? n.error;
	if (typeof r != "string" || !r.trim()) return [];
	let i = typeof n.status == "string" && Wi.includes(n.status) ? n.status : t.status;
	return [{
		text: r.slice(0, 500),
		label: typeof n.label == "string" ? n.label.slice(0, 120) : t.label,
		status: i,
		preserve: typeof n.preserve == "boolean" ? n.preserve : t.preserve
	}];
}
var qi = class extends o {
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
		let n = Ki(e).length === 0;
		if (t === this.last || (this.last = n ? null : t, !this.primed || n)) return;
		let r = {
			status: Wi.includes(this.status) ? this.status : void 0,
			label: this.label || void 0,
			preserve: this.preserve || void 0
		};
		for (let t of Ki(e, r)) te.add({
			text: Gi(t.text),
			...t.label ? { label: Gi(t.label) } : {},
			...t.status ? { status: t.status } : {},
			...t.preserve ? { preserve: !0 } : {}
		});
	}
};
L([f({ type: String })], qi.prototype, "watch", void 0), L([f({ type: String })], qi.prototype, "status", void 0), L([f({ type: String })], qi.prototype, "label", void 0), L([f({ type: Boolean })], qi.prototype, "preserve", void 0), L([f({ type: Boolean })], qi.prototype, "initial", void 0), qi = L([d(Ui)], qi);
// src/addons/interactive/css-vars.ts
var Ji = "sonic-css-vars", Yi = /^--sc-[a-z0-9-]{1,40}$/, Xi = "var\\(--sc-[a-z0-9-]{1,40}\\)", Zi = "#[0-9a-f]{3,8}", Qi = RegExp(`^(${Zi}|rgba?\\(\\s*[0-9.,%\\s/]{3,40}\\)|hsla?\\(\\s*[0-9a-z.,%\\s/]{3,40}\\)|[a-z]{3,24}|${Xi}|color-mix\\(in srgb,\\s*(${Xi}|${Zi})\\s+[0-9]{1,3}%,\\s*(${Xi}|${Zi}|transparent)\\s*\\))$`, "i"), $i = /^--sc-([a-z]{1,12}-)?rounded(-[a-z0-9]{1,8})?$/, ea = RegExp(`^(0|[0-9]{1,3}(\\.[0-9]{1,3})?(px|rem|em|%)|${Xi})$`);
function ta(e, t) {
	return e === "color-scheme" ? t === "light" || t === "dark" || t === "light dark" : Yi.test(e) ? typeof t == "number" ? Number.isFinite(t) : typeof t != "string" || t.length > 120 ? !1 : $i.test(e) ? ea.test(t.trim()) : Qi.test(t.trim()) : !1;
}
var na = class extends o {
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
			for (let [r, i] of Object.entries(e)) if (ta(r, i)) {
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
L([f({ type: String })], na.prototype, "source", void 0), L([f({ type: Boolean })], na.prototype, "global", void 0), na = L([d(Ji)], na);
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
function ra(e, t, n) {
	return e * e + t * t > n * n;
}
function ia(e, t, n, r) {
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
function aa(e, t) {
	return e ? t && e.id === t ? "origin" : e.disabled ? "blocked" : "valid" : "none";
}
function oa(e, t, n) {
	return e === "valid" ? t ? `→ ${t}` : "→ Déposer ici" : e === "blocked" ? n.blocked : e === "origin" ? n.origin : n.hint;
}
// src/addons/interactive/drag.ts
var sa = /* @__PURE__ */ new Set(), ca = class extends o {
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
		super.connectedCallback(), sa.add(this);
	}
	disconnectedCallback() {
		sa.delete(this), this.look("idle"), super.disconnectedCallback();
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
})], ca.prototype, "dropId", void 0), L([f({ type: String })], ca.prototype, "group", void 0), L([f({ type: String })], ca.prototype, "label", void 0), L([f({ type: Boolean })], ca.prototype, "disabled", void 0), L([f({
	type: String,
	attribute: "disabled-label"
})], ca.prototype, "disabledLabel", void 0), ca = L([d("sonic-drop")], ca);
function la(e) {
	let t = e;
	for (; t;) {
		if (t instanceof HTMLElement && t.tagName === "SONIC-THEME") return t;
		t = t.parentElement ?? null ?? t.getRootNode().host ?? null;
	}
	return document.body;
}
function ua(e) {
	let t = e.parentElement;
	for (; t;) {
		let e = getComputedStyle(t);
		if (/(auto|scroll)/.test(e.overflowX) && t.scrollWidth > t.clientWidth || /(auto|scroll)/.test(e.overflowY) && t.scrollHeight > t.clientHeight) return t;
		t = t.parentElement;
	}
	return null;
}
var da = 48, Y = class extends o {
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
			this.active ? (e.preventDefault(), this.follow()) : this.touch ? ra(t, n, 8) && this.reset() : ra(t, n, 5) && this.activate();
		}, this.onUp = (e) => {
			e.pointerId === this.pointerId && this.finish(this.active && this.state === "valid");
		}, this.onCancel = (e) => {
			e.pointerId === this.pointerId && (this.active ? this.finish(!1) : this.reset());
		}, this.onKey = (e) => {
			e.key === "Escape" && this.active && (e.preventDefault(), this.finish(!1));
		}, this.tick = () => {
			if (!this.active) return;
			let e = this.y < da ? -12 : this.y > innerHeight - da ? 12 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller, n = e !== 0;
			if (t) {
				let e = t.getBoundingClientRect(), r = this.x < e.left + da ? -14 : this.x > e.right - da ? 14 : 0, i = this.y < e.top + da ? -12 : this.y > e.bottom - da ? 12 : 0;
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
		this.grabDX = this.startX - e.left, this.grabDY = this.startY - e.top, this.scroller = ua(this), this.sourceStyle = this.getAttribute("style"), this.setAttribute("style", `${this.sourceStyle ? this.sourceStyle + ";" : ""}opacity:.38;outline:1.5px dashed color-mix(in srgb, var(--sc-base-content, #000) 40%, transparent);outline-offset:-2px;`), this.buildGhost(e);
		for (let e of sa) e.group === this.group && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available");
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
		a.style.cssText = "margin-top:6px;font-size:12px;font-weight:500;display:inline-block;padding:2px 6px;border-radius:4px", r.append(i, a), la(this).appendChild(r), this.ghost = r, this.badge = a;
	}
	follow() {
		if (!this.ghost || !this.badge) return;
		let e = this.reduced ? "" : " rotate(1.5deg) scale(1.02)";
		this.ghost.style.transform = `translate(${this.x - this.grabDX}px, ${this.y - this.grabDY}px)${e}`;
		let t = [...sa].filter((e) => e.group === this.group && e.isConnected), n = ia(t.map((e) => e.info()), this.x, this.y, this.group), r = n ? t.find((e) => e.dropId === n.id) ?? null : null, i = aa(n, this.origin);
		if (r !== this.zone || i !== this.state) {
			let e = this.zone;
			e && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available"), r && r.look(i === "valid" ? "valid" : i === "blocked" ? "blocked" : "origin"), this.zone = r, this.state = i;
			let t = (r?.disabledLabel || "").trim() || this.blockedLabel;
			this.badge.textContent = oa(i, r?.label ?? "", {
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
			this.target && this.type && E(this.target, {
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
		for (let e of sa) e.look("idle");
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
var fa = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl|oklch)a?\([\d\s.,%/deg+-]{3,60}\)|var\(--[\w-]{1,60}\))$/i;
function pa(e) {
	return typeof e == "string" && fa.test(e.trim()) ? e.trim() : "";
}
var ma = (e) => typeof e == "string" ? e.trim() : typeof e == "number" && Number.isFinite(e) ? String(e) : "";
function ha(e) {
	let t = Array.isArray(e) ? e : e && typeof e == "object" ? [e] : [], n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (r.length >= 400) break;
		let t = e && typeof e == "object" ? e : {}, i = ma(t.from), a = ma(t.to), o = JSON.stringify([i, a]);
		if (!i || !a || n.has(o)) continue;
		n.add(o);
		let s = pa(t.color);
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
function ga(e) {
	let t = e.indexOf(".");
	return t < 0 ? e : e.slice(0, t);
}
function _a(e, t, n) {
	if (t === n) return !0;
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = ga(t.from);
		r.set(e, [...r.get(e) ?? [], ga(t.to)]);
	}
	let i = /* @__PURE__ */ new Set([n]), a = [n];
	for (; a.length;) for (let e of r.get(a.pop()) ?? []) {
		if (e === t) return !0;
		i.has(e) || (i.add(e), a.push(e));
	}
	return !1;
}
function va(e) {
	let t = ga(e), n = Number(t), r = Number.isFinite(n) && t !== "" ? n : 0;
	if (!Number.isFinite(n)) for (let e of t) r = (r * 31 + e.charCodeAt(0)) % 9973;
	return `hsl(${Math.round(((r * 137.508 + 15) % 360 + 360) % 360)} 85% 62%)`;
}
var ya = {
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
function ba(e, t, n = "", r = "") {
	let i = Math.hypot(t.x - e.x, t.y - e.y), a = (n, r) => {
		if (r) {
			let e = Math.min(140, 16 + i * .4);
			return {
				x: n.x + ya[r].x * e,
				y: n.y + ya[r].y * e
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
function xa(e, t, n, r = 34) {
	let i = null, a = r;
	for (let r of e) {
		let e = Math.hypot(r.x - t, r.y - n);
		e <= a && (i = r, a = e);
	}
	return i;
}
// src/addons/interactive/cables.ts
var Sa = /* @__PURE__ */ new Set(), Ca = /* @__PURE__ */ new Set();
function wa(e) {
	for (let t of Ca) if (t.group === e.group) return t;
}
function Ta(e, t) {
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
		super.connectedCallback(), Sa.add(this), wa(this)?.refresh();
	}
	disconnectedCallback() {
		Sa.delete(this), wa(this)?.lost(this), super.disconnectedCallback();
	}
	updated(e) {
		this.toggleAttribute("absent", !this.jackId), [
			"jackId",
			"group",
			"kind",
			"side",
			"color"
		].some((t) => e.has(t)) && wa(this)?.refresh();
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
		(e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), wa(this)?.unplugAll(this));
	}
	render() {
		let e = pa(this.tint) || pa(this.color) || va(this.jackId);
		return c`<button
      type="button"
      style="--c:${e}"
      data-look=${this.look || l}
      aria-label=${`${this.kind === "out" ? "Sortie" : "Entrée"} ${this.label || this.jackId}`}
      aria-pressed=${this.look === "held" ? "true" : "false"}
      ?disabled=${!this.jackId}
      @pointerdown=${(e) => wa(this)?.press(this, e)}
      @click=${() => wa(this)?.tap(this)}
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
var Ea = 48, Q = class extends o {
	constructor(...e) {
		super(...e), this.group = "", this.links = "", this.target = "", this.acyclic = !1, this.flow = !1, this.loopLabel = "Ça ferait une boucle", this.signalLabel = "Prises incompatibles", this.blockedLabel = "Impossible ici", this.wires = [], this.loose = null, this.notice = null, this.noticeTimer = 0, this.list = [], this.stop = null, this.resize = null, this.raf = 0, this.held = null, this.pressed = null, this.dragging = !1, this.x = 0, this.y = 0, this.aim = null, this.scroller = null, this.scrollRaf = 0, this.refresh = () => {
			!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
				this.raf = 0, this.draw();
			}));
		}, this.onMove = (e) => {
			let t = this.pressed;
			if (t && e.pointerId === t.id) {
				if (this.x = e.clientX, this.y = e.clientY, !this.dragging) {
					if (!ra(this.x - t.x, this.y - t.y, 5)) return;
					this.held = null, this.dragging = !0, this.hold(t.jack), this.scroller = ua(this), document.documentElement.style.cursor = "grabbing", this.scrollRaf = requestAnimationFrame(this.autoScroll);
				}
				e.preventDefault(), this.seek();
			}
		}, this.autoScroll = () => {
			if (!this.dragging) return;
			let e = this.y < Ea ? -10 : this.y > innerHeight - Ea ? 10 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller;
			if (t) {
				let e = t.getBoundingClientRect();
				t.scrollBy(this.x < e.left + Ea ? -10 : this.x > e.right - Ea ? 10 : 0, this.y < e.top + Ea ? -10 : this.y > e.bottom - Ea ? 10 : 0);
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
		super.connectedCallback(), Ca.add(this), this.bind(), typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(this.refresh), this.resize.observe(this)), window.addEventListener("resize", this.refresh), window.addEventListener("scroll", this.refresh, {
			capture: !0,
			passive: !0
		});
	}
	disconnectedCallback() {
		this.release(), Ca.delete(this), this.stop?.(), this.stop = null, this.resize?.disconnect(), window.removeEventListener("resize", this.refresh), window.removeEventListener("scroll", this.refresh, !0), cancelAnimationFrame(this.raf), this.raf = 0, clearTimeout(this.noticeTimer), this.notice = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("links") && e.get("links") !== void 0 && this.bind(), e.has("group") && this.refresh();
	}
	bind() {
		this.stop?.(), this.stop = null;
		let e = this.links?.trim();
		e && (this.stop = T(e, (e) => {
			this.list = ha(e), this.refresh();
		}));
	}
	mine() {
		return [...Sa].filter((e) => e.group === this.group && e.jackId);
	}
	colorOf(e, t) {
		return e.color || pa(t?.color) || va(e.from);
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
				d: ba(i(r.center()), i(s.center()), r.side, s.side),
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
			d: ba(a(i), a(r), t.fixed.side, this.aim && !n ? this.aim.side : ""),
			color: o ? pa(o.color) || va(o.jackId) : "var(--sc-primary, #2563eb)",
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
		return _a(this.list.filter((e) => (e.from !== t.fixed.jackId || e.to !== t.moved) && (r.multiple || e.to !== r.jackId)), ga(n.jackId), ga(r.jackId)) ? this.loopLabel : "";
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
		this.target && E(this.target, {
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
		let t = xa(this.mine().filter((t) => t.kind === e.seek && t !== e.fixed).map((e) => ({
			jack: e,
			...e.center()
		})).filter((e) => Math.hypot(e.x - this.x, e.y - this.y) < 60 && Ta(e.jack, e)), this.x, this.y)?.jack ?? null;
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
var Da = Symbol.for("creative-stack.compat.if"), Oa = Symbol.for("creative-stack.compat.value"), ka = Symbol("sonicValueFormat"), Aa = Symbol.for("creative-stack.compat.props");
function ja(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function Ma(e, t) {
	let n = ja(e, t.key);
	return t.equals === "" ? t.not === "" ? t.gt === "" ? t.lt === "" ? !!n : Number(n) < Number(t.lt) : Number(n) > Number(t.gt) : String(n) !== t.not : String(n) === t.equals;
}
var Na = [
	"dataprovider",
	"key",
	"equals",
	"not",
	"truthy",
	"gt",
	"lt"
], Pa = /* @__PURE__ */ new WeakMap();
function Fa(e) {
	return {
		key: e.getAttribute("key") ?? "",
		equals: e.getAttribute("equals") ?? "",
		not: e.getAttribute("not") ?? "",
		truthy: e.hasAttribute("truthy"),
		gt: e.getAttribute("gt") ?? "",
		lt: e.getAttribute("lt") ?? ""
	};
}
function Ia(e) {
	return e.getAttribute("dataProvider") || b.getAncestorAttributeValue(e, "dataProvider") || null;
}
function La(e) {
	let t = Pa.get(e);
	t || (t = {
		rule: null,
		publisher: null,
		update: () => {
			let t = Pa.get(e);
			t?.rule && t.publisher && t.last !== null && Ma(t.publisher.get(), t.rule) === t.last || e.requestUpdate();
		},
		observer: null,
		last: null
	}, Pa.set(e, t)), Ra(t), t.last = null;
	let n = Fa(e), r = n.key !== "" || n.truthy || n.equals !== "" || n.not !== "" || n.gt !== "" || n.lt !== "" ? Ia(e) : null;
	if (r) {
		let e = le(r);
		t.rule = n, t.publisher = e, e.onAssign(t.update, !1), e.onInternalMutation(t.update);
	} else t.rule = null;
	!t.observer && typeof MutationObserver < "u" && (t.observer = new MutationObserver(() => {
		La(e), e.requestUpdate();
	}), t.observer.observe(e, {
		attributes: !0,
		attributeFilter: Na
	}));
}
function Ra(e) {
	e.publisher &&= (e.publisher.offAssign(e.update), e.publisher.offInternalMutation(e.update), null);
}
function za(e) {
	let t = Pa.get(e);
	t && (Ra(t), t.observer?.disconnect(), t.observer = null);
}
var Ba = /* @__PURE__ */ new WeakSet();
function Va(e) {
	Ba.has(e) || (Ba.add(e), e.addController({
		hostConnected: () => La(e),
		hostDisconnected: () => za(e)
	}));
}
function Ha(e) {
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, Da)) return;
	t[Da] = !0;
	let n = t.render;
	t.render = function() {
		Va(this);
		let e = Pa.get(this);
		if (!e?.rule || !e.publisher) return n.call(this);
		let t = Ma(e.publisher.get(), e.rule);
		return e.last = t, t ? c`<slot></slot>` : l;
	};
}
function Ua(e, t) {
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
function Wa(e) {
	if (typeof e != "string") return !1;
	let t = e.trim().charAt(0);
	if (t !== "{" && t !== "[") return !1;
	try {
		return JSON.parse(e), !1;
	} catch {
		return !0;
	}
}
function Ga(e, t) {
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
function Ka(e) {
	let t = Ga(e.prototype, "props");
	if (!t?.desc.set) return;
	let { owner: n, desc: r } = t, i = n;
	if (Object.prototype.hasOwnProperty.call(i, Aa)) return;
	i[Aa] = !0;
	let a = r.set;
	Object.defineProperty(n, "props", {
		...r,
		set(e) {
			Wa(e) ? e != this._props && (this._props = e, this.publisher && this.publisher.get() != e && this.publisher.set(e), this.requestUpdate()) : a.call(this, e);
		}
	});
}
function qa(e) {
	Ka(e);
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, Oa)) return;
	t[Oa] = !0, Object.prototype.hasOwnProperty.call(t, "format") || Object.defineProperty(t, "format", {
		configurable: !0,
		get() {
			return this[ka] ?? this.getAttribute("format") ?? "";
		},
		set(e) {
			let t = e == null ? void 0 : String(e);
			t !== this[ka] && (this[ka] = t, this.requestUpdate());
		}
	});
	let n = t.render;
	t.render = function() {
		let e = this.getAttribute("format") ?? this[ka] ?? "", t = this.props;
		return !e || typeof t == "object" || t === void 0 ? n.call(this) : c`${Ua(t, e)}<slot name="prefix"></slot><slot></slot
      ><slot name="suffix"></slot>`;
	};
}
function Ja(e, t, n) {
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
function Ya(e) {
	let t = e.prototype, n = t._handleClosePop;
	if (!n || t.__sonicNestedPop) return;
	t.__sonicNestedPop = !0;
	let r = (t) => {
		let n = e.pops;
		if (!n) return;
		let r = t.composedPath();
		for (let e of [...n]) e.open && Ja(e, r, t.type) && e.hide?.();
	};
	t._handleClosePop = r, e.pops && e.pops.size > 0 && typeof document < "u" && (document.removeEventListener("pointerdown", n), document.removeEventListener("click", n), document.addEventListener("pointerdown", r), document.addEventListener("click", r));
}
var Xa = Symbol.for("creative-stack.compat.states"), Za = Symbol("guardedStateAssign");
function Qa(e, t) {
	if (e === t) return !0;
	let n = (e) => e == null || typeof e != "object" && typeof e != "function";
	return !n(e) || !n(t) || e == null || t == null ? !1 : String(e) === String(t);
}
function $a(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return /new Date\(\)[\s\S]{0,4}\.getTime\(\)|Date\.now\(\)/.test(t);
}
var eo = /* @__PURE__ */ new WeakMap(), to = 0;
function no(e) {
	let t = eo.get(e);
	return t === void 0 && (t = ++to, eo.set(e, t)), t;
}
function ro(e) {
	let t = e.onStateAssign;
	if (typeof t != "function" || t[Za]) return;
	let n = ((n) => {
		Qa(e.state, n) || t(n);
	});
	n[Za] = !0, e.onStateAssign = n;
	let r = e.statePublisher;
	e.statePath && r && e.isConnected && (r.offAssign(t), r.onAssign(n, !1));
}
function io() {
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
	return c`${re(n, (e) => no(e) + "" + r, (t) => {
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
function ao(e) {
	let t = e.prototype;
	Object.prototype.hasOwnProperty.call(t, Xa) || (t[Xa] = !0, $a(t.render) && (t.render = function() {
		return ro(this), io.call(this);
	}));
}
var oo = Symbol.for("creative-stack.compat.fill");
function so(e, t, n) {
	if (typeof e[t] == "function" && typeof n != "function") return !0;
	for (let n = e; n; n = Object.getPrototypeOf(n)) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e) return !!e.get && !e.set;
	}
	return !1;
}
function co(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return t.includes("_templateFillListeners_") && !/["']function["']/.test(t);
}
function lo(e) {
	let t = e;
	return !t || typeof t != "object" ? !1 : Object.prototype.hasOwnProperty.call(t, oo) ? !0 : !co(t.startTemplateFilling) || !co(t._publishTemplateFilling_) ? !1 : (t[oo] = !0, t.startTemplateFilling = function(e) {
		if (this._templateFillListeners_.add(e), typeof this._value_ != "object") return;
		let t = this._value_;
		for (let n in t) {
			let r = n, i = t[n];
			e.propertyMap && e.propertyMap[n] && (r = e.propertyMap[n]), so(e, r, i) || e[n] !== void 0 && e[n] !== i && (e[r] = i);
		}
	}, t._publishTemplateFilling_ = function(e, t) {
		this._templateFillListeners_.forEach((n) => {
			let r = Object.getOwnPropertyDescriptor(n, e);
			if (r && !r.set && !r.writable) return;
			let i = n.propertyMap && n.propertyMap[e] ? n.propertyMap[e] : e;
			so(n, i, t) || n[i] !== void 0 && n[i] !== t && (n[i] = t);
		});
	}, !0);
}
var uo = Symbol.for("creative-stack.compat.subscriber");
function fo(e) {
	let t = e.prototype;
	if (typeof t.startPublisher != "function" || Object.prototype.hasOwnProperty.call(t, uo)) return;
	t[uo] = !0;
	let n = t.startPublisher;
	t.startPublisher = function() {
		return this.publisher && typeof this.publisher == "object" && lo(Object.getPrototypeOf(this.publisher)), n.call(this);
	};
}
var po = [
	"sonic-subscriber",
	"sonic-value",
	"sonic-states",
	"sonic-list",
	"sonic-if"
], mo = s`
  @media (prefers-reduced-motion: no-preference) {
    progress::-webkit-progress-value {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
    progress::-moz-progress-bar {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
  }
`;
function ho(e) {
	return (Array.isArray(e) ? e.flat(Infinity) : [e]).some((e) => {
		if (e === mo) return !0;
		let t = "";
		try {
			t = typeof e?.cssText == "string" ? e.cssText : typeof CSSStyleSheet < "u" && e instanceof CSSStyleSheet ? [...e.cssRules].map((e) => e.cssText).join("\n") : "";
		} catch {}
		return /(-webkit-progress-value|-moz-progress-bar)[^{]*\{[^}]*transition/.test(t);
	});
}
var go = Symbol.for("creative-stack.compat.progress");
function _o(e, t = "sonic-progress") {
	let n = e;
	if (!Object.prototype.hasOwnProperty.call(n, go) && (n[go] = !0, Array.isArray(n.elementStyles) && !ho(n.elementStyles) && (n.elementStyles.push(mo), typeof document < "u" && typeof document.querySelectorAll == "function"))) for (let e of document.querySelectorAll(t)) {
		let t = e.shadowRoot, n = mo.styleSheet;
		if (t) {
			if (n && "adoptedStyleSheets" in t) t.adoptedStyleSheets.includes(n) || (t.adoptedStyleSheets = [...t.adoptedStyleSheets, n]);
			else if (!t.querySelector("style[data-progress-transition]")) {
				let e = document.createElement("style");
				e.setAttribute("data-progress-transition", ""), e.textContent = mo.cssText, t.append(e);
			}
		}
	}
}
var vo = !1;
function yo() {
	if (vo || typeof customElements > "u") return;
	vo = !0;
	let e = customElements.get("sonic-if");
	e ? Ha(e) : customElements.whenDefined("sonic-if").then((e) => Ha(e));
	let t = customElements.get("sonic-value");
	t ? qa(t) : customElements.whenDefined("sonic-value").then((e) => qa(e));
	let n = customElements.get("sonic-pop");
	n ? Ya(n) : customElements.whenDefined("sonic-pop").then((e) => Ya(e)), lo(g.prototype);
	for (let e of po) {
		let t = customElements.get(e);
		t ? fo(t) : customElements.whenDefined(e).then((e) => fo(e));
	}
	let r = customElements.get("sonic-states");
	r ? ao(r) : customElements.whenDefined("sonic-states").then((e) => ao(e));
	let i = customElements.get("sonic-progress");
	i ? _o(i) : customElements.whenDefined("sonic-progress").then((e) => _o(e));
}
yo();
// src/shared/algo/walls.ts
var bo = class {
	constructor(e, t, n = {}) {
		this.buckets = /* @__PURE__ */ new Map(), this.cell = n.scale ?? 1;
		let r = gn(e, t, {
			smooth: n.smooth ?? 2,
			scale: this.cell
		}), i = 0;
		for (let e of r) i += e.points.length;
		this.seg = new Float64Array(i * 4);
		let a = 0;
		for (let e of r) {
			let t = e.points;
			for (let e = 0; e < t.length; e++) {
				let n = t[e], r = t[(e + 1) % t.length];
				this.seg.set([
					n[0],
					n[1],
					r[0],
					r[1]
				], a * 4);
				let i = this.cell, o = Math.floor(Math.min(n[0], r[0]) / i), s = Math.floor(Math.max(n[0], r[0]) / i), c = Math.floor(Math.min(n[1], r[1]) / i), l = Math.floor(Math.max(n[1], r[1]) / i);
				for (let e = c; e <= l; e++) for (let t = o; t <= s; t++) {
					let n = this.key(t, e), r = this.buckets.get(n);
					r || this.buckets.set(n, r = []), r.push(a);
				}
				a++;
			}
		}
		this.count = a;
	}
	key(e, t) {
		return (e + 32768) * 65536 + (t + 32768);
	}
	query(e, t) {
		let n = this.cell, r = Math.floor(e / n), i = Math.floor(t / n), a = Infinity, o = -1, s = -1, c = 0, l = 0, u = /* @__PURE__ */ new Set();
		for (let n = i - 1; n <= i + 1; n++) for (let i = r - 1; i <= r + 1; i++) {
			let r = this.buckets.get(this.key(i, n));
			if (r) for (let n of r) {
				if (u.has(n)) continue;
				u.add(n);
				let r = this.seg[n * 4], i = this.seg[n * 4 + 1], d = this.seg[n * 4 + 2], f = this.seg[n * 4 + 3], p = d - r, m = f - i, h = p * p + m * m || 1e-12, g = Math.max(0, Math.min(1, ((e - r) * p + (t - i) * m) / h)), _ = r + p * g, v = i + m * g, y = Math.hypot(e - _, t - v), b = Math.abs((e - r) * m - (t - i) * p) / Math.sqrt(h);
				(y < a - 1e-9 || y < a + 1e-9 && b > o) && (a = y, o = b, s = n, c = _, l = v);
			}
		}
		if (s < 0) return null;
		let d = this.seg[s * 4], f = this.seg[s * 4 + 1], p = this.seg[s * 4 + 2], m = this.seg[s * 4 + 3], h = (p - d) * (t - f) - (m - f) * (e - d) < 0, g, _;
		if (a > 1e-9) g = (e - c) / a, _ = (t - l) / a, h || (g = -g, _ = -_);
		else {
			let e = Math.hypot(p - d, m - f) || 1;
			g = (m - f) / e, _ = -(p - d) / e;
		}
		return {
			free: h,
			dist: a,
			nx: g,
			ny: _
		};
	}
}, xo = 200, So = (e, t = 1) => typeof e == "number" ? e : e ? e.weight ?? t : 0;
function Co(e, t, n) {
	let r = Math.hypot(e, t);
	return r > n && r > 0 ? [e / r * n, t / r * n] : [e, t];
}
var wo = class {
	constructor(e = 1) {
		this.agents = [], this.removed = /* @__PURE__ */ new Set(), this.removedNew = [], this.leaderChanged = /* @__PURE__ */ new Set(), this.groups = [], this.bounds = [
			0,
			0,
			800,
			600
		], this.edges = "steer", this.grid = null, this.walls = null, this.cell = 32, this.gridSpec = null, this.hash = /* @__PURE__ */ new Map(), this.hashSize = 50, this.rng = new A(e);
	}
	configure(e) {
		Array.isArray(e.bounds) && e.bounds.length === 4 && (this.bounds = e.bounds.map(Number)), this.edges = e.edges === "wrap" || e.edges === "bounce" ? e.edges : "steer", this.grid = null, this.gridSpec = e.grid ?? null, e.grid && Array.isArray(e.grid.rows) && e.grid.rows.length && (this.cell = Math.max(1, Number(e.grid.cell) || 32), this.grid = D(e.grid.rows, {
			walls: e.grid.walls,
			costs: e.grid.costs,
			diag: e.grid.diag ?? !0
		})), this.walls = this.grid && e.grid && e.grid.smooth != null && Number.isFinite(Number(e.grid.smooth)) ? Eo(this.grid, e.grid, this.cell) : null;
		let t = (e.groups ?? []).filter((e) => e && typeof e.name == "string").slice(0, 16), n = 0, r = [];
		t.forEach((e, t) => {
			let i = Math.max(0, Math.min(200 - n, Math.floor(Number(e.count ?? 1))));
			n += i;
			let a = e.prefix ?? e.name, o = this.agents.filter((t) => this.groups[t.group]?.name === e.name), s = new Map(o.map((e) => [e.name, e]));
			for (let n = 0; n < i; n++) {
				let i = `${a}${n}`;
				if (this.removed.has(i)) continue;
				let o = s.get(i);
				o ? r.push({
					...o,
					group: t
				}) : r.push(this.spawn(e, t, i));
			}
		});
		let i = new Set(r.map((e) => e.name));
		for (let e of this.agents) i.has(e.name) || this.removedNew.push(e.name);
		this.groups = t, this.agents = r, this.hashSize = Math.max(8, ...t.map((e) => Math.max(e.view ?? 50, (e.radius ?? 6) * 4)));
	}
	spawn(e, t, n) {
		let [r, i, a, o] = Array.isArray(e.spawn) && e.spawn.length === 4 ? e.spawn : this.bounds, s = 0, c = 0;
		for (let e = 0; e < 30 && (s = r + this.rng.next() * (a - r), c = i + this.rng.next() * (o - i), this.blocked(s, c)); e++);
		let l = this.rng.next() * Math.PI * 2, u = (e.maxSpeed ?? 100) * .5;
		return {
			name: n,
			group: t,
			x: s,
			y: c,
			vx: Math.cos(l) * u,
			vy: Math.sin(l) * u,
			wander: l,
			waypoint: 0,
			cooldown: 0,
			bite: 0,
			leader: null
		};
	}
	respawnAll() {
		this.removed.clear();
		let e = this.agents.map((e) => e.name), t = this.groups;
		this.groups = [], this.agents = [], this.configure({
			bounds: this.bounds,
			edges: this.edges,
			groups: t,
			grid: this.gridSpec ?? void 0
		});
		let n = new Set(this.agents.map((e) => e.name));
		for (let t of e) n.has(t) || this.removedNew.push(t);
		for (let e of this.agents) this.leaderChanged.add(e.name);
	}
	takeRemoved() {
		let e = this.removedNew;
		return this.removedNew = [], e;
	}
	takeLeaderChanges() {
		let e = [...this.leaderChanged];
		return this.leaderChanged.clear(), e;
	}
	followers() {
		let e = {};
		for (let t of this.agents) t.leader && (e[t.leader] = (e[t.leader] ?? 0) + 1);
		return e;
	}
	colorOf(e) {
		let t = this.groups[e.group]?.follow;
		if (t && t.colors) return e.leader && t.colors[e.leader] || t.lost;
	}
	blocked(e, t) {
		let n = this.grid;
		if (!n) return !1;
		let r = Math.floor(e / this.cell), i = Math.floor(t / this.cell);
		if (r < 0 || i < 0 || r >= n.w || i >= n.h) return !0;
		if (this.walls) {
			let n = this.walls.query(e, t);
			if (n) return !n.free;
		}
		return n.cost[i * n.w + r] === Infinity;
	}
	buildHash() {
		this.hash.clear();
		let e = this.hashSize;
		this.agents.forEach((t, n) => {
			let r = Math.floor(t.x / e) * 73856093 ^ Math.floor(t.y / e) * 19349663, i = this.hash.get(r);
			i || this.hash.set(r, i = []), i.push(n);
		});
	}
	near(e, t, n, r) {
		r.length = 0;
		let i = this.hashSize, a = Math.floor(e / i), o = Math.floor(t / i), s = n * n;
		for (let n = o - 1; n <= o + 1; n++) for (let i = a - 1; i <= a + 1; i++) {
			let a = this.hash.get(i * 73856093 ^ n * 19349663);
			if (a) for (let n of a) {
				let i = this.agents[n], a = i.x - e, o = i.y - t;
				a * a + o * o <= s && r.push(n);
			}
		}
		return r;
	}
	nearestOf(e, t, n, r = -1) {
		let i = null, a = Infinity;
		return this.agents.forEach((o, s) => {
			if (s === r || this.groups[o.group]?.name !== e) return;
			let c = (o.x - t) ** 2 + (o.y - n) ** 2;
			c < a && (a = c, i = o);
		}), i;
	}
	target(e, t, n, r) {
		if (Array.isArray(e)) return {
			x: Number(e[0]),
			y: Number(e[1]),
			vx: 0,
			vy: 0
		};
		if (typeof e != "string") return null;
		if (e.startsWith("group:")) {
			let r = this.nearestOf(e.slice(6), t.x, t.y, n);
			return r ? {
				x: r.x,
				y: r.y,
				vx: r.vx,
				vy: r.vy
			} : null;
		}
		if (e.startsWith("agent:")) {
			let n = this.agents.find((t) => t.name === e.slice(6));
			return n && n !== t ? {
				x: n.x,
				y: n.y,
				vx: n.vx,
				vy: n.vy
			} : null;
		}
		let i = r(e.includes("{name}") ? e.split("{name}").join(t.name) : e);
		return i ? {
			x: i[0],
			y: i[1],
			vx: 0,
			vy: 0
		} : null;
	}
	step(e, t = () => null) {
		let n = [];
		if (!this.agents.length || e <= 0) return n;
		this.buildHash();
		let r = [], i = new Float64Array(this.agents.length * 2), [a, o, s, c] = this.bounds;
		this.agents.forEach((n, l) => {
			let u = this.groups[n.group], d = u.maxSpeed ?? 100, f = u.maxForce ?? 200, p = u.radius ?? 6, m = Math.min(u.view ?? 50, this.hashSize), h = 0, g = 0, _ = (e, t, r) => {
				if (!r) return;
				let [i, a] = Co(e - n.vx, t - n.vy, f);
				h += i * r, g += a * r;
			}, v = (e, t, r = d) => {
				let i = e - n.x, a = t - n.y, o = Math.hypot(i, a) || 1;
				return [i / o * r, a / o * r];
			}, y = So(u.separation, 1.5), b = u.alignment ?? 0, x = u.cohesion ?? 0;
			if (y || b || x) {
				this.near(n.x, n.y, m, r);
				let e = 0, t = 0, i = 0, a = 0, o = 0, s = 0, c = 0, f = 0, h = typeof u.separation == "object" && u.separation.radius || p * 3;
				for (let u of r) {
					if (u === l) continue;
					let r = this.agents[u], d = n.x - r.x, p = n.y - r.y, m = Math.hypot(d, p) || .001, g = h + (this.groups[r.group].radius ?? 6);
					m < g && (e += d / m * (1 - m / g), t += p / m * (1 - m / g), f++), r.group === n.group && (i += r.vx, a += r.vy, o += r.x, s += r.y, c++);
				}
				if (f && _(...Co(e * d, t * d, d), y), c) {
					let e = Math.hypot(i, a);
					b && e > 0 && _(i / e * d, a / e * d, b), x && _(...v(o / c, s / c), x);
				}
			}
			if (u.wander) {
				n.wander += (this.rng.next() - .5) * 4 * e * 6;
				let t = Math.atan2(n.vy, n.vx);
				_(...v(n.x + Math.cos(t) * d * .6 + Math.cos(n.wander) * d * .3, n.y + Math.sin(t) * d * .6 + Math.sin(n.wander) * d * .3), u.wander);
			}
			if (u.follow && typeof u.follow.target == "string") {
				let e = u.follow.target.startsWith("group:") ? u.follow.target.slice(6) : u.follow.target, t = u.follow.radius ?? Infinity, r = this.nearestOf(e, n.x, n.y, l), i = n.leader ? this.agents.find((t) => t.name === n.leader && this.groups[t.group]?.name === e) ?? null : null, a = i;
				if (!i) a = r && Math.hypot(r.x - n.x, r.y - n.y) <= t ? r : null;
				else if (r && r !== i) {
					let e = u.follow.swap ?? (Number.isFinite(t) ? t / 3 : 40), o = Math.hypot(r.x - n.x, r.y - n.y), s = Math.hypot(i.x - n.x, i.y - n.y);
					o < e && o < s * .6 && (a = r);
				}
				let o = a ? a.name : null;
				if (o !== n.leader && (n.leader = o, this.leaderChanged.add(n.name)), a) {
					let e = Math.hypot(a.x - n.x, a.y - n.y), t = u.follow.slow ?? 60;
					_(...v(a.x, a.y, e < t ? d * e / t : d), So(u.follow));
				}
			}
			if (u.seek) {
				let e = this.target(u.seek.target, n, l, t);
				e && _(...v(e.x, e.y), So(u.seek));
			}
			if (u.arrive) {
				let e = this.target(u.arrive.target, n, l, t);
				if (e) {
					let t = Math.hypot(e.x - n.x, e.y - n.y), r = u.arrive.radius ?? 80;
					_(...v(e.x, e.y, t < r ? d * t / r : d), So(u.arrive));
				}
			}
			for (let e of ["flee", "evade"]) {
				let r = u[e];
				if (!r) continue;
				let i = this.target(r.target, n, l, t);
				if (!i) continue;
				let a = i.x, o = i.y;
				if (e === "evade") {
					let e = Math.hypot(i.x - n.x, i.y - n.y) / d;
					a += i.vx * e, o += i.vy * e;
				}
				let s = Math.hypot(a - n.x, o - n.y), c = r.radius ?? 120;
				if (s < c) {
					let [e, t] = v(a, o);
					_(-e, -t, So(r) * (1 - s / c) * 2);
				}
			}
			if (u.pursue) {
				let e = this.target(u.pursue.target, n, l, t);
				if (e) {
					let t = Math.min(2, Math.hypot(e.x - n.x, e.y - n.y) / d);
					_(...v(e.x + e.vx * t, e.y + e.vy * t), So(u.pursue));
				}
			}
			if (u.path && Array.isArray(u.path.points) && u.path.points.length) {
				let e = u.path.points;
				n.waypoint >= e.length && (n.waypoint = u.path.loop === !1 ? e.length - 1 : 0);
				let t = e[n.waypoint];
				Math.hypot(t[0] - n.x, t[1] - n.y) < Math.max(p * 2, 12) && (u.path.loop !== !1 || n.waypoint < e.length - 1) && n.waypoint++;
				let r = e[Math.min(n.waypoint, e.length - 1)];
				_(...v(r[0], r[1]), u.path.weight ?? 1);
			}
			if (u.flow && this.grid) {
				let e = this.target(u.flow.target, n, l, t);
				if (e) {
					let t = this.flowDir(n.x, n.y, e.x, e.y);
					t && _(t[0] * d, t[1] * d, So(u.flow));
				}
			}
			if (this.walls) {
				let e = p + this.cell * .4, t = this.walls.query(n.x, n.y);
				if (t && (!t.free || t.dist < e)) {
					let r = t.free ? 1 - t.dist / e : 1.5, i = n.vx * t.nx + n.vy * t.ny;
					_(n.vx - Math.min(0, i) * t.nx + t.nx * d * r, n.vy - Math.min(0, i) * t.ny + t.ny * d * r, 2);
				}
			} else if (this.grid) {
				let e = p + this.cell * .4, t = Math.floor(n.x / this.cell), r = Math.floor(n.y / this.cell), i = 0, a = 0;
				for (let o = r - 1; o <= r + 1; o++) for (let r = t - 1; r <= t + 1; r++) {
					if (!this.blocked((r + .5) * this.cell, (o + .5) * this.cell)) continue;
					let t = Math.min(Math.max(n.x, r * this.cell), (r + 1) * this.cell), s = Math.min(Math.max(n.y, o * this.cell), (o + 1) * this.cell), c = n.x - t, l = n.y - s, u = Math.hypot(c, l);
					u > 0 && u < e && (i += c / u * (1 - u / e), a += l / u * (1 - u / e));
				}
				if (i || a) {
					let e = Math.hypot(i, a), t = i / e, r = a / e, o = n.vx * t + n.vy * r;
					_(n.vx - Math.min(0, o) * t + t * d * Math.min(1, e), n.vy - Math.min(0, o) * r + r * d * Math.min(1, e), 2);
				}
			}
			if (this.edges === "steer") {
				let e = Math.min(60, (s - a) * .1, (c - o) * .1), t = 0, r = 0;
				n.x < a + e ? t = d : n.x > s - e && (t = -d), n.y < o + e ? r = d : n.y > c - e && (r = -d), (t || r) && _(t || n.vx, r || n.vy, 2);
			}
			let [S, C] = Co(h, g, f * 3);
			i[l * 2] = S, i[l * 2 + 1] = C;
		}), this.agents.forEach((t, n) => {
			let r = this.groups[t.group], l = r.maxSpeed ?? 100, u = r.radius ?? 6;
			[t.vx, t.vy] = Co(t.vx + i[n * 2] * e, t.vy + i[n * 2 + 1] * e, l);
			let d = t.x + t.vx * e, f = t.y + t.vy * e;
			if (this.grid && (this.blocked(d, t.y) && (d = t.x, t.vx *= -.2), this.blocked(d, f) && (f = t.y, t.vy *= -.2)), this.edges === "wrap") {
				let e = s - a, t = c - o;
				d = a + ((d - a) % e + e) % e, f = o + ((f - o) % t + t) % t;
			} else (d < a + u || d > s - u) && (this.edges === "bounce" && (t.vx = -t.vx), d = Math.min(s - u, Math.max(a + u, d))), (f < o + u || f > c - u) && (this.edges === "bounce" && (t.vy = -t.vy), f = Math.min(c - u, Math.max(o + u, f)));
			t.x = d, t.y = f, t.cooldown > 0 && (t.cooldown -= e), t.bite > 0 && (t.bite -= e);
		});
		let l = /* @__PURE__ */ new Set();
		return this.agents.forEach((e) => {
			if (l.has(e)) return;
			let t = this.groups[e.group], r = t.catch;
			if (!r || typeof r.target != "string" || e.cooldown > 0) return;
			let i = r.target.startsWith("group:") ? r.target.slice(6) : r.target, a = this.nearestOf(i, e.x, e.y, this.agents.indexOf(e));
			if (!a || l.has(a)) return;
			let o = (r.radius ?? 0) || (t.radius ?? 6) + (this.groups[a.group].radius ?? 6);
			if (!(Math.hypot(a.x - e.x, a.y - e.y) > o)) {
				if (n.push({
					by: e.name,
					caught: a.name,
					group: i,
					x: Math.round(a.x),
					y: Math.round(a.y),
					leader: a.leader
				}), e.cooldown = .5, t.clips?.catch && (e.bite = Math.max(.05, (t.clips.catchMs ?? 400) / 1e3)), r.remove) this.removed.add(a.name), this.removedNew.push(a.name), l.add(a);
				else if (r.respawn) {
					let e = this.spawn(this.groups[a.group], a.group, a.name);
					Object.assign(a, e);
				}
			}
		}), l.size && (this.agents = this.agents.filter((e) => !l.has(e))), n;
	}
	flowDir(e, t, n, r) {
		let i = this.grid, a = this.cell, o = [Math.floor(n / a), Math.floor(r / a)];
		if (o[0] < 0 || o[1] < 0 || o[0] >= i.w || o[1] >= i.h) return null;
		let s = Yt(i, [o]), c = Math.floor(e / a), l = Math.floor(t / a);
		if (c < 0 || l < 0 || c >= i.w || l >= i.h) return null;
		let u = s[l * i.w + c];
		if (u === 0) {
			let i = n - e, a = r - t, o = Math.hypot(i, a) || 1;
			return [i / o, a / o];
		}
		let d = 0, f = 0;
		for (let e = -1; e <= 1; e++) for (let t = -1; t <= 1; t++) {
			if (!t && !e) continue;
			let n = c + t, r = l + e;
			if (n < 0 || r < 0 || n >= i.w || r >= i.h) continue;
			let a = s[r * i.w + n];
			if (!Number.isFinite(a) || !(a < u)) continue;
			let o = (u - a) / Math.hypot(t, e);
			d += t * o, f += e * o;
		}
		let p = Math.hypot(d, f);
		return p > 0 ? [d / p, f / p] : null;
	}
}, To = /* @__PURE__ */ new Map();
function Eo(e, t, n) {
	let r = Math.max(0, Math.min(4, Math.floor(Number(t.smooth)))), i = `${r}|${n}|${t.walls ?? ""}|${t.rows.join("\n")}`, a = To.get(i);
	return a || (a = new bo(e, (t) => e.cost[t] !== Infinity, {
		smooth: r,
		scale: n
	}), To.size >= 4 && To.delete(To.keys().next().value), To.set(i, a)), a;
}
function Do(e, t) {
	let n = t.clips;
	if (!n) return null;
	let r = t.maxSpeed ?? 100, i = Math.hypot(e.vx, e.vy) / (r || 1);
	return {
		clip: e.bite > 0 && n.catch ? n.catch : i >= (n.fastAt ?? .7) && n.fast ? n.fast : n.swim ?? "",
		pace: n.pace ? Math.round((.6 + .9 * Math.min(1, i)) * 10) / 10 : 1
	};
}
// src/addons/swarm/swarm.ts
var Oo = 1 / 60;
function ko(e) {
	if (typeof e == "string") try {
		e = JSON.parse(e);
	} catch {
		return null;
	}
	return e && typeof e == "object" && !Array.isArray(e) ? e : null;
}
function Ao(e, t) {
	if (!t) return e;
	let n = (e.groups ?? []).map((e) => {
		let n = (t.groups ?? []).find((t) => t && t.name === e.name);
		return n ? {
			...e,
			...n
		} : e;
	});
	return {
		...e,
		...t,
		groups: n
	};
}
var $ = class extends o {
	constructor(...e) {
		super(...e), this.spec = "", this.control = "", this.outDataProvider = "", this.plane = "screen", this.scale = 1, this.rate = 30, this.target = "", this.action = "swarm:catch", this.report = "", this.reportGroups = "", this.reportMs = 100, this.sim = new wo(1), this.base = null, this.live = null, this.applied = "", this.raf = 0, this.last = 0, this.acc = 0, this.sinceOut = 0, this.unsubs = [], this.spriteSig = "", this.catches = 0, this.respawnTrigger = new ue(), this.sinceReport = 0, this.clipOf = /* @__PURE__ */ new Map();
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.listen();
	}
	disconnectedCallback() {
		for (let e of this.unsubs) e();
		this.unsubs = [], cancelAnimationFrame(this.raf), this.raf = 0, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("spec") || e.has("control")) && this.listen();
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [];
		let e = this.spec.trim();
		e.startsWith("{") ? (this.base = ko(e), this.base || this.fail("spec : JSON invalide")) : e && (this.unsubs.push(T(e, (e) => {
			this.base = ko(e), this.reconfigure();
		})), this.base = ko(this.read(e)));
		let t = this.control.trim();
		t && (this.respawnTrigger.reset(), this.unsubs.push(T(t, (e) => {
			this.live = ko(e), this.reconfigure(), this.respawnTrigger.feed(this.live?.respawn) && (this.sim.respawnAll(), this.publish(!0));
		})), this.live = ko(this.read(t)), this.respawnTrigger.feed(this.live?.respawn)), this.sim = new wo(this.base?.seed ?? 1), this.applied = "", this.reconfigure();
	}
	read(e) {
		try {
			return le(e).get();
		} catch {
			return null;
		}
	}
	fail(e) {
		this.outDataProvider && (y(`${this.outDataProvider}.status`, "error"), y(`${this.outDataProvider}.error`, e));
	}
	reconfigure() {
		if (!this.base) return;
		let e = Ao(this.base, this.live), t = JSON.stringify(e);
		if (t === this.applied) return;
		this.applied = t;
		try {
			this.sim.configure(e);
		} catch (e) {
			this.fail(e instanceof Error ? e.message : String(e));
			return;
		}
		let n = (e.groups ?? []).reduce((e, t) => e + Math.max(0, Math.floor(Number(t.count ?? 1))), 0);
		this.outDataProvider && (y(`${this.outDataProvider}.status`, "ready"), y(`${this.outDataProvider}.error`, n > 200 ? `${n} agents demandés, 200 au plus` : "")), this.publish(!0), this.wake();
	}
	wake() {
		!this.raf && this.isConnected && (this.last = performance.now(), this.raf = requestAnimationFrame((e) => this.frame(e)));
	}
	frame(e) {
		if (this.raf = 0, !this.isConnected) return;
		let t = Math.min(.1, Math.max(0, (e - this.last) / 1e3));
		if (this.last = e, !this.live?.paused && this.sim.agents.length) {
			this.acc += t;
			let e = 0, n = [];
			for (; this.acc >= Oo && e < 4;) n.push(...this.sim.step(Oo, (e) => this.resolve(e))), this.acc -= Oo, e++;
			e === 4 && (this.acc = 0);
			for (let e of n) this.emit(e);
			let r = n.length > 0 && this.sim.removed.size > 0;
			this.sinceOut += t, this.sinceReport += t, this.report && this.sinceReport * 1e3 >= Math.max(33, Number(this.reportMs) || 100) && (this.sinceReport = 0, this.sendReport()), (r || this.sinceOut >= 1 / Math.max(1, Math.min(60, this.rate))) && (this.sinceOut = 0, this.publish(r));
		}
		document.visibilityState === "hidden" ? document.addEventListener("visibilitychange", () => this.wake(), { once: !0 }) : this.raf = requestAnimationFrame((e) => this.frame(e));
	}
	resolve(e) {
		if (!e.startsWith("dp:")) return null;
		let t = this.read(e.slice(3));
		if (Array.isArray(t) && t.length >= 2) return [Number(t[0]), Number(t[1])];
		if (t && typeof t == "object") {
			let e = t, n = Number(e.x), r = Number(e.y);
			if (Number.isFinite(n) && Number.isFinite(r)) return [n, r];
		}
		return null;
	}
	sendReport() {
		if (!this.report) return;
		let e = new Set(this.reportGroups.split(",").map((e) => e.trim()).filter(Boolean)), t = {}, n = {};
		for (let r of this.sim.agents) {
			let i = this.sim.groups[r.group]?.name ?? "";
			n[i] = (n[i] ?? 0) + 1, (!e.size || e.has(i)) && (t[r.name] = [
				Math.round(r.x * 10) / 10,
				Math.round(r.y * 10) / 10,
				Math.round(Math.atan2(r.vy, r.vx) * 1e3) / 1e3
			]);
		}
		E(this.report, {
			type: "swarm:report",
			payload: {
				agents: t,
				groups: n,
				leaders: this.sim.followers()
			}
		});
	}
	emit(e) {
		this.catches++, this.outDataProvider && y(`${this.outDataProvider}.catches`, this.catches), this.target && E(this.target, {
			type: this.action || "swarm:catch",
			payload: { ...e }
		}), this.dispatchEvent(new CustomEvent("catch", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	publish(e) {
		let t = this.outDataProvider;
		if (!t) return;
		let n = (e) => Math.round(e * 100) / 100 + 0, r = (e) => Math.round(e * 1e3) / 1e3 + 0, i = {}, a = [], o = {}, s = Number(this.scale) || 1, c = new Set(this.sim.takeLeaderChanges());
		for (let t of this.sim.agents) {
			let l = Math.atan2(t.vy, t.vx), u = this.sim.groups[t.group], d = this.plane === "xz" ? {
				x: n(t.x / s),
				z: n(t.y / s),
				ry: r(-l)
			} : {
				x: n(t.x),
				y: n(t.y),
				rz: r(l)
			};
			if (e || c.has(t.name)) {
				let e = this.sim.colorOf(t);
				e && (d.color = e, d.roles = { [u?.follow?.role || "peau"]: e });
			}
			let f = u ? Do(t, u) : null;
			if (f) {
				let n = `${f.clip}|${f.pace}`;
				(this.clipOf.get(t.name) !== n || e) && (this.clipOf.set(t.name, n), f.clip && (d.clip = f.clip), u?.clips?.pace && (d.clipSpeed = f.pace));
			}
			d.visible = !0, i[t.name] = d, u && (o[u.name] = (o[u.name] ?? 0) + 1), a.push({
				name: t.name,
				group: u?.name,
				x: n(t.x),
				y: n(t.y),
				heading: r(l),
				...t.leader !== void 0 && u?.follow ? { leader: t.leader } : {}
			});
		}
		for (let e of this.sim.takeRemoved()) i[e] = { visible: !1 };
		if (y(`${t}.nodes`, i), y(`${t}.agents`, a), y(`${t}.count`, a.length), y(`${t}.groups`, o), e) {
			let e = [];
			for (let t of this.sim.agents) {
				let r = this.sim.groups[t.group]?.sprite;
				r && typeof r == "object" && e.push({
					shape: "circle",
					r: this.sim.groups[t.group].radius ?? 6,
					...r,
					...this.sim.colorOf(t) ? { fill: this.sim.colorOf(t) } : {},
					name: t.name,
					x: n(t.x),
					y: n(t.y)
				});
			}
			let r = JSON.stringify(e.map((e) => [
				e.name,
				e.shape,
				e.r,
				e.fill,
				e.text
			]));
			r !== this.spriteSig && (this.spriteSig = r, y(`${t}.sprites`, e));
		}
	}
};
L([f({ type: String })], $.prototype, "spec", void 0), L([f({ type: String })], $.prototype, "control", void 0), L([f({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), L([f({ type: String })], $.prototype, "plane", void 0), L([f({ type: Number })], $.prototype, "scale", void 0), L([f({ type: Number })], $.prototype, "rate", void 0), L([f({ type: String })], $.prototype, "target", void 0), L([f({ type: String })], $.prototype, "action", void 0), L([f({ type: String })], $.prototype, "report", void 0), L([f({
	type: String,
	attribute: "report-groups"
})], $.prototype, "reportGroups", void 0), L([f({
	type: Number,
	attribute: "report-ms"
})], $.prototype, "reportMs", void 0), $ = L([d("sonic-swarm")], $);
export { xo as MAX_AGENTS, $ as SonicSwarm, wo as Swarm };
