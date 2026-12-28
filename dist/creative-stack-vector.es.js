import { LitElement as e } from "lit";
import { customElement as t, property as n } from "lit/decorators.js";
import { dp as r, set as i } from "@supersoniks/concorde/core/utils/PublisherProxy";
// \0rolldown/runtime.js
var a = Object.create, o = Object.defineProperty, s = Object.getOwnPropertyDescriptor, c = Object.getOwnPropertyNames, l = Object.getPrototypeOf, u = Object.prototype.hasOwnProperty, d = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), f = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (var i = c(t), a = 0, l = i.length, d; a < l; a++) d = i[a], !u.call(e, d) && d !== n && o(e, d, {
		get: ((e) => t[e]).bind(null, d),
		enumerable: !(r = s(t, d)) || r.enumerable
	});
	return e;
}, p = (e, t, n) => (n = e == null ? {} : a(l(e)), f(t || !e || !e.__esModule || !u.call(e, "default") ? o(n, "default", {
	value: e,
	enumerable: !0
}) : n, e));
// src/addons/vector/geometry.ts
function m(e) {
	let t = 0;
	for (let n = 0, r = e.length; n < r; n++) {
		let [i, a] = e[n], [o, s] = e[(n + 1) % r];
		t += i * s - o * a;
	}
	return t / 2;
}
var h = (e) => Math.abs(m(e));
function g(e) {
	return e.reduce((e, t, n) => e + (n === 0 ? h(t) : -h(t)), 0);
}
var _ = (e) => e.reduce((e, t) => e + g(t), 0);
function v(e) {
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
function y(e) {
	let t = [];
	for (let n of e) n[0] && t.push(...n[0]);
	return v(t);
}
function b(e, t) {
	let n = Math.min(e.x, t.x), r = Math.min(e.y, t.y);
	return {
		x: n,
		y: r,
		w: Math.max(e.x + e.w, t.x + t.w) - n,
		h: Math.max(e.y + e.h, t.y + t.h) - r
	};
}
var x = (e, t) => e.x <= t.x + t.w && e.x + e.w >= t.x && e.y <= t.y + t.h && e.y + e.h >= t.y;
function S(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
function C(e) {
	let t = m(e);
	if (Math.abs(t) < 1e-12) {
		let t = e.length || 1;
		return [e.reduce((e, t) => e + t[0], 0) / t, e.reduce((e, t) => e + t[1], 0) / t];
	}
	let n = 0, r = 0;
	for (let t = 0, i = e.length; t < i; t++) {
		let [a, o] = e[t], [s, c] = e[(t + 1) % i], l = a * c - s * o;
		n += (a + s) * l, r += (o + c) * l;
	}
	return [n / (6 * t), r / (6 * t)];
}
function w(e, t = 1e-9) {
	let n = [];
	for (let r of e) {
		let e = n[n.length - 1];
		(!e || Math.abs(e[0] - r[0]) > t || Math.abs(e[1] - r[1]) > t) && n.push(r);
	}
	for (; n.length > 1 && Math.abs(n[0][0] - n[n.length - 1][0]) <= t && Math.abs(n[0][1] - n[n.length - 1][1]) <= t;) n.pop();
	return n;
}
function T(e) {
	let t = e.map((e) => w(e)).filter((e) => e.length >= 3 && h(e) > 1e-12), n = t.map((e, t) => ({
		r: e,
		i: t,
		a: h(e)
	})).sort((e, t) => t.a - e.a), r = Array(t.length).fill(-1), i = Array(t.length).fill(0);
	for (let e = 0; e < n.length; e++) {
		let t = n[e], a = -1;
		for (let r = e - 1; r >= 0; r--) S(t.r[0], n[r].r) && (a === -1 || n[r].a < n[a].a) && (a = r);
		a >= 0 && (r[t.i] = n[a].i, i[t.i] = i[n[a].i] + 1);
	}
	let a = /* @__PURE__ */ new Map();
	for (let { r: e, i: t } of n) i[t] % 2 == 0 && a.set(t, [e]);
	for (let { r: e, i: t } of n) i[t] % 2 == 1 && a.get(r[t])?.push(e);
	return [...a.values()];
}
// src/addons/vector/svgpath.ts
var E = 2e6, D = 1e5, O = {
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
function k(e) {
	let t = [], n = /([MmLlHhVvCcSsQqTtAaZz])|([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)|([\s,]+)/y, r = 0;
	for (; r < e.length;) {
		n.lastIndex = r;
		let i = n.exec(e);
		if (!i || (r = n.lastIndex, i[1] ? t.push(i[1]) : i[2] !== void 0 && t.push(Number(i[2])), t.length > 8e5)) return null;
	}
	return t;
}
function ee(e, t, n, r, i, a, o) {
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
	let T = Math.max(1, Math.ceil(Math.abs(w) / (Math.PI / 2) - 1e-9)), E = w / T, D = 4 / 3 * Math.tan(E / 4), O = [], k = C, ee = (e) => [b + t * Math.cos(e) * c - n * Math.sin(e) * l, x + t * Math.cos(e) * l + n * Math.sin(e) * c], A = (e) => [-t * Math.sin(e) * c - n * Math.cos(e) * l, -t * Math.sin(e) * l + n * Math.cos(e) * c];
	for (let e = 0; e < T; e++) {
		let t = k + E, n = ee(k), r = e === T - 1 ? o : ee(t), i = A(k), a = A(t);
		O.push({
			t: "C",
			c1: [n[0] + D * i[0], n[1] + D * i[1]],
			c2: [r[0] - D * a[0], r[1] - D * a[1]],
			p: r
		}), k = t;
	}
	return O;
}
function A(e) {
	if (typeof e != "string" || e.length > 2e6) return null;
	let t = k(e);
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
			if (O[u] === void 0) return null;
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
				n.push(...ee(a, e, t, r, i, o, s)), a = s;
			}
			if (s = m, c = h, n.length > 1e5) return null;
		}
	} catch {
		return null;
	}
	return n;
}
var j = (e) => String(+e.toFixed(3)), M = (e) => `${j(e[0])},${j(e[1])}`;
function N(e) {
	return e.map((e) => e.t === "Z" ? "Z" : e.t === "M" ? `M${M(e.p)}` : e.t === "L" ? `L${M(e.p)}` : e.t === "Q" ? `Q${M(e.c)} ${M(e.p)}` : `C${M(e.c1)} ${M(e.c2)} ${M(e.p)}`).join("");
}
var P = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n];
function F(e, t = .25) {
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
				P(i, s.c, 2 / 3),
				P(s.p, s.c, 2 / 3),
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
function I(e) {
	return e.filter((e) => e.length >= 2).map((e) => `M${e.map(M).join("L")}Z`).join("");
}
// src/addons/vector/ops.ts
var L = /* @__PURE__ */ p((/* @__PURE__ */ d(((e, t, n) => {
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
		let D = E(4), O = E(8), k = E(12), ee = E(16), A = E(4);
		function j(e, t, n, r, i, a, o) {
			let s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, E, j, M = e - i, N = n - i, P = t - a, F = r - a;
			b = M * F, f = C * M, p = f - (f - M), m = M - p, f = C * F, h = f - (f - F), g = F - h, x = m * g - (b - p * h - m * h - p * g), S = P * N, f = C * P, p = f - (f - P), m = P - p, f = C * N, h = f - (f - N), g = N - h, E = m * g - (S - p * h - m * h - p * g), _ = x - E, d = x - _, D[0] = x - (_ + d) + (d - E), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, D[1] = y - (_ + d) + (d - S), j = v + _, d = j - v, D[2] = v - (j - d) + (_ - d), D[3] = j;
			let I = T(4, D), L = 22204460492503146e-32 * o;
			if (I >= L || -I >= L || (d = e - M, s = e - (M + d) + (d - i), d = n - N, l = n - (N + d) + (d - i), d = t - P, c = t - (P + d) + (d - a), d = r - F, u = r - (F + d) + (d - a), s === 0 && c === 0 && l === 0 && u === 0) || (L = 11093356479670487e-47 * o + 33306690738754706e-32 * Math.abs(I), I += M * u + F * s - (P * l + N * c), I >= L || -I >= L)) return I;
			b = s * F, f = C * s, p = f - (f - s), m = s - p, f = C * F, h = f - (f - F), g = F - h, x = m * g - (b - p * h - m * h - p * g), S = c * N, f = C * c, p = f - (f - c), m = c - p, f = C * N, h = f - (f - N), g = N - h, E = m * g - (S - p * h - m * h - p * g), _ = x - E, d = x - _, A[0] = x - (_ + d) + (d - E), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, A[1] = y - (_ + d) + (d - S), j = v + _, d = j - v, A[2] = v - (j - d) + (_ - d), A[3] = j;
			let te = w(4, D, 4, A, O);
			b = M * u, f = C * M, p = f - (f - M), m = M - p, f = C * u, h = f - (f - u), g = u - h, x = m * g - (b - p * h - m * h - p * g), S = P * l, f = C * P, p = f - (f - P), m = P - p, f = C * l, h = f - (f - l), g = l - h, E = m * g - (S - p * h - m * h - p * g), _ = x - E, d = x - _, A[0] = x - (_ + d) + (d - E), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, A[1] = y - (_ + d) + (d - S), j = v + _, d = j - v, A[2] = v - (j - d) + (_ - d), A[3] = j;
			let ne = w(te, O, 4, A, k);
			b = s * u, f = C * s, p = f - (f - s), m = s - p, f = C * u, h = f - (f - u), g = u - h, x = m * g - (b - p * h - m * h - p * g), S = c * l, f = C * c, p = f - (f - c), m = c - p, f = C * l, h = f - (f - l), g = l - h, E = m * g - (S - p * h - m * h - p * g), _ = x - E, d = x - _, A[0] = x - (_ + d) + (d - E), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, A[1] = y - (_ + d) + (d - S), j = v + _, d = j - v, A[2] = v - (j - d) + (_ - d), A[3] = j;
			let re = w(ne, k, 4, A, ee);
			return ee[re - 1];
		}
		function M(e, t, n, r, i, a) {
			let o = (t - a) * (n - i), s = (e - i) * (r - a), c = o - s, l = Math.abs(o + s);
			return Math.abs(c) >= 33306690738754716e-32 * l ? c : -j(e, t, n, r, i, a, l);
		}
		let N = (e, t) => e.x * t.y - e.y * t.x, P = (e, t) => e.x * t.x + e.y * t.y, F = (e, t, n) => {
			let r = M(e.x, e.y, t.x, t.y, n.x, n.y);
			return r > 0 ? -1 : +(r < 0);
		}, I = (e) => Math.sqrt(P(e, e)), L = (e, t, n) => {
			let r = {
				x: t.x - e.x,
				y: t.y - e.y
			}, i = {
				x: n.x - e.x,
				y: n.y - e.y
			};
			return N(i, r) / I(i) / I(r);
		}, te = (e, t, n) => {
			let r = {
				x: t.x - e.x,
				y: t.y - e.y
			}, i = {
				x: n.x - e.x,
				y: n.y - e.y
			};
			return P(i, r) / I(i) / I(r);
		}, ne = (e, t, n) => t.y === 0 ? null : {
			x: e.x + t.x / t.y * (n - e.y),
			y: n
		}, re = (e, t, n) => t.x === 0 ? null : {
			x: n,
			y: e.y + t.y / t.x * (n - e.x)
		}, R = (e, t, n, r) => {
			if (t.x === 0) return re(n, r, e.x);
			if (r.x === 0) return re(e, t, n.x);
			if (t.y === 0) return ne(n, r, e.y);
			if (r.y === 0) return ne(e, t, n.y);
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
		class z {
			static compare(e, t) {
				let n = z.comparePoints(e.point, t.point);
				return n === 0 ? (e.point !== t.point && e.link(t), e.isLeft === t.isLeft ? B.compare(e.segment, t.segment) : e.isLeft ? 1 : -1) : n;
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
						sine: L(this.point, e.point, r.point),
						cosine: te(this.point, e.point, r.point)
					});
				};
				return (e, r) => {
					t.has(e) || n(e), t.has(r) || n(r);
					let { sine: i, cosine: a } = t.get(e), { sine: o, cosine: s } = t.get(r);
					return i >= 0 && o >= 0 ? a < s ? 1 : a > s ? -1 : 0 : i < 0 && o < 0 ? a < s ? -1 : +(a > s) : o < i ? -1 : +(o > i);
				};
			}
		}
		let ie = 0;
		class B {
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
				this.id = ++ie, this.leftSE = e, e.segment = this, e.otherSE = t, this.rightSE = t, t.segment = this, t.otherSE = e, this.rings = n, this.windings = r;
			}
			static fromRing(e, t, n) {
				let r, i, a, o = z.comparePoints(e, t);
				if (o < 0) r = e, i = t, a = 1;
				else if (o > 0) r = t, i = e, a = -1;
				else throw Error(`Tried to create degenerate segment at [${e.x}, ${e.y}]`);
				let s = new z(r, !0), c = new z(i, !1);
				return new B(s, c, [n], [a]);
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
				let f = R(i, this.vector(), o, e.vector());
				return f === null || !h(r, f) ? null : S.round(f.x, f.y);
			}
			split(e) {
				let t = [], n = e.events !== void 0, r = new z(e, !0), i = new z(e, !1), a = this.rightSE;
				this.replaceRightSE(i), t.push(i), t.push(r);
				let o = new B(r, a, this.rings.slice(), this.windings.slice());
				return z.comparePoints(o.leftSE.point, o.rightSE.point) > 0 && o.swapEvents(), z.comparePoints(this.leftSE.point, this.rightSE.point) > 0 && this.swapEvents(), n && (r.checkForConsuming(), i.checkForConsuming()), t;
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
				let r = B.compare(t, n);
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
				switch (U.type) {
					case "union": {
						let n = e.length === 0, r = t.length === 0;
						this._isInResult = n !== r;
						break;
					}
					case "intersection": {
						let n, r;
						e.length < t.length ? (n = e.length, r = t.length) : (n = t.length, r = e.length), this._isInResult = r === U.numMultiPolys && n < r;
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
					default: throw Error(`Unrecognized operation type found ${U.type}`);
				}
				return this._isInResult;
			}
		}
		class ae {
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
					(n.x !== i.x || n.y !== i.y) && (this.segments.push(B.fromRing(i, n, this)), n.x < this.bbox.ll.x && (this.bbox.ll.x = n.x), n.y < this.bbox.ll.y && (this.bbox.ll.y = n.y), n.x > this.bbox.ur.x && (this.bbox.ur.x = n.x), n.y > this.bbox.ur.y && (this.bbox.ur.y = n.y), i = n);
				}
				(r.x !== i.x || r.y !== i.y) && this.segments.push(B.fromRing(i, r, this));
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
		class oe {
			constructor(e, t) {
				if (!Array.isArray(e)) throw Error("Input geometry is not a valid Polygon or MultiPolygon");
				this.exteriorRing = new ae(e[0], this, !0), this.bbox = {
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
					let n = new ae(e[t], this, !1);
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
		class se {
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
					let n = new oe(e[t], this);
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
		class V {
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
							r.unshift(r[0].otherSE), t.push(new V(r.reverse()));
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
					t.push(new V(s));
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
					F(r, e, i) !== 0 && (t.push(r), e = r);
				}
				if (t.length === 1) return null;
				let n = t[0], r = t[1];
				F(n, e, r) === 0 && t.shift(), t.push(t[0]);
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
					z.compare(e, n) > 0 && (e = n);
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
		class ce {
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
		class le {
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
						if (r.isExteriorRing()) t.push(new ce(r));
						else {
							let e = r.enclosingRing();
							e.poly || t.push(new ce(e)), e.poly.addInterior(r);
						}
					}
				}
				return t;
			}
		}
		class ue {
			constructor(e) {
				let t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : B.compare;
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
						e = r === null ? i : i === null || z.comparePoints(r, i) <= 0 ? r : i, this.queue.remove(t.rightSE), n.push(t.rightSE);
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
		let de = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_QUEUE_SIZE || 1e6, H = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS || 1e6;
		class fe {
			run(e, t, n) {
				U.type = e, S.reset();
				let r = [new se(t, !0)];
				for (let e = 0, t = n.length; e < t; e++) r.push(new se(n[e], !1));
				if (U.numMultiPolys = r.length, U.type === "difference") {
					let e = r[0], t = 1;
					for (; t < r.length;) g(r[t].bbox, e.bbox) === null ? r.splice(t, 1) : t++;
				}
				if (U.type === "intersection") for (let e = 0, t = r.length; e < t; e++) {
					let t = r[e];
					for (let n = e + 1, i = r.length; n < i; n++) if (g(t.bbox, r[n].bbox) === null) return [];
				}
				let i = new c(z.compare);
				for (let e = 0, t = r.length; e < t; e++) {
					let t = r[e].getSweepEvents();
					for (let e = 0, n = t.length; e < n; e++) if (i.insert(t[e]), i.size > de) throw Error("Infinite loop when putting segment endpoints in a priority queue (queue size too big).");
				}
				let a = new ue(i), o = i.size, s = i.pop();
				for (; s;) {
					let e = s.key;
					if (i.size === o) {
						let t = e.segment;
						throw Error(`Unable to pop() ${e.isLeft ? "left" : "right"} SweepEvent [${e.point.x}, ${e.point.y}] from segment #${t.id} [${t.leftSE.point.x}, ${t.leftSE.point.y}] -> [${t.rightSE.point.x}, ${t.rightSE.point.y}] from queue.`);
					}
					if (i.size > de) throw Error("Infinite loop when passing sweep line over endpoints (queue size too big).");
					if (a.segments.length > H) throw Error("Infinite loop when passing sweep line over endpoints (too many sweep line segments).");
					let t = a.process(e);
					for (let e = 0, n = t.length; e < n; e++) {
						let n = t[e];
						n.consumedBy === void 0 && i.insert(n);
					}
					o = i.size, s = i.pop();
				}
				S.reset();
				let l = V.factory(a.segments);
				return new le(l).getGeom();
			}
		}
		let U = new fe();
		return {
			union: function(e) {
				var t = [...arguments].slice(1);
				return U.run("union", e, t);
			},
			intersection: function(e) {
				var t = [...arguments].slice(1);
				return U.run("intersection", e, t);
			},
			xor: function(e) {
				var t = [...arguments].slice(1);
				return U.run("xor", e, t);
			},
			difference: function(e) {
				var t = [...arguments].slice(1);
				return U.run("difference", e, t);
			}
		};
	}));
})))(), 1), te = (e) => [...e, e[0]], ne = (e) => e.map((e) => e.map(te)), re = (e) => e.map((e) => e.map((e) => w(e))).filter((e) => e.length && e[0].length >= 3);
function R(e, t = .25) {
	let n = A(e);
	return n ? T(F(n, t).filter((e) => e.closed || e.ring.length >= 3).map((e) => e.ring)) : null;
}
function z(e, t, ...n) {
	if (!t.length && e !== "union") return e === "xor" ? n.reduce((e, t) => e.length ? z("union", e, t) : t, []) : [];
	let r = ne(t), i = n.filter((e) => e.length).map(ne);
	return i.length ? re((e === "union" ? L.default.union : e === "intersect" ? L.default.intersection : e === "difference" ? L.default.difference : L.default.xor)(r, ...i)) : e === "intersect" && n.length ? [] : t;
}
function ie(e, t, n) {
	let r = [];
	for (let i = 0; i < n; i++) {
		let a = i / n * Math.PI * 2;
		r.push([e[0] + t * Math.cos(a), e[1] + t * Math.sin(a)]);
	}
	return r;
}
function B(e, t, n) {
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
function ae(e, t, n = 16) {
	if (!e.length || !Number.isFinite(t) || t === 0) return e;
	let r = Math.abs(t), i = Math.max(6, Math.min(64, Math.round(n))), a = [];
	for (let t of e) for (let e of t) for (let t = 0; t < e.length; t++) {
		let n = e[t], o = e[(t + 1) % e.length], s = B(n, o, r);
		s && a.push(s), a.push(ie(n, r, i));
	}
	if (!a.length) return e;
	let o;
	for (let n of [
		r * 1e-6,
		r * 1e-4,
		r * .01
	]) try {
		let r = oe(a.map((e) => [[e.map((e) => [Math.round(e[0] / n) * n, Math.round(e[1] / n) * n])]]));
		return z(t > 0 ? "union" : "difference", e, r);
	} catch (e) {
		o = e;
	}
	throw o instanceof Error ? o : /* @__PURE__ */ Error("décalage impossible");
}
function oe(e) {
	let t = e;
	for (; t.length > 1;) {
		let e = [];
		for (let n = 0; n < t.length; n += 8) e.push(z("union", t[n], ...t.slice(n + 1, n + 8)));
		t = e;
	}
	return t[0] ?? [];
}
function se(e, t, n) {
	let r = n[0] - t[0], i = n[1] - t[1], a = r * r + i * i;
	if (a === 0) return Math.hypot(e[0] - t[0], e[1] - t[1]);
	let o = Math.max(0, Math.min(1, ((e[0] - t[0]) * r + (e[1] - t[1]) * i) / a));
	return Math.hypot(e[0] - (t[0] + o * r), e[1] - (t[1] + o * i));
}
function V(e, t) {
	if (e.length <= 2 || !(t > 0)) return e;
	let n = new Uint8Array(e.length);
	n[0] = n[e.length - 1] = 1;
	let r = [[0, e.length - 1]];
	for (; r.length;) {
		let [i, a] = r.pop(), o = 0, s = -1;
		for (let t = i + 1; t < a; t++) {
			let n = se(e[t], e[i], e[a]);
			n > o && (o = n, s = t);
		}
		s >= 0 && o > t && (n[s] = 1, r.push([i, s], [s, a]));
	}
	return e.filter((e, t) => n[t]);
}
function ce(e, t) {
	if (e.length <= 4 || !(t > 0)) return e;
	let n = 0, r = -1;
	for (let t = 0; t < e.length; t++) {
		let i = Math.hypot(e[t][0] - e[0][0], e[t][1] - e[0][1]);
		i > r && (r = i, n = t);
	}
	let i = V(e.slice(0, n + 1), t), a = V([...e.slice(n), e[0]], t), o = w([...i.slice(0, -1), ...a.slice(0, -1)]);
	return o.length >= 3 ? o : e;
}
function le(e, t) {
	return e.map((e) => e.map((e) => ce(e, t)).filter((e) => e.length >= 3 && h(e) > t * t * .01)).filter((e) => e.length && e[0].length >= 3);
}
function ue(e, t) {
	let n = e.slice(), r = (e) => {
		let t = n.length, r = n[(e + t - 1) % t], i = n[e], a = n[(e + 1) % t];
		return Math.abs((r[0] * (i[1] - a[1]) + i[0] * (a[1] - r[1]) + a[0] * (r[1] - i[1])) / 2);
	};
	for (; n.length > 3;) {
		let e = -1, i = Infinity;
		for (let t = 0; t < n.length; t++) {
			let n = r(t);
			n < i && (i = n, e = t);
		}
		if (i >= t) break;
		n.splice(e, 1);
	}
	return n;
}
var de = (e) => String(+e.toFixed(3)), H = (e) => `${de(e[0])},${de(e[1])}`;
function fe(e, t) {
	let n = e.length;
	if (n < 3) return "";
	if (!(t > 0)) return `M${e.map(H).join("L")}Z`;
	let r = "";
	for (let i = 0; i < n; i++) {
		let a = e[(i + n - 1) % n], o = e[i], s = e[(i + 1) % n], c = Math.hypot(a[0] - o[0], a[1] - o[1]), l = Math.hypot(s[0] - o[0], s[1] - o[1]), u = Math.min(t, c / 2, l / 2), d = [o[0] + (a[0] - o[0]) / (c || 1) * u, o[1] + (a[1] - o[1]) / (c || 1) * u], f = [o[0] + (s[0] - o[0]) / (l || 1) * u, o[1] + (s[1] - o[1]) / (l || 1) * u];
		r += `${i === 0 ? "M" : "L"}${H(d)}Q${H(o)} ${H(f)}`;
	}
	return r + "Z";
}
var U = (e, t) => [e[0] - t[0], e[1] - t[1]], W = (e, t) => [e[0] + t[0], e[1] + t[1]], G = (e, t) => [e[0] * t, e[1] * t], K = (e, t) => e[0] * t[0] + e[1] * t[1], q = (e) => {
	let t = Math.hypot(e[0], e[1]);
	return t === 0 ? [0, 0] : [e[0] / t, e[1] / t];
}, pe = (e, t) => {
	let n = 1 - t;
	return [n * n * n * e[0][0] + 3 * n * n * t * e[1][0] + 3 * n * t * t * e[2][0] + t * t * t * e[3][0], n * n * n * e[0][1] + 3 * n * n * t * e[1][1] + 3 * n * t * t * e[2][1] + t * t * t * e[3][1]];
}, me = (e, t) => {
	let n = 1 - t;
	return [3 * n * n * (e[1][0] - e[0][0]) + 6 * n * t * (e[2][0] - e[1][0]) + 3 * t * t * (e[3][0] - e[2][0]), 3 * n * n * (e[1][1] - e[0][1]) + 6 * n * t * (e[2][1] - e[1][1]) + 3 * t * t * (e[3][1] - e[2][1])];
}, he = (e, t) => {
	let n = 1 - t;
	return [6 * n * (e[2][0] - 2 * e[1][0] + e[0][0]) + 6 * t * (e[3][0] - 2 * e[2][0] + e[1][0]), 6 * n * (e[2][1] - 2 * e[1][1] + e[0][1]) + 6 * t * (e[3][1] - 2 * e[2][1] + e[1][1])];
};
function ge(e) {
	let t = [0];
	for (let n = 1; n < e.length; n++) t.push(t[n - 1] + Math.hypot(e[n][0] - e[n - 1][0], e[n][1] - e[n - 1][1]));
	let n = t[t.length - 1] || 1;
	return t.map((e) => e / n);
}
var J = (e, t) => Math.hypot(e[0] - t[0], e[1] - t[1]);
function _e(e, t, n, r) {
	let i = e[0], a = e[e.length - 1], o = 0, s = 0, c = 0, l = 0, u = 0;
	for (let d = 0; d < e.length; d++) {
		let f = t[d], p = 1 - f, m = G(n, 3 * p * p * f), h = G(r, 3 * p * f * f);
		o += K(m, m), s += K(m, h), c += K(h, h);
		let g = U(e[d], W(G(i, p * p * p + 3 * p * p * f), G(a, 3 * p * f * f + f * f * f)));
		l += K(m, g), u += K(h, g);
	}
	let d = o * c - s * s, f = J(i, a), p = Math.abs(d) > 1e-12 ? (l * c - u * s) / d : NaN, m = Math.abs(d) > 1e-12 ? (o * u - s * l) / d : NaN, h = 1e-6 * f;
	return !(p > h) || !(m > h) ? p = m = f / 3 : (p = Math.min(p, f / 2), m = Math.min(m, f / 2)), [
		i,
		W(i, G(n, p)),
		W(a, G(r, m)),
		a
	];
}
function ve(e, t, n) {
	return n.map((n, r) => {
		let i = U(pe(e, n), t[r]), a = me(e, n), o = he(e, n), s = K(a, a) + K(i, o);
		return s === 0 ? n : Math.min(1, Math.max(0, n - K(i, a) / s));
	});
}
function ye(e, t, n) {
	let r = 0, i = Math.floor(t.length / 2);
	for (let a = 1; a < t.length - 1; a++) {
		let o = pe(e, n[a]), s = (o[0] - t[a][0]) ** 2 + (o[1] - t[a][1]) ** 2;
		s > r && (r = s, i = a);
	}
	return [r, i];
}
function Y(e, t, n, r) {
	let i = 0, a = t;
	for (;;) {
		let t = a + r;
		if (t < 0 || t >= e.length) return e[a];
		let o = J(e[a], e[t]);
		if (i + o >= n) {
			let r = o ? (n - i) / o : 0;
			return [e[a][0] + (e[t][0] - e[a][0]) * r, e[a][1] + (e[t][1] - e[a][1]) * r];
		}
		i += o, a = t;
	}
}
function be(e, t, n, r) {
	return q(U(Y(e, t, n, r), e[t]));
}
function xe(e, t) {
	let n = [e[0]];
	for (let r = 1; r < e.length; r++) {
		let i = e[r - 1], a = e[r], o = Math.max(1, Math.ceil(J(i, a) / t));
		for (let e = 1; e <= o; e++) n.push([i[0] + (a[0] - i[0]) * e / o, i[1] + (a[1] - i[1]) * e / o]);
	}
	return n;
}
var Se = (e) => e.reduce((t, n, r) => r ? t + J(e[r - 1], n) : 0, 0);
function Ce(e, t) {
	let n = e[0], r = e[e.length - 1];
	return J(n, r) < 1e-9 ? !1 : e.every((e) => se(e, n, r) <= t);
}
var we = 4e3;
function Te(e, t, n, r, i, a, o = 0) {
	let s = e.length, c = e[0], l = e[s - 1];
	if (s <= 2 || a.length >= we) {
		let e = q(U(l, c)), t = J(c, l) / 3;
		a.push([
			c,
			W(c, G(e, t)),
			U(l, G(e, t)),
			l
		]);
		return;
	}
	let u = ge(e), d = _e(e, u, t, n), [f, p] = ye(d, e, u);
	if (f <= r) return void a.push(d);
	if (f <= r * 16) {
		for (let i = 0; i < 6; i++) if (u = ve(d, e, u), d = _e(e, u, t, n), [f, p] = ye(d, e, u), f <= r) return void a.push(d);
	}
	if (o > 40) return void a.push(d);
	p = Math.min(s - 2, Math.max(1, p));
	let m = Math.min(i, Se(e) / 4), h = q(U(Y(e, p, m, -1), Y(e, p, m, 1)));
	h[0] === 0 && h[1] === 0 && (h = q(U(e[p - 1], e[p + 1]))), Te(e.slice(0, p + 1), t, h, r, i, a, o + 1), Te(e.slice(p), G(h, -1), n, r, i, a, o + 1);
}
function Ee(e, t, n) {
	let r = q(U(t, e)), i = q(U(n, t));
	return r[0] === 0 && r[1] === 0 || i[0] === 0 && i[1] === 0 ? 0 : Math.acos(Math.max(-1, Math.min(1, K(r, i))));
}
function De(e, t, n, r) {
	let i = e.length, a = (t) => e[(t % i + i) % i], o = t ? [
		...e,
		...e,
		...e
	] : e, s = [];
	for (let e = +!t; e < (t ? i : i - 1); e++) {
		let c = t ? e + i : e, l = Ee(Y(o, c, n, -1), a(e), Y(o, c, n, 1));
		l >= r && s.push({
			i: e,
			a: l
		});
	}
	s.sort((e, t) => t.a - e.a);
	let c = [];
	for (let e of s) c.every((t) => J(a(t), a(e.i)) > n) && c.push(e.i);
	return c.sort((e, t) => e - t);
}
function Oe(e, t, n, r, i, a) {
	if (e.length < 2) return;
	if (e.length === 2 || Ce(e, t)) {
		Te([e[0], e[e.length - 1]], [0, 0], [0, 0], 0, n, r);
		return;
	}
	let o = Se(e), s = xe(e, Math.max(t, o / 800)), c = Math.min(n, o / 4);
	Te(s, i ?? be(s, 0, c, 1), a ?? be(s, s.length - 1, c, -1), Math.max(t, 1e-6) ** 2, n, r);
}
function ke(e, t, n = !1, r = {}) {
	let i = w(e.filter((e) => Number.isFinite(e[0]) && Number.isFinite(e[1])));
	if (n && i.length > 1 && J(i[0], i[i.length - 1]) < 1e-9 && (i = i.slice(0, -1)), i.length < 2) return "";
	if (i.length === 2) return `M${H(i[0])}L${H(i[1])}${n ? "Z" : ""}`;
	t = Math.max(t, 1e-6);
	let a = Se(n ? [...i, i[0]] : i), o = Math.max(1e-9, Math.min(t * 4, a / 16)), s = (r.cornerDeg ?? 55) * Math.PI / 180, c = r.cornerDeg !== void 0 && r.cornerDeg >= 180 ? [] : De(i, n, o, s), l = [];
	if (!n) {
		let e = [
			0,
			...c,
			i.length - 1
		];
		for (let n = 0; n + 1 < e.length; n++) Oe(i.slice(e[n], e[n + 1] + 1), t, o, l);
	} else if (c.length) {
		let e = i.length, n = [...i.slice(c[0]), ...i.slice(0, c[0])], r = [...c.map((t) => (t - c[0] + e) % e), e], a = [...n, n[0]];
		for (let e = 0; e + 1 < r.length; e++) Oe(a.slice(r[e], r[e + 1] + 1), t, o, l);
	} else {
		let e = i.length, n = 1, r = -1;
		for (let t = 1; t < e; t++) {
			let e = J(i[t], i[0]);
			e > r && (r = e, n = t);
		}
		let a = [
			...i,
			...i,
			...i
		], s = (t) => q(U(Y(a, t + e, o, 1), Y(a, t + e, o, -1))), c = s(0), u = s(n);
		Oe(i.slice(0, n + 1), t, o, l, c, G(u, -1)), Oe([...i.slice(n), i[0]], t, o, l, u, G(c, -1));
	}
	if (!l.length) return "";
	let u = (e) => {
		let t = q(U(e[3], e[0])), n = J(e[0], e[3]) / 3;
		return J(e[1], W(e[0], G(t, n))) < 1e-9 && J(e[2], U(e[3], G(t, n))) < 1e-9;
	}, d = `M${H(l[0][0])}`;
	for (let e of l) d += u(e) ? `L${H(e[3])}` : `C${H(e[1])} ${H(e[2])} ${H(e[3])}`;
	return d + (n ? "Z" : "");
}
function Ae(e, t, n = {}) {
	return e.flatMap((e) => e.map((e) => ke(e, t, !0, n))).join("");
}
// src/addons/vector/centerline.ts
var je = 4e6;
function Me(e, t = {}) {
	let n = Infinity, r = Infinity, i = -Infinity, a = -Infinity;
	for (let t of e) for (let e of t) for (let [t, o] of e) t < n && (n = t), o < r && (r = o), t > i && (i = t), o > a && (a = o);
	let o = {
		lines: [],
		width: 0,
		cell: 0
	};
	if (!(i > n) || !(a > r)) return o;
	let s = Math.max(64, Math.min(2400, t.maxSide ?? 1200)), c = t.cell && t.cell > 0 ? t.cell : Math.max(i - n, a - r) / s, l = ((i - n) / c + 4) * ((a - r) / c + 4);
	l > je && (c *= Math.sqrt(l / je));
	let u = Math.ceil((i - n) / c) + 4, d = Math.ceil((a - r) / c) + 4, f = n - 2 * c, p = r - 2 * c, m = Ne(e, u, d, f, p, c), h = Pe(m, u, d);
	Fe(m, u, d);
	let g = Be(Re(Le(m, u, d), h, u, Math.max(0, (t.prune ?? 0) / c))), _ = t.tolerance && t.tolerance > 0 ? t.tolerance : .7 * c, v = [], y = [];
	for (let e of g) {
		if (e.length < 2) continue;
		let t = e[0], n = e[e.length - 1];
		e.length > 8 && t !== n && Math.abs(t % u - n % u) <= 3 && Math.abs(Math.floor(t / u) - Math.floor(n / u)) <= 3 && e.push(t);
		for (let t of e) y.push(Math.sqrt(h[t]));
		let r = He(Ve(e.map((e) => [f + (e % u + .5) * c, p + (Math.floor(e / u) + .5) * c]), e.length > 3 && e[0] === e[e.length - 1]), _);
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
function Ne(e, t, n, r, i, a) {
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
function Pe(e, t, n) {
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
function Fe(e, t, n) {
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
var Ie = (e, t) => [
	e - t - 1,
	e - t,
	e - t + 1,
	e - 1,
	e + 1,
	e + t - 1,
	e + t,
	e + t + 1
];
function Le(e, t, n) {
	let r = t * n, i = new Uint8Array(r);
	for (let a = 0; a < r; a++) {
		if (!e[a]) continue;
		let r = a % t, o = a / t | 0;
		if (r === 0 || o === 0 || r === t - 1 || o === n - 1) {
			e[a] = 0;
			continue;
		}
		let s = 0;
		for (let n of Ie(a, t)) s += e[n];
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
			for (let o of Ie(n, t)) e[o] && i[o] >= 3 && a[o] < 0 && (a[o] = r, c.push(o));
		}
	}
	let c = [], l = new Uint8Array(r), u = (n, r) => {
		let i = a[n], o = [n, r], s = n, c = r;
		for (; a[c] < 0;) {
			l[c] = 1;
			let n = -1, r = -1;
			for (let u of Ie(c, t)) e[u] && u !== s && (a[u] >= 0 ? (a[u] !== i || o.length > 3) && (r = u) : l[u] || (n = u));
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
		for (let r of Ie(n, t)) if (e[r]) {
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
			for (let r of Ie(i, t)) if (e[r] && !l[r]) {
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
function Re(e, t, n, r) {
	let i = e.edges.filter((e) => e.path.length >= 2);
	for (let e = 0; e < 3; e++) {
		let e = /* @__PURE__ */ new Map();
		for (let t of i) t.a >= 0 && e.set(t.a, (e.get(t.a) ?? 0) + 1), t.b >= 0 && e.set(t.b, (e.get(t.b) ?? 0) + 1);
		let a = i.length;
		if (i = i.filter((i) => {
			let a = i.a >= 0 ? e.get(i.a) ?? 0 : 0, o = i.b >= 0 ? e.get(i.b) ?? 0 : 0;
			if (!(a === 1 && o >= 3 || o === 1 && a >= 3)) return !0;
			let s = a >= 3 ? i.path[0] : i.path[i.path.length - 1];
			return ze(i.path, n) > Math.sqrt(t[s]) * 1.6 + r;
		}), i.length === a) break;
	}
	return i;
}
function ze(e, t) {
	let n = 0;
	for (let r = 1; r < e.length; r++) {
		let i = e[r] % t - e[r - 1] % t, a = Math.floor(e[r] / t) - Math.floor(e[r - 1] / t);
		n += Math.hypot(i, a);
	}
	return n;
}
function Be(e) {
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
function Ve(e, t) {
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
function He(e, t) {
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
function Ue(e, t, n, r, i) {
	let a = n > 0 ? n : 1;
	return {
		x: e - r / 2 / a,
		y: t - i / 2 / a,
		w: r / a,
		h: i / a
	};
}
var We = (e, t) => ({
	x: e.x - t,
	y: e.y - t,
	w: e.w + 2 * t,
	h: e.h + 2 * t
});
function Ge(e, t, n = 0) {
	let r = n ? We(t, n) : t;
	return e.filter((e) => x(e.bbox, r));
}
var Ke = class {
	constructor(e = 256) {
		if (this.cell = e, this.cells = /* @__PURE__ */ new Map(), this.boxes = /* @__PURE__ */ new Map(), !(e > 0)) throw Error("taille de case invalide");
	}
	get size() {
		return this.boxes.size;
	}
	range(e) {
		return [
			Math.floor(e.x / this.cell),
			Math.floor(e.y / this.cell),
			Math.floor((e.x + e.w) / this.cell),
			Math.floor((e.y + e.h) / this.cell)
		];
	}
	insert(e, t) {
		this.remove(e), this.boxes.set(e, t);
		let [n, r, i, a] = this.range(t);
		if ((i - n + 1) * (a - r + 1) > 4096) this.add("*", e);
		else for (let t = r; t <= a; t++) for (let r = n; r <= i; r++) this.add(`${r},${t}`, e);
	}
	add(e, t) {
		let n = this.cells.get(e);
		n || this.cells.set(e, n = /* @__PURE__ */ new Set()), n.add(t);
	}
	remove(e) {
		let t = this.boxes.get(e);
		if (!t) return;
		this.boxes.delete(e);
		let [n, r, i, a] = this.range(t), o = (i - n + 1) * (a - r + 1) > 4096 ? ["*"] : [];
		if (!o.length) for (let e = r; e <= a; e++) for (let t = n; t <= i; t++) o.push(`${t},${e}`);
		for (let t of o) {
			let n = this.cells.get(t);
			n && (n.delete(e), n.size || this.cells.delete(t));
		}
	}
	clear() {
		this.cells.clear(), this.boxes.clear();
	}
	query(e, t = 0) {
		let n = t ? We(e, t) : e, [r, i, a, o] = this.range(n), s = new Set(this.cells.get("*") ?? []);
		if ((a - r + 1) * (o - i + 1) > this.cells.size * 2 + 16) for (let [e, t] of this.cells) {
			if (e === "*") continue;
			let [n, c] = e.split(",").map(Number);
			if (n >= r && n <= a && c >= i && c <= o) for (let e of t) s.add(e);
		}
		else for (let e = i; e <= o; e++) for (let t = r; t <= a; t++) for (let n of this.cells.get(`${t},${e}`) ?? []) s.add(n);
		return [...this.boxes.keys()].filter((e) => s.has(e) && x(this.boxes.get(e), n));
	}
};
function qe(e, t, n = {}) {
	let { minPx: r = .5, tolPx: i = .5 } = n;
	if (!(t > 0)) return e;
	let a = y(e);
	return Math.max(a.w, a.h) * t < r ? null : le(e, i / t);
}
function Je(e, t, n = 0) {
	let r = n ? We(t, n) : t;
	if (!e.length) return e;
	let i = y(e);
	return i.x >= r.x && i.y >= r.y && i.x + i.w <= r.x + r.w && i.y + i.h <= r.y + r.h ? e : x(i, r) ? z("intersect", e, [[[
		[r.x, r.y],
		[r.x + r.w, r.y],
		[r.x + r.w, r.y + r.h],
		[r.x, r.y + r.h]
	]]]) : [];
}
// src/addons/vector/library.ts
var Ye = 500, Xe = /^[A-Za-z0-9_.:-]{1,64}$/, Ze = (e) => e.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
function Qe(e) {
	if (!e || typeof e != "object") return { error: "forme invalide" };
	let t = e, n = typeof t.d == "string" ? t.d.trim() : "";
	if (!n) return { error: "chemin `d` manquant" };
	if (!A(n)) return { error: "chemin `d` illisible ou trop volumineux" };
	let r;
	if (t.id !== void 0) {
		if (typeof t.id != "string" || !Xe.test(t.id)) return { error: "id invalide (lettres, chiffres, _ . : -, 64 max)" };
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
var $e = class {
	constructor() {
		this.map = /* @__PURE__ */ new Map(), this.info = /* @__PURE__ */ new Map(), this.chars = 0;
	}
	get size() {
		return this.map.size;
	}
	add(e) {
		let { shape: t, error: n } = Qe(e);
		if (!t) return { error: n };
		let r = t.id;
		if (!r) {
			let e = Ze(t.name) || "forme";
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
		let o = R(t.d) ?? [];
		return this.info.set(r, {
			...a,
			bbox: y(o),
			area: _(o)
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
// src/shared/audio/dp.ts
function et(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var tt = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function X(e, t) {
	let n = r(e), i = null, a = !1, o = (e) => {
		let n = et(e);
		i = tt(n), t(n);
	}, s = () => {
		if (a || typeof n.get != "function") return;
		let e = et(n.get()), r = tt(e);
		if (r !== i) {
			i = r, a = !0;
			try {
				t(e);
			} finally {
				a = !1;
			}
		}
	};
	return n.onAssign(o), n.onInternalMutation?.(s), () => {
		n.offAssign(o), n.offInternalMutation?.(s);
	};
}
// src/shared/media/control.ts
var nt = class {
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
function rt(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function Z(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/vector/vector.ts
var it = [
	"union",
	"intersect",
	"difference",
	"xor",
	"offset",
	"simplify",
	"round",
	"fit",
	"clip"
], at = {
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
}, ot = (e) => ({
	...at,
	status: "error",
	error: e
}), st = (e, t) => ({
	status: "ready",
	d: e,
	polygons: t.length,
	bbox: y(t),
	area: _(t),
	error: null
});
function ct(e) {
	let t = e && typeof e == "object" ? e : {}, n = {};
	typeof t.op == "string" && t.op.trim() && (n.op = t.op.trim().slice(0, 40));
	let r = (e, r, i) => {
		let a = rt(t[e], r, i);
		a !== void 0 && (n[e] = a);
	};
	return r("delta", -1e4, 1e4), r("tolerance", 0, 1e3), r("radius", 0, 1e4), r("segments", 3, 64), n;
}
var lt = (e, t) => {
	let n = Object.keys(e);
	return n.length === Object.keys(t).length && n.every((n) => e[n] === t[n]);
};
function ut(e) {
	if (typeof e == "string") return e;
	if (e && typeof e == "object") {
		let t = e;
		if (typeof t.d == "string") return t.d;
		if (t.shape && typeof t.shape.d == "string") return t.shape.d;
	}
	return "";
}
var dt = (e) => I(e.flatMap((e) => e));
function ft(e, t, n, r = {}) {
	if (!it.includes(e)) return ot(`opération inconnue : ${e}`);
	let i = R(t);
	if (!i) return ot("chemin a illisible");
	let a = e === "union" || e === "intersect" || e === "difference" || e === "xor", o = n ? R(n) : [];
	if (n && !o) return ot("chemin b illisible");
	let s;
	try {
		switch (e) {
			case "union":
			case "intersect":
			case "difference":
			case "xor":
				s = z(e, i, ...a && o ? [o] : []);
				break;
			case "offset":
				s = ae(i, r.delta ?? 1, r.segments ?? 8);
				break;
			case "simplify":
				s = le(i, r.tolerance ?? 1);
				break;
			case "clip":
				s = r.view ? Je(i, r.view) : i;
				break;
			case "round": {
				let e = i.flatMap((e) => e).map((e) => fe(e, r.radius ?? 4)).join(" ");
				return st(e, R(e) ?? []);
			}
			case "fit": {
				let e = Ae(i, r.tolerance ?? 1);
				return st(e, R(e) ?? []);
			}
			default: s = i;
		}
	} catch (e) {
		return ot(e instanceof Error ? e.message : "échec de l'opération");
	}
	return st(dt(s), s);
}
var Q = class extends e {
	constructor(...e) {
		super(...e), this.op = "union", this.a = "", this.b = "", this.aD = "", this.bD = "", this.delta = 1, this.tolerance = 1, this.radius = 4, this.segments = 8, this.view = "", this.control = "", this.params = "", this.outDataProvider = "", this.fromControl = {}, this.fromParams = {}, this.trigger = new nt(), this.av = "", this.bv = "", this.vv = null, this.unsubs = [], this.subscribing = !1, this.result = { ...at };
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
		this.drop(), this.subscribing = !0, this.a && this.unsubs.push(X(this.a, (e) => {
			this.av = e, this.compute();
		})), this.b && this.unsubs.push(X(this.b, (e) => {
			this.bv = e, this.compute();
		})), this.view && this.unsubs.push(X(this.view, (e) => {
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
		})), this.trigger.reset(), this.fromControl = {}, this.fromParams = {}, this.control && this.unsubs.push(X(this.control, (e) => {
			let t = ct(e), n = !lt(t, this.fromControl);
			this.fromControl = t, (this.trigger.feed(e) || n) && this.compute();
		})), this.params && this.unsubs.push(X(this.params, (e) => {
			let t = ct(e);
			lt(t, this.fromParams) || (this.fromParams = t, this.compute());
		})), this.subscribing = !1, this.compute();
	}
	compute() {
		if (this.subscribing) return;
		let e = this.aD || ut(this.av), t = this.bD || ut(this.bv), n = this.settings(), r = e ? ft(n.op, e, t, {
			delta: n.delta,
			tolerance: n.tolerance,
			radius: n.radius,
			segments: n.segments,
			view: this.vv
		}) : { ...at };
		this.result = r, this.outDataProvider && i(this.outDataProvider, r), this.dispatchEvent(new CustomEvent("vector-result", {
			detail: r,
			bubbles: !0,
			composed: !0
		}));
	}
};
Z([n({ type: String })], Q.prototype, "op", void 0), Z([n({ type: String })], Q.prototype, "a", void 0), Z([n({ type: String })], Q.prototype, "b", void 0), Z([n({
	type: String,
	attribute: "a-d"
})], Q.prototype, "aD", void 0), Z([n({
	type: String,
	attribute: "b-d"
})], Q.prototype, "bD", void 0), Z([n({ type: Number })], Q.prototype, "delta", void 0), Z([n({ type: Number })], Q.prototype, "tolerance", void 0), Z([n({ type: Number })], Q.prototype, "radius", void 0), Z([n({ type: Number })], Q.prototype, "segments", void 0), Z([n({ type: String })], Q.prototype, "view", void 0), Z([n({ type: String })], Q.prototype, "control", void 0), Z([n({ type: String })], Q.prototype, "params", void 0), Z([n({
	type: String,
	attribute: "out-data-provider"
})], Q.prototype, "outDataProvider", void 0), Q = Z([t("sonic-vector-op")], Q);
var $ = class extends e {
	constructor(...e) {
		super(...e), this.control = "", this.filter = "", this.outDataProvider = "", this.library = new $e(), this.trigger = new nt(), this.unsub = null, this.lastError = null;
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
		this.unsub?.(), this.unsub = null, this.trigger.reset(), this.control && (this.unsub = X(this.control, (e) => this.command(e)));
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
		this.outDataProvider && i(this.outDataProvider, r), this.dispatchEvent(new CustomEvent("vector-library", {
			detail: r,
			bubbles: !0,
			composed: !0
		}));
	}
};
Z([n({ type: String })], $.prototype, "control", void 0), Z([n({ type: String })], $.prototype, "filter", void 0), Z([n({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), $ = Z([t("sonic-vector-library")], $);
export { E as MAX_PATH_CHARS, D as MAX_SEGMENTS, Ye as MAX_SHAPES, $e as ShapeLibrary, $ as SonicVectorLibrary, Q as SonicVectorOp, Ke as TileIndex, it as VECTOR_OPS, z as boolean, Me as centerline, C as centroid, Je as clipToView, Ge as cull, w as dedupe, ke as fitCurve, Ae as fitMulti, F as flatten, S as inRing, x as intersects, qe as levelOfDetail, _ as multiArea, y as multiBBox, Qe as normalizeShape, ae as offset, A as parsePath, R as pathToMulti, g as polyArea, h as ringArea, v as ringBBox, T as ringsToMulti, I as ringsToPath, fe as roundedPath, ft as runVectorOp, N as serializePath, m as signedArea, V as simplifyLine, le as simplifyMulti, ce as simplifyRing, b as unionBBox, Ue as viewFromCamera, ue as visvalingam };
