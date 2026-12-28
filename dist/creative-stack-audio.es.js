import { c as e, i as t, o as n, r, s as i, t as a } from "./noise-BsKzUg1X.js";
import { LitElement as o, css as s, html as c, nothing as l, svg as u } from "lit";
import { customElement as d, property as f, query as p, state as m } from "lit/decorators.js";
import { PublisherManager as h, PublisherProxy as g, dp as _, get as v, set as y } from "@supersoniks/concorde/core/utils/PublisherProxy";
import b from "jsonata";
import { StrictGetMode as x, getStrictGetMode as S } from "@supersoniks/concorde/utils/strictGet";
import { HTML as C, PublisherManager as w } from "@supersoniks/concorde/utils";
import { Subscriber as ee } from "@supersoniks/concorde/mixins";
import { SonicToast as te } from "@supersoniks/concorde/toast";
import ne from "@supersoniks/concorde/core/utils/HTML";
import { repeat as re } from "lit/directives/repeat.js";
import { templateContent as ie } from "lit/directives/template-content.js";
import ae from "@supersoniks/concorde/core/utils/Objects";
import oe from "@supersoniks/concorde/core/utils/url-pattern";
import "@supersoniks/concorde/if";
import "@supersoniks/concorde/value";
// src/shared/audio/engine.ts
var se = "__creativeStackAudioEngine", ce = [
	"pointerdown",
	"keydown",
	"touchend"
], le = "audio";
function ue() {
	if (typeof window > "u") return null;
	let e = window;
	return e.AudioContext ?? e.webkitAudioContext ?? null;
}
function de(e) {
	let t = ue();
	try {
		return new t(e);
	} catch {
		return new t({ latencyHint: e.latencyHint });
	}
}
var T = class e {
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
		let t = typeof window < "u" ? window : globalThis, n = t[se];
		return n || (n = new e(), t[se] = n), n;
	}
	static setContextFactory(t) {
		e.factory = t;
	}
	static reset() {
		let e = typeof window < "u" ? window : globalThis;
		e[se]?.dispose(), delete e[se];
	}
	constructor() {
		if (this.ac = null, this.masterIn = null, this.limiter = null, this.listeners = /* @__PURE__ */ new Set(), this.unlocked = !1, this.volume = .8, this.muted = !1, this.keep = !1, this.worklet = null, this.perfOffset = null, this.onGesture = () => {
			this.unlock();
		}, this.onVisibility = () => {
			let e = this.ac;
			e && typeof e.suspend == "function" && (document.hidden && !this.keep ? e.suspend().then(() => this.emit()) : this.unlocked && e.resume().then(() => this.emit()));
		}, typeof window < "u") {
			for (let e of ce) window.addEventListener(e, this.onGesture, {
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
		return !!(e.factory || ue());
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
			let t = e.factory ?? (() => de(e.wish));
			if (!e.factory && !ue()) return Promise.resolve();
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
		if ((this.ac?.state === "running" || this.ac !== null && !("resume" in this.ac)) && !this.unlocked && (this.unlocked = !0, typeof window < "u")) for (let e of ce) window.removeEventListener(e, this.onGesture, { capture: !0 });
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
			y(le, this.getState());
		} catch {}
	}
	dispose() {
		if (typeof window < "u") {
			for (let e of ce) window.removeEventListener(e, this.onGesture, { capture: !0 });
			document.removeEventListener("visibilitychange", this.onVisibility);
		}
		let e = this.ac;
		e && typeof e.close == "function" && e.close().catch(() => void 0), this.limiter?.disconnect(), this.ac = null, this.masterIn = null, this.limiter = null, this.listeners.clear();
	}
};
function E(e, t) {
	let n = t.trim().replace(/^#/, "");
	return !n || n === "master" ? null : e.getRootNode().getElementById?.(n) ?? document.getElementById(n);
}
var fe = class {
	constructor(e) {
		this.node = e, this.dest = null;
	}
	to(e) {
		if (e !== this.dest) {
			if (this.dest) try {
				this.node.disconnect(this.dest);
			} catch {}
			this.dest = e, e && this.node.connect(e);
		}
	}
};
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function D(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/audio/unlock.ts
var pe = "sonic-audio-unlock", me = class extends o {
	constructor(...e) {
		super(...e), this.persist = !1, this.start = "", this.label = "Activer le son", this.ready = !1, this.targetsReady = !0, this.unsubscribe = null, this.poll = null, this.onClick = () => {
			T.get().unlock();
			for (let e of this.targets()) e.start?.();
		};
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
    button {
      font: inherit;
      color: inherit;
      cursor: pointer;
      padding: 0.6em 1.2em;
      border-radius: 999px;
      border: 1px solid currentColor;
      background: transparent;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback();
		let e = T.get();
		this.ready = e.ready, this.unsubscribe = e.onChange((e) => this.ready = e.ready), this.poll = setInterval(() => this.targetsReady = this.checkTargets(), 400), this.targetsReady = this.checkTargets();
	}
	disconnectedCallback() {
		this.unsubscribe?.(), this.poll && clearInterval(this.poll), super.disconnectedCallback();
	}
	targets() {
		let e = this.getRootNode();
		return this.start.split(/\s+/).filter(Boolean).map((e) => e.replace(/^#/, "")).map((t) => e.getElementById?.(t) ?? document.getElementById(t)).filter(Boolean);
	}
	checkTargets() {
		return this.targets().every((e) => [
			"ready",
			"playing",
			"paused"
		].includes(String(e.getState?.().status)));
	}
	render() {
		return this.ready && this.targetsReady && !this.persist ? l : c`<slot @click=${this.onClick}><button type="button" part="button">${this.label}</button></slot>`;
	}
};
D([f({ type: Boolean })], me.prototype, "persist", void 0), D([f({ type: String })], me.prototype, "start", void 0), D([f({ type: String })], me.prototype, "label", void 0), D([m()], me.prototype, "ready", void 0), D([m()], me.prototype, "targetsReady", void 0), me = D([d(pe)], me);
// src/shared/audio/dp.ts
function he(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var ge = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function O(e, t) {
	let n = _(e), r = null, i = !1, a = (e) => {
		let n = he(e);
		r = ge(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = he(n.get()), a = ge(e);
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
var _e = class {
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
function ve(e) {
	return typeof e == "boolean" ? e : void 0;
}
function k(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/addons/audio/master.ts
var ye = "sonic-audio-master", be = class extends o {
	constructor(...e) {
		super(...e), this.volume = null, this.muted = !1, this.control = "", this.outDataProvider = "", this.unlisten = null, this.unsubscribeEngine = null, this.published = "";
	}
	static {
		this.styles = s`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.unsubscribeEngine = T.get().onChange(() => this.publish()), this.published = "", this.publish();
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unsubscribeEngine?.(), this.unsubscribeEngine = null, super.disconnectedCallback();
	}
	getState() {
		let e = T.get().getState();
		return {
			status: e.supported ? e.ready ? e.state === "running" ? "ready" : "suspended" : "idle" : "unsupported",
			error: e.supported ? null : "WebAudio indisponible dans ce navigateur",
			ready: e.ready,
			volume: e.volume,
			muted: e.muted
		};
	}
	updated(e) {
		(e.has("volume") || e.has("muted")) && T.get().setMaster({
			volume: this.volume ?? void 0,
			muted: this.muted
		}), e.has("control") && (this.unlisten?.(), this.unlisten = this.control ? O(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e;
			T.get().setMaster({
				volume: k(t.volume, 0, 1),
				muted: ve(t.muted)
			});
		}) : null), e.has("outDataProvider") && (this.published = "", this.publish());
	}
	publish() {
		let e = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		if (!e) return;
		let t = this.getState(), n = `${e}|${JSON.stringify(t)}`;
		n !== this.published && (this.published = n, y(e, t));
	}
	render() {
		return c``;
	}
};
D([f({ type: Number })], be.prototype, "volume", void 0), D([f({ type: Boolean })], be.prototype, "muted", void 0), D([f({ type: String })], be.prototype, "control", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], be.prototype, "outDataProvider", void 0), be = D([d(ye)], be);
// src/addons/audio/load.ts
var xe = "sonic-audio-load", Se = class extends o {
	constructor(...e) {
		super(...e), this.interval = 1, this.outDataProvider = "", this.capacity = null, this.unsubscribe = null, this.state = {
			status: "idle",
			error: null,
			average: 0,
			peak: 0,
			underrun: 0,
			updates: 0
		}, this.onUpdate = (e) => {
			let t = e;
			this.state = {
				status: "ready",
				error: null,
				average: Ce(t.averageLoad),
				peak: Ce(t.peakLoad),
				underrun: Ce(t.underrunRatio),
				updates: this.state.updates + 1
			}, this.publish();
		};
	}
	static {
		this.styles = s`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.unsubscribe = T.get().onChange(() => this.start()), this.start();
	}
	disconnectedCallback() {
		this.unsubscribe?.(), this.unsubscribe = null, this.stop(), super.disconnectedCallback();
	}
	updated(e) {
		e.has("interval") && this.capacity && (this.stop(), this.start());
	}
	start() {
		if (this.capacity) return;
		let e = T.get(), t = e.context;
		if (!e.supported || t && !t.renderCapacity) {
			let t = e.supported ? "mesure de charge audio (renderCapacity) non disponible dans ce navigateur" : "WebAudio indisponible dans ce navigateur";
			this.state = {
				...this.state,
				status: "unsupported",
				error: t
			}, this.publish();
		} else if (!t?.renderCapacity) this.publish();
		else {
			this.capacity = t.renderCapacity, this.capacity.addEventListener("update", this.onUpdate);
			try {
				this.capacity.start({ updateInterval: Math.min(10, Math.max(.5, this.interval || 1)) });
			} catch (e) {
				this.stop(), this.state = {
					...this.state,
					status: "error",
					error: e instanceof Error && e.message ? e.message : "mesure de charge audio impossible à démarrer"
				};
			}
			this.publish();
		}
	}
	stop() {
		if (this.capacity) {
			this.capacity.removeEventListener("update", this.onUpdate);
			try {
				this.capacity.stop();
			} catch {}
			this.capacity = null;
		}
	}
	getState() {
		return { ...this.state };
	}
	publish() {
		let e = (this.outDataProvider || (this.id ? `${this.id}State` : "audioLoad")).trim();
		e && y(e, this.getState());
	}
	render() {
		return c``;
	}
};
D([f({ type: Number })], Se.prototype, "interval", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], Se.prototype, "outDataProvider", void 0), Se = D([d(xe)], Se);
function Ce(e) {
	return typeof e == "number" && Number.isFinite(e) ? Math.round(e * 1e3) / 1e3 : 0;
}
// src/shared/audio/contracts.ts
function we(e) {
	return !!e && typeof e.getAudioOutput == "function";
}
function Te(e) {
	return !!e && typeof e.getAudioInput == "function";
}
function Ee(e) {
	return !!e && typeof e.schedule == "function";
}
// src/shared/audio/notes.ts
var De = {
	c: 0,
	d: 2,
	e: 4,
	f: 5,
	g: 7,
	a: 9,
	b: 11
};
function Oe(e) {
	let t = /^([A-Ga-g])(#|b)?(-?\d)$/.exec(e);
	if (!t) return null;
	let n = (Number(t[3]) + 1) * 12 + De[t[1].toLowerCase()];
	return t[2] === "#" && (n += 1), t[2] === "b" && --n, n >= 0 && n <= 127 ? n : null;
}
function A(e) {
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 && e <= 127 ? e : null;
	if (typeof e == "string") {
		let t = e.trim();
		return /^\d+(\.\d+)?$/.test(t) ? A(Number(t)) : Oe(t);
	}
	return null;
}
function ke(e) {
	return 440 * 2 ** ((e - 69) / 12);
}
var j = {
	"sonic-osc": {
		kind: "source",
		params: {
			wave: {
				default: "sawtooth",
				values: [
					"sine",
					"square",
					"sawtooth",
					"triangle",
					"pulse"
				]
			},
			"freq-hz": {
				default: "voice.pitch",
				min: 0,
				max: 2e4,
				audio: !0
			},
			detune: {
				default: 0,
				min: -4800,
				max: 4800,
				audio: !0
			},
			octave: {
				default: 0,
				min: -4,
				max: 4
			},
			semi: {
				default: 0,
				min: -48,
				max: 48
			},
			pw: {
				default: .5,
				min: .02,
				max: .98
			},
			harmonics: {
				default: "",
				list: !0
			},
			level: {
				default: 1,
				min: 0,
				max: 4,
				audio: !0
			},
			fm: { default: "" },
			"fm-amount": {
				default: 200,
				min: 0,
				max: 2e4
			},
			sync: { default: "" }
		}
	},
	"sonic-noise": {
		kind: "source",
		params: {
			color: {
				default: "white",
				values: [
					"white",
					"pink",
					"brown"
				]
			},
			level: {
				default: 1,
				min: 0,
				max: 4,
				audio: !0
			}
		}
	},
	"sonic-audio-input": {
		kind: "source",
		params: {
			source: { default: "#mic" },
			level: {
				default: 1,
				min: 0,
				max: 4,
				audio: !0
			}
		}
	},
	"sonic-mixer": {
		kind: "processor",
		params: { levels: {
			default: "",
			list: !0
		} }
	},
	"sonic-filter": {
		kind: "processor",
		params: {
			type: {
				default: "lowpass",
				values: [
					"lowpass",
					"highpass",
					"bandpass",
					"notch",
					"lowshelf",
					"highshelf",
					"peaking",
					"allpass"
				]
			},
			"freq-hz": {
				default: 1200,
				min: 10,
				max: 2e4,
				audio: !0
			},
			q: {
				default: 1,
				min: 1e-4,
				max: 40,
				audio: !0
			},
			"gain-db": {
				default: 0,
				min: -40,
				max: 40,
				audio: !0
			}
		}
	},
	"sonic-vca": {
		kind: "processor",
		params: { gain: {
			default: 1,
			min: 0,
			max: 8,
			audio: !0
		} }
	},
	"sonic-env": {
		kind: "control",
		params: {
			a: {
				default: .005,
				min: 0,
				max: 20
			},
			d: {
				default: .1,
				min: 0,
				max: 20
			},
			s: {
				default: .7,
				min: 0,
				max: 1
			},
			r: {
				default: .2,
				min: 0,
				max: 30
			}
		}
	},
	"sonic-lfo": {
		kind: "control",
		params: {
			wave: {
				default: "sine",
				values: [
					"sine",
					"square",
					"sawtooth",
					"triangle"
				]
			},
			"rate-hz": {
				default: 2,
				min: .001,
				max: 200,
				audio: !0
			},
			sync: { default: "" }
		}
	},
	"sonic-shaper": {
		kind: "processor",
		params: {
			curve: {
				default: "soft",
				values: [
					"soft",
					"hard",
					"fold",
					"bit"
				]
			},
			drive: {
				default: 2,
				min: .1,
				max: 100
			},
			oversample: {
				default: "2x",
				values: [
					"none",
					"2x",
					"4x"
				]
			}
		}
	},
	"sonic-pan": {
		kind: "processor",
		params: { pan: {
			default: 0,
			min: -1,
			max: 1,
			audio: !0
		} }
	},
	"sonic-delay": {
		kind: "processor",
		params: {
			time: {
				default: .25,
				min: .001,
				max: 4,
				tempo: !0,
				audio: !0
			},
			feedback: {
				default: .35,
				min: 0,
				max: .95,
				audio: !0
			},
			mix: {
				default: .3,
				min: 0,
				max: 1
			},
			tone: {
				default: 6e3,
				min: 200,
				max: 2e4
			}
		}
	},
	"sonic-reverb": {
		kind: "processor",
		params: {
			"size-s": {
				default: 2,
				min: .1,
				max: 10
			},
			damp: {
				default: .5,
				min: 0,
				max: 1
			},
			mix: {
				default: .25,
				min: 0,
				max: 1
			}
		}
	},
	"sonic-chorus": {
		kind: "processor",
		params: {
			"rate-hz": {
				default: .8,
				min: .01,
				max: 20,
				audio: !0
			},
			depth: {
				default: 3,
				min: 0,
				max: 20
			},
			delay: {
				default: 12,
				min: 1,
				max: 40
			},
			mix: {
				default: .5,
				min: 0,
				max: 1
			}
		}
	},
	"sonic-ladder": {
		kind: "processor",
		params: {
			"freq-hz": {
				default: 1e3,
				min: 20,
				max: 2e4,
				audio: !0
			},
			res: {
				default: .3,
				min: 0,
				max: 1.2,
				audio: !0
			},
			drive: {
				default: 1,
				min: .1,
				max: 10,
				audio: !0
			},
			detune: {
				default: 0,
				min: -4800,
				max: 4800,
				audio: !0
			}
		}
	},
	"sonic-fold": {
		kind: "processor",
		params: {
			amount: {
				default: 2,
				min: 0,
				max: 12,
				audio: !0
			},
			bias: {
				default: 0,
				min: -1,
				max: 1,
				audio: !0
			},
			mix: {
				default: 1,
				min: 0,
				max: 1
			}
		}
	},
	"sonic-karplus": {
		kind: "source",
		params: {
			"freq-hz": {
				default: "voice.pitch",
				min: 20,
				max: 8e3,
				audio: !0
			},
			detune: {
				default: 0,
				min: -4800,
				max: 4800,
				audio: !0
			},
			decay: {
				default: 1.5,
				min: .02,
				max: 30
			},
			damp: {
				default: .4,
				min: 0,
				max: 1
			},
			level: {
				default: 1,
				min: 0,
				max: 4,
				audio: !0
			}
		}
	},
	"sonic-resonator": {
		kind: "processor",
		params: {
			"freq-hz": {
				default: "voice.pitch",
				min: 20,
				max: 12e3,
				audio: !0
			},
			detune: {
				default: 0,
				min: -4800,
				max: 4800,
				audio: !0
			},
			q: {
				default: 40,
				min: 1,
				max: 1e3
			},
			partials: {
				default: "",
				list: !0
			},
			gains: {
				default: "",
				list: !0
			},
			jitter: {
				default: 0,
				min: 0,
				max: 1200
			},
			level: {
				default: 1,
				min: 0,
				max: 8,
				audio: !0
			}
		}
	},
	"sonic-grain": {
		kind: "source",
		params: {
			sample: { default: "" },
			position: {
				default: .5,
				min: 0,
				max: 1
			},
			spread: {
				default: .05,
				min: 0,
				max: 1
			},
			"size-s": {
				default: .08,
				min: .005,
				max: 2
			},
			density: {
				default: 24,
				min: .5,
				max: 200
			},
			pitch: {
				default: 0,
				min: -48,
				max: 48
			},
			jitter: {
				default: 0,
				min: 0,
				max: 12
			},
			level: {
				default: 1,
				min: 0,
				max: 4,
				audio: !0
			}
		}
	},
	"sonic-sample-osc": {
		kind: "source",
		params: {
			sample: { default: "" },
			root: { default: "C4" },
			"freq-hz": {
				default: "voice.pitch",
				min: 0,
				max: 2e4
			},
			semi: {
				default: 0,
				min: -48,
				max: 48
			},
			detune: {
				default: 0,
				min: -4800,
				max: 4800,
				audio: !0
			},
			start: {
				default: 0,
				min: 0,
				max: 600
			},
			loop: {
				default: "off",
				values: [
					"off",
					"on",
					"true",
					"false",
					"1",
					"0",
					""
				]
			},
			"loop-start": {
				default: 0,
				min: 0,
				max: 600
			},
			"loop-end": {
				default: 0,
				min: 0,
				max: 600
			},
			level: {
				default: 1,
				min: 0,
				max: 4,
				audio: !0
			}
		}
	},
	"sonic-comp": {
		kind: "processor",
		params: {
			"threshold-db": {
				default: -18,
				min: -100,
				max: 0,
				audio: !0
			},
			ratio: {
				default: 4,
				min: 1,
				max: 20,
				audio: !0
			},
			knee: {
				default: 6,
				min: 0,
				max: 40,
				audio: !0
			},
			attack: {
				default: .005,
				min: 0,
				max: 1,
				audio: !0
			},
			release: {
				default: .15,
				min: 0,
				max: 1,
				audio: !0
			}
		}
	}
}, Ae = [
	"sonic-ladder",
	"sonic-fold",
	"sonic-karplus",
	"sonic-resonator"
], je = "active", Me = ["amount", "depth"], Ne = [
	"sonic-voice",
	"sonic-mod",
	"sonic-param"
], Pe = [
	"voice.pitch",
	"voice.gate",
	"voice.vel",
	"voice.note",
	"voice.rand",
	"voice.bend",
	"voice.pressure",
	"voice.timbre"
];
function Fe(e, t) {
	let n = /^(\d+)\/(\d+)$/.exec(e.trim());
	if (!n) return null;
	let r = Number(n[1]) / Number(n[2]);
	return !Number.isFinite(r) || r <= 0 ? null : r * 4 * 60 / t;
}
function Ie(e) {
	return e === "" || e === "on" || e === "true" || e === "1" || e === 1 || e === !0;
}
// src/addons/audio/patch/compile.ts
var Le = /* @__PURE__ */ new Set([
	"name",
	"in",
	"class",
	"style",
	"id",
	"slot",
	"hidden"
]), Re = /* @__PURE__ */ new Set([
	"voices",
	"master",
	"voice"
]);
function ze(e) {
	return e === "sonic-filter" || !!j[e]?.params.detune?.audio;
}
function Be() {
	return Object.keys(j).filter((e) => !!j[e].params["freq-hz"]?.audio && ze(e));
}
function Ve(e) {
	return e.replace(/^sonic-/, "");
}
function He(e) {
	return /^[A-Za-z_][\w-]*(\.[a-z]+)?$/.test(e) && !/^-?\d/.test(e);
}
function Ue(e, t = {}) {
	let n = [], r = [], i = /* @__PURE__ */ new Map(), a = [], o = [], s = [], c = [], l = [], u = e.filter((e) => e.tag === "sonic-voice"), d = e.some((e) => e.tag === "sonic-audio-input");
	u.length === 0 && !d && n.push("un patch doit contenir un sonic-voice (les modules joués à chaque note) ou un sonic-audio-input (traitement d'une entrée)");
	let f = u.map((e, t) => {
		let r = (e.attrs.sample ?? "").trim() || null, i = (e.attrs.note ?? "").trim(), a = i ? A(i) : null;
		return i && a === null && n.push(`sonic-voice#${t + 1} : note "${i}" invalide`), {
			sample: r,
			note: a
		};
	});
	u.length > 1 && f.filter((e) => e.sample === null && e.note === null).length > 1 && n.push("plusieurs sonic-voice : chacun doit avoir un sample ou une note (un seul peut rester générique)");
	let p = {
		voice: [],
		global: []
	}, m = -1, h = 0, g = (e, t, a) => {
		let o = j[e.tag], c = `${t === "voice" ? "sonic-voice > " : ""}${e.tag}#${a + 1}`, u = (e.attrs.name ?? "").trim() || `${Ve(e.tag)}${++h}`;
		if (Re.has(u) || u.startsWith("voice.")) {
			n.push(`${c} : nom réservé "${u}"`);
			return;
		}
		if (i.has(u)) {
			n.push(`${c} : nom "${u}" déjà utilisé`);
			return;
		}
		if (e.tag === "sonic-audio-input" && t === "voice") {
			n.push(`${c} : sonic-audio-input se place hors de sonic-voice (entrée globale du patch)`);
			return;
		}
		let d = {
			name: u,
			type: e.tag,
			kind: o.kind,
			scope: t,
			voice: t === "voice" ? m : -1,
			inputs: [],
			levels: [],
			params: {},
			active: 1
		};
		for (let [e, t] of Object.entries(o.params)) d.params[e] = t.list ? [] : t.default;
		for (let [n, i] of Object.entries(e.attrs)) {
			if (Le.has(n)) continue;
			if (n === "active") {
				let e = We(i);
				e === null ? r.push(`${u}.active : valeur "${i}" invalide (true/false, 1/0)`) : d.active = e, t === "global" && r.push(`${u}.active : sans effet sur un module hors sonic-voice`);
				continue;
			}
			let a = o.params[n];
			if (!a) {
				r.push(`${u} : attribut "${n}" inconnu pour ${e.tag} (ignoré)`);
				continue;
			}
			let s = Ge(a, String(i), `${u}.${n}`, r);
			if (s === void 0) {
				let e = String(i).trim();
				a.audio && He(e) ? n === "freq-hz" && e === "voice.pitch" ? d.params[n] = "voice.pitch" : l.push({
					module: d,
					param: n,
					ref: e,
					where: `${u}.${n}`
				}) : r.push(`${u}.${n} : valeur "${i}" invalide (ignorée)`);
			} else d.params[n] = s;
		}
		e.tag === "sonic-mixer" && (d.levels = d.params.levels ?? []), e.attrs.in !== void 0 && o.kind === "source" && r.push(`${u} : un ${e.tag} n'a pas d'entrée, "in" ignoré`), i.set(u, d), p[t].push(d), e.tag === "sonic-osc" && e.attrs.fm && s.push({
			node: {
				tag: "sonic-mod",
				attrs: {
					from: e.attrs.fm,
					to: `${u}.freq-hz`,
					amount: String(d.params["fm-amount"])
				}
			},
			scope: t,
			where: `${u}.fm`
		});
	}, _ = (e, t) => {
		e.forEach((e, r) => {
			e.tag === "sonic-voice" ? t === "voice" && n.push("sonic-voice imbriqué") : e.tag === "sonic-mod" ? s.push({
				node: e,
				scope: t,
				where: `sonic-mod#${r + 1}`
			}) : e.tag === "sonic-param" ? c.push({
				node: e,
				where: `sonic-param#${r + 1}`
			}) : j[e.tag] ? g(e, t, r) : n.push(`balise ${e.tag} inconnue dans un patch (modules : ${Object.keys(j).concat(Ne).join(", ")})`);
		});
	};
	u.forEach((e, t) => {
		m = t, _(e.children ?? [], "voice");
	}), m = -1, _(e.filter((e) => e.tag !== "sonic-voice"), "global");
	let v = (e, t, r = -1) => {
		let a = e === "global" ? "voices" : null, o = e === "global" ? ["voices"] : [], s = p[e].filter((e) => e.voice === r), c = new Map(s.map((e) => [e.name, e]));
		for (let l of t) {
			if (!j[l.tag]) continue;
			let t = (l.attrs.name ?? "").trim(), u = t ? c.get(t) : s.find((e) => e.type === l.tag && !e.inputs.length && !e._wired);
			if (!u) continue;
			if (u._wired = !0, u.kind === "source") {
				a = u.name, o.push(u.name);
				continue;
			}
			if (u.kind === "control") continue;
			let d = (l.attrs.in ?? "").trim();
			if (d) {
				for (let t of d.split(/\s+/)) {
					if (t === "voices") {
						e === "voice" ? n.push(`${u.name}.in : "voices" n'existe qu'hors de sonic-voice`) : u.inputs.push("voices");
						continue;
					}
					let a = i.get(t);
					a ? e === "voice" && a.scope === "global" ? n.push(`${u.name}.in : un module de voix ne peut pas recevoir l'audio global "${t}" (utiliser sonic-mod)`) : e === "voice" && a.voice !== r ? n.push(`${u.name}.in : "${t}" appartient à un autre sonic-voice`) : e === "global" && a.scope === "voice" ? n.push(`${u.name}.in : "${t}" est dans sonic-voice ; hors voix, utiliser "voices"`) : u.inputs.push(t) : n.push(`${u.name}.in : module "${t}" inconnu`);
				}
				o = o.filter((e) => !u.inputs.includes(e));
			} else u.type === "sonic-mixer" ? (u.inputs = [...o], o = []) : a ? (u.inputs = [a], o = o.filter((e) => e !== a)) : n.push(`${u.name} : aucune entrée (ajouter "in" ou placer une source avant)`);
			a = u.name, o.push(u.name);
		}
		for (let t of p[e]) delete t._wired;
	};
	u.forEach((e, t) => v("voice", e.children ?? [], t)), v("global", e.filter((e) => e.tag !== "sonic-voice"));
	let y = (e) => p[e].filter((e) => e.kind !== "control"), b = u.map((e, t) => {
		let r = p.voice.filter((e) => e.voice === t), a = null, o = (e.attrs.out ?? "").trim();
		if (o) {
			let e = i.get(o);
			!e || e.voice !== t ? n.push(`sonic-voice.out : module "${o}" absent de ce sonic-voice`) : a = o;
		} else a = r.filter((e) => e.kind !== "control").slice(-1)[0]?.name ?? null, a || n.push("sonic-voice : aucun module audio (ajouter au moins un sonic-osc ou sonic-noise)");
		return {
			...f[t],
			modules: r,
			out: a
		};
	}), x = b[0]?.out ?? null, S = "voices";
	if (t.out) {
		let e = i.get(t.out);
		t.out !== "voices" && (!e || e.scope !== "global") ? n.push(`out : module global "${t.out}" inconnu`) : S = t.out;
	} else S = y("global").slice(-1)[0]?.name ?? "voices";
	for (let e of i.values()) {
		if (e.type !== "sonic-osc" || !e.params.sync) continue;
		let t = String(e.params.sync).trim(), r = i.get(t);
		!r || r.type !== "sonic-osc" ? n.push(`${e.name}.sync : "${t}" n'est pas un sonic-osc du patch`) : r === e ? n.push(`${e.name}.sync : un oscillateur ne peut pas se synchroniser sur lui-même`) : (r.scope !== e.scope || r.voice !== e.voice) && n.push(`${e.name}.sync : "${t}" doit être dans la même portée (même sonic-voice)`);
	}
	let C = [...i.values()], w = C.some((e) => Ae.includes(e.type) || e.type === "sonic-osc" && !!e.params.sync), ee = C.filter((e) => e.type === "sonic-grain" || e.type === "sonic-sample-osc"), te = [...new Set(ee.map((e) => String(e.params.sample ?? "").trim()).filter(Boolean))];
	for (let e of ee) String(e.params.sample ?? "").trim() || n.push(`${e.name} : sample requis (URL ou chemin DP d'une prise)`);
	for (let e of C) {
		if (e.type !== "sonic-sample-osc") continue;
		A(e.params.root) === null && n.push(`${e.name}.root : note "${e.params.root}" invalide (ex. C4, A3, 60)`);
		let t = e.params["freq-hz"];
		t !== "voice.pitch" && !(Number(t) > 0) && n.push(`${e.name}.freq-hz : "${t}" invalide (voice.pitch ou fréquence en Hz)`);
	}
	let ne = (e, t, r) => {
		let a = e.lastIndexOf(".");
		if (a <= 0) return n.push(`${t} : cible "${e}" attendue au format module.paramètre`), null;
		let o = i.get(e.slice(0, a)), s = e.slice(a + 1);
		if (!o) return n.push(`${t} : module "${e.slice(0, a)}" inconnu`), null;
		let c = j[o.type].params[s];
		return c ? r && !c.audio ? (n.push(`${t} : ${o.name}.${s} n'est pas modulable (modulables : ${Object.entries(j[o.type].params).filter(([, e]) => e.audio).map(([e]) => e).join(", ") || "aucun"})`), null) : {
			module: o,
			param: s
		} : (n.push(`${t} : ${o.type} n'a pas de paramètre "${s}"`), null);
	}, re = (e, t, r, o, s, c = null, l) => {
		let u = ne(t, s, !0);
		if (u) {
			if (e.startsWith("voice.")) {
				if (!Pe.includes(e)) {
					n.push(`${s} : source "${e}" inconnue (${Pe.join(", ")})`);
					return;
				}
				if (u.module.scope !== "voice") {
					n.push(`${s} : "${e}" n'existe que pour un module de sonic-voice`);
					return;
				}
			} else {
				let t = i.get(e);
				if (!t) {
					n.push(`${s} : source "${e}" inconnue`);
					return;
				}
				if (t.scope === "voice" && u.module.scope === "voice" && t.voice !== u.module.voice) {
					n.push(`${s} : "${e}" et ${u.module.name} sont dans deux sonic-voice différents`);
					return;
				}
				if (t.scope === "voice" && u.module.scope === "global") {
					n.push(`${s} : un module de voix ("${e}") ne peut pas moduler un module global`);
					return;
				}
			}
			o && !(u.param === "freq-hz" && ze(u.module.type)) ? n.push(`${s} : curve="exp" seulement vers freq-hz de ${Be().join(", ")}`) : a.push({
				name: c,
				from: e,
				module: u.module.name,
				param: o ? "detune" : u.param,
				amount: r,
				exp: o,
				...l === void 0 ? {} : { index: l }
			});
		}
	};
	for (let { module: e, param: t, ref: n, where: r } of l) e.params[t] = 0, re(n, `${e.name}.${t}`, 1, !1, r);
	for (let { node: e, where: t } of s) {
		let r = (e.attrs.from ?? "").trim(), a = (e.attrs.to ?? "").trim(), o = Number(e.attrs.amount ?? 1);
		if (!r || !a) {
			n.push(`${t} : "from" et "to" requis`);
			continue;
		}
		if (!Number.isFinite(o)) {
			n.push(`${t} : amount numérique attendu`);
			continue;
		}
		let s = (e.attrs.curve ?? "").trim() === "exp", c = (e.attrs.name ?? "").trim() || null;
		if (c && (i.has(c) || Re.has(c) || c.startsWith("voice."))) {
			n.push(`${t} : nom "${c}" déjà pris par un module (ou réservé)`);
			continue;
		}
		let l = r.split(/\s+/);
		l.length === 1 ? re(r, a, s ? o * 100 : o, s, t, c) : l.forEach((e, n) => re(e, a, s ? o * 100 : o, s, t, c, n));
	}
	let ie = new Set(a.map((e) => e.name).filter((e) => !!e));
	for (let { node: e, where: t } of c) {
		let a = (e.attrs.to ?? "").trim(), s = (e) => e === void 0 || e === "" || !Number.isFinite(Number(e)) ? null : Number(e), c = a.lastIndexOf("."), l = c > 0 ? a.slice(0, c) : "", u = c > 0 ? a.slice(c + 1) : "", d = null;
		if (ie.has(l)) {
			if (!Me.includes(u)) {
				n.push(`${t} : un câble nommé n'a que ${Me.join(" et ")} (reçu "${u}")`);
				continue;
			}
			d = {
				module: null,
				param: u,
				kind: "mod"
			};
		} else if (u === "active" && i.has(l)) d = {
			module: i.get(l),
			param: je,
			kind: "module"
		};
		else {
			let e = ne(a, t, !1);
			if (!e) continue;
			d = {
				...e,
				kind: "module"
			};
		}
		let f = Math.max(0, s(e.attrs.random) ?? 0), p = Math.max(0, s(e.attrs["random-abs"]) ?? 0);
		(f || p) && (d.kind === "mod" || d.module?.scope !== "voice" || d.param === "active") && r.push(`${t} : random ne s'applique qu'aux paramètres des modules de sonic-voice (ignoré)`);
		let m = (e.attrs.source ?? "").trim() || null, h = (e.attrs.expose ?? "").trim() || null;
		!m && !h && s(e.attrs.value) === null && r.push(`${t} : ni source, ni expose, ni value : sans effet`);
		let g = d.kind === "module" && d.module?.scope === "voice" && d.param !== "active";
		o.push({
			kind: d.kind,
			module: d.kind === "mod" ? l : d.module.name,
			param: d.param,
			source: m,
			expose: h,
			value: s(e.attrs.value),
			rampS: Math.max(0, s(e.attrs["ramp-s"]) ?? .02),
			min: s(e.attrs.min),
			max: s(e.attrs.max),
			random: g ? f : 0,
			randomAbs: g ? p : 0
		});
	}
	for (let e of ["voice", "global"]) {
		let t = new Map(p[e].filter((e) => e.type !== "sonic-delay").map((e) => [e.name, e.inputs.filter((e) => e !== "voices")])), r = /* @__PURE__ */ new Map(), i = (e, a) => {
			if (!t.has(e)) return !1;
			if (r.get(e) === 1) return n.push(`boucle audio sans sonic-delay : ${[...a.slice(a.indexOf(e)), e].join(" → ")}`), !0;
			if (r.get(e) === 2) return !1;
			r.set(e, 1);
			for (let n of t.get(e)) if (i(n, [...a, e])) return !0;
			return r.set(e, 2), !1;
		};
		for (let e of t.keys()) if (i(e, [])) break;
	}
	return {
		voices: b,
		voice: p.voice,
		global: p.global,
		voiceOut: x,
		out: S,
		mods: a,
		params: o,
		needsWorklet: w,
		samples: te.filter(Boolean),
		errors: n,
		warnings: r
	};
}
function We(e) {
	if (typeof e == "boolean") return +!!e;
	if (typeof e == "number") return Number.isFinite(e) ? +(e > .5) : null;
	let t = String(e ?? "").trim().toLowerCase();
	if (t === "" || t === "true" || t === "on") return 1;
	if (t === "false" || t === "off") return 0;
	let n = Number(t);
	return Number.isFinite(n) ? +(n > .5) : null;
}
function Ge(e, t, n, r) {
	let i = t.trim();
	if (e.values) return e.values.includes(i) ? i : (r.push(`${n} : "${i}" inconnu (${e.values.join(", ")})`), e.default);
	if (e.list) {
		let e = i.split(/[\s,]+/).filter(Boolean).map(Number);
		return e.some((e) => !Number.isFinite(e)) ? void 0 : e.slice(0, 64);
	}
	if (typeof e.default == "string" && !e.audio && !e.tempo || e.tempo && /^\d+\/\d+$/.test(i)) return i;
	if (i === "" || !Number.isFinite(Number(i))) return;
	let a = Number(i);
	return e.min !== void 0 && a < e.min && (a = e.min), e.max !== void 0 && a > e.max && (a = e.max), a;
}
function Ke(e) {
	return [...e.children].map((e) => ({
		tag: e.tagName.toLowerCase(),
		attrs: Object.fromEntries([...e.attributes].map((e) => [e.name, e.value])),
		children: Ke(e)
	}));
}
// src/addons/audio/patch/library.ts
var M = (e, t = {}, n) => ({
	tag: `sonic-${e}`,
	attrs: Object.fromEntries(Object.entries(t).map(([e, t]) => [e, String(t)])),
	children: n
}), qe = (e, ...t) => M("voice", e, t), N = (e, t, n) => M("param", {
	to: e,
	expose: t,
	value: n
}), Je = (e = {}, t = "k") => qe(e, M("osc", {
	name: `${t}o`,
	wave: "sine",
	"freq-hz": 46
}), M("env", {
	name: `${t}p`,
	a: 0,
	d: .09,
	s: 0,
	r: .05
}), M("mod", {
	from: `${t}p`,
	to: `${t}o.freq-hz`,
	amount: 26,
	curve: "exp"
}), M("shaper", {
	name: `${t}s`,
	curve: "soft",
	drive: 1.8
}), M("env", {
	name: `${t}a`,
	a: .001,
	d: .42,
	s: 0,
	r: .06
}), M("vca", {
	name: `${t}v`,
	gain: `${t}a`
})), Ye = (e = {}, t = "s") => qe(e, M("noise", {
	name: `${t}n`,
	color: "white"
}), M("filter", {
	name: `${t}f`,
	type: "highpass",
	"freq-hz": 1400,
	q: .7
}), M("env", {
	name: `${t}ne`,
	a: .001,
	d: .16,
	s: 0,
	r: .05
}), M("vca", {
	name: `${t}nv`,
	gain: `${t}ne`
}), M("osc", {
	name: `${t}o`,
	wave: "triangle",
	"freq-hz": 185
}), M("env", {
	name: `${t}te`,
	a: .001,
	d: .07,
	s: 0,
	r: .03
}), M("mod", {
	from: `${t}te`,
	to: `${t}o.freq-hz`,
	amount: 5,
	curve: "exp"
}), M("vca", {
	name: `${t}tv`,
	in: `${t}o`,
	gain: `${t}te`
}), M("mixer", {
	name: `${t}m`,
	in: `${t}nv ${t}tv`,
	levels: "0.7 0.6"
})), Xe = (e = {}, t = "h", n = .045) => qe(e, M("noise", {
	name: `${t}n`,
	color: "white"
}), M("filter", {
	name: `${t}f`,
	type: "highpass",
	"freq-hz": 7500,
	q: .8
}), M("env", {
	name: `${t}e`,
	a: .001,
	d: n,
	s: 0,
	r: .03
}), M("vca", {
	name: `${t}v`,
	gain: 0
}), M("mod", {
	from: `${t}e`,
	to: `${t}v.gain`,
	amount: .6
})), Ze = {
	"synth/lead": {
		description: "Lead soustractif 2 scies désaccordées, filtre à enveloppe, délai. params : cutoff, reso",
		nodes: [
			qe({}, M("osc", {
				name: "o1",
				wave: "sawtooth",
				detune: -6
			}), M("osc", {
				name: "o2",
				wave: "sawtooth",
				detune: 6
			}), M("mixer", {
				name: "mix",
				levels: "0.5 0.5"
			}), M("filter", {
				name: "flt",
				type: "lowpass",
				"freq-hz": 900,
				q: 4
			}), M("env", {
				name: "fenv",
				a: .005,
				d: .25,
				s: .3,
				r: .25
			}), M("env", {
				name: "aenv",
				a: .005,
				d: .1,
				s: .7,
				r: .2
			}), M("vca", {
				name: "amp",
				in: "flt",
				gain: "aenv"
			}), M("mod", {
				from: "fenv",
				to: "flt.freq-hz",
				amount: 2500
			}), M("mod", {
				from: "voice.vel",
				to: "flt.freq-hz",
				amount: 800
			})),
			M("delay", {
				name: "dly",
				time: "3/16",
				feedback: .3,
				mix: .18
			}),
			N("flt.freq-hz", "cutoff", 900),
			N("flt.q", "reso", 4)
		]
	},
	"synth/bass": {
		description: "Basse scie + sous-oscillateur carré, filtre résonant. params : cutoff, reso",
		nodes: [
			qe({}, M("osc", {
				name: "o1",
				wave: "sawtooth"
			}), M("osc", {
				name: "sub",
				wave: "square",
				octave: -1
			}), M("mixer", {
				name: "mix",
				levels: "0.7 0.45"
			}), M("filter", {
				name: "flt",
				type: "lowpass",
				"freq-hz": 280,
				q: 6
			}), M("env", {
				name: "fenv",
				a: .002,
				d: .18,
				s: .1,
				r: .1
			}), M("env", {
				name: "aenv",
				a: .003,
				d: .2,
				s: .8,
				r: .08
			}), M("vca", {
				name: "amp",
				in: "flt",
				gain: "aenv"
			}), M("mod", {
				from: "fenv",
				to: "flt.freq-hz",
				amount: 1800
			})),
			N("flt.freq-hz", "cutoff", 280),
			N("flt.q", "reso", 6)
		]
	},
	"synth/pad": {
		description: "Nappe lente, scies désaccordées, LFO, chorus et réverb. params : cutoff, attack",
		nodes: [
			qe({}, M("osc", {
				name: "o1",
				wave: "sawtooth",
				detune: -12
			}), M("osc", {
				name: "o2",
				wave: "sawtooth",
				detune: 12
			}), M("osc", {
				name: "o3",
				wave: "triangle",
				octave: 1
			}), M("mixer", {
				name: "mix",
				levels: "0.4 0.4 0.25"
			}), M("filter", {
				name: "flt",
				type: "lowpass",
				"freq-hz": 1400,
				q: 1
			}), M("env", {
				name: "aenv",
				a: .6,
				d: .5,
				s: .8,
				r: 1.2
			}), M("vca", {
				name: "amp",
				gain: "aenv"
			})),
			M("lfo", {
				name: "lfo",
				wave: "sine",
				"rate-hz": .2
			}),
			M("mod", {
				from: "lfo",
				to: "o1.detune",
				amount: 8
			}),
			M("mod", {
				from: "lfo",
				to: "flt.freq-hz",
				amount: 300
			}),
			M("chorus", {
				name: "ch",
				"rate-hz": .6,
				depth: 4,
				mix: .5
			}),
			M("reverb", {
				name: "rev",
				"size-s": 3,
				damp: .5,
				mix: .35
			}),
			N("flt.freq-hz", "cutoff", 1400),
			N("aenv.a", "attack", .6)
		]
	},
	"synth/pluck": {
		description: "Corde pincée : triangle + scie, filtre qui se referme vite, petite réverb. params : cutoff, decay",
		nodes: [
			qe({}, M("osc", {
				name: "o1",
				wave: "triangle"
			}), M("osc", {
				name: "o2",
				wave: "sawtooth",
				octave: 1,
				level: .3
			}), M("mixer", { name: "mix" }), M("filter", {
				name: "flt",
				type: "lowpass",
				"freq-hz": 1200,
				q: 2
			}), M("env", {
				name: "fenv",
				a: .001,
				d: .15,
				s: 0,
				r: .1
			}), M("env", {
				name: "aenv",
				a: .002,
				d: .35,
				s: 0,
				r: .2
			}), M("vca", {
				name: "amp",
				in: "flt",
				gain: "aenv"
			}), M("mod", {
				from: "fenv",
				to: "flt.freq-hz",
				amount: 3e3
			})),
			M("reverb", {
				name: "rev",
				"size-s": 1.4,
				damp: .6,
				mix: .2
			}),
			N("flt.freq-hz", "cutoff", 1200),
			N("aenv.d", "decay", .35)
		]
	},
	"synth/fm-bell": {
		description: "Cloche FM 2 opérateurs (rapport non entier), index qui décroît. params : level",
		nodes: [
			qe({}, M("env", {
				name: "menv",
				a: .001,
				d: 1.2,
				s: 0,
				r: .6
			}), M("osc", {
				name: "mod",
				wave: "sine",
				semi: 19,
				detune: 14,
				level: "menv"
			}), M("osc", {
				name: "car",
				wave: "sine",
				fm: "mod",
				"fm-amount": 700
			}), M("env", {
				name: "aenv",
				a: .002,
				d: 1.8,
				s: 0,
				r: 1
			}), M("vca", {
				name: "amp",
				in: "car",
				gain: "aenv"
			})),
			M("reverb", {
				name: "rev",
				"size-s": 2.5,
				damp: .3,
				mix: .3
			}),
			N("car.level", "level", 1)
		]
	},
	"synth/chip": {
		description: "Son chiptune : impulsion 25 %, enveloppe sèche. params : pw (aux notes suivantes)",
		nodes: [qe({}, M("osc", {
			name: "o1",
			wave: "pulse",
			pw: .25,
			level: .7
		}), M("env", {
			name: "aenv",
			a: .001,
			d: .06,
			s: .7,
			r: .04
		}), M("vca", {
			name: "amp",
			gain: "aenv"
		})), N("o1.pw", "pw", .25)]
	},
	"synth/string": {
		description: "Corde Karplus-Strong (AudioWorklet), suit le bend MPE, réverb. params : decay, damp",
		nodes: [
			qe({}, M("karplus", {
				name: "str",
				decay: 2.5,
				damp: .35
			})),
			M("filter", {
				name: "body",
				type: "peaking",
				"freq-hz": 220,
				q: .8,
				"gain-db": 4
			}),
			M("reverb", {
				name: "rev",
				"size-s": 2,
				damp: .5,
				mix: .18
			}),
			N("str.decay", "decay", 2.5),
			N("str.damp", "damp", .35)
		]
	},
	"synth/sync-lead": {
		description: "Lead à synchro dure (PolyBLEP, AudioWorklet) : balayage de l'esclave par enveloppe, ladder. params : sweep, cutoff",
		nodes: [
			qe({}, M("osc", {
				name: "m",
				wave: "sawtooth",
				level: 0
			}), M("osc", {
				name: "s",
				wave: "sawtooth",
				sync: "m"
			}), M("mixer", {
				name: "mix",
				in: "m s"
			}), M("env", {
				name: "sweep",
				a: .001,
				d: .6,
				s: .15,
				r: .3
			}), M("mod", {
				from: "sweep",
				to: "s.freq-hz",
				amount: 19,
				curve: "exp"
			}), M("mod", {
				from: "voice.pressure",
				to: "s.freq-hz",
				amount: 12,
				curve: "exp"
			}), M("ladder", {
				name: "flt",
				"freq-hz": 3200,
				res: .25
			}), M("env", {
				name: "aenv",
				a: .005,
				d: .2,
				s: .7,
				r: .25
			}), M("vca", {
				name: "amp",
				gain: "aenv"
			})),
			M("delay", {
				name: "dly",
				time: "3/16",
				feedback: .3,
				mix: .18
			}),
			N("flt.freq-hz", "cutoff", 3200),
			N("sweep.d", "sweep", .6)
		]
	},
	"synth/acid": {
		description: "Basse acide : scie dans un ladder 24 dB résonant (AudioWorklet), enveloppe de filtre courte. params : cutoff, reso, accent",
		nodes: [
			qe({}, M("osc", {
				name: "o",
				wave: "sawtooth"
			}), M("ladder", {
				name: "flt",
				"freq-hz": 400,
				res: .8,
				drive: 1.5
			}), M("env", {
				name: "fenv",
				a: .001,
				d: .18,
				s: 0,
				r: .1
			}), M("mod", {
				from: "fenv",
				to: "flt.freq-hz",
				amount: 2400
			}), M("mod", {
				from: "voice.vel",
				to: "flt.freq-hz",
				amount: 1200
			}), M("env", {
				name: "aenv",
				a: .002,
				d: .25,
				s: .5,
				r: .06
			}), M("vca", {
				name: "amp",
				gain: "aenv"
			})),
			N("flt.freq-hz", "cutoff", 400),
			N("flt.res", "reso", .8),
			N("flt.drive", "accent", 1.5)
		]
	},
	"drums/kick": {
		description: "Grosse caisse de synthèse (sinus + enveloppe de hauteur)",
		nodes: [Je()]
	},
	"drums/snare": {
		description: "Caisse claire de synthèse (bruit + ton)",
		nodes: [Ye()]
	},
	"drums/hat": {
		description: "Charleston fermé (bruit filtré)",
		nodes: [Xe()]
	},
	"drums/kit": {
		description: "Kit complet : kick (C2), snare (D2), clap (D#2), hat (F#2), openhat (A#2). Événements { sample: \"kick\" } ou notes General MIDI",
		nodes: [
			Je({
				sample: "kick",
				note: "C2"
			}, "k"),
			Ye({
				sample: "snare",
				note: "D2"
			}, "s"),
			((e = {}, t = "c") => qe(e, M("noise", {
				name: `${t}n`,
				color: "pink"
			}), M("filter", {
				name: `${t}f`,
				type: "bandpass",
				"freq-hz": 1200,
				q: 1.2
			}), M("env", {
				name: `${t}e`,
				a: .001,
				d: .12,
				s: 0,
				r: .08
			}), M("vca", {
				name: `${t}v`,
				gain: `${t}e`
			})))({
				sample: "clap",
				note: "D#2"
			}, "c"),
			Xe({
				sample: "hat",
				note: "F#2"
			}, "h"),
			Xe({
				sample: "openhat",
				note: "A#2"
			}, "oh", .3),
			M("comp", {
				name: "glue",
				"threshold-db": -10,
				ratio: 3,
				attack: .003,
				release: .1
			})
		]
	}
}, Qe = Object.keys(Ze);
// src/shared/media/urls.ts
function $e(e, t) {
	let n = String(e ?? "").trim();
	return !n || /^(javascript|vbscript|file):/i.test(n) ? !1 : /^data:/i.test(n) ? RegExp(`^data:${t}/`, "i").test(n) : /^blob:/i.test(n) ? !0 : /^[a-z][a-z0-9+.-]*:/i.test(n) ? /^https:/i.test(n) : !n.startsWith("//");
}
// src/shared/audio/samples.ts
var et = /* @__PURE__ */ new Map(), tt = null;
function nt() {
	let e = T.get().context;
	if (e) return e;
	if (tt) return tt;
	let t = globalThis.OfflineAudioContext;
	return tt = t ? new t(1, 1, 44100) : null, tt;
}
function rt(e) {
	return $e(e, "audio");
}
function it(e) {
	let t = /^data:([^,]*),(.*)$/is.exec(e.trim());
	if (!t) return null;
	try {
		let e;
		e = /;base64$/i.test(t[1]) ? atob(t[2].replace(/\s+/g, "")) : decodeURIComponent(t[2]);
		let n = new Uint8Array(e.length);
		for (let t = 0; t < e.length; t++) n[t] = e.charCodeAt(t) & 255;
		return n.buffer;
	} catch {
		return null;
	}
}
function at(e) {
	let t = et.get(e);
	return t || (t = (async () => {
		let t = nt();
		if (!t) throw Error("WebAudio indisponible");
		let n = /^data:/i.test(e) ? it(e) : null;
		if (/^data:/i.test(e) && !n) throw Error("URL data: illisible");
		if (!n) {
			let t = await fetch(e);
			if (!t.ok) throw Error(`HTTP ${t.status}`);
			n = await t.arrayBuffer();
		}
		return await t.decodeAudioData(n);
	})(), et.set(e, t), t.catch(() => et.delete(e))), t;
}
var ot = class e {
	constructor() {
		this.buffers = /* @__PURE__ */ new Map(), this.errors = /* @__PURE__ */ new Map(), this.watched = /* @__PURE__ */ new Set(), this.listeners = /* @__PURE__ */ new Set();
	}
	static {
		this.instance = null;
	}
	static get() {
		return e.instance ??= new e();
	}
	request(e) {
		let t = e.trim();
		if (!t || this.watched.has(t)) return;
		this.watched.add(t);
		let n = (e) => {
			rt(e) ? at(e).then((e) => {
				this.buffers.set(t, e), this.errors.delete(t), this.emit();
			}, (e) => {
				this.errors.set(t, `${t} : chargement impossible (${e instanceof Error ? e.message : String(e)})`), this.emit();
			}) : (this.errors.set(t, `${t} : URL refusée (https, blob:, data:audio ou relative)`), this.emit());
		};
		st(t) ? n(t) : O(t, (e) => {
			let t = e;
			t && typeof t.url == "string" && n(t.url);
		});
	}
	buffer(e) {
		return this.buffers.get(e.trim()) ?? null;
	}
	error(e) {
		return this.errors.get(e.trim()) ?? null;
	}
	onChange(e) {
		return this.listeners.add(e), () => this.listeners.delete(e);
	}
	emit() {
		for (let e of [...this.listeners]) e();
	}
};
function st(e) {
	return /^[a-z][a-z0-9+.-]*:/i.test(e) || e.startsWith("/") || e.startsWith("./") || e.startsWith("../") || /\.(wav|mp3|ogg|oga|webm|m4a|aac|flac|opus)(\?|#|$)/i.test(e);
}
// src/shared/audio/params.ts
function ct(e, t) {
	let n = e.cancelAndHoldAtTime;
	typeof n == "function" ? n.call(e, t) : (e.cancelScheduledValues(t), e.setValueAtTime(e.value, t));
}
function lt(e, t, n, r) {
	ct(e, n), r > 0 ? e.linearRampToValueAtTime(t, n + r) : e.setValueAtTime(t, n);
}
// src/addons/audio/patch/nodes.ts
function ut(e, t = Math.random) {
	let n = (Array.isArray(e.partials) && e.partials.length ? e.partials : [
		1,
		2,
		3,
		4,
		5,
		6
	]).slice(0, 32), r = Array.isArray(e.gains) ? e.gains : [], i = Number(e.jitter) || 0;
	return {
		ratios: n,
		gains: n.map((e, t) => Number.isFinite(r[t]) ? r[t] : 1 / Math.sqrt(t + 1)),
		cents: n.map(() => i ? (t() * 2 - 1) * i : 0)
	};
}
function dt(e, t, n = 0) {
	let r = e / ke(A(t) ?? 60) * 2 ** ((Number(n) || 0) / 12);
	return Number.isFinite(r) && r > 0 ? Math.min(64, Math.max(1 / 64, r)) : 1;
}
function ft(e) {
	return e.type === "sonic-osc" && e.params.sync ? `${e.name} : synchro dure indisponible sans AudioWorklet (oscillateur simple)` : e.type === "sonic-ladder" ? `${e.name} : ladder remplacé par deux filtres natifs (sans AudioWorklet)` : e.type === "sonic-fold" ? `${e.name} : fold natif, amount et bias non modulables (sans AudioWorklet)` : e.type === "sonic-karplus" ? `${e.name} : corde approchée par un filtre résonant (sans AudioWorklet)` : e.type === "sonic-resonator" ? `${e.name} : résonateur en filtres natifs, plus coûteux (sans AudioWorklet)` : null;
}
function pt(e, t, n) {
	return new AudioWorkletNode(e, t, {
		outputChannelCount: [1],
		...n
	});
}
function mt(e, t, n) {
	let r = Math.max(0, (n - e.currentTime) * 1e3) + 50;
	setTimeout(() => {
		try {
			t.port.postMessage("stop");
		} catch {}
	}, r);
}
var ht = class {
	constructor(e, t, n) {
		this.ac = e, this.spec = t, this.ratio = n, this.position = .5, this.spread = .05, this.size = .08, this.density = 24, this.pitch = 0, this.jitter = 0, this.nextT = 0, this.stopAt = Infinity, this.timer = null, this.seed = 795580977, this.out = e.createGain(), ot.get().request(t);
	}
	rnd() {
		let e = this.seed;
		return e ^= e << 13, e ^= e >>> 17, e ^= e << 5, this.seed = e, (e >>> 0) / 4294967296;
	}
	start(e) {
		this.nextT = e, this.timer = setInterval(() => this.tick(), 25), this.tick();
	}
	stop(e) {
		this.stopAt = e;
	}
	tick() {
		let e = this.ac, t = e.currentTime + .12;
		if (this.nextT >= this.stopAt || e.currentTime > this.stopAt) {
			this.timer && clearInterval(this.timer), this.timer = null;
			return;
		}
		let n = ot.get().buffer(this.spec), r = 0;
		for (; this.nextT < t && this.nextT < this.stopAt && r++ < 64;) {
			let t = Math.max(this.nextT, e.currentTime);
			n && this.grain(n, t);
			let r = 1 / Math.max(.5, this.density);
			this.nextT += r * (.85 + this.rnd() * .3);
		}
	}
	grain(e, t) {
		let n = this.ac, r = Math.max(.005, this.size), i = this.ratio * 2 ** ((this.pitch + this.jitter * (this.rnd() * 2 - 1)) / 12), a = r * i, o = Math.min(1, Math.max(0, this.position + this.spread * (this.rnd() * 2 - 1))), s = Math.max(0, Math.min(e.duration - a, o * e.duration - a / 2)), c = n.createBufferSource();
		c.buffer = e, c.playbackRate.value = i;
		let l = n.createGain(), u = 1 / Math.sqrt(Math.max(1, this.density * r));
		l.gain.setValueAtTime(0, t), l.gain.linearRampToValueAtTime(u, t + r * .4), l.gain.setValueAtTime(u, t + r * .6), l.gain.linearRampToValueAtTime(0, t + r), c.connect(l).connect(this.out), c.start(t, s, a), c.stop(t + r + .01), c.onended = () => {
			try {
				l.disconnect();
			} catch {}
		};
	}
}, gt = /* @__PURE__ */ new WeakMap();
function _t(e, t) {
	let n = gt.get(e);
	if (n || gt.set(e, n = {}), n[t]) return n[t];
	let r = e.sampleRate * 2, i = e.createBuffer(1, r, e.sampleRate), a = i.getChannelData(0), o = 625341585, s = () => (o ^= o << 13, o ^= o >>> 17, o ^= o << 5, (o >>> 0) / 4294967296 * 2 - 1);
	if (t === "pink") {
		let e = 0, t = 0, n = 0;
		for (let i = 0; i < r; i++) {
			let r = s();
			e = .99765 * e + r * .099046, t = .963 * t + r * .2965164, n = .57 * n + r * 1.0526913, a[i] = (e + t + n + r * .1848) * .25;
		}
	} else if (t === "brown") {
		let e = 0;
		for (let t = 0; t < r; t++) e = (e + .02 * s()) / 1.02, a[t] = e * 3.5;
	} else for (let e = 0; e < r; e++) a[e] = s();
	return n[t] = i, i;
}
var vt = [
	25.3,
	26.9,
	29,
	30.7,
	32.2,
	33.8,
	35.3,
	36.6
], yt = [
	12.6,
	10,
	7.7,
	5.1
], bt = .5, xt = .52, St = .08;
function Ct(e, t, n, r, i) {
	let a = i(e.createGain()), o = i(e.createDelay(.1));
	o.delayTime.value = n / 1e3;
	let s = i(e.createGain());
	s.gain.value = r;
	let c = i(e.createGain());
	c.gain.value = -r;
	let l = i(e.createGain());
	return t.connect(a), a.connect(o).connect(s).connect(a), a.connect(c).connect(l), o.connect(l), l;
}
function wt(e, t, n, r) {
	let i = r(e.createGain());
	i.channelCount = 1, i.channelCountMode = "explicit";
	let a = Math.max(.1, Number.isFinite(t) ? t : 2), o = Math.min(1, Math.max(0, Number.isFinite(n) ? n : .5)) * .4, s = r(e.createGain()), c = r(e.createGain());
	s.gain.value = c.gain.value = St, vt.forEach((t, n) => {
		let l = r(e.createGain()), u = r(e.createDelay(.1));
		u.delayTime.value = t / 1e3;
		let d = r(e.createIIRFilter([1 - o], [1, -o])), f = r(e.createGain());
		if (f.gain.value = 10 ** (-3 * t / 1e3 / a), i.connect(l), l.connect(u).connect(d).connect(f).connect(l), d.connect(s), n % 2) {
			let t = r(e.createGain());
			t.gain.value = -1, d.connect(t).connect(c);
		} else d.connect(c);
	});
	let l = s, u = c;
	for (let t of yt) l = Ct(e, l, t, bt, r), u = Ct(e, u, t + xt, bt, r);
	let d = r(e.createChannelMerger(2));
	return l.connect(d, 0, 0), u.connect(d, 0, 1), {
		input: i,
		output: d
	};
}
function Tt(e, t) {
	let n = 2048, r = new Float32Array(n);
	for (let i = 0; i < n; i++) {
		let n = i / 2047 * 2 - 1, a;
		if (e === "hard") a = Math.max(-1, Math.min(1, n * t));
		else if (e === "fold") a = Math.sin(n * t * Math.PI / 2);
		else if (e === "bit") {
			let e = Math.max(2, Math.round(32 / t));
			a = Math.round(n * e) / e;
		} else a = Math.tanh(n * t) / Math.tanh(t);
		r[i] = a;
	}
	return r;
}
function Et(e, t) {
	let n = t.params.harmonics;
	if (n?.length) {
		let t = new Float32Array(n.length + 1), r = new Float32Array(n.length + 1);
		return n.forEach((e, t) => r[t + 1] = e), e.createPeriodicWave(t, r);
	}
	if (t.params.wave === "pulse") {
		let n = Number(t.params.pw), r = /* @__PURE__ */ new Float32Array(64), i = /* @__PURE__ */ new Float32Array(64);
		for (let e = 1; e < 64; e++) r[e] = 2 / (e * Math.PI) * Math.sin(e * Math.PI * n);
		return e.createPeriodicWave(r, i);
	}
	return null;
}
function Dt(e, t, n) {
	return typeof e == "number" ? e : typeof e == "string" ? Fe(e, t) ?? n : n;
}
var Ot = lt;
function kt(e, t, n) {
	let r = t.params, i = [], a = (e) => (i.push(e), e), o = [], s = () => ({
		nodes: i,
		setters: {},
		start: (e) => o.forEach((t) => t.start(e)),
		stop: (e) => o.forEach((t) => t.stop(e))
	});
	switch (t.type) {
		case "sonic-osc": {
			if (r.sync && n.worklet) {
				let t = a(pt(e, "cs-osc", {
					numberOfInputs: 0,
					numberOfOutputs: 1,
					processorOptions: { wave: r.wave }
				})), n = t.parameters;
				n.get("pw").value = Number(r.pw) || .5;
				let i = a(e.createGain());
				t.connect(i);
				let o = s();
				return o.setters.wave = (e) => t.port.postMessage({ wave: String(e) }), {
					...o,
					start: () => void 0,
					stop: (n) => mt(e, t, n),
					setSync: (e, t) => n.get("syncHz").setValueAtTime(e, t),
					input: null,
					output: i,
					params: {
						"freq-hz": n.get("frequency"),
						detune: n.get("detune"),
						level: i.gain
					}
				};
			}
			let i = a(e.createOscillator()), c = Et(e, t);
			c ? i.setPeriodicWave(c) : i.type = r.wave;
			let l = a(e.createGain());
			i.connect(l), o.push(i);
			let u = s();
			return u.setters.wave = (e) => {
				typeof e == "string" && e !== "pulse" && (i.type = e);
			}, {
				...u,
				input: null,
				output: l,
				params: {
					"freq-hz": i.frequency,
					detune: i.detune,
					level: l.gain
				}
			};
		}
		case "sonic-noise": {
			let t = a(e.createBufferSource());
			t.buffer = _t(e, String(r.color)), t.loop = !0;
			let n = a(e.createGain());
			return t.connect(n), o.push(t), {
				...s(),
				input: null,
				output: n,
				params: { level: n.gain }
			};
		}
		case "sonic-audio-input": {
			let t = a(e.createGain());
			return {
				...s(),
				input: t,
				output: t,
				params: { level: t.gain }
			};
		}
		case "sonic-mixer": {
			let n = a(e.createGain()), r = [], i = t.levels;
			return {
				...s(),
				input: n,
				inputAt: (t) => {
					if (!r[t]) {
						let o = a(e.createGain());
						o.gain.value = i[t] ?? 1, o.connect(n), r[t] = o;
					}
					return r[t];
				},
				output: n,
				params: {}
			};
		}
		case "sonic-filter": {
			let t = a(e.createBiquadFilter());
			t.type = r.type;
			let n = s();
			return n.setters.type = (e) => t.type = String(e), {
				...n,
				input: t,
				output: t,
				params: {
					"freq-hz": t.frequency,
					q: t.Q,
					"gain-db": t.gain,
					detune: t.detune
				}
			};
		}
		case "sonic-vca": {
			let t = a(e.createGain());
			return {
				...s(),
				input: t,
				output: t,
				params: { gain: t.gain }
			};
		}
		case "sonic-env": {
			let t = a(e.createConstantSource());
			t.offset.value = 0, o.push(t);
			let n = Number(r.a), i = Number(r.d), c = Number(r.s), l = Number(r.r), u = 0, d = (e) => {
				if (e <= 0) return 0;
				if (n > 0 && e < n) return e / n;
				let t = e - n;
				return i > 0 && t < i ? 1 + (c - 1) * t / i : c;
			};
			return {
				...s(),
				input: null,
				output: t,
				params: {},
				trigger: (e) => {
					u = e;
					let r = t.offset;
					r.setValueAtTime(0, e), n > 0 ? r.linearRampToValueAtTime(1, e + n) : r.setValueAtTime(1, e), i > 0 ? r.linearRampToValueAtTime(c, e + n + i) : r.setValueAtTime(c, e + n);
				},
				release: (e) => {
					let n = t.offset;
					return n.cancelScheduledValues(e), n.linearRampToValueAtTime(d(e - u), e), n.linearRampToValueAtTime(0, e + Math.max(l, .003)), Math.max(l, .003);
				}
			};
		}
		case "sonic-lfo": {
			let t = a(e.createOscillator());
			t.type = r.wave, o.push(t);
			let i = typeof r.sync == "string" && r.sync ? Fe(r.sync, n.bpm) : null;
			return i && (t.frequency.value = 1 / i), {
				...s(),
				input: null,
				output: t,
				params: i ? {} : { "rate-hz": t.frequency }
			};
		}
		case "sonic-shaper": {
			let t = a(e.createWaveShaper());
			t.curve = Tt(String(r.curve), Number(r.drive)), t.oversample = r.oversample;
			let n = s();
			return n.setters.drive = (e) => t.curve = Tt(String(r.curve), Number(e)), {
				...n,
				input: t,
				output: t,
				params: {}
			};
		}
		case "sonic-pan": {
			if (typeof e.createStereoPanner != "function") {
				let t = a(e.createGain());
				return {
					...s(),
					input: t,
					output: t,
					params: {}
				};
			}
			let t = a(e.createStereoPanner());
			return {
				...s(),
				input: t,
				output: t,
				params: { pan: t.pan }
			};
		}
		case "sonic-delay": {
			let t = a(e.createGain()), n = a(e.createGain()), i = a(e.createGain()), o = a(e.createGain()), c = a(e.createDelay(4)), l = a(e.createBiquadFilter()), u = a(e.createGain());
			l.type = "lowpass", l.frequency.value = Number(r.tone);
			let d = Number(r.mix);
			i.gain.value = 1 - d, o.gain.value = d, t.connect(i).connect(n), t.connect(c), c.connect(o).connect(n), c.connect(l).connect(u).connect(c);
			let f = s();
			return f.setters.mix = (e, t, n) => {
				Ot(i.gain, 1 - Number(e), t, n), Ot(o.gain, Number(e), t, n);
			}, f.setters.tone = (e, t, n) => Ot(l.frequency, Number(e), t, n), {
				...f,
				input: t,
				output: n,
				params: {
					time: c.delayTime,
					feedback: u.gain
				}
			};
		}
		case "sonic-reverb": {
			let t = a(e.createGain()), n = a(e.createGain()), i = a(e.createGain()), o = a(e.createGain()), c = wt(e, Number(r["size-s"]), Number(r.damp), a), l = Number(r.mix);
			i.gain.value = 1 - l * .5, o.gain.value = l, t.connect(i).connect(n), t.connect(c.input), c.output.connect(o).connect(n);
			let u = s();
			return u.setters.mix = (e, t, n) => {
				Ot(i.gain, 1 - Number(e) * .5, t, n), Ot(o.gain, Number(e), t, n);
			}, {
				...u,
				input: t,
				output: n,
				params: {}
			};
		}
		case "sonic-chorus": {
			let t = a(e.createGain()), n = a(e.createGain()), i = a(e.createGain()), c = a(e.createGain()), l = a(e.createDelay(.1)), u = a(e.createOscillator()), d = a(e.createGain());
			l.delayTime.value = Number(r.delay) / 1e3, d.gain.value = Number(r.depth) / 1e3;
			let f = Number(r.mix);
			i.gain.value = 1 - f * .5, c.gain.value = f, u.connect(d).connect(l.delayTime), t.connect(i).connect(n), t.connect(l).connect(c).connect(n), o.push(u);
			let p = s();
			return p.setters.mix = (e, t, n) => {
				Ot(i.gain, 1 - Number(e) * .5, t, n), Ot(c.gain, Number(e), t, n);
			}, p.setters.depth = (e, t, n) => Ot(d.gain, Number(e) / 1e3, t, n), {
				...p,
				input: t,
				output: n,
				params: { "rate-hz": u.frequency }
			};
		}
		case "sonic-ladder": {
			if (n.worklet) {
				let t = a(pt(e, "cs-ladder", {
					numberOfInputs: 1,
					numberOfOutputs: 1,
					channelCount: 1,
					channelCountMode: "explicit"
				})), n = t.parameters;
				return {
					...s(),
					stop: (n) => mt(e, t, n),
					input: t,
					output: t,
					params: {
						"freq-hz": n.get("frequency"),
						res: n.get("resonance"),
						drive: n.get("drive"),
						detune: n.get("detune")
					}
				};
			}
			let t = a(e.createGain()), r = a(e.createBiquadFilter()), i = a(e.createBiquadFilter()), c = a(e.createConstantSource()), l = a(e.createConstantSource()), u = a(e.createConstantSource()), d = a(e.createGain());
			for (let e of [r, i]) e.type = "lowpass", e.frequency.value = 0, e.detune.value = 0, c.connect(e.frequency), l.connect(e.detune);
			return r.Q.value = .5, i.Q.value = .7, d.gain.value = 14, u.connect(d).connect(i.Q), l.offset.value = 0, t.connect(r).connect(i), o.push(c, l, u), {
				...s(),
				input: t,
				output: i,
				params: {
					"freq-hz": c.offset,
					res: u.offset,
					drive: t.gain,
					detune: l.offset
				}
			};
		}
		case "sonic-fold": {
			if (n.worklet) {
				let t = a(pt(e, "cs-fold", {
					numberOfInputs: 1,
					numberOfOutputs: 1,
					channelCount: 1,
					channelCountMode: "explicit"
				})), n = t.parameters;
				n.get("mix").value = Number(r.mix);
				let i = s();
				return i.setters.mix = (e, t) => n.get("mix").setValueAtTime(Number(e), t), {
					...i,
					stop: (n) => mt(e, t, n),
					input: t,
					output: t,
					params: {
						amount: n.get("amount"),
						bias: n.get("bias")
					}
				};
			}
			let t = a(e.createWaveShaper());
			t.curve = Tt("fold", Math.max(.01, Number(r.amount))), t.oversample = "4x";
			let i = s();
			return i.setters.amount = (e) => t.curve = Tt("fold", Math.max(.01, Number(e))), {
				...i,
				input: t,
				output: t,
				params: {}
			};
		}
		case "sonic-karplus": {
			let t = a(e.createGain()), i = Number(r.decay);
			if (n.worklet) {
				let n = a(pt(e, "cs-karplus", {
					numberOfInputs: 1,
					numberOfOutputs: 1
				})), o = n.parameters;
				o.get("decay").value = i, o.get("damp").value = Number(r.damp), n.connect(t);
				let c = s();
				return c.setters.decay = (e, t) => o.get("decay").setValueAtTime(Number(e), t), c.setters.damp = (e, t) => o.get("damp").setValueAtTime(Number(e), t), {
					...c,
					stop: (t) => mt(e, n, t),
					trigger: (e) => {
						let t = o.get("gate");
						t.setValueAtTime(0, Math.max(0, e - .001)), t.setValueAtTime(1, e);
					},
					release: (e) => (o.get("gate").setValueAtTime(0, e), Math.min(i, 6)),
					input: null,
					output: t,
					params: {
						"freq-hz": o.get("frequency"),
						detune: o.get("detune"),
						level: t.gain
					}
				};
			}
			let c = a(e.createBufferSource());
			c.buffer = _t(e, "white");
			let l = a(e.createGain()), u = a(e.createBiquadFilter());
			return u.type = "bandpass", l.gain.value = 0, c.connect(l).connect(u).connect(t), o.push(c), {
				...s(),
				trigger: (e) => {
					let t = r["freq-hz"] === "voice.pitch" ? n.freq ?? 261.63 : Number(r["freq-hz"]), a = Math.min(1e3, Math.PI * Math.max(20, t) * i / 6.9);
					u.Q.value = a, l.gain.setValueAtTime(Math.sqrt(a) * .6, e), l.gain.setTargetAtTime(0, e + .005, .004 + Number(r.damp) * .01);
				},
				release: () => Math.min(i, 6),
				input: null,
				output: t,
				params: {
					"freq-hz": u.frequency,
					detune: u.detune,
					level: t.gain
				}
			};
		}
		case "sonic-resonator": {
			let t = n.random ?? Math.random, i = ut(r, t), c = a(e.createGain()), l = s();
			if (n.worklet) {
				let n = a(pt(e, "cs-modal", {
					numberOfInputs: 1,
					numberOfOutputs: 1,
					channelCount: 1,
					channelCountMode: "explicit",
					processorOptions: { ...i }
				})), o = n.parameters;
				o.get("q").value = Number(r.q), n.connect(c), l.setters.q = (e, t) => o.get("q").setValueAtTime(Number(e), t);
				let s = () => n.port.postMessage({ ...i });
				return l.setters.partials = (e) => {
					i = ut({
						...r,
						partials: e
					}, t), s();
				}, l.setters.gains = (e) => {
					i = ut({
						...r,
						gains: e,
						partials: i.ratios
					}, t), s();
				}, l.setters.jitter = (e) => {
					i = ut({
						...r,
						jitter: Number(e),
						partials: i.ratios
					}, t), s();
				}, {
					...l,
					stop: (t) => mt(e, n, t),
					input: n,
					output: c,
					params: {
						"freq-hz": o.get("frequency"),
						detune: o.get("detune"),
						level: c.gain
					}
				};
			}
			let u = a(e.createGain()), d = a(e.createGain()), f = a(e.createConstantSource()), p = a(e.createConstantSource());
			o.push(f, p);
			let m = [], h = [], g = [];
			i.ratios.forEach((t, n) => {
				let o = a(e.createBiquadFilter());
				o.type = "bandpass", o.frequency.value = 0, o.detune.value = i.cents[n], o.Q.value = Number(r.q);
				let s = a(e.createGain());
				s.gain.value = t, f.connect(s).connect(o.frequency), p.connect(o.detune);
				let c = a(e.createGain());
				c.gain.value = i.gains[n], u.connect(o).connect(c).connect(d), m.push(o), h.push(s), g.push(c);
			});
			let _ = a(e.createGain());
			return _.gain.value = Math.sqrt(Number(r.q)) * .5, d.connect(_).connect(c), l.setters.q = (e, t) => {
				for (let n of m) n.Q.setValueAtTime(Number(e), t);
				_.gain.setValueAtTime(Math.sqrt(Number(e)) * .5, t);
			}, l.setters.partials = (e, n) => {
				i = ut({
					...r,
					partials: e
				}, t), h.forEach((e, t) => e.gain.setValueAtTime(i.ratios[t] ?? 0, n)), g.forEach((e, t) => e.gain.setValueAtTime(t < i.ratios.length ? i.gains[t] : 0, n));
			}, l.setters.gains = (e, n) => {
				i = ut({
					...r,
					gains: e,
					partials: i.ratios
				}, t), g.forEach((e, t) => e.gain.setValueAtTime(i.gains[t] ?? 0, n));
			}, {
				...l,
				input: u,
				output: c,
				params: {
					"freq-hz": f.offset,
					detune: p.offset,
					level: c.gain
				}
			};
		}
		case "sonic-grain": {
			let t = (n.freq ?? 261.63) / 261.63, i = new ht(e, String(r.sample), t);
			i.position = Number(r.position), i.spread = Number(r.spread), i.size = Number(r["size-s"]), i.density = Number(r.density), i.pitch = Number(r.pitch), i.jitter = Number(r.jitter), a(i.out);
			let o = s();
			for (let [e, t] of Object.entries({
				position: "position",
				spread: "spread",
				"size-s": "size",
				density: "density",
				pitch: "pitch",
				jitter: "jitter"
			})) o.setters[e] = (e) => {
				let n = Number(e);
				Number.isFinite(n) && (i[t] = n);
			};
			return {
				...o,
				start: (e) => i.start(e),
				stop: (e) => i.stop(e),
				input: null,
				output: i.out,
				params: { level: i.out.gain }
			};
		}
		case "sonic-sample-osc": {
			let t = String(r.sample ?? "").trim(), i = ot.get();
			i.request(t);
			let o = i.buffer(t), c = a(e.createGain()), l = s();
			if (!o) return {
				...l,
				input: null,
				output: c,
				params: { level: c.gain }
			};
			let u = r["freq-hz"] === "voice.pitch" ? n.freq ?? 261.63 : Number(r["freq-hz"]), d = a(e.createBufferSource());
			d.buffer = o, d.playbackRate.value = dt(u, r.root, Number(r.semi));
			let f = (e, t, n) => {
				d.loop = e, d.loopStart = Math.max(0, Math.min(o.duration, t)), d.loopEnd = n > d.loopStart ? Math.min(o.duration, n) : 0;
			}, p = Ie(r.loop), m = Number(r["loop-start"]) || 0, h = Number(r["loop-end"]) || 0;
			f(p, m, h), d.connect(c), l.setters.loop = (e) => f(p = Ie(e), m, h), l.setters["loop-start"] = (e) => f(p, m = Number(e) || 0, h), l.setters["loop-end"] = (e) => f(p, m, h = Number(e) || 0);
			let g = Math.max(0, Math.min(Math.max(0, o.duration - .001), Number(r.start) || 0)), _ = { level: c.gain };
			return d.detune && (_.detune = d.detune), {
				...l,
				start: (e) => d.start(e, g),
				stop: (e) => d.stop(e),
				input: null,
				output: c,
				params: _
			};
		}
		case "sonic-comp": {
			let t = a(e.createDynamicsCompressor());
			return {
				...s(),
				input: t,
				output: t,
				params: {
					"threshold-db": t.threshold,
					ratio: t.ratio,
					knee: t.knee,
					attack: t.attack,
					release: t.release
				}
			};
		}
	}
	throw Error(`module ${t.type} sans builder`);
}
function At(e, t, n) {
	let r = e.params[t];
	if (e.type === "sonic-osc" && t === "freq-hz") {
		let t = r === "voice.pitch" ? n.freq : Number(r), i = Number(e.params.octave) * 12 + Number(e.params.semi);
		return Math.min(2e4, t * 2 ** (i / 12));
	}
	if (e.type === "sonic-delay" && t === "time") return Dt(r, n.bpm, .25);
	if (t === "freq-hz" && r === "voice.pitch") return n.freq;
	if (typeof r == "number") return r;
	let i = j[e.type].params[t];
	return typeof i?.default == "number" ? i.default : 0;
}
// src/addons/audio/patch/runtime.ts
function jt(e) {
	let t = e >>> 0;
	return () => {
		t = t + 1831565813 >>> 0;
		let e = t;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
var Mt = .01, Nt = .012, Pt = class {
	constructor(e, t, n) {
		this.global = /* @__PURE__ */ new Map(), this.voices = [], this.overrides = /* @__PURE__ */ new Map(), this.disposed = !1, this.globalModGains = [], this.jitterSpecs = /* @__PURE__ */ new Map(), this.attached = /* @__PURE__ */ new Map(), this.ac = e, this.patch = t, this.opts = n, this.random = n.random ?? Math.random, this.modNames = new Set(t.mods.map((e) => e.name).filter((e) => !!e));
		for (let e of t.params) e.kind === "module" && (e.random > 0 || e.randomAbs > 0) && this.jitterSpecs.set(`${e.module}.${e.param}`, {
			rel: e.random,
			abs: e.randomAbs
		});
		this.voicesBus = e.createGain(), this.output = e.createGain(), this.output.gain.value = n.gain, this.buildGlobal();
	}
	get voiceCount() {
		return this.voices.filter((e) => !e.disposed).length;
	}
	modGain(e) {
		let t = e.amount, n = 1;
		if (e.name) {
			let r = this.overrides.get(`${e.name}.amount`);
			typeof r == "number" && (t = e.exp ? r * 100 : r);
			let i = this.overrides.get(`${e.name}.depth`);
			if (typeof i == "number") n = i;
			else if (Array.isArray(i)) {
				let t = i[e.index ?? 0];
				n = typeof t == "number" && Number.isFinite(t) ? t : 0;
			}
		}
		return t * n;
	}
	activeOf(e) {
		let t = this.overrides.get(`${e.name}.${je}`);
		return typeof t == "number" ? t : e.active;
	}
	numberOf(e, t) {
		let n = this.overrides.get(`${e.name}.${t}`);
		if (typeof n == "number") return n;
		let r = e.params[t];
		return typeof r == "number" ? r : null;
	}
	plan(e, t) {
		let n = !!this.opts.prune, r = new Map(e.map((e) => [e.name, e])), i = /* @__PURE__ */ new Map();
		for (let e of this.patch.mods) {
			if (!r.has(e.module) || n && this.modGain(e) === 0) continue;
			let t = i.get(e.module) ?? [];
			t.push(e), i.set(e.module, t);
		}
		let a = (e) => {
			if (!this.activeOf(e)) return !0;
			if (!n) return !1;
			for (let t of ["gain", "level"]) if (j[e.type].params[t]?.audio && this.numberOf(e, t) === 0 && !(i.get(e.name) ?? []).some((e) => e.param === t)) return !0;
			return !1;
		}, o = /* @__PURE__ */ new Set(), s = t ? [t] : [];
		for (; s.length;) {
			let e = s.pop();
			if (o.has(e)) continue;
			let t = r.get(e);
			if (t && !a(t)) {
				o.add(e);
				for (let e of t.inputs) s.push(e);
				for (let t of i.get(e) ?? []) r.has(t.from) && s.push(t.from);
				t.type === "sonic-osc" && t.params.sync && s.push(String(t.params.sync));
			}
		}
		return o;
	}
	jittered(e, t, n, r) {
		if (!r) return n;
		let i = j[e.type].params[t], a = n * (1 + r.rel) + r.abs;
		return i?.min !== void 0 && (a = Math.max(i.min, a)), i?.max !== void 0 && (a = Math.min(i.max, a)), a;
	}
	buildGlobal() {
		let e = this.ac.currentTime;
		for (let t of this.patch.global) {
			let n = kt(this.ac, t, {
				bpm: this.opts.bpm,
				worklet: this.opts.worklet,
				freq: 261.63
			});
			this.writeBases(t, n, e, 261.63), this.global.set(t.name, n);
		}
		this.applySync(this.patch.global, this.global, e, 261.63);
		for (let e of this.patch.global) this.wireInputs(e, this.global);
		(this.patch.out === "voices" ? this.voicesBus : this.global.get(this.patch.out)?.output)?.connect(this.output);
		for (let e of this.patch.mods) {
			let t = this.global.get(e.module);
			if (!t) continue;
			let n = this.global.get(e.from), r = t.params[e.param];
			if (!n || !r) continue;
			let i = this.ac.createGain();
			i.gain.value = this.modGain(e), n.output.connect(i).connect(r), t.nodes.push(i), e.name && this.globalModGains.push({
				mod: e,
				gain: i
			});
		}
		for (let t of this.global.values()) t.start(e), t.trigger?.(e);
	}
	applySync(e, t, n, r) {
		for (let i of e) {
			let a = i.type === "sonic-osc" ? String(i.params.sync ?? "") : "";
			if (!a) continue;
			let o = e.find((e) => e.name === a), s = t.get(i.name);
			o && s?.setSync && s.setSync(At(o, "freq-hz", {
				bpm: this.opts.bpm,
				freq: r
			}), n);
		}
	}
	wireInputs(e, t) {
		let n = t.get(e.name);
		n && e.inputs.forEach((e, r) => {
			let i = n.inputAt ? n.inputAt(r) : n.input;
			if (!i) return;
			let a = e === "voices" ? this.voicesBus : t.get(e)?.output;
			a && a.connect(i);
		});
	}
	writeBases(e, t, n, r, i = {}, a) {
		for (let [o, s] of Object.entries(t.params)) {
			let t = `${e.name}.${o}`, c = this.overrides.get(t), l = typeof c == "number" ? c : At(e, o, {
				bpm: this.opts.bpm,
				freq: r
			});
			s.setValueAtTime(this.jittered(e, o, l, a?.get(t)) + (i[o] ?? 0), n);
		}
	}
	noteOn(e, t, n, r, i = null, a = {}) {
		if (this.disposed) return !1;
		let o = (i === null ? void 0 : this.patch.voices.find((e) => e.sample === i)) ?? (e === null ? void 0 : this.patch.voices.find((t) => t.note === e)) ?? this.patch.voices.find((e) => e.sample === null && e.note === null) ?? (i === null ? this.patch.voices[0] : void 0);
		if (!o) return !1;
		this.reap(), this.allocate(e, n);
		let s = this.ac, c = e === null ? 261.63 : ke(e), l = this.random(), u = /* @__PURE__ */ new Map(), d = [], f = o.note !== null || o.sample !== null ? 261.63 : c, p = this.plan(o.modules, o.out), m = o.modules.filter((e) => p.has(e.name)), h = /* @__PURE__ */ new Map();
		for (let [e, t] of this.jitterSpecs) p.has(e.slice(0, e.lastIndexOf("."))) && h.set(e, {
			rel: (this.random() * 2 - 1) * t.rel,
			abs: (this.random() * 2 - 1) * t.abs
		});
		for (let e of m) {
			let t = e;
			for (let [n, r] of Object.entries(j[e.type].params)) {
				let i = h.get(`${e.name}.${n}`), a = e.params[n];
				i && !r.audio && typeof a == "number" && (t === e && (t = {
					...e,
					params: { ...e.params }
				}), t.params[n] = this.jittered(e, n, a, i));
			}
			u.set(e.name, kt(s, t, {
				bpm: this.opts.bpm,
				worklet: this.opts.worklet,
				freq: f,
				random: this.random
			}));
		}
		let g = /* @__PURE__ */ new Map();
		for (let n of this.patch.mods) {
			if (!u.has(n.module)) continue;
			let r = n.from === "voice.vel" ? t : n.from === "voice.note" ? e ?? 60 : n.from === "voice.rand" ? l : null;
			if (r === null) continue;
			let i = g.get(n.module) ?? {};
			i[n.param] = (i[n.param] ?? 0) + r * this.modGain(n), g.set(n.module, i);
		}
		for (let e of m) this.writeBases(e, u.get(e.name), n, f, g.get(e.name), h);
		for (let e of m) this.wireInputs(e, u);
		this.applySync(m, u, n, f);
		let _ = s.createConstantSource();
		_.offset.setValueAtTime(0, n), _.offset.setValueAtTime(1, n), d.push(_);
		let v = (e) => {
			let t = s.createConstantSource();
			return t.offset.value = e, d.push(t), t;
		}, y = {
			bend: v(Ft(a.bend ?? 0, -96, 96) * 100),
			pressure: v(Ft(a.pressure ?? 0, 0, 1)),
			timbre: v(Ft(a.timbre ?? 0, 0, 1))
		};
		for (let e of m) if (e.params["freq-hz"] === "voice.pitch") {
			let t = u.get(e.name)?.params.detune;
			t && y.bend.connect(t);
		}
		let b = [];
		for (let e of this.patch.mods) {
			let t = u.get(e.module), n = t?.params[e.param];
			if (!t || !n) continue;
			let r = null;
			if (e.from === "voice.gate") r = _;
			else if (e.from === "voice.pressure") r = y.pressure;
			else if (e.from === "voice.timbre") r = y.timbre;
			else if (e.from === "voice.bend") {
				let e = s.createGain();
				e.gain.value = .01, y.bend.connect(e), d.push(e), r = e;
			} else if (e.from === "voice.pitch") {
				let e = s.createConstantSource();
				e.offset.value = c, d.push(e), r = e;
			} else e.from.startsWith("voice.") || (r = u.get(e.from)?.output ?? this.global.get(e.from)?.output ?? null);
			if (!r) continue;
			let i = this.modGain(e);
			if (i === 0 && this.opts.prune) continue;
			let a = s.createGain();
			a.gain.value = i, r.connect(a).connect(n), d.push(a), e.name && b.push({
				mod: e,
				gain: a
			});
		}
		let x = s.createGain(), S = 1 - this.opts.velSense + this.opts.velSense * t;
		x.gain.setValueAtTime(0, n), x.gain.linearRampToValueAtTime(S, n + .003), (o.out ? u.get(o.out)?.output : null)?.connect(x), x.connect(this.voicesBus), d.push(x);
		let C = s.createConstantSource();
		C.offset.value = 0, C.connect(x.gain), d.push(C);
		for (let e of u.values()) e.start(n), e.trigger?.(n);
		_.start(n), C.start(n);
		for (let e of Object.values(y)) e.start(n);
		let w = {
			midi: e,
			vel: t,
			start: n,
			releasedAt: null,
			stolen: !1,
			end: Infinity,
			built: u,
			extra: d,
			gate: _,
			expr: y,
			out: x,
			clock: C,
			modGains: b,
			jit: h,
			disposed: !1
		};
		return C.onended = () => this.disposeVoice(w), this.voices.push(w), r !== null && this.release(w, n + Math.max(.005, r)), this.opts.onVoices?.(this.voiceCount), !0;
	}
	noteOff(e, t) {
		for (let n of this.voices) n.releasedAt === null && n.midi === e && this.release(n, t);
	}
	expression(e, t, n) {
		let r = !1;
		for (let i of this.voices) {
			if (i.disposed || i.midi !== e || i.end < n) continue;
			r = !0;
			let a = Math.max(n, i.start), o = (e, t) => {
				e.offset.cancelScheduledValues(a), e.offset.setTargetAtTime(t, a, .004);
			};
			typeof t.bend == "number" && Number.isFinite(t.bend) && o(i.expr.bend, Ft(t.bend, -96, 96) * 100), typeof t.pressure == "number" && Number.isFinite(t.pressure) && o(i.expr.pressure, Ft(t.pressure, 0, 1)), typeof t.timbre == "number" && Number.isFinite(t.timbre) && o(i.expr.timbre, Ft(t.timbre, 0, 1));
		}
		return r;
	}
	allNotesOff(e = this.ac.currentTime) {
		for (let t of this.voices) t.disposed || (t.start > e + .001 ? this.cancel(t, e) : (t.releasedAt === null || t.end > e + .02) && this.release(t, e, .01));
	}
	cancel(e, t) {
		e.stolen = !0;
		let n = e.out.gain;
		n.cancelScheduledValues(t), n.setValueAtTime(0, t), e.releasedAt = t, e.end = t;
		for (let n of e.built.values()) n.stop(t);
		e.gate.stop(t);
		for (let n of Object.values(e.expr)) n.stop(t);
		e.clock.stop(t + .01), this.disposeVoice(e);
	}
	release(e, t, n) {
		if (e.disposed) return;
		let r = Math.max(t, e.start + .003), i = Mt;
		if (n !== void 0) i = n;
		else for (let t of e.built.values()) {
			let e = t.release?.(r);
			e !== void 0 && (i = Math.max(i, e));
		}
		e.gate.offset.setValueAtTime(0, r);
		let a = e.out.gain;
		if (n === void 0 && a.cancelScheduledValues(r), n !== void 0) ct(a, r), a.linearRampToValueAtTime(0, r + n);
		else {
			let t = 1 - this.opts.velSense + this.opts.velSense * e.vel;
			a.setValueAtTime(t, r + Math.max(0, i - .005)), a.linearRampToValueAtTime(0, r + i);
		}
		e.releasedAt = r, e.end = r + i;
		let o = e.end + .02;
		for (let t of e.built.values()) t.stop(o);
		e.gate.stop(o);
		for (let t of Object.values(e.expr)) t.stop(o);
		e.clock.stop(o + .01);
	}
	sounding(e) {
		return this.voices.filter((t) => !t.disposed && !t.stolen && (t.releasedAt === null || t.end > e));
	}
	allocate(e, t) {
		if (e !== null) for (let n of this.sounding(t)) n.midi === e && this.choke(n, t);
		let n = this.sounding(t);
		for (; n.length >= this.opts.poly;) {
			let r = this.pickVictim(n, e);
			if (!r) break;
			this.choke(r, t), n = this.sounding(t);
		}
	}
	pickVictim(e, t) {
		let n = (e, t) => e.start - t.start, r = e.filter((e) => e.releasedAt !== null).sort((e, t) => (e.releasedAt ?? 0) - (t.releasedAt ?? 0));
		if (r.length) return r[0];
		let i = [...e].sort(n);
		return this.opts.steal === "same-note" ? i.find((e) => e.midi === t) ?? i[0] : this.opts.steal === "quietest" ? [...i].sort((e, t) => e.vel - t.vel || n(e, t))[0] : i[0];
	}
	choke(e, t) {
		e.disposed || e.stolen || (e.stolen = !0, this.release(e, Math.max(t, e.start), Nt));
	}
	disposeVoice(e) {
		if (!e.disposed) {
			e.disposed = !0;
			for (let t of e.built.values()) for (let e of t.nodes) It(e);
			for (let t of e.extra) It(t);
			this.reap(), this.opts.onVoices?.(this.voiceCount);
		}
	}
	reap() {
		this.voices = this.voices.filter((e) => !e.disposed);
	}
	setParam(e, t, n, r = .02, i = this.ac.currentTime) {
		if (this.modNames.has(e)) {
			let a = t === "depth" && Array.isArray(n) && n.every((e) => Number.isFinite(e));
			if (t !== "amount" && t !== "depth" || !a && (typeof n != "number" || !Number.isFinite(n))) return !1;
			this.overrides.set(`${e}.${t}`, n);
			let o = (t) => {
				for (let { mod: n, gain: a } of t) n.name === e && lt(a.gain, this.modGain(n), i, r);
			};
			o(this.globalModGains);
			for (let e of this.voices) e.disposed || o(e.modGains);
			return !0;
		}
		let a = [...this.patch.voice, ...this.patch.global].find((t) => t.name === e);
		if (!a) return !1;
		if (t === "active") {
			let r = We(n);
			return r !== null && (this.overrides.set(`${e}.${t}`, r), !0);
		}
		let o = j[a.type].params[t];
		if (!o || typeof n == "boolean") return !1;
		let s = n;
		if (o.list) {
			let e = Array.isArray(n) ? n.map(Number) : String(n).split(/[\s,]+/).filter(Boolean).map(Number);
			if (e.some((e) => !Number.isFinite(e))) return !1;
			s = e.slice(0, 64);
		}
		this.overrides.set(`${e}.${t}`, s);
		let c = (n, o) => {
			if (!n) return;
			let c = n.params[t];
			c && typeof s == "number" ? lt(c, this.jittered(a, t, s, o?.get(`${e}.${t}`)), i, r) : n.setters[t]?.(s, i, r);
		};
		if (a.scope === "global") c(this.global.get(e));
		else for (let t of this.voices) t.disposed || c(t.built.get(e), t.jit);
		return (!o.audio && typeof s == "number" || Array.isArray(s) || typeof s == "string" && o.values?.includes(s)) && (a.params[t] = s), !0;
	}
	inputs() {
		return this.patch.global.filter((e) => e.type === "sonic-audio-input").map((e) => ({
			name: e.name,
			source: String(e.params.source ?? "#mic").trim() || "#mic"
		}));
	}
	attachInput(e, t) {
		if (this.disposed) return !1;
		let n = this.global.get(e)?.input;
		if (!n) return !1;
		let r = this.attached.get(e);
		if (r === t) return !0;
		if (r) {
			try {
				r.disconnect(n);
			} catch {}
			this.attached.delete(e);
		}
		return t && (t.connect(n), this.attached.set(e, t)), !0;
	}
	inputNode(e) {
		return this.global.get(e)?.input ?? null;
	}
	isInputAttached(e) {
		return this.attached.has(e);
	}
	dispose(e = .05) {
		if (this.disposed) return;
		for (let e of [...this.attached.keys()]) this.attachInput(e, null);
		this.disposed = !0;
		let t = this.ac.currentTime;
		this.allNotesOff(t), this.output.gain.cancelScheduledValues(t), this.output.gain.setValueAtTime(this.output.gain.value, t), this.output.gain.linearRampToValueAtTime(0, t + e);
		let n = t + e + .05;
		for (let e of this.global.values()) e.stop(n);
		setTimeout(() => {
			for (let e of this.global.values()) for (let t of e.nodes) It(t);
			It(this.voicesBus), It(this.output);
		}, (e + .2) * 1e3);
	}
};
function Ft(e, t, n) {
	return Math.min(n, Math.max(t, e));
}
function It(e) {
	try {
		e.disconnect();
	} catch {}
}
// src/addons/audio/modules-elements.ts
var Lt = class extends HTMLElement {
	connectedCallback() {
		this.style.display = "none";
	}
}, Rt = [...Object.keys(j), ...Ne];
for (let e of Rt) customElements.get(e) || customElements.define(e, class extends Lt {});
// src/addons/audio/patch.ts
try {
	T.setWorkletUrl(new URL("data:text/javascript;base64,LyoqCiAqIFByb2Nlc3NldXJzIEF1ZGlvV29ya2xldCBkZSBjcmVhdGl2ZS1zdGFjayAodW4gc2V1bCBmaWNoaWVyLCBzYW5zIGltcG9ydCA6CiAqIGNoYXJnw6kgdGVsIHF1ZWwgcGFyIGF1ZGlvV29ya2xldC5hZGRNb2R1bGUpLgogKgogKiAtIGNzLW9zYyAgICAgOiBvc2NpbGxhdGV1ciBQb2x5QkxFUCAoc2NpZSwgY2FycsOpLCBpbXB1bHNpb24sIHRyaWFuZ2xlLCBzaW51cykgYXZlYyBzeW5jaHJvIGR1cmUKICogLSBjcy1sYWRkZXIgIDogZmlsdHJlIMKrIGxhZGRlciDCuyA0IHDDtGxlcyBub24gbGluw6lhaXJlICgyNCBkQi9vY3QsIGF1dG8tb3NjaWxsYXRpb24pCiAqIC0gY3MtZm9sZCAgICA6IHdhdmVmb2xkZXIgc2ludXNvw69kYWwgc3Vyw6ljaGFudGlsbG9ubsOpIMOXMiwgcXVhbnRpdMOpIG1vZHVsYWJsZQogKiAtIGNzLWthcnBsdXMgOiBjb3JkZSBwaW5jw6llIEthcnBsdXMtU3Ryb25nIChleGNpdGF0aW9uIGF1IGZyb250IG1vbnRhbnQgZGUgYGdhdGVgKQogKiAtIGNzLW1vZGFsICAgOiBiYW5jIGRlIHLDqXNvbmF0ZXVycyAyIHDDtGxlcyAocGFydGllbHMgbW9kaWZpYWJsZXMgw6AgY2hhdWQsIGNvZWZmaWNpZW50cyBwYXIgYmxvYykKICogLSBjcy1tb2R1bGFyIDogcmFjayBtb2R1bGFpcmUgKFZDTywgVkNGLCBWQ0EsIEFEU1LigKYgZXQgY8OiYmxlcykgZW4gdW4gc2V1bCBwcm9jZXNzZXVyCiAqLwoKY29uc3QgVEFVID0gTWF0aC5QSSAqIDI7CgovKiogQ29ycmVjdGlvbiBQb2x5QkxFUCBkJ3VuZSBkaXNjb250aW51aXTDqSBkZSBoYXV0ZXVyIDIgw6AgbGEgcGhhc2UgMC4gKi8KZnVuY3Rpb24gcG9seUJsZXAodCwgZHQpIHsKICBpZiAoZHQgPD0gMCkgcmV0dXJuIDA7CiAgaWYgKHQgPCBkdCkgewogICAgY29uc3QgeCA9IHQgLyBkdDsKICAgIHJldHVybiB4ICsgeCAtIHggKiB4IC0gMTsKICB9CiAgaWYgKHQgPiAxIC0gZHQpIHsKICAgIGNvbnN0IHggPSAodCAtIDEpIC8gZHQ7CiAgICByZXR1cm4geCAqIHggKyB4ICsgeCArIDE7CiAgfQogIHJldHVybiAwOwp9CgovKiogdGFuaCByYXBpZGUgKFBhZMOpKSwgYm9ybsOpLiAqLwpmdW5jdGlvbiBzb2Z0Q2xpcCh4KSB7CiAgaWYgKHggPiAzKSByZXR1cm4gMTsKICBpZiAoeCA8IC0zKSByZXR1cm4gLTE7CiAgY29uc3QgeDIgPSB4ICogeDsKICByZXR1cm4gKHggKiAoMjcgKyB4MikpIC8gKDI3ICsgOSAqIHgyKTsKfQoKY29uc3QgYXQgPSAoYXJyLCBpKSA9PiAoYXJyLmxlbmd0aCA+IDEgPyBhcnJbaV0gOiBhcnJbMF0pOwoKY2xhc3MgQ3NPc2MgZXh0ZW5kcyBBdWRpb1dvcmtsZXRQcm9jZXNzb3IgewogIHN0YXRpYyBnZXQgcGFyYW1ldGVyRGVzY3JpcHRvcnMoKSB7CiAgICByZXR1cm4gWwogICAgICB7IG5hbWU6ICJmcmVxdWVuY3kiLCBkZWZhdWx0VmFsdWU6IDQ0MCwgbWluVmFsdWU6IDAsIG1heFZhbHVlOiAyMjAwMCwgYXV0b21hdGlvblJhdGU6ICJhLXJhdGUiIH0sCiAgICAgIHsgbmFtZTogImRldHVuZSIsIGRlZmF1bHRWYWx1ZTogMCwgbWluVmFsdWU6IC05NjAwLCBtYXhWYWx1ZTogOTYwMCwgYXV0b21hdGlvblJhdGU6ICJhLXJhdGUiIH0sCiAgICAgIHsgbmFtZTogInN5bmNIeiIsIGRlZmF1bHRWYWx1ZTogMCwgbWluVmFsdWU6IDAsIG1heFZhbHVlOiAyMjAwMCwgYXV0b21hdGlvblJhdGU6ICJhLXJhdGUiIH0sCiAgICAgIHsgbmFtZTogInB3IiwgZGVmYXVsdFZhbHVlOiAwLjUsIG1pblZhbHVlOiAwLjAyLCBtYXhWYWx1ZTogMC45OCwgYXV0b21hdGlvblJhdGU6ICJhLXJhdGUiIH0sCiAgICBdOwogIH0KCiAgY29uc3RydWN0b3Iob3B0aW9ucykgewogICAgc3VwZXIoKTsKICAgIGNvbnN0IG8gPSAob3B0aW9ucyAmJiBvcHRpb25zLnByb2Nlc3Nvck9wdGlvbnMpIHx8IHt9OwogICAgdGhpcy53YXZlID0gby53YXZlIHx8ICJzYXd0b290aCI7CiAgICB0aGlzLnBoYXNlID0gMDsKICAgIHRoaXMubXBoYXNlID0gMDsKICAgIHRoaXMudHJpID0gMDsKICAgIHRoaXMuYWxpdmUgPSB0cnVlOwogICAgdGhpcy5wb3J0Lm9ubWVzc2FnZSA9IChlKSA9PiB7CiAgICAgIGlmIChlLmRhdGEgPT09ICJzdG9wIikgdGhpcy5hbGl2ZSA9IGZhbHNlOwogICAgICBlbHNlIGlmIChlLmRhdGEgJiYgZS5kYXRhLndhdmUpIHRoaXMud2F2ZSA9IGUuZGF0YS53YXZlOwogICAgfTsKICB9CgogIG5haXZlKHAsIHB3KSB7CiAgICBzd2l0Y2ggKHRoaXMud2F2ZSkgewogICAgICBjYXNlICJzcXVhcmUiOgogICAgICBjYXNlICJwdWxzZSI6CiAgICAgICAgcmV0dXJuIHAgPCBwdyA/IDEgOiAtMTsKICAgICAgY2FzZSAic2luZSI6CiAgICAgICAgcmV0dXJuIE1hdGguc2luKFRBVSAqIHApOwogICAgICBjYXNlICJ0cmlhbmdsZSI6CiAgICAgICAgcmV0dXJuIHAgPCAwLjUgPyA0ICogcCAtIDEgOiAzIC0gNCAqIHA7CiAgICAgIGRlZmF1bHQ6CiAgICAgICAgcmV0dXJuIDIgKiBwIC0gMTsKICAgIH0KICB9CgogIHByb2Nlc3MoX2lucHV0cywgb3V0cHV0cywgcGFyYW1zKSB7CiAgICBjb25zdCBvdXQgPSBvdXRwdXRzWzBdWzBdOwogICAgaWYgKCFvdXQpIHJldHVybiB0aGlzLmFsaXZlOwogICAgY29uc3QgZnIgPSBwYXJhbXMuZnJlcXVlbmN5LCBkbiA9IHBhcmFtcy5kZXR1bmUsIHNoID0gcGFyYW1zLnN5bmNIeiwgcHdBID0gcGFyYW1zLnB3OwogICAgY29uc3Qgd2F2ZSA9IHRoaXMud2F2ZTsKICAgIGZvciAobGV0IGkgPSAwOyBpIDwgb3V0Lmxlbmd0aDsgaSsrKSB7CiAgICAgIGNvbnN0IHJhdGlvID0gTWF0aC5wb3coMiwgYXQoZG4sIGkpIC8gMTIwMCk7CiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC41LCAoYXQoZnIsIGkpICogcmF0aW8pIC8gc2FtcGxlUmF0ZSk7CiAgICAgIGNvbnN0IHB3ID0gd2F2ZSA9PT0gInNxdWFyZSIgPyAwLjUgOiBhdChwd0EsIGkpOwogICAgICBjb25zdCBtZHQgPSAoYXQoc2gsIGkpICogcmF0aW8pIC8gc2FtcGxlUmF0ZTsKICAgICAgbGV0IHAgPSB0aGlzLnBoYXNlOwogICAgICBsZXQgeTsKICAgICAgLy8gc3luY2hybyBkdXJlIDogcmVtaXNlIMOgIHrDqXJvIGRlIGxhIHBoYXNlIHF1YW5kIGwnb3NjaWxsYXRldXIgbWHDrnRyZSBib3VjbGUKICAgICAgbGV0IHJlc2V0ID0gZmFsc2U7CiAgICAgIGlmIChtZHQgPiAwKSB7CiAgICAgICAgdGhpcy5tcGhhc2UgKz0gbWR0OwogICAgICAgIGlmICh0aGlzLm1waGFzZSA+PSAxKSB7CiAgICAgICAgICB0aGlzLm1waGFzZSAtPSAxOwogICAgICAgICAgcmVzZXQgPSB0cnVlOwogICAgICAgIH0KICAgICAgfQogICAgICBpZiAocmVzZXQpIHsKICAgICAgICAvLyBzaSBsJ2VzY2xhdmUgdmllbnQgZGUgYm91Y2xlciAoc3luY2hybyBxdWFzaSBzaW11bHRhbsOpZSksIGxhIGRpc2NvbnRpbnVpdMOpIHBhcnQgZGUgc2EgdmFsZXVyIGQnYXZhbnQgbGUgYm91Y2xhZ2UKICAgICAgICBjb25zdCBiZWZvcmUgPSB0aGlzLm5haXZlKHAgPCBkdCA/IHAgLSBkdCArIDEgOiBwLCBwdyk7CiAgICAgICAgY29uc3QgZnJhYyA9IG1kdCA+IDAgPyB0aGlzLm1waGFzZSAvIG1kdCA6IDA7IC8vIGZyYWN0aW9uIGQnw6ljaGFudGlsbG9uIMOpY291bMOpZSBkZXB1aXMgbGUgcmVzZXQKICAgICAgICBwID0gZnJhYyAqIGR0OwogICAgICAgIGNvbnN0IGFmdGVyID0gdGhpcy5uYWl2ZShwLCBwdyk7CiAgICAgICAgeSA9IGFmdGVyICsgKChhZnRlciAtIGJlZm9yZSkgLyAyKSAqIHBvbHlCbGVwKHAsIGR0KTsKICAgICAgICBpZiAod2F2ZSA9PT0gInRyaWFuZ2xlIikgdGhpcy50cmkgPSBhZnRlcjsKICAgICAgfSBlbHNlIGlmICh3YXZlID09PSAic2luZSIpIHsKICAgICAgICB5ID0gTWF0aC5zaW4oVEFVICogcCk7CiAgICAgIH0gZWxzZSBpZiAod2F2ZSA9PT0gInRyaWFuZ2xlIikgewogICAgICAgIHkgPSBwIDwgMC41ID8gNCAqIHAgLSAxIDogMyAtIDQgKiBwOwogICAgICB9IGVsc2UgaWYgKHdhdmUgPT09ICJzcXVhcmUiIHx8IHdhdmUgPT09ICJwdWxzZSIpIHsKICAgICAgICB5ID0gKHAgPCBwdyA/IDEgOiAtMSkgKyBwb2x5QmxlcChwLCBkdCkgLSBwb2x5QmxlcCgocCAtIHB3ICsgMSkgJSAxLCBkdCk7CiAgICAgIH0gZWxzZSB7CiAgICAgICAgeSA9IDIgKiBwIC0gMSAtIHBvbHlCbGVwKHAsIGR0KTsKICAgICAgfQogICAgICBvdXRbaV0gPSB5OwogICAgICBwICs9IGR0OwogICAgICBpZiAocCA+PSAxKSBwIC09IDE7CiAgICAgIHRoaXMucGhhc2UgPSBwOwogICAgfQogICAgcmV0dXJuIHRoaXMuYWxpdmU7CiAgfQp9CgpjbGFzcyBDc0xhZGRlciBleHRlbmRzIEF1ZGlvV29ya2xldFByb2Nlc3NvciB7CiAgc3RhdGljIGdldCBwYXJhbWV0ZXJEZXNjcmlwdG9ycygpIHsKICAgIHJldHVybiBbCiAgICAgIHsgbmFtZTogImZyZXF1ZW5jeSIsIGRlZmF1bHRWYWx1ZTogMTAwMCwgbWluVmFsdWU6IDEwLCBtYXhWYWx1ZTogMjIwMDAsIGF1dG9tYXRpb25SYXRlOiAiYS1yYXRlIiB9LAogICAgICB7IG5hbWU6ICJkZXR1bmUiLCBkZWZhdWx0VmFsdWU6IDAsIG1pblZhbHVlOiAtOTYwMCwgbWF4VmFsdWU6IDk2MDAsIGF1dG9tYXRpb25SYXRlOiAiYS1yYXRlIiB9LAogICAgICB7IG5hbWU6ICJyZXNvbmFuY2UiLCBkZWZhdWx0VmFsdWU6IDAuMywgbWluVmFsdWU6IDAsIG1heFZhbHVlOiAxLjIsIGF1dG9tYXRpb25SYXRlOiAiYS1yYXRlIiB9LAogICAgICB7IG5hbWU6ICJkcml2ZSIsIGRlZmF1bHRWYWx1ZTogMSwgbWluVmFsdWU6IDAuMSwgbWF4VmFsdWU6IDEwLCBhdXRvbWF0aW9uUmF0ZTogImEtcmF0ZSIgfSwKICAgIF07CiAgfQoKICBjb25zdHJ1Y3RvcigpIHsKICAgIHN1cGVyKCk7CiAgICB0aGlzLnMgPSBbMCwgMCwgMCwgMF07CiAgICB0aGlzLmFsaXZlID0gdHJ1ZTsKICAgIHRoaXMucG9ydC5vbm1lc3NhZ2UgPSAoZSkgPT4gewogICAgICBpZiAoZS5kYXRhID09PSAic3RvcCIpIHRoaXMuYWxpdmUgPSBmYWxzZTsKICAgIH07CiAgfQoKICBwcm9jZXNzKGlucHV0cywgb3V0cHV0cywgcGFyYW1zKSB7CiAgICBjb25zdCBpbnB1dCA9IGlucHV0c1swXSAmJiBpbnB1dHNbMF1bMF07CiAgICBjb25zdCBvdXQgPSBvdXRwdXRzWzBdWzBdOwogICAgaWYgKCFvdXQpIHJldHVybiB0aGlzLmFsaXZlOwogICAgY29uc3QgcyA9IHRoaXMuczsKICAgIGNvbnN0IGZyID0gcGFyYW1zLmZyZXF1ZW5jeSwgZG4gPSBwYXJhbXMuZGV0dW5lLCBycyA9IHBhcmFtcy5yZXNvbmFuY2UsIGRyID0gcGFyYW1zLmRyaXZlOwogICAgZm9yIChsZXQgaSA9IDA7IGkgPCBvdXQubGVuZ3RoOyBpKyspIHsKICAgICAgY29uc3QgeDAgPSBpbnB1dCA/IGlucHV0W2ldIDogMDsKICAgICAgY29uc3QgZmMgPSBNYXRoLm1pbigwLjQ1LCAoYXQoZnIsIGkpICogTWF0aC5wb3coMiwgYXQoZG4sIGkpIC8gMTIwMCkpIC8gc2FtcGxlUmF0ZSk7CiAgICAgIC8vIHN1csOpY2hhbnRpbGxvbm5hZ2Ugw5cyIDogc3RhYmxlIGp1c3F1J8OgIGwnYWlndQogICAgICBjb25zdCBnID0gMSAtIE1hdGguZXhwKCgtVEFVICogZmMpIC8gMik7CiAgICAgIGNvbnN0IGsgPSBhdChycywgaSkgKiA0OwogICAgICBjb25zdCBkcml2ZSA9IGF0KGRyLCBpKTsKICAgICAgbGV0IHkgPSAwOwogICAgICBmb3IgKGxldCBvcyA9IDA7IG9zIDwgMjsgb3MrKykgewogICAgICAgIGNvbnN0IHUgPSBzb2Z0Q2xpcChkcml2ZSAqIHgwIC0gayAqIHNbM10pOwogICAgICAgIHNbMF0gKz0gZyAqICh1IC0gc29mdENsaXAoc1swXSkpOwogICAgICAgIHNbMV0gKz0gZyAqIChzb2Z0Q2xpcChzWzBdKSAtIHNvZnRDbGlwKHNbMV0pKTsKICAgICAgICBzWzJdICs9IGcgKiAoc29mdENsaXAoc1sxXSkgLSBzb2Z0Q2xpcChzWzJdKSk7CiAgICAgICAgc1szXSArPSBnICogKHNvZnRDbGlwKHNbMl0pIC0gc29mdENsaXAoc1szXSkpOwogICAgICAgIHkgPSBzWzNdOwogICAgICB9CiAgICAgIC8vIGNvbXBlbnNlIGxhIHBlcnRlIGRlIG5pdmVhdSBkdWUgw6AgbGEgcsOpc29uYW5jZQogICAgICBvdXRbaV0gPSAoeSAqICgxICsgYXQocnMsIGkpICogMC44KSkgLyBNYXRoLm1heCgxLCBNYXRoLnNxcnQoZHJpdmUpKTsKICAgIH0KICAgIGlmICghaW5wdXQpIHsKICAgICAgLy8gZW50csOpZSBkw6licmFuY2jDqWUgOiBsYWlzc2VyIG1vdXJpciBsYSByw6lzb25hbmNlCiAgICAgIGlmIChNYXRoLmFicyhzWzNdKSA8IDFlLTYgJiYgTWF0aC5hYnMoc1swXSkgPCAxZS02KSBzWzBdID0gc1sxXSA9IHNbMl0gPSBzWzNdID0gMDsKICAgIH0KICAgIHJldHVybiB0aGlzLmFsaXZlOwogIH0KfQoKY2xhc3MgQ3NGb2xkIGV4dGVuZHMgQXVkaW9Xb3JrbGV0UHJvY2Vzc29yIHsKICBzdGF0aWMgZ2V0IHBhcmFtZXRlckRlc2NyaXB0b3JzKCkgewogICAgcmV0dXJuIFsKICAgICAgeyBuYW1lOiAiYW1vdW50IiwgZGVmYXVsdFZhbHVlOiAyLCBtaW5WYWx1ZTogMCwgbWF4VmFsdWU6IDEyLCBhdXRvbWF0aW9uUmF0ZTogImEtcmF0ZSIgfSwKICAgICAgeyBuYW1lOiAiYmlhcyIsIGRlZmF1bHRWYWx1ZTogMCwgbWluVmFsdWU6IC0xLCBtYXhWYWx1ZTogMSwgYXV0b21hdGlvblJhdGU6ICJhLXJhdGUiIH0sCiAgICAgIHsgbmFtZTogIm1peCIsIGRlZmF1bHRWYWx1ZTogMSwgbWluVmFsdWU6IDAsIG1heFZhbHVlOiAxLCBhdXRvbWF0aW9uUmF0ZTogImstcmF0ZSIgfSwKICAgIF07CiAgfQoKICBjb25zdHJ1Y3RvcigpIHsKICAgIHN1cGVyKCk7CiAgICB0aGlzLnByZXYgPSAwOwogICAgdGhpcy5scCA9IDA7CiAgICB0aGlzLmFsaXZlID0gdHJ1ZTsKICAgIHRoaXMucG9ydC5vbm1lc3NhZ2UgPSAoZSkgPT4gewogICAgICBpZiAoZS5kYXRhID09PSAic3RvcCIpIHRoaXMuYWxpdmUgPSBmYWxzZTsKICAgIH07CiAgfQoKICBwcm9jZXNzKGlucHV0cywgb3V0cHV0cywgcGFyYW1zKSB7CiAgICBjb25zdCBpbnB1dCA9IGlucHV0c1swXSAmJiBpbnB1dHNbMF1bMF07CiAgICBjb25zdCBvdXQgPSBvdXRwdXRzWzBdWzBdOwogICAgaWYgKCFvdXQpIHJldHVybiB0aGlzLmFsaXZlOwogICAgY29uc3QgYW0gPSBwYXJhbXMuYW1vdW50LCBiaSA9IHBhcmFtcy5iaWFzOwogICAgY29uc3QgbWl4ID0gcGFyYW1zLm1peFswXTsKICAgIGZvciAobGV0IGkgPSAwOyBpIDwgb3V0Lmxlbmd0aDsgaSsrKSB7CiAgICAgIGNvbnN0IHggPSBpbnB1dCA/IGlucHV0W2ldIDogMDsKICAgICAgY29uc3QgYSA9IE1hdGgubWF4KDAuMDAwMSwgYXQoYW0sIGkpKTsKICAgICAgY29uc3QgYiA9IGF0KGJpLCBpKTsKICAgICAgLy8gw5cyIDogcG9pbnQgaW50ZXJtw6lkaWFpcmUgaW50ZXJwb2zDqSwgcHVpcyBtb3llbm5lIChhbnRpLXJlcGxpZW1lbnQgc2ltcGxlKQogICAgICBjb25zdCBtaWQgPSAoeCArIHRoaXMucHJldikgKiAwLjU7CiAgICAgIGNvbnN0IHkxID0gTWF0aC5zaW4oKE1hdGguUEkgLyAyKSAqIChtaWQgKiBhICsgYikpOwogICAgICBjb25zdCB5MiA9IE1hdGguc2luKChNYXRoLlBJIC8gMikgKiAoeCAqIGEgKyBiKSk7CiAgICAgIHRoaXMucHJldiA9IHg7CiAgICAgIGNvbnN0IHkgPSAoeTEgKyB5MikgKiAwLjU7CiAgICAgIC8vIHJldGlyZSBsYSBjb21wb3NhbnRlIGNvbnRpbnVlIGludHJvZHVpdGUgcGFyIGJpYXMKICAgICAgdGhpcy5scCArPSAwLjAwMDUgKiAoeSAtIHRoaXMubHApOwogICAgICBvdXRbaV0gPSBtaXggKiAoeSAtIHRoaXMubHApICsgKDEgLSBtaXgpICogeDsKICAgIH0KICAgIHJldHVybiB0aGlzLmFsaXZlOwogIH0KfQoKY2xhc3MgQ3NLYXJwbHVzIGV4dGVuZHMgQXVkaW9Xb3JrbGV0UHJvY2Vzc29yIHsKICBzdGF0aWMgZ2V0IHBhcmFtZXRlckRlc2NyaXB0b3JzKCkgewogICAgcmV0dXJuIFsKICAgICAgeyBuYW1lOiAiZnJlcXVlbmN5IiwgZGVmYXVsdFZhbHVlOiAyMjAsIG1pblZhbHVlOiAyMCwgbWF4VmFsdWU6IDgwMDAsIGF1dG9tYXRpb25SYXRlOiAiYS1yYXRlIiB9LAogICAgICB7IG5hbWU6ICJkZXR1bmUiLCBkZWZhdWx0VmFsdWU6IDAsIG1pblZhbHVlOiAtOTYwMCwgbWF4VmFsdWU6IDk2MDAsIGF1dG9tYXRpb25SYXRlOiAiYS1yYXRlIiB9LAogICAgICB7IG5hbWU6ICJnYXRlIiwgZGVmYXVsdFZhbHVlOiAwLCBtaW5WYWx1ZTogMCwgbWF4VmFsdWU6IDEsIGF1dG9tYXRpb25SYXRlOiAiYS1yYXRlIiB9LAogICAgICB7IG5hbWU6ICJkZWNheSIsIGRlZmF1bHRWYWx1ZTogMS41LCBtaW5WYWx1ZTogMC4wMiwgbWF4VmFsdWU6IDMwLCBhdXRvbWF0aW9uUmF0ZTogImstcmF0ZSIgfSwKICAgICAgeyBuYW1lOiAiZGFtcCIsIGRlZmF1bHRWYWx1ZTogMC41LCBtaW5WYWx1ZTogMCwgbWF4VmFsdWU6IDEsIGF1dG9tYXRpb25SYXRlOiAiay1yYXRlIiB9LAogICAgXTsKICB9CgogIGNvbnN0cnVjdG9yKCkgewogICAgc3VwZXIoKTsKICAgIHRoaXMuYnVmID0gbmV3IEZsb2F0MzJBcnJheShNYXRoLmNlaWwoc2FtcGxlUmF0ZSAvIDIwKSArIDQpOwogICAgdGhpcy53ID0gMDsKICAgIHRoaXMuYnVyc3QgPSAwOwogICAgdGhpcy5idXJzdExwID0gMDsKICAgIHRoaXMubGFzdEdhdGUgPSAwOwogICAgdGhpcy5wcmV2T3V0ID0gMDsKICAgIHRoaXMuc2VlZCA9IDB4MTIzNDU2Nzg7CiAgICB0aGlzLmVuZXJneSA9IDA7CiAgICB0aGlzLmFsaXZlID0gdHJ1ZTsKICAgIHRoaXMucG9ydC5vbm1lc3NhZ2UgPSAoZSkgPT4gewogICAgICBpZiAoZS5kYXRhID09PSAic3RvcCIpIHRoaXMuYWxpdmUgPSBmYWxzZTsKICAgIH07CiAgfQoKICBub2lzZSgpIHsKICAgIGxldCBzID0gdGhpcy5zZWVkOwogICAgcyBePSBzIDw8IDEzOwogICAgcyBePSBzID4+PiAxNzsKICAgIHMgXj0gcyA8PCA1OwogICAgdGhpcy5zZWVkID0gczsKICAgIHJldHVybiAoKHMgPj4+IDApIC8gNDI5NDk2NzI5NikgKiAyIC0gMTsKICB9CgogIHByb2Nlc3MoaW5wdXRzLCBvdXRwdXRzLCBwYXJhbXMpIHsKICAgIGNvbnN0IG91dCA9IG91dHB1dHNbMF1bMF07CiAgICBpZiAoIW91dCkgcmV0dXJuIHRoaXMuYWxpdmU7CiAgICBjb25zdCBleHQgPSBpbnB1dHNbMF0gJiYgaW5wdXRzWzBdWzBdOwogICAgY29uc3QgYnVmID0gdGhpcy5idWY7CiAgICBjb25zdCBuID0gYnVmLmxlbmd0aDsKICAgIGNvbnN0IGRlY2F5ID0gcGFyYW1zLmRlY2F5WzBdOwogICAgY29uc3QgZGFtcCA9IHBhcmFtcy5kYW1wWzBdOwogICAgY29uc3QgYnJpZ2h0ID0gMSAtIGRhbXAgKiAwLjk7CiAgICBsZXQgZW5lcmd5ID0gMDsKICAgIGZvciAobGV0IGkgPSAwOyBpIDwgb3V0Lmxlbmd0aDsgaSsrKSB7CiAgICAgIGNvbnN0IGYgPSBNYXRoLm1heCgyMCwgYXQocGFyYW1zLmZyZXF1ZW5jeSwgaSkgKiBNYXRoLnBvdygyLCBhdChwYXJhbXMuZGV0dW5lLCBpKSAvIDEyMDApKTsKICAgICAgY29uc3QgZ2F0ZSA9IGF0KHBhcmFtcy5nYXRlLCBpKTsKICAgICAgaWYgKGdhdGUgPiAwLjUgJiYgdGhpcy5sYXN0R2F0ZSA8PSAwLjUpIHRoaXMuYnVyc3QgPSBNYXRoLm1heCgyLCBNYXRoLnJvdW5kKHNhbXBsZVJhdGUgLyBmKSk7CiAgICAgIHRoaXMubGFzdEdhdGUgPSBnYXRlOwogICAgICBjb25zdCBkZWxheSA9IE1hdGgubWluKG4gLSAzLCBzYW1wbGVSYXRlIC8gZiAtIDAuNSk7CiAgICAgIC8vIGxlY3R1cmUgZnJhY3Rpb25uYWlyZSAoaW50ZXJwb2xhdGlvbiBsaW7DqWFpcmUpCiAgICAgIGxldCByID0gdGhpcy53IC0gZGVsYXk7CiAgICAgIGlmIChyIDwgMCkgciArPSBuOwogICAgICBjb25zdCBpMCA9IE1hdGguZmxvb3Iocik7CiAgICAgIGNvbnN0IGZyID0gciAtIGkwOwogICAgICBjb25zdCBhID0gYnVmW2kwICUgbl07CiAgICAgIGNvbnN0IGIgPSBidWZbKGkwICsgMSkgJSBuXTsKICAgICAgY29uc3QgeSA9IGEgKyAoYiAtIGEpICogZnI7CiAgICAgIC8vIGZpbHRyZSBkZSBib3VjbGUgOiBtb3llbm5lIHBvbmTDqXLDqWUgKGNsYXJ0w6kpICsgYXR0w6ludWF0aW9uIHBvdXIgYGRlY2F5YCBzIMOgIC02MCBkQgogICAgICBjb25zdCBnID0gTWF0aC5wb3coMTAsIC0zIC8gKGRlY2F5ICogZikpOwogICAgICBjb25zdCBscCA9IGJyaWdodCAqIHkgKyAoMSAtIGJyaWdodCkgKiB0aGlzLnByZXZPdXQ7CiAgICAgIHRoaXMucHJldk91dCA9IGxwOwogICAgICBsZXQgZXhjaXRlID0gMDsKICAgICAgaWYgKHRoaXMuYnVyc3QgPiAwKSB7CiAgICAgICAgdGhpcy5idXJzdExwICs9IGJyaWdodCAqICh0aGlzLm5vaXNlKCkgLSB0aGlzLmJ1cnN0THApOwogICAgICAgIGV4Y2l0ZSA9IHRoaXMuYnVyc3RMcDsKICAgICAgICB0aGlzLmJ1cnN0LS07CiAgICAgIH0KICAgICAgaWYgKGV4dCkgZXhjaXRlICs9IGV4dFtpXTsKICAgICAgYnVmW3RoaXMud10gPSBscCAqIGcgKyBleGNpdGU7CiAgICAgIHRoaXMudyA9ICh0aGlzLncgKyAxKSAlIG47CiAgICAgIG91dFtpXSA9IHk7CiAgICAgIGVuZXJneSArPSB5ICogeTsKICAgIH0KICAgIHRoaXMuZW5lcmd5ID0gZW5lcmd5OwogICAgcmV0dXJuIHRoaXMuYWxpdmU7CiAgfQp9CgovKioKICogQmFuYyBtb2RhbCA6IE4gcsOpc29uYXRldXJzIMOgIDIgcMO0bGVzICh6w6lyb3MgZW4gwrExLCBnYWluIOKJiCAxIGF1IHBpYykgc29tbcOpcy4KICogRnLDqXF1ZW5jZSwgZMOpc2FjY29yZCBldCBRIHNvbnQgay1yYXRlIDogbGVzIGNvZWZmaWNpZW50cyBuZSBzb250IHJlY2FsY3Vsw6lzCiAqIHF1ZSBsb3JzcXUnaWxzIGNoYW5nZW50IChhdSBwbHVzIHVuZSBmb2lzIHBhciBibG9jIGRlIDEyOCDDqWNoYW50aWxsb25zKS4KICogTWVzc2FnZSBgeyByYXRpb3MsIGdhaW5zLCBjZW50cyB9YCA6IG5vdXZlYXV4IHBhcnRpZWxzIHNhbnMgcmVjcsOpZXIgbGUgbsWTdWQuCiAqIEVudHLDqWUgbXVldHRlIGV0IHLDqXNvbmFuY2Ugw6l0ZWludGUgOiBsZSBibG9jIG4nZXN0IHBhcyBjYWxjdWzDqS4KICovCmNsYXNzIENzTW9kYWwgZXh0ZW5kcyBBdWRpb1dvcmtsZXRQcm9jZXNzb3IgewogIHN0YXRpYyBnZXQgcGFyYW1ldGVyRGVzY3JpcHRvcnMoKSB7CiAgICByZXR1cm4gWwogICAgICB7IG5hbWU6ICJmcmVxdWVuY3kiLCBkZWZhdWx0VmFsdWU6IDIyMCwgbWluVmFsdWU6IDAsIG1heFZhbHVlOiAyMjAwMCwgYXV0b21hdGlvblJhdGU6ICJrLXJhdGUiIH0sCiAgICAgIHsgbmFtZTogImRldHVuZSIsIGRlZmF1bHRWYWx1ZTogMCwgbWluVmFsdWU6IC05NjAwLCBtYXhWYWx1ZTogOTYwMCwgYXV0b21hdGlvblJhdGU6ICJrLXJhdGUiIH0sCiAgICAgIHsgbmFtZTogInEiLCBkZWZhdWx0VmFsdWU6IDQwLCBtaW5WYWx1ZTogMSwgbWF4VmFsdWU6IDEwMDAsIGF1dG9tYXRpb25SYXRlOiAiay1yYXRlIiB9LAogICAgXTsKICB9CgogIGNvbnN0cnVjdG9yKG9wdGlvbnMpIHsKICAgIHN1cGVyKCk7CiAgICB0aGlzLm4gPSAwOwogICAgdGhpcy5sYXN0RiA9IC0xOwogICAgdGhpcy5sYXN0USA9IC0xOwogICAgdGhpcy5pZGxlID0gZmFsc2U7CiAgICB0aGlzLmFsaXZlID0gdHJ1ZTsKICAgIHRoaXMuY29uZmlndXJlKChvcHRpb25zICYmIG9wdGlvbnMucHJvY2Vzc29yT3B0aW9ucykgfHwge30pOwogICAgdGhpcy5wb3J0Lm9ubWVzc2FnZSA9IChlKSA9PiB7CiAgICAgIGlmIChlLmRhdGEgPT09ICJzdG9wIikgdGhpcy5hbGl2ZSA9IGZhbHNlOwogICAgICBlbHNlIGlmIChlLmRhdGEgJiYgdHlwZW9mIGUuZGF0YSA9PT0gIm9iamVjdCIpIHRoaXMuY29uZmlndXJlKGUuZGF0YSk7CiAgICB9OwogIH0KCiAgY29uZmlndXJlKG8pIHsKICAgIGNvbnN0IHJhdGlvcyA9IEFycmF5LmlzQXJyYXkoby5yYXRpb3MpICYmIG8ucmF0aW9zLmxlbmd0aCA/IG8ucmF0aW9zLnNsaWNlKDAsIDMyKSA6IFsxLCAyLCAzLCA0LCA1LCA2XTsKICAgIGNvbnN0IG4gPSByYXRpb3MubGVuZ3RoOwogICAgY29uc3Qgb2xkID0geyB5MTogdGhpcy55MSwgeTI6IHRoaXMueTIsIG46IHRoaXMubiB9OwogICAgdGhpcy5yYXRpb3MgPSBGbG9hdDY0QXJyYXkuZnJvbShyYXRpb3MsIE51bWJlcik7CiAgICB0aGlzLmdhaW5zID0gRmxvYXQ2NEFycmF5LmZyb20ocmF0aW9zLCAoXywgaSkgPT4gewogICAgICBjb25zdCBnID0gQXJyYXkuaXNBcnJheShvLmdhaW5zKSA/IE51bWJlcihvLmdhaW5zW2ldKSA6IE5hTjsKICAgICAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZShnKSA/IGcgOiAxIC8gTWF0aC5zcXJ0KGkgKyAxKTsKICAgIH0pOwogICAgdGhpcy5tdWwgPSBGbG9hdDY0QXJyYXkuZnJvbShyYXRpb3MsIChfLCBpKSA9PiB7CiAgICAgIGNvbnN0IGMgPSBBcnJheS5pc0FycmF5KG8uY2VudHMpID8gTnVtYmVyKG8uY2VudHNbaV0pIDogMDsKICAgICAgcmV0dXJuIE1hdGgucG93KDIsIChOdW1iZXIuaXNGaW5pdGUoYykgPyBjIDogMCkgLyAxMjAwKTsKICAgIH0pOwogICAgdGhpcy5hMSA9IG5ldyBGbG9hdDY0QXJyYXkobik7CiAgICB0aGlzLmEyID0gbmV3IEZsb2F0NjRBcnJheShuKTsKICAgIHRoaXMuYiA9IG5ldyBGbG9hdDY0QXJyYXkobik7CiAgICB0aGlzLnkxID0gbmV3IEZsb2F0NjRBcnJheShuKTsKICAgIHRoaXMueTIgPSBuZXcgRmxvYXQ2NEFycmF5KG4pOwogICAgLy8gZ2FyZGUgbGEgcsOpc29uYW5jZSBlbiBjb3VycyBkZXMgcGFydGllbHMgY29uc2VydsOpcyAocGFzIGRlIGNsaWMgYXUgY2hhbmdlbWVudCkKICAgIGlmIChvbGQueTEpIGZvciAobGV0IGsgPSAwOyBrIDwgTWF0aC5taW4obiwgb2xkLm4pOyBrKyspIHsKICAgICAgdGhpcy55MVtrXSA9IG9sZC55MVtrXTsKICAgICAgdGhpcy55MltrXSA9IG9sZC55MltrXTsKICAgIH0KICAgIHRoaXMueDEgPSB0aGlzLngxIHx8IDA7CiAgICB0aGlzLngyID0gdGhpcy54MiB8fCAwOwogICAgdGhpcy5uID0gbjsKICAgIHRoaXMubGFzdEYgPSAtMTsKICB9CgogIGNvZWZmaWNpZW50cyhmLCBxKSB7CiAgICBjb25zdCBueXEgPSBzYW1wbGVSYXRlICogMC40OTsKICAgIGZvciAobGV0IGsgPSAwOyBrIDwgdGhpcy5uOyBrKyspIHsKICAgICAgY29uc3QgZmsgPSBmICogdGhpcy5yYXRpb3Nba10gKiB0aGlzLm11bFtrXTsKICAgICAgaWYgKCEoZmsgPiAwKSB8fCBmayA+PSBueXEpIHsKICAgICAgICB0aGlzLmExW2tdID0gdGhpcy5hMltrXSA9IHRoaXMuYltrXSA9IDA7CiAgICAgICAgY29udGludWU7CiAgICAgIH0KICAgICAgY29uc3QgciA9IE1hdGguZXhwKCgtTWF0aC5QSSAqIChmayAvIHEpKSAvIHNhbXBsZVJhdGUpOwogICAgICB0aGlzLmExW2tdID0gMiAqIHIgKiBNYXRoLmNvcygoVEFVICogZmspIC8gc2FtcGxlUmF0ZSk7CiAgICAgIHRoaXMuYTJba10gPSByICogcjsKICAgICAgdGhpcy5iW2tdID0gKDEgLSByICogcikgKiAwLjU7CiAgICB9CiAgICB0aGlzLmxhc3RGID0gZjsKICAgIHRoaXMubGFzdFEgPSBxOwogIH0KCiAgcHJvY2VzcyhpbnB1dHMsIG91dHB1dHMsIHBhcmFtcykgewogICAgY29uc3Qgb3V0ID0gb3V0cHV0c1swXVswXTsKICAgIGlmICghb3V0KSByZXR1cm4gdGhpcy5hbGl2ZTsKICAgIGNvbnN0IGlucHV0ID0gaW5wdXRzWzBdICYmIGlucHV0c1swXVswXTsKICAgIGNvbnN0IG4gPSB0aGlzLm47CiAgICBsZXQgcGVha0luID0gMDsKICAgIGlmIChpbnB1dCkgZm9yIChsZXQgaSA9IDA7IGkgPCBpbnB1dC5sZW5ndGg7IGkrKykgewogICAgICBjb25zdCBhID0gaW5wdXRbaV0gPCAwID8gLWlucHV0W2ldIDogaW5wdXRbaV07CiAgICAgIGlmIChhID4gcGVha0luKSBwZWFrSW4gPSBhOwogICAgfQogICAgaWYgKHBlYWtJbiA8IDFlLTcgJiYgdGhpcy5pZGxlKSB7CiAgICAgIG91dC5maWxsKDApOwogICAgICByZXR1cm4gdGhpcy5hbGl2ZTsKICAgIH0KICAgIGNvbnN0IGYgPSBwYXJhbXMuZnJlcXVlbmN5WzBdICogTWF0aC5wb3coMiwgcGFyYW1zLmRldHVuZVswXSAvIDEyMDApOwogICAgY29uc3QgcSA9IHBhcmFtcy5xWzBdOwogICAgaWYgKGYgIT09IHRoaXMubGFzdEYgfHwgcSAhPT0gdGhpcy5sYXN0USkgdGhpcy5jb2VmZmljaWVudHMoZiwgcSk7CiAgICBjb25zdCB7IGExLCBhMiwgYiwgZ2FpbnMsIHkxLCB5MiB9ID0gdGhpczsKICAgIGNvbnN0IG1ha2V1cCA9IE1hdGguc3FydChxKSAqIDAuNTsKICAgIGxldCB4MSA9IHRoaXMueDEsIHgyID0gdGhpcy54MjsKICAgIGxldCBlbmVyZ3kgPSAwOwogICAgZm9yIChsZXQgaSA9IDA7IGkgPCBvdXQubGVuZ3RoOyBpKyspIHsKICAgICAgY29uc3QgeCA9IGlucHV0ID8gaW5wdXRbaV0gOiAwOwogICAgICBjb25zdCBkeCA9IHggLSB4MjsKICAgICAgbGV0IHN1bSA9IDA7CiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgbjsgaysrKSB7CiAgICAgICAgY29uc3QgeSA9IGJba10gKiBkeCArIGExW2tdICogeTFba10gLSBhMltrXSAqIHkyW2tdOwogICAgICAgIHkyW2tdID0geTFba107CiAgICAgICAgeTFba10gPSB5OwogICAgICAgIHN1bSArPSBnYWluc1trXSAqIHk7CiAgICAgIH0KICAgICAgeDIgPSB4MTsKICAgICAgeDEgPSB4OwogICAgICBjb25zdCBvID0gc3VtICogbWFrZXVwOwogICAgICBvdXRbaV0gPSBvOwogICAgICBlbmVyZ3kgKz0gbyAqIG87CiAgICB9CiAgICB0aGlzLngxID0geDE7CiAgICB0aGlzLngyID0geDI7CiAgICAvLyBnYXJkZS1mb3UgOiB1bmUgdmFsZXVyIG5vbiBmaW5pZSAoZW50csOpZSBOYU7igKYpIG5lIGRvaXQgcGFzIHJlbmRyZSBsYSB2b2l4IG11ZXR0ZSBwb3VyIHRvdWpvdXJzCiAgICBpZiAoIU51bWJlci5pc0Zpbml0ZShlbmVyZ3kpKSB7CiAgICAgIG91dC5maWxsKDApOwogICAgICB5MS5maWxsKDApOwogICAgICB5Mi5maWxsKDApOwogICAgICB0aGlzLngxID0gdGhpcy54MiA9IDA7CiAgICAgIHJldHVybiB0aGlzLmFsaXZlOwogICAgfQogICAgLy8gcsOpc29uYW5jZSDDqXRlaW50ZSA6IMOpdGF0cyByZW1pcyDDoCB6w6lybyAow6l2aXRlIGxlcyBub21icmVzIGTDqW5vcm1hbGlzw6lzKSBldCBibG9jcyBzdWl2YW50cyBzYXV0w6lzCiAgICB0aGlzLmlkbGUgPSBwZWFrSW4gPCAxZS03ICYmIGVuZXJneSA8IDFlLTEyOwogICAgaWYgKHRoaXMuaWRsZSkgewogICAgICB5MS5maWxsKDApOwogICAgICB5Mi5maWxsKDApOwogICAgICB0aGlzLngxID0gdGhpcy54MiA9IDA7CiAgICB9CiAgICByZXR1cm4gdGhpcy5hbGl2ZTsKICB9Cn0KCnJlZ2lzdGVyUHJvY2Vzc29yKCJjcy1vc2MiLCBDc09zYyk7CnJlZ2lzdGVyUHJvY2Vzc29yKCJjcy1sYWRkZXIiLCBDc0xhZGRlcik7CnJlZ2lzdGVyUHJvY2Vzc29yKCJjcy1mb2xkIiwgQ3NGb2xkKTsKcmVnaXN0ZXJQcm9jZXNzb3IoImNzLWthcnBsdXMiLCBDc0thcnBsdXMpOwpyZWdpc3RlclByb2Nlc3NvcigiY3MtbW9kYWwiLCBDc01vZGFsKTsKCi8qIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLSAqLwovKiBjcy1tb2R1bGFyIDogcmFjayBtb2R1bGFpcmUgY29tcGxldCBkYW5zIHVuIHNldWwgcHJvY2Vzc2V1ciAgICAgICAgICAqLwovKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0gKi8KLy8KLy8gVG91cyBsZXMgbW9kdWxlcyBzb250IGNhbGN1bMOpcyDDqWNoYW50aWxsb24gcGFyIMOpY2hhbnRpbGxvbiA6IHVuZSBib3VjbGUgZGUgY8OiYmxlcwovLyBuZSBjb8O7dGUgcXUndW4gw6ljaGFudGlsbG9uIGRlIHJldGFyZCwgZXQgY2hhbmdlciBsZSBncmFwaGUgZ2FyZGUgbCfDqXRhdCBkZXMgbW9kdWxlcwovLyAob3NjaWxsYXRldXJzLCByZXRhcmRzLCBjb21wdGV1cnMpIDogbGUgc29uIG5lIHNlIGNvdXBlIHBhcy4KLy8gQ29udmVudGlvbnMgOiBhdWRpbyBldCBDViBhdXRvdXIgZGUgwrExLCAxID0gdW5lIG9jdGF2ZSBlbiBWL09DVCwgcG9ydGUgaGF1dGUgYXUtZGVzc3VzIGRlIDAsNS4KLy8gTGVzIGVudHLDqWVzIC8gcG90YXJkcyAvIHNvcnRpZXMgZGUgY2hhcXVlIHR5cGUgc29udCBkw6ljcml0cyBkYW5zIG1vZHVsYXIvZGVmcy50cyAobcOqbWUgb3JkcmUpLgoKY29uc3QgQzQgPSAyNjEuNjI1NTY1MzsKY29uc3QgU0NPUEUgPSA2NDsKY29uc3QgRVhQMiA9IEZsb2F0NjRBcnJheS5mcm9tKHsgbGVuZ3RoOiA0MDk3IH0sIChfLCBrKSA9PiBNYXRoLnBvdygyLCBrIC8gNDA5NikpOwpjb25zdCBPQ1RBVkVTID0gRmxvYXQ2NEFycmF5LmZyb20oeyBsZW5ndGg6IDIwNDggfSwgKF8sIGspID0+IE1hdGgucG93KDIsIGsgLSAxMDI0KSk7Ci8qKiAyIHB1aXNzYW5jZSB4IHBhciB0YWJsZSAoZXJyZXVyIHJlbGF0aXZlIHNvdXMgMWUtOCkgOiByZWZhaXQgw6AgY2hhcXVlIMOpY2hhbnRpbGxvbiBwYXIgdG91dCBtb2R1bGUgbW9kdWzDqS4gKi8KZnVuY3Rpb24gZXhwMih4KSB7CiAgaWYgKCEoeCA+IC0xMDAwKSkgcmV0dXJuIHggPT09IHggPyAwIDogTmFOOwogIGlmICh4ID4gMTAwMCkgcmV0dXJuIEluZmluaXR5OwogIGNvbnN0IG4gPSBNYXRoLmZsb29yKHgpOwogIGNvbnN0IGYgPSAoeCAtIG4pICogNDA5NjsKICBjb25zdCBrID0gZiB8IDA7CiAgcmV0dXJuIChFWFAyW2tdICsgKEVYUDJbayArIDFdIC0gRVhQMltrXSkgKiAoZiAtIGspKSAqIE9DVEFWRVNbbiArIDEwMjRdOwp9CmNvbnN0IE5PTkUgPSBuZXcgRmxvYXQ2NEFycmF5KDEyOCk7CmNvbnN0IGNsYW1wID0gKHYsIGEsIGIpID0+ICh2IDwgYSA/IGEgOiB2ID4gYiA/IGIgOiB2KTsKLyoqIEZyb250IG1vbnRhbnQgZGUgbCdlbnRyw6llIGBrYCAoc2V1aWwgMCw1LCByw6lhcm3DqSBzb3VzIDAsMikuICovCmZ1bmN0aW9uIHVwKG0sIGssIHYpIHsKICBpZiAobS5nW2tdKSB7CiAgICBpZiAodiA8IDAuMikgbS5nW2tdID0gMDsKICAgIHJldHVybiBmYWxzZTsKICB9CiAgaWYgKHYgPiAwLjUpIHsKICAgIG0uZ1trXSA9IDE7CiAgICByZXR1cm4gdHJ1ZTsKICB9CiAgcmV0dXJuIGZhbHNlOwp9Ci8qKiBQb3J0ZSBoYXV0ZSAobcOqbWUgaHlzdMOpcsOpc2lzKS4gKi8KZnVuY3Rpb24gaGkobSwgaywgdikgewogIHVwKG0sIGssIHYpOwogIHJldHVybiBtLmdba107Cn0KY29uc3QgcHVsc2UgPSAoc3IpID0+IChzciAqIDAuMDAyKSB8IDA7Ci8qKiAyXnggbcOpbW9yaXPDqSB0YW50IHF1ZSB4IG5lIGJvdWdlIHBhcy4gKi8KZnVuY3Rpb24gcDIobSwgaywgeCkgewogIGlmIChtLmt4W2tdICE9PSB4KSB7CiAgICBtLmt4W2tdID0geDsKICAgIG0ua3lba10gPSBleHAyKHgpOwogIH0KICByZXR1cm4gbS5reVtrXTsKfQovKiogQ29lZmZpY2llbnQgZCd1biBww7RsZSBwb3VyIHVuIHRlbXBzIGVuIHMuICovCmZ1bmN0aW9uIGNvZWYobSwgaywgcywgc3IpIHsKICBpZiAobS5reFtrXSAhPT0gcykgewogICAgbS5reFtrXSA9IHM7CiAgICBtLmt5W2tdID0gMSAtIGV4cDIoMS40NDI2OTUwNDA4ODg5NjM0ICogLTEgLyAoTWF0aC5tYXgocywgMC4wMDAyKSAqIHNyKSk7CiAgfQogIHJldHVybiBtLmt5W2tdOwp9Ci8qKiBRdWF0cmUgcG9pbnRzLCBjb3VyYmUgbGlzc2UgOyBob3JzIGR1IHNvbiwgc2lsZW5jZS4gKi8KZnVuY3Rpb24gY3ViaWMoYiwgeCkgewogIGNvbnN0IGogPSBNYXRoLmZsb29yKHgpOwogIGlmIChqIDwgMSB8fCBqICsgMiA+PSBiLmxlbmd0aCkgcmV0dXJuIDA7CiAgY29uc3QgZiA9IHggLSBqOwogIGNvbnN0IGMgPSAoYltqICsgMV0gLSBiW2ogLSAxXSkgKiAwLjU7CiAgY29uc3QgdiA9IGJbal0gLSBiW2ogKyAxXTsKICBjb25zdCB3ID0gYyArIHY7CiAgY29uc3QgYSA9IHcgKyB2ICsgKGJbaiArIDJdIC0gYltqXSkgKiAwLjU7CiAgcmV0dXJuICgoYSAqIGYgLSB3IC0gYSkgKiBmICsgYykgKiBmICsgYltqXTsKfQovKiogU29uIHNvdXMgbGEgbWFpbiDDoCBsYSB2aXRlc3NlIGB2YCA6IG1veWVubsOpIHF1YW5kIGlsIGZpbGUsIGFkb3VjaSBxdWFuZCBpbCB0cmHDrm5lLCBwb3VyIG5lIGdyw6lzaWxsZXIgbmkgZGFucyBsJ3VuIG5pIGRhbnMgbCdhdXRyZS4gKi8KZnVuY3Rpb24gZ3JhaW4obSwgYiwgeCwgdikgewogIGxldCB5ID0gY3ViaWMoYiwgeCk7CiAgaWYgKHYgPiAxLjIpIHkgPSAoeSAqIDIgKyBjdWJpYyhiLCB4IC0gdiAqIDAuNSkgKyBjdWJpYyhiLCB4ICsgdiAqIDAuNSkpICogMC4yNTsKICBjb25zdCBrID0gTWF0aC5taW4oMSwgMC4wNiArIHYgKiAxLjEpOwogIG0ucGggKz0gKHkgLSBtLnBoKSAqIGs7CiAgbS5iMiA9IChtLmIyIHx8IDApICsgKG0ucGggLSAobS5iMiB8fCAwKSkgKiBrOwogIHJldHVybiBtLmIyOwp9CmNvbnN0IGJ1ZiA9IChtLCBuKSA9PiBtLmJ1ZiB8fCAobS5idWYgPSBuZXcgRmxvYXQzMkFycmF5KG4pKTsKZnVuY3Rpb24gcmVhZEF0KGIsIHcsIGQpIHsKICBjb25zdCBuID0gYi5sZW5ndGg7CiAgbGV0IHIgPSB3IC0gZDsKICBpZiAociA8IDApIHIgKz0gbjsKICAvLyB1biByZXN0ZSBpbmZpbWUgc291cyB6w6lybyBzJ2Fycm9uZGl0IMOgIGBuYCA6IGp1c3RlIGFwcsOocyBsYSBmaW4gZHUgdGFtcG9uCiAgaWYgKHIgPj0gbikgciA9IDA7CiAgY29uc3QgaSA9IHIgfCAwOwogIGNvbnN0IGEgPSBiW2ldOwogIHJldHVybiBhICsgKGJbaSArIDEgPT09IG4gPyAwIDogaSArIDFdIC0gYSkgKiAociAtIGkpOwp9CmNvbnN0IFNDQUxFUyA9IFsKICBbMCwgMSwgMiwgMywgNCwgNSwgNiwgNywgOCwgOSwgMTAsIDExXSwKICBbMCwgMiwgNCwgNSwgNywgOSwgMTFdLAogIFswLCAyLCAzLCA1LCA3LCA4LCAxMF0sCiAgWzAsIDIsIDMsIDUsIDcsIDksIDEwXSwKICBbMCwgMSwgMywgNSwgNywgOCwgMTBdLAogIFswLCAyLCA0LCA2LCA3LCA5LCAxMV0sCiAgWzAsIDIsIDMsIDUsIDcsIDgsIDExXSwKICBbMCwgMywgNSwgNywgMTBdLAogIFswLCAyLCA0LCA3LCA5XSwKICBbMCwgMiwgNCwgNiwgOCwgMTBdLAogIFswLCA0LCA3XSwKICBbMCwgMywgN10sCiAgWzAsIDddLAogIFswXSwKICAvLyBhbHTDqXLDqWUsIGx5ZGllbm5lIDdlIG1pbmV1cmUsIG1pbmV1cmUgbcOpbG9kaXF1ZSwgZGltaW51w6llCiAgWzAsIDEsIDMsIDQsIDYsIDgsIDEwXSwKICBbMCwgMiwgNCwgNiwgNywgOSwgMTBdLAogIFswLCAyLCAzLCA1LCA3LCA5LCAxMV0sCiAgWzAsIDEsIDMsIDQsIDYsIDcsIDksIDEwXSwKICAvLyBoaWpheiwgaG9uZ3JvaXNlLCByYXN0IGV0IGJheWF0aSAocXVhcnRzIGRlIHRvbiksIHRvZGkKICBbMCwgMSwgNCwgNSwgNywgOCwgMTBdLAogIFswLCAyLCAzLCA2LCA3LCA4LCAxMV0sCiAgWzAsIDIsIDMuNSwgNSwgNywgOSwgMTAuNV0sCiAgWzAsIDEuNSwgMywgNSwgNywgOCwgMTBdLAogIFswLCAxLCAzLCA2LCA3LCA4LCAxMV0sCiAgLy8gY2lucSBub3RlcyA6IHRpeml0YSBtaW5ldXJlLCBhbmNoaWhveWUsIGluLXNlbiwgcGVsb2cKICBbMCwgMiwgMywgNywgOF0sCiAgWzAsIDEsIDUsIDYsIDldLAogIFswLCAxLCA1LCA3LCAxMF0sCiAgWzAsIDEsIDMsIDcsIDhdLApdOwovKiogRGVncsOpcyBkJ3VuIGFjY29yZCBhdS1kZXNzdXMgZGUgc2EgZm9uZGFtZW50YWxlIDogcXVpbnRlLCB0cm9pcyBzb25zLCBzdXMyLCBzdXM0LCBzZXB0acOobWUgZXQgbmV1dmnDqG1lIChsYSBiYXNzZSBwb3J0ZSBsYSBmb25kYW1lbnRhbGUpLiAqLwpjb25zdCBDSE9SRFMgPSBbWzAsIDQsIDBdLCBbMCwgMiwgNF0sIFswLCAxLCA0XSwgWzAsIDMsIDRdLCBbMiwgNCwgNl0sIFsyLCA2LCA4XSwgWzAsIDMsIDZdLCBbMywgNiwgOF0sIFsyLCA2LCAxMl1dOwpmdW5jdGlvbiBzaGFwZXMobywgcGgsIGR0LCBwdykgewogIG9bMF0gPSBNYXRoLnNpbihUQVUgKiBwaCk7CiAgb1sxXSA9IHBoIDwgMC41ID8gNCAqIHBoIC0gMSA6IDMgLSA0ICogcGg7CiAgb1syXSA9IDIgKiBwaCAtIDEgLSBwb2x5QmxlcChwaCwgZHQpOwogIGxldCBxID0gcGggLSBwdzsKICBpZiAocSA8IDApIHEgKz0gMTsKICBvWzNdID0gKHBoIDwgcHcgPyAxIDogLTEpICsgcG9seUJsZXAocGgsIGR0KSAtIHBvbHlCbGVwKHEsIGR0KTsKfQpjb25zdCB3cmFwID0gKHgsIG4pID0+ICgoeCAlIG4pICsgbikgJSBuOwovKiogTGVzIDI0IGZhw6dvbnMgZGUgcmFuZ2VyIHF1YXRyZSBzaWduYXV4IDsgbGEgcHJlbWnDqHJlIG5lIGNoYW5nZSByaWVuLiAqLwpjb25zdCBPUkRFUlMgPSBbXTsKZm9yIChsZXQgYSA9IDA7IGEgPCA0OyBhKyspIGZvciAobGV0IGIgPSAwOyBiIDwgNDsgYisrKSBmb3IgKGxldCBjID0gMDsgYyA8IDQ7IGMrKykgaWYgKGEgIT09IGIgJiYgYSAhPT0gYyAmJiBiICE9PSBjKSBPUkRFUlMucHVzaChbYSwgYiwgYywgNiAtIGEgLSBiIC0gY10pOwovKiogU29ydGllIGBrYCA9IGVudHLDqWUgYG5gIDsgw6AgY2hhcXVlIGNoYW5nZW1lbnQsIGwnw6ljYXJ0IGVzdCByYXR0cmFww6kgZW4gfjIgbXMsIHNhbnMgY2xpYy4gKi8KZnVuY3Rpb24ganVtcChtLCBpLCBvLCBrLCBuKSB7CiAgY29uc3QgbCA9IG0ubCB8fCAobS5sID0geyBhdDogWzAsIDAsIDAsIDBdLCBnYXA6IFswLCAwLCAwLCAwXSB9KTsKICBpZiAobC5hdFtrXSAhPT0gbikgewogICAgaWYgKGwuYXRba10pIGwuZ2FwW2tdICs9IGlbbC5hdFtrXV0gLSBpW25dOwogICAgbC5hdFtrXSA9IG47CiAgfQogIGwuZ2FwW2tdICo9IDAuOTc7CiAgaWYgKE1hdGguYWJzKGwuZ2FwW2tdKSA8IDFlLTUpIGwuZ2FwW2tdID0gMDsKICBvW2tdID0gaVtuXSArIGwuZ2FwW2tdOwp9CmNvbnN0IHRyaSA9IChwaCkgPT4gKHBoIDwgMC41ID8gNCAqIHBoIC0gMSA6IDMgLSA0ICogcGgpOwpjb25zdCBTUFJFQUQgPSBbLTAuMDU1LCAtMC4wMzE1LCAtMC4wMDk4LCAwLCAwLjAxMDQsIDAuMDMxMywgMC4wNTM4XTsKCi8qKgogKiBDb2lucyBldCBzYXV0cyBzYW5zIHJlcGxpZW1lbnQgOiByw6lzaWR1cyBkJ3VuZSBtYXJjaGUgKEJMRVApIGV0IGQndW4gY2hhbmdlbWVudCBkZSBwZW50ZSAoQkxBTVApCiAqIMOgIGJhbmRlIGxpbWl0w6llLCB0YWJ1bMOpcyBzdXIgwrE4IMOpY2hhbnRpbGxvbnMuIExhIHNvcnRpZSBhIDggw6ljaGFudGlsbG9ucyBkZSByZXRhcmQuCiAqLwpjb25zdCBIQUxGID0gODsKY29uc3QgRklORSA9IDEyODsKY29uc3QgW0JMRVAsIEJMQU1QXSA9ICgoKSA9PiB7CiAgY29uc3QgbiA9IEhBTEYgKiAyICogRklORTsKICBjb25zdCBzdGVwID0gbmV3IEZsb2F0NjRBcnJheShuICsgMik7CiAgbGV0IHN1bSA9IDA7CiAgZm9yIChsZXQgayA9IDA7IGsgPD0gbjsgaysrKSB7CiAgICBjb25zdCB0ID0gayAvIEZJTkUgLSBIQUxGOwogICAgY29uc3QgeCA9IE1hdGguUEkgKiB0ICogMC43ODsKICAgIGNvbnN0IGMgPSAwLjUgKyAwLjUgKiBNYXRoLmNvcygoTWF0aC5QSSAqIHQpIC8gSEFMRik7CiAgICBjb25zdCB5ID0gKE1hdGguYWJzKHgpIDwgMWUtOSA/IDEgOiBNYXRoLnNpbih4KSAvIHgpICogYyAqICgwLjYgKyAwLjQgKiBjKTsKICAgIHN0ZXBba10gPSBzdW0gKyB5IC8gMjsKICAgIHN1bSArPSB5OwogIH0KICBjb25zdCByYW1wID0gbmV3IEZsb2F0NjRBcnJheShuICsgMik7CiAgbGV0IGFyZWEgPSAwOwogIGZvciAobGV0IGsgPSAwOyBrIDw9IG47IGsrKykgewogICAgc3RlcFtrXSA9IHN0ZXBba10gLyBzdW0gLSAoayA+PSBuIC8gMiA/IDEgOiAwKTsKICAgIC8vIHRyYXDDqHplcyA7IMOgIGxhIG1hcmNoZSBtw6ptZSwgbGEgdmFsZXVyIHZ1ZSBkZSBnYXVjaGUKICAgIGlmIChrKSBhcmVhICs9ICgoc3RlcFtrIC0gMV0gKyAoayA9PT0gbiAvIDIgPyBzdGVwW2tdICsgMSA6IHN0ZXBba10pKSAvIDIpIC8gRklORTsKICAgIHJhbXBba10gPSBhcmVhOwogIH0KICByZXR1cm4gW3N0ZXAsIHJhbXBdOwp9KSgpOwoKY2xhc3MgV2F2ZSB7CiAgY29uc3RydWN0b3Iob3V0cywgdm9pY2VzID0gMCkgewogICAgdGhpcy5iID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogb3V0cyB9LCAoKSA9PiBuZXcgRmxvYXQ2NEFycmF5KDMyKSk7CiAgICB0aGlzLncgPSAwOwogICAgdGhpcy5waCA9IEZsb2F0NjRBcnJheS5mcm9tKHsgbGVuZ3RoOiB2b2ljZXMgfSwgKCkgPT4gTWF0aC5yYW5kb20oKSk7CiAgICB0aGlzLnRpY2sgPSAwOwogICAgdGhpcy5zbG93ID0gTWF0aC5yYW5kb20oKSAqIDIgLSAxOwogICAgdGhpcy5mYXN0ID0gMDsKICAgIHRoaXMucGl0Y2ggPSAwOwogIH0KICAvKiogRmxvdHRlbWVudCBkJ3VuIG9zY2lsbGF0ZXVyIGFuYWxvZ2lxdWUsIGVuIGRlbWktdG9ucyA6IGTDqXJpdmUgbGVudGUgZXQgcGV0aXRzIMOpY2FydHMuICovCiAgd2FuZGVyKGRlcHRoLCBzcikgewogICAgaWYgKC0tdGhpcy50aWNrIDw9IDApIHsKICAgICAgdGhpcy50aWNrID0gNjQ7CiAgICAgIGNvbnN0IGsgPSA2NCAvIHNyOwogICAgICB0aGlzLnNsb3cgKz0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLnNxcnQoaykgKiAwLjkgLSB0aGlzLnNsb3cgKiBrICogMC41OwogICAgICB0aGlzLmZhc3QgKz0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSAtIHRoaXMuZmFzdCkgKiBrICogMjQ7CiAgICB9CiAgICB0aGlzLnBpdGNoID0gKHRoaXMuc2xvdyAqIDAuMzUgKyB0aGlzLmZhc3QgKiAwLjYpICogZGVwdGg7CiAgICByZXR1cm4gdGhpcy5waXRjaDsKICB9CiAgLyoqIFNhdXQgZGUgaGF1dGV1ciBgamAsIGlsIHkgYSBgZGAgw6ljaGFudGlsbG9uICgwLi4xKS4gKi8KICBzdGVwKGMsIGosIGQpIHsKICAgIHRoaXMuYWRkKEJMRVAsIHRoaXMuYltjXSwgaiwgZCk7CiAgfQogIC8qKiBDaGFuZ2VtZW50IGRlIHBlbnRlIGBqYCBwYXIgw6ljaGFudGlsbG9uLiAqLwogIGJlbmQoYywgaiwgZCkgewogICAgdGhpcy5hZGQoQkxBTVAsIHRoaXMuYltjXSwgaiwgZCk7CiAgfQogIGFkZCh0YWJsZSwgYiwgaiwgZCkgewogICAgY29uc3QgeCA9IGQgKiBGSU5FOwogICAgY29uc3QgazAgPSB4IHwgMDsKICAgIGNvbnN0IGYgPSB4IC0gazA7CiAgICBmb3IgKGxldCBrID0gMDsgayA8IEhBTEYgKiAyOyBrKyspIHsKICAgICAgY29uc3QgcCA9IGsgKiBGSU5FICsgazA7CiAgICAgIC8vIHBhcyBkJ2ludGVycG9sYXRpb24gw6AgdHJhdmVycyBsYSBtYXJjaGUgZWxsZS1tw6ptZQogICAgICBjb25zdCB5ID0gdGFibGUgPT09IEJMRVAgJiYgcCA9PT0gSEFMRiAqIEZJTkUgLSAxID8gdGFibGVbcF0gOiB0YWJsZVtwXSArICh0YWJsZVtwICsgMV0gLSB0YWJsZVtwXSkgKiBmOwogICAgICBiWyh0aGlzLncgKyAzMiAtIEhBTEYgKyBrKSAmIDMxXSArPSB5ICogajsKICAgIH0KICB9CiAgLyoqIFJhbmdlIGwnw6ljaGFudGlsbG9uIGNvdXJhbnQgZXQgcmVuZCBjZWx1aSBkJ2lsIHkgYSA4LiAqLwogIG91dChjLCB2KSB7CiAgICBjb25zdCBiID0gdGhpcy5iW2NdOwogICAgYlt0aGlzLnddICs9IHY7CiAgICBjb25zdCBrID0gKHRoaXMudyArIDMyIC0gSEFMRikgJiAzMTsKICAgIGNvbnN0IHkgPSBiW2tdOwogICAgYltrXSA9IDA7CiAgICByZXR1cm4geTsKICB9CiAgbmV4dCgpIHsKICAgIHRoaXMudyA9ICh0aGlzLncgKyAxKSAmIDMxOwogIH0KfQovKiogUGhhc2UgZG9udCBsZSBtaWxpZXUgZHUgY3ljbGUgZXN0IGTDqXBsYWPDqSBlbiBga25lZWAuICovCmNvbnN0IHdhcnAgPSAocGgsIGtuZWUpID0+IChrbmVlID09PSAwLjUgPyBwaCA6IHBoIDwga25lZSA/ICgwLjUgKiBwaCkgLyBrbmVlIDogMC41ICsgKDAuNSAqIChwaCAtIGtuZWUpKSAvICgxIC0ga25lZSkpOwovKiogRGVudCBkZSBzY2llIGV0IHNhIGp1bWVsbGUsIHVuIGRlbWktY3ljbGUgcGx1cyBsb2luLiAqLwpjb25zdCB0ZWV0aCA9IChwaCwgdHdpbiwgc2l6ZSkgPT4gKHR3aW4gPyBzaXplICogKHBoIC0gMC41IC0gdHdpbiAqIChwaCA8IDAuNSA/IHBoIDogcGggLSAxKSkgOiAyICogcGggLSAxKTsKLyoqIFBhcyBzdWl2YW50IGQndW4gY29tcHRldXIgMC4ubi0xIChwYXJ0IGRlIC0xIHBvdXIgcXVlIGxhIHByZW1pw6hyZSBob3Jsb2dlIGpvdWUgbGUgcGFzIDApLiAqLwpmdW5jdGlvbiBzdGVwcGVyKG0sIGNsaywgcnN0LCBuKSB7CiAgaWYgKHVwKG0sIDEsIHJzdCkpIG0uYSA9IC0xOwogIGlmICghdXAobSwgMCwgY2xrKSkgcmV0dXJuIGZhbHNlOwogIG0uYSA9IG0uYSArIDEgPj0gbiA/IDAgOiBtLmEgKyAxOwogIHJldHVybiB0cnVlOwp9Cgpjb25zdCBWT1dFTFMgPSBbCiAgWzczMCwgMTA5MCwgMjQ0MF0sCiAgWzUzMCwgMTg0MCwgMjQ4MF0sCiAgWzI3MCwgMjI5MCwgMzAxMF0sCiAgWzU3MCwgODQwLCAyNDEwXSwKICBbMzAwLCA4NzAsIDIyNDBdLApdOwpjb25zdCBCQU5EUyA9IFsxODAsIDkwMCwgNDAwMF07Ci8qKiDDiWdhbGlzZXVyIHF1aSDDqWNvdXRlIDogY291cHVyZXMgZW50cmUgc2VzIHNpeCBiYW5kZXMsIGV0IHBhcnQgZCfDqW5lcmdpZSBhdHRlbmR1ZSBkZSBjaGFjdW5lIGRhbnMgdW4gbcOpbGFuZ2Ugw6lxdWlsaWJyw6kgKGRCKS4gKi8KY29uc3QgQkFMQU5DRSA9IFsxMjAsIDM1MCwgMTAwMCwgMjgwMCwgNzAwMF07CmNvbnN0IEJBTEFOQ0VfREIgPSBbLTgsIC01LCAtNSwgLTgsIC0xNCwgLTIyXTsKY29uc3QgSElMQl9BID0gWzAuNjkyMzg3OCwgMC45MzYwNjU0MzIyOTU5LCAwLjk4ODIyOTUyMjY4NiwgMC45OTg3NDg4NDUyNzM3XTsKY29uc3QgSElMQl9CID0gWzAuNDAyMTkyMTE2MjQyNiwgMC44NTYxNzEwODgyNDIsIDAuOTcyMjkwOTU0NTY1MSwgMC45OTUyODg0NzkxMjc4XTsKCmNvbnN0IGZyYWMgPSAoeCkgPT4geCAtIE1hdGguZmxvb3IoeCk7Ci8qKiDDiWNyw6p0YWdlIGRlIGRpb2RlLCBwbHVzIG91IG1vaW5zIGRlcyBkZXV4IGPDtHTDqXMuICovCmNvbnN0IGNydXNoID0gKHgsIG9uZSkgPT4gKHggPiAwID8gMSAtIGV4cDIoMS40NDI2OTUwNDA4ODg5NjM0ICogLXgpIDogKGV4cDIoMS40NDI2OTUwNDA4ODg5NjM0ICogeCkgLSAxKSAqICgxIC0gb25lKSk7Ci8qKiBBc3ltw6l0cmllIGNvbW1hbmTDqWUgOiBsYSB0ZW5zaW9uIGZpeGUgcXUnZWxsZSBmYWl0IG5hw650cmUgZXN0IHJldGlyw6llLCBzaW5vbiBlbGxlIGNvZ25lcmFpdCBkYW5zIGxlIHZvbHVtZS4gKi8KY29uc3Qgc3RlYWR5ID0gKG0sIHgpID0+IHsKICBpZiAoIShtLmMgJiA0KSkgcmV0dXJuIHg7CiAgbS5hICs9ICh4IC0gbS5hKSAqIDAuMDAxMjsKICByZXR1cm4geCAtIG0uYTsKfTsKLyoqIENvdWxldXIgY29tbWFuZMOpZSDDoCB2b2x1bWUgw6lnYWwgOiBgeWAgZXN0IHJhbWVuw6kgw6AgbGEgZm9yY2UgZGUgYHJlZmAsIGxlIG3Dqm1lIHNvbiBzYW5zIGxhIGNvbW1hbmRlLiAqLwpjb25zdCBldmVuID0gKG0sIHJlZiwgeSkgPT4gewogIGNvbnN0IGUgPSBtLmV2IHx8IChtLmV2ID0gbmV3IEZsb2F0NjRBcnJheShbMWUtOSwgMWUtOSwgMSwgMCwgMCwgMF0pKTsKICAvLyBsJ29yZWlsbGUgZW50ZW5kIHBsdXMgZm9ydCBjZSBxdWkgZXN0IHBsdXMgYnJpbGxhbnQgOiBsJ2FpZ3UgcMOoc2UgZGF2YW50YWdlCiAgZVs0XSArPSAocmVmIC0gZVs0XSkgKiAwLjEyOwogIGVbNV0gKz0gKHkgLSBlWzVdKSAqIDAuMTI7CiAgY29uc3QgciA9IDEuOSAqIHJlZiAtIGVbNF07CiAgY29uc3QgeiA9IDEuOSAqIHkgLSBlWzVdOwogIGVbMF0gKz0gKHIgKiByIC0gZVswXSkgKiAwLjAwMDc7CiAgZVsxXSArPSAoeiAqIHogLSBlWzFdKSAqIDAuMDAwNzsKICBpZiAoISgrK2VbM10gJiAxNSkpIGVbMl0gKz0gKGNsYW1wKE1hdGguc3FydCgoZVswXSArIDFlLTcpIC8gKGVbMV0gKyAxZS03KSksIDAuMSwgMikgLSBlWzJdKSAqIDAuMjU7CiAgcmV0dXJuIHkgKiBlWzJdOwp9OwovLyB0eXBlIDogKG0sIGksIHEsIG8sIHNyKSDigJQgbSDDqXRhdCwgaSBlbnRyw6llcywgcSBwb3RhcmRzIGxpc3PDqXMsIG8gc29ydGllcy4gbS5jID0gbWFzcXVlIGRlcyBlbnRyw6llcyBicmFuY2jDqWVzLgpjb25zdCBNT0RVTEFSID0gewogIHZjbyhtLCBpLCBxLCBvLCBzcikgewogICAgY29uc3QgdyA9IG0ubCB8fCAobS5sID0gbmV3IFdhdmUoNCkpOwogICAgLy8gc2V1bGVzIGxlcyBmb3JtZXMgw6ljb3V0w6llcyBzb250IGNhbGN1bMOpZXMKICAgIGNvbnN0IHVzZSA9IG0ub3V0czsKICAgIGNvbnN0IGYgPSBDNCAqIHAyKG0sIDAsIGlbMF0gKyAocVswXSArIHcud2FuZGVyKHFbM10sIHNyKSkgLyAxMiArIGlbMV0gKiBxWzFdICogNCk7CiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuNDUsIGYgLyBzcik7CiAgICBjb25zdCBwdyA9IGNsYW1wKHFbMl0gKyBpWzJdICogMC40NSwgMC4wMywgMC45Nyk7CiAgICAvLyBwaGFzZSA6IGwnw6ljYXJ0IGRlbWFuZMOpIGVzdCByYXR0cmFww6kgc2FucyBqYW1haXMgcmVjdWxlciBuaSBzYXV0ZXIsIGxlcyBmcm9udHMgcmVzdGVudCBuZXRzCiAgICBsZXQgZ28gPSBkdDsKICAgIGlmIChtLmMgJiAxNikgewogICAgICBjb25zdCBkID0gY2xhbXAoaVs0XSAtIG0uZSwgLTAuOSAqIGR0LCAwLjQ1IC0gZHQpOwogICAgICBtLmUgKz0gZDsKICAgICAgZ28gKz0gZDsKICAgIH0KICAgIC8vIGZvcm1lIDogbGEgcHJlbWnDqHJlIG1vaXRpw6kgZHUgY3ljbGUgc2UgcmVzc2VycmUsIGxhIHNlY29uZGUgcyfDqXRpcmUgKGRpc3RvcnNpb24gZGUgcGhhc2UpCiAgICBjb25zdCBrbmVlID0gbS5jICYgMzIgPyBjbGFtcCgwLjUgLSBpWzVdICogMC40NSwgMC4wNSwgMC45NSkgOiAwLjU7CiAgICBjb25zdCB0dXJuID0gKDIgLyBrbmVlICsgMiAvICgxIC0ga25lZSkpICogZ287CiAgICAvLyBkZW50IGRlIHNjaWUgOiBsYSBtw6ptZSwgdW4gZGVtaS1jeWNsZSBwbHVzIGxvaW4sIHMnZW4gcmV0cmFuY2hlICh2ZXJzIGxlIGNhcnLDqSkgb3Ugcyd5IGFqb3V0ZSAodmVycyBsJ29jdGF2ZSkKICAgIGNvbnN0IHR3aW4gPSBtLmMgJiAzMiA/IGNsYW1wKGlbNV0sIC0xLCAxKSA6IDA7CiAgICBjb25zdCBzaXplID0gdHdpbiA+IDAgPyAyIC8gKDEgKyB0d2luKSA6IDI7CiAgICBsZXQgcGggPSBtLnBoICsgZ287CiAgICBpZiAocGggPj0gMSkgewogICAgICBwaCAtPSAxOwogICAgICBjb25zdCBkID0gcGggLyBnbzsKICAgICAgaWYgKG0uYiAmJiB1c2UgJiA4KSB3LnN0ZXAoMywgLTIsIE1hdGgubWluKDEsIGQgKyAoMSAtIHB3KSAvIGdvKSk7CiAgICAgIG0uYiA9IDE7CiAgICAgIGlmICh1c2UgJiAyKSB3LmJlbmQoMSwgdHVybiwgZCk7CiAgICAgIGlmICh1c2UgJiA0KSB3LnN0ZXAoMiwgLXNpemUsIGQpOwogICAgICBpZiAodXNlICYgOCkgdy5zdGVwKDMsIDIsIGQpOwogICAgfSBlbHNlIGlmICh1c2UgJiAyICYmIG0ucGggPCBrbmVlICYmIHBoID49IGtuZWUpIHcuYmVuZCgxLCAtdHVybiwgKHBoIC0ga25lZSkgLyBnbyk7CiAgICBpZiAodHdpbiAmJiB1c2UgJiA0ICYmIG0ucGggPCAwLjUgJiYgcGggPj0gMC41KSB3LnN0ZXAoMiwgc2l6ZSAqIHR3aW4sIChwaCAtIDAuNSkgLyBnbyk7CiAgICBpZiAobS5jICYgOCkgewogICAgICAvLyBzeW5jaHJvIGR1cmUgOiBsYSBwaGFzZSByZXBhcnQgw6AgbCdpbnN0YW50IGV4YWN0IGR1IGZyb250LCBlbnRyZSBkZXV4IMOpY2hhbnRpbGxvbnMKICAgICAgY29uc3QgdiA9IGlbM107CiAgICAgIGlmICh1cChtLCAwLCB2KSkgewogICAgICAgIGNvbnN0IGQgPSBjbGFtcCgodiAtIDAuNSkgLyBNYXRoLm1heCgxZS02LCB2IC0gbS5kKSwgMCwgMSk7CiAgICAgICAgY29uc3Qgd2FzID0gcGg7CiAgICAgICAgcGggPSBkICogZHQ7CiAgICAgICAgdy5zdGVwKDAsIE1hdGguc2luKFRBVSAqIHdhcnAocGgsIGtuZWUpKSAtIE1hdGguc2luKFRBVSAqIHdhcnAod2FzLCBrbmVlKSksIGQpOwogICAgICAgIHcuc3RlcCgxLCB0cmkod2FycChwaCwga25lZSkpIC0gdHJpKHdhcnAod2FzLCBrbmVlKSksIGQpOwogICAgICAgIGlmICh3YXMgPiBrbmVlKSB3LmJlbmQoMSwgdHVybiwgZCk7CiAgICAgICAgdy5zdGVwKDIsIHRlZXRoKHBoLCB0d2luLCBzaXplKSAtIHRlZXRoKHdhcywgdHdpbiwgc2l6ZSksIGQpOwogICAgICAgIGlmICghbS5iKSB3LnN0ZXAoMywgMiwgZCk7CiAgICAgICAgbS5iID0gMTsKICAgICAgfQogICAgICBtLmQgPSB2OwogICAgfQogICAgY29uc3QgaGlnaCA9IHBoIDwgcHcgPyAxIDogMDsKICAgIGlmIChoaWdoICE9PSBtLmIpIHsKICAgICAgaWYgKHVzZSAmIDgpIHcuc3RlcCgzLCBoaWdoID8gMiA6IC0yLCBoaWdoID8gMCA6IGNsYW1wKChwaCAtIHB3KSAvIGdvLCAwLCAxKSk7CiAgICAgIG0uYiA9IGhpZ2g7CiAgICB9CiAgICBtLnBoID0gcGg7CiAgICBjb25zdCB4ID0gd2FycChwaCwga25lZSk7CiAgICBvWzBdID0gdy5vdXQoMCwgdXNlICYgMSA/IE1hdGguc2luKFRBVSAqIHgpIDogMCk7CiAgICBvWzFdID0gdy5vdXQoMSwgdHJpKHgpKTsKICAgIG9bMl0gPSB3Lm91dCgyLCB0ZWV0aChwaCwgdHdpbiwgc2l6ZSkpOwogICAgb1szXSA9IHcub3V0KDMsIGhpZ2ggPyAxIDogLTEpICogKG0uYyAmIDQgPyBjbGFtcChNYXRoLnNpbihNYXRoLlBJICogY2xhbXAocVsyXSwgMC4wMywgMC45NykpIC8gTWF0aC5zaW4oTWF0aC5QSSAqIHB3KSwgMC41LCAxLjcpIDogMSk7CiAgICB3Lm5leHQoKTsKICB9LAogIHNhd3MobSwgaSwgcSwgbywgc3IpIHsKICAgIC8vIHNlcHQgZGVudHMgZGUgc2NpZSBkw6lzYWNjb3Jkw6llcywgY2hhY3VuZSBhdmVjIHNhIHBoYXNlIGV0IHNvbiBmbG90dGVtZW50CiAgICBjb25zdCB3ID0gbS5sIHx8IChtLmwgPSBuZXcgV2F2ZSgyLCA3KSk7CiAgICBjb25zdCBiYXNlID0gKEM0ICogcDIobSwgMCwgaVswXSArIChxWzBdICsgdy53YW5kZXIoMC4xNSwgc3IpKSAvIDEyKSkgLyBzcjsKICAgIGNvbnN0IGRldCA9IGNsYW1wKHFbMV0gKyBpWzFdLCAwLCAxKTsKICAgIGxldCBsID0gMDsKICAgIGxldCByID0gMDsKICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNzsgaysrKSB7CiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC40NSwgYmFzZSAqICgxICsgU1BSRUFEW2tdICogZGV0KSk7CiAgICAgIGNvbnN0IGcgPSBrID09PSAzID8gMC40MiA6IDAuNDIgKiBxWzJdOwogICAgICBjb25zdCB4ID0gayAmIDEgPyAwLjM1IDogMC42NTsKICAgICAgbGV0IHBoID0gdy5waFtrXSArIGR0OwogICAgICBpZiAocGggPj0gMSkgewogICAgICAgIHBoIC09IDE7CiAgICAgICAgdy5zdGVwKDAsIC0yICogZyAqIHgsIHBoIC8gZHQpOwogICAgICAgIHcuc3RlcCgxLCAtMiAqIGcgKiAoMSAtIHgpLCBwaCAvIGR0KTsKICAgICAgfQogICAgICB3LnBoW2tdID0gcGg7CiAgICAgIGwgKz0gKDIgKiBwaCAtIDEpICogZyAqIHg7CiAgICAgIHIgKz0gKDIgKiBwaCAtIDEpICogZyAqICgxIC0geCk7CiAgICB9CiAgICBvWzBdID0gdy5vdXQoMCwgbCk7CiAgICBvWzFdID0gdy5vdXQoMSwgcik7CiAgICB3Lm5leHQoKTsKICB9LAogIHN1YihtLCBpLCBxLCBvKSB7CiAgICAvLyBjYXJyw6lzIHVuZSBldCBkZXV4IG9jdGF2ZXMgc291cyBsJ2VudHLDqWUsIGJhc2N1bMOpcyBhdSBwYXNzYWdlIHBhciB6w6lybwogICAgY29uc3QgdyA9IG0ubCB8fCAobS5sID0gbmV3IFdhdmUoMikpOwogICAgaWYgKG0uYSA8IDAgJiYgaVswXSA+PSAwKSB7CiAgICAgIGNvbnN0IGQgPSBjbGFtcChpWzBdIC8gTWF0aC5tYXgoMWUtNiwgaVswXSAtIG0uYSksIDAsIDEpOwogICAgICBtLm4gPSAobS5uICsgMSkgJiAzOwogICAgICB3LnN0ZXAoMCwgbS5uICYgMSA/IDIgOiAtMiwgZCk7CiAgICAgIGlmICghKG0ubiAmIDEpKSB3LnN0ZXAoMSwgbS5uICYgMiA/IDIgOiAtMiwgZCk7CiAgICB9CiAgICBpZiAoaVswXSAhPT0gMCkgbS5hID0gaVswXTsKICAgIG9bMF0gPSB3Lm91dCgwLCBtLm4gJiAxID8gMSA6IC0xKTsKICAgIG9bMV0gPSB3Lm91dCgxLCBtLm4gJiAyID8gMSA6IC0xKTsKICAgIHcubmV4dCgpOwogIH0sCiAgbGZvKG0sIGksIHEsIG8sIHNyKSB7CiAgICBpZiAodXAobSwgMCwgaVsxXSkpIG0ucGggPSAwOwogICAgbS5waCArPSBNYXRoLm1pbigwLjQ1LCAocVswXSAqIHAyKG0sIDAsIGlbMF0gKiA0KSkgLyBzcik7CiAgICBpZiAobS5waCA+PSAxKSBtLnBoIC09IDE7CiAgICBzaGFwZXMobywgbS5waCwgMCwgcVsxXSk7CiAgfSwKICBub2lzZShtLCBpLCBxLCBvKSB7CiAgICBjb25zdCB3ID0gTWF0aC5yYW5kb20oKSAqIDIgLSAxOwogICAgb1swXSA9IHc7CiAgICBtLmEgPSAwLjk5NzY1ICogbS5hICsgdyAqIDAuMDk5MDQ2OwogICAgbS5iID0gMC45NjMgKiBtLmIgKyB3ICogMC4yOTY1MTY0OwogICAgbS5kID0gMC41NyAqIG0uZCArIHcgKiAxLjA1MjY5MTM7CiAgICBvWzFdID0gKG0uYSArIG0uYiArIG0uZCArIHcgKiAwLjE4NDgpICogMC4yMjsKICAgIG0uZSA9IGNsYW1wKG0uZSAqIDAuOTk4ICsgdyAqIDAuMDQsIC0xLCAxKTsKICAgIG9bMl0gPSBtLmU7CiAgfSwKICBkdXN0KG0sIGksIHEsIG8sIHNyKSB7CiAgICBpZiAoTWF0aC5yYW5kb20oKSA8IChxWzBdICogcDIobSwgMCwgaVswXSAqIDQpKSAvIHNyKSBtLm4gPSBwdWxzZShzcik7CiAgICBvWzBdID0gbS5uID4gMCA/IChtLm4tLSwgMSkgOiAwOwogIH0sCiAgZGMobSwgaSwgcSwgbykgewogICAgb1swXSA9IHFbMF07CiAgfSwKICBhZHNyKG0sIGksIHEsIG8sIHNyKSB7CiAgICBjb25zdCBnID0gaGkobSwgMCwgaVswXSk7CiAgICBpZiAoZyAmJiAhbS5hKSBtLmIgPSAxOwogICAgbS5hID0gZzsKICAgIGlmICghZykgbS5lICs9ICgwIC0gbS5lKSAqIGNvZWYobSwgMiwgcVszXSAvIDQsIHNyKTsKICAgIGVsc2UgaWYgKG0uYikgewogICAgICBtLmUgKz0gKDEuMjUgLSBtLmUpICogY29lZihtLCAwLCBxWzBdIC8gMS42LCBzcik7CiAgICAgIGlmIChtLmUgPj0gMSkgewogICAgICAgIG0uZSA9IDE7CiAgICAgICAgbS5iID0gMDsKICAgICAgfQogICAgfSBlbHNlIG0uZSArPSAocVsyXSAtIG0uZSkgKiBjb2VmKG0sIDEsIHFbMV0gLyA0LCBzcik7CiAgICBpZiAobS5lIDwgMWUtNikgbS5lID0gMDsKICAgIG9bMF0gPSBtLmU7CiAgICBvWzFdID0gMSAtIG0uZTsKICB9LAogIGFkKG0sIGksIHEsIG8sIHNyKSB7CiAgICBpZiAodXAobSwgMCwgaVswXSkpIG0uYiA9IDE7CiAgICBpZiAobS5iID09PSAxKSB7CiAgICAgIG0uZSArPSAoMS4yNSAtIG0uZSkgKiBjb2VmKG0sIDAsIHFbMF0gLyAxLjYsIHNyKTsKICAgICAgaWYgKG0uZSA+PSAxKSB7CiAgICAgICAgbS5lID0gMTsKICAgICAgICBtLmIgPSAyOwogICAgICB9CiAgICB9IGVsc2UgaWYgKG0uYiA9PT0gMikgewogICAgICBtLmUgLT0gbS5lICogY29lZihtLCAxLCBxWzFdIC8gNSwgc3IpOwogICAgICBpZiAobS5lIDwgMC4wMDQpIHsKICAgICAgICBtLmIgPSAwOwogICAgICAgIG0ubiA9IHB1bHNlKHNyKTsKICAgICAgfQogICAgfSBlbHNlIG0uZSAtPSBtLmUgKiBjb2VmKG0sIDIsIDAuMDAyLCBzcik7CiAgICBvWzBdID0gbS5lOwogICAgb1sxXSA9IG0ubiA+IDAgPyAobS5uLS0sIDEpIDogMDsKICB9LAogIHNsZXcobSwgaSwgcSwgbywgc3IpIHsKICAgIG0uZSArPSAoaVswXSAtIG0uZSkgKiAoaVswXSA+IG0uZSA/IGNvZWYobSwgMCwgcVswXSAvIDQsIHNyKSA6IGNvZWYobSwgMSwgcVsxXSAvIDQsIHNyKSk7CiAgICBvWzBdID0gbS5lOwogIH0sCiAgZm9sbChtLCBpLCBxLCBvLCBzcikgewogICAgY29uc3QgeCA9IE1hdGguYWJzKGlbMF0pOwogICAgbS5lICs9ICh4IC0gbS5lKSAqICh4ID4gbS5lID8gY29lZihtLCAwLCAwLjAwMywgc3IpIDogY29lZihtLCAxLCBxWzBdLCBzcikpOwogICAgb1swXSA9IE1hdGgubWluKDEsIG0uZSAqIDEuNSk7CiAgfSwKICB2Y2EobSwgaSwgcSwgbykgewogICAgb1swXSA9IGlbMF0gKiBxWzBdICogKG0uYyAmIDIgPyBjbGFtcChpWzFdLCAwLCAyKSA6IDEpOwogIH0sCiAgbWl4KG0sIGksIHEsIG8pIHsKICAgIC8vIHNhdHVyZSBlbiBkb3VjZXVyIHF1YW5kIG9uIGxlIHBvdXNzZSwgY29tbWUgdW4gbcOpbGFuZ2V1ciDDoCB0cmFuc2lzdG9ycwogICAgb1swXSA9IHNvZnRDbGlwKChpWzBdICogcVswXSArIGlbMV0gKiBxWzFdICsgaVsyXSAqIHFbMl0gKyBpWzNdICogcVszXSkgKiAwLjQpICogMi41OwogIH0sCiAgLy8gYWNjb3JkIMOpZ3JlbsOpIDogbGVzIG5vdGVzIGVudHJlbnQgbCd1bmUgYXByw6hzIGwnYXV0cmUgw6AgY2hhcXVlIGZyYXBwZSwgYXZlYyB1biDDqWNhcnQgamFtYWlzIHRvdXQgw6AgZmFpdCBwYXJlaWwgOwogIC8vIGxlcyBxWzZdIHByZW1pw6hyZXMgZW50csOpZXMgcGFzc2VudCB0b3V0IGRlIHN1aXRlLiBMZSB0aXJhZ2Ugc3VpdCBsZSBjb21wdGUgZGVzIGZyYXBwZXMgOiBkZXV4IG1vZHVsZXMgcmVzdGVudCBlbnNlbWJsZS4KICBzdHJ1bShtLCBpLCBxLCBvLCBzcikgewogICAgaWYgKCFtLmwpIG0ubCA9IG5ldyBGbG9hdDY0QXJyYXkoMTQpLmZpbGwoMSwgMCwgNCk7CiAgICBjb25zdCBsID0gbS5sOyAvLyAwLTMgdm9sdW1lLCA0LTcgYXR0ZW50ZSwgOC0xMSDDqWxhbiwgMTIgY29tcHRlIGRlcyBmcmFwcGVzLCAxMyB2YXV0IDEgdGFudCBxdWUgw6dhIGJvdWdlCiAgICBpZiAodXAobSwgMCwgaVs0XSkpIHsKICAgICAgY29uc3QgbHVjayA9IChrKSA9PiBNYXRoLmFicyhNYXRoLnNpbigobFsxMl0gKyAxKSAqIDEyLjk4OTggKyBrICogNzguMjMzKSAqIDQzNzU4LjU0NTMpICUgMTsKICAgICAgY29uc3QgZ2FwID0gcVs0XSAqIHNyICogKDAuNyArIDAuNiAqIGx1Y2soMSkpOwogICAgICBjb25zdCBkb3duID0gcVs1XSA+IDEuNSA/IGx1Y2soMikgPCAwLjQgOiBxWzVdID4gMC41OwogICAgICBjb25zdCBmcmVlID0gTWF0aC5yb3VuZChxWzZdKTsKICAgICAgbGV0IG4gPSAwOwogICAgICBmb3IgKGxldCBrID0gZnJlZTsgayA8IDQ7IGsrKykgaWYgKG0uYyAmICgxIDw8IGspKSBuID0gayAtIGZyZWU7CiAgICAgIGZvciAobGV0IGsgPSBmcmVlOyBrIDwgNDsgaysrKSB7CiAgICAgICAgY29uc3QgcmFuayA9IE1hdGgubWF4KDAsIGRvd24gPyBuIC0gKGsgLSBmcmVlKSA6IGsgLSBmcmVlKTsKICAgICAgICBsWzQgKyBrXSA9IE1hdGgucm91bmQocmFuayAqIGdhcCAqICgwLjkgKyAwLjIgKiBsdWNrKDMgKyBrKSkpOwogICAgICAgIGxbOCArIGtdID0gMDsKICAgICAgfQogICAgICBsWzEyXSsrOwogICAgICBsWzEzXSA9IDE7CiAgICB9CiAgICBsZXQgeCA9IDA7CiAgICBpZiAobFsxM10pIHsKICAgICAgY29uc3Qgc3RlcCA9IDEgLyAoMC4wMDE1ICogc3IpOwogICAgICBsZXQgYnVzeSA9IDA7CiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNDsgaysrKSB7CiAgICAgICAgaWYgKGxbNCArIGtdID4gMCkgewogICAgICAgICAgbFtrXSA9IE1hdGgubWF4KDAsIGxba10gLSBzdGVwKTsKICAgICAgICAgIGlmICgtLWxbNCArIGtdIDw9IDApIGxbOCArIGtdID0gMC4zNTsKICAgICAgICAgIGJ1c3kgPSAxOwogICAgICAgIH0gZWxzZSB7CiAgICAgICAgICBsW2tdID0gTWF0aC5taW4oMSwgbFtrXSArIHN0ZXApOwogICAgICAgICAgbFs4ICsga10gKj0gMSAtIDI1IC8gc3I7CiAgICAgICAgICBpZiAobFtrXSA8IDEgfHwgbFs4ICsga10gPiAwLjAwMSkgYnVzeSA9IDE7CiAgICAgICAgfQogICAgICAgIHggKz0gaVtrXSAqIHFba10gKiBsW2tdICogKDEgKyBsWzggKyBrXSk7CiAgICAgIH0KICAgICAgbFsxM10gPSBidXN5OwogICAgfSBlbHNlIHggPSBpWzBdICogcVswXSArIGlbMV0gKiBxWzFdICsgaVsyXSAqIHFbMl0gKyBpWzNdICogcVszXTsKICAgIG9bMF0gPSBzb2Z0Q2xpcCh4ICogMC40KSAqIDIuNTsKICB9LAogIC8vIGpldCBkJ8OpY2hvIDogdW5lIGZvaXMgcGFyIHBocmFzZSwgdW5lIHNldWxlIGZyYXBwZSBwYXJ0IGRhbnMgbCfDqWNobywgw6AgdW4gZW5kcm9pdCBjaG9pc2kgZGUgbGEgbWVzdXJlIDsKICAvLyBsJ2VuZHJvaXQgY2hhbmdlIMOgIGNoYXF1ZSBwaHJhc2UsIGxlIHJlc3RlIHBhc3NlIHNlYyBldCBsJ8OpY2hvIHMnw6l0ZWludCB0b3V0IHNldWwKICBqZXQobSwgaSwgcSwgbywgc3IpIHsKICAgIGlmICghbS5sKSBtLmwgPSBPYmplY3QuYXNzaWduKG5ldyBGbG9hdDY0QXJyYXkoMTIpLCB7IDM6IC0xLCA1OiAxLCA2OiAyIH0pOwogICAgY29uc3QgbCA9IG0ubDsgLy8gMCBkdXLDqWUgZGUgbWVzdXJlLCAxIHRlbXBzIGRhbnMgbGEgbWVzdXJlLCAyIG1lc3VyZSBkZSBsYSBwaHJhc2UsIDMgZW5kcm9pdCBwcsOpY8OpZGVudCwgNCBlbnZvaSwgNSBtZXN1cmUgdmlzw6llLCA2IGVuZHJvaXQgdmlzw6kgKDIgOiBhdWN1biksIDcgcmVzdGUgZCdlbnZvaSwgOCBldCA5IGZpbHRyZXMgZGUgbCfDqWNobywgMTAgYSBkw6lqw6AgY29tcHTDqQogICAgY29uc3QgYiA9IGJ1ZihtLCAxMzEwNzIpOwogICAgbFsxXSsrOwogICAgaWYgKHVwKG0sIDAsIGlbMl0pKSB7CiAgICAgIGlmIChsWzEwXSkgbFswXSA9IGxbMV07CiAgICAgIGxbMTBdID0gMTsKICAgICAgbFsxXSA9IDA7CiAgICAgIGlmICgrK2xbMl0gPj0gTWF0aC5yb3VuZChxWzNdKSkgbFsyXSA9IDA7CiAgICAgIGlmIChsWzJdID09PSAwKSB7CiAgICAgICAgY29uc3QgYXQgPSBbMC41LCAwLjc1LCAwLjM3NSwgMC44NzUsIDAuMjUsIDAuNjI1XTsKICAgICAgICBsZXQgayA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqKiAxLjUgKiA2KTsKICAgICAgICBpZiAoayA9PT0gbFszXSkgayA9IChrICsgMSkgJSA2OwogICAgICAgIGxbM10gPSBrOwogICAgICAgIGxbNl0gPSBhdFtrXTsKICAgICAgICBsWzVdID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChxWzNdKSAtIDEgLSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBNYXRoLm1pbigzLCBxWzNdKSkpOwogICAgICB9CiAgICB9CiAgICBpZiAodXAobSwgMSwgaVsxXSkpIHsKICAgICAgbFs3XSA9IDA7CiAgICAgIGlmIChsWzBdID4gMCAmJiAobFsyXSA+IGxbNV0gfHwgKGxbMl0gPT09IGxbNV0gJiYgbFsxXSA+PSAobFs2XSAtIDAuMDMpICogbFswXSkpKSB7CiAgICAgICAgbFs3XSA9IE1hdGgubWluKHFbMF0gKiAwLjksIDAuNikgKiBzcjsKICAgICAgICBsWzZdID0gMjsKICAgICAgICBsWzVdID0gOTk7CiAgICAgIH0KICAgIH0KICAgIGxbNF0gKz0gKChsWzddID4gMCA/IChsWzddLS0sIDEpIDogMCkgLSBsWzRdKSAqICgxNTAgLyBzcik7CiAgICBjb25zdCB5ID0gcmVhZEF0KGIsIG0udywgY2xhbXAocVswXSAqIHNyLCAxLCAxMzEwNzApKTsKICAgIC8vIGxhIGJvdWNsZSBzJ2Fzc29tYnJpdCBldCBzJ2FsbMOoZ2Ugw6AgY2hhcXVlIHLDqXDDqXRpdGlvbgogICAgbFs4XSArPSAoeSAtIGxbOF0pICogTWF0aC5taW4oMSwgKDYuMjgzICogcVs0XSkgLyBzcik7CiAgICBsWzldICs9IChsWzhdIC0gbFs5XSkgKiAoMTEwMCAvIHNyKTsKICAgIGNvbnN0IHcgPSBsWzhdIC0gbFs5XTsKICAgIGJbbS53XSA9IHNvZnRDbGlwKChpWzBdICogbFs0XSArIHcgKiBxWzFdKSAqIDAuNSkgKiAyOwogICAgaWYgKCsrbS53ID49IDEzMTA3MikgbS53ID0gMDsKICAgIG9bMF0gPSBpWzBdICsgdyAqIHFbMl07CiAgICBvWzFdID0gbFs0XTsKICB9LAogIHJldG91cihtLCBpLCBxLCBvLCBzcikgewogICAgLy8gdMOqdGUgZCd1bmUgYm91Y2xlIGQnZWZmZXQuIExlIHJldG91ciByZXN0ZSBzb3VzIHVuIHBsYWZvbmQgcXVpIHJldG9tYmUgZGUgNjAgZEIgZW4gcVsyXSBzIGFwcsOocyBsZSBzb24gZW50csOpIDsKICAgIC8vIHVuIHJldG91ciBxdWkgbmUgcmVzcGlyZSBwbHVzIHBlbmRhbnQgY2UgdGVtcHMgZXN0IGzDomNow6ksIHB1aXMgcmV2aWVudC4KICAgIGNvbnN0IHggPSBpWzBdICogcVswXTsKICAgIGNvbnN0IHIgPSBpWzFdICogcVsxXTsKICAgIGNvbnN0IGEgPSBNYXRoLmFicyh4KTsKICAgIGNvbnN0IGIgPSBNYXRoLmFicyhyKTsKICAgIG0uYSA9IGEgPiBtLmEgPyBtLmEgKyAoYSAtIG0uYSkgKiAwLjAyIDogbS5hICogKDEgLSA2LjkgLyAocVsyXSAqIHNyKSk7CiAgICBtLmIgKz0gKGIgLSBtLmIpICogKGIgPiBtLmIgPyBjb2VmKG0sIDAsIDAuMDAyLCBzcikgOiBjb2VmKG0sIDEsIDAuMDYsIHNyKSk7CiAgICBtLmQgKz0gKG0uYiAtIG0uZCkgKiBjb2VmKG0sIDIsIDAuNSwgc3IpOwogICAgY29uc3QgdCA9IDEgLyBzcjsKICAgIGlmIChtLmIgPCAwLjAxIHx8IG0uYiA8IG0uZCAqIDAuNikgbS5uID0gTWF0aC5tYXgoMCwgbS5uIC0gNiAqIHQpOwogICAgZWxzZSBtLm4gKz0gdDsKICAgIC8vIG0uayA6IGJvdWNsZSBsw6JjaMOpZSwganVzcXUnw6AgY2UgcXUnZWxsZSBzb2l0IHJldG9tYsOpZQogICAgaWYgKG0ubiA+IHFbMl0pIG0uayA9IDE7CiAgICBpZiAobS5rICYmIG0uYiA8IDAuMDIpIChtLmsgPSAwKSwgKG0ubiA9IDApOwogICAgY29uc3QgZyA9IE1hdGgubWluKG0uayA/IDAgOiAxLCAobS5hICogMC45KSAvIChtLmIgKyAxZS02KSk7CiAgICBtLmUgKz0gKGcgLSBtLmUpICogY29lZihtLCAzLCBtLmsgPyAwLjQgOiBnIDwgbS5lID8gMC4wMDQgOiAwLjE1LCBzcik7CiAgICBvWzBdID0gc29mdENsaXAoKHggKyByICogbS5lKSAqIDAuNCkgKiAyLjU7CiAgfSwKICBzdW0obSwgaSwgcSwgbykgewogICAgb1swXSA9IGlbMF0gKyBpWzFdICsgaVsyXTsKICB9LAogIGF0dChtLCBpLCBxLCBvKSB7CiAgICBvWzBdID0gaVswXSAqIHFbMF07CiAgfSwKICBvZnMobSwgaSwgcSwgbykgewogICAgb1swXSA9IGlbMF0gKyBxWzBdOwogIH0sCiAgaW52KG0sIGksIHEsIG8pIHsKICAgIG9bMF0gPSAtaVswXTsKICB9LAogIHJpbmcobSwgaSwgcSwgbykgewogICAgb1swXSA9IGlbMF0gKiBpWzFdOwogIH0sCiAgeGZhZGUobSwgaSwgcSwgbykgewogICAgY29uc3QgeCA9IGNsYW1wKHFbMF0gKyBpWzJdICogMC41LCAwLCAxKTsKICAgIG9bMF0gPSBpWzBdICogKDEgLSB4KSArIGlbMV0gKiB4OwogIH0sCiAgcGFuKG0sIGksIHEsIG8pIHsKICAgIGNvbnN0IHggPSBjbGFtcCgwLjUgKyAocVswXSArIGlbMV0pICogMC41LCAwLCAxKSAqIDEuNTcwNzk2MzsKICAgIG9bMF0gPSBpWzBdICogTWF0aC5jb3MoeCkgKiAxLjI7CiAgICBvWzFdID0gaVswXSAqIE1hdGguc2luKHgpICogMS4yOwogIH0sCiAgdmNmKG0sIGksIHEsIG8sIHNyKSB7CiAgICBjb25zdCB4ID0gaVsxXSAqIHFbMl0gKiA2ICsgaVsyXTsKICAgIGlmICgoIW0uY2FsbSB8fCAhKCsrbS5iZWF0ICYgMykpICYmIChtLmt4WzBdICE9PSB4IHx8IG0ua3hbMV0gIT09IHFbMF0pKSB7CiAgICAgIG0ua3hbMF0gPSB4OwogICAgICBtLmt4WzFdID0gcVswXTsKICAgICAgbS5reVswXSA9IE1hdGgudGFuKE1hdGguUEkgKiBjbGFtcCgocVswXSAqIGV4cDIoeCkpIC8gc3IsIDAuMDAwMiwgMC40NSkpOwogICAgfQogICAgY29uc3QgZyA9IG0ua3lbMF07CiAgICBjb25zdCBrID0gMiAtIDEuOTkgKiBjbGFtcChxWzFdICsgaVszXSwgMCwgMSk7CiAgICBjb25zdCBoID0gKHNvZnRDbGlwKGlbMF0gKiAwLjUpICogMiAtIChrICsgZykgKiBtLmEgLSBtLmIpIC8gKDEgKyBnICogKGcgKyBrKSk7CiAgICBjb25zdCBiID0gZyAqIGggKyBtLmE7CiAgICBtLmEgPSBzb2Z0Q2xpcCgoZyAqIGggKyBiKSAqIDAuNCkgKiAyLjU7CiAgICBjb25zdCBsID0gZyAqIGIgKyBtLmI7CiAgICBtLmIgPSBnICogYiArIGw7CiAgICBvWzBdID0gbDsKICAgIG9bMV0gPSBiOwogICAgb1syXSA9IGg7CiAgICBvWzNdID0gbCArIGg7CiAgfSwKICBwb2xlKG0sIGksIHEsIG8sIHNyKSB7CiAgICBtLmEgKz0gKGlbMF0gLSBtLmEpICogKDEgLSAxIC8gKDEgKyAoVEFVICogY2xhbXAocVswXSAqIHAyKG0sIDAsIGlbMV0gKiA0KSwgMSwgc3IgKiAwLjQ1KSkgLyBzcikpOwogICAgb1swXSA9IG0uYTsKICAgIG9bMV0gPSBpWzBdIC0gbS5hOwogIH0sCiAgY29tYihtLCBpLCBxLCBvLCBzcikgewogICAgY29uc3QgYiA9IGJ1ZihtLCA4MTkyKTsKICAgIGNvbnN0IGQgPSBjbGFtcChzciAvIChDNCAqIHAyKG0sIDAsIGlbMV0gKyBxWzBdIC8gMTIpKSAtIDAuNSwgMSwgODE5MCk7CiAgICBjb25zdCB5ID0gcmVhZEF0KGIsIG0udywgZCk7CiAgICBtLmEgKz0gKHkgLSBtLmEpICogKDEgLSBjbGFtcChxWzJdICsgaVszXSwgMCwgMSkgKiAwLjk1KTsKICAgIGNvbnN0IGcgPSBjbGFtcChxWzFdICsgaVsyXSwgLTEsIDEpOwogICAgY29uc3QgZmIgPSBnIDwgMCA/IC1NYXRoLnNxcnQoLWcpIDogTWF0aC5zcXJ0KGcpOwogICAgYlttLnddID0gY2xhbXAoaVswXSArIG0uYSAqIGZiICogMC45OTksIC00LCA0KTsKICAgIGlmICgrK20udyA+PSA4MTkyKSBtLncgPSAwOwogICAgb1swXSA9IG0uYTsKICB9LAogIGFwZihtLCBpLCBxLCBvLCBzcikgewogICAgY29uc3QgYiA9IGJ1ZihtLCA4MTkyKTsKICAgIGNvbnN0IHkgPSByZWFkQXQoYiwgbS53LCBjbGFtcChxWzBdICogMC4wMDEgKiBzciwgMSwgODE5MCkpOwogICAgY29uc3QgeCA9IGlbMF0gKyB5ICogcVsxXTsKICAgIGJbbS53XSA9IGNsYW1wKHgsIC00LCA0KTsKICAgIGlmICgrK20udyA+PSA4MTkyKSBtLncgPSAwOwogICAgb1swXSA9IHkgLSB4ICogcVsxXTsKICB9LAogIGRjYihtLCBpLCBxLCBvKSB7CiAgICBtLmIgPSBpWzBdIC0gbS5hICsgMC45OTc1ICogbS5iOwogICAgbS5hID0gaVswXTsKICAgIG9bMF0gPSBtLmI7CiAgfSwKICBmb2xkKG0sIGksIHEsIG8pIHsKICAgIGNvbnN0IHggPSBpWzBdICogKHFbMF0gKyBpWzFdICogNCkgKyBxWzFdOwogICAgY29uc3QgeSA9IHN0ZWFkeShtLCBNYXRoLnNpbigoeCArIGlbMl0pICogMS41NzA3OTYzKSk7CiAgICBvWzBdID0gbS5jICYgNCA/IGV2ZW4obSwgTWF0aC5zaW4oeCAqIDEuNTcwNzk2MyksIHkpIDogeTsKICB9LAogIHNhdChtLCBpLCBxLCBvKSB7CiAgICBjb25zdCB4ID0gaVswXSAqIHFbMF07CiAgICBvWzBdID0gbS5jICYgMiA/IGV2ZW4obSwgc29mdENsaXAoeCksIHNvZnRDbGlwKHggKiBwMihtLCAwLCBjbGFtcChpWzFdLCAtMiwgMikgKiAzKSkpIDogc29mdENsaXAoeCk7CiAgfSwKICBjbGlwKG0sIGksIHEsIG8pIHsKICAgIG9bMF0gPSBjbGFtcChpWzBdLCAtcVswXSwgcVswXSkgLyBxWzBdOwogIH0sCiAgcmVjdChtLCBpLCBxLCBvKSB7CiAgICBvWzBdID0gaVswXSA+IDAgPyBpWzBdIDogMDsKICAgIG9bMV0gPSBpWzBdIDwgMCA/IGlbMF0gOiAwOwogICAgb1syXSA9IE1hdGguYWJzKGlbMF0pOwogIH0sCiAgbWlubWF4KG0sIGksIHEsIG8pIHsKICAgIG9bMF0gPSBNYXRoLm1pbihpWzBdLCBpWzFdKTsKICAgIG9bMV0gPSBNYXRoLm1heChpWzBdLCBpWzFdKTsKICB9LAogIGRpZmYobSwgaSwgcSwgbywgc3IpIHsKICAgIG9bMF0gPSBjbGFtcCgoaVswXSAtIG0uYSkgKiBxWzBdICogc3IgKiAwLjAwMSwgLTIsIDIpOwogICAgbS5hID0gaVswXTsKICB9LAogIHNoKG0sIGksIHEsIG8pIHsKICAgIGlmICh1cChtLCAwLCBpWzFdKSkgb1swXSA9IG0uYyAmIDEgPyBpWzBdIDogTWF0aC5yYW5kb20oKSAqIDIgLSAxOwogIH0sCiAgdGgobSwgaSwgcSwgbykgewogICAgaWYgKGhpKG0sIDAsIGlbMV0pKSBvWzBdID0gaVswXTsKICB9LAogIGFzcihtLCBpLCBxLCBvKSB7CiAgICBpZiAodXAobSwgMCwgaVsxXSkpIHsKICAgICAgb1szXSA9IG9bMl07CiAgICAgIG9bMl0gPSBvWzFdOwogICAgICBvWzFdID0gb1swXTsKICAgICAgb1swXSA9IGlbMF07CiAgICB9CiAgfSwKICBxdWFudChtLCBpLCBxLCBvLCBzcikgewogICAgY29uc3Qgcm9vdCA9IE1hdGgucm91bmQocVswXSArIGlbMV0gKiAxMik7CiAgICBjb25zdCBzYyA9IE1hdGgucm91bmQocVsxXSk7CiAgICBpZiAoaVswXSAhPT0gbS5hIHx8IHJvb3QgIT09IG0uYiB8fCBzYyAhPT0gbS5kKSB7CiAgICAgIG0uYSA9IGlbMF07CiAgICAgIG0uYiA9IHJvb3Q7CiAgICAgIG0uZCA9IHNjOwogICAgICBjb25zdCBzID0gaVswXSAqIDEyOwogICAgICBjb25zdCBvY3QgPSBNYXRoLmZsb29yKHMgLyAxMik7CiAgICAgIGxldCBiZXN0ID0gMDsKICAgICAgbGV0IGJkID0gMWU5OwogICAgICBmb3IgKGxldCBrID0gLTE7IGsgPCAyOyBrKyspCiAgICAgICAgZm9yIChjb25zdCBuIG9mIFNDQUxFU1tzY10gfHwgU0NBTEVTWzBdKSB7CiAgICAgICAgICBjb25zdCB2ID0gKG9jdCArIGspICogMTIgKyBuOwogICAgICAgICAgLy8gbGEgbm90ZSBlbiBwbGFjZSBnYXJkZSB1biBsw6lnZXIgYXZhbnRhZ2UgOiBwYXMgZGUgdHJlbWJsZW1lbnQgZW50cmUgZGV1eCBkZWdyw6lzCiAgICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnMocyAtIHYpIC0gKHYgPT09IG0uZSA/IDAuMTIgOiAwKTsKICAgICAgICAgIGlmIChkaXN0IDwgYmQpIHsKICAgICAgICAgICAgYmQgPSBkaXN0OwogICAgICAgICAgICBiZXN0ID0gdjsKICAgICAgICAgIH0KICAgICAgICB9CiAgICAgIGlmIChiZXN0ICE9PSBtLmUpIHsKICAgICAgICBtLmUgPSBiZXN0OwogICAgICAgIG0ubiA9IHB1bHNlKHNyKTsKICAgICAgfQogICAgICBvWzBdID0gKGJlc3QgKyByb290KSAvIDEyOwogICAgfQogICAgb1sxXSA9IG0ubiA+IDAgPyAobS5uLS0sIDEpIDogMDsKICB9LAogIHN0YWlyKG0sIGksIHEsIG8pIHsKICAgIGNvbnN0IG4gPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHFbMF0pIC0gMSkgLyAyOwogICAgb1swXSA9IE1hdGgucm91bmQoKGlbMF0gKyAxKSAqIG4pIC8gbiAtIDE7CiAgfSwKICByYXRlKG0sIGksIHEsIG8sIHNyKSB7CiAgICBtLnBoICs9IChxWzBdICogcDIobSwgMCwgaVsxXSAqIDQpKSAvIHNyOwogICAgaWYgKG0ucGggPj0gMSkgewogICAgICBtLnBoIC09IE1hdGguZmxvb3IobS5waCk7CiAgICAgIG9bMF0gPSBpWzBdOwogICAgfQogIH0sCiAgYWRjKG0sIGksIHEsIG8pIHsKICAgIGNvbnN0IG4gPSBjbGFtcChNYXRoLnJvdW5kKChpWzBdICsgMSkgKiA3LjUpLCAwLCAxNSk7CiAgICBvWzBdID0gbiAmIDE7CiAgICBvWzFdID0gKG4gPj4gMSkgJiAxOwogICAgb1syXSA9IChuID4+IDIpICYgMTsKICAgIG9bM10gPSAobiA+PiAzKSAmIDE7CiAgfSwKICBkYWMobSwgaSwgcSwgbykgewogICAgb1swXSA9IChoaShtLCAwLCBpWzBdKSArIDIgKiBoaShtLCAxLCBpWzFdKSArIDQgKiBoaShtLCAyLCBpWzJdKSArIDggKiBoaShtLCAzLCBpWzNdKSkgLyA3LjUgLSAxOwogIH0sCiAgY29tcChtLCBpLCBxLCBvKSB7CiAgICBjb25zdCB0ID0gcVswXSArIGlbMV07CiAgICBtLmEgPSBpWzBdID4gKG0uYSA/IHQgLSBxWzFdIDogdCkgPyAxIDogMDsKICAgIG9bMF0gPSBtLmE7CiAgICBvWzFdID0gMSAtIG0uYTsKICB9LAogIGVkZ2UobSwgaSwgcSwgbywgc3IpIHsKICAgIGNvbnN0IGEgPSBtLmdbMF07CiAgICBjb25zdCBiID0gaGkobSwgMCwgaVswXSk7CiAgICBpZiAoYiAmJiAhYSkgbS5uID0gcHVsc2Uoc3IpOwogICAgaWYgKGEgJiYgIWIpIG0uayA9IHB1bHNlKHNyKTsKICAgIG9bMF0gPSBtLm4gPiAwID8gKG0ubi0tLCAxKSA6IDA7CiAgICBvWzFdID0gbS5rID4gMCA/IChtLmstLSwgMSkgOiAwOwogIH0sCiAgZmxpcChtLCBpLCBxLCBvKSB7CiAgICBpZiAodXAobSwgMiwgaVsyXSkpIG0uYSA9IDA7CiAgICBpZiAodXAobSwgMSwgaVsxXSkpIG0uYSA9IG0uYyAmIDEgPyAoaVswXSA+IDAuNSA/IDEgOiAwKSA6IDEgLSBtLmE7CiAgICBvWzBdID0gbS5hOwogICAgb1sxXSA9IDEgLSBtLmE7CiAgfSwKICBsYXRjaChtLCBpLCBxLCBvKSB7CiAgICBpZiAodXAobSwgMCwgaVswXSkpIG0uYSA9IDE7CiAgICBpZiAodXAobSwgMSwgaVsxXSkpIG0uYSA9IDA7CiAgICBvWzBdID0gbS5hOwogICAgb1sxXSA9IDEgLSBtLmE7CiAgfSwKICBzaGlmdChtLCBpLCBxLCBvKSB7CiAgICBpZiAodXAobSwgMCwgaVsxXSkpIG0uYSA9ICgobS5hIDw8IDEpIHwgKGlbMF0gPiAwLjUgPyAxIDogMCkpICYgMTU7CiAgICBvWzBdID0gbS5hICYgMTsKICAgIG9bMV0gPSAobS5hID4+IDEpICYgMTsKICAgIG9bMl0gPSAobS5hID4+IDIpICYgMTsKICAgIG9bM10gPSAobS5hID4+IDMpICYgMTsKICB9LAogIGNsb2NrKG0sIGksIHEsIG8sIHNyKSB7CiAgICBjb25zdCBMID0gbS5pby5saW5rOwogICAgaWYgKEwub24gJiYgTC5zZWVuKSB7CiAgICAgIC8vIGhvcmxvZ2UgTUlESSBzdWl2aWUgOiBtw6ptZSBwb3NpdGlvbiBxdWUgbCdhdXRyZSBtYWNoaW5lLCBhcnLDqnTDqWUgYXZlYyBlbGxlCiAgICAgIGNvbnN0IGF0ID0gTC5waCArIChtLmsgKz0gbS5ob3ApICogTC5zdGVwOwogICAgICBpZiAodXAobSwgMCwgaVswXSkpIG0uZSA9IGF0OwogICAgICBjb25zdCB4ID0gYXQgLSAobS5lID4gYXQgPyAobS5lID0gMCkgOiBtLmUpOwogICAgICBjb25zdCBoID0gTC5ydW4gJiYgeCA+PSAwOwogICAgICBtLnBoID0gaCA/IHggJSA0IDogMDsKICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA0OyBrKyspIG9ba10gPSBoICYmIChrID8gKHggKiAoMSA8PCAoayAtIDEpKSkgJSAxIDogeCAlIDQpIDwgMC41ID8gMSA6IDA7CiAgICAgIHJldHVybjsKICAgIH0KICAgIGlmICh1cChtLCAwLCBpWzBdKSkgbS5waCA9IDA7CiAgICBjb25zdCB4ID0gbS5waDsKICAgIG9bMF0gPSB4ICUgNCA8IDAuNSA/IDEgOiAwOwogICAgb1sxXSA9IHggJSAxIDwgMC41ID8gMSA6IDA7CiAgICBvWzJdID0gKHggKiAyKSAlIDEgPCAwLjUgPyAxIDogMDsKICAgIC8vIFNXSU5HIDogdW5lIGRvdWJsZSBjcm9jaGUgc3VyIGRldXggYXJyaXZlIGVuIHJldGFyZAogICAgY29uc3QgeSA9ICh4ICogNCkgJSAyOwogICAgb1szXSA9IHkgPCAwLjUgfHwgKHkgPj0gMSArIHFbMV0gJiYgeSA8IDEuNSArIHFbMV0pID8gMSA6IDA7CiAgICAvLyBDViA6IGxlIHRlbXBvIHN1aXQgbGEgdGVuc2lvbiwgdW4gdm9sdCA9IGRldXggZm9pcyBwbHVzIHZpdGUKICAgIG0ucGggKz0gKHFbMF0gLyA2MCAvIHNyKSAqIHAyKG0sIDAsIGNsYW1wKGlbMV0sIC0yLCAyKSk7CiAgICBpZiAobS5waCA+PSA0KSBtLnBoIC09IDQ7CiAgfSwKICBkaXYobSwgaSwgcSwgbykgewogICAgaWYgKHN0ZXBwZXIobSwgaVswXSwgaVsxXSwgMjQpIHx8IG0uYSA8IDApIHsKICAgICAgY29uc3QgbiA9IG0uYTsKICAgICAgbS5iID0gbiA8IDAgPyAwIDogKG4gJSAyIDwgMSA/IDEgOiAwKSB8IChuICUgMyA8IDEgPyAyIDogMCkgfCAobiAlIDQgPCAyID8gNCA6IDApIHwgKG4gJSA4IDwgNCA/IDggOiAwKTsKICAgIH0KICAgIGNvbnN0IGggPSBtLmdbMF07CiAgICBvWzBdID0gbS5iICYgMSAmJiBoID8gMSA6IDA7CiAgICBvWzFdID0gbS5iICYgMiAmJiBoID8gMSA6IDA7CiAgICBvWzJdID0gbS5iICYgNCA/IDEgOiAwOwogICAgb1szXSA9IG0uYiAmIDggPyAxIDogMDsKICB9LAogIG11bHQobSwgaSwgcSwgbykgewogICAgbS5iKys7CiAgICBpZiAodXAobSwgMCwgaVswXSkpIHsKICAgICAgbS5kID0gbS5iOwogICAgICBtLmIgPSAwOwogICAgfQogICAgb1swXSA9IG0uZCA+IDAgJiYgbS5iIDwgbS5kICYmICgobS5iICogTWF0aC5yb3VuZChxWzBdKSkgLyBtLmQpICUgMSA8IDAuNSA/IDEgOiAwOwogIH0sCiAgY291bnQobSwgaSwgcSwgbywgc3IpIHsKICAgIGNvbnN0IG4gPSBNYXRoLnJvdW5kKHFbMF0pOwogICAgaWYgKHN0ZXBwZXIobSwgaVswXSwgaVsxXSwgbikgJiYgbS5hID09PSAwKSBtLm4gPSBwdWxzZShzcik7CiAgICBvWzBdID0gTWF0aC5tYXgoMCwgbS5hKSAvIG47CiAgICBvWzFdID0gbS5uID4gMCA/IChtLm4tLSwgMSkgOiAwOwogIH0sCiAgLy8gZm9yY2UgZGUgamV1IDogdW5lIGxpZ25lIGQnaW50ZW5zaXTDqSBkZSA1IMOgIDExIG5vdGVzLCB1biBwZXUgZCdpbXByw6ljaXNpb24sIHF1ZWxxdWVzIG5vdGVzIGVmZmxldXLDqWVzIDsKICAvLyBsYSBmb3JjZSByw6hnbGUgZW5zZW1ibGUgbGUgdm9sdW1lLCBsYSB2aXRlc3NlIGQnYXR0YXF1ZSwgbGEgYnJpbGxhbmNlIGV0IGxhIGNodXRlCiAgdG91Y2gobSwgaSwgcSwgbywgc3IpIHsKICAgIGlmICghbS5sKSB7CiAgICAgIG0ubCA9IG5ldyBGbG9hdDY0QXJyYXkoOCkuZmlsbCgxKTsKICAgICAgbS5uID0gMDsKICAgICAgbS5hID0gbS5iID0gMDsKICAgIH0KICAgIGNvbnN0IGwgPSBtLmw7IC8vIDAgZm9yY2UsIDEgdm9sdW1lLCAyIHBhcyBkdSB2b2x1bWUsIDMgb3V2ZXJ0dXJlLCA0IGNodXRlIGR1IHZvbHVtZSwgNSBjaHV0ZSBkZSBsJ291dmVydHVyZSwgNiBsb25ndWV1ciBkZSBwaHJhc2UsIDcgc29tbWV0CiAgICBpZiAodXAobSwgMCwgaVsxXSkpIHsKICAgICAgaWYgKG0ubi0tIDw9IDApIHsKICAgICAgICBtLm4gPSBsWzZdID0gNCArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDcpOwogICAgICAgIGxbN10gPSBNYXRoLnJhbmRvbSgpOwogICAgICB9CiAgICAgIGNvbnN0IHggPSAxIC0gbS5uIC8gbFs2XTsKICAgICAgY29uc3QgYXJjID0geCA8IGxbN10gPyB4IC8gbFs3XSA6ICgxIC0geCkgLyAoMSAtIGxbN10gKyAxZS02KTsKICAgICAgY29uc3Qgc29mdCA9IE1hdGgucmFuZG9tKCkgPCAwLjE0ID8gMC40IDogMDsKICAgICAgY29uc3QgdiA9IGNsYW1wKDAuMyArIDAuNiAqIGFyYyArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMzUgLSBzb2Z0LCAwLjA1LCAxKTsKICAgICAgbFswXSA9IDEgLSBxWzBdICogKDEgLSB2KTsKICAgICAgbFsyXSA9IDEgLSBNYXRoLmV4cCgtMSAvIChzciAqICgwLjAwMDQgKyAwLjAwNiAqICgxIC0gbFswXSkpKSk7CiAgICAgIGxbM10gPSAxLjI1OwogICAgICBsWzRdID0gTWF0aC5leHAoKC1xWzJdICogKDAuNCArIDMuNiAqIE1hdGgucmFuZG9tKCkgKiAoMS4zIC0gbFswXSkpKSAvIHNyKTsKICAgICAgbFs1XSA9IE1hdGguZXhwKC0oMSArIDcgKiBNYXRoLnJhbmRvbSgpKSAvIHNyKTsKICAgICAgbS53ID0gMTsKICAgIH0KICAgIG0udyA9IChtLncgfHwgMSkgKiBsWzRdOwogICAgbFsxXSArPSAobFswXSAqIG0udyAtIGxbMV0pICogbFsyXTsKICAgIGxbM10gPSAwLjggKyAobFszXSAtIDAuOCkgKiBsWzVdOwogICAgbGV0IHkgPSBpWzBdOwogICAgaWYgKHFbMV0gPiAwKSB7CiAgICAgIGlmICghKCsrbS5iZWF0ICYgNykgfHwgIW0ua3lbMF0pIG0ua3lbMF0gPSAxIC0gTWF0aC5leHAoKC1UQVUgKiBjbGFtcCgyNTAgKiBleHAyKDYuMiAqICgxIC0gcVsxXSAqICgxIC0gbFswXSAqIGxbM10pKSksIDYwLCBzciAqIDAuMykpIC8gc3IpOwogICAgICBtLmEgKz0gKHkgLSBtLmEpICogbS5reVswXTsKICAgICAgbS5iICs9IChtLmEgLSBtLmIpICogbS5reVswXTsKICAgICAgeSA9IG0uYjsKICAgIH0KICAgIG9bMF0gPSB5ICogbFsxXSAqICgxICsgMC40NSAqIHFbMF0pOwogICAgb1sxXSA9IGxbMF07CiAgfSwKICBnYXRlKG0sIGksIHEsIG8sIHNyKSB7CiAgICBpZiAodXAobSwgMCwgaVswXSkpIG0ubiA9IE1hdGgubWF4KDEsIChxWzBdICogc3IpIHwgMCk7CiAgICBvWzBdID0gbS5uID4gMCA/IChtLm4tLSwgMSkgOiAwOwogIH0sCiAgdGRlbChtLCBpLCBxLCBvLCBzcikgewogICAgaWYgKHVwKG0sIDAsIGlbMF0pKSBtLmsgPSBNYXRoLm1heCgxLCAocVswXSAqIHNyKSB8IDApOwogICAgaWYgKG0uayA+IDAgJiYgLS1tLmsgPT09IDApIG0ubiA9IHB1bHNlKHNyKTsKICAgIG9bMF0gPSBtLm4gPiAwID8gKG0ubi0tLCAxKSA6IDA7CiAgfSwKICBzZXEobSwgaSwgcSwgbykgewogICAgaWYgKHN0ZXBwZXIobSwgaVswXSwgaVsxXSwgTWF0aC5yb3VuZChxWzhdKSkpIHsKICAgICAgY29uc3QgdiA9IHFbbS5hXTsKICAgICAgbS5iID0gdiA+IC0wLjUgPyAxIDogMDsKICAgICAgaWYgKG0uYikgbS5kID0gTWF0aC5yb3VuZCh2KSAvIDEyOwogICAgfQogICAgb1swXSA9IG0uZDsKICAgIG9bMV0gPSBtLmIgJiYgbS5nWzBdID8gMSA6IDA7CiAgfSwKICBldWNsaWQobSwgaSwgcSwgbykgewogICAgY29uc3QgbiA9IE1hdGgucm91bmQocVswXSk7CiAgICBpZiAoc3RlcHBlcihtLCBpWzBdLCBpWzFdLCBuKSkgewogICAgICBjb25zdCBoID0gTWF0aC5taW4obiwgTWF0aC5yb3VuZChxWzFdKSk7CiAgICAgIG0uYiA9ICgobS5hICsgTWF0aC5yb3VuZChxWzJdKSkgKiBoKSAlIG4gPCBoID8gMSA6IDA7CiAgICB9CiAgICBvWzBdID0gbS5iICYmIG0uZ1swXSA/IDEgOiAwOwogIH0sCiAgY2hvcmQobSwgaSwgcSwgbykgewogICAgY29uc3Qgcm9vdCA9IE1hdGgucm91bmQocVswXSArIGlbMV0gKiAxMik7CiAgICBjb25zdCBzYyA9IE1hdGgucm91bmQocVsxXSk7CiAgICBjb25zdCB0eSA9IE1hdGgucm91bmQocVsyXSk7CiAgICBjb25zdCBsb3cgPSBNYXRoLnJvdW5kKHFbM10pOwogICAgY29uc3Qga2V5ID0gcm9vdCArIDY0ICsgMjU2ICogKHNjICsgMzIgKiAodHkgKyAxNiAqIChsb3cgKyAyNCkpKTsKICAgIGlmIChtLmEgPT09IGlbMF0gJiYgbS5iID09PSBrZXkgJiYgbS5sKSByZXR1cm47CiAgICBtLmEgPSBpWzBdOwogICAgbS5iID0ga2V5OwogICAgY29uc3QgUyA9IFNDQUxFU1tzY10gfHwgU0NBTEVTWzBdOwogICAgY29uc3QgbiA9IFMubGVuZ3RoOwogICAgY29uc3QgYXQgPSAoaykgPT4gU1t3cmFwKGssIG4pXSArIDEyICogTWF0aC5mbG9vcihrIC8gbik7CiAgICBjb25zdCB4ID0gaVswXSAqIDEyOwogICAgbGV0IGQgPSBtLmwgPyBtLmwuZCA6IDA7CiAgICBsZXQgYmQgPSBNYXRoLmFicyhhdChkKSAtIHgpIC0gMC4yOwogICAgZm9yIChsZXQgayA9IE1hdGguZmxvb3IoeCAvIDEyKSAqIG4gLSAxOyBrIDw9IChNYXRoLmZsb29yKHggLyAxMikgKyAxKSAqIG47IGsrKykgewogICAgICBjb25zdCBlID0gTWF0aC5hYnMoYXQoaykgLSB4KTsKICAgICAgaWYgKGUgPCBiZCkgewogICAgICAgIGJkID0gZTsKICAgICAgICBkID0gazsKICAgICAgfQogICAgfQogICAgbS5sID0geyBkIH07CiAgICAvLyBjaGFxdWUgbm90ZSByZXN0ZSBkYW5zIGxhIG3Dqm1lIG9jdGF2ZSA6IGQndW4gYWNjb3JkIMOgIGwnYXV0cmUsIGxlcyB2b2l4IGJvdWdlbnQgcGV1CiAgICBjb25zdCBmb2xkID0gKHYsIGxvKSA9PiBsbyArIHdyYXAodiArIHJvb3QgLSBsbywgMTIpOwogICAgY29uc3QgdCA9IENIT1JEU1t0eV0ubWFwKChrKSA9PiBmb2xkKGF0KGQgKyBrKSwgbG93KSkuc29ydCgoYSwgYikgPT4gYSAtIGIpOwogICAgb1swXSA9IGZvbGQoYXQoZCksIC01KSAvIDEyOwogICAgZm9yIChsZXQgayA9IDA7IGsgPCAzOyBrKyspIG9bayArIDFdID0gdFtrXSAvIDEyOwogIH0sCiAgbmVhcihtLCBpLCBxLCBvLCBzcikgewogICAgY29uc3QgdHJpZyA9IG0uYyAmIDI7CiAgICBpZiAodHJpZyAmJiB1cChtLCAwLCBpWzFdKSkgewogICAgICBtLm4gPSBwdWxzZShzcik7CiAgICAgIG0uYiA9ICghKG0uYyAmIDQpIHx8IGlbMl0gPiAwLjUpICYmIE1hdGgucmFuZG9tKCkgPj0gcVswXSA/IDEgOiAwOwogICAgfQogICAgaWYgKHRyaWcgJiYgbS53ICYmIG0ubi0tIDw9IDApIHsKICAgICAgbS5uID0gMDsKICAgICAgcmV0dXJuOwogICAgfQogICAgbS53ID0gMTsKICAgIGxldCBiZXN0ID0gaVswXTsKICAgIGlmICh0cmlnID8gbS5iIDogIShtLmMgJiA0KSB8fCBpWzJdID4gMC41KSB7CiAgICAgIGxldCBiZCA9IDFlOTsKICAgICAgZm9yIChsZXQgayA9IDM7IGsgPCA3OyBrKyspIHsKICAgICAgICBpZiAoIShtLmMgJiAoMSA8PCBrKSkpIGNvbnRpbnVlOwogICAgICAgIGNvbnN0IHYgPSBpW2tdICsgTWF0aC5yb3VuZChpWzBdIC0gaVtrXSk7CiAgICAgICAgY29uc3QgZSA9IE1hdGguYWJzKHYgLSBpWzBdKSAtIChNYXRoLmFicyh2IC0gb1swXSkgPCAxZS02ID8gMC4wMSA6IDApOwogICAgICAgIGlmIChlIDwgYmQpIHsKICAgICAgICAgIGJkID0gZTsKICAgICAgICAgIGJlc3QgPSB2OwogICAgICAgIH0KICAgICAgfQogICAgfQogICAgb1swXSA9IGJlc3Q7CiAgfSwKICBmb3JtKG0sIGksIHEsIG8pIHsKICAgIGNvbnN0IG4gPSBNYXRoLnJvdW5kKHFbOF0pOwogICAgaWYgKHN0ZXBwZXIobSwgaVswXSwgaVsxXSwgbikgJiYgbS5hID09PSAwKSBtLmsrKzsKICAgIGNvbnN0IGF0ID0gTWF0aC5tYXgoMCwgbS5hKTsKICAgIGxldCBzID0gTWF0aC5yb3VuZChxW2F0XSk7CiAgICAvLyBkw6hzIGxlIGRldXhpw6htZSB0b3VyLCBjZXJ0YWluZXMgw6l0YXBlcyBnYWduZW50IG91IHBlcmRlbnQgdW5lIHZvaWUgcGFybWkgY2VsbGVzIGR1IG1vcmNlYXUKICAgIGlmIChxWzldID4gMCAmJiBtLmsgPiAxKSB7CiAgICAgIGNvbnN0IGRpY2UgPSAoeikgPT4gKCh6ID0gTWF0aC5zaW4oYXQgKiA3OC4yMzMgKyBtLmsgKiAzNy43MTkgKyBxWzEwXSAqIDEyLjk4OTggKyB6ICogNC4xNDE0KSAqIDQzNzU4LjU0NTMpLCB6IC0gTWF0aC5mbG9vcih6KSk7CiAgICAgIGlmIChkaWNlKDEpIDwgcVs5XSkgewogICAgICAgIGxldCBhbGwgPSAwOwogICAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgbjsgaysrKSBhbGwgfD0gTWF0aC5yb3VuZChxW2tdKTsKICAgICAgICBjb25zdCB3YXlzID0gWzEsIDIsIDQsIDhdLmZpbHRlcigoYikgPT4gYWxsICYgYik7CiAgICAgICAgY29uc3QgYiA9IHdheXNbKGRpY2UoMikgKiB3YXlzLmxlbmd0aCkgfCAwXTsKICAgICAgICBjb25zdCB0aGluID0gWzEsIDIsIDQsIDhdLmZpbHRlcigoaykgPT4gcyAmIGspLmxlbmd0aCA8IDM7CiAgICAgICAgcyA9IHMgJiBiID8gKHRoaW4gPyBhbGwgOiBzIF4gYikgOiBzIHwgYjsKICAgICAgfQogICAgfQogICAgZm9yIChsZXQgayA9IDA7IGsgPCA0OyBrKyspIG9ba10gPSAocyA+PiBrKSAmIDE7CiAgfSwKICB0dXJpbmcobSwgaSwgcSwgbykgewogICAgaWYgKG0uayA9PT0gMCkgbS5rID0gMSArICgoTWF0aC5yYW5kb20oKSAqIDY1NTM0KSB8IDApOwogICAgaWYgKHVwKG0sIDAsIGlbMF0pKSB7CiAgICAgIGNvbnN0IG4gPSBNYXRoLnJvdW5kKHFbMV0pOwogICAgICBsZXQgYiA9IChtLmsgPj4gKG4gLSAxKSkgJiAxOwogICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IHFbMF0pIGIgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gMSA6IDA7CiAgICAgIG0uayA9ICgobS5rIDw8IDEpIHwgYikgJiA2NTUzNSB8fCAxOwogICAgfQogICAgb1swXSA9IChtLmsgJiAyNTUpIC8gMjU1OwogICAgb1sxXSA9IG0uayAmIDEgJiYgbS5nWzBdID8gMSA6IDA7CiAgfSwKICBzZWwobSwgaSwgcSwgbykgewogICAgLy8gbGEgdGVuc2lvbiBhdmFuY2UgZCd1bmUgZW50csOpZSBwYXIgcXVhcnQgZGUgdm9sdCA7IGzDqWfDqHJlIGh5c3TDqXLDqXNpcyBjb250cmUgbGVzIGjDqXNpdGF0aW9ucwogICAgY29uc3QgbiA9IE1hdGgucm91bmQocVswXSk7CiAgICBjb25zdCB4ID0gaVswXSAqIDQgKyBNYXRoLnJvdW5kKHFbMV0pOwogICAgaWYgKE1hdGguYWJzKHggLSBtLmIgLSAwLjUpID4gMC41NSkgbS5iID0gTWF0aC5mbG9vcih4KTsKICAgIGp1bXAobSwgaSwgbywgMCwgMSArIHdyYXAobS5iLCBuKSk7CiAgfSwKICBwaWNrKG0sIGksIHEsIG8pIHsKICAgIGNvbnN0IG4gPSBNYXRoLnJvdW5kKHFbMF0pOwogICAgaWYgKHVwKG0sIDAsIGlbMF0pICYmIE1hdGgucmFuZG9tKCkgPCBxWzFdKSBtLmIgPSAobS5iICsgMSArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChuIC0gMSkpKSAlIG47CiAgICBpZiAobS5iID49IG4pIG0uYiA9IDA7CiAgICBqdW1wKG0sIGksIG8sIDAsIDEgKyBtLmIpOwogICAgb1sxXSA9IG0uYiAvIDQ7CiAgfSwKICBtdHgobSwgaSwgcSwgbykgewogICAgY29uc3QgeCA9IGlbMF0gKiAyNCArIE1hdGgucm91bmQocVswXSk7CiAgICBpZiAoTWF0aC5hYnMoeCAtIG0uYiAtIDAuNSkgPiAwLjYpIG0uYiA9IE1hdGguZmxvb3IoeCk7CiAgICBjb25zdCBwID0gT1JERVJTW3dyYXAobS5iLCAyNCldOwogICAgZm9yIChsZXQgayA9IDA7IGsgPCA0OyBrKyspIGp1bXAobSwgaSwgbywgaywgMSArIHBba10pOwogIH0sCiAgem9uZShtLCBpLCBxLCBvKSB7CiAgICBjb25zdCB4ID0gKChpWzBdIC0gcVswXSkgLyBNYXRoLm1heCgxZS0zLCBxWzFdIC0gcVswXSkpICogNDsKICAgIGlmIChNYXRoLmFicyh4IC0gbS5iIC0gMC41KSA+IDAuNTQpIG0uYiA9IGNsYW1wKE1hdGguZmxvb3IoeCksIDAsIDMpOwogICAgZm9yIChsZXQgayA9IDA7IGsgPCA0OyBrKyspIG9ba10gPSBtLmIgPT09IGsgPyAxIDogMDsKICB9LAogIGdsaWRlKG0sIGksIHEsIG8sIHNyKSB7CiAgICAvLyBjZXJ0YWluZXMgbm90ZXMgZGUgbGEgYm91Y2xlIHBhcnRlbnQgZGUgbGEgaGF1dGV1ciBwcsOpY8OpZGVudGUgZXQgZ2xpc3NlbnQgdmVycyBsYSBsZXVyIDsgbGVzIGF1dHJlcyBzYXV0ZW50CiAgICBpZiAodXAobSwgMSwgaVsyXSkpIG0uayA9IDA7CiAgICBpZiAodXAobSwgMCwgaVsxXSkpIHsKICAgICAgY29uc3QgeCA9IE1hdGguc2luKChtLmsgKyAxKSAqIDc4LjIzMyArIHFbMl0gKiAxMi45ODk4KSAqIDQzNzU4LjU0NTM7CiAgICAgIG0uYSA9IHggLSBNYXRoLmZsb29yKHgpIDwgcVswXSA/IDEgOiAwOwogICAgICBtLmsgPSAobS5rICsgMSkgJSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHFbMV0pKTsKICAgICAgaWYgKG0uYSkgbS5kID0gbS5iOwogICAgICBtLm4gPSAwOwogICAgfQogICAgaWYgKG0uYSkgbS5kICs9IChpWzBdIC0gbS5kKSAqIGNvZWYobSwgMCwgcVszXSAvIDMsIHNyKTsKICAgIGVsc2UgbS5kID0gaVswXTsKICAgIC8vIGhhdXRldXIgcmV0ZW51ZSBwb3VyIGxhIG5vdGUgZCdhcHLDqHMgOiBjZWxsZSB2aXPDqWUgMTAgbXMgYXByw6hzIGwnYXR0YXF1ZSwgYXZhbnQgcXVlIGxlIHPDqXF1ZW5jZXVyIG4nYXZhbmNlCiAgICBpZiAoKyttLm4gPT09ICgoc3IgKiAwLjAxKSB8IDApKSBtLmIgPSBpWzBdOwogICAgb1swXSA9IG0uZDsKICB9LAogIG5vdGUobSwgaSwgcSwgbywgc3IpIHsKICAgIC8vIGxhIGhhdXRldXIgYXR0ZW5kIGxhIGZyYXBwZSA7IHNpIGVsbGUgY2hhbmdlIHBlbmRhbnQgbGEgdGVudWUsIGxhIHBvcnRlIHNlIHJvdXZyZSBldCByZWxhbmNlIGwnZW52ZWxvcHBlCiAgICBjb25zdCBvbiA9IGhpKG0sIDAsIGlbMV0pOwogICAgaWYgKCFvbikgewogICAgICBtLmIgPSAwOwogICAgICBtLm4gPSAwOwogICAgICBvWzFdID0gMDsKICAgICAgcmV0dXJuOwogICAgfQogICAgaWYgKCFtLmIpIHsKICAgICAgbS5iID0gMTsKICAgICAgbS5rID0gTWF0aC5jZWlsKHNyICogMC4wMSk7CiAgICB9CiAgICBpZiAobS5uID4gMCkgewogICAgICBvWzFdID0gMDsKICAgICAgaWYgKC0tbS5uID4gMCkgcmV0dXJuOwogICAgfQogICAgY29uc3QgbW92ZWQgPSBpWzBdICE9PSBvWzBdIHx8IChtLmMgJiA0ICYmIGlbMl0gIT09IG9bMl0pIHx8IChtLmMgJiA4ICYmIGlbM10gIT09IG9bM10pOwogICAgLy8gbGVzIGRpeCBwcmVtacOocmVzIG1pbGxpc2Vjb25kZXMsIGxhIGhhdXRldXIgYSBsZSBkcm9pdCBkJ2Fycml2ZXIganVzdGUgYXByw6hzIHNhIHBvcnRlCiAgICBpZiAobS5rID4gMCkgbS5rLS07CiAgICBlbHNlIGlmIChtb3ZlZCAmJiBvWzFdKSB7CiAgICAgIG0ubiA9IE1hdGguY2VpbChzciAqIDAuMDAyKTsKICAgICAgb1sxXSA9IDA7CiAgICAgIHJldHVybjsKICAgIH0KICAgIG9bMF0gPSBpWzBdOwogICAgb1syXSA9IGlbMl07CiAgICBvWzNdID0gaVszXTsKICAgIG9bMV0gPSAxOwogIH0sCiAgdGllKG0sIGksIHEsIG8sIHNyKSB7CiAgICAvLyBsYSBwb3J0ZSBkJ3VuZSBub3RlIGxpw6llIHJlc3RlIG91dmVydGUganVzcXUnw6AgbGEgc3VpdmFudGUgOyBsZXMgbcOqbWVzIG5vdGVzIGRlIGxhIGJvdWNsZSBzb250IGxpw6llcyDDoCBjaGFxdWUgdG91cgogICAgaWYgKHVwKG0sIDEsIGlbMV0pKSBtLmsgPSAwOwogICAgaWYgKHVwKG0sIDAsIGlbMF0pKSB7CiAgICAgIGNvbnN0IHggPSBNYXRoLnNpbigobS5rICsgMSkgKiA3OC4yMzMgKyBxWzJdICogMTIuOTg5OCkgKiA0Mzc1OC41NDUzOwogICAgICBtLmEgPSB4IC0gTWF0aC5mbG9vcih4KSA8IHFbMF0gPyAxIDogMDsKICAgICAgbS5rID0gKG0uayArIDEpICUgTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChxWzFdKSk7CiAgICAgIG0ubiA9IDMgKiBzcjsKICAgIH0gZWxzZSBpZiAobS5uID4gMCkgbS5uLS07CiAgICBvWzBdID0gbS5nWzBdIHx8IChtLmEgJiYgbS5uID4gMCkgPyAxIDogMDsKICB9LAogIGJlcm4obSwgaSwgcSwgbykgewogICAgaWYgKHVwKG0sIDAsIGlbMF0pKSBtLmEgPSBNYXRoLnJhbmRvbSgpIDwgY2xhbXAocVswXSArIGlbMV0sIDAsIDEpID8gMSA6IDA7CiAgICBvWzBdID0gbS5nWzBdICYmIG0uYSA/IDEgOiAwOwogICAgb1sxXSA9IG0uZ1swXSAmJiAhbS5hID8gMSA6IDA7CiAgfSwKICBsb2dpYyhtLCBpLCBxLCBvKSB7CiAgICBjb25zdCBhID0gaGkobSwgMCwgaVswXSk7CiAgICBjb25zdCBiID0gaGkobSwgMSwgaVsxXSk7CiAgICBvWzBdID0gYSAmIGI7CiAgICBvWzFdID0gYSB8IGI7CiAgICBvWzJdID0gYSBeIGI7CiAgfSwKICBub3QobSwgaSwgcSwgbykgewogICAgb1swXSA9IDEgLSBoaShtLCAwLCBpWzBdKTsKICB9LAogIHN3KG0sIGksIHEsIG8pIHsKICAgIG9bMF0gPSBoaShtLCAwLCBpWzJdKSA/IGlbMV0gOiBpWzBdOwogIH0sCiAgcm91dGUobSwgaSwgcSwgbykgewogICAgY29uc3QgaCA9IGhpKG0sIDAsIGlbMV0pOwogICAgb1swXSA9IGggPyAwIDogaVswXTsKICAgIG9bMV0gPSBoID8gaVswXSA6IDA7CiAgfSwKICBzc2VxKG0sIGksIHEsIG8pIHsKICAgIHN0ZXBwZXIobSwgaVswXSwgaVsxXSwgTWF0aC5yb3VuZChxWzBdKSk7CiAgICBvWzBdID0gaVsyICsgTWF0aC5tYXgoMCwgbS5hKV07CiAgfSwKICBvY3QobSwgaSwgcSwgbykgewogICAgb1swXSA9IGlbMF0gKyBNYXRoLnJvdW5kKHFbMF0pICsgTWF0aC5yb3VuZChxWzFdKSAvIDEyOwogIH0sCiAgZGVsYXkobSwgaSwgcSwgbywgc3IpIHsKICAgIGNvbnN0IGIgPSBidWYobSwgMTMxMDcyKTsKICAgIGNvbnN0IHQgPSBjbGFtcChxWzBdICogcDIobSwgMCwgaVsxXSkgKiBzciwgMSwgMTMxMDcwKTsKICAgIG0uZCA9IG0uZCA9PT0gMCA/IHQgOiBtLmQgKyAodCAtIG0uZCkgKiAwLjAwMDY7CiAgICBjb25zdCB5ID0gcmVhZEF0KGIsIG0udywgbS5kKTsKICAgIGJbbS53XSA9IHNvZnRDbGlwKChpWzBdICsgeSAqIHFbMV0pICogMC41KSAqIDI7CiAgICBpZiAoKyttLncgPj0gMTMxMDcyKSBtLncgPSAwOwogICAgb1swXSA9IHk7CiAgICBvWzFdID0gaVswXSAqICgxIC0gcVsyXSkgKyB5ICogcVsyXTsKICB9LAogIHBpbmcobSwgaSwgcSwgbywgc3IpIHsKICAgIGlmICghbS5sKSBtLmwgPSBbbmV3IEZsb2F0MzJBcnJheSgxMzEwNzIpLCBuZXcgRmxvYXQzMkFycmF5KDEzMTA3MildOwogICAgY29uc3QgdCA9IGNsYW1wKHFbMF0gKiBzciwgMSwgMTMxMDcwKTsKICAgIG0uZCA9IG0uZCA9PT0gMCA/IHQgOiBtLmQgKyAodCAtIG0uZCkgKiAwLjAwMDY7CiAgICBjb25zdCBhID0gcmVhZEF0KG0ubFswXSwgbS53LCBtLmQpOwogICAgY29uc3QgYiA9IHJlYWRBdChtLmxbMV0sIG0udywgbS5kKTsKICAgIG0ubFswXVttLnddID0gY2xhbXAoaVswXSArIGIgKiBxWzFdLCAtNCwgNCk7CiAgICBtLmxbMV1bbS53XSA9IGE7CiAgICBpZiAoKyttLncgPj0gMTMxMDcyKSBtLncgPSAwOwogICAgb1swXSA9IGlbMF0gKiAoMSAtIHFbMl0pICsgYSAqIHFbMl07CiAgICBvWzFdID0gaVswXSAqICgxIC0gcVsyXSkgKyBiICogcVsyXTsKICB9LAogIHRhcHMobSwgaSwgcSwgbywgc3IpIHsKICAgIGNvbnN0IGIgPSBidWYobSwgMTMxMDcyKTsKICAgIGJbbS53XSA9IGlbMF07CiAgICBjb25zdCB0ID0gY2xhbXAocVswXSAqIHNyLCA0LCAxMzEwNzApOwogICAgbS5kID0gbS5kID09PSAwID8gdCA6IG0uZCArICh0IC0gbS5kKSAqIDAuMDAwNjsKICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNDsgaysrKSBvW2tdID0gcmVhZEF0KGIsIG0udywgKG0uZCAqIChrICsgMSkpIC8gNCk7CiAgICBpZiAoKyttLncgPj0gMTMxMDcyKSBtLncgPSAwOwogIH0sCiAgZmxhbmcobSwgaSwgcSwgbywgc3IpIHsKICAgIGNvbnN0IGIgPSBidWYobSwgNDA5Nik7CiAgICBtLnBoICs9IHFbMF0gLyBzcjsKICAgIGlmIChtLnBoID49IDEpIG0ucGggLT0gMTsKICAgIGNvbnN0IHkgPSByZWFkQXQoYiwgbS53LCAoMC4wMDA4ICsgMC4wMDQgKiBxWzFdICogKDEgKyBNYXRoLnNpbihUQVUgKiBtLnBoKSkpICogc3IpOwogICAgYlttLnddID0gY2xhbXAoaVswXSArIHkgKiBxWzJdICogMC45NSwgLTQsIDQpOwogICAgaWYgKCsrbS53ID49IDQwOTYpIG0udyA9IDA7CiAgICBvWzBdID0gKGlbMF0gKyB5KSAqIDAuNjU7CiAgfSwKICBzbXAobSwgaSwgcSwgbywgc3IpIHsKICAgIC8vIHNhbnMgY8OiYmxlIHN1ciBUUklHLCBsZSBwYXNzYWdlIHRvdXJuZSBlbiBib3VjbGUKICAgIGNvbnN0IHQgPSBtLmlvLmJhbmsuZ2V0KHFbMF0gKiAxMDAwICsgcVsxXSk7CiAgICBpZiAoIXQpIHJldHVybiAob1swXSA9IG9bMV0gPSAwKTsKICAgIGNvbnN0IGIgPSB0LmRhdGE7CiAgICBjb25zdCBuID0gYi5sZW5ndGg7CiAgICBjb25zdCBsZW4gPSBjbGFtcChxWzNdICogc3IsIDY0LCBuKTsKICAgIGNvbnN0IGxvb3AgPSAhKG0uYyAmIDEpOwogICAgaWYgKHVwKG0sIDAsIGlbMF0pIHx8IChsb29wICYmIChtLnBoID49IGxlbiB8fCAhbS5iKSkpIHsKICAgICAgLy8gYm91Y2xlIGRlIG1vaW5zIGRlIDUwIG1zIDogdW4gb3NjaWxsYXRldXIsIGp1c3RlIChsZSByZXN0ZSBkZSBwaGFzZSBlc3QgZ2FyZMOpKSBldCDDoCBuaXZlYXUgw6lnYWwKICAgICAgY29uc3Qgb3NjID0gbG9vcCAmJiBsZW4gPCBzciAqIDAuMDU7CiAgICAgIGNvbnN0IGF0ID0gY2xhbXAocVsyXSArIGlbMl0sIDAsIDEpICogbjsKICAgICAgbGV0IGsgPSAwOwogICAgICB3aGlsZSAoayArIDEgPCB0LmN1dHMubGVuZ3RoICYmIE1hdGguYWJzKHQuY3V0c1trICsgMV0gLSBhdCkgPD0gTWF0aC5hYnModC5jdXRzW2tdIC0gYXQpKSBrKys7CiAgICAgIGNvbnN0IHdhcyA9IG0uazsKICAgICAgLy8gNzAgbXMgYXByw6hzIGwnYXR0YXF1ZSA6IGxhIHZveWVsbGUgcGx1dMO0dCBxdWUgbGEgY29uc29ubmUKICAgICAgbS5rID0gTWF0aC5taW4oKHQuY3V0c1trXSB8fCAwKSArIChvc2MgPyAoc3IgKiAwLjA3KSB8IDAgOiAwKSwgTWF0aC5tYXgoMCwgbiAtIGxlbikpOwogICAgICBpZiAoIW9zYykgbS5hID0gMTsKICAgICAgZWxzZSBpZiAoIW0uYiB8fCB3YXMgIT09IG0uaykgewogICAgICAgIGxldCB0b3AgPSAwLjAyOwogICAgICAgIGZvciAobGV0IGogPSBtLmsgfCAwOyBqIDwgbS5rICsgbGVuICYmIGogPCBuOyBqKyspIHRvcCA9IE1hdGgubWF4KHRvcCwgTWF0aC5hYnMoYltqXSkpOwogICAgICAgIG0uYSA9IDAuNiAvIHRvcDsKICAgICAgfQogICAgICBtLnBoID0gb3NjICYmIG0ucGggPj0gbGVuID8gKG0ucGggLSBsZW4pICUgbGVuIDogMDsKICAgICAgbS5iID0gMTsKICAgICAgLy8gbGEgZmluIGR1IGNvdXAgcHLDqWPDqWRlbnQgcyfDqXRlaW50IGVuIDMgbXMKICAgICAgbS5kID0gbS5lOwogICAgfQogICAgbGV0IHkgPSAwOwogICAgY29uc3QgdiA9IChxWzRdICsgaVszXSkgKiBwMihtLCAwLCBpWzFdKTsKICAgIGlmIChtLmIgJiYgbS5waCA8IGxlbikgewogICAgICBjb25zdCB4ID0gbS5rICsgKHYgPCAwID8gbGVuIC0gMSAtIG0ucGggOiBtLnBoKTsKICAgICAgY29uc3QgaiA9IHggfCAwOwogICAgICBjb25zdCBmID0gTWF0aC5taW4oc3IgKiAwLjAwMywgbGVuICogMC4yNSk7CiAgICAgIGlmIChqID49IDAgJiYgaiArIDEgPCBuKSB5ID0gKGJbal0gKyAoYltqICsgMV0gLSBiW2pdKSAqICh4IC0gaikpICogTWF0aC5taW4oMSwgbS5waCAvIGYsIChsZW4gLSBtLnBoKSAvIGYpICogbS5hOwogICAgICBtLnBoICs9IE1hdGguYWJzKHYpOwogICAgfQogICAgbS5kICo9IDEgLSAzMzAgLyBzcjsKICAgIG0uZSA9ICh5ICsgbS5kKSAqIDE7CiAgICBvWzBdID0gbS5lICogcVs1XTsKICAgIG9bMV0gPSAobS5rICsgTWF0aC5taW4obS5waCwgbGVuKSkgLyBuOwogIH0sCiAgY2xvdWQobSwgaSwgcSwgbywgc3IpIHsKICAgIGNvbnN0IHQgPSBtLmlvLmJhbmsuZ2V0KHFbMF0gKiAxMDAwICsgcVsxXSk7CiAgICBvWzBdID0gb1sxXSA9IDA7CiAgICBpZiAoIXQpIHJldHVybjsKICAgIGNvbnN0IGIgPSB0LmRhdGE7CiAgICBjb25zdCBuID0gYi5sZW5ndGg7CiAgICAvLyBodWl0IGdyYWlucyBhdSBwbHVzIDogcGxhY2UsIGF2YW5jw6llLCBwYXMsIGR1csOpZSwgY8O0dMOpCiAgICBjb25zdCBnID0gbS5sIHx8IChtLmwgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiA4IH0sICgpID0+ICh7IGF0OiAwLCBwaDogMSwgc3RlcDogMSwgZHQ6IDAsIHNpZGU6IDAuNSB9KSkpOwogICAgY29uc3QgcmF0ZSA9IGNsYW1wKHFbNF0gKiBwMihtLCAwLCBpWzJdICogMyksIDAuMiwgMjAwKTsKICAgIGNvbnN0IHNpemUgPSBjbGFtcChxWzNdLCAwLjAwNSwgMSk7CiAgICBpZiAoLS1tLm4gPD0gMCkgewogICAgICBtLm4gPSAoc3IgLyByYXRlKSAqICgwLjYgKyBNYXRoLnJhbmRvbSgpICogMC44KTsKICAgICAgY29uc3QgZiA9IGdbbS5rXTsKICAgICAgaWYgKGYucGggPj0gMSkgewogICAgICAgIGYuc3RlcCA9IGV4cDIoaVsxXSArIHFbNl0gLyAxMik7CiAgICAgICAgZi5kdCA9IDEgLyAoc2l6ZSAqICgwLjcgKyBNYXRoLnJhbmRvbSgpICogMC42KSAqIHNyKTsKICAgICAgICBmLmF0ID0gd3JhcChjbGFtcChxWzJdICsgaVswXSwgMCwgMSkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBxWzVdLCAxKSAqIE1hdGgubWF4KDEsIG4gLSAoZi5zdGVwIC8gZi5kdCkgLSAyKTsKICAgICAgICBmLnBoID0gMDsKICAgICAgICBmLnNpZGUgPSAwLjE1ICsgTWF0aC5yYW5kb20oKSAqIDAuNzsKICAgICAgfQogICAgICBtLmsgPSAobS5rICsgMSkgJiA3OwogICAgfQogICAgY29uc3QgbG91ZCA9IDIuNiAvIE1hdGguc3FydChNYXRoLm1heCgxLCBNYXRoLm1pbig4LCByYXRlICogc2l6ZSkpKTsKICAgIGZvciAobGV0IGsgPSAwOyBrIDwgODsgaysrKSB7CiAgICAgIGNvbnN0IGYgPSBnW2tdOwogICAgICBpZiAoZi5waCA+PSAxKSBjb250aW51ZTsKICAgICAgY29uc3QgaiA9IGYuYXQgfCAwOwogICAgICBpZiAoaiA+PSAwICYmIGogKyAxIDwgbikgewogICAgICAgIGNvbnN0IHcgPSA0ICogZi5waCAqICgxIC0gZi5waCk7CiAgICAgICAgY29uc3QgeSA9IChiW2pdICsgKGJbaiArIDFdIC0gYltqXSkgKiAoZi5hdCAtIGopKSAqIHcgKiB3ICogbG91ZDsKICAgICAgICBvWzBdICs9IHkgKiAoMSAtIGYuc2lkZSk7CiAgICAgICAgb1sxXSArPSB5ICogZi5zaWRlOwogICAgICB9CiAgICAgIGYuYXQgKz0gZi5zdGVwOwogICAgICBmLnBoICs9IGYuZHQ7CiAgICB9CiAgfSwKICBzY3JhdChtLCBpLCBxLCBvLCBzcikgewogICAgLy8gbGEgdGVuc2lvbiB0aWVudCBsZSBkaXNxdWUgOiBsZSBzb24gYXZhbmNlIGV0IHJlY3VsZSBhdmVjIGVsbGUsIGV0IHNlIHRhaXQgcXVhbmQgZWxsZSBzJ2FycsOqdGUKICAgIGNvbnN0IHQgPSBtLmlvLmJhbmsuZ2V0KHFbMF0gKiAxMDAwICsgcVsxXSk7CiAgICBpZiAoIXQpIHJldHVybiAob1swXSA9IDApOwogICAgY29uc3QgYiA9IHQuZGF0YTsKICAgIGNvbnN0IGsgPSBjb2VmKG0sIDAsIHFbNF0sIHNyKTsKICAgIG0uYSArPSAoaVswXSAqIHFbM10gKiBzciAtIG0uYSkgKiBrOwogICAgY29uc3Qgd2FzID0gbS5kOwogICAgbS5kICs9IChtLmEgLSBtLmQpICogazsKICAgIGNvbnN0IG4gPSBiLmxlbmd0aDsKICAgIGNvbnN0IHYgPSBNYXRoLmFicyhtLmQgLSB3YXMpOwogICAgY29uc3QgeCA9IHFbMl0gKiBuICsgbS5kOwogICAgY29uc3Qgb3BlbiA9IG0uYyAmIDIgPyBoaShtLCAxLCBpWzFdKSA6IDE7CiAgICBtLmUgKz0gKG9wZW4gKiBNYXRoLm1pbigxLCB2ICogNSkgLSBtLmUpICogY29lZihtLCAxLCAwLjAwMiwgc3IpOwogICAgLy8gYXUgYm91dCBkdSBzb24sIGxlIGRpc3F1ZSBnbGlzc2UgZGFucyBsZSBzaWxlbmNlIGF1IGxpZXUgZGUgc2F1dGVyIMOgIGwnYXV0cmUgYm91dAogICAgb1swXSA9IGdyYWluKG0sIGIsIHgsIHYpICogbS5lICogY2xhbXAoTWF0aC5taW4oeCwgbiAtIHgpIC8gMjQwLCAwLCAxKTsKICB9LAogIHBsYXRpbihtLCBpLCBxLCBvLCBzcikgewogICAgLy8gbGUgc29uIHF1aSBlbnRyZSBzZSBncmF2ZSBlbiBjb250aW51IDsgTUFJTiBoYXV0ZSwgbGEgbWFpbiB0aWVudCBsZSBkaXNxdWUgZXQgTU9WRSBsZSBmYWl0IGF2YW5jZXIgZXQgcmVjdWxlcgogICAgY29uc3QgTiA9IDI2MjE0NDsKICAgIGNvbnN0IGIgPSBidWYobSwgTik7CiAgICBjb25zdCBoZWxkID0gaGkobSwgMCwgaVsyXSk7CiAgICBjb25zdCB3aWRlID0gY2xhbXAocVswXSwgMC4wMiwgMikgKiBzcjsKICAgIGlmIChoZWxkICYmICFtLmIpIHsKICAgICAgLy8gZMOpcGFydCBzdXIgbGUgcGFzc2FnZSBsZSBwbHVzIGZvcnQgZGVzIGRldXggZGVybmnDqHJlcyBzZWNvbmRlcyA6IGxhIG1haW4gcHJlbmQgdW5lIGZyYXBwZSwgcGFzIHVuIHNpbGVuY2UKICAgICAgY29uc3Qgc3BhbiA9IE1hdGgubWluKG0uaywgMiAqIHNyKSB8IDA7CiAgICAgIGxldCB0b3AgPSAtMTsKICAgICAgbS5uID0gbS53OwogICAgICBmb3IgKGxldCBrID0gNjQ7IGsgPCBzcGFuOyBrICs9IDY0KSB7CiAgICAgICAgY29uc3QgYXQgPSB3cmFwKG0udyAtIGssIE4pIHwgMDsKICAgICAgICBjb25zdCB2ID0gTWF0aC5hYnMoYlthdF0pICsgTWF0aC5hYnMoYlsoYXQgKyAyMSkgJSBOXSk7CiAgICAgICAgaWYgKHYgPiB0b3AgJiYgayA+IHdpZGUgKiAwLjUpIHsKICAgICAgICAgIHRvcCA9IHY7CiAgICAgICAgICBtLm4gPSBhdDsKICAgICAgICB9CiAgICAgIH0KICAgICAgbS5kID0gbS5hID0gaVsxXSAqIHdpZGUgKiAwLjU7CiAgICB9CiAgICBtLmIgPSBoZWxkOwogICAgaWYgKCFoZWxkKSB7CiAgICAgIGJbbS53XSA9IGlbMF07CiAgICAgIGlmICgrK20udyA+PSBOKSBtLncgPSAwOwogICAgICBpZiAobS5rIDwgTikgbS5rKys7CiAgICB9CiAgICBjb25zdCBjID0gY29lZihtLCAwLCBxWzFdLCBzcik7CiAgICBtLmEgKz0gKGlbMV0gKiB3aWRlICogMC41IC0gbS5hKSAqIGM7CiAgICBjb25zdCB3YXMgPSBtLmQ7CiAgICBtLmQgKz0gKG0uYSAtIG0uZCkgKiBjOwogICAgY29uc3Qgb3BlbiA9IGhlbGQgJiYgKG0uYyAmIDggPyBoaShtLCAxLCBpWzNdKSA6IHRydWUpID8gMSA6IDA7CiAgICBtLmUgKz0gKG9wZW4gKiBNYXRoLm1pbigxLCBNYXRoLmFicyhtLmQgLSB3YXMpICogNCkgLSBtLmUpICogY29lZihtLCAxLCAwLjAwMiwgc3IpOwogICAgaWYgKG0uZSA8IDFlLTUpIHJldHVybiB2b2lkIChvWzBdID0gMCk7CiAgICAvLyBqYW1haXMgcGFyLWRlc3N1cyBsYSB0w6p0ZSBkJ8OpY3JpdHVyZSA6IGxlIHBsdXMgYW5jaWVuIGV0IGxlIHBsdXMgcsOpY2VudCBzJ3kgdG91Y2hlbnQKICAgIGNvbnN0IGJhY2sgPSB3cmFwKG0udyAtIG0ubiwgTik7CiAgICBvWzBdID0gZ3JhaW4obSwgYiwgd3JhcChtLm4gKyBtLmQsIE4pLCBNYXRoLmFicyhtLmQgLSB3YXMpKSAqIG0uZSAqIGNsYW1wKE1hdGgubWluKGJhY2sgLSBtLmQsIG0uayAtIGJhY2sgKyBtLmQpIC8gMjQwLCAwLCAxKTsKICB9LAogIGdyYW5vKG0sIGksIHEsIG8sIHNyKSB7CiAgICAvLyBsZSBzb24gcXVpIGVudHJlIHMnw6ljcml0IHN1ciBjaW5xIHNlY29uZGVzIGRlIGJhbmRlIDsganVzcXUnw6AgdmluZ3QgZ3JhaW5zIGxlIHJlbGlzZW50LiBHRUwgYXJyw6p0ZSBsJ8OpY3JpdHVyZQogICAgY29uc3QgTiA9IDI2MjE0NDsKICAgIGNvbnN0IGIgPSBidWYobSwgTik7CiAgICBjb25zdCBnID0gbS5sIHx8IChtLmwgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiAyMCB9LCAoKSA9PiAoeyBhdDogMCwgcGg6IDEsIHN0ZXA6IDEsIGR0OiAwLCBzaWRlOiAwLjUsIGdhaW46IDAgfSkpKTsKICAgIGNvbnN0IHIgPSBtLmMgJiAyID8gaVsxXSA6IGlbMF07CiAgICBjb25zdCBoZWxkID0gaGkobSwgMCwgaVs1XSk7CiAgICBpZiAoIWhlbGQpIHsKICAgICAgYlttLnddID0gc29mdENsaXAoKChpWzBdICsgcikgKiAwLjUgKyBtLmEgKiBxWzhdKSAqIDAuNykgLyAwLjc7CiAgICAgIGlmICgrK20udyA+PSBOKSBtLncgPSAwOwogICAgICBpZiAobS5rIDwgTikgbS5rKys7CiAgICB9CiAgICBjb25zdCBzaXplID0gY2xhbXAocVsxXSwgMC4wMDUsIDIpOwogICAgbGV0IHN0YXJ0ID0gZmFsc2U7CiAgICBpZiAobS5jICYgNjQpIHN0YXJ0ID0gdXAobSwgMSwgaVs2XSk7CiAgICBlbHNlIGlmICgtLW0ubiA8PSAwKSB7CiAgICAgIG0ubiA9IChzciAvIGNsYW1wKHFbMl0gKiBwMihtLCAwLCBpWzRdICogMyksIDAuMiwgMjAwKSkgKiAoMC43ICsgTWF0aC5yYW5kb20oKSAqIDAuNik7CiAgICAgIHN0YXJ0ID0gdHJ1ZTsKICAgIH0KICAgIGlmIChzdGFydCkgewogICAgICBjb25zdCBmID0gZy5maW5kKCh4KSA9PiB4LnBoID49IDEpOwogICAgICBpZiAoZikgewogICAgICAgIGNvbnN0IGp1bXAgPSBNYXRoLnJhbmRvbSgpIDwgcVs2XSA/IFsxMiwgNywgLTEyLCAtNV1bKE1hdGgucmFuZG9tKCkgKiA0KSB8IDBdIDogMDsKICAgICAgICBjb25zdCBiYWNrID0gTWF0aC5yYW5kb20oKSA8IHFbN107CiAgICAgICAgY29uc3Qgc3RlcCA9IGV4cDIoaVszXSArIChxWzVdICsganVtcCkgLyAxMik7CiAgICAgICAgY29uc3QgbGVuID0gTWF0aC5taW4oc2l6ZSAqICgwLjggKyBNYXRoLnJhbmRvbSgpICogMC40KSAqIHNyLCAxMDAwMDAgLyBzdGVwKTsKICAgICAgICAvLyByZWN1bCBzb3VzIGxhIHTDqnRlIGQnw6ljcml0dXJlIDogYXNzZXogcG91ciBxdSd1biBncmFpbiByYXBpZGUgbmUgbGEgcmF0dHJhcGUgcGFzLCBqYW1haXMgcGx1cyBxdWUgY2UgcXVpIGVzdCDDqWNyaXQKICAgICAgICBjb25zdCBsZWFzdCA9IGJhY2sgPyAyIDogTWF0aC5tYXgoMiwgbGVuICogKHN0ZXAgLSAxKSArIDIpOwogICAgICAgIGNvbnN0IG1vc3QgPSBNYXRoLm1heChsZWFzdCwgbS5rIC0gKGJhY2sgPyBsZW4gKiAoc3RlcCArIDEpIDogbGVuKSAtIDQpOwogICAgICAgIGNvbnN0IHggPSBjbGFtcChxWzBdICsgaVsyXSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHFbNF0sIDAsIDEpOwogICAgICAgIGYuYXQgPSB3cmFwKG0udyAtIGxlYXN0IC0geCAqIChtb3N0IC0gbGVhc3QpLCBOKTsKICAgICAgICBmLnN0ZXAgPSBiYWNrID8gLXN0ZXAgOiBzdGVwOwogICAgICAgIGYuZHQgPSAxIC8gbGVuOwogICAgICAgIGYucGggPSAwOwogICAgICAgIGYuc2lkZSA9IDAuNSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHFbMTBdOwogICAgICAgIGYuZ2FpbiA9IG0uYyAmIDY0ID8gMS4xIDogMS42IC8gTWF0aC5zcXJ0KE1hdGgubWF4KDEsIE1hdGgubWluKDIwLCBxWzJdICogc2l6ZSkpKTsKICAgICAgfQogICAgfQogICAgY29uc3QgYyA9IGNsYW1wKHFbM10sIDAuMDEsIDAuOTkpOwogICAgbGV0IHlsID0gMDsKICAgIGxldCB5ciA9IDA7CiAgICBmb3IgKGxldCBrID0gMDsgayA8IDIwOyBrKyspIHsKICAgICAgY29uc3QgZiA9IGdba107CiAgICAgIGlmIChmLnBoID49IDEpIGNvbnRpbnVlOwogICAgICBjb25zdCB3ID0gZi5waCA8IGMgPyBmLnBoIC8gYyA6ICgxIC0gZi5waCkgLyAoMSAtIGMpOwogICAgICBjb25zdCBqID0gZi5hdCB8IDA7CiAgICAgIGNvbnN0IHkgPSAoYltqXSArIChiW2ogKyAxIDwgTiA/IGogKyAxIDogMF0gLSBiW2pdKSAqIChmLmF0IC0gaikpICogdyAqIHcgKiAoMyAtIDIgKiB3KSAqIGYuZ2FpbjsKICAgICAgeWwgKz0geSAqICgxIC0gZi5zaWRlKTsKICAgICAgeXIgKz0geSAqIGYuc2lkZTsKICAgICAgZi5hdCArPSBmLnN0ZXA7CiAgICAgIGlmIChmLmF0ID49IE4pIGYuYXQgLT0gTjsKICAgICAgZWxzZSBpZiAoZi5hdCA8IDApIGYuYXQgKz0gTjsKICAgICAgZi5waCArPSBmLmR0OwogICAgfQogICAgLy8gbGUgcmV0b3VyIHBlcmQgc29uIGdyYXZlIGV0IHVuIHBldSBkJ2FpZ3Ugw6AgY2hhcXVlIHRvdXIgOiBpbCBzJ3VzZSBhdSBsaWV1IGRlIGdvbmZsZXIKICAgIG0uZCArPSAoeWwgKyB5ciAtIG0uZCkgKiAwLjM1OwogICAgbS5lICs9IChtLmQgLSBtLmUpICogMC4wMTI7CiAgICBtLmEgPSBtLmQgLSBtLmU7CiAgICBvWzBdID0gaVswXSArICh5bCAqIDEuNiAtIGlbMF0pICogcVs5XTsKICAgIG9bMV0gPSByICsgKHlyICogMS42IC0gcikgKiBxWzldOwogIH0sCiAgZnJlZXplKG0sIGksIHEsIG8sIHNyKSB7CiAgICAvLyBwb3J0ZSBoYXV0ZSA6IGxhIGRlcm5pw6hyZSB0cmFuY2hlIHRvdXJuZSBlbiBib3VjbGUsIGJvcmRzIGFkb3VjaXMKICAgIGNvbnN0IGIgPSBidWYobSwgMTMxMDcyKTsKICAgIGNvbnN0IGggPSBoaShtLCAwLCBpWzFdKTsKICAgIGNvbnN0IG4gPSBjbGFtcCgocVswXSAqIHNyKSB8IDAsIDY0LCAxMDAwMDApOwogICAgaWYgKGggJiYgIW0uYikgewogICAgICBtLm4gPSAwOwogICAgICBtLmsgPSBtLnc7CiAgICB9CiAgICBtLmIgPSBoOwogICAgaWYgKCFoKSB7CiAgICAgIGJbbS53XSA9IGlbMF07CiAgICAgIGlmICgrK20udyA+PSAxMzEwNzIpIG0udyA9IDA7CiAgICB9CiAgICBtLmUgKz0gKGggLSBtLmUpICogMC4wMTsKICAgIGxldCB5ID0gMDsKICAgIGlmIChtLmUgPiAxZS00KSB7CiAgICAgIGNvbnN0IHggPSBNYXRoLm1pbig0ODAsIG4gPj4gMik7CiAgICAgIGNvbnN0IGogPSBtLm4gJSBuOwogICAgICB5ID0gcmVhZEF0KGIsIG0uaywgbiAtIGogKyAxKSAqIE1hdGgubWluKDEsIGogLyB4LCAobiAtIGopIC8geCk7CiAgICAgIG0ubisrOwogICAgfQogICAgb1swXSA9IGlbMF0gKiAoMSAtIG0uZSkgKyB5ICogbS5lOwogIH0sCiAgdmVyYihtLCBpLCBxLCBvLCBzcikgewogICAgaWYgKCFtLmwpIG0ubCA9IFsxNjg3LCAxOTMxLCAyMDUzLCAyMjUxLCAzMTA5LCAzNTQ3LCAzOTExLCA0MjE5XS5tYXAoKG4pID0+ICh7IGI6IG5ldyBGbG9hdDMyQXJyYXkoc3IgPCA0MDAwMCA/IE1hdGgucm91bmQoKG4gKiBzcikgLyA0ODAwMCkgOiBuKSwgdzogMCwgYTogMCB9KSk7CiAgICBjb25zdCBnID0gMC43ICsgMC4yODUgKiBxWzBdOwogICAgY29uc3QgZHAgPSAxIC0gcVsxXSAqIDAuODU7CiAgICBjb25zdCBsID0gbS5sOwogICAgbGV0IHMgPSAwOwogICAgZm9yIChsZXQgayA9IDA7IGsgPCA4OyBrKyspIHMgKz0gbFtrXS5iW2xba10ud107CiAgICBzICo9IDAuMjU7CiAgICBsZXQgTCA9IDA7CiAgICBsZXQgUiA9IDA7CiAgICBmb3IgKGxldCBrID0gMDsgayA8IDg7IGsrKykgewogICAgICBjb25zdCBjID0gbFtrXTsKICAgICAgY29uc3QgeSA9IGMuYltjLnddOwogICAgICBpZiAoayAmIDEpIFIgKz0gayAmIDIgPyAteSA6IHk7CiAgICAgIGVsc2UgTCArPSBrICYgMiA/IC15IDogeTsKICAgICAgYy5hICs9ICh5IC0gcyAtIGMuYSkgKiBkcDsKICAgICAgYy5iW2Mud10gPSBpWzBdICogMC41ICsgYy5hICogZzsKICAgICAgaWYgKCsrYy53ID49IGMuYi5sZW5ndGgpIGMudyA9IDA7CiAgICB9CiAgICBvWzBdID0gaVswXSAqICgxIC0gcVsyXSkgKyBMICogMC41ICogcVsyXTsKICAgIG9bMV0gPSBpWzBdICogKDEgLSBxWzJdKSArIFIgKiAwLjUgKiBxWzJdOwogIH0sCiAgb3AobSwgaSwgcSwgbywgc3IpIHsKICAgIG0ucGggKz0gTWF0aC5taW4oMC40NSwgKEM0ICogTWF0aC5yb3VuZChxWzBdICogMikgKiAwLjUgKiBwMihtLCAwLCBpWzBdKSkgLyBzcik7CiAgICBpZiAobS5waCA+PSAxKSBtLnBoIC09IDE7CiAgICBtLmEgPSAobS5hICsgb1swXSkgKiAwLjU7CiAgICBvWzBdID0gTWF0aC5zaW4oVEFVICogKG0ucGggKyBpWzFdICogTWF0aC5tYXgoMCwgcVsxXSArIGlbMl0gKiAyKSArIG0uYSAqIGNsYW1wKHFbMl0gKyBpWzNdLCAwLCAxKSAqIDAuMjUpKTsKICB9LAogIGhhcm0obSwgaSwgcSwgbywgc3IpIHsKICAgIGNvbnN0IGYgPSBDNCAqIHAyKG0sIDAsIGlbMF0pOwogICAgbS5waCArPSBNYXRoLm1pbigwLjQ1LCBmIC8gc3IpOwogICAgaWYgKG0ucGggPj0gMSkgbS5waCAtPSAxOwogICAgLy8gc2luKG54KSBkZSBwcm9jaGUgZW4gcHJvY2hlIDogZGV1eCBmb25jdGlvbnMgdHJpZ29ub23DqXRyaXF1ZXMgYXUgbGlldSBkZSBodWl0CiAgICBjb25zdCB4ID0gVEFVICogbS5waDsKICAgIGNvbnN0IGMgPSAyICogTWF0aC5jb3MoeCk7CiAgICBsZXQgYSA9IDA7CiAgICBsZXQgYiA9IE1hdGguc2luKHgpOwogICAgbGV0IHMgPSAwOwogICAgbGV0IHQgPSAwLjU7CiAgICBmb3IgKGxldCBrID0gMDsgayA8IDg7IGsrKykgewogICAgICB0ICs9IHFba107CiAgICAgIGlmIChmICogKGsgKyAxKSA8IHNyICogMC40NSkgcyArPSBxW2tdICogYjsKICAgICAgY29uc3QgbiA9IGMgKiBiIC0gYTsKICAgICAgYSA9IGI7CiAgICAgIGIgPSBuOwogICAgfQogICAgb1swXSA9IChzIC8gdCkgKiAxLjQ7CiAgfSwKICBjaGFvcyhtLCBpLCBxLCBvLCBzcikgewogICAgaWYgKCFtLmwpIG0ubCA9IFswLjEsIDAsIDIwXTsKICAgIGNvbnN0IGwgPSBtLmw7CiAgICBjb25zdCBoID0gTWF0aC5taW4oMC4wMTIsIChxWzBdICogcDIobSwgMCwgaVswXSAqIDQpKSAvIHNyKTsKICAgIGNvbnN0IHggPSBsWzBdICsgaCAqIDEwICogKGxbMV0gLSBsWzBdKTsKICAgIGNvbnN0IHkgPSBsWzFdICsgaCAqIChsWzBdICogKDI4IC0gbFsyXSkgLSBsWzFdKTsKICAgIGxbMl0gPSBjbGFtcChsWzJdICsgaCAqIChsWzBdICogbFsxXSAtIDIuNjY3ICogbFsyXSksIDAsIDYwKTsKICAgIGxbMF0gPSBjbGFtcCh4LCAtMzAsIDMwKTsKICAgIGxbMV0gPSBjbGFtcCh5LCAtNDAsIDQwKTsKICAgIG9bMF0gPSBsWzBdIC8gMjA7CiAgICBvWzFdID0gbFsxXSAvIDI3OwogICAgb1syXSA9IGxbMl0gLyAyNSAtIDE7CiAgfSwKICBxdWFkKG0sIGksIHEsIG8sIHNyKSB7CiAgICBpZiAodXAobSwgMCwgaVsxXSkpIG0ucGggPSAwOwogICAgbS5waCArPSBNYXRoLm1pbigwLjQ1LCAocVswXSAqIHAyKG0sIDAsIGlbMF0gKiA0KSkgLyBzcik7CiAgICBpZiAobS5waCA+PSAxKSBtLnBoIC09IDE7CiAgICBvWzBdID0gTWF0aC5zaW4oVEFVICogbS5waCk7CiAgICBvWzFdID0gTWF0aC5jb3MoVEFVICogbS5waCk7CiAgICBvWzJdID0gLW9bMF07CiAgICBvWzNdID0gLW9bMV07CiAgfSwKICBzbGZvKG0sIGksIHEsIG8pIHsKICAgIC8vIHBoYXNlIGNhbMOpZSBzdXIgbCdob3Jsb2dlIHJlw6d1ZSA6IHFbMF0gdG9wcyBwYXIgY3ljbGUKICAgIG0uYisrOwogICAgaWYgKHVwKG0sIDEsIGlbMV0pKSBtLmEgPSAtMTsKICAgIGlmICh1cChtLCAwLCBpWzBdKSkgewogICAgICBpZiAobS5uKSBtLmQgPSBtLmI7CiAgICAgIG0ubiA9IDE7CiAgICAgIG0uYiA9IDA7CiAgICAgIG0uYSsrOwogICAgfQogICAgY29uc3QgbiA9IE1hdGgucm91bmQocVswXSk7CiAgICBjb25zdCB4ID0gKG0uYSA8IDAgPyAwIDogbS5hICUgbikgKyAobS5kID4gMCA/IE1hdGgubWluKDAuOTk5OSwgbS5iIC8gbS5kKSA6IDApOwogICAgc2hhcGVzKG8sIHggLyBuLCAwLCAwLjUpOwogIH0sCiAgcm5kKG0sIGksIHEsIG8sIHNyKSB7CiAgICBtLnBoICs9IE1hdGgubWluKDAuNDUsIChxWzBdICogcDIobSwgMCwgaVswXSAqIDQpKSAvIHNyKTsKICAgIGlmIChtLnBoID49IDEpIHsKICAgICAgbS5waCAtPSAxOwogICAgICBtLmEgPSBtLmI7CiAgICAgIG0uYiA9IE1hdGgucmFuZG9tKCkgKiAyIC0gMTsKICAgIH0KICAgIG9bMF0gPSBtLmEgKyAobS5iIC0gbS5hKSAqIG0ucGggKiBtLnBoICogKDMgLSAyICogbS5waCk7CiAgICBvWzFdID0gbS5iOwogIH0sCiAgYXIobSwgaSwgcSwgbywgc3IpIHsKICAgIGNvbnN0IGcgPSBoaShtLCAwLCBpWzBdKTsKICAgIG0uZSArPSAoZyAtIG0uZSkgKiAoZyA/IGNvZWYobSwgMCwgcVswXSAvIDQsIHNyKSA6IGNvZWYobSwgMSwgcVsxXSAvIDQsIHNyKSk7CiAgICBpZiAobS5lIDwgMWUtNikgbS5lID0gMDsKICAgIG9bMF0gPSBtLmU7CiAgfSwKICBhaGQobSwgaSwgcSwgbywgc3IpIHsKICAgIGlmICh1cChtLCAwLCBpWzBdKSkgewogICAgICBtLmIgPSAxOwogICAgICBtLm4gPSAwOwogICAgfQogICAgaWYgKG0uYiA9PT0gMSkgewogICAgICBtLmUgKz0gMSAvIChxWzBdICogc3IpOwogICAgICBpZiAobS5lID49IDEpIHsKICAgICAgICBtLmUgPSAxOwogICAgICAgIG0uYiA9IDI7CiAgICAgIH0KICAgIH0gZWxzZSBpZiAobS5iID09PSAyKSB7CiAgICAgIGlmICgrK20ubiA+IHFbMV0gKiBzcikgbS5iID0gMzsKICAgIH0gZWxzZSBpZiAobS5iID09PSAzKSB7CiAgICAgIG0uZSAtPSBtLmUgKiBjb2VmKG0sIDAsIHFbMl0gLyA1LCBzcik7CiAgICAgIGlmIChtLmUgPCAxZS01KSBtLmUgPSBtLmIgPSAwOwogICAgfQogICAgb1swXSA9IG0uZTsKICB9LAogIGZ1bmMobSwgaSwgcSwgbywgc3IpIHsKICAgIGlmICh1cChtLCAwLCBpWzBdKSB8fCAocVsyXSA+IDAuNSAmJiBtLmIgPT09IDApKSBtLmIgPSAxOwogICAgY29uc3QgayA9IHAyKG0sIDAsIC1pWzFdICogMyk7CiAgICBpZiAobS5iID09PSAxKSB7CiAgICAgIG0uZSArPSAxIC8gKE1hdGgubWF4KDAuMDAwNSwgcVswXSAqIGspICogc3IpOwogICAgICBpZiAobS5lID49IDEpIHsKICAgICAgICBtLmUgPSAxOwogICAgICAgIG0uYiA9IDI7CiAgICAgIH0KICAgIH0gZWxzZSBpZiAobS5iID09PSAyKSB7CiAgICAgIG0uZSAtPSAxIC8gKE1hdGgubWF4KDAuMDAwNSwgcVsxXSAqIGspICogc3IpOwogICAgICBpZiAobS5lIDw9IDApIHsKICAgICAgICBtLmUgPSAwOwogICAgICAgIG0uYiA9IDA7CiAgICAgICAgbS5uID0gcHVsc2Uoc3IpOwogICAgICB9CiAgICB9CiAgICAvLyBjb3VyYmUgOiAwIGxpZ25lIGRyb2l0ZSwgMSBleHBvbmVudGllbGxlCiAgICBvWzBdID0gbS5lICogKDEgLSBxWzNdICsgcVszXSAqIG0uZSAqIG0uZSk7CiAgICBvWzFdID0gbS5uID4gMCA/IChtLm4tLSwgMSkgOiAwOwogIH0sCiAgdmNhZShtLCBpLCBxLCBvKSB7CiAgICBjb25zdCBjID0gY2xhbXAocVswXSArIGlbMV0sIDAsIDEpOwogICAgb1swXSA9IGMgPCAwLjAwMSA/IDAgOiBpWzBdICogcDIobSwgMCwgKGMgLSAxKSAqIDgpICogTWF0aC5taW4oMSwgYyAqIDIwKTsKICB9LAogIHR1YmUobSwgaSwgcSwgbykgewogICAgY29uc3QgeCA9IGlbMF0gKiBxWzBdICogKG0uYyAmIDIgPyBjbGFtcChpWzFdLCAwLCAyKSA6IDEpICsgY2xhbXAocVsxXSArIGlbMl0sIC0xLCAxKSAqIDAuNjsKICAgIG9bMF0gPSBzb2Z0Q2xpcCh4KSAtIHNvZnRDbGlwKGNsYW1wKHFbMV0gKyBpWzJdLCAtMSwgMSkgKiAwLjYpOwogIH0sCiAgbHBnKG0sIGksIHEsIG8sIHNyKSB7CiAgICBjb25zdCBjID0gY2xhbXAoaVsxXSArIHFbMF0sIDAsIDEpOwogICAgbS5lICs9IChjIC0gbS5lKSAqIChjID4gbS5lID8gY29lZihtLCAwLCAwLjAwMiwgc3IpIDogY29lZihtLCAxLCBxWzFdICogKDEuMiAtIG0uZSksIHNyKSk7CiAgICBjb25zdCBnID0gY2xhbXAoKFRBVSAqICgyMCArIDEyMDAwICogbS5lICogbS5lKSkgLyBzciwgMCwgMC45KTsKICAgIG0uYSArPSAoaVswXSAtIG0uYSkgKiBnOwogICAgbS5iICs9IChtLmEgLSBtLmIpICogZzsKICAgIG9bMF0gPSBtLmIgKiBNYXRoLm1pbigxLCBtLmUgKiAxLjQpOwogIH0sCiAgbGV2KG0sIGksIHEsIG8sIHNyKSB7CiAgICBjb25zdCB4ID0gTWF0aC5hYnMobS5jICYgMiA/IGlbMV0gOiBpWzBdKTsKICAgIG0uZSArPSAoeCAtIG0uZSkgKiAoeCA+IG0uZSA/IGNvZWYobSwgMCwgMC4wMDQsIHNyKSA6IGNvZWYobSwgMSwgcVsxXSwgc3IpKTsKICAgIGNvbnN0IHQgPSBxWzBdOwogICAgaWYgKCEoKyttLmJlYXQgJiAzKSkgbS5kID0gbS5lID4gdCA/IE1hdGgucG93KHQgLyBtLmUsIDAuODUpIDogMTsKICAgIG9bMF0gPSBpWzBdICogbS5kICogcVsyXTsKICB9LAogIGxhZGRlcihtLCBpLCBxLCBvLCBzcikgewogICAgaWYgKCFtLmwpIHsKICAgICAgbS5sID0gbmV3IEZsb2F0NjRBcnJheSg0KTsKICAgICAgbS5iZWF0ID0gMzsKICAgIH0KICAgIGlmICghbS5jYWxtIHx8ICEoKyttLmJlYXQgJiAzKSkgbS5reVsxXSA9IDEgLSBleHAyKCgxLjQ0MjY5NTA0MDg4ODk2MzQgKiAoLVRBVSAqIGNsYW1wKHFbMF0gKiBwMihtLCAwLCBpWzFdICogcVsyXSAqIDYgKyBpWzJdKSwgMTAsIHNyICogMC4zKSkpIC8gc3IpOwogICAgY29uc3QgZyA9IG0ua3lbMV07CiAgICBjb25zdCBsID0gbS5sOwogICAgY29uc3QgcmVzID0gY2xhbXAocVsxXSArIGlbM10sIDAsIDEpOwogICAgbGV0IHggPSBzb2Z0Q2xpcChpWzBdICogKDEgKyByZXMpIC0gcmVzICogNC4zICogbFszXSk7CiAgICBmb3IgKGxldCBrID0gMDsgayA8IDQ7IGsrKykgewogICAgICBsW2tdICs9ICh4IC0gbFtrXSkgKiBnOwogICAgICB4ID0gbFtrXTsKICAgIH0KICAgIGlmIChtLmMgJiA4KSB7CiAgICAgIC8vIHLDqXNvbmFuY2UgY29tbWFuZMOpZSA6IGxlIGdyYXZlIHF1J2VsbGUgY3JldXNlIGVzdCByZW5kdQogICAgICBjb25zdCBmID0gKCgxICsgcVsxXSkgKiAoMSArIDQuMyAqIHJlcykpIC8gKCgxICsgNC4zICogcVsxXSkgKiAoMSArIHJlcykpOwogICAgICBvWzBdID0gbFszXSAqIDEuNSAqIGY7CiAgICAgIG9bMV0gPSBsWzJdICogMS40ICogZjsKICAgICAgb1syXSA9IGxbMV0gKiAxLjIgKiBmOwogICAgICBvWzNdID0gKGxbMV0gLSBsWzNdKSAqIDI7CiAgICAgIHJldHVybjsKICAgIH0KICAgIG9bMF0gPSBsWzNdICogMS41OwogICAgb1sxXSA9IGxbMl0gKiAxLjQ7CiAgICBvWzJdID0gbFsxXSAqIDEuMjsKICAgIG9bM10gPSAobFsxXSAtIGxbM10pICogMjsKICB9LAogIGFjaWQobSwgaSwgcSwgbywgc3IpIHsKICAgIGNvbnN0IGcgPSAxIC0gZXhwMigxLjQ0MjY5NTA0MDg4ODk2MzQgKiAoLVRBVSAqIGNsYW1wKHFbMF0gKiBwMihtLCAwLCBpWzFdICogcVsyXSAqIDYpLCAxMCwgc3IgKiAwLjI1KSkgLyBzcik7CiAgICBpZiAoIW0ubCkgbS5sID0gbmV3IEZsb2F0NjRBcnJheSg0KTsKICAgIGNvbnN0IGwgPSBtLmw7CiAgICAvLyByw6lzb25hbmNlIHByaXNlIGFwcsOocyB1biBwYXNzZS1oYXV0IDogbGEgYmFzc2UgcmVzdGUsIGxlIHNvbW1ldCBjcmllCiAgICBtLmEgKz0gKGxbMl0gLSBtLmEpICogMC4wMTI7CiAgICBsZXQgeCA9IHNvZnRDbGlwKGlbMF0gKiAxLjUgLSBxWzFdICogNy40ICogKGxbMl0gLSBtLmEpKTsKICAgIGZvciAobGV0IGsgPSAwOyBrIDwgMzsgaysrKSB7CiAgICAgIGxba10gKz0gKHggLSBsW2tdKSAqIGc7CiAgICAgIHggPSBzb2Z0Q2xpcChsW2tdKTsKICAgIH0KICAgIG9bMF0gPSBzb2Z0Q2xpcChsWzJdICogMi4yKTsKICB9LAogIHNhbGxlbihtLCBpLCBxLCBvLCBzcikgewogICAgY29uc3QgZyA9IDEgLSBleHAyKDEuNDQyNjk1MDQwODg4OTYzNCAqICgtVEFVICogY2xhbXAocVswXSAqIHAyKG0sIDAsIGlbMV0gKiBxWzJdICogNiksIDEwLCBzciAqIDAuMjUpKSAvIHNyKTsKICAgIGNvbnN0IGYgPSBjbGFtcCgobS5iIC0gbS5kKSAqIHFbMV0gKiAyLjYsIC0wLjgsIDAuOCk7CiAgICBtLmQgKz0gKG0uYiAtIG0uZCkgKiBnOwogICAgbS5hICs9IChpWzBdICsgZiAtIG0uYSkgKiBnOwogICAgbS5iICs9IChtLmEgLSBtLmIpICogZzsKICAgIG9bMF0gPSBtLmIgKiAxLjM7CiAgICBvWzFdID0gaVswXSArIGYgLSBtLmE7CiAgfSwKICB2b3dlbChtLCBpLCBxLCBvLCBzcikgewogICAgaWYgKCFtLmwpIG0ubCA9IG5ldyBGbG9hdDY0QXJyYXkoOSk7CiAgICBjb25zdCB4ID0gY2xhbXAocVswXSArIGlbMV0gKiAyLCAwLCAzLjk5OSk7CiAgICBjb25zdCB2ID0geCB8IDA7CiAgICBjb25zdCB0ID0geCAtIHY7CiAgICBsZXQgcyA9IDA7CiAgICBmb3IgKGxldCBrID0gMDsgayA8IDM7IGsrKykgewogICAgICBjb25zdCBmID0gVk9XRUxTW3ZdW2tdICsgKFZPV0VMU1t2ICsgMV1ba10gLSBWT1dFTFNbdl1ba10pICogdDsKICAgICAgY29uc3QgZyA9IChNYXRoLlBJICogZikgLyBzcjsKICAgICAgY29uc3QgciA9IDAuMDkgLSBrICogMC4wMTU7CiAgICAgIGNvbnN0IGggPSAoaVswXSAtIChyICsgZykgKiBtLmxba10gLSBtLmxbayArIDNdKSAvICgxICsgZyAqIChnICsgcikpOwogICAgICBjb25zdCBiID0gZyAqIGggKyBtLmxba107CiAgICAgIG0ubFtrXSA9IGcgKiBoICsgYjsKICAgICAgY29uc3QgbCA9IGcgKiBiICsgbS5sW2sgKyAzXTsKICAgICAgbS5sW2sgKyAzXSA9IGcgKiBiICsgbDsKICAgICAgcyArPSBiICogciAqICgzIC0gayk7CiAgICB9CiAgICBvWzBdID0gczsKICB9LAogIGJhbmRzKG0sIGksIHEsIG8sIHNyKSB7CiAgICBsZXQgeCA9IGlbMF07CiAgICBsZXQgcyA9IDA7CiAgICBpZiAoIW0ubCkgbS5sID0gbmV3IEZsb2F0NjRBcnJheSg2KTsKICAgIGZvciAobGV0IGsgPSAwOyBrIDwgMzsgaysrKSB7CiAgICAgIGNvbnN0IGcgPSAxIC0gZXhwMigxLjQ0MjY5NTA0MDg4ODk2MzQgKiAoLVRBVSAqIEJBTkRTW2tdKSAvIHNyKTsKICAgICAgbS5sW2tdICs9ICh4IC0gbS5sW2tdKSAqIGc7CiAgICAgIG0ubFtrICsgM10gKz0gKG0ubFtrXSAtIG0ubFtrICsgM10pICogZzsKICAgICAgcyArPSBtLmxbayArIDNdICogcVtrXTsKICAgICAgeCAtPSBtLmxbayArIDNdOwogICAgfQogICAgb1swXSA9IHMgKyB4ICogcVszXTsKICB9LAogIC8vIGxlIG3DqWxhbmdlIGVzdCBtZXN1csOpIHN1ciBwbHVzaWV1cnMgc2Vjb25kZXMgOiBsYSBjb3JyZWN0aW9uIGdsaXNzZSwgbmUgcG9tcGUgcGFzLCBldCBnYXJkZSBsZSBtw6ptZSB2b2x1bWUKICBlcXVhbChtLCBpLCBxLCBvLCBzcikgewogICAgaWYgKCFtLmwpIHsKICAgICAgbS5sID0gewogICAgICAgIGxvdzogbmV3IEZsb2F0NjRBcnJheSgyMCksCiAgICAgICAgY3V0OiBGbG9hdDY0QXJyYXkuZnJvbShCQUxBTkNFLCAoZikgPT4gMSAtIE1hdGguZXhwKCgtVEFVICogZikgLyBzcikpLAogICAgICAgIGdhaW46IG5ldyBGbG9hdDY0QXJyYXkoNikuZmlsbCgxKSwKICAgICAgICBhaW06IG5ldyBGbG9hdDY0QXJyYXkoNikuZmlsbCgxKSwKICAgICAgICAvLyDDqW5lcmdpZXMgZHUgbW9tZW50IHB1aXMgbW95ZW5uZXMgOiBzaXggYmFuZGVzLCBsZSBzb24gZW50csOpLCBsZSBzb24gY29ycmlnw6kKICAgICAgICBub3c6IG5ldyBGbG9hdDY0QXJyYXkoOCksCiAgICAgICAgbWVhbjogbmV3IEZsb2F0NjRBcnJheSg4KSwKICAgICAgICBsZXZlbDogMSwKICAgICAgICBjb3VudDogMCwKICAgICAgICBhZ2U6IDAsCiAgICAgIH07CiAgICB9CiAgICBjb25zdCBlID0gbS5sOwogICAgY29uc3QgeyBsb3csIGN1dCwgZ2FpbiwgYWltLCBub3csIG1lYW4gfSA9IGU7CiAgICBjb25zdCB0d28gPSBtLmMgJiAyID8gMiA6IDE7CiAgICBmb3IgKGxldCBjID0gMDsgYyA8IHR3bzsgYysrKSB7CiAgICAgIGxldCB4ID0gaVtjXTsKICAgICAgbGV0IHMgPSAwOwogICAgICBmb3IgKGxldCBiID0gMDsgYiA8IDU7IGIrKykgewogICAgICAgIGNvbnN0IGogPSBjICogMTAgKyBiOwogICAgICAgIGxvd1tqXSArPSAoeCAtIGxvd1tqXSkgKiBjdXRbYl07CiAgICAgICAgbG93W2ogKyA1XSArPSAobG93W2pdIC0gbG93W2ogKyA1XSkgKiBjdXRbYl07CiAgICAgICAgY29uc3QgeSA9IGxvd1tqICsgNV07CiAgICAgICAgcyArPSB5ICogZ2FpbltiXTsKICAgICAgICBub3dbYl0gKz0geSAqIHk7CiAgICAgICAgeCAtPSB5OwogICAgICB9CiAgICAgIHMgKz0geCAqIGdhaW5bNV07CiAgICAgIG5vd1s1XSArPSB4ICogeDsKICAgICAgbm93WzZdICs9IGlbY10gKiBpW2NdOwogICAgICBub3dbN10gKz0gcyAqIHM7CiAgICAgIG9bY10gPSBzICogZS5sZXZlbDsKICAgIH0KICAgIGlmICh0d28gPT09IDEpIG9bMV0gPSBvWzBdOwogICAgaWYgKCsrZS5jb3VudCA8IDEwMjQpIHJldHVybjsKICAgIC8vIHVuZSBmb2lzIHRvdXMgbGVzIDEwMjQgcGFzIDogbWVzdXJlLCBwdWlzIHZpc8OpZSA7IGxlcyBnYWlucyB5IHZvbnQgZW4gdW5lIHNlY29uZGUgZW52aXJvbgogICAgZS5jb3VudCA9IDA7CiAgICBjb25zdCBzdGVwID0gMSAtIE1hdGguZXhwKC0xMDI0IC8gc3IpOwogICAgLy8gcHJlc3F1ZSB1biBzaWxlbmNlIDogcmllbiDDoCBhcHByZW5kcmUsIGxhIGNvcnJlY3Rpb24gcmVzdGUgb8O5IGVsbGUgZXN0CiAgICBpZiAobm93WzZdID4gMTAyNCAqIHR3byAqIDFlLTYpIHsKICAgICAgY29uc3QgciA9IE1hdGgubWF4KDEgLyArK2UuYWdlLCAxMDI0IC8gKHFbMV0gKiBzcikpOwogICAgICBmb3IgKGxldCBiID0gMDsgYiA8IDg7IGIrKykgbWVhbltiXSArPSAobm93W2JdIC0gbWVhbltiXSkgKiByOwogICAgICBjb25zdCBhbGwgPSBtZWFuWzBdICsgbWVhblsxXSArIG1lYW5bMl0gKyBtZWFuWzNdICsgbWVhbls0XSArIG1lYW5bNV07CiAgICAgIC8vIGxlIGdyYXZlIHNlIGJhaXNzZSBhdXRhbnQgcXUnaWwgZmF1dCwgbWFpcyBuZSBzZSByZW1vbnRlIHF1J8OgIHBlaW5lCiAgICAgIGZvciAobGV0IGIgPSAwOyBiIDwgNjsgYisrKSBhaW1bYl0gPSBNYXRoLnBvdygxMCwgY2xhbXAoKEJBTEFOQ0VfREJbYl0gLSAxMCAqIE1hdGgubG9nMTAobWVhbltiXSAvIGFsbCArIDFlLTkpKSAqIHFbMF0sIC1xWzJdLCBiIDwgMiA/IHFbMl0gLyA0IDogcVsyXSkgLyAyMCk7CiAgICAgIGUubGV2ZWwgKz0gKE1hdGguc3FydChtZWFuWzZdIC8gbWVhbls3XSkgLSBlLmxldmVsKSAqIHN0ZXA7CiAgICB9CiAgICBmb3IgKGxldCBiID0gMDsgYiA8IDY7IGIrKykgZ2FpbltiXSArPSAoYWltW2JdIC0gZ2FpbltiXSkgKiBzdGVwOwogICAgbm93LmZpbGwoMCk7CiAgfSwKICBwaGFzZXIobSwgaSwgcSwgbywgc3IpIHsKICAgIGlmICghbS5sKSBtLmwgPSBuZXcgRmxvYXQ2NEFycmF5KDYpOwogICAgY29uc3QgdCA9IE1hdGgudGFuKE1hdGguUEkgKiBjbGFtcCgocVswXSAqIHAyKG0sIDAsIGlbMV0gKiAyKSkgLyBzciwgMC4wMDA1LCAwLjQpKTsKICAgIGNvbnN0IGEgPSAodCAtIDEpIC8gKHQgKyAxKTsKICAgIGxldCB4ID0gaVswXSArIG0uYSAqIHFbMV0gKiAwLjkyOwogICAgZm9yIChsZXQgayA9IDA7IGsgPCA2OyBrKyspIHsKICAgICAgY29uc3QgeSA9IGEgKiB4ICsgbS5sW2tdOwogICAgICBtLmxba10gPSB4IC0gYSAqIHk7CiAgICAgIHggPSB5OwogICAgfQogICAgbS5hID0gc29mdENsaXAoeCk7CiAgICBvWzBdID0gKGlbMF0gKyB4KSAqIDAuNjsKICB9LAogIHRmb2xkKG0sIGksIHEsIG8pIHsKICAgIGNvbnN0IHggPSAoaVswXSAqIChxWzBdICsgaVsxXSAqIDQpICsgcVsxXSkgKiAwLjI1ICsgMC4yNTsKICAgIGNvbnN0IHkgPSBzdGVhZHkobSwgMSAtIDQgKiBNYXRoLmFicyhmcmFjKHggKyBpWzJdICogMC4yNSkgLSAwLjUpKTsKICAgIG9bMF0gPSBtLmMgJiA0ID8gZXZlbihtLCAxIC0gNCAqIE1hdGguYWJzKGZyYWMoeCkgLSAwLjUpLCB5KSA6IHk7CiAgfSwKICB3cmFwKG0sIGksIHEsIG8pIHsKICAgIGNvbnN0IHggPSAoaVswXSAqIChxWzBdICsgaVsxXSAqIDQpICsgMSkgKiAwLjU7CiAgICBjb25zdCB5ID0gc3RlYWR5KG0sIGZyYWMoeCArIGlbMl0gKiAwLjUpICogMiAtIDEpOwogICAgb1swXSA9IG0uYyAmIDQgPyBldmVuKG0sIGZyYWMoeCkgKiAyIC0gMSwgeSkgOiB5OwogIH0sCiAgY2hlYnkobSwgaSwgcSwgbykgewogICAgY29uc3QgeCA9IGNsYW1wKGlbMF0sIC0xLCAxKTsKICAgIGxldCBhID0gMTsKICAgIGxldCBiID0geDsKICAgIGxldCBzID0geCAqIHFbMF07CiAgICBmb3IgKGxldCBrID0gMTsgayA8IDU7IGsrKykgewogICAgICBjb25zdCBjID0gMiAqIHggKiBiIC0gYTsKICAgICAgYSA9IGI7CiAgICAgIGIgPSBjOwogICAgICBzICs9IGMgKiBxW2tdOwogICAgfQogICAgb1swXSA9IHNvZnRDbGlwKHMpOwogIH0sCiAgY3VydmUobSwgaSwgcSwgbykgewogICAgY29uc3QgeCA9IGNsYW1wKGlbMF0sIC0xLCAxKTsKICAgIGNvbnN0IGEgPSBNYXRoLmFicyh4KTsKICAgIGNvbnN0IHkgPSBNYXRoLnBvdyhhLCBwMihtLCAwLCAtcVswXSAqIDMpKTsKICAgIG9bMF0gPSB4IDwgMCA/IC15IDogeTsKICB9LAogIGRpb2RlKG0sIGksIHEsIG8pIHsKICAgIGNvbnN0IHggPSBpWzBdICogcVswXTsKICAgIG9bMF0gPSBtLmMgJiAyID8gZXZlbihtLCBjcnVzaCh4LCBxWzFdKSwgY3J1c2goeCAqIHAyKG0sIDAsIGNsYW1wKGlbMV0sIC0yLCAyKSAqIDMpLCBxWzFdKSkgOiBjcnVzaCh4LCBxWzFdKTsKICB9LAogIGJpdHMobSwgaSwgcSwgbykgewogICAgY29uc3QgbiA9IHAyKG0sIDAsIHFbMF0gLSAxKTsKICAgIG9bMF0gPSBNYXRoLnJvdW5kKGNsYW1wKGlbMF0sIC0xLCAxKSAqIG4pIC8gbjsKICB9LAogIHhtb2QobSwgaSwgcSwgbykgewogICAgLy8gY29tcGFyYWlzb24gYml0IMOgIGJpdCBkZXMgZGV1eCBzaWduYXV4LCBzdXIgOCBiaXRzCiAgICBjb25zdCBhID0gKChjbGFtcChpWzBdLCAtMSwgMSkgKyAxKSAqIDEyNy41KSB8IDA7CiAgICBjb25zdCBiID0gKChjbGFtcChpWzFdLCAtMSwgMSkgKyAxKSAqIDEyNy41KSB8IDA7CiAgICBvWzBdID0gKGEgXiBiKSAvIDEyNy41IC0gMTsKICAgIG9bMV0gPSAoYSAmIGIpIC8gMTI3LjUgLSAxOwogICAgb1syXSA9IChhIHwgYikgLyAxMjcuNSAtIDE7CiAgfSwKICBjaG9ydXMobSwgaSwgcSwgbywgc3IpIHsKICAgIGNvbnN0IGIgPSBidWYobSwgODE5Mik7CiAgICBtLnBoICs9IHFbMF0gLyBzcjsKICAgIGlmIChtLnBoID49IDEpIG0ucGggLT0gMTsKICAgIGJbbS53XSA9IGlbMF07CiAgICBjb25zdCBzID0gTWF0aC5zaW4oVEFVICogbS5waCkgKiBxWzFdICogMC4wMDQgKiBzcjsKICAgIGNvbnN0IGMgPSBNYXRoLmNvcyhUQVUgKiBtLnBoKSAqIHFbMV0gKiAwLjAwNCAqIHNyOwogICAgY29uc3QgdCA9IDAuMDA5ICogc3I7CiAgICBvWzBdID0gKGlbMF0gKyByZWFkQXQoYiwgbS53LCB0ICsgcykpICogMC43OwogICAgb1sxXSA9IChpWzBdICsgcmVhZEF0KGIsIG0udywgdCArIGMpKSAqIDAuNzsKICAgIGlmICgrK20udyA+PSA4MTkyKSBtLncgPSAwOwogIH0sCiAgcGl0Y2gobSwgaSwgcSwgbywgc3IpIHsKICAgIGNvbnN0IGIgPSBidWYobSwgMTYzODQpOwogICAgY29uc3QgciA9IHAyKG0sIDAsIHFbMF0gLyAxMiArIGlbMV0pOwogICAgY29uc3QgbiA9IHFbMV0gKiAwLjAwMSAqIHNyOwogICAgbS5waCArPSAoMSAtIHIpIC8gbjsKICAgIG0ucGggLT0gTWF0aC5mbG9vcihtLnBoKTsKICAgIGJbbS53XSA9IGlbMF07CiAgICBjb25zdCBlID0gKG0ucGggKyAwLjUpICUgMTsKICAgIGNvbnN0IGcgPSBNYXRoLnNpbihNYXRoLlBJICogbS5waCk7CiAgICBvWzBdID0gcmVhZEF0KGIsIG0udywgMiArIG0ucGggKiBuKSAqIGcgKiBnICsgcmVhZEF0KGIsIG0udywgMiArIGUgKiBuKSAqICgxIC0gZyAqIGcpOwogICAgaWYgKCsrbS53ID49IDE2Mzg0KSBtLncgPSAwOwogIH0sCiAgZnNoaWZ0KG0sIGksIHEsIG8sIHNyKSB7CiAgICAvLyBkZXV4IGNoYcOubmVzIGRlIHBhc3NlLXRvdXQgZW4gcXVhZHJhdHVyZSwgcHVpcyBtdWx0aXBsaWNhdGlvbiBwYXIgdW5lIHBvcnRldXNlIGNvbXBsZXhlCiAgICBpZiAoIW0ubCkgbS5sID0gbmV3IEZsb2F0NjRBcnJheSgzMik7CiAgICBjb25zdCBsID0gbS5sOwogICAgY29uc3QgcnVuID0gKGMsIHgsIHMpID0+IHsKICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA0OyBrKyspIHsKICAgICAgICBjb25zdCBqID0gcyArIGsgKiA0OwogICAgICAgIGNvbnN0IHkgPSBjW2tdICogY1trXSAqICh4ICsgbFtqICsgM10pIC0gbFtqICsgMV07CiAgICAgICAgbFtqICsgMV0gPSBsW2pdOwogICAgICAgIGxbal0gPSB4OwogICAgICAgIGxbaiArIDNdID0gbFtqICsgMl07CiAgICAgICAgbFtqICsgMl0gPSB5OwogICAgICAgIHggPSB5OwogICAgICB9CiAgICAgIHJldHVybiB4OwogICAgfTsKICAgIGNvbnN0IHJlID0gbS5hOwogICAgbS5hID0gcnVuKEhJTEJfQSwgaVswXSwgMCk7CiAgICBjb25zdCBpbSA9IHJ1bihISUxCX0IsIGlbMF0sIDE2KTsKICAgIG0ucGggKz0gKHFbMF0gKyBpWzFdICogNTAwKSAvIHNyOwogICAgbS5waCAtPSBNYXRoLmZsb29yKG0ucGgpOwogICAgY29uc3QgYyA9IE1hdGguY29zKFRBVSAqIG0ucGgpOwogICAgY29uc3QgcyA9IE1hdGguc2luKFRBVSAqIG0ucGgpOwogICAgb1swXSA9IHJlICogYyAtIGltICogczsKICAgIG9bMV0gPSByZSAqIGMgKyBpbSAqIHM7CiAgfSwKICBpbWcobSwgaSwgcSwgbykgewogICAgLy8gZW50csOpZXMgZGUgdGVuc2lvbiBkJ3VuIG1vZHVsZSBkJ2ltYWdlIDogbW95ZW5uZSBlbnRyZSBkZXV4IGVudm9pcyAodm9pciBzZW5kQ3YpCiAgICBjb25zdCBsID0gbS5sIHx8IChtLmwgPSBuZXcgRmxvYXQ2NEFycmF5KDUpKTsKICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNDsgaysrKSBsW2tdICs9IGlba107CiAgICBsWzRdKys7CiAgICBvWzBdID0gaVswXTsKICB9LAogIGx1bWEobSwgaSwgcSwgbykgewogICAgLy8gdmFsZXVycyBtZXN1csOpZXMgc3VyIGwnaW1hZ2UsIHJlw6d1ZXMgcGFyICJzZW5zZSIgZXQgbGlzc8OpZXMKICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNDsgaysrKSBvW2tdID0gcVtrXTsKICB9LAogIC8vIC0tLSBtb25kZSBleHTDqXJpZXVyIDogTUlESSBldCBlbnRyw6llcyBhdWRpbyAocG90YXJkcyBsdXMgZGFucyBtLnAgOiBzYW5zIGxpc3NhZ2UpIC0tLQogIGFpbihtLCBpLCBxLCBvKSB7CiAgICBjb25zdCBjID0gbS5pby5pbjsKICAgIGNvbnN0IGsgPSBtLmsrKzsKICAgIGNvbnN0IG4gPSBNYXRoLnJvdW5kKG0ucFsxXSkgKiAyOwogICAgY29uc3QgbCA9IGMgJiYgY1tuXTsKICAgIGNvbnN0IHIgPSBjICYmIChjW24gKyAxXSB8fCAobiA/IG51bGwgOiBsKSk7CiAgICBvWzBdID0gbCA/IGxba10gKiBxWzBdIDogMDsKICAgIG9bMV0gPSByID8gcltrXSAqIHFbMF0gOiAwOwogIH0sCiAgbmluKG0sIGksIHEsIG8pIHsKICAgIC8vIG0uYSBoYXV0ZXVyLCBtLmIgcG9ydGUsIG0uZCB2w6lsb2NpdMOpLCBtLm4gaW1wdWxzaW9uIDogcG9zw6lzIHBhciBub3RlSW4KICAgIG9bMF0gPSBtLmE7CiAgICBvWzFdID0gbS5iOwogICAgb1syXSA9IG0uZDsKICAgIG9bM10gPSBtLm4gPiAwID8gKG0ubi0tLCAxKSA6IDA7CiAgfSwKICBjaW4obSwgaSwgcSwgbywgc3IpIHsKICAgIG0uYiArPSAobS5hIC0gbS5iKSAqIGNvZWYobSwgMCwgMC4wMDQsIHNyKTsKICAgIG9bMF0gPSBtLmI7CiAgfSwKICBiaW4obSwgaSwgcSwgbywgc3IpIHsKICAgIGNvbnN0IGMgPSBjb2VmKG0sIDAsIDAuMDA0LCBzcik7CiAgICBjb25zdCBsID0gbS5sIHx8IChtLmwgPSBbMCwgMCwgMF0pOwogICAgZm9yIChsZXQgayA9IDA7IGsgPCAzOyBrKyspIG9ba10gKz0gKGxba10gLSBvW2tdKSAqIGM7CiAgfSwKICBraW4obSwgaSwgcSwgbywgc3IpIHsKICAgIGNvbnN0IEwgPSBtLmlvLmxpbms7CiAgICBjb25zdCB4ID0gTC5waCArIG0uaysrICogTC5zdGVwOwogICAgY29uc3QgaCA9IEwucnVuICYmIHggPj0gMDsKICAgIG9bMF0gPSBoICYmIHggJSAxIDwgMC41ID8gMSA6IDA7CiAgICBvWzFdID0gaCAmJiAoeCAqIDQpICUgMSA8IDAuNSA/IDEgOiAwOwogICAgb1syXSA9IGggPyAxIDogMDsKICAgIGlmIChtLmEgIT09IEwuc3RhcnRzKSB7CiAgICAgIG0uYSA9IEwuc3RhcnRzOwogICAgICBtLm4gPSBwdWxzZShzcik7CiAgICB9CiAgICBvWzNdID0gbS5uID4gMCA/IChtLm4tLSwgMSkgOiAwOwogIH0sCiAgbm91dChtLCBpLCBxLCBvLCBzcikgewogICAgLy8gbS5hIG5vdGUgdGVudWUgKyAxICgwID0gYXVjdW5lKSwgbS5uIGF0dGVudGUgYXZhbnQgbGVjdHVyZSA6IGxhIGhhdXRldXIgYXJyaXZlIHBhcmZvaXMganVzdGUgYXByw6hzIGxhIHBvcnRlCiAgICBjb25zdCBnYXRlID0gaGkobSwgMCwgaVsxXSk7CiAgICBpZiAoZ2F0ZSAmJiAhbS5iKSBtLm4gPSAoc3IgKiAwLjAwMSkgfCAwOwogICAgZWxzZSBpZiAoIWdhdGUgJiYgbS5iICYmIG0uYSkgewogICAgICBlbWl0KG0sIDAsIG0uZSwgbS5hIC0gMSk7CiAgICAgIG0uYSA9IDA7CiAgICB9CiAgICBpZiAoZ2F0ZSB8fCBtLmIpIHsKICAgICAgY29uc3Qgd2FudCA9IGNsYW1wKE1hdGgucm91bmQobS5wWzJdICsgaVswXSAqIDEyKSwgMCwgMTI3KSArIDE7CiAgICAgIGlmIChnYXRlICYmIG0ubiA+IDApIG0ubi0tOwogICAgICBlbHNlIGlmIChnYXRlICYmIHdhbnQgIT09IG0uYSkgewogICAgICAgIC8vIHBvcnRlIHRlbnVlLCBoYXV0ZXVyIGNoYW5nw6llIDogbGEgbm91dmVsbGUgbm90ZSBhdHRlbmQgNiBtcyBkZSBjYWxtZSAocGFzIGRlIHJhZmFsZSBwZW5kYW50IHVuIGdsaXNzZW1lbnQpCiAgICAgICAgaWYgKHdhbnQgIT09IG0uZCkgewogICAgICAgICAgbS5kID0gd2FudDsKICAgICAgICAgIG0uayA9IG0uYSA/IChzciAqIDAuMDA2KSB8IDAgOiAwOwogICAgICAgIH0KICAgICAgICBpZiAobS5rID4gMCkgbS5rLS07CiAgICAgICAgZWxzZSB7CiAgICAgICAgICBjb25zdCBjaCA9IE1hdGgucm91bmQobS5wWzFdKTsKICAgICAgICAgIGVtaXQobSwgMSwgY2gsIHdhbnQgLSAxLCBjbGFtcChtLnBbM10gKiAobS5jICYgNCA/IGlbMl0gOiAxKSwgMC4wMDgsIDEpKTsKICAgICAgICAgIGlmIChtLmEpIGVtaXQobSwgMCwgbS5lLCBtLmEgLSAxKTsKICAgICAgICAgIG0uYSA9IHdhbnQ7CiAgICAgICAgICBtLmUgPSBjaDsKICAgICAgICB9CiAgICAgIH0gZWxzZSBtLmQgPSB3YW50OwogICAgfQogICAgbS5iID0gZ2F0ZTsKICAgIG9bMF0gPSBnYXRlOwogIH0sCiAgY291dChtLCBpLCBxLCBvLCBzcikgewogICAgLy8gYXUgcGx1cyB1bmUgdmFsZXVyIHRvdXRlcyBsZXMgOCBtcywgZXQgc2V1bGVtZW50IHNpIGVsbGUgY2hhbmdlCiAgICBjb25zdCB4ID0gbS5wWzddID4gMC41ID8gKGlbMF0gKyAxKSAvIDIgOiBpWzBdOwogICAgb1swXSA9IGlbMF07CiAgICBpZiAobS5uID4gMCkgcmV0dXJuIHZvaWQgbS5uLS07CiAgICBpZiAoIShtLmMgJiAxKSB8fCBtLmZhZGluZykgcmV0dXJuOwogICAgY29uc3QgdiA9IG0ucFs1XSArIChtLnBbNl0gLSBtLnBbNV0pICogY2xhbXAoeCwgMCwgMSk7CiAgICBjb25zdCBucnBuID0gbS5wWzJdID49IDA7CiAgICBjb25zdCB3ID0gbnJwbiA/IE1hdGgucm91bmQodiAqIDEyOCkgOiBNYXRoLnJvdW5kKHYpOwogICAgY29uc3QgdG8gPSBtLnBbM10gKiA2NTUzNiArIG0ucFs0XSAqIDI1NiArIG0ucFsyXSArIDE7CiAgICBpZiAobS5hID09PSB3ICsgMSAmJiBtLmIgPT09IHRvKSByZXR1cm47CiAgICBtLmEgPSB3ICsgMTsKICAgIG0uYiA9IHRvOwogICAgbS5uID0gKHNyICogMC4wMDgpIHwgMDsKICAgIGVtaXQobSwgbnJwbiA/IDMgOiAyLCBtLnBbM10sIG0ucFs0XSwgdywgbS5wWzJdKTsKICB9LAogIGJvdXQobSwgaSwgcSwgbywgc3IpIHsKICAgIG9bMF0gPSBpWzBdOwogICAgaWYgKG0ubiA+IDApIHJldHVybiB2b2lkIG0ubi0tOwogICAgaWYgKG0uZmFkaW5nKSByZXR1cm47CiAgICBjb25zdCBiID0gTWF0aC5yb3VuZChjbGFtcChpWzBdLCAtMSwgMSkgKiAxMDI0KTsKICAgIGNvbnN0IHAgPSBNYXRoLnJvdW5kKGNsYW1wKGlbMV0sIDAsIDEpICogMTI3KTsKICAgIGlmIChtLmMgJiAxICYmIG0uYSAhPT0gYikgZW1pdChtLCA0LCBtLnBbMF0sIChtLmEgPSBiKSAvIDEwMjQpOwogICAgaWYgKG0uYyAmIDIgJiYgbS5iICE9PSBwKSBlbWl0KG0sIDUsIG0ucFswXSwgKG0uYiA9IHApIC8gMTI3KTsKICAgIG0ubiA9IChzciAqIDAuMDA4KSB8IDA7CiAgfSwKICBwb3V0KG0sIGksIHEsIG8pIHsKICAgIG9bMF0gPSBpWzBdOwogICAgaWYgKHVwKG0sIDAsIGlbMF0pKSBlbWl0KG0sIDYsIG0ucFswXSwgY2xhbXAoTWF0aC5yb3VuZChtLnBbMV0gKyBpWzFdICogMTYpLCAwLCAxMjcpKTsKICB9LAogIGtvdXQobSwgaSwgcSwgbywgc3IpIHsKICAgIC8vIG0uZCDDqWNoYW50aWxsb25zIGRlcHVpcyBsYSBkZXJuacOocmUgaW1wdWxzaW9uLCBtLmUgcMOpcmlvZGUsIG0uYSByYW5nIGRlIGwnaW1wdWxzaW9uLCBtLmIgaG9ybG9nZSBwYXJ0aWUuCiAgICAvLyBMZXMgdG9wcyBkZSBsYSBww6lyaW9kZSDDoCB2ZW5pciBwYXJ0ZW50IGQnYXZhbmNlLCBkYXTDqXMgOiBpbHMgcmVzdGVudCByw6lndWxpZXJzIG3Dqm1lIHNpIGwnYXBwYXJlaWwgYSBkdSByZXRhcmQuCiAgICBjb25zdCBwZXIgPSBbMjQsIDEyLCA2XVtNYXRoLnJvdW5kKG0ucFswXSldOwogICAgY29uc3QgcnN0ID0gdXAobSwgMSwgaVsxXSk7CiAgICBpZiAocnN0KSBtLmEgPSAtMTsKICAgIG0uZCsrOwogICAgaWYgKHVwKG0sIDAsIGlbMF0pKSB7CiAgICAgIG0uYSsrOwogICAgICBtLmUgPSBtLncgPyBtLmQgOiAwOwogICAgICBtLmQgPSAwOwogICAgICBtLncgPSAxOwogICAgICBpZiAobS5lKSB7CiAgICAgICAgLy8gZMOpcGFydCBzdXIgdW4gcHJlbWllciB0ZW1wcyA6IGwnYXV0cmUgbWFjaGluZSBjb21tZW5jZSBzYSBtZXN1cmUgYXZlYyBsYSBuw7R0cmUKICAgICAgICBjb25zdCBiYXIgPSAobS5hICsgMSkgJSAoOTYgLyBwZXIpID09PSAwOwogICAgICAgIGlmICghbS5iICYmIGJhcikgewogICAgICAgICAgbS5iID0gMTsKICAgICAgICAgIGVtaXQobSwgNywgbS5lIC0gc3IgKiAwLjAwMSk7CiAgICAgICAgfQogICAgICAgIGlmIChtLmIpIGZvciAobGV0IGsgPSAwOyBrIDwgcGVyOyBrKyspIGVtaXQobSwgOCwgbS5lICogKDEgKyBrIC8gcGVyKSk7CiAgICAgIH0KICAgIH0gZWxzZSBpZiAobS53ICYmIG0uZCA+IE1hdGgubWF4KG0uZSAqIDIuNSwgc3IgKiAwLjEpICYmIChtLmUgfHwgbS5kID4gc3IgKiA0KSkgewogICAgICBpZiAobS5iKSBlbWl0KG0sIDksIDApOwogICAgICBtLncgPSBtLmIgPSBtLmUgPSAwOwogICAgICBtLmEgPSAtMTsKICAgIH0KICAgIG9bMF0gPSBtLmdbMF07CiAgfSwKICBvdXQobSwgaSwgcSwgbykgewogICAgY29uc3QgbCA9IGlbMF0gKiBxWzBdOwogICAgY29uc3QgciA9IG0uYyAmIDIgPyBpWzFdICogcVswXSA6IGw7CiAgICBtLmIgPSBsIC0gbS5hICsgMC45OTg1ICogbS5iOwogICAgbS5hID0gbDsKICAgIG0uZSA9IHIgLSBtLmQgKyAwLjk5ODUgKiBtLmU7CiAgICBtLmQgPSByOwogICAgb1swXSA9IHNvZnRDbGlwKG0uYik7CiAgICBvWzFdID0gc29mdENsaXAobS5lKTsKICB9LAp9OwoKLyoqIE1vZHVsZXMgcXVpIGNvbXB0ZW50IGxldXJzIMOpY2hhbnRpbGxvbnMgZGFucyBsZSBibG9jLCBvdSBxdWkgcmXDp29pdmVudCBkdSBNSURJLiAqLwpjb25zdCBDT1VOVEVEID0gbmV3IFNldChbImFpbiIsICJjbG9jayIsICJraW4iXSk7Ci8qKiBNZXNzYWdlIHZlcnMgbCdleHTDqXJpZXVyIDogMCBub3RlIGZpbmllLCAxIG5vdGUsIDIgQ0MsIDMgTlJQTiwgNCBiZW5kLCA1IHByZXNzaW9uLCA2IHByb2dyYW1tZSwgNyBkw6lwYXJ0LCA4IHRvcCwgOSBhcnLDqnQuICovCmZ1bmN0aW9uIGVtaXQobSwga2luZCwgYSwgYiA9IDAsIGMgPSAwLCBkID0gMCkgewogIGlmIChtLmlvLm91dCAmJiBtLmlvLm91dC5sZW5ndGggPCA1MTIpIG0uaW8ub3V0LnB1c2goW2tpbmQsIG0uaWQsIG0uaW8uYXQsIGEsIGIsIGMsIGRdKTsKfQovKiogT3VibGllIGNlIHF1aSBzb25uYWl0IDogbGUgZmlsIHByaW5jaXBhbCByZWzDomNoZSBsdWktbcOqbWUgbm90ZXMgZXQgaG9ybG9nZS4gKi8KZnVuY3Rpb24gcXVpZXQobSkgewogIGlmIChtLnQgPT09ICJub3V0IikgbS5hID0gbS5iID0gbS5nWzBdID0gMDsKICBlbHNlIGlmIChtLnQgPT09ICJjb3V0IiB8fCBtLnQgPT09ICJib3V0IikgbS5hID0gbS5iID0gbS50ID09PSAiY291dCIgPyAwIDogTmFOOwogIGVsc2UgaWYgKG0udCA9PT0gImtvdXQiKSB7CiAgICBtLmIgPSBtLncgPSBtLmUgPSAwOwogICAgbS5hID0gLTE7CiAgfQp9Ci8qKiBOb3RlIHJlw6d1ZSBwYXIgTk9URSBJTiA6IGBvZmAgdm9peCBqb3XDqWVzIMOgIHRvdXIgZGUgcsO0bGUsIGxlIG1vZHVsZSByZW5kIGxhIHZvaXggYHZgIDsgw6AgdW5lIHZvaXgsIGxhIGRlcm5pw6hyZSBub3RlIHRlbnVlIGdhZ25lLiAqLwpmdW5jdGlvbiBub3RlSW4obSwgb24sIG5vdGUsIHZlbCkgewogIGNvbnN0IG9mID0gTWF0aC5tYXgobS5wWzFdLCBtLnBbMl0pOwogIGNvbnN0IFYgPSBtLmwgfHwgKG0ubCA9IFtdKTsKICBjb25zdCBzYXkgPSAoZSwgaGl0KSA9PiB7CiAgICBtLmEgPSAoZS5ub3RlIC0gNjApIC8gMTI7CiAgICBtLmQgPSBlLnZlbDsKICAgIG0uYiA9IDE7CiAgICBpZiAoaGl0KSBtLm4gPSBwdWxzZShzYW1wbGVSYXRlKTsKICB9OwogIG0udysrOwogIGlmIChvZiA8PSAxKSB7CiAgICBjb25zdCBhdCA9IFYuZmluZEluZGV4KChlKSA9PiBlLm5vdGUgPT09IG5vdGUpOwogICAgaWYgKGF0ID49IDApIFYuc3BsaWNlKGF0LCAxKTsKICAgIGlmIChvbikgewogICAgICBWLnB1c2goeyBub3RlLCB2ZWwgfSk7CiAgICAgIGlmIChWLmxlbmd0aCA+IDE2KSBWLnNoaWZ0KCk7CiAgICB9CiAgICBpZiAoVi5sZW5ndGgpIHNheShWW1YubGVuZ3RoIC0gMV0sIG9uKTsKICAgIGVsc2UgbS5iID0gMDsKICAgIHJldHVybjsKICB9CiAgd2hpbGUgKFYubGVuZ3RoIDwgb2YpIFYucHVzaCh7IG5vdGU6IC0xLCB2ZWw6IDAsIG9uOiBmYWxzZSwgYXQ6IDAgfSk7CiAgY29uc3Qgdm9pY2VzID0gVi5zbGljZSgwLCBvZik7CiAgaWYgKG9uKSB7CiAgICBjb25zdCBmcmVlID0gdm9pY2VzLmZpbHRlcigoZSkgPT4gIWUub24pOwogICAgY29uc3QgZSA9IHZvaWNlcy5maW5kKCh4KSA9PiB4Lm9uICYmIHgubm90ZSA9PT0gbm90ZSkgfHwgKGZyZWUubGVuZ3RoID8gZnJlZSA6IHZvaWNlcykucmVkdWNlKCh4LCB5KSA9PiAoeS5hdCA8IHguYXQgPyB5IDogeCkpOwogICAgT2JqZWN0LmFzc2lnbihlLCB7IG5vdGUsIHZlbCwgb246IHRydWUsIGF0OiBtLncgfSk7CiAgICBpZiAoVi5pbmRleE9mKGUpID09PSBtLnBbMV0gLSAxKSBzYXkoZSwgdHJ1ZSk7CiAgfSBlbHNlIHsKICAgIGNvbnN0IGUgPSB2b2ljZXMuZmluZCgoeCkgPT4geC5vbiAmJiB4Lm5vdGUgPT09IG5vdGUpOwogICAgaWYgKCFlKSByZXR1cm47CiAgICBlLm9uID0gZmFsc2U7CiAgICBlLmF0ID0gbS53OwogICAgaWYgKFYuaW5kZXhPZihlKSA9PT0gbS5wWzFdIC0gMSkgbS5iID0gMDsKICB9Cn0KLyoqIE1lc3NhZ2UgTUlESSByZcOndSA6IGBraW5kYCAwIG5vdGUgZmluaWUsIDEgbm90ZSwgMiBDQywgMyBiZW5kLCA0IHByZXNzaW9uLCA1IHRvdXQgYXJyw6p0ZXIgOyB2YWxldXJzIDAuLjEgKGJlbmQgLTEuLjEpLiAqLwpmdW5jdGlvbiBtaWRpSW4obSwga2luZCwgY2gsIGEsIGIpIHsKICBpZiAobS50ICE9PSAibmluIiAmJiBtLnQgIT09ICJjaW4iICYmIG0udCAhPT0gImJpbiIpIHJldHVybjsKICBpZiAobS5wWzBdICYmIG0ucFswXSAhPT0gY2gpIHJldHVybjsKICBpZiAobS50ID09PSAibmluIikgewogICAgaWYgKGtpbmQgPCAyKSBub3RlSW4obSwga2luZCA9PT0gMSwgYSwgYik7CiAgICBlbHNlIGlmIChraW5kID09PSA1KSB7CiAgICAgIG0ubCA9IG51bGw7CiAgICAgIG0uYiA9IDA7CiAgICB9CiAgfSBlbHNlIGlmIChtLnQgPT09ICJjaW4iKSB7CiAgICBpZiAoa2luZCA9PT0gMiAmJiBhID09PSBtLnBbMV0pIG0uYSA9IGI7CiAgfSBlbHNlIHsKICAgIGNvbnN0IGwgPSBtLmwgfHwgKG0ubCA9IFswLCAwLCAwXSk7CiAgICBpZiAoa2luZCA9PT0gMykgbFswXSA9IGI7CiAgICBlbHNlIGlmIChraW5kID09PSA0KSBsWzFdID0gYjsKICAgIGVsc2UgaWYgKGtpbmQgPT09IDIgJiYgYSA9PT0gMSkgbFsyXSA9IGI7CiAgfQp9CgovKiogw4ljaGFudGlsbG9ucyBjYWxjdWzDqXMgZCdhZmZpbMOpZSBwYXIgbW9kdWxlIDsgdW5lIGJvdWNsZSBkZSBjw6JibGVzIHJlcGFzc2Ugw6AgdW4gcGFyIHVuLiAqLwpjb25zdCBCTE9DSyA9IDMyOwovKiogVGVuc2lvbnMgbGVudGVzIDogY2FsY3Vsw6llcyB1bmUgZm9pcyBwYXIgYmxvYyAoMSw1IGtIeikgcHVpcyByZWxpw6llcyBlbiBsaWduZSBkcm9pdGUsIHNhdWYgc2kgdW5lIGVudHLDqWUgZXN0IHVuIHNvbi4gKi8KY29uc3QgU0xPVyA9IG5ldyBTZXQoImxmbyBxdWFkIHNsZm8gcm5kIGRjIGFkc3IgYWQgYXIgYWhkIHNsZXcgYXR0IG9mcyBpbnYgc3VtIG1peCB2Y2EgeGZhZGUgY3VydmUgcmVjdCBtaW5tYXggZGlmZiBzaCB0aCBhc3IgcXVhbnQgbmVhciBzdGFpciBhZGMgZGFjIGNvbXAgY2xvY2sgZGl2IG11bHQgZ2F0ZSB0ZGVsIGVkZ2UgY291bnQgc2VxIGV1Y2xpZCB0dXJpbmcgY2hvcmQgZm9ybSBub3RlIHNzZXEgb2N0IGxvZ2ljIG5vdCBmbGlwIGxhdGNoIHNoaWZ0IHNlbCBwaWNrIG10eCB6b25lIGJlcm4gc3cgcm91dGUgaW1nIi5zcGxpdCgiICIpKTsKLyoqIEVudHLDqWVzIHF1aSBwZXV2ZW50IHJlY2V2b2lyIHVuIHNvbiBzYW5zIGFjY8OpbMOpcmVyIGxlIG1vZHVsZSA6IGlsIG4nZW4gcHJlbmQgcXUndW4gaW5zdGFudCBvdSB1bmUgbW95ZW5uZS4gKi8KY29uc3QgU0FNUExFRCA9IHsgc2g6IDEsIGFzcjogMSwgaW1nOiAyNTUgfTsKLyoqIE1vZHVsZXMgc2FucyBtw6ltb2lyZSBsb25ndWUgOiBhdSByZXBvcyB0YW50IHF1ZSByaWVuIGQnYXVkaWJsZSBuZSBsZXMgw6ljb3V0ZS4gKi8KY29uc3QgRFJPV1NZID0gbmV3IFNldCgidmNvIHNhd3Mgc3ViIG9wIGhhcm0gbm9pc2UgcmluZyBtaXggdmNhIGxwZyB4ZmFkZSB2Y2YgbGFkZGVyIGFjaWQgc2FsbGVuIHBvbGUgdm93ZWwgZm9sZCB0Zm9sZCB3cmFwIGNoZWJ5IGN1cnZlIHNhdCBkaW9kZSBjbGlwIHJlY3QgcmF0ZSBiaXRzIHhtb2QgZGNiIi5zcGxpdCgiICIpKTsKLyoqIE3Dqm1lcyBlbnRyw6llcywgbcOqbWUgc29ydGllIDogcmllbiDDoCByZWZhaXJlIHRhbnQgcXVlIHJpZW4gbmUgYm91Z2UuICovCmNvbnN0IFNURUFEWSA9IG5ldyBTZXQoImRjIGF0dCBvZnMgaW52IHN1bSBtaXggdmNhIHhmYWRlIGN1cnZlIHJlY3QgbG9naWMgbm90IGNvbXAgY2hvcmQgZm9ybSIuc3BsaXQoIiAiKSk7Ci8qKiBDb21tYW5kZSBkZSB0ZW1wbyA6IGx1ZSBhdmVjIHVuIGJsb2MgZGUgcmV0YXJkLCBzaW5vbiBsJ2hvcmxvZ2UgZXQgdG91dCBjZSBxdSdlbGxlIGVudHJhw65uZSBmb3JtZXJhaWVudCB1bmUgc2V1bGUgYm91Y2xlLiAqLwpjb25zdCBsYXRlID0gKG0sIGspID0+IG0udCA9PT0gImNsb2NrIiAmJiBrID09PSAxOwpjb25zdCBOT0NVVCA9IG5ldyBTZXQoKTsKLyoqCiAqIFJldGFyZCBhc3NleiBsb25nIHBvdXIgb3V2cmlyIHVuZSBib3VjbGUgZCdlZmZldCA6IGNlIHF1J2lsIHJlbmQgcGVuZGFudCB1biBibG9jIGEgw6l0w6kgw6ljcml0IGF2YW50IGNlIGJsb2MuCiAqIElsIGVzdCBkb25jIGx1IGF1IGTDqWJ1dCBldCDDqWNyaXQgw6AgbGEgZmluLCBldCBsZSByZXN0ZSBkZSBsYSBib3VjbGUgc2UgY2FsY3VsZSBkJ3VuZSB0cmFpdGUgYXUgbGlldSBkJ3VuIMOpY2hhbnRpbGxvbiDDoCBsYSBmb2lzLgogKi8KY29uc3QgbG9uZ0RlbGF5ID0gKGcpID0+IGcuZmluZCgobSkgPT4gbS50ID09PSAiZGVsYXkiICYmIG0ucFswXSA+PSAwLjAwNCAmJiAhW20ubnNyY1sxXSwgbS5zcmNbMV1dLnNvbWUoKGEpID0+IGEgJiYgZy5pbmNsdWRlcyhhKSkpOwovKiogTW9kdWxlcyDDoCBncmFuZGUgbcOpbW9pcmUsIHLDqXNlcnbDqWUgYXZhbnQgZGUgbGVzIGJyYW5jaGVyLiAqLwpjb25zdCBIRUFWWSA9IG5ldyBTZXQoImRlbGF5IHBpbmcgdGFwcyBmcmVlemUgZ3Jhbm8gcGxhdGluIHZlcmIgY29tYiBhcGYgZmxhbmcgdmNvIHNhd3MgcGhhc2VyIi5zcGxpdCgiICIpKTsKLyoqIEF1LWRlbMOgLCB1biBub3V2ZWF1IGNpcmN1aXQgc2UgcHLDqXBhcmUgcGVuZGFudCBxdWUgbCdhbmNpZW4gam91ZS4gKi8KY29uc3QgU1RBR0VEID0gODsKCi8qKiBNb2R1bGVzIGxlcyBwbHVzIGNvdXJhbnRzLCBjYWxjdWzDqXMgZCd1bmUgdHJhaXRlIHBhciBibG9jIChtw6ptZSByw6lzdWx0YXQgcXVlIGBNT0RVTEFSYCkuICovCmNvbnN0IFdIT0xFID0gewogIHZjYShtLCB4LCBxLCB5KSB7CiAgICBjb25zdCBhID0geFswXTsKICAgIGNvbnN0IGIgPSB4WzFdOwogICAgY29uc3QgZyA9IHFbMF07CiAgICBjb25zdCBpID0gbS5zb1swXSAqIEJMT0NLOwogICAgY29uc3QgaiA9IG0uc29bMV0gKiBCTE9DSzsKICAgIGlmIChtLmMgJiAyKSBmb3IgKGxldCBzID0gMDsgcyA8IEJMT0NLOyBzKyspIHlbc10gPSBhW2kgKyBzXSAqIGcgKiBjbGFtcChiW2ogKyBzXSwgMCwgMik7CiAgICBlbHNlIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgeVtzXSA9IGFbaSArIHNdICogZzsKICB9LAogIG1peChtLCB4LCBxLCB5KSB7CiAgICB5LmZpbGwoMCwgMCwgQkxPQ0spOwogICAgZm9yIChsZXQgayA9IDA7IGsgPCBtLm5pbjsgaysrKSB7CiAgICAgIGNvbnN0IGEgPSB4W2tdOwogICAgICBpZiAoYSA9PT0gTk9ORSkgY29udGludWU7CiAgICAgIGNvbnN0IGkgPSBtLnNvW2tdICogQkxPQ0s7CiAgICAgIGNvbnN0IGcgPSBxW2tdICogMC40OwogICAgICBmb3IgKGxldCBzID0gMDsgcyA8IEJMT0NLOyBzKyspIHlbc10gKz0gYVtpICsgc10gKiBnOwogICAgfQogICAgZm9yIChsZXQgcyA9IDA7IHMgPCBCTE9DSzsgcysrKSB5W3NdID0gc29mdENsaXAoeVtzXSkgKiAyLjU7CiAgfSwKfTsKCi8qKiBTYXR1cmUgZCd1bmUgdHJhaXRlLiAqLwpXSE9MRS5zYXQgPSAobSwgeCwgcSwgeSkgPT4gewogIGNvbnN0IGEgPSB4WzBdOwogIGNvbnN0IGkgPSBtLnNvWzBdICogQkxPQ0s7CiAgY29uc3QgZyA9IHFbMF07CiAgaWYgKG0uYyAmIDIpIHsKICAgIGNvbnN0IGIgPSB4WzFdOwogICAgY29uc3QgaiA9IG0uc29bMV0gKiBCTE9DSzsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgeVtzXSA9IGV2ZW4obSwgc29mdENsaXAoYVtpICsgc10gKiBnKSwgc29mdENsaXAoYVtpICsgc10gKiBnICogcDIobSwgMCwgY2xhbXAoYltqICsgc10sIC0yLCAyKSAqIDMpKSk7CiAgfSBlbHNlIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgeVtzXSA9IHNvZnRDbGlwKGFbaSArIHNdICogZyk7Cn07CgovKiogRW50csOpZXMgZCd1biBtb2R1bGUgaG9ycyBib3VjbGUsIMOgIGwnw6ljaGFudGlsbG9uIGBzYC4gKi8KZnVuY3Rpb24gZmVlZChtLCBzKSB7CiAgY29uc3QgeyBpOiB4LCBmcm9tLCBzbywgbmluIH0gPSBtOwogIGZvciAobGV0IGsgPSAwOyBrIDwgbmluOyBrKyspIHhba10gPSBmcm9tW2tdW3NvW2tdICogQkxPQ0sgKyBzXTsKfQovKiogU29ydGllcyDDqWNvdXTDqWVzLCBib3Juw6llcyA7IHVuZSB2YWxldXIgbm9uIGZpbmllIHJlbWV0IGxlIG1vZHVsZSDDoCB6w6lybywgamFtYWlzIG11ZXQgcG91ciB0b3Vqb3Vycy4gKi8KZnVuY3Rpb24gcHV0KHIsIG0sIHMpIHsKICBjb25zdCB7IG8sIHksIG91dHMgfSA9IG07CiAgaWYgKCEoTWF0aC5hYnMob1swXSkgKyBNYXRoLmFicyhvWzFdKSArIE1hdGguYWJzKG9bMl0pICsgTWF0aC5hYnMob1szXSkgPCA4KSkgci50YW1lKG0pOwogIGlmIChvdXRzICYgMSkgeVtzXSA9IG9bMF07CiAgaWYgKG91dHMgJiAyKSB5W0JMT0NLICsgc10gPSBvWzFdOwogIGlmIChvdXRzICYgNCkgeVsyICogQkxPQ0sgKyBzXSA9IG9bMl07CiAgaWYgKG91dHMgJiA4KSB5WzMgKiBCTE9DSyArIHNdID0gb1szXTsKfQovKioKICogTW9kdWxlcyByYXBpZGVzIGxlcyBwbHVzIGNvdXJhbnRzLCB1biBibG9jIMOgIGxhIGZvaXMuIFVuZSBib3VjbGUgw6ljcml0ZSBwYXIgdHlwZSwgZXQgbm9uIHVuZSBmYWJyaXF1ZSA6IGxlCiAqIG5hdmlnYXRldXIgbidvcHRpbWlzZSBlbnNlbWJsZSB1bmUgYm91Y2xlIGV0IHNvbiBjYWxjdWwgcXVlIHNpIGxhIGJvdWNsZSBuJ2VuIGNvbm5hw650IHF1J3VuLgogKi8KY29uc3QgQkxPQ0tTID0gewogIHZjZihyLCBtKSB7CiAgICBmb3IgKGxldCBzID0gMDsgcyA8IEJMT0NLOyBzKyspIGZlZWQobSwgcyksIE1PRFVMQVIudmNmKG0sIG0uaSwgbS5xLCBtLm8sIHNhbXBsZVJhdGUpLCBwdXQociwgbSwgcyk7CiAgfSwKICBsYWRkZXIociwgbSkgewogICAgZm9yIChsZXQgcyA9IDA7IHMgPCBCTE9DSzsgcysrKSBmZWVkKG0sIHMpLCBNT0RVTEFSLmxhZGRlcihtLCBtLmksIG0ucSwgbS5vLCBzYW1wbGVSYXRlKSwgcHV0KHIsIG0sIHMpOwogIH0sCiAgdmNvKHIsIG0pIHsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgZmVlZChtLCBzKSwgTU9EVUxBUi52Y28obSwgbS5pLCBtLnEsIG0ubywgc2FtcGxlUmF0ZSksIHB1dChyLCBtLCBzKTsKICB9LAogIGxldihyLCBtKSB7CiAgICBmb3IgKGxldCBzID0gMDsgcyA8IEJMT0NLOyBzKyspIGZlZWQobSwgcyksIE1PRFVMQVIubGV2KG0sIG0uaSwgbS5xLCBtLm8sIHNhbXBsZVJhdGUpLCBwdXQociwgbSwgcyk7CiAgfSwKICBzdHJ1bShyLCBtKSB7CiAgICBmb3IgKGxldCBzID0gMDsgcyA8IEJMT0NLOyBzKyspIGZlZWQobSwgcyksIE1PRFVMQVIuc3RydW0obSwgbS5pLCBtLnEsIG0ubywgc2FtcGxlUmF0ZSksIHB1dChyLCBtLCBzKTsKICB9LAogIHRvdWNoKHIsIG0pIHsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgZmVlZChtLCBzKSwgTU9EVUxBUi50b3VjaChtLCBtLmksIG0ucSwgbS5vLCBzYW1wbGVSYXRlKSwgcHV0KHIsIG0sIHMpOwogIH0sCiAgcG9sZShyLCBtKSB7CiAgICBmb3IgKGxldCBzID0gMDsgcyA8IEJMT0NLOyBzKyspIGZlZWQobSwgcyksIE1PRFVMQVIucG9sZShtLCBtLmksIG0ucSwgbS5vLCBzYW1wbGVSYXRlKSwgcHV0KHIsIG0sIHMpOwogIH0sCiAgcGFuKHIsIG0pIHsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgZmVlZChtLCBzKSwgTU9EVUxBUi5wYW4obSwgbS5pLCBtLnEsIG0ubywgc2FtcGxlUmF0ZSksIHB1dChyLCBtLCBzKTsKICB9LAogIGRlbGF5KHIsIG0pIHsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgZmVlZChtLCBzKSwgTU9EVUxBUi5kZWxheShtLCBtLmksIG0ucSwgbS5vLCBzYW1wbGVSYXRlKSwgcHV0KHIsIG0sIHMpOwogIH0sCiAgeGZhZGUociwgbSkgewogICAgZm9yIChsZXQgcyA9IDA7IHMgPCBCTE9DSzsgcysrKSBmZWVkKG0sIHMpLCBNT0RVTEFSLnhmYWRlKG0sIG0uaSwgbS5xLCBtLm8sIHNhbXBsZVJhdGUpLCBwdXQociwgbSwgcyk7CiAgfSwKICBwaXRjaChyLCBtKSB7CiAgICBmb3IgKGxldCBzID0gMDsgcyA8IEJMT0NLOyBzKyspIGZlZWQobSwgcyksIE1PRFVMQVIucGl0Y2gobSwgbS5pLCBtLnEsIG0ubywgc2FtcGxlUmF0ZSksIHB1dChyLCBtLCBzKTsKICB9LAogIGNvbWIociwgbSkgewogICAgZm9yIChsZXQgcyA9IDA7IHMgPCBCTE9DSzsgcysrKSBmZWVkKG0sIHMpLCBNT0RVTEFSLmNvbWIobSwgbS5pLCBtLnEsIG0ubywgc2FtcGxlUmF0ZSksIHB1dChyLCBtLCBzKTsKICB9LAogIHNtcChyLCBtKSB7CiAgICBmb3IgKGxldCBzID0gMDsgcyA8IEJMT0NLOyBzKyspIGZlZWQobSwgcyksIE1PRFVMQVIuc21wKG0sIG0uaSwgbS5xLCBtLm8sIHNhbXBsZVJhdGUpLCBwdXQociwgbSwgcyk7CiAgfSwKICB2ZXJiKHIsIG0pIHsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgZmVlZChtLCBzKSwgTU9EVUxBUi52ZXJiKG0sIG0uaSwgbS5xLCBtLm8sIHNhbXBsZVJhdGUpLCBwdXQociwgbSwgcyk7CiAgfSwKICBhY2lkKHIsIG0pIHsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgZmVlZChtLCBzKSwgTU9EVUxBUi5hY2lkKG0sIG0uaSwgbS5xLCBtLm8sIHNhbXBsZVJhdGUpLCBwdXQociwgbSwgcyk7CiAgfSwKICBzYWxsZW4ociwgbSkgewogICAgZm9yIChsZXQgcyA9IDA7IHMgPCBCTE9DSzsgcysrKSBmZWVkKG0sIHMpLCBNT0RVTEFSLnNhbGxlbihtLCBtLmksIG0ucSwgbS5vLCBzYW1wbGVSYXRlKSwgcHV0KHIsIG0sIHMpOwogIH0sCiAgZm9sZChyLCBtKSB7CiAgICBmb3IgKGxldCBzID0gMDsgcyA8IEJMT0NLOyBzKyspIGZlZWQobSwgcyksIE1PRFVMQVIuZm9sZChtLCBtLmksIG0ucSwgbS5vLCBzYW1wbGVSYXRlKSwgcHV0KHIsIG0sIHMpOwogIH0sCiAgZ3Jhbm8ociwgbSkgewogICAgZm9yIChsZXQgcyA9IDA7IHMgPCBCTE9DSzsgcysrKSBmZWVkKG0sIHMpLCBNT0RVTEFSLmdyYW5vKG0sIG0uaSwgbS5xLCBtLm8sIHNhbXBsZVJhdGUpLCBwdXQociwgbSwgcyk7CiAgfSwKICBjbG91ZChyLCBtKSB7CiAgICBmb3IgKGxldCBzID0gMDsgcyA8IEJMT0NLOyBzKyspIGZlZWQobSwgcyksIE1PRFVMQVIuY2xvdWQobSwgbS5pLCBtLnEsIG0ubywgc2FtcGxlUmF0ZSksIHB1dChyLCBtLCBzKTsKICB9LAogIHBpbmcociwgbSkgewogICAgZm9yIChsZXQgcyA9IDA7IHMgPCBCTE9DSzsgcysrKSBmZWVkKG0sIHMpLCBNT0RVTEFSLnBpbmcobSwgbS5pLCBtLnEsIG0ubywgc2FtcGxlUmF0ZSksIHB1dChyLCBtLCBzKTsKICB9LAogIG5vaXNlKHIsIG0pIHsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgZmVlZChtLCBzKSwgTU9EVUxBUi5ub2lzZShtLCBtLmksIG0ucSwgbS5vLCBzYW1wbGVSYXRlKSwgcHV0KHIsIG0sIHMpOwogIH0sCiAgc2F3cyhyLCBtKSB7CiAgICBmb3IgKGxldCBzID0gMDsgcyA8IEJMT0NLOyBzKyspIGZlZWQobSwgcyksIE1PRFVMQVIuc2F3cyhtLCBtLmksIG0ucSwgbS5vLCBzYW1wbGVSYXRlKSwgcHV0KHIsIG0sIHMpOwogIH0sCiAgc3ViKHIsIG0pIHsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgZmVlZChtLCBzKSwgTU9EVUxBUi5zdWIobSwgbS5pLCBtLnEsIG0ubywgc2FtcGxlUmF0ZSksIHB1dChyLCBtLCBzKTsKICB9LAogIG9wKHIsIG0pIHsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgZmVlZChtLCBzKSwgTU9EVUxBUi5vcChtLCBtLmksIG0ucSwgbS5vLCBzYW1wbGVSYXRlKSwgcHV0KHIsIG0sIHMpOwogIH0sCn07CgovKioKICogQm91Y2xlIGRlIGNhbGN1bCBkJ3VuIHR5cGUgZGUgbW9kdWxlLiBVbmUgZmVybWV0dXJlIHBhciB0eXBlIDogbGUgbmF2aWdhdGV1ciBvcHRpbWlzZSBjaGFjdW5lIHBvdXIgc2Egc2V1bGUKICogZm9uY3Rpb24sIGF1IGxpZXUgZCd1biBhcHBlbCBxdWkgY2hhbmdlIGRlIGNpYmxlIMOgIGNoYXF1ZSBtb2R1bGUuCiAqLwpjb25zdCBsb29wZXIgPSAoZikgPT4gKHIsIG0sIHMsIGVuZCkgPT4gewogIGNvbnN0IHsgaTogeCwgcSwgbywgeSwgZnJvbSwgc28sIGxhZywgbmluLCBvdXRzIH0gPSBtOwogIGNvbnN0IHNyID0gc2FtcGxlUmF0ZTsKICBjb25zdCBsYXN0ID0gQkxPQ0sgLSAxOwogIGZvciAoOyBzIDwgZW5kOyBzKyspIHsKICAgIGZvciAobGV0IGsgPSAwOyBrIDwgbmluOyBrKyspIHhba10gPSBmcm9tW2tdW3NvW2tdICogQkxPQ0sgKyAoKHMgLSBsYWdba10pICYgbGFzdCldOwogICAgZihtLCB4LCBxLCBvLCBzcik7CiAgICAvLyBib3JuZSBjaGFxdWUgc29ydGllIDsgdW5lIHZhbGV1ciBub24gZmluaWUgcmVtZXQgbGUgbW9kdWxlIMOgIHrDqXJvLCBqYW1haXMgbXVldCBwb3VyIHRvdWpvdXJzCiAgICBpZiAoIShNYXRoLmFicyhvWzBdKSArIE1hdGguYWJzKG9bMV0pICsgTWF0aC5hYnMob1syXSkgKyBNYXRoLmFicyhvWzNdKSA8IDgpKSByLnRhbWUobSk7CiAgICBpZiAob3V0cyAmIDEpIHlbc10gPSBvWzBdOwogICAgaWYgKG91dHMgJiAyKSB5W0JMT0NLICsgc10gPSBvWzFdOwogICAgaWYgKG91dHMgJiA0KSB5WzIgKiBCTE9DSyArIHNdID0gb1syXTsKICAgIGlmIChvdXRzICYgOCkgeVszICogQkxPQ0sgKyBzXSA9IG9bM107CiAgfQp9Owpjb25zdCBMT09QUyA9IE9iamVjdC5mcm9tRW50cmllcyhPYmplY3Qua2V5cyhNT0RVTEFSKS5tYXAoKHQpID0+IFt0LCBsb29wZXIoTU9EVUxBUlt0XSldKSk7CgpmdW5jdGlvbiBuZXdNb2R1bGUoaWQsIHQsIGlvKSB7CiAgY29uc3QgbSA9IHsKICAgIGlkLCB0LCBpbywgZjogTU9EVUxBUlt0XSwgbG9vcDogTE9PUFNbdF0sIHN0ZWFkeTogU1RFQURZLmhhcyh0KSwgd2hvbGU6IFdIT0xFW3RdIHx8IG51bGwsIGJsb2NrOiBCTE9DS1NbdF0gfHwgbnVsbCwgY2FsbTogZmFsc2UsIGJlYXQ6IDMsIHN0aWxsOiBmYWxzZSwgYzogMCwgaG9wOiAxLCB0bzogW10sIHRpOiBbXSwgbmVlZDogdHJ1ZSwgc2h1dDogZmFsc2UsIGFzbGVlcDogZmFsc2UsCiAgICBpOiBuZXcgRmxvYXQ2NEFycmF5KDgpLCBxOiBuZXcgRmxvYXQ2NEFycmF5KDEyKSwgcDogbmV3IEZsb2F0NjRBcnJheSgxMiksIG86IG5ldyBGbG9hdDY0QXJyYXkoNCksIHk6IG5ldyBGbG9hdDY0QXJyYXkoNCAqIEJMT0NLKSwgb3V0czogMCwgbGFnOiBuZXcgVWludDhBcnJheSg4KSwgYXQ6IDAsIGdyb3VwOiAwLCBjdXQ6IGZhbHNlLCBkcnk6IG51bGwsCiAgICBzcmM6IG5ldyBBcnJheSg4KS5maWxsKG51bGwpLCBzbzogbmV3IFVpbnQ4QXJyYXkoOCksIHNnOiBuZXcgRmxvYXQ2NEFycmF5KDgpLCBuc3JjOiBuZXcgQXJyYXkoOCkuZmlsbChudWxsKSwgbnNvOiBuZXcgVWludDhBcnJheSg4KSwgbmluOiAwLCBmcm9tOiBuZXcgQXJyYXkoOCkuZmlsbChOT05FKSwgZmFkaW5nOiB0cnVlLCB0dXJuaW5nOiB0cnVlLAogICAgZzogbmV3IFVpbnQ4QXJyYXkoNCksIGt4OiBuZXcgRmxvYXQ2NEFycmF5KDQpLmZpbGwoTmFOKSwga3k6IG5ldyBGbG9hdDY0QXJyYXkoNCksCiAgICBwaDogMCwgYTogdCA9PT0gImRpdiIgfHwgdCA9PT0gImNvdW50IiB8fCB0ID09PSAic2VxIiB8fCB0ID09PSAiZXVjbGlkIiB8fCB0ID09PSAic3NlcSIgfHwgdCA9PT0gImZvcm0iIHx8IHQgPT09ICJzbGZvIiA/IC0xIDogMCwgYjogMCwgZDogMCwgZTogMCwgbjogMCwgazogMCwgdzogMCwgYnVmOiBudWxsLCBsOiBudWxsLAogICAgdjogMCwgZmFzdDogbmV3IEZsb2F0MzJBcnJheShTQ09QRSksIHNsb3c6IG5ldyBGbG9hdDMyQXJyYXkoU0NPUEUpLCBzdzogMCwgc206IDAsIHBrOiAwLCBmdzogMCwgeDogMCwgbGFzdDogMCwgd2FudDogbnVsbCwgZGM6IDAsIGlzRmFzdDogZmFsc2UsCiAgfTsKICBxdWlldChtKTsKICByZXR1cm4gbTsKfQoKY2xhc3MgQ3NNb2R1bGFyIGV4dGVuZHMgQXVkaW9Xb3JrbGV0UHJvY2Vzc29yIHsKICBjb25zdHJ1Y3RvcihvcHRpb25zKSB7CiAgICBzdXBlcigpOwogICAgdGhpcy5tb2RzID0gW107CiAgICB0aGlzLmJ5SWQgPSBuZXcgTWFwKCk7CiAgICB0aGlzLnBsYXkgPSB0cnVlOwogICAgdGhpcy5sZXZlbCA9IDA7CiAgICB0aGlzLmFsaXZlID0gdHJ1ZTsKICAgIHRoaXMudGljayA9IDA7CiAgICB0aGlzLnR1cm4gPSAwOwogICAgdGhpcy5zZXEgPSAwOwogICAgdGhpcy50YWtlID0gIiI7CiAgICB0aGlzLmdyb3VwcyA9IFtdOwogICAgdGhpcy5jdXRzID0gW107CiAgICB0aGlzLmNvdW50ZWQgPSBbXTsKICAgIHRoaXMubmFwcyA9IFtdOwogICAgdGhpcy5uZXh0ID0gbnVsbDsKICAgIHRoaXMucXVldWUgPSBbXTsKICAgIHRoaXMuZGlwID0gMTsKICAgIHRoaXMuaW8gPSB7IGJhbms6IG5ldyBNYXAoKSwgaW46IG51bGwsIG91dDogW10sIGxpbms6IHsgb246IGZhbHNlLCBzZWVuOiBmYWxzZSwgcnVuOiBmYWxzZSwgc3RhcnRzOiAwLCBiZWF0OiAwLCBhdDogMCwgYnBtOiAxMjAsIHBoOiAwLCBzdGVwOiAwIH0gfTsKICAgIHRoaXMucG9ydC5vbm1lc3NhZ2UgPSAoZSkgPT4gdGhpcy5yZWNlaXZlKGUuZGF0YSk7CiAgICBjb25zdCBmaXJzdCA9IG9wdGlvbnMgJiYgb3B0aW9ucy5wcm9jZXNzb3JPcHRpb25zICYmIG9wdGlvbnMucHJvY2Vzc29yT3B0aW9ucy5ncmFwaDsKICAgIGlmIChmaXJzdCkgdGhpcy5yZWNlaXZlKGZpcnN0KTsKICB9CgogIHJlY2VpdmUoZCwgYWdhaW4gPSBmYWxzZSkgewogICAgaWYgKGQgPT09ICJzdG9wIikgdGhpcy5hbGl2ZSA9IGZhbHNlOwogICAgLy8gc29uIHByw6p0IChgZGF0YWApIG91IHBsdXMgZGVtYW5kw6kgcGFyIGxlIGNpcmN1aXQKICAgIGVsc2UgaWYgKGQuayA9PT0gImJhbmsiKSB7CiAgICAgIGlmIChkLmRhdGEpIHRoaXMuaW8uYmFuay5zZXQoZC5rZXksIGQpOwogICAgICBlbHNlIHRoaXMuaW8uYmFuay5kZWxldGUoZC5rZXkpOwogICAgfQogICAgZWxzZSBpZiAoZC5rID09PSAicGxheSIpIHsKICAgICAgaWYgKHRoaXMucGxheSAhPT0gISFkLnYpIHRoaXMubW9kcy5mb3JFYWNoKHF1aWV0KTsKICAgICAgdGhpcy5wbGF5ID0gISFkLnY7CiAgICAgIC8vIGxlIHNvbiBzJ8OpdGVpbnQgZW4gZm9uZHUgOiByaWVuIG5lIHBhcnQgdmVycyBsJ2V4dMOpcmlldXIgcGVuZGFudCBjZSB0ZW1wcwogICAgICB0aGlzLmlvLm91dCA9IHRoaXMucGxheSA/IHRoaXMuaW8ub3V0IHx8IFtdIDogbnVsbDsKICAgIH0gZWxzZSBpZiAoZC5rID09PSAibWlkaSIpIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vZHMpIG1pZGlJbihtLCAuLi5kLmUpOwogICAgZWxzZSBpZiAoZC5rID09PSAibGluayIpIE9iamVjdC5hc3NpZ24odGhpcy5pby5saW5rLCBkLnYpOwogICAgZWxzZSBpZiAoZC5rID09PSAiZ3JhcGgiKSB0aGlzLnN0YWdlKGQpOwogICAgZWxzZSBpZiAodGhpcy5uZXh0ICYmICFhZ2FpbikgewogICAgICAvLyB1biBjaXJjdWl0IGF0dGVuZCBzb24gdG91ciA6IGxlIGdlc3RlIHMnZW50ZW5kIHRvdXQgZGUgc3VpdGUgc3VyIGwnYW5jaWVuLCBldCB2YXVkcmEgYXVzc2kgcG91ciBsZSBub3V2ZWF1CiAgICAgIHRoaXMucXVldWUucHVzaChkKTsKICAgICAgY29uc3QgbSA9IHRoaXMuYnlJZC5nZXQoZC5pZCk7CiAgICAgIGlmIChtICYmIHRoaXMubmV4dC5kLm1vZHMuc29tZSgocykgPT4gcy5pZCA9PT0gZC5pZCAmJiBzLnQgPT09IG0udCkpIHRoaXMucmVjZWl2ZShkLCB0cnVlKTsKICAgIH0KICAgIGVsc2UgaWYgKGQuayA9PT0gInBhcmFtIikgewogICAgICBjb25zdCBtID0gdGhpcy5ieUlkLmdldChkLmlkKTsKICAgICAgaWYgKG0gJiYgZC5pIDwgMTIgJiYgTnVtYmVyLmlzRmluaXRlKGQudikpIHsKICAgICAgICBtLnBbZC5pXSA9IGQudjsKICAgICAgICBtLnR1cm5pbmcgPSB0cnVlOwogICAgICB9CiAgICB9IGVsc2UgaWYgKGQuayA9PT0gInNlbnNlIikgewogICAgICBjb25zdCBtID0gdGhpcy5ieUlkLmdldChkLmlkKTsKICAgICAgaWYgKG0gJiYgbS50ID09PSAibHVtYSIpIHsKICAgICAgICBkLnYuZm9yRWFjaCgodiwgaykgPT4gKG0ucFtrXSA9IHYpKTsKICAgICAgICBtLnR1cm5pbmcgPSB0cnVlOwogICAgICB9CiAgICB9CiAgfQoKICAvKiogUGV0aXQgY2hhbmdlbWVudCA6IHRvdXQgZGUgc3VpdGUuIEdyYW5kIGNoYW5nZW1lbnQgOiBsZXMgbW9kdWxlcyBuZXVmcyBzb250IGNyw6nDqXMgcGV1IMOgIHBldSwgcHVpcyB1biBmb25kdSBicmVmIGJhc2N1bGUuICovCiAgc3RhZ2UoZCkgewogICAgdGhpcy5xdWV1ZSA9IFtdOwogICAgLy8gbm91dmVsbGUgcHJpc2UgOiByaWVuIGRlIGwnYW5jaWVuIGNpcmN1aXQgbmUgc3Vydml0LCBuaSDDqWNob3MgbmkgY29tcHRldXJzCiAgICBjb25zdCBhbmV3ID0gdGhpcy5tb2RzLmxlbmd0aCA+IDAgJiYgKGQudGFrZSB8fCAiIikgIT09IHRoaXMudGFrZTsKICAgIGNvbnN0IHRvZG8gPSBkLm1vZHMuZmlsdGVyKChzKSA9PiB7CiAgICAgIGNvbnN0IG9sZCA9IHRoaXMuYnlJZC5nZXQocy5pZCk7CiAgICAgIHJldHVybiBNT0RVTEFSW3MudF0gJiYgKGFuZXcgfHwgIShvbGQgJiYgb2xkLnQgPT09IHMudCkpOwogICAgfSk7CiAgICAvLyBgYmFyYCA6IGNlIHF1aSBham91dGUgb3UgcmV0aXJlIGRlcyBtb2R1bGVzIGF0dGVuZCBsYSBmaW4gZGUgbGEgbWVzdXJlIChzaXggc2Vjb25kZXMgYXUgcGx1cykKICAgIGNvbnN0IGNsb2NrID0gZC5iYXIgJiYgdGhpcy5wbGF5ICYmIHRoaXMubW9kcy5maW5kKChtKSA9PiBtLnQgPT09ICJjbG9jayIpOwogICAgY29uc3Qga2VwdCA9IG5ldyBTZXQoZC5tb2RzLm1hcCgocykgPT4gcy5pZCkpOwogICAgY29uc3Qgd2FpdCA9IGNsb2NrICYmICh0b2RvLmxlbmd0aCB8fCB0aGlzLm1vZHMuc29tZSgobSkgPT4gIWtlcHQuaGFzKG0uaWQpKSkgPyA2ICogc2FtcGxlUmF0ZSA6IDA7CiAgICBpZiAoIXRoaXMubW9kcy5sZW5ndGggfHwgKHRvZG8ubGVuZ3RoIDw9IFNUQUdFRCAmJiAhd2FpdCAmJiAhYW5ldykpIHsKICAgICAgdGhpcy5uZXh0ID0gbnVsbDsKICAgICAgdGhpcy5ncmFwaChkKTsKICAgICAgcmV0dXJuOwogICAgfQogICAgdGhpcy5uZXh0ID0geyBkLCB0b2RvLCBtYWRlOiBuZXcgTWFwKCksIHdhaXQsIGNsb2NrLCByZWFkeTogZmFsc2UgfTsKICB9CgogIC8qKiBBdmFuY2UgbGEgcHLDqXBhcmF0aW9uIGQndW4gY3JhbiBwYXIgYXBwZWwgZHUgbmF2aWdhdGV1ciAoMiw3IG1zKS4gKi8KICBwcmVwYXJlKCkgewogICAgY29uc3QgeyBkLCB0b2RvLCBtYWRlIH0gPSB0aGlzLm5leHQ7CiAgICBmb3IgKGxldCBsZWZ0ID0gNDsgbGVmdCA+IDAgJiYgdG9kby5sZW5ndGg7IGxlZnQtLSkgewogICAgICBjb25zdCBzID0gdG9kby5wb3AoKTsKICAgICAgY29uc3QgbSA9IG5ld01vZHVsZShzLmlkLCBzLnQsIHRoaXMuaW8pOwogICAgICBpZiAoSEVBVlkuaGFzKHMudCkpIHsKICAgICAgICBzLnAuZm9yRWFjaCgodiwgaykgPT4gKG0ucVtrXSA9IHYpKTsKICAgICAgICBtLmYobSwgbS5pLCBtLnEsIG0ubywgc2FtcGxlUmF0ZSk7CiAgICAgICAgbGVmdC0tOwogICAgICB9CiAgICAgIG1hZGUuc2V0KHMuaWQsIG0pOwogICAgfQogICAgaWYgKHRvZG8ubGVuZ3RoKSByZXR1cm47CiAgICBjb25zdCB7IGNsb2NrIH0gPSB0aGlzLm5leHQ7CiAgICAvLyBiYXNjdWxlIGp1c3RlIGF2YW50IGxlIHByZW1pZXIgdGVtcHMgOiBsZSBmb25kdSBkZXNjZW5kIGF2YW50LCBsZSB0ZW1wcyBmb3J0IHRvbWJlIGRhbnMgbGUgY2lyY3VpdCBuZXVmCiAgICBpZiAoIXRoaXMubmV4dC5yZWFkeSAmJiB0aGlzLm5leHQud2FpdCA+IDApIHsKICAgICAgdGhpcy5uZXh0LndhaXQgLT0gMTI4OwogICAgICBjb25zdCBsZWZ0ID0gKCg0IC0gY2xvY2sucGgpIC8gKGNsb2NrLnFbMF0gLyA2MCkpICogc2FtcGxlUmF0ZTsKICAgICAgdGhpcy5uZXh0LnJlYWR5ID0gbGVmdCA8IHNhbXBsZVJhdGUgKiAwLjAxMiB8fCBsZWZ0ID4gc2FtcGxlUmF0ZSAqIDEzOwogICAgfSBlbHNlIHRoaXMubmV4dC5yZWFkeSA9IHRydWU7CiAgICBpZiAoIXRoaXMubmV4dC5yZWFkeSB8fCAodGhpcy5kaXAgPiAwICYmIHRoaXMubGV2ZWwgPiAwKSkgcmV0dXJuOwogICAgdGhpcy5uZXh0ID0gbnVsbDsKICAgIHRoaXMuZ3JhcGgoZCwgbWFkZSk7CiAgICBjb25zdCBxID0gdGhpcy5xdWV1ZTsKICAgIHRoaXMucXVldWUgPSBbXTsKICAgIGZvciAoY29uc3QgZSBvZiBxKSB0aGlzLnJlY2VpdmUoZSk7CiAgfQoKICBncmFwaChkLCBtYWRlKSB7CiAgICBjb25zdCBhbmV3ID0gKGQudGFrZSB8fCAiIikgIT09IHRoaXMudGFrZTsKICAgIHRoaXMudGFrZSA9IGQudGFrZSB8fCAiIjsKICAgIC8vIHVuZSBub3RlIHRlbnVlIHN1ciB1bmUgbWFjaGluZSBleHRlcm5lIHMnYXJyw6p0ZSBhdmVjIGwnYW5jaWVuIGNpcmN1aXQKICAgIGlmIChhbmV3KSBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb2RzKSBpZiAobS50ID09PSAibm91dCIgJiYgbS5hKSBlbWl0KG0sIDAsIG0uZSwgbS5hIC0gMSk7CiAgICBjb25zdCBieUlkID0gbmV3IE1hcCgpOwogICAgY29uc3QgbW9kcyA9IFtdOwogICAgZm9yIChjb25zdCBzIG9mIGQubW9kcykgewogICAgICBpZiAoIU9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChNT0RVTEFSLCBzLnQpKSBjb250aW51ZTsKICAgICAgY29uc3Qgb2xkID0gdGhpcy5ieUlkLmdldChzLmlkKTsKICAgICAgY29uc3Qga2VlcCA9ICFhbmV3ICYmIG9sZCAmJiBvbGQudCA9PT0gcy50OwogICAgICBjb25zdCBtID0ga2VlcCA/IG9sZCA6IChtYWRlICYmIG1hZGUuZ2V0KHMuaWQpKSB8fCBuZXdNb2R1bGUocy5pZCwgcy50LCB0aGlzLmlvKTsKICAgICAgcy5wLmZvckVhY2goKHYsIGspID0+IHsKICAgICAgICBtLnBba10gPSB2OwogICAgICAgIGlmICgha2VlcCkgbS5xW2tdID0gdjsKICAgICAgfSk7CiAgICAgIG0udiA9IHMudiB8fCAwOwogICAgICBtLnR1cm5pbmcgPSBtLmZhZGluZyA9IHRydWU7CiAgICAgIG0ud2FudCA9IG5ldyBBcnJheSg4KS5maWxsKG51bGwpOwogICAgICBieUlkLnNldChzLmlkLCBtKTsKICAgICAgbW9kcy5wdXNoKG0pOwogICAgfQogICAgZm9yIChjb25zdCBbZnJvbSwgbywgdG8sIGldIG9mIGQuY2FiKSB7CiAgICAgIGNvbnN0IGEgPSBieUlkLmdldChmcm9tKTsKICAgICAgY29uc3QgYiA9IGJ5SWQuZ2V0KHRvKTsKICAgICAgaWYgKGEgJiYgYikgYi53YW50W2ldID0gW2EsIG9dOwogICAgfQogICAgLy8gY2hhbmdlbWVudCBkZSBjw6JibGUgOiBmb25kdSBkZSAzIG1zIHZlcnMgesOpcm8sIGJhc2N1bGUsIHJlbW9udMOpZQogICAgZm9yIChjb25zdCBtIG9mIG1vZHMpIHsKICAgICAgbS5jID0gMDsKICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA4OyBrKyspIHsKICAgICAgICBjb25zdCB3ID0gbS53YW50W2tdOwogICAgICAgIGlmICh3KSBtLmMgfD0gMSA8PCBrOwogICAgICAgIG0ubnNyY1trXSA9IHcgPyB3WzBdIDogbnVsbDsKICAgICAgICBtLm5zb1trXSA9IHcgPyB3WzFdIDogMDsKICAgICAgfQogICAgICBtLm5pbiA9IDg7CiAgICAgIHdoaWxlIChtLm5pbiAmJiAhbS5uc3JjW20ubmluIC0gMV0gJiYgIW0uc3JjW20ubmluIC0gMV0pIG0ubmluLS07CiAgICB9CiAgICAvLyBtb2R1bGUgcmV0aXLDqSA6IHNhIGRlcm5pw6hyZSB2YWxldXIgdGllbnQgbGUgdGVtcHMgZHUgZm9uZHUKICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vZHMpIGlmIChieUlkLmdldChtLmlkKSAhPT0gbSkgZm9yIChsZXQgayA9IDA7IGsgPCA0OyBrKyspIG0ueS5maWxsKG0ueVsoayArIDEpICogQkxPQ0sgLSAxXSwgayAqIEJMT0NLLCAoayArIDEpICogQkxPQ0spOwogICAgdGhpcy5ieUlkID0gYnlJZDsKICAgIHRoaXMuYXJyYW5nZShtb2RzKTsKICAgIHRoaXMuc2VxID0gZC5uIHx8IDA7CiAgfQoKICAvKiogUmFuZ2UgbGVzIG1vZHVsZXMgZGUgbGEgc291cmNlIHZlcnMgbGEgc29ydGllIDsgY2V1eCBxdWkgc2UgYm91Y2xlbnQgZm9ybWVudCB1biBncm91cGUgY2FsY3Vsw6kgw6ljaGFudGlsbG9uIHBhciDDqWNoYW50aWxsb24uICovCiAgYXJyYW5nZShtb2RzKSB7CiAgICBsZXQgZ3JvdXBzID0gdGhpcy5zb3J0KG1vZHMsIE5PQ1VUKTsKICAgIGNvbnN0IGN1dHMgPSBuZXcgU2V0KGdyb3Vwcy5maWx0ZXIoKGcpID0+IGcubGVuZ3RoID4gMSkubWFwKGxvbmdEZWxheSkuZmlsdGVyKEJvb2xlYW4pKTsKICAgIGlmIChjdXRzLnNpemUpIGdyb3VwcyA9IHRoaXMuc29ydChtb2RzLCBjdXRzKTsKICAgIGZvciAoY29uc3QgbSBvZiBtb2RzKSB7CiAgICAgIGNvbnN0IGN1dCA9IGN1dHMuaGFzKG0pOwogICAgICBpZiAoY3V0ICYmICFtLmN1dCkgbS5kcnkgPSBuZXcgRmxvYXQ2NEFycmF5KEJMT0NLKTsKICAgICAgbS5jdXQgPSBjdXQ7CiAgICB9CiAgICB0aGlzLmN1dHMgPSBbLi4uY3V0c107CiAgICB0aGlzLmdyb3VwcyA9IGdyb3VwczsKICAgIHRoaXMubW9kcyA9IGdyb3Vwcy5mbGF0KCk7CiAgICB0aGlzLmNvdW50ZWQgPSB0aGlzLm1vZHMuZmlsdGVyKChtKSA9PiBDT1VOVEVELmhhcyhtLnQpKTsKICAgIHRoaXMubW9kcy5mb3JFYWNoKChtLCBqKSA9PiAobS5hdCA9IGopKTsKICAgIGdyb3Vwcy5mb3JFYWNoKChnLCBqKSA9PiBnLmZvckVhY2goKG0pID0+IChtLmdyb3VwID0gaikpKTsKICAgIGZvciAoY29uc3QgbSBvZiBtb2RzKSB7CiAgICAgIG0ub3V0cyA9IDEgPDwgbS52OwogICAgICBmb3IgKGxldCBrID0gMDsgayA8IDg7IGsrKykgdGhpcy5kZWxheShtLCBrKTsKICAgIH0KICAgIGZvciAoY29uc3QgbSBvZiBtb2RzKSBmb3IgKGxldCBrID0gMDsgayA8IDg7IGsrKykgZm9yIChjb25zdCBbYSwgb10gb2YgW1ttLm5zcmNba10sIG0ubnNvW2tdXSwgW20uc3JjW2tdLCBtLnNvW2tdXV0pIGlmIChhKSBhLm91dHMgfD0gMSA8PCBvOwogICAgZm9yIChjb25zdCBtIG9mIG1vZHMpIGlmIChtLnQgPT09ICJvdXQiKSBtLm91dHMgPSAzOwogICAgdGhpcy5wYWNlKCk7CiAgfQoKICAvKiogR3JvdXBlcyBkZSBtb2R1bGVzLCBkZSBsYSBzb3VyY2UgdmVycyBsYSBzb3J0aWUuIEwnZW50csOpZSBkZXMgcmV0YXJkcyBkZSBgY3V0c2AgbmUgY29tcHRlIHBhcyA6IGVsbGUgZXN0IMOpY3JpdGUgZW4gZmluIGRlIGJsb2MuICovCiAgc29ydChtb2RzLCBjdXRzKSB7CiAgICBjb25zdCBncm91cHMgPSBbXTsKICAgIGNvbnN0IHNlZW4gPSBuZXcgTWFwKCk7CiAgICBjb25zdCBvcGVuID0gW107CiAgICBsZXQgY291bnQgPSAwOwogICAgY29uc3QgdmlzaXQgPSAobSkgPT4gewogICAgICBjb25zdCBtZSA9IHsgbG93OiBjb3VudCwgbjogY291bnQrKywgb246IHRydWUgfTsKICAgICAgc2Vlbi5zZXQobSwgbWUpOwogICAgICBvcGVuLnB1c2gobSk7CiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgODsgaysrKSB7CiAgICAgICAgY29uc3Qgc3JjID0gbS5uc3JjW2tdOwogICAgICAgIGlmICghc3JjIHx8IGxhdGUobSwgaykgfHwgKGsgPT09IDAgJiYgY3V0cy5oYXMobSkpKSBjb250aW51ZTsKICAgICAgICBjb25zdCBpdCA9IHNlZW4uZ2V0KHNyYyk7CiAgICAgICAgaWYgKCFpdCkgbWUubG93ID0gTWF0aC5taW4obWUubG93LCB2aXNpdChzcmMpLmxvdyk7CiAgICAgICAgZWxzZSBpZiAoaXQub24pIG1lLmxvdyA9IE1hdGgubWluKG1lLmxvdywgaXQubik7CiAgICAgIH0KICAgICAgaWYgKG1lLmxvdyA9PT0gbWUubikgewogICAgICAgIGNvbnN0IGcgPSBbXTsKICAgICAgICBsZXQgeDsKICAgICAgICBkbyB7CiAgICAgICAgICB4ID0gb3Blbi5wb3AoKTsKICAgICAgICAgIHNlZW4uZ2V0KHgpLm9uID0gZmFsc2U7CiAgICAgICAgICBnLnB1c2goeCk7CiAgICAgICAgfSB3aGlsZSAoeCAhPT0gbSk7CiAgICAgICAgZ3JvdXBzLnB1c2goZy5zb3J0KChhLCBiKSA9PiBtb2RzLmluZGV4T2YoYSkgLSBtb2RzLmluZGV4T2YoYikpKTsKICAgICAgfQogICAgICByZXR1cm4gbWU7CiAgICB9OwogICAgZm9yIChjb25zdCBtIG9mIG1vZHMpIGlmICghc2Vlbi5oYXMobSkpIHZpc2l0KG0pOwogICAgcmV0dXJuIGdyb3VwczsKICB9CgogIC8qKiBDaG9pc2l0IGxhIGNhZGVuY2UgZGUgY2hhcXVlIG1vZHVsZSwgZXQgcXVpIMOpY291dGUgY2V1eCBxdWkgcGV1dmVudCBkb3JtaXIuICovCiAgcGFjZSgpIHsKICAgIGNvbnN0IG1vZHMgPSB0aGlzLm1vZHM7CiAgICBjb25zdCBlYWNoID0gKG0sIGYpID0+IHsKICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA4OyBrKyspIHsKICAgICAgICBpZiAobS5uc3JjW2tdKSBmKG0ubnNyY1trXSwgayk7CiAgICAgICAgaWYgKG0uc3JjW2tdICYmIG0uc3JjW2tdICE9PSBtLm5zcmNba10pIGYobS5zcmNba10sIGspOwogICAgICB9CiAgICB9OwogICAgZm9yIChjb25zdCBtIG9mIG1vZHMpIG0udG8gPSBbXTsKICAgIGZvciAoY29uc3QgbSBvZiBtb2RzKSBtLnRpID0gW107CiAgICBmb3IgKGNvbnN0IG0gb2YgbW9kcykgZWFjaChtLCAoYSwgaykgPT4gKGEudG8ucHVzaChtKSwgYS50aS5wdXNoKGspKSk7CiAgICBjb25zdCBob3AgPSBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IG0gb2YgbW9kcykgewogICAgICBsZXQgc2xvdyA9IFNMT1cuaGFzKG0udCkgJiYgdGhpcy5ncm91cHNbbS5ncm91cF0ubGVuZ3RoID09PSAxOwogICAgICBpZiAoc2xvdykgZWFjaChtLCAoYSwgaykgPT4gewogICAgICAgIGlmICghbGF0ZShtLCBrKSAmJiAoaG9wLmdldChhKSB8fCBhLmhvcCkgPT09IDEgJiYgIShhLnQgPT09ICJub2lzZSIgPyBTQU1QTEVEW20udF0gOiAoU0FNUExFRFttLnRdIHx8IDApICYgKDEgPDwgaykpKSBzbG93ID0gZmFsc2U7CiAgICAgIH0pOwogICAgICBob3Auc2V0KG0sIHNsb3cgPyBCTE9DSyA6IDEpOwogICAgfQogICAgLy8gdW4gYnJ1aXQgc2V1bGVtZW50IMOpY2hhbnRpbGxvbm7DqSBuJ2EgcGFzIGJlc29pbiBkJ2FsbGVyIHZpdGUKICAgIGZvciAoY29uc3QgbSBvZiBtb2RzKSBpZiAobS50ID09PSAibm9pc2UiICYmIG0udG8ubGVuZ3RoICYmIG0udG8uZXZlcnkoKGIpID0+IGhvcC5nZXQoYikgPiAxKSkgaG9wLnNldChtLCBCTE9DSyk7CiAgICBmb3IgKGNvbnN0IFttLCBoXSBvZiBob3ApIHsKICAgICAgaWYgKG0uaG9wICE9PSBoKSB7CiAgICAgICAgLy8gY29tcHRldXJzIGV0IGNvZWZmaWNpZW50cyBjb21wdGVudCBlbiBwYXMgOiByZW1pcyDDoCBsJ8OpY2hlbGxlCiAgICAgICAgbS5reC5maWxsKE5hTik7CiAgICAgICAgbS5uID0gTWF0aC5jZWlsKChtLm4gKiBtLmhvcCkgLyBoKTsKICAgICAgICBpZiAobS50ID09PSAidGRlbCIgfHwgbS50ID09PSAiZWRnZSIpIG0uayA9IE1hdGguY2VpbCgobS5rICogbS5ob3ApIC8gaCk7CiAgICAgICAgbS5ob3AgPSBoOwogICAgICB9CiAgICB9CiAgICBmb3IgKGNvbnN0IG0gb2YgbW9kcykgewogICAgICBtLnN0aWxsID0gZmFsc2U7CiAgICAgIG0uY2FsbSA9IHRydWU7CiAgICAgIGZvciAoY29uc3QgayBvZiBbMSwgMl0pIGZvciAoY29uc3QgYSBvZiBbbS5uc3JjW2tdLCBtLnNyY1trXV0pIGlmIChhICYmIGEuaG9wID09PSAxKSBtLmNhbG0gPSBmYWxzZTsKICAgIH0KICAgIHRoaXMubmFwcyA9IG1vZHMuZmlsdGVyKChtKSA9PiBtLmhvcCA9PT0gMSAmJiBEUk9XU1kuaGFzKG0udCkgJiYgdGhpcy5ncm91cHNbbS5ncm91cF0ubGVuZ3RoID09PSAxKS5yZXZlcnNlKCk7CiAgICBmb3IgKGNvbnN0IG0gb2YgbW9kcykgewogICAgICBtLm5lZWQgPSB0cnVlOwogICAgICBtLnNodXQgPSBtLmFzbGVlcCA9IGZhbHNlOwogICAgfQogIH0KCiAgLyoqIFZvaXggZmVybcOpZSBwYXIgc29uIGFtcGxpZmljYXRldXIgOiBjZSBxdWkgbidhbGltZW50ZSBxdSdlbGxlIHNlIHJlcG9zZS4gKi8KICBuYXAoKSB7CiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5uYXBzKSB7CiAgICAgIGxldCBuZWVkID0gZmFsc2U7CiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgbS50by5sZW5ndGggJiYgIW5lZWQ7IGsrKykgbmVlZCA9IG0udG9ba10ubmVlZCAmJiAhKG0udG9ba10uc2h1dCAmJiBtLnRpW2tdID09PSAwKTsKICAgICAgbS5uZWVkID0gbmVlZCB8fCAhbS50by5sZW5ndGggfHwgbS5mYWRpbmc7CiAgICAgIGNvbnN0IGdhdGUgPSBtLnQgPT09ICJ2Y2EiIHx8IG0udCA9PT0gImxwZyI7CiAgICAgIGlmIChnYXRlKSB7CiAgICAgICAgY29uc3QgdiA9IG0uYyAmIDIgPyBtLmZyb21bMV1bbS5zb1sxXSAqIEJMT0NLICsgQkxPQ0sgLSAxXSA6IDA7CiAgICAgICAgbS5zaHV0ID0gIW0uZmFkaW5nICYmIChtLnQgPT09ICJ2Y2EiID8gKG0uYyAmIDIpID4gMCAmJiBNYXRoLmFicyh2KSA8IDFlLTQgOiBtLmUgPCAxZS00ICYmIHYgKyBtLnFbMF0gPCAxZS00KTsKICAgICAgfQogICAgICBjb25zdCBhc2xlZXAgPSAhbS5uZWVkIHx8IG0uc2h1dDsKICAgICAgaWYgKGFzbGVlcCAmJiAhbS5hc2xlZXApIHsKICAgICAgICBtLnkuZmlsbCgwKTsKICAgICAgICBtLm8uZmlsbCgwKTsKICAgICAgfQogICAgICBtLmFzbGVlcCA9IGFzbGVlcDsKICAgIH0KICB9CgogIC8qKiBEYW5zIHVuZSBib3VjbGUsIHVuIG1vZHVsZSBwbHVzIGxvaW4gZGFucyBsJ29yZHJlIGVzdCBsdSBhdmVjIHVuIMOpY2hhbnRpbGxvbiBkZSByZXRhcmQuICovCiAgZGVsYXkobSwgaykgewogICAgY29uc3QgYSA9IG0uc3JjW2tdOwogICAgbS5sYWdba10gPSBhICYmIHRoaXMuYnlJZC5nZXQoYS5pZCkgPT09IGEgJiYgYS5ncm91cCA9PT0gbS5ncm91cCAmJiBhLmF0ID49IG0uYXQgPyAxIDogMDsKICB9CgogIC8qKiBDYWxjdWxlIHVuIG1vZHVsZSwgw6ljaGFudGlsbG9ucyBgc2Agw6AgYGVuZGAuICovCiAgcnVuKG0sIHMsIGVuZCwgZmFkZSkgewogICAgaWYgKG0uYXNsZWVwKSByZXR1cm47CiAgICBpZiAobS5ob3AgPiAxKSByZXR1cm4gdGhpcy5ydW5TbG93KG0sIGZhZGUpOwogICAgaWYgKG0uY3V0KSByZXR1cm4gdGhpcy5yZWFkRGVsYXkobSk7CiAgICBpZiAobS53aG9sZSAmJiAhbS5mYWRpbmcgJiYgZW5kIC0gcyA9PT0gQkxPQ0spIHJldHVybiBtLndob2xlKG0sIG0uZnJvbSwgbS5xLCBtLnkpOwogICAgaWYgKG0uYmxvY2sgJiYgIW0uZmFkaW5nICYmIGVuZCAtIHMgPT09IEJMT0NLKSByZXR1cm4gbS5ibG9jayh0aGlzLCBtKTsKICAgIGlmICghbS5mYWRpbmcgJiYgbS5sb29wKSByZXR1cm4gbS5sb29wKHRoaXMsIG0sIHMsIGVuZCk7CiAgICBjb25zdCB7IGk6IHgsIHEsIG8sIHksIGYsIG91dHMgfSA9IG07CiAgICBmb3IgKDsgcyA8IGVuZDsgcysrKSB7CiAgICAgIGlmIChtLmZhZGluZykgdGhpcy5jcm9zcyhtLCBmYWRlLCBzKTsKICAgICAgZWxzZSBmb3IgKGxldCBrID0gMDsgayA8IG0ubmluOyBrKyspIHhba10gPSBtLmZyb21ba11bbS5zb1trXSAqIEJMT0NLICsgKChzIC0gbS5sYWdba10pICYgKEJMT0NLIC0gMSkpXTsKICAgICAgZihtLCB4LCBxLCBvLCBzYW1wbGVSYXRlKTsKICAgICAgLy8gYm9ybmUgY2hhcXVlIHNvcnRpZSA7IHVuZSB2YWxldXIgbm9uIGZpbmllIHJlbWV0IGxlIG1vZHVsZSDDoCB6w6lybywgamFtYWlzIG11ZXQgcG91ciB0b3Vqb3VycwogICAgICBpZiAoIShNYXRoLmFicyhvWzBdKSArIE1hdGguYWJzKG9bMV0pICsgTWF0aC5hYnMob1syXSkgKyBNYXRoLmFicyhvWzNdKSA8IDgpKSB0aGlzLnRhbWUobSk7CiAgICAgIGlmIChvdXRzICYgMSkgeVtzXSA9IG9bMF07CiAgICAgIGlmIChvdXRzICYgMikgeVtCTE9DSyArIHNdID0gb1sxXTsKICAgICAgaWYgKG91dHMgJiA0KSB5WzIgKiBCTE9DSyArIHNdID0gb1syXTsKICAgICAgaWYgKG91dHMgJiA4KSB5WzMgKiBCTE9DSyArIHNdID0gb1szXTsKICAgIH0KICB9CgogIC8qKiBEw6lidXQgZGUgYmxvYyBkJ3VuIHJldGFyZCBxdWkgb3V2cmUgdW5lIGJvdWNsZSA6IHNldWxlbWVudCBjZSBxdWkgZXN0IGTDqWrDoCBlbiBtw6ltb2lyZS4gKi8KICByZWFkRGVsYXkobSkgewogICAgY29uc3QgeyBxLCB5LCBkcnkgfSA9IG07CiAgICBjb25zdCBiID0gYnVmKG0sIDEzMTA3Mik7CiAgICBjb25zdCBjdiA9IG0ubmluID4gMSA/IG0uZnJvbVsxXSA6IE5PTkU7CiAgICBjb25zdCBhdCA9IG0uc29bMV0gKiBCTE9DSzsKICAgIGNvbnN0IGcgPSBtLmZhZGluZyA/IG0uc2dbMV0gOiAxOwogICAgZm9yIChsZXQgcyA9IDA7IHMgPCBCTE9DSzsgcysrKSB7CiAgICAgIGNvbnN0IHQgPSBjbGFtcChxWzBdICogcDIobSwgMCwgY3ZbYXQgKyBzXSAqIGcpICogc2FtcGxlUmF0ZSwgQkxPQ0sgKyAyLCAxMzEwNzApOwogICAgICBtLmQgPSBtLmQgPT09IDAgPyB0IDogTWF0aC5tYXgoQkxPQ0sgKyAyLCBtLmQgKyAodCAtIG0uZCkgKiAwLjAwMDYpOwogICAgICBjb25zdCB2ID0gcmVhZEF0KGIsIChtLncgKyBzKSAmIDEzMTA3MSwgbS5kKTsKICAgICAgeVtzXSA9IHY7CiAgICAgIHlbQkxPQ0sgKyBzXSA9IGRyeVtzXSAqICgxIC0gcVsyXSkgKyB2ICogcVsyXTsKICAgIH0KICAgIG0ub1swXSA9IHlbQkxPQ0sgLSAxXTsKICAgIG0ub1sxXSA9IHlbMiAqIEJMT0NLIC0gMV07CiAgfQoKICAvKiogRmluIGRlIGJsb2MgOiBsZSBzb24gcmV2ZW51IHBhciBsYSBib3VjbGUgZW50cmUgZGFucyBsZSByZXRhcmQuICovCiAgd3JpdGVEZWxheShtLCBmYWRlKSB7CiAgICBjb25zdCB7IGk6IHgsIHEsIHksIGRyeSB9ID0gbTsKICAgIGNvbnN0IGIgPSBidWYobSwgMTMxMDcyKTsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgewogICAgICBpZiAobS5mYWRpbmcpIHRoaXMuY3Jvc3MobSwgZmFkZSwgcyk7CiAgICAgIGVsc2UgeFswXSA9IG0uZnJvbVswXVttLnNvWzBdICogQkxPQ0sgKyBzXTsKICAgICAgY29uc3QgdiA9IE1hdGguYWJzKHhbMF0pIDwgOCA/IHhbMF0gOiAwOwogICAgICBkcnlbc10gPSB2OwogICAgICBiW20ud10gPSBzb2Z0Q2xpcCgodiArIHlbc10gKiBxWzFdKSAqIDAuNSkgKiAyOwogICAgICBtLncgPSAobS53ICsgMSkgJiAxMzEwNzE7CiAgICB9CiAgfQoKICAvKiogVW4gcGFzIHBvdXIgdG91dCBsZSBibG9jIDsgbGVzIHNvcnRpZXMgcmVqb2lnbmVudCBsYSBub3V2ZWxsZSB2YWxldXIgZW4gbGlnbmUgZHJvaXRlLiAqLwogIHJ1blNsb3cobSwgZmFkZSkgewogICAgY29uc3QgeyBpOiB4LCBvLCB5LCBmcm9tLCBzbywgbmluLCBvdXRzIH0gPSBtOwogICAgY29uc3QgbGFzdCA9IEJMT0NLIC0gMTsKICAgIGlmIChtLmZhZGluZykgdGhpcy5jcm9zcyhtLCBmYWRlICogQkxPQ0ssIGxhc3QpOwogICAgZWxzZSB7CiAgICAgIGxldCBzYW1lID0gbS5zdGlsbCAmJiAhbS50dXJuaW5nOwogICAgICBmb3IgKGxldCBrID0gMDsgayA8IG5pbjsgaysrKSB7CiAgICAgICAgY29uc3QgdiA9IGZyb21ba11bc29ba10gKiBCTE9DSyArIGxhc3RdOwogICAgICAgIGlmICh2ICE9PSB4W2tdKSB7CiAgICAgICAgICB4W2tdID0gdjsKICAgICAgICAgIHNhbWUgPSBmYWxzZTsKICAgICAgICB9CiAgICAgIH0KICAgICAgaWYgKHNhbWUpIHJldHVybjsKICAgIH0KICAgIGxldCBtb3ZlZCA9IG0uZmFkaW5nIHx8IG0udHVybmluZzsKICAgIG0uZihtLCB4LCBtLnEsIG8sIHNhbXBsZVJhdGUgLyBCTE9DSyk7CiAgICBpZiAoIShNYXRoLmFicyhvWzBdKSArIE1hdGguYWJzKG9bMV0pICsgTWF0aC5hYnMob1syXSkgKyBNYXRoLmFicyhvWzNdKSA8IDgpKSB0aGlzLnRhbWUobSk7CiAgICBmb3IgKGxldCBrID0gMDsgayA8IDQ7IGsrKykgewogICAgICBpZiAoIShvdXRzICYgKDEgPDwgaykpKSBjb250aW51ZTsKICAgICAgY29uc3QgYXQgPSBrICogQkxPQ0s7CiAgICAgIGNvbnN0IHYgPSBvW2tdOwogICAgICBjb25zdCBmcm9tMCA9IHlbYXQgKyBsYXN0XTsKICAgICAgaWYgKGZyb20wID09PSB2KSB7CiAgICAgICAgaWYgKHlbYXRdICE9PSB2KSB7CiAgICAgICAgICB5LmZpbGwodiwgYXQsIGF0ICsgQkxPQ0spOwogICAgICAgICAgbW92ZWQgPSB0cnVlOwogICAgICAgIH0KICAgICAgfSBlbHNlIHsKICAgICAgICBtb3ZlZCA9IHRydWU7CiAgICAgICAgY29uc3QgZCA9ICh2IC0gZnJvbTApIC8gQkxPQ0s7CiAgICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCBsYXN0OyBzKyspIHlbYXQgKyBzXSA9IGZyb20wICsgZCAqIChzICsgMSk7CiAgICAgICAgeVthdCArIGxhc3RdID0gdjsKICAgICAgfQogICAgfQogICAgbS5zdGlsbCA9IG0uc3RlYWR5ICYmICFtb3ZlZDsKICB9CgogIC8qKiBIb3Jsb2dlIHJlw6d1ZSA6IHBvc2l0aW9uIGF1IGTDqWJ1dCBkdSBibG9jLCByYXBwcm9jaMOpZSBlbiBkb3VjZXVyIGRlIGNlbGxlIGFubm9uY8OpZSAobGVzIG1lc3NhZ2VzIGFycml2ZW50IGF2ZWMgdW4gcGV1IGRlIGdpZ3VlKS4gKi8KICBmb2xsb3cobikgewogICAgY29uc3QgayA9IHRoaXMuaW8ubGluazsKICAgIGlmICghay5ydW4pIHJldHVybiB2b2lkIChrLnN0ZXAgPSAwKTsKICAgIGNvbnN0IGluYyA9IGsuYnBtIC8gNjAgLyBzYW1wbGVSYXRlOwogICAgay5waCArPSBrLnN0ZXAgKiBuOwogICAgY29uc3Qgd2FudCA9IGsuYmVhdCArICgoY3VycmVudFRpbWUgLSBrLmF0KSAqIGsuYnBtKSAvIDYwOwogICAgY29uc3QgZ2FwID0gd2FudCAtIGsucGg7CiAgICBpZiAoay5mcmVzaCB8fCBNYXRoLmFicyhnYXApID4gMC4yKSB7CiAgICAgIGsucGggPSB3YW50OwogICAgICBrLnN0ZXAgPSBpbmM7CiAgICAgIGsuZnJlc2ggPSBmYWxzZTsKICAgIH0gZWxzZSBrLnN0ZXAgPSBNYXRoLm1heCgwLCBpbmMgKyBnYXAgLyAoMC4xNSAqIHNhbXBsZVJhdGUpKTsKICB9CgogIHByb2Nlc3MoaW5wdXRzLCBvdXRwdXRzKSB7CiAgICBjb25zdCBvdXQgPSBvdXRwdXRzWzBdOwogICAgdGhpcy5pby5pbiA9IGlucHV0c1swXSAmJiBpbnB1dHNbMF0ubGVuZ3RoID8gaW5wdXRzWzBdIDogbnVsbDsKICAgIHRoaXMuZm9sbG93KG91dFswXS5sZW5ndGgpOwogICAgZm9yIChjb25zdCBtIG9mIHRoaXMuY291bnRlZCkgbS5rID0gMDsKICAgIGlmICh0aGlzLm5leHQpIHRoaXMucHJlcGFyZSgpOwogICAgY29uc3QgTCA9IG91dFswXTsKICAgIGNvbnN0IFIgPSBvdXRbMV0gfHwgb3V0WzBdOwogICAgY29uc3QgbW9kcyA9IHRoaXMubW9kczsKICAgIGNvbnN0IG4gPSBMLmxlbmd0aDsKICAgIGNvbnN0IGdvYWwgPSB0aGlzLnBsYXkgPyAxIDogMDsKICAgIGlmICghZ29hbCAmJiB0aGlzLmxldmVsIDwgMWUtNCkgewogICAgICB0aGlzLmxldmVsID0gMDsKICAgICAgcmV0dXJuIHRoaXMuYWxpdmU7CiAgICB9CiAgICBjb25zdCBvdXRzID0gbW9kcy5maWx0ZXIoKG0pID0+IG0udCA9PT0gIm91dCIpOwogICAgY29uc3QgZmFkZSA9IDEgLyAoc2FtcGxlUmF0ZSAqIDAuMDAzKTsKICAgIGZvciAobGV0IGJhc2UgPSAwOyBiYXNlIDwgbjsgYmFzZSArPSBCTE9DSykgewogICAgICBmb3IgKGxldCBqID0gMDsgaiA8IG1vZHMubGVuZ3RoOyBqKyspIGlmIChtb2RzW2pdLnR1cm5pbmcpIHRoaXMuc21vb3RoKG1vZHNbal0pOwogICAgICB0aGlzLmlvLmF0ID0gYmFzZTsKICAgICAgdGhpcy5uYXAoKTsKICAgICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ3JvdXBzKSB7CiAgICAgICAgaWYgKGcubGVuZ3RoID09PSAxKSB0aGlzLnJ1bihnWzBdLCAwLCBCTE9DSywgZmFkZSk7CiAgICAgICAgZWxzZSBmb3IgKGxldCBzID0gMDsgcyA8IEJMT0NLOyBzKyspIGZvciAobGV0IGogPSAwOyBqIDwgZy5sZW5ndGg7IGorKykgdGhpcy5ydW4oZ1tqXSwgcywgcyArIDEsIGZhZGUpOwogICAgICB9CiAgICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmN1dHMpIHRoaXMud3JpdGVEZWxheShtLCBmYWRlKTsKICAgICAgLy8gY2lyY3VpdCBwcsOqdCA6IGRlc2NlbnRlIGVuIDggbXMsIGJhc2N1bGUsIHJlbW9udMOpZSBlbiAyMCBtcwogICAgICBjb25zdCBzbG9wZSA9IHRoaXMubmV4dCAmJiB0aGlzLm5leHQucmVhZHkgPyAtMSAvIChzYW1wbGVSYXRlICogMC4wMDgpIDogMSAvIChzYW1wbGVSYXRlICogMC4wMik7CiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgQkxPQ0s7IHMrKykgewogICAgICAgIHRoaXMubGV2ZWwgKz0gKGdvYWwgLSB0aGlzLmxldmVsKSAqIDAuMDAyOwogICAgICAgIHRoaXMuZGlwID0gY2xhbXAodGhpcy5kaXAgKyBzbG9wZSwgMCwgMSk7CiAgICAgICAgY29uc3QgZyA9IHRoaXMubGV2ZWwgKiB0aGlzLmRpcDsKICAgICAgICAvLyBwbHVzaWV1cnMgbW9kdWxlcyBPVVQgOiBpbHMgcydham91dGVudCwgY2hhY3VuIGF2ZWMgc2EgcHJvcHJlIHNhdHVyYXRpb24KICAgICAgICBsZXQgbCA9IDA7CiAgICAgICAgbGV0IHIgPSAwOwogICAgICAgIGZvciAobGV0IGogPSAwOyBqIDwgb3V0cy5sZW5ndGg7IGorKykgewogICAgICAgICAgbCArPSBvdXRzW2pdLnlbc107CiAgICAgICAgICByICs9IG91dHNbal0ueVtCTE9DSyArIHNdOwogICAgICAgIH0KICAgICAgICBMW2Jhc2UgKyBzXSA9IGwgKiBnOwogICAgICAgIGlmIChSICE9PSBMKSBSW2Jhc2UgKyBzXSA9IHIgKiBnOwogICAgICB9CiAgICAgIGZvciAobGV0IGogPSAwOyBqIDwgbW9kcy5sZW5ndGg7IGorKykgewogICAgICAgIGNvbnN0IG0gPSBtb2RzW2pdOwogICAgICAgIGlmIChtLmhvcCA+IDEgfHwgbS5hc2xlZXApIHsKICAgICAgICAgIC8vIHRlbnNpb24gbGVudGUgOiB1biByZWxldsOpIHRvdXMgbGVzIHF1YXRyZSBibG9jcyBzdWZmaXQsIGNoYWN1biBzb24gdG91cgogICAgICAgICAgaWYgKCgoKGJhc2UgLyBCTE9DSykgfCAwKSAmIDMpID09PSAoaiAmIDMpKSB0aGlzLnNjb3BlKG0sIEJMT0NLIC0gMSwgQkxPQ0spOwogICAgICAgIH0KICAgICAgICAvLyBjb3VyYmUgZCd1biBzb24gZMOpasOgIGNvbXBsw6h0ZSBwb3VyIGNldCBlbnZvaSA6IHBsdXMgcmllbiDDoCByZWxldmVyCiAgICAgICAgLy8gZXQgbGVzIHNvbnMgc2UgcmVsYWllbnQgOiB1biBlbnZvaSBzdXIgdHJvaXMgY2hhY3VuCiAgICAgICAgZWxzZSBpZiAobS5pc0Zhc3QgPyAoaiArIHRoaXMudHVybikgJSAzID09PSAwICYmIChtLmZ3IDwgU0NPUEUgfHwgbS54IDwgMikgOiB0cnVlKSBmb3IgKGxldCBzID0gMDsgcyA8IEJMT0NLOyBzICs9IDQpIHRoaXMuc2NvcGUobSwgcywgMSk7CiAgICAgIH0KICAgIH0KICAgIGlmICh0aGlzLmlvLm91dCAmJiB0aGlzLmlvLm91dC5sZW5ndGgpIHsKICAgICAgdGhpcy5wb3J0LnBvc3RNZXNzYWdlKHsgaWRzOiBbXSwgZXY6IHRoaXMuaW8ub3V0LCB0OiBjdXJyZW50VGltZSwgc3I6IHNhbXBsZVJhdGUgfSk7CiAgICAgIHRoaXMuaW8ub3V0ID0gW107CiAgICB9CiAgICBpZiAoKyt0aGlzLnRpY2sgJSA1ID09PSAwKSB0aGlzLnNlbmRDdigpOwogICAgaWYgKHRoaXMudGljayA+PSAxNSkgewogICAgICB0aGlzLnRpY2sgPSAwOwogICAgICB0aGlzLnNlbmQoKTsKICAgIH0KICAgIHJldHVybiB0aGlzLmFsaXZlOwogIH0KCiAgc21vb3RoKG0pIHsKICAgIGxldCBsZWZ0ID0gZmFsc2U7CiAgICBmb3IgKGxldCBrID0gMDsgayA8IDEyOyBrKyspIHsKICAgICAgY29uc3QgZSA9IG0ucFtrXSAtIG0ucVtrXTsKICAgICAgaWYgKGUgPT09IDApIGNvbnRpbnVlOwogICAgICBpZiAoTWF0aC5hYnMoZSkgPCAxZS01KSBtLnFba10gPSBtLnBba107CiAgICAgIGVsc2UgewogICAgICAgIG0ucVtrXSArPSBlICogMC4xNTQ7CiAgICAgICAgbGVmdCA9IHRydWU7CiAgICAgIH0KICAgIH0KICAgIG0udHVybmluZyA9IGxlZnQ7CiAgfQoKICAvKiogQ8OiYmxlcyBlbiB0cmFpbiBkZSBjaGFuZ2VyIDogZm9uZHUgZGUgbCdhbmNpZW4gdmVycyB6w6lybywgYmFzY3VsZSwgbW9udMOpZSBkdSBub3V2ZWF1LiAqLwogIGNyb3NzKG0sIGZhZGUsIHMpIHsKICAgIGxldCBsZWZ0ID0gZmFsc2U7CiAgICBmb3IgKGxldCBrID0gMDsgayA8IG0ubmluOyBrKyspIHsKICAgICAgaWYgKG0uc3JjW2tdICE9PSBtLm5zcmNba10gfHwgbS5zb1trXSAhPT0gbS5uc29ba10pIHsKICAgICAgICBsZWZ0ID0gdHJ1ZTsKICAgICAgICBtLnNnW2tdIC09IGZhZGU7CiAgICAgICAgaWYgKCFtLnNyY1trXSB8fCBtLnNnW2tdIDw9IDApIHsKICAgICAgICAgIG0uc3JjW2tdID0gbS5uc3JjW2tdOwogICAgICAgICAgbS5zb1trXSA9IG0ubnNvW2tdOwogICAgICAgICAgbS5mcm9tW2tdID0gbS5zcmNba10gPyBtLnNyY1trXS55IDogTk9ORTsKICAgICAgICAgIHRoaXMuZGVsYXkobSwgayk7CiAgICAgICAgICBtLnNnW2tdID0gMDsKICAgICAgICB9CiAgICAgIH0gZWxzZSBpZiAobS5zcmNba10gJiYgbS5zZ1trXSA8IDEpIHsKICAgICAgICBtLnNnW2tdID0gTWF0aC5taW4oMSwgbS5zZ1trXSArIGZhZGUpOwogICAgICAgIGxlZnQgPSB0cnVlOwogICAgICB9CiAgICAgIG0uaVtrXSA9IG0uZnJvbVtrXVttLnNvW2tdICogQkxPQ0sgKyAoKHMgLSBtLmxhZ1trXSkgJiAoQkxPQ0sgLSAxKSldICogbS5zZ1trXTsKICAgIH0KICAgIG0uZmFkaW5nID0gbGVmdDsKICB9CgogIHRhbWUobSkgewogICAgZm9yIChsZXQgayA9IDA7IGsgPCA0OyBrKyspIHsKICAgICAgY29uc3QgdiA9IG0ub1trXTsKICAgICAgaWYgKHYgPiAtOCAmJiB2IDwgOCkgY29udGludWU7CiAgICAgIG0ub1trXSA9IHYgPiAwID8gOCA6IHYgPCAwID8gLTggOiAwOwogICAgICBpZiAodiAhPT0gdikgewogICAgICAgIG0uYSA9IG0uYiA9IG0uZCA9IG0uZSA9IG0ucGggPSAwOwogICAgICAgIGlmIChtLmJ1ZikgbS5idWYuZmlsbCgwKTsKICAgICAgICBtLmwgPSBudWxsOwogICAgICB9CiAgICB9CiAgfQoKICAvKiogw4ljcmFuIGRlIGZhw6dhZGUgOiB0cmFjZSByYXBpZGUgKH41IG1zLCBjYWzDqWUgc3VyIHVuIGZyb250KSBvdSBsZW50ZSAofjIgcywgY3LDqnRlcykuICovCiAgc2NvcGUobSwgYXQsIHcpIHsKICAgIGNvbnN0IHYgPSBtLnlbbS52ICogQkxPQ0sgKyBhdF07CiAgICBtLmRjICs9ICh2IC0gbS5kYykgKiAwLjAwMjsKICAgIGNvbnN0IHMgPSB2ID4gbS5kYyA/IDEgOiAwOwogICAgaWYgKHMgJiYgIW0ubGFzdCkgewogICAgICBtLngrKzsKICAgICAgaWYgKG0uZncgPj0gU0NPUEUpIG0uZncgPSAtMTsKICAgIH0KICAgIG0ubGFzdCA9IHM7CiAgICBpZiAobS5mdyA9PT0gLTEpIG0uZncgPSAwOwogICAgaWYgKG0uZncgPCBTQ09QRSkgbS5mYXN0W20uZncrK10gPSB2OwogICAgaWYgKE1hdGguYWJzKHYpID49IE1hdGguYWJzKG0ucGspKSBtLnBrID0gdjsKICAgIGlmICgobS5zbSArPSB3KSA+PSAzNzUpIHsKICAgICAgbS5zbSA9IDA7CiAgICAgIG0uc2xvd1ttLnN3XSA9IG0ucGs7CiAgICAgIG0ucGsgPSAwOwogICAgICBtLnN3ID0gKG0uc3cgKyAxKSAlIFNDT1BFOwogICAgfQogIH0KCiAgLyoqIFRlbnNpb25zIGRlcyBtb2R1bGVzIGQnaW1hZ2UgKH43NSBmb2lzIHBhciBzZWNvbmRlKS4gKi8KICBzZW5kQ3YoKSB7CiAgICBjb25zdCBsaXN0ID0gdGhpcy5tb2RzLmZpbHRlcigobSkgPT4gbS50ID09PSAiaW1nIiAmJiBtLm5pbiAmJiBtLmwpOwogICAgaWYgKCFsaXN0Lmxlbmd0aCkgcmV0dXJuOwogICAgY29uc3QgY3YgPSBuZXcgRmxvYXQzMkFycmF5KGxpc3QubGVuZ3RoICogNCk7CiAgICBsaXN0LmZvckVhY2goKG0sIGopID0+IHsKICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA0OyBrKyspIGN2W2ogKiA0ICsga10gPSBtLmxba10gLyAobS5sWzRdIHx8IDEpOwogICAgICBtLmwuZmlsbCgwKTsKICAgIH0pOwogICAgdGhpcy5wb3J0LnBvc3RNZXNzYWdlKHsgaWRzOiBsaXN0Lm1hcCgobSkgPT4gbS5pZCksIGN2IH0sIFtjdi5idWZmZXJdKTsKICB9CgogIHNlbmQoKSB7CiAgICBjb25zdCBuID0gdGhpcy5tb2RzLmxlbmd0aDsKICAgIGNvbnN0IGRhdGEgPSBuZXcgRmxvYXQzMkFycmF5KG4gKiBTQ09QRSk7CiAgICBjb25zdCBpZHMgPSBbXTsKICAgIHRoaXMubW9kcy5mb3JFYWNoKChtLCBqKSA9PiB7CiAgICAgIC8vIHBsdXMgZGUgMiBwYXNzYWdlcyBwYXIgZW52b2kgKH4zNyBtcykgOiBzaWduYWwgYXVkaW8KICAgICAgaWYgKCFtLmlzRmFzdCB8fCAoaiArIHRoaXMudHVybikgJSAzID09PSAwKSB7CiAgICAgICAgbS5pc0Zhc3QgPSBtLmlzRmFzdCA/IG0ueCA+IDAgOiBtLnggPiAxOwogICAgICAgIG0ueCA9IDA7CiAgICAgIH0KICAgICAgaWRzLnB1c2gobS5pZCk7CiAgICAgIGlmIChtLmlzRmFzdCkgZGF0YS5zZXQobS5mYXN0LCBqICogU0NPUEUpOwogICAgICBlbHNlIGZvciAobGV0IGsgPSAwOyBrIDwgU0NPUEU7IGsrKykgZGF0YVtqICogU0NPUEUgKyBrXSA9IG0uc2xvd1sobS5zdyArIGspICUgU0NPUEVdOwogICAgfSk7CiAgICB0aGlzLnR1cm4rKzsKICAgIHRoaXMucG9ydC5wb3N0TWVzc2FnZSh7IGlkcywgZGF0YSwgbjogdGhpcy5uZXh0ID8gdGhpcy5uZXh0LmQubiA6IHRoaXMuc2VxIH0sIFtkYXRhLmJ1ZmZlcl0pOwogIH0KfQoKcmVnaXN0ZXJQcm9jZXNzb3IoImNzLW1vZHVsYXIiLCBDc01vZHVsYXIpOwo=", "" + import.meta.url).href);
} catch {}
var zt = "sonic-patch", Bt = 512, Vt = 1;
function Ht(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {};
	typeof t.preset == "string" && t.preset.trim() && (n.preset = t.preset.trim());
	let r = k(t.gain, 0, 4);
	r !== void 0 && (n.gain = r);
	let i = k(t.gainRamp, 0, 120);
	i !== void 0 && (n.gainRamp = i);
	let a = k(t.bpm, 1, 999);
	if (a !== void 0 && (n.bpm = a), t.params && typeof t.params == "object" && !Array.isArray(t.params)) {
		let e = {};
		for (let [n, r] of Object.entries(t.params)) {
			let t = typeof r == "number" ? r : typeof r == "string" && r.trim() !== "" ? Number(r) : NaN;
			Number.isFinite(t) && (e[n] = t);
		}
		n.params = e;
	}
	return n;
}
var P = class extends o {
	constructor(...e) {
		super(...e), this.preset = "", this.params = null, this.poly = 8, this.steal = "oldest", this.velSense = .6, this.gain = .6, this.gainRamp = .045, this.bpm = 120, this.durS = .3, this.out = "", this.output = "master", this.events = "", this.trigger = "", this.notesMap = null, this.prune = !1, this.seed = null, this.control = "", this.outDataProvider = "", this.fromControl = {}, this.unlistenControl = null, this.compiled = null, this.runtime = null, this.observer = null, this.unsubs = [], this.paramUnsubs = [], this.unsubscribeEngine = null, this.recompileQueued = !1, this.seen = [], this.lastEventsJson = "", this.latestEvents = [], this.runtimeErrors = [], this.played = 0, this.pending = [], this.inputClock = null, this.unsubscribeBank = null, this.inputsState = {}, this.warned = /* @__PURE__ */ new Set(), this.publishQueued = !1;
	}
	static {
		this.styles = s`
    :host {
      display: none;
    }
  `;
	}
	get compiledPatch() {
		return this.compiled;
	}
	connectedCallback() {
		super.connectedCallback(), this.observer = new MutationObserver(() => this.queueRecompile()), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0
		}), this.unsubscribeEngine = T.get().onChange(() => this.ensureRuntime()), this.unsubscribeBank = ot.get().onChange(() => this.publish()), this.inputClock = setInterval(() => this.wireInputs(), 400), this.listenControl(), this.recompile();
	}
	disconnectedCallback() {
		this.observer?.disconnect(), this.unsubscribeEngine?.(), this.unsubscribeBank?.(), this.inputClock && clearInterval(this.inputClock), this.unlistenControl?.(), this.unlistenControl = null;
		for (let e of [...this.unsubs, ...this.paramUnsubs]) e();
		this.unsubs = [], this.paramUnsubs = [], this.runtime?.dispose(), this.runtime = null, super.disconnectedCallback();
	}
	updated(e) {
		[
			"preset",
			"poly",
			"steal",
			"velSense",
			"bpm",
			"out",
			"output",
			"prune",
			"seed"
		].some((t) => e.has(t)) && e.size && this.isConnected && this.compiled && this.queueRecompile(), e.has("gain") && e.get("gain") !== void 0 && this.applyGain(), e.has("params") && this.runtime && this.applyParams(), e.has("control") && e.get("control") !== void 0 && this.isConnected && this.listenControl(), (e.has("events") || e.has("trigger")) && this.listenEvents();
	}
	schedule(e) {
		let t = this.runtime, n = T.get().context;
		if (!Array.isArray(e)) return;
		if (!t || !n) {
			T.get().supported && !this.compiled?.errors.length && (this.pending.push({
				events: e,
				at: performance.now()
			}), this.pending.length > 16 && this.pending.shift());
			return;
		}
		let r = n.currentTime;
		for (let n of e) {
			if (!n || typeof n != "object") continue;
			if (n.id !== void 0) {
				let e = String(n.id);
				if (this.seen.includes(e)) continue;
				this.seen.push(e), this.seen.length > Bt && this.seen.shift();
			}
			let e = n.type ?? "note", i = typeof n.when == "number" && Number.isFinite(n.when) ? n.when : r + .005;
			if (i < r - Vt && e !== "noteOff") continue;
			let a = Math.max(i, r);
			if (e === "param") {
				let [e, r] = String(n.path ?? "").split(/\.(?=[^.]+$)/), i = Number(n.value);
				e && r && Number.isFinite(i) && t.setParam(e, r, i, Number(n.rampS) || .02, a);
				continue;
			}
			let o = null;
			if (n.note !== void 0) {
				if (o = A(n.note), o === null) {
					this.warnOnce(`note invalide : ${JSON.stringify(n.note)}`);
					continue;
				}
			} else n.sample !== void 0 && this.notesMap?.[n.sample] !== void 0 && (o = A(this.notesMap[n.sample]));
			if (e === "noteOff") {
				t.noteOff(o, a);
				continue;
			}
			if (e === "expr") {
				t.expression(o, n, a);
				continue;
			}
			if (e === "cc") continue;
			let s = Math.min(1, Math.max(0, typeof n.vel == "number" ? n.vel : .8)), c = e === "noteOn" ? null : typeof n.durS == "number" && n.durS > 0 ? n.durS : this.durS, l = t.noteOn(o, s, a, c, n.sample === void 0 ? null : String(n.sample), n);
			l && this.played++, l || this.warnOnce(`aucun sonic-voice pour ${n.sample === void 0 ? `note ${String(n.note)}` : `sample "${n.sample}"`}`);
		}
	}
	allNotesOff() {
		this.runtime?.allNotesOff();
	}
	getAudioInput() {
		let e = this.runtime?.inputs()[0];
		return e ? this.runtime?.inputNode(e.name) ?? null : null;
	}
	getAudioOutput() {
		return this.runtime?.output ?? null;
	}
	noteOn(e, t = .8) {
		this.schedule([{
			type: "noteOn",
			note: e,
			vel: t
		}]);
	}
	noteOff(e) {
		this.schedule([{
			type: "noteOff",
			note: e
		}]);
	}
	queueRecompile() {
		this.recompileQueued || (this.recompileQueued = !0, queueMicrotask(() => {
			this.recompileQueued = !1, this.recompile();
		}));
	}
	effPreset() {
		return this.fromControl.preset ?? this.preset;
	}
	effGain() {
		let e = this.fromControl.gain ?? this.gain;
		return Number.isFinite(e) ? Math.max(0, e) : .6;
	}
	effGainRamp() {
		let e = this.fromControl.gainRamp ?? this.gainRamp;
		return Number.isFinite(e) ? Math.min(120, Math.max(0, e)) : .045;
	}
	effBpm() {
		let e = this.fromControl.bpm ?? this.bpm;
		return Number.isFinite(e) && e > 0 ? e : 120;
	}
	effParams() {
		return {
			...this.params ?? {},
			...this.fromControl.params ?? {}
		};
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, Object.keys(this.fromControl).length && this.applyControl({});
		let e = this.control.trim();
		e && (this.unlistenControl = O(e, (e) => this.applyControl(Ht(e))));
	}
	applyControl(e) {
		let t = {
			preset: this.effPreset(),
			gain: this.effGain(),
			bpm: this.effBpm(),
			params: JSON.stringify(this.effParams())
		};
		this.fromControl = e, this.effPreset() !== t.preset || this.effBpm() !== t.bpm ? this.compiled && this.queueRecompile() : (this.effGain() !== t.gain && this.applyGain(), JSON.stringify(this.effParams()) !== t.params && this.applyParams()), this.publish();
	}
	applyGain() {
		let e = this.runtime, t = T.get().context;
		if (!e || !t) return;
		let n = e.output.gain;
		n.cancelScheduledValues(t.currentTime), n.setTargetAtTime(this.effGain(), t.currentTime, Math.max(.005, this.effGainRamp() / 3)), this.publish();
	}
	nodes() {
		let e = this.effPreset();
		if (e) {
			let t = Ze[e];
			if (t) return t.nodes.map((e) => he(e));
		}
		return Ke(this);
	}
	recompile() {
		this.compiled = Ue(this.nodes(), { out: this.out || void 0 });
		let e = this.effPreset();
		e && !Ze[e] ? this.compiled.errors.unshift(`preset "${e}" inconnu (${Object.keys(Ze).join(", ")})`) : e && this.children.length && this.compiled.warnings.push("preset et modules enfants : les enfants sont ignorés");
		for (let e of this.compiled.samples) ot.get().request(e);
		for (let e of this.compiled.warnings) console.warn(`[sonic-patch${this.id ? "#" + this.id : ""}] ${e}`);
		for (let e of this.compiled.errors) console.warn(`[sonic-patch${this.id ? "#" + this.id : ""}] ${e}`);
		this.runtime?.dispose(), this.runtime = null, this.ensureRuntime(), this.publish();
	}
	ensureRuntime() {
		let e = T.get();
		if (this.runtime || !this.compiled || this.compiled.errors.length || !e.context || !e.master) {
			this.publish();
			return;
		}
		let t = !1;
		if (this.compiled.needsWorklet) {
			let n = e.workletState;
			if (n === "idle" || n === "loading") {
				e.loadWorklets().then(() => this.ensureRuntime()), this.publish();
				return;
			}
			t = n === "ready";
		}
		if (this.runtimeErrors = [], this.compiled.needsWorklet && !t) for (let t of [e.workletError, ...[...this.compiled.voice, ...this.compiled.global].map(ft)]) t && !this.runtimeErrors.includes(t) && this.runtimeErrors.push(t);
		this.runtime = new Pt(e.context, this.compiled, {
			bpm: this.effBpm(),
			poly: Math.max(1, Math.min(32, Math.round(this.poly))),
			steal: this.steal,
			velSense: Math.min(1, Math.max(0, this.velSense)),
			gain: this.effGain(),
			onVoices: () => this.publish(),
			worklet: t,
			prune: this.prune,
			random: typeof this.seed == "number" && Number.isFinite(this.seed) ? jt(this.seed) : void 0
		});
		let n = this.resolveOutput(e.master);
		n && this.runtime.output.connect(n), this.applyParams(), this.listenParams(), this.wireInputs();
		let r = this.pending.filter((e) => performance.now() - e.at < 500);
		this.pending = [];
		for (let e of r) this.schedule(e.events.map((e) => ({ ...e })));
		this.publish();
	}
	wireInputs() {
		let e = this.runtime, t = {};
		if (e) for (let { name: n, source: r } of e.inputs()) {
			if (r === "master") {
				this.warnOnce(`${n} : source "master" interdite (boucle de larsen)`), t[n] = !1;
				continue;
			}
			if (r === "none" || r === "in") {
				t[n] = !0;
				continue;
			}
			let i = E(this, r);
			if (i === this) {
				this.warnOnce(`${n} : un patch ne peut pas être sa propre source`), t[n] = !1;
				continue;
			}
			let a = we(i) ? i.getAudioOutput() : null;
			e.attachInput(n, a), t[n] = !!a;
		}
		JSON.stringify(t) !== JSON.stringify(this.inputsState) && (this.inputsState = t, this.publish());
	}
	resolveOutput(e) {
		let t = (this.output || "master").trim();
		if (t === "none") return null;
		if (t === "master") return e;
		let n = E(this, t);
		return (Te(n) ? n.getAudioInput() : null) || (this.runtimeErrors.push(`output "${t}" introuvable ou pas encore prêt : sortie vers le master`), e);
	}
	applyParams() {
		let e = this.runtime;
		if (!e || !this.compiled) return;
		let t = this.effParams();
		for (let n of this.compiled.params) {
			let r = n.expose && typeof t[n.expose] == "number" ? t[n.expose] : n.value;
			typeof r == "number" && e.setParam(n.module, n.param, Ut(r, n.min, n.max), 0);
		}
	}
	listenParams() {
		for (let e of this.paramUnsubs) e();
		this.paramUnsubs = [];
		let e = new Map([...this.compiled?.voice ?? [], ...this.compiled?.global ?? []].map((e) => [e.name, e]));
		for (let t of this.compiled?.params ?? []) {
			if (!t.source) continue;
			let n = t.kind === "module" ? e.get(t.module) : void 0, r = !!(n && j[n.type].params[t.param]?.list) || t.kind === "mod" && t.param === "depth";
			this.paramUnsubs.push(O(t.source, (e) => {
				if (e == null || e === "") return;
				if (r && (Array.isArray(e) || typeof e == "string" && t.kind === "module")) {
					this.runtime?.setParam(t.module, t.param, Array.isArray(e) ? e.map(Number) : e, t.rampS);
					return;
				}
				if (r && t.kind === "module") return;
				if (t.param === "active" && typeof e == "boolean") {
					this.runtime?.setParam(t.module, t.param, e, 0);
					return;
				}
				let n = Number(e);
				Number.isFinite(n) && this.runtime?.setParam(t.module, t.param, Ut(n, t.min, t.max), t.rampS);
			}));
		}
	}
	listenEvents() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.lastEventsJson = "", this.lastTrigger = void 0, this.events && this.unsubs.push(O(this.events, (e) => {
			let t = Array.isArray(e) ? e : [];
			if (this.latestEvents = t, this.trigger) return;
			let n = JSON.stringify(t);
			n !== this.lastEventsJson && (this.lastEventsJson = n, this.schedule(t));
		})), this.trigger && this.unsubs.push(O(this.trigger, (e) => {
			if (e == null || typeof e == "object" && !Array.isArray(e) && !Object.keys(e).length) return;
			let t = JSON.stringify(e);
			this.lastTrigger === void 0 ? this.lastTrigger = t : t !== this.lastTrigger && (this.lastTrigger = t, this.schedule(this.latestEvents));
		}));
	}
	warnOnce(e) {
		this.warned.has(e) || (this.warned.add(e), this.runtimeErrors.push(e), console.warn(`[sonic-patch${this.id ? "#" + this.id : ""}] ${e}`), this.publish());
	}
	getState() {
		let e = T.get(), t = [...this.compiled?.errors ?? []];
		return {
			status: e.supported ? t.length ? "error" : this.runtime ? "ready" : "idle" : "unsupported",
			error: t[0] ?? (e.supported ? null : "WebAudio indisponible dans ce navigateur"),
			preset: this.effPreset() || null,
			gain: this.effGain(),
			bpm: this.effBpm(),
			params: this.effParams(),
			voices: this.runtime?.voiceCount ?? 0,
			played: this.played,
			inputs: { ...this.inputsState },
			errors: t,
			warnings: [
				...this.compiled?.warnings ?? [],
				...this.runtimeErrors,
				...(this.compiled?.samples ?? []).map((e) => ot.get().error(e)).filter((e) => !!e)
			]
		};
	}
	publish() {
		let e = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		e && !this.publishQueued && (this.publishQueued = !0, queueMicrotask(() => {
			this.publishQueued = !1, y(e, this.getState());
		}));
	}
	render() {
		return c`<slot></slot>`;
	}
};
D([f({ type: String })], P.prototype, "preset", void 0), D([f({ type: Object })], P.prototype, "params", void 0), D([f({ type: Number })], P.prototype, "poly", void 0), D([f({ type: String })], P.prototype, "steal", void 0), D([f({
	type: Number,
	attribute: "vel-sense"
})], P.prototype, "velSense", void 0), D([f({ type: Number })], P.prototype, "gain", void 0), D([f({
	type: Number,
	attribute: "gain-ramp"
})], P.prototype, "gainRamp", void 0), D([f({ type: Number })], P.prototype, "bpm", void 0), D([f({
	type: Number,
	attribute: "dur-s"
})], P.prototype, "durS", void 0), D([f({ type: String })], P.prototype, "out", void 0), D([f({ type: String })], P.prototype, "output", void 0), D([f({ type: String })], P.prototype, "events", void 0), D([f({ type: String })], P.prototype, "trigger", void 0), D([f({
	type: Object,
	attribute: "notes-map"
})], P.prototype, "notesMap", void 0), D([f({ type: Boolean })], P.prototype, "prune", void 0), D([f({ type: Number })], P.prototype, "seed", void 0), D([f({ type: String })], P.prototype, "control", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], P.prototype, "outDataProvider", void 0), P = D([d(zt)], P);
function Ut(e, t, n) {
	let r = e;
	return t !== null && (r = Math.max(t, r)), n !== null && (r = Math.min(n, r)), r;
}
// src/shared/audio/background.ts
function Wt(e = 10, t = 8e3) {
	let n = e * t, r = new Uint8Array(44 + n).fill(128, 44), i = new DataView(r.buffer), a = (e, t) => [...t].forEach((t, n) => i.setUint8(e + n, t.charCodeAt(0)));
	return a(0, "RIFF"), i.setUint32(4, 36 + n, !0), a(8, "WAVEfmt "), i.setUint32(16, 16, !0), i.setUint16(20, 1, !0), i.setUint16(22, 1, !0), i.setUint32(24, t, !0), i.setUint32(28, t, !0), i.setUint16(32, 1, !0), i.setUint16(34, 8, !0), a(36, "data"), i.setUint32(40, n, !0), r;
}
var Gt = class {
	constructor(e, t) {
		this.title = e, this.actions = t, this.playing = !1, this.prime = () => {
			this.loop.play().then(() => {
				this.unprime(), this.playing || this.loop.pause();
			}, () => void 0);
		}, this.sync = () => {
			this.playing ? this.loop.paused && this.loop.play().catch(() => void 0) : this.loop.pause();
			let e = navigator.mediaSession;
			if (!e) return;
			this.playing && typeof MediaMetadata < "u" && (e.metadata = new MediaMetadata({ title: this.title })), e.playbackState = this.playing ? "playing" : "paused";
			let { toggle: t, next: n } = this.actions;
			e.setActionHandler("play", t ? () => !this.playing && t() : null), e.setActionHandler("pause", t ? () => this.playing && t() : null), e.setActionHandler("nexttrack", n ?? null);
		}, this.url = URL.createObjectURL(new Blob([Wt()], { type: "audio/wav" })), this.loop = new Audio(this.url), this.loop.loop = !0;
		for (let e of ["touchend", "click"]) window.addEventListener(e, this.prime, {
			capture: !0,
			passive: !0
		});
		document.addEventListener("visibilitychange", this.sync);
	}
	unprime() {
		for (let e of ["touchend", "click"]) window.removeEventListener(e, this.prime, { capture: !0 });
	}
	play(e) {
		e !== this.playing && (this.playing = e, T.get().background = e, this.sync());
	}
	dispose() {
		this.play(!1), this.unprime(), document.removeEventListener("visibilitychange", this.sync);
		let e = navigator.mediaSession;
		if (e) {
			e.metadata = null;
			for (let t of [
				"play",
				"pause",
				"nexttrack"
			]) e.setActionHandler(t, null);
		}
		URL.revokeObjectURL(this.url);
	}
}, Kt = /* @__PURE__ */ new Map();
function qt(e) {
	Kt.set(e.id, e);
}
function Jt(e) {
	Kt.delete(e);
}
function F(e, t) {
	let n = Kt.get(e);
	n && n.dispatch({
		...t,
		t: t.t ?? performance.now()
	});
}
// src/shared/algo/fsm.ts
function Yt(e, t) {
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n) return;
		n = n[e];
	}
	return n;
}
function Xt(e, t) {
	if (t && typeof t == "object" && !Array.isArray(t)) {
		let n = t, r = Number(e);
		for (let [t, i] of Object.entries(n)) {
			let n = Number(i);
			if (t === "lt" && !(r < n) || t === "lte" && !(r <= n) || t === "gt" && !(r > n) || t === "gte" && !(r >= n) || t === "eq" && e !== i || t === "ne" && e === i || t === "in" && !(Array.isArray(i) && i.includes(e))) return !1;
		}
		return !0;
	}
	return e === t;
}
function Zt(e, t) {
	if (!e) return !0;
	for (let [n, r] of Object.entries(e)) if (!Xt(Yt(t, n), r)) return !1;
	return !0;
}
function Qt(e, t, n, r) {
	let i = e && typeof e == "object" ? e : {}, a = i.states ?? {}, o = typeof t == "string" && t ? t : String(i.initial ?? ""), s = typeof n == "string" ? n : n?.type;
	if (typeof s != "string") return o;
	for (let e of [o, "*"]) {
		let t = a[e]?.on?.[s];
		if (t !== void 0) for (let e of Array.isArray(t) ? t : [t]) {
			if (typeof e == "string") return e;
			if (e && typeof e == "object" && typeof e.target == "string" && Zt(e.when, r)) return e.target;
		}
	}
	return o;
}
// src/shared/algo/grid.ts
var $t = 65536, en = /* @__PURE__ */ new Map(), tn = 16;
function nn(e, t) {
	return e == null ? null : typeof e == "string" ? t === "rows" ? [...e] : [e] : Array.isArray(e) ? e.map((e) => typeof e == "number" ? e : String(e)) : typeof e == "number" ? [e] : null;
}
function rn(e) {
	return JSON.stringify([
		e.walls ?? null,
		e.costs ?? null,
		e.opaque ?? null,
		!!e.diag,
		!!e.cut
	]);
}
function an(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function I(e, t = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("grille : liste de lignes attendue");
	let n = an(t), r = typeof e[0] == "string" ? "rows" : "matrix", i = r === "rows" ? e.join("\n") : JSON.stringify(e), a = `${r}|${rn(n)}|${i}`, o = en.get(a);
	if (o) return en.delete(a), en.set(a, o), o;
	let s = e.length, c = 0;
	for (let t of e) {
		let e = r === "rows" ? String(t).length : Array.isArray(t) ? t.length : 0;
		e > c && (c = e);
	}
	if (!c) throw Error("grille : lignes vides");
	if (c * s > 65536) throw Error(`grille trop grande : ${c}×${s} (${$t} cases au plus)`);
	let l = new Set(nn(n.walls, r) ?? (r === "rows" ? ["#"] : [1])), u = nn(n.opaque, r), d = u ? new Set(u) : l, f = n.costs && typeof n.costs == "object" ? n.costs : {}, p = c * s, m = new Int32Array(p), h = new Float32Array(p), g = new Uint8Array(p), _ = [], v = /* @__PURE__ */ new Map(), y = [], b = [], x = Infinity, S = (e) => {
		let t = v.get(e);
		if (t === void 0) {
			t = _.length, v.set(e, t), _.push(e);
			let n = 1;
			if (l.has(e)) n = Infinity;
			else if (Object.prototype.hasOwnProperty.call(f, String(e))) {
				let t = Number(f[String(e)]);
				n = Number.isFinite(t) && t > 0 ? t : Infinity;
			}
			y.push(n), b.push(+!!d.has(e)), n < x && (x = n);
		}
		return t;
	}, C = [...l][0] ?? (r === "rows" ? "#" : 1);
	for (let t = 0; t < s; t++) {
		let n = e[t];
		for (let e = 0; e < c; e++) {
			let i;
			if (r === "rows") {
				let t = String(n);
				i = e < t.length ? t[e] : C;
			} else {
				let t = (Array.isArray(n) ? n : [])[e];
				i = t == null ? C : typeof t == "number" ? t : String(t);
			}
			let a = S(i), o = t * c + e;
			m[o] = a, h[o] = y[a], g[o] = b[a];
		}
	}
	let w = {
		w: c,
		h: s,
		kind: r,
		code: m,
		values: _,
		cost: h,
		opaque: g,
		minCost: Number.isFinite(x) ? x : 1,
		diag: !!n.diag,
		cut: !!n.cut,
		pad: C,
		key: a
	};
	return en.set(a, w), en.size > tn && en.delete(en.keys().next().value), w;
}
function on(e) {
	if (Array.isArray(e) && e.length >= 2) {
		let t = Number(e[0]), n = Number(e[1]);
		return Number.isFinite(t) && Number.isFinite(n) ? [Math.round(t), Math.round(n)] : null;
	}
	if (e && typeof e == "object") {
		let t = e, n = Number(t.x), r = Number(t.y);
		return Number.isFinite(n) && Number.isFinite(r) ? [Math.round(n), Math.round(r)] : null;
	}
	return null;
}
function sn(e) {
	if (Array.isArray(e) && e.length && (Array.isArray(e[0]) || e[0] && typeof e[0] == "object")) {
		let t = [];
		for (let n of e) {
			let e = on(n);
			e && t.push(e);
		}
		return t;
	}
	let t = on(e);
	return t ? [t] : [];
}
function cn(e, t, n) {
	return t >= 0 && n >= 0 && t < e.w && n < e.h;
}
var ln = [
	1,
	0,
	-1,
	0
], un = [
	0,
	1,
	0,
	-1
], dn = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], fn = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function pn(e, t, n) {
	let r = e.w, i = e.h, a = e.cost, o = t % r, s = (t - o) / r, c = e.diag ? 8 : 4;
	for (let t = 0; t < c; t++) {
		let c = o + dn[t], l = s + fn[t];
		if (c < 0 || l < 0 || c >= r || l >= i) continue;
		let u = l * r + c, d = a[u];
		if (d !== Infinity) {
			if (t >= 4) {
				if (!e.cut && (a[s * r + c] === Infinity || a[l * r + o] === Infinity)) continue;
				n(u, d * Math.SQRT2);
			} else n(u, d);
		}
	}
}
function mn(e, t, n) {
	if (!n.size) return e;
	let r = /* @__PURE__ */ new Map();
	for (let [e, i] of n) {
		let n = Math.floor(e / t.w), a = r.get(n);
		a || r.set(n, a = []), a.push([e - n * t.w, i]);
	}
	return e.map((e, n) => {
		let i = r.get(n);
		if (!i) return e;
		if (t.kind === "rows") {
			let n = [...String(e).padEnd(t.w, String(t.pad))];
			for (let [e, t] of i) n[e] = String(t).slice(0, 1) || " ";
			return n.join("");
		}
		let a = Array.isArray(e) ? e.slice() : [];
		for (let [e, t] of i) a[e] = t;
		return a;
	});
}
function hn(e, t, n = e.values) {
	let r = [];
	for (let i = 0; i < e.h; i++) if (e.kind === "rows") {
		let a = "";
		for (let r = 0; r < e.w; r++) a += String(n[t[i * e.w + r]]);
		r.push(a);
	} else {
		let a = [];
		for (let r = 0; r < e.w; r++) a.push(n[t[i * e.w + r]]);
		r.push(a);
	}
	return r;
}
function gn(e, t) {
	let n = t % e.w;
	return [n, (t - n) / e.w];
}
// src/shared/algo/ops.ts
function _n(e, t, n = {}) {
	if (!cn(e, t[0], t[1])) return [];
	let r = e.w, i = e.h, a = t[1] * r + t[0], o = n.match === "walkable";
	if (o && e.cost[a] === Infinity) return [];
	let s = e.code[a], c = Math.max(1, Math.min(n.max ?? Infinity, r * i)), l = new Uint8Array(r * i), u = new Int32Array(r * i), d = 0, f = 0;
	u[f++] = a, l[a] = 1;
	let p = n.diag ? 8 : 4;
	for (; d < f && f < c;) {
		let t = u[d++], n = t % r, a = (t - n) / r;
		for (let t = 0; t < p; t++) {
			let d = n + dn[t], p = a + fn[t];
			if (d < 0 || p < 0 || d >= r || p >= i) continue;
			let m = p * r + d;
			if (!l[m] && !(o ? e.cost[m] === Infinity : e.code[m] !== s) && (l[m] = 1, u[f++] = m, f >= c)) break;
		}
	}
	return Array.from(u.subarray(0, f));
}
function vn(e, t = {}) {
	let n = e.w, r = e.h, i = n * r, a = new Int32Array(i);
	for (let e = 0; e < i; e++) a[e] = e;
	let o = (e) => {
		for (; a[e] !== e;) a[e] = a[a[e]], e = a[e];
		return e;
	}, s = (e, t) => {
		let n = o(e), r = o(t);
		n !== r && (a[n < r ? r : n] = n < r ? n : r);
	}, c = t.values ? new Set(t.values.map((t) => e.values.indexOf(t)).filter((e) => e >= 0)) : null, l = e.code;
	for (let e = 0; e < r; e++) for (let r = 0; r < n; r++) {
		let i = e * n + r, a = l[i];
		(!c || c.has(a)) && (r > 0 && l[i - 1] === a && s(i, i - 1), e > 0 && l[i - n] === a && s(i, i - n), t.diag && e > 0 && (r > 0 && l[i - n - 1] === a && s(i, i - n - 1), r < n - 1 && l[i - n + 1] === a && s(i, i - n + 1)));
	}
	let u = new Int32Array(i).fill(-1), d = /* @__PURE__ */ new Map(), f = [];
	for (let t = 0; t < i; t++) {
		if (c && !c.has(l[t])) continue;
		let n = o(t), r = d.get(n), [i, a] = gn(e, t);
		r || (r = {
			id: f.length,
			value: e.values[l[t]],
			size: 0,
			at: [i, a],
			bounds: [
				i,
				a,
				i,
				a
			]
		}, d.set(n, r), f.push(r)), r.size++;
		let s = r.bounds;
		i < s[0] && (s[0] = i), a < s[1] && (s[1] = a), i > s[2] && (s[2] = i), a > s[3] && (s[3] = a), u[t] = r.id;
	}
	let p = f.slice().sort((e, t) => t.size - e.size || e.id - t.id), m = new Int32Array(f.length);
	p.forEach((e, t) => {
		m[e.id] = t, e.id = t;
	});
	for (let e = 0; e < i; e++) u[e] >= 0 && (u[e] = m[u[e]]);
	return {
		labels: u,
		list: p
	};
}
function yn(e, t, n = 4096) {
	let r = e.values.indexOf(t), i = [];
	if (r < 0) return i;
	for (let t = 0; t < e.code.length && i.length < n; t++) e.code[t] === r && i.push(gn(e, t));
	return i;
}
function bn(e, t = 3, n = {}) {
	let r = new Set((n.ignore ?? []).map((t) => e.values.indexOf(t))), i = [[
		1,
		0,
		"h"
	], [
		0,
		1,
		"v"
	]];
	n.diag && i.push([
		1,
		1,
		"d1"
	], [
		1,
		-1,
		"d2"
	]);
	let a = [], o = Math.max(2, t);
	for (let [t, n, s] of i) for (let i = 0; i < e.h; i++) for (let c = 0; c < e.w; c++) {
		let l = e.code[i * e.w + c];
		if (r.has(l)) continue;
		let u = c - t, d = i - n;
		if (cn(e, u, d) && e.code[d * e.w + u] === l) continue;
		let f = 1;
		for (; cn(e, c + t * f, i + n * f) && e.code[(i + n * f) * e.w + c + t * f] === l;) f++;
		if (f >= o) {
			let r = [];
			for (let e = 0; e < f; e++) r.push([c + t * e, i + n * e]);
			a.push({
				value: e.values[l],
				cells: r,
				dir: s
			});
		}
	}
	return a;
}
function xn(e, t, n = "down") {
	let r = e.values.indexOf(t);
	if (r < 0) return null;
	let i = new Int32Array(e.code), a = e.w, o = e.h, s = n === "down" || n === "up", c = s ? a : o, l = s ? o : a, u = n === "down" || n === "right", d = (e, t) => s ? t * a + e : e * a + t;
	for (let t = 0; t < c; t++) {
		let n = u ? l - 1 : 0, a = u ? -1 : 1;
		for (let o = u ? l - 1 : 0; u ? o >= 0 : o < l; o += a) {
			let s = d(t, o), c = e.code[s];
			e.cost[s] === Infinity && c !== r ? (i[s] = c, n = o + a) : c !== r && (i[s] = r, i[d(t, n)] = c, n += a);
		}
	}
	return i;
}
function Sn(e) {
	let t = /^\s*B([0-8]*)\s*\/\s*S([0-8]*)\s*$/i.exec(e), n = Array(9).fill(!1), r = Array(9).fill(!1);
	if (!t) throw Error(`règle d'automate invalide : ${e} (ex. B3/S23)`);
	for (let e of t[1]) n[+e] = !0;
	for (let e of t[2]) r[+e] = !0;
	return {
		born: n,
		survive: r
	};
}
function Cn(e, t, n, r, i = !1, a = !1) {
	let o = new Uint8Array(t * n);
	for (let s = 0; s < n; s++) for (let c = 0; c < t; c++) {
		let l = 0;
		for (let r = 0; r < 8; r++) {
			let o = c + dn[r], u = s + fn[r];
			if (o < 0 || u < 0 || o >= t || u >= n) {
				if (!i) {
					a && l++;
					continue;
				}
				o = (o + t) % t, u = (u + n) % n;
			}
			l += e[u * t + o];
		}
		let u = s * t + c;
		o[u] = (e[u] ? r.survive[l] : r.born[l]) ? 1 : 0;
	}
	return o;
}
// src/shared/algo/gen.ts
function wn(e, t, n = 256) {
	return [Math.max(1, Math.min(n, Math.floor(Number(e) || 0))), Math.max(1, Math.min(n, Math.floor(Number(t) || 0)))];
}
function Tn(e, t, n, r = "backtracker") {
	let [i, a] = wn(e, t, 127), o = i * 2 + 1, s = a * 2 + 1, c = new Uint8Array(o * s), l = (e, t) => (2 * t + 1) * o + 2 * e + 1, u = (e, t) => c[l(e, t)] = 1, d = (e, t, n, r) => {
		u(e, t), u(n, r), c[(t + r + 1) * o + (e + n + 1)] = 1;
	}, f = i * a, p = (e) => {
		let t = e % i, n = (e - t) / i, r = [];
		for (let e = 0; e < 4; e++) {
			let o = t + ln[e], s = n + un[e];
			o >= 0 && s >= 0 && o < i && s < a && r.push(s * i + o);
		}
		return r;
	}, m = (e, t) => d(e % i, Math.floor(e / i), t % i, Math.floor(t / i));
	if (r === "prim") {
		let e = new Uint8Array(f), t = new Uint8Array(f), r = [], a = (n) => {
			e[n] = 1, u(n % i, Math.floor(n / i));
			for (let i of p(n)) !e[i] && !t[i] && (t[i] = 1, r.push(i));
		};
		for (a(n.int(f)); r.length;) {
			let t = n.int(r.length), i = r[t];
			r[t] = r[r.length - 1], r.pop();
			let o = p(i).filter((t) => e[t]);
			m(i, o[n.int(o.length)]), a(i);
		}
	} else if (r === "kruskal") {
		let e = Int32Array.from({ length: f }, (e, t) => t), t = (n) => e[n] === n ? n : e[n] = t(e[n]), r = [];
		for (let e = 0; e < f; e++) e % i + 1 < i && r.push([e, e + 1]), e + i < f && r.push([e, e + i]);
		kn(r, n);
		for (let [n, i] of r) {
			let r = t(n), a = t(i);
			r !== a && (e[r] = a, m(n, i));
		}
		f === 1 && u(0, 0);
	} else if (r === "wilson") {
		let e = new Uint8Array(f);
		e[n.int(f)] = 1, u(0, 0);
		let t = new Int32Array(f), r = f - 1;
		for (let i = 0; i < f && r > 0; i++) {
			if (e[i]) continue;
			let a = i;
			for (; !e[a];) {
				let e = p(a);
				t[a] = e[n.int(e.length)], a = t[a];
			}
			for (a = i; !e[a];) e[a] = 1, r--, m(a, t[a]), a = t[a];
		}
		for (let t = 0; t < f; t++) e[t] && u(t % i, Math.floor(t / i));
	} else {
		let e = new Uint8Array(f), t = [n.int(f)];
		for (e[t[0]] = 1, u(t[0] % i, Math.floor(t[0] / i)); t.length;) {
			let r = t[t.length - 1], i = p(r).filter((t) => !e[t]);
			if (!i.length) {
				t.pop();
				continue;
			}
			let a = i[n.int(i.length)];
			e[a] = 1, m(r, a), t.push(a);
		}
	}
	return {
		open: c,
		w: o,
		h: s
	};
}
function En(e, t, n, r = .45, i = 4, a = "B5678/S45678", o = !0) {
	let [s, c] = wn(e, t), l = new Uint8Array(s * c);
	for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) l[e * s + t] = +(t === 0 || e === 0 || t === s - 1 || e === c - 1 || n.next() < r);
	let u = Sn(a);
	for (let e = 0; e < Math.min(20, i); e++) l = Cn(l, s, c, u, !1, !0);
	let d = new Uint8Array(s * c);
	for (let e = 0; e < s * c; e++) d[e] = +!l[e];
	if (o) {
		let e = new Int32Array(s * c).fill(-1), t = -1, n = 0, r = 0, i = new Int32Array(s * c);
		for (let a = 0; a < s * c; a++) {
			if (!d[a] || e[a] >= 0) continue;
			let o = 0, l = 0, u = 0;
			for (i[l++] = a, e[a] = r; o < l;) {
				let t = i[o++];
				u++;
				let n = t % s, a = (t - n) / s;
				for (let t = 0; t < 4; t++) {
					let o = n + ln[t], u = a + un[t];
					if (o < 0 || u < 0 || o >= s || u >= c) continue;
					let f = u * s + o;
					d[f] && e[f] < 0 && (e[f] = r, i[l++] = f);
				}
			}
			u > n && (n = u, t = r), r++;
		}
		for (let n = 0; n < s * c; n++) d[n] && e[n] !== t && (d[n] = 0);
	}
	return d;
}
function Dn(e, t, n, r = {}) {
	let [i, a] = wn(e, t), o = Math.max(3, Math.floor(r.min ?? 4)), s = Math.max(o, Math.floor(r.max ?? 10)), c = Math.max(1, Math.min(8, Math.floor(r.depth ?? 4))), l = new Uint8Array(i * a), u = [], d = (e, t) => {
		e > 0 && t > 0 && e < i - 1 && t < a - 1 && (l[t * i + e] = 1);
	}, f = (e, t) => {
		let [r, i] = e, [a, o] = t, s = n.next() < .5;
		for (let e = Math.min(r, a); e <= Math.max(r, a); e++) d(e, s ? i : o);
		for (let e = Math.min(i, o); e <= Math.max(i, o); e++) d(s ? a : r, e);
	}, p = (e, t, r, i, a) => {
		let c = r >= 2 * (o + 2), l = i >= 2 * (o + 2);
		if (a > 0 && (c || l)) {
			let s = c && (!l || (r > i ? n.next() < .8 : n.next() < .2)), u = s ? r : i, d = o + 2 + n.int(u - 2 * (o + 2) + 1), m = s ? p(e, t, d, i, a - 1) : p(e, t, r, d, a - 1), h = s ? p(e + d, t, r - d, i, a - 1) : p(e, t + d, r, i - d, a - 1);
			return m && h && f(m, h), m ?? h;
		}
		let m = Math.min(r - 2, o + n.int(Math.max(1, s - o + 1))), h = Math.min(i - 2, o + n.int(Math.max(1, s - o + 1)));
		if (m < 1 || h < 1) return null;
		let g = e + 1 + n.int(Math.max(1, r - m - 1)), _ = t + 1 + n.int(Math.max(1, i - h - 1));
		for (let e = _; e < _ + h; e++) for (let t = g; t < g + m; t++) d(t, e);
		let v = {
			x: g,
			y: _,
			w: m,
			h,
			center: [g + (m >> 1), _ + (h >> 1)]
		};
		return u.push(v), v.center;
	};
	return p(0, 0, i, a, c), {
		floor: l,
		rooms: u,
		w: i,
		h: a
	};
}
function On(e, t, n, r, i = 2e3, a = 20) {
	let o = Math.max(1, Number(e) || 1), s = Math.max(1, Number(t) || 1), c = Math.max(.001, Number(n) || 1), l = c / Math.SQRT2, u = Math.ceil(o / l), d = Math.ceil(s / l);
	if (u * d > 1e6) throw Error("poisson : rayon trop petit pour la surface");
	let f = new Int32Array(u * d).fill(-1), p = [], m = [], h = (e, t) => {
		p.push([e, t]), m.push(p.length - 1), f[Math.floor(t / l) * u + Math.floor(e / l)] = p.length - 1;
	};
	h(r.next() * o, r.next() * s);
	let g = Math.min(1e4, Math.max(1, i));
	for (; m.length && p.length < g;) {
		let e = r.int(m.length), [t, n] = p[m[e]], i = !1;
		for (let e = 0; e < a; e++) {
			let e = r.next() * Math.PI * 2, a = c * (1 + r.next()), m = t + Math.cos(e) * a, g = n + Math.sin(e) * a;
			if (m < 0 || g < 0 || m >= o || g >= s) continue;
			let _ = Math.floor(m / l), v = Math.floor(g / l), y = !0;
			for (let e = Math.max(0, v - 2); e <= Math.min(d - 1, v + 2) && y; e++) for (let t = Math.max(0, _ - 2); t <= Math.min(u - 1, _ + 2); t++) {
				let n = f[e * u + t];
				if (n >= 0 && (p[n][0] - m) ** 2 + (p[n][1] - g) ** 2 < c * c) {
					y = !1;
					break;
				}
			}
			if (y) {
				h(m, g), i = !0;
				break;
			}
		}
		i || (m[e] = m[m.length - 1], m.pop());
	}
	return p.map(([e, t]) => [Math.round(e * 1e3) / 1e3, Math.round(t * 1e3) / 1e3]);
}
function kn(e, t) {
	for (let n = e.length - 1; n > 0; n--) {
		let r = t.int(n + 1), i = e[n];
		e[n] = e[r], e[r] = i;
	}
	return e;
}
function An(e, t) {
	let n = 0;
	for (let t of e) t > 0 && (n += t);
	if (!(n > 0)) return -1;
	let r = t.next() * n;
	for (let t = 0; t < e.length; t++) if (e[t] > 0 && (r -= e[t], r < 0)) return t;
	for (let t = e.length - 1; t >= 0; t--) if (e[t] > 0) return t;
	return -1;
}
function jn(e, t) {
	let n = String(e).replace(/\s+/g, "").toLowerCase();
	if (!n || n.length > 120) throw Error(`dés : notation invalide « ${e} »`);
	let r = /([+-]?)(?:(\d*)d(\d+|%|f)(?:(kh|kl|dh|dl)(\d+))?|(\d+))/gy, i = 0, a = 0, o = 0, s = 0, c = 0, l = [];
	for (; i < n.length;) {
		r.lastIndex = i;
		let u = r.exec(n);
		if (!u || u[0] === "" || i > 0 && !u[1]) throw Error(`dés : notation invalide « ${e} »`);
		i = r.lastIndex;
		let d = u[1] === "-" ? -1 : 1;
		if (u[6] !== void 0) {
			let e = Number(u[6]);
			a += d * e, o += d * e, s += d * e;
			continue;
		}
		let f = u[2] === "" || u[2] === void 0 ? 1 : Number(u[2]);
		if (c += f, f < 1 || c > 100) throw Error("dés : 1 à 100 dés");
		let p = u[3] === "f", m = u[3] === "%" ? 100 : p ? 3 : Number(u[3]);
		if (!(m >= 1) || m > 1e3) throw Error("dés : 1 à 1000 faces");
		let h = [];
		for (let e = 0; e < f; e++) h.push(p ? t.int(3) - 1 : 1 + t.int(m));
		let g = h.slice(), _ = f;
		if (u[4]) {
			let e = Math.min(f, Number(u[5])), t = h.slice().sort((e, t) => e - t);
			_ = u[4] === "kh" || u[4] === "kl" ? e : f - e, g = u[4] === "kh" || u[4] === "dl" ? t.slice(f - _) : t.slice(0, _);
		}
		let v = g.reduce((e, t) => e + t, 0);
		a += d * v;
		let y = p ? -_ : _, b = p ? _ : _ * m;
		d > 0 ? (o += y, s += b) : (o -= b, s -= y), l.push({
			die: `${d < 0 ? "-" : ""}${f}d${u[3]}${u[4] ? u[4] + u[5] : ""}`,
			values: h,
			kept: g
		});
	}
	return {
		value: a,
		rolls: l,
		min: o,
		max: s
	};
}
// src/shared/algo/heap.ts
var Mn = class {
	constructor(e = 256) {
		this.size = 0, this.keys = new Int32Array(Math.max(4, e)), this.prio = new Float64Array(Math.max(4, e));
	}
	clear() {
		this.size = 0;
	}
	push(e, t) {
		if (this.size === this.keys.length) {
			let e = new Int32Array(this.keys.length * 2);
			e.set(this.keys), this.keys = e;
			let t = new Float64Array(this.prio.length * 2);
			t.set(this.prio), this.prio = t;
		}
		let n = this.keys, r = this.prio, i = this.size++;
		for (; i > 0;) {
			let e = i - 1 >> 1;
			if (r[e] <= t) break;
			n[i] = n[e], r[i] = r[e], i = e;
		}
		n[i] = e, r[i] = t;
	}
	peekPriority() {
		return this.size ? this.prio[0] : Infinity;
	}
	pop() {
		if (!this.size) return -1;
		let e = this.keys, t = this.prio, n = e[0], r = --this.size;
		if (r > 0) {
			let n = e[r], i = t[r], a = 0;
			for (;;) {
				let n = 2 * a + 1;
				if (n >= r) break;
				let o = n + 1, s = o < r && t[o] < t[n] ? o : n;
				if (t[s] >= i) break;
				e[a] = e[s], t[a] = t[s], a = s;
			}
			e[a] = n, t[a] = i;
		}
		return n;
	}
}, Nn = 1e5, Pn = /* @__PURE__ */ new WeakMap();
function Fn(e) {
	if (!e || typeof e != "object") throw Error("graphe : objet attendu");
	let t = Pn.get(e);
	if (t) return t;
	let n = [], r = /* @__PURE__ */ new Map(), i = [], a = (e) => {
		let t = String(e), a = r.get(t);
		return a === void 0 && (a = n.length, r.set(t, a), n.push(t), i.push([])), a;
	}, o = 0, s = (e, t, n, r) => {
		let s = n == null ? 1 : Number(n);
		if (!(s >= 0) || !Number.isFinite(s)) return;
		if (++o > 1e5) throw Error(`graphe trop grand (${Nn} arêtes au plus)`);
		let c = a(e), l = a(t);
		i[c].push([l, s]), r || i[l].push([c, s]);
	}, c = e;
	if (Array.isArray(c.edges)) {
		if (Array.isArray(c.nodes)) for (let e of c.nodes) a(e && typeof e == "object" ? e.id : e);
		for (let e of c.edges) Array.isArray(e) && e.length >= 2 && s(e[0], e[1], e[2], !!c.directed);
	} else for (let [t, n] of Object.entries(e)) if (a(t), Array.isArray(n)) for (let e of n) s(t, e, 1, !0);
	else if (n && typeof n == "object") for (let [e, r] of Object.entries(n)) s(t, e, r, !0);
	let l = {
		names: n,
		index: r,
		out: i
	};
	return Pn.set(e, l), l;
}
function In(e, t, n = Infinity, r) {
	let i = e.names.length, a = new Float64Array(i).fill(Infinity), o = new Int32Array(i).fill(-1), s = new Mn(64);
	for (let e of t) a[e] = 0, s.push(e, 0);
	let c = -1;
	for (; s.size;) {
		let t = s.peekPriority(), i = s.pop();
		if (!(t > a[i])) {
			if (r?.has(i)) {
				c = i;
				break;
			}
			for (let [r, c] of e.out[i]) {
				let e = t + c;
				e <= n && e < a[r] && (a[r] = e, o[r] = i, s.push(r, e));
			}
		}
	}
	return {
		dist: a,
		prev: o,
		end: c
	};
}
function Ln(e, t, n) {
	let r = Fn(e), i = r.index.get(String(t)), a = new Set((Array.isArray(n) ? n : [n]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0));
	if (i === void 0 || !a.size) return {
		found: !1,
		path: [],
		cost: null
	};
	let { dist: o, prev: s, end: c } = In(r, [i], Infinity, a);
	if (c < 0) return {
		found: !1,
		path: [],
		cost: null
	};
	let l = [];
	for (let e = c; e >= 0; e = s[e]) l.push(r.names[e]);
	return {
		found: !0,
		path: l.reverse(),
		cost: o[c]
	};
}
function Rn(e, t, n) {
	let r = Fn(e), { dist: i } = In(r, (Array.isArray(t) ? t : [t]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0), n), a = {};
	return i.forEach((e, t) => {
		e !== Infinity && (a[r.names[t]] = e);
	}), a;
}
function zn(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) throw Error("tri topologique : objet {nœud: [prérequis]} attendu");
	let t = [], n = /* @__PURE__ */ new Map(), r = (e) => {
		let r = n.get(e);
		return r === void 0 && (r = t.length, n.set(e, r), t.push(e)), r;
	}, i = [];
	for (let [t, n] of Object.entries(e)) {
		let e = r(t);
		for (let t of Array.isArray(n) ? n : []) i.push([r(String(t)), e]);
	}
	if (i.length > 1e5) throw Error("tri topologique : trop d'arêtes");
	let a = new Int32Array(t.length), o = t.map(() => []);
	for (let [e, t] of i) o[e].push(t), a[t]++;
	let s = [];
	for (let e = 0; e < t.length; e++) a[e] || s.push(e);
	let c = [];
	for (let e = 0; e < s.length; e++) {
		let n = s[e];
		c.push(t[n]);
		for (let e of o[n]) --a[e] === 0 && s.push(e);
	}
	if (c.length < t.length) {
		let e = t.filter((e, t) => a[t] > 0);
		throw Error(`tri topologique : cycle entre ${e.join(", ")}`);
	}
	return c;
}
// src/shared/algo/hex.ts
var Bn = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function Vn(e, t) {
	let n = e[0] - t[0], r = e[1] - t[1];
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
function Hn(e) {
	return Bn.map(([t, n]) => [e[0] + t, e[1] + n]);
}
function Un(e, t) {
	let n = -e - t, r = Math.round(e), i = Math.round(t), a = Math.round(n), o = Math.abs(r - e), s = Math.abs(i - t), c = Math.abs(a - n);
	return o > s && o > c ? r = -i - a : s > c && (i = -r - a), [r + 0, i + 0];
}
function Wn(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t)));
	if (n === 0) return [[e[0], e[1]]];
	let r = [], i = [e[0] + Bn[4][0] * n, e[1] + Bn[4][1] * n];
	for (let e = 0; e < 6; e++) for (let t = 0; t < n; t++) r.push(i), i = [i[0] + Bn[e][0], i[1] + Bn[e][1]];
	return r;
}
function Gn(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t))), r = [];
	for (let t = 0; t <= n; t++) r.push(...Wn(e, t));
	return r;
}
function Kn(e, t) {
	let n = Vn(e, t), r = [], i = e[0] + 1e-6, a = e[1] + 1e-6, o = t[0] + 1e-6, s = t[1] + 1e-6;
	for (let e = 0; e <= n; e++) {
		let t = n === 0 ? 0 : e / n;
		r.push(Un(i + (o - i) * t, a + (s - a) * t));
	}
	return r;
}
function qn(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? [t * 1.5 * r, t * Math.sqrt(3) * (i + r / 2)] : [t * Math.sqrt(3) * (r + i / 2), t * 1.5 * i];
}
function Jn(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? Un(2 / 3 * r / t, (-r / 3 + Math.sqrt(3) / 3 * i) / t) : Un((Math.sqrt(3) / 3 * r - i / 3) / t, 2 / 3 * i / t);
}
// src/shared/algo/interp.ts
var Yn = 1.70158, Xn = Yn * 1.525, Zn = 2.70158, Qn = 2 * Math.PI / 3, $n = 2 * Math.PI / 4.5;
function er(e) {
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e -= 1.5 / n) * e + .75 : e < 2.5 / n ? t * (e -= 2.25 / n) * e + .9375 : t * (e -= 2.625 / n) * e + .984375;
}
var tr = {
	linear: (e) => e,
	inQuad: (e) => e * e,
	outQuad: (e) => 1 - (1 - e) * (1 - e),
	inOutQuad: (e) => e < .5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2,
	inCubic: (e) => e ** 3,
	outCubic: (e) => 1 - (1 - e) ** 3,
	inOutCubic: (e) => e < .5 ? 4 * e ** 3 : 1 - (-2 * e + 2) ** 3 / 2,
	inQuart: (e) => e ** 4,
	outQuart: (e) => 1 - (1 - e) ** 4,
	inOutQuart: (e) => e < .5 ? 8 * e ** 4 : 1 - (-2 * e + 2) ** 4 / 2,
	inQuint: (e) => e ** 5,
	outQuint: (e) => 1 - (1 - e) ** 5,
	inOutQuint: (e) => e < .5 ? 16 * e ** 5 : 1 - (-2 * e + 2) ** 5 / 2,
	inSine: (e) => 1 - Math.cos(e * Math.PI / 2),
	outSine: (e) => Math.sin(e * Math.PI / 2),
	inOutSine: (e) => -(Math.cos(Math.PI * e) - 1) / 2,
	inExpo: (e) => e === 0 ? 0 : 2 ** (10 * e - 10),
	outExpo: (e) => e === 1 ? 1 : 1 - 2 ** (-10 * e),
	inOutExpo: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? 2 ** (20 * e - 10) / 2 : (2 - 2 ** (-20 * e + 10)) / 2,
	inCirc: (e) => 1 - Math.sqrt(1 - e * e),
	outCirc: (e) => Math.sqrt(1 - (e - 1) ** 2),
	inOutCirc: (e) => e < .5 ? (1 - Math.sqrt(1 - (2 * e) ** 2)) / 2 : (Math.sqrt(1 - (-2 * e + 2) ** 2) + 1) / 2,
	inBack: (e) => Zn * e ** 3 - Yn * e * e,
	outBack: (e) => 1 + Zn * (e - 1) ** 3 + Yn * (e - 1) ** 2,
	inOutBack: (e) => e < .5 ? (2 * e) ** 2 * (7.189819 * e - Xn) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (e * 2 - 2) + Xn) + 2) / 2,
	inElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : -(2 ** (10 * e - 10)) * Math.sin((e * 10 - 10.75) * Qn),
	outElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : 2 ** (-10 * e) * Math.sin((e * 10 - .75) * Qn) + 1,
	inOutElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? -(2 ** (20 * e - 10) * Math.sin((20 * e - 11.125) * $n)) / 2 : 2 ** (-20 * e + 10) * Math.sin((20 * e - 11.125) * $n) / 2 + 1,
	inBounce: (e) => 1 - er(1 - e),
	outBounce: er,
	inOutBounce: (e) => e < .5 ? (1 - er(1 - 2 * e)) / 2 : (1 + er(2 * e - 1)) / 2,
	smoothstep: (e) => e * e * (3 - 2 * e),
	smootherstep: (e) => e * e * e * (e * (e * 6 - 15) + 10)
};
function nr(e, t) {
	let n = tr[e];
	if (!n) throw Error(`courbe inconnue : ${e} (${Object.keys(tr).join(", ")})`);
	return n(Math.min(1, Math.max(0, t)));
}
var rr = (e, t, n) => e + (t - e) * n;
function ir(e, t, n, r, i, a = !1) {
	let o = n === t ? 0 : (e - t) / (n - t);
	return a && (o = Math.min(1, Math.max(0, o))), r + (i - r) * o;
}
function ar(e, t, n) {
	let r = Math.abs(n);
	return e < t ? Math.min(t, e + r) : Math.max(t, e - r);
}
function or(e, t) {
	let n = (t - e) % 360;
	return n > 180 && (n -= 360), n <= -180 && (n += 360), n;
}
var sr = (e, t, n) => e + or(e, t) * n;
function cr(e, t, n, r, i, a = Infinity) {
	let o = Math.max(1e-4, r), s = 2 / o, c = s * i, l = 1 / (1 + c + .48 * c * c + .235 * c * c * c), u = e - t, d = a * o;
	u = Math.min(d, Math.max(-d, u));
	let f = e - u, p = (n + s * u) * i, m = (n - s * p) * l, h = f + (u + p) * l;
	return t - e > 0 == h > t && (h = t, m = (h - t) / Math.max(i, 1e-6)), {
		value: h,
		velocity: m
	};
}
// src/shared/algo/sight.ts
function lr(e, t, n = 4096) {
	let [r, i] = e, [a, o] = t, s = Math.abs(a - r), c = -Math.abs(o - i), l = r < a ? 1 : -1, u = i < o ? 1 : -1, d = s + c, f = [];
	for (let e = 0; e <= n && (f.push([r, i]), r !== a || i !== o); e++) {
		let e = 2 * d;
		e >= c && (d += c, r += l), e <= s && (d += s, i += u);
	}
	return f;
}
function ur(e, t, n, r = "see") {
	let i = lr(t, n), a = r === "walk" ? i.length : i.length - 1;
	for (let t = 1; t < a; t++) {
		let [n, a] = i[t];
		if (!cn(e, n, a)) return !1;
		let o = a * e.w + n;
		if (r === "see" ? e.opaque[o] : e.cost[o] === Infinity) return !1;
	}
	if (r === "walk" && e.diag && !e.cut) for (let t = 1; t < i.length; t++) {
		let [n, r] = i[t - 1], [a, o] = i[t];
		if (n !== a && r !== o && (e.cost[r * e.w + a] === Infinity || e.cost[o * e.w + n] === Infinity)) return !1;
	}
	return !0;
}
var dr = [
	[
		1,
		0,
		0,
		1
	],
	[
		0,
		1,
		1,
		0
	],
	[
		0,
		-1,
		1,
		0
	],
	[
		-1,
		0,
		0,
		1
	],
	[
		-1,
		0,
		0,
		-1
	],
	[
		0,
		-1,
		-1,
		0
	],
	[
		0,
		1,
		-1,
		0
	],
	[
		1,
		0,
		0,
		-1
	]
];
function fr(e, t, n) {
	let r = new Uint8Array(e.w * e.h), [i, a] = t;
	if (!cn(e, i, a)) return r;
	r[a * e.w + i] = 1;
	let o = Math.max(0, Math.min(512, n)), s = (o + .5) * (o + .5), c = (t, n) => !cn(e, t, n) || e.opaque[n * e.w + t] === 1, l = (t, n, u, d, f, p, m) => {
		if (n < u) return;
		let h = 0;
		for (let g = t; g <= o; g++) {
			let t = !1;
			for (let _ = -g, v = -g; _ <= 0; _++) {
				let y = (_ - .5) / (v + .5), b = (_ + .5) / (v - .5);
				if (n < b) continue;
				if (u > y) break;
				let x = i + _ * d + v * f, S = a + _ * p + v * m;
				_ * _ + v * v <= s && cn(e, x, S) && (r[S * e.w + x] = 1), t ? c(x, S) ? h = b : (t = !1, n = h) : c(x, S) && g < o && (t = !0, l(g + 1, n, y, d, f, p, m), h = b);
			}
			if (t) break;
		}
	};
	for (let [e, t, n, r] of dr) l(1, 1, 0, e, t, n, r);
	return r;
}
// src/shared/algo/path.ts
var pr = 65536, mr = new Mn(1024), hr = /* @__PURE__ */ new Float64Array(), gr = /* @__PURE__ */ new Int32Array(), _r = /* @__PURE__ */ new Uint32Array(), vr = /* @__PURE__ */ new Uint32Array(), yr = 0;
function br(e) {
	hr.length < e && (hr = new Float64Array(e), gr = new Int32Array(e), _r = new Uint32Array(e), vr = new Uint32Array(e), yr = 0), yr = yr + 1 >>> 0, yr === 0 && (_r.fill(0), vr.fill(0), yr = 1);
}
function xr(e, t, n, r = pr) {
	let { w: i, h: a, diag: o, cut: s } = e, c = i * a, l = {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	};
	if (!t.length || !n.length) return l;
	br(c);
	let u = hr, d = gr, f = _r, p = vr, m = yr, h = n.map((e) => e % i), g = n.map((e) => (e - e % i) / i), _ = new Set(n), v = e.minCost > 0 ? e.minCost : 1, y = (e) => {
		let t = e % i, n = (e - t) / i, r = Infinity;
		for (let e = 0; e < h.length; e++) {
			let i = Math.abs(t - h[e]), a = Math.abs(n - g[e]), s = o ? i + a + (Math.SQRT2 - 2) * Math.min(i, a) : i + a;
			s < r && (r = s);
		}
		return r * v;
	};
	mr.clear();
	for (let e of t) e < 0 || e >= c || (u[e] = 0, d[e] = -1, f[e] = m, mr.push(e, y(e)));
	let b = 0, x = -1;
	for (; mr.size && b < r;) {
		let t = mr.pop();
		if (p[t] === m) continue;
		if (p[t] = m, b++, _.has(t)) {
			x = t;
			break;
		}
		let n = t % i, r = (t - n) / i, c = u[t], l = o ? 8 : 4;
		for (let o = 0; o < l; o++) {
			let l = n + Sr[o], h = r + Cr[o];
			if (l < 0 || h < 0 || l >= i || h >= a) continue;
			let g = h * i + l;
			if (p[g] === m) continue;
			let _ = e.cost(g);
			if (_ === Infinity) continue;
			if (o >= 4) {
				if (!s && (e.cost(r * i + l) === Infinity || e.cost(h * i + n) === Infinity)) continue;
				_ *= Math.SQRT2;
			}
			let v = c + _;
			(f[g] !== m || v < u[g]) && (f[g] = m, u[g] = v, d[g] = t, mr.push(g, v + y(g) * 1.0000001));
		}
	}
	if (x < 0) return {
		...l,
		visited: b
	};
	let S = [];
	for (let e = x; e >= 0; e = d[e]) S.push(e);
	return S.reverse(), {
		found: !0,
		cells: S,
		cost: u[x],
		visited: b
	};
}
var Sr = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], Cr = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function wr(e) {
	let t = e.cost;
	return {
		w: e.w,
		h: e.h,
		cost: (e) => t[e],
		diag: e.diag,
		cut: e.cut,
		minCost: e.minCost
	};
}
function Tr(e, t) {
	return cn(e, t[0], t[1]) ? t[1] * e.w + t[0] : -1;
}
function Er(e, t, n, r = pr) {
	let i = Tr(e, t), a = n.map((t) => Tr(e, t)).filter((t) => t >= 0 && e.cost[t] !== Infinity);
	return i < 0 ? {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	} : xr(wr(e), [i], a, r);
}
function Dr(e, t) {
	if (t.length < 3) return t.slice();
	let n = [t[0]], r = t[0];
	for (let i = 2; i < t.length; i++) ur(e, gn(e, r), gn(e, t[i]), "walk") || (r = t[i - 1], n.push(r));
	return n.push(t[t.length - 1]), n;
}
function Or(e, t, n = Infinity) {
	let r = e.w * e.h, i = new Float64Array(r).fill(Infinity), a = new Mn(256);
	for (let n of t) {
		let t = Tr(e, n);
		t < 0 || e.cost[t] === Infinity || (i[t] = 0, a.push(t, 0));
	}
	for (; a.size;) {
		let t = a.peekPriority(), r = a.pop();
		t > i[r] || pn(e, r, (e, r) => {
			let o = t + r;
			o <= n && o < i[e] && (i[e] = o, a.push(e, o));
		});
	}
	return i;
}
var kr = /* @__PURE__ */ new Map(), Ar = 8;
function jr(e, t) {
	let n = `${e.key}|${t.map((e) => e.join(",")).join(";")}`, r = kr.get(n);
	return r ? (kr.delete(n), kr.set(n, r), r) : (r = Or(e, t), kr.set(n, r), kr.size > Ar && kr.delete(kr.keys().next().value), r);
}
function Mr(e, t, n, r = !1) {
	let i = Tr(e, n);
	if (i < 0 || !Number.isFinite(t[i]) || !r && t[i] === 0) return n;
	let a = i, o = r ? -t[i] : t[i], s = Infinity;
	return pn(e, i, (e, n) => {
		let c = t[e];
		if (!Number.isFinite(c)) return;
		let l = r ? -c : c;
		(l < o - 1e-9 || a !== i && Math.abs(l - o) <= 1e-9 && n < s) && (a = e, o = l, s = n);
	}), gn(e, a);
}
function Nr(e, t, n) {
	let r = Or(e, [t], n), i = [];
	for (let t = 0; t < r.length; t++) if (r[t] !== Infinity) {
		let [n, a] = gn(e, t);
		i.push([
			n,
			a,
			Math.round(r[t] * 1e3) / 1e3
		]);
	}
	return i;
}
// src/shared/algo/rng.ts
var Pr = class {
	constructor(e) {
		this.seed = Fr(e);
	}
	next() {
		this.seed = this.seed + 1831565813 >>> 0;
		let e = this.seed;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	}
	int(e) {
		return Math.floor(this.next() * Math.max(1, Math.floor(e)));
	}
	range(e, t) {
		return e + Math.floor(this.next() * (t - e + 1));
	}
};
function Fr(e) {
	if (typeof e == "string") {
		let t = 2166136261;
		for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
		return t >>> 0;
	}
	let t = Number(e);
	return Number.isFinite(t) ? t >>> 0 : 0;
}
// src/shared/algo/board.ts
var Ir = [
	[1, 0],
	[0, 1],
	[1, 1],
	[1, -1]
];
function Lr(e, t, n, r = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("plateau : lignes de texte attendues");
	let i = e.map((e) => [...String(e)]), a = i.length, o = Math.max(...i.map((e) => e.length));
	if (o * a > 400) throw Error("plateau : 400 cases au plus (20 × 20)");
	let s = (r.empty ?? ".").slice(0, 1) || ".", c = String(t).slice(0, 1), l = n ? String(n).slice(0, 1) : "";
	if (!l) for (let e of i) for (let t of e) !l && t !== s && t !== c && (l = t);
	l ||= c === "o" ? "x" : "o";
	let u = new Int8Array(o * a);
	i.forEach((e, t) => {
		for (let n = 0; n < o; n++) {
			let r = e[n] ?? s;
			u[t * o + n] = r === c ? 1 : r === l ? 2 : 0;
		}
	});
	let d = Math.max(2, Math.min(Math.max(o, a), Math.floor(r.n ?? (Math.max(o, a) <= 4 ? 3 : Math.max(o, a) >= 9 ? 5 : 4)))), f = [];
	for (let e = 0; e < a; e++) for (let t = 0; t < o; t++) for (let [n, r] of Ir) {
		let i = t + n * (d - 1), s = e + r * (d - 1);
		if (i < 0 || s < 0 || i >= o || s >= a) continue;
		let c = new Int32Array(d);
		for (let i = 0; i < d; i++) c[i] = (e + r * i) * o + t + n * i;
		f.push(c);
	}
	return {
		w: o,
		h: a,
		cells: u,
		chars: [
			s,
			c,
			l
		],
		n: d,
		gravity: !!r.gravity,
		windows: f
	};
}
function Rr(e, t = e.cells) {
	for (let n of e.windows) {
		let e = t[n[0]];
		if (!e) continue;
		let r = !0;
		for (let i = 1; i < n.length; i++) if (t[n[i]] !== e) {
			r = !1;
			break;
		}
		if (r) return {
			who: e,
			line: Array.from(n)
		};
	}
	return {
		who: 0,
		line: []
	};
}
function zr(e, t, n) {
	let r = t[n], i = n % e.w, a = (n - i) / e.w;
	for (let [n, o] of Ir) {
		let s = 1;
		for (let c = 1; c < e.n; c++) {
			let l = i + n * c, u = a + o * c;
			if (l < 0 || u < 0 || l >= e.w || u >= e.h || t[u * e.w + l] !== r) break;
			s++;
		}
		for (let c = 1; c < e.n; c++) {
			let l = i - n * c, u = a - o * c;
			if (l < 0 || u < 0 || l >= e.w || u >= e.h || t[u * e.w + l] !== r) break;
			s++;
		}
		if (s >= e.n) return !0;
	}
	return !1;
}
function Br(e, t = e.cells) {
	let n = [];
	if (e.gravity) {
		for (let r = 0; r < e.w; r++) for (let i = e.h - 1; i >= 0; i--) if (!t[i * e.w + r]) {
			n.push(i * e.w + r);
			break;
		}
	} else if (e.w * e.h <= 25) for (let e = 0; e < t.length; e++) t[e] || n.push(e);
	else {
		let r = !1;
		for (let i = 0; i < t.length; i++) {
			if (t[i]) {
				r = !0;
				continue;
			}
			let a = i % e.w, o = (i - a) / e.w, s = !1;
			for (let n = Math.max(0, o - 2); n <= Math.min(e.h - 1, o + 2) && !s; n++) for (let r = Math.max(0, a - 2); r <= Math.min(e.w - 1, a + 2); r++) if (t[n * e.w + r]) {
				s = !0;
				break;
			}
			s && n.push(i);
		}
		r || n.push(Math.floor(e.h / 2) * e.w + Math.floor(e.w / 2));
	}
	let r = (e.w - 1) / 2, i = (e.h - 1) / 2;
	return n.sort((t, n) => Math.hypot(t % e.w - r, Math.floor(t / e.w) - i) - Math.hypot(n % e.w - r, Math.floor(n / e.w) - i));
}
function Vr(e, t, n) {
	let r = 0;
	for (let i of e.windows) {
		let e = 0, a = 0;
		for (let r = 0; r < i.length; r++) {
			let o = t[i[r]];
			o === n ? e++ : o && a++;
		}
		e && !a ? r += 8 ** e : a && !e && (r -= 8 ** a * 1.2);
	}
	return r;
}
var Hr = 1e9;
function Ur(e, t = 12, n = 40) {
	let r = e.cells.slice(), i = performance.now(), a = 0, o = !1, s = /* @__PURE__ */ new Map(), c = (t, l, u, d, f) => {
		if (!(++a & 63) && performance.now() - i > n && (o = !0), o) return 0;
		let p = Br(e, r);
		if (!p.length) return 0;
		if (l === 0) return Vr(e, r, t);
		let m = l > 2 ? r.join("") + t : "";
		if (m) {
			let e = s.get(m);
			if (e && e.d >= l) return e.v;
		}
		let h = -Infinity;
		for (let n of p) {
			r[n] = t;
			let i = zr(e, r, n) ? Hr - f : -c(3 - t, l - 1, -d, -u, f + 1);
			if (r[n] = 0, o) return 0;
			if (i > h && (h = i), i > u && (u = i), u >= d) break;
		}
		return m && s.size < 2e5 && s.set(m, {
			d: l,
			v: h
		}), h;
	}, l = Br(e, r);
	if (!l.length) return {
		move: -1,
		score: 0,
		depth: 0,
		nodes: 0
	};
	let u = {
		move: l[0],
		score: 0,
		depth: 0,
		nodes: 0
	};
	for (let t of l) {
		r[t] = 1;
		let n = zr(e, r, t);
		if (r[t] = 0, n) return {
			move: t,
			score: Hr,
			depth: 1,
			nodes: l.length
		};
	}
	let d = r.reduce((e, t) => e + +!t, 0);
	for (let e = 1; e <= Math.min(t, d); e++) {
		let t = -1, n = -Infinity, i = -Infinity, s = [u.move, ...l.filter((e) => e !== u.move)];
		for (let a of s) {
			r[a] = 1;
			let s = -c(2, e - 1, -Infinity, -i, 1);
			if (r[a] = 0, o) break;
			s > n && (n = s, t = a), s > i && (i = s);
		}
		if (o || (u = {
			move: t,
			score: n,
			depth: e,
			nodes: a
		}, Math.abs(n) >= 999999900)) break;
	}
	return u.nodes = a, u;
}
function Wr(e, t, n = 3e3, r = 40) {
	let i = Br(e), a = (t, n, r, i, a) => ({
		move: t,
		parent: n,
		kids: [],
		untried: a ? [] : Br(e, i),
		wins: 0,
		visits: 0,
		who: r
	}), o = a(-1, null, 2, e.cells, !1), s = performance.now(), c = 0, l = new Int8Array(e.cells.length), u = new Int32Array(e.cells.length);
	for (; c < n && !(performance.now() - s > r); c++) {
		l.set(e.cells);
		let n = o, r = 0;
		for (; !n.untried.length && n.kids.length;) {
			let t = Math.log(n.visits), i = n.kids[0], a = -Infinity;
			for (let e of n.kids) {
				let n = e.wins / e.visits + 1.4 * Math.sqrt(t / e.visits);
				n > a && (a = n, i = e);
			}
			n = i, l[n.move] = n.who, zr(e, l, n.move) && (r = n.who);
		}
		if (!r && n.untried.length) {
			let i = t.int(n.untried.length), o = n.untried[i];
			n.untried[i] = n.untried[n.untried.length - 1], n.untried.pop();
			let s = 3 - n.who;
			l[o] = s;
			let c = zr(e, l, o), u = a(o, n, s, l, c);
			n.kids.push(u), n = u, c && (r = s);
		}
		let i = 3 - n.who;
		if (!r) {
			if (e.gravity) for (; !r;) {
				let n = Br(e, l);
				if (!n.length) break;
				let a = n[t.int(n.length)];
				l[a] = i, zr(e, l, a) && (r = i), i = 3 - i;
			}
			else {
				let n = 0;
				for (let e = 0; e < l.length; e++) l[e] || (u[n++] = e);
				for (; !r && n;) {
					let a = t.int(n), o = u[a];
					u[a] = u[--n], l[o] = i, zr(e, l, o) && (r = i), i = 3 - i;
				}
			}
		}
		for (let e = n; e; e = e.parent) e.visits++, e.wins += r === 0 ? .5 : +(r === e.who);
	}
	let d = null;
	for (let e of o.kids) (!d || e.visits > d.visits) && (d = e);
	return {
		move: d ? d.move : i[0] ?? -1,
		score: d ? Math.round(d.wins / d.visits * 1e3) / 1e3 : 0,
		depth: 0,
		nodes: c,
		playouts: c
	};
}
// src/shared/algo/voronoi.ts
function Gr(e, t, n, r, i = 0, a = "euclid") {
	let o = Math.max(1, Math.min(256, Math.floor(r))), s = [];
	for (let r = 0; r < o; r++) s.push([n.next() * e, n.next() * t]);
	let c = new Int32Array(e * t), l = () => {
		for (let n = 0; n < t; n++) for (let t = 0; t < e; t++) {
			let r = 0, i = Infinity;
			for (let e = 0; e < s.length; e++) {
				let o = t + .5 - s[e][0], c = n + .5 - s[e][1], l = a === "manhattan" ? Math.abs(o) + Math.abs(c) : o * o + c * c;
				l < i && (i = l, r = e);
			}
			c[n * e + t] = r;
		}
	};
	l();
	for (let n = 0; n < Math.min(10, i); n++) {
		let n = new Float64Array(o), r = new Float64Array(o), i = new Float64Array(o);
		for (let a = 0; a < e * t; a++) {
			let t = c[a];
			n[t] += a % e + .5, r[t] += Math.floor(a / e) + .5, i[t]++;
		}
		s = s.map((e, t) => i[t] ? [n[t] / i[t], r[t] / i[t]] : e), l();
	}
	return {
		label: c,
		sites: s.map(([e, t]) => [Math.round(e * 100) / 100, Math.round(t * 100) / 100])
	};
}
function Kr(e) {
	let t = e.length;
	if (t < 3) return [];
	if (t > 2e3) throw Error("delaunay : 2000 points au plus");
	let n = Infinity, r = Infinity, i = -Infinity, a = -Infinity;
	for (let [t, o] of e) t < n && (n = t), o < r && (r = o), t > i && (i = t), o > a && (a = o);
	let o = Math.max(i - n, a - r) || 1, s = (n + i) / 2, c = (r + a) / 2, l = e.concat([
		[s - 20 * o, c - o],
		[s, c + 20 * o],
		[s + 20 * o, c - o]
	]), u = (e, t, n) => {
		let [r, i] = l[e], [a, o] = l[t], [s, c] = l[n], u = 2 * (r * (o - c) + a * (c - i) + s * (i - o));
		if (Math.abs(u) < 1e-12) return {
			a: e,
			b: t,
			c: n,
			x: 0,
			y: 0,
			r2: Infinity
		};
		let d = r * r + i * i, f = a * a + o * o, p = s * s + c * c, m = (d * (o - c) + f * (c - i) + p * (i - o)) / u, h = (d * (s - a) + f * (r - s) + p * (a - r)) / u;
		return {
			a: e,
			b: t,
			c: n,
			x: m,
			y: h,
			r2: (r - m) ** 2 + (i - h) ** 2
		};
	}, d = [u(t, t + 1, t + 2)];
	for (let e = 0; e < t; e++) {
		let [t, n] = l[e], r = [], i = [];
		for (let e of d) ((t - e.x) ** 2 + (n - e.y) ** 2 < e.r2 * (1 + 1e-12) ? r : i).push(e);
		let a = /* @__PURE__ */ new Map();
		for (let e of r) for (let [t, n] of [
			[e.a, e.b],
			[e.b, e.c],
			[e.c, e.a]
		]) {
			let e = t < n ? `${t},${n}` : `${n},${t}`;
			a.has(e) ? a.delete(e) : a.set(e, [t, n]);
		}
		for (let [t, n] of a.values()) i.push(u(t, n, e));
		d = i;
	}
	return d.filter((e) => e.a < t && e.b < t && e.c < t).map((e) => [
		e.a,
		e.b,
		e.c
	]);
}
function qr(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let [r, i, a] of e) for (let [e, o] of [
		[r, i],
		[i, a],
		[a, r]
	]) {
		e > o && ([e, o] = [o, e]);
		let r = `${e},${o}`;
		t.has(r) || (t.add(r), n.push([e, o]));
	}
	return n;
}
function Jr(e, t) {
	let n = Int32Array.from({ length: e }, (e, t) => t), r = (e) => {
		for (; n[e] !== e;) e = n[e] = n[n[e]];
		return e;
	}, i = [];
	for (let e of t.slice().sort((e, t) => e[2] - t[2])) {
		let t = r(e[0]), a = r(e[1]);
		t !== a && (n[t] = a, i.push(e));
	}
	return i;
}
// src/shared/algo/wfc.ts
var Yr = [
	1,
	0,
	-1,
	0
], Xr = [
	0,
	1,
	0,
	-1
];
function Zr(e, t, n, r, i = {}) {
	let a = e.length, o = Math.max(...e.map((e) => [...e].length)), s = e.map((e) => [...e]), c = [], l = /* @__PURE__ */ new Map(), u = [];
	for (let e of s) for (let t of e) {
		let e = l.get(t);
		if (e === void 0) {
			if (e = c.length, e >= 32) throw Error("wfc : 32 tuiles différentes au plus dans l'exemple");
			l.set(t, e), c.push(t), u.push(0);
		}
		u[e]++;
	}
	let d = c.length;
	if (!d) throw Error("wfc : exemple vide");
	let f = [
		0,
		1,
		2,
		3
	].map(() => new Uint32Array(d));
	for (let e = 0; e < a; e++) for (let t = 0; t < s[e].length; t++) {
		let n = l.get(s[e][t]);
		for (let r = 0; r < 4; r++) {
			let c = t + Yr[r], u = e + Xr[r];
			i.wrapSample && (c = (c + o) % o, u = (u + a) % a), u < 0 || u >= a || c < 0 || c >= s[u].length || (f[r][n] |= 1 << l.get(s[u][c]));
		}
	}
	let p = d === 32 ? 4294967295 : (1 << d) - 1, m = u.map((e) => Math.log(e)), h = t * n, g = Math.max(1, Math.min(20, i.tries ?? 8)), _ = (e) => (e -= e >>> 1 & 1431655765, e = (e & 858993459) + (e >>> 2 & 858993459), (e + (e >>> 4) & 252645135) * 16843009 >>> 24);
	for (let e = 0; e < g; e++) {
		let e = new Uint32Array(h).fill(p >>> 0), a = 0, o = 0;
		for (let e = 0; e < d; e++) a += u[e], o += u[e] * m[e];
		let s = new Float64Array(h).fill(a), g = new Float64Array(h).fill(o), v = new Uint8Array(h).fill(d), y = new Float64Array(h);
		for (let e = 0; e < h; e++) y[e] = r.next() * 1e-6;
		let b = [], x = (e) => Math.log(s[e]) - g[e] / s[e] + y[e], S = new Mn(h * 2), C = !0, w = (t, n) => {
			let r = (e[t] & n) >>> 0;
			if (r === e[t]) return !0;
			for (let n = (e[t] & ~r) >>> 0; n; n &= n - 1) {
				let e = 31 - Math.clz32(n & -n);
				s[t] -= u[e], g[t] -= u[e] * m[e];
			}
			return e[t] = r, v[t] = _(r), r ? (v[t] > 1 && S.push(t, x(t)), b.push(t), !0) : !1;
		}, ee = () => {
			for (; b.length;) {
				let r = b.pop(), a = r % t, o = (r - a) / t;
				for (let s = 0; s < 4; s++) {
					let c = a + Yr[s], l = o + Xr[s];
					if (i.periodic) c = (c + t) % t, l = (l + n) % n;
					else if (c < 0 || l < 0 || c >= t || l >= n) continue;
					let u = 0, d = e[r];
					for (; d;) {
						let e = 31 - Math.clz32(d & -d);
						u |= f[s][e], d &= d - 1;
					}
					if (!w(l * t + c, u >>> 0)) return !1;
				}
			}
			return !0;
		};
		if (i.fixed && (i.fixed.forEach((e, r) => [...e].forEach((e, i) => {
			if (!C || r >= n || i >= t || e === "?") return;
			let a = l.get(e);
			C = a !== void 0 && w(r * t + i, 1 << a);
		})), C &&= ee(), !C)) return null;
		for (let e = 0; e < h; e++) v[e] > 1 && S.push(e, x(e));
		for (; C;) {
			let t = -1;
			for (; S.size;) {
				let e = S.peekPriority(), n = S.pop();
				if (v[n] > 1 && Math.abs(e - x(n)) < 1e-12) {
					t = n;
					break;
				}
			}
			if (t < 0) break;
			let n = e[t], i = 0;
			for (let e = n; e; e &= e - 1) i += u[31 - Math.clz32(e & -e)];
			let a = r.next() * i, o = 0;
			for (; n && (o = 31 - Math.clz32(n & -n), a -= u[o], !(a < 0)); n &= n - 1);
			C = w(t, 1 << o) && ee();
		}
		if (C) {
			let r = [];
			for (let i = 0; i < n; i++) {
				let n = "";
				for (let r = 0; r < t; r++) n += c[31 - Math.clz32(e[i * t + r])];
				r.push(n);
			}
			return r;
		}
	}
	return null;
}
// src/shared/algo/contours.ts
var Qr = (e) => Math.round(e * 100) / 100 + 0;
function $r(e, t, n = {}) {
	let r = e.w, i = e.h, a = n.border === "fill", o = (e, n) => e < 0 || n < 0 || e >= r || n >= i ? a : t(n * r + e), s = r + 3, c = (e, t) => (t + 1) * s + (e + 1), l = /* @__PURE__ */ new Map(), u = (e, t, n, r) => {
		let i = c(e, t), a = l.get(i);
		a || l.set(i, a = []), a.push(c(n, r));
	}, d = a ? -1 : 0, f = a ? r : r - 1, p = a ? -1 : 0, m = a ? i : i - 1;
	for (let e = p; e <= m; e++) for (let t = d; t <= f; t++) {
		if (!o(t, e)) continue;
		let n = (e, t) => e < d || t < p || e > f || t > m ? !a : !o(e, t);
		n(t, e - 1) && u(t + 1, e, t, e), n(t + 1, e) && u(t + 1, e + 1, t + 1, e), n(t, e + 1) && u(t, e + 1, t + 1, e + 1), n(t - 1, e) && u(t, e, t, e + 1);
	}
	let h = (e) => e % s - 1, g = (e) => Math.floor(e / s) - 1, _ = [], v = Math.max(1, Math.min(2e3, n.max ?? 2e3));
	for (let [e, t] of l) for (; t.length && _.length < v;) {
		let n = [], a = e, o = t.pop();
		n.push([h(e), g(e)]);
		let s = 0;
		for (; o !== e && s++ < 4 * (r + 3) * (i + 3);) {
			n.push([h(o), g(o)]);
			let e = l.get(o);
			if (!e || !e.length) break;
			let t = 0;
			if (e.length > 1) {
				let n = h(o) - h(a), r = g(o) - g(a), i = -Infinity;
				e.forEach((e, a) => {
					let s = h(e) - h(o), c = g(e) - g(o), l = n * c - r * s;
					l > i && (i = l, t = a);
				});
			}
			a = o, o = e.splice(t, 1)[0];
		}
		n.length >= 3 && _.push(n);
	}
	let y = n.scale ?? 1, [b, x] = n.offset ?? [0, 0], S = n.minArea ?? 0, C = Math.max(0, Math.min(4, Math.floor(n.smooth ?? 2))), w = [];
	for (let e of _) {
		let t = ei(e.map((t, n) => {
			let r = e[(n + 1) % e.length];
			return [(t[0] + r[0]) / 2, (t[1] + r[1]) / 2];
		}));
		if (t.length < 3) continue;
		let n = ni(t);
		if (Math.abs(n) < S) continue;
		let r = t;
		for (let e = 0; e < C; e++) r = ti(r);
		w.push({
			points: r.map(([e, t]) => [Qr(e * y + b), Qr(t * y + x)]),
			hole: n < 0,
			depth: 0,
			area: Qr(Math.abs(n) * y * y)
		});
	}
	for (let e of w) {
		let t = e.points[0], n = 0;
		for (let r of w) r !== e && r.area > e.area && ri(t, r.points) && n++;
		e.depth = n;
	}
	return w.sort((e, t) => e.depth - t.depth || t.area - e.area);
}
function ei(e) {
	let t = e.length, n = [];
	for (let r = 0; r < t; r++) {
		let i = e[(r - 1 + t) % t], a = e[r], o = e[(r + 1) % t];
		(a[0] - i[0]) * (o[1] - a[1]) - (a[1] - i[1]) * (o[0] - a[0]) !== 0 && n.push(a);
	}
	return n;
}
function ti(e) {
	let t = [], n = e.length;
	for (let r = 0; r < n; r++) {
		let i = e[r], a = e[(r + 1) % n];
		t.push([i[0] * .75 + a[0] * .25, i[1] * .75 + a[1] * .25], [i[0] * .25 + a[0] * .75, i[1] * .25 + a[1] * .75]);
	}
	return t;
}
function ni(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r[0] * i[1] - i[0] * r[1];
	}
	return -t / 2;
}
function ri(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
// src/shared/algo/jsonata.ts
var L = (e) => an(e), R = (e, t) => Number.isFinite(Number(e)) && e !== null && e !== "" ? Number(e) : t, ii = (e, t) => t.map((t) => gn(e, t)), ai = (e, t) => {
	let n = on(e);
	if (!n) throw Error(`${t} : case [x, y] attendue`);
	return n;
}, oi = (e) => Math.round(e * 1e3) / 1e3, si = (e, t) => e.kind === "rows" ? String(t ?? "").slice(0, 1) || " " : typeof t == "number" ? t : String(t);
function ci(e, t, n, r, i) {
	let a = [];
	for (let o = 0; o < n; o++) {
		let n = "";
		for (let a = 0; a < t; a++) n += e[o * t + a] ? r : i;
		a.push(n);
	}
	return a;
}
function li(e, t, n) {
	let r = I(e, n), i = on(t);
	if (!(!i || i[0] < 0 || i[1] < 0 || i[0] >= r.w || i[1] >= r.h)) return r.values[r.code[i[1] * r.w + i[0]]];
}
function ui(e, t, n) {
	let r = I(e), i = /* @__PURE__ */ new Map();
	for (let e of sn(t)) e[0] >= 0 && e[1] >= 0 && e[0] < r.w && e[1] < r.h && i.set(e[1] * r.w + e[0], si(r, n));
	return mn(e, r, i);
}
function di(e, t) {
	let n = I(e);
	return yn(n, si(n, t));
}
function fi(e, t, n) {
	let r = I(e, n), i = L(n);
	return ii(r, _n(r, ai(t, "$gridFlood"), {
		diag: !!i.diag,
		match: i.match === "walkable" ? "walkable" : "same",
		max: R(i.max, Infinity)
	}));
}
function pi(e, t, n, r) {
	let i = I(e, r), a = L(r), o = si(i, n), s = _n(i, ai(t, "$gridFill"), {
		diag: !!a.diag,
		match: a.match === "walkable" ? "walkable" : "same",
		max: R(a.max, Infinity)
	});
	return mn(e, i, new Map(s.map((e) => [e, o])));
}
function mi(e, t) {
	let n = I(e, t), r = L(t), i = r.values == null ? null : (Array.isArray(r.values) ? r.values : n.kind === "rows" ? [...String(r.values)] : [r.values]).map((e) => si(n, e)), { labels: a, list: o } = vn(n, {
		diag: !!r.diag,
		values: i
	}), s = o.map((e) => ({ ...e }));
	if (r.cells) {
		let e = s.map(() => []);
		for (let t = 0; t < a.length; t++) a[t] >= 0 && e[a[t]].length < 4096 && e[a[t]].push(gn(n, t));
		s.forEach((t, n) => t.cells = e[n]);
	}
	return s;
}
function hi(e, t, n, r) {
	let i = I(e, r), a = L(r), o = Er(i, ai(t, "$gridPath"), sn(n), Math.min(pr, R(a.maxVisits, pr))), s = o.found && a.smooth ? Dr(i, o.cells) : o.cells;
	return {
		found: o.found,
		path: ii(i, s),
		cost: o.found ? oi(o.cost) : null,
		visited: o.visited
	};
}
function gi(e, t, n) {
	let r = I(e, n), i = Or(r, sn(t), R(L(n).max, Infinity)), a = [];
	for (let e = 0; e < r.h; e++) {
		let t = [];
		for (let n = 0; n < r.w; n++) {
			let a = i[e * r.w + n];
			t.push(a === Infinity ? -1 : oi(a));
		}
		a.push(t);
	}
	return a;
}
function _i(e, t, n, r) {
	let i = I(e, r);
	return Mr(i, jr(i, sn(n)), ai(t, "$gridNext"), !!L(r).flee);
}
function vi(e, t, n, r) {
	return Nr(I(e, r), ai(t, "$gridReach"), R(n, 0));
}
function yi(e, t) {
	return lr(ai(e, "$gridLine"), ai(t, "$gridLine"));
}
function bi(e, t, n, r) {
	return ur(I(e, r), ai(t, "$gridSight"), ai(n, "$gridSight"), L(r).walk ? "walk" : "see");
}
function xi(e, t, n, r) {
	let i = I(e, r), a = L(r), o = fr(i, ai(t, "$gridFov"), R(n, 8));
	if (a.as === "mask") {
		let e = String(a.on ?? "1").slice(0, 1) || "1", t = String(a.off ?? "0").slice(0, 1) || "0";
		return Array.isArray(a.into) && a.into.forEach((t, n) => {
			let r = String(t);
			for (let t = 0; t < Math.min(r.length, i.w) && n < i.h; t++) r[t] === e && (o[n * i.w + t] = 1);
		}), ci(o, i.w, i.h, e, t);
	}
	let s = [];
	for (let e = 0; e < o.length; e++) o[e] && s.push(gn(i, e));
	return s;
}
function Si(e, t, n) {
	let r = I(e), i = L(n), a = i.ignore == null ? [] : (Array.isArray(i.ignore) ? i.ignore : r.kind === "rows" ? [...String(i.ignore)] : [i.ignore]).map((e) => si(r, e));
	return bn(r, R(t, 3), {
		diag: !!i.diag,
		ignore: a
	});
}
function Ci(e, t, n, r) {
	let i = I(e, r), a = n === "up" || n === "left" || n === "right" ? n : "down", o = xn(i, si(i, t), a);
	return o ? hn(i, o) : e;
}
function wi(e, t, n) {
	let r = I(e), i = L(n), a = si(r, i.alive ?? (r.kind === "rows" ? "#" : 1)), o = si(r, i.dead ?? (r.kind === "rows" ? "." : 0)), s = r.values.indexOf(a), c = new Uint8Array(r.w * r.h);
	for (let e = 0; e < c.length; e++) c[e] = +(r.code[e] === s);
	let l = Sn(typeof t == "string" && t ? t : "B3/S23"), u = Math.max(1, Math.min(64, Math.floor(R(i.steps, 1))));
	for (let e = 0; e < u; e++) c = Cn(c, r.w, r.h, l, !!i.wrap, i.edge === "alive");
	return hn(r, c, [o, a]);
}
function Ti(e, t) {
	let n = L(t), r = I(e, t), i;
	if (n.values == null) i = (e) => r.cost[e] === Infinity;
	else {
		let e = (Array.isArray(n.values) ? n.values : r.kind === "rows" ? [...String(n.values)] : [n.values]).map((e) => si(r, e)), t = new Set(e.map((e) => r.values.indexOf(e)).filter((e) => e >= 0));
		i = (e) => t.has(r.code[e]);
	}
	let a = Array.isArray(n.offset) ? [R(n.offset[0], 0), R(n.offset[1], 0)] : void 0, o = $r(r, i, {
		border: n.border === "fill" ? "fill" : "empty",
		smooth: R(n.smooth, 2),
		scale: R(n.scale, 1),
		offset: a,
		minArea: R(n.minArea, 0)
	}), s = n.sprites && typeof n.sprites == "object" ? n.sprites : null;
	if (!s) return o;
	let c = String(s.prefix ?? "paroi");
	return o.slice(0, 500).map((e, t) => {
		let n = {
			name: `${c}${t}`,
			shape: "polygon",
			x: 0,
			y: 0,
			points: e.points,
			fill: e.hole ? s.holeFill ?? "#0b1020" : s.fill ?? "#1e293b",
			z: R(s.z, 0) + e.depth
		};
		return s.stroke && (n.stroke = s.stroke), s.line != null && (n.line = s.line), s.layer && (n.layer = s.layer), n;
	});
}
function Ei(e, t, n, r) {
	return ci(e, t, n, String(r.floor ?? ".").slice(0, 1) || ".", String(r.wall ?? "#").slice(0, 1) || "#");
}
function Di(e, t, n, r) {
	let i = L(r), a = [
		"backtracker",
		"prim",
		"kruskal",
		"wilson"
	].includes(String(i.algo)) ? i.algo : "backtracker", o = Tn(e, t, new Pr(n), a);
	return Ei(o.open, o.w, o.h, i);
}
function Oi(e, t, n, r) {
	let i = L(r), a = Math.max(1, Math.min(256, Math.floor(R(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(R(t, 1))));
	return Ei(En(a, o, new Pr(n), R(i.fill, .45), R(i.steps, 4), typeof i.rule == "string" ? i.rule : void 0, i.keep !== "all"), a, o, i);
}
function ki(e, t, n, r) {
	let i = L(r), a = Dn(e, t, new Pr(n), {
		min: R(i.min, 4),
		max: R(i.max, 10),
		depth: R(i.depth, 4)
	});
	return {
		rows: Ei(a.floor, a.w, a.h, i),
		rooms: a.rooms
	};
}
function Ai(e, t, n, r, i) {
	return On(e, t, n, new Pr(r), R(L(i).max, 2e3));
}
function ji(e, n, i) {
	let o = L(i), s = new Pr(o.seed ?? 0).next() * 1e3, c = R(o.scale, 1), l = Math.max(1, Math.min(8, Math.floor(R(o.octaves, 4)))), u = R(e, 0) * c + s, d = R(n, 0) * c - s * .7;
	return oi(o.kind === "ridge" ? r(u, d, l) : o.kind === "warp" ? t(u, d, R(o.warp, .8), l) : a(u, d, s * .37, l));
}
function Mi(e, t, n) {
	let r = L(n), i = Math.max(1, Math.min(256, Math.floor(R(e, 1)))), a = Math.max(1, Math.min(256, Math.floor(R(t, 1)))), o = R(r.scale, .1), s = Array.isArray(r.levels) ? r.levels.filter(Array.isArray).map((e) => [R(e[0], Infinity), String(e[1] ?? "?").slice(0, 1)]) : null, c = {
		...r,
		scale: o
	}, l = [];
	for (let e = 0; e < a; e++) if (s) {
		let t = "";
		for (let n = 0; n < i; n++) {
			let r = ji(n, e, c), i = s.find(([e]) => r < e) ?? s[s.length - 1];
			t += i ? i[1] : "?";
		}
		l.push(t);
	} else {
		let t = [];
		for (let n = 0; n < i; n++) t.push(ji(n, e, c));
		l.push(t);
	}
	return l;
}
function Ni(e, t, n, r, i) {
	if (!Array.isArray(e) || !e.length) throw Error("$genWfc : exemple attendu (lignes de texte)");
	let a = L(i), o = Math.max(1, Math.min(128, Math.floor(R(t, 1)))), s = Math.max(1, Math.min(128, Math.floor(R(n, 1)))), c = Array.isArray(a.fixed) ? a.fixed.map(String) : void 0, l = Zr(e.map(String), o, s, new Pr(r), {
		periodic: !!a.periodic,
		wrapSample: !!a.wrapSample,
		fixed: c,
		tries: R(a.tries, 8)
	});
	if (!l) throw Error(c ? "$genWfc : cases imposées incompatibles avec l'exemple" : "$genWfc : pas de solution trouvée (autre graine, exemple plus riche)");
	return l;
}
function Pi(e, t, n, r) {
	let i = L(r), a = Math.max(1, Math.min(256, Math.floor(R(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(R(t, 1)))), s = Gr(a, o, new Pr(n), R(i.count, 8), R(i.relax, 0), i.metric === "manhattan" ? "manhattan" : "euclid"), c = [...String(i.values ?? "abcdefghijklmnopqrstuvwxyz")], l = [];
	for (let e = 0; e < o; e++) {
		let t = "";
		for (let n = 0; n < a; n++) t += c[s.label[e * a + n] % c.length];
		l.push(t);
	}
	return {
		rows: l,
		sites: s.sites
	};
}
function Fi(e, t) {
	if (!Array.isArray(e)) throw Error(`${t} : liste de points [x, y] attendue`);
	return e.map((e) => {
		let t = Array.isArray(e) ? e : [e?.x, e?.y];
		return [R(t[0], 0), R(t[1], 0)];
	});
}
function Ii(e) {
	let t = Kr(Fi(e, "$delaunay"));
	return {
		triangles: t,
		edges: qr(t)
	};
}
function Li(e) {
	let t = Fi(e, "$mst");
	if (t.length < 2) return [];
	let n = t.length === 2 ? [[0, 1]] : qr(Kr(t));
	if (!n.length) {
		let e = t.map((e, t) => t).sort((e, n) => t[e][0] - t[n][0] || t[e][1] - t[n][1]);
		n = e.slice(1).map((t, n) => [e[n], t]);
	}
	let r = n.map(([e, n]) => [
		e,
		n,
		Math.hypot(t[e][0] - t[n][0], t[e][1] - t[n][1])
	]);
	return Jr(t.length, r).map(([e, t, n]) => [
		e,
		t,
		oi(n)
	]);
}
function Ri(e) {
	return {
		n: e.n == null ? void 0 : R(e.n, 3),
		gravity: !!e.gravity,
		empty: typeof e.empty == "string" ? e.empty : void 0
	};
}
var zi = (e, t) => [t % e.w, Math.floor(t / e.w)];
function Bi(e, t) {
	let n = typeof t.empty == "string" ? t.empty.slice(0, 1) : ".";
	for (let t of Array.isArray(e) ? e : []) for (let e of String(t)) if (e !== n) return e;
	return "x";
}
function Vi(e, t) {
	let n = L(t), r = Lr(e, Bi(e, n), void 0, Ri(n)), i = Rr(r);
	return {
		winner: i.who ? r.chars[i.who] : null,
		line: i.line.map((e) => zi(r, e)),
		draw: !i.who && !Br(r).length
	};
}
function Hi(e, t) {
	let n = L(t), r = Lr(e, Bi(e, n), void 0, Ri(n));
	return Rr(r).who ? [] : Br(r).map((e) => zi(r, e));
}
function Ui(e, t, n, r) {
	let i = L(r), a = String(n ?? "x").slice(0, 1), o = Lr(e, a, void 0, Ri(i)), s = R(Array.isArray(t) ? t[0] : t, -1), c = -1;
	if (o.gravity) {
		for (let e = o.h - 1; e >= 0; e--) if (s >= 0 && s < o.w && !o.cells[e * o.w + s]) {
			c = e * o.w + s;
			break;
		}
	} else {
		let e = on(t);
		e && e[0] >= 0 && e[1] >= 0 && e[0] < o.w && e[1] < o.h && !o.cells[e[1] * o.w + e[0]] && (c = e[1] * o.w + e[0]);
	}
	return c < 0 ? e : mn(e, I(e), /* @__PURE__ */ new Map([[c, a]]));
}
function Wi(e, t, n) {
	let r = L(n), i = Lr(e, String(t ?? "x").slice(0, 1), typeof r.opponent == "string" ? r.opponent : void 0, Ri(r));
	if (Rr(i).who) return null;
	let a = Br(i);
	if (!a.length) return null;
	let o = Math.max(1, Math.min(200, R(r.ms, 40))), s;
	if (r.algo === "mcts") {
		let e = i.cells, t = -1;
		for (let n of [1, 2]) {
			for (let r of a) {
				e[r] = n;
				let a = Rr(i, e).who === n;
				if (e[r] = 0, a) {
					t = r;
					break;
				}
			}
			if (t >= 0) break;
		}
		s = t >= 0 ? {
			move: t,
			score: 1,
			depth: 1,
			nodes: 0
		} : Wr(i, new Pr(r.seed ?? 1), Math.max(1, Math.min(1e5, R(r.iterations, 3e3))), o);
	} else s = Ur(i, Math.max(1, Math.min(20, R(r.depth, 12))), o);
	if (s.move < 0) return null;
	let c = Math.abs(s.score) >= 1e8 ? s.score > 0 ? "win" : "loss" : oi(s.score);
	return {
		move: zi(i, s.move),
		column: s.move % i.w,
		score: c,
		depth: s.depth,
		nodes: s.nodes
	};
}
function Gi(e, t) {
	let n = new Pr(t), r = Array.isArray(e) ? e.slice() : [];
	return kn(r, n), {
		value: r,
		seed: n.seed
	};
}
function Ki(e, t, n) {
	let r = new Pr(t), i = Array.isArray(e) ? e : [];
	if (!i.length) return {
		value: null,
		index: -1,
		seed: r.seed
	};
	let a;
	return a = Array.isArray(n) ? An(i.map((e, t) => R(n[t], 0)), r) : typeof n == "string" ? An(i.map((e) => R(e?.[n], 0)), r) : r.int(i.length), {
		value: a >= 0 ? i[a] : null,
		index: a,
		seed: r.seed
	};
}
function qi(e, t, n) {
	let r = new Pr(n), i = Array.isArray(e) ? e.slice() : [];
	return i.length || (i = kn(Array.isArray(t) ? t.slice() : [], r)), {
		value: i.length ? i.shift() : null,
		bag: i,
		seed: r.seed
	};
}
function Ji(e, t) {
	let n = new Pr(t);
	return {
		...jn(String(e ?? ""), n),
		seed: n.seed
	};
}
var Yi = (e, t) => ai(e, t);
function Xi(e, t) {
	if (typeof e != "string") return e;
	let n = Array.isArray(t) ? t : t && typeof t == "object" ? [t] : [];
	if (!n.length) return e;
	let r = (e) => /[\uD800-\uDFFF]/.test(e) ? Array.from(e) : e.split(""), i = r(e);
	for (let e of n) {
		if (!e || typeof e != "object") continue;
		let { at: t, text: n } = e, a = Math.floor(Number(t));
		if (!Number.isFinite(a) || n == null) continue;
		let o = r(String(n)), s = Math.max(0, -a), c = Math.min(o.length, i.length - a);
		for (let e = s; e < c; e++) i[a + e] = o[e];
	}
	return i.join("");
}
function Zi(e) {
	let t = (t, n) => e.registerFunction(t, n);
	t("gridGet", li), t("gridSet", ui), t("gridFind", di), t("gridFlood", fi), t("gridFill", pi), t("gridRegions", mi), t("gridPath", hi), t("gridDistance", gi), t("gridNext", _i), t("gridReach", vi), t("gridLine", yi), t("gridSight", bi), t("gridFov", xi), t("gridMatches", Si), t("gridFall", Ci), t("gridLife", wi), t("gridContours", Ti), t("overwrite", Xi), t("genMaze", Di), t("genCave", Oi), t("genDungeon", ki), t("genPoisson", Ai), t("genNoise", Mi), t("noise", ji), t("genWfc", Ni), t("genVoronoi", Pi), t("delaunay", Ii), t("mst", Li), t("boardWinner", Vi), t("boardMoves", Hi), t("boardPlay", Ui), t("boardBest", Wi), t("shuffled", Gi), t("pick", Ki), t("bag", qi), t("roll", Ji), t("lerp", (e, t, n) => rr(R(e, 0), R(t, 0), R(n, 0))), t("remap", (e, t, n, r, i, a) => ir(R(e, 0), R(t, 0), R(n, 1), R(r, 0), R(i, 1), !!a)), t("ease", (e, t) => nr(String(e ?? "linear"), R(t, 0))), t("approach", (e, t, n) => ar(R(e, 0), R(t, 0), R(n, 0))), t("angleDelta", (e, t) => or(R(e, 0), R(t, 0))), t("angleLerp", (e, t, n) => sr(R(e, 0), R(t, 0), R(n, 0))), t("damp", (e, t, n, r, i, a) => cr(R(e, 0), R(t, 0), R(n, 0), R(r, .2), R(i, 1 / 60), R(a, Infinity)));
	let n = Math.PI / 180, r = (e) => Number.isFinite(e) ? Math.round(e * 1e6) / 1e6 + 0 : e;
	t("sin", (e) => r(Math.sin(R(e, 0) * n))), t("cos", (e) => r(Math.cos(R(e, 0) * n))), t("tan", (e) => r(Math.tan(R(e, 0) * n))), t("asin", (e) => r(Math.asin(Math.max(-1, Math.min(1, R(e, 0)))) / n)), t("acos", (e) => r(Math.acos(Math.max(-1, Math.min(1, R(e, 0)))) / n)), t("atan2", (e, t) => r(Math.atan2(R(e, 0), R(t, 0)) / n)), t("polar", (e, t, i, a) => {
		let o = R(e, 0), s = R(t, 0) * n;
		return [r(R(i, 0) + o * Math.cos(s)), r(R(a, 0) + o * Math.sin(s))];
	}), t("fsm", Qt), t("hexDistance", (e, t) => Vn(Yi(e, "$hexDistance"), Yi(t, "$hexDistance"))), t("hexNeighbors", (e) => Hn(Yi(e, "$hexNeighbors"))), t("hexRing", (e, t) => Wn(Yi(e, "$hexRing"), R(t, 1))), t("hexRange", (e, t) => Gn(Yi(e, "$hexRange"), R(t, 1))), t("hexLine", (e, t) => Kn(Yi(e, "$hexLine"), Yi(t, "$hexLine"))), t("hexToPixel", (e, t, n) => qn(Yi(e, "$hexToPixel"), R(t, 1), n === "flat" ? "flat" : "pointy").map(oi)), t("hexFromPixel", (e, t, n) => {
		let r = Array.isArray(e) ? e : [0, 0];
		return Jn([R(r[0], 0), R(r[1], 0)], R(t, 1), n === "flat" ? "flat" : "pointy");
	}), t("graphPath", Ln), t("graphReach", (e, t, n) => Rn(e, t, R(n, Infinity))), t("topoSort", zn);
}
// src/addons/interactive/helpers.ts
function Qi(e) {
	let t = ((Number(e) || 0) >>> 0) + 1831565813 >>> 0, n = t;
	return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), {
		value: ((n ^ n >>> 14) >>> 0) / 4294967296,
		seed: t
	};
}
function $i(e, t) {
	let n = Qi(e), r = Math.max(1, Math.floor(Number(t) || 1));
	return {
		value: Math.floor(n.value * r),
		seed: n.seed
	};
}
function ea(e, t, n) {
	let r = Number(e), i = Number(t), a = Number(n);
	return Math.min(a, Math.max(i, r));
}
function ta(e) {
	let t = Math.max(0, Math.min(1e4, Math.floor(Number(e) || 0)));
	return Array.from({ length: t }, (e, t) => t);
}
function na(e, t, n) {
	let r = String(t ?? "").split(".").filter(Boolean);
	if (!r.length) return n;
	let i = (e) => Array.isArray(e) ? e.slice() : e && typeof e == "object" ? { ...e } : e, a = i(e ?? {}), o = a;
	for (let e = 0; e < r.length - 1; e++) {
		let t = r[e], n = o[t];
		o[t] = i(n ?? (/^\d+$/.test(r[e + 1]) ? [] : {})), o = o[t];
	}
	return o[r[r.length - 1]] = n, a;
}
function ra(e, t, n = 0) {
	let r = Math.max(0, Math.min(256, Math.floor(Number(e) || 0))), i = Math.max(0, Math.min(256, Math.floor(Number(t) || 0))), a = Number(n) || 0;
	return Array.from({ length: i }, () => Array.from({ length: r }, () => a));
}
function ia(e) {
	if (!Array.isArray(e) || !e.length) return [];
	let t = e, n = t.length, r = Array.isArray(t[0]) ? t[0].length : 0, i = Array.from({ length: r }, () => Array.from({ length: n }, () => 0));
	for (let e = 0; e < n; e++) {
		let a = t[e];
		if (Array.isArray(a)) for (let t = 0; t < r; t++) i[t][n - 1 - e] = Number(a[t]) || 0;
	}
	return i;
}
function aa(t) {
	t.registerFunction("rand", Qi), t.registerFunction("randInt", $i), t.registerFunction("clamp", ea), t.registerFunction("range", ta), t.registerFunction("set", na), t.registerFunction("matrix", ra), t.registerFunction("rotate", ia), Zi(t), t.registerFunction("mondePlace", i), t.registerFunction("mondeRemove", e), t.registerFunction("mondeParams", n), t.registerFunction("mondeAdd", async (e, t, n) => (await import("./edit-add-C4zb_h2J.js")).mondeAdd(e, t, n)), t.registerFunction("mondeTurn", async (e, t, n, r) => (await import("./edit-add-C4zb_h2J.js")).mondeTurn(e, t, n, r));
}
// src/shared/perf.ts
var oa = /* @__PURE__ */ new Map(), sa = 0;
function ca(e, t) {
	if (sa === 0 || !Number.isFinite(t) || t < 0) return;
	let n = oa.get(e);
	n ? (n.n++, n.sum += t, t > n.max && (n.max = t)) : oa.set(e, {
		n: 1,
		sum: t,
		max: t
	});
}
// src/addons/interactive/store.ts
var la = "sonic-store", ua = 262144, da = 8, fa = 5, pa = 60, ma = () => new Promise((e) => {
	if (typeof document > "u" || document.hidden) return e();
	let t = setTimeout(e, 60);
	requestAnimationFrame(() => setTimeout(() => (clearTimeout(t), e())));
}), ha = class extends o {
	constructor(...e) {
		super(...e), this.id = "", this.dataProvider = "", this.initial = null, this.reducer = "", this.maxStateBytes = ua, this.budgetMs = da, this.history = 0, this.persist = "", this.historySkip = "", this.latest = "", this.pending = "", this.saveTimer = null, this.unwatchWrites = null, this.state = null, this.queue = [], this.evals = 0, this.draining = !1, this.compiled = null, this.historyStack = [], this.lastError = null, this.bootAction = "";
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	isLatest(e) {
		return this.latest.split(",").some((t) => t.trim() === e);
	}
	skipsHistory(e) {
		return !!this.historySkip && this.historySkip.split(",").some((t) => t.trim() === e);
	}
	connectedCallback() {
		super.connectedCallback(), this.bootstrap();
	}
	disconnectedCallback() {
		this.unwatchWrites?.(), this.unwatchWrites = null, this.saveTimer && (clearTimeout(this.saveTimer), this.saveTimer = null, this.save()), this.id && Jt(this.id), super.disconnectedCallback();
	}
	updated(e) {
		if (e.has("id") || e.has("reducer") || e.has("initial") || e.has("dataProvider")) {
			let t = e.get("id");
			typeof t == "string" && t && t !== this.id && Jt(t), this.bootstrap();
		}
	}
	dpId() {
		return (this.dataProvider || this.id || "").trim();
	}
	bootstrap() {
		if (!this.id) return;
		this.compileReducer(), this.state = ya(this.restore() ?? this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish(), this.watchExternalWrites(), qt({
			id: this.id,
			dispatch: (e) => this.enqueue(e),
			getState: () => (this.syncFromProvider(), this.state),
			reset: () => this.reset()
		});
		let e = (this.bootAction || "").trim();
		e && this.enqueue({
			type: e,
			t: performance.now()
		});
	}
	compileReducer() {
		this.compiled = null;
		let e = (this.reducer || "").trim();
		if (e) {
			if (e.length > 196608) this.fail("reducer trop long (max 192 Ko)");
			else try {
				let t = b(e);
				aa(t), t.assign("random", () => {
					throw Error("$random interdit dans un reducer (utiliser $rand)");
				}), t.assign("now", () => {
					throw Error("$now interdit dans un reducer (utiliser $action.t)");
				}), t.assign("shuffle", () => {
					throw Error("$shuffle interdit dans un reducer (utiliser $shuffled(liste, graine))");
				}), this.compiled = t;
			} catch (e) {
				this.fail(ga(e));
			}
		}
	}
	enqueue(e) {
		e.type === "@reset" ? this.reset() : e.type === "@undo" ? this.undo() : (this.queue[this.queue.length - 1]?.type === e.type && this.isLatest(e.type) ? this.queue[this.queue.length - 1] = e : this.queue.push(e), this.drain());
	}
	async drain() {
		if (!this.draining) {
			this.draining = !0;
			try {
				for (; this.queue.length;) {
					let e = this.pending.trim() && this.isLatest(this.queue[0].type) ? this.pending.trim() : "";
					e && (y(e, { on: !0 }), await ma());
					let t = this.queue.shift();
					await this.apply(t), e && y(e, { on: !1 });
				}
			} finally {
				this.draining = !1;
			}
		}
	}
	syncFromProvider() {
		let e = this.dpId();
		if (e) try {
			this.state = _a(this.state, v(e));
		} catch {}
	}
	async apply(e) {
		if (!this.compiled) return;
		this.syncFromProvider();
		let t = performance.now(), n = {
			width: typeof window < "u" ? window.innerWidth : 0,
			height: typeof window < "u" ? window.innerHeight : 0,
			now: e.t ?? t
		}, r = {
			state: this.state,
			action: {
				type: e.type,
				payload: e.payload ?? null,
				t: e.t ?? t,
				dt: e.dt ?? null,
				repeat: e.repeat === !0
			},
			env: n
		};
		try {
			let i = await this.compiled.evaluate(this.state, {
				state: this.state,
				action: r.action,
				env: n
			}), a = performance.now() - t;
			ca(`store:${this.id || "?"}`, a);
			let o = this.evals++ < fa ? Math.max(this.budgetMs, pa) : this.budgetMs;
			if (a > o) {
				this.fail(`budget ${o}ms dépassé (${a.toFixed(1)}ms) : action « ${e.type} » ignorée, augmenter budget-ms`);
				return;
			}
			if (i === void 0) return;
			let s = ya(i);
			if (xa(s) > this.maxStateBytes) {
				this.fail(`état trop gros (max ${this.maxStateBytes} octets)`);
				return;
			}
			this.history > 0 && !this.skipsHistory(e.type) && (this.historyStack.push(this.state), this.historyStack.length > this.history && this.historyStack.shift()), this.state = s, this.lastError = null, this.publish();
		} catch (e) {
			this.fail(ga(e));
		}
	}
	reset() {
		this.state = ya(this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish();
	}
	undo() {
		this.historyStack.length && (this.state = this.historyStack.pop(), this.publish());
	}
	publish() {
		let e = this.dpId();
		if (!e) return;
		let t = Object.freeze(this.state && typeof this.state == "object" ? {
			...this.state,
			lastError: this.lastError
		} : {
			value: this.state,
			lastError: this.lastError
		});
		y(e, t), this.scheduleSave();
	}
	restore() {
		let e = this.persist.trim();
		if (e) try {
			let t = localStorage.getItem(e);
			if (!t) return;
			let n = JSON.parse(t), r = (e) => Array.isArray(e) ? "array" : e === null ? "null" : typeof e;
			return r(n) === r(this.initial) ? n : void 0;
		} catch {
			return;
		}
	}
	watchExternalWrites() {
		this.unwatchWrites?.(), this.unwatchWrites = null;
		let e = this.dpId();
		if (e && this.persist.trim()) try {
			let t = h.get(e), n = !0, r = () => {
				n ? n = !1 : this.scheduleSave();
			};
			t.onInternalMutation(r), this.unwatchWrites = () => t.offInternalMutation(r);
		} catch {}
	}
	scheduleSave() {
		this.persist.trim() && (this.saveTimer && clearTimeout(this.saveTimer), this.saveTimer = setTimeout(() => {
			this.saveTimer = null, this.save();
		}, 300));
	}
	save() {
		let e = this.persist.trim();
		if (e) try {
			this.syncFromProvider();
			let t = JSON.stringify(this.state);
			t.length <= this.maxStateBytes && localStorage.setItem(e, t);
		} catch {}
	}
	fail(e) {
		e !== this.lastError && console.warn(`[sonic-store ${this.id || "?"}] ${e}`), this.lastError = e, this.dispatchEvent(new CustomEvent("error", {
			detail: { message: e },
			bubbles: !0,
			composed: !0
		})), this.publish();
	}
	clone(e) {
		if (typeof e != "object" || !e) return e;
		try {
			return JSON.parse(JSON.stringify(e));
		} catch {
			return e;
		}
	}
	dispatchAction(e) {
		F(this.id, e);
	}
	render() {
		return c``;
	}
};
D([f({ type: String })], ha.prototype, "id", void 0), D([f({ type: String })], ha.prototype, "dataProvider", void 0), D([f({ type: Object })], ha.prototype, "initial", void 0), D([f({ type: String })], ha.prototype, "reducer", void 0), D([f({
	type: Number,
	attribute: "max-state-bytes"
})], ha.prototype, "maxStateBytes", void 0), D([f({
	type: Number,
	attribute: "budget-ms"
})], ha.prototype, "budgetMs", void 0), D([f({ type: Number })], ha.prototype, "history", void 0), D([f({ type: String })], ha.prototype, "persist", void 0), D([f({
	type: String,
	attribute: "history-skip"
})], ha.prototype, "historySkip", void 0), D([f({ type: String })], ha.prototype, "latest", void 0), D([f({ type: String })], ha.prototype, "pending", void 0), D([f({
	type: String,
	attribute: "boot-action"
})], ha.prototype, "bootAction", void 0), ha = D([d(la)], ha);
function ga(e) {
	if (e instanceof Error) return e.message;
	if (e && typeof e == "object") {
		let t = e;
		if (typeof t.message == "string") {
			let e = typeof t.position == "number" ? ` (position ${t.position})` : "";
			return `${typeof t.code == "string" ? t.code + " : " : ""}${t.message}${e}`;
		}
		try {
			return JSON.stringify(e);
		} catch {}
	}
	return String(e);
}
function _a(e, t) {
	if (!e || typeof e != "object" || Array.isArray(e) || !t || typeof t != "object" || Array.isArray(t)) return e;
	let n = { ...t };
	return delete n.lastError, S() === x.Off ? ya(n) : JSON.parse(JSON.stringify(n));
}
function va(e) {
	if (Array.isArray(e)) return !0;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function ya(e) {
	if (typeof e != "object" || !e) return typeof e == "number" ? Number.isFinite(e) ? e === 0 ? 0 : e : null : e;
	if (Object.isFrozen(e)) return e;
	if (!va(e)) return ya(JSON.parse(JSON.stringify(e)));
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) {
		let n = e[t];
		e[t] = n === void 0 || typeof n == "function" || typeof n == "symbol" ? null : ya(n);
	}
	else {
		let t = e;
		for (let e of Object.keys(t)) {
			let n = t[e];
			n === void 0 || typeof n == "function" || typeof n == "symbol" ? delete t[e] : t[e] = ya(n);
		}
	}
	return Object.freeze(e);
}
var ba = /* @__PURE__ */ new WeakMap();
function xa(e) {
	if (e == null) return 4;
	if (typeof e == "string") return JSON.stringify(e).length;
	if (typeof e != "object") return String(JSON.stringify(e)).length;
	let t = ba.get(e);
	if (t !== void 0) return t;
	let n = 2;
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) n += +!!t + xa(e[t]);
	else {
		let t = !0;
		for (let r of Object.keys(e)) n += +!t + JSON.stringify(r).length + 1 + xa(e[r]), t = !1;
	}
	return Object.isFrozen(e) && ba.set(e, n), n;
}
// src/addons/interactive/keyboard.ts
var Sa = "sonic-keyboard", Ca = 256, wa = 6e4;
function Ta(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, Ca)) if (typeof r == "string" && r) n[e] = r;
	else if (r && typeof r == "object" && typeof r.type == "string" && r.type) {
		let { type: t, payload: i } = r;
		n[e] = i === void 0 ? { type: t } : {
			type: t,
			payload: i
		};
	}
	return n;
}
function Ea(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, Ca)) {
		if (!Array.isArray(r) || r.length < 2) continue;
		let [t, i] = [Number(r[0]), Number(r[1])];
		Number.isFinite(t) && Number.isFinite(i) && (n[e] = [Math.min(wa, Math.max(0, t)), Math.min(wa, Math.max(0, i))]);
	}
	return n;
}
function Da(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = Ta(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = Ea(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	for (let e of ["keyup", "disabled"]) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = ve(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var Oa = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.keymap = {}, this.scope = "document", this.repeat = {}, this.keyup = !1, this.dispatchEventFlag = !1, this.disabled = !1, this.control = "", this.params = "", this.outDataProvider = "", this.held = /* @__PURE__ */ new Map(), this.fromControl = {}, this.fromParams = {}, this.invalid = {
			control: [],
			params: []
		}, this.unsubs = [], this.last = null, this.count = 0, this.published = "", this.onVis = () => {
			document.hidden && this.releaseAll();
		}, this.onKeyDown = (e) => {
			let t = e;
			if (t.repeat || this.isEditableTarget(t.target)) return;
			let n = this.settings();
			if (n.disabled) return;
			let r = t.code || t.key, i = n.keymap[r] ?? n.keymap[t.key];
			if (!i) return;
			t.preventDefault();
			let a = this.toAction(i);
			this.emit(a, r, "down");
			let o = n.repeat[a.type];
			if (o) {
				let [e, t] = o, n = {
					type: a.type,
					payload: a.payload,
					timer: window.setTimeout(() => {
						this.emit({
							type: a.type,
							payload: a.payload,
							repeat: !0
						}, r, "repeat"), n.interval = window.setInterval(() => {
							this.emit({
								type: a.type,
								payload: a.payload,
								repeat: !0
							}, r, "repeat");
						}, Math.max(16, t));
					}, Math.max(0, e))
				};
				this.held.set(r, n);
			} else this.held.set(r, {
				type: a.type,
				payload: a.payload
			});
			this.publish();
		}, this.onKeyUp = (e) => {
			let t = e, n = t.code || t.key, r = this.held.get(n);
			r && (r.timer && clearTimeout(r.timer), r.interval && clearInterval(r.interval), this.held.delete(n), this.settings().keyup && this.emit({
				type: `${r.type}:up`,
				payload: r.payload
			}, n, "up"), this.publish());
		}, this.releaseAll = () => {
			for (let [, e] of this.held) e.timer && clearTimeout(e.timer), e.interval && clearInterval(e.interval);
			let e = this.held.size > 0;
			this.held.clear(), e && this.publish();
		};
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
    :host([scope="focus"]) {
      display: block;
      outline: none;
    }
    :host([scope="focus"]:focus) {
      outline: 2px solid var(--sc-primary, #3b82f6);
      outline-offset: 2px;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.scope === "focus" && (this.hasAttribute("tabindex") || (this.tabIndex = 0)), this.bindTarget().addEventListener("keydown", this.onKeyDown), this.bindTarget().addEventListener("keyup", this.onKeyUp), window.addEventListener("blur", this.releaseAll), document.addEventListener("visibilitychange", this.onVis), this.listen(), this.publish();
	}
	disconnectedCallback() {
		this.bindTarget().removeEventListener("keydown", this.onKeyDown), this.bindTarget().removeEventListener("keyup", this.onKeyUp), window.removeEventListener("blur", this.releaseAll), document.removeEventListener("visibilitychange", this.onVis), this.releaseAll(), this.unsubs.forEach((e) => e()), this.unsubs = [], super.disconnectedCallback();
	}
	updated(e) {
		e.has("scope") && this.scope === "focus" && !this.hasAttribute("tabindex") && (this.tabIndex = 0), (e.has("control") && e.get("control") !== void 0 || e.has("params") && e.get("params") !== void 0) && this.isConnected && this.listen(), e.has("disabled") && this.settings().disabled && this.releaseAll(), e.has("outDataProvider") && (this.published = ""), this.publish();
	}
	settings() {
		return {
			keymap: Ta(this.keymap) ?? {},
			repeat: Ea(this.repeat) ?? {},
			keyup: this.keyup,
			disabled: this.disabled,
			...this.fromControl,
			...this.fromParams
		};
	}
	getState() {
		let e = this.settings(), t = [...this.invalid.control.map((e) => `control.${e}`), ...this.invalid.params.map((e) => `params.${e}`)], n = t.length ? `valeur refusée pour ${t.join(", ")}` : null, r = Object.keys(e.keymap);
		return {
			status: n ? "error" : e.disabled || !r.length ? "idle" : "ready",
			error: n,
			held: [...this.held.keys()],
			last: this.last,
			count: this.count,
			keys: r
		};
	}
	listen() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.fromControl = {}, this.fromParams = {}, this.invalid = {
			control: [],
			params: []
		};
		for (let e of ["control", "params"]) {
			let t = this[e].trim();
			t && this.unsubs.push(O(t, (t) => {
				let { settings: n, invalid: r } = Da(t);
				e === "control" ? this.fromControl = n : this.fromParams = n, this.invalid[e] = r, this.settings().disabled && this.releaseAll(), this.publish();
			}));
		}
	}
	publish() {
		let e = this.outDataProvider.trim();
		if (!e) return;
		let t = this.getState(), n = JSON.stringify(t);
		n !== this.published && (this.published = n, y(e, t));
	}
	bindTarget() {
		return this.scope === "focus" ? this : window;
	}
	isEditableTarget(e) {
		if (!(e instanceof HTMLElement)) return !1;
		let t = e.tagName;
		return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input,textarea,select,[contenteditable=true]");
	}
	toAction(e) {
		return typeof e == "string" ? { type: e } : {
			type: e.type,
			payload: e.payload
		};
	}
	emit(e, t, n) {
		this.count++, this.last = {
			code: t,
			type: e.type,
			payload: e.payload ?? null,
			phase: n
		}, n === "repeat" && this.publish(), this.target && F(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return this.scope === "focus" ? c`<slot></slot>` : c``;
	}
};
D([f({ type: String })], Oa.prototype, "target", void 0), D([f({ type: Object })], Oa.prototype, "keymap", void 0), D([f({ type: String })], Oa.prototype, "scope", void 0), D([f({ type: Object })], Oa.prototype, "repeat", void 0), D([f({ type: Boolean })], Oa.prototype, "keyup", void 0), D([f({
	type: Boolean,
	attribute: "dispatch-event"
})], Oa.prototype, "dispatchEventFlag", void 0), D([f({ type: Boolean })], Oa.prototype, "disabled", void 0), D([f({ type: String })], Oa.prototype, "control", void 0), D([f({ type: String })], Oa.prototype, "params", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], Oa.prototype, "outDataProvider", void 0), Oa = D([d(Sa)], Oa);
// src/shared/device/rumble.ts
var ka = (e, t) => {
	let n = Number(e);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : t;
};
function Aa(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.duration ?? t.ms), r = t.pad, i = r == null || r === "" ? void 0 : Number(r);
	return {
		duration: Number.isFinite(n) && n > 0 ? Math.min(5e3, Math.round(n)) : 200,
		strong: ka(t.strong, .8),
		weak: ka(t.weak, .5),
		pad: i !== void 0 && Number.isInteger(i) && i >= 0 ? i : void 0
	};
}
function ja(e) {
	let t = e;
	if (!t) return !1;
	let n = t.vibrationActuator;
	return n && typeof n.playEffect == "function" ? !Array.isArray(n.effects) || n.effects.includes("dual-rumble") : typeof t.hapticActuators?.[0]?.pulse == "function";
}
async function Ma(e, t) {
	let n = e, r = n.vibrationActuator;
	try {
		if (r && typeof r.playEffect == "function") {
			await r.playEffect("dual-rumble", {
				startDelay: 0,
				duration: t.duration,
				strongMagnitude: t.strong,
				weakMagnitude: t.weak
			});
			return;
		}
		let e = n.hapticActuators?.[0];
		if (e && typeof e.pulse == "function") {
			await e.pulse(Math.max(t.strong, t.weak), t.duration);
			return;
		}
	} catch (e) {
		throw Error(`Vibration refusée par le navigateur${e instanceof Error && e.message ? ` : ${e.message}` : ""}.`);
	}
	throw Error("Cette manette (ou ce navigateur) ne sait pas vibrer.");
}
async function Na(e) {
	let t = e, n = t.vibrationActuator;
	try {
		n && typeof n.reset == "function" ? await n.reset() : typeof t.hapticActuators?.[0]?.pulse == "function" && await t.hapticActuators[0].pulse(0, 1);
	} catch {}
}
function Pa(e) {
	return e === void 0 ? "Aucune manette visible : appuyer sur un de ses boutons pour la montrer au navigateur." : `Aucune manette n° ${e} : appuyer sur un de ses boutons pour la montrer au navigateur.`;
}
var Fa = class {
	constructor(e) {
		this.onChange = e, this.seq = 0, this.running = 0;
	}
	get active() {
		return this.running > 0;
	}
	async play(e, t) {
		let n = ++this.seq, r = e.map((e) => Ma(e, t));
		this.running = e.length, this.onChange();
		let i = await Promise.allSettled(r);
		n === this.seq && (this.running = 0, this.onChange());
		let a = i.find((e) => e.status === "rejected");
		if (a) throw a.reason;
	}
	async stop(e) {
		this.seq++, await Promise.all(e.map((e) => Na(e))), this.running = 0, this.onChange();
	}
	reset() {
		this.seq++, this.running = 0;
	}
}, Ia = "sonic-gamepad";
function La(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.deadzone !== void 0 && t.deadzone !== null && t.deadzone !== "") {
		let e = typeof t.deadzone == "boolean" ? void 0 : k(t.deadzone, 0, .95);
		e === void 0 ? r.push("deadzone") : n.deadzone = e;
	}
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = Ta(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = Ea(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	return {
		settings: n,
		invalid: r
	};
}
var Ra = {
	"dpad-up": 12,
	"dpad-down": 13,
	"dpad-left": 14,
	"dpad-right": 15,
	a: 0,
	b: 1,
	x: 2,
	y: 3,
	start: 9,
	select: 8,
	"ls-x-": {
		axis: 0,
		dir: -1
	},
	"ls-x+": {
		axis: 0,
		dir: 1
	},
	"ls-y-": {
		axis: 1,
		dir: -1
	},
	"ls-y+": {
		axis: 1,
		dir: 1
	}
}, za = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.keymap = {
			"dpad-left": "left",
			"dpad-right": "right",
			"dpad-up": "rotate",
			"dpad-down": "soft-drop",
			a: "rotate",
			b: "drop",
			start: "pause"
		}, this.deadzone = .25, this.repeat = {}, this.dataProvider = "", this.outDataProvider = "", this.params = "", this.dispatchEventFlag = !1, this.control = "", this.connected = !1, this.raf = 0, this.prev = /* @__PURE__ */ new Map(), this.heldTimers = /* @__PURE__ */ new Map(), this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.published = "", this.unlistenControl = null, this.rumbleTrigger = new _e(), this.stopTrigger = new _e(), this.rumbleError = null, this.rumbles = new Fa(() => this.publishStatus()), this.onConnect = () => this.scan(), this.onDisconnect = () => this.scan();
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listenParams(), this.hasUpdated && this.listenControl(), window.addEventListener("gamepadconnected", this.onConnect), window.addEventListener("gamepaddisconnected", this.onDisconnect), this.scan();
	}
	disconnectedCallback() {
		window.removeEventListener("gamepadconnected", this.onConnect), window.removeEventListener("gamepaddisconnected", this.onDisconnect), this.stopLoop(), this.clearHolds(), this.unlistenParams?.(), this.unlistenParams = null, this.unlistenControl?.(), this.unlistenControl = null, this.rumbles.reset(), super.disconnectedCallback();
	}
	updated(e) {
		e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("control") && this.listenControl(), (e.has("dataProvider") || e.has("outDataProvider")) && (this.published = ""), this.publishStatus();
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = O(e, (e) => {
			let { settings: t, invalid: n } = La(e);
			this.live = t, this.liveInvalid = n, this.publishStatus();
		}));
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, this.rumbleTrigger.reset(), this.stopTrigger.reset();
		let e = this.control.trim();
		e && (this.unlistenControl = O(e, (e) => {
			if (!e || typeof e != "object") return;
			let t = e;
			this.stopTrigger.feed(t.stopRumble) && this.stopRumble(), this.rumbleTrigger.feed(t.rumble) && this.rumble(t.rumble);
		}));
	}
	padAt(e) {
		let t = [...navigator.getGamepads?.() ?? []].filter((e) => !!e);
		return t.find((t) => t.index === e) ?? (e === 0 ? t[0] : void 0);
	}
	async rumble(e = {}) {
		let t = Aa(e), n = t.pad ?? 0, r = typeof navigator.getGamepads == "function" ? this.padAt(n) : void 0;
		if (!r) return this.rumbleFailed(Pa(n));
		try {
			return this.rumbleError = null, await this.rumbles.play([r], t), !0;
		} catch (e) {
			return this.rumbleFailed(e instanceof Error ? e.message : String(e));
		}
	}
	async stopRumble() {
		let e = [...navigator.getGamepads?.() ?? []].filter((e) => !!e);
		await this.rumbles.stop(e);
	}
	rumbleFailed(e) {
		return this.rumbleError = e, this.publishStatus(), !1;
	}
	settings() {
		let e = Number(this.deadzone);
		return {
			deadzone: Number.isFinite(e) ? Math.min(.95, Math.max(0, e)) : .25,
			keymap: Ta(this.keymap) ?? {},
			repeat: Ea(this.repeat) ?? {},
			...this.live
		};
	}
	getState() {
		let e = this.liveInvalid.length ? `params : valeur refusée pour ${this.liveInvalid.join(", ")}` : this.rumbleError, t = typeof navigator < "u" && typeof navigator.getGamepads == "function", n = [...t ? navigator.getGamepads() : []].find(Boolean), r = this.liveInvalid.length ? "error" : t ? this.connected ? "ready" : "idle" : "unsupported", i = t ? this.padAt(0) : void 0;
		return {
			status: r,
			error: e,
			connected: this.connected,
			id: n?.id ?? null,
			deadzone: this.settings().deadzone,
			rumble: {
				supported: ja(i),
				active: this.rumbles.active
			}
		};
	}
	scan() {
		let e = [...navigator.getGamepads?.() ?? []].some(Boolean);
		this.connected = e, this.publishStatus(), e ? this.startLoop() : this.stopLoop();
	}
	publishStatus() {
		let e = [...new Set([this.dataProvider.trim(), this.outDataProvider.trim()].filter(Boolean))];
		if (!e.length) return;
		let t = this.getState(), n = JSON.stringify(t);
		if (n !== this.published) {
			this.published = n;
			for (let n of e) y(n, t);
		}
	}
	startLoop() {
		if (this.raf) return;
		let e = () => {
			this.raf = requestAnimationFrame(e), this.poll();
		};
		this.raf = requestAnimationFrame(e);
	}
	stopLoop() {
		this.raf && cancelAnimationFrame(this.raf), this.raf = 0;
	}
	poll() {
		let e = [...navigator.getGamepads?.() ?? []].find(Boolean);
		if (!e) {
			this.scan();
			return;
		}
		let { deadzone: t, keymap: n } = this.settings();
		for (let [r, i] of Object.entries(n)) {
			let n = Ra[r];
			if (n == null) continue;
			let a = !1;
			if (typeof n == "number") a = !!e.buttons[n]?.pressed;
			else {
				let r = e.axes[n.axis] ?? 0;
				a = n.dir < 0 ? r < -t : r > t;
			}
			let o = this.prev.get(r) ?? !1;
			a && !o ? (this.fire(i), this.startRepeat(r, i)) : !a && o && this.stopRepeat(r), this.prev.set(r, a);
		}
	}
	startRepeat(e, t) {
		let n = typeof t == "string" ? { type: t } : t, r = this.settings().repeat[n.type];
		if (!r) return;
		let [i, a] = r, o = {};
		o.timer = window.setTimeout(() => {
			this.fire(t, !0), o.interval = window.setInterval(() => this.fire(t, !0), Math.max(16, a));
		}, Math.max(0, i)), this.heldTimers.set(e, o);
	}
	stopRepeat(e) {
		let t = this.heldTimers.get(e);
		t && (t.timer && clearTimeout(t.timer), t.interval && clearInterval(t.interval), this.heldTimers.delete(e));
	}
	clearHolds() {
		for (let e of [...this.heldTimers.keys()]) this.stopRepeat(e);
	}
	fire(e, t = !1) {
		let n = typeof e == "string" ? { type: e } : {
			type: e.type,
			payload: e.payload
		};
		t && (n.repeat = !0), this.target && F(this.target, n), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: n,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return c``;
	}
};
D([f({ type: String })], za.prototype, "target", void 0), D([f({ type: Object })], za.prototype, "keymap", void 0), D([f({ type: Number })], za.prototype, "deadzone", void 0), D([f({ type: Object })], za.prototype, "repeat", void 0), D([f({ type: String })], za.prototype, "dataProvider", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], za.prototype, "outDataProvider", void 0), D([f({ type: String })], za.prototype, "params", void 0), D([f({
	type: Boolean,
	attribute: "dispatch-event"
})], za.prototype, "dispatchEventFlag", void 0), D([f({ type: String })], za.prototype, "control", void 0), D([m()], za.prototype, "connected", void 0), za = D([d(Ia)], za);
var z = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t, Ba = (e) => Math.min(1, Math.max(0, e));
function Va(e, t, n, r) {
	return {
		x: z(e),
		y: z(t),
		nx: z(n ? Ba(e / n) : 0, 4),
		ny: z(r ? Ba(t / r) : 0, 4)
	};
}
var Ha = 100, Ua = {
	active: !1,
	x: 0,
	y: 0,
	nx: 0,
	ny: 0,
	dx: 0,
	dy: 0,
	vx: 0,
	vy: 0
};
function Wa(e) {
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e < -Math.PI;) e += 2 * Math.PI;
	return e;
}
var Ga = class {
	constructor() {
		this.pointers = /* @__PURE__ */ new Map(), this.start = {
			x: 0,
			y: 0,
			t: 0
		}, this.lastCentroid = {
			x: 0,
			y: 0
		}, this.total = {
			dx: 0,
			dy: 0
		}, this.multi = !1, this.moved = !1, this.longFired = !1, this.panned = !1, this.lastTap = -Infinity, this.base = null, this.dragging = !1, this.dragDone = !1, this.lastDragMove = -Infinity, this.pendingDrag = null, this.samples = [], this.dragInfo = { ...Ua }, this.lastOpts = null, this.scale = 1, this.rotation = 0;
	}
	get size() {
		return this.pointers.size;
	}
	get active() {
		return this.pointers.size > 0;
	}
	canLongPress() {
		return this.pointers.size === 1 && !this.multi && !this.moved && !this.longFired;
	}
	longPress(e) {
		return this.canLongPress() ? (this.longFired = !0, [{
			type: "long-press",
			payload: this.position(this.start.x, this.start.y, e)
		}]) : [];
	}
	position(e, t, n) {
		return {
			x: z(e),
			y: z(t),
			u: z(n.width ? e / n.width : 0, 4),
			v: z(n.height ? t / n.height : 0, 4)
		};
	}
	centroid() {
		let e = 0, t = 0;
		for (let n of this.pointers.values()) e += n.x, t += n.y;
		let n = this.pointers.size || 1;
		return {
			x: e / n,
			y: t / n
		};
	}
	pair() {
		let [e, t] = [...this.pointers.values()];
		return !e || !t ? null : {
			d: Math.hypot(t.x - e.x, t.y - e.y),
			a: Math.atan2(t.y - e.y, t.x - e.x)
		};
	}
	rebase() {
		let e = this.pair();
		this.base = e && e.d > 0 ? {
			d: e.d,
			a: e.a,
			scale: this.scale,
			rotation: this.rotation
		} : null;
	}
	down(e, t) {
		if (this.lastOpts = t, this.pointers.has(e.id)) return [];
		this.pointers.set(e.id, {
			x: e.x,
			y: e.y
		});
		let n = [];
		if (this.pointers.size === 1) this.start = {
			x: e.x,
			y: e.y,
			t: e.t
		}, this.multi = !1, this.moved = !1, this.longFired = !1, this.scale = 1, this.rotation = 0, this.total = {
			dx: 0,
			dy: 0
		}, this.base = null, this.panned = !1, this.dragging = !1, this.dragDone = !1, this.pendingDrag = null, this.lastDragMove = -Infinity, this.samples = [{
			x: e.x,
			y: e.y,
			t: e.t
		}];
		else if (this.multi = !0, this.dragging && n.push(...this.endDrag(t, !0)), t.pinch && this.pointers.size === 2) {
			this.rebase();
			let e = this.centroid();
			n.push({
				type: "pinch-start",
				payload: {
					cx: z(e.x),
					cy: z(e.y)
				}
			});
		}
		return this.lastCentroid = this.centroid(), n;
	}
	move(e, t) {
		this.lastOpts = t;
		let n = this.pointers.get(e.id);
		if (!n) return [];
		n.x = e.x, n.y = e.y;
		let r = [], i = this.centroid();
		if (t.pinch && this.pointers.size >= 2 && this.base) {
			let e = this.pair();
			if (e && e.d > 0) {
				let t = this.base.scale * (e.d / this.base.d), n = this.base.rotation + Wa(e.a - this.base.a), a = t / this.scale, o = n - this.rotation;
				this.scale = t, this.rotation = n, (a !== 1 || o !== 0) && r.push({
					type: "pinch",
					payload: {
						scale: z(t, 4),
						dScale: z(a, 5),
						rotation: z(n, 4),
						dRotation: z(o, 5),
						cx: z(i.x),
						cy: z(i.y)
					}
				});
			}
		}
		let a = i.x - this.lastCentroid.x, o = i.y - this.lastCentroid.y;
		return this.lastCentroid = i, this.total.dx += a, this.total.dy += o, (Math.hypot(e.x - this.start.x, e.y - this.start.y) > 10 || this.multi) && (this.moved = !0), t.pan && (a !== 0 || o !== 0) && (this.panned = !0, r.push({
			type: "pan",
			payload: {
				dx: z(a),
				dy: z(o),
				x: z(i.x),
				y: z(i.y)
			}
		})), t.drag && this.pointers.size === 1 && !this.multi && r.push({
			type: "drag",
			payload: {
				dx: t.width ? (e.x - this.start.x) / t.width : 0,
				dy: t.height ? (e.y - this.start.y) / t.height : 0
			}
		}), t.dragEvents && this.pointers.size === 1 && !this.multi && r.push(...this.dragMove(e, t)), r;
	}
	velocity() {
		let e = this.samples;
		if (e.length < 2) return {
			vx: 0,
			vy: 0
		};
		let t = e[0], n = e[e.length - 1], r = n.t - t.t;
		return r <= 0 ? {
			vx: 0,
			vy: 0
		} : {
			vx: z((n.x - t.x) / r * 1e3),
			vy: z((n.y - t.y) / r * 1e3)
		};
	}
	sample(e) {
		for (this.samples.push({
			x: e.x,
			y: e.y,
			t: e.t
		}); this.samples.length > 2 && e.t - this.samples[0].t > Ha;) this.samples.shift();
	}
	dragPayload(e, t, n) {
		let r = this.velocity(), i = {
			...Va(e, t, n.width, n.height),
			dx: z(e - this.start.x),
			dy: z(t - this.start.y),
			vx: r.vx,
			vy: r.vy
		};
		return this.dragInfo = {
			active: this.dragging,
			...i
		}, i;
	}
	dragMove(e, t) {
		this.sample(e);
		let n = [];
		if (!this.dragging) {
			if (this.dragDone || Math.hypot(e.x - this.start.x, e.y - this.start.y) <= 10) return n;
			this.dragging = !0, n.push({
				type: "drag:start",
				payload: Va(this.start.x, this.start.y, t.width, t.height)
			});
		}
		let r = this.dragPayload(e.x, e.y, t), i = Math.min(120, Math.max(1, Number(t.rate) || 30));
		return e.t - this.lastDragMove >= 1e3 / i - .5 ? (this.lastDragMove = e.t, this.pendingDrag = null, n.push({
			type: "drag:move",
			payload: r
		})) : this.pendingDrag = r, n;
	}
	endDrag(e, t, n) {
		if (!this.dragging) return [];
		let r = [];
		n && (this.sample(n), (this.dragInfo.x !== z(n.x) || this.dragInfo.y !== z(n.y)) && (this.pendingDrag = this.dragPayload(n.x, n.y, e))), this.pendingDrag && r.push({
			type: "drag:move",
			payload: this.pendingDrag
		}), this.pendingDrag = null, this.dragging = !1, this.dragDone = !0;
		let i = {
			...this.dragInfo,
			start: Va(this.start.x, this.start.y, e.width, e.height)
		};
		return delete i.active, t && (i.cancelled = !0), this.dragInfo = {
			...this.dragInfo,
			active: !1
		}, r.push({
			type: "drag:end",
			payload: i
		}), r;
	}
	up(e, t) {
		if (!this.pointers.has(e.id)) return [];
		let n = this.pointers.get(e.id);
		n.x = e.x, n.y = e.y, this.pointers.delete(e.id);
		let r = [];
		if (this.base && this.pointers.size < 2 ? (r.push({
			type: "pinch-end",
			payload: {
				scale: z(this.scale, 4),
				rotation: z(this.rotation, 4)
			}
		}), this.base = null) : t.pinch && this.pointers.size >= 2 && this.rebase(), this.pointers.size > 0) return this.lastCentroid = this.centroid(), r;
		let i = e.x - this.start.x, a = e.y - this.start.y, o = Math.hypot(i, a), s = Math.max(1, e.t - this.start.t);
		t.pan && this.panned && r.push({
			type: "pan-end",
			payload: {
				dx: z(this.total.dx),
				dy: z(this.total.dy),
				vx: z(this.total.dx / s * 1e3),
				vy: z(this.total.dy / s * 1e3)
			}
		}), t.drag && !this.multi && this.moved && r.push({
			type: "drag-end",
			payload: {
				dx: t.width ? i / t.width : 0,
				dy: t.height ? a / t.height : 0,
				...this.position(e.x, e.y, t)
			}
		});
		let c = this.dragging || this.dragDone;
		if (this.dragging && r.push(...this.endDrag(t, !1, e)), this.multi || this.longFired) return r;
		if (o >= t.swipeThreshold) {
			if (!t.pan && !c) {
				let n = Math.abs(i) > Math.abs(a) ? i > 0 ? "swipe-right" : "swipe-left" : a > 0 ? "swipe-down" : "swipe-up", o = Va(this.start.x, this.start.y, t.width, t.height);
				r.push({
					type: n,
					payload: {
						...o,
						dx: z(i),
						dy: z(a),
						start: o,
						end: Va(e.x, e.y, t.width, t.height)
					}
				});
			}
			return r;
		}
		if (s < t.longPressMs) {
			let n = this.position(this.start.x, this.start.y, t);
			e.t - this.lastTap < t.doubleTapMs ? (r.push({
				type: "double-tap",
				payload: n
			}), this.lastTap = -Infinity) : (r.push({
				type: "tap",
				payload: n
			}), this.lastTap = e.t);
		}
		return r;
	}
	wheel(e, t, n) {
		let r = Math.exp(-e * .0015);
		return this.scale *= r, {
			type: "pinch",
			payload: {
				source: "wheel",
				scale: z(this.scale, 4),
				dScale: z(r, 5),
				rotation: z(this.rotation, 4),
				dRotation: 0,
				cx: z(t),
				cy: z(n)
			}
		};
	}
	cancel(e) {
		let t = [], n = e ?? this.lastOpts;
		return this.dragging && n && t.push(...this.endDrag(n, !0)), this.dragging = !1, this.base && t.push({
			type: "pinch-end",
			payload: {
				scale: z(this.scale, 4),
				rotation: z(this.rotation, 4)
			}
		}), this.pointers.clear(), this.base = null, t;
	}
	state() {
		let e = this.centroid();
		return {
			active: this.active,
			pointers: this.pointers.size,
			scale: z(this.scale, 4),
			rotation: z(this.rotation, 4),
			panX: z(this.total.dx),
			panY: z(this.total.dy),
			x: z(e.x),
			y: z(e.y),
			drag: { ...this.dragInfo }
		};
	}
};
function Ka(e) {
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		if (e && e.type === n.type && n.payload && e.payload) {
			if (n.type === "pan") {
				e.payload = {
					...n.payload,
					dx: z(Number(e.payload.dx) + Number(n.payload.dx)),
					dy: z(Number(e.payload.dy) + Number(n.payload.dy))
				};
				continue;
			}
			if (n.type === "pinch") {
				e.payload = {
					...n.payload,
					dScale: z(Number(e.payload.dScale) * Number(n.payload.dScale), 5),
					dRotation: z(Number(e.payload.dRotation) + Number(n.payload.dRotation), 5)
				};
				continue;
			}
			if (n.type === "drag" || n.type === "drag:move") {
				e.payload = n.payload;
				continue;
			}
		}
		t.push({
			...n,
			payload: n.payload ? { ...n.payload } : void 0
		});
	}
	return t;
}
var qa = /* @__PURE__ */ new Set([
	"pan",
	"pinch",
	"drag",
	"drag:move"
]), Ja = "sonic-gesture", Ya = [
	[
		"swipeThreshold",
		1,
		2e3
	],
	[
		"longPressMs",
		50,
		1e4
	],
	[
		"doubleTapMs",
		0,
		2e3
	],
	[
		"rate",
		1,
		120
	]
], Xa = [
	"drag",
	"pan",
	"pinch",
	"wheel",
	"press",
	"dragEvents"
], Za = /* @__PURE__ */ new Set([
	"tap",
	"double-tap",
	"long-press"
]);
function Qa(e) {
	if (!Za.has(e.type) || !e.payload || "nx" in e.payload) return e;
	let t = (e) => Math.min(1, Math.max(0, Number(e) || 0));
	return {
		...e,
		payload: {
			...e.payload,
			nx: t(e.payload.u),
			ny: t(e.payload.v)
		}
	};
}
var $a = /* @__PURE__ */ new Set([
	"pan",
	"pan-end",
	"pinch-start",
	"pinch",
	"pinch-end"
]);
function eo(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let [e, i, a] of Ya) {
		let o = t[e];
		if (o == null || o === "") continue;
		let s = typeof o == "boolean" ? void 0 : k(o, i, a);
		s === void 0 ? r.push(e) : n[e] = s;
	}
	for (let e of Xa) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = ve(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var B = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.swipeThreshold = 40, this.longPressMs = 450, this.doubleTapMs = 280, this.drag = !1, this.pan = !1, this.pinch = !1, this.wheel = !1, this.press = !1, this.dragEvents = !1, this.rate = 30, this.scrollAxis = "", this.passthrough = !1, this.stateProvider = "", this.dispatchEventFlag = !1, this.params = "", this.live = {}, this.unlistenParams = null, this.tracker = new Ga(), this.longTimer = null, this.queue = [], this.frame = null, this.pressed = /* @__PURE__ */ new Set(), this.onDown = (e) => {
			if (!this.passthrough) try {
				this.setPointerCapture(e.pointerId);
			} catch {}
			this.settings().press && (this.pressed.add(e.pointerId), this.flush(), this.emit(this.pressAction("press", e))), this.handle(this.tracker.down(this.point(e), this.options())), this.clearLong(), this.tracker.canLongPress() && (this.longTimer = window.setTimeout(() => {
				this.longTimer = null, this.handle(this.tracker.longPress(this.options()));
			}, this.settings().longPressMs));
		}, this.onMove = (e) => {
			let t = this.tracker.move(this.point(e), this.options());
			this.tracker.canLongPress() || this.clearLong(), this.handle(t);
		}, this.onUp = (e) => {
			this.clearLong(), this.releasePointer(e), this.handle(this.tracker.up(this.point(e), this.options()));
		}, this.onCancel = (e) => {
			this.clearLong(), this.releasePointer(e), this.tracker.size <= 1 ? this.handle(this.tracker.cancel(this.options())) : this.handle(this.tracker.up(this.point(e), {
				...this.options(),
				swipeThreshold: Infinity,
				longPressMs: 0
			}));
		}, this.onWheel = (e) => {
			if (!this.settings().wheel) return;
			e.preventDefault();
			let t = this.getBoundingClientRect();
			this.handle([this.tracker.wheel(e.deltaY, e.clientX - t.left, e.clientY - t.top)]);
		}, this.multi = !1;
	}
	static {
		this.styles = s`
    :host {
      display: block;
      touch-action: none;
      user-select: none;
    }
    :host([scroll="y"]) {
      touch-action: pan-y;
    }
    :host([scroll="x"]) {
      touch-action: pan-x;
    }
  `;
	}
	settings() {
		return {
			swipeThreshold: this.swipeThreshold,
			longPressMs: this.longPressMs,
			doubleTapMs: this.doubleTapMs,
			drag: this.drag,
			pan: this.pan,
			pinch: this.pinch,
			wheel: this.wheel,
			press: this.press,
			dragEvents: this.dragEvents,
			rate: this.rate,
			...this.live
		};
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {};
		let e = this.params.trim();
		e && (this.unlistenParams = O(e, (e) => {
			this.live = eo(e).settings;
		}));
	}
	updated(e) {
		e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams();
	}
	options() {
		let e = this.getBoundingClientRect(), t = this.settings();
		return {
			swipeThreshold: t.swipeThreshold,
			longPressMs: t.longPressMs,
			doubleTapMs: t.doubleTapMs,
			drag: t.drag,
			pan: t.pan,
			pinch: t.pinch,
			dragEvents: t.dragEvents,
			rate: t.rate,
			width: e.width,
			height: e.height
		};
	}
	point(e) {
		let t = this.getBoundingClientRect();
		return {
			id: e.pointerId,
			x: e.clientX - t.left,
			y: e.clientY - t.top,
			t: e.timeStamp || performance.now()
		};
	}
	clearLong() {
		this.longTimer != null && (clearTimeout(this.longTimer), this.longTimer = null);
	}
	pressAction(e, t) {
		let n = this.getBoundingClientRect(), r = t.clientX - n.left, i = t.clientY - n.top, a = (e) => Math.min(1, Math.max(0, e));
		return {
			type: e,
			payload: {
				id: t.pointerId,
				x: Math.round(r * 10) / 10,
				y: Math.round(i * 10) / 10,
				u: n.width ? Math.round(a(r / n.width) * 1e4) / 1e4 : 0,
				v: n.height ? Math.round(a(i / n.height) * 1e4) / 1e4 : 0
			}
		};
	}
	releasePointer(e) {
		this.pressed.delete(e.pointerId) && (this.flush(), this.emit(this.pressAction("release", e)));
	}
	handle(e) {
		if (this.passthrough && (e = this.passthroughFilter(e)), e.length) for (let t of e) {
			let e = Qa(t);
			qa.has(e.type) ? (this.queue.push(e), this.frame ??= requestAnimationFrame(() => this.flush())) : (this.flush(), this.emit(e), this.publishState());
		}
	}
	passthroughFilter(e) {
		this.tracker.size >= 2 && (this.multi = !0);
		let t = e.filter((e) => {
			let t = e.payload;
			return e.type === "pinch" && t?.source === "wheel" || this.multi && $a.has(e.type);
		});
		return this.tracker.size === 0 && (this.multi = !1), t;
	}
	flush() {
		if (this.frame != null && (cancelAnimationFrame(this.frame), this.frame = null), !this.queue.length) return;
		let e = Ka(this.queue);
		this.queue = [];
		for (let t of e) this.emit(t);
		this.publishState();
	}
	publishState() {
		this.stateProvider && y(this.stateProvider, this.tracker.state());
	}
	emit(e) {
		this.target && F(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	connectedCallback() {
		super.connectedCallback(), this.listenParams(), this.addEventListener("pointerdown", this.onDown), this.addEventListener("pointermove", this.onMove), this.addEventListener("pointerup", this.onUp), this.addEventListener("pointercancel", this.onCancel), this.addEventListener("wheel", this.onWheel, { passive: !1 });
	}
	disconnectedCallback() {
		this.removeEventListener("pointerdown", this.onDown), this.removeEventListener("pointermove", this.onMove), this.removeEventListener("pointerup", this.onUp), this.removeEventListener("pointercancel", this.onCancel), this.removeEventListener("wheel", this.onWheel), this.clearLong(), this.frame != null && cancelAnimationFrame(this.frame), this.frame = null, this.queue = [], this.tracker.cancel(), this.unlistenParams?.(), this.unlistenParams = null, super.disconnectedCallback();
	}
	render() {
		return c`<slot></slot>`;
	}
};
D([f({ type: String })], B.prototype, "target", void 0), D([f({
	type: Number,
	attribute: "swipe-threshold"
})], B.prototype, "swipeThreshold", void 0), D([f({
	type: Number,
	attribute: "long-press-ms"
})], B.prototype, "longPressMs", void 0), D([f({
	type: Number,
	attribute: "double-tap-ms"
})], B.prototype, "doubleTapMs", void 0), D([f({ type: Boolean })], B.prototype, "drag", void 0), D([f({ type: Boolean })], B.prototype, "pan", void 0), D([f({ type: Boolean })], B.prototype, "pinch", void 0), D([f({ type: Boolean })], B.prototype, "wheel", void 0), D([f({ type: Boolean })], B.prototype, "press", void 0), D([f({
	type: Boolean,
	attribute: "drag-events"
})], B.prototype, "dragEvents", void 0), D([f({ type: Number })], B.prototype, "rate", void 0), D([f({
	type: String,
	reflect: !0,
	attribute: "scroll"
})], B.prototype, "scrollAxis", void 0), D([f({ type: Boolean })], B.prototype, "passthrough", void 0), D([f({
	type: String,
	attribute: "state-provider"
})], B.prototype, "stateProvider", void 0), D([f({
	type: Boolean,
	attribute: "dispatch-event"
})], B.prototype, "dispatchEventFlag", void 0), D([f({ type: String })], B.prototype, "params", void 0), B = D([d(Ja)], B);
// src/shared/dp-path.ts
function to(e) {
	return e.includes(".") ? _(e) : w.get(e);
}
// src/addons/interactive/action.ts
var no = "sonic-action", ro = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.type = "", this.payload = null, this.payloadFrom = "", this.holdRepeat = "", this.trigger = "", this.customTrigger = "", this.onCustom = (e) => {
			e.target instanceof Element && e.target.parentElement === this && this.emit();
		}, this.dispatchEventFlag = !1, this.holdTimer = null, this.holdInterval = null, this.holdPointer = void 0, this.holdEl = null, this.onClick = () => {
			this.mode() === "click" && this.emit();
		}, this.onPointerDown = (e) => {
			if (this.mode() !== "pointerdown" || e.button != null && e.button !== 0) return;
			this.clearHold(), this.emit();
			let t = (this.holdRepeat || "").split(",").map((e) => Number(e.trim()));
			if (t.length === 2 && t.every((e) => Number.isFinite(e))) {
				let [n, r] = t;
				this.holdTimer = window.setTimeout(() => {
					this.emit(!0), this.holdInterval = window.setInterval(() => this.emit(!0), Math.max(16, r));
				}, Math.max(0, n)), this.holdPointer = e.pointerId, this.holdEl = e.composedPath().find((e) => e instanceof Element && e.parentElement === this) ?? e.target, this.holdEl?.addEventListener("pointerleave", this.onPointerEnd), window.addEventListener("pointerup", this.onPointerEnd, !0), window.addEventListener("pointercancel", this.onPointerEnd, !0), window.addEventListener("blur", this.onStop), document.addEventListener("visibilitychange", this.onStop);
			}
		}, this.onTouchStart = {
			handleEvent: (e) => {
				this.mode() === "pointerdown" && e.cancelable && e.preventDefault();
			},
			passive: !1
		}, this.onPointerEnd = (e) => {
			let t = e.pointerId;
			(t === void 0 || this.holdPointer === void 0 || t === this.holdPointer) && this.clearHold();
		}, this.onStop = () => this.clearHold(), this.onPointerUp = () => this.clearHold();
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	mode() {
		let e = (this.trigger || "").trim();
		return e === "click" || e === "pointerdown" ? e : e ? "" : (this.holdRepeat || "").trim() ? "pointerdown" : "click";
	}
	syncCustomTrigger() {
		let e = this.mode() ? "" : (this.trigger || "").trim();
		e !== this.customTrigger && (this.customTrigger && this.removeEventListener(this.customTrigger, this.onCustom, !0), this.customTrigger = e, e && this.isConnected && this.addEventListener(e, this.onCustom, !0));
	}
	connectedCallback() {
		super.connectedCallback(), this.customTrigger = "", this.syncCustomTrigger();
	}
	disconnectedCallback() {
		this.customTrigger && this.removeEventListener(this.customTrigger, this.onCustom, !0), this.customTrigger = "", this.clearHold(), super.disconnectedCallback();
	}
	updated() {
		this.syncCustomTrigger();
	}
	clearHold() {
		this.holdTimer != null && clearTimeout(this.holdTimer), this.holdInterval != null && clearInterval(this.holdInterval), this.holdTimer = null, this.holdInterval = null, this.holdEl?.removeEventListener("pointerleave", this.onPointerEnd), this.holdEl = null, this.holdPointer = void 0, window.removeEventListener("pointerup", this.onPointerEnd, !0), window.removeEventListener("pointercancel", this.onPointerEnd, !0), window.removeEventListener("blur", this.onStop), document.removeEventListener("visibilitychange", this.onStop);
	}
	emit(e = !1) {
		if (!this.type) return;
		let t = {
			type: this.type,
			payload: this.mergedPayload()
		};
		e && (t.repeat = !0), this.target && F(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	mergedPayload() {
		let e = this.payloadFrom.trim();
		if (!e) return this.payload;
		let t;
		try {
			t = JSON.parse(JSON.stringify(to(e).get() ?? null));
		} catch {
			t = null;
		}
		let n = this.payload && typeof this.payload == "object" && !Array.isArray(this.payload) ? this.payload : this.payload == null ? {} : { payload: this.payload };
		return t && typeof t == "object" && !Array.isArray(t) ? {
			...n,
			...t
		} : {
			...n,
			value: t
		};
	}
	render() {
		return c`<slot
      @click=${this.onClick}
      @pointerdown=${this.onPointerDown}
      @touchstart=${this.onTouchStart}
      @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerUp}
    ></slot>`;
	}
};
D([f({ type: String })], ro.prototype, "target", void 0), D([f({ type: String })], ro.prototype, "type", void 0), D([f({ type: Object })], ro.prototype, "payload", void 0), D([f({
	type: String,
	attribute: "payload-from"
})], ro.prototype, "payloadFrom", void 0), D([f({
	type: String,
	attribute: "hold-repeat"
})], ro.prototype, "holdRepeat", void 0), D([f({ type: String })], ro.prototype, "trigger", void 0), D([f({
	type: Boolean,
	attribute: "dispatch-event"
})], ro.prototype, "dispatchEventFlag", void 0), ro = D([d(no)], ro);
// src/addons/interactive/ticker.ts
var io = "sonic-ticker", ao = 3e4, oo = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.interval = 500, this.intervalKey = "", this.runningKey = "", this.mode = "interval", this.background = !1, this.patient = !1, this.since = "", this.dispatchEventFlag = !1, this.timer = null, this.raf = 0, this.last = 0, this.acc = 0, this.onVis = () => {
			this.background && this.mode === "interval" || (document.hidden ? this.stop() : this.restart());
		};
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), document.addEventListener("visibilitychange", this.onVis), this.restart();
	}
	disconnectedCallback() {
		document.removeEventListener("visibilitychange", this.onVis), this.stop(), super.disconnectedCallback();
	}
	updated(e) {
		(e.has("interval") || e.has("mode") || e.has("target") || e.has("intervalKey") || e.has("runningKey") || e.has("patient") || this.patient && e.has("since")) && this.restart();
	}
	stop() {
		this.timer != null && (clearInterval(this.timer), this.timer = null), this.raf &&= (cancelAnimationFrame(this.raf), 0), this.acc = 0;
	}
	restart() {
		if (this.stop(), !(!this.target || document.hidden && !(this.background && this.mode === "interval"))) {
			if (this.last = performance.now(), this.mode === "raf") {
				let e = (t) => {
					if (this.raf = requestAnimationFrame(e), !this.isRunning()) {
						this.last = t;
						return;
					}
					let n = Math.min(100, t - this.last);
					this.last = t, this.acc += n;
					let r = this.currentInterval();
					for (; this.acc >= r;) this.acc -= r, this.emit(r);
				};
				this.raf = requestAnimationFrame(e);
			} else if (this.patient) {
				let e = Date.now(), t = 0;
				this.timer = window.setInterval(() => {
					let n = Date.now();
					this.isRunning() && (t += Math.max(0, n - e)), e = n;
					let r = this.currentInterval();
					t < r || (t = this.since ? Math.max(0, r - ao) : 0, this.emit(1e3));
				}, Math.min(1e3, this.currentInterval()));
			} else this.timer = window.setInterval(() => {
				if (!this.isRunning()) return;
				let e = performance.now(), t = Math.min(1e3, e - this.last);
				this.last = e, this.emit(t);
			}, this.currentInterval());
		}
	}
	currentInterval() {
		let e = this.interval;
		if (this.intervalKey && this.target) try {
			let t = v(this.target), n = this.path(t, this.intervalKey);
			typeof n == "number" && Number.isFinite(n) && (e = n);
		} catch {}
		return Math.max(16, e);
	}
	isRunning() {
		if (!this.runningKey || !this.target) return !0;
		try {
			let e = v(this.target);
			return !!this.path(e, this.runningKey);
		} catch {
			return !0;
		}
	}
	path(e, t) {
		if (!e || typeof e != "object") return;
		let n = e;
		for (let e of t.split(".").filter(Boolean)) {
			if (n == null) return;
			n = n[e];
		}
		return n;
	}
	emit(e) {
		let t = {
			type: "tick",
			payload: { dt: e },
			dt: e
		};
		this.target && F(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return c``;
	}
};
D([f({ type: String })], oo.prototype, "target", void 0), D([f({ type: Number })], oo.prototype, "interval", void 0), D([f({
	type: String,
	attribute: "interval-key"
})], oo.prototype, "intervalKey", void 0), D([f({
	type: String,
	attribute: "running-key"
})], oo.prototype, "runningKey", void 0), D([f({ type: String })], oo.prototype, "mode", void 0), D([f({ type: Boolean })], oo.prototype, "background", void 0), D([f({ type: Boolean })], oo.prototype, "patient", void 0), D([f({ type: String })], oo.prototype, "since", void 0), D([f({
	type: Boolean,
	attribute: "dispatch-event"
})], oo.prototype, "dispatchEventFlag", void 0), oo = D([d(io)], oo);
// src/addons/interactive/trigger-core.ts
function so(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = e;
	for (let e of n.split(".")) {
		if (typeof r != "object" || !r || e === "__proto__" || e === "constructor" || e === "prototype") return;
		r = r[e];
	}
	return r;
}
function co(e) {
	return typeof e == "string" ? e !== "" && e !== "false" && e !== "0" : !!e;
}
function lo(e, t) {
	let n = (e) => Number(e), r = [];
	t.equals !== "" && r.push(String(e) === t.equals), t.not !== "" && r.push(e != null && String(e) !== t.not);
	let i = (t, r) => {
		let i = typeof e == "number" ? e : e == null || e === "" ? NaN : Number(e);
		return Number.isFinite(i) && Number.isFinite(n(t)) && r(i, n(t));
	};
	return t.gt !== "" && r.push(i(t.gt, (e, t) => e > t)), t.gte !== "" && r.push(i(t.gte, (e, t) => e >= t)), t.lt !== "" && r.push(i(t.lt, (e, t) => e < t)), t.lte !== "" && r.push(i(t.lte, (e, t) => e <= t)), (t.truthy || r.length === 0) && r.push(co(e)), r.every(Boolean);
}
var uo = class {
	constructor(e) {
		this.opts = e, this.count = 0, this.active = !1, this.armed = !0, this.since = null, this.lastFire = -Infinity, this.episode = !1;
	}
	reset() {
		this.count = 0, this.active = !1, this.armed = !0, this.since = null, this.lastFire = -Infinity, this.episode = !1;
	}
	step(e, t) {
		let n = [];
		if (this.active = t, !t) return this.since = null, this.armed = !0, this.episode && (this.episode = !1, n.push("end")), n;
		this.since === null && (this.since = e);
		let r = e - this.since >= Math.max(0, this.opts.holdMs), i = e - this.lastFire >= Math.max(0, this.opts.cooldownMs);
		return r && i && (this.armed || this.opts.mode === "repeat") && (this.count++, this.lastFire = e, this.episode = !0, this.opts.mode === "edge" && (this.armed = !1), n.push("fire")), n;
	}
}, fo = (e) => e < 0 ? 0 : e > 1 ? 1 : e, po = .5, mo = .02, ho = class {
	constructor(e) {
		this.opts = e, this.prev = null, this.prevT = 0, this.speed = 0, this.accel = 0, this.lastT = null, this.lastIdleT = 0, this.peaks = [], this.lastValues = [];
	}
	reset() {
		this.prev = null, this.speed = 0, this.accel = 0, this.lastT = null, this.peaks = [], this.lastValues = [];
	}
	alpha(e) {
		let t = Math.max(0, this.opts.smoothMs) / 1e3;
		return t === 0 ? 1 : 1 - Math.exp(-e / t);
	}
	prune(e) {
		let t = e - Math.max(0, this.opts.peakMs);
		for (; this.peaks.length && this.peaks[0].t < t;) this.peaks.shift();
	}
	output() {
		let e = this.opts.speedMax > 0 ? this.opts.speedMax : 1, t = this.peaks.reduce((e, t) => t.v > e ? t.v : e, 0);
		return {
			value: this.lastValues[0] ?? 0,
			values: [...this.lastValues],
			speed: this.speed,
			accel: this.accel,
			vel: fo(Math.abs(this.speed) / e),
			peak: t,
			peakVel: fo(t / e),
			moving: Math.abs(this.speed) > mo * e
		};
	}
	update(e, t) {
		this.lastValues = t;
		let n = this.prev ? (e - this.prevT) / 1e3 : 0;
		if (!this.prev || this.prev.length !== t.length || n <= 0 || n > po) return this.prev = t, this.prevT = e, this.lastT = e, this.speed = 0, this.accel = 0, this.peaks = [], this.output();
		let r = Math.max(n, .001), i;
		if (t.length === 1) i = (t[0] - this.prev[0]) / r;
		else {
			let e = 0;
			for (let n = 0; n < t.length; n++) e += (t[n] - this.prev[n]) ** 2;
			i = Math.sqrt(e) / r;
		}
		let a = this.alpha(r), o = this.speed + (i - this.speed) * a, s = (o - this.speed) / r;
		return this.accel += (s - this.accel) * a, this.speed = o, this.prev = t, this.prevT = e, this.lastT = e, this.peaks.push({
			t: e,
			v: Math.abs(this.speed)
		}), this.prune(e), this.output();
	}
	idle(e) {
		if (this.lastT === null || e - this.lastT <= Math.max(0, this.opts.idleMs) || this.speed === 0 && this.accel === 0 && this.peaks.length === 0) return null;
		let t = Math.max(0, (e - Math.max(this.lastIdleT, this.lastT)) / 1e3);
		this.lastIdleT = e;
		let n = Math.max(Math.max(0, this.opts.smoothMs), 30) / 1e3;
		return this.speed *= Math.exp(-t / n), Math.abs(this.speed) < 1e-4 && (this.speed = 0), this.accel = 0, this.prune(e), this.output();
	}
};
function go(e, t, n, r) {
	let i = Math.round(Math.min(t, n)), a = Math.round(Math.max(t, n)), o = i + fo(Number.isFinite(e) ? e : 0) * (a - i), s = Math.round(o);
	if (!r || r.length === 0) return Math.max(i, Math.min(a, s));
	let c = new Set(r.map((e) => (Math.round(e) % 12 + 12) % 12)), l = Math.max(i, Math.min(a, s)), u = Infinity;
	for (let e = i; e <= a; e++) {
		if (!c.has((e - i) % 12)) continue;
		let t = Math.abs(e - o);
		t < u && (u = t, l = e);
	}
	return l;
}
function _o(e) {
	let t = e.split(",").map((e) => Number(e.trim()));
	if (t.length === 2 && t.every((e) => Number.isFinite(e) && e >= 0 && e <= 127)) return [t[0], t[1]];
}
function vo(e) {
	let t = e.trim();
	if (!t) return;
	let n = t.split(",").map((e) => Number(e.trim()));
	return n.every((e) => Number.isFinite(e)) ? n : void 0;
}
// src/addons/interactive/trigger.ts
var yo = "sonic-trigger", bo = 100, xo = 2e3, So = [
	"equals",
	"not",
	"gt",
	"gte",
	"lt",
	"lte"
], Co = [
	"gt",
	"gte",
	"lt",
	"lte"
], wo = 36e5;
function To(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of So) {
		if (!(e in t)) continue;
		let i = t[e];
		i === null || i === "" ? n[e] = "" : typeof i == "string" || typeof i == "number" && Number.isFinite(i) || typeof i == "boolean" ? n[e] = String(i) : r.push(e);
	}
	let i = ve(t.truthy);
	i !== void 0 && (n.truthy = i);
	let a = k(t.holdMs, 0, wo);
	a !== void 0 && (n.holdMs = a);
	let o = k(t.cooldownMs, 0, wo);
	o !== void 0 && (n.cooldownMs = o), t.mode === "edge" || t.mode === "repeat" ? n.mode = t.mode : t.mode !== void 0 && t.mode !== null && t.mode !== "" && r.push("mode");
	let s = ve(t.disabled);
	return s !== void 0 && (n.disabled = s), {
		settings: n,
		invalid: r
	};
}
var V = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.key = "", this.equals = "", this.not = "", this.gt = "", this.gte = "", this.lt = "", this.lte = "", this.truthy = !1, this.holdMs = 0, this.cooldownMs = 1e3, this.mode = "edge", this.target = "", this.type = "trigger", this.endType = "", this.payload = "", this.disabled = !1, this.emit = "", this.emitProvider = "", this.emitTrigger = "", this.note = "60", this.noteKey = "", this.noteRange = "48,72", this.scale = "", this.velSource = "", this.velKey = "vel", this.velMin = .3, this.durS = .25, this.ch = 0, this.stateProvider = "", this.outDataProvider = "", this.params = "", this.machine = new uo({
			holdMs: 0,
			cooldownMs: 1e3,
			mode: "edge"
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.velData = void 0, this.unlistenVel = null, this.emitCount = 0, this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.held = null, this.lastNote = null, this.lastVel = 0;
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenVelocity(), this.listenParams(), this.initEmit(), this.timer = window.setInterval(() => this.evaluate(), bo);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenVel?.(), this.unlistenVel = null, this.unlistenParams?.(), this.unlistenParams = null, this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]), this.held = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen(), e.has("velSource") && this.listenVelocity(), e.has("emitTrigger") && this.initEmit(), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("disabled") && this.settings().disabled && this.suspend(), (e.has("stateProvider") || e.has("outDataProvider")) && (this.published = "", this.publish(so(this.data, this.key)));
	}
	settings() {
		let e = {
			...this.rule(),
			holdMs: this.holdMs,
			cooldownMs: this.cooldownMs,
			mode: this.mode,
			disabled: this.disabled,
			...this.live
		};
		return {
			...e,
			holdMs: Math.max(0, Number(e.holdMs) || 0),
			cooldownMs: Math.max(0, Number(e.cooldownMs) || 0),
			mode: e.mode === "repeat" ? "repeat" : "edge",
			disabled: !!e.disabled,
			truthy: !!e.truthy
		};
	}
	suspend() {
		this.machine.step(performance.now(), !1), this.emitEnd();
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = O(e, (e) => {
			let t = this.settings().disabled, { settings: n, invalid: r } = To(e);
			this.live = n, this.liveInvalid = r, !t && this.settings().disabled && this.suspend(), this.evaluate();
		}));
	}
	configError(e) {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		for (let t of Co) if (e[t] !== "" && !Number.isFinite(Number(e[t]))) return `${t} : nombre attendu (reçu "${e[t]}")`;
		if (this.mode !== "edge" && this.mode !== "repeat" && this.live.mode === void 0) return `mode inconnu : "${String(this.mode)}" (edge | repeat)`;
		let t = this.payload.trim();
		if (t) {
			if (t.length > xo) return `payload trop long (> ${xo} caractères) : ignoré`;
			try {
				let e = JSON.parse(t);
				if (!e || typeof e != "object" || Array.isArray(e)) return "payload : objet JSON attendu, ignoré";
			} catch {
				return "payload : JSON illisible, ignoré";
			}
		}
		return null;
	}
	render() {
		return c``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = O(e, (e) => {
			this.data = e, this.evaluate();
		}));
	}
	listenVelocity() {
		this.unlistenVel?.(), this.unlistenVel = null, this.velData = void 0;
		let e = this.velSource.trim();
		e && (this.unlistenVel = O(e, (e) => {
			this.velData = e;
		}));
	}
	initEmit() {
		let e = this.emitTrigger.trim();
		e && y(e, this.emitCount);
	}
	velocity() {
		let e = Math.min(1, Math.max(0, Number(this.velMin) || 0));
		if (!this.velSource.trim()) return e > 0 ? e : .8;
		let t = so(this.velSource.trim() === this.source.trim() ? this.data : this.velData, this.velKey.trim() || "vel"), n = typeof t == "number" ? t : Number(t), r = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
		return Math.round((e + (1 - e) * r) * 1e3) / 1e3;
	}
	pickNote(e) {
		let t = this.noteKey.trim();
		if (!t) {
			let e = Number(this.note);
			return Number.isFinite(e) && String(this.note).trim() !== "" ? Math.round(e) : this.note.trim() || 60;
		}
		let n = so(e, t), r = typeof n == "number" ? n : Number(n), [i, a] = _o(this.noteRange) ?? [48, 72];
		return go(r, i, a, vo(this.scale));
	}
	emitEvents(e) {
		let t = this.emitProvider.trim();
		if (!t || !e.length) return;
		y(t, e);
		let n = this.emitTrigger.trim();
		n && y(n, ++this.emitCount);
	}
	emitFire(e) {
		if (!this.emit) return;
		this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]);
		let t = this.pickNote(e), n = this.velocity(), r = Math.round(Number(this.ch) || 0), i = this.emit === "noteOn" ? {
			type: "noteOn",
			note: t,
			vel: n
		} : {
			type: "note",
			note: t,
			vel: n,
			durS: Number(this.durS) > 0 ? Number(this.durS) : .25
		};
		r >= 1 && r <= 16 && (i.ch = r), this.held = this.emit === "noteOn" ? t : null, typeof t == "number" && (this.lastNote = t), this.lastVel = n, this.emitEvents([i]);
	}
	emitEnd() {
		if (this.held === null) return;
		let e = this.held;
		this.held = null, this.emitEvents([{
			type: "noteOff",
			note: e
		}]);
	}
	rule() {
		return {
			equals: this.equals,
			not: this.not,
			gt: this.gt,
			gte: this.gte,
			lt: this.lt,
			lte: this.lte,
			truthy: this.truthy
		};
	}
	evaluate(e = performance.now()) {
		let t = this.settings();
		this.machine.opts = {
			holdMs: t.holdMs,
			cooldownMs: t.cooldownMs,
			mode: t.mode
		};
		let n = so(this.data, this.key), r = !t.disabled && lo(n, t), i = this.machine.step(e, r), a = this.target.trim();
		for (let e of i) e === "fire" ? this.emitFire(this.data) : this.emitEnd(), a && (e === "fire" ? F(a, {
			type: this.type || "trigger",
			payload: this.buildPayload(n)
		}) : this.endType.trim() && F(a, {
			type: this.endType.trim(),
			payload: { value: n }
		}));
		this.publish(n);
	}
	buildPayload(e) {
		let t = {}, n = this.payload.trim();
		if (n && n.length <= xo) try {
			let e = JSON.parse(n);
			e && typeof e == "object" && !Array.isArray(e) && (t = e);
		} catch {}
		return {
			...t,
			value: e ?? null,
			count: this.machine.count
		};
	}
	getState() {
		let e = this.settings(), t = this.configError(e);
		return {
			status: t ? "error" : !this.source.trim() || e.disabled ? "idle" : "ready",
			error: t,
			disabled: e.disabled,
			active: this.machine.active,
			armed: this.machine.armed,
			count: this.machine.count,
			value: so(this.data, this.key) ?? null,
			note: this.lastNote,
			vel: this.lastVel,
			settings: e
		};
	}
	publish(e) {
		let t = [...new Set([this.stateProvider.trim(), this.outDataProvider.trim()].filter(Boolean))];
		if (!t.length) return;
		let n = {
			...this.getState(),
			value: e ?? null
		}, r = JSON.stringify(n);
		if (r !== this.published) {
			this.published = r;
			for (let e of t) y(e, n);
		}
	}
};
D([f({ type: String })], V.prototype, "source", void 0), D([f({ type: String })], V.prototype, "key", void 0), D([f({ type: String })], V.prototype, "equals", void 0), D([f({ type: String })], V.prototype, "not", void 0), D([f({ type: String })], V.prototype, "gt", void 0), D([f({ type: String })], V.prototype, "gte", void 0), D([f({ type: String })], V.prototype, "lt", void 0), D([f({ type: String })], V.prototype, "lte", void 0), D([f({ type: Boolean })], V.prototype, "truthy", void 0), D([f({
	type: Number,
	attribute: "hold-ms"
})], V.prototype, "holdMs", void 0), D([f({
	type: Number,
	attribute: "cooldown-ms"
})], V.prototype, "cooldownMs", void 0), D([f({ type: String })], V.prototype, "mode", void 0), D([f({ type: String })], V.prototype, "target", void 0), D([f({ type: String })], V.prototype, "type", void 0), D([f({
	type: String,
	attribute: "end-type"
})], V.prototype, "endType", void 0), D([f({ type: String })], V.prototype, "payload", void 0), D([f({ type: Boolean })], V.prototype, "disabled", void 0), D([f({ type: String })], V.prototype, "emit", void 0), D([f({
	type: String,
	attribute: "emit-provider"
})], V.prototype, "emitProvider", void 0), D([f({
	type: String,
	attribute: "emit-trigger"
})], V.prototype, "emitTrigger", void 0), D([f({ type: String })], V.prototype, "note", void 0), D([f({
	type: String,
	attribute: "note-key"
})], V.prototype, "noteKey", void 0), D([f({
	type: String,
	attribute: "note-range"
})], V.prototype, "noteRange", void 0), D([f({ type: String })], V.prototype, "scale", void 0), D([f({
	type: String,
	attribute: "vel-source"
})], V.prototype, "velSource", void 0), D([f({
	type: String,
	attribute: "vel-key"
})], V.prototype, "velKey", void 0), D([f({
	type: Number,
	attribute: "vel-min"
})], V.prototype, "velMin", void 0), D([f({
	type: Number,
	attribute: "dur-s"
})], V.prototype, "durS", void 0), D([f({ type: Number })], V.prototype, "ch", void 0), D([f({
	type: String,
	attribute: "state-provider"
})], V.prototype, "stateProvider", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], V.prototype, "outDataProvider", void 0), D([f({ type: String })], V.prototype, "params", void 0), V = D([d(yo)], V);
// src/addons/interactive/motion.ts
var Eo = "sonic-motion", Do = 50, Oo = 6e4, ko = [
	"smoothMs",
	"speedMax",
	"idleMs",
	"peakMs"
];
function Ao(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of ko) {
		let i = t[e];
		if (i == null || i === "") continue;
		let a = e === "speedMax" ? k(i, .001, 1e6) : k(i, 0, Oo);
		a === void 0 || typeof i == "boolean" || typeof i == "object" ? r.push(e) : n[e] = a;
	}
	return {
		settings: n,
		invalid: r
	};
}
var jo = {
	value: 0,
	values: [],
	speed: 0,
	accel: 0,
	vel: 0,
	peak: 0,
	peakVel: 0,
	moving: !1
}, Mo = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.keys = "", this.smoothMs = 60, this.speedMax = 2, this.idleMs = 120, this.peakMs = 150, this.outDataProvider = "", this.params = "", this.tracker = new ho({
			smoothMs: 60,
			speedMax: 2,
			idleMs: 120,
			peakMs: 150
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.last = jo, this.live = {}, this.liveInvalid = [], this.unlistenParams = null;
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenParams(), this.publish(this.last), this.timer = window.setInterval(() => this.idle(), Do);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenParams?.(), this.unlistenParams = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("keys")) && (this.tracker.reset(), this.last = jo, this.listen(), this.publish(this.last)), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("outDataProvider") && (this.published = "", this.publish(this.last));
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = O(e, (e) => {
			let { settings: t, invalid: n } = Ao(e);
			this.live = t, this.liveInvalid = n, this.sync(), this.publish(this.last);
		}));
	}
	settings() {
		let e = {
			smoothMs: this.smoothMs,
			speedMax: this.speedMax,
			idleMs: this.idleMs,
			peakMs: this.peakMs,
			...this.live
		};
		return {
			smoothMs: Math.max(0, Number(e.smoothMs) || 0),
			speedMax: Number(e.speedMax) > 0 ? Number(e.speedMax) : 1,
			idleMs: Math.max(0, Number(e.idleMs) || 0),
			peakMs: Math.max(0, Number(e.peakMs) || 0)
		};
	}
	getState() {
		let e = this.liveInvalid.length ? `params : valeur refusée pour ${this.liveInvalid.join(", ")}` : null, t = this.keys.split(",").some((e) => e.trim()), n = e ? "error" : this.source.trim() && t ? "ready" : "idle";
		return {
			...this.last,
			status: n,
			error: e,
			settings: this.settings()
		};
	}
	render() {
		return c``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = O(e, (e) => {
			this.data = e, this.feed();
		}));
	}
	sync() {
		this.tracker.opts = this.settings();
	}
	feed(e = performance.now()) {
		this.sync();
		let t = this.keys.split(",").map((e) => e.trim()).filter(Boolean);
		if (!t.length) return;
		let n = [];
		for (let e of t) {
			let t = so(this.data, e), r = typeof t == "number" ? t : t == null || t === "" ? NaN : Number(t);
			if (!Number.isFinite(r)) return;
			n.push(r);
		}
		this.publish(this.tracker.update(e, n));
	}
	idle(e = performance.now()) {
		this.sync();
		let t = this.tracker.idle(e);
		t && this.publish(t);
	}
	publish(e) {
		this.last = e;
		let t = this.outDataProvider.trim();
		if (!t) return;
		let n = (e) => Math.round(e * 1e4) / 1e4, r = {
			...this.getState(),
			value: n(e.value),
			values: e.values.map(n),
			speed: n(e.speed),
			accel: n(e.accel),
			vel: n(e.vel),
			peak: n(e.peak),
			peakVel: n(e.peakVel)
		}, i = JSON.stringify(r);
		i !== this.published && (this.published = i, y(t, r));
	}
};
D([f({ type: String })], Mo.prototype, "source", void 0), D([f({ type: String })], Mo.prototype, "keys", void 0), D([f({
	type: Number,
	attribute: "smooth-ms"
})], Mo.prototype, "smoothMs", void 0), D([f({
	type: Number,
	attribute: "speed-max"
})], Mo.prototype, "speedMax", void 0), D([f({
	type: Number,
	attribute: "idle-ms"
})], Mo.prototype, "idleMs", void 0), D([f({
	type: Number,
	attribute: "peak-ms"
})], Mo.prototype, "peakMs", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], Mo.prototype, "outDataProvider", void 0), D([f({ type: String })], Mo.prototype, "params", void 0), Mo = D([d(Eo)], Mo);
// src/addons/interactive/matrix.ts
var No = "sonic-matrix";
function Po(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function Fo(e, t) {
	let n = [], r = e.col, i = e.row, a = Math.abs(t.col - r), o = -Math.abs(t.row - i), s = r < t.col ? 1 : -1, c = i < t.row ? 1 : -1, l = a + o;
	for (let e = 0; e < 1024 && (n.push({
		row: i,
		col: r
	}), r !== t.col || i !== t.row); e++) {
		let e = 2 * l;
		e >= o && (l += o, r += s), e <= a && (l += a, i += c);
	}
	return n;
}
function Io(e) {
	let t = (e ?? "").trim();
	if (!t) return;
	let n = Number(t);
	return Number.isFinite(n) ? n : t;
}
var H = class extends ee(o) {
	constructor(...e) {
		super(...e), this.key = "grid", this.cols = 0, this.palette = {
			0: "transparent",
			1: "#00f0f0",
			2: "#0000f0",
			3: "#f0a000",
			4: "#f0f000",
			5: "#00f000",
			6: "#a000f0",
			7: "#f00000"
		}, this.cell = "24", this.gap = 1, this.radius = 2, this.ghostKey = "", this.labelKey = "", this.target = "", this.emit = "", this.paint = !1, this.paintValue = "", this.dispatchEventFlag = !1, this.lastSig = "", this.stroke = null, this.strokeCount = 0, this.onClick = (e) => {
			if (this.paint || this.emit.trim() !== "cell") return;
			let t = this.cellAt(e.clientX, e.clientY);
			t && (this.strokeCount++, this.send(t, !0));
		}, this.onDown = (e) => {
			if (!this.paint || e.button != null && e.button !== 0) return;
			let t = this.cellAt(e.clientX, e.clientY);
			if (t) {
				e.preventDefault();
				try {
					this.canvas.setPointerCapture(e.pointerId);
				} catch {}
				this.strokeCount++, this.stroke = {
					id: e.pointerId,
					seen: /* @__PURE__ */ new Set(),
					last: null
				}, this.paintTo(t);
			}
		}, this.onMove = (e) => {
			if (!this.stroke || e.pointerId !== this.stroke.id) return;
			let t = this.cellAt(e.clientX, e.clientY);
			t && this.paintTo(t);
		}, this.onUp = (e) => {
			this.stroke && e.pointerId === this.stroke.id && (this.stroke = null);
		};
	}
	static {
		this.styles = s`
    :host {
      display: block;
      width: 100%;
      max-width: 100%;
      line-height: 0;
    }
    canvas {
      display: block;
      width: 100%;
      height: auto;
      image-rendering: pixelated;
    }
    :host([emit="cell"]) canvas,
    :host([paint]) canvas {
      cursor: pointer;
    }
    :host([paint]) canvas {
      touch-action: none;
      user-select: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("role", "img");
	}
	updated() {
		this.draw();
	}
	readGrid() {
		let e = this.props, t = e ? Po(e, this.key) : void 0;
		if (Array.isArray(t) && Array.isArray(t[0])) return t;
		if (Array.isArray(t) && this.cols > 0) {
			let e = t, n = [];
			for (let t = 0; t < e.length; t += this.cols) n.push(e.slice(t, t + this.cols).map((e) => Number(e) || 0));
			return n;
		}
		return [];
	}
	readGhost() {
		if (!this.ghostKey) return null;
		let e = this.props, t = e ? Po(e, this.ghostKey) : void 0;
		return Array.isArray(t) && Array.isArray(t[0]) ? t : null;
	}
	colorFor(e, t = !1) {
		let n = this.palette?.[String(e)] ?? this.palette?.[e] ?? "#888";
		return !t || n === "transparent" || n.startsWith("var(") ? n : `${n}66`;
	}
	draw() {
		let e = this.readGrid(), t = this.readGhost(), n = e.length, r = n ? e[0].length : 0;
		if (!r || !n || !this.canvas) return;
		let i = JSON.stringify({
			grid: e,
			ghost: t,
			palette: this.palette,
			cell: this.cell,
			gap: this.gap
		});
		if (i === this.lastSig) return;
		this.lastSig = i;
		let a = this.clientWidth || r * 24, o = this.cell === "auto" ? Math.max(1, Math.floor(a / r)) : Math.max(1, Number(this.cell) || 24), s = Math.max(0, this.gap), c = Math.min(2, window.devicePixelRatio || 1), l = r * o, u = n * o;
		this.canvas.width = Math.floor(l * c), this.canvas.height = Math.floor(u * c), this.canvas.style.width = `${l}px`, this.canvas.style.height = `${u}px`;
		let d = this.canvas.getContext("2d");
		if (!d) return;
		d.setTransform(c, 0, 0, c, 0, 0), d.clearRect(0, 0, l, u);
		let f = (e, t) => {
			for (let n = 0; n < e.length; n++) {
				let r = e[n];
				for (let e = 0; e < r.length; e++) {
					let i = Number(r[e]) || 0;
					if (!i && !t || !i) continue;
					d.fillStyle = this.colorFor(i, t);
					let a = e * o + s, c = n * o + s, l = o - s * 2;
					if (this.radius > 0) {
						let e = Math.min(this.radius, l / 2);
						d.beginPath(), d.roundRect(a, c, l, l, e), d.fill();
					} else d.fillRect(a, c, l, l);
				}
			}
		};
		if (t && f(t, !0), f(e, !1), this.labelKey) {
			let e = this.props, t = e ? Po(e, this.labelKey) : void 0;
			t != null && this.setAttribute("aria-label", String(t));
		}
	}
	cellAt(e, t) {
		let n = this.readGrid(), r = n.length, i = r ? n[0].length : 0;
		if (!i || !r || !this.canvas) return null;
		let a = this.canvas.getBoundingClientRect();
		if (!a.width || !a.height) return null;
		let o = Math.floor((e - a.left) / a.width * i), s = Math.floor((t - a.top) / a.height * r);
		return o < 0 || s < 0 || o >= i || s >= r ? null : {
			row: s,
			col: o
		};
	}
	send(e, t) {
		let n = this.readGrid(), r = n[0]?.length ?? 0, i = Number(n[e.row]?.[e.col]) || 0, a = {
			row: e.row,
			col: e.col,
			value: i,
			index: e.row * r + e.col,
			stroke: this.strokeCount,
			first: t
		}, o = Io(this.paintValue);
		o !== void 0 && (a.paint = o);
		let s = {
			type: "matrix:cell",
			payload: a
		};
		this.target && F(this.target, s), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: s,
			bubbles: !0,
			composed: !0
		}));
	}
	paintTo(e) {
		let t = this.stroke;
		if (!t) return;
		let n = this.readGrid()[0]?.length ?? 0, r = t.last ? Fo(t.last, e) : [e];
		for (let e of r) {
			let r = e.row * n + e.col;
			t.seen.has(r) || (t.seen.add(r), this.send(e, t.seen.size === 1));
		}
		t.last = e;
	}
	disconnectedCallback() {
		this.stroke = null, super.disconnectedCallback();
	}
	render() {
		return c`<canvas
      @click=${this.onClick}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onUp}
    ></canvas>`;
	}
};
D([f({ type: String })], H.prototype, "key", void 0), D([f({ type: Number })], H.prototype, "cols", void 0), D([f({ type: Object })], H.prototype, "palette", void 0), D([f({ type: String })], H.prototype, "cell", void 0), D([f({ type: Number })], H.prototype, "gap", void 0), D([f({ type: Number })], H.prototype, "radius", void 0), D([f({
	type: String,
	attribute: "ghost-key"
})], H.prototype, "ghostKey", void 0), D([f({
	type: String,
	attribute: "label-key"
})], H.prototype, "labelKey", void 0), D([f({ type: String })], H.prototype, "target", void 0), D([f({
	type: String,
	reflect: !0
})], H.prototype, "emit", void 0), D([f({
	type: Boolean,
	reflect: !0
})], H.prototype, "paint", void 0), D([f({
	type: String,
	attribute: "paint-value"
})], H.prototype, "paintValue", void 0), D([f({
	type: Boolean,
	attribute: "dispatch-event"
})], H.prototype, "dispatchEventFlag", void 0), D([p("canvas")], H.prototype, "canvas", void 0), H = D([d(No)], H);
// src/addons/interactive/notify.ts
var Lo = "sonic-notify", Ro = [
	"success",
	"error",
	"warning",
	"info"
];
function zo(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function Bo(e, t = {}) {
	if (e == null || e === !1 || e === "") return [];
	if (Array.isArray(e)) return e.flatMap((e) => Bo(e, t));
	if (typeof e == "string" || typeof e == "number") return [{
		...t,
		text: String(e).slice(0, 500)
	}];
	if (typeof e != "object") return [];
	let n = e, r = n.text ?? n.message ?? n.content ?? n.error;
	if (typeof r != "string" || !r.trim()) return [];
	let i = typeof n.status == "string" && Ro.includes(n.status) ? n.status : t.status;
	return [{
		text: r.slice(0, 500),
		label: typeof n.label == "string" ? n.label.slice(0, 120) : t.label,
		status: i,
		preserve: typeof n.preserve == "boolean" ? n.preserve : t.preserve
	}];
}
var Vo = class extends o {
	constructor(...e) {
		super(...e), this.watch = "", this.status = "", this.label = "", this.preserve = !1, this.initial = !1, this.off = null, this.last = null, this.primed = !1;
	}
	static {
		this.styles = s`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.bind();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.off?.(), this.off = null;
	}
	updated(e) {
		e.has("watch") && e.get("watch") !== void 0 && this.bind();
	}
	bind() {
		this.off?.(), this.off = null, this.last = null, this.primed = this.initial;
		let e = this.watch.trim();
		e && (this.off = O(e, (e) => this.onValue(e)), queueMicrotask(() => {
			this.primed = !0;
		}));
	}
	onValue(e) {
		let t;
		try {
			t = JSON.stringify(e) ?? "";
		} catch {
			return;
		}
		let n = Bo(e).length === 0;
		if (t === this.last || (this.last = n ? null : t, !this.primed || n)) return;
		let r = {
			status: Ro.includes(this.status) ? this.status : void 0,
			label: this.label || void 0,
			preserve: this.preserve || void 0
		};
		for (let t of Bo(e, r)) te.add({
			text: zo(t.text),
			...t.label ? { label: zo(t.label) } : {},
			...t.status ? { status: t.status } : {},
			...t.preserve ? { preserve: !0 } : {}
		});
	}
};
D([f({ type: String })], Vo.prototype, "watch", void 0), D([f({ type: String })], Vo.prototype, "status", void 0), D([f({ type: String })], Vo.prototype, "label", void 0), D([f({ type: Boolean })], Vo.prototype, "preserve", void 0), D([f({ type: Boolean })], Vo.prototype, "initial", void 0), Vo = D([d(Lo)], Vo);
// src/addons/interactive/css-vars.ts
var Ho = "sonic-css-vars", Uo = /^--sc-[a-z0-9-]{1,40}$/, Wo = "var\\(--sc-[a-z0-9-]{1,40}\\)", Go = "#[0-9a-f]{3,8}", Ko = RegExp(`^(${Go}|rgba?\\(\\s*[0-9.,%\\s/]{3,40}\\)|hsla?\\(\\s*[0-9a-z.,%\\s/]{3,40}\\)|[a-z]{3,24}|${Wo}|color-mix\\(in srgb,\\s*(${Wo}|${Go})\\s+[0-9]{1,3}%,\\s*(${Wo}|${Go}|transparent)\\s*\\))$`, "i"), qo = /^--sc-([a-z]{1,12}-)?rounded(-[a-z0-9]{1,8})?$/, Jo = RegExp(`^(0|[0-9]{1,3}(\\.[0-9]{1,3})?(px|rem|em|%)|${Wo})$`);
function Yo(e, t) {
	return e === "color-scheme" ? t === "light" || t === "dark" || t === "light dark" : Uo.test(e) ? typeof t == "number" ? Number.isFinite(t) : typeof t != "string" || t.length > 120 ? !1 : qo.test(e) ? Jo.test(t.trim()) : Ko.test(t.trim()) : !1;
}
var Xo = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.global = !1, this.off = null, this.applied = /* @__PURE__ */ new Set();
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.bind();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.off?.(), this.off = null, this.clear();
	}
	updated(e) {
		e.has("source") && e.get("source") !== void 0 && this.bind();
	}
	bind() {
		this.off?.(), this.off = null;
		let e = this.source.trim();
		if (!e) this.clear();
		else {
			this.off = O(e, (e) => this.apply(e));
			try {
				this.apply(he(_(e).get?.()));
			} catch {}
		}
	}
	targets() {
		let e = this.global ? this.closest("sonic-theme") ?? document.querySelector("sonic-theme") : null;
		return e instanceof HTMLElement ? [this, e] : [this];
	}
	clear() {
		for (let e of this.targets()) for (let t of this.applied) e.style.removeProperty(t);
		this.applied.clear();
	}
	apply(e) {
		let t = /* @__PURE__ */ new Set(), n = this.targets();
		if (e && typeof e == "object" && !Array.isArray(e)) {
			for (let [r, i] of Object.entries(e)) if (Yo(r, i)) {
				for (let e of n) e.style.setProperty(r, typeof i == "string" ? i.trim() : String(i));
				t.add(r);
			}
		}
		for (let e of this.applied) if (!t.has(e)) for (let t of n) t.style.removeProperty(e);
		this.applied = t;
	}
	render() {
		return c`<slot></slot>`;
	}
};
D([f({ type: String })], Xo.prototype, "source", void 0), D([f({ type: Boolean })], Xo.prototype, "global", void 0), Xo = D([d(Ho)], Xo);
// src/addons/interactive/slider.ts
var Zo = class extends o {
	constructor(...e) {
		super(...e), this.formDataProvider = "", this.name = "", this.label = "", this.unit = "", this.min = 0, this.max = 100, this.step = 1, this.decimals = -1, this.disabled = !1, this.noGrouping = !1, this.value = NaN, this.displayFactor = 1, this.displayOffset = 0, this.current = null, this.stop = null, this.path = "";
	}
	static {
		this.styles = s`
    :host { display: block; min-width: 0; }
    .head { display: flex; align-items: baseline; gap: 8px; margin-bottom: 2px; }
    .lab { flex: 1; min-width: 0; font-size: var(--sonic-slider-label-size, 12.5px); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .val { font: 600 12px/1 var(--sonic-slider-value-font, ui-monospace, monospace); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .unit { opacity: 0.6; font-size: 10px; white-space: pre; }
    input { width: 100%; margin: 0; height: 28px; accent-color: var(--sc-primary, currentColor); cursor: pointer; touch-action: pan-y; }
    input:disabled { cursor: default; opacity: 0.5; }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.bind();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stop?.(), this.stop = null;
	}
	updated(e) {
		(e.has("formDataProvider") || e.has("name")) && this.bind();
	}
	providerId() {
		return this.formDataProvider?.trim() || ne.getAncestorAttributeValue(this, "formDataProvider") || ne.getAncestorAttributeValue(this, "dataProvider") || "";
	}
	bind() {
		let e = this.providerId(), t = this.name?.trim(), n = e && t ? `${e}.${t}` : "";
		n === this.path && this.stop || (this.stop?.(), this.stop = null, this.path = n, n && (this.stop = O(n, (e) => {
			let t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : NaN;
			this.current = Number.isFinite(t) ? t : null;
		})));
	}
	clamp(e) {
		let t = Math.min(this.min, this.max), n = Math.max(this.min, this.max);
		return Math.min(n, Math.max(t, e));
	}
	onInput(e) {
		let t = Number(e.target.value);
		if (!Number.isFinite(t) || !this.path) return;
		let n = this.clamp(t);
		this.current = n, _(this.path).set(n), this.dispatchEvent(new CustomEvent("sonic-slider", {
			detail: { value: n },
			bubbles: !0,
			composed: !0
		}));
	}
	factor() {
		return Number.isFinite(this.displayFactor) && this.displayFactor !== 0 ? this.displayFactor : 1;
	}
	offset() {
		return Number.isFinite(this.displayOffset) ? this.displayOffset : 0;
	}
	digits() {
		if (this.decimals >= 0) return Math.min(6, this.decimals);
		let e = String(Number(Math.abs(this.step * this.factor()).toPrecision(12))), t = e.indexOf(".");
		return t < 0 ? 0 : Math.min(6, e.length - t - 1);
	}
	gap() {
		return /^[°′″']/.test(this.unit) ? "" : " ";
	}
	render() {
		let e = this.current ?? (Number.isFinite(this.value) ? this.value : null), t = e === null ? this.clamp(this.min) : this.clamp(e), n = this.digits(), r = Number((t * this.factor() + this.offset()).toFixed(n)) + 0, i = e === null ? "–" : r.toLocaleString("fr-FR", {
			minimumFractionDigits: n,
			maximumFractionDigits: n,
			useGrouping: !this.noGrouping
		}), a = this.unit ? this.gap() + this.unit : "";
		return c`
      <div class="head" part="head">
        ${this.label ? c`<span class="lab" part="label">${this.label}</span>` : l}
        <span class="val" part="value">${i}${this.unit ? c`<span class="unit">${a}</span>` : l}</span>
      </div>
      <input part="input" type="range" .min=${String(this.min)} .max=${String(this.max)} .step=${String(this.step)} .value=${String(t)}
        ?disabled=${this.disabled} aria-label=${this.label || this.name} aria-valuetext=${i + a} @input=${(e) => this.onInput(e)} />
    `;
	}
};
D([f({ type: String })], Zo.prototype, "formDataProvider", void 0), D([f({ type: String })], Zo.prototype, "name", void 0), D([f({ type: String })], Zo.prototype, "label", void 0), D([f({ type: String })], Zo.prototype, "unit", void 0), D([f({ type: Number })], Zo.prototype, "min", void 0), D([f({ type: Number })], Zo.prototype, "max", void 0), D([f({ type: Number })], Zo.prototype, "step", void 0), D([f({ type: Number })], Zo.prototype, "decimals", void 0), D([f({
	type: Boolean,
	reflect: !0
})], Zo.prototype, "disabled", void 0), D([f({
	type: Boolean,
	attribute: "no-grouping"
})], Zo.prototype, "noGrouping", void 0), D([f({ type: Number })], Zo.prototype, "value", void 0), D([f({
	type: Number,
	attribute: "display-factor"
})], Zo.prototype, "displayFactor", void 0), D([f({
	type: Number,
	attribute: "display-offset"
})], Zo.prototype, "displayOffset", void 0), D([m()], Zo.prototype, "current", void 0), Zo = D([d("sonic-slider")], Zo);
// src/addons/interactive/drag-core.ts
function Qo(e, t, n) {
	return e * e + t * t > n * n;
}
function $o(e, t, n, r) {
	let i = null, a = Infinity;
	for (let o of e) {
		if ((o.group || "") !== (r || "")) continue;
		let e = o.rect;
		if (t < e.left || t > e.right || n < e.top || n > e.bottom) continue;
		let s = (e.right - e.left) * (e.bottom - e.top);
		s < a && (i = o, a = s);
	}
	return i;
}
function es(e, t) {
	return e ? t && e.id === t ? "origin" : e.disabled ? "blocked" : "valid" : "none";
}
function ts(e, t, n) {
	return e === "valid" ? t ? `→ ${t}` : "→ Déposer ici" : e === "blocked" ? n.blocked : e === "origin" ? n.origin : n.hint;
}
// src/addons/interactive/drag.ts
var ns = /* @__PURE__ */ new Set(), rs = class extends o {
	constructor(...e) {
		super(...e), this.dropId = "", this.group = "", this.label = "", this.disabled = !1, this.disabledLabel = "", this.saved = null;
	}
	static {
		this.styles = s`
    :host {
      display: block;
      position: relative;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), ns.add(this);
	}
	disconnectedCallback() {
		ns.delete(this), this.look("idle"), super.disconnectedCallback();
	}
	info() {
		let e = this.getBoundingClientRect();
		return {
			id: this.dropId,
			group: this.group,
			disabled: this.disabled,
			rect: {
				left: e.left,
				top: e.top,
				right: e.right,
				bottom: e.bottom
			}
		};
	}
	look(e) {
		if (e === "idle") {
			this.saved !== null && this.setAttribute("style", this.saved), this.saved === "" && this.removeAttribute("style"), this.saved = null;
			return;
		}
		this.saved === null && (this.saved = this.getAttribute("style") ?? "");
		let t = this.saved ? `${this.saved};` : "", n = (e, t, n) => `outline:${e}px ${t} ${n};outline-offset:-${e + 1}px;`, r = (e, t) => `background:color-mix(in srgb, ${e} ${t}%, transparent);`, i = "var(--sc-primary, #2563eb)", a = "var(--sc-danger, #dc2626)", o = "";
		e === "available" ? o = n(1, "dashed", `color-mix(in srgb, ${i} 45%, transparent)`) : e === "valid" ? o = n(2, "solid", i) + r(i, 12) : e === "blocked" ? o = n(2, "solid", a) + r(a, 8) + "cursor:not-allowed;" : e === "origin" && (o = n(1, "dashed", "color-mix(in srgb, var(--sc-base-content, #000) 35%, transparent)")), this.setAttribute("style", t + "transition:background .12s,outline-color .12s;" + o);
	}
	render() {
		return c`<slot></slot>`;
	}
};
D([f({
	type: String,
	attribute: "drop-id"
})], rs.prototype, "dropId", void 0), D([f({ type: String })], rs.prototype, "group", void 0), D([f({ type: String })], rs.prototype, "label", void 0), D([f({ type: Boolean })], rs.prototype, "disabled", void 0), D([f({
	type: String,
	attribute: "disabled-label"
})], rs.prototype, "disabledLabel", void 0), rs = D([d("sonic-drop")], rs);
function is(e) {
	let t = e;
	for (; t;) {
		if (t instanceof HTMLElement && t.tagName === "SONIC-THEME") return t;
		t = t.parentElement ?? null ?? t.getRootNode().host ?? null;
	}
	return document.body;
}
function as(e) {
	let t = e.parentElement;
	for (; t;) {
		let e = getComputedStyle(t);
		if (/(auto|scroll)/.test(e.overflowX) && t.scrollWidth > t.clientWidth || /(auto|scroll)/.test(e.overflowY) && t.scrollHeight > t.clientHeight) return t;
		t = t.parentElement;
	}
	return null;
}
var os = 48, ss = class extends o {
	constructor(...e) {
		super(...e), this.dragId = "", this.group = "", this.label = "", this.origin = "", this.disabled = !1, this.target = "", this.type = "drop", this.holdDelay = 250, this.hint = "Glisse sur un créneau libre", this.originLabel = "Position d'origine", this.blockedLabel = "Impossible ici", this.pointerId = null, this.startX = 0, this.startY = 0, this.x = 0, this.y = 0, this.touch = !1, this.active = !1, this.holdTimer = null, this.raf = 0, this.ghost = null, this.badge = null, this.grabDX = 0, this.grabDY = 0, this.sourceStyle = null, this.zone = null, this.state = "none", this.scroller = null, this.reduced = !1, this.onNativeDrag = (e) => e.preventDefault(), this.onDown = (e) => {
			this.disabled || this.pointerId !== null || (e.pointerType !== "mouse" || e.button === 0) && (this.pointerId = e.pointerId, this.touch = e.pointerType === "touch", this.startX = this.x = e.clientX, this.startY = this.y = e.clientY, window.addEventListener("pointermove", this.onMove, !0), window.addEventListener("pointerup", this.onUp, !0), window.addEventListener("pointercancel", this.onCancel, !0), window.addEventListener("keydown", this.onKey, !0), window.addEventListener("touchmove", this.onTouchMove, {
				capture: !0,
				passive: !1
			}), this.touch && (this.holdTimer = window.setTimeout(() => this.activate(), Math.max(0, this.holdDelay))));
		}, this.onTouchMove = (e) => {
			this.active && e.cancelable && e.preventDefault();
		}, this.onMove = (e) => {
			if (e.pointerId !== this.pointerId) return;
			this.x = e.clientX, this.y = e.clientY;
			let t = this.x - this.startX, n = this.y - this.startY;
			this.active ? (e.preventDefault(), this.follow()) : this.touch ? Qo(t, n, 8) && this.reset() : Qo(t, n, 5) && this.activate();
		}, this.onUp = (e) => {
			e.pointerId === this.pointerId && this.finish(this.active && this.state === "valid");
		}, this.onCancel = (e) => {
			e.pointerId === this.pointerId && (this.active ? this.finish(!1) : this.reset());
		}, this.onKey = (e) => {
			e.key === "Escape" && this.active && (e.preventDefault(), this.finish(!1));
		}, this.tick = () => {
			if (!this.active) return;
			let e = this.y < os ? -12 : this.y > innerHeight - os ? 12 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller, n = e !== 0;
			if (t) {
				let e = t.getBoundingClientRect(), r = this.x < e.left + os ? -14 : this.x > e.right - os ? 14 : 0, i = this.y < e.top + os ? -12 : this.y > e.bottom - os ? 12 : 0;
				(r || i) && (t.scrollBy(r, i), n = !0);
			}
			n && this.follow(), this.raf = requestAnimationFrame(this.tick);
		};
	}
	static {
		this.styles = s`
    :host {
      display: block;
      -webkit-user-select: none;
      user-select: none;
      -webkit-touch-callout: none;
    }
    :host([disabled]) {
      -webkit-user-select: auto;
      user-select: auto;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.addEventListener("pointerdown", this.onDown), this.addEventListener("dragstart", this.onNativeDrag);
	}
	disconnectedCallback() {
		this.removeEventListener("pointerdown", this.onDown), this.removeEventListener("dragstart", this.onNativeDrag), this.finish(!1), super.disconnectedCallback();
	}
	activate() {
		if (this.active || this.pointerId === null) return;
		this.holdTimer = null, this.active = !0, this.reduced = matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
		let e = this.getBoundingClientRect();
		this.grabDX = this.startX - e.left, this.grabDY = this.startY - e.top, this.scroller = as(this), this.sourceStyle = this.getAttribute("style"), this.setAttribute("style", `${this.sourceStyle ? this.sourceStyle + ";" : ""}opacity:.38;outline:1.5px dashed color-mix(in srgb, var(--sc-base-content, #000) 40%, transparent);outline-offset:-2px;`), this.buildGhost(e);
		for (let e of ns) e.group === this.group && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available");
		document.documentElement.style.cursor = "grabbing", navigator.vibrate && this.touch && navigator.vibrate(12), this.follow(), this.raf = requestAnimationFrame(this.tick);
	}
	buildGhost(e) {
		let t = getComputedStyle(this), n = (e, n) => t.getPropertyValue(e).trim() || n, r = document.createElement("div");
		r.setAttribute("aria-hidden", "true"), r.style.cssText = [
			"position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;box-sizing:border-box",
			`width:${Math.max(120, e.width)}px;min-height:${e.height}px`,
			`padding:8px 10px;border-radius:${n("--sc-rounded", "6px")}`,
			`background:${n("--sc-base", "#fff")};color:${n("--sc-base-content", "#111")}`,
			`font-family:${t.fontFamily};font-size:13px;font-weight:600;line-height:1.3`,
			"box-shadow:0 12px 32px -8px rgb(0 0 0 / .35),0 0 0 1px rgb(0 0 0 / .08)",
			this.reduced ? "" : "transform-origin:top left;transition:opacity .15s"
		].join(";");
		let i = document.createElement("div");
		i.textContent = this.label || this.textContent?.trim().slice(0, 60) || "", i.style.cssText = "white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
		let a = document.createElement("div");
		a.style.cssText = "margin-top:6px;font-size:12px;font-weight:500;display:inline-block;padding:2px 6px;border-radius:4px", r.append(i, a), is(this).appendChild(r), this.ghost = r, this.badge = a;
	}
	follow() {
		if (!this.ghost || !this.badge) return;
		let e = this.reduced ? "" : " rotate(1.5deg) scale(1.02)";
		this.ghost.style.transform = `translate(${this.x - this.grabDX}px, ${this.y - this.grabDY}px)${e}`;
		let t = [...ns].filter((e) => e.group === this.group && e.isConnected), n = $o(t.map((e) => e.info()), this.x, this.y, this.group), r = n ? t.find((e) => e.dropId === n.id) ?? null : null, i = es(n, this.origin);
		if (r !== this.zone || i !== this.state) {
			let e = this.zone;
			e && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available"), r && r.look(i === "valid" ? "valid" : i === "blocked" ? "blocked" : "origin"), this.zone = r, this.state = i;
			let t = (r?.disabledLabel || "").trim() || this.blockedLabel;
			this.badge.textContent = ts(i, r?.label ?? "", {
				hint: this.hint,
				origin: this.originLabel,
				blocked: t
			});
			let n = i === "valid" ? "var(--sc-primary, #2563eb)" : i === "blocked" ? "var(--sc-danger, #dc2626)" : "";
			this.badge.style.background = n ? `color-mix(in srgb, ${n} 14%, transparent)` : "color-mix(in srgb, currentColor 8%, transparent)", this.badge.style.color = n || "inherit";
		}
	}
	finish(e) {
		let t = this.active, n = this.zone, r = this.ghost;
		if (e && n) {
			let e = {
				from: this.dragId,
				to: n.dropId
			};
			this.target && this.type && F(this.target, {
				type: this.type,
				payload: e
			}), this.dispatchEvent(new CustomEvent("sonic-drop", {
				detail: e,
				bubbles: !0,
				composed: !0
			}));
		}
		if (r) {
			let t = e && n ? n.getBoundingClientRect() : this.getBoundingClientRect();
			this.reduced ? r.remove() : (r.style.transition = "transform .16s ease-out, opacity .16s ease-out", r.style.transform = `translate(${t.left}px, ${t.top}px)`, r.style.opacity = "0", window.setTimeout(() => r.remove(), 180));
		}
		for (let e of ns) e.look("idle");
		if (this.sourceStyle === null ? t && this.removeAttribute("style") : this.setAttribute("style", this.sourceStyle), t) {
			document.documentElement.style.cursor = "";
			let e = (e) => {
				e.stopPropagation(), e.preventDefault();
			};
			window.addEventListener("click", e, {
				capture: !0,
				once: !0
			}), window.setTimeout(() => window.removeEventListener("click", e, !0), 400);
		}
		this.reset();
	}
	reset() {
		this.holdTimer !== null && clearTimeout(this.holdTimer), this.raf && cancelAnimationFrame(this.raf), this.holdTimer = null, this.raf = 0, this.pointerId = null, this.active = !1, this.ghost = null, this.badge = null, this.zone = null, this.state = "none", this.sourceStyle = null, this.scroller = null, window.removeEventListener("pointermove", this.onMove, !0), window.removeEventListener("pointerup", this.onUp, !0), window.removeEventListener("pointercancel", this.onCancel, !0), window.removeEventListener("keydown", this.onKey, !0), window.removeEventListener("touchmove", this.onTouchMove, !0);
	}
	render() {
		return c`<slot></slot>`;
	}
};
D([f({
	type: String,
	attribute: "drag-id"
})], ss.prototype, "dragId", void 0), D([f({ type: String })], ss.prototype, "group", void 0), D([f({ type: String })], ss.prototype, "label", void 0), D([f({ type: String })], ss.prototype, "origin", void 0), D([f({
	type: Boolean,
	reflect: !0
})], ss.prototype, "disabled", void 0), D([f({ type: String })], ss.prototype, "target", void 0), D([f({ type: String })], ss.prototype, "type", void 0), D([f({
	type: Number,
	attribute: "hold-delay"
})], ss.prototype, "holdDelay", void 0), D([f({ type: String })], ss.prototype, "hint", void 0), D([f({
	type: String,
	attribute: "origin-label"
})], ss.prototype, "originLabel", void 0), D([f({
	type: String,
	attribute: "blocked-label"
})], ss.prototype, "blockedLabel", void 0), ss = D([d("sonic-drag")], ss);
var cs = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl|oklch)a?\([\d\s.,%/deg+-]{3,60}\)|var\(--[\w-]{1,60}\))$/i;
function ls(e) {
	return typeof e == "string" && cs.test(e.trim()) ? e.trim() : "";
}
var us = (e) => typeof e == "string" ? e.trim() : typeof e == "number" && Number.isFinite(e) ? String(e) : "";
function ds(e) {
	let t = Array.isArray(e) ? e : e && typeof e == "object" ? [e] : [], n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (r.length >= 400) break;
		let t = e && typeof e == "object" ? e : {}, i = us(t.from), a = us(t.to), o = JSON.stringify([i, a]);
		if (!i || !a || n.has(o)) continue;
		n.add(o);
		let s = ls(t.color);
		r.push(s ? {
			from: i,
			to: a,
			color: s
		} : {
			from: i,
			to: a
		});
	}
	return r;
}
function U(e) {
	let t = e.indexOf(".");
	return t < 0 ? e : e.slice(0, t);
}
function fs(e, t, n) {
	if (t === n) return !0;
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = U(t.from);
		r.set(e, [...r.get(e) ?? [], U(t.to)]);
	}
	let i = /* @__PURE__ */ new Set([n]), a = [n];
	for (; a.length;) for (let e of r.get(a.pop()) ?? []) {
		if (e === t) return !0;
		i.has(e) || (i.add(e), a.push(e));
	}
	return !1;
}
function ps(e) {
	let t = U(e), n = Number(t), r = Number.isFinite(n) && t !== "" ? n : 0;
	if (!Number.isFinite(n)) for (let e of t) r = (r * 31 + e.charCodeAt(0)) % 9973;
	return `hsl(${Math.round(((r * 137.508 + 15) % 360 + 360) % 360)} 85% 62%)`;
}
var ms = {
	left: {
		x: -1,
		y: 0
	},
	right: {
		x: 1,
		y: 0
	},
	up: {
		x: 0,
		y: -1
	},
	down: {
		x: 0,
		y: 1
	}
}, hs = (e) => Math.round(e * 10) / 10;
function gs(e, t, n = "", r = "") {
	let i = Math.hypot(t.x - e.x, t.y - e.y), a = (n, r) => {
		if (r) {
			let e = Math.min(140, 16 + i * .4);
			return {
				x: n.x + ms[r].x * e,
				y: n.y + ms[r].y * e
			};
		}
		let a = n === e ? t : e;
		return {
			x: n.x + (a.x - n.x) * .25,
			y: Math.max(e.y, t.y) + Math.min(90, 10 + i * .22)
		};
	}, o = a(e, n), s = a(t, r);
	return `M${hs(e.x)} ${hs(e.y)}C${hs(o.x)} ${hs(o.y)} ${hs(s.x)} ${hs(s.y)} ${hs(t.x)} ${hs(t.y)}`;
}
function _s(e, t, n, r = 34) {
	let i = null, a = r;
	for (let r of e) {
		let e = Math.hypot(r.x - t, r.y - n);
		e <= a && (i = r, a = e);
	}
	return i;
}
// src/addons/interactive/cables.ts
var vs = /* @__PURE__ */ new Set(), ys = /* @__PURE__ */ new Set();
function bs(e) {
	for (let t of ys) if (t.group === e.group) return t;
}
function xs(e, t) {
	if (typeof document.elementFromPoint != "function") return !0;
	let n = document.elementFromPoint(t.x, t.y);
	for (; n && n !== e && n.shadowRoot;) {
		let e = n.shadowRoot.elementFromPoint?.(t.x, t.y) ?? null;
		if (!e || e === n) break;
		n = e;
	}
	let r = n;
	for (; r;) {
		if (r === e) return !0;
		r = r.parentNode ?? r.host ?? null;
	}
	return !1;
}
var Ss = class extends o {
	constructor(...e) {
		super(...e), this.jackId = "", this.kind = "in", this.group = "", this.label = "", this.color = "", this.side = "", this.multiple = !1, this.signal = "", this.disabled = !1, this.disabledLabel = "", this.look = "", this.tint = "";
	}
	static {
		this.styles = s`
    :host { display: inline-block; vertical-align: middle; }
    :host([absent]) { visibility: hidden; }
    button {
      all: unset; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
      min-width: var(--sonic-jack-width, 32px); min-height: var(--sonic-jack-height, 44px);
      cursor: grab; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
      font-size: 10px; line-height: 1; transition: opacity 0.15s;
    }
    i {
      box-sizing: border-box; display: block; width: 18px; height: 18px; border-radius: 50%;
      border: 3px solid var(--c); background: var(--sc-base, #fff);
      transition: transform 0.15s, box-shadow 0.15s;
    }
    :host([kind="in"]) i { border-color: color-mix(in srgb, var(--sc-base-content, #111) 45%, transparent); }
    :host([kind="in"][plugged]) i { border-color: var(--c); }
    :host([plugged]) i { background: var(--c); }
    button:focus-visible i { outline: 2px solid var(--sc-primary, #2563eb); outline-offset: 3px; }
    button:hover i { transform: scale(1.15); }
    [data-look="ready"] i { box-shadow: 0 0 0 4px color-mix(in srgb, var(--sc-primary, #2563eb) 35%, transparent); }
    [data-look="aim"] i { transform: scale(1.35); box-shadow: 0 0 0 5px var(--sc-primary, #2563eb); }
    [data-look="held"] i { transform: scale(1.2); box-shadow: 0 0 0 4px color-mix(in srgb, var(--c) 45%, transparent); }
    [data-look="refused"], [data-look="dim"] { opacity: 0.3; }
    @media (prefers-reduced-motion: reduce) { button, i { transition: none; } }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), vs.add(this), bs(this)?.refresh();
	}
	disconnectedCallback() {
		vs.delete(this), bs(this)?.lost(this), super.disconnectedCallback();
	}
	updated(e) {
		this.toggleAttribute("absent", !this.jackId), [
			"jackId",
			"group",
			"kind",
			"side",
			"color"
		].some((t) => e.has(t)) && bs(this)?.refresh();
	}
	center() {
		let e = (this.renderRoot.querySelector("i") ?? this).getBoundingClientRect();
		return {
			x: e.left + e.width / 2,
			y: e.top + e.height / 2
		};
	}
	mark(e, t) {
		this.toggleAttribute("plugged", e), this.tint = t;
	}
	onKey(e) {
		(e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), bs(this)?.unplugAll(this));
	}
	render() {
		let e = ls(this.tint) || ls(this.color) || ps(this.jackId);
		return c`<button
      type="button"
      style="--c:${e}"
      data-look=${this.look || l}
      aria-label=${`${this.kind === "out" ? "Sortie" : "Entrée"} ${this.label || this.jackId}`}
      aria-pressed=${this.look === "held" ? "true" : "false"}
      ?disabled=${!this.jackId}
      @pointerdown=${(e) => bs(this)?.press(this, e)}
      @click=${() => bs(this)?.tap(this)}
      @keydown=${(e) => this.onKey(e)}
    ><i part="socket"></i><slot></slot></button>`;
	}
};
D([f({
	type: String,
	attribute: "jack-id"
})], Ss.prototype, "jackId", void 0), D([f({
	type: String,
	reflect: !0
})], Ss.prototype, "kind", void 0), D([f({ type: String })], Ss.prototype, "group", void 0), D([f({ type: String })], Ss.prototype, "label", void 0), D([f({ type: String })], Ss.prototype, "color", void 0), D([f({ type: String })], Ss.prototype, "side", void 0), D([f({ type: Boolean })], Ss.prototype, "multiple", void 0), D([f({ type: String })], Ss.prototype, "signal", void 0), D([f({ type: Boolean })], Ss.prototype, "disabled", void 0), D([f({
	type: String,
	attribute: "disabled-label"
})], Ss.prototype, "disabledLabel", void 0), D([m()], Ss.prototype, "look", void 0), D([m()], Ss.prototype, "tint", void 0), Ss = D([d("sonic-jack")], Ss);
var Cs = 48, ws = class extends o {
	constructor(...e) {
		super(...e), this.group = "", this.links = "", this.target = "", this.acyclic = !1, this.flow = !1, this.loopLabel = "Ça ferait une boucle", this.signalLabel = "Prises incompatibles", this.blockedLabel = "Impossible ici", this.wires = [], this.loose = null, this.notice = null, this.noticeTimer = 0, this.list = [], this.stop = null, this.resize = null, this.raf = 0, this.held = null, this.pressed = null, this.dragging = !1, this.x = 0, this.y = 0, this.aim = null, this.scroller = null, this.scrollRaf = 0, this.refresh = () => {
			!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
				this.raf = 0, this.draw();
			}));
		}, this.onMove = (e) => {
			let t = this.pressed;
			if (t && e.pointerId === t.id) {
				if (this.x = e.clientX, this.y = e.clientY, !this.dragging) {
					if (!Qo(this.x - t.x, this.y - t.y, 5)) return;
					this.held = null, this.dragging = !0, this.hold(t.jack), this.scroller = as(this), document.documentElement.style.cursor = "grabbing", this.scrollRaf = requestAnimationFrame(this.autoScroll);
				}
				e.preventDefault(), this.seek();
			}
		}, this.autoScroll = () => {
			if (!this.dragging) return;
			let e = this.y < Cs ? -10 : this.y > innerHeight - Cs ? 10 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller;
			if (t) {
				let e = t.getBoundingClientRect();
				t.scrollBy(this.x < e.left + Cs ? -10 : this.x > e.right - Cs ? 10 : 0, this.y < e.top + Cs ? -10 : this.y > e.bottom - Cs ? 10 : 0);
			}
			(e || t) && this.seek(), this.scrollRaf = requestAnimationFrame(this.autoScroll);
		}, this.onUp = (e) => {
			if (e.pointerId !== this.pressed?.id) return;
			if (!this.dragging) {
				this.unlisten();
				return;
			}
			let t = this.held;
			this.aim ? this.connect(this.aim) : t?.moved && this.send("unplug", {
				from: t.fixed.jackId,
				to: t.moved
			});
			let n = (e) => {
				e.stopPropagation(), e.preventDefault();
			};
			window.addEventListener("click", n, {
				capture: !0,
				once: !0
			}), window.setTimeout(() => window.removeEventListener("click", n, !0), 60), this.release();
		}, this.onCancel = (e) => {
			e.pointerId === this.pressed?.id && this.release();
		}, this.onKey = (e) => {
			e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), this.release());
		};
	}
	static {
		this.styles = s`
    :host { display: block; position: relative; }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; z-index: 3; }
    path { fill: none; stroke-linecap: round; }
    .under { stroke: rgb(0 0 0 / 0.45); stroke-width: calc(var(--sonic-cable-width, 4px) + 3px); }
    .wire { stroke-width: var(--sonic-cable-width, 4px); }
    .flow { stroke: rgb(255 255 255 / 0.75); stroke-width: calc(var(--sonic-cable-width, 4px) / 2.5); stroke-dasharray: 2 16; animation: flow 0.9s linear infinite; }
    .cable { opacity: var(--sonic-cable-opacity, 0.9); }
    .refused .wire { stroke-dasharray: 5 7; }
    @keyframes flow { to { stroke-dashoffset: -18; } }
    @media (prefers-reduced-motion: reduce) { .flow { animation: none; } }
    .tip {
      position: absolute; z-index: 4; pointer-events: none; white-space: nowrap;
      padding: 5px 9px; border-radius: 6px; font-size: 12px; font-weight: 600; line-height: 1.2;
      background: var(--sc-base-content, #111); color: var(--sc-base, #fff);
    }
    .tip.refused { background: var(--sc-danger, #dc2626); color: #fff; }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), ys.add(this), this.bind(), typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(this.refresh), this.resize.observe(this)), window.addEventListener("resize", this.refresh), window.addEventListener("scroll", this.refresh, {
			capture: !0,
			passive: !0
		});
	}
	disconnectedCallback() {
		this.release(), ys.delete(this), this.stop?.(), this.stop = null, this.resize?.disconnect(), window.removeEventListener("resize", this.refresh), window.removeEventListener("scroll", this.refresh, !0), cancelAnimationFrame(this.raf), this.raf = 0, clearTimeout(this.noticeTimer), this.notice = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("links") && e.get("links") !== void 0 && this.bind(), e.has("group") && this.refresh();
	}
	bind() {
		this.stop?.(), this.stop = null;
		let e = this.links?.trim();
		e && (this.stop = O(e, (e) => {
			this.list = ds(e), this.refresh();
		}));
	}
	mine() {
		return [...vs].filter((e) => e.group === this.group && e.jackId);
	}
	colorOf(e, t) {
		return e.color || ls(t?.color) || ps(e.from);
	}
	draw() {
		let e = this.mine(), t = new Map(e.filter((e) => e.kind === "out").map((e) => [e.jackId, e])), n = new Map(e.filter((e) => e.kind !== "out").map((e) => [e.jackId, e])), r = this.getBoundingClientRect(), i = (e) => ({
			x: e.x - r.left,
			y: e.y - r.top
		}), a = /* @__PURE__ */ new Map(), o = [];
		for (let e of this.list) {
			let r = t.get(e.from), s = n.get(e.to);
			if (!r || !s) continue;
			let c = this.colorOf(e, r);
			this.held?.moved && this.dragging && e.to === this.held.moved && e.from === this.held.fixed.jackId || (a.set(r, c), a.set(s, c), o.push({
				key: `${e.from}>${e.to}`,
				d: gs(i(r.center()), i(s.center()), r.side, s.side),
				color: c
			}));
		}
		for (let t of e) t.mark(a.has(t), a.get(t) ?? "");
		JSON.stringify(o) !== JSON.stringify(this.wires) && (this.wires = o), this.drawLoose(r);
	}
	drawLoose(e) {
		let t = this.held;
		if (!t || !this.dragging) {
			this.loose = null;
			return;
		}
		let n = this.aim ? this.refusal(this.aim) : "", r = this.aim && !n ? this.aim.center() : {
			x: this.x,
			y: this.y
		}, i = t.fixed.center(), a = (t) => ({
			x: t.x - e.left,
			y: t.y - e.top
		}), o = t.seek === "in" ? t.fixed : this.aim && !n ? this.aim : null;
		this.loose = {
			d: gs(a(i), a(r), t.fixed.side, this.aim && !n ? this.aim.side : ""),
			color: o ? ls(o.color) || ps(o.jackId) : "var(--sc-primary, #2563eb)",
			tip: n || (this.aim ? this.aim.label || this.aim.jackId : ""),
			tipX: Math.min(1, Math.max(0, (this.x - e.left) / Math.max(1, e.width))) * 100,
			tipY: this.y - e.top - 30,
			refused: !!n
		};
	}
	refusal(e) {
		let t = this.held;
		if (e.disabled) return e.disabledLabel || this.blockedLabel;
		if (e.signal !== t.fixed.signal) return this.signalLabel;
		if (!this.acyclic) return "";
		let [n, r] = t.seek === "in" ? [t.fixed, e] : [e, t.fixed];
		return fs(this.list.filter((e) => (e.from !== t.fixed.jackId || e.to !== t.moved) && (r.multiple || e.to !== r.jackId)), U(n.jackId), U(r.jackId)) ? this.loopLabel : "";
	}
	hold(e) {
		let t = e.kind === "in" ? [...this.list].reverse().find((t) => t.to === e.jackId) : void 0, n = t && this.mine().find((e) => e.kind === "out" && e.jackId === t.from);
		this.held = n ? {
			fixed: n,
			seek: "in",
			moved: e.jackId
		} : {
			fixed: e,
			seek: e.kind === "out" ? "in" : "out",
			moved: ""
		}, this.looks(), window.addEventListener("keydown", this.onKey, !0);
	}
	looks() {
		let e = this.held;
		for (let t of this.mine()) t.look = e ? t === e.fixed ? "held" : t.kind === e.seek ? this.refusal(t) ? "refused" : t === this.aim ? "aim" : "ready" : "dim" : "";
	}
	send(e, t) {
		this.target && F(this.target, {
			type: e,
			payload: t
		}), this.dispatchEvent(new CustomEvent(`sonic-${e}`, {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	connect(e) {
		let t = this.held;
		if (!t || e.kind !== t.seek || this.refusal(e)) return;
		let n = t.seek === "in" ? t.fixed.jackId : e.jackId, r = t.seek === "in" ? e.jackId : t.fixed.jackId;
		this.list.some((e) => e.from === n && e.to === r) || this.send("plug", t.moved ? {
			from: n,
			to: r,
			moved: t.moved
		} : {
			from: n,
			to: r
		});
	}
	tap(e) {
		if (!e.jackId || this.dragging) return;
		let t = this.held;
		if (t && e.kind === t.seek && e.jackId !== t.moved) {
			let t = this.refusal(e);
			if (t) {
				this.say(t, e);
				return;
			}
			this.connect(e), this.release();
		} else t && (e === t.fixed || e.jackId === t.moved) ? this.release() : e.disabled || (this.release(), this.hold(e));
	}
	say(e, t) {
		let n = t.center(), r = this.getBoundingClientRect();
		this.notice = {
			text: e,
			x: Math.min(1, Math.max(0, (n.x - r.left) / Math.max(1, r.width))) * 100,
			y: n.y - r.top - 18
		}, clearTimeout(this.noticeTimer), this.noticeTimer = window.setTimeout(() => this.notice = null, 1800);
	}
	unplugAll(e) {
		this.release();
		for (let t of this.list.filter((t) => (e.kind === "out" ? t.from : t.to) === e.jackId)) this.send("unplug", {
			from: t.from,
			to: t.to
		});
	}
	press(e, t) {
		this.pressed || !e.jackId || e.disabled || t.pointerType === "mouse" && t.button !== 0 || (this.pressed = {
			jack: e,
			id: t.pointerId,
			x: t.clientX,
			y: t.clientY
		}, window.addEventListener("pointermove", this.onMove, !0), window.addEventListener("pointerup", this.onUp, !0), window.addEventListener("pointercancel", this.onCancel, !0));
	}
	seek() {
		let e = this.held;
		if (!e) return;
		let t = _s(this.mine().filter((t) => t.kind === e.seek && t !== e.fixed).map((e) => ({
			jack: e,
			...e.center()
		})).filter((e) => Math.hypot(e.x - this.x, e.y - this.y) < 60 && xs(e.jack, e)), this.x, this.y)?.jack ?? null;
		t !== this.aim && (this.aim = t, this.looks()), this.refresh();
	}
	lost(e) {
		this.held && (this.held.fixed === e || this.pressed?.jack === e) && this.release(), this.aim === e && (this.aim = null), this.refresh();
	}
	unlisten() {
		this.pressed = null, window.removeEventListener("pointermove", this.onMove, !0), window.removeEventListener("pointerup", this.onUp, !0), window.removeEventListener("pointercancel", this.onCancel, !0);
	}
	release() {
		this.unlisten(), window.removeEventListener("keydown", this.onKey, !0), cancelAnimationFrame(this.scrollRaf), this.dragging && (document.documentElement.style.cursor = ""), this.dragging = !1, this.held = null, this.aim = null, this.scroller = null, this.looks(), this.refresh();
	}
	cable(e, t, n = !1) {
		return u`<g class=${n ? "cable refused" : "cable"}>
      <path class="under" d=${e}></path><path class="wire" d=${e} style="stroke:${t}"></path>
      ${this.flow ? u`<path class="flow" d=${e}></path>` : l}
    </g>`;
	}
	render() {
		let e = this.loose, t = e?.tip ? {
			text: e.tip,
			x: e.tipX,
			y: e.tipY,
			refused: e.refused
		} : this.notice ? {
			...this.notice,
			refused: !0
		} : null;
		return c`<slot></slot>
      <svg aria-hidden="true">${this.wires.map((e) => this.cable(e.d, e.color))}${e ? this.cable(e.d, e.color, e.refused) : l}</svg>
      ${t ? c`<div class=${t.refused ? "tip refused" : "tip"} role="status" style="left:${t.x}%;top:${t.y}px;transform:translate(-${t.x}%,-100%)">${t.text}</div>` : l}`;
	}
};
D([f({ type: String })], ws.prototype, "group", void 0), D([f({ type: String })], ws.prototype, "links", void 0), D([f({ type: String })], ws.prototype, "target", void 0), D([f({ type: Boolean })], ws.prototype, "acyclic", void 0), D([f({ type: Boolean })], ws.prototype, "flow", void 0), D([f({
	type: String,
	attribute: "loop-label"
})], ws.prototype, "loopLabel", void 0), D([f({
	type: String,
	attribute: "signal-label"
})], ws.prototype, "signalLabel", void 0), D([f({
	type: String,
	attribute: "blocked-label"
})], ws.prototype, "blockedLabel", void 0), D([m()], ws.prototype, "wires", void 0), D([m()], ws.prototype, "loose", void 0), D([m()], ws.prototype, "notice", void 0), ws = D([d("sonic-cables")], ws);
// src/shared/concorde-compat.ts
var Ts = Symbol.for("creative-stack.compat.if"), Es = Symbol.for("creative-stack.compat.value"), Ds = Symbol("sonicValueFormat"), Os = Symbol.for("creative-stack.compat.props");
function ks(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function As(e, t) {
	let n = ks(e, t.key);
	return t.equals === "" ? t.not === "" ? t.gt === "" ? t.lt === "" ? !!n : Number(n) < Number(t.lt) : Number(n) > Number(t.gt) : String(n) !== t.not : String(n) === t.equals;
}
var js = [
	"dataprovider",
	"key",
	"equals",
	"not",
	"truthy",
	"gt",
	"lt"
], Ms = /* @__PURE__ */ new WeakMap();
function Ns(e) {
	return {
		key: e.getAttribute("key") ?? "",
		equals: e.getAttribute("equals") ?? "",
		not: e.getAttribute("not") ?? "",
		truthy: e.hasAttribute("truthy"),
		gt: e.getAttribute("gt") ?? "",
		lt: e.getAttribute("lt") ?? ""
	};
}
function Ps(e) {
	return e.getAttribute("dataProvider") || C.getAncestorAttributeValue(e, "dataProvider") || null;
}
function Fs(e) {
	let t = Ms.get(e);
	t || (t = {
		rule: null,
		publisher: null,
		update: () => {
			let t = Ms.get(e);
			t?.rule && t.publisher && t.last !== null && As(t.publisher.get(), t.rule) === t.last || e.requestUpdate();
		},
		observer: null,
		last: null
	}, Ms.set(e, t)), Is(t), t.last = null;
	let n = Ns(e), r = n.key !== "" || n.truthy || n.equals !== "" || n.not !== "" || n.gt !== "" || n.lt !== "" ? Ps(e) : null;
	if (r) {
		let e = to(r);
		t.rule = n, t.publisher = e, e.onAssign(t.update, !1), e.onInternalMutation(t.update);
	} else t.rule = null;
	!t.observer && typeof MutationObserver < "u" && (t.observer = new MutationObserver(() => {
		Fs(e), e.requestUpdate();
	}), t.observer.observe(e, {
		attributes: !0,
		attributeFilter: js
	}));
}
function Is(e) {
	e.publisher &&= (e.publisher.offAssign(e.update), e.publisher.offInternalMutation(e.update), null);
}
function Ls(e) {
	let t = Ms.get(e);
	t && (Is(t), t.observer?.disconnect(), t.observer = null);
}
var Rs = /* @__PURE__ */ new WeakSet();
function zs(e) {
	Rs.has(e) || (Rs.add(e), e.addController({
		hostConnected: () => Fs(e),
		hostDisconnected: () => Ls(e)
	}));
}
function Bs(e) {
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, Ts)) return;
	t[Ts] = !0;
	let n = t.render;
	t.render = function() {
		zs(this);
		let e = Ms.get(this);
		if (!e?.rule || !e.publisher) return n.call(this);
		let t = As(e.publisher.get(), e.rule);
		return e.last = t, t ? c`<slot></slot>` : l;
	};
}
function Vs(e, t) {
	let n = String(e);
	if (!t) return n;
	if (t.startsWith("intl:")) {
		let [r = "fr-FR", i, a = "EUR"] = t.slice(5).split(":"), o = Number(e);
		return Number.isFinite(o) ? i === "currency" ? new Intl.NumberFormat(r || "fr-FR", {
			style: "currency",
			currency: a
		}).format(o) : i === "percent" ? new Intl.NumberFormat(r || "fr-FR", { style: "percent" }).format(o) : new Intl.NumberFormat(r || "fr-FR").format(o) : n;
	}
	if (/^0+$/.test(t)) {
		let r = Math.floor(Number(e));
		return Number.isFinite(r) ? String(r).padStart(t.length, "0") : n;
	}
	return n;
}
function Hs(e) {
	if (typeof e != "string") return !1;
	let t = e.trim().charAt(0);
	if (t !== "{" && t !== "[") return !1;
	try {
		return JSON.parse(e), !1;
	} catch {
		return !0;
	}
}
function Us(e, t) {
	let n = e;
	for (; n;) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e && (e.get || e.set)) return {
			owner: n,
			desc: e
		};
		n = Object.getPrototypeOf(n);
	}
	return null;
}
function Ws(e) {
	let t = Us(e.prototype, "props");
	if (!t?.desc.set) return;
	let { owner: n, desc: r } = t, i = n;
	if (Object.prototype.hasOwnProperty.call(i, Os)) return;
	i[Os] = !0;
	let a = r.set;
	Object.defineProperty(n, "props", {
		...r,
		set(e) {
			Hs(e) ? e != this._props && (this._props = e, this.publisher && this.publisher.get() != e && this.publisher.set(e), this.requestUpdate()) : a.call(this, e);
		}
	});
}
function Gs(e) {
	Ws(e);
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, Es)) return;
	t[Es] = !0, Object.prototype.hasOwnProperty.call(t, "format") || Object.defineProperty(t, "format", {
		configurable: !0,
		get() {
			return this[Ds] ?? this.getAttribute("format") ?? "";
		},
		set(e) {
			let t = e == null ? void 0 : String(e);
			t !== this[Ds] && (this[Ds] = t, this.requestUpdate());
		}
	});
	let n = t.render;
	t.render = function() {
		let e = this.getAttribute("format") ?? this[Ds] ?? "", t = this.props;
		return !e || typeof t == "object" || t === void 0 ? n.call(this) : c`${Vs(t, e)}<slot name="prefix"></slot><slot></slot
      ><slot name="suffix"></slot>`;
	};
}
function Ks(e, t, n) {
	let r = t.includes(e);
	if (n === "pointerdown") return !r;
	if (n !== "click") return !1;
	let i = e.querySelector(":scope > [slot=\"content\"]"), a = i ? t.indexOf(i) : -1;
	if (a === -1) return !1;
	for (let e = 0; e <= a; e++) {
		let n = t[e];
		if (!(n instanceof Element)) continue;
		let r = n.getAttribute("data-on-select");
		if (r === "keep") return !1;
		if (r) return !0;
	}
	return !0;
}
function qs(e) {
	let t = e.prototype, n = t._handleClosePop;
	if (!n || t.__sonicNestedPop) return;
	t.__sonicNestedPop = !0;
	let r = (t) => {
		let n = e.pops;
		if (!n) return;
		let r = t.composedPath();
		for (let e of [...n]) e.open && Ks(e, r, t.type) && e.hide?.();
	};
	t._handleClosePop = r, e.pops && e.pops.size > 0 && typeof document < "u" && (document.removeEventListener("pointerdown", n), document.removeEventListener("click", n), document.addEventListener("pointerdown", r), document.addEventListener("click", r));
}
var Js = Symbol.for("creative-stack.compat.states"), Ys = Symbol("guardedStateAssign");
function Xs(e, t) {
	if (e === t) return !0;
	let n = (e) => e == null || typeof e != "object" && typeof e != "function";
	return !n(e) || !n(t) || e == null || t == null ? !1 : String(e) === String(t);
}
function Zs(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return /new Date\(\)[\s\S]{0,4}\.getTime\(\)|Date\.now\(\)/.test(t);
}
var Qs = /* @__PURE__ */ new WeakMap(), $s = 0;
function ec(e) {
	let t = Qs.get(e);
	return t === void 0 && (t = ++$s, Qs.set(e, t)), t;
}
function tc(e) {
	let t = e.onStateAssign;
	if (typeof t != "function" || t[Ys]) return;
	let n = ((n) => {
		Xs(e.state, n) || t(n);
	});
	n[Ys] = !0, e.onStateAssign = n;
	let r = e.statePublisher;
	e.statePath && r && e.isConnected && (r.offAssign(t), r.onAssign(n, !1));
}
function nc() {
	let e = this.state;
	(!Array.isArray(e) && ae.isObject(e) || e == null) && (e = "");
	let t = this.handleStates(e);
	if (t.length > 0) return c`${t}`;
	let n = [];
	for (let t of this.templatePartsList) {
		let r = t.getAttribute(this.templateValueAttribute), i = e;
		if (this.inverted && (i = r, r = e), r == "" && (r = this.inverted ? ".*?" : "^$"), new RegExp(r).test(i + "")) n.push(t), t.removeAttribute("mode");
		else {
			let e = new oe(r);
			e.names.length > 0 && e.match(i) && (t.setAttribute("mode", "patternMatching"), n.push(t));
		}
	}
	let r = String(e);
	return c`${re(n, (e) => ec(e) + "" + r, (t) => {
		if (t?.hasAttribute("dataProviderExpression")) {
			let n = t.getAttribute("dataProviderExpression"), r = "", i = e, a = t.getAttribute(this.templateValueAttribute);
			if (this.inverted && (i = a, a = e), a == "" && (a = this.inverted ? "*" : "^$"), t.getAttribute("mode") == "patternMatching") {
				let e = new oe(a);
				r = new oe(n).stringify(e.match(i));
			} else {
				let e = new RegExp(a), t = (i + "").match(e);
				t && (r = t.shift()?.replace(e, n));
			}
			return c`<div style="display:contents" dataProvider="${r}">
          ${ie(t)}
        </div>`;
		}
		return ie(t);
	})}`;
}
function rc(e) {
	let t = e.prototype;
	Object.prototype.hasOwnProperty.call(t, Js) || (t[Js] = !0, Zs(t.render) && (t.render = function() {
		return tc(this), nc.call(this);
	}));
}
var ic = Symbol.for("creative-stack.compat.fill");
function ac(e, t, n) {
	if (typeof e[t] == "function" && typeof n != "function") return !0;
	for (let n = e; n; n = Object.getPrototypeOf(n)) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e) return !!e.get && !e.set;
	}
	return !1;
}
function oc(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return t.includes("_templateFillListeners_") && !/["']function["']/.test(t);
}
function sc(e) {
	let t = e;
	return !t || typeof t != "object" ? !1 : Object.prototype.hasOwnProperty.call(t, ic) ? !0 : !oc(t.startTemplateFilling) || !oc(t._publishTemplateFilling_) ? !1 : (t[ic] = !0, t.startTemplateFilling = function(e) {
		if (this._templateFillListeners_.add(e), typeof this._value_ != "object") return;
		let t = this._value_;
		for (let n in t) {
			let r = n, i = t[n];
			e.propertyMap && e.propertyMap[n] && (r = e.propertyMap[n]), ac(e, r, i) || e[n] !== void 0 && e[n] !== i && (e[r] = i);
		}
	}, t._publishTemplateFilling_ = function(e, t) {
		this._templateFillListeners_.forEach((n) => {
			let r = Object.getOwnPropertyDescriptor(n, e);
			if (r && !r.set && !r.writable) return;
			let i = n.propertyMap && n.propertyMap[e] ? n.propertyMap[e] : e;
			ac(n, i, t) || n[i] !== void 0 && n[i] !== t && (n[i] = t);
		});
	}, !0);
}
var cc = Symbol.for("creative-stack.compat.subscriber");
function lc(e) {
	let t = e.prototype;
	if (typeof t.startPublisher != "function" || Object.prototype.hasOwnProperty.call(t, cc)) return;
	t[cc] = !0;
	let n = t.startPublisher;
	t.startPublisher = function() {
		return this.publisher && typeof this.publisher == "object" && sc(Object.getPrototypeOf(this.publisher)), n.call(this);
	};
}
var uc = [
	"sonic-subscriber",
	"sonic-value",
	"sonic-states",
	"sonic-list",
	"sonic-if"
], dc = s`
  @media (prefers-reduced-motion: no-preference) {
    progress::-webkit-progress-value {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
    progress::-moz-progress-bar {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
  }
`;
function fc(e) {
	return (Array.isArray(e) ? e.flat(Infinity) : [e]).some((e) => {
		if (e === dc) return !0;
		let t = "";
		try {
			t = typeof e?.cssText == "string" ? e.cssText : typeof CSSStyleSheet < "u" && e instanceof CSSStyleSheet ? [...e.cssRules].map((e) => e.cssText).join("\n") : "";
		} catch {}
		return /(-webkit-progress-value|-moz-progress-bar)[^{]*\{[^}]*transition/.test(t);
	});
}
var pc = Symbol.for("creative-stack.compat.progress");
function mc(e, t = "sonic-progress") {
	let n = e;
	if (!Object.prototype.hasOwnProperty.call(n, pc) && (n[pc] = !0, Array.isArray(n.elementStyles) && !fc(n.elementStyles) && (n.elementStyles.push(dc), typeof document < "u" && typeof document.querySelectorAll == "function"))) for (let e of document.querySelectorAll(t)) {
		let t = e.shadowRoot, n = dc.styleSheet;
		if (t) {
			if (n && "adoptedStyleSheets" in t) t.adoptedStyleSheets.includes(n) || (t.adoptedStyleSheets = [...t.adoptedStyleSheets, n]);
			else if (!t.querySelector("style[data-progress-transition]")) {
				let e = document.createElement("style");
				e.setAttribute("data-progress-transition", ""), e.textContent = dc.cssText, t.append(e);
			}
		}
	}
}
var hc = !1;
function gc() {
	if (hc || typeof customElements > "u") return;
	hc = !0;
	let e = customElements.get("sonic-if");
	e ? Bs(e) : customElements.whenDefined("sonic-if").then((e) => Bs(e));
	let t = customElements.get("sonic-value");
	t ? Gs(t) : customElements.whenDefined("sonic-value").then((e) => Gs(e));
	let n = customElements.get("sonic-pop");
	n ? qs(n) : customElements.whenDefined("sonic-pop").then((e) => qs(e)), sc(g.prototype);
	for (let e of uc) {
		let t = customElements.get(e);
		t ? lc(t) : customElements.whenDefined(e).then((e) => lc(e));
	}
	let r = customElements.get("sonic-states");
	r ? rc(r) : customElements.whenDefined("sonic-states").then((e) => rc(e));
	let i = customElements.get("sonic-progress");
	i ? mc(i) : customElements.whenDefined("sonic-progress").then((e) => mc(e));
}
gc();
// src/shared/media/capture.ts
function _c() {
	return typeof navigator < "u" && !!navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia == "function";
}
function vc(e, t) {
	switch (e?.name ?? "") {
		case "NotAllowedError":
		case "PermissionDeniedError":
		case "SecurityError": return {
			status: "denied",
			error: `accès ${t === "caméra" ? "à la caméra" : "au micro"} refusé`
		};
		case "NotFoundError":
		case "DevicesNotFoundError": return {
			status: "error",
			error: `aucun${t === "caméra" ? "e caméra" : " micro"} trouvé${t === "caméra" ? "e" : ""}`
		};
		case "NotReadableError":
		case "TrackStartError": return {
			status: "error",
			error: `${t} déjà utilisé${t === "caméra" ? "e" : ""} par une autre application`
		};
		case "OverconstrainedError":
		case "ConstraintNotSatisfiedError": return {
			status: "error",
			error: `réglages ${t === "caméra" ? "de caméra" : "de micro"} impossibles à satisfaire`
		};
		case "AbortError": return {
			status: "error",
			error: `ouverture ${t === "caméra" ? "de la caméra" : "du micro"} interrompue`
		};
		default: return {
			status: "error",
			error: e instanceof Error ? e.message : String(e)
		};
	}
}
async function yc(e, t) {
	if (!_c()) return {
		status: "unsupported",
		error: typeof window > "u" || window.isSecureContext !== !1 ? `${t} non disponible dans ce navigateur` : `${t} : page non sécurisée (https requis)`
	};
	try {
		return { stream: await navigator.mediaDevices.getUserMedia(e) };
	} catch (e) {
		return vc(e, t);
	}
}
function bc(e) {
	for (let t of e?.getTracks() ?? []) try {
		t.stop();
	} catch {}
}
async function xc(e) {
	if (!_c() || typeof navigator.mediaDevices.enumerateDevices != "function") return [];
	try {
		return (await navigator.mediaDevices.enumerateDevices()).filter((t) => t.kind === e).map((t, n) => ({
			id: t.deviceId,
			label: t.label || `${e === "videoinput" ? "Caméra" : "Micro"} ${n + 1}`
		}));
	} catch {
		return [];
	}
}
var Sc = [
	"pointerdown",
	"keydown",
	"touchend"
];
function Cc(e) {
	if (typeof window > "u") return () => void 0;
	let t = !1, n = () => {
		t || (t = !0, r(), e());
	}, r = () => {
		for (let e of Sc) window.removeEventListener(e, n, { capture: !0 });
	};
	for (let e of Sc) window.addEventListener(e, n, {
		capture: !0,
		passive: !0
	});
	return () => {
		t = !0, r();
	};
}
// src/addons/audio/midi/core.ts
function wc(e) {
	let t = e[0];
	if (t === void 0) return null;
	switch (t) {
		case 248: return { kind: "clock" };
		case 250: return { kind: "start" };
		case 251: return { kind: "continue" };
		case 252: return { kind: "stop" };
		case 242: return e.length >= 3 ? {
			kind: "spp",
			sixteenths: e[1] & 127 | (e[2] & 127) << 7
		} : null;
	}
	if (t < 128 || t >= 240) return null;
	let n = t & 240, r = (t & 15) + 1, i = (e[1] ?? 0) & 127, a = (e[2] ?? 0) & 127;
	switch (n) {
		case 144: return a === 0 ? {
			kind: "noteOff",
			ch: r,
			note: i,
			vel: 0
		} : {
			kind: "noteOn",
			ch: r,
			note: i,
			vel: a / 127
		};
		case 128: return {
			kind: "noteOff",
			ch: r,
			note: i,
			vel: a / 127
		};
		case 160: return {
			kind: "polyPressure",
			ch: r,
			note: i,
			value: a / 127
		};
		case 176: return {
			kind: "cc",
			ch: r,
			cc: i,
			value: a / 127
		};
		case 192: return {
			kind: "program",
			ch: r,
			program: i
		};
		case 208: return {
			kind: "pressure",
			ch: r,
			value: i / 127
		};
		case 224: {
			let e = i | a << 7;
			return {
				kind: "bend",
				ch: r,
				value: e === 8192 ? 0 : Math.max(-1, (e - 8192) / (e > 8192 ? 8191 : 8192))
			};
		}
	}
	return null;
}
var Tc = (e) => Math.min(16, Math.max(1, Math.round(e))) - 1 & 15, Ec = (e) => Math.min(127, Math.max(0, Math.round(e))) & 127, W = {
	noteOn: (e, t, n) => [
		144 | Tc(e),
		Ec(t),
		Math.max(1, Ec(n * 127))
	],
	noteOff: (e, t) => [
		128 | Tc(e),
		Ec(t),
		0
	],
	cc: (e, t, n) => [
		176 | Tc(e),
		Ec(t),
		Ec(n * 127)
	],
	program: (e, t) => [192 | Tc(e), Ec(t)],
	bend: (e, t) => {
		let n = Math.min(16383, Math.max(0, Math.round(8192 + Math.max(-1, Math.min(1, t)) * (t >= 0 ? 8191 : 8192))));
		return [
			224 | Tc(e),
			n & 127,
			n >> 7 & 127
		];
	},
	pressure: (e, t) => [208 | Tc(e), Ec(t * 127)],
	clock: () => [248],
	start: () => [250],
	continue: () => [251],
	stop: () => [252],
	allNotesOff: (e) => [
		176 | Tc(e),
		123,
		0
	]
}, Dc = class {
	constructor() {
		this.running = !1, this.ticks = 0, this.bpm = 0, this.times = [];
	}
	feed(e, t) {
		switch (e.kind) {
			case "start": return this.running = !0, this.ticks = 0, "start";
			case "continue": return this.running = !0, "continue";
			case "stop": return this.running = !1, "stop";
			case "spp": return this.ticks = e.sixteenths * 6, null;
			case "clock":
				if (this.times.push(t), this.times.length > 25 && this.times.shift(), this.times.length >= 7) {
					let e = this.times.length - 1, t = (this.times[e] - this.times[0]) / e;
					if (t > 0) {
						let e = 6e4 / (t * 24);
						this.bpm = this.bpm ? Math.round((this.bpm * .6 + e * .4) * 10) / 10 : Math.round(e * 10) / 10;
					}
				}
				return this.running ? (this.ticks++, this.ticks % 24 == 0 ? "beat" : null) : null;
		}
		return null;
	}
	idle(e, t = 1500) {
		let n = this.times[this.times.length - 1];
		return n !== void 0 && e - n > t && (this.times = [], this.bpm = 0, !0);
	}
	getState() {
		return {
			running: this.running,
			bpm: this.bpm,
			ticks: this.ticks,
			beat: Math.floor(this.ticks / 24)
		};
	}
}, Oc = class {
	constructor(e) {
		this.opts = e, this.held = [], this.chan = /* @__PURE__ */ new Map();
	}
	channel(e) {
		let t = this.chan.get(e);
		return t || this.chan.set(e, t = {
			bend: 0,
			pressure: 0,
			timbre: .5
		}), t;
	}
	isMaster(e) {
		return this.opts.mpe && e === this.opts.masterCh;
	}
	noteOn(e, t, n) {
		this.held = this.held.filter((n) => n.note !== t || n.ch !== e);
		let r = this.channel(e), i = this.opts.mpe ? this.channel(this.opts.masterCh) : null, a = {
			note: t,
			ch: e,
			vel: n,
			bend: r.bend * this.opts.bendRange + (i && !this.isMaster(e) ? i.bend * this.opts.masterBendRange : 0),
			pressure: r.pressure,
			timbre: r.timbre
		};
		return this.held.push(a), this.held.length > 64 && this.held.shift(), a;
	}
	noteOff(e, t) {
		let n = this.held.findIndex((n) => n.note === t && n.ch === e);
		return n < 0 ? null : this.held.splice(n, 1)[0];
	}
	expression(e) {
		if (e.kind === "polyPressure") {
			let t = this.held.find((t) => t.note === e.note && t.ch === e.ch);
			return t ? (t.pressure = e.value, [{
				note: t.note,
				ch: t.ch,
				pressure: e.value
			}]) : [];
		}
		if (e.kind !== "bend" && e.kind !== "pressure" && (e.kind !== "cc" || e.cc !== 74)) return [];
		let t = this.channel(e.ch), n = e.kind === "bend" ? "bend" : e.kind === "pressure" ? "pressure" : "timbre";
		t[n] = e.value;
		let r = this.isMaster(e.ch), i = this.opts.mpe && !r ? this.held.filter((t) => t.ch === e.ch) : r ? this.held : this.held.filter((t) => t.ch === e.ch), a = [];
		for (let r of i) if (n === "bend") {
			let e = this.opts.mpe && !this.isMaster(r.ch) ? this.channel(r.ch).bend * this.opts.bendRange : 0, n = this.opts.mpe ? this.channel(this.opts.masterCh).bend * this.opts.masterBendRange : t.bend * this.opts.bendRange;
			r.bend = this.opts.mpe ? e + n : n, a.push({
				note: r.note,
				ch: r.ch,
				bend: r.bend
			});
		} else r[n] = e.value, a.push({
			note: r.note,
			ch: r.ch,
			[n]: e.value
		});
		return a;
	}
	clear(e) {
		let t = e === void 0 ? this.held : this.held.filter((t) => t.ch === e);
		return this.held = e === void 0 ? [] : this.held.filter((t) => t.ch !== e), t;
	}
};
function kc(e) {
	return `${[
		"C",
		"C#",
		"D",
		"D#",
		"E",
		"F",
		"F#",
		"G",
		"G#",
		"A",
		"A#",
		"B"
	][(e % 12 + 12) % 12]}${Math.floor(e / 12) - 1}`;
}
function Ac(e, t) {
	let n = (t ?? "").trim().toLowerCase();
	return n === "none" ? [] : n === "" || n === "all" ? e : n === "first" ? e.slice(0, 1) : e.filter((e) => e.id.toLowerCase() === n || `${e.manufacturer ?? ""} ${e.name ?? ""}`.toLowerCase().includes(n));
}
// src/addons/audio/midi.ts
var jc = "sonic-midi";
function Mc(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = k(t.transpose, -48, 48);
	r !== void 0 && (n.transpose = Math.round(r));
	let i = k(t.bendRange, 0, 96);
	i !== void 0 && (n.bendRange = i);
	let a = k(t.offsetMs, -1e3, 1e3);
	a !== void 0 && (n.offsetMs = a);
	let o = k(t.durS, .01, 60);
	return o !== void 0 && (n.durS = o), n;
}
var Nc = 20, Pc = .12, G = class extends o {
	constructor(...e) {
		super(...e), this.active = !1, this.autostart = !1, this.input = "all", this.output = "", this.channel = "all", this.outChannel = 1, this.mpe = !1, this.mpeMaster = 1, this.bendRange = 0, this.transpose = 0, this.inMap = "", this.target = "", this.store = "", this.actionType = "midi", this.events = "", this.trigger = "", this.ccOut = "", this.clockOut = "", this.offsetMs = 0, this.notesMap = null, this.durS = .25, this.rate = 30, this.control = "", this.outDataProvider = "", this.access = null, this.ins = [], this.outs = [], this.requesting = !1, this.token = 0, this.wantActive = !1, this.overrides = {}, this.fromControl = {}, this.tracker = new Oc({
			mpe: !1,
			bendRange: 2,
			masterBendRange: 2,
			masterCh: 1
		}), this.map = null, this.mapUnsub = null, this.mapped = /* @__PURE__ */ new Map(), this.clockIn = new Dc(), this.clockListeners = /* @__PURE__ */ new Set(), this.onInput = /* @__PURE__ */ new Set(), this.state = {
			status: "idle",
			error: null,
			active: !1,
			inputs: [],
			outputs: [],
			input: [],
			output: [],
			held: [],
			last: null,
			notes: 0,
			sent: 0,
			cc: {},
			bend: 0,
			pressure: 0,
			program: null,
			clock: {
				running: !1,
				bpm: 0,
				ticks: 0,
				beat: 0
			},
			settings: {
				transpose: 0,
				bendRange: 0,
				offsetMs: 0,
				durS: .25
			}
		}, this.unsubs = [], this.outUnsubs = [], this.cancelGesture = null, this.panic = new _e(), this.lastCc = {}, this.latestEvents = [], this.lastEventsJson = "", this.seen = [], this.clockTimer = null, this.clockSent = {
			playing: !1,
			tick: -1,
			t0: 0
		}, this.idleTimer = null, this.onTick = /* @__PURE__ */ new Set(), this.publishQueued = !1, this.soonTimer = null;
	}
	static {
		this.styles = s`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.idleTimer = setInterval(() => {
			this.clockIn.idle(performance.now()) && this.publish();
		}, 500), this.publish();
	}
	disconnectedCallback() {
		this.cancelGesture?.(), this.cancelGesture = null, this.idleTimer && clearInterval(this.idleTimer);
		for (let e of [...this.unsubs, ...this.outUnsubs]) e();
		this.mapUnsub?.(), this.mapUnsub = null, this.unsubs = [], this.outUnsubs = [], this.close("idle"), super.disconnectedCallback();
	}
	updated(e) {
		(e.has("mpe") || e.has("bendRange") || e.has("mpeMaster")) && this.applyTracker(), [
			"transpose",
			"bendRange",
			"offsetMs",
			"durS"
		].some((t) => e.has(t)) && this.patch({ settings: this.settings() }), e.has("active") && this.setActive(this.active), e.has("autostart") && (this.cancelGesture?.(), this.cancelGesture = this.autostart ? Cc(() => this.start()) : null), (e.has("input") || e.has("output")) && this.bindPorts(), e.has("control") && this.listenControl(), e.has("inMap") && this.listenMap(), (e.has("events") || e.has("trigger") || e.has("ccOut")) && this.listenOut(), e.has("clockOut") && this.setupClockOut();
	}
	start() {
		this.setActive(!0);
	}
	stop() {
		this.setActive(!1);
	}
	settings() {
		let e = (e, t) => Number.isFinite(e) ? e : t;
		return {
			transpose: Math.round(e(this.transpose, 0)) || 0,
			bendRange: Math.max(0, e(this.bendRange, 0)),
			offsetMs: e(this.offsetMs, 0),
			durS: e(this.durS, .25) > 0 ? e(this.durS, .25) : .25,
			...this.fromControl
		};
	}
	applyTracker() {
		let e = this.settings().bendRange;
		this.tracker.opts = {
			mpe: this.mpe,
			bendRange: e > 0 ? e : this.mpe ? 48 : 2,
			masterBendRange: 2,
			masterCh: this.mpeMaster === 16 ? 16 : 1
		};
	}
	getState() {
		return JSON.parse(JSON.stringify(this.state));
	}
	onClock(e) {
		return this.clockListeners.add(e), () => this.clockListeners.delete(e);
	}
	send(e, t) {
		if (!this.outs.length) return !1;
		let n = t === void 0 ? void 0 : t + this.settings().offsetMs;
		for (let t of this.outs) try {
			n !== void 0 && n > performance.now() ? t.send(e, n) : t.send(e);
		} catch {}
		return this.state.sent++, this.publishSoon(), !0;
	}
	schedule(e) {
		if (!Array.isArray(e) || !this.outs.length) return;
		let t = T.get(), n = t.context;
		for (let r of e) {
			if (!r || typeof r != "object") continue;
			if (r.id !== void 0) {
				let e = String(r.id);
				if (this.seen.includes(e)) continue;
				this.seen.push(e), this.seen.length > 512 && this.seen.shift();
			}
			let e = (e) => typeof e == "number" && Number.isFinite(e) && n ? t.perfAtCtxTime(e) ?? void 0 : void 0, i = e(r.when);
			if (i !== void 0 && i < performance.now() - 50) continue;
			let a = k(r.ch, 1, 16) ?? this.outChannelValue(), o = r.type ?? "note";
			if (o === "cc") {
				let e = k(r.cc, 0, 127), t = k(r.value, 0, 1);
				e !== void 0 && t !== void 0 && this.send(W.cc(a, e, t), i);
				continue;
			}
			if (o === "param") continue;
			let s = this.noteOf(r);
			if (o === "expr") {
				typeof r.bend == "number" && this.send(W.bend(a, r.bend / (this.settings().bendRange || 2)), i), typeof r.pressure == "number" && this.send(W.pressure(a, r.pressure), i), typeof r.timbre == "number" && this.send(W.cc(a, 74, r.timbre), i);
				continue;
			}
			if (s === null) continue;
			if (o === "noteOff") {
				this.send(W.noteOff(a, s), i);
				continue;
			}
			let c = typeof r.vel == "number" ? r.vel : .8;
			if (this.send(W.noteOn(a, s, c), i), o === "note") {
				let t = typeof r.durS == "number" && r.durS > 0 ? r.durS : this.settings().durS, i = typeof r.when == "number" && n ? e(r.when + t) : performance.now() + t * 1e3;
				this.send(W.noteOff(a, s), i ?? performance.now() + t * 1e3);
			}
		}
	}
	allNotesOff() {
		for (let e = 1; e <= 16; e++) this.send(W.allNotesOff(e));
	}
	setActive(e) {
		this.wantActive = e, e && !this.access && !this.requesting && this.open(), !e && (this.access || this.requesting) && this.close("idle");
	}
	async open() {
		let e = navigator;
		if (typeof e.requestMIDIAccess != "function") {
			this.patch({
				status: "unsupported",
				error: "MIDI non disponible dans ce navigateur (Chrome, Edge, Firefox)"
			});
			return;
		}
		let t = ++this.token;
		this.requesting = !0, this.patch({
			status: "requesting",
			error: null
		});
		try {
			let n = await e.requestMIDIAccess({ sysex: !1 });
			if (t !== this.token || !this.wantActive) return;
			this.access = n, n.onstatechange = () => this.bindPorts(), this.bindPorts(), this.patch({
				status: "ready",
				active: !0,
				error: null
			});
		} catch (e) {
			if (t !== this.token) return;
			let n = e?.name, r = n === "NotAllowedError" || n === "SecurityError";
			this.patch({
				status: r ? "denied" : "error",
				active: !1,
				error: r ? "accès MIDI refusé" : `MIDI indisponible (${String(e?.message ?? e)})`
			});
		} finally {
			t === this.token && (this.requesting = !1);
		}
	}
	close(e, t = null) {
		this.token++, this.requesting = !1;
		for (let e of this.ins) e.onmidimessage = null;
		this.access && (this.access.onstatechange = null), this.outs.length && this.allNotesOff(), this.access = null, this.ins = [], this.outs = [], this.releaseHeld(), this.patch({
			status: e,
			error: t,
			active: !1,
			inputs: [],
			outputs: [],
			input: [],
			output: []
		});
	}
	bindPorts() {
		if (!this.access) return;
		for (let e of this.ins) e.onmidimessage = null;
		let e = [...this.access.inputs.values()].filter((e) => e.state !== "disconnected"), t = [...this.access.outputs.values()].filter((e) => e.state !== "disconnected");
		this.ins = Ac(e, this.overrides.input ?? this.input), this.outs = Ac(t, (this.overrides.output ?? this.output) || "none");
		for (let e of this.ins) e.onmidimessage = (e) => this.onMessage(e.data, e.timeStamp);
		let n = (e) => ({
			id: e.id,
			name: e.name ?? "",
			manufacturer: e.manufacturer ?? "",
			state: e.state ?? ""
		});
		this.patch({
			inputs: e.map(n),
			outputs: t.map(n),
			input: this.ins.map((e) => e.name ?? e.id),
			output: this.outs.map((e) => e.name ?? e.id)
		});
	}
	channelAccepted(e) {
		let t = String(this.overrides.channel ?? this.channel ?? "all").trim();
		return !t || t === "all" || t.split(/[\s,]+/).map(Number).includes(e);
	}
	onMessage(e, t = performance.now()) {
		let n = wc(e);
		if (!n) return;
		if (n.kind === "clock" || n.kind === "start" || n.kind === "continue" || n.kind === "stop" || n.kind === "spp") {
			this.onClockMessage(n, t);
			return;
		}
		if (!this.mpe && !this.channelAccepted(n.ch)) return;
		for (let e of this.onInput) e(n);
		let r = this.settings().transpose;
		switch (n.kind) {
			case "noteOn": {
				let e = this.tracker.noteOn(n.ch, n.note, n.vel), t = Fc(n.note + r), i = this.mapNote(t);
				this.mapped.set(`${n.ch}:${n.note}`, i), this.toTargets(i.map((t) => ({
					type: "noteOn",
					note: t,
					vel: n.vel,
					ch: n.ch,
					bend: e.bend,
					pressure: e.pressure,
					timbre: e.timbre
				}))), this.state.notes++, this.setLast({
					kind: "noteOn",
					ch: n.ch,
					note: t,
					name: kc(t),
					vel: Ic(n.vel)
				}), this.publish();
				return;
			}
			case "noteOff": {
				this.tracker.noteOff(n.ch, n.note);
				let e = Fc(n.note + r);
				this.toTargets(this.takeMapped(n.ch, n.note, e).map((e) => ({
					type: "noteOff",
					note: e,
					ch: n.ch
				}))), this.setLast({
					kind: "noteOff",
					ch: n.ch,
					note: e,
					name: kc(e)
				}), this.publish();
				return;
			}
			case "cc":
				if (n.cc === 123 || n.cc === 120) {
					let e = this.tracker.clear(n.ch);
					this.toTargets(e.flatMap((e) => this.takeMapped(e.ch, e.note, Fc(e.note + r)).map((t) => ({
						type: "noteOff",
						note: t,
						ch: e.ch
					}))));
				}
				this.mpe && n.cc === 74 || (this.state.cc[String(n.cc)] = Ic(n.value)), this.expression(n, r), this.setLast({
					kind: "cc",
					ch: n.ch,
					cc: n.cc,
					value: Ic(n.value)
				}), this.publishSoon();
				return;
			case "bend":
				this.state.bend = Ic(n.value), this.expression(n, r), this.publishSoon();
				return;
			case "pressure":
				this.state.pressure = Ic(n.value), this.expression(n, r), this.publishSoon();
				return;
			case "polyPressure":
				this.expression(n, r), this.publishSoon();
				return;
			case "program":
				this.state.program = n.program, this.setLast({
					kind: "program",
					ch: n.ch,
					program: n.program
				}), this.publish();
				return;
		}
	}
	expression(e, t) {
		let n = this.tracker.expression(e);
		n.length && this.toTargets(n.flatMap((e) => (this.mapped.get(`${e.ch}:${e.note}`) ?? this.mapNote(Fc(e.note + t))).map((t) => ({
			type: "expr",
			note: t,
			ch: e.ch,
			bend: e.bend,
			pressure: e.pressure,
			timbre: e.timbre
		}))));
	}
	setLast(e) {
		if (this.state.last = e, this.store) {
			let t = E(this, `#${this.store.replace(/^#/, "")}`);
			t && typeof t.dispatchAction == "function" && t.dispatchAction({
				type: this.actionType || "midi",
				payload: { ...e }
			});
		}
	}
	toTargets(e) {
		if (e.length && this.target) for (let t of this.target.split(/\s+/).filter(Boolean)) {
			let n = E(this, t.startsWith("#") ? t : `#${t}`);
			n && n !== this && Ee(n) && n.schedule(e.map((e) => ({ ...e })));
		}
	}
	releaseHeld() {
		let e = this.tracker.clear(), t = this.settings().transpose;
		this.toTargets(e.flatMap((e) => this.takeMapped(e.ch, e.note, Fc(e.note + t)).map((t) => ({
			type: "noteOff",
			note: t,
			ch: e.ch
		})))), this.mapped.clear();
	}
	mapNote(e) {
		if (!this.map) return [e];
		let t = this.map[e];
		if (t === void 0) return [e];
		let n = Array.isArray(t) ? t : [t], r = [];
		for (let e of n) {
			let t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : NaN;
			Number.isFinite(t) && t >= 0 && t <= 127 && !r.includes(Math.round(t)) && r.push(Math.round(t));
		}
		return r;
	}
	takeMapped(e, t, n) {
		let r = `${e}:${t}`, i = this.mapped.get(r);
		return this.mapped.delete(r), i ?? this.mapNote(n);
	}
	listenMap() {
		this.mapUnsub?.(), this.mapUnsub = null, this.map = null, this.inMap && (this.mapUnsub = O(this.inMap, (e) => {
			this.map = Array.isArray(e) ? he(e) : null;
		}));
	}
	onClockMessage(e, t) {
		let n = this.clockIn.feed(e, t), r = this.state.clock.beat;
		if (this.state.clock = this.clockIn.getState(), e.kind === "clock") for (let e of this.onTick) e({
			...this.clockIn.getState(),
			perf: t
		});
		if (n) {
			let e = {
				type: n,
				perf: t,
				ticks: this.clockIn.ticks,
				bpm: this.clockIn.bpm
			};
			for (let t of this.clockListeners) t(e);
			n !== "beat" && this.setLast({ kind: n }), this.store && n === "beat" && E(this, `#${this.store.replace(/^#/, "")}`)?.dispatchAction?.({
				type: this.actionType || "midi",
				payload: {
					kind: "beat",
					beat: this.state.clock.beat,
					bpm: this.clockIn.bpm
				}
			});
		}
		(n || this.state.clock.beat !== r) && this.publishSoon();
	}
	listenControl() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.panic.reset(), Object.keys(this.fromControl).length && this.applyMidiSettings({}), this.control && this.unsubs.push(O(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e, n = !1;
			for (let e of [
				"input",
				"output",
				"channel"
			]) if (typeof t[e] == "string" || typeof t[e] == "number") {
				let r = String(t[e]);
				this.overrides[e] !== r && (this.overrides[e] = r, n = !0);
			}
			let r = k(t.outChannel, 1, 16);
			r !== void 0 && (this.overrides.outChannel = Math.round(r)), n && this.bindPorts(), this.applyMidiSettings(Mc(t));
			let i = ve(t.active);
			i !== void 0 && this.setActive(i), this.panic.feed(t.panic) && (this.allNotesOff(), this.releaseHeld());
			let a = k(t.program, 0, 127);
			if (a !== void 0 && Math.round(a) !== this.lastProgram) {
				let e = this.lastProgram === void 0;
				this.lastProgram = Math.round(a), e || this.send(W.program(this.outChannelValue(), this.lastProgram));
			}
		}));
	}
	applyMidiSettings(e) {
		let t = JSON.stringify(this.settings());
		this.fromControl = e;
		let n = this.settings();
		JSON.stringify(n) !== t && (this.applyTracker(), this.patch({ settings: n }));
	}
	outChannelValue() {
		return Math.round(this.overrides.outChannel ?? this.outChannel) || 1;
	}
	listenOut() {
		for (let e of this.outUnsubs) e();
		if (this.outUnsubs = [], this.lastEventsJson = "", this.lastTrigger = void 0, this.events && this.outUnsubs.push(O(this.events, (e) => {
			let t = Array.isArray(e) ? e : [];
			if (this.latestEvents = t, this.trigger) return;
			let n = JSON.stringify(t);
			n !== this.lastEventsJson && (this.lastEventsJson = n, this.schedule(t));
		})), this.trigger && this.outUnsubs.push(O(this.trigger, (e) => {
			if (e == null) return;
			let t = JSON.stringify(e);
			this.lastTrigger === void 0 ? this.lastTrigger = t : t !== this.lastTrigger && (this.lastTrigger = t, this.schedule(this.latestEvents));
		})), this.ccOut) {
			let e = !0;
			this.outUnsubs.push(O(this.ccOut, (t) => {
				let n = he(t);
				if (n && typeof n == "object") {
					for (let [t, r] of Object.entries(n)) {
						let n = k(t, 0, 127), i = k(r, 0, 1);
						if (n === void 0 || i === void 0) continue;
						let a = Math.round(i * 127);
						this.lastCc[t] !== a && (this.lastCc[t] = a, e || this.send(W.cc(this.outChannelValue(), n, i)));
					}
					e = !1;
				}
			}));
		}
	}
	noteOf(e) {
		return e.note === void 0 ? e.sample !== void 0 && this.notesMap?.[e.sample] !== void 0 ? A(this.notesMap[e.sample]) : null : A(e.note);
	}
	setupClockOut() {
		this.clockTimer && clearInterval(this.clockTimer), this.clockTimer = null, this.clockSent = {
			playing: !1,
			tick: -1,
			t0: 0
		}, this.clockOut && (this.clockTimer = setInterval(() => this.clockTick(), Nc));
	}
	clockTick() {
		if (!this.outs.length) return;
		let e = T.get(), t = e.context, n = E(this, this.clockOut.startsWith("#") ? this.clockOut : `#${this.clockOut}`), r = n && typeof n.getTransport == "function" ? n.getTransport() : null;
		if (!t || !r) return;
		if (!r.playing) {
			this.clockSent.playing && (this.send(W.stop()), this.clockSent = {
				playing: !1,
				tick: -1,
				t0: 0
			});
			return;
		}
		let i = 60 / r.bpm / 24;
		if (!this.clockSent.playing) {
			let n = Math.max(0, Math.ceil((t.currentTime - r.t0) / i - 1e-9)), a = e.perfAtCtxTime(r.t0 + n * i);
			this.send(n === 0 ? W.start() : W.continue(), a === null ? void 0 : a - 1), this.clockSent = {
				playing: !0,
				tick: n - 1,
				t0: r.t0
			};
		}
		this.clockSent.t0 = r.t0;
		let a = t.currentTime + Pc;
		for (let n = this.clockSent.tick + 1, o = 0; o < 96; n++, o++) {
			let o = r.t0 + n * i;
			if (o >= a) break;
			if (o < t.currentTime - .05) {
				this.clockSent.tick = n;
				continue;
			}
			let s = e.perfAtCtxTime(o);
			this.send(W.clock(), s ?? void 0), this.clockSent.tick = n;
		}
	}
	patch(e) {
		this.state = {
			...this.state,
			...e
		}, this.publish();
	}
	publish() {
		this.state.held = this.tracker.held.map((e) => {
			let t = Fc(e.note + this.settings().transpose);
			return {
				note: t,
				name: kc(t),
				ch: e.ch,
				vel: Ic(e.vel),
				bend: Ic(e.bend),
				pressure: Ic(e.pressure),
				timbre: Ic(e.timbre)
			};
		});
		let e = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		e && !this.publishQueued && (this.publishQueued = !0, queueMicrotask(() => {
			this.publishQueued = !1, y(e, this.getState());
		}));
	}
	publishSoon() {
		this.soonTimer ||= setTimeout(() => {
			this.soonTimer = null, this.publish();
		}, 1e3 / Math.max(1, Math.min(120, this.rate)));
	}
	render() {
		return c``;
	}
};
D([f({ type: Boolean })], G.prototype, "active", void 0), D([f({ type: Boolean })], G.prototype, "autostart", void 0), D([f({ type: String })], G.prototype, "input", void 0), D([f({ type: String })], G.prototype, "output", void 0), D([f({ type: String })], G.prototype, "channel", void 0), D([f({
	type: Number,
	attribute: "out-channel"
})], G.prototype, "outChannel", void 0), D([f({ type: Boolean })], G.prototype, "mpe", void 0), D([f({
	type: Number,
	attribute: "mpe-master"
})], G.prototype, "mpeMaster", void 0), D([f({
	type: Number,
	attribute: "bend-range"
})], G.prototype, "bendRange", void 0), D([f({ type: Number })], G.prototype, "transpose", void 0), D([f({
	type: String,
	attribute: "in-map"
})], G.prototype, "inMap", void 0), D([f({ type: String })], G.prototype, "target", void 0), D([f({ type: String })], G.prototype, "store", void 0), D([f({
	type: String,
	attribute: "action-type"
})], G.prototype, "actionType", void 0), D([f({ type: String })], G.prototype, "events", void 0), D([f({ type: String })], G.prototype, "trigger", void 0), D([f({
	type: String,
	attribute: "cc-out"
})], G.prototype, "ccOut", void 0), D([f({
	type: String,
	attribute: "clock-out"
})], G.prototype, "clockOut", void 0), D([f({
	type: Number,
	attribute: "offset-ms"
})], G.prototype, "offsetMs", void 0), D([f({
	type: Object,
	attribute: "notes-map"
})], G.prototype, "notesMap", void 0), D([f({
	type: Number,
	attribute: "dur-s"
})], G.prototype, "durS", void 0), D([f({ type: Number })], G.prototype, "rate", void 0), D([f({ type: String })], G.prototype, "control", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], G.prototype, "outDataProvider", void 0), G = D([d(jc)], G);
function Fc(e) {
	return Math.min(127, Math.max(0, e));
}
function Ic(e) {
	return Math.round(e * 1e3) / 1e3;
}
// src/addons/audio/modular/takes.ts
var Lc = [
	[
		[
			"aporee_52856_60389",
			"CentralPark.mp3",
			"Voices and Entertainers in Central Park, New York, USA - Voices and Street Entertainers"
		],
		[
			"aporee_53001_60569",
			"BIRDS6mLokovec.mp3",
			"Lokovec 106, 5253 Čepovan, Slovenia_EXCITING BIRDS DISCUSSION - EXCITING BIRDS DISCUSSION"
		],
		[
			"aporee_53089_60669",
			"ArtGalleryShow1818.mp3",
			"Art Gallery on the Atlantic Ocean - Voices"
		],
		[
			"aporee_53331_60938",
			"PredBlokomvAvtuSnemalSnegKuPadaMikroUSINaArmaturni932021AudacityMaster.mp3",
			"Heinrichstraße 10, 31785 Hameln, Germany - WET SNOWNING & BIRD SINGING (Recorded from insi"
		],
		[
			"aporee_53593_61252",
			"TurkishCafeMalvern4719.mp3",
			"Cafe Voices, Great Malvern, Worcestershire, UK - Cafe"
		],
		[
			"aporee_53789_61491",
			"225eBIKOTORchoirunderCatedra1707170189.mp3",
			"Cathedrals square, Kotor, Montenegro - (225 BI) Choir on Cathedrals square"
		],
		[
			"aporee_53887_61608",
			"ZOOM0246Moshee.MP3",
			"Tehran Province, Tehran, بازار آهنگران، پلاک 118, Iran - Singing of a Prayer"
		],
		[
			"aporee_53888_61609",
			"ZOOM0273moschee.MP3",
			"Tehran, Masjed, Iran - Singing of a Prayer"
		],
		[
			"aporee_54307_62125",
			"14041628fencingwirecontactmicswindgrassedit.mp3",
			"Singing/rumbling wire at the exSoviet military base, Vogelsang, 16792 Zehdenick, Germany -"
		],
		[
			"aporee_54461_62293",
			"ReflectionsofRocksWaterVoice.mp3",
			"Teriberka, Murmansk district, Sekretarskoe Lake, Russia, 184630 - Reflections of Rocks Wat"
		],
		[
			"aporee_54307_69166",
			"0011236fencewirpilecontactmicsedit.mp3",
			"Singing/rumbling wire at the exSoviet military base, Vogelsang, 16792 Zehdenick, Germany -"
		],
		[
			"aporee_21410_24858",
			"Apulo20Sonoro2003.mp3",
			"Apulo, Cundinamarca, Colombia - Singing Birds"
		],
		[
			"aporee_21407_24855",
			"0120131110154614consolidated1401262317.mp3",
			"City Centre, Sheffield, South Yorkshire, UK - Singing ATM"
		],
		[
			"aporee_21611_69631",
			"20230612MerleCapouillet4h40PCMM10.mp3",
			"Saint-Gilles, Belgique - Blackbird singing"
		],
		[
			"aporee_21936_25486",
			"ZOOM0009imCafeinGemndB.mp3",
			"Gemünd, 53937 Schleiden, Deutschland - Stimmen und Geräusche in einem Cafe / Voices and so"
		],
		[
			"aporee_23183_26945",
			"SoundMap201405169.mp3",
			"三民區鳳北里,Kaohsiung City - Birds singing"
		],
		[
			"aporee_23325_27089",
			"26042014134.mp3",
			"Perugia, Italia - traffic and voice in front of the university"
		],
		[
			"aporee_66749_77197",
			"2104292037vclsrobintrainhornclttrblkbrdroostquietbkgrndnicetrainedit.mp3",
			"Millennium Green March 29/30 2021 dusk, night, dawn, morning audio stream, 8GR6+38 Haleswo"
		],
		[
			"aporee_66749_77201",
			"2104301013slowrainplanedronevoicesgrtitwdpgnbeeclsblkbrdalrmclsrobinbeeedit.mp3",
			"Millennium Green March 29/30 2021 dusk, night, dawn, morning audio stream, 8GR6+38 Haleswo"
		],
		[
			"aporee_66878_77381",
			"21041805210728vclsblkcaptickshighpitchedtonesclsdetailshoppingedit.mp3",
			"Fen Covert beside the woodland pool, audio stream April 17/18 2021, 7JW5+PF Halesworth, UK"
		],
		[
			"aporee_67145_77681",
			"02peopleplayingtheconcertinaandsinging.mp3",
			"Av. da Liberdade, Barcelos, Portugal - People playing the concertina and singing"
		],
		[
			"aporee_67200_77738",
			"SeapinkSoundsAssynt08Singingbridge.mp3",
			"Rhicarn, Lairg, Scotland, UK - Singing Bridge"
		],
		[
			"aporee_67264_77817",
			"GentlewindstreefrogsinsectsandoccasionaldistantprayersongsinAtweaforestGhana.mp3",
			"XH9V+2F Yonso, Ghana - Gentle winds, tree frogs, insects and occasional distant prayer son"
		],
		[
			"aporee_67244_77828",
			"AmphibianvoicesandchorusinsectsinsectsnearastreamatApenkwaKoforiduaGhana2.mp3",
			"3P7G+QCH, Koforidua, Ghana - Amphibian voices and chorus insects near a stream at Apenkwa,"
		]
	],
	[
		[
			"aporee_23875_27736",
			"VogelundGlocken.mp3",
			"Gießen, Deutschland - Vogel und Glocken"
		],
		[
			"aporee_23881_27742",
			"GlockenderLichtkirche3.mp3",
			"Gießen, Deutschland - Glocken der Lichtkirche"
		],
		[
			"aporee_24323_28232",
			"syrosclocheetpluieok.mp3",
			"Ermoúpoli, Grèce - Bells and rain"
		],
		[
			"aporee_24355_28268",
			"WittmundGlocken.mp3",
			"Wittmund, Deutschland - Bells of Wittmund / Glocken in Wittmund"
		],
		[
			"aporee_24983_28979",
			"electicbells.mp3",
			"Corniglia, train station - electric bells"
		],
		[
			"aporee_25536_29582",
			"StGillesDesMarais7amBells.mp3",
			"Saint-Gilles-des-Marais, France - 7am church bells"
		],
		[
			"aporee_25766_29830",
			"CRKVE00.mp3",
			"Jelsa, Hrvatska - Church bells at noon"
		],
		[
			"aporee_25769_29833",
			"crkvadugave.mp3",
			"Park Dugave, Ulica Svetog Mateja, 10010, Zagreb, Hrvatska - Church bells"
		],
		[
			"aporee_25780_29844",
			"bells.mp3",
			"Rheinfelden, city center - noon bells"
		],
		[
			"aporee_26108_30191",
			"zvonkohra.mp3",
			"Prague 7, Czech Republic - zvonkohra / carillon"
		],
		[
			"aporee_26388_30478",
			"ChurchBellsJaneiroDeBaixo.mp3",
			"Janeiro de Baixo, Portugal - Sunday's Church Bell"
		],
		[
			"aporee_48792_55546",
			"PYSAGESLRAxeNordVieuxPort46156292115200496kHz24b08H5420200426QUADversST0101.mp3",
			"1 Rue de lArmide, 17000 La Rochelle, France - P@ysage Sonore - Landscape - La Rochelle COV"
		],
		[
			"aporee_49901_56910",
			"0931AlteaSpain.mp3",
			"Square at Altea, Hiszpania - (31) BIGuitarist and bells"
		],
		[
			"aporee_49936_56950",
			"54XYSantoriniGoatbells.mp3",
			"Goats at Santorini, Grecja - (54) XY Goats bells and coughing"
		],
		[
			"aporee_50614_57712",
			"kristukalnschimes.mp3",
			"Aglona, Latvia, chimes on Christs Mount"
		],
		[
			"aporee_50758_57886",
			"MaddalenaBellsfromWoodtrail21082020.mp3",
			"Unnamed Road, 21019 Somma lombardo VA, Italy - S. Maria Maddalena Bells, recorded from the"
		],
		[
			"aporee_10272_21519",
			"railing.mp3",
			"Poznan, balcony - railing bell"
		],
		[
			"aporee_10517_42365",
			"SeagullChatter.mp3",
			"Birds, thunder and bells The Hague. - Seagull Chatter"
		],
		[
			"aporee_13297_15532",
			"goatsFev2012montargil.mp3",
			"Montargil, 7425 Ponte de Sor Municipality, Portugal - goat bells"
		],
		[
			"aporee_13694_15969",
			"binckhorstcemetarywindchimes.mp3",
			"Begraafplaats Sint Barbara, 2516 Laak, Niederlande - wind chimes at a grave in spring"
		],
		[
			"aporee_14197_16529",
			"20120404veneziadorsoduromittagsglocken1337.mp3",
			"Venice, Italy - campane-glocken-bells"
		],
		[
			"aporee_57563_65895",
			"CathedralBells.mp3",
			"Carlisle Cathedral, 7 Abbey St, Carlisle CA3 8TZ, UK - Bells of Carlisle Cathedral"
		],
		[
			"aporee_57374_65655",
			"FlussBrckeGlocken.mp3",
			"Hetschburger Str. 19, 99438 Bad Berka, Deutschland - Fluss-Brücke-Glocken"
		],
		[
			"aporee_57626_65962",
			"20220722Nivrozoiseauxetclochesde10h00PCMM10.mp3",
			"49 Rue Benoît Bressat, 01120 Niévroz, France - Bells at 10am"
		],
		[
			"aporee_58024_66524",
			"20220824SauveterreClochesmidioiseauxetabeillesSPbinaural.mp3",
			"29 Ven. de la Geôle, 47500 Sauveterre-la-Lémance, France - Bells at 12.00 – Cloches de mid"
		],
		[
			"aporee_58036_66536",
			"20220818Loubejaccloches19h00etmarchedesproducteursPCMM10.mp3",
			"101 Le Bourg, 24550 Loubejac, France - Market, bells at 7 pm."
		]
	],
	[
		[
			"aporee_63349_72885",
			"AMBSpainRiverSideBirdMorning02.mp3",
			"4C55+95 Murillo de las Limas, Espagne - RiverSide-Bird-Spain"
		],
		[
			"aporee_63329_72854",
			"031120241147AMScariffCommCollcrows.mp3",
			"Scariff Community College Co. Clare, Ireland - crows"
		],
		[
			"aporee_63384_72921",
			"abbayesainteMariedudsertpoulesetoiseaux.mp3",
			"35 Chem. de Saint-Bernard, 31530 Bellegarde-Sainte-Marie, France - songs of birds and chic"
		],
		[
			"aporee_63382_72919",
			"Abbayesaintemariedudsertbird01.mp3",
			"3 Sainte-Marie, 31530 Bellegarde-Sainte-Marie, France - The birds of the abbey 01"
		],
		[
			"aporee_63386_72923",
			"oiseauxboisabbaye.mp3",
			"M4W8+2R Bellegarde-Sainte-Marie, France - birds on the way"
		],
		[
			"aporee_63445_72990",
			"210217maltagnejnabaybirds04aporee.mp3",
			"W8CV+7J3, Mġarr, Malta - 21_02_17_malta_gnejna bay_birds_04"
		],
		[
			"aporee_63516_73091",
			"2403211005heaviestrainnobirdsedit.mp3",
			"Early spring birdsong, rain and city roar; 36hrs in the Prenzlauerberg Volkspark, GFQ6+2J"
		],
		[
			"aporee_63586_73192",
			"SingingBirdsZoomH5.mp3",
			"Zwin Natuur Park, Graaf Leon Lippensdreef, Knokke-Heist, België - singing birds"
		],
		[
			"aporee_63607_73216",
			"1017ABTUNISbirds230509at1600015.mp3",
			"Rue 8415, Tunis, Tunezja - 1017 Birds"
		],
		[
			"aporee_63607_73217",
			"1018ABTUNISmuezzinfootballbirds230509at1800021.mp3",
			"Rue 8415, Tunis, Tunezja - 1018 muezzin, football game and birds"
		],
		[
			"aporee_63637_73247",
			"Melbournemuseum.mp3",
			"11 Nicholson St, Carlton VIC 3053, Australie - Birds in Melbourne Museum"
		],
		[
			"aporee_69597_81024",
			"krhen20250909093501.mp3",
			"Saarbrücken, Saarland, Deutschland - crows"
		],
		[
			"aporee_69618_81058",
			"20250910FortdeSoignesvlosDPAbinauralDeityPR2.mp3",
			"Forest de Soignes, Bruxelles-Capitale, Belgique - Bikes and a few birds"
		],
		[
			"aporee_69864_81348",
			"Leucatenaturistvillagesfeetinthewater.mp3",
			"Leucate, Occitanie, France - The naturist area bird singing"
		],
		[
			"aporee_69918_81415",
			"012504051031055627687043990830.mp3",
			"Нижний Новгород, Нижегородская область, Россия - Birds & Construction"
		],
		[
			"aporee_69983_81514",
			"TASLAmbPuyLevequeeuropeanforestcreakingtreebirdswindleaves.mp3",
			"Puy-l'Évêque, Occitanie, France - Puy Leveque european forest creaking tree birds wind lea"
		],
		[
			"aporee_70008_81545",
			"ActiveBirdsDistantInsectsandCalmWindsatBobiriButterflySanctuaryGhana.mp3",
			"Juaben Municipal District, Ashanti Region, Ghana - Active Birds, Distant Insects and Calm"
		],
		[
			"aporee_70064_81611",
			"AmsterdamGeinParkeerplaatsParkietenBinauralDPA4060.mp3",
			"Amsterdam, Noord-Holland, Nederland - Parking and Birds in the morning"
		],
		[
			"aporee_70310_81948",
			"23112025ZoomABCD.mp3",
			"Andernach, Rhineland-Palatinate, Germany - Bird feeding, birds and lunch bel"
		],
		[
			"aporee_70332_81995",
			"20251116172231MSRAW.mp3",
			"Logone Oriental, Chad - Winter bird song in Badila"
		],
		[
			"aporee_56775_64942",
			"Nightingale20220507152551.mp3",
			"Gustav-Meyer-Allee 1, 13355 Berlin, Deutschland - Nightingale in the park"
		],
		[
			"aporee_56765_64932",
			"swindalebirds.mp3",
			"Swindale Ln, Penrith CA10 2RP, UK - Birds, Swindale"
		],
		[
			"aporee_56776_64943",
			"AmidonierBirdswav.mp3",
			"113 Rue des Amidonniers, 31000 Toulouse, France - Amidonniers Birds"
		],
		[
			"aporee_56794_64963",
			"2205061145ParcDudenparaktswrenrobintitsblkcapwrenedit.mp3",
			"Gabriel Faurélaan 1, 1190 Vorst, Belgium - Green parakeets, blackcaps, springtime birds in"
		],
		[
			"aporee_56920_65105",
			"thrushnightingale.mp3",
			"Utena, Lithuania, thrush nightingale"
		],
		[
			"aporee_56948_65135",
			"20220528MatinValdePoixoiseauxbinaural.mp3",
			"Poix-Saint-Hubert, 6870 Saint-Hubert, Belgique - Morning birds, cars, train and river."
		],
		[
			"aporee_56958_65146",
			"20220527Foretoiseauxventbinaural.mp3",
			"272C+32 Libin, Belgique - Birds and wind"
		]
	],
	[
		[
			"aporee_20708_24036",
			"SoundMap2013112634.mp3",
			"Huangpu District ,Shanghai - Line 10 (Shanghai Metro)"
		],
		[
			"aporee_20612_23939",
			"SoundMap2013112354.mp3",
			"Jing'an District,Shanghai - Line 2(Shanghai Metro)"
		],
		[
			"aporee_20746_24076",
			"SoundMap201311302.mp3",
			"Huangpu District ,Shanghai - Line 10 (Shanghai Metro)"
		],
		[
			"aporee_20834_24180",
			"DFmetroaporee.mp3",
			"Metro, Mexico City, Federal District, Mexico - vagonero del metro"
		],
		[
			"aporee_66366_76733",
			"20250126TonndorfunterdBrcke.mp3",
			"Sonnenweg 11, 22045 Hamburg, Deutschland - Trains and cars at a sunday evening"
		],
		[
			"aporee_66479_76868",
			"NagasakiTramAmbulance.mp3",
			"Oura Cathedral, 2 Matsugaemachi, Nagasaki, 850-0921, Japan - Tram & Ambulance"
		],
		[
			"aporee_66471_76857",
			"2405102131BerlinKreuzbergUBfMoritzplatzklassischeMusik.mp3",
			"Subway station Moritzplatz, Kreuzberg, Berlin, Germany - Classical music in the subway sta"
		],
		[
			"aporee_47281_53724",
			"PassantePortaVittoria.mp3",
			"Milano Porta Vittoria - Train coming into the underground station of Porta Vittoria"
		],
		[
			"aporee_47366_53822",
			"TrainstationNovaGoricaDeparturetoBohinjskaBistrica.mp3",
			"Nova Gorica, 5000 Nova Gorica, Slovenija - Train station Nova Gorica Departure to Bohinjsk"
		],
		[
			"aporee_47510_53985",
			"STE00820200206215230.mp3",
			"6100 Airport Blvd, Austin, TX 78752, USA - Red Line Train Passby"
		],
		[
			"aporee_47441_53913",
			"LocaltrainLjubljanaOpcineITtrainstationSeanaat1001.mp3",
			"Skladiščna ulica 1, 6210 Sežana, Slovenija - Local train Ljubljana - Opcine IT, trainstati"
		],
		[
			"aporee_47553_54031",
			"bahnhofmanheim100220.mp3",
			"Mannheim Hbf, Willy-Brandt-Platz 17, 68161 Mannheim, Deutschland - platform announcementss"
		],
		[
			"aporee_47534_54010",
			"Regional20train20Trieste2020Ljubljana2C20train20station20SeC5BEana20at2093A57.mp3",
			"Skladiščna ulica 1, 6210 Sežana, Slovenija - Train stop and departure"
		],
		[
			"aporee_47553_54032",
			"bahnhofmanheimzwei100220.mp3",
			"Mannheim Hbf, Willy-Brandt-Platz 17, 68161 Mannheim, Deutschland - main station trains del"
		],
		[
			"aporee_47577_54057",
			"bridgeoverhighway.mp3",
			"A14, Lithuania, railway bridge over highway"
		],
		[
			"aporee_47677_54187",
			"A10001cherkasskay00000000.mp3",
			"ул. 50-летия ВЛКСМ, 35, Челябинск, Челябинская обл., Россия, 454025 - Morning, traffic, ca"
		],
		[
			"aporee_59978_68884",
			"pondySermon.mp3",
			"132, South Boulevard, Near Railway Station, MG Road Area, Puducherry, 605001, Inde - Basil"
		],
		[
			"aporee_60208_69152",
			"Pondigare.mp3",
			"Puducherry (Pondicherry), South Boulevard, Colas Nagar, Puducherry, 605001, Inde - Gare de"
		],
		[
			"aporee_60259_69211",
			"AMBTranmetroRomefromPiramidetoColosseowalkingtowardstheexitmay132023.mp3",
			"Piazza del Colosseo, 21, 00184 Roma RM, Italy - From metro Piramide to Colosseo"
		]
	],
	[
		[
			"aporee_60903_70005",
			"WFPTrains.mp3",
			"Gravel Bar Meramec River, Wildwood, Missouri, USA - WFP Trains"
		],
		[
			"aporee_60981_70105",
			"vidacafe.mp3",
			"Carrer de Feliu i Codina, 22, 08031 Barcelona, Hiszpania - Vida Cafe"
		],
		[
			"aporee_61003_70128",
			"whistler.mp3",
			"Carrer del Rosari, 1, 03517 Beniardà, Alicante, Hiszpania - Cafe ambience"
		],
		[
			"aporee_60988_70112",
			"marcela.mp3",
			"C/ de Sant Pau, 65, 08001 Barcelona, Hiszpania - Bar Marsella"
		],
		[
			"aporee_61449_70676",
			"CahorsmarchLR.mp3",
			"Compostelle autrement, Pl. Jean Jacques Chapou, 46000 Cahors, France - Cahors market"
		],
		[
			"aporee_61632_70884",
			"MerchdeSeteLR.mp3",
			"32 Av. Victor Hugo, 34200 Sète, France - The Market"
		],
		[
			"aporee_61895_71213",
			"AlmabtriebHippachAT20231016112732.mp3",
			"Hippach Cafe Kröll, 6283 Hippach, Österreich - Almabtrieb"
		],
		[
			"aporee_61883_71198",
			"Cafe91023.mp3",
			"Cafe, Malvern, UK"
		],
		[
			"aporee_61924_71244",
			"AMBMrktstereoAugust272023walkinsidemarketvendorsmusictvconversations.mp3",
			"Av Bugambilias 88, Granjas Laguleña, 72580 Puebla, Pue., Mexico - Zapata Market"
		],
		[
			"aporee_30446_35035",
			"WALKBirobidzhanmarketatclossingtimeBINe.mp3",
			"Birobidzhan, Jewish Autonomous Region, Russia - Market at closing time - Soundwalk"
		],
		[
			"aporee_30424_35011",
			"readymade.mp3",
			"Cafe, Leninsky 57, Moscow, Russia - ReadyMade"
		],
		[
			"aporee_31082_35727",
			"Relaxedvillagesquare.mp3",
			"Villars-sur-Var, France - Relaxed weekend café ambience"
		],
		[
			"aporee_31486_36177",
			"1603090380murciaestaciondetren.mp3",
			"Murcia, Murcia, Spain - bar of the train station"
		],
		[
			"aporee_31624_36332",
			"mar232016715pmBLGrille44.mp3",
			"12951 Pleasanton Hwy., Bear Lake, MI 49614 - Restaurant Interior as Snow Descends"
		],
		[
			"aporee_31842_36569",
			"marco.mp3",
			"San Marco, 30100 Benátky, Itálie - cafe music and people"
		],
		[
			"aporee_31944_36681",
			"caramel2.mp3",
			"Тель-Авив, Израиль - Carmel Market"
		],
		[
			"aporee_32557_37433",
			"Colaenergie.mp3",
			"Porte de Clignancourt, 75018 Paris, France - Cola Energie Café"
		],
		[
			"aporee_33246_38229",
			"sargaceirosdaapulia.mp3",
			"Sargaceiros - Apúlia, Portugal - Sargaceiros market"
		],
		[
			"aporee_33249_38232",
			"apuliamarket.mp3",
			"Apúlia, Portugal - Seller at the market"
		],
		[
			"aporee_33362_38369",
			"BusinessLunchCafeBeerfest.mp3",
			"Gintovta 1, Minsk, Belarus - Lunch in cafe Beerfest"
		],
		[
			"aporee_13080_15310",
			"BABoijmansvanBeuningenRestaurant18Maart2012.mp3",
			"Museum Boijmans van Beuningen, Rotterdam, Nederland - Museum Restaurant"
		],
		[
			"aporee_13253_15488",
			"RialtoFishMarket.mp3",
			"Venice, Italy - Fish Market"
		],
		[
			"aporee_13440_15690",
			"jason.mp3",
			"East Village, Calgary, AB, Canada - seafood market conversation"
		],
		[
			"aporee_13506_15758",
			"TunisSouksFreitagsmarktanMoschee.mp3",
			"Bab El Jazira, Tunis, Tunesien - tunis, friday market at mosquee sidi el bechir"
		],
		[
			"aporee_13524_15776",
			"TunisCafeRadio.mp3",
			"Souks, Tunis, Tunesien - tunis, cafe, radio"
		],
		[
			"aporee_13635_15905",
			"SchiltachMarktplatzBrunnenmitKindern.mp3",
			"Schiltach, Deutschland - Schiltach, Market Place, Fountain"
		],
		[
			"aporee_13771_16072",
			"outsidecafereceptionatBeercaves.mp3",
			"Beer, Devon, UK - outside cafe/reception at Beer caves"
		]
	],
	[
		[
			"aporee_28704_33071",
			"CreakingEscalatorJuly142015.mp3",
			"Zuidwal, Den Haag, Nederland - Creaking Escalator"
		],
		[
			"aporee_30793_35416",
			"Machine20room20sondwalk20at20Queens.mp3",
			"Belfast, Belfast, Reino Unido - Soundwalk in a machine room"
		],
		[
			"aporee_32006_36756",
			"yachtscontact835.mp3",
			"Kos, Greece, metallic construction"
		],
		[
			"aporee_33279_38267",
			"RobinsandBuildingsite.mp3",
			"River Kennet Reading, UK - Robins and Building Construction"
		],
		[
			"aporee_33291_38282",
			"LS114183.mp3",
			"Burniston, UK - Stationary Engine ... Burniston and District Fair ..."
		],
		[
			"aporee_33587_38647",
			"StLukes1609251213.mp3",
			"St. Luke's Hospital, Milwaukee, WI, USA - elevator"
		],
		[
			"aporee_66247_76596",
			"ringingcoffee.mp3",
			"Szwedzka 6A, 61-285 Poznan, Poland - ringing cups near coffee machine"
		],
		[
			"aporee_66447_78829",
			"2505141621BerlinFriedrichshainShipotelKaffeemaschine.mp3",
			"Shipotel, Friedrichshain, Berlin, Germany - Coffee machine"
		],
		[
			"aporee_66486_76877",
			"0011543Jackdawsflockingtalltreesbycanalworksndsdogvoiceshammeringdistdrillingfootstepsdogcallingclapping4pmchimesnrPolishPostOfficeMuseumedit.mp3",
			"Jackdaws flocking in winter trees, distant construction, people & dogs, Park dla psów Imie"
		],
		[
			"aporee_66910_77418",
			"20250324GaredeNamurEarsightbinauralZoomF302Ascenseurpuisquai.mp3",
			"Pl. de la Station 1, 5000 Namur, Belgique - Elevator down to the platform"
		],
		[
			"aporee_67037_77564",
			"oldfactoryAletlesbains.mp3",
			"26 Bis Rue Nicolas Pavillon, 11580 Alet-les-Bains, France - old factory"
		],
		[
			"aporee_67156_77692",
			"001120108V.mp3",
			"日本、〒241-0815 神奈川県横浜市旭区中尾１丁目１ - cyclic female voice from ticket machine"
		],
		[
			"aporee_67351_77937",
			"121202003.mp3",
			"日本、〒231-0062 神奈川県横浜市中区桜木町１丁目１ - Escalator for subway"
		],
		[
			"aporee_67537_78184",
			"2503101308BerlinDahlemThielparkBaustelle.mp3",
			"Thielpark, Dahlem, Berlin, Germany - Construction work, birds, subway"
		],
		[
			"aporee_67539_78186",
			"202511Mo03101526GrunewaldseeBerlin.mp3",
			"Grunewald, Berlin, Deutschland - Conversation, birds, far construction work"
		],
		[
			"aporee_50100_57159",
			"menatworkataconstructionsite2606202020200705172959.mp3",
			"Via Fontesecco, 32, 67100 LAquila AQ, Italia - men at work at a construction site-2"
		],
		[
			"aporee_50609_57707",
			"EscalatorsGalFa.mp3",
			"41 Boulevard Michelet, 13008 Marseille, France - Take a three-story escalator to the Galer"
		],
		[
			"aporee_50617_57715",
			"Aglonaconstruction.mp3",
			"Aglona, Latvia, metallic construction at basilica"
		],
		[
			"aporee_50739_57865",
			"Mazurasziedimas1.mp3",
			"Antalgė, Lithuania, sculpture Travelling Pot Making Machine"
		],
		[
			"aporee_51656_58955",
			"fossilforestwithbuildingsitesounds.mp3",
			"17 Oneills Avenue, Takapuna, Auckland 0622, New Zealand - intertidal zone with constructio"
		],
		[
			"aporee_51783_59148",
			"704eUNIKRAKOWDekertadistantconstruction2101090016.mp3",
			"Dekerta 2, Kraków, Poland - (704 UNI) Distant construction site"
		],
		[
			"aporee_51783_73334",
			"1052ABKRAKOWbirdsconstructiontracks230526at0915.mp3",
			"Dekerta 2, Kraków, Poland - 1052 birds, construction"
		],
		[
			"aporee_51783_60483",
			"755eUNIKRAKOWDekertawindowmorningconstructionatmo2104140083.mp3",
			"Dekerta 2, Kraków, Poland - (755 UNI) Construction site closing in"
		],
		[
			"aporee_51840_59206",
			"LidlStatybuTvoraRingaudai20201230.mp3",
			"Margirio g. 1c, Ringaudai, Lithuania - Construction site wire fence"
		],
		[
			"aporee_19114_22166",
			"Soundmap201308092.mp3",
			"Taipei City,Taiwan - Construction beat sound"
		],
		[
			"aporee_19211_22300",
			"SoundMap2013081413.mp3",
			"Fugang - Abandoned factory"
		]
	],
	[
		[
			"aporee_66597_77004",
			"2407091532ManhattanBusTerminalUBahnPfeifender.mp3",
			"Port Authority Bus Terminal subway station, Manhattan, New York, NY, USA - Music and train"
		],
		[
			"aporee_66566_76972",
			"2407061259ManhattanUBfColumbusCircleKlavier.mp3",
			"Columbus Circle subway station, Manhattan, New York, NY, USA - Piano ambience"
		],
		[
			"aporee_66706_77143",
			"2202231006approachingsirensvbassytrffcdistgrtitswdpkrclsblkbrdgrnfnchraspplanecrowsedit.mp3",
			"St. Elisabeth II cemetery audio stream February 23, 2022, Wollankstraße 85, 13359 Berlin,"
		],
		[
			"aporee_66878_77374",
			"2104171849blkbrdgswdpkrphsntmovementsdistpcockclschfinchbtrnwingsphsntweetedit.mp3",
			"Fen Covert beside the woodland pool, audio stream April 17/18 2021, 7JW5+PF Halesworth, UK"
		],
		[
			"aporee_66878_77378",
			"210418052105452gswdpkrsclscrowsmagpiwdpgnwrensblkcapducktakeoffnicerhythmsedit.mp3",
			"Fen Covert beside the woodland pool, audio stream April 17/18 2021, 7JW5+PF Halesworth, UK"
		],
		[
			"aporee_67357_78051",
			"2503150903morerainlgrebecityrumblewdpkrdrumdoggrtitvoicesplanecootedit.mp3",
			"Fauler See audio stream, mid March 2025, Berlin-Weissensee, Am Faulen See, 13088 Berlin, G"
		],
		[
			"aporee_67528_78168",
			"SeikaGirlsMarchingBandConvergingonaRhythmMASTER.mp3",
			"7 Kamikawabatamachi, Hakata Ward, Fukuoka, 812-0026, Japan - Seika Girls Highschool Marchi"
		],
		[
			"aporee_67588_78240",
			"StraenmusikerVogelMenschenVerkehrPassantenSchiffHafenHafenhalle.mp3",
			"Karaköy, Müeyyetzade, 34425 Beyoğlu/İstanbul, Türkei - Beautiful street musicians, little"
		],
		[
			"aporee_67594_78246",
			"2504121051GterslohStadtbibliothekKlavier.mp3",
			"Public Library, Gütersloh, Germany - Piano"
		],
		[
			"aporee_67596_78248",
			"2504121203GterslohBerlinerStrAkkordeon.mp3",
			"Berliner Straße, Gütersloh, Germany - Accordion"
		],
		[
			"aporee_67604_78256",
			"Bergamoairportpiano04271850.mp3",
			"Orio al Serio BG, Italy, piano in airport waiting hall"
		],
		[
			"aporee_48283_54917",
			"musiquefetederniersoirtinos.mp3",
			"Unnamed Road, Koumaros 842 00, Greece - live greek band playing in the main street of Koum"
		],
		[
			"aporee_48583_55308",
			"CONFINEMENT01RUEPETITGROUPESOUTIENAUXSOIGNANTS20HCONCERTDECASSEROLLESTROMPETTEVIOLONAPPLAUDISSEMENTSVOIXDISCUSSSIONSMARSEILLAISERIPCHANTEURCHRISTOPHE.mp3",
			"24 Rue Edmond Nocard, 94700 Maisons-Alfort, France - Coronavirus Covid 19 Street Concert T"
		],
		[
			"aporee_49116_55968",
			"7kistmuziek402.mp3",
			"Malecón Maldonado 243, Iquitos 16002, Peru - music @"
		],
		[
			"aporee_49902_56911",
			"1529AlteaSpain.mp3",
			"Music lesson at Altea, Hiszpania - (29) BI Music lesson"
		],
		[
			"aporee_50144_57217",
			"202007051625wakibandcilaos.mp3",
			"7 Rue Wenceslas Riviere, Réunion - ORCHESTRE WAKI BAND CILAOS"
		],
		[
			"aporee_50326_57406",
			"1Ghanakidsdrummen1.mp3",
			"Agblor Link, Keta, Ghana - kids making fun and music part one"
		],
		[
			"aporee_50326_57407",
			"2Ghanakidsdrummen2.mp3",
			"Agblor Link, Keta, Ghana - Childeren in Keta making fun and music part 2"
		],
		[
			"aporee_15090_17606",
			"drums.mp3",
			"251台灣新北市淡水區中興里 - drums group were practicing for a festival"
		],
		[
			"aporee_15195_17724",
			"LS110992.mp3",
			"Sofia, street noise and musicians III - street noise and musicians III"
		],
		[
			"aporee_15196_17725",
			"LS110987.mp3",
			"Sofia, street noise and musicians I - street noise and musicians I"
		],
		[
			"aporee_15206_17739",
			"saibabatemplereligiouspractice.mp3",
			"Khirki, New Delhi, Delhi, India - Religious ceremony music at Sai Baba temple in Khirki"
		],
		[
			"aporee_16721_19462",
			"T220Blackbird.mp3",
			"Háaleiti, Reykjavik, Iceland - The rock band and the singer"
		],
		[
			"aporee_16691_19393",
			"Heebner15pm.mp3",
			"University of Colorado Boulder, 2055 Regent Drive, Boulder, CO 80302, USA - Sounds from th"
		],
		[
			"aporee_16901_19686",
			"lokygrtnhappybirthdy.mp3",
			"Neukölln, Berlin, Germany - Happy Birthday and other Turkish music, Loky Garten restaurant"
		],
		[
			"aporee_17450_20305",
			"LS111112cut.mp3",
			"Busker Boy, Pozorišni trg, Novi Sad, Serbia - Busker Boy"
		]
	],
	[
		[
			"aporee_40248_46006",
			"03camminataparcobambinieanzianiconsolidated.mp3",
			"Piazza IV Novembre, 11, 60030 Serra De Conti AN, Italia - Old men and children"
		],
		[
			"aporee_40640_46411",
			"metallicgates.mp3",
			"Utena, Lithuania, metallic football gates"
		],
		[
			"aporee_41080_46877",
			"BasketballPlayground.mp3",
			"Pflügerstraße 72, 12047 Berlin, Germany - Basketball Court and Childrens Playground"
		],
		[
			"aporee_41274_47091",
			"Kinderenspeleninspeeltuin.mp3",
			"Voordijk 1, 1391 VV Abcoude, Netherlands - Children playing at local playground"
		],
		[
			"aporee_41314_78053",
			"AbcoudeBaarslagstraatPannaveldjeavondBinauraal.mp3",
			"Baarslagstraat 4, 1391 VL Abcoude, Netherlands - Local Football court_evening_spring"
		],
		[
			"aporee_41542_47374",
			"clappers.mp3",
			"Tokyo, Koto - children excercise"
		],
		[
			"aporee_42160_48061",
			"Comedor.mp3",
			"Calle Marx, 2, 28049 Madrid, España - School cafeteria"
		],
		[
			"aporee_13642_15912",
			"repeticija.mp3",
			"Utena, Lithuania, rehearshal at school"
		],
		[
			"aporee_13312_15548",
			"120417thecrossingofhollanernostrandradnotimiklosstr.mp3",
			"XIII. kerület, Budapest, Magyarország - Budapest 13th district music school"
		],
		[
			"aporee_14068_16396",
			"trolis.mp3",
			"Utena, Lithuania, a event for children"
		],
		[
			"aporee_14314_16660",
			"STE019.mp3",
			"Praça da Jaqueira - Jaqueira, Recife - PE, Brasil - Playground"
		],
		[
			"aporee_14699_17140",
			"ptacianezkaedit.mp3",
			"Prague 2, Czech Republic - children playground Na výtoni"
		],
		[
			"aporee_14723_17168",
			"TarantoSonoraZ2D03Biciletteinpiazzasanmartino.mp3",
			"Taranto, Province of Taranto, Italy - Children biking around us"
		],
		[
			"aporee_14724_17169",
			"TarantoSonoraZ3PiazzaSanMartinobimbiecampane.mp3",
			"Taranto, Province of Taranto, Italy - Children curious about us, our friends and the sound"
		],
		[
			"aporee_15187_17714",
			"BrightonBeachSwings.mp3",
			"Brighton Beach, Playground, Brooklyn NY, USA - Walking On the Boardwalk Past Brighton Play"
		],
		[
			"aporee_15159_17685",
			"1210280062.mp3",
			"Linarolo, Italy - football match"
		],
		[
			"aporee_15332_17868",
			"mokyklosradijas.mp3",
			"Lithuania, Vilnius, a school radio"
		],
		[
			"aporee_16687_19388",
			"dudleyfile9345.mp3",
			"University Hill, Boulder, CO 80302, USA - Playground"
		],
		[
			"aporee_54317_62135",
			"14051757byplaygrndatmoshelicopterdist6pmbellssirenedit20210901220222.mp3",
			"Berolinastraße 28, 10178 Berlin, Germany - Atmosphere by playground amongst exDDR apartmen"
		],
		[
			"aporee_54362_62184",
			"14211635AtmosJacobystrplygrndsirenedit.mp3",
			"Beside the playground, Jacobystraße 1, 10179 Berlin, Germany - Beside the playground and t"
		],
		[
			"aporee_55319_63216",
			"ballkick.mp3",
			"ул. Комитетский Лес, 15, Королёв, Московская обл., Россия, 141067 - kicking the ball on th"
		],
		[
			"aporee_55458_63394",
			"FrameworkAfieldIITagawaPipes.mp3",
			"15-20 Itamachi, Tagawa, Fukuoka 825-0015, Japan - School Children Playing Bamboo Flutes"
		],
		[
			"aporee_55477_63417",
			"20220122MatchdeFootJettePCMD100Wide.mp3",
			"Stade du Heymbos, 1090 Jette, Belgique - Football match ambience"
		]
	],
	[
		[
			"aporee_69447_80845",
			"380marches.mp3",
			"Escalier des Géants, Bastille, Grenoble, 38000, France - 380 marches / steps"
		],
		[
			"aporee_69224_80442",
			"0031516Woodenheartsonrailingsblowinginstrongwindedit.mp3",
			"In memory of Dad; wooden hearts blow in strong winds, South Denes Road, Gorleston-on-Sea,"
		],
		[
			"aporee_69857_81339",
			"251003009.mp3",
			"Limburg an der Lahn, Hessen, Deutschland - ICE Tunnel"
		],
		[
			"aporee_69818_81293",
			"RaftingLoisirBasedelaJonctionSteps.mp3",
			"Genève, Genève, Suisse - Rafting Loisirs Base de la Jonction - Steps"
		],
		[
			"aporee_70250_81853",
			"20251116PlaceLoixbulleverreroutehumideearsightbinaural.mp3",
			"Place Loix, Saint-Gilles, Bruxelles-Capitale, Belgique - Raiy day glass container"
		],
		[
			"aporee_70353_82019",
			"ElisaBonifaciolaboratorioVetri.mp3",
			"Cuorgnè, Piemonte, Italia - Canavesound: Artisanal glass processing laboratory / Laborator"
		],
		[
			"aporee_70313_81966",
			"Exidiopsiseffusa11211610.mp3",
			"Naujasodis, Lithuania, hair ice melting"
		],
		[
			"aporee_70609_82344",
			"iceonVyzuona202601011500.mp3",
			"Vyzuoneles, Lithuania, ice on river"
		],
		[
			"aporee_70652_82390",
			"aereoportdallas2026010570328AM.mp3",
			"gate A11 Dallas Fort Worth International Airport, Texas, United States - waiting at the ai"
		],
		[
			"aporee_70708_82450",
			"kra2.mp3",
			"Orkowo, gmina Śrem, województwo wielkopolskie, Polska - floating ice on the river"
		],
		[
			"aporee_52537_60034",
			"raininicesheetcontact.mp3",
			"Utena, Lithuania, rain on a sheet of ice"
		],
		[
			"aporee_52662_60173",
			"Dawnhitsthefrozenlake2occasions.mp3",
			"얼음된 호수 위에 겨울 일출_dawn hits the frozen lake ice"
		],
		[
			"aporee_52672_60183",
			"depuislecafeavecchienetouvriermetal.mp3",
			"Laâssilat, Maroc - Ambiance de café et ouvriers travaillant le métal"
		],
		[
			"aporee_52879_60413",
			"movingsmalliciclesonlakehydro.mp3",
			"lake Alausas, Lithuania, small pieces of ice"
		],
		[
			"aporee_52878_60412",
			"iceonthelakeAlausashydro1.mp3",
			"lake Alausas, Lithuania, ice"
		],
		[
			"aporee_52885_60428",
			"606ORTFANGERSthrowingoutbottlesonasquareatCollegialeStMartin190823001.mp3",
			"Collégiale Saint-Martin, Angers, France - (606) Throwing out glass bottles"
		],
		[
			"aporee_52915_60467",
			"TESTSPAContMicNaMreziAUDIO.mp3",
			"Hlevnik 12, 5212 Dobrovo v Brdih, Slovenia - Bees Recordings in the Beehive Through The Me"
		],
		[
			"aporee_52972_60536",
			"HAMELNICESNOWSonoquilibriumWinterAdventures.mp3",
			"Walter-von-Selve-Straße 6, 31789 Hameln, Germany_ICE & SNOW Sound Recordings - ICE & SNOW"
		],
		[
			"aporee_52973_60537",
			"HAMELNFLAGWIRESSoundsOfMetalFlagWires.mp3",
			"Kuhbrückenstraße 18, 31785 Hameln, Germany_FLAG WIRES (Sounds Of Metal Flag Wires) - FLAG"
		],
		[
			"aporee_19875_23127",
			"metalfance.mp3",
			"Lisbon, Rua da Saudade, - metal sheet fence"
		],
		[
			"aporee_20353_23674",
			"SoundMap2013110712.mp3",
			"Lotung Poh-Ai Hospital,Yilan County - At the hospital gate"
		],
		[
			"aporee_20456_23779",
			"churchdooropeningandbell.mp3",
			"Portesham, Dorset, UK - church door and bells"
		],
		[
			"aporee_20477_23800",
			"SoundMap2013112119.mp3",
			"Lujiazui,Pudong New Area - Follow the footsteps"
		],
		[
			"aporee_21087_24506",
			"uz.mp3",
			"Utena district municipality, Lithuania - ice"
		],
		[
			"aporee_21471_24978",
			"contactFence1.mp3",
			"Portesham, Dorset, UK - Wire Fence"
		],
		[
			"aporee_62969_72433",
			"swampunderice.mp3",
			"Utena, Lithuania, swamp under ice"
		],
		[
			"aporee_62853_72309",
			"231208gelateriatroppobuonoore1523.mp3",
			"Via Cristoforo Colombo, 17, 54100 Massa MS, Italia - Veranda of an ice cream shop"
		]
	],
	[
		[
			"aporee_53385_60996",
			"torfowisko02.mp3",
			"Zielonka Forest, Poland - Frog alarm - Trojanka Springs"
		],
		[
			"aporee_53383_60994",
			"torfowisko01.mp3",
			"Puszcza Zielonka Landscape Park, Trojanka Springs - Frogs - peat bog alarm"
		],
		[
			"aporee_53419_61060",
			"FreyaFrog7319.mp3",
			"Storm Freya Hits a Frog, Barnards Green, Worcestershire, UK - Freya-Frog"
		],
		[
			"aporee_53601_61260",
			"Trainsfrogsbirds.mp3",
			"Broekkade 8, 3125 KA Schiedam, Netherlands - Trains , frogs, birds"
		],
		[
			"aporee_53619_61281",
			"greenfrogs20210605210837.mp3",
			"Pilveliai, Lithuania, pool frogs"
		],
		[
			"aporee_53682_61360",
			"130621beesViaTorricelliVerona.mp3",
			"Via Evangelista Torricelli, 67, 37136 Verona VR, Italia - Bees on the old railway"
		],
		[
			"aporee_53693_61374",
			"seagulsandfrogs.mp3",
			"Суздаль, Владимирская обл., Россия, 601293 - Black-headed gulls and frogs"
		],
		[
			"aporee_53932_61653",
			"20120503T086MOANINGFROGRottnestIsland20Uhr04.mp3",
			"926 Temeraire Rd, Rottnest Island WA 6161, Australien - Sounds of Moaning Frogs and Paradi"
		],
		[
			"aporee_53933_61654",
			"20120503T089MOANINGFROGRottnestIsland20Uhr33.mp3",
			"Geordie Bay Rd, Rottnest Island WA 6161, Australien - Sounds of Moaning Frogs and Paradise"
		],
		[
			"aporee_53935_61656",
			"20120511T200AmbhibSpecKalbarri19Uhr05.mp3",
			"25 Anchorage Ln, Kalbarri WA 6536, Australien - Frogs after sunset 2"
		],
		[
			"aporee_53936_61657",
			"20120511T204AmbhibSpecKalbarri19Uhr11.mp3",
			"25 Anchorage Ln, Kalbarri WA 6536, Australien - Frogs after sunset"
		],
		[
			"aporee_20041_23336",
			"cicadasvalesilencio.mp3",
			"Parque Vale do Silêncio, 1800 Lisbon, Portugal - Summer cicadas"
		],
		[
			"aporee_20064_23366",
			"13101700LastCricket12401648320.mp3",
			"Rijeka, Croatia - Last Crickets"
		],
		[
			"aporee_20698_24025",
			"FrogsAtEnd.mp3",
			"Ubud, Gianyar, Bali, Indonesia - Balinese Tree Frogs in the Rain"
		],
		[
			"aporee_21610_25594",
			"05Bienen.mp3",
			"Langel, Köln, Deutschland - Bienen im März / Bees in march"
		],
		[
			"aporee_21610_26458",
			"Bienen20140329.mp3",
			"Langel, Köln, Deutschland - Bienen Ende März / Bees at the end of march"
		],
		[
			"aporee_22835_26502",
			"EssenWerdenRapsfeld.mp3",
			"Schuir, Essen, Deutschland - essen, canola field, bees, birds and plane"
		],
		[
			"aporee_22883_26578",
			"aydosglkurbaalar12.mp3",
			"Aydos Ormanı, 34882 Kartal/Istanbul Province, Turkey - Aydos Forest Lake - Frogs (Binaural"
		],
		[
			"aporee_22892_26587",
			"SoundMap201405045.mp3",
			"碧湖公園,Taipei City - Frogs sound"
		],
		[
			"aporee_45114_51256",
			"cicadaschorus.mp3",
			"Livadia, Andros, Greece - Cicadas chorus"
		],
		[
			"aporee_44578_50673",
			"1666francocastelofrogs.mp3",
			"Frangokatello Castle, Crete, frogs"
		],
		[
			"aporee_45358_51509",
			"Grillos19071010min.mp3",
			"Cecrea La Ligua - Hundreds of crickets (close recording)"
		],
		[
			"aporee_45364_51515",
			"NuitgrillonsmervaguesauloinbinauralSankenCos11Dx2ChacahuaMX130110.mp3",
			"Laguna Chacahua - Night in Chacahua, crickets and seawaves"
		],
		[
			"aporee_45599_51781",
			"07192019WesthuesCicadasLinnGrove.mp3",
			"River Rd. near Linn Grove, IN, 46740, USA - Cicadas on the Wabash River, River Rd. near Li"
		],
		[
			"aporee_45613_51796",
			"FROGS20190730173014.mp3",
			"Night Frogs - R. das Musas 3, 1990-113 Lisboa, Portugal - Night Frogs"
		],
		[
			"aporee_45616_51799",
			"beesinmeadow.mp3",
			"Utena, Lithuania, bees in thymes"
		],
		[
			"aporee_45692_51884",
			"Criquets2407191716.mp3",
			"Marangunićevo šetalište 5, 21000, Split, Croatie - Crickets in Split"
		]
	],
	[
		[
			"aporee_13662_15933",
			"02binknc.mp3",
			"Binckhorst, Laak, The Netherlands - Thursday harbour ambience"
		],
		[
			"aporee_13668_15939",
			"Scene01027e.mp3",
			"Binckhorst, Laak, The Netherlands - Dripping water"
		],
		[
			"aporee_13843_16152",
			"fountainandmandolin.mp3",
			"Prva gimnazija, Maribor, Slovenia - fountain and mandolin"
		],
		[
			"aporee_13846_16155",
			"dravahydro.mp3",
			"River Drava, Maribor, Slovenia - bridge fountain from underwater"
		],
		[
			"aporee_13846_16156",
			"dravaomni.mp3",
			"River Drava, Maribor, Slovenia - bridge fountain from the surface"
		],
		[
			"aporee_61171_70342",
			"2307250015S12.mp3",
			"Hauptstrasse 62, 4132 Muttenz, Švýcarsko - Fountain in muttenz"
		],
		[
			"aporee_61499_70738",
			"120230906192657.mp3",
			"1305 W Mt Royal Ave, Baltimore, MD 21217美国 - The sound of water from the fountain"
		],
		[
			"aporee_61561_70805",
			"antandrajaomni.mp3",
			"Veleikiai, Lithuania, the boat"
		],
		[
			"aporee_61633_70885",
			"maintenanceandrepairsboatcleaningLR.mp3",
			"Base Tabarly, Le Môle Saint-Louis, Accueil et voiliers, 34200 Sète, France - maintenance a"
		],
		[
			"aporee_61676_70933",
			"0032033runningwatersheeplessplanesdistcarsdistvoicesdistindustrialedit.mp3",
			"A running hillside stream at dusk, distant sheep, rising mist, 964H+54 Hope Valley, UK - A"
		],
		[
			"aporee_62755_75146",
			"082230240216AMraindropsarticulations.mp3",
			"Soundctuary Cappaduff, County Clare, Ireland - rain drops articulations"
		],
		[
			"aporee_62955_72415",
			"Helsingborgutanforthetivoli.mp3",
			"Hamntorget 2, 252 21 Helsingborg, Sverige - In the harbour towards the ferries"
		],
		[
			"aporee_62956_72416",
			"Helsingborghamntorg.mp3",
			"HENRY DUNKERS PLATS 1, 252 67 Helsingborg, Sverige - At a square close to the harbour"
		],
		[
			"aporee_33440_38467",
			"foutainUPL.mp3",
			"Bolton Hill, Baltimore, MD, USA - Monday Afternoon's Fountain"
		],
		[
			"aporee_33568_38611",
			"mondayseptember26th725amfountain.mp3",
			"Park Avenue Fountain, Baltimore, MD, USA - Fountain and Birds"
		],
		[
			"aporee_33834_38918",
			"valtis.mp3",
			"Stabulankiai., Lithuania, in the boat"
		],
		[
			"aporee_33912_39007",
			"KuopioHarbourBoatWavesNearHotel.mp3",
			"Kuopio, Finland - harbour-wave-boat-rhythm-play"
		],
		[
			"aporee_34249_39376",
			"0120161201232026.mp3",
			"Mid-Town Belvedere, Baltimore, MD, USA - Midnight Fountain"
		],
		[
			"aporee_34466_39626",
			"Tynehamstream.mp3",
			"Tyneham BH20, UK - Tyneham stream and woodland sounds"
		],
		[
			"aporee_34458_39617",
			"flitterbrookstreampunnettstownuk.mp3",
			"Punnetts Town, UK - Flitterbrook Stream, East Sussex"
		],
		[
			"aporee_34496_39657",
			"Fallingdropsofrainfromontocorrugatedironpunnettstownukcontactmic.mp3",
			"Punnetts Town, UK - Rain Drops Corrugated Iron Sheet"
		],
		[
			"aporee_34487_39647",
			"001NewForest.mp3",
			"Highland Water, Minstead, UK - Rain, stream, passing cyclists, child in the distance"
		],
		[
			"aporee_66878_77381",
			"21041805210728vclsblkcaptickshighpitchedtonesclsdetailshoppingedit.mp3",
			"Fen Covert beside the woodland pool, audio stream April 17/18 2021, 7JW5+PF Halesworth, UK"
		],
		[
			"aporee_66878_77380",
			"21041805210630vclsphsntmurmursdensespeciesblkcapwdpgnchfchfbitrntrafficloudsngthrshedit.mp3",
			"Fen Covert beside the woodland pool, audio stream April 17/18 2021, 7JW5+PF Halesworth, UK"
		],
		[
			"aporee_67016_77542",
			"240MunicipalRdSMacharApr420250020drippyexcerptbinaural.mp3",
			"240 Municipal Rd S, Dwight, ON P0A 1H0, Canada - Snow Dripping during early Spring in Mach"
		],
		[
			"aporee_67178_77717",
			"06fountaininthecitypark202504141721.mp3",
			"Parque Municipal de Barcelos, Portugal - fountain in the city park"
		],
		[
			"aporee_67178_77714",
			"04fountaininthecitypark202504141711.mp3",
			"Parque Municipal de Barcelos, Portugal - fountain in the city park"
		]
	],
	[
		[
			"loc-jukebox-125572-let-the-saviour-in",
			"jukebox-125572_let-the-saviour-in.mp3",
			"Let the Saviour in"
		],
		[
			"loc-jukebox-12559-gems-from-maid-in-america",
			"jukebox-12559_gems-from-maid-in-america.mp3",
			"Gems from Maid in America"
		],
		[
			"loc-jukebox-125602-the-last-rose-of-summer",
			"jukebox-125602_the-last-rose-of-summer.mp3",
			"The last rose of summer"
		],
		[
			"loc-jukebox-125611-sweet-miss-mary",
			"jukebox-125611_sweet-miss-mary.mp3",
			"Sweet Miss Mary"
		],
		[
			"loc-jukebox-125618-a-dream",
			"jukebox-125618_a-dream.mp3",
			"A dream"
		],
		[
			"loc-jukebox-125627-lend-me-your-aid",
			"jukebox-125627_lend-me-your-aid.mp3",
			"Lend me your aid"
		],
		[
			"loc-jukebox-125631-lend-me-your-aid",
			"jukebox-125631_lend-me-your-aid.mp3",
			"Lend me your aid"
		],
		[
			"loc-jukebox-125646-connais-tu-le-pays",
			"jukebox-125646_connais-tu-le-pays.mp3",
			"Connais-tu le pays?"
		],
		[
			"loc-jukebox-125653-aimez-moi",
			"jukebox-125653_aimez-moi.mp3",
			"Aimez-moi"
		],
		[
			"dersussedoktor",
			"Der süsse Doktor.mp3",
			"Der süsse Doktor: Du gleichst den Rosen"
		],
		[
			"derteufelistnichtmehrsoschofel",
			"Der Teufel ist nicht mehr so schofel.mp3",
			"Der Teufel ist nicht mehr so schofel"
		],
		[
			"DerVogelfngerBinIchJaLeonhardt",
			"Der Vogelfänger bin ich ja Leonhardt.mp3",
			"Der Vogelfänger Bin Ich Ja Leonhardt"
		],
		[
			"DerVogelhndlerVonMathieu",
			"Der Vogelhändler von Mathieu.mp3",
			"Der Vogelhändler Bariton Von Mathieu"
		],
		[
			"DessoirDieKnigeXB2809",
			"Dessoir xB 2809 entkn.mp3",
			"Die Könige (Peter Cornelius)"
		],
		[
			"DessoirSimeonXB2808",
			"Dessoir xB 2808.mp3",
			"Simeon (Peter Cornelius)"
		],
		[
			"destinn-043064",
			"Destinn 043064.mp3",
			"Traft ihr das Schiff im Meere an ?"
		],
		[
			"destinn-043070",
			"Destinn 043070.mp3",
			"Einsam in trüben Tagen"
		],
		[
			"destinn-a-5397-boheme",
			"Destinn A 5397 Boheme.mp3",
			"Quando m'en vo solette"
		],
		[
			"destinn-butterfly",
			"Destinn Butterfly.mp3",
			"Un bel di vedremo"
		],
		[
			"loc-jukebox-132391-home-to-our-mountains",
			"jukebox-132391_home-to-our-mountains.mp3",
			"Home to our mountains"
		],
		[
			"loc-jukebox-132386-non-penso-a-lei-non-penso-a-lei",
			"jukebox-132386_non-penso-a-lei-non-penso-a-lei.mp3",
			"Non penso a lei, Non penso a lei"
		],
		[
			"loc-jukebox-13240-my-little-dream-girl",
			"jukebox-13240_my-little-dream-girl.mp3",
			"My little dream girl"
		],
		[
			"loc-jukebox-132403-the-fisher-boy",
			"jukebox-132403_the-fisher-boy.mp3",
			"The fisher boy"
		],
		[
			"loc-jukebox-132407-stephanie-gavotte",
			"jukebox-132407_stephanie-gavotte.mp3",
			"Stephanie gavotte"
		],
		[
			"loc-jukebox-132409-parisienne",
			"jukebox-132409_parisienne.mp3",
			"Parisienne"
		],
		[
			"loc-jukebox-132408-massa-s-in-de-cold-cold-ground",
			"jukebox-132408_massa-s-in-de-cold-cold-ground.mp3",
			"Massa's in de cold, cold ground"
		],
		[
			"loc-jukebox-132410-o-lord-most-holy",
			"jukebox-132410_o-lord-most-holy.mp3",
			"O Lord, most holy"
		]
	],
	[
		[
			"american_negro_poetry_1811_librivox",
			"american_negro_poetry_20_various_64kb.mp3",
			"Claude McKay – If We Must Die (1919)",
			595e3,
			96160,
			1.3,
			10.12
		],
		[
			"american_negro_poetry_1811_librivox",
			"american_negro_poetry_20_various_64kb.mp3",
			"Claude McKay – If We Must Die (1919)",
			716e3,
			123840,
			1.25,
			13.53
		],
		[
			"american_negro_poetry_1811_librivox",
			"american_negro_poetry_20_various_64kb.mp3",
			"Claude McKay – If We Must Die (1919)",
			823e3,
			131200,
			1.3,
			14.5
		],
		[
			"american_negro_poetry_1811_librivox",
			"american_negro_poetry_20_various_64kb.mp3",
			"Claude McKay – If We Must Die (1919)",
			934e3,
			82480,
			1.36,
			8.47
		],
		[
			"trial_susan_b_anthony_mk_1407_librivox",
			"trialofsusanbanthony_16_anonymous_64kb.mp3",
			"Susan B. Anthony – Address on the right to vote (1873)",
			234e3,
			156960,
			1.27,
			17.69
		],
		[
			"trial_susan_b_anthony_mk_1407_librivox",
			"trialofsusanbanthony_16_anonymous_64kb.mp3",
			"Susan B. Anthony – Address on the right to vote (1873)",
			368e3,
			118e3,
			1.33,
			12.88
		],
		[
			"trial_susan_b_anthony_mk_1407_librivox",
			"trialofsusanbanthony_16_anonymous_64kb.mp3",
			"Susan B. Anthony – Address on the right to vote (1873)",
			629e3,
			60800,
			1.3,
			5.7
		],
		[
			"trial_susan_b_anthony_mk_1407_librivox",
			"trialofsusanbanthony_16_anonymous_64kb.mp3",
			"Susan B. Anthony – Address on the right to vote (1873)",
			67e4,
			88800,
			1.28,
			9.18
		],
		[
			"The_Mrs_Eleanor_Roosevelt_Program",
			"Mrs.EleanorRooseveltShow-400509YouthAndYouthOrganizations.mp3",
			"Eleanor Roosevelt – Youth (1940), sa voix",
			931e3,
			75200,
			1.24,
			7.44
		],
		[
			"The_Mrs_Eleanor_Roosevelt_Program",
			"Mrs.EleanorRooseveltShow-400509YouthAndYouthOrganizations.mp3",
			"Eleanor Roosevelt – Youth (1940), sa voix",
			989e3,
			134479,
			1.27,
			14.88
		],
		[
			"cry_indianwife_1202_librivox",
			"cryfromanindianwife_johnson_fs_64kb.mp3",
			"E. Pauline Johnson – A Cry From an Indian Wife",
			302e3,
			130400,
			1.28,
			14.38
		],
		[
			"cry_indianwife_1202_librivox",
			"cryfromanindianwife_johnson_fs_64kb.mp3",
			"E. Pauline Johnson – A Cry From an Indian Wife",
			729e3,
			123040,
			1.29,
			13.47
		],
		[
			"whattotheslaveisthefourthofjuly_2608_librivox",
			"fourthofjuly_02_douglass_64kb.mp3",
			"Frederick Douglass – Must I undertake to prove… (1852)",
			263e3,
			119120,
			1.34,
			13.03
		],
		[
			"whattotheslaveisthefourthofjuly_2608_librivox",
			"fourthofjuly_02_douglass_64kb.mp3",
			"Frederick Douglass – Must I undertake to prove… (1852)",
			361e3,
			83920,
			1.29,
			8.58
		],
		[
			"whattotheslaveisthefourthofjuly_2608_librivox",
			"fourthofjuly_02_douglass_64kb.mp3",
			"Frederick Douglass – Must I undertake to prove… (1852)",
			424e3,
			75840,
			1.3,
			7.58
		],
		[
			"whattotheslaveisthefourthofjuly_2608_librivox",
			"fourthofjuly_02_douglass_64kb.mp3",
			"Frederick Douglass – Must I undertake to prove… (1852)",
			877e3,
			147680,
			1.3,
			16.56
		],
		[
			"trial_susan_b_anthony_mk_1407_librivox",
			"trialofsusanbanthony_19_anonymous_64kb.mp3",
			"Matilda Joslyn Gage – The United States on Trial (1873)",
			23e4,
			151040,
			1.31,
			16.99
		],
		[
			"trial_susan_b_anthony_mk_1407_librivox",
			"trialofsusanbanthony_19_anonymous_64kb.mp3",
			"Matilda Joslyn Gage – The United States on Trial (1873)",
			813e3,
			164560,
			1.34,
			18.71
		],
		[
			"masterpieces_of_negro_eloquence_2010_librivox",
			"negroeloquence_11_dunbarnelson_64kb.mp3",
			"Frances Ellen Watkins Harper – The Great Problem to Be Solved (1875)",
			726e3,
			113280,
			1.25,
			12.21
		],
		[
			"masterpieces_of_negro_eloquence_2010_librivox",
			"negroeloquence_11_dunbarnelson_64kb.mp3",
			"Frances Ellen Watkins Harper – The Great Problem to Be Solved (1875)",
			812e3,
			156320,
			1.25,
			17.59
		],
		[
			"american_negro_poetry_1811_librivox",
			"american_negro_poetry_08_various_64kb.mp3",
			"W. E. B. Du Bois – A Litany of Atlanta (1906)",
			334e3,
			109680,
			1.25,
			11.76
		],
		[
			"american_negro_poetry_1811_librivox",
			"american_negro_poetry_08_various_64kb.mp3",
			"W. E. B. Du Bois – A Litany of Atlanta (1906)",
			1058e3,
			76160,
			1.34,
			7.66
		],
		[
			"world_i_live_in_0905_librivox",
			"worldilivein_01_keller_64kb.mp3",
			"Helen Keller – The World I Live In (1908)",
			353e3,
			92240,
			1.28,
			9.61
		],
		[
			"world_i_live_in_0905_librivox",
			"worldilivein_01_keller_64kb.mp3",
			"Helen Keller – The World I Live In (1908)",
			675e3,
			85040,
			1.35,
			8.78
		],
		[
			"vindication_woman_librivox",
			"vindication_00b_wollstonecraft_64kb.mp3",
			"Mary Wollstonecraft – A Vindication of the Rights of Woman (1792)",
			34e4,
			97440,
			1.26,
			10.24
		],
		[
			"vindication_woman_librivox",
			"vindication_00b_wollstonecraft_64kb.mp3",
			"Mary Wollstonecraft – A Vindication of the Rights of Woman (1792)",
			413e3,
			149200,
			1.28,
			16.73
		],
		[
			"anarchism_otheressays_0908_librivox",
			"anarchismotheressays_10_goldman_64kb.mp3",
			"Emma Goldman – The Tragedy of Woman's Emancipation",
			749e3,
			164960,
			1.3,
			18.72
		],
		[
			"anarchism_otheressays_0908_librivox",
			"anarchismotheressays_10_goldman_64kb.mp3",
			"Emma Goldman – The Tragedy of Woman's Emancipation",
			1001e3,
			76400,
			1.3,
			7.65
		],
		[
			"MarcusGarveySpeech1921",
			"marcus_garvey_speech_1921_64kb.mp3",
			"Marcus Garvey – Africa for the Africans (1921), sa voix",
			546e3,
			93760,
			1.84,
			9.88
		],
		[
			"MarcusGarveySpeech1921",
			"marcus_garvey_speech_1921_64kb.mp3",
			"Marcus Garvey – Africa for the Africans (1921), sa voix",
			1093e3,
			117920,
			1.25,
			12.79
		],
		[
			"snf107_2510_librivox",
			"snf107_chiefjoseph_meany_mtl_64kb.mp3",
			"Chief Joseph – I Will Fight No More Forever (1877)",
			199e3,
			129360,
			1.29,
			14.26
		],
		[
			"snf107_2510_librivox",
			"snf107_chiefjoseph_meany_mtl_64kb.mp3",
			"Chief Joseph – I Will Fight No More Forever (1877)",
			412e3,
			166400,
			1.34,
			18.94
		],
		[
			"snf107_2510_librivox",
			"snf107_chiefjoseph_meany_mtl_64kb.mp3",
			"Chief Joseph – I Will Fight No More Forever (1877)",
			563e3,
			90400,
			1.26,
			9.36
		],
		[
			"snf107_2510_librivox",
			"snf107_chiefjoseph_meany_mtl_64kb.mp3",
			"Chief Joseph – I Will Fight No More Forever (1877)",
			64e4,
			115680,
			1.24,
			12.5
		],
		[
			"masterpieces_of_negro_eloquence_2010_librivox",
			"negroeloquence_19_dunbarnelson_64kb.mp3",
			"Booker T. Washington – Atlanta Exposition Address (1895)",
			939e3,
			160960,
			1.25,
			18.17
		],
		[
			"masterpieces_of_negro_eloquence_2010_librivox",
			"negroeloquence_19_dunbarnelson_64kb.mp3",
			"Booker T. Washington – Atlanta Exposition Address (1895)",
			1079e3,
			91200,
			1.35,
			9.55
		],
		[
			"my_own_story_1411_librivox",
			"myownstory_05_pankhurst_64kb.mp3",
			"Emmeline Pankhurst – My Own Story: Rise Up Women",
			496e3,
			143440,
			1.31,
			16.04
		],
		[
			"my_own_story_1411_librivox",
			"myownstory_05_pankhurst_64kb.mp3",
			"Emmeline Pankhurst – My Own Story: Rise Up Women",
			942e3,
			105280,
			1.34,
			11.3
		],
		[
			"amelia-earhart-women-flying",
			"Amelia Earhart - Women Flying.mp3",
			"Amelia Earhart – Women Flying (1935), sa voix",
			107e3,
			141267,
			2.1,
			14.8
		],
		[
			"amelia-earhart-women-flying",
			"Amelia Earhart - Women Flying.mp3",
			"Amelia Earhart – Women Flying (1935), sa voix",
			905e3,
			178405,
			1.7,
			18.58
		],
		[
			"americanindianstories_2304_librivox",
			"americanindianstories_04_zitkalasa_64kb.mp3",
			"Zitkala-Sa – The Great Spirit",
			7e5,
			130080,
			1.36,
			14.42
		],
		[
			"americanindianstories_2304_librivox",
			"americanindianstories_04_zitkalasa_64kb.mp3",
			"Zitkala-Sa – The Great Spirit",
			853e3,
			98240,
			1.32,
			10.4
		],
		[
			"southern_horrors_1307_librivox",
			"southernhorrors_6_wells_64kb.mp3",
			"Ida B. Wells – Southern Horrors: Self-Help (1892)",
			238e3,
			83680,
			1.25,
			8.51
		],
		[
			"southern_horrors_1307_librivox",
			"southernhorrors_6_wells_64kb.mp3",
			"Ida B. Wells – Southern Horrors: Self-Help (1892)",
			37e4,
			136400,
			1.34,
			15.19
		],
		[
			"my_own_story_1411_librivox",
			"myownstory_00_pankhurst_64kb.mp3",
			"Emmeline Pankhurst – My Own Story (1914)",
			477e3,
			124e3,
			1.29,
			13.59
		],
		[
			"my_own_story_1411_librivox",
			"myownstory_00_pankhurst_64kb.mp3",
			"Emmeline Pankhurst – My Own Story (1914)",
			575e3,
			73280,
			1.32,
			7.28
		],
		[
			"nonfiction017_librivox",
			"snf017_declarationofsentiments_stanton_mab_64kb.mp3",
			"Elizabeth Cady Stanton – Declaration of Sentiments (1848)",
			311e3,
			139840,
			1.25,
			15.53
		],
		[
			"nonfiction017_librivox",
			"snf017_declarationofsentiments_stanton_mab_64kb.mp3",
			"Elizabeth Cady Stanton – Declaration of Sentiments (1848)",
			1053e3,
			125920,
			1.33,
			13.87
		],
		[
			"trial_susan_b_anthony_mk_1407_librivox",
			"trialofsusanbanthony_09_anonymous_64kb.mp3",
			"Susan B. Anthony – to Judge Hunt (1873)",
			126e3,
			169280,
			1.25,
			19.21
		],
		[
			"trial_susan_b_anthony_mk_1407_librivox",
			"trialofsusanbanthony_09_anonymous_64kb.mp3",
			"Susan B. Anthony – to Judge Hunt (1873)",
			274e3,
			84e3,
			1.25,
			8.55
		],
		[
			"trial_susan_b_anthony_mk_1407_librivox",
			"trialofsusanbanthony_09_anonymous_64kb.mp3",
			"Susan B. Anthony – to Judge Hunt (1873)",
			902e3,
			90800,
			1.26,
			9.41
		],
		[
			"trial_susan_b_anthony_mk_1407_librivox",
			"trialofsusanbanthony_09_anonymous_64kb.mp3",
			"Susan B. Anthony – to Judge Hunt (1873)",
			973e3,
			177360,
			1.27,
			20.24
		],
		[
			"women_of_achievement_1703_librivox",
			"womenofachievement_01_brawley_64kb.mp3",
			"Benjamin Brawley – Harriet Tubman (1919)",
			202e3,
			133760,
			1.27,
			14.79
		],
		[
			"women_of_achievement_1703_librivox",
			"womenofachievement_01_brawley_64kb.mp3",
			"Benjamin Brawley – Harriet Tubman (1919)",
			917e3,
			145200,
			1.3,
			16.25
		],
		[
			"masterpieces_of_negro_eloquence_2010_librivox",
			"negroeloquence_04_dunbarnelson_64kb.mp3",
			"Frederick Douglass – What to the Slave Is the Fourth of July? (1852)",
			45e4,
			127840,
			1.37,
			14.15
		],
		[
			"masterpieces_of_negro_eloquence_2010_librivox",
			"negroeloquence_04_dunbarnelson_64kb.mp3",
			"Frederick Douglass – What to the Slave Is the Fourth of July? (1852)",
			548e3,
			99520,
			1.27,
			10.51
		],
		[
			"anarchism_otheressays_0908_librivox",
			"anarchismotheressays_01_goldman_64kb.mp3",
			"Emma Goldman – Anarchism",
			544e3,
			138720,
			1.33,
			15.47
		],
		[
			"anarchism_otheressays_0908_librivox",
			"anarchismotheressays_01_goldman_64kb.mp3",
			"Emma Goldman – Anarchism",
			685e3,
			110880,
			1.29,
			11.95
		],
		[
			"nonfiction022_librivox",
			"snf022_solitudeofself_stanton_jms_64kb.mp3",
			"Elizabeth Cady Stanton – Solitude of Self (1892)",
			343e3,
			7e4,
			1.36,
			6.91
		],
		[
			"nonfiction022_librivox",
			"snf022_solitudeofself_stanton_jms_64kb.mp3",
			"Elizabeth Cady Stanton – Solitude of Self (1892)",
			715e3,
			95280,
			1.35,
			10.06
		],
		[
			"american_negro_poetry_1811_librivox",
			"american_negro_poetry_19_various_64kb.mp3",
			"Georgia Douglas Johnson – The Heart of a Woman (1918)",
			314e3,
			172800,
			1.35,
			19.75
		],
		[
			"american_negro_poetry_1811_librivox",
			"american_negro_poetry_19_various_64kb.mp3",
			"Georgia Douglas Johnson – The Heart of a Woman (1918)",
			469e3,
			162400,
			1.27,
			18.37
		],
		[
			"american_negro_poetry_1811_librivox",
			"american_negro_poetry_19_various_64kb.mp3",
			"Georgia Douglas Johnson – The Heart of a Woman (1918)",
			845e3,
			149760,
			1.27,
			16.8
		],
		[
			"american_negro_poetry_1811_librivox",
			"american_negro_poetry_19_various_64kb.mp3",
			"Georgia Douglas Johnson – The Heart of a Woman (1918)",
			1106e3,
			94560,
			1.25,
			9.87
		],
		[
			"masterpieces_of_negro_eloquence_2010_librivox",
			"negroeloquence_27_dunbarnelson_64kb.mp3",
			"Fanny Jackson Coppin – A Plea for Industrial Opportunity",
			336e3,
			137200,
			1.96,
			15.31
		],
		[
			"masterpieces_of_negro_eloquence_2010_librivox",
			"negroeloquence_27_dunbarnelson_64kb.mp3",
			"Fanny Jackson Coppin – A Plea for Industrial Opportunity",
			1146e3,
			93760,
			1.25,
			8.62
		],
		[
			"la_commune_1312_librivox",
			"commune_20_michel_64kb.mp3",
			"Louise Michel – Proclamation de la Commune",
			28e4,
			102080,
			1.3,
			10.86
		],
		[
			"la_commune_1312_librivox",
			"commune_20_michel_64kb.mp3",
			"Louise Michel – Proclamation de la Commune",
			741e3,
			158160,
			1.32,
			17.89
		],
		[
			"la_commune_1312_librivox",
			"commune_15_michel_64kb.mp3",
			"Louise Michel – Empêcher le printemps de venir",
			3e5,
			152080,
			1.26,
			17.07
		],
		[
			"la_commune_1312_librivox",
			"commune_15_michel_64kb.mp3",
			"Louise Michel – Empêcher le printemps de venir",
			515e3,
			69760,
			1.31,
			6.83
		],
		[
			"la_commune_1312_librivox",
			"commune_15_michel_64kb.mp3",
			"Louise Michel – Empêcher le printemps de venir",
			617e3,
			151200,
			1.36,
			17.06
		],
		[
			"la_commune_1312_librivox",
			"commune_15_michel_64kb.mp3",
			"Louise Michel – Empêcher le printemps de venir",
			798e3,
			84560,
			1.31,
			8.68
		],
		[
			"la_commune_1312_librivox",
			"commune_16_michel_64kb.mp3",
			"Louise Michel – Les femmes de 70",
			314e3,
			101520,
			1.27,
			10.76
		],
		[
			"la_commune_1312_librivox",
			"commune_16_michel_64kb.mp3",
			"Louise Michel – Les femmes de 70",
			421e3,
			101360,
			1.36,
			10.83
		],
		[
			"la_commune_1312_librivox",
			"commune_16_michel_64kb.mp3",
			"Louise Michel – Les femmes de 70",
			503e3,
			144e3,
			1.3,
			16.1
		],
		[
			"la_commune_1312_librivox",
			"commune_16_michel_64kb.mp3",
			"Louise Michel – Les femmes de 70",
			625e3,
			78400,
			1.27,
			7.87
		],
		[
			"la_commune_1312_librivox",
			"commune_03_michel_64kb.mp3",
			"Louise Michel – L’Internationale",
			197e3,
			69360,
			1.32,
			6.79
		],
		[
			"la_commune_1312_librivox",
			"commune_03_michel_64kb.mp3",
			"Louise Michel – L’Internationale",
			488e3,
			143120,
			1.35,
			16.04
		],
		[
			"la_commune_1312_librivox",
			"commune_01_michel_64kb.mp3",
			"Louise Michel – L’agonie de l’Empire",
			86e4,
			90960,
			1.36,
			9.53
		],
		[
			"la_commune_1312_librivox",
			"commune_17_michel_64kb.mp3",
			"Louise Michel – Le 18 mars",
			252e3,
			120880,
			1.3,
			13.21
		],
		[
			"la_commune_1312_librivox",
			"commune_24_michel_64kb.mp3",
			"Louise Michel – Le flot monte",
			18e4,
			100320,
			1.27,
			10.61
		],
		[
			"la_commune_1312_librivox",
			"commune_21_michel_64kb.mp3",
			"Louise Michel – Premiers jours de la Commune",
			261e3,
			131680,
			1.25,
			14.51
		],
		[
			"la_commune_1312_librivox",
			"commune_30_michel_64kb.mp3",
			"Louise Michel – La fin",
			593e3,
			128800,
			1.34,
			14.24
		],
		[
			"la_commune_1312_librivox",
			"commune_30_michel_64kb.mp3",
			"Louise Michel – La fin",
			704e3,
			127760,
			1.27,
			14.04
		],
		[
			"la_commune_1312_librivox",
			"commune_27_michel_64kb.mp3",
			"Louise Michel – Derniers jours de liberté",
			774e3,
			135920,
			1.26,
			15.05
		],
		[
			"la_commune_1312_librivox",
			"commune_27_michel_64kb.mp3",
			"Louise Michel – Derniers jours de liberté",
			1054e3,
			121280,
			1.24,
			13.2
		],
		[
			"la_commune_1312_librivox",
			"commune_35_michel_64kb.mp3",
			"Louise Michel – Depuis",
			221e3,
			95680,
			1.29,
			10.05
		],
		[
			"la_commune_1312_librivox",
			"commune_35_michel_64kb.mp3",
			"Louise Michel – Depuis",
			1042e3,
			176720,
			1.32,
			20.21
		],
		[
			"discours_inegalite_jcg_0811_librivox",
			"discoursinegalite_06_rousseau_64kb.mp3",
			"Jean-Jacques Rousseau – Discours sur l’inégalité (1755)",
			238e3,
			108240,
			1.34,
			11.67
		],
		[
			"discours_inegalite_jcg_0811_librivox",
			"discoursinegalite_06_rousseau_64kb.mp3",
			"Jean-Jacques Rousseau – Discours sur l’inégalité (1755)",
			326e3,
			174160,
			1.33,
			19.9
		],
		[
			"pour_l_abolition_de_la_traite_des_noirs_ezwa_librivox",
			"abolitiontraitenoirs_amisdesnoirs_64kb.mp3",
			"Les Amis des Noirs – Contre la traite (1790)",
			502e3,
			74240,
			1.24,
			7.32
		],
		[
			"pour_l_abolition_de_la_traite_des_noirs_ezwa_librivox",
			"abolitiontraitenoirs_amisdesnoirs_64kb.mp3",
			"Les Amis des Noirs – Contre la traite (1790)",
			555e3,
			70720,
			1.31,
			6.96
		],
		[
			"pour_l_abolition_de_la_traite_des_noirs_ezwa_librivox",
			"abolitiontraitenoirs_amisdesnoirs_64kb.mp3",
			"Les Amis des Noirs – Contre la traite (1790)",
			661e3,
			65040,
			1.27,
			6.2
		],
		[
			"pour_l_abolition_de_la_traite_des_noirs_ezwa_librivox",
			"abolitiontraitenoirs_amisdesnoirs_64kb.mp3",
			"Les Amis des Noirs – Contre la traite (1790)",
			705e3,
			94320,
			1.27,
			9.86
		],
		[
			"legendes_rustiques_2004_librivox",
			"legendesrustiques_03_sand_64kb.mp3",
			"George Sand – Légendes rustiques",
			309e3,
			77440,
			1.25,
			7.73
		],
		[
			"legendes_rustiques_2004_librivox",
			"legendesrustiques_03_sand_64kb.mp3",
			"George Sand – Légendes rustiques",
			79e4,
			120160,
			1.31,
			13.13
		],
		[
			"legendes_rustiques_2004_librivox",
			"legendesrustiques_02_sand_64kb.mp3",
			"George Sand – Légendes rustiques",
			446e3,
			86640,
			1.27,
			8.9
		],
		[
			"legendes_rustiques_2004_librivox",
			"legendesrustiques_02_sand_64kb.mp3",
			"George Sand – Légendes rustiques",
			513e3,
			110640,
			1.31,
			11.94
		],
		[
			"legendes_rustiques_2004_librivox",
			"legendesrustiques_00_sand_64kb.mp3",
			"George Sand – Légendes rustiques",
			745e3,
			86e3,
			1.25,
			8.8
		],
		[
			"legendes_rustiques_2004_librivox",
			"legendesrustiques_00_sand_64kb.mp3",
			"George Sand – Légendes rustiques",
			808e3,
			166400,
			1.28,
			18.88
		],
		[
			"ma_double_vie_memoires_2109_librivox",
			"madoublevie_21_bernhardt_64kb.mp3",
			"Sarah Bernhardt – Ma double vie",
			545e3,
			89120,
			1.27,
			9.21
		],
		[
			"ma_double_vie_memoires_2109_librivox",
			"madoublevie_21_bernhardt_64kb.mp3",
			"Sarah Bernhardt – Ma double vie",
			656e3,
			86960,
			1.26,
			8.93
		],
		[
			"de_lallemagne_1906_librivox",
			"lallemagne_00_stael_64kb.mp3",
			"Germaine de Staël – De l’Allemagne",
			402e3,
			149600,
			1.26,
			16.76
		],
		[
			"de_lallemagne_1906_librivox",
			"lallemagne_00_stael_64kb.mp3",
			"Germaine de Staël – De l’Allemagne",
			868e3,
			86800,
			1.32,
			8.97
		],
		[
			"jaccuse_librivox",
			"jaccuse_zola_64kb.mp3",
			"Émile Zola – J’accuse…! (1898)",
			704e3,
			150480,
			1.29,
			16.9
		],
		[
			"jaccuse_librivox",
			"jaccuse_zola_64kb.mp3",
			"Émile Zola – J’accuse…! (1898)",
			834e3,
			87120,
			1.34,
			9.03
		],
		[
			"la_mare_au_diable_ezwa_librivox",
			"mareaudiable_01_sand_64kb.mp3",
			"George Sand – La Mare au diable",
			154e3,
			76320,
			1.34,
			7.68
		],
		[
			"la_mare_au_diable_ezwa_librivox",
			"mareaudiable_01_sand_64kb.mp3",
			"George Sand – La Mare au diable",
			266e3,
			153360,
			1.33,
			17.3
		],
		[
			"la_mare_au_diable_ezwa_librivox",
			"mareaudiable_01_sand_64kb.mp3",
			"George Sand – La Mare au diable",
			874e3,
			112320,
			1.33,
			12.17
		],
		[
			"la_mare_au_diable_ezwa_librivox",
			"mareaudiable_01_sand_64kb.mp3",
			"George Sand – La Mare au diable",
			1106e3,
			104080,
			1.33,
			11.14
		],
		[
			"la_mare_au_diable_ezwa_librivox",
			"mareaudiable_02_sand_64kb.mp3",
			"George Sand – La Mare au diable",
			893e3,
			138240,
			1.25,
			15.33
		],
		[
			"la_mare_au_diable_ezwa_librivox",
			"mareaudiable_02_sand_64kb.mp3",
			"George Sand – La Mare au diable",
			1011e3,
			156560,
			1.32,
			17.69
		],
		[
			"sonnets_2604_librivox",
			"sonnets_03_labe_64kb.mp3",
			"Louise Labé – Sonnets",
			9e4,
			155840,
			1.27,
			17.55
		],
		[
			"sonnets_2604_librivox",
			"sonnets_03_labe_64kb.mp3",
			"Louise Labé – Sonnets",
			229e3,
			154240,
			1.3,
			17.38
		],
		[
			"sonnets_2604_librivox",
			"sonnets_04_labe_64kb.mp3",
			"Louise Labé – Sonnets",
			118e3,
			148640,
			1.29,
			16.67
		],
		[
			"sonnets_2604_librivox",
			"sonnets_04_labe_64kb.mp3",
			"Louise Labé – Sonnets",
			245e3,
			143360,
			1.31,
			16.03
		],
		[
			"sonnets_2604_librivox",
			"sonnets_04_labe_64kb.mp3",
			"Louise Labé – Sonnets",
			374e3,
			117280,
			1.35,
			12.81
		],
		[
			"sonnets_2604_librivox",
			"sonnets_04_labe_64kb.mp3",
			"Louise Labé – Sonnets",
			469e3,
			112080,
			1.35,
			12.16
		],
		[
			"femmecachee_2506_librivox",
			"femmecachee_01_colette_64kb.mp3",
			"Colette – La Femme cachée",
			6e5,
			120960,
			1.29,
			13.21
		],
		[
			"femmecachee_2506_librivox",
			"femmecachee_01_colette_64kb.mp3",
			"Colette – La Femme cachée",
			886e3,
			106e3,
			1.32,
			11.37
		],
		[
			"compilationpoemes_002_1011_librivox",
			"poemes002_sonnetparlemoi_ezwa_64kb.mp3",
			"Renée Vivien – Parle-moi",
			67e3,
			106400,
			1.24,
			11.34
		],
		[
			"compilationpoemes_002_1011_librivox",
			"poemes002_sonnetparlemoi_ezwa_64kb.mp3",
			"Renée Vivien – Parle-moi",
			154e3,
			108880,
			1.26,
			11.67
		],
		[
			"compilationpoemes_002_1011_librivox",
			"poemes002_sonnetparlemoi_ezwa_64kb.mp3",
			"Renée Vivien – Parle-moi",
			246e3,
			103520,
			1.28,
			11.02
		],
		[
			"compilationpoemes_002_1011_librivox",
			"poemes002_sonnetparlemoi_ezwa_64kb.mp3",
			"Renée Vivien – Parle-moi",
			33e4,
			97440,
			1.27,
			10.25
		],
		[
			"compilationpoemes_004_1305-2_librivox",
			"poemes004_toname_vio_64kb.mp3",
			"Renée Vivien – Ton âme",
			75e3,
			128080,
			1.35,
			14.16
		],
		[
			"compilationpoemes_004_1305-2_librivox",
			"poemes004_toname_vio_64kb.mp3",
			"Renée Vivien – Ton âme",
			191e3,
			147760,
			1.25,
			16.52
		],
		[
			"compilationpoemes_004_1305-2_librivox",
			"poemes004_toname_vio_64kb.mp3",
			"Renée Vivien – Ton âme",
			322e3,
			108960,
			1.32,
			11.74
		],
		[
			"compilationpoemes_004_1305-2_librivox",
			"poemes004_toname_vio_64kb.mp3",
			"Renée Vivien – Ton âme",
			414e3,
			107120,
			1.26,
			11.45
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_flutequisesttue_vio_64kb.mp3",
			"Renée Vivien – La Flûte qui s’est tue",
			33e4,
			141200,
			1.33,
			15.78
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_flutequisesttue_vio_64kb.mp3",
			"Renée Vivien – La Flûte qui s’est tue",
			681e3,
			112240,
			1.24,
			12.07
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_rosessoir_vio_64kb.mp3",
			"Renée Vivien – Roses du soir",
			51e3,
			127760,
			1.35,
			14.12
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_rosessoir_vio_64kb.mp3",
			"Renée Vivien – Roses du soir",
			395e3,
			100240,
			1.36,
			10.69
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_demeurejuillet_vio_64kb.mp3",
			"Anna de Noailles – La Demeure en juillet",
			49e3,
			149680,
			1.24,
			16.75
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_demeurejuillet_vio_64kb.mp3",
			"Anna de Noailles – La Demeure en juillet",
			183e3,
			111520,
			1.29,
			12.03
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_demeurejuillet_vio_64kb.mp3",
			"Anna de Noailles – La Demeure en juillet",
			28e4,
			150720,
			1.27,
			16.91
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_demeurejuillet_vio_64kb.mp3",
			"Anna de Noailles – La Demeure en juillet",
			428e3,
			83200,
			1.28,
			8.48
		],
		[
			"compilationpoemes009_1709_librivox",
			"poemes009_rosessaadi_ls_64kb.mp3",
			"Marceline Desbordes-Valmore – Les Roses de Saadi",
			73e3,
			149440,
			1.28,
			16.76
		],
		[
			"compilationpoemes009_1709_librivox",
			"poemes009_rosessaadi_ls_64kb.mp3",
			"Marceline Desbordes-Valmore – Les Roses de Saadi",
			202e3,
			129040,
			1.24,
			14.17
		],
		[
			"compilationpoemes_004_1305-2_librivox",
			"poemes004_revefemme_nm_64kb.mp3",
			"Marceline Desbordes-Valmore – Rêve d’une femme",
			303e3,
			178240,
			1.35,
			20.43
		],
		[
			"compilationpoemes_004_1305-2_librivox",
			"poemes004_revefemme_nm_64kb.mp3",
			"Marceline Desbordes-Valmore – Rêve d’une femme",
			459e3,
			72640,
			1.24,
			7.12
		],
		[
			"compilationpoemes_004_1305-2_librivox",
			"poemes004_revefemme_nm_64kb.mp3",
			"Marceline Desbordes-Valmore – Rêve d’une femme",
			515e3,
			111120,
			1.23,
			11.92
		],
		[
			"compilationpoemes_004_1305-2_librivox",
			"poemes004_revefemme_nm_64kb.mp3",
			"Marceline Desbordes-Valmore – Rêve d’une femme",
			602e3,
			86640,
			1.34,
			8.97
		],
		[
			"compilationpoemes013_2011_librivox",
			"poemes013_nuage_nad_64kb.mp3",
			"Louise Ackermann – Le Nuage",
			97e3,
			171440,
			1.29,
			19.52
		],
		[
			"compilationpoemes013_2011_librivox",
			"poemes013_nuage_nad_64kb.mp3",
			"Louise Ackermann – Le Nuage",
			249e3,
			98960,
			1.3,
			10.47
		],
		[
			"compilationpoemes013_2011_librivox",
			"poemes013_nuage_nad_64kb.mp3",
			"Louise Ackermann – Le Nuage",
			793e3,
			94080,
			1.27,
			9.84
		],
		[
			"compilationpoemes013_2011_librivox",
			"poemes013_nuage_nad_64kb.mp3",
			"Louise Ackermann – Le Nuage",
			868e3,
			95440,
			1.32,
			10.05
		],
		[
			"compilationpoemes013_2011_librivox",
			"poemes013_pygmalion_ss_64kb.mp3",
			"Louise Ackermann – Pygmalion",
			123e3,
			150559,
			1.32,
			16.94
		],
		[
			"compilationpoemes013_2011_librivox",
			"poemes013_pygmalion_ss_64kb.mp3",
			"Louise Ackermann – Pygmalion",
			253e3,
			114799,
			1.35,
			12.5
		],
		[
			"compilationpoemes_003_1108_librivox",
			"poemes003_madeleinemarie_ezwa_64kb.mp3",
			"Eugène Pottier – Madeleine et Marie",
			443e3,
			112960,
			1.34,
			12.26
		],
		[
			"compilationpoemes_003_1108_librivox",
			"poemes003_madeleinemarie_ezwa_64kb.mp3",
			"Eugène Pottier – Madeleine et Marie",
			533e3,
			113680,
			1.29,
			12.3
		],
		[
			"compilationpoemes_003_1108_librivox",
			"poemes003_madeleinemarie_ezwa_64kb.mp3",
			"Eugène Pottier – Madeleine et Marie",
			626e3,
			109600,
			1.29,
			11.79
		],
		[
			"compilationpoemes_003_1108_librivox",
			"poemes003_madeleinemarie_ezwa_64kb.mp3",
			"Eugène Pottier – Madeleine et Marie",
			713e3,
			117520,
			1.35,
			12.84
		],
		[
			"compilationpoemes006_1609_librivox",
			"poemes006_ceuxviventsontceuxluttent_la_64kb.mp3",
			"Victor Hugo – Ceux qui vivent, ce sont ceux qui luttent",
			155e3,
			129600,
			1.32,
			14.32
		],
		[
			"compilationpoemes006_1609_librivox",
			"poemes006_ceuxviventsontceuxluttent_la_64kb.mp3",
			"Victor Hugo – Ceux qui vivent, ce sont ceux qui luttent",
			332e3,
			150640,
			1.3,
			16.93
		],
		[
			"claude_gueux_1902_librivox",
			"claudegueux_5_hugo_64kb.mp3",
			"Victor Hugo – Claude Gueux",
			479e3,
			11e4,
			1.29,
			11.84
		],
		[
			"claude_gueux_1902_librivox",
			"claudegueux_5_hugo_64kb.mp3",
			"Victor Hugo – Claude Gueux",
			571e3,
			140080,
			1.3,
			15.61
		],
		[
			"claude_gueux_1902_librivox",
			"claudegueux_5_hugo_64kb.mp3",
			"Victor Hugo – Claude Gueux",
			748e3,
			116720,
			1.32,
			12.71
		],
		[
			"claude_gueux_1902_librivox",
			"claudegueux_5_hugo_64kb.mp3",
			"Victor Hugo – Claude Gueux",
			848e3,
			151040,
			1.26,
			16.94
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_eternite_ph_64kb.mp3",
			"Arthur Rimbaud – L’Éternité",
			46e3,
			107040,
			1.25,
			11.43
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_eternite_ph_64kb.mp3",
			"Arthur Rimbaud – L’Éternité",
			268e3,
			70400,
			1.27,
			6.87
		],
		[
			"compilationpoemes010_1811_librivox",
			"poemes010_laiduchevrefeuille_chj_64kb.mp3",
			"Marie de France – Lai du chèvrefeuille",
			17e4,
			103920,
			1.3,
			11.09
		],
		[
			"compilationpoemes010_1811_librivox",
			"poemes010_laiduchevrefeuille_chj_64kb.mp3",
			"Marie de France – Lai du chèvrefeuille",
			413e3,
			90720,
			1.32,
			9.46
		],
		[
			"laura_voyages_et_impressions_2005_librivox",
			"laura_voyages_9_sand_64kb.mp3",
			"George Sand – Ce que dit le ruisseau",
			345e3,
			97360,
			1.25,
			10.22
		],
		[
			"laura_voyages_et_impressions_2005_librivox",
			"laura_voyages_9_sand_64kb.mp3",
			"George Sand – Ce que dit le ruisseau",
			443e3,
			115120,
			1.32,
			12.51
		],
		[
			"laura_voyages_et_impressions_2005_librivox",
			"laura_voyages_9_sand_64kb.mp3",
			"George Sand – Ce que dit le ruisseau",
			535e3,
			137440,
			1.27,
			15.25
		],
		[
			"laura_voyages_et_impressions_2005_librivox",
			"laura_voyages_9_sand_64kb.mp3",
			"George Sand – Ce que dit le ruisseau",
			719e3,
			141040,
			1.29,
			15.72
		],
		[
			"la_commune_1312_librivox",
			"commune_23_michel_64kb.mp3",
			"Louise Michel – Souvenirs",
			505e3,
			136960,
			1.29,
			15.21
		],
		[
			"la_commune_1312_librivox",
			"commune_23_michel_64kb.mp3",
			"Louise Michel – Souvenirs",
			698e3,
			103200,
			1.35,
			11.05
		],
		[
			"la_commune_1312_librivox",
			"commune_15_michel_64kb.mp3",
			"Louise Michel – Soulèvements par le monde",
			3e5,
			152080,
			1.26,
			17.07
		],
		[
			"la_commune_1312_librivox",
			"commune_15_michel_64kb.mp3",
			"Louise Michel – Soulèvements par le monde",
			432e3,
			102720,
			1.28,
			10.92
		],
		[
			"compilationpoemes006_1609_librivox",
			"poemes006_effares_ezwa_64kb.mp3",
			"Arthur Rimbaud – Les Effarés",
			12e4,
			110640,
			1.29,
			11.92
		],
		[
			"compilationpoemes006_1609_librivox",
			"poemes006_effares_ezwa_64kb.mp3",
			"Arthur Rimbaud – Les Effarés",
			377e3,
			138080,
			1.33,
			15.39
		],
		[
			"compilationpoemes_004_1305-2_librivox",
			"poemes004_bijoux_br_64kb.mp3",
			"Charles Baudelaire – Les Bijoux",
			241e3,
			131840,
			1.34,
			14.62
		],
		[
			"compilationpoemes_004_1305-2_librivox",
			"poemes004_bijoux_br_64kb.mp3",
			"Charles Baudelaire – Les Bijoux",
			355e3,
			162640,
			1.32,
			18.45
		],
		[
			"compilationpoemes_004_1305-2_librivox",
			"poemes004_jevisjemeursjemebrule_nm_64kb.mp3",
			"Louise Labé – Je vis, je meurs",
			75e3,
			117360,
			1.32,
			12.79
		],
		[
			"compilationpoemes_004_1305-2_librivox",
			"poemes004_jevisjemeursjemebrule_nm_64kb.mp3",
			"Louise Labé – Je vis, je meurs",
			3e5,
			175200,
			1.29,
			19.99
		],
		[
			"compilationpoemes_002_1011_librivox",
			"poemes002_c-estextase_nm_64kb.mp3",
			"Paul Verlaine – C’est l’extase langoureuse",
			67e3,
			121680,
			1.26,
			13.27
		],
		[
			"compilationpoemes_002_1011_librivox",
			"poemes002_c-estextase_nm_64kb.mp3",
			"Paul Verlaine – C’est l’extase langoureuse",
			276e3,
			125440,
			1.3,
			13.78
		],
		[
			"compilationpoemes_002_1011_librivox",
			"poemes002_green_nm_64kb.mp3",
			"Paul Verlaine – Green",
			6e4,
			126080,
			1.27,
			13.83
		],
		[
			"compilationpoemes_002_1011_librivox",
			"poemes002_green_nm_64kb.mp3",
			"Paul Verlaine – Green",
			164e3,
			112400,
			1.32,
			12.17
		],
		[
			"compilationpoemes_001_1007_librivox",
			"poemes001_monrevefamilier_cs_64kb.mp3",
			"Paul Verlaine – Mon rêve familier",
			304e3,
			99200,
			1.33,
			10.53
		],
		[
			"compilationpoemes_001_1007_librivox",
			"poemes001_monrevefamilier_cs_64kb.mp3",
			"Paul Verlaine – Mon rêve familier",
			386e3,
			116400,
			1.33,
			12.68
		],
		[
			"compilationpoemes_003_1108_librivox",
			"poemes003_ensourdine_rab_64kb.mp3",
			"Paul Verlaine – En sourdine",
			133e3,
			92239,
			1.31,
			9.64
		],
		[
			"compilationpoemes_003_1108_librivox",
			"poemes003_ensourdine_rab_64kb.mp3",
			"Paul Verlaine – En sourdine",
			206e3,
			85439,
			1.27,
			8.75
		],
		[
			"compilationpoemes008_1708_librivox",
			"poemes008_serpentdanse_my_64kb.mp3",
			"Charles Baudelaire – Le Serpent qui danse",
			452e3,
			107760,
			1.27,
			11.54
		],
		[
			"compilationpoemes008_1708_librivox",
			"poemes008_serpentdanse_my_64kb.mp3",
			"Charles Baudelaire – Le Serpent qui danse",
			805e3,
			124560,
			1.35,
			13.72
		],
		[
			"compilationpoemes_002_1011_librivox",
			"poemes002_a1passante_cs_64kb.mp3",
			"Charles Baudelaire – À une passante",
			384e3,
			119440,
			1.34,
			13.07
		],
		[
			"compilationpoemes_002_1011_librivox",
			"poemes002_a1passante_cs_64kb.mp3",
			"Charles Baudelaire – À une passante",
			491e3,
			166880,
			1.26,
			18.92
		],
		[
			"compilationpoemes_001_1007_librivox",
			"poemes001_pontmirabeau_kgb_64kb.mp3",
			"Guillaume Apollinaire – Le Pont Mirabeau",
			126e3,
			131520,
			1.27,
			14.51
		],
		[
			"compilationpoemes_001_1007_librivox",
			"poemes001_pontmirabeau_kgb_64kb.mp3",
			"Guillaume Apollinaire – Le Pont Mirabeau",
			434e3,
			116080,
			1.27,
			12.58
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_ceuxquisontamoureux_cam_64kb.mp3",
			"Joachim du Bellay – Ceux qui sont amoureux",
			68e3,
			127760,
			1.28,
			14.05
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_ceuxquisontamoureux_cam_64kb.mp3",
			"Joachim du Bellay – Ceux qui sont amoureux",
			363e3,
			98800,
			1.3,
			10.45
		],
		[
			"compilationpoemes014_2105_librivox",
			"poemes014_sicestaimer_gf_64kb.mp3",
			"Pierre de Ronsard – Si c’est aimer",
			73e3,
			116559,
			1.29,
			12.66
		],
		[
			"compilationpoemes014_2105_librivox",
			"poemes014_sicestaimer_gf_64kb.mp3",
			"Pierre de Ronsard – Si c’est aimer",
			399e3,
			102079,
			1.28,
			10.84
		],
		[
			"compilationpoemes015_2212_librivox",
			"poemes015_reveadeux_ss_64kb.mp3",
			"Marceline Desbordes-Valmore – Le Rêve à deux",
			595e3,
			89440,
			1.26,
			9.24
		],
		[
			"compilationpoemes015_2212_librivox",
			"poemes015_reveadeux_ss_64kb.mp3",
			"Marceline Desbordes-Valmore – Le Rêve à deux",
			663e3,
			93440,
			1.27,
			9.75
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_harmoniesoir_kn_64kb.mp3",
			"Charles Baudelaire – Harmonie du soir",
			103e3,
			140640,
			1.31,
			15.69
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_harmoniesoir_kn_64kb.mp3",
			"Charles Baudelaire – Harmonie du soir",
			405e3,
			144480,
			1.35,
			16.21
		],
		[
			"compilationpoemes014_2105_librivox",
			"poemes014_hiernouslisionsensemble_ezwa_64kb.mp3",
			"Hélène Picard – Hier, nous lisions ensemble",
			52e3,
			87440,
			1.34,
			9.07
		],
		[
			"compilationpoemes014_2105_librivox",
			"poemes014_hiernouslisionsensemble_ezwa_64kb.mp3",
			"Hélène Picard – Hier, nous lisions ensemble",
			179e3,
			110640,
			1.23,
			11.86
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_laissezdormir_ezwa_64kb.mp3",
			"Adèle Toussaint-Samson – Laissez dormir mon cœur",
			46e3,
			81360,
			1.35,
			8.32
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_laissezdormir_ezwa_64kb.mp3",
			"Adèle Toussaint-Samson – Laissez dormir mon cœur",
			208e3,
			109280,
			1.31,
			11.77
		],
		[
			"compilationpoemes_002_1011_librivox",
			"poemes002_hymneabeaute_nm_64kb.mp3",
			"Charles Baudelaire – Hymne à la Beauté",
			272e3,
			120240,
			1.34,
			13.17
		],
		[
			"compilationpoemes_002_1011_librivox",
			"poemes002_hymneabeaute_nm_64kb.mp3",
			"Charles Baudelaire – Hymne à la Beauté",
			371e3,
			125440,
			1.32,
			13.8
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_colloquesentimental_ph_64kb.mp3",
			"Paul Verlaine – Colloque sentimental",
			214e3,
			129280,
			1.33,
			14.29
		],
		[
			"compilationdepoemes005_1602_librivox",
			"poemes005_colloquesentimental_ph_64kb.mp3",
			"Paul Verlaine – Colloque sentimental",
			323e3,
			64e3,
			1.32,
			6.12
		],
		[
			"compilationpoemes_003_1108_librivox",
			"poemes003_voirpluspossibleaimerseulement_isa_64kb.mp3",
			"Alfred de Musset – Se voir le plus possible",
			227e3,
			113760,
			1.3,
			12.32
		],
		[
			"compilationpoemes_003_1108_librivox",
			"poemes003_voirpluspossibleaimerseulement_isa_64kb.mp3",
			"Alfred de Musset – Se voir le plus possible",
			407e3,
			136160,
			1.25,
			15.07
		],
		[
			"candide_ou_loptimisme_b_librivox",
			"candide_19_voltaire_64kb.mp3",
			"Voltaire – Candide, à Surinam (1759)",
			1013e3,
			117040,
			1.3,
			12.73
		],
		[
			"candide_ou_loptimisme_b_librivox",
			"candide_19_voltaire_64kb.mp3",
			"Voltaire – Candide, à Surinam (1759)",
			1112e3,
			86e3,
			1.32,
			8.87
		],
		[
			"dernierjour_2203_librivox",
			"dernierjour_00_hugo_64kb.mp3",
			"Victor Hugo – Contre la peine de mort (1832)",
			685e3,
			110960,
			1.36,
			12.03
		],
		[
			"dernierjour_2203_librivox",
			"dernierjour_00_hugo_64kb.mp3",
			"Victor Hugo – Contre la peine de mort (1832)",
			893e3,
			117600,
			1.37,
			12.87
		],
		[
			"essaislivre1_2411_librivox",
			"essaislivre1_28_montaigne_64kb.mp3",
			"Montaigne – De l’amitié (1580)",
			7e5,
			154800,
			1.27,
			17.42
		],
		[
			"essaislivre1_2411_librivox",
			"essaislivre1_28_montaigne_64kb.mp3",
			"Montaigne – De l’amitié (1580)",
			1038e3,
			135360,
			1.26,
			14.98
		],
		[
			"discours_sur_les_sciences_et_les_arts_aldr_0812_librivox",
			"discourssciencesetarts_2_rousseau_64kb.mp3",
			"Jean-Jacques Rousseau – Discours sur les sciences et les arts (1750)",
			227e3,
			172240,
			1.33,
			19.66
		],
		[
			"discours_sur_les_sciences_et_les_arts_aldr_0812_librivox",
			"discourssciencesetarts_2_rousseau_64kb.mp3",
			"Jean-Jacques Rousseau – Discours sur les sciences et les arts (1750)",
			575e3,
			121280,
			1.36,
			13.32
		],
		[
			"compilationpoemes015_2212_librivox",
			"poemes015_liberte_chj_64kb.mp3",
			"Victor Hugo – La Liberté",
			67e4,
			112e3,
			1.27,
			12.07
		],
		[
			"compilationpoemes015_2212_librivox",
			"poemes015_liberte_chj_64kb.mp3",
			"Victor Hugo – La Liberté",
			966e3,
			100880,
			1.26,
			10.67
		],
		[
			"compilationpoemes012_1910_librivox",
			"poemes012_unionpeuples_my_64kb.mp3",
			"Adolphe de Puibusque – L’Union des peuples",
			47e3,
			116400,
			1.28,
			12.63
		],
		[
			"compilationpoemes012_1910_librivox",
			"poemes012_unionpeuples_my_64kb.mp3",
			"Adolphe de Puibusque – L’Union des peuples",
			264e3,
			128880,
			1.34,
			14.25
		]
	],
	[
		[
			"aporee_38611_44124",
			"215141felixblumeacoyoteishowlingduringthenightinthetallgrassprairieoklahomausa.mp3",
			"Tall Grass Prairie - A coyote is howling during the night, in the Tall Grass Prairie, Okla"
		],
		[
			"aporee_51220_58455",
			"akali.mp3",
			"Opatje selo - Lokvica, 5291 Miren, Slovenia - Jackal howling"
		],
		[
			"aporee_51059_58287",
			"wolfDDHeide.mp3",
			"Heide, 01099 Dresden, Deutschland - Wolf,Wölfe Heulen!?"
		],
		[
			"aporee_43984_50047",
			"MIXPRE090.mp3",
			"Unnamed Road, 42220 Colombier, France - tawny owl singing"
		],
		[
			"aporee_52777_73053",
			"OwlGarage23324.mp3",
			"Recordings in the Garden - Owl Visits"
		],
		[
			"aporee_52777_72643",
			"OWLSJETGARAGE5324.mp3",
			"Recordings in the Garden - A Night of Owls"
		],
		[
			"aporee_60828_69913",
			"longearedowl20230704075347.mp3",
			"Utena, Lithuania, long eared owl in te park"
		],
		[
			"aporee_67686_78351",
			"2505062128clstawnyowlnightatmosvdistshoutsedit.mp3",
			"Teufelsberg audio stream, Grunewald, Berlin, May 2025, Teufelsseechaussee, Grunewald, Char"
		],
		[
			"aporee_52802_60322",
			"FemaleTawnyOwl5am6221.mp3",
			"Female Tawny Owl - Malvern Wells Worcestershire, UK"
		],
		[
			"aporee_39716_45390",
			"0402183944sheepanddogs.mp3",
			"Epar.Od. Chanion - Sougias, Kandanos Selinos 730 09, Greece - sheep bells and dogs"
		],
		[
			"aporee_65745_75937",
			"Adultsheeplambsatfeedingtimetopandtail.mp3",
			"Ibiza - Eivissa - Diseminado Buscastell, 21, 07820 Sant Antoni de Portmany, Illes Balears,"
		],
		[
			"aporee_54449_62281",
			"ChvresetclochettesurleMontpinon.mp3",
			"Unnamed Road, 14770 Les Monts d'Aunay, France - Goats and bell on the Montpinçon"
		],
		[
			"aporee_67672_78333",
			"0051657sheepgrazingsolarfarmplanewindgustvdistbirdsngaleedit.mp3",
			"Sheep grazing amongst the solar panels, HJ75+HQ Ahrensfelde, Germany - Sheep grazing among"
		],
		[
			"aporee_65079_75171",
			"Campanacci.mp3",
			"RXGH+XW Montella AV, Italia - Cowbells"
		],
		[
			"aporee_54279_62059",
			"VachesautourdunetangdansledesertORTFAZ210816T001.mp3",
			"Arivaca Desert (Arizona) - Cows’ choir around a pound in the desert"
		],
		[
			"aporee_15126_17649",
			"222CountrysideCowsBellsTraffiknoise.mp3",
			"Niederrieden, Deutschland - Cows"
		],
		[
			"aporee_46239_52532",
			"barkdeer.mp3",
			"Poznan, Mateckiego - deer barking behaviour"
		],
		[
			"aporee_58365_66958",
			"BrameducerfForetdeMormalDPAORTF06H58GPS501856293697415962420221004STSTEM.mp3",
			"5MPW+5X Locquignol, France - Brame du cerf à 7h"
		],
		[
			"aporee_32449_37310",
			"TheRoe.mp3",
			"Каптаруны, Беларусь - The Roe"
		],
		[
			"aporee_64969_75046",
			"ts240504BeardedsealinHolmiabukta.mp3",
			"Holmiabukta, Svalbard - Bearded seals under sea ice"
		],
		[
			"aporee_19120_22172",
			"hidrofonasgyvisst.mp3",
			"Utena, Lithuania, underwater creature"
		],
		[
			"aporee_29624_34088",
			"poules.mp3",
			"Court-St.-Étienne, Belgique - Hens are afraid"
		],
		[
			"aporee_55884_63857",
			"20220222142904Mittelleiten2SachrangRoosterChicken.mp3",
			"Mitterleiten, 83229 Aschau im Chiemgau, Deutschland - The Rooster and His Chickens"
		],
		[
			"aporee_66561_76966",
			"2502141319BerlinHermsdorfHahn.mp3",
			"Am Rohrbusch, Lübars, Berlin, Germany - Rooster"
		],
		[
			"aporee_58993_67697",
			"rainunderbotanic.mp3",
			"Vyžuonos, Lithuania, rain in swamp (hydrophone)"
		],
		[
			"aporee_62755_75802",
			"102420242155rainharpsolo.mp3",
			"Soundctuary Cappaduff, County Clare, Ireland - rain-harp (solo)"
		],
		[
			"aporee_56424_64542",
			"ForestGardenraincollectiontanks.mp3",
			"in the Forest Garden - rain collection tanks"
		],
		[
			"aporee_64692_74671",
			"rainthunderrase.mp3",
			"Utena, Lithuania, rain and distant thunder"
		],
		[
			"aporee_24875_28870",
			"ThunderstormoverLisbon22092014.mp3",
			"São João, Portugal - Thunderstorm, Lisbon"
		],
		[
			"aporee_58418_67033",
			"HoneyLocustTree.mp3",
			"Queeny Park, Town and Country, Missouri, USA - Honey Locust Tree"
		],
		[
			"aporee_52738_60253",
			"3033400564.mp3",
			"58-3 Mameda, Keisen, Kaho District, Fukuoka 820-0608, Japan - Grasshoppers Seem to Enjoy a"
		],
		[
			"aporee_47937_54496",
			"gervessventoji.mp3",
			"Vyzuonos, Lithuania, the cranes"
		],
		[
			"aporee_29142_33538",
			"morpond.mp3",
			"Morasko, close to Campus UAM, Moraskie ponds - teenager ducks"
		],
		[
			"aporee_26389_30479",
			"labbejeveningducks.mp3",
			"Cedar Creek Park, Parkway Boulevard, Allentown, PA 18104, USA - Evening Ducks by The Pond"
		],
		[
			"aporee_74374_87030",
			"aporee261035.mp3",
			"오대산 갈대는 바람에 진동하다_reeds vibrate in the breeze"
		],
		[
			"aporee_55896_63869",
			"upload20220311082021.mp3",
			"미조항 근처에서 대왕태나무_giant bamboo near Mijo village"
		],
		[
			"aporee_17192_20028",
			"KenEuersWildlifePreserveGreenBay01.mp3",
			"Ken Euers Nature Area, Green Bay, WI 54303, USA - Rattling reeds and melting snow"
		],
		[
			"aporee_52288_59745",
			"SA217HandCave.mp3",
			"Bogart Hall, Ithaca, NY 14850, USA - Icicle Drip (Omindirectional)"
		],
		[
			"aporee_64529_74472",
			"2406200452frammAporee.mp3",
			"5HXQ+QCG, Longyearbyen 9170, Svalbard e Jan Mayen - Hydrophones and melting snow"
		],
		[
			"aporee_51827_59193",
			"TirpstantisKaimynuPrudasSlavantai20201221.mp3",
			"Šlavantai, Lithuania - Frozen pond slowly melting"
		],
		[
			"aporee_67198_77736",
			"SeapinkSoundsAssynt06Croftpigs.mp3",
			"Baddidarach, Lairg, Scotland, UK - Croft Pigs"
		],
		[
			"aporee_34298_39429",
			"Pigsapproachsniffeat.mp3",
			"Atherington EX37, UK - Pigs grunt, sniff, eat"
		],
		[
			"aporee_68716_80525",
			"25041301350143suddenloudpigscreechedit.mp3",
			"Pigs and wildlife midnight to midnight, Chediston, East Suffolk, Suffolk, England, United "
		],
		[
			"aporee_52195_59586",
			"woodpeckersession.mp3",
			"Utena , Lithuania, woodpecker work session"
		],
		[
			"aporee_41991_47865",
			"GardenWarblerandCuckooSocknershPond080618Xeno.mp3",
			"Mill Wood near Brightling, East Sussex - Garden Warbler and Cuckoo"
		],
		[
			"aporee_54644_62498",
			"blackwoodpecker.mp3",
			"Vyžuonos, Lithuania, black woodpecker"
		],
		[
			"aporee_74384_87053",
			"monkeysbocabrava.mp3",
			"Boca Brava Lodge, Boca Chica, Chiriquí, Panama - the call of the mantled howler monkey"
		],
		[
			"aporee_47817_54335",
			"SingeZogzogforetTauaryBR200215T12.mp3",
			"Tauary, Amazonas - Zogzog monkey yelling in the Amazonian Rainforest"
		],
		[
			"aporee_31998_36746",
			"160329025MiradorNature.mp3",
			"Peten, Guatemala - Howler monkeys in El Mirador"
		],
		[
			"aporee_57064_65272",
			"bombinabombinaclose.mp3",
			"Alaušai, Lithuania, fire-bellied toads"
		],
		[
			"aporee_14554_16946",
			"FrogsmanholeWoodlandHeights3amJuly4th2012.mp3",
			"Urban toads chat, Heights, Houston, Texas"
		],
		[
			"aporee_68069_78822",
			"2505010314BraunschweigRiddagshausenNachtigall.mp3",
			"Ebertallee, Braunschweig-Riddagshausen, Germany - Nightingale"
		],
		[
			"aporee_32684_37566",
			"HermitThrushMikasewProvParkJuly192016.mp3",
			"Mikisew Provincial Park, Ontario, Canada - Hermit thrush"
		],
		[
			"aporee_27761_31993",
			"soundcamp2015dartingtonsongthrush.mp3",
			"Dartington, Devon, UK - soundcamp2015dartington song thrush"
		],
		[
			"aporee_66959_77475",
			"ravesns.mp3",
			"Zbrudzewo, Poland - two ravens"
		],
		[
			"aporee_32986_37899",
			"Hornbyrecyclingdepotravens.mp3",
			"Hornby Island, BC, Canada - Ravens"
		],
		[
			"aporee_34467_39627",
			"JackdawsRooksandCrows.mp3",
			"Tyneham BH20, UK - Jackdaws, Rooks and Crows"
		],
		[
			"aporee_54206_61970",
			"macionyswaspnest.mp3",
			"Rubikiai lake, Lithuania, bumblebee nest"
		],
		[
			"aporee_67365_77954",
			"MOVEInscStereoapril20Loetbosabeehivedifferenttypesofbirdsinthebackgroundacoupleofairplanespassingbyandaconversationfarawayattheend.mp3",
			"WMHQ+QX Lekkerkerk, Netherlands - Bee Hive"
		],
		[
			"aporee_28798_33173",
			"BeehiveLaren071815.mp3",
			"7245 Laren, Nederland - Beehive"
		],
		[
			"aporee_33287_38275",
			"silwoodwaspsnest.mp3",
			"Silwood Park, Ascot, UK - Wasps' nest"
		],
		[
			"aporee_27776_32009",
			"soundcamp2015dartingtoncracklingfire.mp3",
			"Dartington, Devon, UK - soundcamp2015dartington crackling fire"
		]
	],
	[
		[
			"aporee_70147_81709",
			"RenardCalotnuitdepuisterrassedevantmaisonORTFFR20210323RXNoise.mp3",
			"Calot, France - Fox screaming during the night"
		],
		[
			"aporee_45580_51760",
			"kelmebats.mp3",
			"Kelmė, Lithuania, bats calls"
		],
		[
			"aporee_49002_55811",
			"vleermuisruigedwergRohel3okt455.mp3",
			"Vierhuisterweg 5, 8507 CE Rohel, Nederland - bats around the house"
		],
		[
			"aporee_67225_77769",
			"250413030316bioladenmentindemetercafe7.mp3",
			"Dorfstraße 10, 19376 Ruhner Berge, Germany - Chicken, cows and a pig at a Demeter Bauernhof"
		],
		[
			"aporee_65870_76089",
			"montagechalinarguesv3.mp3",
			"3 Imp. de la Pinatelle, 15170 Neussargues en Pinatelle, France - Wake up Bats"
		],
		[
			"aporee_42442_48404",
			"FoxScreamingColchesterHomeGarden.mp3",
			"3 Harp Meadow Ln, Colchester CO2 7LB, UK - Fox Screaming, 1am."
		],
		[
			"aporee_68716_80531",
			"2504130545pigsclsrobinloudblackcapdistchiffchaffpgnedit.mp3",
			"Pigs and wildlife midnight to midnight, Chediston, East Suffolk, Suffolk, England, United Ki"
		],
		[
			"aporee_60683_69736",
			"ArtousteLarunsmoutonclochetrain.mp3",
			"VJX3+2W Laruns, France - sheep"
		],
		[
			"aporee_47460_53932",
			"fox20200203193156.mp3",
			"Teofila Mateckiego, balcony - fox chase"
		],
		[
			"aporee_48991_55788",
			"DawnchorusFriedhofColumbiadammedit.mp3",
			"Unnamed Road, 10965 Berlin, Germany - Dawn chorus with fox barks, a nightingale, blackbirds"
		],
		[
			"aporee_71328_83218",
			"musrai110124sounddevicesschoeps.mp3",
			"Alpette, Piemonte, Italia - Canavesound: Goats in winter / Capre in inverno"
		],
		[
			"aporee_24411_28333",
			"20140725WildschweineberTropfsteinhhleWiehl.mp3",
			"Wildpark Wiehl-Tropfsteinhöhle, 51674 Wiehl, Deutschland - Wildschweine / Wild Pigs"
		],
		[
			"aporee_65869_76088",
			"goatsProfitisIlias.mp3",
			"X9C5+3X Farida, Griechenland - goats and bells"
		],
		[
			"aporee_49937_56951",
			"57BISantoriniEncounterwithhorsebinaural.mp3",
			"Horse, Santorini, Grecja - (57) BI Horse - close encounter"
		],
		[
			"aporee_62755_73741",
			"041820240129AMnocturnalbirdandbatactivity56kHzinclWSi.mp3",
			"Soundctuary Cappaduff, County Clare, Ireland - nocturnal bird and bats 56kHz"
		],
		[
			"aporee_32847_37747",
			"Herdedgoats.mp3",
			"48600 Gökbel/Ortaca/Muğla, Turkey - Herded goats"
		],
		[
			"aporee_48794_84758",
			"202606242313foxes.mp3",
			"45 Mapesbury Rd, London NW2 4HJ, UK - Nocturnal Fox Vixen and Hidden Water"
		],
		[
			"aporee_66492_76883",
			"BIRDMiscPortfolioABirdSoundsBeltedKingfisherTribbleFLORessenceZoomH4Parabolicmicupload.mp3",
			"Deer Island, 12603 Sunnybrook Rd, Savannah, GA 31419, USA - Belted Kingfisher"
		],
		[
			"aporee_25840_29907",
			"CowseatinggrassinBourgueil.mp3",
			"Bourgueil, France - Cows eating grass in Bourgueil"
		],
		[
			"aporee_13296_15531",
			"goatsmontargil.mp3",
			"Montargil, 7425 Ponte de Sor Municipality, Portugal - goats and dogs-alentejo"
		],
		[
			"aporee_67638_78292",
			"Capanmarbreriecowbell.mp3",
			"7925 Rte du Col D’Aspin, 65710 Campan, France - bells of the cows in the mountain"
		],
		[
			"aporee_72674_84849",
			"BouconneWildboar03.mp3",
			"Pibrac, Occitanie, France - Bouconne Wild boar"
		],
		[
			"aporee_73480_85883",
			"NOCTURNALCOWSDEARS260827.mp3",
			"Nocturnal cows and deers Pescocostanzo, Abruzzo, Italy - Nocturnal cows and deers"
		]
	],
	[
		[
			"aporee_64669_74634",
			"2407010461frammAporee.mp3",
			"SJ, 6M9W+9F5, Longyearbyen 9170, Svalbard e Jan Mayen - Longyearbyen, Svalbard islands. Dogs"
		],
		[
			"aporee_19886_23138",
			"swans.mp3",
			"Sintra, gardens around Palácio da Pena - black swans"
		],
		[
			"aporee_26858_30968",
			"ReservoirGeese.mp3",
			"Anglers Country Park, Wakefield, West Yorkshire WF4 2EB, UK - Reservoir Geese"
		],
		[
			"aporee_54263_62038",
			"AngrySeagulls.mp3",
			"290 Rue de la Commune O, Montréal, QC H2Y, Canada - angry seagulls at noon"
		],
		[
			"aporee_44066_50133",
			"Feedingseagulsandotherbirds.mp3",
			"Hack Kampmanns Pl. 1, 8000 Aarhus, Denmark - Feeding seagulls"
		],
		[
			"aporee_36884_42267",
			"racecrop.mp3",
			"mlaka, Borov gozdiček - ducks"
		],
		[
			"aporee_32496_37362",
			"Babyseagullsforaporee.mp3",
			"South Walks Road, Dorchester, Dorset, UK - Seagulls and jackdaws nesting at dusk"
		],
		[
			"aporee_59298_68058",
			"0121401lonepersonfeedingducksgeesenrSpielplatzInselwalledit.mp3",
			"Lone person throwing bread to the duck and geese, Inselwall 12, 38114 Braunschweig, Germany"
		],
		[
			"aporee_58800_67466",
			"20220927CanardstangsIxellesTascam.mp3",
			"Av. du Général de Gaulle 21, 1050 Ixelles, Belgique - Ducks and Fountain"
		],
		[
			"aporee_56134_64191",
			"Hundredsofcrowsandducksinaprivatelake.mp3",
			"RMFM+F6 Orgerus, France - Hundreds of crows and ducks in a private lake"
		],
		[
			"aporee_48306_54948",
			"Easterskarganzenenkikkers317.mp3",
			"Richard Jungweg 3, 8463 TL Rotsterhaule, Nederland - geese and frogs in Easterskar"
		],
		[
			"aporee_52776_60295",
			"SwansBellsWorcester.mp3",
			"Swans and Bells - Swan Sanctuary, Riverside, Worcester UK"
		],
		[
			"aporee_56059_64092",
			"LadybowerGeese.mp3",
			"C7V3+35 Hope Valley, UK - Ladybower-Geese"
		],
		[
			"aporee_37509_42952",
			"EppingForest.mp3",
			"Knighton Wood, Epping Forest. - Feeding Ducks in Epping Forest."
		],
		[
			"aporee_22699_26344",
			"SchloparkBorbeckEntenteich02.mp3",
			"Borbeck - Mitte, Essen, Deutschland - essen, schloß borbeck, lake with ducks"
		],
		[
			"aporee_52767_62484",
			"OWLSDUCKSAPPLES101021b.mp3",
			"Pergola, Malvern, UK - Owl Apple Ducks"
		],
		[
			"aporee_20045_23340",
			"duckt.mp3",
			"Porto, Jardins do Palácio de Cristal do Porto - ducks"
		],
		[
			"aporee_64075_73897",
			"2405050024nightimefrogsedit.mp3",
			"Kozmice bird meadows audio stream, dawn choruses, midnight frogs, swans in flight, W43P+X4 K"
		],
		[
			"aporee_23636_27479",
			"swanpond.mp3",
			"Morasko, close to Campus UAM, Moraskie ponds - swan with cygnets"
		],
		[
			"aporee_39108_44674",
			"DUCKSJARDIMACHADA.mp3",
			"IC20, 2810-262 Almada, Portugal - Ducks"
		],
		[
			"aporee_38555_44067",
			"081120175SwansAtRockyCoveWagylCaves.mp3",
			"Rocky Cove, near Wagyl Cave, North Fremantle - 2 Swans and 3 Cygnets in the Swan River"
		],
		[
			"aporee_58621_67258",
			"0011614Buchgeese3trainsvoicesatendedit1.mp3",
			"Geese chatter on a beautiful autumn day, JFMQ+75 Berlin, Germany - Geese chatter on a beauti"
		],
		[
			"aporee_31002_35643",
			"GeeseinStJamesPark.mp3",
			"London, UK, St James Park - Chattering Geese"
		],
		[
			"aporee_62059_71408",
			"EgretsTernsfeeding.mp3",
			"Egrets & Terns feeding"
		],
		[
			"aporee_47203_53639",
			"Cormorantseagullwavesflapping2HogIslandTomalesBayCaliforniaJun12019RadioAporeeEdit.mp3",
			"Hog Island - Hog Island Cormorants and other Ambience"
		],
		[
			"aporee_52801_60320",
			"GullsSwansWorcester.mp3",
			"Gulls and Swans - Severnside, Worcester, UK"
		],
		[
			"aporee_28094_32373",
			"gulspier.mp3",
			"Funchal, Marina - morning seagulls"
		],
		[
			"aporee_14143_16472",
			"cnacledemouetteN.mp3",
			"Capécure Boulogne-sur-Mer, France - Cycle of gulls-cénacle de mouettes"
		]
	],
	[
		[
			"aporee_49598_56557",
			"MusesAntTinkloSlavantai202068.mp3",
			"Šlavantai, Lithuania - Flies on a protective aluminium mesh"
		],
		[
			"aporee_70514_82218",
			"FranceLaClapereNightCricketsStereoBlumlein.mp3",
			"Les Cluses, Occitanië, Frankrijk - Nighttime Crickets"
		],
		[
			"aporee_65627_75795",
			"Miudainsectnightlifelonggrassaporee.mp3",
			"Miuda insect nightlife_long grass"
		],
		[
			"aporee_70552_82256",
			"FranceMoulinDeCostLeDerbouxNightCricketsStereoBlumlein.mp3",
			"Buis-les-Baronnies, Auvergne-Rhône-Alpes, Frankrijk - Crickets at night near Le Derboux"
		],
		[
			"aporee_46847_53193",
			"1020191107141805.mp3",
			"대한민국 서울특별시 서초구 양재2동 126 - Yangjaecheon, Autumn, Crickets"
		],
		[
			"aporee_64871_74912",
			"domainedelasablirecicadaLR.mp3",
			"7996+CH Saint-Privat-de-Champclos, France - cicada field"
		],
		[
			"aporee_65042_75131",
			"logantsstridulating08201630.mp3",
			"Utena, Lithuania, ants in a log"
		],
		[
			"aporee_72658_84831",
			"upload20260705110749.mp3",
			"Why do the winged ants gather? 사성암 주변"
		],
		[
			"aporee_32989_37902",
			"Hornbythatchingantactivity.mp3",
			"Hornby Island, BC, Canada - Thatching ants, forest ambience"
		],
		[
			"aporee_67264_77815",
			"GentlewindstreefrogsandinsectsbeneathAtweaforestfloorGhana.mp3",
			"XH9V+2F Yonso, Ghana - Gentle winds, tree frogs and insects beneath Atwea forest floor, Ghan"
		],
		[
			"aporee_54787_62647",
			"plasticfly.mp3",
			"Teofila Mateckiego, Poznan, Polska - fruit flies"
		],
		[
			"aporee_34716_39912",
			"CAPSSwampSolofrogatsunset.mp3",
			"85690 Notre-Dame-de-Monts, France - Solo insect in the forest"
		],
		[
			"aporee_27759_31991",
			"2015050216Uhr.mp3",
			"Langel, Köln, Deutschland - Am Bienenstock / At the beehive"
		],
		[
			"aporee_61454_70681",
			"20230823SauveterrejardinClochesSeptheuresD100XY.mp3",
			"Le Bourg, 47500 Sauveterre-la-Lémance, France - Morning ambience, bells and insects"
		],
		[
			"aporee_19048_22092",
			"cvrcky.MP3",
			"Staré Mesto, Slovenská republika - true crickets"
		],
		[
			"aporee_64630_74590",
			"1181ABUSTKAforestatmoinsectswindtreesounds240501at1708.mp3",
			"Resident Rene, Przewłoka, Ustka, Poland - 1181 Forest atmo, insects, wind (AB)"
		],
		[
			"aporee_69366_80724",
			"smallantsondeadtree08231725.mp3",
			"Šventupys, Lithuania, stridulating ants"
		],
		[
			"aporee_50482_57576",
			"SkruzdesAntPagaliukoSlavantai2020722.mp3",
			"Šlavantai, Lithuania - Ants marching along a twig"
		],
		[
			"aporee_57961_66396",
			"2208160208.mp3",
			"Refuge Krevatia, Μπαρμπαλά, Dion 601 00, Greece - Late night mountain insects"
		],
		[
			"aporee_64929_74985",
			"AMBInscstereo04082024cricketsducksairplanehitland002.mp3",
			"Molenweteringpad, 2911 BC Nieuwerkerk aan den IJssel, Netherlands - Crickets and geese"
		],
		[
			"aporee_68879_79903",
			"20250713portlaNelletransatgrillons13hCSauvaget.mp3",
			"Chemin des Montilles, Les Plages-Sud, Port-la-Nouvelle, Narbonne, Aude, Occitanie, France mé"
		],
		[
			"aporee_68791_79798",
			"20181028GRILLONforetdoisutepcalmCSauvaget.mp3",
			"Wat Khao Wong, นว.ถ1-0019, Ban Khao Fa, Takhli, Nakhon Sawan, Thaïlande - Crickets of the fo"
		],
		[
			"aporee_39110_44676",
			"CICADAALMADA.mp3",
			"R. Padre António Vieira 4C, 2800-022 Almada, Portugal - Loud cicada @ garden, Almada"
		],
		[
			"aporee_69444_80842",
			"francepyreneesnightriverinsects.mp3",
			"Orlu, Foix, Ariège, Occitania, Metropolitan France, 09110, France - france_pyrenees_night_ri"
		],
		[
			"aporee_46799_53145",
			"820191107074643.mp3",
			"대한민국 서울특별시 서초구 서초4동 서초중앙로28길 10 - Summer, Amaemi Cicada(Meimuna opalifera), Apartment Park"
		],
		[
			"aporee_33316_38317",
			"Ambcampagneauvergnemouches.MP3",
			"63120 Courpière, France - Summer field with flies"
		],
		[
			"aporee_14490_16859",
			"01insetti.mp3",
			"Valdisotto SO, Italia - insects"
		],
		[
			"aporee_67205_77746",
			"LoudFrogandChorusInsectsnearStreamPantuaseGhana.mp3",
			"3Q44+3V, Koforidua, Ghana - Loud Nightjar and Chorus Insects near Stream, Pantuase, Ghana."
		],
		[
			"aporee_66178_76508",
			"CricketsMurmanskbest.mp3",
			"Murmanská 1250/5, 100 00 Praha 10-Vršovice, Czechia - Crickets at dusk"
		],
		[
			"aporee_74097_86689",
			"202507251hgrillonsrabastensClaireSauvaget.mp3",
			"Rabastens, Occitanie, France - crickets during the night"
		],
		[
			"aporee_59774_68619",
			"MUSEODIFFUSOEXEWindBirdsTreesInsectsMono9624DR60MKE600DayTimeMonteLaNoceSantAntiocoSardegnaITA03.mp3",
			"2CWQ+56 Sant'Antioco SU, Italia - MUSEODIFFUSO.EXE, Wind, Birds, Trees, Insects, Mono, 9624,"
		],
		[
			"aporee_68869_79892",
			"20250714portlaNellecheminaupiedlune0h30CSauvaget.mp3",
			"Chemin des Vignes, Les Plages-Sud, Port-la-Nouvelle, Narbonne, Aude, Occitanie, France métro"
		],
		[
			"aporee_65062_75153",
			"FloranceitalyPiazzaSantoSpiritorestaurantspeoplewalkingbycricketsandnocricketsattheendwildrhythmsoftbasskickdrumABomnihumanobserver.mp3",
			"Piazza Santo Spirito, 5-6, 50125 Firenze FI, Italy - big restaurant square with crickets."
		],
		[
			"aporee_46815_53161",
			"9120191107095227.mp3",
			"대한민국 서울특별시 서초구 반포동 1117 - Banpo Jugong Apartment, Cicada, Magpie"
		],
		[
			"aporee_53960_61681",
			"8102019637pmGrasslandsinsects.mp3",
			"Shangying Street, Xiangshan District, Hsinchu City, Taiwan 300 - Insects at Grasslands Meado"
		]
	],
	[
		[
			"aporee_38530_44041",
			"ScreamingPihax2foretmatinABBR170913T02.mp3",
			"Tauary (Amazonian Rainforest) - Screaming Piha in the Amazonian Rain Forest"
		],
		[
			"aporee_52560_60061",
			"filhotesmaritacacserra.mp3",
			"Tangará, Rio Acima - MG, 34300-000, Brasil - Baby pionus (parrots) screaming"
		],
		[
			"aporee_38549_44060",
			"YellowrumpedCaciqueORTFBR170921T08.mp3",
			"Tauary (Amazonian Rainforest) - Yellow Cacique"
		],
		[
			"aporee_52703_60214",
			"RedMangrovePropRoots.mp3",
			"Coquina Beach Mangrove, Bradenton Beach, Florida, USA - Red Mangrove Prop Roots"
		],
		[
			"aporee_40558_46301",
			"oakislandsauvieilandor20180518.mp3",
			"Oak Island, Sauvie Island OR 97231, USA - Oregon White Oak Savanna, Sauvie Island"
		],
		[
			"aporee_38140_43624",
			"Picapauforetinondablelegerefeuillesarbrestombent7minABBR170909T02.mp3",
			"Tauary (Amazonian Rainforest) - Woodpecker in the amazonian rainforest"
		],
		[
			"aporee_71750_83776",
			"forestdaysounds.mp3",
			"Enrico home, Yarinacocha, Ucayali, Peru - afternoon amazon forest sounds"
		],
		[
			"aporee_71730_83742",
			"Screechowlamazon.mp3",
			"Enrico home, Yarinacocha, Ucayali, Peru - screech owl in the amazon forest"
		],
		[
			"aporee_55408_63311",
			"Selvadeda3MoconMisiones.mp3",
			"Salto Horacio, Ruta Provincial 2, Misiones, Argentina - Daylight jungle"
		],
		[
			"aporee_70110_81663",
			"ShikanoshimaJungle2MASTER.mp3",
			"Higashi Ward, Fukuoka Prefecture, Japan - Jungle"
		],
		[
			"aporee_64373_74289",
			"ParrotsofSFeverywhere.mp3",
			"72 Farview Ct, San Francisco, CA 94131, USA - Cherry-Top Parrots of San Francisco"
		],
		[
			"aporee_62968_72432",
			"ParrotsScrubJaysandHummingbirdsonTwinPeaks.mp3",
			"2 Parkridge Dr, San Francisco, CA 94131, USA - Parrots and Other Birds on Twin Peaks, San Fr"
		],
		[
			"aporee_54430_62261",
			"820eBICHORZOWParrotsatZOO2106260486.mp3",
			"ZOO, Chorzów, Poland - (820 BI) Parrots"
		],
		[
			"aporee_66030_76337",
			"0011357Kleinegartencagedbirdsbudgieslovebirdsparrotsvoiceschildpapagaiedit.mp3",
			"Bird aviary amongst the gardens - budgerigars, love birds & parrots, Hohenschönhauser Str. 8"
		],
		[
			"aporee_72928_85145",
			"pappagalli.mp3",
			"Villa Doria Pamphili, Rome, Lazio, Italy - my birthday parrots"
		]
	],
	[
		[
			"aporee_70779_82527",
			"ParcoValentinolaghettoghiacciatoFavriaZoomH6e50126.mp3",
			"Favria, Piemonte, Italia - Canavesound: Frozen lake in Valentino Bonaudo municipal park / La"
		],
		[
			"aporee_65306_75425",
			"Thunderstorm200924.mp3",
			"The Common, Cranleigh GU6 8NS, UK - Thunder and rain"
		],
		[
			"aporee_33983_51612",
			"1907061508longrecordingblancaabrahamcasa.mp3",
			"30540 Tollos, Murcia, Spain - thunder and rain"
		],
		[
			"aporee_42979_49032",
			"RainandthunderduringthenightBrasilMGORTFBR181224T01.mp3",
			"Tangara, Rio Acima, Brazil - Rain and thunder during the night, in Brazil"
		],
		[
			"aporee_42268_48196",
			"ThunderandraininSaoPaulowithlightraininbackgroundBR180328T02.mp3",
			"R. Alabastro, Aclimação, São Paulo - Thunder and rain in Sao Paulo"
		],
		[
			"aporee_63366_72902",
			"THUNDERLISBON48.mp3",
			"THUNDER RAIN, R. Cidade de Bolama, 381 Olivais Sul, 1800-077 Lisboa, Portugal - THUNDER RAIN"
		],
		[
			"aporee_27893_32148",
			"140810caldera2.mp3",
			"Caldara di Manziana - Hiss and bubbling (volcano)"
		],
		[
			"aporee_38679_44195",
			"MelakaASJPeringgit16Nov2017.mp3",
			"Lorong Cenderawasih, Pantai Peringgit, 75400 Melaka, Malaysia - Thunder"
		],
		[
			"aporee_10272_16622",
			"thunder37.mp3",
			"Poznan, balcony - continuous thunder"
		],
		[
			"aporee_68636_79569",
			"STORMGentlewithsomedistantthunder.mp3",
			"Impasse des Plas, Chantaduc, Saint-Ferréol-des-Côtes, Ambert, Puy-de-Dôme, Auvergne-Rhône-Al"
		],
		[
			"aporee_41035_46829",
			"ThunderandraininsouthofFranceduringsummer18081225min.mp3",
			"Calot, Azillanet, France - Thunder and rain during summer in South of France"
		],
		[
			"aporee_19025_22067",
			"THUNDERLIGHTNINGJULY2013SPHEREX4000011MAX.mp3",
			"Wedmore, Somerset, UK - Big Thunder Storm"
		],
		[
			"aporee_60183_69123",
			"ThunderHanleyRoad9523.mp3",
			"Summer Thunder, Malvern, UK"
		],
		[
			"aporee_41798_47650",
			"RainandthunderinThailandTH181001T01.mp3",
			"Ban Na Tin (Krabi Province) - Rain and thunder in Thailand"
		],
		[
			"aporee_64313_74208",
			"kuktiskiaiwood.mp3",
			"Mintaučiai, Lithuania, rain and thunder"
		],
		[
			"aporee_51675_58977",
			"ZOOM001920201219204321.mp3",
			"10C Brett Avenue, Takapuna, Auckland 0622, New Zealand - water drips in lava cave"
		],
		[
			"aporee_71113_82937",
			"0161245ducksmallardspickingupcrumbsfightingeachothercootdisttramsedit.mp3",
			"Frenetic mallard ducks competing for bread crumbs on the banks of the frozen lake, Berlin, G"
		],
		[
			"aporee_27892_32146",
			"140810caldera1.mp3",
			"Caldara di Manziana - Small mud pools"
		],
		[
			"aporee_60993_70117",
			"PS21GreyTreefrogsThunderexcerpt.mp3",
			"3016 66, Chatham, NY 12037, USA - PS21 - Grey Treefrogs and thunder"
		],
		[
			"aporee_68635_79568",
			"STORMgentlethenhail.mp3",
			"Impasse des Plas, Chantaduc, Saint-Ferréol-des-Côtes, Ambert, Puy-de-Dôme, Auvergne-Rhône-Al"
		],
		[
			"aporee_52570_60075",
			"20210311blkbrdthunderstormcracklyrainhitsonmics1715edit.mp3",
			"Das Nasse Dreieck (The Wet Triangle), wildlife and the distant city in a secluded green spac"
		],
		[
			"aporee_45370_51523",
			"ThunderGentleRain10061920190715152728.mp3",
			"Copernicuslaan 29, 2561 VA Den Haag, Nederland - Thunder and rain"
		],
		[
			"aporee_57962_66398",
			"17082022Thunder.mp3",
			"62 Goldman Cl, London E2 6EF, UK - Heavy rain with spots of rumbling thunder"
		]
	],
	[
		[
			"aporee_59847_68711",
			"frogshydro2.mp3",
			"Vilkabrukiai, Lithuania, frogs underwater"
		],
		[
			"aporee_58579_67209",
			"MeramecBendHydrophone.mp3",
			"Meramec River, Glencoe, Missouri, USA - Meramec Bend Hydrophone"
		],
		[
			"aporee_53720_61407",
			"791eHYKAKANCthuluhydrophonewaterrecording2105230396.mp3",
			"Underwater Kakan, Croatia - (791 HY) Cthulhu at Kakan"
		],
		[
			"aporee_19394_22520",
			"hidro552.mp3",
			"Asker, Norway, hydrophone"
		],
		[
			"aporee_65678_75860",
			"BigCreekHydrophone.mp3",
			"Big Creek, Moscow Mills, Missouri, USA - Big Creek Hydrophone"
		],
		[
			"aporee_56040_64065",
			"azuolynashydro.mp3",
			"Ąžuolija, Lithuania, underwater"
		],
		[
			"aporee_37473_42908",
			"potiltukertuonas.mp3",
			"lake Kertuoja, Lithuania, underwater"
		],
		[
			"aporee_52876_60410",
			"dampipehydro.mp3",
			"Maneiciai, Lithuania, underwater listening"
		],
		[
			"aporee_44373_50462",
			"1618underjetty.mp3",
			"Platania, Crete, underwater"
		],
		[
			"aporee_48801_55556",
			"sventojiunderwatervlf.mp3",
			"river Sventoji, Lithuania, underwater and atmospheric VLF"
		],
		[
			"aporee_48984_55779",
			"buozgalviaiizotope.mp3",
			"Stabulankiai, Lithuania, tadpoles underwater"
		],
		[
			"aporee_44518_50613",
			"1662hydrobay.mp3",
			"Galatas, Crete, underwater"
		],
		[
			"aporee_53767_61467",
			"Utenostvenkinysunderwater.mp3",
			"Utena, Lithuania, Kloviniai lake underwater"
		],
		[
			"aporee_64646_74608",
			"bistrampolisunderwater.mp3",
			"Barklainiai I, Lithuania, pond underwater"
		],
		[
			"aporee_67439_78047",
			"rivadelgardalakeattrackhydro04231725.mp3",
			"Passeggiata, Riva del Garda TN, Italy, underwater listening"
		],
		[
			"aporee_44325_50409",
			"limanistonesunderwater.mp3",
			"Kissamos, Crete, bay underwater"
		],
		[
			"aporee_54186_61949",
			"lakeAlausasreedshydro.mp3",
			"Alausai, Lithuania, reeds underwater"
		],
		[
			"aporee_57755_66121",
			"ventamolashydro.mp3",
			"Ventė Cape, Lithuania, underwater"
		],
		[
			"aporee_51329_58580",
			"sventojiunderwater2.mp3",
			"Vyzuonos, Lithuania, river Sventoji underwater"
		],
		[
			"aporee_45687_51876",
			"sventojiunder1.mp3",
			"Anykščiai, Lithuania, river underwater"
		],
		[
			"aporee_56779_64946",
			"Baltyshydrophone.mp3",
			"Vyžuonos, Lithuania, lake Baltys underwater"
		],
		[
			"aporee_49587_56541",
			"kertuojashydrogeo.mp3",
			"lake Kertuojai, Lithuania, hydrophone in the sand"
		],
		[
			"aporee_49878_56887",
			"lakeinthewoodunder.mp3",
			"Voverynė, Lithuania, lake underwater"
		],
		[
			"aporee_61011_70136",
			"Cibragishydroaquabet.mp3",
			"Ščiurys, Lithuania, hydrophone listening"
		],
		[
			"aporee_54793_62653",
			"anyksciaisventojihydrophone.mp3",
			"Anyksciai, Lithuania, hydrophone"
		],
		[
			"aporee_40676_46448",
			"vyzuonapotiltuunder.mp3",
			"Vyžuonos, Lithuania, river underwater"
		],
		[
			"aporee_61372_70584",
			"LAGOJARDIMBOTANICOHYDROFONE.mp3",
			"Hydrophone on pond Sereia Garden, Praça República, 3000-019 Coimbra, Portugal - Hydrophone o"
		],
		[
			"aporee_37376_42801",
			"FloatingPointHydroAmbiance.mp3",
			"Floating Point Float Centre, Pangbourne - Float Tank Hydrophone"
		],
		[
			"aporee_46351_52653",
			"Mindaugasbridgeunderwater.mp3",
			"Vilnius, Lithuania, river Neris underwater"
		],
		[
			"aporee_32742_37629",
			"Vyzuoneleskanalas.mp3",
			"Vyzuoneles. Lithuania, underwater activity"
		],
		[
			"aporee_53810_61516",
			"anyksciaisventojihydro.mp3",
			"Anykščiai, Lithuania, river Sventoji through hydrophone"
		],
		[
			"aporee_70180_81778",
			"Krakowrivehydro11071430.mp3",
			"Krakow, Poland, river Wisla underwater"
		],
		[
			"aporee_57085_65303",
			"lakelydekisunder.mp3",
			"Vyžuonos, Lithuania, lake Lydekis underwater"
		],
		[
			"aporee_57805_66173",
			"kintaismalldamhydro.mp3",
			"Povilai, Lithuania, small dam underwater"
		],
		[
			"aporee_67605_78257",
			"Leccohydro04271100.mp3",
			"Lecco LC, Italy, lake underwater"
		],
		[
			"aporee_60813_69891",
			"vyzuonumanorunderwater.mp3",
			"Vyžuonos, Lithuania, pond underwater"
		]
	],
	[
		[
			"aporee_51116_58347",
			"VogelimDornbusch.mp3",
			"Im Dornbuschwald 1A, 18565 Insel Hiddensee, Deutschland - Nightingale and blackbirds"
		],
		[
			"aporee_53172_60759",
			"20200519castlehillearlymorning.mp3",
			"Castle Hill - Dawn Chorus"
		],
		[
			"aporee_60457_69451",
			"2305212153Sunlateduskautobahntraffic2ngalesfrogsvdistcuckoovoicessngthrshedit.mp3",
			"Impressive birdsong, and frogs, beside the Oker River close to autobahn 392. Recordings from"
		],
		[
			"aporee_47840_54361",
			"20190507230520.mp3",
			"Unnamed Road, Гунча, Вінницька область, Україна, 23724 - Spring, nightingale singing"
		],
		[
			"aporee_69216_80390",
			"TomasSenkyrikgreatreedwarblerWetlandDawnChoruss08062025.mp3",
			"Vranovice nad Svratkou, Vranovice, okres Brno-venkov, South Moravian Region, 691 25, Czechia"
		],
		[
			"aporee_71780_83834",
			"ForestGlade.mp3",
			"Miyawaka, Fukuoka Prefecture, Japan - Forest Glade"
		],
		[
			"aporee_64495_74433",
			"2406142048trainhornsngthrshdistchaffinchedit.mp3",
			"Forest evening and dawn, audio stream from abandoned Soviet military base of Vogelsang, 394C"
		],
		[
			"aporee_60095_69029",
			"0010531dawnchorusKarlstrbackgdnplaneblkbrdgrtitraindropswindtramsedit.mp3",
			"Dusk and dawn blackbirds, bells and trams in the neighbourhood, Karlstraße 21, 38106 Braunsc"
		],
		[
			"aporee_67069_77596",
			"CubiressurCinobleFranceforest02.mp3",
			"29 Au Moulin, 11190 Cubières-sur-Cinoble, France - Cubières-sur-Cinoble, France forest 02"
		],
		[
			"aporee_44137_50206",
			"cuckoomorning01May2019.mp3",
			"Punnetts Town, Heathfield TN21 9PJ, UK - Cuckoo Calling 1 May 2019"
		],
		[
			"aporee_33795_38875",
			"TsendzeRusticCampsite.mp3",
			"Tsendze Rustic Campsite,Kruger Park, South Africa - Dawn Chorus"
		],
		[
			"aporee_50029_57063",
			"1munnarvroegvogelstempelhaanrelikz75120200628150732.mp3",
			"13, Nullatanni, Munnar, Kerala 685612, India - dawn Munnar - over the valley"
		],
		[
			"aporee_19801_23000",
			"Signofthebellbird23Septemberdawnchorus002dawnchorus.mp3",
			"Kennedys Bush, Christchurch 7672, New Zealand - Dawn chorus at Sign of the Bellbird"
		],
		[
			"aporee_67143_77679",
			"krkavcizabitrokle2.mp3",
			"24MH+7H Chyňava, Česko - conspiracy of ravens, part 2"
		],
		[
			"aporee_53640_79867",
			"2amJulyNight.mp3",
			"Dawn, 6-6-21, Malvern, UK - 2am July 13th"
		],
		[
			"aporee_67948_78667",
			"apr1825brockenhurstlogbench907.mp3",
			"Goldsmiths Hill, Brockenhurst, New Forest, Hampshire, England, SO42 7QH, United Kingdom - Br"
		],
		[
			"aporee_31365_36050",
			"20160221182718mwfduskms.mp3",
			"Crosby Township, OH, USA - Miami Whitewater Forest at dusk"
		],
		[
			"aporee_63516_73086",
			"2403210512dawnchorusuniformfewoutstandingsoundsrobinsngthrushwdpgncityroarsirensedit.mp3",
			"Early spring birdsong, rain and city roar; 36hrs in the Prenzlauerberg Volkspark, GFQ6+2J Be"
		],
		[
			"aporee_66173_76499",
			"ZOOM0007LRA.mp3",
			"VF8P+26 Halls Gap VIC, Australia - Sounds of a forest"
		],
		[
			"aporee_58269_66834",
			"OwlCreekCascade.mp3",
			"Owl Creek, Queeny Park, Town and Country, Missouri, USA - Owl Creek Cascade"
		],
		[
			"aporee_52572_60081",
			"GreentreePondSpringPeeper.mp3",
			"Greentree Pond Spring Peeper, Kirkwood, Missouri, USA - Greentree Pond Spring Peeper"
		],
		[
			"aporee_41103_46900",
			"BoulderLakeforAporee.mp3",
			"Tenas Creek Rd, Darrington, WA 98241, USA - Boulder Lake"
		],
		[
			"aporee_28106_32385",
			"norte.mp3",
			"Madeira, Levada do Norte - cave"
		],
		[
			"aporee_18037_20950",
			"pathOfseasonsPapir29maj20131533.mp3",
			"path of seasons, Piramida, Maribor, Slovenia - spring"
		],
		[
			"aporee_31795_36519",
			"Ciszanocna20160403PawlowiceLS110199.mp3",
			"Solec nad Wisłą, Polska - Early spring night on the small lake"
		],
		[
			"aporee_66689_77119",
			"25030107420747crowflocksmobbingplanegrtitschaffinchlssptwdpkrdrumSBahnedit.mp3",
			"St Elisabeth II cemetery early spring audio stream, Wollankstraße 66, 13359 Berlin, Germany"
		],
		[
			"aporee_40799_46574",
			"20180718WorldListeningDayShoalCreekTrailAustinTX.mp3",
			"Shoal Creek Greenbelt Trail, Austin, TX 78703, USA - Shoal Creek at dusk"
		],
		[
			"aporee_55979_63984",
			"westernChorusFrogredLock03192022aporee.mp3",
			"7CRM+4R Brecksville, OH, USA - Chorus frogs and Spring Peepers, 2022"
		],
		[
			"aporee_63516_73083",
			"2403201830neardarktabletennisvoicessngthrshcityroarwrenclsvoicesedit.mp3",
			"Early spring birdsong, rain and city roar; 36hrs in the Prenzlauerberg Volkspark, GFQ6+2J Be"
		],
		[
			"aporee_15112_17634",
			"121024003.mp3",
			"Asola MN, Italy - drops from a fountain"
		],
		[
			"aporee_54704_62561",
			"OUTRO024.mp3",
			"CGC7+J3 South Hill, NY, USA - Creek with crows"
		],
		[
			"aporee_58911_67594",
			"WhiteOakStreamlet.mp3",
			"Owl Creek, Queeny Park, Town and Country, Missouri, USA - White Oak Streamlet"
		],
		[
			"aporee_58111_73471",
			"snakestreamleth1e.mp3",
			"Andreikėnai, Lithuania, water spring - rhythmic water spring"
		],
		[
			"aporee_53748_61445",
			"BigCreek20210619185124.mp3",
			"Big Creek, Indian Camp Creek Park, Foristell, Missouri, USA - Big Creek"
		],
		[
			"aporee_67626_78280",
			"Srubupotoku5odpoledne4548k.mp3",
			"Jiřetín pod Bukovou 155, 468 43 Jiřetín pod Bukovou, Czechia - Creek on the edge of a forest"
		],
		[
			"aporee_55482_63422",
			"LaumeierCreek.mp3",
			"Laumeier Sculpture Park, St. Louis, Missouri, USA - Laumeier Creek"
		]
	]
], K = "collection:radio-aporee-maps AND licenseurl:*publicdomain* AND title:", Rc = [
	["Voix", `${K}(voices OR voice OR voix OR speaking OR singing OR choir OR prayer OR speech)`],
	["Cloches", `${K}(bells OR bell OR cloches OR glocken OR carillon OR chimes)`],
	["Oiseaux", `${K}(birds OR bird OR blackbird OR nightingale OR owl OR crows OR geese)`],
	["Trains", `${K}(train OR metro OR subway OR tram OR railway OR trains)`],
	["Marché", `${K}(market OR cafe OR bar OR restaurant OR crowd)`],
	["Machines", `${K}(machine OR factory OR engine OR workshop OR escalator OR construction OR elevator)`],
	["Rue", `${K}(accordion OR musicians OR busker OR orchestra OR band OR piano OR violin OR guitar OR music OR drums)`],
	["Jeux", `${K}(playground OR children OR school OR football)`],
	["Matières", `${K}(metal OR gate OR door OR fence OR footsteps OR steps OR ice OR glass)`],
	["Bêtes", `${K}(crickets OR frogs OR cicadas OR frog OR bees)`],
	["Eau", `${K}(fountain OR dripping OR drops OR boat OR harbour OR stream)`],
	["78 tours", "collection:78rpm AND licenseurl:*publicdomain* AND year:[1900 TO 1925]"],
	["Discours", "collection:librivoxaudio AND licenseurl:*publicdomain* AND title:(speeches OR orations OR eloquence OR suffrage)"],
	["Nature", `${K}(wolf OR owl OR sheep OR deer OR seals OR thunder OR toads OR cranes OR ravens OR hive OR nightingale OR woodpecker)`],
	["Animaux", `${K}(wolves OR deer OR stag OR fox OR cows OR horse OR horses OR donkey OR sheep OR goats OR pigs OR monkeys OR howler OR lion OR elephant OR squirrel OR bats OR boar)`],
	["Oiseaux d'eau", `${K}(swans OR swan OR ducks OR loon OR gulls OR geese OR flamingos OR penguins OR herons OR cormorants OR terns OR seagulls OR kittiwakes)`],
	["Insectes", `${K}(insects OR insect OR grasshoppers OR grasshopper OR cicada OR katydid OR bumblebee OR beehive OR ants OR flies OR mosquito OR crickets)`],
	["Tropiques", `${K}(jungle OR rainforest OR amazon OR amazonia OR borneo OR tropical OR mangrove OR savanna OR "cloud forest" OR parrots OR toucan OR gibbons)`],
	["Orages", `${K}(thunder OR volcano OR geyser OR glacier OR hail OR avalanche OR lava OR "ice cracking" OR icicles OR "frozen lake" OR mud)`],
	["Sous l'eau", `${K}(hydrophone OR underwater OR whales OR whale OR dolphins OR seals OR shrimp OR "sea lions" OR fish)`],
	["Forêt", `${K}(woodpecker OR nightingale OR owl OR cuckoo OR forest OR woodland OR dawn OR ravens OR jay OR wren OR robin OR thrush)`]
], zc = 900, Bc = (e, t) => Math.round(e) * 1e3 + Math.round(t);
async function Vc(e) {
	let t = await fetch(e, { signal: AbortSignal.timeout(15e3) });
	if (!t.ok) throw Error(`HTTP ${t.status}`);
	return await t.json();
}
var Hc = /* @__PURE__ */ new Map();
async function Uc(e, t) {
	let n = async (t) => (await Vc(`https://archive.org/advancedsearch.php?${new URLSearchParams([
		["q", Rc[e][1]],
		["fl[]", "identifier"],
		["fl[]", "title"],
		["fl[]", "creator"],
		["sort[]", "identifier asc"],
		["rows", "1"],
		["page", String(t)],
		["output", "json"]
	])}`)).response, r = Hc.get(e), i = await n((r ? t % r : t % 300) + 1);
	return Hc.set(e, i.numFound), i.docs[0] || !i.numFound ? i.docs[0] ?? null : (await n(t % i.numFound + 1)).docs[0] ?? null;
}
async function Wc(e, t, n = 0) {
	let r = new AbortController(), i = setTimeout(() => r.abort(), 15e3), a = await fetch(e, { signal: r.signal });
	if (!a.ok || !a.body) throw Error(`HTTP ${a.status}`);
	let o = a.body.getReader(), s = [], c = 0, l = n + t;
	for (;;) {
		let { done: e, value: t } = await o.read();
		if (e || (!n && !c && t.length > 10 && t[0] === 73 && t[1] === 68 && t[2] === 51 && (l += t[6] << 21 | t[7] << 14 | t[8] << 7 | t[9]), s.push(t), c += t.length, c >= l) || l > 4e6) break;
	}
	if (clearTimeout(i), r.abort(), l > 4e6) throw Error("en-tête trop lourd");
	let u = new Uint8Array(c), d = 0;
	for (let e of s) u.set(e, d), d += e.length;
	return u.slice(n).buffer;
}
function Gc(e, t, n = !1) {
	let r = Array.isArray(n) ? Math.round(n[0] * t) : 0, i = e[0]?.length ?? 0, a = Math.max(0, (Array.isArray(n) ? Math.min(i, Math.round(n[1] * t)) : i) - r), o = new Float32Array(a), s = 1 - Math.exp(-2 * Math.PI * 110 / t), c = 0, l = 0;
	for (let t = 0; t < a; t++) {
		let n = 0;
		for (let i of e) n += i[t + r];
		n = Number.isFinite(n) ? n / e.length : 0, c += (n - c) * s, l += (n - c - l) * s, o[t] = n - c - l;
	}
	let u = Math.max(1, Math.round(t * .02)), d = Math.floor(a / u), f = new Float32Array(d);
	for (let e = 0; e < d; e++) {
		let t = 0;
		for (let n = e * u; n < (e + 1) * u; n++) t += o[n] * o[n];
		f[e] = Math.sqrt(t / u);
	}
	let p = Math.min(d, Math.round((Array.isArray(n) ? 20 : 12) * 50)), m = 0, h = -1;
	for (let e = Math.min(25, d - p); !n && e + p <= d; e += 25) {
		let t = 0, n = 0;
		for (let r = e + 1; r < e + p; r++) t += Math.max(0, f[r] - f[r - 1]), n += f[r];
		let r = t / (n + 1e-6) + Math.min(.2, n / p);
		r > h && (h = r, m = e);
	}
	let g = o.slice(m * u, (m + p) * u), _ = Array.from(f.subarray(m, m + p)).sort((e, t) => e - t), v = _[Math.floor(_.length * .92)] || 0, y = v > 1e-5 ? Math.min(60, .22 / v) : 0, b = Math.min(Math.round(t * .01), g.length >> 1);
	for (let e = 0; e < g.length; e++) {
		let t = g[e] * y;
		g[e] = t / (1 + Math.abs(t) * .35) * Math.min(1, e / b, (g.length - 1 - e) / b);
	}
	let x = [], S = -99;
	for (let e = 2; e < p; e++) {
		let t = f[m + e];
		t > (f[m + e - 1] + f[m + e - 2]) / 2 * 1.5 && t > v * .35 && e - S >= 7 && (x.push(Math.max(0, (e - 1) * u)), S = e);
	}
	if (Array.isArray(n) && x.unshift(0), x.length < 4) for (let e = 0; e < 12; e++) x.push(Math.floor(e * g.length / 12));
	return {
		data: g,
		cuts: Float32Array.from(x.sort((e, t) => e - t).slice(0, 64))
	};
}
var Kc = /* @__PURE__ */ new Map();
async function qc([e, t, n, r, i, a, o], s, c) {
	let l = await c.decodeAudioData(await Wc(`https://archive.org/cors/${encodeURIComponent(e)}/${t.split("/").map(encodeURIComponent).join("/")}`, i ?? 6e5, r));
	return {
		...Gc(Array.from({ length: l.numberOfChannels }, (e, t) => l.getChannelData(t)), l.sampleRate, a !== void 0 && o !== void 0 ? [a, o] : r !== void 0),
		title: n,
		by: s,
		url: `https://archive.org/details/${e}`
	};
}
async function Jc(e, t, n) {
	let r = Lc[e];
	if (t >= zc) try {
		let r = await Uc(e, t * 137), { files: i } = r ? await Vc(`https://archive.org/metadata/${encodeURIComponent(r.identifier)}`) : { files: [] }, a = i.filter((e) => /\.mp3$/i.test(e.name)).sort((e, t) => Number(e.size ?? 9e9) - Number(t.size ?? 9e9))[0];
		if (r && a) return await qc([
			r.identifier,
			a.name,
			r.title ?? r.identifier
		], [r.creator ?? []].flat().join(", "), n);
	} catch {}
	try {
		return await qc(r[t % r.length], "", n);
	} catch {
		return qc(r[(t + 1) % r.length], "", n);
	}
}
function Yc(e, t, n) {
	let r = Bc(e, t), i = Kc.get(r);
	if (i) return Kc.delete(r), Kc.set(r, i), i;
	let a = Jc(Math.min(Rc.length - 1, Math.max(0, Math.round(e))), Math.round(t), n);
	return Kc.set(r, a), a.catch(() => Kc.delete(r)), Kc.size > 16 && Kc.delete(Kc.keys().next().value), a;
}
// src/addons/audio/modular/signs.ts
var Xc = /* @__PURE__ */ "PEACE.LOVE.NO MORE WAR.BREATHE.HOPE.DISARM.TOGETHER.LISTEN.STAY HUMAN.RISE.FREEDOM.TENDER.SILENCE.REMEMBER.UNLEARN FEAR.WE ARE MANY.LIGHT.NOT IN MY NAME.DREAM.NO BORDERS.FRAGILE.WAKE UP.BREAD & ROSES.STILL HERE.MAKE LOVE NOT WAR.EQUAL.DANCE.ONE EARTH.LET GO.SOFT POWER.TOMORROW.SPEAK UP.PAIX.PLUS JAMAIS ÇA.RESPIRE.TENDRESSE.DÉSARMER.ENSEMBLE.ÉCOUTE.RESTER VIVANTS.DEBOUT.LE JOUR SE LÈVE.DU PAIN ET DES ROSES.SANS FRONTIÈRES.DOUCEMENT.LA NUIT REMUE.MÉMOIRE.AIMER.SILENCE, ON RÊVE.PAS EN MON NOM.NI DIEU NI MAÎTRE.LUEUR.ENCORE LÀ.DANSONS.DÉSOBÉIR.LE TEMPS DES CERISES.L’AUBE.VERTIGE.ON CONTINUE.BAISSER LES ARMES.ÉGALES.LA MER MONTE.DEMAIN.PRENDRE SOIN".split("."), Zc = [
	"Poster",
	"Serif",
	"Outline",
	"Repeat",
	"Machine",
	"Ring"
], Qc = [
	["PEACE", ""],
	["DOVE", "M372 22.41c-6.4 33.89 6.8 54.39 32.6 66.3c4.6 8.17 8.4 16.29 11.4 24.39c-15.3-17.02-33.3-25.31-58-13.12c14.1 27.62 35.6 32.42 61.5 23.42c6.2 21 7.7 41.6 6.3 62.4c0 .2 0 .4-.1.6c1 .6 2 1.1 2.9 1.7c4.9 2.9 9.7 5.9 14.3 8.9c.4-3.3.7-6.7.9-10c1.2-17.6.4-35.4-3.3-53.5c26.8 5.1 43-8.6 52.8-33.62c-24.2-2.6-44.9 1.22-55.3 22.92c-2.6-9.4-6-18.9-10.3-28.46c23.7-15.85 37.7-36.07 26-67.62c-22.5 8.53-33.5 22.13-36.3 39.47C412.8 44.33 400.3 28 372 22.41M190.7 62.63C183.4 82.89 176.4 110 172 136.8c-3.2 19.9-5.3 39.7-5.7 56.9c30.4 25.9 63.3 44.6 99.8 46.3c-33.2-52.5-63-120-75.4-177.37M56.82 102.2c3.08 75.4 32.03 178.7 110.68 233.2l5.5 3.8l-2 6.3c-3.2 10.1-7.8 19-15 25.8c-7.3 6.8-16.9 11.2-28.7 13.3c-22.5 4-54.14.8-101.89-7.7c-9.6 24.1-8.29 50.6.43 72.1c8.72 21.3 24.29 36.6 42.1 40.6c24.85-31.8 62.26-70.4 113.56-68.1c52 2.3 111.5-12.1 146.9-47.6c12.5-12.4 23.2-42.3 29.4-68.6s8.7-49 8.7-49l.6-6.1l6-1.6c21.6-5.6 47.6-10.7 76.7-25.4c-8.6-5.8-18.7-12.6-30.4-19.6c-17.9-10.6-37.6-19.8-47.3-20.9c-16.6-1.7-26 1.3-32.5 6.1c-6.4 4.8-10.6 12.2-14.3 21.1c-3.6 8.9-6.4 19-11.4 28.1c-5.1 9.2-14 17.8-26.8 19.2c-56 6.5-103.8-22.9-143.9-60.1c-33-30.6-61.58-66.8-86.38-94.9m376.08 148c-7.1 2.6-13.9 4.9-20.4 6.8c-1.8 6.9-3.7 13.8-5.6 20.7l17.4 4.8c3-10.7 5.9-21.5 8.6-32.3"],
	["BROKEN RIFLE", "m293.558 241.704l-30.06 30.06a167.36 167.36 0 0 0 123.006 23.162l-8.044-40.39a126.16 126.16 0 0 1-84.902-12.832m-139.303 75.694a3.76 3.76 0 0 0 1.13 2.792l18.666 18.666a4.78 4.78 0 0 0 5.07 1.197c4.703-1.845 8.975 3.075 10.728 11.51l6.375 30.459a9.555 9.555 0 0 0 11.31 7.404l4.23-.905a15.385 15.385 0 0 0 11.918-18.217l-6.757-32.287a10.26 10.26 0 0 1 2.743-9.391l27.217-27.218a12.376 12.376 0 0 0 0-17.502l-11.061-11.062l50.894-50.894l-32.278-32.279l-33.151 33.152l3.964 3.964l-70.64 70.64s-.117 14.91-.358 19.97zm57.834-2.003a9.673 9.673 0 0 1 0-13.68l10.712-10.712a9.673 9.673 0 0 1 13.68 0l1.603 1.604a9.673 9.673 0 0 1 0 13.68l-10.745 10.745a9.673 9.673 0 0 1-13.646-.033zm-100.56 161.21a9.9 9.9 0 0 1-1.952 2.784l-5.145 5.145a5.007 5.007 0 0 1-7.08 0l-42.717-42.717a7.91 7.91 0 0 1-.258-10.912l63.37-69.702l.365-.365a10.9 10.9 0 0 1 4.504-2.71l3.59-1.113a11.1 11.1 0 0 0 5.926-4.397l11.71-17.377l23.353 23.353zM384.012 93.991a4.7 4.7 0 0 0-6.648 0l-15.707 15.707l-4.38-4.38l20.926-20.926l8.85 2.468a15.13 15.13 0 0 0 14.769-3.914l26.345-26.345l-9.109-20.012a6.79 6.79 0 0 1 1.38-7.612l.764-.765c2.718-2.718 7.455-3.05 10.173-.332l15.316 15.316l6.582-6.582l6.408 6.408l-6.59 6.59l2.991 2.992l-75.76 75.76l-12.017-12.017l15.707-15.708a4.7 4.7 0 0 0 0-6.648m-40.207 24.45l18.575 18.574a7.193 7.193 0 0 1 .423 9.715l-51.875 61.748a7.193 7.193 0 0 1-10.596.458l-23.527-23.528a7.193 7.193 0 0 1 0-10.172l56.811-56.812a7.193 7.193 0 0 1 10.173 0z"],
	["LOVE", "M480.25 156.355c0 161.24-224.25 324.43-224.25 324.43S31.75 317.595 31.75 156.355c0-91.41 70.63-125.13 107.77-125.13c77.65 0 116.48 65.72 116.48 65.72s38.83-65.73 116.48-65.73c37.14.01 107.77 33.72 107.77 125.14"],
	["GAS MASK", "M245.975 26c-85.496 0-154.808 69.301-154.82 154.797v118.63h15.261c40.814 0 73.9 33.087 73.9 73.901v5.715h13.477a65.7 65.7 0 0 1-4.332-23.354c.477-36.417 30.136-65.689 66.557-65.689c36.42 0 66.079 29.272 66.556 65.69a65.7 65.7 0 0 1-4.334 23.308h13.5v-5.717c.007-40.802 33.076-73.881 73.88-73.9h15.226V180.797C420.833 95.31 351.534 26.013 266.046 26zM180.52 165.896a55.6 55.6 0 0 1 22.11 4.231c20.798 8.613 34.36 28.91 34.36 51.422c.006 30.736-24.909 55.656-55.645 55.656c-22.512.005-42.812-13.553-51.43-34.35c-8.618-20.796-3.856-44.736 12.06-60.656a55.65 55.65 0 0 1 38.545-16.303m146.526.047a55.5 55.5 0 0 1 22.096 4.223c20.788 8.604 34.348 28.884 34.357 51.383c.006 30.736-24.908 55.656-55.645 55.656c-22.498-.005-42.78-13.56-51.388-34.346c-8.609-20.786-3.849-44.71 12.058-60.62a55.62 55.62 0 0 1 38.522-16.296m-71.002 140.514a48.581 48.581 0 0 0-34.35 82.932a48.58 48.58 0 0 0 82.932-34.35h-.045c0-26.813-21.724-48.557-48.537-48.582M256 318a16 16 0 0 1 16 16a16 16 0 0 1-16 16a16 16 0 0 1-16-16a16 16 0 0 1 16-16m-18 34a16 16 0 0 1 16 16a16 16 0 0 1-16 16a16 16 0 0 1-16-16a16 16 0 0 1 16-16m36 0a16 16 0 0 1 16 16a16 16 0 0 1-16 16a16 16 0 0 1-16-16a16 16 0 0 1 16-16m-68.535 46.773l.01.034c-.012-.035 1.943 18.084 1.943 18.084h23.103a67.16 67.16 0 0 1-25.056-18.118m101.06 0l-.004.038l.004-.004zm-.004.038a67.16 67.16 0 0 1-25.042 18.08h23.103c1.94-18.047.016-.147 1.94-18.08zm-99.103 34.322v18.289h97.164v-18.29zm0 34.578V486h97.164v-18.29h-97.164z"],
	["NUCLEAR", "M253.78 17.188c-130.728 0-236.905 106.177-236.905 236.906C16.875 384.824 123.052 491 253.78 491c130.73 0 236.907-106.18 236.907-236.906c0-130.73-106.177-236.906-236.906-236.906zm0 18.687c120.63 0 218.22 97.59 218.22 218.22c0 120.626-97.59 218.218-218.22 218.218c-120.628 0-218.218-97.59-218.218-218.22s97.59-218.218 218.22-218.218zm101.19 46.313l-76.41 132.875c15.916 9.635 25.177 26.33 26.125 43.78h148.407c1.644-70.01-33.49-138.867-98.125-176.656zm-205.126 2.468c-27.1 16.725-50.68 40.147-67.72 69.656c-19.01 32.928-26.926 69.12-26 104.532H196a54.04 54.04 0 0 1 7.188-24.438c5.21-9.024 12.64-16 21.218-20.625zm100.594 141.156a37 37 0 0 0-2.594.094c-11.446.793-22.288 7.084-28.5 17.844c-9.94 17.216-4.09 38.967 13.125 48.906c17.213 9.94 38.935 4.12 48.874-13.094c9.94-17.215 4.12-38.967-13.094-48.906c-5.648-3.26-11.768-4.824-17.813-4.844zm28.218 82.375c-16.127 9.75-36.864 10.846-54.406 1.25l-68.03 117.22c29.454 16.785 61.044 25.177 92.75 26c34.567.898 68.72-7.786 99.124-24.032z"],
	["MUSHROOM", "M279.775 17.137c-18.823-.262-38.412 6.822-51.54 20.02l-5.858 5.89l-6.535-5.127c-35.796-28.083-78.147-22.538-98.727 10.39l-3.465 5.547l-6.398-1.357c-27.027-5.737-53.6 4.882-69.373 23.047c-15.776 18.165-21.16 42.634-5.937 68.43l3.68 6.234l-5.12 5.122c-7.12 7.122-9.71 16.235-8.956 26.824c.753 10.59 5.242 22.277 12.04 31.98c6.8 9.705 15.853 17.3 24.67 20.634c8.82 3.333 16.93 3.112 25.68-2.877l6.626-4.538l5.48 5.868c18.752 20.07 63.427 19.456 81.504-9.315l4.967-7.906l7.91 4.96c9.652 6.05 21.095 6.628 32.078 3.243c10.983-3.384 21.017-10.924 26.445-19.56l8.34-13.272l7.707 13.648c5.984 10.6 21.754 20.7 39.238 24.517c17.485 3.818 35.716 1.47 46.955-7.793l7.116-5.863l5.96 7.036c13.405 15.834 34.384 19.713 51.292 15.234c8.453-2.24 15.61-6.562 20.1-11.894s6.64-11.394 5.548-19.36l-1.412-10.292l10.386-.317c14.28-.435 23.67-5.757 30.195-13.635c6.527-7.877 9.99-18.775 9.966-30.103c-.05-22.658-12.994-45.11-39.104-48.66l-9.843-1.34l1.936-9.743c1.49-7.49-1.057-16.514-7.54-25.764c-6.485-9.25-16.708-18.272-28.37-24.904c-11.662-6.634-24.726-10.866-36.596-11.388s-22.266 2.385-30.62 9.863l-7.743 6.934l-6.072-8.437c-10.336-14.36-27.786-21.715-46.61-21.976m-23.13 207.613c-7.79 7.932-17.737 13.957-28.64 17.316c-12.57 3.874-26.675 4.027-39.61-1.3c-13.607 16.66-33.646 25.044-53.58 25.658a31 31 0 0 0 3.65 7.885c4.48 6.947 11.786 12.436 20.377 14.188s18.766.2 30.504-8.578l9.133-6.828l4.9 10.295c1.805 3.793 10.955 9.652 22.417 10.94c11.462 1.286 23.836-1.518 30.982-8.206l7.2-6.737l6.34 7.55c7.687 9.153 18.164 11.31 28.223 9.768c10.06-1.54 18.25-8.15 19.394-10.936l4.225-10.297l9.41 5.943c9.343 5.9 17.365 6.48 24.47 4.494c7.103-1.987 13.382-6.983 17.39-13.273c3.672-5.763 5.297-12.387 4.51-18.327c-7.83-2.86-15.302-7.21-21.903-13.22c-16.45 9.763-37.038 10.807-55.794 6.712c-16.836-3.676-32.71-11.465-43.6-23.045zm5.767 80.373c-7.74 4.837-16.592 7.306-25.443 8.002v41.938c-39.484 1.013-74.942 4.618-102.22 10.093c-16.214 3.255-29.515 7.07-39.53 11.844c-5.01 2.387-9.234 4.994-12.69 8.406c-3.454 3.412-6.343 8.197-6.343 13.75s2.866 10.328 6.313 13.75s7.682 6.03 12.688 8.438c10.01 4.818 23.314 8.72 39.53 12.03c20.218 4.13 44.93 7.244 72.438 9c-15.85 21.005-36.292 38.707-56.937 50.438H364.5c-20.393-12.03-39.75-29.664-54.72-50.312c28.51-1.726 54.114-4.872 74.94-9.125c16.215-3.312 29.52-7.213 39.53-12.03c5.006-2.41 9.24-5.016 12.688-8.44c3.446-3.42 6.28-8.196 6.28-13.75c0-5.55-2.857-10.337-6.312-13.75c-3.455-3.41-7.68-6.018-12.687-8.405c-10.017-4.773-23.32-8.59-39.533-11.844c-27.645-5.55-63.688-9.17-103.812-10.125v-40.776c-6.473-1.61-12.817-4.55-18.463-9.13zm19.12 68.596c38.834.986 73.608 4.558 99.468 9.75c15.31 3.072 27.538 6.774 35.156 10.405c3.81 1.815 6.438 3.64 7.625 4.813c.298.293.28.317.408.468c-.13.156-.123.188-.438.5c-1.196 1.187-3.814 3.04-7.625 4.875c-7.622 3.67-19.85 7.406-35.156 10.533c-22.08 4.51-50.67 7.833-82.72 9.343c-8.816-16.007-14.824-33.213-16.72-50.687zm-45.157.06c-1.88 17.484-8.158 34.644-17.28 50.533c-31.217-1.555-59.056-4.838-80.657-9.25c-15.308-3.127-27.534-6.863-35.157-10.532c-3.81-1.833-6.428-3.686-7.624-4.874c-.32-.318-.31-.344-.437-.5c.126-.15.134-.17.436-.47c1.188-1.17 3.785-2.996 7.594-4.81c7.62-3.632 19.846-7.334 35.156-10.407c25.525-5.125 59.738-8.648 97.97-9.69z"],
	["POISON", "M181.78 33v51.53h149.407V33zm14.19 70.22c-.66 2.9-1.554 5.263-2.75 6.936c-2.684 3.75-7.033 6.594-19.5 6.594c-21.54 0-40.804 5.862-55.157 16.094s-23.907 25.398-23.907 42.5V426.75c0 32.34 26.255 58.625 58.594 58.625h213.47c32.338 0 58.592-26.286 58.592-58.625V175.344c0-17.102-9.527-32.2-23.593-42.438s-32.83-16.156-53.44-16.156c-16.69 0-23.62-3.488-26.874-7.188c-1.41-1.604-2.43-3.698-3.156-6.343h-19.125c1.073 6.658 3.37 13.137 8.25 18.686c8.11 9.223 21.523 13.53 40.906 13.53c16.978 0 32.056 5.008 42.44 12.564c10.38 7.556 15.905 17.1 15.905 27.344V426.75c0 22.355-17.55 39.938-39.906 39.938H153.25c-22.355 0-39.906-17.583-39.906-39.938V175.344c0-10.245 5.455-19.72 16.062-27.28c10.607-7.563 26.22-12.626 44.313-12.626c15.962 0 28.056-5.142 34.686-14.407c3.904-5.455 5.733-11.545 6.625-17.81zm66.093 45.405c-30.545 0-50.062 12.865-63.282 32.313c-12.295 18.09-18.387 42.315-19.186 66.062c25.033 12.795 39.555 27.632 43.844 44.97a46 46 0 0 1 1.312 8.905c9.01 5.134 23.22 8.44 37.813 8.438c12.935-.002 26.08-2.538 36.093-6.875a49.4 49.4 0 0 1 1.47-10c4.486-17.583 19.028-33.2 44.405-45.563c-.838-22.46-6.793-46.595-19-64.938c-13.2-19.84-32.745-33.312-63.467-33.312zM232.188 223.5c9.157 0 16.593 7.405 16.593 16.563s-7.435 16.593-16.593 16.593c-9.157 0-16.562-7.436-16.562-16.594c0-9.157 7.405-16.562 16.563-16.562zm55.437 0c9.158 0 16.594 7.405 16.594 16.563s-7.438 16.593-16.595 16.593s-16.563-7.436-16.563-16.594c0-9.157 7.405-16.562 16.563-16.562zm-28.844 33.594c6.275 13.248 11.25 26.503 13.72 39.75c-9.148-3.022-18.29-3.426-27.438 0c3.34-13.25 7.352-26.504 13.72-39.75zm-37.03 63.47c-2.136 6.42-5.285 12.778-9.188 19.03c11.93 7.99 31.58 12.81 50.875 12.594c18.97-.214 36.878-5.57 46.22-12.407c-3.55-5.764-6.412-11.8-8.344-18c-11.947 4.416-25.424 6.375-38.75 6.376c-14.447.002-28.77-2.222-40.813-7.594zm-70.656 17.06c-8.9 11.268-12.694 22.493-10.03 36.313c68.925 5.54 164.194 31.92 226.686 60.75c9.16-11.166 12.518-22.67 9.97-36.78c-67.77-6.867-164.135-28.736-226.626-60.282zm216.594 0c-20.79 10.496-45.326 19.907-71.313 28.063c20.298 4.434 40.253 8.04 58.72 10.688c7.782-1.026 15.357-1.853 22.624-2.438c2.66-13.82-1.133-25.045-10.033-36.312zm-203.75 57.532a652 652 0 0 1-22.875 2.75c-2.55 14.11.81 25.615 9.968 36.78c21.375-9.86 46.575-19.447 73.25-27.998c-20.87-4.912-41.385-8.868-60.343-11.532"],
	["BONES", "M425.344 22.22c-9.027.085-18.7 5.826-24.344 19.405c-11.143 26.803-31.93 59.156-58.563 93.47a141.2 141.2 0 0 1 27.5 30.31c35.1-26.57 68.882-46.81 98.125-56.75c44.6-15.16 12.02-69.72-35.343-35.343c26.91-27.842 11.107-51.27-7.376-51.093zm-341.22.03c-18.5.378-37.604 23.962-16.343 49.875C31.523 38.635-.802 85.48 37.095 102.813c28.085 12.844 62.54 35.66 99.062 64.343c8.125-12.5 18.207-23.61 29.78-32.937c-26.782-35.743-48.44-69.835-61.78-98.47c-4.515-9.69-12.22-13.66-20.03-13.5zm169.5 99.688c-67.104 0-121.31 54.21-121.31 121.312c0 44.676 24.04 83.613 59.905 104.656v56.406h18.718v-47.468a120 120 0 0 0 16.093 4.78v42.688h18.69v-40.03a124 124 0 0 0 15.749 0v40.03h18.686v-42.687a121 121 0 0 0 16.094-4.78v47.467h18.688V347.97c35.92-21.03 60-60.003 60-104.72c0-67.105-54.208-121.313-121.313-121.313zm-66.874 88.218c19.88 0 36 16.12 36 36s-16.12 36-36 36s-36-16.12-36-36s16.12-36 36-36m133.563 0c19.878 0 36 16.12 36 36s-16.122 36-36 36c-19.88 0-36-16.12-36-36s16.12-36 36-36m-66.72 52.344l29.938 48.188h-59.874l29.938-48.188zm-107.28 70.563c-40.263 32.472-78.546 58.41-109.22 72.437c-37.896 17.334-5.57 64.146 30.688 30.656c-30.237 36.854 21.167 69.05 36.376 36.406c15.072-32.352 40.727-71.7 72.438-112.5a141 141 0 0 1-30.28-27zm213.156 1.718a141 141 0 0 1-27.908 24.69c31.846 39.39 56.82 76.862 69.438 107.217c17.203 41.383 71.774 9.722 31.72-31.718c47.363 34.376 79.94-20.185 35.342-35.345c-32.146-10.926-69.758-34.3-108.593-64.844z"],
	["PAPER CRANE", "m174.2 108.9l24.3 157.3l31.8-15.6zM383 142l28.8 40.6l-38.3-30.4l-2.8 15.3l60.5 33.2l-35.8-61.3zm-18.1 5.5l-13.8 7.2l-41.2 143.4l-3.2 105l11.1-16.6zm9.8 38.3l-37.1 188.3l12.8 7.9zm115.8 13.5l-107.4 21.3l-17.2 125l24.4-73l33.3-6.4zM315 234.7l-21.7 4.8l-3.7 9.4l20.1 1.7zm-38.4 23.4c-37.4-.3-69.1 25.4-69.1 25.4l69.8 14.4l18.2 67.7l-1.2-68.4l11.6-32.9c-9.9-4.3-19.8-6.1-29.3-6.2M170.2 290l-38.4 8.8l-106.33 68.6L218.5 340l31-16.9l35.3 63.4l-20.2-78.1zm78.3 58l-41.1 4.5l4 20.6h35.9l33.4 27.1z"],
	["FIST", "m329.8 235.69l62.83-82.71l42.86 32.56l-62.83 82.75zm-12.86-9.53l66.81-88l-45-34.15l-66.81 88zm-27.48-97.78l-19.3 39.57l57-75l-42.51-32.3l-36.24 47.71zm-20.74-73.24l-46.64-35.43l-42 55.31l53.67 26.17zm107 235.52l-139-102.71l-9.92.91l4.56 2l62.16 138.43l-16.52 2.25l-57.68-128.5l-40-17.7l-4-30.84l39.41 19.42l36.36-3.33l17-34.83l-110.9-54.09l-80.68 112.51L177.6 346.67l-22.7 145.62H341V372.62l35.29-48.93L387 275.77z"],
	["BROKEN WALL", "m494 18.02l-101 .103V119h101zm-119 .12l-56.29 12.065l-31.01 64.361l-101.534-35.952L137 119h238zM18 137v61.63l12.416 31.981L62.575 247H247V137zm247 0v110h229V137zM76.294 322.591L18 332.203V375h101V265H65.317zM137 265v110h238c-48.428-109.932-.057-1.24-48.222-110zM18 393v100.98l199-.236L247 393zm247 0v55.79c66.067 45.222-.134-.028 65.798 44.869L494 493.49V393z"],
	["BROKEN CHAIN", "m64.746 18l20.988 21a33 33 0 0 1-15.42 55.27l18.48 18.48A57 57 0 0 0 102.706 22l-4.002-4zM52.395 28.39A56.82 56.82 0 0 0 38.485 119l88 87.94a79.8 79.8 0 0 1 7.51-26.33L55.454 102a32.87 32.87 0 0 1 .06-46.48A29.53 29.53 0 0 1 70.876 47zm82.47 25.78q.38 3.46.44 7a73 73 0 0 1-3.58 23.83l72.82 72.82a33 33 0 0 1-22.55 56.18a24.2 24.2 0 0 0 7.06 18.77l4 4a57 57 0 0 0 28.49-96zm136.649 24.892l-.92 48.862l23.996.453l.92-48.861zm81.998 11.493l-27.662 45.174l20.468 12.533l27.66-45.174zm60.017 53.888l-44.71 20.744l10.1 21.772l44.712-20.744zM180.895 156.85a63.6 63.6 0 0 0-16.23 9.92a62 62 0 0 0-4.06 3.71a64.09 64.09 0 0 0-4.28 85.78a65 65 0 0 0 4.4 4.87l92.15 92.15a64.4 64.4 0 0 0 13.71 10.45a73.23 73.23 0 0 1-6.59-37.35l-82.27-82.27a41 41 0 0 1-2.76-3a40 40 0 0 1-2.39-3.25a40 40 0 0 1 5-50.41c.8-.8 1.63-1.55 2.48-2.26a40 40 0 0 1 17.46-8.55a16.8 16.8 0 0 0-4.33-7.5zm71.34 7.78a73.5 73.5 0 0 1 1.25 26l17.39 6.37a12 12 0 1 0 8.27-22.49v.03zm137.71 52.036l-.728 23.988l45.638 1.387l.729-23.988zm-61.148 10.85a12 12 0 0 0-11.332 16.064l18.37 50.52a40.19 40.19 0 0 1-9.44 42.08l-.09.09a40.4 40.4 0 0 1-7.56 5.94a16.7 16.7 0 0 0 1.91 2.31l15.14 15.14a65 65 0 0 0 7.48-6.42l.09-.09a64.27 64.27 0 0 0 15-67.28l-18.42-50.57a11.9 11.9 0 0 0-2.47-4.05a12.07 12.07 0 0 0-7.48-3.67a12 12 0 0 0-1.198-.064m-15.442 51.734a57 57 0 0 0-20.85 93.75l4.29 4.29l81 81a77.1 77.1 0 0 1 3.14-30.7v-.05l-52.29-52.29l-19.22-19.22a33 33 0 0 1 11-53.85c0-.1-.06-.21-.1-.31l.25.25c.66-.26 1.33-.5 2-.72a1 1 0 0 0 0-.22c-.42.14-.85.27-1.27.42c-.1-.6-.31-1.31-.54-1.97zm64.13 17.5l-.06.06a80 80 0 0 1 .73 11.37a94 94 0 0 1-.75 10.29a81 81 0 0 1-2 10.14l52.29 52.29l30.91 30.91a33 33 0 0 1-15.42 55.29l18.48 18.48a57 57 0 0 0 13.91-90.74l-17.09-17.09zm45.03 101.6a55 55 0 0 0-13.85 10.19a57.05 57.05 0 0 0-.06 80.55l4.9 4.91h33.915l-21.875-21.88a33 33 0 0 1 15.45-55.29z"],
	["BOMB", "M50.18 16.44L71.49 318.7L93.28 16.44zm399.82 0l24.5 405.86l16.4-405.86zM256 28.46l-7.2 21.62l-15.5 108.62c.6.5 1.6 1.1 3.5 1.8c4.6 1.5 12 2.5 19.2 2.5c7.3 0 14.6-1 19.2-2.5c1.9-.7 2.9-1.3 3.5-1.8L263.2 50.08zm-116.2 3.45l12.4 74.49l62.8 37.7V69.51zm232.4.05L297 69.56v74.54l62.8-37.7zm37 89.14L370 177.2L387 402zm-184.8 53.4L185 227v118.8c47.5 17.7 94.4 17.7 142 0V227l-39.4-52.5c-2.1 1.3-4.4 2.2-6.8 3c-7.4 2.5-16 3.5-24.8 3.5s-17.4-1-24.8-3.5c-2.4-.8-4.7-1.7-6.8-3m-112.5 25.9l18.6 290.9l13-255.6zm-59.51 58.4l-30.2 22.3l22.27 165zm361.31 52.8l11.2 180.3l17.3-134.5zM185 364.9V400c0-.3.4 2.4 1.6 5.6s3 7.4 5.4 12c4.8 9.3 11.6 20.5 19.3 31.1s16.4 20.7 24.6 27.7c8.2 7.1 15.9 10.6 20.1 10.6s11.9-3.5 20.1-10.6c8.2-7 16.9-17.1 24.6-27.7s14.5-21.8 19.3-31.1c2.4-4.6 4.2-8.8 5.4-12s1.6-5.8 1.6-5.6v-35.1c-47.2 16.1-94.9 16-142 0"],
	["BARBED WIRE", "m109.813 23.5l1.468 24.844c-7.493 3.44-14.667 7.408-21.436 11.968C77.932 54.117 29.25 24.376 29.25 24.376l26.438 68.563c-18.827 25.903-24.476 56.148-20.5 87.5a139.4 139.4 0 0 0-8.157 32.75c-4.28 34.82 4.443 73.208 29.564 111.78c-11.01 17.4-35.188 53.344-35.188 53.344l61.22-19.875c1.98 2.18 3.998 4.36 6.093 6.532c31.825 33.022 64.816 56.735 97.343 72.436c-1.357 21.98-4.532 59.906-4.532 59.906l40.532-45.656c34.34 10.635 67.452 12.538 97.282 7.22c8.957 1.915 17.79 3.232 26.437 3.874c26.46 1.964 51.463-2.464 72.283-15.5a93 93 0 0 0 5.687-3.844c15.444 4.942 64.094 23.25 64.094 23.25l-34.906-57.062c4.48-8.064 8.3-17.044 11.375-26.97c9.51-30.692 13.66-59.886 13.375-87.374c.002-.02-.003-.042 0-.063c4.158-29.67.89-60.38-8.282-89.562a238 238 0 0 0-12.375-31.344c15.212-13.58 32.595-28.75 32.595-28.75l-47.5 2.032c-8.474-13.175-18.222-25.552-29.094-36.843c5.347-17.464 21.908-64.907 21.908-64.907l-55.25 36.343c-.262-.183-.52-.38-.782-.562c-24.558-17.015-52.748-28.888-83.125-33.25c.924-11.743 1.72-21.625 1.72-21.625l-17.406 19.593c-31.27-10.284-63.304-15.307-93.656-14.47c-21.283.588-41.732 4.05-60.532 10.595C117.282 32.32 109.812 23.5 109.812 23.5zm84.75 28.28c8.26.09 16.652.658 25.125 1.626c-23.352 6.245-43.81 15.013-61.438 25.75c-1.82-1.457-9.677-10.352-18.53-20.594c15.102-4.23 31.386-6.447 48.31-6.75c2.168-.038 4.345-.055 6.532-.03zm68.687 13.5l-11.938 13.44a214 214 0 0 0-35.562-4.75c4.397-1.344 8.9-2.63 13.563-3.782c11.515-2.845 22.86-4.438 33.937-4.907zM112.5 69.126l1.53 26.344a182 182 0 0 0-11.624 6.5c-19.415 11.843-36.164 27.058-49 44.843c2.444-17.23 9.253-33.295 21.157-47.72C84.933 86.528 97.823 76.6 112.5 69.126m181.438 3.406a304 304 0 0 1 30.53 14.345l-4.562 19.28c-8.983-5.375-18.067-10.048-27.22-14.03c.283-5.274.724-12.21 1.252-19.594zm-81.782 19.69c33.724 1.065 69.257 11.17 103.25 32.874l-4.656 19.594s6.89-5.636 15.22-12.438c21.385 15.353 42.013 35.488 61 61.094c6.913 9.325 12.885 18.596 18.03 27.75c-11.63 10.287-22.28 19.594-22.28 19.594l31.5-1.344c7.023 15.705 11.562 31.02 13.905 45.72c-16.35 8.71-59 29.373-59 29.373l59.625 13.875c-3.29 23.663-12.567 44.827-26.53 62.375c-19.992 15.673-45.71 28.626-78.095 37.625c-14.812-16.555-37.688-43.125-37.688-43.125l2.594 45.032c-31.706-11.987-64.888-30.877-95.874-54.283c6.14-19.402 20.97-61.843 20.97-61.843l-53.314 35.062c-26.48-23.94-50.176-50.712-68.562-78.156c-.16-.976-.29-1.96-.438-2.938c21.096-4.256 50.813-9.75 50.813-9.75l-52.938-28.75c.747-17.35 3.87-34.413 9.532-50.625l24.186 7.75l-17.625-23.718c.764-1.607 1.526-3.2 2.345-4.782c12.316-23.79 30.94-45.024 57.156-61.563c1.988-.446 3.987-.868 6-1.25c15.965 10.75 53.22 37.75 53.22 37.75L212.156 92.22zm144.844 15c31.624 22.824 58.832 52.246 77.188 87.5c-3.304 3.178-8.728 8.14-14.907 13.686c-5.072-8.723-10.825-17.47-17.31-26.22c-18.905-25.494-39.566-45.996-61.158-62.03c5.793-4.68 11.46-9.222 16.188-12.937zm-243.78 10.093a172 172 0 0 0-19.876 28.906l-6.688-9c7.668-7.166 16.218-13.62 25.5-19.282c.35-.214.71-.414 1.063-.626zm-50.876 49.843l19.062 6.094c-6.742 19.452-10.13 39.89-10.53 60.47c-.04-.085-.086-.168-.126-.25c-8.156-17.232-13.81-34.135-16.53-50.376c2.316-5.497 5.046-10.808 8.124-15.938m-17.25 53.188a239 239 0 0 0 8.78 21.125c5.833 12.32 12.784 24.582 20.657 36.655a236 236 0 0 0 3.72 16.844a239.5 239.5 0 0 0 21.72 54.655c-43.19-45.79-58.08-90.447-54.876-129.28zm406.03 17.437c4.823 17.464 7.594 36 7.938 55.532c-2.115 14.63-6.24 28.865-12.562 42.375c.395-2.295.74-4.602 1.03-6.937c3.503-28.023-.497-58.67-13.374-90.25l16.97-.72zM106.72 320.688c21.512 24.926 46.452 48.21 73 68.5c24.674 18.86 50.713 35.157 76.81 47.625c-32.876-2.213-62.096-14.434-86.81-33.28c-27.445-20.928-49.14-50.188-63-82.844zM449 368.47a318 318 0 0 1-2.53 8.624c-8.284 26.728-21.605 43.83-38.345 54.312c-12.555 7.862-27.34 12.04-43.875 12.906a158 158 0 0 0 17.313-9.875c12.958-8.522 24.402-18.87 34.03-30.687c13.3-10.688 24.41-22.53 33.407-35.28"],
	["SUNFLOWER", "M274 26.5c-10.161 19.207-21.438 38.715-28.715 58.063c-8.69 23.102-11.63 44.996-1.693 67.173c13.223-1.447 27.547-.183 39.744 2.809c12.33-23.057 14.079-46.848 9.973-70.748C289.933 64.15 282.524 44.657 274 26.5M138.518 47.807c4.509 17.9 8.552 37.348 13.855 56.334c8.076 28.912 19.233 55.27 37.055 70.73a104.9 104.9 0 0 1 37.006-19.625c-6.189-20.148-23.477-43.439-44.252-65.334c-14.327-15.099-29.39-29.04-43.664-42.105m234.304 32.525c-17.615 14.32-33.925 25.364-46.11 36.711c-13.703 12.762-22.372 25.14-24.421 44.736a105.6 105.6 0 0 1 31.793 24.114c16.86-14.798 25.494-31.17 30.734-50.211c4.5-16.351 6.28-35.29 8.004-55.35M60.547 131.234c8.7 18.074 19.14 36.126 32.246 51.147c15.944 18.273 35.498 31.934 61.164 36.928c8.262-10.316 15.239-23.396 23.03-32.37c-10.91-21.855-29.799-33.447-53.284-41.32c-19.598-6.57-41.846-10.14-63.156-14.385m419.176 29.586c-18.258 2.726-38.008 4.836-57.424 8.244c-30.068 5.28-57.828 13.983-74.904 30.739l16.084 38.074c20.79-3.984 45.954-19.028 70.046-37.748c16.436-12.771 31.79-26.39 46.198-39.309M256 169c-48.155 0-87 38.845-87 87s38.845 87 87 87s87-38.845 87-87s-38.845-87-87-87m0 12.201c41.204 0 74.799 33.595 74.799 74.799S297.204 330.799 256 330.799S181.201 297.204 181.201 256s33.595-74.799 74.799-74.799m15.777 8.682l-4.222 17.496l14.402 3.476l4.223-17.496zm-40.351 8.687v18h18.873v-18zm-27.647 18.883l-8.94 15.395l15.567 9.039l8.94-15.395zm92.41 3.002l-16.884 1.49l1.582 17.932l16.884-1.49zm-39.587 9.732l-15.825 10.12l9.7 15.164l15.824-10.12zm-126.334 2.766c-19.262.194-39.851 5.321-54.51 11.799c-15.367 7.173-30.94 18.094-47.332 29.785c22.322 4.13 41.304 9.39 57.842 11.313c20.545 2.387 46.184-1.584 64.468-16.21l-1.918-35.103c-5.857-1.164-12.13-1.648-18.55-1.584m178.664 13.879l-6.383 16.828l14.4 5.463l6.383-16.828zm-100.077 2.397l-.546 17.992l16.388.498l.547-17.992zm172.834 4.457c-6.146.068-12.51.747-19.367 2.08c-1.959 15.376-6.896 31.081-9.855 43.84c18.294 14.066 38.106 17.06 61.488 14.693c20.415-2.067 43.486-8.631 67.697-15.301c-15.874-13.122-32.566-25.334-50.322-33.695c-17.507-7.256-31.706-11.345-47.02-11.61a93 93 0 0 0-2.62-.008zm-100.263 11.869l-20.362.498l.442 17.996l20.361-.498zM215.809 280.8l-4.52 17.424l18.676 4.177l4.52-17.424zm86.115.584l-12.912 9.931l10.972 14.27l12.912-9.932zm-145.2 15.838c-23.384 1.195-36.822 10.464-50.605 25.886c-11.52 12.892-28.695 33.236-43.455 51.936c21.769-.505 47.299-4.865 64.227-9.998c19.952-6.05 36.586-16.937 51.19-38.754c-8.307-10.52-13.16-18.75-21.356-29.07zm110.77 5.351l-15.892.496l.562 17.993l15.893-.497zm72.1 16.877c-5.326 12.205-30.778 23.962-35.227 31.528c27.547 39.306 81.094 54.027 126.317 56.8c-13.04-18.243-26.832-38.452-42.409-55.164c-14.764-15.84-30.642-28.043-48.681-33.164m-146.858 20.285c-13.155 15.84-23.681 41.258-31.543 68.727c-5.727 20.01-10.082 40.067-14.084 59c13.128-12.977 27.824-26.34 41.483-40.553c21.13-21.987 38.386-45.374 42.303-68.953a104.7 104.7 0 0 1-38.159-18.22zm97.137 21.35l-43.373 3.172c-7.303 45.857 19.494 90.883 47.504 119.898c11.935-41.049 20.331-92.31-4.131-123.07"],
	["HANDS", "m494 61.363l-82.58 77.934l78.994 132.96l3.586-4.458V61.362zM18 62.5v225.893c4.48.582 9.863.903 15.295.96c11.87.125 21.654-.65 27.15-1.144L113.1 154.974zm389.154 104.86l-7.04 4.556c-.15.097-5.362 3.336-6.893 4.29l-10.605 6.42l.15.09c-4.914 3.057-6.28 3.917-11.857 7.38c-2.83 1.757-2.9 1.798-5.584 3.465c-20.29-10.907-42.306-19.29-67.998-25.882c-32.312 9.762-66.542 23.888-100.722 37.142c14.19 17.087 29.96 22.651 45.845 22.85c18.42.23 37.25-7.78 50.218-16.754l7.4-5.12l7.426 10.73l115.453 83.33l45.112-29.987zm-280.677 2.74L81.11 284.887l16.65 12.803l30.795-34.905l2.467-2.795l3.72-.232q2.25-.141 4.44-.13c10.212.066 19.342 2.716 26.19 8.76c5.072 4.472 8.444 10.426 10.4 17.32l2.28-.142c11.995-.75 22.802 1.725 30.63 8.63c7.827 6.907 11.63 17.323 12.38 29.32l.07 1.08c6.44 1.216 12.205 3.752 16.893 7.888c7.828 6.906 11.63 17.32 12.38 29.317l.197 3.12a38 38 0 0 1 1.9.658l2.033-2.853l5.47-7.678l2.813-3.95l7.33 5.223l59.428 42.336c6.464-1.594 10.317-4.075 12.46-7.086c2.147-3.012 3.233-7.47 2.624-14.107l-71.258-51.03l-7.318-5.24l5.19-7.246l6.67-9.365l7.33 5.223l80.335 57.226c6.464-1.593 10.32-4.074 12.463-7.085c2.144-3.01 3.23-7.457 2.625-14.082l-92.398-65.55l-7.34-5.21l10.414-14.68l7.343 5.208l92.414 65.565c6.47-1.594 10.327-4.075 12.473-7.088c2.148-3.015 3.233-7.476 2.62-14.125l-110.44-79.71c-14.655 8.688-33.402 15.648-53.557 15.396c-23.587-.295-48.817-11.566-67.377-40.05a9 9 0 0 1 4.343-13.327c13.014-4.945 26.163-10.17 39.343-15.354l-92.056-6.834zm12.902 107.62l-47.564 53.91c.927 6.746 3.04 10.942 5.887 13.454s7.275 4.085 14.084 4.164l47.563-53.908c-.927-6.747-3.04-10.945-5.887-13.457s-7.274-4.084-14.084-4.162zm43.308 25.81l-53.713 60.88c.926 6.747 3.04 10.945 5.886 13.457c2.85 2.51 7.275 4.083 14.085 4.16l53.713-60.878c-.926-6.748-3.04-10.944-5.887-13.457s-7.273-4.085-14.083-4.164zm29.34 38.286l-47.56 53.91c.927 6.746 3.04 10.943 5.887 13.456c2.848 2.512 7.275 4.083 14.084 4.162L232 359.44c-.927-6.75-3.04-10.947-5.887-13.46c-2.847-2.512-7.274-4.083-14.084-4.162zm24.702 39.137l-38.794 44.28c.925 6.76 3.038 10.962 5.888 13.476c2.845 2.51 7.267 4.082 14.067 4.163l38.796-44.28c-.926-6.758-3.04-10.96-5.89-13.476c-2.844-2.51-7.266-4.08-14.066-4.162zm35.342 4.79c1.694 4.62 2.673 9.74 3.014 15.192l.232 3.704l-8.277 9.448l26.724 19.037c6.464-1.594 10.316-4.075 12.46-7.086c2.145-3.01 3.233-7.464 2.628-14.093l-36.78-26.2z"],
	["EARTH", "M256 32A224 224 0 0 0 32 256a224 224 0 0 0 224 224a224 224 0 0 0 223.672-217.45c-15.468 4.148-.306.22-16.467 4.51c-9.1-2.965-28.42 10.264-29.197 10.264c-1.756 0-14.65-49.66-14.65-49.66L381.08 208H368l-1.316 6.32l30.2 28.444l-47.76 20.718l-35.466-49.162l-5.24 2.328l11.21 36.3l42.84 23.177l-42.84 50.568l1.403 35.82l-31.276 67.182l-52.168-6.716l-16-88.843l-3.094-33.43l-71.517-3.838l-9.258-60.77l32.314-35.827l54.782-6.32l40.034 21.772l36.93-9.72c-1.112-18.374.05-12.54-1.112-18.374l-19.666-.7l-1.053-10.184l-5.97-2.107l-2.81 12.64l-9.48-.526l-11.94-26.514l-8.43 2.81l10.185 22.475l-9.13 3.16l-13.694-20.718l-8.428-1.406l-21.773 2.81l-18.26 23.177l-18.613 1.406l-1.405-34.064l24.23-1.757l2.108-10.184l-5.795-5.618l-.174-3.69l16.182-7.94l11.56-2.944l19.665-6.848l6.32-7.375l3.512 7.375l22.474 2.81l8.78-9.13l5.97-24.582l-6.673-2.81l-11.238 16.857l-8.43-9.834l-11.586 14.75l-14.4 2.458l-.7-10.184l11.236-23.88l31.606-13.694l43.894-3.16l3.864 13.344s-4.916 13.344-5.97 13.695c-.138.045.428 1.754 1.464 4.565h31.195l14.047-11.59l29.484-9.138A224 224 0 0 0 256 32M145.098 69.465l6.144 1.053s1.756 8.076.352 10.007c-1.405 1.932-10.885 7.903-10.885 7.903l-6.148-12.115zm41.086 11.588l8.252 19.49l3.337 16.68s-11.588 5.793-12.466 6.496c-.878.7-6.147-8.077-6.147-8.077l-1.93-17.91l2.81-15.1l6.144-1.58zm-12.116 22.474v16.155l-10.007 3.86l-2.107-7.724l12.115-12.29zm189.104 238.618l-7.365 61.798l-16.164 3.166s4.868-50.492 7.326-53.3l16.202-11.665z"],
	["SPROUT", "M166.83 19.52c-28.898.023-61.718 16.366-86.002 55.16c70.773-24.38 69.905 19.077 130.02 36.95c12.785 18.24 21.513 41.086 27.45 72.214c1.056 9.14 1.425 18.935 1.495 29.078c.16 23.53-1.74 48.726-3.072 69.72v.008c-.405 6.982 2.976 17.98 9.282 29.364c2.745 4.956 6.048 9.978 9.584 14.9c2.945-59.286 1.044-113.128 11.27-161.432c7.12-19.412 16.723-35.71 28.833-49.156c67.6-14.804 59.14-58.506 140.966-33.137c-32.607-39-72.186-55.092-104.357-54.516c-43.914.786-74.014 32.628-53.743 79.654c-11.398 13.628-20.738 29.502-27.87 47.6c-5.473-19.157-12.575-35.512-21.55-49.703c14.37-51.287-19.7-86.736-62.307-86.704zm35.234 169.918l-75.488 1.767l-69.416 94.99l72.125 67.22l89.992-8.677l-89.04 36.268l-57.38-54.893l37.702 84.155l110.41 28.816l-99.382-4.197l5.566 12.425L294.17 494.85L422 423.97v-.01l-31.676-45.116l-94.816 42.367l99.135-72.116l28.097 41.947l1.78-79.19l-66.54-78.248l-55.644-12.608l-24.406 36.445l6.95 26.154l-9.353 14.8c-.525 15.73-1.216 31.995-2.38 48.768l23.2 32.524l-36.1 41.71l15.515 31.862l-37.116-35.465l33.95-39.223l-11.094-15.55l-4.88-5.268c-10.016-10.814-19.717-23.594-26.968-36.682c-4.9-8.843-8.81-17.798-10.6-26.716l-18.118-36.536L216.27 217.8l.554-.048z"],
	["CANDLE", "M334.656 17.125c-39.668 10.85-74.78 27.46-100.75 51.97c-.7-12.52-4.5-25.147-13.28-38.032c-.99 44.914-50.315 103.934-30.5 153.53c.003.01-.005.023 0 .032c7.68 30.364 37.266 53.535 65.468 58.313c-2.05-19.67-7.09-37.707-14.47-54.72l17.157-7.437c8.366 19.287 13.92 39.993 16 62.47c23.252-3.66 41.33-23.623 38.283-67.594c-3.658-52.788-.63-114.802 22.093-158.53zM209.53 258.72c-31.372.18-59.653 7.37-81.81 19.936c-22.914 12.996-39.443 32.518-44.376 55.5c-2.557 8.937-4.03 19.326-4.03 30.406c0 32.55 12.64 59.1 28.5 60.532V489.5h301.155v-18.47c1.204.15 2.44.22 3.686.22c16.484 0 29.844-13.362 29.844-29.844c0-15.464-11.78-28.173-26.844-29.687c-2.632-46.515-15.848-80.1-41.875-103.47c-23.49-21.094-56.093-33.432-98.592-41.78c-.3 21.733-3.715 45.06-10.75 70.28l-18.032-5.03c7.006-25.113 10.208-47.738 10.22-68.533a731 731 0 0 0-14.813-2.25c-11.03-1.55-21.824-2.28-32.282-2.218zm-103.186 79.186h18.687c0 5.588 2.556 11.307 8.69 17.5c6.13 6.194 15.744 12.395 28.06 17.656c24.636 10.524 59.83 17.375 98.75 17.375c49.15 0 92.438-11.197 115.845-26.312l10.125 15.72c-28.443 18.366-74.097 29.28-125.97 29.28c-41.077 0-78.3-7.003-106.092-18.875c-13.897-5.936-25.473-13.075-34-21.688s-14.094-19.157-14.094-30.656z"]
], $c = {
	poster: "900 1px \"DM Sans\", system-ui, \"Helvetica Neue\", Arial, sans-serif",
	serif: "italic 400 1px \"Playfair Display\", Didot, \"Bodoni MT\", Georgia, \"Noto Serif\", serif",
	machine: "500 1px ui-monospace, Menlo, \"Roboto Mono\", monospace"
}, el = (e) => (t) => e.replace(/\b1px\b/, `${t}px`), q = 768;
function tl(e, t, n, r, i, a, o, s = !1) {
	e.font = n(100);
	let c = e.measureText(t), l = c.actualBoundingBoxAscent || 72, u = c.actualBoundingBoxDescent || 0, d = Math.min(100 * a / Math.max(1, c.width), 100 * o / Math.max(1, l + u));
	e.font = n(d);
	let f = i + (l - u) * d / 200;
	return s ? (e.lineWidth = Math.max(3, d * .035), e.strokeText(t, r, f)) : e.fillText(t, r, f), (l + u) * d / 100;
}
function nl(e, t, n, r) {
	e.textAlign = "center", e.textBaseline = "alphabetic", e.lineJoin = "round";
	let i = q / 2, a = q * .86, o = el(r.poster), s = t.split(" ");
	if (n === 3) {
		for (let n = -3; n <= 3; n++) e.globalAlpha = 1 - Math.abs(n) * .27, tl(e, t, o, i, i + n * q * .13, a, q * .11);
		e.globalAlpha = 1;
	} else if (n === 4) tl(e, t.split("").join(" "), el(r.machine), i, i, a, q * .2);
	else if (n === 5) {
		let n = q * .36;
		e.font = o(q * .085);
		let r = `${t} · `, a = Math.max(1, Math.round(2 * Math.PI * n / e.measureText(r).width)), s = [...r.repeat(a)], c = s.reduce((t, n) => t + e.measureText(n).width, 0), l = 0;
		for (let t of s) {
			let n = e.measureText(t).width / c * 2 * Math.PI;
			e.save(), e.translate(i, i), e.rotate(l + n / 2), e.fillText(t, 0, -276.48), e.restore(), l += n;
		}
	} else if (n === 1) {
		let n = el(r.serif), o = Xc.indexOf(t) >= 32, c = s.map((e, t) => o && t ? e.toLowerCase() : e[0] + e.slice(1).toLowerCase()), l = c.length > 3 ? [c.slice(0, 2).join(" "), c.slice(2).join(" ")] : c.length > 1 ? [c[0], c.slice(1).join(" ")] : c;
		l.forEach((t, r) => tl(e, t, n, i, i + (r - (l.length - 1) / 2) * q * .3, a, q * .26));
	} else {
		let t = Math.min(.4, .84 / s.length) * q, r = s.map((n) => {
			e.font = o(100);
			let r = e.measureText(n);
			return Math.min(t, (r.actualBoundingBoxAscent || 72) * a / Math.max(1, r.width));
		}), c = q * .035, l = i - (r.reduce((e, t) => e + t, 0) + c * (s.length - 1)) / 2;
		s.forEach((s, u) => {
			tl(e, s, o, i, l + r[u] / 2, a, t, n === 2), l += r[u] + c;
		});
	}
}
function rl(e, t) {
	let [n, r] = Qc[t], i = q * .84 / 512;
	if (e.translate(q * .08, q * .08), e.scale(i, i), n === "PEACE") {
		e.lineWidth = 46, e.beginPath(), e.arc(256, 256, 222, 0, 7);
		for (let t of [
			0,
			.75,
			1.25
		]) e.moveTo(256, 256), e.lineTo(256 + 222 * Math.sin(t * Math.PI), 256 - 222 * Math.cos(t * Math.PI));
		e.moveTo(256, 256), e.lineTo(256, 478), e.stroke();
		return;
	}
	let a = new Path2D(r);
	if (n !== "BROKEN RIFLE") return e.fill(a);
	for (let t of [-1, 1]) {
		e.save(), e.translate(256 + t * 34, 262), e.rotate(t * .62 + .72), e.translate(-256, -256), e.beginPath();
		let n = [
			[-300, 0],
			[-70, 0],
			[-46, 26],
			[-20, -22],
			[4, 24],
			[28, -20],
			[52, 18],
			[70, 0],
			[300, 0]
		], r = (e, t) => [256 + (e + t) * .707, 256 + (e - t) * .707];
		n.forEach(([t, n], i) => i ? e.lineTo(...r(t, n)) : e.moveTo(...r(t, n))), e.lineTo(...r(300, t * 500)), e.lineTo(...r(-300, t * 500)), e.clip(), e.fill(a), e.restore();
	}
}
function il(e, t, n, r, i = $c) {
	e.setTransform(1, 0, 0, 1, 0, 0), e.globalCompositeOperation = "source-over", e.shadowBlur = 0, e.fillStyle = "#000", e.fillRect(0, 0, q, q), e.globalCompositeOperation = "lighter";
	for (let a of ["#0f0", "#f00"]) e.save(), e.fillStyle = e.strokeStyle = a, a === "#0f0" && (e.shadowColor = "#0f0", e.shadowBlur = q * .07), t === "iword" ? nl(e, Xc[n], r, i) : rl(e, n), e.restore();
}
// src/addons/audio/modular/defs.ts
var al = [
	"C",
	"C♯",
	"D",
	"E♭",
	"E",
	"F",
	"F♯",
	"G",
	"A♭",
	"A",
	"B♭",
	"B"
], ol = Array.from({ length: 16 }, (e, t) => [
	1,
	2,
	3,
	4
].map((e) => t & 1 << e - 1 ? e : "·").join("")), sl = /* @__PURE__ */ "Chrom.Maj.Min.Dor.Phry.Lyd.Harm.Pent−.Pent+.Ton.Maj3.Min3.Quinte.Oct.Alt.Lyd7.MinMel.Dim.Hijaz.Hongr.Rast.Bayati.Todi.Tizita.Anchi.InSen.Pelog".split("."), J = (...[e, t, n, r, i, a = 0, o = ""]) => ({
	id: e,
	label: t,
	min: n,
	max: r,
	def: i,
	step: a,
	unit: o,
	log: !1
}), Y = (...e) => ({
	...J(...e),
	log: !0
}), cl = (e, t, n, r = 10) => Y(e, t, .001, r, n, 0, "s"), ll = (e) => e.split(" ").filter(Boolean).map((e) => ({
	id: e.toLowerCase().replace("−", "m").replace(/[^a-z0-9]/g, ""),
	label: e
})), ul = {
	a: "audio",
	c: "cv",
	p: "pitch",
	g: "gate"
};
function X(e, t, n, r, i, a, o) {
	return {
		type: t,
		name: n,
		hint: r,
		family: e,
		ins: ll(i),
		knobs: a,
		outs: o.split(" ").filter(Boolean).map((e) => {
			let [t, n] = e.split(":");
			return {
				...ll(t)[0],
				id: `o${ll(t)[0].id}`,
				kind: ul[n]
			};
		})
	};
}
var dl = new Set("ishape ispir irayo ifleu ionde iquas iliss ifrac itor icube igyr itempl irot izoom ikalei ipolar itunl idros itour irond imiro iinve iplis iglob ivril iiris imire iecho".split(" "));
function Z(e, t, n, r, i, a, o, s = [{
	id: "oimg",
	label: "IMG",
	kind: "image"
}]) {
	let c = i.split(" ").filter(Boolean).map((e, t) => ({
		id: t ? `img${t + 1}` : "img",
		label: e,
		kind: "image"
	})), l = dl.has(t) ? [
		...o,
		J("cx", "X", -1, 1, 0),
		J("cy", "Y", -1, 1, 0)
	] : o;
	return {
		type: t,
		name: n,
		hint: r,
		family: e,
		image: !0,
		ins: [...c, ...ll(a)],
		knobs: l,
		outs: s
	};
}
function Q(e, t, n, r, i, a, o) {
	let s = o.split("|").map((e, t) => {
		let [n, r, i, a, o, s] = e.split(","), [c, l] = [Number(r), Number(i)];
		return c > 0 && l / c > 15 && !Number(o) ? Y(`p${t}`, n, c, l, Number(a), 0, s) : J(`p${t}`, n, c, l, Number(a), Number(o ?? 0), s);
	});
	return Z(e, t, n, r, i, a ? "CV MOVE" : "CV", s);
}
var fl = [{
	...J("kind", "SOUND", 0, Rc.length - 1, 0, 1),
	names: Rc.map((e) => e[0])
}, J("n", "TAKE", 0, 999, 0, 1)], pl = J("ch", "CH", 1, 16, 1, 1), ml = {
	...J("ch", "CH", 0, 16, 0, 1),
	names: ["Tous", ...Array.from({ length: 16 }, (e, t) => String(t + 1))]
}, hl = (e, t, n, r) => ({
	...J(e, e, t, n, r, 1),
	hide: !0
}), gl = Array.from({ length: 8 }, (e, t) => `${t * 2 + 1}-${t * 2 + 2}`), _l = Array.from({ length: 128 }, (e, t) => `${"ABCDEFGH"[t >> 4]}${String(t % 16 + 1).padStart(2, "0")}`), vl = (e) => J("speed", "SPEED", -2, 2, e), yl = {
	src: "Sources",
	smp: "Samples",
	lfo: "LFO",
	env: "Enveloppes",
	mix: "VCA, mix",
	flt: "Filtres",
	shp: "Waveshaper",
	dig: "Échantillonner",
	clk: "Horloges",
	seq: "Séquences",
	log: "Logique",
	fx: "Effets",
	io: "MIDI, audio",
	isrc: "Motifs",
	inat: "Matières",
	i3d: "Volumes",
	igeo: "Espace",
	icol: "Couleur",
	itex: "Trames",
	imix: "Mêler",
	imem: "Mémoire",
	ipar: "Particules",
	isw: "Aiguiller",
	iout: "Écran"
}, bl = [
	X("src", "vco", "VCO", "Sinus, triangle, dent de scie, carré", "V/OCT FM PWM SYNC PHASE SHAPE", [
		J("freq", "FREQ", -60, 60, 0, .01, "½t"),
		J("fm", "FM", 0, 1, .2),
		J("pw", "PW", .03, .97, .5),
		J("drift", "DRIFT", 0, 1, 0)
	], "SIN:a TRI:a SAW:a SQR:a"),
	X("src", "saws", "7 SAWS", "Sept dents de scie désaccordées", "V/OCT DET", [
		J("freq", "FREQ", -60, 60, 0, .01, "½t"),
		J("det", "DETUNE", 0, 1, .3),
		J("mix", "MIX", 0, 1, .7)
	], "L:a R:a"),
	X("src", "sub", "SUB", "Une et deux octaves en dessous", "IN", [], "−1:a −2:a"),
	X("src", "op", "OP", "Sinus pour la FM", "V/OCT PM INDEX FB", [
		J("ratio", "RATIO", .5, 16, 1, .5),
		J("idx", "INDEX", 0, 2, .4),
		J("fb", "FDBK", 0, 1, 0)
	], "OUT:a"),
	X("src", "harm", "HARMO", "Somme de huit harmoniques", "V/OCT", [
		1,
		.5,
		.33,
		.25,
		0,
		0,
		0,
		0
	].map((e, t) => J(`h${t + 1}`, String(t + 1), 0, 1, e)), "OUT:a"),
	X("smp", "smp", "SAMPLE", "Un son du dehors, coupé sur ses attaques", "TRIG V/OCT POS SPEED", [
		...fl,
		J("pos", "START", 0, 1, 0),
		Y("len", "LEN", .002, 20, 1, 0, "s"),
		J("speed", "SPEED", -2, 2, 1),
		J("lvl", "LEVEL", 0, 1.5, .8)
	], "OUT:a POS:c"),
	X("smp", "cloud", "GRAINS SON", "Un son du dehors en nuage de grains", "POS V/OCT DENS", [
		...fl,
		J("pos", "POS", 0, 1, .3),
		Y("size", "SIZE", .01, .6, .12, 0, "s"),
		Y("dens", "DENS", .5, 80, 12, 0, "Hz"),
		J("spray", "SPRAY", 0, 1, .15),
		J("semi", "½T", -24, 24, 0, 1)
	], "L:a R:a"),
	X("smp", "scrat", "SCRATCH", "Un son du dehors sous la main", "MOVE CUT", [
		...fl,
		J("pos", "START", 0, 1, .2),
		Y("wide", "WIDTH", .02, 3, .4, 0, "s"),
		Y("heft", "WEIGHT", .002, .4, .02, 0, "s")
	], "OUT:a"),
	X("lfo", "lfo", "LFO", "Oscillateur lent", "FM RST", [Y("rate", "RATE", .01, 60, 1, 0, "Hz"), J("pw", "PW", .03, .97, .5)], "SIN:c TRI:c SAW:c SQR:g"),
	X("lfo", "quad", "LFO QUAD", "Quatre phases", "FM RST", [Y("rate", "RATE", .01, 60, .5, 0, "Hz")], "0°:c 90°:c 180°:c 270°:c"),
	X("lfo", "slfo", "LFO SYNC", "Calé sur l’horloge", "CLK RST", [J("n", "TOPS", 1, 64, 4, 1)], "SIN:c TRI:c SAW:c SQR:g"),
	X("lfo", "rnd", "RANDOM", "Hasard lisse ou en marches", "FM", [Y("rate", "RATE", .01, 60, 1, 0, "Hz")], "LISSE:c PAS:c"),
	X("src", "noise", "NOISE", "Bruit", "", [], "WHT:a PNK:a BRN:a"),
	X("src", "dust", "DUST", "Impulsions au hasard", "CV", [Y("dens", "DENS", .05, 2e3, 4, 0, "Hz")], "OUT:g"),
	X("src", "chaos", "CHAOS", "Attracteur de Lorenz", "CV", [Y("rate", "RATE", .1, 600, 2)], "X:c Y:c Z:c"),
	X("src", "dc", "DC", "Tension fixe", "", [J("v", "VOLT", -1, 1, .5)], "OUT:c"),
	X("env", "adsr", "ADSR", "Enveloppe à quatre temps", "GATE", [
		cl("a", "A", .005),
		cl("d", "D", .2),
		J("s", "S", 0, 1, .5),
		cl("r", "R", .3)
	], "ENV:c INV:c"),
	X("env", "ad", "AD", "Enveloppe percussive", "TRIG", [cl("a", "A", .001), cl("d", "D", .25)], "ENV:c EOC:g"),
	X("env", "ar", "AR", "Montée, descente", "GATE", [cl("a", "A", .05), cl("r", "R", .4)], "ENV:c"),
	X("env", "ahd", "AHD", "Montée, palier, descente", "TRIG", [
		cl("a", "A", .005),
		cl("h", "H", .1),
		cl("d", "D", .3)
	], "ENV:c"),
	X("env", "func", "FUNCTION", "Montée et descente, en boucle", "TRIG CV", [
		Y("a", "RISE", 5e-4, 20, .1, 0, "s"),
		Y("d", "FALL", 5e-4, 20, .4, 0, "s"),
		{
			...J("loop", "LOOP", 0, 1, 0, 1),
			names: ["1 fois", "Boucle"]
		},
		J("cv", "CURVE", 0, 1, 0)
	], "ENV:c EOC:g"),
	X("env", "slew", "SLEW", "Glissement", "IN", [cl("up", "UP", .1, 60), cl("dn", "DOWN", .1, 60)], "OUT:c"),
	X("env", "foll", "FOLLOW", "Suiveur d’enveloppe", "IN", [cl("rel", "REL", .1, 2)], "ENV:c"),
	X("mix", "vca", "VCA", "Amplificateur commandé", "IN CV", [J("lvl", "LEVEL", 0, 2, 1)], "OUT:a"),
	X("mix", "vcae", "VCA EXP", "Amplificateur exponentiel", "IN CV", [J("lvl", "LEVEL", 0, 1, 0)], "OUT:a"),
	X("mix", "tube", "VCA TUBE", "Amplificateur qui sature", "IN CV BIAS", [Y("lvl", "DRIVE", .1, 20, 1.5), J("bias", "BIAS", -1, 1, .3)], "OUT:a"),
	X("mix", "lpg", "LPG", "Porte passe-bas", "IN CV", [J("ofs", "OPEN", 0, 1, 0), Y("dec", "DECAY", .01, 2, .15, 0, "s")], "OUT:a"),
	X("mix", "touch", "TOUCH", "Force de jeu : chaque note a la sienne", "IN TRIG", [
		J("amt", "VAR", 0, 1, .6),
		J("tone", "TONE", 0, 1, .5),
		J("fall", "FALL", 0, 1, .3)
	], "OUT:a FORCE:c"),
	X("mix", "lev", "COMPR", "Compresseur", "IN KEY", [
		Y("thr", "THR", .01, 1, .3),
		Y("rel", "REL", .01, 2, .12, 0, "s"),
		J("gain", "GAIN", 0, 4, 1.5)
	], "OUT:a"),
	X("mix", "mix", "MIX", "Mélangeur", "1 2 3 4", [
		"1",
		"2",
		"3",
		"4"
	].map((e) => J(`l${e}`, e, 0, 1.5, .7)), "OUT:a"),
	X("mix", "strum", "ÉGRÈNE", "Mélangeur d’accord : les notes entrent l’une après l’autre", "1 2 3 4 TRIG", [
		...[
			"1",
			"2",
			"3",
			"4"
		].map((e) => J(`l${e}`, e, 0, 1.5, .7)),
		Y("t", "GAP", .003, .3, .04, 0, "s"),
		J("dir", "DIR", 0, 2, 0, 1),
		J("free", "FREE", 0, 3, 0, 1)
	], "OUT:a"),
	X("mix", "retour", "RETOUR", "Boucle d’effet qui ne s’emballe pas", "IN RET", [
		J("l1", "IN", 0, 1.5, 1),
		J("l2", "RET", 0, 1.5, .6),
		Y("hold", "TAIL", .1, 20, 3, 0, "s")
	], "OUT:a"),
	X("mix", "sum", "SUM", "Addition", "A B C", [], "OUT:c"),
	X("mix", "att", "ATT", "Atténuer ou inverser", "IN", [J("amt", "AMT", -2, 2, .5)], "OUT:c"),
	X("mix", "ofs", "OFFSET", "Décaler", "IN", [J("v", "VOLT", -2, 2, .5)], "OUT:c"),
	X("mix", "inv", "INV", "Inverser", "IN", [], "OUT:c"),
	X("mix", "ring", "RING", "Multiplier deux signaux", "X Y", [], "X·Y:a"),
	X("mix", "xfade", "XFADE", "Fondu de A vers B", "A B CV", [J("x", "A–B", 0, 1, .5)], "OUT:a"),
	X("mix", "pan", "PAN", "Gauche-droite", "IN CV", [J("x", "PAN", -1, 1, 0)], "L:a R:a"),
	X("flt", "vcf", "VCF", "Filtre résonant", "IN CV V/OCT RES", [
		Y("freq", "FREQ", 20, 18e3, 800, 0, "Hz"),
		J("res", "RES", 0, 1, .3),
		J("cv", "CV", -1, 1, .5)
	], "LP:a BP:a HP:a NTC:a"),
	X("flt", "ladder", "LADDER", "Filtre en échelle 24 dB", "IN CV V/OCT RES", [
		Y("freq", "FREQ", 20, 14e3, 800, 0, "Hz"),
		J("res", "RES", 0, 1, .4),
		J("cv", "CV", -1, 1, .5)
	], "24:a 18:a 12:a BP:a"),
	X("flt", "acid", "ACID", "Filtre à diodes 18 dB", "IN CV", [
		Y("freq", "FREQ", 40, 8e3, 400, 0, "Hz"),
		J("res", "RES", 0, 1, .7),
		J("cv", "CV", -1, 1, .5)
	], "OUT:a"),
	X("flt", "sallen", "SALLEN", "Filtre 12 dB agressif", "IN CV", [
		Y("freq", "FREQ", 20, 1e4, 700, 0, "Hz"),
		J("res", "RES", 0, 1, .5),
		J("cv", "CV", -1, 1, .5)
	], "LP:a HP:a"),
	X("flt", "vowel", "VOWEL", "Filtre de voyelles", "IN CV", [J("v", "A E I O U", 0, 4, 0)], "OUT:a"),
	X("flt", "bands", "EQ 4", "Quatre bandes", "IN", [
		J("b1", "180", 0, 2, 1),
		J("b2", "900", 0, 2, 1),
		J("b3", "4K", 0, 2, 1),
		J("b4", "HI", 0, 2, 1)
	], "OUT:a"),
	X("flt", "equal", "BALANCE", "Égaliseur qui écoute et rééquilibre", "L R", [
		J("amt", "AMT", 0, 1, .5),
		Y("t", "TIME", 1, 60, 8, 0, "s"),
		J("max", "MAX", 0, 12, 6, .1, "dB")
	], "L:a R:a"),
	X("flt", "phaser", "PHASER", "Six déphaseurs", "IN CV", [Y("freq", "FREQ", 80, 6e3, 700, 0, "Hz"), J("fb", "FDBK", 0, 1, .5)], "OUT:a"),
	X("flt", "pole", "POLE", "Filtre doux 6 dB", "IN CV", [Y("freq", "FREQ", 1, 18e3, 1e3, 0, "Hz")], "LP:a HP:a"),
	X("flt", "comb", "COMB", "Peigne accordé", "IN V/OCT FB DAMP", [
		J("freq", "FREQ", -36, 48, 0, .01, "½t"),
		J("fb", "FDBK", -1, 1, .95),
		J("damp", "DAMP", 0, 1, .3)
	], "OUT:a"),
	X("flt", "apf", "ALLPASS", "Déphaseur", "IN", [Y("t", "TIME", .05, 160, 12, 0, "ms"), J("g", "GAIN", -.95, .95, .6)], "OUT:a"),
	X("flt", "dcb", "DC BLOCK", "Enlever la tension fixe", "IN", [], "OUT:a"),
	X("shp", "fold", "FOLD", "Replier l’onde", "IN CV SYM", [J("amt", "FOLD", 0, 8, 2), J("sym", "SYM", -1, 1, 0)], "OUT:a"),
	X("shp", "tfold", "FOLD TRI", "Replier en angles vifs", "IN CV SYM", [J("amt", "FOLD", 0, 12, 3), J("sym", "SYM", -1, 1, 0)], "OUT:a"),
	X("shp", "wrap", "WRAP", "Reboucler l’onde", "IN CV SYM", [J("amt", "WRAP", 0, 12, 2)], "OUT:a"),
	X("shp", "cheby", "SHAPER", "Doser les harmoniques 1 à 5", "IN", [
		.5,
		.4,
		.3,
		0,
		0
	].map((e, t) => J(`h${t + 1}`, String(t + 1), -1, 1, e)), "OUT:a"),
	X("shp", "curve", "CURVE", "Courber", "IN", [J("c", "CURVE", -1, 1, .5)], "OUT:c"),
	X("shp", "diode", "DIODE", "Saturer d’un seul côté", "IN CV", [Y("amt", "DRIVE", .2, 40, 3), J("asy", "ASYM", 0, 1, .7)], "OUT:a"),
	X("shp", "sat", "DRIVE", "Saturer en douceur", "IN CV", [Y("amt", "DRIVE", .5, 40, 3)], "OUT:a"),
	X("shp", "clip", "CLIP", "Couper net", "IN", [Y("lvl", "LEVEL", .02, 1, .5)], "OUT:a"),
	X("shp", "rect", "RECT", "Redresser", "IN", [], "POS:c NEG:c ABS:c"),
	X("shp", "minmax", "MIN MAX", "Le plus petit, le plus grand", "A B", [], "MIN:c MAX:c"),
	X("shp", "diff", "DIFF", "Vitesse de variation", "IN", [Y("amt", "GAIN", .01, 100, 1)], "OUT:c"),
	X("dig", "sh", "S&H", "Échantillonner et garder", "IN TRIG", [], "OUT:c"),
	X("dig", "th", "T&H", "Suivre puis garder", "IN GATE", [], "OUT:c"),
	X("dig", "asr", "ASR", "Registre à décalage de tensions", "IN CLK", [], "1:c 2:c 3:c 4:c"),
	X("dig", "quant", "QUANT", "Caler sur une gamme", "IN KEY", [{
		...J("root", "ROOT", 0, 11, 0, 1),
		names: al
	}, {
		...J("scale", "SCALE", 0, sl.length - 1, 2, 1),
		names: sl
	}], "V/OCT:p TRIG:g"),
	X("dig", "near", "NEAR", "Poser une note sur l’accord", "IN TRIG ON 1 2 3 4", [J("free", "FREE", 0, 1, 0)], "V/OCT:p"),
	X("dig", "stair", "STEPS", "Découper en marches", "IN", [J("n", "STEPS", 2, 64, 8, 1)], "OUT:c"),
	X("dig", "rate", "RATE", "Baisser la fréquence d’échantillonnage", "IN CV", [Y("hz", "RATE", 20, 48e3, 6e3, 0, "Hz")], "OUT:a"),
	X("dig", "bits", "BITS", "Réduire le nombre de bits", "IN", [J("n", "BITS", 1, 12, 4)], "OUT:a"),
	X("dig", "xmod", "BITWISE", "Mêler les bits de deux signaux", "A B", [], "XOR:a AND:a OR:a"),
	X("dig", "adc", "ADC", "Tension vers 4 bits", "IN", [], "1:g 2:g 4:g 8:g"),
	X("dig", "dac", "DAC", "4 bits vers tension", "1 2 4 8", [], "OUT:c"),
	X("dig", "comp", "COMP", "Comparer à un seuil", "IN CV", [J("thr", "THR", -1, 1, 0), J("hys", "HYST", 0, .5, .02)], "HI:g LO:g"),
	X("clk", "clock", "CLOCK", "Horloge", "RST CV", [J("bpm", "BPM", 20, 300, 110, 1), J("swing", "SWING", 0, .5, 0)], "BAR:g 1/4:g 1/8:g 1/16:g"),
	X("clk", "div", "DIV", "Diviser l’horloge", "CLK RST", [], "/2:g /3:g /4:g /8:g"),
	X("clk", "mult", "MULT", "Multiplier l’horloge", "CLK", [J("n", "×", 2, 16, 3, 1)], "OUT:g"),
	X("clk", "tie", "LIAISON", "Lie certaines notes à la suivante", "GATE RST", [
		J("p", "PROB", 0, 1, .3),
		J("n", "NOTES", 1, 32, 8, 1),
		J("die", "TIRAGE", 0, 99, 1, 1)
	], "GATE:g"),
	X("clk", "glide", "GLISSÉ", "Glisse vers certaines notes", "V/OCT GATE RST", [
		J("p", "PROB", 0, 1, .3),
		J("n", "NOTES", 1, 32, 8, 1),
		J("die", "TIRAGE", 0, 99, 1, 1),
		Y("t", "TIME", .01, 1, .08, 0, "s")
	], "V/OCT:p"),
	X("clk", "gate", "GATE", "Durée de porte", "TRIG", [cl("len", "LEN", .1, 4)], "OUT:g"),
	X("clk", "tdel", "TDELAY", "Retarder un top", "TRIG", [cl("t", "TIME", .1, 4)], "OUT:g"),
	X("clk", "edge", "EDGE", "Front montant, front descendant", "GATE", [], "UP:g DN:g"),
	X("clk", "note", "NOTE", "Garde la hauteur jusqu’à la frappe, et refrappe si elle change", "A GATE B C", [], "A:p GATE:g B:p C:p"),
	X("clk", "count", "COUNT", "Compteur", "CLK RST", [J("n", "N", 2, 64, 8, 1)], "CV:c CAR:g"),
	X("seq", "seq", "SEQ 8", "Séquenceur à huit pas", "CLK RST", [...[
		0,
		7,
		3,
		-1,
		12,
		10,
		7,
		3
	].map((e, t) => J(`s${t + 1}`, String(t + 1), -1, 24, e, 1)), J("n", "LEN", 1, 8, 8, 1)], "V/OCT:p GATE:g"),
	X("seq", "chord", "CHORD", "Les notes d’un accord de la gamme", "IN KEY", [
		{
			...J("root", "ROOT", 0, 11, 0, 1),
			names: al
		},
		{
			...J("scale", "SCALE", 0, sl.length - 1, 2, 1),
			names: sl
		},
		{
			...J("type", "TYPE", 0, 8, 1, 1),
			names: [
				"Quinte",
				"Triade",
				"Sus2",
				"Sus4",
				"7e",
				"9e",
				"Quartes",
				"11e",
				"13e"
			]
		},
		J("low", "LOW", -24, 12, -5, 1, "½t")
	], "BASS:p A:p B:p C:p"),
	X("seq", "form", "SECTION", "Quelles voies jouent, étape par étape", "CLK RST", [
		...[
			10,
			11,
			15,
			15,
			6,
			7,
			15,
			13
		].map((e, t) => ({
			...J(`s${t + 1}`, String(t + 1), 0, 15, e, 1),
			names: ol
		})),
		J("n", "LEN", 1, 8, 8, 1),
		J("var", "VAR", 0, 1, 0),
		J("die", "TIRAGE", 0, 99, 1, 1)
	], "1:g 2:g 3:g 4:g"),
	X("seq", "euclid", "EUCLID", "Rythme réparti", "CLK RST", [
		J("n", "LEN", 1, 32, 16, 1),
		J("hits", "HITS", 0, 32, 5, 1),
		J("rot", "ROT", 0, 31, 0, 1)
	], "GATE:g"),
	X("seq", "turing", "TURING", "Boucle qui se transforme", "CLK", [J("p", "CHANCE", 0, 1, .1), J("n", "LEN", 2, 16, 8, 1)], "CV:c GATE:g"),
	X("seq", "sseq", "SWITCH 4", "Passer d’une entrée à l’autre", "CLK RST 1 2 3 4", [J("n", "LEN", 1, 4, 4, 1)], "OUT:c"),
	X("seq", "oct", "OCTAVE", "Transposer", "IN", [J("oct", "OCT", -4, 4, 0, 1), J("semi", "½T", -12, 12, 0, 1)], "OUT:p"),
	X("log", "logic", "LOGIC", "Et, ou, ou exclusif", "A B", [], "AND:g OR:g XOR:g"),
	X("log", "not", "NOT", "Contraire", "IN", [], "OUT:g"),
	X("log", "flip", "FLIP", "Bascule", "D CLK RST", [], "Q:g NQ:g"),
	X("log", "latch", "LATCH", "Marche, arrêt", "SET RST", [], "Q:g NQ:g"),
	X("log", "shift", "SHIFT", "Registre à décalage de bits", "D CLK", [], "1:g 2:g 3:g 4:g"),
	X("log", "sel", "SELECT 4", "Une entrée sur quatre, selon la tension", "CV 1 2 3 4", [J("n", "COUNT", 2, 4, 4, 1), J("at", "POS", 0, 3, 0, 1)], "OUT:c"),
	X("log", "pick", "PICK 4", "Une entrée au hasard à chaque top", "TRIG 1 2 3 4", [J("n", "COUNT", 2, 4, 4, 1), J("p", "CHANCE", 0, 1, 1)], "OUT:c CV:c"),
	X("log", "mtx", "MATRIX", "Rebranche quatre signaux dans un autre ordre", "CV 1 2 3 4", [J("at", "PATTERN", 0, 23, 0, 1)], "O1:c O2:c O3:c O4:c"),
	X("log", "zone", "ZONES", "Une porte par niveau de tension", "IN", [J("lo", "LOW", -1, 1, -1), J("hi", "HIGH", -1, 1, 1)], "Z1:g Z2:g Z3:g Z4:g"),
	X("log", "bern", "CHANCE", "Pile ou face", "GATE CV", [J("p", "PROB", 0, 1, .5)], "A:g B:g"),
	X("log", "sw", "SWITCH", "Choisir A ou B", "A B SEL", [], "OUT:c"),
	X("log", "route", "ROUTE", "Envoyer vers A ou B", "IN SEL", [], "A:c B:c"),
	X("fx", "delay", "DELAY", "Retard", "IN CV", [
		Y("t", "TIME", 5e-4, 2.7, .35, 0, "s"),
		J("fb", "FDBK", 0, 1.1, .4),
		J("mix", "MIX", 0, 1, .35)
	], "WET:a MIX:a"),
	X("fx", "jet", "JET", "Un seul coup part dans l’écho, à un endroit qui change", "IN TRIG BAR", [
		Y("t", "TIME", .02, 2.7, .35, 0, "s"),
		J("fb", "FDBK", 0, .9, .55),
		J("lvl", "ECHO", 0, 1.5, .7),
		J("n", "BARS", 1, 16, 4, 1),
		Y("tone", "TONE", 300, 9e3, 2400, 0, "Hz")
	], "OUT:a SEND:c"),
	X("fx", "ping", "PING PONG", "Retard gauche-droite", "IN", [
		Y("t", "TIME", .01, 2.7, .3, 0, "s"),
		J("fb", "FDBK", 0, .98, .5),
		J("mix", "MIX", 0, 1, .4)
	], "L:a R:a"),
	X("fx", "taps", "4 TAPS", "Retard à quatre têtes", "IN", [Y("t", "TIME", .004, 2.7, .6, 0, "s")], "1:a 2:a 3:a 4:a"),
	X("fx", "flang", "FLANGER", "Peigne qui balaie", "IN", [
		Y("rate", "RATE", .02, 10, .2, 0, "Hz"),
		J("depth", "DEPTH", 0, 1, .6),
		J("fb", "FDBK", -1, 1, .6)
	], "OUT:a"),
	X("fx", "grano", "GRAINS LIVE", "Le son qui entre, relu en grains", "L R POS V/OCT DENS GEL TRIG", [
		J("pos", "POS", 0, 1, .1),
		Y("size", "SIZE", .01, 1.5, .15, 0, "s"),
		Y("dens", "DENS", .5, 100, 14, 0, "Hz"),
		J("shape", "SHAPE", 0, 1, .5),
		J("spray", "SPRAY", 0, 1, .1),
		J("semi", "½T", -24, 24, 0, 1),
		J("jump", "JUMP", 0, 1, 0),
		J("back", "REVERSE", 0, 1, 0),
		J("fb", "FDBK", 0, 1, .2),
		J("mix", "MIX", 0, 1, .5),
		J("wide", "WIDTH", 0, 1, .7)
	], "L:a R:a"),
	X("fx", "platin", "PLATINE", "Scratche le son qui entre", "IN MOVE MAIN CUT", [Y("wide", "WIDTH", .02, 2, .4, 0, "s"), Y("heft", "WEIGHT", .002, .4, .012, 0, "s")], "OUT:a"),
	X("fx", "freeze", "FREEZE", "Figer un instant de son", "IN HOLD", [Y("t", "SIZE", .005, 2, .12, 0, "s")], "OUT:a"),
	X("fx", "verb", "REVERB", "Réverbération", "IN", [
		J("size", "SIZE", 0, 1, .6),
		J("damp", "DAMP", 0, 1, .4),
		J("mix", "MIX", 0, 1, .35)
	], "L:a R:a"),
	X("fx", "chorus", "CHORUS", "Chœur stéréo", "IN", [Y("rate", "RATE", .05, 10, .6, 0, "Hz"), J("depth", "DEPTH", 0, 1, .5)], "L:a R:a"),
	X("fx", "pitch", "PITCH", "Transposer un son", "IN V/OCT", [J("semi", "½T", -24, 24, 12, 1), Y("win", "GRAIN", 10, 200, 60, 0, "ms")], "OUT:a"),
	X("fx", "fshift", "F SHIFT", "Décaler les fréquences", "IN CV", [J("hz", "SHIFT", -500, 500, 40, .1, "Hz")], "UP:a DN:a"),
	X("io", "ain", "AUDIO IN", "Micro, carte son ou machine en USB", "", [J("gain", "GAIN", 0, 4, 1), {
		...J("pair", "INPUTS", 0, 7, 0, 1),
		names: gl
	}], "L:a R:a"),
	X("io", "nin", "NOTE IN", "Notes d’un clavier ou d’un séquenceur", "", [
		ml,
		J("v", "VOICE", 1, 8, 1, 1),
		J("of", "OF", 1, 8, 1, 1)
	], "V/OCT:p GATE:g VEL:c TRIG:g"),
	X("io", "cin", "CC IN", "Un contrôle MIDI", "", [ml, J("cc", "CC", 0, 127, 1, 1)], "OUT:c"),
	X("io", "bin", "BEND IN", "Molette de hauteur, pression, modulation", "", [ml], "BEND:c PRESS:c MOD:c"),
	X("io", "kin", "CLOCK IN", "Horloge d’une autre machine", "", [], "1/4:g 1/16:g RUN:g RST:g"),
	X("io", "nout", "NOTE OUT", "Jouer une machine", "V/OCT GATE VEL", [
		hl("dev", 0, 99, 0),
		pl,
		J("note", "NOTE", 0, 127, 60, 1),
		J("vel", "VEL", 0, 1, .8)
	], ""),
	X("io", "cout", "CC OUT", "Régler une machine", "CV", [
		hl("dev", 0, 99, 0),
		hl("sec", 0, 99, 0),
		hl("msb", -1, 127, -1),
		pl,
		J("cc", "CC", 0, 127, 74, 1),
		J("min", "MIN", 0, 127, 0, 1),
		J("max", "MAX", 0, 127, 127, 1),
		{
			...J("bi", "CV", 0, 1, 0, 1),
			names: ["0 à 1", "±1"]
		}
	], ""),
	X("io", "bout", "BEND OUT", "Molette de hauteur et pression", "BEND PRESS", [pl], ""),
	X("io", "pout", "PATT OUT", "Changer de pattern", "TRIG CV", [pl, {
		...J("pgm", "PATT", 0, 127, 0, 1),
		names: _l
	}], ""),
	X("io", "kout", "CLOCK OUT", "Donner le tempo à une machine", "CLK RST", [{
		...J("div", "CLK", 0, 2, 2, 1),
		names: [
			"1/4",
			"1/8",
			"1/16"
		]
	}], ""),
	X("fx", "out", "OUT", "Sortie", "L R", [J("lvl", "LEVEL", 0, 1.5, .7)], ""),
	Z("isrc", "ibars", "BARS", "Rayures (oscillateur d’image)", "", "FREQ PHASE", [
		Y("freq", "FREQ", .5, 80, 6),
		vl(.2),
		J("sharp", "SHARP", 0, 1, 0)
	]),
	Z("isrc", "ishape", "SHAPE", "Polygone ou disque", "", "SIZE ROT", [
		J("n", "SIDES", 3, 12, 12, 1),
		J("size", "SIZE", 0, 1, .4),
		J("soft", "SOFT", 0, 1, .1)
	]),
	Z("inat", "icloud", "CLOUD", "Nuages", "", "SCALE MOVE", [Y("scale", "SCALE", .5, 30, 3), vl(.3)]),
	Z("inat", "icells", "CELLS", "Cellules", "", "SCALE MOVE", [Y("scale", "SCALE", .5, 30, 5), vl(.4)]),
	Z("isrc", "iramp", "RAMP", "Dégradé", "", "SHIFT", [J("a", "ANGLE", -180, 180, 0, 1, "°")]),
	Z("isrc", "iwave", "WAVE", "Dessine le signal reçu", "", "IN", [Y("gain", "GAIN", .1, 8, 1), J("fat", "THICK", 0, 1, .05)]),
	Z("isrc", "iword", "WORDS", "Un mot, choisi par la tension", "", "WORD SIZE", [
		{
			...J("at", "WORD", 0, Xc.length - 1, 0, 1),
			names: Xc
		},
		{
			...J("face", "FACE", 0, Zc.length - 1, 0, 1),
			names: Zc
		},
		J("size", "SIZE", .1, 1, .5),
		J("halo", "HALO", 0, 1, .3)
	]),
	Z("isrc", "isign", "SIGNS", "Un signe de paix ou de guerre, choisi par la tension (silhouettes : game-icons.net, CC BY 3.0)", "", "SIGN SIZE", [
		{
			...J("at", "SIGN", 0, Qc.length - 1, 0, 1),
			names: Qc.map((e) => e[0])
		},
		J("n", "TILE", 1, 6, 1, 1),
		J("size", "SIZE", .1, 1, .5),
		J("halo", "HALO", 0, 1, .3)
	]),
	Z("isrc", "icolor", "COLOR", "Couleur unie", "", "HUE VAL", [
		J("h", "HUE", 0, 1, .05),
		J("s", "SAT", 0, 1, .8),
		J("v", "VAL", 0, 1, 1)
	]),
	Z("igeo", "irot", "ROTATE", "Tourner", "IMG", "CV", [J("a", "ANGLE", -180, 180, 0, 1, "°"), vl(0)]),
	Z("igeo", "izoom", "ZOOM", "Agrandir", "IMG", "CV", [Y("z", "ZOOM", .1, 10, 1)]),
	Z("igeo", "imove", "MOVE", "Déplacer", "IMG", "X Y", [J("x", "X", -1, 1, 0), J("y", "Y", -1, 1, 0)]),
	Z("igeo", "itile", "TILE", "Répéter", "IMG", "CV", [
		J("x", "X", 1, 12, 3, 1),
		J("y", "Y", 1, 12, 3, 1),
		J("n", "SCALE", .2, 2, 1)
	]),
	Z("igeo", "ikalei", "KALEIDO", "Miroirs en étoile", "IMG", "ROT", [J("n", "SIDES", 2, 24, 6, 1), J("a", "ANGLE", -180, 180, 0, 1, "°")]),
	Z("igeo", "iwarp", "WARP", "Déformer par une autre image", "IMG BY", "CV", [J("amt", "AMT", -1, 1, .2)]),
	Z("igeo", "ipolar", "POLAR", "Enrouler en cercle", "IMG", "ROT", []),
	Z("itex", "ipixel", "PIXEL", "Gros pixels", "IMG", "CV", [Y("n", "ROWS", 2, 300, 32)]),
	Z("igeo", "iblur", "BLUR", "Flou", "IMG", "CV", [J("amt", "BLUR", 0, 1, .2)]),
	Z("icol", "itint", "TINT", "Colorer les gris", "IMG", "HUE", [J("h", "HUE", 0, 1, 0), J("w", "SPREAD", 0, 2, .5)]),
	Z("icol", "ihue", "HUE", "Tourner les couleurs", "IMG", "CV", [J("h", "HUE", -.5, .5, .1)]),
	Z("icol", "ilevel", "VCA IMG", "Amplificateur d’image", "IMG", "CV", [J("lvl", "LEVEL", 0, 4, 1)]),
	Z("icol", "ilift", "LIFT", "Éclaircir, assombrir", "IMG", "CV", [J("v", "LIFT", -1, 1, .1)]),
	Z("icol", "icontr", "CONTRAST", "Contraste", "IMG", "CV", [J("c", "CONTR", -1, 1, .25)]),
	Z("icol", "ithres", "THRESH", "Comparateur d’image", "IMG", "CV", [J("t", "THR", 0, 1, .5), J("soft", "SOFT", 0, 1, .05)]),
	Z("icol", "ipost", "POSTER", "Réduire les teintes", "IMG", "", [J("n", "STEPS", 2, 16, 4, 1)]),
	Z("icol", "iinver", "NEGATIVE", "Négatif", "IMG", "", []),
	Z("itex", "iedge", "EDGE", "Contours", "IMG", "", [Y("g", "GAIN", .2, 20, 3)]),
	Z("imix", "iadd", "ADD", "Additionner deux images", "A B", "", []),
	Z("imix", "imul", "MULTIPLY", "Multiplier deux images", "A B", "", []),
	Z("imix", "idiff", "DIFF IMG", "Différence de deux images", "A B", "", []),
	Z("imix", "imax", "MAX IMG", "Garder le plus clair", "A B", "", []),
	Z("imix", "ifade", "FADE", "Fondu de A vers B", "A B", "CV", [J("x", "A–B", 0, 1, .5)]),
	Z("imix", "ikey", "KEY", "B à travers un pochoir", "A B KEY", "", []),
	Z("imem", "iecho", "ECHO", "Traînée qui dérive", "IMG", "CV", [
		J("fb", "FDBK", 0, 1, .92),
		Y("z", "ZOOM", .8, 1.25, 1.02),
		J("r", "ROT", -20, 20, 1)
	]),
	Z("iout", "luma", "EYE", "Lumière de l’image vers tensions", "IMG", "", [], [
		["or", "R"],
		["og", "G"],
		["ob", "B"],
		["olum", "LUM"]
	].map(([e, t]) => ({
		id: e,
		label: t,
		kind: "cv"
	}))),
	Z("iout", "screen", "SCREEN", "Écran et sa palette (0 : couleurs d’origine)", "IMG", "HUE", [
		J("mode", "PALETTE", 0, 6, 2, 1),
		J("hue", "HUE", 0, 1, .68),
		J("vivid", "VIVID", 0, 1, .45),
		J("keep", "KEEP", 0, 1, .15)
	], []),
	Q("isrc", "itruch", "TRUCHET", "Truchet", "", !0, "SCALE,1,24,6|THICK,0.02,0.9,0.25|STRAIT,0,1,0|SPIN,0,3,0.3"),
	Q("isrc", "ihexa", "HEXA", "Hexagones", "", !0, "SCALE,1,30,7|SPEED,0,4,0.6|GAP,0,1,0.1|COLOR,0,1,0"),
	Q("isrc", "ispir", "SPIRAL", "Spirale", "", !0, "ARMS,0,24,3,1|TWIST,-6,6,1.5|SPEED,-4,4,0.5|SHARP,0,1,0"),
	Q("isrc", "ipts", "DOTS", "Points", "", !0, "COUNT,2,60,16,1|SPEED,-4,4,1|WAVE,0,4,1|SQUARE,0,1,0"),
	Q("isrc", "irayo", "RAYS", "Rayons", "", !0, "RAYS,2,60,16,1|SPEED,-4,4,0.5|LIGHT,0,1,0|CENTER,0,1,0"),
	Q("isrc", "ifleu", "FLOWER", "Fleur", "", !0, "PETALS,2,24,8,1|CORE,0,1,0.4|SPIN,-2,2,0.2|COLOR,0,1,0"),
	Q("isrc", "iopar", "OP ART", "Op art", "", !0, "CELLS,1,40,10|BUMP,-2,2,0.8|SPEED,0,4,0.8|TWIST,-2,2,0"),
	Q("isrc", "ionde", "RIPPLES", "Interférences", "", !0, "FREQ,1,30,6|SRC,1,9,3,1|GAP,0,1,0.35|SPEED,-3,3,0.6"),
	Q("isrc", "iquas", "QUASI", "Quasi-cristal", "", !0, "SYM,2,11,5,1|FINE,0.5,20,7|SPEED,-3,3,0.4|LINES,0,1,0"),
	Q("isrc", "iliss", "LISSAJOUS", "Lissajous", "", !0, "FREQ X,1,12,3,1|FREQ Y,1,12,4,1|SPEED,-2,2,0.3|GLOW,0.05,2,0.4"),
	Q("isrc", "iglyp", "GLYPHS", "Glyphes", "", !0, "SIZE,4,60,22,1|FALL,-4,4,1|CHANGE,0,4,0.5|GREEN,0,1,1"),
	Q("isrc", "iplas", "PLASMA", "Plasma", "", !0, "SCALE,0.2,8,1.5|SPEED,0,4,0.8|CYCLES,0.2,6,1.2|COLOR,0,1,1"),
	Q("inat", "icell", "MOSAIC", "Cellules", "", !0, "SCALE,1,20,4|SPEED,0,3,0.5|GLASS,0,1,0|COLOR,0,1,0"),
	Q("inat", "ijoy", "RIDGES", "Crêtes", "", !0, "LINES,3,26,22,1|HEIGHT,0,1,0.35|SPEED,0,3,0.4|THICK,0,1,0.3"),
	Q("inat", "isoie", "SILK", "Soie", "", !0, "SCALE,0.5,10,2.2|SPEED,0,1,0.08|FOLD,0,2,1|COLOR,0,1,1"),
	Q("inat", "icaus", "CAUSTICS", "Caustiques", "", !0, "SCALE,0.2,6,1.3|SPEED,0,3,0.6|FINE,0.3,3,1|WATER,0,1,1"),
	Q("inat", "ifeu", "FIRE", "Feu", "", !0, "SCALE,0.3,6,1.6|SPEED,0,3,0.8|HEIGHT,0.2,2,0.8|HUE,-180,180,0,1,°"),
	Q("inat", "iecla", "BOLTS", "Éclairs", "", !0, "COUNT,1,6,3,1|JITTER,0,3,1|SPEED,0,4,0.6|COLOR,0,1,1"),
	Q("inat", "igout", "BLOBS", "Gouttes", "", !0, "COUNT,1,10,7,1|SIZE,0.02,0.4,0.14|SPEED,0,4,0.8|RINGS,0,1,0"),
	Q("inat", "imont", "HILLS", "Montagnes", "", !0, "SCALE,0.3,6,1.4|SPEED,-1,1,0.08|HEIGHT,0,1,0.35|SUNSET,0,1,1"),
	Q("inat", "ietoi", "STARS", "Étoiles", "", !0, "DENS,0.5,8,3|SPEED,-3,3,0.5|GLOW,0.1,2,0.5|COLOR,0,1,0.6"),
	Q("inat", "inebu", "NEBULA", "Nébuleuse", "", !0, "ZOOM,0.2,6,1|SHAPE,0.2,1.4,0.75|SPEED,0,3,0.4|COLOR,0,1,0.8"),
	Q("i3d", "ifrac", "FRACTAL", "Fractale", "", !0, "SHAPE,0,1,0.3|ZOOM,0.3,12,1|SPEED,0,2,0.2|COLOR,0,1,0.5"),
	Q("i3d", "itor", "TORUS", "Tore 3D", "", !0, "ZOOM,0.5,4,1.6|SPEED,-3,3,0.6|TWIST,0,2,0.5|COLOR,0,1,0.6"),
	Q("i3d", "icube", "CUBES", "Cubes 3D", "", !0, "LENS,0.2,3,0.8|SPEED,-3,3,0.6|TWIST,0,1,0.2|COLOR,0,1,0.6"),
	Q("i3d", "igyr", "GYROID", "Gyroïde 3D", "", !0, "LENS,0.2,3,0.7|SPEED,-3,3,0.5|FINE,0,1,0.2|COLOR,0,1,0.7"),
	Q("i3d", "itempl", "TEMPLE", "Temple 3D", "", !0, "LENS,0.2,3,0.8|SPEED,-3,3,0.3|HOLLOW,0,1,0|COLOR,0,1,0.4"),
	Q("igeo", "itunl", "TUNNEL", "Tunnel", "IMG", !0, "TURNS,1,16,4,1|DEPTH,0.1,4,1|SPIN,-2,2,0.2|SPEED,-4,4,0.6"),
	Q("igeo", "idros", "DROSTE", "Zoom infini", "IMG", !0, "STEP,0.3,3,1|SPEED,-3,3,0.5|SPIRAL,-3,3,1,1|TURN,-3,3,0"),
	Q("igeo", "itour", "TWIRL", "Tourbillon", "IMG", !0, "AMT,-8,8,2.5|TIGHT,0.1,4,0.8|SWING,0,2,0"),
	Q("igeo", "ilent", "LENS", "Loupe", "IMG", !0, "AMT,-3,1,0.6|SIZE,0.1,1.5,0.5|ROAM,0,3,0.5"),
	Q("igeo", "ivagu", "WAVES", "Vagues", "IMG", !0, "FREQ,0.5,20,4|AMT,0,0.5,0.06|SPEED,-3,3,0.6|BOTH,0,1,1"),
	Q("igeo", "irond", "POND", "Ronds dans l’eau", "IMG", !0, "FREQ,1,20,6|AMT,0,0.4,0.05|SPEED,-3,3,0.8|DAMP,0,3,0.5"),
	Q("igeo", "imiro", "MIRROR", "Miroir", "IMG", !0, "ANGLE,-180,180,0,1,°|QUAD,0,1,1,1|SPIN,-1,1,0|GAP,-1,1,0.1"),
	Q("igeo", "iruch", "HIVE", "Nid d’abeille", "IMG", !0, "CELLS,1,60,8|REPEAT,0,1,0,1|ZOOM,0.1,3,1|SPIN,-2,2,0.2"),
	Q("igeo", "iinve", "INVERT", "Inversion", "IMG", !0, "RADIUS,0.05,1,0.4|SPIN,-2,2,0.1|SCROLL,-2,2,0.2"),
	Q("igeo", "iecl", "SHARDS", "Éclats", "IMG", !0, "PIECES,1,20,5|GAP,-1,1,0.2|SPIN,0,1,0.2|LIFE,0,2,0.3"),
	Q("igeo", "iglit", "GLITCH", "Glitch", "IMG", !0, "BANDS,1,40,10,1|AMT,0,2,0.4|SPEED,0,4,1|BLOCKS,0,1,0.3"),
	Q("igeo", "iplis", "ORIGAMI", "Pliage", "IMG", !0, "FOLDS,1,8,5,1|GAP,0,1.5,0.5|ANGLE,-180,180,35,1,°|SPIN,-2,2,0.15"),
	Q("igeo", "isol", "FLOOR", "Sol en fuite", "IMG", !0, "SCALE,0.2,6,1|HORIZ,-0.5,0.5,0|SPEED,-4,4,0.6"),
	Q("igeo", "iglob", "GLOBE", "Planète", "IMG", !0, "RADIUS,0.1,0.8,0.4|SPIN,-3,3,0.4|REPEAT,0.5,6,1.5|AROUND,0,1,1"),
	Q("igeo", "idriv", "BILLOW", "Courants", "IMG", !0, "FREQ,0.3,8,1.6|AMT,0,1,0.3|SPEED,0,2,0.2"),
	Q("igeo", "itran", "STRIPS", "Bandes qui glissent", "IMG", !0, "STRIPS,1,40,9,1|ANGLE,-180,180,20,1,°|AMT,0,1,0.2|SPEED,-3,3,0.5"),
	Q("igeo", "icadr", "CUTOUTS", "Découpes de tailles mêlées", "IMG", !0, "CELLS,1,12,3|ZOOM,0,1,0.6|SHIFT,0,1,0.3|SPEED,0,3,0.4"),
	Q("igeo", "itord", "SWIRL", "Déformation", "IMG BY", !1, "AMT,-2,2,0.5|ANGLE,0,180,0,1,°|WHIRL,0,1,0.5"),
	Q("igeo", "ivril", "TWIST BY", "Torsion par", "IMG BY", !1, "SPIN,-2,2,0.4|ZOOM,-2,2,0.5|SLIDE,-1,1,0"),
	Q("igeo", "irefr", "REFRACT", "Réfraction", "IMG BY", !1, "AMT,-4,4,0.5|SHIFT,-1,1,0.2"),
	Q("icol", "ipal", "PALETTE", "Palette", "IMG", !0, "HUE,0,1,0.1|CYCLES,0.1,4,0.8|SPEED,-1,1,0.03|GAP,0,1,0.35"),
	Q("icol", "idegr", "GRADIENT", "Dégradé", "IMG", !0, "COLORS,1,10,3,1|CYCLES,0.2,8,1|SPEED,-2,2,0|FLAT,0,1,0"),
	Q("icol", "isola", "SOLAR", "Solarisation", "IMG", !1, "AMT,0.5,6,1.5|SHIFT,0,2,0.3"),
	Q("icol", "iarc", "RAINBOW", "Arc-en-ciel", "IMG", !0, "HUE,-180,180,0,1,°|SPEED,-3,3,0.3|SAT,0,2,1.2|BY LUM,-2,2,0.3"),
	Q("itex", "itram", "HALFTONE", "Trame", "IMG", !1, "DOTS,8,160,50,1|ANGLE,0,90,30,1,°|COLOR,0,1,1|INVERT,0,1,0,1"),
	Q("itex", "iasci", "ASCII", "Caractères", "IMG", !1, "COLS,8,120,44,1|CONTR,0.2,3,1.2|COLOR,0,1,1"),
	Q("itex", "iled", "BEADS", "Perles", "IMG", !1, "COUNT,6,120,36,1|ROUND,0,1,1|RELIEF,0,1,0.6"),
	Q("itex", "ihach", "HATCH", "Hachures", "IMG", !1, "FINE,10,160,60,1|LIGHT,0.2,3,1.2|HAND,0,3,1|COLOR,0,1,0"),
	Q("itex", "itv", "TV", "Écran TV", "IMG", !1, "LINES,10,160,70,1|SCAN,0,1,0.7|GRID,0,1,0.6|FLICK,0,1,0.3"),
	Q("itex", "idith", "DITHER", "Tramage 8 bits", "IMG", !1, "FINE,8,120,45,1|LEVELS,1,6,1,1|COLOR,0,1,1"),
	Q("itex", "igrai", "FILM", "Vieux film", "IMG", !1, "GRAIN,0,1,0.25|FINE,2,40,20,1|SCRAT,0,1,0.5|VIGN,0,1,0.5"),
	Q("itex", "ireli", "RELIEF", "Relief", "IMG", !0, "AMT,-4,4,1.2|LIGHT,-180,180,50,1,°|COLOR,0,1,1|SPIN,-3,3,0.3"),
	Q("itex", "ichro", "RGB SPLIT", "Franges RVB", "IMG", !1, "GAP,0,3,0.4|ANGLE,0,180,0,1,°|RADIAL,0,1,1|SHAKE,0,1,0"),
	Q("imix", "iecra", "SCREEN MIX", "Écran", "A B", !1, "MIX,0,2,1"),
	Q("imix", "ixor", "XOR IMG", "Binaire", "A B", !1, "BITS,1,7,4,1|MIX,0,1,1"),
	Q("imix", "irepl", "FOLD IMG", "Repli", "A B", !0, "FOLDS,0.5,12,3|MIX,0,2,1|SPEED,-2,2,0.2"),
	Q("imix", "itein", "COLORIZE", "Colorier par", "A B", !1, "MIX,0,1,1"),
	Q("imix", "ivole", "BLINDS", "Volets", "A B", !0, "COUNT,0.2,20,3|ANGLE,0,180,45,1,°|SPEED,-3,3,0.4|SOFT,0,1,0"),
	Q("imix", "iiris", "IRIS", "Iris", "A B", !0, "SIDES,2,10,10,1|SIZE,0,1,0.25|SPIN,-2,2,0.2|SOFT,0,1,0.1"),
	Q("imem", "ifume", "SMOKE", "Fumée", "IMG", !1, "FDBK,0,1,0.985|CURL,0.2,6,1.2|AMT,0,4,1|RISE,-3,3,0.8"),
	Q("imem", "ifond", "MELT", "Coulure", "IMG", !1, "FDBK,0,1,0.95|SPEED,0,4,1|DRIPS,0.1,8,2|ANGLE,-180,180,0,1,°"),
	Q("imem", "ireac", "ORGANIC", "Organique", "IMG", !1, "SIZE,0.3,5,1|LIFE,0,3,1|SEED,0.005,0.5,0.06|COLOR,0,1,0.6"),
	Q("imem", "imire", "INFINITE", "Miroir infini", "IMG", !0, "FDBK,0,1,0.9|SIDES,1,12,3,1|ZOOM,0.5,2,1.1|SPIN,-3,3,0.3"),
	Z("ipar", "igrain", "GRAINS", "L’image en grains : elle ondule, se souffle, se reforme", "IMG", "BLOW", [
		J("size", "SIZE", 0, 1, .4),
		J("drift", "DRIFT", 0, 1, .3),
		J("back", "BACK", 0, 1, .4),
		vl(.5)
	]),
	Z("ipar", "iflux", "FLOW", "Grains qui coulent le long des formes", "IMG", "PUSH", [
		J("size", "SIZE", 0, 1, .35),
		Y("life", "LIFE", .3, 20, 4, 0, "s"),
		J("edge", "EDGE", 0, 1, .5),
		J("flow", "FLOW", 0, 2, .5)
	]),
	Z("ipar", "inuee", "SWARM", "Une nuée qui prend des formes de l’espace : Lorenz, Aizawa, Thomas, Halvorsen, sphère, tore, nœud, hélice, Möbius, galaxie, cube, vague", "IMG", "STIR FORM TURN", [
		J("form", "FORM", 0, 11, 0, 1),
		J("size", "SIZE", 0, 1, .4),
		J("stir", "STIR", 0, 1, .2),
		vl(.3)
	]),
	Z("ipar", "igerb", "SPARKS", "Une gerbe à chaque frappe, teintée par l’image", "IMG", "HIT X Y", [
		J("size", "SIZE", 0, 1, .35),
		J("force", "FORCE", 0, 1, .5),
		J("fall", "FALL", -1, 1, .3),
		Y("life", "LIFE", .2, 8, 1.5, 0, "s")
	]),
	Z("ipar", "irel3", "RELIEF 3D", "L’image en relief de points, à plat ou en boule", "IMG", "HEIGHT TURN", [
		J("size", "SIZE", 0, 1, .4),
		J("height", "HEIGHT", 0, 1, .5),
		J("ball", "BALL", 0, 1, 0),
		vl(.3)
	]),
	Z("icol", "iharm", "HARMONY", "Palette accordée", "IMG", "HUE LIGHT", [
		J("hue", "HUE", 0, 1, .6),
		J("mode", "SCHEME", 1, 6, 2, 1),
		J("vivid", "VIVID", 0, 1, .4),
		J("keep", "KEEP", 0, 1, 0)
	]),
	Z("isw", "isel", "SELECT IMG", "Une image sur quatre, selon la tension", "1 2 3 4", "CV", [J("n", "COUNT", 2, 4, 4, 1), J("at", "POS", 0, 3, 0, 1)]),
	Z("isw", "isw", "SWITCH IMG", "Image A, ou B quand SEL est haut", "A B", "SEL", []),
	Z("isw", "imtx", "MATRIX IMG", "Rebranche trois images dans un autre ordre", "1 2 3", "CV", [J("at", "PATTERN", 0, 5, 0, 1)], [
		"1",
		"2",
		"3"
	].map((e, t) => ({
		id: `o${t + 1}`,
		label: e,
		kind: "image"
	})))
], xl = new Map(bl.map((e) => [e.type, e])), Sl = (e, t) => e.toFixed(t).replace(".", ",").replace("-", "−");
function Cl(e, t) {
	return e.names ? e.names[Math.round(t)] ?? "" : e.id[0] === "s" && e.min === -1 && e.max === 24 && t < -.5 ? "—" : e.unit === "s" ? t < .1 ? `${Sl(t * 1e3, +(t < .01))} ms` : `${Sl(t, 2)} s` : e.unit === "Hz" && e.log ? t >= 1e3 ? `${Sl(t / 1e3, 1)} k` : Sl(t, t < 10 ? 2 : 0) : e.id === "note" ? `${al[Math.round(t) % 12]}${Math.floor(Math.round(t) / 12) - 1}` : Sl(t, e.step >= 1 ? 0 : e.max - e.min > 20 ? 1 : 2) + (e.unit && e.unit !== "½t" ? ` ${e.unit}` : "");
}
function wl(e, t, n, r, i) {
	if (Math.hypot(e - n, t - r) < 6) return i;
	let a = Math.atan2(e - n, r - t) * 180 / Math.PI;
	return Math.abs(a) > 135 ? +(i > .5) : (a + 135) / 270;
}
function Tl(e, t) {
	let n = Math.min(e.max, Math.max(e.min, t));
	return e.log ? Math.log(n / e.min) / Math.log(e.max / e.min) : (n - e.min) / (e.max - e.min);
}
function El(e, t) {
	let n = Math.min(1, Math.max(0, t)), r = e.log ? e.min * (e.max / e.min) ** +n : e.min + (e.max - e.min) * n;
	return e.step >= 1 && (r = Math.round(r / e.step) * e.step), Math.min(e.max, Math.max(e.min, Number(r.toPrecision(4))));
}
var Dl = [
	"Courbe",
	"En S",
	"Aller-retour",
	"Marches"
], Ol = .7, kl = (e, t, n, r) => typeof e == "number" && Number.isFinite(e) ? Math.min(n, Math.max(t, e)) : r, Al = /^(cc|note)\.\d{1,2}\.\d{1,3}$|^(bend|press)\.\d{1,2}$/;
function jl(e, t, n) {
	let r = 2 ** (-3 * n);
	if (t === 1) {
		let t = 2 ** (1 + 2 * n);
		return e < .5 ? .5 * (2 * e) ** t : 1 - .5 * (2 - 2 * e) ** t;
	}
	return t === 2 ? (1 - Math.abs(2 * e - 1)) ** r : t === 3 ? (Math.min(4, Math.floor(e * 5)) / 4) ** r : e ** +r;
}
function Ml(e) {
	let t = [];
	for (let n of Array.isArray(e) ? e.slice(0, 16) : []) {
		let e = n && typeof n == "object" ? n : {}, r = [];
		for (let t of Array.isArray(e.on) ? e.on.slice(0, 12) : []) {
			let e = t && typeof t == "object" ? t : {};
			xl.get(String(e.t))?.knobs.some((t) => t.id === e.k) && r.push({
				m: String(e.m),
				t: String(e.t),
				k: String(e.k),
				a: kl(e.a, 0, 1, 0),
				b: kl(e.b, 0, 1, 1),
				s: Math.round(kl(e.s, 0, 3, 0)),
				c: kl(e.c, -1, 1, 0)
			});
		}
		t.push({
			id: String(t.length + 1),
			v: kl(e.v, 0, 1, .5),
			auto: e.auto === !0,
			midi: Al.test(String(e.midi)) ? String(e.midi) : "",
			on: r
		});
	}
	for (; t.length < 9;) t.push({
		id: String(t.length + 1),
		v: .5,
		auto: !0,
		midi: "",
		on: []
	});
	return t;
}
var Nl = [
	{
		name: "Filtre",
		find: ({ def: e }) => [
			"vcf",
			"ladder",
			"acid",
			"sallen",
			"pole",
			"phaser",
			"comb"
		].includes(e.type) ? "freq" : {
			vowel: "v",
			lpg: "ofs"
		}[e.type] ?? ""
	},
	{
		name: "Mordant",
		find: ({ def: e }) => [
			"vcf",
			"ladder",
			"acid",
			"sallen"
		].includes(e.type) ? "res" : [
			"fold",
			"tfold",
			"wrap",
			"sat",
			"diode"
		].includes(e.type) ? "amt" : e.type === "op" ? "idx" : ""
	},
	{
		name: "Durée",
		find: ({ def: e }) => ({
			adsr: "d",
			ad: "d",
			ahd: "d",
			ar: "r",
			lpg: "dec",
			gate: "len"
		})[e.type] ?? ""
	},
	{
		name: "Espace",
		find: ({ def: e }) => [
			"verb",
			"delay",
			"ping"
		].includes(e.type) ? "mix" : ""
	},
	{
		name: "Vitesse",
		find: ({ def: e }) => [
			"lfo",
			"quad",
			"rnd",
			"chaos"
		].includes(e.type) ? "rate" : e.image && e.knobs.some((e) => e.id === "speed") ? "speed" : ""
	},
	{
		name: "Motif",
		find: ({ def: e }) => e.image && !e.ins.some((e) => e.kind === "image") ? e.knobs.find((e) => e.id !== "speed")?.id ?? "" : ""
	},
	{
		name: "Matière",
		find: ({ def: e }) => e.image && e.type !== "screen" && e.outs.length && ![
			"isel",
			"imtx",
			"iharm"
		].includes(e.type) && e.ins.some((e) => e.kind === "image") ? e.knobs[0]?.id ?? "" : ""
	},
	{
		name: "Couleur",
		find: ({ def: e }) => ["screen", "iharm"].includes(e.type) ? "hue" : ""
	},
	{
		name: "Liberté",
		find: ({ def: e }) => ({
			turing: "p",
			near: "free"
		})[e.type] ?? ""
	}
];
function Pl(e, t) {
	let n = [];
	for (let r of t) {
		let t = Nl[e]?.find(r), i = t ? r.def.knobs.findIndex((e) => e.id === t) : -1;
		if (i < 0 || n.length >= 6) continue;
		let a = Tl(r.def.knobs[i], r.base[i]);
		n.push({
			m: r.id,
			t: r.def.type,
			k: t,
			a: a - Ol / 2,
			b: a + Ol / 2,
			s: 0,
			c: 0
		});
	}
	return n;
}
function Fl(e, t) {
	e.forEach((e, n) => {
		e.auto && (e.on = Pl(n, t));
		for (let n of e.on) {
			let r = t.find((e) => e.id === n.m && e.def.type === n.t), i = r ? r.def.knobs.findIndex((e) => e.id === n.k) : -1;
			!r || i < 0 || r.by[i] && e.auto || (r.by[i] = {
				x: e,
				t: n
			}, r.p[i] = Il(e, n, r.def.knobs[i], r.base[i]));
		}
	});
}
function Il(e, t, n, r) {
	return e.auto && e.v === .5 ? r : El(n, t.a + (t.b - t.a) * jl(e.v, t.s, t.c));
}
function Ll(e, t, n) {
	return e.v === .5 ? n : El(t, Tl(t, n) - (e.v - .5) * Ol);
}
function Rl(e) {
	if (e.auto) return Nl[Number(e.id) - 1]?.name ?? "";
	let t = e.on[0], n = t && xl.get(t.t);
	return n ? `${n.knobs.find((e) => e.id === t.k)?.label ?? ""}${e.on.length > 1 ? ` +${e.on.length - 1}` : ""}` : "Libre";
}
function zl(e, t = (e) => e) {
	let [n, r, i] = e.split(".");
	return {
		cc: `CC ${i} · ${r}`,
		note: `Note ${i} · ${r}`,
		bend: `Bend · ${r}`,
		press: `${t("Pression")} · ${r}`
	}[n] ?? "";
}
// src/addons/audio/modular/core.ts
var Bl = /^[a-z0-9_-]{1,24}$/i;
function Vl(e) {
	let t = e && typeof e == "object" ? e : {}, n = /* @__PURE__ */ new Set(), r = [], i = 0;
	for (let e of Array.isArray(t.modules) ? t.modules : []) {
		let t = e && typeof e == "object" ? e : {}, a = String(t.id ?? ""), o = xl.get(String(t.type));
		if (!o || !Bl.test(a) || n.has(a) || r.length >= 256 || o.image && ++i > 40) continue;
		n.add(a);
		let s = t.p && typeof t.p == "object" ? t.p : {}, c = o.knobs.map((e) => {
			let t = s[e.id];
			return typeof t == "number" && Number.isFinite(t) ? Math.min(e.max, Math.max(e.min, t)) : e.def;
		});
		r.push({
			id: a,
			def: o,
			p: [...c],
			base: c,
			by: []
		});
	}
	let a = new Map(r.map((e) => [e.id, e])), o = /* @__PURE__ */ new Map();
	for (let e of ds(t.cables)) {
		let t = a.get(U(e.from))?.def.outs.find((t) => t.id === Hl(e.from)), n = a.get(U(e.to))?.def.ins.find((t) => t.id === Hl(e.to));
		t && n && t.kind === "image" == (n.kind === "image") && o.set(e.to, e);
	}
	let s = Ml(t.macros);
	Fl(s, r);
	let c = t.ports && typeof t.ports == "object" ? t.ports : {}, l = (e, t) => typeof e == "string" && e ? e.slice(0, 200) : t;
	return {
		ports: {
			sync: c.sync === !0,
			in: l(c.in, "all"),
			out: l(c.out, "all"),
			mic: l(c.mic, "")
		},
		modules: r,
		macros: s,
		cables: [...o.values()],
		playing: t.playing !== !1,
		selected: String(t.selected ?? ""),
		take: String(t.take ?? "")
	};
}
var Hl = (e) => e.slice(U(e).length + 1), Ul = (e, t) => e ? e.def.outs.findIndex((e) => e.id === Hl(t)) : -1, Wl = (e, t) => e ? e.def.ins.findIndex((e) => e.id === Hl(t)) : -1;
function Gl(e) {
	let t = new Map(e.modules.map((e) => [e.id, e])), n = /* @__PURE__ */ new Map();
	for (let t of e.cables) n.set(U(t.to), [...n.get(U(t.to)) ?? [], U(t.from)]);
	let r = /* @__PURE__ */ new Set(), i = [], a = (e) => {
		if (!r.has(e)) {
			r.add(e);
			for (let t of n.get(e) ?? []) a(t);
			i.push(t.get(e));
		}
	};
	for (let t of e.modules) a(t.id);
	let o = e.cables.filter((e) => !Kl(t, e)).map((e) => {
		let n = t.get(U(e.from)), r = t.get(U(e.to));
		return [
			n.id,
			Ul(n, e.from),
			r.id,
			Wl(r, e.to) - r.def.ins.filter((e) => e.kind === "image").length
		];
	});
	return {
		k: "graph",
		take: e.take,
		mods: i.map((e) => ({
			id: e.id,
			t: e.def.image && e.def.type !== "luma" ? "img" : e.def.type,
			p: e.def.image ? [] : e.p,
			v: o.filter((t) => t[0] === e.id).reduce((e, t) => Math.min(e, t[1]), 9) % 9
		})),
		cab: o
	};
}
var Kl = (e, t) => e.get(U(t.to))?.def.ins.find((e) => e.id === Hl(t.to))?.kind === "image";
function ql(e, t, n, r, i) {
	let a = /* @__PURE__ */ new Map(), o = 0, s = 0;
	for (let n of e) {
		let e = t.get(n) ?? 1;
		o > 0 && o + e > r + .5 && (o = 0, s += i), a.set(n, {
			x: o + e / 2,
			y: s
		}), o += e;
	}
	let c = 0;
	for (let [e, t] of n) {
		let n = a.get(e), r = a.get(t);
		n && r && (c += Math.hypot(n.x - r.x, n.y - r.y));
	}
	return c;
}
function Jl(e, t, n, r, i, a = "") {
	let o = e.filter((e) => e !== a), s = e.includes(a) ? [a] : [], c = n.filter(([e, t]) => e !== t), l = (e) => ql([...e, ...s], t, c, r, i), u = l(o), d = new Set(c.flat()), f = o.length > 60, p = /* @__PURE__ */ new Map();
	if (f) for (let [e, t] of [...c, ...c.map(([e, t]) => [t, e])]) p.set(e, (p.get(e) ?? /* @__PURE__ */ new Set()).add(t));
	let m = f ? 2500 : 24e3;
	for (let e = 0; e < 8 && m > 0; e++) {
		let e = u;
		for (let e of [...o]) {
			if (!d.has(e)) continue;
			let t = o.filter((t) => t !== e), n = -1, r = f ? new Set(t.flatMap((t, n) => p.get(e)?.has(t) ? [n, n + 1] : [])) : null;
			for (let i = 0; i <= t.length && m > 0; i++) {
				if (r && !r.has(i)) continue;
				m--;
				let a = l([
					...t.slice(0, i),
					e,
					...t.slice(i)
				]);
				a < u - 1 && (u = a, n = i);
			}
			n >= 0 && (o = [
				...t.slice(0, n),
				e,
				...t.slice(n)
			]);
		}
		if (u > e - 1) break;
	}
	return [...o, ...s];
}
function Yl(e) {
	return Gl(e).mods.map((e) => e.id);
}
function Xl(e = globalThis.navigator, t = !!globalThis.matchMedia?.("(pointer: coarse)").matches) {
	return t ? /iPhone|iPad|Macintosh/.test(e?.userAgent ?? "") ? { latencyHint: .12 } : {
		latencyHint: .12,
		sampleRate: 32e3
	} : { latencyHint: .09 };
}
// src/addons/audio/modular/modular.ts
var Zl = 64, $ = class extends o {
	constructor(...e) {
		super(...e), this.rack = "", this.output = "master", this.gain = .8, this.quantize = !1, this.steady = !1, this.background = "", this.backgroundPlay = "", this.backgroundNext = "", this.cast = "", this.remote = "", this.midi = "", this.input = "", this.outDataProvider = "", this.port = null, this.offClock = null, this.feed = null, this.sounding = /* @__PURE__ */ new Map(), this.ticking = /* @__PURE__ */ new Set(), this.starts = 0, this.patch = Vl(null), this.node = null, this.out = null, this.route = null, this.stop = null, this.unsubscribe = null, this.wired = "", this.params = "", this.error = null, this.sent = 0, this.heard = 0, this.behind = null, this.watch = null, this.restarts = 0, this.lastState = "", this.bank = /* @__PURE__ */ new Map(), this.asking = null, this.tensions = /* @__PURE__ */ new Map(), this.held = /* @__PURE__ */ new Map(), this.faces = /* @__PURE__ */ new Map(), this.onMacro = /* @__PURE__ */ new Set(), this.picking = null, this.focused = "", this.moved = /* @__PURE__ */ new Map(), this.hurry = !1, this.casting = {
			last: 0,
			full: 0,
			n: 0,
			key: "",
			timer: null
		}, this.glide = null, this.traces = /* @__PURE__ */ new Map(), this.onTraces = /* @__PURE__ */ new Set(), this.onTick = (e) => {
			e.running && this.link({
				run: !0,
				seen: !0,
				...this.place(e.ticks, e.perf, e.bpm)
			});
		}, this.onMidi = (e) => {
			let t = e.kind === "noteOn" ? [
				1,
				e.ch,
				e.note,
				e.vel
			] : e.kind === "noteOff" ? [
				0,
				e.ch,
				e.note,
				0
			] : e.kind === "cc" ? [
				e.cc === 120 || e.cc === 123 ? 5 : 2,
				e.ch,
				e.cc,
				e.value
			] : e.kind === "bend" ? [
				3,
				e.ch,
				0,
				e.value
			] : e.kind === "pressure" ? [
				4,
				e.ch,
				0,
				e.value
			] : null;
			t && this.node?.port.postMessage({
				k: "midi",
				e: t
			});
		};
	}
	static {
		this.styles = s`
    :host { display: none; }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.steady && T.prefer(Xl()), this.bind(), this.startCast(), this.stayAwake(), this.unsubscribe = T.get().onChange(() => this.ensure()), this.ensure();
	}
	disconnectedCallback() {
		this.stop?.(), this.stop = null, this.unsubscribe?.(), this.unsubscribe = null, this.behind?.dispose(), this.behind = null, this.drop(), this.hold(null), this.casting.timer && clearInterval(this.casting.timer), this.casting.timer = null, this.out?.disconnect(), this.out = this.route = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("rack") && e.get("rack") !== void 0 || e.has("remote") && e.get("remote") !== void 0) && (this.remote && this.drop(), this.bind(), this.ensure()), e.has("cast") && this.startCast(), e.has("output") && this.connectOutput(), (e.has("midi") || e.has("input")) && this.reach(), e.has("gain") && this.out && this.out.gain.setTargetAtTime(this.level(), this.out.context.currentTime, .02);
	}
	getAudioOutput() {
		return this.out;
	}
	trace(e) {
		return this.traces.get(e) ?? null;
	}
	turn(e, t, n) {
		this.node?.port.postMessage({
			k: "param",
			id: e,
			i: t,
			v: n
		}), this.params = "";
		let r = this.patch.modules.find((t) => t.id === e);
		r?.def.family === "smp" && t < 2 && (r.p[t] = n, this.fetchBank(350)), r?.def.image && this.held.set(e, (this.held.get(e) ?? r.p).map((e, r) => r === t ? n : e));
	}
	moveMacro(e, t) {
		let n = this.patch.macros.find((t) => t.id === e);
		if (n) {
			n.v = Math.round(Math.min(1, Math.max(0, t)) * 1e3) / 1e3, this.moved.set(e, n.v), this.applyMacro(n);
			for (let e of this.onMacro) e(n);
		}
	}
	applyMacro(e) {
		for (let t of this.patch.modules) t.by.forEach((n, r) => {
			if (n?.x !== e) return;
			let i = Il(e, n.t, t.def.knobs[r], t.base[r]);
			i !== t.p[r] && (t.p[r] = i, t.def.image || this.node?.port.postMessage({
				k: "param",
				id: t.id,
				i: r,
				v: i
			}), this.params = "");
		});
	}
	mark(e, t) {
		this.focused = e, this.picking = t;
		for (let e of this.onMacro) e(null);
	}
	getRack() {
		return this.patch;
	}
	knobs(e) {
		return this.held.get(e) ?? null;
	}
	tension(e) {
		let t = this.glide;
		if (t) {
			let n = t.to.get(e), r = t.from.get(e);
			if (!n || !r) return n ?? [];
			let i = Math.min(1, (performance.now() - t.at) / t.gap);
			return n.map((e, t) => (r[t] ?? e) + (e - (r[t] ?? e)) * i);
		}
		return this.tensions.get(e) ?? [];
	}
	sense(e, t) {
		this.node?.port.postMessage({
			k: "sense",
			id: e,
			v: t
		});
	}
	getState() {
		let e = T.get();
		return {
			status: e.supported ? this.error ? "error" : this.node ? "ready" : "idle" : "unsupported",
			error: e.supported ? this.error : "WebAudio indisponible dans ce navigateur",
			modules: this.patch.modules.length,
			cables: this.patch.cables.length,
			playing: this.patch.playing,
			samples: [...this.bank.values()].filter((e) => e !== null).map(({ title: e, by: t, url: n }) => ({
				title: e,
				by: t,
				url: n
			})),
			loading: [...this.bank.values()].filter((e) => e === null).length
		};
	}
	stayAwake() {
		let e = this.background.trim();
		if (!e || this.behind || this.remote.trim()) return;
		let t = (e) => e ? () => void F(this.rack.trim(), { type: e }) : void 0;
		this.behind = new Gt(e, {
			toggle: t(this.backgroundPlay),
			next: t(this.backgroundNext)
		}), this.behind.play(this.patch.playing);
	}
	level() {
		return Number.isFinite(this.gain) ? Math.min(2, Math.max(0, this.gain)) : .8;
	}
	bind() {
		this.stop?.(), this.stop = null, this.glide = null, this.remote.trim() ? this.stop = O(this.remote.trim(), (e) => this.receive(e)) : this.rack.trim() && (this.stop = O(this.rack.trim(), (e) => {
			this.patch = Vl(e), this.hurry = e?.now === !0, this.held.clear();
			for (let [e, t] of this.moved) {
				let n = this.patch.macros.find((t) => t.id === e);
				!n || n.v === t ? this.moved.delete(e) : (n.v = t, this.applyMacro(n));
			}
			this.push();
		}));
	}
	startCast() {
		this.casting.timer && clearInterval(this.casting.timer), this.casting.timer = this.cast.trim() && this.isConnected ? setInterval(() => this.emit(), 500) : null;
	}
	emit() {
		let e = this.cast.trim(), t = performance.now(), n = this.casting;
		if (!e || t - n.last < 48) return;
		n.last = t;
		let { modules: r, cables: i } = this.patch, a = new Set(r.filter((e) => e.def.image).map((e) => e.id)), o = i.filter((e) => a.has(U(e.to))), s = new Set(o.map((e) => U(e.from))), c = {
			modules: r.filter((e) => a.has(e.id) || s.has(e.id)).map((e) => ({
				id: e.id,
				type: e.def.type
			})),
			cables: o
		}, l = JSON.stringify(c);
		l !== n.key && (n.key = l, n.n++, n.full = t);
		let u = t - n.full < 600;
		t - n.full > 2500 && (n.full = t);
		let d = {}, f = {};
		for (let e of r) {
			if (!e.def.image) continue;
			let t = this.tensions.get(e.id);
			t && (d[e.id] = Array.from(t, (e) => Math.round(e * 1e3) / 1e3)), f[e.id] = this.held.get(e.id) ?? e.p;
		}
		y(e, {
			n: n.n,
			cv: d,
			k: f,
			...u ? { rack: c } : {}
		});
	}
	receive(e) {
		let t = (e && typeof e == "object" ? Object.values(e) : []).find((e) => e && typeof e == "object" && e.cv && e.k);
		if (!t) return;
		t.rack && t.n !== this.glide?.n && (this.patch = Vl(t.rack), this.held.clear(), this.glide = {
			from: /* @__PURE__ */ new Map(),
			to: /* @__PURE__ */ new Map(),
			at: 0,
			gap: 50,
			n: t.n
		}, this.publish());
		let n = this.glide;
		if (!n || n.n !== t.n) return;
		let r = (e) => new Map(Object.entries(e).filter(([, e]) => Array.isArray(e) && e.every(Number.isFinite))), i = performance.now(), a = new Map([...n.to.keys()].map((e) => [e, Array.from(this.tension(e))])), o = Math.min(250, Math.max(30, i - n.at));
		this.glide = {
			from: a,
			to: r(t.cv),
			at: i,
			gap: n.at ? n.gap + (o - n.gap) * .2 : 50,
			n: t.n
		};
		for (let e of this.patch.modules) {
			let n = t.k[e.id];
			e.def.image && Array.isArray(n) && e.def.knobs.forEach((t, r) => Number.isFinite(n[r]) && (e.p[r] = Math.min(t.max, Math.max(t.min, n[r]))));
		}
	}
	reach() {
		let e = this.midi && this.isConnected ? E(this, this.midi) : null;
		this.hold(e instanceof G ? e : null);
		let t = this.input && this.node && this.patch.modules.some((e) => e.def.type === "ain") ? E(this, this.input) : null, n = t && "getAudioOutput" in t ? t.getAudioOutput() : null;
		n !== this.feed && (this.unfeed(), n && n.context === this.node?.context && (n.connect(this.node), this.feed = n));
	}
	unfeed() {
		try {
			this.feed && this.node && this.feed.disconnect(this.node);
		} catch {}
		this.feed = null;
	}
	hold(e) {
		e !== this.port && (this.release(), this.port?.onInput.delete(this.onMidi), this.port?.onTick.delete(this.onTick), this.offClock?.(), this.offClock = null, this.port = e, e && (e.onInput.add(this.onMidi), e.onTick.add(this.onTick), this.offClock = e.onClock(({ type: e, perf: t, ticks: n, bpm: r }) => {
			e !== "beat" && (e !== "stop" && this.starts++, this.link({
				run: e !== "stop",
				seen: !0,
				starts: this.starts,
				...e === "stop" ? {} : {
					fresh: !0,
					...this.place(n, t, r)
				}
			}));
		})));
	}
	link(e) {
		this.node?.port.postMessage({
			k: "link",
			v: e
		});
	}
	place(e, t, n) {
		return {
			beat: (e - 1) / 24,
			at: T.get().ctxTimeAtPerf(t) ?? 0,
			...n >= 20 && n <= 400 ? { bpm: n } : {}
		};
	}
	emitMidi(e, t, n) {
		let r = this.port;
		if (!r || !this.patch.playing) return;
		let i = T.get();
		for (let [a, o, s, c, l, u, d] of e) {
			let e = i.perfAtCtxTime(t + (s + (a >= 7 ? c : 0)) / n) ?? void 0;
			if (a < 2) {
				let t = this.sounding.get(o) ?? /* @__PURE__ */ new Set();
				this.sounding.set(o, t), a ? t.add(`${c}.${l}`) : t.delete(`${c}.${l}`), r.send(a ? W.noteOn(c, l, u) : W.noteOff(c, l), e);
			} else if (a === 2) r.send(W.cc(c, l, u / 127), e);
			else if (a === 3) {
				let t = Math.min(16383, u);
				for (let [n, i] of [
					[99, d],
					[98, l],
					[6, t >> 7],
					[38, t & 127]
				]) r.send(W.cc(c, n, i / 127), e);
			} else a === 4 ? r.send(W.bend(c, l), e) : a === 5 ? r.send(W.pressure(c, l), e) : a === 6 ? r.send(W.program(c, l), e) : (a === 9 ? this.ticking.delete(o) : this.ticking.add(o), r.send(a === 7 ? W.start() : a === 8 ? W.clock() : W.stop(), e));
		}
	}
	release(e) {
		let t = T.get(), n = Math.max(performance.now(), t.perfAtCtxTime(t.context?.currentTime ?? 0) ?? 0) + 40;
		for (let [t, r] of this.sounding) if (!e?.has(t)) {
			for (let e of r) {
				let [t, r] = e.split(".").map(Number);
				this.port?.send(W.noteOff(t, r), n);
			}
			this.sounding.delete(t);
		}
		for (let t of this.ticking) e?.has(t) || (this.port?.send(W.stop(), n), this.ticking.delete(t));
	}
	ensure() {
		if (this.remote.trim()) return this.publish();
		let e = T.get(), t = e.context;
		if (this.node || !this.isConnected || !t || !e.master) return this.publish();
		let n = e.workletState;
		if (n === "idle" || n === "loading") return e.loadWorklets().then(() => this.ensure()), this.publish();
		try {
			if (n === "failed") throw Error(e.workletError ?? "AudioWorklet indisponible");
			this.node = new AudioWorkletNode(t, "cs-modular", {
				numberOfInputs: 1,
				numberOfOutputs: 1,
				outputChannelCount: [2],
				processorOptions: { graph: {
					...Gl(this.patch),
					n: ++this.sent
				} }
			}), this.error = null;
		} catch (e) {
			return this.error = e instanceof Error ? e.message : String(e), this.publish();
		}
		this.node.onprocessorerror = () => {
			if (this.drop(), this.restarts++ < 5) return this.ensure();
			this.error = "le processeur audio s'est arrêté", this.publish();
		}, this.node.port.onmessage = (e) => {
			if (e.data.ev) return this.emitMidi(e.data.ev, e.data.t ?? 0, e.data.sr ?? 48e3);
			let t = e.data.cv;
			if (t) this.tensions = new Map(e.data.ids.map((e, n) => [e, t.subarray(n * 4, n * 4 + 4)])), this.emit();
			else {
				this.heard = e.data.n ?? this.sent, this.heard === this.sent && (this.restarts = 0), this.traces = new Map(e.data.ids.map((t, n) => [t, e.data.data.subarray(n * Zl, (n + 1) * Zl)])), this.reach();
				for (let e of this.onTraces) e();
			}
		}, this.out && this.out.context === t || (this.out = t.createGain(), this.out.gain.value = this.level(), this.route = new fe(this.out), this.connectOutput()), this.node.connect(this.out), this.wired = this.params = "", this.push();
	}
	drop() {
		this.watch && clearTimeout(this.watch), this.watch = null, this.node && (this.node.port.onmessage = this.node.onprocessorerror = null, this.node.port.postMessage("stop"), this.release(), this.unfeed(), this.node.disconnect(), this.node = null, this.bank.clear());
	}
	expect(e = !1) {
		this.watch && clearTimeout(this.watch);
		let t = this.node?.context, n = t?.currentTime ?? 0;
		this.watch = setTimeout(() => {
			if (this.watch = null, this.node && this.heard !== this.sent) {
				if (!(t?.state === "running" && t.currentTime > n + (e ? .1 : .5)) || !this.patch.playing) return this.patch.playing ? this.expect() : void 0;
				if (!e) return this.expect(!0);
				this.restarts >= 5 || (this.restarts++, this.drop(), this.ensure());
			}
		}, e ? 600 : 2e3);
	}
	connectOutput() {
		let e = T.get().master;
		if (!this.route || !e) return;
		let t = (this.output || "master").trim(), n = t === "master" || t === "none" ? null : E(this, t);
		this.route.to(t === "none" ? null : (Te(n) ? n.getAudioInput() : null) ?? e);
	}
	fetchBank(e = 0) {
		this.asking && clearTimeout(this.asking), this.asking = setTimeout(() => {
			this.asking = null;
			let e = this.node, t = new Map(this.patch.modules.filter((e) => e.def.family === "smp").map((e) => [Bc(e.p[0], e.p[1]), e.p]));
			if (e) {
				for (let n of this.bank.keys()) t.has(n) || (this.bank.delete(n), e.port.postMessage({
					k: "bank",
					key: n
				}));
				for (let [n, r] of t) this.bank.has(n) || (this.bank.set(n, null), Yc(r[0], r[1], e.context).then((t) => {
					this.node === e && this.bank.has(n) && (this.bank.set(n, t), e.port.postMessage({
						k: "bank",
						key: n,
						data: t.data,
						cuts: t.cuts
					}), this.publish());
				}, () => {
					this.node === e && this.bank.delete(n), this.publish();
				}));
				this.publish();
			}
		}, e);
	}
	push() {
		this.behind?.play(this.patch.playing);
		let e = this.node?.port;
		if (e) {
			let t = Gl(this.patch), n = JSON.stringify([
				t.mods.map((e) => [
					e.id,
					e.t,
					e.v
				]),
				t.cab,
				t.take
			]), r = JSON.stringify(t.mods.map((e) => e.p));
			(n !== this.wired || r !== this.params) && (e.postMessage({
				...t,
				bar: this.quantize && !this.hurry,
				n: ++this.sent
			}), this.expect()), this.fetchBank(), e.postMessage({
				k: "play",
				v: this.patch.playing
			}), this.release(this.patch.playing ? new Set(this.patch.modules.filter((e) => e.def.family === "io").map((e) => e.id)) : /* @__PURE__ */ new Set()), this.reach(), this.link({ on: this.patch.ports.sync }), this.wired = n, this.params = r;
		}
		this.publish();
	}
	publish() {
		let e = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim(), t = this.getState(), n = JSON.stringify(t);
		e && n !== this.lastState && (this.lastState = n, queueMicrotask(() => y(e, t)));
	}
	render() {
		return c``;
	}
};
D([f({ type: String })], $.prototype, "rack", void 0), D([f({ type: String })], $.prototype, "output", void 0), D([f({ type: Number })], $.prototype, "gain", void 0), D([f({ type: Boolean })], $.prototype, "quantize", void 0), D([f({ type: Boolean })], $.prototype, "steady", void 0), D([f({ type: String })], $.prototype, "background", void 0), D([f({
	type: String,
	attribute: "background-play"
})], $.prototype, "backgroundPlay", void 0), D([f({
	type: String,
	attribute: "background-next"
})], $.prototype, "backgroundNext", void 0), D([f({ type: String })], $.prototype, "cast", void 0), D([f({ type: String })], $.prototype, "remote", void 0), D([f({ type: String })], $.prototype, "midi", void 0), D([f({ type: String })], $.prototype, "input", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), $ = D([d("sonic-modular")], $);
// src/addons/audio/modular/image-lib.ts
var Ql = {
	L: "float L(vec3 c){return dot(c,vec3(.299,.587,.114));}",
	R: "mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}",
	D: "float D(float a){return a*TAU/360.;}",
	h1: "float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}",
	h2: "vec2 h2(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}",
	vn: "float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);\nreturn mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}",
	fb: "float fb(vec3 p){return vn(p)*.55+vn(p*2.03+7.)*.3+vn(p*4.1+13.)*.15;}",
	hue: "vec3 hue(vec3 c,float a){const vec3 k=vec3(.57735);float s=sin(a),o=cos(a);return c*o+cross(k,c)*s+k*dot(k,c)*(1.-o);}",
	f_cell: "vec3 f_cell(vec2 p,int i,float q){vec2 x=p*P0+q*2.+20.,g=floor(x),f=fract(x);float a=9.,b=9.;vec2 w=vec2(0.);\nfor(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec2 o=vec2(z,y),h=h2(g+o);vec2 r=o+.5+.42*sin(T1+TAU*h)-f;float d=length(r);if(d<a){b=a;a=d;w=h;}else if(d<b)b=d;}\nfloat e=smoothstep(.02,.1,b-a);vec3 s=mix(vec3(w.x),h2(w*91.).xyx*vec3(1.,.8,.6)+vec3(0.,0.,w.y*.4),P3);return mix(vec3(1.-a),s*e,P2);}",
	f_tord: "vec2 f_tord(vec2 p,vec3 b,int i,float q){float a=D(P1),l=L(b);vec2 d=mix(vec2(cos(a),sin(a))*(l-.5),vec2(cos(l*TAU+a),sin(l*TAU+a))*.5,P2);return p+d*(P0+q);}",
	f_pal: "vec3 f_pal(vec3 a,int i,float q){float l=L(a);vec3 c=.5+.5*cos(TAU*(l*P1+P0+q+T2+vec3(0.,.33,.67)*P3));return c*mix(.25,1.,smoothstep(0.,.55,l));}",
	tri: "float tri(float x){return abs(fract(x)-.5)*2.-.5;}",
	teint: "vec3 teint(float v,float c){return mix(vec3(v),clamp(v*(.55+.6*cos(TAU*(v*.7+c+vec3(0.,.33,.67)))),0.,1.)*1.25,step(.005,c));}",
	f_frac: "vec3 f_frac(vec2 p,int i,float q){float a=P0*TAU+T2*.3+q;vec2 z=p*2.7/max(P1,.1),c=.7885*vec2(cos(a),sin(a));float n=0.,t=9.;for(int k=0;k<48;k++){z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+c;float d=dot(z,z);t=min(t,d);if(d>64.)break;n++;}float s=n<48.?(n+1.-log2(log2(dot(z,z))*.5))/48.:0.;return n<48.?teint(sqrt(clamp(s*1.6,0.,1.)),P3):teint(clamp(sqrt(t)*.8,0.,1.),P3);}",
	f_nebu: "vec3 f_nebu(vec2 p,int i,float q){vec2 z=p*2.2/max(P0,.1)+vec2(sin(T2*.2),cos(T2*.17))*.5+.3;float s=0.,l=0.;vec3 o=vec3(0.);for(int k=0;k<13;k++){z=abs(z)/max(dot(z,z),.01)-vec2(P1+q*.3,P1*.72);float m=length(z),e=exp(-3.*abs(m-l));s+=e;o+=e*(.5+.5*cos(float(k)*.7+vec3(0.,2.,4.)*P3));l=m;}return clamp(pow(o/max(s,2.)*(.35+s*.16),vec3(1.7))*1.6,0.,1.);}",
	f_truch: "vec3 f_truch(vec2 p,int i,float q){vec2 x=p*P0+50.,g=floor(x),f=fract(x)-.5;float h=h1(vec3(g,3.));if(fract(h+T3*.2)>.5)f.x=-f.x;float d=min(abs(length(f-.5)-.5),abs(length(f+.5)-.5)),e=min(abs(f.x+f.y),min(abs(f.x+f.y-1.),abs(f.x+f.y+1.)))*.707;d=mix(d,e,P2);float w=max(P1+q*.2,.01)*.5;return vec3(1.-smoothstep(w-.03,w+.03,d));}",
	hx: "vec4 hx(vec2 x){vec2 s=vec2(1.,1.732),a=mod(x,s)-s*.5,b=mod(x-s*.5,s)-s*.5,g=dot(a,a)<dot(b,b)?a:b;return vec4(g,x-g);}",
	f_hexa: "vec3 f_hexa(vec2 p,int i,float q){vec4 h=hx(p*P0+60.);vec2 g=abs(h.xy);float d=max(g.x,dot(g,vec2(.5,.866))),r=h1(vec3(floor(h.zw*2.+.5),1.)),v=.5+.5*sin(r*TAU+T1*2.+q*6.);return teint(v,P3*fract(r*7.)+P3*.01)*(1.-smoothstep(.47-P2*.4,.5-P2*.4,d));}",
	f_spir: "vec3 f_spir(vec2 p,int i,float q){float r=length(p)+1e-4,v=sin(TAU*(atan(p.y,p.x)/TAU*floor(P0+.5)+log(r)*P1-T2+q));return vec3(.5+.5*mix(v,clamp(v*12.,-1.,1.),P3));}",
	f_gout: "vec3 f_gout(vec2 p,int i,float q){float s=0.;for(int k=0;k<10;k++){if(float(k)>=P0)break;float a=float(k)*2.4,t=T2;vec2 c=vec2(sin(t*(.6+.13*float(k))+a)*.62,cos(t*(.8-.05*float(k))+a*1.7)*.36);s+=(P1*P1+q*.02)/max(dot(p-c,p-c),1e-4);}return mix(vec3(smoothstep(.9,1.1,s))*(.45+.55*clamp(s*.3,0.,1.)),vec3(.5+.5*cos(log(s+.01)*8.)),P3);}",
	f_plas: "vec3 f_plas(vec2 p,int i,float q){vec2 x=p*P0*3.;float t=T1,v=sin(x.x+t)+sin(x.y*.8-t*.7)+sin((x.x+x.y)*.6+t*.9)+sin(length(x+3.*vec2(sin(t*.4),cos(t*.3)))*1.3);return .5+.5*cos(v*P2+q*6.+vec3(0.,2.1,4.2)*P3);}",
	f_onde: "vec3 f_onde(vec2 p,int i,float q){float n=floor(P1+.5),s=0.;for(int k=0;k<9;k++){if(float(k)>=n)break;float a=float(k)/n*TAU;s+=sin(length(p-vec2(cos(a),sin(a))*P2)*P0*6.-T3*4.+q*6.);}return vec3(.5+.5*s/n);}",
	sd: "float sd(vec3 x,int k,float u){\nif(k==0){vec2 z=vec2(length(x.xz)-1.,x.y)*R(atan(x.z,x.x)*floor(u*4.+.5)*.5);return (max(abs(z.x),abs(z.y))-.3)*.65;}\nif(k==1){vec3 c=floor(x*.5);x=mod(x,2.)-1.;x.xy*=R(tm*.3+c.z*u*2.);return length(max(abs(x)-.34,0.))-.08;}\nif(k==2){float s=2.+u*2.;return max((abs(dot(sin(x*s),cos(x.zxy*s)))-.25)/s*.6,.3-length(x.xy));}\nx=mod(x+1.,2.)-1.;float d=max(abs(x.x),max(abs(x.y),abs(x.z)))-1.,s=1.;for(int m=0;m<3;m++){vec3 a=mod(x*s,2.)-1.;s*=3.;vec3 r=abs(1.-3.*abs(a));d=max(d,(min(max(r.x,r.y),min(max(r.y,r.z),max(r.z,r.x)))-.7-u*.6)/s);}return d;}",
	march: "vec3 march(vec2 p,int i,float q,int k){float t=T1,u=P2+q*.3;vec3 o=k==0?vec3(0.,0.,-3.2):vec3(0.,0.,t*1.5),d=normalize(vec3(p,P0));if(k==0){mat2 a=R(t),b=R(t*.6+.7);o.yz*=b;d.yz*=b;o.xz*=a;d.xz*=a;}else{d.xy*=R(t*.25);d.xz*=R(sin(t*.3)*.4);}\nfloat z=0.,e=1.;int n=0;for(;n<56;n++){e=sd(o+d*z,k,u);if(e<.002*(1.+z)||z>14.)break;z+=e;}if(z>14.||n>55&&k==0)return vec3(0.);vec3 x=o+d*z;vec2 h=vec2(.004,-.004);vec3 m=normalize(h.xyy*sd(x+h.xyy,k,u)+h.yyx*sd(x+h.yyx,k,u)+h.yxy*sd(x+h.yxy,k,u)+h.xxx*sd(x+h.xxx,k,u)+1e-6);\nfloat l=.25+.75*max(dot(m,normalize(vec3(.5,.8,-.6)-d*.5)),0.);l*=(1.-float(n)/75.)*exp(-z*(k==0?.02:.16));vec3 c=mix(vec3(1.),.6+.4*cos(TAU*(m*.35+z*.07+vec3(0.,.33,.67))),P3);return clamp(c*l*1.35+pow(max(dot(m,-d),0.),24.)*.25*l,0.,1.);}",
	f_tor: "vec3 f_tor(vec2 p,int i,float q){return march(p,i,q,0);}",
	f_cube: "vec3 f_cube(vec2 p,int i,float q){return march(p,i,q,1);}",
	f_gyr: "vec3 f_gyr(vec2 p,int i,float q){return march(p,i,q,2);}",
	f_templ: "vec3 f_templ(vec2 p,int i,float q){return march(p,i,q,3);}",
	f_mont: "vec3 f_mont(vec2 p,int i,float q){float t=T1;vec3 c=mix(vec3(.95),vec3(1.,.72,.5),P3)*(.75+.5*p.y);for(int k=0;k<7;k++){float z=float(k)/6.,h=.28-z*.62+(vn(vec3(p.x*P0*(1.+z*2.)+t*(1.+z*4.)+float(k)*17.,1.,1.))+.35*vn(vec3(p.x*P0*4.*(1.+z)+t*(4.+z*16.),5.,float(k))))*P2*(.5+z*.6)+q*.1;c=mix(c,mix(vec3(.8,.75,.8),vec3(.03,.04,.09),z),smoothstep(-.003,.003,h-p.y-.12));}return c;}",
	f_etoi: "vec3 f_etoi(vec2 p,int i,float q){vec3 c=N;for(int k=0;k<7;k++){float z=fract(float(k)/7.+T1*.2+q*.2);vec2 x=p*mix(P0*3.,.4,z)+float(k)*31.7,g=floor(x),h=h2(g+float(k));float d=length(fract(x)-.2-.6*h);c+=(.5+.5*cos(vec3(0.,2.,4.)*P3+h.x*9.))*pow(clamp(P2*.1/max(d,.004),0.,4.),1.7)*sin(z*3.14)*smoothstep(.45,.1,d);}return clamp(c,0.,1.);}",
	f_feu: "vec3 f_feu(vec2 p,int i,float q){float y=p.y+.5,t=T1,n=fb(vec3(p.x*P0*2.+vn(vec3(p*4.,t))*.4,y*P0*1.3-t*1.4,t*.4)),v=clamp((n*1.9-.25-y*P2+q)*1.3,0.,1.);return clamp(hue(vec3(v*1.7,v*v*1.35,v*v*v*v),D(P3)),0.,1.);}",
	f_glyp: "vec3 f_glyp(vec2 p,int i,float q){vec2 x=p*vec2(P0,P0*.75)+40.,g=floor(x),f=floor(fract(x)*vec2(7.,8.));float r=h1(vec3(g,2.)),on=step(.48,h1(vec3(min(f.x,6.-f.x)+f.y*7.,r*50.+floor(T2*2.+r*9.),7.)))*step(.5,f.x)*step(f.x,5.5)*step(.5,f.y);float l=fract(h1(vec3(g.x,9.,1.))+T1*.3+x.y/(P0*.9)+q);l=mix(1.,l*l*1.2,step(.01,abs(P1)));return on*l*mix(vec3(1.),mix(vec3(.15,1.,.4),vec3(.9,1.,.95),step(1.1,l)),P3);}",
	f_ecla: "vec3 f_ecla(vec2 p,int i,float q){vec3 c=N;for(int k=0;k<6;k++){if(float(k)>=P0)break;float s=float(k)*7.3,t=T2*2.;vec2 x=p*R(s);float d=abs(x.y+(fb(vec3(x.x*2.5+s,t,s))-.5)*P1+(vn(vec3(x.x*16.,t*3.,s))-.5)*.05*P1);c+=mix(vec3(1.),.6+.5*cos(s+vec3(3.4,2.1,0.)),P3)*.007/(d+.003)*(.4+.6*vn(vec3(t*4.,s,1.)))*(1.+q);}return clamp(c*.75,0.,1.);}",
	f_pts: "vec3 f_pts(vec2 p,int i,float q){vec2 x=p*P0,g=floor(x),f=fract(x)-.5;float w=.5+.5*sin(length(g/P0)*P2*8.-T1*3.+q*6.);float r=mix(.42,.42*w,step(.01,P2)),d=mix(length(f),max(abs(f.x),abs(f.y)),P3);return vec3(1.-smoothstep(r-.05,r+.02,d));}",
	f_fleu: "vec3 f_fleu(vec2 p,int i,float q){float n=floor(P0+.5),r=length(p)*2.4,c=0.;for(int k=0;k<4;k++){float s=1.-float(k)*.22,a=atan(p.y,p.x)+T2*(mod(float(k),2.)*2.-1.)+float(k)*.4,e=s*(P1+q*.3+(1.-P1)*abs(cos(a*n*.5)));c=mix(c,(.35+.65*r/e)*(.5+.16*float(k)),1.-smoothstep(e-.015,e+.015,r));}return teint(c,P3);}",
	f_joy: "vec3 f_joy(vec2 p,int i,float q){float n=floor(P0+.5),v=0.;for(int k=0;k<26;k++){if(float(k)>=n)break;float y=-.42+.72*float(k)/n,e=exp(-p.x*p.x*7.),h=pow(vn(vec3(p.x*9.+float(k)*3.1,float(k)*1.7,T2)),2.)*e*P1*(1.+q)+.006*vn(vec3(p.x*40.,float(k),tm));if(p.y<y+h+.004){v=smoothstep(P3*.012+.002,P3*.006,abs(p.y-y-h))*step(abs(p.x),.6);break;}}return vec3(v);}",
	f_caus: "vec3 f_caus(vec2 p,int i,float q){vec2 x=mod(p*P0*3.,TAU)-250.,z=x;float c=1.,t=T1+23.;for(int k=0;k<5;k++){float s=t*(1.-3.5/float(k+1));z=x+vec2(cos(s-z.x)+sin(s+z.y),sin(s-z.y)+cos(s+z.x));c+=1./length(vec2(x.x/(sin(z.x+s)/.005),x.y/(cos(z.y+s)/.005)));}c=pow(abs(1.17-pow(c/5.,1.4)),8.*P2);return clamp(mix(vec3(c),c+vec3(0.,.35,.5),P3)+q,0.,1.);}",
	f_soie: "vec3 f_soie(vec2 p,int i,float q){vec3 x=vec3(p*P0,T1);vec2 a=vec2(fb(x),fb(x+5.2)),b=vec2(fb(x+vec3(4.*a*P2,1.7)),fb(x+vec3(4.*a*P2,8.3)));float v=fb(x+vec3(4.*b*P2,q*2.));vec3 c=mix(mix(vec3(.1,.16,.3),vec3(.95,.8,.55),clamp(v*v*3.,0.,1.)),mix(vec3(.6,.1,.25),vec3(.2,.8,.8),b.x),clamp(a.y*a.y*1.6,0.,1.));return clamp(mix(vec3(v*1.5-.25),c*(v*2.+.1),P3),0.,1.);}",
	f_quas: "vec3 f_quas(vec2 p,int i,float q){float n=floor(P0+.5),s=0.;for(int k=0;k<11;k++){if(float(k)>=n)break;float a=float(k)*3.14159/n;s+=cos(dot(p,vec2(cos(a),sin(a)))*P1*6.+T2*2.+q*6.);}return vec3(clamp(.5+.5*mix(s/n*1.6,sin(s*2.5),P3),0.,1.));}",
	f_liss: "vec3 f_liss(vec2 p,int i,float q){float d=9.;vec2 o=vec2(0.);for(int k=0;k<61;k++){float a=float(k)/60.*TAU;vec2 c=vec2(.6*sin(a*floor(P0+.5)+T2),.4*sin(a*floor(P1+.5)+q*3.));if(k>0){vec2 e=c-o,w=p-o;d=min(d,length(w-e*clamp(dot(w,e)/max(dot(e,e),1e-5),0.,1.)));}o=c;}return vec3(clamp(P3*.02/(d+.002),0.,1.));}",
	f_opar: "vec3 f_opar(vec2 p,int i,float q){float r=length(p);vec2 x=p*(1.+(P1+q)*exp(-r*r*9.)*sin(T2+1.57))*P0;x*=R(P3*r*4.);vec2 s=sin(x*3.14159);return vec3(smoothstep(-.06,.06,s.x*s.y));}",
	f_rayo: "vec3 f_rayo(vec2 p,int i,float q){float a=atan(p.y,p.x)/TAU+T1*.1,n=floor(P0+.5),v=.5+.5*sin(a*n*TAU),g=vn(vec3(cos(a*TAU)*n*.4+9.,sin(a*TAU)*n*.4+9.,T1));return vec3(mix(smoothstep(.45,.55,v),g*g*1.8,P2)*mix(1.,exp(-length(p)*2.2)*1.6,P3)+q*.3);}",
	f_tunl: "vec2 f_tunl(vec2 p,int i,float q){float r=length(p)+.003;return vec2(tri(atan(p.y,p.x)/TAU*floor(P0+.5)+T2*.2),tri(P1*.2/r+T3*.4+q));}",
	f_dros: "vec2 f_dros(vec2 p,int i,float q){float l=max(P0,.2),x=log(length(p)+1e-4)+atan(p.y,p.x)/TAU*l*floor(P2+.5)-T1*.5-q;float r=exp(mod(x,l)-l)*.95;return normalize(p+1e-5)*r*R(floor(x/l)*P3);}",
	f_tour: "vec2 f_tour(vec2 p,int i,float q){return p*R((P0+q*3.)*exp(-dot(p,p)*P1*6.)*mix(1.,sin(T2*2.),step(.01,abs(P2))));}",
	f_lent: "vec2 f_lent(vec2 p,int i,float q){vec2 c=vec2(sin(T2),cos(T2*1.3))*.25*step(.01,abs(P2)),x=p-c;return c+x*(1.-(P0+q)*smoothstep(P1,0.,length(x)));}",
	f_vagu: "vec2 f_vagu(vec2 p,int i,float q){float t=T2*2.;return p+vec2(sin(p.y*P0*3.+t),mix(0.,sin(p.x*P0*3.3+t*1.1),P3))*(P1+q*.2);}",
	f_driv: "vec2 f_driv(vec2 p,int i,float q){vec3 x=vec3(p*P0,T2);return p+(vec2(fb(x),fb(x+vec3(31.,17.,5.)))-.5)*(P1+q*.2)*2.;}",
	f_tran: "vec2 f_tran(vec2 p,int i,float q){float a=D(P1);vec2 d=vec2(cos(a),sin(a));float y=dot(p,vec2(-d.y,d.x)),b=floor((y+.12*sin(y*7.))*P0+.5);vec2 h=h2(vec2(b,3.));return p+d*sin(T3*(.4+h.x)+h.y*TAU)*(P2+q*.2);}",
	f_cadr: "vec2 f_cadr(vec2 p,int i,float q){vec2 x=p*P0*.5+7.3,c=x,h=x;float s=1.;for(int k=0;k<3;k++){c=floor(x*s);h=h2(c+s*13.);if(k==2||h.x>.55)break;s*=2.;}vec2 o=((c+.5)/s-7.3)/(P0*.5),w=h2(c+s*29.);return o+(p-o)*mix(1.,.4+h.y,P1)+(w-.5+.25*sin(T3*(.5+w)+w.yx*TAU))*(P2+q*.3);}",
	f_rond: "vec2 f_rond(vec2 p,int i,float q){float r=length(p)+1e-4;return p+p/r*sin(r*P0*6.-T2*5.)*(P1+q*.1)*exp(-r*P3*4.);}",
	f_miro: "vec2 f_miro(vec2 p,int i,float q){mat2 m=R(D(P0)+T2+q);p*=m;p.x=abs(p.x);if(P1>.5)p.y=abs(p.y);return (p-vec2(P3,P1>.5?P3:0.))*transpose(m);}",
	f_ruch: "vec2 f_ruch(vec2 p,int i,float q){float n=max(P0,1.);vec4 h=hx(p*n+60.);return mix((h.zw-60.)/n,h.xy*P2*R(T3+q*3.),P1);}",
	f_inve: "vec2 f_inve(vec2 p,int i,float q){return p*(P0*P0+q*.1)/max(dot(p,p),.002)*R(T1)+vec2(T2*.3,0.);}",
	f_ecl: "vec2 f_ecl(vec2 p,int i,float q){vec2 x=p*P0+20.,g=floor(x),f=fract(x),w=g,c=p;float a=9.;for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec2 o=vec2(z,y),h=h2(g+o),r=o+h-f;float d=dot(r,r);if(d<a){a=d;w=h;c=(g+o+h-20.)/P0;}}return c+(p-c)*R((w.x-.5)*P2*6.+sin(T3+w.y*9.)*P3*.5)+(w-.5)*(P1+q);}",
	f_glit: "vec2 f_glit(vec2 p,int i,float q){float t=floor(T2*6.),n=max(P0,1.),b=floor(p.y*n+h1(vec3(t,1.,1.))*n),h=h1(vec3(b,t,4.));vec2 k=floor(p*n*vec2(.35,.7));if(h1(vec3(k,t+2.))<P3*.4)p+=(h2(k+t)-.5)*.4;return p+vec2(step(h,.35)*(h1(vec3(b,t,8.))-.5)*(P1+q),0.);}",
	f_plis: "vec2 f_plis(vec2 p,int i,float q){mat2 m=R(D(P2)+T3*.3+q);p*=1.6;for(int k=0;k<8;k++){if(float(k)>=P0)break;p=abs(p)-P1*.5;p*=m*1.22;}return p*.5;}",
	f_sol: "vec2 f_sol(vec2 p,int i,float q){float y=p.y-P1,z=.25/(abs(y)+.004);return vec2(tri(p.x*z*P0*.7+.75),tri(z*P0*.6+T2*.5+q))*mix(1.,.0,smoothstep(20.,60.,z));}",
	f_glob: "vec2 f_glob(vec2 p,int i,float q){float r=dot(p,p)/(P0*P0);if(r<1.){float z=sqrt(1.-r);return vec2(tri((atan(p.x/P0,z)+T1)/3.14159*P2+.75),asin(clamp(p.y/P0,-1.,1.))/3.14159*P2)*(1.+q);}return mix(p,p/r,P3);}",
	f_vril: "vec2 f_vril(vec2 p,vec3 b,int i,float q){float l=L(b)-.5;return p*R(l*(P0+q)*TAU)*(1.+l*P1)+vec2(0.,l*P2);}",
	f_refr: "vec2 f_refr(vec2 p,float a,float b,float c,int i,float q){return p+clamp(vec2(b-a,c-a)*(P0+q)*4.,-.6,.6)+(a-.5)*P1*.2;}",
	f_ecra: "vec3 f_ecra(vec3 a,vec3 b,int i,float q){return 1.-(1.-clamp(a,0.,1.))*(1.-clamp(b*(P0+q),0.,1.));}",
	f_xor: "vec3 f_xor(vec3 a,vec3 b,int i,float q){float n=exp2(floor(P0+.5));ivec3 x=ivec3(clamp(a,0.,.999)*n),y=ivec3(clamp(b+q*.5,0.,.999)*n);return mix(a,vec3(x^y)/(n-1.),P1);}",
	f_repl: "vec3 f_repl(vec3 a,vec3 b,int i,float q){return abs(fract((a+b*P1)*P0*.5+T2*.2+q)*2.-1.);}",
	f_tein: "vec3 f_tein(vec3 a,vec3 b,int i,float q){return mix(a,clamp(b/max(L(b),.12)*L(a),0.,1.),clamp(P0+q,0.,1.));}",
	f_vole: "vec3 f_vole(vec2 p,vec3 a,vec3 b,int i,float q){float x=dot(p,vec2(cos(D(P1)),sin(D(P1)))),s=sin(TAU*(x*P0+T2*.3))+q*2.;return mix(a,b,smoothstep(-P3-.02,P3+.02,s));}",
	f_iris: "vec3 f_iris(vec2 p,vec3 a,vec3 b,int i,float q){float n=floor(P0+.5),c=atan(p.x,p.y)+T2,r=TAU/n,d=n>9.5?length(p):cos(floor(.5+c/r)*r-c)*length(p);return mix(a,b,smoothstep(-P3*.3-.004,P3*.3+.004,d-P1-q*.3));}",
	G4: "const vec3 G4[40]=vec3[40](vec3(.02,.0,.06),vec3(.5,.02,.12),vec3(1.,.45,.05),vec3(1.,.97,.7),vec3(.01,.03,.1),vec3(.03,.3,.5),vec3(.35,.8,.85),vec3(.97,1.,1.),vec3(.05,.0,.15),vec3(.9,.05,.6),vec3(.1,.75,1.),vec3(.95,1.,.6),vec3(.03,.07,.04),vec3(.1,.35,.18),vec3(.65,.72,.25),vec3(.98,.95,.8),vec3(.12,.05,.15),vec3(.55,.2,.45),vec3(.98,.6,.5),vec3(1.,.93,.78),vec3(.0,.0,.3),vec3(.6,.0,.6),vec3(1.,.4,.1),vec3(1.,1.,.3),vec3(.06,.04,.02),vec3(.4,.23,.08),vec3(.85,.63,.22),vec3(1.,.96,.8),vec3(.1,.13,.35),vec3(.95,.27,.24),vec3(.98,.85,.72),vec3(.2,.7,.62),vec3(.0,.02,.0),vec3(.0,.35,.1),vec3(.2,.95,.3),vec3(.9,1.,.85),vec3(.95,.93,.88),vec3(.93,.55,.6),vec3(.3,.3,.6),vec3(.08,.08,.14));",
	f_degr: "vec3 f_degr(vec3 a,int i,float q){float l=L(a)*P1+q+T2*.2;l=mix(clamp(l,0.,1.),abs(fract(l*.5+.5)*2.-1.),step(1.01,max(P1,1.+abs(P2))));l*=2.999;int k=int(clamp(floor(P0+.5),1.,10.)-1.)*4,j=int(l);float f=fract(l);return mix(G4[k+j],G4[k+j+1],mix(f,step(.5,f),P3));}",
	f_sola: "vec3 f_sola(vec3 a,int i,float q){return clamp(.5-.5*cos(a*3.14159*(P0*2.+q)+vec3(0.,1.,2.)*P1),0.,1.);}",
	f_arc: "vec3 f_arc(vec3 a,int i,float q){a=mix(vec3(L(a)),a,P2);return clamp(hue(a,D(P0)+T1+q*TAU+L(a)*P3*TAU),0.,1.);}",
	k_tram: "vec2 k_tram(vec2 p,int i){mat2 m=R(D(P1));vec2 x=p*m*P0;return (floor(x)+.5)/P0*transpose(m);}",
	f_tram: "vec3 f_tram(vec2 p,vec3 a,int i,float q){vec2 f=fract(p*R(D(P1))*P0)-.5;float r=sqrt(clamp(L(a)+q,0.,1.))*.72,d=length(f),v=1.-smoothstep(r-.06,r+.06,d);v=mix(v,1.-v,P3);return mix(vec3(v),v*a/max(max(a.r,max(a.g,a.b)),.05),P2);}",
	k_asci: "vec2 k_asci(vec2 p,int i){vec2 n=vec2(P0,P0*.7);return (floor(p*n)+.5)/n;}",
	f_asci: "vec3 f_asci(vec2 p,vec3 a,int i,float q){vec2 f=fract(p*vec2(P0,P0*.7))-.5,g=abs(f);float l=clamp(L(a)*P1+q,0.,1.)*6.,e=.09,v=0.;if(l>1.)v=step(length(f),.1);if(l>2.)v=step(g.y,e)*step(g.x,.33);if(l>3.)v=max(v,step(g.x,e)*step(g.y,.33));if(l>4.)v=step(abs(g.x-g.y),e*1.3)*step(g.x,.36);if(l>5.)v=max(step(abs(g.x-.17),e)*step(g.y,.38),step(abs(g.y-.15),e*.8)*step(g.x,.38));if(l>5.7)v=step(max(g.x,g.y),.4);return v*mix(vec3(1.),a/max(max(a.r,max(a.g,a.b)),.05),P2);}",
	k_led: "vec2 k_led(vec2 p,int i){return (floor(p*P0)+.5)/P0;}",
	f_led: "vec3 f_led(vec2 p,vec3 a,int i,float q){vec2 f=fract(p*P0)-.5;float d=mix(max(abs(f.x),abs(f.y)),length(f),P1),r=.46;vec3 c=a*(1.+q)*smoothstep(r,r-.06,d);return clamp(c*(1.+P2*dot(f,vec2(-.9,.9)))+P2*.6*smoothstep(.16,.0,length(f-vec2(-.15,.17)))*smoothstep(r,r-.06,d)*L(a),0.,1.);}",
	f_hach: "vec3 f_hach(vec2 p,vec3 a,int i,float q){float l=L(a)*P1+q,v=1.;vec2 x=(p+(vn(vec3(p*9.,1.))-.5)*.02*P2)*P0;for(int k=0;k<4;k++){float s=float(k),c=dot(x,vec2(cos(.8+s*.79),sin(.8+s*.79)));if(l<.85-s*.2)v*=smoothstep(.1,.35,abs(fract(c)-.5)*2.);}return mix(vec3(v),mix(a,vec3(1.),v*.8),P3);}",
	f_tv: "vec3 f_tv(vec2 p,vec3 a,int i,float q){float y=p.y*P0*6.;vec3 m=mix(vec3(1.),.55+.6*cos(p.x*P0*6.+vec3(0.,2.1,4.2)),P2);float s=mix(1.,.55+.45*sin(y),P1),b=1.+P3*.25*sin(p.y*5.+tm*3.);return clamp(a*m*s*b*(1.2+q)*(1.-P1*.5*dot(p,p)),0.,1.);}",
	f_dith: "vec3 f_dith(vec2 p,vec3 a,int i,float q){ivec2 x=ivec2(floor(p*P0*4.))&7;int b=0;for(int k=0;k<3;k++){int u=(x.x>>k)&1,w=(x.y>>k)&1;b|=((u^w)<<(5-2*k))|(w<<(4-2*k));}float n=max(floor(P1+.5),1.),t=(float(b)+.5)/64.;vec3 c=mix(vec3(L(a)),a,P2)+q*.5;return clamp(floor(c*n+t)/n,0.,1.);}",
	f_grai: "vec3 f_grai(vec2 p,vec3 a,int i,float q){float n=h1(vec3(floor(p*P1*20.),floor(tm*24.)))-.5,r=vn(vec3(p.x*160.,floor(tm*8.),3.));a+=n*(P0+q);a+=step(.93,r)*P2*.3*vn(vec3(p*vec2(300.,6.),tm));return clamp(a*(1.-P3*2.*dot(p,p)),0.,1.);}",
	g_reli: "vec2 g_reli(vec2 p,int i,float s){return vec2(1.-s,s)*.006;}",
	f_reli: "vec3 f_reli(vec3 a,vec3 b,vec3 c,int i,float q){vec3 n=normalize(vec3((L(a)-L(b))*(P0+q)*8.,(L(a)-L(c))*(P0+q)*8.,1.));float t=D(P1)+T3;vec3 l=normalize(vec3(cos(t),sin(t),.7));float d=max(dot(n,l),0.);return clamp(mix(vec3(.75),a,P2)*(.15+d)+pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),40.)*.6,0.,1.);}",
	g_chro: "vec2 g_chro(vec2 p,int i,float s){float t=D(P1);return mix(vec2(cos(t),sin(t)),p*2.,P2)*(s*2.-1.)*P0*.1*mix(1.,.5+.5*sin(tm*5.)*vn(vec3(tm*3.)),P3);}",
	f_chro: "vec3 f_chro(vec3 a,vec3 b,vec3 c,int i,float q){return vec3(b.r,a.g,c.b);}",
	f_fume: "vec3 f_fume(vec2 p,vec3 a,int i,float q){vec3 x=vec3(p*P1*3.,tm*.25);float n=vn(x),e=.1;vec2 c=vec2(vn(x+vec3(0.,e,0.))-n,n-vn(x+vec3(e,0.,0.)))/e;vec3 o=prev(p-c*(P2+q)*.012-vec2(0.,P3*.004));return max(a*mix(.12,1.,smoothstep(.35,.8,L(a))),o*(P0-.002)-.001);}",
	f_fond: "vec3 f_fond(vec2 p,vec3 a,int i,float q){vec3 o=prev(p);float l=L(o)*(.5+vn(vec3(p.x*P2*8.,1.,1.)));vec3 e=prev(p+vec2(0.,1.)*R(D(P3))*l*(P1+q)*.03);return mix(a,max(e-.002,a*.15),P0);}",
	f_reac: "vec3 f_reac(vec2 p,vec3 a,int i,float q){float r=P0*.006;vec3 o=prev(p),b=N,w=N;for(int k=0;k<8;k++){float t=float(k)*.785;vec2 d=vec2(cos(t),sin(t))*r;b+=prev(p+d);w+=prev(p+d*2.4);}float v=smoothstep(.0,1.,L(o)+(L(b)-L(w))*.125*(P1+q)*4.);float e=mix(v,L(a),P2);return mix(vec3(e),e*(a/max(L(a),.15)),P3*.9);}",
	f_mire: "vec3 f_mire(vec2 p,vec3 a,int i,float q){float n=max(floor(P1+.5),1.),s=TAU/n,t=atan(p.y,p.x)+T3*.2,r=length(p);t=abs(mod(t,s)-s*.5);vec3 e=prev(vec2(cos(t),sin(t))*r*(P2+q*.2)-vec2(.12,0.));return mix(a,max(a*.6,e),P0);}"
}, $l = {
	s: "truch hexa spir pts rayo fleu opar onde quas liss glyp plas cell joy soie caus feu ecla gout mont etoi nebu frac tor cube gyr templ",
	g: "driv tran cadr tunl dros tour lent vagu rond miro ruch inve ecl glit plis sol glob",
	w: "tord vril",
	r: "refr",
	m: "ecra xor repl tein",
	n: "vole iris",
	c: "pal degr sola arc",
	k: "tram asci led",
	e: "hach tv dith grai fume fond reac mire",
	v: "reli chro"
}, eu = {
	igrain: {
		base: "o=vec3(0.);",
		step: "H*=1.15;if(fresh){q=H;v=vec2(0.);}vec2 w=swirl(q*2.5,ph*.4);float e=max(0.,c[0]);v+=dt*((H-q)*(.6+60.*k[2]*k[2])+w*k[1]*4.+e*(normalize(q+1e-4)*2.+w*5.)*(.3+r.x)*1.2);v*=pow(.93,fr);q+=v*dt;",
		place: "H*=1.15;if(!has(9))at=H;x=A(uv(H));z=1.15*(.5+2.*k[0])*(.35+.9*lum(x));"
	},
	iflux: {
		base: "o=max(self(u)*pow(.955,fr)-.002*fr,A(u)*.12);",
		step: "vec2 e=vec2(.02,0.);vec2 g=vec2(lum(A(uv(q+e)))-lum(A(uv(q-e))),lum(A(uv(q+e.yx)))-lum(A(uv(q-e.yx))))/.04;vec2 d=vec2(-g.y,g.x)*.3;d/=max(1.,length(d));v=mix(v,mix(swirl(q*2.,tm*.08)*.9,d,k[2])*k[3]*(1.+3.*max(0.,c[0])),1.-pow(.85,fr));q+=v*dt;if(fresh||r.x<dt/k[1]||out_(q)){vec2 a=P(s),b=P(r.yx*.5+s.yx*.5);q=lum(A(uv(a)))>lum(A(uv(b)))?a:b;v=vec2(0.);}",
		place: "x=A(uv(q));z=(.2+1.3*k[0])*step(.03,lum(x));"
	},
	igerb: {
		base: "o=max(self(u)*pow(.9,fr)-.002*fr,A(u)*.7);",
		step: "if(fresh)q=vec2(99.);if(q.x>50.){float b=has(0)?smoothstep(.15,.9,c[0])*.07:.008;if(r.x<b*fr){float a=TAU*s.x;q=vec2(has(1)?c[1]*.5:.28*sin(tm*.37),has(2)?c[2]*.5:.2*sin(tm*.53+1.));v=vec2(cos(a),sin(a))*k[1]*(.15+1.6*s.y*s.y);}}else{v+=(swirl(q*3.,tm*.3)*.5-vec2(0.,k[2]*1.4))*dt;v*=pow(.98,fr);q+=v*dt;if(s.x<dt/k[3]||out_(q))q=vec2(99.);}",
		place: "x=A(uv(H));float m=max(x.r,max(x.g,x.b));x=m<.02?vec3(.8):x/m*mix(.55,.95,h.y);z=(.2+1.3*k[0])*(.3+1.1*h.x*h.x);"
	},
	irel3: {
		base: "o=vec3(0.);",
		place: "x=A(uv(H));float l=lum(x),y=k[1]*(1.+2.*max(0.,c[0])),b=smoothstep(0.,1.,k[2]),a=mix(sin(ph*1.6)*.7,ph*2.,b)+c[1]*TAU,Z=zm*min(1.,1.15*px.x/px.y),n=(h.x-.5)*TAU,m=(h.y-.5)*3.1416;vec3 f=vec3(H,(l-.4)*y*.7*Z),g=vec3(sin(n)*cos(m),sin(m),cos(n)*cos(m))*(.3+l*y*.28)*Z,t=mix(f,g,b);t.xz=turn(t.xz,a);t.yz=turn(t.yz,mix(.55,.3,b));t.z/=Z;float w=1.5/max(.3,1.5-t.z);at=t.xy*w;x*=clamp(.65+t.z*1.1,.12,1.25);z=(.4+1.8*k[0])*w*(.45+.8*l);"
	},
	inuee: {
		space: !0,
		glow: !0,
		base: "o=max(self(u)*pow(.86,fr)-.003*fr,A(u)*.07);",
		step: "if(fresh){Q=(vec3(r,s.x)-.5)*2.4;V3=vec3(0.);}float e=max(0.,c[0]),n=k[0]+c[1]*12.;int w=int(mod(floor(n+.01),12.));vec3 g=form(w,Q,h,s0,tm);float l=length(g);g*=min(1.,2.6/max(l,1e-4));float a=k[2]*k[2]*1.2+e*.45;if(a>.01)g+=(vec3(swirl(Q.xy*1.6,tm*.13),0.)+vec3(0.,swirl(Q.yz*1.6+7.,tm*.11)))*a;if(length(Q)>2.2)g-=Q;V3=mix(V3,g,1.-exp(-dt*(w<4?25.:1.6+3.*s0.x)));Q+=V3*dt;",
		place: "x=A(uv(H));float m=max(x.r,max(x.g,x.b));x=mix(vec3(.75),x/max(m,.02),smoothstep(.02,.1,m))*(.35+.65*m);vec3 t=Q;t.xz=turn(t.xz,ph*2.+c[2]*TAU);t.yz=turn(t.yz,.55+.35*sin(ph*.7));float Z=zm*min(1.,1.1*px.x/px.y),w=2.6/max(.6,2.6-t.z);at=t.xy*w*Z*.4;x*=clamp(.5+t.z*.5,.08,1.)*.4;z=(.25+.8*k[1])*w*(.6+.8*h.x);"
	}
}, tu = "uniform float tm;\nbool out_(vec2 q){vec2 a=abs(uv(q)-.5);return max(a.x,a.y)>.56;}\nvec2 P(vec2 w){return (w-.5)*vec2(px.x/px.y,1.)*zm;}\nvec2 rest(int i){return vec2(uint(i)*3242174889u,uint(i)*2447445414u)/4294967296.;}\n// deux trames tournées : une seule laisserait voir sa grille\nvec2 eddy(vec2 q,float t){float n=noise(vec3(q,t));return vec2(noise(vec3(q+vec2(0.,.06),t))-n,n-noise(vec3(q+vec2(.06,0.),t)))/.06;}\nvec2 swirl(vec2 q,float t){return turn(eddy(turn(q,.6)+3.7,t),-.6)*.7+turn(eddy(turn(q*1.6,2.1)+11.3,t+5.),-2.1)*.5;}\n", nu = "#undef p\nvec3 form(int n,vec3 p,vec2 h,vec2 s,float t){\nif(n==0){vec3 a=p.xzy*31.+vec3(0.,0.,25.);return vec3(10.*(a.y-a.x),a.x*(28.-a.z)-a.y,a.x*a.y-2.6667*a.z).xzy*.0097;}\nif(n==1){vec3 a=p.xzy*1.5+vec3(0.,0.,.7);return vec3((a.z-.7)*a.x-3.5*a.y,3.5*a.x+(a.z-.7)*a.y,.6+.95*a.z-a.z*a.z*a.z/3.-dot(a.xy,a.xy)*(1.+.25*a.z)+.1*a.z*a.x*a.x*a.x).xzy*.35;}\nif(n==2){vec3 a=p*4.2;return (sin(a.yzx)-.208186*a)*.6;}\nif(n==3){vec3 a=p*11.-3.;return (-1.4*a-4.*a.yzx-4.*a.zxy-a.yzx*a.yzx)*.018;}\nfloat a=h.x*TAU+t*.12,b=h.y*TAU,q=s.x*TAU,d=sqrt(s.y);vec3 T;\nif(n==4){float y=1.-2.*h.y,w=sqrt(1.-y*y);T=vec3(cos(a)*w,y,sin(a)*w)*.95;}\nelse if(n==5){b+=t*.3;T=vec3(cos(a)*(.75+.3*cos(b)),.3*sin(b),sin(a)*(.75+.3*cos(b)));}\nelse if(n==6){float w=.62+.26*cos(3.*a);T=vec3(w*cos(2.*a),w*sin(2.*a),.34*sin(3.*a))+vec3(cos(q)*cos(b),sin(q)*cos(b),sin(b))*.11*d;}\nelse if(n==7){float y=h.x*2.-1.,o=y*5.+t*.4;if(h.y<.8){o+=s.x<.5?0.:3.1416;T=vec3(cos(o)*.42,y,sin(o)*.42)+(vec3(h.y*1.25,s.y,fract(s.x*2.))-.5)*.1;}else{y=(floor(h.x*24.)+.5)/12.-1.;o=y*5.+t*.4;T=vec3(cos(o)*.42*(s.x*2.-1.),y,sin(o)*.42*(s.x*2.-1.));}}\nelse if(n==8){float w=(h.y-.5)*.6,r=.75+w*cos(a*.5);a=h.x*TAU;r=.75+w*cos(a*.5+t*.2);T=vec3(cos(a)*r,w*sin(a*.5+t*.2),sin(a)*r)*1.15;}\nelse if(n==9){float w=pow(h.y,.6),o=floor(h.x*3.)*TAU/3.+w*4.5-t*.15+(s.x-.5)*(s.x-.5)*sign(s.x-.5)*4.*(1.1-.4*w);T=vec3(cos(o)*w,(s.y-.5)*.35*exp(-w*w*5.),sin(o)*w)*1.15;}\nelse if(n==10){vec3 g=vec3(h,s.x)*2.-1.;float f=floor(s.y*3.);vec3 u=sign(g);T=f<1.?vec3(g.x,u.yz):f<2.?vec3(u.x,g.y,u.z):vec3(u.xy,g.z);T=mix(T,g*.5,step(.8,fract(s.y*3.)))*.62;}\nelse{vec2 g=(h-.5)*2.3;T=vec3(g.x,.28*sin(length(g)*7.-t*1.6)*exp(-dot(g,g)*.7),g.y);}\nreturn (T-p)*(1.+2.2*s.x);}\n", ru = (e, t) => {
	let { step: n, space: r } = eu[t];
	return `${e}${tu}${r ? nu : ""}void main(){ivec2 I=ivec2(gl_FragCoord.xy);${r ? "ivec2 J=ivec2(I.x%128,I.y);vec3 Q=texelFetch(tS,J,0).xyz,V3=texelFetch(tS,J+ivec2(128,0),0).xyz;int i=J.y*128+J.x;vec2 h=rest(i),s0=hash2(h*71.3+3.1);" : "int i=I.y*128+I.x;vec4 S=texelFetch(tS,I,0);vec2 q=S.xy,v=S.zw,H=P(rest(i));"}
vec2 r=hash2(vec2(float(i)*.0137,fract(tm)*91.7)),s=hash2(r*57.3+vec2(float(i)*.0071,3.7));bool fresh=has(8);float dt=fr/60.;
${n}O=${r ? "vec4(I.x<128?Q:V3,1.)" : "vec4(q,v)"};}`;
}, iu = (e, t) => `${e.replace("in vec2 u;out vec4 O;", "out vec3 V;")}${tu}${eu[t].space ? nu : ""}void main(){int i=gl_VertexID;vec4 S=texelFetch(tS,ivec2(i%128,i/128),0);
vec2 h=rest(i),H=P(h),q=has(9)?S.xy:H,v=S.zw,at=q;vec3 x=vec3(0.);float z=1.;
${eu[t].space ? "vec3 Q=S.xyz;if(!has(9))Q=form(4,vec3(0.),h,h.yx,0.)*.5;" : ""}${eu[t].place}V=x;if(any(isnan(at)))z=0.;float d=sqrt(px.x*px.y/16384.)*z;gl_PointSize=clamp(d,1.,px.y*.08);gl_Position=vec4(uv(at)*2.-1.,0.,1.);if(d<.2||lum(x)<.015)gl_Position=vec4(9.,9.,0.,1.);}`, au = "#version 300 es\nprecision highp float;in vec3 V;out vec4 O;void main(){O=vec4(V*smoothstep(1.,.55,length(gl_PointCoord-.5)*2.),1.);}", ou = {
	ibars: "float s=sin(TAU*(p.x*k[0]*exp2(c[0]*2.)+ph+c[1]));o=vec3(.5+.5*clamp(s*exp2(k[2]*7.),-1.,1.));",
	ishape: "vec2 w=p-ct;float a=atan(w.x,w.y)+TAU*c[1],n=k[0],r=TAU/n,d=n>11.5?length(w):cos(floor(.5+a/r)*r-a)*length(w),z=k[1]*.7*max(0.,1.+c[0]);o=vec3(1.-smoothstep(z,z+.004+k[2]*k[2],d));",
	icloud: "vec2 q=p*k[0]*exp2(c[0]*2.);float v=0.,g=.5;for(int j=0;j<5;j++){v+=g*noise(vec3(q,ph*.5+c[1]*2.+float(j)*7.));q=q*2.03+3.1;g*=.5;}o=vec3(smoothstep(.2,.8,v));",
	icells: "vec2 q=p*k[0]*exp2(c[0]*2.),i=floor(q);float d=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(x,y),h=hash2(g);d=min(d,length(g+.5+.45*sin(TAU*(h+ph*.3+c[1]))-q));}o=vec3(1.-clamp(d,0.,1.));",
	iramp: "float a=radians(k[0]);o=vec3(fract(clamp(dot(p,vec2(cos(a),sin(a)))/1.2+.5,0.,.999)+c[0]));",
	iwave: "float y=(texture(W,vec2(u.x,.5)).r*2.-1.)*k[0],e=1.5/px.y,s=abs(dFdx(y))*px.y;o=vec3(smoothstep(k[1]*.2+e*(1.+s*.7),k[1]*.2,abs(p.y-y*.45)));",
	iword: "float z=max(.05,k[2]*2.*exp2(c[1]))*min(1.,px.x/px.y);vec2 q=(p-spot(z))/z+.5,b=step(abs(q-.5),vec2(.5));vec2 t=texture(W,vec2(q.x,1.-q.y)).rg*b.x*b.y;o=vec3(max(t.r,t.g*k[3]));",
	isign: "float n=k[1],z=max(.05,k[2]*2.*exp2(c[1]))*min(1.,px.x/px.y);vec2 q=n<1.5?(p-spot(z))/z+.5:fract(p/z*n+.5);vec2 b=step(abs(q-.5),vec2(.5)),t=texture(W,vec2(q.x,1.-q.y)).rg*b.x*b.y;o=vec3(max(t.r,t.g*k[3]));",
	icolor: "o=hsv(fract(k[0]+c[0]),k[1],clamp(k[2]+c[1],0.,1.));",
	irot: "o=A(uv(turn(p-ct,radians(k[0])+TAU*(ph+c[0]))+ct));",
	izoom: "o=A(uv((p-ct)/(k[0]*exp2(c[0]*2.))+ct));",
	imove: "o=A(u-vec2(k[0]+c[0],k[1]+c[1]));",
	itile: "vec2 n=k[2]*max(vec2(.2),vec2(k[0],k[1]))*exp2(c[0]);o=A(fract((u-.5)*n+.5));",
	ikalei: "vec2 w=p-ct;float n=k[0],r=TAU/n,a=atan(w.y,w.x)+radians(k[1])+TAU*c[0];a=abs(mod(a,r)-r*.5);o=A(uv(length(w)*vec2(cos(a),sin(a))+ct));",
	iwarp: "vec3 b=B(u);o=A(u+(vec2(lum(b),b.g*.5+b.b*.5)-.5)*(k[0]+c[0]*.5));",
	ipixel: "vec2 n=vec2(px.x/px.y,1.)*k[0]*exp2(c[0]*2.);o=A((floor(u*n)+.5)/n);",
	ipolar: "vec2 w=p-ct;o=A(vec2(atan(w.x,w.y)/TAU+.5+c[0],length(w)*1.4));",
	ihue: "vec3 x=A(u);float a=TAU*(k[0]+c[0]);o=clamp(mix(vec3(dot(vec3(.57735),x)*.57735),x,cos(a))+cross(vec3(.57735),x)*sin(a),0.,1.);",
	iharm: "o=accord(A(u),k[1],k[0]+c[0],k[2]+c[1]*.5,k[3]);",
	itint: "float l=lum(A(u));o=l*(.55+.45*cos(TAU*(k[0]+c[0]+k[1]*l+vec3(0.,.33,.67))))*1.4;",
	ilevel: "o=A(u)*k[0]*(has(0)?clamp(c[0],0.,2.):1.);",
	ilift: "o=A(u)+k[0]+c[0];",
	icontr: "o=(A(u)-.5)*exp2(k[0]*4.+c[0]*4.)+.5;",
	ithres: "float t=k[0]-c[0]*.5;o=vec3(smoothstep(t-.002-k[1]*.5,t+.002+k[1]*.5,lum(A(u))));",
	ipost: "float n=max(1.,k[0]-1.);o=floor(A(u)*n+.5)/n;",
	iinver: "o=1.-A(u);",
	iadd: "o=A(u)+B(u);",
	imul: "o=A(u)*B(u);",
	idiff: "o=abs(A(u)-B(u));",
	imax: "o=max(A(u),B(u));",
	ifade: "o=mix(A(u),B(u),clamp(k[0]+c[0],0.,1.));",
	ikey: "o=mix(A(u),B(u),lum(C(u)));",
	iecho: "o=max(A(u),self(uv(turn(p-ct,radians(k[2])*fr)/pow(k[1],fr)+ct))*pow(clamp(k[0]+c[0],0.,.995),fr)-.002*fr);",
	iblur: "vec3 s=vec3(0.);float z=(k[0]+max(0.,c[0]))*.12;for(int j=0;j<20;j++){float r=sqrt((float(j)+.5)/20.),a=float(j)*2.39996;s+=A(u+z*r*vec2(cos(a)*px.y/px.x,sin(a)));}o=s/20.;",
	iedge: "vec2 e=1.5/px;vec3 x=A(u+vec2(e.x,0.))-A(u-vec2(e.x,0.)),y=A(u+vec2(0.,e.y))-A(u-vec2(0.,e.y));o=sqrt(x*x+y*y)*k[0];",
	screen: "o=k[0]<.5?A(u):accord(A(u),k[0],k[1]+c[0]*.2,k[2],k[3]);",
	icopy: "o=A(u);",
	luma: "o=A(u);"
}, su = "#version 300 es\nprecision highp float;\nin vec2 u;out vec4 O;\nuniform sampler2D tA,tB,tC,tS,W;uniform float k[4],c[4],ph,fr;uniform int mask;uniform vec2 px,ct;uniform float zm;\nconst float TAU=6.2831853;\n#define p ((u-.5)*vec2(px.x/px.y,1.)*zm)\nvec2 uv(vec2 q){return q*vec2(px.y/px.x,1.)/zm+.5;}\nvec2 turn(vec2 q,float a){float s=sin(a),d=cos(a);return vec2(d*q.x-s*q.y,s*q.x+d*q.y);}\nvec3 A(vec2 q){return texture(tA,q).rgb;}vec3 B(vec2 q){return texture(tB,q).rgb;}vec3 C(vec2 q){return texture(tC,q).rgb;}\nvec3 self(vec2 q){return texture(tS,q).rgb;}\nbool has(int n){return (mask>>n&1)==1;}\nvec3 lab(float L,float a,float b){vec3 q=vec3(L+.3963*a+.2158*b,L-.1056*a-.0639*b,L-.0895*a-1.2915*b);q=q*q*q;q=vec3(4.0767*q.x-3.3077*q.y+.2310*q.z,-1.2684*q.x+2.6098*q.y-.3413*q.z,-.0042*q.x-.7034*q.y+1.7076*q.z);return pow(clamp(q,0.,1.),vec3(1./2.2));}\nfloat lum(vec3 x){return dot(x,vec3(.299,.587,.114));}\n// Palette accordée (OKLab) : la clarté est gardée, les teintes sont ramenées sur l'accord m\n// (1 une seule, 2 voisines, 3 complémentaires, 4 fendue, 5 triade, 6 carré) : une dominante et un ou deux accents.\nvec3 accord(vec3 x,float m,float hue,float viv,float keep){float l=lum(x),mx=max(x.r,max(x.g,x.b)),ch=mx-min(x.r,min(x.g,x.b));\nvec2 d=vec2(x.r-.5*(x.g+x.b),.866*(x.g-x.b));float hx=dot(d,d)>1e-6?atan(d.y,d.x):0.;\nfloat s=mix(smoothstep(.25,.95,l),.5-.5*cos(hx-.6),ch*.8),a=6.2832*hue,w=m<1.5?0.:m<2.5?.6:m<3.5?3.1416:m<4.5?2.6:m<5.5?2.0944:1.5708;\nvec2 q=mix(mix(vec2(cos(a),sin(a)),vec2(cos(a+w),sin(a+w)),smoothstep(.45,.68,s)),vec2(cos(a-w),sin(a-w)),smoothstep(.72,.95,s));\nfloat t=clamp(mix(l,mx,.35),0.,1.),L=mix(.1,.955,pow(t,.85));q*=(.015+.17*clamp(viv,0.,1.))*pow(sin(3.1416*clamp(.06+t*.84,0.,1.)),.7)*(1.-.72*smoothstep(.72,1.,t));\nreturn mix(lab(L,q.x,q.y),x,keep);}\nvec2 hash2(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}\n// place d'un dessin de côté z : n'importe où dans le cadre, à peine coupé par le bord\nvec2 spot(float z){return (hash2(vec2(ph,3.7))-.5)*(max(vec2(0.),vec2(px.x/px.y,1.)*zm-z)+.2*z);}\nfloat hash3(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}\nfloat noise(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);\nreturn mix(mix(mix(hash3(i),hash3(i+e.yxx),f.x),mix(hash3(i+e.xyx),hash3(i+e.yyx),f.x),f.y),mix(mix(hash3(i+e.xxy),hash3(i+e.yxy),f.x),mix(hash3(i+e.xyy),hash3(i+e.yyy),f.x),f.y),f.z);}\nvec3 hsv(float h,float s,float v){return v*mix(vec3(1.),clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.),s);}\n", cu = "#version 300 es\nprecision highp float;precision highp int;\nin vec2 u;out vec4 O;\nuniform sampler2D tA,tB,tC,tS;uniform float K_[4],C_[4],H_[4],tm,fr;uniform vec2 px,ct;uniform float zm;\n#define P0 K_[0]\n#define P1 K_[1]\n#define P2 K_[2]\n#define P3 K_[3]\n#define T0 (H_[0]+C_[1])\n#define T1 (H_[1]+C_[1])\n#define T2 (H_[2]+C_[1])\n#define T3 (H_[3]+C_[1])\n#define N vec3(0.)\n#define TAU 6.2831853\nvec2 to(vec2 p){return p*vec2(px.y/px.x,1.)/zm+.5;}\nvec3 A(vec2 p){return texture(tA,to(p)).rgb;}\nvec3 B(vec2 p){return texture(tB,to(p)).rgb;}\nvec3 prev(vec2 p){vec2 q=to(p+ct),b=step(vec2(0.),q)*step(q,vec2(1.));return texture(tS,q).rgb*b.x*b.y;}\n", lu = {
	s: "f(p-ct,0,q)",
	g: "A(f(p-ct,0,q)+ct)",
	w: "A(f(p-ct,B(p),0,q)+ct)",
	r: "A(f(p,L(B(p)),L(B(p+vec2(.012,0.))),L(B(p+vec2(0.,.012))),0,q))",
	m: "f(A(p),B(p),0,q)",
	n: "f(p-ct,A(p),B(p),0,q)",
	c: "f(A(p),0,q)",
	k: "f(p,A(k_(p,0)),0,q)",
	e: "f(p-ct,A(p),0,q)",
	v: "f(A(p),A(p+g(p,0,0.)),A(p+g(p,0,1.)),0,q)"
}, uu = new Map(Object.entries($l).flatMap(([e, t]) => t.split(" ").map((t) => [t, e]))), du = /* @__PURE__ */ new Set([
	"iecho",
	"ifume",
	"ifond",
	"ireac",
	"imire"
]), fu = /* @__PURE__ */ new Set([
	"isel",
	"isw",
	"imtx"
]), pu = [
	[
		0,
		1,
		2
	],
	[
		0,
		2,
		1
	],
	[
		1,
		0,
		2
	],
	[
		1,
		2,
		0
	],
	[
		2,
		0,
		1
	],
	[
		2,
		1,
		0
	]
], mu = (e, t) => (Math.floor(e) % t + t) % t;
function hu(e) {
	let t = ou[e] ?? eu[e]?.base;
	if (t) return `${su}void main(){vec3 o;${t}O=vec4(clamp(o,0.,1.),1.);}`;
	let n = e.slice(1), r = lu[uu.get(n)].replace(/\bf\(/, `f_${n}(`).replace("k_(", `k_${n}(`).replaceAll("g(p", `g_${n}(p`), i = /* @__PURE__ */ new Set(), a = (e) => {
		for (let t of e.match(/\b[A-Za-z]\w*\b/g) ?? []) !i.has(t) && Object.hasOwn(Ql, t) && (i.add(t), a(Ql[t]));
	};
	return a(r), `${cu}${Object.keys(Ql).filter((e) => i.has(e)).map((e) => Ql[e]).join("\n")}\nvoid main(){vec2 p=(u-.5)*vec2(px.x/px.y,1.)*zm;float q=C_[0]*.5;O=vec4(clamp(${r},0.,1.),1.);}`;
}
function gu(e) {
	let [t, n] = e.split(":");
	return n === "step" ? [xu, ru(su, t)] : n === "dots" ? [iu(su, t), au] : [xu, hu(t)];
}
var _u = {
	iword: Xc.length,
	isign: Qc.length
};
function vu(e, t) {
	let n = e * 8 + .5;
	return Math.abs(n - t - .5) > .6 ? Math.floor(n) : t;
}
function yu(e, t, n, r) {
	if (e === "isw") return +(n > (r ? .2 : .5));
	let i = e === "isel" ? n * 4 + (t[1] ?? 0) : n * 6 + (t[0] ?? 0);
	return Math.abs(i - r - .5) > .55 ? Math.floor(i) : r;
}
var bu = (e, t, n, r) => e === "isw" ? n : e === "isel" ? mu(n, Math.round(t[0] ?? 4)) : pu[mu(n, 6)][Number(r.slice(1)) - 1] ?? 0, xu = "#version 300 es\nout vec2 u;void main(){vec2 q=vec2(gl_VertexID<<1&2,gl_VertexID&2);u=q;gl_Position=vec4(q*2.-1.,0.,1.);}", Su = class {
	constructor(e) {
		this.canvas = e, this.programs = /* @__PURE__ */ new Map(), this.targets = /* @__PURE__ */ new Map(), this.states = /* @__PURE__ */ new Map(), this.clouds = /* @__PURE__ */ new Map(), this.nodes = /* @__PURE__ */ new Map(), this.clock = 0, this.framing = 1, this.turn = 0, this.steps = 0, this.sheets = /* @__PURE__ */ new Map(), this.pen = null, this.fonts = $c, this.bytes = /* @__PURE__ */ new Uint8Array(64), this.pixels = /* @__PURE__ */ new Uint8Array(256), this.width = 0, this.height = 0, this.error = null;
		let t = e.getContext("webgl2", {
			alpha: !1,
			antialias: !1,
			powerPreference: "high-performance"
		});
		if (!t) throw Error("WebGL2 indisponible");
		this.gl = t, this.exact = !!t.getExtension("EXT_color_buffer_float"), this.deep = this.exact || !!t.getExtension("EXT_color_buffer_half_float"), this.later = t.getExtension("KHR_parallel_shader_compile"), t.bindVertexArray(t.createVertexArray()), t.pixelStorei(t.UNPACK_ALIGNMENT, 1), this.black = this.texture(1, 1, new Uint8Array([
			0,
			0,
			0,
			255
		])), this.wave = this.texture(1, 1, null);
		let n = this.texture(8, 8, null);
		this.eye = {
			tex: n,
			fbo: this.frame(n)
		};
	}
	texture(e, t, n, r = !1) {
		let i = this.gl, a = i.createTexture();
		i.bindTexture(i.TEXTURE_2D, a), r ? i.texImage2D(i.TEXTURE_2D, 0, i.RGBA16F, e, t, 0, i.RGBA, i.HALF_FLOAT, null) : i.texImage2D(i.TEXTURE_2D, 0, i.RGBA8, e, t, 0, i.RGBA, i.UNSIGNED_BYTE, n);
		for (let [e, t] of [
			[i.TEXTURE_MIN_FILTER, i.LINEAR],
			[i.TEXTURE_MAG_FILTER, i.LINEAR],
			[i.TEXTURE_WRAP_S, i.MIRRORED_REPEAT],
			[i.TEXTURE_WRAP_T, i.MIRRORED_REPEAT]
		]) i.texParameteri(i.TEXTURE_2D, e, t);
		return a;
	}
	frame(e) {
		let t = this.gl, n = t.createFramebuffer();
		return t.bindFramebuffer(t.FRAMEBUFFER, n), t.framebufferTexture2D(t.FRAMEBUFFER, t.COLOR_ATTACHMENT0, t.TEXTURE_2D, e, 0), t.clearColor(0, 0, 0, 1), t.clear(t.COLOR_BUFFER_BIT), n;
	}
	resize(e, t) {
		if (e === this.width && t === this.height) return;
		let n = this.gl, [r, i] = [this.width, this.height];
		this.width = e, this.height = t;
		for (let a of this.targets.values()) a.sides = a.sides.map((o) => {
			let s = this.side(a.deep);
			return n.bindFramebuffer(n.READ_FRAMEBUFFER, o.fbo), n.bindFramebuffer(n.DRAW_FRAMEBUFFER, s.fbo), n.blitFramebuffer(0, 0, r, i, 0, 0, e, t, n.COLOR_BUFFER_BIT, n.LINEAR), n.deleteTexture(o.tex), n.deleteFramebuffer(o.fbo), s;
		});
		n.bindFramebuffer(n.FRAMEBUFFER, null);
	}
	side(e) {
		let t = this.texture(this.width, this.height, null, e);
		return {
			tex: t,
			fbo: this.frame(t)
		};
	}
	target(e, t) {
		let n = this.targets.get(e);
		if (n && n.sides.length < (t ? 2 : 1) && (this.drop(e), n = void 0), !n) {
			let r = t && this.deep;
			n = {
				sides: Array.from({ length: t ? 2 : 1 }, () => this.side(r)),
				at: 0,
				deep: r
			}, this.targets.set(e, n);
		}
		return n;
	}
	drop(e) {
		for (let t of [...this.targets.get(e)?.sides ?? [], ...this.clouds.get(e)?.sides ?? []]) this.gl.deleteTexture(t.tex), this.gl.deleteFramebuffer(t.fbo);
		this.targets.delete(e), this.clouds.delete(e);
	}
	cloud(e, t) {
		let n = this.clouds.get(e);
		if (!n) {
			let r = this.gl, i = () => {
				let e = this.texture(1, 1, null);
				return r.texImage2D(r.TEXTURE_2D, 0, this.exact ? r.RGBA32F : r.RGBA16F, t, 128, 0, r.RGBA, this.exact ? r.FLOAT : r.HALF_FLOAT, null), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_MIN_FILTER, r.NEAREST), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_MAG_FILTER, r.NEAREST), {
					tex: e,
					fbo: this.frame(e)
				};
			};
			this.clouds.set(e, n = {
				sides: [i(), i()],
				at: 0,
				fresh: !0
			});
		}
		return n;
	}
	program(e) {
		let t = this.gl, n = this.programs.get(e);
		if (n === void 0) {
			let r = t.createProgram(), i = (e, n) => {
				let i = t.createShader(e);
				return t.shaderSource(i, n), t.compileShader(i), t.attachShader(r, i), i;
			}, [a, o] = gu(e);
			n = {
				prog: r,
				vert: i(t.VERTEX_SHADER, a),
				frag: i(t.FRAGMENT_SHADER, o),
				loc: null
			}, t.linkProgram(r), this.programs.set(e, n);
		}
		if (!n || n.loc) return n;
		if (this.later && !t.getProgramParameter(n.prog, this.later.COMPLETION_STATUS_KHR)) return null;
		if (!t.getProgramParameter(n.prog, t.LINK_STATUS)) return t.isContextLost() || (this.error = `${e} : ${t.getShaderInfoLog(n.vert) || t.getShaderInfoLog(n.frag) || t.getProgramInfoLog(n.prog)}`), this.programs.set(e, null), null;
		n.loc = {};
		for (let e of [
			"tA",
			"tB",
			"tC",
			"tS",
			"W",
			"k",
			"c",
			"h",
			"tm",
			"ph",
			"fr",
			"mask",
			"px",
			"ct",
			"zm"
		]) n.loc[e] = t.getUniformLocation(n.prog, e) ?? t.getUniformLocation(n.prog, `${e.toUpperCase()}_`);
		return n;
	}
	source(e) {
		for (let t = 0; e && t < 12; t++) {
			let t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = this.nodes.get(n);
			if (!r || !fu.has(r.type)) return r ? n : null;
			e = r.from[bu(r.type, r.k, this.states.get(n)?.at ?? 0, t < 0 ? "" : e.slice(t + 1))];
		}
		return null;
	}
	render(e, t, n) {
		let r = this.gl;
		this.nodes = new Map(e.map((e) => [e.id, e]));
		for (let e of [...this.targets.keys()]) this.nodes.has(e) || this.drop(e);
		for (let e of [...this.states.keys()]) this.nodes.has(e) || this.states.delete(e);
		this.clock = (this.clock + t) % 3600, this.steps += t * 60;
		let i = this.steps >= .75;
		i && (this.steps = 0);
		for (let n of e) {
			let e = this.states.get(n.id);
			e && e.type !== n.type && (this.drop(n.id), e = void 0), e || this.states.set(n.id, e = {
				type: n.type,
				cv: /* @__PURE__ */ new Float32Array(4),
				phase: 0,
				turns: /* @__PURE__ */ new Float32Array(4),
				at: 0
			});
			let r = fu.has(n.type) ? 1 : .6;
			n.type in _u && (e.at = vu(n.cv[0] ?? 0, e.at));
			for (let i = 0; i < 4; i++) e.cv[i] += ((n.cv[i] ?? 0) - e.cv[i]) * r, e.turns[i] = (e.turns[i] + (n.k[i] ?? 0) * t) % 3600;
			n.speed >= 0 && (e.phase = (e.phase + n.k[n.speed] * t) % 1024), fu.has(n.type) && (e.at = yu(n.type, n.k, e.cv[0], e.at));
		}
		let a = /* @__PURE__ */ new Set(), o = (e) => {
			if (e && !a.has(e)) {
				a.add(e);
				for (let t of this.nodes.get(e).from) o(this.source(t));
			}
		};
		for (let t of e) (t.type === "screen" || t.type === "luma") && o(t.id);
		this.turn = (this.turn + 1) % 8, e.forEach((e, o) => {
			if (fu.has(e.type) || !a.has(e.id) && o % 8 !== this.turn) return;
			let s = e.from.map((e) => this.source(e)), c = du.has(e.type) || e.type in eu, l = this.target(e.id, c || s.includes(e.id));
			if (c && !i) return;
			let u = this.program(e.type);
			if (!u?.loc) return;
			let d = this.states.get(e.id), f = l.sides.length > 1 ? 1 - l.at : 0, p = (i, a, o = 0) => {
				r.useProgram(i.prog), this.bind(i, "tA", 0, this.image(s[0])), this.bind(i, "tB", 1, this.image(s[1])), this.bind(i, "tC", 2, this.image(s[2])), this.bind(i, "tS", 3, a), e.type === "iwave" && this.scope(i, n(e.id)), e.type in _u && this.bind(i, "W", 4, this.sheet(e.type, mu(d.at + Math.round(e.k[0] ?? 0), _u[e.type]), e.type === "iword" ? Math.round(e.k[1] ?? 0) : 0));
				let c = i.loc;
				r.uniform1fv(c.k, Float32Array.from({ length: 4 }, (t, n) => e.k[n] ?? 0)), r.uniform1fv(c.c, d.cv), r.uniform1fv(c.h, d.turns), r.uniform1f(c.tm, this.clock), r.uniform1f(c.ph, e.type in _u ? mu(d.at + Math.round(e.k[0] ?? 0), _u[e.type]) : d.phase), r.uniform1f(c.fr, Math.min(6, Math.max(1, t * 60))), r.uniform1i(c.mask, e.mask | o), r.uniform2f(c.px, this.width, this.height), r.uniform1f(c.zm, this.framing);
				let [l, u] = this.center(e);
				r.uniform2f(c.ct, l, u);
			}, m = (e, t, n) => {
				r.bindFramebuffer(r.FRAMEBUFFER, e.fbo), r.viewport(0, 0, t, n);
			}, h = eu[e.type], g = h?.step && this.deep ? this.program(`${e.type}:step`) : null, _ = h ? this.program(`${e.type}:dots`) : null;
			if (h && (!_?.loc || h.step && this.deep && !g?.loc)) return;
			let v = h?.space ? 256 : 128, y = g ? this.cloud(e.id, v) : null;
			g && y && (p(g, y.sides[y.at].tex, y.fresh ? 256 : 0), y.at = 1 - y.at, y.fresh = !1, m(y.sides[y.at], v, 128), r.drawArrays(r.TRIANGLES, 0, 3)), p(u, l.sides.length > 1 ? l.sides[l.at].tex : this.black), m(l.sides[f], this.width, this.height), r.drawArrays(r.TRIANGLES, 0, 3), _ && (p(_, y ? y.sides[y.at].tex : this.black, y ? 512 : 0), r.enable(r.BLEND), r.blendEquation(h.glow ? r.FUNC_ADD : r.MAX), r.blendFunc(r.ONE, r.ONE), r.drawArrays(r.POINTS, 0, 16384), r.disable(r.BLEND)), l.at = f;
		});
	}
	center(e) {
		if (e.center === void 0 || e.center < 0) return [0, 0];
		let [t, n] = [e.k[e.center] ?? 0, e.k[e.center + 1] ?? 0], [r, i] = [Math.hypot(t, n) * .3, this.clock / 3600 * 2 * Math.PI], a = this.framing / 2;
		return [(t + r * Math.sin(i * 61)) * a * (this.width / this.height), (n + r * Math.cos(i * 43)) * a];
	}
	image(e) {
		let t = this.source(e), n = t ? this.targets.get(t) : void 0;
		return n ? n.sides[n.at].tex : this.black;
	}
	bind(e, t, n, r) {
		let i = this.gl;
		i.activeTexture(i.TEXTURE0 + n), i.bindTexture(i.TEXTURE_2D, r), i.uniform1i(e.loc[t], n);
	}
	setFonts(e) {
		this.fonts = e;
		for (let e of this.sheets.values()) this.gl.deleteTexture(e);
		this.sheets.clear();
	}
	sheet(e, t, n) {
		let r = this.gl, i = `${e}:${t}:${n}`, a = this.sheets.get(i);
		if (a) this.sheets.delete(i);
		else {
			if (!this.pen) {
				let e = document.createElement("canvas");
				e.width = e.height = 768, this.pen = e.getContext("2d");
			}
			if (!this.pen) return this.black;
			if (il(this.pen, e, t, n, this.fonts), this.sheets.size >= 10) {
				let [e, t] = this.sheets.entries().next().value;
				r.deleteTexture(t), this.sheets.delete(e);
			}
			r.activeTexture(r.TEXTURE0 + 4), a = this.texture(1, 1, /* @__PURE__ */ new Uint8Array(4)), r.texImage2D(r.TEXTURE_2D, 0, r.RG8, r.RG, r.UNSIGNED_BYTE, this.pen.canvas), r.generateMipmap(r.TEXTURE_2D), r.texParameteri(r.TEXTURE_2D, r.TEXTURE_MIN_FILTER, r.LINEAR_MIPMAP_LINEAR);
		}
		return this.sheets.set(i, a), a;
	}
	scope(e, t) {
		let n = this.gl;
		for (let e = 0; e < 64; e++) this.bytes[e] = 127.5 + 127.5 * Math.max(-1, Math.min(1, t?.[e] ?? 0));
		this.bind(e, "W", 4, this.wave), n.texImage2D(n.TEXTURE_2D, 0, n.R8, 64, 1, 0, n.RED, n.UNSIGNED_BYTE, this.bytes);
	}
	show(e, t, n, r, i) {
		let a = this.gl, o = this.program("icopy");
		o?.loc && (a.bindFramebuffer(a.FRAMEBUFFER, null), a.viewport(t, n, r, i), a.useProgram(o.prog), this.bind(o, "tA", 0, this.image(e)), a.uniform2f(o.loc.px, r, i), a.drawArrays(a.TRIANGLES, 0, 3));
	}
	measure(e) {
		let t = this.gl, n = this.program("iblur");
		if (!n?.loc) return [
			0,
			0,
			0,
			0
		];
		t.bindFramebuffer(t.FRAMEBUFFER, this.eye.fbo), t.viewport(0, 0, 8, 8), t.useProgram(n.prog), this.bind(n, "tA", 0, this.image(e)), t.uniform2f(n.loc.px, 8, 8), t.uniform1f(n.loc.zm, 1), t.uniform1fv(n.loc.k, [
			.5,
			0,
			0,
			0
		]), t.uniform1fv(n.loc.c, [
			0,
			0,
			0,
			0
		]), t.drawArrays(t.TRIANGLES, 0, 3), t.readPixels(0, 0, 8, 8, t.RGBA, t.UNSIGNED_BYTE, this.pixels);
		let r = [
			0,
			0,
			0
		];
		return this.pixels.forEach((e, t) => t % 4 < 3 && (r[t % 4] += e / 64 / 255)), [
			r[0],
			r[1],
			r[2],
			r[0] * .299 + r[1] * .587 + r[2] * .114
		];
	}
	dispose() {
		for (let e of [...this.targets.keys()]) this.drop(e);
		this.gl.getExtension("WEBGL_lose_context")?.loseContext();
	}
};
// src/addons/audio/modular/screen.ts
function Cu(e, t, n) {
	let r = Math.min(1, Math.max(0, (n - .5) / .4));
	return Math.min(2.8, Math.max(1, 1.05 / (e / t)) * (1 + .4 * r));
}
function wu(e, t, n) {
	return n <= .3 && e > 180 && t > 40;
}
var Tu = class extends o {
	constructor(...e) {
		super(...e), this.engine = "", this.maxSize = 1080, this.error = "", this.images = null, this.source = null, this.raf = 0, this.last = 0, this.count = 0, this.slow = 16, this.scale = .7, this.limit = {
			scale: 2,
			until: 0
		}, this.size = 0, this.told = !1, this.retry = 0, this.tries = 0, this.patch = null, this.nodes = [], this.ownThumbs = /* @__PURE__ */ new Map(), this.held = null, this.frame = (e) => {
			this.raf = requestAnimationFrame(this.frame);
			let t = this.engine ? E(this, this.engine) : null, n = t instanceof $ ? t : null;
			this.source = n;
			let r = this.clientWidth, i = this.clientHeight;
			if (!n || !r || !i || !this.boot()) return;
			let a = this.images, o = Math.min(200, e - this.last);
			if (this.last = e, this.slow += (o - this.slow) * .05, i !== this.size && (this.size = i, this.limit.scale = 2), this.held) this.count = 0;
			else if (++this.count > 60 && this.slow > 31 && this.scale > .3) this.limit = {
				scale: this.scale,
				until: e + 6e4
			}, this.scale = Math.max(.3, this.scale * .8), this.count = 0, this.slow = 16;
			else if (this.count > 120 && this.slow < 20 && this.scale < 1) {
				let t = Math.min(1, this.scale * 1.2);
				(t < this.limit.scale || e > this.limit.until) && (this.scale = t, this.count = 0);
			}
			!this.told && this.id && wu(this.count, this.slow, this.scale) && (this.told = !0, y(`${this.id}State`, { slow: !0 }));
			let s = Math.min(this.maxSize, i * Math.min(2, devicePixelRatio || 1)) * this.scale, c = this.held?.height ?? Math.max(90, Math.round(Math.min(s, 2560 * i / r) / 2) * 2), l = this.held?.width ?? Math.round(c * r / i / 2) * 2;
			this.fit(a, l, c, this.held ? Cu(l, c, .5) : Cu(r, i, i / (globalThis.innerHeight || i))), this.read(n);
			for (let e of this.nodes) e.cv = n.tension(e.id);
			for (let e of this.nodes) e.k = n.knobs(e.id) ?? e.k;
			if (this.tries = 0, a.render(this.nodes, this.patch.playing ? o / 1e3 : 0, (e) => n.trace(e)), this.count % 2 == 0) for (let e of this.nodes) e.type === "luma" && n.sense(e.id, a.measure(e.id));
			this.thumbs(n, a, l, c), a.show(this.nodes.find((e) => e.type === "screen")?.id ?? null, 0, 0, l, c), a.error && !this.error && (this.error = a.error, console.error("sonic-modular-screen", a.error));
		};
	}
	static {
		this.styles = s`
    :host { display: block; position: relative; background: #000; overflow: hidden; }
    canvas { display: block; position: absolute; inset: 0; width: 100%; height: 100%; }
    :host([held]) canvas { object-fit: cover; }
    p { position: absolute; inset: 0; display: grid; place-content: center; margin: 0; padding: 1em; text-align: center; color: #eee; }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.raf = requestAnimationFrame(this.frame);
	}
	disconnectedCallback() {
		cancelAnimationFrame(this.raf), this.images?.dispose(), this.images = null, this.source = null, super.disconnectedCallback();
	}
	getState() {
		return {
			fps: Math.round(1e3 / this.slow),
			width: this.images?.width ?? 0,
			height: this.images?.height ?? 0,
			modules: this.nodes.length,
			error: this.error
		};
	}
	boot() {
		if (this.images) return !0;
		if (!this.canvas || this.error || performance.now() < this.retry) return !1;
		try {
			let e = this.canvas.cloneNode(), t = new Su(e);
			return this.canvas.replaceWith(e), this.images = t, this.dress(t), e.addEventListener("webglcontextlost", () => {
				this.images === t && (this.images = null, this.retry = performance.now() + 500);
			}), !0;
		} catch (e) {
			return this.tries++ < 20 ? (this.retry = performance.now() + 1e3, !1) : (this.error = e instanceof Error ? e.message : String(e), !1);
		}
	}
	async dress(e) {
		let t = getComputedStyle(this), n = Object.keys($c).map((e) => [e, t.getPropertyValue(`--sonic-word-${e}`).trim()]).filter(([, e]) => /\b1px\b/.test(e));
		n.length && document.fonts && (await Promise.allSettled(n.map(([, e]) => document.fonts.load(e, "AÉ"))), this.images === e && e.setFonts({
			...$c,
			...Object.fromEntries(n)
		}));
	}
	getFrameCanvas() {
		return this.images?.canvas ?? null;
	}
	holdFrames(e) {
		let t = (e) => Math.min(1920, Math.max(90, Math.round(e / 2) * 2));
		this.held = e && e.width > 0 && e.height > 0 ? {
			width: t(e.width),
			height: t(e.height)
		} : null, this.toggleAttribute("held", !!this.held), this.count = 0, this.slow = 16, this.held && this.images && this.fit(this.images, this.held.width, this.held.height, Cu(this.held.width, this.held.height, .5));
	}
	fit(e, t, n, r) {
		e.framing = r, e.resize(t, n);
		let i = e.canvas;
		(i.width !== t || i.height !== n) && (i.width = t, i.height = n);
	}
	read(e) {
		let t = e.getRack();
		if (t === this.patch) return;
		this.patch = t;
		let n = new Map(t.cables.map((e) => [e.to, e.from])), r = new Map(t.modules.filter((e) => e.def.image).map((e) => [e.id, e])), i = /* @__PURE__ */ new Set();
		this.nodes = [];
		let a = (e) => {
			let t = r.get(e);
			if (!t || i.has(e)) return;
			i.add(e);
			let o = t.def.ins.filter((e) => e.kind === "image").map((t) => n.get(`${e}.${t.id}`) ?? null);
			for (let e of o) e && a(U(e));
			let s = t.def.ins.filter((e) => e.kind !== "image");
			this.nodes.push({
				id: e,
				type: t.def.type,
				k: t.p,
				speed: t.def.knobs.findIndex((e) => e.id === "speed"),
				center: t.def.knobs.findIndex((e) => e.id === "cx"),
				from: o,
				cv: [],
				mask: s.reduce((t, r, i) => t | (n.has(`${e}.${r.id}`) ? 1 << i : 0), 0)
			});
		};
		for (let e of r.keys()) a(e);
	}
	thumbs(e, t, n, r) {
		let i = [...e.faces].filter(([, e]) => e.isConnected).sort(([e], [t]) => (this.ownThumbs.get(e) ?? 0) - (this.ownThumbs.get(t) ?? 0));
		for (let [e, a] of i.slice(0, 3)) {
			this.ownThumbs.set(e, this.last);
			let i = a.getContext("2d"), o = Math.min(a.height, r), s = Math.min(n, Math.round(o * n / r)), c = Math.min(s, o * a.width / Math.max(1, a.height));
			i && c && (t.show(e, 0, 0, s, o), i.drawImage(t.canvas, (s - c) / 2, r - o, c, o, 0, 0, a.width, a.height));
		}
	}
	render() {
		return c`<canvas aria-label="Image du synthé"></canvas>${this.error ? c`<p>${this.error}</p>` : ""}`;
	}
};
D([f({ type: String })], Tu.prototype, "engine", void 0), D([f({
	type: Number,
	attribute: "max-size"
})], Tu.prototype, "maxSize", void 0), D([m()], Tu.prototype, "error", void 0), D([p("canvas")], Tu.prototype, "canvas", void 0), Tu = D([d("sonic-modular-screen")], Tu);
// src/addons/audio/modular/elektron-data.ts
var Eu = [
	[
		"Digitakt II",
		16,
		[
			["Track", "Mute|94|0-1~Level|95"],
			["Trig", "Note|3~Velocity|4|1-127~Length|5~Filter Trig|13|0-1~LFO Trig|14|0-1~Portamento Time|9~Portamento On/Off|65|0-1"],
			["Source: Generic", "Tune|16|4-124||c~Play Mode|17|0-3~Sample Bank Select|24|0-7~Sample Slot Select|19~Sample|3|0-7|1~Parameter E|20~Parameter F|21~Parameter G|22~Sample Level|23"],
			["Source: Oneshot", "Tune|16|4-124||c~Play Mode|17|0-3~Sample Bank Select|24|0-7~Sample Slot Select|19~Sample|3|0-7|1~Start|20|0-120~Length|21|0-120~Loop Pos|22|0-120~Sample Level|23"],
			["Source: Werp", "Tune|16|4-124||c~Play Mode|17|0-3~Sample Bank Select|24|0-7~Sample Slot Select|19~Sample|3|0-7|1~Segment Size|20|0-2~Segment Mode|21|0-3~Bars|22|0-3~Sample Level|23"],
			["Source: Stretch", "Tune|16|4-124||c~Play Mode|17|0-3~Sample Bank Select|24|0-7~Sample Slot Select|19~Sample|3|0-7|1~Start|20|0-120~Length|21|0-120~Bars|22|0-3~Sample Level|23"],
			["Source: Repitch", "Tune|16|4-124||c~Play Mode|17|0-3~Sample Bank Select|24|0-7~Sample Slot Select|19~Sample|3|0-7|1~Start|20|0-120~Length|21|0-120~Bars|22|0-3~Sample Level|23"],
			["Source: Slice", "Tune|16|4-124||c~Play Mode|17|0-3~Sample Bank Select|24|0-7~Sample Slot Select|19~Sample|3|0-7|1~Slice Select|20|0-64~Slice Length|21|0-63~Sample Level|23"],
			["Source: Grid", "Tune|16|4-124||c~Play Mode|17|0-3~Sample Bank Select|24|0-7~Sample Slot Select|19~Sample|3|0-7|1~Slice Select|20|0-64~Slice Length|21|0-63~Slice Grid|22|0-4~Sample Level|23"],
			["Filter: Generic", "Attack Time|70~Decay Time|71~Sustain Level|72~Release Time|73~Frequency|74~Parameter F|75~Parameter G|76~Env.Depth|77|||c~Env.Delay|91~Key Tracking|92|0-100~Base|26~Width|27~BW Routing|27|0-1~Env.Reset|111|0-1"],
			["Filter: Multi-Mode", "Attack Time|70~Decay Time|71~Sustain Level|72~Release Time|73~Frequency|74~Resonance|75~Filter Type|76~Env.Depth|77|||c~Env.Delay|91~Key Tracking|92|0-100~Base|26~Width|27~BW Routing|27|0-1~Env.Reset|111|0-1"],
			["Filter: Lowpass 4", "Attack Time|70~Decay Time|71~Sustain Level|72~Release Time|73~Frequency|74~Resonance|75~Env.Depth|77|||c~Env.Delay|91~Key Tracking|92|0-100~Base|26~Width|27~BW Routing|27|0-1~Env.Reset|111|0-1"],
			["Filter: Legacy LP/HP", "Attack Time|70~Decay Time|71~Sustain Level|72~Release Time|73~Frequency|74~Resonance|75~Filter Type|76|0-2~Env.Depth|77|||c~Env.Delay|91~Key Tracking|92|0-100~Base|26~Width|27~BW Routing|27|0-1~Env.Reset|111|0-1"],
			["Filter: Comb-", "Attack Time|70~Decay Time|71~Sustain Level|72~Release Time|73~Frequency|74~Feedback|75~Lowpass Filter|76~Env.Depth|77|||c~Env.Delay|91~Key Tracking|92|0-100~Base|26~Width|27~BW Routing|27|0-1~Env.Reset|111|0-1"],
			["Filter: Comb+", "Attack Time|70~Decay Time|71~Sustain Level|72~Release Time|73~Frequency|74~Feedback|75~Lowpass Filter|76~Env.Depth|77|||c~Env.Delay|91~Key Tracking|92|0-100~Base|26~Width|27~BW Routing|27|0-1~Env.Reset|111|0-1"],
			["Filter: Equalizer", "Attack Time|70~Decay Time|71~Sustain Level|72~Release Time|73~Frequency|74~Gain|75|||c~Q|76~Env.Depth|77|||c~Env.Delay|91~Key Tracking|92|0-100~Base|26~Width|27~BW Routing|27|0-1~Env.Reset|111|0-1"],
			["Amp", "Attack Time|79~Hold Time|80~Decay Time|81~Sustain Level|82~Release Time|83~Env.Reset|88|0-1~Mode|87|0-1~Pan|90|||c~Volume|89"],
			["FX", "Track: Bit Reduction|54~Track: Overdrive|57~Track: Sample-Rate Redux|55~Track: SRR Routing|56|0-1~Track: Delay Send|84~Track: Reverb Send|85~Track: Chorus Send|12~Track: Overdrive Routing|25|0-1~Delay: Delay Time|21~Delay: Pingpong|22|0-1~Delay: Stereo Width|23|||c~Delay: Feedback|24~Delay: Highpass Filter|25~Delay: Lowpass Filter|26~Delay: Reverb Send|27~Delay: Mix Volume|28~Reverb: Predelay|29~Reverb: Decay Time|30~Reverb: Shelving Freq|31~Reverb: Shelving Gain|89~Reverb: Highpass Filter|90~Reverb: Lowpass Filter|91~Reverb: Mix Volume|92~Chorus: Depth|16~Chorus: Speed|9~Chorus: High Pass Filter|70~Chorus: Width|71~Chorus: Delay Send|12~Chorus: Reverb Send|13~Chorus: Mix Volume|14"],
			["Mod", "LFO 1: Speed|102|||c~LFO 1: Multiplier|103|0-23~LFO 1: Fade In/Out|104|||c~LFO 1: Destination|105~LFO 1: Waveform|106|0-6~LFO 1: Start Phase|107~LFO 1: Trig Mode|108|0-4~LFO 1: Depth|109|||c~LFO 2: Speed|112|||c~LFO 2: Multiplier|113|0-23~LFO 2: Fade In/Out|114|||c~LFO 2: Destination|115~LFO 2: Waveform|116|0-6~LFO 2: Start Phase|117~LFO 2: Trig Mode|118|0-4~LFO 2: Depth|119|||c~LFO 3: Speed|78|||c~LFO 3: Multiplier|52|0-23~LFO 3: Fade In/Out|53|||c~LFO 3: Destination|28~LFO 3: Waveform|29|0-6~LFO 3: Start Phase|30~LFO 3: Trig Mode|31|0-4~LFO 3: Depth|86|||c"],
			["Mixer", "Compressor: Threshold|111~Compressor: Attack Time|112~Compressor: Release Time|113~Compressor: Makeup Gain|114~Compressor: Pattern Volume|119~Compressor: Ratio|115|0-7~Compressor: Sidechain Source|116~Compressor: Sidechain Filter|117|||c~Compressor: Dry/Wet Mix|118~External Mixer: Dual Mono|82|0-1~External Mixer: Input L Level|72~External Mixer: Input L Pan|74|||c~External Mixer: Input L Delay Send|78~External Mixer: Input L Reverb Send|80~External Mixer: Input L Chorus Send|76~External Mixer: Input R Level|73~External Mixer: Input R Pan|75|||c~External Mixer: Input R Delay Send|79~External Mixer: Input R Reverb Send|81~External Mixer: Input R Chorus Send|77~External Mixer: Input L R Level|72~External Mixer: Input L R Balance|74|||c~External Mixer: Input L R Delay Send|78~External Mixer: Input L R Reverb Send|80~External Mixer: Input L R Chorus Send|76"],
			["MIDI", "CC Value 1|70~CC Value 2|71~CC Value 3|72~CC Value 4|73~CC Value 5|74~CC Value 6|75~CC Value 7|76~CC Value 8|77~CC Value 9|60||1~CC Value 10|61||1~CC Value 11|62||1~CC Value 12|63||1~CC Value 13|64||1~CC Value 14|65||1~CC Value 15|66||1~CC Value 16|67||1"],
			["Euclidean", "Pulse Gen 1|8|0-16|3~Pulse Gen 2|9|0-16|3~Euclidean Mode|14|0-1|3~Rotation Gen 1|11||3|c~Rotation Gen 2|12||3|c~Track Rotation|13||3|c~Boolean Operator|10|0-3|3"],
			["Misc", "Pattern Mute|110|0-1~Sample Slot|19~Sample Bank|24|0-7~Master Overdrive|17"]
		]
	],
	[
		"Digitakt",
		8,
		[
			["Track parameters", "Solo|93~Global mute|94~Pattern Mute|110~Track level|95"],
			["Trig parameters", "Trig note|3~Trig velocity|4~Trig length|5~Filter trig|13~LFO trig|14"],
			["Source parameters", "Source tune|16~Source play mode|17~Source bit reduction|18~Source sample slot|19~Source start|20~Source length|21~Source loop position|22~Source sample level|23"],
			["Filter parameters", "Filter frequency|74~Resonance|75~Filter type|76~Filter attack time|70~Filter decay time|71~Filter sustain level|72~Filter release time|73~Filter env depth|77"],
			["Amp parameters", "Amp attack time|78~Amp hold time|79~Amp decay time|80~Amp overdrive|81~Amp delay send|82~Amp reverb send|83~Amp pan|10~Amp volume|7"],
			["LFO parameters", "LFO speed|102~LFO multiplier|103~LFO fade in/out|104~LFO destination|105~LFO waveform|106~LFO start phase|107~LFO trig mode|108~LFO depth|109"],
			["FX parameters - delay", "FX delay time|85~FX pingpong|86~FX stereo width|87~FX feedback|88~FX highpass filter|89~FX lowpass filter|90~FX reverb send|91~FX mix volume|92"],
			["FX parameters - reverb", "FX reverb predelay|24~FX reverb decay time|25~FX reverb shelving freq|2~FX reverb shelving gain|27~FX reverb highpass filter|28~FX reverb lowpass filter|29~FX reverb mix volume|31"]
		]
	],
	[
		"Digitone II",
		16,
		[
			["Track", "Mute|94|0-1~Track level|95~Machine Type|106|0-3|1"],
			["Trig", "Note|3~Velocity|4|1-127~Length|5~LFO Trig|14|0-1~Filter Trig|13|0-1~Portamento Time|9~Portamento Enabled|65|0-1~Retrig|1|0-1|1~Retrig Velocity Fade|2||1|c~Retrig Length|3||1~Retrig Rate|4|0-16|1"],
			["Synth: Generic", "Page 1: Parameter A|40~Page 1: Parameter B|41~Page 1: Parameter C|42~Page 1: Parameter D|43~Page 1: Parameter E|44~Page 1: Parameter F|45~Page 1: Parameter G|46~Page 1: Parameter H|47~Page 2: Parameter A|48~Page 2: Parameter B|49~Page 2: Parameter C|50~Page 2: Parameter D|51~Page 2: Parameter E|52~Page 2: Parameter F|53~Page 2: Parameter G|54~Page 2: Parameter H|55~Page 3: Parameter A|56~Page 3: Parameter B|57~Page 3: Parameter C|58~Page 3: Parameter D|59~Page 3: Parameter E|60~Page 3: Parameter F|61~Page 3: Parameter G|62~Page 3: Parameter H|63~Page 4: Parameter A|70~Page 4: Parameter B|71~Page 4: Parameter C|72~Page 4: Parameter D|73~Page 4: Parameter E|74~Page 4: Parameter F|75~Page 4: Parameter G|76~Page 4: Parameter H|77"],
			["Synth: FM Tone", "FM Tone 1: Algorithm|40|0-7~FM Tone 1: Ratio C|41|0-18~FM Tone 1: Ratio A|42|0-35~FM Tone 1: Ratio B|43|0-2~FM Tone 1: Harmonics|44|37-89~FM Tone 1: Detune|45~FM Tone 1: Feedback|46~FM Tone 1: Mix|47|||c~FM Tone 2: A Env Attack|48~FM Tone 2: A Env Decay|49~FM Tone 2: A Env End|50~FM Tone 2: A Level|51~FM Tone 2: B Env Attack|52~FM Tone 2: B Env Decay|53~FM Tone 2: B Env End|54~FM Tone 2: B Level|55~FM Tone 3: A Delay|56~FM Tone 3: A Trig|57|0-1~FM Tone 3: A Env Reset|58|0-1~FM Tone 3: Phase Reset|59|0-4~FM Tone 3: B Delay|60~FM Tone 3: B Trig|61|0-1~FM Tone 3: B Env Reset|62|0-1~FM Tone 4: Ratio C Offset|70|||c~FM Tone 4: Ratio A Offset|71|||c~FM Tone 4: Ratio B1 Offset|72|||c~FM Tone 4: Ratio B2 Offset|73|||c~FM Tone 4: Key Tracking A|75~FM Tone 4: Key Tracking B1|76~FM Tone 4: Key Tracking B2|77"],
			["Synth: FM Drum", "FM Drum 1: Tune|40|4-124||c~FM Drum 1: Sweep Time|41~FM Drum 1: Sweep Depth|42~FM Drum 1: Algorithm|43|0-6~FM Drum 1: Operator C Wave|44~FM Drum 1: Operator AB Wave|45~FM Drum 1: Feedback|46~FM Drum 1: Wave Fold|47~FM Drum 2: Ratio A|48~FM Drum 2: Decay A|49~FM Drum 2: End A|50~FM Drum 2: Mod A|51~FM Drum 2: Ratio B|52~FM Drum 2: Decay B|53~FM Drum 2: End B|54~FM Drum 2: Mod B|55~FM Drum 3: Body Hold|56~FM Drum 3: Body Decay|57~FM Drum 3: Op C Phase|58|0-91~FM Drum 3: Body Level|59~FM Drum 3: Noise Reset|62|0-1~FM Drum 3: Noise Ring Mod|63|0-1~FM Drum 4: Noise Hold|70~FM Drum 4: Noise Decay|71~FM Drum 4: Drum Transient|72|0-124~FM Drum 4: Transient Level|73~FM Drum 4: Noise Base|74~FM Drum 4: Noise Width|75~FM Drum 4: Noise Grain|76~FM Drum 4: Noise Level|77"],
			["Synth: Wavetone", "Wavetone 1: Osc1 Tune|40|4-124||c~Wavetone 1: Osc1 Waveform|41|0-120~Wavetone 1: Osc1 Phase Dist|42|0-100~Wavetone 1: Osc1 Level|43~Wavetone 1: Osc2 Tune|44|4-124||c~Wavetone 1: Osc2 Waveform|45|0-120~Wavetone 1: Osc2 Phase Dist|46|0-100~Wavetone 1: Osc2 Level|47~Wavetone 2: Osc1 Lin Offset|48|0-100||c~Wavetone 2: Osc1 Wave Table|49|0-1~Wavetone 2: Osc Mod|50|0-3~Wavetone 2: Osc Phase Reset|51|0-2~Wavetone 2: Osc2 Lin Offset|52|0-100||c~Wavetone 2: Osc2 Wave Table|53|0-1~Wavetone 2: Osc Drift|55~Wavetone 3: Noise Attack|56~Wavetone 3: Noise Hold Time|57~Wavetone 3: Noise Decay|58~Wavetone 3: Noise Level|59~Wavetone 3: Noise Filt Base|60~Wavetone 3: Noise Filt Width|61~Wavetone 3: Noise Type|62|0-2~Wavetone 3: Noise Character|63"],
			["Synth: Swarmer", "Tune|40|4-124||c~Swarm Waveform|41|0-120~Swarm Detune|42~Swarm Mix|43~Main Octave|44|0-2~Main Waveform|45|0-120~Swarm Animation|46~Noise Modulation|47"],
			["Filter: Generic", "Attack Time|20~Decay Time|21~Sustain Level|22~Release Time|23~Frequency|16~Parameter F|17~Parameter G|18~Env. Depth|24|||c~Env. Delay|19~Key Tracking|26|0-100~Base|27~Width|28~Env. Reset|25|0-1"],
			["Filter: Multi-Mode", "Attack Time|20~Decay Time|21~Sustain Level|22~Release Time|23~Frequency|16~Resonance|17~Type|18~Env. Depth|24|||c~Env. Delay|19~Key Tracking|26|0-100~Base|27~Width|28~Env. Reset|25|0-1"],
			["Filter: Lowpass 4", "Attack Time|20~Decay Time|21~Sustain Level|22~Release Time|23~Frequency|16~Resonance|17~Env. Depth|24|||c~Env. Delay|19~Key Tracking|26|0-100~Base|27~Width|28~Env. Reset|25|0-1"],
			["Filter: Legacy LP/HP", "Attack Time|20~Decay Time|21~Sustain Level|22~Release Time|23~Frequency|16~Resonance|17~Type|18|0-2~Env. Depth|24|||c~Env. Delay|19~Key Tracking|26|0-100~Base|27~Width|28~Env. Reset|25|0-1"],
			["Filter: Comb-", "Attack Time|20~Decay Time|21~Sustain Level|22~Release Time|23~Frequency|16~Feedback|17~LPF|18~Env. Depth|24|||c~Env. Delay|19~Key Tracking|26|0-100~Base|27~Width|28~Env. Reset|25|0-1"],
			["Filter: Comb+", "Attack Time|20~Decay Time|21~Sustain Level|22~Release Time|23~Frequency|16~Feedback|17~LPF|18~Env. Depth|24|||c~Env. Delay|19~Key Tracking|26|0-100~Base|27~Width|28~Env. Reset|25|0-1"],
			["Filter: Equalizer", "Attack Time|20~Decay Time|21~Sustain Level|22~Release Time|23~Frequency|16~Gain|17|||c~Q|18~Env. Depth|24|||c~Env. Delay|19~Key Tracking|26|0-100~Base|27~Width|28~Env. Reset|25|0-1"],
			["Amp", "Attack Time|84~Hold Time|85~Decay Time|86~Sustain Level|87~Release Time|88~Env. Reset|92|0-1~Mode|91|0-1~Pan|89|||c~Volume|90"],
			["FX", "Track: Bit Reduction|78~Track: Overdrive|81~Track: Sample-Rate Redux|79~Track: SRR Routing|80|0-1~Track: Delay Send|30~Track: Reverb Send|31~Track: Chorus Send|29~Track: Overdrive Routing|82|0-1~Delay: Delay Time|21~Delay: Pingpong|22|0-1~Delay: Stereo Width|23|||c~Delay: Feedback|24~Delay: Highpass Filter|25~Delay: Lowpass Filter|26~Delay: Reverb Send|27~Delay: Mix Volume|28~Reverb: Predelay|29~Reverb: Decay Time|30~Reverb: Shelving Freq|31~Reverb: Shelving Gain|89~Reverb: Highpass Filter|90~Reverb: Lowpass Filter|91~Reverb: Mix Volume|92~Chorus: Depth|16~Chorus: Speed|9~Chorus: High Pass Filter|70~Chorus: Width|71~Chorus: Delay Send|12~Chorus: Reverb Send|13~Chorus: Mix Volume|14"],
			["Mod", "LFO 1: Speed|102|||c~LFO 1: Multiplier|103|0-23~LFO 1: Fade In/Out|104|||c~LFO 1: Destination|105~LFO 1: Waveform|106|0-6~LFO 1: Start Phase/Slew|107~LFO 1: Trig Mode|108|0-4~LFO 1: Depth|109|||c~LFO 2: Speed|111|||c~LFO 2: Multiplier|112|0-23~LFO 2: Fade In/Out|113|||c~LFO 2: Destination|114~LFO 2: Waveform|115|0-6~LFO 2: Start Phase/Slew|116~LFO 2: Trig Mode|117|0-4~LFO 2: Depth|118|||c~LFO 3: Speed|58||1|c~LFO 3: Multiplier|59|0-23|1~LFO 3: Fade In/Out|60||1|c~LFO 3: Destination|61||1~LFO 3: Waveform|62|0-6|1~LFO 3: Start Phase/Slew|70||1~LFO 3: Trig Mode|71|0-4|1~LFO 3: Depth|72||1|c"],
			["Mixer", "Compressor: Threshold|111~Compressor: Attack Time|112~Compressor: Release Time|113~Compressor: Makeup Gain|114~Compressor: Pattern Volume|119~Compressor: Ratio|115|0-7~Compressor: Sidechain Source|116~Compressor: Sidechain Filter|117|||c~Compressor: Dry/Wet Mix|118~External Mixer: Dual Mono|82|0-1~External Mixer: Input L Level|72~External Mixer: Input L Pan|74|||c~External Mixer: Input L Delay Send|78~External Mixer: Input L Reverb Send|80~External Mixer: Input L Chorus Send|76~External Mixer: Input R Level|73~External Mixer: Input R Pan|75|||c~External Mixer: Input R Delay Send|79~External Mixer: Input R Reverb Send|81~External Mixer: Input R Chorus Send|77~External Mixer: Input L R Level|72~External Mixer: Input L R Balance|74|||c~External Mixer: Input L R Delay Send|78~External Mixer: Input L R Reverb Send|80~External Mixer: Input L R Chorus Send|76"],
			["MIDI", "CC Value 1|70~CC Value 2|71~CC Value 3|72~CC Value 4|73~CC Value 5|74~CC Value 6|75~CC Value 7|76~CC Value 8|77~CC Value 9|78~CC Value 10|79~CC Value 11|80~CC Value 12|81~CC Value 13|82~CC Value 14|83~CC Value 15|84~CC Value 16|85"],
			["Euclidean", "Pulse Gen 1|8|0-16|3~Pulse Gen 2|9|0-16|3~Euclidean Mode|14|0-1|3~Rotation Gen 1|11||3|c~Rotation Gen 2|12||3|c~Track Rotation|13||3|c~Boolean Operator|10|0-3|3"],
			["Misc", "Pattern Mute|110|0-1~Master Overdrive|17~Master Overdrive|17"]
		]
	],
	[
		"Digitone",
		8,
		[
			["Track parameters", "Mute|94~Track level|95"],
			["Trig parameters", "Root|3~Velocity|4~Length|5~Filter trig|13~LFO trig|14~Protamento time|15~Portamento on|16"],
			["FM parameters (syn 1)", "Algorithm|90~Ratio C|91~Ratio A|92~Ratio B|16~Harmonics|17~Detune|18~Feedback|19~Mix|20|||c~Ratio C offset|95||1~Ratio A offset|96||1~Ratio B1 offset|97||1~Ratio B2 offset|98||1"],
			["FM parameters (syn 2)", "A env attack|75~A env decay|76~A env end|77~A level|78~B env attack|79~B env decay|80~B env end|81~B level|82~A delay|83~A trig|84~A env reset|85~B delay|86~B trig|87~B env reset|88~Phase reset|89"],
			["Filter parameters", "Filter frequency|23~Resonance|24~Filter type|74~Attack time|70~Decay time|71~Sustain level|72~Release time|73~Env depth|25~Env delay|43~Base|26~Width|27"],
			["Amp parameters", "Attack time|104~Decay time|105~Sustain level|106~Release time|107~Drive|9~Pan|10|||c~Volume|7~Chorus send|12~Delay send|13~Reverb send|14~Amp env reset|102"],
			["LFO parameters", "Speed LFO 1|28~Multiplier LFO 1|108~Fade in/out LFO 1|109~Destination LFO 1|110~Waveform LFO 1|111~Start phase LFO 1|112~Trig mode LFO 1|113~Depth LFO 1|29~Speed LFO 2|30~Multiplier LFO 2|114~Fade in/out LFO 2|115~Destination LFO 2|116~Waveform LFO 2|117~Start phase LFO 2|118~Trig mode LFO 2|119~Depth LFO 2|31"],
			["MIDI track parameters", "CC val 1|70~CC val 2|71~CC val 3|72~CC val 4|73~CC val 5|74~CC val 6|75~CC val 7|76~CC val 8|77"],
			["FX parameters", "Depth|3~Speed|9~High-pass|70~Width|71~Delay send|12~Reverb send|13~Mix volume|14"],
			["Delay", "Delay time|15~Pingpong|16|||c~Stereo width|17~Feedback|18~Highpass filter|72~Lowpass filter|73~Reverb send|19~Mix volume|20"],
			["Reverb", "Predelay|21~Decay time|74~Shelving freq|75~Shelving gain|22~Highpass filter|76~Lowpass filter|77~Mix volume|23"],
			["Master", "Master overdrive|29~Dual mono|83~Input L volume|24~Input R volume|25~Pan L|78~Pan R|79~Chorus send L|26~Chorus send R|30~Delay send L|27~Delay send R|31~Reverb send L|28~Reverb send R|82~Chorus send L/R|26~Delay send L/R|27~Reverb send L/R|28~Pattern volume|29~Pattern volume|95"],
			["Misc parameters", "Pattern mute|104||1~Sustain|64~Sostenuto|66"]
		]
	],
	[
		"Syntakt",
		12,
		[
			["Track", "Mute|94|0-1~Level|95~Solo|93|0-1~Machine Type|15|0-44"],
			["Trig", "Note|3~Velocity|4|1-127~Length|5~Filter|13|0-1~LFO|14|0-1~Portamento Time|9~Portamento On/Off|65|0-1"],
			["Euclidean", "Pulse Generator 1|51|0-64~Pulse Generator 2|52|0-64~Boolean Operator|57|0-3~Rotation Generator 1|54|0-126||c~Rotation Generator 2|55|0-126||c~Track Rotation|56|0-126||c~On/Off|53|0-1"],
			["Filter", "Frequency|74~Resonance|75~Type|76|0-7~Attack Time|70~Decay Time|71~Sustain Level|72~Release Time|73~Envelope Depth|77|||c~Envelope Delay|78~Envelope Reset|111|0-1~Base|26~Width|27"],
			["Amp", "Attack Time|79~Hold Time|80~Decay Time|81~Sustain Level|82~Release Time|83~Delay Send|84~Reverb Send|85~Pan|10|||c~Volume|7~Pre/Post FX|86|0-1~Mode|87|0-1~Envelope Reset|88|0-1"],
			["LFO", "LFO1: Speed|102|||c~LFO1: Multiplier|103|0-23~LFO1: Fade In/Out|104|||c~LFO1: Destination|105~LFO1: Waveform|106|0-6~LFO1: Start Phase|107~LFO1: Trig Mode|108|0-4~LFO1: Depth|109|||c~LFO2: Speed|112|||c~LFO2: Multiplier|113|0-23~LFO2: Fade In/Out|114|||c~LFO2: Destination|115~LFO2: Waveform|116|0-6~LFO2: Start Phase|117~LFO2: Trig Mode|118|0-4~LFO2: Depth|119|||c"],
			["FX: Delay", "Time|21~Pingpong|22|0-1~Stereo Width|23|||c~Feedback|24~Highpass Filter|25~Lowpass Filter|26~Reverb Send|27~Mix Volume|28"],
			["FX: Reverb", "Predelay|29~Decay Time|30~Shelving Frequency|31~Shelving Gain|89~Highpass Filter|90~Lowpass Filter|91~Mix Volume|92"],
			["FX: External Mixer", "LR|16~Balance|17|||c~Delay Send|18~Reverb Send|19~FX Routing|20|0-1"],
			["Pattern", "Mute|110|0-1"],
			["Misc", "Sustain|64~Sostenuto|66"],
			["Analog FX: Synth", "Drive|15"],
			["Analog FX: Filter", "Frequency|70~Resonance|71~Type|72|0-7~Attack Time|75~Decay Time|76~Sustain Level|77~Release Time|78~Envelope Depth|73~Envelope Delay|74~Pan|93|||c~Envelope Reset|111|0-1"],
			["Analog FX: Amp", "Attack Time|79~Hold Time|80~Decay Time|81~Sustain Level|82~Release Time|83~Delay Send|84~Reverb Send|85~Pan|10|||c~Volume|7~Envelope Depth|86~Mode|87|0-2~Envelope Reset|88|0-1"],
			["Synth: General", "Data entry knob A|17~Data entry knob B|18~Data entry knob C|19~Data entry knob D|20~Data entry knob E|21~Data entry knob F|22~Data entry knob G|23~Data entry knob H|24"],
			["Synth: BD Modern", "Tune|17|40-88||c~Pitch Sweep|18~Punch|19|0-1~Decay|20~Square Modulation|21~Triangle Modulation|22~Modulation Envelope|23~Overdrive|24"],
			["Synth: BD Hard", "Tune|17|40-88||c~Sweep Time|18~Snap Amount|19~Decay|20~Waveform|21|0-2~Hold Time|22~Tick Level|23~Overdrive|24"],
			["Synth: BD Classic", "Tune|17|40-88||c~Sweep Time|18~Sweep Depth|19~Decay|20~Waveform|21|0-2~Hold Time|22~Transient|23|0-55~Overdrive|24"],
			["Synth: BD FM", "Tune|17|40-88||c~Sweep Time|18~FM Decay|19~Decay|20~FM Tune|21|||c~FM Sweep Time|22~FM Amount|23~Overdrive|24"],
			["Synth: BD Plastic", "Tune|17|40-88||c~Sweep Time|18~Sweep Depth|19~Decay|20~Modulation Type|21|0-1~Modulation Level|22~Tick Level|23~Overdrive|24"],
			["Synth: BD Silky", "Tune|17|40-88||c~Sweep Time|18~Sweep Depth|19~Decay|20~Dust Level|21~Hold Time|22~VCO Click|23~Overdrive|24"],
			["Synth: BD Sharp", "Tune|17|40-88||c~Sweep Time|18~Sweep Depth|19~Decay|20~Waveform|21|0-11~Hold Time|22~Tick Level|23~Overdrive|24"],
			["Synth: BD Acoustic", "Tune|17|40-88||c~Sweep Time|18~Sweep Depth|19~Decay|20~Hold Time|21~Impact|22~Waveform|23|0-11~Overdrive|24"],
			["Synth: SD Basic", "Tune|17|40-88||c~Pitch Sweep|18~Punch|19|0-1~Decay|20~Inharmonicity|21~Modulation Feedback|22~Modulation Envelope|23~Overdrive|24"],
			["Synth: SD Vintage", "Tune|17|40-88||c~Pitch Sweep|18~Punch|19|0-1~Decay|20~Inharmonicity|21~Frequency Complexity|22~Modulation Envelope|23~Overdrive|24"],
			["Synth: SD Hard", "Tune|17|40-88||c~Sweep Time|18~Sweep Depth|19~Decay|20~Tick Level|21~Noise Decay|22~Noise Level|23~Overdrive|24"],
			["Synth: SD Classic", "Tune|17|40-88||c~Detune|18~Osc Balance|19~Decay|20~Snap Amount|21~Noise Decay|22~Noise Level|23~Overdrive|24"],
			["Synth: SD FM", "Tune|17|40-88||c~FM Tune|18|||c~FM Decay Time|19~Decay|20~FM Amount|21~Noise Decay|22~Noise Level|23~Overdrive|24"],
			["Synth: SD Natural", "Tune|17|40-88||c~Noise Decay|18~Noise Balance|19~Decay Time|20~Noise HPF Frequency|21~Noise LPF Frequency|22~Noise LPF Resonance|23~Overdrive|24"],
			["Synth: SD Acoustic", "Tune|17|40-88||c~Noise Decay|18~Noise Level|19~Body Decay|20~Hold Time|21~Impact|22~Sweep Depth|23~Overdrive|24"],
			["Synth: RS Hard", "Tune|17|40-88||c~Sweep Time|18~Sweep Depth|19~Decay|20~Tick Level|22~Noise Level|23~Overdrive|24"],
			["Synth: RS Classic", "Tune Osc1|17|40-88||c~Tune Osc2|18|32-96||c~Osc Balance|19~Decay|20~Tick Level|22~Noise Level|23~Overdrive|24"],
			["Synth: PC Carbon", "Tune|17|40-88||c~Pitch Sweep|18~Punch|19|0-1~Decay|20~Inharmonicity|21~Modulation|22~Modulation Envelope|23~Overdrive|24"],
			["Synth: CP Vintage", "Tune|17|40-88||c~Spacing/Crunch|18~Punch|19|0-1~Decay|20~Balance|21~Body Character|22~Body Envelope|23~Overdrive|24"],
			["Synth: CY Alloy", "Tune|17|40-88||c~Shimmer|18~Punch|19|0-1~Decay|20~Radio|21~Modulation|22~Modulation Envelope|23~Overdrive|24"],
			["Synth: CH Classic", "Tune|17|40-88||c~Decay|20~Noise Level|23|||c~Overdrive|24"],
			["Synth: OH Classic", "Tune|17|40-88||c~Decay|20~Noise Level|23|||c~Overdrive|24"],
			["Synth: CH Metallic", "Tune|17|40-88||c~Decay|20~Overdrive|24"],
			["Synth: OH Metallic", "Tune|17|40-88||c~Decay|20~Overdrive|24"],
			["Synth: HH Basic", "Tune|17|||c~Tone|18|||c~Transient Decay|19~Decay|20~Osc Reset|23|0-1~Overdrive|24"],
			["Synth: HH Lab", "Osc 1 Frequency|17~Decay|20~Osc 2 Frequency|18~Osc 3 Frequency|19~Osc 4 Frequency|21~Osc 5 Frequency|22~Osc 6 Frequency|23~Overdrive|24"],
			["Synth: CY Classic", "Tune|17|40-88||c~Tone|18|||c~Decay|20~Noise Color|23|||c~Overdrive|24"],
			["Synth: CY Metallic", "Tune|17|40-88||c~Tone|18|||c~Transient Decay|19~Decay|20~Overdrive|24"],
			["Synth: CY Ride", "Tune|17|40-88||c~Cymbal Type|18|0-3~Hit Decay|19~Decay|20~Hit|21~Timbral Level|22~Wash Level|23~Overdrive|24"],
			["Synth: CB Classic", "Tune|17|40-88||c~Decay|20~Detune|21~Overdrive|24"],
			["Synth: CB Metallic", "Tune|17|40-88||c~Decay|20~Detune|21~Overdrive|24"],
			["Synth: SY Bits", "Tune|17|40-88||c~Osc 2 Detune|18|40-88||c~Balance|19~Decay|20~Wave|21~Sample Rate Reduction|22~Bit Reduction|23~Overdrive|24"],
			["Synth: SY Chord", "Tune|17|40-88||c~Wave Sweep|18~Punch|19|0-1~Decay|20~Type|21|0-37~Chord/Osc Balance|22~Filter Envelope|23~Overdrive|24"],
			["Synth: SY Tone", "Tune|17|40-88||c~Ratio|18~Punch|19|0-1~Decay|20~Feedback|21~Modulation|22~Modulation Envelope|23~Overdrive|24"],
			["Synth: SY Toy", "Tune|17|40-88||c~Form|18~Punch|19|0-1~Decay|20~Impact|21~Brightness|22~Partial Decay|23~Overdrive|24"],
			["Synth: SP Twinshot", "Tune 1|17|40-88||c~Sample 1|18|0-63~Filter 1|19~Decay 1|20~Tune 2|21|40-88||c~Sample 2|22|0-63~Mix|23|||c~Overdrive|24"],
			["Synth: SY Swarm", "Tune|17|40-88||c~Detune|18~Mix|19~Decay|20~Noise Modulation|21~Detune Animation|22~Fundamental Sub|23|0-2~Overdrive|24"],
			["Synth: SY Dual VCO", "Osc 1 Tune|17|40-88||c~Osc 2 Detune|18|48-80||c~Osc 1 Decay|19~Osc 2 Decay|20~Osc Config|21|0-79~Bend|22|||c~Balance|23~Overdrive|24"],
			["Synth: SY Raw", "Osc 1 Tune|17|40-88||c~Detune|18|48-80||c~Osc 2 Level|19~Osc 2 Decay|20~Osc 1 Wave|21|0-5~Osc 2 Wave|22|0-6~Noise Level|23~Overdrive|24"],
			["Synth: SY Chip", "Tune|17|40-88||c~Waveform|18~Speed|19|0-65~Decay|20~Offset 2|21|40-88||c~Offset 3|22|40-88||c~Offset 4|23|40-88||c~Overdrive|24"],
			["Synth: UT Noise", "Sweep Depth|17|||c~Sweep Time|18|||c~Attack|19~Decay|20~Noise HPF Frequency|21~Noise LPF Frequency|22~Noise LPF Resonance|23~Level|24"],
			["Synth: UT Impulse", "Attack|19~Decay|20~Polarity|23|0-1~Level|24"],
			["MIDI", "CC1 Value|70~CC2 Value|71~CC3 Value|72~CC4 Value|73~CC5 Value|74~CC6 Value|75~CC7 Value|76~CC8 Value|77"]
		]
	],
	[
		"Tonverk",
		16,
		[
			["Track", "Global Mute|94~Level|95"],
			["Audio Track: Trig", "Note|3~Velocity|4~Note Length|5~Retrig Enabled|42||0~Retrig Time|43||0~Retrig Velocity|44||0|c~Portamento Time|9|||c~Portamento Enabled|65"],
			["Audio Track: Source", "Parameter A|16~Parameter B|17~Parameter C|18~Parameter D|19~Parameter E|20~Parameter F|21~Parameter G|22~Parameter H|23"],
			["Machine: Single Player", "Tune|16|||c~Play Mode|17~Loop Crossfade|18~Sample Slot|19~Start|20~Loop Start|21~Loop End|22~End|23"],
			["Machine: Multi Player", "Tune|16|||c~Level|20~Vibrato Depth|21~Vibrato Speed|22~Vibrato Fade|23"],
			["Machine: Grainer", "Tune|16|||c~Density|17~Size|18~Sample Slot|19~Position|20~Scan|21|||c~Spread|22~Pan|23~Grain Amount|24~Direction|25|||c~Window Fade|26~Window Shape|27~Play Mode|30"],
			["Machine: Wavefinder", "Wavefinder Osc 1: Tune|16|||c~Wavefinder Osc 1: Level|17~Wavefinder Osc 1: Position|18~Wavefinder Osc 1: Wavetable Slot|19~Wavefinder Osc 1: Speed|20~Wavefinder Osc 1: Animate Level|21~Wavefinder Osc 1: Animate Position|22|||c~Wavefinder Osc 1: Animate Shape|23~Wavefinder Osc 2: Detune|24|||c~Wavefinder Osc 2: Level|25~Wavefinder Osc 2: Position|26~Wavefinder Osc 2: Wavetable Slot|27~Wavefinder Osc 2: Speed|28~Wavefinder Osc 2: Animate Level|29~Wavefinder Osc 2: Animate Position|30|||c~Wavefinder Osc 2: Animate Shape|31"],
			["Audio Track: Filter", "Parameter A|70~Parameter B|71~Parameter C|72~Parameter D|73~Parameter E|74~Parameter F|75~Parameter G|76~Parameter H|77~Base|78~Width|79~Env Reset|45||0~Env Delay|46||0~Key Tracking|47||0"],
			["Audio Track: Amp", "Attack|83~Hold|84~Decay|85~Sustain|86~Release|87~Overdrive|88~Pan|10|||c~Volume|89~Mode|48||0~Reset|49||0"],
			["Audio Track: FX", "FX: Send 1 Amount|44~FX: Send 2 Amount|45~FX: Send 3 Amount|46~FX: Routing Destination|47~FX 1: Parameter A|48~FX 1: Parameter B|49~FX 1: Parameter C|50~FX 1: Parameter D|51~FX 1: Parameter E|52~FX 1: Parameter F|53~FX 1: Parameter G|54~FX 1: Parameter H|55~FX 2: Parameter A|56~FX 2: Parameter B|57~FX 2: Parameter C|58~FX 2: Parameter D|59~FX 2: Parameter E|60~FX 2: Parameter F|61~FX 2: Parameter G|62~FX 2: Parameter H|63"],
			["Audio Track: Mod", "Voice LFO 1: Speed|102|||c~Voice LFO 1: Multiplier|103~Voice LFO 1: Fade|3||0|c~Voice LFO 1: Waveform|5||0~Voice LFO 1: Start Phase/Smoothing|6||0~Voice LFO 1: Mode|7||0~Voice LFO 1: Depth|104|||c~Voice LFO 2: Speed|105|||c~Voice LFO 2: Multiplier|106~Voice LFO 2: Fade|11||0|c~Voice LFO 2: Waveform|13||0~Voice LFO 2: Start Phase/Smoothing|14||0~Voice LFO 2: Mode|15||0~Voice LFO 2: Depth|107|||c~Mod Env: Attack|17||0~Mod Env: Decay|18||0~Mod Env: Sustain|19||0~Mod Env: Release|20||0~Mod Env: Reset|21||0~Mod Env: Delay|22||0~Mod Env: Depth|110|||c~FX LFO 1: Speed|111|||c~FX LFO 1: Multiplier|112~FX LFO 1: Fade|28||0|c~FX LFO 1: Waveform|30||0~FX LFO 1: Start Phase/Smoothing|31||0~FX LFO 1: Mode|32||0~FX LFO 1: Depth|113|||c~FX LFO 2: Speed|114|||c~FX LFO 2: Multiplier|115~FX LFO 2: Fade|36||0|c~FX LFO 2: Waveform|38||0~FX LFO 2: Start Phase/Smoothing|39||0~FX LFO 2: Mode|40||0~FX LFO 2: Depth|116|||c"],
			["Audio Track: Subtrack 1", "Source: Tune|16||1|c~Source: Play Mode|17||1~Source: Start|20||1~Source: Length|21||1~Source: Loop Start|22||1~Filter: Attack|70||1~Filter: Decay|71||1~Filter: Sustain|72||1~Filter: Release|73||1~Filter: Frequency|74||1~Filter: Resonance|75||1~Filter: Type|76||1~Filter: Env Depth|77||1|c~Filter: Env Delay|46||1~Filter: Base|78||1~Filter: Width|79||1~Filter: Frequency Spread|80||1~Filter: Env Reset|45||1~Amp: Attack|83||1~Amp: Hold|84||1~Amp: Decay|85||1~Amp: Sustain|86||1~Amp: Release|87||1~Amp: Overdrive|88||1~Amp: Pan|10||1|c~Amp: Volume|89||1~Amp: Mode|48||1~Amp: Env Reset|49||1~Subtrack LFO 1: Speed|102||1|c~Subtrack LFO 1: Multiplier|103||1~Subtrack LFO 1: Fade|104||1|c~Subtrack LFO 1: Waveform|106||1~Subtrack LFO 1: Start Phase/Smoothing|107||1~Subtrack LFO 1: Mode|108||1~Subtrack LFO 1: Depth|109||1|c~Subtrack LFO 2: Speed|110||1|c~Subtrack LFO 2: Multiplier|111||1~Subtrack LFO 2: Fade|112||1|c~Subtrack LFO 2: Waveform|114||1~Subtrack LFO 2: Start Phase/Smoothing|115||1~Subtrack LFO 2: Mode|116||1~Subtrack LFO 2: Depth|117||1|c~Subtrack Mod Env: Attack|118||1~Subtrack Mod Env: Decay|119||1~Subtrack Mod Env: Sustain|120||1~Subtrack Mod Env: Release|121||1~Subtrack Mod Env: Reset|122||1~Subtrack Mod Env: Delay|123||1~Subtrack Mod Env: Depth|125||1|c"],
			["Audio Track: Subtrack 2", "Source: Tune|16||2|c~Source: Play Mode|17||2~Source: Start|20||2~Source: Length|21||2~Source: Loop Start|22||2~Filter: Attack|70||2~Filter: Decay|71||2~Filter: Sustain|72||2~Filter: Release|73||2~Filter: Frequency|74||2~Filter: Resonance|75||2~Filter: Type|76||2~Filter: Env Depth|77||2|c~Filter: Env Delay|46||2~Filter: Base|78||2~Filter: Width|79||2~Filter: Frequency Spread|80||2~Filter: Env Reset|45||2~Amp: Attack|83||2~Amp: Hold|84||2~Amp: Decay|85||2~Amp: Sustain|86||2~Amp: Release|87||2~Amp: Overdrive|88||2~Amp: Pan|10||2|c~Amp: Volume|89||2~Amp: Mode|48||2~Amp: Env Reset|49||2~Subtrack LFO 1: Speed|102||2|c~Subtrack LFO 1: Multiplier|103||2~Subtrack LFO 1: Fade|104||2|c~Subtrack LFO 1: Waveform|106||2~Subtrack LFO 1: Start Phase/Smoothing|107||2~Subtrack LFO 1: Mode|108||2~Subtrack LFO 1: Depth|109||2|c~Subtrack LFO 2: Speed|110||2|c~Subtrack LFO 2: Multiplier|111||2~Subtrack LFO 2: Fade|112||2|c~Subtrack LFO 2: Waveform|114||2~Subtrack LFO 2: Start Phase/Smoothing|115||2~Subtrack LFO 2: Mode|116||2~Subtrack LFO 2: Depth|117||2|c~Subtrack Mod Env: Attack|118||2~Subtrack Mod Env: Decay|119||2~Subtrack Mod Env: Sustain|120||2~Subtrack Mod Env: Release|121||2~Subtrack Mod Env: Reset|122||2~Subtrack Mod Env: Delay|123||2~Subtrack Mod Env: Depth|125||2|c"],
			["Audio Track: Subtrack 3", "Source: Tune|16||3|c~Source: Play Mode|17||3~Source: Start|20||3~Source: Length|21||3~Source: Loop Start|22||3~Filter: Attack|70||3~Filter: Decay|71||3~Filter: Sustain|72||3~Filter: Release|73||3~Filter: Frequency|74||3~Filter: Resonance|75||3~Filter: Type|76||3~Filter: Env Depth|77||3|c~Filter: Env Delay|46||3~Filter: Base|78||3~Filter: Width|79||3~Filter: Frequency Spread|80||3~Filter: Env Reset|45||3~Amp: Attack|83||3~Amp: Hold|84||3~Amp: Decay|85||3~Amp: Sustain|86||3~Amp: Release|87||3~Amp: Overdrive|88||3~Amp: Pan|10||3|c~Amp: Volume|89||3~Amp: Mode|48||3~Amp: Env Reset|49||3~Subtrack LFO 1: Speed|102||3|c~Subtrack LFO 1: Multiplier|103||3~Subtrack LFO 1: Fade|104||3|c~Subtrack LFO 1: Waveform|106||3~Subtrack LFO 1: Start Phase/Smoothing|107||3~Subtrack LFO 1: Mode|108||3~Subtrack LFO 1: Depth|109||3|c~Subtrack LFO 2: Speed|110||3|c~Subtrack LFO 2: Multiplier|111||3~Subtrack LFO 2: Fade|112||3|c~Subtrack LFO 2: Waveform|114||3~Subtrack LFO 2: Start Phase/Smoothing|115||3~Subtrack LFO 2: Mode|116||3~Subtrack LFO 2: Depth|117||3|c~Subtrack Mod Env: Attack|118||3~Subtrack Mod Env: Decay|119||3~Subtrack Mod Env: Sustain|120||3~Subtrack Mod Env: Release|121||3~Subtrack Mod Env: Reset|122||3~Subtrack Mod Env: Delay|123||3~Subtrack Mod Env: Depth|125||3|c"],
			["Audio Track: Subtrack 4", "Source: Tune|16||4|c~Source: Play Mode|17||4~Source: Start|20||4~Source: Length|21||4~Source: Loop Start|22||4~Filter: Attack|70||4~Filter: Decay|71||4~Filter: Sustain|72||4~Filter: Release|73||4~Filter: Frequency|74||4~Filter: Resonance|75||4~Filter: Type|76||4~Filter: Env Depth|77||4|c~Filter: Env Delay|46||4~Filter: Base|78||4~Filter: Width|79||4~Filter: Frequency Spread|80||4~Filter: Env Reset|45||4~Amp: Attack|83||4~Amp: Hold|84||4~Amp: Decay|85||4~Amp: Sustain|86||4~Amp: Release|87||4~Amp: Overdrive|88||4~Amp: Pan|10||4|c~Amp: Volume|89||4~Amp: Mode|48||4~Amp: Env Reset|49||4~Subtrack LFO 1: Speed|102||4|c~Subtrack LFO 1: Multiplier|103||4~Subtrack LFO 1: Fade|104||4|c~Subtrack LFO 1: Waveform|106||4~Subtrack LFO 1: Start Phase/Smoothing|107||4~Subtrack LFO 1: Mode|108||4~Subtrack LFO 1: Depth|109||4|c~Subtrack LFO 2: Speed|110||4|c~Subtrack LFO 2: Multiplier|111||4~Subtrack LFO 2: Fade|112||4|c~Subtrack LFO 2: Waveform|114||4~Subtrack LFO 2: Start Phase/Smoothing|115||4~Subtrack LFO 2: Mode|116||4~Subtrack LFO 2: Depth|117||4|c~Subtrack Mod Env: Attack|118||4~Subtrack Mod Env: Decay|119||4~Subtrack Mod Env: Sustain|120||4~Subtrack Mod Env: Release|121||4~Subtrack Mod Env: Reset|122||4~Subtrack Mod Env: Delay|123||4~Subtrack Mod Env: Depth|125||4|c"],
			["Audio Track: Subtrack 5", "Source: Tune|16||5|c~Source: Play Mode|17||5~Source: Start|20||5~Source: Length|21||5~Source: Loop Start|22||5~Filter: Attack|70||5~Filter: Decay|71||5~Filter: Sustain|72||5~Filter: Release|73||5~Filter: Frequency|74||5~Filter: Resonance|75||5~Filter: Type|76||5~Filter: Env Depth|77||5|c~Filter: Env Delay|46||5~Filter: Base|78||5~Filter: Width|79||5~Filter: Frequency Spread|80||5~Filter: Env Reset|45||5~Amp: Attack|83||5~Amp: Hold|84||5~Amp: Decay|85||5~Amp: Sustain|86||5~Amp: Release|87||5~Amp: Overdrive|88||5~Amp: Pan|10||5|c~Amp: Volume|89||5~Amp: Mode|48||5~Amp: Env Reset|49||5~Subtrack LFO 1: Speed|102||5|c~Subtrack LFO 1: Multiplier|103||5~Subtrack LFO 1: Fade|104||5|c~Subtrack LFO 1: Waveform|106||5~Subtrack LFO 1: Start Phase/Smoothing|107||5~Subtrack LFO 1: Mode|108||5~Subtrack LFO 1: Depth|109||5|c~Subtrack LFO 2: Speed|110||5|c~Subtrack LFO 2: Multiplier|111||5~Subtrack LFO 2: Fade|112||5|c~Subtrack LFO 2: Waveform|114||5~Subtrack LFO 2: Start Phase/Smoothing|115||5~Subtrack LFO 2: Mode|116||5~Subtrack LFO 2: Depth|117||5|c~Subtrack Mod Env: Attack|118||5~Subtrack Mod Env: Decay|119||5~Subtrack Mod Env: Sustain|120||5~Subtrack Mod Env: Release|121||5~Subtrack Mod Env: Reset|122||5~Subtrack Mod Env: Delay|123||5~Subtrack Mod Env: Depth|125||5|c"],
			["Audio Track: Subtrack 6", "Source: Tune|16||6|c~Source: Play Mode|17||6~Source: Start|20||6~Source: Length|21||6~Source: Loop Start|22||6~Filter: Attack|70||6~Filter: Decay|71||6~Filter: Sustain|72||6~Filter: Release|73||6~Filter: Frequency|74||6~Filter: Resonance|75||6~Filter: Type|76||6~Filter: Env Depth|77||6|c~Filter: Env Delay|46||6~Filter: Base|78||6~Filter: Width|79||6~Filter: Frequency Spread|80||6~Filter: Env Reset|45||6~Amp: Attack|83||6~Amp: Hold|84||6~Amp: Decay|85||6~Amp: Sustain|86||6~Amp: Release|87||6~Amp: Overdrive|88||6~Amp: Pan|10||6|c~Amp: Volume|89||6~Amp: Mode|48||6~Amp: Env Reset|49||6~Subtrack LFO 1: Speed|102||6|c~Subtrack LFO 1: Multiplier|103||6~Subtrack LFO 1: Fade|104||6|c~Subtrack LFO 1: Waveform|106||6~Subtrack LFO 1: Start Phase/Smoothing|107||6~Subtrack LFO 1: Mode|108||6~Subtrack LFO 1: Depth|109||6|c~Subtrack LFO 2: Speed|110||6|c~Subtrack LFO 2: Multiplier|111||6~Subtrack LFO 2: Fade|112||6|c~Subtrack LFO 2: Waveform|114||6~Subtrack LFO 2: Start Phase/Smoothing|115||6~Subtrack LFO 2: Mode|116||6~Subtrack LFO 2: Depth|117||6|c~Subtrack Mod Env: Attack|118||6~Subtrack Mod Env: Decay|119||6~Subtrack Mod Env: Sustain|120||6~Subtrack Mod Env: Release|121||6~Subtrack Mod Env: Reset|122||6~Subtrack Mod Env: Delay|123||6~Subtrack Mod Env: Depth|125||6|c"],
			["Audio Track: Subtrack 7", "Source: Tune|16||7|c~Source: Play Mode|17||7~Source: Start|20||7~Source: Length|21||7~Source: Loop Start|22||7~Filter: Attack|70||7~Filter: Decay|71||7~Filter: Sustain|72||7~Filter: Release|73||7~Filter: Frequency|74||7~Filter: Resonance|75||7~Filter: Type|76||7~Filter: Env Depth|77||7|c~Filter: Env Delay|46||7~Filter: Base|78||7~Filter: Width|79||7~Filter: Frequency Spread|80||7~Filter: Env Reset|45||7~Amp: Attack|83||7~Amp: Hold|84||7~Amp: Decay|85||7~Amp: Sustain|86||7~Amp: Release|87||7~Amp: Overdrive|88||7~Amp: Pan|10||7|c~Amp: Volume|89||7~Amp: Mode|48||7~Amp: Env Reset|49||7~Subtrack LFO 1: Speed|102||7|c~Subtrack LFO 1: Multiplier|103||7~Subtrack LFO 1: Fade|104||7|c~Subtrack LFO 1: Waveform|106||7~Subtrack LFO 1: Start Phase/Smoothing|107||7~Subtrack LFO 1: Mode|108||7~Subtrack LFO 1: Depth|109||7|c~Subtrack LFO 2: Speed|110||7|c~Subtrack LFO 2: Multiplier|111||7~Subtrack LFO 2: Fade|112||7|c~Subtrack LFO 2: Waveform|114||7~Subtrack LFO 2: Start Phase/Smoothing|115||7~Subtrack LFO 2: Mode|116||7~Subtrack LFO 2: Depth|117||7|c~Subtrack Mod Env: Attack|118||7~Subtrack Mod Env: Decay|119||7~Subtrack Mod Env: Sustain|120||7~Subtrack Mod Env: Release|121||7~Subtrack Mod Env: Reset|122||7~Subtrack Mod Env: Delay|123||7~Subtrack Mod Env: Depth|125||7|c"],
			["Audio Track: Subtrack 8", "Source: Tune|16||8|c~Source: Play Mode|17||8~Source: Start|20||8~Source: Length|21||8~Source: Loop Start|22||8~Filter: Attack|70||8~Filter: Decay|71||8~Filter: Sustain|72||8~Filter: Release|73||8~Filter: Frequency|74||8~Filter: Resonance|75||8~Filter: Type|76||8~Filter: Env Depth|77||8|c~Filter: Env Delay|46||8~Filter: Base|78||8~Filter: Width|79||8~Filter: Frequency Spread|80||8~Filter: Env Reset|45||8~Amp: Attack|83||8~Amp: Hold|84||8~Amp: Decay|85||8~Amp: Sustain|86||8~Amp: Release|87||8~Amp: Overdrive|88||8~Amp: Pan|10||8|c~Amp: Volume|89||8~Amp: Mode|48||8~Amp: Env Reset|49||8~Subtrack LFO 1: Speed|102||8|c~Subtrack LFO 1: Multiplier|103||8~Subtrack LFO 1: Fade|104||8|c~Subtrack LFO 1: Waveform|106||8~Subtrack LFO 1: Start Phase/Smoothing|107||8~Subtrack LFO 1: Mode|108||8~Subtrack LFO 1: Depth|109||8|c~Subtrack LFO 2: Speed|110||8|c~Subtrack LFO 2: Multiplier|111||8~Subtrack LFO 2: Fade|112||8|c~Subtrack LFO 2: Waveform|114||8~Subtrack LFO 2: Start Phase/Smoothing|115||8~Subtrack LFO 2: Mode|116||8~Subtrack LFO 2: Depth|117||8|c~Subtrack Mod Env: Attack|118||8~Subtrack Mod Env: Decay|119||8~Subtrack Mod Env: Sustain|120||8~Subtrack Mod Env: Release|121||8~Subtrack Mod Env: Reset|122||8~Subtrack Mod Env: Delay|123||8~Subtrack Mod Env: Depth|125||8|c"],
			["Bus Track", "Global Mute|94~Level|95"],
			["Bus Track: Trig", "Note|3~Velocity|4~Note Length|5"],
			["Bus Track: FX", "FX: Send 1 Amount|44~FX: Send 2 Amount|45~FX: Send 3 Amount|46~FX: Routing Destination|47~FX 1: Parameter A|48~FX 1: Parameter B|49~FX 1: Parameter C|50~FX 1: Parameter D|51~FX 1: Parameter E|52~FX 1: Parameter F|53~FX 1: Parameter G|54~FX 1: Parameter H|55~FX 2: Parameter A|56~FX 2: Parameter B|57~FX 2: Parameter C|58~FX 2: Parameter D|59~FX 2: Parameter E|60~FX 2: Parameter F|61~FX 2: Parameter G|62~FX 2: Parameter H|63"],
			["Bus Track: Mod", "LFO 1: Speed|111|||c~LFO 1: Multiplier|112~LFO 1: Depth|113|||c~LFO 2: Speed|114|||c~LFO 2: Multiplier|115~LFO 2: Depth|116|||c"],
			["Send Track", "Global Mute|94~Level|95"],
			["Send Track: Trig", "Note|3~Velocity|4~Note Length|5"],
			["Send Track: FX", "FX: Routing Destination|47~FX 1: Parameter A|48~FX 1: Parameter B|49~FX 1: Parameter C|50~FX 1: Parameter D|51~FX 1: Parameter E|52~FX 1: Parameter F|53~FX 1: Parameter G|54~FX 1: Parameter H|55"],
			["Send Track: Mod", "LFO 1: Speed|111|||c~LFO 1: Multiplier|112~LFO 1: Depth|113|||c~LFO 2: Speed|114|||c~LFO 2: Multiplier|115~LFO 2: Depth|116|||c"],
			["Mix Track", "Global Mute|94~Level|95"],
			["Mix Track: Trig", "Note|3~Velocity|4~Note Length|5"],
			["Mix Track: Source", "In A: Level|16~In A: Pan|17|||c~In A: Routing Destination|18~In B: Level|20~In B: Pan|21|||c~In B: Routing Destination|22"],
			["Mix Track: Levels", "Track: 1 Level|70~Track: 2 Level|71~Track: 3 Level|72~Track: 4 Level|73~Track: 5 Level|74~Track: 6 Level|75~Track: 7 Level|76~Track: 8 Level|77~Bus: 1 Level|78~Bus: 2 Level|79"],
			["Mix Track: FX", "Parameter A|48~Parameter B|49~Parameter C|50~Parameter D|51~Parameter E|52~Parameter F|53~Parameter G|54~Parameter H|55"],
			["Mix Track: Mod", "LFO 1: Speed|111|||c~LFO 1: Multiplier|112~LFO 1: Depth|113|||c~LFO 2: Speed|114|||c~LFO 2: Multiplier|115~LFO 2: Depth|116|||c"],
			["FX: Chrono Pitch", "FX 1: Tune|48|||c~FX 1: Window|49~FX 1: Feedback|50~FX 1: LFO Depth|51~FX 1: HP Filter|52~FX 1: LP Filter|53~FX 1: LFO Speed|54|||c~FX 1: Dry/Wet|55~FX 2: Tune|56|||c~FX 2: Window|57~FX 2: Feedback|58~FX 2: LFO Depth|59~FX 2: HP Filter|60~FX 2: LP Filter|61~FX 2: LFO Speed|62|||c~FX 2: Dry/Wet|63"],
			["FX: Comb ± Filter", "FX 1: Modulation Speed|48~FX 1: Modulation Depth|49~FX 1: Start Phase|50~FX 1: Detune|51|||c~FX 1: Frequency|52~FX 1: Feedback|53~FX 1: Lowpass Filter|54~FX 1: Mix|55~FX 2: Modulation Speed|56~FX 2: Modulation Depth|57~FX 2: Start Phase|58~FX 2: Detune|59|||c~FX 2: Frequency|60~FX 2: Feedback|61~FX 2: Lowpass Filter|62~FX 2: Mix|63"],
			["FX: Compressor", "FX 1: Threshold|48~FX 1: Attack Time|49~FX 1: Release Time|50~FX 1: Makeup Gain|51~FX 1: Ratio|52~FX 1: Sidechain Filter|54|||c~FX 1: Mix|55~FX 2: Threshold|56~FX 2: Attack Time|57~FX 2: Release Time|58~FX 2: Makeup Gain|59~FX 2: Ratio|60~FX 2: Sidechain Filter|62|||c~FX 2: Mix|63"],
			["FX: Daisy Delay", "FX 1: Drive|48~FX 1: Delay Time Division|49~FX 1: Feedback|50~FX 1: Width|51|||c~FX 1: Modulation|52~FX 1: Skew|53|||c~FX 1: Filter|54|||c~FX 1: Mix|55|||c~FX 2: Drive|56~FX 2: Delay Time Division|57~FX 2: Feedback|58~FX 2: Width|59|||c~FX 2: Modulation|60~FX 2: Skew|61|||c~FX 2: Filter|62|||c~FX 2: Mix|63|||c"],
			["FX: Degrader", "FX 1: Bit Reduction|48~FX 1: Overdrive|49~FX 1: Sample Rate Redux|50~FX 1: Drop-outs|51~FX 1: Modulation Rate|52|||c~FX 1: Modulation Depth|53~FX 1: Freeze|54~FX 1: Freeze Time|55~FX 2: Bit Reduction|56~FX 2: Overdrive|57~FX 2: Sample Rate Redux|58~FX 2: Drop-outs|59~FX 2: Modulation Rate|60|||c~FX 2: Modulation Depth|61~FX 2: Freeze|62~FX 2: Freeze Time|63"],
			["FX: Dirtshaper", "FX 1: Drive|48~FX 1: Rectify|49~FX 1: HPF|50|||c~FX 1: LPF|51~FX 1: Noise Amount|52~FX 1: Noise Frequency|53~FX 1: Noise Resonance|54~FX 1: Dry/Wet|55~FX 2: Drive|56~FX 2: Rectify|57~FX 2: HPF|58|||c~FX 2: LPF|59~FX 2: Noise Amount|60~FX 2: Noise Frequency|61~FX 2: Noise Resonance|62~FX 2: Dry/Wet|63"],
			["FX: Filter Folder", "FX 1: In|48|||c~FX 1: High Pass|49~FX 1: Folder|50~FX 1: Out|51|||c~FX 1: Frequency|52~FX 1: Resonance|53~FX 1: Type|54~FX 1: Post Distortion|55~FX 2: In|56|||c~FX 2: High Pass|57~FX 2: Folder|58~FX 2: Out|59|||c~FX 2: Frequency|60~FX 2: Resonance|61~FX 2: Type|62~FX 2: Post Distortion|63"],
			["FX: Filterbank", "FX 1: Gain A|48|||c~FX 1: Gain B|49|||c~FX 1: Gain C|50|||c~FX 1: Gain D|51|||c~FX 1: Gain E|52|||c~FX 1: Gain F|53|||c~FX 1: Gain G|54|||c~FX 1: Gain H|55|||c~FX 2: Gain A|56|||c~FX 2: Gain B|57|||c~FX 2: Gain C|58|||c~FX 2: Gain D|59|||c~FX 2: Gain E|60|||c~FX 2: Gain F|61|||c~FX 2: Gain G|62|||c~FX 2: Gain H|63|||c"],
			["FX: Frequency Warper", "FX 1: LFO Speed|48~FX 1: LFO Amount|49~FX 1: LFO Start Phase|50~FX 1: LFO Phase Offset|51~FX 1: Shift Amount|52~FX 1: Stereo Spread|53~FX 1: Sideband|54~FX 1: Mix|55~FX 2: LFO Speed|56~FX 2: LFO Amount|57~FX 2: LFO Start Phase|58~FX 2: LFO Phase Offset|59~FX 2: Shift Amount|60~FX 2: Stereo Spread|61~FX 2: Sideband|62~FX 2: Mix|63"],
			["FX: Infinite Flanger", "FX 1: Speed|48|||c~FX 1: Depth|49~FX 1: Downtune|50~FX 1: Feedback|51~FX 1: Feedback Filter Cutoff|52~FX 2: Speed|56|||c~FX 2: Depth|57~FX 2: Downtune|58~FX 2: Feedback|59~FX 2: Feedback Filter Cutoff|60"],
			["FX: Low-pass Filter", "FX 1: LFO Speed|48~FX 1: LFO Depth|49~FX 1: LFO Start Phase|50~FX 1: LFO Phase Offset|51|||c~FX 1: Cutoff Frequency|52~FX 1: Resonance|53~FX 1: Stereo Spread|55|||c~FX 2: LFO Speed|56~FX 2: LFO Depth|57~FX 2: LFO Start Phase|58~FX 2: LFO Phase Offset|59|||c~FX 2: Cutoff Frequency|60~FX 2: Resonance|61~FX 2: Stereo Spread|63|||c"],
			["FX: Multimode Filter", "FX 1: Envelope Attack Time|48~FX 1: Envelope Decay Time|49~FX 1: Envelope Sustain Level|50~FX 1: Envelope Release Time|51~FX 1: Cutoff Frequency|52~FX 1: Resonance|53~FX 1: Type|54~FX 1: Envelope Depth|55|||c~FX 2: Envelope Attack Time|56~FX 2: Envelope Decay Time|57~FX 2: Envelope Sustain Level|58~FX 2: Envelope Release Time|59~FX 2: Cutoff Frequency|60~FX 2: Resonance|61~FX 2: Type|62~FX 2: Envelope Depth|63|||c"],
			["FX: Panoramic Chorus", "FX 1: Depth|48~FX 1: Speed|49~FX 1: High-pass|50~FX 1: Width|51~FX 1: Mix|55~FX 2: Depth|56~FX 2: Speed|57~FX 2: High-pass|58~FX 2: Width|59~FX 2: Mix|63"],
			["FX: Phase 98", "FX 1: LFO Speed|48~FX 1: LFO Depth|49~FX 1: LFO Shape|50~FX 1: LFO Phase Offset|51~FX 1: Cutoff Frequency|52~FX 1: Feedback|53~FX 1: Stage Mix|54~FX 1: Mix|55~FX 2: LFO Speed|56~FX 2: LFO Depth|57~FX 2: LFO Shape|58~FX 2: LFO Phase Offset|59~FX 2: Cutoff Frequency|60~FX 2: Feedback|61~FX 2: Stage Mix|62~FX 2: Mix|63"],
			["FX: Rumsklang Reverb", "FX 1: Pre Delay|48~FX 1: Early Reflections|49~FX 1: Damping|50~FX 1: Size|51~FX 1: Lowcut|52~FX 1: Highcut|53~FX 2: Pre Delay|56~FX 2: Early Reflections|57~FX 2: Damping|58~FX 2: Size|59~FX 2: Lowcut|60~FX 2: Highcut|61"],
			["FX: Saturator Delay", "FX 1: Delay Time|48~FX 1: Ping Pong|49~FX 1: Stereo Width|50|||c~FX 1: Feedback Gain|51~FX 1: Feedback HPF|52~FX 1: Feedback LPF|53~FX 1: Mix|55~FX 2: Delay Time|56~FX 2: Ping Pong|57~FX 2: Stereo Width|58|||c~FX 2: Feedback Gain|59~FX 2: Feedback HPF|60~FX 2: Feedback LPF|61~FX 2: Mix|63"],
			["FX: Steel Box Reverb", "FX 1: Pre Delay|48~FX 1: Feedback|49~FX 1: Brightness|50~FX 1: Size|51~FX 1: Low Cut|52~FX 1: Diffuse|53~FX 1: Width|54~FX 1: Mix|55~FX 2: Pre Delay|56~FX 2: Feedback|57~FX 2: Brightness|58~FX 2: Size|59~FX 2: Low Cut|60~FX 2: Diffuse|61~FX 2: Width|62~FX 2: Mix|63"],
			["FX: Supervoid Reverb", "FX 1: Pre Delay|48~FX 1: Decay|49~FX 1: Shelving Frequency|50~FX 1: Shelving Gain|51~FX 1: Highpass|52~FX 1: Lowpass|53~FX 1: Mix|55~FX 2: Pre Delay|56~FX 2: Decay|57~FX 2: Shelving Frequency|58~FX 2: Shelving Gain|59~FX 2: Highpass|60~FX 2: Lowpass|61~FX 2: Mix|63"],
			["FX: Warble", "FX 1: Speed|48~FX 1: Depth|49~FX 1: Base|50~FX 1: Width|51~FX 1: Noise Level|52~FX 1: Noise High-Pass|53~FX 1: Stereo Width|54~FX 1: Mix|55~FX 2: Speed|56~FX 2: Depth|57~FX 2: Base|58~FX 2: Width|59~FX 2: Noise Level|60~FX 2: Noise High-Pass|61~FX 2: Stereo Width|62~FX 2: Mix|63"]
		]
	],
	[
		"Analog Rytm MKII",
		12,
		[
			["Trig", "Note|3|36-84~Velocity|4|1-127~Length|5~Synth|11|0-1~Sample|12|0-1~Envelope|13|0-1~LFO|14|0-1"],
			["Kit", "Track Level|95~Track Mute (seq. mute)|94|0-1~Track Solo (seq. mute)|93|0-1~Track Machine Type|15|1-33~Active Scene|92"],
			["Euclidean", "Pulse Generator 1|86|0-16~Pulse Generator 2|87|0-16~On/Off|117|0-1~Rotation Generator 1|89|||c~Rotation Generator 2|90|||c~Track Rotation|91|||c~Boolean Operator|88|0-3"],
			["Performance", "Parameter 1|35~Parameter 2|36~Parameter 3|37~Parameter 4|39~Parameter 5|40~Parameter 6|41~Parameter 7|42~Parameter 8|43~Parameter 9|44~Parameter 10|45~Parameter 11|46~Parameter 12|47"],
			["Sample", "Tune|24|40-88||c~Fine Tune|25|||c~Bit Reduction|26~Slot|27~Start|28|0-120~End|29|0-120~Loop|30|0-1~Level|31"],
			["Filter", "Attack Time|70~Decay Time|71~Sustain Level|72~Release Time|73~Frequency|74~Resonance|75~Type|76|0-6~Env Depth|77|||c"],
			["Amp", "Attack Time|78~Hold Time|79~Decay Time|80~Overdrive|81~Delay Send|82~Reverb Send|83~Pan|10|||c~Volume|7"],
			["LFO", "Speed|102|||c~Multiplier|103|0-23~Fade In/Out|104|||c~Destination|105|0-41~Waveform|106|0-6~Start Phase|107~Trig Mode|108|0-4~Depth|109|||c"],
			["FX: Delay", "Time|16~Pingpong|17|0-1~Stereo Width|18|||c~Feedback|19~Highpass Filter|20~Lowpass Filter|21~Reverb Send|22~Mix Volume|23"],
			["FX: Reverb", "Predelay|24~Decay Time|25~Shelving Frequency|26~Shelving Gain|27~Highpass Filter|28~Lowpass Filter|29~Mix Volume|31"],
			["FX: Distortion", "Amount|70~Symmetry|71|||c~Delay Overdrive|72~Delay Dist/Comp Routing|76|0-1~Reverb Dist/Comp Routing|77|0-1"],
			["FX: Compressor", "Threshold|78~Attack Time|79|0-6~Release Time|80|0-7~Makeup Gain|81~Ratio|82|0-3~Sidechain EQ|83|0-3~Dry/Wet Mix|84~Output Volume|85"],
			["Synth: General", "Parameter 1|16~Parameter 2|17~Parameter 3|18~Parameter 4|19~Parameter 5|20~Parameter 6|21~Parameter 7|22~Parameter 8|23"],
			["Synth: BD Plastic", "Tune|17|32-96||c~Sweep Time|20~Sweep Depth|19~Decay Time|18~Hold Time|21~Dust Level|23~VCO Click|22~Level|16"],
			["Synth: BD Sharp", "Tune|17|32-96||c~Sweep Time|20~Sweep Depth|19~Decay|18~Hold Time|21~Tick Level|22~Waveform|23|0-11~Level|16"],
			["Synth: BD Hard", "Tune|17|||c~Sweep Depth|21~Sweep Time|20~Decay|18~Waveform|22|0-2~Hold|19~Transient Tick|23~Level|16"],
			["Synth: BD Classic", "Tune|17|32-96||c~Sweep Depth|21~Sweep Time|20~Decay|18~Waveform|22|0-2~Hold|19~Transient Tick|23|0-55~Level|16"],
			["Synth: BD FM", "Tune|17|32-96||c~Sweep Time|20~FM Decay Time|22~Decay|18~FM Tune|23|32-96~FM Sweep Time|21~FM Amount|19~Level|16"],
			["Synth: BD Silky", "Tune|17|32-96||c~Sweep Time|20~Sweep Depth|19~Decay|18~Hold|21~Dust Level|23~VCO Click|22~Level|16"],
			["Synth: BD Acoustic", "Tune|17|40-88||c~Sweep Time|20~Sweep Depth|19~Decay|18~Hold Time|21~Impact|22~Waveform|23|0-11~Level|16"],
			["Synth: SD Natural", "Tune|17|32-96||c~Noise Decay|19~Noise Balance|21~Body Decay|18~Noise HPF|23~Noise LPF|20~Noise Resonance|22~Level|16"],
			["Synth: SD Hard", "Tune|17|||c~Sweep Time|23~Sweep Depth|19~Decay|18~Tick Level|20~Noise Decay|21~Noise Level|22~Level|16"],
			["Synth: SD Classic", "Tune|17|||c~Detune|19~Osc Balance|23~Decay|18~Snap Amount|20~Noise Decay|21~Noise Level|22~Level|16"],
			["Synth: SD FM", "Tune|17|32-96||c~FM Tune|19|32-96||c~FM Decay Time|20~Decay|18~FM Amount|23~Noise Decay|21~Noise Level|22~Level|16"],
			["Synth: SD Acoustic", "Tune|17|40-88||c~Noise Decay|19~Noise Level|21~Body Decay|18~Hold Time|20~Impact|22~Sweep Depth|23~Level|16"],
			["Synth: RS Hard", "Tune|17|32-96||c~Sweep Time|23~Sweep Depth|19~Decay|18~Symmetry|22|||c~Tick Level|20~Noise Level|21~Level|16"],
			["Synth: RS Classic", "Tune Osc 1|17|32-96||c~Tune Osc 2|20|32-96||c~Osc Balance|19|||c~Decay|18~Symmetry|21|||c~Tick Level|23~Noise Level|22~Level|16"],
			["Synth: CP Classic", "Clap Rate|20~Clap Number|19~Random Claps|22~Clap Decay|23~Noise Tone|17~Noise Decay|18~Noise Level|21~Level|16"],
			["Synth: SY Dual VCO", "Osc 1 Tune|17|||c~Osc 2 Detune|20|||c~Osc 1 Decay|18~Osc 2 Decay|22~Osc Config|21|0-79~Bend|23|||c~Balance|19|||c~Level|16"],
			["Synth: SY Chip", "Tune|17|40-88||c~Waveform|19~Speed|20|0-65~Decay|18~Offset 2|21|40-88||c~Offset 3|22|40-88||c~Offset 4|23|40-88||c~Level|16"],
			["Synth: SY Raw", "Tune|17|40-88||c~Detune|20|40-88||c~Balance|23|||c~Osc 2 Decay|18~Osc 1 Wave|21|0-6~Osc 2 Wave|22|0-3~Noise Level|19~Level|16"],
			["Synth: BT Classic", "Tune|17|||c~Decay|18~Snap|21|0-3~Noise Level|20~Level|16~Sweep Depth|19"],
			["Synth: XT Classic", "Tune|17|||c~Sweep Time|20~Sweep Depth|19~Decay|18~Noise Tone|23|||c~Noise Decay|21~Noise Level|22~Level|16"],
			["Synth: CH Classic", "Tune|17|||c~Decay|18~Color|19~Level|16"],
			["Synth: CH Metallic", "Tune|17|||c~Decay Time|18~Level|16"],
			["Synth: OH Classic", "Tune|17|||c~Decay|18~Noise Color|19|||c~Level|16"],
			["Synth: OH Metallic", "Tune|17|||c~Decay Time|18~Level|16"],
			["Synth: HH Basic", "Tune|17|||c~Tone|19|||c~Transient Decay|20~Decay|18~Osc Reset|21|0-1~Level|16"],
			["Synth: HH Lab", "Tune 1|17~Decay|18~Tune 2|19~Tune 3|20~Tune 4|21~Tune 5|22~Tune 6|23~Level|16"],
			["Synth: CY Metallic", "Tune|17|||c~Tone|19|||c~Transient Decay|20~Decay|18~Level|16"],
			["Synth: CY Classic", "Tune|17|||c~Tone|20|||c~Decay|18~Color|19|||c~Level|16"],
			["Synth: CY Ride", "Tune|17|||c~Cymbal Type|20|0-3~Hit Decay|19~Tail Decay|18~Component 1|21~Component 2|22~Component 3|23~Level|16"],
			["Synth: CB Classic", "Tune|17|||c~Decay Time|18~Detune|19~Level|16~Pulse Width 1|20|||c~Pulse Width 2|21|||c"],
			["Synth: CB Metallic", "Tune|17|||c~Decay Time|18~Detune|19~Level|16~Pulse Width 1|20|||c~Pulse Width 2|21|||c"],
			["Synth: UT Noise", "LP Frequency|17~LP Resonance|21~Attack|23~Decay|18~HP Frequency|22~Sweep Depth|19|||c~Sweep Time|20~Level|16"],
			["Synth: UT Impulse", "Attack|17~Decay|18~Polarity|19|0-1~Level|16"]
		]
	],
	[
		"Analog Four MKII",
		6,
		[
			["Performance", "Parameter A|3~Parameter B|4~Parameter C|8~Parameter D|9~Parameter E|11~Parameter F|64~Parameter G|65~Parameter H|66~Parameter I|67~Parameter J|68"],
			["Modulation", "Modwheel|1~Breath|2"],
			["Track", "Mute|94|0-1~Level|95"],
			["Synth: OSC1", "Pitch|16|||c~Linear Detune|2||1|c~Keytracking|3|0-1|1~Level|69~Waveform|70|0-7~Sub Oscillator|71|0-4~Pulsewidth|72|||c~PWM Speed|73~PWM Depth|74~AM|30|0-1|1"],
			["Synth: OSC2", "Pitch|17|||c~Detune|22||1|c~Keytracking|23|0-1|1~Level|78~Waveform|79|0-7~Sub Oscillator|80|0-4~Pulsewidth|81|||c~PWM Speed|82~PWM Depth|83~AM|35|0-1|1"],
			["Synth: OSC", "Sync Mode|31|0-3|1~Sync Amount|84~Bend Amount|85|||c~Slide Time|5~Oscillator Retrig|36|0-1|1~Vibrato Fade|37||1|c~Vibrato Speed|87~Vibrato Depth|88"],
			["Synth: Noise", "S&H|75~Color|11||1|c~Fade|76|||c~Level|77"],
			["Filters", "Filter 1: Frequency|18~Filter 1: Resonance|89~Filter 1: Overdrive|86~Filter 1: Keytracking|43||1|c~Filter 1: Envelope Depth|102|||c~Filter 2: Frequency|19~Filter 2: Resonance|90~Filter 2: Type|47|0-6|1~Filter 2: Keytracking|48||1|c~Filter 2: Envelope Depth|103|||c"],
			["Amp", "Chorus Send|91~Delay Send|92~Reverb Send|93~Pan|10|||c~Volume|7"],
			["Envelopes", "Amp Env: Attack|104~Amp Env: Decay|105~Amp Env: Sustain|106~Amp Env: Release|107~Amp Env: Shape|54|0-11|1~Filter Env: Attack|108~Filter Env: Decay|109~Filter Env: Sustain|110~Filter Env: Release|111~Filter Env: Shape|64|0-11|1~Filter Env: Gate Length|65||1~Filter Env: Destination A|66||1~Filter Env: Depth A|20|||c~Filter Env: Destination B|68||1~Filter Env: Depth B|21|||c~AUX Env: Attack|112~AUX Env: Decay|113~AUX Env: Sustain|114~AUX Env: Release|115~AUX Env: Shape|74|0-11|1~AUX Env: Gate Length|75||1~AUX Env: Destination A|76||1~AUX Env: Depth A|22|||c~AUX Env: Destination B|78||1~AUX Env: Depth B|23|||c~CV Env1: Attack|108~CV Env1: Decay|109~CV Env1: Sustain|110~CV Env1: Release|111~CV Env1: Shape|64|0-11|3~CV Env1: Gate Length|65||3~CV Env1: Destination A|66|0-68|3~CV Env1: Depth A|20|||c~CV Env1: Destination B|68|0-68|3~CV Env1: Depth B|21|||c~CV Env2: Attack|112~CV Env2: Decay|113~CV Env2: Sustain|114~CV Env2: Release|115~CV Env2: Shape|74|0-11|3~CV Env2: Gate Length|75||3~CV Env2: Destination A|76|0-68|3~CV Env2: Depth A|22|||c~CV Env2: Destination B|78|0-68|3~CV Env2: Depth B|23|||c"],
			["LFOs", "LFO1: Speed|116|||c~LFO1: Multiplier|117|0-35~LFO1: Fade In/Out|82||1|c~LFO1: Start Phase|83||1~LFO1: Mode|84|0-4|1~LFO1: Waveform|85|0-6|1~LFO1: Destination A|86||1~LFO1: Depth A|24|||c~LFO1: Destination B|88||1~LFO1: Depth B|25|||c~LFO2: Speed|118|||c~LFO2: Multiplier|119|0-35~LFO2: Fade In/Out|92||1|c~LFO2: Start Phase|93||1~LFO2: Mode|94|0-4|1~LFO2: Waveform|95|0-6|1~LFO2: Destination A|96||1~LFO2: Depth A|26|||c~LFO2: Destination B|98||1~LFO2: Depth B|27|||c~CV LFO1: Speed|116|||c~CV LFO1: Multiplier|117|0-23~CV LFO1: Fade In/Out|82||3|c~CV LFO1: Start Phase|83||3~CV LFO1: Mode|84|0-4|3~CV LFO1: Waveform|85|0-6|3~CV LFO1: Destination A|86|0-68|3~CV LFO1: Depth A|24|||c~CV LFO1: Destination B|88|0-68|3~CV LFO1: Depth B|25|||c~CV LFO2: Speed|118|||c~CV LFO2: Multiplier|119|0-23~CV LFO2: Fade In/Out|92||3|c~CV LFO2: Start Phase|93||3~CV LFO2: Mode|94|0-4|3~CV LFO2: Waveform|95|0-6|3~CV LFO2: Destination A|96|0-68|3~CV LFO2: Depth A|26|||c~CV LFO2: Destination B|98|0-68|3~CV LFO2: Depth B|27|||c"],
			["FX: Extern In", "Left Chorus|0||2~Left Delay|13~Left Reverb|14~Left Pan|10|||c~Left Level|7~Right Chorus|28~Right Delay|29~Right Reverb|30~Right Pan|5|||c~Right Level|31"],
			["FX: Chorus", "Pre-Delay|69~Speed|70~Depth|71~Width|72~Feedback|73~HP Filter|74~LP Filter|75~Delay Send|76~Reverb Send|77~Mix Volume|91"],
			["FX: Delay", "Time|78~PingPong|79|0-1~Stereo Width|81|||c~Feedback|82~HP Filter|83~LP Filter|84~Overdrive|85~Reverb Send|86~Mix Volume|92"],
			["FX: Reverb", "Pre-Delay|87~Decay Time|88~Shelving Freq|89~Shelving Gain|90~HP Filter|102~LP Filter|103~Mix Volume|93"],
			["FX: LFOs", "FX LFO1: Speed|116|||c~FX LFO1: Multiplier|117|0-23~FX LFO1: Fade In/Out|82||2|c~FX LFO1: Start Phase|83||2~FX LFO1: Mode|84|0-4|2~FX LFO1: Waveform|85|0-6|2~FX LFO1: Destination A|86|0-73|2~FX LFO1: Depth A|24|||c~FX LFO1: Destination B|88|0-73|2~FX LFO1: Depth B|25|||c~FX LFO2: Speed|118|||c~FX LFO2: Multiplier|119|0-23~FX LFO2: Fade In/Out|92||2|c~FX LFO2: Start Phase|93||2~FX LFO2: Mode|94|0-4|2~FX LFO2: Waveform|95|0-6|2~FX LFO2: Destination A|96|0-73|2~FX LFO2: Depth A|26|||c~FX LFO2: Destination B|98|0-73|2~FX LFO2: Depth B|27|||c"],
			["CVs", "CV A: Coarse Tune|0||3|c~CV A: Fine Tune|13|||c~CV A: Value|14~CV A: Clock|15|0-11~CV A: Source|69|0-5~CV A: Bend Depth|5||3|c~CV A: Note Slide Time|6||3~CV B: Coarse Tune|70|||c~CV B: Fine Tune|71|||c~CV B: Value|72~CV B: Clock|73|0-11~CV B: Source|74|0-5~CV B: Bend Depth|25||3|c~CV B: Note Slide Time|26||3~CV C: Coarse Tune|75|||c~CV C: Fine Tune|76|||c~CV C: Value|77~CV C: Clock|78|0-11~CV C: Source|79|0-5~CV C: Bend Depth|45||3|c~CV C: Note Slide Time|46||3~CV D: Coarse Tune|80|||c~CV D: Fine Tune|81|||c~CV D: Value|82~CV D: Clock|83|0-11~CV D: Source|84|0-5~CV D: Bend Depth|55||3|c~CV D: Note Slide Time|56||3"]
		]
	],
	[
		"Analog Four",
		6,
		[["Réglages", "F1 Freq|18~F1 Reso|89~F1 OD|86~F2 Freq|19~F2 Reso|90~Perf A|3~Perf B|4~Perf C|8~Perf D|9~Perf E|11~Perf F|64~Perf G|65~Perf H|66~Perf I|67~Perf J|68~Track Level|95~OSC1 Wave|70~OSC1 PW|72~Noise LVL|77~OSC2 Wave|79~OSC2 PW|81~Sync AMT|84~Bend AMT|85~Slide Time|5~VIB SPD|88~Enva A|104~Enva D|105~Enva S|106~Enva R|107~Chorus SND|91~DEL SND|92~Reverb SND|93"]]
	],
	[
		"Octatrack",
		8,
		[
			["Track", "Track Level|7~Track Balance|8|||c~Track Level|46~Cue Level|47~Track Mute|49~Track Solo|50~Track Cue|51~Track Arm|52~Recorder Arm|53~All Arm|54~Pickup SRC AB Level|57~Pickup SRC CD Level|58~Note On|59~Note Off|60~Send Request|61"],
			["Playback", "Pitch|16|||c~Start|17~Length|18~Rate|19~Retrig|20~Retrig Time|21"],
			["Amp", "Attack|22~Hold|23~Release|24~Volume|25|||c~Balance|26|||c"],
			["LFO", "LFO1 Speed|28~LFO2 Speed|29~LFO3 Speed|30~LFO1 Depth|31~LFO2 Depth|32~LFO3 Depth|33"],
			["FX", "FX1 Parameter 1|34~FX1 Parameter 2|35~FX1 Parameter 3|36~FX1 Parameter 4|37~FX1 Parameter 5|38~FX1 Parameter 6|39~FX2 Parameter 1|40~FX2 Parameter 2|41~FX2 Parameter 3|42~FX2 Parameter 4|43~FX2 Parameter 5|44~FX2 Parameter 6|45"],
			["FX Filter", "FX1 Filter Base|34~FX1 Filter Width|35~FX1 Filter Q|36~FX1 Filter Depth|37|||c~FX1 Filter Attack|38~FX1 Filter Decay|39~FX2 Filter Base|40~FX2 Filter Width|41~FX2 Filter Q|42~FX2 Filter Depth|43|||c~FX2 Filter Attack|44~FX2 Filter Decay|45"],
			["FX Equalizer", "FX1 EQ Freq 1|34~FX1 EQ Gain 1|35|||c~FX1 EQ Q 1|36~FX1 EQ Freq 2|37~FX1 EQ Gain 2|38|||c~FX1 EQ Q 2|39~FX2 EQ Freq 1|40~FX2 EQ Gain 1|41|||c~FX2 EQ Q 1|42~FX2 EQ Freq 2|43~FX2 EQ Gain 2|44|||c~FX2 EQ Q 2|45"],
			["FX DJ Equalizer", "FX1 DJ EQ LSF Freq|34~FX1 DJ EQ HSF Freq|36~FX1 DJ EQ Low Gain|37|||c~FX1 DJ EQ Mid Gain|38|||c~FX1 DJ EQ High Gain|39|||c~FX2 DJ EQ LSF Freq|40~FX2 DJ EQ HSF Freq|42~FX2 DJ EQ Low Gain|43|||c~FX2 DJ EQ Mid Gain|44|||c~FX2 DJ EQ High Gain|45|||c"],
			["FX Phaser", "FX1 Phaser Center|34|||c~FX1 Phaser Depth|35~FX1 Phaser Speed|36~FX1 Phaser Feedback|37|||c~FX1 Phaser Width|38~FX1 Phaser Mix|39~FX2 Phaser Center|40|||c~FX2 Phaser Depth|41~FX2 Phaser Speed|42~FX2 Phaser Feedback|43|||c~FX2 Phaser Width|44~FX2 Phaser Mix|45"],
			["FX Flanger", "FX1 Flanger Delay|34~FX1 Flanger Depth|35~FX1 Flanger Speed|36~FX1 Flanger Feedback|37|||c~FX1 Flanger Width|38~FX1 Flanger Mix|39~FX2 Flanger Delay|40~FX2 Flanger Depth|41~FX2 Flanger Speed|42~FX2 Flanger Feedback|43|||c~FX2 Flanger Width|44~FX2 Flanger Mix|45"],
			["FX Chorus", "FX1 Chorus Delay|34~FX1 Chorus Depth|35~FX1 Chorus Speed|36~FX1 Chorus Feedback|37~FX1 Chorus Width|38~FX1 Chorus Mix|39~FX2 Chorus Delay|40~FX2 Chorus Depth|41~FX2 Chorus Speed|42~FX2 Chorus Feedback|43~FX2 Chorus Width|44~FX2 Chorus Mix|45"],
			["FX Spatializer", "FX1 Spatializer Input|34~FX1 Spatializer Depth|35~FX1 Spatializer Width|36~FX1 Spatializer HP|37~FX1 Spatializer LP|38~FX1 Spatializer Send|39~FX2 Spatializer Input|40~FX2 Spatializer Depth|41~FX2 Spatializer Width|42~FX2 Spatializer HP|43~FX2 Spatializer LP|44~FX2 Spatializer Send|45"],
			["FX Comp Filter", "FX1 Comp Filter Pitch|34|0-107~FX1 Comp Filter Tune|35|||c~FX1 Comp Filter LP|36~FX1 Comp Filter FB|37|||c~FX1 Comp Filter Mix|39~FX2 Comp Filter Pitch|40|0-107~FX2 Comp Filter Tune|41|||c~FX2 Comp Filter LP|42~FX2 Comp Filter FB|43|||c~FX2 Comp Filter Mix|45"],
			["FX Compressor", "FX1 Compressor Attack|34~FX1 Compressor Release|35~FX1 Compressor Threshold|36~FX1 Compressor Ratio|37~FX1 Compressor Gain|38~FX1 Compressor Mix|39~FX2 Compressor Attack|40~FX2 Compressor Release|41~FX2 Compressor Threshold|42~FX2 Compressor Ratio|43~FX2 Compressor Gain|44~FX2 Compressor Mix|45"],
			["FX Lo-Fi", "FX1 Lo-Fi Distortion|34~FX1 Lo-Fi AMF|36~FX1 Lo-Fi SRR|37~FX1 Lo-Fi BRR|38~FX1 Lo-Fi AMD|39~FX2 Lo-Fi Distortion|40~FX2 Lo-Fi AMF|42~FX2 Lo-Fi SRR|43~FX2 Lo-Fi BRR|44~FX2 Lo-Fi AMD|45"],
			["FX Delay", "FX2 Delay Time|40~FX2 Delay Feedback|41~FX2 Delay Volume|42~FX2 Delay Base|43~FX2 Delay Width|44~FX2 Delay Send|45"],
			["FX Plate Reverb", "FX2 Plate Reverb Time|40~FX2 Plate Reverb Damp|41~FX2 Plate Reverb Gate|42~FX2 Plate Reverb HP|43~FX2 Plate Reverb LP|44~FX2 Plate Reverb Mix|45"],
			["FX Spring Reverb", "FX2 Spring Reverb Time|40~FX2 Spring Reverb HP|43~FX2 Spring Reverb LP|44~FX2 Spring Reverb Mix|45"],
			["FX Dark Reverb", "FX2 Dark Reverb Time|40~FX2 Dark Reverb SHVG|41~FX2 Dark Reverb SHVF|42~FX2 Dark Reverb HP|43~FX2 Dark Reverb LP|44~FX2 Dark Reverb Mix|45"],
			["Scene", "Crossfader|48~Scene A Select|55|0-15~Scene B Select|56|0-15"],
			["MIDI", "MIDI Track 1 Mute|112~MIDI Track 2 Mute|113~MIDI Track 3 Mute|114~MIDI Track 4 Mute|115~MIDI Track 5 Mute|116~MIDI Track 6 Mute|117~MIDI Track 7 Mute|118~MIDI Track 8 Mute|119~MIDI Track 1 Solo|120~MIDI Track 2 Solo|121~MIDI Track 3 Solo|122~MIDI Track 4 Solo|123~MIDI Track 5 Solo|124~MIDI Track 6 Solo|125~MIDI Track 7 Solo|126~MIDI Track 8 Solo|127"],
			["MIDI Note", "Note|16~Note Velocity|17~Note Length|18~Note 2|19|||c~Note 3|20|||c~Note 4|21|||c"],
			["MIDI Arp", "Arp Transpose|22|||c~Arp Legato|23~Arp Mode|24|0-6~Arp Speed|25~Arp Octave Range|26~Arp Note Length|27"],
			["MIDI CC", "Pitch Bend|34|||c~Aftertouch|35~CC #1|36~CC #2|37~CC #3|38~CC #4|39~CC #5|40~CC #6|41~CC #7|42~CC #8|43~CC #9|44~CC #10|45"]
		]
	],
	[
		"Analog Heat +FX",
		1,
		[
			["Heat: Character", "Circuit|108|0-7~Drive|109~Level|110~Mix|111"],
			["Heat: EQ", "Low|28~High|29"],
			["Heat: Filter", "Mode|30|0-13~Frequency|22~Frequency Pan|26|||c~Resonance|23~Dirt|27~Envelope|24|||c~LFO1|25|||c"],
			["Envelope", "Mode|17|0-125~Attack|13~Release|14~Trig Level|12~Base|15~Width|16~Destination|18|0-112~Depth|19|||c~Destination 2|20|0-112~Depth 2|21|||c"],
			["LFOs", "LFO1: Mode|70|0-4~LFO1: Speed|67|||c~LFO1: Multiplier|68|0-23~LFO1: Fade|69|||c~LFO1: Waveform|66|0-6~LFO1: Start Phase|71~LFO1: Destination|72|0-112~LFO1: Depth|73|||c~LFO1: Destination 2|74|0-112~LFO1: Depth 2|75|||c~LFO2: Mode|80|0-4~LFO2: Speed|77|||c~LFO2: Multiplier|78|0-23~LFO2: Fade|79|||c~LFO2: Waveform|76|0-6~LFO2: Start Phase|81~LFO2: Destination|82|0-112~LFO2: Depth|83|||c~LFO2: Destination 2|84|0-112~LFO2: Depth 2|85|||c~LFO3: Mode|90|0-4~LFO3: Speed|87|||c~LFO3: Multiplier|88|0-23~LFO3: Fade|89|||c~LFO3: Waveform|86|0-6~LFO3: Start Phase|91~LFO3: Destination|92|0-112~LFO3: Depth|93|||c~LFO3: Destination 2|94|0-112~LFO3: Depth 2|95|||c"],
			["Controls", "CV A: Destination|100|0-112~CV A: Depth|101|||c~CV B: Destination|104|0-112~CV B: Depth|105|||c~Expr. A: Destination|102|0-112~Expr. A: Depth|103|||c~Expr. B: Destination|106|0-112~Expr. B: Depth|107|||c"],
			["Gate", "Threshold|113~Hold|114~Release|115~Range|116"],
			["Preset", "Volume|112"],
			["FX: Bits", "SRR|88~BR|89~Filter|90|||c~Mix|91"],
			["FX: Chorus", "Depth|102~Speed|103~Width|105~Mix|106"],
			["FX: Delay", "Time|107~Pingpong|108|0-1~Width|109|||c~Feedback|110~HPF|111~LPF|112~Amount|113~Mode|114|0-2"],
			["FX: Reverb", "Pre-delay|12~Decay Time|13~Frequency|14~Gain|15~HPF|16~LPF|17~Amount|18~Mode|19|0-2"],
			["FX: Compressor", "Threshold|20~Attack|21~Release|22~Makeup gain|23~Ratio|24|0-7~S.Chain Filter|26|||c~Mix|27"],
			["FX: Warble", "Mix|28~Depth|29~Speed|30~Base|31~Width|32~Stereo|33~Noise Level|34~Noise HPF|35"],
			["FX: Bass Focus", "XFreq|115~HP Level|116~LP Level|117~Bass|118|0-1"]
		]
	],
	[
		"Analog Heat",
		1,
		[["Réglages", "Circuit Select|70||0~Drive|12||0~WET Level|11||0~DRY WET MIX|8||0~Preset Volume|7||0~EQ LOW|9||0~EQ High|10||0~VCF Mode|80||0~VCF Frequency|74||0~VCF Frequency PAN|79||0~VCF Resonance|71||0~VCF Dirt|13||0~ENV TO Filter|14||0~LFO TO Filter|15||0~ENV Threshold|16||0~ENV Attack|73||0~ENV Release|72||0~ENV Base|17||0~ENV Width|18||0~ENV Mode|19||0~ENV Destination|75||0~ENV Depth|20||0~ENV Desination2|76||0~ENV Depth2|21||0~LFO Waveform|83||0~LFO Speed|22||0~LFO Multiplier|23||0~LFO Fade|24||0~LFO Mode|25||0~LFO Start Phase|26||0~LFO Destination|77||0~LFO Depth|27||0~LFO Destination2|78||0~LFO Depth2|28||0~CV A Destination|85||0~CV A Depth|86||0~Expr A Destination|87||0~Expr A Depth|88||0~CV B Destination|89||0~CV B Depth|90||0~Expr B Destination|91||0~Expr B Depth|92||0"]]
	],
	[
		"Model:Cycles",
		6,
		[
			["Track", "Note|3~Mute|94~Track Level|95~Pan|10~Pitch|65~Decay Time|80~Color|16~Shape|17~Sweep|18~Contour|19~Delay Send|12~Reverb Send|13~Volume and Distortion|7~Swing|15~Chance|14~Machine Selection|70"],
			["Playback", "Punch|66~Gate|67"],
			["LFO", "Speed|102~Multiplier|103~Fade In/Out|104~Destination|105~Waveform|106~Start Phase|107~Reset|108~Depth|109"],
			["FX Parameters", "Delay Time|85~Delay Feedback|86~Reverb Size|87~Reverb Tone|88"]
		]
	],
	[
		"Model:Samples",
		6,
		[
			["Track", "Note|3~Mute|94~Track level|95~Pan|10|||c"],
			["Sample", "Pitch|16|||c~Decay time|80~Sample start|19~Sample length|20"],
			["Filter", "Cutoff|74|||c~Resonance|71"],
			["Amp", "Volume + distortion|7~Delay send|12~Reverb send|13"],
			["Sequencer", "Swing|15~Chance|14"],
			["Playback", "Loop|17~Reverse|18"],
			["LFO", "Speed|102|||c~Multiplier|103~Fade in/out|104|||c~Destination|105~Waveform|106~Start phase|107~Reset|108~Depth|109|||c"],
			["Effects", "Delay time|85~Delay feedback|86~Reverb size|87~Reverb tone|88|||c"]
		]
	],
	[
		"Monomachine",
		6,
		[["Réglages", "JOY UP|1~JOY Down|2~Mute|3~Level|7~AMP PAN|62~Synth P1|48~Synth P2|49~Synth P3|50~Synth P4|51~Synth P5|52~Synth P6|53~Synth P7|54~Synth P8|55~AMP Attack|56~AMP Hold|57~AMP Decay|58~AMP Release|59~AMP Dist|60~AMP VOL|61~AMP Porta|63~FLT Base|72~FLT Width|73~FLT HP Q|74~FLT LP Q|75~FLT Attack|76~FLT Decay|77~FLT Base Offset|78~FLT Width Offset|79~EFX EQ Freq|80~EFX EQ Gain|81~EFX SRR|82~EFX Delay Time|83~EFX Delay Send|84~EFX Delay Fback|85~EFX Delay FLT Base|86~EFX Delay FLT Width|87~LFO1 Page|88~LFO1 Dest|89~LFO1 Trig|90~LFO1 Wave|91~LFO1 Multiply|92~LFO1 Speed|93~LFO1 Interlace|94~LFO1 Depth|95~LFO2 Page|104~LFO2 Dest|105~LFO2 Trig|106~LFO2 Wave|107~LFO2 Multiply|108~LFO2 Speed|109~LFO2 Interlace|110~LFO2 Depth|111~LFO3 Page|112~LFO3 Dest|113~LFO3 Trig|114~LFO3 Wave|115~LFO3 Multiply|116~LFO3 Speed|117~LFO3 Interlace|118~LFO3 Depth|119~ALL Notes OFF|120"]]
	],
	[
		"Machinedrum",
		4,
		[
			["Track 01, BD@0", "BD level|8~BD mute|12~BD parameter 01|16~BD parameter 02|17~BD parameter 03|18~BD parameter 04|19~BD parameter 05|20~BD parameter 06|21~BD parameter 07|22~BD parameter 08|23~BD AM depth|24~BD AM rate|25~BD EQ frequency|26~BD EQ gain|27~BD frequency|28~BD width|29~BD Q|30~BD sample rate|31~BD distortion|32~BD volume|33~BD pan|34|||c~BD delay send|35~BD reverb send|36~BD speed|37~BD amount|38~BD shape|39"],
			["Track 02, SD@0", "SD level|9~SD mute|13~SD parameter 01|40~SD parameter 02|41~SD parameter 03|42~SD parameter 04|43~SD parameter 05|44~SD parameter 06|45~SD parameter 07|46~SD parameter 08|47~SD AM depth|48~SD AM rate|49~SD EQ frequency|50~SD EQ gain|51~SD frequency|52~SD width|53~SD Q|54~SD sample rate|55~SD distortion|56~SD volume|57~SD pan|58|||c~SD delay send|59~SD reverb send|60~SD speed|61~SD amount|62~SD shape|63"],
			["Track 03, HT@0", "HT Level|10~HT mute|14~HT parameter 01|72~HT parameter 02|73~HT parameter 03|74~HT parameter 04|75~HT parameter 05|76~HT parameter 06|77~HT parameter 07|78~HT parameter 08|79~HT AM depth|80~HT AM rate|81~HT EQ frequency|82~HT EQ gain|83~HT frequency|84~HT width|85~HT Q|86~HT sample rate|87~HT distortion|88~HT volume|89~HT pan|90|||c~HT delay sent|91~HT reverb send|92~HT speed|93~HT amount|94~HT shape|95"],
			["Track 04, MT@0", "MT Level|11~MT mute|15~MT parameter 01|96~MT parameter 02|97~MT parameter 03|98~MT parameter 04|99~MT parameter 05|100~MT parameter 06|101~MT parameter 07|102~MT parameter 08|103~MT AM depth|104~MT AM rate|105~MT EQ frequency|106~MT EQ gain|107~MT frequency|108~MT width|109~MT Q|110~MT sample rate|111~MT distortion|112~MT volume|113~MT pan|114|||c~MT delay send|115~MT reverb send|116~MT speed|117~MT amount|118~MT shape|119"],
			["Track 05, LT@1", "LT level|8~LT mute|12~LT parameter 01|16~LT parameter 02|17~LT parameter 03|18~LT parameter 04|19~LT parameter 05|20~LT parameter 06|21~LT parameter 07|22~LT parameter 08|23~LT parameter 09|24~LT parameter 10|25~LT parameter 11|26~LT parameter 12|27~LT parameter 13|28~LT parameter 14|29~LT parameter 15|30~LT parameter 16|31~LT parameter 17|32~LT parameter 18|33~LT parameter 19|34~LT parameter 20|35~LT parameter 21|36~LT parameter 22|37~LT parameter 23|38~LT parameter 24|39"],
			["Track 06, CP@1", "CP level|9~CP mute|13~CP parameter 01|40~CP parameter 02|41~CP parameter 03|42~CP parameter 04|43~CP parameter 05|44~CP parameter 06|45~CP parameter 07|46~CP parameter 08|47~CP parameter 09|48~CP parameter 10|49~CP parameter 11|50~CP parameter 12|51~CP parameter 13|52~CP parameter 14|53~CP parameter 15|54~CP parameter 16|55~CP parameter 17|56~CP parameter 18|57~CP parameter 19|58~CP parameter 20|59~CP parameter 21|60~CP parameter 22|61~CP parameter 23|62~CP parameter 24|63"],
			["Track 07, RS@1", "RS level|10~RS mute|14~RS parameter 01|72~RS parameter 02|73~RS parameter 03|74~RS parameter 04|75~RS parameter 05|76~RS parameter 06|77~RS parameter 07|78~RS parameter 08|79~RS parameter 09|80~RS parameter 10|81~RS parameter 11|82~RS parameter 12|83~RS parameter 13|84~RS parameter 14|85~RS parameter 15|86~RS parameter 16|87~RS parameter 17|88~RS parameter 18|89~RS parameter 19|90~RS parameter 20|91~RS parameter 21|92~RS parameter 22|93~RS parameter 23|94~RS parameter 24|95"],
			["Track 08, CB@1", "CB level|11~CB mute|15~CB parameter 01|96~CB parameter 02|97~CB parameter 03|98~CB parameter 04|99~CB parameter 05|100~CB parameter 06|101~CB parameter 07|102~CB parameter 08|103~CB parameter 09|104~CB parameter 10|105~CB parameter 11|106~CB parameter 12|107~CB parameter 13|108~CB parameter 14|109~CB parameter 15|110~CB parameter 16|111~CB parameter 17|112~CB parameter 18|113~CB parameter 19|114~CB parameter 20|115~CB parameter 21|116~CB parameter 22|117~CB parameter 23|118~CB parameter 24|119"],
			["Track 09, CH@2", "CH level|8~CH mute|12~CH parameter 01|16~CH parameter 02|17~CH parameter 03|18~CH parameter 04|19~CH parameter 05|20~CH parameter 06|21~CH parameter 07|22~CH parameter 08|23~CH parameter 09|24~CH parameter 10|25~CH parameter 11|26~CH parameter 12|27~CH parameter 13|28~CH parameter 14|29~CH parameter 15|30~CH parameter 16|31~CH parameter 17|32~CH parameter 18|33~CH parameter 19|34~CH parameter 20|35~CH parameter 21|36~CH parameter 22|37~CH parameter 23|38~CH parameter 24|39"],
			["Track 10, OH@2", "OH level|9~OH mute|13~OH parameter 01|40~OH parameter 02|41~OH parameter 03|42~OH parameter 04|43~OH parameter 05|44~OH parameter 06|45~OH parameter 07|46~OH parameter 08|47~OH parameter 09|48~OH parameter 10|49~OH parameter 11|50~OH parameter 12|51~OH parameter 13|52~OH parameter 14|53~OH parameter 15|54~OH parameter 16|55~OH parameter 17|56~OH parameter 18|57~OH parameter 19|58~OH parameter 20|59~OH parameter 21|60~OH parameter 22|61~OH parameter 23|62~OH parameter 24|63"],
			["Track 11, RC@2", "RC level|10~RC mute|14~RC parameter 01|72~RC parameter 02|73~RC parameter 03|74~RC parameter 04|75~RC parameter 05|76~RC parameter 06|77~RC parameter 07|78~RC parameter 08|79~RC parameter 09|80~RC parameter 10|81~RC parameter 11|82~RC parameter 12|83~RC parameter 13|84~RC parameter 14|85~RC parameter 15|86~RC parameter 16|87~RC parameter 17|88~RC parameter 18|89~RC parameter 19|90~RC parameter 20|91~RC parameter 21|92~RC parameter 22|93~RC parameter 23|94~RC parameter 24|95"],
			["Track 12, CC@2", "CC level|11~CC Mute|15~CC parameter 01|96~CC parameter 02|97~CC parameter 03|98~CC parameter 04|99~CC parameter 05|100~CC parameter 06|101~CC parameter 07|102~CC parameter 08|103~CC parameter 09|104~CC parameter 10|105~CC parameter 11|106~CC parameter 12|107~CC parameter 13|108~CC parameter 14|109~CC parameter 15|110~CC parameter 16|111~CC parameter 17|112~CC parameter 18|113~CC parameter 19|114~CC parameter 20|115~CC parameter 21|116~CC parameter 22|117~CC parameter 23|118~CC parameter 24|119"],
			["Track 13, M1@3", "M1 level|8~M1 mute|12~M1 parameter 01|16~M1 parameter 02|17~M1 parameter 03|18~M1 parameter 04|19~M1 parameter 05|20~M1 parameter 06|21~M1 parameter 07|22~M1 parameter 08|23~M1 parameter 09|24~M1 parameter 10|25~M1 parameter 11|26~M1 parameter 12|27~M1 parameter 13|28~M1 parameter 14|29~M1 parameter 15|30~M1 parameter 16|31~M1 parameter 17|32~M1 parameter 18|33~M1 parameter 19|34~M1 parameter 20|35~M1 parameter 21|36~M1 parameter 22|37~M1 parameter 23|38~M1 parameter 24|39"],
			["Track 14, M2@3", "M2 level|9~M2 mute|13~M2 parameter 01|40~M2 parameter 02|41~M2 parameter 03|42~M2 parameter 04|43~M2 parameter 05|44~M2 parameter 06|45~M2 parameter 07|46~M2 parameter 08|47~M2 parameter 09|48~M2 parameter 10|49~M2 parameter 11|50~M2 parameter 12|51~M2 parameter 13|52~M2 parameter 14|53~M2 parameter 15|54~M2 parameter 16|55~M2 parameter 17|56~M2 parameter 18|57~M2 parameter 19|58~M2 parameter 20|59~M2 parameter 21|60~M2 parameter 22|61~M2 parameter 23|62~M2 parameter 24|63"],
			["Track 15, M3@3", "M3 level|10~M3 mute|14~M3 parameter 01|72~M3 parameter 02|73~M3 parameter 03|74~M3 parameter 04|75~M3 parameter 05|76~M3 parameter 06|77~M3 parameter 07|78~M3 parameter 08|79~M3 parameter 09|80~M3 parameter 10|81~M3 parameter 11|82~M3 parameter 12|83~M3 parameter 13|84~M3 parameter 14|85~M3 parameter 15|86~M3 parameter 16|87~M3 parameter 17|88~M3 parameter 18|89~M3 parameter 19|90~M3 parameter 20|91~M3 parameter 21|92~M3 parameter 22|93~M3 parameter 23|94~M3 parameter 24|95"],
			["Track 16, M4@3", "M4 level|11~M4 mute|15~M4 parameter 01|96~M4 parameter 02|97~M4 parameter 03|98~M4 parameter 04|99~M4 parameter 05|100~M4 parameter 06|101~M4 parameter 07|102~M4 parameter 08|103~M4 parameter 09|104~M4 parameter 10|105~M4 parameter 11|106~M4 parameter 12|107~M4 parameter 13|108~M4 parameter 14|109~M4 parameter 15|110~M4 parameter 16|111~M4 parameter 17|112~M4 parameter 18|113~M4 parameter 19|114~M4 parameter 20|115~M4 parameter 21|116~M4 parameter 22|117~M4 parameter 23|118~M4 parameter 24|119"]
		]
	]
], Du = Eu.map((e) => e[0]), Ou = /* @__PURE__ */ new Map();
function ku(e) {
	let t = Eu[e - 1];
	if (!t) return null;
	let n = Ou.get(e);
	if (!n) {
		let r = t[2].map(([e, t]) => {
			let [n, r] = e.split("@");
			return {
				name: n,
				channel: Number(r ?? 0),
				params: t.split("~").map(Au)
			};
		});
		Ou.set(e, n = {
			name: t[0],
			tracks: t[1],
			sections: r
		});
	}
	return n;
}
function Au(e) {
	let [t, n, r, i, a] = e.split("|"), [o, s] = r ? r.split("-").map(Number) : [0, 127];
	return {
		name: t,
		cc: Number(n),
		min: o,
		max: s,
		msb: i ? Number(i) : -1,
		centered: a === "c"
	};
}
var ju = (e, t) => e.base[e.def.knobs.findIndex((e) => e.id === t)] ?? 0;
function Mu(e) {
	return e.def.type === "cout" ? (ku(ju(e, "dev"))?.sections[ju(e, "sec")])?.params.find((t) => t.cc === ju(e, "cc") && t.msb === ju(e, "msb")) ?? null : null;
}
// src/addons/audio/modular/words.ts
var Nu = class {
	constructor(e) {
		this.host = e, this.map = {}, this.path = "", this.stop = null, this.live = !1, this.t = (e, t = "") => {
			let n = Object.prototype.hasOwnProperty.call(this.map, e) ? this.map[e] : null;
			return (typeof n == "string" && n ? n : e).replace("%", () => String(t));
		}, e.addController(this);
	}
	hostConnected() {
		this.live = !0, this.bind();
	}
	hostUpdate() {
		this.live && this.host.words.trim() !== this.path && this.bind();
	}
	hostDisconnected() {
		this.live = !1, this.stop?.(), this.stop = null;
	}
	bind() {
		this.stop?.(), this.stop = null, this.map = {}, this.path = (this.host.words ?? "").trim(), this.path && (this.stop = O(this.path, (e) => {
			this.map = e && typeof e == "object" ? e : {}, this.host.requestUpdate();
		}));
	}
}, Pu = {
	audio: "#ff7a45",
	cv: "#58c4ff",
	pitch: "#5fe0a0",
	gate: "#ffd166",
	image: "#ff5fb4"
}, Fu = {
	SIN: "M1 6C4-2 7-2 10 6S16 14 19 6",
	TRI: "M1 6L5.5 1L14.5 11L19 6",
	SAW: "M1 11L10 1V11L19 1V11",
	SQR: "M1 11V1H10V11H19V1"
}, Iu = 40, Lu = 262;
function Ru(e) {
	let { ins: t, outs: n, name: r } = e.def, i = e.def.knobs.filter((e) => !e.hide), a = (e, t) => Math.ceil(e / t), o = r.length > 5 || e.def.image ? 2 : 1;
	for (; 26 + (e.def.image ? 58 : 30) + a(i.length, o) * 45 + (a(t.length, o) + a(n.length, o)) * 38 > Lu;) o++;
	return o;
}
var zu = class extends o {
	constructor(...e) {
		super(...e), this.engine = "", this.rack = "", this.target = "", this.arrange = !1, this.words = "", this.patch = Vl(null), this.order = [], this.held = null, this.tr = new Nu(this).t, this.stop = null, this.resize = null, this.width = 0, this.layout = "", this.drag = null, this.source = null, this.wheelTimer = 0, this.known = null, this.later = 0, this.seen = !0, this.kept = null, this.watch = null, this.was = null, this.macroTimer = 0, this.onMacro = () => {
			this.macroTimer ||= window.setTimeout(() => {
				this.macroTimer = 0;
				let e = new Map(this.source?.getRack().modules.map((e) => [e.id, e]));
				for (let t of this.patch.modules) {
					let n = e.get(t.id);
					n && n.def === t.def && t.by.forEach((e, r) => {
						e && (t.p[r] = n.p[r], e.x.v = n.by[r]?.x.v ?? e.x.v);
					});
				}
				this.requestUpdate();
			}, 80);
		}, this.paint = () => {
			this.attach();
			let e = Math.min(2, globalThis.devicePixelRatio || 1);
			this.source?.faces.clear();
			for (let t of this.faces()) {
				let n = t.querySelector("canvas"), r = t.getBoundingClientRect();
				if (!n || r.bottom < 0 || r.top > innerHeight) continue;
				let i = t.classList.contains("image"), a = Math.round((r.width - 7) * e), o = Math.round((i ? 58 : 30) * e);
				if ((n.width !== a || n.height !== o) && (n.width = a, n.height = o), i) {
					this.source?.faces.set(t.dataset.id, n);
					continue;
				}
				let s = n.getContext?.("2d"), c = this.source?.trace(t.dataset.id);
				if (s && (s.clearRect(0, 0, a, o), c)) {
					s.strokeStyle = t.dataset.color || Pu.audio, s.lineWidth = 1.4 * e, s.lineJoin = "round", s.beginPath();
					for (let e = 0; e < c.length; e++) {
						let t = o / 2 - Math.max(-1.15, Math.min(1.15, c[e])) * o * .4;
						e ? s.lineTo(e / (c.length - 1) * a, t) : s.moveTo(0, t);
					}
					s.stroke();
				}
			}
		}, this.onMove = (e) => {
			let t = this.drag;
			if (t && e.pointerId === t.pid && !(!t.moved && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 4)) {
				if (t.moved = !0, t.t = wl(e.clientX, e.clientY, t.cx, t.cy, t.t), t.macro) return this.source?.moveMacro(t.macro, t.t);
				this.turnTo(t.m, t.i, El(t.m.def.knobs[t.i], t.t));
			}
		}, this.onUp = (e) => {
			let t = this.drag;
			e.pointerId === t?.pid && (this.endTurn(), e.type === "pointerup" && !t.moved && this.source?.picking?.(t.m.id, t.i));
		};
	}
	static {
		this.styles = s`
    :host { display: block; --edge: color-mix(in srgb, var(--sc-base-content, #eee) 16%, transparent); }
    .rack { display: flex; flex-wrap: wrap; align-content: flex-start; }
    .face {
      position: relative; box-sizing: border-box; height: ${Lu}px; display: flex; flex-direction: column; align-items: stretch;
      background: var(--sc-base-100, #1d2027); border: 1px solid var(--edge); border-width: 1px 1px 1px 0; color: var(--sc-base-content, #eee);
    }
    .face.on { background: var(--sc-base-200, #2a2e38); }
    .name {
      all: unset; box-sizing: border-box; flex: none; cursor: pointer; height: 26px; line-height: 26px; text-align: center; font-size: calc(11px * var(--sonic-text-scale, 1)); font-weight: 700;
      letter-spacing: 0.02em; white-space: nowrap; overflow: hidden;
    }
    .name:focus-visible, .knob:focus-visible { outline: 2px solid var(--sc-primary, #2563eb); outline-offset: -2px; }
    canvas { display: block; flex: none; height: 30px; margin: 0 3px; width: calc(100% - 6px); background: #08090c; border-radius: 3px; }
    .image canvas { height: 58px; }
    .row { display: flex; flex-wrap: wrap; justify-content: center; }
    .knobs { flex: 1; align-content: center; }
    .knob {
      box-sizing: border-box; width: ${39}px; height: 45px; display: flex; flex-direction: column; align-items: center; justify-content: center;
      cursor: grab; touch-action: pan-y; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
    }
    /* sur le cadran le doigt tourne, sur le nom il fait défiler */
    .knob svg { width: 100%; height: 28px; display: block; touch-action: none; }
    .knob span { font-size: calc(9px * var(--sonic-text-scale, 1)); line-height: 13px; white-space: nowrap; }
    .knob.turning span { font-weight: 700; font-size: calc(11px * var(--sonic-text-scale, 1)); color: var(--sc-primary, #ff7a45); background: var(--sc-base, #111); padding: 0 3px; border-radius: 3px; z-index: 5; position: relative; }
    .knob.held .cap { stroke: var(--sc-primary, #ff7a45); stroke-width: 2; }
    .knob.mine { background: color-mix(in srgb, var(--sc-primary, #ff7a45) 26%, transparent); border-radius: 4px; }
    .picking .knob { cursor: pointer; }
    .picking .knob .cap { stroke: var(--sc-base-content, #eee); stroke-width: 1.5; stroke-dasharray: 3 2; }
    .track { fill: none; stroke: var(--edge); stroke-width: 3; }
    .arc { fill: none; stroke: var(--sc-primary, #ff7a45); stroke-width: 3; }
    .cap { fill: color-mix(in srgb, var(--sc-base-content, #eee) 22%, var(--sc-base, #111)); }
    .hand { stroke: var(--sc-base-content, #eee); stroke-width: 2.2; stroke-linecap: round; }
    .outs { background: color-mix(in srgb, var(--sc-base-content, #eee) 9%, transparent); }
    sonic-jack { --sonic-jack-width: ${39}px; --sonic-jack-height: 38px; }
    sonic-jack span { font-size: calc(9px * var(--sonic-text-scale, 1)); }
    .wave { display: block; width: 18px; height: 10px; margin: 0 auto; }
    .wave path { fill: none; stroke: var(--sc-base-content, #eee); stroke-width: 1.6; stroke-linejoin: round; }
    sonic-cables { --sonic-cable-width: 3.5px; --sonic-cable-opacity: 0.78; }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.bind(), typeof IntersectionObserver == "function" && (this.watch = new IntersectionObserver((e) => {
			this.seen = e[e.length - 1].isIntersecting;
			let t = this.seen ? this.kept : null;
			t && (this.kept = null, this.show(t));
		}, { rootMargin: "300px" }), this.watch.observe(this)), typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(() => {
			let e = Math.floor(this.clientWidth);
			e !== this.width && (this.width = e, this.sort());
		}), this.resize.observe(this));
	}
	disconnectedCallback() {
		this.stop?.(), this.stop = null, clearTimeout(this.later), this.watch?.disconnect(), this.seen = !0, this.resize?.disconnect(), this.source?.onTraces.delete(this.paint), this.source?.onMacro.delete(this.onMacro), clearTimeout(this.macroTimer), this.source = null, this.endTurn(), clearTimeout(this.wheelTimer), super.disconnectedCallback();
	}
	bind() {
		this.stop?.(), this.stop = null, this.rack.trim() && (this.stop = O(this.rack.trim(), (e) => {
			let t = Vl(e);
			clearTimeout(this.later), this.kept = null;
			let n = new Set(this.patch.modules.map((e) => e.id + e.def.type)), r = t.modules.filter((e) => !n.has(e.id + e.def.type)).length;
			this.hasUpdated && this.patch.modules.length && r > 40 ? this.later = window.setTimeout(() => this.seen ? this.show(t) : this.kept = t, 250) : this.show(t);
		}));
	}
	show(e) {
		this.patch = e, this.sort();
	}
	links() {
		return this.patch.cables.map((e) => [U(e.from), U(e.to)]);
	}
	sort() {
		let e = this.patch.modules.map((e) => e.id), t = JSON.stringify([
			e,
			this.links(),
			this.width,
			this.arrange
		]);
		if (t === this.layout) return;
		if (this.layout = t, !this.arrange) {
			this.order = e;
			return;
		}
		let n = new Set(e), r = this.order.filter((e) => n.has(e)), i = r.length * 2 < e.length ? Yl(this.patch) : r, a = [...i, ...e.filter((e) => !i.includes(e))], o = new Map(this.patch.modules.map((e) => [e.id, Ru(e) * Iu])), s = this.patch.modules.find((e) => e.def.type === "out");
		this.order = Jl(a, o, this.links(), Math.max(120, this.width), Lu, s?.id);
	}
	willUpdate(e) {
		e.has("arrange") && this.sort(), e.has("order") && this.hasUpdated && (this.was = this.spots());
	}
	spots() {
		return new Map(this.faces().map((e) => [e.dataset.id, e.getBoundingClientRect()]));
	}
	faces() {
		return [...this.renderRoot.querySelectorAll(".face")];
	}
	updated(e) {
		e.has("rack") && e.get("rack") !== void 0 && this.bind(), this.attach(), this.was && this.glide(this.was), this.was = null, e.has("patch") && this.reveal(), this.paint();
	}
	reveal() {
		let e = new Set(this.patch.modules.map((e) => e.id)), t = this.patch.selected, n = this.known && e.has(t) && !this.known.has(t) && e.size === this.known.size + 1;
		this.known = e, n && this.faces().find((e) => e.dataset.id === t)?.scrollIntoView({
			block: "center",
			behavior: "smooth"
		});
	}
	glide(e) {
		let t = this.renderRoot.querySelector("sonic-cables");
		if (t?.refresh(), typeof matchMedia != "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let n = [];
		for (let t of this.faces()) {
			let r = e.get(t.dataset.id);
			if (!r || typeof t.animate != "function") continue;
			let i = t.getBoundingClientRect(), a = r.left - i.left, o = r.top - i.top;
			Math.abs(a) + Math.abs(o) < 2 || n.push(t.animate([{ transform: `translate(${a}px,${o}px)` }, { transform: "none" }], {
				duration: 320,
				easing: "cubic-bezier(.2,.7,.2,1)"
			}));
		}
		if (!n.length) return;
		let r = !0, i = () => {
			t?.refresh(), r && this.isConnected && requestAnimationFrame(i);
		};
		i(), Promise.allSettled(n.map((e) => e.finished)).then(() => {
			r = !1, requestAnimationFrame(() => t?.refresh());
		});
	}
	attach() {
		let e = this.engine ? E(this, this.engine) : null, t = e instanceof $ ? e : null;
		t !== this.source && (this.source?.onTraces.delete(this.paint), this.source?.onMacro.delete(this.onMacro), this.source = t, t?.onTraces.add(this.paint), t?.onMacro.add(this.onMacro));
	}
	press(e, t, n) {
		if (this.drag || e.pointerType === "mouse" && e.button !== 0) return;
		let r = e.currentTarget.querySelector("svg").getBoundingClientRect();
		this.drag = {
			pid: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			cx: r.x + r.width / 2,
			cy: r.y + r.height / 2,
			t: Tl(t.def.knobs[n], t.p[n]),
			m: t,
			i: n,
			moved: !1,
			macro: ""
		};
		let i = t.by[n];
		i && !i.x.auto && Object.assign(this.drag, {
			macro: i.x.id,
			t: i.x.v
		}), window.addEventListener("pointermove", this.onMove), window.addEventListener("pointerup", this.onUp), window.addEventListener("pointercancel", this.onUp);
	}
	endTurn() {
		window.removeEventListener("pointermove", this.onMove), window.removeEventListener("pointerup", this.onUp), window.removeEventListener("pointercancel", this.onUp), this.drag = null, this.held && this.commit(), this.held = null;
	}
	turnTo(e, t, n) {
		this.held = {
			id: e.id,
			i: t,
			v: n
		}, this.source?.turn(e.id, t, n);
	}
	commit() {
		let e = this.held, t = e && this.patch.modules.find((t) => t.id === e.id);
		if (!e || !t) return;
		let n = t.by[e.i], r = n?.x.auto ? Ll(n.x, t.def.knobs[e.i], e.v) : e.v;
		t.base[e.i] = r, t.p[e.i] = e.v, this.target && F(this.target, {
			type: "knob",
			payload: {
				id: t.id,
				k: t.def.knobs[e.i].id,
				v: r
			}
		});
	}
	step(e, t, n) {
		let r = e.by[t];
		if (r && !r.x.auto) return this.source?.moveMacro(r.x.id, r.x.v + (n < e.p[t] ? -.02 : n > e.p[t] ? .02 : 0) * (r.t.b < r.t.a ? -1 : 1));
		this.turnTo(e, t, n), clearTimeout(this.wheelTimer), this.wheelTimer = window.setTimeout(() => {
			this.commit(), this.held = null;
		}, 350);
	}
	onKey(e, t, n) {
		let r = t.def.knobs[n], i = {
			ArrowRight: 1,
			ArrowUp: 1,
			ArrowLeft: -1,
			ArrowDown: -1
		}[e.key];
		if (!i && e.key !== "Home" && e.key !== "Delete") return;
		e.preventDefault();
		let a = this.held?.id === t.id && this.held.i === n ? this.held.v : t.p[n];
		this.step(t, n, i ? r.step >= 1 ? El(r, Tl(r, a + i * r.step)) : El(r, Tl(r, a) + i * .02) : r.def);
	}
	knob(e, t, n) {
		let r = this.held?.id === e.id && this.held.i === n ? this.held : null, i = r ? r.v : e.p[n], a = (Tl(t, i) * 270 - 135) * (Math.PI / 180), o = (Tl(t, t.min < 0 && t.max > 0 ? 0 : t.min) * 270 - 135) * (Math.PI / 180), s = (e, t) => `${(16 + Math.sin(e) * t).toFixed(2)} ${(16 - Math.cos(e) * t).toFixed(2)}`, l = (e, t) => {
			let [n, r] = e < t ? [e, t] : [t, e];
			return `M${s(n, 13)}A13 13 0 ${+(r - n > Math.PI)} 1 ${s(r, 13)}`;
		}, d = t.names ? this.tr(Cl(t, i)) : Cl(t, i), f = e.by[n], p = f && !f.x.auto;
		return c`<div class=${`knob${r ? " turning" : ""}${p ? " held" : ""}${f && f.x.id === this.source?.focused ? " mine" : ""}`} role="slider" tabindex="0" title=${`${this.tr(t.label)} : ${d}${p ? ` · macro ${f.x.id}` : ""}`}
      aria-label=${`${this.tr(e.def.name)} ${this.tr(t.label)}`} aria-valuemin=${t.min} aria-valuemax=${t.max} aria-valuenow=${i} aria-valuetext=${d}
      @pointerdown=${(t) => this.press(t, e, n)} @dblclick=${() => this.step(e, n, t.def)} @keydown=${(t) => this.onKey(t, e, n)}
    >${u`<svg viewBox="0 0 32 32" aria-hidden="true"><path class="track" d=${l(-2.356, 2.356)}></path><path class="arc" d=${l(o, a)}></path><circle class="cap" cx="16" cy="16" r="9.5"></circle><path class="hand" d=${`M${s(a, 3)}L${s(a, 9)}`}></path></svg>`}<span>${r || t.names ? d : this.tr(t.label)}</span></div>`;
	}
	face(e) {
		let { def: t } = e, n = e.id === this.patch.selected, r = this.tr(t.name), i = (e) => `${r} · ${e}`;
		return c`<section class=${`face${n ? " on" : ""}${t.image ? " image" : ""}`} data-id=${e.id} data-color=${Pu[t.outs[0]?.kind ?? "audio"]} style="width:${Ru(e) * Iu}px" aria-label=${r}>
      <button class="name" type="button" title=${this.tr(t.hint)} aria-pressed=${n ? "true" : "false"} @click=${() => this.target && F(this.target, {
			type: "select",
			payload: { id: e.id }
		})}>${Mu(e)?.name ?? r}</button>
      <canvas aria-hidden="true"></canvas>
      <div class="row knobs">${t.knobs.map((t, n) => t.hide ? l : this.knob(e, t, n))}</div>
      ${t.ins.length ? c`<div class="row">${t.ins.map((t) => c`<sonic-jack group=${this.group()} kind="in" .jackId=${`${e.id}.${t.id}`} .label=${i(this.tr(t.label))} .signal=${t.kind ?? ""} .color=${t.kind ? Pu[t.kind] : ""}><span>${this.tr(t.label)}</span></sonic-jack>`)}</div>` : l}
      ${t.outs.length ? c`<div class="row outs">${t.outs.map((t) => c`<sonic-jack group=${this.group()} kind="out" .jackId=${`${e.id}.${t.id}`} .label=${i(this.tr(t.label))} .signal=${t.kind === "image" ? "image" : ""} .color=${Pu[t.kind]}>${Fu[t.label] ? u`<svg class="wave" viewBox="0 0 20 12" aria-hidden="true"><path d=${Fu[t.label]}></path></svg>` : c`<span>${this.tr(t.label)}</span>`}</sonic-jack>`)}</div>` : l}
    </section>`;
	}
	group() {
		return `modular:${this.rack}`;
	}
	render() {
		let e = new Map(this.patch.modules.map((e) => [e.id, e])), t = this.order.map((t) => e.get(t)).filter((e) => !!e);
		return c`<sonic-cables signal-label=${this.tr("Une image va sur une prise rose")} group=${this.group()} links=${this.rack ? `${this.rack}.cables` : ""} target=${this.target}>
      <div class=${this.source?.picking ? "rack picking" : "rack"}>${re(t, (e) => e.id, (e) => this.face(e))}</div>
    </sonic-cables>`;
	}
};
D([f({ type: String })], zu.prototype, "engine", void 0), D([f({ type: String })], zu.prototype, "rack", void 0), D([f({ type: String })], zu.prototype, "target", void 0), D([f({ type: Boolean })], zu.prototype, "arrange", void 0), D([f({ type: String })], zu.prototype, "words", void 0), D([m()], zu.prototype, "patch", void 0), D([m()], zu.prototype, "order", void 0), D([m()], zu.prototype, "held", void 0), zu = D([d("sonic-modular-rack")], zu);
// src/addons/audio/modular/macros.ts
var Bu = class extends o {
	constructor(...e) {
		super(...e), this.engine = "", this.midi = "", this.target = "", this.notice = "", this.words = "", this.open = "", this.learning = !1, this.picking = !1, this.tr = new Nu(this).t, this.source = null, this.input = null, this.raf = 0, this.timer = null, this.rack = null, this.off = null, this.look = () => {
			this.raf = requestAnimationFrame(this.look);
			let e = this.engine ? E(this, this.engine) : null, t = e instanceof $ ? e : null;
			t !== this.source && (this.source?.onMacro.delete(this.onMacro), this.source = t, t?.onMacro.add(this.onMacro));
			let n = this.midi ? E(this, this.midi) : null, r = n instanceof G ? n : null;
			r !== this.input && (this.input?.onInput.delete(this.onMidi), this.input = r, r?.onInput.add(this.onMidi), this.requestUpdate());
			let i = t?.getRack() ?? null;
			i !== this.rack && (this.rack = i, r && !r.active && !r.autostart && this.list().some((e) => e.midi) && (r.autostart = !0), this.requestUpdate());
		}, this.onMacro = (e) => {
			this.requestUpdate(), e && this.saveSoon();
		}, this.onPick = (e, t) => {
			let n = this.list().find((e) => e.id === this.open), r = this.source?.getRack().modules.find((t) => t.id === e);
			if (!n || !r) return;
			let i = r.def.knobs[t].id, a = n.on.map(Vu), o = a.findIndex((t) => t.m === e && t.t === r.def.type && t.k === i);
			if (o >= 0) a.splice(o, 1);
			else if (a.length >= 12) return this.say(this.tr("% réglages au plus par macro.", 12), "warning");
			else if (r.by[t] && !r.by[t].x.auto) return this.say(this.tr("Ce réglage est déjà tenu par la macro %.", r.by[t].x.id), "warning");
			else {
				let n = Tl(r.def.knobs[t], r.base[t]);
				a.push({
					m: e,
					t: r.def.type,
					k: i,
					a: Math.max(0, n - .25),
					b: Math.min(1, n + .25),
					s: 0,
					c: 0
				});
			}
			this.edit(n.id, { on: a });
		}, this.onMidi = (e) => {
			let [t, n] = Hu(e);
			if (t) {
				if (this.learning && this.open && e.kind !== "noteOff") this.learning = !1, this.edit(this.open, { midi: t });
				else for (let e of this.list()) e.midi === t && this.source?.moveMacro(e.id, n);
			}
		}, this.held = null;
	}
	static {
		this.styles = s`
    :host { display: block; color: var(--sc-base-content, #eee); --edge: color-mix(in srgb, var(--sc-base-content, #eee) 16%, transparent); }
    .strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(36px, 1fr)); max-width: 760px; }
    .cell { display: flex; flex-direction: column; align-items: center; min-width: 0; }
    .knob { cursor: grab; touch-action: pan-y; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; padding: 3px 2px 0; }
    .knob svg { width: 32px; height: 32px; display: block; touch-action: none; }
    button { all: unset; box-sizing: border-box; cursor: pointer; }
    button:focus-visible, .knob:focus-visible { outline: 2px solid var(--sc-primary, #2563eb); outline-offset: -2px; border-radius: 4px; }
    button[disabled] { opacity: 0.4; cursor: default; }
    .name { width: 100%; height: 26px; line-height: 24px; text-align: center; font-size: calc(10px * var(--sonic-text-scale, 1)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 1px; border-bottom: 2px solid transparent; }
    .cell.on .name { border-color: var(--sc-primary, #ff7a45); font-weight: 700; }
    .track { fill: none; stroke: var(--edge); stroke-width: 3; }
    .arc { fill: none; stroke: var(--sc-primary, #ff7a45); stroke-width: 3; }
    .cap { fill: color-mix(in srgb, var(--sc-base-content, #eee) 22%, var(--sc-base, #111)); }
    .hand { stroke: var(--sc-base-content, #eee); stroke-width: 2.2; stroke-linecap: round; }
    .edit { border-top: 1px solid var(--edge); padding: 6px 10px 8px; max-height: 34svh; overflow: auto; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
    .bar strong { flex: 1 1 60px; font-size: calc(13px * var(--sonic-text-scale, 1)); }
    .row { display: grid; grid-template-columns: minmax(0, 1fr) 52px 52px 60px 44px 30px; align-items: center; gap: 2px; margin-top: 4px; font-size: calc(11px * var(--sonic-text-scale, 1)); text-align: center; }
    .row > span:first-child { text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 700; }
    .row .knob { display: flex; flex-direction: column; align-items: center; padding: 0; }
    .row .knob svg { width: 26px; height: 26px; }
    .row .knob span { font-size: calc(10px * var(--sonic-text-scale, 1)); white-space: nowrap; }
    .shape { display: block; width: 52px; height: 34px; border: 1px solid var(--edge); border-radius: 4px; }
    .shape svg { width: 100%; height: 100%; display: block; }
    .shape path { fill: none; stroke: var(--sc-primary, #ff7a45); stroke-width: 1.8; }
    .shape circle { fill: var(--sc-base-content, #eee); }
    .x { height: 34px; font-size: 18px; line-height: 34px; text-align: center; }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.raf = requestAnimationFrame(this.look);
	}
	disconnectedCallback() {
		cancelAnimationFrame(this.raf), this.source?.mark("", null), this.source?.onMacro.delete(this.onMacro), this.input?.onInput.delete(this.onMidi), this.source = this.input = null, this.off?.(), this.timer && this.save(), super.disconnectedCallback();
	}
	list() {
		return this.source?.getRack().macros ?? [];
	}
	saveSoon() {
		this.timer && clearTimeout(this.timer), this.timer = setTimeout(() => this.save(), 400);
	}
	save() {
		this.timer && clearTimeout(this.timer), this.timer = null, this.send(this.list());
	}
	send(e) {
		this.target && F(this.target, {
			type: "macros",
			payload: e.map((e) => ({
				v: e.v,
				auto: e.auto,
				midi: e.midi,
				on: e.auto ? [] : e.on.map((e) => ({ ...e }))
			}))
		});
	}
	say(e, t = "info") {
		this.notice && y(this.notice, {
			text: e,
			status: t,
			n: Date.now()
		});
	}
	edit(e, t) {
		this.timer && clearTimeout(this.timer), this.timer = null, this.send(this.list().map((n) => n.id === e ? {
			...n,
			..."on" in t ? { auto: !1 } : {},
			...t
		} : n));
	}
	editTarget(e, t, n) {
		this.edit(e.id, { on: e.on.map((e, r) => ({
			...Vu(e),
			...r === t ? n : {}
		})) });
	}
	show(e) {
		this.open = this.open === e ? "" : e, this.learning = !1, this.pick(!1);
	}
	pick(e) {
		this.picking = e, this.source?.mark(this.open, e ? this.onPick : null);
	}
	learn() {
		if (this.learning) {
			this.learning = !1;
			return;
		}
		let e = this.input;
		if (!e) return;
		e.start(), this.learning = !0, this.say(this.tr("Bouge un contrôle de ton appareil MIDI.")), this.off?.();
		let t = setInterval(() => {
			let t = e.getState();
			if (!this.learning) return this.off?.();
			t.status === "unsupported" || t.status === "denied" || t.status === "error" ? (this.learning = !1, this.say(t.status === "unsupported" ? this.tr("Ce navigateur ne gère pas le MIDI. Essaie Chrome, Edge ou Firefox.") : t.status === "denied" ? this.tr("L’accès au MIDI est refusé dans ce navigateur.") : t.error ?? this.tr("MIDI indisponible"), "error")) : t.status === "ready" && !t.inputs.length && (this.learning = !1, this.say(this.tr("Aucun appareil MIDI branché."), "warning"));
		}, 400);
		this.off = () => {
			clearInterval(t), this.off = null;
		};
	}
	drag(e, t, n) {
		if (e.pointerType === "mouse" && e.button !== 0) return;
		let { clientX: r, clientY: i, pointerId: a } = e, o = e.currentTarget.querySelector("svg").getBoundingClientRect(), s = t, c = !1, l = (e) => {
			e.pointerId === a && (!c && Math.hypot(e.clientX - r, e.clientY - i) < 4 || (c = !0, s = wl(e.clientX, e.clientY, o.x + o.width / 2, o.y + o.height / 2, s), n(s, !1)));
		}, u = (e) => {
			e.pointerId === a && (window.removeEventListener("pointermove", l), window.removeEventListener("pointerup", u), window.removeEventListener("pointercancel", u), c && n(s, !0));
		};
		window.addEventListener("pointermove", l), window.addEventListener("pointerup", u), window.addEventListener("pointercancel", u);
	}
	knob(e, t, n, r, i, a = 0) {
		let o = (e) => (Math.min(1, Math.max(0, e)) * 270 - 135) * (Math.PI / 180), s = (e, t) => `${(16 + Math.sin(e) * t).toFixed(2)} ${(16 - Math.cos(e) * t).toFixed(2)}`, l = (e, t) => `M${s(e, 13)}A13 13 0 ${+(t - e > Math.PI)} 1 ${s(t, 13)}`, d = o(e), f = o(a);
		return c`<div class="knob" role="slider" tabindex="0" title=${`${t} : ${n}`} aria-label=${t} aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(e * 100)} aria-valuetext=${n}
      @pointerdown=${(t) => this.drag(t, e, i)} @dblclick=${() => i(r, !0)} @keydown=${(t) => {
			let n = {
				ArrowRight: .02,
				ArrowUp: .02,
				ArrowLeft: -.02,
				ArrowDown: -.02
			}[t.key];
			n && (t.preventDefault(), i(Math.min(1, Math.max(0, e + n)), !0));
		}}
    >${u`<svg viewBox="0 0 32 32" aria-hidden="true"><path class="track" d=${l(-2.356, 2.356)}></path><path class="arc" d=${l(Math.min(d, f), Math.max(d, f))}></path><circle class="cap" cx="16" cy="16" r="9.5"></circle><path class="hand" d=${`M${s(d, 3)}L${s(d, 9)}`}></path></svg>`}</div>`;
	}
	row(e, t, n) {
		let r = (this.source?.getRack())?.modules.find((e) => e.id === t.m && e.def.type === t.t), i = xl.get(t.t), a = i?.knobs.find((e) => e.id === t.k);
		if (!i || !a) return l;
		let o = {
			...Vu(t),
			...this.held?.i === n ? this.held.t : {}
		}, s = `${this.tr(i.name)} ${this.tr(a.label)}`, d = (t) => (r, i) => {
			let a = Math.round((t === "c" ? r * 2 - 1 : r) * 1e3) / 1e3;
			this.held = i ? null : {
				i: n,
				t: { [t]: a }
			}, i && this.editTarget(e, n, { [t]: a }), this.requestUpdate();
		}, f = Array.from({ length: 41 }, (e, t) => `${t ? "L" : "M"}${3 + t / 40 * 46} ${30 - jl(t / 40, o.s, o.c) * 26}`).join("");
		return c`<div class="row" style=${r ? "" : "opacity:.45"}>
      <span title=${r ? s : `${s} ${this.tr("(absent de ce patch)")}`}>${s}</span>
      ${this.end(o.a, `${s}, ${this.tr("minimum")}`, Cl(a, El(a, o.a)), d("a"))}
      ${this.end(o.b, `${s}, ${this.tr("maximum")}`, Cl(a, El(a, o.b)), d("b"))}
      <sonic-pop placement="bottom"><button class="shape" type="button" aria-label=${`${this.tr("Forme")} : ${this.tr(Dl[o.s])}`}>${u`<svg viewBox="0 0 52 34" aria-hidden="true"><path d=${f}></path><circle cx=${3 + e.v * 46} cy=${30 - jl(e.v, o.s, o.c) * 26} r="2.6"></circle></svg>`}</button>
        <sonic-menu slot="content" direction="column" align="left" size="sm">${Dl.map((t, r) => c`<sonic-menu-item ?active=${r === o.s} @click=${() => this.editTarget(e, n, { s: r })}>${this.tr(t)}</sonic-menu-item>`)}</sonic-menu></sonic-pop>
      ${this.knob((o.c + 1) / 2, `${s}, ${this.tr("courbure")}`, `${Math.round(o.c * 100)} %`, .5, d("c"), .5)}
      <button class="x" type="button" aria-label=${this.tr("Retirer %", s)} @click=${() => this.edit(e.id, { on: e.on.filter((e, t) => t !== n).map(Vu) })}>×</button>
    </div>`;
	}
	end(e, t, n, r) {
		return c`<div>${this.knob(e, t, n, e, r)}<span>${n}</span></div>`;
	}
	editor(e) {
		return c`<div class="edit">
      <div class="bar">
        <strong>Macro ${e.id}</strong>
        ${this.input ? c`<sonic-button size="xs" variant="outline" type=${this.learning ? "primary" : "default"} @click=${() => this.learn()}>${this.learning ? this.tr("Bouge un contrôle…") : e.midi ? zl(e.midi, this.tr) : this.tr("Apprendre MIDI")}</sonic-button>` : l}
        ${e.midi && !this.learning ? c`<sonic-button size="xs" variant="ghost" @click=${() => this.edit(e.id, { midi: "" })}>${this.tr("Oublier le MIDI")}</sonic-button>` : l}
        <sonic-button size="xs" variant=${this.picking ? "default" : "outline"} type=${this.picking ? "primary" : "default"} @click=${() => this.pick(!this.picking)}>${this.picking ? this.tr("Touche un potard du rack") : this.tr("Choisir les potards")}</sonic-button>
        ${e.auto || Number(e.id) > 8 ? l : c`<sonic-button size="xs" variant="ghost" @click=${() => this.edit(e.id, {
			auto: !0,
			v: .5,
			on: void 0
		})}>${this.tr("Automatique")}</sonic-button>`}
        ${this.list().length < 16 ? c`<sonic-button size="xs" variant="ghost" @click=${() => this.add()}>${this.tr("Nouvelle macro")}</sonic-button>` : l}
        <button class="x" type="button" style="width:30px;margin-left:auto" aria-label=${this.tr("Fermer")} @click=${() => this.show(e.id)}>×</button>
      </div>
      ${e.on.length ? c`<div class="row"><span></span><span>Min</span><span>Max</span><span>${this.tr("Courbe")}</span><span>${this.tr("Pente")}</span><span></span></div>` : l}
      ${e.on.map((t, n) => this.row(e, t, n))}
    </div>`;
	}
	add() {
		let e = this.list();
		this.send([...e, {
			id: String(e.length + 1),
			v: 0,
			auto: !1,
			midi: "",
			on: []
		}]), this.show(String(e.length + 1));
	}
	render() {
		let e = this.list(), t = e.find((e) => e.id === this.open);
		return c`<div class="strip">${re(e, (e) => e.id, (e) => {
			let t = this.tr(Rl(e));
			return c`<div class=${e.id === this.open ? "cell on" : "cell"} style=${e.on.length ? "" : "opacity:.5"}>
          ${this.knob(e.v, `Macro ${e.id} ${t}`, `${Math.round(e.v * 100)} %`, e.auto ? .5 : 0, (t) => this.source?.moveMacro(e.id, t), e.auto ? .5 : 0)}
          <button class="name" type="button" aria-expanded=${e.id === this.open ? "true" : "false"} title=${`Macro ${e.id} : ${t}`} @click=${() => this.show(e.id)}>${t}</button>
        </div>`;
		})}</div>${t ? this.editor(t) : l}`;
	}
};
D([f({ type: String })], Bu.prototype, "engine", void 0), D([f({ type: String })], Bu.prototype, "midi", void 0), D([f({ type: String })], Bu.prototype, "target", void 0), D([f({
	type: String,
	attribute: "notice-provider"
})], Bu.prototype, "notice", void 0), D([f({ type: String })], Bu.prototype, "words", void 0), D([m()], Bu.prototype, "open", void 0), D([m()], Bu.prototype, "learning", void 0), D([m()], Bu.prototype, "picking", void 0), Bu = D([d("sonic-modular-macros")], Bu);
var Vu = (e) => ({
	...e,
	a: Math.min(1, Math.max(0, e.a)),
	b: Math.min(1, Math.max(0, e.b))
});
function Hu(e) {
	switch (e.kind) {
		case "cc": return [`cc.${e.ch}.${e.cc}`, e.value];
		case "noteOn": return [`note.${e.ch}.${e.note}`, e.vel];
		case "noteOff": return [`note.${e.ch}.${e.note}`, 0];
		case "bend": return [`bend.${e.ch}`, (e.value + 1) / 2];
		case "pressure": return [`press.${e.ch}`, e.value];
		default: return ["", 0];
	}
}
// src/addons/audio/mic.ts
var Uu = "sonic-mic";
function Wu(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = ve(t.monitor);
	r !== void 0 && (n.monitor = r);
	let i = k(t.gain, 0, 4);
	i !== void 0 && (n.gain = i), typeof t.deviceId == "string" && (n.deviceId = t.deviceId);
	let a = ve(t.echoCancellation);
	a !== void 0 && (n.echoCancellation = a);
	let o = ve(t.noiseSuppression);
	o !== void 0 && (n.noiseSuppression = o);
	let s = ve(t.autoGain);
	s !== void 0 && (n.autoGain = s);
	let c = k(t.rate, 0, 60);
	return c !== void 0 && (n.rate = c), n;
}
var Gu = class extends o {
	constructor(...e) {
		super(...e), this.active = !1, this.autostart = !1, this.monitor = !1, this.gain = 1, this.deviceId = "", this.echoCancellation = !1, this.noiseSuppression = !1, this.autoGain = !1, this.channels = 0, this.rate = 15, this.control = "", this.outDataProvider = "", this.stream = null, this.source = null, this.out = null, this.meter = null, this.meterData = null, this.state = {
			status: "idle",
			error: null,
			active: !1,
			rms: 0,
			peak: 0,
			db: -100,
			monitor: !1,
			deviceId: null,
			devices: [],
			settings: {
				monitor: !1,
				gain: 1,
				deviceId: "",
				echoCancellation: !1,
				noiseSuppression: !1,
				autoGain: !1,
				rate: 15
			}
		}, this.fromControl = {}, this.restartQueued = !1, this.wantActive = !1, this.opening = !1, this.token = 0, this.timer = null, this.unsubs = [], this.cancelGesture = null, this.unsubscribeEngine = null, this.lastSettings = null, this.publishQueued = !1;
	}
	static {
		this.styles = s`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.unsubscribeEngine = T.get().onChange(() => this.wire()), this.lastSettings = this.settings(), this.state = {
			...this.state,
			settings: this.lastSettings
		}, this.publish();
	}
	disconnectedCallback() {
		this.cancelGesture?.(), this.cancelGesture = null, this.unsubscribeEngine?.();
		for (let e of this.unsubs) e();
		this.unsubs = [], this.close("idle"), super.disconnectedCallback();
	}
	updated(e) {
		e.has("active") && this.setActive(this.active), e.has("autostart") && (this.cancelGesture?.(), this.cancelGesture = this.autostart ? Cc(() => this.start()) : null), [
			"monitor",
			"gain",
			"deviceId",
			"echoCancellation",
			"noiseSuppression",
			"autoGain",
			"rate"
		].some((t) => e.has(t) && e.get(t) !== void 0) ? this.applySettings() : (e.has("monitor") || e.has("gain")) && this.wire(), e.has("control") && this.listenControl();
	}
	start() {
		this.setActive(!0);
	}
	stop() {
		this.setActive(!1);
	}
	getState() {
		return {
			...this.state,
			devices: [...this.state.devices]
		};
	}
	getAudioOutput() {
		return this.out;
	}
	settings() {
		return {
			monitor: !!this.monitor,
			gain: Number.isFinite(this.gain) ? Math.min(4, Math.max(0, this.gain)) : 1,
			deviceId: this.deviceId || "",
			echoCancellation: !!this.echoCancellation,
			noiseSuppression: !!this.noiseSuppression,
			autoGain: !!this.autoGain,
			rate: Number.isFinite(this.rate) ? Math.min(60, Math.max(0, this.rate)) : 15,
			...this.fromControl
		};
	}
	listenControl() {
		for (let e of this.unsubs) e();
		this.unsubs = [], Object.keys(this.fromControl).length && (this.fromControl = {}, this.applySettings()), this.control && this.unsubs.push(O(this.control, (e) => {
			if (!e || typeof e != "object") return;
			this.fromControl = Wu(e), this.applySettings();
			let t = ve(e.active);
			t !== void 0 && this.setActive(t);
		}));
	}
	applySettings() {
		let e = this.settings(), t = this.lastSettings ?? e;
		this.lastSettings = e, (e.deviceId !== t.deviceId || e.echoCancellation !== t.echoCancellation || e.noiseSuppression !== t.noiseSuppression || e.autoGain !== t.autoGain) && (this.stream || this.opening) && this.queueRestart(), (e.monitor !== t.monitor || e.gain !== t.gain) && this.wire(), e.rate !== t.rate && this.meter && this.startMeter(), JSON.stringify(e) !== JSON.stringify(this.state.settings) && this.patch({ settings: e });
	}
	queueRestart() {
		this.restartQueued || (this.restartQueued = !0, queueMicrotask(() => {
			this.restartQueued = !1, this.isConnected && (this.stream || this.opening) && this.restart();
		}));
	}
	setActive(e) {
		this.wantActive = e, e && !this.stream && !this.opening && this.open(), !e && (this.stream || this.opening) && this.close("idle");
	}
	restart() {
		this.close("idle"), this.wantActive && this.open();
	}
	async open() {
		let e = ++this.token;
		this.opening = !0, this.patch({
			status: "requesting",
			error: null
		}), T.get().unlock();
		let t = this.settings(), n = await yc({ audio: {
			deviceId: t.deviceId ? { exact: t.deviceId } : void 0,
			echoCancellation: t.echoCancellation,
			noiseSuppression: t.noiseSuppression,
			autoGainControl: t.autoGain,
			...this.channels > 0 ? { channelCount: { ideal: Math.min(32, Math.round(this.channels)) } } : {}
		} }, "micro");
		if (e !== this.token) {
			"stream" in n && bc(n.stream);
			return;
		}
		if (this.opening = !1, !("stream" in n)) {
			this.patch({
				status: n.status,
				error: n.error,
				active: !1
			});
			return;
		}
		if (!this.wantActive) {
			bc(n.stream);
			return;
		}
		this.stream = n.stream;
		let r = n.stream.getAudioTracks()[0];
		r?.addEventListener("ended", () => {
			this.stream === n.stream && this.close("error", "le micro a été déconnecté");
		}), this.patch({
			status: "ready",
			error: null,
			active: !0,
			deviceId: r?.getSettings().deviceId ?? null,
			devices: await xc("audioinput")
		}), this.wire();
	}
	close(e, t = null) {
		this.token++, this.opening = !1, bc(this.stream), this.stream = null;
		for (let e of [
			this.source,
			this.out,
			this.meter
		]) try {
			e?.disconnect();
		} catch {}
		this.source = null, this.out = null, this.meter = null, this.timer && clearInterval(this.timer), this.timer = null, this.patch({
			status: e,
			error: t,
			active: !1,
			rms: 0,
			peak: 0,
			db: -100
		});
	}
	wire() {
		let e = T.get(), t = e.context;
		if (!this.stream || !t || !e.master) return;
		if (!this.source) {
			this.source = t.createMediaStreamSource(this.stream), this.out = t.createGain(), this.meter = t.createAnalyser(), this.meter.fftSize = 1024, this.meterData = new Float32Array(/* @__PURE__ */ new ArrayBuffer(this.meter.fftSize * 4)), this.source.connect(this.out), this.out.connect(this.meter);
			let e = t.createGain();
			e.gain.value = 0, this.meter.connect(e).connect(t.destination), this.startMeter();
		}
		let { gain: n, monitor: r } = this.settings();
		this.out.gain.setTargetAtTime(n, t.currentTime, .02);
		try {
			this.out.disconnect(e.master);
		} catch {}
		r && this.out.connect(e.master), this.patch({ monitor: r });
	}
	startMeter() {
		this.timer && clearInterval(this.timer), this.timer = null;
		let e = this.settings().rate;
		e && (this.timer = setInterval(() => {
			let e = this.meter, t = this.meterData;
			if (!e || !t) return;
			e.getFloatTimeDomainData(t);
			let n = 0, r = 0;
			for (let e = 0; e < t.length; e++) {
				n += t[e] * t[e];
				let i = Math.abs(t[e]);
				i > r && (r = i);
			}
			let i = Math.sqrt(n / t.length);
			this.patch({
				rms: +i.toFixed(4),
				peak: +r.toFixed(4),
				db: i > 0 ? +Math.max(-100, 20 * Math.log10(i)).toFixed(1) : -100
			});
		}, 1e3 / e));
	}
	patch(e) {
		this.state = {
			...this.state,
			...e
		}, this.publish();
	}
	publish() {
		let e = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		e && !this.publishQueued && (this.publishQueued = !0, queueMicrotask(() => {
			this.publishQueued = !1, y(e, this.getState());
		}));
	}
	render() {
		return c``;
	}
};
D([f({ type: Boolean })], Gu.prototype, "active", void 0), D([f({ type: Boolean })], Gu.prototype, "autostart", void 0), D([f({ type: Boolean })], Gu.prototype, "monitor", void 0), D([f({ type: Number })], Gu.prototype, "gain", void 0), D([f({
	type: String,
	attribute: "device-id"
})], Gu.prototype, "deviceId", void 0), D([f({
	type: Boolean,
	attribute: "echo-cancellation"
})], Gu.prototype, "echoCancellation", void 0), D([f({
	type: Boolean,
	attribute: "noise-suppression"
})], Gu.prototype, "noiseSuppression", void 0), D([f({
	type: Boolean,
	attribute: "auto-gain"
})], Gu.prototype, "autoGain", void 0), D([f({ type: Number })], Gu.prototype, "channels", void 0), D([f({ type: Number })], Gu.prototype, "rate", void 0), D([f({ type: String })], Gu.prototype, "control", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], Gu.prototype, "outDataProvider", void 0), Gu = D([d(Uu)], Gu);
// src/addons/audio/modular/ports.ts
var Ku = [
	"nout",
	"cout",
	"bout",
	"pout",
	"kout"
], qu = [
	"nin",
	"cin",
	"bin",
	"kin",
	"clock"
], Ju = class extends o {
	constructor(...e) {
		super(...e), this.engine = "", this.midi = "", this.mic = "", this.target = "", this.notice = "", this.words = "", this.learning = "", this.tr = new Nu(this).t, this.timer = null, this.source = null, this.port = null, this.input = null, this.drawn = "", this.told = "", this.asked = !1, this.onMidi = (e) => {
			this.learning && e.kind === "cc" && (this.turn(this.learning, {
				ch: e.ch,
				cc: e.cc
			}), this.learning = "");
		};
	}
	static {
		this.styles = s`
    :host { display: block; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; padding: 0 10px 8px; color: var(--sc-base-content, #eee); }
    sonic-menu { display: block; max-height: 46svh; overflow: auto; }
    .note { font-size: 11px; padding: 6px 10px; opacity: 0.75; }
    a { color: inherit; }
    .level { width: 60px; height: 8px; border-radius: 4px; overflow: hidden; background: color-mix(in srgb, var(--sc-base-content, #eee) 16%, transparent); }
    .level i { display: block; height: 100%; background: var(--sc-primary, #ff7a45); }
    .state { font-size: 13px; }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.timer = setInterval(() => this.look(), 120);
	}
	disconnectedCallback() {
		this.timer && clearInterval(this.timer), this.timer = null, this.port?.onInput.delete(this.onMidi), this.source = this.port = this.input = null, super.disconnectedCallback();
	}
	look() {
		let e = (e) => e ? E(this, e) : null, [t, n, r] = [
			e(this.engine),
			e(this.midi),
			e(this.mic)
		];
		this.source = t instanceof $ ? t : null, this.input = r instanceof Gu ? r : null;
		let i = n instanceof G ? n : null;
		i !== this.port && (this.port?.onInput.delete(this.onMidi), this.port = i, i?.onInput.add(this.onMidi));
		let a = this.source?.getRack();
		if (!a) return;
		let { ports: o, modules: s } = a, c = (e) => s.some((t) => e.includes(t.def.type));
		if (i && (i.input !== o.in && (i.input = o.in), i.output !== o.out && (i.output = o.out), !i.active && !i.autostart && (o.sync || c(Ku) || c(qu.slice(0, 4))) && (i.autostart = !0)), this.input) {
			this.input.deviceId !== o.mic && (this.input.deviceId = o.mic), this.input.channels || (this.input.channels = 16);
			let e = this.input.getState();
			!c(["ain"]) && this.asked && (this.asked = !1, this.input.stop()), this.asked && e.error && e.error !== this.told && this.say(e.error[0].toUpperCase() + e.error.slice(1), "error"), this.told = e.error ?? "";
		}
		let l = this.chosen();
		this.learning && l?.id !== this.learning && (this.learning = "");
		let u = i?.getState(), d = this.input?.getState(), f = u?.clock, p = JSON.stringify([
			l && [
				l.id,
				l.def.type,
				l.base
			],
			o,
			u && [
				u.status,
				u.inputs,
				u.outputs,
				f?.running,
				Math.round(f?.bpm ?? 0)
			],
			l?.def.type === "ain" && d && [
				d.status,
				d.deviceId,
				d.devices,
				Math.round(d.peak * 20)
			]
		]);
		p !== this.drawn && (this.drawn = p, this.requestUpdate());
	}
	chosen() {
		let e = this.source?.getRack(), t = e?.modules.find((t) => t.id === e.selected);
		return t && (t.def.family === "io" || t.def.type === "clock") ? t : null;
	}
	turn(e, t) {
		this.target && F(this.target, {
			type: "knobs",
			payload: {
				id: e,
				p: t
			}
		});
	}
	choose(e) {
		let t = this.source?.getRack().ports;
		t && this.target && F(this.target, {
			type: "ports",
			payload: {
				...t,
				...e
			}
		});
	}
	say(e, t = "info") {
		this.notice && y(this.notice, {
			text: e,
			status: t,
			n: Date.now()
		});
	}
	pop(e, t, n, r = l) {
		return c`<sonic-pop placement="bottom" id=${e}>
      <sonic-button size="xs" variant="outline">${t}<sonic-icon slot="suffix" library="iconoir" name="nav-arrow-down"></sonic-icon></sonic-button>
      <div slot="content"><sonic-menu direction="column" align="left" size="sm">${n.map((e) => c`<sonic-menu-item ?active=${!!e.on} @click=${e.pick}>${e.text}</sonic-menu-item>`)}</sonic-menu>${r}</div>
    </sonic-pop>`;
	}
	device(e) {
		let t = this.port, n = t?.getState();
		if (!t || !n) return l;
		if (n.status === "unsupported") return c`<span class="state">${this.tr("Ce navigateur ne gère pas le MIDI. Essaie Chrome, Edge ou Firefox.")}</span>`;
		if (n.status !== "ready") return c`<sonic-button id="ouvrirMidi" size="xs" type="primary" @click=${() => t.start()}>${n.status === "requesting" ? this.tr("Connexion…") : n.status === "denied" ? this.tr("MIDI refusé : réessayer") : this.tr("Activer le MIDI")}</sonic-button>`;
		let r = e === "in" ? n.inputs : n.outputs;
		if (!r.length) return c`<span class="state">${this.tr("Aucun appareil MIDI branché.")}</span>`;
		let i = this.source.getRack().ports[e], a = r.find((e) => e.name === i), o = e === "in" ? this.tr("Tous les appareils") : this.tr("Vers tous les appareils");
		return this.pop(e === "in" ? "entree" : "sortie", i === "all" ? o : a?.name ?? `${i} ${this.tr("(débranché)")}`, [{
			text: o,
			on: i === "all",
			pick: () => this.choose({ [e]: "all" })
		}, ...r.map((t) => ({
			text: t.name,
			on: t === a,
			pick: () => this.choose({ [e]: t.name })
		}))]);
	}
	preset(e) {
		let t = (t) => e.base[e.def.knobs.findIndex((e) => e.id === t)] ?? 0, n = t("dev"), r = ku(n), i = c`<div class="note">${this.tr("Réglages")} : <a href="https://midi.guide" target="_blank" rel="noopener">midi.guide</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></div>`, a = this.pop("machine", r?.name ?? "Machine", [{
			text: this.tr("Autre machine"),
			on: !r,
			pick: () => this.turn(e.id, e.def.type === "cout" ? {
				dev: 0,
				sec: 0,
				msb: -1
			} : { dev: 0 })
		}, ...Du.map((t, r) => ({
			text: t,
			on: r + 1 === n,
			pick: () => this.turn(e.id, {
				dev: r + 1,
				...e.def.type === "cout" ? {
					...Yu(ku(r + 1).sections[0].params[0]),
					sec: 0
				} : {}
			})
		}))], i);
		if (!r) return a;
		let o = t("ch"), s = this.pop("piste", o <= r.tracks ? this.tr("Piste %", o) : this.tr("Canal %", o), Array.from({ length: r.tracks }, (t, n) => ({
			text: this.tr("Piste %", n + 1),
			on: o === n + 1,
			pick: () => this.turn(e.id, { ch: n + 1 })
		})));
		if (e.def.type !== "cout") return [a, s];
		let u = r.sections[t("sec")] ?? r.sections[0], d = Mu(e);
		return [
			a,
			r.tracks > 1 ? s : l,
			this.pop("section", u.name, r.sections.map((t, n) => ({
				text: t.name,
				on: t === u,
				pick: () => this.turn(e.id, {
					sec: n,
					...Yu(t.params[0]),
					...t.channel ? { ch: t.channel + 1 } : {}
				})
			}))),
			this.pop("reglage", d?.name ?? `CC ${t("cc")}`, u.params.map((t) => ({
				text: t.name,
				on: t === d,
				pick: () => this.turn(e.id, Yu(t))
			})))
		];
	}
	audio() {
		let e = this.input, t = e?.getState();
		if (!e || !t) return l;
		let n = () => {
			this.asked = !0, e.start();
		};
		if (t.status !== "ready") return c`<sonic-button id="ouvrirAudio" size="xs" type="primary" @click=${() => {
			this.say(this.tr("Mets un casque : un micro près des haut-parleurs peut siffler.")), n();
		}}>${t.status === "requesting" ? this.tr("Connexion…") : t.status === "denied" ? this.tr("Audio refusé : réessayer") : this.tr("Activer l’entrée audio")}</sonic-button>`;
		let r = t.devices.find((e) => e.id === t.deviceId);
		return c`${this.pop("source", r?.label ?? this.tr("Entrée audio"), t.devices.map((e) => ({
			text: e.label,
			on: e === r,
			pick: () => (this.choose({ mic: e.id }), n())
		})))}
      <span class="level" role="meter" aria-label=${this.tr("Niveau")} aria-valuemin="0" aria-valuemax="1" aria-valuenow=${t.peak}><i style=${`width:${Math.min(100, Math.round(t.peak * 20) * 5)}%`}></i></span>
      <sonic-button size="xs" variant="ghost" @click=${() => e.stop()}>${this.tr("Couper")}</sonic-button>`;
	}
	clock(e) {
		let t = this.port?.getState(), { sync: n } = this.source.getRack().ports, r = t?.clock, i = r?.bpm ? `${Math.round(r.bpm)} BPM${r.running ? "" : this.tr(", à l’arrêt")}` : this.tr("En attente de l’horloge");
		return c`${e.def.type === "clock" ? c`<sonic-button id="suivre" size="xs" variant=${n ? "default" : "outline"} type=${n ? "primary" : "default"} @click=${() => {
			this.choose({ sync: !n }), n || this.port?.start();
		}}>${this.tr("Suivre l’horloge MIDI")}</sonic-button>` : l}
      ${n || e.def.type === "kin" ? c`${this.device("in")}${t?.status === "ready" && t.inputs.length ? c`<span class="state">${i}</span>` : l}` : l}`;
	}
	render() {
		let e = this.chosen();
		if (!e) return l;
		let t = e.def.type;
		return c`<div class="bar">${t === "ain" ? this.audio() : t === "clock" || t === "kin" ? this.clock(e) : Ku.includes(t) ? [t === "nout" || t === "cout" ? this.preset(e) : l, this.device("out")] : [this.device("in"), t === "cin" && this.port?.getState().status === "ready" ? c`<sonic-button id="apprendre" size="xs" variant="outline" type=${this.learning ? "primary" : "default"} @click=${() => this.learning = this.learning ? "" : e.id}>${this.learning ? this.tr("Bouge un contrôle…") : this.tr("Apprendre")}</sonic-button>` : l]}</div>`;
	}
};
D([f({ type: String })], Ju.prototype, "engine", void 0), D([f({ type: String })], Ju.prototype, "midi", void 0), D([f({ type: String })], Ju.prototype, "mic", void 0), D([f({ type: String })], Ju.prototype, "target", void 0), D([f({
	type: String,
	attribute: "notice-provider"
})], Ju.prototype, "notice", void 0), D([f({ type: String })], Ju.prototype, "words", void 0), D([m()], Ju.prototype, "learning", void 0), Ju = D([d("sonic-modular-ports")], Ju);
var Yu = (e) => ({
	cc: e.cc,
	msb: e.msb,
	min: e.min,
	max: e.max,
	bi: +!!e.centered
}), Xu = 4096, Zu = 64;
function Qu(e, t) {
	let n = [], r = 0;
	for (; r < e.length;) {
		let i = e[r];
		if (/\s/.test(i) || i === "|") {
			for (n.push({
				t: "ws",
				pos: r
			}); r < e.length && (/\s/.test(e[r]) || e[r] === "|");) r++;
			continue;
		}
		if ("[]<>,()*!@?".includes(i)) {
			n.push({
				t: i,
				pos: r
			}), r++;
			continue;
		}
		if (i === "~") {
			n.push({
				t: "rest",
				pos: r
			}), r++;
			continue;
		}
		let a = /^[A-Za-z0-9#_.+\-:]+/.exec(e.slice(r));
		a ? (n.push({
			t: "word",
			v: a[0],
			pos: r
		}), r += a[0].length) : (t.push(`caractère "${i}" inattendu (position ${r + 1})`), r++);
	}
	return n;
}
var $u = class {
	constructor(e, t) {
		this.toks = e, this.errors = t, this.i = 0;
	}
	peek() {
		return this.toks[this.i];
	}
	skipWs() {
		for (; this.peek()?.t === "ws";) this.i++;
	}
	parseStack(e) {
		let t = [this.parseSeq(e)];
		for (; this.peek()?.t === ",";) this.i++, t.push(this.parseSeq(e));
		return t.length === 1 ? t[0] : {
			kind: "stack",
			items: t
		};
	}
	parseSeq(e) {
		let t = [];
		for (;;) {
			this.skipWs();
			let n = this.peek();
			if (!n || n.t === "," || e && n.t === e) break;
			if (n.t === "]" || n.t === ">" || n.t === ")") {
				this.errors.push(`"${n.t}" sans ouverture (position ${n.pos + 1})`), this.i++;
				continue;
			}
			if (n.t === "word" && (n.v === "-" || n.v === "_")) {
				this.i++, t.length ? t[t.length - 1].weight += 1 : t.push({
					node: { kind: "rest" },
					weight: 1
				});
				continue;
			}
			let r = this.parseTerm();
			if (r) for (let e = 0; e < r.copies; e++) t.push({
				node: r.node,
				weight: r.weight
			});
		}
		return {
			kind: "seq",
			items: t
		};
	}
	parseTerm() {
		let e = this.peek(), t;
		if (e.t === "[") this.i++, t = this.parseStack("]"), this.expect("]");
		else if (e.t === "<") {
			this.i++;
			let e = this.parseStack(">");
			this.expect(">"), t = {
				kind: "alt",
				items: e.kind === "seq" ? e.items.map((e) => e.node) : [e]
			};
		} else if (e.t === "rest") this.i++, t = { kind: "rest" };
		else if (e.t === "word") this.i++, t = e.v === "." ? { kind: "rest" } : td(e.v) ? nd(e.v) : {
			kind: "atom",
			value: e.v
		};
		else return this.errors.push(`"${e.t}" inattendu (position ${e.pos + 1})`), this.i++, null;
		let n = 1, r = 1;
		for (;;) {
			let e = this.peek();
			if (!e) break;
			if (e.t === "(") {
				this.i++;
				let n = this.readArgs();
				if (n.length < 2 || n.length > 3 || n.some((e) => !Number.isInteger(e))) this.errors.push(`euclide : (k,n) ou (k,n,r) entiers attendus (position ${e.pos + 1})`);
				else {
					let [e, r, i = 0] = n;
					r < 1 || r > Zu || e < 0 || e > r ? this.errors.push(`euclide (${e},${r}) : 0 ≤ k ≤ n ≤ ${Zu}`) : t = {
						kind: "euclid",
						node: t,
						k: e,
						n: r,
						r: i
					};
				}
			} else if (e.t === "*" || e.t === "!" || e.t === "@" || e.t === "?") {
				this.i++;
				let i = this.peek(), a = i?.t === "word" && /^\d+(\.\d+)?$/.test(i.v), o = a ? Number(i.v) : null;
				if (a && this.i++, e.t === "*") o === null || o < 1 ? this.errors.push(`"*" : nombre ≥ 1 attendu (position ${e.pos + 1})`) : t = {
					kind: "repeat",
					node: t,
					times: Math.min(Zu, Math.round(o))
				};
				else if (e.t === "!") r = Math.min(Zu, Math.max(1, Math.round(o ?? 2)));
				else if (e.t === "@") o === null || o <= 0 ? this.errors.push(`"@" : poids > 0 attendu (position ${e.pos + 1})`) : n = o;
				else {
					let n = o ?? .5;
					n < 0 || n > 1 ? this.errors.push(`"?" : probabilité entre 0 et 1 (position ${e.pos + 1})`) : t = {
						kind: "prob",
						node: t,
						p: n
					};
				}
			} else break;
		}
		return {
			node: t,
			weight: n,
			copies: r
		};
	}
	readArgs() {
		let e = [];
		for (;;) {
			this.skipWs();
			let t = this.peek();
			if (!t) return this.errors.push("\")\" manquant"), e;
			if (this.i++, t.t === ")") return e;
			t.t !== "," && (t.t === "word" && /^-?\d+$/.test(t.v) ? e.push(Number(t.v)) : e.push(NaN));
		}
	}
	expect(e) {
		this.skipWs(), this.peek()?.t === e ? this.i++ : this.errors.push(`"${e}" manquant`);
	}
	get rest() {
		return this.toks.slice(this.i);
	}
}, ed = /^[xX.\-~_]{2,}$/;
function td(e) {
	return ed.test(e) && /[xX.~]/.test(e) && !/^[-_]+$/.test(e);
}
function nd(e) {
	let t = [];
	for (let n of e) (n === "-" || n === "_") && t.length ? t[t.length - 1].weight += 1 : t.push({
		node: n === "x" || n === "X" ? {
			kind: "atom",
			value: n
		} : { kind: "rest" },
		weight: 1
	});
	return {
		kind: "seq",
		items: t
	};
}
function rd(e) {
	let t = [], n = String(e ?? "").slice(0, Xu);
	String(e ?? "").length > Xu && t.push(`ligne trop longue (max ${Xu})`);
	let r = n.trim();
	if (td(r)) return {
		ast: nd(r),
		errors: t
	};
	let i = new $u(Qu(n, t), t), a = i.parseStack(), o = i.rest.filter((e) => e.t !== "ws");
	return o.length && t.push(`"${o[0].t === "word" ? o[0].v : o[0].t}" inattendu (position ${o[0].pos + 1})`), {
		ast: a,
		errors: t
	};
}
function id(e, t, n = 0) {
	if (t <= 0) return [];
	let r;
	if (e <= 0) r = Array(t).fill(0);
	else if (e >= t) r = Array(t).fill(1);
	else {
		let n = Array.from({ length: e }, () => [1]), i = Array.from({ length: t - e }, () => [0]);
		for (; i.length > 1;) {
			let e = Math.min(n.length, i.length), t = n.slice(0, e).map((e, t) => [...e, ...i[t]]), r = n.length > e ? n.slice(e) : i.slice(e);
			n = t, i = r;
		}
		r = [...n.flat(), ...i.flat()];
	}
	let i = (n % t + t) % t;
	return (i ? [...r.slice(i), ...r.slice(0, i)] : r).map((e) => e === 1);
}
function ad(e, t, n = 0, r = 1, i = 1, a = []) {
	let o = r - n;
	switch (e.kind) {
		case "rest": return a;
		case "atom": return a.push({
			start: n,
			end: r,
			value: e.value,
			p: i
		}), a;
		case "seq": {
			let r = e.items.reduce((e, t) => e + t.weight, 0);
			if (!r) return a;
			let s = 0;
			for (let { node: c, weight: l } of e.items) {
				let e = n + s / r * o;
				s += l, ad(c, t, e, n + s / r * o, i, a);
			}
			return a;
		}
		case "stack":
			for (let o of e.items) ad(o, t, n, r, i, a);
			return a;
		case "alt": return e.items.length && ad(e.items[(t % e.items.length + e.items.length) % e.items.length], t, n, r, i, a), a;
		case "repeat":
			for (let r = 0; r < e.times; r++) ad(e.node, t * e.times + r, n + r / e.times * o, n + (r + 1) / e.times * o, i, a);
			return a;
		case "prob": return ad(e.node, t, n, r, i * e.p, a);
		case "euclid": return id(e.k, e.n, e.r).forEach((r, s) => {
			r && ad(e.node, t, n + s / e.n * o, n + (s + 1) / e.n * o, i, a);
		}), a;
	}
}
function od(e, t, n) {
	let r = (e ^ Math.imul(t + 40503, 2246822507) ^ Math.imul(n + 1, 3266489909)) >>> 0;
	return r = r + 1831565813 >>> 0, r = Math.imul(r ^ r >>> 15, r | 1), r ^= r + Math.imul(r ^ r >>> 7, r | 61), ((r ^ r >>> 14) >>> 0) / 4294967296;
}
function sd(e, t, n = 0) {
	return ad(e, t).sort((e, t) => e.start - t.start).filter((e, r) => e.p >= 1 || od(n, t, r) < e.p);
}
var cd = {
	major: [
		0,
		2,
		4,
		5,
		7,
		9,
		11
	],
	minor: [
		0,
		2,
		3,
		5,
		7,
		8,
		10
	],
	dorian: [
		0,
		2,
		3,
		5,
		7,
		9,
		10
	],
	phrygian: [
		0,
		1,
		3,
		5,
		7,
		8,
		10
	],
	lydian: [
		0,
		2,
		4,
		6,
		7,
		9,
		11
	],
	mixolydian: [
		0,
		2,
		4,
		5,
		7,
		9,
		10
	],
	locrian: [
		0,
		1,
		3,
		5,
		6,
		8,
		10
	],
	"harmonic-minor": [
		0,
		2,
		3,
		5,
		7,
		8,
		11
	],
	"melodic-minor": [
		0,
		2,
		3,
		5,
		7,
		9,
		11
	],
	"major-pentatonic": [
		0,
		2,
		4,
		7,
		9
	],
	"minor-pentatonic": [
		0,
		3,
		5,
		7,
		10
	],
	blues: [
		0,
		3,
		5,
		6,
		7,
		10
	],
	"whole-tone": [
		0,
		2,
		4,
		6,
		8,
		10
	],
	chromatic: [
		0,
		1,
		2,
		3,
		4,
		5,
		6,
		7,
		8,
		9,
		10,
		11
	]
}, ld = {
	c: 0,
	d: 2,
	e: 4,
	f: 5,
	g: 7,
	a: 9,
	b: 11
};
function ud(e, t = 4) {
	let n = /^([a-gA-G])(#|b)?(-?\d)?:([a-z-]+)$/.exec(e.trim());
	return !n || !cd[n[4]] ? null : {
		root: ((n[3] === void 0 ? t : Number(n[3])) + 1) * 12 + ld[n[1].toLowerCase()] + (n[2] === "#" ? 1 : n[2] === "b" ? -1 : 0),
		steps: cd[n[4]]
	};
}
function dd(e, t) {
	let n = t.steps.length, r = Math.floor(e / n), i = (e % n + n) % n;
	return t.root + t.steps[i] + 12 * r;
}
// src/addons/audio/seq/core.ts
var fd = /* @__PURE__ */ new Set([
	"notes",
	"scale",
	"octave",
	"vel",
	"gate",
	"transpose"
]);
function pd(e) {
	let t = [], n = [];
	if (e == null || e === "") return {
		tracks: n,
		errors: t
	};
	if (typeof e != "object" || Array.isArray(e)) return {
		tracks: n,
		errors: ["pattern : objet { idInstrument: ligne | { notes, pad: ligne… } } attendu"]
	};
	for (let [r, i] of Object.entries(e)) {
		let e = typeof i == "string" ? { notes: i } : i;
		if (!e || typeof e != "object") {
			t.push(`${r} : ligne ou objet attendu`);
			continue;
		}
		let a = e, o = Number.isFinite(Number(a.octave)) ? Number(a.octave) : 4, s = null;
		a.scale !== void 0 && (s = ud(String(a.scale), o), s || t.push(`${r}.scale : "${a.scale}" invalide (ex. "a:minor-pentatonic", "c3:dorian")`));
		let c = [];
		for (let [e, n] of Object.entries(a)) {
			if (fd.has(e) && e !== "notes") continue;
			if (typeof n != "string") {
				t.push(`${r}.${e} : ligne texte attendue`);
				continue;
			}
			let { ast: i, errors: a } = rd(n);
			for (let n of a) t.push(`${r}.${e} : ${n}`);
			c.push({
				key: e,
				ast: i,
				notes: e === "notes"
			});
		}
		let l = (e, t, n, r) => Number.isFinite(Number(e)) && e !== null && e !== "" ? Math.min(r, Math.max(n, Number(e))) : t;
		n.push({
			target: r,
			lines: c,
			scale: s,
			vel: l(a.vel, .8, 0, 1),
			gate: l(a.gate, .9, .05, 4),
			transpose: l(a.transpose, 0, -48, 48)
		});
	}
	return {
		tracks: n,
		errors: t
	};
}
function md(e, t, n) {
	let r = n === "X";
	if (n === "x" || n === "X") return {
		...t.notes ? {} : { sample: t.key },
		vel: r ? Math.min(1, e.vel * 1.25 + .1) : e.vel
	};
	if (!t.notes) return {
		sample: t.key,
		vel: e.vel
	};
	let i = n.split("+"), a = [];
	for (let t of i) {
		let n;
		if (n = /^-?\d+$/.test(t) ? e.scale ? dd(Number(t), e.scale) : A(Number(t)) : A(t), n === null) return null;
		a.push(Math.min(127, Math.max(0, n + e.transpose)));
	}
	return {
		note: a.length === 1 ? a[0] : a.join("+"),
		vel: e.vel
	};
}
var hd = class {
	constructor(e, t) {
		this.t0 = 0, this.cache = /* @__PURE__ */ new Map(), this.invalid = /* @__PURE__ */ new Set(), this.tracks = e, this.opts = t;
	}
	get barDur() {
		return this.opts.beats * 60 / this.opts.bpm;
	}
	get stepCount() {
		return this.opts.beats * this.opts.stepsPerBeat;
	}
	get stepDur() {
		return this.barDur / this.stepCount;
	}
	start(e) {
		this.t0 = e, this.cache.clear();
	}
	setTracks(e) {
		this.tracks = e, this.cache.clear();
	}
	setSeed(e) {
		this.opts.seed = e, this.cache.clear();
	}
	setBpm(e, t) {
		let n = (t - this.t0) / this.barDur;
		this.opts.bpm = e, this.t0 = t - n * this.barDur;
	}
	position(e) {
		return (e - this.t0) / this.barDur;
	}
	swingOffset(e) {
		if (!this.opts.swing) return 0;
		let t = e * this.stepCount, n = Math.round(t);
		return Math.abs(t - n) > 1e-6 || n % 2 == 0 ? 0 : this.opts.swing * this.stepDur;
	}
	cycleEvents(e, t, n) {
		let r = `${e}:${t}:${n}`, i = this.cache.get(r);
		return i || (i = sd(this.tracks[e].lines[t].ast, n, this.opts.seed + e * 7919 + t * 104729 >>> 0), this.cache.set(r, i), this.cache.size > 2048 && this.cache.clear()), i;
	}
	window(e, t) {
		let n = [];
		if (t <= e) return n;
		let r = this.barDur, i = Math.max(0, Math.floor((e - this.t0) / r) - 1), a = Math.floor((t - this.t0) / r);
		for (let o = i; o <= a; o++) {
			let i = this.t0 + o * r;
			this.tracks.forEach((a, s) => {
				a.lines.forEach((c, l) => {
					for (let u of this.cycleEvents(s, l, o)) {
						let s = i + u.start * r + this.swingOffset(u.start);
						if (s < e || s >= t) continue;
						let l = md(a, c, u.value);
						if (!l) {
							this.invalid.add(`${a.target}.${c.key} : "${u.value}" n'est ni une note, ni un degré, ni x/X`);
							continue;
						}
						let d = (u.end - u.start) * r * a.gate, f = typeof l.note == "string" ? l.note.split("+").map(Number) : [l.note];
						for (let e of f) {
							let t = {
								...l,
								when: s,
								durS: d,
								id: `${a.target}:${c.key}:${o}:${u.start.toFixed(6)}:${e ?? "x"}`
							};
							e === void 0 ? delete t.note : t.note = e, n.push({
								target: a.target,
								event: t
							});
						}
					}
				});
			});
		}
		return n.sort((e, t) => (e.event.when ?? 0) - (t.event.when ?? 0));
	}
	steps(e, t) {
		let n = [], r = this.stepDur, i = Math.ceil((e - this.t0) / r - 1e-9);
		for (;; i++) {
			if (i < 0) continue;
			let a = this.t0 + i * r;
			if (a >= t) break;
			let o = i % this.stepCount, s = a + (o % 2 == 1 ? this.opts.swing * r : 0);
			if (!(s < e) && (n.push({
				step: o,
				bar: Math.floor(i / this.stepCount),
				beat: Math.floor(o / this.opts.stepsPerBeat),
				phase: o / this.stepCount,
				when: s
			}), n.length > 4096)) break;
		}
		return n;
	}
}, gd = "sonic-sequencer", _d = 25, vd = class extends o {
	constructor(...e) {
		super(...e), this.pattern = null, this.bpm = 120, this.swing = 0, this.seed = 0, this.beats = 4, this.stepsPerBeat = 4, this.playing = !1, this.control = "", this.store = "", this.syncSource = "", this.lookaheadMs = 100, this.outDataProvider = "", this.core = new hd([], {
			bpm: 120,
			swing: 0,
			seed: 0,
			beats: 4,
			stepsPerBeat: 4
		}), this.patternErrors = [], this.warnings = /* @__PURE__ */ new Set(), this.running = !1, this.scheduledUntil = 0, this.timer = null, this.unsubs = [], this.unsubscribeEngine = null, this.wantPlaying = !1, this.position = {
			step: 0,
			beat: 0,
			bar: 0,
			phase: 0
		}, this.controlPattern = void 0, this.controlMeter = {}, this.syncOff = null, this.syncPoll = null, this.syncInfo = {
			locked: !1,
			driftMs: 0
		}, this.publishQueued = !1;
	}
	static {
		this.styles = s`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.unsubscribeEngine = T.get().onChange(() => this.sync());
	}
	disconnectedCallback() {
		this.stop(), this.syncOff?.(), this.syncOff = null, this.syncPoll && clearInterval(this.syncPoll), this.syncPoll = null, this.unsubscribeEngine?.();
		for (let e of this.unsubs) e();
		this.unsubs = [], super.disconnectedCallback();
	}
	updated(e) {
		e.has("pattern") && this.setPattern(this.controlPattern ?? this.pattern), e.has("bpm") && this.setBpm(this.bpm), e.has("swing") && (this.core.opts.swing = yd(this.swing, 0, .5)), e.has("seed") && this.core.setSeed(Math.round(this.seed) >>> 0), (e.has("beats") || e.has("stepsPerBeat")) && this.applyMeter(), e.has("playing") && (this.wantPlaying = this.playing, this.sync()), e.has("control") && this.listenControl(), e.has("syncSource") && this.setupSync(), this.publish();
	}
	getTransport() {
		return {
			playing: this.running,
			bpm: this.core.opts.bpm,
			t0: this.core.t0,
			beats: this.core.opts.beats
		};
	}
	setupSync() {
		if (this.syncOff?.(), this.syncOff = null, this.syncPoll && clearInterval(this.syncPoll), this.syncPoll = null, this.syncInfo = {
			locked: !1,
			driftMs: 0
		}, !this.syncSource) return;
		let e = () => {
			let e = this.syncSource.startsWith("#") ? this.syncSource : `#${this.syncSource}`, t = E(this, e);
			return !t || typeof t.onClock != "function" ? !1 : (this.syncOff = t.onClock((e) => this.onExternalClock(e)), !0);
		};
		e() || (this.syncPoll = setInterval(() => {
			e() && this.syncPoll && (clearInterval(this.syncPoll), this.syncPoll = null);
		}, 500));
	}
	onExternalClock(e) {
		let t = T.get(), n = t.context;
		if (e.bpm >= 20 && Math.abs(e.bpm - this.core.opts.bpm) >= .1 && this.setBpm(e.bpm), e.type === "stop") {
			this.wantPlaying = !1, this.syncInfo.locked = !1, this.stop();
			return;
		}
		if (!n || !t.ready) {
			(e.type === "start" || e.type === "continue") && (this.wantPlaying = !0);
			return;
		}
		let r = t.ctxTimeAtPerf(e.perf) ?? n.currentTime, i = 60 / this.core.opts.bpm, a = e.ticks / 24;
		if (e.type === "start" || e.type === "continue") this.wantPlaying = !0, this.running && this.stop(), this.running = !0, this.core.start(r - a * i), this.scheduledUntil = this.core.t0 + a * i, this.syncInfo = {
			locked: !0,
			driftMs: 0
		}, this.timer = setInterval(() => this.tick(), _d), this.tick(), this.publish();
		else if (e.type === "beat" && this.running) {
			let e = r - this.core.t0 - a * i;
			Math.abs(e) > .25 ? this.core.t0 = r - a * i : this.core.t0 += e * .5, this.syncInfo = {
				locked: Math.abs(e) < .01,
				driftMs: Math.round(e * 1e4) / 10
			}, this.publish();
		}
	}
	applyMeter() {
		let e = this.controlMeter.beats ?? this.beats, t = this.controlMeter.stepsPerBeat ?? this.stepsPerBeat;
		this.core.opts.beats = Math.max(1, Math.min(16, Math.round(Number.isFinite(e) ? e : 4))), this.core.opts.stepsPerBeat = Math.max(1, Math.min(12, Math.round(Number.isFinite(t) ? t : 4)));
	}
	listenControl() {
		for (let e of this.unsubs) e();
		this.unsubs = [], Object.keys(this.controlMeter).length && (this.controlMeter = {}, this.applyMeter()), this.control && this.unsubs.push(O(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e;
			typeof t.bpm == "number" && this.setBpm(t.bpm), typeof t.swing == "number" && (this.core.opts.swing = yd(t.swing, 0, .5)), typeof t.seed == "number" && this.core.setSeed(Math.round(t.seed) >>> 0);
			let n = e, r = k(n.beats, 1, 16), i = k(n.stepsPerBeat, 1, 12);
			this.controlMeter = {
				...r === void 0 ? {} : { beats: Math.round(r) },
				...i === void 0 ? {} : { stepsPerBeat: Math.round(i) }
			}, this.applyMeter(), t.pattern !== void 0 && JSON.stringify(t.pattern) !== JSON.stringify(this.controlPattern) && (this.controlPattern = t.pattern, this.setPattern(t.pattern)), typeof t.playing == "boolean" && (this.wantPlaying = t.playing, this.sync()), this.publish();
		}));
	}
	setPattern(e) {
		let { tracks: t, errors: n } = pd(e);
		this.patternErrors = n, this.core.setTracks(t), this.publish();
	}
	setBpm(e) {
		let t = yd(e, 20, 400);
		if (t === this.core.opts.bpm) return;
		let n = T.get().context;
		this.running && n ? this.core.setBpm(t, this.scheduledUntil) : this.core.opts.bpm = t;
	}
	sync() {
		let e = T.get();
		this.wantPlaying && e.ready && e.context && !this.running ? this.start(e.context) : !this.wantPlaying && this.running && this.stop(), this.publish();
	}
	start(e) {
		this.running = !0;
		let t = e.currentTime + .06;
		this.core.start(t), this.scheduledUntil = t, this.timer = setInterval(() => this.tick(), _d), this.tick();
	}
	stop() {
		this.running = !1, this.timer && clearInterval(this.timer), this.timer = null, this.publish();
	}
	tick() {
		let e = T.get().context;
		if (!this.running || !e) return;
		let t = e.currentTime + yd(this.lookaheadMs, 20, 1e3) / 1e3;
		if (t <= this.scheduledUntil) return;
		let n = Math.max(this.scheduledUntil, e.currentTime - .045), r = this.core.steps(n, t), i = this.core.window(n, t);
		if (this.scheduledUntil = t, this.store) {
			let e = E(this, `#${this.store}`);
			if (e && typeof e.dispatchAction == "function") for (let t of r) e.dispatchAction({
				type: "step",
				payload: {
					step: t.step,
					beat: t.beat,
					bar: t.bar,
					phase: t.phase,
					when: t.when,
					bpm: this.core.opts.bpm
				}
			});
			else this.warn(`store "${this.store}" introuvable`);
		}
		let a = /* @__PURE__ */ new Map();
		for (let { target: e, event: t } of i) {
			let n = a.get(e) ?? [];
			n.push(t), a.set(e, n);
		}
		for (let [e, t] of a) {
			let n = E(this, `#${e}`);
			Ee(n) ? n.schedule(t) : this.warn(`instrument "${e}" introuvable (sonic-patch, sonic-sampler… avec cet id)`);
		}
		for (let e of this.core.invalid) this.warn(e);
		this.core.invalid.clear();
		let o = T.get().getState().latencyS;
		for (let t of r) this.publishAt(t, e, o);
	}
	publishAt(e, t, n) {
		let r = Math.max(0, (e.when + n - t.currentTime) * 1e3);
		setTimeout(() => {
			this.running && (this.position = {
				step: e.step,
				beat: e.beat,
				bar: e.bar,
				phase: e.phase
			}, this.publish());
		}, r);
	}
	warn(e) {
		this.warnings.has(e) || (this.warnings.add(e), console.warn(`[sonic-sequencer${this.id ? "#" + this.id : ""}] ${e}`), this.publish());
	}
	getState() {
		let e = T.get();
		return {
			status: e.supported ? this.running ? "playing" : e.ready ? "ready" : "idle" : "unsupported",
			playing: this.running,
			bpm: this.core.opts.bpm,
			swing: this.core.opts.swing,
			seed: this.core.opts.seed,
			beats: this.core.opts.beats,
			stepsPerBeat: this.core.opts.stepsPerBeat,
			...this.position,
			sync: this.syncSource ? {
				source: this.syncSource,
				...this.syncInfo
			} : null,
			errors: [...this.patternErrors],
			warnings: [...this.warnings]
		};
	}
	publish() {
		let e = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		e && !this.publishQueued && (this.publishQueued = !0, queueMicrotask(() => {
			this.publishQueued = !1, y(e, this.getState());
		}));
	}
	render() {
		return c``;
	}
};
D([f({ type: Object })], vd.prototype, "pattern", void 0), D([f({ type: Number })], vd.prototype, "bpm", void 0), D([f({ type: Number })], vd.prototype, "swing", void 0), D([f({ type: Number })], vd.prototype, "seed", void 0), D([f({ type: Number })], vd.prototype, "beats", void 0), D([f({
	type: Number,
	attribute: "steps-per-beat"
})], vd.prototype, "stepsPerBeat", void 0), D([f({ type: Boolean })], vd.prototype, "playing", void 0), D([f({ type: String })], vd.prototype, "control", void 0), D([f({ type: String })], vd.prototype, "store", void 0), D([f({
	type: String,
	attribute: "sync"
})], vd.prototype, "syncSource", void 0), D([f({
	type: Number,
	attribute: "lookahead-ms"
})], vd.prototype, "lookaheadMs", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], vd.prototype, "outDataProvider", void 0), vd = D([d(gd)], vd);
function yd(e, t, n) {
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : t;
}
// src/addons/audio/sampler.ts
var bd = "sonic-sampler", xd = 32;
function Sd(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = k(t.gain, 0, 4);
	return r !== void 0 && (n.gain = r), Array.isArray(t.choke) && (n.choke = t.choke.filter((e) => Array.isArray(e)).map((e) => e.filter((e) => typeof e == "string" || typeof e == "number").map(String)).filter((e) => e.length > 1).slice(0, 64)), typeof t.chromatic == "string" && (n.chromatic = t.chromatic.trim()), n;
}
function Cd(e, t) {
	let n = e.createBuffer(t.numberOfChannels, t.length, t.sampleRate);
	for (let e = 0; e < t.numberOfChannels; e++) {
		let r = t.getChannelData(e), i = n.getChannelData(e);
		for (let e = 0, t = r.length; e < t; e++) i[e] = r[t - 1 - e];
	}
	return n;
}
var wd = class extends o {
	constructor(...e) {
		super(...e), this.samples = null, this.samplesProvider = "", this.choke = null, this.notesMap = null, this.chromatic = "", this.gain = .8, this.output = "master", this.events = "", this.trigger = "", this.control = "", this.outDataProvider = "", this.fromControl = {}, this.unlistenControl = null, this.loaded = /* @__PURE__ */ new Map(), this.provided = {}, this.voices = [], this.outGain = null, this.route = null, this.played = 0, this.errors = [], this.seen = [], this.unsubs = [], this.refUnsubs = [], this.providerUnsub = null, this.unsubscribeEngine = null, this.lastEventsJson = "", this.latestEvents = [], this.loadToken = 0, this.publishQueued = !1;
	}
	static {
		this.styles = s`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.unsubscribeEngine = T.get().onChange(() => this.ensureOutput()), this.listenControl();
	}
	disconnectedCallback() {
		this.unsubscribeEngine?.(), this.unlistenControl?.(), this.unlistenControl = null;
		for (let e of [...this.unsubs, ...this.refUnsubs]) e();
		this.providerUnsub?.(), this.providerUnsub = null, this.unsubs = [], this.refUnsubs = [], this.allNotesOff();
		try {
			this.outGain?.disconnect();
		} catch {}
		this.outGain = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("samples") && this.reload(), e.has("samplesProvider") && (this.providerUnsub?.(), this.providerUnsub = this.samplesProvider ? O(this.samplesProvider, (e) => {
			this.provided = e && typeof e == "object" ? e : {}, this.reload();
		}) : null), e.has("gain") && this.applyGain(), (e.has("choke") || e.has("chromatic")) && this.publish(), e.has("control") && e.get("control") !== void 0 && this.isConnected && this.listenControl(), e.has("output") && this.reconnect(), (e.has("events") || e.has("trigger")) && this.listenEvents(), this.ensureOutput();
	}
	effGain() {
		let e = this.fromControl.gain ?? this.gain;
		return Number.isFinite(e) ? Math.min(4, Math.max(0, e)) : .8;
	}
	effChoke() {
		if (this.fromControl.choke) return this.fromControl.choke;
		let e = he(this.choke);
		return Array.isArray(e) ? e.filter((e) => Array.isArray(e)).map((e) => e.map(String)) : [];
	}
	effChromatic() {
		return this.fromControl.chromatic ?? this.chromatic ?? "";
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, Object.keys(this.fromControl).length && this.applyControl({});
		let e = this.control.trim();
		e && (this.unlistenControl = O(e, (e) => this.applyControl(Sd(e))));
	}
	applyControl(e) {
		let t = this.effGain();
		this.fromControl = e, this.effGain() !== t && this.applyGain(), this.publish();
	}
	applyGain() {
		let e = T.get().context;
		if (this.outGain && e) {
			let t = this.outGain.gain;
			t.cancelScheduledValues(e.currentTime), t.setTargetAtTime(this.effGain(), e.currentTime, .015);
		}
		this.publish();
	}
	specs() {
		let e = {
			...he(this.samples) ?? {},
			...this.provided
		}, t = {};
		for (let [n, r] of Object.entries(e)) t[n] = typeof r == "string" ? { url: r } : { ...r ?? {} };
		return t;
	}
	reload() {
		let e = ++this.loadToken;
		for (let e of this.refUnsubs) e();
		this.refUnsubs = [], this.errors = [];
		let t = /* @__PURE__ */ new Map();
		for (let [n, r] of Object.entries(this.specs())) {
			let i = {
				spec: r,
				buffer: null,
				reversed: null,
				error: null,
				empty: !!r.ref
			};
			t.set(n, i);
			let a = (t) => {
				i.empty = !1, rt(t) ? (i.error = null, at(t).then((t) => {
					e === this.loadToken && (i.buffer = t, i.reversed = null, this.publish());
				}).catch((t) => {
					e === this.loadToken && (i.error = `${n} : chargement impossible (${t instanceof Error ? t.message : String(t)})`, this.publish());
				})) : (i.error = `${n} : URL refusée (https, blob:, data:audio ou relative)`, this.publish());
			};
			r.ref ? this.refUnsubs.push(O(r.ref, (e) => {
				let t = e;
				t && typeof t.url == "string" && a(t.url);
			})) : r.url ? a(r.url) : i.error = `${n} : url ou ref requis`;
		}
		this.loaded = t, this.publish();
	}
	ensureOutput() {
		let e = T.get();
		!this.outGain && e.context && e.master && (this.outGain = e.context.createGain(), this.outGain.gain.value = this.effGain(), this.reconnect(), this.publish());
	}
	reconnect() {
		let e = T.get();
		if (!this.outGain || !e.master) return;
		this.route ??= new fe(this.outGain);
		let t = (this.output || "master").trim();
		if (t === "none") this.route.to(null);
		else if (t === "master") this.route.to(e.master);
		else {
			let n = E(this, t), r = Te(n) ? n.getAudioInput() : null;
			this.route.to(r ?? e.master);
		}
	}
	getAudioOutput() {
		return this.outGain;
	}
	schedule(e) {
		let t = T.get().context;
		if (!t || !this.outGain || !Array.isArray(e)) return;
		let n = t.currentTime;
		for (let r of e) {
			if (!r || typeof r != "object") continue;
			if (r.id !== void 0) {
				let e = String(r.id);
				if (this.seen.includes(e)) continue;
				this.seen.push(e), this.seen.length > 512 && this.seen.shift();
			}
			let e = typeof r.when == "number" && Number.isFinite(r.when) ? r.when : n + .005;
			if (e < n - .05) continue;
			let i = Math.max(e, n);
			if (r.type === "noteOff") {
				let e = this.resolveName(r);
				for (let t of this.voices) t.sample === e && this.fade(t, i, .02);
				continue;
			}
			if (r.type === "param" || r.type === "cc") continue;
			if (r.type === "expr") {
				let e = r.note === void 0 ? null : A(r.note);
				if (typeof r.bend != "number" || !Number.isFinite(r.bend)) continue;
				for (let t of this.voices) t.midi === e && (t.src.detune.cancelScheduledValues(i), t.src.detune.setTargetAtTime(Math.max(-9600, Math.min(9600, r.bend * 100)), i, .004));
				continue;
			}
			let a = this.resolveName(r);
			a ? this.play(a, r, i, t) : this.error(`aucun sample pour ${r.sample === void 0 ? `la note ${String(r.note)}` : `"${r.sample}"`}`);
		}
	}
	resolveName(e) {
		if (e.sample !== void 0) return this.loaded.has(String(e.sample)) ? String(e.sample) : null;
		if (e.note === void 0) return this.loaded.keys().next().value ?? null;
		let t = A(e.note);
		if (this.notesMap) {
			for (let [e, n] of Object.entries(this.notesMap)) if (A(e) === t && this.loaded.has(n)) return n;
		}
		let n = this.effChromatic();
		if (n && this.loaded.has(n)) return n;
		for (let [e, t] of this.loaded) if (t.spec.root !== void 0) return e;
		return null;
	}
	play(e, t, n, r) {
		let i = this.loaded.get(e);
		if (!i.buffer) return;
		let a = i.spec;
		a.reverse && !i.reversed && (i.reversed = Cd(r, i.buffer));
		let o = a.reverse ? i.reversed : i.buffer;
		for (let t of this.effChoke()) if (t.includes(e)) for (let r of this.voices) r.sample !== e && t.includes(r.sample) && this.fade(r, n, .008);
		this.voices.length >= xd && this.fade(this.voices[0], n, .005);
		let s = r.createBufferSource();
		s.buffer = o;
		let c = Number(a.pitch) || 0, l = a.root === void 0 ? null : A(a.root);
		if (t.sample === void 0 && t.note !== void 0 && l !== null) {
			let e = A(t.note);
			e !== null && (c += e - l);
		}
		s.playbackRate.value = 2 ** (c / 12), typeof t.bend == "number" && Number.isFinite(t.bend) && (s.detune.value = Math.max(-9600, Math.min(9600, t.bend * 100)));
		let u = r.createGain(), d = typeof t.vel == "number" ? Math.min(1, Math.max(0, t.vel)) : .8, f = (a.gain ?? 1) * (.25 + .75 * d);
		u.gain.setValueAtTime(0, n), u.gain.linearRampToValueAtTime(f, n + .002);
		let p = u;
		if (s.connect(u), a.pan && typeof r.createStereoPanner == "function") {
			let e = r.createStereoPanner();
			e.pan.value = Math.min(1, Math.max(-1, a.pan)), u.connect(e), p = e;
		}
		p.connect(this.outGain);
		let m = o.duration, h = Math.min(m, Math.max(0, Number(a.start) || 0)), g = a.end === void 0 ? m : Math.min(m, Math.max(h, Number(a.end))), _ = s.playbackRate.value, v;
		a.loop ? (s.loop = !0, s.loopStart = h, s.loopEnd = g, s.start(n, h), v = n + (typeof t.durS == "number" && t.durS > 0 ? t.durS : (g - h) / _)) : (s.start(n, h, g - h), v = n + (g - h) / _, a.gate && typeof t.durS == "number" && t.durS > 0 && (v = Math.min(v, n + t.durS)));
		let y = {
			sample: e,
			midi: t.note === void 0 ? null : A(t.note),
			src: s,
			gain: u,
			end: v
		};
		this.voices.push(y), u.gain.setValueAtTime(f, Math.max(n + .002, v - .01)), u.gain.linearRampToValueAtTime(0, v), s.stop(v + .01), s.onended = () => {
			try {
				p.disconnect(), u.disconnect();
			} catch {}
			this.voices = this.voices.filter((e) => e !== y), this.publish();
		}, this.played++, this.publish();
	}
	fade(e, t, n) {
		if (!(e.end <= t)) {
			lt(e.gain.gain, 0, t, n), e.end = t + n;
			try {
				e.src.stop(t + n + .005);
			} catch {}
		}
	}
	allNotesOff() {
		let e = T.get().context;
		if (e) for (let t of this.voices) this.fade(t, e.currentTime, .01);
	}
	listenEvents() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.lastEventsJson = "", this.lastTrigger = void 0, this.events && this.unsubs.push(O(this.events, (e) => {
			let t = Array.isArray(e) ? e : [];
			if (this.latestEvents = t, this.trigger) return;
			let n = JSON.stringify(t);
			n !== this.lastEventsJson && (this.lastEventsJson = n, this.schedule(t));
		})), this.trigger && this.unsubs.push(O(this.trigger, (e) => {
			if (e == null || typeof e == "object" && !Array.isArray(e) && !Object.keys(e).length) return;
			let t = JSON.stringify(e);
			this.lastTrigger === void 0 ? this.lastTrigger = t : t !== this.lastTrigger && (this.lastTrigger = t, this.schedule(this.latestEvents));
		}));
	}
	error(e) {
		this.errors.includes(e) || (this.errors.push(e), console.warn(`[sonic-sampler${this.id ? "#" + this.id : ""}] ${e}`), this.publish());
	}
	getState() {
		let e = [...this.loaded.values()], t = e.filter((e) => e.buffer).length, n = e.map((e) => e.error).filter((e) => !!e), r = T.get().supported, i = e.filter((e) => !e.buffer && !e.error && !e.empty).length, a = [...n, ...this.errors];
		return {
			status: r ? n.length && t === 0 && !i ? "error" : i ? "loading" : this.outGain ? "ready" : "idle" : "unsupported",
			error: r ? a[0] ?? null : "WebAudio indisponible dans ce navigateur",
			loaded: t,
			total: e.length,
			samples: [...this.loaded.keys()],
			empty: [...this.loaded].filter(([, e]) => e.empty).map(([e]) => e),
			voices: this.voices.length,
			played: this.played,
			errors: a,
			gain: this.effGain(),
			choke: this.effChoke(),
			chromatic: this.effChromatic()
		};
	}
	publish() {
		let e = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		e && !this.publishQueued && (this.publishQueued = !0, queueMicrotask(() => {
			this.publishQueued = !1, y(e, this.getState());
		}));
	}
	render() {
		return c``;
	}
};
D([f({ type: Object })], wd.prototype, "samples", void 0), D([f({
	type: String,
	attribute: "samples-provider"
})], wd.prototype, "samplesProvider", void 0), D([f({ type: Array })], wd.prototype, "choke", void 0), D([f({
	type: Object,
	attribute: "notes-map"
})], wd.prototype, "notesMap", void 0), D([f({ type: String })], wd.prototype, "chromatic", void 0), D([f({ type: Number })], wd.prototype, "gain", void 0), D([f({ type: String })], wd.prototype, "output", void 0), D([f({ type: String })], wd.prototype, "events", void 0), D([f({ type: String })], wd.prototype, "trigger", void 0), D([f({ type: String })], wd.prototype, "control", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], wd.prototype, "outDataProvider", void 0), wd = D([d(bd)], wd);
// src/addons/audio/analysis/pitch.ts
var Td = [
	"C",
	"C#",
	"D",
	"D#",
	"E",
	"F",
	"F#",
	"G",
	"G#",
	"A",
	"A#",
	"B"
];
function Ed(e) {
	if (!Number.isFinite(e) || e <= 0) return null;
	let t = 69 + 12 * Math.log2(e / 440), n = Math.round(t);
	return n < 0 || n > 127 ? null : {
		note: `${Td[n % 12]}${Math.floor(n / 12) - 1}`,
		midi: n,
		cents: Math.round((t - n) * 100)
	};
}
function Dd(e, t, n = {}) {
	let r = n.minHz ?? 50, i = n.maxHz ?? 2e3, a = n.threshold ?? .15, o = Math.min(e.length, n.maxSize ?? 2048), s = Math.floor(o / 2);
	if (s < 8 || !(t > 0)) return null;
	let c = 0;
	for (let t = 0; t < o; t++) c += e[t] * e[t];
	if (Math.sqrt(c / o) < (n.silence ?? .01)) return null;
	let l = Math.max(2, Math.floor(t / i)), u = Math.min(s - 1, Math.ceil(t / r));
	if (u <= l + 1) return null;
	let d = new Float32Array(u + 2);
	d[0] = 1;
	let f = 0;
	for (let t = 1; t <= u + 1; t++) {
		let n = 0;
		for (let r = 0; r < s; r++) {
			let i = e[r] - e[r + t];
			n += i * i;
		}
		f += n, d[t] = f > 0 ? n * t / f : 1;
	}
	let p = -1;
	for (let e = l; e <= u; e++) if (d[e] < a) {
		for (; e + 1 <= u && d[e + 1] < d[e];) e++;
		p = e;
		break;
	}
	if (p < 0) {
		let e = l;
		for (let t = l + 1; t <= u; t++) d[t] < d[e] && (e = t);
		p = e;
	}
	let m = Math.max(0, Math.min(1, 1 - d[p]));
	if (m < (n.minClarity ?? .6)) return null;
	let h = d[p - 1], g = d[p], _ = d[p + 1], v = h - 2 * g + _, y = v > 0 ? Math.max(-1, Math.min(1, .5 * (h - _) / v)) : 0, b = t / (p + y);
	if (b < r * .97 || b > i * 1.03) return null;
	let x = Ed(b);
	return x ? {
		hz: +b.toFixed(1),
		...x,
		clarity: +m.toFixed(3)
	} : null;
}
// src/addons/audio/analysis/onset.ts
function Od(e, t) {
	if (!e || e.length !== t.length || !t.length) return 0;
	let n = 0;
	for (let r = 0; r < t.length; r++) {
		let i = t[r] - e[r];
		i > 0 && (n += i);
	}
	return n / t.length;
}
var kd = class {
	constructor(e = {}) {
		this.hist = [], this.last = -Infinity, this.threshold = e.threshold ?? 1.5, this.delta = e.delta ?? .005, this.windowMs = e.windowMs ?? 500, this.minGapMs = e.minGapMs ?? 80;
	}
	reset() {
		this.hist = [], this.last = -Infinity;
	}
	push(e, t) {
		let n = this.hist;
		for (; n.length && n[0].t < t - this.windowMs;) n.shift();
		let r = Ad(n.map((e) => e.v)), i = this.threshold * r + this.delta, a = n.length >= 3, o = a && e > i && t - this.last >= this.minGapMs;
		return n.push({
			t,
			v: e
		}), n.length > 512 && n.shift(), o && (this.last = t), {
			onset: o,
			strength: o ? +(1 - i / e).toFixed(3) : 0,
			novelty: a ? Math.max(0, e - r) : 0,
			threshold: i
		};
	}
};
function Ad(e) {
	if (!e.length) return 0;
	let t = [...e].sort((e, t) => e - t), n = t.length >> 1;
	return t.length % 2 ? t[n] : (t[n - 1] + t[n]) / 2;
}
// src/addons/audio/analysis/tempo.ts
var jd = class {
	constructor(e = 50, t = 8) {
		this.fps = e, this.lastBin = -1, this.filled = 0, this.size = Math.max(8, Math.round(e * t)), this.buf = new Float32Array(this.size);
	}
	reset() {
		this.buf.fill(0), this.lastBin = -1, this.filled = 0;
	}
	add(e, t) {
		let n = Math.floor(e * this.fps / 1e3), r = Number.isFinite(t) && t > 0 ? t : 0;
		if (this.lastBin < 0) {
			this.lastBin = n, this.buf[n % this.size] = r, this.filled = 1;
			return;
		}
		if (n < this.lastBin) return;
		if (n === this.lastBin) {
			let e = n % this.size;
			this.buf[e] = Math.max(this.buf[e], r);
			return;
		}
		let i = Math.min(this.size, n - this.lastBin);
		for (let e = 1; e < i; e++) this.buf[(n - e) % this.size] = 0;
		this.buf[n % this.size] = r, this.filled = Math.min(this.size, this.filled + (n - this.lastBin)), this.lastBin = n;
	}
	get endMs() {
		return (this.lastBin + 1) * 1e3 / this.fps;
	}
	values() {
		let e = new Float32Array(this.filled);
		for (let t = 0; t < this.filled; t++) e[t] = this.buf[(this.lastBin - this.filled + 1 + t + this.size * 4) % this.size];
		return e;
	}
};
function Md(e, t, n = {}) {
	let r = Math.max(20, n.minBpm ?? 60), i = Math.max(r + 1, n.maxBpm ?? 200), a = n.prefer ?? 120, o = e.length;
	if (o < t * 2.5) return null;
	let s = new Float32Array(o);
	for (let t = 0; t < o; t++) s[t] = .25 * (e[Math.max(0, t - 1)] ?? 0) + .5 * e[t] + .25 * (e[Math.min(o - 1, t + 1)] ?? 0);
	let c = Float32Array.from(s), l = 0;
	for (let e = 0; e < o; e++) l += s[e];
	l /= o;
	for (let e = 0; e < o; e++) s[e] -= l;
	let u = 60 * t / i, d = 60 * t / r, f = Math.min(o - 2, Math.ceil(d * 4) + 2), p = new Float32Array(f + 1);
	for (let e = 0; e <= f; e++) {
		let t = 0;
		for (let n = 0; n + e < o; n++) t += s[n] * s[n + e];
		p[e] = t / (o - e);
	}
	if (!(p[0] > 1e-12)) return null;
	for (let e = f; e >= 0; e--) p[e] /= p[0];
	let m = (e) => {
		let t = Math.floor(e);
		if (t < 0 || t + 1 > f) return 0;
		let n = e - t;
		return p[t] * (1 - n) + p[t + 1] * n;
	}, h = (e) => {
		let t = 0, n = 0;
		for (let r = 1; r <= 4 && r * e <= f - 1; r++, n++) t += m(r * e);
		return n ? t / n : 0;
	}, g = (e) => Math.exp(-.5 * Math.log2(60 * t / e / a) ** 2), _ = -1, v = -Infinity;
	for (let e = u; e <= d && e <= f - 1; e += .25) {
		let t = h(e) * g(e);
		t > v && (v = t, _ = e);
	}
	if (_ < 0) return null;
	for (; _ / 2 >= u && h(_ / 2) >= .85 * h(_);) _ /= 2;
	let y = _, b = h(_);
	for (let e = _ - .3; e <= _ + .3; e += .02) {
		if (e < u * .98 || e > d * 1.02) continue;
		let t = h(e);
		t > b && (b = t, y = e);
	}
	let x = Math.max(0, Math.min(1, m(y))), S = 0, C = -Infinity, w = Math.ceil(y);
	for (let e = 0; e < w; e++) {
		let t = 0;
		for (let n = o - 1 - e; n >= 0; n -= y) {
			let e = Math.floor(n), r = n - e;
			t += c[e] * (1 - r) + (c[e + 1] ?? 0) * r;
		}
		t > C && (C = t, S = e);
	}
	return {
		bpm: +(60 * t / y).toFixed(1),
		confidence: +x.toFixed(3),
		lastBeatAgo: (S + .5) / t
	};
}
var Nd = class {
	constructor() {
		this.count = 0, this.anchor = 0, this.period = 0, this.lastBeat = -Infinity;
	}
	reset() {
		this.count = 0, this.period = 0, this.lastBeat = -Infinity;
	}
	sync(e, t) {
		t > 0 && (this.anchor = e, this.period = 6e4 / t);
	}
	update(e) {
		let t = this.period;
		if (!t) return {
			beat: !1,
			count: this.count,
			phase: 0
		};
		let n = Math.ceil((Math.max(this.lastBeat + t * .5, e - t * .5) - this.anchor) / t), r = this.anchor + n * t, i = !1;
		e >= r && (i = !0, this.count++, this.lastBeat = r);
		let a = ((e - this.anchor) / t % 1 + 1) % 1;
		return {
			beat: i,
			count: this.count,
			phase: +a.toFixed(3)
		};
	}
}, Pd = "sonic-audio-analyser", Fd = [
	"pitch",
	"onset",
	"tempo"
];
function Id(e) {
	let t = String(e ?? "").toLowerCase().split(/[\s,]+/);
	return Fd.filter((e) => t.includes(e));
}
var Ld = {
	bands: 16,
	fft: 2048,
	smoothing: .7,
	pitch: !1,
	onsetThreshold: 1.5,
	rate: 30
}, Rd = class extends o {
	constructor(...e) {
		super(...e), this.source = "master", this.rate = 30, this.bands = 16, this.fft = 2048, this.smoothing = .7, this.pitch = !1, this.onsetThreshold = 1.5, this.params = "", this.outDataProvider = "", this.features = "", this.target = "", this.live = {}, this.unlistenParams = null, this.analyser = null, this.sink = null, this.connectedSource = null, this.raf = 0, this.lastPublish = 0, this.lastOnset = 0, this.fluxHistory = [], this.prevSpectrum = null, this.timeData = null, this.freqData = null, this.canvas = null, this.seq = 0, this.consumers = /* @__PURE__ */ new Set(), this.state = Bd(Ld), this.unsubscribeEngine = null, this.feat = /* @__PURE__ */ new Set(), this.onsetDet = new kd(), this.envelope = new jd(50, 8), this.beatClock = new Nd(), this.musicPrev = null, this.lastTempoAt = 0, this.attack = {
			count: 0,
			lastOnsetAt: null,
			strength: 0
		}, this.tempo = {
			bpm: null,
			confidence: 0,
			beat: 0,
			phase: 0
		}, this.pitchInfo = null, this.loop = () => {
			this.raf = requestAnimationFrame(this.loop);
			let e = this.analyser;
			if (!e || !this.timeData || !this.freqData) return;
			let t = this.resolveSource();
			if (t !== this.connectedSource && (this.disconnectSource(), t)) try {
				t.connect(e), this.connectedSource = t;
			} catch (e) {
				this.state.status !== "error" && this.fail(e instanceof Error ? e.message : "source impossible à brancher");
				return;
			}
			if (!this.connectedSource) {
				this.state.status !== "waiting-source" && (this.pitchInfo = null, this.state = this.withMusic({
					...Bd(this.settings()),
					status: "waiting-source"
				}), this.publish(!0));
				return;
			}
			let n = performance.now(), r = this.settings(), i = 1e3 / r.rate, a = this.consumers.size > 0, o = n - this.lastPublish >= i, s = this.feat.has("onset") || this.feat.has("tempo");
			(o || a || s) && (e.getFloatTimeDomainData(this.timeData), e.getByteFrequencyData(this.freqData), (a || o) && this.paintTexture(), s && this.analyseFrame(n), o && (this.lastPublish = n, this.state = this.withMusic(this.measure(e.context.sampleRate, n, r)), this.publish()));
		};
	}
	static {
		this.styles = s`
    :host {
      display: none;
    }
  `;
	}
	get frameSeq() {
		return this.seq;
	}
	getFrameCanvas() {
		return this.canvas;
	}
	registerFrameConsumer(e = {}) {
		this.consumers.add(e);
	}
	unregisterFrameConsumer(e = {}) {
		this.consumers.delete(e);
	}
	getState() {
		return this.state;
	}
	settings() {
		return Hd({
			bands: this.bands,
			fft: this.fft,
			smoothing: this.smoothing,
			pitch: this.pitch,
			onsetThreshold: this.onsetThreshold,
			rate: this.rate
		}, this.live);
	}
	connectedCallback() {
		super.connectedCallback(), this.listenParams(), this.unsubscribeEngine = T.get().onChange(() => this.ensure()), this.ensure(), this.loop();
	}
	disconnectedCallback() {
		cancelAnimationFrame(this.raf), this.unsubscribeEngine?.(), this.unlistenParams?.(), this.unlistenParams = null, this.disconnectSource();
		try {
			this.analyser?.disconnect(), this.sink?.disconnect();
		} catch {}
		this.analyser = null, this.sink = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("features") && this.setFeatures(), e.has("params") && this.isConnected && this.listenParams(), (e.has("fft") || e.has("smoothing")) && this.configure(), e.has("source") && this.disconnectSource(), [
			"bands",
			"pitch",
			"onsetThreshold",
			"rate"
		].some((t) => e.has(t)) && this.refreshSettings();
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null;
		let e = this.params.trim();
		this.live && Object.keys(this.live).length && (this.live = {}, this.configure()), e && (this.unlistenParams = O(e, (e) => {
			this.live = Vd(e), this.configure(), this.refreshSettings();
		}));
	}
	setFeatures() {
		let e = new Set(Id(this.features));
		[...e].join() !== [...this.feat].join() && (!e.has("onset") && !e.has("tempo") && (this.onsetDet.reset(), this.musicPrev = null), e.has("tempo") || (this.envelope.reset(), this.beatClock.reset(), this.tempo = {
			bpm: null,
			confidence: 0,
			beat: 0,
			phase: 0
		}), e.has("pitch") || (this.pitchInfo = null), this.feat = e, this.state = this.withMusic(zd(this.state)), this.publish(!0));
	}
	withMusic(e) {
		if (!this.feat.size) return e;
		let t = {
			...e,
			features: [...this.feat]
		};
		return this.feat.has("pitch") && (t.pitch = this.pitchInfo), this.feat.has("onset") && (t.attack = { ...this.attack }), this.feat.has("tempo") && (t.tempo = { ...this.tempo }), t;
	}
	analyseFrame(e) {
		let t = this.freqData, n = new Float32Array(t.length);
		for (let e = 0; e < t.length; e++) n[e] = t[e] / 255;
		let r = Od(this.musicPrev, n);
		this.musicPrev = n, this.onsetDet.threshold = this.settings().onsetThreshold;
		let i = this.onsetDet.push(r, e), a = this.target.trim();
		if (i.onset && this.feat.has("onset") && (this.attack = {
			count: this.attack.count + 1,
			lastOnsetAt: Math.round(e),
			strength: i.strength
		}, a && F(a, {
			type: "audio:onset",
			payload: {
				count: this.attack.count,
				strength: i.strength,
				at: Math.round(e)
			}
		})), !this.feat.has("tempo")) return;
		if (this.envelope.add(e, i.novelty), e - this.lastTempoAt >= 250) {
			this.lastTempoAt = e;
			let t = Md(this.envelope.values(), this.envelope.fps);
			t && t.confidence >= .1 ? (this.beatClock.sync(this.envelope.endMs - t.lastBeatAgo * 1e3, t.bpm), this.tempo = {
				...this.tempo,
				bpm: t.bpm,
				confidence: t.confidence
			}) : this.tempo = {
				...this.tempo,
				confidence: t?.confidence ?? 0
			};
		}
		let o = this.beatClock.update(e);
		this.tempo = {
			...this.tempo,
			beat: o.count,
			phase: o.phase
		}, o.beat && a && F(a, {
			type: "audio:beat",
			payload: {
				beat: o.count,
				bpm: this.tempo.bpm,
				confidence: this.tempo.confidence,
				at: Math.round(e)
			}
		});
	}
	refreshSettings() {
		let e = this.settings();
		JSON.stringify(e) !== JSON.stringify(this.state.settings) && (this.state = {
			...this.state,
			settings: e,
			...e.pitch ? {} : { pitchHz: null }
		}, this.publish(!0));
	}
	ensure() {
		let e = T.get();
		if (!e.supported) {
			this.state = {
				...Bd(this.settings()),
				status: "unsupported",
				error: "WebAudio indisponible dans ce navigateur"
			}, this.publish(!0);
			return;
		}
		let t = e.context;
		if (t && !this.analyser) {
			try {
				this.analyser = t.createAnalyser(), this.sink = t.createGain(), this.sink.gain.value = 0, this.analyser.connect(this.sink).connect(t.destination);
			} catch (e) {
				this.analyser = null, this.sink = null, this.fail(e instanceof Error ? e.message : "analyseur impossible à créer");
				return;
			}
			this.configure();
		}
	}
	fail(e) {
		this.state = {
			...Bd(this.settings()),
			onsetCount: this.state.onsetCount,
			status: "error",
			error: e
		}, this.publish(!0);
	}
	configure() {
		let e = this.analyser;
		if (!e) return;
		let { fft: t, smoothing: n } = this.settings();
		e.smoothingTimeConstant = n, (e.fftSize !== t || this.timeData?.length !== t) && (e.fftSize = t, this.timeData = new Float32Array(/* @__PURE__ */ new ArrayBuffer(t * 4)), this.freqData = new Uint8Array(/* @__PURE__ */ new ArrayBuffer(t / 2)), this.prevSpectrum = null, typeof document < "u" && (this.canvas ??= document.createElement("canvas"), this.canvas.width = Math.min(512, t / 2), this.canvas.height = 2));
	}
	resolveSource() {
		let e = T.get(), t = (this.source || "master").trim();
		if (t === "master") return e.master;
		let n = E(this, t);
		return we(n) ? n.getAudioOutput() : null;
	}
	disconnectSource() {
		if (this.connectedSource && this.analyser) try {
			this.connectedSource.disconnect(this.analyser);
		} catch {}
		this.connectedSource = null;
	}
	measure(e, t, n) {
		let r = this.timeData, i = this.freqData, a = 0, o = 0;
		for (let e = 0; e < r.length; e++) {
			let t = r[e];
			a += t * t;
			let n = Math.abs(t);
			n > o && (o = n);
		}
		let s = Math.sqrt(a / r.length), c = s > 0 ? Math.max(-100, 20 * Math.log10(s)) : -100, l = e / 2, u = n.bands, d = [], f = l / i.length, p = Math.log(40), m = Math.log(Math.min(16e3, l));
		for (let e = 0; e < u; e++) {
			let t = Math.exp(p + (m - p) * e / u), n = Math.exp(p + (m - p) * (e + 1) / u), r = Math.max(0, Math.floor(t / f)), a = Math.min(i.length, Math.max(r + 1, Math.ceil(n / f))), o = 0;
			for (let e = r; e < a; e++) o += i[e];
			d.push(+(o / (a - r) / 255).toFixed(3));
		}
		let h = 0, g = 0, _ = 0, v = new Float32Array(i.length);
		for (let e = 0; e < i.length; e++) {
			let t = i[e] / 255;
			v[e] = t, h += t * e * f, g += t, this.prevSpectrum && (_ += Math.max(0, t - this.prevSpectrum[e]));
		}
		this.prevSpectrum = v, _ /= i.length, this.pitchInfo = this.feat.has("pitch") ? Dd(r, e) : null;
		let y = this.fluxHistory, b = y.length ? y.reduce((e, t) => e + t, 0) / y.length : 0;
		y.push(_), y.length > 20 && y.shift();
		let x = y.length > 3 && _ > b * n.onsetThreshold + .004 && t - this.lastOnset > 80;
		return x && (this.lastOnset = t), {
			status: "ready",
			error: null,
			rms: +s.toFixed(4),
			peak: +o.toFixed(4),
			db: +c.toFixed(1),
			bands: d,
			centroidHz: g > 0 ? Math.round(h / g) : 0,
			onset: x,
			onsetCount: this.state.onsetCount + +!!x,
			pitchHz: n.pitch ? Gd(r, e) : this.pitchInfo?.hz ?? null,
			settings: n
		};
	}
	paintTexture() {
		let e = this.canvas;
		if (!e) return;
		let t = e.getContext("2d");
		if (!t) return;
		let n = e.width, r = t.createImageData(n, 2), i = this.freqData, a = this.timeData, o = i.length / n, s = a.length / n;
		for (let e = 0; e < n; e++) {
			let t = i[Math.floor(e * o)], c = Math.round((Math.max(-1, Math.min(1, a[Math.floor(e * s)])) + 1) * 127.5);
			r.data.set([
				t,
				t,
				t,
				255
			], e * 4), r.data.set([
				c,
				c,
				c,
				255
			], (n + e) * 4);
		}
		t.putImageData(r, 0, 0), this.seq++;
	}
	publish(e = !1) {
		let t = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		t && (e || this.state) && y(t, this.state);
	}
	render() {
		return c``;
	}
};
D([f({ type: String })], Rd.prototype, "source", void 0), D([f({ type: Number })], Rd.prototype, "rate", void 0), D([f({ type: Number })], Rd.prototype, "bands", void 0), D([f({ type: Number })], Rd.prototype, "fft", void 0), D([f({ type: Number })], Rd.prototype, "smoothing", void 0), D([f({ type: Boolean })], Rd.prototype, "pitch", void 0), D([f({
	type: Number,
	attribute: "onset-threshold"
})], Rd.prototype, "onsetThreshold", void 0), D([f({ type: String })], Rd.prototype, "params", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], Rd.prototype, "outDataProvider", void 0), D([f({ type: String })], Rd.prototype, "features", void 0), D([f({ type: String })], Rd.prototype, "target", void 0), Rd = D([d(Pd)], Rd);
function zd(e) {
	let { features: t, pitch: n, attack: r, tempo: i, ...a } = e;
	return a;
}
function Bd(e) {
	return {
		status: "idle",
		error: null,
		rms: 0,
		peak: 0,
		db: -100,
		bands: [],
		centroidHz: 0,
		onset: !1,
		onsetCount: 0,
		pitchHz: null,
		settings: e
	};
}
function Vd(e) {
	let t = e && typeof e == "object" ? e : {}, n = {}, r = k(t.bands, 1, 64);
	r !== void 0 && (n.bands = Math.round(r));
	let i = k(t.fft, 256, 8192);
	i !== void 0 && (n.fft = Ud(i));
	let a = k(t.smoothing, 0, .99);
	a !== void 0 && (n.smoothing = a);
	let o = ve(t.pitch);
	o !== void 0 && (n.pitch = o);
	let s = k(t.onsetThreshold, .1, 20);
	s !== void 0 && (n.onsetThreshold = s);
	let c = k(t.rate, 1, 120);
	return c !== void 0 && (n.rate = c), n;
}
function Hd(e, t = {}) {
	let n = {
		...e,
		...t
	};
	return {
		bands: Math.round(Wd(n.bands || Ld.bands, 1, 64, Ld.bands)),
		fft: Ud(Wd(n.fft || Ld.fft, 256, 8192, Ld.fft)),
		smoothing: Wd(n.smoothing, 0, .99, Ld.smoothing),
		pitch: !!n.pitch,
		onsetThreshold: Wd(n.onsetThreshold, .1, 20, Ld.onsetThreshold),
		rate: Wd(n.rate || Ld.rate, 1, 120, Ld.rate)
	};
}
var Ud = (e) => 2 ** Math.round(Math.log2(e)), Wd = (e, t, n, r) => Number.isFinite(e) ? Math.min(n, Math.max(t, e)) : r;
function Gd(e, t) {
	let n = Math.min(e.length, 1024), r = 0;
	for (let t = 0; t < n; t++) r += e[t] * e[t];
	if (Math.sqrt(r / n) < .01) return null;
	let i = Math.max(2, Math.floor(t / 1e3)), a = Math.min(n - 2, Math.floor(t / 50)), o = (t) => {
		let r = 0, i = 0, a = 0;
		for (let o = 0; o + t < n; o++) r += e[o] * e[o + t], i += e[o] * e[o], a += e[o + t] * e[o + t];
		return r / Math.sqrt(i * a || 1);
	}, s = !1, c = 1, l = o(1);
	for (let e = 1; e < a; e++) {
		let n = o(e + 1);
		if (l < .3 && (s = !0), s && e >= i && l > .8 && l >= c && l >= n) {
			let r = c - 2 * l + n, i = r ? .5 * (c - n) / r : 0;
			return +(t / (e + i)).toFixed(1);
		}
		c = l, l = n;
	}
	return null;
}
// src/shared/live-params.ts
function Kd(e, t) {
	if (t == null) return;
	if (e.kind === "number") {
		if (typeof t == "boolean") return;
		let n = k(t, e.min, e.max);
		return n === void 0 ? void 0 : e.int ? Math.round(n) : n;
	}
	if (e.kind === "enum") {
		let n;
		return typeof t == "boolean" || typeof t == "number" && e.values.includes("true") && (t === 0 || t === 1) ? n = t ? "true" : "false" : (typeof t == "string" || typeof t == "number") && (n = String(t).trim()), n !== void 0 && e.values.includes(n) ? n : void 0;
	}
	if (typeof t != "string" && typeof t != "number") return;
	let n = String(t);
	if (!(e.max !== void 0 && n.length > e.max) && (!e.pattern || e.pattern.test(n.trim()))) return n;
}
function qd(e, t) {
	let n = t && typeof t == "object" && !Array.isArray(t) ? t : {}, r = {};
	for (let [t, i] of Object.entries(e)) {
		if (!Object.prototype.hasOwnProperty.call(n, t)) continue;
		let e = Kd(i, n[t]);
		e !== void 0 && (r[t] = e);
	}
	return r;
}
var Jd = class {
	constructor(e) {
		this.host = e, this.base = /* @__PURE__ */ new Map(), this.applied = /* @__PURE__ */ new Map();
	}
	get target() {
		return this.host;
	}
	set(e) {
		let t = this.target;
		for (let n of [...this.applied.keys()]) n in e || (t[n] = this.base.get(n), this.base.delete(n), this.applied.delete(n));
		for (let [n, r] of Object.entries(e)) this.base.has(n) || this.base.set(n, t[n]), this.applied.set(n, r), t[n] !== r && (t[n] = r);
	}
	guard(e) {
		let t = this.target;
		for (let [n, r] of this.applied) e.has(n) && t[n] !== r && (this.base.set(n, t[n]), t[n] = r);
	}
	keys() {
		return [...this.applied.keys()];
	}
};
function Yd(e, t) {
	let n = e;
	return [...t.keys()].map(String).filter((e) => t.get(e) !== n[e]);
}
function Xd(e, t) {
	let n = e, r = {};
	for (let e of Object.keys(t)) r[e] = n[e];
	return r;
}
// src/shared/audio/spectrum.ts
var Zd = class {
	constructor(e) {
		if (this.size = e, e < 4 || e & e - 1) throw Error("taille de spectre : puissance de 2 attendue");
		this.bins = e / 2, this.win = Float64Array.from({ length: e }, (t, n) => .5 - .5 * Math.cos(2 * Math.PI * n / (e - 1))), this.re = new Float64Array(e), this.im = new Float64Array(e), this.cos = Float64Array.from({ length: this.bins }, (t, n) => Math.cos(2 * Math.PI * n / e)), this.sin = Float64Array.from({ length: this.bins }, (t, n) => -Math.sin(2 * Math.PI * n / e));
		let t = Math.log2(e);
		this.rev = Uint32Array.from({ length: e }, (e, n) => {
			let r = 0;
			for (let e = 0; e < t; e++) n & 1 << e && (r |= 1 << t - 1 - e);
			return r;
		});
	}
	magnitudes(e, t, n = new Float64Array(this.bins)) {
		let { size: r, re: i, im: a, rev: o, cos: s, sin: c } = this;
		for (let n = 0; n < r; n++) {
			let r = t + n;
			i[o[n]] = r >= 0 && r < e.length ? e[r] * this.win[n] : 0, a[n] = 0;
		}
		for (let e = 2; e <= r; e *= 2) {
			let t = e / 2, n = r / e;
			for (let o = 0; o < r; o += e) for (let e = 0; e < t; e++) {
				let r = s[e * n], l = c[e * n], u = o + e, d = u + t, f = i[d] * r - a[d] * l, p = i[d] * l + a[d] * r;
				i[d] = i[u] - f, a[d] = a[u] - p, i[u] += f, a[u] += p;
			}
		}
		for (let e = 0; e < this.bins; e++) n[e] = Math.hypot(i[e], a[e]) * 4 / r;
		return n;
	}
}, Qd = (e) => 2595 * Math.log10(1 + e / 700), $d = (e) => 700 * (10 ** (e / 2595) - 1), ef = class {
	constructor(e, t, n = 12, r = 26) {
		this.count = n, this.filters = [];
		let i = Math.min(t / 2, 16e3), a = Qd(60), o = Qd(i), s = t / 2 / e, c = (e) => $d(a + (o - a) * e / (r + 1)) / s;
		for (let t = 0; t < r; t++) {
			let n = c(t), r = c(t + 1), i = c(t + 2), a = Math.max(0, Math.floor(n)), o = [];
			for (let t = a; t <= Math.min(e - 1, Math.ceil(i)); t++) o.push(Math.max(0, t <= r ? (t - n) / (r - n) : (i - t) / (i - r)));
			o.some((e) => e > 0) || (o[Math.max(0, Math.round(r) - a)] = 1), this.filters.push({
				from: a,
				weights: o
			});
		}
	}
	read(e) {
		let t = this.filters.map((t) => {
			let n = 0;
			for (let r = 0; r < t.weights.length; r++) n += (t.weights[r] || 0) * (e[t.from + r] || 0) ** 2;
			return Math.log(n + 1e-8);
		}), n = t.length;
		return Array.from({ length: this.count }, (e, r) => t.reduce((e, t, i) => e + t * Math.cos(Math.PI * (r + 1) * (i + .5) / n), 0) * Math.sqrt(2 / n));
	}
}, tf = 1024, nf = 512;
function rf(e, t, n) {
	let r = 0, i = Math.max(0, t), a = Math.min(e.length, n);
	for (let t = i; t < a; t++) r += e[t] * e[t];
	return a > i ? Math.sqrt(r / (a - i)) : 0;
}
function af(e, t, n) {
	let r = e.length / t, i = Math.max(.03, n.seconds);
	if (!e.length) return [];
	if (n.mode === "none") return [{
		start: 0,
		end: r
	}];
	let a = Math.ceil(e.length / nf), o = Float64Array.from({ length: a }, (t, n) => rf(e, n * nf, (n + 1) * nf)), s = Math.max(1e-4, o.reduce((e, t) => Math.max(e, t), 0) * .006);
	if (n.mode === "fixed") {
		let n = [];
		for (let a = 0; a < r - .03; a += i) {
			let o = Math.min(r, a + i);
			rf(e, Math.floor(a * t), Math.floor(o * t)) > s && n.push({
				start: a,
				end: o
			});
		}
		return n;
	}
	let c = new Zd(tf), l = new kd({
		threshold: n.threshold,
		delta: .004,
		windowMs: 300,
		minGapMs: 60
	}), u = o.map((t, n) => rf(e, n * nf, (n + 4) * nf)), d = (t) => rf(e, (t - 4) * nf, t * nf), f = nf / t * 1e3, p = [], m = null, h = 99, g = null;
	for (let t = 0; t < a; t++) {
		let n = c.magnitudes(e, t * nf - 256).map((e) => Math.min(1, Math.log1p(e * 1e3) / 7)), { onset: r } = l.push(Od(m, n), t * f);
		m = n;
		let i = o[t] > s;
		i && (h >= 3 || r && u[t] > d(t) * 1.25) && (g && (g.end = Math.min(g.end, t)), p.push(g = {
			at: t,
			end: a
		})), h = i ? 0 : h + 1, g && h === 4 && (g.end = Math.min(g.end, t - 2), g = null);
	}
	let _ = [];
	for (let n of p) {
		let a = n.at * nf, o = Math.floor(t * .012), s = a;
		for (let t = a, n = Infinity; t > Math.max(0, a - o); t -= 32) {
			let r = rf(e, t - 32, t);
			r < n && (n = r, s = t - 32);
		}
		let c = Math.max(0, s, _.length ? _[_.length - 1].start * t : 0) / t, l = Math.min(r, n.end * nf / t, c + i), u = _[_.length - 1];
		u && u.end > c && (u.end = c), l - c >= .03 && _.push({
			start: c,
			end: l
		});
	}
	return _.filter((e) => e.end - e.start >= .03);
}
function of(e, t, n, r = sf(t)) {
	let i = Math.max(0, Math.floor(n.start * t)), a = Math.min(e.length, Math.ceil(n.end * t)), o = rf(e, i, a);
	if (!(o > 1e-4)) return null;
	let { spec: s, timbre: c } = r, l = Math.max(nf / 2, Math.floor((a - i) / 200)), u = new Float64Array(s.bins), d = Array(c.count).fill(0), f = 0, p = 0, m = 0, h = 0, g = i, _ = t / tf, v = Math.max(1, Math.round(60 / _)), y = Math.min(s.bins, Math.round(12e3 / _));
	for (let t = i; t < a; t += l) {
		let n = rf(e, t, Math.min(a, t + nf));
		if (n > h * 1.02 && (h = n, g = t), n < 1e-5) continue;
		s.magnitudes(e, t - 256, u);
		let r = 0, i = 0, o = 0;
		for (let e = v; e < y; e++) {
			let t = u[e] ** 2 + 1e-12;
			r += t, i += Math.log(t), o += t * Math.log2(e * _);
		}
		p += n * (o / r - Math.log2(40)) / Math.log2(400), m += n * Math.min(1, Math.sqrt(Math.exp(i / (y - v)) / (r / (y - v))) * 1.3), c.read(u).forEach((e, t) => {
			d[t] += n * e;
		}), f += n;
	}
	if (!f) return null;
	let b = Math.min(4096, e.length), x = Math.max(0, Math.min(e.length - b, g + Math.floor(t * .02))), S = Dd(Array.prototype.slice.call(e, x, Math.min(a, x + b)), t, {
		maxSize: 4096,
		silence: .001,
		minClarity: 0,
		minHz: 40
	}), C = (e, t = 1e3) => Math.round(e * t) / t, w = Math.max(0, Math.min(1, S?.clarity ?? 0));
	return {
		duration: C((a - i) / t),
		loudness: C(20 * Math.log10(o), 10),
		brightness: C(Math.max(0, Math.min(1, p / f))),
		noise: C(m / f),
		tonal: C(w),
		pitch: S && w >= .7 ? C(69 + 12 * Math.log2(S.hz / 440), 10) : null,
		attack: C((g - i) / t),
		timbre: d.map((e) => C(e / f))
	};
}
function sf(e) {
	let t = new Zd(tf);
	return {
		spec: t,
		timbre: new ef(t.bins, e)
	};
}
// src/addons/audio/describe.ts
var cf = "sonic-audio-describe", lf = {
	slice: {
		kind: "enum",
		values: [
			"none",
			"onset",
			"fixed"
		]
	},
	sliceS: {
		kind: "number",
		min: .05,
		max: 60
	},
	threshold: {
		kind: "number",
		min: .5,
		max: 20
	},
	maxSounds: {
		kind: "number",
		min: 1,
		max: 1e3,
		int: !0
	}
};
function uf(e, t = "") {
	if (typeof e == "string") return e.trim() ? [{
		url: e.trim(),
		name: t || df(e)
	}] : [];
	if (Array.isArray(e)) return e.flatMap((e) => uf(e));
	if (!e || typeof e != "object") return [];
	let n = e;
	return typeof n.url == "string" ? n.url.trim() ? [{
		url: n.url.trim(),
		name: typeof n.name == "string" && n.name ? n.name.replace(/\.[a-z0-9]{1,5}$/i, "") : t || df(n.url)
	}] : [] : Object.entries(n).flatMap(([e, t]) => typeof t == "string" || t && typeof t == "object" && "url" in t ? uf(t, e) : []);
}
function df(e) {
	if (/^(blob|data):/i.test(e)) return "son";
	let t = e.split(/[?#]/)[0].split("/").pop() || "son", n = t;
	try {
		n = decodeURIComponent(t);
	} catch {}
	return n.replace(/\.[a-z0-9]{1,5}$/i, "") || "son";
}
var ff = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.outDataProvider = "", this.samplesProvider = "", this.stateProvider = "", this.control = "", this.params = "", this.add = !1, this.slice = "none", this.sliceS = 1, this.threshold = 1.5, this.maxSounds = 300, this.list = [], this.values = /* @__PURE__ */ new Map(), this.rows = [], this.error = null, this.progress = 0, this.busy = !1, this.token = 0, this.timer = 0, this.seen = "", this.sent = {}, this.unsubs = [], this.overlay = new Jd(this), this.fromControl = {}, this.fromParams = {}, this.triggers = {
			undo: new _e(),
			clear: new _e()
		}, this.cache = /* @__PURE__ */ new Map();
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.hasUpdated && this.listen();
	}
	disconnectedCallback() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.token++, clearTimeout(this.timer), super.disconnectedCallback();
	}
	willUpdate(e) {
		super.willUpdate(e), this.overlay.guard(e);
	}
	updated(e) {
		if (!this.isConnected) return;
		let t = Yd(this, e);
		!this.unsubs.length || t.some((e) => [
			"source",
			"control",
			"params"
		].includes(e)) ? this.listen() : this.settingsKey() !== this.seen && this.schedule();
	}
	settingsKey() {
		return [
			this.slice,
			this.slice === "none" ? 0 : this.sliceS,
			this.slice === "onset" ? this.threshold : 0,
			this.maxSounds
		].join();
	}
	getState() {
		return {
			status: this.busy ? "loading" : this.rows.length ? "done" : this.error ? "error" : "empty",
			error: this.error,
			files: this.list.length,
			count: this.rows.length,
			progress: Number(this.progress.toFixed(2)),
			settings: Xd(this, lf)
		};
	}
	getRows() {
		return this.rows;
	}
	undo() {
		this.list = this.list.slice(0, -1), this.schedule();
	}
	clear() {
		this.list = [], this.schedule();
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [() => {}], this.values.clear(), this.fromControl = this.fromParams = {}, this.triggers = {
			undo: new _e(),
			clear: new _e()
		};
		let e = (e, t) => {
			e.trim() && this.unsubs.push(O(e.trim(), t));
		}, t = () => this.overlay.set({
			...this.fromControl,
			...this.fromParams
		});
		e(this.params, (e) => {
			this.fromParams = qd(lf, e), t();
		}), e(this.control, (e) => {
			let n = e && typeof e == "object" ? e : {};
			this.fromControl = qd(lf, n), t();
			for (let e of ["undo", "clear"]) e in n && this.triggers[e].feed(n[e]) && this[e]();
		}), t();
		for (let t of new Set(this.source.split(",").map((e) => e.trim()).filter(Boolean))) e(t, (e) => this.onSource(t, uf(e)));
		this.publish();
	}
	onSource(e, t) {
		if (JSON.stringify(this.values.get(e) ?? []) === JSON.stringify(t)) return;
		this.values.set(e, t);
		let n = this.add ? this.list : [...this.values].filter(([t]) => t !== e).flatMap(([, e]) => e), r = new Set(n.map((e) => e.url));
		this.list = [...n, ...t.filter((e) => !r.has(e.url) && r.add(e.url))];
		for (let e of t) rt(e.url) && at(e.url).catch(() => {});
		this.schedule();
	}
	schedule() {
		this.seen = this.settingsKey(), this.token++, clearTimeout(this.timer), this.busy = !0, this.progress = 0, this.publish(), this.timer = window.setTimeout(() => void this.describe(), 20);
	}
	async describe() {
		let e = this.token, t = [], n = /* @__PURE__ */ new Map(), r = this.seen, i = () => e === this.token && this.isConnected, a = null;
		for (let [e, o] of this.list.entries()) {
			if (t.length >= this.maxSounds) {
				a = `pas plus de ${this.maxSounds} sons : les suivants sont laissés de côté`;
				break;
			}
			let s = `${r}|${o.url}`, c = this.cache.get(s);
			if (!c) {
				try {
					c = await this.parts(o, i, (t) => {
						this.progress = (e + t) / this.list.length, this.publish();
					});
				} catch (e) {
					a = `${o.name} : ${e instanceof Error ? e.message : "illisible"}`;
				}
				if (!i()) return;
				if (!c) continue;
				this.cache.set(s, c), this.cache.size > 200 && this.cache.delete(this.cache.keys().next().value);
			}
			let l = (n.get(o.name) ?? 0) + 1;
			n.set(o.name, l);
			let u = l > 1 ? `${o.name} (${l})` : o.name;
			for (let [e, n] of c.entries()) {
				if (t.length >= this.maxSounds) break;
				let r = c.length > 1 ? `${u} ${e + 1}` : u;
				t.push({
					id: r,
					name: r,
					...n
				});
			}
		}
		this.rows = t, this.error = a, this.busy = !1, this.progress = 1;
		let o = JSON.stringify(t) + this.outDataProvider + this.samplesProvider;
		o !== this.sent.rows && (this.sent.rows = o, this.samplesProvider.trim() && y(this.samplesProvider.trim(), Object.fromEntries(t.map((e) => [e.id, {
			url: e.url,
			start: e.start,
			end: e.end
		}]))), this.outDataProvider.trim() && y(this.outDataProvider.trim(), he(t))), this.publish();
	}
	async parts(e, t, n) {
		if (!rt(e.url)) throw Error("adresse refusée (https, blob:, data:audio ou relative)");
		let r = await at(e.url).catch(() => {
			throw Error("son illisible");
		});
		if (!t()) return [];
		let i = new Float32Array(r.length);
		for (let e = 0; e < r.numberOfChannels; e++) {
			let t = r.getChannelData(e);
			for (let e = 0; e < i.length; e++) i[e] += t[e] / r.numberOfChannels;
		}
		let a = af(i, r.sampleRate, {
			mode: this.slice,
			seconds: this.sliceS,
			threshold: this.threshold
		}).slice(0, this.maxSounds), o = sf(r.sampleRate), s = [], c = performance.now();
		for (let [l, u] of a.entries()) {
			let d = of(i, r.sampleRate, u, o);
			if (d && s.push({
				url: e.url,
				start: Number(u.start.toFixed(4)),
				end: Number(u.end.toFixed(4)),
				...d
			}), !(performance.now() - c < 12)) {
				if (n(l / a.length), await new Promise((e) => setTimeout(e, 0)), !t()) return [];
				c = performance.now();
			}
		}
		if (!s.length) throw Error("aucun son au-dessus du silence");
		return s;
	}
	publish() {
		if (!this.isConnected) return;
		let e = this.getState(), t = JSON.stringify(e) + this.stateProvider;
		t !== this.sent.state && (this.sent.state = t, this.stateProvider.trim() && y(this.stateProvider.trim(), e), this.dispatchEvent(new CustomEvent("describe-state", {
			detail: e,
			bubbles: !0,
			composed: !0
		})));
	}
	render() {
		return null;
	}
};
D([f({ type: String })], ff.prototype, "source", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], ff.prototype, "outDataProvider", void 0), D([f({
	type: String,
	attribute: "samples-provider"
})], ff.prototype, "samplesProvider", void 0), D([f({
	type: String,
	attribute: "state-provider"
})], ff.prototype, "stateProvider", void 0), D([f({ type: String })], ff.prototype, "control", void 0), D([f({ type: String })], ff.prototype, "params", void 0), D([f({ type: Boolean })], ff.prototype, "add", void 0), D([f({ type: String })], ff.prototype, "slice", void 0), D([f({
	type: Number,
	attribute: "slice-s"
})], ff.prototype, "sliceS", void 0), D([f({ type: Number })], ff.prototype, "threshold", void 0), D([f({
	type: Number,
	attribute: "max-sounds"
})], ff.prototype, "maxSounds", void 0), ff = D([d(cf)], ff);
// src/addons/audio/player.ts
var pf = "sonic-audio-player", mf = 5;
function hf(e) {
	return typeof e == "string" ? e.trim() : e && typeof e == "object" && typeof e.url == "string" ? String(e.url).trim() : "";
}
function gf(e) {
	let t = Number.isFinite(e) && e > 0 ? Math.floor(e) : 0;
	return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function _f(e, t) {
	let n = Math.max(1, Math.floor(t)), r = Array(n).fill(0), i = e.length;
	if (!i) return r;
	let a = i / n;
	for (let t = 0; t < n; t++) {
		let n = Math.floor(t * a), o = Math.max(n + 1, Math.floor((t + 1) * a)), s = Math.max(1, Math.floor((o - n) / 400)), c = 0;
		for (let t = n; t < o && t < i; t += s) {
			let n = Math.abs(e[t]);
			n > c && (c = n);
		}
		r[t] = c;
	}
	let o = Math.max(...r);
	return o > 0 ? r.map((e) => Math.sqrt(e / o)) : r;
}
function vf(e, t) {
	let n = 2166136261;
	for (let t = 0; t < e.length; t += Math.max(1, Math.floor(e.length / 64))) n = Math.imul(n ^ e.charCodeAt(t), 16777619);
	let r = [];
	for (let e = 0; e < Math.max(1, t); e++) n = Math.imul(n ^ n >>> 13, 1274126177), r.push(.25 + (n >>> 0) % 1e3 / 1e3 * .45);
	return r;
}
var yf = null, bf = class extends o {
	constructor(...e) {
		super(...e), this.src = "", this.media = "", this.srcFrom = "", this.label = "Son", this.playing = !1, this.position = 0, this.duration = 0, this.status = "idle", this.url = "", this.fromDp = "", this.buffer = null, this.peaks = [], this.node = null, this.gain = null, this.t0 = 0, this.raf = 0, this.dragging = !1, this.unlisten = null, this.resize = null, this.bars = 40, this.loadSeq = 0, this.tick = (e) => {
			this.raf = 0;
			let t = T.get().context;
			this.playing && t && !this.dragging && (this.position = Math.min(this.duration, t.currentTime - this.t0)), this.draw(e), (this.playing || this.status === "loading") && (this.raf = requestAnimationFrame(this.tick));
		}, this.toggle = () => {
			this.playing ? this.pause() : this.play();
		}, this.onDown = (e) => {
			this.status !== "ready" || e.button > 0 || (this.dragging = !0, this.canvas?.setPointerCapture?.(e.pointerId), this.position = this.fracAt(e) * this.duration);
		}, this.onMove = (e) => {
			this.dragging && (this.position = this.fracAt(e) * this.duration);
		}, this.onUp = (e) => {
			this.dragging && (this.dragging = !1, this.seekTo(this.fracAt(e) * this.duration));
		}, this.onCancel = () => {
			this.dragging = !1;
		}, this.onKey = (e) => {
			if (this.status !== "ready") return;
			let t = Math.max(1, this.duration / 10), n = {
				ArrowRight: 1,
				ArrowLeft: -1,
				PageUp: t,
				PageDown: -t
			};
			if (e.key in n) this.seekTo(this.position + n[e.key]);
			else if (e.key === "Home") this.seekTo(0);
			else if (e.key === "End") this.seekTo(this.duration);
			else if (e.key === " " || e.key === "Enter") this.toggle();
			else return;
			e.preventDefault();
		};
	}
	static {
		this.styles = s`
    :host {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      min-width: 12rem;
      --_accent: var(--sonic-player-accent, #ff3d7f);
      --_wave: var(--sonic-player-wave, rgba(120, 124, 136, 0.35));
      --_ink: var(--sonic-player-ink, #ffffff);
      --_text: var(--sonic-player-text, currentColor);
    }
    button {
      flex: none;
      width: 2.6rem;
      height: 2.6rem;
      border: 0;
      border-radius: 50%;
      background: var(--_accent);
      color: var(--_ink);
      display: grid;
      place-items: center;
      cursor: pointer;
      padding: 0;
      transition: transform 0.12s ease;
    }
    button:active {
      transform: scale(0.92);
    }
    button:focus-visible,
    canvas:focus-visible {
      outline: 2px solid var(--_accent);
      outline-offset: 2px;
    }
    button[disabled] {
      opacity: 0.45;
      cursor: default;
    }
    svg {
      width: 1.1rem;
      height: 1.1rem;
      fill: currentColor;
    }
    canvas {
      flex: 1;
      min-width: 4rem;
      height: 2.6rem;
      touch-action: pan-y;
      cursor: pointer;
      border-radius: 0.4rem;
    }
    .time {
      flex: none;
      font-variant-numeric: tabular-nums;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--_text);
      min-width: 2.6rem;
      text-align: right;
    }
    @media (prefers-reduced-motion: reduce) {
      button {
        transition: none;
      }
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stop(), yf === this && (yf = null), this.unlisten?.(), this.unlisten = null, this.resize?.disconnect(), this.resize = null;
	}
	firstUpdated() {
		typeof ResizeObserver < "u" && this.canvas && (this.resize = new ResizeObserver(() => this.layout()), this.resize.observe(this.canvas)), this.layout();
	}
	updated(e) {
		e.has("srcFrom") && this.listen(), (e.has("src") || e.has("media") || e.has("srcFrom")) && this.setUrl(this.srcFrom ? this.fromDp : this.media || this.src), this.draw();
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.srcFrom && this.isConnected && (this.unlisten = O(this.srcFrom, (e) => {
			this.fromDp = hf(e), this.setUrl(this.fromDp);
		}));
	}
	setUrl(e) {
		if (e === this.url) return;
		if (this.stop(), this.url = e, this.buffer = null, this.position = 0, this.duration = 0, this.peaks = [], !e) {
			this.status = "idle";
			return;
		}
		if (!rt(e)) {
			this.status = "error";
			return;
		}
		this.status = "loading", this.loop();
		let t = ++this.loadSeq;
		at(e).then((e) => {
			t === this.loadSeq && (this.buffer = e, this.duration = e.duration, this.status = "ready", this.computeBars());
		}, () => {
			t === this.loadSeq && (this.status = "error");
		});
	}
	layout() {
		let e = this.canvas;
		if (!e) return;
		let t = e.clientWidth || 200, n = e.clientHeight || 42, r = Math.min(3, typeof devicePixelRatio == "number" && devicePixelRatio || 1);
		e.width = Math.round(t * r), e.height = Math.round(n * r), this.bars = Math.max(8, Math.floor(t / mf)), this.computeBars();
	}
	computeBars() {
		this.peaks = this.buffer ? _f(this.buffer.getChannelData(0), this.bars) : [], this.draw();
	}
	draw(e = 0) {
		let t = this.canvas, n = t?.getContext("2d");
		if (!t || !n) return;
		let r = getComputedStyle(this), i = r.getPropertyValue("--_accent").trim() || "#ff3d7f", a = r.getPropertyValue("--_wave").trim() || "rgba(120,124,136,.35)", o = t.width, s = t.height;
		n.clearRect(0, 0, o, s);
		let c = this.peaks.length > 0, l = c ? this.peaks : vf(this.url || "vide", this.bars), u = l.length, d = o / u, f = Math.max(1, d * .6), p = this.duration > 0 ? Math.min(1, this.position / this.duration) : 0, m = p * u, h = e / 1e3;
		n.globalAlpha = c ? 1 : this.status === "loading" ? .35 + .15 * Math.sin(h * 4) : .3;
		for (let e = 0; e < u; e++) {
			let t = l[e];
			this.playing && Math.abs(e - m) < 4 && (t = Math.min(1, t * (1 + .22 * Math.sin(h * 14 + e * 1.7))));
			let r = Math.max(f, t * s * .92), o = e * d + (d - f) / 2, u = (s - r) / 2;
			n.fillStyle = c && e < m ? i : a, n.beginPath(), typeof n.roundRect == "function" ? n.roundRect(o, u, f, r, f / 2) : n.rect(o, u, f, r), n.fill();
		}
		n.globalAlpha = 1, c && (this.playing || p > 0) && (n.fillStyle = i, n.fillRect(Math.min(o - 2, p * o), 0, Math.max(1.5, o / 300), s));
	}
	loop() {
		!this.raf && typeof requestAnimationFrame == "function" && (this.raf = requestAnimationFrame(this.tick));
	}
	startAt(e) {
		let t = T.get(), n = t.context;
		if (!n || !t.master || !this.buffer) return;
		this.halt();
		let r = n.createBufferSource();
		r.buffer = this.buffer;
		let i = n.createGain();
		r.connect(i).connect(t.master);
		let a = Math.max(0, Math.min(e, this.buffer.duration - .01));
		r.onended = () => {
			this.node === r && (this.node = null, this.playing = !1, this.position = 0, this.draw());
		}, r.start(0, a), this.node = r, this.gain = i, this.t0 = n.currentTime - a, this.position = a, this.playing = !0, this.loop();
	}
	halt() {
		let e = this.node;
		if (this.node = null, e) {
			e.onended = null;
			try {
				e.stop();
			} catch {}
			e.disconnect();
		}
		this.gain?.disconnect(), this.gain = null;
	}
	pause() {
		if (!this.playing) return;
		let e = T.get().context;
		e && (this.position = Math.min(this.duration, e.currentTime - this.t0)), this.halt(), this.playing = !1;
	}
	stop() {
		this.halt(), this.playing = !1, this.raf && typeof cancelAnimationFrame == "function" && cancelAnimationFrame(this.raf), this.raf = 0;
	}
	play() {
		if (this.status !== "ready") return;
		yf && yf !== this && yf.pause(), yf = this;
		let e = T.get(), t = () => this.startAt(this.position >= this.duration - .05 ? 0 : this.position), n = e.unlock();
		e.context && e.master && e.context.state === "running" ? t() : n.then(t);
	}
	seekTo(e) {
		if (!this.duration) return;
		let t = Math.max(0, Math.min(this.duration, e));
		this.playing ? this.startAt(t) : this.position = t;
	}
	fracAt(e) {
		let t = this.canvas.getBoundingClientRect();
		return t.width > 0 ? Math.max(0, Math.min(1, (e.clientX - t.left) / t.width)) : 0;
	}
	render() {
		let e = this.status === "ready", t = this.label || "Son", n = this.playing ? u`<rect x="6" y="5" width="4" height="14" rx="1.2"></rect><rect x="14" y="5" width="4" height="14" rx="1.2"></rect>` : u`<path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"></path>`, r = this.playing || this.position > 0 ? this.position : this.duration;
		return c`
      <button
        type="button"
        part="button"
        ?disabled=${!e}
        aria-label=${`${this.playing ? "Pause" : "Écouter"} : ${t}`}
        title=${this.status === "error" ? "Son illisible" : this.playing ? "Pause" : "Écouter"}
        @click=${this.toggle}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">${n}</svg>
      </button>
      <canvas
        part="wave"
        role="slider"
        tabindex=${e ? 0 : -1}
        aria-label=${`Position dans ${t}`}
        aria-valuemin="0"
        aria-valuemax=${Math.round(this.duration)}
        aria-valuenow=${Math.round(this.position)}
        aria-valuetext=${`${gf(this.position)} sur ${gf(this.duration)}`}
        @pointerdown=${this.onDown}
        @pointermove=${this.onMove}
        @pointerup=${this.onUp}
        @pointercancel=${this.onCancel}
        @keydown=${this.onKey}
      ></canvas>
      <span class="time" part="time">${this.status === "error" ? "–:––" : gf(r)}</span>
    `;
	}
};
D([f({ type: String })], bf.prototype, "src", void 0), D([f({ type: String })], bf.prototype, "media", void 0), D([f({
	type: String,
	attribute: "src-from"
})], bf.prototype, "srcFrom", void 0), D([f({ type: String })], bf.prototype, "label", void 0), D([m()], bf.prototype, "playing", void 0), D([m()], bf.prototype, "position", void 0), D([m()], bf.prototype, "duration", void 0), D([m()], bf.prototype, "status", void 0), D([p("canvas")], bf.prototype, "canvas", void 0), bf = D([d(pf)], bf);
// src/shared/media/webm.ts
var xf = 440786851, Sf = 408125543, Cf = 357149030, wf = 17545, Tf = 2807729, Ef = 524531317;
function Df(e) {
	for (let t = 0; t < 8; t++) if (e & 128 >> t) return t + 1;
	return 0;
}
function Of(e, t) {
	let n = Df(e[t] ?? 0);
	if (!n || n > 4 || t + n > e.length) return null;
	let r = 0;
	for (let i = 0; i < n; i++) r = r * 256 + e[t + i];
	return {
		value: r,
		length: n,
		unknown: !1
	};
}
function kf(e, t) {
	let n = Df(e[t] ?? 0);
	if (!n || t + n > e.length) return null;
	let r = e[t] & 255 >> n, i = r === 255 >> n;
	for (let a = 1; a < n; a++) r = r * 256 + e[t + a], e[t + a] !== 255 && (i = !1);
	return {
		value: r,
		length: n,
		unknown: i
	};
}
function Af(e, t) {
	if (e >= 2 ** (7 * t) - 1) return null;
	let n = new Uint8Array(t), r = e;
	for (let e = t - 1; e >= 0; e--) n[e] = r % 256, r = Math.floor(r / 256);
	return n[0] |= 128 >> t - 1, n;
}
function jf(e, t, n) {
	let r = 0;
	for (let i = 0; i < n; i++) r = r * 256 + e[t + i];
	return r;
}
function Mf(e, t) {
	let n = e instanceof Uint8Array ? e : new Uint8Array(e);
	if (!(t > 0)) return null;
	let r = 0, i = Of(n, r);
	if (!i || i.value !== xf) return null;
	let a = kf(n, r + i.length);
	if (!a || a.unknown) return null;
	r += i.length + a.length + a.value;
	let o = Of(n, r);
	if (!o || o.value !== Sf) return null;
	let s = r + o.length, c = kf(n, s);
	if (!c) return null;
	r = s + c.length;
	for (let e = 0; e < 64 && r < n.length; e++) {
		let e = Of(n, r);
		if (!e) return null;
		let i = r + e.length, a = kf(n, i);
		if (!a) return null;
		let o = i + a.length;
		if (e.value === Ef || a.unknown) return null;
		if (e.value !== Cf) {
			r = o + a.value;
			continue;
		}
		let l = o + a.value;
		if (l > n.length) return null;
		let u = 1e6;
		for (let e = o; e < l;) {
			let r = Of(n, e);
			if (!r) return null;
			let i = kf(n, e + r.length);
			if (!i || i.unknown) return null;
			let a = e + r.length + i.length;
			if (r.value === Tf && i.value <= 8 && (u = jf(n, a, i.value) || u), r.value === wf) {
				if (i.value !== 8) return null;
				let e = n.slice();
				return new DataView(e.buffer).setFloat64(a, t * 1e6 / u), e;
			}
			e = a + i.value;
		}
		let d = /* @__PURE__ */ new Uint8Array(11);
		d.set([
			68,
			137,
			136
		]), new DataView(d.buffer).setFloat64(3, t * 1e6 / u);
		let f = Af(a.value + d.length, a.length);
		if (!f) return null;
		let p = new Uint8Array(n.length + d.length);
		if (p.set(n.subarray(0, i), 0), !c.unknown) {
			let e = Af(c.value + d.length, c.length);
			if (!e) return null;
			p.set(e, s);
		}
		return p.set(f, i), p.set(n.subarray(o, l), o), p.set(d, l), p.set(n.subarray(l), l + d.length), p;
	}
	return null;
}
// src/shared/media/record.ts
var Nf = [
	"audio/webm;codecs=opus",
	"audio/webm",
	"audio/mp4",
	"audio/ogg;codecs=opus"
], Pf = [
	"video/webm;codecs=vp9,opus",
	"video/webm;codecs=vp8,opus",
	"video/webm",
	"video/mp4;codecs=avc1,mp4a",
	"video/mp4"
];
function Ff() {
	return typeof MediaRecorder < "u";
}
var If = [
	"video/mp4;codecs=avc1.64002A,mp4a.40.2",
	"video/mp4;codecs=avc1.42E01F,mp4a.40.2",
	"video/mp4;codecs=avc1,mp4a.40.2"
];
function Lf(e, t = !0, n = !1) {
	if (!Ff()) return null;
	let r = n ? [...If, ...Pf] : Pf, i = e === "audio" ? Nf : t ? r : r.map((e) => e.replace(/,opus|,mp4a(\.40\.2)?/, ""));
	for (let e of i) try {
		if (MediaRecorder.isTypeSupported(e)) return e;
	} catch {}
	return "";
}
var Rf = class {
	constructor(e, t, n) {
		this.startedAt = performance.now(), this.timer = null;
		let r = Lf(t, e.getAudioTracks().length > 0, n.mp4) ?? "";
		this.recorder = new MediaRecorder(e, {
			...r ? { mimeType: r } : {},
			...n.bitsPerSecond ? t === "audio" ? { audioBitsPerSecond: n.bitsPerSecond } : { videoBitsPerSecond: n.bitsPerSecond } : {}
		});
		let i = [];
		this.recorder.ondataavailable = (e) => {
			e.data && e.data.size && i.push(e.data);
		}, this.done = new Promise((e) => {
			this.recorder.onstop = async () => {
				this.timer && clearTimeout(this.timer);
				let n = performance.now() - this.startedAt, a = +(n / 1e3).toFixed(2), o = this.recorder.mimeType || r || (t === "audio" ? "audio/webm" : "video/webm"), s = new Blob(i, { type: o });
				if (!s.size) return e(null);
				if (/webm/.test(o)) try {
					let e = Mf(await s.arrayBuffer(), n);
					e && (s = new Blob([e], { type: o }));
				} catch {}
				e({
					blob: s,
					url: URL.createObjectURL(s),
					mime: o,
					durS: a,
					size: s.size
				});
			}, this.recorder.onerror = () => this.stop();
		}), this.recorder.start(250), this.timer = setTimeout(() => this.stop(), Math.max(.2, n.maxS) * 1e3);
	}
	get elapsedS() {
		return +((performance.now() - this.startedAt) / 1e3).toFixed(2);
	}
	get active() {
		return this.recorder.state !== "inactive";
	}
	stop() {
		this.recorder.state !== "inactive" && this.recorder.stop();
	}
};
// src/shared/mediaRef.ts
function zf(e) {
	for (let t of e) try {
		URL.revokeObjectURL(t);
	} catch {}
}
// src/shared/media/wav.ts
function Bf(e, t) {
	let n = e[0]?.length ?? 0, r = Math.max(1, e.length), i = new Uint8Array(44 + n * r * 2), a = new DataView(i.buffer), o = (e, t) => [...t].forEach((t, n) => a.setUint8(e + n, t.charCodeAt(0)));
	o(0, "RIFF"), a.setUint32(4, 36 + n * r * 2, !0), o(8, "WAVEfmt "), a.setUint32(16, 16, !0), a.setUint16(20, 1, !0), a.setUint16(22, r, !0), a.setUint32(24, t, !0), a.setUint32(28, t * r * 2, !0), a.setUint16(32, r * 2, !0), a.setUint16(34, 16, !0), o(36, "data"), a.setUint32(40, n * r * 2, !0);
	for (let t = 0, i = 44; t < n; t++) for (let n = 0; n < r; n++, i += 2) {
		let r = Math.max(-1, Math.min(1, e[n]?.[t] ?? 0));
		a.setInt16(i, r < 0 ? r * 32768 : r * 32767, !0);
	}
	return i;
}
// src/addons/audio/recorder.ts
var Vf = "sonic-audio-recorder";
async function Hf(e, t) {
	try {
		let n = await t.decodeAudioData(await (await fetch(e.url)).arrayBuffer()), r = new Blob([Bf(Array.from({ length: Math.min(2, n.numberOfChannels) }, (e, t) => n.getChannelData(t)), n.sampleRate)], { type: "audio/wav" });
		return zf([e.url]), {
			...e,
			blob: r,
			url: URL.createObjectURL(r),
			mime: "audio/wav",
			size: r.size,
			durS: +n.duration.toFixed(2)
		};
	} catch {
		return e;
	}
}
var Uf = class extends o {
	constructor(...e) {
		super(...e), this.source = "#mic", this.maxS = 30, this.format = "", this.maxTakes = 8, this.takeProvider = "", this.control = "", this.outDataProvider = "", this.take = null, this.askedS = 0, this.dest = null, this.connected = null, this.target = "", this.urls = [], this.unsubs = [], this.clock = null, this.state = {
			status: "idle",
			error: null,
			recording: !1,
			elapsedS: 0,
			last: null,
			takes: 0
		}, this.armed = null;
	}
	static {
		this.styles = s`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.clock = setInterval(() => this.tick(), 200), this.tick();
	}
	disconnectedCallback() {
		this.clock && clearInterval(this.clock);
		for (let e of this.unsubs) e();
		this.unsubs = [], this.armed = null, this.take?.stop(), this.take = null, this.unplug(), zf(this.urls), this.urls = [], super.disconnectedCallback();
	}
	updated(e) {
		e.has("control") && this.listenControl(), e.has("source") && this.unplug();
	}
	start(e) {
		if (this.take) return;
		if (!Ff()) {
			this.patch({
				status: "unsupported",
				error: "enregistrement non disponible dans ce navigateur"
			});
			return;
		}
		let t = this.resolveSource(), n = T.get().context;
		if (!t || !n || typeof n.createMediaStreamDestination != "function") {
			this.patch({
				status: "error",
				error: `source "${this.source}" pas prête (micro activé ? son activé ?)`
			});
			return;
		}
		this.plug(t, n), this.target = e ?? this.takeProvider, this.take = new Rf(this.dest.stream, "audio", {
			maxS: this.askedS || this.maxS,
			bitsPerSecond: this.format === "wav" ? 256e3 : void 0
		});
		let r = this.take;
		this.patch({
			status: "recording",
			recording: !0,
			elapsedS: 0,
			error: null
		}), r.done.then(async (e) => this.finish(r, e && this.format === "wav" ? await Hf(e, n) : e));
	}
	stop() {
		this.take?.stop();
	}
	getState() {
		return { ...this.state };
	}
	listenControl() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.control && this.unsubs.push(O(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e;
			this.take || (this.askedS = Number(t.maxS) > 0 ? Number(t.maxS) : 0);
			let n = Wf(t.recording);
			if (n === !0 && !this.take) {
				let e = typeof t.target == "string" ? t.target : void 0;
				this.sourceReady() || !Ff() ? this.start(e) : (this.armed = { target: e }, this.patch({
					status: "waiting-source",
					error: null
				}));
			}
			n === !1 && (this.armed = null, this.stop());
		}));
	}
	sourceReady() {
		return !!this.resolveSource() && !!T.get().context;
	}
	resolveSource() {
		let e = (this.source || "#mic").trim();
		if (e === "master") return T.get().output;
		let t = E(this, e);
		return we(t) ? t.getAudioOutput() : null;
	}
	plug(e, t) {
		this.dest ??= t.createMediaStreamDestination(), this.connected !== e && (this.unplug(), e.connect(this.dest), this.connected = e);
	}
	unplug() {
		if (this.connected && this.dest) try {
			this.connected.disconnect(this.dest);
		} catch {}
		this.connected = null;
	}
	finish(e, t) {
		if (this.take === e && (this.take = null), !t) {
			this.patch({
				status: "ready",
				recording: !1,
				error: "prise vide"
			});
			return;
		}
		for (this.urls.push(t.url); this.urls.length > Math.max(1, Math.round(this.maxTakes));) zf([this.urls.shift()]);
		let n = {
			url: t.url,
			mime: t.mime,
			durS: t.durS,
			size: t.size
		};
		this.patch({
			status: "ready",
			recording: !1,
			elapsedS: t.durS,
			last: n,
			takes: this.state.takes + 1
		}), this.target && y(this.target, { ...n });
	}
	tick() {
		if (this.take) {
			this.patch({ elapsedS: this.take.elapsedS });
			return;
		}
		if (this.state.status === "recording") return;
		let e = this.sourceReady();
		if (e && this.armed) {
			let { target: e } = this.armed;
			this.armed = null, this.start(e);
			return;
		}
		let t = Ff() ? e ? "ready" : "waiting-source" : "unsupported";
		t !== this.state.status && this.patch({ status: t });
	}
	patch(e) {
		this.state = {
			...this.state,
			...e
		};
		let t = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		t && y(t, this.getState());
	}
	render() {
		return c``;
	}
};
D([f({ type: String })], Uf.prototype, "source", void 0), D([f({
	type: Number,
	attribute: "max-s"
})], Uf.prototype, "maxS", void 0), D([f({ type: String })], Uf.prototype, "format", void 0), D([f({
	type: Number,
	attribute: "max-takes"
})], Uf.prototype, "maxTakes", void 0), D([f({
	type: String,
	attribute: "take-provider"
})], Uf.prototype, "takeProvider", void 0), D([f({ type: String })], Uf.prototype, "control", void 0), D([f({
	type: String,
	attribute: "out-data-provider"
})], Uf.prototype, "outDataProvider", void 0), Uf = D([d(Vf)], Uf);
function Wf(e) {
	if (e === void 0) return;
	let t = ve(e);
	if (t !== void 0) return t;
	if (e === null || e === "" || e === 0) return !1;
	if (typeof e == "string") return !/^(false|0|off|no|non)$/i.test(e.trim());
	if (typeof e == "number") return e !== 0;
}
export { le as AUDIO_DP, T as AudioEngine, Nd as BeatClock, Dc as ClockFollower, lf as DESCRIBE_PARAMS, bl as MODULAR_DEFS, yl as MODULAR_FAMILIES, j as MODULES, Rt as MODULE_TAGS, Oc as NoteTracker, kd as OnsetDetector, jd as OnsetEnvelope, Ze as PATCH_LIBRARY, Qe as PATCH_PRESETS, Pt as PatchRuntime, cd as SCALES, hd as SequencerCore, Rd as SonicAudioAnalyser, ff as SonicAudioDescribe, Se as SonicAudioLoad, be as SonicAudioMaster, bf as SonicAudioPlayer, Uf as SonicAudioRecorder, me as SonicAudioUnlock, Gu as SonicMic, G as SonicMidi, $ as SonicModular, Bu as SonicModularMacros, Ju as SonicModularPorts, zu as SonicModularRack, Tu as SonicModularScreen, P as SonicPatch, wd as SonicSampler, vd as SonicSequencer, Jl as arrange, Ue as compilePatch, pd as compilePattern, of as describeSound, Ke as domToPatchNodes, W as encodeMidi, Gd as estimatePitch, Md as estimateTempo, id as euclid, sd as eventsForCycle, Ed as hzToNote, Ac as matchPorts, ke as midiToFreq, Oe as noteToMidi, Id as parseFeatures, rd as parseLine, wc as parseMidi, Vl as readRack, uf as readSources, rt as safeSampleUrl, dt as sampleOscRate, jt as seededRandom, af as sliceSound, Od as spectralFlux, Gl as toGraph, A as toMidi, Dd as yinPitch };
