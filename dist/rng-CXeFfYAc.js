// src/shared/monde/edit.ts
var e = (e) => !!e && typeof e == "object" && !Array.isArray(e), t = [
	"stack",
	"grid",
	"scatter",
	"copies"
];
function n(t, n, r) {
	let i = t.findIndex((t) => e(t) && t.name === n);
	if (i >= 0) return i;
	if (typeof r == "number" && Number.isInteger(r) && r >= 0 && r < t.length) {
		let n = t[r];
		if (e(n) && !n.name) return r;
	}
	return -1;
}
function r(r, a) {
	if (e(r) && e(a) && e(a.ouverture)) return i(r, a.ouverture);
	if (!e(r) || !e(a) || !Array.isArray(r.place)) return r;
	let o = typeof a.objectId == "string" ? a.objectId : "", s = a.place;
	if (!o || !e(s)) return r;
	let c = n(r.place, o, a.src);
	if (c < 0) return r;
	let l = r.place[c];
	if (t.some((e) => l[e] !== void 0)) return r;
	let u = { ...l };
	u.name ||= o;
	for (let e of [
		"on",
		"against",
		"at",
		"rot"
	]) e in s && (s[e] === null ? delete u[e] : u[e] = s[e]);
	let d = r.place.slice();
	return d[c] = u, {
		...r,
		place: d
	};
}
function i(t, n) {
	let r = t.ouvertures, i = n.index;
	if (!Array.isArray(r) || typeof i != "number" || !Number.isInteger(i) || i < 0 || i >= r.length || !e(r[i]) || typeof n.bord != "number" || typeof n.at != "number" || !Number.isFinite(n.at)) return t;
	let a = r.slice();
	return a[i] = {
		...r[i],
		bord: n.bord,
		at: n.at
	}, {
		...t,
		ouvertures: a
	};
}
function a(t, n) {
	if (!e(t) || !Array.isArray(t.ouvertures)) return -1;
	let r = {};
	return t.ouvertures.findIndex((t) => {
		if (!e(t)) return !1;
		let i = typeof t.model == "string" ? t.model : typeof t.type == "string" ? t.type : "", a = r[i] = (r[i] ?? -1) + 1;
		return (typeof t.name == "string" && t.name ? t.name : `${i}${a}`) === n;
	});
}
function o(t, n, r) {
	let i = a(t, n);
	if (i < 0) return t;
	let o = t.ouvertures, s = o[i], c = { ...e(s.params) ? s.params : {} };
	for (let [e, t] of Object.entries(r)) e !== "largeur" && e !== "hauteur" && (t === null ? delete c[e] : (typeof t == "number" || typeof t == "string" || typeof t == "boolean") && (c[e] = t));
	let l = o.slice();
	return l[i] = {
		...s,
		params: c
	}, {
		...t,
		ouvertures: l
	};
}
function s(e) {
	return (typeof e.on == "string" && e.on !== "sol" ? e.on : typeof e.against == "string" ? e.against : "").split("@")[0];
}
function c(t, r, i) {
	if (!e(t) || !Array.isArray(t.place) || typeof r != "string" || !r) return t;
	let a = n(t.place, r, i);
	if (a < 0) return t;
	let o = /* @__PURE__ */ new Set([a]), c = /* @__PURE__ */ new Set([r]);
	for (let n = !0, r = 0; n && r < 8; r++) n = !1, t.place.forEach((t, r) => {
		!o.has(r) && e(t) && c.has(s(t)) && (o.add(r), typeof t.name == "string" && t.name && c.add(t.name), n = !0);
	});
	return {
		...t,
		place: t.place.filter((e, t) => !o.has(t))
	};
}
function l(t, n) {
	let r = /* @__PURE__ */ new Set();
	if (e(t) && Array.isArray(t.place)) for (let n of t.place) e(n) && typeof n.name == "string" && r.add(n.name);
	let i = n.replace(/[^\w-]/g, "") || "objet", a = 1;
	for (; r.has(`${i}${a}`);) a++;
	return `${i}${a}`;
}
function u(r, i, a, s) {
	if (!e(r) || typeof i != "string" || !i || !e(a)) return r;
	let c = Array.isArray(r.place) ? n(r.place, i, s) : -1;
	if (c < 0) return o(r, i, a);
	if (!Array.isArray(r.place)) return r;
	let l = r.place[c], u = {
		...l,
		params: { ...e(l.params) ? l.params : {} }
	};
	!u.name && !t.some((e) => l[e] !== void 0) && (u.name = i);
	let d = u.params;
	for (let [e, t] of Object.entries(a)) t === null ? delete d[e] : (typeof t == "number" || typeof t == "string" || typeof t == "boolean") && (d[e] = t);
	let f = r.place.slice();
	return f[c] = u, {
		...r,
		place: f
	};
}
// src/shared/noise.ts
var d = /* @__PURE__ */ new Uint8Array(512);
(() => {
	let e = Array.from({ length: 256 }, (e, t) => t), t = 1337;
	for (let n = 255; n > 0; n--) {
		t = Math.imul(t, 1664525) + 1013904223 >>> 0;
		let r = t % (n + 1);
		[e[n], e[r]] = [e[r], e[n]];
	}
	for (let t = 0; t < 512; t++) d[t] = e[t & 255];
})();
var f = (e) => e * e * e * (e * (e * 6 - 15) + 10), p = (e, t, n) => e + (t - e) * n;
function m(e, t, n, r) {
	let i = e & 15, a = i < 8 ? t : n, o = i < 4 ? n : i === 12 || i === 14 ? t : r;
	return (i & 1 ? -a : a) + (i & 2 ? -o : o);
}
function h(e, t, n) {
	let r = Math.floor(e) & 255, i = Math.floor(t) & 255, a = Math.floor(n) & 255;
	e -= Math.floor(e), t -= Math.floor(t), n -= Math.floor(n);
	let o = f(e), s = f(t), c = f(n), l = d[r] + i, u = d[l] + a, h = d[l + 1] + a, g = d[r + 1] + i, _ = d[g] + a, v = d[g + 1] + a;
	return p(p(p(m(d[u], e, t, n), m(d[_], e - 1, t, n), o), p(m(d[h], e, t - 1, n), m(d[v], e - 1, t - 1, n), o), s), p(p(m(d[u + 1], e, t, n - 1), m(d[_ + 1], e - 1, t, n - 1), o), p(m(d[h + 1], e, t - 1, n - 1), m(d[v + 1], e - 1, t - 1, n - 1), o), s), c);
}
function g(e, t) {
	return h(e, t, .5);
}
function _(e, t, n, r = 4, i = 2, a = .5) {
	let o = 1, s = 1, c = 0, l = 0;
	for (let u = 0; u < r; u++) c += o * h(e * s + u * 17.1, t * s - u * 9.3, n * s + u * 3.7), l += o, o *= a, s *= i;
	return c / l;
}
var v = (e, t, n = 4, r = 2, i = .5) => _(e, t, .37, n, r, i);
function y(e, t, n = 4) {
	let r = .5, i = 1, a = 0, o = 0;
	for (let s = 0; s < n; s++) {
		let n = 1 - Math.abs(h(e * i + s * 31.7, t * i + s * 11.1, .21));
		a += r * n * n, o += r, r *= .5, i *= 2;
	}
	return a / o;
}
function b(e, t, n = .8, r = 4) {
	let i = v(e + 1.7, t + 9.2, 3), a = v(e + 8.3, t + 2.8, 3);
	return v(e + n * i, t + n * a, r);
}
// src/shared/rng.ts
function x(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t ^= t >>> 16, t = Math.imul(t, 2246822507), t ^= t >>> 13, t = Math.imul(t, 3266489909), t ^= t >>> 16, t >>> 0;
}
var S = class e {
	constructor(e = 1) {
		this.key = String(e);
		let t = x(this.key);
		this.s0 = t, this.s1 = x(this.key + "/a"), this.s2 = x(this.key + "/b"), this.s3 = 1;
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
};
export { y as a, u as c, g as i, r as l, x as n, b as o, _ as r, l as s, S as t, c as u };
