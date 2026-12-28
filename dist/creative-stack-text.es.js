import { LitElement as e } from "lit";
import { customElement as t, property as n } from "lit/decorators.js";
import { dp as r, set as i } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/audio/dp.ts
function a(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var o = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function s(e, t) {
	let n = r(e), i = null, s = !1, c = (e) => {
		let n = a(e);
		i = o(n), t(n);
	}, l = () => {
		if (s || typeof n.get != "function") return;
		let e = a(n.get()), r = o(e);
		if (r !== i) {
			i = r, s = !0;
			try {
				t(e);
			} finally {
				s = !1;
			}
		}
	};
	return n.onAssign(c), n.onInternalMutation?.(l), () => {
		n.offAssign(c), n.offInternalMutation?.(l);
	};
}
// src/shared/media/control.ts
function c(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
var l = [
	"rise",
	"fade",
	"blur",
	"wipe",
	"scale",
	"slide"
];
function u(e, t) {
	let n = [];
	if (t === "chars") for (let t of Array.from(e)) n.push({
		text: t,
		unit: !/\s/.test(t)
	});
	else for (let t of e.split(/(\s+)/)) t !== "" && n.push({
		text: t,
		unit: !/^\s+$/.test(t)
	});
	let r = 0;
	return n.map((e) => e.unit && ++r > 2e3 ? {
		text: e.text,
		unit: !1
	} : e);
}
var d = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
function f(e, t) {
	let n = d(e);
	return t === "out" ? 1 - (1 - n) ** 3 : t === "inout" ? n < .5 ? 4 * n * n * n : 1 - (-2 * n + 2) ** 3 / 2 : n;
}
function p(e, t, n, r) {
	let i = d(n);
	if (t <= 1) return i;
	let a = d(r), o = 1 - a, s = e / (t - 1) * a;
	return o <= 1e-4 ? +(i >= s) : d((i - s) / o);
}
var m = (e) => Math.round(e * 1e3) / 1e3;
function h(e, t, n) {
	let r = d(t), i = {
		outerClip: !1,
		opacity: 1,
		transform: "",
		filter: "",
		clipPath: ""
	};
	switch (e) {
		case "rise": return {
			...i,
			outerClip: !0,
			transform: r >= 1 ? "" : `translateY(${m((1 - r) * 110)}%)`
		};
		case "fade": return {
			...i,
			opacity: m(r)
		};
		case "blur": return {
			...i,
			opacity: m(r),
			filter: r >= 1 ? "" : `blur(${m((1 - r) * 10)}px)`
		};
		case "wipe": return {
			...i,
			clipPath: r >= 1 ? "" : `inset(0 ${m((1 - r) * 100)}% 0 0)`
		};
		case "scale": return {
			...i,
			opacity: m(r),
			transform: r >= 1 ? "" : `scale(${m(.6 + .4 * r)})`
		};
		case "slide": return {
			...i,
			opacity: m(r),
			transform: r >= 1 ? "" : `translateX(${m((1 - r) * n)}px)`
		};
	}
}
function g(e, t = 2) {
	let n = [], r = -1, i = -Infinity;
	for (let a of e) Math.abs(a - i) > t && (r++, i = a), n.push(Math.max(0, r));
	return n;
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function _(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/text/split-text.ts
var v = [
	"chars",
	"words",
	"lines"
], y = [
	"linear",
	"out",
	"inout"
], b = 2e4;
function x(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [], i = (e) => t[e] !== void 0 && t[e] !== null;
	i("text") && ((typeof t.text == "string" || typeof t.text == "number") && String(t.text).length <= b ? n.text = String(t.text) : r.push("text"));
	let a = (e, a) => {
		i(e) && t[e] !== "" && (a.includes(t[e]) ? n[e] = t[e] : r.push(e));
	};
	a("split", v), a("effect", l), a("ease", y);
	for (let [e, a, o] of [
		[
			"spread",
			0,
			1
		],
		[
			"distance",
			-2e3,
			2e3
		],
		[
			"duration",
			.05,
			600
		]
	]) {
		if (!i(e) || t[e] === "") continue;
		let s = typeof t[e] == "boolean" ? void 0 : c(t[e], a, o);
		s === void 0 ? r.push(e) : n[e] = s;
	}
	return {
		settings: n,
		invalid: r
	};
}
var S = class extends e {
	constructor(...e) {
		super(...e), this.text = "", this.split = "words", this.effect = "rise", this.progress = 0, this.progressSource = "", this.spread = .7, this.ease = "out", this.distance = 24, this.play = !1, this.duration = 1.2, this.outDataProvider = "", this.params = "", this.units = [], this.cur = 0, this.unsub = null, this.io = null, this.ro = null, this.raf = 0, this.original = "", this.built = "", this.live = {}, this.liveInvalid = [], this.unsubParams = null;
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), !this.text && !this.original && (this.original = this.textContent ?? ""), this.listenParams(), this.build(), this.bind();
	}
	disconnectedCallback() {
		this.unbind(), this.unsubParams?.(), this.unsubParams = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("params") && e.get("params") !== void 0 && this.isConnected && (this.listenParams(), this.refresh()), (e.has("text") || e.has("split") || e.has("effect")) && (this.build(), this.isConnected && this.syncResize(), this.apply(this.cur)), (e.has("progressSource") || e.has("play")) && (this.unbind(), this.bind()), e.has("progress") && !this.progressSource && !this.play && this.apply(this.progress), (e.has("spread") || e.has("ease") || e.has("distance")) && this.apply(this.cur);
	}
	settings() {
		let e = {
			text: this.text,
			split: this.split,
			effect: this.effect,
			ease: this.ease,
			spread: this.spread,
			distance: this.distance,
			duration: this.duration,
			...this.live
		}, t = Number(e.spread), n = Number(e.duration);
		return {
			text: String(e.text ?? ""),
			split: v.includes(e.split) ? e.split : "words",
			effect: l.includes(e.effect) ? e.effect : "rise",
			ease: y.includes(e.ease) ? e.ease : "out",
			spread: Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : .7,
			distance: Number(e.distance) || 0,
			duration: Number.isFinite(n) && n > 0 ? Math.max(.05, n) : 1.2
		};
	}
	configError() {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		let e = [];
		return this.live.split === void 0 && !v.includes(this.split) && e.push(`split "${String(this.split)}" (${v.join(" | ")})`), this.live.effect === void 0 && !l.includes(this.effect) && e.push(`effect "${String(this.effect)}" (${l.join(" | ")})`), this.live.ease === void 0 && !y.includes(this.ease) && e.push(`ease "${String(this.ease)}" (${y.join(" | ")})`), e.length ? `valeur inconnue : ${e.join(", ")}` : null;
	}
	listenParams() {
		this.unsubParams?.(), this.unsubParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unsubParams = s(e, (e) => {
			let { settings: t, invalid: n } = x(e);
			this.live = t, this.liveInvalid = n, this.refresh();
		}));
	}
	refresh() {
		this.isConnected && (this.build(), this.syncResize(), this.apply(this.cur));
	}
	reduced() {
		return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
	}
	source() {
		return (this.settings().text || this.original).replace(/\s+/g, " ").trim();
	}
	build() {
		let e = this.source(), { split: t, effect: n } = this.settings(), r = `${t}|${n}|${e}`;
		if (r === this.built) return;
		this.built = r, this.replaceChildren(), this.units = [], this.setAttribute("aria-label", e), this.setAttribute("role", "text"), this.style.whiteSpace = "pre-wrap";
		let i = document.createDocumentFragment();
		for (let n of u(e, t === "lines" ? "words" : t)) {
			if (!n.unit) {
				i.appendChild(document.createTextNode(n.text));
				continue;
			}
			let e = document.createElement("span"), t = document.createElement("span");
			e.setAttribute("aria-hidden", "true"), e.style.display = "inline-block", e.style.verticalAlign = "top", t.style.display = "inline-block", t.style.willChange = "transform, opacity", t.textContent = n.text, e.appendChild(t), i.appendChild(e), this.units.push({
				outer: e,
				inner: t,
				line: 0
			});
		}
		this.appendChild(i), this.measureLines();
	}
	measureLines() {
		if (this.settings().split !== "lines") {
			this.units.forEach((e, t) => e.line = t);
			return;
		}
		let e = g(this.units.map((e) => e.outer.offsetTop));
		this.units.forEach((t, n) => t.line = e[n] ?? 0);
	}
	bind() {
		this.progressSource.trim() ? this.unsub = s(this.progressSource.trim(), (e) => {
			let t = Number(e);
			Number.isFinite(t) && this.apply(t);
		}) : this.play ? this.watchViewport() : this.apply(this.progress), this.syncResize();
	}
	syncResize() {
		let e = this.settings().split === "lines" && typeof ResizeObserver < "u";
		e !== !!this.ro && (this.ro?.disconnect(), this.ro = null, e && (this.ro = new ResizeObserver(() => {
			this.measureLines(), this.apply(this.cur);
		}), this.ro.observe(this)));
	}
	unbind() {
		this.unsub?.(), this.unsub = null, this.io?.disconnect(), this.io = null, this.ro?.disconnect(), this.ro = null, cancelAnimationFrame(this.raf), this.raf = 0;
	}
	watchViewport() {
		let e = () => {
			if (this.reduced()) {
				this.apply(1);
				return;
			}
			let e = performance.now(), t = this.settings().duration * 1e3, n = (r) => {
				let i = Math.min(1, (r - e) / t);
				this.apply(i), this.raf = i < 1 ? requestAnimationFrame(n) : 0;
			};
			this.raf = requestAnimationFrame(n);
		};
		this.apply(0), typeof IntersectionObserver > "u" ? e() : (this.io = new IntersectionObserver((t) => {
			t.some((e) => e.isIntersecting) && (this.io?.disconnect(), this.io = null, e());
		}, { threshold: .2 }), this.io.observe(this));
	}
	apply(e) {
		let t = this.reduced() ? 1 : Math.max(0, Math.min(1, Number.isFinite(e) ? e : 0));
		this.cur = t;
		let n = this.settings(), r = n.effect, a = n.distance, o = n.spread, s = n.ease, c = n.split === "lines", l = c ? this.units.length ? this.units[this.units.length - 1].line + 1 : 0 : this.units.length;
		for (let e = 0; e < this.units.length; e++) {
			let n = this.units[e], i = h(r, f(p(c ? n.line : e, l, t, o), s), a);
			n.outer.style.overflow = i.outerClip ? "clip" : "", n.outer.style.paddingBottom = i.outerClip ? "0.2em" : "", n.outer.style.marginBottom = i.outerClip ? "-0.2em" : "", n.inner.style.opacity = i.opacity === 1 ? "" : String(i.opacity), n.inner.style.transform = i.transform, n.inner.style.filter = i.filter, n.inner.style.clipPath = i.clipPath;
		}
		this.outDataProvider && i(this.outDataProvider, this.getState()), this.dispatchEvent(new CustomEvent("split-progress", {
			detail: {
				progress: t,
				done: t >= 1
			},
			bubbles: !0,
			composed: !0
		}));
	}
	getState() {
		let e = this.configError();
		return {
			status: e ? "error" : this.units.length ? "ready" : "idle",
			error: e,
			progress: this.cur,
			units: this.units.length,
			done: this.cur >= 1,
			settings: this.settings()
		};
	}
};
_([n({ type: String })], S.prototype, "text", void 0), _([n({ type: String })], S.prototype, "split", void 0), _([n({ type: String })], S.prototype, "effect", void 0), _([n({ type: Number })], S.prototype, "progress", void 0), _([n({
	type: String,
	attribute: "progress-source"
})], S.prototype, "progressSource", void 0), _([n({ type: Number })], S.prototype, "spread", void 0), _([n({ type: String })], S.prototype, "ease", void 0), _([n({ type: Number })], S.prototype, "distance", void 0), _([n({ type: Boolean })], S.prototype, "play", void 0), _([n({ type: Number })], S.prototype, "duration", void 0), _([n({
	type: String,
	attribute: "out-data-provider"
})], S.prototype, "outDataProvider", void 0), _([n({ type: String })], S.prototype, "params", void 0), S = _([t("sonic-split-text")], S);
export { l as EFFECTS, S as SonicSplitText, f as ease, h as effectStyle, g as lineIndices, u as splitPieces, p as unitProgress };
