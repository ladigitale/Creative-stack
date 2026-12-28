// src/shared/monde/math.ts
var e = Math.PI / 180;
function t() {
	let e = /* @__PURE__ */ new Float32Array(16);
	return e[0] = e[5] = e[10] = e[15] = 1, e;
}
function n(e, t, n) {
	let r = t[0], i = t[1], a = t[2], o = t[3], s = t[4], c = t[5], l = t[6], u = t[7], d = t[8], f = t[9], p = t[10], m = t[11], h = t[12], g = t[13], _ = t[14], v = t[15];
	for (let t = 0; t < 4; t++) {
		let y = n[t * 4], b = n[t * 4 + 1], x = n[t * 4 + 2], S = n[t * 4 + 3];
		e[t * 4] = r * y + s * b + d * x + h * S, e[t * 4 + 1] = i * y + c * b + f * x + g * S, e[t * 4 + 2] = a * y + l * b + p * x + _ * S, e[t * 4 + 3] = o * y + u * b + m * x + v * S;
	}
	return e;
}
function r(e, t, n, r, i, a, o, s, c, l) {
	let u = Math.cos(i), d = Math.sin(i), f = Math.cos(a), p = Math.sin(a), m = Math.cos(o), h = Math.sin(o), g = u * m, _ = u * h, v = d * m, y = d * h;
	return e[0] = f * m * s, e[1] = (_ + v * p) * s, e[2] = (y - g * p) * s, e[3] = 0, e[4] = -f * h * c, e[5] = (g - y * p) * c, e[6] = (v + _ * p) * c, e[7] = 0, e[8] = p * l, e[9] = -d * f * l, e[10] = u * f * l, e[11] = 0, e[12] = t, e[13] = n, e[14] = r, e[15] = 1, e;
}
function i(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t ^= t >>> 16, t = Math.imul(t, 2246822507), t ^= t >>> 13, t = Math.imul(t, 3266489909), t ^= t >>> 16, t >>> 0;
}
var a = class {
	constructor(e) {
		this.s = i(String(e)) || 1;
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
function o(e, t) {
	let n = c(e);
	if (n === null) return e;
	let r = (e) => Math.round(t >= 0 ? e + (255 - e) * t : e * (1 + t)), i = r(n >> 16 & 255), a = r(n >> 8 & 255), o = r(n & 255);
	return `#${(i << 16 | a << 8 | o).toString(16).padStart(6, "0")}`;
}
function s(e, t, n) {
	let r = c(e), i = c(t);
	if (r === null || i === null) return e;
	let a = (e) => Math.round((r >> e & 255) * (1 - n) + (i >> e & 255) * n);
	return `#${(a(16) << 16 | a(8) << 8 | a(0)).toString(16).padStart(6, "0")}`;
}
function c(e) {
	let t = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(e.trim());
	if (!t) return null;
	let n = t[1];
	return n.length === 3 && (n = n[0] + n[0] + n[1] + n[1] + n[2] + n[2]), parseInt(n, 16);
}
// src/shared/sim/hair.ts
var l = [
	"longs",
	"courts",
	"frange",
	"queue",
	"herisses"
], u = 5;
function d(e, t) {
	if (e == null || e === !1) return null;
	let n = e === !0 ? {} : typeof e == "string" ? { coupe: e } : e && typeof e == "object" ? e : {}, r = String(n.coupe ?? n.cut ?? "longs").toLowerCase().replace("é", "e"), i = l.includes(r) ? r : null;
	i || t(`cheveux : coupe « ${r} » inconnue (${l.join(", ")})`);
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
function f(e, t, n) {
	let r = [], i = new a(`cheveux${e.count}${e.cut}`);
	for (let a = 0; a < e.count; a++) {
		let o = (a + .5) / e.count, s, c, l = Math.PI * (3 - Math.sqrt(5));
		if (e.cut === "queue") {
			s = .15 + .25 * Math.sqrt(o), c = a * l;
			let u = [
				Math.sin(s) * Math.cos(c) * .4,
				Math.cos(s) * .2 + .25,
				-.9
			], d = Math.hypot(u[0], u[1], u[2]), f = [
				u[0] / d,
				u[1] / d,
				u[2] / d
			];
			r.push({
				p: [
					t[0] + f[0] * n,
					t[1] + f[1] * n,
					t[2] + f[2] * n
				],
				d: [
					f[0] * .3,
					-.2,
					-1
				],
				len: e.length * (1 - e.spread * i.next())
			});
			continue;
		}
		s = Math.acos(1 - o * (e.cut === "frange" ? .6 : 1.15)), c = a * l;
		let u = [
			Math.sin(s) * Math.cos(c),
			Math.cos(s),
			Math.sin(s) * Math.sin(c)
		];
		if (e.cut !== "frange" && u[2] > .35 && u[1] < .75 || e.cut === "frange" && u[2] < -.1) continue;
		let d = e.cut === "herisses" ? u : e.cut === "frange" ? [
			u[0] * .35,
			-1,
			u[2] * .35 + .45
		] : [
			u[0] * (e.cut === "courts" ? .6 : .3),
			-1 + Math.max(0, u[1]) * .4,
			u[2] * .3 - .35
		];
		r.push({
			p: [
				t[0] + u[0] * n,
				t[1] + u[1] * n,
				t[2] + u[2] * n
			],
			d,
			len: e.length * (1 - e.spread * i.next())
		});
	}
	return r;
}
var p = class {
	constructor(e, t, n) {
		this.spec = e, this.head = t, this.radius = n, this.per = 6, this.started = !1, this.acc = 0, this.t = 0;
		let r = f(e, t, n);
		this.strands = r.length, this.pos = new Float32Array(r.length * this.per * 3), this.prev = new Float32Array(this.pos.length), this.root = new Float32Array(r.length * 3), this.dir = new Float32Array(r.length * 3), this.seg = new Float32Array(r.length), r.forEach((e, t) => {
			this.root.set(e.p, t * 3);
			let n = Math.hypot(e.d[0], e.d[1], e.d[2]) || 1;
			this.dir.set([
				e.d[0] / n,
				e.d[1] / n,
				e.d[2] / n
			], t * 3), this.seg[t] = e.len / u;
		});
	}
	local(e, t, n, r, i, a, o = !1) {
		let s = +!o;
		i[a] = e[0] * t + e[4] * n + e[8] * r + e[12] * s, i[a + 1] = e[1] * t + e[5] * n + e[9] * r + e[13] * s, i[a + 2] = e[2] * t + e[6] * n + e[10] * r + e[14] * s;
	}
	transformAll(e) {
		for (let t of [this.pos, this.prev]) for (let n = 0; n < t.length; n += 3) {
			let r = t[n], i = t[n + 1], a = t[n + 2];
			t[n] = e[0] * r + e[4] * i + e[8] * a + e[12], t[n + 1] = e[1] * r + e[5] * i + e[9] * a + e[13], t[n + 2] = e[2] * r + e[6] * i + e[10] * a + e[14];
		}
	}
	reset(e) {
		let t = /* @__PURE__ */ new Float32Array(3), n = /* @__PURE__ */ new Float32Array(3);
		for (let r = 0; r < this.strands; r++) {
			this.local(e, this.root[r * 3], this.root[r * 3 + 1], this.root[r * 3 + 2], t, 0), this.local(e, this.dir[r * 3], this.dir[r * 3 + 1], this.dir[r * 3 + 2], n, 0, !0);
			let i = Math.hypot(n[0], n[1], n[2]) || 1;
			for (let e = 0; e < this.per; e++) {
				let a = (r * this.per + e) * 3, o = Math.min(1, e / 2);
				this.pos[a] = t[0] + n[0] / i * this.seg[r] * e * (1 - o * .5), this.pos[a + 1] = t[1] + n[1] / i * this.seg[r] * e * (1 - o) - this.seg[r] * e * o * .8, this.pos[a + 2] = t[2] + n[2] / i * this.seg[r] * e * (1 - o * .5);
			}
		}
		this.prev.set(this.pos), this.started = !0;
	}
	step(e, t, n, r, i = null) {
		if (!this.started) return this.reset(t), !0;
		let a = 1 / 60;
		this.acc = Math.min(this.acc + e, a * 3);
		let o = !1;
		for (; this.acc >= a;) this.acc -= a, this.t += a, this.tick(a, t, n, r, i), o = !0;
		return o;
	}
	tick(e, t, n, r, i) {
		let a = this.pos, o = this.prev, s = this.per, c = this.spec, l = /* @__PURE__ */ new Float32Array(3), u = /* @__PURE__ */ new Float32Array(3), d = /* @__PURE__ */ new Float32Array(3);
		this.local(t, this.head[0], this.head[1], this.head[2], d, 0);
		let f = Math.hypot(t[0], t[1], t[2]), p = this.radius * f, m = .6 + .4 * Math.sin(this.t * 1.9) * Math.sin(this.t * .51 + 2);
		for (let h = 0; h < this.strands; h++) {
			this.local(t, this.root[h * 3], this.root[h * 3 + 1], this.root[h * 3 + 2], l, 0), this.local(t, this.dir[h * 3], this.dir[h * 3 + 1], this.dir[h * 3 + 2], u, 0, !0);
			let g = Math.hypot(u[0], u[1], u[2]) || 1, _ = this.seg[h] * f, v = h * s * 3;
			a[v] = o[v] = l[0], a[v + 1] = o[v + 1] = l[1], a[v + 2] = o[v + 2] = l[2];
			for (let t = 1; t < s; t++) {
				let i = v + t * 3, s = a[i], l = a[i + 1], u = a[i + 2], d = c.wind * m * (.7 + .3 * Math.sin(this.t * 5 + h * 1.7 + t)), f = (s - o[i]) * .96, p = (l - o[i + 1]) * .96, g = (u - o[i + 2]) * .96;
				o[i] = s, o[i + 1] = l, o[i + 2] = u, a[i] = s + f + (n[0] + r[0] * d * 2) * e * e, a[i + 1] = l + p + (n[1] + r[1] * d * 2) * e * e, a[i + 2] = u + g + (n[2] + r[2] * d * 2) * e * e;
			}
			for (let e = 0; e < 3; e++) for (let e = 1; e < s; e++) {
				let t = v + (e - 1) * 3, n = v + e * 3, r = 1 - (e - 1) / (s - 1), o = c.stiffness * c.stiffness * .45 * r * r;
				if (o > 0) {
					let e = a[t] + u[0] / g * _, r = a[t + 1] + u[1] / g * _, i = a[t + 2] + u[2] / g * _;
					a[n] += (e - a[n]) * o, a[n + 1] += (r - a[n + 1]) * o, a[n + 2] += (i - a[n + 2]) * o;
				}
				let l = a[n] - a[t], f = a[n + 1] - a[t + 1], m = a[n + 2] - a[t + 2], h = Math.hypot(l, f, m) || 1e-6, y = (h - _) / h;
				a[n] -= l * y, a[n + 1] -= f * y, a[n + 2] -= m * y;
				let b = a[n] - d[0], x = a[n + 1] - d[1], S = a[n + 2] - d[2], C = Math.hypot(b, x, S), w = p + c.width * .4;
				if (C < w && C > 1e-6 && (a[n] = d[0] + b / C * w, a[n + 1] = d[1] + x / C * w, a[n + 2] = d[2] + S / C * w), i) for (let e = 0; e < i.length; e += 4) {
					let t = a[n] - i[e], r = a[n + 1] - i[e + 1], o = a[n + 2] - i[e + 2], s = i[e + 3] + c.width * .3, l = t * t + r * r + o * o;
					if (l < s * s && l > 1e-10) {
						let c = s / Math.sqrt(l);
						a[n] = i[e] + t * c, a[n + 1] = i[e + 1] + r * c, a[n + 2] = i[e + 2] + o * c;
					}
				}
			}
		}
	}
	waveAt(e, t) {
		return Math.sin(t * 1.9 + e * 2.3) * this.spec.wave * this.spec.width * 1.5;
	}
}, m = [
	"haut",
	"bas",
	"gauche",
	"droite",
	"avant",
	"arriere"
], h = {
	top: "haut",
	bottom: "bas",
	left: "gauche",
	right: "droite",
	front: "avant",
	back: "arriere",
	arrière: "arriere"
};
function g(e, t) {
	if (e == null || e === !1) return null;
	let n = e === !0 ? {} : typeof e == "string" ? { type: e } : e && typeof e == "object" ? e : {}, r = String(n.type ?? "tissu").toLowerCase(), i = r === "jupe" || r === "skirt" || r === "robe" || r === "tube" || r === "manche" ? "jupe" : r === "tissu" || r === "cloth" || r === "cape" || r === "drapeau" ? "tissu" : r === "chaine" || r === "chaîne" || r === "chain" || r === "corde" || r === "queue" || r === "meche" || r === "mèche" ? "chaine" : null;
	if (!i) return t(`souple : type « ${r} » inconnu (tissu, jupe, chaine)`), null;
	let a = String(n.attache ?? n.pin ?? "haut").toLowerCase(), o = m.includes(a) ? a : h[a];
	o || t(`souple : attache « ${a} » inconnue (${m.join(", ")})`);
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
var _ = {
	haut: [1, 1],
	bas: [1, -1],
	droite: [0, 1],
	gauche: [0, -1],
	avant: [2, 1],
	arriere: [2, -1]
}, v = class {
	constructor(e, t) {
		this.spec = e, this.started = !1, this.acc = 0, this.t = 0;
		let [n, r] = _[e.pin], i = [], a = [], o = [], s = [], c = .08 + .5 * e.stiffness, l = .05 + .6 * e.stiffness;
		if (e.kind === "jupe") {
			let u = [
				0,
				1,
				2
			].filter((e) => e !== n), d = e.segments + 1, f = Math.max(8, Math.min(24, e.segments * 2));
			this.cols = f, this.rows = d, this.radius = 0;
			for (let o = 0; o < d; o++) for (let s = 0; s < f; s++) {
				let c = s / f * Math.PI * 2, l = 1 + ((e.flare ?? 1) - 1) * (o / (d - 1)), p = [
					t.c[0],
					t.c[1],
					t.c[2]
				];
				p[n] = t.c[n] + r * t.h[n] * (1 - 2 * o / (d - 1)), p[u[0]] = t.c[u[0]] + Math.cos(c) * t.h[u[0]] * l, p[u[1]] = t.c[u[1]] + Math.sin(c) * t.h[u[1]] * l, i.push(...p), a.push(+(o === 0));
			}
			let p = (e, t) => e * f + (t % f + f) % f;
			for (let t = 0; t < d; t++) for (let n = 0; n < f; n++) o.push(p(t, n), p(t, n + 1)), s.push(1), t + 1 < d && (o.push(p(t, n), p(t + 1, n)), s.push(1)), t + 1 < d && (o.push(p(t, n), p(t + 1, n + 1), p(t, n + 1), p(t + 1, n)), s.push(c, c)), t + 2 < d && (o.push(p(t, n), p(t + 2, n)), s.push(l)), n < f / 2 && (o.push(p(t, n), p(t, n + f / 2)), s.push(.05 + .2 * e.stiffness));
		} else if (e.kind === "tissu") {
			let u = [
				0,
				1,
				2
			].filter((e) => e !== n), d = t.h[u[0]] >= t.h[u[1]] ? u[0] : u[1], f = e.segments + 1, p = Math.max(e.curl ? 7 : e.pleats ? 9 : 2, Math.min(16, Math.round(e.segments * t.h[d] / Math.max(.001, t.h[n])) + 1));
			this.cols = p, this.rows = f, this.radius = 0;
			for (let o = 0; o < f; o++) for (let s = 0; s < p; s++) {
				let c = [
					t.c[0],
					t.c[1],
					t.c[2]
				];
				if (c[n] = t.c[n] + r * t.h[n] * (1 - 2 * o / (f - 1)), c[d] = t.c[d] - t.h[d] + 2 * t.h[d] * s / (p - 1), e.pleats && (c[3 - n - d] += e.pleats * (s % 2 ? 1 : -1)), e.curl) {
					let t = 3 - n - d, r = 2 * s / (p - 1) - 1;
					c[t] += e.curl * r * r;
				}
				i.push(...c), a.push(+(o === 0));
			}
			let m = (e, t) => e * p + t;
			for (let e = 0; e < f; e++) for (let t = 0; t < p; t++) t + 1 < p && (o.push(m(e, t), m(e, t + 1)), s.push(1)), e + 1 < f && (o.push(m(e, t), m(e + 1, t)), s.push(1)), e + 1 < f && t + 1 < p && (o.push(m(e, t), m(e + 1, t + 1), m(e, t + 1), m(e + 1, t)), s.push(c, c)), e + 2 < f && (o.push(m(e, t), m(e + 2, t)), s.push(l)), t + 2 < p && (o.push(m(e, t), m(e, t + 2)), s.push(l));
		} else {
			let c = t.h[0] >= t.h[1] && t.h[0] >= t.h[2] ? 0 : t.h[1] >= t.h[2] ? 1 : 2, u = n === c ? n : c, d = n === c ? r : 1, f = e.segments + 1;
			this.cols = 1, this.rows = f;
			let p = [
				0,
				1,
				2
			].filter((e) => e !== u);
			this.radius = Math.max(.004, (t.h[p[0]] + t.h[p[1]]) / 2);
			for (let e = 0; e < f; e++) {
				let n = [
					t.c[0],
					t.c[1],
					t.c[2]
				];
				n[u] = t.c[u] + d * t.h[u] * (1 - 2 * e / (f - 1)), i.push(...n), a.push(+(e === 0)), e + 1 < f && (o.push(e, e + 1), s.push(1)), e + 2 < f && (o.push(e, e + 2), s.push(l));
			}
		}
		this.n = i.length / 3, this.rest = new Float32Array(i), this.pos = new Float32Array(i.length), this.prev = new Float32Array(i.length), this.pinned = new Uint8Array(a), this.cons = new Int32Array(o), this.len = new Float32Array(o.length / 2), this.kw = new Float32Array(s);
		for (let e = 0; e < this.len.length; e++) {
			let t = o[e * 2] * 3, n = o[e * 2 + 1] * 3;
			this.len[e] = Math.hypot(i[t] - i[n], i[t + 1] - i[n + 1], i[t + 2] - i[n + 2]);
		}
		this.iters = 2 + Math.round(e.stiffness * 10);
	}
	place(e, t, n, r) {
		let i = this.rest[t * 3], a = this.rest[t * 3 + 1], o = this.rest[t * 3 + 2];
		n[r] = e[0] * i + e[4] * a + e[8] * o + e[12], n[r + 1] = e[1] * i + e[5] * a + e[9] * o + e[13], n[r + 2] = e[2] * i + e[6] * a + e[10] * o + e[14];
	}
	transformAll(e) {
		for (let t of [this.pos, this.prev]) for (let n = 0; n < t.length; n += 3) {
			let r = t[n], i = t[n + 1], a = t[n + 2];
			t[n] = e[0] * r + e[4] * i + e[8] * a + e[12], t[n + 1] = e[1] * r + e[5] * i + e[9] * a + e[13], t[n + 2] = e[2] * r + e[6] * i + e[10] * a + e[14];
		}
	}
	reset(e) {
		for (let t = 0; t < this.n; t++) this.place(e, t, this.pos, t * 3), this.place(e, t, this.prev, t * 3);
		this.started = !0;
	}
	step(e, t, n, r, i) {
		if (!this.started) return this.reset(t), !0;
		let a = this.pos, o = /* @__PURE__ */ new Float32Array(3);
		if (this.place(t, 0, o, 0), Math.hypot(o[0] - a[0], o[1] - a[1], o[2] - a[2]) > 3) return this.reset(t), !0;
		let s = 1 / 60;
		this.acc = Math.min(this.acc + e, s * 3);
		let c = !1;
		for (; this.acc >= s;) this.acc -= s, this.t += s, c = this.tick(s, t, n, r, i) || c;
		return c;
	}
	tick(e, t, n, r, i) {
		let a = this.spec, o = this.pos, s = this.prev, c = 1 - a.damping * .5, l = .6 + .4 * Math.sin(this.t * 1.7) * Math.sin(this.t * .43 + 1.3), u = n[0] * a.weight, d = n[1] * a.weight, f = n[2] * a.weight, p = !1;
		for (let n = 0; n < this.n; n++) {
			let i = n * 3;
			if (this.pinned[n]) {
				this.place(t, n, s, i), this.place(t, n, o, i);
				continue;
			}
			let p = .6 + .4 * Math.sin(this.t * 6.1 + n * .9), m = a.wind * l * p * 2.4, h = a.wind * Math.sin(this.t * 7.3 + n * 1.31 + n % this.cols * .7) * 1.4, g = o[i], _ = o[i + 1], v = o[i + 2], y = (g - s[i]) * c, b = (_ - s[i + 1]) * c, x = (v - s[i + 2]) * c;
			s[i] = g, s[i + 1] = _, s[i + 2] = v, o[i] = g + y + (u + r[0] * m - r[2] * h) * e * e, o[i + 1] = _ + b + (d + r[1] * m + Math.hypot(r[0], r[2]) * h * .3) * e * e, o[i + 2] = v + x + (f + r[2] * m + r[0] * h) * e * e;
		}
		let m = this.cons, h = this.len;
		for (let e = 0; e < this.iters; e++) {
			for (let e = 0; e < h.length; e++) {
				let t = m[e * 2], n = m[e * 2 + 1], r = t * 3, i = n * 3, a = o[i] - o[r], s = o[i + 1] - o[r + 1], c = o[i + 2] - o[r + 2], l = Math.hypot(a, s, c) || 1e-6, u = (l - h[e]) / l * this.kw[e], d = +!this.pinned[t], f = +!this.pinned[n], p = d + f;
				if (!p) continue;
				let g = u / p;
				o[r] += a * g * d, o[r + 1] += s * g * d, o[r + 2] += c * g * d, o[i] -= a * g * f, o[i + 1] -= s * g * f, o[i + 2] -= c * g * f;
			}
			if (i && this.spec.collide) for (let e = 0; e < this.n; e++) {
				if (this.pinned[e]) continue;
				let t = e * 3;
				for (let e = 0; e < i.length; e += 4) {
					let n = o[t] - i[e], r = o[t + 1] - i[e + 1], a = o[t + 2] - i[e + 2], s = i[e + 3] + this.radius + .01, c = n * n + r * r + a * a;
					if (c < s * s && c > 1e-10) {
						let l = s / Math.sqrt(c);
						o[t] = i[e] + n * l, o[t + 1] = i[e + 1] + r * l, o[t + 2] = i[e + 2] + a * l;
					}
				}
			}
		}
		for (let e = 1; e < o.length; e += 3) o[e] < .005 && (o[e] = .005);
		for (let e = 0; e < o.length && !p; e++) Math.abs(o[e] - s[e]) > 1e-6 && (p = !0);
		return p;
	}
}, y = {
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
}, b = {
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
}, x = [
	2e4,
	6e4,
	16e4
], S = (e) => typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e), C = (e, t, n, r) => typeof e == "number" && Number.isFinite(e) ? Math.max(n, Math.min(r, e)) : t;
function w(e, t) {
	if (e == null || e === !1) return [];
	let n = Array.isArray(e) ? e : [e], r = [];
	return n.slice(0, 16).forEach((e, n) => {
		let i = `herbes.${n}`, a = e && typeof e == "object" ? e : null;
		if (!a) return;
		let o = String(a.type ?? a.kind ?? "herbe").toLowerCase(), s = y[o] ? o : b[o];
		if (!s) {
			t.push({
				path: i,
				message: `herbe « ${o} » inconnue (${Object.keys(y).join(", ")})`
			});
			return;
		}
		let c = y[s], l = a.zone, u = null, d = null;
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
		let f = a.hauteur ?? a.height, p = Array.isArray(f) && f.length >= 2 ? [C(f[0], c.height[0], .02, 6), C(f[1], c.height[1], .02, 6)] : typeof f == "number" ? [C(f, .5, .02, 6) * .8, C(f, .5, .02, 6) * 1.1] : c.height, m = a.fleurs ?? a.flowers;
		r.push({
			kind: s,
			rect: u,
			poly: d,
			density: C(a.densite ?? a.density, c.density, 1, 3e3),
			height: [Math.min(p[0], p[1]), Math.max(p[0], p[1])],
			base: S(a.pied ?? a.base) ? a.pied ?? a.base : c.base,
			tip: S(a.pointe ?? a.tip) ? a.pointe ?? a.tip : c.tip,
			flowers: Array.isArray(m) ? m.filter(S).slice(0, 8) : c.flowers,
			width: C(a.largeur ?? a.width, c.width, .005, .3),
			sway: C(a.souplesse ?? a.sway, c.sway, 0, 2),
			bend: a.plie !== !1 && a.bend !== !1,
			clear: a.degage !== !1 && a.clear !== !1,
			seed: typeof (a.graine ?? a.seed) == "number" ? a.graine ?? a.seed : n * 7919 + 13
		});
	}), r;
}
function T(e, t, n) {
	let r = !1;
	for (let i = 0, a = n.length - 1; i < n.length; a = i++) {
		let [o, s] = n[i], [c, l] = n[a];
		s > t != l > t && e < (c - o) * (t - s) / (l - s) + o && (r = !r);
	}
	return r;
}
function E(e, t, n = [], r) {
	let [i, o, s, c] = e.rect, l = (s - i) * (c - o), u = Math.min(t, Math.round(l * e.density)), d = new Float32Array(u * 6), f = new a(e.seed), p = Math.sqrt(l / Math.max(1, u)), m = Math.max(1, Math.ceil((s - i) / p)), h = Math.max(1, Math.ceil((c - o) / p)), g = 0;
	for (let t = 0; t < h && g < u; t++) for (let a = 0; a < m && g < u; a++) {
		let l = i + (a + f.next()) * p, u = o + (t + f.next()) * p;
		if (l > s || u > c || e.poly && !T(l, u, e.poly) || e.clear && n.some((e) => l > e.lo[0] && l < e.hi[0] && u > e.lo[1] && u < e.hi[1]) || r && !r(l, u)) continue;
		let m = .5 + .5 * Math.sin(l * .7 + e.seed) * Math.cos(u * .55 - e.seed * .3), h = g * 6;
		d[h] = l, d[h + 1] = u, d[h + 2] = f.next() * Math.PI * 2, d[h + 3] = e.height[0] + (e.height[1] - e.height[0]) * (.35 * m + .65 * f.next()), d[h + 4] = f.next(), d[h + 5] = f.next() * Math.PI * 2, g++;
	}
	return d.subarray(0, g * 6);
}
function D(e, t) {
	let n = e.map((e) => (e.rect[2] - e.rect[0]) * (e.rect[3] - e.rect[1]) * e.density), r = n.reduce((e, t) => e + t, 0), i = r > t ? t / r : 1;
	return n.map((e) => Math.floor(e * i));
}
function O(e, t) {
	return e.flowers.length ? t < .35 ? {
		flower: Math.floor(t / .35 * e.flowers.length) % e.flowers.length,
		shade: 1
	} : {
		flower: -1,
		shade: 1
	} : {
		flower: -1,
		shade: .82 + t * .3
	};
}
function k(e, t) {
	let n = [], r = [], i = [], a = [], o = [], s = [], c = e === "gazon" ? 2 : 5, l = e === "ble" ? .78 : e === "roseau" ? .82 : e === "fleurs" ? .92 : 1, u = e === "ble" || e === "roseau" ? t * .6 : t;
	for (let t = 0; t <= c; t++) {
		let d = t / c, f = d * l, p = u * (1 - d * (e === "herbe" || e === "gazon" ? .95 : .4));
		if (n.push(-p / 2, f, 0, p / 2, f, 0), r.push(0, f, 1, f), i.push(0, .3, 1, 0, .3, 1), o.push(0, 0), s.push(f, f), t < c) {
			let e = t * 2;
			a.push(e, e + 1, e + 2, e + 1, e + 3, e + 2);
		}
	}
	let d = (e, t, c, l, u) => {
		let d = n.length / 3, f = Math.cos(u), p = Math.sin(u);
		for (let [a, u] of [
			[-c, -l],
			[c, -l],
			[-c, l],
			[c, l]
		]) n.push(e + a * f, t + u, a * p), r.push(+(a > 0), t + u), i.push(-p, .4, f), o.push(1), s.push(t + u);
		a.push(d, d + 1, d + 2, d + 1, d + 3, d + 2);
	};
	if (e === "ble") for (let e = 0; e < 3; e++) d(0, .89, t * .9, .11, e * Math.PI / 3);
	if (e === "roseau") for (let e = 0; e < 2; e++) d(0, .9, t * 1.3, .08, e * Math.PI / 2);
	if (e === "fleurs") for (let e = 0; e < 2; e++) d(0, .95, .045, .045, e * Math.PI / 2);
	return {
		pos: n,
		nrm: i,
		uv: r,
		head: o,
		bh: s,
		idx: a
	};
}
function A(e) {
	return `vec2 herbeBend(vec3 root) {
  float gust = 0.55 + 0.45 * sin(${e.time} * 1.3 + dot(root.xz, vec2(0.35, 0.21))) * sin(${e.time} * 0.37 + root.x * 0.07);
  float flick = sin(${e.time} * 4.1 + root.x * 3.1 + root.z * 2.3) * 0.15;
  vec2 w = ${e.wind}.xy * (gust + flick) * ${e.sway} * 0.12;
  for (int i = 0; i < 8; i++) {
    vec2 d = root.xz - ${e.push}[i].xy;
    float dist = length(d);
    float f = clamp(1.0 - dist / max(${e.push}[i].z, 0.001), 0.0, 1.0) * ${e.push}[i].w;
    if (f > 0.0) w += (d / max(dist, 0.001)) * f * 1.6;
  }
  float bl = length(w);
  if (bl > 1.2) w *= 1.2 / bl;
  return w;
}
`;
}
// src/shared/monde/ambiance.ts
var j = {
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
}, ee = {
	intensite: 1.1,
	couleur: "#ffffff",
	hauteur: 55,
	azimut: 53,
	ambiante: .55,
	couleurAmbiante: "#ffffff"
}, M = {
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
}, te = {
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
}, ne = (e) => typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e), N = (e, t, n, r) => typeof e == "number" && Number.isFinite(e) ? Math.max(n, Math.min(r, e)) : t;
function P(e, t = {}) {
	let n = e && typeof e == "object" ? e : {}, r = {
		...j,
		...t
	};
	return {
		saturation: N(n.saturation, r.saturation, 0, 3),
		contrast: N(n.contraste ?? n.contrast, r.contrast, .2, 3),
		brightness: N(n.luminosite ?? n.brightness, r.brightness, .2, 3),
		tint: ne(n.teinte ?? n.tint) ? n.teinte ?? n.tint : r.tint,
		bw: N(n.noirEtBlanc ?? n.bw, r.bw, 0, 1),
		sepia: N(n.sepia, r.sepia, 0, 1),
		grain: N(n.grain, r.grain, 0, 1),
		vignette: N(n.vignette, r.vignette, 0, 1),
		pixel: N(n.pixel, r.pixel, 0, 32),
		posterize: N(n.niveaux ?? n.posterize, r.posterize, 0, 64),
		silhouette: N(n.silhouette, r.silhouette, 0, 1),
		outline: N(n.contours ?? n.outline, r.outline, 0, 1),
		outlineColor: ne(n.couleurContours ?? n.outlineColor) ? n.couleurContours ?? n.outlineColor : r.outlineColor,
		bloom: N(n.halo ?? n.bloom, r.bloom, 0, 2),
		bloomThreshold: N(n.seuilHalo ?? n.bloomThreshold, r.bloomThreshold, 0, 1),
		aberration: N(n.aberration, r.aberration, 0, 1),
		scanlines: N(n.lignes ?? n.scanlines, r.scanlines, 0, 1),
		paint: N(n.peinture ?? n.paint, r.paint, 0, 12),
		dither: n.tramage === !0 ? .6 : N(n.tramage ?? n.dither, r.dither, 0, 1),
		occlusion: N(n.occlusion ?? n.ssao, r.occlusion, 0, 1)
	};
}
function F(e, t = {}) {
	let n = e && typeof e == "object" ? e : {}, r = {
		...ee,
		...t
	};
	return {
		intensite: N(n.intensite, r.intensite, 0, 20),
		couleur: ne(n.couleur) ? n.couleur : r.couleur,
		hauteur: N(n.hauteur, r.hauteur, -10, 90),
		azimut: N(n.azimut, r.azimut, -360, 360),
		ambiante: N(n.ambiante, r.ambiante, 0, 5),
		couleurAmbiante: ne(n.couleurAmbiante) ? n.couleurAmbiante : r.couleurAmbiante
	};
}
function re(e, t) {
	if (e == null || e === "" || e === !1) return null;
	let n = typeof e == "string" ? { base: e } : e && typeof e == "object" ? e : {}, r = String(n.base ?? n.nom ?? "").trim().toLowerCase(), i = r ? M[r] ? r : te[r] ?? "" : "";
	if (r && !i && (t(`ambiance « ${r} » inconnue (${Object.keys(M).join(", ")})`), typeof e == "string")) return null;
	let a = i ? M[i] : {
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
		ciel: ne(n.ciel) ? n.ciel : a.ciel,
		brume: typeof n.brume == "number" ? N(n.brume, 0, 0, 1) : a.brume,
		finish: typeof n.finish == "string" ? n.finish : a.finish,
		palette: {
			...a.palette ?? {},
			...n.palette && typeof n.palette == "object" ? Object.fromEntries(Object.entries(n.palette).filter(([, e]) => ne(e))) : {}
		},
		style: n.style ?? a.style,
		texture: typeof n.texture == "string" ? n.texture : a.texture,
		arrondi: typeof n.arrondi == "number" ? Math.max(0, Math.min(.5, n.arrondi)) : a.arrondi,
		facettes: typeof n.facettes == "boolean" ? n.facettes : a.facettes,
		lumiere: n.lumiere && typeof n.lumiere == "object" ? F(n.lumiere, a.lumiere) : a.lumiere,
		grade: n.etalonnage && typeof n.etalonnage == "object" ? P(n.etalonnage, a.grade) : a.grade
	};
}
// src/shared/monde/physique.ts
var ie = {
	dynamic: "dynamic",
	dynamique: "dynamic",
	static: "static",
	statique: "static",
	fixe: "static",
	kinematic: "kinematic",
	cinematique: "kinematic",
	cinématique: "kinematic"
}, ae = {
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
}, I = (e, t, n = -Infinity, r = Infinity) => typeof e == "number" && Number.isFinite(e) ? Math.max(n, Math.min(r, e)) : t, oe = (e) => Array.isArray(e) && e.length >= 3 && e.slice(0, 3).every((e) => typeof e == "number" && Number.isFinite(e)) ? [
	e[0],
	e[1],
	e[2]
] : null, se = (e) => {
	let t = Array.isArray(e) ? e.map((e) => String(e).toLowerCase().replace(/^r/, "")) : typeof e == "string" ? e.toLowerCase().replace(/r/g, "").split("") : [];
	return [
		t.includes("x"),
		t.includes("y"),
		t.includes("z")
	];
};
function ce(e, t, n) {
	if (e == null || e === !1) return null;
	let r = typeof e == "string" ? { type: e } : e === !0 ? { type: "dynamic" } : e && typeof e == "object" ? e : {}, i = String(r.type ?? r.kind ?? r.body ?? r.corps ?? "dynamic").toLowerCase(), a = ie[i];
	if (!a) return n.push({
		path: t,
		message: `corps « ${i} » inconnu (dynamique, statique, cinematique)`
	}), null;
	let o = String(r.forme ?? r.shape ?? "auto").toLowerCase(), s = o === "boite" || o === "box" ? "boite" : o === "sphere" || o === "ball" ? "sphere" : o === "capsule" ? "capsule" : o === "cylindre" || o === "cylinder" ? "cylindre" : o === "enveloppe" || o === "hull" ? "enveloppe" : "auto";
	return {
		kind: a,
		mass: I(r.masse ?? r.mass, 0, 0, 1e6),
		density: I(r.densite ?? r.density, 500, 1, 5e4),
		friction: I(r.friction, .6, 0, 4),
		restitution: I(r.rebond ?? r.restitution, .1, 0, 1),
		damping: I(r.amorti ?? r.damping, .05, 0, 50),
		angularDamping: I(r.amortiRotation ?? r.angularDamping, .1, 0, 50),
		gravity: I(r.gravite ?? r.gravity, 1, -10, 10),
		ccd: r.ccd === !0 || r.rapide === !0,
		lockRot: se(r.bloqueRotation ?? r.lockRotation),
		lockPos: se(r.bloquePosition ?? r.lockPosition),
		shape: s,
		vel: oe(r.vitesse ?? r.vel) ?? [
			0,
			0,
			0
		],
		sleep: r.sommeil !== !1 && r.sleep !== !1
	};
}
function le(e, t) {
	if (e == null || e === !1) return null;
	let n = e && typeof e == "object" ? e : {}, r = oe(n.gravite ?? n.gravity), i = [], a = n.liaisons ?? n.joints;
	return Array.isArray(a) && a.slice(0, 200).forEach((e, n) => {
		let r = `physics.joints.${n}`, a = e && typeof e == "object" ? e : null;
		if (!a) return;
		let o = String(a.type ?? a.kind ?? "").toLowerCase(), s = ae[o];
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
		let l = Array.isArray(a.butees ?? a.limits) ? a.butees ?? a.limits : null, u = a.moteur ?? a.motor, d = u && typeof u == "object" ? u : null, f = oe(a.axe ?? a.axis) ?? [
			0,
			1,
			0
		], p = Math.hypot(f[0], f[1], f[2]) || 1;
		i.push({
			a: c,
			b: typeof a.b == "string" ? a.b : "",
			kind: s,
			at: oe(a.at),
			axis: [
				f[0] / p,
				f[1] / p,
				f[2] / p
			],
			limits: l && typeof l[0] == "number" && typeof l[1] == "number" ? [Math.min(l[0], l[1]), Math.max(l[0], l[1])] : null,
			motor: d ? {
				speed: I(d.vitesse ?? d.speed, 0),
				force: I(d.force, 50, 0, 1e7)
			} : null,
			length: I(a.longueur ?? a.length, -1, 0, 1e3),
			stiffness: I(a.raideur ?? a.stiffness, 200, 0, 1e7),
			damping: I(a.amorti ?? a.damping, 5, 0, 1e6),
			collide: a.choc === !0 || a.collide === !0
		});
	}), {
		gravity: r ?? [
			0,
			-9.81,
			0
		],
		ground: (n.sol ?? n.ground) !== !1,
		contactMin: I(n.contactMin, .5, 0, 1e6),
		step: 1 / I(n.frequence ?? n.hz, 60, 20, 240),
		joints: i,
		paused: (n.pause ?? n.paused) === !0,
		detail: ((e) => e === "simple" || e === "fin" ? e : "auto")(n.detail ?? n.lod)
	};
}
// src/shared/monde/presets.ts
var ue = (e, t, n) => typeof e == "string" && t.includes(e) ? e : n.pick(t), de = (e, t, n, r) => typeof e == "number" && Number.isFinite(e) ? Math.max(t, Math.min(n, e)) : r.range(t, n), fe = (e, t, n) => typeof e == "boolean" ? e : n.chance(t), L = (e) => Math.round(e * 1e3) / 1e3, pe = (e) => typeof e == "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e), R = (e) => e.map(L), me = {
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
function he(e, t) {
	let n = ue(t.espece, Object.keys(me), e), r = me[n], i = (n, i) => ue(t[n] ?? r[n], i, e), a = de(t.taille, .5, 2.2, e) * (typeof t.taille == "number" ? 1 : n === "humain" ? 1.2 : 1), o = de(t.corpulence, .75, 1.35, e), s = de(t.grosseTete, .26, .42, e), c = i("tete", [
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
	]), m = de(t.museau ?? r.museau, 0, 1, e), h = fe(t.ventre, n === "humain" || n === "robot" ? 0 : .6, e), g = r.peau ?? ["#f2c29b"], _ = pe(t.peau) ? t.peau : e.pick(g), v = a * s, y = v * .5, b = (a - v) * .46, x = (a - v) * .42, S = b, C = a * .16 * o, w = a * .035 * Math.sqrt(o), T = x * .95, E = (e) => L(e), D = [];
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
	let ee = C * .5;
	if (D.push({
		name: "cuisse",
		parent: "bassin",
		mirror: "x",
		at: R([
			ee,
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
	let M = a;
	return {
		parts: D,
		clips: {
			idle: {
				ms: 1800,
				tracks: {
					bassin: { y: [0, -.008 * M] },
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
							.018 * M,
							0,
							.018 * M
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
						.02 * M,
						.05 * M,
						.02 * M,
						.05 * M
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
					bassin: { y: [0, .015 * M] },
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
						-.02 * M,
						-.03 * M,
						.01 * M,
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
						-.06 * M,
						.32 * M,
						.2 * M,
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
						.12 * M,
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
							.1 * M,
							-S * .55,
							-S * .75
						],
						x: [
							0,
							.2 * M,
							.45 * M,
							.5 * M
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
function ge(e, t) {
	let n = de(t.taille, .3, 1.8, e), r = de(t.longueur, 1.1, 1.8, e), i = ue(t.oreilles, [
		"pointues",
		"rondes",
		"tombantes"
	], e), a = ue(t.queue, [
		"courte",
		"longue",
		"touffue"
	], e), o = pe(t.peau) ? t.peau : e.pick([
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
function _e(e, t) {
	let n = de(t.taille, 2, 8, e), r = ue(t.forme, [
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
function ve(e, t) {
	let n = de(t.taille, .3, 2, e), r = e.int(1, 3), i = [];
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
function ye(e, t) {
	let n = de(t.largeur, 3, 7, e), r = n * e.range(.7, 1), i = de(t.hauteur, 2.4, 5, e), a = ue(t.toit, [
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
	return fe(t.cheminee, .6, e) && o.push({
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
function be(e, t) {
	let n = de(t.taille, 1, 4, e), r = e.int(3, 6), i = [];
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
function xe(e, t) {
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
var Se = {
	bipede: {
		doc: "Personnage ou créature debout, articulé (bassin, torse, tête, bras, avant-bras, mains, cuisses, mollets, pieds, queue) ; clips idle, marche, course, controle, tir, passe, tacle, chute, saut, joie, plongeon",
		params: {
			espece: Object.keys(me).join("|"),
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
		build: he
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
		build: ge
	},
	arbre: {
		doc: "Arbre (tronc + feuillage)",
		params: {
			taille: "m",
			forme: "rond|sapin|palmier|boules"
		},
		build: _e
	},
	rocher: {
		doc: "Rocher (1 à 3 blocs arrondis)",
		params: { taille: "m" },
		build: ve
	},
	maison: {
		doc: "Maison (murs, toit, porte, fenêtres, cheminée)",
		params: {
			largeur: "m",
			hauteur: "m",
			toit: "pente|plat|pointu",
			cheminee: "booléen"
		},
		build: ye
	},
	nuage: {
		doc: "Nuage (boules)",
		params: { taille: "m" },
		build: be
	},
	ballon: {
		doc: "Ballon de foot ; clip roule",
		params: { taille: "rayon en m (0.11 par défaut)" },
		build: xe
	}
}, Ce = /* @__PURE__ */ "bois.tissu.marbre.bruit.grain.rayures.damier.pois.herbe.brique.carrelage.ecailles.fourrure.metal.pierre.hachures.tricot.nuages.camouflage.parquet.chevron.moquette.beton.gravier.dalles.paillis".split("."), we = {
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
}, Te = {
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
function Ee(e, t) {
	if (e == null || e === "" || e === !1) return null;
	let n = typeof e == "string" ? { kind: e } : e && typeof e == "object" ? e : null;
	if (!n) return null;
	let r = String(n.kind ?? "").trim().toLowerCase(), a = Ce.includes(r) ? r : Object.prototype.hasOwnProperty.call(we, r) ? we[r] : void 0;
	if (!a) return t?.(`texture inconnue « ${r} » (${Ce.join(", ")})`), null;
	let o = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t;
	return {
		kind: a,
		color2: typeof n.color2 == "string" && c(n.color2) !== null ? n.color2 : "",
		scale: Math.max(.05, Math.min(200, o(n.scale, Te[a]))),
		angle: o(n.angle, 0),
		contrast: Math.max(0, Math.min(1, o(n.contrast, .6))),
		seed: typeof n.seed == "number" ? n.seed : i(r) % 997
	};
}
function De(e, t, n) {
	let r = Math.imul(e | 0, 374761393) ^ Math.imul(t | 0, 668265263) ^ Math.imul(n | 0, 1274126177);
	return r = Math.imul(r ^ r >>> 13, 1274126177), ((r ^ r >>> 16) >>> 0) / 4294967295;
}
var Oe = (e) => e * e * (3 - 2 * e), z = (e, t) => (e % t + t) % t;
function ke(e, t, n, r) {
	let i = Math.floor(e), a = Math.floor(t), o = Oe(e - i), s = Oe(t - a), c = (e, t) => De(z(i + e, n), z(a + t, n), r), l = c(0, 0) + (c(1, 0) - c(0, 0)) * o;
	return l + (c(0, 1) + (c(1, 1) - c(0, 1)) * o - l) * s;
}
function B(e, t, n, r, i = 4) {
	let a = .5, o = 0, s = 0;
	for (let c = 0; c < i; c++) {
		let i = 2 ** c;
		o += a * ke(e * n * i, t * n * i, n * i, r + c), s += a, a *= .5;
	}
	return o / s;
}
function Ae(e, t, n, r) {
	let i = e * n, a = t * n, o = Math.floor(i), s = Math.floor(a), c = 9, l = 9;
	for (let e = -1; e <= 1; e++) for (let t = -1; t <= 1; t++) {
		let u = o + e, d = s + t, f = u + De(z(u, n), z(d, n), r), p = d + De(z(u, n), z(d, n), r + 7), m = Math.hypot(f - i, p - a);
		m < c ? (l = c, c = m) : m < l && (l = m);
	}
	return [c, l];
}
function je(e, t, n, r) {
	switch (e) {
		case "bois": {
			let e = B(t, n, 2, r) * 3;
			return (Math.sin((n * 8 + e) * Math.PI * 2) * .5 + .5) ** 3 * .7 + B(t * 8, n, 4, r + 3, 2) * .3;
		}
		case "tissu": {
			let e = Math.sin(t * Math.PI * 2 * 16) * .5 + .5, i = Math.sin(n * Math.PI * 2 * 16) * .5 + .5;
			return (Math.floor(t * 16) + Math.floor(n * 16)) % 2 ? e * .6 : i * .6 + B(t, n, 16, r, 2) * .4;
		}
		case "marbre": {
			let e = B(t, n, 3, r) * 6;
			return (1 - Math.abs(Math.sin((t + n) * Math.PI * 2 + e))) ** 6;
		}
		case "bruit": return B(t, n, 4, r);
		case "parquet": {
			let e = Math.floor(n * 8), i = t * 2 + e % 2 * .5 + (e % 4 >= 2 ? .25 : 0);
			return z(n * 8, 1) < .05 || z(i, 1) < .012 ? .95 : De(z(Math.floor(i), 2), e, r) * .35 + B(t * 2, n * 8, 8, r + 5, 2) * .2;
		}
		case "chevron": {
			let e = Math.floor(t * 4), i = z(t * 4, 1), a = n * 8 + (e % 2 ? i : 1 - i) * 2;
			return z(a, 1) < .07 || i < .02 ? .95 : De(z(Math.floor(a), 8), e, r) * .35 + B(t * 4, n * 4, 8, r + 5, 2) * .15;
		}
		case "moquette": return B(t, n, 64, r, 2) * .5 + De(Math.floor(t * 128), Math.floor(n * 128), r) * .4;
		case "beton": return B(t, n, 3, r, 4) * .4 + (Ae(t, n, 24, r + 2)[0] < .07 ? .5 : 0);
		case "gravier": {
			let [e, i] = Ae(t, n, 12, r);
			return i - e < .08 ? 1 : B(t, n, 12, r + 1, 2) * .5 * (1 - e);
		}
		case "dalles": {
			let e = Math.floor(n * 2), i = t * 2 + e % 2 * .5;
			return z(i, 1) < .02 || z(n * 2, 1) < .02 ? 1 : B(t, n, 4, r, 3) * .22 + De(z(Math.floor(i), 2), e, r) * .15;
		}
		case "paillis": {
			let e = B(t, n, 8, r, 3);
			return Math.abs(Math.sin((t * 14 + n * 9 + e * 6) * Math.PI)) ** 2 * .5 + B(t, n, 32, r + 3, 2) * .5;
		}
		case "grain": return B(t, n, 32, r, 2) * .6 + De(Math.floor(t * 256), Math.floor(n * 256), r) * .4;
		case "rayures": return +(z(t * 4, 1) < .5);
		case "damier": return (Math.floor(t * 2) + Math.floor(n * 2)) % 2;
		case "pois": {
			let e = z(t * 4, 1) - .5, r = z(n * 4 + Math.floor(t * 4) % 2 * .5, 1) - .5;
			return +(Math.hypot(e, r) < .25);
		}
		case "herbe": return Math.abs(Math.sin((t * 24 + B(t, n, 4, r) * 4) * Math.PI)) ** 8 * .6 + B(t, n, 8, r + 1) * .4;
		case "brique": {
			let e = Math.floor(n * 4), i = z(t * 2 + e % 2 * .5, 1), a = z(n * 4, 1);
			return +(i < .04 || a < .08) ? 1 : B(t, n, 8, r, 2) * .35;
		}
		case "carrelage": {
			let e = z(t * 2, 1), i = z(n * 2, 1);
			return e < .04 || i < .04 ? 1 : B(t, n, 4, r, 2) * .15;
		}
		case "ecailles": {
			let e = Math.floor(n * 6), r = z(t * 6 + e % 2 * .5, 1) - .5, i = z(n * 6, 1), a = Math.hypot(r, i);
			return a > .5 ? .15 : (a * 2) ** 4;
		}
		case "fourrure": {
			let e = B(t * 1, n * 1, 6, r);
			return Math.abs(Math.sin((t * 40 + e * 8) * Math.PI)) ** 3 * .5 + e * .5;
		}
		case "metal": return B(t * .1, n, 64, r, 2) * .5 + (Math.sin(n * Math.PI * 2) * .5 + .5) ** 4 * .5;
		case "pierre": {
			let [e, i] = Ae(t, n, 4, r);
			return +(i - e < .06) ? 1 : B(t, n, 6, r + 2) * .4;
		}
		case "hachures": {
			let e = B(t, n, 4, r);
			return +(Math.abs(Math.sin((t + n) * Math.PI * 2 * 10 + e * 2)) < .25 + (1 - e) * .2);
		}
		case "tricot": {
			let e = z(t * 8, 1), r = z(n * 8, 1);
			return Math.abs(e - .5) * 2 > 1 - Math.abs(Math.sin(r * Math.PI)) * .9 ? 1 : .2;
		}
		case "nuages": return Oe(Math.max(0, Math.min(1, (B(t, n, 3, r, 5) - .42) * 4)));
		case "camouflage": {
			let e = B(t, n, 3, r, 3);
			return e < .42 ? 0 : e < .52 ? .5 : 1;
		}
	}
	return 0;
}
var Me = [
	128,
	256,
	512,
	1024
];
function Ne(e, t, n = 512) {
	let r = e / Math.max(.001, t);
	for (let e of Me) if (e >= r || e >= n) return Math.min(e, Math.max(128, n));
	return Math.max(128, n);
}
var Pe = /* @__PURE__ */ new Map(), Fe = 0, Ie = (e, t, n) => `${e.kind}|${t}|${e.color2 || o(t, -.35)}|${e.contrast}|${e.seed}|${n}`;
function Le(e, t) {
	(Pe.size > 256 || Fe > 32 << 20) && (Pe.clear(), Fe = 0), Pe.set(e, t), Fe += t.length;
}
var Re = class {
	constructor(e, t, n) {
		this.t = e, this.size = n, this.y = 0, this.key = Ie(e, t, n);
		let r = Pe.get(this.key);
		this.out = r ?? new Uint8ClampedArray(n * n * 4), r && (this.y = n);
		let i = e.color2 || o(t, -.35), a = c(t) ?? 8947848, l = c(s(t, i, e.contrast)) ?? a;
		this.c = [
			a >> 16 & 255,
			a >> 8 & 255,
			a & 255,
			l >> 16 & 255,
			l >> 8 & 255,
			l & 255
		];
	}
	get done() {
		return this.y >= this.size;
	}
	step(e = Infinity) {
		let t = this.size, n = this.out, r = this.t, [i, a, o, s, c, l] = this.c, u = e === Infinity ? 0 : performance.now();
		for (; this.y < t;) {
			let d = this.y++;
			for (let e = 0; e < t; e++) {
				let u = Math.max(0, Math.min(1, je(r.kind, e / t, d / t, r.seed))), f = (d * t + e) * 4;
				n[f] = i + (s - i) * u, n[f + 1] = a + (c - a) * u, n[f + 2] = o + (l - o) * u, n[f + 3] = 255;
			}
			if (e !== Infinity && (d & 3) == 3 && performance.now() - u > e) break;
		}
		return this.y < t ? null : (Pe.has(this.key) || Le(this.key, n), n);
	}
};
function ze(e, t, n = 128) {
	return new Re(e, t, n).step();
}
function Be(e, t) {
	return `${e.kind}|${t}|${e.color2}|${e.contrast}|${e.seed}`;
}
var Ve = /* @__PURE__ */ new Map();
function He(e, t = 256) {
	let n = `${e.kind}|${e.seed}|${t}`, r = Ve.get(n);
	if (r) return r;
	let i = new Uint8ClampedArray(t * t);
	for (let n = 0; n < t; n++) for (let r = 0; r < t; r++) i[n * t + r] = 255 * (1 - Math.max(0, Math.min(1, je(e.kind, r / t, n / t, e.seed))));
	return Ve.size > 64 && Ve.clear(), Ve.set(n, i), i;
}
function Ue(e, t, n) {
	let r = new Uint8ClampedArray(t * t * 4), i = (n, r) => e[(r + t) % t * t + (n + t) % t] / 255, a = n * t * .02;
	for (let e = 0; e < t; e++) for (let n = 0; n < t; n++) {
		let o = (i(n + 1, e) - i(n - 1, e)) * a, s = (i(n, e - 1) - i(n, e + 1)) * a, c = Math.hypot(o, s, 1), l = (e * t + n) * 4;
		r[l] = -o / c * 127.5 + 127.5, r[l + 1] = -s / c * 127.5 + 127.5, r[l + 2] = 1 / c * 127.5 + 127.5, r[l + 3] = 255;
	}
	return r;
}
function We(e, t, n) {
	let r = new Uint8ClampedArray(t * t * 4);
	for (let i = 0; i < t * t; i++) {
		let t = e[i] / 255;
		r[i * 4] = 255 * (.25 + .75 * t ** .6), r[i * 4 + 1] = 255 * (1 - n * t), r[i * 4 + 2] = e[i], r[i * 4 + 3] = 255;
	}
	return r;
}
// src/shared/monde/gen.ts
var Ge = [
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
], Ke = /* @__PURE__ */ new Set([
	"duck",
	"chicken",
	"pigeon",
	"seagull"
]);
function qe(e) {
	let t = e.indexOf(".");
	return t > 0 ? e.slice(0, t) : e;
}
function Je(e) {
	return typeof e == "string" && Ge.includes(qe(e));
}
function Ye(e, t) {
	let n = qe(e);
	if (n === "character") return "humanoid";
	if (n === "animal") {
		let n = e.includes(".") ? e.slice(e.indexOf(".") + 1) : String(t?.species ?? "dog");
		return Ke.has(n) ? "bird" : "quadruped";
	}
	return "none";
}
var Xe = Object.fromEntries(Object.entries({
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
function Ze(e) {
	let t = /^([a-zA-Z]+?)(L|R|\d+)?$/.exec(e);
	if (!t) return null;
	let n = Xe[t[1]];
	return n ? t[2] ? t[2] === "L" ? `${n}.l` : t[2] === "R" ? `${n}.r` : `${n}.${t[2]}` : n : null;
}
var Qe = [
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
], $e = [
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
], et = [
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
], tt = /* @__PURE__ */ "idle.walk.run.wave.point.cheer.talk.carry.sit.jump.think.bow.hammer.sweep.dig.kick.drink.eat.sleep.throw.comb.guard.punch.fightkick.sword.archery.hang.dance.swim.climb.mantle.tackle.diveleft.diveright.fall.header.dive.cook.chop.ski.hit.block.dodge.knee.elbow.spinkick.ginga.staff.grab".split(".");
function nt(e, t) {
	let n = Object.prototype.hasOwnProperty.call(rt, e) ? rt[e] : void 0;
	return {
		speed: t?.move ?? n?.speed ?? 0,
		action: t?.action || n?.action || ""
	};
}
var rt = {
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
}, it = Object.fromEntries(Object.keys(rt).map((e) => [e, {
	ms: 1e3,
	tracks: {}
}])), at = {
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
function ot(e, t) {
	let n = Ye(e, t);
	return {
		parts: (n === "humanoid" ? Qe : n === "quadruped" ? $e : n === "bird" ? et : []).map(([e, t, n]) => ({
			name: e,
			...t ? { parent: t } : {},
			...n ? { mirror: "x" } : {}
		})),
		clips: n === "none" ? {} : n === "humanoid" ? {
			...it,
			...at
		} : {
			idle: it.idle,
			marche: it.marche,
			course: it.course,
			saut: it.saut,
			assis: it.assis
		},
		clip: n === "none" ? "" : "idle",
		rig: n,
		roles: Object.fromEntries(Object.keys(st).map((e) => [e, ""]))
	};
}
var st = {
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
function ct(e, t) {
	let n = e.models && typeof e.models == "object" && !Array.isArray(e.models) ? e.models : null;
	if (!n || !Array.isArray(e.place)) return e;
	let r = (e) => !!e && typeof e == "object" && !Array.isArray(e);
	if (!e.place.some((e) => r(e) && (r(e.params) || e.genSeed !== void 0))) return e;
	let a = { ...n }, o = 0, s = e.place.map((e, s) => {
		if (!r(e) || !r(e.params) && e.genSeed === void 0) return e;
		let { params: c, genSeed: l, ...u } = e, d = typeof e.model == "string" ? e.model : "", f = Object.prototype.hasOwnProperty.call(n, d) ? n[d] : null;
		if (!f || typeof f.gen != "string") return t.push({
			path: `place.${s}.params`,
			message: "params / genSeed : seulement pour un modèle gen"
		}), u;
		let p = `${d}~${i(JSON.stringify([r(c) ? c : null, typeof l == "string" || typeof l == "number" ? l : null])).toString(36)}`;
		if (!Object.prototype.hasOwnProperty.call(a, p)) {
			if (++o > 64) return o === 65 && t.push({
				path: `place.${s}`,
				message: "plus de 64 variantes gen : modèle de base utilisé"
			}), u;
			a[p] = {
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
		models: a,
		place: s
	};
}
// src/shared/noise.ts
var lt = /* @__PURE__ */ new Uint8Array(512);
(() => {
	let e = Array.from({ length: 256 }, (e, t) => t), t = 1337;
	for (let n = 255; n > 0; n--) {
		t = Math.imul(t, 1664525) + 1013904223 >>> 0;
		let r = t % (n + 1);
		[e[n], e[r]] = [e[r], e[n]];
	}
	for (let t = 0; t < 512; t++) lt[t] = e[t & 255];
})();
var ut = (e) => e * e * e * (e * (e * 6 - 15) + 10), dt = (e, t, n) => e + (t - e) * n;
function ft(e, t, n, r) {
	let i = e & 15, a = i < 8 ? t : n, o = i < 4 ? n : i === 12 || i === 14 ? t : r;
	return (i & 1 ? -a : a) + (i & 2 ? -o : o);
}
function pt(e, t, n) {
	let r = Math.floor(e) & 255, i = Math.floor(t) & 255, a = Math.floor(n) & 255;
	e -= Math.floor(e), t -= Math.floor(t), n -= Math.floor(n);
	let o = ut(e), s = ut(t), c = ut(n), l = lt[r] + i, u = lt[l] + a, d = lt[l + 1] + a, f = lt[r + 1] + i, p = lt[f] + a, m = lt[f + 1] + a;
	return dt(dt(dt(ft(lt[u], e, t, n), ft(lt[p], e - 1, t, n), o), dt(ft(lt[d], e, t - 1, n), ft(lt[m], e - 1, t - 1, n), o), s), dt(dt(ft(lt[u + 1], e, t, n - 1), ft(lt[p + 1], e - 1, t, n - 1), o), dt(ft(lt[d + 1], e, t - 1, n - 1), ft(lt[m + 1], e - 1, t - 1, n - 1), o), s), c);
}
function mt(e, t) {
	return pt(e, t, .5);
}
function ht(e, t, n, r = 4, i = 2, a = .5) {
	let o = 1, s = 1, c = 0, l = 0;
	for (let u = 0; u < r; u++) c += o * pt(e * s + u * 17.1, t * s - u * 9.3, n * s + u * 3.7), l += o, o *= a, s *= i;
	return c / l;
}
var gt = (e, t, n = 4, r = 2, i = .5) => ht(e, t, .37, n, r, i);
function _t(e, t, n = 4) {
	let r = .5, i = 1, a = 0, o = 0;
	for (let s = 0; s < n; s++) {
		let n = 1 - Math.abs(pt(e * i + s * 31.7, t * i + s * 11.1, .21));
		a += r * n * n, o += r, r *= .5, i *= 2;
	}
	return a / o;
}
function vt(e, t, n = .8, r = 4) {
	let i = gt(e + 1.7, t + 9.2, 3), a = gt(e + 8.3, t + 2.8, 3);
	return gt(e + n * i, t + n * a, r);
}
// src/shared/expr.ts
var V = (e) => typeof e == "number" ? e : typeof e == "boolean" ? +!!e : Number(e) || 0, yt = {
	min: {
		arity: [1, 16],
		doc: "plus petit",
		fn: (e, t) => Math.min(...t.map(V))
	},
	max: {
		arity: [1, 16],
		doc: "plus grand",
		fn: (e, t) => Math.max(...t.map(V))
	},
	clamp: {
		arity: [3, 3],
		doc: "clamp(x, a, b)",
		fn: (e, [t, n, r]) => Math.min(V(r), Math.max(V(n), V(t)))
	},
	mix: {
		arity: [3, 3],
		doc: "mix(a, b, t)",
		fn: (e, [t, n, r]) => V(t) + (V(n) - V(t)) * V(r)
	},
	abs: {
		arity: [1, 1],
		doc: "valeur absolue",
		fn: (e, [t]) => Math.abs(V(t))
	},
	floor: {
		arity: [1, 1],
		doc: "partie entière",
		fn: (e, [t]) => Math.floor(V(t))
	},
	ceil: {
		arity: [1, 1],
		doc: "entier supérieur",
		fn: (e, [t]) => Math.ceil(V(t))
	},
	round: {
		arity: [1, 1],
		doc: "arrondi",
		fn: (e, [t]) => Math.round(V(t))
	},
	sqrt: {
		arity: [1, 1],
		doc: "racine",
		fn: (e, [t]) => Math.sqrt(Math.max(0, V(t)))
	},
	pow: {
		arity: [2, 2],
		doc: "puissance",
		fn: (e, [t, n]) => V(t) ** +V(n)
	},
	sin: {
		arity: [1, 1],
		doc: "sinus (degrés)",
		fn: (e, [t]) => Math.sin(V(t) * Math.PI / 180)
	},
	cos: {
		arity: [1, 1],
		doc: "cosinus (degrés)",
		fn: (e, [t]) => Math.cos(V(t) * Math.PI / 180)
	},
	rand: {
		arity: [0, 2],
		doc: "rand() ∈ [0,1[, rand(a, b)",
		fn: (e, t) => t.length === 2 ? e.rng.range(V(t[0]), V(t[1])) : t.length === 1 ? e.rng.range(0, V(t[0])) : e.rng.next()
	},
	randint: {
		arity: [2, 2],
		doc: "entier dans [a, b]",
		fn: (e, [t, n]) => e.rng.int(V(t), V(n))
	},
	pick: {
		arity: [1, 32],
		doc: "une des valeurs au hasard",
		fn: (e, t) => e.rng.pick(t)
	},
	chance: {
		arity: [1, 1],
		doc: "vrai avec la probabilité p",
		fn: (e, [t]) => e.rng.chance(V(t))
	},
	noise: {
		arity: [2, 2],
		doc: "bruit lisse en (x, y), ∈ [-1, 1]",
		fn: (e, [t, n]) => mt(V(t), V(n))
	}
}, bt = /* @__PURE__ */ new Set([
	"and",
	"or",
	"not",
	"true",
	"false",
	"pi"
]);
function xt(e) {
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
var St = {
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
function Ct(e) {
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
				let i = yt[e];
				if (!i) throw Error(`fonction inconnue « ${e} » (connues : ${Object.keys(yt).join(", ")})`);
				if (t.length < i.arity[0] || t.length > i.arity[1]) throw Error(`${e} : ${t.length} argument(s), attendu ${i.arity[0]}–${i.arity[1]}`);
				return {
					k: "call",
					fn: e,
					args: t
				};
			}
			if (bt.has(e)) throw Error(`mot réservé « ${e} »`);
			return {
				k: "var",
				name: e
			};
		}
		throw Error(`« ${e} » inattendu`);
	}, a = (e) => {
		let t = i();
		for (;;) {
			let i = n(), o = i === void 0 ? void 0 : St[i];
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
var wt = (e, t) => !!e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, t);
function Tt(e, t) {
	if (wt(e, t)) return e[t];
	let n = e;
	for (let r of t.split(".")) if (wt(n, r) && ![
		"__proto__",
		"prototype",
		"constructor"
	].includes(r)) n = n[r];
	else throw Error(`variable inconnue « ${t} » (connues : ${Object.keys(e).slice(0, 20).join(", ")})`);
	return n;
}
function Et(e, t) {
	switch (e.k) {
		case "num":
		case "str": return e.v;
		case "var": {
			let n = Tt(t.vars, e.name);
			return typeof n == "number" || typeof n == "string" || typeof n == "boolean" ? n : V(n);
		}
		case "un": {
			let n = Et(e.a, t);
			return e.op === "-" ? -V(n) : !V(n);
		}
		case "tern": return V(Et(e.c, t)) ? Et(e.a, t) : Et(e.b, t);
		case "call": return yt[e.fn].fn(t, e.args.map((e) => Et(e, t)));
		case "bin": {
			if (e.op === "&&" || e.op === "and") return !!V(Et(e.a, t)) && !!V(Et(e.b, t));
			if (e.op === "||" || e.op === "or") return !!V(Et(e.a, t)) || !!V(Et(e.b, t));
			let n = Et(e.a, t), r = Et(e.b, t);
			switch (e.op) {
				case "+": return typeof n == "string" || typeof r == "string" ? `${n}${r}` : V(n) + V(r);
				case "-": return V(n) - V(r);
				case "*": return V(n) * V(r);
				case "/": return V(r) === 0 ? 0 : V(n) / V(r);
				case "%": return V(r) === 0 ? 0 : V(n) % V(r);
				case "^": return V(n) ** +V(r);
				case "==": return n === r || typeof n != "string" && typeof r != "string" && V(n) === V(r);
				case "!=": return !(n === r || typeof n != "string" && typeof r != "string" && V(n) === V(r));
				case "<": return V(n) < V(r);
				case ">": return V(n) > V(r);
				case "<=": return V(n) <= V(r);
				case ">=": return V(n) >= V(r);
			}
		}
	}
	return 0;
}
var Dt = /* @__PURE__ */ new Map();
function Ot(e) {
	let t = Dt.get(e);
	if (!t) {
		try {
			t = Ct(xt(e));
		} catch (e) {
			t = e instanceof Error ? e : Error(String(e));
		}
		Dt.size > 4e3 && Dt.clear(), Dt.set(e, t);
	}
	if (t instanceof Error) throw t;
	return t;
}
function kt(e) {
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
		r(Ot(t));
	} catch {
		return [];
	}
	return [...n];
}
var At = (e) => typeof e == "string" && e.trimStart().startsWith("=");
function jt(e, t) {
	return Et(Ot(e.trimStart().startsWith("=") ? e.trimStart().slice(1) : e), t);
}
function Mt(e, t, n, r = "", i = 0) {
	if (At(e)) try {
		return jt(e, t);
	} catch (e) {
		return n(r, e.message), i;
	}
	if (Array.isArray(e)) return e.map((e, a) => Mt(e, t, n, `${r}[${a}]`, i));
	if (e && typeof e == "object") {
		let a = {};
		for (let [o, s] of Object.entries(e)) a[o] = Mt(s, t, n, r ? `${r}.${o}` : o, i);
		return a;
	}
	return e;
}
// src/shared/rng.ts
function Nt(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t ^= t >>> 16, t = Math.imul(t, 2246822507), t ^= t >>> 13, t = Math.imul(t, 3266489909), t ^= t >>> 16, t >>> 0;
}
var Pt = class e {
	constructor(e = 1) {
		this.key = String(e);
		let t = Nt(this.key);
		this.s0 = t, this.s1 = Nt(this.key + "/a"), this.s2 = Nt(this.key + "/b"), this.s3 = 1;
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
}, Ft = [
	"nombre",
	"choix",
	"couleur",
	"matiere",
	"bool",
	"texte"
], It = {
	variantsPerModel: 32,
	variants: 512,
	depth: 4,
	uses: 64,
	levels: 16
}, H = (e) => !!e && typeof e == "object" && !Array.isArray(e), Lt = (e, t) => Object.prototype.hasOwnProperty.call(e, t), Rt = (e) => typeof e == "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e.trim()), zt = (e) => typeof e == "number" && Number.isFinite(e), Bt = (e) => e.replace(/[^\w-]/g, ""), Vt = (e) => Math.round(e * 1e4) / 1e4;
function Ht(e) {
	return At(e) ? !0 : Array.isArray(e) ? e.some(Ht) : H(e) ? Object.values(e).some(Ht) : !1;
}
function Ut(e, t, n = "", r = 0) {
	if (At(e)) t(e, n, r);
	else if (Array.isArray(e)) e.forEach((e) => Ut(e, t, n, r + 1));
	else if (H(e)) for (let [n, i] of Object.entries(e)) Ut(i, t, n, r + 1);
}
function Wt(e, t, n) {
	let r = H(e) && Lt(e, "default") ? e : { default: e }, i = Array.isArray(r.options) ? r.options.filter((e) => typeof e == "number" || typeof e == "string" || typeof e == "boolean").slice(0, 64) : void 0, a = r.default;
	typeof a != "number" && typeof a != "string" && typeof a != "boolean" && (a = i?.length ? i[0] : 0, H(e) && Lt(e, "default") && n.push({
		path: `${t}.default`,
		message: "valeur par défaut attendue (nombre, texte ou booléen)"
	}));
	let o;
	typeof r.type == "string" && Ft.includes(r.type) ? o = r.type : (r.type !== void 0 && n.push({
		path: `${t}.type`,
		message: `type inconnu (${Ft.join(", ")})`
	}), o = i?.length ? "choix" : typeof a == "number" ? "nombre" : typeof a == "boolean" ? "bool" : Rt(a) ? "couleur" : "texte");
	let s = {
		type: o,
		default: a
	};
	return zt(r.min) && (s.min = r.min), zt(r.max) && (s.max = r.max), s.min !== void 0 && s.max !== void 0 && s.min > s.max && ([s.min, s.max] = [s.max, s.min]), zt(r.step) && r.step > 0 && (s.step = r.step), i?.length && (s.options = i), typeof r.unit == "string" && (s.unit = r.unit.slice(0, 12)), typeof r.doc == "string" && (s.doc = r.doc.slice(0, 200)), s;
}
function Gt(e, t, n, r, i) {
	switch (e.type) {
		case "nombre": {
			if (!zt(t)) return t !== void 0 && i.push({
				path: r,
				message: "nombre attendu : valeur par défaut gardée"
			}), e.default;
			let a = t;
			if (e.min !== void 0 && a < e.min && (a = e.min), e.max !== void 0 && a > e.max && (a = e.max), e.step) {
				let t = e.min ?? 0;
				a = t + Math.round((a - t) / e.step) * e.step, e.max !== void 0 && a > e.max && (a -= e.step);
			} else if (n) {
				if (e.min !== void 0 && e.max !== void 0 && e.max > e.min) {
					let t = It.levels - 1;
					a = e.min + Math.round((a - e.min) / (e.max - e.min) * t) / t * (e.max - e.min);
				} else a = Math.round(a * 100) / 100;
			}
			return Vt(a);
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
		case "couleur": return Rt(t) ? t.trim().toLowerCase() : (t !== void 0 && i.push({
			path: r,
			message: "couleur #rrggbb attendue"
		}), e.default);
		case "bool": return typeof t == "boolean" ? t : typeof t == "number" ? t !== 0 : e.default;
		default: return typeof t == "string" ? t.slice(0, 80) : typeof t == "number" || typeof t == "boolean" ? String(t) : e.default;
	}
}
function Kt(e, t, n) {
	let r = H(e.models) ? e.models : {}, i = {}, a = n.unit, o = Array.isArray(e.place) ? e.place : [], s = n.catalogue ?? {}, c = (e) => Lt(r, e) ? H(r[e]) ? r[e] : null : Lt(s, e) ? s[e] : null, l = (e) => H(e.params) && Object.values(e.params).some((e) => H(e) && Lt(e, "default")) || Array.isArray(e.use) || H(e.vars) || e.unite !== void 0 || Array.isArray(e.parts) && e.parts.some((e) => H(e) && e.if !== void 0) || H(e.slots) || typeof e.famille == "string" || e.souple === !0 || Ht(e.parts) || Ht(e.clips) || Array.isArray(e.parts) && e.parts.some((e) => H(e) && e.matiere !== void 0), u = /* @__PURE__ */ new Set();
	for (let [e, t] of Object.entries(r)) H(t) && !n.isGen(t) && (a !== 1 || l(t)) && u.add(e);
	for (let e of o) {
		if (!H(e) || typeof e.model != "string") continue;
		let t = c(e.model);
		t && !n.isGen(t) && (H(e.params) || H(e.slots) || !Lt(r, e.model)) && u.add(e.model);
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
		if (H(i.params)) for (let [e, n] of Object.entries(i.params).slice(0, 48)) s[e] = Wt(n, `${o}.params.${e}`, t);
		let l = {};
		if (H(i.slots)) for (let [e, t] of Object.entries(i.slots).slice(0, 16)) H(t) && (l[Bt(e)] = {
			accepte: typeof t.accepte == "string" ? t.accepte : "",
			default: typeof t.default == "string" ? t.default : "",
			raw: t
		});
		let u = /* @__PURE__ */ new Map(), f = (e, t) => {
			let n = e.trimStart().slice(1).trim();
			for (let r of kt(e)) {
				let e = u.get(r) ?? {
					color: 0,
					other: 0
				};
				t && n === r ? e.color++ : e.other++, u.set(r, e);
			}
		};
		for (let e of Array.isArray(i.parts) ? i.parts : []) if (H(e)) for (let [t, n] of Object.entries(e)) t === "color" && At(n) ? f(n, !0) : Ut(n, (e) => f(e, !1));
		for (let e of [
			"use",
			"slots",
			"clips",
			"vars"
		]) Ut(i[e], (e) => f(e, !1));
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
			degagement: zt(i.degagement) ? Math.max(0, i.degagement) : 0,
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
			let r = (e) => typeof e == "number" ? Vt(e / a) : e;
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
		let s = H(n) ? n : {}, c = o / (e.native ? 1 : a), l = (e, n) => t.push({
			path: e || i,
			message: n
		}), u = {};
		for (let [n, a] of Object.entries(e.specs)) {
			let e = Lt(s, n) ? s[n] : void 0, o = At(e), d = o ? Mt(e, r, l, `${i}.${n}`, void 0) : e;
			c !== 1 && a.unit === "m" && typeof d == "number" && (d = Vt(d * c)), u[n] = Gt(a, d, o, `${i}.${n}`, t);
		}
		for (let [n, a] of Object.entries(s)) {
			if (Lt(e.specs, n)) continue;
			if (!e.preset) {
				t.push({
					path: `${i}.${n}`,
					message: `paramètre inconnu (${Object.keys(e.specs).join(", ") || "aucun paramètre déclaré"})`
				});
				continue;
			}
			let o = Mt(a, r, l, `${i}.${n}`, void 0);
			(typeof o == "number" || typeof o == "string" || typeof o == "boolean") && (u[n] = o);
		}
		return u;
	}, m = (e, n, r) => {
		let i = H(n) ? n : {}, a = {};
		for (let n of Object.keys(i)) Lt(e.slots, Bt(n)) || t.push({
			path: `${r}.${n}`,
			message: `emplacement inconnu (${Object.keys(e.slots).join(", ") || "aucun"})`
		});
		for (let [n, o] of Object.entries(e.slots)) {
			let e = Lt(i, n) ? i[n] : void 0, s = o.default ? {
				model: o.default,
				params: {}
			} : null;
			if (e === null || e === !1 || e === "" ? s = null : typeof e == "string" ? s = {
				model: e,
				params: {}
			} : H(e) && typeof e.model == "string" ? s = {
				model: e.model,
				params: H(e.params) ? e.params : {}
			} : H(e) && s && (s = {
				model: s.model,
				params: H(e.params) ? e.params : {}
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
		let d = new Pt(o), g = {
			vars: { ...r },
			rng: d
		}, _ = (e, n) => t.push({
			path: e || u,
			message: n
		}), v = [], y = e.native ? 1 : a;
		if (H(e.raw.vars)) for (let [t, n] of Object.entries(e.raw.vars).slice(0, 32)) {
			let e = Mt(n, g, _, `${u}.vars.${t}`, 0);
			(typeof e == "number" || typeof e == "string" || typeof e == "boolean") && (g.vars[t] = e);
		}
		let b = (e, t) => e.if === void 0 || !!Mt(e.if, g, _, `${t}.if`, !1);
		(Array.isArray(e.raw.parts) ? e.raw.parts : []).forEach((r, i) => {
			if (!H(r) || !b(r, `${u}.parts.${i}`)) return;
			let a = { ...r };
			if (delete a.if, !s && At(a.color)) {
				let t = a.color.trimStart().slice(1).trim();
				e.free.has(t) && (delete a.color, a.role = `~${t}`);
			}
			let o = Mt(a, g, _, `${u}.parts.${i}`, 0);
			if (o.matiere !== void 0) {
				let e = String(o.matiere), r = Lt(n.matieres, e) ? n.matieres[e] : null;
				r ? (r.color && o.color === void 0 && (o.color = r.color), r.tex !== void 0 && o.tex === void 0 && (o.tex = r.tex), r.glow !== void 0 && o.glow === void 0 && (o.glow = r.glow), r.finish !== void 0 && o.finish === void 0 && (o.finish = r.finish)) : t.push({
					path: `${u}.parts.${i}.matiere`,
					message: `matière inconnue « ${e} » (${Object.keys(n.matieres).join(", ")})`
				}), o = { ...o }, delete o.matiere;
			}
			v.push(y === 1 ? o : n.scalePart(o, y));
		});
		let x = [];
		(Array.isArray(e.raw.use) ? e.raw.use : []).slice(0, It.uses).forEach((e, t) => H(e) && b(e, `${u}.use.${t}`) && x.push({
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
			if (l.length + 1 >= It.depth) {
				t.push({
					path: r.path,
					message: `plus de ${It.depth} niveaux de modèles imbriqués`
				});
				continue;
			}
			let u = r.raw.repeat === void 0 ? 1 : Mt(r.raw.repeat, g, _, `${r.path}.repeat`, 1), b = Math.max(0, Math.min(It.uses, Math.round(zt(u) ? u : 1))), x = Bt(typeof r.raw.name == "string" && r.raw.name ? r.raw.name : i) || "piece";
			for (let c = 0; c < b; c++) {
				if (++C > It.uses) {
					t.push({
						path: r.path,
						message: `plus de ${It.uses} sous-modèles : suite ignorée`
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
				]) r.raw[e] !== void 0 && (w[e] = Mt(r.raw[e], u, _, `${r.path}.${e}`, 0));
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
							return t.color === void 0 && n && e.roles && Rt(e.roles[n]) ? {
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
					let n = Bt(typeof e.name == "string" && e.name ? e.name : `piece${t}`);
					v.push({
						...e,
						name: `${f}_${n}`,
						parent: typeof e.parent == "string" && e.parent ? `${f}_${Bt(e.parent)}` : f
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
		let l = JSON.stringify([c, i]), u = `${e.name}~${Nt(l).toString(36)}`;
		if (!e.variants.has(u)) {
			if (e.variants.size >= It.variantsPerModel || _ >= It.variants) {
				v || t.push({
					path: o,
					message: `plus de ${It.variantsPerModel} variantes de « ${e.name} » (ou ${It.variants} au total) : la plus proche est réutilisée ; donnez un step ou des options aux paramètres`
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
			if (e.preset && (O.params = r, E.seed === void 0 && (O.seed = e.name)), H(p)) {
				let i = Mt(p, {
					vars: { ...r },
					rng: new Pt(`${e.name}/clips`)
				}, (n, r) => t.push({
					path: n || `models.${e.name}.clips`,
					message: r
				}), `models.${e.name}.clips`, 0);
				O.clips = a !== 1 && !e.native ? Object.fromEntries(Object.entries(i).map(([e, t]) => [e, H(t) ? n.scaleClip(t, a) : t])) : i;
			}
			g[u] = O;
		}
		return {
			model: u,
			roles: s
		};
	}, x = o.map((e, r) => {
		if (!H(e)) return e;
		let i = a === 1 ? e : n.scalePlace(e, a), o = typeof i.model == "string" ? i.model : "";
		if (!u.has(o)) return i;
		let s = f(o);
		if (!s) return i;
		let c = `place.${r}`, { params: l, slots: d, ...h } = i;
		i = h;
		let g = m(s, d, `${c}.slots`), _ = H(i.roles) ? i.roles : {}, v = n.copies(i), y = new Pt(`${i.seed ?? r}/${o}/params`);
		if (v > 1 && Ht(l)) {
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
			return qt(t), {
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
		if (!H(t) || n.isGen(t) || !l(t)) continue;
		let r = f(e);
		r && (i[e] = r.info);
	}
	for (let e of u) !Lt(r, e) && d.get(e)?.info.variants.length && (i[e] = d.get(e).info);
	for (let e of u) !Lt(i, e) && d.get(e)?.info.variants.length && Object.keys(d.get(e).specs).length && (i[e] = d.get(e).info);
	return {
		src: {
			...e,
			models: g,
			place: x
		},
		prefabs: i
	};
}
function qt(e) {
	let t = /* @__PURE__ */ new Set(), n = 0;
	for (let r of e) {
		let i = `${r.path}\u0000${r.message}`;
		t.has(i) || (t.add(i), e[n++] = r);
	}
	e.length = n;
}
// src/shared/monde/geometry.ts
var Jt = class {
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
}, Yt = [
	8,
	14,
	24
];
function Xt(e, t, n, r = Math.PI * 2, i = !1, a = !1) {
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
function Zt(e, t, n, r, i) {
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
function Qt(e, t, n, r, i, a) {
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
function $t(e, t, n, r) {
	let i = Math.max(3, Math.round(r / 3)), a = [];
	for (let e = 0; e <= i; e++) {
		let r = -Math.PI / 2 + e / i * (Math.PI / 2);
		a.push([Math.cos(r) * t, -n / 2 + Math.sin(r) * t]);
	}
	for (let e = 0; e <= i; e++) {
		let r = e / i * (Math.PI / 2);
		a.push([Math.cos(r) * t, n / 2 + Math.sin(r) * t]);
	}
	a[0][0] = 0, a[a.length - 1][0] = 0, Xt(e, a, r);
}
function en(e, t, n, r, i) {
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
function tn(e) {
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
function nn(e, t, n, r = 0) {
	let i = tn(t), a = n / 2;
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
function rn(e, t, n, r, i, a = Math.max(5, Math.round(i * .6))) {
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
var an = /* @__PURE__ */ new Map();
function on(e) {
	let t = 2166136261, n = 0;
	for (let r of e) for (let e of r) for (let r of e) t = Math.imul(t ^ Math.round(r * 1e3), 16777619), n++;
	return `${e.length}:${n}:${t >>> 0}`;
}
function sn(e, t) {
	let n = e.shape;
	if (!n) return null;
	let r = `${t}|${n.kind}|${n.a.join(",")}|${JSON.stringify(n.pts)}|${n.lines ? on(n.lines) : ""}|${e.off.join(",")}`, i = an.get(r);
	if (i) return i;
	let a = cn(n, Yt[t] ?? 14).done(e.off);
	return an.size > 512 && an.clear(), an.set(r, a), a;
}
function cn(e, t) {
	let n = new Jt(), r = e.a;
	switch (e.kind) {
		case "box":
			Qt(n, r[0], r[1], r[2], r[3], t);
			break;
		case "sphere":
			Zt(n, r[0], r[1], r[2], t);
			break;
		case "capsule":
			$t(n, r[0], r[1], t);
			break;
		case "cylinder":
			Xt(n, [[r[0], -r[1] / 2], [r[2], r[1] / 2]], t, Math.PI * 2, !0, !0);
			break;
		case "torus":
			en(n, r[0], r[1], r[2], t);
			break;
		case "lathe":
			Xt(n, e.pts, t, Math.PI * 2, !0, !0);
			break;
		case "extrude":
			nn(n, e.pts, r[0], r[1] ?? 0);
			break;
		case "tube":
			if (e.lines) for (let i of e.lines) rn(n, i, r[0], r[1], t, Math.max(4, Math.round(t * .25)));
			else rn(n, e.pts, r[0], r[1], t);
			break;
		case "plane": {
			let e = r[0] / 2, t = r[1] / 2, i = n.v(-e, 0, -t, 0, 1, 0, -e, -t), a = n.v(e, 0, -t, 0, 1, 0, e, -t), o = n.v(e, 0, t, 0, 1, 0, e, t), s = n.v(-e, 0, t, 0, 1, 0, -e, t);
			n.quad(i, s, o, a);
			break;
		}
	}
	return n;
}
function ln(e, t) {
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
function un(e, t, n, r, i) {
	let a = !1;
	if (typeof r == "number" && Number.isFinite(r) && r !== e.speed) {
		let n = (t - e.start) * e.speed;
		e.speed = Math.max(0, Math.min(8, r)), e.start = e.speed > 0 ? t - n / e.speed : t, a = !0;
	}
	return i !== void 0 && i !== e.fixed && (e.fixed = i, a = !0), typeof n == "string" && n !== e.clip && (e.prev = e.clip, e.prevStart = e.start, e.prevSpeed = e.speed, e.blendStart = t, e.clip = n, e.start = t, a = !0), a;
}
function dn(e, t, n, r) {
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
function fn(e, t, n, r, i) {
	return r === null ? (i - t) * n / e.ms : r;
}
function pn(e, t, n, r, i, a) {
	for (let o of e.tracks) {
		let s = dn(o.keys, t + o.phase, e.loop, e.smooth), c = o.part * i + o.ch;
		a & 1 << o.ch ? r[c] += (s - 1) * n : r[c] += s * n;
	}
}
function mn(e, t, n, r) {
	return hn(e.clips, t, n, r, 7, 64);
}
function hn(e, t, n, r, i, a) {
	r.fill(0);
	for (let e = 0; e < i; e++) if (a & 1 << e) for (let t = e; t < r.length; t += i) r[t] = 1;
	let o = e.get(t.clip);
	o && !o.loop && t.fixed === null && o.then && o.then !== t.clip && e.has(o.then) && fn(o, t.start, t.speed, null, n) >= 1 && (un(t, t.start + o.ms / Math.max(.001, t.speed), o.then), o = e.get(t.clip));
	let s = t.prev ? Math.min(1, (n - t.blendStart) / 160) : 1, c = !1;
	if (o) {
		let l = fn(o, t.start, t.speed, t.fixed, n);
		pn(o, l, s, r, i, a);
		let u = !!o.then && o.then !== t.clip && e.has(o.then);
		c = t.fixed === null && t.speed > 0 && (o.loop || l < 1 || u);
	}
	if (s < 1) {
		let o = e.get(t.prev);
		o && pn(o, fn(o, t.prevStart, t.prevSpeed, null, n), 1 - s, r, i, a), c = !0;
	} else t.prev = "";
	return c;
}
function gn(e, t, n, i) {
	let a = n * 7, o = t[a + 6];
	return r(i, e.at[0] + t[a + 3], e.at[1] + t[a + 4], e.at[2] + t[a + 5], e.rot[0] + t[a], e.rot[1] + t[a + 1], e.rot[2] + t[a + 2], e.scale[0] * o, e.scale[1] * o, e.scale[2] * o);
}
function _n(e, t, r, i, a) {
	let o = e.parts;
	for (let e = 0; e < o.length; e++) {
		gn(o[e], t, e, a);
		let s = o[e].parent, c = s >= 0 ? i.subarray(s * 16, s * 16 + 16) : r;
		n(i.subarray(e * 16, e * 16 + 16), c, a);
	}
}
// src/shared/monde/supports.ts
var vn = /* @__PURE__ */ new WeakMap(), yn = /* @__PURE__ */ new Map(), bn = 4, xn = (e) => `${e.id}|${e.seed}|${JSON.stringify(e.params)}`;
function Sn(e, t) {
	let n = xn(e);
	if (yn.has(n) || t.length < 9) return !1;
	let r = {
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
	for (let e = 0; e < t.length; e += 3) for (let n = 0; n < 3; n++) {
		let i = t[e + n];
		i < r.min[n] && (r.min[n] = i), i > r.max[n] && (r.max[n] = i);
	}
	let i = r.max[1] - r.min[1], a = Array.from({ length: bn }, () => ({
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
	}));
	if (i > 1e-6) for (let e = 0; e < t.length; e += 3) {
		let n = a[Math.min(3, Math.floor((t[e + 1] - r.min[1]) / i * bn))];
		for (let r of [0, 2]) {
			let i = t[e + r];
			i < n.min[r] && (n.min[r] = i), i > n.max[r] && (n.max[r] = i);
		}
	}
	return a.forEach((e, t) => {
		e.min[1] = r.min[1] + t * i / bn, e.max[1] = r.min[1] + (t + 1) * i / bn;
	}), yn.set(n, {
		bounds: r,
		slabs: a.filter((e) => Number.isFinite(e.min[0]))
	}), yn.size > 400 && yn.delete(yn.keys().next().value), !0;
}
function Cn(e) {
	return e.gen ? yn.get(xn(e.gen)) ?? null : null;
}
function wn(e) {
	if (e.gen) return {
		bounds: Cn(e)?.bounds ?? null,
		parts: e.parts.map(() => null)
	};
	let n = vn.get(e);
	if (n) return n;
	let r = e.parts.length, i = new Float32Array(r * 7);
	for (let e = 6; e < i.length; e += 7) i[e] = 1;
	let a = new Float32Array(r * 16);
	_n(e, i, t(), a, t());
	let o = [], s = null;
	for (let t = 0; t < r; t++) {
		let n = e.parts[t], r = n.hidden ? null : sn(n, 0);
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
	return vn.set(e, c), c;
}
function Tn(e) {
	return wn(e).bounds;
}
var En = {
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
function Dn(e, t) {
	let n = wn(e), r = null, i = (e) => {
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
function On(e, t, n, r, i, a = 0, o = 0) {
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
function kn(e, t, n) {
	let r = !1;
	for (let i = 0, a = n.length - 1; i < n.length; a = i++) {
		let [o, s] = n[i], [c, l] = n[a];
		s > t != l > t && e < (c - o) * (t - s) / (l - s) + o && (r = !r);
	}
	return r;
}
function An(e) {
	let t = /* @__PURE__ */ new Set(["top"]);
	for (let n of e.parts) n.surface && t.add(n.surface);
	return [...t];
}
function jn(e, t, n) {
	let r = Math.cos(n), i = Math.sin(n);
	return [e * r + t * i, -e * i + t * r];
}
// src/shared/monde/espace.ts
var U = (e) => !!e && typeof e == "object" && !Array.isArray(e), Mn = (e) => typeof e == "number" && Number.isFinite(e), Nn = (e, t) => Mn(e) ? e : t, Pn = (e) => typeof e == "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e.trim()), Fn = (e) => e.replace(/[^\w-]/g, ""), In = (e, t) => Object.prototype.hasOwnProperty.call(e, t), Ln = 180 / Math.PI, Rn = {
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
}, zn = [
	"drystone",
	"coping",
	"fence",
	"picket",
	"hedge",
	"railing",
	"bamboo"
], Bn = {
	haie: "hedge",
	cloture: "fence",
	palissade: "picket",
	muret: "coping",
	"pierre-seche": "drystone",
	grille: "railing",
	bambou: "bamboo"
};
function Vn(e, t, n) {
	let r = e.espace, i = [], a = {};
	if (!U(r)) return {
		src: e,
		contour: null,
		edges: i,
		openings: a
	};
	let o = (e) => e / n, s = (Array.isArray(r.contour) ? r.contour : []).filter((e) => Array.isArray(e) && e.length >= 2 && Mn(e[0]) && Mn(e[1])).map((e) => [e[0], e[1]]);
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
	let c = {}, l = U(e.models) ? e.models : {}, u = [], d = /* @__PURE__ */ new Set(), f = (e) => {
		let t = Fn(e) || "zone";
		for (; d.has(t);) t += "_";
		return d.add(t), t;
	}, p = Mn(r.hauteur) && r.hauteur > 0 ? r.hauteur : 0, m = r.murs === "pleins", h = (e, t, n, r, i) => ({ parts: [{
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
	}] }), g = (Array.isArray(r.zones) ? r.zones : []).filter(U).slice(0, 24);
	g.some((e) => !Array.isArray(e.contour)) || g.unshift({
		nom: "plancher",
		couleur: "#d9d2c5"
	}), g.forEach((e, n) => {
		let r = `espace.zones.${n}`, i = Array.isArray(e.contour) ? e.contour.filter((e) => Array.isArray(e) && e.length >= 2 && Mn(e[0]) && Mn(e[1])).map((e) => [e[0], e[1]]).slice(0, 60) : null, a = i && i.length >= 3 ? i : s, l = typeof e.revetement == "string" ? e.revetement : "", d = In(Rn, l) ? Rn[l] : null;
		l && !d && t.push({
			path: `${r}.revetement`,
			message: `revêtement inconnu « ${l} » (${Object.keys(Rn).join(", ")})`
		});
		let p = {
			color: Pn(e.couleur) ? e.couleur : d?.color ?? "#d9d2c5",
			tex: e.tex === void 0 ? d?.tex : e.tex
		}, m = f(typeof e.nom == "string" && e.nom ? e.nom : `zone${n}`);
		c[`espace:zone_${m}`] = h(a, o(-.01 + n * .003), p, {
			name: "top",
			from: "origine"
		}), u.push({
			model: `espace:zone_${m}`,
			name: m,
			shadow: !1
		}), (Array.isArray(e.layers) ? e.layers : []).filter(U).slice(0, 12).forEach((e, t) => {
			if (typeof e.model != "string") return;
			let n = Math.max(o(.05), Nn(e.cell, o(1))), r = Math.abs(Hn(a)), i = Mn(e.count) ? e.count : Math.round(r / (n * n) * Math.max(0, Math.min(1, Nn(e.density, 1)))), { cell: s, density: c, count: l, ...d } = e;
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
	let _ = (Array.isArray(r.bords) ? r.bords : []).filter(U), v = Object.assign({}, ..._.filter((e) => !Mn(e.bord))), y = {}, b = Un(o), x = s.length, S = (Array.isArray(e.ouvertures) ? e.ouvertures : []).slice(0, 24), C = S.map((e, n) => {
		if ((!U(e) || !Mn(e.bord) || !Number.isInteger(e.bord) || e.bord < 0 || e.bord >= x) && t.push({
			path: `ouvertures.${n}.bord`,
			message: `rang de bord attendu (0 à ${x - 1})`
		}), !U(e)) return "";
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
		if (T.startsWith("wall.") && (T = T.slice(5)), In(Bn, T) && (T = Bn[T]), T === "aucun" || T === "none") continue;
		let E = (d[0] - r[0]) / h, D = (d[1] - r[1]) / h, O = (r[0] + d[0]) / 2, k = (r[1] + d[1]) / 2, A = -D, j = E;
		kn(O + A * h * .001, k + j * h * .001, s) || ([A, j] = [-A, -j]);
		let ee = Math.atan2(A, j), M = Math.cos(ee), te = -Math.sin(ee), ne = (e, t) => [O + e * M + t * A, k + e * te + t * j], N = Mn(g.hauteur) && g.hauteur > 0 ? g.hauteur : p || o(T === "mur" ? 2.5 : 1.2), P = Mn(g.epaisseur) && g.epaisseur > 0 ? g.epaisseur : o(.1);
		(T === "mur" || zn.includes(T)) && i.push({
			bord: e,
			m: [O * n, k * n],
			l: [M, te],
			n: [A, j],
			L: h * n,
			inset: T === "mur" ? -P / 2 * n : 0,
			yaw: ee,
			height: N * n
		});
		let F = [];
		[...(Array.isArray(g.ouvertures) ? g.ouvertures : []).filter(U).slice(0, 12).map((e, t) => ({
			o: e,
			op: `${w}.ouvertures.${t}`,
			index: -1
		})), ...S.map((e, t) => ({
			o: e,
			op: `ouvertures.${t}`,
			index: t
		})).filter((t) => U(t.o) && t.o.bord === e)].forEach(({ o: e, op: n, index: r }) => {
			let i = typeof e.type == "string" ? e.type : "", a = typeof e.model == "string" ? e.model : i, s = U(l[a]) ? l[a] : In(b, a) ? b[a] : null;
			if (!s) {
				t.push({
					path: n,
					message: `ouverture sans modèle connu (« ${a} ») : model d'un modèle du monde, ou type ${Object.keys(b).join(", ")}`
				});
				return;
			}
			let c = U(e.params) ? e.params : {}, u = (e) => U(s.params) && In(s.params, e) ? U(s.params[e]) ? s.params[e].default : s.params[e] : void 0, d = Nn(e.largeur, Nn(c.largeur, Nn(u("largeur"), o(.9)))), f = Nn(e.hauteur, Nn(c.hauteur, Nn(u("hauteur"), o(2)))), p = Math.max(0, Nn(e.allege, a === "fenetre" ? o(.9) : 0)), m = -h / 2 + Nn(e.at, h / 2), g = Math.max(-h / 2, m - d / 2), _ = Math.min(h / 2, m + d / 2);
			_ - g < d - 1e-6 && t.push({
				path: n,
				message: "ouverture plus large que la place disponible sur ce bord : rognée"
			}), F.some((e) => g < e.x1 && _ > e.x0) ? t.push({
				path: n,
				message: "ouverture qui en chevauche une autre : ignorée"
			}) : F.push({
				x0: g,
				x1: _,
				y0: Math.min(p, N),
				y1: Math.min(p + f, N),
				raw: e,
				model: a,
				path: n,
				index: r
			});
		}), F.sort((e, t) => e.x0 - t.x0);
		let re = f(`mur${e}`);
		if (T === "mur") {
			let e = Pn(g.couleur) ? { color: g.couleur } : typeof g.matiere == "string" ? { matiere: g.matiere } : { color: "#f4f1ea" };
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
						P
					],
					at: [
						(r + i) / 2,
						(a + o) / 2,
						-P / 2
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
			for (let e of F) r(i, e.x0, 0, N), r(e.x0, e.x1, 0, e.y0), r(e.x0, e.x1, e.y1, N), i = e.x1;
			r(i, h / 2, 0, N), m ? n.push({
				name: "angle",
				box: [
					P,
					N,
					P
				],
				at: [
					h / 2 + P / 2,
					N / 2,
					-P / 2
				],
				...e
			}) : n.push({
				name: "chant",
				plane: [h + P, P],
				at: [
					P / 2,
					N,
					-P / 2
				],
				color: "#8a8f98"
			}), c[`espace:${re}`] = { parts: n }, u.push({
				model: `espace:${re}`,
				name: re,
				at: [
					O,
					0,
					k
				],
				rot: [
					0,
					ee * Ln,
					0
				],
				shadow: !1
			});
		} else if (zn.includes(T)) {
			let e = -h / 2, t = [];
			for (let n of F) t.push([e, n.x0]), e = n.x1;
			t.push([e, h / 2]), t.filter(([e, t]) => t - e > o(.05)).forEach(([e, t], r) => {
				let [i, a] = ne(e, 0), [o, s] = ne(t, 0), l = `espace:${re}_${r}`, d = U(g.params) ? g.params : {};
				c[l] = {
					gen: "wall",
					seed: l,
					params: {
						height: Mn(g.hauteur) && g.hauteur > 0 ? g.hauteur * n : 0,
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
				message: `type de bord inconnu « ${T} » (mur, aucun, ${zn.join(", ")}, ${Object.keys(Bn).join(", ")})`
			});
			continue;
		}
		for (let t of F) {
			let n = (t.x0 + t.x1) / 2, [r, i] = ne(n, T === "mur" ? -P / 2 : 0), o = U(l[t.model]) ? l[t.model] : b[t.model];
			U(l[t.model]) || (c[t.model] = o);
			let s = { ...U(t.raw.params) ? t.raw.params : {} }, d = U(o.params) ? o.params : {};
			In(d, "largeur") && s.largeur === void 0 && (s.largeur = t.x1 - t.x0), In(d, "hauteur") && s.hauteur === void 0 && (s.hauteur = t.y1 - t.y0);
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
					ee * Ln + (t.raw.sens === "inverse" ? 180 : 0),
					0
				],
				...Object.keys(s).length ? { params: s } : {},
				...U(t.raw.slots) ? { slots: t.raw.slots } : {}
			});
		}
	}
	if (r.plafond && p) {
		let e = U(r.plafond) ? r.plafond : {};
		c["espace:plafond"] = h(s, p + o(.01), { color: Pn(e.couleur) ? e.couleur : "#fbfaf7" }, {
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
function Hn(e) {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += (e[r][0] + e[n][0]) * (e[r][1] - e[n][1]);
	return t / 2;
}
function Un(e) {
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
var W = (e, t, n, r) => ({
	default: e,
	min: t,
	max: n,
	step: r,
	unit: "m"
}), Wn = (e, ...t) => ({
	default: e,
	options: [e, ...t.filter((t) => t !== e)]
}), Gn = (e, ...t) => ({
	...Wn(e, ...t),
	unit: "m"
}), Kn = (e) => ({
	type: "matiere",
	default: e
}), G = (e) => ({ default: e }), qn = (e) => ({
	type: "bool",
	default: e
}), Jn = "= allume ? 0.75 : 0", Yn = {
	famille: "lit",
	pose: "sol",
	tags: ["chambre"],
	params: {
		type: Wn("simple", "mezzanine", "superpose"),
		largeur: Gn(.9, 1.2, 1.4, 1.6),
		longueur: Gn(2, 1.9, 2.1),
		structure: Kn("pin"),
		drap: G("#f4f1ea"),
		couette: G("#7fa6c9"),
		tete: qn(!0)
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
}, Xn = {
	famille: "bureau",
	pose: "sol",
	tags: ["chambre", "bureau"],
	params: {
		largeur: W(1.2, .8, 2.4, .1),
		profondeur: Gn(.6, .5, .7, .8),
		hauteur: W(.74, .5, 1.1, .02),
		plateau: Kn("chene"),
		pietement: Wn("panneaux", "metal", "treteaux"),
		teinte: G("#f1eee8"),
		caisson: qn(!1)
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
}, Zn = {
	famille: "table",
	pose: "sol",
	tags: [
		"salon",
		"jardin",
		"cuisine"
	],
	params: {
		forme: Wn("rectangle", "ronde"),
		largeur: W(1.2, .4, 3, .1),
		profondeur: W(.8, .4, 1.6, .1),
		hauteur: W(.74, .3, 1.1, .02),
		plateau: Kn("chene"),
		pieds: Kn("metal-noir")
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
}, Qn = {
	famille: "etagere",
	pose: "mur",
	tags: [
		"chambre",
		"salon",
		"bureau"
	],
	params: {
		pose: Wn("mur", "sol"),
		largeur: W(.8, .3, 2.4, .1),
		niveaux: Wn(3, 1, 2, 4, 5, 6),
		ecart: W(.32, .2, .5, .02),
		profondeur: Gn(.22, .15, .3, .4),
		structure: Kn("chene"),
		fond: qn(!1)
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
}, $n = {
	famille: "rangement",
	pose: "sol",
	tags: ["chambre", "entree"],
	params: {
		largeur: W(1, .5, 3, .25),
		hauteur: W(2, 1.2, 2.6, .1),
		profondeur: Gn(.6, .45, .65),
		portes: Wn("battantes", "coulissantes"),
		structure: Kn("bois-blanc"),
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
}, er = {
	famille: "rangement",
	pose: "sol",
	tags: ["chambre", "entree"],
	params: {
		largeur: W(.8, .4, 1.8, .1),
		hauteur: W(.8, .4, 1.3, .1),
		profondeur: Gn(.45, .35, .55),
		tiroirs: Wn(3, 1, 2, 4, 5),
		structure: Kn("chene"),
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
}, tr = {
	famille: "tapis",
	pose: "sol",
	tags: ["chambre", "salon"],
	params: {
		forme: Wn("rectangle", "rond"),
		largeur: W(1.6, .5, 4, .1),
		longueur: W(1.1, .5, 4, .1),
		teinte: G("#3d6b8c"),
		motif: Wn("uni", "tricot", "rayures", "pois", "damier", "chevron", "ecailles", "hachures", "carrelage", "brique", "nuages", "camouflage", "fourrure"),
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
}, nr = {
	famille: "coussin",
	souple: !0,
	pose: "dessus",
	tags: ["chambre", "salon"],
	params: {
		forme: Wn("carre", "rond"),
		taille: W(.45, .3, .8, .05),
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
}, rr = {
	famille: "rideau",
	souple: !0,
	pose: "mur",
	tags: ["chambre", "salon"],
	params: {
		largeur: W(1.6, .6, 4, .1),
		hauteur: W(2.2, 1, 3, .1),
		ouverture: Wn(.5, 0, .25, .75, 1),
		teinte: G("#d9d0c1"),
		tringle: Kn("metal-noir")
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
}, ir = (e) => [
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
		glow: Jn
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
		glow: Jn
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
		glow: Jn
	}
], ar = {
	abat: Wn("cone", "cylindre", "boule"),
	teinte: G("#fff1c9"),
	structure: Kn("laiton"),
	allume: qn(!0)
}, or = {
	famille: "luminaire",
	pose: "sol",
	tags: ["salon", "chambre"],
	params: {
		hauteur: W(1.5, 1.1, 1.9, .1),
		...ar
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
		...ir("= hauteur - 0.12")
	]
}, sr = {
	famille: "luminaire",
	pose: "dessus",
	tags: ["bureau", "chevet"],
	params: {
		hauteur: W(.4, .25, .7, .05),
		...ar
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
			glow: Jn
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
			glow: Jn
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
			glow: Jn
		}
	]
}, cr = {
	famille: "luminaire",
	pose: "plafond",
	tags: [
		"salon",
		"chambre",
		"cuisine"
	],
	params: {
		longueur: W(.6, .2, 1.6, .1),
		...ar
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
			glow: Jn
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
			glow: Jn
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
			glow: Jn
		}
	]
}, lr = {
	famille: "luminaire",
	pose: "mur",
	tags: ["chambre", "couloir"],
	params: {
		teinte: G("#fff1c9"),
		structure: Kn("laiton"),
		allume: qn(!0)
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
			glow: Jn
		}
	]
}, ur = {
	famille: "decoration",
	pose: "mur",
	tags: ["chambre", "salon"],
	params: {
		largeur: W(.5, .15, 2, .05),
		hauteur: W(.4, .15, 2, .05),
		cadre: G("#2a2623"),
		image: G("#c9d6df"),
		miroir: qn(!1)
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
}, dr = {
	famille: "decoration",
	pose: "mur",
	tags: ["chambre", "salon"],
	params: {
		largeur: W(.5, .15, 1.5, .05),
		hauteur: W(.7, .15, 1.5, .05),
		image: {
			type: "texte",
			default: ""
		},
		baguette: Wn("aucune", "noire", "bois", "blanche"),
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
}, fr = {
	famille: "plante",
	souple: !0,
	pose: "sol",
	tags: [
		"salon",
		"chambre",
		"terrasse"
	],
	params: {
		forme: Wn("buisson", "palmier", "cactus"),
		taille: W(.8, .2, 2.2, .1),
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
}, pr = {
	famille: "jardin",
	pose: "sol",
	tags: [
		"jardin",
		"terrasse",
		"potager"
	],
	params: {
		largeur: W(1.2, .4, 3, .1),
		profondeur: W(.4, .3, 1.5, .1),
		hauteur: W(.4, .2, .9, .1),
		structure: Kn("pin")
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
}, mr = {
	famille: "jardin",
	pose: "sol",
	tags: ["jardin", "potager"],
	params: {
		largeur: W(1.2, .6, 3, .1),
		longueur: W(1.2, .6, 4, .1),
		rangs: Wn(4, 2, 3, 5, 6),
		structure: Kn("pin"),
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
}, hr = {
	famille: "jardin",
	pose: "sol",
	tags: ["jardin", "abri"],
	params: {
		largeur: W(2.4, 1.5, 5, .1),
		profondeur: W(2, 1.5, 4, .1),
		hauteur: W(2, 1.8, 2.6, .1),
		structure: Kn("pin"),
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
}, gr = {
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
}, _r = {
	famille: "luminaire",
	pose: "sol",
	tags: ["jardin", "allee"],
	params: {
		hauteur: W(.6, .3, 1.2, .1),
		teinte: G("#fff1c9"),
		structure: Kn("metal-noir"),
		allume: qn(!0)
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
			glow: Jn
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
}, vr = Object.fromEntries(Object.entries({
	lit: Yn,
	bureau: Xn,
	table: Zn,
	etagere: Qn,
	armoire: $n,
	commode: er,
	tapis: tr,
	coussin: nr,
	rideau: rr,
	lampadaire: or,
	lampe: sr,
	suspension: cr,
	applique: lr,
	cadre: ur,
	poster: dr,
	plante: fr,
	bac: pr,
	potager: mr,
	cabane: hr,
	barbecue: gr,
	borne: _r
}).map(([e, t]) => [e, {
	unite: "m",
	...t
}])), yr = .012, br = .1, xr = 40, Sr = /* @__PURE__ */ new WeakMap(), Cr = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2], wr = (e, t) => [
	e[1] * t[2] - e[2] * t[1],
	e[2] * t[0] - e[0] * t[2],
	e[0] * t[1] - e[1] * t[0]
];
function Tr(e, t, n) {
	return [
		e[0] * t[0] + e[4] * t[1] + e[8] * t[2] + (n ? e[12] : 0),
		e[1] * t[0] + e[5] * t[1] + e[9] * t[2] + (n ? e[13] : 0),
		e[2] * t[0] + e[6] * t[1] + e[10] * t[2] + (n ? e[14] : 0)
	];
}
function Er(e, t) {
	let n = [
		0,
		1,
		2
	].map((n) => Tr(t, [
		e.ax[n][0] * e.h[n],
		e.ax[n][1] * e.h[n],
		e.ax[n][2] * e.h[n]
	], !1)), r = n.map((e) => Math.hypot(e[0], e[1], e[2])), i = n.map((n, i) => r[i] > 1e-9 ? [
		n[0] / r[i],
		n[1] / r[i],
		n[2] / r[i]
	] : Dr(Tr(t, e.ax[i], !1)));
	return {
		c: Tr(t, e.c, !0),
		ax: i,
		h: r,
		...e.round ? { round: e.round } : {}
	};
}
function Dr(e) {
	let t = Math.hypot(e[0], e[1], e[2]) || 1;
	return [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}
function Or(e) {
	let n = e.parts.length, r = new Float32Array(n * 7);
	for (let e = 6; e < r.length; e += 7) r[e] = 1;
	let i = new Float32Array(n * 16);
	_n(e, r, t(), i, t());
	let a = [];
	for (let t = 0; t < n; t++) {
		let n = e.parts[t], r = n.hidden ? null : sn(n, 0);
		if (!r) continue;
		let o = [
			Infinity,
			Infinity,
			Infinity
		], s = [
			-Infinity,
			-Infinity,
			-Infinity
		];
		for (let e = 0; e < r.pos.length; e += 3) for (let t = 0; t < 3; t++) {
			let n = r.pos[e + t];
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
			box: Er(c, i.subarray(t * 16, t * 16 + 16)),
			part: t
		});
	}
	return a;
}
function kr(e) {
	if (e.collider === "none") return [];
	if (e.collider) return e.collider;
	if (e.gen) return (Cn(e)?.slabs ?? []).map((e) => ({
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
	let t = Sr.get(e);
	if (t) return t;
	let n = Or(e).map((e) => e.box);
	if (n.length > xr) {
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
			let n = Ar(r);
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
	return Sr.set(e, n), n;
}
function Ar(e) {
	return [
		0,
		1,
		2
	].map((t) => Math.abs(e.ax[0][t]) * e.h[0] + Math.abs(e.ax[1][t]) * e.h[1] + Math.abs(e.ax[2][t]) * e.h[2]);
}
function jr(e, t) {
	let n = [
		t.c[0] - e.c[0],
		t.c[1] - e.c[1],
		t.c[2] - e.c[2]
	], r = Infinity, i = (i) => {
		let a = Math.hypot(i[0], i[1], i[2]);
		if (a < 1e-8) return !0;
		let o = (Math.abs(Cr(e.ax[0], i)) * e.h[0] + Math.abs(Cr(e.ax[1], i)) * e.h[1] + Math.abs(Cr(e.ax[2], i)) * e.h[2]) / a + (Math.abs(Cr(t.ax[0], i)) * t.h[0] + Math.abs(Cr(t.ax[1], i)) * t.h[1] + Math.abs(Cr(t.ax[2], i)) * t.h[2]) / a - Math.abs(Cr(n, i)) / a;
		return o <= 0 ? !1 : (o < r && (r = o), !0);
	};
	for (let t = 0; t < 3; t++) if (!i(e.ax[t])) return 0;
	for (let e = 0; e < 3; e++) if (!i(t.ax[e])) return 0;
	for (let n = 0; n < 3; n++) for (let r = 0; r < 3; r++) if (!i(wr(e.ax[n], t.ax[r]))) return 0;
	return r === Infinity ? 0 : r;
}
var Mr = t();
function Nr(e, t) {
	return Pr(t, e.at, e.rot, e.scale);
}
function Pr(e, t, n, i) {
	return r(Mr, t[0], t[1], t[2], n[0], n[1], n[2], i[0], i[1], i[2]), kr(e).map((e) => Er(e, Mr));
}
function Fr(e) {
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
		let e = Ar(r);
		for (let i = 0; i < 3; i++) t[i] = Math.min(t[i], r.c[i] - e[i]), n[i] = Math.max(n[i], r.c[i] + e[i]);
	}
	return {
		lo: t,
		hi: n
	};
}
function Ir(e, t, n, i) {
	let a = kr(e);
	if (!a.length) return null;
	let { lo: o, hi: s } = Fr(a), c = s[0] - o[0], l = s[1] - o[1], u = t[1] < .05 ? Math.min(1, c) : .15, d = {
		c: [
			(o[0] + s[0]) / 2,
			o[1] + l / 2,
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
	return r(Mr, t[0], t[1], t[2], n[0], n[1], n[2], i[0], i[1], i[2]), Er(d, Mr);
}
function Lr(e, t, n) {
	let r = e.length > (n.max ?? 800), i = [], a = {};
	for (let o of e) {
		if (o.hidden || o.sensor || r && !o.name) continue;
		let e = t.get(o.model);
		if (!e) continue;
		let s = o.model.split("~")[0];
		if (s.startsWith("espace:zone_") || s === "espace:plafond") continue;
		let c = Nr(o, e);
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
			let t = Ar(e);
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
		let n = Ir(t.get(e.pl.model), e.pl.at, e.pl.rot, e.pl.scale);
		if (!n) continue;
		let r = Ar(n);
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
			let a = !1, o = t.soft || e.soft ? br : yr;
			for (let n of t.boxes) {
				for (let t of e.boxes) if (jr(n, t) > o) {
					a = !0;
					break;
				}
				if (a) break;
			}
			a && u(t.kind === "objet" ? t.who : e.who, t.kind === "objet" ? e.who : t.who, "chevauchement");
		}
		if (t.kind === "objet") {
			if (n.familleOf(t.base) !== "rideau") for (let e of d) !f(t.lo, t.hi, e.lo, e.hi) && t.boxes.some((n) => jr(n, e.box) > (t.soft ? .1 : .012)) && u(t.who, e.who, "degagement");
			if (n.contour && n.contour.length >= 3) {
				let e = (t.lo[0] + t.hi[0]) / 2, r = (t.lo[2] + t.hi[2]) / 2;
				t.boxes.some((i) => [-1, 1].some((a) => [-1, 1].some((o) => {
					let s = i.c[0] + a * i.ax[0][0] * i.h[0] + o * i.ax[2][0] * i.h[2], c = i.c[2] + a * i.ax[0][2] * i.h[0] + o * i.ax[2][2] * i.h[2], l = e - s, u = r - c, d = Math.hypot(l, u) || 1, f = Math.min(d, t.soft ? .13 : .03);
					return !kn(s + l / d * f, c + u / d * f, n.contour);
				}))) && u(t.who, "espace", "hors-espace");
			}
		}
	}
	return {
		conflicts: o,
		marks: [...c].flatMap((e) => e.boxes)
	};
}
// src/shared/sim/grid.ts
var Rr = (e, t) => e * 73856093 ^ t * 19349663, zr = class {
	constructor(e, t) {
		this.a = e, this.b = t;
	}
	query(e, t, n, r, i) {
		this.a.query(e, t, n, r, i), this.b.query(e, t, n, r, (e, t) => i(e, t + 1e6));
	}
}, Br = class {
	constructor(e = 2) {
		this.cells = /* @__PURE__ */ new Map(), this.boxes = [], this.mark = /* @__PURE__ */ new Uint32Array(), this.stamp = 0, this.cell = e > 0 ? e : 2;
	}
	clear() {
		this.cells.clear(), this.boxes = [];
	}
	add(e) {
		let t = this.boxes.length;
		this.boxes.push(e);
		let n = this.cell, r = Math.floor(e.lo[0] / n), i = Math.floor(e.hi[0] / n), a = Math.floor(e.lo[2] / n), o = Math.floor(e.hi[2] / n);
		if ((i - r + 1) * (o - a + 1) > 400) {
			let e = this.cells.get(-1) ?? [];
			e.push(t), this.cells.set(-1, e);
		} else for (let e = r; e <= i; e++) for (let n = a; n <= o; n++) {
			let r = Rr(e, n), i = this.cells.get(r);
			i ? i.push(t) : this.cells.set(r, [t]);
		}
	}
	query(e, t, n, r, i) {
		this.mark.length < this.boxes.length && (this.mark = new Uint32Array(Math.max(64, this.boxes.length * 2)));
		let a = ++this.stamp, o = (e) => {
			if (e) for (let t of e) this.mark[t] !== a && (this.mark[t] = a, i(this.boxes[t], t));
		};
		o(this.cells.get(-1));
		let s = this.cell, c = Math.floor(Math.min(e, n) / s), l = Math.floor(Math.max(e, n) / s), u = Math.floor(Math.min(t, r) / s), d = Math.floor(Math.max(t, r) / s);
		if ((l - c + 1) * (d - u + 1) > 256) for (let e = 0; e < this.boxes.length; e++) o([e]);
		else for (let e = c; e <= l; e++) for (let t = u; t <= d; t++) o(this.cells.get(Rr(e, t)));
	}
}, Vr = class {
	constructor(e) {
		this.head = /* @__PURE__ */ new Map(), this.next = /* @__PURE__ */ new Int32Array(), this.cell = e > 0 ? e : 1;
	}
	rebuild(e, t, n) {
		this.head.clear(), this.next.length < n && (this.next = new Int32Array(Math.max(16, n)));
		let r = this.cell;
		for (let i = 0; i < n; i++) {
			let n = Rr(Math.floor(e[i] / r), Math.floor(t[i] / r)), a = this.head.get(n);
			this.next[i] = a === void 0 ? -1 : a, this.head.set(n, i);
		}
	}
	near(e, t, n) {
		let r = this.cell, i = Math.floor(e / r), a = Math.floor(t / r);
		for (let e = -1; e <= 1; e++) for (let t = -1; t <= 1; t++) {
			let r = this.head.get(Rr(i + e, a + t));
			for (; r !== void 0 && r >= 0;) {
				if (!n(r)) return;
				r = this.next[r];
			}
		}
	}
};
function Hr(e, t, n, r) {
	if (r.obb) {
		let i = r.obb, a = Math.cos(i.yaw), o = Math.sin(i.yaw), s = (e) => {
			let t = e[0] - i.cx, n = e[2] - i.cz;
			return [
				t * a - n * o,
				e[1],
				t * o + n * a
			];
		}, c = Hr(s(e), s(t), n, {
			name: r.name,
			tags: r.tags,
			lo: [
				-i.hx,
				r.lo[1],
				-i.hz
			],
			hi: [
				i.hx,
				r.hi[1],
				i.hz
			]
		});
		if (!c) return null;
		let [l, u, d] = c.n;
		return {
			t: c.t,
			n: [
				l * a + d * o,
				u,
				-l * o + d * a
			]
		};
	}
	let i = 0, a = 1, o = -1, s = 0;
	for (let c = 0; c < 3; c++) {
		let l = r.lo[c] - n, u = r.hi[c] + n, d = t[c] - e[c];
		if (Math.abs(d) < 1e-9) {
			if (e[c] < l || e[c] > u) return null;
			continue;
		}
		let f = (l - e[c]) / d, p = (u - e[c]) / d, m = -1;
		if (f > p) {
			let e = f;
			f = p, p = e, m = 1;
		}
		if (f > i && (i = f, o = c, s = m), p < a && (a = p), i > a) return null;
	}
	if (o < 0) {
		let n = [
			t[0] - e[0],
			t[1] - e[1],
			t[2] - e[2]
		], r = 0;
		for (let e = 1; e < 3; e++) Math.abs(n[e]) > Math.abs(n[r]) && (r = e);
		let i = [
			0,
			0,
			0
		];
		return i[r] = n[r] > 0 ? -1 : 1, {
			t: 0,
			n: i
		};
	}
	let c = [
		0,
		0,
		0
	];
	return c[o] = s, {
		t: i,
		n: c
	};
}
// src/shared/sim/emitter.ts
var Ur = {
	emitters: 16,
	maxPerEmitter: 2e3,
	total: 6e3,
	variants: 8
}, K = (e) => typeof e == "number" && Number.isFinite(e), Wr = (e, t, n) => Math.min(n, Math.max(t, e)), Gr = (e) => !!e && typeof e == "object" && !Array.isArray(e), Kr = /^[A-Za-z][\w-]{0,63}$/;
function qr(e, t, n = 1) {
	if (K(e)) return [e * n, e * n];
	if (Array.isArray(e) && K(e[0])) {
		let t = e[0] * n, r = K(e[1]) ? e[1] * n : t;
		return t <= r ? [t, r] : [r, t];
	}
	return t;
}
function Jr(e, t, n = 1) {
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
function Yr(e, t = 16) {
	return typeof e == "string" ? e ? [e] : [] : Array.isArray(e) ? e.filter((e) => typeof e == "string" && e.length > 0 && e.length <= 64).slice(0, t) : [];
}
function Xr(e, t) {
	if (!Array.isArray(e) || e.length < 4 || !e.slice(0, 4).every(K)) return null;
	let [n, r, i, a] = e.map((e) => e * t);
	return [
		Math.min(n, i),
		Math.min(r, a),
		Math.max(n, i),
		Math.max(r, a)
	];
}
function Zr(e, t, n) {
	if (e === void 0) return [];
	if (!Gr(e)) return n.push({
		path: "emitters",
		message: "objet {id: {model, …}} attendu"
	}), [];
	let r = [], i = 0;
	for (let [a, o] of Object.entries(e)) {
		let e = `emitters.${a}`;
		if (r.length >= Ur.emitters) {
			n.push({
				path: "emitters",
				message: `${Ur.emitters} émetteurs au plus`
			});
			break;
		}
		if (!Kr.test(a)) {
			n.push({
				path: e,
				message: "nom d'émetteur : lettres, chiffres, - et _"
			});
			continue;
		}
		if (!Gr(o) || typeof o.model != "string" || !o.model) {
			n.push({
				path: e,
				message: "model (nom d'un modèle du monde) attendu"
			});
			continue;
		}
		let s = o.flock, c = Gr(s) || o.behavior === "flock" ? "flock" : "ballistic", l = K(o.max) ? Math.round(o.max) : c === "flock" ? 100 : 64;
		if (l = Wr(l, 1, Ur.maxPerEmitter), i + l > Ur.total && (n.push({
			path: `${e}.max`,
			message: `${Ur.total} copies au plus pour tous les émetteurs`
		}), l = Math.max(0, Ur.total - i), !l)) continue;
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
			let e = Gr(s) ? s : {};
			d = {
				seek: typeof e.seek == "string" ? e.seek : "",
				flee: typeof e.flee == "string" ? e.flee : "",
				fleeRadius: K(e.fleeRadius) ? Math.max(0, e.fleeRadius * t) : 8,
				speed: qr(e.speed, [1, 2], t),
				separation: K(e.separation) ? Wr(e.separation * t, 0, 20) : .4,
				cohesion: K(e.cohesion) ? Wr(e.cohesion, 0, 5) : .2,
				align: K(e.align) ? Wr(e.align, 0, 5) : .3,
				radius: K(e.radius) ? Wr(e.radius * t, .05, 50) : 1.5,
				wander: K(e.wander) ? Wr(e.wander, 0, 1) : .3,
				avoid: Yr(e.avoid),
				bounds: Xr(e.bounds, t),
				altitude: e.altitude === void 0 || e.altitude === null ? null : qr(e.altitude, [6, 10], t)
			};
		}
		let f = o.spawn, p = Gr(f) && K(f.count) ? {
			count: Wr(Math.round(f.count), 0, l),
			area: Xr(f.area, t) ?? [
				-5,
				-5,
				5,
				5
			]
		} : null, m = Jr(o.dir, [
			0,
			0,
			1
		]), h = Math.hypot(m[0], m[1], m[2]) || 1;
		r.push({
			id: a,
			model: o.model,
			variants: [],
			params: Gr(o.params) ? o.params : null,
			behavior: c,
			max: l,
			life: qr(o.life, c === "flock" ? [0, 0] : [3, 3]),
			rate: K(o.rate) ? Wr(o.rate, 0, 500) : 0,
			from: typeof o.from == "string" ? o.from.split("@")[0] : "",
			at: Jr(o.at, [
				0,
				0,
				0
			], t),
			offset: Jr(o.offset, [
				0,
				0,
				0
			], t),
			dir: [
				m[0] / h,
				m[1] / h,
				m[2] / h
			],
			spread: K(o.spread) ? Wr(o.spread, 0, 180) : 0,
			speed: qr(o.speed, c === "flock" ? [1, 2] : [10, 10], t),
			gravity: K(o.gravity) ? o.gravity * t : 0,
			drag: K(o.drag) ? Wr(o.drag, 0, 50) : 0,
			radius: K(o.radius) ? Wr(o.radius * t, .01, 10) : Gr(o.collider) && K(o.collider.sphere) ? Wr(o.collider.sphere * t, .01, 10) : .15,
			mask: Yr(o.mask),
			onHit: u,
			bounce: K(o.bounce) ? Wr(o.bounce, 0, 1) : .5,
			ground: o.on === "sol" || c === "flock" && o.on !== !1 && !(Gr(s) && s.altitude !== void 0 && s.altitude !== null),
			spawn: p,
			flock: d,
			scale: qr(o.scale, [1, 1]),
			events: Yr(o.events, 4),
			publish: K(o.publish) ? Wr(Math.round(o.publish), 0, 8) : 0,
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
var Qr = 1 / 60, $r = Math.PI * 2;
function ei(e) {
	e = e + 1831565813 | 0;
	let t = Math.imul(e ^ e >>> 15, 1 | e);
	return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
}
var ti = class {
	constructor(e) {
		this.n = 0, this.nextId = 1, this.acc = 0, this.rateAcc = 0, this.phase = 0, this.emitted = 0, this.dropped = 0, this.expired = 0, this.exited = 0, this.ms = 0, this.spec = e;
		let t = e.max;
		this.px = new Float32Array(t), this.py = new Float32Array(t), this.pz = new Float32Array(t), this.vx = new Float32Array(t), this.vy = new Float32Array(t), this.vz = new Float32Array(t), this.age = new Float32Array(t), this.life = new Float32Array(t), this.size = new Float32Array(t), this.ry = new Float32Array(t), this.rx = new Float32Array(t), this.cruise = new Float32Array(t), this.alt = new Float32Array(t), this.variant = new Uint8Array(t), this.state = new Uint8Array(t), this.ids = new Int32Array(t), this.lastBox = new Int32Array(t).fill(-1), this.seq = Nt(e.seed) | 0, this.grid = e.flock ? new Vr(Math.max(.2, e.flock.radius)) : null;
	}
	r() {
		return this.seq = this.seq + 1 | 0, ei(this.seq);
	}
	lerp(e) {
		return e[0] + (e[1] - e[0]) * this.r();
	}
	clear() {
		this.n = 0, this.acc = 0, this.rateAcc = 0;
	}
	kill(e) {
		let t = 0;
		for (let n of e) for (let e = 0; e < this.n; e++) if (this.ids[e] === n) {
			this.remove(e), t++;
			break;
		}
		return t;
	}
	removeAt(e) {
		e >= 0 && e < this.n && (this.remove(e), this.expired++);
	}
	remove(e) {
		let t = --this.n;
		e !== t && (this.px[e] = this.px[t], this.py[e] = this.py[t], this.pz[e] = this.pz[t], this.vx[e] = this.vx[t], this.vy[e] = this.vy[t], this.vz[e] = this.vz[t], this.age[e] = this.age[t], this.life[e] = this.life[t], this.size[e] = this.size[t], this.ry[e] = this.ry[t], this.rx[e] = this.rx[t], this.cruise[e] = this.cruise[t], this.alt[e] = this.alt[t], this.variant[e] = this.variant[t], this.state[e] = this.state[t], this.ids[e] = this.ids[t], this.lastBox[e] = this.lastBox[t]);
	}
	slot() {
		if (this.n < this.spec.max) return this.n++;
		let e = 0;
		for (let t = 1; t < this.n; t++) this.age[t] > this.age[e] && (e = t);
		return this.dropped++, e;
	}
	origin(e, t) {
		let n = this.spec;
		if (t) return {
			x: t[0],
			y: t[1],
			z: t[2],
			ry: 0
		};
		let r = n.from && e ? e.pose(n.from) : null;
		if (!r) return {
			x: n.at[0],
			y: n.at[1],
			z: n.at[2],
			ry: 0
		};
		let i = Math.cos(r.ry), a = Math.sin(r.ry), [o, s, c] = n.offset;
		return {
			x: r.x + o * i + c * a,
			y: r.y + s,
			z: r.z - o * a + c * i,
			ry: r.ry
		};
	}
	emit(e, t, n = {}) {
		let r = this.spec;
		e = Wr(Math.round(e), 0, r.max);
		let i = this.origin(t, n.at), a = n.dir ? ii(n.dir) : r.dir, o = n.dir ? 0 : i.ry;
		if (n.toward !== void 0) {
			let e = typeof n.toward == "string" ? t?.pose(n.toward) : {
				x: n.toward[0],
				y: n.toward[1],
				z: n.toward[2]
			};
			e && (a = ii([
				e.x - i.x,
				e.y + .5 - i.y,
				e.z - i.z
			]), o = 0);
		}
		for (let t = 0; t < e; t++) {
			let e = this.slot(), t = a;
			r.spread > 0 && (t = ai(a, r.spread * Math.PI / 180, this.r(), this.r()));
			let n = Math.cos(o), s = Math.sin(o), c = t[0] * n + t[2] * s, l = -t[0] * s + t[2] * n, u = t[1], d = this.lerp(r.speed);
			this.px[e] = i.x, this.py[e] = i.y, this.pz[e] = i.z, this.vx[e] = c * d, this.vy[e] = u * d, this.vz[e] = l * d, this.place(e);
		}
		return e;
	}
	seed(e) {
		let t = this.spec;
		if (!t.spawn) return;
		let [n, r, i, a] = t.spawn.area;
		for (let o = 0; o < t.spawn.count; o++) {
			let o = this.slot();
			this.px[o] = n + (i - n) * this.r(), this.pz[o] = r + (a - r) * this.r(), this.py[o] = t.ground && e ? e.ground(this.px[o], this.pz[o]) : t.at[1];
			let s = this.r() * $r, c = t.flock ? this.lerp(t.flock.speed) : this.lerp(t.speed);
			this.vx[o] = Math.sin(s) * c * .3, this.vy[o] = 0, this.vz[o] = Math.cos(s) * c * .3, this.place(o), this.ry[o] = s, t.flock?.altitude && (this.py[o] = (e ? e.ground(this.px[o], this.pz[o]) : 0) + this.alt[o]);
		}
	}
	place(e) {
		let t = this.spec;
		this.age[e] = 0, this.life[e] = t.life[1] > 0 ? this.lerp(t.life) : 0, this.size[e] = this.lerp(t.scale), this.variant[e] = t.variants.length > 1 ? Math.floor(this.r() * t.variants.length) % t.variants.length : 0, this.state[e] = 0, this.ids[e] = this.nextId++, this.lastBox[e] = -1, this.cruise[e] = t.flock ? this.lerp(t.flock.speed) : 0, this.alt[e] = t.flock?.altitude ? this.lerp(t.flock.altitude) : 0, this.ry[e] = Math.atan2(this.vx[e], this.vz[e]), this.rx[e] = 0, this.emitted++;
	}
	advance(e, t, n) {
		let r = typeof performance < "u" ? performance.now() : 0, i = this.spec, a = !1;
		if (i.rate > 0) {
			this.rateAcc += e * i.rate;
			let n = Math.floor(this.rateAcc);
			n > 0 && (this.rateAcc -= n, this.emit(Math.min(n, i.max), t), a = !0);
		}
		for (this.acc = Math.min(this.acc + e, Qr * 4); this.acc >= Qr;) this.acc -= Qr, this.n !== 0 && (i.flock ? this.tickFlock(t) : this.tickBallistic(t, n), a = !0);
		return this.ms = (typeof performance < "u" ? performance.now() : 0) - r, a;
	}
	masked(e, t) {
		if (!t.length || e.name && e.name === this.spec.from) return !1;
		for (let n of e.tags) if (t.includes(n)) return !0;
		return !1;
	}
	tickBallistic(e, t) {
		let n = this.spec, r = Qr, i = n.drag > 0 ? 1 / (1 + n.drag * r) : 1, a = n.mask.includes("sol"), o = !!e.water && n.mask.includes("eau"), s = e.bounds ?? null, c = [
			0,
			0,
			0
		], l = [
			0,
			0,
			0
		];
		for (let u = 0; u < this.n; u++) {
			if (this.age[u] += r, this.life[u] > 0 && this.age[u] >= this.life[u]) {
				this.expired++, this.remove(u--);
				continue;
			}
			if (this.state[u] === 1) continue;
			this.vy[u] -= n.gravity * r, this.vx[u] *= i, this.vy[u] *= i, this.vz[u] *= i, c[0] = this.px[u], c[1] = this.py[u], c[2] = this.pz[u], l[0] = c[0] + this.vx[u] * r, l[1] = c[1] + this.vy[u] * r, l[2] = c[2] + this.vz[u] * r;
			let d = 2, f = [
				0,
				1,
				0
			], p = null, m = -1;
			if (n.mask.length) {
				let t = n.radius;
				e.boxes.query(Math.min(c[0], l[0]) - t, Math.min(c[2], l[2]) - t, Math.max(c[0], l[0]) + t, Math.max(c[2], l[2]) + t, (e, r) => {
					if (!this.masked(e, n.mask)) return;
					let i = Hr(c, l, t, e);
					if (i && i.t < d) {
						if (n.onHit === "pierce" && r === this.lastBox[u]) return;
						d = i.t, f = i.n, p = e, m = r;
					}
				});
			}
			if (a) {
				let t = e.ground(l[0], l[2]) + n.radius;
				if (l[1] < t && c[1] >= t - 1e-6) {
					let e = (c[1] - t) / Math.max(1e-9, c[1] - l[1]);
					e < d && (d = e, f = [
						0,
						1,
						0
					], p = {
						name: "",
						tags: ["sol"],
						lo: [
							0,
							0,
							0
						],
						hi: [
							0,
							0,
							0
						]
					}, m = -2);
				}
			}
			if (o) {
				let t = e.water(l[0], l[2]);
				if (t !== null && l[1] < t && c[1] >= t - 1e-6) {
					let e = (c[1] - t) / Math.max(1e-9, c[1] - l[1]);
					e < d && (d = e, f = [
						0,
						1,
						0
					], p = {
						name: "",
						tags: ["eau"],
						lo: [
							0,
							0,
							0
						],
						hi: [
							0,
							0,
							0
						]
					}, m = -3);
				}
			}
			let h = null, g = -1;
			if (e.emitter) for (let t of n.mask) {
				let r = t === n.id ? null : e.emitter(t);
				if (!r || !r.n) continue;
				let i = n.radius + r.spec.radius;
				for (let e = 0; e < r.n; e++) {
					let t = ri(c, l, r.px[e], r.py[e] + r.spec.radius, r.pz[e], i);
					t !== null && t < d && (d = t, h = r, g = e, p = null);
				}
			}
			if (h && g >= 0) {
				let e = c[0] + (l[0] - c[0]) * d, r = c[1] + (l[1] - c[1]) * d, i = c[2] + (l[2] - c[2]) * d;
				if (t.push({
					emitter: n.id,
					id: this.ids[u],
					target: h.spec.id,
					copy: h.ids[g],
					tags: [h.spec.id],
					x: e,
					y: r,
					z: i
				}), n.kills && h.removeAt(g), n.onHit !== "pierce") {
					this.remove(u--);
					continue;
				}
			}
			if (d <= 1 && p) {
				let e = p, r = c[0] + (l[0] - c[0]) * d, i = c[1] + (l[1] - c[1]) * d, a = c[2] + (l[2] - c[2]) * d, o = l[0] - c[0], s = l[1] - c[1], h = l[2] - c[2], g = Math.hypot(o, s, h) || 1;
				if (t.push({
					emitter: n.id,
					id: this.ids[u],
					target: e.name || e.tags[0] || "",
					tags: [...e.tags],
					x: r,
					y: i,
					z: a,
					dir: [
						o / g,
						s / g,
						h / g
					]
				}), n.onHit === "die") {
					this.remove(u--);
					continue;
				}
				if (n.onHit === "stick") {
					this.px[u] = r, this.py[u] = i, this.pz[u] = a, this.vx[u] = this.vy[u] = this.vz[u] = 0, this.state[u] = 1;
					continue;
				}
				if (n.onHit === "bounce") {
					let e = this.vx[u] * f[0] + this.vy[u] * f[1] + this.vz[u] * f[2], t = (1 + n.bounce) * e;
					this.vx[u] -= t * f[0], this.vy[u] -= t * f[1], this.vz[u] -= t * f[2], this.px[u] = r + f[0] * .001, this.py[u] = i + f[1] * .001, this.pz[u] = a + f[2] * .001, m === -2 && Math.abs(this.vy[u]) < .5 && (this.vy[u] = 0), this.orient(u);
					continue;
				}
				this.lastBox[u] = m;
			}
			s && (l[0] < s[0] || l[0] > s[2] || l[2] < s[1] || l[2] > s[3] || l[1] < s[4]) ? (this.exited++, this.remove(u--)) : (this.px[u] = l[0], this.py[u] = l[1], this.pz[u] = l[2], this.orient(u));
		}
	}
	orient(e) {
		let t = Math.hypot(this.vx[e], this.vz[e]);
		t > 1e-4 && (this.ry[e] = Math.atan2(this.vx[e], this.vz[e])), (t > 1e-4 || Math.abs(this.vy[e]) > 1e-4) && (this.rx[e] = -Math.atan2(this.vy[e], t));
	}
	tickFlock(e) {
		let t = this.spec, n = t.flock, r = Qr, i = this.n;
		this.grid.rebuild(this.px, this.pz, i);
		let a = n.seek ? e.pose(n.seek) : null, o = n.flee ? e.pose(n.flee) : null;
		this.phase = this.phase + 1 & 3;
		let s = n.avoid.length ? n.avoid : t.mask;
		for (let e = 0; e < i; e++) if (t.life[1] > 0) {
			if (this.age[e] += r, this.life[e] > 0 && this.age[e] >= this.life[e]) {
				this.expired++, this.remove(e--);
				continue;
			}
		} else this.age[e] += r;
		let c = this.n;
		for (let i = 0; i < c; i++) {
			let l = this.px[i], u = this.pz[i], d = this.cruise[i];
			if ((i & 3) === this.phase) {
				let e = 0, t = 0, r = 0, s = 0, f = 0, p = 0, m = 0, h = 0, g = n.radius, _ = Math.max(.001, n.separation);
				this.grid.near(l, u, (n) => {
					if (n === i || n >= c) return !0;
					let a = l - this.px[n], o = u - this.pz[n], d = a * a + o * o;
					if (d > g * g) return ++h < 24;
					let v = Math.sqrt(d) || .001;
					if (v < _) {
						let n = (_ - v) / _ / v;
						e += a * n, t += o * n;
					}
					return m < 7 && (r += this.px[n], s += this.pz[n], f += this.vx[n], p += this.vz[n], m++), ++h < 24;
				});
				let v = 0, y = 0;
				m > 0 && (v += (r / m - l) * n.cohesion + f / m * n.align * .3, y += (s / m - u) * n.cohesion + p / m * n.align * .3), v += e * 3, y += t * 3;
				let b = 0;
				if (a) {
					let e = a.x - l, t = a.z - u, n = Math.hypot(e, t);
					if (n > .3) {
						let r = Math.min(1, n / 3);
						v += e / n * 1.2 * r, y += t / n * 1.2 * r, b = r;
					}
				}
				if (o) {
					let e = l - o.x, t = u - o.z, r = Math.hypot(e, t);
					if (r < n.fleeRadius && r > .001) {
						let i = 2 * (1 - r / n.fleeRadius);
						v += e / r * i * 1.5, y += t / r * i * 1.5, b = Math.max(b, i);
					}
				}
				if (n.wander > 0) {
					let e = this.ry[i] + (this.r() - .5) * 2.4 * n.wander;
					v += Math.sin(e) * n.wander * .6, y += Math.cos(e) * n.wander * .6;
				}
				if (n.bounds) {
					let [e, t, r, i] = n.bounds, a = Math.max(.5, n.radius);
					l < e + a && (v += 1.5), l > r - a && (v -= 1.5), u < t + a && (y += 1.5), u > i - a && (y -= 1.5);
				}
				let x = Math.hypot(v, y), S = x > 1e-4 ? d * (.6 + .4 * Math.min(1, b + .3)) : 0;
				this.rx[i] = S, x > 1e-4 && (this.ry[i] = Math.atan2(v, y));
			}
			let f = this.rx[i], p = Math.sin(this.ry[i]) * f, m = Math.cos(this.ry[i]) * f, h = Math.min(1, r * 4);
			this.vx[i] += (p - this.vx[i]) * h, this.vz[i] += (m - this.vz[i]) * h;
			let g = l + this.vx[i] * r, _ = u + this.vz[i] * r;
			if (s.length) {
				let n = t.radius;
				e.boxes.query(g - n, _ - n, g + n, _ + n, (e) => {
					if (!this.masked(e, s)) return;
					let t = e.lo[0] - n, r = e.hi[0] + n, a = e.lo[2] - n, o = e.hi[2] + n;
					if (g <= t || g >= r || _ <= a || _ >= o) return;
					let c = [
						g - t,
						r - g,
						_ - a,
						o - _
					], l = 0;
					for (let e = 1; e < 4; e++) c[e] < c[l] && (l = e);
					l === 0 ? (g = t, this.vx[i] = Math.min(0, this.vx[i])) : l === 1 ? (g = r, this.vx[i] = Math.max(0, this.vx[i])) : l === 2 ? (_ = a, this.vz[i] = Math.min(0, this.vz[i])) : (_ = o, this.vz[i] = Math.max(0, this.vz[i]));
				});
			}
			if (this.px[i] = g, this.pz[i] = _, n.altitude) {
				let t = e.ground(g, _) + this.alt[i];
				this.vy[i] = (t - this.py[i]) * 1.5, this.py[i] += this.vy[i] * r;
			} else this.py[i] = t.ground ? e.ground(g, _) : this.py[i];
		}
	}
	near(e, t, n) {
		let r = [];
		for (let i = 0; i < this.n; i++) {
			let a = Math.hypot(this.px[i] - e, this.pz[i] - t);
			(r.length < n || a < r[r.length - 1].d) && (r.push({
				id: this.ids[i],
				x: ni(this.px[i]),
				y: ni(this.py[i]),
				z: ni(this.pz[i]),
				d: ni(a)
			}), r.sort((e, t) => e.d - t.d), r.length > n && r.pop());
		}
		return r;
	}
	heading(e) {
		return this.spec.flock && Math.hypot(this.vx[e], this.vz[e]) > .05 ? Math.atan2(this.vx[e], this.vz[e]) : this.ry[e];
	}
	pitch(e) {
		return this.spec.flock ? this.spec.flock.altitude ? -Math.atan2(this.vy[e], Math.max(.3, Math.hypot(this.vx[e], this.vz[e]))) * .6 : 0 : this.rx[e];
	}
}, ni = (e) => Math.round(e * 1e3) / 1e3;
function ri(e, t, n, r, i, a) {
	let o = t[0] - e[0], s = t[1] - e[1], c = t[2] - e[2], l = e[0] - n, u = e[1] - r, d = e[2] - i, f = l * l + u * u + d * d - a * a;
	if (f <= 0) return 0;
	let p = o * o + s * s + c * c;
	if (p < 1e-12) return null;
	let m = l * o + u * s + d * c, h = m * m - p * f;
	if (h < 0) return null;
	let g = (-m - Math.sqrt(h)) / p;
	return g >= 0 && g <= 1 ? g : null;
}
function ii(e) {
	let t = Math.hypot(e[0], e[1], e[2]) || 1;
	return [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}
function ai(e, t, n, r) {
	let i = 1 - n * (1 - Math.cos(t)), a = Math.sqrt(Math.max(0, 1 - i * i)), o = r * $r, s = a * Math.cos(o), c = a * Math.sin(o), l = i, u = Math.abs(e[1]) < .99 ? [
		0,
		1,
		0
	] : [
		1,
		0,
		0
	], d = ii([
		u[1] * e[2] - u[2] * e[1],
		u[2] * e[0] - u[0] * e[2],
		u[0] * e[1] - u[1] * e[0]
	]), f = [
		e[1] * d[2] - e[2] * d[1],
		e[2] * d[0] - e[0] * d[2],
		e[0] * d[1] - e[1] * d[0]
	];
	return [
		d[0] * s + f[0] * c + e[0] * l,
		d[1] * s + f[1] * c + e[1] * l,
		d[2] * s + f[2] * c + e[2] * l
	];
}
function oi(e, t) {
	if (!Gr(e)) return {};
	let n = {};
	return K(e.count) && (n.count = Wr(Math.round(e.count), 0, Ur.maxPerEmitter)), Array.isArray(e.at) && (n.at = Jr(e.at, [
		0,
		0,
		0
	], t)), Array.isArray(e.dir) && (n.dir = Jr(e.dir, [
		0,
		0,
		1
	])), typeof e.toward == "string" ? n.toward = e.toward : Array.isArray(e.toward) && (n.toward = Jr(e.toward, [
		0,
		0,
		0
	], t)), n;
}
// src/shared/sim/particles.ts
var si = {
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
}, ci = {
	systems: 16,
	maxPerSystem: 4e3,
	total: 16e3,
	lights: 4
}, li = [
	0,
	1,
	0
], ui = {
	feu: {
		rate: 40,
		life: [.5, 1.1],
		speed: [.3, .8],
		dir: li,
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
		dir: li,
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
		dir: li,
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
		dir: li,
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
		dir: li,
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
		dir: li,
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
		dir: li,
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
		dir: li,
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
		dir: li,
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
		dir: li,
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
		dir: li,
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
		dir: li,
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
}, di = {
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
	dir: li,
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
}, q = (e) => typeof e == "number" && Number.isFinite(e), fi = (e, t, n) => Math.min(n, Math.max(t, e)), pi = (e) => !!e && typeof e == "object" && !Array.isArray(e), mi = /^#[0-9a-fA-F]{6}$/, hi = /^[A-Za-z][\w-]{0,63}$/;
function gi(e, t, n = 1) {
	return q(e) ? [e * n, e * n] : Array.isArray(e) && q(e[0]) ? [e[0] * n, q(e[1]) ? e[1] * n : e[0] * n] : t;
}
function _i(e, t, n = 1) {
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
function vi(e, t, n) {
	if (e === void 0) return [];
	if (!pi(e)) return n.push({
		path: "particles",
		message: "objet {id: {preset, …}} attendu"
	}), [];
	let r = [], i = 0;
	for (let [a, o] of Object.entries(e)) {
		let e = `particles.${a}`;
		if (r.length >= ci.systems) {
			n.push({
				path: "particles",
				message: `${ci.systems} systèmes au plus`
			});
			break;
		}
		if (!hi.test(a) || !pi(o)) {
			n.push({
				path: e,
				message: "nom (lettres, chiffres, - et _) et objet de réglages attendus"
			});
			continue;
		}
		let s = typeof o.preset == "string" ? o.preset : "", c = s && Object.prototype.hasOwnProperty.call(ui, s) ? ui[s] : null;
		s && !c && n.push({
			path: `${e}.preset`,
			message: `préréglage inconnu (${Object.keys(ui).join(", ")})`
		});
		let l = {
			...di,
			...c ?? {}
		}, u = q(o.max) ? fi(Math.round(o.max), 1, ci.maxPerSystem) : l.max;
		if (i + u > ci.total && (n.push({
			path: `${e}.max`,
			message: `${ci.total} grains au plus pour tous les systèmes`
		}), u = Math.max(0, ci.total - i), !u)) continue;
		i += u;
		let d = _i(o.dir, l.dir), f = Math.hypot(d[0], d[1], d[2]) || 1, p = Array.isArray(o.color) ? o.color.filter((e) => typeof e == "string" && mi.test(e)).slice(0, 4) : typeof o.color == "string" && mi.test(o.color) ? [o.color] : l.color, m = o.light, h = pi(m) ? {
			color: typeof m.color == "string" && mi.test(m.color) ? m.color : p[0] ?? "#ffffff",
			intensity: gi(m.intensity, [2, 0]),
			radius: q(m.radius) ? fi(m.radius * t, .1, 100) : 6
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
		].includes(o.sprite) ? o.sprite : l.sprite, v = typeof o.mode == "string" ? si[o.mode] : void 0;
		o.mode !== void 0 && !v && n.push({
			path: `${e}.mode`,
			message: "salve, flux ou nappe attendu"
		});
		let y = q(o.rate) ? fi(o.rate, 0, 2e3) : l.rate, b = v ?? (c?.mode ? l.mode : y > 0 ? "flux" : "salve");
		b === "salve" && !q(o.rate) && (y = 0), b !== "salve" && y <= 0 && (y = u * .8 / Math.max(.1, (l.life[0] + l.life[1]) / 2));
		let x = c?.fade ?? (b === "nappe" ? [.25, .25] : b === "flux" ? [.08, 0] : [0, 0]), S = o.fade === void 0 ? x : gi(o.fade, x);
		r.push({
			id: a,
			preset: c ? s : "",
			max: u,
			mode: b,
			fade: [fi(S[0], 0, .5), fi(S[1], 0, .5)],
			appear: q(o.appear) ? fi(o.appear, 0, 30) : c?.appear ?? (b === "nappe" ? 2 : 0),
			rate: y,
			burst: q(o.burst) ? fi(Math.round(o.burst), 0, u) : Math.min(l.burst, u),
			from: typeof o.from == "string" ? o.from.split("@")[0] : typeof o.at == "string" ? o.at.split("@")[0] : "",
			at: Array.isArray(o.at) ? _i(o.at, [
				0,
				0,
				0
			], t) : [
				0,
				0,
				0
			],
			offset: o.offset === void 0 ? l.offset : _i(o.offset, [
				0,
				0,
				0
			], t),
			shape: g,
			extent: o.extent === void 0 ? l.extent : _i(o.extent, l.extent, t),
			dir: [
				d[0] / f,
				d[1] / f,
				d[2] / f
			],
			spread: q(o.spread) ? fi(o.spread, 0, 180) : l.spread,
			speed: o.speed === void 0 ? l.speed : gi(o.speed, l.speed, t),
			life: o.life === void 0 ? l.life : gi(o.life, l.life),
			gravity: q(o.gravity) ? o.gravity * t : l.gravity,
			rise: q(o.rise) ? o.rise * t : l.rise,
			drag: q(o.drag) ? fi(o.drag, 0, 50) : l.drag,
			turbulence: q(o.turbulence) ? fi(o.turbulence, 0, 10) : l.turbulence,
			wind: q(o.wind) ? fi(o.wind, 0, 2) : l.wind,
			size: o.size === void 0 ? l.size : gi(o.size, l.size, t),
			color: p.length ? p : l.color,
			opacity: o.opacity === void 0 ? l.opacity : gi(o.opacity, l.opacity),
			blend: o.blend === "add" || o.blend === "normal" ? o.blend : l.blend,
			sprite: _,
			stretch: q(o.stretch) ? fi(o.stretch, 0, 1) : l.stretch,
			spin: q(o.spin) ? fi(o.spin, -20, 20) : l.spin,
			floor: typeof o.floor == "boolean" ? o.floor : o.collide === "sol" || l.floor,
			light: h,
			then: typeof o.then == "string" ? o.then : "",
			seed: typeof o.seed == "string" || q(o.seed) ? String(o.seed) : a
		});
	}
	return r;
}
function yi(e, t) {
	return Array.isArray(e) ? _i(e, [
		0,
		0,
		0
	], t) : [
		0,
		0,
		0
	];
}
function bi(e) {
	e = e + 1831565813 | 0;
	let t = Math.imul(e ^ e >>> 15, 1 | e);
	return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
}
var xi = class {
	constructor(e) {
		this.head = 0, this.dirty = null, this.spawned = 0, this.lastBurst = -1e9, this.lastBurstAt = [
			0,
			0,
			0
		], this.rateAcc = 0, this.pending = [], this.lastSpawn = -1e9, this.started = NaN, this.filled = !1, this.spec = e;
		let t = e.max;
		this.p0 = new Float32Array(t * 3), this.v0 = new Float32Array(t * 3), this.born = new Float32Array(t).fill(-1e9), this.life = new Float32Array(t).fill(1), this.seed = new Float32Array(t), this.scale = new Float32Array(t).fill(1), this.tint = new Float32Array(t), this.seq = Nt(e.seed) | 0;
	}
	r() {
		return this.seq = this.seq + 1 | 0, bi(this.seq);
	}
	alive(e) {
		return this.spec.rate > 0 || this.pending.length ? !0 : e - this.lastBurst < this.spec.life[1] + .1 || this.lastRate(e);
	}
	presence(e) {
		Number.isNaN(this.started) && (this.started = e);
		let t = this.spec.appear;
		if (t <= 0) return 1;
		let n = Math.min(1, Math.max(0, (e - this.started) / t));
		return n * n * (3 - 2 * n);
	}
	prefill(e, t, n, r = 0) {
		this.filled = !0, e = Math.min(Math.round(e), this.spec.max);
		for (let i = 0; i < e; i++) {
			let e = this.head;
			this.spawn(1, t, n, r), this.born[e] = t - this.r() * this.life[e];
		}
	}
	steady(e = this.spec.rate) {
		return Math.min(this.spec.max, e * ((this.spec.life[0] + this.spec.life[1]) / 2));
	}
	lastRate(e) {
		return e - this.lastSpawn < this.spec.life[1] + .1;
	}
	spawn(e, t, n, r = 0, i = 1, a = 0, o) {
		let s = this.spec;
		e = Math.min(e, s.max);
		let c = Math.cos(r), l = Math.sin(r), u = s.spread * Math.PI / 180;
		for (let r = 0; r < e; r++) {
			let e = this.head;
			this.head = (this.head + 1) % s.max;
			let r = 0, d = 0, f = 0, [p, m, h] = s.extent;
			if (s.shape === "sphere") {
				let e = this.r() * Math.PI * 2, t = Math.acos(2 * this.r() - 1), n = Math.cbrt(this.r());
				r = Math.sin(t) * Math.cos(e) * p * n, d = Math.cos(t) * m * n, f = Math.sin(t) * Math.sin(e) * h * n;
			} else if (s.shape === "box") r = (this.r() * 2 - 1) * p, d = (this.r() * 2 - 1) * m, f = (this.r() * 2 - 1) * h;
			else if (s.shape === "ring") {
				let e = this.r() * Math.PI * 2;
				r = Math.cos(e) * p, f = Math.sin(e) * h;
			}
			let g = Ti(s.dir, u, this.r(), this.r()), _ = (s.speed[0] + (s.speed[1] - s.speed[0]) * this.r()) * i, v = g[0] * c + g[2] * l, y = -g[0] * l + g[2] * c, b = r * i, x = f * i;
			this.p0[e * 3] = n[0] + b * c + x * l, this.p0[e * 3 + 1] = n[1] + d * i, this.p0[e * 3 + 2] = n[2] - b * l + x * c, this.v0[e * 3] = v * _ + (o ? o[0] : 0), this.v0[e * 3 + 1] = g[1] * _ + (o ? o[1] : 0), this.v0[e * 3 + 2] = y * _ + (o ? o[2] : 0), this.born[e] = t, this.life[e] = s.life[0] + (s.life[1] - s.life[0]) * this.r(), this.seed[e] = this.r(), this.scale[e] = i, this.tint[e] = a, this.mark(e);
		}
		this.spawned += e, this.lastSpawn = t;
	}
	mark(e) {
		this.dirty ? e >= this.dirty[0] && e <= this.dirty[1] ? this.dirty[1] = Math.max(this.dirty[1], e + 1) : this.dirty = [0, this.spec.max] : this.dirty = [e, e + 1];
	}
	burstAt(e, t, n = {}, r = 0) {
		let i = n.scale ?? 1, a = n.color && mi.test(n.color) ? wi(n.color) : 0;
		this.spawn(Math.round((n.count ?? this.spec.burst) * Math.min(4, Math.max(.1, i))), e, t, r, i, a), this.lastBurst = e, this.lastBurstAt = [...t];
	}
	continuous(e, t, n, r = 0, i = this.spec.rate) {
		if (i <= 0) return;
		this.rateAcc += Math.min(e, .25) * i;
		let a = Math.floor(this.rateAcc);
		a > 0 && (this.rateAcc -= a, this.spawn(Math.min(a, this.spec.max), t, n, r));
	}
};
function Si(e, t) {
	return [
		t[0] * e.wind,
		e.rise - e.gravity + t[1] * e.wind,
		t[2] * e.wind
	];
}
function Ci(e) {
	let t = parseInt(e.slice(1), 16);
	return [
		(t >> 16 & 255) / 255,
		(t >> 8 & 255) / 255,
		(t & 255) / 255
	];
}
function wi(e) {
	return parseInt(e.slice(1), 16) + 1;
}
function Ti(e, t, n, r) {
	if (t <= 0) return [
		e[0],
		e[1],
		e[2]
	];
	let i = 1 - n * (1 - Math.cos(t)), a = Math.sqrt(Math.max(0, 1 - i * i)), o = r * Math.PI * 2, s = a * Math.cos(o), c = a * Math.sin(o), l = Math.abs(e[1]) < .99 ? [
		0,
		1,
		0
	] : [
		1,
		0,
		0
	], u = l[1] * e[2] - l[2] * e[1], d = l[2] * e[0] - l[0] * e[2], f = l[0] * e[1] - l[1] * e[0], p = Math.hypot(u, d, f) || 1;
	u /= p, d /= p, f /= p;
	let m = e[1] * f - e[2] * d, h = e[2] * u - e[0] * f, g = e[0] * d - e[1] * u;
	return [
		u * s + m * c + e[0] * i,
		d * s + h * c + e[1] * i,
		f * s + g * c + e[2] * i
	];
}
function Ei(e, t) {
	if (!pi(e)) return {};
	let n = {};
	return Array.isArray(e.at) && (n.at = _i(e.at, [
		0,
		0,
		0
	], t)), q(e.scale) && (n.scale = fi(e.scale, .1, 10)), typeof e.color == "string" && mi.test(e.color) && (n.color = e.color), q(e.count) && (n.count = fi(Math.round(e.count), 1, ci.maxPerSystem)), n;
}
// src/shared/monde/tiles.ts
var Di = (e, t) => `${e},${t}`;
function Oi(e, t, n, r = "xz") {
	let i = Math.max(0, Math.floor(n)), a = [];
	for (let n = -i; n <= i; n++) for (let o = r === "x" ? 0 : -i; o <= (r === "x" ? 0 : i); o++) {
		let r = Math.hypot(n, o);
		r <= i + .5 && a.push({
			cx: e + n,
			cz: t + o,
			d: r,
			key: Di(e + n, t + o)
		});
	}
	return a.sort((e, t) => e.d - t.d);
}
function ki(e, t, n, r, i) {
	return Math.hypot(e - n, t - r) > i + 1.5;
}
function* Ai(e, t, n, r, i, a, o, s = "xz") {
	let c = Math.max(.001, n), l = Math.floor(i / c), u = Math.ceil((i + o) / c), d = s === "x" ? 0 : Math.floor(a / c), f = s === "x" ? 1 : Math.ceil((a + o) / c);
	for (let n = l; n < u; n++) for (let l = d; l < f; l++) {
		let u = new Pt(Nt(`${e}/${t}/${n}/${l}`)), d = (n + .5 + (u.next() - .5) * r) * c, f = s === "x" ? a + (u.next() - .5) * r * c : (l + .5 + (u.next() - .5) * r) * c;
		d < i || d >= i + o || s !== "x" && (f < a || f >= a + o) || (yield {
			i: n,
			j: l,
			x: d,
			z: f,
			rng: u
		});
	}
}
// src/shared/monde/infini.ts
var J = (e) => typeof e == "number" && Number.isFinite(e), ji = (e) => !!e && typeof e == "object" && !Array.isArray(e), Mi = (e, t, n) => Math.min(n, Math.max(t, e)), Ni = /^#[0-9a-fA-F]{6}$/, Pi = {
	layers: 12,
	perTile: 600,
	radius: 6
};
function Fi(e, t, n, r, i = (e) => e) {
	if (e == null) return null;
	if (!ji(e)) return r.push({
		path: "infini",
		message: "objet attendu ({tile, radius, follow, layers…})"
	}), null;
	let a = (e, n, i) => {
		if (e === void 0) return i;
		if (J(e)) return String(e * t);
		if (typeof e == "string") try {
			return jt(e, {
				vars: {
					x: 0,
					z: 0,
					h: 0,
					biome: ""
				},
				rng: new Pt(1)
			}), e;
		} catch (e) {
			r.push({
				path: n,
				message: `expression invalide : ${e instanceof Error ? e.message : String(e)}`
			});
		}
		return i;
	}, o = ji(e.ground) ? e.ground : {}, s = ji(e.biomes) ? e.biomes : {}, c = (Array.isArray(s.list) ? s.list : []).filter(ji).slice(0, 8).map((e) => ({
		to: J(e.to) ? e.to : 1,
		name: typeof e.name == "string" ? e.name.slice(0, 32) : "",
		color: typeof e.color == "string" && Ni.test(e.color) ? e.color : ""
	})).sort((e, t) => e.to - t.to), l = [];
	for (let [o, s] of (Array.isArray(e.layers) ? e.layers : []).entries()) {
		let e = `infini.layers.${o}`;
		if (l.length >= Pi.layers) {
			r.push({
				path: "infini.layers",
				message: `${Pi.layers} calques au plus`
			});
			break;
		}
		if (!ji(s)) continue;
		let c = (Array.isArray(s.models) ? s.models : [s.model]).filter((e) => typeof e == "string").slice(0, 8).map(i), u = c.filter((e) => n(e));
		for (let t of c) n(t) || r.push({
			path: `${e}.model`,
			message: `modèle inconnu « ${t} »`
		});
		if (!u.length) continue;
		let d = typeof s.density == "string" ? a(s.density, `${e}.density`, "0") : J(s.density) ? Mi(s.density, 0, 1) : .5;
		l.push({
			models: u,
			cell: J(s.cell) ? Mi(s.cell * t, .2, 200) : 4,
			density: d,
			jitter: J(s.jitter) ? Mi(s.jitter, 0, 1) : .8,
			scale: Array.isArray(s.scale) && J(s.scale[0]) ? [s.scale[0], J(s.scale[1]) ? s.scale[1] : s.scale[0]] : J(s.scale) ? [s.scale, s.scale] : [.85, 1.15],
			turn: J(s.turn) ? Mi(s.turn, 0, 360) : 360,
			biomes: Array.isArray(s.biomes) ? s.biomes.filter((e) => typeof e == "string") : typeof s.biome == "string" ? [s.biome] : []
		});
	}
	return {
		seed: typeof e.seed == "string" || J(e.seed) ? String(e.seed) : "monde",
		tile: J(e.tile) ? Mi(e.tile * t, 4, 512) : 32,
		radius: J(e.radius) ? Mi(Math.round(e.radius), 1, Pi.radius) : 2,
		follow: typeof e.follow == "string" ? e.follow : "",
		center: Array.isArray(e.center) && J(e.center[0]) ? [e.center[0] * t, J(e.center[1]) ? e.center[1] * t : 0] : [0, 0],
		axes: e.axes === "x" ? "x" : "xz",
		relief: a(ji(o) ? o.relief : void 0, "infini.ground.relief", ""),
		ground: typeof o.color == "string" && Ni.test(o.color) ? o.color : "#6b8f4e",
		biomeField: a(s.field, "infini.biomes.field", "noise(x / 200, z / 200)"),
		biomes: c,
		layers: l,
		perTile: J(e.perTile) ? Mi(Math.round(e.perTile), 1, Pi.perTile) : 300
	};
}
var Ii = new Pt(1);
function Li(e, t, n, r, i = Ii) {
	if (!e) return 0;
	let a = Number(e);
	if (Number.isFinite(a)) return a;
	try {
		let a = jt(e, {
			vars: {
				x: t,
				z: n,
				...r
			},
			rng: i
		});
		return typeof a == "number" ? a : Number(a) || 0;
	} catch {
		return 0;
	}
}
function Ri(e, t, n) {
	return e.relief ? Li(e.relief, t, n) : 0;
}
function zi(e, t, n) {
	if (!e.biomes.length) return {
		name: "",
		color: e.ground
	};
	let r = Li(e.biomeField, t, n);
	for (let t of e.biomes) if (r <= t.to) return {
		name: t.name,
		color: t.color || e.ground
	};
	let i = e.biomes[e.biomes.length - 1];
	return {
		name: i.name,
		color: i.color || e.ground
	};
}
function Bi(e, t, n, r) {
	let i = e.tile, a = t * i, o = n * i, s = `${t},${n}`, c = [];
	if (e.layers.forEach((r, s) => {
		let l = 0;
		for (let { x: u, z: d, rng: f } of Ai(e.seed, s, r.cell, r.jitter, a, o, i, e.axes)) {
			if (c.length >= e.perTile) return;
			let i = Ri(e, u, d), a = zi(e, u, d).name;
			if (r.biomes.length && !r.biomes.includes(a)) continue;
			let o = typeof r.density == "number" ? r.density : Li(r.density, u, d, {
				h: i,
				biome: a
			}, f);
			if (f.next() >= o) continue;
			let p = r.models.length > 1 ? r.models[Math.floor(f.next() * r.models.length) % r.models.length] : r.models[0];
			c.push({
				id: `t.${t}.${n}.${s}.${l++}`,
				layer: s,
				model: p,
				x: u,
				y: i,
				z: d,
				ry: f.next() * r.turn * Math.PI / 180,
				s: r.scale[0] + (r.scale[1] - r.scale[0]) * f.next()
			});
		}
	}), r) {
		if (r.remove?.length) {
			let e = new Set(r.remove);
			for (let t = c.length - 1; t >= 0; t--) e.has(c[t].id) && c.splice(t, 1);
		}
		for (let [i, a] of (r.add ?? []).entries()) a && typeof a.model == "string" && J(a.x) && J(a.z) && c.push({
			id: a.id ?? `t.${t}.${n}.ajout.${i}`,
			layer: -1,
			model: a.model,
			x: a.x,
			y: Ri(e, a.x, a.z),
			z: a.z,
			ry: J(a.ry) ? a.ry * Math.PI / 180 : 0,
			s: J(a.s) ? a.s : 1
		});
	}
	return {
		cx: t,
		cz: n,
		key: s,
		biome: zi(e, a + i / 2, o + i / 2).name,
		items: c
	};
}
var Vi = class {
	constructor() {
		this.spec = null, this.tiles = /* @__PURE__ */ new Map(), this.edits = {}, this.editSig = "", this.changed = !1, this.center = [0, 0], this.lastTile = "", this.pending = 0, this.ms = 0, this.onEnter = null;
	}
	set(e) {
		let t = this.spec && e && JSON.stringify(this.spec) === JSON.stringify(e);
		this.spec = e, t || (this.tiles.clear(), this.changed = !0, this.lastTile = "");
	}
	setEdits(e) {
		if (!ji(e)) return;
		let t = JSON.stringify(e);
		if (t === this.editSig) return;
		this.editSig = t;
		let n = e;
		for (let e of /* @__PURE__ */ new Set([...Object.keys(this.edits), ...Object.keys(n)])) JSON.stringify(this.edits[e]) !== JSON.stringify(n[e]) && this.tiles.delete(e);
		this.edits = n, this.changed = !0;
	}
	update(e, t, n = 4) {
		let r = this.spec;
		if (!r) return !1;
		let i = typeof performance < "u" ? performance.now() : 0;
		this.center = [e, t];
		let a = r.tile, o = Math.floor(e / a), s = r.axes === "x" ? 0 : Math.floor(t / a), c = `${o},${s}`;
		c !== this.lastTile && (this.lastTile = c, this.onEnter?.({
			cx: o,
			cz: s,
			biome: zi(r, (o + .5) * a, (s + .5) * a).name
		}));
		let l = r.radius, u = Oi(o, s, l, r.axes), d = this.changed;
		this.changed = !1;
		for (let [e, t] of this.tiles) ki(t.cx, t.cz, o, s, l) && (this.tiles.delete(e), d = !0);
		let f = 0;
		for (let e of u) {
			let t = e.key;
			this.tiles.has(t) || ((typeof performance < "u" ? performance.now() : 0) - i > n && this.tiles.size > 0 ? f++ : (this.tiles.set(t, Bi(r, e.cx, e.cz, this.edits[t])), d = !0));
		}
		return this.pending = f, this.ms = (typeof performance < "u" ? performance.now() : 0) - i, d;
	}
	state() {
		return {
			center: [Math.round(this.center[0] * 100) / 100, Math.round(this.center[1] * 100) / 100],
			loaded: this.tiles.size,
			pending: this.pending,
			ms: Math.round(this.ms * 100) / 100
		};
	}
}, Hi = [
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
], Ui = {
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
}, Wi = {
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
function Gi(e, t) {
	if (e == null) return null;
	let n = typeof e == "string" ? { fini: e } : e && typeof e == "object" && !Array.isArray(e) ? e : null;
	if (!n) return t("nom de fini ou objet {fini, rough, metal, clear, sheen, opacity, glass, ior, relief, profondeur, usure, occlusion} attendu"), null;
	let r = { ...Wi };
	typeof n.fini == "string" && (Object.prototype.hasOwnProperty.call(Ui, n.fini) ? Object.assign(r, Ui[n.fini]) : t(`fini inconnu « ${n.fini} » (${Object.keys(Ui).join(", ")})`));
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
var Ki = (e) => e ? `${e.rough},${e.metal},${e.clear},${e.sheen},${e.opacity},${e.glass},${e.ior},${e.relief},${e.depth},${e.wear},${e.ao}` : "";
function qi(e) {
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
var Ji = [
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
}, Yi = {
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
function Xi(e, t) {
	return e && Object.prototype.hasOwnProperty.call(e, t) ? e[t] : void 0;
}
var X = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t, Zi = (e, t, n) => e < t ? t : e > n ? n : e, Z = (e) => Zi(Math.abs(e), 1e-4, 1e3);
function Qi(e, t) {
	return Array.isArray(e) ? [
		X(e[0], t[0]),
		X(e[1], t[1]),
		X(e[2], t[2])
	] : [...t];
}
function $i(e) {
	return typeof e == "number" && Number.isFinite(e) ? [
		e,
		e,
		e
	] : Qi(e, [
		1,
		1,
		1
	]);
}
function ea(e) {
	return typeof e == "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e.trim());
}
var ta = (e) => ea(e) ? e : void 0;
function na(e) {
	let t = typeof e == "string" ? { name: e } : e && typeof e == "object" ? e : {}, n = t.face === "+z" || t.face === "-y" ? t.face : "top", r = t.from === "origine" || t.from === "coin" ? t.from : "centre";
	return {
		surface: typeof t.name == "string" ? t.name.replace(/[^\w.-]/g, "") : "",
		face: n,
		from: r
	};
}
function ra(e, t, n) {
	let r = Hi.filter((t) => e[t] !== void 0);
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
					Z(X(e[0], 1)),
					Z(X(e[1], e[0] ?? 1)),
					Z(X(e[2], e[0] ?? 1)),
					e[3] === void 0 ? -1 : Math.max(0, X(e[3], 0))
				],
				pts: []
			};
		}
		case "sphere": {
			let e = s(a), t = Z(X(e[0], .5));
			return {
				kind: i,
				a: [
					t,
					Z(X(e[1], t)),
					Z(X(e[2], e[0] ?? t))
				],
				pts: []
			};
		}
		case "capsule": {
			let e = s(a);
			return {
				kind: i,
				a: [Z(X(e[0], .2)), Math.max(0, X(e[1], .5))],
				pts: []
			};
		}
		case "cylinder": {
			let e = s(a), t = Z(X(e[0], .3));
			return {
				kind: i,
				a: [
					t,
					Z(X(e[1], 1)),
					Z(X(e[2], t))
				],
				pts: []
			};
		}
		case "cone": {
			let e = s(a);
			return {
				kind: "cylinder",
				a: [
					Z(X(e[0], .3)),
					Z(X(e[1], 1)),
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
					Z(X(e[0], .5)),
					Z(X(e[1], .1)),
					Zi(X(e[2], 360), 1, 360)
				],
				pts: []
			};
		}
		case "plane": {
			let e = s(a);
			return {
				kind: i,
				a: [Z(X(e[0], 1)), Z(X(e[1], e[0] ?? 1))],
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
				a: o ? [Z(X(e.depth, .1)), o] : [Z(X(e.depth, .1))],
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
				let s = Z(X(e.r, .05));
				return {
					kind: i,
					a: [s, Z(X(e.r2, s))],
					pts: [],
					lines: r
				};
			}
			let r = c(e.pts, 3);
			if (r.length < 2) return n.push({
				path: t,
				message: "tube : au moins 2 points [x, y, z] dans pts"
			}), null;
			let o = Z(X(e.r, .05));
			return {
				kind: i,
				a: [o, Z(X(e.r2, o))],
				pts: r
			};
		}
	}
	return null;
}
function ia(t, n, r, i, o) {
	let s = `models.${t}`, c = null, l = null;
	if (n.gen !== void 0) {
		if (!Je(n.gen)) o.push({
			path: `${s}.gen`,
			message: `générateur inconnu « ${String(n.gen)} » (${Ge.join(", ")})`
		});
		else {
			let e = n.params && typeof n.params == "object" && !Array.isArray(n.params) ? { ...n.params } : {}, r = ot(n.gen, e);
			c = r, l = {
				id: n.gen,
				params: e,
				seed: `${n.seed ?? t}`,
				rig: r.rig
			};
			let i = n.finish;
			if (i && typeof i == "object" && !Array.isArray(i)) {
				let e = {};
				for (let [t, n] of Object.entries(i)) {
					let r = Gi(n, (e) => o.push({
						path: `${s}.finish.${t}`,
						message: e
					}));
					r && (e[t] = r);
				}
				Object.keys(e).length && (l.finishes = e);
			} else if (typeof i == "string") {
				let e = Gi(i, (e) => o.push({
					path: `${s}.finish`,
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
			n.preset !== void 0 && o.push({
				path: `${s}.preset`,
				message: "ignoré : le modèle a déjà un générateur (gen)"
			});
		}
	}
	if (!l && typeof n.preset == "string") {
		let e = Xi(Se, n.preset);
		e ? c = e.build(new a(`${n.seed ?? t}`), n.params ?? {}) : o.push({
			path: `${s}.preset`,
			message: `préréglage inconnu « ${n.preset} » (${Object.keys(Se).join(", ")})`
		});
	}
	let u = [...c?.parts ?? []], f = /* @__PURE__ */ new Set();
	l && Array.isArray(n.parts) && n.parts.forEach((e, t) => {
		if (!e || typeof e != "object") return;
		let n = e;
		!(Hi.some((e) => n[e] !== void 0) || n.souple !== void 0 || n.cheveux !== void 0) || typeof n.name != "string" || !n.name || u.some((e) => e.name === n.name) ? o.push({
			path: `${s}.parts.${t}`,
			message: "accessoire d'un modèle gen : nom libre (pas celui d'un os) et une forme, `souple` ou `cheveux` ; `parent` = un os (tete, torse, main…)"
		}) : (f.add(n.name.replace(/[^\w-]/g, "")), u.push(n));
	});
	for (let e of !l && Array.isArray(n.parts) ? n.parts : []) {
		if (!e || typeof e != "object") continue;
		let t = typeof e.name == "string" ? u.findIndex((t) => t.name === e.name) : -1;
		if (t >= 0) {
			let n = { ...u[t] };
			if (Hi.some((t) => e[t] !== void 0)) for (let e of Hi) delete n[e];
			u[t] = {
				...n,
				...e
			};
		} else u.push(e);
	}
	let p = [], m = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map(), v = [], y = (e, t, n) => {
		p.length >= Y.partsPerModel ? o.push({
			path: n,
			message: `plus de ${Y.partsPerModel} pièces : ignorée`
		}) : m.has(e.name) ? o.push({
			path: n,
			message: `nom de pièce en double « ${e.name} »`
		}) : (m.set(e.name, p.length), p.push(e), v.push({
			part: e,
			parentName: t
		}));
	};
	u.forEach((t, n) => {
		let r = `${s}.parts.${n}`, i = typeof t.name == "string" && t.name ? t.name.replace(/[^\w-]/g, "") : `piece${n}`, a = typeof t.role == "string" ? t.role : "", c = ea(t.color) ? t.color : "", l = (e, n, i, s) => ({
			name: e,
			parent: -1,
			at: n,
			rot: i,
			off: s,
			scale: $i(t.scale),
			role: a,
			color: c,
			shape: ra(t, r, o),
			hidden: t.hidden === !0,
			glow: Zi(X(t.glow, 0), 0, 1),
			tex: Ee(t.tex, (e) => o.push({
				path: `${r}.tex`,
				message: e
			})),
			finish: Gi(t.finish, (e) => o.push({
				path: `${r}.finish`,
				message: e
			})),
			soft: g(t.souple ?? t.soft, (e) => o.push({
				path: `${r}.souple`,
				message: e
			})),
			hair: d(t.cheveux ?? t.hair, (e) => o.push({
				path: `${r}.cheveux`,
				message: e
			})),
			image: typeof t.image == "string" ? t.image.slice(0, 64) : "",
			...na(t.surface)
		}), u = Qi(t.at, [
			0,
			0,
			0
		]), f = Qi(t.rot, [
			0,
			0,
			0
		]).map((t) => t * e), p = Qi(t.off, [
			0,
			0,
			0
		]), v = typeof t.parent == "string" ? t.parent : "";
		if (t.mirror === "x" || v && h.has(v) && !m.has(v)) y(l(`${i}L`, u, f, p), v, r), y(l(`${i}R`, [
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
		]), v, r), h.set(i, [`${i}L`, `${i}R`]);
		else if (t.repeat && typeof t.repeat == "object") {
			let n = Zi(Math.round(X(t.repeat.n, 2)), 1, 64), a = Qi(t.repeat.at, [
				0,
				0,
				0
			]), o = Qi(t.repeat.rot, [
				0,
				0,
				0
			]).map((t) => t * e), s = [];
			for (let e = 0; e < n; e++) {
				let t = `${i}${e}`;
				s.push(t), y(l(t, [
					u[0] + a[0] * e,
					u[1] + a[1] * e,
					u[2] + a[2] * e
				], [
					f[0] + o[0] * e,
					f[1] + o[1] * e,
					f[2] + o[2] * e
				], p), v, r);
			}
			_.set(i, s);
		} else y(l(i, u, f, p), v, r);
	});
	for (let { part: e, parentName: t } of v) {
		if (!t) continue;
		let n = m.get(t);
		if (n === void 0 && h.has(t)) {
			let r = +!!e.name.endsWith("R");
			n = m.get(h.get(t)[r]);
		}
		n === void 0 || n === m.get(e.name) ? o.push({
			path: `${s}.parts.${e.name}`,
			message: `parent inconnu « ${t} »`
		}) : e.parent = n;
	}
	let b = [], x = new Uint8Array(p.length), S = (e) => {
		x[e] !== 2 && (x[e] === 1 ? (p[e].parent = -1, o.push({
			path: `${s}.parts.${p[e].name}`,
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
	}), T = new Map(w.map((e, t) => [e.name, t])), E = /* @__PURE__ */ new Map(), D = n.clips && typeof n.clips == "object" ? n.clips : {}, O = {
		...c?.clips ?? {},
		...D
	}, k = 0;
	for (let [t, n] of Object.entries(O)) {
		if (!n || typeof n != "object") continue;
		if (++k > Y.clipsPerModel) {
			o.push({
				path: `${s}.clips`,
				message: `plus de ${Y.clipsPerModel} clips`
			});
			break;
		}
		let r = [];
		for (let [i, a] of Object.entries(n.tracks ?? {})) {
			if (!a || typeof a != "object") continue;
			let n = [], c = X(a.phase, 0);
			if (T.has(i)) n.push({
				i: T.get(i),
				phase: c
			});
			else if (h.has(i)) {
				let [e, t] = h.get(i);
				n.push({
					i: T.get(e),
					phase: c
				}, {
					i: T.get(t),
					phase: c + (a.sync ? 0 : .5)
				});
			} else if (_.has(i)) {
				let e = _.get(i);
				e.forEach((t, r) => n.push({
					i: T.get(t),
					phase: c + (a.sync ? 0 : r / e.length)
				}));
			} else {
				Object.prototype.hasOwnProperty.call(D, t) && o.push({
					path: `${s}.clips.${t}.tracks.${i}`,
					message: "pièce inconnue"
				});
				continue;
			}
			Ji.forEach((t, o) => {
				let s = a[t];
				if (!Array.isArray(s)) return;
				let c = s.filter((e) => typeof e == "number" && Number.isFinite(e)).slice(0, Y.keys);
				if (!c.length) return;
				let l = o < 3 ? c.map((t) => t * e) : c;
				for (let e of n) {
					let n = w[e.i].name.endsWith("R") && h.has(i) && (t === "ry" || t === "rz" || t === "x");
					r.push({
						part: e.i,
						ch: o,
						keys: n ? l.map((e) => -e) : l,
						phase: e.phase
					});
				}
			});
		}
		E.set(t, {
			name: t,
			ms: Zi(X(n.ms, 800), 30, 6e4),
			loop: n.loop !== !1,
			then: typeof n.then == "string" ? n.then : "",
			smooth: n.ease !== "linear",
			tracks: r,
			...Na(n, `${s}.clips.${t}`, o)
		});
	}
	let A = {};
	if (l) for (let [e, t] of Object.entries(st)) A[e] = A[t] = Xi(i, e) ?? "";
	for (let e of w) e.role && !Object.prototype.hasOwnProperty.call(A, e.role) && (A[e.role] = Xi(i, e.role) ?? ta(Xi(c?.roles, e.role)) ?? Xi(r, e.role) ?? "#94a3b8");
	let j = typeof n.clip == "string" ? n.clip : c?.clip ?? (E.has("idle") ? "idle" : "");
	if (f.size) for (let e of w) (f.has(e.name) || f.has(e.name.replace(/(L|R|\d+)$/, ""))) && (e.accessory = !0);
	return {
		name: t,
		sig: "",
		parts: w,
		clips: E,
		clip: j,
		roles: A,
		gen: l,
		issues: []
	};
}
function aa(e, t, n) {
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
function oa(t, n, r, i, o) {
	let s = [], c = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map(), u = 0, d = (Array.isArray(t) ? t : []).slice(0, 2e3);
	Array.isArray(t) && t.length > 2e3 && i.push({
		path: "place",
		message: "plus de 2000 entrées : la suite est ignorée"
	});
	let f = Y.parts, p = 0, m = (e) => e && typeof e == "object" ? e : {}, h = (e) => typeof e.against == "string" && e.against ? e.against : typeof e.on == "string" && e.on !== "sol" ? e.on : "", g = (e) => h(e).split("@")[0], _ = d.some((e) => m(e).spacing !== void 0 || Array.isArray(m(e).avoid)), v = [], y = /* @__PURE__ */ new Map(), b = (e) => Tn(n.get(e)) ?? En, x = (e, t) => Math.max(Math.abs(e.min[0]), Math.abs(e.max[0])) * Math.abs(t[0]) > Math.max(Math.abs(e.min[2]), Math.abs(e.max[2])) * Math.abs(t[2]) ? Math.max(Math.abs(e.min[0]), Math.abs(e.max[0])) * Math.abs(t[0]) : Math.max(Math.abs(e.min[2]), Math.abs(e.max[2])) * Math.abs(t[2]), S = (t, d) => {
		let S = m(t), C = `place.${d}`, w = typeof S.model == "string" ? S.model : "";
		if (!n.has(w)) {
			i.push({
				path: C,
				message: `modèle inconnu « ${w.split("~")[0]} »`
			});
			return;
		}
		let T = {};
		if (S.roles && typeof S.roles == "object") for (let [e, t] of Object.entries(S.roles)) ea(t) && (T[e] = t);
		let E = {
			model: w,
			name: "",
			at: Qi(S.at, [
				0,
				0,
				0
			]),
			rot: Qi(S.rot, [
				0,
				0,
				0
			]).map((t) => t * e),
			scale: $i(S.scale),
			roles: T,
			clip: typeof S.clip == "string" ? S.clip : "",
			hidden: S.hidden === !0,
			...S.shadow === !1 ? { noShadow: !0 } : {},
			...Array.isArray(S.tags) ? { tags: S.tags.filter((e) => typeof e == "string" && e.length > 0 && e.length <= 40).slice(0, 8) } : {},
			...S.sensor === !0 ? { sensor: !0 } : {}
		}, D = ce(S.corps ?? S.body, `${C}.corps`, i);
		D && (typeof S.name == "string" && S.name ? E.body = D : i.push({
			path: `${C}.corps`,
			message: "un corps physique demande un placement nommé (name)"
		}));
		let O = S.on === "sol", k = g(S), A = null;
		if (k) {
			let e = h(S).split("@")[1] || "top", t = l.get(k), r = t ? n.get(t.model) : null, a = r ? Dn(r, e) : null;
			!t || !r ? i.push({
				path: `${C}.on`,
				message: `appui inconnu « ${k} » (une instance nommée)`
			}) : a ? A = {
				pl: t,
				s: a,
				key: `${k}@${e}`,
				surface: e
			} : i.push({
				path: `${C}.on`,
				message: r.gen ? `« ${k} » vient d'un générateur : pas de surface d'appui mesurable` : `surface inconnue « ${e} » sur « ${k} » (${An(r).join(", ")})`
			});
		}
		let j = !!A || O || _ || typeof S.stack == "number", ee = Array.isArray(S.copies) ? S.copies : null, M = 0, te = (e) => n.get(e).parts.filter((e) => e.shape).length || 1, ne = te(w), N = () => s.length >= Y.placements || f < ne, P = (e) => {
			if (N()) return;
			let t = ee?.[M++], r = w, a = {};
			if (t && typeof t.model == "string" && n.has(t.model)) {
				if (r = t.model, t.roles && typeof t.roles == "object") for (let [e, n] of Object.entries(t.roles)) ea(n) && (a[e] = n);
				if (ne = te(r), f < ne) return;
			}
			let o = j ? b(r) : En, c = e(o);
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
				if (p + ne > Y.namedParts) {
					i.push({
						path: C,
						message: `plus de ${Y.namedParts} pièces animées : instance ignorée`
					});
					return;
				}
				p += ne, l.set(u.name, u);
			}
			f -= ne, s.push(u), _ && !u.on && v.push({
				x: u.at[0] + (o.min[0] + o.max[0]) / 2 * u.scale[0],
				z: u.at[2] + (o.min[2] + o.max[2]) / 2 * u.scale[2],
				r: x(o, u.scale),
				hx: (o.max[0] - o.min[0]) / 2 * Math.abs(u.scale[0]),
				hz: (o.max[2] - o.min[2]) / 2 * Math.abs(u.scale[2]),
				yaw: u.rot[1],
				name: u.name,
				base: r.split("~")[0]
			});
		}, F = new a(`${S.seed ?? d}/${w}`), re = Math.max(0, X(S.jitter, 0)), ie = Z(X(S.turn, 0)) * e, ae = Array.isArray(S.size) ? [X(S.size[0], 1), X(S.size[1], X(S.size[0], 1))] : null, I = Math.max(0, X(S.spacing, 0)), oe = Array.isArray(S.avoid) ? S.avoid.filter((e) => typeof e == "string").slice(0, 16) : [], se = (e) => oe.includes(e.name) || oe.includes(e.base) || oe.includes(Xi(r, e.base)?.famille ?? "\0") || (Xi(r, e.base)?.tags ?? []).some((e) => oe.includes(e)), le = (e, t) => {
			let n = ae ? F.range(ae[0], ae[1]) : 1;
			return {
				...e,
				at: [
					e.at[0] + F.range(-1, 1) * re * t,
					e.at[1],
					e.at[2] + F.range(-1, 1) * re * t
				],
				rot: [
					e.rot[0],
					e.rot[1] + F.range(-1, 1) * ie,
					e.rot[2]
				],
				scale: [
					e.scale[0] * n,
					e.scale[1] * n,
					e.scale[2] * n
				]
			};
		}, ue = (e, t, n = 0) => O || n ? {
			...e,
			at: [
				e.at[0],
				e.at[1] - (O ? t.min[1] * e.scale[1] : 0) + n * (t.max[1] - t.min[1]) * e.scale[1],
				e.at[2]
			]
		} : e, de = (e, t, n, r, i, a, s) => {
			let c = A, l = c.pl.scale[0] || 1, u = On(c.s, t, e.scale, l, [n, r], i, e.rot[1]);
			s && !i && (!u.fits || u.clamped) && o.push({
				a,
				b: c.key,
				type: "hors-appui"
			});
			let d = y.get(c.key) ?? [];
			if (!i) {
				if (d.find((e) => Math.hypot(e.x - u.u, e.z - u.v) < e.r + u.r + I - 1e-6) && !s) return null;
				d.push({
					x: u.u,
					z: u.v,
					r: u.r,
					hx: u.r,
					hz: u.r,
					yaw: 0,
					name: a,
					base: ""
				}), y.set(c.key, d);
			}
			let f = c.pl.rot[1], [p, m] = jn(u.local[0] * l, u.local[2] * l, f);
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
		}, fe = (e, t, n) => e.face === "+z" ? [t + (e.from === "coin" ? (e.x1 - e.x0) / 2 : e.from === "origine" ? (e.x0 + e.x1) / 2 : 0), n + (e.from === "coin" ? (e.y - e.y0) / 2 : e.from === "origine" ? (e.y0 + e.y) / 2 : 0)] : [t + (e.from === "coin" ? (e.x1 - e.x0) / 2 : e.from === "origine" ? (e.x0 + e.x1) / 2 : 0), n + (e.from === "coin" ? (e.z1 - e.z0) / 2 : e.from === "origine" ? (e.z0 + e.z1) / 2 : 0)], L = 0;
		if (Array.isArray(S.grid)) {
			let e = S.grid.map((e) => Zi(Math.round(X(e, 1)), 1, 200)), [t, n, r] = e.length >= 3 ? e : [
				e[0] ?? 1,
				1,
				e[1] ?? 1
			];
			if (t * n * r > Y.placements && i.push({
				path: C,
				message: `grille de ${t * n * r} copies : limitée à ${Y.placements}`
			}), A) {
				let e = A.s.x1 - A.s.x0, n = A.s.face === "+z" ? A.s.y - A.s.y0 : A.s.z1 - A.s.z0, i = Array.isArray(S.step) ? [X(S.step[0], e / t), X(S.step[S.step.length > 2 ? 2 : 1], n / r)] : [e / t, n / r];
				for (let e = 0; e < t && !N(); e++) for (let n = 0; n < r && !N(); n++) P((a) => de(le({
					...E,
					at: [
						0,
						0,
						0
					]
				}, 0), a, ...fe(A.s, (e - (t - 1) / 2) * i[0], (n - (r - 1) / 2) * i[1]), 0, C, !1));
			} else {
				let e = Qi(S.step, [
					1,
					1,
					1
				]);
				for (let i = 0; i < t && !N(); i++) for (let t = 0; t < n && !N(); t++) for (let n = 0; n < r && !N(); n++) P((r) => ue(le({
					...E,
					at: [
						E.at[0] + i * e[0],
						E.at[1] + t * e[1],
						E.at[2] + n * e[2]
					]
				}, Math.min(Math.abs(e[0]) || 1, Math.abs(e[2]) || 1)), r));
			}
		} else if (typeof S.scatter == "number") {
			let e = Zi(Math.round(S.scatter), 0, Y.placements);
			if (A) {
				let t = (A.s.x1 - A.s.x0) / 2, n = (A.s.face === "+z" ? A.s.y - A.s.y0 : A.s.z1 - A.s.z0) / 2;
				for (let r = 0; r < e && !N(); r++) P((e) => {
					let r = le({
						...E,
						at: [
							0,
							0,
							0
						]
					}, 0);
					!ie && A.s.face !== "+z" && (r.rot = [
						r.rot[0],
						F.range(0, Math.PI * 2),
						r.rot[2]
					]);
					for (let i = 0; i < 30; i++) {
						let i = de(r, e, ...fe(A.s, F.range(-t, t), F.range(-n, n)), 0, C, !1);
						if (i) return i;
					}
					return L++, null;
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
				for (let t = 0; t < e && !N(); t++) P((e) => {
					for (let t = 0; t < (I || oe.length || n ? 30 : 1); t++) {
						let t = le({
							...E,
							at: [
								F.range(r[0], r[2]),
								E.at[1],
								F.range(r[1], r[3])
							]
						}, 0);
						if (ie || (t.rot = [
							t.rot[0],
							F.range(0, Math.PI * 2),
							t.rot[2]
						]), !n || kn(t.at[0], t.at[2], n)) {
							if (I || oe.length) {
								let n = x(e, t.scale), r = (e, r) => Math.hypot(e.x - t.at[0], e.z - t.at[2]) < e.r + n + r, a = (e) => {
									let [r, i] = jn(t.at[0] - e.x, t.at[2] - e.z, -e.yaw);
									return Math.hypot(Math.max(0, Math.abs(r) - e.hx), Math.max(0, Math.abs(i) - e.hz)) < n + I;
								};
								if (I && i.some((e) => r(e, I)) || oe.length && v.some((e) => se(e) && a(e))) continue;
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
							return ue(t, e);
						}
					}
					return L++, null;
				});
			}
		} else {
			let t = typeof S.name == "string" ? S.name.replace(/[^\w-]/g, "") : "", n = typeof S.stack == "number" ? Zi(Math.round(S.stack), 1, 64) : 1;
			if (t && n === 1) {
				if (c.has(t)) {
					i.push({
						path: C,
						message: `nom d'instance en double « ${t} »`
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
				c.add(t);
			}
			let r = typeof S.against == "string" && S.against ? [X(Array.isArray(S.at) ? S.at[0] : S.at, 0), 0] : Array.isArray(S.at) ? [X(S.at[0], 0), X(S.at[S.at.length > 2 ? 2 : 1], 0)] : [0, 0];
			for (let i = 0; i < n && !N(); i++) P((a) => {
				let o = le({
					...E,
					name: n === 1 ? t : ""
				}, 0);
				if (i) {
					let t = x(a, o.scale);
					o = {
						...o,
						at: [
							o.at[0] + F.range(-1, 1) * t * .04,
							o.at[1],
							o.at[2] + F.range(-1, 1) * t * .04
						],
						rot: [
							o.rot[0],
							o.rot[1] + F.range(-1, 1) * (ie || 6 * e),
							o.rot[2]
						]
					};
				}
				return A ? de({
					...o,
					at: [
						0,
						0,
						0
					]
				}, a, r[0] + (o.at[0] - E.at[0]), r[1] + (o.at[2] - E.at[2]), i, t || C, i === 0) : ue(o, a, i);
			});
		}
		L && i.push({
			path: C,
			message: `${L} copie(s) sans place libre (appui plein, spacing ou avoid trop stricts)`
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
	return (f <= 0 || s.length >= Y.placements) && i.push({
		path: "place",
		message: `budget atteint (${Y.placements} copies, ${Y.parts} pièces) : placements suivants ignorés`
	}), s;
}
var sa = [
	"top",
	"side",
	"front",
	"iso"
], ca = [
	"doux",
	"toon",
	"brillant"
];
function la(e, t) {
	try {
		return ua(e, t);
	} catch (e) {
		let t = ua({}, null);
		return t.issues.push({
			path: "",
			message: `monde illisible : ${e instanceof Error ? e.message : String(e)}`
		}), t;
	}
}
function ua(e, t) {
	let n = [], r = e && typeof e == "object" && !Array.isArray(e) ? e : {}, a = ya(r.unite, n), o = Vn(r, n, a), s = Zr(r.emitters, a, n), c = pa(r.infini), l = /* @__PURE__ */ new Map(), u = s.length || c.length ? ma(o.src, s, c) : o.src, d = Kt(u, n, ka(a, xa(u.materiaux, n))), f = s.length || c.length ? ha(ct(d.src, n), s, l) : ct(d.src, n), p = re(f.ambiance, (e) => n.push({
		path: "ambiance",
		message: e
	})), m = {
		...Yi,
		...p?.palette ?? {}
	}, h = { ...p?.palette ?? {} };
	if (f.palette && typeof f.palette == "object") for (let [e, t] of Object.entries(f.palette)) ea(t) ? m[e] = h[e] = t : n.push({
		path: `palette.${e}`,
		message: "couleur #rrggbb attendue"
	});
	let g = /* @__PURE__ */ new Map(), _ = Object.entries(f.models && typeof f.models == "object" ? f.models : {}), v = _.filter(([e]) => !e.includes("~") && !e.startsWith("espace:"));
	v.length > Y.models && n.push({
		path: "models",
		message: `plus de ${Y.models} modèles`
	});
	let y = [...v.slice(0, Y.models), ..._.filter(([e]) => e.includes("~") || e.startsWith("espace:"))];
	for (let [e, r] of y) {
		if (!r || typeof r != "object") continue;
		let o = `${i(JSON.stringify(r))}/${i(JSON.stringify(f.palette ?? {}))}`, s = t?.models.get(e);
		if (s && s.sig === o) {
			g.set(e, s), n.push(...s.issues);
			continue;
		}
		let c = n.length, l = ia(e, r, m, h, n), u = fa(r.collider, a, `models.${e}.collider`, n);
		u && (l.collider = u), l.sig = o, l.issues = n.slice(c), g.set(e, l);
	}
	let b = f.view2d ?? {}, x = sa.includes(String(b.view)) ? b.view : "top", S = ca.includes(String(f.look)) ? f.look : p?.look ?? "doux";
	if (p?.finish) {
		let e = Gi(p.finish, (e) => n.push({
			path: "ambiance.finish",
			message: e
		}));
		if (e) for (let t of g.values()) for (let n of t.parts) n.finish ||= e;
	}
	let C = Zi(X(f.arrondi, p?.arrondi ?? 0), 0, .5);
	for (let e of g.values()) for (let t of e.parts) t.shape?.kind === "box" && t.shape.a[3] < 0 && (t.shape.a[3] = C > 0 ? Math.min(C, Math.min(t.shape.a[0], t.shape.a[1], t.shape.a[2]) / 3) : 0);
	let T = f.etalonnage, E = p || T ? P(T, p?.grade ?? {}) : null, D = f.lumiere, O = f.environnement, k = f.detail === "low" ? 0 : f.detail === "high" ? 2 : 1, A = [], ee = {};
	if (f.textures && typeof f.textures == "object") for (let [e, t] of Object.entries(f.textures)) {
		let r = Ee(t, (t) => n.push({
			path: `textures.${e}`,
			message: t
		}));
		r && (ee[e] = r);
	}
	let M = oa(f.place, g, d.prefabs, n, A), te = (Array.isArray(f.place) ? f.place.length : 0) - (Array.isArray(r.place) ? r.place.length : 0);
	for (let e of M) e.src = (e.src ?? 0) - te >= 0 ? (e.src ?? 0) - te : -1;
	aa(M, g, d.prefabs);
	let ne = M.some((e) => e.on) || Array.isArray(r.place) && r.place.some((e) => e && typeof e == "object" && e.stack !== void 0), N = [], ie = r.collisions === "montrer" ? "montrer" : r.collisions === !0 || r.collisions !== !1 && (o.contour || ne) ? "oui" : "non";
	if (ie !== "non") {
		let e = Lr(M, g, {
			contour: o.contour,
			familleOf: (e) => Xi(d.prefabs, e)?.famille ?? "",
			softOf: (e) => Xi(d.prefabs, e)?.souple === !0
		});
		A.push(...e.conflicts), r.collisions === "montrer" && (N = e.marks);
	}
	return {
		palette: m,
		models: g,
		textures: ee,
		texture: Ee(f.texture ?? p?.texture, (e) => n.push({
			path: "texture",
			message: e
		})),
		ciel: ea(f.ciel) ? f.ciel : p?.ciel ?? "",
		brume: Zi(X(f.brume, p?.brume ?? 0), 0, 1),
		style: f.style ?? p?.style ?? null,
		traits: Zi(X(f.traits, 1), 0, 3),
		place: M,
		look: S,
		environnement: O === "studio" || O === "exterieur" || O === "aucun" ? O : p?.environnement ?? (da(g) ? "studio" : "aucun"),
		ambiance: p?.name ?? "",
		herbes: w(f.herbes ?? r.herbes, n),
		lumiere: p || D ? F(D, p?.lumiere ?? {}) : null,
		grade: E && JSON.stringify(E) !== JSON.stringify(j) ? E : null,
		photo: qi(f.photo),
		facettes: f.facettes === !0 || f.facettes === void 0 && p?.facettes === !0,
		physics: le(f.physique ?? f.physics, n),
		detail: k,
		view2d: {
			view: x,
			unit: Zi(X(b.unit, 48), 1, 2e3),
			origin: [X(b.origin?.[0], 0), X(b.origin?.[1], 0)]
		},
		shadows: f.shadows !== !1,
		castShadows: f.shadows === "portees" || f.shadows !== !1 && f.shadows !== "pastilles" && r.espace != null,
		outline: Zi(X(f.outline, 1), 0, 6),
		prefabs: d.prefabs,
		conflicts: A,
		marks: N,
		collide: ie,
		contour: o.contour,
		edges: o.edges,
		openings: o.openings,
		images: _a(r.images, n),
		emitters: s.filter((e) => {
			let t = e.variants.filter((e) => g.has(e.model));
			return e.variants = t.filter((e) => !g.get(e.model).gen), e.variants.length ? !0 : (n.push({
				path: `emitters.${e.id}.model`,
				message: t.length ? `« ${e.model} » vient d'un générateur procgen : pas encore émis (modèle en pièces attendu)` : `modèle inconnu « ${e.model} »`
			}), !1);
		}),
		particles: vi(r.particles, a, n),
		vent: yi(r.vent, a),
		infini: Fi(r.infini, a, (e) => g.has(e) && !g.get(e).gen, n, (e) => l.get(e) ?? e),
		unit: a,
		issues: n
	};
}
function da(e) {
	for (let t of e.values()) for (let e of t.parts) if (e.finish && (e.finish.metal > .2 || e.finish.glass > 0 || e.finish.clear > .2)) return !0;
	return !1;
}
function fa(e, t, n, r) {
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
function pa(e) {
	if (!e || typeof e != "object" || !Array.isArray(e.layers)) return [];
	let t = /* @__PURE__ */ new Set();
	for (let n of e.layers.slice(0, 12)) {
		if (!n || typeof n != "object") continue;
		let e = n;
		for (let n of Array.isArray(e.models) ? e.models : [e.model]) typeof n == "string" && n && t.add(n);
	}
	return [...t].slice(0, 32);
}
function ma(e, t, n = []) {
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
		e.params && (t.params = e.params, Ht(e.params) && (t.scatter = Math.min(8, e.max), t.area = [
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
function ha(e, t, n) {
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
var ga = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
function _a(e, t) {
	let n = {};
	if (!e || typeof e != "object" || Array.isArray(e)) return n;
	let r = 0;
	for (let [i, a] of Object.entries(e)) /^[A-Za-z][\w-]{0,63}$/.test(i) ? typeof a != "string" || a.length > 82e4 || !ga.test(a) ? t.push({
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
var va = {
	m: 1,
	cm: .01,
	mm: .001
};
function ya(e, t) {
	if (e == null) return 1;
	let n = Xi(va, String(e));
	return n === void 0 && t.push({
		path: "unite",
		message: `unité inconnue (${Object.keys(va).join(", ")}) : mètres`
	}), n ?? 1;
}
var ba = {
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
function xa(e, t) {
	let n = { ...ba };
	if (!e || typeof e != "object" || Array.isArray(e)) return n;
	for (let [r, i] of Object.entries(e).slice(0, 64)) {
		let e = typeof i == "string" ? { color: i } : i && typeof i == "object" ? i : null;
		if (!e) continue;
		let a = {};
		ea(e.color) ? a.color = e.color : e.color !== void 0 && t.push({
			path: `materiaux.${r}.color`,
			message: "couleur #rrggbb attendue"
		}), e.tex !== void 0 && (a.tex = e.tex), typeof e.glow == "number" && Number.isFinite(e.glow) && (a.glow = e.glow), e.finish !== void 0 && (a.finish = e.finish), n[r] = a;
	}
	return n;
}
var Sa = (e, t) => typeof e == "number" ? e * t : e, Ca = (e, t) => Array.isArray(e) ? e.map((e) => Sa(e, t)) : Sa(e, t), wa = (e, t) => Array.isArray(e) ? e.map((e) => Ca(e, t)) : e;
function Ta(e, t) {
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
	]) n[e] !== void 0 && (n[e] = Ca(n[e], t));
	Array.isArray(n.torus) ? n.torus = n.torus.map((e, n) => n < 2 ? Sa(e, t) : e) : n.torus !== void 0 && (n.torus = Sa(n.torus, t)), n.lathe !== void 0 && (n.lathe = wa(n.lathe, t));
	for (let e of ["extrude", "tube"]) {
		let r = n[e];
		if (Array.isArray(r)) n[e] = wa(r, t);
		else if (r && typeof r == "object") {
			let i = { ...r };
			i.pts = wa(i.pts, t), Array.isArray(i.lines) && (i.lines = i.lines.map((e) => wa(e, t)));
			for (let e of [
				"depth",
				"r",
				"r2"
			]) i[e] !== void 0 && (i[e] = Sa(i[e], t));
			n[e] = i;
		}
	}
	if (n.repeat && typeof n.repeat == "object") {
		let e = { ...n.repeat };
		e.at !== void 0 && (e.at = Ca(e.at, t)), n.repeat = e;
	}
	return n;
}
function Ea(e, t) {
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
		]) n[e] !== void 0 && (n[e] = Ca(n[e], t));
		r[e] = n;
	}
	return {
		...e,
		tracks: r
	};
}
function Da(e, t) {
	let n = { ...e };
	for (let e of [
		"at",
		"step",
		"area",
		"spacing"
	]) n[e] !== void 0 && (n[e] = Ca(n[e], t));
	return n.within !== void 0 && (n.within = wa(n.within, t)), n;
}
function Oa(e) {
	if (Array.isArray(e.grid)) {
		let t = e.grid.map((e) => Zi(Math.round(X(e, 1)), 1, 200)), [n, r, i] = t.length >= 3 ? t : [
			t[0] ?? 1,
			1,
			t[1] ?? 1
		];
		return Math.min(Y.placements, n * r * i);
	}
	return typeof e.scatter == "number" ? Zi(Math.round(e.scatter), 0, Y.placements) : typeof e.stack == "number" ? Zi(Math.round(e.stack), 1, 64) : 1;
}
function ka(e, t) {
	return {
		unit: e,
		unitName: Object.keys(va).find((t) => va[t] === e) ?? "m",
		catalogue: vr,
		scalePart: Ta,
		scaleClip: Ea,
		scalePlace: Da,
		isGen: (e) => e.gen !== void 0,
		matieres: t,
		copies: Oa,
		presetParts(e, t, n) {
			let r = typeof e.preset == "string" ? Xi(Se, e.preset) : void 0;
			if (!r) return null;
			let i = r.build(new a(n), t);
			return {
				parts: i.parts,
				roles: i.roles
			};
		}
	};
}
function Aa(e, t, n, r) {
	return t.color ? t.color : t.role ? ta(Xi(n, t.role)) ?? Xi(e.roles, t.role) ?? Xi(r, t.role) ?? "#94a3b8" : "#94a3b8";
}
function ja(e, t) {
	return t.glow > 0 ? t.tex : t.tex ?? (t.role ? Xi(e.textures, t.role) : void 0) ?? e.texture;
}
function Ma(e) {
	let t = {};
	for (let [n, r] of e.models) t[n] = {
		parts: r.parts.map((e) => e.name),
		clips: [...r.clips.keys()],
		roles: r.roles,
		clip: r.clip
	};
	let n = Object.keys(e.prefabs).length > 0;
	return {
		models: t,
		instances: e.place.filter((e) => e.name).map((t) => ({
			name: t.name,
			model: t.model,
			...Xi(e.prefabs, t.model.split("~")[0]) ? { prefab: t.model.split("~")[0] } : {},
			...t.on ? { on: `${t.on.support}@${t.on.surface}` } : {}
		})),
		...e.conflicts.length ? { conflicts: e.conflicts.slice(0, 50) } : {},
		...n ? { prefabs: e.prefabs } : {},
		decor: e.place.filter((e) => !e.name).length,
		...e.infini ? { infini: {
			tile: e.infini.tile,
			radius: e.infini.radius,
			layers: e.infini.layers.length,
			biomes: e.infini.biomes.map((e) => e.name)
		} } : {},
		...e.particles.length ? { particles: e.particles.map((e) => ({
			id: e.id,
			preset: e.preset,
			max: e.max
		})) } : {},
		...e.emitters.length ? { emitters: e.emitters.map((e) => ({
			id: e.id,
			model: e.model,
			behavior: e.behavior,
			max: e.max,
			variants: e.variants.length
		})) } : {},
		issues: e.issues.slice(0, 50)
	};
}
function Na(e, t, n) {
	let r = "";
	typeof e.action == "string" && e.action && (tt.includes(e.action) ? r = e.action : n.push({
		path: `${t}.action`,
		message: `action inconnue (${tt.join(", ")})`
	}));
	let i = typeof e.speed == "number" && Number.isFinite(e.speed) ? Zi(e.speed, 0, 12) : null;
	return {
		action: r,
		move: i
	};
}
// src/shared/nodes.ts
function Pa(e, t) {
	return e === "in" ? t * t : e === "out" ? 1 - (1 - t) * (1 - t) : e === "inOut" ? t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t) : t;
}
function Q(e) {
	return typeof e == "number" && Number.isFinite(e);
}
function Fa(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : null;
}
// src/shared/monde/walk.ts
var Ia = .1, La = 80, Ra = (e) => e.base.startsWith("espace:zone_") || e.base === "espace:plafond";
function za(e, t, n) {
	let r = Pr(e.model, [
		t,
		e.at[1],
		n
	], e.rot, e.scale);
	return r.length ? r : [Va(e, t, n)];
}
function Ba(e) {
	return Va(e, e.at[0], e.at[2]);
}
function Va(e, n, i) {
	let a = Tn(e.model) ?? En, o = t();
	r(o, n, e.at[1], i, e.rot[0], e.rot[1], e.rot[2], e.scale[0], e.scale[1], e.scale[2]);
	let s = [
		0,
		1,
		2
	].map((e) => (a.min[e] + a.max[e]) / 2), c = [
		0,
		1,
		2
	].map((t) => (a.max[t] - a.min[t]) / 2 * Math.abs(e.scale[t])), l = [
		0,
		1,
		2
	].map((e) => {
		let t = [
			o[e * 4],
			o[e * 4 + 1],
			o[e * 4 + 2]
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
	].map((e) => o[12 + e] + o[e] * s[0] + o[4 + e] * s[1] + o[8 + e] * s[2]);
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
function Ha(e, t, n, r, i = "glisser") {
	let a = e.find((e) => e.name === t);
	if (!a) return null;
	let o = /* @__PURE__ */ new Set([t]);
	for (let t = 0; t < 4; t++) for (let t of e) o.has(t.support) && o.add(t.name);
	for (let t = a.support, n = 0; t && n < 8; n++) o.add(t), t = e.find((e) => e.name === t)?.support ?? "";
	let s = za(a, a.at[0], a.at[2]), c = (e) => {
		let t = Tn(e.model);
		return !!t && (t.max[1] - t.min[1]) * Math.abs(e.scale[1]) < .03;
	}, l = e.filter((e) => !(e.name && o.has(e.name)) && e !== a && !Ra(e) && e.famille !== "ouverture" && !c(e)).map((e) => {
		let t = Pr(e.model, e.at, e.rot, e.scale);
		return {
			b: e,
			boxes: t,
			...Fr(t)
		};
	}).filter((e) => e.boxes.length).filter((e) => !s.some((t) => e.boxes.some((n) => jr(t, n) > (a.soft || e.b.soft ? br : yr)))), u = /* @__PURE__ */ new Set(), d = (e, t) => {
		let n = za(a, e, t), { lo: r, hi: i } = Fr(n), o = !1;
		for (let e of l) {
			if (r[0] > e.hi[0] || e.lo[0] > i[0] || r[1] > e.hi[1] || e.lo[1] > i[1] || r[2] > e.hi[2] || e.lo[2] > i[2]) continue;
			let t = a.soft || e.b.soft ? br : yr;
			n.some((n) => e.boxes.some((e) => jr(n, e) > t)) && (u.add(e.b.name || e.b.base), o = !0);
		}
		return o;
	}, f = a.at[0], p = a.at[2], m = Math.hypot(n - f, r - p), h = Math.min(La, Math.max(1, Math.ceil(m / Ia))), g = (n - f) / h, _ = (r - p) / h, v = !1;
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
function Ua(e, t, n = {}) {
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
var Wa = (e) => {
	let t = Tn(e.model);
	return !!t && (t.max[1] - t.min[1]) * Math.abs(e.scale[1]) < .03;
}, Ga = (e) => e.base.startsWith("espace:zone_"), Ka = (e) => e.base === "espace:plafond";
function qa(e, t, n, r) {
	let i = e.length, a = [r.lo[0] - t, r.hi[0] - t], o = [r.lo[2] - n, r.hi[2] - n], s = Math.hypot(Math.max(-a[0], a[1]), Math.max(-o[0], o[1])), c = (e, t, n, r) => {
		let i = t[0] - e[0], a = t[1] - e[1], o = Math.max(0, Math.min(1, ((n - e[0]) * i + (r - e[1]) * a) / (i * i + a * a || 1)));
		return [e[0] + i * o, e[1] + a * o];
	};
	if (!kn(t, n, e)) {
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
		kn(h + p * .001, g + m * .001, e) || ([p, m] = [-p, -m]);
		let _ = 0;
		for (let e of a) for (let t of o) _ = Math.max(_, -(e * p + t * m));
		let v = (t - l[0]) * p + (n - l[1]) * m;
		v < _ - 1e-9 && (t += p * (_ - v), n += m * (_ - v));
	}
	return [t, n];
}
function Ja(e, t, n, r, i = {}) {
	let a = e.find((e) => e.name === t);
	if (!a) return null;
	let o = i.grid ?? .05, s = i.wall ?? .3, c = i.align ?? .08, l = isFinite(i.ry ?? NaN) ? i.ry : a.rot[1], u = Tn(a.model) ?? En, d = a.scale, f = /* @__PURE__ */ new Set([t]);
	for (let t = 0; t < 4; t++) for (let t of e) f.has(t.support) && f.add(t.name);
	let p = e.filter((e) => !f.has(e.name)), m = p.map((e) => ({
		b: e,
		s: Dn(e.model, "top")
	})).filter((e) => !!e.s), h = m.filter((e) => e.s.face === "+z"), g = m.find((e) => e.s.face === "-y" || Ka(e.b)), _ = p.filter((e) => !Ga(e) && !Ka(e) && !Wa(e)).map((e) => {
		let t = Pr(e.model, e.at, e.rot, e.scale);
		return {
			b: e,
			boxes: t,
			...Fr(t)
		};
	}).filter((e) => e.boxes.length), v = p.filter((e) => e.famille === "ouverture").map((e) => ({
		b: e,
		box: Ir(e.model, e.at, e.rot, e.scale)
	})).filter((e) => !!e.box), y = [], b = (e) => o > 0 ? Math.round(e / o) * o : e, x = (e, t, n) => {
		let r = e.b.scale[0] || 1, [i, a] = jn(t - e.b.at[0], n - e.b.at[2], -e.b.rot[1]);
		return [i / r, a / r];
	}, S = (e, t, n, r) => {
		let i = e.b.scale[0] || 1, a = On(e.s, u, d, i, [t, n], 0, r), [o, s] = jn(a.local[0] * i, a.local[2] * i, e.b.rot[1]);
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
			if (t.s.face !== "top" || Ga(t.b) || Wa(t.b)) continue;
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
			let x = Fr(Pr(a.model, D.at, [
				a.rot[0],
				D.ry,
				a.rot[2]
			], d)), w = [0, 0];
			for (let e of [0, 2]) {
				let t = Infinity;
				for (let n of _) {
					if (n.b.famille === "ouverture" || n.lo[1] > .3 || Dn(n.b.model, "top")?.face === "+z") continue;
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
				let [t, n] = jn(1, 0, m.f.b.rot[1]), r = w[0] * t + w[1] * n, i = r ? m.lx + r / (m.f.b.scale[0] || 1) : b(m.lx);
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
					let [n, r] = qa(i.contour, f, p, Fr(Pr(a.model, [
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
	let ee = (e) => {
		let t = Pr(a.model, e.at, [
			a.rot[0],
			e.ry,
			a.rot[2]
		], d);
		if (!t.length) return [];
		let { lo: n, hi: r } = Fr(t), o = [];
		for (let e of _) {
			if (e.b.famille === "ouverture" || n[0] > e.hi[0] || e.lo[0] > r[0] || n[1] > e.hi[1] || e.lo[1] > r[1] || n[2] > e.hi[2] || e.lo[2] > r[2]) continue;
			let i = a.soft || e.b.soft ? br : yr;
			t.some((t) => e.boxes.some((e) => jr(t, e) > i)) && o.push(e.b.name || e.b.base);
		}
		if (a.famille !== "rideau") for (let e of v) t.some((t) => jr(t, e.box) > (a.soft ? .1 : .012)) && o.push(e.b.name || e.b.base);
		if (i.contour && i.contour.length >= 3) {
			let e = (n[0] + r[0]) / 2, s = (n[2] + r[2]) / 2, c = a.soft ? br + .03 : .03;
			t.some((t) => [-1, 1].some((n) => [-1, 1].some((r) => {
				let a = t.c[0] + n * t.ax[0][0] * t.h[0] + r * t.ax[2][0] * t.h[2], o = t.c[2] + n * t.ax[0][2] * t.h[0] + r * t.ax[2][2] * t.h[2], l = e - a, u = s - o, d = Math.hypot(l, u) || 1;
				return !kn(a + l / d * Math.min(d, c), o + u / d * Math.min(d, c), i.contour);
			}))) && o.push("espace");
		}
		return o;
	}, M = ee(D);
	if (M.length && i.resolve !== !1) {
		let e = Ua([O, ...k], (e) => !ee(e).length, {
			step: .05,
			max: 1.5,
			dirs: 16
		});
		e && (D = e.pose, M = [], e.index > 0 && !e.pose.carry && A && (y.length = 0), y.push("deplace"));
	}
	return {
		at: D.at,
		ry: D.ry,
		carry: D.carry,
		valid: M.length === 0,
		hits: M,
		snaps: y
	};
}
function Ya(e, t, n, r) {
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
	let o = t.carry ? n.find((e) => e.name === t.carry.support) : void 0, s, c = o ? Dn(o.model, "top") : null;
	if (t.carry && o && c && a) {
		let e = o.scale[0] || 1, n = Tn(a.model) ?? En, [l, u, d] = t.carry.local, f = c.from === "coin" ? c.x0 : c.from === "centre" ? (c.x0 + c.x1) / 2 : 0, p;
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
function Xa(e, t, n) {
	let r = Math.max(-e.L / 2, Math.min(e.L / 2, (t - e.m[0]) * e.l[0] + (n - e.m[1]) * e.l[1]));
	return Math.hypot(t - (e.m[0] + e.l[0] * r), n - (e.m[1] + e.l[1] * r));
}
function Za(e, t, n, r, i, a = .05) {
	let o = Object.prototype.hasOwnProperty.call(e.openings, t) ? e.openings[t] : null;
	if (!o || o.index < 0 || !e.edges.length) return null;
	let s = i === void 0 ? e.edges.reduce((e, t) => Xa(t, n, r) < Xa(e, n, r) ? t : e) : e.edges.find((e) => e.bord === i);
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
function Qa(e, t, n) {
	let r = null;
	for (let i of e) {
		let e = n[0] * i.n[0] + n[2] * i.n[1];
		if (e >= -1e-6) continue;
		let a = i.m[0] + i.n[0] * i.inset, o = i.m[1] + i.n[1] * i.inset, s = ((a - t[0]) * i.n[0] + (o - t[2]) * i.n[1]) / e;
		if (s <= 0 || r && s >= r.t) continue;
		let c = t[0] + n[0] * s, l = t[1] + n[1] * s, u = t[2] + n[2] * s;
		Math.abs((c - a) * i.l[0] + (u - o) * i.l[1]) > i.L / 2 || l < -.05 || l > i.height + .05 || (r = {
			x: c,
			z: u,
			bord: i.bord,
			t: s
		});
	}
	return r && {
		x: r.x,
		z: r.z,
		bord: r.bord
	};
}
// src/shared/monde/driver.ts
var $a = class {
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
				}), o.tween = null, o.liftY = 0, o.transformDirty = !0), JSON.stringify(e.roles) !== JSON.stringify(i.roles) && (o.roles = { ...i.roles }, o.rolesRev++), e.hidden !== i.hidden && (o.visible = !i.hidden), e.clip !== i.clip && un(o.clip, t, i.clip || a.clip), o.model = a, o.placement = i, o.poseDirty = !0, o.offs.length !== a.parts.length * 7 && (o.offs = new Float32Array(a.parts.length * 7)), r.set(i.name, o);
				continue;
			}
			let s = i.scale;
			r.set(i.name, {
				name: i.name,
				model: a,
				placement: i,
				clip: ln(i.clip || a.clip, t),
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
		}), n = (t) => Object.prototype.hasOwnProperty.call(e.prefabs, t) ? e.prefabs[t] : null, r = Lr(t, e.models, {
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
		if (r !== !0 && r !== "glisser" && r !== "bloquer" || !Q(n.x) && !Q(n.z)) return null;
		let i = this.instances.get(e);
		if (!i) return null;
		let a = r === "bloquer" ? "bloquer" : "glisser", o = Ha(this.bodies(), e, Q(n.x) ? n.x : i.t.x, Q(n.z) ? n.z : i.t.z, a);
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
		let a = this.instances.get(e), o = Za(this.monde, e, t, n, r, i);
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
		let c = Ja(this.bodies(), e, t, n, {
			contour: this.monde.contour,
			...o
		});
		if (!c) return null;
		s.placed = c, s.driven = !0;
		let l = c.carry ? this.instances.get(c.carry.support) : void 0;
		if (c.carry && l) {
			let e = l.t.sx || 1, [t, n] = jn(s.t.x - l.t.x, s.t.z - l.t.z, -l.t.ry), o = [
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
		let u = Dn(l.model, c || "top");
		if (!u) return !1;
		let d = Tn(e.model) ?? En, f = l.t.sx || 1, p = Array.isArray(n) ? n : [], m = On(u, d, [
			e.t.sx,
			e.t.sy,
			e.t.sz
		], f, [Q(p[0]) ? p[0] : 0, Q(p[p.length > 2 ? 2 : 1]) ? p[p.length > 2 ? 2 : 1] : 0], 0, e.t.ry - l.t.ry).local, [h, g] = jn(e.t.x - l.t.x, e.t.z - l.t.z, -l.t.ry), _ = [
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
		let o = Fa(t), s = {
			pose: !1,
			roles: !1,
			transform: !1
		};
		if (!o) return s;
		let c = o.clipT === null ? null : Q(o.clipT) ? Math.max(0, Math.min(1, o.clipT)) : void 0;
		if (un(a.clip, n, typeof o.clip == "string" ? o.clip : void 0, Q(o.clipSpeed) ? o.clipSpeed : void 0, c) && (a.poseDirty = !0, s.pose = !0), o.roles && typeof o.roles == "object") {
			let e = !1;
			for (let [t, n] of Object.entries(o.roles)) ea(n) && Object.prototype.hasOwnProperty.call(a.model.roles, t) && a.roles[t] !== n && (a.roles[t] = n, e = !0);
			e && (a.rolesRev++, s.roles = !0);
		}
		let l = t?.move;
		if (Array.isArray(l) && Q(l[0]) && Q(l[l.length > 2 ? 2 : 1])) {
			let t = r && Q(o.ease?.ms) ? Math.max(0, o.ease.ms) : 0;
			return this.arrangeTo(e, l[0], l[l.length > 2 ? 2 : 1], n, t, o.ease?.curve ?? "inOut", Q(o.ry) ? { ry: o.ry } : {}) && (s.transform = !0), s;
		}
		let u = t?.on;
		if (typeof u == "string" && u) {
			let e = r && Q(o.ease?.ms) ? Math.max(0, o.ease.ms) : 0;
			this.attach(a, u, t.at, n, e, o.ease?.curve ?? "inOut", Q(o.lift) ? o.lift : 0) && (s.transform = !0);
		} else (Q(o.x) || Q(o.y) || Q(o.z)) && (a.driven = !1);
		if (typeof u != "string" && a.carry && (u === null || Q(o.x) || Q(o.y) || Q(o.z)) && (a.carry = null, this.chain()), a.carry && Q(o.ry)) {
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
		]) Q(o[e]) && (d[e] = o[e]);
		Q(o.scale) ? d.sx = d.sy = d.sz = o.scale : Array.isArray(o.scale) && o.scale.every(Q) && ([d.sx, d.sy, d.sz] = o.scale), typeof o.visible == "boolean" && o.visible !== a.visible && (a.visible = o.visible, s.transform = !0), a.carry && (delete d.x, delete d.y, delete d.z, delete d.ry);
		let f = Object.keys(d);
		if (f.length) {
			let e = Q(o.ease?.ms) ? Math.max(0, o.ease.ms) : 0;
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
					lift: Q(o.lift) ? o.lift : 0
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
				let i = Math.min(1, (e - r.start) / r.ms), a = Pa(r.curve, i);
				for (let e of r.keys) n.t[e] = r.from[e] + (r.to[e] - r.from[e]) * a;
				n.liftY = r.lift ? r.lift * 4 * i * (1 - i) : 0, n.transformDirty = !0, i >= 1 ? (n.tween = null, n.liftY = 0) : t = !0;
			}
			(n.poseDirty || n.active) && (n.active = mn(n.model, n.clip, e, n.offs), n.poseDirty = !1, n.poseChanged = !0, n.active && (t = !0));
		}
		for (let n of this.carried) {
			let r = n.carry, i = r ? this.instances.get(r.support) : void 0;
			if (!r || !i) continue;
			let a = 0;
			if (r.move) {
				let i = Math.min(1, (e - r.move.start) / r.move.ms), o = Pa(r.move.curve, i);
				for (let e = 0; e < 3; e++) r.local[e] = r.move.from[e] + (r.move.to[e] - r.move.from[e]) * o;
				a = r.move.lift ? r.move.lift * 4 * i * (1 - i) : 0, i >= 1 ? r.move = null : t = !0, n.transformDirty = !0;
			}
			if (!i.transformDirty && !n.transformDirty) continue;
			let o = i.t.sx || 1, [s, c] = jn(r.local[0] * o, r.local[2] * o, i.t.ry);
			n.t.x = i.t.x + s, n.t.y = i.t.y + i.liftY + r.local[1] * o, n.t.z = i.t.z + c, n.t.ry = i.t.ry + r.yaw, n.liftY = a, n.transformDirty = !0;
		}
		return t;
	}
}, $ = (e) => !!e && typeof e == "object" && !Array.isArray(e), eo = [
	"stack",
	"grid",
	"scatter",
	"copies"
];
function to(e, t, n) {
	let r = e.findIndex((e) => $(e) && e.name === t);
	if (r >= 0) return r;
	if (typeof n == "number" && Number.isInteger(n) && n >= 0 && n < e.length) {
		let t = e[n];
		if ($(t) && !t.name) return n;
	}
	return -1;
}
function no(e, t) {
	if ($(e) && $(t) && $(t.ouverture)) return ro(e, t.ouverture);
	if (!$(e) || !$(t) || !Array.isArray(e.place)) return e;
	let n = typeof t.objectId == "string" ? t.objectId : "", r = t.place;
	if (!n || !$(r)) return e;
	let i = to(e.place, n, t.src);
	if (i < 0) return e;
	let a = e.place[i];
	if (eo.some((e) => a[e] !== void 0)) return e;
	let o = { ...a };
	o.name ||= n;
	for (let e of [
		"on",
		"against",
		"at",
		"rot"
	]) e in r && (r[e] === null ? delete o[e] : o[e] = r[e]);
	let s = e.place.slice();
	return s[i] = o, {
		...e,
		place: s
	};
}
function ro(e, t) {
	let n = e.ouvertures, r = t.index;
	if (!Array.isArray(n) || typeof r != "number" || !Number.isInteger(r) || r < 0 || r >= n.length || !$(n[r]) || typeof t.bord != "number" || typeof t.at != "number" || !Number.isFinite(t.at)) return e;
	let i = n.slice();
	return i[r] = {
		...n[r],
		bord: t.bord,
		at: t.at
	}, {
		...e,
		ouvertures: i
	};
}
function io(e, t) {
	if (!$(e) || !Array.isArray(e.ouvertures)) return -1;
	let n = {};
	return e.ouvertures.findIndex((e) => {
		if (!$(e)) return !1;
		let r = typeof e.model == "string" ? e.model : typeof e.type == "string" ? e.type : "", i = n[r] = (n[r] ?? -1) + 1;
		return (typeof e.name == "string" && e.name ? e.name : `${r}${i}`) === t;
	});
}
function ao(e, t, n) {
	let r = io(e, t);
	if (r < 0) return e;
	let i = e.ouvertures, a = i[r], o = { ...$(a.params) ? a.params : {} };
	for (let [e, t] of Object.entries(n)) e !== "largeur" && e !== "hauteur" && (t === null ? delete o[e] : (typeof t == "number" || typeof t == "string" || typeof t == "boolean") && (o[e] = t));
	let s = i.slice();
	return s[r] = {
		...a,
		params: o
	}, {
		...e,
		ouvertures: s
	};
}
function oo(e) {
	return (typeof e.on == "string" && e.on !== "sol" ? e.on : typeof e.against == "string" ? e.against : "").split("@")[0];
}
function so(e, t, n) {
	if (!$(e) || !Array.isArray(e.place) || typeof t != "string" || !t) return e;
	let r = to(e.place, t, n);
	if (r < 0) return e;
	let i = /* @__PURE__ */ new Set([r]), a = /* @__PURE__ */ new Set([t]);
	for (let t = !0, n = 0; t && n < 8; n++) t = !1, e.place.forEach((e, n) => {
		!i.has(n) && $(e) && a.has(oo(e)) && (i.add(n), typeof e.name == "string" && e.name && a.add(e.name), t = !0);
	});
	return {
		...e,
		place: e.place.filter((e, t) => !i.has(t))
	};
}
function co(e, t) {
	let n = /* @__PURE__ */ new Set();
	if ($(e) && Array.isArray(e.place)) for (let t of e.place) $(t) && typeof t.name == "string" && n.add(t.name);
	let r = t.replace(/[^\w-]/g, "") || "objet", i = 1;
	for (; n.has(`${r}${i}`);) i++;
	return `${r}${i}`;
}
function lo(e, t, n, r) {
	if (!$(e) || typeof t != "string" || !t || !$(n)) return e;
	let i = Array.isArray(e.place) ? to(e.place, t, r) : -1;
	if (i < 0) return ao(e, t, n);
	if (!Array.isArray(e.place)) return e;
	let a = e.place[i], o = {
		...a,
		params: { ...$(a.params) ? a.params : {} }
	};
	!o.name && !eo.some((e) => a[e] !== void 0) && (o.name = t);
	let s = o.params;
	for (let [e, t] of Object.entries(n)) t === null ? delete s[e] : (typeof t == "number" || typeof t == "string" || typeof t == "boolean") && (s[e] = t);
	let c = e.place.slice();
	return c[i] = o, {
		...e,
		place: c
	};
}
export { E as $, jr as A, nt as B, Ci as C, zr as D, Br as E, sn as F, Be as G, Ue as H, ht as I, x as J, ze as K, _t as L, kn as M, Sn as N, Fr as O, jn as P, D as Q, vt as R, Ei as S, oi as T, We as U, Re as V, He as W, O as X, k as Y, A as Z, Vi as _, $a as a, n as at, xi as b, Ba as c, Fa as d, v as et, Ki as f, la as g, ja as h, so as i, r as it, Pr as j, Or as k, Pa as l, Aa as m, lo as n, i as nt, Qa as o, Ma as p, Ne as q, no as r, t as rt, Ya as s, co as t, p as tt, Q as u, zi as v, ti as w, Si as x, Ri as y, Ze as z };
