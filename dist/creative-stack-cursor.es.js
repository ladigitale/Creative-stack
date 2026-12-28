import { LitElement as e } from "lit";
import { customElement as t, property as n } from "lit/decorators.js";
import { set as r } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/ml/map-expr.ts
var i = {
	min: Math.min,
	max: Math.max,
	abs: Math.abs,
	pow: Math.pow,
	sqrt: Math.sqrt,
	floor: Math.floor,
	round: Math.round,
	log2: Math.log2,
	sign: Math.sign,
	clamp: (e, t, n) => Math.min(Math.max(e, t), n),
	mix: (e, t, n) => e + (t - e) * n
};
function a(e) {
	let t = [], n = /\s*(?:(\d+(?:\.\d+)?(?:e[+-]?\d+)?)|([A-Za-z_][A-Za-z0-9_.]*)|(&&|\|\||==|!=|<=|>=|[-+*/%<>!?:(),]))/giy, r = 0;
	for (; r < e.length;) {
		n.lastIndex = r;
		let i = n.exec(e);
		if (!i) {
			if (/^\s*$/.test(e.slice(r))) break;
			throw Error(`caractère inattendu « ${e.slice(r).trim()[0]} »`);
		}
		r = n.lastIndex, i[1] === void 0 ? i[2] === void 0 ? t.push({
			k: "op",
			v: i[3]
		}) : t.push({
			k: "id",
			v: i[2]
		}) : t.push({
			k: "num",
			v: i[1]
		});
	}
	return t.push({
		k: "end",
		v: ""
	}), t;
}
var o = class {
	constructor(e) {
		this.toks = e, this.i = 0, this.or = () => this.binLevel(() => this.and(), ["||"]), this.and = () => this.binLevel(() => this.eq(), ["&&"]), this.eq = () => this.binLevel(() => this.cmp(), ["==", "!="]), this.cmp = () => this.binLevel(() => this.add(), [
			"<",
			">",
			"<=",
			">="
		]), this.add = () => this.binLevel(() => this.mul(), ["+", "-"]), this.mul = () => this.binLevel(() => this.unary(), [
			"*",
			"/",
			"%"
		]);
	}
	peek() {
		return this.toks[this.i];
	}
	eat(e) {
		let t = this.toks[this.i];
		if (e !== void 0 && t.v !== e) throw Error(`« ${e} » attendu`);
		return this.i++, t;
	}
	isOp(e) {
		let t = this.peek();
		return t.k === "op" && t.v === e;
	}
	parseAll() {
		let e = this.ternary();
		if (this.peek().k !== "end") throw Error(`« ${this.peek().v} » inattendu`);
		return e;
	}
	ternary() {
		let e = this.or();
		if (this.isOp("?")) {
			this.eat("?");
			let t = this.ternary();
			return this.eat(":"), {
				t: "cond",
				c: e,
				a: t,
				b: this.ternary()
			};
		}
		return e;
	}
	binLevel(e, t) {
		let n = e();
		for (; this.peek().k === "op" && t.includes(this.peek().v);) n = {
			t: "bin",
			op: this.eat().v,
			a: n,
			b: e()
		};
		return n;
	}
	unary() {
		return this.isOp("-") || this.isOp("!") ? {
			t: "un",
			op: this.eat().v,
			a: this.unary()
		} : this.primary();
	}
	primary() {
		let e = this.eat();
		if (e.k === "num") return {
			t: "num",
			v: Number(e.v)
		};
		if (e.k === "id") {
			if (this.isOp("(")) {
				if (!(e.v in i)) throw Error(`fonction inconnue « ${e.v} »`);
				this.eat("(");
				let t = [];
				if (!this.isOp(")")) for (t.push(this.ternary()); this.isOp(",");) this.eat(","), t.push(this.ternary());
				return this.eat(")"), {
					t: "call",
					fn: e.v,
					args: t
				};
			}
			return {
				t: "path",
				v: e.v.split(".")
			};
		}
		if (e.k === "op" && e.v === "(") {
			let e = this.ternary();
			return this.eat(")"), e;
		}
		throw Error(`« ${e.v || "fin"} » inattendu`);
	}
};
function s(e) {
	let t = [];
	try {
		for (let n of e.split(";")) {
			let e = n.trim();
			if (!e) continue;
			let r = e.indexOf("=");
			if (r <= 0 || e[r + 1] === "=") throw Error(`affectation attendue (clé=expression) dans « ${e} »`);
			let i = e.slice(0, r).trim();
			if (!/^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/.test(i)) throw Error(`clé invalide « ${i} »`);
			if (i.split(".").some((e) => e === "__proto__" || e === "constructor" || e === "prototype")) throw Error(`clé interdite « ${i} »`);
			t.push({
				key: i,
				node: new o(a(e.slice(r + 1))).parseAll()
			});
		}
	} catch (e) {
		return {
			ok: !1,
			error: e instanceof Error ? e.message : String(e)
		};
	}
	return {
		ok: !0,
		assigns: t
	};
}
function c(e, t) {
	let n = e;
	for (let e of t) {
		if (typeof n != "object" || !n) return 0;
		n = n[e];
	}
	return typeof n == "number" ? Number.isFinite(n) ? n : 0 : typeof n == "boolean" ? +!!n : 0;
}
function l(e, t) {
	switch (e.t) {
		case "num": return e.v;
		case "path": return c(t, e.v);
		case "un": return e.op === "-" ? -l(e.a, t) : +!l(e.a, t);
		case "cond": return l(e.c, t) ? l(e.a, t) : l(e.b, t);
		case "call": return i[e.fn](...e.args.map((e) => l(e, t)));
		case "bin": {
			if (e.op === "&&") return l(e.a, t) && l(e.b, t) ? 1 : 0;
			if (e.op === "||") return l(e.a, t) || l(e.b, t) ? 1 : 0;
			let n = l(e.a, t), r = l(e.b, t);
			switch (e.op) {
				case "+": return n + r;
				case "-": return n - r;
				case "*": return n * r;
				case "/": return r === 0 ? 0 : n / r;
				case "%": return r === 0 ? 0 : n % r;
				case "<": return +(n < r);
				case ">": return +(n > r);
				case "<=": return +(n <= r);
				case ">=": return +(n >= r);
				case "==": return +(n === r);
				case "!=": return n === r ? 0 : 1;
			}
			return 0;
		}
	}
}
function u(e, t) {
	let n = {};
	if (!e.ok) return n;
	for (let r of e.assigns) {
		let e = l(r.node, t);
		n[r.key] = Number.isFinite(e) ? e : 0;
	}
	return n;
}
function d(e, t, n) {
	let r = t.split(".");
	if (r.some((e) => e === "__proto__" || e === "constructor" || e === "prototype")) return;
	let i = e;
	for (let e = 0; e < r.length - 1; e++) {
		let t = i[r[e]];
		typeof t == "object" && t || (i[r[e]] = {}), i = i[r[e]];
	}
	i[r[r.length - 1]] = n;
}
var f = /* @__PURE__ */ new Map();
function p(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = f.get(n);
	if (r || (r = s(n), f.size > 64 && f.clear(), f.set(n, r)), !r.ok) return e;
	let i = { ...e }, a = u(r, e);
	for (let [e, t] of Object.entries(a)) d(i, e, t);
	return i;
}
// src/addons/scroll/core.ts
function m(e, t, n, r) {
	if (r >= 1) return t;
	if (r <= 0) return e;
	let i = 1 - (1 - r) ** (Math.max(0, n) * 60);
	return e + (t - e) * i;
}
function h(e, t, n, r = .08) {
	let i = 1 - Math.exp(-Math.max(0, n) / r);
	return e + (t - e) * i;
}
var g = (e, t = 4) => {
	let n = 10 ** t;
	return Math.round(e * n) / n;
};
// src/addons/cursor/core.ts
function _(e, t, n, r, i, a) {
	let o = e.left + e.width / 2, s = e.top + e.height / 2;
	if (!(t >= e.left - r && t <= e.left + e.width + r && n >= e.top - r && n <= e.top + e.height + r)) return {
		dx: 0,
		dy: 0,
		active: !1
	};
	let c = (t - o) * i, l = (n - s) * i, u = Math.hypot(c, l);
	return u > a && u > 0 && (c = c / u * a, l = l / u * a), {
		dx: c,
		dy: l,
		active: !0
	};
}
function v(e) {
	for (let t of e) if (t && typeof t == "object" && typeof t.hasAttribute == "function" && t.hasAttribute("data-cursor")) {
		let e = t;
		return {
			name: e.getAttribute("data-cursor") ?? "",
			id: e.id ?? ""
		};
	}
	return null;
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function y(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
var b = {
	x: 0,
	y: 0,
	nx: 0,
	ny: 0,
	smoothX: 0,
	smoothY: 0,
	vx: 0,
	vy: 0,
	speed: 0,
	down: !1,
	inside: !1,
	touch: !1,
	hover: null
}, x = class extends e {
	constructor(...e) {
		super(...e), this.follower = "none", this.size = 16, this.color = "", this.blend = "normal", this.smooth = .2, this.hoverScale = 2.5, this.hideNative = !1, this.magnetic = "", this.magneticStrength = .35, this.magneticRadius = 60, this.magneticMax = 14, this.map = "", this.outDataProvider = "", this.state = { ...b }, this.tx = 0, this.ty = 0, this.sx = 0, this.sy = 0, this.lx = 0, this.ly = 0, this.lt = 0, this.vx = 0, this.vy = 0, this.hover = null, this.raf = 0, this.dot = null, this.shifts = /* @__PURE__ */ new Map(), this.mo = null, this.magnets = [], this.styleEl = null, this.seen = !1, this.onMove = (e) => {
			this.tx = e.clientX, this.ty = e.clientY, this.seen ||= (this.sx = this.lx = e.clientX, this.sy = this.ly = e.clientY, !0), this.state = {
				...this.state,
				inside: !0,
				touch: e.pointerType !== "mouse"
			}, this.hover = v(typeof e.composedPath == "function" ? e.composedPath() : []), this.wake();
		}, this.onDown = (e) => {
			this.onMove(e), this.state = {
				...this.state,
				down: !0
			}, this.wake();
		}, this.onUp = () => {
			this.state = {
				...this.state,
				down: !1
			}, this.wake();
		}, this.onLeave = () => {
			this.state = {
				...this.state,
				inside: !1
			}, this.hover = null, this.wake();
		};
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", window.addEventListener("pointermove", this.onMove, { passive: !0 }), window.addEventListener("pointerdown", this.onDown, { passive: !0 }), window.addEventListener("pointerup", this.onUp, { passive: !0 }), window.addEventListener("pointercancel", this.onUp, { passive: !0 }), document.documentElement.addEventListener("pointerleave", this.onLeave), this.lt = performance.now(), this.refresh(), typeof MutationObserver < "u" && (this.mo = new MutationObserver(() => this.refresh(!0)), this.mo.observe(this.tree() instanceof Document ? document.body : this.tree(), {
			childList: !0,
			subtree: !0
		}));
	}
	disconnectedCallback() {
		window.removeEventListener("pointermove", this.onMove), window.removeEventListener("pointerdown", this.onDown), window.removeEventListener("pointerup", this.onUp), window.removeEventListener("pointercancel", this.onUp), document.documentElement.removeEventListener("pointerleave", this.onLeave), this.mo?.disconnect(), this.mo = null, cancelAnimationFrame(this.raf), this.raf = 0, this.releaseMagnets(), this.dot?.remove(), this.dot = null, this.styleEl?.remove(), this.styleEl = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("follower") || e.has("size") || e.has("color") || e.has("blend") || e.has("hideNative") || e.has("magnetic")) && this.refresh();
	}
	tree() {
		let e = this.getRootNode();
		return e instanceof Document || e instanceof ShadowRoot ? e : document;
	}
	finePointer() {
		return typeof matchMedia == "function" && matchMedia("(hover: hover) and (pointer: fine)").matches;
	}
	reduced() {
		return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
	}
	refresh(e = !1) {
		let t = [];
		if (this.magnetic.trim()) try {
			t = [...this.tree().querySelectorAll(this.magnetic)].slice(0, 100);
		} catch {
			t = [];
		}
		for (let e of this.magnets) t.includes(e) || this.release(e);
		if (this.magnets = t, e) return;
		let n = this.follower !== "none";
		if (n && !this.dot && (this.dot = document.createElement("div"), this.dot.setAttribute("aria-hidden", "true"), document.body.appendChild(this.dot)), !n && this.dot && (this.dot.remove(), this.dot = null), this.dot) {
			let e = this.dot.style, t = Math.max(2, Math.min(200, Number(this.size) || 16));
			e.cssText = `position:fixed;left:0;top:0;width:${t}px;height:${t}px;margin:${-t / 2}px 0 0 ${-t / 2}px;border-radius:50%;pointer-events:none;z-index:2147483000;will-change:transform;opacity:0;transition:opacity .2s;` + (this.follower === "ring" ? `border:2px solid ${S(this.color)};box-sizing:border-box;` : `background:${S(this.color)};`) + (this.blend === "difference" ? "mix-blend-mode:difference;" : "");
		}
		this.hideNative && !this.styleEl ? (this.styleEl = document.createElement("style"), this.styleEl.textContent = "@media (hover: hover) and (pointer: fine){html,html *{cursor:none !important}}", document.head.appendChild(this.styleEl)) : !this.hideNative && this.styleEl && (this.styleEl.remove(), this.styleEl = null);
	}
	wake() {
		!this.raf && this.isConnected && (this.raf = requestAnimationFrame((e) => this.frame(e)));
	}
	release(e) {
		e.style.removeProperty("translate"), e.style.removeProperty("--mx"), e.style.removeProperty("--my"), this.shifts.delete(e);
	}
	releaseMagnets() {
		for (let e of this.magnets) this.release(e);
		this.magnets = [];
	}
	frame(e) {
		this.raf = 0;
		let t = Math.min(.25, Math.max(.001, (e - this.lt) / 1e3));
		this.lt = e;
		let n = this.reduced(), i = n ? 1 : Math.max(.01, Math.min(1, Number(this.smooth) || .2));
		this.sx = m(this.sx, this.tx, t, i), this.sy = m(this.sy, this.ty, t, i), Math.abs(this.sx - this.tx) < .05 && (this.sx = this.tx), Math.abs(this.sy - this.ty) < .05 && (this.sy = this.ty), this.vx = h(this.vx, (this.tx - this.lx) / t, t), this.vy = h(this.vy, (this.ty - this.ly) / t, t), Math.abs(this.vx) < 1 && this.tx === this.lx && (this.vx = 0), Math.abs(this.vy) < 1 && this.ty === this.ly && (this.vy = 0), this.lx = this.tx, this.ly = this.ty;
		let a = !1, o = Math.max(.05, Math.min(1, Number(this.smooth) || .2));
		for (let e of this.magnets) {
			let r = e.getBoundingClientRect(), i = this.state.inside && !this.state.touch ? _({
				left: r.left - (this.shifts.get(e)?.x ?? 0),
				top: r.top - (this.shifts.get(e)?.y ?? 0),
				width: r.width,
				height: r.height
			}, this.tx, this.ty, Number(this.magneticRadius) || 0, Math.max(0, Math.min(1, Number(this.magneticStrength) || 0)), Math.max(0, Number(this.magneticMax) || 0)) : {
				dx: 0,
				dy: 0,
				active: !1
			}, s = this.shifts.get(e) ?? {
				x: 0,
				y: 0
			}, c = n ? i.dx : m(s.x, i.dx, t, Math.max(.12, o)), l = n ? i.dy : m(s.y, i.dy, t, Math.max(.12, o)), u = Math.abs(c - i.dx) < .05 ? i.dx : c, d = Math.abs(l - i.dy) < .05 ? i.dy : l;
			(u !== s.x || d !== s.y) && (this.shifts.set(e, {
				x: u,
				y: d
			}), u === 0 && d === 0 ? this.release(e) : (e.style.translate = `${g(u, 2)}px ${g(d, 2)}px`, e.style.setProperty("--mx", `${g(u, 2)}px`), e.style.setProperty("--my", `${g(d, 2)}px`))), (u !== i.dx || d !== i.dy) && (a = !0);
		}
		if (this.dot) {
			let e = this.state.inside && !this.state.touch && this.finePointer();
			this.dot.style.opacity = e ? "1" : "0";
			let t = this.hover && this.hoverScale > 0 ? Math.min(8, this.hoverScale) : 1;
			this.dot.style.transform = `translate3d(${g(this.sx, 1)}px, ${g(this.sy, 1)}px, 0) scale(${this.state.down ? t * .85 : t})`;
		}
		let s = Math.max(1, window.innerWidth), c = Math.max(1, window.innerHeight);
		this.state = {
			...this.state,
			x: g(this.tx, 1),
			y: g(this.ty, 1),
			nx: g(this.tx / s),
			ny: g(this.ty / c),
			smoothX: g(this.sx, 1),
			smoothY: g(this.sy, 1),
			vx: g(this.vx, 1),
			vy: g(this.vy, 1),
			speed: g(Math.hypot(this.vx, this.vy), 1),
			hover: this.hover
		}, this.map && (this.state = p(this.state, this.map)), this.outDataProvider && r(this.outDataProvider, this.state), this.dispatchEvent(new CustomEvent("cursor-state", {
			detail: this.state,
			bubbles: !0,
			composed: !0
		})), (this.sx !== this.tx || this.sy !== this.ty || this.vx !== 0 || this.vy !== 0 || a) && this.wake();
	}
	getState() {
		return this.state;
	}
};
y([n({ type: String })], x.prototype, "follower", void 0), y([n({ type: Number })], x.prototype, "size", void 0), y([n({ type: String })], x.prototype, "color", void 0), y([n({ type: String })], x.prototype, "blend", void 0), y([n({ type: Number })], x.prototype, "smooth", void 0), y([n({
	type: Number,
	attribute: "hover-scale"
})], x.prototype, "hoverScale", void 0), y([n({
	type: Boolean,
	attribute: "hide-native"
})], x.prototype, "hideNative", void 0), y([n({ type: String })], x.prototype, "magnetic", void 0), y([n({
	type: Number,
	attribute: "magnetic-strength"
})], x.prototype, "magneticStrength", void 0), y([n({
	type: Number,
	attribute: "magnetic-radius"
})], x.prototype, "magneticRadius", void 0), y([n({
	type: Number,
	attribute: "magnetic-max"
})], x.prototype, "magneticMax", void 0), y([n({ type: String })], x.prototype, "map", void 0), y([n({
	type: String,
	attribute: "out-data-provider"
})], x.prototype, "outDataProvider", void 0), x = y([t("sonic-cursor")], x);
function S(e) {
	let t = e.trim();
	return /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/-]+\)|[a-z]{3,20}|var\(--[\w-]+\))$/i.test(t) ? t : "var(--sc-primary, #4f46e5)";
}
export { x as SonicCursor, v as hoverTarget, _ as magneticOffset };
