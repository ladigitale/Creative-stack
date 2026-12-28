import { LitElement as e } from "lit";
import { customElement as t, property as n } from "lit/decorators.js";
import { dp as r, set as i } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/audio/contracts.ts
function a(e) {
	return !!e && typeof e.getAudioInput == "function";
}
// src/shared/audio/dp.ts
function o(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var s = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function c(e, t) {
	let n = r(e), i = null, a = !1, c = (e) => {
		let n = o(e);
		i = s(n), t(n);
	}, l = () => {
		if (a || typeof n.get != "function") return;
		let e = o(n.get()), r = s(e);
		if (r !== i) {
			i = r, a = !0;
			try {
				t(e);
			} finally {
				a = !1;
			}
		}
	};
	return n.onAssign(c), n.onInternalMutation?.(l), () => {
		n.offAssign(c), n.offInternalMutation?.(l);
	};
}
// src/shared/audio/engine.ts
var l = "__creativeStackAudioEngine", u = [
	"pointerdown",
	"keydown",
	"touchend"
], d = "audio";
function f() {
	if (typeof window > "u") return null;
	let e = window;
	return e.AudioContext ?? e.webkitAudioContext ?? null;
}
function p(e) {
	let t = f();
	try {
		return new t(e);
	} catch {
		return new t({ latencyHint: e.latencyHint });
	}
}
var m = class e {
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
		let t = typeof window < "u" ? window : globalThis, n = t[l];
		return n || (n = new e(), t[l] = n), n;
	}
	static setContextFactory(t) {
		e.factory = t;
	}
	static reset() {
		let e = typeof window < "u" ? window : globalThis;
		e[l]?.dispose(), delete e[l];
	}
	constructor() {
		if (this.ac = null, this.masterIn = null, this.limiter = null, this.listeners = /* @__PURE__ */ new Set(), this.unlocked = !1, this.volume = .8, this.muted = !1, this.keep = !1, this.worklet = null, this.perfOffset = null, this.onGesture = () => {
			this.unlock();
		}, this.onVisibility = () => {
			let e = this.ac;
			e && typeof e.suspend == "function" && (document.hidden && !this.keep ? e.suspend().then(() => this.emit()) : this.unlocked && e.resume().then(() => this.emit()));
		}, typeof window < "u") {
			for (let e of u) window.addEventListener(e, this.onGesture, {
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
		return !!(e.factory || f());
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
			let t = e.factory ?? (() => p(e.wish));
			if (!e.factory && !f()) return Promise.resolve();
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
		if ((this.ac?.state === "running" || this.ac !== null && !("resume" in this.ac)) && !this.unlocked && (this.unlocked = !0, typeof window < "u")) for (let e of u) window.removeEventListener(e, this.onGesture, { capture: !0 });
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
			i(d, this.getState());
		} catch {}
	}
	dispose() {
		if (typeof window < "u") {
			for (let e of u) window.removeEventListener(e, this.onGesture, { capture: !0 });
			document.removeEventListener("visibilitychange", this.onVisibility);
		}
		let e = this.ac;
		e && typeof e.close == "function" && e.close().catch(() => void 0), this.limiter?.disconnect(), this.ac = null, this.masterIn = null, this.limiter = null, this.listeners.clear();
	}
};
function h(e, t) {
	let n = t.trim().replace(/^#/, "");
	return !n || n === "master" ? null : e.getRootNode().getElementById?.(n) ?? document.getElementById(n);
}
var g = class {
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
// src/shared/media/urls.ts
function ee(e, t) {
	let n = String(e ?? "").trim();
	return !n || /^(javascript|vbscript|file):/i.test(n) ? !1 : /^data:/i.test(n) ? RegExp(`^data:${t}/`, "i").test(n) : /^blob:/i.test(n) ? !0 : /^[a-z][a-z0-9+.-]*:/i.test(n) ? /^https:/i.test(n) : !n.startsWith("//");
}
// src/shared/audio/samples.ts
var _ = /* @__PURE__ */ new Map(), v = null;
function y() {
	let e = m.get().context;
	if (e) return e;
	if (v) return v;
	let t = globalThis.OfflineAudioContext;
	return v = t ? new t(1, 1, 44100) : null, v;
}
function b(e) {
	return ee(e, "audio");
}
function x(e) {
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
function te(e) {
	let t = _.get(e);
	return t || (t = (async () => {
		let t = y();
		if (!t) throw Error("WebAudio indisponible");
		let n = /^data:/i.test(e) ? x(e) : null;
		if (/^data:/i.test(e) && !n) throw Error("URL data: illisible");
		if (!n) {
			let t = await fetch(e);
			if (!t.ok) throw Error(`HTTP ${t.status}`);
			n = await t.arrayBuffer();
		}
		return await t.decodeAudioData(n);
	})(), _.set(e, t), t.catch(() => _.delete(e))), t;
}
var S = class e {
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
			b(e) ? te(e).then((e) => {
				this.buffers.set(t, e), this.errors.delete(t), this.emit();
			}, (e) => {
				this.errors.set(t, `${t} : chargement impossible (${e instanceof Error ? e.message : String(e)})`), this.emit();
			}) : (this.errors.set(t, `${t} : URL refusée (https, blob:, data:audio ou relative)`), this.emit());
		};
		ne(t) ? n(t) : c(t, (e) => {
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
function ne(e) {
	return /^[a-z][a-z0-9+.-]*:/i.test(e) || e.startsWith("/") || e.startsWith("./") || e.startsWith("../") || /\.(wav|mp3|ogg|oga|webm|m4a|aac|flac|opus)(\?|#|$)/i.test(e);
}
// src/shared/media/control.ts
function C(e) {
	return typeof e == "boolean" ? e : void 0;
}
function w(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/addons/tape/mapping.ts
var re = 200, ie = .028, T = (e) => Number.isFinite(e) ? e : 0;
function E(e, t) {
	return Math.abs(e) < t ? 0 : e;
}
function D(e, t, n, r) {
	return !(n > 0) || !Number.isFinite(t) || !Number.isFinite(e) ? e : r > 0 ? e + (t - e) * (1 - Math.exp(-n / r)) : t;
}
function O(e, t = 200) {
	return t > 0 ? T(e / t) : 0;
}
function k(e, t, n = ie, r = 48) {
	return !(t > 0) || !(n > 0) || !Number.isFinite(e) || Math.abs(e) <= r ? 0 : T(e / (t * n));
}
var A = class {
	constructor(e = 300) {
		this.tauMs = e, this.x = 0, this.y = 0, this.primed = !1;
	}
	feed(e, t) {
		if (!this.primed) return this.primed = !0, this.x = e, this.y = 0, 0;
		let n = this.tauMs / (this.tauMs + Math.max(0, t));
		return this.y = n * (this.y + e - this.x), this.x = e, this.y;
	}
	reset() {
		this.primed = !1, this.x = 0, this.y = 0;
	}
}, j = class {
	constructor(e = 400) {
		this.leakMs = e, this.value = 0;
	}
	feed(e, t) {
		let n = Math.max(0, t);
		return this.value = this.value * (this.leakMs > 0 ? Math.exp(-n / this.leakMs) : 0) + n / 1e3 * e, this.value;
	}
	reset() {
		this.value = 0;
	}
}, M = {
	mode: "rate",
	scale: 1,
	deadzone: 0,
	smoothMs: 40,
	highpassMs: 300,
	leakMs: 400
}, N = class {
	constructor(e = {}) {
		this.smooth = 0, this.last = 0, this.opts = {
			...M,
			...e
		}, this.hp = new A(this.opts.highpassMs), this.integ = new j(this.opts.leakMs);
	}
	feed(e, t) {
		let n = this.last ? Math.min(250, Math.max(0, t - this.last)) : 16;
		if (this.last = t, !Number.isFinite(e)) return this.smooth;
		let r = this.opts, i;
		if (r.mode === "omega") i = O(E(e, r.deadzone), r.scale > 0 && r.scale !== 1 ? r.scale : 200);
		else if (r.mode === "accel") {
			let t = E(this.hp.feed(e, n), r.deadzone);
			i = this.integ.feed(t, n) * r.scale;
		} else i = E(e, r.deadzone) * r.scale;
		return this.smooth = r.smoothMs > 0 ? D(this.smooth, i, n, r.smoothMs) : i, Math.abs(this.smooth) < .001 ? 0 : this.smooth;
	}
	reset() {
		this.hp.reset(), this.integ.reset(), this.smooth = 0, this.last = 0;
	}
}, P = .008;
function F(e, t) {
	let n = e.createBuffer(t.numberOfChannels, t.length, t.sampleRate);
	for (let e = 0; e < t.numberOfChannels; e++) {
		let r = t.getChannelData(e), i = n.getChannelData(e);
		for (let e = 0, t = r.length; e < t; e++) i[e] = r[t - 1 - e];
	}
	return n;
}
var I = class {
	constructor(e, t, n) {
		this.ctx = e, this.buffer = t, this.out = n, this.reversed = null, this.src = null, this.srcGain = null, this.dir = 1, this.rate = 0, this.anchorPos = 0, this.anchorTime = 0, this.loop = !1, this.loopStart = 0, this.loopEnd = 0;
	}
	get duration() {
		return this.buffer.duration;
	}
	get currentRate() {
		return this.rate;
	}
	get playing() {
		return this.src !== null;
	}
	position() {
		let e = this.anchorPos + this.rate * (this.ctx.currentTime - this.anchorTime);
		return this.wrap(e);
	}
	seek(e) {
		let t = this.rate;
		this.stopSource(!0), this.anchorPos = Math.min(this.buffer.duration, Math.max(0, e)), this.anchorTime = this.ctx.currentTime, Math.abs(t) >= .001 && this.startSource(t);
	}
	setRate(e) {
		let t = Number.isFinite(e) ? e : 0, n = this.ctx.currentTime;
		if (this.anchorPos = this.position(), this.anchorTime = n, Math.abs(t) < .001) {
			this.rate = 0, this.stopSource(!0);
			return;
		}
		let r = t > 0 ? 1 : -1;
		!this.loop && (r > 0 && this.anchorPos >= this.buffer.duration || r < 0 && this.anchorPos <= 0) ? (this.rate = 0, this.stopSource(!0)) : (this.rate = t, this.src && r === this.dir ? this.src.playbackRate.setTargetAtTime(Math.abs(t), n, .01) : (this.stopSource(!0), this.startSource(t)));
	}
	stop() {
		this.rate = 0, this.stopSource(!1);
	}
	wrap(e) {
		let t = this.buffer.duration;
		if (this.loop) {
			let n = Math.max(0, Math.min(this.loopStart, t)), r = this.loopEnd > n ? Math.min(this.loopEnd, t) : t, i = r - n;
			return i > 0 && (e >= r || e < n) ? n + ((e - n) % i + i) % i : Math.min(r, Math.max(n, e));
		}
		return Math.min(t, Math.max(0, e));
	}
	startSource(e) {
		let t = e > 0 ? 1 : -1, n = this.buffer.duration, r = this.wrap(this.anchorPos), i = this.ctx.createBufferSource(), a = this.ctx.createGain(), o = this.buffer, s = r, c = this.loop ? Math.max(0, Math.min(this.loopStart, n)) : 0, l = this.loop && this.loopEnd > c ? Math.min(this.loopEnd, n) : n;
		t < 0 && (this.reversed ??= F(this.ctx, this.buffer), o = this.reversed, s = n - r), i.buffer = o, i.loop = this.loop, this.loop && (i.loopStart = t > 0 ? c : n - l, i.loopEnd = t > 0 ? l : n - c), i.playbackRate.value = Math.abs(e), a.gain.setValueAtTime(0, this.ctx.currentTime), a.gain.linearRampToValueAtTime(1, this.ctx.currentTime + P), i.connect(a), a.connect(this.out), i.onended = () => {
			this.src === i && (this.anchorPos = this.wrap(this.anchorPos + this.rate * (this.ctx.currentTime - this.anchorTime)), this.anchorTime = this.ctx.currentTime, this.src = null, this.srcGain = null, this.rate = 0);
		}, i.start(0, Math.min(Math.max(0, s), o.duration)), this.src = i, this.srcGain = a, this.dir = t, this.rate = e;
	}
	stopSource(e) {
		let t = this.src, n = this.srcGain;
		if (this.src = null, this.srcGain = null, !t) return;
		let r = this.ctx.currentTime, i = r + (e ? P : 0);
		try {
			n && e && (n.gain.cancelScheduledValues(r), n.gain.setValueAtTime(n.gain.value, r), n.gain.linearRampToValueAtTime(0, i)), t.onended = null, t.stop(i), t.addEventListener?.("ended", () => {
				try {
					t.disconnect(), n?.disconnect();
				} catch {}
			});
		} catch {}
	}
};
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function L(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/tape/tape.ts
var R = "sonic-tape", z = [
	"rate",
	"omega",
	"accel"
];
function B(e) {
	let t = e && typeof e == "object" ? e : {}, n = {}, r = C(t.loop);
	r !== void 0 && (n.loop = r);
	let i = w(t.loopStart, 0, 86400);
	i !== void 0 && (n.loopStart = i);
	let a = w(t.loopEnd, 0, 86400);
	a !== void 0 && (n.loopEnd = a);
	let o = w(t.gain, 0, 4);
	o !== void 0 && (n.gain = o);
	let s = w(t.pitch, -16, 16);
	s !== void 0 && (n.pitch = s), typeof t.rateMode == "string" && z.includes(t.rateMode) && (n.rateMode = t.rateMode);
	let c = w(t.rateScale, -1e4, 1e4);
	c !== void 0 && (n.rateScale = c);
	let l = w(t.rateDeadzone, 0, 1e4);
	l !== void 0 && (n.rateDeadzone = l);
	let u = w(t.rateSmooth, 0, 1e4);
	return u !== void 0 && (n.rateSmooth = u), n;
}
var V = class extends e {
	constructor(...e) {
		super(...e), this.source = "", this.loop = !1, this.loopStart = 0, this.loopEnd = 0, this.gain = 1, this.pitch = 1, this.output = "master", this.rateFrom = "", this.rateMode = "rate", this.rateScale = 1, this.rateDeadzone = 0, this.rateSmooth = 40, this.control = "", this.outDataProvider = "", this.voice = null, this.outGain = null, this.route = null, this.mapper = new N(), this.buffer = null, this.target = null, this.scrubTimer = null, this.pubTimer = null, this.lastPub = "", this.unsubs = [], this.unsubEngine = null, this.unsubBank = null, this.baseRate = 0, this.fromControl = {}, this.state = {
			status: "idle",
			error: null,
			duration: 0,
			position: 0,
			rate: 0,
			playing: !1,
			reversed: !1
		};
	}
	settings() {
		let e = {
			loop: this.loop,
			loopStart: this.loopStart,
			loopEnd: this.loopEnd,
			gain: this.gain,
			pitch: this.pitch,
			rateMode: this.rateMode,
			rateScale: this.rateScale,
			rateDeadzone: this.rateDeadzone,
			rateSmooth: this.rateSmooth,
			...this.fromControl
		};
		return {
			loop: !!e.loop,
			loopStart: H(e.loopStart, 0, 0),
			loopEnd: H(e.loopEnd, 0, 0),
			gain: H(e.gain, 0, 1),
			pitch: Number.isFinite(e.pitch) ? e.pitch : 1,
			rateMode: z.includes(e.rateMode) ? e.rateMode : "rate",
			rateScale: Number.isFinite(e.rateScale) ? e.rateScale : 1,
			rateDeadzone: H(e.rateDeadzone, 0, 0),
			rateSmooth: H(e.rateSmooth, 0, 40)
		};
	}
	getAudioOutput() {
		return this.outGain;
	}
	getState() {
		let e = this.voice, t = e?.duration ?? this.state.duration;
		return {
			...this.state,
			position: e && t > 0 ? e.position() / t : 0,
			rate: e?.currentRate ?? 0,
			playing: !!e && Math.abs(e.currentRate) > 0,
			reversed: (e?.currentRate ?? 0) < 0,
			settings: this.settings()
		};
	}
	setRate(e) {
		this.baseRate = Number.isFinite(e) ? e : 0, this.target = null, this.stopScrub(), this.apply();
	}
	scrubTo(e) {
		e === null ? (this.target = null, this.stopScrub(), this.apply()) : (this.target = Math.min(1, Math.max(0, e)), this.startScrub());
	}
	connectedCallback() {
		super.connectedCallback(), this.unsubEngine = m.get().onChange(() => this.ensureOutput()), this.pubTimer = setInterval(() => this.publish(), 66), this.ensureOutput();
	}
	disconnectedCallback() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.unsubEngine?.(), this.unsubBank?.(), this.unsubEngine = this.unsubBank = null, this.stopScrub(), this.pubTimer && clearInterval(this.pubTimer), this.pubTimer = null, this.voice?.stop(), this.voice = null, this.route?.to(null), this.route = null, this.outGain = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.loadSource(), e.has("control") || e.has("rateFrom") ? this.listen() : (e.has("rateMode") || e.has("rateScale") || e.has("rateDeadzone") || e.has("rateSmooth")) && this.buildMapper(), this.applyLoop(), e.has("gain") && this.applyGain(), (e.has("pitch") || e.has("loop")) && this.apply(), e.has("output") && this.reconnect(), [
			"loop",
			"loopStart",
			"loopEnd",
			"gain",
			"pitch",
			"rateMode",
			"rateScale",
			"rateDeadzone",
			"rateSmooth"
		].some((t) => e.has(t)) && (this.lastPub = "", this.publish());
	}
	applyLoop() {
		if (!this.voice) return;
		let e = this.settings();
		this.voice.loop = e.loop, this.voice.loopStart = e.loopStart, this.voice.loopEnd = e.loopEnd;
	}
	applyGain() {
		this.outGain && (this.outGain.gain.value = this.settings().gain);
	}
	applySettings(e) {
		let t = this.settings();
		this.fromControl = e;
		let n = this.settings();
		JSON.stringify(t) !== JSON.stringify(n) && ((t.rateMode !== n.rateMode || t.rateScale !== n.rateScale || t.rateDeadzone !== n.rateDeadzone || t.rateSmooth !== n.rateSmooth) && this.buildMapper(), this.applyLoop(), t.gain !== n.gain && this.applyGain(), (t.pitch !== n.pitch || t.loop !== n.loop) && (this.target === null ? this.apply() : this.tickScrub()), this.lastPub = "", this.publish());
	}
	render() {
		return null;
	}
	loadSource() {
		this.unsubBank?.(), this.unsubBank = null, this.voice?.stop(), this.voice = null, this.buffer = null;
		let e = this.source.trim();
		if (!e) {
			this.patch({
				status: "idle",
				error: null,
				duration: 0
			});
			return;
		}
		let t = S.get();
		this.patch({
			status: "loading",
			error: null,
			duration: 0
		});
		let n = () => {
			let n = t.error(e);
			if (n) return this.patch({
				status: "error",
				error: n
			});
			let r = t.buffer(e);
			r && r !== this.buffer && (this.buffer = r, this.buildVoice());
		};
		this.unsubBank = t.onChange(n), t.request(e), n();
	}
	ensureOutput() {
		let e = m.get();
		e.context && e.master && (this.outGain || (this.outGain = e.context.createGain(), this.outGain.gain.value = this.settings().gain), this.reconnect(), this.buildVoice());
	}
	reconnect() {
		let e = m.get();
		if (!this.outGain || !e.master) return;
		this.route ??= new g(this.outGain);
		let t = (this.output || "master").trim();
		if (t === "none") this.route.to(null);
		else if (t === "master") this.route.to(e.master);
		else {
			let n = h(this, t), r = a(n) ? n.getAudioInput() : null;
			this.route.to(r ?? e.master);
		}
	}
	buildVoice() {
		let e = m.get().context;
		!this.voice && this.buffer && e && this.outGain && (this.voice = new I(e, this.buffer, this.outGain), this.applyLoop(), this.patch({
			status: "ready",
			error: null,
			duration: this.buffer.duration
		}), this.apply());
	}
	apply() {
		this.target === null && this.voice?.setRate(this.baseRate * this.settings().pitch);
	}
	buildMapper() {
		let e = this.settings();
		this.mapper = new N({
			mode: e.rateMode,
			scale: e.rateScale,
			deadzone: e.rateDeadzone,
			smoothMs: e.rateSmooth
		});
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [], Object.keys(this.fromControl).length && this.applySettings({}), this.buildMapper(), this.rateFrom && this.unsubs.push(c(this.rateFrom, (e) => {
			let t = typeof e == "number" ? e : Number(e?.value);
			Number.isFinite(t) && this.setRate(this.mapper.feed(t, typeof performance < "u" ? performance.now() : Date.now()));
		})), this.control && this.unsubs.push(c(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e;
			if (this.applySettings(B(t)), "position" in t) {
				let e = t.position === null ? null : w(t.position, 0, 1);
				e !== void 0 && this.scrubTo(e);
			} else this.target !== null && ("rate" in t || "play" in t) && (this.target = null, this.stopScrub());
			let n = w(t.rate, -64, 64);
			n !== void 0 && this.setRate(n);
			let r = C(t.play);
			r !== void 0 && n === void 0 && this.setRate(+!!r), C(t.hold) === !0 && this.setRate(0);
		}));
	}
	startScrub() {
		this.scrubTimer || (this.scrubTimer = setInterval(() => this.tickScrub(), 16), this.tickScrub());
	}
	stopScrub() {
		this.scrubTimer && clearInterval(this.scrubTimer), this.scrubTimer = null;
	}
	tickScrub() {
		let e = this.voice, t = this.buffer;
		if (!e || !t || this.target === null) return;
		let n = (this.target * e.duration - e.position()) * t.sampleRate;
		e.setRate(k(n, t.sampleRate) * this.settings().pitch);
	}
	patch(e) {
		this.state = {
			...this.state,
			...e
		}, this.lastPub = "", this.publish();
	}
	publish() {
		let e = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		if (!e) return;
		let t = this.getState(), n = `${t.status}|${t.error}|${t.duration}|${t.position.toFixed(3)}|${t.rate.toFixed(3)}`;
		n !== this.lastPub && (this.lastPub = n, i(e, t));
	}
};
L([n({ type: String })], V.prototype, "source", void 0), L([n({ type: Boolean })], V.prototype, "loop", void 0), L([n({
	type: Number,
	attribute: "loop-start"
})], V.prototype, "loopStart", void 0), L([n({
	type: Number,
	attribute: "loop-end"
})], V.prototype, "loopEnd", void 0), L([n({ type: Number })], V.prototype, "gain", void 0), L([n({ type: Number })], V.prototype, "pitch", void 0), L([n({ type: String })], V.prototype, "output", void 0), L([n({
	type: String,
	attribute: "rate-from"
})], V.prototype, "rateFrom", void 0), L([n({
	type: String,
	attribute: "rate-mode"
})], V.prototype, "rateMode", void 0), L([n({
	type: Number,
	attribute: "rate-scale"
})], V.prototype, "rateScale", void 0), L([n({
	type: Number,
	attribute: "rate-deadzone"
})], V.prototype, "rateDeadzone", void 0), L([n({
	type: Number,
	attribute: "rate-smooth"
})], V.prototype, "rateSmooth", void 0), L([n({ type: String })], V.prototype, "control", void 0), L([n({
	type: String,
	attribute: "out-data-provider"
})], V.prototype, "outDataProvider", void 0), V = L([t(R)], V);
var H = (e, t, n) => Number.isFinite(e) ? Math.max(t, e) : n, U = async () => {
	let [e, t] = await Promise.all([import("./SignalsmithStretch-DYM6e939.js"), import("./SignalsmithStretch-C9Qz3mnS.js").then((e) => e.default)]), n = e.default ?? e;
	if (typeof n != "function") throw Error("module Signalsmith Stretch inattendu");
	return t && !/^data:/i.test(t) && (n.moduleUrl = new URL(t, import.meta.url).href), n;
}, W = U, G = null;
function K() {
	return G ??= W().catch((e) => {
		throw G = null, Error(`moteur d'étirement indisponible : ${e instanceof Error ? e.message : String(e)}`);
	}), G;
}
function ae(e) {
	W = e ?? U, G = null;
}
// src/addons/tape/stretch.ts
var oe = "sonic-stretch";
function q(e) {
	return Array.isArray(e) && e.length === 1 ? e[0] : e;
}
function J(e) {
	let t = q(e);
	if (typeof t == "boolean") return t;
	if (t === "true" || t === "1" || t === 1) return !0;
	if (t === "false" || t === "0" || t === 0) return !1;
}
function Y(e, t, n) {
	return w(q(e), t, n);
}
function X(e) {
	let t = e && typeof e == "object" ? e : {}, n = {}, r = Y(t.rate, .05, 8);
	r !== void 0 && (n.rate = r);
	let i = Y(t.semitones, -36, 36);
	i !== void 0 && (n.semitones = i);
	let a = J(t.formant);
	a !== void 0 && (n.formant = a);
	let o = J(t.loop);
	o !== void 0 && (n.loop = o);
	let s = Y(t.loopStart, 0, 86400);
	s !== void 0 && (n.loopStart = s);
	let c = Y(t.loopEnd, 0, 86400);
	c !== void 0 && (n.loopEnd = c);
	let l = Y(t.gain, 0, 4);
	return l !== void 0 && (n.gain = l), n;
}
function Z(e, t) {
	let n = e.loopEnd > 0 ? Math.min(e.loopEnd, t || e.loopEnd) : t, r = Math.min(e.loopStart, n), i = e.loop && n - r > .01;
	return {
		rate: e.rate,
		semitones: e.semitones,
		formantCompensation: e.formant,
		loopStart: i ? r : 0,
		loopEnd: i ? n : 0
	};
}
var Q = class extends e {
	constructor(...e) {
		super(...e), this.source = "", this.input = "", this.rate = 1, this.semitones = 0, this.formant = !1, this.loop = !1, this.loopStart = 0, this.loopEnd = 0, this.gain = 1, this.output = "master", this.control = "", this.outDataProvider = "", this.node = null, this.building = !1, this.outGain = null, this.route = null, this.inputNode = null, this.inputTimer = null, this.buffer = null, this.loaded = null, this.time = 0, this.playing = !1, this.wantPlay = !1, this.fromControl = {}, this.lastControl = {}, this.unsubs = [], this.unsubEngine = null, this.unsubBank = null, this.pubTimer = null, this.lastPub = "", this.state = {
			status: "idle",
			error: null,
			duration: 0
		};
	}
	settings() {
		let e = {
			rate: this.rate,
			semitones: this.semitones,
			formant: this.formant,
			loop: this.loop,
			loopStart: this.loopStart,
			loopEnd: this.loopEnd,
			gain: this.gain,
			...this.fromControl
		};
		return {
			rate: $(e.rate, .05, 8, 1),
			semitones: $(e.semitones, -36, 36, 0),
			formant: !!e.formant,
			loop: !!e.loop,
			loopStart: $(e.loopStart, 0, 86400, 0),
			loopEnd: $(e.loopEnd, 0, 86400, 0),
			gain: $(e.gain, 0, 4, 1)
		};
	}
	getAudioOutput() {
		return this.outGain;
	}
	getState() {
		let e = this.state.duration;
		return {
			...this.state,
			mode: this.live() ? "live" : this.buffer ? "buffer" : null,
			time: this.time,
			position: e > 0 ? Math.min(1, this.time / e) : 0,
			playing: this.playing,
			settings: this.settings()
		};
	}
	play() {
		this.wantPlay = !0;
		let e = this.node;
		if (!e || this.live() || !this.loaded) return;
		let t = this.state.duration, n = this.time >= t - .01 && !this.settings().loop ? 0 : this.time;
		this.time = n, e.schedule({
			active: !0,
			input: n,
			...Z(this.settings(), t)
		}), this.playing = !0, this.publish();
	}
	pause() {
		this.wantPlay = !1, this.node && !this.live() && this.node.schedule({ active: !1 }), this.playing = !1, this.publish();
	}
	seek(e) {
		let t = this.state.duration;
		this.time = Math.min(t, Math.max(0, Number.isFinite(e) ? e : 0)), this.node && this.loaded && !this.live() && this.node.schedule({ input: this.time }), this.publish();
	}
	connectedCallback() {
		super.connectedCallback(), this.unsubEngine = m.get().onChange(() => this.ensureOutput()), this.pubTimer = setInterval(() => this.publish(), 66), this.ensureOutput();
	}
	disconnectedCallback() {
		for (let e of this.unsubs) e();
		if (this.unsubs = [], this.unsubEngine?.(), this.unsubBank?.(), this.unsubEngine = this.unsubBank = null, this.pubTimer && clearInterval(this.pubTimer), this.pubTimer = null, this.stopInputWatch(), this.detachInput(), this.node) {
			this.node.schedule({ active: !1 });
			try {
				this.node.disconnect();
			} catch {}
		}
		this.node = null, this.loaded = null, this.playing = !1, this.route?.to(null), this.route = null, this.outGain = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.loadSource(), e.has("input") && this.attachInput(), e.has("control") && this.listen(), e.has("output") && this.reconnect(), [
			"rate",
			"semitones",
			"formant",
			"loop",
			"loopStart",
			"loopEnd",
			"gain"
		].some((t) => e.has(t)) && this.applySettings();
	}
	render() {
		return null;
	}
	live() {
		return !!this.input.trim();
	}
	loadSource() {
		this.unsubBank?.(), this.unsubBank = null, this.buffer = null;
		let e = this.source.trim();
		if (!e || this.live()) {
			this.live() || this.patch({
				status: "idle",
				error: null,
				duration: 0
			});
			return;
		}
		let t = S.get();
		this.patch({
			status: "loading",
			error: null,
			duration: 0
		});
		let n = () => {
			let n = t.error(e);
			if (n) return this.patch({
				status: "error",
				error: n
			});
			let r = t.buffer(e);
			r && r !== this.buffer && (this.buffer = r, this.time = 0, this.patch({ duration: r.duration }), this.feed());
		};
		this.unsubBank = t.onChange(n), t.request(e), n();
	}
	ensureOutput() {
		let e = m.get();
		e.context && e.master && (this.outGain || (this.outGain = e.context.createGain(), this.outGain.gain.value = this.settings().gain), this.reconnect(), this.buildNode());
	}
	reconnect() {
		let e = m.get();
		if (!this.outGain || !e.master) return;
		this.route ??= new g(this.outGain);
		let t = (this.output || "master").trim();
		if (t === "none") this.route.to(null);
		else if (t === "master") this.route.to(e.master);
		else {
			let n = h(this, t), r = a(n) ? n.getAudioInput() : null;
			this.route.to(r ?? e.master);
		}
	}
	buildNode() {
		let e = m.get().context;
		!this.node && !this.building && e && this.outGain && (this.buffer || this.live()) && (this.building = !0, this.state.status !== "error" && this.patch({
			status: "loading",
			error: null
		}), K().then((t) => t(e)).then(async (e) => {
			this.building = !1, this.isConnected && this.outGain && (this.node = e, e.connect(this.outGain), await e.setUpdateInterval(.05, (e) => this.onTime(e)), this.live() ? this.attachInput() : this.feed());
		}).catch((e) => {
			this.building = !1, this.patch({
				status: "error",
				error: e instanceof Error ? e.message : String(e)
			});
		}));
	}
	feed() {
		let e = this.node, t = this.buffer;
		if (!t) return;
		if (!e) return this.buildNode();
		if (this.loaded === t) return;
		let n = [];
		for (let e = 0; e < Math.min(2, t.numberOfChannels); e++) n.push(new Float32Array(t.getChannelData(e)));
		n.length === 1 && n.push(new Float32Array(n[0])), (async () => {
			await e.schedule({
				active: !1,
				input: 0
			}), await e.dropBuffers(), await e.addBuffers(n), this.buffer === t && this.node === e && (this.loaded = t, this.playing = !1, this.patch({
				status: "ready",
				error: null,
				duration: t.duration
			}), this.wantPlay && this.play());
		})().catch((e) => this.patch({
			status: "error",
			error: e instanceof Error ? e.message : String(e)
		}));
	}
	onTime(e) {
		if (!Number.isFinite(e) || this.live()) return;
		let t = this.state.duration;
		this.time = Math.max(0, Math.min(t, e)), this.playing && !this.settings().loop && e >= t && (this.wantPlay = !1, this.playing = !1, this.time = t, this.node && this.node.schedule({ active: !1 }));
	}
	attachInput() {
		if (this.detachInput(), !this.live()) {
			this.stopInputWatch(), this.source && this.loadSource();
			return;
		}
		let e = this.node;
		if (!e) return this.buildNode();
		let t = h(this, this.input), n = t && typeof t.getAudioOutput == "function" ? t.getAudioOutput() : null;
		n ? (this.stopInputWatch(), n.connect(e), this.inputNode = n, e.schedule({
			active: !0,
			semitones: this.settings().semitones,
			formantCompensation: this.settings().formant
		}), this.playing = !0, this.patch({
			status: "ready",
			error: null,
			duration: 0
		})) : (this.inputTimer ||= setInterval(() => this.attachInput(), 500), this.patch({
			status: "loading",
			error: null,
			duration: 0
		}));
	}
	detachInput() {
		if (this.inputNode && this.node) try {
			this.inputNode.disconnect(this.node);
		} catch {}
		this.inputNode = null;
	}
	stopInputWatch() {
		this.inputTimer && clearInterval(this.inputTimer), this.inputTimer = null;
	}
	applySettings() {
		let e = this.settings();
		this.outGain && (this.outGain.gain.value = e.gain), this.node && (this.loaded || this.live()) && this.node.schedule(Z(e, this.state.duration)), this.lastPub = "", this.publish();
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.lastControl = {}, Object.keys(this.fromControl).length && (this.fromControl = {}, this.applySettings()), this.control && this.unsubs.push(c(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e, n = this.lastControl;
			this.lastControl = { ...t };
			let r = X(t);
			JSON.stringify(r) !== JSON.stringify(this.fromControl) && (this.fromControl = r, this.applySettings());
			let i = Y(t.time, 0, 86400), a = Y(t.position, 0, 1);
			i === Y(n.time, 0, 86400) ? a !== Y(n.position, 0, 1) && a !== void 0 && this.seek(a * this.state.duration) : i !== void 0 && this.seek(i);
			let o = J(t.play);
			o !== J(n.play) && (o === !0 ? this.play() : o === !1 && this.pause());
		}));
	}
	patch(e) {
		this.state = {
			...this.state,
			...e
		}, this.lastPub = "", this.publish();
	}
	publish() {
		let e = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		if (!e) return;
		let t = this.getState(), n = `${t.status}|${t.error}|${t.duration}|${t.time.toFixed(2)}|${t.playing}|${JSON.stringify(t.settings)}|${t.mode}`;
		n !== this.lastPub && (this.lastPub = n, i(e, t));
	}
};
L([n({ type: String })], Q.prototype, "source", void 0), L([n({ type: String })], Q.prototype, "input", void 0), L([n({ type: Number })], Q.prototype, "rate", void 0), L([n({ type: Number })], Q.prototype, "semitones", void 0), L([n({ type: Boolean })], Q.prototype, "formant", void 0), L([n({ type: Boolean })], Q.prototype, "loop", void 0), L([n({
	type: Number,
	attribute: "loop-start"
})], Q.prototype, "loopStart", void 0), L([n({
	type: Number,
	attribute: "loop-end"
})], Q.prototype, "loopEnd", void 0), L([n({ type: Number })], Q.prototype, "gain", void 0), L([n({ type: String })], Q.prototype, "output", void 0), L([n({ type: String })], Q.prototype, "control", void 0), L([n({
	type: String,
	attribute: "out-data-provider"
})], Q.prototype, "outDataProvider", void 0), Q = L([t(oe)], Q);
var $ = (e, t, n, r) => Number.isFinite(e) ? Math.min(n, Math.max(t, e)) : r;
export { A as HighPass, j as LeakyIntegrator, N as RateMapper, Q as SonicStretch, V as SonicTape, re as TURNTABLE_33_DEG_PER_SEC, I as TapeVoice, E as deadzone, D as ema, K as loadStretch, O as omegaToRate, X as readStretchSettings, F as reverseBuffer, k as scrubRate, ae as setStretchLoader, Z as stretchParams };
