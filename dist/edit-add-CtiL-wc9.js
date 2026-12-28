import { A as e, C as t, D as n, E as r, F as i, I as a, L as o, M as s, N as c, O as l, P as u, R as d, T as f, bt as p, c as m, j as h, k as g, lt as _, o as v, u as y, ut as b, vt as x, w as S } from "./free-place-B3WfpEOf.js";
// src/shared/nodes.ts
function C(e, t) {
	return e === "in" ? t * t : e === "out" ? 1 - (1 - t) * (1 - t) : e === "inOut" ? t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t) : t;
}
function w(e) {
	return typeof e == "number" && Number.isFinite(e);
}
function T(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : null;
}
// src/shared/monde/walk.ts
var E = .1, D = 80, O = (e) => e.base.startsWith("espace:zone_") || e.base === "espace:plafond";
function k(e, t, n) {
	let r = g(e.model, [
		t,
		e.at[1],
		n
	], e.rot, e.scale);
	return r.length ? r : [A(e, t, n)];
}
function A(t, n, r) {
	let i = h(t.model) ?? e, a = _();
	b(a, n, t.at[1], r, t.rot[0], t.rot[1], t.rot[2], t.scale[0], t.scale[1], t.scale[2]);
	let o = [
		0,
		1,
		2
	].map((e) => (i.min[e] + i.max[e]) / 2), s = [
		0,
		1,
		2
	].map((e) => (i.max[e] - i.min[e]) / 2 * Math.abs(t.scale[e])), c = [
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
	}), l = [
		0,
		1,
		2
	].map((e) => a[12 + e] + a[e] * o[0] + a[4 + e] * o[1] + a[8 + e] * o[2]);
	return {
		c: [
			l[0],
			l[1],
			l[2]
		],
		ax: c,
		h: [
			s[0],
			s[1],
			s[2]
		]
	};
}
function j(e, r, i, a, o = "glisser") {
	let s = e.find((e) => e.name === r);
	if (!s) return null;
	let c = /* @__PURE__ */ new Set([r]);
	for (let t = 0; t < 4; t++) for (let t of e) c.has(t.support) && c.add(t.name);
	for (let t = s.support, n = 0; t && n < 8; n++) c.add(t), t = e.find((e) => e.name === t)?.support ?? "";
	let u = k(s, s.at[0], s.at[2]), d = (e) => {
		let t = h(e.model);
		return !!t && (t.max[1] - t.min[1]) * Math.abs(e.scale[1]) < .03;
	}, f = e.filter((e) => !(e.name && c.has(e.name)) && e !== s && !O(e) && e.famille !== "ouverture" && !d(e)).map((e) => {
		let t = g(e.model, e.at, e.rot, e.scale);
		return {
			b: e,
			boxes: t,
			...n(t)
		};
	}).filter((e) => e.boxes.length).filter((e) => !u.some((n) => e.boxes.some((r) => l(n, r) > (s.soft || e.b.soft ? S : t)))), p = /* @__PURE__ */ new Set(), m = (e, r) => {
		let i = k(s, e, r), { lo: a, hi: o } = n(i), c = !1;
		for (let e of f) {
			if (a[0] > e.hi[0] || e.lo[0] > o[0] || a[1] > e.hi[1] || e.lo[1] > o[1] || a[2] > e.hi[2] || e.lo[2] > o[2]) continue;
			let n = s.soft || e.b.soft ? S : t;
			i.some((t) => e.boxes.some((e) => l(t, e) > n)) && (p.add(e.b.name || e.b.base), c = !0);
		}
		return c;
	}, _ = s.at[0], v = s.at[2], y = Math.hypot(i - _, a - v), b = Math.min(D, Math.max(1, Math.ceil(y / E))), x = (i - _) / b, C = (a - v) / b, w = !1;
	for (let e = 0; e < b; e++) {
		if (!m(_ + x, v + C)) {
			_ += x, v += C;
			continue;
		}
		if (o === "bloquer") {
			w = !0;
			break;
		}
		let e = Math.abs(x) >= Math.abs(C) ? [[x, 0], [0, C]] : [[0, C], [x, 0]], t = !1;
		for (let [n, r] of e) if ((n || r) && !m(_ + n, v + r)) {
			_ += n, v += r, t = !0;
			break;
		}
		if (!t) {
			w = !0;
			break;
		}
	}
	let T = (e) => Math.round(e * 1e4) / 1e4;
	return {
		x: T(_),
		z: T(v),
		hits: [...p],
		blocked: w || Math.hypot(i - _, a - v) > .001
	};
}
// src/shared/monde/arrange.ts
var M = (e) => {
	let t = h(e.model);
	return !!t && (t.max[1] - t.min[1]) * Math.abs(e.scale[1]) < .03;
}, N = (e) => e.base.startsWith("espace:zone_"), P = (e) => e.base === "espace:plafond";
function F(e, t, n, r) {
	let i = e.length, a = [r.lo[0] - t, r.hi[0] - t], o = [r.lo[2] - n, r.hi[2] - n], c = Math.hypot(Math.max(-a[0], a[1]), Math.max(-o[0], o[1])), l = (e, t, n, r) => {
		let i = t[0] - e[0], a = t[1] - e[1], o = Math.max(0, Math.min(1, ((n - e[0]) * i + (r - e[1]) * a) / (i * i + a * a || 1)));
		return [e[0] + i * o, e[1] + a * o];
	};
	if (!s(t, n, e)) {
		let r = [t, n], a = Infinity;
		for (let o = 0; o < i; o++) {
			let s = l(e[o], e[(o + 1) % i], t, n), c = Math.hypot(s[0] - t, s[1] - n);
			c < a && ([a, r] = [c, s]);
		}
		[t, n] = r;
	}
	for (let r = 0; r < 3; r++) for (let r = 0; r < i; r++) {
		let u = e[r], d = e[(r + 1) % i], f = Math.hypot(d[0] - u[0], d[1] - u[1]);
		if (f < 1e-9) continue;
		let p = l(u, d, t, n);
		if (Math.hypot(p[0] - t, p[1] - n) > c + .01) continue;
		let m = -(d[1] - u[1]) / f, h = (d[0] - u[0]) / f, g = (u[0] + d[0]) / 2, _ = (u[1] + d[1]) / 2;
		s(g + m * .001, _ + h * .001, e) || ([m, h] = [-m, -h]);
		let v = 0;
		for (let e of a) for (let t of o) v = Math.max(v, -(e * m + t * h));
		let y = (t - u[0]) * m + (n - u[1]) * h;
		y < v - 1e-9 && (t += m * (v - y), n += h * (v - y));
	}
	return [t, n];
}
function I(r, a, o, d, p = {}) {
	let m = r.find((e) => e.name === a);
	if (!m) return null;
	let _ = p.grid ?? .05, y = p.wall ?? .3, b = p.align ?? .08, x = isFinite(p.ry ?? NaN) ? p.ry : m.rot[1], C = h(m.model) ?? e, w = m.scale, T = /* @__PURE__ */ new Set([a]);
	for (let e = 0; e < 4; e++) for (let e of r) T.has(e.support) && T.add(e.name);
	let E = r.filter((e) => !T.has(e.name)), D = E.map((e) => ({
		b: e,
		s: u(e.model, "top")
	})).filter((e) => !!e.s), O = D.filter((e) => e.s.face === "+z"), k = D.find((e) => e.s.face === "-y" || P(e.b)), A = E.filter((e) => !N(e) && !P(e) && !M(e)).map((e) => {
		let t = g(e.model, e.at, e.rot, e.scale);
		return {
			b: e,
			boxes: t,
			...n(t)
		};
	}).filter((e) => e.boxes.length), j = E.filter((e) => e.famille === "ouverture").map((e) => ({
		b: e,
		box: f(e.model, e.at, e.rot, e.scale)
	})).filter((e) => !!e.box), I = [], L = (e) => _ > 0 ? Math.round(e / _) * _ : e, R = (e, t, n) => {
		let r = e.b.scale[0] || 1, [a, o] = i(t - e.b.at[0], n - e.b.at[2], -e.b.rot[1]);
		return [a / r, o / r];
	}, z = (e, t, n, r) => {
		let a = e.b.scale[0] || 1, o = c(e.s, C, w, a, [t, n], 0, r), [s, l] = i(o.local[0] * a, o.local[2] * a, e.b.rot[1]);
		return {
			at: [
				e.b.at[0] + s,
				e.b.at[1] + o.local[1] * a,
				e.b.at[2] + l
			],
			ry: e.b.rot[1] + r,
			carry: {
				support: e.b.name,
				surface: "top",
				local: o.local,
				yaw: r
			}
		};
	}, B = (e, t, n) => {
		let r = e.from === "coin" ? e.x0 : e.from === "centre" ? (e.x0 + e.x1) / 2 : 0, i = e.face === "+z" ? e.from === "coin" ? e.y0 : e.from === "centre" ? (e.y0 + e.y) / 2 : 0 : e.from === "coin" ? e.z0 : e.from === "centre" ? (e.z0 + e.z1) / 2 : 0;
		return [t - r, n - i];
	}, V = (e, t) => {
		let n = null;
		for (let r of O) {
			let [i, a] = R(r, e, t), o = r.b.scale[0] || 1, s = Math.max(0, r.s.x0 - i, i - r.s.x1), c = Math.hypot(s, a - r.s.z) * o;
			a >= r.s.z - .5 && (!n || c < n.d) && (n = {
				f: r,
				lx: i,
				lz: a,
				d: c
			});
		}
		return n;
	}, H = C.min[2] * w[2] > -.02 && C.max[2] * w[2] > .05, U = (C.max[2] - Math.min(0, C.min[2])) * Math.abs(w[2]), W, G, K = [], q = !1, J = V(o, d);
	if (m.pose === "mur" && J) {
		let e = J.f.b.scale[0] || 1, t = (m.at[1] + C.min[1] * w[1] - J.f.b.at[1]) / e, n = (e) => z(J.f, ...B(J.f.s, L(e), Math.max(J.f.s.y0, t)), 0);
		W = n(J.lx), I.push("mur"), G = (t, r) => r === 0 || r === 8 ? n(J.lx + (r === 0 ? t : -t) / e) : null;
		let r = O.filter((e) => e !== J.f).map((e) => {
			let [t, n] = R(e, o, d), r = e.b.scale[0] || 1;
			return {
				f: e,
				lx: Math.min(Math.max(t, e.s.x0), e.s.x1),
				d: Math.hypot(Math.max(0, e.s.x0 - t, t - e.s.x1), n - e.s.z) * r
			};
		}).sort((e, t) => e.d - t.d);
		for (let e of r) {
			let t = e.f.b.scale[0] || 1, n = (m.at[1] + C.min[1] * w[1] - e.f.b.at[1]) / t, r = (t) => z(e.f, ...B(e.f.s, L(t), Math.max(e.f.s.y0, n)), 0);
			K.push((n, i) => i === 0 || i === 8 ? r(e.lx + (i === 0 ? n : -n) / t) : null);
		}
	} else if (m.pose === "plafond" && k) {
		let e = (e, t) => z(k, ...B(k.s, ...R(k, L(e), L(t))), x - k.b.rot[1]);
		W = e(o, d), G = (t, n) => e(o + Math.cos(n * Math.PI / 8) * t, d + Math.sin(n * Math.PI / 8) * t);
	} else {
		let e = null;
		if (m.pose === "dessus") for (let t of D) {
			if (t.s.face !== "top" || N(t.b) || M(t.b)) continue;
			let [n, r] = R(t, o, d);
			n < t.s.x0 || n > t.s.x1 || r < t.s.z0 || r > t.s.z1 || (!e || t.b.at[1] + t.s.y * (t.b.scale[0] || 1) > e.f.b.at[1] + e.f.s.y * (e.f.b.scale[0] || 1)) && (e = {
				f: t,
				lx: n,
				lz: r
			});
		}
		if (e) {
			let t = e, n = (e, n) => z(t.f, ...B(t.f.s, e, n), x - t.f.b.rot[1]);
			W = n(t.lx, t.lz), G = (e, r) => n(t.lx + Math.cos(r * Math.PI / 8) * e, t.lz + Math.sin(r * Math.PI / 8) * e);
		} else {
			let e = -C.min[1] * w[1], t = x, r = o, a = d, s = null, c = p.ry === void 0 || !J || Math.abs(Math.atan2(Math.sin(x - J.f.b.rot[1]), Math.cos(x - J.f.b.rot[1]))) < Math.PI / 4;
			H && J && c && J.lz * (J.f.b.scale[0] || 1) < y + U && (s = {
				f: J.f,
				lx: J.lx
			}, I.push("mur"));
			let l = (t, n, r) => ({
				at: [
					t,
					e,
					n
				],
				ry: r,
				carry: null
			}), f = (t) => {
				let n = z(s.f, ...B(s.f.s, t, s.f.s.y0), 0);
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
			s ? (W = f(L(s.lx)), t = W.ry) : W = l(r, a, t);
			let h = n(g(m.model, W.at, [
				m.rot[0],
				W.ry,
				m.rot[2]
			], w)), v = [0, 0];
			for (let e of [0, 2]) {
				let t = Infinity;
				for (let n of A) {
					if (n.b.famille === "ouverture" || n.lo[1] > .3 || u(n.b.model, "top")?.face === "+z") continue;
					let r = e === 0 ? 2 : 0;
					if (h.lo[r] > n.hi[r] + 1.5 || n.lo[r] > h.hi[r] + 1.5) continue;
					let i = [
						h.lo[e],
						(h.lo[e] + h.hi[e]) / 2,
						h.hi[e]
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
						Math.abs(r) <= b && Math.abs(r) < Math.abs(t) && (t = r);
					}
				}
				t !== Infinity && (v[e === 0 ? 0 : 1] = t, I.push(e === 0 ? "aligne-x" : "aligne-z"));
			}
			if (s) {
				let [t, n] = i(1, 0, s.f.b.rot[1]), r = v[0] * t + v[1] * n, a = r ? s.lx + r / (s.f.b.scale[0] || 1) : L(s.lx);
				W = f(a);
				let o = s;
				G = (e, t) => t === 0 || t === 8 ? f(a + (t === 0 ? e : -e) / (o.f.b.scale[0] || 1)) : null;
				let [c, , l] = W.at, u = W.ry;
				q = !0, K.push((t, n) => ({
					at: [
						c + Math.cos(n * Math.PI / 8) * t,
						e,
						l + Math.sin(n * Math.PI / 8) * t
					],
					ry: u,
					carry: null
				}));
			} else {
				if (r = v[0] ? r + v[0] : L(r), a = v[1] ? a + v[1] : L(a), _ > 0 && !v[0] && !v[1] && I.push("grille"), p.contour && p.contour.length >= 3) {
					let [i, o] = F(p.contour, r, a, n(g(m.model, [
						r,
						e,
						a
					], [
						m.rot[0],
						t,
						m.rot[2]
					], w)));
					(i !== r || o !== a) && I.push("dedans"), r = i, a = o;
				}
				W = l(r, a, t), G = (e, n) => l(r + Math.cos(n * Math.PI / 8) * e, a + Math.sin(n * Math.PI / 8) * e, t);
			}
		}
	}
	let Y = (e) => {
		let r = g(m.model, e.at, [
			m.rot[0],
			e.ry,
			m.rot[2]
		], w);
		if (!r.length) return [];
		let { lo: i, hi: a } = n(r), o = [];
		for (let e of A) {
			if (e.b.famille === "ouverture" || i[0] > e.hi[0] || e.lo[0] > a[0] || i[1] > e.hi[1] || e.lo[1] > a[1] || i[2] > e.hi[2] || e.lo[2] > a[2]) continue;
			let n = m.soft || e.b.soft ? S : t;
			r.some((t) => e.boxes.some((e) => l(t, e) > n)) && o.push(e.b.name || e.b.base);
		}
		if (m.famille !== "rideau") for (let e of j) r.some((t) => l(t, e.box) > (m.soft ? .1 : .012)) && o.push(e.b.name || e.b.base);
		if (p.contour && p.contour.length >= 3) {
			let e = (i[0] + a[0]) / 2, t = (i[2] + a[2]) / 2, n = m.soft ? S + .03 : .03;
			r.some((r) => [-1, 1].some((i) => [-1, 1].some((a) => {
				let o = r.c[0] + i * r.ax[0][0] * r.h[0] + a * r.ax[2][0] * r.h[2], c = r.c[2] + i * r.ax[0][2] * r.h[0] + a * r.ax[2][2] * r.h[2], l = e - o, u = t - c, d = Math.hypot(l, u) || 1;
				return !s(o + l / d * Math.min(d, n), c + u / d * Math.min(d, n), p.contour);
			}))) && o.push("espace");
		}
		return o;
	}, X = Y(W);
	if (X.length && p.resolve !== !1) {
		let e = v([G, ...K], (e) => !Y(e).length, {
			step: .05,
			max: 1.5,
			dirs: 16
		});
		e && (W = e.pose, X = [], e.index > 0 && !e.pose.carry && q && (I.length = 0), I.push("deplace"));
	}
	return {
		at: W.at,
		ry: W.ry,
		carry: W.carry,
		valid: X.length === 0,
		hits: X,
		snaps: I
	};
}
function L(t, n, r, i) {
	let a = (e) => Math.round(e * 1e4) / 1e4, o = r.find((e) => e.name === t);
	if (n.ouverture) return {
		objectId: t,
		x: a(n.at[0]),
		y: a(n.at[1]),
		z: a(n.at[2]),
		ry: a(n.ry),
		valid: n.valid,
		hits: n.hits,
		snaps: n.snaps,
		place: {},
		src: o?.src ?? -1,
		ouverture: { ...n.ouverture }
	};
	let s = n.carry ? r.find((e) => e.name === n.carry.support) : void 0, c, l = s ? u(s.model, "top") : null;
	if (n.carry && s && l && o) {
		let t = s.scale[0] || 1, r = h(o.model) ?? e, [u, d, f] = n.carry.local, p = l.from === "coin" ? l.x0 : l.from === "centre" ? (l.x0 + l.x1) / 2 : 0, m;
		m = l.face === "+z" ? d + r.min[1] * o.scale[1] / t - (l.from === "coin" ? l.y0 : l.from === "centre" ? (l.y0 + l.y) / 2 : 0) : f - (l.from === "coin" ? l.z0 : l.from === "centre" ? (l.z0 + l.z1) / 2 : 0);
		let g = n.carry.yaw * 180 / Math.PI;
		c = {
			on: s.name,
			against: null,
			at: [a((u - p) * t / i), a(m * t / i)],
			rot: [
				0,
				a(g),
				0
			]
		};
	} else c = {
		on: null,
		against: null,
		at: [
			a(n.at[0] / i),
			a(n.at[1] / i),
			a(n.at[2] / i)
		],
		rot: [
			0,
			a(n.ry * 180 / Math.PI),
			0
		]
	};
	return {
		objectId: t,
		x: a(n.at[0]),
		y: a(n.at[1]),
		z: a(n.at[2]),
		ry: a(n.ry),
		valid: n.valid,
		hits: n.hits,
		snaps: n.snaps,
		place: c,
		src: o?.src ?? -1
	};
}
// src/shared/monde/opening.ts
function R(e, t, n) {
	let r = Math.max(-e.L / 2, Math.min(e.L / 2, (t - e.m[0]) * e.l[0] + (n - e.m[1]) * e.l[1]));
	return Math.hypot(t - (e.m[0] + e.l[0] * r), n - (e.m[1] + e.l[1] * r));
}
function z(e, t, n, r, i, a = .05) {
	let o = Object.prototype.hasOwnProperty.call(e.openings, t) ? e.openings[t] : null;
	if (!o || o.index < 0 || !e.edges.length) return null;
	let s = i === void 0 ? e.edges.reduce((e, t) => R(t, n, r) < R(e, n, r) ? t : e) : e.edges.find((e) => e.bord === i);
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
var B = class {
	constructor() {
		this.monde = null, this.instances = /* @__PURE__ */ new Map(), this.carried = [];
	}
	setMonde(e, t) {
		let n = this.instances, r = /* @__PURE__ */ new Map();
		for (let i of e.place) {
			if (!i.name) continue;
			let o = e.models.get(i.model);
			if (!o) continue;
			let s = n.get(i.name);
			if (s && s.model.name === o.name && s.model.parts.length === o.parts.length) {
				let e = s.placement;
				JSON.stringify(e.on ?? null) !== JSON.stringify(i.on ?? null) && (s.carry = i.on ? {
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
				]) && (Object.assign(s.t, {
					x: i.at[0],
					y: i.at[1],
					z: i.at[2],
					rx: i.rot[0],
					ry: i.rot[1],
					rz: i.rot[2],
					sx: i.scale[0],
					sy: i.scale[1],
					sz: i.scale[2]
				}), s.tween = null, s.liftY = 0, s.transformDirty = !0), JSON.stringify(e.roles) !== JSON.stringify(i.roles) && (s.roles = { ...i.roles }, s.rolesRev++), e.hidden !== i.hidden && (s.visible = !i.hidden), e.clip !== i.clip && d(s.clip, t, i.clip || o.clip), s.model = o, s.placement = i, s.poseDirty = !0, s.offs.length !== o.parts.length * 7 && (s.offs = new Float32Array(o.parts.length * 7)), r.set(i.name, s);
				continue;
			}
			let c = i.scale;
			r.set(i.name, {
				name: i.name,
				model: o,
				placement: i,
				clip: a(i.clip || o.clip, t),
				roles: { ...i.roles },
				rolesRev: 0,
				offs: new Float32Array(o.parts.length * 7),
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
					sx: c[0],
					sy: c[1],
					sz: c[2],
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
		}), n = (t) => Object.prototype.hasOwnProperty.call(e.prefabs, t) ? e.prefabs[t] : null, i = r(t, e.models, {
			contour: e.contour,
			familleOf: (e) => n(e)?.famille ?? "",
			softOf: (e) => n(e)?.souple === !0
		});
		return {
			conflicts: [...e.conflicts.filter((e) => e.type === "hors-appui" && !this.instances.get(e.a)?.placed), ...i.conflicts],
			marks: e.collide === "montrer" ? i.marks : []
		};
	}
	guard(e, t) {
		if (!t || typeof t != "object" || Array.isArray(t)) return null;
		let n = t, r = n.collide;
		if (r !== !0 && r !== "glisser" && r !== "bloquer" || !w(n.x) && !w(n.z)) return null;
		let i = this.instances.get(e);
		if (!i) return null;
		let a = r === "bloquer" ? "bloquer" : "glisser", o = j(this.bodies(), e, w(n.x) ? n.x : i.t.x, w(n.z) ? n.z : i.t.z, a);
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
		let a = this.instances.get(e), o = z(this.monde, e, t, n, r, i);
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
	arrangeTo(e, t, n, r, a = 0, o = "inOut", s = {}) {
		let c = this.instances.get(e);
		if (!c || !this.monde || !this.movable(e)) return null;
		if (this.isOpening(e)) return this.slideOpeningTo(e, t, n, s.bord, s.grid);
		let l = I(this.bodies(), e, t, n, {
			contour: this.monde.contour,
			...s
		});
		if (!l) return null;
		c.placed = l, c.driven = !0;
		let u = l.carry ? this.instances.get(l.carry.support) : void 0;
		if (l.carry && u) {
			let e = u.t.sx || 1, [t, n] = i(c.t.x - u.t.x, c.t.z - u.t.z, -u.t.ry), s = [
				t / e,
				(c.t.y - u.t.y) / e,
				n / e
			];
			c.carry = {
				...l.carry,
				local: a > 0 ? s : [...l.carry.local],
				depth: 0,
				move: a > 0 ? {
					start: r,
					ms: a,
					curve: o,
					from: s,
					to: [...l.carry.local],
					lift: 0
				} : null
			}, c.tween = null;
		} else {
			c.carry = null;
			let e = {
				x: l.at[0],
				y: l.at[1],
				z: l.at[2],
				ry: l.ry
			};
			a > 0 ? c.tween = {
				start: r,
				ms: a,
				curve: o,
				keys: [
					"x",
					"y",
					"z",
					"ry"
				],
				from: {
					x: c.t.x,
					y: c.t.y,
					z: c.t.z,
					ry: c.t.ry
				},
				to: e,
				lift: 0
			} : (Object.assign(c.t, e), c.tween = null);
		}
		return c.liftY = 0, c.transformDirty = !0, this.chain(), l;
	}
	attach(t, n, r, a, o, s, l) {
		let [d, f = "top"] = n.split("@"), p = this.instances.get(d);
		if (!p || p === t) return !1;
		let m = u(p.model, f || "top");
		if (!m) return !1;
		let g = h(t.model) ?? e, _ = p.t.sx || 1, v = Array.isArray(r) ? r : [], y = c(m, g, [
			t.t.sx,
			t.t.sy,
			t.t.sz
		], _, [w(v[0]) ? v[0] : 0, w(v[v.length > 2 ? 2 : 1]) ? v[v.length > 2 ? 2 : 1] : 0], 0, t.t.ry - p.t.ry).local, [b, x] = i(t.t.x - p.t.x, t.t.z - p.t.z, -p.t.ry), S = [
			b / _,
			(t.t.y - p.t.y) / _,
			x / _
		];
		return t.carry = {
			support: d,
			surface: f || "top",
			local: o > 0 ? S : y,
			yaw: t.t.ry - p.t.ry,
			depth: 0,
			move: o > 0 ? {
				start: a,
				ms: o,
				curve: s,
				from: S,
				to: y,
				lift: l
			} : null
		}, t.tween = null, t.liftY = 0, t.transformDirty = !0, this.chain(), !0;
	}
	apply(e, t, n, r, i) {
		let a = this.instances.get(e);
		if (!a) return null;
		let o = T(t), s = {
			pose: !1,
			roles: !1,
			transform: !1
		};
		if (!o) return s;
		let c = o.clipT === null ? null : w(o.clipT) ? Math.max(0, Math.min(1, o.clipT)) : void 0;
		if (d(a.clip, n, typeof o.clip == "string" ? o.clip : void 0, w(o.clipSpeed) ? o.clipSpeed : void 0, c) && (a.poseDirty = !0, s.pose = !0), o.roles && typeof o.roles == "object") {
			let e = !1;
			for (let [t, n] of Object.entries(o.roles)) m(n) && Object.prototype.hasOwnProperty.call(a.model.roles, t) && a.roles[t] !== n && (a.roles[t] = n, e = !0);
			e && (a.rolesRev++, s.roles = !0);
		}
		let l = t?.move;
		if (Array.isArray(l) && w(l[0]) && w(l[l.length > 2 ? 2 : 1])) {
			let t = r && w(o.ease?.ms) ? Math.max(0, o.ease.ms) : 0;
			return this.arrangeTo(e, l[0], l[l.length > 2 ? 2 : 1], n, t, o.ease?.curve ?? "inOut", w(o.ry) ? { ry: o.ry } : {}) && (s.transform = !0), s;
		}
		let u = t?.on;
		if (typeof u == "string" && u) {
			let e = r && w(o.ease?.ms) ? Math.max(0, o.ease.ms) : 0;
			this.attach(a, u, t.at, n, e, o.ease?.curve ?? "inOut", w(o.lift) ? o.lift : 0) && (s.transform = !0);
		} else (w(o.x) || w(o.y) || w(o.z)) && (a.driven = !1);
		if (typeof u != "string" && a.carry && (u === null || w(o.x) || w(o.y) || w(o.z)) && (a.carry = null, this.chain()), a.carry && w(o.ry)) {
			let e = this.instances.get(a.carry.support);
			a.carry.yaw = o.ry - (e ? e.t.ry : 0), a.transformDirty = !0, s.transform = !0;
		}
		if (!i) return s;
		let f = {};
		for (let e of [
			"x",
			"y",
			"z",
			"rx",
			"ry",
			"rz",
			"opacity"
		]) w(o[e]) && (f[e] = o[e]);
		w(o.scale) ? f.sx = f.sy = f.sz = o.scale : Array.isArray(o.scale) && o.scale.every(w) && ([f.sx, f.sy, f.sz] = o.scale), typeof o.visible == "boolean" && o.visible !== a.visible && (a.visible = o.visible, s.transform = !0), a.carry && (delete f.x, delete f.y, delete f.z, delete f.ry);
		let p = Object.keys(f);
		if (p.length) {
			let e = w(o.ease?.ms) ? Math.max(0, o.ease.ms) : 0;
			if (r && e > 0) {
				let t = {};
				for (let e of p) t[e] = a.t[e];
				a.tween = {
					start: n,
					ms: e,
					curve: o.ease?.curve ?? "linear",
					keys: p,
					from: t,
					to: f,
					lift: w(o.lift) ? o.lift : 0
				};
			} else {
				for (let e of p) a.t[e] = f[e];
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
				let i = Math.min(1, (e - r.start) / r.ms), a = C(r.curve, i);
				for (let e of r.keys) n.t[e] = r.from[e] + (r.to[e] - r.from[e]) * a;
				n.liftY = r.lift ? r.lift * 4 * i * (1 - i) : 0, n.transformDirty = !0, i >= 1 ? (n.tween = null, n.liftY = 0) : t = !0;
			}
			(n.poseDirty || n.active) && (n.active = o(n.model, n.clip, e, n.offs), n.poseDirty = !1, n.poseChanged = !0, n.active && (t = !0));
		}
		for (let n of this.carried) {
			let r = n.carry, a = r ? this.instances.get(r.support) : void 0;
			if (!r || !a) continue;
			let o = 0;
			if (r.move) {
				let i = Math.min(1, (e - r.move.start) / r.move.ms), a = C(r.move.curve, i);
				for (let e = 0; e < 3; e++) r.local[e] = r.move.from[e] + (r.move.to[e] - r.move.from[e]) * a;
				o = r.move.lift ? r.move.lift * 4 * i * (1 - i) : 0, i >= 1 ? r.move = null : t = !0, n.transformDirty = !0;
			}
			if (!a.transformDirty && !n.transformDirty) continue;
			let s = a.t.sx || 1, [c, l] = i(r.local[0] * s, r.local[2] * s, a.t.ry);
			n.t.x = a.t.x + c, n.t.y = a.t.y + a.liftY + r.local[1] * s, n.t.z = a.t.z + l, n.t.ry = a.t.ry + r.yaw, n.liftY = o, n.transformDirty = !0;
		}
		return t;
	}
}, V = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function H(e, t, n) {
	if (!V(e) || !V(t) || typeof t.model != "string" || !t.model) return e;
	let r = typeof t.name == "string" && t.name ? t.name : x(e, t.model), i = Array.isArray(e.place) ? e.place : [], a = {
		...t,
		name: r
	};
	delete a.on, delete a.against;
	let o = {
		...e,
		place: [...i, a]
	}, s = y(o), c = 0, l = 0;
	if (Array.isArray(n) && typeof n[0] == "number" && typeof n[n.length - 1] == "number") [c, l] = [n[0], n[n.length - 1]];
	else if (s.contour?.length) for (let [e, t] of s.contour) c += e / s.contour.length, l += t / s.contour.length;
	let u = new B();
	u.setMonde(s, 0), u.step(0);
	let d = String(t.model).split("~")[0], f = Object.prototype.hasOwnProperty.call(s.prefabs, d) ? s.prefabs[d] : null, m = u.instances.get(r), h = Array.isArray(t.at) && t.at.length >= 3;
	m && f?.pose === "mur" && !h && m.t.y < .05 && (f.famille === "decoration" ? m.t.y = U : f.famille === "luminaire" && (m.t.y = W));
	let g = u.arrangeTo(r, c, l, 0);
	return g ? p(o, L(r, g, u.bodies(), s.unit)) : o;
}
var U = 1.2, W = 1.7;
function G(e, t, n, r) {
	if (!V(e) || typeof t != "string" || !t) return e;
	let i = y(e), a = new B();
	a.setMonde(i, 0), a.step(0);
	let o = a.instances.has(t) ? t : [...a.instances.values()].find((e) => e.placement.src === r)?.name ?? "", s = o ? a.instances.get(o) : void 0;
	if (!s || !a.movable(o)) return e;
	let c = typeof n == "number" && isFinite(n) ? n : 90, l = a.arrangeTo(o, s.t.x, s.t.z, 0, 0, "inOut", { ry: s.t.ry + c * Math.PI / 180 });
	return l ? p(e, L(o, l, a.bodies(), i.unit)) : e;
}
export { H as mondeAdd, G as mondeTurn };
