import { LitElement as e, css as t, html as n, nothing as r } from "lit";
import { customElement as i, property as a, state as o } from "lit/decorators.js";
import { styleMap as s } from "lit/directives/style-map.js";
import { dp as c, get as l, set as u } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/audio/engine.ts
var d = "__creativeStackAudioEngine", f = [
	"pointerdown",
	"keydown",
	"touchend"
], p = "audio";
function m() {
	if (typeof window > "u") return null;
	let e = window;
	return e.AudioContext ?? e.webkitAudioContext ?? null;
}
function ee(e) {
	let t = m();
	try {
		return new t(e);
	} catch {
		return new t({ latencyHint: e.latencyHint });
	}
}
var h = class e {
	static {
		this.factory = null;
	}
	static {
		this.wish = { latencyHint: "interactive" };
	}
	static prefer(t) {
		e.wish = {
			...e.wish,
			...t
		};
	}
	static get() {
		let t = typeof window < "u" ? window : globalThis, n = t[d];
		return n || (n = new e(), t[d] = n), n;
	}
	static setContextFactory(t) {
		e.factory = t;
	}
	static reset() {
		let e = typeof window < "u" ? window : globalThis;
		e[d]?.dispose(), delete e[d];
	}
	constructor() {
		if (this.ac = null, this.masterIn = null, this.limiter = null, this.listeners = /* @__PURE__ */ new Set(), this.unlocked = !1, this.volume = .8, this.muted = !1, this.keep = !1, this.worklet = null, this.perfOffset = null, this.onGesture = () => {
			this.unlock();
		}, this.onVisibility = () => {
			let e = this.ac;
			e && typeof e.suspend == "function" && (document.hidden && !this.keep ? e.suspend().then(() => this.emit()) : this.unlocked && e.resume().then(() => this.emit()));
		}, typeof window < "u") {
			for (let e of f) window.addEventListener(e, this.onGesture, {
				capture: !0,
				passive: !0
			});
			document.addEventListener("visibilitychange", this.onVisibility), this.publish();
		}
	}
	get background() {
		return this.keep;
	}
	set background(e) {
		this.keep = e, typeof document < "u" && document.hidden && this.onVisibility();
	}
	get supported() {
		return !!(e.factory || m());
	}
	get ready() {
		return this.unlocked;
	}
	get context() {
		return this.ac;
	}
	get master() {
		return this.masterIn;
	}
	get output() {
		return this.limiter;
	}
	onChange(e) {
		return this.listeners.add(e), () => this.listeners.delete(e);
	}
	unlock() {
		if (!this.ac) {
			let t = e.factory ?? (() => ee(e.wish));
			if (!e.factory && !m()) return Promise.resolve();
			this.ac = t(), this.buildMaster(), this.ac.onstatechange = () => this.refresh();
		}
		let t = this.ac;
		return (t.state !== "running" && typeof t.resume == "function" && !(typeof document < "u" && document.hidden) ? t.resume().catch(() => void 0) : Promise.resolve()).then(() => this.refresh());
	}
	setMaster(e) {
		typeof e.volume == "number" && Number.isFinite(e.volume) && (this.volume = Math.min(1, Math.max(0, e.volume))), typeof e.muted == "boolean" && (this.muted = e.muted), this.applyMaster(), this.emit();
	}
	static {
		this.workletUrl = null;
	}
	static {
		this.workletTimeoutMs = 4e3;
	}
	static setWorkletUrl(t) {
		e.workletUrl = t;
	}
	get workletState() {
		return !this.ac || !this.worklet || this.worklet.ctx !== this.ac ? "idle" : this.worklet.state;
	}
	get workletError() {
		return this.worklet?.ctx === this.ac ? this.worklet?.error ?? null : null;
	}
	loadWorklets() {
		let t = this.ac;
		if (!t) return Promise.resolve(!1);
		if (this.worklet?.ctx === t) return this.worklet.promise;
		let n = (typeof window < "u" ? window.__creativeStackWorkletUrl : void 0) || e.workletUrl, r = {
			ctx: t,
			state: "loading",
			error: null,
			promise: Promise.resolve(!1)
		}, i = t.audioWorklet;
		if (!i || typeof i.addModule != "function" || !n) r.state = "failed", r.error = n ? "AudioWorklet non disponible dans ce navigateur" : "processeurs AudioWorklet introuvables";
		else {
			let t, a = new Promise((n) => {
				t = setTimeout(() => n("timeout"), e.workletTimeoutMs);
			});
			r.promise = Promise.race([i.addModule(n).then(() => "ok"), a]).then((n) => (clearTimeout(t), n === "timeout" ? (r.state = "failed", r.error = `AudioWorklet : pas de réponse après ${e.workletTimeoutMs} ms`) : r.state = "ready", this.emit(), r.state === "ready"), (e) => (clearTimeout(t), r.state = "failed", r.error = `AudioWorklet refusé (${e instanceof Error ? e.message : String(e)})`, this.emit(), !1));
		}
		return this.worklet = r, r.promise;
	}
	clockOffset() {
		let e = this.ac;
		if (!e) return null;
		let t = typeof e.getOutputTimestamp == "function" ? e.getOutputTimestamp() : null, n = t && t.contextTime && t.performanceTime ? t.performanceTime - t.contextTime * 1e3 : performance.now() - e.currentTime * 1e3 + this.getState().latencyS * 1e3;
		return this.perfOffset === null || Math.abs(n - this.perfOffset) > 15 ? this.perfOffset = n : this.perfOffset += (n - this.perfOffset) * .02, this.perfOffset;
	}
	ctxTimeAtPerf(e) {
		let t = this.clockOffset();
		return t === null ? null : (e - t) / 1e3;
	}
	perfAtCtxTime(e) {
		let t = this.clockOffset();
		return t === null ? null : e * 1e3 + t;
	}
	getState() {
		let e = this.ac;
		return {
			supported: this.supported,
			ready: this.unlocked,
			state: e?.state ?? "closed",
			sampleRate: e?.sampleRate ?? 0,
			latencyS: (e?.outputLatency || 0) + (e?.baseLatency || 0),
			volume: this.volume,
			muted: this.muted
		};
	}
	buildMaster() {
		let e = this.ac, t = e.createDynamicsCompressor();
		t.threshold.value = -6, t.knee.value = 0, t.ratio.value = 20, t.attack.value = .001, t.release.value = .1, t.connect(e.destination);
		let n = e.createGain();
		n.connect(t), this.limiter = t, this.masterIn = n, this.applyMaster(!0);
	}
	applyMaster(e = !1) {
		let t = this.masterIn?.gain;
		if (!t || !this.ac) return;
		let n = this.muted ? 0 : this.volume;
		e ? t.setValueAtTime(n, this.ac.currentTime) : t.setTargetAtTime(n, this.ac.currentTime, .02);
	}
	refresh() {
		if ((this.ac?.state === "running" || this.ac !== null && !("resume" in this.ac)) && !this.unlocked && (this.unlocked = !0, typeof window < "u")) for (let e of f) window.removeEventListener(e, this.onGesture, { capture: !0 });
		this.emit();
	}
	emit() {
		for (let e of [...this.listeners]) try {
			e(this);
		} catch (e) {
			console.warn("[creative-stack] AudioEngine listener", e);
		}
		this.publish();
	}
	publish() {
		try {
			u(p, this.getState());
		} catch {}
	}
	dispose() {
		if (typeof window < "u") {
			for (let e of f) window.removeEventListener(e, this.onGesture, { capture: !0 });
			document.removeEventListener("visibilitychange", this.onVisibility);
		}
		let e = this.ac;
		e && typeof e.close == "function" && e.close().catch(() => void 0), this.limiter?.disconnect(), this.ac = null, this.masterIn = null, this.limiter = null, this.listeners.clear();
	}
};
function g(e, t) {
	let n = t.trim().replace(/^#/, "");
	return !n || n === "master" ? null : e.getRootNode().getElementById?.(n) ?? document.getElementById(n);
}
// src/shared/audio/contracts.ts
function _(e) {
	return !!e && typeof e.schedule == "function";
}
// src/shared/audio/dp.ts
function v(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var y = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function b(e, t) {
	let n = c(e), r = null, i = !1, a = (e) => {
		let n = v(e);
		r = y(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = v(n.get()), a = y(e);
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
// src/addons/score/engine.ts
var x = "6.4.1", S = `https://cdn.jsdelivr.net/npm/verovio@${x}/dist/`, C = `${S}verovio-module.mjs`, w = `${S}verovio.mjs`;
function T(e) {
	let t = /^\s*([A-G])([#b]?)\s*([A-Za-z]{0,3})/.exec(e);
	if (!t) return 0;
	let n = "FCGDAEB".indexOf(t[1]) - 1 + (t[2] === "#" ? 7 : t[2] === "b" ? -7 : 0), r = t[3].toLowerCase();
	return r === "min" || r[0] === "m" && !/[a-z]/.test(r[1] ?? "") ? n -= 3 : r === "dor" ? n -= 2 : r === "phr" ? n -= 4 : r === "lyd" ? n += 1 : r === "mix" ? --n : r === "aeo" ? n -= 3 : r === "loc" && (n -= 5), n;
}
function E(e) {
	let t = [];
	for (let n of e.matchAll(/^K:([^%\n]*)|\[K:([^\]%\n]*)\]/gm)) t.push(n[1] ?? n[2] ?? "");
	return t;
}
var D = class {
	constructor(e, t, n) {
		this.engine = e, this.slot = t, this.tk = n;
	}
	async load(e, t) {
		let n = /^\s*X:/m.test(e) ? E(e) : null;
		n && this.slot.altered && !T(n[0] ?? "") && (this.slot = await this.engine.cleanSlot(), this.tk = new this.engine.runtime.Toolkit(this.slot.wasm)), this.tk.setOptions(t);
		let r = this.tk.loadData(e);
		if (n && n.some((e) => T(e) !== 0) && (this.slot.altered = !0), !r) throw Error("partition illisible (ABC, MusicXML, MEI, Humdrum ou PAE attendus)");
		return this.tk;
	}
}, O = class {
	constructor(e) {
		this.runtime = e, this.slots = [], this.pending = null;
	}
	async newSlot() {
		let e = {
			wasm: await this.runtime.module(),
			altered: !1
		};
		return this.slots.push(e), e;
	}
	async cleanSlot() {
		return this.slots.find((e) => !e.altered) || (this.pending ??= this.newSlot().finally(() => this.pending = null), this.pending);
	}
	async handle() {
		let e = this.slots[0] ?? await this.cleanSlot();
		return new D(this, e, new this.runtime.Toolkit(e.wasm));
	}
	get modules() {
		return this.slots.length;
	}
}, k = async () => {
	let [e, t] = await Promise.all([import(
		/* @vite-ignore */
		C
), import(
		/* @vite-ignore */
		w
)]);
	return {
		module: () => e.default(),
		Toolkit: t.VerovioToolkit
	};
}, A = k, j = null;
function M() {
	return j ??= A().then(async (e) => {
		let t = new O(e);
		return await t.cleanSlot(), t;
	}).catch((e) => {
		throw j = null, Error(`chargement du moteur de partition impossible (réseau ou CSP) : ${String(e?.message ?? e)}`);
	}), j;
}
function N(e) {
	A = e ?? k, j = null;
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function P(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/score/score.ts
var F = 500, I = 100, L = .25, R = 40, z = {
	status: "idle",
	error: null,
	warnings: [],
	format: "",
	pages: 0,
	page: 0,
	duration: 0,
	time: 0,
	playing: !1,
	sounding: [],
	notes: [],
	count: 0,
	engine: `verovio@${x}`
}, B = (e) => Array.isArray(e) && e.length === 1 ? e[0] : e;
function V(e) {
	let t = B(e);
	if (t === !0 || t === "true" || t === 1 || t === "1") return !0;
	if (t === !1 || t === "false" || t === 0 || t === "0") return !1;
}
var H = (e, t, n) => {
	let r = B(e);
	if (r == null || r === "") return;
	let i = Number(r);
	return Number.isFinite(i) ? Math.min(n, Math.max(t, i)) : void 0;
};
function U(e) {
	let t = e.trimStart();
	return /^X:\s*\d/m.test(t) || /^(T|K|M|L):/m.test(t.slice(0, 400)) ? "abc" : /<score-partwise|<score-timewise/.test(t.slice(0, 4e3)) ? "musicxml" : /<mei[\s>]/.test(t.slice(0, 4e3)) ? "mei" : /^\*\*kern|^!!!/m.test(t.slice(0, 400)) ? "humdrum" : /^@clef:/m.test(t.slice(0, 400)) ? "pae" : "inconnu";
}
function W(e) {
	let t = B(e);
	if (typeof t == "string") return t.trim() ? t : null;
	if (t && typeof t == "object") for (let e of [
		"text",
		"data",
		"abc",
		"score",
		"musicxml",
		"mei"
	]) {
		let n = t[e];
		if (typeof n == "string" && n.trim()) return n;
	}
	return null;
}
function G(e) {
	let t = B(e), n = t && typeof t == "object" ? t.url : null;
	return typeof n == "string" && /^(blob:|https:\/\/)/.test(n) ? n : null;
}
function K(e, t) {
	let n = e.trim();
	return n && /^[#a-z0-9(),.%\s-]+$/i.test(n) && n.length < 80 ? n : t;
}
var q = (e) => e.filter((e) => /^[A-Za-z_][\w-]{0,63}$/.test(e));
function J(e, t, n, r) {
	let i = r.length ? `<style>${q(r).map((e) => `#${e}`).join(",")}{fill:${n};stroke:${n};color:${n}}</style>` : "";
	return e.replace(/<svg\b([^>]*)>/, (e, n) => `<svg${n} style="color:${t};fill:${t}">${i}`);
}
var Y = /translate\(\s*(-?[\d.]+)[\s,]+(-?[\d.]+)\s*\)/;
function X(e) {
	let t = /* @__PURE__ */ new Map();
	if (typeof DOMParser > "u" || !e) return t;
	let n = new DOMParser().parseFromString(e, "image/svg+xml"), r = n.querySelector("svg.definition-scale"), i = (r?.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number), [a, o] = [i[2], i[3]];
	if (!r || !(a > 0) || !(o > 0)) return t;
	let s = [...n.querySelector("g.staff")?.children ?? []].map((e) => /^M\s*-?[\d.]+\s+(-?[\d.]+)\s*L\s*-?[\d.]+\s+(-?[\d.]+)$/.exec(e.tagName === "path" && e.getAttribute("d") || "")).filter((e) => !!e && e[1] === e[2]).map((e) => Number(e[1])).sort((e, t) => e - t), c = s.slice(1).map((e, t) => e - s[t]).filter((e) => e > 0), l = c.length ? c[Math.floor(c.length / 2)] : 180;
	for (let e of n.querySelectorAll("g.note[id]")) {
		let n = e.querySelector("g.notehead use") ?? e.querySelector("use"), i = Y.exec(n?.getAttribute("transform") ?? ""), s = Number(i ? i[1] : n?.getAttribute("x")), c = Number(i ? i[2] : n?.getAttribute("y"));
		if (Number.isFinite(s) && Number.isFinite(c)) {
			for (let t = e.parentElement; t && t !== r; t = t.parentElement) {
				let e = Y.exec(t.getAttribute("transform") ?? "");
				e && (s += Number(e[1]), c += Number(e[2]));
			}
			t.set(e.id, {
				x: (s + .65 * l) / a,
				y: c / o,
				r: 1.15 * l / a
			});
		}
	}
	return t;
}
function Z(e) {
	let t = [];
	for (let n of e.renderToTimemap({})) for (let r of n.on ?? []) {
		let i = e.getMIDIValuesForElement(r);
		!i || !Number.isFinite(i.pitch) || i.pitch < 0 || t.push({
			t: (i.time ?? n.tstamp) / 1e3,
			d: Math.max(.02, (i.duration ?? 0) / 1e3),
			midi: i.pitch,
			id: r
		});
	}
	return t.sort((e, t) => e.t - t.t || e.midi - t.midi);
}
var Q = class extends e {
	constructor(...e) {
		super(...e), this.data = "", this.source = "", this.page = 0, this.scale = 40, this.transpose = 0, this.tempo = 1, this.loop = !1, this.follow = !0, this.vel = .8, this.highlight = "", this.target = "", this.control = "", this.label = "Partition", this.outDataProvider = "", this.images = [], this.lit = [], this.shownPages = [], this.marks = [], this.hlColor = "#d1495b", this.imgKey = "", this.stateValue = {
			...z,
			settings: this.readSettings()
		}, this.tk = null, this.vrv = null, this.text = null, this.svgs = [], this.notesAll = [], this.unsubs = [], this.ctl = {}, this.seq = 0, this.sig = "", this.width = 0, this.resize = null, this.relayoutTimer = null, this.timer = null, this.start = 0, this.schedStart = 0, this.rate = 1, this.next = 0, this.waitingAudio = !1, this.lastTime = void 0, this.lastPublish = 0, this.shownIds = "", this.gone = !1;
	}
	static {
		this.styles = t`
    :host {
      display: block;
      position: relative;
    }
    .pages {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .page {
      position: relative;
    }
    img {
      display: block;
      width: 100%;
      height: auto;
      user-select: none;
    }
    .hl {
      position: absolute;
      aspect-ratio: 1;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      opacity: 0.38;
      pointer-events: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.gone = !1, typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(() => this.onResize()), this.resize.observe(this));
	}
	disconnectedCallback() {
		this.gone = !0, this.stop(!1), this.unsubs.forEach((e) => e()), this.unsubs = [], this.resize?.disconnect(), this.resize = null, this.relayoutTimer && clearTimeout(this.relayoutTimer), this.sig = "", super.disconnectedCallback();
	}
	getState() {
		return this.stateValue;
	}
	updated(e) {
		e.has("source") || e.has("control") ? this.listen() : [
			"data",
			"page",
			"scale",
			"transpose",
			"tempo",
			"loop",
			"follow",
			"vel",
			"highlight"
		].some((t) => e.has(t)) && this.refresh();
	}
	listen() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.source && this.unsubs.push(b(this.source, () => void this.refresh())), this.control && (this.ctl = v(l(this.control)) ?? {}, this.unsubs.push(b(this.control, (e) => {
			this.ctl = e ?? {}, this.onControl();
		}))), this.refresh(), this.onControl();
	}
	readSettings() {
		let e = this.ctl ?? {};
		return {
			page: Math.round(H(e.page, 0, 9999) ?? this.page ?? 0),
			scale: H(e.scale, 10, 200) ?? Math.min(200, Math.max(10, this.scale || 40)),
			transpose: Math.round(H(e.transpose, -24, 24) ?? Math.min(24, Math.max(-24, this.transpose || 0))),
			tempo: H(e.tempo, .25, 4) ?? Math.min(4, Math.max(.25, this.tempo || 1)),
			loop: V(e.loop) ?? this.loop,
			follow: V(e.follow) ?? this.follow,
			vel: H(e.vel, 0, 1) ?? Math.min(1, Math.max(0, this.vel ?? .8))
		};
	}
	patch(e) {
		this.stateValue = {
			...this.stateValue,
			...e,
			settings: this.readSettings()
		}, this.outDataProvider && u(this.outDataProvider, this.stateValue);
	}
	async readText() {
		if (this.source) {
			let e = v(l(this.source)), t = W(e);
			if (t) return t;
			let n = G(e);
			if (n) {
				let e = await fetch(n);
				if (!e.ok) throw Error(`fichier de partition illisible (HTTP ${e.status})`);
				return await e.text();
			}
		}
		return this.data.trim() ? this.data : null;
	}
	async refresh() {
		let e = ++this.seq, t = this.readSettings(), n;
		try {
			n = await this.readText();
		} catch (t) {
			e === this.seq && this.fail(t);
			return;
		}
		if (e !== this.seq || this.gone) return;
		if (!n) {
			this.stop(!1), this.text = null, this.svgs = [], this.notesAll = [], this.images = [], this.sig = "", this.patch({ ...z });
			return;
		}
		let r = this.measure(), i = `${t.transpose}|${t.scale}|${r}|${n}`;
		if (i === this.sig) {
			this.show(!0);
			return;
		}
		this.vrv || this.patch({
			status: "loading",
			error: null
		});
		let a;
		try {
			a = this.vrv ?? await (await M()).handle();
		} catch (t) {
			e === this.seq && this.fail(t);
			return;
		}
		if (e !== this.seq || this.gone) return;
		this.vrv = a;
		let o = n !== this.text || !this.sig.startsWith(`${t.transpose}|`), s;
		try {
			s = await a.load(n, {
				pageWidth: Math.round(r * 100 / t.scale),
				scale: t.scale,
				adjustPageHeight: !0,
				breaks: "auto",
				footer: "none",
				header: "auto",
				transpose: t.transpose ? `${t.transpose > 0 ? "+" : ""}${t.transpose}` : "",
				svgViewBox: !1
			});
		} catch (t) {
			e === this.seq && this.fail(t);
			return;
		}
		if (e !== this.seq || this.gone) return;
		this.tk = s, this.text = n, this.sig = i;
		let c = s.getPageCount();
		this.svgs = Array.from({ length: c }, (e, t) => s.renderToSVG(t + 1));
		let l = this.notesAll;
		(o || !l.length) && (this.stateValue.playing && this.stop(!1), l = Z(s), this.notesAll = l), this.marks = this.svgs.map((e) => {
			try {
				return X(e);
			} catch {
				return /* @__PURE__ */ new Map();
			}
		});
		let u = s.getLog().split("\n").map((e) => e.trim()).filter((e) => /^\[Warning\]/.test(e)).slice(0, 8), d = l.reduce((e, t) => Math.max(e, t.t + t.d), 0);
		this.patch({
			status: "ready",
			error: null,
			warnings: u,
			format: U(n),
			pages: c,
			duration: $(d),
			notes: l.slice(0, F).map((e) => ({
				...e,
				t: $(e.t),
				d: $(e.d)
			})),
			count: l.length
		}), this.shownIds = "", this.show(!0);
	}
	fail(e) {
		this.stop(!1), this.patch({
			status: "error",
			error: String(e?.message ?? e)
		});
	}
	measure() {
		let e = Math.round(this.getBoundingClientRect?.().width || this.clientWidth || 0);
		return this.width = e > 50 ? e : this.width || 800, this.width;
	}
	onResize() {
		let e = Math.round(this.getBoundingClientRect().width);
		!e || Math.abs(e - this.width) < 24 || (this.relayoutTimer && clearTimeout(this.relayoutTimer), this.relayoutTimer = setTimeout(() => void this.refresh(), 200));
	}
	show(e = !1) {
		let t = this.readSettings(), n = this.svgs.length, r = t.page > 0 ? Math.min(t.page, n) : 0, i = t.follow ? this.stateValue.sounding : [], a = r ? [r] : Array.from({ length: n }, (e, t) => t + 1), o = i.length > 0 && a.some((e) => !this.marks[e - 1]?.size), s = `${r}|${n}|${o ? i.join(",") : ""}`;
		if (e || s !== this.imgKey) {
			this.imgKey = s;
			let e = typeof getComputedStyle == "function" ? getComputedStyle(this) : null, t = K(e?.color ?? "", "#000");
			this.hlColor = K(this.highlight || e?.getPropertyValue("--sc-primary") || "", "#d1495b"), this.shownPages = a, this.images = a.map((e) => {
				let n = o ? i.filter((t) => !this.marks[e - 1]?.size && this.onPage(t, e)) : [];
				return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(J(this.svgs[e - 1] ?? "", t, this.hlColor, n))}`;
			});
		}
		let c = i.join(",");
		(e || c !== this.shownIds) && (this.shownIds = c, this.lit = i.slice()), this.stateValue.page !== r && this.patch({ page: r });
	}
	onPage(e, t) {
		return this.marks[t - 1]?.has(e) || (this.tk?.getPageWithElement(e) || 0) === t;
	}
	onControl() {
		let e = this.ctl ?? {}, t = V(e.play);
		if (e.time !== this.lastTime) {
			this.lastTime = e.time;
			let t = H(e.time, 0, 1e6);
			t !== void 0 && this.seek(t);
		}
		t !== this.lastPlay && (this.lastPlay = t, t === !0 ? this.play() : t === !1 && this.stop(!0)), this.refresh();
	}
	releasePlay() {
		this.control && V(this.ctl?.play) === !0 && (this.lastPlay = !1, u(this.control, {
			...this.ctl ?? {},
			play: "false"
		}));
	}
	seek(e) {
		let t = this.stateValue.playing;
		this.stop(!1), this.patch({ time: $(Math.min(e, this.stateValue.duration)) }), t && this.play();
	}
	play(e = !0) {
		if (!this.notesAll.length) {
			this.stateValue.status !== "error" && setTimeout(() => this.lastPlay === !0 && !this.stateValue.playing && this.notesAll.length && this.play(), 300);
			return;
		}
		let t = h.get(), n = t.unlock(), r = t.context;
		if (!r) return;
		if (r.state !== void 0 && r.state !== "running" && e) {
			this.waitingAudio || (this.waitingAudio = !0, n.then(() => {
				this.waitingAudio = !1, this.lastPlay === !0 && !this.stateValue.playing && !this.gone && this.play(!1);
			}));
			return;
		}
		let i = this.readSettings().tempo, a = this.stateValue.time >= this.stateValue.duration ? 0 : this.stateValue.time;
		this.rate = i, this.start = r.currentTime + .08 - a / i, this.schedStart = this.start, this.next = this.notesAll.findIndex((e) => e.t >= a - 1e-6), this.next < 0 && (this.next = this.notesAll.length), this.timer && clearInterval(this.timer), this.timer = setInterval(() => this.tick(), R), this.patch({ playing: !0 }), this.tick();
	}
	stop(e) {
		this.timer && clearInterval(this.timer), this.timer = null;
		for (let e of this.targets()) e.allNotesOff();
		(this.stateValue.playing || e) && (this.patch({
			playing: !1,
			sounding: []
		}), this.show());
	}
	targets() {
		return this.target.split(/\s+/).filter(Boolean).map((e) => g(this, e.startsWith("#") ? e : `#${e}`)).filter((e) => !!e && e !== this && _(e));
	}
	tick() {
		let e = h.get().context;
		if (!e) return;
		let t = this.readSettings(), n = e.currentTime;
		if (t.tempo !== this.rate) {
			let e = (n - this.start) * this.rate, r = (n - this.schedStart) * this.rate;
			this.rate = t.tempo, this.start = n - e / this.rate, this.schedStart = n - r / this.rate;
		}
		let r = this.rate, i = n + L, a = this.stateValue.duration, o = [];
		for (let e = 0;;) {
			if (this.next >= this.notesAll.length) {
				if (!t.loop || a <= 0 || ++e > 2) break;
				this.schedStart += a / r, this.next = 0;
			}
			let s = this.notesAll[this.next], c = this.schedStart + s.t / r;
			if (c > i) break;
			c >= n - .05 && o.push({
				type: "note",
				note: s.midi,
				vel: t.vel,
				durS: Math.max(.03, s.d / r * .95),
				when: c
			}), this.next++;
		}
		if (o.length) for (let e of this.targets()) e.schedule(o.map((e) => ({ ...e })));
		let s = Math.max(0, (n - this.start) * r), c = this.schedStart > this.start + 1e-9;
		if (t.loop && a > 0 && c && s >= a) for (; s >= a && this.schedStart > this.start + 1e-9;) this.start += a / r, s = Math.max(0, (n - this.start) * r);
		let l = this.notesAll.filter((e) => e.t <= s && s < e.t + e.d).map((e) => e.id).slice(0, 64);
		if (s >= a && (this.next >= this.notesAll.length || c)) {
			t.loop && a > 0 ? (this.start += a / r, this.schedStart = this.start, this.next = 0, this.patch({
				time: 0,
				sounding: []
			})) : (this.stop(!1), this.patch({
				time: $(a),
				playing: !1,
				sounding: []
			}), this.show(), this.releasePlay());
			return;
		}
		let u = l.join(",") !== this.stateValue.sounding.join(","), d = typeof performance < "u" ? performance.now() : Date.now();
		(u || d - this.lastPublish >= I) && (this.lastPublish = d, this.patch({
			time: $(s),
			sounding: l
		}), this.show());
	}
	render() {
		if (!this.images.length) return r;
		let e = this.images.length;
		return n`<div class="pages" part="pages">${this.images.map((t, r) => {
			let i = this.marks[(this.shownPages[r] ?? 0) - 1], a = i ? this.lit.map((e) => i.get(e)).filter((e) => !!e) : [];
			return n`<div class="page"><img part="page" src=${t} alt=${e > 1 ? `${this.label}, page ${r + 1}` : this.label} draggable="false" />${a.map((e) => n`<span class="hl" part="highlight" style=${s({
				left: `${e.x * 100}%`,
				top: `${e.y * 100}%`,
				width: `${e.r * 200}%`,
				background: this.hlColor
			})}></span>`)}</div>`;
		})}</div>`;
	}
};
P([a({ type: String })], Q.prototype, "data", void 0), P([a({ type: String })], Q.prototype, "source", void 0), P([a({ type: Number })], Q.prototype, "page", void 0), P([a({ type: Number })], Q.prototype, "scale", void 0), P([a({ type: Number })], Q.prototype, "transpose", void 0), P([a({ type: Number })], Q.prototype, "tempo", void 0), P([a({ type: Boolean })], Q.prototype, "loop", void 0), P([a({ type: Boolean })], Q.prototype, "follow", void 0), P([a({ type: Number })], Q.prototype, "vel", void 0), P([a({ type: String })], Q.prototype, "highlight", void 0), P([a({ type: String })], Q.prototype, "target", void 0), P([a({ type: String })], Q.prototype, "control", void 0), P([a({ type: String })], Q.prototype, "label", void 0), P([a({
	type: String,
	attribute: "out-data-provider"
})], Q.prototype, "outDataProvider", void 0), P([o()], Q.prototype, "images", void 0), P([o()], Q.prototype, "lit", void 0), Q = P([i("sonic-score")], Q);
var $ = (e, t = 3) => Math.round(e * 10 ** t) / 10 ** t;
export { Q as SonicScore, x as VEROVIO_VERSION, O as VerovioEngine, D as VerovioHandle, T as abcKeyAccidentals, E as abcKeys, V as flag, J as inkSvg, M as loadVerovio, Z as notesOf, U as scoreFormat, W as scoreTextOf, N as setVerovioLoader };
