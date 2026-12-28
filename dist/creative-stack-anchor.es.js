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
function T(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var se = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function E(e, t) {
	let n = _(e), r = null, i = !1, a = (e) => {
		let n = T(e);
		r = se(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = T(n.get()), a = se(e);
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
var D = class {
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
function ce(e) {
	return typeof e == "boolean" ? e : void 0;
}
function le(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/addons/interactive/registry.ts
var ue = /* @__PURE__ */ new Map();
function de(e) {
	ue.set(e.id, e);
}
function fe(e) {
	ue.delete(e);
}
function O(e, t) {
	let n = ue.get(e);
	n && n.dispatch({
		...t,
		t: t.t ?? performance.now()
	});
}
// src/shared/algo/fsm.ts
function pe(e, t) {
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n) return;
		n = n[e];
	}
	return n;
}
function me(e, t) {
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
function he(e, t) {
	if (!e) return !0;
	for (let [n, r] of Object.entries(e)) if (!me(pe(t, n), r)) return !1;
	return !0;
}
function ge(e, t, n, r) {
	let i = e && typeof e == "object" ? e : {}, a = i.states ?? {}, o = typeof t == "string" && t ? t : String(i.initial ?? ""), s = typeof n == "string" ? n : n?.type;
	if (typeof s != "string") return o;
	for (let e of [o, "*"]) {
		let t = a[e]?.on?.[s];
		if (t !== void 0) for (let e of Array.isArray(t) ? t : [t]) {
			if (typeof e == "string") return e;
			if (e && typeof e == "object" && typeof e.target == "string" && he(e.when, r)) return e.target;
		}
	}
	return o;
}
// src/shared/algo/grid.ts
var _e = 65536, ve = /* @__PURE__ */ new Map(), ye = 16;
function be(e, t) {
	return e == null ? null : typeof e == "string" ? t === "rows" ? [...e] : [e] : Array.isArray(e) ? e.map((e) => typeof e == "number" ? e : String(e)) : typeof e == "number" ? [e] : null;
}
function xe(e) {
	return JSON.stringify([
		e.walls ?? null,
		e.costs ?? null,
		e.opaque ?? null,
		!!e.diag,
		!!e.cut
	]);
}
function Se(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function k(e, t = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("grille : liste de lignes attendue");
	let n = Se(t), r = typeof e[0] == "string" ? "rows" : "matrix", i = r === "rows" ? e.join("\n") : JSON.stringify(e), a = `${r}|${xe(n)}|${i}`, o = ve.get(a);
	if (o) return ve.delete(a), ve.set(a, o), o;
	let s = e.length, c = 0;
	for (let t of e) {
		let e = r === "rows" ? String(t).length : Array.isArray(t) ? t.length : 0;
		e > c && (c = e);
	}
	if (!c) throw Error("grille : lignes vides");
	if (c * s > 65536) throw Error(`grille trop grande : ${c}×${s} (${_e} cases au plus)`);
	let l = new Set(be(n.walls, r) ?? (r === "rows" ? ["#"] : [1])), u = be(n.opaque, r), d = u ? new Set(u) : l, f = n.costs && typeof n.costs == "object" ? n.costs : {}, p = c * s, m = new Int32Array(p), h = new Float32Array(p), g = new Uint8Array(p), _ = [], v = /* @__PURE__ */ new Map(), y = [], b = [], x = Infinity, S = (e) => {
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
	return ve.set(a, w), ve.size > ye && ve.delete(ve.keys().next().value), w;
}
function Ce(e) {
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
function we(e) {
	if (Array.isArray(e) && e.length && (Array.isArray(e[0]) || e[0] && typeof e[0] == "object")) {
		let t = [];
		for (let n of e) {
			let e = Ce(n);
			e && t.push(e);
		}
		return t;
	}
	let t = Ce(e);
	return t ? [t] : [];
}
function Te(e, t, n) {
	return t >= 0 && n >= 0 && t < e.w && n < e.h;
}
var Ee = [
	1,
	0,
	-1,
	0
], De = [
	0,
	1,
	0,
	-1
], Oe = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], ke = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function Ae(e, t, n) {
	let r = e.w, i = e.h, a = e.cost, o = t % r, s = (t - o) / r, c = e.diag ? 8 : 4;
	for (let t = 0; t < c; t++) {
		let c = o + Oe[t], l = s + ke[t];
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
function je(e, t, n) {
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
function Me(e, t, n = e.values) {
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
function A(e, t) {
	let n = t % e.w;
	return [n, (t - n) / e.w];
}
// src/shared/algo/ops.ts
function Ne(e, t, n = {}) {
	if (!Te(e, t[0], t[1])) return [];
	let r = e.w, i = e.h, a = t[1] * r + t[0], o = n.match === "walkable";
	if (o && e.cost[a] === Infinity) return [];
	let s = e.code[a], c = Math.max(1, Math.min(n.max ?? Infinity, r * i)), l = new Uint8Array(r * i), u = new Int32Array(r * i), d = 0, f = 0;
	u[f++] = a, l[a] = 1;
	let p = n.diag ? 8 : 4;
	for (; d < f && f < c;) {
		let t = u[d++], n = t % r, a = (t - n) / r;
		for (let t = 0; t < p; t++) {
			let d = n + Oe[t], p = a + ke[t];
			if (d < 0 || p < 0 || d >= r || p >= i) continue;
			let m = p * r + d;
			if (!l[m] && !(o ? e.cost[m] === Infinity : e.code[m] !== s) && (l[m] = 1, u[f++] = m, f >= c)) break;
		}
	}
	return Array.from(u.subarray(0, f));
}
function Pe(e, t = {}) {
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
		let n = o(t), r = d.get(n), [i, a] = A(e, t);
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
function Fe(e, t, n = 4096) {
	let r = e.values.indexOf(t), i = [];
	if (r < 0) return i;
	for (let t = 0; t < e.code.length && i.length < n; t++) e.code[t] === r && i.push(A(e, t));
	return i;
}
function Ie(e, t = 3, n = {}) {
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
		if (Te(e, u, d) && e.code[d * e.w + u] === l) continue;
		let f = 1;
		for (; Te(e, c + t * f, i + n * f) && e.code[(i + n * f) * e.w + c + t * f] === l;) f++;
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
function Le(e, t, n = "down") {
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
function Re(e) {
	let t = /^\s*B([0-8]*)\s*\/\s*S([0-8]*)\s*$/i.exec(e), n = Array(9).fill(!1), r = Array(9).fill(!1);
	if (!t) throw Error(`règle d'automate invalide : ${e} (ex. B3/S23)`);
	for (let e of t[1]) n[+e] = !0;
	for (let e of t[2]) r[+e] = !0;
	return {
		born: n,
		survive: r
	};
}
function ze(e, t, n, r, i = !1, a = !1) {
	let o = new Uint8Array(t * n);
	for (let s = 0; s < n; s++) for (let c = 0; c < t; c++) {
		let l = 0;
		for (let r = 0; r < 8; r++) {
			let o = c + Oe[r], u = s + ke[r];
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
function Be(e, t, n = 256) {
	return [Math.max(1, Math.min(n, Math.floor(Number(e) || 0))), Math.max(1, Math.min(n, Math.floor(Number(t) || 0)))];
}
function Ve(e, t, n, r = "backtracker") {
	let [i, a] = Be(e, t, 127), o = i * 2 + 1, s = a * 2 + 1, c = new Uint8Array(o * s), l = (e, t) => (2 * t + 1) * o + 2 * e + 1, u = (e, t) => c[l(e, t)] = 1, d = (e, t, n, r) => {
		u(e, t), u(n, r), c[(t + r + 1) * o + (e + n + 1)] = 1;
	}, f = i * a, p = (e) => {
		let t = e % i, n = (e - t) / i, r = [];
		for (let e = 0; e < 4; e++) {
			let o = t + Ee[e], s = n + De[e];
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
		Ge(r, n);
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
function He(e, t, n, r = .45, i = 4, a = "B5678/S45678", o = !0) {
	let [s, c] = Be(e, t), l = new Uint8Array(s * c);
	for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) l[e * s + t] = +(t === 0 || e === 0 || t === s - 1 || e === c - 1 || n.next() < r);
	let u = Re(a);
	for (let e = 0; e < Math.min(20, i); e++) l = ze(l, s, c, u, !1, !0);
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
					let o = n + Ee[t], u = a + De[t];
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
function Ue(e, t, n, r = {}) {
	let [i, a] = Be(e, t), o = Math.max(3, Math.floor(r.min ?? 4)), s = Math.max(o, Math.floor(r.max ?? 10)), c = Math.max(1, Math.min(8, Math.floor(r.depth ?? 4))), l = new Uint8Array(i * a), u = [], d = (e, t) => {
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
function We(e, t, n, r, i = 2e3, a = 20) {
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
function Ge(e, t) {
	for (let n = e.length - 1; n > 0; n--) {
		let r = t.int(n + 1), i = e[n];
		e[n] = e[r], e[r] = i;
	}
	return e;
}
function Ke(e, t) {
	let n = 0;
	for (let t of e) t > 0 && (n += t);
	if (!(n > 0)) return -1;
	let r = t.next() * n;
	for (let t = 0; t < e.length; t++) if (e[t] > 0 && (r -= e[t], r < 0)) return t;
	for (let t = e.length - 1; t >= 0; t--) if (e[t] > 0) return t;
	return -1;
}
function qe(e, t) {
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
var Je = class {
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
}, Ye = 1e5, Xe = /* @__PURE__ */ new WeakMap();
function Ze(e) {
	if (!e || typeof e != "object") throw Error("graphe : objet attendu");
	let t = Xe.get(e);
	if (t) return t;
	let n = [], r = /* @__PURE__ */ new Map(), i = [], a = (e) => {
		let t = String(e), a = r.get(t);
		return a === void 0 && (a = n.length, r.set(t, a), n.push(t), i.push([])), a;
	}, o = 0, s = (e, t, n, r) => {
		let s = n == null ? 1 : Number(n);
		if (!(s >= 0) || !Number.isFinite(s)) return;
		if (++o > 1e5) throw Error(`graphe trop grand (${Ye} arêtes au plus)`);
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
	return Xe.set(e, l), l;
}
function Qe(e, t, n = Infinity, r) {
	let i = e.names.length, a = new Float64Array(i).fill(Infinity), o = new Int32Array(i).fill(-1), s = new Je(64);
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
function $e(e, t, n) {
	let r = Ze(e), i = r.index.get(String(t)), a = new Set((Array.isArray(n) ? n : [n]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0));
	if (i === void 0 || !a.size) return {
		found: !1,
		path: [],
		cost: null
	};
	let { dist: o, prev: s, end: c } = Qe(r, [i], Infinity, a);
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
function et(e, t, n) {
	let r = Ze(e), { dist: i } = Qe(r, (Array.isArray(t) ? t : [t]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0), n), a = {};
	return i.forEach((e, t) => {
		e !== Infinity && (a[r.names[t]] = e);
	}), a;
}
function tt(e) {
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
var nt = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function rt(e, t) {
	let n = e[0] - t[0], r = e[1] - t[1];
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
function it(e) {
	return nt.map(([t, n]) => [e[0] + t, e[1] + n]);
}
function at(e, t) {
	let n = -e - t, r = Math.round(e), i = Math.round(t), a = Math.round(n), o = Math.abs(r - e), s = Math.abs(i - t), c = Math.abs(a - n);
	return o > s && o > c ? r = -i - a : s > c && (i = -r - a), [r + 0, i + 0];
}
function ot(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t)));
	if (n === 0) return [[e[0], e[1]]];
	let r = [], i = [e[0] + nt[4][0] * n, e[1] + nt[4][1] * n];
	for (let e = 0; e < 6; e++) for (let t = 0; t < n; t++) r.push(i), i = [i[0] + nt[e][0], i[1] + nt[e][1]];
	return r;
}
function st(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t))), r = [];
	for (let t = 0; t <= n; t++) r.push(...ot(e, t));
	return r;
}
function ct(e, t) {
	let n = rt(e, t), r = [], i = e[0] + 1e-6, a = e[1] + 1e-6, o = t[0] + 1e-6, s = t[1] + 1e-6;
	for (let e = 0; e <= n; e++) {
		let t = n === 0 ? 0 : e / n;
		r.push(at(i + (o - i) * t, a + (s - a) * t));
	}
	return r;
}
function lt(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? [t * 1.5 * r, t * Math.sqrt(3) * (i + r / 2)] : [t * Math.sqrt(3) * (r + i / 2), t * 1.5 * i];
}
function ut(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? at(2 / 3 * r / t, (-r / 3 + Math.sqrt(3) / 3 * i) / t) : at((Math.sqrt(3) / 3 * r - i / 3) / t, 2 / 3 * i / t);
}
// src/shared/algo/interp.ts
var dt = 1.70158, ft = dt * 1.525, pt = 2.70158, mt = 2 * Math.PI / 3, ht = 2 * Math.PI / 4.5;
function gt(e) {
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e -= 1.5 / n) * e + .75 : e < 2.5 / n ? t * (e -= 2.25 / n) * e + .9375 : t * (e -= 2.625 / n) * e + .984375;
}
var _t = {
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
	inBack: (e) => pt * e ** 3 - dt * e * e,
	outBack: (e) => 1 + pt * (e - 1) ** 3 + dt * (e - 1) ** 2,
	inOutBack: (e) => e < .5 ? (2 * e) ** 2 * (7.189819 * e - ft) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (e * 2 - 2) + ft) + 2) / 2,
	inElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : -(2 ** (10 * e - 10)) * Math.sin((e * 10 - 10.75) * mt),
	outElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : 2 ** (-10 * e) * Math.sin((e * 10 - .75) * mt) + 1,
	inOutElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? -(2 ** (20 * e - 10) * Math.sin((20 * e - 11.125) * ht)) / 2 : 2 ** (-20 * e + 10) * Math.sin((20 * e - 11.125) * ht) / 2 + 1,
	inBounce: (e) => 1 - gt(1 - e),
	outBounce: gt,
	inOutBounce: (e) => e < .5 ? (1 - gt(1 - 2 * e)) / 2 : (1 + gt(2 * e - 1)) / 2,
	smoothstep: (e) => e * e * (3 - 2 * e),
	smootherstep: (e) => e * e * e * (e * (e * 6 - 15) + 10)
};
function vt(e, t) {
	let n = _t[e];
	if (!n) throw Error(`courbe inconnue : ${e} (${Object.keys(_t).join(", ")})`);
	return n(Math.min(1, Math.max(0, t)));
}
var yt = (e, t, n) => e + (t - e) * n;
function bt(e, t, n, r, i, a = !1) {
	let o = n === t ? 0 : (e - t) / (n - t);
	return a && (o = Math.min(1, Math.max(0, o))), r + (i - r) * o;
}
function xt(e, t, n) {
	let r = Math.abs(n);
	return e < t ? Math.min(t, e + r) : Math.max(t, e - r);
}
function St(e, t) {
	let n = (t - e) % 360;
	return n > 180 && (n -= 360), n <= -180 && (n += 360), n;
}
var Ct = (e, t, n) => e + St(e, t) * n;
function wt(e, t, n, r, i, a = Infinity) {
	let o = Math.max(1e-4, r), s = 2 / o, c = s * i, l = 1 / (1 + c + .48 * c * c + .235 * c * c * c), u = e - t, d = a * o;
	u = Math.min(d, Math.max(-d, u));
	let f = e - u, p = (n + s * u) * i, m = (n - s * p) * l, h = f + (u + p) * l;
	return t - e > 0 == h > t && (h = t, m = (h - t) / Math.max(i, 1e-6)), {
		value: h,
		velocity: m
	};
}
// src/shared/algo/sight.ts
function Tt(e, t, n = 4096) {
	let [r, i] = e, [a, o] = t, s = Math.abs(a - r), c = -Math.abs(o - i), l = r < a ? 1 : -1, u = i < o ? 1 : -1, d = s + c, f = [];
	for (let e = 0; e <= n && (f.push([r, i]), r !== a || i !== o); e++) {
		let e = 2 * d;
		e >= c && (d += c, r += l), e <= s && (d += s, i += u);
	}
	return f;
}
function Et(e, t, n, r = "see") {
	let i = Tt(t, n), a = r === "walk" ? i.length : i.length - 1;
	for (let t = 1; t < a; t++) {
		let [n, a] = i[t];
		if (!Te(e, n, a)) return !1;
		let o = a * e.w + n;
		if (r === "see" ? e.opaque[o] : e.cost[o] === Infinity) return !1;
	}
	if (r === "walk" && e.diag && !e.cut) for (let t = 1; t < i.length; t++) {
		let [n, r] = i[t - 1], [a, o] = i[t];
		if (n !== a && r !== o && (e.cost[r * e.w + a] === Infinity || e.cost[o * e.w + n] === Infinity)) return !1;
	}
	return !0;
}
var Dt = [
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
function Ot(e, t, n) {
	let r = new Uint8Array(e.w * e.h), [i, a] = t;
	if (!Te(e, i, a)) return r;
	r[a * e.w + i] = 1;
	let o = Math.max(0, Math.min(512, n)), s = (o + .5) * (o + .5), c = (t, n) => !Te(e, t, n) || e.opaque[n * e.w + t] === 1, l = (t, n, u, d, f, p, m) => {
		if (n < u) return;
		let h = 0;
		for (let g = t; g <= o; g++) {
			let t = !1;
			for (let _ = -g, v = -g; _ <= 0; _++) {
				let y = (_ - .5) / (v + .5), b = (_ + .5) / (v - .5);
				if (n < b) continue;
				if (u > y) break;
				let x = i + _ * d + v * f, S = a + _ * p + v * m;
				_ * _ + v * v <= s && Te(e, x, S) && (r[S * e.w + x] = 1), t ? c(x, S) ? h = b : (t = !1, n = h) : c(x, S) && g < o && (t = !0, l(g + 1, n, y, d, f, p, m), h = b);
			}
			if (t) break;
		}
	};
	for (let [e, t, n, r] of Dt) l(1, 1, 0, e, t, n, r);
	return r;
}
// src/shared/algo/path.ts
var kt = 65536, At = new Je(1024), jt = /* @__PURE__ */ new Float64Array(), Mt = /* @__PURE__ */ new Int32Array(), Nt = /* @__PURE__ */ new Uint32Array(), Pt = /* @__PURE__ */ new Uint32Array(), Ft = 0;
function It(e) {
	jt.length < e && (jt = new Float64Array(e), Mt = new Int32Array(e), Nt = new Uint32Array(e), Pt = new Uint32Array(e), Ft = 0), Ft = Ft + 1 >>> 0, Ft === 0 && (Nt.fill(0), Pt.fill(0), Ft = 1);
}
function Lt(e, t, n, r = kt) {
	let { w: i, h: a, diag: o, cut: s } = e, c = i * a, l = {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	};
	if (!t.length || !n.length) return l;
	It(c);
	let u = jt, d = Mt, f = Nt, p = Pt, m = Ft, h = n.map((e) => e % i), g = n.map((e) => (e - e % i) / i), _ = new Set(n), v = e.minCost > 0 ? e.minCost : 1, y = (e) => {
		let t = e % i, n = (e - t) / i, r = Infinity;
		for (let e = 0; e < h.length; e++) {
			let i = Math.abs(t - h[e]), a = Math.abs(n - g[e]), s = o ? i + a + (Math.SQRT2 - 2) * Math.min(i, a) : i + a;
			s < r && (r = s);
		}
		return r * v;
	};
	At.clear();
	for (let e of t) e < 0 || e >= c || (u[e] = 0, d[e] = -1, f[e] = m, At.push(e, y(e)));
	let b = 0, x = -1;
	for (; At.size && b < r;) {
		let t = At.pop();
		if (p[t] === m) continue;
		if (p[t] = m, b++, _.has(t)) {
			x = t;
			break;
		}
		let n = t % i, r = (t - n) / i, c = u[t], l = o ? 8 : 4;
		for (let o = 0; o < l; o++) {
			let l = n + Rt[o], h = r + zt[o];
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
			(f[g] !== m || v < u[g]) && (f[g] = m, u[g] = v, d[g] = t, At.push(g, v + y(g) * 1.0000001));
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
var Rt = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], zt = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function Bt(e) {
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
function Vt(e, t) {
	return Te(e, t[0], t[1]) ? t[1] * e.w + t[0] : -1;
}
function Ht(e, t, n, r = kt) {
	let i = Vt(e, t), a = n.map((t) => Vt(e, t)).filter((t) => t >= 0 && e.cost[t] !== Infinity);
	return i < 0 ? {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	} : Lt(Bt(e), [i], a, r);
}
function Ut(e, t) {
	if (t.length < 3) return t.slice();
	let n = [t[0]], r = t[0];
	for (let i = 2; i < t.length; i++) Et(e, A(e, r), A(e, t[i]), "walk") || (r = t[i - 1], n.push(r));
	return n.push(t[t.length - 1]), n;
}
function Wt(e, t, n = Infinity) {
	let r = e.w * e.h, i = new Float64Array(r).fill(Infinity), a = new Je(256);
	for (let n of t) {
		let t = Vt(e, n);
		t < 0 || e.cost[t] === Infinity || (i[t] = 0, a.push(t, 0));
	}
	for (; a.size;) {
		let t = a.peekPriority(), r = a.pop();
		t > i[r] || Ae(e, r, (e, r) => {
			let o = t + r;
			o <= n && o < i[e] && (i[e] = o, a.push(e, o));
		});
	}
	return i;
}
var Gt = /* @__PURE__ */ new Map(), Kt = 8;
function qt(e, t) {
	let n = `${e.key}|${t.map((e) => e.join(",")).join(";")}`, r = Gt.get(n);
	return r ? (Gt.delete(n), Gt.set(n, r), r) : (r = Wt(e, t), Gt.set(n, r), Gt.size > Kt && Gt.delete(Gt.keys().next().value), r);
}
function Jt(e, t, n, r = !1) {
	let i = Vt(e, n);
	if (i < 0 || !Number.isFinite(t[i]) || !r && t[i] === 0) return n;
	let a = i, o = r ? -t[i] : t[i], s = Infinity;
	return Ae(e, i, (e, n) => {
		let c = t[e];
		if (!Number.isFinite(c)) return;
		let l = r ? -c : c;
		(l < o - 1e-9 || a !== i && Math.abs(l - o) <= 1e-9 && n < s) && (a = e, o = l, s = n);
	}), A(e, a);
}
function Yt(e, t, n) {
	let r = Wt(e, [t], n), i = [];
	for (let t = 0; t < r.length; t++) if (r[t] !== Infinity) {
		let [n, a] = A(e, t);
		i.push([
			n,
			a,
			Math.round(r[t] * 1e3) / 1e3
		]);
	}
	return i;
}
// src/shared/algo/rng.ts
var j = class {
	constructor(e) {
		this.seed = Xt(e);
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
function Xt(e) {
	if (typeof e == "string") {
		let t = 2166136261;
		for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
		return t >>> 0;
	}
	let t = Number(e);
	return Number.isFinite(t) ? t >>> 0 : 0;
}
// src/shared/algo/board.ts
var Zt = [
	[1, 0],
	[0, 1],
	[1, 1],
	[1, -1]
];
function Qt(e, t, n, r = {}) {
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
	for (let e = 0; e < a; e++) for (let t = 0; t < o; t++) for (let [n, r] of Zt) {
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
function $t(e, t = e.cells) {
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
function en(e, t, n) {
	let r = t[n], i = n % e.w, a = (n - i) / e.w;
	for (let [n, o] of Zt) {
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
function tn(e, t = e.cells) {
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
function nn(e, t, n) {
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
var rn = 1e9;
function an(e, t = 12, n = 40) {
	let r = e.cells.slice(), i = performance.now(), a = 0, o = !1, s = /* @__PURE__ */ new Map(), c = (t, l, u, d, f) => {
		if (!(++a & 63) && performance.now() - i > n && (o = !0), o) return 0;
		let p = tn(e, r);
		if (!p.length) return 0;
		if (l === 0) return nn(e, r, t);
		let m = l > 2 ? r.join("") + t : "";
		if (m) {
			let e = s.get(m);
			if (e && e.d >= l) return e.v;
		}
		let h = -Infinity;
		for (let n of p) {
			r[n] = t;
			let i = en(e, r, n) ? rn - f : -c(3 - t, l - 1, -d, -u, f + 1);
			if (r[n] = 0, o) return 0;
			if (i > h && (h = i), i > u && (u = i), u >= d) break;
		}
		return m && s.size < 2e5 && s.set(m, {
			d: l,
			v: h
		}), h;
	}, l = tn(e, r);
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
		let n = en(e, r, t);
		if (r[t] = 0, n) return {
			move: t,
			score: rn,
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
function on(e, t, n = 3e3, r = 40) {
	let i = tn(e), a = (t, n, r, i, a) => ({
		move: t,
		parent: n,
		kids: [],
		untried: a ? [] : tn(e, i),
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
			n = i, l[n.move] = n.who, en(e, l, n.move) && (r = n.who);
		}
		if (!r && n.untried.length) {
			let i = t.int(n.untried.length), o = n.untried[i];
			n.untried[i] = n.untried[n.untried.length - 1], n.untried.pop();
			let s = 3 - n.who;
			l[o] = s;
			let c = en(e, l, o), u = a(o, n, s, l, c);
			n.kids.push(u), n = u, c && (r = s);
		}
		let i = 3 - n.who;
		if (!r) {
			if (e.gravity) for (; !r;) {
				let n = tn(e, l);
				if (!n.length) break;
				let a = n[t.int(n.length)];
				l[a] = i, en(e, l, a) && (r = i), i = 3 - i;
			}
			else {
				let n = 0;
				for (let e = 0; e < l.length; e++) l[e] || (u[n++] = e);
				for (; !r && n;) {
					let a = t.int(n), o = u[a];
					u[a] = u[--n], l[o] = i, en(e, l, o) && (r = i), i = 3 - i;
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
function sn(e, t, n, r, i = 0, a = "euclid") {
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
function cn(e) {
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
function ln(e) {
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
function un(e, t) {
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
var dn = [
	1,
	0,
	-1,
	0
], fn = [
	0,
	1,
	0,
	-1
];
function pn(e, t, n, r, i = {}) {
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
			let c = t + dn[r], u = e + fn[r];
			i.wrapSample && (c = (c + o) % o, u = (u + a) % a), u < 0 || u >= a || c < 0 || c >= s[u].length || (f[r][n] |= 1 << l.get(s[u][c]));
		}
	}
	let p = d === 32 ? 4294967295 : (1 << d) - 1, m = u.map((e) => Math.log(e)), h = t * n, g = Math.max(1, Math.min(20, i.tries ?? 8)), _ = (e) => (e -= e >>> 1 & 1431655765, e = (e & 858993459) + (e >>> 2 & 858993459), (e + (e >>> 4) & 252645135) * 16843009 >>> 24);
	for (let e = 0; e < g; e++) {
		let e = new Uint32Array(h).fill(p >>> 0), a = 0, o = 0;
		for (let e = 0; e < d; e++) a += u[e], o += u[e] * m[e];
		let s = new Float64Array(h).fill(a), g = new Float64Array(h).fill(o), v = new Uint8Array(h).fill(d), y = new Float64Array(h);
		for (let e = 0; e < h; e++) y[e] = r.next() * 1e-6;
		let b = [], x = (e) => Math.log(s[e]) - g[e] / s[e] + y[e], S = new Je(h * 2), C = !0, w = (t, n) => {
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
					let c = a + dn[s], l = o + fn[s];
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
var mn = (e) => Math.round(e * 100) / 100 + 0;
function hn(e, t, n = {}) {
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
		let t = gn(e.map((t, n) => {
			let r = e[(n + 1) % e.length];
			return [(t[0] + r[0]) / 2, (t[1] + r[1]) / 2];
		}));
		if (t.length < 3) continue;
		let n = vn(t);
		if (Math.abs(n) < S) continue;
		let r = t;
		for (let e = 0; e < C; e++) r = _n(r);
		w.push({
			points: r.map(([e, t]) => [mn(e * y + b), mn(t * y + x)]),
			hole: n < 0,
			depth: 0,
			area: mn(Math.abs(n) * y * y)
		});
	}
	for (let e of w) {
		let t = e.points[0], n = 0;
		for (let r of w) r !== e && r.area > e.area && yn(t, r.points) && n++;
		e.depth = n;
	}
	return w.sort((e, t) => e.depth - t.depth || t.area - e.area);
}
function gn(e) {
	let t = e.length, n = [];
	for (let r = 0; r < t; r++) {
		let i = e[(r - 1 + t) % t], a = e[r], o = e[(r + 1) % t];
		(a[0] - i[0]) * (o[1] - a[1]) - (a[1] - i[1]) * (o[0] - a[0]) !== 0 && n.push(a);
	}
	return n;
}
function _n(e) {
	let t = [], n = e.length;
	for (let r = 0; r < n; r++) {
		let i = e[r], a = e[(r + 1) % n];
		t.push([i[0] * .75 + a[0] * .25, i[1] * .75 + a[1] * .25], [i[0] * .25 + a[0] * .75, i[1] * .25 + a[1] * .75]);
	}
	return t;
}
function vn(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r[0] * i[1] - i[0] * r[1];
	}
	return -t / 2;
}
function yn(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
// src/shared/algo/jsonata.ts
var M = (e) => Se(e), N = (e, t) => Number.isFinite(Number(e)) && e !== null && e !== "" ? Number(e) : t, bn = (e, t) => t.map((t) => A(e, t)), P = (e, t) => {
	let n = Ce(e);
	if (!n) throw Error(`${t} : case [x, y] attendue`);
	return n;
}, xn = (e) => Math.round(e * 1e3) / 1e3, F = (e, t) => e.kind === "rows" ? String(t ?? "").slice(0, 1) || " " : typeof t == "number" ? t : String(t);
function Sn(e, t, n, r, i) {
	let a = [];
	for (let o = 0; o < n; o++) {
		let n = "";
		for (let a = 0; a < t; a++) n += e[o * t + a] ? r : i;
		a.push(n);
	}
	return a;
}
function Cn(e, t, n) {
	let r = k(e, n), i = Ce(t);
	if (!(!i || i[0] < 0 || i[1] < 0 || i[0] >= r.w || i[1] >= r.h)) return r.values[r.code[i[1] * r.w + i[0]]];
}
function wn(e, t, n) {
	let r = k(e), i = /* @__PURE__ */ new Map();
	for (let e of we(t)) e[0] >= 0 && e[1] >= 0 && e[0] < r.w && e[1] < r.h && i.set(e[1] * r.w + e[0], F(r, n));
	return je(e, r, i);
}
function Tn(e, t) {
	let n = k(e);
	return Fe(n, F(n, t));
}
function En(e, t, n) {
	let r = k(e, n), i = M(n);
	return bn(r, Ne(r, P(t, "$gridFlood"), {
		diag: !!i.diag,
		match: i.match === "walkable" ? "walkable" : "same",
		max: N(i.max, Infinity)
	}));
}
function Dn(e, t, n, r) {
	let i = k(e, r), a = M(r), o = F(i, n), s = Ne(i, P(t, "$gridFill"), {
		diag: !!a.diag,
		match: a.match === "walkable" ? "walkable" : "same",
		max: N(a.max, Infinity)
	});
	return je(e, i, new Map(s.map((e) => [e, o])));
}
function On(e, t) {
	let n = k(e, t), r = M(t), i = r.values == null ? null : (Array.isArray(r.values) ? r.values : n.kind === "rows" ? [...String(r.values)] : [r.values]).map((e) => F(n, e)), { labels: a, list: o } = Pe(n, {
		diag: !!r.diag,
		values: i
	}), s = o.map((e) => ({ ...e }));
	if (r.cells) {
		let e = s.map(() => []);
		for (let t = 0; t < a.length; t++) a[t] >= 0 && e[a[t]].length < 4096 && e[a[t]].push(A(n, t));
		s.forEach((t, n) => t.cells = e[n]);
	}
	return s;
}
function kn(e, t, n, r) {
	let i = k(e, r), a = M(r), o = Ht(i, P(t, "$gridPath"), we(n), Math.min(kt, N(a.maxVisits, kt))), s = o.found && a.smooth ? Ut(i, o.cells) : o.cells;
	return {
		found: o.found,
		path: bn(i, s),
		cost: o.found ? xn(o.cost) : null,
		visited: o.visited
	};
}
function An(e, t, n) {
	let r = k(e, n), i = Wt(r, we(t), N(M(n).max, Infinity)), a = [];
	for (let e = 0; e < r.h; e++) {
		let t = [];
		for (let n = 0; n < r.w; n++) {
			let a = i[e * r.w + n];
			t.push(a === Infinity ? -1 : xn(a));
		}
		a.push(t);
	}
	return a;
}
function jn(e, t, n, r) {
	let i = k(e, r);
	return Jt(i, qt(i, we(n)), P(t, "$gridNext"), !!M(r).flee);
}
function Mn(e, t, n, r) {
	return Yt(k(e, r), P(t, "$gridReach"), N(n, 0));
}
function Nn(e, t) {
	return Tt(P(e, "$gridLine"), P(t, "$gridLine"));
}
function Pn(e, t, n, r) {
	return Et(k(e, r), P(t, "$gridSight"), P(n, "$gridSight"), M(r).walk ? "walk" : "see");
}
function Fn(e, t, n, r) {
	let i = k(e, r), a = M(r), o = Ot(i, P(t, "$gridFov"), N(n, 8));
	if (a.as === "mask") {
		let e = String(a.on ?? "1").slice(0, 1) || "1", t = String(a.off ?? "0").slice(0, 1) || "0";
		return Array.isArray(a.into) && a.into.forEach((t, n) => {
			let r = String(t);
			for (let t = 0; t < Math.min(r.length, i.w) && n < i.h; t++) r[t] === e && (o[n * i.w + t] = 1);
		}), Sn(o, i.w, i.h, e, t);
	}
	let s = [];
	for (let e = 0; e < o.length; e++) o[e] && s.push(A(i, e));
	return s;
}
function In(e, t, n) {
	let r = k(e), i = M(n), a = i.ignore == null ? [] : (Array.isArray(i.ignore) ? i.ignore : r.kind === "rows" ? [...String(i.ignore)] : [i.ignore]).map((e) => F(r, e));
	return Ie(r, N(t, 3), {
		diag: !!i.diag,
		ignore: a
	});
}
function Ln(e, t, n, r) {
	let i = k(e, r), a = n === "up" || n === "left" || n === "right" ? n : "down", o = Le(i, F(i, t), a);
	return o ? Me(i, o) : e;
}
function Rn(e, t, n) {
	let r = k(e), i = M(n), a = F(r, i.alive ?? (r.kind === "rows" ? "#" : 1)), o = F(r, i.dead ?? (r.kind === "rows" ? "." : 0)), s = r.values.indexOf(a), c = new Uint8Array(r.w * r.h);
	for (let e = 0; e < c.length; e++) c[e] = +(r.code[e] === s);
	let l = Re(typeof t == "string" && t ? t : "B3/S23"), u = Math.max(1, Math.min(64, Math.floor(N(i.steps, 1))));
	for (let e = 0; e < u; e++) c = ze(c, r.w, r.h, l, !!i.wrap, i.edge === "alive");
	return Me(r, c, [o, a]);
}
function zn(e, t) {
	let n = M(t), r = k(e, t), i;
	if (n.values == null) i = (e) => r.cost[e] === Infinity;
	else {
		let e = (Array.isArray(n.values) ? n.values : r.kind === "rows" ? [...String(n.values)] : [n.values]).map((e) => F(r, e)), t = new Set(e.map((e) => r.values.indexOf(e)).filter((e) => e >= 0));
		i = (e) => t.has(r.code[e]);
	}
	let a = Array.isArray(n.offset) ? [N(n.offset[0], 0), N(n.offset[1], 0)] : void 0, o = hn(r, i, {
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
function Bn(e, t, n, r) {
	return Sn(e, t, n, String(r.floor ?? ".").slice(0, 1) || ".", String(r.wall ?? "#").slice(0, 1) || "#");
}
function Vn(e, t, n, r) {
	let i = M(r), a = [
		"backtracker",
		"prim",
		"kruskal",
		"wilson"
	].includes(String(i.algo)) ? i.algo : "backtracker", o = Ve(e, t, new j(n), a);
	return Bn(o.open, o.w, o.h, i);
}
function Hn(e, t, n, r) {
	let i = M(r), a = Math.max(1, Math.min(256, Math.floor(N(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(N(t, 1))));
	return Bn(He(a, o, new j(n), N(i.fill, .45), N(i.steps, 4), typeof i.rule == "string" ? i.rule : void 0, i.keep !== "all"), a, o, i);
}
function Un(e, t, n, r) {
	let i = M(r), a = Ue(e, t, new j(n), {
		min: N(i.min, 4),
		max: N(i.max, 10),
		depth: N(i.depth, 4)
	});
	return {
		rows: Bn(a.floor, a.w, a.h, i),
		rooms: a.rooms
	};
}
function Wn(e, t, n, r, i) {
	return We(e, t, n, new j(r), N(M(i).max, 2e3));
}
function Gn(e, n, i) {
	let o = M(i), s = new j(o.seed ?? 0).next() * 1e3, c = N(o.scale, 1), l = Math.max(1, Math.min(8, Math.floor(N(o.octaves, 4)))), u = N(e, 0) * c + s, d = N(n, 0) * c - s * .7;
	return xn(o.kind === "ridge" ? r(u, d, l) : o.kind === "warp" ? t(u, d, N(o.warp, .8), l) : a(u, d, s * .37, l));
}
function Kn(e, t, n) {
	let r = M(n), i = Math.max(1, Math.min(256, Math.floor(N(e, 1)))), a = Math.max(1, Math.min(256, Math.floor(N(t, 1)))), o = N(r.scale, .1), s = Array.isArray(r.levels) ? r.levels.filter(Array.isArray).map((e) => [N(e[0], Infinity), String(e[1] ?? "?").slice(0, 1)]) : null, c = {
		...r,
		scale: o
	}, l = [];
	for (let e = 0; e < a; e++) if (s) {
		let t = "";
		for (let n = 0; n < i; n++) {
			let r = Gn(n, e, c), i = s.find(([e]) => r < e) ?? s[s.length - 1];
			t += i ? i[1] : "?";
		}
		l.push(t);
	} else {
		let t = [];
		for (let n = 0; n < i; n++) t.push(Gn(n, e, c));
		l.push(t);
	}
	return l;
}
function qn(e, t, n, r, i) {
	if (!Array.isArray(e) || !e.length) throw Error("$genWfc : exemple attendu (lignes de texte)");
	let a = M(i), o = Math.max(1, Math.min(128, Math.floor(N(t, 1)))), s = Math.max(1, Math.min(128, Math.floor(N(n, 1)))), c = Array.isArray(a.fixed) ? a.fixed.map(String) : void 0, l = pn(e.map(String), o, s, new j(r), {
		periodic: !!a.periodic,
		wrapSample: !!a.wrapSample,
		fixed: c,
		tries: N(a.tries, 8)
	});
	if (!l) throw Error(c ? "$genWfc : cases imposées incompatibles avec l'exemple" : "$genWfc : pas de solution trouvée (autre graine, exemple plus riche)");
	return l;
}
function Jn(e, t, n, r) {
	let i = M(r), a = Math.max(1, Math.min(256, Math.floor(N(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(N(t, 1)))), s = sn(a, o, new j(n), N(i.count, 8), N(i.relax, 0), i.metric === "manhattan" ? "manhattan" : "euclid"), c = [...String(i.values ?? "abcdefghijklmnopqrstuvwxyz")], l = [];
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
function Yn(e, t) {
	if (!Array.isArray(e)) throw Error(`${t} : liste de points [x, y] attendue`);
	return e.map((e) => {
		let t = Array.isArray(e) ? e : [e?.x, e?.y];
		return [N(t[0], 0), N(t[1], 0)];
	});
}
function Xn(e) {
	let t = cn(Yn(e, "$delaunay"));
	return {
		triangles: t,
		edges: ln(t)
	};
}
function Zn(e) {
	let t = Yn(e, "$mst");
	if (t.length < 2) return [];
	let n = t.length === 2 ? [[0, 1]] : ln(cn(t));
	if (!n.length) {
		let e = t.map((e, t) => t).sort((e, n) => t[e][0] - t[n][0] || t[e][1] - t[n][1]);
		n = e.slice(1).map((t, n) => [e[n], t]);
	}
	let r = n.map(([e, n]) => [
		e,
		n,
		Math.hypot(t[e][0] - t[n][0], t[e][1] - t[n][1])
	]);
	return un(t.length, r).map(([e, t, n]) => [
		e,
		t,
		xn(n)
	]);
}
function Qn(e) {
	return {
		n: e.n == null ? void 0 : N(e.n, 3),
		gravity: !!e.gravity,
		empty: typeof e.empty == "string" ? e.empty : void 0
	};
}
var $n = (e, t) => [t % e.w, Math.floor(t / e.w)];
function er(e, t) {
	let n = typeof t.empty == "string" ? t.empty.slice(0, 1) : ".";
	for (let t of Array.isArray(e) ? e : []) for (let e of String(t)) if (e !== n) return e;
	return "x";
}
function tr(e, t) {
	let n = M(t), r = Qt(e, er(e, n), void 0, Qn(n)), i = $t(r);
	return {
		winner: i.who ? r.chars[i.who] : null,
		line: i.line.map((e) => $n(r, e)),
		draw: !i.who && !tn(r).length
	};
}
function nr(e, t) {
	let n = M(t), r = Qt(e, er(e, n), void 0, Qn(n));
	return $t(r).who ? [] : tn(r).map((e) => $n(r, e));
}
function rr(e, t, n, r) {
	let i = M(r), a = String(n ?? "x").slice(0, 1), o = Qt(e, a, void 0, Qn(i)), s = N(Array.isArray(t) ? t[0] : t, -1), c = -1;
	if (o.gravity) {
		for (let e = o.h - 1; e >= 0; e--) if (s >= 0 && s < o.w && !o.cells[e * o.w + s]) {
			c = e * o.w + s;
			break;
		}
	} else {
		let e = Ce(t);
		e && e[0] >= 0 && e[1] >= 0 && e[0] < o.w && e[1] < o.h && !o.cells[e[1] * o.w + e[0]] && (c = e[1] * o.w + e[0]);
	}
	return c < 0 ? e : je(e, k(e), /* @__PURE__ */ new Map([[c, a]]));
}
function ir(e, t, n) {
	let r = M(n), i = Qt(e, String(t ?? "x").slice(0, 1), typeof r.opponent == "string" ? r.opponent : void 0, Qn(r));
	if ($t(i).who) return null;
	let a = tn(i);
	if (!a.length) return null;
	let o = Math.max(1, Math.min(200, N(r.ms, 40))), s;
	if (r.algo === "mcts") {
		let e = i.cells, t = -1;
		for (let n of [1, 2]) {
			for (let r of a) {
				e[r] = n;
				let a = $t(i, e).who === n;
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
		} : on(i, new j(r.seed ?? 1), Math.max(1, Math.min(1e5, N(r.iterations, 3e3))), o);
	} else s = an(i, Math.max(1, Math.min(20, N(r.depth, 12))), o);
	if (s.move < 0) return null;
	let c = Math.abs(s.score) >= 1e8 ? s.score > 0 ? "win" : "loss" : xn(s.score);
	return {
		move: $n(i, s.move),
		column: s.move % i.w,
		score: c,
		depth: s.depth,
		nodes: s.nodes
	};
}
function ar(e, t) {
	let n = new j(t), r = Array.isArray(e) ? e.slice() : [];
	return Ge(r, n), {
		value: r,
		seed: n.seed
	};
}
function or(e, t, n) {
	let r = new j(t), i = Array.isArray(e) ? e : [];
	if (!i.length) return {
		value: null,
		index: -1,
		seed: r.seed
	};
	let a;
	return a = Array.isArray(n) ? Ke(i.map((e, t) => N(n[t], 0)), r) : typeof n == "string" ? Ke(i.map((e) => N(e?.[n], 0)), r) : r.int(i.length), {
		value: a >= 0 ? i[a] : null,
		index: a,
		seed: r.seed
	};
}
function sr(e, t, n) {
	let r = new j(n), i = Array.isArray(e) ? e.slice() : [];
	return i.length || (i = Ge(Array.isArray(t) ? t.slice() : [], r)), {
		value: i.length ? i.shift() : null,
		bag: i,
		seed: r.seed
	};
}
function cr(e, t) {
	let n = new j(t);
	return {
		...qe(String(e ?? ""), n),
		seed: n.seed
	};
}
var lr = (e, t) => P(e, t);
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
	t("gridGet", Cn), t("gridSet", wn), t("gridFind", Tn), t("gridFlood", En), t("gridFill", Dn), t("gridRegions", On), t("gridPath", kn), t("gridDistance", An), t("gridNext", jn), t("gridReach", Mn), t("gridLine", Nn), t("gridSight", Pn), t("gridFov", Fn), t("gridMatches", In), t("gridFall", Ln), t("gridLife", Rn), t("gridContours", zn), t("overwrite", ur), t("genMaze", Vn), t("genCave", Hn), t("genDungeon", Un), t("genPoisson", Wn), t("genNoise", Kn), t("noise", Gn), t("genWfc", qn), t("genVoronoi", Jn), t("delaunay", Xn), t("mst", Zn), t("boardWinner", tr), t("boardMoves", nr), t("boardPlay", rr), t("boardBest", ir), t("shuffled", ar), t("pick", or), t("bag", sr), t("roll", cr), t("lerp", (e, t, n) => yt(N(e, 0), N(t, 0), N(n, 0))), t("remap", (e, t, n, r, i, a) => bt(N(e, 0), N(t, 0), N(n, 1), N(r, 0), N(i, 1), !!a)), t("ease", (e, t) => vt(String(e ?? "linear"), N(t, 0))), t("approach", (e, t, n) => xt(N(e, 0), N(t, 0), N(n, 0))), t("angleDelta", (e, t) => St(N(e, 0), N(t, 0))), t("angleLerp", (e, t, n) => Ct(N(e, 0), N(t, 0), N(n, 0))), t("damp", (e, t, n, r, i, a) => wt(N(e, 0), N(t, 0), N(n, 0), N(r, .2), N(i, 1 / 60), N(a, Infinity)));
	let n = Math.PI / 180, r = (e) => Number.isFinite(e) ? Math.round(e * 1e6) / 1e6 + 0 : e;
	t("sin", (e) => r(Math.sin(N(e, 0) * n))), t("cos", (e) => r(Math.cos(N(e, 0) * n))), t("tan", (e) => r(Math.tan(N(e, 0) * n))), t("asin", (e) => r(Math.asin(Math.max(-1, Math.min(1, N(e, 0)))) / n)), t("acos", (e) => r(Math.acos(Math.max(-1, Math.min(1, N(e, 0)))) / n)), t("atan2", (e, t) => r(Math.atan2(N(e, 0), N(t, 0)) / n)), t("polar", (e, t, i, a) => {
		let o = N(e, 0), s = N(t, 0) * n;
		return [r(N(i, 0) + o * Math.cos(s)), r(N(a, 0) + o * Math.sin(s))];
	}), t("fsm", ge), t("hexDistance", (e, t) => rt(lr(e, "$hexDistance"), lr(t, "$hexDistance"))), t("hexNeighbors", (e) => it(lr(e, "$hexNeighbors"))), t("hexRing", (e, t) => ot(lr(e, "$hexRing"), N(t, 1))), t("hexRange", (e, t) => st(lr(e, "$hexRange"), N(t, 1))), t("hexLine", (e, t) => ct(lr(e, "$hexLine"), lr(t, "$hexLine"))), t("hexToPixel", (e, t, n) => lt(lr(e, "$hexToPixel"), N(t, 1), n === "flat" ? "flat" : "pointy").map(xn)), t("hexFromPixel", (e, t, n) => {
		let r = Array.isArray(e) ? e : [0, 0];
		return ut([N(r[0], 0), N(r[1], 0)], N(t, 1), n === "flat" ? "flat" : "pointy");
	}), t("graphPath", $e), t("graphReach", (e, t, n) => et(e, t, N(n, Infinity))), t("topoSort", tt);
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
function I(e, t, n, r) {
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
}), L = class extends o {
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
		this.unwatchWrites?.(), this.unwatchWrites = null, this.saveTimer && (clearTimeout(this.saveTimer), this.saveTimer = null, this.save()), this.id && fe(this.id), super.disconnectedCallback();
	}
	updated(e) {
		if (e.has("id") || e.has("reducer") || e.has("initial") || e.has("dataProvider")) {
			let t = e.get("id");
			typeof t == "string" && t && t !== this.id && fe(t), this.bootstrap();
		}
	}
	dpId() {
		return (this.dataProvider || this.id || "").trim();
	}
	bootstrap() {
		if (!this.id) return;
		this.compileReducer(), this.state = Mr(this.restore() ?? this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish(), this.watchExternalWrites(), de({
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
		O(this.id, e);
	}
	render() {
		return c``;
	}
};
I([f({ type: String })], L.prototype, "id", void 0), I([f({ type: String })], L.prototype, "dataProvider", void 0), I([f({ type: Object })], L.prototype, "initial", void 0), I([f({ type: String })], L.prototype, "reducer", void 0), I([f({
	type: Number,
	attribute: "max-state-bytes"
})], L.prototype, "maxStateBytes", void 0), I([f({
	type: Number,
	attribute: "budget-ms"
})], L.prototype, "budgetMs", void 0), I([f({ type: Number })], L.prototype, "history", void 0), I([f({ type: String })], L.prototype, "persist", void 0), I([f({
	type: String,
	attribute: "history-skip"
})], L.prototype, "historySkip", void 0), I([f({ type: String })], L.prototype, "latest", void 0), I([f({ type: String })], L.prototype, "pending", void 0), I([f({
	type: String,
	attribute: "boot-action"
})], L.prototype, "bootAction", void 0), L = I([d(Cr)], L);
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
	return delete n.lastError, S() === x.Off ? Mr(n) : JSON.parse(JSON.stringify(n));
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
		let i = ce(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var R = class extends o {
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
			t && this.unsubs.push(E(t, (t) => {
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
I([f({ type: String })], R.prototype, "target", void 0), I([f({ type: Object })], R.prototype, "keymap", void 0), I([f({ type: String })], R.prototype, "scope", void 0), I([f({ type: Object })], R.prototype, "repeat", void 0), I([f({ type: Boolean })], R.prototype, "keyup", void 0), I([f({
	type: Boolean,
	attribute: "dispatch-event"
})], R.prototype, "dispatchEventFlag", void 0), I([f({ type: Boolean })], R.prototype, "disabled", void 0), I([f({ type: String })], R.prototype, "control", void 0), I([f({ type: String })], R.prototype, "params", void 0), I([f({
	type: String,
	attribute: "out-data-provider"
})], R.prototype, "outDataProvider", void 0), R = I([d(Fr)], R);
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
		let e = typeof t.deadzone == "boolean" ? void 0 : le(t.deadzone, 0, .95);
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
}, z = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.keymap = {
			"dpad-left": "left",
			"dpad-right": "right",
			"dpad-up": "rotate",
			"dpad-down": "soft-drop",
			a: "rotate",
			b: "drop",
			start: "pause"
		}, this.deadzone = .25, this.repeat = {}, this.dataProvider = "", this.outDataProvider = "", this.params = "", this.dispatchEventFlag = !1, this.control = "", this.connected = !1, this.raf = 0, this.prev = /* @__PURE__ */ new Map(), this.heldTimers = /* @__PURE__ */ new Map(), this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.published = "", this.unlistenControl = null, this.rumbleTrigger = new D(), this.stopTrigger = new D(), this.rumbleError = null, this.rumbles = new qr(() => this.publishStatus()), this.onConnect = () => this.scan(), this.onDisconnect = () => this.scan();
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
		e && (this.unlistenParams = E(e, (e) => {
			let { settings: t, invalid: n } = Yr(e);
			this.live = t, this.liveInvalid = n, this.publishStatus();
		}));
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, this.rumbleTrigger.reset(), this.stopTrigger.reset();
		let e = this.control.trim();
		e && (this.unlistenControl = E(e, (e) => {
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
I([f({ type: String })], z.prototype, "target", void 0), I([f({ type: Object })], z.prototype, "keymap", void 0), I([f({ type: Number })], z.prototype, "deadzone", void 0), I([f({ type: Object })], z.prototype, "repeat", void 0), I([f({ type: String })], z.prototype, "dataProvider", void 0), I([f({
	type: String,
	attribute: "out-data-provider"
})], z.prototype, "outDataProvider", void 0), I([f({ type: String })], z.prototype, "params", void 0), I([f({
	type: Boolean,
	attribute: "dispatch-event"
})], z.prototype, "dispatchEventFlag", void 0), I([f({ type: String })], z.prototype, "control", void 0), I([m()], z.prototype, "connected", void 0), z = I([d(Jr)], z);
var B = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t, Zr = (e) => Math.min(1, Math.max(0, e));
function Qr(e, t, n, r) {
	return {
		x: B(e),
		y: B(t),
		nx: B(n ? Zr(e / n) : 0, 4),
		ny: B(r ? Zr(t / r) : 0, 4)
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
				let t = this.base.scale * (e.d / this.base.d), n = this.base.rotation + ti(e.a - this.base.a), a = t / this.scale, o = n - this.rotation;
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
		}); this.samples.length > 2 && e.t - this.samples[0].t > $r;) this.samples.shift();
	}
	dragPayload(e, t, n) {
		let r = this.velocity(), i = {
			...Qr(e, t, n.width, n.height),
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
		n && (this.sample(n), (this.dragInfo.x !== B(n.x) || this.dragInfo.y !== B(n.y)) && (this.pendingDrag = this.dragPayload(n.x, n.y, e))), this.pendingDrag && r.push({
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
				let n = Math.abs(i) > Math.abs(a) ? i > 0 ? "swipe-right" : "swipe-left" : a > 0 ? "swipe-down" : "swipe-up", o = Qr(this.start.x, this.start.y, t.width, t.height);
				r.push({
					type: n,
					payload: {
						...o,
						dx: B(i),
						dy: B(a),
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
function ri(e) {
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
		let s = typeof o == "boolean" ? void 0 : le(o, i, a);
		s === void 0 ? r.push(e) : n[e] = s;
	}
	for (let e of si) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = ce(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var V = class extends o {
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
		e && (this.unlistenParams = E(e, (e) => {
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
I([f({ type: String })], V.prototype, "target", void 0), I([f({
	type: Number,
	attribute: "swipe-threshold"
})], V.prototype, "swipeThreshold", void 0), I([f({
	type: Number,
	attribute: "long-press-ms"
})], V.prototype, "longPressMs", void 0), I([f({
	type: Number,
	attribute: "double-tap-ms"
})], V.prototype, "doubleTapMs", void 0), I([f({ type: Boolean })], V.prototype, "drag", void 0), I([f({ type: Boolean })], V.prototype, "pan", void 0), I([f({ type: Boolean })], V.prototype, "pinch", void 0), I([f({ type: Boolean })], V.prototype, "wheel", void 0), I([f({ type: Boolean })], V.prototype, "press", void 0), I([f({
	type: Boolean,
	attribute: "drag-events"
})], V.prototype, "dragEvents", void 0), I([f({ type: Number })], V.prototype, "rate", void 0), I([f({
	type: String,
	reflect: !0,
	attribute: "scroll"
})], V.prototype, "scrollAxis", void 0), I([f({ type: Boolean })], V.prototype, "passthrough", void 0), I([f({
	type: String,
	attribute: "state-provider"
})], V.prototype, "stateProvider", void 0), I([f({
	type: Boolean,
	attribute: "dispatch-event"
})], V.prototype, "dispatchEventFlag", void 0), I([f({ type: String })], V.prototype, "params", void 0), V = I([d(ai)], V);
// src/shared/dp-path.ts
function fi(e) {
	return e.includes(".") ? _(e) : w.get(e);
}
// src/addons/interactive/action.ts
var pi = "sonic-action", H = class extends o {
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
			t = JSON.parse(JSON.stringify(fi(e).get() ?? null));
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
I([f({ type: String })], H.prototype, "target", void 0), I([f({ type: String })], H.prototype, "type", void 0), I([f({ type: Object })], H.prototype, "payload", void 0), I([f({
	type: String,
	attribute: "payload-from"
})], H.prototype, "payloadFrom", void 0), I([f({
	type: String,
	attribute: "hold-repeat"
})], H.prototype, "holdRepeat", void 0), I([f({ type: String })], H.prototype, "trigger", void 0), I([f({
	type: Boolean,
	attribute: "dispatch-event"
})], H.prototype, "dispatchEventFlag", void 0), H = I([d(pi)], H);
// src/addons/interactive/ticker.ts
var mi = "sonic-ticker", hi = 3e4, U = class extends o {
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
					t < r || (t = this.since ? Math.max(0, r - hi) : 0, this.emit(1e3));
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
I([f({ type: String })], U.prototype, "target", void 0), I([f({ type: Number })], U.prototype, "interval", void 0), I([f({
	type: String,
	attribute: "interval-key"
})], U.prototype, "intervalKey", void 0), I([f({
	type: String,
	attribute: "running-key"
})], U.prototype, "runningKey", void 0), I([f({ type: String })], U.prototype, "mode", void 0), I([f({ type: Boolean })], U.prototype, "background", void 0), I([f({ type: Boolean })], U.prototype, "patient", void 0), I([f({ type: String })], U.prototype, "since", void 0), I([f({
	type: Boolean,
	attribute: "dispatch-event"
})], U.prototype, "dispatchEventFlag", void 0), U = I([d(mi)], U);
// src/addons/interactive/trigger-core.ts
function gi(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = e;
	for (let e of n.split(".")) {
		if (typeof r != "object" || !r || e === "__proto__" || e === "constructor" || e === "prototype") return;
		r = r[e];
	}
	return r;
}
function _i(e) {
	return typeof e == "string" ? e !== "" && e !== "false" && e !== "0" : !!e;
}
function vi(e, t) {
	let n = (e) => Number(e), r = [];
	t.equals !== "" && r.push(String(e) === t.equals), t.not !== "" && r.push(e != null && String(e) !== t.not);
	let i = (t, r) => {
		let i = typeof e == "number" ? e : e == null || e === "" ? NaN : Number(e);
		return Number.isFinite(i) && Number.isFinite(n(t)) && r(i, n(t));
	};
	return t.gt !== "" && r.push(i(t.gt, (e, t) => e > t)), t.gte !== "" && r.push(i(t.gte, (e, t) => e >= t)), t.lt !== "" && r.push(i(t.lt, (e, t) => e < t)), t.lte !== "" && r.push(i(t.lte, (e, t) => e <= t)), (t.truthy || r.length === 0) && r.push(_i(e)), r.every(Boolean);
}
var yi = class {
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
}, bi = (e) => e < 0 ? 0 : e > 1 ? 1 : e, xi = .5, Si = .02, Ci = class {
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
			vel: bi(Math.abs(this.speed) / e),
			peak: t,
			peakVel: bi(t / e),
			moving: Math.abs(this.speed) > Si * e
		};
	}
	update(e, t) {
		this.lastValues = t;
		let n = this.prev ? (e - this.prevT) / 1e3 : 0;
		if (!this.prev || this.prev.length !== t.length || n <= 0 || n > xi) return this.prev = t, this.prevT = e, this.lastT = e, this.speed = 0, this.accel = 0, this.peaks = [], this.output();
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
function wi(e, t, n, r) {
	let i = Math.round(Math.min(t, n)), a = Math.round(Math.max(t, n)), o = i + bi(Number.isFinite(e) ? e : 0) * (a - i), s = Math.round(o);
	if (!r || r.length === 0) return Math.max(i, Math.min(a, s));
	let c = new Set(r.map((e) => (Math.round(e) % 12 + 12) % 12)), l = Math.max(i, Math.min(a, s)), u = Infinity;
	for (let e = i; e <= a; e++) {
		if (!c.has((e - i) % 12)) continue;
		let t = Math.abs(e - o);
		t < u && (u = t, l = e);
	}
	return l;
}
function Ti(e) {
	let t = e.split(",").map((e) => Number(e.trim()));
	if (t.length === 2 && t.every((e) => Number.isFinite(e) && e >= 0 && e <= 127)) return [t[0], t[1]];
}
function Ei(e) {
	let t = e.trim();
	if (!t) return;
	let n = t.split(",").map((e) => Number(e.trim()));
	return n.every((e) => Number.isFinite(e)) ? n : void 0;
}
// src/addons/interactive/trigger.ts
var Di = "sonic-trigger", Oi = 100, ki = 2e3, Ai = [
	"equals",
	"not",
	"gt",
	"gte",
	"lt",
	"lte"
], ji = [
	"gt",
	"gte",
	"lt",
	"lte"
], Mi = 36e5;
function Ni(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of Ai) {
		if (!(e in t)) continue;
		let i = t[e];
		i === null || i === "" ? n[e] = "" : typeof i == "string" || typeof i == "number" && Number.isFinite(i) || typeof i == "boolean" ? n[e] = String(i) : r.push(e);
	}
	let i = ce(t.truthy);
	i !== void 0 && (n.truthy = i);
	let a = le(t.holdMs, 0, Mi);
	a !== void 0 && (n.holdMs = a);
	let o = le(t.cooldownMs, 0, Mi);
	o !== void 0 && (n.cooldownMs = o), t.mode === "edge" || t.mode === "repeat" ? n.mode = t.mode : t.mode !== void 0 && t.mode !== null && t.mode !== "" && r.push("mode");
	let s = ce(t.disabled);
	return s !== void 0 && (n.disabled = s), {
		settings: n,
		invalid: r
	};
}
var W = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.key = "", this.equals = "", this.not = "", this.gt = "", this.gte = "", this.lt = "", this.lte = "", this.truthy = !1, this.holdMs = 0, this.cooldownMs = 1e3, this.mode = "edge", this.target = "", this.type = "trigger", this.endType = "", this.payload = "", this.disabled = !1, this.emit = "", this.emitProvider = "", this.emitTrigger = "", this.note = "60", this.noteKey = "", this.noteRange = "48,72", this.scale = "", this.velSource = "", this.velKey = "vel", this.velMin = .3, this.durS = .25, this.ch = 0, this.stateProvider = "", this.outDataProvider = "", this.params = "", this.machine = new yi({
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
		super.connectedCallback(), this.listen(), this.listenVelocity(), this.listenParams(), this.initEmit(), this.timer = window.setInterval(() => this.evaluate(), Oi);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenVel?.(), this.unlistenVel = null, this.unlistenParams?.(), this.unlistenParams = null, this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]), this.held = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen(), e.has("velSource") && this.listenVelocity(), e.has("emitTrigger") && this.initEmit(), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("disabled") && this.settings().disabled && this.suspend(), (e.has("stateProvider") || e.has("outDataProvider")) && (this.published = "", this.publish(gi(this.data, this.key)));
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
		e && (this.unlistenParams = E(e, (e) => {
			let t = this.settings().disabled, { settings: n, invalid: r } = Ni(e);
			this.live = n, this.liveInvalid = r, !t && this.settings().disabled && this.suspend(), this.evaluate();
		}));
	}
	configError(e) {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		for (let t of ji) if (e[t] !== "" && !Number.isFinite(Number(e[t]))) return `${t} : nombre attendu (reçu "${e[t]}")`;
		if (this.mode !== "edge" && this.mode !== "repeat" && this.live.mode === void 0) return `mode inconnu : "${String(this.mode)}" (edge | repeat)`;
		let t = this.payload.trim();
		if (t) {
			if (t.length > ki) return `payload trop long (> ${ki} caractères) : ignoré`;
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
		e && (this.unlisten = E(e, (e) => {
			this.data = e, this.evaluate();
		}));
	}
	listenVelocity() {
		this.unlistenVel?.(), this.unlistenVel = null, this.velData = void 0;
		let e = this.velSource.trim();
		e && (this.unlistenVel = E(e, (e) => {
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
		let t = gi(this.velSource.trim() === this.source.trim() ? this.data : this.velData, this.velKey.trim() || "vel"), n = typeof t == "number" ? t : Number(t), r = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
		return Math.round((e + (1 - e) * r) * 1e3) / 1e3;
	}
	pickNote(e) {
		let t = this.noteKey.trim();
		if (!t) {
			let e = Number(this.note);
			return Number.isFinite(e) && String(this.note).trim() !== "" ? Math.round(e) : this.note.trim() || 60;
		}
		let n = gi(e, t), r = typeof n == "number" ? n : Number(n), [i, a] = Ti(this.noteRange) ?? [48, 72];
		return wi(r, i, a, Ei(this.scale));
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
		let n = gi(this.data, this.key), r = !t.disabled && vi(n, t), i = this.machine.step(e, r), a = this.target.trim();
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
		if (n && n.length <= ki) try {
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
			value: gi(this.data, this.key) ?? null,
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
I([f({ type: String })], W.prototype, "source", void 0), I([f({ type: String })], W.prototype, "key", void 0), I([f({ type: String })], W.prototype, "equals", void 0), I([f({ type: String })], W.prototype, "not", void 0), I([f({ type: String })], W.prototype, "gt", void 0), I([f({ type: String })], W.prototype, "gte", void 0), I([f({ type: String })], W.prototype, "lt", void 0), I([f({ type: String })], W.prototype, "lte", void 0), I([f({ type: Boolean })], W.prototype, "truthy", void 0), I([f({
	type: Number,
	attribute: "hold-ms"
})], W.prototype, "holdMs", void 0), I([f({
	type: Number,
	attribute: "cooldown-ms"
})], W.prototype, "cooldownMs", void 0), I([f({ type: String })], W.prototype, "mode", void 0), I([f({ type: String })], W.prototype, "target", void 0), I([f({ type: String })], W.prototype, "type", void 0), I([f({
	type: String,
	attribute: "end-type"
})], W.prototype, "endType", void 0), I([f({ type: String })], W.prototype, "payload", void 0), I([f({ type: Boolean })], W.prototype, "disabled", void 0), I([f({ type: String })], W.prototype, "emit", void 0), I([f({
	type: String,
	attribute: "emit-provider"
})], W.prototype, "emitProvider", void 0), I([f({
	type: String,
	attribute: "emit-trigger"
})], W.prototype, "emitTrigger", void 0), I([f({ type: String })], W.prototype, "note", void 0), I([f({
	type: String,
	attribute: "note-key"
})], W.prototype, "noteKey", void 0), I([f({
	type: String,
	attribute: "note-range"
})], W.prototype, "noteRange", void 0), I([f({ type: String })], W.prototype, "scale", void 0), I([f({
	type: String,
	attribute: "vel-source"
})], W.prototype, "velSource", void 0), I([f({
	type: String,
	attribute: "vel-key"
})], W.prototype, "velKey", void 0), I([f({
	type: Number,
	attribute: "vel-min"
})], W.prototype, "velMin", void 0), I([f({
	type: Number,
	attribute: "dur-s"
})], W.prototype, "durS", void 0), I([f({ type: Number })], W.prototype, "ch", void 0), I([f({
	type: String,
	attribute: "state-provider"
})], W.prototype, "stateProvider", void 0), I([f({
	type: String,
	attribute: "out-data-provider"
})], W.prototype, "outDataProvider", void 0), I([f({ type: String })], W.prototype, "params", void 0), W = I([d(Di)], W);
// src/addons/interactive/motion.ts
var Pi = "sonic-motion", Fi = 50, Ii = 6e4, Li = [
	"smoothMs",
	"speedMax",
	"idleMs",
	"peakMs"
];
function Ri(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of Li) {
		let i = t[e];
		if (i == null || i === "") continue;
		let a = e === "speedMax" ? le(i, .001, 1e6) : le(i, 0, Ii);
		a === void 0 || typeof i == "boolean" || typeof i == "object" ? r.push(e) : n[e] = a;
	}
	return {
		settings: n,
		invalid: r
	};
}
var zi = {
	value: 0,
	values: [],
	speed: 0,
	accel: 0,
	vel: 0,
	peak: 0,
	peakVel: 0,
	moving: !1
}, G = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.keys = "", this.smoothMs = 60, this.speedMax = 2, this.idleMs = 120, this.peakMs = 150, this.outDataProvider = "", this.params = "", this.tracker = new Ci({
			smoothMs: 60,
			speedMax: 2,
			idleMs: 120,
			peakMs: 150
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.last = zi, this.live = {}, this.liveInvalid = [], this.unlistenParams = null;
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenParams(), this.publish(this.last), this.timer = window.setInterval(() => this.idle(), Fi);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenParams?.(), this.unlistenParams = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("keys")) && (this.tracker.reset(), this.last = zi, this.listen(), this.publish(this.last)), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("outDataProvider") && (this.published = "", this.publish(this.last));
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = E(e, (e) => {
			let { settings: t, invalid: n } = Ri(e);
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
		e && (this.unlisten = E(e, (e) => {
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
			let t = gi(this.data, e), r = typeof t == "number" ? t : t == null || t === "" ? NaN : Number(t);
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
I([f({ type: String })], G.prototype, "source", void 0), I([f({ type: String })], G.prototype, "keys", void 0), I([f({
	type: Number,
	attribute: "smooth-ms"
})], G.prototype, "smoothMs", void 0), I([f({
	type: Number,
	attribute: "speed-max"
})], G.prototype, "speedMax", void 0), I([f({
	type: Number,
	attribute: "idle-ms"
})], G.prototype, "idleMs", void 0), I([f({
	type: Number,
	attribute: "peak-ms"
})], G.prototype, "peakMs", void 0), I([f({
	type: String,
	attribute: "out-data-provider"
})], G.prototype, "outDataProvider", void 0), I([f({ type: String })], G.prototype, "params", void 0), G = I([d(Pi)], G);
// src/addons/interactive/matrix.ts
var Bi = "sonic-matrix";
function Vi(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function Hi(e, t) {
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
function Ui(e) {
	let t = (e ?? "").trim();
	if (!t) return;
	let n = Number(t);
	return Number.isFinite(n) ? n : t;
}
var K = class extends ee(o) {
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
		let e = this.props, t = e ? Vi(e, this.key) : void 0;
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
		let e = this.props, t = e ? Vi(e, this.ghostKey) : void 0;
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
			let e = this.props, t = e ? Vi(e, this.labelKey) : void 0;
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
		}, o = Ui(this.paintValue);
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
		let n = this.readGrid()[0]?.length ?? 0, r = t.last ? Hi(t.last, e) : [e];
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
I([f({ type: String })], K.prototype, "key", void 0), I([f({ type: Number })], K.prototype, "cols", void 0), I([f({ type: Object })], K.prototype, "palette", void 0), I([f({ type: String })], K.prototype, "cell", void 0), I([f({ type: Number })], K.prototype, "gap", void 0), I([f({ type: Number })], K.prototype, "radius", void 0), I([f({
	type: String,
	attribute: "ghost-key"
})], K.prototype, "ghostKey", void 0), I([f({
	type: String,
	attribute: "label-key"
})], K.prototype, "labelKey", void 0), I([f({ type: String })], K.prototype, "target", void 0), I([f({
	type: String,
	reflect: !0
})], K.prototype, "emit", void 0), I([f({
	type: Boolean,
	reflect: !0
})], K.prototype, "paint", void 0), I([f({
	type: String,
	attribute: "paint-value"
})], K.prototype, "paintValue", void 0), I([f({
	type: Boolean,
	attribute: "dispatch-event"
})], K.prototype, "dispatchEventFlag", void 0), I([p("canvas")], K.prototype, "canvas", void 0), K = I([d(Bi)], K);
// src/addons/interactive/notify.ts
var Wi = "sonic-notify", Gi = [
	"success",
	"error",
	"warning",
	"info"
];
function Ki(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function qi(e, t = {}) {
	if (e == null || e === !1 || e === "") return [];
	if (Array.isArray(e)) return e.flatMap((e) => qi(e, t));
	if (typeof e == "string" || typeof e == "number") return [{
		...t,
		text: String(e).slice(0, 500)
	}];
	if (typeof e != "object") return [];
	let n = e, r = n.text ?? n.message ?? n.content ?? n.error;
	if (typeof r != "string" || !r.trim()) return [];
	let i = typeof n.status == "string" && Gi.includes(n.status) ? n.status : t.status;
	return [{
		text: r.slice(0, 500),
		label: typeof n.label == "string" ? n.label.slice(0, 120) : t.label,
		status: i,
		preserve: typeof n.preserve == "boolean" ? n.preserve : t.preserve
	}];
}
var Ji = class extends o {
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
		e && (this.off = E(e, (e) => this.onValue(e)), queueMicrotask(() => {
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
		let n = qi(e).length === 0;
		if (t === this.last || (this.last = n ? null : t, !this.primed || n)) return;
		let r = {
			status: Gi.includes(this.status) ? this.status : void 0,
			label: this.label || void 0,
			preserve: this.preserve || void 0
		};
		for (let t of qi(e, r)) te.add({
			text: Ki(t.text),
			...t.label ? { label: Ki(t.label) } : {},
			...t.status ? { status: t.status } : {},
			...t.preserve ? { preserve: !0 } : {}
		});
	}
};
I([f({ type: String })], Ji.prototype, "watch", void 0), I([f({ type: String })], Ji.prototype, "status", void 0), I([f({ type: String })], Ji.prototype, "label", void 0), I([f({ type: Boolean })], Ji.prototype, "preserve", void 0), I([f({ type: Boolean })], Ji.prototype, "initial", void 0), Ji = I([d(Wi)], Ji);
// src/addons/interactive/css-vars.ts
var Yi = "sonic-css-vars", Xi = /^--sc-[a-z0-9-]{1,40}$/, Zi = "var\\(--sc-[a-z0-9-]{1,40}\\)", Qi = "#[0-9a-f]{3,8}", $i = RegExp(`^(${Qi}|rgba?\\(\\s*[0-9.,%\\s/]{3,40}\\)|hsla?\\(\\s*[0-9a-z.,%\\s/]{3,40}\\)|[a-z]{3,24}|${Zi}|color-mix\\(in srgb,\\s*(${Zi}|${Qi})\\s+[0-9]{1,3}%,\\s*(${Zi}|${Qi}|transparent)\\s*\\))$`, "i"), ea = /^--sc-([a-z]{1,12}-)?rounded(-[a-z0-9]{1,8})?$/, ta = RegExp(`^(0|[0-9]{1,3}(\\.[0-9]{1,3})?(px|rem|em|%)|${Zi})$`);
function na(e, t) {
	return e === "color-scheme" ? t === "light" || t === "dark" || t === "light dark" : Xi.test(e) ? typeof t == "number" ? Number.isFinite(t) : typeof t != "string" || t.length > 120 ? !1 : ea.test(e) ? ta.test(t.trim()) : $i.test(t.trim()) : !1;
}
var ra = class extends o {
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
			this.off = E(e, (e) => this.apply(e));
			try {
				this.apply(T(_(e).get?.()));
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
			for (let [r, i] of Object.entries(e)) if (na(r, i)) {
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
I([f({ type: String })], ra.prototype, "source", void 0), I([f({ type: Boolean })], ra.prototype, "global", void 0), ra = I([d(Yi)], ra);
// src/addons/interactive/slider.ts
var q = class extends o {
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
		n === this.path && this.stop || (this.stop?.(), this.stop = null, this.path = n, n && (this.stop = E(n, (e) => {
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
I([f({ type: String })], q.prototype, "formDataProvider", void 0), I([f({ type: String })], q.prototype, "name", void 0), I([f({ type: String })], q.prototype, "label", void 0), I([f({ type: String })], q.prototype, "unit", void 0), I([f({ type: Number })], q.prototype, "min", void 0), I([f({ type: Number })], q.prototype, "max", void 0), I([f({ type: Number })], q.prototype, "step", void 0), I([f({ type: Number })], q.prototype, "decimals", void 0), I([f({
	type: Boolean,
	reflect: !0
})], q.prototype, "disabled", void 0), I([f({
	type: Boolean,
	attribute: "no-grouping"
})], q.prototype, "noGrouping", void 0), I([f({ type: Number })], q.prototype, "value", void 0), I([f({
	type: Number,
	attribute: "display-factor"
})], q.prototype, "displayFactor", void 0), I([f({
	type: Number,
	attribute: "display-offset"
})], q.prototype, "displayOffset", void 0), I([m()], q.prototype, "current", void 0), q = I([d("sonic-slider")], q);
// src/addons/interactive/drag-core.ts
function ia(e, t, n) {
	return e * e + t * t > n * n;
}
function aa(e, t, n, r) {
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
function oa(e, t) {
	return e ? t && e.id === t ? "origin" : e.disabled ? "blocked" : "valid" : "none";
}
function sa(e, t, n) {
	return e === "valid" ? t ? `→ ${t}` : "→ Déposer ici" : e === "blocked" ? n.blocked : e === "origin" ? n.origin : n.hint;
}
// src/addons/interactive/drag.ts
var ca = /* @__PURE__ */ new Set(), la = class extends o {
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
		super.connectedCallback(), ca.add(this);
	}
	disconnectedCallback() {
		ca.delete(this), this.look("idle"), super.disconnectedCallback();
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
I([f({
	type: String,
	attribute: "drop-id"
})], la.prototype, "dropId", void 0), I([f({ type: String })], la.prototype, "group", void 0), I([f({ type: String })], la.prototype, "label", void 0), I([f({ type: Boolean })], la.prototype, "disabled", void 0), I([f({
	type: String,
	attribute: "disabled-label"
})], la.prototype, "disabledLabel", void 0), la = I([d("sonic-drop")], la);
function ua(e) {
	let t = e;
	for (; t;) {
		if (t instanceof HTMLElement && t.tagName === "SONIC-THEME") return t;
		t = t.parentElement ?? null ?? t.getRootNode().host ?? null;
	}
	return document.body;
}
function da(e) {
	let t = e.parentElement;
	for (; t;) {
		let e = getComputedStyle(t);
		if (/(auto|scroll)/.test(e.overflowX) && t.scrollWidth > t.clientWidth || /(auto|scroll)/.test(e.overflowY) && t.scrollHeight > t.clientHeight) return t;
		t = t.parentElement;
	}
	return null;
}
var fa = 48, J = class extends o {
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
			this.active ? (e.preventDefault(), this.follow()) : this.touch ? ia(t, n, 8) && this.reset() : ia(t, n, 5) && this.activate();
		}, this.onUp = (e) => {
			e.pointerId === this.pointerId && this.finish(this.active && this.state === "valid");
		}, this.onCancel = (e) => {
			e.pointerId === this.pointerId && (this.active ? this.finish(!1) : this.reset());
		}, this.onKey = (e) => {
			e.key === "Escape" && this.active && (e.preventDefault(), this.finish(!1));
		}, this.tick = () => {
			if (!this.active) return;
			let e = this.y < fa ? -12 : this.y > innerHeight - fa ? 12 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller, n = e !== 0;
			if (t) {
				let e = t.getBoundingClientRect(), r = this.x < e.left + fa ? -14 : this.x > e.right - fa ? 14 : 0, i = this.y < e.top + fa ? -12 : this.y > e.bottom - fa ? 12 : 0;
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
		this.grabDX = this.startX - e.left, this.grabDY = this.startY - e.top, this.scroller = da(this), this.sourceStyle = this.getAttribute("style"), this.setAttribute("style", `${this.sourceStyle ? this.sourceStyle + ";" : ""}opacity:.38;outline:1.5px dashed color-mix(in srgb, var(--sc-base-content, #000) 40%, transparent);outline-offset:-2px;`), this.buildGhost(e);
		for (let e of ca) e.group === this.group && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available");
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
		a.style.cssText = "margin-top:6px;font-size:12px;font-weight:500;display:inline-block;padding:2px 6px;border-radius:4px", r.append(i, a), ua(this).appendChild(r), this.ghost = r, this.badge = a;
	}
	follow() {
		if (!this.ghost || !this.badge) return;
		let e = this.reduced ? "" : " rotate(1.5deg) scale(1.02)";
		this.ghost.style.transform = `translate(${this.x - this.grabDX}px, ${this.y - this.grabDY}px)${e}`;
		let t = [...ca].filter((e) => e.group === this.group && e.isConnected), n = aa(t.map((e) => e.info()), this.x, this.y, this.group), r = n ? t.find((e) => e.dropId === n.id) ?? null : null, i = oa(n, this.origin);
		if (r !== this.zone || i !== this.state) {
			let e = this.zone;
			e && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available"), r && r.look(i === "valid" ? "valid" : i === "blocked" ? "blocked" : "origin"), this.zone = r, this.state = i;
			let t = (r?.disabledLabel || "").trim() || this.blockedLabel;
			this.badge.textContent = sa(i, r?.label ?? "", {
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
		for (let e of ca) e.look("idle");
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
I([f({
	type: String,
	attribute: "drag-id"
})], J.prototype, "dragId", void 0), I([f({ type: String })], J.prototype, "group", void 0), I([f({ type: String })], J.prototype, "label", void 0), I([f({ type: String })], J.prototype, "origin", void 0), I([f({
	type: Boolean,
	reflect: !0
})], J.prototype, "disabled", void 0), I([f({ type: String })], J.prototype, "target", void 0), I([f({ type: String })], J.prototype, "type", void 0), I([f({
	type: Number,
	attribute: "hold-delay"
})], J.prototype, "holdDelay", void 0), I([f({ type: String })], J.prototype, "hint", void 0), I([f({
	type: String,
	attribute: "origin-label"
})], J.prototype, "originLabel", void 0), I([f({
	type: String,
	attribute: "blocked-label"
})], J.prototype, "blockedLabel", void 0), J = I([d("sonic-drag")], J);
var pa = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl|oklch)a?\([\d\s.,%/deg+-]{3,60}\)|var\(--[\w-]{1,60}\))$/i;
function ma(e) {
	return typeof e == "string" && pa.test(e.trim()) ? e.trim() : "";
}
var ha = (e) => typeof e == "string" ? e.trim() : typeof e == "number" && Number.isFinite(e) ? String(e) : "";
function ga(e) {
	let t = Array.isArray(e) ? e : e && typeof e == "object" ? [e] : [], n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (r.length >= 400) break;
		let t = e && typeof e == "object" ? e : {}, i = ha(t.from), a = ha(t.to), o = JSON.stringify([i, a]);
		if (!i || !a || n.has(o)) continue;
		n.add(o);
		let s = ma(t.color);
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
function _a(e) {
	let t = e.indexOf(".");
	return t < 0 ? e : e.slice(0, t);
}
function va(e, t, n) {
	if (t === n) return !0;
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = _a(t.from);
		r.set(e, [...r.get(e) ?? [], _a(t.to)]);
	}
	let i = /* @__PURE__ */ new Set([n]), a = [n];
	for (; a.length;) for (let e of r.get(a.pop()) ?? []) {
		if (e === t) return !0;
		i.has(e) || (i.add(e), a.push(e));
	}
	return !1;
}
function ya(e) {
	let t = _a(e), n = Number(t), r = Number.isFinite(n) && t !== "" ? n : 0;
	if (!Number.isFinite(n)) for (let e of t) r = (r * 31 + e.charCodeAt(0)) % 9973;
	return `hsl(${Math.round(((r * 137.508 + 15) % 360 + 360) % 360)} 85% 62%)`;
}
var ba = {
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
}, xa = (e) => Math.round(e * 10) / 10;
function Sa(e, t, n = "", r = "") {
	let i = Math.hypot(t.x - e.x, t.y - e.y), a = (n, r) => {
		if (r) {
			let e = Math.min(140, 16 + i * .4);
			return {
				x: n.x + ba[r].x * e,
				y: n.y + ba[r].y * e
			};
		}
		let a = n === e ? t : e;
		return {
			x: n.x + (a.x - n.x) * .25,
			y: Math.max(e.y, t.y) + Math.min(90, 10 + i * .22)
		};
	}, o = a(e, n), s = a(t, r);
	return `M${xa(e.x)} ${xa(e.y)}C${xa(o.x)} ${xa(o.y)} ${xa(s.x)} ${xa(s.y)} ${xa(t.x)} ${xa(t.y)}`;
}
function Ca(e, t, n, r = 34) {
	let i = null, a = r;
	for (let r of e) {
		let e = Math.hypot(r.x - t, r.y - n);
		e <= a && (i = r, a = e);
	}
	return i;
}
// src/addons/interactive/cables.ts
var wa = /* @__PURE__ */ new Set(), Ta = /* @__PURE__ */ new Set();
function Ea(e) {
	for (let t of Ta) if (t.group === e.group) return t;
}
function Da(e, t) {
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
var Y = class extends o {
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
		super.connectedCallback(), wa.add(this), Ea(this)?.refresh();
	}
	disconnectedCallback() {
		wa.delete(this), Ea(this)?.lost(this), super.disconnectedCallback();
	}
	updated(e) {
		this.toggleAttribute("absent", !this.jackId), [
			"jackId",
			"group",
			"kind",
			"side",
			"color"
		].some((t) => e.has(t)) && Ea(this)?.refresh();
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
		(e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), Ea(this)?.unplugAll(this));
	}
	render() {
		let e = ma(this.tint) || ma(this.color) || ya(this.jackId);
		return c`<button
      type="button"
      style="--c:${e}"
      data-look=${this.look || l}
      aria-label=${`${this.kind === "out" ? "Sortie" : "Entrée"} ${this.label || this.jackId}`}
      aria-pressed=${this.look === "held" ? "true" : "false"}
      ?disabled=${!this.jackId}
      @pointerdown=${(e) => Ea(this)?.press(this, e)}
      @click=${() => Ea(this)?.tap(this)}
      @keydown=${(e) => this.onKey(e)}
    ><i part="socket"></i><slot></slot></button>`;
	}
};
I([f({
	type: String,
	attribute: "jack-id"
})], Y.prototype, "jackId", void 0), I([f({
	type: String,
	reflect: !0
})], Y.prototype, "kind", void 0), I([f({ type: String })], Y.prototype, "group", void 0), I([f({ type: String })], Y.prototype, "label", void 0), I([f({ type: String })], Y.prototype, "color", void 0), I([f({ type: String })], Y.prototype, "side", void 0), I([f({ type: Boolean })], Y.prototype, "multiple", void 0), I([f({ type: String })], Y.prototype, "signal", void 0), I([f({ type: Boolean })], Y.prototype, "disabled", void 0), I([f({
	type: String,
	attribute: "disabled-label"
})], Y.prototype, "disabledLabel", void 0), I([m()], Y.prototype, "look", void 0), I([m()], Y.prototype, "tint", void 0), Y = I([d("sonic-jack")], Y);
var Oa = 48, X = class extends o {
	constructor(...e) {
		super(...e), this.group = "", this.links = "", this.target = "", this.acyclic = !1, this.flow = !1, this.loopLabel = "Ça ferait une boucle", this.signalLabel = "Prises incompatibles", this.blockedLabel = "Impossible ici", this.wires = [], this.loose = null, this.notice = null, this.noticeTimer = 0, this.list = [], this.stop = null, this.resize = null, this.raf = 0, this.held = null, this.pressed = null, this.dragging = !1, this.x = 0, this.y = 0, this.aim = null, this.scroller = null, this.scrollRaf = 0, this.refresh = () => {
			!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
				this.raf = 0, this.draw();
			}));
		}, this.onMove = (e) => {
			let t = this.pressed;
			if (t && e.pointerId === t.id) {
				if (this.x = e.clientX, this.y = e.clientY, !this.dragging) {
					if (!ia(this.x - t.x, this.y - t.y, 5)) return;
					this.held = null, this.dragging = !0, this.hold(t.jack), this.scroller = da(this), document.documentElement.style.cursor = "grabbing", this.scrollRaf = requestAnimationFrame(this.autoScroll);
				}
				e.preventDefault(), this.seek();
			}
		}, this.autoScroll = () => {
			if (!this.dragging) return;
			let e = this.y < Oa ? -10 : this.y > innerHeight - Oa ? 10 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller;
			if (t) {
				let e = t.getBoundingClientRect();
				t.scrollBy(this.x < e.left + Oa ? -10 : this.x > e.right - Oa ? 10 : 0, this.y < e.top + Oa ? -10 : this.y > e.bottom - Oa ? 10 : 0);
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
		super.connectedCallback(), Ta.add(this), this.bind(), typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(this.refresh), this.resize.observe(this)), window.addEventListener("resize", this.refresh), window.addEventListener("scroll", this.refresh, {
			capture: !0,
			passive: !0
		});
	}
	disconnectedCallback() {
		this.release(), Ta.delete(this), this.stop?.(), this.stop = null, this.resize?.disconnect(), window.removeEventListener("resize", this.refresh), window.removeEventListener("scroll", this.refresh, !0), cancelAnimationFrame(this.raf), this.raf = 0, clearTimeout(this.noticeTimer), this.notice = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("links") && e.get("links") !== void 0 && this.bind(), e.has("group") && this.refresh();
	}
	bind() {
		this.stop?.(), this.stop = null;
		let e = this.links?.trim();
		e && (this.stop = E(e, (e) => {
			this.list = ga(e), this.refresh();
		}));
	}
	mine() {
		return [...wa].filter((e) => e.group === this.group && e.jackId);
	}
	colorOf(e, t) {
		return e.color || ma(t?.color) || ya(e.from);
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
				d: Sa(i(r.center()), i(s.center()), r.side, s.side),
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
			d: Sa(a(i), a(r), t.fixed.side, this.aim && !n ? this.aim.side : ""),
			color: o ? ma(o.color) || ya(o.jackId) : "var(--sc-primary, #2563eb)",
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
		return va(this.list.filter((e) => (e.from !== t.fixed.jackId || e.to !== t.moved) && (r.multiple || e.to !== r.jackId)), _a(n.jackId), _a(r.jackId)) ? this.loopLabel : "";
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
		let t = Ca(this.mine().filter((t) => t.kind === e.seek && t !== e.fixed).map((e) => ({
			jack: e,
			...e.center()
		})).filter((e) => Math.hypot(e.x - this.x, e.y - this.y) < 60 && Da(e.jack, e)), this.x, this.y)?.jack ?? null;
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
I([f({ type: String })], X.prototype, "group", void 0), I([f({ type: String })], X.prototype, "links", void 0), I([f({ type: String })], X.prototype, "target", void 0), I([f({ type: Boolean })], X.prototype, "acyclic", void 0), I([f({ type: Boolean })], X.prototype, "flow", void 0), I([f({
	type: String,
	attribute: "loop-label"
})], X.prototype, "loopLabel", void 0), I([f({
	type: String,
	attribute: "signal-label"
})], X.prototype, "signalLabel", void 0), I([f({
	type: String,
	attribute: "blocked-label"
})], X.prototype, "blockedLabel", void 0), I([m()], X.prototype, "wires", void 0), I([m()], X.prototype, "loose", void 0), I([m()], X.prototype, "notice", void 0), X = I([d("sonic-cables")], X);
// src/shared/concorde-compat.ts
var ka = Symbol.for("creative-stack.compat.if"), Aa = Symbol.for("creative-stack.compat.value"), ja = Symbol("sonicValueFormat"), Ma = Symbol.for("creative-stack.compat.props");
function Na(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function Pa(e, t) {
	let n = Na(e, t.key);
	return t.equals === "" ? t.not === "" ? t.gt === "" ? t.lt === "" ? !!n : Number(n) < Number(t.lt) : Number(n) > Number(t.gt) : String(n) !== t.not : String(n) === t.equals;
}
var Fa = [
	"dataprovider",
	"key",
	"equals",
	"not",
	"truthy",
	"gt",
	"lt"
], Ia = /* @__PURE__ */ new WeakMap();
function La(e) {
	return {
		key: e.getAttribute("key") ?? "",
		equals: e.getAttribute("equals") ?? "",
		not: e.getAttribute("not") ?? "",
		truthy: e.hasAttribute("truthy"),
		gt: e.getAttribute("gt") ?? "",
		lt: e.getAttribute("lt") ?? ""
	};
}
function Ra(e) {
	return e.getAttribute("dataProvider") || C.getAncestorAttributeValue(e, "dataProvider") || null;
}
function za(e) {
	let t = Ia.get(e);
	t || (t = {
		rule: null,
		publisher: null,
		update: () => {
			let t = Ia.get(e);
			t?.rule && t.publisher && t.last !== null && Pa(t.publisher.get(), t.rule) === t.last || e.requestUpdate();
		},
		observer: null,
		last: null
	}, Ia.set(e, t)), Ba(t), t.last = null;
	let n = La(e), r = n.key !== "" || n.truthy || n.equals !== "" || n.not !== "" || n.gt !== "" || n.lt !== "" ? Ra(e) : null;
	if (r) {
		let e = fi(r);
		t.rule = n, t.publisher = e, e.onAssign(t.update, !1), e.onInternalMutation(t.update);
	} else t.rule = null;
	!t.observer && typeof MutationObserver < "u" && (t.observer = new MutationObserver(() => {
		za(e), e.requestUpdate();
	}), t.observer.observe(e, {
		attributes: !0,
		attributeFilter: Fa
	}));
}
function Ba(e) {
	e.publisher &&= (e.publisher.offAssign(e.update), e.publisher.offInternalMutation(e.update), null);
}
function Va(e) {
	let t = Ia.get(e);
	t && (Ba(t), t.observer?.disconnect(), t.observer = null);
}
var Ha = /* @__PURE__ */ new WeakSet();
function Ua(e) {
	Ha.has(e) || (Ha.add(e), e.addController({
		hostConnected: () => za(e),
		hostDisconnected: () => Va(e)
	}));
}
function Wa(e) {
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, ka)) return;
	t[ka] = !0;
	let n = t.render;
	t.render = function() {
		Ua(this);
		let e = Ia.get(this);
		if (!e?.rule || !e.publisher) return n.call(this);
		let t = Pa(e.publisher.get(), e.rule);
		return e.last = t, t ? c`<slot></slot>` : l;
	};
}
function Ga(e, t) {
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
function Ka(e) {
	if (typeof e != "string") return !1;
	let t = e.trim().charAt(0);
	if (t !== "{" && t !== "[") return !1;
	try {
		return JSON.parse(e), !1;
	} catch {
		return !0;
	}
}
function qa(e, t) {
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
function Ja(e) {
	let t = qa(e.prototype, "props");
	if (!t?.desc.set) return;
	let { owner: n, desc: r } = t, i = n;
	if (Object.prototype.hasOwnProperty.call(i, Ma)) return;
	i[Ma] = !0;
	let a = r.set;
	Object.defineProperty(n, "props", {
		...r,
		set(e) {
			Ka(e) ? e != this._props && (this._props = e, this.publisher && this.publisher.get() != e && this.publisher.set(e), this.requestUpdate()) : a.call(this, e);
		}
	});
}
function Ya(e) {
	Ja(e);
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, Aa)) return;
	t[Aa] = !0, Object.prototype.hasOwnProperty.call(t, "format") || Object.defineProperty(t, "format", {
		configurable: !0,
		get() {
			return this[ja] ?? this.getAttribute("format") ?? "";
		},
		set(e) {
			let t = e == null ? void 0 : String(e);
			t !== this[ja] && (this[ja] = t, this.requestUpdate());
		}
	});
	let n = t.render;
	t.render = function() {
		let e = this.getAttribute("format") ?? this[ja] ?? "", t = this.props;
		return !e || typeof t == "object" || t === void 0 ? n.call(this) : c`${Ga(t, e)}<slot name="prefix"></slot><slot></slot
      ><slot name="suffix"></slot>`;
	};
}
function Xa(e, t, n) {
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
function Za(e) {
	let t = e.prototype, n = t._handleClosePop;
	if (!n || t.__sonicNestedPop) return;
	t.__sonicNestedPop = !0;
	let r = (t) => {
		let n = e.pops;
		if (!n) return;
		let r = t.composedPath();
		for (let e of [...n]) e.open && Xa(e, r, t.type) && e.hide?.();
	};
	t._handleClosePop = r, e.pops && e.pops.size > 0 && typeof document < "u" && (document.removeEventListener("pointerdown", n), document.removeEventListener("click", n), document.addEventListener("pointerdown", r), document.addEventListener("click", r));
}
var Qa = Symbol.for("creative-stack.compat.states"), $a = Symbol("guardedStateAssign");
function eo(e, t) {
	if (e === t) return !0;
	let n = (e) => e == null || typeof e != "object" && typeof e != "function";
	return !n(e) || !n(t) || e == null || t == null ? !1 : String(e) === String(t);
}
function to(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return /new Date\(\)[\s\S]{0,4}\.getTime\(\)|Date\.now\(\)/.test(t);
}
var no = /* @__PURE__ */ new WeakMap(), ro = 0;
function io(e) {
	let t = no.get(e);
	return t === void 0 && (t = ++ro, no.set(e, t)), t;
}
function ao(e) {
	let t = e.onStateAssign;
	if (typeof t != "function" || t[$a]) return;
	let n = ((n) => {
		eo(e.state, n) || t(n);
	});
	n[$a] = !0, e.onStateAssign = n;
	let r = e.statePublisher;
	e.statePath && r && e.isConnected && (r.offAssign(t), r.onAssign(n, !1));
}
function oo() {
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
	return c`${re(n, (e) => io(e) + "" + r, (t) => {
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
function so(e) {
	let t = e.prototype;
	Object.prototype.hasOwnProperty.call(t, Qa) || (t[Qa] = !0, to(t.render) && (t.render = function() {
		return ao(this), oo.call(this);
	}));
}
var co = Symbol.for("creative-stack.compat.fill");
function lo(e, t, n) {
	if (typeof e[t] == "function" && typeof n != "function") return !0;
	for (let n = e; n; n = Object.getPrototypeOf(n)) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e) return !!e.get && !e.set;
	}
	return !1;
}
function uo(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return t.includes("_templateFillListeners_") && !/["']function["']/.test(t);
}
function fo(e) {
	let t = e;
	return !t || typeof t != "object" ? !1 : Object.prototype.hasOwnProperty.call(t, co) ? !0 : !uo(t.startTemplateFilling) || !uo(t._publishTemplateFilling_) ? !1 : (t[co] = !0, t.startTemplateFilling = function(e) {
		if (this._templateFillListeners_.add(e), typeof this._value_ != "object") return;
		let t = this._value_;
		for (let n in t) {
			let r = n, i = t[n];
			e.propertyMap && e.propertyMap[n] && (r = e.propertyMap[n]), lo(e, r, i) || e[n] !== void 0 && e[n] !== i && (e[r] = i);
		}
	}, t._publishTemplateFilling_ = function(e, t) {
		this._templateFillListeners_.forEach((n) => {
			let r = Object.getOwnPropertyDescriptor(n, e);
			if (r && !r.set && !r.writable) return;
			let i = n.propertyMap && n.propertyMap[e] ? n.propertyMap[e] : e;
			lo(n, i, t) || n[i] !== void 0 && n[i] !== t && (n[i] = t);
		});
	}, !0);
}
var po = Symbol.for("creative-stack.compat.subscriber");
function mo(e) {
	let t = e.prototype;
	if (typeof t.startPublisher != "function" || Object.prototype.hasOwnProperty.call(t, po)) return;
	t[po] = !0;
	let n = t.startPublisher;
	t.startPublisher = function() {
		return this.publisher && typeof this.publisher == "object" && fo(Object.getPrototypeOf(this.publisher)), n.call(this);
	};
}
var ho = [
	"sonic-subscriber",
	"sonic-value",
	"sonic-states",
	"sonic-list",
	"sonic-if"
], go = s`
  @media (prefers-reduced-motion: no-preference) {
    progress::-webkit-progress-value {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
    progress::-moz-progress-bar {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
  }
`;
function _o(e) {
	return (Array.isArray(e) ? e.flat(Infinity) : [e]).some((e) => {
		if (e === go) return !0;
		let t = "";
		try {
			t = typeof e?.cssText == "string" ? e.cssText : typeof CSSStyleSheet < "u" && e instanceof CSSStyleSheet ? [...e.cssRules].map((e) => e.cssText).join("\n") : "";
		} catch {}
		return /(-webkit-progress-value|-moz-progress-bar)[^{]*\{[^}]*transition/.test(t);
	});
}
var vo = Symbol.for("creative-stack.compat.progress");
function yo(e, t = "sonic-progress") {
	let n = e;
	if (!Object.prototype.hasOwnProperty.call(n, vo) && (n[vo] = !0, Array.isArray(n.elementStyles) && !_o(n.elementStyles) && (n.elementStyles.push(go), typeof document < "u" && typeof document.querySelectorAll == "function"))) for (let e of document.querySelectorAll(t)) {
		let t = e.shadowRoot, n = go.styleSheet;
		if (t) {
			if (n && "adoptedStyleSheets" in t) t.adoptedStyleSheets.includes(n) || (t.adoptedStyleSheets = [...t.adoptedStyleSheets, n]);
			else if (!t.querySelector("style[data-progress-transition]")) {
				let e = document.createElement("style");
				e.setAttribute("data-progress-transition", ""), e.textContent = go.cssText, t.append(e);
			}
		}
	}
}
var bo = !1;
function xo() {
	if (bo || typeof customElements > "u") return;
	bo = !0;
	let e = customElements.get("sonic-if");
	e ? Wa(e) : customElements.whenDefined("sonic-if").then((e) => Wa(e));
	let t = customElements.get("sonic-value");
	t ? Ya(t) : customElements.whenDefined("sonic-value").then((e) => Ya(e));
	let n = customElements.get("sonic-pop");
	n ? Za(n) : customElements.whenDefined("sonic-pop").then((e) => Za(e)), fo(g.prototype);
	for (let e of ho) {
		let t = customElements.get(e);
		t ? mo(t) : customElements.whenDefined(e).then((e) => mo(e));
	}
	let r = customElements.get("sonic-states");
	r ? so(r) : customElements.whenDefined("sonic-states").then((e) => so(e));
	let i = customElements.get("sonic-progress");
	i ? yo(i) : customElements.whenDefined("sonic-progress").then((e) => yo(e));
}
xo();
// src/addons/anchor/core/image.ts
function So(e, t, n) {
	let r = t * n, i = new Uint8Array(r);
	for (let t = 0, n = 0; t < r; t++, n += 4) i[t] = e[n] * 77 + e[n + 1] * 150 + e[n + 2] * 29 >> 8;
	return {
		data: i,
		width: t,
		height: n
	};
}
function Co(e, t, n) {
	let r = new Uint8Array(t * n), i = e.width / t, a = e.height / n, o = e.width, s = e.data;
	for (let c = 0; c < n; c++) {
		let n = Math.min(e.height - 1.001, Math.max(0, (c + .5) * a - .5)), l = n | 0, u = n - l;
		for (let e = 0; e < t; e++) {
			let n = Math.min(o - 1.001, Math.max(0, (e + .5) * i - .5)), a = n | 0, d = n - a, f = l * o + a, p = s[f] + (s[f + 1] - s[f]) * d, m = s[f + o] + (s[f + o + 1] - s[f + o]) * d;
			r[c * t + e] = p + (m - p) * u + .5 | 0;
		}
	}
	return {
		data: r,
		width: t,
		height: n
	};
}
function wo(e, t) {
	let { width: n, height: r } = e;
	if (t <= 0) return {
		data: e.data.slice(),
		width: n,
		height: r
	};
	let i = new Uint16Array(n * r), a = new Uint8Array(n * r), o = 2 * t + 1;
	for (let a = 0; a < r; a++) {
		let r = a * n, o = 0;
		for (let i = -t; i <= t; i++) o += e.data[r + Math.min(n - 1, Math.max(0, i))];
		for (let a = 0; a < n; a++) i[r + a] = o, o += e.data[r + Math.min(n - 1, a + t + 1)] - e.data[r + Math.max(0, a - t)];
	}
	let s = o * o;
	for (let e = 0; e < n; e++) {
		let o = 0;
		for (let a = -t; a <= t; a++) o += i[Math.min(r - 1, Math.max(0, a)) * n + e];
		for (let c = 0; c < r; c++) a[c * n + e] = o / s + .5 | 0, o += i[Math.min(r - 1, c + t + 1) * n + e] - i[Math.max(0, c - t) * n + e];
	}
	return {
		data: a,
		width: n,
		height: r
	};
}
// src/addons/anchor/core/features.ts
var To = 1, Eo = [
	[0, -3],
	[1, -3],
	[2, -2],
	[3, -1],
	[3, 0],
	[3, 1],
	[2, 2],
	[1, 3],
	[0, 3],
	[-1, 3],
	[-2, 2],
	[-3, 1],
	[-3, 0],
	[-3, -1],
	[-2, -2],
	[-1, -3]
], Do = 15, Oo = 17, ko = 32;
function Ao(e, t, n = 3) {
	let { data: r, width: i, height: a } = e, o = Eo.map(([e, t]) => t * i + e), s = new Float32Array(i * a), c = Math.max(3, n), l = /* @__PURE__ */ new Int16Array(16);
	for (let e = c; e < a - c; e++) for (let n = c; n < i - c; n++) {
		let a = e * i + n, c = r[a], u = c + t, d = c - t, f = r[a + o[0]], p = r[a + o[4]], m = r[a + o[8]], h = r[a + o[12]];
		if (+(f > u) + +(p > u) + +(m > u) + +(h > u) < 2 && +(f < d) + +(p < d) + +(m < d) + +(h < d) < 2) continue;
		for (let e = 0; e < 16; e++) l[e] = r[a + o[e]] - c;
		let g = jo(l, t);
		g > 0 && (s[a] = g);
	}
	let u = [];
	for (let e = c; e < a - c; e++) for (let t = c; t < i - c; t++) {
		let n = e * i + t, r = s[n];
		r <= 0 || r < s[n - 1] || r <= s[n + 1] || r < s[n - i - 1] || r < s[n - i] || r < s[n - i + 1] || r <= s[n + i - 1] || r <= s[n + i] || r <= s[n + i + 1] || u.push({
			x: t,
			y: e,
			s: r
		});
	}
	return u;
}
function jo(e, t) {
	let n = 0, r = 0;
	for (let i = 0; i < 25; i++) n = e[i & 15] > t ? n + 1 : 0, n > r && (r = n);
	let i = 0;
	if (r >= 9) i = 1;
	else {
		n = 0, r = 0;
		for (let i = 0; i < 25; i++) n = e[i & 15] < -t ? n + 1 : 0, n > r && (r = n);
		r >= 9 && (i = -1);
	}
	if (!i) return 0;
	let a = 0;
	for (let n = 0; n < 16; n++) {
		let r = e[n] * i - t;
		r > 0 && (a += r);
	}
	return a;
}
var Mo = (() => {
	let e = [];
	for (let t = 0; t <= Do; t++) e.push(Math.floor(Math.sqrt(225 - t * t)));
	return e;
})();
function No(e, t, n) {
	let { data: r, width: i } = e, a = n * i + t, o = 0, s = 0;
	for (let e = -15; e <= Do; e++) s += e * r[a + e];
	for (let e = 1; e <= Do; e++) {
		let t = Mo[e], n = 0;
		for (let o = -t; o <= t; o++) {
			let t = r[a + e * i + o], c = r[a - e * i + o];
			n += t - c, s += o * (t + c);
		}
		o += e * n;
	}
	return Math.atan2(o, s);
}
var Po = (() => {
	let e = 49723857, t = () => {
		e = e + 1831565813 >>> 0;
		let t = e;
		return t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
	}, n = () => {
		let e = Math.max(1e-9, t()), n = t();
		return Math.sqrt(-2 * Math.log(e)) * Math.cos(2 * Math.PI * n);
	}, r = 31 / 5, i = () => {
		for (;;) {
			let e = Math.round(n() * r), t = Math.round(n() * r);
			if (e * e + t * t <= 169) return [e, t];
		}
	}, a = /* @__PURE__ */ new Int8Array(1024);
	for (let e = 0; e < 256; e++) {
		let t = i(), n = i();
		for (; t[0] === n[0] && t[1] === n[1];) n = i();
		a.set([
			t[0],
			t[1],
			n[0],
			n[1]
		], e * 4);
	}
	return a;
})();
function Fo(e) {
	let t = [];
	for (let n = 0; n < ko; n++) {
		let r = n / ko * 2 * Math.PI, i = Math.cos(r), a = Math.sin(r), o = /* @__PURE__ */ new Int32Array(512);
		for (let t = 0; t < 256; t++) for (let n = 0; n < 2; n++) {
			let r = Po[t * 4 + n * 2], s = Po[t * 4 + n * 2 + 1], c = Math.round(i * r - a * s), l = Math.round(a * r + i * s);
			o[t * 2 + n] = l * e + c;
		}
		t.push(o);
	}
	return t;
}
function Io(e) {
	let t = e / (2 * Math.PI);
	return (Math.round((t - Math.floor(t)) * ko) % ko + ko) % ko;
}
function Lo(e, t, n, r) {
	if (e.length <= r) return e;
	e.sort((e, t) => t.s - e.s);
	let i = Math.max(2, Math.ceil(r / 48 * 2)), a = /* @__PURE__ */ new Uint16Array(48), o = [], s = [];
	for (let c of e) {
		let e = Math.min(5, c.y / n * 6 | 0) * 8 + Math.min(7, c.x / t * 8 | 0);
		if (a[e] < i) {
			if (a[e]++, o.push(c), o.length >= r) return o;
		} else s.push(c);
	}
	for (let e of s) if (o.push(e), o.length >= r) break;
	return o;
}
function Ro(e, t = {}) {
	let n = Math.max(16, Math.min(4e3, t.maxPoints ?? 600)), r = Math.max(1, Math.min(6, t.levels ?? 4)), i = Math.max(1.1, Math.min(2, t.scale ?? 1.4)), a = Math.max(4, Math.min(60, t.threshold ?? 20)), o = [], s = [], c = [], l = [], u = e, d = 1, f = Array.from({ length: r }, (e, t) => 1 / (i * i) ** +t), p = f.reduce((e, t) => e + t, 0);
	for (let m = 0; m < r; m++) {
		if (m > 0) {
			d *= i;
			let t = Math.round(e.width / d), n = Math.round(e.height / d);
			if (t < 42 || n < 42) break;
			u = Co(e, t, n);
		}
		let r = Math.max(8, Math.round(n * f[m] / p)), h = a, g = Ao(u, h, Oo);
		for (; g.length < r && h > 5;) h = Math.max(5, Math.round(h * .6)), g = Ao(u, h, Oo);
		if (t.mask && (g = g.filter((e) => t.mask(e.x * d, e.y * d))), g = Lo(g, u.width, u.height, r), !g.length) continue;
		let _ = wo(u, 2), v = Fo(u.width);
		for (let e of g) {
			let t = v[Io(No(u, e.x, e.y))], n = e.y * u.width + e.x, r = /* @__PURE__ */ new Uint32Array(8), i = _.data;
			for (let e = 0; e < 256; e++) i[n + t[e * 2]] < i[n + t[e * 2 + 1]] && (r[e >> 5] |= 1 << (e & 31));
			l.push(r), o.push(e.x * d + (d - 1) / 2), s.push(e.y * d + (d - 1) / 2), c.push(m);
		}
	}
	let m = o.length, h = new Uint32Array(m * 8);
	return l.forEach((e, t) => h.set(e, t * 8)), {
		n: m,
		x: Float32Array.from(o),
		y: Float32Array.from(s),
		level: Uint8Array.from(c),
		desc: h,
		width: e.width,
		height: e.height
	};
}
// src/addons/anchor/core/match.ts
function zo(e) {
	return e -= e >>> 1 & 1431655765, e = (e & 858993459) + (e >>> 2 & 858993459), Math.imul(e + (e >>> 4) & 252645135, 16843009) >>> 24;
}
function Bo(e, t, n, r, i = {}) {
	let a = i.maxDistance ?? 64, o = i.ratio ?? .8, s = new Int32Array(r).fill(-1), c = new Uint16Array(r).fill(65535);
	for (let i = 0; i < t; i++) {
		let t = i * 8, l = 65535, u = 65535, d = -1;
		for (let i = 0; i < r; i++) {
			let r = i * 8, a = 0;
			for (let i = 0; i < 8 && (a += zo(e[t + i] ^ n[r + i]), !(a >= u)); i++);
			a < l ? (u = l, l = a, d = i) : a < u && (u = a);
		}
		d < 0 || l > a || l >= o * u || l < c[d] && (c[d] = l, s[d] = i);
	}
	let l = [], u = [], d = [];
	for (let e = 0; e < r; e++) s[e] >= 0 && (l.push(s[e]), u.push(e), d.push(c[e]));
	return {
		q: Uint32Array.from(l),
		r: Uint32Array.from(u),
		d: Uint16Array.from(d),
		n: l.length
	};
}
// src/addons/anchor/core/homography.ts
function Vo(e, t, n) {
	let r = e[6] * t + e[7] * n + e[8];
	return Math.abs(r) > 1e-12 ? {
		x: (e[0] * t + e[1] * n + e[2]) / r,
		y: (e[3] * t + e[4] * n + e[5]) / r
	} : null;
}
function Ho(e, t) {
	let n = /* @__PURE__ */ new Float64Array(9);
	for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) n[r * 3 + i] = e[r * 3] * t[i] + e[r * 3 + 1] * t[3 + i] + e[r * 3 + 2] * t[6 + i];
	return n;
}
function Uo(e) {
	let [t, n, r, i, a, o, s, c, l] = e, u = a * l - o * c, d = -(i * l - o * s), f = i * c - a * s, p = t * u + n * d + r * f;
	if (!(Math.abs(p) > 1e-15)) return null;
	let m = new Float64Array([
		u,
		-(n * l - r * c),
		n * o - r * a,
		d,
		t * l - r * s,
		-(t * o - r * i),
		f,
		-(t * c - n * s),
		t * a - n * i
	]);
	for (let e = 0; e < 9; e++) m[e] /= p;
	return m;
}
function Wo(e) {
	if (!(Math.abs(e[8]) > 1e-12)) return null;
	let t = e[8];
	for (let n = 0; n < 9; n++) e[n] /= t;
	return e;
}
function Go(e, t, n) {
	let r = e.slice(), i = t.slice();
	for (let e = 0; e < n; e++) {
		let t = e, a = Math.abs(r[e * n + e]);
		for (let i = e + 1; i < n; i++) {
			let o = Math.abs(r[i * n + e]);
			o > a && (a = o, t = i);
		}
		if (a < 1e-12) return null;
		if (t !== e) {
			for (let i = 0; i < n; i++) {
				let a = r[e * n + i];
				r[e * n + i] = r[t * n + i], r[t * n + i] = a;
			}
			let a = i[e];
			i[e] = i[t], i[t] = a;
		}
		let o = r[e * n + e];
		for (let t = e + 1; t < n; t++) {
			let a = r[t * n + e] / o;
			if (a) {
				for (let i = e; i < n; i++) r[t * n + i] -= a * r[e * n + i];
				i[t] -= a * i[e];
			}
		}
	}
	let a = new Float64Array(n);
	for (let e = n - 1; e >= 0; e--) {
		let t = i[e];
		for (let i = e + 1; i < n; i++) t -= r[e * n + i] * a[i];
		a[e] = t / r[e * n + e];
	}
	return a;
}
function Ko(e, t, n) {
	let r = n.length, i = 0, a = 0;
	for (let o = 0; o < r; o++) i += e[n[o]], a += t[n[o]];
	i /= r, a /= r;
	let o = 0;
	for (let s = 0; s < r; s++) o += Math.hypot(e[n[s]] - i, t[n[s]] - a);
	let s = o > 1e-9 ? Math.SQRT2 * r / o : 1;
	return new Float64Array([
		s,
		0,
		-s * i,
		0,
		s,
		-s * a,
		0,
		0,
		1
	]);
}
function qo(e, t, n, r, i) {
	let a = i.length;
	if (a < 4) return null;
	let o = Ko(e, t, i), s = Ko(n, r, i), c = /* @__PURE__ */ new Float64Array(64), l = /* @__PURE__ */ new Float64Array(8), u = /* @__PURE__ */ new Float64Array(8), d = (e) => {
		for (let t = 0; t < 8; t++) {
			let n = u[t];
			if (n) {
				l[t] += n * e;
				for (let e = 0; e < 8; e++) c[t * 8 + e] += n * u[e];
			}
		}
	};
	for (let c = 0; c < a; c++) {
		let a = i[c], l = o[0] * e[a] + o[2], f = o[4] * t[a] + o[5], p = s[0] * n[a] + s[2], m = s[4] * r[a] + s[5];
		u.set([
			l,
			f,
			1,
			0,
			0,
			0,
			-p * l,
			-p * f
		]), d(p), u.set([
			0,
			0,
			0,
			l,
			f,
			1,
			-m * l,
			-m * f
		]), d(m);
	}
	let f = Go(c, l, 8);
	if (!f) return null;
	let p = new Float64Array([
		f[0],
		f[1],
		f[2],
		f[3],
		f[4],
		f[5],
		f[6],
		f[7],
		1
	]), m = Uo(s);
	return m ? Wo(Ho(Ho(m, p), o)) : null;
}
function Jo(e, t, n, r, i, a) {
	return (n - e) * (a - t) - (r - t) * (i - e);
}
function Yo(e, t, n, r, i, a = {}) {
	if (i < 4) return null;
	let o = a.threshold ?? 4, s = o * o, c = a.confidence ?? .995, l = a.maxIterations ?? 600, u = a.random ?? Math.random, d = a.accept, f = (a, o) => {
		let c = 0, l = 0;
		for (let u = 0; u < i; u++) {
			let i = a[6] * e[u] + a[7] * t[u] + a[8];
			if (!(i > 1e-9)) {
				o && (o[u] = 0);
				continue;
			}
			let d = (a[0] * e[u] + a[1] * t[u] + a[2]) / i - n[u], f = (a[3] * e[u] + a[4] * t[u] + a[5]) / i - r[u], p = d * d + f * f, m = p < s;
			o && (o[u] = +!!m), m && (c++, l += p);
		}
		return [c, l];
	}, p = null, m = 0, h = Infinity, g = /* @__PURE__ */ new Int32Array(4), _ = 1;
	for (let n = 0; n < i; n++) _ = Math.max(_, Math.abs(e[n]), Math.abs(t[n]));
	for (let a = 0; a < l; a++) {
		for (let e = 0; e < 4; e++) {
			let t;
			do
				t = Math.floor(u() * i);
			while (g.subarray(0, e).includes(t));
			g[e] = t;
		}
		let [a, o, s, v] = g, y = .001 * _ * _;
		if (Math.abs(Jo(e[a], t[a], e[o], t[o], e[s], t[s])) < y || Math.abs(Jo(e[a], t[a], e[o], t[o], e[v], t[v])) < y || Math.abs(Jo(e[a], t[a], e[s], t[s], e[v], t[v])) < y || Math.abs(Jo(e[o], t[o], e[s], t[s], e[v], t[v])) < y) continue;
		let b = qo(e, t, n, r, g);
		if (!b || d && !d(b)) continue;
		let [x, S] = f(b, null);
		if (x > m || x === m && S < h) {
			p = b, m = x, h = S;
			let e = x / i, t = Math.log(1 - e ** 4);
			t < 0 && (l = Math.min(l, Math.ceil(Math.log(1 - c) / t)));
		}
	}
	if (!p || m < 4) return null;
	let v = new Uint8Array(i);
	f(p, v);
	for (let a = 0; a < 2; a++) {
		let a = [];
		for (let e = 0; e < i; e++) v[e] && a.push(e);
		let o = qo(e, t, n, r, a);
		if (!o || d && !d(o)) break;
		let s = new Uint8Array(i), [c, l] = f(o, s);
		if (c < m) break;
		p = o, m = c, h = l, v.set(s);
	}
	return {
		h: p,
		inliers: v,
		count: m,
		error: Math.sqrt(h / Math.max(1, m))
	};
}
function Xo(e, t = 1) {
	if (e.length !== 4) return !1;
	for (let n = 0; n < 4; n++) {
		let r = e[n], i = e[(n + 1) % 4], a = e[(n + 2) % 4];
		if (Jo(r.x, r.y, i.x, i.y, a.x, a.y) * t <= 0) return !1;
	}
	return !0;
}
function Zo(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r.x * i.y - i.x * r.y;
	}
	return t / 2;
}
function Qo(e) {
	return qo([
		0,
		1,
		1,
		0
	], [
		0,
		0,
		1,
		1
	], e.map((e) => e.x), e.map((e) => e.y), [
		0,
		1,
		2,
		3
	]);
}
function $o(e) {
	return `matrix3d(${[
		e[0],
		e[3],
		0,
		e[6],
		e[1],
		e[4],
		0,
		e[7],
		0,
		0,
		1,
		0,
		e[2],
		e[5],
		0,
		e[8]
	].map((e) => Math.abs(e) < 1e-12 ? 0 : +e.toPrecision(8)).join(",")})`;
}
// src/addons/anchor/core/reference.ts
function es(e, t, n, r) {
	let i = e.reduce((e, t) => e + t.x, 0) / e.length, a = e.reduce((e, t) => e + t.y, 0) / e.length, o = e.map((e) => ({
		x: (i + (e.x - i) * (1 + r)) * t,
		y: (a + (e.y - a) * (1 + r)) * n
	}));
	return (e, t) => {
		let n = !1;
		for (let r = 0, i = o.length - 1; r < o.length; i = r++) {
			let a = o[r], s = o[i];
			a.y > t != s.y > t && e < (s.x - a.x) * (t - a.y) / (s.y - a.y) + a.x && (n = !n);
		}
		return n;
	};
}
function ts(e) {
	if (e.length !== 4) return e;
	let t = e.reduce((e, t) => e + t.x, 0) / 4, n = e.reduce((e, t) => e + t.y, 0) / 4, r = [...e].sort((e, r) => Math.atan2(e.y - n, e.x - t) - Math.atan2(r.y - n, r.x - t)), i = 0, a = Infinity;
	return r.forEach((e, t) => {
		let n = e.x + e.y;
		n < a && (a = n, i = t);
	}), [
		0,
		1,
		2,
		3
	].map((e) => r[(i + e) % 4]);
}
function ns(e, t, n = {}) {
	let r = ts(t.map((e) => ({
		x: fs(e.x),
		y: fs(e.y)
	}))), i = es(r, e.width, e.height, n.margin ?? .2);
	return rs(Ro(e, {
		maxPoints: 900,
		...n,
		mask: i
	}), r, n);
}
function rs(e, t, n = {}) {
	let r = ts(t.map((e) => ({
		x: fs(e.x),
		y: fs(e.y)
	}))), i = es(r, e.width, e.height, n.margin ?? .2), a = [];
	for (let t = 0; t < e.n; t++) i(e.x[t], e.y[t]) && a.push(t);
	let o = a.length, s = new Uint16Array(o * 2), c = new Uint32Array(o * 8);
	a.forEach((t, n) => {
		s[n * 2] = Math.round(Math.min(16383, e.x[t] * 4)), s[n * 2 + 1] = Math.round(Math.min(16383, e.y[t] * 4)), c.set(e.desc.subarray(t * 8, (t + 1) * 8), n * 8);
	});
	let l = {
		v: 1,
		pattern: 1,
		width: e.width,
		height: e.height,
		zone: r,
		n: o,
		pts: ps(new Uint8Array(s.buffer)),
		desc: ps(new Uint8Array(c.buffer))
	};
	return n.id && (l.id = n.id), n.up && (l.up = ds(n.up) ?? void 0), l.up || delete l.up, l;
}
function is(e) {
	let t = e;
	if (!t || t.v !== 1 || t.pattern !== 1 || typeof t.pts != "string" || typeof t.desc != "string" || !Array.isArray(t.zone) || t.zone.length !== 4 || !(t.width > 0) || !(t.height > 0)) return null;
	try {
		let e = ms(t.pts), n = ms(t.desc), r = Math.min(t.n | 0, e.length >> 2, n.length / 32 | 0), i = new Uint16Array(e.buffer, e.byteOffset, r * 2), a = new Float32Array(r), o = new Float32Array(r);
		for (let e = 0; e < r; e++) a[e] = i[e * 2] / 4, o[e] = i[e * 2 + 1] / 4;
		let s = new Uint32Array(n.buffer, n.byteOffset, r * 8), c = Array.isArray(t.embedding) && t.embedding.length ? Float32Array.from(t.embedding.map(Number)) : null;
		return {
			embedding: c && c.every(Number.isFinite) ? c : null,
			geo: t.geo && Number.isFinite(+t.geo.lat) && Number.isFinite(+t.geo.lon) ? { ...t.geo } : null,
			features: {
				n: r,
				x: a,
				y: o,
				level: new Uint8Array(r),
				desc: s,
				width: t.width,
				height: t.height
			},
			zone: t.zone.map((e) => ({
				x: +e.x,
				y: +e.y
			})),
			up: t.up ? ds(t.up) : null,
			width: t.width,
			height: t.height
		};
	} catch {
		return null;
	}
}
var as = (e = 0) => ({
	found: !1,
	h: null,
	corners: null,
	matches: e,
	inliers: 0,
	error: 0,
	confidence: 0,
	rotation: null
});
function os(e, t, n, r, i = {}) {
	let a = Math.max(6, i.minInliers ?? 14), o = {
		...as(i.matches ?? r.n),
		pairs: null
	};
	if (r.n < a) return o;
	let s = e.zone.map((t) => ({
		x: t.x * e.width,
		y: t.y * e.height
	})), c = Math.sign(Zo(s)) || 1, l = t * n, u = {
		x: s.reduce((e, t) => e + t.x, 0) / 4,
		y: s.reduce((e, t) => e + t.y, 0) / 4
	}, d = i.gravityTolerance ?? 45, f = d > 0 && e.up && i.up ? ls(e.up, i.up) : null, p = (t) => {
		let n = e.up ?? {
			x: 0,
			y: -1
		}, r = Math.max(e.width, e.height) * .05, i = Vo(t, u.x, u.y), a = Vo(t, u.x + n.x * r, u.y + n.y * r);
		if (!i || !a) return null;
		let o = ds({
			x: a.x - i.x,
			y: a.y - i.y
		});
		return o ? ls(n, o) : null;
	}, m = Yo(r.sx, r.sy, r.dx, r.dy, r.n, {
		threshold: i.threshold ?? Math.max(3, Math.max(t, n) / 160),
		accept: (e) => {
			let t = [];
			for (let n of s) {
				let r = Vo(e, n.x, n.y);
				if (!r) return !1;
				t.push(r);
			}
			if (!Xo(t, c)) return !1;
			let n = Math.abs(Zo(t)) / l;
			if (n < .002 || n > 6) return !1;
			if (f !== null) {
				let t = p(e);
				if (t === null || Math.abs(us(t - f)) > d) return !1;
			}
			return !0;
		},
		random: i.random,
		maxIterations: i.maxIterations
	});
	if (!m || m.count < a) return o;
	let h = s.map((e) => Vo(m.h, e.x, e.y)), g = i.matches ?? r.n, _ = m.count / Math.max(1, r.n), v = Math.min(1, _ * Math.min(1, m.count / (a * 3)) * 1.5), y = {
		sx: new Float64Array(m.count),
		sy: new Float64Array(m.count),
		dx: new Float64Array(m.count),
		dy: new Float64Array(m.count),
		n: m.count
	};
	for (let e = 0, t = 0; e < r.n; e++) m.inliers[e] && (y.sx[t] = r.sx[e], y.sy[t] = r.sy[e], y.dx[t] = r.dx[e], y.dy[t] = r.dy[e], t++);
	return {
		found: _ >= .2,
		h: m.h,
		corners: h,
		matches: g,
		inliers: m.count,
		error: m.error,
		confidence: Math.round(v * 1e3) / 1e3,
		rotation: p(m.h),
		pairs: y
	};
}
function ss(e, t, n = {}) {
	let r = Bo(t.desc, t.n, e.features.desc, e.features.n, {
		ratio: n.ratio ?? .8,
		maxDistance: n.maxDistance ?? 70
	}), i = {
		sx: new Float64Array(r.n),
		sy: new Float64Array(r.n),
		dx: new Float64Array(r.n),
		dy: new Float64Array(r.n),
		n: r.n
	};
	for (let n = 0; n < r.n; n++) i.sx[n] = e.features.x[r.r[n]], i.sy[n] = e.features.y[r.r[n]], i.dx[n] = t.x[r.q[n]], i.dy[n] = t.y[r.q[n]];
	return os(e, t.width, t.height, i, {
		...n,
		matches: r.n
	});
}
function cs(e, t) {
	if (!e || !t || e.length !== t.length || !e.length) return 0;
	let n = 0, r = 0, i = 0;
	for (let a = 0; a < e.length; a++) n += e[a] * t[a], r += e[a] * e[a], i += t[a] * t[a];
	return r > 0 && i > 0 ? n / Math.sqrt(r * i) : 0;
}
function ls(e, t) {
	return Math.atan2(e.x * t.y - e.y * t.x, e.x * t.x + e.y * t.y) * 180 / Math.PI;
}
function us(e) {
	return ((e + 180) % 360 + 360) % 360 - 180;
}
function ds(e) {
	if (!e) return null;
	let t = Math.hypot(+e.x, +e.y);
	return t > 1e-6 ? {
		x: +e.x / t,
		y: +e.y / t
	} : null;
}
var fs = (e) => Number.isFinite(+e) ? Math.min(1, Math.max(0, +e)) : 0;
function ps(e) {
	let t = "";
	for (let n = 0; n < e.length; n += 32768) t += String.fromCharCode(...e.subarray(n, n + 32768));
	return btoa(t);
}
function ms(e) {
	let t = atob(e), n = /* @__PURE__ */ new ArrayBuffer(t.length + 3 & -4), r = new Uint8Array(n, 0, t.length);
	for (let e = 0; e < t.length; e++) r[e] = t.charCodeAt(e);
	return r;
}
// src/addons/anchor/core/rectify.ts
function hs(e, t, n = 0, r = 960, i = .8) {
	if (!e.width || !e.height || t.length !== 4) return null;
	try {
		let a = Math.max(0, Math.min(2, Number(n) || 0)), o = t.map((t) => ({
			x: t.x * e.width,
			y: t.y * e.height
		})), s = (e, t) => Math.hypot(e.x - t.x, e.y - t.y), c = Math.max(.2, Math.min(5, (s(o[0], o[1]) + s(o[3], o[2])) / Math.max(1, s(o[0], o[3]) + s(o[1], o[2])))), l = Math.round(c >= 1 ? r : r * c), u = Math.round(c >= 1 ? r / c : r), d = Qo(o);
		if (!d) return null;
		let f = e.getContext("2d").getImageData(0, 0, e.width, e.height).data, p = document.createElement("canvas");
		p.width = l, p.height = u;
		let m = p.getContext("2d"), h = m.createImageData(l, u), g = 1 + 2 * a, _ = d[6] * .5 + d[7] * .5 + d[8];
		for (let t = 0; t < u; t++) for (let n = 0; n < l; n++) {
			let r = (t * l + n) * 4, i = (n + .5) / l * g - a, o = (t + .5) / u * g - a, s = (d[6] * i + d[7] * o + d[8]) * _ > 0 ? Vo(d, i, o) : null;
			if (!s || s.x < 0 || s.y < 0 || s.x >= e.width || s.y >= e.height) {
				h.data[r] = h.data[r + 1] = h.data[r + 2] = 40, h.data[r + 3] = 255;
				continue;
			}
			let c = ((s.y | 0) * e.width + (s.x | 0)) * 4;
			h.data[r] = f[c], h.data[r + 1] = f[c + 1], h.data[r + 2] = f[c + 2], h.data[r + 3] = 255;
		}
		return m.putImageData(h, 0, 0), {
			url: p.toDataURL("image/jpeg", i),
			width: l,
			height: u,
			mime: "image/jpeg",
			pad: a
		};
	} catch {
		return null;
	}
}
// src/shared/mediaRef.ts
function gs(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getFrameCanvas == "function" && typeof t.frameSeq == "number";
}
// src/addons/anchor/core/gravity.ts
function _s(e, t, n = 0, r = !1) {
	let i = Number(e), a = Number(t);
	if (!Number.isFinite(i) || !Number.isFinite(a) || (r && (i = -i || 0, a = -a || 0), Math.hypot(i, a) < 3)) return null;
	let o = i, s = -a, c = (Number(n) || 0) * Math.PI / 180;
	if (c) {
		let e = Math.cos(-c), t = Math.sin(-c);
		[o, s] = [e * o - t * s, t * o + e * s];
	}
	let l = Math.hypot(o, s);
	return {
		x: o / l,
		y: s / l
	};
}
function vs() {
	let e = globalThis.DeviceMotionEvent;
	return !!e && typeof e.requestPermission == "function";
}
// src/addons/anchor/frame.ts
function ys(e, t) {
	if (!t.startsWith("#")) return null;
	let n = t.slice(1);
	return e.getRootNode().getElementById?.(n) ?? document.getElementById(n);
}
var bs = null;
function xs(e, t) {
	if (!e || !gs(e)) return null;
	let n = e.getFrameCanvas();
	if (!n || !n.width || !n.height) return null;
	let r = Math.min(1, Math.max(96, Math.min(1600, t)) / Math.max(n.width, n.height)), i = Math.max(1, Math.round(n.width * r)), a = Math.max(1, Math.round(n.height * r));
	bs ??= document.createElement("canvas"), bs.width !== i && (bs.width = i), bs.height !== a && (bs.height = a);
	let o = bs.getContext("2d", { willReadFrequently: !0 });
	return o ? (o.drawImage(n, 0, 0, i, a), {
		gray: So(o.getImageData(0, 0, i, a).data, i, a),
		canvas: bs
	}) : null;
}
function Ss(e) {
	let t = e && typeof e == "object" ? e : {};
	return t.ax === null || t.ay === null || t.ax === void 0 || t.ay === void 0 ? null : _s(t.ax, t.ay, t.angle ?? 0, vs());
}
// src/addons/anchor/anchor-ref.ts
var Cs = [
	{
		x: .2,
		y: .2
	},
	{
		x: .8,
		y: .2
	},
	{
		x: .8,
		y: .8
	},
	{
		x: .2,
		y: .8
	}
], ws = (e) => e <= 0 ? "none" : e < 60 ? "weak" : e < 160 ? "ok" : "good", Z = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.control = "", this.targets = "", this.zone = "", this.gravity = "", this.geo = "", this.refId = "", this.margin = .2, this.zonePad = 0, this.maxSize = 640, this.maxPoints = 1200, this.showPoints = !0, this.target = "", this.action = "save", this.saveFor = "", this.extra = "", this.attach = "", this.attachMax = 4e5, this.embedding = "", this.emptyText = "Cadre la surface puis prends la photo", this.outDataProvider = "", this.quad = Cs, this.size = {
			w: 0,
			h: 0
		}, this.stateValue = {
			status: "idle",
			error: null,
			reference: null,
			zone: Cs,
			points: 0,
			quality: "none",
			thumb: null,
			captures: 0,
			saved: 0,
			lastSaved: null,
			zoneImage: null,
			saving: !1
		}, this.features = null, this.photo = null, this.up = null, this.upAtCapture = null, this.geoNow = null, this.unsubs = [], this.triggers = {
			capture: new D(),
			reset: new D(),
			clear: new D(),
			save: new D()
		}, this.extraNow = {}, this.vectorNow = null, this.vectorAtCapture = null, this.drag = null, this.lastZoneJson = "", this.photoDirty = !1, this.onDocClick = (e) => {
			let t = (t) => {
				let n = t.split(/\s+/).map((e) => e.replace(/^#/, "")).filter(Boolean);
				return n.length > 0 && e.composedPath().some((e) => e instanceof Element && !!e.id && n.includes(e.id));
			};
			t(this.targets) && this.capture(), t(this.saveFor) && this.save();
		}, this.blockTouch = {
			handleEvent: (e) => e.cancelable && e.preventDefault(),
			passive: !1
		}, this.holdTouch = (e) => {
			this.drag && e.cancelable && e.preventDefault();
		};
	}
	static {
		this.styles = s`
    :host { display: block; position: relative; user-select: none; -webkit-user-select: none; }
    .frame { position: relative; width: 100%; line-height: 0; }
    canvas { width: 100%; height: auto; display: block; border-radius: inherit; }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    .handle { cursor: grab; touch-action: none; }
    :host([dragging]) .handle { cursor: grabbing; }
    .empty { line-height: normal; padding: 2rem 1rem; text-align: center; opacity: .7; }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), document.addEventListener("click", this.onDocClick, !0), this.publish();
	}
	disconnectedCallback() {
		document.removeEventListener("touchmove", this.holdTouch), this.drag = null, document.removeEventListener("click", this.onDocClick, !0), this.unsubs.forEach((e) => e()), this.unsubs = [], super.disconnectedCallback();
	}
	updated(e) {
		(e.has("control") || e.has("zone") || e.has("gravity") || e.has("geo") || e.has("extra") || e.has("embedding")) && this.listen(), this.photoDirty && this.photo && this.canvas && (this.photoDirty = !1, this.canvas.width = this.photo.width, this.canvas.height = this.photo.height, this.canvas.getContext("2d")?.drawImage(this.photo, 0, 0));
	}
	listen() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], Object.values(this.triggers).forEach((e) => e.reset()), this.control && this.unsubs.push(E(this.control, (e) => {
			let t = e && typeof e == "object" ? e : {};
			this.triggers.capture.feed(t.capture) && this.capture(), this.triggers.reset.feed(t.reset) && this.setZone(Cs), this.triggers.clear.feed(t.clear) && this.clear(), this.triggers.save.feed(t.save) && this.save();
		})), this.extra && this.unsubs.push(E(this.extra, (e) => {
			let t = T(e);
			this.extraNow = t && typeof t == "object" && !Array.isArray(t) ? t : {};
		})), this.embedding && this.unsubs.push(E(this.embedding, (e) => {
			let t = e?.vector;
			this.vectorNow = Array.isArray(t) && t.length && t.every((e) => typeof e == "number") ? T(t) : null;
		})), this.zone && this.unsubs.push(E(this.zone, (e) => {
			let t = T(e);
			Array.isArray(t) && t.length === 4 && JSON.stringify(t) !== this.lastZoneJson && t.every((e) => Number.isFinite(+e?.x) && Number.isFinite(+e?.y)) && this.setZone(t, !1);
		})), this.gravity && this.unsubs.push(E(this.gravity, (e) => {
			this.up = Ss(e);
		})), this.geo && this.unsubs.push(E(this.geo, (e) => {
			this.geoNow = T(e);
		}));
	}
	save() {
		let e = this.stateValue.reference;
		if (!e || !this.target) return this.stateValue = {
			...this.stateValue,
			error: e ? "aucun store cible (target)" : "rien à enregistrer : prends d'abord une photo"
		}, this.publish(!1), !1;
		let t = `b-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`, n = {
			...this.extraNow,
			id: t,
			createdAt: (/* @__PURE__ */ new Date()).toISOString(),
			points: e.n,
			ref: {
				...e,
				id: t
			}
		};
		e.geo && (n.lat = e.geo.lat, n.lon = e.geo.lon, e.geo.accuracy !== void 0 && (n.accuracy = e.geo.accuracy));
		let r = this.attach.split(/\s+/).map((e) => e.split("=")).filter((e) => e.length === 2 && e[0] && e[1]);
		return this.stateValue = {
			...this.stateValue,
			saving: !0,
			error: null
		}, this.publish(!1), Promise.all(r.map(([e, t]) => this.attachment(t).then((t) => [e, t]))).then((e) => {
			let r = [];
			for (let [t, i] of e) i === "too-big" ? r.push(t) : i && (n[t] = i);
			O(this.target, {
				type: this.action || "save",
				payload: n
			}), this.stateValue = {
				...this.stateValue,
				saving: !1,
				saved: this.stateValue.saved + 1,
				lastSaved: t,
				error: r.length ? `trop lourd, non joint : ${r.join(", ")}` : null
			}, this.publish(!1);
		}), !0;
	}
	async attachment(e) {
		try {
			if (e.startsWith("#")) {
				let t = ys(this, e);
				if (!t || typeof t.toSvg != "function" || Array.isArray(t.doc?.strokes) && !t.doc.strokes.length) return null;
				let n = Number(t.pageWidth) > 0 && Number(t.pageHeight) > 0, r = t.toSvg({ area: n ? "page" : "view" });
				if (!r) return null;
				let i = new TextEncoder().encode(r);
				if (i.length > this.attachMax) return "too-big";
				let a = "";
				for (let e = 0; e < i.length; e += 32768) a += String.fromCharCode(...i.subarray(e, e + 32768));
				let o = /viewBox="([-\d.]+)[ ,]+([-\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)"/.exec(r);
				return {
					url: `data:image/svg+xml;base64,${btoa(a)}`,
					mime: "image/svg+xml",
					width: o ? +o[3] : void 0,
					height: o ? +o[4] : void 0
				};
			}
			let t = T(v(e)), n = typeof t?.url == "string" ? t.url : "";
			if (!n) return null;
			let r = {
				width: Es(t?.width),
				height: Es(t?.height),
				durS: Es(t?.durS)
			};
			if (n.startsWith("data:")) return n.length > this.attachMax * 1.37 ? "too-big" : {
				url: n,
				mime: String(t?.mime ?? ""),
				...r
			};
			if (!n.startsWith("blob:")) return null;
			let i = await (await fetch(n)).blob();
			return i.size > this.attachMax ? "too-big" : {
				url: await new Promise((e, t) => {
					let n = new FileReader();
					n.onload = () => e(String(n.result)), n.onerror = () => t(n.error), n.readAsDataURL(i);
				}),
				mime: i.type,
				...r
			};
		} catch {
			return null;
		}
	}
	capture() {
		let e = xs(ys(this, this.source), this.maxSize);
		if (!e) return this.stateValue = {
			...this.stateValue,
			status: "error",
			error: "caméra pas prête : démarre-la puis réessaie"
		}, this.publish(), !1;
		let t = document.createElement("canvas");
		t.width = e.canvas.width, t.height = e.canvas.height, t.getContext("2d")?.drawImage(e.canvas, 0, 0), this.photo = t, this.photoDirty = !0, this.features = Ro(e.gray, { maxPoints: this.maxPoints }), this.upAtCapture = this.up, this.vectorAtCapture = this.vectorNow;
		let n = this.geoNow, r = Number(n?.lat), i = Number(n?.lon);
		this.geoAtCapture = Number.isFinite(r) && Number.isFinite(i) && n?.lat !== null ? {
			lat: r,
			lon: i,
			...Number.isFinite(Number(n?.accuracy)) ? { accuracy: Number(n?.accuracy) } : {}
		} : void 0;
		let a = null;
		try {
			let e = document.createElement("canvas"), n = Math.min(1, 320 / Math.max(t.width, t.height));
			e.width = Math.round(t.width * n), e.height = Math.round(t.height * n), e.getContext("2d")?.drawImage(t, 0, 0, e.width, e.height), a = e.toDataURL("image/jpeg", .72);
		} catch {
			a = null;
		}
		return this.stateValue = {
			...this.stateValue,
			thumb: a,
			captures: this.stateValue.captures + 1
		}, this.size = {
			w: t.width,
			h: t.height
		}, this.rebuild(), !0;
	}
	clear() {
		this.photo = null, this.features = null, this.size = {
			w: 0,
			h: 0
		}, this.stateValue = {
			...this.stateValue,
			status: "idle",
			error: null,
			reference: null,
			points: 0,
			quality: "none",
			thumb: null
		}, this.publish();
	}
	setZone(e, t = !0) {
		this.quad = ts(e.map((e) => ({
			x: Ts(+e.x),
			y: Ts(+e.y)
		}))), this.rebuild(t);
	}
	rebuild(e = !0) {
		let t = this.features;
		if (!t) {
			this.stateValue = {
				...this.stateValue,
				zone: this.quad
			}, this.publish(e);
			return;
		}
		let n = rs(t, this.quad, {
			margin: this.margin,
			up: this.upAtCapture,
			id: this.refId || void 0
		});
		this.geoAtCapture && (n.geo = this.geoAtCapture), this.vectorAtCapture && (n.embedding = this.vectorAtCapture.map((e) => Math.round(e * 1e3) / 1e3)), n.createdAt = (/* @__PURE__ */ new Date()).toISOString(), this.stateValue = {
			...this.stateValue,
			status: "ready",
			error: n.n < 30 ? "surface trop unie : choisis une zone plus texturée" : null,
			reference: n,
			zone: n.zone,
			points: n.n,
			quality: ws(n.n),
			zoneImage: this.rectify(n.zone)
		}, this.publish(e);
	}
	rectify(e) {
		let t = this.photo;
		if (!t) return null;
		let n = Math.max(0, Math.min(2, Number(this.zonePad) || 0));
		return hs(t, e, n, n > 0 ? 960 : 800);
	}
	publish(e = !0) {
		let t = this.stateValue, n = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		n && y(n, t), e && this.zone && (this.lastZoneJson = JSON.stringify(t.zone), y(this.zone, t.zone)), this.dispatchEvent(new CustomEvent("anchor-ref-state", {
			detail: t,
			bubbles: !0,
			composed: !0
		})), this.requestUpdate();
	}
	toLocal(e) {
		let t = this.svgEl?.getBoundingClientRect();
		return !t || !t.width || !t.height ? null : {
			x: Ts((e.clientX - t.left) / t.width),
			y: Ts((e.clientY - t.top) / t.height)
		};
	}
	onDown(e, t) {
		e.preventDefault();
		try {
			this.svgEl?.setPointerCapture(e.pointerId);
		} catch {}
		this.drag = {
			k: t,
			id: e.pointerId
		}, this.toggleAttribute("dragging", !0), document.addEventListener("touchmove", this.holdTouch, { passive: !1 }), this.onMove(e);
	}
	onMove(e) {
		if (!this.drag || e.pointerId !== this.drag.id) return;
		let t = this.toLocal(e);
		if (!t) return;
		let n = this.quad.slice();
		n[this.drag.k] = t, this.quad = n;
	}
	onUp(e) {
		if (this.drag && e.pointerId === this.drag.id) {
			this.drag = null, this.toggleAttribute("dragging", !1), document.removeEventListener("touchmove", this.holdTouch);
			try {
				this.svgEl?.releasePointerCapture(e.pointerId);
			} catch {}
			this.setZone(this.quad);
		}
	}
	render() {
		let { w: e, h: t } = this.size;
		if (!e || !t) return c`<div class="empty" part="empty">${this.emptyText}</div>`;
		let n = this.quad.map((n) => ({
			x: n.x * e,
			y: n.y * t
		})), r = Math.max(e, t) / 28, i = Math.max(e, t) / 300, a = this.features, o = l;
		if (this.showPoints && a) {
			let n = es(this.quad, a.width, a.height, this.margin), r = [];
			for (let o = 0; o < a.n; o++) n(a.x[o], a.y[o]) && r.push(u`<circle cx=${a.x[o] / a.width * e} cy=${a.y[o] / a.height * t} r=${i * 1.6} fill="#f5c400" opacity=".85"></circle>`);
			o = r;
		}
		return c`<div class="frame" part="frame">
      <canvas part="photo"></canvas>
      <svg viewBox="0 0 ${e} ${t}" preserveAspectRatio="none"
        @pointermove=${(e) => this.onMove(e)} @pointerup=${(e) => this.onUp(e)} @pointercancel=${(e) => this.onUp(e)}>
        <path d=${`M0 0H${e}V${t}H0Z M${n.map((e) => `${e.x} ${e.y}`).join("L")}Z`} fill="rgba(0,0,0,.45)" fill-rule="evenodd"></path>
        ${o}
        <polygon points=${n.map((e) => `${e.x},${e.y}`).join(" ")} fill="none" stroke="#fff" stroke-width=${i * 2} stroke-linejoin="round"></polygon>
        ${n.map((e, t) => u`<g class="handle" @pointerdown=${(e) => this.onDown(e, t)} @touchstart=${this.blockTouch}>
          <circle cx=${e.x} cy=${e.y} r=${r * 2.4} fill="transparent"></circle>
          <circle cx=${e.x} cy=${e.y} r=${r * .55} fill="#fff" stroke="#111" stroke-width=${i}></circle>
        </g>`)}
      </svg>
    </div>`;
	}
};
I([f({ type: String })], Z.prototype, "source", void 0), I([f({ type: String })], Z.prototype, "control", void 0), I([f({
	type: String,
	attribute: "for"
})], Z.prototype, "targets", void 0), I([f({ type: String })], Z.prototype, "zone", void 0), I([f({ type: String })], Z.prototype, "gravity", void 0), I([f({ type: String })], Z.prototype, "geo", void 0), I([f({
	type: String,
	attribute: "ref-id"
})], Z.prototype, "refId", void 0), I([f({ type: Number })], Z.prototype, "margin", void 0), I([f({
	type: Number,
	attribute: "zone-pad"
})], Z.prototype, "zonePad", void 0), I([f({
	type: Number,
	attribute: "max-size"
})], Z.prototype, "maxSize", void 0), I([f({
	type: Number,
	attribute: "max-points"
})], Z.prototype, "maxPoints", void 0), I([f({
	type: Boolean,
	attribute: "show-points"
})], Z.prototype, "showPoints", void 0), I([f({ type: String })], Z.prototype, "target", void 0), I([f({ type: String })], Z.prototype, "action", void 0), I([f({
	type: String,
	attribute: "save-for"
})], Z.prototype, "saveFor", void 0), I([f({ type: String })], Z.prototype, "extra", void 0), I([f({ type: String })], Z.prototype, "attach", void 0), I([f({
	type: Number,
	attribute: "attach-max"
})], Z.prototype, "attachMax", void 0), I([f({ type: String })], Z.prototype, "embedding", void 0), I([f({
	type: String,
	attribute: "empty-text"
})], Z.prototype, "emptyText", void 0), I([f({
	type: String,
	attribute: "out-data-provider"
})], Z.prototype, "outDataProvider", void 0), I([m()], Z.prototype, "quad", void 0), I([m()], Z.prototype, "size", void 0), I([p("canvas")], Z.prototype, "canvas", void 0), I([p("svg")], Z.prototype, "svgEl", void 0), Z = I([d("sonic-anchor-ref")], Z);
var Ts = (e) => Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : 0, Es = (e) => typeof e == "number" && Number.isFinite(e) ? e : void 0, Ds = class {
	constructor(e = 1, t = 8, n = 1) {
		this.minCutoff = e, this.beta = t, this.dCutoff = n, this.xPrev = null, this.dxPrev = 0, this.tPrev = 0;
	}
	reset() {
		this.xPrev = null, this.dxPrev = 0;
	}
	filter(e, t) {
		if (this.xPrev === null) return this.xPrev = e, this.tPrev = t, e;
		let n = Math.max((t - this.tPrev) / 1e3, .001);
		this.tPrev = t;
		let r = (e - this.xPrev) / n, i = Os(this.dCutoff, n);
		this.dxPrev = i * r + (1 - i) * this.dxPrev;
		let a = Os(this.minCutoff + this.beta * Math.abs(this.dxPrev), n);
		return this.xPrev = a * e + (1 - a) * this.xPrev, this.xPrev;
	}
};
function Os(e, t) {
	return 1 / (1 + 1 / (2 * Math.PI * e) / t);
}
// src/addons/anchor/core/flow.ts
function ks(e, t = 3) {
	let n = [e];
	for (let e = 1; e < t; e++) {
		let t = n[e - 1], r = t.width >> 1, i = t.height >> 1;
		if (r < 16 || i < 16) break;
		n.push(Co(t, r, i));
	}
	return n;
}
var As = (e, t, n) => {
	let r = e.width, i = Math.floor(t), a = Math.floor(n), o = t - i, s = n - a, c = a * r + i, l = e.data, u = l[c] + (l[c + 1] - l[c]) * o;
	return u + (l[c + r] + (l[c + r + 1] - l[c + r]) * o - u) * s;
};
function js(e, t, n, r, i = {}) {
	let a = n.length, o = Math.max(2, Math.min(12, i.radius ?? 6)), s = Math.max(1, i.iterations ?? 12), c = (i.epsilon ?? .03) ** 2, l = Math.min(e.length, t.length), u = new Float32Array(a), d = new Float32Array(a), f = new Uint8Array(a), p = (2 * o + 1) ** 2, m = new Float32Array(p), h = new Float32Array(p), g = new Float32Array(p);
	for (let i = 0; i < a; i++) {
		let a = 0, _ = 0, v = !0;
		for (let u = l - 1; u >= 0 && v; u--) {
			let l = e[u], d = t[u], f = 1 / (1 << u), y = n[i] * f, b = r[i] * f;
			if (y < o + 1 || b < o + 1 || y >= l.width - o - 2 || b >= l.height - o - 2) {
				if (v = u > 0, !v) break;
				a *= 2, _ *= 2;
				continue;
			}
			let x = 0, S = 0, C = 0, w = 0;
			for (let e = -o; e <= o; e++) for (let t = -o; t <= o; t++, w++) {
				let n = y + t, r = b + e, i = (As(l, n + 1, r) - As(l, n - 1, r)) * .5, a = (As(l, n, r + 1) - As(l, n, r - 1)) * .5;
				m[w] = i, h[w] = a, g[w] = As(l, n, r), x += i * i, S += i * a, C += a * a;
			}
			let ee = x * C - S * S, te = (x + C - Math.sqrt((x - C) ** 2 + 4 * S * S)) / (2 * p);
			if (!(ee > 1e-6) || te < .001) {
				v = !1;
				break;
			}
			let ne = 0, re = 0;
			for (let e = 0; e < s; e++) {
				let e = y + a + ne, t = b + _ + re;
				if (e < o + 1 || t < o + 1 || e >= d.width - o - 2 || t >= d.height - o - 2) {
					v = !1;
					break;
				}
				let n = 0, r = 0;
				w = 0;
				for (let i = -o; i <= o; i++) for (let a = -o; a <= o; a++, w++) {
					let o = g[w] - As(d, e + a, t + i);
					n += o * m[w], r += o * h[w];
				}
				let i = (C * n - S * r) / ee, s = (x * r - S * n) / ee;
				if (ne += i, re += s, i * i + s * s < c) break;
			}
			if (!v) break;
			u > 0 ? (a = 2 * (a + ne), _ = 2 * (_ + re)) : (a += ne, _ += re);
		}
		v && (u[i] = n[i] + a, d[i] = r[i] + _, f[i] = Number.isFinite(u[i]) && Number.isFinite(d[i]) ? 1 : 0);
	}
	return {
		x: u,
		y: d,
		ok: f
	};
}
function Ms(e, t, n, r, i = 1, a = {}) {
	let o = js(e, t, n, r, a), s = js(t, e, o.x, o.y, a), c = i * i;
	for (let e = 0; e < n.length; e++) {
		if (!o.ok[e] || !s.ok[e]) {
			o.ok[e] = 0;
			continue;
		}
		let t = s.x[e] - n[e], i = s.y[e] - r[e];
		t * t + i * i > c && (o.ok[e] = 0);
	}
	return o;
}
// src/addons/anchor/core/engine.ts
var Ns = {
	order: [],
	up: null,
	gravityTolerance: 45,
	minInliers: 14,
	maxPoints: 700,
	trackPoints: 120,
	refreshEvery: 30
}, Ps = class {
	constructor() {
		this.refs = [], this.track = null;
	}
	setReferences(e) {
		return this.refs = e.map((e) => is(e)), this.track = null, this.refs.filter(Boolean).length;
	}
	reset() {
		this.track = null;
	}
	get tracking() {
		return this.track ? this.track.index : -1;
	}
	process(e, t = {}) {
		let n = {
			...Ns,
			...t
		}, r = Is(), i = ks(e, 3), a = {
			up: n.up,
			gravityTolerance: n.gravityTolerance,
			minInliers: n.minInliers
		}, o = {
			matches: 0,
			inliers: 0
		}, s = this.track;
		if (s && this.refs[s.index]) {
			let t = this.refs[s.index], c = Ms(s.pyr, i, s.pairs.dx, s.pairs.dy, 1.2), l = Rs(s.pairs, c), u = os(t, e.width, e.height, l, {
				...a,
				maxIterations: 120
			});
			if (u.found && u.pairs && u.inliers >= Math.max(n.minInliers, s.initial * .25)) {
				if (s.age++, u.inliers < Math.max(n.minInliers * 2, s.initial * .5) || s.age >= n.refreshEvery) {
					let o = ss(t, Ro(e, {
						maxPoints: n.maxPoints,
						levels: 4
					}), a);
					if (o.found && o.pairs && o.inliers >= u.inliers) {
						let e = zs(o.pairs, n.trackPoints);
						return this.track = {
							index: s.index,
							pyr: i,
							pairs: e,
							initial: e.n,
							age: 0
						}, Ls(o, s.index, "detect", r);
					}
				}
				return this.track = {
					...s,
					pyr: i,
					pairs: u.pairs
				}, Ls(u, s.index, "track", r);
			}
			o = {
				matches: u.matches,
				inliers: u.inliers
			}, this.track = null;
		}
		let c = n.order.filter((e) => this.refs[e]);
		if (!c.length) return {
			...Fs,
			...o,
			ms: Is() - r
		};
		let l = Ro(e, {
			maxPoints: n.maxPoints,
			levels: 4
		});
		for (let e of c) {
			let t = ss(this.refs[e], l, a);
			if (t.matches > o.matches && (o = {
				matches: t.matches,
				inliers: t.inliers
			}), t.found && t.pairs) {
				let a = zs(t.pairs, n.trackPoints);
				return this.track = {
					index: e,
					pyr: i,
					pairs: a,
					initial: a.n,
					age: 0
				}, Ls(t, e, "detect", r);
			}
		}
		return {
			...Fs,
			...o,
			ms: Is() - r
		};
	}
}, Fs = {
	found: !1,
	index: -1,
	corners: null,
	matches: 0,
	inliers: 0,
	confidence: 0,
	rotation: null,
	mode: "none",
	ms: 0
}, Is = () => typeof performance < "u" ? performance.now() : Date.now();
function Ls(e, t, n, r) {
	return {
		found: !0,
		index: t,
		corners: e.corners,
		matches: e.matches,
		inliers: e.inliers,
		confidence: e.confidence,
		rotation: e.rotation,
		mode: n,
		ms: Is() - r
	};
}
function Rs(e, t) {
	let n = 0;
	for (let r = 0; r < e.n; r++) t.ok[r] && n++;
	let r = {
		sx: new Float64Array(n),
		sy: new Float64Array(n),
		dx: new Float64Array(n),
		dy: new Float64Array(n),
		n
	};
	for (let n = 0, i = 0; n < e.n; n++) t.ok[n] && (r.sx[i] = e.sx[n], r.sy[i] = e.sy[n], r.dx[i] = t.x[n], r.dy[i] = t.y[n], i++);
	return r;
}
function zs(e, t) {
	if (e.n <= t) return e;
	let n = e.n / t, r = {
		sx: new Float64Array(t),
		sy: new Float64Array(t),
		dx: new Float64Array(t),
		dy: new Float64Array(t),
		n: t
	};
	for (let i = 0; i < t; i++) {
		let t = Math.floor(i * n);
		r.sx[i] = e.sx[t], r.sy[i] = e.sy[t], r.dx[i] = e.dx[t], r.dy[i] = e.dy[t];
	}
	return r;
}
// src/addons/anchor/worker-source.ts
var Bs = "\"use strict\";(()=>{function H(e,t,o){let n=new Uint8Array(t*o),r=e.width/t,c=e.height/o,a=e.width,s=e.data;for(let i=0;i<o;i++){let f=Math.min(e.height-1.001,Math.max(0,(i+.5)*c-.5)),u=f|0,l=f-u;for(let m=0;m<t;m++){let b=Math.min(a-1.001,Math.max(0,(m+.5)*r-.5)),y=b|0,x=b-y,h=u*a+y,M=s[h]+(s[h+1]-s[h])*x,w=s[h+a]+(s[h+a+1]-s[h+a])*x;n[i*t+m]=M+(w-M)*l+.5|0}}return{data:n,width:t,height:o}}function st(e,t){let{width:o,height:n}=e;if(t<=0)return{data:e.data.slice(),width:o,height:n};let r=new Uint16Array(o*n),c=new Uint8Array(o*n),a=2*t+1;for(let i=0;i<n;i++){let f=i*o,u=0;for(let l=-t;l<=t;l++)u+=e.data[f+Math.min(o-1,Math.max(0,l))];for(let l=0;l<o;l++)r[f+l]=u,u+=e.data[f+Math.min(o-1,l+t+1)]-e.data[f+Math.max(0,l-t)]}let s=a*a;for(let i=0;i<o;i++){let f=0;for(let u=-t;u<=t;u++)f+=r[Math.min(n-1,Math.max(0,u))*o+i];for(let u=0;u<n;u++)c[u*o+i]=f/s+.5|0,f+=r[Math.min(n-1,u+t+1)*o+i]-r[Math.max(0,u-t)*o+i]}return{data:c,width:o,height:n}}var lt=1,E=8,Ut=[[0,-3],[1,-3],[2,-2],[3,-1],[3,0],[3,1],[2,2],[1,3],[0,3],[-1,3],[-2,2],[-3,1],[-3,0],[-3,-1],[-2,-2],[-1,-3]],T=15,V=T+2,S=32;function ct(e,t,o=3){let{data:n,width:r,height:c}=e,a=Ut.map(([l,m])=>m*r+l),s=new Float32Array(r*c),i=Math.max(3,o),f=new Int16Array(16);for(let l=i;l<c-i;l++)for(let m=i;m<r-i;m++){let b=l*r+m,y=n[b],x=y+t,h=y-t,M=n[b+a[0]],w=n[b+a[4]],k=n[b+a[8]],A=n[b+a[12]],p=(M>x?1:0)+(w>x?1:0)+(k>x?1:0)+(A>x?1:0),d=(M<h?1:0)+(w<h?1:0)+(k<h?1:0)+(A<h?1:0);if(p<2&&d<2)continue;for(let g=0;g<16;g++)f[g]=n[b+a[g]]-y;let P=It(f,t);P>0&&(s[b]=P)}let u=[];for(let l=i;l<c-i;l++)for(let m=i;m<r-i;m++){let b=l*r+m,y=s[b];y<=0||y<s[b-1]||y<=s[b+1]||y<s[b-r-1]||y<s[b-r]||y<s[b-r+1]||y<=s[b+r-1]||y<=s[b+r]||y<=s[b+r+1]||u.push({x:m,y:l,s:y})}return u}function It(e,t){let o=0,n=0;for(let a=0;a<25;a++)o=e[a&15]>t?o+1:0,o>n&&(n=o);let r=0;if(n>=9)r=1;else{o=0,n=0;for(let a=0;a<25;a++)o=e[a&15]<-t?o+1:0,o>n&&(n=o);n>=9&&(r=-1)}if(!r)return 0;let c=0;for(let a=0;a<16;a++){let s=e[a]*r-t;s>0&&(c+=s)}return c}var vt=(()=>{let e=[];for(let t=0;t<=T;t++)e.push(Math.floor(Math.sqrt(T*T-t*t)));return e})();function Ot(e,t,o){let{data:n,width:r}=e,c=o*r+t,a=0,s=0;for(let i=-T;i<=T;i++)s+=i*n[c+i];for(let i=1;i<=T;i++){let f=vt[i],u=0;for(let l=-f;l<=f;l++){let m=n[c+i*r+l],b=n[c-i*r+l];u+=m-b,s+=l*(m+b)}a+=i*u}return Math.atan2(a,s)}var ut=(()=>{let e=49723857,t=()=>{e=e+1831565813>>>0;let s=e;return s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296},o=()=>{let s=Math.max(1e-9,t()),i=t();return Math.sqrt(-2*Math.log(s))*Math.cos(2*Math.PI*i)},n=31/5,r=T-2,c=()=>{for(;;){let s=Math.round(o()*n),i=Math.round(o()*n);if(s*s+i*i<=r*r)return[s,i]}},a=new Int8Array(256*4);for(let s=0;s<256;s++){let i=c(),f=c();for(;i[0]===f[0]&&i[1]===f[1];)f=c();a.set([i[0],i[1],f[0],f[1]],s*4)}return a})();function Et(e){let t=[];for(let o=0;o<S;o++){let n=o/S*2*Math.PI,r=Math.cos(n),c=Math.sin(n),a=new Int32Array(512);for(let s=0;s<256;s++)for(let i=0;i<2;i++){let f=ut[s*4+i*2],u=ut[s*4+i*2+1],l=Math.round(r*f-c*u),m=Math.round(c*f+r*u);a[s*2+i]=m*e+l}t.push(a)}return t}function Lt(e){let t=e/(2*Math.PI);return(Math.round((t-Math.floor(t))*S)%S+S)%S}function Dt(e,t,o,n){if(e.length<=n)return e;e.sort((u,l)=>l.s-u.s);let r=8,c=6,a=Math.max(2,Math.ceil(n/(r*c)*2)),s=new Uint16Array(r*c),i=[],f=[];for(let u of e){let l=Math.min(c-1,u.y/o*c|0)*r+Math.min(r-1,u.x/t*r|0);if(s[l]<a){if(s[l]++,i.push(u),i.length>=n)return i}else f.push(u)}for(let u of f)if(i.push(u),i.length>=n)break;return i}function W(e,t={}){let o=Math.max(16,Math.min(4e3,t.maxPoints??600)),n=Math.max(1,Math.min(6,t.levels??4)),r=Math.max(1.1,Math.min(2,t.scale??1.4)),c=Math.max(4,Math.min(60,t.threshold??20)),a=[],s=[],i=[],f=[],u=e,l=1,m=Array.from({length:n},(h,M)=>1/Math.pow(r*r,M)),b=m.reduce((h,M)=>h+M,0);for(let h=0;h<n;h++){if(h>0){l*=r;let d=Math.round(e.width/l),P=Math.round(e.height/l);if(d<2*V+8||P<2*V+8)break;u=H(e,d,P)}let M=Math.max(8,Math.round(o*m[h]/b)),w=c,k=ct(u,w,V);for(;k.length<M&&w>5;)w=Math.max(5,Math.round(w*.6)),k=ct(u,w,V);if(t.mask&&(k=k.filter(d=>t.mask(d.x*l,d.y*l))),k=Dt(k,u.width,u.height,M),!k.length)continue;let A=st(u,2),p=Et(u.width);for(let d of k){let P=Ot(u,d.x,d.y),g=p[Lt(P)],F=d.y*u.width+d.x,R=new Uint32Array(E),I=A.data;for(let U=0;U<256;U++)I[F+g[U*2]]<I[F+g[U*2+1]]&&(R[U>>5]|=1<<(U&31));f.push(R),a.push(d.x*l+(l-1)/2),s.push(d.y*l+(l-1)/2),i.push(h)}}let y=a.length,x=new Uint32Array(y*E);return f.forEach((h,M)=>x.set(h,M*E)),{n:y,x:Float32Array.from(a),y:Float32Array.from(s),level:Uint8Array.from(i),desc:x,width:e.width,height:e.height}}function mt(e,t=3){let o=[e];for(let n=1;n<t;n++){let r=o[n-1],c=r.width>>1,a=r.height>>1;if(c<16||a<16)break;o.push(H(r,c,a))}return o}var z=(e,t,o)=>{let n=e.width,r=Math.floor(t),c=Math.floor(o),a=t-r,s=o-c,i=c*n+r,f=e.data,u=f[i]+(f[i+1]-f[i])*a,l=f[i+n]+(f[i+n+1]-f[i+n])*a;return u+(l-u)*s};function ft(e,t,o,n,r={}){let c=o.length,a=Math.max(2,Math.min(12,r.radius??6)),s=Math.max(1,r.iterations??12),i=(r.epsilon??.03)**2,f=Math.min(e.length,t.length),u=new Float32Array(c),l=new Float32Array(c),m=new Uint8Array(c),b=(2*a+1)**2,y=new Float32Array(b),x=new Float32Array(b),h=new Float32Array(b);for(let M=0;M<c;M++){let w=0,k=0,A=!0;for(let p=f-1;p>=0&&A;p--){let d=e[p],P=t[p],g=1/(1<<p),F=o[M]*g,R=n[M]*g;if(F<a+1||R<a+1||F>=d.width-a-2||R>=d.height-a-2){if(A=p>0,!A)break;w*=2,k*=2;continue}let I=0,U=0,O=0,v=0;for(let q=-a;q<=a;q++)for(let N=-a;N<=a;N++,v++){let L=F+N,D=R+q,G=(z(d,L+1,D)-z(d,L-1,D))*.5,C=(z(d,L,D+1)-z(d,L,D-1))*.5;y[v]=G,x[v]=C,h[v]=z(d,L,D),I+=G*G,U+=G*C,O+=C*C}let K=I*O-U*U,Rt=(I+O-Math.sqrt((I-O)**2+4*U*U))/(2*b);if(!(K>1e-6)||Rt<.001){A=!1;break}let _=0,Q=0;for(let q=0;q<s;q++){let N=F+w+_,L=R+k+Q;if(N<a+1||L<a+1||N>=P.width-a-2||L>=P.height-a-2){A=!1;break}let D=0,G=0;v=0;for(let Z=-a;Z<=a;Z++)for(let tt=-a;tt<=a;tt++,v++){let it=h[v]-z(P,N+tt,L+Z);D+=it*y[v],G+=it*x[v]}let C=(O*D-U*G)/K,Y=(I*G-U*D)/K;if(_+=C,Q+=Y,C*C+Y*Y<i)break}if(!A)break;p>0?(w=2*(w+_),k=2*(k+Q)):(w+=_,k+=Q)}A&&(u[M]=o[M]+w,l[M]=n[M]+k,m[M]=Number.isFinite(u[M])&&Number.isFinite(l[M])?1:0)}return{x:u,y:l,ok:m}}function yt(e,t,o,n,r=1,c={}){let a=ft(e,t,o,n,c),s=ft(t,e,a.x,a.y,c),i=r*r;for(let f=0;f<o.length;f++){if(!a.ok[f]||!s.ok[f]){a.ok[f]=0;continue}let u=s.x[f]-o[f],l=s.y[f]-n[f];u*u+l*l>i&&(a.ok[f]=0)}return a}function Gt(e){return e=e-(e>>>1&1431655765),e=(e&858993459)+(e>>>2&858993459),Math.imul(e+(e>>>4)&252645135,16843009)>>>24}function ht(e,t,o,n,r={}){let c=r.maxDistance??64,a=r.ratio??.8,s=new Int32Array(n).fill(-1),i=new Uint16Array(n).fill(65535);for(let m=0;m<t;m++){let b=m*E,y=65535,x=65535,h=-1;for(let M=0;M<n;M++){let w=M*E,k=0;for(let A=0;A<E&&(k+=Gt(e[b+A]^o[w+A]),!(k>=x));A++);k<y?(x=y,y=k,h=M):k<x&&(x=k)}h<0||y>c||y>=a*x||y<i[h]&&(i[h]=y,s[h]=m)}let f=[],u=[],l=[];for(let m=0;m<n;m++)s[m]>=0&&(f.push(s[m]),u.push(m),l.push(i[m]));return{q:Uint32Array.from(f),r:Uint32Array.from(u),d:Uint16Array.from(l),n:f.length}}function B(e,t,o){let n=e[6]*t+e[7]*o+e[8];return Math.abs(n)>1e-12?{x:(e[0]*t+e[1]*o+e[2])/n,y:(e[3]*t+e[4]*o+e[5])/n}:null}function dt(e,t){let o=new Float64Array(9);for(let n=0;n<3;n++)for(let r=0;r<3;r++)o[n*3+r]=e[n*3]*t[r]+e[n*3+1]*t[3+r]+e[n*3+2]*t[6+r];return o}function Ct(e){let[t,o,n,r,c,a,s,i,f]=e,u=c*f-a*i,l=-(r*f-a*s),m=r*i-c*s,b=t*u+o*l+n*m;if(!(Math.abs(b)>1e-15))return null;let y=new Float64Array([u,-(o*f-n*i),o*a-n*c,l,t*f-n*s,-(t*a-n*r),m,-(t*i-o*s),t*c-o*r]);for(let x=0;x<9;x++)y[x]/=b;return y}function Tt(e){if(!(Math.abs(e[8])>1e-12))return null;let t=e[8];for(let o=0;o<9;o++)e[o]/=t;return e}function Nt(e,t,o){let n=e.slice(),r=t.slice();for(let a=0;a<o;a++){let s=a,i=Math.abs(n[a*o+a]);for(let u=a+1;u<o;u++){let l=Math.abs(n[u*o+a]);l>i&&(i=l,s=u)}if(i<1e-12)return null;if(s!==a){for(let l=0;l<o;l++){let m=n[a*o+l];n[a*o+l]=n[s*o+l],n[s*o+l]=m}let u=r[a];r[a]=r[s],r[s]=u}let f=n[a*o+a];for(let u=a+1;u<o;u++){let l=n[u*o+a]/f;if(l){for(let m=a;m<o;m++)n[u*o+m]-=l*n[a*o+m];r[u]-=l*r[a]}}}let c=new Float64Array(o);for(let a=o-1;a>=0;a--){let s=r[a];for(let i=a+1;i<o;i++)s-=n[a*o+i]*c[i];c[a]=s/n[a*o+a]}return c}function bt(e,t,o){let n=o.length,r=0,c=0;for(let i=0;i<n;i++)r+=e[o[i]],c+=t[o[i]];r/=n,c/=n;let a=0;for(let i=0;i<n;i++)a+=Math.hypot(e[o[i]]-r,t[o[i]]-c);let s=a>1e-9?Math.SQRT2*n/a:1;return new Float64Array([s,0,-s*r,0,s,-s*c,0,0,1])}function xt(e,t,o,n,r){let c=r.length;if(c<4)return null;let a=bt(e,t,r),s=bt(o,n,r),i=new Float64Array(64),f=new Float64Array(8),u=new Float64Array(8),l=x=>{for(let h=0;h<8;h++){let M=u[h];if(M){f[h]+=M*x;for(let w=0;w<8;w++)i[h*8+w]+=M*u[w]}}};for(let x=0;x<c;x++){let h=r[x],M=a[0]*e[h]+a[2],w=a[4]*t[h]+a[5],k=s[0]*o[h]+s[2],A=s[4]*n[h]+s[5];u.set([M,w,1,0,0,0,-k*M,-k*w]),l(k),u.set([0,0,0,M,w,1,-A*M,-A*w]),l(A)}let m=Nt(i,f,8);if(!m)return null;let b=new Float64Array([m[0],m[1],m[2],m[3],m[4],m[5],m[6],m[7],1]),y=Ct(s);return y?Tt(dt(dt(y,b),a)):null}function j(e,t,o,n,r,c){return(o-e)*(c-t)-(n-t)*(r-e)}function pt(e,t,o,n,r,c={}){if(r<4)return null;let a=c.threshold??4,s=a*a,i=c.confidence??.995,f=c.maxIterations??600,u=c.random??Math.random,l=c.accept,m=(A,p)=>{let d=0,P=0;for(let g=0;g<r;g++){let F=A[6]*e[g]+A[7]*t[g]+A[8];if(!(F>1e-9)){p&&(p[g]=0);continue}let R=(A[0]*e[g]+A[1]*t[g]+A[2])/F-o[g],I=(A[3]*e[g]+A[4]*t[g]+A[5])/F-n[g],U=R*R+I*I,O=U<s;p&&(p[g]=O?1:0),O&&(d++,P+=U)}return[d,P]},b=null,y=0,x=1/0,h=new Int32Array(4),M=.001,w=1;for(let A=0;A<r;A++)w=Math.max(w,Math.abs(e[A]),Math.abs(t[A]));for(let A=0;A<f;A++){for(let O=0;O<4;O++){let v;do v=Math.floor(u()*r);while(h.subarray(0,O).includes(v));h[O]=v}let[p,d,P,g]=h,F=M*w*w;if(Math.abs(j(e[p],t[p],e[d],t[d],e[P],t[P]))<F||Math.abs(j(e[p],t[p],e[d],t[d],e[g],t[g]))<F||Math.abs(j(e[p],t[p],e[P],t[P],e[g],t[g]))<F||Math.abs(j(e[d],t[d],e[P],t[P],e[g],t[g]))<F)continue;let R=xt(e,t,o,n,h);if(!R||l&&!l(R))continue;let[I,U]=m(R,null);if(I>y||I===y&&U<x){b=R,y=I,x=U;let O=I/r,v=Math.log(1-Math.pow(O,4));v<0&&(f=Math.min(f,Math.ceil(Math.log(1-i)/v)))}}if(!b||y<4)return null;let k=new Uint8Array(r);m(b,k);for(let A=0;A<2;A++){let p=[];for(let R=0;R<r;R++)k[R]&&p.push(R);let d=xt(e,t,o,n,p);if(!d||l&&!l(d))break;let P=new Uint8Array(r),[g,F]=m(d,P);if(g<y)break;b=d,y=g,x=F,k.set(P)}return{h:b,inliers:k,count:y,error:Math.sqrt(x/Math.max(1,y))}}function At(e,t=1){if(e.length!==4)return!1;for(let o=0;o<4;o++){let n=e[o],r=e[(o+1)%4],c=e[(o+2)%4];if(j(n.x,n.y,r.x,r.y,c.x,c.y)*t<=0)return!1}return!0}function et(e){let t=0;for(let o=0;o<e.length;o++){let n=e[o],r=e[(o+1)%e.length];t+=n.x*r.y-r.x*n.y}return t/2}function wt(e){let t=e;if(!t||t.v!==1||t.pattern!==lt||typeof t.pts!=\"string\"||typeof t.desc!=\"string\"||!Array.isArray(t.zone)||t.zone.length!==4||!(t.width>0)||!(t.height>0))return null;try{let o=gt(t.pts),n=gt(t.desc),r=Math.min(t.n|0,o.length>>2,n.length/(E*4)|0),c=new Uint16Array(o.buffer,o.byteOffset,r*2),a=new Float32Array(r),s=new Float32Array(r);for(let u=0;u<r;u++)a[u]=c[u*2]/4,s[u]=c[u*2+1]/4;let i=new Uint32Array(n.buffer,n.byteOffset,r*E),f=Array.isArray(t.embedding)&&t.embedding.length?Float32Array.from(t.embedding.map(Number)):null;return{embedding:f&&f.every(Number.isFinite)?f:null,geo:t.geo&&Number.isFinite(+t.geo.lat)&&Number.isFinite(+t.geo.lon)?{...t.geo}:null,features:{n:r,x:a,y:s,level:new Uint8Array(r),desc:i,width:t.width,height:t.height},zone:t.zone.map(u=>({x:+u.x,y:+u.y})),up:t.up?kt(t.up):null,width:t.width,height:t.height}}catch{return null}}var qt=(e=0)=>({found:!1,h:null,corners:null,matches:e,inliers:0,error:0,confidence:0,rotation:null});function nt(e,t,o,n,r={}){let c=Math.max(6,r.minInliers??14),a={...qt(r.matches??n.n),pairs:null};if(n.n<c)return a;let s=e.zone.map(p=>({x:p.x*e.width,y:p.y*e.height})),i=Math.sign(et(s))||1,f=t*o,u={x:s.reduce((p,d)=>p+d.x,0)/4,y:s.reduce((p,d)=>p+d.y,0)/4},l=r.gravityTolerance??45,m=l>0&&e.up&&r.up?Mt(e.up,r.up):null,b=p=>{let d=e.up??{x:0,y:-1},P=Math.max(e.width,e.height)*.05,g=B(p,u.x,u.y),F=B(p,u.x+d.x*P,u.y+d.y*P);if(!g||!F)return null;let R=kt({x:F.x-g.x,y:F.y-g.y});return R?Mt(d,R):null},y=p=>{let d=[];for(let g of s){let F=B(p,g.x,g.y);if(!F)return!1;d.push(F)}if(!At(d,i))return!1;let P=Math.abs(et(d))/f;if(P<.002||P>6)return!1;if(m!==null){let g=b(p);if(g===null||Math.abs(St(g-m))>l)return!1}return!0},x=pt(n.sx,n.sy,n.dx,n.dy,n.n,{threshold:r.threshold??Math.max(3,Math.max(t,o)/160),accept:y,random:r.random,maxIterations:r.maxIterations});if(!x||x.count<c)return a;let h=s.map(p=>B(x.h,p.x,p.y)),M=r.matches??n.n,w=x.count/Math.max(1,n.n),k=Math.min(1,w*Math.min(1,x.count/(c*3))*1.5),A={sx:new Float64Array(x.count),sy:new Float64Array(x.count),dx:new Float64Array(x.count),dy:new Float64Array(x.count),n:x.count};for(let p=0,d=0;p<n.n;p++)x.inliers[p]&&(A.sx[d]=n.sx[p],A.sy[d]=n.sy[p],A.dx[d]=n.dx[p],A.dy[d]=n.dy[p],d++);return{found:w>=.2,h:x.h,corners:h,matches:M,inliers:x.count,error:x.error,confidence:Math.round(k*1e3)/1e3,rotation:b(x.h),pairs:A}}function rt(e,t,o={}){let n=ht(t.desc,t.n,e.features.desc,e.features.n,{ratio:o.ratio??.8,maxDistance:o.maxDistance??70}),r={sx:new Float64Array(n.n),sy:new Float64Array(n.n),dx:new Float64Array(n.n),dy:new Float64Array(n.n),n:n.n};for(let c=0;c<n.n;c++)r.sx[c]=e.features.x[n.r[c]],r.sy[c]=e.features.y[n.r[c]],r.dx[c]=t.x[n.q[c]],r.dy[c]=t.y[n.q[c]];return nt(e,t.width,t.height,r,{...o,matches:n.n})}function Mt(e,t){return Math.atan2(e.x*t.y-e.y*t.x,e.x*t.x+e.y*t.y)*180/Math.PI}function St(e){return((e+180)%360+360)%360-180}function kt(e){if(!e)return null;let t=Math.hypot(+e.x,+e.y);return t>1e-6?{x:+e.x/t,y:+e.y/t}:null}function gt(e){let t=atob(e),o=new ArrayBuffer(t.length+3&-4),n=new Uint8Array(o,0,t.length);for(let r=0;r<t.length;r++)n[r]=t.charCodeAt(r);return n}var zt={order:[],up:null,gravityTolerance:45,minInliers:14,maxPoints:700,trackPoints:120,refreshEvery:30},$=class{constructor(){this.refs=[];this.track=null}setReferences(t){return this.refs=t.map(o=>wt(o)),this.track=null,this.refs.filter(Boolean).length}reset(){this.track=null}get tracking(){return this.track?this.track.index:-1}process(t,o={}){let n={...zt,...o},r=X(),c=mt(t,3),a={up:n.up,gravityTolerance:n.gravityTolerance,minInliers:n.minInliers},s={matches:0,inliers:0},i=this.track;if(i&&this.refs[i.index]){let l=this.refs[i.index],m=yt(i.pyr,c,i.pairs.dx,i.pairs.dy,1.2),b=jt(i.pairs,m),y=nt(l,t.width,t.height,b,{...a,maxIterations:120});if(y.found&&y.pairs&&y.inliers>=Math.max(n.minInliers,i.initial*.25)){if(i.age++,y.inliers<Math.max(n.minInliers*2,i.initial*.5)||i.age>=n.refreshEvery){let h=rt(l,W(t,{maxPoints:n.maxPoints,levels:4}),a);if(h.found&&h.pairs&&h.inliers>=y.inliers){let M=Ft(h.pairs,n.trackPoints);return this.track={index:i.index,pyr:c,pairs:M,initial:M.n,age:0},ot(h,i.index,\"detect\",r)}}return this.track={...i,pyr:c,pairs:y.pairs},ot(y,i.index,\"track\",r)}s={matches:y.matches,inliers:y.inliers},this.track=null}let f=n.order.filter(l=>this.refs[l]);if(!f.length)return{...Pt,...s,ms:X()-r};let u=W(t,{maxPoints:n.maxPoints,levels:4});for(let l of f){let m=rt(this.refs[l],u,a);if(m.matches>s.matches&&(s={matches:m.matches,inliers:m.inliers}),m.found&&m.pairs){let b=Ft(m.pairs,n.trackPoints);return this.track={index:l,pyr:c,pairs:b,initial:b.n,age:0},ot(m,l,\"detect\",r)}}return{...Pt,...s,ms:X()-r}}},Pt={found:!1,index:-1,corners:null,matches:0,inliers:0,confidence:0,rotation:null,mode:\"none\",ms:0},X=()=>typeof performance<\"u\"?performance.now():Date.now();function ot(e,t,o,n){return{found:!0,index:t,corners:e.corners,matches:e.matches,inliers:e.inliers,confidence:e.confidence,rotation:e.rotation,mode:o,ms:X()-n}}function jt(e,t){let o=0;for(let r=0;r<e.n;r++)t.ok[r]&&o++;let n={sx:new Float64Array(o),sy:new Float64Array(o),dx:new Float64Array(o),dy:new Float64Array(o),n:o};for(let r=0,c=0;r<e.n;r++)t.ok[r]&&(n.sx[c]=e.sx[r],n.sy[c]=e.sy[r],n.dx[c]=t.x[r],n.dy[c]=t.y[r],c++);return n}function Ft(e,t){if(e.n<=t)return e;let o=e.n/t,n={sx:new Float64Array(t),sy:new Float64Array(t),dx:new Float64Array(t),dy:new Float64Array(t),n:t};for(let r=0;r<t;r++){let c=Math.floor(r*o);n.sx[r]=e.sx[c],n.sy[r]=e.sy[c],n.dx[r]=e.dx[c],n.dy[r]=e.dy[c]}return n}var at=new $,J=self;J.onmessage=e=>{let t=e.data;if(t.type===\"refs\"){J.postMessage({type:\"refs\",count:at.setReferences(t.list)});return}if(t.type===\"reset\"){at.reset();return}try{let o=at.process({data:new Uint8Array(t.data),width:t.width,height:t.height},t.opts);J.postMessage({type:\"frame\",id:t.id,result:o})}catch(o){J.postMessage({type:\"frame\",id:t.id,error:o instanceof Error?o.message:String(o)})}};})();", Vs = class e {
	constructor(e = !0) {
		this.useWorker = e, this.worker = null, this.url = null, this.main = new Ps(), this.seq = 0, this.pending = null, this.refs = [], this.engine = "main";
	}
	get busy() {
		return this.pending !== null;
	}
	static supported() {
		return typeof Worker < "u" && typeof Blob < "u" && typeof URL?.createObjectURL == "function";
	}
	setReferences(e) {
		this.refs = e;
		let t = this.main.setReferences(e);
		return this.worker && this.worker.postMessage({
			type: "refs",
			list: e
		}), t;
	}
	reset() {
		this.main.reset(), this.worker?.postMessage({ type: "reset" });
	}
	process(t, n) {
		if (this.useWorker && e.supported()) try {
			let e = this.ensure(), r = ++this.seq, i = t.data.slice();
			return new Promise((a, o) => {
				this.pending = {
					id: r,
					resolve: a,
					reject: o
				}, e.postMessage({
					type: "frame",
					id: r,
					width: t.width,
					height: t.height,
					data: i.buffer,
					opts: n
				}, [i.buffer]);
			});
		} catch {
			this.fallback();
		}
		this.engine = "main";
		try {
			return Promise.resolve(this.main.process(t, n));
		} catch (e) {
			return Promise.reject(e);
		}
	}
	dispose() {
		this.pending?.reject(/* @__PURE__ */ Error("arrêté")), this.pending = null, this.stop();
	}
	ensure() {
		if (this.worker) return this.worker;
		this.url = URL.createObjectURL(new Blob([Bs], { type: "text/javascript" }));
		let e = new Worker(this.url, { name: "sonic-anchor" });
		return e.onmessage = (e) => {
			let t = e.data;
			if (t.type !== "frame" || !this.pending || t.id !== this.pending.id) return;
			let n = this.pending;
			this.pending = null, this.engine = "worker", t.error ? n.reject(Error(t.error)) : n.resolve(t.result);
		}, e.onerror = (e) => {
			e.preventDefault?.();
			let t = this.pending;
			this.pending = null, this.fallback(), t?.reject(/* @__PURE__ */ Error("worker indisponible, analyse sur le fil principal"));
		}, e.postMessage({
			type: "refs",
			list: this.refs
		}), this.worker = e, e;
	}
	fallback() {
		this.useWorker = !1, this.stop();
	}
	stop() {
		this.worker?.terminate(), this.worker = null, this.url && URL.revokeObjectURL(this.url), this.url = null;
	}
};
// src/addons/anchor/core/steady.ts
function Hs(e, t = 3, n = .006) {
	if (e.length < t || t < 1) return null;
	let r = e.slice(-t);
	if (r.some((e) => e.length !== 4)) return null;
	for (let e = 1; e < r.length; e++) for (let t = 0; t < 4; t++) if (Math.hypot(r[e][t].x - r[e - 1][t].x, r[e][t].y - r[e - 1][t].y) > n) return null;
	let i = (e) => {
		let t = [...e].sort((e, t) => e - t), n = t.length >> 1;
		return t.length % 2 ? t[n] : (t[n - 1] + t[n]) / 2;
	}, a = [
		0,
		1,
		2,
		3
	].map((e) => ({
		x: i(r.map((t) => t[e].x)),
		y: i(r.map((t) => t[e].y))
	}));
	return {
		index: e.length - 1,
		corners: a
	};
}
// src/addons/anchor/core/gyro.ts
var Us = Math.PI / 180;
function Ws(e, t) {
	let [n, r, i, a] = e, [o, s, c, l] = t;
	return [
		a * o + n * l + r * c - i * s,
		a * s - n * c + r * l + i * o,
		a * c + n * s - r * o + i * l,
		a * l - n * o - r * s - i * c
	];
}
function Gs(e, t, n, r) {
	let i = r * Us / 2, a = Math.sin(i);
	return [
		e * a,
		t * a,
		n * a,
		Math.cos(i)
	];
}
function Ks(e) {
	return [
		-e[0],
		-e[1],
		-e[2],
		e[3]
	];
}
function qs(e, t) {
	let n = Ws(Ws(e, [
		t[0],
		t[1],
		t[2],
		0
	]), Ks(e));
	return [
		n[0],
		n[1],
		n[2]
	];
}
function Js(e, t, n, r = 0) {
	return Ws(Ws(Ws(Gs(0, 0, 1, e), Gs(1, 0, 0, t)), Gs(0, 1, 0, n)), Gs(0, 0, 1, -r));
}
function Ys(e) {
	let t = e, n = Number(t?.alpha), r = Number(t?.beta), i = Number(t?.gamma);
	return !t || t.alpha === null || t.beta === null || t.gamma === null || !Number.isFinite(n) || !Number.isFinite(r) || !Number.isFinite(i) || n === 0 && r === 0 && i === 0 ? null : Js(n, r, i, Number(t.angle) || 0);
}
function Xs(e, t, n, r, i) {
	let a = 1 / Math.max(.001, i), o = 1 / 2 / Math.tan(Math.max(10, Math.min(150, r)) * Us / 2), s = Ws(Ks(n), t), c = [];
	for (let t of e) {
		let e = qs(s, [
			(t.x - .5) * 1,
			-((t.y - .5) * a),
			-o
		]);
		if (e[2] >= -1e-6) return null;
		let n = o / -e[2];
		c.push({
			x: e[0] * n / 1 + .5,
			y: -e[1] * n / a + .5
		});
	}
	return c;
}
// src/addons/anchor/anchor.ts
var Zs = {
	status: "idle",
	error: null,
	found: !1,
	refId: null,
	index: -1,
	corners: null,
	width: 0,
	height: 0,
	matches: 0,
	inliers: 0,
	confidence: 0,
	rotation: null,
	ms: 0,
	fps: 0,
	references: 0,
	candidates: 0,
	item: null,
	similarity: null,
	gyro: !1,
	frameSeq: -1,
	latencyMs: 0,
	mode: "none",
	engine: "main",
	foundCount: 0,
	capture: null
}, Q = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.reference = "", this.gravity = "", this.gravityTolerance = 45, this.active = !1, this.control = "", this.capturePad = 1, this.captureSize = 1440, this.interval = 90, this.noWorker = !1, this.maxSize = 480, this.maxPoints = 700, this.minInliers = 14, this.smoothing = .5, this.hold = 4, this.gyroHold = 1500, this.fov = 63, this.within = "", this.embedding = "", this.top = 3, this.debug = !1, this.fit = "cover", this.outDataProvider = "", this.view = { ...Zs }, this.stateValue = { ...Zs }, this.refs = [], this.onlyIds = null, this.rawRefs = [], this.vector = null, this.up = null, this.orient = null, this.gyroRef = null, this.orientHistory = [], this.running = !1, this.timer = null, this.unsubs = [], this.startT = new D(), this.captureT = new D(), this.stopT = new D(), this.lastSeq = -1, this.current = -1, this.cursor = 0, this.misses = 0, this.smoothed = null, this.pendingCapture = null, this.analysedColor = null, this.filters = [], this.foundCount = 0, this.runner = null, this.times = [], this.loop = () => {
			if (!this.running) return;
			let e = performance.now();
			this.step().catch((e) => {
				this.publish({
					...this.stateValue,
					status: "error",
					error: e instanceof Error ? e.message : "échec de l'analyse"
				});
			}).finally(() => {
				if (!this.running) return;
				this.settleCapture();
				let t = performance.now() - e, n = this.current >= 0 ? 8 : Math.max(16, this.interval) - t;
				this.timer = setTimeout(this.loop, Math.max(8, n));
			});
		}, this.bestSimilarity = null;
	}
	static {
		this.styles = s`
    :host { display: block; position: absolute; inset: 0; pointer-events: none; }
    :host(:not([debug])) { display: none; }
    svg { width: 100%; height: 100%; display: block; }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.publish({ ...Zs }), this.active && this.start();
	}
	disconnectedCallback() {
		this.stop(), this.runner?.dispose(), this.runner = null, this.unsubs.forEach((e) => e()), this.unsubs = [], super.disconnectedCallback();
	}
	updated(e) {
		(e.has("reference") || e.has("gravity") || e.has("control") || e.has("within") || e.has("embedding")) && this.listen(), e.has("active") && (this.active ? this.start() : e.get("active") !== void 0 && this.stop());
	}
	listen() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.startT.reset(), this.stopT.reset(), this.captureT.reset(), this.reference && this.unsubs.push(E(this.reference, (e) => this.setReferences(T(e)))), this.gravity && this.unsubs.push(E(this.gravity, (e) => {
			if (this.up = Ss(e), this.orient = Ys(e), this.orient) {
				let e = performance.now();
				for (this.orientHistory.push({
					t: e,
					q: this.orient
				}); this.orientHistory.length > 2 && e - this.orientHistory[0].t > 2e3;) this.orientHistory.shift();
			}
		})), this.within && this.unsubs.push(E(this.within, (e) => {
			this.onlyIds = Qs(T(e));
		})), this.embedding && this.unsubs.push(E(this.embedding, (e) => {
			let t = e?.vector;
			this.vector = Array.isArray(t) && t.length ? T(t) : null;
		})), this.control && this.unsubs.push(E(this.control, (e) => {
			let t = e && typeof e == "object" ? e : {};
			this.startT.feed(t.start) && this.start(), this.stopT.feed(t.stop) && this.stop(), this.captureT.feed(t.capture) && this.capture();
		}));
	}
	capture() {
		let e = (this.stateValue.capture?.seq ?? 0) + 1;
		if (this.running) {
			this.pendingCapture = {
				seq: e,
				t0: performance.now(),
				shots: []
			};
			return;
		}
		let t = this.stateValue, n = ys(this, this.source)?.getFrameCanvas?.() ?? null, r = t.found && t.corners && n ? hs(n, t.corners, this.capturePad, Math.max(256, Math.min(2048, this.captureSize))) : null;
		this.publish({
			...this.stateValue,
			capture: r ? {
				...r,
				refId: t.refId,
				seq: e
			} : {
				error: t.found ? "prise de vue impossible" : "vise le mur pour le prendre en photo",
				seq: e
			}
		});
	}
	setReferences(e) {
		let t = Array.isArray(e) ? e : e ? [e] : [];
		this.refs = [], this.rawRefs = [], t.forEach((e, t) => {
			let n = e && typeof e == "object" ? e : {}, r = n.ref && typeof n.ref == "object", i = is(r ? n.ref : e);
			if (!i) return;
			let a = typeof n.id == "string" ? n.id : String(t), o = null;
			if (r && (o = { ...n }, delete o.ref), this.refs.push({
				id: a,
				ref: i,
				meta: o
			}), this.rawRefs.push(r ? n.ref : e), r && Array.isArray(n.refs)) for (let e of n.refs.slice(-4)) {
				let t = is(e);
				t && (this.refs.push({
					id: a,
					ref: t,
					meta: o
				}), this.rawRefs.push(e));
			}
		}), this.current = -1, this.cursor = 0, this.smoothed = null, this.engineRunner().setReferences(this.rawRefs);
		let n = t.filter((e) => !is(e && typeof e == "object" && e.ref && typeof e.ref == "object" ? e.ref : e)).length;
		this.publish({
			...this.stateValue,
			references: new Set(this.refs.map((e) => e.id)).size,
			error: n ? `${n} référence(s) illisible(s) ignorée(s)` : null
		});
	}
	start() {
		this.running || (this.running = !0, this.publish({
			...this.stateValue,
			status: "searching",
			error: null
		}), this.loop());
	}
	stop() {
		this.running = !1, this.timer && clearTimeout(this.timer), this.timer = null, this.smoothed = null, this.runner?.reset(), this.publish({
			...Zs,
			references: new Set(this.refs.map((e) => e.id)).size
		});
	}
	engineRunner() {
		return this.runner ??= new Vs(!this.noWorker), this.runner;
	}
	async step() {
		if (!this.refs.length) return;
		let e = ys(this, this.source);
		if (!e || !gs(e) || e.frameSeq === this.lastSeq) return;
		let t = this.engineRunner();
		if (t.busy) return;
		let n = performance.now(), r = xs(e, this.maxSize);
		if (!r) return;
		this.analysedColor = this.pendingCapture ? tc(e, Math.max(256, Math.min(2048, this.captureSize)) * (1 + 2 * Math.max(0, Math.min(2, Number(this.capturePad) || 0)))) : null;
		let i = e.frameSeq;
		this.lastSeq = i;
		let { width: a, height: o } = r.gray, s = await t.process(r.gray, {
			order: this.order(),
			up: this.up,
			gravityTolerance: this.gravityTolerance,
			minInliers: this.minInliers,
			maxPoints: this.maxPoints
		});
		this.running && (this.handle(s, i, n, a, o, t.engine), this.settleCapture());
	}
	handle(e, t, n, r, i, a) {
		let o = performance.now();
		for (this.times.push(o); this.times.length > 1 && o - this.times[0] > 2e3;) this.times.shift();
		let s = this.times.length > 1 ? Math.round((this.times.length - 1) * 1e3 / (o - this.times[0]) * 10) / 10 : 0;
		e.found && e.corners && e.index !== this.current && this.foundCount++;
		let c = {
			width: r,
			height: i,
			ms: Math.round(e.ms),
			fps: s,
			references: new Set(this.refs.map((e) => e.id)).size,
			error: null,
			candidates: new Set(this.pool().map((e) => this.refs[e].id)).size,
			similarity: this.bestSimilarity,
			frameSeq: t,
			latencyMs: Math.round(o - n),
			mode: e.mode,
			engine: a,
			foundCount: this.foundCount,
			capture: this.stateValue.capture
		};
		if (e.found && e.corners) {
			this.misses = 0;
			let t = e.corners.map((e) => ({
				x: e.x / r,
				y: e.y / i
			}));
			this.pendingCapture && this.analysedColor && (this.pendingCapture.shots.push({
				frame: this.analysedColor,
				corners: t,
				refId: this.refs[e.index]?.id ?? null
			}), this.pendingCapture.shots.length > 6 && this.pendingCapture.shots.shift()), (e.index !== this.current || !this.smoothed || $s(this.smoothed, t) > .15 || this.smoothing <= 0) && (this.filters = [], this.smoothed = t), this.smoothing > 0 && (this.filters.length || (this.filters = Array.from({ length: 8 }, () => new Ds(Math.max(.05, 2.5 * (1 - this.smoothing)), 30))), this.smoothed = t.map((e, t) => ({
				x: this.filters[t * 2].filter(e.x, o),
				y: this.filters[t * 2 + 1].filter(e.y, o)
			}))), this.current = e.index;
			let a = this.orientAt(n);
			a && (this.gyroRef = {
				q: a,
				corners: this.smoothed,
				at: n,
				aspect: r / Math.max(1, i)
			});
			let s = this.refs[e.index];
			this.publish({
				...c,
				status: "tracking",
				gyro: !1,
				found: !0,
				refId: s?.id ?? null,
				index: e.index,
				item: s?.meta ?? null,
				corners: this.smoothed.map((e) => ({
					x: ec(e.x),
					y: ec(e.y)
				})),
				matches: e.matches,
				inliers: e.inliers,
				confidence: e.confidence,
				rotation: e.rotation === null ? null : Math.round(e.rotation)
			});
			return;
		}
		this.misses++;
		let l = this.gyroPrediction(n);
		l && this.current >= 0 ? this.publish({
			...this.stateValue,
			...c,
			status: "holding",
			found: !0,
			gyro: !0,
			corners: l,
			matches: e.matches,
			inliers: e.inliers
		}) : this.smoothed && this.misses <= Math.max(0, this.hold) ? this.publish({
			...this.stateValue,
			...c,
			frameSeq: this.stateValue.frameSeq,
			latencyMs: this.stateValue.latencyMs,
			status: "holding",
			matches: e.matches,
			inliers: e.inliers
		}) : (this.current = -1, this.smoothed = null, this.filters = [], this.gyroRef = null, this.publish({
			...Zs,
			...c,
			status: "searching",
			matches: e.matches,
			inliers: e.inliers
		}));
	}
	orientAt(e) {
		let t = this.orientHistory;
		if (!t.length) return null;
		let n = t[0];
		for (let r of t) if (r.t <= e) n = r;
		else break;
		return n.q;
	}
	gyroPrediction(e) {
		let t = this.gyroRef, n = this.orientAt(e);
		if (!t || !n || !(this.gyroHold > 0) || e - t.at > this.gyroHold) return null;
		let r = Xs(t.corners, t.q, n, Number(this.fov) || 63, t.aspect);
		return !r || r.some((e) => e.x < -1 || e.x > 2 || e.y < -1 || e.y > 2) ? null : r.map((e) => ({
			x: ec(e.x),
			y: ec(e.y)
		}));
	}
	settleCapture() {
		let e = this.pendingCapture;
		if (!e) return;
		let t = e.shots, n = t.filter((e) => e.refId === t[t.length - 1]?.refId), r = Hs(n.map((e) => e.corners)), i = performance.now() - e.t0 > 1500;
		if (!r && !i) return;
		this.pendingCapture = null, this.analysedColor = null;
		let a = Math.max(256, Math.min(2048, this.captureSize)), o = n[n.length - 1], s = r ? hs(n[r.index].frame, r.corners, this.capturePad, a) : o ? hs(o.frame, o.corners, this.capturePad, a) : null;
		this.publish({
			...this.stateValue,
			capture: s ? {
				...s,
				refId: o?.refId ?? null,
				seq: e.seq,
				steady: !!r
			} : {
				error: o ? "prise de vue impossible" : "vise le mur pour le prendre en photo",
				seq: e.seq
			}
		});
	}
	candidateIds() {
		return [...new Set(this.pool().map((e) => this.refs[e].id))];
	}
	pool() {
		let e = [], t = this.onlyIds;
		return this.refs.forEach((n, r) => {
			let i = typeof n.meta?.lat == "number" || typeof n.ref.geo?.lat == "number";
			(!t || !t.size || !i || n.id !== null && t.has(n.id)) && e.push(r);
		}), e;
	}
	order() {
		let e = this.pool();
		if (!e.length) return [];
		let t = [];
		this.current >= 0 && e.includes(this.current) && t.push(this.current);
		let n = e;
		if (this.bestSimilarity = null, this.vector) {
			let r = this.vector, i = e.map((e) => ({
				i: e,
				s: this.refs[e].ref.embedding ? cs(r, this.refs[e].ref.embedding) : -2
			}));
			i.sort((e, t) => t.s - e.s), n = i.map((e) => e.i), i[0].s > -2 && (this.bestSimilarity = Math.round(i[0].s * 1e3) / 1e3);
			let a = Math.max(1, Math.min(n.length, this.top)), o = this.cursor++, s = o % 3 != 2 || n.length <= a ? n[(o | 0) % a] : n[a + o % (n.length - a)];
			return t.includes(s) || t.push(s), t;
		}
		let r = n[this.cursor++ % n.length];
		return t.includes(r) || t.push(r), t;
	}
	publish(e) {
		this.stateValue = e, this.debug && (this.view = e);
		let t = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		t && y(t, e), this.dispatchEvent(new CustomEvent("anchor-state", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		let e = this.view;
		if (!this.debug || !e.corners || !e.width) return l;
		let t = e.corners.map((t) => `${t.x * e.width},${t.y * e.height}`).join(" "), n = Math.max(1, e.width / 200);
		return u`<svg viewBox="0 0 ${e.width} ${e.height}" preserveAspectRatio=${this.fit === "contain" ? "xMidYMid meet" : "xMidYMid slice"}>
      <polygon points=${t} fill="none" stroke=${e.status === "tracking" ? "#3ddc97" : "#f5c400"} stroke-width=${n * 2} stroke-linejoin="round"></polygon>
      <circle cx=${e.corners[0].x * e.width} cy=${e.corners[0].y * e.height} r=${n * 4} fill="#3ddc97"></circle>
    </svg>`;
	}
};
I([f({ type: String })], Q.prototype, "source", void 0), I([f({ type: String })], Q.prototype, "reference", void 0), I([f({ type: String })], Q.prototype, "gravity", void 0), I([f({
	type: Number,
	attribute: "gravity-tolerance"
})], Q.prototype, "gravityTolerance", void 0), I([f({ type: Boolean })], Q.prototype, "active", void 0), I([f({ type: String })], Q.prototype, "control", void 0), I([f({
	type: Number,
	attribute: "capture-pad"
})], Q.prototype, "capturePad", void 0), I([f({
	type: Number,
	attribute: "capture-size"
})], Q.prototype, "captureSize", void 0), I([f({ type: Number })], Q.prototype, "interval", void 0), I([f({
	type: Boolean,
	attribute: "no-worker"
})], Q.prototype, "noWorker", void 0), I([f({
	type: Number,
	attribute: "max-size"
})], Q.prototype, "maxSize", void 0), I([f({
	type: Number,
	attribute: "max-points"
})], Q.prototype, "maxPoints", void 0), I([f({
	type: Number,
	attribute: "min-inliers"
})], Q.prototype, "minInliers", void 0), I([f({ type: Number })], Q.prototype, "smoothing", void 0), I([f({ type: Number })], Q.prototype, "hold", void 0), I([f({
	type: Number,
	attribute: "gyro-hold"
})], Q.prototype, "gyroHold", void 0), I([f({ type: Number })], Q.prototype, "fov", void 0), I([f({ type: String })], Q.prototype, "within", void 0), I([f({ type: String })], Q.prototype, "embedding", void 0), I([f({ type: Number })], Q.prototype, "top", void 0), I([f({
	type: Boolean,
	reflect: !0
})], Q.prototype, "debug", void 0), I([f({ type: String })], Q.prototype, "fit", void 0), I([f({
	type: String,
	attribute: "out-data-provider"
})], Q.prototype, "outDataProvider", void 0), I([m()], Q.prototype, "view", void 0), Q = I([d("sonic-anchor")], Q);
function Qs(e) {
	let t = Array.isArray(e) ? e : e && typeof e == "object" && Array.isArray(e.nearby) ? e.nearby : null;
	if (!t) return null;
	let n = /* @__PURE__ */ new Set();
	for (let e of t) typeof e == "string" ? n.add(e) : e && typeof e == "object" && typeof e.id == "string" && n.add(e.id);
	return n;
}
function $s(e, t) {
	let n = 0;
	for (let r = 0; r < e.length; r++) n = Math.max(n, Math.hypot(e[r].x - t[r].x, e[r].y - t[r].y));
	return n;
}
var ec = (e) => Math.round(e * 1e4) / 1e4;
function tc(e, t) {
	let n = e.getFrameCanvas?.() ?? null;
	if (!n || !n.width || !n.height) return null;
	let r = Math.min(1, Math.min(4096, t) / Math.max(n.width, n.height)), i = document.createElement("canvas");
	i.width = Math.max(1, Math.round(n.width * r)), i.height = Math.max(1, Math.round(n.height * r));
	let a = i.getContext("2d");
	return a ? (a.drawImage(n, 0, 0, i.width, i.height), i) : null;
}
// src/addons/anchor/anchor-view.ts
function nc(e, t, n, r, i) {
	if (!(e > 0) || !(t > 0)) return {
		x: 0,
		y: 0,
		w: n,
		h: r
	};
	let a = i === "contain" ? Math.min(n / e, r / t) : Math.max(n / e, r / t), o = e * a, s = t * a;
	return {
		x: (n - o) / 2,
		y: (r - s) / 2,
		w: o,
		h: s
	};
}
function rc(e, t, n) {
	let r = Qo(n);
	return r ? $o(Ho(r, new Float64Array([
		1 / e,
		0,
		0,
		0,
		1 / t,
		0,
		0,
		0,
		1
	]))) : null;
}
var $ = class extends o {
	constructor(...e) {
		super(...e), this.anchor = "", this.fit = "cover", this.contentWidth = 800, this.contentHeight = 600, this.fade = 180, this.interactive = !1, this.unsub = null, this.last = {
			corners: null,
			width: 0,
			height: 0,
			found: !1
		}, this.ro = null;
	}
	static {
		this.styles = s`
    :host { position: absolute; inset: 0; overflow: hidden; pointer-events: none; display: block; }
    .plane { position: absolute; left: 0; top: 0; transform-origin: 0 0; opacity: 0; will-change: transform, opacity; }
    :host([interactive]) .plane.on { pointer-events: auto; }
    ::slotted(*) { width: 100%; height: 100%; display: block; box-sizing: border-box; }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), typeof ResizeObserver < "u" && (this.ro = new ResizeObserver(() => this.apply()), this.ro.observe(this));
	}
	disconnectedCallback() {
		this.unsub?.(), this.unsub = null, this.ro?.disconnect(), this.ro = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("anchor") && (this.unsub?.(), this.unsub = this.anchor ? E(this.anchor, (e) => this.onState(T(e))) : null), (e.has("fit") || e.has("contentWidth") || e.has("contentHeight") || e.has("fade")) && this.apply();
	}
	onState(e) {
		let t = e && typeof e == "object" ? e : {}, n = Array.isArray(t.corners) && t.corners.length === 4 ? t.corners : null;
		this.last = {
			corners: n,
			width: Number(t.width) || 0,
			height: Number(t.height) || 0,
			found: !!t.found && !!n
		}, this.apply();
	}
	transformFor(e, t) {
		let { corners: n, width: r, height: i, found: a } = this.last;
		if (!a || !n) return null;
		let o = nc(r, i, e, t, this.fit === "contain" ? "contain" : "cover"), s = n.map((e) => ({
			x: o.x + e.x * o.w,
			y: o.y + e.y * o.h
		}));
		return rc(Math.max(1, this.contentWidth), Math.max(1, this.contentHeight), s);
	}
	apply() {
		let e = this.plane;
		if (!e) return;
		let t = Math.max(1, this.contentWidth), n = Math.max(1, this.contentHeight);
		e.style.width = `${t}px`, e.style.height = `${n}px`, e.style.transition = `opacity ${Math.max(0, this.fade)}ms ease`;
		let r = this.transformFor(this.clientWidth, this.clientHeight);
		r && (e.style.transform = r), e.style.opacity = r ? "1" : "0", e.classList.toggle("on", !!r);
	}
	render() {
		return c`<div class="plane" part="plane"><slot></slot></div>`;
	}
};
I([f({ type: String })], $.prototype, "anchor", void 0), I([f({ type: String })], $.prototype, "fit", void 0), I([f({
	type: Number,
	attribute: "content-width"
})], $.prototype, "contentWidth", void 0), I([f({
	type: Number,
	attribute: "content-height"
})], $.prototype, "contentHeight", void 0), I([f({ type: Number })], $.prototype, "fade", void 0), I([f({
	type: Boolean,
	reflect: !0
})], $.prototype, "interactive", void 0), I([p(".plane")], $.prototype, "plane", void 0), $ = I([d("sonic-anchor-view")], $);
export { To as PATTERN_VERSION, Q as SonicAnchor, Z as SonicAnchorRef, $ as SonicAnchorView, Vo as apply, wo as boxBlur, ns as buildReference, is as decodeReference, Ro as extractFeatures, qo as fitHomography, nc as fitRect, ss as locate, Bo as matchDescriptors, ts as orderQuad, rc as projectionMatrix, Yo as ransacHomography, rs as referenceFromFeatures, Co as resizeGray, Qo as squareToQuad, $o as toCssMatrix3d, So as toGray, _s as upInImage };
