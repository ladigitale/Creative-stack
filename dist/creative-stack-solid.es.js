import { LitElement as e, css as t, nothing as n, svg as r } from "lit";
import { customElement as i, property as a, state as o } from "lit/decorators.js";
import { dp as s, get as c, set as l } from "@supersoniks/concorde/core/utils/PublisherProxy";
// \0rolldown/runtime.js
var u = Object.create, d = Object.defineProperty, f = Object.getOwnPropertyDescriptor, p = Object.getOwnPropertyNames, m = Object.getPrototypeOf, h = Object.prototype.hasOwnProperty, g = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), _ = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (var i = p(t), a = 0, o = i.length, s; a < o; a++) s = i[a], !h.call(e, s) && s !== n && d(e, s, {
		get: ((e) => t[e]).bind(null, s),
		enumerable: !(r = f(t, s)) || r.enumerable
	});
	return e;
}, v = (e, t, n) => (n = e == null ? {} : u(m(e)), _(t || !e || !e.__esModule || !h.call(e, "default") ? d(n, "default", {
	value: e,
	enumerable: !0
}) : n, e));
// src/shared/audio/dp.ts
function y(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var b = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function x(e, t) {
	let n = s(e), r = null, i = !1, a = (e) => {
		let n = y(e);
		r = b(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = y(n.get()), a = b(e);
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
var S = class {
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
function C(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/shared/mediaRef.ts
function w(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getFrameCanvas == "function" && typeof t.frameSeq == "number";
}
// src/shared/frame-geometry.ts
var ee = (e) => !!e && typeof e.frameToClient == "function";
function T(e, t) {
	if (ee(e)) return e.frameToClient();
	if (!(t.width > 0 && t.height > 0)) return null;
	let n = t.isConnected && t.getBoundingClientRect ? t.getBoundingClientRect() : e.getBoundingClientRect();
	return n.width > 0 && n.height > 0 ? [
		n.width / t.width,
		0,
		0,
		n.height / t.height,
		n.left,
		n.top
	] : null;
}
// src/addons/vector/geometry.ts
function E(e) {
	let t = 0;
	for (let n = 0, r = e.length; n < r; n++) {
		let [i, a] = e[n], [o, s] = e[(n + 1) % r];
		t += i * s - o * a;
	}
	return t / 2;
}
var D = (e) => Math.abs(E(e));
function O(e) {
	return e.reduce((e, t, n) => e + (n === 0 ? D(t) : -D(t)), 0);
}
var k = (e) => e.reduce((e, t) => e + O(t), 0);
function A(e) {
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
function j(e) {
	let t = [];
	for (let n of e) n[0] && t.push(...n[0]);
	return A(t);
}
var M = (e, t) => e.x <= t.x + t.w && e.x + e.w >= t.x && e.y <= t.y + t.h && e.y + e.h >= t.y;
function N(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
function P(e, t = 1e-9) {
	let n = [];
	for (let r of e) {
		let e = n[n.length - 1];
		(!e || Math.abs(e[0] - r[0]) > t || Math.abs(e[1] - r[1]) > t) && n.push(r);
	}
	for (; n.length > 1 && Math.abs(n[0][0] - n[n.length - 1][0]) <= t && Math.abs(n[0][1] - n[n.length - 1][1]) <= t;) n.pop();
	return n;
}
function F(e) {
	let t = e.map((e) => P(e)).filter((e) => e.length >= 3 && D(e) > 1e-12), n = t.map((e, t) => ({
		r: e,
		i: t,
		a: D(e)
	})).sort((e, t) => t.a - e.a), r = Array(t.length).fill(-1), i = Array(t.length).fill(0);
	for (let e = 0; e < n.length; e++) {
		let t = n[e], a = -1;
		for (let r = e - 1; r >= 0; r--) N(t.r[0], n[r].r) && (a === -1 || n[r].a < n[a].a) && (a = r);
		a >= 0 && (r[t.i] = n[a].i, i[t.i] = i[n[a].i] + 1);
	}
	let a = /* @__PURE__ */ new Map();
	for (let { r: e, i: t } of n) i[t] % 2 == 0 && a.set(t, [e]);
	for (let { r: e, i: t } of n) i[t] % 2 == 1 && a.get(r[t])?.push(e);
	return [...a.values()];
}
// src/addons/vector/svgpath.ts
var I = /* @__PURE__ */ v((/* @__PURE__ */ g(((e, t, n) => {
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
		function ee(e, t) {
			let n = t[0];
			for (let r = 1; r < e; r++) n += t[r];
			return n;
		}
		function T(e) {
			return new Float64Array(e);
		}
		let E = T(4), D = T(8), O = T(12), k = T(16), A = T(4);
		function j(e, t, n, r, i, a, o) {
			let s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, T, j, M = e - i, N = n - i, P = t - a, F = r - a;
			b = M * F, f = C * M, p = f - (f - M), m = M - p, f = C * F, h = f - (f - F), g = F - h, x = m * g - (b - p * h - m * h - p * g), S = P * N, f = C * P, p = f - (f - P), m = P - p, f = C * N, h = f - (f - N), g = N - h, T = m * g - (S - p * h - m * h - p * g), _ = x - T, d = x - _, E[0] = x - (_ + d) + (d - T), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, E[1] = y - (_ + d) + (d - S), j = v + _, d = j - v, E[2] = v - (j - d) + (_ - d), E[3] = j;
			let I = ee(4, E), te = 22204460492503146e-32 * o;
			if (I >= te || -I >= te || (d = e - M, s = e - (M + d) + (d - i), d = n - N, l = n - (N + d) + (d - i), d = t - P, c = t - (P + d) + (d - a), d = r - F, u = r - (F + d) + (d - a), s === 0 && c === 0 && l === 0 && u === 0) || (te = 11093356479670487e-47 * o + 33306690738754706e-32 * Math.abs(I), I += M * u + F * s - (P * l + N * c), I >= te || -I >= te)) return I;
			b = s * F, f = C * s, p = f - (f - s), m = s - p, f = C * F, h = f - (f - F), g = F - h, x = m * g - (b - p * h - m * h - p * g), S = c * N, f = C * c, p = f - (f - c), m = c - p, f = C * N, h = f - (f - N), g = N - h, T = m * g - (S - p * h - m * h - p * g), _ = x - T, d = x - _, A[0] = x - (_ + d) + (d - T), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, A[1] = y - (_ + d) + (d - S), j = v + _, d = j - v, A[2] = v - (j - d) + (_ - d), A[3] = j;
			let ne = w(4, E, 4, A, D);
			b = M * u, f = C * M, p = f - (f - M), m = M - p, f = C * u, h = f - (f - u), g = u - h, x = m * g - (b - p * h - m * h - p * g), S = P * l, f = C * P, p = f - (f - P), m = P - p, f = C * l, h = f - (f - l), g = l - h, T = m * g - (S - p * h - m * h - p * g), _ = x - T, d = x - _, A[0] = x - (_ + d) + (d - T), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, A[1] = y - (_ + d) + (d - S), j = v + _, d = j - v, A[2] = v - (j - d) + (_ - d), A[3] = j;
			let re = w(ne, D, 4, A, O);
			b = s * u, f = C * s, p = f - (f - s), m = s - p, f = C * u, h = f - (f - u), g = u - h, x = m * g - (b - p * h - m * h - p * g), S = c * l, f = C * c, p = f - (f - c), m = c - p, f = C * l, h = f - (f - l), g = l - h, T = m * g - (S - p * h - m * h - p * g), _ = x - T, d = x - _, A[0] = x - (_ + d) + (d - T), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, A[1] = y - (_ + d) + (d - S), j = v + _, d = j - v, A[2] = v - (j - d) + (_ - d), A[3] = j;
			let ie = w(re, O, 4, A, k);
			return k[ie - 1];
		}
		function M(e, t, n, r, i, a) {
			let o = (t - a) * (n - i), s = (e - i) * (r - a), c = o - s, l = Math.abs(o + s);
			return Math.abs(c) >= 33306690738754716e-32 * l ? c : -j(e, t, n, r, i, a, l);
		}
		let N = (e, t) => e.x * t.y - e.y * t.x, P = (e, t) => e.x * t.x + e.y * t.y, F = (e, t, n) => {
			let r = M(e.x, e.y, t.x, t.y, n.x, n.y);
			return r > 0 ? -1 : +(r < 0);
		}, I = (e) => Math.sqrt(P(e, e)), te = (e, t, n) => {
			let r = {
				x: t.x - e.x,
				y: t.y - e.y
			}, i = {
				x: n.x - e.x,
				y: n.y - e.y
			};
			return N(i, r) / I(i) / I(r);
		}, ne = (e, t, n) => {
			let r = {
				x: t.x - e.x,
				y: t.y - e.y
			}, i = {
				x: n.x - e.x,
				y: n.y - e.y
			};
			return P(i, r) / I(i) / I(r);
		}, re = (e, t, n) => t.y === 0 ? null : {
			x: e.x + t.x / t.y * (n - e.y),
			y: n
		}, ie = (e, t, n) => t.x === 0 ? null : {
			x: n,
			y: e.y + t.y / t.x * (n - e.x)
		}, ae = (e, t, n, r) => {
			if (t.x === 0) return ie(n, r, e.x);
			if (r.x === 0) return ie(e, t, n.x);
			if (t.y === 0) return re(n, r, e.y);
			if (r.y === 0) return re(e, t, n.y);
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
		class L {
			static compare(e, t) {
				let n = L.comparePoints(e.point, t.point);
				return n === 0 ? (e.point !== t.point && e.link(t), e.isLeft === t.isLeft ? se.compare(e.segment, t.segment) : e.isLeft ? 1 : -1) : n;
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
						sine: te(this.point, e.point, r.point),
						cosine: ne(this.point, e.point, r.point)
					});
				};
				return (e, r) => {
					t.has(e) || n(e), t.has(r) || n(r);
					let { sine: i, cosine: a } = t.get(e), { sine: o, cosine: s } = t.get(r);
					return i >= 0 && o >= 0 ? a < s ? 1 : a > s ? -1 : 0 : i < 0 && o < 0 ? a < s ? -1 : +(a > s) : o < i ? -1 : +(o > i);
				};
			}
		}
		let oe = 0;
		class se {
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
				this.id = ++oe, this.leftSE = e, e.segment = this, e.otherSE = t, this.rightSE = t, t.segment = this, t.otherSE = e, this.rings = n, this.windings = r;
			}
			static fromRing(e, t, n) {
				let r, i, a, o = L.comparePoints(e, t);
				if (o < 0) r = e, i = t, a = 1;
				else if (o > 0) r = t, i = e, a = -1;
				else throw Error(`Tried to create degenerate segment at [${e.x}, ${e.y}]`);
				let s = new L(r, !0), c = new L(i, !1);
				return new se(s, c, [n], [a]);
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
				let f = ae(i, this.vector(), o, e.vector());
				return f === null || !h(r, f) ? null : S.round(f.x, f.y);
			}
			split(e) {
				let t = [], n = e.events !== void 0, r = new L(e, !0), i = new L(e, !1), a = this.rightSE;
				this.replaceRightSE(i), t.push(i), t.push(r);
				let o = new se(r, a, this.rings.slice(), this.windings.slice());
				return L.comparePoints(o.leftSE.point, o.rightSE.point) > 0 && o.swapEvents(), L.comparePoints(this.leftSE.point, this.rightSE.point) > 0 && this.swapEvents(), n && (r.checkForConsuming(), i.checkForConsuming()), t;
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
				let r = se.compare(t, n);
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
				switch (R.type) {
					case "union": {
						let n = e.length === 0, r = t.length === 0;
						this._isInResult = n !== r;
						break;
					}
					case "intersection": {
						let n, r;
						e.length < t.length ? (n = e.length, r = t.length) : (n = t.length, r = e.length), this._isInResult = r === R.numMultiPolys && n < r;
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
					default: throw Error(`Unrecognized operation type found ${R.type}`);
				}
				return this._isInResult;
			}
		}
		class ce {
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
					(n.x !== i.x || n.y !== i.y) && (this.segments.push(se.fromRing(i, n, this)), n.x < this.bbox.ll.x && (this.bbox.ll.x = n.x), n.y < this.bbox.ll.y && (this.bbox.ll.y = n.y), n.x > this.bbox.ur.x && (this.bbox.ur.x = n.x), n.y > this.bbox.ur.y && (this.bbox.ur.y = n.y), i = n);
				}
				(r.x !== i.x || r.y !== i.y) && this.segments.push(se.fromRing(i, r, this));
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
		class le {
			constructor(e, t) {
				if (!Array.isArray(e)) throw Error("Input geometry is not a valid Polygon or MultiPolygon");
				this.exteriorRing = new ce(e[0], this, !0), this.bbox = {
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
					let n = new ce(e[t], this, !1);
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
		class ue {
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
					let n = new le(e[t], this);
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
		class de {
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
							r.unshift(r[0].otherSE), t.push(new de(r.reverse()));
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
					t.push(new de(s));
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
					L.compare(e, n) > 0 && (e = n);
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
		class fe {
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
		class pe {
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
						if (r.isExteriorRing()) t.push(new fe(r));
						else {
							let e = r.enclosingRing();
							e.poly || t.push(new fe(e)), e.poly.addInterior(r);
						}
					}
				}
				return t;
			}
		}
		class me {
			constructor(e) {
				let t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : se.compare;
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
						e = r === null ? i : i === null || L.comparePoints(r, i) <= 0 ? r : i, this.queue.remove(t.rightSE), n.push(t.rightSE);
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
		let he = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_QUEUE_SIZE || 1e6, ge = typeof process < "u" && process.env.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS || 1e6;
		class _e {
			run(e, t, n) {
				R.type = e, S.reset();
				let r = [new ue(t, !0)];
				for (let e = 0, t = n.length; e < t; e++) r.push(new ue(n[e], !1));
				if (R.numMultiPolys = r.length, R.type === "difference") {
					let e = r[0], t = 1;
					for (; t < r.length;) g(r[t].bbox, e.bbox) === null ? r.splice(t, 1) : t++;
				}
				if (R.type === "intersection") for (let e = 0, t = r.length; e < t; e++) {
					let t = r[e];
					for (let n = e + 1, i = r.length; n < i; n++) if (g(t.bbox, r[n].bbox) === null) return [];
				}
				let i = new c(L.compare);
				for (let e = 0, t = r.length; e < t; e++) {
					let t = r[e].getSweepEvents();
					for (let e = 0, n = t.length; e < n; e++) if (i.insert(t[e]), i.size > he) throw Error("Infinite loop when putting segment endpoints in a priority queue (queue size too big).");
				}
				let a = new me(i), o = i.size, s = i.pop();
				for (; s;) {
					let e = s.key;
					if (i.size === o) {
						let t = e.segment;
						throw Error(`Unable to pop() ${e.isLeft ? "left" : "right"} SweepEvent [${e.point.x}, ${e.point.y}] from segment #${t.id} [${t.leftSE.point.x}, ${t.leftSE.point.y}] -> [${t.rightSE.point.x}, ${t.rightSE.point.y}] from queue.`);
					}
					if (i.size > he) throw Error("Infinite loop when passing sweep line over endpoints (queue size too big).");
					if (a.segments.length > ge) throw Error("Infinite loop when passing sweep line over endpoints (too many sweep line segments).");
					let t = a.process(e);
					for (let e = 0, n = t.length; e < n; e++) {
						let n = t[e];
						n.consumedBy === void 0 && i.insert(n);
					}
					o = i.size, s = i.pop();
				}
				S.reset();
				let l = de.factory(a.segments);
				return new pe(l).getGeom();
			}
		}
		let R = new _e();
		return {
			union: function(e) {
				var t = [...arguments].slice(1);
				return R.run("union", e, t);
			},
			intersection: function(e) {
				var t = [...arguments].slice(1);
				return R.run("intersection", e, t);
			},
			xor: function(e) {
				var t = [...arguments].slice(1);
				return R.run("xor", e, t);
			},
			difference: function(e) {
				var t = [...arguments].slice(1);
				return R.run("difference", e, t);
			}
		};
	}));
})))(), 1), te = {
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
function ne(e) {
	let t = [], n = /([MmLlHhVvCcSsQqTtAaZz])|([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)|([\s,]+)/y, r = 0;
	for (; r < e.length;) {
		n.lastIndex = r;
		let i = n.exec(e);
		if (!i || (r = n.lastIndex, i[1] ? t.push(i[1]) : i[2] !== void 0 && t.push(Number(i[2])), t.length > 8e5)) return null;
	}
	return t;
}
function re(e, t, n, r, i, a, o) {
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
	let ee = Math.max(1, Math.ceil(Math.abs(w) / (Math.PI / 2) - 1e-9)), T = w / ee, E = 4 / 3 * Math.tan(T / 4), D = [], O = C, k = (e) => [b + t * Math.cos(e) * c - n * Math.sin(e) * l, x + t * Math.cos(e) * l + n * Math.sin(e) * c], A = (e) => [-t * Math.sin(e) * c - n * Math.cos(e) * l, -t * Math.sin(e) * l + n * Math.cos(e) * c];
	for (let e = 0; e < ee; e++) {
		let t = O + T, n = k(O), r = e === ee - 1 ? o : k(t), i = A(O), a = A(t);
		D.push({
			t: "C",
			c1: [n[0] + E * i[0], n[1] + E * i[1]],
			c2: [r[0] - E * a[0], r[1] - E * a[1]],
			p: r
		}), O = t;
	}
	return D;
}
function ie(e) {
	if (typeof e != "string" || e.length > 2e6) return null;
	let t = ne(e);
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
			if (te[u] === void 0) return null;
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
				n.push(...re(a, e, t, r, i, o, s)), a = s;
			}
			if (s = m, c = h, n.length > 1e5) return null;
		}
	} catch {
		return null;
	}
	return n;
}
var ae = (e) => String(+e.toFixed(3)), L = (e) => `${ae(e[0])},${ae(e[1])}`, oe = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n];
function se(e, t = .25) {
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
				oe(i, s.c, 2 / 3),
				oe(s.p, s.c, 2 / 3),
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
function ce(e) {
	return e.filter((e) => e.length >= 2).map((e) => `M${e.map(L).join("L")}Z`).join("");
}
// src/addons/vector/ops.ts
var le = (e) => [...e, e[0]], ue = (e) => e.map((e) => e.map(le)), de = (e) => e.map((e) => e.map((e) => P(e))).filter((e) => e.length && e[0].length >= 3);
function fe(e, t = .25) {
	let n = ie(e);
	return n ? F(se(n, t).filter((e) => e.closed || e.ring.length >= 3).map((e) => e.ring)) : null;
}
function pe(e, t, ...n) {
	if (!t.length && e !== "union") return e === "xor" ? n.reduce((e, t) => e.length ? pe("union", e, t) : t, []) : [];
	let r = ue(t), i = n.filter((e) => e.length).map(ue);
	return i.length ? de((e === "union" ? I.default.union : e === "intersect" ? I.default.intersection : e === "difference" ? I.default.difference : I.default.xor)(r, ...i)) : e === "intersect" && n.length ? [] : t;
}
function me(e, t, n) {
	let r = [];
	for (let i = 0; i < n; i++) {
		let a = i / n * Math.PI * 2;
		r.push([e[0] + t * Math.cos(a), e[1] + t * Math.sin(a)]);
	}
	return r;
}
function he(e, t, n) {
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
function ge(e, t, n = 16) {
	if (!e.length || !Number.isFinite(t) || t === 0) return e;
	let r = Math.abs(t), i = Math.max(6, Math.min(64, Math.round(n))), a = [];
	for (let t of e) for (let e of t) for (let t = 0; t < e.length; t++) {
		let n = e[t], o = e[(t + 1) % e.length], s = he(n, o, r);
		s && a.push(s), a.push(me(n, r, i));
	}
	if (!a.length) return e;
	let o;
	for (let n of [
		r * 1e-6,
		r * 1e-4,
		r * .01
	]) try {
		let r = _e(a.map((e) => [[e.map((e) => [Math.round(e[0] / n) * n, Math.round(e[1] / n) * n])]]));
		return pe(t > 0 ? "union" : "difference", e, r);
	} catch (e) {
		o = e;
	}
	throw o instanceof Error ? o : /* @__PURE__ */ Error("décalage impossible");
}
function _e(e) {
	let t = e;
	for (; t.length > 1;) {
		let e = [];
		for (let n = 0; n < t.length; n += 8) e.push(pe("union", t[n], ...t.slice(n + 1, n + 8)));
		t = e;
	}
	return t[0] ?? [];
}
function R(e, t, n) {
	let r = n[0] - t[0], i = n[1] - t[1], a = r * r + i * i;
	if (a === 0) return Math.hypot(e[0] - t[0], e[1] - t[1]);
	let o = Math.max(0, Math.min(1, ((e[0] - t[0]) * r + (e[1] - t[1]) * i) / a));
	return Math.hypot(e[0] - (t[0] + o * r), e[1] - (t[1] + o * i));
}
function ve(e, t) {
	if (e.length <= 2 || !(t > 0)) return e;
	let n = new Uint8Array(e.length);
	n[0] = n[e.length - 1] = 1;
	let r = [[0, e.length - 1]];
	for (; r.length;) {
		let [i, a] = r.pop(), o = 0, s = -1;
		for (let t = i + 1; t < a; t++) {
			let n = R(e[t], e[i], e[a]);
			n > o && (o = n, s = t);
		}
		s >= 0 && o > t && (n[s] = 1, r.push([i, s], [s, a]));
	}
	return e.filter((e, t) => n[t]);
}
function ye(e, t) {
	if (e.length <= 4 || !(t > 0)) return e;
	let n = 0, r = -1;
	for (let t = 0; t < e.length; t++) {
		let i = Math.hypot(e[t][0] - e[0][0], e[t][1] - e[0][1]);
		i > r && (r = i, n = t);
	}
	let i = ve(e.slice(0, n + 1), t), a = ve([...e.slice(n), e[0]], t), o = P([...i.slice(0, -1), ...a.slice(0, -1)]);
	return o.length >= 3 ? o : e;
}
function be(e, t) {
	return e.map((e) => e.map((e) => ye(e, t)).filter((e) => e.length >= 3 && D(e) > t * t * .01)).filter((e) => e.length && e[0].length >= 3);
}
var xe = (e) => String(+e.toFixed(3)), Se = (e) => `${xe(e[0])},${xe(e[1])}`;
function Ce(e, t) {
	let n = e.length;
	if (n < 3) return "";
	if (!(t > 0)) return `M${e.map(Se).join("L")}Z`;
	let r = "";
	for (let i = 0; i < n; i++) {
		let a = e[(i + n - 1) % n], o = e[i], s = e[(i + 1) % n], c = Math.hypot(a[0] - o[0], a[1] - o[1]), l = Math.hypot(s[0] - o[0], s[1] - o[1]), u = Math.min(t, c / 2, l / 2), d = [o[0] + (a[0] - o[0]) / (c || 1) * u, o[1] + (a[1] - o[1]) / (c || 1) * u], f = [o[0] + (s[0] - o[0]) / (l || 1) * u, o[1] + (s[1] - o[1]) / (l || 1) * u];
		r += `${i === 0 ? "M" : "L"}${Se(d)}Q${Se(o)} ${Se(f)}`;
	}
	return r + "Z";
}
var z = (e, t) => [e[0] - t[0], e[1] - t[1]], we = (e, t) => [e[0] + t[0], e[1] + t[1]], B = (e, t) => [e[0] * t, e[1] * t], Te = (e, t) => e[0] * t[0] + e[1] * t[1], Ee = (e) => {
	let t = Math.hypot(e[0], e[1]);
	return t === 0 ? [0, 0] : [e[0] / t, e[1] / t];
}, De = (e, t) => {
	let n = 1 - t;
	return [n * n * n * e[0][0] + 3 * n * n * t * e[1][0] + 3 * n * t * t * e[2][0] + t * t * t * e[3][0], n * n * n * e[0][1] + 3 * n * n * t * e[1][1] + 3 * n * t * t * e[2][1] + t * t * t * e[3][1]];
}, Oe = (e, t) => {
	let n = 1 - t;
	return [3 * n * n * (e[1][0] - e[0][0]) + 6 * n * t * (e[2][0] - e[1][0]) + 3 * t * t * (e[3][0] - e[2][0]), 3 * n * n * (e[1][1] - e[0][1]) + 6 * n * t * (e[2][1] - e[1][1]) + 3 * t * t * (e[3][1] - e[2][1])];
}, ke = (e, t) => {
	let n = 1 - t;
	return [6 * n * (e[2][0] - 2 * e[1][0] + e[0][0]) + 6 * t * (e[3][0] - 2 * e[2][0] + e[1][0]), 6 * n * (e[2][1] - 2 * e[1][1] + e[0][1]) + 6 * t * (e[3][1] - 2 * e[2][1] + e[1][1])];
};
function Ae(e) {
	let t = [0];
	for (let n = 1; n < e.length; n++) t.push(t[n - 1] + Math.hypot(e[n][0] - e[n - 1][0], e[n][1] - e[n - 1][1]));
	let n = t[t.length - 1] || 1;
	return t.map((e) => e / n);
}
var V = (e, t) => Math.hypot(e[0] - t[0], e[1] - t[1]);
function je(e, t, n, r) {
	let i = e[0], a = e[e.length - 1], o = 0, s = 0, c = 0, l = 0, u = 0;
	for (let d = 0; d < e.length; d++) {
		let f = t[d], p = 1 - f, m = B(n, 3 * p * p * f), h = B(r, 3 * p * f * f);
		o += Te(m, m), s += Te(m, h), c += Te(h, h);
		let g = z(e[d], we(B(i, p * p * p + 3 * p * p * f), B(a, 3 * p * f * f + f * f * f)));
		l += Te(m, g), u += Te(h, g);
	}
	let d = o * c - s * s, f = V(i, a), p = Math.abs(d) > 1e-12 ? (l * c - u * s) / d : NaN, m = Math.abs(d) > 1e-12 ? (o * u - s * l) / d : NaN, h = 1e-6 * f;
	return !(p > h) || !(m > h) ? p = m = f / 3 : (p = Math.min(p, f / 2), m = Math.min(m, f / 2)), [
		i,
		we(i, B(n, p)),
		we(a, B(r, m)),
		a
	];
}
function Me(e, t, n) {
	return n.map((n, r) => {
		let i = z(De(e, n), t[r]), a = Oe(e, n), o = ke(e, n), s = Te(a, a) + Te(i, o);
		return s === 0 ? n : Math.min(1, Math.max(0, n - Te(i, a) / s));
	});
}
function Ne(e, t, n) {
	let r = 0, i = Math.floor(t.length / 2);
	for (let a = 1; a < t.length - 1; a++) {
		let o = De(e, n[a]), s = (o[0] - t[a][0]) ** 2 + (o[1] - t[a][1]) ** 2;
		s > r && (r = s, i = a);
	}
	return [r, i];
}
function Pe(e, t, n, r) {
	let i = 0, a = t;
	for (;;) {
		let t = a + r;
		if (t < 0 || t >= e.length) return e[a];
		let o = V(e[a], e[t]);
		if (i + o >= n) {
			let r = o ? (n - i) / o : 0;
			return [e[a][0] + (e[t][0] - e[a][0]) * r, e[a][1] + (e[t][1] - e[a][1]) * r];
		}
		i += o, a = t;
	}
}
function Fe(e, t, n, r) {
	return Ee(z(Pe(e, t, n, r), e[t]));
}
function Ie(e, t) {
	let n = [e[0]];
	for (let r = 1; r < e.length; r++) {
		let i = e[r - 1], a = e[r], o = Math.max(1, Math.ceil(V(i, a) / t));
		for (let e = 1; e <= o; e++) n.push([i[0] + (a[0] - i[0]) * e / o, i[1] + (a[1] - i[1]) * e / o]);
	}
	return n;
}
var Le = (e) => e.reduce((t, n, r) => r ? t + V(e[r - 1], n) : 0, 0);
function Re(e, t) {
	let n = e[0], r = e[e.length - 1];
	return V(n, r) < 1e-9 ? !1 : e.every((e) => R(e, n, r) <= t);
}
var ze = 4e3;
function Be(e, t, n, r, i, a, o = 0) {
	let s = e.length, c = e[0], l = e[s - 1];
	if (s <= 2 || a.length >= ze) {
		let e = Ee(z(l, c)), t = V(c, l) / 3;
		a.push([
			c,
			we(c, B(e, t)),
			z(l, B(e, t)),
			l
		]);
		return;
	}
	let u = Ae(e), d = je(e, u, t, n), [f, p] = Ne(d, e, u);
	if (f <= r) return void a.push(d);
	if (f <= r * 16) {
		for (let i = 0; i < 6; i++) if (u = Me(d, e, u), d = je(e, u, t, n), [f, p] = Ne(d, e, u), f <= r) return void a.push(d);
	}
	if (o > 40) return void a.push(d);
	p = Math.min(s - 2, Math.max(1, p));
	let m = Math.min(i, Le(e) / 4), h = Ee(z(Pe(e, p, m, -1), Pe(e, p, m, 1)));
	h[0] === 0 && h[1] === 0 && (h = Ee(z(e[p - 1], e[p + 1]))), Be(e.slice(0, p + 1), t, h, r, i, a, o + 1), Be(e.slice(p), B(h, -1), n, r, i, a, o + 1);
}
function Ve(e, t, n) {
	let r = Ee(z(t, e)), i = Ee(z(n, t));
	return r[0] === 0 && r[1] === 0 || i[0] === 0 && i[1] === 0 ? 0 : Math.acos(Math.max(-1, Math.min(1, Te(r, i))));
}
function He(e, t, n, r) {
	let i = e.length, a = (t) => e[(t % i + i) % i], o = t ? [
		...e,
		...e,
		...e
	] : e, s = [];
	for (let e = +!t; e < (t ? i : i - 1); e++) {
		let c = t ? e + i : e, l = Ve(Pe(o, c, n, -1), a(e), Pe(o, c, n, 1));
		l >= r && s.push({
			i: e,
			a: l
		});
	}
	s.sort((e, t) => t.a - e.a);
	let c = [];
	for (let e of s) c.every((t) => V(a(t), a(e.i)) > n) && c.push(e.i);
	return c.sort((e, t) => e - t);
}
function Ue(e, t, n, r, i, a) {
	if (e.length < 2) return;
	if (e.length === 2 || Re(e, t)) {
		Be([e[0], e[e.length - 1]], [0, 0], [0, 0], 0, n, r);
		return;
	}
	let o = Le(e), s = Ie(e, Math.max(t, o / 800)), c = Math.min(n, o / 4);
	Be(s, i ?? Fe(s, 0, c, 1), a ?? Fe(s, s.length - 1, c, -1), Math.max(t, 1e-6) ** 2, n, r);
}
function We(e, t, n = !1, r = {}) {
	let i = P(e.filter((e) => Number.isFinite(e[0]) && Number.isFinite(e[1])));
	if (n && i.length > 1 && V(i[0], i[i.length - 1]) < 1e-9 && (i = i.slice(0, -1)), i.length < 2) return "";
	if (i.length === 2) return `M${Se(i[0])}L${Se(i[1])}${n ? "Z" : ""}`;
	t = Math.max(t, 1e-6);
	let a = Le(n ? [...i, i[0]] : i), o = Math.max(1e-9, Math.min(t * 4, a / 16)), s = (r.cornerDeg ?? 55) * Math.PI / 180, c = r.cornerDeg !== void 0 && r.cornerDeg >= 180 ? [] : He(i, n, o, s), l = [];
	if (!n) {
		let e = [
			0,
			...c,
			i.length - 1
		];
		for (let n = 0; n + 1 < e.length; n++) Ue(i.slice(e[n], e[n + 1] + 1), t, o, l);
	} else if (c.length) {
		let e = i.length, n = [...i.slice(c[0]), ...i.slice(0, c[0])], r = [...c.map((t) => (t - c[0] + e) % e), e], a = [...n, n[0]];
		for (let e = 0; e + 1 < r.length; e++) Ue(a.slice(r[e], r[e + 1] + 1), t, o, l);
	} else {
		let e = i.length, n = 1, r = -1;
		for (let t = 1; t < e; t++) {
			let e = V(i[t], i[0]);
			e > r && (r = e, n = t);
		}
		let a = [
			...i,
			...i,
			...i
		], s = (t) => Ee(z(Pe(a, t + e, o, 1), Pe(a, t + e, o, -1))), c = s(0), u = s(n);
		Ue(i.slice(0, n + 1), t, o, l, c, B(u, -1)), Ue([...i.slice(n), i[0]], t, o, l, u, B(c, -1));
	}
	if (!l.length) return "";
	let u = (e) => {
		let t = Ee(z(e[3], e[0])), n = V(e[0], e[3]) / 3;
		return V(e[1], we(e[0], B(t, n))) < 1e-9 && V(e[2], z(e[3], B(t, n))) < 1e-9;
	}, d = `M${Se(l[0][0])}`;
	for (let e of l) d += u(e) ? `L${Se(e[3])}` : `C${Se(e[1])} ${Se(e[2])} ${Se(e[3])}`;
	return d + (n ? "Z" : "");
}
function Ge(e, t, n = {}) {
	return e.flatMap((e) => e.map((e) => We(e, t, !0, n))).join("");
}
// src/addons/vectorize/lineart.ts
function Ke(e) {
	let t = 0, n = 0;
	for (let r = 0; r < 256; r++) t += e[r], n += r * e[r];
	let r = 0, i = 0, a = 0, o = 128;
	for (let s = 0; s < 256; s++) {
		if (r += e[s], !r) continue;
		let c = t - r;
		if (!c) break;
		i += s * e[s];
		let l = i / r, u = (n - i) / c, d = r * c * (l - u) * (l - u);
		d > a && (a = d, o = s);
	}
	return o;
}
function qe(e, t, n, r) {
	if (!(r > .05)) return e;
	let i = Math.max(1, Math.ceil(r * 3)), a = new Float32Array(2 * i + 1), o = 0;
	for (let e = -i; e <= i; e++) o += a[e + i] = Math.exp(-(e * e) / (2 * r * r));
	for (let e = 0; e < a.length; e++) a[e] /= o;
	let s = new Float32Array(t * n);
	for (let r = 0; r < n; r++) {
		let n = r * t;
		for (let r = 0; r < t; r++) {
			let o = 0;
			for (let s = -i; s <= i; s++) o += a[s + i] * e[n + Math.min(t - 1, Math.max(0, r + s))];
			s[n + r] = o;
		}
	}
	for (let r = 0; r < t; r++) for (let o = 0; o < n; o++) {
		let c = 0;
		for (let e = -i; e <= i; e++) c += a[e + i] * s[Math.min(n - 1, Math.max(0, o + e)) * t + r];
		e[o * t + r] = c;
	}
	return e;
}
function Je(e, t, n, r) {
	let i = /* @__PURE__ */ new Float64Array(256);
	for (let t = 0; t < e.length; t++) i[Math.max(0, Math.min(255, Math.round(e[t])))]++;
	let a = r.threshold >= 0 ? r.threshold : Ke(i), o = new Float32Array(t * n);
	if (!(r.adaptive > 0)) {
		for (let t = 0; t < e.length; t++) o[t] = e[t] - a;
		return {
			field: o,
			threshold: a
		};
	}
	let s = t + 1, c = new Float64Array(s * (n + 1));
	for (let r = 0; r < n; r++) {
		let n = 0;
		for (let i = 0; i < t; i++) n += e[r * t + i], c[(r + 1) * s + i + 1] = c[r * s + i + 1] + n;
	}
	let l = Math.max(1, Math.round(r.adaptive)), u = Math.max(0, Math.min(.5, r.sensitivity / 100)), d = a * .55, f = a + (255 - a) * .6;
	for (let r = 0; r < n; r++) {
		let i = Math.max(0, r - l), a = Math.min(n, r + l + 1);
		for (let n = 0; n < t; n++) {
			let p = Math.max(0, n - l), m = Math.min(t, n + l + 1), h = (c[a * s + m] - c[i * s + m] - c[a * s + p] + c[i * s + p]) / ((m - p) * (a - i)), g = Math.min(f, Math.max(d, h * (1 - u)));
			o[r * t + n] = e[r * t + n] - g;
		}
	}
	return {
		field: o,
		threshold: a
	};
}
function Ye(e, t, n) {
	let r = t + 2, i = n + 2, a = (n, a) => n <= 0 || a <= 0 || n >= r - 1 || a >= i - 1 ? 1 : e[(a - 1) * t + (n - 1)], o = (e, t) => [e - .5, t - .5], s = (e, t, n) => (t * r + e) * 2 + +!!n, c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = (e, t, n, r) => {
		let i = n === r ? .5 : Math.max(0, Math.min(1, n / (n - r)));
		return [e[0] + (t[0] - e[0]) * i, e[1] + (t[1] - e[1]) * i];
	};
	for (let e = 0; e < i - 1; e++) for (let t = 0; t < r - 1; t++) {
		let n = [
			a(t, e),
			a(t + 1, e),
			a(t + 1, e + 1),
			a(t, e + 1)
		], r = n.map((e) => e < 0), i = +!!r[0] | (r[1] ? 2 : 0) | (r[2] ? 4 : 0) | (r[3] ? 8 : 0);
		if (i === 0 || i === 15) continue;
		let d = [
			o(t, e),
			o(t + 1, e),
			o(t + 1, e + 1),
			o(t, e + 1)
		], f = [
			[0, 1],
			[1, 2],
			[3, 2],
			[0, 3]
		], p = [
			s(t, e, !1),
			s(t + 1, e, !0),
			s(t, e + 1, !1),
			s(t, e, !0)
		], m = (e) => u(d[f[e][0]], d[f[e][1]], n[f[e][0]], n[f[e][1]]), h, g = (e) => [
			[0, 3],
			[0, 1],
			[1, 2],
			[2, 3]
		][e].concat(e), _ = r.filter(Boolean).length;
		if (_ === 1 || _ === 3) h = [g(r.findIndex((e) => e === (_ === 1)))];
		else if (i === 5 || i === 10) {
			let e = (n[0] + n[1] + n[2] + n[3]) / 4 < 0;
			h = [
				0,
				1,
				2,
				3
			].filter((t) => r[t] !== e).map(g);
		} else h = r[0] === r[1] ? [[
			3,
			1,
			0
		]] : [[
			0,
			2,
			0
		]];
		for (let [e, t, n] of h) {
			let i = e, a = t, o = m(i), s = m(a), u = d[n];
			(s[0] - o[0]) * (u[1] - o[1]) - (s[1] - o[1]) * (u[0] - o[0]) < 0 !== r[n] && ([i, a] = [a, i]), c.set(p[i], p[a]), l.has(p[i]) || l.set(p[i], m(i)), l.has(p[a]) || l.set(p[a], m(a));
		}
	}
	let d = [], f = /* @__PURE__ */ new Set();
	for (let e of c.keys()) {
		if (f.has(e)) continue;
		let t = [], n = e;
		for (; n !== void 0 && !f.has(n);) f.add(n), t.push(l.get(n)), n = c.get(n);
		t.length >= 3 && d.push(t);
	}
	return d;
}
function Xe(e, t) {
	let n = e.length, r = (e) => (Math.round(e * 10) / 10).toString();
	if (n < 3) return "";
	let i = (t) => {
		let r = e[(t - 1 + n) % n], i = e[t], a = e[(t + 1) % n], o = [i[0] - r[0], i[1] - r[1]], s = [a[0] - i[0], a[1] - i[1]], c = Math.hypot(o[0], o[1]), l = Math.hypot(s[0], s[1]);
		return !c || !l ? 0 : Math.acos(Math.max(-1, Math.min(1, (o[0] * s[0] + o[1] * s[1]) / (c * l)))) * 180 / Math.PI;
	}, a = e.map((e, n) => i(n) >= t), o = `M${r(e[0][0])} ${r(e[0][1])}`;
	for (let t = 0; t < n; t++) {
		let i = e[(t - 1 + n) % n], s = e[t], c = e[(t + 1) % n], l = e[(t + 2) % n], u = a[t] ? [s[0] + (c[0] - s[0]) / 3, s[1] + (c[1] - s[1]) / 3] : [s[0] + (c[0] - i[0]) / 6, s[1] + (c[1] - i[1]) / 6], d = (t + 1) % n, f = a[d] ? [c[0] - (c[0] - s[0]) / 3, c[1] - (c[1] - s[1]) / 3] : [c[0] - (l[0] - s[0]) / 6, c[1] - (l[1] - s[1]) / 6];
		o += a[t] && a[d] ? `L${r(c[0])} ${r(c[1])}` : `C${r(u[0])} ${r(u[1])} ${r(f[0])} ${r(f[1])} ${r(c[0])} ${r(c[1])}`;
	}
	return o + "Z";
}
var Ze = (e) => `M${e.map((e) => `${Math.round(e[0] * 10) / 10} ${Math.round(e[1] * 10) / 10}`).join("L")}Z`;
function Qe(e, t = {}) {
	let { width: n, height: r, data: i } = e, a = new Float32Array(n * r);
	for (let e = 0; e < n * r; e++) {
		let n = i[e * 4 + 3] / 255, r = (.299 * i[e * 4] + .587 * i[e * 4 + 1] + .114 * i[e * 4 + 2]) * n + 255 * (1 - n);
		a[e] = t.invert ? 255 - r : r;
	}
	qe(a, n, r, Math.max(0, Math.min(4, t.blur ?? 1)));
	let { field: o, threshold: s } = Je(a, n, r, {
		threshold: t.threshold ?? -1,
		adaptive: Math.max(0, t.adaptive ?? 0),
		sensitivity: t.sensitivity ?? 12
	}), c = Ye(o, n, r), l = Math.max(0, t.minArea ?? 8), u = Math.max(0, t.minHole ?? t.minArea ?? 8), d = [], f = [];
	for (let e of c) {
		let i = E(e);
		if (i < 0) {
			if (-i < l) continue;
			let a = $e(e);
			if (t.clearBorder && (a[0] <= 1 || a[1] <= 1 || a[2] >= n - 1 || a[3] >= r - 1)) continue;
			d.push({
				r: e,
				a: -i,
				box: a
			});
		} else i >= u && f.push({
			r: e,
			a: i
		});
	}
	let p = f.filter((e) => {
		let t = e.r[0];
		return d.some((n) => n.a > e.a && t[0] >= n.box[0] && t[0] <= n.box[2] && t[1] >= n.box[1] && t[1] <= n.box[3] && N(t, n.r));
	}), m = Math.max(.05, t.tolerance ?? .5), h = Math.max(10, Math.min(175, t.corner ?? 55)), g = (e) => t.curves === !1 ? Ze(e) : Xe(e, h), _ = d.map((e) => ye(e.r, m)).filter((e) => e.length >= 3), v = p.map((e) => ye(e.r, m)).filter((e) => e.length >= 3), y = [..._, ...v].map(g).join(""), b = p.reduce((e, t) => e + t.a, 0), x = {
		width: n,
		height: r,
		d: y,
		area: d.reduce((e, t) => e + t.a, 0) - b,
		rings: _.length + v.length,
		threshold: s
	};
	return t.paper && v.length && (x.paperD = v.map(g).join(""), x.paperArea = b), x;
}
function $e(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let a of e) a[0] < t && (t = a[0]), a[0] > r && (r = a[0]), a[1] < n && (n = a[1]), a[1] > i && (i = a[1]);
	return [
		t,
		n,
		r,
		i
	];
}
var et = (e) => "#" + e.map((e) => Math.round(e).toString(16).padStart(2, "0")).join("");
function tt(e) {
	let t = e >>> 0;
	return () => {
		t = t + 1831565813 >>> 0;
		let e = t;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
var nt = (e, t) => (e[0] - t[0]) ** 2 + (e[1] - t[1]) ** 2 + (e[2] - t[2]) ** 2;
function rt(e, t) {
	let n = e.width * e.height, r = Math.max(1, Math.floor(n / 3e4)), i = [];
	for (let t = 0; t < n; t += r) (e.data[t * 4 + 3] ?? 255) < 128 || i.push([
		e.data[t * 4],
		e.data[t * 4 + 1],
		e.data[t * 4 + 2]
	]);
	if (!i.length) return [];
	let a = tt(24301), o = /* @__PURE__ */ new Map(), s = 0, c = 0;
	for (let e of i) {
		let t = e[0] >> 4 << 8 | e[1] >> 4 << 4 | e[2] >> 4, n = (o.get(t) ?? 0) + 1;
		o.set(t, n), n > s && (s = n, c = t);
	}
	let l = i.find((e) => (e[0] >> 4 << 8 | e[1] >> 4 << 4 | e[2] >> 4) === c), u = [l.slice()], d = i.map((e) => nt(e, l));
	for (; u.length < t;) {
		let e = 0;
		for (let t of d) e += t;
		if (e <= 0) break;
		let t = i[0], n = Infinity;
		for (let r = 0; r < 8; r++) {
			let r = a() * e, o = 0;
			for (; o < d.length - 1 && (r -= d[o], !(r <= 0)); o++);
			let s = i[o], c = 0;
			for (let e = 0; e < i.length; e++) c += Math.min(d[e], nt(i[e], s));
			c < n && (n = c, t = s);
		}
		t = t.slice(), u.push(t);
		for (let e = 0; e < i.length; e++) d[e] = Math.min(d[e], nt(i[e], t));
	}
	for (let e = 0; e < 10; e++) {
		let e = u.map(() => [
			0,
			0,
			0,
			0
		]);
		for (let t of i) {
			let n = it(u, t[0], t[1], t[2]);
			e[n][0] += t[0], e[n][1] += t[1], e[n][2] += t[2], e[n][3]++;
		}
		let t = 0;
		if (u = u.map((n, r) => {
			if (!e[r][3]) return n;
			let i = [
				e[r][0] / e[r][3],
				e[r][1] / e[r][3],
				e[r][2] / e[r][3]
			];
			return t = Math.max(t, nt(n, i)), i;
		}), t < .25) break;
	}
	let f = [];
	for (let e of u) f.some((t) => nt(t, e) < 100) || f.push(e);
	return f;
}
function it(e, t, n, r) {
	let i = 0, a = Infinity;
	for (let o = 0; o < e.length; o++) {
		let s = e[o][0] - t, c = e[o][1] - n, l = e[o][2] - r, u = s * s + c * c + l * l;
		u < a && (a = u, i = o);
	}
	return i;
}
function at(e, t) {
	let n = new Int16Array(e.width * e.height);
	for (let r = 0; r < n.length; r++) n[r] = (e.data[r * 4 + 3] ?? 255) < 128 ? -1 : it(t, e.data[r * 4], e.data[r * 4 + 1], e.data[r * 4 + 2]);
	return n;
}
function ot(e, t, n, r, i) {
	let a = e, o = new Int32Array(i + 1);
	for (let e = 0; e < r; e++) {
		let e = new Int16Array(a.length);
		for (let r = 0; r < n; r++) for (let s = 0; s < t; s++) {
			o.fill(0);
			for (let e = -1; e <= 1; e++) for (let i = -1; i <= 1; i++) {
				let c = s + i, l = r + e;
				c < 0 || l < 0 || c >= t || l >= n || o[a[l * t + c] + 1]++;
			}
			let c = a[r * t + s], l = o[c + 1], u = c, d = -1;
			for (let e = 0; e <= i; e++) e !== c + 1 && o[e] > d && (d = o[e], u = e - 1);
			e[r * t + s] = l <= 3 && d >= l || d > l + 1 ? u : c;
		}
		a = e;
	}
	return a;
}
var st = [
	1,
	0,
	-1,
	0
], ct = [
	0,
	1,
	0,
	-1
];
function lt(e, t, n) {
	let r = t + 1, i = new Uint8Array(r * (n + 1)), a = (r, i) => r >= 0 && i >= 0 && r < t && i < n && e[i * t + r] === 1;
	for (let o = 0; o < n; o++) for (let n = 0; n < t; n++) e[o * t + n] && (a(n, o - 1) || (i[o * r + n] |= 1), a(n + 1, o) || (i[o * r + n + 1] |= 2), a(n, o + 1) || (i[(o + 1) * r + n + 1] |= 4), a(n - 1, o) || (i[(o + 1) * r + n] |= 8));
	let o = [];
	for (let e = 0; e < i.length; e++) for (; i[e];) {
		let t = i[e] & 1 ? 0 : i[e] & 2 ? 1 : i[e] & 4 ? 2 : 3, n = e % r, a = e / r | 0, s = n, c = a, l = [], u = -1;
		for (; i[c * r + s] &= ~(1 << t), t !== u && l.push([s, c]), u = t, s += st[t], c += ct[t], s !== n || c !== a;) {
			let e = i[c * r + s], n = [
				(t + 1) % 4,
				t,
				(t + 3) % 4
			].find((t) => e & 1 << t);
			if (n === void 0) break;
			t = n;
		}
		l.length >= 3 && o.push(l);
	}
	return o;
}
var ut = 3;
function dt(e) {
	let t = e.length;
	if (t < 3) return e;
	let n = (n) => {
		let r = e[n], i = e[(n + 1) % t];
		return Math.abs(i[0] - r[0]) + Math.abs(i[1] - r[1]);
	}, r = [];
	for (let i = 0; i < t; i++) {
		let a = e[i], o = e[(i + 1) % t];
		Math.min(n((i + t - 1) % t), n(i)) >= ut && r.push([a[0], a[1]]), r.push([(a[0] + o[0]) / 2, (a[1] + o[1]) / 2]);
	}
	return r;
}
var ft = (e) => String(Math.round(e * 100) / 100), pt = (e) => `${ft(e[0])} ${ft(e[1])}`;
function mt(e, t) {
	let n = e.length;
	if (n < 3) return "";
	let r = Math.max(6, 12 * t), i = e.map((t, i) => {
		let a = e[(i + n - 1) % n], o = e[(i + 1) % n], s = t[0] - a[0], c = t[1] - a[1], l = o[0] - t[0], u = o[1] - t[1], d = Math.hypot(s, c), f = Math.hypot(l, u);
		if (!d || !f) return !0;
		let p = Math.acos(Math.max(-1, Math.min(1, (s * l + c * u) / (d * f)))) * 180 / Math.PI;
		return p >= 70 || p >= 35 && Math.min(d, f) >= r;
	});
	if (i.every(Boolean)) return `M${e.map(pt).join("L")}Z`;
	let a = (t) => {
		let r = e[t % n], i = e[(t + 1) % n];
		return [(r[0] + i[0]) / 2, (r[1] + i[1]) / 2];
	}, o = `M${pt(a(n - 1))}`;
	for (let t = 0; t < n; t++) {
		let r = e[t], s = a(t + n - 1), c = a(t);
		i[t] ? o += `L${pt(r)}L${pt(c)}` : o += `Q${pt([2 * r[0] - (s[0] + c[0]) / 2, 2 * r[1] - (s[1] + c[1]) / 2])} ${pt(c)}`;
	}
	return o + "Z";
}
function ht(e) {
	if (!Array.isArray(e)) return [];
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		if (typeof r != "string") continue;
		let e = r.trim().toLowerCase();
		if (/^#[0-9a-f]{3}$/.test(e) && (e = "#" + e.slice(1).split("").map((e) => e + e).join("")), /^#[0-9a-f]{6}$/.test(e) && !n.has(e) && (n.add(e), t.push([
			1,
			3,
			5
		].map((t) => parseInt(e.slice(t, t + 2), 16))), t.length >= 32)) break;
	}
	return t;
}
function gt(e, t = {}) {
	let { width: n, height: r } = e;
	if (t.mode === "lineart") {
		if (!(n > 0 && r > 0) || n * r > 9e6) throw Error("taille d'image invalide ou trop grande");
		let i = ht([t.lineart?.ink ?? "#000000"])[0] ?? [
			0,
			0,
			0
		], a = Qe(e, {
			tolerance: t.tolerance,
			minArea: t.minArea,
			curves: t.curves,
			...t.lineart
		}), o = et(i), s = a.d.length > (t.maxChars ?? 4e6), c = t.lineart?.paper ? et(ht([t.lineart.paper])[0] ?? [
			255,
			255,
			255
		]) : "", l = a.d && !s ? [{
			color: o,
			d: a.d,
			area: a.area
		}] : [];
		return l.length && c && a.paperD && l.unshift({
			color: c,
			d: a.paperD,
			area: a.paperArea ?? 0
		}), {
			width: n,
			height: r,
			layers: l,
			palette: [o, c || "#ffffff"],
			truncated: s
		};
	}
	if (!(n > 0 && r > 0) || n * r > 2e6) throw Error("taille d'image invalide ou trop grande");
	let i = Math.max(2, Math.min(32, Math.round(t.colors ?? 8))), a = Math.max(.1, t.tolerance ?? 1), o = Math.max(0, t.minArea ?? 4), s = t.maxChars ?? 15e5, c = ht(t.palette), l = c.length ? c : rt(e, i);
	if (!l.length) return {
		width: n,
		height: r,
		layers: [],
		palette: [],
		truncated: !1
	};
	let u = at(e, l);
	(t.denoise ?? 1) > 0 && (u = ot(u, n, r, Math.min(3, Math.round(t.denoise ?? 1)), l.length));
	let d = Array(l.length).fill(0);
	for (let e of u) e >= 0 && d[e]++;
	let f = l.map((e, t) => t).filter((e) => d[e] > 0).sort((e, t) => d[t] - d[e]), p = t.stack !== !1, m = [], h = 0, g = !1;
	for (let e = 0; e < f.length; e++) {
		let i = new Set(p ? f.slice(e) : [f[e]]), c = new Uint8Array(n * r);
		for (let e = 0; e < c.length; e++) u[e] >= 0 && i.has(u[e]) && (c[e] = 1);
		let d = F(lt(c, n, r));
		if (d = d.filter((e) => k([e]) >= o), !d.length || (d = d.map((e) => e.map((e) => ye(dt(e), a)).filter((e) => e.length >= 3 && D(e) > .25)).filter((e) => e.length), !d.length)) continue;
		let _ = d.flatMap((e) => e), v = t.curves ? _.map((e) => mt(e, a)).join("") : ce(_);
		if (v) {
			if (h += v.length, h > s) {
				g = !0;
				break;
			}
			m.push({
				color: et(l[f[e]]),
				d: v,
				area: k(d)
			});
		}
	}
	return {
		width: n,
		height: r,
		layers: m,
		palette: f.map((e) => et(l[e])),
		truncated: g
	};
}
function _t(e, t) {
	let n = e.layers.map((e) => `<path fill="${e.color}" fill-rule="evenodd" d="${e.d}"/>`).join(""), r = t && t.width > 0 && t.height > 0 ? ` width="${Math.round(t.width)}" height="${Math.round(t.height)}"` : "";
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${e.width} ${e.height}"${r}>${n}</svg>`;
}
// src/addons/vectorize/worker-source.ts
var vt = "\"use strict\";(()=>{var ae=Object.create;var Qt=Object.defineProperty;var pe=Object.getOwnPropertyDescriptor;var ge=Object.getOwnPropertyNames;var me=Object.getPrototypeOf,xe=Object.prototype.hasOwnProperty;var ye=(l,s)=>()=>{try{return s||l((s={exports:{}}).exports,s),s.exports}catch(u){throw s=0,u}};var de=(l,s,u,p)=>{if(s&&typeof s==\"object\"||typeof s==\"function\")for(let m of ge(s))!xe.call(l,m)&&m!==u&&Qt(l,m,{get:()=>s[m],enumerable:!(p=pe(s,m))||p.enumerable});return l};var be=(l,s,u)=>(u=l!=null?ae(me(l)):{},de(s||!l||!l.__esModule?Qt(u,\"default\",{value:l,enumerable:!0}):u,l));var Zt=ye((At,It)=>{(function(l,s){typeof At==\"object\"&&typeof It<\"u\"?It.exports=s():typeof define==\"function\"&&define.amd?define(s):(l=typeof globalThis<\"u\"?globalThis:l||self,l.polygonClipping=s())})(At,(function(){\"use strict\";function l(o,t){var e={label:0,sent:function(){if(r[0]&1)throw r[1];return r[1]},trys:[],ops:[]},n,i,r,f;return f={next:h(0),throw:h(1),return:h(2)},typeof Symbol==\"function\"&&(f[Symbol.iterator]=function(){return this}),f;function h(g){return function(R){return x([g,R])}}function x(g){if(n)throw new TypeError(\"Generator is already executing.\");for(;e;)try{if(n=1,i&&(r=g[0]&2?i.return:g[0]?i.throw||((r=i.return)&&r.call(i),0):i.next)&&!(r=r.call(i,g[1])).done)return r;switch(i=0,r&&(g=[g[0]&2,r.value]),g[0]){case 0:case 1:r=g;break;case 4:return e.label++,{value:g[1],done:!1};case 5:e.label++,i=g[1],g=[0];continue;case 7:g=e.ops.pop(),e.trys.pop();continue;default:if(r=e.trys,!(r=r.length>0&&r[r.length-1])&&(g[0]===6||g[0]===2)){e=0;continue}if(g[0]===3&&(!r||g[1]>r[0]&&g[1]<r[3])){e.label=g[1];break}if(g[0]===6&&e.label<r[1]){e.label=r[1],r=g;break}if(r&&e.label<r[2]){e.label=r[2],e.ops.push(g);break}r[2]&&e.ops.pop(),e.trys.pop();continue}g=t.call(o,e)}catch(R){g=[6,R],i=0}finally{n=r=0}if(g[0]&5)throw g[1];return{value:g[0]?g[1]:void 0,done:!0}}}var s=(function(){function o(t,e){this.next=null,this.key=t,this.data=e,this.left=null,this.right=null}return o})();function u(o,t){return o>t?1:o<t?-1:0}function p(o,t,e){for(var n=new s(null,null),i=n,r=n;;){var f=e(o,t.key);if(f<0){if(t.left===null)break;if(e(o,t.left.key)<0){var h=t.left;if(t.left=h.right,h.right=t,t=h,t.left===null)break}r.left=t,r=t,t=t.left}else if(f>0){if(t.right===null)break;if(e(o,t.right.key)>0){var h=t.right;if(t.right=h.left,h.left=t,t=h,t.right===null)break}i.right=t,i=t,t=t.right}else break}return i.right=t.left,r.left=t.right,t.left=n.right,t.right=n.left,t}function m(o,t,e,n){var i=new s(o,t);if(e===null)return i.left=i.right=null,i;e=p(o,e,n);var r=n(o,e.key);return r<0?(i.left=e.left,i.right=e,e.left=null):r>=0&&(i.right=e.right,i.left=e,e.right=null),i}function M(o,t,e){var n=null,i=null;if(t){t=p(o,t,e);var r=e(t.key,o);r===0?(n=t.left,i=t.right):r<0?(i=t.right,t.right=null,n=t):(n=t.left,t.left=null,i=t)}return{left:n,right:i}}function v(o,t,e){return t===null?o:(o===null||(t=p(o.key,t,e),t.left=o),t)}function a(o,t,e,n,i){if(o){n(\"\"+t+(e?\"\\u2514\\u2500\\u2500 \":\"\\u251C\\u2500\\u2500 \")+i(o)+`\n`);var r=t+(e?\"    \":\"\\u2502   \");o.left&&a(o.left,r,!1,n,i),o.right&&a(o.right,r,!0,n,i)}}var y=(function(){function o(t){t===void 0&&(t=u),this._root=null,this._size=0,this._comparator=t}return o.prototype.insert=function(t,e){return this._size++,this._root=m(t,e,this._root,this._comparator)},o.prototype.add=function(t,e){var n=new s(t,e);this._root===null&&(n.left=n.right=null,this._size++,this._root=n);var i=this._comparator,r=p(t,this._root,i),f=i(t,r.key);return f===0?this._root=r:(f<0?(n.left=r.left,n.right=r,r.left=null):f>0&&(n.right=r.right,n.left=r,r.right=null),this._size++,this._root=n),this._root},o.prototype.remove=function(t){this._root=this._remove(t,this._root,this._comparator)},o.prototype._remove=function(t,e,n){var i;if(e===null)return null;e=p(t,e,n);var r=n(t,e.key);return r===0?(e.left===null?i=e.right:(i=p(t,e.left,n),i.right=e.right),this._size--,i):e},o.prototype.pop=function(){var t=this._root;if(t){for(;t.left;)t=t.left;return this._root=p(t.key,this._root,this._comparator),this._root=this._remove(t.key,this._root,this._comparator),{key:t.key,data:t.data}}return null},o.prototype.findStatic=function(t){for(var e=this._root,n=this._comparator;e;){var i=n(t,e.key);if(i===0)return e;i<0?e=e.left:e=e.right}return null},o.prototype.find=function(t){return this._root&&(this._root=p(t,this._root,this._comparator),this._comparator(t,this._root.key)!==0)?null:this._root},o.prototype.contains=function(t){for(var e=this._root,n=this._comparator;e;){var i=n(t,e.key);if(i===0)return!0;i<0?e=e.left:e=e.right}return!1},o.prototype.forEach=function(t,e){for(var n=this._root,i=[],r=!1;!r;)n!==null?(i.push(n),n=n.left):i.length!==0?(n=i.pop(),t.call(e,n),n=n.right):r=!0;return this},o.prototype.range=function(t,e,n,i){for(var r=[],f=this._comparator,h=this._root,x;r.length!==0||h;)if(h)r.push(h),h=h.left;else{if(h=r.pop(),x=f(h.key,e),x>0)break;if(f(h.key,t)>=0&&n.call(i,h))return this;h=h.right}return this},o.prototype.keys=function(){var t=[];return this.forEach(function(e){var n=e.key;return t.push(n)}),t},o.prototype.values=function(){var t=[];return this.forEach(function(e){var n=e.data;return t.push(n)}),t},o.prototype.min=function(){return this._root?this.minNode(this._root).key:null},o.prototype.max=function(){return this._root?this.maxNode(this._root).key:null},o.prototype.minNode=function(t){if(t===void 0&&(t=this._root),t)for(;t.left;)t=t.left;return t},o.prototype.maxNode=function(t){if(t===void 0&&(t=this._root),t)for(;t.right;)t=t.right;return t},o.prototype.at=function(t){for(var e=this._root,n=!1,i=0,r=[];!n;)if(e)r.push(e),e=e.left;else if(r.length>0){if(e=r.pop(),i===t)return e;i++,e=e.right}else n=!0;return null},o.prototype.next=function(t){var e=this._root,n=null;if(t.right){for(n=t.right;n.left;)n=n.left;return n}for(var i=this._comparator;e;){var r=i(t.key,e.key);if(r===0)break;r<0?(n=e,e=e.left):e=e.right}return n},o.prototype.prev=function(t){var e=this._root,n=null;if(t.left!==null){for(n=t.left;n.right;)n=n.right;return n}for(var i=this._comparator;e;){var r=i(t.key,e.key);if(r===0)break;r<0?e=e.left:(n=e,e=e.right)}return n},o.prototype.clear=function(){return this._root=null,this._size=0,this},o.prototype.toList=function(){return L(this._root)},o.prototype.load=function(t,e,n){e===void 0&&(e=[]),n===void 0&&(n=!1);var i=t.length,r=this._comparator;if(n&&w(t,e,0,i-1,r),this._root===null)this._root=P(t,e,0,i),this._size=i;else{var f=b(this.toList(),S(t,e),r);i=this._size+i,this._root=B({head:f},0,i)}return this},o.prototype.isEmpty=function(){return this._root===null},Object.defineProperty(o.prototype,\"size\",{get:function(){return this._size},enumerable:!0,configurable:!0}),Object.defineProperty(o.prototype,\"root\",{get:function(){return this._root},enumerable:!0,configurable:!0}),o.prototype.toString=function(t){t===void 0&&(t=function(n){return String(n.key)});var e=[];return a(this._root,\"\",!0,function(n){return e.push(n)},t),e.join(\"\")},o.prototype.update=function(t,e,n){var i=this._comparator,r=M(t,this._root,i),f=r.left,h=r.right;i(t,e)<0?h=m(e,n,h,i):f=m(e,n,f,i),this._root=v(f,h,i)},o.prototype.split=function(t){return M(t,this._root,this._comparator)},o.prototype[Symbol.iterator]=function(){var t,e,n;return l(this,function(i){switch(i.label){case 0:t=this._root,e=[],n=!1,i.label=1;case 1:return n?[3,6]:t===null?[3,2]:(e.push(t),t=t.left,[3,5]);case 2:return e.length===0?[3,4]:(t=e.pop(),[4,t]);case 3:return i.sent(),t=t.right,[3,5];case 4:n=!0,i.label=5;case 5:return[3,1];case 6:return[2]}})},o})();function P(o,t,e,n){var i=n-e;if(i>0){var r=e+Math.floor(i/2),f=o[r],h=t[r],x=new s(f,h);return x.left=P(o,t,e,r),x.right=P(o,t,r+1,n),x}return null}function S(o,t){for(var e=new s(null,null),n=e,i=0;i<o.length;i++)n=n.next=new s(o[i],t[i]);return n.next=null,e.next}function L(o){for(var t=o,e=[],n=!1,i=new s(null,null),r=i;!n;)t?(e.push(t),t=t.left):e.length>0?(t=r=r.next=e.pop(),t=t.right):n=!0;return r.next=null,i.next}function B(o,t,e){var n=e-t;if(n>0){var i=t+Math.floor(n/2),r=B(o,t,i),f=o.head;return f.left=r,o.head=o.head.next,f.right=B(o,i+1,e),f}return null}function b(o,t,e){for(var n=new s(null,null),i=n,r=o,f=t;r!==null&&f!==null;)e(r.key,f.key)<0?(i.next=r,r=r.next):(i.next=f,f=f.next),i=i.next;return r!==null?i.next=r:f!==null&&(i.next=f),n.next}function w(o,t,e,n,i){if(!(e>=n)){for(var r=o[e+n>>1],f=e-1,h=n+1;;){do f++;while(i(o[f],r)<0);do h--;while(i(o[h],r)>0);if(f>=h)break;var x=o[f];o[f]=o[h],o[h]=x,x=t[f],t[f]=t[h],t[h]=x}w(o,t,e,h,i),w(o,t,h+1,n,i)}}let _=(o,t)=>o.ll.x<=t.x&&t.x<=o.ur.x&&o.ll.y<=t.y&&t.y<=o.ur.y,I=(o,t)=>{if(t.ur.x<o.ll.x||o.ur.x<t.ll.x||t.ur.y<o.ll.y||o.ur.y<t.ll.y)return null;let e=o.ll.x<t.ll.x?t.ll.x:o.ll.x,n=o.ur.x<t.ur.x?o.ur.x:t.ur.x,i=o.ll.y<t.ll.y?t.ll.y:o.ll.y,r=o.ur.y<t.ur.y?o.ur.y:t.ur.y;return{ll:{x:e,y:i},ur:{x:n,y:r}}},A=Number.EPSILON;A===void 0&&(A=Math.pow(2,-52));let N=A*A,q=(o,t)=>{if(-A<o&&o<A&&-A<t&&t<A)return 0;let e=o-t;return e*e<N*o*t?0:o<t?-1:1};class z{constructor(){this.reset()}reset(){this.xRounder=new Q,this.yRounder=new Q}round(t,e){return{x:this.xRounder.round(t),y:this.yRounder.round(e)}}}class Q{constructor(){this.tree=new y,this.round(0)}round(t){let e=this.tree.add(t),n=this.tree.prev(e);if(n!==null&&q(e.key,n.key)===0)return this.tree.remove(t),n.key;let i=this.tree.next(e);return i!==null&&q(e.key,i.key)===0?(this.tree.remove(t),i.key):t}}let Z=new z,k=11102230246251565e-32,C=134217729,F=(3+8*k)*k;function tt(o,t,e,n,i){let r,f,h,x,g=t[0],R=n[0],c=0,d=0;R>g==R>-g?(r=g,g=t[++c]):(r=R,R=n[++d]);let E=0;if(c<o&&d<e)for(R>g==R>-g?(f=g+r,h=r-(f-g),g=t[++c]):(f=R+r,h=r-(f-R),R=n[++d]),r=f,h!==0&&(i[E++]=h);c<o&&d<e;)R>g==R>-g?(f=r+g,x=f-r,h=r-(f-x)+(g-x),g=t[++c]):(f=r+R,x=f-r,h=r-(f-x)+(R-x),R=n[++d]),r=f,h!==0&&(i[E++]=h);for(;c<o;)f=r+g,x=f-r,h=r-(f-x)+(g-x),g=t[++c],r=f,h!==0&&(i[E++]=h);for(;d<e;)f=r+R,x=f-r,h=r-(f-x)+(R-x),R=n[++d],r=f,h!==0&&(i[E++]=h);return(r!==0||E===0)&&(i[E++]=r),E}function ft(o,t){let e=t[0];for(let n=1;n<o;n++)e+=t[n];return e}function W(o){return new Float64Array(o)}let st=(3+16*k)*k,at=(2+12*k)*k,yt=(9+64*k)*k*k,lt=W(4),Et=W(8),$t=W(12),Bt=W(16),V=W(4);function Wt(o,t,e,n,i,r,f){let h,x,g,R,c,d,E,O,$,j,T,G,D,X,U,H,K,Y,nt=o-i,rt=e-i,it=t-r,ot=n-r;X=nt*ot,d=C*nt,E=d-(d-nt),O=nt-E,d=C*ot,$=d-(d-ot),j=ot-$,U=O*j-(X-E*$-O*$-E*j),H=it*rt,d=C*it,E=d-(d-it),O=it-E,d=C*rt,$=d-(d-rt),j=rt-$,K=O*j-(H-E*$-O*$-E*j),T=U-K,c=U-T,lt[0]=U-(T+c)+(c-K),G=X+T,c=G-X,D=X-(G-c)+(T-c),T=D-H,c=D-T,lt[1]=D-(T+c)+(c-H),Y=G+T,c=Y-G,lt[2]=G-(Y-c)+(T-c),lt[3]=Y;let ut=ft(4,lt),gt=at*f;if(ut>=gt||-ut>=gt||(c=o-nt,h=o-(nt+c)+(c-i),c=e-rt,g=e-(rt+c)+(c-i),c=t-it,x=t-(it+c)+(c-r),c=n-ot,R=n-(ot+c)+(c-r),h===0&&x===0&&g===0&&R===0)||(gt=yt*f+F*Math.abs(ut),ut+=nt*R+ot*h-(it*g+rt*x),ut>=gt||-ut>=gt))return ut;X=h*ot,d=C*h,E=d-(d-h),O=h-E,d=C*ot,$=d-(d-ot),j=ot-$,U=O*j-(X-E*$-O*$-E*j),H=x*rt,d=C*x,E=d-(d-x),O=x-E,d=C*rt,$=d-(d-rt),j=rt-$,K=O*j-(H-E*$-O*$-E*j),T=U-K,c=U-T,V[0]=U-(T+c)+(c-K),G=X+T,c=G-X,D=X-(G-c)+(T-c),T=D-H,c=D-T,V[1]=D-(T+c)+(c-H),Y=G+T,c=Y-G,V[2]=G-(Y-c)+(T-c),V[3]=Y;let ce=tt(4,lt,4,V,Et);X=nt*R,d=C*nt,E=d-(d-nt),O=nt-E,d=C*R,$=d-(d-R),j=R-$,U=O*j-(X-E*$-O*$-E*j),H=it*g,d=C*it,E=d-(d-it),O=it-E,d=C*g,$=d-(d-g),j=g-$,K=O*j-(H-E*$-O*$-E*j),T=U-K,c=U-T,V[0]=U-(T+c)+(c-K),G=X+T,c=G-X,D=X-(G-c)+(T-c),T=D-H,c=D-T,V[1]=D-(T+c)+(c-H),Y=G+T,c=Y-G,V[2]=G-(Y-c)+(T-c),V[3]=Y;let he=tt(ce,Et,4,V,$t);X=h*R,d=C*h,E=d-(d-h),O=h-E,d=C*R,$=d-(d-R),j=R-$,U=O*j-(X-E*$-O*$-E*j),H=x*g,d=C*x,E=d-(d-x),O=x-E,d=C*g,$=d-(d-g),j=g-$,K=O*j-(H-E*$-O*$-E*j),T=U-K,c=U-T,V[0]=U-(T+c)+(c-K),G=X+T,c=G-X,D=X-(G-c)+(T-c),T=D-H,c=D-T,V[1]=D-(T+c)+(c-H),Y=G+T,c=Y-G,V[2]=G-(Y-c)+(T-c),V[3]=Y;let fe=tt(he,$t,4,V,Bt);return Bt[fe-1]}function Jt(o,t,e,n,i,r){let f=(t-r)*(e-i),h=(o-i)*(n-r),x=f-h,g=Math.abs(f+h);return Math.abs(x)>=st*g?x:-Wt(o,t,e,n,i,r,g)}let dt=(o,t)=>o.x*t.y-o.y*t.x,Ot=(o,t)=>o.x*t.x+o.y*t.y,Ct=(o,t,e)=>{let n=Jt(o.x,o.y,t.x,t.y,e.x,e.y);return n>0?-1:n<0?1:0},bt=o=>Math.sqrt(Ot(o,o)),Kt=(o,t,e)=>{let n={x:t.x-o.x,y:t.y-o.y},i={x:e.x-o.x,y:e.y-o.y};return dt(i,n)/bt(i)/bt(n)},te=(o,t,e)=>{let n={x:t.x-o.x,y:t.y-o.y},i={x:e.x-o.x,y:e.y-o.y};return Ot(i,n)/bt(i)/bt(n)},Nt=(o,t,e)=>t.y===0?null:{x:o.x+t.x/t.y*(e-o.y),y:e},Tt=(o,t,e)=>t.x===0?null:{x:e,y:o.y+t.y/t.x*(e-o.x)},ee=(o,t,e,n)=>{if(t.x===0)return Tt(e,n,o.x);if(n.x===0)return Tt(o,t,e.x);if(t.y===0)return Nt(e,n,o.y);if(n.y===0)return Nt(o,t,e.y);let i=dt(t,n);if(i==0)return null;let r={x:e.x-o.x,y:e.y-o.y},f=dt(r,t)/i,h=dt(r,n)/i,x=o.x+h*t.x,g=e.x+f*n.x,R=o.y+h*t.y,c=e.y+f*n.y,d=(x+g)/2,E=(R+c)/2;return{x:d,y:E}};class J{static compare(t,e){let n=J.comparePoints(t.point,e.point);return n!==0?n:(t.point!==e.point&&t.link(e),t.isLeft!==e.isLeft?t.isLeft?1:-1:ct.compare(t.segment,e.segment))}static comparePoints(t,e){return t.x<e.x?-1:t.x>e.x?1:t.y<e.y?-1:t.y>e.y?1:0}constructor(t,e){t.events===void 0?t.events=[this]:t.events.push(this),this.point=t,this.isLeft=e}link(t){if(t.point===this.point)throw new Error(\"Tried to link already linked events\");let e=t.point.events;for(let n=0,i=e.length;n<i;n++){let r=e[n];this.point.events.push(r),r.point=this.point}this.checkForConsuming()}checkForConsuming(){let t=this.point.events.length;for(let e=0;e<t;e++){let n=this.point.events[e];if(n.segment.consumedBy===void 0)for(let i=e+1;i<t;i++){let r=this.point.events[i];r.consumedBy===void 0&&n.otherSE.point.events===r.otherSE.point.events&&n.segment.consume(r.segment)}}}getAvailableLinkedEvents(){let t=[];for(let e=0,n=this.point.events.length;e<n;e++){let i=this.point.events[e];i!==this&&!i.segment.ringOut&&i.segment.isInResult()&&t.push(i)}return t}getLeftmostComparator(t){let e=new Map,n=i=>{let r=i.otherSE;e.set(i,{sine:Kt(this.point,t.point,r.point),cosine:te(this.point,t.point,r.point)})};return(i,r)=>{e.has(i)||n(i),e.has(r)||n(r);let{sine:f,cosine:h}=e.get(i),{sine:x,cosine:g}=e.get(r);return f>=0&&x>=0?h<g?1:h>g?-1:0:f<0&&x<0?h<g?-1:h>g?1:0:x<f?-1:x>f?1:0}}}let ne=0;class ct{static compare(t,e){let n=t.leftSE.point.x,i=e.leftSE.point.x,r=t.rightSE.point.x,f=e.rightSE.point.x;if(f<n)return 1;if(r<i)return-1;let h=t.leftSE.point.y,x=e.leftSE.point.y,g=t.rightSE.point.y,R=e.rightSE.point.y;if(n<i){if(x<h&&x<g)return 1;if(x>h&&x>g)return-1;let c=t.comparePoint(e.leftSE.point);if(c<0)return 1;if(c>0)return-1;let d=e.comparePoint(t.rightSE.point);return d!==0?d:-1}if(n>i){if(h<x&&h<R)return-1;if(h>x&&h>R)return 1;let c=e.comparePoint(t.leftSE.point);if(c!==0)return c;let d=t.comparePoint(e.rightSE.point);return d<0?1:d>0?-1:1}if(h<x)return-1;if(h>x)return 1;if(r<f){let c=e.comparePoint(t.rightSE.point);if(c!==0)return c}if(r>f){let c=t.comparePoint(e.rightSE.point);if(c<0)return 1;if(c>0)return-1}if(r!==f){let c=g-h,d=r-n,E=R-x,O=f-i;if(c>d&&E<O)return 1;if(c<d&&E>O)return-1}return r>f?1:r<f||g<R?-1:g>R?1:t.id<e.id?-1:t.id>e.id?1:0}constructor(t,e,n,i){this.id=++ne,this.leftSE=t,t.segment=this,t.otherSE=e,this.rightSE=e,e.segment=this,e.otherSE=t,this.rings=n,this.windings=i}static fromRing(t,e,n){let i,r,f,h=J.comparePoints(t,e);if(h<0)i=t,r=e,f=1;else if(h>0)i=e,r=t,f=-1;else throw new Error(`Tried to create degenerate segment at [${t.x}, ${t.y}]`);let x=new J(i,!0),g=new J(r,!1);return new ct(x,g,[n],[f])}replaceRightSE(t){this.rightSE=t,this.rightSE.segment=this,this.rightSE.otherSE=this.leftSE,this.leftSE.otherSE=this.rightSE}bbox(){let t=this.leftSE.point.y,e=this.rightSE.point.y;return{ll:{x:this.leftSE.point.x,y:t<e?t:e},ur:{x:this.rightSE.point.x,y:t>e?t:e}}}vector(){return{x:this.rightSE.point.x-this.leftSE.point.x,y:this.rightSE.point.y-this.leftSE.point.y}}isAnEndpoint(t){return t.x===this.leftSE.point.x&&t.y===this.leftSE.point.y||t.x===this.rightSE.point.x&&t.y===this.rightSE.point.y}comparePoint(t){if(this.isAnEndpoint(t))return 0;let e=this.leftSE.point,n=this.rightSE.point,i=this.vector();if(e.x===n.x)return t.x===e.x?0:t.x<e.x?1:-1;let r=(t.y-e.y)/i.y,f=e.x+r*i.x;if(t.x===f)return 0;let h=(t.x-e.x)/i.x,x=e.y+h*i.y;return t.y===x?0:t.y<x?-1:1}getIntersection(t){let e=this.bbox(),n=t.bbox(),i=I(e,n);if(i===null)return null;let r=this.leftSE.point,f=this.rightSE.point,h=t.leftSE.point,x=t.rightSE.point,g=_(e,h)&&this.comparePoint(h)===0,R=_(n,r)&&t.comparePoint(r)===0,c=_(e,x)&&this.comparePoint(x)===0,d=_(n,f)&&t.comparePoint(f)===0;if(R&&g)return d&&!c?f:!d&&c?x:null;if(R)return c&&r.x===x.x&&r.y===x.y?null:r;if(g)return d&&f.x===h.x&&f.y===h.y?null:h;if(d&&c)return null;if(d)return f;if(c)return x;let E=ee(r,this.vector(),h,t.vector());return E===null||!_(i,E)?null:Z.round(E.x,E.y)}split(t){let e=[],n=t.events!==void 0,i=new J(t,!0),r=new J(t,!1),f=this.rightSE;this.replaceRightSE(r),e.push(r),e.push(i);let h=new ct(i,f,this.rings.slice(),this.windings.slice());return J.comparePoints(h.leftSE.point,h.rightSE.point)>0&&h.swapEvents(),J.comparePoints(this.leftSE.point,this.rightSE.point)>0&&this.swapEvents(),n&&(i.checkForConsuming(),r.checkForConsuming()),e}swapEvents(){let t=this.rightSE;this.rightSE=this.leftSE,this.leftSE=t,this.leftSE.isLeft=!0,this.rightSE.isLeft=!1;for(let e=0,n=this.windings.length;e<n;e++)this.windings[e]*=-1}consume(t){let e=this,n=t;for(;e.consumedBy;)e=e.consumedBy;for(;n.consumedBy;)n=n.consumedBy;let i=ct.compare(e,n);if(i!==0){if(i>0){let r=e;e=n,n=r}if(e.prev===n){let r=e;e=n,n=r}for(let r=0,f=n.rings.length;r<f;r++){let h=n.rings[r],x=n.windings[r],g=e.rings.indexOf(h);g===-1?(e.rings.push(h),e.windings.push(x)):e.windings[g]+=x}n.rings=null,n.windings=null,n.consumedBy=e,n.leftSE.consumedBy=e.leftSE,n.rightSE.consumedBy=e.rightSE}}prevInResult(){return this._prevInResult!==void 0?this._prevInResult:(this.prev?this.prev.isInResult()?this._prevInResult=this.prev:this._prevInResult=this.prev.prevInResult():this._prevInResult=null,this._prevInResult)}beforeState(){if(this._beforeState!==void 0)return this._beforeState;if(!this.prev)this._beforeState={rings:[],windings:[],multiPolys:[]};else{let t=this.prev.consumedBy||this.prev;this._beforeState=t.afterState()}return this._beforeState}afterState(){if(this._afterState!==void 0)return this._afterState;let t=this.beforeState();this._afterState={rings:t.rings.slice(0),windings:t.windings.slice(0),multiPolys:[]};let e=this._afterState.rings,n=this._afterState.windings,i=this._afterState.multiPolys;for(let h=0,x=this.rings.length;h<x;h++){let g=this.rings[h],R=this.windings[h],c=e.indexOf(g);c===-1?(e.push(g),n.push(R)):n[c]+=R}let r=[],f=[];for(let h=0,x=e.length;h<x;h++){if(n[h]===0)continue;let g=e[h],R=g.poly;if(f.indexOf(R)===-1)if(g.isExterior)r.push(R);else{f.indexOf(R)===-1&&f.push(R);let c=r.indexOf(g.poly);c!==-1&&r.splice(c,1)}}for(let h=0,x=r.length;h<x;h++){let g=r[h].multiPoly;i.indexOf(g)===-1&&i.push(g)}return this._afterState}isInResult(){if(this.consumedBy)return!1;if(this._isInResult!==void 0)return this._isInResult;let t=this.beforeState().multiPolys,e=this.afterState().multiPolys;switch(et.type){case\"union\":{let n=t.length===0,i=e.length===0;this._isInResult=n!==i;break}case\"intersection\":{let n,i;t.length<e.length?(n=t.length,i=e.length):(n=e.length,i=t.length),this._isInResult=i===et.numMultiPolys&&n<i;break}case\"xor\":{let n=Math.abs(t.length-e.length);this._isInResult=n%2===1;break}case\"difference\":{let n=i=>i.length===1&&i[0].isSubject;this._isInResult=n(t)!==n(e);break}default:throw new Error(`Unrecognized operation type found ${et.type}`)}return this._isInResult}}class jt{constructor(t,e,n){if(!Array.isArray(t)||t.length===0)throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");if(this.poly=e,this.isExterior=n,this.segments=[],typeof t[0][0]!=\"number\"||typeof t[0][1]!=\"number\")throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");let i=Z.round(t[0][0],t[0][1]);this.bbox={ll:{x:i.x,y:i.y},ur:{x:i.x,y:i.y}};let r=i;for(let f=1,h=t.length;f<h;f++){if(typeof t[f][0]!=\"number\"||typeof t[f][1]!=\"number\")throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");let x=Z.round(t[f][0],t[f][1]);x.x===r.x&&x.y===r.y||(this.segments.push(ct.fromRing(r,x,this)),x.x<this.bbox.ll.x&&(this.bbox.ll.x=x.x),x.y<this.bbox.ll.y&&(this.bbox.ll.y=x.y),x.x>this.bbox.ur.x&&(this.bbox.ur.x=x.x),x.y>this.bbox.ur.y&&(this.bbox.ur.y=x.y),r=x)}(i.x!==r.x||i.y!==r.y)&&this.segments.push(ct.fromRing(r,i,this))}getSweepEvents(){let t=[];for(let e=0,n=this.segments.length;e<n;e++){let i=this.segments[e];t.push(i.leftSE),t.push(i.rightSE)}return t}}class re{constructor(t,e){if(!Array.isArray(t))throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");this.exteriorRing=new jt(t[0],this,!0),this.bbox={ll:{x:this.exteriorRing.bbox.ll.x,y:this.exteriorRing.bbox.ll.y},ur:{x:this.exteriorRing.bbox.ur.x,y:this.exteriorRing.bbox.ur.y}},this.interiorRings=[];for(let n=1,i=t.length;n<i;n++){let r=new jt(t[n],this,!1);r.bbox.ll.x<this.bbox.ll.x&&(this.bbox.ll.x=r.bbox.ll.x),r.bbox.ll.y<this.bbox.ll.y&&(this.bbox.ll.y=r.bbox.ll.y),r.bbox.ur.x>this.bbox.ur.x&&(this.bbox.ur.x=r.bbox.ur.x),r.bbox.ur.y>this.bbox.ur.y&&(this.bbox.ur.y=r.bbox.ur.y),this.interiorRings.push(r)}this.multiPoly=e}getSweepEvents(){let t=this.exteriorRing.getSweepEvents();for(let e=0,n=this.interiorRings.length;e<n;e++){let i=this.interiorRings[e].getSweepEvents();for(let r=0,f=i.length;r<f;r++)t.push(i[r])}return t}}class Ft{constructor(t,e){if(!Array.isArray(t))throw new Error(\"Input geometry is not a valid Polygon or MultiPolygon\");try{typeof t[0][0][0]==\"number\"&&(t=[t])}catch{}this.polys=[],this.bbox={ll:{x:Number.POSITIVE_INFINITY,y:Number.POSITIVE_INFINITY},ur:{x:Number.NEGATIVE_INFINITY,y:Number.NEGATIVE_INFINITY}};for(let n=0,i=t.length;n<i;n++){let r=new re(t[n],this);r.bbox.ll.x<this.bbox.ll.x&&(this.bbox.ll.x=r.bbox.ll.x),r.bbox.ll.y<this.bbox.ll.y&&(this.bbox.ll.y=r.bbox.ll.y),r.bbox.ur.x>this.bbox.ur.x&&(this.bbox.ur.x=r.bbox.ur.x),r.bbox.ur.y>this.bbox.ur.y&&(this.bbox.ur.y=r.bbox.ur.y),this.polys.push(r)}this.isSubject=e}getSweepEvents(){let t=[];for(let e=0,n=this.polys.length;e<n;e++){let i=this.polys[e].getSweepEvents();for(let r=0,f=i.length;r<f;r++)t.push(i[r])}return t}}class Mt{static factory(t){let e=[];for(let n=0,i=t.length;n<i;n++){let r=t[n];if(!r.isInResult()||r.ringOut)continue;let f=null,h=r.leftSE,x=r.rightSE,g=[h],R=h.point,c=[];for(;f=h,h=x,g.push(h),h.point!==R;)for(;;){let d=h.getAvailableLinkedEvents();if(d.length===0){let $=g[0].point,j=g[g.length-1].point;throw new Error(`Unable to complete output ring starting at [${$.x}, ${$.y}]. Last matching segment found ends at [${j.x}, ${j.y}].`)}if(d.length===1){x=d[0].otherSE;break}let E=null;for(let $=0,j=c.length;$<j;$++)if(c[$].point===h.point){E=$;break}if(E!==null){let $=c.splice(E)[0],j=g.splice($.index);j.unshift(j[0].otherSE),e.push(new Mt(j.reverse()));continue}c.push({index:g.length,point:h.point});let O=h.getLeftmostComparator(f);x=d.sort(O)[0].otherSE;break}e.push(new Mt(g))}return e}constructor(t){this.events=t;for(let e=0,n=t.length;e<n;e++)t[e].segment.ringOut=this;this.poly=null}getGeom(){let t=this.events[0].point,e=[t];for(let g=1,R=this.events.length-1;g<R;g++){let c=this.events[g].point,d=this.events[g+1].point;Ct(c,t,d)!==0&&(e.push(c),t=c)}if(e.length===1)return null;let n=e[0],i=e[1];Ct(n,t,i)===0&&e.shift(),e.push(e[0]);let r=this.isExteriorRing()?1:-1,f=this.isExteriorRing()?0:e.length-1,h=this.isExteriorRing()?e.length:-1,x=[];for(let g=f;g!=h;g+=r)x.push([e[g].x,e[g].y]);return x}isExteriorRing(){if(this._isExteriorRing===void 0){let t=this.enclosingRing();this._isExteriorRing=t?!t.isExteriorRing():!0}return this._isExteriorRing}enclosingRing(){return this._enclosingRing===void 0&&(this._enclosingRing=this._calcEnclosingRing()),this._enclosingRing}_calcEnclosingRing(){let t=this.events[0];for(let i=1,r=this.events.length;i<r;i++){let f=this.events[i];J.compare(t,f)>0&&(t=f)}let e=t.segment.prevInResult(),n=e?e.prevInResult():null;for(;;){if(!e)return null;if(!n)return e.ringOut;if(n.ringOut!==e.ringOut)return n.ringOut.enclosingRing()!==e.ringOut?e.ringOut:e.ringOut.enclosingRing();e=n.prevInResult(),n=e?e.prevInResult():null}}}class zt{constructor(t){this.exteriorRing=t,t.poly=this,this.interiorRings=[]}addInterior(t){this.interiorRings.push(t),t.poly=this}getGeom(){let t=[this.exteriorRing.getGeom()];if(t[0]===null)return null;for(let e=0,n=this.interiorRings.length;e<n;e++){let i=this.interiorRings[e].getGeom();i!==null&&t.push(i)}return t}}class ie{constructor(t){this.rings=t,this.polys=this._composePolys(t)}getGeom(){let t=[];for(let e=0,n=this.polys.length;e<n;e++){let i=this.polys[e].getGeom();i!==null&&t.push(i)}return t}_composePolys(t){let e=[];for(let n=0,i=t.length;n<i;n++){let r=t[n];if(!r.poly)if(r.isExteriorRing())e.push(new zt(r));else{let f=r.enclosingRing();f.poly||e.push(new zt(f)),f.poly.addInterior(r)}}return e}}class oe{constructor(t){let e=arguments.length>1&&arguments[1]!==void 0?arguments[1]:ct.compare;this.queue=t,this.tree=new y(e),this.segments=[]}process(t){let e=t.segment,n=[];if(t.consumedBy)return t.isLeft?this.queue.remove(t.otherSE):this.tree.remove(e),n;let i=t.isLeft?this.tree.add(e):this.tree.find(e);if(!i)throw new Error(`Unable to find segment #${e.id} [${e.leftSE.point.x}, ${e.leftSE.point.y}] -> [${e.rightSE.point.x}, ${e.rightSE.point.y}] in SweepLine tree.`);let r=i,f=i,h,x;for(;h===void 0;)r=this.tree.prev(r),r===null?h=null:r.key.consumedBy===void 0&&(h=r.key);for(;x===void 0;)f=this.tree.next(f),f===null?x=null:f.key.consumedBy===void 0&&(x=f.key);if(t.isLeft){let g=null;if(h){let c=h.getIntersection(e);if(c!==null&&(e.isAnEndpoint(c)||(g=c),!h.isAnEndpoint(c))){let d=this._splitSafely(h,c);for(let E=0,O=d.length;E<O;E++)n.push(d[E])}}let R=null;if(x){let c=x.getIntersection(e);if(c!==null&&(e.isAnEndpoint(c)||(R=c),!x.isAnEndpoint(c))){let d=this._splitSafely(x,c);for(let E=0,O=d.length;E<O;E++)n.push(d[E])}}if(g!==null||R!==null){let c=null;g===null?c=R:R===null?c=g:c=J.comparePoints(g,R)<=0?g:R,this.queue.remove(e.rightSE),n.push(e.rightSE);let d=e.split(c);for(let E=0,O=d.length;E<O;E++)n.push(d[E])}n.length>0?(this.tree.remove(e),n.push(t)):(this.segments.push(e),e.prev=h)}else{if(h&&x){let g=h.getIntersection(x);if(g!==null){if(!h.isAnEndpoint(g)){let R=this._splitSafely(h,g);for(let c=0,d=R.length;c<d;c++)n.push(R[c])}if(!x.isAnEndpoint(g)){let R=this._splitSafely(x,g);for(let c=0,d=R.length;c<d;c++)n.push(R[c])}}}this.tree.remove(e)}return n}_splitSafely(t,e){this.tree.remove(t);let n=t.rightSE;this.queue.remove(n);let i=t.split(e);return i.push(n),t.consumedBy===void 0&&this.tree.add(t),i}}let Gt=typeof process<\"u\"&&process.env.POLYGON_CLIPPING_MAX_QUEUE_SIZE||1e6,se=typeof process<\"u\"&&process.env.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS||1e6;class le{run(t,e,n){et.type=t,Z.reset();let i=[new Ft(e,!0)];for(let c=0,d=n.length;c<d;c++)i.push(new Ft(n[c],!1));if(et.numMultiPolys=i.length,et.type===\"difference\"){let c=i[0],d=1;for(;d<i.length;)I(i[d].bbox,c.bbox)!==null?d++:i.splice(d,1)}if(et.type===\"intersection\")for(let c=0,d=i.length;c<d;c++){let E=i[c];for(let O=c+1,$=i.length;O<$;O++)if(I(E.bbox,i[O].bbox)===null)return[]}let r=new y(J.compare);for(let c=0,d=i.length;c<d;c++){let E=i[c].getSweepEvents();for(let O=0,$=E.length;O<$;O++)if(r.insert(E[O]),r.size>Gt)throw new Error(\"Infinite loop when putting segment endpoints in a priority queue (queue size too big).\")}let f=new oe(r),h=r.size,x=r.pop();for(;x;){let c=x.key;if(r.size===h){let E=c.segment;throw new Error(`Unable to pop() ${c.isLeft?\"left\":\"right\"} SweepEvent [${c.point.x}, ${c.point.y}] from segment #${E.id} [${E.leftSE.point.x}, ${E.leftSE.point.y}] -> [${E.rightSE.point.x}, ${E.rightSE.point.y}] from queue.`)}if(r.size>Gt)throw new Error(\"Infinite loop when passing sweep line over endpoints (queue size too big).\");if(f.segments.length>se)throw new Error(\"Infinite loop when passing sweep line over endpoints (too many sweep line segments).\");let d=f.process(c);for(let E=0,O=d.length;E<O;E++){let $=d[E];$.consumedBy===void 0&&r.insert($)}h=r.size,x=r.pop()}Z.reset();let g=Mt.factory(f.segments);return new ie(g).getGeom()}}let et=new le;var ue={union:function(o){for(var t=arguments.length,e=new Array(t>1?t-1:0),n=1;n<t;n++)e[n-1]=arguments[n];return et.run(\"union\",o,e)},intersection:function(o){for(var t=arguments.length,e=new Array(t>1?t-1:0),n=1;n<t;n++)e[n-1]=arguments[n];return et.run(\"intersection\",o,e)},xor:function(o){for(var t=arguments.length,e=new Array(t>1?t-1:0),n=1;n<t;n++)e[n-1]=arguments[n];return et.run(\"xor\",o,e)},difference:function(o){for(var t=arguments.length,e=new Array(t>1?t-1:0),n=1;n<t;n++)e[n-1]=arguments[n];return et.run(\"difference\",o,e)}};return ue}))});function vt(l){let s=0;for(let u=0,p=l.length;u<p;u++){let[m,M]=l[u],[v,a]=l[(u+1)%p];s+=m*a-v*M}return s/2}var ht=l=>Math.abs(vt(l));function Me(l){return l.reduce((s,u,p)=>s+(p===0?ht(u):-ht(u)),0)}var wt=l=>l.reduce((s,u)=>s+Me(u),0);function St(l,s){let u=!1;for(let p=0,m=s.length-1;p<s.length;m=p++){let[M,v]=s[p],[a,y]=s[m];v>l[1]!=y>l[1]&&l[0]<(a-M)*(l[1]-v)/(y-v)+M&&(u=!u)}return u}function Rt(l,s=1e-9){let u=[];for(let p of l){let m=u[u.length-1];(!m||Math.abs(m[0]-p[0])>s||Math.abs(m[1]-p[1])>s)&&u.push(p)}for(;u.length>1&&Math.abs(u[0][0]-u[u.length-1][0])<=s&&Math.abs(u[0][1]-u[u.length-1][1])<=s;)u.pop();return u}function _t(l){let s=l.map(v=>Rt(v)).filter(v=>v.length>=3&&ht(v)>1e-12),u=s.map((v,a)=>({r:v,i:a,a:ht(v)})).sort((v,a)=>a.a-v.a),p=new Array(s.length).fill(-1),m=new Array(s.length).fill(0);for(let v=0;v<u.length;v++){let a=u[v],y=-1;for(let P=v-1;P>=0;P--)St(a.r[0],u[P].r)&&(y===-1||u[P].a<u[y].a)&&(y=P);y>=0&&(p[a.i]=u[y].i,m[a.i]=m[u[y].i]+1)}let M=new Map;for(let{r:v,i:a}of u)m[a]%2===0&&M.set(a,[v]);for(let{r:v,i:a}of u)m[a]%2===1&&M.get(p[a])?.push(v);return[...M.values()]}var we=be(Zt(),1);var qt=l=>String(+l.toFixed(3)),ve=l=>`${qt(l[0])},${qt(l[1])}`;function Xt(l){return l.filter(s=>s.length>=2).map(s=>`M${s.map(ve).join(\"L\")}Z`).join(\"\")}function Pe(l,s,u){let p=u[0]-s[0],m=u[1]-s[1],M=p*p+m*m;if(M===0)return Math.hypot(l[0]-s[0],l[1]-s[1]);let v=Math.max(0,Math.min(1,((l[0]-s[0])*p+(l[1]-s[1])*m)/M));return Math.hypot(l[0]-(s[0]+v*p),l[1]-(s[1]+v*m))}function Dt(l,s){if(l.length<=2||!(s>0))return l;let u=new Uint8Array(l.length);u[0]=u[l.length-1]=1;let p=[[0,l.length-1]];for(;p.length;){let[m,M]=p.pop(),v=0,a=-1;for(let y=m+1;y<M;y++){let P=Pe(l[y],l[m],l[M]);P>v&&(v=P,a=y)}a>=0&&v>s&&(u[a]=1,p.push([m,a],[a,M]))}return l.filter((m,M)=>u[M])}function mt(l,s){if(l.length<=4||!(s>0))return l;let u=0,p=-1;for(let a=0;a<l.length;a++){let y=Math.hypot(l[a][0]-l[0][0],l[a][1]-l[0][1]);y>p&&(p=y,u=a)}let m=Dt(l.slice(0,u+1),s),M=Dt([...l.slice(u),l[0]],s),v=Rt([...m.slice(0,-1),...M.slice(0,-1)]);return v.length>=3?v:l}function Ee(l){let s=0,u=0;for(let a=0;a<256;a++)s+=l[a],u+=a*l[a];let p=0,m=0,M=0,v=128;for(let a=0;a<256;a++){if(p+=l[a],!p)continue;let y=s-p;if(!y)break;m+=a*l[a];let P=m/p,S=(u-m)/y,L=p*y*(P-S)*(P-S);L>M&&(M=L,v=a)}return v}function Se(l,s,u,p){if(!(p>.05))return l;let m=Math.max(1,Math.ceil(p*3)),M=new Float32Array(2*m+1),v=0;for(let y=-m;y<=m;y++)v+=M[y+m]=Math.exp(-(y*y)/(2*p*p));for(let y=0;y<M.length;y++)M[y]/=v;let a=new Float32Array(s*u);for(let y=0;y<u;y++){let P=y*s;for(let S=0;S<s;S++){let L=0;for(let B=-m;B<=m;B++)L+=M[B+m]*l[P+Math.min(s-1,Math.max(0,S+B))];a[P+S]=L}}for(let y=0;y<s;y++)for(let P=0;P<u;P++){let S=0;for(let L=-m;L<=m;L++)S+=M[L+m]*a[Math.min(u-1,Math.max(0,P+L))*s+y];l[P*s+y]=S}return l}function Re(l,s,u,p){let m=new Float64Array(256);for(let b=0;b<l.length;b++)m[Math.max(0,Math.min(255,Math.round(l[b])))]++;let M=p.threshold>=0?p.threshold:Ee(m),v=new Float32Array(s*u);if(!(p.adaptive>0)){for(let b=0;b<l.length;b++)v[b]=l[b]-M;return{field:v,threshold:M}}let a=s+1,y=new Float64Array(a*(u+1));for(let b=0;b<u;b++){let w=0;for(let _=0;_<s;_++)w+=l[b*s+_],y[(b+1)*a+_+1]=y[b*a+_+1]+w}let P=Math.max(1,Math.round(p.adaptive)),S=Math.max(0,Math.min(.5,p.sensitivity/100)),L=M*.55,B=M+(255-M)*.6;for(let b=0;b<u;b++){let w=Math.max(0,b-P),_=Math.min(u,b+P+1);for(let I=0;I<s;I++){let A=Math.max(0,I-P),N=Math.min(s,I+P+1),z=(y[_*a+N]-y[w*a+N]-y[_*a+A]+y[w*a+A])/((N-A)*(_-w)),Q=Math.min(B,Math.max(L,z*(1-S)));v[b*s+I]=l[b*s+I]-Q}}return{field:v,threshold:M}}function _e(l,s,u){let p=s+2,m=u+2,M=(b,w)=>b<=0||w<=0||b>=p-1||w>=m-1?1:l[(w-1)*s+(b-1)],v=(b,w)=>[b-.5,w-.5],a=(b,w,_)=>(w*p+b)*2+(_?1:0),y=new Map,P=new Map,S=(b,w,_,I)=>{let A=_===I?.5:Math.max(0,Math.min(1,_/(_-I)));return[b[0]+(w[0]-b[0])*A,b[1]+(w[1]-b[1])*A]};for(let b=0;b<m-1;b++)for(let w=0;w<p-1;w++){let _=[M(w,b),M(w+1,b),M(w+1,b+1),M(w,b+1)],I=_.map(F=>F<0),A=(I[0]?1:0)|(I[1]?2:0)|(I[2]?4:0)|(I[3]?8:0);if(A===0||A===15)continue;let N=[v(w,b),v(w+1,b),v(w+1,b+1),v(w,b+1)],q=[[0,1],[1,2],[3,2],[0,3]],z=[a(w,b,!1),a(w+1,b,!0),a(w,b+1,!1),a(w,b,!0)],Q=F=>S(N[q[F][0]],N[q[F][1]],_[q[F][0]],_[q[F][1]]),Z,k=F=>[[0,3],[0,1],[1,2],[2,3]][F].concat(F),C=I.filter(Boolean).length;if(C===1||C===3){let F=I.findIndex(tt=>tt===(C===1));Z=[k(F)]}else if(A===5||A===10){let F=(_[0]+_[1]+_[2]+_[3])/4<0;Z=[0,1,2,3].filter(ft=>I[ft]!==F).map(k)}else Z=I[0]===I[1]?[[3,1,0]]:[[0,2,0]];for(let[F,tt,ft]of Z){let W=F,st=tt,at=Q(W),yt=Q(st),lt=N[ft];(yt[0]-at[0])*(lt[1]-at[1])-(yt[1]-at[1])*(lt[0]-at[0])<0!==I[ft]&&([W,st]=[st,W]),y.set(z[W],z[st]),P.has(z[W])||P.set(z[W],Q(W)),P.has(z[st])||P.set(z[st],Q(st))}}let L=[],B=new Set;for(let b of y.keys()){if(B.has(b))continue;let w=[],_=b;for(;_!==void 0&&!B.has(_);)B.add(_),w.push(P.get(_)),_=y.get(_);w.length>=3&&L.push(w)}return L}function Ae(l,s){let u=l.length,p=a=>(Math.round(a*10)/10).toString();if(u<3)return\"\";let m=a=>{let y=l[(a-1+u)%u],P=l[a],S=l[(a+1)%u],L=[P[0]-y[0],P[1]-y[1]],B=[S[0]-P[0],S[1]-P[1]],b=Math.hypot(L[0],L[1]),w=Math.hypot(B[0],B[1]);return!b||!w?0:Math.acos(Math.max(-1,Math.min(1,(L[0]*B[0]+L[1]*B[1])/(b*w))))*180/Math.PI},M=l.map((a,y)=>m(y)>=s),v=`M${p(l[0][0])} ${p(l[0][1])}`;for(let a=0;a<u;a++){let y=l[(a-1+u)%u],P=l[a],S=l[(a+1)%u],L=l[(a+2)%u],B=M[a]?[P[0]+(S[0]-P[0])/3,P[1]+(S[1]-P[1])/3]:[P[0]+(S[0]-y[0])/6,P[1]+(S[1]-y[1])/6],b=(a+1)%u,w=M[b]?[S[0]-(S[0]-P[0])/3,S[1]-(S[1]-P[1])/3]:[S[0]-(L[0]-P[0])/6,S[1]-(L[1]-P[1])/6];v+=M[a]&&M[b]?`L${p(S[0])} ${p(S[1])}`:`C${p(B[0])} ${p(B[1])} ${p(w[0])} ${p(w[1])} ${p(S[0])} ${p(S[1])}`}return v+\"Z\"}var Ie=l=>`M${l.map(s=>`${Math.round(s[0]*10)/10} ${Math.round(s[1]*10)/10}`).join(\"L\")}Z`;function Ut(l,s={}){let{width:u,height:p,data:m}=l,M=new Float32Array(u*p);for(let k=0;k<u*p;k++){let C=m[k*4+3]/255,tt=(.299*m[k*4]+.587*m[k*4+1]+.114*m[k*4+2])*C+255*(1-C);M[k]=s.invert?255-tt:tt}Se(M,u,p,Math.max(0,Math.min(4,s.blur??1)));let{field:v,threshold:a}=Re(M,u,p,{threshold:s.threshold??-1,adaptive:Math.max(0,s.adaptive??0),sensitivity:s.sensitivity??12}),y=_e(v,u,p),P=Math.max(0,s.minArea??8),S=Math.max(0,s.minHole??s.minArea??8),L=[],B=[];for(let k of y){let C=vt(k);if(C<0){if(-C<P)continue;let F=ke(k);if(s.clearBorder&&(F[0]<=1||F[1]<=1||F[2]>=u-1||F[3]>=p-1))continue;L.push({r:k,a:-C,box:F})}else C>=S&&B.push({r:k,a:C})}let b=B.filter(k=>{let C=k.r[0];return L.some(F=>F.a>k.a&&C[0]>=F.box[0]&&C[0]<=F.box[2]&&C[1]>=F.box[1]&&C[1]<=F.box[3]&&St(C,F.r))}),w=Math.max(.05,s.tolerance??.5),_=Math.max(10,Math.min(175,s.corner??55)),I=k=>s.curves===!1?Ie(k):Ae(k,_),A=L.map(k=>mt(k.r,w)).filter(k=>k.length>=3),N=b.map(k=>mt(k.r,w)).filter(k=>k.length>=3),q=[...A,...N].map(I).join(\"\"),z=b.reduce((k,C)=>k+C.a,0),Q=L.reduce((k,C)=>k+C.a,0)-z,Z={width:u,height:p,d:q,area:Q,rings:A.length+N.length,threshold:a};return s.paper&&N.length&&(Z.paperD=N.map(I).join(\"\"),Z.paperArea=z),Z}function ke(l){let s=1/0,u=1/0,p=-1/0,m=-1/0;for(let M of l)M[0]<s&&(s=M[0]),M[0]>p&&(p=M[0]),M[1]<u&&(u=M[1]),M[1]>m&&(m=M[1]);return[s,u,p,m]}var Le=2e6,$e=9e6,Pt=l=>\"#\"+l.map(s=>Math.round(s).toString(16).padStart(2,\"0\")).join(\"\");function Be(l){let s=l>>>0;return()=>{s=s+1831565813>>>0;let u=s;return u=Math.imul(u^u>>>15,u|1),u^=u+Math.imul(u^u>>>7,u|61),((u^u>>>14)>>>0)/4294967296}}var xt=(l,s)=>(l[0]-s[0])**2+(l[1]-s[1])**2+(l[2]-s[2])**2;function Oe(l,s){let u=l.width*l.height,p=Math.max(1,Math.floor(u/3e4)),m=[];for(let b=0;b<u;b+=p)(l.data[b*4+3]??255)<128||m.push([l.data[b*4],l.data[b*4+1],l.data[b*4+2]]);if(!m.length)return[];let M=Be(24301),v=new Map,a=0,y=0;for(let b of m){let w=b[0]>>4<<8|b[1]>>4<<4|b[2]>>4,_=(v.get(w)??0)+1;v.set(w,_),_>a&&(a=_,y=w)}let P=m.find(b=>(b[0]>>4<<8|b[1]>>4<<4|b[2]>>4)===y),S=[P.slice()],L=m.map(b=>xt(b,P));for(;S.length<s;){let b=0;for(let I of L)b+=I;if(b<=0)break;let w=m[0],_=1/0;for(let I=0;I<8;I++){let A=M()*b,N=0;for(;N<L.length-1&&(A-=L[N],!(A<=0));N++);let q=m[N],z=0;for(let Q=0;Q<m.length;Q++)z+=Math.min(L[Q],xt(m[Q],q));z<_&&(_=z,w=q)}w=w.slice(),S.push(w);for(let I=0;I<m.length;I++)L[I]=Math.min(L[I],xt(m[I],w))}for(let b=0;b<10;b++){let w=S.map(()=>[0,0,0,0]);for(let I of m){let A=Yt(S,I[0],I[1],I[2]);w[A][0]+=I[0],w[A][1]+=I[1],w[A][2]+=I[2],w[A][3]++}let _=0;if(S=S.map((I,A)=>{if(!w[A][3])return I;let N=[w[A][0]/w[A][3],w[A][1]/w[A][3],w[A][2]/w[A][3]];return _=Math.max(_,xt(I,N)),N}),_<.25)break}let B=[];for(let b of S)B.some(w=>xt(w,b)<100)||B.push(b);return B}function Yt(l,s,u,p){let m=0,M=1/0;for(let v=0;v<l.length;v++){let a=l[v][0]-s,y=l[v][1]-u,P=l[v][2]-p,S=a*a+y*y+P*P;S<M&&(M=S,m=v)}return m}function Ce(l,s){let u=new Int16Array(l.width*l.height);for(let p=0;p<u.length;p++)u[p]=(l.data[p*4+3]??255)<128?-1:Yt(s,l.data[p*4],l.data[p*4+1],l.data[p*4+2]);return u}function Ne(l,s,u,p,m){let M=l,v=new Int32Array(m+1);for(let a=0;a<p;a++){let y=new Int16Array(M.length);for(let P=0;P<u;P++)for(let S=0;S<s;S++){v.fill(0);for(let _=-1;_<=1;_++)for(let I=-1;I<=1;I++){let A=S+I,N=P+_;A<0||N<0||A>=s||N>=u||v[M[N*s+A]+1]++}let L=M[P*s+S],B=v[L+1],b=L,w=-1;for(let _=0;_<=m;_++)_!==L+1&&v[_]>w&&(w=v[_],b=_-1);y[P*s+S]=B<=3&&w>=B||w>B+1?b:L}M=y}return M}var Te=[1,0,-1,0],je=[0,1,0,-1];function Fe(l,s,u){let p=s+1,m=new Uint8Array(p*(u+1)),M=(a,y)=>a>=0&&y>=0&&a<s&&y<u&&l[y*s+a]===1;for(let a=0;a<u;a++)for(let y=0;y<s;y++)l[a*s+y]&&(M(y,a-1)||(m[a*p+y]|=1),M(y+1,a)||(m[a*p+y+1]|=2),M(y,a+1)||(m[(a+1)*p+y+1]|=4),M(y-1,a)||(m[(a+1)*p+y]|=8));let v=[];for(let a=0;a<m.length;a++)for(;m[a];){let y=m[a]&1?0:m[a]&2?1:m[a]&4?2:3,P=a%p,S=a/p|0,L=P,B=S,b=[],w=-1;for(;m[B*p+L]&=~(1<<y),y!==w&&b.push([L,B]),w=y,L+=Te[y],B+=je[y],!(L===P&&B===S);){let _=m[B*p+L],A=[(y+1)%4,y,(y+3)%4].find(N=>_&1<<N);if(A===void 0)break;y=A}b.length>=3&&v.push(b)}return v}var ze=3;function Ge(l){let s=l.length;if(s<3)return l;let u=m=>{let M=l[m],v=l[(m+1)%s];return Math.abs(v[0]-M[0])+Math.abs(v[1]-M[1])},p=[];for(let m=0;m<s;m++){let M=l[m],v=l[(m+1)%s];Math.min(u((m+s-1)%s),u(m))>=ze&&p.push([M[0],M[1]]),p.push([(M[0]+v[0])/2,(M[1]+v[1])/2])}return p}var Ht=l=>String(Math.round(l*100)/100),pt=l=>`${Ht(l[0])} ${Ht(l[1])}`;function Qe(l,s){let u=l.length;if(u<3)return\"\";let p=Math.max(6,12*s),m=l.map((a,y)=>{let P=l[(y+u-1)%u],S=l[(y+1)%u],L=a[0]-P[0],B=a[1]-P[1],b=S[0]-a[0],w=S[1]-a[1],_=Math.hypot(L,B),I=Math.hypot(b,w);if(!_||!I)return!0;let A=Math.acos(Math.max(-1,Math.min(1,(L*b+B*w)/(_*I))))*180/Math.PI;return A>=70||A>=35&&Math.min(_,I)>=p});if(m.every(Boolean))return`M${l.map(pt).join(\"L\")}Z`;let M=a=>{let y=l[a%u],P=l[(a+1)%u];return[(y[0]+P[0])/2,(y[1]+P[1])/2]},v=`M${pt(M(u-1))}`;for(let a=0;a<u;a++){let y=l[a],P=M(a+u-1),S=M(a);m[a]?v+=`L${pt(y)}L${pt(S)}`:v+=`Q${pt([2*y[0]-(P[0]+S[0])/2,2*y[1]-(P[1]+S[1])/2])} ${pt(S)}`}return v+\"Z\"}function kt(l){if(!Array.isArray(l))return[];let s=[],u=new Set;for(let p of l){if(typeof p!=\"string\")continue;let m=p.trim().toLowerCase();if(/^#[0-9a-f]{3}$/.test(m)&&(m=\"#\"+m.slice(1).split(\"\").map(M=>M+M).join(\"\")),!(!/^#[0-9a-f]{6}$/.test(m)||u.has(m))&&(u.add(m),s.push([1,3,5].map(M=>parseInt(m.slice(M,M+2),16))),s.length>=32))break}return s}function Vt(l,s={}){let{width:u,height:p}=l;if(s.mode===\"lineart\"){if(!(u>0&&p>0)||u*p>$e)throw new Error(\"taille d'image invalide ou trop grande\");let A=kt([s.lineart?.ink??\"#000000\"])[0]??[0,0,0],N=Ut(l,{tolerance:s.tolerance,minArea:s.minArea,curves:s.curves,...s.lineart}),q=Pt(A),z=N.d.length>(s.maxChars??4e6),Q=s.lineart?.paper?Pt(kt([s.lineart.paper])[0]??[255,255,255]):\"\",Z=N.d&&!z?[{color:q,d:N.d,area:N.area}]:[];return Z.length&&Q&&N.paperD&&Z.unshift({color:Q,d:N.paperD,area:N.paperArea??0}),{width:u,height:p,layers:Z,palette:[q,Q||\"#ffffff\"],truncated:z}}if(!(u>0&&p>0)||u*p>Le)throw new Error(\"taille d'image invalide ou trop grande\");let m=Math.max(2,Math.min(32,Math.round(s.colors??8))),M=Math.max(.1,s.tolerance??1),v=Math.max(0,s.minArea??4),a=s.maxChars??15e5,y=kt(s.palette),P=y.length?y:Oe(l,m);if(!P.length)return{width:u,height:p,layers:[],palette:[],truncated:!1};let S=Ce(l,P);(s.denoise??1)>0&&(S=Ne(S,u,p,Math.min(3,Math.round(s.denoise??1)),P.length));let L=new Array(P.length).fill(0);for(let A of S)A>=0&&L[A]++;let B=P.map((A,N)=>N).filter(A=>L[A]>0).sort((A,N)=>L[N]-L[A]),b=s.stack!==!1,w=[],_=0,I=!1;for(let A=0;A<B.length;A++){let N=new Set(b?B.slice(A):[B[A]]),q=new Uint8Array(u*p);for(let k=0;k<q.length;k++)S[k]>=0&&N.has(S[k])&&(q[k]=1);let z=_t(Fe(q,u,p));if(z=z.filter(k=>wt([k])>=v),!z.length||(z=z.map(k=>k.map(C=>mt(Ge(C),M)).filter(C=>C.length>=3&&ht(C)>.25)).filter(k=>k.length),!z.length))continue;let Q=z.flatMap(k=>k),Z=s.curves?Q.map(k=>Qe(k,M)).join(\"\"):Xt(Q);if(Z){if(_+=Z.length,_>a){I=!0;break}w.push({color:Pt(P[B[A]]),d:Z,area:wt(z)})}}return{width:u,height:p,layers:w,palette:B.map(A=>Pt(P[A])),truncated:I}}var Lt=self;Lt.onmessage=l=>{let{id:s,width:u,height:p,data:m,opts:M}=l.data;try{let v=Vt({width:u,height:p,data:new Uint8ClampedArray(m)},M);Lt.postMessage({id:s,result:v})}catch(v){Lt.postMessage({id:s,error:v instanceof Error?v.message:String(v)})}};})();", yt = class e {
	constructor(e = !0) {
		this.useWorker = e, this.worker = null, this.url = null, this.busy = null, this.seq = 0, this.engine = "main";
	}
	static supported() {
		return typeof Worker < "u" && typeof Blob < "u" && typeof URL?.createObjectURL == "function";
	}
	run(t, n) {
		if (!this.useWorker || !e.supported()) return this.main(t, n);
		this.busy && (this.busy.reject(new bt()), this.busy = null, this.stop());
		let r;
		try {
			r = this.ensure();
		} catch {
			return this.useWorker = !1, this.main(t, n);
		}
		let i = ++this.seq, a = new Uint8ClampedArray(t.data);
		return new Promise((e, o) => {
			this.busy = {
				id: i,
				reject: o
			}, r.onmessage = (t) => {
				t.data.id === i && (this.busy = null, this.engine = "worker", t.data.error ? o(Error(t.data.error)) : e(t.data.result));
			}, r.onerror = (r) => {
				r.preventDefault?.(), this.busy = null, this.stop(), this.useWorker = !1, this.main(t, n).then(e, o);
			}, r.postMessage({
				id: i,
				width: t.width,
				height: t.height,
				data: a.buffer,
				opts: n
			}, [a.buffer]);
		});
	}
	dispose() {
		this.busy?.reject(new bt()), this.busy = null, this.stop();
	}
	main(e, t) {
		this.engine = "main";
		try {
			return Promise.resolve(gt(e, t));
		} catch (e) {
			return Promise.reject(e);
		}
	}
	ensure() {
		return this.worker ||= (this.url = URL.createObjectURL(new Blob([vt], { type: "text/javascript" })), new Worker(this.url, { name: "sonic-vectorize" })), this.worker;
	}
	stop() {
		this.worker?.terminate(), this.worker = null, this.url && URL.revokeObjectURL(this.url), this.url = null;
	}
}, bt = class extends Error {
	constructor() {
		super("remplacé par un calcul plus récent"), this.name = "SupersededError";
	}
}, xt = (e, t) => ({
	x: e.x - t,
	y: e.y - t,
	w: e.w + 2 * t,
	h: e.h + 2 * t
});
function St(e, t, n = 0) {
	let r = n ? xt(t, n) : t;
	if (!e.length) return e;
	let i = j(e);
	return i.x >= r.x && i.y >= r.y && i.x + i.w <= r.x + r.w && i.y + i.h <= r.y + r.h ? e : M(i, r) ? pe("intersect", e, [[[
		[r.x, r.y],
		[r.x + r.w, r.y],
		[r.x + r.w, r.y + r.h],
		[r.x, r.y + r.h]
	]]]) : [];
}
var Ct = /^[A-Za-z0-9_.:-]{1,64}$/, wt = (e) => e.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
function Tt(e) {
	if (!e || typeof e != "object") return { error: "forme invalide" };
	let t = e, n = typeof t.d == "string" ? t.d.trim() : "";
	if (!n) return { error: "chemin `d` manquant" };
	if (!ie(n)) return { error: "chemin `d` illisible ou trop volumineux" };
	let r;
	if (t.id !== void 0) {
		if (typeof t.id != "string" || !Ct.test(t.id)) return { error: "id invalide (lettres, chiffres, _ . : -, 64 max)" };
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
var Et = class {
	constructor() {
		this.map = /* @__PURE__ */ new Map(), this.info = /* @__PURE__ */ new Map(), this.chars = 0;
	}
	get size() {
		return this.map.size;
	}
	add(e) {
		let { shape: t, error: n } = Tt(e);
		if (!t) return { error: n };
		let r = t.id;
		if (!r) {
			let e = wt(t.name) || "forme";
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
		let o = fe(t.d) ?? [];
		return this.info.set(r, {
			...a,
			bbox: j(o),
			area: k(o)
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
function H(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/vector/vector.ts
var Dt = [
	"union",
	"intersect",
	"difference",
	"xor",
	"offset",
	"simplify",
	"round",
	"fit",
	"clip"
], Ot = {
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
}, kt = (e) => ({
	...Ot,
	status: "error",
	error: e
}), At = (e, t) => ({
	status: "ready",
	d: e,
	polygons: t.length,
	bbox: j(t),
	area: k(t),
	error: null
});
function jt(e) {
	let t = e && typeof e == "object" ? e : {}, n = {};
	typeof t.op == "string" && t.op.trim() && (n.op = t.op.trim().slice(0, 40));
	let r = (e, r, i) => {
		let a = C(t[e], r, i);
		a !== void 0 && (n[e] = a);
	};
	return r("delta", -1e4, 1e4), r("tolerance", 0, 1e3), r("radius", 0, 1e4), r("segments", 3, 64), n;
}
var Mt = (e, t) => {
	let n = Object.keys(e);
	return n.length === Object.keys(t).length && n.every((n) => e[n] === t[n]);
};
function Nt(e) {
	if (typeof e == "string") return e;
	if (e && typeof e == "object") {
		let t = e;
		if (typeof t.d == "string") return t.d;
		if (t.shape && typeof t.shape.d == "string") return t.shape.d;
	}
	return "";
}
var Pt = (e) => ce(e.flatMap((e) => e));
function Ft(e, t, n, r = {}) {
	if (!Dt.includes(e)) return kt(`opération inconnue : ${e}`);
	let i = fe(t);
	if (!i) return kt("chemin a illisible");
	let a = e === "union" || e === "intersect" || e === "difference" || e === "xor", o = n ? fe(n) : [];
	if (n && !o) return kt("chemin b illisible");
	let s;
	try {
		switch (e) {
			case "union":
			case "intersect":
			case "difference":
			case "xor":
				s = pe(e, i, ...a && o ? [o] : []);
				break;
			case "offset":
				s = ge(i, r.delta ?? 1, r.segments ?? 8);
				break;
			case "simplify":
				s = be(i, r.tolerance ?? 1);
				break;
			case "clip":
				s = r.view ? St(i, r.view) : i;
				break;
			case "round": {
				let e = i.flatMap((e) => e).map((e) => Ce(e, r.radius ?? 4)).join(" ");
				return At(e, fe(e) ?? []);
			}
			case "fit": {
				let e = Ge(i, r.tolerance ?? 1);
				return At(e, fe(e) ?? []);
			}
			default: s = i;
		}
	} catch (e) {
		return kt(e instanceof Error ? e.message : "échec de l'opération");
	}
	return At(Pt(s), s);
}
var U = class extends e {
	constructor(...e) {
		super(...e), this.op = "union", this.a = "", this.b = "", this.aD = "", this.bD = "", this.delta = 1, this.tolerance = 1, this.radius = 4, this.segments = 8, this.view = "", this.control = "", this.params = "", this.outDataProvider = "", this.fromControl = {}, this.fromParams = {}, this.trigger = new S(), this.av = "", this.bv = "", this.vv = null, this.unsubs = [], this.subscribing = !1, this.result = { ...Ot };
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
		this.drop(), this.subscribing = !0, this.a && this.unsubs.push(x(this.a, (e) => {
			this.av = e, this.compute();
		})), this.b && this.unsubs.push(x(this.b, (e) => {
			this.bv = e, this.compute();
		})), this.view && this.unsubs.push(x(this.view, (e) => {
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
		})), this.trigger.reset(), this.fromControl = {}, this.fromParams = {}, this.control && this.unsubs.push(x(this.control, (e) => {
			let t = jt(e), n = !Mt(t, this.fromControl);
			this.fromControl = t, (this.trigger.feed(e) || n) && this.compute();
		})), this.params && this.unsubs.push(x(this.params, (e) => {
			let t = jt(e);
			Mt(t, this.fromParams) || (this.fromParams = t, this.compute());
		})), this.subscribing = !1, this.compute();
	}
	compute() {
		if (this.subscribing) return;
		let e = this.aD || Nt(this.av), t = this.bD || Nt(this.bv), n = this.settings(), r = e ? Ft(n.op, e, t, {
			delta: n.delta,
			tolerance: n.tolerance,
			radius: n.radius,
			segments: n.segments,
			view: this.vv
		}) : { ...Ot };
		this.result = r, this.outDataProvider && l(this.outDataProvider, r), this.dispatchEvent(new CustomEvent("vector-result", {
			detail: r,
			bubbles: !0,
			composed: !0
		}));
	}
};
H([a({ type: String })], U.prototype, "op", void 0), H([a({ type: String })], U.prototype, "a", void 0), H([a({ type: String })], U.prototype, "b", void 0), H([a({
	type: String,
	attribute: "a-d"
})], U.prototype, "aD", void 0), H([a({
	type: String,
	attribute: "b-d"
})], U.prototype, "bD", void 0), H([a({ type: Number })], U.prototype, "delta", void 0), H([a({ type: Number })], U.prototype, "tolerance", void 0), H([a({ type: Number })], U.prototype, "radius", void 0), H([a({ type: Number })], U.prototype, "segments", void 0), H([a({ type: String })], U.prototype, "view", void 0), H([a({ type: String })], U.prototype, "control", void 0), H([a({ type: String })], U.prototype, "params", void 0), H([a({
	type: String,
	attribute: "out-data-provider"
})], U.prototype, "outDataProvider", void 0), U = H([i("sonic-vector-op")], U);
var It = class extends e {
	constructor(...e) {
		super(...e), this.control = "", this.filter = "", this.outDataProvider = "", this.library = new Et(), this.trigger = new S(), this.unsub = null, this.lastError = null;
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
		this.unsub?.(), this.unsub = null, this.trigger.reset(), this.control && (this.unsub = x(this.control, (e) => this.command(e)));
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
		this.outDataProvider && l(this.outDataProvider, r), this.dispatchEvent(new CustomEvent("vector-library", {
			detail: r,
			bubbles: !0,
			composed: !0
		}));
	}
};
H([a({ type: String })], It.prototype, "control", void 0), H([a({ type: String })], It.prototype, "filter", void 0), H([a({
	type: String,
	attribute: "out-data-provider"
})], It.prototype, "outDataProvider", void 0), It = H([i("sonic-vector-library")], It);
// src/addons/vectorize/svgdoc.ts
var Lt = {
	mm: 1,
	cm: 10,
	in: 25.4,
	pt: 25.4 / 72,
	pc: 25.4 / 6,
	px: 25.4 / 96,
	q: .25,
	"": 25.4 / 96
};
function Rt(e) {
	let t = /^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*([a-z]*)\s*$/i.exec(e ?? "");
	if (!t) return null;
	let n = Lt[t[2].toLowerCase()], r = Number(t[1]);
	return n !== void 0 && r > 0 ? r * n : null;
}
var zt = 2e4, Bt = [
	1,
	0,
	0,
	1,
	0,
	0
], Vt = (e, t) => [
	e[0] * t[0] + e[2] * t[1],
	e[1] * t[0] + e[3] * t[1],
	e[0] * t[2] + e[2] * t[3],
	e[1] * t[2] + e[3] * t[3],
	e[0] * t[4] + e[2] * t[5] + e[4],
	e[1] * t[4] + e[3] * t[5] + e[5]
], Ht = (e, [t, n]) => [e[0] * t + e[2] * n + e[4], e[1] * t + e[3] * n + e[5]], Ut = (e) => Math.sqrt(Math.abs(e[0] * e[3] - e[1] * e[2])) || 1, Wt = (e) => (e.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? []).map(Number).filter(Number.isFinite);
function Gt(e) {
	let t = Bt;
	if (!e) return t;
	let n = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g, r;
	for (; r = n.exec(e);) {
		let e = Wt(r[2]), n = Bt;
		switch (r[1]) {
			case "matrix":
				e.length >= 6 && (n = [
					e[0],
					e[1],
					e[2],
					e[3],
					e[4],
					e[5]
				]);
				break;
			case "translate":
				n = [
					1,
					0,
					0,
					1,
					e[0] ?? 0,
					e[1] ?? 0
				];
				break;
			case "scale":
				n = [
					e[0] ?? 1,
					0,
					0,
					e[1] ?? e[0] ?? 1,
					0,
					0
				];
				break;
			case "rotate": {
				let t = (e[0] ?? 0) * Math.PI / 180, r = Math.cos(t), i = Math.sin(t), a = [
					r,
					i,
					-i,
					r,
					0,
					0
				];
				n = e.length >= 3 ? Vt(Vt([
					1,
					0,
					0,
					1,
					e[1],
					e[2]
				], a), [
					1,
					0,
					0,
					1,
					-e[1],
					-e[2]
				]) : a;
				break;
			}
			case "skewX":
				n = [
					1,
					0,
					Math.tan((e[0] ?? 0) * Math.PI / 180),
					1,
					0,
					0
				];
				break;
			case "skewY": n = [
				1,
				Math.tan((e[0] ?? 0) * Math.PI / 180),
				0,
				1,
				0,
				0
			];
		}
		t = Vt(t, n);
	}
	return t;
}
var Kt = {
	black: "#000000",
	white: "#ffffff",
	red: "#ff0000",
	green: "#008000",
	blue: "#0000ff",
	yellow: "#ffff00",
	gray: "#808080",
	grey: "#808080",
	silver: "#c0c0c0",
	maroon: "#800000",
	purple: "#800080",
	fuchsia: "#ff00ff",
	lime: "#00ff00",
	olive: "#808000",
	navy: "#000080",
	teal: "#008080",
	aqua: "#00ffff",
	orange: "#ffa500"
}, qt;
function Jt(e) {
	let t = e.trim().toLowerCase();
	if (!t || t === "none" || t === "transparent") return null;
	let n = (e, t, n) => "#" + [
		e,
		t,
		n
	].map((e) => Math.max(0, Math.min(255, Math.round(e))).toString(16).padStart(2, "0")).join(""), r = /^#([0-9a-f]{3,8})$/.exec(t);
	if (r) {
		let e = r[1];
		return (e.length === 3 || e.length === 4) && (e = e.split("").map((e) => e + e).join("")), e.length !== 6 && e.length !== 8 ? null : ["#" + e.slice(0, 6), e.length === 8 ? parseInt(e.slice(6, 8), 16) / 255 : 1];
	}
	if (r = /^rgba?\(([^)]*)\)$/.exec(t), r) {
		let e = r[1].split(/[\s,/]+/).filter(Boolean), t = (e) => e.endsWith("%") ? parseFloat(e) * 255 / 100 : parseFloat(e);
		if (e.length < 3) return null;
		let i = e[3] === void 0 ? 1 : e[3].endsWith("%") ? parseFloat(e[3]) / 100 : parseFloat(e[3]), a = e.slice(0, 3).map(t);
		return a.every(Number.isFinite) ? [n(a[0], a[1], a[2]), Number.isFinite(i) ? Math.max(0, Math.min(1, i)) : 1] : null;
	}
	if (r = /^hsla?\(([^)]*)\)$/.exec(t), r) {
		let e = r[1].split(/[\s,/]+/).filter(Boolean).map((e) => parseFloat(e));
		if (e.length < 3 || !e.slice(0, 3).every(Number.isFinite)) return null;
		let t = (e[0] % 360 + 360) % 360 / 60, i = e[1] / 100, a = e[2] / 100, o = (1 - Math.abs(2 * a - 1)) * i, s = o * (1 - Math.abs(t % 2 - 1)), c = a - o / 2, [l, u, d] = t < 1 ? [
			o,
			s,
			0
		] : t < 2 ? [
			s,
			o,
			0
		] : t < 3 ? [
			0,
			o,
			s
		] : t < 4 ? [
			0,
			s,
			o
		] : t < 5 ? [
			s,
			0,
			o
		] : [
			o,
			0,
			s
		];
		return [n((l + c) * 255, (u + c) * 255, (d + c) * 255), e[3] !== void 0 && Number.isFinite(e[3]) ? Math.max(0, Math.min(1, e[3])) : 1];
	}
	if (Kt[t]) return [Kt[t], 1];
	if (/^[a-z]+$/.test(t) && typeof document < "u") {
		if (qt === void 0) try {
			qt = document.createElement("canvas").getContext("2d");
		} catch {
			qt = null;
		}
		if (qt) {
			qt.fillStyle = "#010203", qt.fillStyle = t;
			let e = String(qt.fillStyle);
			if (e !== "#010203") return Jt(e);
		}
	}
	return null;
}
var Yt = [
	"fill",
	"fill-opacity",
	"fill-rule",
	"stroke",
	"stroke-opacity",
	"stroke-width",
	"color",
	"visibility"
], Xt = /* @__PURE__ */ new Set([
	...Yt,
	"opacity",
	"display"
]);
function Zt(e) {
	let t = {};
	if (!e) return t;
	for (let n of e.split(";")) {
		let e = n.indexOf(":");
		if (e < 0) continue;
		let r = n.slice(0, e).trim().toLowerCase(), i = n.slice(e + 1).replace(/!important/i, "").trim();
		Xt.has(r) && i && (t[r] = i);
	}
	return t;
}
function Qt(e) {
	let t = [], n = e.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@[^{]+\{([^{}]*\{[^{}]*\})*[^{}]*\}/g, ""), r = /([^{}]+)\{([^{}]*)\}/g, i;
	for (; (i = r.exec(n)) && t.length < 2e3;) {
		let e = Zt(i[2]);
		if (Object.keys(e).length) for (let n of i[1].split(",").map((e) => e.trim())) /^[a-z]*(?:[.#][\w-]+)*$/i.test(n) && n && t.push({
			sel: n,
			style: e
		});
	}
	return t;
}
function $t(e, t) {
	let n = /^[a-z]+/i.exec(t)?.[0];
	if (n && e.localName.toLowerCase() !== n.toLowerCase()) return !1;
	let r = (e.getAttribute("class") ?? "").split(/\s+/);
	for (let n of t.match(/[.#][\w-]+/g) ?? []) if (n[0] === "." && !r.includes(n.slice(1)) || n[0] === "#" && e.getAttribute("id") !== n.slice(1)) return !1;
	return !0;
}
var W = (e, t, n = 0) => {
	let r = parseFloat(e.getAttribute(t) ?? "");
	return Number.isFinite(r) ? r : n;
};
function en(e) {
	let t = (e) => +e.toFixed(6);
	switch (e.localName) {
		case "path": return {
			d: e.getAttribute("d") ?? "",
			closed: !0
		};
		case "rect": {
			let n = W(e, "x"), r = W(e, "y"), i = W(e, "width"), a = W(e, "height");
			if (!(i > 0 && a > 0)) return null;
			let o = e.hasAttribute("rx") ? W(e, "rx") : NaN, s = e.hasAttribute("ry") ? W(e, "ry") : NaN;
			return Number.isFinite(o) || (o = Number.isFinite(s) ? s : 0), Number.isFinite(s) || (s = o), o = Math.min(Math.max(0, o), i / 2), s = Math.min(Math.max(0, s), a / 2), !o || !s ? {
				d: `M${t(n)},${t(r)}H${t(n + i)}V${t(r + a)}H${t(n)}Z`,
				closed: !0
			} : {
				d: `M${t(n + o)},${t(r)}H${t(n + i - o)}A${t(o)},${t(s)} 0 0 1 ${t(n + i)},${t(r + s)}V${t(r + a - s)}A${t(o)},${t(s)} 0 0 1 ${t(n + i - o)},${t(r + a)}H${t(n + o)}A${t(o)},${t(s)} 0 0 1 ${t(n)},${t(r + a - s)}V${t(r + s)}A${t(o)},${t(s)} 0 0 1 ${t(n + o)},${t(r)}Z`,
				closed: !0
			};
		}
		case "circle":
		case "ellipse": {
			let n = W(e, "cx"), r = W(e, "cy"), i = e.localName === "circle" ? W(e, "r") : W(e, "rx"), a = e.localName === "circle" ? i : W(e, "ry");
			return i > 0 && a > 0 ? {
				d: `M${t(n - i)},${t(r)}A${t(i)},${t(a)} 0 1 0 ${t(n + i)},${t(r)}A${t(i)},${t(a)} 0 1 0 ${t(n - i)},${t(r)}Z`,
				closed: !0
			} : null;
		}
		case "polygon":
		case "polyline": {
			let t = Wt(e.getAttribute("points") ?? "");
			if (t.length < 4) return null;
			let n = [];
			for (let e = 0; e + 1 < t.length; e += 2) n.push(`${t[e]},${t[e + 1]}`);
			return {
				d: "M" + n.join("L") + (e.localName === "polygon" ? "Z" : ""),
				closed: e.localName === "polygon"
			};
		}
		case "line": return {
			d: `M${W(e, "x1")},${W(e, "y1")}L${W(e, "x2")},${W(e, "y2")}`,
			closed: !1
		};
	}
	return null;
}
function tn(e) {
	let t = e.map((e) => {
		let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
		for (let [a, o] of e) a < t && (t = a), a > r && (r = a), o < n && (n = o), o > i && (i = o);
		return [
			t,
			n,
			r,
			i
		];
	}), n = e.map((e) => Math.abs(E(e))), r = e.map((r, i) => e.map((e, t) => t).filter((a) => a !== i && n[a] > n[i] && t[i][0] >= t[a][0] && t[i][2] <= t[a][2] && t[i][1] >= t[a][1] && t[i][3] <= t[a][3] && N(r[0], e[a]))), i = r.map((e) => e.length), a = /* @__PURE__ */ new Map();
	return e.forEach((e, t) => {
		i[t] % 2 == 0 && a.set(t, [e]);
	}), e.forEach((e, t) => {
		if (i[t] % 2 == 0) return;
		let o = r[t].filter((e) => i[e] === i[t] - 1).sort((e, t) => n[e] - n[t])[0];
		o !== void 0 && a.get(o)?.push(e);
	}), [...a.values()];
}
function nn(e, t) {
	let n = e.filter((e) => e.length >= 3);
	if (!n.length) return [];
	if (n.length === 1) return F(n);
	try {
		if (t === "evenodd") {
			let e = [];
			try {
				e = pe("xor", [[n[0]]], ...n.slice(1).map((e) => [[e]]));
			} catch {
				e = [];
			}
			return e.length && k(e) > 0 ? e : tn(n);
		}
		let e = n.reduce((e, t) => Math.abs(E(t)) > Math.abs(E(e)) ? t : e), r = Math.sign(E(e)), i = n.filter((e) => Math.sign(E(e)) === r).map((e) => [e]), a = n.filter((e) => Math.sign(E(e)) !== r).map((e) => [e]), o = i.length > 1 ? pe("union", [i[0]], ...i.slice(1).map((e) => [e])) : [i[0]];
		return a.length ? pe("difference", o, ...a.map((e) => [e])) : o;
	} catch {
		return F(n);
	}
}
function rn(e, t, n, r) {
	let i = t / 2, a = Math.max(8, Math.min(48, Math.ceil(Math.PI / Math.acos(Math.max(-1, 1 - Math.min(n, i) / i))))), o = (e) => [Array.from({ length: a }, (t, n) => [e[0] + Math.cos(n / a * Math.PI * 2) * i, e[1] + Math.sin(n / a * Math.PI * 2) * i])], s = [];
	for (let { ring: t, closed: n } of e) {
		let e = n ? [...t, t[0]] : t;
		for (let t = 0; t < e.length && !(--r.n < 0); t++) if (s.push(o(e[t])), t + 1 < e.length) {
			let [n, r] = [e[t], e[t + 1]], a = Math.hypot(r[0] - n[0], r[1] - n[1]);
			if (a < 1e-9) continue;
			let o = -(r[1] - n[1]) / a * i, c = (r[0] - n[0]) / a * i;
			s.push([[
				[n[0] + o, n[1] + c],
				[r[0] + o, r[1] + c],
				[r[0] - o, r[1] - c],
				[n[0] - o, n[1] - c]
			]]);
		}
	}
	return s.length ? pe("union", [s[0]], ...s.slice(1).map((e) => [e])) : [];
}
function an(e, t = {}) {
	let n = {}, r = (e) => {
		n[e] = (n[e] ?? 0) + 1;
	};
	if (typeof e != "string" || !e.trim()) throw Error("SVG vide");
	if (e.length > 5e6) throw Error("SVG trop volumineux");
	let i = t.parse ? t.parse(e) : new DOMParser().parseFromString(e, "image/svg+xml"), a = i.documentElement;
	if (!a || a.localName !== "svg" || i.getElementsByTagName("parsererror").length) throw Error("SVG illisible");
	let o = Wt(a.getAttribute("viewBox") ?? ""), s = o.length === 4 && o[2] > 0 && o[3] > 0 ? {
		x: o[0],
		y: o[1],
		w: o[2],
		h: o[3]
	} : null, c = W(a, "width", NaN), l = W(a, "height", NaN), u = {
		widthMm: Rt(a.getAttribute("width")),
		heightMm: Rt(a.getAttribute("height"))
	}, d = s ? [
		1,
		0,
		0,
		1,
		-s.x,
		-s.y
	] : Bt, f = s ? Math.max(s.w, s.h) : Math.max(c || 0, l || 0) || 1e3, p = t.tol && t.tol > 0 ? t.tol : f / (t.precision && t.precision > 0 ? t.precision : 500), m = [
		Infinity,
		Infinity,
		-Infinity,
		-Infinity
	], h = /* @__PURE__ */ new Map(), g = [], _ = 0;
	for (let e of Array.from(a.getElementsByTagName("*"))) {
		if (++_ > 2e4) break;
		let t = e.getAttribute("id");
		t && h.set(t, e), e.localName === "style" && g.push(...Qt(e.textContent ?? ""));
	}
	let v = (e) => {
		let t = h.get(e);
		for (let e = 0; t && e < 8; e++) {
			let e = Array.from(t.children).filter((e) => e.localName === "stop");
			if (e.length) {
				let t = 0, n = 0, r = 0, i = 0;
				for (let a of e) {
					let e = { ...Zt(a.getAttribute("style")) }, o = Jt(e["stop-color"] ?? a.getAttribute("stop-color") ?? "#000"), s = parseFloat(e["stop-opacity"] ?? a.getAttribute("stop-opacity") ?? "1");
					if (!o) continue;
					let c = (Number.isFinite(s) ? s : 1) * o[1];
					t += parseInt(o[0].slice(1, 3), 16) * c, n += parseInt(o[0].slice(3, 5), 16) * c, r += parseInt(o[0].slice(5, 7), 16) * c, i += c;
				}
				if (!(i > 0)) return null;
				let a = (e) => Math.round(e / i).toString(16).padStart(2, "0");
				return ["#" + a(t) + a(n) + a(r), Math.min(1, i / e.length)];
			}
			let n = t.getAttribute("href") ?? t.getAttribute("xlink:href") ?? "";
			t = n.startsWith("#") ? h.get(n.slice(1)) : void 0;
		}
		return null;
	}, y = (e, t) => {
		if (!e) return null;
		let n = e.trim(), r = /^url\(\s*['"]?#([^'")\s]+)['"]?\s*\)/.exec(n);
		if (r) {
			let e = v(r[1]);
			if (e) return e;
			let i = n.slice(r[0].length).trim();
			return i ? y(i, t) : null;
		}
		return n.toLowerCase() === "currentcolor" ? Jt(t.color ?? "#000000") : Jt(n);
	}, b = [], x = { n: zt }, S = 0, C = !1, w = /* @__PURE__ */ new Set([
		"defs",
		"clipPath",
		"mask",
		"symbol",
		"marker",
		"pattern",
		"linearGradient",
		"radialGradient",
		"style",
		"title",
		"desc",
		"metadata",
		"script",
		"filter"
	]), ee = /* @__PURE__ */ new Set([
		"text",
		"image",
		"foreignObject",
		"textPath"
	]), T = (e, n, i, a, o, s) => {
		if (++S > 2e4) {
			C = !0;
			return;
		}
		if (o > 64) return;
		let c = e.localName;
		if (w.has(c)) return;
		if (ee.has(c)) {
			r(c);
			return;
		}
		let l = {};
		for (let t of Xt) {
			let n = e.getAttribute(t);
			n !== null && (l[t] = n.trim());
		}
		for (let t of g) $t(e, t.sel) && Object.assign(l, t.style);
		if (Object.assign(l, Zt(e.getAttribute("style"))), l.display === "none") return;
		(e.hasAttribute("filter") || e.hasAttribute("mask") || e.hasAttribute("clip-path")) && (e.hasAttribute("filter") && r("filter"), e.hasAttribute("mask") && r("mask"), e.hasAttribute("clip-path") && r("clip-path"));
		let u = {};
		for (let e of Yt) n[e] !== void 0 && (u[e] = n[e]);
		Object.assign(u, l);
		let d = parseFloat(l.opacity ?? "1"), f = a * (Number.isFinite(d) ? Math.max(0, Math.min(1, d)) : 1), _ = Vt(i, Gt(e.getAttribute("transform")));
		if (c === "svg" || c === "g" || c === "a" || c === "switch") {
			c === "svg" && o > 0 && (_ = Vt(_, [
				1,
				0,
				0,
				1,
				W(e, "x"),
				W(e, "y")
			]));
			for (let t of Array.from(e.children)) T(t, u, _, f, o + 1, s);
			return;
		}
		if (c === "use") {
			let t = e.getAttribute("href") ?? e.getAttribute("xlink:href") ?? "", n = t.startsWith("#") ? h.get(t.slice(1)) : void 0;
			if (!n || s > 8) {
				r("use");
				return;
			}
			if (_ = Vt(_, [
				1,
				0,
				0,
				1,
				W(e, "x"),
				W(e, "y")
			]), n.localName === "symbol") for (let e of Array.from(n.children)) T(e, u, _, f, o + 1, s + 1);
			else T(n, u, _, f, o + 1, s + 1);
			return;
		}
		let v = en(e);
		if (!v) {
			!["svg", "g"].includes(c) && e.namespaceURI === "http://www.w3.org/2000/svg" && !["stop"].includes(c) && r(c);
			return;
		}
		if (u.visibility === "hidden" || u.visibility === "collapse") return;
		let E = ie(v.d);
		if (!E || !E.length) return;
		let D = Ut(_), O = se(E, p / D).map(({ ring: e, closed: t }) => ({
			ring: e.map((e) => Ht(_, e)),
			closed: t
		})), k = c === "line" ? null : y(u.fill ?? "#000000", u);
		if (t.rawOnly) for (let e of O) for (let t of e.ring) t[0] < m[0] && (m[0] = t[0]), t[1] < m[1] && (m[1] = t[1]), t[0] > m[2] && (m[2] = t[0]), t[1] > m[3] && (m[3] = t[1]);
		if (k && !t.rawOnly) {
			let e = parseFloat(u["fill-opacity"] ?? "1"), t = f * k[1] * (Number.isFinite(e) ? Math.max(0, Math.min(1, e)) : 1), n = nn(O.map((e) => e.ring), (u["fill-rule"] ?? "nonzero").toLowerCase());
			n.length && t > 0 && b.push({
				color: k[0],
				opacity: t,
				shape: n
			});
		}
		let A = y(u.stroke, u), j = parseFloat(u["stroke-width"] ?? "1") * D, M = !!A && !!k && A[0] === k[0] && (e.getAttribute("vector-effect") ?? "").trim() === "non-scaling-stroke", N = !!A && j > 0 && !M;
		if (t.raw?.({
			lines: O,
			fill: k ? k[0] : null,
			stroke: N ? A[0] : null,
			strokeWidth: N ? j : 0
		}), A && j > 0 && !M && !t.rawOnly) {
			let e = parseFloat(u["stroke-opacity"] ?? "1"), t = f * A[1] * (Number.isFinite(e) ? Math.max(0, Math.min(1, e)) : 1);
			try {
				let e = rn(O.map((e) => ({
					ring: e.ring,
					closed: e.closed && v.closed
				})), j, p, x);
				e.length && t > 0 && b.push({
					color: A[0],
					opacity: t,
					shape: e
				});
			} catch {
				r("stroke");
			}
			x.n < 0 && (C = !0);
		}
	};
	for (let e of Array.from(a.children)) T(e, {}, d, 1, 1, 0);
	if (t.rawOnly) {
		let e = m[2] >= m[0];
		return {
			width: s?.w ?? (c || (e ? m[2] - m[0] : 0)),
			height: s?.h ?? (l || (e ? m[3] - m[1] : 0)),
			paths: [],
			skipped: n,
			truncated: C,
			physical: u
		};
	}
	if (!b.length) return {
		width: s?.w ?? (c || 0),
		height: s?.h ?? (l || 0),
		paths: [],
		skipped: n,
		truncated: C,
		physical: u
	};
	let E = s?.w ?? c, D = s?.h ?? l, O = [0, 0];
	if (!(E > 0 && D > 0)) {
		let e = b.map((e) => j(e.shape)), t = Math.min(...e.map((e) => e.x)), n = Math.min(...e.map((e) => e.y));
		E = Math.max(...e.map((e) => e.x + e.w)) - t, D = Math.max(...e.map((e) => e.y + e.h)) - n, O = [-t, -n];
	}
	let A = (e) => O[0] || O[1] ? e.map((e) => e.map((e) => e.map(([e, t]) => [e + O[0], t + O[1]]))) : e, M = b.map((e) => {
		let t = A(e.shape);
		return {
			color: e.color,
			opacity: Math.round(e.opacity * 1e3) / 1e3,
			d: ce(t.flat()),
			area: Math.round(k(t) * 100) / 100
		};
	}).filter((e) => e.d);
	return {
		width: E,
		height: D,
		paths: M,
		skipped: n,
		truncated: C,
		physical: u
	};
}
// src/addons/vectorize/vectorize.ts
var G = {
	colors: 8,
	tolerance: 1,
	minArea: 4,
	denoise: 1,
	curves: !1,
	flat: !1,
	maxSize: 512,
	palette: [],
	dropBase: !1,
	mode: "colors",
	threshold: -1,
	adaptive: 0,
	sensitivity: 12,
	blur: 1,
	minHole: 4,
	corner: 55,
	invert: !1,
	ink: "#000000",
	clearBorder: !1,
	paper: ""
}, on = {
	colors: 1400,
	lineart: 3e3
}, sn = {
	status: "idle",
	error: null,
	width: 0,
	height: 0,
	sourceWidth: 0,
	sourceHeight: 0,
	layers: 0,
	paths: [],
	palette: [],
	svg: "",
	file: null,
	bytes: 0,
	ms: 0,
	engine: "main",
	runs: 0,
	truncated: !1,
	settings: { ...G },
	frame: null,
	source: "image",
	keepColors: !1,
	skipped: {}
};
function cn(e) {
	let t = e;
	if (!t || typeof t.url != "string" || !/^blob:/.test(t.url)) return null;
	let n = String(t.mime ?? "").toLowerCase();
	return n === "image/svg+xml" || !n && /\.svgz?$/i.test(String(t.name ?? "")) ? { url: t.url } : null;
}
function ln(e) {
	let t = typeof e == "string" ? e : e && typeof e == "object" && typeof e.svg == "string" ? e.svg : null;
	if (!t || t.length > 4e6) return null;
	let n = t.trimStart();
	return /^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i.test(n) ? n : null;
}
var K = class extends e {
	constructor(...e) {
		super(...e), this.source = "", this.control = "", this.params = "", this.auto = !1, this.interval = 500, this.colors = G.colors, this.tolerance = G.tolerance, this.minArea = G.minArea, this.denoise = G.denoise, this.curves = G.curves, this.flat = G.flat, this.dropBase = G.dropBase, this.maxSize = G.maxSize, this.mode = G.mode, this.threshold = G.threshold, this.adaptive = G.adaptive, this.sensitivity = G.sensitivity, this.blurRadius = G.blur, this.minHole = G.minHole, this.corner = G.corner, this.invert = G.invert, this.ink = G.ink, this.clearBorder = G.clearBorder, this.paper = G.paper, this.palette = "", this.hiddenPreview = !1, this.mainThread = !1, this.outDataProvider = "", this.svgFrom = "", this.keepColors = !1, this.layerList = [], this.box = {
			w: 0,
			h: 0
		}, this.layerOpacity = [], this.stateValue = { ...sn }, this.trigger = new S(), this.unsubs = [], this.fromControl = {}, this.fromParams = {}, this.image = null, this.imageMaxSize = 0, this.sourceSize = {
			w: 0,
			h: 0
		}, this.frame = null, this.lastSeq = -1, this.lastRun = 0, this.runs = 0, this.runner = null, this.job = 0, this.timer = null, this.pending = null, this.fileUrl = null, this.svgRef = null, this.svgText = null, this.svgDone = null, this.svgParsed = null;
	}
	static {
		this.styles = t`
    :host { display: block; line-height: 0; }
    :host([hidden-preview]) { display: none; }
    svg { display: block; width: 100%; height: auto; }
  `;
	}
	textRef(e) {
		return e ? (this.svgText?.text !== e && (this.svgText && URL.revokeObjectURL(this.svgText.url), this.svgText = {
			text: e,
			url: URL.createObjectURL(new Blob([e], { type: "image/svg+xml" }))
		}), { url: this.svgText.url }) : null;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.publish({
			...sn,
			settings: this.settings()
		}), this.syncAuto();
	}
	disconnectedCallback() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.timer && clearInterval(this.timer), this.timer = null, this.pending && clearTimeout(this.pending), this.pending = null, this.runner?.dispose(), this.runner = null, this.svgText && URL.revokeObjectURL(this.svgText.url), this.svgText = null, this.revoke(), super.disconnectedCallback();
	}
	updated(e) {
		(e.has("control") || e.has("params") || e.has("svgFrom")) && this.listen(), (e.has("auto") || e.has("interval") || e.has("source")) && this.syncAuto(), [
			"colors",
			"tolerance",
			"minArea",
			"denoise",
			"curves",
			"flat",
			"maxSize",
			"palette",
			"dropBase",
			"mode",
			"threshold",
			"adaptive",
			"sensitivity",
			"blurRadius",
			"minHole",
			"corner",
			"invert",
			"ink",
			"clearBorder",
			"paper"
		].some((t) => e.has(t)) && (this.image || this.svgParsed) && this.schedule();
	}
	listen() {
		if (this.unsubs.forEach((e) => e()), this.unsubs = [], this.trigger.reset(), this.control && this.unsubs.push(x(this.control, (e) => {
			let t = un(e), n = !dn(t, this.fromControl);
			this.fromControl = t, this.trigger.feed(e) ? this.run() : n && (this.image || this.svgParsed) && this.schedule();
		})), this.svgFrom) {
			let e = (e) => cn(e) ?? this.textRef(ln(e));
			this.svgRef = e(y(c(this.svgFrom))), this.unsubs.push(x(this.svgFrom, (t) => {
				let n = e(t), r = n?.url !== this.svgRef?.url;
				this.svgRef = n, r && n && this.auto && this.run(!0);
			}));
		}
		this.params && this.unsubs.push(x(this.params, (e) => {
			let t = un(e);
			dn(t, this.fromParams) || (this.fromParams = t, (this.image || this.svgParsed) && this.schedule());
		}));
	}
	syncAuto() {
		if (this.timer && clearInterval(this.timer), this.timer = null, this.lastSeq = -1, !this.auto) return;
		let e = () => {
			let e = this.resolve();
			if (!e || !w(e)) return;
			let t = e.frameSeq;
			t !== this.lastSeq && (performance.now() - this.lastRun < Math.max(100, this.interval) || this.run(!0) && (this.lastSeq = t));
		};
		this.timer = setInterval(e, 100), e();
	}
	settings() {
		let e = {
			colors: this.colors,
			tolerance: this.tolerance,
			minArea: this.minArea,
			denoise: this.denoise,
			curves: this.curves,
			flat: this.flat,
			maxSize: this.maxSize,
			palette: fn(this.palette),
			dropBase: this.dropBase,
			mode: this.mode,
			threshold: this.threshold,
			adaptive: this.adaptive,
			sensitivity: this.sensitivity,
			blur: this.blurRadius,
			minHole: this.minHole,
			corner: this.corner,
			invert: this.invert,
			ink: this.ink,
			clearBorder: this.clearBorder,
			paper: this.paper,
			...this.fromControl,
			...this.fromParams
		}, t = e.mode === "lineart" ? "lineart" : "colors", n = ht([String(e.ink ?? "")])[0];
		return {
			colors: Math.round(pn(e.colors, 2, 32, G.colors)),
			tolerance: pn(e.tolerance, .1, 10, G.tolerance),
			minArea: pn(e.minArea, 0, 1e6, G.minArea),
			denoise: Math.round(pn(e.denoise, 0, 3, G.denoise)),
			curves: !!e.curves,
			flat: !!e.flat,
			maxSize: Math.round(pn(e.maxSize, 16, on[t], G.maxSize)),
			palette: ht(e.palette).map((e) => "#" + e.map((e) => e.toString(16).padStart(2, "0")).join("")),
			dropBase: !!e.dropBase,
			mode: t,
			threshold: Math.round(pn(e.threshold, -1, 255, G.threshold)),
			adaptive: Math.round(pn(e.adaptive, 0, 400, G.adaptive)),
			sensitivity: pn(e.sensitivity, 0, 50, G.sensitivity),
			blur: pn(e.blur, 0, 4, G.blur),
			minHole: pn(e.minHole, 0, 1e6, G.minHole),
			corner: pn(e.corner, 10, 175, G.corner),
			invert: !!e.invert,
			ink: n ? "#" + n.map((e) => e.toString(16).padStart(2, "0")).join("") : G.ink,
			clearBorder: !!e.clearBorder,
			paper: mn(e.paper)
		};
	}
	schedule() {
		this.pending && clearTimeout(this.pending), this.pending = setTimeout(() => {
			this.pending = null, this.svgParsed && this.svgRef && this.svgDone === this.svgRef.url ? this.publishSvg(this.svgParsed, 0) : this.settings().maxSize === this.imageMaxSize ? this.recompute() : this.run(!0);
		}, 30);
	}
	resolve() {
		if (!this.source.startsWith("#")) return null;
		let e = this.source.slice(1);
		return this.getRootNode().getElementById?.(e) ?? document.getElementById(e);
	}
	fail(e) {
		this.publish({
			...this.stateValue,
			status: "error",
			error: e,
			settings: this.settings()
		});
	}
	publish(e) {
		this.stateValue = e, this.outDataProvider && l(this.outDataProvider, e), this.dispatchEvent(new CustomEvent("vectorize-state", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	revoke() {
		this.fileUrl && URL.revokeObjectURL(this.fileUrl), this.fileUrl = null;
	}
	run(e = !1) {
		if (this.svgRef) return e && this.svgDone === this.svgRef.url || this.readSvg(this.svgRef.url), !0;
		let t = this.resolve();
		if (!t || !w(t)) return e || this.fail("source introuvable ou sans image"), !1;
		let n = t.getFrameCanvas();
		if (!n || !n.width || !n.height) return e || this.fail("image pas encore prête"), !1;
		this.lastRun = performance.now();
		let r = this.settings().maxSize;
		try {
			let e = Math.min(1, r / Math.max(n.width, n.height)), i = Math.max(1, Math.round(n.width * e)), a = Math.max(1, Math.round(n.height * e)), o = document.createElement("canvas");
			o.width = i, o.height = a;
			let s = o.getContext("2d", { willReadFrequently: !0 });
			if (!s) throw Error("canvas 2D indisponible");
			s.drawImage(n, 0, 0, i, a), this.image = s.getImageData(0, 0, i, a), this.svgParsed = null, this.imageMaxSize = r, this.sourceSize = {
				w: n.width,
				h: n.height
			};
			let c = T(t, n);
			this.frame = c ? [
				c[0] / e,
				c[1] / e,
				c[2] / e,
				c[3] / e,
				c[4],
				c[5]
			] : null;
		} catch (e) {
			return this.fail(e instanceof Error && e.name === "SecurityError" ? "image non lisible (CORS)" : e instanceof Error ? e.message : "lecture de l'image impossible"), !0;
		}
		return this.recompute(), !0;
	}
	async readSvg(e) {
		let t = ++this.job, n = this.settings();
		this.svgDone = e, this.lastRun = performance.now(), this.publish({
			...this.stateValue,
			status: "working",
			error: null,
			settings: n
		});
		let r = performance.now(), i;
		try {
			let n = await (await fetch(e)).text();
			if (t !== this.job) return;
			i = an(n);
		} catch (e) {
			if (t !== this.job) return;
			this.fail(e instanceof Error ? e.message : "SVG illisible");
			return;
		}
		t === this.job && this.isConnected && (i.paths.length ? (this.svgParsed = i, this.publishSvg(i, performance.now() - r)) : (this.svgParsed = null, this.fail("aucune forme remplie dans ce SVG")));
	}
	publishSvg(e, t) {
		let n = this.settings(), r = ht(n.palette), i = (e) => "#" + e.map((e) => e.toString(16).padStart(2, "0")).join(""), a = e.paths.map((e) => {
			if (!r.length) return e;
			let [t, n, a] = [
				1,
				3,
				5
			].map((t) => parseInt(e.color.slice(t, t + 2), 16));
			return {
				...e,
				color: i(r[it(r, t, n, a)])
			};
		});
		n.dropBase && a.length > 1 && (a = a.slice(1));
		let o = e.width * e.height || 1, s = a.map((e) => ({
			color: e.color,
			d: e.d,
			area: e.area
		})), c = a.map((e) => `<path fill="${e.color}"${e.opacity < 1 ? ` fill-opacity="${e.opacity}"` : ""} fill-rule="evenodd" d="${e.d}"/>`).join(""), l = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${e.width} ${e.height}" width="${e.width}" height="${e.height}">${c}</svg>`;
		this.layerList = s, this.layerOpacity = a.map((e) => e.opacity), this.box = {
			w: e.width,
			h: e.height
		}, this.image = null, this.runs++, this.revoke(), this.publish({
			status: "ready",
			error: null,
			width: e.width,
			height: e.height,
			sourceWidth: e.width,
			sourceHeight: e.height,
			layers: s.length,
			paths: a.map((e) => ({
				color: e.color,
				area: e.area,
				share: Math.round(e.area / o * 1e4) / 1e4,
				d: e.d,
				opacity: e.opacity
			})),
			palette: [...new Set(a.map((e) => e.color))],
			svg: l,
			file: null,
			bytes: l.length,
			ms: Math.round(t),
			engine: "main",
			runs: this.runs,
			truncated: e.truncated,
			settings: n,
			frame: null,
			source: "svg",
			keepColors: this.keepColors,
			skipped: e.skipped
		});
	}
	async recompute() {
		let e = this.image;
		if (!e) return;
		let t = this.settings(), n = ++this.job, r = { ...this.sourceSize }, i = this.frame;
		this.publish({
			...this.stateValue,
			status: "working",
			error: null,
			settings: t
		}), this.runner ||= new yt(!this.mainThread);
		let a = this.runner, o = performance.now(), s;
		try {
			s = await a.run(e, t.mode === "lineart" ? {
				mode: "lineart",
				tolerance: t.tolerance,
				minArea: t.minArea,
				curves: t.curves,
				lineart: {
					threshold: t.threshold,
					adaptive: t.adaptive,
					sensitivity: t.sensitivity,
					blur: t.blur,
					minHole: t.minHole,
					corner: t.corner,
					invert: t.invert,
					ink: t.ink,
					clearBorder: t.clearBorder,
					paper: t.paper || void 0
				}
			} : {
				colors: t.colors,
				tolerance: t.tolerance,
				minArea: t.minArea,
				denoise: t.denoise,
				curves: t.curves,
				stack: !t.flat,
				palette: t.palette
			});
		} catch (e) {
			if (e instanceof bt || n !== this.job) return;
			this.fail(e instanceof Error ? e.message : "échec de la vectorisation");
			return;
		}
		if (n !== this.job || !this.isConnected) return;
		t.dropBase && s.layers.length > 1 && (s = {
			...s,
			layers: s.layers.slice(1)
		});
		let c = _t(s, {
			width: r.w,
			height: r.h
		});
		this.layerOpacity = [], this.layerList = s.layers, this.box = {
			w: s.width,
			h: s.height
		}, this.runs++, this.revoke();
		let l = null;
		typeof URL.createObjectURL == "function" && typeof Blob < "u" && (this.fileUrl = URL.createObjectURL(new Blob([c], { type: "image/svg+xml" })), l = {
			url: this.fileUrl,
			mime: "image/svg+xml",
			width: r.w,
			height: r.h
		});
		let u = s.width * s.height || 1;
		this.publish({
			status: "ready",
			error: null,
			width: s.width,
			height: s.height,
			sourceWidth: r.w,
			sourceHeight: r.h,
			layers: s.layers.length,
			paths: s.layers.map((e) => ({
				color: e.color,
				area: Math.round(e.area),
				share: Math.round(e.area / u * 1e4) / 1e4,
				d: e.d
			})),
			palette: s.palette,
			svg: c,
			file: l,
			bytes: c.length,
			ms: Math.round(performance.now() - o),
			engine: a.engine,
			runs: this.runs,
			truncated: s.truncated,
			settings: t,
			frame: i,
			source: "image",
			keepColors: this.keepColors,
			skipped: {}
		});
	}
	render() {
		return !this.layerList.length || this.hiddenPreview ? n : r`<svg viewBox="0 0 ${this.box.w} ${this.box.h}" role="img" aria-label="Image vectorisée">${this.layerList.map((e, t) => r`<path fill=${e.color} fill-opacity=${this.layerOpacity[t] ?? 1} fill-rule="evenodd" d=${e.d}></path>`)}</svg>`;
	}
};
H([a({ type: String })], K.prototype, "source", void 0), H([a({ type: String })], K.prototype, "control", void 0), H([a({ type: String })], K.prototype, "params", void 0), H([a({ type: Boolean })], K.prototype, "auto", void 0), H([a({ type: Number })], K.prototype, "interval", void 0), H([a({ type: Number })], K.prototype, "colors", void 0), H([a({ type: Number })], K.prototype, "tolerance", void 0), H([a({
	type: Number,
	attribute: "min-area"
})], K.prototype, "minArea", void 0), H([a({ type: Number })], K.prototype, "denoise", void 0), H([a({ type: Boolean })], K.prototype, "curves", void 0), H([a({ type: Boolean })], K.prototype, "flat", void 0), H([a({
	type: Boolean,
	attribute: "drop-base"
})], K.prototype, "dropBase", void 0), H([a({
	type: Number,
	attribute: "max-size"
})], K.prototype, "maxSize", void 0), H([a({ type: String })], K.prototype, "mode", void 0), H([a({ type: Number })], K.prototype, "threshold", void 0), H([a({ type: Number })], K.prototype, "adaptive", void 0), H([a({ type: Number })], K.prototype, "sensitivity", void 0), H([a({
	type: Number,
	attribute: "blur"
})], K.prototype, "blurRadius", void 0), H([a({
	type: Number,
	attribute: "min-hole"
})], K.prototype, "minHole", void 0), H([a({ type: Number })], K.prototype, "corner", void 0), H([a({ type: Boolean })], K.prototype, "invert", void 0), H([a({ type: String })], K.prototype, "ink", void 0), H([a({
	type: Boolean,
	attribute: "clear-border"
})], K.prototype, "clearBorder", void 0), H([a({ type: String })], K.prototype, "paper", void 0), H([a({ type: String })], K.prototype, "palette", void 0), H([a({
	type: Boolean,
	attribute: "hidden-preview"
})], K.prototype, "hiddenPreview", void 0), H([a({
	type: Boolean,
	attribute: "main-thread"
})], K.prototype, "mainThread", void 0), H([a({
	type: String,
	attribute: "out-data-provider"
})], K.prototype, "outDataProvider", void 0), H([a({
	type: String,
	attribute: "svg-from"
})], K.prototype, "svgFrom", void 0), H([a({
	type: Boolean,
	attribute: "keep-colors"
})], K.prototype, "keepColors", void 0), H([o()], K.prototype, "layerList", void 0), H([o()], K.prototype, "box", void 0), H([o()], K.prototype, "layerOpacity", void 0), K = H([i("sonic-vectorize")], K);
function un(e) {
	let t = e && typeof e == "object" ? e : {}, n = {}, r = (e, r, i, a) => {
		let o = C(t[e] ?? t[r], i, a);
		o !== void 0 && (n[e] = o);
	};
	r("colors", "colors", 2, 32), r("tolerance", "tolerance", .1, 10), r("minArea", "min-area", 0, 1e6), r("denoise", "denoise", 0, 3), r("maxSize", "max-size", 16, on.lineart), r("threshold", "threshold", -1, 255), r("adaptive", "adaptive", 0, 400), r("sensitivity", "sensitivity", 0, 50), r("blur", "blur", 0, 4), r("minHole", "min-hole", 0, 1e6), r("corner", "corner", 10, 175), (t.mode === "lineart" || t.mode === "colors") && (n.mode = t.mode), typeof t.ink == "string" && (n.ink = t.ink), typeof t.paper == "string" && (n.paper = t.paper);
	let i = t.palette;
	if ((Array.isArray(i) || typeof i == "string" || i && typeof i == "object") && (n.palette = fn(i)), t.dropBase !== void 0 || t["drop-base"] !== void 0) {
		let e = t.dropBase ?? t["drop-base"];
		n.dropBase = typeof e == "boolean" ? e : typeof e == "number" ? e !== 0 : e === "true" || e === "oui";
	}
	for (let e of [
		"curves",
		"flat",
		"invert",
		"clearBorder"
	]) {
		let r = t[e];
		typeof r == "boolean" ? n[e] = r : typeof r == "number" && (n[e] = r !== 0);
	}
	return n;
}
function dn(e, t) {
	let n = Object.keys(e), r = (e, t) => Array.isArray(e) && Array.isArray(t) ? e.join() === t.join() : e === t;
	return n.length === Object.keys(t).length && n.every((n) => r(e[n], t[n]));
}
function fn(e) {
	return e && typeof e == "object" && !Array.isArray(e) && Array.isArray(e.colors) ? fn(e.colors) : Array.isArray(e) ? e.filter((e) => typeof e == "string").map((e) => e.trim()) : typeof e == "string" ? e.split(/[\s,;]+/).map((e) => e.trim()).filter(Boolean) : [];
}
var pn = (e, t, n, r) => {
	let i = Number(e);
	return Number.isFinite(i) ? Math.min(n, Math.max(t, i)) : r;
};
function mn(e) {
	let t = typeof e == "string" && e.trim() ? ht([e])[0] : void 0;
	return t ? "#" + t.map((e) => e.toString(16).padStart(2, "0")).join("") : "";
}
// src/addons/solid/engine.ts
var hn = "4.0.0", gn = `https://cdn.jsdelivr.net/npm/manifold-3d@${hn}/`, _n = `${gn}manifold.js`, vn = async () => {
	let e = await (await import(
		/* @vite-ignore */
		_n
)).default({ locateFile: (e) => `${gn}${e}` });
	return e.setup?.(), e;
}, yn = vn, bn = null;
function xn() {
	return bn ??= yn().catch((e) => {
		throw bn = null, Error(`chargement du moteur 3D impossible (réseau ou CSP) : ${String(e?.message ?? e)}`);
	}), bn;
}
function Sn(e) {
	yn = e ?? vn, bn = null;
}
// src/addons/solid/export.ts
function Cn(e) {
	let t = e.vertProperties.length / e.numProp;
	if (e.numProp === 3) return {
		positions: e.vertProperties.slice(),
		indices: e.triVerts.slice()
	};
	let n = new Float32Array(t * 3);
	for (let r = 0; r < t; r++) n[r * 3] = e.vertProperties[r * e.numProp], n[r * 3 + 1] = e.vertProperties[r * e.numProp + 1], n[r * 3 + 2] = e.vertProperties[r * e.numProp + 2];
	return {
		positions: n,
		indices: e.triVerts.slice()
	};
}
function wn(e, t, n, r) {
	let i = e[n * 3] - e[t * 3], a = e[n * 3 + 1] - e[t * 3 + 1], o = e[n * 3 + 2] - e[t * 3 + 2], s = e[r * 3] - e[t * 3], c = e[r * 3 + 1] - e[t * 3 + 1], l = e[r * 3 + 2] - e[t * 3 + 2], u = a * l - o * c, d = o * s - i * l, f = i * c - a * s, p = Math.hypot(u, d, f) || 1;
	return [
		u / p,
		d / p,
		f / p
	];
}
function Tn(e, t = "creative-stack solid") {
	let n = e.reduce((e, t) => e + t.mesh.indices.length / 3, 0), r = /* @__PURE__ */ new ArrayBuffer(84 + n * 50), i = new DataView(r), a = new TextEncoder().encode(t.slice(0, 79));
	new Uint8Array(r, 0, 80).set(a), i.setUint32(80, n, !0);
	let o = 84;
	for (let { mesh: t } of e) {
		let e = t.positions, n = t.indices;
		for (let t = 0; t < n.length; t += 3) {
			let [r, a, s] = [
				n[t],
				n[t + 1],
				n[t + 2]
			], c = wn(e, r, a, s);
			for (let e of c) i.setFloat32(o, e, !0), o += 4;
			for (let t of [
				r,
				a,
				s
			]) i.setFloat32(o, e[t * 3], !0), i.setFloat32(o + 4, e[t * 3 + 1], !0), i.setFloat32(o + 8, e[t * 3 + 2], !0), o += 12;
			o += 2;
		}
	}
	return new Uint8Array(r);
}
function En(e) {
	let t = /^#([0-9a-f]{6})$/i.exec(e)?.[1] ?? "8c8c8c", n = (e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	};
	return [
		n(parseInt(t.slice(0, 2), 16)),
		n(parseInt(t.slice(2, 4), 16)),
		n(parseInt(t.slice(4, 6), 16))
	];
}
function Dn(e) {
	let t = [], n = 0, r = [], i = [], a = [], o = [], s = [], c = (e, i) => {
		let a = (4 - e.byteLength % 4) % 4;
		return r.push({
			buffer: 0,
			byteOffset: n,
			byteLength: e.byteLength,
			target: i
		}), t.push(e), a && t.push(new Uint8Array(a)), n += e.byteLength + a, r.length - 1;
	};
	e.forEach((e, t) => {
		let n = e.mesh.positions, r = e.mesh.indices, l = r.length / 3, u = new Float32Array(l * 9), d = new Float32Array(l * 9), f = [
			Infinity,
			Infinity,
			Infinity
		], p = [
			-Infinity,
			-Infinity,
			-Infinity
		];
		for (let e = 0; e < l; e++) {
			let t = [
				r[e * 3],
				r[e * 3 + 1],
				r[e * 3 + 2]
			], i = wn(n, t[0], t[1], t[2]);
			for (let r = 0; r < 3; r++) {
				let a = t[r];
				for (let t = 0; t < 3; t++) {
					let o = n[a * 3 + t];
					u[e * 9 + r * 3 + t] = o, d[e * 9 + r * 3 + t] = i[t], o < f[t] && (f[t] = o), o > p[t] && (p[t] = o);
				}
			}
		}
		l || (f.fill(0), p.fill(0));
		let m = c(new Uint8Array(u.buffer), 34962), h = c(new Uint8Array(d.buffer), 34962);
		i.push({
			bufferView: m,
			componentType: 5126,
			count: l * 3,
			type: "VEC3",
			min: f,
			max: p
		}), i.push({
			bufferView: h,
			componentType: 5126,
			count: l * 3,
			type: "VEC3"
		});
		let [g, _, v] = En(e.color);
		o.push({
			name: e.name,
			pbrMetallicRoughness: {
				baseColorFactor: [
					g,
					_,
					v,
					1
				],
				metallicFactor: 0,
				roughnessFactor: .55
			},
			doubleSided: !1
		}), a.push({
			name: e.name,
			primitives: [{
				attributes: {
					POSITION: i.length - 2,
					NORMAL: i.length - 1
				},
				material: t,
				mode: 4
			}]
		}), s.push({
			name: e.name,
			mesh: t
		});
	}), s.push({
		name: "solid",
		children: e.map((e, t) => t),
		rotation: [
			-Math.SQRT1_2,
			0,
			0,
			Math.SQRT1_2
		],
		scale: [
			.001,
			.001,
			.001
		]
	});
	let l = {
		asset: {
			version: "2.0",
			generator: "creative-stack solid"
		},
		scene: 0,
		scenes: [{ nodes: [s.length - 1] }],
		nodes: s,
		meshes: a,
		materials: o,
		accessors: i,
		bufferViews: r,
		buffers: [{ byteLength: n }]
	}, u = new TextEncoder().encode(JSON.stringify(l)), d = (4 - u.byteLength % 4) % 4;
	if (d) {
		let e = new Uint8Array(u.byteLength + d);
		e.set(u), e.fill(32, u.byteLength), u = e;
	}
	let f = 20 + u.byteLength + 8 + n, p = new Uint8Array(f), m = new DataView(p.buffer);
	m.setUint32(0, 1179937895, !0), m.setUint32(4, 2, !0), m.setUint32(8, f, !0), m.setUint32(12, u.byteLength, !0), m.setUint32(16, 1313821514, !0), p.set(u, 20);
	let h = 20 + u.byteLength;
	m.setUint32(h, n, !0), m.setUint32(h + 4, 5130562, !0), h += 8;
	for (let e of t) p.set(e, h), h += e.byteLength;
	return p;
}
var On = (e) => e.replace(/[<>&"']/g, (e) => ({
	"<": "&lt;",
	">": "&gt;",
	"&": "&amp;",
	"\"": "&quot;",
	"'": "&apos;"
})[e]), kn = (e) => (Math.round(e * 1e4) / 1e4).toString();
function An(e) {
	let t = e.map((e) => `<base name="${On(e.name)}" displaycolor="${e.color.toUpperCase()}FF"/>`).join(""), n = [], r = [];
	e.forEach((e, t) => {
		let i = t + 2, a = e.mesh.positions, o = e.mesh.indices, s = [];
		for (let e = 0; e < a.length; e += 3) s.push(`<vertex x="${kn(a[e])}" y="${kn(a[e + 1])}" z="${kn(a[e + 2])}"/>`);
		let c = [];
		for (let e = 0; e < o.length; e += 3) c.push(`<triangle v1="${o[e]}" v2="${o[e + 1]}" v3="${o[e + 2]}"/>`);
		n.push(`<object id="${i}" name="${On(e.name)}" type="model" pid="1" pindex="${t}"><mesh><vertices>${s.join("")}</vertices><triangles>${c.join("")}</triangles></mesh></object>`), r.push(`<item objectid="${i}"/>`);
	});
	let i = `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="fr-FR" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Application">creative-stack solid</metadata><resources><basematerials id="1">${t}</basematerials>${n.join("")}</resources><build>${r.join("")}</build></model>`, a = new TextEncoder();
	return Nn([
		{
			name: "[Content_Types].xml",
			data: a.encode("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Default Extension=\"model\" ContentType=\"application/vnd.ms-package.3dmanufacturing-3dmodel+xml\"/></Types>")
		},
		{
			name: "_rels/.rels",
			data: a.encode("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Target=\"/3D/3dmodel.model\" Id=\"rel0\" Type=\"http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel\"/></Relationships>")
		},
		{
			name: "3D/3dmodel.model",
			data: a.encode(i)
		}
	]);
}
var jn = null;
function Mn(e) {
	if (!jn) {
		jn = /* @__PURE__ */ new Uint32Array(256);
		for (let e = 0; e < 256; e++) {
			let t = e;
			for (let e = 0; e < 8; e++) t = t & 1 ? 3988292384 ^ t >>> 1 : t >>> 1;
			jn[e] = t >>> 0;
		}
	}
	let t = 4294967295;
	for (let n = 0; n < e.length; n++) t = jn[(t ^ e[n]) & 255] ^ t >>> 8;
	return (t ^ 4294967295) >>> 0;
}
function Nn(e) {
	let t = new TextEncoder(), n = [], r = [], i = 0;
	for (let a of e) {
		let e = t.encode(a.name), o = Mn(a.data), s = new Uint8Array(30 + e.length), c = new DataView(s.buffer);
		c.setUint32(0, 67324752, !0), c.setUint16(4, 20, !0), c.setUint16(6, 2048, !0), c.setUint16(8, 0, !0), c.setUint32(14, o, !0), c.setUint32(18, a.data.length, !0), c.setUint32(22, a.data.length, !0), c.setUint16(26, e.length, !0), s.set(e, 30);
		let l = new Uint8Array(46 + e.length), u = new DataView(l.buffer);
		u.setUint32(0, 33639248, !0), u.setUint16(4, 20, !0), u.setUint16(6, 20, !0), u.setUint16(8, 2048, !0), u.setUint32(16, o, !0), u.setUint32(20, a.data.length, !0), u.setUint32(24, a.data.length, !0), u.setUint16(28, e.length, !0), u.setUint32(42, i, !0), l.set(e, 46), n.push(s, a.data), r.push(l), i += s.length + a.data.length;
	}
	let a = r.reduce((e, t) => e + t.length, 0), o = /* @__PURE__ */ new Uint8Array(22), s = new DataView(o.buffer);
	s.setUint32(0, 101010256, !0), s.setUint16(8, e.length, !0), s.setUint16(10, e.length, !0), s.setUint32(12, a, !0), s.setUint32(16, i, !0);
	let c = [
		...n,
		...r,
		o
	], l = new Uint8Array(c.reduce((e, t) => e + t.length, 0)), u = 0;
	for (let e of c) l.set(e, u), u += e.length;
	return l;
}
function Pn(e, t = {}) {
	let n = t.margin ?? 2, r = Infinity, i = Infinity, a = -Infinity, o = -Infinity;
	for (let t of e) for (let [e, n] of t) e < r && (r = e), e > a && (a = e), n < i && (i = n), n > o && (o = n);
	Number.isFinite(r) || (r = i = 0, a = o = 0);
	let s = a - r + 2 * n, c = o - i + 2 * n, l = e.filter((e) => e.length >= 3).map((e) => `M${e.map(([e, t]) => `${kn(e - r + n)} ${kn(o - t + n)}`).join("L")}Z`).join(""), u = t.fill ?? "#000000", d = t.stroke ? ` stroke="${On(t.stroke)}" stroke-width="0.1"` : "";
	return {
		svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${kn(s)}mm" height="${kn(c)}mm" viewBox="0 0 ${kn(s)} ${kn(c)}"><path d="${l}" fill="${On(u)}" fill-rule="evenodd"${d}/></svg>`,
		width: s,
		height: c
	};
}
// src/addons/solid/model.ts
var q = {
	nodes: 2e3,
	depth: 40,
	repeat: 500,
	segments: [3, 256],
	size: 1e5,
	triangles: 3e6,
	points: 2e5,
	parts: 32
}, J = class extends Error {
	constructor(e, t) {
		super(e ? `${e} : ${t}` : t);
	}
}, Fn = [
	"#d9822b",
	"#4c8bf5",
	"#3fb37f",
	"#e5534b",
	"#a371f7",
	"#c9a227",
	"#2bb3c0",
	"#8c8c8c"
];
function In(e, t) {
	if (typeof e != "string") return t;
	let n = e.trim().toLowerCase();
	return /^#[0-9a-f]{6}$/.test(n) ? n : /^#[0-9a-f]{3}$/.test(n) ? `#${n[1]}${n[1]}${n[2]}${n[2]}${n[3]}${n[3]}` : t;
}
function Ln(e) {
	if (e == null || e === "") return null;
	if (typeof e == "string") {
		let t = e.trim();
		if (!t) return null;
		try {
			return { model: JSON.parse(t) };
		} catch {
			return { error: "modèle : JSON invalide" };
		}
	}
	return typeof e == "object" ? { model: e } : { error: "modèle : objet JSON attendu" };
}
function Rn(e, t, n = {}) {
	let r = {
		m: e,
		arena: [],
		defs: {},
		inputs: n,
		nodes: 0,
		segments: 48,
		warnings: [],
		using: []
	}, i = [];
	try {
		if (!t || typeof t != "object" || Array.isArray(t)) throw new J("", "objet attendu ({\"box\": [20, 20, 10]} ou {\"parts\": [...]})");
		let e = t;
		if (e.defs !== void 0) {
			if (!e.defs || typeof e.defs != "object" || Array.isArray(e.defs)) throw new J("defs", "objet {nom: nœud} attendu");
			r.defs = e.defs;
		}
		e.segments !== void 0 && (r.segments = Vn(e.segments, "segments"));
		let n = [];
		if (Array.isArray(e.parts)) {
			if (e.parts.length > q.parts) throw new J("parts", `${q.parts} pièces au plus`);
			if (e.parts.forEach((e, t) => {
				let r = `parts[${t}]`;
				if (!e || typeof e != "object") throw new J(r, "objet {name, color, shape} attendu");
				let i = e;
				if (i.shape === void 0) throw new J(r, "shape manquant");
				n.push({
					name: typeof i.name == "string" && i.name.trim() ? i.name.trim().slice(0, 60) : `piece${t + 1}`,
					color: In(i.color, Fn[t % Fn.length]),
					shape: i.shape,
					at: `${r}.shape`,
					xf: i,
					xfAt: r
				});
			}), !n.length) throw new J("parts", "aucune pièce");
		} else n.push({
			name: "piece1",
			color: In(e.color, Fn[0]),
			shape: e,
			at: "",
			xf: null,
			xfAt: ""
		});
		let a = 0;
		for (let e of n) {
			let t = Kn(r, e.shape, e.at);
			e.xf && (t = Yn(r, t, e.xf, e.xfAt));
			let n = t.status();
			if (n && n !== "NoError") throw new J(e.at, `opération impossible (${n})`);
			if (a += t.numTri(), a > q.triangles) throw new J(e.at, `trop de triangles (${q.triangles} au plus) : baisser segments`);
			t.isEmpty() && r.warnings.push(`${e.name} : pièce vide`), i.push({
				name: e.name,
				color: e.color,
				shape: t
			});
		}
	} catch (e) {
		for (let e of r.arena) zn(e);
		throw e instanceof J ? e : new J("", String(e?.message ?? e));
	}
	let a = new Set(i.map((e) => e.shape));
	for (let e of r.arena) a.has(e) || zn(e);
	return {
		parts: i,
		warnings: r.warnings
	};
}
function zn(e) {
	try {
		e.delete();
	} catch {}
}
function Y(e, t) {
	return e.arena.push(t), t;
}
function Bn(e, t) {
	if (++e.nodes > q.nodes) throw new J(t, `modèle trop grand (${q.nodes} nœuds au plus)`);
}
function X(e, t, n = {}) {
	let r = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : NaN;
	if (!Number.isFinite(r)) throw new J(t, "nombre attendu");
	if (n.positive && r <= 0) throw new J(t, "doit être positif");
	let i = n.min ?? -q.size, a = n.max ?? q.size;
	if (r < i || r > a) throw new J(t, `hors limites (${i} à ${a})`);
	return r;
}
function Vn(e, t) {
	return Math.round(X(e, t, {
		min: q.segments[0],
		max: q.segments[1]
	}));
}
function Z(e, t, n, r = !1) {
	if (r && (typeof e == "number" || typeof e == "string")) {
		let r = X(e, n);
		return Array(t).fill(r);
	}
	if (!Array.isArray(e) || e.length !== t) throw new J(n, `[${t === 2 ? "x, y" : "x, y, z"}] attendu`);
	return e.map((e, t) => X(e, `${n}[${t}]`));
}
var Hn = (e) => e === !0 || e === "true", Un = [
	"union",
	"difference",
	"intersection",
	"hull"
], Wn = [
	"box",
	"cube",
	"sphere",
	"cylinder",
	"extrude",
	"revolve",
	"repeat",
	"use"
];
function Gn(e, t, n, r) {
	let i = t.filter((t) => e[t] !== void 0);
	if (i.length !== 1) throw new J(n, i.length ? `une seule forme par nœud (${i.join(", ")})` : `${r} attendue : ${t.join(", ")}`);
	return i[0];
}
function Kn(e, t, n, r = 0) {
	if (r > q.depth) throw new J(n, "imbrication trop profonde");
	if (Bn(e, n), !t || typeof t != "object" || Array.isArray(t)) throw new J(n, "nœud attendu ({\"box\": …}, {\"union\": [...]}…)");
	let i = t, a = Gn(i, [...Wn, ...Un], n, "forme 3D"), o = n ? `${n}.${a}` : a, s = i.segments === void 0 ? e.segments : Vn(i.segments, `${n}.segments`), c;
	switch (a) {
		case "box":
		case "cube": {
			let t = Z(i[a], 3, o, !0);
			if (t.some((e) => e <= 0)) throw new J(o, "dimensions positives attendues");
			c = Y(e, e.m.Manifold.cube(t, Hn(i.center)));
			break;
		}
		case "sphere": {
			let t = i.sphere, n = typeof t == "object" && t ? qn(t, o) : X(t, o, { positive: !0 });
			c = Y(e, e.m.Manifold.sphere(n, s));
			break;
		}
		case "cylinder": {
			let t = i.cylinder;
			if (!t || typeof t != "object") throw new J(o, "{h, r} attendu");
			let n = X(t.h, `${o}.h`, { positive: !0 }), r = t.r === void 0 ? t.d === void 0 ? void 0 : X(t.d, `${o}.d`, { positive: !0 }) / 2 : X(t.r, `${o}.r`, { positive: !0 }), a = t.r1 === void 0 ? t.d1 === void 0 ? r : X(t.d1, `${o}.d1`, { min: 0 }) / 2 : X(t.r1, `${o}.r1`, { min: 0 }), l = t.r2 === void 0 ? t.d2 === void 0 ? a : X(t.d2, `${o}.d2`, { min: 0 }) / 2 : X(t.r2, `${o}.r2`, { min: 0 });
			if (a === void 0 || l === void 0) throw new J(o, "r (ou d, r1 / r2) manquant");
			if (a <= 0 && l <= 0) throw new J(o, "un rayon doit être positif");
			a <= 0 ? (c = Y(e, e.m.Manifold.cylinder(n, l, 0, s, Hn(t.center))), c = Y(e, c.mirror([
				0,
				0,
				1
			])), Hn(t.center) || (c = Y(e, c.translate([
				0,
				0,
				n
			])))) : c = Y(e, e.m.Manifold.cylinder(n, a, l, s, Hn(t.center)));
			break;
		}
		case "extrude": {
			let t = i.extrude;
			if (!t || typeof t != "object") throw new J(o, "{shape, h} attendu");
			let n = Qn(e, t.shape, `${o}.shape`, r + 1), a = X(t.h, `${o}.h`, { positive: !0 }), s = t.twist === void 0 ? 0 : X(t.twist, `${o}.twist`, {
				min: -3600,
				max: 3600
			}), l = t.scaleTop === void 0 ? [1, 1] : Z(t.scaleTop, 2, `${o}.scaleTop`, !0);
			if (l.some((e) => e < 0 || e > 1e3)) throw new J(`${o}.scaleTop`, "0 à 1000");
			let u = t.divisions === void 0 ? s ? Math.min(256, Math.max(8, Math.ceil(Math.abs(s) / 5))) : 0 : Math.round(X(t.divisions, `${o}.divisions`, {
				min: 0,
				max: 512
			}));
			c = Y(e, n.extrude(a, u, s, l, Hn(t.center)));
			break;
		}
		case "revolve": {
			let t = i.revolve;
			if (!t || typeof t != "object") throw new J(o, "{shape, degrees} attendu");
			let n = Qn(e, t.shape, `${o}.shape`, r + 1);
			if (n.bounds().min[0] < -1e-9) throw new J(`${o}.shape`, "le profil doit rester du côté x ≥ 0 (x = rayon, y = hauteur)");
			let a = t.degrees === void 0 ? 360 : X(t.degrees, `${o}.degrees`, {
				min: -360,
				max: 360
			});
			if (a === 0) throw new J(`${o}.degrees`, "angle nul");
			c = Y(e, n.revolve(s, a));
			break;
		}
		case "repeat": {
			let t = i.repeat;
			if (!t || typeof t != "object") throw new J(o, "{node, count, step, rotate} attendu");
			let n = Math.round(X(t.count, `${o}.count`, {
				min: 1,
				max: q.repeat
			})), a = t.step === void 0 ? [
				0,
				0,
				0
			] : Z(t.step, 3, `${o}.step`), s = t.rotate === void 0 ? [
				0,
				0,
				0
			] : Z(t.rotate, 3, `${o}.rotate`), l = Kn(e, t.node, `${o}.node`, r + 1), u = [];
			for (let t = 0; t < n; t++) {
				let n = l;
				s.some(Boolean) && (n = Y(e, n.rotate([
					s[0] * t,
					s[1] * t,
					s[2] * t
				]))), a.some(Boolean) && (n = Y(e, n.translate([
					a[0] * t,
					a[1] * t,
					a[2] * t
				]))), u.push(n);
			}
			c = u.length === 1 ? u[0] : Y(e, e.m.Manifold.union(u));
			break;
		}
		case "use":
			c = Kn(e, Jn(e, i.use, o), `defs.${String(i.use)}`, r + 1), e.using.pop();
			break;
		default: {
			let t = i[a];
			if (!Array.isArray(t) || !t.length) throw new J(o, "liste de nœuds attendue");
			let n = t.map((t, n) => Kn(e, t, `${o}[${n}]`, r + 1));
			if (n.length === 1 && a !== "hull") c = n[0];
			else if (a === "union") c = Y(e, e.m.Manifold.union(n));
			else if (a === "intersection") c = Y(e, e.m.Manifold.intersection(n));
			else if (a === "hull") c = Y(e, e.m.Manifold.hull(n));
			else {
				let t = n.length > 2 ? Y(e, e.m.Manifold.union(n.slice(1))) : n[1];
				c = Y(e, n[0].subtract(t));
			}
		}
	}
	return Yn(e, c, i, n);
}
function qn(e, t) {
	if (e.r !== void 0) return X(e.r, `${t}.r`, { positive: !0 });
	if (e.d !== void 0) return X(e.d, `${t}.d`, { positive: !0 }) / 2;
	throw new J(t, "r ou d attendu");
}
function Jn(e, t, n) {
	if (typeof t != "string" || !Object.prototype.hasOwnProperty.call(e.defs, t)) throw new J(n, `définition inconnue « ${String(t)} »`);
	if (e.using.includes(t)) throw new J(n, `définition « ${t} » qui s'utilise elle-même`);
	return e.using.push(t), e.defs[t];
}
function Yn(e, t, n, r) {
	let i = t;
	if (n.scale !== void 0) {
		let t = Z(n.scale, 3, `${r}.scale`, !0);
		if (t.some((e) => e === 0)) throw new J(`${r}.scale`, "échelle nulle");
		i = Y(e, i.scale(t));
	}
	if (n.mirror !== void 0) {
		let t = Z(n.mirror, 3, `${r}.mirror`);
		if (!t.some(Boolean)) throw new J(`${r}.mirror`, "normale nulle");
		i = Y(e, i.mirror(t));
	}
	return n.rotate !== void 0 && (i = Y(e, i.rotate(Z(n.rotate, 3, `${r}.rotate`)))), n.at !== void 0 && (i = Y(e, i.translate(Z(n.at, 3, `${r}.at`)))), i;
}
var Xn = [
	"union",
	"difference",
	"intersection",
	"hull"
], Zn = [
	"rect",
	"square",
	"circle",
	"polygon",
	"path",
	"svg",
	"use",
	"slice",
	"project"
];
function Qn(e, t, n, r) {
	if (r > q.depth) throw new J(n, "imbrication trop profonde");
	if (Bn(e, n), !t || typeof t != "object" || Array.isArray(t)) throw new J(n, "forme 2D attendue ({\"rect\": …}, {\"circle\": …}, {\"path\": \"M…\"}…)");
	let i = t, a = Gn(i, [...Zn, ...Xn], n, "forme 2D"), o = `${n}.${a}`, s = i.segments === void 0 ? e.segments : Vn(i.segments, `${n}.segments`), c;
	switch (a) {
		case "rect":
		case "square": {
			let t = Z(i[a], 2, o, !0);
			if (t.some((e) => e <= 0)) throw new J(o, "dimensions positives attendues");
			c = Y(e, e.m.CrossSection.square(t, Hn(i.center)));
			break;
		}
		case "circle": {
			let t = i.circle, n = typeof t == "object" && t ? qn(t, o) : X(t, o, { positive: !0 });
			c = Y(e, e.m.CrossSection.circle(n, s));
			break;
		}
		case "polygon": {
			let t = $n(i.polygon, o);
			c = Y(e, new e.m.CrossSection(nr(t)));
			break;
		}
		case "path": {
			let t = i.path;
			if (typeof t != "string" || !t.trim()) throw new J(o, "chemin SVG attendu (\"M0 0 L10 0 …\")");
			let r = ie(t);
			if (!r) throw new J(o, "chemin SVG illisible");
			let a = se(r, i.tolerance === void 0 ? .05 : X(i.tolerance, `${n}.tolerance`, {
				min: .001,
				max: 10
			})).filter((e) => e.ring.length >= 3).map((e) => e.ring.map(([e, t]) => [e, -t]));
			if (!a.length) throw new J(o, "aucun contour fermé");
			c = Y(e, new e.m.CrossSection(nr(rr(a, o))));
			break;
		}
		case "svg": {
			let t = e.inputs.svg;
			if (!t || !t.layers.length) throw new J(o, "aucun SVG : brancher svg-from (dessin, fichier ouvert, texte SVG)");
			let n = i.svg && typeof i.svg == "object" ? i.svg : {}, r = Array.isArray(n.colors) ? n.colors.map((e) => In(e, "")).filter(Boolean) : null, a = t.layers.filter((e) => !r || r.includes(e.color));
			if (!a.length) throw new J(o, "aucun calque de ces couleurs dans le SVG");
			let s = a.map((t) => Y(e, new e.m.CrossSection(nr(rr(t.rings, o)))));
			if (c = s.length === 1 ? s[0] : Y(e, e.m.CrossSection.union(s)), n.fit !== void 0) {
				let t = Z(n.fit, 2, `${o}.fit`, !0), r = c.bounds(), i = r.max[0] - r.min[0], a = r.max[1] - r.min[1];
				if (i > 0 && a > 0) {
					let n = Math.min(t[0] / i, t[1] / a);
					c = Y(e, c.scale(n));
				}
			}
			break;
		}
		case "slice":
		case "project": {
			let t = i[a];
			if (!t || typeof t != "object") throw new J(o, a === "slice" ? "{node, z} attendu" : "{node} attendu");
			let n = Kn(e, t.node, `${o}.node`, r + 1);
			c = Y(e, a === "slice" ? n.slice(t.z === void 0 ? 0 : X(t.z, `${o}.z`)) : n.project());
			break;
		}
		case "use":
			c = Qn(e, Jn(e, i.use, o), `defs.${String(i.use)}`, r + 1), e.using.pop();
			break;
		default: {
			let t = i[a];
			if (!Array.isArray(t) || !t.length) throw new J(o, "liste de formes attendue");
			let n = t.map((t, n) => Qn(e, t, `${o}[${n}]`, r + 1));
			if (n.length === 1 && a !== "hull") c = n[0];
			else if (a === "union") c = Y(e, e.m.CrossSection.union(n));
			else if (a === "intersection") c = Y(e, e.m.CrossSection.intersection(n));
			else if (a === "hull") c = Y(e, e.m.CrossSection.hull(n));
			else {
				let t = n.length > 2 ? Y(e, e.m.CrossSection.union(n.slice(1))) : n[1];
				c = Y(e, n[0].subtract(t));
			}
		}
	}
	if (Hn(i.center) && (a === "path" || a === "svg" || a === "polygon")) {
		let t = c.bounds();
		c = Y(e, c.translate([-(t.min[0] + t.max[0]) / 2, -(t.min[1] + t.max[1]) / 2]));
	}
	return ar(e, c, i, n);
}
function $n(e, t) {
	if (!Array.isArray(e) || !e.length) throw new J(t, "liste de points [[x, y], …] attendue");
	return rr((Array.isArray(e[0]) && Array.isArray(e[0][0]) ? e : [e]).map((e, n) => {
		if (!Array.isArray(e) || e.length < 3) throw new J(`${t}[${n}]`, "3 points au moins");
		return e.map((e, r) => Z(e, 2, `${t}[${n}][${r}]`));
	}), t);
}
function er(e) {
	let t = 0;
	for (let n = 0, r = e.length - 1; n < e.length; r = n++) t += (e[r][0] - e[n][0]) * (e[r][1] + e[n][1]);
	return t / 2;
}
function tr(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
function nr(e) {
	let t = e.filter((e) => e.length >= 3);
	return t.map((e, n) => {
		let r = [(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2], i = 0;
		for (let e = 0; e < t.length; e++) e !== n && tr(r, t[e]) && i++;
		return er(e) > 0 == (i % 2 == 0) ? e : [...e].reverse();
	});
}
function rr(e, t) {
	if (e.reduce((e, t) => e + t.length, 0) > q.points) throw new J(t, `trop de points (${q.points} au plus)`);
	return e;
}
var ir = {
	round: "Round",
	square: "Square",
	miter: "Miter",
	bevel: "Bevel"
};
function ar(e, t, n, r) {
	let i = t;
	if (n.offset !== void 0) {
		let t = X(n.offset, `${r}.offset`, {
			min: -1e4,
			max: 1e4
		}), a = typeof n.join == "string" ? ir[n.join.toLowerCase()] : void 0;
		if (n.join !== void 0 && !a) throw new J(`${r}.join`, "round, square, miter ou bevel");
		i = Y(e, i.offset(t, a ?? "Round", 2, e.segments));
	}
	if (n.scale !== void 0) {
		let t = Z(n.scale, 2, `${r}.scale`, !0);
		if (t.some((e) => e === 0)) throw new J(`${r}.scale`, "échelle nulle");
		i = Y(e, i.scale(t));
	}
	if (n.mirror !== void 0) {
		let t = Z(n.mirror, 2, `${r}.mirror`);
		if (!t.some(Boolean)) throw new J(`${r}.mirror`, "normale nulle");
		i = Y(e, i.mirror(t));
	}
	return n.rotate !== void 0 && (i = Y(e, i.rotate(X(n.rotate, `${r}.rotate`, {
		min: -36e3,
		max: 36e3
	})))), n.at !== void 0 && (i = Y(e, i.translate(Z(n.at, 2, `${r}.at`)))), i;
}
// src/addons/solid/svg.ts
function or(e) {
	let t = an(e, { precision: 2e3 }), n = t.physical?.widthMm, r = t.physical?.heightMm, i = n && t.width > 0 ? n / t.width : r && t.height > 0 ? r / t.height : 25.4 / 96, a = [];
	for (let e of t.paths) {
		let n = ie(e.d);
		if (!n) continue;
		let r = se(n, .25 / i).filter((e) => e.ring.length >= 3).map((e) => e.ring.map(([e, n]) => [e * i, (t.height - n) * i]));
		r.length && a.push({
			color: String(e.color ?? "").toLowerCase(),
			rings: r
		});
	}
	return {
		layers: a,
		width: t.width * i,
		height: t.height * i
	};
}
// src/addons/solid/solid.ts
var sr = {
	status: "idle",
	error: null,
	warnings: [],
	volume: 0,
	area: 0,
	size: [
		0,
		0,
		0
	],
	bbox: null,
	triangles: 0,
	genus: 0,
	parts: [],
	asset: null,
	minDistance: .02,
	stl: null,
	threemf: null,
	glb: null,
	section: null,
	sectionFile: null,
	ms: 0,
	runs: 0,
	engine: `manifold-3d@${hn}`
}, cr = 4e5, Q = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t, lr = (e) => e.trim().replace(/[^\p{L}\p{N}_-]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "objet", $ = class extends e {
	constructor(...e) {
		super(...e), this.model = "", this.modelFrom = "", this.svgFrom = "", this.section = "", this.name = "objet", this.formats = "stl 3mf", this.debounce = 120, this.outDataProvider = "", this.stateValue = { ...sr }, this.unsubs = [], this.fromDp = void 0, this.svgText = null, this.svgSeq = 0, this.urls = [], this.timer = null, this.busy = !1, this.again = !1, this.gone = !1, this.runs = 0, this.lastSig = "", this.fileName = "objet";
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.gone = !1;
	}
	disconnectedCallback() {
		this.gone = !0, this.unsubs.forEach((e) => e()), this.unsubs = [], this.timer && clearTimeout(this.timer), this.timer = null, this.revoke(), this.lastSig = "", super.disconnectedCallback();
	}
	updated(e) {
		(e.has("modelFrom") || e.has("svgFrom")) && this.listen(), [
			"model",
			"section",
			"name",
			"formats"
		].some((t) => e.has(t)) && this.schedule();
	}
	listen() {
		if (this.unsubs.forEach((e) => e()), this.unsubs = [], this.fromDp = void 0, this.modelFrom && (this.fromDp = y(c(this.modelFrom)), this.unsubs.push(x(this.modelFrom, (e) => {
			this.fromDp = e, this.schedule();
		}))), this.svgText = null, this.svgFrom) {
			let e = (e) => void this.readSvg(e);
			e(y(c(this.svgFrom))), this.unsubs.push(x(this.svgFrom, e));
		}
		this.schedule();
	}
	async readSvg(e) {
		let t = ++this.svgSeq, n = ln(e), r = n ? null : cn(e);
		if (r) try {
			n = await (await fetch(r.url)).text();
		} catch {
			n = null;
		}
		t !== this.svgSeq || this.gone || n !== this.svgText && (this.svgText = n, this.schedule());
	}
	schedule() {
		!this.gone && this.isConnected && (this.busy ? this.again = !0 : (this.timer && clearTimeout(this.timer), this.timer = setTimeout(() => {
			this.timer = null, this.run();
		}, Math.max(0, Math.min(5e3, Number(this.debounce) || 0)))));
	}
	async run() {
		if (this.gone) return;
		if (this.busy) {
			this.again = !0;
			return;
		}
		let e = Ln(this.modelFrom ? mr(this.fromDp) : this.model);
		if (!e) {
			this.lastSig = "", this.revoke(), this.publish({
				...sr,
				runs: this.runs
			});
			return;
		}
		if ("error" in e) {
			this.publish({
				status: "error",
				error: e.error
			});
			return;
		}
		let t = this.modelFrom && pr(this.fromDp) || this.name, n = JSON.stringify([
			e.model,
			this.svgText?.length ?? 0,
			this.svgSeq,
			this.section,
			t,
			this.formats
		]);
		if (this.fileName = t, n === this.lastSig && this.stateValue.status === "ready") return;
		this.busy = !0;
		let r = performance.now(), i = [];
		try {
			fr || this.publish({
				status: "loading",
				error: null
			});
			let t = await xn();
			if (fr = !0, this.gone) return;
			this.publish({
				status: "working",
				error: null
			}), await new Promise((e) => setTimeout(e, 0));
			let a = { svg: this.svgText ? or(this.svgText) : null }, o = Rn(t, e.model, a);
			i = o.parts, this.finish(t, o.parts, o.warnings, r), this.lastSig = n;
		} catch (e) {
			this.lastSig = "", this.gone || this.publish({
				status: "error",
				error: String(e?.message ?? e),
				ms: Math.round(performance.now() - r)
			});
		} finally {
			for (let e of i) try {
				e.shape.delete();
			} catch {}
			this.busy = !1, this.again && !this.gone && (this.again = !1, this.schedule());
		}
	}
	finish(e, t, n, r) {
		let i = t.map((e) => ({
			name: e.name,
			color: e.color,
			mesh: Cn(e.shape.getMesh())
		})), a = t.map((e, t) => {
			let n = e.shape.boundingBox();
			return {
				name: e.name,
				color: e.color,
				volume: Q(e.shape.volume()),
				triangles: i[t].mesh.indices.length / 3,
				size: e.shape.isEmpty() ? [
					0,
					0,
					0
				] : [
					Q(n.max[0] - n.min[0]),
					Q(n.max[1] - n.min[1]),
					Q(n.max[2] - n.min[2])
				]
			};
		}), o = t.length === 1 ? t[0].shape : e.Manifold.union(t.map((e) => e.shape)), s = o !== t[0]?.shape;
		try {
			let e = o.boundingBox(), t = o.isEmpty(), s = t ? null : {
				min: e.min.map((e) => Q(e)),
				max: e.max.map((e) => Q(e))
			}, c = a.reduce((e, t) => e + t.triangles, 0), l = lr(this.fileName);
			this.revoke();
			let u = (e, t, n) => {
				let r = URL.createObjectURL(new Blob([e], { type: n }));
				return this.urls.push(r), {
					url: r,
					name: `${l}.${t}`,
					mime: n,
					size: e.byteLength
				};
			}, d = this.formats.toLowerCase().split(/[\s,]+/), f = u(Dn(i), "glb", "model/gltf-binary"), p = d.includes("stl") ? u(Tn(i, l), "stl", "model/stl") : null, m = null;
			d.includes("3mf") && (c <= 4e5 ? m = u(An(i), "3mf", "model/3mf") : n.push(`3MF non produit au-delà de ${cr} triangles : STL seulement`));
			let h = null, g = null, _ = this.section.trim().toLowerCase();
			if (_ && !t) {
				let e = _ === "project" ? null : Number(_);
				if (e === null || Number.isFinite(e)) {
					let t = e === null ? o.project() : o.slice(e);
					try {
						let r = t.toPolygons();
						if (r.length) {
							let e = Pn(r);
							h = {
								...e,
								width: Q(e.width),
								height: Q(e.height),
								area: Q(t.area())
							}, g = u(new TextEncoder().encode(e.svg), "svg", "image/svg+xml"), g.name = `${l}-coupe.svg`;
						} else n.push(e === null ? "projection vide" : `coupe vide à z = ${e} mm`);
					} finally {
						t.delete();
					}
				} else n.push("section : hauteur en mm ou project");
			}
			this.runs++, this.publish({
				status: "ready",
				error: null,
				warnings: n,
				volume: Q(o.volume()),
				area: Q(o.surfaceArea()),
				size: s ? [
					Q(s.max[0] - s.min[0]),
					Q(s.max[1] - s.min[1]),
					Q(s.max[2] - s.min[2])
				] : [
					0,
					0,
					0
				],
				bbox: s,
				triangles: c,
				genus: dr(o),
				parts: a,
				asset: {
					kind: "glb",
					url: f.url
				},
				minDistance: ur(s),
				glb: f,
				stl: p,
				threemf: m,
				section: h,
				sectionFile: g,
				ms: Math.round(performance.now() - r),
				runs: this.runs
			});
		} finally {
			s && o.delete();
		}
	}
	revoke() {
		for (let e of this.urls) try {
			URL.revokeObjectURL(e);
		} catch {}
		this.urls = [];
	}
	publish(e) {
		this.stateValue = {
			...this.stateValue,
			...e
		}, this.outDataProvider && l(this.outDataProvider, this.stateValue), this.dispatchEvent(new CustomEvent("solid-state", {
			detail: this.stateValue,
			bubbles: !0,
			composed: !0
		}));
	}
};
H([a({ type: String })], $.prototype, "model", void 0), H([a({
	type: String,
	attribute: "model-from"
})], $.prototype, "modelFrom", void 0), H([a({
	type: String,
	attribute: "svg-from"
})], $.prototype, "svgFrom", void 0), H([a({ type: String })], $.prototype, "section", void 0), H([a({ type: String })], $.prototype, "name", void 0), H([a({ type: String })], $.prototype, "formats", void 0), H([a({ type: Number })], $.prototype, "debounce", void 0), H([a({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), $ = H([i("sonic-solid")], $);
function ur(e) {
	if (!e) return .02;
	let t = Math.max(e.max[0] - e.min[0], e.max[1] - e.min[1], e.max[2] - e.min[2]) / 1e3;
	return Math.round(Math.max(.02, t * .5) * 1e3) / 1e3;
}
function dr(e) {
	let t = e.decompose();
	return t.forEach((e) => e.delete()), e.genus() + Math.max(0, t.length - 1);
}
var fr = !1;
function pr(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e.name : void 0;
	return typeof t == "string" ? t.trim() : "";
}
function mr(e) {
	return e && typeof e == "object" && !Array.isArray(e) && "model" in e ? e.model : e;
}
export { q as LIMITS, hn as MANIFOLD_VERSION, cr as MAX_3MF_TRIANGLES, $ as SonicSolid, In as cleanColor, Mn as crc32, Rn as evaluate, nr as evenOdd, xn as loadManifold, Cn as meshOf, Pn as polygonsToSvg, Ln as readModel, Sn as setManifoldLoader, or as svgLayers, An as to3mf, Dn as toGlb, Tn as toStl, Nn as zipStore };
