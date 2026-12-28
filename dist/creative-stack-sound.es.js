import { LitElement as e, css as t, html as n } from "lit";
import { customElement as r, property as i } from "lit/decorators.js";
import { dp as a, set as o } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/audio/engine.ts
var s = "__creativeStackAudioEngine", c = [
	"pointerdown",
	"keydown",
	"touchend"
], l = "audio";
function u() {
	if (typeof window > "u") return null;
	let e = window;
	return e.AudioContext ?? e.webkitAudioContext ?? null;
}
function d(e) {
	let t = u();
	try {
		return new t(e);
	} catch {
		return new t({ latencyHint: e.latencyHint });
	}
}
var f = class e {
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
		let t = typeof window < "u" ? window : globalThis, n = t[s];
		return n || (n = new e(), t[s] = n), n;
	}
	static setContextFactory(t) {
		e.factory = t;
	}
	static reset() {
		let e = typeof window < "u" ? window : globalThis;
		e[s]?.dispose(), delete e[s];
	}
	constructor() {
		if (this.ac = null, this.masterIn = null, this.limiter = null, this.listeners = /* @__PURE__ */ new Set(), this.unlocked = !1, this.volume = .8, this.muted = !1, this.keep = !1, this.worklet = null, this.perfOffset = null, this.onGesture = () => {
			this.unlock();
		}, this.onVisibility = () => {
			let e = this.ac;
			e && typeof e.suspend == "function" && (document.hidden && !this.keep ? e.suspend().then(() => this.emit()) : this.unlocked && e.resume().then(() => this.emit()));
		}, typeof window < "u") {
			for (let e of c) window.addEventListener(e, this.onGesture, {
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
		return !!(e.factory || u());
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
			let t = e.factory ?? (() => d(e.wish));
			if (!e.factory && !u()) return Promise.resolve();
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
		if ((this.ac?.state === "running" || this.ac !== null && !("resume" in this.ac)) && !this.unlocked && (this.unlocked = !0, typeof window < "u")) for (let e of c) window.removeEventListener(e, this.onGesture, { capture: !0 });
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
			o(l, this.getState());
		} catch {}
	}
	dispose() {
		if (typeof window < "u") {
			for (let e of c) window.removeEventListener(e, this.onGesture, { capture: !0 });
			document.removeEventListener("visibilitychange", this.onVisibility);
		}
		let e = this.ac;
		e && typeof e.close == "function" && e.close().catch(() => void 0), this.limiter?.disconnect(), this.ac = null, this.masterIn = null, this.limiter = null, this.listeners.clear();
	}
}, p = {
	click: {
		wave: "sine",
		freq: 1200,
		dur: .008,
		attack: .001,
		decay: .01,
		sustain: .5,
		release: .03,
		vol: .3
	},
	hover: {
		wave: "sine",
		freq: 1800,
		dur: .005,
		attack: .001,
		decay: .005,
		sustain: .5,
		release: .02,
		vol: .1
	},
	select: {
		wave: "square",
		freq: 660,
		arp: [0, 7],
		arpRate: .04,
		dur: .08,
		release: .04,
		vol: .18,
		filter: {
			type: "lowpass",
			freq: 3e3
		}
	},
	back: {
		wave: "square",
		freq: 660,
		slide: -5,
		dur: .07,
		release: .04,
		vol: .18,
		filter: {
			type: "lowpass",
			freq: 2500
		}
	},
	toggle: {
		wave: "triangle",
		freq: 900,
		arp: [0, 5],
		arpRate: .03,
		dur: .06,
		release: .03,
		vol: .3
	},
	error: {
		wave: "sawtooth",
		freq: 160,
		dur: .07,
		release: .03,
		repeat: 2,
		repeatGap: .09,
		vol: .28,
		filter: {
			type: "lowpass",
			freq: 1200
		}
	},
	success: {
		wave: "square",
		freq: 523.25,
		arp: [
			0,
			4,
			7,
			12
		],
		arpRate: .06,
		dur: .24,
		release: .1,
		vol: .2,
		filter: {
			type: "lowpass",
			freq: 4e3
		}
	},
	notify: {
		wave: "sine",
		freq: 880,
		arp: [
			0,
			7,
			12
		],
		arpRate: .07,
		dur: .21,
		release: .2,
		vol: .25
	},
	type: {
		wave: "square",
		freq: 1400,
		dur: .004,
		attack: .001,
		release: .015,
		vol: .06,
		jitter: 2,
		filter: {
			type: "lowpass",
			freq: 3500
		}
	},
	coin: {
		wave: "square",
		freq: 987.77,
		arp: [0, 5],
		arpRate: .07,
		dur: .2,
		decay: .15,
		sustain: .3,
		release: .08,
		vol: .2
	},
	pickup: {
		wave: "triangle",
		freq: 880,
		slide: 12,
		dur: .08,
		release: .05,
		vol: .35,
		jitter: 1
	},
	jump: {
		wave: "square",
		freq: 300,
		slide: 12,
		slideTime: .12,
		dur: .12,
		release: .05,
		vol: .2,
		filter: {
			type: "lowpass",
			freq: 2500
		}
	},
	land: {
		wave: "noise",
		dur: .04,
		release: .04,
		vol: .3,
		filter: {
			type: "lowpass",
			freq: 600
		}
	},
	shoot: {
		wave: "square",
		freq: 900,
		slide: -18,
		dur: .1,
		release: .03,
		vol: .18,
		jitter: 1
	},
	laser: {
		wave: "sawtooth",
		freq: 1400,
		slide: -24,
		dur: .15,
		release: .03,
		vol: .16,
		filter: {
			type: "lowpass",
			freq: 5e3
		}
	},
	hit: {
		wave: "noise",
		dur: .06,
		release: .04,
		vol: .35,
		filter: {
			type: "lowpass",
			freq: 1800
		},
		layers: [{
			wave: "square",
			freq: 160,
			slide: -12,
			dur: .08,
			release: .03,
			vol: .25
		}]
	},
	hurt: {
		wave: "square",
		freq: 220,
		slide: -10,
		dur: .18,
		release: .05,
		vol: .22,
		vibrato: {
			rate: 30,
			depth: 30
		}
	},
	explosion: {
		wave: "noise",
		dur: .35,
		decay: .3,
		sustain: .3,
		release: .4,
		vol: .5,
		filter: {
			type: "lowpass",
			freq: 1400,
			to: 90
		}
	},
	powerup: {
		wave: "square",
		freq: 330,
		arp: [
			0,
			4,
			7,
			12,
			16,
			19,
			24
		],
		arpRate: .045,
		dur: .32,
		release: .08,
		vol: .18
	},
	levelup: {
		wave: "triangle",
		freq: 523.25,
		arp: [
			0,
			4,
			7,
			12,
			7,
			12,
			16,
			24
		],
		arpRate: .07,
		dur: .56,
		release: .25,
		vol: .32
	},
	gameover: {
		wave: "triangle",
		freq: 392,
		arp: [
			0,
			-2,
			-4,
			-7
		],
		arpRate: .22,
		dur: .88,
		release: .4,
		vol: .35,
		vibrato: {
			rate: 6,
			depth: 4
		}
	},
	whoosh: {
		wave: "noise",
		attack: .08,
		dur: .15,
		release: .12,
		vol: .3,
		filter: {
			type: "bandpass",
			freq: 400,
			q: 2,
			to: 2400
		}
	},
	bounce: {
		wave: "sine",
		freq: 220,
		slide: 7,
		slideTime: .06,
		dur: .08,
		release: .05,
		vol: .4
	},
	teleport: {
		wave: "sine",
		freq: 300,
		slide: 36,
		dur: .3,
		release: .1,
		vol: .25,
		vibrato: {
			rate: 25,
			depth: 40
		}
	},
	alarm: {
		wave: "square",
		freq: 880,
		arp: [0, -5],
		arpRate: .15,
		dur: .6,
		release: .05,
		vol: .15
	},
	step: {
		wave: "noise",
		dur: .02,
		release: .03,
		vol: .18,
		jitter: 3,
		filter: {
			type: "bandpass",
			freq: 900,
			q: 1.5
		}
	}
}, m = {
	kick: {
		wave: "sine",
		freq: 150,
		slide: -30,
		slideTime: .12,
		dur: .12,
		attack: .001,
		decay: .1,
		sustain: 0,
		release: .05,
		vol: .7
	},
	snare: {
		wave: "noise",
		dur: .1,
		attack: .001,
		decay: .08,
		sustain: .2,
		release: .06,
		vol: .4,
		filter: {
			type: "highpass",
			freq: 1e3
		},
		layers: [{
			wave: "triangle",
			freq: 190,
			slide: -5,
			dur: .05,
			attack: .001,
			release: .03,
			vol: .35
		}]
	},
	hat: {
		wave: "noise",
		dur: .02,
		attack: .001,
		release: .02,
		vol: .16,
		filter: {
			type: "highpass",
			freq: 7e3
		}
	},
	openhat: {
		wave: "noise",
		dur: .15,
		attack: .001,
		decay: .1,
		sustain: .4,
		release: .1,
		vol: .14,
		filter: {
			type: "highpass",
			freq: 6e3
		}
	},
	clap: {
		wave: "noise",
		dur: .02,
		attack: .001,
		release: .05,
		repeat: 3,
		repeatGap: .012,
		vol: .35,
		filter: {
			type: "bandpass",
			freq: 1500,
			q: 1
		}
	},
	tom: {
		wave: "sine",
		freq: 180,
		slide: -8,
		dur: .15,
		attack: .001,
		decay: .12,
		sustain: .2,
		release: .08,
		vol: .6
	},
	shaker: {
		wave: "noise",
		attack: .01,
		dur: .03,
		release: .03,
		vol: .1,
		filter: {
			type: "bandpass",
			freq: 5e3,
			q: 2
		}
	},
	lead: {
		wave: "square",
		attack: .005,
		decay: .1,
		sustain: .6,
		release: .08,
		vol: .18,
		filter: {
			type: "lowpass",
			freq: 3200
		}
	},
	chip: {
		wave: "square",
		attack: .002,
		decay: .05,
		sustain: .7,
		release: .03,
		vol: .15
	},
	bass: {
		wave: "sawtooth",
		attack: .005,
		decay: .1,
		sustain: .7,
		release: .05,
		vol: .25,
		filter: {
			type: "lowpass",
			freq: 700,
			q: 2
		}
	},
	sub: {
		wave: "triangle",
		attack: .005,
		decay: .05,
		sustain: .9,
		release: .05,
		vol: .45
	},
	pad: {
		wave: "sawtooth",
		attack: .3,
		decay: .3,
		sustain: .8,
		release: .6,
		vol: .08,
		filter: {
			type: "lowpass",
			freq: 1400
		},
		vibrato: {
			rate: 4,
			depth: 3
		}
	},
	pluck: {
		wave: "triangle",
		attack: .002,
		decay: .2,
		sustain: 0,
		release: .1,
		vol: .35
	},
	bell: {
		wave: "sine",
		attack: .002,
		decay: .6,
		sustain: 0,
		release: .4,
		vol: .25,
		layers: [{
			wave: "sine",
			transpose: 19,
			attack: .002,
			decay: .3,
			sustain: 0,
			release: .2,
			vol: .08
		}]
	},
	organ: {
		wave: "sine",
		attack: .01,
		sustain: 1,
		release: .06,
		vol: .2,
		layers: [{
			wave: "sine",
			transpose: 12,
			attack: .01,
			sustain: 1,
			release: .06,
			vol: .1
		}]
	},
	flute: {
		wave: "triangle",
		attack: .06,
		decay: .1,
		sustain: .8,
		release: .12,
		vol: .28,
		vibrato: {
			rate: 5,
			depth: 6
		}
	},
	strings: {
		wave: "sawtooth",
		attack: .15,
		decay: .2,
		sustain: .85,
		release: .3,
		vol: .1,
		filter: {
			type: "lowpass",
			freq: 2200
		},
		vibrato: {
			rate: 5,
			depth: 4
		}
	}
}, h = {
	...p,
	...m
}, g = {
	c: 0,
	d: 2,
	e: 4,
	f: 5,
	g: 7,
	a: 9,
	b: 11
};
function _(e) {
	let t = /^([A-Ga-g])(#|b)?(-?\d)$/.exec(e);
	if (!t) return null;
	let n = (Number(t[3]) + 1) * 12 + g[t[1].toLowerCase()];
	return t[2] === "#" && (n += 1), t[2] === "b" && --n, n >= 0 && n <= 127 ? n : null;
}
function v(e) {
	return 440 * 2 ** ((e - 69) / 12);
}
// src/addons/sound/bank.ts
var y = {
	sfx: 200,
	songs: 50,
	patternsPerSong: 64,
	instrumentsPerSong: 16,
	stepsPerPattern: 256,
	sequence: 512,
	layers: 4,
	arp: 64
}, b = [
	"sine",
	"square",
	"triangle",
	"sawtooth",
	"noise"
], x = [
	"lowpass",
	"highpass",
	"bandpass",
	"notch"
], S = /^[A-Za-z0-9_-]{1,40}$/;
function C(e, t, n, r, i, a) {
	if (n == null) return r;
	let o = Number(n);
	return Number.isFinite(o) ? Math.min(a, Math.max(i, o)) : (e.errors.push(`${t} : nombre attendu, reçu ${JSON.stringify(n)}`), r);
}
var w = {
	wave: "square",
	freq: 440,
	transpose: 0,
	slide: 0,
	dur: .15,
	attack: .005,
	decay: .05,
	sustain: .8,
	release: .05,
	vol: .3,
	arpRate: .05,
	repeat: 1,
	repeatGap: .05,
	jitter: 0,
	pan: 0
};
function ee(e, t, n) {
	if (!n.preset) return n;
	let r = h[n.preset];
	if (!r) return e.errors.push(`${t} : preset inconnu "${n.preset}"`), n;
	let { preset: i, ...a } = n;
	return {
		...r,
		...a,
		filter: a.filter ? {
			...r.filter ?? {},
			...a.filter
		} : r.filter
	};
}
function T(e, t, n, r = 0) {
	if (!n || typeof n != "object" || Array.isArray(n)) return e.errors.push(`${t} : objet attendu`), null;
	let i = ee(e, t, n), a = w.wave;
	i.wave !== void 0 && (b.includes(i.wave) ? a = i.wave : e.errors.push(`${t}.wave : "${i.wave}" inconnu (${b.join(", ")})`));
	let o = null;
	i.arp !== void 0 && (Array.isArray(i.arp) && i.arp.length ? o = i.arp.slice(0, y.arp).map((n, r) => n === null || n === "-" ? n : C(e, `${t}.arp[${r}]`, n, 0, -48, 48)) : e.errors.push(`${t}.arp : tableau de demi-tons attendu`));
	let s = null;
	i.vibrato && (s = {
		rate: C(e, `${t}.vibrato.rate`, i.vibrato.rate, 5, 0, 100),
		depth: C(e, `${t}.vibrato.depth`, i.vibrato.depth, 5, 0, 2e3)
	});
	let c = null;
	if (i.filter) {
		let n = i.filter.type ?? "lowpass";
		x.includes(n) || e.errors.push(`${t}.filter.type : "${n}" inconnu`), c = {
			type: x.includes(n) ? n : "lowpass",
			freq: C(e, `${t}.filter.freq`, i.filter.freq, 2e3, 20, 2e4),
			q: C(e, `${t}.filter.q`, i.filter.q, 1, 1e-4, 30),
			to: i.filter.to === void 0 ? null : C(e, `${t}.filter.to`, i.filter.to, 2e3, 20, 2e4)
		};
	}
	let l = [];
	return i.layers !== void 0 && (r >= 1 ? e.errors.push(`${t}.layers : couches imbriquées non supportées`) : Array.isArray(i.layers) ? (i.layers.length > y.layers && e.errors.push(`${t}.layers : ${y.layers} couches maximum`), i.layers.slice(0, y.layers).forEach((n, i) => {
		let a = T(e, `${t}.layers[${i}]`, n, r + 1);
		a && l.push(a);
	})) : e.errors.push(`${t}.layers : tableau attendu`)), {
		wave: a,
		freq: C(e, `${t}.freq`, i.freq, w.freq, 20, 2e4),
		transpose: C(e, `${t}.transpose`, i.transpose, 0, -48, 48),
		slide: C(e, `${t}.slide`, i.slide, 0, -96, 96),
		slideTime: i.slideTime === void 0 ? null : C(e, `${t}.slideTime`, i.slideTime, .1, .001, 10),
		dur: C(e, `${t}.dur`, i.dur, w.dur, 0, 10),
		attack: C(e, `${t}.attack`, i.attack, w.attack, 0, 10),
		decay: C(e, `${t}.decay`, i.decay, w.decay, 0, 10),
		sustain: C(e, `${t}.sustain`, i.sustain, w.sustain, 0, 1),
		release: C(e, `${t}.release`, i.release, w.release, 0, 10),
		vol: C(e, `${t}.vol`, i.vol, w.vol, 0, 1),
		arp: o,
		arpRate: C(e, `${t}.arpRate`, i.arpRate, w.arpRate, .01, 2),
		vibrato: s,
		filter: c,
		repeat: Math.round(C(e, `${t}.repeat`, i.repeat, 1, 1, 16)),
		repeatGap: C(e, `${t}.repeatGap`, i.repeatGap, w.repeatGap, 0, 2),
		jitter: C(e, `${t}.jitter`, i.jitter, 0, 0, 24),
		pan: C(e, `${t}.pan`, i.pan, 0, -1, 1),
		layers: l
	};
}
function E(e) {
	return e.split(/[\s|]+/).filter(Boolean);
}
function D(e, t, n, r, i) {
	let a = {}, o = 1;
	for (let [n, s] of Object.entries(r ?? {})) {
		if (!i[n]) {
			e.errors.push(`${t}.${n} : instrument non déclaré`);
			continue;
		}
		if (typeof s != "string") {
			e.errors.push(`${t}.${n} : piste texte attendue`);
			continue;
		}
		let r = E(s);
		r.length > y.stepsPerPattern && e.errors.push(`${t}.${n} : ${y.stepsPerPattern} pas maximum`), a[n] = r.slice(0, y.stepsPerPattern), o = Math.max(o, a[n].length);
	}
	let s = Array.from({ length: o }, () => []);
	for (let [n, r] of Object.entries(a)) {
		if (!r.length) continue;
		o % r.length !== 0 && e.errors.push(`${t}.${n} : ${r.length} pas ne divise pas la longueur du motif (${o}), piste complétée par des silences`);
		let i = o % r.length === 0 ? Array.from({ length: o }, (e, t) => r[t % r.length]) : [...r, ...Array(o - r.length).fill(".")];
		for (let r = 0; r < o; r++) {
			let a = i[r];
			if (a === "." || a === "-") continue;
			let c = 1;
			for (; r + c < o && i[r + c] === "-";) c++;
			if (a === "x" || a === "X") {
				s[r].push({
					instrument: n,
					midi: null,
					length: c,
					accent: a === "X"
				});
				continue;
			}
			let l = a.endsWith("!"), u = l ? a.slice(0, -1) : a, d = [];
			for (let i of u.split("+")) {
				let a = _(i);
				a === null ? e.errors.push(`${t}.${n} pas ${r + 1} : "${i}" n'est pas une note (ex. C4, F#3, Bb2, x, ., -)`) : d.push(a);
			}
			d.length && s[r].push({
				instrument: n,
				midi: d,
				length: c,
				accent: l
			});
		}
	}
	return {
		name: n,
		length: o,
		events: s
	};
}
function O(e, t, n) {
	if (!n || typeof n != "object") return e.errors.push(`${t} : objet attendu`), null;
	let r = n, i = {}, a = Object.entries(r.instruments ?? {});
	a.length || e.errors.push(`${t}.instruments : au moins un instrument requis`);
	for (let [n, r] of a.slice(0, y.instrumentsPerSong)) {
		let a = typeof r == "string" ? { preset: r } : r, o = a && typeof a == "object" && !("preset" in a) && !("wave" in a) && m[n] ? {
			preset: n,
			...a
		} : a, s = T(e, `${t}.instruments.${n}`, o);
		s && (i[n] = s);
	}
	a.length > y.instrumentsPerSong && e.errors.push(`${t}.instruments : ${y.instrumentsPerSong} maximum`);
	let o = {}, s = Object.entries(r.patterns ?? {});
	s.length || e.errors.push(`${t}.patterns : au moins un motif requis`);
	for (let [n, r] of s.slice(0, y.patternsPerSong)) o[n] = D(e, `${t}.patterns.${n}`, n, r, i);
	let c = Array.isArray(r.sequence) ? r.sequence.map(String) : Object.keys(o), l = c.filter((e) => !o[e]);
	return l.length && e.errors.push(`${t}.sequence : motifs inconnus ${[...new Set(l)].join(", ")}`), c = c.filter((e) => o[e]).slice(0, y.sequence), c.length ? {
		bpm: C(e, `${t}.bpm`, r.bpm, 120, 20, 400),
		steps: Math.round(C(e, `${t}.steps`, r.steps, 4, 1, 12)),
		beats: Math.round(C(e, `${t}.beats`, r.beats, 4, 1, 16)),
		vol: C(e, `${t}.vol`, r.vol, .8, 0, 1),
		loop: r.loop !== !1,
		loopFrom: Math.round(C(e, `${t}.loopFrom`, r.loopFrom, 0, 0, c.length - 1)),
		swing: C(e, `${t}.swing`, r.swing, 0, 0, .5),
		instruments: i,
		patterns: o,
		sequence: c
	} : null;
}
function k(e) {
	let t = { errors: [] }, n = {
		sfx: {},
		songs: {}
	};
	if (e == null) return {
		bank: n,
		errors: []
	};
	if (typeof e != "object" || Array.isArray(e)) return {
		bank: n,
		errors: ["banque : objet { sfx, songs } attendu"]
	};
	let r = e;
	for (let e of Object.keys(r)) e !== "sfx" && e !== "songs" && t.errors.push(`banque : clé "${e}" ignorée (attendu : sfx, songs)`);
	let i = Object.entries(r.sfx ?? {});
	i.length > y.sfx && t.errors.push(`sfx : ${y.sfx} maximum`);
	for (let [e, r] of i.slice(0, y.sfx)) {
		if (!S.test(e)) {
			t.errors.push(`sfx.${e} : nom invalide (lettres, chiffres, _ et -, 40 max)`);
			continue;
		}
		let i = typeof r == "string" ? { preset: r } : r, a = T(t, `sfx.${e}`, i);
		if (!a) continue;
		let o = i;
		o.bus !== void 0 && o.bus !== "sfx" && o.bus !== "ui" && t.errors.push(`sfx.${e}.bus : "sfx" ou "ui" attendu`);
		let s = {
			...a,
			bus: o.bus === "ui" ? "ui" : "sfx",
			cooldown: C(t, `sfx.${e}.cooldown`, o.cooldown, 30, 0, 1e4)
		};
		n.sfx[e] = s;
	}
	let a = Object.entries(r.songs ?? {});
	a.length > y.songs && t.errors.push(`songs : ${y.songs} maximum`);
	for (let [e, r] of a.slice(0, y.songs)) {
		if (!S.test(e)) {
			t.errors.push(`songs.${e} : nom invalide (lettres, chiffres, _ et -, 40 max)`);
			continue;
		}
		n.sfx[e] && t.errors.push(`songs.${e} : même nom qu'un sfx, le sfx est prioritaire pour "play"`);
		let i = O(t, `songs.${e}`, r);
		i && (n.songs[e] = i);
	}
	return {
		bank: n,
		errors: t.errors
	};
}
function A(e) {
	let t = 60 / e.bpm / e.steps;
	return e.sequence.reduce((n, r) => n + e.patterns[r].length * t, 0);
}
function j() {
	return Object.keys(h).filter((e) => !(e in m));
}
// src/addons/sound/sequencer.ts
var M = class {
	constructor(e, t) {
		this.index = 0, this.step = 0, this.tick = 0, this.loops = 0, this.nextTime = 0, this.running = !1, this.ended = !1, this.song = e, this.cb = t;
	}
	get stepDur() {
		return 60 / this.song.bpm / this.song.steps;
	}
	get isRunning() {
		return this.running;
	}
	start(e) {
		this.index = 0, this.step = 0, this.tick = 0, this.loops = 0, this.ended = !1, this.nextTime = e, this.running = !0;
	}
	resume(e) {
		this.ended || (this.nextTime = e, this.running = !0);
	}
	pause() {
		this.running = !1;
	}
	position() {
		let e = this.song.steps * this.song.beats;
		return {
			index: this.index,
			pattern: this.song.sequence[this.index] ?? "",
			step: this.step,
			bar: Math.floor(this.tick / e),
			beat: Math.floor(this.tick / this.song.steps) % this.song.beats,
			loops: this.loops
		};
	}
	schedule(e) {
		let t = 0;
		for (; this.running && this.nextTime < e && t++ < 1024;) this.playStep(this.nextTime), this.advance();
	}
	playStep(e) {
		let t = this.song, n = t.patterns[t.sequence[this.index]], r = e + (this.step % 2 == 1 ? t.swing * this.stepDur : 0);
		this.tick % t.steps === 0 && this.cb.beat?.(this.position(), r);
		for (let e of n.events[this.step] ?? []) {
			let t = e.midi === null && e.length === 1 ? -1 : e.length * this.stepDur * .92;
			this.cb.note(e, r, t);
		}
	}
	advance() {
		let e = this.song;
		this.nextTime += this.stepDur, this.tick++, this.step++, this.step < e.patterns[e.sequence[this.index]].length || (this.step = 0, this.index++, this.index < e.sequence.length || (e.loop ? (this.index = e.loopFrom, this.loops++) : (this.running = !1, this.ended = !0, this.index = e.sequence.length - 1, this.cb.end?.(this.nextTime))));
	}
}, N = /* @__PURE__ */ new WeakMap();
function te(e) {
	let t = N.get(e);
	if (!t) {
		t = e.createBuffer(1, e.sampleRate, e.sampleRate);
		let n = t.getChannelData(0), r = 2654435769;
		for (let e = 0; e < n.length; e++) r ^= r << 13, r ^= r >>> 17, r ^= r << 5, n[e] = (r >>> 0) / 4294967296 * 2 - 1;
		N.set(e, t);
	}
	return t;
}
function P(e, t, n) {
	if (n <= 0) return 0;
	if (e.attack > 0 && n < e.attack) return t * n / e.attack;
	let r = n - e.attack, i = t * e.sustain;
	return e.decay > 0 && r < e.decay ? t + (i - t) * r / e.decay : i;
}
function F(e) {
	return e.some((e) => e === null || e === "-");
}
function I(e, t) {
	return F(e) ? t < e.length ? e[t] : null : e[t % e.length];
}
function L(e, t, n, r) {
	let i = r.random ?? Math.random, a = r.hold ?? n.dur, o = r.time;
	for (let s = 0; s < n.repeat; s++) {
		let c = r.time + s * (a + n.repeatGap);
		o = Math.max(o, R(e, t, n, {
			...r,
			time: c,
			hold: a
		}, i));
	}
	for (let i of n.layers) o = Math.max(o, L(e, t, i, {
		...r,
		freq: r.freq ?? null,
		hold: r.hold ?? null
	}));
	return o;
}
function R(e, t, n, r, i) {
	let a = Math.max(r.time, e.currentTime), o = Math.max(r.hold, .001), s = Math.max(n.release, .005), c = a + o, l = c + s, u = Math.min(1.5, n.vol * (r.gain ?? 1)), d = n.jitter ? (i() * 2 - 1) * n.jitter : 0, f = n.transpose + (r.pitch ?? 0) + d, p = Math.min(2e4, (r.freq ?? n.freq) * 2 ** (f / 12)), m = [], h, g = null, _;
	if (n.wave === "noise") {
		let t = e.createBufferSource();
		t.buffer = te(e), t.loop = !0, t.playbackRate.setValueAtTime(2 ** (f / 12), a), _ = t.detune, h = t;
	} else {
		let t = e.createOscillator();
		if (t.type = n.wave, t.frequency.setValueAtTime(p, a), g = t.frequency, _ = t.detune, h = t, n.arp) {
			let e = Math.ceil((l - a) / n.arpRate);
			for (let r = 0; r < Math.min(e, 512); r++) {
				let e = I(n.arp, r);
				typeof e == "number" && t.frequency.setValueAtTime(p * 2 ** (e / 12), a + r * n.arpRate);
			}
		}
	}
	if (m.push(h), n.slide) {
		let e = a + (n.slideTime ?? o);
		_.setValueAtTime(0, a), _.linearRampToValueAtTime(n.slide * 100, e);
	}
	let v = null;
	if (n.vibrato && g && n.vibrato.depth > 0) {
		v = e.createOscillator(), v.frequency.setValueAtTime(n.vibrato.rate, a);
		let t = e.createGain();
		t.gain.setValueAtTime(n.vibrato.depth, a), v.connect(t).connect(g), m.push(v, t);
	}
	let y = h;
	if (n.filter) {
		let t = e.createBiquadFilter();
		t.type = n.filter.type, t.frequency.setValueAtTime(n.filter.freq, a), t.Q.setValueAtTime(n.filter.q, a), n.filter.to !== null && t.frequency.exponentialRampToValueAtTime(n.filter.to, l), y.connect(t), y = t, m.push(t);
	}
	let b = e.createGain(), x = b.gain;
	x.setValueAtTime(0, a);
	let S = a + Math.max(n.attack, .001);
	if (S < c) {
		x.linearRampToValueAtTime(u, S);
		let e = S + n.decay;
		n.decay > 0 && e < c ? (x.linearRampToValueAtTime(u * n.sustain, e), x.setValueAtTime(u * n.sustain, c)) : x.linearRampToValueAtTime(P(n, u, o), c);
	} else x.linearRampToValueAtTime(P(n, u, o), c);
	if (x.linearRampToValueAtTime(0, l), y.connect(b), m.push(b), y = b, n.arp && F(n.arp)) {
		let t = e.createGain(), r = t.gain, i = n.arpRate, o = Math.min(.006, i / 4), s = typeof n.arp[0] == "number";
		r.setValueAtTime(+!!s, a);
		let c = Math.min(Math.ceil((l - a) / i), 512);
		for (let e = 1; e < c; e++) {
			let t = I(n.arp, e), c = a + e * i;
			t !== "-" && (s ? (r.setValueAtTime(1, c - o), r.linearRampToValueAtTime(0, c)) : r.setValueAtTime(0, c), s = typeof t == "number", s && r.linearRampToValueAtTime(1, c + o));
		}
		y.connect(t), m.push(t), y = t;
	}
	if (n.pan && typeof e.createStereoPanner == "function") {
		let t = e.createStereoPanner();
		t.pan.setValueAtTime(n.pan, a), y.connect(t), y = t, m.push(t);
	}
	y.connect(t);
	let C = l + .02;
	return n.wave === "noise" ? h.start(a, i() * .9) : h.start(a), h.stop(C), r.onStarted?.(), v?.start(a), v?.stop(C), h.onended = () => {
		for (let e of m) try {
			e.disconnect();
		} catch {}
		r.onEnded?.();
	}, l;
}
// src/addons/sound/engine.ts
var z = .12, ne = 25, re = .6, B = [
	"master",
	"music",
	"sfx",
	"ui"
], V = (() => {
	let { bank: e } = k({ sfx: Object.fromEntries(j().map((e) => [e, {
		preset: e,
		bus: H(e) ? "ui" : "sfx"
	}])) });
	return e.sfx;
})();
function H(e) {
	return [
		"click",
		"hover",
		"select",
		"back",
		"toggle",
		"error",
		"success",
		"notify",
		"type"
	].includes(e);
}
function U() {
	return {
		id: null,
		playing: !1,
		ended: !1,
		bpm: 0,
		bar: 0,
		beat: 0,
		step: 0,
		pattern: null,
		loops: 0
	};
}
var W = class {
	constructor(e) {
		this.ac = null, this.bus = {}, this.bank = {
			sfx: {},
			songs: {}
		}, this.bankErrors = [], this.controlErrors = /* @__PURE__ */ new Set(), this.control = {
			music: null,
			fade: re,
			paused: !1,
			muted: !1,
			volume: {
				master: .8,
				music: .7,
				sfx: 1,
				ui: .8
			}
		}, this.counters = /* @__PURE__ */ new Map(), this.lastPlayed = /* @__PURE__ */ new Map(), this.current = null, this.fading = [], this.jingles = [], this.timer = null, this.voices = 0, this.unlocked = !1, this.destroyed = !1, this.publishQueued = !1, this.musicState = U(), this.lastSfx = null, this.lastUi = null, this.played = {}, this.id = e.id, this.maxVoices = e.maxVoices ?? 32, this.onState = e.onState, this.unsubscribeEngine = f.get().onChange(() => this.syncEngine()), this.syncEngine(), this.publish();
	}
	get supported() {
		return f.get().supported;
	}
	get context() {
		return this.ac;
	}
	setBank(e) {
		let { bank: t, errors: n } = k(e);
		if (this.bank = t, this.bankErrors = n, this.current && this.bank.songs[this.current.id] !== this.current.player.song) {
			let e = this.current.id;
			this.stopMusic(.05), this.startMusic(e);
		} else this.control.music && !this.current && this.startMusic(this.control.music);
		this.publish();
	}
	applyControl(e) {
		if (!e || typeof e != "object") return;
		let t = e;
		if (this.controlErrors.clear(), typeof t.fade == "number" && Number.isFinite(t.fade) && (this.control.fade = Math.min(10, Math.max(0, t.fade))), t.volume && typeof t.volume == "object") for (let e of B) {
			let n = Number(t.volume[e]);
			t.volume[e] !== void 0 && Number.isFinite(n) && (this.control.volume[e] = Math.min(1, Math.max(0, n)));
		}
		if (typeof t.muted == "boolean" && (this.control.muted = t.muted), this.applyVolumes(), typeof t.paused == "boolean" && t.paused !== this.control.paused && (this.control.paused = t.paused, t.paused ? this.pauseMusic() : this.resumeMusic()), "music" in t) {
			let e = t.music ? String(t.music) : null;
			e && !this.bank.songs[e] && this.controlErrors.add(`music : morceau inconnu "${e}"`), e !== this.control.music && (this.control.music = e, this.stopMusic(this.control.fade), e && this.bank.songs[e] && this.startMusic(e));
		}
		if (t.play && typeof t.play == "object") {
			let e = /* @__PURE__ */ new Set();
			for (let [n, r] of Object.entries(t.play)) {
				e.add(n);
				let t = typeof r == "number" ? r : Number(r?.n);
				if (!Number.isFinite(t)) {
					this.controlErrors.add(`play.${n} : compteur numérique attendu`);
					continue;
				}
				let i = this.counters.get(n);
				if (this.counters.set(n, t), i === void 0 || t <= i) continue;
				let a = typeof r == "object" && r ? r : {};
				this.play(n, {
					pitch: Number(a.pitch) || 0,
					vol: a.vol === void 0 ? 1 : Number(a.vol)
				});
			}
			for (let t of [...this.counters.keys()]) e.has(t) || this.counters.delete(t);
		}
		this.publish();
	}
	play(e, t = {}) {
		let n = this.bank.sfx[e] ?? (this.bank.songs[e] ? null : V[e]), r = n ? null : this.bank.songs[e];
		if (!n && !r) return this.controlErrors.add(`play : son inconnu "${e}"`), this.publish(), !1;
		if (!this.ac || !this.unlocked || this.control.muted) return !1;
		let i = performance.now();
		if (n) {
			if (i - (this.lastPlayed.get(e) ?? -Infinity) < n.cooldown || this.voices >= this.maxVoices) return !1;
			this.lastPlayed.set(e, i), L(this.ac, this.bus[n.bus], n, {
				time: this.ac.currentTime + .005,
				pitch: t.pitch ?? 0,
				gain: t.vol ?? 1,
				onStarted: () => this.voices++,
				onEnded: () => this.voiceEnded()
			});
		} else r && (this.jingles.push(this.makePlaying(e, {
			...r,
			loop: !1
		}, this.bus.sfx, t.vol ?? 1, t.pitch ?? 0)), this.ensureTimer());
		let a = {
			id: e,
			at: Math.round(i)
		};
		return n?.bus === "ui" ? this.lastUi = a : this.lastSfx = a, this.played[e] = (this.played[e] ?? 0) + 1, this.publish(), !0;
	}
	voiceEnded() {
		this.voices = Math.max(0, this.voices - 1), this.publish();
	}
	makePlaying(e, t, n, r = 1, i = 0, a = 0) {
		let o = this.ac, s = o.createGain(), c = t.vol * r;
		s.gain.setValueAtTime(a > 0 ? 0 : c, o.currentTime), a > 0 && s.gain.linearRampToValueAtTime(c, o.currentTime + a), s.connect(n);
		let l = n === this.bus.music, u = {
			id: e,
			gain: s,
			stopAt: null,
			player: null
		};
		return u.player = new M(t, {
			note: (e, n, r) => {
				let a = t.instruments[e.instrument];
				if (!a || this.voices >= this.maxVoices * 2) return;
				let c = e.midi ? e.midi.map((e) => v(e + i)) : [null];
				for (let t of c) L(o, s, a, {
					time: n,
					freq: t,
					hold: r < 0 ? null : r,
					gain: e.accent ? 1.2 : 1,
					pitch: e.midi ? 0 : i,
					onStarted: () => this.voices++,
					onEnded: () => this.voiceEnded()
				});
			},
			beat: l ? (e, t) => this.atAudioTime(t, () => this.onBeat(u, e)) : void 0,
			end: (e) => {
				u.stopAt = e + 2, l && this.atAudioTime(e, () => this.onMusicEnd(u));
			}
		}), u.player.start(o.currentTime + .06), u;
	}
	startMusic(e) {
		let t = this.bank.songs[e];
		if (!t) return;
		if (this.musicState = {
			id: e,
			playing: !1,
			ended: !1,
			bpm: t.bpm,
			bar: 0,
			beat: 0,
			step: 0,
			pattern: t.sequence[0],
			loops: 0
		}, !this.ac || !this.unlocked) {
			this.publish();
			return;
		}
		let n = this.fading.length > 0;
		this.current = this.makePlaying(e, t, this.bus.music, 1, 0, n ? this.control.fade : .02), this.musicState.playing = !this.control.paused, this.control.paused && this.current.player.pause(), this.ensureTimer(), this.publish();
	}
	stopMusic(e) {
		let t = this.current;
		if (this.current = null, !t) {
			this.control.music || (this.musicState = U());
			return;
		}
		let n = this.ac.currentTime;
		t.gain.gain.cancelScheduledValues(n), t.gain.gain.setValueAtTime(t.gain.gain.value, n), t.gain.gain.linearRampToValueAtTime(0, n + Math.max(e, .02)), t.stopAt = n + Math.max(e, .02), this.fading.push(t), this.musicState = U();
	}
	pauseMusic() {
		let e = this.ac;
		this.bus.music && e && (this.bus.music.gain.cancelScheduledValues(e.currentTime), this.bus.music.gain.setTargetAtTime(0, e.currentTime, .02)), this.current?.player.pause(), this.musicState = {
			...this.musicState,
			playing: !1
		};
	}
	resumeMusic() {
		let e = this.ac;
		!e || !this.current ? this.applyVolumes() : (this.current.player.resume(e.currentTime + .05), this.musicState = {
			...this.musicState,
			playing: !this.current.player.ended
		}, this.applyVolumes(), this.ensureTimer());
	}
	onBeat(e, t) {
		e !== this.current || this.control.paused || (this.musicState = {
			...this.musicState,
			playing: !0,
			bar: t.bar,
			beat: t.beat,
			step: t.step,
			pattern: t.pattern,
			loops: t.loops
		}, this.publish());
	}
	onMusicEnd(e) {
		e === this.current && (this.musicState = {
			...this.musicState,
			playing: !1,
			ended: !0
		}, this.publish());
	}
	ensureTimer() {
		this.timer || this.destroyed || (this.timer = setInterval(() => this.tick(), ne), this.tick());
	}
	tick() {
		let e = this.ac;
		if (!e) return;
		let t = e.currentTime + z, n = e.currentTime;
		this.current?.player.schedule(t);
		let r = (e) => {
			if (e.stopAt !== null && n >= e.stopAt) {
				e.player.pause();
				try {
					e.gain.disconnect();
				} catch {}
				return !1;
			}
			return (e.stopAt === null || n < e.stopAt) && e.player.schedule(Math.min(t, e.stopAt ?? t)), !0;
		};
		this.fading = this.fading.filter(r), this.jingles = this.jingles.filter(r), !this.current && !this.fading.length && !this.jingles.length && this.timer && (clearInterval(this.timer), this.timer = null);
	}
	atAudioTime(e, t) {
		let n = this.ac, r = n ? Math.max(0, (e - n.currentTime) * 1e3) : 0;
		setTimeout(() => {
			this.destroyed || t();
		}, r);
	}
	unlock() {
		return f.get().unlock();
	}
	syncEngine() {
		if (this.destroyed) return;
		let e = f.get();
		e.context && e.master && !this.ac && (this.ac = e.context, this.buildGraph(e.master)), e.ready && this.ac && !this.unlocked && (this.unlocked = !0, this.control.music && !this.current && this.startMusic(this.control.music), this.publish());
	}
	buildGraph(e) {
		let t = this.ac, n = t.createGain();
		n.connect(e), this.bus.master = n;
		for (let e of [
			"music",
			"sfx",
			"ui"
		]) {
			let r = t.createGain();
			r.connect(n), this.bus[e] = r;
		}
		this.applyVolumes(!0);
	}
	applyVolumes(e = !1) {
		let t = this.ac;
		if (!t) return;
		let n = this.control.volume, r = {
			master: this.control.muted ? 0 : n.master,
			music: this.control.paused ? 0 : n.music,
			sfx: n.sfx,
			ui: n.ui
		};
		for (let n of B) {
			let i = this.bus[n]?.gain;
			i && (e ? i.setValueAtTime(r[n], t.currentTime) : i.setTargetAtTime(r[n], t.currentTime, .03));
		}
	}
	getState() {
		let e = [.../* @__PURE__ */ new Set([...Object.keys(this.bank.sfx), ...j()])];
		return {
			supported: this.supported,
			unlocked: this.unlocked,
			muted: this.control.muted,
			paused: this.control.paused,
			volume: { ...this.control.volume },
			music: { ...this.musicState },
			lastSfx: this.lastSfx,
			lastUi: this.lastUi,
			played: { ...this.played },
			voices: this.voices,
			sounds: e,
			songs: Object.keys(this.bank.songs),
			errors: [...this.bankErrors, ...this.controlErrors]
		};
	}
	publish() {
		this.onState && !this.publishQueued && (this.publishQueued = !0, queueMicrotask(() => {
			this.publishQueued = !1, this.destroyed || this.onState?.(this.getState());
		}));
	}
	destroy() {
		this.destroyed = !0, this.timer && clearInterval(this.timer), this.timer = null, this.unsubscribeEngine();
		try {
			this.bus.master?.disconnect();
		} catch {}
		this.ac = null;
	}
};
Object.keys(p);
// src/addons/sound/registry.ts
var G = /* @__PURE__ */ new Map();
function K(e) {
	G.set(e.id, e);
}
function q(e) {
	G.get(e.id) === e && G.delete(e.id);
}
function J(e) {
	return e ? G.get(e) : G.values().next().value;
}
function Y(e, t = {}) {
	return J(t.engine)?.play(e, t) ?? !1;
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function X(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/sound/sound.ts
var ie = "sonic-sound";
function Z(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var Q = class extends e {
	constructor(...e) {
		super(...e), this.id = "", this.bank = null, this.bankProvider = "", this.control = "", this.outDataProvider = "", this.maxVoices = 32, this.engine = null, this.unsubs = [], this.providedBank = null;
	}
	static {
		this.styles = t`
    :host {
      display: contents;
    }
  `;
	}
	get soundEngine() {
		return this.engine;
	}
	outId() {
		return (this.outDataProvider || (this.id ? `${this.id}State` : "soundState")).trim();
	}
	connectedCallback() {
		super.connectedCallback(), this.boot();
	}
	disconnectedCallback() {
		this.teardown(), super.disconnectedCallback();
	}
	updated(e) {
		this.engine && (e.has("id") || e.has("outDataProvider") ? (this.teardown(), this.boot()) : (e.has("maxVoices") && (this.engine.maxVoices = this.maxVoices), e.has("bank") && this.pushBank(), (e.has("bankProvider") || e.has("control")) && this.subscribe()));
	}
	boot() {
		let e = this.outId();
		this.engine = new W({
			id: this.id || "default",
			maxVoices: this.maxVoices,
			onState: (t) => o(e, t)
		}), K(this.engine), this.pushBank(), this.subscribe();
	}
	teardown() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.engine && (q(this.engine), this.engine.destroy()), this.engine = null;
	}
	subscribe() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.providedBank = null, this.bankProvider && this.unsubs.push(this.listen(this.bankProvider, (e) => {
			this.providedBank = Z(e), this.pushBank();
		})), this.control && this.unsubs.push(this.listen(this.control, (e) => this.engine?.applyControl(Z(e))));
	}
	listen(e, t) {
		let n = a(e);
		return n.onAssign(t), () => n.offAssign(t);
	}
	pushBank() {
		if (!this.engine) return;
		let e = Z(this.bank) ?? {}, t = this.providedBank ?? {}, n = (e) => !e || Object.keys(e).length === 0;
		this.engine.setBank(n(e) && n(t) ? null : {
			sfx: {
				...e.sfx ?? {},
				...t.sfx ?? {}
			},
			songs: {
				...e.songs ?? {},
				...t.songs ?? {}
			}
		});
	}
	render() {
		return n``;
	}
};
X([i({ type: String })], Q.prototype, "id", void 0), X([i({ type: Object })], Q.prototype, "bank", void 0), X([i({
	type: String,
	attribute: "bank-provider"
})], Q.prototype, "bankProvider", void 0), X([i({ type: String })], Q.prototype, "control", void 0), X([i({
	type: String,
	attribute: "out-data-provider"
})], Q.prototype, "outDataProvider", void 0), X([i({
	type: Number,
	attribute: "max-voices"
})], Q.prototype, "maxVoices", void 0), Q = X([r(ie)], Q);
// src/addons/sound/sfx.ts
var ae = "sonic-sfx", $ = class extends e {
	constructor(...e) {
		super(...e), this.sound = "", this.on = "click", this.hover = "", this.engine = "", this.pitch = 0, this.vol = 1, this.bound = "", this.onTrigger = (e) => {
			this.sound && !this.isDisabled(e) && Y(this.sound, {
				pitch: this.pitch,
				vol: this.vol,
				engine: this.engine || void 0
			});
		}, this.lastOver = null, this.onOver = (e) => {
			if (!this.hover || e.pointerType === "touch") return;
			let t = this.directChild(e.target);
			if (!t || t === this.lastOver) return;
			this.lastOver = t;
			let n = (e) => {
				e.relatedTarget instanceof Node && t.contains(e.relatedTarget) || (t.removeEventListener("pointerout", n), this.lastOver === t && (this.lastOver = null));
			};
			t.addEventListener("pointerout", n), this.isDisabled(e) || Y(this.hover, {
				vol: this.vol,
				engine: this.engine || void 0
			});
		};
	}
	static {
		this.styles = t`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.bind(), this.addEventListener("pointerover", this.onOver);
	}
	disconnectedCallback() {
		this.unbind(), this.removeEventListener("pointerover", this.onOver), super.disconnectedCallback();
	}
	updated(e) {
		e.has("on") && this.bind();
	}
	bind() {
		this.unbind(), this.bound = (this.on || "click").trim(), this.addEventListener(this.bound, this.onTrigger);
	}
	unbind() {
		this.bound && this.removeEventListener(this.bound, this.onTrigger), this.bound = "";
	}
	directChild(e) {
		let t = e instanceof Element ? e : null;
		for (; t && t.parentElement !== this;) t = t.parentElement;
		return t;
	}
	isDisabled(e) {
		for (let t of e.composedPath()) {
			if (t === this) break;
			if (t instanceof Element && (t.hasAttribute("disabled") || t.getAttribute("aria-disabled") === "true")) return !0;
		}
		return !1;
	}
	render() {
		return n`<slot></slot>`;
	}
};
X([i({ type: String })], $.prototype, "sound", void 0), X([i({ type: String })], $.prototype, "on", void 0), X([i({ type: String })], $.prototype, "hover", void 0), X([i({ type: String })], $.prototype, "engine", void 0), X([i({ type: Number })], $.prototype, "pitch", void 0), X([i({ type: Number })], $.prototype, "vol", void 0), $ = X([r(ae)], $);
export { m as INSTRUMENT_PRESETS, y as LIMITS, p as SFX_PRESETS, M as SongPlayer, $ as SonicSfx, Q as SonicSound, W as SoundEngine, J as getSoundEngine, v as midiToFreq, _ as noteToMidi, Y as playSound, L as playSynth, A as songDuration, k as validateSoundBank };
