import { LitElement as e } from "lit";
import { customElement as t, property as n } from "lit/decorators.js";
import { dp as r, set as i } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/ml/map-expr.ts
var a = {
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
function o(e) {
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
var s = class {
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
				if (!(e.v in a)) throw Error(`fonction inconnue « ${e.v} »`);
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
function c(e) {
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
				node: new s(o(e.slice(r + 1))).parseAll()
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
function l(e, t) {
	let n = e;
	for (let e of t) {
		if (typeof n != "object" || !n) return 0;
		n = n[e];
	}
	return typeof n == "number" ? Number.isFinite(n) ? n : 0 : typeof n == "boolean" ? +!!n : 0;
}
function u(e, t) {
	switch (e.t) {
		case "num": return e.v;
		case "path": return l(t, e.v);
		case "un": return e.op === "-" ? -u(e.a, t) : +!u(e.a, t);
		case "cond": return u(e.c, t) ? u(e.a, t) : u(e.b, t);
		case "call": return a[e.fn](...e.args.map((e) => u(e, t)));
		case "bin": {
			if (e.op === "&&") return u(e.a, t) && u(e.b, t) ? 1 : 0;
			if (e.op === "||") return u(e.a, t) || u(e.b, t) ? 1 : 0;
			let n = u(e.a, t), r = u(e.b, t);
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
function d(e, t) {
	let n = {};
	if (!e.ok) return n;
	for (let r of e.assigns) {
		let e = u(r.node, t);
		n[r.key] = Number.isFinite(e) ? e : 0;
	}
	return n;
}
function f(e, t, n) {
	let r = t.split(".");
	if (r.some((e) => e === "__proto__" || e === "constructor" || e === "prototype")) return;
	let i = e;
	for (let e = 0; e < r.length - 1; e++) {
		let t = i[r[e]];
		typeof t == "object" && t || (i[r[e]] = {}), i = i[r[e]];
	}
	i[r[r.length - 1]] = n;
}
var p = /* @__PURE__ */ new Map();
function m(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = p.get(n);
	if (r || (r = c(n), p.size > 64 && p.clear(), p.set(n, r)), !r.ok) return e;
	let i = { ...e }, a = d(r, e);
	for (let [e, t] of Object.entries(a)) f(i, e, t);
	return i;
}
// src/shared/audio/dp.ts
function h(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var g = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function _(e, t) {
	let n = r(e), i = null, a = !1, o = (e) => {
		let n = h(e);
		i = g(n), t(n);
	}, s = () => {
		if (a || typeof n.get != "function") return;
		let e = h(n.get()), r = g(e);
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
var v = class {
	feed(e) {
		let t = typeof e == "number" ? e : Number(e?.n);
		if (!Number.isFinite(t)) return !1;
		let n = this.last;
		return this.last = t, n !== void 0 && t > n;
	}
	reset() {
		this.last = void 0;
	}
}, y = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
function b(e, t, n, r) {
	if (r >= 1) return t;
	if (r <= 0) return e;
	let i = 1 - (1 - r) ** (Math.max(0, n) * 60);
	return e + (t - e) * i;
}
function x(e, t) {
	let n = Math.max(1, e.height), r = t + n, i = y((t - e.top) / r), a = n - t;
	return {
		progress: i,
		pin: y(a > 1 ? -e.top / a : -e.top / n),
		visible: y(Math.max(0, Math.min(e.bottom, t) - Math.max(e.top, 0)) / Math.max(1, t)),
		inView: e.bottom > 0 && e.top < t
	};
}
function S(e, t) {
	if (!e.length) return -1;
	let n = t / 2, r = 0, i = Infinity;
	for (let t = 0; t < e.length; t++) {
		let a = e[t];
		if (a.top <= n && a.bottom > n) return t;
		let o = a.top > n ? a.top - n : n - a.bottom;
		o < i && (i = o, r = t);
	}
	return r;
}
function C(e, t, n, r = .08) {
	let i = 1 - Math.exp(-Math.max(0, n) / r);
	return e + (t - e) * i;
}
var w = (e, t = 4) => {
	let n = 10 ** t;
	return Math.round(e * n) / n;
};
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function T(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
var E = {
	y: 0,
	max: 0,
	progress: 0,
	smoothY: 0,
	smoothProgress: 0,
	velocity: 0,
	direction: 0,
	atTop: !0,
	atEnd: !1,
	active: {
		index: -1,
		id: "",
		progress: 0,
		pin: 0
	},
	sections: []
}, D = class extends e {
	constructor(...e) {
		super(...e), this.target = "", this.sections = "", this.smooth = .1, this.control = "", this.map = "", this.outDataProvider = "", this.state = { ...E }, this.smoothY = 0, this.lastY = 0, this.lastT = 0, this.velocity = 0, this.raf = 0, this.scroller = null, this.trigger = new v(), this.unsubs = [], this.ro = null, this.mo = null, this.wake = () => {
			!this.raf && this.isConnected && (this.raf = requestAnimationFrame((e) => this.frame(e)));
		}, this.endUntil = 0, this.endRaf = 0, this.stopEnd = () => {
			this.endUntil = 0;
		};
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.attach(), this.listen();
	}
	disconnectedCallback() {
		this.detach();
		for (let e of this.unsubs) e();
		this.unsubs = [], super.disconnectedCallback();
	}
	updated(e) {
		e.has("target") && (this.detach(), this.attach()), e.has("control") && this.listen(), (e.has("sections") || e.has("smooth")) && this.wake();
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.trigger.reset(), this.control && this.unsubs.push(_(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e;
			t.to !== void 0 && this.trigger.feed(t.n) && this.scrollTo(t.to);
		}));
	}
	tree() {
		let e = this.getRootNode();
		return e instanceof Document || e instanceof ShadowRoot ? e : document;
	}
	query(e) {
		try {
			return this.tree().querySelector(e) ?? document.querySelector(e);
		} catch {
			return null;
		}
	}
	element() {
		let e = this.target.trim().replace(/^#/, "");
		if (e) return this.tree().getElementById?.(e) ?? document.getElementById(e);
		let t = this.parentElement ?? this.getRootNode().host ?? null;
		for (; t instanceof Element;) {
			let e = getComputedStyle(t).overflowY;
			if (e === "auto" || e === "scroll" || e === "overlay") return t;
			if (t === document.documentElement) break;
			t = t.parentElement ?? t.getRootNode().host ?? null;
		}
		return null;
	}
	attach() {
		let e = this.element();
		this.scroller = e ?? window, this.scroller.addEventListener("scroll", this.wake, { passive: !0 }), window.addEventListener("resize", this.wake, { passive: !0 });
		let t = this.position();
		this.smoothY = this.lastY = t, this.lastT = performance.now(), typeof ResizeObserver < "u" && (this.ro = new ResizeObserver(this.wake), this.ro.observe(e ?? document.documentElement)), typeof MutationObserver < "u" && (this.mo = new MutationObserver(this.wake), this.mo.observe(this.tree() instanceof Document ? document.body : this.tree(), {
			childList: !0,
			subtree: !0
		})), this.frame(this.lastT, !0);
	}
	detach() {
		this.scroller?.removeEventListener("scroll", this.wake), window.removeEventListener("resize", this.wake), this.ro?.disconnect(), this.ro = null, this.mo?.disconnect(), this.mo = null, cancelAnimationFrame(this.raf), this.raf = 0, this.scroller = null;
	}
	position() {
		let e = this.scroller;
		return e instanceof Element ? e.scrollTop : window.scrollY || document.documentElement.scrollTop || 0;
	}
	metrics() {
		let e = this.scroller;
		if (e instanceof Element) return {
			max: Math.max(0, e.scrollHeight - e.clientHeight),
			vh: e.clientHeight,
			top: e.getBoundingClientRect().top
		};
		let t = document.documentElement;
		return {
			max: Math.max(0, Math.max(t.scrollHeight, document.body?.scrollHeight ?? 0) - window.innerHeight),
			vh: window.innerHeight,
			top: 0
		};
	}
	followEnd() {
		let e = this.scroller, t = () => {
			let { max: t } = this.metrics();
			e instanceof Element ? e.scrollTo({
				top: t,
				behavior: "auto"
			}) : window.scrollTo({
				top: t,
				behavior: "auto"
			});
		}, n = this.endUntil === 0;
		if (this.endUntil = performance.now() + 900, n) for (let t of [
			"wheel",
			"touchstart",
			"keydown",
			"pointerdown"
		]) (e ?? window).addEventListener(t, this.stopEnd, {
			passive: !0,
			once: !0
		});
		t(), cancelAnimationFrame(this.endRaf);
		let r = () => {
			!this.endUntil || performance.now() > this.endUntil || !this.isConnected ? this.endUntil = 0 : (this.position() < this.metrics().max - 1 && t(), this.endRaf = requestAnimationFrame(r));
		};
		this.endRaf = requestAnimationFrame(r);
	}
	scrollTo(e) {
		if (this.scroller && (this.element() ?? window) !== this.scroller && (this.detach(), this.attach()), e === "end") {
			this.followEnd();
			return;
		}
		let t = matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", n = this.scroller, r = null;
		if (typeof e == "number" && Number.isFinite(e)) r = e;
		else if (typeof e == "string" && e.trim()) {
			let t = e.trim(), n = Number(t);
			if (Number.isFinite(n) && /^-?[\d.]+$/.test(t)) r = n;
			else {
				let e = this.query(t.startsWith("#") || /[.[\s>:]/.test(t) ? t : `#${t}`);
				e && (r = this.position() + e.getBoundingClientRect().top - this.metrics().top);
			}
		}
		r !== null && (n instanceof Element ? n.scrollTo({
			top: r,
			behavior: t
		}) : window.scrollTo({
			top: r,
			behavior: t
		}));
	}
	reduced() {
		return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
	}
	frame(e, t = !1) {
		this.raf = 0;
		let n = t ? 0 : Math.min(.25, Math.max(.001, (e - this.lastT) / 1e3));
		this.lastT = e;
		let r = this.position(), { max: a, vh: o, top: s } = this.metrics(), c = n > 0 ? (r - this.lastY) / n : 0;
		this.velocity = n > 0 ? C(this.velocity, c, n) : 0, Math.abs(this.velocity) < 1 && r === this.lastY && (this.velocity = 0), this.lastY = r, this.smoothY = this.reduced() ? r : b(this.smoothY, r, n || 1 / 60, y(Number.isFinite(this.smooth) ? this.smooth : .1) || .1), Math.abs(this.smoothY - r) < .05 && (this.smoothY = r);
		let l = [], u = [];
		if (this.sections.trim()) {
			let e = [];
			try {
				e = [...this.tree().querySelectorAll(this.sections)].slice(0, 100);
			} catch {
				e = [];
			}
			e.forEach((e, t) => {
				let n = e.getBoundingClientRect();
				l.push({
					top: n.top - s,
					bottom: n.bottom - s,
					height: n.height
				}), u.push(e.id || `section-${t + 1}`);
			});
		}
		let d = l.map((e, t) => {
			let n = x(e, o);
			return {
				id: u[t],
				index: t,
				progress: w(n.progress),
				pin: w(n.pin),
				visible: w(n.visible),
				inView: n.inView
			};
		}), f = S(l, o), p = a > 0 ? y(r / a) : 0;
		this.state = {
			y: w(r, 1),
			max: w(a, 1),
			progress: w(p),
			smoothY: w(this.smoothY, 2),
			smoothProgress: w(a > 0 ? y(this.smoothY / a) : 0),
			velocity: w(this.velocity, 1),
			direction: this.velocity > 5 ? 1 : this.velocity < -5 ? -1 : 0,
			atTop: r <= 1,
			atEnd: a > 0 && r >= a - 1,
			active: f >= 0 ? {
				index: f,
				id: u[f],
				progress: d[f].progress,
				pin: d[f].pin
			} : {
				index: -1,
				id: "",
				progress: 0,
				pin: 0
			},
			sections: d
		}, this.map && (this.state = m(this.state, this.map)), this.outDataProvider && i(this.outDataProvider, this.state), this.dispatchEvent(new CustomEvent("scroll-state", {
			detail: this.state,
			bubbles: !0,
			composed: !0
		})), (this.smoothY !== r || this.velocity !== 0) && this.wake();
	}
	getState() {
		return this.state;
	}
};
T([n({ type: String })], D.prototype, "target", void 0), T([n({ type: String })], D.prototype, "sections", void 0), T([n({ type: Number })], D.prototype, "smooth", void 0), T([n({ type: String })], D.prototype, "control", void 0), T([n({ type: String })], D.prototype, "map", void 0), T([n({
	type: String,
	attribute: "out-data-provider"
})], D.prototype, "outDataProvider", void 0), D = T([t("sonic-scroll")], D);
export { D as SonicScroll, S as activeSection, C as ema, x as sectionMetrics, b as smoothTo };
