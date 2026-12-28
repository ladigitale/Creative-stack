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
var c = class {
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
function l(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/shared/mediaRef.ts
function u(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getFrameCanvas == "function" && typeof t.frameSeq == "number";
}
// src/addons/ocr/engine.ts
var d = "7.0.0", f = `https://cdn.jsdelivr.net/npm/tesseract.js@${d}/dist/tesseract.min.js`, p = "sha384-2BQ3U3OdKOb0Uczxqr41I9UvZkzr4V9Hv8uSzMMZAlmhsFClvdZX5wi5fDCzG+tM", m = `https://cdn.jsdelivr.net/npm/tesseract.js@${d}/dist/worker.min.js`, h = `https://cdn.jsdelivr.net/npm/tesseract.js-core@${d}`, g = [
	"eng",
	"fra",
	"deu",
	"spa",
	"ita",
	"por",
	"nld",
	"pol",
	"ces",
	"swe",
	"dan",
	"nor",
	"fin",
	"tur",
	"ron",
	"hun",
	"ell",
	"rus"
];
function _(e) {
	let t = e.split("+").map((e) => e.trim().toLowerCase()).filter(Boolean);
	return !t.length || t.length > 3 || !t.every((e) => g.includes(e)) ? null : [...new Set(t)];
}
var v = null;
function y() {
	let e = window;
	return e.Tesseract ? Promise.resolve(e.Tesseract) : (v ??= new Promise((t, n) => {
		let r = document.createElement("script");
		r.src = f, r.integrity = p, r.crossOrigin = "anonymous", r.async = !0, r.onload = () => e.Tesseract ? t(e.Tesseract) : n(/* @__PURE__ */ Error("Tesseract indisponible")), r.onerror = () => {
			v = null, n(/* @__PURE__ */ Error("chargement du moteur de reconnaissance impossible (réseau ou CSP)"));
		}, document.head.append(r);
	}), v);
}
var b = async (e, t) => {
	let n = await y(), r, i = await n.createWorker(e, 1, {
		workerPath: m,
		corePath: h,
		logger: (e) => {
			e.status === "recognizing text" && typeof e.progress == "number" ? r?.(e.progress) : e.status && t(e.status);
		}
	});
	return {
		async recognize(e, t) {
			r = t;
			let n = await i.recognize(e, {}, {
				text: !0,
				blocks: !0
			});
			return r = void 0, n.data;
		},
		terminate: async () => void await i.terminate()
	};
}, x = b;
function S(e) {
	x = e ?? b;
}
function C(e, t) {
	return x(e, t);
}
var w = (e, t) => ({
	x: Math.round(e.x0 * t),
	y: Math.round(e.y0 * t),
	w: Math.round((e.x1 - e.x0) * t),
	h: Math.round((e.y1 - e.y0) * t)
}), T = (e) => String(e ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim(), E = (e) => Number.isFinite(Number(e)) ? Math.max(0, Math.min(100, Math.round(Number(e)))) : 0;
function D(e, t, n = 0) {
	let r = t > 0 ? 1 / t : 1, i = [], a = 0;
	for (let t of e.blocks ?? []) for (let e of t.paragraphs ?? []) for (let t of e.lines ?? []) {
		let e = (t.words ?? []).filter((e) => T(e.text) && E(e.confidence) >= n).map((e) => ({
			text: T(e.text),
			confidence: E(e.confidence),
			...w(e.bbox, r)
		})), o = t.words ? e.map((e) => e.text).join(" ") : T(t.text);
		o && (a += e.length, i.push({
			text: o,
			confidence: E(t.confidence),
			...w(t.bbox, r),
			words: e
		}));
	}
	return {
		text: i.length || e.blocks ? i.map((e) => e.text).join("\n") : T(e.text),
		confidence: E(e.confidence),
		lines: i,
		words: a
	};
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function O(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/ocr/ocr.ts
var k = {
	lang: "eng",
	minConfidence: 0,
	maxSize: 2e3
}, A = {
	minConfidence: [0, 100],
	maxSize: [64, 4e3]
}, j = {
	status: "idle",
	error: null,
	step: "",
	progress: 0,
	text: "",
	confidence: 0,
	lines: [],
	words: 0,
	width: 0,
	height: 0,
	lang: "",
	ms: 0,
	runs: 0,
	settings: { ...k }
}, M = 5e3, N = class extends e {
	constructor(...e) {
		super(...e), this.source = "", this.lang = k.lang, this.control = "", this.params = "", this.auto = !1, this.interval = 1e3, this.maxSize = k.maxSize, this.minConfidence = k.minConfidence, this.outDataProvider = "", this.stateValue = { ...j }, this.trigger = new c(), this.unsubs = [], this.fromControl = {}, this.fromParams = {}, this.engine = null, this.engineLang = "", this.busy = !1, this.dirty = !1, this.gone = !1, this.runs = 0, this.timer = null, this.pending = null, this.lastSeq = -1, this.seqSource = "", this.lastRun = 0, this.autoSince = 0, this.autoWarned = !1, this.last = null;
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.gone = !1, this.listen(), this.publish({
			...j,
			settings: this.settings()
		}), this.syncAuto();
	}
	disconnectedCallback() {
		this.gone = !0, this.unsubs.forEach((e) => e()), this.unsubs = [], this.timer && clearInterval(this.timer), this.timer = null, this.pending && clearTimeout(this.pending), this.pending = null, this.engine?.terminate(), this.engine = null, this.engineLang = "", super.disconnectedCallback();
	}
	updated(e) {
		(e.has("control") || e.has("params")) && this.listen(), (e.has("auto") || e.has("interval") || e.has("source")) && this.syncAuto(), (e.has("lang") || e.has("minConfidence") || e.has("maxSize")) && this.settingsChanged();
	}
	listen() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.trigger.reset(), this.control && this.unsubs.push(s(this.control, (e) => {
			let t = P(e), n = !F(t, this.fromControl);
			this.fromControl = t, this.trigger.feed(e) ? this.run() : n && this.settingsChanged();
		})), this.params && this.unsubs.push(s(this.params, (e) => {
			let t = P(e);
			F(t, this.fromParams) || (this.fromParams = t, this.settingsChanged());
		}));
	}
	settingsChanged() {
		this.isConnected && (this.runs > 0 || this.busy ? this.schedule() : (this.auto && (this.lastSeq = -1), this.publish({ settings: this.settings() })));
	}
	settings() {
		let e = {
			lang: this.lang,
			minConfidence: this.minConfidence,
			maxSize: this.maxSize,
			...this.fromControl,
			...this.fromParams
		}, t = String(e.lang ?? "").trim(), n = _(t);
		return {
			lang: n ? n.join("+") : t,
			minConfidence: I(e.minConfidence, A.minConfidence, k.minConfidence),
			maxSize: Math.round(I(e.maxSize, A.maxSize, k.maxSize))
		};
	}
	schedule() {
		this.busy ? this.dirty = !0 : (this.pending && clearTimeout(this.pending), this.pending = setTimeout(() => {
			this.pending = null, this.apply();
		}, 30));
	}
	apply() {
		if (this.gone || this.busy) return;
		let e = this.settings(), t = _(e.lang);
		this.engine && t && this.engineLang !== e.lang && (this.engine.terminate(), this.engine = null, this.engineLang = "");
		let n = this.last;
		if (n && t && n.lang === e.lang && n.maxSize === e.maxSize) {
			let t = D(n.raw, n.scale, e.minConfidence);
			this.publish({
				status: "ready",
				error: null,
				step: "",
				progress: 1,
				...t,
				width: n.width,
				height: n.height,
				lang: n.lang,
				ms: n.ms,
				settings: e
			});
		} else this.run();
	}
	syncAuto() {
		if (this.timer && clearInterval(this.timer), this.timer = null, this.seqSource !== this.source && (this.lastSeq = -1, this.seqSource = this.source), this.autoWarned = !1, !this.auto || !this.isConnected) return;
		this.autoSince = performance.now();
		let e = () => {
			if (this.gone || this.busy) return;
			let e = this.resolve();
			if (!e || !u(e) || !this.frame()) {
				!this.autoWarned && performance.now() - this.autoSince > M && (this.autoWarned = !0, this.fail("source d'images indisponible"));
				return;
			}
			let t = e.frameSeq;
			t !== this.lastSeq && (performance.now() - this.lastRun < Math.max(100, this.interval) || (this.lastSeq = t, this.run()));
		};
		this.timer = setInterval(e, 100), e();
	}
	resolve() {
		if (!this.source.startsWith("#")) return null;
		let e = this.source.slice(1);
		return this.getRootNode().getElementById?.(e) ?? document.getElementById(e);
	}
	frame() {
		let e = this.resolve();
		if (!e || !u(e)) return null;
		let t = e.getFrameCanvas();
		return t && t.width && t.height ? t : null;
	}
	publish(e) {
		this.stateValue = {
			...this.stateValue,
			...e
		}, this.outDataProvider && i(this.outDataProvider, this.stateValue), this.dispatchEvent(new CustomEvent("ocr-state", {
			detail: this.stateValue,
			bubbles: !0,
			composed: !0
		}));
	}
	fail(e) {
		this.last = null, this.publish({
			...j,
			status: "error",
			error: e,
			runs: this.runs,
			settings: this.settings()
		});
	}
	async run() {
		if (this.busy) return;
		let e = this.settings(), t = _(e.lang);
		if (!t) return this.fail("langue non prise en charge");
		let n = this.frame();
		if (!n) return this.fail(this.source ? "source introuvable ou image pas prête" : "source manquante");
		this.busy = !0, this.dirty = !1, this.lastRun = performance.now();
		let r = performance.now();
		try {
			let i = t.join("+");
			if (!this.engine || this.engineLang !== i) {
				let n = this.engine;
				this.engine = null, this.engineLang = "", await n?.terminate(), this.publish({
					...j,
					status: "loading",
					step: "moteur",
					lang: i,
					runs: this.runs,
					settings: e
				});
				let r = await C(t, (e) => !this.gone && this.publish({
					status: "loading",
					step: e
				}));
				if (this.gone) {
					r.terminate();
					return;
				}
				this.engine = r, this.engineLang = i;
			}
			let a = Math.min(1, e.maxSize / Math.max(n.width, n.height)), o = Math.max(1, Math.round(n.width * a)), s = Math.max(1, Math.round(n.height * a)), c = document.createElement("canvas");
			c.width = o, c.height = s;
			let l = c.getContext("2d");
			if (!l) throw Error("canvas 2D indisponible");
			l.fillStyle = "#fff", l.fillRect(0, 0, o, s), l.drawImage(n, 0, 0, o, s), this.publish({
				status: "working",
				step: "lecture",
				progress: 0,
				lang: i,
				settings: e
			});
			let u = await this.engine.recognize(c, (e) => !this.gone && this.publish({ progress: Math.round(e * 100) / 100 }));
			if (this.gone) return;
			let d = Math.round(performance.now() - r);
			this.last = {
				raw: u,
				scale: a,
				maxSize: e.maxSize,
				lang: i,
				width: n.width,
				height: n.height,
				ms: d
			}, this.runs++;
			let f = D(u, a, e.minConfidence);
			this.publish({
				status: "ready",
				error: null,
				step: "",
				progress: 1,
				...f,
				width: n.width,
				height: n.height,
				lang: i,
				ms: d,
				runs: this.runs,
				settings: e
			});
		} catch (e) {
			this.fail(e instanceof Error && e.name === "SecurityError" ? "image non lisible (CORS)" : e instanceof Error ? e.message : "échec de la lecture");
		} finally {
			this.busy = !1, this.dirty && !this.gone && (this.dirty = !1, this.schedule());
		}
	}
};
O([n({ type: String })], N.prototype, "source", void 0), O([n({ type: String })], N.prototype, "lang", void 0), O([n({ type: String })], N.prototype, "control", void 0), O([n({ type: String })], N.prototype, "params", void 0), O([n({ type: Boolean })], N.prototype, "auto", void 0), O([n({ type: Number })], N.prototype, "interval", void 0), O([n({
	type: Number,
	attribute: "max-size"
})], N.prototype, "maxSize", void 0), O([n({
	type: Number,
	attribute: "min-confidence"
})], N.prototype, "minConfidence", void 0), O([n({
	type: String,
	attribute: "out-data-provider"
})], N.prototype, "outDataProvider", void 0), N = O([t("sonic-ocr")], N);
function P(e) {
	let t = e && typeof e == "object" ? e : {}, n = {};
	typeof t.lang == "string" && t.lang.trim() ? n.lang = t.lang.trim() : Array.isArray(t.lang) && t.lang.length && (n.lang = t.lang.map(String).join("+"));
	let r = l(t.minConfidence ?? t["min-confidence"], ...A.minConfidence);
	r !== void 0 && (n.minConfidence = r);
	let i = l(t.maxSize ?? t["max-size"], ...A.maxSize);
	return i !== void 0 && (n.maxSize = Math.round(i)), n;
}
function F(e, t) {
	let n = Object.keys(e);
	return n.length === Object.keys(t).length && n.every((n) => e[n] === t[n]);
}
var I = (e, [t, n], r) => {
	let i = Number(e);
	return Number.isFinite(i) ? Math.min(n, Math.max(t, i)) : r;
};
export { g as OCR_LANGS, N as SonicOcr, d as TESSERACT_VERSION, _ as parseLangs, P as readOcrSettings, S as setOcrEngineFactory, D as shapeResult };
