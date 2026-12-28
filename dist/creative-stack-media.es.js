import { c as e, i as t, o as n, r, s as i, t as a } from "./noise-BsKzUg1X.js";
import { LitElement as o, css as s, html as c, nothing as l, svg as u } from "lit";
import { customElement as d, property as f, query as p, state as m } from "lit/decorators.js";
import { PublisherManager as h, PublisherProxy as g, dp as _, get as v, set as y } from "@supersoniks/concorde/core/utils/PublisherProxy";
import b from "jsonata";
import { StrictGetMode as x, getStrictGetMode as S } from "@supersoniks/concorde/utils/strictGet";
import { HTML as ee, PublisherManager as te } from "@supersoniks/concorde/utils";
import { Subscriber as ne } from "@supersoniks/concorde/mixins";
import { SonicToast as re } from "@supersoniks/concorde/toast";
import ie from "@supersoniks/concorde/core/utils/HTML";
import { repeat as ae } from "lit/directives/repeat.js";
import { templateContent as oe } from "lit/directives/template-content.js";
import se from "@supersoniks/concorde/core/utils/Objects";
import ce from "@supersoniks/concorde/core/utils/url-pattern";
import "@supersoniks/concorde/if";
import "@supersoniks/concorde/value";
// src/shared/audio/engine.ts
var le = "__creativeStackAudioEngine", ue = [
	"pointerdown",
	"keydown",
	"touchend"
], de = "audio";
function fe() {
	if (typeof window > "u") return null;
	let e = window;
	return e.AudioContext ?? e.webkitAudioContext ?? null;
}
function pe(e) {
	let t = fe();
	try {
		return new t(e);
	} catch {
		return new t({ latencyHint: e.latencyHint });
	}
}
var me = class e {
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
		let t = typeof window < "u" ? window : globalThis, n = t[le];
		return n || (n = new e(), t[le] = n), n;
	}
	static setContextFactory(t) {
		e.factory = t;
	}
	static reset() {
		let e = typeof window < "u" ? window : globalThis;
		e[le]?.dispose(), delete e[le];
	}
	constructor() {
		if (this.ac = null, this.masterIn = null, this.limiter = null, this.listeners = /* @__PURE__ */ new Set(), this.unlocked = !1, this.volume = .8, this.muted = !1, this.keep = !1, this.worklet = null, this.perfOffset = null, this.onGesture = () => {
			this.unlock();
		}, this.onVisibility = () => {
			let e = this.ac;
			e && typeof e.suspend == "function" && (document.hidden && !this.keep ? e.suspend().then(() => this.emit()) : this.unlocked && e.resume().then(() => this.emit()));
		}, typeof window < "u") {
			for (let e of ue) window.addEventListener(e, this.onGesture, {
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
		return !!(e.factory || fe());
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
			let t = e.factory ?? (() => pe(e.wish));
			if (!e.factory && !fe()) return Promise.resolve();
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
		if ((this.ac?.state === "running" || this.ac !== null && !("resume" in this.ac)) && !this.unlocked && (this.unlocked = !0, typeof window < "u")) for (let e of ue) window.removeEventListener(e, this.onGesture, { capture: !0 });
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
			y(de, this.getState());
		} catch {}
	}
	dispose() {
		if (typeof window < "u") {
			for (let e of ue) window.removeEventListener(e, this.onGesture, { capture: !0 });
			document.removeEventListener("visibilitychange", this.onVisibility);
		}
		let e = this.ac;
		e && typeof e.close == "function" && e.close().catch(() => void 0), this.limiter?.disconnect(), this.ac = null, this.masterIn = null, this.limiter = null, this.listeners.clear();
	}
};
function he(e, t) {
	let n = t.trim().replace(/^#/, "");
	return !n || n === "master" ? null : e.getRootNode().getElementById?.(n) ?? document.getElementById(n);
}
var ge = class {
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
// src/shared/audio/dp.ts
function _e(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var ve = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function C(e, t) {
	let n = _(e), r = null, i = !1, a = (e) => {
		let n = _e(e);
		r = ve(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = _e(n.get()), a = ve(e);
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
// src/shared/media/capture.ts
function ye() {
	return typeof navigator < "u" && !!navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia == "function";
}
function be(e, t) {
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
async function xe(e, t) {
	if (!ye()) return {
		status: "unsupported",
		error: typeof window > "u" || window.isSecureContext !== !1 ? `${t} non disponible dans ce navigateur` : `${t} : page non sécurisée (https requis)`
	};
	try {
		return { stream: await navigator.mediaDevices.getUserMedia(e) };
	} catch (e) {
		return be(e, t);
	}
}
function Se(e) {
	for (let t of e?.getTracks() ?? []) try {
		t.stop();
	} catch {}
}
async function Ce(e) {
	if (!ye() || typeof navigator.mediaDevices.enumerateDevices != "function") return [];
	try {
		return (await navigator.mediaDevices.enumerateDevices()).filter((t) => t.kind === e).map((t, n) => ({
			id: t.deviceId,
			label: t.label || `${e === "videoinput" ? "Caméra" : "Micro"} ${n + 1}`
		}));
	} catch {
		return [];
	}
}
var we = [
	"pointerdown",
	"keydown",
	"touchend"
];
function Te(e) {
	if (typeof window > "u") return () => void 0;
	let t = !1, n = () => {
		t || (t = !0, r(), e());
	}, r = () => {
		for (let e of we) window.removeEventListener(e, n, { capture: !0 });
	};
	for (let e of we) window.addEventListener(e, n, {
		capture: !0,
		passive: !0
	});
	return () => {
		t = !0, r();
	};
}
// src/shared/media/control.ts
var Ee = class {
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
function De(e) {
	return typeof e == "boolean" ? e : void 0;
}
function w(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/shared/media/frames.ts
var Oe = class {
	constructor(e) {
		this.video = e, this.seq = 0, this.mirror = !1, this.maxWidth = 0, this.consumers = /* @__PURE__ */ new Set(), this.time = 0, this.captureTime = null, this.listeners = /* @__PURE__ */ new Set(), this.canvas = null, this.drawnSeq = -1, this.handle = 0, this.raf = 0, this.lastTime = -1, this.running = !1;
	}
	start() {
		this.running || (this.running = !0, this.schedule());
	}
	stop() {
		this.running = !1;
		let e = this.video;
		this.handle && e.cancelVideoFrameCallback && e.cancelVideoFrameCallback(this.handle), this.raf && cancelAnimationFrame(this.raf), this.handle = 0, this.raf = 0;
	}
	schedule() {
		if (!this.running) return;
		let e = this.video;
		typeof e.requestVideoFrameCallback == "function" ? this.handle = e.requestVideoFrameCallback((e, t) => {
			this.advance(typeof e == "number" ? e : performance.now(), t?.captureTime), this.schedule();
		}) : this.raf = requestAnimationFrame(() => {
			e.readyState >= 2 && (e.currentTime !== this.lastTime || e.srcObject) && (this.lastTime = e.currentTime, this.advance(performance.now(), void 0)), this.schedule();
		});
	}
	advance(e, t) {
		if (this.seq++, this.time = e, this.captureTime = typeof t == "number" && Number.isFinite(t) ? t : null, !this.listeners.size) return;
		let n = {
			seq: this.seq,
			time: this.time,
			captureTime: this.captureTime
		};
		for (let e of [...this.listeners]) try {
			e(n);
		} catch {}
	}
	get ready() {
		return this.video.readyState >= 2 && this.video.videoWidth > 0;
	}
	getFrameCanvas() {
		if (!this.ready) return null;
		if (this.canvas && this.drawnSeq === this.seq) return this.canvas;
		let e = this.video, t = this.maxWidth > 0 && e.videoWidth > this.maxWidth ? this.maxWidth / e.videoWidth : 1, n = Math.max(1, Math.round(e.videoWidth * t)), r = Math.max(1, Math.round(e.videoHeight * t)), i = this.canvas ??= document.createElement("canvas");
		(i.width !== n || i.height !== r) && (i.width = n, i.height = r);
		let a = i.getContext("2d");
		return a ? (a.save(), this.mirror && (a.translate(n, 0), a.scale(-1, 1)), a.drawImage(e, 0, 0, n, r), a.restore(), this.drawnSeq = this.seq, i) : null;
	}
	getFrameSource() {
		return this.ready ? this.video : null;
	}
	async snapshot(e = "jpeg", t = .9) {
		if (!this.ready) return null;
		let n = this.video, r = document.createElement("canvas"), i = this.maxWidth > 0 && n.videoWidth > this.maxWidth ? this.maxWidth / n.videoWidth : 1;
		r.width = Math.round(n.videoWidth * i), r.height = Math.round(n.videoHeight * i);
		let a = r.getContext("2d");
		if (!a) return null;
		this.mirror && (a.translate(r.width, 0), a.scale(-1, 1)), a.drawImage(n, 0, 0, r.width, r.height);
		let o = `image/${e}`, s = await new Promise((e) => r.toBlob(e, o, t));
		return s ? {
			blob: s,
			url: URL.createObjectURL(s),
			mime: o,
			width: r.width,
			height: r.height
		} : null;
	}
};
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function T(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/shared/device/base.ts
function ke(e) {
	if (!e || typeof document > "u") return "unknown";
	let t = document, n = t.permissionsPolicy ?? t.featurePolicy;
	if (!n || typeof n.allowsFeature != "function") return "unknown";
	try {
		let t = typeof n.features == "function" ? n.features() : null;
		return t && !t.includes(e) ? "unknown" : n.allowsFeature(e);
	} catch {
		return "unknown";
	}
}
function Ae(e, t) {
	switch (e?.name ?? "") {
		case "NotAllowedError":
		case "SecurityError":
		case "PermissionDeniedError": return {
			status: "denied",
			error: `${t} refusé : geste de l'utilisateur requis, permission refusée ou interdit par la page hôte`
		};
		case "NotSupportedError":
		case "TypeError": return {
			status: "unsupported",
			error: `${t} non disponible dans ce navigateur`
		};
		case "InvalidStateError": return {
			status: "error",
			error: `${t} impossible dans l'état actuel (page non visible ?)`
		};
		default: return {
			status: "error",
			error: e instanceof Error && e.message ? e.message : `${t} : erreur`
		};
	}
}
var je = class extends o {
	constructor(...e) {
		super(...e), this.control = "", this.outDataProvider = "", this.targets = "", this.rate = 30, this.defaultCommand = "toggle", this.triggers = /* @__PURE__ */ new Map(), this.unsubControl = null, this.lastJson = "", this.lastPublish = 0, this.flushTimer = null, this.onClick = (e) => {
			let t = this.targets.split(/\s+/).map((e) => e.replace(/^#/, "")).filter(Boolean);
			if (!t.length) return;
			let n = e.composedPath().find((e) => e instanceof Element && !!e.id && t.includes(e.id));
			n && this.run(this.defaultCommand, this.clickArg(n));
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
		super.connectedCallback(), document.addEventListener("click", this.onClick, !0);
	}
	disconnectedCallback() {
		document.removeEventListener("click", this.onClick, !0), this.unsubControl?.(), this.unsubControl = null, this.triggers.clear(), this.flushTimer && clearTimeout(this.flushTimer), this.flushTimer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("control") && (this.unsubControl?.(), this.triggers.clear(), this.unsubControl = this.control ? C(this.control, (e) => this.onControl(e)) : null);
	}
	getState() {
		return JSON.parse(JSON.stringify(this.state));
	}
	async run(e, t = {}) {
		let n = this.commands()[e];
		if (!n) return !1;
		try {
			let e = await n(t);
			return typeof e == "boolean" ? e : this.state.error === null;
		} catch (e) {
			return this.fail(e), !1;
		}
	}
	patch(e, t = !0) {
		this.state = {
			...this.state,
			...e
		}, this.publish(t);
	}
	fail(e, t = this.localName.replace(/^sonic-/, "")) {
		let { status: n, error: r } = Ae(e, t);
		this.patch({
			status: n,
			error: r,
			active: !1
		});
	}
	emit(e, t) {
		this.dispatchEvent(new CustomEvent(e, {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	onPublished() {}
	publish(e = !1) {
		let t = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		if (!t) return;
		let n = JSON.stringify(this.state);
		if (n === this.lastJson) return;
		let r = performance.now(), i = 1e3 / Math.max(1, Math.min(60, this.rate));
		!e && r - this.lastPublish < i ? this.flushTimer ||= setTimeout(() => {
			this.flushTimer = null, this.publish(!0);
		}, i - (r - this.lastPublish)) : (this.lastPublish = r, this.lastJson = n, y(t, this.getState()), this.onPublished());
	}
	onControl(e) {
		if (!e || typeof e != "object") return;
		let t = this.commands();
		for (let n of Object.keys(t)) {
			let t = e[n];
			if (t === void 0) continue;
			let r = this.triggers.get(n);
			r || (r = new Ee(), this.triggers.set(n, r)), r.feed(t) && this.run(n, t && typeof t == "object" ? t : {});
		}
	}
	clickArg(e) {
		return {};
	}
	render() {
		return c``;
	}
};
T([f({ type: String })], je.prototype, "control", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], je.prototype, "outDataProvider", void 0), T([f({
	type: String,
	attribute: "for"
})], je.prototype, "targets", void 0), T([f({ type: Number })], je.prototype, "rate", void 0);
// src/shared/mediaRef.ts
function Me(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getFrameCanvas == "function" && typeof t.frameSeq == "number";
}
function Ne(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.registerFrameConsumer == "function" && typeof t.unregisterFrameConsumer == "function";
}
function Pe(e) {
	return typeof e == "string" && e.trim() || null;
}
function Fe(e) {
	if (e == null || e === "") return null;
	if (typeof e == "string") return Pe(e);
	if (typeof e != "object") return null;
	let t = e;
	return Pe(t.url) ?? Pe(t.blobUrl);
}
function Ie(e) {
	for (let t of e) try {
		URL.revokeObjectURL(t);
	} catch {}
}
// src/addons/media/screen.ts
var Le = "sonic-screen", E = class extends o {
	constructor(...e) {
		super(...e), this.active = !1, this.audio = !1, this.surface = "", this.cursor = "always", this.allowSelf = !1, this.fps = 30, this.maxWidth = 1920, this.fit = "contain", this.hiddenPreview = !1, this.snapshotType = "jpeg", this.maxSnapshots = 8, this.snapshotProvider = "", this.control = "", this.outDataProvider = "", this.frames = null, this.stream = null, this.audioSrc = null, this.audioOut = null, this.opening = !1, this.token = 0, this.refs = [], this.snapshotTrigger = new Ee(), this.unsubs = [], this.state = {
			status: "idle",
			error: null,
			active: !1,
			surface: null,
			width: 0,
			height: 0,
			audio: !1,
			snapshot: null,
			snapshots: 0,
			supported: !1,
			allowed: "unknown"
		}, this.publishQueued = !1;
	}
	static {
		this.styles = s`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      background: #000;
      line-height: 0;
    }
    :host([hidden-preview]) {
      position: absolute;
      width: 1px;
      height: 1px;
      opacity: 0;
      pointer-events: none;
    }
    video {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: var(--sonic-screen-fit, contain);
    }
    video.off {
      visibility: hidden;
    }
    ::slotted(*) {
      line-height: normal;
    }
  `;
	}
	get frameSeq() {
		return this.frames?.seq ?? 0;
	}
	getFrameCanvas() {
		return this.stream ? this.frames?.getFrameCanvas() ?? null : null;
	}
	getFrameSource() {
		return this.stream ? this.frames?.getFrameSource() ?? null : null;
	}
	registerFrameConsumer(e = {}) {
		this.frames?.consumers.add(e);
	}
	unregisterFrameConsumer(e = {}) {
		this.frames?.consumers.delete(e);
	}
	getAudioOutput() {
		if (this.audioOut) return this.audioOut;
		let e = me.get().context, t = this.stream?.getAudioTracks()[0];
		return !e || !t || typeof e.createMediaStreamSource != "function" ? null : (this.audioSrc = e.createMediaStreamSource(new MediaStream([t])), this.audioOut = e.createGain(), this.audioSrc.connect(this.audioOut), this.audioOut);
	}
	getMediaStream() {
		return this.stream;
	}
	connectedCallback() {
		super.connectedCallback(), this.publish();
	}
	disconnectedCallback() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.close("idle"), this.frames?.stop(), Ie(this.refs.map((e) => e.url ?? "")), this.refs = [], super.disconnectedCallback();
	}
	firstUpdated() {
		this.frames = new Oe(this.videoEl), this.frames.maxWidth = this.maxWidth, this.frames.mirror = !1, this.frames.start();
	}
	updated(e) {
		e.has("active") && this.active && this.start(), e.has("active") && !this.active && e.get("active") === !0 && this.stop(), this.frames && (this.frames.maxWidth = this.maxWidth), e.has("control") && this.listenControl(), e.has("fit") && this.style.setProperty("--sonic-screen-fit", this.fit === "cover" ? "cover" : "contain");
	}
	start() {
		this.stream || this.opening || this.open();
	}
	stop() {
		this.close("idle");
	}
	async takeSnapshot() {
		if (!this.frames || !this.stream) return null;
		let e = await this.frames.snapshot(this.snapshotType, .9);
		if (!e) return null;
		this.refs.push(e);
		let t = Math.max(1, Math.round(this.maxSnapshots));
		for (; this.refs.length > t;) Ie([this.refs.shift().url ?? ""]);
		return this.patch({
			snapshot: {
				url: e.url,
				width: e.width ?? 0,
				height: e.height ?? 0,
				mime: e.mime ?? ""
			},
			snapshots: this.state.snapshots + 1
		}), this.snapshotProvider && y(this.snapshotProvider, { ...e }), e;
	}
	getState() {
		let e = typeof navigator < "u" && typeof navigator.mediaDevices?.getDisplayMedia == "function";
		return {
			...this.state,
			supported: e,
			allowed: ke("display-capture")
		};
	}
	listenControl() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.snapshotTrigger.reset(), this.control && this.unsubs.push(C(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e, n = De(t.active);
			n === !0 && this.start(), n === !1 && (this.stream || this.opening) && this.stop(), this.snapshotTrigger.feed(t.snapshot) && this.takeSnapshot();
		}));
	}
	async open() {
		let e = typeof navigator < "u" ? navigator.mediaDevices : void 0;
		if (!e || typeof e.getDisplayMedia != "function") {
			this.patch({
				status: "unsupported",
				error: "partage d'écran non disponible (ordinateur, Chrome / Edge / Firefox / Safari récents)"
			});
			return;
		}
		let t = ++this.token;
		this.opening = !0, this.patch({
			status: "requesting",
			error: null
		});
		let n = {
			frameRate: { ideal: this.fps },
			cursor: this.cursor
		};
		[
			"monitor",
			"window",
			"browser"
		].includes(this.surface) && (n.displaySurface = this.surface);
		let r = {
			video: n,
			audio: this.audio,
			selfBrowserSurface: this.allowSelf ? "include" : "exclude",
			surfaceSwitching: "include",
			systemAudio: this.audio ? "include" : "exclude"
		}, i;
		try {
			i = await e.getDisplayMedia(r);
		} catch (e) {
			if (t !== this.token) return;
			this.opening = !1;
			let n = e?.name ?? "", r = n === "NotAllowedError" || n === "SecurityError";
			this.patch({
				status: r ? "denied" : "error",
				active: !1,
				error: r ? "partage d'écran refusé ou annulé" : n === "InvalidStateError" ? "le partage doit partir d'un clic" : e instanceof Error ? e.message : String(e)
			});
			return;
		}
		if (t !== this.token) {
			Se(i);
			return;
		}
		this.opening = !1, this.stream = i;
		let a = i.getVideoTracks()[0];
		a?.addEventListener("ended", () => {
			this.stream === i && this.close("idle", "partage arrêté");
		}), this.videoEl.srcObject = i;
		try {
			await this.videoEl.play();
		} catch {}
		let o = a?.getSettings() ?? {};
		this.patch({
			status: "ready",
			error: null,
			active: !0,
			surface: o.displaySurface ?? null,
			width: this.videoEl.videoWidth || o.width || 0,
			height: this.videoEl.videoHeight || o.height || 0,
			audio: i.getAudioTracks().length > 0
		}), this.requestUpdate();
	}
	close(e, t = null) {
		this.token++, this.opening = !1;
		try {
			this.audioSrc?.disconnect(), this.audioOut?.disconnect();
		} catch {}
		this.audioSrc = null, this.audioOut = null, Se(this.stream), this.stream = null, this.videoEl && (this.videoEl.srcObject = null), this.patch({
			status: e,
			error: t,
			active: !1,
			audio: !1
		}), this.requestUpdate();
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
		return c`<video class=${this.stream ? "" : "off"} playsinline muted autoplay part="video"></video><slot></slot>`;
	}
};
T([f({ type: Boolean })], E.prototype, "active", void 0), T([f({ type: Boolean })], E.prototype, "audio", void 0), T([f({ type: String })], E.prototype, "surface", void 0), T([f({ type: String })], E.prototype, "cursor", void 0), T([f({
	type: Boolean,
	attribute: "allow-self"
})], E.prototype, "allowSelf", void 0), T([f({ type: Number })], E.prototype, "fps", void 0), T([f({
	type: Number,
	attribute: "max-width"
})], E.prototype, "maxWidth", void 0), T([f({ type: String })], E.prototype, "fit", void 0), T([f({
	type: Boolean,
	attribute: "hidden-preview"
})], E.prototype, "hiddenPreview", void 0), T([f({
	type: String,
	attribute: "snapshot-type"
})], E.prototype, "snapshotType", void 0), T([f({
	type: Number,
	attribute: "max-snapshots"
})], E.prototype, "maxSnapshots", void 0), T([f({
	type: String,
	attribute: "snapshot-provider"
})], E.prototype, "snapshotProvider", void 0), T([f({ type: String })], E.prototype, "control", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], E.prototype, "outDataProvider", void 0), T([p("video")], E.prototype, "videoEl", void 0), E = T([d(Le)], E);
// src/shared/media/track-controls.ts
var Re = {
	focusMode: {
		kind: "enum",
		label: "Mode de mise au point"
	},
	exposureMode: {
		kind: "enum",
		label: "Mode d'exposition"
	},
	whiteBalanceMode: {
		kind: "enum",
		label: "Mode de balance des blancs"
	},
	zoom: {
		kind: "range",
		label: "Zoom",
		unit: "×"
	},
	pan: {
		kind: "range",
		label: "Panoramique",
		ptz: !0
	},
	tilt: {
		kind: "range",
		label: "Inclinaison",
		ptz: !0
	},
	focusDistance: {
		kind: "range",
		label: "Distance de mise au point",
		unit: "m"
	},
	exposureCompensation: {
		kind: "range",
		label: "Compensation d'exposition",
		unit: "EV"
	},
	exposureTime: {
		kind: "range",
		label: "Temps d'exposition"
	},
	iso: {
		kind: "range",
		label: "ISO"
	},
	colorTemperature: {
		kind: "range",
		label: "Température de couleur",
		unit: "K"
	},
	brightness: {
		kind: "range",
		label: "Luminosité"
	},
	contrast: {
		kind: "range",
		label: "Contraste"
	},
	saturation: {
		kind: "range",
		label: "Saturation"
	},
	sharpness: {
		kind: "range",
		label: "Netteté"
	},
	torch: {
		kind: "boolean",
		label: "Torche"
	}
}, ze = Object.keys(Re);
function Be(e = null) {
	return {
		status: "unavailable",
		deviceId: e,
		ptz: !1,
		controls: {},
		list: [],
		unsupported: []
	};
}
function Ve() {
	return {
		desired: {},
		applied: {},
		pending: [],
		errors: {}
	};
}
function He(e) {
	return !!e && typeof e == "object" && !Array.isArray(e) && (typeof e.min == "number" || typeof e.max == "number");
}
function Ue(e, t) {
	let n = e[t];
	return typeof n == "number" || typeof n == "string" || typeof n == "boolean" ? n : void 0;
}
function We(e, t, n = {}) {
	let r = {}, i = [], a = !!n.ptz;
	for (let n of ze) {
		let o = Re[n], s = e[n], c = null;
		if (!o.ptz || a) {
			if (o.kind === "range" && He(s)) {
				let e = typeof s.min == "number" ? s.min : void 0, t = typeof s.max == "number" ? s.max : void 0;
				(e === void 0 || t === void 0 || t > e) && (c = {
					key: n,
					kind: "range",
					label: o.label,
					min: e,
					max: t
				}, typeof s.step == "number" && s.step > 0 && (c.step = s.step));
			} else if (o.kind === "enum" && Array.isArray(s)) {
				let e = s.filter((e) => typeof e == "string");
				e.length > 1 && (c = {
					key: n,
					kind: "enum",
					label: o.label,
					values: e
				});
			} else o.kind === "boolean" && (s === !0 || Array.isArray(s) && s.includes(!0)) && (c = {
				key: n,
				kind: "boolean",
				label: o.label
			});
		}
		if (!c) {
			i.push(n);
			continue;
		}
		o.unit && (c.unit = o.unit);
		let l = Ue(t, n);
		l !== void 0 && (c.value = l), r[n] = c;
	}
	return {
		status: "ready",
		deviceId: n.deviceId ?? (typeof t.deviceId == "string" ? t.deviceId : null),
		ptz: a,
		controls: r,
		list: ze.map((e) => r[e]).filter((e) => !!e),
		unsupported: i
	};
}
function Ge(e, t) {
	let n = e;
	if (t.min !== void 0 && (n = Math.max(t.min, n)), t.max !== void 0 && (n = Math.min(t.max, n)), t.step && t.min !== void 0) {
		let e = Math.round((n - t.min) / t.step);
		n = t.min + e * t.step, n = Number(n.toFixed(6)), t.max !== void 0 && (n = Math.min(t.max, n));
	}
	return n;
}
function Ke(e, t) {
	let n = {
		apply: [],
		release: [],
		errors: {}
	};
	if (!e || typeof e != "object" || Array.isArray(e)) return n;
	let r = e;
	for (let e of ze) {
		if (!(e in r)) continue;
		let i = r[e];
		if (i === null) {
			n.release.push(e);
			continue;
		}
		let a = t.controls[e];
		if (!a) n.errors[e] = t.status === "ready" ? "non pris en charge par cette caméra" : "caméra non démarrée";
		else if (a.kind === "range") {
			let t = typeof i == "number" ? i : typeof i == "string" && i.trim() !== "" ? Number(i) : NaN;
			if (!Number.isFinite(t)) {
				n.errors[e] = "nombre attendu";
				continue;
			}
			n.apply.push([e, Ge(t, a)]);
		} else if (a.kind === "enum") {
			if (typeof i != "string" || !a.values?.includes(i)) {
				n.errors[e] = `valeur attendue parmi : ${(a.values ?? []).join(", ")}`;
				continue;
			}
			n.apply.push([e, i]);
		} else {
			if (typeof i != "boolean") {
				n.errors[e] = "vrai ou faux attendu";
				continue;
			}
			n.apply.push([e, i]);
		}
	}
	return n;
}
function qe(e, t, n) {
	if (t === void 0) return !1;
	if (typeof e == "number" && typeof t == "number") {
		let r = n && n.min !== void 0 && n.max !== void 0 ? n.max - n.min : 0, i = Math.max(n?.step ?? 0, r * .01, 1e-6);
		return Math.abs(e - t) <= i;
	}
	return e === t;
}
var Je = class {
	constructor(e, t = () => ({})) {
		this.track = null, this.caps = Be(), this.state = Ve(), this.running = !1, this.dirty = !1, this.generation = 0, this.ptz = !1, this.notify = e, this.base = t;
	}
	getCapabilities() {
		return this.caps;
	}
	getState() {
		return this.state;
	}
	attach(e, t) {
		this.generation++, this.track = e, this.ptz = t.ptz, this.refreshCapabilities();
		let n = Ke(this.state.desired, this.caps), r = { ...this.state.desired };
		for (let e of Object.keys(n.errors)) this.caps.controls[e] && delete r[e];
		for (let [e, t] of n.apply) r[e] = t;
		this.state = {
			desired: r,
			applied: this.readApplied(),
			pending: [],
			errors: n.errors
		}, n.apply.length ? this.schedule() : this.emit();
	}
	detach() {
		this.generation++, this.track = null, this.caps = Be(), this.state = {
			...this.state,
			applied: {},
			pending: [],
			errors: {}
		}, this.emit();
	}
	request(e) {
		if (!e || typeof e != "object" || Array.isArray(e)) return;
		let t = e, n = { ...this.state.desired }, r = { ...this.state.errors }, i = !1;
		if (this.caps.status !== "ready") for (let e of ze) {
			if (!(e in t)) continue;
			let i = t[e];
			i === null ? (delete n[e], delete r[e]) : (typeof i == "number" || typeof i == "string" || typeof i == "boolean") && (n[e] = i, delete r[e]);
		}
		else {
			let e = Ke(t, this.caps);
			for (let t of e.release) delete n[t], delete r[t];
			for (let [t, i] of e.apply) n[t] = i, delete r[t];
			Object.assign(r, e.errors), i = e.apply.length > 0;
		}
		this.state = {
			...this.state,
			desired: n,
			errors: r
		}, this.track && i ? this.schedule() : this.emit();
	}
	refreshCapabilities() {
		let e = this.track;
		if (!e) return;
		let t = typeof e.getCapabilities == "function" ? e.getCapabilities() : {}, n = typeof e.getSettings == "function" ? e.getSettings() : {};
		this.caps = We(t, n, { ptz: this.ptz });
	}
	readApplied() {
		let e = this.track;
		if (!e || typeof e.getSettings != "function") return {};
		let t = e.getSettings(), n = {};
		for (let e of Object.keys(this.caps.controls)) {
			let r = Ue(t, e);
			r !== void 0 && (n[e] = r);
		}
		return n;
	}
	emit() {
		this.notify(this.caps, this.state);
	}
	schedule() {
		this.dirty = !0, this.running || this.run();
	}
	async run() {
		this.running = !0;
		try {
			for (; this.dirty;) {
				this.dirty = !1;
				let e = this.generation, t = this.track;
				if (!t) break;
				let n = ze.filter((e) => {
					let t = this.state.desired[e], n = this.caps.controls[e];
					return t !== void 0 && n && !qe(t, this.state.applied[e], n);
				});
				this.state = {
					...this.state,
					pending: n
				}, this.emit();
				for (let r of n) {
					if (e !== this.generation) break;
					try {
						let n = this.state.desired[r];
						if (await t.applyConstraints({
							...this.base(),
							advanced: [{ [r]: n }]
						}), e !== this.generation) break;
						let i = { ...this.state.errors };
						delete i[r], this.state = {
							...this.state,
							errors: i
						};
					} catch (t) {
						if (e !== this.generation) break;
						let n = t?.name, i = n === "OverconstrainedError" || n === "ConstraintNotSatisfiedError" ? "valeur refusée par la caméra" : n === "NotAllowedError" ? "permission refusée" : t instanceof Error && t.message ? t.message : "réglage impossible";
						this.state = {
							...this.state,
							errors: {
								...this.state.errors,
								[r]: i
							}
						};
					}
					this.state = {
						...this.state,
						applied: this.readApplied(),
						pending: this.state.pending.filter((e) => e !== r)
					}, this.emit();
				}
				e === this.generation && (this.refreshCapabilities(), this.state = {
					...this.state,
					applied: this.readApplied(),
					pending: []
				}, this.emit());
			}
		} finally {
			this.running = !1;
		}
	}
}, Ye = "sonic-camera", D = class extends o {
	constructor(...e) {
		super(...e), this.active = !1, this.autostart = !1, this.facing = "user", this.width = 1280, this.height = 720, this.fps = 30, this.deviceId = "", this.mirror = "auto", this.fit = "cover", this.hiddenPreview = !1, this.keepRunning = !1, this.maxWidth = 1280, this.snapshotType = "jpeg", this.maxSnapshots = 8, this.snapshotProvider = "", this.control = "", this.outDataProvider = "", this.ptz = !1, this.adjust = "", this.capabilitiesProvider = "", this.settingsProvider = "", this.frames = null, this.frameListeners = /* @__PURE__ */ new Set(), this.stream = null, this.wantActive = !1, this.opening = !1, this.pausedByVisibility = !1, this.token = 0, this.refs = [], this.snapshotTrigger = new Ee(), this.unsubs = [], this.adjustUnsub = null, this.adjuster = new Je(() => this.publishAdjust(), () => ({
			width: { ideal: this.width },
			height: { ideal: this.height },
			frameRate: { ideal: this.fps }
		})), this.cancelGesture = null, this.state = {
			status: "idle",
			error: null,
			active: !1,
			facing: "user",
			width: 0,
			height: 0,
			deviceId: null,
			devices: [],
			snapshot: null,
			snapshots: 0,
			supported: !1,
			allowed: "unknown"
		}, this.onVisibility = () => {
			this.keepRunning || (document.hidden && this.stream ? (this.pausedByVisibility = !0, this.close("paused")) : !document.hidden && this.pausedByVisibility && (this.pausedByVisibility = !1, this.wantActive && this.open()));
		}, this.publishQueued = !1, this.adjustQueued = !1;
	}
	static {
		this.styles = s`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      background: #000;
      line-height: 0;
    }
    :host([hidden-preview]) {
      position: absolute;
      width: 1px;
      height: 1px;
      opacity: 0;
      pointer-events: none;
    }
    video {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: var(--sonic-camera-fit, cover);
    }
    video.mirror {
      transform: scaleX(-1);
    }
    video.off {
      visibility: hidden;
    }
    ::slotted(*) {
      line-height: normal;
    }
  `;
	}
	get frameSeq() {
		return this.frames?.seq ?? 0;
	}
	getFrameCanvas() {
		return this.stream ? this.frames?.getFrameCanvas() ?? null : null;
	}
	getFrameSource() {
		return this.stream ? this.frames?.getFrameSource() ?? null : null;
	}
	addFrameListener(e) {
		return this.frameListeners.add(e), this.frames?.listeners.add(e), () => {
			this.frameListeners.delete(e), this.frames?.listeners.delete(e);
		};
	}
	registerFrameConsumer(e = {}) {
		this.frames?.consumers.add(e);
	}
	unregisterFrameConsumer(e = {}) {
		this.frames?.consumers.delete(e);
	}
	connectedCallback() {
		super.connectedCallback(), document.addEventListener("visibilitychange", this.onVisibility), this.publish(), this.publishAdjust();
	}
	disconnectedCallback() {
		document.removeEventListener("visibilitychange", this.onVisibility), this.cancelGesture?.(), this.cancelGesture = null;
		for (let e of this.unsubs) e();
		this.unsubs = [], this.adjustUnsub?.(), this.adjustUnsub = null, this.close("idle"), this.frames?.stop(), Ie(this.refs.map((e) => e.url ?? "")), this.refs = [], super.disconnectedCallback();
	}
	firstUpdated() {
		this.frames = new Oe(this.videoEl);
		for (let e of this.frameListeners) this.frames.listeners.add(e);
		this.frames.maxWidth = this.maxWidth, this.frames.mirror = this.isMirrored(), this.frames.start(), this.wantActive && !this.stream && !this.opening && this.open();
	}
	updated(e) {
		e.has("active") && this.setActive(this.active), e.has("autostart") && (this.cancelGesture?.(), this.cancelGesture = this.autostart ? Te(() => this.start()) : null), this.frames && (this.frames.maxWidth = this.maxWidth, this.frames.mirror = this.isMirrored()), [
			"facing",
			"deviceId",
			"width",
			"height",
			"fps",
			"ptz"
		].some((t) => e.has(t) && e.get(t) !== void 0) && (this.stream || this.opening) && this.restart(), e.has("control") && this.listenControl(), e.has("adjust") && this.listenAdjust(), e.has("fit") && this.style.setProperty("--sonic-camera-fit", this.fit === "contain" ? "contain" : "cover");
	}
	start() {
		this.setActive(!0);
	}
	stop() {
		this.setActive(!1);
	}
	getMediaStream() {
		return this.stream;
	}
	flip() {
		this.facing = this.facing === "user" ? "environment" : "user";
	}
	async takeSnapshot() {
		if (!this.frames || !this.stream) return null;
		let e = await this.frames.snapshot(this.snapshotType, .9);
		if (!e) return null;
		this.refs.push(e);
		let t = Math.max(1, Math.round(this.maxSnapshots));
		for (; this.refs.length > t;) Ie([this.refs.shift().url ?? ""]);
		return this.patch({
			snapshot: {
				url: e.url,
				width: e.width ?? 0,
				height: e.height ?? 0,
				mime: e.mime ?? ""
			},
			snapshots: this.state.snapshots + 1
		}), this.snapshotProvider && y(this.snapshotProvider, { ...e }), e;
	}
	getState() {
		let e = typeof navigator < "u" && typeof navigator.mediaDevices?.getUserMedia == "function";
		return {
			...this.state,
			devices: [...this.state.devices],
			supported: e,
			allowed: ke("camera")
		};
	}
	isMirrored() {
		return this.mirror === "true" || this.mirror !== "false" && this.facing !== "environment";
	}
	listenControl() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.snapshotTrigger.reset(), this.control && this.unsubs.push(C(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e;
			(t.facing === "user" || t.facing === "environment") && (this.facing = t.facing), typeof t.deviceId == "string" && t.deviceId !== this.deviceId && (this.deviceId = t.deviceId);
			let n = De(t.active);
			n !== void 0 && this.setActive(n), this.snapshotTrigger.feed(t.snapshot) && this.takeSnapshot();
		}));
	}
	listenAdjust() {
		this.adjustUnsub?.(), this.adjustUnsub = this.adjust ? C(this.adjust, (e) => this.adjuster.request(e)) : null;
	}
	setActive(e) {
		this.wantActive = e, this.frames && (e && !this.stream && !this.opening && this.open(), !e && (this.stream || this.opening) && this.close("idle"));
	}
	restart() {
		this.close("idle"), this.wantActive && this.open();
	}
	async open() {
		let e = ++this.token;
		this.opening = !0, this.patch({
			status: "requesting",
			error: null
		});
		let t = {
			deviceId: this.deviceId ? { exact: this.deviceId } : void 0,
			facingMode: this.deviceId ? void 0 : { ideal: this.facing },
			width: { ideal: this.width },
			height: { ideal: this.height },
			frameRate: { ideal: this.fps }
		};
		this.ptz && Object.assign(t, {
			pan: !0,
			tilt: !0,
			zoom: !0
		});
		let n = await xe({
			audio: !1,
			video: t
		}, "caméra");
		if (e !== this.token) {
			"stream" in n && Se(n.stream);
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
			Se(n.stream);
			return;
		}
		this.stream = n.stream;
		let r = n.stream.getVideoTracks()[0];
		r?.addEventListener("ended", () => {
			this.stream === n.stream && this.close("error", "la caméra a été déconnectée");
		});
		let i = this.videoEl;
		i.srcObject = n.stream;
		try {
			await i.play();
		} catch {}
		r && this.adjuster.attach(r, { ptz: this.ptz });
		let a = r?.getSettings() ?? {};
		this.patch({
			status: "ready",
			error: null,
			active: !0,
			facing: a.facingMode ?? this.facing,
			width: i.videoWidth || a.width || 0,
			height: i.videoHeight || a.height || 0,
			deviceId: a.deviceId ?? null,
			devices: await Ce("videoinput")
		}), this.requestUpdate();
	}
	close(e, t = null) {
		this.token++, this.opening = !1, Se(this.stream), this.stream = null, this.adjuster.detach(), this.videoEl && (this.videoEl.srcObject = null), this.patch({
			status: e,
			error: t,
			active: !1
		}), this.requestUpdate();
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
	publishAdjust() {
		let e = this.id || "", t = (this.capabilitiesProvider || (e ? `${e}Capabilities` : "")).trim(), n = (this.settingsProvider || (e ? `${e}Settings` : "")).trim();
		!t && !n || this.adjustQueued || (this.adjustQueued = !0, queueMicrotask(() => {
			this.adjustQueued = !1;
			let e = this.adjuster.getCapabilities(), r = this.adjuster.getState();
			t && y(t, JSON.parse(JSON.stringify(e))), n && y(n, JSON.parse(JSON.stringify(r)));
		}));
	}
	render() {
		let e = `${this.isMirrored() ? "mirror" : ""} ${this.stream ? "" : "off"}`;
		return c`<video class=${e} playsinline muted autoplay part="video"></video><slot></slot>`;
	}
};
T([f({ type: Boolean })], D.prototype, "active", void 0), T([f({ type: Boolean })], D.prototype, "autostart", void 0), T([f({ type: String })], D.prototype, "facing", void 0), T([f({ type: Number })], D.prototype, "width", void 0), T([f({ type: Number })], D.prototype, "height", void 0), T([f({ type: Number })], D.prototype, "fps", void 0), T([f({
	type: String,
	attribute: "device-id"
})], D.prototype, "deviceId", void 0), T([f({ type: String })], D.prototype, "mirror", void 0), T([f({ type: String })], D.prototype, "fit", void 0), T([f({
	type: Boolean,
	attribute: "hidden-preview"
})], D.prototype, "hiddenPreview", void 0), T([f({
	type: Boolean,
	attribute: "keep-running"
})], D.prototype, "keepRunning", void 0), T([f({
	type: Number,
	attribute: "max-width"
})], D.prototype, "maxWidth", void 0), T([f({
	type: String,
	attribute: "snapshot-type"
})], D.prototype, "snapshotType", void 0), T([f({
	type: Number,
	attribute: "max-snapshots"
})], D.prototype, "maxSnapshots", void 0), T([f({
	type: String,
	attribute: "snapshot-provider"
})], D.prototype, "snapshotProvider", void 0), T([f({ type: String })], D.prototype, "control", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], D.prototype, "outDataProvider", void 0), T([f({ type: Boolean })], D.prototype, "ptz", void 0), T([f({ type: String })], D.prototype, "adjust", void 0), T([f({
	type: String,
	attribute: "capabilities-provider"
})], D.prototype, "capabilitiesProvider", void 0), T([f({
	type: String,
	attribute: "settings-provider"
})], D.prototype, "settingsProvider", void 0), T([p("video")], D.prototype, "videoEl", void 0), D = T([d(Ye)], D);
// src/shared/audio/contracts.ts
function Xe(e) {
	return !!e && typeof e.getAudioOutput == "function";
}
function Ze(e) {
	return !!e && typeof e.getAudioInput == "function";
}
// src/shared/media/urls.ts
function Qe(e, t) {
	let n = String(e ?? "").trim();
	return !n || /^(javascript|vbscript|file):/i.test(n) ? !1 : /^data:/i.test(n) ? RegExp(`^data:${t}/`, "i").test(n) : /^blob:/i.test(n) ? !0 : /^[a-z][a-z0-9+.-]*:/i.test(n) ? /^https:/i.test(n) : !n.startsWith("//");
}
// src/addons/media/video.ts
var $e = "sonic-video", et = /* @__PURE__ */ new WeakMap(), O = class extends o {
	constructor(...e) {
		super(...e), this.src = "", this.srcProvider = "", this.autoplay = !1, this.loop = !1, this.muted = !1, this.controls = !1, this.preload = "auto", this.crossorigin = "anonymous", this.fit = "contain", this.hiddenPreview = !1, this.rate = 1, this.volume = 1, this.loopStart = 0, this.loopEnd = 0, this.audioOut = "", this.updateRate = 10, this.control = "", this.outDataProvider = "", this.frames = null, this.state = {
			status: "idle",
			error: null,
			src: null,
			playing: !1,
			ended: !1,
			timeS: 0,
			durationS: 0,
			progress: 0,
			rate: 1,
			volume: 1,
			muted: !1,
			width: 0,
			height: 0
		}, this.providedSrc = null, this.blobUrl = null, this.loadToken = 0, this.wantPlaying = null, this.gainNode = null, this.route = null, this.silentSink = null, this.unsubs = [], this.srcUnsub = null, this.cancelGesture = null, this.unsubscribeEngine = null, this.timer = null, this.forcedMute = !1, this.publishQueued = !1;
	}
	static {
		this.styles = s`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      background: #000;
      line-height: 0;
    }
    :host([hidden-preview]) {
      position: absolute;
      width: 1px;
      height: 1px;
      opacity: 0;
      pointer-events: none;
    }
    video {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: var(--sonic-video-fit, contain);
    }
  `;
	}
	get frameSeq() {
		return this.frames?.seq ?? 0;
	}
	getFrameCanvas() {
		return this.frames?.getFrameCanvas() ?? null;
	}
	getFrameSource() {
		return this.frames?.getFrameSource() ?? null;
	}
	registerFrameConsumer(e = {}) {
		this.frames?.consumers.add(e);
	}
	unregisterFrameConsumer(e = {}) {
		this.frames?.consumers.delete(e);
	}
	getAudioOutput() {
		return this.gainNode;
	}
	connectedCallback() {
		super.connectedCallback(), this.unsubscribeEngine = me.get().onChange(() => this.wireAudio());
	}
	disconnectedCallback() {
		this.unsubscribeEngine?.(), this.cancelGesture?.();
		for (let e of this.unsubs) e();
		this.unsubs = [], this.srcUnsub?.(), this.srcUnsub = null, this.timer && clearInterval(this.timer), this.timer = null, this.frames?.stop();
		let e = this.videoEl;
		e && (e.pause(), e.removeAttribute("src"), e.load()), this.revokeBlob();
		try {
			this.gainNode?.disconnect();
		} catch {}
		super.disconnectedCallback();
	}
	firstUpdated() {
		let e = this.videoEl;
		this.frames = new Oe(e), this.frames.maxWidth = 1280, this.frames.start();
		let t = (t, n) => e.addEventListener(t, n);
		t("loadedmetadata", () => this.onMeta()), t("play", () => this.sync()), t("playing", () => this.sync()), t("pause", () => this.sync()), t("ended", () => this.sync()), t("seeked", () => this.sync()), t("ratechange", () => this.sync()), t("volumechange", () => this.sync()), t("timeupdate", () => this.checkLoop()), t("error", () => {
			let t = e.error?.code, n = t === 4 ? "format vidéo non pris en charge ou fichier introuvable" : t === 2 ? "erreur réseau" : t === 3 ? "vidéo illisible" : "erreur de lecture";
			this.patch({
				status: "error",
				error: n
			});
		}), this.startClock(), this.load();
	}
	updated(e) {
		if (!this.videoEl) return;
		let t = this.videoEl;
		(e.has("src") || e.has("preload") || e.has("crossorigin")) && (e.get("src") !== void 0 || e.get("preload") !== void 0 || e.get("crossorigin") !== void 0) && this.load(), e.has("srcProvider") && this.listenSrc(), e.has("loop") && (t.loop = this.loop && !(this.loopEnd > this.loopStart)), e.has("muted") && (this.forcedMute = !1, t.muted = this.muted), e.has("rate") && (t.playbackRate = tt(this.rate, .0625, 16)), e.has("volume") && this.applyVolume(), e.has("audioOut") && this.wireAudio(), e.has("updateRate") && this.startClock(), e.has("fit") && this.style.setProperty("--sonic-video-fit", this.fit === "cover" ? "cover" : "contain"), e.has("control") && this.listenControl(), e.has("autoplay") && this.autoplay && this.wantPlaying === null && (this.wantPlaying = !0);
	}
	play() {
		this.wantPlaying = !0, this.tryPlay();
	}
	pause() {
		this.wantPlaying = !1, this.videoEl?.pause();
	}
	toggle() {
		this.videoEl?.paused ? this.play() : this.pause();
	}
	seek(e) {
		let t = this.videoEl;
		if (!t || !Number.isFinite(e)) return;
		let n = Number.isFinite(t.duration) ? t.duration : Infinity;
		t.currentTime = Math.min(Math.max(0, e), n);
	}
	getMediaStream() {
		let e = this.videoEl;
		if (!e || typeof e.captureStream != "function" || e.readyState < 1) return null;
		try {
			return new MediaStream(e.captureStream().getVideoTracks());
		} catch {
			return null;
		}
	}
	start() {
		this.audioOut && me.get().unlock(), this.play();
	}
	getState() {
		return { ...this.state };
	}
	listenSrc() {
		this.srcUnsub?.(), this.srcUnsub = null, this.providedSrc = null, this.srcProvider && (this.srcUnsub = C(this.srcProvider, (e) => {
			let t = Fe(e);
			t !== this.providedSrc && (this.providedSrc = t, this.load());
		}));
	}
	currentSrc() {
		return (this.providedSrc ?? this.src ?? "").trim();
	}
	revokeBlob() {
		this.blobUrl && URL.revokeObjectURL(this.blobUrl), this.blobUrl = null;
	}
	async load() {
		let e = this.videoEl;
		if (!e) return;
		let t = ++this.loadToken, n = this.currentSrc();
		if (this.revokeBlob(), !n) {
			e.removeAttribute("src"), e.load(), this.patch({
				status: "idle",
				error: null,
				src: null,
				durationS: 0,
				timeS: 0,
				progress: 0
			});
			return;
		}
		if (!Qe(n, "video")) {
			this.patch({
				status: "error",
				error: "URL vidéo refusée (https, relative, blob: ou data:video/)",
				src: null
			});
			return;
		}
		let r = this.crossorigin === "none" ? null : this.crossorigin === "use-credentials" ? "use-credentials" : "anonymous";
		r && !/^(blob|data):/i.test(n) ? e.crossOrigin = r : e.removeAttribute("crossorigin"), this.patch({
			status: "loading",
			error: null,
			src: n,
			ended: !1
		});
		let i = n;
		if (this.preload === "blob" && !/^(blob|data):/i.test(n)) try {
			let a = await fetch(n, { credentials: r === "use-credentials" ? "include" : "same-origin" });
			if (!a.ok) throw Error(`HTTP ${a.status}`);
			let o = await a.blob();
			if (t !== this.loadToken) return;
			this.blobUrl = URL.createObjectURL(o), i = this.blobUrl, e.removeAttribute("crossorigin");
		} catch (e) {
			if (t !== this.loadToken) return;
			this.patch({
				status: "error",
				error: `téléchargement impossible (${e instanceof Error ? e.message : String(e)})`
			});
			return;
		}
		e.preload = this.preload === "metadata" ? "metadata" : "auto", e.muted = this.muted || this.forcedMute, e.loop = this.loop && !(this.loopEnd > this.loopStart), e.playbackRate = tt(this.rate, .0625, 16), e.src = i, this.autoplay && this.wantPlaying === null && (this.wantPlaying = !0), this.wantPlaying && this.tryPlay();
	}
	onMeta() {
		let e = this.videoEl;
		this.patch({
			status: e.paused ? "ready" : "playing",
			width: e.videoWidth,
			height: e.videoHeight,
			durationS: Number.isFinite(e.duration) ? +e.duration.toFixed(3) : 0
		}), this.wantPlaying && this.tryPlay();
	}
	async tryPlay() {
		let e = this.videoEl;
		if (!(!e || !this.currentSrc() || e.readyState < 1)) try {
			await e.play();
		} catch (t) {
			if (t.name !== "NotAllowedError") return;
			if (!e.muted) {
				this.forcedMute = !0, e.muted = !0;
				try {
					await e.play();
				} catch {}
				this.patch({ status: "needs-gesture" }), this.cancelGesture?.(), this.cancelGesture = Te(() => {
					this.forcedMute && (this.forcedMute = !1, e.muted = this.muted), this.wantPlaying && e.play().catch(() => void 0), this.sync();
				});
			}
		}
	}
	checkLoop() {
		let e = this.videoEl;
		this.loopEnd > this.loopStart && e.currentTime >= this.loopEnd && (e.currentTime = this.loopStart, this.wantPlaying !== !1 && e.play().catch(() => void 0));
	}
	listenControl() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.lastSeek = void 0, this.control && this.unsubs.push(C(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e, n = w(t.rate, .0625, 16);
			n !== void 0 && (this.rate = n);
			let r = w(t.volume, 0, 1);
			r !== void 0 && (this.volume = r);
			let i = De(t.muted);
			i !== void 0 && (this.muted = i);
			let a = De(t.loop);
			a !== void 0 && (this.loop = a);
			let o = w(t.loopStart, 0, 1e6);
			o !== void 0 && (this.loopStart = o);
			let s = w(t.loopEnd, 0, 1e6);
			if (s !== void 0 && (this.loopEnd = s), t.seek !== void 0 && t.seek !== null) {
				let e = JSON.stringify(t.seek), n = typeof t.seek == "number" ? t.seek : Number(t.seek.t);
				this.lastSeek !== void 0 && e !== this.lastSeek && Number.isFinite(n) && this.seek(n), this.lastSeek = e;
			}
			let c = De(t.playing);
			c === !0 && this.play(), c === !1 && this.pause();
		}));
	}
	applyVolume() {
		let e = tt(this.volume, 0, 1);
		if (this.gainNode) {
			let t = this.gainNode.context;
			this.gainNode.gain.setTargetAtTime(this.audioOut === "none" ? 0 : e, t.currentTime, .02), this.videoEl && (this.videoEl.volume = 1);
		} else this.videoEl && (this.videoEl.volume = e);
	}
	wireAudio() {
		let e = this.audioOut.trim(), t = me.get(), n = this.videoEl;
		if (!e || !n || !t.context || !t.master) {
			this.applyVolume();
			return;
		}
		let r = t.context;
		if (!this.gainNode) {
			let e = et.get(n);
			e || (e = r.createMediaElementSource(n), et.set(n, e)), this.gainNode = r.createGain(), e.connect(this.gainNode), this.route = new ge(this.gainNode);
		}
		if (e === "none") this.silentSink || (this.silentSink = r.createGain(), this.silentSink.gain.value = 0, this.silentSink.connect(r.destination)), this.route.to(this.silentSink);
		else if (e === "master") this.route.to(t.master);
		else {
			let n = he(this, e), r = Ze(n) ? n.getAudioInput() : null;
			this.route.to(r ?? t.master);
		}
		this.applyVolume();
	}
	startClock() {
		this.timer && clearInterval(this.timer);
		let e = Math.min(60, Math.max(1, this.updateRate || 10));
		this.timer = setInterval(() => {
			let e = this.videoEl;
			e && !e.paused && Math.abs(e.currentTime - this.state.timeS) > 5e-4 && this.sync();
		}, 1e3 / e);
	}
	sync() {
		let e = this.videoEl;
		if (!e) return;
		let t = Number.isFinite(e.duration) ? e.duration : 0, n = this.state.status === "error" ? "error" : this.currentSrc() ? e.ended ? "ended" : e.paused ? e.readyState >= 1 ? this.state.status === "needs-gesture" && this.forcedMute ? "needs-gesture" : e.currentTime > 0 ? "paused" : "ready" : "loading" : this.forcedMute ? "needs-gesture" : "playing" : "idle";
		this.patch({
			status: n,
			playing: !e.paused && !e.ended,
			ended: e.ended,
			timeS: +e.currentTime.toFixed(3),
			durationS: +t.toFixed(3),
			progress: t > 0 ? +(e.currentTime / t).toFixed(4) : 0,
			rate: e.playbackRate,
			volume: tt(this.volume, 0, 1),
			muted: e.muted
		});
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
		return c`<video playsinline ?controls=${this.controls} part="video"></video>`;
	}
};
T([f({ type: String })], O.prototype, "src", void 0), T([f({
	type: String,
	attribute: "src-provider"
})], O.prototype, "srcProvider", void 0), T([f({ type: Boolean })], O.prototype, "autoplay", void 0), T([f({ type: Boolean })], O.prototype, "loop", void 0), T([f({ type: Boolean })], O.prototype, "muted", void 0), T([f({ type: Boolean })], O.prototype, "controls", void 0), T([f({ type: String })], O.prototype, "preload", void 0), T([f({ type: String })], O.prototype, "crossorigin", void 0), T([f({ type: String })], O.prototype, "fit", void 0), T([f({
	type: Boolean,
	attribute: "hidden-preview"
})], O.prototype, "hiddenPreview", void 0), T([f({ type: Number })], O.prototype, "rate", void 0), T([f({ type: Number })], O.prototype, "volume", void 0), T([f({
	type: Number,
	attribute: "loop-start"
})], O.prototype, "loopStart", void 0), T([f({
	type: Number,
	attribute: "loop-end"
})], O.prototype, "loopEnd", void 0), T([f({
	type: String,
	attribute: "audio-out"
})], O.prototype, "audioOut", void 0), T([f({
	type: Number,
	attribute: "update-rate"
})], O.prototype, "updateRate", void 0), T([f({ type: String })], O.prototype, "control", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], O.prototype, "outDataProvider", void 0), T([p("video")], O.prototype, "videoEl", void 0), O = T([d($e)], O);
function tt(e, t, n) {
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : t;
}
// src/shared/media/frame-ring.ts
var nt = class {
	constructor(e) {
		this.capacity = e, this.items = [];
	}
	get size() {
		return this.items.length;
	}
	clear() {
		this.items = [];
	}
	push(e, t, n, r = null) {
		let i = null, a = Math.max(1, Math.round(this.capacity));
		for (; this.items.length >= a;) {
			let e = this.items.findIndex((e) => e.seq !== r);
			if (e < 0) break;
			let [t] = this.items.splice(e, 1);
			i = i === null ? t.value : i;
		}
		let o = {
			seq: e,
			at: t,
			value: n(i)
		};
		return this.items.push(o), o;
	}
	newest() {
		return this.items.length ? this.items[this.items.length - 1] : null;
	}
	oldest() {
		return this.items.length ? this.items[0] : null;
	}
	bySeq(e) {
		let t = null;
		for (let n of this.items) if (n.seq <= e) t = n;
		else break;
		return t ?? this.oldest();
	}
	byTime(e) {
		let t = null;
		for (let n of this.items) if (n.at <= e) t = n;
		else break;
		return t ?? this.oldest();
	}
}, rt = "sonic-frame-sync", k = class extends o {
	constructor(...e) {
		super(...e), this.for = "", this.sync = "", this.mode = "auto", this.delayMs = 0, this.history = 12, this.maxWidth = 0, this.staleMs = 600, this.outDataProvider = "", this.hold = "", this.control = "", this.snapshotProvider = "", this.controlUnsub = null, this.frozen = !1, this.ring = new nt(12), this.shown = null, this.outSeq = 0, this.lastSrcSeq = -1, this.raf = 0, this.unsub = null, this.token = {}, this.registeredOn = null, this.consumers = /* @__PURE__ */ new Set(), this.tracker = {
			seq: null,
			latency: 0,
			at: 0
		}, this.lastLatency = 0, this.smoothLatency = 0, this.lastPublished = "", this.loop = () => {
			this.tick(performance.now()), this.raf = requestAnimationFrame(this.loop);
		}, this.snapshotUrl = null, this.snapshotToken = 0;
	}
	static {
		this.styles = s`
    :host {
      display: none;
    }
  `;
	}
	get frameSeq() {
		return this.outSeq;
	}
	getFrameCanvas() {
		return this.shown?.value ?? null;
	}
	registerFrameConsumer(e = {}) {
		this.consumers.add(e);
	}
	unregisterFrameConsumer(e = {}) {
		this.consumers.delete(e);
	}
	get held() {
		return this.controlHold === void 0 ? this.hold === "true" : this.controlHold;
	}
	listenControl() {
		this.controlUnsub?.(), this.controlUnsub = null, this.controlHold = void 0, this.controlSource = void 0, this.controlDelay = void 0, this.controlMode = void 0, this.control.trim() && (this.controlUnsub = C(this.control, (e) => {
			let t = e && typeof e == "object" ? e : null;
			this.controlHold = t ? De(t.hold) : void 0;
			let n = t && typeof t.source == "string" ? t.source.trim() : "";
			this.controlSource = /^#?[A-Za-z][\w-]{0,63}$/.test(n) ? n : void 0, this.controlDelay = t ? w(t.delayMs, 0, 5e3) : void 0;
			let r = t?.mode;
			this.controlMode = r === "auto" || r === "sync" || r === "smooth" || r === "delay" || r === "live" ? r : void 0;
		}));
	}
	connectedCallback() {
		super.connectedCallback(), this.listenControl(), this.listen(), this.raf = requestAnimationFrame(this.loop);
	}
	disconnectedCallback() {
		this.snapshotUrl && URL.revokeObjectURL(this.snapshotUrl), this.snapshotUrl = null, this.snapshotToken++, cancelAnimationFrame(this.raf), this.raf = 0, this.unsub?.(), this.unsub = null, this.controlUnsub?.(), this.controlUnsub = null, this.registeredOn?.unregisterFrameConsumer?.(this.token), this.registeredOn = null, this.ring.clear(), this.shown = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("sync") && this.listen(), e.has("control") && this.listenControl(), e.has("history") && (this.ring.capacity = Math.max(2, Math.min(120, Math.round(this.history) || 12)));
	}
	render() {
		return c``;
	}
	resolveMode() {
		let e = this.controlMode ?? this.mode;
		return e === "sync" || e === "smooth" || e === "delay" || e === "live" ? e : this.sync.trim() ? "sync" : this.effectiveDelay() > 0 ? "delay" : "live";
	}
	effectiveDelay() {
		let e = this.controlDelay ?? this.delayMs;
		return Number.isFinite(e) ? Math.min(5e3, Math.max(0, e)) : 0;
	}
	listen() {
		this.unsub?.(), this.unsub = null, this.tracker = {
			seq: null,
			latency: 0,
			at: 0
		}, this.sync.trim() && (this.unsub = C(this.sync, (e) => {
			let t = e ?? {}, n = typeof t.frameSeq == "number" && Number.isFinite(t.frameSeq) ? t.frameSeq : null, r = typeof t.latencyMs == "number" && Number.isFinite(t.latencyMs) ? t.latencyMs : 0;
			r > 0 && (this.lastLatency = r, this.smoothLatency = this.smoothLatency > 0 ? this.smoothLatency * .85 + r * .15 : r), this.tracker = {
				seq: n,
				latency: r,
				at: performance.now()
			};
		}));
	}
	source() {
		let e = (this.controlSource ?? this.for).trim().replace(/^#/, "");
		return e ? this.getRootNode().getElementById?.(e) ?? document.getElementById(e) : null;
	}
	tick(e) {
		let t = this.source();
		if (t !== this.registeredOn && (this.registeredOn?.unregisterFrameConsumer?.(this.token), t?.registerFrameConsumer?.(this.token), this.registeredOn = t, this.ring.clear(), this.shown = null, this.lastSrcSeq = -1), !t || typeof t.getFrameCanvas != "function" || this.frozen && this.held) return;
		let n = typeof t.frameSeq == "number" ? t.frameSeq : 0;
		if (n !== this.lastSrcSeq) {
			let r = t.getFrameCanvas();
			r && r.width > 0 && (this.lastSrcSeq = n, this.capture(r, n, e));
		}
		if (this.held) {
			let e = this.ring.newest();
			e && (this.frozen = !0, e !== this.shown && (this.shown = e, this.outSeq++, this.publishSnapshot(e.value)), this.publish(this.resolveMode(), !1, e));
		} else this.frozen && this.clearSnapshot(), this.frozen = !1, this.choose(e);
	}
	publishSnapshot(e) {
		let t = (this.snapshotProvider ?? "").trim();
		if (!t || typeof e.toBlob != "function") return;
		let n = ++this.snapshotToken, { width: r, height: i } = e;
		e.toBlob((e) => {
			e && n === this.snapshotToken && this.isConnected && (this.snapshotUrl && URL.revokeObjectURL(this.snapshotUrl), this.snapshotUrl = URL.createObjectURL(e), y(t, {
				url: this.snapshotUrl,
				width: r,
				height: i,
				mime: "image/png"
			}));
		}, "image/png");
	}
	clearSnapshot() {
		this.snapshotToken++;
		let e = (this.snapshotProvider ?? "").trim();
		e && y(e, null), this.snapshotUrl && URL.revokeObjectURL(this.snapshotUrl), this.snapshotUrl = null;
	}
	capture(e, t, n) {
		this.ring.capacity = Math.max(2, Math.min(120, Math.round(this.history) || 12));
		let r = this.maxWidth > 0 && e.width > this.maxWidth ? this.maxWidth / e.width : 1, i = Math.max(1, Math.round(e.width * r)), a = Math.max(1, Math.round(e.height * r));
		this.ring.push(t, n, (t) => {
			let n = t ?? document.createElement("canvas");
			return (n.width !== i || n.height !== a) && (n.width = i, n.height = a), n.getContext("2d")?.drawImage(e, 0, 0, i, a), n;
		}, this.shown?.seq ?? null);
	}
	choose(e) {
		let t = this.ring.newest();
		if (!t) return;
		let n = this.resolveMode(), r = n, i = t, a = !1;
		n === "sync" ? this.tracker.seq !== null && e - this.tracker.at <= this.staleMs ? (i = this.ring.bySeq(this.tracker.seq), a = !!i && i.seq === this.tracker.seq) : (r = this.lastLatency > 0 ? "delay" : "live", i = this.lastLatency > 0 ? this.ring.byTime(e - this.lastLatency) : t) : n === "smooth" ? i = this.smoothLatency > 0 ? this.ring.byTime(e - this.smoothLatency) : t : n === "delay" && (i = this.ring.byTime(e - this.effectiveDelay())), i && i !== this.shown && (this.shown = i, this.outSeq++), this.publish(r, a, t);
	}
	publish(e, t, n) {
		if (!this.outDataProvider || !this.shown) return;
		let r = {
			mode: e,
			matched: t,
			seq: this.shown.seq,
			delayMs: Math.max(0, Math.round(n.at - this.shown.at)),
			trackerSeq: this.tracker.seq,
			filled: this.ring.size
		}, i = `${r.mode}|${r.matched}|${r.seq}|${r.delayMs}|${r.trackerSeq}|${r.filled}`;
		i !== this.lastPublished && (this.lastPublished = i, y(this.outDataProvider, r));
	}
};
T([f({ type: String })], k.prototype, "for", void 0), T([f({ type: String })], k.prototype, "sync", void 0), T([f({ type: String })], k.prototype, "mode", void 0), T([f({
	type: Number,
	attribute: "delay-ms"
})], k.prototype, "delayMs", void 0), T([f({ type: Number })], k.prototype, "history", void 0), T([f({
	type: Number,
	attribute: "max-width"
})], k.prototype, "maxWidth", void 0), T([f({
	type: Number,
	attribute: "stale-ms"
})], k.prototype, "staleMs", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], k.prototype, "outDataProvider", void 0), T([f({ type: String })], k.prototype, "hold", void 0), T([f({ type: String })], k.prototype, "control", void 0), T([f({
	type: String,
	attribute: "snapshot-provider"
})], k.prototype, "snapshotProvider", void 0), k = T([d(rt)], k);
// src/addons/interactive/registry.ts
var it = /* @__PURE__ */ new Map();
function at(e) {
	it.set(e.id, e);
}
function ot(e) {
	it.delete(e);
}
function A(e, t) {
	let n = it.get(e);
	n && n.dispatch({
		...t,
		t: t.t ?? performance.now()
	});
}
// src/shared/algo/fsm.ts
function st(e, t) {
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n) return;
		n = n[e];
	}
	return n;
}
function ct(e, t) {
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
function lt(e, t) {
	if (!e) return !0;
	for (let [n, r] of Object.entries(e)) if (!ct(st(t, n), r)) return !1;
	return !0;
}
function ut(e, t, n, r) {
	let i = e && typeof e == "object" ? e : {}, a = i.states ?? {}, o = typeof t == "string" && t ? t : String(i.initial ?? ""), s = typeof n == "string" ? n : n?.type;
	if (typeof s != "string") return o;
	for (let e of [o, "*"]) {
		let t = a[e]?.on?.[s];
		if (t !== void 0) for (let e of Array.isArray(t) ? t : [t]) {
			if (typeof e == "string") return e;
			if (e && typeof e == "object" && typeof e.target == "string" && lt(e.when, r)) return e.target;
		}
	}
	return o;
}
// src/shared/algo/grid.ts
var dt = 65536, ft = /* @__PURE__ */ new Map(), pt = 16;
function mt(e, t) {
	return e == null ? null : typeof e == "string" ? t === "rows" ? [...e] : [e] : Array.isArray(e) ? e.map((e) => typeof e == "number" ? e : String(e)) : typeof e == "number" ? [e] : null;
}
function ht(e) {
	return JSON.stringify([
		e.walls ?? null,
		e.costs ?? null,
		e.opaque ?? null,
		!!e.diag,
		!!e.cut
	]);
}
function gt(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function j(e, t = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("grille : liste de lignes attendue");
	let n = gt(t), r = typeof e[0] == "string" ? "rows" : "matrix", i = r === "rows" ? e.join("\n") : JSON.stringify(e), a = `${r}|${ht(n)}|${i}`, o = ft.get(a);
	if (o) return ft.delete(a), ft.set(a, o), o;
	let s = e.length, c = 0;
	for (let t of e) {
		let e = r === "rows" ? String(t).length : Array.isArray(t) ? t.length : 0;
		e > c && (c = e);
	}
	if (!c) throw Error("grille : lignes vides");
	if (c * s > 65536) throw Error(`grille trop grande : ${c}×${s} (${dt} cases au plus)`);
	let l = new Set(mt(n.walls, r) ?? (r === "rows" ? ["#"] : [1])), u = mt(n.opaque, r), d = u ? new Set(u) : l, f = n.costs && typeof n.costs == "object" ? n.costs : {}, p = c * s, m = new Int32Array(p), h = new Float32Array(p), g = new Uint8Array(p), _ = [], v = /* @__PURE__ */ new Map(), y = [], b = [], x = Infinity, S = (e) => {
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
	}, ee = [...l][0] ?? (r === "rows" ? "#" : 1);
	for (let t = 0; t < s; t++) {
		let n = e[t];
		for (let e = 0; e < c; e++) {
			let i;
			if (r === "rows") {
				let t = String(n);
				i = e < t.length ? t[e] : ee;
			} else {
				let t = (Array.isArray(n) ? n : [])[e];
				i = t == null ? ee : typeof t == "number" ? t : String(t);
			}
			let a = S(i), o = t * c + e;
			m[o] = a, h[o] = y[a], g[o] = b[a];
		}
	}
	let te = {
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
		pad: ee,
		key: a
	};
	return ft.set(a, te), ft.size > pt && ft.delete(ft.keys().next().value), te;
}
function _t(e) {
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
function vt(e) {
	if (Array.isArray(e) && e.length && (Array.isArray(e[0]) || e[0] && typeof e[0] == "object")) {
		let t = [];
		for (let n of e) {
			let e = _t(n);
			e && t.push(e);
		}
		return t;
	}
	let t = _t(e);
	return t ? [t] : [];
}
function yt(e, t, n) {
	return t >= 0 && n >= 0 && t < e.w && n < e.h;
}
var bt = [
	1,
	0,
	-1,
	0
], xt = [
	0,
	1,
	0,
	-1
], St = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], Ct = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function wt(e, t, n) {
	let r = e.w, i = e.h, a = e.cost, o = t % r, s = (t - o) / r, c = e.diag ? 8 : 4;
	for (let t = 0; t < c; t++) {
		let c = o + St[t], l = s + Ct[t];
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
function Tt(e, t, n) {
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
function Et(e, t, n = e.values) {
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
function Dt(e, t) {
	let n = t % e.w;
	return [n, (t - n) / e.w];
}
// src/shared/algo/ops.ts
function Ot(e, t, n = {}) {
	if (!yt(e, t[0], t[1])) return [];
	let r = e.w, i = e.h, a = t[1] * r + t[0], o = n.match === "walkable";
	if (o && e.cost[a] === Infinity) return [];
	let s = e.code[a], c = Math.max(1, Math.min(n.max ?? Infinity, r * i)), l = new Uint8Array(r * i), u = new Int32Array(r * i), d = 0, f = 0;
	u[f++] = a, l[a] = 1;
	let p = n.diag ? 8 : 4;
	for (; d < f && f < c;) {
		let t = u[d++], n = t % r, a = (t - n) / r;
		for (let t = 0; t < p; t++) {
			let d = n + St[t], p = a + Ct[t];
			if (d < 0 || p < 0 || d >= r || p >= i) continue;
			let m = p * r + d;
			if (!l[m] && !(o ? e.cost[m] === Infinity : e.code[m] !== s) && (l[m] = 1, u[f++] = m, f >= c)) break;
		}
	}
	return Array.from(u.subarray(0, f));
}
function kt(e, t = {}) {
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
		let n = o(t), r = d.get(n), [i, a] = Dt(e, t);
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
function At(e, t, n = 4096) {
	let r = e.values.indexOf(t), i = [];
	if (r < 0) return i;
	for (let t = 0; t < e.code.length && i.length < n; t++) e.code[t] === r && i.push(Dt(e, t));
	return i;
}
function jt(e, t = 3, n = {}) {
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
		if (yt(e, u, d) && e.code[d * e.w + u] === l) continue;
		let f = 1;
		for (; yt(e, c + t * f, i + n * f) && e.code[(i + n * f) * e.w + c + t * f] === l;) f++;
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
function Mt(e, t, n = "down") {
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
function Nt(e) {
	let t = /^\s*B([0-8]*)\s*\/\s*S([0-8]*)\s*$/i.exec(e), n = Array(9).fill(!1), r = Array(9).fill(!1);
	if (!t) throw Error(`règle d'automate invalide : ${e} (ex. B3/S23)`);
	for (let e of t[1]) n[+e] = !0;
	for (let e of t[2]) r[+e] = !0;
	return {
		born: n,
		survive: r
	};
}
function Pt(e, t, n, r, i = !1, a = !1) {
	let o = new Uint8Array(t * n);
	for (let s = 0; s < n; s++) for (let c = 0; c < t; c++) {
		let l = 0;
		for (let r = 0; r < 8; r++) {
			let o = c + St[r], u = s + Ct[r];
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
function Ft(e, t, n = 256) {
	return [Math.max(1, Math.min(n, Math.floor(Number(e) || 0))), Math.max(1, Math.min(n, Math.floor(Number(t) || 0)))];
}
function It(e, t, n, r = "backtracker") {
	let [i, a] = Ft(e, t, 127), o = i * 2 + 1, s = a * 2 + 1, c = new Uint8Array(o * s), l = (e, t) => (2 * t + 1) * o + 2 * e + 1, u = (e, t) => c[l(e, t)] = 1, d = (e, t, n, r) => {
		u(e, t), u(n, r), c[(t + r + 1) * o + (e + n + 1)] = 1;
	}, f = i * a, p = (e) => {
		let t = e % i, n = (e - t) / i, r = [];
		for (let e = 0; e < 4; e++) {
			let o = t + bt[e], s = n + xt[e];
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
		Bt(r, n);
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
function Lt(e, t, n, r = .45, i = 4, a = "B5678/S45678", o = !0) {
	let [s, c] = Ft(e, t), l = new Uint8Array(s * c);
	for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) l[e * s + t] = +(t === 0 || e === 0 || t === s - 1 || e === c - 1 || n.next() < r);
	let u = Nt(a);
	for (let e = 0; e < Math.min(20, i); e++) l = Pt(l, s, c, u, !1, !0);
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
					let o = n + bt[t], u = a + xt[t];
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
function Rt(e, t, n, r = {}) {
	let [i, a] = Ft(e, t), o = Math.max(3, Math.floor(r.min ?? 4)), s = Math.max(o, Math.floor(r.max ?? 10)), c = Math.max(1, Math.min(8, Math.floor(r.depth ?? 4))), l = new Uint8Array(i * a), u = [], d = (e, t) => {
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
function zt(e, t, n, r, i = 2e3, a = 20) {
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
function Bt(e, t) {
	for (let n = e.length - 1; n > 0; n--) {
		let r = t.int(n + 1), i = e[n];
		e[n] = e[r], e[r] = i;
	}
	return e;
}
function Vt(e, t) {
	let n = 0;
	for (let t of e) t > 0 && (n += t);
	if (!(n > 0)) return -1;
	let r = t.next() * n;
	for (let t = 0; t < e.length; t++) if (e[t] > 0 && (r -= e[t], r < 0)) return t;
	for (let t = e.length - 1; t >= 0; t--) if (e[t] > 0) return t;
	return -1;
}
function Ht(e, t) {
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
var Ut = class {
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
}, Wt = 1e5, Gt = /* @__PURE__ */ new WeakMap();
function Kt(e) {
	if (!e || typeof e != "object") throw Error("graphe : objet attendu");
	let t = Gt.get(e);
	if (t) return t;
	let n = [], r = /* @__PURE__ */ new Map(), i = [], a = (e) => {
		let t = String(e), a = r.get(t);
		return a === void 0 && (a = n.length, r.set(t, a), n.push(t), i.push([])), a;
	}, o = 0, s = (e, t, n, r) => {
		let s = n == null ? 1 : Number(n);
		if (!(s >= 0) || !Number.isFinite(s)) return;
		if (++o > 1e5) throw Error(`graphe trop grand (${Wt} arêtes au plus)`);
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
	return Gt.set(e, l), l;
}
function qt(e, t, n = Infinity, r) {
	let i = e.names.length, a = new Float64Array(i).fill(Infinity), o = new Int32Array(i).fill(-1), s = new Ut(64);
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
function Jt(e, t, n) {
	let r = Kt(e), i = r.index.get(String(t)), a = new Set((Array.isArray(n) ? n : [n]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0));
	if (i === void 0 || !a.size) return {
		found: !1,
		path: [],
		cost: null
	};
	let { dist: o, prev: s, end: c } = qt(r, [i], Infinity, a);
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
function Yt(e, t, n) {
	let r = Kt(e), { dist: i } = qt(r, (Array.isArray(t) ? t : [t]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0), n), a = {};
	return i.forEach((e, t) => {
		e !== Infinity && (a[r.names[t]] = e);
	}), a;
}
function Xt(e) {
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
var Zt = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function Qt(e, t) {
	let n = e[0] - t[0], r = e[1] - t[1];
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
function $t(e) {
	return Zt.map(([t, n]) => [e[0] + t, e[1] + n]);
}
function en(e, t) {
	let n = -e - t, r = Math.round(e), i = Math.round(t), a = Math.round(n), o = Math.abs(r - e), s = Math.abs(i - t), c = Math.abs(a - n);
	return o > s && o > c ? r = -i - a : s > c && (i = -r - a), [r + 0, i + 0];
}
function tn(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t)));
	if (n === 0) return [[e[0], e[1]]];
	let r = [], i = [e[0] + Zt[4][0] * n, e[1] + Zt[4][1] * n];
	for (let e = 0; e < 6; e++) for (let t = 0; t < n; t++) r.push(i), i = [i[0] + Zt[e][0], i[1] + Zt[e][1]];
	return r;
}
function nn(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t))), r = [];
	for (let t = 0; t <= n; t++) r.push(...tn(e, t));
	return r;
}
function rn(e, t) {
	let n = Qt(e, t), r = [], i = e[0] + 1e-6, a = e[1] + 1e-6, o = t[0] + 1e-6, s = t[1] + 1e-6;
	for (let e = 0; e <= n; e++) {
		let t = n === 0 ? 0 : e / n;
		r.push(en(i + (o - i) * t, a + (s - a) * t));
	}
	return r;
}
function an(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? [t * 1.5 * r, t * Math.sqrt(3) * (i + r / 2)] : [t * Math.sqrt(3) * (r + i / 2), t * 1.5 * i];
}
function on(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? en(2 / 3 * r / t, (-r / 3 + Math.sqrt(3) / 3 * i) / t) : en((Math.sqrt(3) / 3 * r - i / 3) / t, 2 / 3 * i / t);
}
// src/shared/algo/interp.ts
var sn = 1.70158, cn = sn * 1.525, ln = 2.70158, un = 2 * Math.PI / 3, dn = 2 * Math.PI / 4.5;
function fn(e) {
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e -= 1.5 / n) * e + .75 : e < 2.5 / n ? t * (e -= 2.25 / n) * e + .9375 : t * (e -= 2.625 / n) * e + .984375;
}
var pn = {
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
	inBack: (e) => ln * e ** 3 - sn * e * e,
	outBack: (e) => 1 + ln * (e - 1) ** 3 + sn * (e - 1) ** 2,
	inOutBack: (e) => e < .5 ? (2 * e) ** 2 * (7.189819 * e - cn) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (e * 2 - 2) + cn) + 2) / 2,
	inElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : -(2 ** (10 * e - 10)) * Math.sin((e * 10 - 10.75) * un),
	outElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : 2 ** (-10 * e) * Math.sin((e * 10 - .75) * un) + 1,
	inOutElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? -(2 ** (20 * e - 10) * Math.sin((20 * e - 11.125) * dn)) / 2 : 2 ** (-20 * e + 10) * Math.sin((20 * e - 11.125) * dn) / 2 + 1,
	inBounce: (e) => 1 - fn(1 - e),
	outBounce: fn,
	inOutBounce: (e) => e < .5 ? (1 - fn(1 - 2 * e)) / 2 : (1 + fn(2 * e - 1)) / 2,
	smoothstep: (e) => e * e * (3 - 2 * e),
	smootherstep: (e) => e * e * e * (e * (e * 6 - 15) + 10)
};
function mn(e, t) {
	let n = pn[e];
	if (!n) throw Error(`courbe inconnue : ${e} (${Object.keys(pn).join(", ")})`);
	return n(Math.min(1, Math.max(0, t)));
}
var hn = (e, t, n) => e + (t - e) * n;
function gn(e, t, n, r, i, a = !1) {
	let o = n === t ? 0 : (e - t) / (n - t);
	return a && (o = Math.min(1, Math.max(0, o))), r + (i - r) * o;
}
function _n(e, t, n) {
	let r = Math.abs(n);
	return e < t ? Math.min(t, e + r) : Math.max(t, e - r);
}
function vn(e, t) {
	let n = (t - e) % 360;
	return n > 180 && (n -= 360), n <= -180 && (n += 360), n;
}
var yn = (e, t, n) => e + vn(e, t) * n;
function bn(e, t, n, r, i, a = Infinity) {
	let o = Math.max(1e-4, r), s = 2 / o, c = s * i, l = 1 / (1 + c + .48 * c * c + .235 * c * c * c), u = e - t, d = a * o;
	u = Math.min(d, Math.max(-d, u));
	let f = e - u, p = (n + s * u) * i, m = (n - s * p) * l, h = f + (u + p) * l;
	return t - e > 0 == h > t && (h = t, m = (h - t) / Math.max(i, 1e-6)), {
		value: h,
		velocity: m
	};
}
// src/shared/algo/sight.ts
function xn(e, t, n = 4096) {
	let [r, i] = e, [a, o] = t, s = Math.abs(a - r), c = -Math.abs(o - i), l = r < a ? 1 : -1, u = i < o ? 1 : -1, d = s + c, f = [];
	for (let e = 0; e <= n && (f.push([r, i]), r !== a || i !== o); e++) {
		let e = 2 * d;
		e >= c && (d += c, r += l), e <= s && (d += s, i += u);
	}
	return f;
}
function Sn(e, t, n, r = "see") {
	let i = xn(t, n), a = r === "walk" ? i.length : i.length - 1;
	for (let t = 1; t < a; t++) {
		let [n, a] = i[t];
		if (!yt(e, n, a)) return !1;
		let o = a * e.w + n;
		if (r === "see" ? e.opaque[o] : e.cost[o] === Infinity) return !1;
	}
	if (r === "walk" && e.diag && !e.cut) for (let t = 1; t < i.length; t++) {
		let [n, r] = i[t - 1], [a, o] = i[t];
		if (n !== a && r !== o && (e.cost[r * e.w + a] === Infinity || e.cost[o * e.w + n] === Infinity)) return !1;
	}
	return !0;
}
var Cn = [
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
function wn(e, t, n) {
	let r = new Uint8Array(e.w * e.h), [i, a] = t;
	if (!yt(e, i, a)) return r;
	r[a * e.w + i] = 1;
	let o = Math.max(0, Math.min(512, n)), s = (o + .5) * (o + .5), c = (t, n) => !yt(e, t, n) || e.opaque[n * e.w + t] === 1, l = (t, n, u, d, f, p, m) => {
		if (n < u) return;
		let h = 0;
		for (let g = t; g <= o; g++) {
			let t = !1;
			for (let _ = -g, v = -g; _ <= 0; _++) {
				let y = (_ - .5) / (v + .5), b = (_ + .5) / (v - .5);
				if (n < b) continue;
				if (u > y) break;
				let x = i + _ * d + v * f, S = a + _ * p + v * m;
				_ * _ + v * v <= s && yt(e, x, S) && (r[S * e.w + x] = 1), t ? c(x, S) ? h = b : (t = !1, n = h) : c(x, S) && g < o && (t = !0, l(g + 1, n, y, d, f, p, m), h = b);
			}
			if (t) break;
		}
	};
	for (let [e, t, n, r] of Cn) l(1, 1, 0, e, t, n, r);
	return r;
}
// src/shared/algo/path.ts
var Tn = 65536, En = new Ut(1024), Dn = /* @__PURE__ */ new Float64Array(), On = /* @__PURE__ */ new Int32Array(), kn = /* @__PURE__ */ new Uint32Array(), An = /* @__PURE__ */ new Uint32Array(), jn = 0;
function Mn(e) {
	Dn.length < e && (Dn = new Float64Array(e), On = new Int32Array(e), kn = new Uint32Array(e), An = new Uint32Array(e), jn = 0), jn = jn + 1 >>> 0, jn === 0 && (kn.fill(0), An.fill(0), jn = 1);
}
function Nn(e, t, n, r = Tn) {
	let { w: i, h: a, diag: o, cut: s } = e, c = i * a, l = {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	};
	if (!t.length || !n.length) return l;
	Mn(c);
	let u = Dn, d = On, f = kn, p = An, m = jn, h = n.map((e) => e % i), g = n.map((e) => (e - e % i) / i), _ = new Set(n), v = e.minCost > 0 ? e.minCost : 1, y = (e) => {
		let t = e % i, n = (e - t) / i, r = Infinity;
		for (let e = 0; e < h.length; e++) {
			let i = Math.abs(t - h[e]), a = Math.abs(n - g[e]), s = o ? i + a + (Math.SQRT2 - 2) * Math.min(i, a) : i + a;
			s < r && (r = s);
		}
		return r * v;
	};
	En.clear();
	for (let e of t) e < 0 || e >= c || (u[e] = 0, d[e] = -1, f[e] = m, En.push(e, y(e)));
	let b = 0, x = -1;
	for (; En.size && b < r;) {
		let t = En.pop();
		if (p[t] === m) continue;
		if (p[t] = m, b++, _.has(t)) {
			x = t;
			break;
		}
		let n = t % i, r = (t - n) / i, c = u[t], l = o ? 8 : 4;
		for (let o = 0; o < l; o++) {
			let l = n + Pn[o], h = r + Fn[o];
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
			(f[g] !== m || v < u[g]) && (f[g] = m, u[g] = v, d[g] = t, En.push(g, v + y(g) * 1.0000001));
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
var Pn = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], Fn = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function In(e) {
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
function Ln(e, t) {
	return yt(e, t[0], t[1]) ? t[1] * e.w + t[0] : -1;
}
function Rn(e, t, n, r = Tn) {
	let i = Ln(e, t), a = n.map((t) => Ln(e, t)).filter((t) => t >= 0 && e.cost[t] !== Infinity);
	return i < 0 ? {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	} : Nn(In(e), [i], a, r);
}
function zn(e, t) {
	if (t.length < 3) return t.slice();
	let n = [t[0]], r = t[0];
	for (let i = 2; i < t.length; i++) Sn(e, Dt(e, r), Dt(e, t[i]), "walk") || (r = t[i - 1], n.push(r));
	return n.push(t[t.length - 1]), n;
}
function Bn(e, t, n = Infinity) {
	let r = e.w * e.h, i = new Float64Array(r).fill(Infinity), a = new Ut(256);
	for (let n of t) {
		let t = Ln(e, n);
		t < 0 || e.cost[t] === Infinity || (i[t] = 0, a.push(t, 0));
	}
	for (; a.size;) {
		let t = a.peekPriority(), r = a.pop();
		t > i[r] || wt(e, r, (e, r) => {
			let o = t + r;
			o <= n && o < i[e] && (i[e] = o, a.push(e, o));
		});
	}
	return i;
}
var Vn = /* @__PURE__ */ new Map(), Hn = 8;
function Un(e, t) {
	let n = `${e.key}|${t.map((e) => e.join(",")).join(";")}`, r = Vn.get(n);
	return r ? (Vn.delete(n), Vn.set(n, r), r) : (r = Bn(e, t), Vn.set(n, r), Vn.size > Hn && Vn.delete(Vn.keys().next().value), r);
}
function Wn(e, t, n, r = !1) {
	let i = Ln(e, n);
	if (i < 0 || !Number.isFinite(t[i]) || !r && t[i] === 0) return n;
	let a = i, o = r ? -t[i] : t[i], s = Infinity;
	return wt(e, i, (e, n) => {
		let c = t[e];
		if (!Number.isFinite(c)) return;
		let l = r ? -c : c;
		(l < o - 1e-9 || a !== i && Math.abs(l - o) <= 1e-9 && n < s) && (a = e, o = l, s = n);
	}), Dt(e, a);
}
function Gn(e, t, n) {
	let r = Bn(e, [t], n), i = [];
	for (let t = 0; t < r.length; t++) if (r[t] !== Infinity) {
		let [n, a] = Dt(e, t);
		i.push([
			n,
			a,
			Math.round(r[t] * 1e3) / 1e3
		]);
	}
	return i;
}
// src/shared/algo/rng.ts
var Kn = class {
	constructor(e) {
		this.seed = qn(e);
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
function qn(e) {
	if (typeof e == "string") {
		let t = 2166136261;
		for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
		return t >>> 0;
	}
	let t = Number(e);
	return Number.isFinite(t) ? t >>> 0 : 0;
}
// src/shared/algo/board.ts
var Jn = [
	[1, 0],
	[0, 1],
	[1, 1],
	[1, -1]
];
function Yn(e, t, n, r = {}) {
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
	for (let e = 0; e < a; e++) for (let t = 0; t < o; t++) for (let [n, r] of Jn) {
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
function Xn(e, t = e.cells) {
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
function Zn(e, t, n) {
	let r = t[n], i = n % e.w, a = (n - i) / e.w;
	for (let [n, o] of Jn) {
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
function Qn(e, t = e.cells) {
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
function $n(e, t, n) {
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
var er = 1e9;
function tr(e, t = 12, n = 40) {
	let r = e.cells.slice(), i = performance.now(), a = 0, o = !1, s = /* @__PURE__ */ new Map(), c = (t, l, u, d, f) => {
		if (!(++a & 63) && performance.now() - i > n && (o = !0), o) return 0;
		let p = Qn(e, r);
		if (!p.length) return 0;
		if (l === 0) return $n(e, r, t);
		let m = l > 2 ? r.join("") + t : "";
		if (m) {
			let e = s.get(m);
			if (e && e.d >= l) return e.v;
		}
		let h = -Infinity;
		for (let n of p) {
			r[n] = t;
			let i = Zn(e, r, n) ? er - f : -c(3 - t, l - 1, -d, -u, f + 1);
			if (r[n] = 0, o) return 0;
			if (i > h && (h = i), i > u && (u = i), u >= d) break;
		}
		return m && s.size < 2e5 && s.set(m, {
			d: l,
			v: h
		}), h;
	}, l = Qn(e, r);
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
		let n = Zn(e, r, t);
		if (r[t] = 0, n) return {
			move: t,
			score: er,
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
function nr(e, t, n = 3e3, r = 40) {
	let i = Qn(e), a = (t, n, r, i, a) => ({
		move: t,
		parent: n,
		kids: [],
		untried: a ? [] : Qn(e, i),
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
			n = i, l[n.move] = n.who, Zn(e, l, n.move) && (r = n.who);
		}
		if (!r && n.untried.length) {
			let i = t.int(n.untried.length), o = n.untried[i];
			n.untried[i] = n.untried[n.untried.length - 1], n.untried.pop();
			let s = 3 - n.who;
			l[o] = s;
			let c = Zn(e, l, o), u = a(o, n, s, l, c);
			n.kids.push(u), n = u, c && (r = s);
		}
		let i = 3 - n.who;
		if (!r) {
			if (e.gravity) for (; !r;) {
				let n = Qn(e, l);
				if (!n.length) break;
				let a = n[t.int(n.length)];
				l[a] = i, Zn(e, l, a) && (r = i), i = 3 - i;
			}
			else {
				let n = 0;
				for (let e = 0; e < l.length; e++) l[e] || (u[n++] = e);
				for (; !r && n;) {
					let a = t.int(n), o = u[a];
					u[a] = u[--n], l[o] = i, Zn(e, l, o) && (r = i), i = 3 - i;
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
function rr(e, t, n, r, i = 0, a = "euclid") {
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
function ir(e) {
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
function ar(e) {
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
function or(e, t) {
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
var sr = [
	1,
	0,
	-1,
	0
], cr = [
	0,
	1,
	0,
	-1
];
function lr(e, t, n, r, i = {}) {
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
			let c = t + sr[r], u = e + cr[r];
			i.wrapSample && (c = (c + o) % o, u = (u + a) % a), u < 0 || u >= a || c < 0 || c >= s[u].length || (f[r][n] |= 1 << l.get(s[u][c]));
		}
	}
	let p = d === 32 ? 4294967295 : (1 << d) - 1, m = u.map((e) => Math.log(e)), h = t * n, g = Math.max(1, Math.min(20, i.tries ?? 8)), _ = (e) => (e -= e >>> 1 & 1431655765, e = (e & 858993459) + (e >>> 2 & 858993459), (e + (e >>> 4) & 252645135) * 16843009 >>> 24);
	for (let e = 0; e < g; e++) {
		let e = new Uint32Array(h).fill(p >>> 0), a = 0, o = 0;
		for (let e = 0; e < d; e++) a += u[e], o += u[e] * m[e];
		let s = new Float64Array(h).fill(a), g = new Float64Array(h).fill(o), v = new Uint8Array(h).fill(d), y = new Float64Array(h);
		for (let e = 0; e < h; e++) y[e] = r.next() * 1e-6;
		let b = [], x = (e) => Math.log(s[e]) - g[e] / s[e] + y[e], S = new Ut(h * 2), ee = !0, te = (t, n) => {
			let r = (e[t] & n) >>> 0;
			if (r === e[t]) return !0;
			for (let n = (e[t] & ~r) >>> 0; n; n &= n - 1) {
				let e = 31 - Math.clz32(n & -n);
				s[t] -= u[e], g[t] -= u[e] * m[e];
			}
			return e[t] = r, v[t] = _(r), r ? (v[t] > 1 && S.push(t, x(t)), b.push(t), !0) : !1;
		}, ne = () => {
			for (; b.length;) {
				let r = b.pop(), a = r % t, o = (r - a) / t;
				for (let s = 0; s < 4; s++) {
					let c = a + sr[s], l = o + cr[s];
					if (i.periodic) c = (c + t) % t, l = (l + n) % n;
					else if (c < 0 || l < 0 || c >= t || l >= n) continue;
					let u = 0, d = e[r];
					for (; d;) {
						let e = 31 - Math.clz32(d & -d);
						u |= f[s][e], d &= d - 1;
					}
					if (!te(l * t + c, u >>> 0)) return !1;
				}
			}
			return !0;
		};
		if (i.fixed && (i.fixed.forEach((e, r) => [...e].forEach((e, i) => {
			if (!ee || r >= n || i >= t || e === "?") return;
			let a = l.get(e);
			ee = a !== void 0 && te(r * t + i, 1 << a);
		})), ee &&= ne(), !ee)) return null;
		for (let e = 0; e < h; e++) v[e] > 1 && S.push(e, x(e));
		for (; ee;) {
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
			ee = te(t, 1 << o) && ne();
		}
		if (ee) {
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
var ur = (e) => Math.round(e * 100) / 100 + 0;
function dr(e, t, n = {}) {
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
	let y = n.scale ?? 1, [b, x] = n.offset ?? [0, 0], S = n.minArea ?? 0, ee = Math.max(0, Math.min(4, Math.floor(n.smooth ?? 2))), te = [];
	for (let e of _) {
		let t = fr(e.map((t, n) => {
			let r = e[(n + 1) % e.length];
			return [(t[0] + r[0]) / 2, (t[1] + r[1]) / 2];
		}));
		if (t.length < 3) continue;
		let n = mr(t);
		if (Math.abs(n) < S) continue;
		let r = t;
		for (let e = 0; e < ee; e++) r = pr(r);
		te.push({
			points: r.map(([e, t]) => [ur(e * y + b), ur(t * y + x)]),
			hole: n < 0,
			depth: 0,
			area: ur(Math.abs(n) * y * y)
		});
	}
	for (let e of te) {
		let t = e.points[0], n = 0;
		for (let r of te) r !== e && r.area > e.area && hr(t, r.points) && n++;
		e.depth = n;
	}
	return te.sort((e, t) => e.depth - t.depth || t.area - e.area);
}
function fr(e) {
	let t = e.length, n = [];
	for (let r = 0; r < t; r++) {
		let i = e[(r - 1 + t) % t], a = e[r], o = e[(r + 1) % t];
		(a[0] - i[0]) * (o[1] - a[1]) - (a[1] - i[1]) * (o[0] - a[0]) !== 0 && n.push(a);
	}
	return n;
}
function pr(e) {
	let t = [], n = e.length;
	for (let r = 0; r < n; r++) {
		let i = e[r], a = e[(r + 1) % n];
		t.push([i[0] * .75 + a[0] * .25, i[1] * .75 + a[1] * .25], [i[0] * .25 + a[0] * .75, i[1] * .25 + a[1] * .75]);
	}
	return t;
}
function mr(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r[0] * i[1] - i[0] * r[1];
	}
	return -t / 2;
}
function hr(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
// src/shared/algo/jsonata.ts
var M = (e) => gt(e), N = (e, t) => Number.isFinite(Number(e)) && e !== null && e !== "" ? Number(e) : t, gr = (e, t) => t.map((t) => Dt(e, t)), _r = (e, t) => {
	let n = _t(e);
	if (!n) throw Error(`${t} : case [x, y] attendue`);
	return n;
}, vr = (e) => Math.round(e * 1e3) / 1e3, yr = (e, t) => e.kind === "rows" ? String(t ?? "").slice(0, 1) || " " : typeof t == "number" ? t : String(t);
function br(e, t, n, r, i) {
	let a = [];
	for (let o = 0; o < n; o++) {
		let n = "";
		for (let a = 0; a < t; a++) n += e[o * t + a] ? r : i;
		a.push(n);
	}
	return a;
}
function xr(e, t, n) {
	let r = j(e, n), i = _t(t);
	if (!(!i || i[0] < 0 || i[1] < 0 || i[0] >= r.w || i[1] >= r.h)) return r.values[r.code[i[1] * r.w + i[0]]];
}
function Sr(e, t, n) {
	let r = j(e), i = /* @__PURE__ */ new Map();
	for (let e of vt(t)) e[0] >= 0 && e[1] >= 0 && e[0] < r.w && e[1] < r.h && i.set(e[1] * r.w + e[0], yr(r, n));
	return Tt(e, r, i);
}
function Cr(e, t) {
	let n = j(e);
	return At(n, yr(n, t));
}
function wr(e, t, n) {
	let r = j(e, n), i = M(n);
	return gr(r, Ot(r, _r(t, "$gridFlood"), {
		diag: !!i.diag,
		match: i.match === "walkable" ? "walkable" : "same",
		max: N(i.max, Infinity)
	}));
}
function Tr(e, t, n, r) {
	let i = j(e, r), a = M(r), o = yr(i, n), s = Ot(i, _r(t, "$gridFill"), {
		diag: !!a.diag,
		match: a.match === "walkable" ? "walkable" : "same",
		max: N(a.max, Infinity)
	});
	return Tt(e, i, new Map(s.map((e) => [e, o])));
}
function Er(e, t) {
	let n = j(e, t), r = M(t), i = r.values == null ? null : (Array.isArray(r.values) ? r.values : n.kind === "rows" ? [...String(r.values)] : [r.values]).map((e) => yr(n, e)), { labels: a, list: o } = kt(n, {
		diag: !!r.diag,
		values: i
	}), s = o.map((e) => ({ ...e }));
	if (r.cells) {
		let e = s.map(() => []);
		for (let t = 0; t < a.length; t++) a[t] >= 0 && e[a[t]].length < 4096 && e[a[t]].push(Dt(n, t));
		s.forEach((t, n) => t.cells = e[n]);
	}
	return s;
}
function Dr(e, t, n, r) {
	let i = j(e, r), a = M(r), o = Rn(i, _r(t, "$gridPath"), vt(n), Math.min(Tn, N(a.maxVisits, Tn))), s = o.found && a.smooth ? zn(i, o.cells) : o.cells;
	return {
		found: o.found,
		path: gr(i, s),
		cost: o.found ? vr(o.cost) : null,
		visited: o.visited
	};
}
function Or(e, t, n) {
	let r = j(e, n), i = Bn(r, vt(t), N(M(n).max, Infinity)), a = [];
	for (let e = 0; e < r.h; e++) {
		let t = [];
		for (let n = 0; n < r.w; n++) {
			let a = i[e * r.w + n];
			t.push(a === Infinity ? -1 : vr(a));
		}
		a.push(t);
	}
	return a;
}
function kr(e, t, n, r) {
	let i = j(e, r);
	return Wn(i, Un(i, vt(n)), _r(t, "$gridNext"), !!M(r).flee);
}
function Ar(e, t, n, r) {
	return Gn(j(e, r), _r(t, "$gridReach"), N(n, 0));
}
function jr(e, t) {
	return xn(_r(e, "$gridLine"), _r(t, "$gridLine"));
}
function Mr(e, t, n, r) {
	return Sn(j(e, r), _r(t, "$gridSight"), _r(n, "$gridSight"), M(r).walk ? "walk" : "see");
}
function Nr(e, t, n, r) {
	let i = j(e, r), a = M(r), o = wn(i, _r(t, "$gridFov"), N(n, 8));
	if (a.as === "mask") {
		let e = String(a.on ?? "1").slice(0, 1) || "1", t = String(a.off ?? "0").slice(0, 1) || "0";
		return Array.isArray(a.into) && a.into.forEach((t, n) => {
			let r = String(t);
			for (let t = 0; t < Math.min(r.length, i.w) && n < i.h; t++) r[t] === e && (o[n * i.w + t] = 1);
		}), br(o, i.w, i.h, e, t);
	}
	let s = [];
	for (let e = 0; e < o.length; e++) o[e] && s.push(Dt(i, e));
	return s;
}
function Pr(e, t, n) {
	let r = j(e), i = M(n), a = i.ignore == null ? [] : (Array.isArray(i.ignore) ? i.ignore : r.kind === "rows" ? [...String(i.ignore)] : [i.ignore]).map((e) => yr(r, e));
	return jt(r, N(t, 3), {
		diag: !!i.diag,
		ignore: a
	});
}
function Fr(e, t, n, r) {
	let i = j(e, r), a = n === "up" || n === "left" || n === "right" ? n : "down", o = Mt(i, yr(i, t), a);
	return o ? Et(i, o) : e;
}
function Ir(e, t, n) {
	let r = j(e), i = M(n), a = yr(r, i.alive ?? (r.kind === "rows" ? "#" : 1)), o = yr(r, i.dead ?? (r.kind === "rows" ? "." : 0)), s = r.values.indexOf(a), c = new Uint8Array(r.w * r.h);
	for (let e = 0; e < c.length; e++) c[e] = +(r.code[e] === s);
	let l = Nt(typeof t == "string" && t ? t : "B3/S23"), u = Math.max(1, Math.min(64, Math.floor(N(i.steps, 1))));
	for (let e = 0; e < u; e++) c = Pt(c, r.w, r.h, l, !!i.wrap, i.edge === "alive");
	return Et(r, c, [o, a]);
}
function Lr(e, t) {
	let n = M(t), r = j(e, t), i;
	if (n.values == null) i = (e) => r.cost[e] === Infinity;
	else {
		let e = (Array.isArray(n.values) ? n.values : r.kind === "rows" ? [...String(n.values)] : [n.values]).map((e) => yr(r, e)), t = new Set(e.map((e) => r.values.indexOf(e)).filter((e) => e >= 0));
		i = (e) => t.has(r.code[e]);
	}
	let a = Array.isArray(n.offset) ? [N(n.offset[0], 0), N(n.offset[1], 0)] : void 0, o = dr(r, i, {
		border: n.border === "fill" ? "fill" : "empty",
		smooth: N(n.smooth, 2),
		scale: N(n.scale, 1),
		offset: a,
		minArea: N(n.minArea, 0)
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
			z: N(s.z, 0) + e.depth
		};
		return s.stroke && (n.stroke = s.stroke), s.line != null && (n.line = s.line), s.layer && (n.layer = s.layer), n;
	});
}
function Rr(e, t, n, r) {
	return br(e, t, n, String(r.floor ?? ".").slice(0, 1) || ".", String(r.wall ?? "#").slice(0, 1) || "#");
}
function zr(e, t, n, r) {
	let i = M(r), a = [
		"backtracker",
		"prim",
		"kruskal",
		"wilson"
	].includes(String(i.algo)) ? i.algo : "backtracker", o = It(e, t, new Kn(n), a);
	return Rr(o.open, o.w, o.h, i);
}
function Br(e, t, n, r) {
	let i = M(r), a = Math.max(1, Math.min(256, Math.floor(N(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(N(t, 1))));
	return Rr(Lt(a, o, new Kn(n), N(i.fill, .45), N(i.steps, 4), typeof i.rule == "string" ? i.rule : void 0, i.keep !== "all"), a, o, i);
}
function Vr(e, t, n, r) {
	let i = M(r), a = Rt(e, t, new Kn(n), {
		min: N(i.min, 4),
		max: N(i.max, 10),
		depth: N(i.depth, 4)
	});
	return {
		rows: Rr(a.floor, a.w, a.h, i),
		rooms: a.rooms
	};
}
function Hr(e, t, n, r, i) {
	return zt(e, t, n, new Kn(r), N(M(i).max, 2e3));
}
function Ur(e, n, i) {
	let o = M(i), s = new Kn(o.seed ?? 0).next() * 1e3, c = N(o.scale, 1), l = Math.max(1, Math.min(8, Math.floor(N(o.octaves, 4)))), u = N(e, 0) * c + s, d = N(n, 0) * c - s * .7;
	return vr(o.kind === "ridge" ? r(u, d, l) : o.kind === "warp" ? t(u, d, N(o.warp, .8), l) : a(u, d, s * .37, l));
}
function Wr(e, t, n) {
	let r = M(n), i = Math.max(1, Math.min(256, Math.floor(N(e, 1)))), a = Math.max(1, Math.min(256, Math.floor(N(t, 1)))), o = N(r.scale, .1), s = Array.isArray(r.levels) ? r.levels.filter(Array.isArray).map((e) => [N(e[0], Infinity), String(e[1] ?? "?").slice(0, 1)]) : null, c = {
		...r,
		scale: o
	}, l = [];
	for (let e = 0; e < a; e++) if (s) {
		let t = "";
		for (let n = 0; n < i; n++) {
			let r = Ur(n, e, c), i = s.find(([e]) => r < e) ?? s[s.length - 1];
			t += i ? i[1] : "?";
		}
		l.push(t);
	} else {
		let t = [];
		for (let n = 0; n < i; n++) t.push(Ur(n, e, c));
		l.push(t);
	}
	return l;
}
function Gr(e, t, n, r, i) {
	if (!Array.isArray(e) || !e.length) throw Error("$genWfc : exemple attendu (lignes de texte)");
	let a = M(i), o = Math.max(1, Math.min(128, Math.floor(N(t, 1)))), s = Math.max(1, Math.min(128, Math.floor(N(n, 1)))), c = Array.isArray(a.fixed) ? a.fixed.map(String) : void 0, l = lr(e.map(String), o, s, new Kn(r), {
		periodic: !!a.periodic,
		wrapSample: !!a.wrapSample,
		fixed: c,
		tries: N(a.tries, 8)
	});
	if (!l) throw Error(c ? "$genWfc : cases imposées incompatibles avec l'exemple" : "$genWfc : pas de solution trouvée (autre graine, exemple plus riche)");
	return l;
}
function Kr(e, t, n, r) {
	let i = M(r), a = Math.max(1, Math.min(256, Math.floor(N(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(N(t, 1)))), s = rr(a, o, new Kn(n), N(i.count, 8), N(i.relax, 0), i.metric === "manhattan" ? "manhattan" : "euclid"), c = [...String(i.values ?? "abcdefghijklmnopqrstuvwxyz")], l = [];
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
function qr(e, t) {
	if (!Array.isArray(e)) throw Error(`${t} : liste de points [x, y] attendue`);
	return e.map((e) => {
		let t = Array.isArray(e) ? e : [e?.x, e?.y];
		return [N(t[0], 0), N(t[1], 0)];
	});
}
function Jr(e) {
	let t = ir(qr(e, "$delaunay"));
	return {
		triangles: t,
		edges: ar(t)
	};
}
function Yr(e) {
	let t = qr(e, "$mst");
	if (t.length < 2) return [];
	let n = t.length === 2 ? [[0, 1]] : ar(ir(t));
	if (!n.length) {
		let e = t.map((e, t) => t).sort((e, n) => t[e][0] - t[n][0] || t[e][1] - t[n][1]);
		n = e.slice(1).map((t, n) => [e[n], t]);
	}
	let r = n.map(([e, n]) => [
		e,
		n,
		Math.hypot(t[e][0] - t[n][0], t[e][1] - t[n][1])
	]);
	return or(t.length, r).map(([e, t, n]) => [
		e,
		t,
		vr(n)
	]);
}
function Xr(e) {
	return {
		n: e.n == null ? void 0 : N(e.n, 3),
		gravity: !!e.gravity,
		empty: typeof e.empty == "string" ? e.empty : void 0
	};
}
var Zr = (e, t) => [t % e.w, Math.floor(t / e.w)];
function Qr(e, t) {
	let n = typeof t.empty == "string" ? t.empty.slice(0, 1) : ".";
	for (let t of Array.isArray(e) ? e : []) for (let e of String(t)) if (e !== n) return e;
	return "x";
}
function $r(e, t) {
	let n = M(t), r = Yn(e, Qr(e, n), void 0, Xr(n)), i = Xn(r);
	return {
		winner: i.who ? r.chars[i.who] : null,
		line: i.line.map((e) => Zr(r, e)),
		draw: !i.who && !Qn(r).length
	};
}
function ei(e, t) {
	let n = M(t), r = Yn(e, Qr(e, n), void 0, Xr(n));
	return Xn(r).who ? [] : Qn(r).map((e) => Zr(r, e));
}
function ti(e, t, n, r) {
	let i = M(r), a = String(n ?? "x").slice(0, 1), o = Yn(e, a, void 0, Xr(i)), s = N(Array.isArray(t) ? t[0] : t, -1), c = -1;
	if (o.gravity) {
		for (let e = o.h - 1; e >= 0; e--) if (s >= 0 && s < o.w && !o.cells[e * o.w + s]) {
			c = e * o.w + s;
			break;
		}
	} else {
		let e = _t(t);
		e && e[0] >= 0 && e[1] >= 0 && e[0] < o.w && e[1] < o.h && !o.cells[e[1] * o.w + e[0]] && (c = e[1] * o.w + e[0]);
	}
	return c < 0 ? e : Tt(e, j(e), /* @__PURE__ */ new Map([[c, a]]));
}
function ni(e, t, n) {
	let r = M(n), i = Yn(e, String(t ?? "x").slice(0, 1), typeof r.opponent == "string" ? r.opponent : void 0, Xr(r));
	if (Xn(i).who) return null;
	let a = Qn(i);
	if (!a.length) return null;
	let o = Math.max(1, Math.min(200, N(r.ms, 40))), s;
	if (r.algo === "mcts") {
		let e = i.cells, t = -1;
		for (let n of [1, 2]) {
			for (let r of a) {
				e[r] = n;
				let a = Xn(i, e).who === n;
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
		} : nr(i, new Kn(r.seed ?? 1), Math.max(1, Math.min(1e5, N(r.iterations, 3e3))), o);
	} else s = tr(i, Math.max(1, Math.min(20, N(r.depth, 12))), o);
	if (s.move < 0) return null;
	let c = Math.abs(s.score) >= 1e8 ? s.score > 0 ? "win" : "loss" : vr(s.score);
	return {
		move: Zr(i, s.move),
		column: s.move % i.w,
		score: c,
		depth: s.depth,
		nodes: s.nodes
	};
}
function ri(e, t) {
	let n = new Kn(t), r = Array.isArray(e) ? e.slice() : [];
	return Bt(r, n), {
		value: r,
		seed: n.seed
	};
}
function ii(e, t, n) {
	let r = new Kn(t), i = Array.isArray(e) ? e : [];
	if (!i.length) return {
		value: null,
		index: -1,
		seed: r.seed
	};
	let a;
	return a = Array.isArray(n) ? Vt(i.map((e, t) => N(n[t], 0)), r) : typeof n == "string" ? Vt(i.map((e) => N(e?.[n], 0)), r) : r.int(i.length), {
		value: a >= 0 ? i[a] : null,
		index: a,
		seed: r.seed
	};
}
function ai(e, t, n) {
	let r = new Kn(n), i = Array.isArray(e) ? e.slice() : [];
	return i.length || (i = Bt(Array.isArray(t) ? t.slice() : [], r)), {
		value: i.length ? i.shift() : null,
		bag: i,
		seed: r.seed
	};
}
function oi(e, t) {
	let n = new Kn(t);
	return {
		...Ht(String(e ?? ""), n),
		seed: n.seed
	};
}
var si = (e, t) => _r(e, t);
function ci(e, t) {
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
function li(e) {
	let t = (t, n) => e.registerFunction(t, n);
	t("gridGet", xr), t("gridSet", Sr), t("gridFind", Cr), t("gridFlood", wr), t("gridFill", Tr), t("gridRegions", Er), t("gridPath", Dr), t("gridDistance", Or), t("gridNext", kr), t("gridReach", Ar), t("gridLine", jr), t("gridSight", Mr), t("gridFov", Nr), t("gridMatches", Pr), t("gridFall", Fr), t("gridLife", Ir), t("gridContours", Lr), t("overwrite", ci), t("genMaze", zr), t("genCave", Br), t("genDungeon", Vr), t("genPoisson", Hr), t("genNoise", Wr), t("noise", Ur), t("genWfc", Gr), t("genVoronoi", Kr), t("delaunay", Jr), t("mst", Yr), t("boardWinner", $r), t("boardMoves", ei), t("boardPlay", ti), t("boardBest", ni), t("shuffled", ri), t("pick", ii), t("bag", ai), t("roll", oi), t("lerp", (e, t, n) => hn(N(e, 0), N(t, 0), N(n, 0))), t("remap", (e, t, n, r, i, a) => gn(N(e, 0), N(t, 0), N(n, 1), N(r, 0), N(i, 1), !!a)), t("ease", (e, t) => mn(String(e ?? "linear"), N(t, 0))), t("approach", (e, t, n) => _n(N(e, 0), N(t, 0), N(n, 0))), t("angleDelta", (e, t) => vn(N(e, 0), N(t, 0))), t("angleLerp", (e, t, n) => yn(N(e, 0), N(t, 0), N(n, 0))), t("damp", (e, t, n, r, i, a) => bn(N(e, 0), N(t, 0), N(n, 0), N(r, .2), N(i, 1 / 60), N(a, Infinity)));
	let n = Math.PI / 180, r = (e) => Number.isFinite(e) ? Math.round(e * 1e6) / 1e6 + 0 : e;
	t("sin", (e) => r(Math.sin(N(e, 0) * n))), t("cos", (e) => r(Math.cos(N(e, 0) * n))), t("tan", (e) => r(Math.tan(N(e, 0) * n))), t("asin", (e) => r(Math.asin(Math.max(-1, Math.min(1, N(e, 0)))) / n)), t("acos", (e) => r(Math.acos(Math.max(-1, Math.min(1, N(e, 0)))) / n)), t("atan2", (e, t) => r(Math.atan2(N(e, 0), N(t, 0)) / n)), t("polar", (e, t, i, a) => {
		let o = N(e, 0), s = N(t, 0) * n;
		return [r(N(i, 0) + o * Math.cos(s)), r(N(a, 0) + o * Math.sin(s))];
	}), t("fsm", ut), t("hexDistance", (e, t) => Qt(si(e, "$hexDistance"), si(t, "$hexDistance"))), t("hexNeighbors", (e) => $t(si(e, "$hexNeighbors"))), t("hexRing", (e, t) => tn(si(e, "$hexRing"), N(t, 1))), t("hexRange", (e, t) => nn(si(e, "$hexRange"), N(t, 1))), t("hexLine", (e, t) => rn(si(e, "$hexLine"), si(t, "$hexLine"))), t("hexToPixel", (e, t, n) => an(si(e, "$hexToPixel"), N(t, 1), n === "flat" ? "flat" : "pointy").map(vr)), t("hexFromPixel", (e, t, n) => {
		let r = Array.isArray(e) ? e : [0, 0];
		return on([N(r[0], 0), N(r[1], 0)], N(t, 1), n === "flat" ? "flat" : "pointy");
	}), t("graphPath", Jt), t("graphReach", (e, t, n) => Yt(e, t, N(n, Infinity))), t("topoSort", Xt);
}
// src/addons/interactive/helpers.ts
function ui(e) {
	let t = ((Number(e) || 0) >>> 0) + 1831565813 >>> 0, n = t;
	return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), {
		value: ((n ^ n >>> 14) >>> 0) / 4294967296,
		seed: t
	};
}
function di(e, t) {
	let n = ui(e), r = Math.max(1, Math.floor(Number(t) || 1));
	return {
		value: Math.floor(n.value * r),
		seed: n.seed
	};
}
function fi(e, t, n) {
	let r = Number(e), i = Number(t), a = Number(n);
	return Math.min(a, Math.max(i, r));
}
function pi(e) {
	let t = Math.max(0, Math.min(1e4, Math.floor(Number(e) || 0)));
	return Array.from({ length: t }, (e, t) => t);
}
function mi(e, t, n) {
	let r = String(t ?? "").split(".").filter(Boolean);
	if (!r.length) return n;
	let i = (e) => Array.isArray(e) ? e.slice() : e && typeof e == "object" ? { ...e } : e, a = i(e ?? {}), o = a;
	for (let e = 0; e < r.length - 1; e++) {
		let t = r[e], n = o[t];
		o[t] = i(n ?? (/^\d+$/.test(r[e + 1]) ? [] : {})), o = o[t];
	}
	return o[r[r.length - 1]] = n, a;
}
function hi(e, t, n = 0) {
	let r = Math.max(0, Math.min(256, Math.floor(Number(e) || 0))), i = Math.max(0, Math.min(256, Math.floor(Number(t) || 0))), a = Number(n) || 0;
	return Array.from({ length: i }, () => Array.from({ length: r }, () => a));
}
function gi(e) {
	if (!Array.isArray(e) || !e.length) return [];
	let t = e, n = t.length, r = Array.isArray(t[0]) ? t[0].length : 0, i = Array.from({ length: r }, () => Array.from({ length: n }, () => 0));
	for (let e = 0; e < n; e++) {
		let a = t[e];
		if (Array.isArray(a)) for (let t = 0; t < r; t++) i[t][n - 1 - e] = Number(a[t]) || 0;
	}
	return i;
}
function _i(t) {
	t.registerFunction("rand", ui), t.registerFunction("randInt", di), t.registerFunction("clamp", fi), t.registerFunction("range", pi), t.registerFunction("set", mi), t.registerFunction("matrix", hi), t.registerFunction("rotate", gi), li(t), t.registerFunction("mondePlace", i), t.registerFunction("mondeRemove", e), t.registerFunction("mondeParams", n), t.registerFunction("mondeAdd", async (e, t, n) => (await import("./edit-add-C4zb_h2J.js")).mondeAdd(e, t, n)), t.registerFunction("mondeTurn", async (e, t, n, r) => (await import("./edit-add-C4zb_h2J.js")).mondeTurn(e, t, n, r));
}
// src/shared/perf.ts
var vi = /* @__PURE__ */ new Map(), yi = 0;
function bi(e, t) {
	if (yi === 0 || !Number.isFinite(t) || t < 0) return;
	let n = vi.get(e);
	n ? (n.n++, n.sum += t, t > n.max && (n.max = t)) : vi.set(e, {
		n: 1,
		sum: t,
		max: t
	});
}
// src/addons/interactive/store.ts
var xi = "sonic-store", Si = 262144, Ci = 8, wi = 5, Ti = 60, Ei = () => new Promise((e) => {
	if (typeof document > "u" || document.hidden) return e();
	let t = setTimeout(e, 60);
	requestAnimationFrame(() => setTimeout(() => (clearTimeout(t), e())));
}), P = class extends o {
	constructor(...e) {
		super(...e), this.id = "", this.dataProvider = "", this.initial = null, this.reducer = "", this.maxStateBytes = Si, this.budgetMs = Ci, this.history = 0, this.persist = "", this.historySkip = "", this.latest = "", this.pending = "", this.saveTimer = null, this.unwatchWrites = null, this.state = null, this.queue = [], this.evals = 0, this.draining = !1, this.compiled = null, this.historyStack = [], this.lastError = null, this.bootAction = "";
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
		this.unwatchWrites?.(), this.unwatchWrites = null, this.saveTimer && (clearTimeout(this.saveTimer), this.saveTimer = null, this.save()), this.id && ot(this.id), super.disconnectedCallback();
	}
	updated(e) {
		if (e.has("id") || e.has("reducer") || e.has("initial") || e.has("dataProvider")) {
			let t = e.get("id");
			typeof t == "string" && t && t !== this.id && ot(t), this.bootstrap();
		}
	}
	dpId() {
		return (this.dataProvider || this.id || "").trim();
	}
	bootstrap() {
		if (!this.id) return;
		this.compileReducer(), this.state = Ai(this.restore() ?? this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish(), this.watchExternalWrites(), at({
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
				_i(t), t.assign("random", () => {
					throw Error("$random interdit dans un reducer (utiliser $rand)");
				}), t.assign("now", () => {
					throw Error("$now interdit dans un reducer (utiliser $action.t)");
				}), t.assign("shuffle", () => {
					throw Error("$shuffle interdit dans un reducer (utiliser $shuffled(liste, graine))");
				}), this.compiled = t;
			} catch (e) {
				this.fail(Di(e));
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
					e && (y(e, { on: !0 }), await Ei());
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
			this.state = Oi(this.state, v(e));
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
			bi(`store:${this.id || "?"}`, a);
			let o = this.evals++ < wi ? Math.max(this.budgetMs, Ti) : this.budgetMs;
			if (a > o) {
				this.fail(`budget ${o}ms dépassé (${a.toFixed(1)}ms) : action « ${e.type} » ignorée, augmenter budget-ms`);
				return;
			}
			if (i === void 0) return;
			let s = Ai(i);
			if (Mi(s) > this.maxStateBytes) {
				this.fail(`état trop gros (max ${this.maxStateBytes} octets)`);
				return;
			}
			this.history > 0 && !this.skipsHistory(e.type) && (this.historyStack.push(this.state), this.historyStack.length > this.history && this.historyStack.shift()), this.state = s, this.lastError = null, this.publish();
		} catch (e) {
			this.fail(Di(e));
		}
	}
	reset() {
		this.state = Ai(this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish();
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
		A(this.id, e);
	}
	render() {
		return c``;
	}
};
T([f({ type: String })], P.prototype, "id", void 0), T([f({ type: String })], P.prototype, "dataProvider", void 0), T([f({ type: Object })], P.prototype, "initial", void 0), T([f({ type: String })], P.prototype, "reducer", void 0), T([f({
	type: Number,
	attribute: "max-state-bytes"
})], P.prototype, "maxStateBytes", void 0), T([f({
	type: Number,
	attribute: "budget-ms"
})], P.prototype, "budgetMs", void 0), T([f({ type: Number })], P.prototype, "history", void 0), T([f({ type: String })], P.prototype, "persist", void 0), T([f({
	type: String,
	attribute: "history-skip"
})], P.prototype, "historySkip", void 0), T([f({ type: String })], P.prototype, "latest", void 0), T([f({ type: String })], P.prototype, "pending", void 0), T([f({
	type: String,
	attribute: "boot-action"
})], P.prototype, "bootAction", void 0), P = T([d(xi)], P);
function Di(e) {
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
function Oi(e, t) {
	if (!e || typeof e != "object" || Array.isArray(e) || !t || typeof t != "object" || Array.isArray(t)) return e;
	let n = { ...t };
	return delete n.lastError, S() === x.Off ? Ai(n) : JSON.parse(JSON.stringify(n));
}
function ki(e) {
	if (Array.isArray(e)) return !0;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function Ai(e) {
	if (typeof e != "object" || !e) return typeof e == "number" ? Number.isFinite(e) ? e === 0 ? 0 : e : null : e;
	if (Object.isFrozen(e)) return e;
	if (!ki(e)) return Ai(JSON.parse(JSON.stringify(e)));
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) {
		let n = e[t];
		e[t] = n === void 0 || typeof n == "function" || typeof n == "symbol" ? null : Ai(n);
	}
	else {
		let t = e;
		for (let e of Object.keys(t)) {
			let n = t[e];
			n === void 0 || typeof n == "function" || typeof n == "symbol" ? delete t[e] : t[e] = Ai(n);
		}
	}
	return Object.freeze(e);
}
var ji = /* @__PURE__ */ new WeakMap();
function Mi(e) {
	if (e == null) return 4;
	if (typeof e == "string") return JSON.stringify(e).length;
	if (typeof e != "object") return String(JSON.stringify(e)).length;
	let t = ji.get(e);
	if (t !== void 0) return t;
	let n = 2;
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) n += +!!t + Mi(e[t]);
	else {
		let t = !0;
		for (let r of Object.keys(e)) n += +!t + JSON.stringify(r).length + 1 + Mi(e[r]), t = !1;
	}
	return Object.isFrozen(e) && ji.set(e, n), n;
}
// src/addons/interactive/keyboard.ts
var Ni = "sonic-keyboard", Pi = 256, Fi = 6e4;
function Ii(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, Pi)) if (typeof r == "string" && r) n[e] = r;
	else if (r && typeof r == "object" && typeof r.type == "string" && r.type) {
		let { type: t, payload: i } = r;
		n[e] = i === void 0 ? { type: t } : {
			type: t,
			payload: i
		};
	}
	return n;
}
function Li(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, Pi)) {
		if (!Array.isArray(r) || r.length < 2) continue;
		let [t, i] = [Number(r[0]), Number(r[1])];
		Number.isFinite(t) && Number.isFinite(i) && (n[e] = [Math.min(Fi, Math.max(0, t)), Math.min(Fi, Math.max(0, i))]);
	}
	return n;
}
function Ri(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = Ii(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = Li(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	for (let e of ["keyup", "disabled"]) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = De(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var zi = class extends o {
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
			keymap: Ii(this.keymap) ?? {},
			repeat: Li(this.repeat) ?? {},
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
			t && this.unsubs.push(C(t, (t) => {
				let { settings: n, invalid: r } = Ri(t);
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
		}, n === "repeat" && this.publish(), this.target && A(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return this.scope === "focus" ? c`<slot></slot>` : c``;
	}
};
T([f({ type: String })], zi.prototype, "target", void 0), T([f({ type: Object })], zi.prototype, "keymap", void 0), T([f({ type: String })], zi.prototype, "scope", void 0), T([f({ type: Object })], zi.prototype, "repeat", void 0), T([f({ type: Boolean })], zi.prototype, "keyup", void 0), T([f({
	type: Boolean,
	attribute: "dispatch-event"
})], zi.prototype, "dispatchEventFlag", void 0), T([f({ type: Boolean })], zi.prototype, "disabled", void 0), T([f({ type: String })], zi.prototype, "control", void 0), T([f({ type: String })], zi.prototype, "params", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], zi.prototype, "outDataProvider", void 0), zi = T([d(Ni)], zi);
// src/shared/device/rumble.ts
var Bi = (e, t) => {
	let n = Number(e);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : t;
};
function Vi(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.duration ?? t.ms), r = t.pad, i = r == null || r === "" ? void 0 : Number(r);
	return {
		duration: Number.isFinite(n) && n > 0 ? Math.min(5e3, Math.round(n)) : 200,
		strong: Bi(t.strong, .8),
		weak: Bi(t.weak, .5),
		pad: i !== void 0 && Number.isInteger(i) && i >= 0 ? i : void 0
	};
}
function Hi(e) {
	let t = e;
	if (!t) return !1;
	let n = t.vibrationActuator;
	return n && typeof n.playEffect == "function" ? !Array.isArray(n.effects) || n.effects.includes("dual-rumble") : typeof t.hapticActuators?.[0]?.pulse == "function";
}
async function Ui(e, t) {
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
async function Wi(e) {
	let t = e, n = t.vibrationActuator;
	try {
		n && typeof n.reset == "function" ? await n.reset() : typeof t.hapticActuators?.[0]?.pulse == "function" && await t.hapticActuators[0].pulse(0, 1);
	} catch {}
}
function Gi(e) {
	return e === void 0 ? "Aucune manette visible : appuyer sur un de ses boutons pour la montrer au navigateur." : `Aucune manette n° ${e} : appuyer sur un de ses boutons pour la montrer au navigateur.`;
}
var Ki = class {
	constructor(e) {
		this.onChange = e, this.seq = 0, this.running = 0;
	}
	get active() {
		return this.running > 0;
	}
	async play(e, t) {
		let n = ++this.seq, r = e.map((e) => Ui(e, t));
		this.running = e.length, this.onChange();
		let i = await Promise.allSettled(r);
		n === this.seq && (this.running = 0, this.onChange());
		let a = i.find((e) => e.status === "rejected");
		if (a) throw a.reason;
	}
	async stop(e) {
		this.seq++, await Promise.all(e.map((e) => Wi(e))), this.running = 0, this.onChange();
	}
	reset() {
		this.seq++, this.running = 0;
	}
}, qi = "sonic-gamepad";
function Ji(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.deadzone !== void 0 && t.deadzone !== null && t.deadzone !== "") {
		let e = typeof t.deadzone == "boolean" ? void 0 : w(t.deadzone, 0, .95);
		e === void 0 ? r.push("deadzone") : n.deadzone = e;
	}
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = Ii(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = Li(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	return {
		settings: n,
		invalid: r
	};
}
var Yi = {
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
}, Xi = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.keymap = {
			"dpad-left": "left",
			"dpad-right": "right",
			"dpad-up": "rotate",
			"dpad-down": "soft-drop",
			a: "rotate",
			b: "drop",
			start: "pause"
		}, this.deadzone = .25, this.repeat = {}, this.dataProvider = "", this.outDataProvider = "", this.params = "", this.dispatchEventFlag = !1, this.control = "", this.connected = !1, this.raf = 0, this.prev = /* @__PURE__ */ new Map(), this.heldTimers = /* @__PURE__ */ new Map(), this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.published = "", this.unlistenControl = null, this.rumbleTrigger = new Ee(), this.stopTrigger = new Ee(), this.rumbleError = null, this.rumbles = new Ki(() => this.publishStatus()), this.onConnect = () => this.scan(), this.onDisconnect = () => this.scan();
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
		e && (this.unlistenParams = C(e, (e) => {
			let { settings: t, invalid: n } = Ji(e);
			this.live = t, this.liveInvalid = n, this.publishStatus();
		}));
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, this.rumbleTrigger.reset(), this.stopTrigger.reset();
		let e = this.control.trim();
		e && (this.unlistenControl = C(e, (e) => {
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
		let t = Vi(e), n = t.pad ?? 0, r = typeof navigator.getGamepads == "function" ? this.padAt(n) : void 0;
		if (!r) return this.rumbleFailed(Gi(n));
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
			keymap: Ii(this.keymap) ?? {},
			repeat: Li(this.repeat) ?? {},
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
				supported: Hi(i),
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
			let n = Yi[r];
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
		t && (n.repeat = !0), this.target && A(this.target, n), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: n,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return c``;
	}
};
T([f({ type: String })], Xi.prototype, "target", void 0), T([f({ type: Object })], Xi.prototype, "keymap", void 0), T([f({ type: Number })], Xi.prototype, "deadzone", void 0), T([f({ type: Object })], Xi.prototype, "repeat", void 0), T([f({ type: String })], Xi.prototype, "dataProvider", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], Xi.prototype, "outDataProvider", void 0), T([f({ type: String })], Xi.prototype, "params", void 0), T([f({
	type: Boolean,
	attribute: "dispatch-event"
})], Xi.prototype, "dispatchEventFlag", void 0), T([f({ type: String })], Xi.prototype, "control", void 0), T([m()], Xi.prototype, "connected", void 0), Xi = T([d(qi)], Xi);
var F = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t, Zi = (e) => Math.min(1, Math.max(0, e));
function Qi(e, t, n, r) {
	return {
		x: F(e),
		y: F(t),
		nx: F(n ? Zi(e / n) : 0, 4),
		ny: F(r ? Zi(t / r) : 0, 4)
	};
}
var $i = 100, ea = {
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
function ta(e) {
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e < -Math.PI;) e += 2 * Math.PI;
	return e;
}
var na = class {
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
		}, this.multi = !1, this.moved = !1, this.longFired = !1, this.panned = !1, this.lastTap = -Infinity, this.base = null, this.dragging = !1, this.dragDone = !1, this.lastDragMove = -Infinity, this.pendingDrag = null, this.samples = [], this.dragInfo = { ...ea }, this.lastOpts = null, this.scale = 1, this.rotation = 0;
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
			x: F(e),
			y: F(t),
			u: F(n.width ? e / n.width : 0, 4),
			v: F(n.height ? t / n.height : 0, 4)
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
					cx: F(e.x),
					cy: F(e.y)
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
				let t = this.base.scale * (e.d / this.base.d), n = this.base.rotation + ta(e.a - this.base.a), a = t / this.scale, o = n - this.rotation;
				this.scale = t, this.rotation = n, (a !== 1 || o !== 0) && r.push({
					type: "pinch",
					payload: {
						scale: F(t, 4),
						dScale: F(a, 5),
						rotation: F(n, 4),
						dRotation: F(o, 5),
						cx: F(i.x),
						cy: F(i.y)
					}
				});
			}
		}
		let a = i.x - this.lastCentroid.x, o = i.y - this.lastCentroid.y;
		return this.lastCentroid = i, this.total.dx += a, this.total.dy += o, (Math.hypot(e.x - this.start.x, e.y - this.start.y) > 10 || this.multi) && (this.moved = !0), t.pan && (a !== 0 || o !== 0) && (this.panned = !0, r.push({
			type: "pan",
			payload: {
				dx: F(a),
				dy: F(o),
				x: F(i.x),
				y: F(i.y)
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
			vx: F((n.x - t.x) / r * 1e3),
			vy: F((n.y - t.y) / r * 1e3)
		};
	}
	sample(e) {
		for (this.samples.push({
			x: e.x,
			y: e.y,
			t: e.t
		}); this.samples.length > 2 && e.t - this.samples[0].t > $i;) this.samples.shift();
	}
	dragPayload(e, t, n) {
		let r = this.velocity(), i = {
			...Qi(e, t, n.width, n.height),
			dx: F(e - this.start.x),
			dy: F(t - this.start.y),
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
				payload: Qi(this.start.x, this.start.y, t.width, t.height)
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
		n && (this.sample(n), (this.dragInfo.x !== F(n.x) || this.dragInfo.y !== F(n.y)) && (this.pendingDrag = this.dragPayload(n.x, n.y, e))), this.pendingDrag && r.push({
			type: "drag:move",
			payload: this.pendingDrag
		}), this.pendingDrag = null, this.dragging = !1, this.dragDone = !0;
		let i = {
			...this.dragInfo,
			start: Qi(this.start.x, this.start.y, e.width, e.height)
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
				scale: F(this.scale, 4),
				rotation: F(this.rotation, 4)
			}
		}), this.base = null) : t.pinch && this.pointers.size >= 2 && this.rebase(), this.pointers.size > 0) return this.lastCentroid = this.centroid(), r;
		let i = e.x - this.start.x, a = e.y - this.start.y, o = Math.hypot(i, a), s = Math.max(1, e.t - this.start.t);
		t.pan && this.panned && r.push({
			type: "pan-end",
			payload: {
				dx: F(this.total.dx),
				dy: F(this.total.dy),
				vx: F(this.total.dx / s * 1e3),
				vy: F(this.total.dy / s * 1e3)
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
				let n = Math.abs(i) > Math.abs(a) ? i > 0 ? "swipe-right" : "swipe-left" : a > 0 ? "swipe-down" : "swipe-up", o = Qi(this.start.x, this.start.y, t.width, t.height);
				r.push({
					type: n,
					payload: {
						...o,
						dx: F(i),
						dy: F(a),
						start: o,
						end: Qi(e.x, e.y, t.width, t.height)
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
				scale: F(this.scale, 4),
				dScale: F(r, 5),
				rotation: F(this.rotation, 4),
				dRotation: 0,
				cx: F(t),
				cy: F(n)
			}
		};
	}
	cancel(e) {
		let t = [], n = e ?? this.lastOpts;
		return this.dragging && n && t.push(...this.endDrag(n, !0)), this.dragging = !1, this.base && t.push({
			type: "pinch-end",
			payload: {
				scale: F(this.scale, 4),
				rotation: F(this.rotation, 4)
			}
		}), this.pointers.clear(), this.base = null, t;
	}
	state() {
		let e = this.centroid();
		return {
			active: this.active,
			pointers: this.pointers.size,
			scale: F(this.scale, 4),
			rotation: F(this.rotation, 4),
			panX: F(this.total.dx),
			panY: F(this.total.dy),
			x: F(e.x),
			y: F(e.y),
			drag: { ...this.dragInfo }
		};
	}
};
function ra(e) {
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		if (e && e.type === n.type && n.payload && e.payload) {
			if (n.type === "pan") {
				e.payload = {
					...n.payload,
					dx: F(Number(e.payload.dx) + Number(n.payload.dx)),
					dy: F(Number(e.payload.dy) + Number(n.payload.dy))
				};
				continue;
			}
			if (n.type === "pinch") {
				e.payload = {
					...n.payload,
					dScale: F(Number(e.payload.dScale) * Number(n.payload.dScale), 5),
					dRotation: F(Number(e.payload.dRotation) + Number(n.payload.dRotation), 5)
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
var ia = /* @__PURE__ */ new Set([
	"pan",
	"pinch",
	"drag",
	"drag:move"
]), aa = "sonic-gesture", oa = [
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
], sa = [
	"drag",
	"pan",
	"pinch",
	"wheel",
	"press",
	"dragEvents"
], ca = /* @__PURE__ */ new Set([
	"tap",
	"double-tap",
	"long-press"
]);
function la(e) {
	if (!ca.has(e.type) || !e.payload || "nx" in e.payload) return e;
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
var ua = /* @__PURE__ */ new Set([
	"pan",
	"pan-end",
	"pinch-start",
	"pinch",
	"pinch-end"
]);
function da(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let [e, i, a] of oa) {
		let o = t[e];
		if (o == null || o === "") continue;
		let s = typeof o == "boolean" ? void 0 : w(o, i, a);
		s === void 0 ? r.push(e) : n[e] = s;
	}
	for (let e of sa) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = De(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var I = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.swipeThreshold = 40, this.longPressMs = 450, this.doubleTapMs = 280, this.drag = !1, this.pan = !1, this.pinch = !1, this.wheel = !1, this.press = !1, this.dragEvents = !1, this.rate = 30, this.scrollAxis = "", this.passthrough = !1, this.stateProvider = "", this.dispatchEventFlag = !1, this.params = "", this.live = {}, this.unlistenParams = null, this.tracker = new na(), this.longTimer = null, this.queue = [], this.frame = null, this.pressed = /* @__PURE__ */ new Set(), this.onDown = (e) => {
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
		e && (this.unlistenParams = C(e, (e) => {
			this.live = da(e).settings;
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
			let e = la(t);
			ia.has(e.type) ? (this.queue.push(e), this.frame ??= requestAnimationFrame(() => this.flush())) : (this.flush(), this.emit(e), this.publishState());
		}
	}
	passthroughFilter(e) {
		this.tracker.size >= 2 && (this.multi = !0);
		let t = e.filter((e) => {
			let t = e.payload;
			return e.type === "pinch" && t?.source === "wheel" || this.multi && ua.has(e.type);
		});
		return this.tracker.size === 0 && (this.multi = !1), t;
	}
	flush() {
		if (this.frame != null && (cancelAnimationFrame(this.frame), this.frame = null), !this.queue.length) return;
		let e = ra(this.queue);
		this.queue = [];
		for (let t of e) this.emit(t);
		this.publishState();
	}
	publishState() {
		this.stateProvider && y(this.stateProvider, this.tracker.state());
	}
	emit(e) {
		this.target && A(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
T([f({ type: String })], I.prototype, "target", void 0), T([f({
	type: Number,
	attribute: "swipe-threshold"
})], I.prototype, "swipeThreshold", void 0), T([f({
	type: Number,
	attribute: "long-press-ms"
})], I.prototype, "longPressMs", void 0), T([f({
	type: Number,
	attribute: "double-tap-ms"
})], I.prototype, "doubleTapMs", void 0), T([f({ type: Boolean })], I.prototype, "drag", void 0), T([f({ type: Boolean })], I.prototype, "pan", void 0), T([f({ type: Boolean })], I.prototype, "pinch", void 0), T([f({ type: Boolean })], I.prototype, "wheel", void 0), T([f({ type: Boolean })], I.prototype, "press", void 0), T([f({
	type: Boolean,
	attribute: "drag-events"
})], I.prototype, "dragEvents", void 0), T([f({ type: Number })], I.prototype, "rate", void 0), T([f({
	type: String,
	reflect: !0,
	attribute: "scroll"
})], I.prototype, "scrollAxis", void 0), T([f({ type: Boolean })], I.prototype, "passthrough", void 0), T([f({
	type: String,
	attribute: "state-provider"
})], I.prototype, "stateProvider", void 0), T([f({
	type: Boolean,
	attribute: "dispatch-event"
})], I.prototype, "dispatchEventFlag", void 0), T([f({ type: String })], I.prototype, "params", void 0), I = T([d(aa)], I);
// src/shared/dp-path.ts
function fa(e) {
	return e.includes(".") ? _(e) : te.get(e);
}
// src/addons/interactive/action.ts
var pa = "sonic-action", ma = class extends o {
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
		e && (t.repeat = !0), this.target && A(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
			t = JSON.parse(JSON.stringify(fa(e).get() ?? null));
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
T([f({ type: String })], ma.prototype, "target", void 0), T([f({ type: String })], ma.prototype, "type", void 0), T([f({ type: Object })], ma.prototype, "payload", void 0), T([f({
	type: String,
	attribute: "payload-from"
})], ma.prototype, "payloadFrom", void 0), T([f({
	type: String,
	attribute: "hold-repeat"
})], ma.prototype, "holdRepeat", void 0), T([f({ type: String })], ma.prototype, "trigger", void 0), T([f({
	type: Boolean,
	attribute: "dispatch-event"
})], ma.prototype, "dispatchEventFlag", void 0), ma = T([d(pa)], ma);
// src/addons/interactive/ticker.ts
var ha = "sonic-ticker", ga = 3e4, _a = class extends o {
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
					t < r || (t = this.since ? Math.max(0, r - ga) : 0, this.emit(1e3));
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
		this.target && A(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return c``;
	}
};
T([f({ type: String })], _a.prototype, "target", void 0), T([f({ type: Number })], _a.prototype, "interval", void 0), T([f({
	type: String,
	attribute: "interval-key"
})], _a.prototype, "intervalKey", void 0), T([f({
	type: String,
	attribute: "running-key"
})], _a.prototype, "runningKey", void 0), T([f({ type: String })], _a.prototype, "mode", void 0), T([f({ type: Boolean })], _a.prototype, "background", void 0), T([f({ type: Boolean })], _a.prototype, "patient", void 0), T([f({ type: String })], _a.prototype, "since", void 0), T([f({
	type: Boolean,
	attribute: "dispatch-event"
})], _a.prototype, "dispatchEventFlag", void 0), _a = T([d(ha)], _a);
// src/addons/interactive/trigger-core.ts
function va(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = e;
	for (let e of n.split(".")) {
		if (typeof r != "object" || !r || e === "__proto__" || e === "constructor" || e === "prototype") return;
		r = r[e];
	}
	return r;
}
function ya(e) {
	return typeof e == "string" ? e !== "" && e !== "false" && e !== "0" : !!e;
}
function ba(e, t) {
	let n = (e) => Number(e), r = [];
	t.equals !== "" && r.push(String(e) === t.equals), t.not !== "" && r.push(e != null && String(e) !== t.not);
	let i = (t, r) => {
		let i = typeof e == "number" ? e : e == null || e === "" ? NaN : Number(e);
		return Number.isFinite(i) && Number.isFinite(n(t)) && r(i, n(t));
	};
	return t.gt !== "" && r.push(i(t.gt, (e, t) => e > t)), t.gte !== "" && r.push(i(t.gte, (e, t) => e >= t)), t.lt !== "" && r.push(i(t.lt, (e, t) => e < t)), t.lte !== "" && r.push(i(t.lte, (e, t) => e <= t)), (t.truthy || r.length === 0) && r.push(ya(e)), r.every(Boolean);
}
var xa = class {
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
}, Sa = (e) => e < 0 ? 0 : e > 1 ? 1 : e, Ca = .5, wa = .02, Ta = class {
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
			vel: Sa(Math.abs(this.speed) / e),
			peak: t,
			peakVel: Sa(t / e),
			moving: Math.abs(this.speed) > wa * e
		};
	}
	update(e, t) {
		this.lastValues = t;
		let n = this.prev ? (e - this.prevT) / 1e3 : 0;
		if (!this.prev || this.prev.length !== t.length || n <= 0 || n > Ca) return this.prev = t, this.prevT = e, this.lastT = e, this.speed = 0, this.accel = 0, this.peaks = [], this.output();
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
function Ea(e, t, n, r) {
	let i = Math.round(Math.min(t, n)), a = Math.round(Math.max(t, n)), o = i + Sa(Number.isFinite(e) ? e : 0) * (a - i), s = Math.round(o);
	if (!r || r.length === 0) return Math.max(i, Math.min(a, s));
	let c = new Set(r.map((e) => (Math.round(e) % 12 + 12) % 12)), l = Math.max(i, Math.min(a, s)), u = Infinity;
	for (let e = i; e <= a; e++) {
		if (!c.has((e - i) % 12)) continue;
		let t = Math.abs(e - o);
		t < u && (u = t, l = e);
	}
	return l;
}
function Da(e) {
	let t = e.split(",").map((e) => Number(e.trim()));
	if (t.length === 2 && t.every((e) => Number.isFinite(e) && e >= 0 && e <= 127)) return [t[0], t[1]];
}
function Oa(e) {
	let t = e.trim();
	if (!t) return;
	let n = t.split(",").map((e) => Number(e.trim()));
	return n.every((e) => Number.isFinite(e)) ? n : void 0;
}
// src/addons/interactive/trigger.ts
var ka = "sonic-trigger", Aa = 100, ja = 2e3, Ma = [
	"equals",
	"not",
	"gt",
	"gte",
	"lt",
	"lte"
], Na = [
	"gt",
	"gte",
	"lt",
	"lte"
], Pa = 36e5;
function Fa(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of Ma) {
		if (!(e in t)) continue;
		let i = t[e];
		i === null || i === "" ? n[e] = "" : typeof i == "string" || typeof i == "number" && Number.isFinite(i) || typeof i == "boolean" ? n[e] = String(i) : r.push(e);
	}
	let i = De(t.truthy);
	i !== void 0 && (n.truthy = i);
	let a = w(t.holdMs, 0, Pa);
	a !== void 0 && (n.holdMs = a);
	let o = w(t.cooldownMs, 0, Pa);
	o !== void 0 && (n.cooldownMs = o), t.mode === "edge" || t.mode === "repeat" ? n.mode = t.mode : t.mode !== void 0 && t.mode !== null && t.mode !== "" && r.push("mode");
	let s = De(t.disabled);
	return s !== void 0 && (n.disabled = s), {
		settings: n,
		invalid: r
	};
}
var L = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.key = "", this.equals = "", this.not = "", this.gt = "", this.gte = "", this.lt = "", this.lte = "", this.truthy = !1, this.holdMs = 0, this.cooldownMs = 1e3, this.mode = "edge", this.target = "", this.type = "trigger", this.endType = "", this.payload = "", this.disabled = !1, this.emit = "", this.emitProvider = "", this.emitTrigger = "", this.note = "60", this.noteKey = "", this.noteRange = "48,72", this.scale = "", this.velSource = "", this.velKey = "vel", this.velMin = .3, this.durS = .25, this.ch = 0, this.stateProvider = "", this.outDataProvider = "", this.params = "", this.machine = new xa({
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
		super.connectedCallback(), this.listen(), this.listenVelocity(), this.listenParams(), this.initEmit(), this.timer = window.setInterval(() => this.evaluate(), Aa);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenVel?.(), this.unlistenVel = null, this.unlistenParams?.(), this.unlistenParams = null, this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]), this.held = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen(), e.has("velSource") && this.listenVelocity(), e.has("emitTrigger") && this.initEmit(), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("disabled") && this.settings().disabled && this.suspend(), (e.has("stateProvider") || e.has("outDataProvider")) && (this.published = "", this.publish(va(this.data, this.key)));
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
		e && (this.unlistenParams = C(e, (e) => {
			let t = this.settings().disabled, { settings: n, invalid: r } = Fa(e);
			this.live = n, this.liveInvalid = r, !t && this.settings().disabled && this.suspend(), this.evaluate();
		}));
	}
	configError(e) {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		for (let t of Na) if (e[t] !== "" && !Number.isFinite(Number(e[t]))) return `${t} : nombre attendu (reçu "${e[t]}")`;
		if (this.mode !== "edge" && this.mode !== "repeat" && this.live.mode === void 0) return `mode inconnu : "${String(this.mode)}" (edge | repeat)`;
		let t = this.payload.trim();
		if (t) {
			if (t.length > ja) return `payload trop long (> ${ja} caractères) : ignoré`;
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
		e && (this.unlisten = C(e, (e) => {
			this.data = e, this.evaluate();
		}));
	}
	listenVelocity() {
		this.unlistenVel?.(), this.unlistenVel = null, this.velData = void 0;
		let e = this.velSource.trim();
		e && (this.unlistenVel = C(e, (e) => {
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
		let t = va(this.velSource.trim() === this.source.trim() ? this.data : this.velData, this.velKey.trim() || "vel"), n = typeof t == "number" ? t : Number(t), r = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
		return Math.round((e + (1 - e) * r) * 1e3) / 1e3;
	}
	pickNote(e) {
		let t = this.noteKey.trim();
		if (!t) {
			let e = Number(this.note);
			return Number.isFinite(e) && String(this.note).trim() !== "" ? Math.round(e) : this.note.trim() || 60;
		}
		let n = va(e, t), r = typeof n == "number" ? n : Number(n), [i, a] = Da(this.noteRange) ?? [48, 72];
		return Ea(r, i, a, Oa(this.scale));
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
		let n = va(this.data, this.key), r = !t.disabled && ba(n, t), i = this.machine.step(e, r), a = this.target.trim();
		for (let e of i) e === "fire" ? this.emitFire(this.data) : this.emitEnd(), a && (e === "fire" ? A(a, {
			type: this.type || "trigger",
			payload: this.buildPayload(n)
		}) : this.endType.trim() && A(a, {
			type: this.endType.trim(),
			payload: { value: n }
		}));
		this.publish(n);
	}
	buildPayload(e) {
		let t = {}, n = this.payload.trim();
		if (n && n.length <= ja) try {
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
			value: va(this.data, this.key) ?? null,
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
T([f({ type: String })], L.prototype, "source", void 0), T([f({ type: String })], L.prototype, "key", void 0), T([f({ type: String })], L.prototype, "equals", void 0), T([f({ type: String })], L.prototype, "not", void 0), T([f({ type: String })], L.prototype, "gt", void 0), T([f({ type: String })], L.prototype, "gte", void 0), T([f({ type: String })], L.prototype, "lt", void 0), T([f({ type: String })], L.prototype, "lte", void 0), T([f({ type: Boolean })], L.prototype, "truthy", void 0), T([f({
	type: Number,
	attribute: "hold-ms"
})], L.prototype, "holdMs", void 0), T([f({
	type: Number,
	attribute: "cooldown-ms"
})], L.prototype, "cooldownMs", void 0), T([f({ type: String })], L.prototype, "mode", void 0), T([f({ type: String })], L.prototype, "target", void 0), T([f({ type: String })], L.prototype, "type", void 0), T([f({
	type: String,
	attribute: "end-type"
})], L.prototype, "endType", void 0), T([f({ type: String })], L.prototype, "payload", void 0), T([f({ type: Boolean })], L.prototype, "disabled", void 0), T([f({ type: String })], L.prototype, "emit", void 0), T([f({
	type: String,
	attribute: "emit-provider"
})], L.prototype, "emitProvider", void 0), T([f({
	type: String,
	attribute: "emit-trigger"
})], L.prototype, "emitTrigger", void 0), T([f({ type: String })], L.prototype, "note", void 0), T([f({
	type: String,
	attribute: "note-key"
})], L.prototype, "noteKey", void 0), T([f({
	type: String,
	attribute: "note-range"
})], L.prototype, "noteRange", void 0), T([f({ type: String })], L.prototype, "scale", void 0), T([f({
	type: String,
	attribute: "vel-source"
})], L.prototype, "velSource", void 0), T([f({
	type: String,
	attribute: "vel-key"
})], L.prototype, "velKey", void 0), T([f({
	type: Number,
	attribute: "vel-min"
})], L.prototype, "velMin", void 0), T([f({
	type: Number,
	attribute: "dur-s"
})], L.prototype, "durS", void 0), T([f({ type: Number })], L.prototype, "ch", void 0), T([f({
	type: String,
	attribute: "state-provider"
})], L.prototype, "stateProvider", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], L.prototype, "outDataProvider", void 0), T([f({ type: String })], L.prototype, "params", void 0), L = T([d(ka)], L);
// src/addons/interactive/motion.ts
var Ia = "sonic-motion", La = 50, Ra = 6e4, za = [
	"smoothMs",
	"speedMax",
	"idleMs",
	"peakMs"
];
function Ba(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of za) {
		let i = t[e];
		if (i == null || i === "") continue;
		let a = e === "speedMax" ? w(i, .001, 1e6) : w(i, 0, Ra);
		a === void 0 || typeof i == "boolean" || typeof i == "object" ? r.push(e) : n[e] = a;
	}
	return {
		settings: n,
		invalid: r
	};
}
var Va = {
	value: 0,
	values: [],
	speed: 0,
	accel: 0,
	vel: 0,
	peak: 0,
	peakVel: 0,
	moving: !1
}, Ha = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.keys = "", this.smoothMs = 60, this.speedMax = 2, this.idleMs = 120, this.peakMs = 150, this.outDataProvider = "", this.params = "", this.tracker = new Ta({
			smoothMs: 60,
			speedMax: 2,
			idleMs: 120,
			peakMs: 150
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.last = Va, this.live = {}, this.liveInvalid = [], this.unlistenParams = null;
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenParams(), this.publish(this.last), this.timer = window.setInterval(() => this.idle(), La);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenParams?.(), this.unlistenParams = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("keys")) && (this.tracker.reset(), this.last = Va, this.listen(), this.publish(this.last)), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("outDataProvider") && (this.published = "", this.publish(this.last));
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = C(e, (e) => {
			let { settings: t, invalid: n } = Ba(e);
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
		e && (this.unlisten = C(e, (e) => {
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
			let t = va(this.data, e), r = typeof t == "number" ? t : t == null || t === "" ? NaN : Number(t);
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
T([f({ type: String })], Ha.prototype, "source", void 0), T([f({ type: String })], Ha.prototype, "keys", void 0), T([f({
	type: Number,
	attribute: "smooth-ms"
})], Ha.prototype, "smoothMs", void 0), T([f({
	type: Number,
	attribute: "speed-max"
})], Ha.prototype, "speedMax", void 0), T([f({
	type: Number,
	attribute: "idle-ms"
})], Ha.prototype, "idleMs", void 0), T([f({
	type: Number,
	attribute: "peak-ms"
})], Ha.prototype, "peakMs", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], Ha.prototype, "outDataProvider", void 0), T([f({ type: String })], Ha.prototype, "params", void 0), Ha = T([d(Ia)], Ha);
// src/addons/interactive/matrix.ts
var Ua = "sonic-matrix";
function Wa(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function Ga(e, t) {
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
function Ka(e) {
	let t = (e ?? "").trim();
	if (!t) return;
	let n = Number(t);
	return Number.isFinite(n) ? n : t;
}
var R = class extends ne(o) {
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
		let e = this.props, t = e ? Wa(e, this.key) : void 0;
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
		let e = this.props, t = e ? Wa(e, this.ghostKey) : void 0;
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
			let e = this.props, t = e ? Wa(e, this.labelKey) : void 0;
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
		}, o = Ka(this.paintValue);
		o !== void 0 && (a.paint = o);
		let s = {
			type: "matrix:cell",
			payload: a
		};
		this.target && A(this.target, s), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: s,
			bubbles: !0,
			composed: !0
		}));
	}
	paintTo(e) {
		let t = this.stroke;
		if (!t) return;
		let n = this.readGrid()[0]?.length ?? 0, r = t.last ? Ga(t.last, e) : [e];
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
T([f({ type: String })], R.prototype, "key", void 0), T([f({ type: Number })], R.prototype, "cols", void 0), T([f({ type: Object })], R.prototype, "palette", void 0), T([f({ type: String })], R.prototype, "cell", void 0), T([f({ type: Number })], R.prototype, "gap", void 0), T([f({ type: Number })], R.prototype, "radius", void 0), T([f({
	type: String,
	attribute: "ghost-key"
})], R.prototype, "ghostKey", void 0), T([f({
	type: String,
	attribute: "label-key"
})], R.prototype, "labelKey", void 0), T([f({ type: String })], R.prototype, "target", void 0), T([f({
	type: String,
	reflect: !0
})], R.prototype, "emit", void 0), T([f({
	type: Boolean,
	reflect: !0
})], R.prototype, "paint", void 0), T([f({
	type: String,
	attribute: "paint-value"
})], R.prototype, "paintValue", void 0), T([f({
	type: Boolean,
	attribute: "dispatch-event"
})], R.prototype, "dispatchEventFlag", void 0), T([p("canvas")], R.prototype, "canvas", void 0), R = T([d(Ua)], R);
// src/addons/interactive/notify.ts
var qa = "sonic-notify", Ja = [
	"success",
	"error",
	"warning",
	"info"
];
function Ya(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function Xa(e, t = {}) {
	if (e == null || e === !1 || e === "") return [];
	if (Array.isArray(e)) return e.flatMap((e) => Xa(e, t));
	if (typeof e == "string" || typeof e == "number") return [{
		...t,
		text: String(e).slice(0, 500)
	}];
	if (typeof e != "object") return [];
	let n = e, r = n.text ?? n.message ?? n.content ?? n.error;
	if (typeof r != "string" || !r.trim()) return [];
	let i = typeof n.status == "string" && Ja.includes(n.status) ? n.status : t.status;
	return [{
		text: r.slice(0, 500),
		label: typeof n.label == "string" ? n.label.slice(0, 120) : t.label,
		status: i,
		preserve: typeof n.preserve == "boolean" ? n.preserve : t.preserve
	}];
}
var Za = class extends o {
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
		e && (this.off = C(e, (e) => this.onValue(e)), queueMicrotask(() => {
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
		let n = Xa(e).length === 0;
		if (t === this.last || (this.last = n ? null : t, !this.primed || n)) return;
		let r = {
			status: Ja.includes(this.status) ? this.status : void 0,
			label: this.label || void 0,
			preserve: this.preserve || void 0
		};
		for (let t of Xa(e, r)) re.add({
			text: Ya(t.text),
			...t.label ? { label: Ya(t.label) } : {},
			...t.status ? { status: t.status } : {},
			...t.preserve ? { preserve: !0 } : {}
		});
	}
};
T([f({ type: String })], Za.prototype, "watch", void 0), T([f({ type: String })], Za.prototype, "status", void 0), T([f({ type: String })], Za.prototype, "label", void 0), T([f({ type: Boolean })], Za.prototype, "preserve", void 0), T([f({ type: Boolean })], Za.prototype, "initial", void 0), Za = T([d(qa)], Za);
// src/addons/interactive/css-vars.ts
var Qa = "sonic-css-vars", $a = /^--sc-[a-z0-9-]{1,40}$/, eo = "var\\(--sc-[a-z0-9-]{1,40}\\)", to = "#[0-9a-f]{3,8}", no = RegExp(`^(${to}|rgba?\\(\\s*[0-9.,%\\s/]{3,40}\\)|hsla?\\(\\s*[0-9a-z.,%\\s/]{3,40}\\)|[a-z]{3,24}|${eo}|color-mix\\(in srgb,\\s*(${eo}|${to})\\s+[0-9]{1,3}%,\\s*(${eo}|${to}|transparent)\\s*\\))$`, "i"), ro = /^--sc-([a-z]{1,12}-)?rounded(-[a-z0-9]{1,8})?$/, io = RegExp(`^(0|[0-9]{1,3}(\\.[0-9]{1,3})?(px|rem|em|%)|${eo})$`);
function ao(e, t) {
	return e === "color-scheme" ? t === "light" || t === "dark" || t === "light dark" : $a.test(e) ? typeof t == "number" ? Number.isFinite(t) : typeof t != "string" || t.length > 120 ? !1 : ro.test(e) ? io.test(t.trim()) : no.test(t.trim()) : !1;
}
var oo = class extends o {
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
			this.off = C(e, (e) => this.apply(e));
			try {
				this.apply(_e(_(e).get?.()));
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
			for (let [r, i] of Object.entries(e)) if (ao(r, i)) {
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
T([f({ type: String })], oo.prototype, "source", void 0), T([f({ type: Boolean })], oo.prototype, "global", void 0), oo = T([d(Qa)], oo);
// src/addons/interactive/slider.ts
var z = class extends o {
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
		return this.formDataProvider?.trim() || ie.getAncestorAttributeValue(this, "formDataProvider") || ie.getAncestorAttributeValue(this, "dataProvider") || "";
	}
	bind() {
		let e = this.providerId(), t = this.name?.trim(), n = e && t ? `${e}.${t}` : "";
		n === this.path && this.stop || (this.stop?.(), this.stop = null, this.path = n, n && (this.stop = C(n, (e) => {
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
T([f({ type: String })], z.prototype, "formDataProvider", void 0), T([f({ type: String })], z.prototype, "name", void 0), T([f({ type: String })], z.prototype, "label", void 0), T([f({ type: String })], z.prototype, "unit", void 0), T([f({ type: Number })], z.prototype, "min", void 0), T([f({ type: Number })], z.prototype, "max", void 0), T([f({ type: Number })], z.prototype, "step", void 0), T([f({ type: Number })], z.prototype, "decimals", void 0), T([f({
	type: Boolean,
	reflect: !0
})], z.prototype, "disabled", void 0), T([f({
	type: Boolean,
	attribute: "no-grouping"
})], z.prototype, "noGrouping", void 0), T([f({ type: Number })], z.prototype, "value", void 0), T([f({
	type: Number,
	attribute: "display-factor"
})], z.prototype, "displayFactor", void 0), T([f({
	type: Number,
	attribute: "display-offset"
})], z.prototype, "displayOffset", void 0), T([m()], z.prototype, "current", void 0), z = T([d("sonic-slider")], z);
// src/addons/interactive/drag-core.ts
function so(e, t, n) {
	return e * e + t * t > n * n;
}
function co(e, t, n, r) {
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
function lo(e, t) {
	return e ? t && e.id === t ? "origin" : e.disabled ? "blocked" : "valid" : "none";
}
function uo(e, t, n) {
	return e === "valid" ? t ? `→ ${t}` : "→ Déposer ici" : e === "blocked" ? n.blocked : e === "origin" ? n.origin : n.hint;
}
// src/addons/interactive/drag.ts
var fo = /* @__PURE__ */ new Set(), po = class extends o {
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
		super.connectedCallback(), fo.add(this);
	}
	disconnectedCallback() {
		fo.delete(this), this.look("idle"), super.disconnectedCallback();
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
T([f({
	type: String,
	attribute: "drop-id"
})], po.prototype, "dropId", void 0), T([f({ type: String })], po.prototype, "group", void 0), T([f({ type: String })], po.prototype, "label", void 0), T([f({ type: Boolean })], po.prototype, "disabled", void 0), T([f({
	type: String,
	attribute: "disabled-label"
})], po.prototype, "disabledLabel", void 0), po = T([d("sonic-drop")], po);
function mo(e) {
	let t = e;
	for (; t;) {
		if (t instanceof HTMLElement && t.tagName === "SONIC-THEME") return t;
		t = t.parentElement ?? null ?? t.getRootNode().host ?? null;
	}
	return document.body;
}
function ho(e) {
	let t = e.parentElement;
	for (; t;) {
		let e = getComputedStyle(t);
		if (/(auto|scroll)/.test(e.overflowX) && t.scrollWidth > t.clientWidth || /(auto|scroll)/.test(e.overflowY) && t.scrollHeight > t.clientHeight) return t;
		t = t.parentElement;
	}
	return null;
}
var go = 48, B = class extends o {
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
			this.active ? (e.preventDefault(), this.follow()) : this.touch ? so(t, n, 8) && this.reset() : so(t, n, 5) && this.activate();
		}, this.onUp = (e) => {
			e.pointerId === this.pointerId && this.finish(this.active && this.state === "valid");
		}, this.onCancel = (e) => {
			e.pointerId === this.pointerId && (this.active ? this.finish(!1) : this.reset());
		}, this.onKey = (e) => {
			e.key === "Escape" && this.active && (e.preventDefault(), this.finish(!1));
		}, this.tick = () => {
			if (!this.active) return;
			let e = this.y < go ? -12 : this.y > innerHeight - go ? 12 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller, n = e !== 0;
			if (t) {
				let e = t.getBoundingClientRect(), r = this.x < e.left + go ? -14 : this.x > e.right - go ? 14 : 0, i = this.y < e.top + go ? -12 : this.y > e.bottom - go ? 12 : 0;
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
		this.grabDX = this.startX - e.left, this.grabDY = this.startY - e.top, this.scroller = ho(this), this.sourceStyle = this.getAttribute("style"), this.setAttribute("style", `${this.sourceStyle ? this.sourceStyle + ";" : ""}opacity:.38;outline:1.5px dashed color-mix(in srgb, var(--sc-base-content, #000) 40%, transparent);outline-offset:-2px;`), this.buildGhost(e);
		for (let e of fo) e.group === this.group && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available");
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
		a.style.cssText = "margin-top:6px;font-size:12px;font-weight:500;display:inline-block;padding:2px 6px;border-radius:4px", r.append(i, a), mo(this).appendChild(r), this.ghost = r, this.badge = a;
	}
	follow() {
		if (!this.ghost || !this.badge) return;
		let e = this.reduced ? "" : " rotate(1.5deg) scale(1.02)";
		this.ghost.style.transform = `translate(${this.x - this.grabDX}px, ${this.y - this.grabDY}px)${e}`;
		let t = [...fo].filter((e) => e.group === this.group && e.isConnected), n = co(t.map((e) => e.info()), this.x, this.y, this.group), r = n ? t.find((e) => e.dropId === n.id) ?? null : null, i = lo(n, this.origin);
		if (r !== this.zone || i !== this.state) {
			let e = this.zone;
			e && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available"), r && r.look(i === "valid" ? "valid" : i === "blocked" ? "blocked" : "origin"), this.zone = r, this.state = i;
			let t = (r?.disabledLabel || "").trim() || this.blockedLabel;
			this.badge.textContent = uo(i, r?.label ?? "", {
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
			this.target && this.type && A(this.target, {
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
		for (let e of fo) e.look("idle");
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
T([f({
	type: String,
	attribute: "drag-id"
})], B.prototype, "dragId", void 0), T([f({ type: String })], B.prototype, "group", void 0), T([f({ type: String })], B.prototype, "label", void 0), T([f({ type: String })], B.prototype, "origin", void 0), T([f({
	type: Boolean,
	reflect: !0
})], B.prototype, "disabled", void 0), T([f({ type: String })], B.prototype, "target", void 0), T([f({ type: String })], B.prototype, "type", void 0), T([f({
	type: Number,
	attribute: "hold-delay"
})], B.prototype, "holdDelay", void 0), T([f({ type: String })], B.prototype, "hint", void 0), T([f({
	type: String,
	attribute: "origin-label"
})], B.prototype, "originLabel", void 0), T([f({
	type: String,
	attribute: "blocked-label"
})], B.prototype, "blockedLabel", void 0), B = T([d("sonic-drag")], B);
var _o = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl|oklch)a?\([\d\s.,%/deg+-]{3,60}\)|var\(--[\w-]{1,60}\))$/i;
function vo(e) {
	return typeof e == "string" && _o.test(e.trim()) ? e.trim() : "";
}
var yo = (e) => typeof e == "string" ? e.trim() : typeof e == "number" && Number.isFinite(e) ? String(e) : "";
function bo(e) {
	let t = Array.isArray(e) ? e : e && typeof e == "object" ? [e] : [], n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (r.length >= 400) break;
		let t = e && typeof e == "object" ? e : {}, i = yo(t.from), a = yo(t.to), o = JSON.stringify([i, a]);
		if (!i || !a || n.has(o)) continue;
		n.add(o);
		let s = vo(t.color);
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
function xo(e) {
	let t = e.indexOf(".");
	return t < 0 ? e : e.slice(0, t);
}
function So(e, t, n) {
	if (t === n) return !0;
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = xo(t.from);
		r.set(e, [...r.get(e) ?? [], xo(t.to)]);
	}
	let i = /* @__PURE__ */ new Set([n]), a = [n];
	for (; a.length;) for (let e of r.get(a.pop()) ?? []) {
		if (e === t) return !0;
		i.has(e) || (i.add(e), a.push(e));
	}
	return !1;
}
function Co(e) {
	let t = xo(e), n = Number(t), r = Number.isFinite(n) && t !== "" ? n : 0;
	if (!Number.isFinite(n)) for (let e of t) r = (r * 31 + e.charCodeAt(0)) % 9973;
	return `hsl(${Math.round(((r * 137.508 + 15) % 360 + 360) % 360)} 85% 62%)`;
}
var wo = {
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
}, To = (e) => Math.round(e * 10) / 10;
function Eo(e, t, n = "", r = "") {
	let i = Math.hypot(t.x - e.x, t.y - e.y), a = (n, r) => {
		if (r) {
			let e = Math.min(140, 16 + i * .4);
			return {
				x: n.x + wo[r].x * e,
				y: n.y + wo[r].y * e
			};
		}
		let a = n === e ? t : e;
		return {
			x: n.x + (a.x - n.x) * .25,
			y: Math.max(e.y, t.y) + Math.min(90, 10 + i * .22)
		};
	}, o = a(e, n), s = a(t, r);
	return `M${To(e.x)} ${To(e.y)}C${To(o.x)} ${To(o.y)} ${To(s.x)} ${To(s.y)} ${To(t.x)} ${To(t.y)}`;
}
function Do(e, t, n, r = 34) {
	let i = null, a = r;
	for (let r of e) {
		let e = Math.hypot(r.x - t, r.y - n);
		e <= a && (i = r, a = e);
	}
	return i;
}
// src/addons/interactive/cables.ts
var Oo = /* @__PURE__ */ new Set(), ko = /* @__PURE__ */ new Set();
function Ao(e) {
	for (let t of ko) if (t.group === e.group) return t;
}
function jo(e, t) {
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
var V = class extends o {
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
		super.connectedCallback(), Oo.add(this), Ao(this)?.refresh();
	}
	disconnectedCallback() {
		Oo.delete(this), Ao(this)?.lost(this), super.disconnectedCallback();
	}
	updated(e) {
		this.toggleAttribute("absent", !this.jackId), [
			"jackId",
			"group",
			"kind",
			"side",
			"color"
		].some((t) => e.has(t)) && Ao(this)?.refresh();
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
		(e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), Ao(this)?.unplugAll(this));
	}
	render() {
		let e = vo(this.tint) || vo(this.color) || Co(this.jackId);
		return c`<button
      type="button"
      style="--c:${e}"
      data-look=${this.look || l}
      aria-label=${`${this.kind === "out" ? "Sortie" : "Entrée"} ${this.label || this.jackId}`}
      aria-pressed=${this.look === "held" ? "true" : "false"}
      ?disabled=${!this.jackId}
      @pointerdown=${(e) => Ao(this)?.press(this, e)}
      @click=${() => Ao(this)?.tap(this)}
      @keydown=${(e) => this.onKey(e)}
    ><i part="socket"></i><slot></slot></button>`;
	}
};
T([f({
	type: String,
	attribute: "jack-id"
})], V.prototype, "jackId", void 0), T([f({
	type: String,
	reflect: !0
})], V.prototype, "kind", void 0), T([f({ type: String })], V.prototype, "group", void 0), T([f({ type: String })], V.prototype, "label", void 0), T([f({ type: String })], V.prototype, "color", void 0), T([f({ type: String })], V.prototype, "side", void 0), T([f({ type: Boolean })], V.prototype, "multiple", void 0), T([f({ type: String })], V.prototype, "signal", void 0), T([f({ type: Boolean })], V.prototype, "disabled", void 0), T([f({
	type: String,
	attribute: "disabled-label"
})], V.prototype, "disabledLabel", void 0), T([m()], V.prototype, "look", void 0), T([m()], V.prototype, "tint", void 0), V = T([d("sonic-jack")], V);
var Mo = 48, H = class extends o {
	constructor(...e) {
		super(...e), this.group = "", this.links = "", this.target = "", this.acyclic = !1, this.flow = !1, this.loopLabel = "Ça ferait une boucle", this.signalLabel = "Prises incompatibles", this.blockedLabel = "Impossible ici", this.wires = [], this.loose = null, this.notice = null, this.noticeTimer = 0, this.list = [], this.stop = null, this.resize = null, this.raf = 0, this.held = null, this.pressed = null, this.dragging = !1, this.x = 0, this.y = 0, this.aim = null, this.scroller = null, this.scrollRaf = 0, this.refresh = () => {
			!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
				this.raf = 0, this.draw();
			}));
		}, this.onMove = (e) => {
			let t = this.pressed;
			if (t && e.pointerId === t.id) {
				if (this.x = e.clientX, this.y = e.clientY, !this.dragging) {
					if (!so(this.x - t.x, this.y - t.y, 5)) return;
					this.held = null, this.dragging = !0, this.hold(t.jack), this.scroller = ho(this), document.documentElement.style.cursor = "grabbing", this.scrollRaf = requestAnimationFrame(this.autoScroll);
				}
				e.preventDefault(), this.seek();
			}
		}, this.autoScroll = () => {
			if (!this.dragging) return;
			let e = this.y < Mo ? -10 : this.y > innerHeight - Mo ? 10 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller;
			if (t) {
				let e = t.getBoundingClientRect();
				t.scrollBy(this.x < e.left + Mo ? -10 : this.x > e.right - Mo ? 10 : 0, this.y < e.top + Mo ? -10 : this.y > e.bottom - Mo ? 10 : 0);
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
		super.connectedCallback(), ko.add(this), this.bind(), typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(this.refresh), this.resize.observe(this)), window.addEventListener("resize", this.refresh), window.addEventListener("scroll", this.refresh, {
			capture: !0,
			passive: !0
		});
	}
	disconnectedCallback() {
		this.release(), ko.delete(this), this.stop?.(), this.stop = null, this.resize?.disconnect(), window.removeEventListener("resize", this.refresh), window.removeEventListener("scroll", this.refresh, !0), cancelAnimationFrame(this.raf), this.raf = 0, clearTimeout(this.noticeTimer), this.notice = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("links") && e.get("links") !== void 0 && this.bind(), e.has("group") && this.refresh();
	}
	bind() {
		this.stop?.(), this.stop = null;
		let e = this.links?.trim();
		e && (this.stop = C(e, (e) => {
			this.list = bo(e), this.refresh();
		}));
	}
	mine() {
		return [...Oo].filter((e) => e.group === this.group && e.jackId);
	}
	colorOf(e, t) {
		return e.color || vo(t?.color) || Co(e.from);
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
				d: Eo(i(r.center()), i(s.center()), r.side, s.side),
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
			d: Eo(a(i), a(r), t.fixed.side, this.aim && !n ? this.aim.side : ""),
			color: o ? vo(o.color) || Co(o.jackId) : "var(--sc-primary, #2563eb)",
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
		return So(this.list.filter((e) => (e.from !== t.fixed.jackId || e.to !== t.moved) && (r.multiple || e.to !== r.jackId)), xo(n.jackId), xo(r.jackId)) ? this.loopLabel : "";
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
		this.target && A(this.target, {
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
		let t = Do(this.mine().filter((t) => t.kind === e.seek && t !== e.fixed).map((e) => ({
			jack: e,
			...e.center()
		})).filter((e) => Math.hypot(e.x - this.x, e.y - this.y) < 60 && jo(e.jack, e)), this.x, this.y)?.jack ?? null;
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
T([f({ type: String })], H.prototype, "group", void 0), T([f({ type: String })], H.prototype, "links", void 0), T([f({ type: String })], H.prototype, "target", void 0), T([f({ type: Boolean })], H.prototype, "acyclic", void 0), T([f({ type: Boolean })], H.prototype, "flow", void 0), T([f({
	type: String,
	attribute: "loop-label"
})], H.prototype, "loopLabel", void 0), T([f({
	type: String,
	attribute: "signal-label"
})], H.prototype, "signalLabel", void 0), T([f({
	type: String,
	attribute: "blocked-label"
})], H.prototype, "blockedLabel", void 0), T([m()], H.prototype, "wires", void 0), T([m()], H.prototype, "loose", void 0), T([m()], H.prototype, "notice", void 0), H = T([d("sonic-cables")], H);
// src/shared/concorde-compat.ts
var No = Symbol.for("creative-stack.compat.if"), Po = Symbol.for("creative-stack.compat.value"), Fo = Symbol("sonicValueFormat"), Io = Symbol.for("creative-stack.compat.props");
function Lo(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function Ro(e, t) {
	let n = Lo(e, t.key);
	return t.equals === "" ? t.not === "" ? t.gt === "" ? t.lt === "" ? !!n : Number(n) < Number(t.lt) : Number(n) > Number(t.gt) : String(n) !== t.not : String(n) === t.equals;
}
var zo = [
	"dataprovider",
	"key",
	"equals",
	"not",
	"truthy",
	"gt",
	"lt"
], Bo = /* @__PURE__ */ new WeakMap();
function Vo(e) {
	return {
		key: e.getAttribute("key") ?? "",
		equals: e.getAttribute("equals") ?? "",
		not: e.getAttribute("not") ?? "",
		truthy: e.hasAttribute("truthy"),
		gt: e.getAttribute("gt") ?? "",
		lt: e.getAttribute("lt") ?? ""
	};
}
function Ho(e) {
	return e.getAttribute("dataProvider") || ee.getAncestorAttributeValue(e, "dataProvider") || null;
}
function Uo(e) {
	let t = Bo.get(e);
	t || (t = {
		rule: null,
		publisher: null,
		update: () => {
			let t = Bo.get(e);
			t?.rule && t.publisher && t.last !== null && Ro(t.publisher.get(), t.rule) === t.last || e.requestUpdate();
		},
		observer: null,
		last: null
	}, Bo.set(e, t)), Wo(t), t.last = null;
	let n = Vo(e), r = n.key !== "" || n.truthy || n.equals !== "" || n.not !== "" || n.gt !== "" || n.lt !== "" ? Ho(e) : null;
	if (r) {
		let e = fa(r);
		t.rule = n, t.publisher = e, e.onAssign(t.update, !1), e.onInternalMutation(t.update);
	} else t.rule = null;
	!t.observer && typeof MutationObserver < "u" && (t.observer = new MutationObserver(() => {
		Uo(e), e.requestUpdate();
	}), t.observer.observe(e, {
		attributes: !0,
		attributeFilter: zo
	}));
}
function Wo(e) {
	e.publisher &&= (e.publisher.offAssign(e.update), e.publisher.offInternalMutation(e.update), null);
}
function Go(e) {
	let t = Bo.get(e);
	t && (Wo(t), t.observer?.disconnect(), t.observer = null);
}
var Ko = /* @__PURE__ */ new WeakSet();
function qo(e) {
	Ko.has(e) || (Ko.add(e), e.addController({
		hostConnected: () => Uo(e),
		hostDisconnected: () => Go(e)
	}));
}
function Jo(e) {
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, No)) return;
	t[No] = !0;
	let n = t.render;
	t.render = function() {
		qo(this);
		let e = Bo.get(this);
		if (!e?.rule || !e.publisher) return n.call(this);
		let t = Ro(e.publisher.get(), e.rule);
		return e.last = t, t ? c`<slot></slot>` : l;
	};
}
function Yo(e, t) {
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
function Xo(e) {
	if (typeof e != "string") return !1;
	let t = e.trim().charAt(0);
	if (t !== "{" && t !== "[") return !1;
	try {
		return JSON.parse(e), !1;
	} catch {
		return !0;
	}
}
function Zo(e, t) {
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
function Qo(e) {
	let t = Zo(e.prototype, "props");
	if (!t?.desc.set) return;
	let { owner: n, desc: r } = t, i = n;
	if (Object.prototype.hasOwnProperty.call(i, Io)) return;
	i[Io] = !0;
	let a = r.set;
	Object.defineProperty(n, "props", {
		...r,
		set(e) {
			Xo(e) ? e != this._props && (this._props = e, this.publisher && this.publisher.get() != e && this.publisher.set(e), this.requestUpdate()) : a.call(this, e);
		}
	});
}
function $o(e) {
	Qo(e);
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, Po)) return;
	t[Po] = !0, Object.prototype.hasOwnProperty.call(t, "format") || Object.defineProperty(t, "format", {
		configurable: !0,
		get() {
			return this[Fo] ?? this.getAttribute("format") ?? "";
		},
		set(e) {
			let t = e == null ? void 0 : String(e);
			t !== this[Fo] && (this[Fo] = t, this.requestUpdate());
		}
	});
	let n = t.render;
	t.render = function() {
		let e = this.getAttribute("format") ?? this[Fo] ?? "", t = this.props;
		return !e || typeof t == "object" || t === void 0 ? n.call(this) : c`${Yo(t, e)}<slot name="prefix"></slot><slot></slot
      ><slot name="suffix"></slot>`;
	};
}
function es(e, t, n) {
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
function ts(e) {
	let t = e.prototype, n = t._handleClosePop;
	if (!n || t.__sonicNestedPop) return;
	t.__sonicNestedPop = !0;
	let r = (t) => {
		let n = e.pops;
		if (!n) return;
		let r = t.composedPath();
		for (let e of [...n]) e.open && es(e, r, t.type) && e.hide?.();
	};
	t._handleClosePop = r, e.pops && e.pops.size > 0 && typeof document < "u" && (document.removeEventListener("pointerdown", n), document.removeEventListener("click", n), document.addEventListener("pointerdown", r), document.addEventListener("click", r));
}
var ns = Symbol.for("creative-stack.compat.states"), rs = Symbol("guardedStateAssign");
function is(e, t) {
	if (e === t) return !0;
	let n = (e) => e == null || typeof e != "object" && typeof e != "function";
	return !n(e) || !n(t) || e == null || t == null ? !1 : String(e) === String(t);
}
function as(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return /new Date\(\)[\s\S]{0,4}\.getTime\(\)|Date\.now\(\)/.test(t);
}
var os = /* @__PURE__ */ new WeakMap(), ss = 0;
function cs(e) {
	let t = os.get(e);
	return t === void 0 && (t = ++ss, os.set(e, t)), t;
}
function ls(e) {
	let t = e.onStateAssign;
	if (typeof t != "function" || t[rs]) return;
	let n = ((n) => {
		is(e.state, n) || t(n);
	});
	n[rs] = !0, e.onStateAssign = n;
	let r = e.statePublisher;
	e.statePath && r && e.isConnected && (r.offAssign(t), r.onAssign(n, !1));
}
function us() {
	let e = this.state;
	(!Array.isArray(e) && se.isObject(e) || e == null) && (e = "");
	let t = this.handleStates(e);
	if (t.length > 0) return c`${t}`;
	let n = [];
	for (let t of this.templatePartsList) {
		let r = t.getAttribute(this.templateValueAttribute), i = e;
		if (this.inverted && (i = r, r = e), r == "" && (r = this.inverted ? ".*?" : "^$"), new RegExp(r).test(i + "")) n.push(t), t.removeAttribute("mode");
		else {
			let e = new ce(r);
			e.names.length > 0 && e.match(i) && (t.setAttribute("mode", "patternMatching"), n.push(t));
		}
	}
	let r = String(e);
	return c`${ae(n, (e) => cs(e) + "" + r, (t) => {
		if (t?.hasAttribute("dataProviderExpression")) {
			let n = t.getAttribute("dataProviderExpression"), r = "", i = e, a = t.getAttribute(this.templateValueAttribute);
			if (this.inverted && (i = a, a = e), a == "" && (a = this.inverted ? "*" : "^$"), t.getAttribute("mode") == "patternMatching") {
				let e = new ce(a);
				r = new ce(n).stringify(e.match(i));
			} else {
				let e = new RegExp(a), t = (i + "").match(e);
				t && (r = t.shift()?.replace(e, n));
			}
			return c`<div style="display:contents" dataProvider="${r}">
          ${oe(t)}
        </div>`;
		}
		return oe(t);
	})}`;
}
function ds(e) {
	let t = e.prototype;
	Object.prototype.hasOwnProperty.call(t, ns) || (t[ns] = !0, as(t.render) && (t.render = function() {
		return ls(this), us.call(this);
	}));
}
var fs = Symbol.for("creative-stack.compat.fill");
function ps(e, t, n) {
	if (typeof e[t] == "function" && typeof n != "function") return !0;
	for (let n = e; n; n = Object.getPrototypeOf(n)) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e) return !!e.get && !e.set;
	}
	return !1;
}
function ms(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return t.includes("_templateFillListeners_") && !/["']function["']/.test(t);
}
function hs(e) {
	let t = e;
	return !t || typeof t != "object" ? !1 : Object.prototype.hasOwnProperty.call(t, fs) ? !0 : !ms(t.startTemplateFilling) || !ms(t._publishTemplateFilling_) ? !1 : (t[fs] = !0, t.startTemplateFilling = function(e) {
		if (this._templateFillListeners_.add(e), typeof this._value_ != "object") return;
		let t = this._value_;
		for (let n in t) {
			let r = n, i = t[n];
			e.propertyMap && e.propertyMap[n] && (r = e.propertyMap[n]), ps(e, r, i) || e[n] !== void 0 && e[n] !== i && (e[r] = i);
		}
	}, t._publishTemplateFilling_ = function(e, t) {
		this._templateFillListeners_.forEach((n) => {
			let r = Object.getOwnPropertyDescriptor(n, e);
			if (r && !r.set && !r.writable) return;
			let i = n.propertyMap && n.propertyMap[e] ? n.propertyMap[e] : e;
			ps(n, i, t) || n[i] !== void 0 && n[i] !== t && (n[i] = t);
		});
	}, !0);
}
var gs = Symbol.for("creative-stack.compat.subscriber");
function _s(e) {
	let t = e.prototype;
	if (typeof t.startPublisher != "function" || Object.prototype.hasOwnProperty.call(t, gs)) return;
	t[gs] = !0;
	let n = t.startPublisher;
	t.startPublisher = function() {
		return this.publisher && typeof this.publisher == "object" && hs(Object.getPrototypeOf(this.publisher)), n.call(this);
	};
}
var vs = [
	"sonic-subscriber",
	"sonic-value",
	"sonic-states",
	"sonic-list",
	"sonic-if"
], ys = s`
  @media (prefers-reduced-motion: no-preference) {
    progress::-webkit-progress-value {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
    progress::-moz-progress-bar {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
  }
`;
function bs(e) {
	return (Array.isArray(e) ? e.flat(Infinity) : [e]).some((e) => {
		if (e === ys) return !0;
		let t = "";
		try {
			t = typeof e?.cssText == "string" ? e.cssText : typeof CSSStyleSheet < "u" && e instanceof CSSStyleSheet ? [...e.cssRules].map((e) => e.cssText).join("\n") : "";
		} catch {}
		return /(-webkit-progress-value|-moz-progress-bar)[^{]*\{[^}]*transition/.test(t);
	});
}
var xs = Symbol.for("creative-stack.compat.progress");
function Ss(e, t = "sonic-progress") {
	let n = e;
	if (!Object.prototype.hasOwnProperty.call(n, xs) && (n[xs] = !0, Array.isArray(n.elementStyles) && !bs(n.elementStyles) && (n.elementStyles.push(ys), typeof document < "u" && typeof document.querySelectorAll == "function"))) for (let e of document.querySelectorAll(t)) {
		let t = e.shadowRoot, n = ys.styleSheet;
		if (t) {
			if (n && "adoptedStyleSheets" in t) t.adoptedStyleSheets.includes(n) || (t.adoptedStyleSheets = [...t.adoptedStyleSheets, n]);
			else if (!t.querySelector("style[data-progress-transition]")) {
				let e = document.createElement("style");
				e.setAttribute("data-progress-transition", ""), e.textContent = ys.cssText, t.append(e);
			}
		}
	}
}
var Cs = !1;
function ws() {
	if (Cs || typeof customElements > "u") return;
	Cs = !0;
	let e = customElements.get("sonic-if");
	e ? Jo(e) : customElements.whenDefined("sonic-if").then((e) => Jo(e));
	let t = customElements.get("sonic-value");
	t ? $o(t) : customElements.whenDefined("sonic-value").then((e) => $o(e));
	let n = customElements.get("sonic-pop");
	n ? ts(n) : customElements.whenDefined("sonic-pop").then((e) => ts(e)), hs(g.prototype);
	for (let e of vs) {
		let t = customElements.get(e);
		t ? _s(t) : customElements.whenDefined(e).then((e) => _s(e));
	}
	let r = customElements.get("sonic-states");
	r ? ds(r) : customElements.whenDefined("sonic-states").then((e) => ds(e));
	let i = customElements.get("sonic-progress");
	i ? Ss(i) : customElements.whenDefined("sonic-progress").then((e) => Ss(e));
}
ws();
// src/shared/media/morse.ts
var Ts = {
	A: ".-",
	B: "-...",
	C: "-.-.",
	D: "-..",
	E: ".",
	F: "..-.",
	G: "--.",
	H: "....",
	I: "..",
	J: ".---",
	K: "-.-",
	L: ".-..",
	M: "--",
	N: "-.",
	O: "---",
	P: ".--.",
	Q: "--.-",
	R: ".-.",
	S: "...",
	T: "-",
	U: "..-",
	V: "...-",
	W: ".--",
	X: "-..-",
	Y: "-.--",
	Z: "--..",
	0: "-----",
	1: ".----",
	2: "..---",
	3: "...--",
	4: "....-",
	5: ".....",
	6: "-....",
	7: "--...",
	8: "---..",
	9: "----.",
	".": ".-.-.-",
	",": "--..--",
	"?": "..--..",
	"'": ".----.",
	"!": "-.-.--",
	"/": "-..-.",
	"(": "-.--.",
	")": "-.--.-",
	":": "---...",
	"=": "-...-",
	"+": ".-.-.",
	"-": "-....-",
	"@": ".--.-."
}, Es = Object.fromEntries(Object.entries(Ts).map(([e, t]) => [t, e]));
function Ds(e) {
	return String(e ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’`]/g, "'").toUpperCase().split("").filter((e) => e === " " || Ts[e] !== void 0).join("").replace(/\s+/g, " ").trim();
}
function Os(e) {
	return Ds(e).split(" ").filter(Boolean).map((e) => e.split("").map((e) => Ts[e]).join(" ")).join(" / ");
}
function ks(e) {
	return String(e ?? "").trim().split(/\s*\/\s*/).map((e) => e.split(/\s+/).filter(Boolean).map((e) => Es[e] ?? "?").join("")).join(" ").trim();
}
function As(e, t, n = 0, r = 0) {
	let i = Ds(e), a = Math.max(1, t), o = Math.min(Math.max(0, n), a * .8), s = [], c = 0;
	if (!i) return s;
	r > 0 && (s.push({
		on: !0,
		ms: r * a - o,
		chars: 0
	}), s.push({
		on: !1,
		ms: 3 * a + o,
		chars: 0
	}));
	let l = (e) => {
		let t = s[s.length - 1];
		t && !t.on && (t.ms = Math.max(t.ms, e * a + o));
	};
	for (let e of i) {
		let t = () => {
			c++;
			for (let e of s.slice(-2)) e.chars = c;
		};
		if (e === " ") {
			l(7), t();
			continue;
		}
		let n = Ts[e];
		for (let e = 0; e < n.length; e++) s.push({
			on: !0,
			ms: (n[e] === "-" ? 3 : 1) * a - o,
			chars: c
		}), s.push({
			on: !1,
			ms: a + o,
			chars: c
		});
		l(3), t();
	}
	return s;
}
var js = class {
	constructor(e = {}) {
		this.text = "", this.signs = "", this.lights = [], this.opts = {
			unit: 300,
			autoUnit: !1,
			...e
		}, this.unit = this.opts.unit;
	}
	reset() {
		this.text = "", this.signs = "", this.lights = [], this.unit = this.opts.unit;
	}
	setUnit(e) {
		this.opts.unit = e, this.unit = e, this.lights = [];
	}
	light(e) {
		e > 0 && (this.opts.autoUnit && this.learn(e), this.signs += e < 2 * this.unit ? "." : "-");
	}
	silence(e) {
		e >= 2 * this.unit && this.signs && (this.text += Es[this.signs] ?? "?", this.signs = ""), e >= 5 * this.unit && this.text && !this.text.endsWith(" ") && (this.text += " ");
	}
	learn(e) {
		this.lights.push(e), this.lights.length > 16 && this.lights.shift();
		let t = Math.min(...this.lights), n = Math.max(...this.lights);
		if (n < 2.2 * t) return;
		let r = Math.sqrt(t * n), i = this.lights.filter((e) => e < r), a = i.reduce((e, t) => e + t, 0) / i.length;
		a > 0 && (this.unit = a);
	}
}, Ms = 1, Ns = [
	0,
	.5437,
	.2956,
	.1607
], Ps = 3, Fs = {
	" ": 1700,
	E: 1220,
	S: 656,
	A: 631,
	I: 622,
	T: 598,
	N: 589,
	R: 548,
	U: 523,
	L: 457,
	O: 440,
	D: 307,
	C: 274,
	M: 249,
	P: 249,
	V: 133,
	Q: 116,
	G: 91,
	F: 91,
	B: 75,
	H: 58,
	J: 50,
	X: 33,
	Y: 25,
	Z: 8,
	K: 4,
	W: 4,
	0: 20,
	1: 20,
	2: 15,
	3: 15,
	4: 12,
	5: 12,
	6: 12,
	7: 12,
	8: 12,
	9: 12,
	".": 40,
	",": 40,
	"?": 20,
	"'": 40,
	"!": 15,
	"-": 15,
	":": 5,
	"/": 5,
	"(": 3,
	")": 3,
	"@": 3,
	"+": 3,
	"=": 3
}, Is = 450, Ls = [
	["OUI", 320],
	["NON", 280],
	["OK", 260],
	["MERCI", 230],
	["SALUT", 230],
	["BONJOUR", 150],
	["BONSOIR", 90],
	["CA VA ?", 190],
	["CA VA", 150],
	["TOUT VA BIEN", 90],
	["J'ARRIVE", 170],
	["JE SUIS LA", 110],
	["OU ES TU ?", 150],
	["ATTENDS", 110],
	["ATTENDEZ", 70],
	["REPETE", 100],
	["COMPRIS", 110],
	["PAS COMPRIS", 90],
	["D'ACCORD", 130],
	["AIDE", 110],
	["URGENT", 80],
	["DANGER", 60],
	["STOP", 70],
	["GO", 70],
	["VIENS", 90],
	["JE VIENS", 80],
	["MAINTENANT", 70],
	["PLUS TARD", 80],
	["DEMAIN", 60],
	["A BIENTOT", 100],
	["A TOI", 70],
	["S'IL TE PLAIT", 60],
	["PAS DE SOUCI", 60],
	["BIEN RECU", 90],
	["JE NE SAIS PAS", 60],
	["BRAVO", 40],
	["BONNE NUIT", 50],
	["FIN", 50]
];
function Rs(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
	return t >>> 0;
}
function zs(e) {
	let t = e.length;
	if (t === 2) return [[e[0]], [e[1]]];
	let n = [0];
	for (let t of e) n.push(n[n.length - 1] + t.w);
	let r = n[t], i = Infinity, a = [1, 2];
	for (let e = 1; e < t - 1; e++) for (let o = e + 1; o < t; o++) {
		let t = [
			n[e],
			n[o] - n[e],
			r - n[o]
		], s = Math.abs(t[0] / r - Ns[1]) + Math.abs(t[1] / r - Ns[2]) + Math.abs(t[2] / r - Ns[3]);
		s < i - 1e-12 && (i = s, a = [e, o]);
	}
	return [
		e.slice(0, a[0]),
		e.slice(a[0], a[1]),
		e.slice(a[1])
	];
}
function Bs(e) {
	if (e.length === 1) return {
		sym: e[0].id,
		kids: []
	};
	let t = { kids: [] };
	return zs(e).forEach((e, n) => {
		t.kids[n + 1] = Bs(e);
	}), t;
}
function Vs(e, t, n) {
	if (e.sym !== void 0) n[e.sym] = t;
	else for (let r = 1; r <= 3; r++) {
		let i = e.kids[r];
		i && Vs(i, [...t, r], n);
	}
}
var Hs = /* @__PURE__ */ new Map();
function Us(e, t) {
	let n = [], r = /* @__PURE__ */ new Set();
	for (let t of e ?? Ls) {
		let [e, i] = typeof t == "string" ? [t, 100] : t, a = Ds(e);
		!a || r.has(a) || n.length >= 200 || a.length < 2 && !a.includes(" ") || (r.add(a), n.push([a, Number.isFinite(i) && i > 0 ? i : 100]));
	}
	let i = [];
	for (let e of t ?? []) {
		let t = Ds(String(e));
		t && !i.includes(t) && i.length < 26 && i.push(t);
	}
	let a = n.map(([e, t]) => `${e}=${t}`).join("|") + (i.length ? `@${i.join("|")}` : ""), o = Hs.get(a);
	if (o) return o;
	let s = [], c = [];
	for (let e of [" ", ...Object.keys(Ts)]) s.push(e), c.push({
		id: s.length - 1,
		w: Fs[e] ?? 10
	});
	s.push("");
	let l = s.length - 1;
	c.push({
		id: l,
		w: Is
	});
	let u = /* @__PURE__ */ new Map();
	for (let [e, t] of n) s.push(e), c.push({
		id: s.length - 1,
		w: t
	}), u.set(e, s.length - 1);
	let d = Bs([...c].sort((e, t) => t.w - e.w || e.id - t.id)), f = [];
	Vs(d, [], f);
	let p = c.filter((e) => e.id !== l && s[e.id].length === 1), m = p.reduce((e, t) => e + t.w, 0), h = p.reduce((e, t) => e + t.w * f[t.id].reduce((e, t) => e + t, 0), 0) / m, g = {
		roster: i,
		idTrits: i.length === 0 ? 0 : i.length <= 8 ? 2 : 3,
		texts: s,
		eot: l,
		codes: f,
		root: d,
		phrases: u,
		maxWords: Math.max(1, ...n.map(([e]) => e.split(" ").length)),
		space: 0,
		hash: Rs(`v1|${a}`),
		avgUnits: h
	};
	return Hs.set(a, g), g;
}
function Ws() {
	return Us();
}
function Gs(e, t = Ws()) {
	let n = Ds(e).split(" ").filter(Boolean), r = [], i = (e) => t.codes[e].reduce((e, t) => e + t, 0), a = 0;
	for (; a < n.length;) {
		r.length && r.push(t.space);
		let e = 0;
		for (let o = Math.min(t.maxWords, n.length - a); o >= 1; o--) {
			let s = n.slice(a, a + o).join(" "), c = t.phrases.get(s);
			if (c === void 0) continue;
			let l = [...s].reduce((e, n) => e + i(t.texts.indexOf(n)), 0);
			if (!(i(c) > l)) {
				r.push(c), e = o;
				break;
			}
		}
		if (e) a += e;
		else {
			for (let e of n[a]) r.push(t.texts.indexOf(e));
			a++;
		}
	}
	return r;
}
function Ks(e, t, n = 0) {
	let r = Rs(`${t.hash}:${n}:${e.join(",")}`) % 3 ** Ps, i = [];
	for (let e = 2; e >= 0; e--) i.push(Math.floor(r / 3 ** e) % 3);
	return i;
}
function qs(e, t = Ws(), n = "") {
	let r = Ds(e), i = r ? Gs(r, t) : [], a = [], o = [], s = 0, c = t.idTrits ? t.roster.indexOf(Ds(n)) + 1 : 0;
	if (i.length) for (let e = t.idTrits - 1; e >= 0; e--) a.push(Math.floor(c / 3 ** e) % 3 + 1), o.push(0);
	for (let e of i) {
		let n = t.codes[e];
		s += t.texts[e].length, n.forEach((r, i) => {
			a.push(r), o.push(i === n.length - 1 ? s : Math.max(0, s - t.texts[e].length));
		});
	}
	if (!i.length) return {
		intervals: [],
		chars: [],
		text: ""
	};
	for (let e of t.codes[t.eot]) a.push(e), o.push(s);
	for (let e of Ks(i, t, c)) a.push(e + 1), o.push(s);
	return a.length % 2 == 0 && (a.push(1), o.push(s)), {
		intervals: a,
		chars: o,
		text: r
	};
}
function Js(e, t = Ws(), n = "") {
	return qs(e, t, n).intervals.join("");
}
function Ys(e, t, n = 0, r = 5, i = Ws(), a = "") {
	let o = qs(e, i, a);
	if (!o.intervals.length) return [];
	let s = Math.max(1, t), c = Math.min(Math.max(0, n), s * .8), l = [{
		on: !0,
		ms: (Math.max(4, r || 5) + 2) * s - c,
		chars: 0
	}, {
		on: !1,
		ms: 3 * s + c,
		chars: 0
	}];
	return o.intervals.forEach((e, t) => {
		let n = t % 2 == 0;
		l.push({
			on: n,
			ms: e * s + (n ? -c : c),
			chars: o.chars[t]
		});
	}), l;
}
var Xs = class {
	constructor(e = Ws()) {
		this.table = e, this.text = "", this.unit = 0, this.speaker = "", this.error = "", this.ok = !1, this.state = "idle", this.who = 0, this.idRead = 0, this.ids = [], this.trits = [], this.unitLit = 0, this.unitDark = 0, this.expectLit = !0, this.node = e.root;
	}
	setTable(e) {
		this.table = e, this.reset();
	}
	reset() {
		this.text = "", this.speaker = "", this.who = 0, this.idRead = 0, this.error = "", this.ok = !1, this.state = "idle", this.node = this.table.root, this.ids = [], this.trits = [], this.expectLit = !0;
	}
	get started() {
		return this.state !== "idle" && this.state !== "end";
	}
	start(e, t) {
		this.reset(), this.unitLit = e / Math.max(1, t), this.unit = this.unitLit, this.state = "gap";
	}
	fail(e) {
		return this.error = e, this.state = "end", "error";
	}
	feed(e, t) {
		if (this.state === "idle" || this.state === "end") return "more";
		if (this.state === "gap") {
			if (e) return this.fail("étalonnage");
			let n = t / this.unitLit;
			return n < 2 || n > 4.5 ? this.fail("étalonnage") : (this.unitDark = t / 3, this.state = this.table.idTrits ? "id" : "data", this.expectLit = !0, "more");
		}
		if (e !== this.expectLit) return this.fail("alternance");
		this.expectLit = !this.expectLit;
		let n = t / (e ? this.unitLit : this.unitDark);
		if (n < .5 || n > 4.5) return this.fail("durée");
		let r = n < 1.5 ? 1 : n < 2.5 ? 2 : 3;
		if (this.state === "id") return this.who = this.who * 3 + (r - 1), ++this.idRead < this.table.idTrits ? "more" : this.who > this.table.roster.length ? this.fail("identité") : (this.speaker = this.who ? this.table.roster[this.who - 1] : "", this.state = "data", "more");
		if (this.state === "check") return this.trits.push(r - 1), this.trits.length < Ps ? "more" : Ks(this.ids, this.table, this.who).some((e, t) => e !== this.trits[t]) ? this.fail("contrôle") : (this.ok = !0, this.state = "end", "done");
		let i = this.node.kids[r];
		return i ? i.sym === void 0 ? (this.node = i, "more") : (this.node = this.table.root, i.sym === this.table.eot ? (this.state = "check", "more") : (this.ids.push(i.sym), this.text += this.table.texts[i.sym], "more")) : this.fail("code");
	}
}, Zs = "sonic-morse", U = class extends o {
	constructor(...e) {
		super(...e), this.unit = 300, this.trim = 0, this.drive = "", this.textFrom = "", this.sendFrom = "", this.source = "", this.target = "", this.autoUnit = !1, this.endUnits = 12, this.guardMs = 1500, this.minChars = 2, this.startUnits = 5, this.codec = "morse", this.phrases = "", this.roster = "", this.identity = "", this.params = "", this.control = "", this.outDataProvider = "", this.live = {}, this.unsubs = [], this.sendTrigger = new Ee(), this.cancelTrigger = new Ee(), this.queue = [], this.steps = [], this.stepIndex = 0, this.stepAt = 0, this.txTimer = null, this.txText = "", this.txChars = 0, this.lampOn = !1, this.guardUntil = 0, this.decoder = new js(), this.fastDecoder = new Xs(), this.rxCodec = null, this.startMs = 0, this.tableKey = null, this.fastTable = Us(), this.lastEdge = 0, this.rxTimer = null, this.silentSince = 0, this.lastReceived = "", this.lastSent = "", this.sent = 0, this.received = 0, this.dropped = 0, this.errors = 0, this.rxOpen = !1, this.rxStarted = !1;
	}
	static {
		this.styles = s`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.applySettings(), this.publish();
	}
	disconnectedCallback() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.stopTx(), this.rxTimer && clearTimeout(this.rxTimer), this.rxTimer = null, super.disconnectedCallback();
	}
	updated(e) {
		[
			"params",
			"control",
			"textFrom",
			"sendFrom",
			"source"
		].some((t) => e.has(t)) && this.listen(), this.applySettings();
	}
	settings() {
		let e = {
			codec: this.codec === "fast" ? "fast" : "morse",
			unit: w(this.unit, 20, 5e3) ?? 300,
			trim: w(this.trim, 0, 2e3) ?? 0,
			autoUnit: !!this.autoUnit,
			endUnits: w(this.endUnits, 8, 100) ?? 12,
			guardMs: w(this.guardMs, 0, 1e4) ?? 1500,
			minChars: Math.round(w(this.minChars, 1, 20) ?? 2),
			startUnits: Qs(this.startUnits) ?? 5,
			identity: String(this.identity ?? ""),
			roster: String(this.roster ?? ""),
			...this.live
		};
		return e.codec === "fast" && e.startUnits === 0 && (e.startUnits = 5), e;
	}
	table() {
		let e = this.settings().roster.trim(), t = `${this.phrases.trim()}@${e}`;
		return t !== this.tableKey && (this.tableKey = t, this.fastTable = Us($s(this.phrases.trim()), ec(e)), this.fastDecoder.setTable(this.fastTable)), this.fastTable;
	}
	getState() {
		let e = this.txTimer !== null, t = this.txText.length, n = Math.min(this.txChars, t), r = t ? n / t : 0, i = this.steps.reduce((e, t) => e + t.ms, 0), a = e ? this.steps.slice(0, this.stepIndex).reduce((e, t) => e + t.ms, 0) : i;
		return {
			status: e ? "sending" : this.listening() ? "receiving" : "idle",
			on: this.lampOn,
			tx: {
				text: this.txText,
				signs: this.settings().codec === "fast" ? Js(this.txText, this.table(), this.settings().identity) : Os(this.txText),
				done: this.txText.slice(0, n),
				rest: this.txText.slice(n),
				chars: n,
				total: t,
				progress: Math.round(r * 100) / 100,
				percent: Math.round(r * 100),
				duration: Math.round(i),
				elapsed: Math.round(a),
				remaining: Math.max(0, Math.ceil((i - a) / 1e3)),
				timePercent: i ? Math.round(a / i * 100) : 0,
				queue: this.queue.length
			},
			rx: this.rxCodec === "fast" ? {
				text: this.fastDecoder.text,
				signs: "",
				unit: Math.round(this.fastDecoder.unit),
				codec: "fast",
				speaker: this.fastDecoder.speaker
			} : {
				text: this.decoder.text,
				signs: this.decoder.signs,
				unit: Math.round(this.decoder.unit),
				codec: this.rxCodec ?? "",
				speaker: ""
			},
			codec: this.settings().codec,
			lastReceived: this.lastReceived,
			lastSent: this.lastSent,
			sent: this.sent,
			received: this.received,
			dropped: this.dropped,
			errors: this.errors,
			settings: this.settings()
		};
	}
	send(e) {
		let t = Ds(e);
		t && (this.queue.push(t), this.txTimer === null ? this.next() : this.publish());
	}
	cancel() {
		this.queue = [], this.stopTx(), this.publish();
	}
	next() {
		let e = this.queue.shift();
		if (e === void 0) {
			this.publish();
			return;
		}
		let t = this.settings();
		this.txText = e, this.txChars = 0, this.steps = t.codec === "fast" ? Ys(e, t.unit, t.trim, t.startUnits, this.table(), t.identity) : As(e, t.unit, t.trim, t.startUnits), this.stepIndex = 0, this.stepAt = performance.now(), this.resetRx(), this.step();
	}
	step() {
		let e = this.steps[this.stepIndex];
		e ? (this.stepAt += e.ms, this.txTimer = setTimeout(() => {
			this.txChars = e.chars, this.stepIndex++, this.step();
		}, Math.max(0, this.stepAt - performance.now())), this.lamp(e.on), this.publish()) : this.finish();
	}
	finish() {
		this.txTimer = null, this.lamp(!1), this.guardUntil = performance.now() + this.settings().guardMs, this.lastSent = this.txText, this.sent++, this.txChars = this.txText.length;
		let e = this.target.trim();
		e && A(e, {
			type: "morse:sent",
			payload: { text: this.txText }
		}), this.dispatchEvent(new CustomEvent("morse-sent", {
			detail: { text: this.txText },
			bubbles: !0,
			composed: !0
		})), this.queue.length ? this.next() : this.publish();
	}
	stopTx() {
		this.txTimer && clearTimeout(this.txTimer);
		let e = this.txTimer !== null;
		this.txTimer = null, this.steps = [], (e || this.lampOn) && (this.lamp(!1), this.guardUntil = performance.now() + this.settings().guardMs);
	}
	lamp(e) {
		this.lampOn = e;
		let t = this.drive.trim();
		if (!t) return;
		let n = t.lastIndexOf(".");
		if (n < 0) {
			y(t, e);
			return;
		}
		let r = t.slice(0, n), i = t.slice(n + 1), a = _(r).get();
		y(r, {
			...a && typeof a == "object" && !Array.isArray(a) ? a : {},
			[i]: e
		});
	}
	heard() {
		return this.decoder.text.replace(/[\s?]/g, "").length + +!!this.decoder.signs;
	}
	listening() {
		let e = this.settings();
		return e.startUnits > 0 ? this.rxStarted : this.heard() >= e.minChars;
	}
	resetRx() {
		this.decoder.reset(), this.fastDecoder.reset(), this.rxCodec = null, this.rxOpen = !1, this.rxStarted = !1, this.rxTimer && clearTimeout(this.rxTimer), this.rxTimer = null;
	}
	feedEdge(e) {
		if (this.txTimer !== null || performance.now() < this.guardUntil) {
			this.rxOpen = !1;
			return;
		}
		let t = this.settings().startUnits;
		if (e.on) {
			if (this.rxOpen = !0, this.rxTimer && clearTimeout(this.rxTimer), this.rxTimer = null, t === 0) e.dur > 0 && this.decoder.silence(e.dur);
			else if (this.rxStarted && e.dur > 0) {
				if (this.rxCodec === null && (this.rxCodec = this.startMs / e.dur >= (t + 1) / 3 ? "fast" : "morse", this.rxCodec === "fast" && this.fastDecoder.start(this.startMs, t + 2)), this.rxCodec === "fast") {
					if (this.feedFast(!1, e.dur)) return;
				} else this.decoder.silence(e.dur);
			}
		} else {
			if (!this.rxOpen) return;
			if (this.rxOpen = !1, t > 0 && e.dur >= (t - 1) * this.decoder.unit) this.decoder.text = "", this.decoder.signs = "", this.fastDecoder.reset(), this.rxStarted = !0, this.rxCodec = null, this.startMs = e.dur;
			else if (t > 0 && !this.rxStarted) return;
			else if (this.rxCodec === "fast") {
				if (this.feedFast(!0, e.dur)) return;
			} else this.decoder.light(e.dur);
			this.silentSince = performance.now(), this.watchSilence();
		}
		this.publish();
	}
	feedFast(e, t) {
		let n = this.fastDecoder.feed(e, t);
		if (n === "more") return !1;
		let r = this.fastDecoder.text.trim(), i = Math.round(this.fastDecoder.unit), a = this.fastDecoder.speaker, o = n === "done";
		if (this.fastDecoder.reset(), this.rxStarted = !1, this.rxCodec = null, this.rxTimer && clearTimeout(this.rxTimer), this.rxTimer = null, !o) this.errors++;
		else if (r.replace(/\s/g, "").length < this.settings().minChars) this.dropped++;
		else {
			this.lastReceived = r, this.received++;
			let e = this.target.trim();
			e && A(e, {
				type: "morse:message",
				payload: {
					text: r,
					unit: i,
					speaker: a
				}
			}), this.dispatchEvent(new CustomEvent("morse-message", {
				detail: {
					text: r,
					unit: i,
					speaker: a
				},
				bubbles: !0,
				composed: !0
			}));
		}
		return this.publish(), !0;
	}
	watchSilence() {
		this.rxTimer && clearTimeout(this.rxTimer);
		let e = this.decoder.unit, t = this.settings().endUnits, n = this.rxCodec === "fast", r = (n ? [t] : [
			2,
			5,
			t
		]).map((t) => t * e), i = () => {
			let a = performance.now() - this.silentSince;
			if (n || this.decoder.silence(a), a >= t * e) {
				this.rxTimer = null, n ? (this.rxStarted && this.errors++, this.fastDecoder.reset(), this.rxStarted = !1, this.rxCodec = null, this.publish()) : this.complete();
				return;
			}
			this.publish();
			let o = r.find((e) => e > a) ?? t * e;
			this.rxTimer = setTimeout(i, Math.max(10, o - a + 5));
		};
		this.rxTimer = setTimeout(i, r[0] + 5);
	}
	complete() {
		let e = this.decoder.text.trim(), t = Math.round(this.decoder.unit), n = this.heard() >= this.settings().minChars;
		if (this.decoder.text = "", this.decoder.signs = "", this.rxStarted = !1, this.rxCodec = null, e && !n && this.dropped++, e && n) {
			this.lastReceived = e, this.received++;
			let n = this.target.trim();
			n && A(n, {
				type: "morse:message",
				payload: {
					text: e,
					unit: t
				}
			}), this.dispatchEvent(new CustomEvent("morse-message", {
				detail: {
					text: e,
					unit: t
				},
				bubbles: !0,
				composed: !0
			}));
		}
		this.publish();
	}
	listen() {
		if (this.unsubs.forEach((e) => e()), this.unsubs = [], this.sendTrigger.reset(), this.cancelTrigger.reset(), this.live = {}, this.params && this.unsubs.push(C(this.params, (e) => {
			this.live = tc(e), this.applySettings(), this.publish();
		})), this.control && this.unsubs.push(C(this.control, (e) => {
			this.cancelTrigger.feed(e?.cancel) && this.cancel();
		})), this.sendFrom && (this.sendTrigger.feed(_(this.sendFrom).get()), this.unsubs.push(C(this.sendFrom, (e) => {
			if (!this.sendTrigger.feed(e)) return;
			let t = this.textFrom ? _(this.textFrom).get() : "";
			this.send(typeof t == "string" ? t : "");
		}))), this.source) {
			this.lastEdge = 0;
			let e = performance.now();
			this.unsubs.push(C(this.source, (t) => {
				let n = t?.events;
				if (Array.isArray(n)) {
					(n.length ? n[n.length - 1].n : 0) < this.lastEdge && (this.lastEdge = 0);
					for (let t of n) t.n <= this.lastEdge || (this.lastEdge = t.n, t.t >= e && this.feedEdge(t));
				}
			}));
		}
	}
	applySettings() {
		let e = this.settings();
		e.codec === "fast" && this.table(), this.decoder.opts.autoUnit = e.autoUnit, this.decoder.opts.unit !== e.unit && this.decoder.setUnit(e.unit);
	}
	publish() {
		let e = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		e && y(e, this.getState());
	}
};
T([f({ type: Number })], U.prototype, "unit", void 0), T([f({ type: Number })], U.prototype, "trim", void 0), T([f({ type: String })], U.prototype, "drive", void 0), T([f({
	type: String,
	attribute: "text-from"
})], U.prototype, "textFrom", void 0), T([f({
	type: String,
	attribute: "send-from"
})], U.prototype, "sendFrom", void 0), T([f({ type: String })], U.prototype, "source", void 0), T([f({ type: String })], U.prototype, "target", void 0), T([f({
	type: Boolean,
	attribute: "auto-unit"
})], U.prototype, "autoUnit", void 0), T([f({
	type: Number,
	attribute: "end-units"
})], U.prototype, "endUnits", void 0), T([f({
	type: Number,
	attribute: "guard-ms"
})], U.prototype, "guardMs", void 0), T([f({
	type: Number,
	attribute: "min-chars"
})], U.prototype, "minChars", void 0), T([f({
	type: Number,
	attribute: "start-units"
})], U.prototype, "startUnits", void 0), T([f({ type: String })], U.prototype, "codec", void 0), T([f({ type: String })], U.prototype, "phrases", void 0), T([f({ type: String })], U.prototype, "roster", void 0), T([f({ type: String })], U.prototype, "identity", void 0), T([f({ type: String })], U.prototype, "params", void 0), T([f({ type: String })], U.prototype, "control", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], U.prototype, "outDataProvider", void 0), U = T([d(Zs)], U);
function Qs(e) {
	let t = w(e, 0, 20);
	if (t !== void 0) return t === 0 ? 0 : Math.max(4, t);
}
function $s(e) {
	if (e) try {
		let t = JSON.parse(e);
		if (!Array.isArray(t)) return;
		let n = [];
		for (let e of t) typeof e == "string" ? n.push(e) : Array.isArray(e) && typeof e[0] == "string" && n.push([e[0], Number(e[1])]);
		return n;
	} catch {
		return;
	}
}
function ec(e) {
	if (e) try {
		let t = JSON.parse(e);
		return Array.isArray(t) ? t.filter((e) => typeof e == "string") : void 0;
	} catch {
		return;
	}
}
function tc(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {};
	(t.codec === "fast" || t.codec === "morse") && (n.codec = t.codec);
	let r = w(t.unit, 20, 5e3);
	r !== void 0 && (n.unit = r);
	let i = w(t.trim, 0, 2e3);
	i !== void 0 && (n.trim = i);
	let a = De(t.autoUnit);
	a !== void 0 && (n.autoUnit = a);
	let o = w(t.endUnits, 8, 100);
	o !== void 0 && (n.endUnits = o);
	let s = w(t.guardMs, 0, 1e4);
	s !== void 0 && (n.guardMs = s);
	let c = w(t.minChars, 1, 20);
	c !== void 0 && (n.minChars = Math.round(c));
	let l = Qs(t.startUnits);
	return l !== void 0 && (n.startUnits = l), typeof t.identity == "string" && (n.identity = t.identity), Array.isArray(t.roster) ? n.roster = JSON.stringify(t.roster) : typeof t.roster == "string" && (n.roster = t.roster), n;
}
// src/shared/media/luma.ts
function nc(e, t, n) {
	let r = Math.min(t * n, Math.floor(e.length / 4));
	if (r <= 0 || t <= 0) return {
		level: 0,
		peak: 0,
		peakX: .5,
		peakY: .5
	};
	let i = 0, a = -1, o = 0;
	for (let t = 0; t < r; t++) {
		let n = t * 4, r = .2126 * e[n] + .7152 * e[n + 1] + .0722 * e[n + 2];
		i += r, r > a && (a = r, o = t);
	}
	let s = Math.max(1, Math.ceil(r / t));
	return {
		level: i / r / 255,
		peak: Math.max(0, a) / 255,
		peakX: (o % t + .5) / t,
		peakY: (Math.floor(o / t) + .5) / s
	};
}
function rc(e) {
	let t = {
		x: 0,
		y: 0,
		w: 1,
		h: 1
	}, n = Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : [];
	if (n.length !== 4) return t;
	let [r, i, a, o] = n.map((e) => Number(e));
	if (![
		r,
		i,
		a,
		o
	].every(Number.isFinite) || a <= 0 || o <= 0) return t;
	let s = Math.min(1, Math.max(0, r)), c = Math.min(1, Math.max(0, i));
	return {
		x: s,
		y: c,
		w: Math.min(1 - s, a),
		h: Math.min(1 - c, o)
	};
}
var W = {
	detect: "level",
	threshold: null,
	minContrast: .06,
	adaptMs: 5e3,
	hysteresis: .2,
	jumpMs: 120,
	jumpRatio: .4,
	maxOnMs: 0
}, ic = class {
	constructor(e = {}) {
		this.lo = 0, this.hi = 0, this.on = !1, this.signal = !1, this.edges = 0, this.scale = 0, this.prev = null, this.hist = [], this.lastEdgeT = null, this.markOn = null, this.markOff = null, this.armedOn = !1, this.armedOff = !1, this.opts = {
			...W,
			...e
		};
	}
	reset() {
		this.lo = 0, this.hi = 0, this.on = !1, this.signal = !1, this.edges = 0, this.scale = 0, this.prev = null, this.hist = [], this.lastEdgeT = null, this.markOn = null, this.markOff = null, this.armedOn = !1, this.armedOff = !1;
	}
	mark(e, t) {
		t ? (this.markOn = e, this.armedOn = !0) : (this.markOff = e, this.armedOff = !0);
	}
	get contrast() {
		return Math.max(0, this.hi - this.lo);
	}
	feed(e, t) {
		if (!Number.isFinite(e) || !Number.isFinite(t)) return null;
		let n = this.prev;
		if (this.prev = {
			t: e,
			v: t
		}, !n) return this.lo = t, this.hi = t, this.hist = [{
			t: e,
			v: t
		}], null;
		let r = Math.min(1e3, Math.max(0, e - n.t)), i = this.opts.adaptMs > 0 ? 1 - Math.exp(-r / this.opts.adaptMs) : 1;
		this.lo = t < this.lo ? t : this.lo + (t - this.lo) * i, this.hi = t > this.hi ? t : this.hi + (t - this.hi) * i;
		let a = this.opts.detect === "jump" ? this.jump(e, t, i) : this.level(e, t, n);
		this.hist.push({
			t: e,
			v: t
		});
		let o = e - Math.max(500, this.opts.jumpMs * 3);
		for (; this.hist.length > 2 && this.hist[0].t < o;) this.hist.shift();
		return a === null ? null : this.emit(a, t);
	}
	level(e, t, n) {
		let r, i, a = this.opts.threshold;
		if (a !== null && Number.isFinite(a)) this.signal = !0, r = a + .02, i = a - .02;
		else {
			let e = this.hi - this.lo;
			if (this.signal = e >= this.opts.minContrast, !this.signal) return null;
			let t = Math.min(.8, Math.max(0, this.opts.hysteresis)) / 2;
			r = this.lo + e * (.5 + t), i = this.lo + e * (.5 - t);
		}
		let o = !this.on && t > r ? !0 : this.on && t < i ? !1 : this.on;
		if (o === this.on) return this.overdue(e);
		let s = o ? r : i, c = e;
		return t !== n.v && (o ? n.v < s : n.v > s) && (c = n.t + (s - n.v) / (t - n.v) * (e - n.t), c = Math.min(e, Math.max(n.t, c))), c;
	}
	jump(e, t, n) {
		let r = e - Math.max(1, this.opts.jumpMs), i = this.hist.length - 1;
		for (; i > 0 && this.hist[i - 1].t >= r;) i--;
		let a = Infinity, o = -Infinity;
		for (let e = i; e < this.hist.length; e++) a = Math.min(a, this.hist[e].v), o = Math.max(o, this.hist[e].v);
		let s = t - a, c = o - t;
		this.scale = Math.max(s, c, this.scale * (1 - n)), this.signal = this.scale >= this.opts.minContrast;
		let l = Math.max(this.opts.minContrast, Math.min(1, Math.max(0, this.opts.jumpRatio)) * this.scale), u = !this.on && s > l ? !0 : this.on && c > l ? !1 : this.on;
		if (u === this.on) return this.overdue(e);
		let d = [...this.hist.slice(i), {
			t: e,
			v: t
		}], f = 0, p = e;
		for (let e = 1; e < d.length; e++) {
			let t = u ? d[e].v - d[e - 1].v : d[e - 1].v - d[e].v;
			t > f && (f = t, p = (d[e - 1].t + d[e].t) / 2);
		}
		return p;
	}
	overdue(e) {
		let t = this.opts.maxOnMs;
		return !this.on || !(t > 0) || this.lastEdgeT === null || e - this.lastEdgeT <= t ? null : e;
	}
	emit(e, t) {
		let n = !this.on;
		this.on = n, this.edges++;
		let r = this.lastEdgeT === null ? 0 : e - this.lastEdgeT;
		this.lastEdgeT = e;
		let i = null, a = null;
		return n ? (this.armedOn && this.markOn !== null && (i = e - this.markOn), this.armedOn = !1, this.markOn !== null && this.markOff !== null && this.markOff <= this.markOn && (a = this.markOn - this.markOff)) : (this.armedOff && this.markOff !== null && (i = e - this.markOff), this.armedOff = !1, this.markOn !== null && this.markOff !== null && this.markOn <= this.markOff && (a = this.markOff - this.markOn)), {
			n: this.edges,
			on: n,
			t: e,
			dur: r,
			level: t,
			sinceMark: i,
			markGap: a
		};
	}
}, ac = "sonic-luma", oc = 300, sc = ["mean", "peak"], cc = (e) => Math.round(e * 10) / 10, lc = (e) => Math.round(e * 1e4) / 1e4;
function uc(e) {
	return {
		n: e.n,
		on: e.on,
		t: cc(e.t),
		dur: cc(e.dur),
		level: lc(e.level),
		sinceMark: e.sinceMark === null ? null : cc(e.sinceMark),
		markGap: e.markGap === null ? null : cc(e.markGap)
	};
}
function dc(e) {
	return typeof e == "string" ? e !== "" && e !== "false" && e !== "0" : !!e;
}
var G = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.measure = "mean", this.region = "", this.resolution = 64, this.detect = "level", this.jumpMs = W.jumpMs, this.jumpRatio = W.jumpRatio, this.maxOnMs = W.maxOnMs, this.threshold = "auto", this.minContrast = W.minContrast, this.adaptMs = W.adaptMs, this.hysteresis = W.hysteresis, this.interval = 100, this.maxEvents = 32, this.markFrom = "", this.target = "", this.type = "edge", this.params = "", this.control = "", this.outDataProvider = "", this.detector = new ic(), this.live = {}, this.unsubs = [], this.syncTimer = null, this.attached = null, this.detachSource = null, this.raf = 0, this.lastSeq = -1, this.canvas = null, this.events = [], this.last = null, this.level = 0, this.peak = 0, this.peakX = .5, this.peakY = .5, this.fps = 0, this.lastT = null, this.clock = null, this.status = "idle", this.error = null, this.lastPublish = -Infinity, this.resetTrigger = new Ee(), this.markState = !1;
	}
	static {
		this.styles = s`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.sync(), this.syncTimer = setInterval(() => this.sync(), oc), this.publish(!0);
	}
	disconnectedCallback() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.syncTimer && clearInterval(this.syncTimer), this.syncTimer = null, this.detach(), super.disconnectedCallback();
	}
	updated(e) {
		(e.has("params") || e.has("control") || e.has("markFrom")) && this.listen(), e.has("source") && this.sync(), this.applySettings();
	}
	getState() {
		let e = this.detector;
		return {
			status: this.status,
			error: this.error,
			active: this.settings().active,
			level: lc(this.level),
			peak: lc(this.peak),
			peakX: lc(this.peakX),
			peakY: lc(this.peakY),
			lo: lc(e.lo),
			hi: lc(e.hi),
			contrast: lc(e.contrast),
			signal: e.signal,
			on: e.on,
			edges: e.edges,
			last: this.last,
			events: [...this.events],
			fps: cc(this.fps),
			clock: this.clock,
			settings: this.settings()
		};
	}
	reset() {
		this.detector.reset(), this.events = [], this.last = null, this.lastT = null, this.fps = 0, this.publish(!0);
	}
	settings() {
		let e = w(this.threshold === "auto" ? void 0 : this.threshold, 0, 1);
		return {
			active: !0,
			measure: sc.includes(this.measure) ? this.measure : "mean",
			region: this.region,
			resolution: Math.round(w(this.resolution, 8, 160) ?? 64),
			detect: this.detect === "jump" ? "jump" : "level",
			threshold: e ?? null,
			minContrast: w(this.minContrast, 0, 1) ?? W.minContrast,
			adaptMs: w(this.adaptMs, 0, 6e5) ?? W.adaptMs,
			hysteresis: w(this.hysteresis, 0, .8) ?? W.hysteresis,
			jumpMs: w(this.jumpMs, 1, 5e3) ?? W.jumpMs,
			jumpRatio: w(this.jumpRatio, 0, 1) ?? W.jumpRatio,
			maxOnMs: w(this.maxOnMs, 0, 6e5) ?? W.maxOnMs,
			interval: w(this.interval, 16, 5e3) ?? 100,
			...this.live
		};
	}
	listen() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.resetTrigger.reset(), this.live = {}, this.params && this.unsubs.push(C(this.params, (e) => {
			this.live = fc(e), this.applySettings(), this.publish(!0);
		})), this.control && this.unsubs.push(C(this.control, (e) => {
			this.resetTrigger.feed(e?.reset) && this.reset();
		})), this.markFrom && (this.markState = !1, this.unsubs.push(C(this.markFrom, (e) => {
			let t = dc(e);
			t !== this.markState && (this.markState = t, this.detector.mark(performance.now(), t));
		})));
	}
	applySettings() {
		let e = this.settings();
		this.detector.opts = {
			detect: e.detect,
			threshold: e.threshold,
			minContrast: e.minContrast,
			adaptMs: e.adaptMs,
			hysteresis: e.hysteresis,
			jumpMs: e.jumpMs,
			jumpRatio: e.jumpRatio,
			maxOnMs: e.maxOnMs
		};
	}
	resolve() {
		if (!this.source.startsWith("#")) return null;
		let e = this.source.slice(1);
		return this.getRootNode().getElementById?.(e) ?? document.getElementById(e);
	}
	sync() {
		let e = this.resolve(), t = e && Me(e) ? e : null;
		if (t === this.attached) {
			!t && this.source && this.status !== "error" && this.fail("source introuvable");
			return;
		}
		if (this.detach(), !t) {
			this.source && this.fail("source introuvable");
			return;
		}
		this.attached = t, this.error = null, this.status = "idle";
		let n = t;
		if (typeof n.addFrameListener == "function") this.detachSource = n.addFrameListener((e) => this.feedFrame(e));
		else {
			let e = () => {
				this.raf = requestAnimationFrame(e), this.tick(performance.now());
			};
			this.raf = requestAnimationFrame(e);
		}
		this.publish(!0);
	}
	detach() {
		this.detachSource?.(), this.detachSource = null, this.raf && cancelAnimationFrame(this.raf), this.raf = 0, this.attached = null, this.lastSeq = -1;
	}
	fail(e) {
		this.status = "error", this.error = e, this.publish(!0);
	}
	feedFrame(e) {
		let t = e.captureTime, n = t !== null && Math.abs(e.time - t) < 1e3;
		this.sample(n ? t : e.time, n ? "capture" : "frame");
	}
	tick(e) {
		let t = this.attached;
		if (!t || !Me(t)) return;
		let n = t.frameSeq;
		n !== this.lastSeq && (this.lastSeq = n, this.sample(e, "poll"));
	}
	readPixels(e, t) {
		let n = e, r = (typeof n.getFrameSource == "function" ? n.getFrameSource() : null) ?? (Me(e) ? e.getFrameCanvas() : null);
		if (!r) return null;
		let i = r.videoWidth || r.width || 0, a = r.videoHeight || r.height || 0;
		if (!i || !a) return null;
		let o = rc(t.region), s = Math.max(1, o.w * i), c = Math.max(1, o.h * a), l = Math.max(1, Math.min(t.resolution, Math.round(s))), u = Math.max(1, Math.min(160, Math.round(l * c / s))), d = this.canvas ??= document.createElement("canvas");
		(d.width !== l || d.height !== u) && (d.width = l, d.height = u);
		let f = d.getContext("2d", { willReadFrequently: !0 });
		if (!f) return null;
		f.imageSmoothingEnabled = !0, f.imageSmoothingQuality = "medium";
		try {
			return f.drawImage(r, o.x * i, o.y * a, s, c, 0, 0, l, u), {
				data: f.getImageData(0, 0, l, u).data,
				width: l,
				height: u
			};
		} catch {
			return null;
		}
	}
	sample(e, t) {
		let n = this.attached, r = this.settings();
		if (!n || !r.active) return;
		let i = this.readPixels(n, r);
		if (!i) return;
		let a = nc(i.data, i.width, i.height);
		if (this.level = a.level, this.peak = a.peak, this.peakX = a.peakX, this.peakY = a.peakY, this.clock = t, this.lastT !== null && e > this.lastT) {
			let t = 1e3 / (e - this.lastT);
			this.fps = this.fps ? this.fps + (t - this.fps) * .1 : t;
		}
		this.lastT = e;
		let o = this.status !== "ready";
		this.status = "ready", this.error = null;
		let s = this.detector.feed(e, r.measure === "peak" ? a.peak : a.level);
		if (s) {
			let e = uc(s);
			this.last = e, this.events.push(e);
			let t = Math.max(1, Math.round(w(this.maxEvents, 1, 256) ?? 32));
			this.events.length > t && this.events.splice(0, this.events.length - t);
			let n = this.target.trim();
			n && A(n, {
				type: this.type.trim() || "edge",
				payload: {
					...e,
					fps: cc(this.fps),
					clock: this.clock
				}
			}), this.dispatchEvent(new CustomEvent("luma-edge", {
				detail: e,
				bubbles: !0,
				composed: !0
			}));
		}
		this.publish(!!s || o);
	}
	publish(e) {
		let t = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		if (!t) return;
		let n = performance.now();
		!e && n - this.lastPublish < this.settings().interval || (this.lastPublish = n, y(t, this.getState()));
	}
};
T([f({ type: String })], G.prototype, "source", void 0), T([f({ type: String })], G.prototype, "measure", void 0), T([f({ type: String })], G.prototype, "region", void 0), T([f({ type: Number })], G.prototype, "resolution", void 0), T([f({ type: String })], G.prototype, "detect", void 0), T([f({
	type: Number,
	attribute: "jump-ms"
})], G.prototype, "jumpMs", void 0), T([f({
	type: Number,
	attribute: "jump-ratio"
})], G.prototype, "jumpRatio", void 0), T([f({
	type: Number,
	attribute: "max-on-ms"
})], G.prototype, "maxOnMs", void 0), T([f({ type: String })], G.prototype, "threshold", void 0), T([f({
	type: Number,
	attribute: "min-contrast"
})], G.prototype, "minContrast", void 0), T([f({
	type: Number,
	attribute: "adapt-ms"
})], G.prototype, "adaptMs", void 0), T([f({ type: Number })], G.prototype, "hysteresis", void 0), T([f({ type: Number })], G.prototype, "interval", void 0), T([f({
	type: Number,
	attribute: "max-events"
})], G.prototype, "maxEvents", void 0), T([f({
	type: String,
	attribute: "mark-from"
})], G.prototype, "markFrom", void 0), T([f({ type: String })], G.prototype, "target", void 0), T([f({ type: String })], G.prototype, "type", void 0), T([f({ type: String })], G.prototype, "params", void 0), T([f({ type: String })], G.prototype, "control", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], G.prototype, "outDataProvider", void 0), G = T([d(ac)], G);
function fc(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {};
	typeof t.active == "boolean" && (n.active = t.active), typeof t.measure == "string" && sc.includes(t.measure) && (n.measure = t.measure), typeof t.region == "string" && (n.region = t.region);
	let r = w(t.resolution, 8, 160);
	if (r !== void 0 && (n.resolution = Math.round(r)), t.threshold === "auto") n.threshold = null;
	else {
		let e = w(t.threshold, 0, 1);
		e !== void 0 && (n.threshold = e);
	}
	let i = w(t.minContrast, 0, 1);
	i !== void 0 && (n.minContrast = i);
	let a = w(t.adaptMs, 0, 6e5);
	a !== void 0 && (n.adaptMs = a);
	let o = w(t.hysteresis, 0, .8);
	o !== void 0 && (n.hysteresis = o), (t.detect === "level" || t.detect === "jump") && (n.detect = t.detect);
	let s = w(t.jumpMs, 1, 5e3);
	s !== void 0 && (n.jumpMs = s);
	let c = w(t.jumpRatio, 0, 1);
	c !== void 0 && (n.jumpRatio = c);
	let l = w(t.maxOnMs, 0, 6e5);
	l !== void 0 && (n.maxOnMs = l);
	let u = w(t.interval, 16, 5e3);
	return u !== void 0 && (n.interval = u), n;
}
// src/shared/media/cv.ts
function pc(e, t, n, r) {
	let i = r && r.length === t * n ? r : new Float32Array(t * n);
	for (let r = 0, a = 0; r < t * n; r++, a += 4) i[r] = (.2126 * e[a] + .7152 * e[a + 1] + .0722 * e[a + 2]) / 255;
	return i;
}
function mc(e, t, n, r, i) {
	let a = new Uint8Array(n * r), o = 0, s = 0, c = 0, l = n, u = r, d = -1, f = -1;
	for (let p = 0; p < r; p++) for (let r = 0; r < n; r++) {
		let m = p * n + r;
		Math.abs(t[m] - e[m]) <= i || (a[m] = 1, o++, s += r, c += p, r < l && (l = r), p < u && (u = p), r > d && (d = r), p > f && (f = p));
	}
	return o ? {
		level: o / (n * r),
		x: (s / o + .5) / n,
		y: (c / o + .5) / r,
		box: [
			l / n,
			u / r,
			(d + 1) / n,
			(f + 1) / r
		],
		mask: a
	} : {
		level: 0,
		x: null,
		y: null,
		box: null,
		mask: a
	};
}
function hc(e) {
	if (typeof e == "string") try {
		e = JSON.parse(e);
	} catch {
		return [];
	}
	let t = [], n = (e, n) => {
		let r = Array.isArray(n) ? n : n && typeof n == "object" ? [
			n.x,
			n.y,
			n.w,
			n.h
		] : null;
		if (!r || t.length >= 32) return;
		let [i, a, o, s] = r.map(Number);
		[
			i,
			a,
			o,
			s
		].every(Number.isFinite) && o > 0 && s > 0 && t.push({
			name: String(e),
			x: i,
			y: a,
			w: o,
			h: s
		});
	};
	if (Array.isArray(e)) e.forEach((e, t) => n(e?.name ?? `z${t}`, e));
	else if (e && typeof e == "object") for (let [t, r] of Object.entries(e)) n(t, r);
	return t;
}
function gc(e, t, n, r, i = !1) {
	let a = i ? 1 - r.x - r.w : r.x, o = Math.max(0, Math.floor(a * t)), s = Math.min(t, Math.ceil((a + r.w) * t)), c = Math.max(0, Math.floor(r.y * n)), l = Math.min(n, Math.ceil((r.y + r.h) * n)), u = 0, d = 0;
	for (let n = c; n < l; n++) for (let r = o; r < s; r++) d++, u += e[n * t + r];
	return d ? u / d : 0;
}
function _c(e, t, n, r, i) {
	return e.level = t, e.active ? (t >= r / 2 ? e.since = n : n - e.since >= i && (e.active = !1), !1) : t < r ? !1 : (e.active = !0, e.count++, e.since = n, !0);
}
var vc = (e) => (e /= 255, e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4), yc = (/* @__PURE__ */ new Float32Array(256)).map((e, t) => vc(t));
function bc(e, t, n) {
	let r = yc[e | 0], i = yc[t | 0], a = yc[n | 0], o = Math.cbrt(.4122214708 * r + .5363325363 * i + .0514459929 * a), s = Math.cbrt(.2119034982 * r + .6806995451 * i + .1073969566 * a), c = Math.cbrt(.0883024619 * r + .2817188376 * i + .6299787005 * a);
	return [
		.2104542553 * o + .793617785 * s - .0040720468 * c,
		1.9779984951 * o - 2.428592205 * s + .4505937099 * c,
		.0259040371 * o + .7827717662 * s - .808675766 * c
	];
}
function xc(e) {
	let t = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(e ?? "").trim());
	if (!t) return null;
	let n = t[1].length === 3 ? [...t[1]].map((e) => e + e).join("") : t[1];
	return [
		parseInt(n.slice(0, 2), 16),
		parseInt(n.slice(2, 4), 16),
		parseInt(n.slice(4, 6), 16)
	];
}
var Sc = (e, t, n) => "#" + [
	e,
	t,
	n
].map((e) => Math.round(e).toString(16).padStart(2, "0")).join("");
function Cc(e, t, n, r, i, a = .002, o = 5) {
	let [s, c, l] = bc(...r), u = t * n, d = new Uint8Array(u), f = i * i;
	for (let t = 0, n = 0; t < u; t++, n += 4) {
		let [r, i, a] = bc(e[n], e[n + 1], e[n + 2]), o = (r - s) * .5, u = i - c, p = a - l;
		o * o + u * u + p * p <= f && (d[t] = 1);
	}
	let p = new Int32Array(u).fill(-1), m = new Int32Array(u), h = [];
	for (let e = 0; e < u; e++) {
		if (!d[e] || p[e] >= 0) continue;
		let r = 0, i = 0, a = 0, o = 0, s = 0, c = t, l = n, f = 0, g = 0;
		for (m[i++] = e, p[e] = h.length; r < i;) {
			let u = m[r++], h = u % t, _ = (u - h) / t;
			a++, o += h, s += _, h < c && (c = h), _ < l && (l = _), h > f && (f = h), _ > g && (g = _), h > 0 && d[u - 1] && p[u - 1] < 0 && (p[u - 1] = p[e], m[i++] = u - 1), h < t - 1 && d[u + 1] && p[u + 1] < 0 && (p[u + 1] = p[e], m[i++] = u + 1), _ > 0 && d[u - t] && p[u - t] < 0 && (p[u - t] = p[e], m[i++] = u - t), _ < n - 1 && d[u + t] && p[u + t] < 0 && (p[u + t] = p[e], m[i++] = u + t);
		}
		h.push({
			x: (o / a + .5) / t,
			y: (s / a + .5) / n,
			area: a / u,
			box: [
				c / t,
				l / n,
				(f + 1) / t,
				(g + 1) / n
			]
		});
	}
	return h.filter((e) => e.area >= a).sort((e, t) => t.area - e.area).slice(0, o);
}
function wc(e, t, n, r, i, a = 1) {
	let o = Math.min(t - 1, Math.max(0, Math.floor(r * t))), s = Math.min(n - 1, Math.max(0, Math.floor(i * n))), c = 0, l = 0, u = 0, d = 0;
	for (let r = Math.max(0, s - a); r <= Math.min(n - 1, s + a); r++) for (let n = Math.max(0, o - a); n <= Math.min(t - 1, o + a); n++) {
		let i = (r * t + n) * 4;
		c += e[i], l += e[i + 1], u += e[i + 2], d++;
	}
	return [
		c / d,
		l / d,
		u / d
	];
}
// src/shared/media/sampler.ts
var Tc = class {
	constructor(e, t, n = () => {}) {
		this.host = e, this.onFrame = t, this.onMissing = n, this.source = "", this.interval = 50, this.cols = 64, this.reader = (e, t) => this.readCanvas(e, t), this.raf = 0, this.lastSeq = -1, this.lastT = -Infinity, this.canvas = null;
	}
	start() {
		if (this.raf) return;
		let e = (t) => {
			this.raf = requestAnimationFrame(e), this.tick(t);
		};
		this.raf = requestAnimationFrame(e);
	}
	stop() {
		this.raf && cancelAnimationFrame(this.raf), this.raf = 0, this.lastSeq = -1;
	}
	resolve() {
		if (!this.source.startsWith("#")) return null;
		let e = this.source.slice(1), t = this.host.getRootNode();
		return (typeof t.getElementById == "function" ? t.getElementById(e) : null) ?? document.getElementById(e);
	}
	tick(e) {
		let t = this.resolve();
		if (!t || !Me(t)) {
			this.onMissing();
			return;
		}
		if (t.frameSeq === this.lastSeq || e - this.lastT < this.interval) return;
		let n = this.reader(t, this.cols);
		n && (this.lastSeq = t.frameSeq, this.lastT = e, this.onFrame(n, e));
	}
	readCanvas(e, t) {
		if (!Me(e)) return null;
		let n = e, r = (typeof n.getFrameSource == "function" ? n.getFrameSource() : null) ?? e.getFrameCanvas();
		if (!r) return null;
		let i = r.videoWidth || r.width || 0, a = r.videoHeight || r.height || 0;
		if (!i || !a) return null;
		let o = Math.max(8, Math.min(320, Math.round(t))), s = Math.max(1, Math.min(240, Math.round(o * a / i))), c = this.canvas ??= document.createElement("canvas");
		(c.width !== o || c.height !== s) && (c.width = o, c.height = s);
		let l = c.getContext("2d", { willReadFrequently: !0 });
		if (!l) return null;
		try {
			return l.drawImage(r, 0, 0, o, s), {
				data: l.getImageData(0, 0, o, s).data,
				width: o,
				height: s
			};
		} catch {
			return null;
		}
	}
}, Ec = (e) => Math.round(e * 1e3) / 1e3, K = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.resolution = 64, this.threshold = .08, this.interval = 50, this.zones = "", this.zoneLevel = .06, this.holdMs = 300, this.mirror = !1, this.params = "", this.target = "", this.action = "motion:zone", this.outDataProvider = "", this.frameSeq = 0, this.sampler = new Tc(this, (e, t) => this.analyse(e, t), () => this.missing()), this.prev = null, this.zoneList = [], this.zoneStates = /* @__PURE__ */ new Map(), this.live = {}, this.unsubs = [], this.state = {
			status: "idle",
			error: null,
			level: 0,
			x: null,
			y: null,
			box: null,
			zones: {},
			fps: 0
		}, this.maskCanvas = null, this.lastT = 0;
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.listen(), this.sampler.start();
	}
	disconnectedCallback() {
		this.sampler.stop(), this.unsubs.forEach((e) => e()), this.unsubs = [], super.disconnectedCallback();
	}
	updated(e) {
		this.sampler.source = this.source, this.sampler.interval = Math.max(16, Number(this.interval) || 50), this.sampler.cols = Math.max(16, Math.min(320, Number(this.resolution) || 64)), (e.has("zones") || e.has("params")) && this.listen(), (e.has("resolution") || e.has("source")) && (this.prev = null);
	}
	getFrameCanvas() {
		return this.maskCanvas;
	}
	getState() {
		return this.state;
	}
	listen() {
		this.unsubs.forEach((e) => e()), this.unsubs = [];
		let e = this.zones.trim();
		e.startsWith("[") || e.startsWith("{") ? this.setZones(hc(e)) : e ? this.unsubs.push(C(e, (e) => this.setZones(hc(e)))) : this.setZones([]), this.params && this.unsubs.push(C(this.params, (e) => this.live = e && typeof e == "object" ? e : {}));
	}
	setZones(e) {
		this.zoneList = e;
		let t = /* @__PURE__ */ new Map();
		for (let n of e) t.set(n.name, this.zoneStates.get(n.name) ?? {
			level: 0,
			active: !1,
			count: 0,
			since: 0
		});
		this.zoneStates = t;
	}
	missing() {
		this.source && this.state.status !== "error" && this.publish({
			...this.state,
			status: "error",
			error: "source introuvable"
		});
	}
	analyse(e, t) {
		if (this.live.active === !1) return;
		let n = pc(e.data, e.width, e.height), r = this.prev && this.prev.length === n.length ? this.prev : null;
		if (this.prev = n, !r) return;
		let i = Number(this.live.threshold ?? this.threshold), a = mc(r, n, e.width, e.height, Number.isFinite(i) ? i : .08), o = Number(this.live.zoneLevel ?? this.zoneLevel) || .06, s = {};
		for (let n of this.zoneList) {
			let r = this.zoneStates.get(n.name);
			_c(r, gc(a.mask, e.width, e.height, n, this.mirror), t, o, Number(this.holdMs) || 0) && (this.target && A(this.target, {
				type: this.action || "motion:zone",
				payload: {
					zone: n.name,
					level: Ec(r.level),
					count: r.count
				}
			}), this.dispatchEvent(new CustomEvent("zone", {
				detail: {
					zone: n.name,
					level: r.level
				},
				bubbles: !0,
				composed: !0
			}))), s[n.name] = {
				level: Ec(r.level),
				active: r.active,
				count: r.count
			};
		}
		let c = (e) => this.mirror ? 1 - e : e, l = a.box ? [
			c(this.mirror ? a.box[2] : a.box[0]),
			a.box[1],
			c(this.mirror ? a.box[0] : a.box[2]),
			a.box[3]
		].map(Ec) : null, u = this.lastT ? t - this.lastT : 0;
		this.lastT = t, this.drawMask(a.mask, e.width, e.height), this.publish({
			status: "ready",
			error: null,
			level: Ec(a.level),
			x: a.x === null ? null : Ec(c(a.x)),
			y: a.y === null ? null : Ec(a.y),
			box: l,
			zones: s,
			fps: u > 0 ? Math.round((this.state.fps ? this.state.fps * .9 + 100 / u : 1e3 / u) * 10) / 10 : this.state.fps
		});
	}
	drawMask(e, t, n) {
		let r = this.maskCanvas ??= document.createElement("canvas");
		r.width = t, r.height = n;
		let i = null;
		try {
			i = r.getContext("2d");
		} catch {
			i = null;
		}
		if (!i) return;
		let a = i.createImageData(t, n);
		for (let r = 0; r < t * n; r++) {
			let t = e[r] * 255, n = r * 4;
			a.data[n] = a.data[n + 1] = a.data[n + 2] = t, a.data[n + 3] = 255;
		}
		i.putImageData(a, 0, 0), this.frameSeq++;
	}
	publish(e) {
		this.state = e, this.outDataProvider && y(this.outDataProvider, e);
	}
};
T([f({ type: String })], K.prototype, "source", void 0), T([f({ type: Number })], K.prototype, "resolution", void 0), T([f({ type: Number })], K.prototype, "threshold", void 0), T([f({ type: Number })], K.prototype, "interval", void 0), T([f({ type: String })], K.prototype, "zones", void 0), T([f({
	type: Number,
	attribute: "zone-level"
})], K.prototype, "zoneLevel", void 0), T([f({
	type: Number,
	attribute: "hold-ms"
})], K.prototype, "holdMs", void 0), T([f({ type: Boolean })], K.prototype, "mirror", void 0), T([f({ type: String })], K.prototype, "params", void 0), T([f({ type: String })], K.prototype, "target", void 0), T([f({ type: String })], K.prototype, "action", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], K.prototype, "outDataProvider", void 0), K = T([d("sonic-motion-detector")], K);
// src/addons/media/color-tracker.ts
var Dc = (e) => Math.round(e * 1e3) / 1e3, q = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.color = "#e11d48", this.tolerance = .15, this.minArea = .002, this.resolution = 96, this.interval = 50, this.mirror = !1, this.params = "", this.control = "", this.outDataProvider = "", this.sampler = new Tc(this, (e) => this.analyse(e), () => this.missing()), this.live = {}, this.picked = null, this.pending = null, this.pickTrigger = new Ee(), this.unsubs = [], this.state = {
			status: "idle",
			error: null,
			color: "",
			present: !1,
			x: null,
			y: null,
			area: 0,
			box: null,
			blobs: []
		};
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.listen(), this.sampler.start();
	}
	disconnectedCallback() {
		this.sampler.stop(), this.unsubs.forEach((e) => e()), this.unsubs = [], super.disconnectedCallback();
	}
	updated(e) {
		this.sampler.source = this.source, this.sampler.interval = Math.max(16, Number(this.interval) || 50), this.sampler.cols = Math.max(16, Math.min(320, Number(this.resolution) || 96)), (e.has("params") || e.has("control")) && this.listen(), e.has("color") && (this.picked = null);
	}
	getState() {
		return this.state;
	}
	listen() {
		this.unsubs.forEach((e) => e()), this.unsubs = [], this.pickTrigger.reset(), this.params && this.unsubs.push(C(this.params, (e) => this.live = e && typeof e == "object" ? e : {})), this.control && this.unsubs.push(C(this.control, (e) => {
			let t = e ?? {};
			if (!this.pickTrigger.feed(t.n) || !Array.isArray(t.pick)) return;
			let n = Number(t.pick[0]), r = Number(t.pick[1]);
			Number.isFinite(n) && Number.isFinite(r) && (this.pending = [n, r]);
		}));
	}
	missing() {
		this.source && this.state.status !== "error" && this.publish({
			...this.state,
			status: "error",
			error: "source introuvable"
		});
	}
	currentColor() {
		return this.picked ?? (xc(this.live.color) ? String(this.live.color) : this.color);
	}
	analyse(e) {
		if (this.live.active === !1) return;
		let t = (e) => this.mirror ? 1 - e : e;
		if (this.pending) {
			let [n, r, i] = wc(e.data, e.width, e.height, t(this.pending[0]), this.pending[1], 1);
			this.picked = Sc(n, r, i), this.pending = null;
		}
		let n = this.currentColor(), r = xc(n);
		if (!r) {
			this.publish({
				...this.state,
				status: "error",
				error: `couleur invalide : ${n}`
			});
			return;
		}
		let i = Number(this.live.tolerance ?? this.tolerance), a = Number(this.live.minArea ?? this.minArea), o = Cc(e.data, e.width, e.height, r, Number.isFinite(i) ? i : .15, Number.isFinite(a) ? a : .002).map((e) => ({
			x: Dc(t(e.x)),
			y: Dc(e.y),
			area: Dc(e.area),
			box: (this.mirror ? [
				1 - e.box[2],
				e.box[1],
				1 - e.box[0],
				e.box[3]
			] : e.box).map(Dc)
		})), s = o[0];
		this.publish({
			status: "ready",
			error: null,
			color: n,
			present: !!s,
			x: s?.x ?? null,
			y: s?.y ?? null,
			area: s?.area ?? 0,
			box: s?.box ?? null,
			blobs: o
		});
	}
	publish(e) {
		this.state = e, this.outDataProvider && y(this.outDataProvider, e);
	}
};
T([f({ type: String })], q.prototype, "source", void 0), T([f({ type: String })], q.prototype, "color", void 0), T([f({ type: Number })], q.prototype, "tolerance", void 0), T([f({
	type: Number,
	attribute: "min-area"
})], q.prototype, "minArea", void 0), T([f({ type: Number })], q.prototype, "resolution", void 0), T([f({ type: Number })], q.prototype, "interval", void 0), T([f({ type: Boolean })], q.prototype, "mirror", void 0), T([f({ type: String })], q.prototype, "params", void 0), T([f({ type: String })], q.prototype, "control", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], q.prototype, "outDataProvider", void 0), q = T([d("sonic-color-tracker")], q);
// src/addons/media/still.ts
var Oc = "sonic-still";
function kc(e, t) {
	return t && /^image\/svg\+xml\b/i.test(t) || /^data:image\/svg\+xml[;,]/i.test(e) ? !0 : /^[^?#]*\.svg(?:[?#]|$)/i.test(e) && !/^(data|blob):/i.test(e);
}
var Ac = class extends o {
	constructor(...e) {
		super(...e), this.src = "", this.inDataProvider = "", this.drop = !1, this.maxSize = 4096, this.vectorSize = 0, this.fit = "contain", this.hiddenPreview = !1, this.outDataProvider = "", this.refProvider = "", this.seq = 0, this.token = 0, this.current = null, this.ownedUrl = null, this.unsub = null, this.consumers = /* @__PURE__ */ new Set(), this.state = {
			status: "idle",
			error: null,
			src: null,
			width: 0,
			height: 0,
			mime: null
		}, this.onDragOver = (e) => {
			this.drop && (e.preventDefault(), this.classList.add("drag"));
		}, this.onDragLeave = () => {
			this.classList.remove("drag");
		}, this.onDrop = (e) => {
			if (this.classList.remove("drag"), !this.drop) return;
			e.preventDefault();
			let t = [...e.dataTransfer?.files ?? []].find((e) => e.type.startsWith("image/"));
			t && this.loadFile(t);
		}, this.publishQueued = !1;
	}
	static {
		this.styles = s`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      line-height: 0;
    }
    :host([hidden-preview]) {
      position: absolute;
      width: 1px;
      height: 1px;
      opacity: 0;
      pointer-events: none;
    }
    :host(.drag) {
      outline: 2px dashed var(--sc-primary, currentColor);
      outline-offset: -2px;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: var(--sonic-still-fit, contain);
    }
    ::slotted(*) {
      line-height: normal;
    }
  `;
	}
	get frameSeq() {
		return this.seq;
	}
	getFrameCanvas() {
		return this.state.status === "ready" ? this.canvasEl ?? null : null;
	}
	registerFrameConsumer(e = {}) {
		this.consumers.add(e);
	}
	unregisterFrameConsumer(e = {}) {
		this.consumers.delete(e);
	}
	getState() {
		return { ...this.state };
	}
	getRef() {
		return this.current ? { ...this.current } : null;
	}
	connectedCallback() {
		super.connectedCallback(), this.addEventListener("dragover", this.onDragOver), this.addEventListener("dragleave", this.onDragLeave), this.addEventListener("drop", this.onDrop), this.publish();
	}
	disconnectedCallback() {
		this.unsub?.(), this.unsub = null, this.token++, this.removeEventListener("dragover", this.onDragOver), this.removeEventListener("dragleave", this.onDragLeave), this.removeEventListener("drop", this.onDrop), this.refProvider && this.ownedUrl && this.current?.url === this.ownedUrl ? this.ownedUrl = null : this.releaseOwned(), super.disconnectedCallback();
	}
	updated(e) {
		e.has("src") && this.src && this.loadUrl(this.src), e.has("inDataProvider") && this.listenIn(), e.has("fit") && this.style.setProperty("--sonic-still-fit", this.fit === "cover" ? "cover" : "contain");
	}
	async loadFile(e) {
		if (!e.type.startsWith("image/")) return this.fail("ce fichier n'est pas une image"), !1;
		let t = URL.createObjectURL(e);
		return this.decode(t, {
			blob: e,
			mime: e.type
		}, t);
	}
	async loadUrl(e, t) {
		return Qe(e, "image") ? this.decode(e, t ? { mime: t } : {}, null) : (this.fail("adresse d'image refusée (https, blob:, data:image ou chemin relatif)"), !1);
	}
	async loadRef(e) {
		if (typeof e == "string") return e ? this.loadUrl(e) : !1;
		if (!e || typeof e != "object") return !1;
		let t = e;
		if (t.blob instanceof Blob) return this.loadFile(t.blob);
		let n = t.url || t.blobUrl;
		return n ? this.loadUrl(n, typeof t.mime == "string" ? t.mime : void 0) : !1;
	}
	async decode(e, t, n) {
		let r = ++this.token;
		this.patch({
			status: "loading",
			error: null,
			src: n ? null : e
		});
		let i;
		try {
			i = await jc(e);
		} catch {
			return n && URL.revokeObjectURL(n), r === this.token && this.fail("image illisible ou inaccessible"), !1;
		}
		if (r !== this.token) return n && URL.revokeObjectURL(n), !1;
		let a = i.naturalWidth || i.width, o = i.naturalHeight || i.height;
		if (!a || !o) return n && URL.revokeObjectURL(n), this.fail("image vide"), !1;
		let s = Math.max(16, this.maxSize), c = Math.min(s, Math.max(0, Number(this.vectorSize) || 0)), l = c > 0 && kc(e, t.mime) ? c / Math.max(a, o) : Math.min(1, s / Math.max(a, o)), u = Math.max(1, Math.round(a * l)), d = Math.max(1, Math.round(o * l)), f = this.canvasEl;
		f.width = u, f.height = d;
		let p = f.getContext("2d");
		return p && (p.imageSmoothingEnabled = !0, p.imageSmoothingQuality = "high", p.drawImage(i, 0, 0, u, d)), this.releaseOwned(), this.ownedUrl = n, this.seq++, this.current = {
			url: e,
			width: u,
			height: d,
			mime: t.mime,
			...t.blob ? { blob: t.blob } : {}
		}, this.patch({
			status: "ready",
			error: null,
			width: u,
			height: d,
			mime: t.mime ?? null
		}), this.refProvider && y(this.refProvider, { ...this.current }), this.dispatchEvent(new CustomEvent("sonic-still-load", {
			detail: this.getState(),
			bubbles: !0,
			composed: !0
		})), !0;
	}
	fail(e) {
		this.patch({
			status: "error",
			error: e
		});
	}
	releaseOwned() {
		this.ownedUrl && URL.revokeObjectURL(this.ownedUrl), this.ownedUrl = null;
	}
	listenIn() {
		this.unsub?.(), this.unsub = null, this.inDataProvider && (this.unsub = C(this.inDataProvider, (e) => void this.loadRef(e)));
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
		return c`<canvas part="canvas"></canvas><slot></slot>`;
	}
};
T([f({ type: String })], Ac.prototype, "src", void 0), T([f({
	type: String,
	attribute: "in-data-provider"
})], Ac.prototype, "inDataProvider", void 0), T([f({ type: Boolean })], Ac.prototype, "drop", void 0), T([f({
	type: Number,
	attribute: "max-size"
})], Ac.prototype, "maxSize", void 0), T([f({
	type: Number,
	attribute: "vector-size"
})], Ac.prototype, "vectorSize", void 0), T([f({ type: String })], Ac.prototype, "fit", void 0), T([f({
	type: Boolean,
	attribute: "hidden-preview"
})], Ac.prototype, "hiddenPreview", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], Ac.prototype, "outDataProvider", void 0), T([f({
	type: String,
	attribute: "ref-provider"
})], Ac.prototype, "refProvider", void 0), T([p("canvas")], Ac.prototype, "canvasEl", void 0), Ac = T([d(Oc)], Ac);
function jc(e) {
	return new Promise((t, n) => {
		let r = new Image();
		/^https?:/i.test(e) && (r.crossOrigin = "anonymous"), r.onload = () => t(r), r.onerror = () => n(/* @__PURE__ */ Error("load")), r.src = e;
	});
}
// src/addons/media/file-open.ts
var Mc = "sonic-file-open";
function Nc(e, t = "") {
	return e.startsWith("image/") ? "image" : e.startsWith("audio/") ? "audio" : e.startsWith("video/") ? "video" : e.startsWith("text/") || e === "application/json" || /\.(csv|tsv|txt|json)$/i.test(t) ? "text" : "other";
}
var J = class extends o {
	constructor(...e) {
		super(...e), this.accept = "", this.label = "Ouvrir un fichier", this.capture = "", this.drop = !1, this.multiple = !1, this.maxBytes = 209715200, this.maxText = 2e6, this.target = "", this.actionType = "file", this.payload = "", this.refProvider = "", this.outDataProvider = "", this.ref = null, this.state = {
			name: null,
			size: 0,
			mime: null,
			kind: null,
			text: null,
			files: 0,
			error: null
		}, this.onChange = (e) => {
			let t = e.target;
			this.openAll(t.files), t.value = "";
		}, this.onDragOver = (e) => {
			this.drop && (e.preventDefault(), this.classList.add("drag"));
		}, this.onDragLeave = () => {
			this.classList.remove("drag");
		}, this.onDrop = (e) => {
			this.classList.remove("drag"), this.drop && (e.preventDefault(), this.openAll(e.dataTransfer?.files));
		}, this.publishQueued = !1;
	}
	static {
		this.styles = s`
    :host {
      display: inline-block;
    }
    :host(.drag) {
      outline: 2px dashed var(--sc-primary, currentColor);
    }
    input {
      display: none;
    }
  `;
	}
	getState() {
		return { ...this.state };
	}
	connectedCallback() {
		super.connectedCallback(), this.addEventListener("dragover", this.onDragOver), this.addEventListener("dragleave", this.onDragLeave), this.addEventListener("drop", this.onDrop), this.publish();
	}
	disconnectedCallback() {
		this.removeEventListener("dragover", this.onDragOver), this.removeEventListener("dragleave", this.onDragLeave), this.removeEventListener("drop", this.onDrop), this.refProvider || Ie([this.ref?.url ?? ""]), this.ref = null, super.disconnectedCallback();
	}
	pick() {
		this.renderRoot.querySelector("input")?.click();
	}
	async openFile(e) {
		if (e.size > this.maxBytes) return this.patch({ error: "fichier trop volumineux" }), !1;
		let t = e.type || "", n = Nc(t, e.name), r = URL.createObjectURL(e), i = {
			url: r,
			blob: e,
			mime: t,
			name: e.name
		};
		if (n === "image") {
			let e = await Fc(r);
			if (!e) return URL.revokeObjectURL(r), this.patch({ error: "image illisible" }), !1;
			i.width = e.width, i.height = e.height;
		}
		let a = null;
		if (n === "text" && (a = (await Pc(e)).slice(0, Math.max(0, this.maxText))), this.multiple || Ie([this.ref?.url ?? ""]), this.ref = i, this.patch({
			name: e.name,
			size: e.size,
			mime: t,
			kind: n,
			text: a,
			files: this.state.files + 1,
			error: null
		}), this.refProvider && y(this.refProvider, { ...i }), this.dispatchEvent(new CustomEvent("sonic-file-open", {
			detail: this.getState(),
			bubbles: !0,
			composed: !0
		})), this.target.trim()) {
			let r = {
				name: Lc(e.name),
				size: e.size,
				mime: t,
				kind: n,
				width: i.width ?? null,
				height: i.height ?? null
			};
			A(this.target.trim(), {
				type: (this.actionType || "file").trim(),
				payload: {
					...Ic(this.payload),
					file: r
				}
			});
		}
		return !0;
	}
	async openAll(e) {
		for (let t of Array.from(e ?? []).slice(0, this.multiple ? 200 : 1)) await this.openFile(t);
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
		let e = this.capture === "environment" || this.capture === "user" ? this.capture : l;
		return c`<input type="file" accept=${this.accept} ?multiple=${this.multiple} capture=${e} @change=${this.onChange} /><slot @click=${() => this.pick()}><button type="button" part="button">${this.label}</button></slot>${this.state.error ? c`<span part="error" role="alert">${this.state.error}</span>` : ""}`;
	}
};
T([f({ type: String })], J.prototype, "accept", void 0), T([f({ type: String })], J.prototype, "label", void 0), T([f({ type: String })], J.prototype, "capture", void 0), T([f({ type: Boolean })], J.prototype, "drop", void 0), T([f({ type: Boolean })], J.prototype, "multiple", void 0), T([f({
	type: Number,
	attribute: "max-bytes"
})], J.prototype, "maxBytes", void 0), T([f({
	type: Number,
	attribute: "max-text"
})], J.prototype, "maxText", void 0), T([f({ type: String })], J.prototype, "target", void 0), T([f({
	type: String,
	attribute: "action-type"
})], J.prototype, "actionType", void 0), T([f({ type: String })], J.prototype, "payload", void 0), T([f({
	type: String,
	attribute: "ref-provider"
})], J.prototype, "refProvider", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], J.prototype, "outDataProvider", void 0), J = T([d(Mc)], J);
function Pc(e) {
	return typeof e.text == "function" ? e.text() : new Promise((t, n) => {
		let r = new FileReader();
		r.onload = () => t(String(r.result ?? "")), r.onerror = () => n(r.error), r.readAsText(e);
	});
}
function Fc(e) {
	return new Promise((t) => {
		let n = new Image();
		n.onload = () => t({
			width: n.naturalWidth,
			height: n.naturalHeight
		}), n.onerror = () => t(null), n.src = e;
	});
}
function Ic(e) {
	if (!e?.trim()) return {};
	try {
		let t = JSON.parse(e);
		return t && typeof t == "object" && !Array.isArray(t) ? t : {};
	} catch {
		return {};
	}
}
function Lc(e) {
	return String(e).slice(0, 200);
}
// src/addons/media/start.ts
var Rc = "sonic-media-start", zc = [
	"ready",
	"playing",
	"paused"
], Bc = class extends o {
	constructor(...e) {
		super(...e), this.targets = "", this.label = "Activer la caméra", this.persist = !1, this.ready = !1, this.error = null, this.poll = null, this.onClick = () => {
			for (let e of this.elements()) e.start?.();
			setTimeout(() => this.check(), 50);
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
    .error {
      display: block;
      margin-top: 0.4em;
      font-size: 0.85em;
      opacity: 0.8;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.poll = setInterval(() => this.check(), 300), this.check();
	}
	disconnectedCallback() {
		this.poll && clearInterval(this.poll), super.disconnectedCallback();
	}
	elements() {
		let e = this.getRootNode();
		return this.targets.split(/\s+/).filter(Boolean).map((e) => e.replace(/^#/, "")).map((t) => e.getElementById?.(t) ?? document.getElementById(t)).filter((e) => !!e);
	}
	check() {
		let e = this.elements(), t = e.map((e) => e.getState?.() ?? {});
		this.ready = e.length > 0 && t.every((e) => zc.includes(String(e.status))), this.error = t.map((e) => e.error).find((e) => !!e) ?? null;
	}
	render() {
		return this.ready && !this.persist ? l : c`<slot @click=${this.onClick}><button type="button" part="button">${this.label}</button></slot>${this.error ? c`<span class="error" part="error" role="status">${this.error}</span>` : l}`;
	}
};
T([f({
	type: String,
	attribute: "for"
})], Bc.prototype, "targets", void 0), T([f({ type: String })], Bc.prototype, "label", void 0), T([f({ type: Boolean })], Bc.prototype, "persist", void 0), T([m()], Bc.prototype, "ready", void 0), T([m()], Bc.prototype, "error", void 0), Bc = T([d(Rc)], Bc);
// src/shared/media/webm.ts
var Vc = 440786851, Hc = 408125543, Uc = 357149030, Wc = 17545, Gc = 2807729, Kc = 524531317;
function qc(e) {
	for (let t = 0; t < 8; t++) if (e & 128 >> t) return t + 1;
	return 0;
}
function Jc(e, t) {
	let n = qc(e[t] ?? 0);
	if (!n || n > 4 || t + n > e.length) return null;
	let r = 0;
	for (let i = 0; i < n; i++) r = r * 256 + e[t + i];
	return {
		value: r,
		length: n,
		unknown: !1
	};
}
function Yc(e, t) {
	let n = qc(e[t] ?? 0);
	if (!n || t + n > e.length) return null;
	let r = e[t] & 255 >> n, i = r === 255 >> n;
	for (let a = 1; a < n; a++) r = r * 256 + e[t + a], e[t + a] !== 255 && (i = !1);
	return {
		value: r,
		length: n,
		unknown: i
	};
}
function Xc(e, t) {
	if (e >= 2 ** (7 * t) - 1) return null;
	let n = new Uint8Array(t), r = e;
	for (let e = t - 1; e >= 0; e--) n[e] = r % 256, r = Math.floor(r / 256);
	return n[0] |= 128 >> t - 1, n;
}
function Zc(e, t, n) {
	let r = 0;
	for (let i = 0; i < n; i++) r = r * 256 + e[t + i];
	return r;
}
function Qc(e, t) {
	let n = e instanceof Uint8Array ? e : new Uint8Array(e);
	if (!(t > 0)) return null;
	let r = 0, i = Jc(n, r);
	if (!i || i.value !== Vc) return null;
	let a = Yc(n, r + i.length);
	if (!a || a.unknown) return null;
	r += i.length + a.length + a.value;
	let o = Jc(n, r);
	if (!o || o.value !== Hc) return null;
	let s = r + o.length, c = Yc(n, s);
	if (!c) return null;
	r = s + c.length;
	for (let e = 0; e < 64 && r < n.length; e++) {
		let e = Jc(n, r);
		if (!e) return null;
		let i = r + e.length, a = Yc(n, i);
		if (!a) return null;
		let o = i + a.length;
		if (e.value === Kc || a.unknown) return null;
		if (e.value !== Uc) {
			r = o + a.value;
			continue;
		}
		let l = o + a.value;
		if (l > n.length) return null;
		let u = 1e6;
		for (let e = o; e < l;) {
			let r = Jc(n, e);
			if (!r) return null;
			let i = Yc(n, e + r.length);
			if (!i || i.unknown) return null;
			let a = e + r.length + i.length;
			if (r.value === Gc && i.value <= 8 && (u = Zc(n, a, i.value) || u), r.value === Wc) {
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
		let f = Xc(a.value + d.length, a.length);
		if (!f) return null;
		let p = new Uint8Array(n.length + d.length);
		if (p.set(n.subarray(0, i), 0), !c.unknown) {
			let e = Xc(c.value + d.length, c.length);
			if (!e) return null;
			p.set(e, s);
		}
		return p.set(f, i), p.set(n.subarray(o, l), o), p.set(d, l), p.set(n.subarray(l), l + d.length), p;
	}
	return null;
}
// src/shared/media/record.ts
var $c = [
	"audio/webm;codecs=opus",
	"audio/webm",
	"audio/mp4",
	"audio/ogg;codecs=opus"
], el = [
	"video/webm;codecs=vp9,opus",
	"video/webm;codecs=vp8,opus",
	"video/webm",
	"video/mp4;codecs=avc1,mp4a",
	"video/mp4"
];
function tl() {
	return typeof MediaRecorder < "u";
}
var nl = [
	"video/mp4;codecs=avc1.64002A,mp4a.40.2",
	"video/mp4;codecs=avc1.42E01F,mp4a.40.2",
	"video/mp4;codecs=avc1,mp4a.40.2"
];
function rl(e, t = !0, n = !1) {
	if (!tl()) return null;
	let r = n ? [...nl, ...el] : el, i = e === "audio" ? $c : t ? r : r.map((e) => e.replace(/,opus|,mp4a(\.40\.2)?/, ""));
	for (let e of i) try {
		if (MediaRecorder.isTypeSupported(e)) return e;
	} catch {}
	return "";
}
var il = "application/x-onnx";
function al(e) {
	let t = (e || "").toLowerCase().split(";")[0].trim(), n = /^image\/(jpeg|png|webp|gif|avif|bmp)$/.exec(t);
	return n ? n[1] === "jpeg" ? "jpg" : n[1] : t === "image/svg+xml" ? "svg" : /^audio\/(wav|wave|x-wav)$/.test(t) ? "wav" : t === "audio/mpeg" ? "mp3" : /mp4/.test(t) ? t.startsWith("audio") ? "m4a" : "mp4" : /ogg/.test(t) ? "ogg" : /webm/.test(t) ? "webm" : t === "application/json" ? "json" : t === "application/pdf" ? "pdf" : t === "application/zip" || t === "application/x-zip-compressed" ? "zip" : t === "model/gltf-binary" ? "glb" : t === "model/stl" || t === "application/sla" ? "stl" : t === "model/3mf" ? "3mf" : t === "text/plain" ? "txt" : t === "text/csv" ? "csv" : t === "text/markdown" ? "md" : t === "text/x-gcode" ? "gcode" : t === "text/x-glsl" ? "glsl" : t === "application/x-onnx" ? "onnx" : t ? "bin" : "webm";
}
var ol = class {
	constructor(e, t, n) {
		this.startedAt = performance.now(), this.timer = null;
		let r = rl(t, e.getAudioTracks().length > 0, n.mp4) ?? "";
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
					let e = Qc(await s.arrayBuffer(), n);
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
}, sl = "sonic-media-recorder", Y = class extends o {
	constructor(...e) {
		super(...e), this.videoSource = "", this.audioSource = "master", this.fps = 30, this.bits = 4e6, this.container = "", this.maxS = 20, this.maxTakes = 4, this.takeProvider = "", this.control = "", this.outDataProvider = "", this.take = null, this.asked = {}, this.holding = null, this.tracks = [], this.audioDest = null, this.audioNode = null, this.size = {
			width: 0,
			height: 0
		}, this.urls = [], this.unsubs = [], this.clock = null, this.state = {
			status: "idle",
			error: null,
			recording: !1,
			elapsedS: 0,
			last: null,
			takes: 0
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
		super.connectedCallback(), this.clock = setInterval(() => this.tick(), 200), this.tick();
	}
	disconnectedCallback() {
		this.clock && clearInterval(this.clock);
		for (let e of this.unsubs) e();
		this.unsubs = [], this.take?.stop(), this.release(), Ie(this.urls), this.urls = [], super.disconnectedCallback();
	}
	updated(e) {
		e.has("control") && this.listenControl();
	}
	start() {
		if (this.take) return;
		if (!tl()) {
			this.patch({
				status: "unsupported",
				error: "enregistrement vidéo non disponible dans ce navigateur"
			});
			return;
		}
		let e = this.visual(), { width: t = 0, height: n = 0 } = this.asked;
		e?.holdFrames && e.getFrameCanvas?.() && t > 0 && n > 0 && (this.holding = e, e.holdFrames({
			width: t,
			height: n
		}));
		let r = this.videoTracks();
		if (!r.length) {
			this.release(), this.patch({
				status: "error",
				error: `source vidéo "${this.videoSource}" pas prête`
			});
			return;
		}
		let i = this.audioTracks();
		this.tracks = [...r, ...i.created];
		let a = new ol(new MediaStream([...r, ...i.tracks]), "video", {
			maxS: this.asked.maxS || this.maxS,
			bitsPerSecond: this.bits,
			mp4: this.container === "mp4"
		});
		this.take = a, this.patch({
			status: "recording",
			recording: !0,
			elapsedS: 0,
			error: null
		}), a.done.then((e) => this.finish(a, e));
	}
	stop() {
		this.take?.stop();
	}
	getState() {
		return { ...this.state };
	}
	visual() {
		return this.videoSource ? he(this, this.videoSource) : null;
	}
	videoTracks() {
		let e = this.visual();
		if (!e) return [];
		let t = (e.getMediaStream?.())?.getVideoTracks() ?? [];
		if (t.length) {
			let e = t[0].getSettings();
			return this.size = {
				width: e.width ?? 0,
				height: e.height ?? 0
			}, t.map((e) => e.clone());
		}
		let n = e.getFrameCanvas?.();
		return !n || typeof n.captureStream != "function" ? [] : (this.size = {
			width: n.width,
			height: n.height
		}, n.captureStream(Math.min(60, Math.max(1, this.fps))).getVideoTracks());
	}
	audioTracks() {
		let e = (this.audioSource || "master").trim();
		if (e === "none") return {
			tracks: [],
			created: []
		};
		let t = me.get(), n = t.context;
		if (!n || typeof n.createMediaStreamDestination != "function") return {
			tracks: [],
			created: []
		};
		let r = null;
		if (e === "master") r = t.output;
		else {
			let t = he(this, e);
			r = Xe(t) ? t.getAudioOutput() : null;
		}
		return r ? (this.audioDest ??= n.createMediaStreamDestination(), this.audioNode !== r && (this.unplugAudio(), r.connect(this.audioDest), this.audioNode = r), {
			tracks: this.audioDest.stream.getAudioTracks(),
			created: []
		}) : {
			tracks: [],
			created: []
		};
	}
	unplugAudio() {
		if (this.audioNode && this.audioDest) try {
			this.audioNode.disconnect(this.audioDest);
		} catch {}
		this.audioNode = null;
	}
	release() {
		this.holding?.holdFrames?.(null), this.holding = null;
		for (let e of this.tracks) e.stop();
		this.tracks = [], this.unplugAudio();
	}
	finish(e, t) {
		if (this.take === e && (this.take = null), this.release(), !t) {
			this.patch({
				status: "ready",
				recording: !1,
				error: "enregistrement vide"
			});
			return;
		}
		for (this.urls.push(t.url); this.urls.length > Math.max(1, Math.round(this.maxTakes));) Ie([this.urls.shift()]);
		let n = {
			url: t.url,
			mime: t.mime,
			durS: t.durS,
			size: t.size,
			...this.size
		};
		this.patch({
			status: "ready",
			recording: !1,
			elapsedS: t.durS,
			last: n,
			takes: this.state.takes + 1
		}), this.takeProvider && y(this.takeProvider, { ...n });
	}
	listenControl() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.control && this.unsubs.push(C(this.control, (e) => {
			let t = e && typeof e == "object" ? e : {}, n = (e) => Number(e) > 0 ? Number(e) : void 0;
			this.take || (this.asked = {
				width: n(t.width),
				height: n(t.height),
				maxS: n(t.maxS)
			});
			let r = De(t.recording);
			r === !0 && this.start(), r === !1 && this.stop();
		}));
	}
	tick() {
		if (this.take) {
			this.patch({ elapsedS: this.take.elapsedS });
			return;
		}
		if (this.state.status === "recording") return;
		let e = this.visual(), t = !!e && (!!e.getMediaStream?.() || !!e.getFrameCanvas?.()), n = tl() ? t ? "ready" : "waiting-source" : "unsupported";
		n !== this.state.status && this.patch({ status: n });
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
T([f({
	type: String,
	attribute: "video-source"
})], Y.prototype, "videoSource", void 0), T([f({
	type: String,
	attribute: "audio-source"
})], Y.prototype, "audioSource", void 0), T([f({ type: Number })], Y.prototype, "fps", void 0), T([f({
	type: Number,
	attribute: "bits-per-second"
})], Y.prototype, "bits", void 0), T([f({ type: String })], Y.prototype, "container", void 0), T([f({
	type: Number,
	attribute: "max-s"
})], Y.prototype, "maxS", void 0), T([f({
	type: Number,
	attribute: "max-takes"
})], Y.prototype, "maxTakes", void 0), T([f({
	type: String,
	attribute: "take-provider"
})], Y.prototype, "takeProvider", void 0), T([f({ type: String })], Y.prototype, "control", void 0), T([f({
	type: String,
	attribute: "out-data-provider"
})], Y.prototype, "outDataProvider", void 0), Y = T([d(sl)], Y);
var cl = 1, ll = new TextEncoder();
function ul(e) {
	let t = BigInt.asUintN(64, BigInt(e)), n = [];
	do {
		let e = Number(t & 127n);
		t >>= 7n, n.push(t ? e | 128 : e);
	} while (t);
	return n;
}
function dl(e) {
	let t = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(e.length * 4));
	return e.forEach((e, n) => t.setFloat32(n * 4, e, !0)), new Uint8Array(t.buffer);
}
var fl = class e {
	constructor() {
		this.parts = [];
	}
	int(e, t) {
		return this.parts.push(Uint8Array.from([...ul(e * 8), ...ul(t)])), this;
	}
	float(e, t) {
		return this.parts.push(Uint8Array.from(ul(e * 8 + 5)), dl([t])), this;
	}
	bytes(t, n) {
		let r = n instanceof e ? n.done() : typeof n == "string" ? ll.encode(n) : n;
		return this.parts.push(Uint8Array.from([...ul(t * 8 + 2), ...ul(r.length)]), r), this;
	}
	done() {
		let e = new Uint8Array(this.parts.reduce((e, t) => e + t.length, 0)), t = 0;
		for (let n of this.parts) e.set(n, t), t += n.length;
		return e;
	}
}, pl = (e) => Array.isArray(e) ? e : e == null ? [] : [e], ml = (e) => e && typeof e == "object" ? e : {};
function hl(e, t) {
	if (typeof e != "string" || !e) throw Error(`onnx : ${t} manquant`);
	return e;
}
function gl(e, t) {
	if (typeof e != "number" || !Number.isFinite(e)) throw Error(`onnx : ${t} n'est pas un nombre`);
	return e;
}
function _l(e, t) {
	let n = gl(e, t);
	if (!Number.isInteger(n) || n < 1) throw Error(`onnx : ${t} doit être un entier positif`);
	return n;
}
function vl(e) {
	let t = ml(e), n = hl(t.name, "nom d'entrée ou de sortie"), r = new fl();
	for (let e of pl(t.shape)) r.bytes(1, typeof e == "string" ? new fl().bytes(2, e) : new fl().int(1, _l(e, `dimension de ${n}`)));
	return new fl().bytes(1, n).bytes(2, new fl().bytes(1, new fl().int(1, cl).bytes(2, r)));
}
function yl(e, t) {
	let n = new fl().bytes(1, e), r = t && typeof t == "object" && !Array.isArray(t) ? t.float : void 0, i = r ?? t;
	if (typeof i == "string") return n.bytes(4, i).int(20, 3);
	let a = `attribut ${e}`, o = pl(i).map((e) => gl(e, a)), s = r === void 0 && o.every(Number.isInteger);
	if (!Array.isArray(i)) return s ? n.int(3, o[0]).int(20, 2) : n.float(2, gl(o[0], a)).int(20, 1);
	for (let e of o) s ? n.int(8, e) : n.float(7, e);
	return n.int(20, s ? 7 : 6);
}
function bl(e) {
	let t = ml(e), n = new fl(), r = /* @__PURE__ */ new Set(), i = pl(t.nodes).map(ml);
	if (!i.length) throw Error("onnx : aucun nœud");
	for (let e of pl(t.inputs)) r.add(hl(ml(e).name, "nom d'entrée"));
	let a = 0, o = pl(t.tensors).map((e) => {
		let t = ml(e), n = hl(t.name, "nom de tenseur"), i = pl(t.shape).map((e) => _l(e, `dimension de ${n}`)), o = pl(t.data), s = i.reduce((e, t) => e * t, 1);
		if (o.length !== s) throw Error(`onnx : ${n} a ${o.length} valeurs au lieu de ${s}`);
		if (a += s, a > 4194304) throw Error("onnx : modèle trop gros");
		r.add(n);
		let c = new fl();
		for (let e of i) c.int(1, e);
		return c.int(2, cl).bytes(8, n).bytes(9, dl(o.map((e) => gl(e, `une valeur de ${n}`))));
	});
	for (let e of i) {
		let t = hl(e.op, "op"), i = new fl();
		for (let n of pl(e.inputs)) {
			if (n !== "" && !r.has(hl(n, `entrée de ${t}`))) throw Error(`onnx : ${t} lit « ${String(n)} », inconnu à cet endroit`);
			i.bytes(1, n);
		}
		for (let n of pl(e.outputs)) r.add(hl(n, `sortie de ${t}`)), i.bytes(2, n);
		i.bytes(4, t);
		for (let [t, n] of Object.entries(ml(e.attributes))) i.bytes(5, yl(t, n));
		n.bytes(1, i);
	}
	n.bytes(2, typeof t.name == "string" && t.name ? t.name : "modele");
	for (let e of o) n.bytes(5, e);
	for (let e of pl(t.inputs)) n.bytes(11, vl(e));
	if (!pl(t.outputs).length) throw Error("onnx : aucune sortie");
	for (let e of pl(t.outputs)) {
		let t = hl(ml(e).name, "nom de sortie");
		if (!r.has(t)) throw Error(`onnx : la sortie « ${t} » n'est calculée par aucun nœud`);
		n.bytes(12, vl(e));
	}
	let s = new fl().int(1, 8).bytes(2, "creative-stack");
	return typeof t.doc == "string" && t.doc && s.bytes(6, t.doc), s.bytes(7, n).bytes(8, new fl().bytes(1, "").int(2, t.opset === void 0 ? 13 : _l(t.opset, "opset"))).done();
}
// src/addons/media/download.ts
var xl = "sonic-media-download", Sl = 20971520;
function Cl(e, t = "") {
	let n = null, r = "", i;
	if (typeof e == "string") n = e;
	else if (e && typeof e == "object") {
		let t = e;
		if (typeof t.url == "string") return null;
		typeof t.svg == "string" ? (n = t.svg, r = "image/svg+xml") : typeof t.gcode == "string" || Array.isArray(t.gcode) ? (n = Array.isArray(t.gcode) ? t.gcode.map(String).join("\n") + "\n" : String(t.gcode), r = "text/x-gcode") : typeof t.text == "string" && (n = t.text), typeof t.mime == "string" && t.mime && (r = t.mime), typeof t.name == "string" && t.name && (i = t.name);
	}
	return n === null || !n.length || n.length > Sl ? null : (r ||= /^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(n) ? "image/svg+xml" : "text/plain", {
		text: n,
		mime: t || r,
		name: i
	});
}
var wl = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.filename = "", this.label = "Télécharger", this.mime = "", this.auto = !1, this.wait = !1, this.pendingUntil = 0, this.selfClick = !1, this.onClick = () => {
			this.wait && !this.selfClick && (this.pendingUntil = Date.now() + 2e4);
		}, this.seen = void 0, this.ref = null, this.ownUrl = null, this.ownText = null, this.onnxError = "", this.unsub = null;
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
    a {
      color: inherit;
      font: inherit;
      display: inline-flex;
      align-items: center;
      gap: 0.4em;
      padding: 0.6em 1.2em;
      border-radius: 999px;
      border: 1px solid currentColor;
      text-decoration: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.addEventListener("click", this.onClick, !0), this.hasUpdated && this.listen();
	}
	disconnectedCallback() {
		this.removeEventListener("click", this.onClick, !0), this.unsub?.(), this.unsub = null, this.ownUrl && this.ref?.url === this.ownUrl && (this.ref = null), this.releaseText(), this.seen = void 0, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen();
	}
	listen() {
		this.unsub?.(), this.unsub = this.source ? C(this.source, (e) => {
			let t = e;
			this.ref = t && typeof t == "object" && typeof t.url == "string" && /^blob:/.test(t.url) ? {
				url: t.url,
				mime: String(t.mime ?? ""),
				name: typeof t.name == "string" ? t.name : void 0
			} : this.fromOnnx(e) ?? this.fromText(e), this.ownUrl && this.ref?.url !== this.ownUrl && this.releaseText();
			let n = this.ref?.url ?? null, r = this.seen === void 0, i = n !== this.seen;
			this.seen = n, this.auto && !r && i && this.ref ? this.download(this.ref) : this.wait && !r && i && this.ref && Date.now() < this.pendingUntil && (this.pendingUntil = 0, this.download(this.ref));
		}) : null;
	}
	fromText(e) {
		let t = Cl(e, this.mime);
		return !t || typeof URL.createObjectURL != "function" ? null : {
			url: this.ownFile(t.text, t.mime, () => t.text),
			mime: t.mime,
			name: t.name
		};
	}
	fromOnnx(e) {
		let t = e;
		if (!t || typeof t != "object" || !t.onnx || typeof t.onnx != "object" || typeof URL.createObjectURL != "function") return null;
		try {
			let e = this.ownFile(JSON.stringify(t.onnx), il, () => bl(t.onnx));
			return this.onnxError = "", {
				url: e,
				mime: il,
				name: typeof t.name == "string" ? t.name : void 0
			};
		} catch (e) {
			let t = e instanceof Error ? e.message : String(e);
			return t !== this.onnxError && console.warn(`[sonic-media-download] ${t}`), this.onnxError = t, null;
		}
	}
	ownFile(e, t, n) {
		let r = `${t}\u0000${e}`;
		if (!this.ownUrl || this.ownText !== r) {
			let e = new Blob([n()], { type: t }), i = this.ownUrl;
			this.ownUrl = URL.createObjectURL(e), this.ownText = r, i && URL.revokeObjectURL(i);
		}
		return this.ownUrl;
	}
	releaseText() {
		this.ownUrl && (typeof URL.revokeObjectURL == "function" && URL.revokeObjectURL(this.ownUrl), this.ownUrl = null, this.ownText = null);
	}
	fileName(e, t) {
		let n = t ? t.replace(/\.[a-z0-9]{1,5}$/i, "") : "";
		return `${(this.filename || n || "creation").replace(/[^\w.-]+/g, "-")}.${al(e)}`;
	}
	download(e = this.ref) {
		if (!e) return;
		let t = document.createElement("a");
		t.href = e.url, t.download = this.fileName(e.mime, e.name), t.style.display = "none", (this.shadowRoot ?? this).appendChild(t), this.selfClick = !0, t.click(), this.selfClick = !1, t.remove();
	}
	render() {
		if (this.wait) return c`<slot></slot>`;
		if (!this.ref || this.auto) return l;
		let e = this.fileName(this.ref.mime, this.ref.name);
		return c`<a part="link" href=${this.ref.url} download=${e}><slot>${this.label}</slot></a>`;
	}
};
T([f({ type: String })], wl.prototype, "source", void 0), T([f({ type: String })], wl.prototype, "filename", void 0), T([f({ type: String })], wl.prototype, "label", void 0), T([f({ type: String })], wl.prototype, "mime", void 0), T([f({ type: Boolean })], wl.prototype, "auto", void 0), T([f({ type: Boolean })], wl.prototype, "wait", void 0), T([m()], wl.prototype, "ref", void 0), wl = T([d(xl)], wl);
// src/shared/virtual-time.ts
var Tl = 2 ** 30, El = null;
function Dl() {
	return El?.installed ? El : null;
}
function Ol() {
	let e = globalThis, t = globalThis.performance;
	return {
		raf: typeof e.requestAnimationFrame == "function" ? e.requestAnimationFrame.bind(globalThis) : (e) => setTimeout(() => e(t.now()), 16),
		caf: typeof e.cancelAnimationFrame == "function" ? e.cancelAnimationFrame.bind(globalThis) : (e) => clearTimeout(e),
		now: t.now.bind(t),
		dateNow: Date.now.bind(Date)
	};
}
function kl(e, t) {
	return {
		obj: e,
		key: t,
		desc: Object.getOwnPropertyDescriptor(e, t)
	};
}
function Al(e, t, n) {
	Object.defineProperty(e, t, {
		value: n,
		writable: !0,
		configurable: !0,
		enumerable: !0
	});
}
function jl(e) {
	try {
		e.desc ? Object.defineProperty(e.obj, e.key, e.desc) : delete e.obj[e.key];
	} catch {}
}
function Ml(e) {
	let t = globalThis;
	typeof t.reportError == "function" ? t.reportError(e) : console.error(e);
}
function Nl() {
	if (Dl()) throw Error("une capture hors temps réel est déjà en cours dans la page");
	let e = Ol(), t = [
		kl(globalThis, "requestAnimationFrame"),
		kl(globalThis, "cancelAnimationFrame"),
		kl(globalThis.performance, "now"),
		kl(Date, "now")
	], n = !0, r = !1, i = 0, a = 0, o = Tl, s = /* @__PURE__ */ new Map(), c = () => r ? i : e.now(), l = (t = e.now()) => {
		r || (r = !0, i = t, a = e.dateNow() - e.now());
	};
	Al(globalThis, "requestAnimationFrame", (e) => {
		if (typeof e != "function") throw TypeError("requestAnimationFrame : rappel attendu");
		let t = ++o;
		return s.set(t, e), t;
	}), Al(globalThis, "cancelAnimationFrame", (t) => {
		s.delete(t) || e.caf(t);
	}), Al(globalThis.performance, "now", () => c()), Al(Date, "now", () => r ? Math.floor(i + a) : e.dateNow());
	let u = {
		get installed() {
			return n;
		},
		get frozen() {
			return r;
		},
		get pending() {
			return s.size;
		},
		now: c,
		freeze: l,
		advance(e) {
			return l(), u.advanceTo(i + (Number.isFinite(e) && e > 0 ? e : 0));
		},
		advanceTo(e) {
			if (!n) return 0;
			l(), Number.isFinite(e) && e > i && (i = e);
			let t = s;
			s = /* @__PURE__ */ new Map();
			let r = i;
			for (let e of t.values()) try {
				e(r);
			} catch (e) {
				Ml(e);
			}
			return t.size;
		},
		restore() {
			if (!n) return;
			n = !1;
			for (let e of t) jl(e);
			El === u && (El = null);
			let r = [...s.values()];
			s = /* @__PURE__ */ new Map(), r.length && e.raf((e) => {
				for (let t of r) try {
					t(e);
				} catch (e) {
					Ml(e);
				}
			});
		},
		real: e
	};
	return El = u, u;
}
function Pl(e, t = 100) {
	return new Promise((n) => {
		let r = !1, i = (t) => {
			r || (r = !0, clearTimeout(a), e.caf(o), n(t));
		}, a = setTimeout(() => i(e.now()), t), o = e.raf((e) => i(e));
	});
}
function Fl() {
	return typeof MessageChannel == "function" ? new Promise((e) => {
		let t = new MessageChannel();
		t.port1.onmessage = () => {
			t.port1.close(), e();
		}, t.port2.postMessage(0);
	}) : new Promise((e) => setTimeout(e, 0));
}
// src/addons/media/webm-mux.ts
var X = {
	EBML: 440786851,
	EBMLVersion: 17030,
	EBMLReadVersion: 17143,
	EBMLMaxIDLength: 17138,
	EBMLMaxSizeLength: 17139,
	DocType: 17026,
	DocTypeVersion: 17031,
	DocTypeReadVersion: 17029,
	Segment: 408125543,
	Info: 357149030,
	TimecodeScale: 2807729,
	Duration: 17545,
	MuxingApp: 19840,
	WritingApp: 22337,
	Tracks: 374648427,
	TrackEntry: 174,
	TrackNumber: 215,
	TrackUID: 29637,
	TrackType: 131,
	FlagLacing: 156,
	CodecID: 134,
	DefaultDuration: 2352003,
	CodecPrivate: 25506,
	CodecDelay: 22186,
	SeekPreRoll: 22203,
	Video: 224,
	PixelWidth: 176,
	PixelHeight: 186,
	Audio: 225,
	SamplingFrequency: 181,
	Channels: 159,
	Cluster: 524531317,
	Timecode: 231,
	SimpleBlock: 163,
	Cues: 475249515,
	CuePoint: 187,
	CueTime: 179,
	CueTrackPositions: 183,
	CueTrack: 247,
	CueClusterPosition: 241
};
function Il(e) {
	let t = e >= 16777216 ? 4 : e >= 65536 ? 3 : e >= 256 ? 2 : 1, n = new Uint8Array(t);
	for (let r = 0; r < t; r++) n[r] = Math.floor(e / 2 ** (8 * (t - 1 - r))) & 255;
	return n;
}
function Ll(e) {
	if (!Number.isInteger(e) || e < 0) throw Error(`taille EBML invalide : ${e}`);
	let t = 1;
	for (; t < 8 && e >= 2 ** (7 * t) - 1;) t++;
	if (e >= 2 ** (7 * t) - 1) throw Error(`taille EBML trop grande : ${e}`);
	let n = new Uint8Array(t), r = e;
	for (let e = t - 1; e >= 0; e--) n[e] = r % 256, r = Math.floor(r / 256);
	return n[0] |= 1 << 8 - t, n;
}
function Rl(e) {
	if (!Number.isInteger(e) || e < 0) throw Error(`entier EBML invalide : ${e}`);
	let t = 1;
	for (; t < 8 && e >= 2 ** (8 * t);) t++;
	let n = new Uint8Array(t), r = e;
	for (let e = t - 1; e >= 0; e--) n[e] = r % 256, r = Math.floor(r / 256);
	return n;
}
function zl(e) {
	let t = 0;
	for (let n of e) t += n.length;
	let n = new Uint8Array(t), r = 0;
	for (let t of e) n.set(t, r), r += t.length;
	return n;
}
function Z(e, t) {
	let n = Array.isArray(t) ? zl(t) : t;
	return zl([
		Il(e),
		Ll(n.length),
		n
	]);
}
var Q = (e, t) => Z(e, Rl(t)), Bl = (e, t) => Z(e, new TextEncoder().encode(t));
function Vl(e, t) {
	let n = /* @__PURE__ */ new Uint8Array(8);
	return new DataView(n.buffer).setFloat64(0, t), Z(e, n);
}
function Hl(e, t, n, r) {
	if (t < -32768 || t > 32767) throw Error(`temps relatif hors limites : ${t}`);
	let i = /* @__PURE__ */ new Uint8Array(3);
	return new DataView(i.buffer).setInt16(0, t), i[2] = n ? 128 : 0, Z(X.SimpleBlock, [
		Ll(e),
		i,
		r
	]);
}
var Ul = 8e7;
function Wl(e, t, n = 312) {
	if (e !== 1 && e !== 2) throw Error(`Opus : 1 ou 2 canaux attendus (reçu ${e})`);
	let r = /* @__PURE__ */ new Uint8Array(19);
	r.set(new TextEncoder().encode("OpusHead"), 0);
	let i = new DataView(r.buffer);
	return i.setUint8(8, 1), i.setUint8(9, e), i.setUint16(10, n, !0), i.setUint32(12, Math.round(t), !0), i.setInt16(16, 0, !0), i.setUint8(18, 0), r;
}
function Gl(e) {
	return e.length < 19 || new TextDecoder().decode(e.subarray(0, 8)) !== "OpusHead" ? null : e[10] | e[11] << 8;
}
var Kl = 3e4, ql = class {
	constructor(e) {
		this.opts = e, this.blocks = [], this.bytes = 0, this.lastMs = 0, this.frames = 0, this.audioPackets = 0;
	}
	get size() {
		return this.bytes;
	}
	add(e, t, n) {
		if (!this.frames && !n) throw Error("la première image doit être une image clé");
		let r = Math.max(0, Math.round(t));
		this.push({
			track: 1,
			t: r,
			key: n,
			data: e,
			seq: this.blocks.length
		}), this.lastMs = Math.max(this.lastMs, r), this.frames++;
	}
	addAudio(e, t) {
		if (!this.opts.audio) throw Error("aucune piste audio déclarée");
		let n = Math.max(0, Math.round(t));
		this.push({
			track: 2,
			t: n,
			key: !0,
			data: e,
			seq: this.blocks.length
		}), this.audioPackets++;
	}
	setAudioCodecPrivate(e) {
		this.opts.audio && (this.opts.audio.codecPrivate = e);
	}
	push(e) {
		let t = 4 + e.data.length, n = 1 + Ll(t).length + t, r = this.opts.maxBytes ?? Infinity;
		if (this.bytes + n > r) throw Error(`taille maximale atteinte (${Math.round(r / 1e6)} Mo)`);
		this.blocks.push(e), this.bytes += n;
	}
	clusters() {
		let e = [...this.blocks].sort((e, t) => e.t - t.t || e.seq - t.seq), t = [], n = null;
		for (let r of e) {
			let e = r.track === 1 && r.key;
			(!n || e || r.t - n.time > Kl) && (n = {
				time: r.t,
				blocks: [],
				cue: e
			}, t.push(n)), n.blocks.push(Hl(r.track, r.t - n.time, r.key, r.data));
		}
		return t;
	}
	audioEntry() {
		let e = this.opts.audio;
		if (!e || !this.audioPackets) return null;
		let t = e.codecPrivate?.length ? e.codecPrivate : Wl(e.channels, e.inputRate), n = Gl(t), r = n ?? 312, i = n === null ? e.channels : t[9];
		return Z(X.TrackEntry, [
			Q(X.TrackNumber, 2),
			Q(X.TrackUID, 2),
			Q(X.TrackType, 2),
			Q(X.FlagLacing, 0),
			Bl(X.CodecID, "A_OPUS"),
			Z(X.CodecPrivate, t),
			Q(X.CodecDelay, Math.round(r / 48e3 * 1e9)),
			Q(X.SeekPreRoll, Ul),
			Z(X.Audio, [Vl(X.SamplingFrequency, 48e3), Q(X.Channels, i)])
		]);
	}
	finishParts(e) {
		let t = this.opts, n = t.app ?? "creative-stack", r = Z(X.EBML, [
			Q(X.EBMLVersion, 1),
			Q(X.EBMLReadVersion, 1),
			Q(X.EBMLMaxIDLength, 4),
			Q(X.EBMLMaxSizeLength, 8),
			Bl(X.DocType, "webm"),
			Q(X.DocTypeVersion, 4),
			Q(X.DocTypeReadVersion, 2)
		]), i = e ?? this.lastMs + (t.frameMs ?? 0), a = Z(X.Info, [
			Q(X.TimecodeScale, 1e6),
			Vl(X.Duration, i),
			Bl(X.MuxingApp, n),
			Bl(X.WritingApp, n)
		]), o = [
			Q(X.TrackNumber, 1),
			Q(X.TrackUID, 1),
			Q(X.TrackType, 1),
			Q(X.FlagLacing, 0),
			Bl(X.CodecID, t.codec)
		];
		t.frameMs && t.frameMs > 0 && o.push(Q(X.DefaultDuration, Math.round(t.frameMs * 1e6))), o.push(Z(X.Video, [Q(X.PixelWidth, t.width), Q(X.PixelHeight, t.height)]));
		let s = [Z(X.TrackEntry, o)], c = this.audioEntry();
		c && s.push(c);
		let l = Z(X.Tracks, s), u = [a, l], d = a.length + l.length, f = [];
		for (let e of this.clusters()) {
			let t = Z(X.Cluster, [Q(X.Timecode, e.time), ...e.blocks]);
			e.cue && f.push(Z(X.CuePoint, [Q(X.CueTime, e.time), Z(X.CueTrackPositions, [Q(X.CueTrack, 1), Q(X.CueClusterPosition, d)])])), u.push(t), d += t.length;
		}
		f.length && u.push(Z(X.Cues, f));
		let p = 0;
		for (let e of u) p += e.length;
		return [
			r,
			Il(X.Segment),
			Ll(p),
			...u
		];
	}
	finish(e) {
		return zl(this.finishParts(e));
	}
}, Jl = "https://cdn.jsdelivr.net/npm/mediabunny@1.66.7/dist/bundles/mediabunny.min.mjs", Yl = async () => await import(
	/* @vite-ignore */
	Jl
), Xl = null;
function Zl() {
	return Xl ??= Yl().catch((e) => {
		throw Xl = null, Error(`chargement du module MP4 impossible (réseau ou CSP) : ${String(e?.message ?? e)}`);
	}), Xl;
}
var Ql = class {
	constructor(e, t) {
		this.mb = e, this.opts = t, this.frames = 0, this.audioPackets = 0, this.bytes = 0, this.chain = Promise.resolve(), this.failed = null, this.audioMetaSent = !1, this.videoMetaSent = !1, this.target = new e.BufferTarget(), this.output = new e.Output({
			format: new e.Mp4OutputFormat({ fastStart: "in-memory" }),
			target: this.target
		}), this.videoSource = new e.EncodedVideoPacketSource(t.video), this.output.addVideoTrack(this.videoSource, t.frameRate ? { frameRate: t.frameRate } : {}), this.audioSource = t.audio ? new e.EncodedAudioPacketSource(t.audio) : null, this.audioSource && this.output.addAudioTrack(this.audioSource), this.started = this.output.start(), this.chain = this.started.catch((e) => this.fail(e));
	}
	get size() {
		return this.bytes;
	}
	add(e, t, n, r) {
		if (this.failed) throw Error(this.failed);
		if (!this.frames && !n) throw Error("la première image doit être une image clé");
		if (!this.frames && !r?.decoderConfig) throw Error("configuration du décodeur absente de la première image");
		this.count(e);
		let i = new this.mb.EncodedPacket(e, n ? "key" : "delta", Math.max(0, t) / 1e3, this.opts.frameMs / 1e3), a = this.videoMetaSent ? void 0 : r;
		this.videoMetaSent = !0, this.frames++, this.enqueue(() => this.videoSource.add(i, a));
	}
	addAudio(e, t, n, r) {
		if (this.failed) throw Error(this.failed);
		if (!this.audioSource) throw Error("aucune piste audio déclarée");
		if (!this.audioMetaSent && !r?.decoderConfig) return;
		this.count(e);
		let i = new this.mb.EncodedPacket(e, "key", Math.max(0, t) / 1e3, n / 1e3), a = this.audioMetaSent ? void 0 : r;
		this.audioMetaSent = !0, this.audioPackets++;
		let o = this.audioSource;
		this.enqueue(() => o.add(i, a));
	}
	async finish() {
		if (await this.chain, this.failed) throw Error(this.failed);
		await this.output.finalize();
		let e = this.target.buffer;
		if (!e) throw Error("fichier MP4 vide");
		return [e];
	}
	cancel() {
		this.failed ??= "annulé", this.output.cancel().catch(() => void 0);
	}
	count(e) {
		let t = this.opts.maxBytes ?? Infinity;
		if (this.bytes + e.byteLength > t) throw Error(`taille maximale atteinte (${Math.round(t / 1e6)} Mo)`);
		this.bytes += e.byteLength;
	}
	enqueue(e) {
		this.chain = this.chain.then(() => this.failed ? void 0 : e()).catch((e) => this.fail(e));
	}
	fail(e) {
		this.failed ??= `MP4 : ${e instanceof Error ? e.message : String(e)}`;
	}
}, $l = "sonic-video-export", eu = [{
	webcodecs: "vp09.00.10.08",
	webm: "V_VP9"
}, {
	webcodecs: "vp8",
	webm: "V_VP8"
}], tu = [
	{
		webcodecs: "avc1.640028",
		mp4: "avc"
	},
	{
		webcodecs: "avc1.640033",
		mp4: "avc"
	},
	{
		webcodecs: "avc1.4d0028",
		mp4: "avc"
	},
	{
		webcodecs: "avc1.42001f",
		mp4: "avc"
	},
	{
		webcodecs: "vp09.00.10.08",
		mp4: "vp9"
	}
], nu = [{
	webcodecs: "mp4a.40.2",
	mp4: "aac"
}, {
	webcodecs: "opus",
	mp4: "opus"
}], ru = 6, iu = 250, au = 128e3, ou = 64;
function su(e) {
	return e.startsWith("avc1.") ? { avc: { format: "avc" } } : {};
}
function cu() {
	let e = globalThis;
	return typeof e.VideoEncoder == "function" && typeof e.VideoFrame == "function" ? {
		Encoder: e.VideoEncoder,
		Frame: e.VideoFrame
	} : null;
}
function lu() {
	let e = globalThis;
	return typeof e.AudioEncoder == "function" ? {
		Encoder: e.AudioEncoder,
		Data: typeof e.AudioData == "function" ? e.AudioData : null
	} : null;
}
var uu = (e) => Math.max(2, Math.floor(e / 2) * 2), du = (e) => Math.round(e * 1e3) / 1e3;
function fu(e) {
	let t = e;
	return {
		w: t.videoWidth || t.width || 0,
		h: t.videoHeight || t.height || 0
	};
}
function pu(e, t, n, r) {
	let i = globalThis;
	if (typeof i.MediaStreamTrackProcessor == "function" && typeof e.createMediaStreamDestination == "function") {
		let n = e.createMediaStreamDestination();
		n.channelCount = 2;
		let a = n.stream.getAudioTracks()[0];
		if (a) {
			t.connect(n);
			let e = new i.MediaStreamTrackProcessor({ track: a }).readable.getReader(), o = !0;
			return (async () => {
				try {
					for (; o;) {
						let t = await e.read();
						if (t.done) break;
						o ? r(t.value) : t.value.close();
					}
				} catch {}
			})(), { stop() {
				o = !1, e.cancel().catch(() => void 0), a.stop();
				try {
					t.disconnect(n);
				} catch {}
			} };
		}
	}
	if (n && typeof e.createScriptProcessor == "function") {
		let i = e.createScriptProcessor(4096, 2, 2), a = 0;
		return i.onaudioprocess = (e) => {
			let t = e.inputBuffer, i = t.length, o = Math.min(2, t.numberOfChannels) || 1, s = new Float32Array(i * o);
			for (let e = 0; e < o; e++) s.set(t.getChannelData(e), e * i);
			let c = Math.round(a / t.sampleRate * 1e6);
			a += i, r(new n({
				format: "f32-planar",
				sampleRate: t.sampleRate,
				numberOfFrames: i,
				numberOfChannels: o,
				timestamp: c,
				data: s
			}));
		}, t.connect(i), i.connect(e.destination), { stop() {
			i.onaudioprocess = null;
			try {
				t.disconnect(i), i.disconnect();
			} catch {}
		} };
	}
	return null;
}
var mu = class {
	constructor(e) {
		this.muxer = e, this.container = "webm", this.mime = "video/webm";
	}
	get frames() {
		return this.muxer.frames;
	}
	get audioPackets() {
		return this.muxer.audioPackets;
	}
	get size() {
		return this.muxer.size;
	}
	add(e, t, n) {
		this.muxer.add(e, t, n);
	}
	addAudio(e, t, n, r) {
		let i = r?.decoderConfig?.description;
		i && this.muxer.setAudioCodecPrivate(i instanceof ArrayBuffer ? new Uint8Array(i.slice(0)) : new Uint8Array(i.buffer.slice(i.byteOffset, i.byteOffset + i.byteLength))), this.muxer.addAudio(e, t);
	}
	setAudioFormat(e, t) {
		this.muxer.opts.audio = {
			channels: e,
			inputRate: t
		};
	}
	async finish(e) {
		return this.muxer.finishParts(e);
	}
	cancel() {}
}, hu = class {
	constructor(e) {
		this.muxer = e, this.container = "mp4", this.mime = "video/mp4";
	}
	get frames() {
		return this.muxer.frames;
	}
	get audioPackets() {
		return this.muxer.audioPackets;
	}
	get size() {
		return this.muxer.size;
	}
	add(e, t, n, r) {
		this.muxer.add(e, t, n, r);
	}
	addAudio(e, t, n, r) {
		this.muxer.addAudio(e, t, n, r);
	}
	setAudioFormat() {}
	finish() {
		return this.muxer.finish();
	}
	cancel() {
		this.muxer.cancel();
	}
}, $ = class extends je {
	constructor(...e) {
		super(...e), this.source = "", this.mode = "frames", this.audioSource = "none", this.fps = 30, this.duration = 0, this.frames = 0, this.width = 0, this.height = 0, this.bitrate = 6e6, this.keyframeEvery = 2, this.maxMb = 200, this.container = "webm", this.filename = "video", this.target = "", this.type = "video:done", this.feature = null, this.defaultCommand = "toggle", this.state = {
			status: "idle",
			error: null,
			supported: !1,
			allowed: "unknown",
			active: !1,
			mode: "frames",
			encoding: !1,
			frames: 0,
			seconds: 0,
			progress: null,
			codec: null,
			container: null,
			width: 0,
			height: 0,
			bytes: 0,
			audio: !1,
			warning: null,
			file: null
		}, this.job = null, this.raf = 0, this.canvas = null, this.url = null;
	}
	commands() {
		return {
			start: () => this.start(),
			stop: () => this.stop(),
			cancel: () => this.cancel(),
			toggle: () => this.job ? this.stop() : this.start()
		};
	}
	connectedCallback() {
		super.connectedCallback();
		let e = !!cu();
		this.patch({
			supported: e,
			allowed: e ? !0 : "unknown",
			status: e ? "idle" : "unsupported",
			error: e ? null : "export vidéo non disponible : WebCodecs (VideoEncoder) absent de ce navigateur",
			mode: this.currentMode()
		});
	}
	disconnectedCallback() {
		this.cancel(), this.url && Ie([this.url]), this.url = null, super.disconnectedCallback();
	}
	async start() {
		if (this.job) return !0;
		let e = cu();
		if (!e) return this.patch({
			status: "unsupported",
			error: "export vidéo non disponible : WebCodecs (VideoEncoder) absent de ce navigateur"
		}), !1;
		let t = he(this, this.source);
		if (!t || !Me(t)) return this.patch({
			status: "error",
			error: `source "${this.source}" introuvable (attendu : #id d'une source d'images)`
		}), !1;
		let n = t, r = this.image(n), i = r ? fu(r) : {
			w: 0,
			h: 0
		}, a = uu(w(this.width, 0, 7680) || i.w), o = uu(w(this.height, 0, 4320) || i.h);
		if ((!r || !i.w || !i.h) && (!w(this.width, 2, 7680) || !w(this.height, 2, 4320))) return this.patch({
			status: "error",
			error: `source "${this.source}" pas encore prête (aucune image)`
		}), !1;
		let s = w(this.fps, 1, 120) ?? 30, c = {
			width: a,
			height: o,
			bitrate: Math.round(w(this.bitrate, 1e5, 1e8) ?? 6e6),
			framerate: s
		}, l = async (t) => {
			try {
				return !!(await e.Encoder.isConfigSupported({
					codec: t,
					...c,
					...su(t)
				}))?.supported;
			} catch {
				return !1;
			}
		}, u = this.container === "mp4" ? "mp4" : "webm", d = null, f = null;
		if (u === "webm") {
			for (let e of eu) !f && await l(e.webcodecs) && (f = e);
			f || (u = "mp4", d = "WebM indisponible dans ce navigateur : vidéo exportée en MP4");
		}
		if (u === "mp4") for (let e of tu) !f && await l(e.webcodecs) && (f = e);
		if (this.job) return !0;
		if (!f) return this.patch({
			status: "unsupported",
			error: `aucun encodeur vidéo disponible pour ${a}×${o} (VP9, VP8 ou H.264)`
		}), !1;
		let p = null;
		if (u === "mp4") {
			try {
				p = await Zl();
			} catch (e) {
				return this.patch({
					status: "error",
					error: e instanceof Error ? e.message : String(e)
				}), !1;
			}
			if (this.job) return !0;
		}
		let m = this.currentMode(), h = await this.prepareAudio(m, u);
		if (this.job) return !0;
		let g = 1e3 / s, _ = w(this.duration, 0, 3600) ?? 0, v = m === "live" ? 0 : Math.round(w(this.frames, 0, 1e6) || _ * s), y = (w(this.maxMb, 1, 2e3) ?? 200) * 1e6, b;
		try {
			b = p ? new hu(new Ql(p, {
				video: f.mp4,
				audio: h.node ? h.mp4 : null,
				maxBytes: y,
				frameMs: g,
				frameRate: m === "live" ? void 0 : s
			})) : new mu(new ql({
				codec: f.webm,
				width: a,
				height: o,
				maxBytes: y,
				frameMs: m === "live" ? void 0 : g,
				audio: h.node ? {
					channels: 2,
					inputRate: h.node.context.sampleRate
				} : void 0
			}));
		} catch (e) {
			return this.patch({
				status: "error",
				error: `fichier vidéo impossible à préparer : ${e instanceof Error ? e.message : String(e)}`
			}), !1;
		}
		let x = {
			encoder: null,
			muxer: b,
			audioCodec: h.codec,
			codec: f.webcodecs,
			width: a,
			height: o,
			frameMs: g,
			total: v,
			limitMs: m === "live" ? _ * 1e3 : 0,
			t0: performance.now(),
			index: 0,
			lastSeq: -1,
			lastWall: -Infinity,
			lastKeyMs: -Infinity,
			lastMs: 0,
			failed: null,
			token: {},
			source: n,
			mode: m,
			audio: null,
			clock: null
		};
		try {
			x.encoder = new e.Encoder({
				output: (e, t) => {
					if (this.job !== x || x.failed) return;
					let n = new Uint8Array(e.byteLength);
					e.copyTo(n);
					try {
						b.add(n, e.timestamp / 1e3, e.type === "key", t);
					} catch (e) {
						this.abortJob(x, e instanceof Error ? e.message : String(e));
						return;
					}
					this.patch({ bytes: b.size }, !1);
				},
				error: (e) => {
					this.job === x && this.abortJob(x, `encodeur : ${e instanceof Error ? e.message : String(e)}`);
				}
			}), x.encoder.configure({
				codec: f.webcodecs,
				...c,
				...su(f.webcodecs),
				latencyMode: "quality"
			});
		} catch (e) {
			return this.patch({
				status: "error",
				error: `encodeur impossible à configurer : ${e instanceof Error ? e.message : String(e)}`
			}), !1;
		}
		if (m === "offline") try {
			x.clock = Nl();
		} catch (e) {
			try {
				x.encoder.close();
			} catch {}
			return this.patch({
				status: "error",
				error: e instanceof Error ? e.message : String(e)
			}), !1;
		}
		Ne(n) && n.registerFrameConsumer(x.token), this.job = x;
		let S = d ?? h.warning;
		return h.node && (x.audio = this.startAudio(x, h.node), x.audio || (S = "son non capturé : prise de son impossible dans ce navigateur")), this.patch({
			status: "ready",
			error: null,
			active: !0,
			encoding: !0,
			mode: m,
			frames: 0,
			seconds: 0,
			progress: v || x.limitMs ? 0 : null,
			codec: f.webcodecs,
			container: u,
			width: a,
			height: o,
			bytes: 0,
			audio: !!x.audio,
			warning: S
		}), this.emit("video-start", {
			codec: f.webcodecs,
			container: u,
			width: a,
			height: o,
			mode: m,
			audio: !!x.audio
		}), m === "offline" ? this.runOffline(x) : this.loop(), !0;
	}
	async stop() {
		let e = this.job;
		if (!e || !this.state.active) return !1;
		this.endCapture(e), this.patch({ active: !1 });
		try {
			await e.encoder.flush();
		} catch (t) {
			e.failed ??= `encodeur : ${t instanceof Error ? t.message : String(t)}`;
		}
		try {
			e.encoder.close();
		} catch {}
		let t = e.audio;
		if (t) {
			try {
				t.configured && !t.failed && await t.encoder.flush();
			} catch {
				t.failed = !0;
			}
			try {
				t.encoder.close();
			} catch {}
		}
		if (this.job !== e) return !1;
		if (this.job = null, !e.muxer.frames) return this.patch({
			status: e.failed ? "error" : "ready",
			encoding: !1,
			error: e.failed ?? "aucune image capturée"
		}), !1;
		let n = e.mode === "live" ? e.lastMs + e.frameMs : e.index * e.frameMs, r;
		try {
			r = await e.muxer.finish(n);
		} catch (e) {
			return this.patch({
				status: "error",
				encoding: !1,
				error: `fichier vidéo : ${e instanceof Error ? e.message : String(e)}`
			}), !1;
		}
		let i = e.muxer.mime, a = new Blob(r, { type: i });
		this.url && Ie([this.url]), this.url = URL.createObjectURL(a);
		let o = {
			url: this.url,
			name: `${(this.filename || "video").replace(/[^\w.-]+/g, "-")}.${e.muxer.container}`,
			type: i,
			mime: i,
			size: a.size
		}, s = du(n / 1e3), c = e.muxer.audioPackets > 0, l = t && !c ? this.state.warning ?? "son non capturé : aucun échantillon reçu" : this.state.warning;
		this.patch({
			status: "ready",
			encoding: !1,
			error: e.failed,
			file: o,
			bytes: a.size,
			seconds: s,
			audio: c,
			warning: l,
			progress: this.state.progress === null ? null : 1
		});
		let u = {
			file: o,
			frames: e.index,
			seconds: s,
			codec: e.codec,
			container: e.muxer.container,
			width: e.width,
			height: e.height,
			audio: c,
			error: e.failed
		}, d = this.target.trim();
		return d && A(d, {
			type: this.type.trim() || "video:done",
			payload: u
		}), this.emit("video-done", u), !0;
	}
	cancel() {
		let e = this.job;
		if (!e) return !1;
		this.job = null, this.endCapture(e);
		try {
			e.encoder.close();
		} catch {}
		try {
			e.audio?.encoder.close();
		} catch {}
		return e.muxer.cancel(), this.isConnected && this.patch({
			active: !1,
			encoding: !1,
			frames: 0,
			seconds: 0,
			bytes: this.state.file?.size ?? 0,
			progress: null,
			audio: !1
		}), !0;
	}
	step(e = performance.now()) {
		let t = this.job;
		if (!t || !this.state.active || t.mode === "offline") return !1;
		let n = t.mode === "live", r = t.source.frameSeq;
		if (!(r !== t.lastSeq || e - t.lastWall >= iu)) return !1;
		let i = e - t.t0;
		if (!n && i + 1 < t.index * t.frameMs || t.encoder.encodeQueueSize > ru) return !1;
		let a = n ? i : t.index * t.frameMs;
		return n && t.limitMs && a >= t.limitMs ? (this.stop(), !1) : this.encodeAt(t, a) ? (t.lastSeq = r, t.lastWall = e, !0) : !1;
	}
	currentMode() {
		return this.mode === "live" || this.mode === "offline" ? this.mode : "frames";
	}
	encodeAt(e, t) {
		let n = cu(), r = this.image(e.source);
		if (!n || !r) return !1;
		let i = this.draw(r, e.width, e.height), a = e.index === 0 || t - e.lastKeyMs >= (w(this.keyframeEvery, .1, 60) ?? 2) * 1e3, o = null;
		try {
			o = new n.Frame(i, {
				timestamp: Math.round(t * 1e3),
				duration: Math.round(e.frameMs * 1e3)
			}), e.encoder.encode(o, { keyFrame: a });
		} catch (t) {
			return this.abortJob(e, `image refusée : ${t instanceof Error ? t.message : String(t)}`), !1;
		} finally {
			o?.close();
		}
		a && (e.lastKeyMs = t), e.lastMs = t, e.index++;
		let s = du(e.mode === "live" ? t / 1e3 : e.index * e.frameMs / 1e3), c = e.total ? Math.min(1, e.index / e.total) : e.limitMs ? Math.min(1, t / e.limitMs) : null;
		return this.patch({
			frames: e.index,
			seconds: s,
			progress: c === null ? null : du(c)
		}, !1), e.total && e.index >= e.total && this.stop(), !0;
	}
	abortJob(e, t) {
		e.failed ??= t, this.job === e && this.stop();
	}
	async runOffline(e) {
		let t = e.clock, n = () => this.job === e && this.state.active && !e.failed;
		try {
			let r = await Pl(t.real);
			for (t.freeze(r), await Fl(); n() && !(e.index > 0 && (t.advanceTo(r + e.index * e.frameMs), await Fl(), !n()));) {
				for (; e.encoder.encodeQueueSize > ru && n();) await Fl();
				if (!n()) break;
				if (this.encodeAt(e, e.index * e.frameMs)) {
					if (!n()) break;
					document.hidden || await Pl(t.real);
				} else {
					if (!n()) break;
					await Pl(t.real), t.advanceTo(t.now()), await Fl();
				}
			}
		} catch (t) {
			e.failed ??= `capture hors temps réel : ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			t.restore();
		}
		this.job === e && this.state.active && await this.stop();
	}
	async prepareAudio(e, t) {
		let n = (e) => ({
			node: null,
			warning: e,
			codec: "opus",
			mp4: "opus"
		}), r = (this.audioSource || "none").trim();
		if (!r || r === "none") return n(null);
		if (e !== "live") return n(`son ignoré : seulement en mode live (mode ${e})`);
		let i = lu();
		if (!i) return n("son non capturé : AudioEncoder absent de ce navigateur");
		let a = null;
		if (r === "master") {
			if (a = me.get().output, !a) return n("son non capturé : moteur audio pas encore démarré (il faut un geste)");
		} else {
			let e = he(this, r);
			if (a = Xe(e) ? e.getAudioOutput() : null, !a) return n(`son non capturé : source audio "${r}" introuvable`);
		}
		let o = a.context, s = t === "mp4" ? nu : [{
			webcodecs: "opus",
			mp4: "opus"
		}];
		for (let e of s) try {
			if ((await i.Encoder.isConfigSupported({
				codec: e.webcodecs,
				sampleRate: o.sampleRate,
				numberOfChannels: 2,
				bitrate: au
			}))?.supported) return {
				node: a,
				warning: null,
				codec: e.webcodecs,
				mp4: e.mp4
			};
		} catch {}
		return n(t === "mp4" ? "son non capturé : ni AAC ni Opus disponibles" : "son non capturé : encodeur Opus non disponible");
	}
	startAudio(e, t) {
		let n = lu();
		if (!n) return null;
		let r = t.context, i, a = (t) => {
			i.failed || (i.failed = !0, i.tap?.stop(), this.job === e && this.patch({ warning: `son interrompu : ${t}` }));
		};
		try {
			i = {
				encoder: new n.Encoder({
					output: (t, n) => {
						if (this.job !== e || e.failed || i.failed || i.offsetUs === null) return;
						let r = new Uint8Array(t.byteLength);
						t.copyTo(r);
						try {
							e.muxer.addAudio(r, (t.timestamp - i.offsetUs) / 1e3, (t.duration ?? 0) / 1e3, n);
						} catch (t) {
							this.abortJob(e, t instanceof Error ? t.message : String(t));
						}
					},
					error: (e) => a(e instanceof Error ? e.message : String(e))
				}),
				tap: null,
				configured: !1,
				offsetUs: null,
				failed: !1
			};
		} catch {
			return null;
		}
		if (i.tap = pu(r, t, n.Data, (t) => {
			try {
				if (this.job !== e || i.failed || !this.state.active) return;
				if (!i.configured) {
					if (t.numberOfChannels > 2) throw Error(`${t.numberOfChannels} canaux (2 au plus)`);
					i.encoder.configure({
						codec: e.audioCodec,
						sampleRate: t.sampleRate,
						numberOfChannels: t.numberOfChannels,
						bitrate: au
					}), i.configured = !0, e.muxer.setAudioFormat(t.numberOfChannels, t.sampleRate);
				}
				if (i.offsetUs === null) {
					let n = (performance.now() - e.t0) * 1e3;
					i.offsetUs = t.timestamp - Math.max(0, n - t.duration);
				}
				i.encoder.encodeQueueSize <= ou && i.encoder.encode(t);
			} catch (e) {
				a(e instanceof Error ? e.message : String(e));
			} finally {
				t.close();
			}
		}), !i.tap) {
			try {
				i.encoder.close();
			} catch {}
			return null;
		}
		return i;
	}
	image(e) {
		return (typeof e.getFrameSource == "function" ? e.getFrameSource() : null) ?? e.getFrameCanvas();
	}
	draw(e, t, n) {
		let r = this.canvas ??= document.createElement("canvas");
		(r.width !== t || r.height !== n) && (r.width = t, r.height = n);
		let i = r.getContext("2d");
		if (!i) return r;
		let a = fu(e);
		if (i.fillStyle = "#000", i.fillRect(0, 0, t, n), !a.w || !a.h) return r;
		let o = Math.min(t / a.w, n / a.h), s = a.w * o, c = a.h * o;
		try {
			i.drawImage(e, (t - s) / 2, (n - c) / 2, s, c);
		} catch {}
		return r;
	}
	loop() {
		this.raf && cancelAnimationFrame(this.raf);
		let e = () => {
			this.raf = 0, this.job && this.state.active && (this.step(performance.now()), this.job && this.state.active && (this.raf = requestAnimationFrame(e)));
		};
		this.raf = requestAnimationFrame(e);
	}
	endCapture(e) {
		this.raf && cancelAnimationFrame(this.raf), this.raf = 0, e.clock?.restore(), e.audio?.tap?.stop(), Ne(e.source) && e.source.unregisterFrameConsumer(e.token);
	}
};
T([f({ type: String })], $.prototype, "source", void 0), T([f({ type: String })], $.prototype, "mode", void 0), T([f({
	type: String,
	attribute: "audio-source"
})], $.prototype, "audioSource", void 0), T([f({ type: Number })], $.prototype, "fps", void 0), T([f({ type: Number })], $.prototype, "duration", void 0), T([f({ type: Number })], $.prototype, "frames", void 0), T([f({ type: Number })], $.prototype, "width", void 0), T([f({ type: Number })], $.prototype, "height", void 0), T([f({ type: Number })], $.prototype, "bitrate", void 0), T([f({
	type: Number,
	attribute: "keyframe-every"
})], $.prototype, "keyframeEvery", void 0), T([f({
	type: Number,
	attribute: "max-mb"
})], $.prototype, "maxMb", void 0), T([f({ type: String })], $.prototype, "container", void 0), T([f({ type: String })], $.prototype, "filename", void 0), T([f({ type: String })], $.prototype, "target", void 0), T([f({ type: String })], $.prototype, "type", void 0), $ = T([d($l)], $);
export { Re as CONTROLS, Ls as FAST_PHRASES, Ms as FAST_VERSION, Xs as FastDecoder, nt as FrameRing, W as LUMA_DEFAULTS, ic as LumaDetector, Ts as MORSE, js as MorseDecoder, D as SonicCamera, q as SonicColorTracker, J as SonicFileOpen, k as SonicFrameSync, G as SonicLuma, wl as SonicMediaDownload, Y as SonicMediaRecorder, Bc as SonicMediaStart, U as SonicMorse, K as SonicMotionDetector, E as SonicScreen, Ac as SonicStill, O as SonicVideo, $ as SonicVideoExport, Je as TrackAdjuster, Oe as VideoFrames, ql as WebmMuxer, Us as buildFastTable, be as captureError, Ws as defaultFastTable, We as describeCapabilities, al as extensionFor, qs as fastPlan, Js as fastSigns, Gs as fastSymbols, Ys as fastTimeline, Nc as fileKind, nc as measureLuma, ks as morseDecode, Os as morseEncode, Ds as morseNormalize, As as morseTimeline, Ke as normalizeAdjust, rc as parseRegion, rl as pickMime, Qe as safeMediaUrl };
