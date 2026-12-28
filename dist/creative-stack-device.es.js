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
// src/shared/audio/dp.ts
function se(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var ce = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function T(e, t) {
	let n = _(e), r = null, i = !1, a = (e) => {
		let n = se(e);
		r = ce(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = se(n.get()), a = ce(e);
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
var le = class {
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
function ue(e) {
	return typeof e == "boolean" ? e : void 0;
}
function de(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function E(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/shared/device/base.ts
function D(e) {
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
function fe(e, t) {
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
function pe(e) {
	if (!e) return null;
	let t = e.tagName.toLowerCase();
	if (e.id) return `${t}#${e.id}`;
	let n = typeof e.className == "string" ? e.className.trim().split(/\s+/)[0] : "";
	return n ? `${t}.${n}` : t;
}
var O = class extends o {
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
		e.has("control") && (this.unsubControl?.(), this.triggers.clear(), this.unsubControl = this.control ? T(this.control, (e) => this.onControl(e)) : null);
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
		let { status: n, error: r } = fe(e, t);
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
			r || (r = new le(), this.triggers.set(n, r)), r.feed(t) && this.run(n, t && typeof t == "object" ? t : {});
		}
	}
	clickArg(e) {
		return {};
	}
	render() {
		return c``;
	}
};
E([f({ type: String })], O.prototype, "control", void 0), E([f({
	type: String,
	attribute: "out-data-provider"
})], O.prototype, "outDataProvider", void 0), E([f({
	type: String,
	attribute: "for"
})], O.prototype, "targets", void 0), E([f({ type: Number })], O.prototype, "rate", void 0);
// src/addons/device/fullscreen.ts
var me = "sonic-fullscreen";
function he(e) {
	return e === "auto" || e === "hide" || e === "show" ? e : void 0;
}
var ge = [
	["position", "fixed"],
	["inset", "0"],
	["top", "0"],
	["left", "0"],
	["width", "100vw"],
	["height", "100vh"],
	["height", "100svh"],
	["max-width", "none"],
	["max-height", "none"],
	["margin", "0"],
	["box-sizing", "border-box"],
	["overflow", "auto"],
	["z-index", "2147483000"],
	["background", "var(--sonic-fullscreen-background, var(--sc-base, Canvas))"]
], _e = class extends O {
	constructor(...e) {
		super(...e), this.target = "", this.navigationUI = "auto", this.fallback = "simulate", this.feature = "fullscreen", this.state = {
			status: "idle",
			error: null,
			supported: !1,
			allowed: "unknown",
			active: !1,
			element: null,
			supportsVideoOnly: !1,
			navigationUI: "auto",
			simulated: !1
		}, this.simulatedEl = null, this.simulatedStyle = null, this.rootOverflow = "", this.unlistenSettings = null, this.onHostClick = (e) => {
			if (e.target === this) return;
			let t = this.forIds();
			t.length && e.composedPath().some((e) => e instanceof Element && !!e.id && t.includes(e.id)) || this.run("toggle");
		}, this.onKey = (e) => {
			e.key === "Escape" && this.simulatedEl && (e.preventDefault(), this.exit());
		}, this.onChange = () => {
			this.simulatedEl && this.currentEl() && this.stopSimulated(), this.sync(!0), this.emit("sonic-fullscreen-change", this.getState());
		}, this.onError = () => {
			this.simulatedEl || this.patch({
				status: "denied",
				error: "plein écran refusé : geste de l'utilisateur requis ou interdit par la page hôte (allow=\"fullscreen\")",
				active: !1
			});
		};
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	commands() {
		return {
			enter: (e) => this.enter(e),
			exit: () => this.exit(),
			toggle: (e) => this.toggle(e)
		};
	}
	connectedCallback() {
		super.connectedCallback(), document.addEventListener("fullscreenchange", this.onChange), document.addEventListener("webkitfullscreenchange", this.onChange), document.addEventListener("fullscreenerror", this.onError), this.addEventListener("click", this.onHostClick), this.sync();
	}
	disconnectedCallback() {
		document.removeEventListener("fullscreenchange", this.onChange), document.removeEventListener("webkitfullscreenchange", this.onChange), document.removeEventListener("fullscreenerror", this.onError), this.removeEventListener("click", this.onHostClick), this.stopSimulated(), this.unlistenSettings?.(), this.unlistenSettings = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("control") && this.listenSettings(), super.updated(e), e.has("target") && (this.simulatedEl && this.simulatedEl !== this.targetEl() && this.stopSimulated(), this.sync()), e.has("fallback") && this.sync(), e.has("navigationUI") && this.patch({ navigationUI: this.effectiveNavigationUI() });
	}
	effectiveNavigationUI() {
		return this.controlNav ?? he(this.navigationUI) ?? "auto";
	}
	listenSettings() {
		this.unlistenSettings?.(), this.unlistenSettings = null, this.controlNav = void 0, this.control && (this.unlistenSettings = T(this.control, (e) => {
			this.controlNav = e && typeof e == "object" ? he(e.navigationUI) : void 0, this.patch({ navigationUI: this.effectiveNavigationUI() });
		})), this.patch({ navigationUI: this.effectiveNavigationUI() });
	}
	async enter(e = {}) {
		let t = this.targetEl();
		if (!t) return this.patch({
			status: "error",
			error: "cible du plein écran introuvable"
		}), !1;
		if (this.isActive(t)) return !0;
		if (!this.canEnter(t)) return this.simulate(t) ? !0 : (this.patch({
			status: "unsupported",
			error: "plein écran non disponible ici",
			supported: !1
		}), !1);
		try {
			return typeof t.requestFullscreen == "function" ? await t.requestFullscreen({ navigationUI: he(e.navigationUI) ?? this.effectiveNavigationUI() }) : typeof t.webkitRequestFullscreen == "function" ? await t.webkitRequestFullscreen() : typeof t.webkitEnterFullscreen == "function" && t.webkitEnterFullscreen(), this.sync(!0), !0;
		} catch (e) {
			return this.simulate(t) ? !0 : (this.fail(e, "plein écran"), !1);
		}
	}
	async exit() {
		if (this.simulatedEl) return this.stopSimulated(), this.sync(!0), this.emit("sonic-fullscreen-change", this.getState()), !0;
		let e = document;
		try {
			if (this.currentEl()) typeof e.exitFullscreen == "function" ? await e.exitFullscreen() : typeof e.webkitExitFullscreen == "function" && await e.webkitExitFullscreen();
			else {
				let e = this.targetEl();
				e?.webkitDisplayingFullscreen && e.webkitExitFullscreen?.();
			}
			return this.sync(!0), !0;
		} catch (e) {
			return this.fail(e, "sortie du plein écran"), !1;
		}
	}
	toggle(e = {}) {
		let t = this.targetEl();
		return t && this.isActive(t) ? this.exit() : this.enter(e);
	}
	root() {
		let e = this.isConnected ? this.getRootNode() : document;
		return e instanceof ShadowRoot || e instanceof Document ? e : document;
	}
	targetEl() {
		let e = this.target.trim();
		if (!e) return this.closestRoot() ?? document.documentElement;
		let t = this.root() === document ? [document] : [this.root(), document], n = e.replace(/^#/, "");
		for (let r of t) {
			if (/^[\w-]+$/.test(n)) {
				let t = r.getElementById(n);
				if (t) return t;
				if (e.startsWith("#")) continue;
			}
			try {
				let t = r.querySelector(e);
				if (t) return t;
			} catch {
				return null;
			}
		}
		return null;
	}
	closestRoot() {
		let e = this;
		for (; e;) {
			let t = e.closest("[data-fullscreen-root]");
			if (t) return t;
			let n = e.getRootNode();
			e = n instanceof ShadowRoot ? n.host : null;
		}
		return null;
	}
	currentEl() {
		let e = document, t = e.fullscreenElement ?? e.webkitFullscreenElement ?? null, n = this.root();
		return (n instanceof ShadowRoot ? n.fullscreenElement ?? null : null) ?? t;
	}
	canEnter(e) {
		let t = document;
		return t.fullscreenEnabled === !1 || t.webkitFullscreenEnabled === !1 ? !1 : typeof e.requestFullscreen == "function" || typeof e.webkitRequestFullscreen == "function" || e instanceof HTMLVideoElement && typeof e.webkitEnterFullscreen == "function";
	}
	isActive(e) {
		return this.simulatedEl === e || this.currentEl() === e || e.webkitDisplayingFullscreen === !0;
	}
	simulate(e) {
		if (this.fallback === "none" || !(e instanceof HTMLElement || e instanceof SVGElement)) return !1;
		if (this.simulatedEl === e) return !0;
		this.stopSimulated();
		let t = e, n = document.documentElement;
		if (this.simulatedEl = t, this.simulatedStyle = t.getAttribute("style"), this.rootOverflow = n.style.overflow, t !== n && t !== document.body) for (let [e, n] of ge) t.style.setProperty(e, n, "important");
		return n.style.overflow = "hidden", t.setAttribute("data-fullscreen-simulated", ""), document.addEventListener("keydown", this.onKey, !0), this.sync(!0), this.emit("sonic-fullscreen-change", this.getState()), !0;
	}
	stopSimulated() {
		let e = this.simulatedEl;
		e && (this.simulatedEl = null, document.removeEventListener("keydown", this.onKey, !0), this.simulatedStyle === null ? e.removeAttribute("style") : e.setAttribute("style", this.simulatedStyle), this.simulatedStyle = null, e.removeAttribute("data-fullscreen-simulated"), document.documentElement.style.overflow = this.rootOverflow);
	}
	sync(e = !1) {
		let t = this.targetEl(), n = t ?? document.documentElement, r = typeof HTMLVideoElement < "u" && "webkitEnterFullscreen" in HTMLVideoElement.prototype && typeof n.requestFullscreen != "function" && typeof n.webkitRequestFullscreen != "function", i = this.canEnter(n), a = t ? this.isActive(t) : !1, o = !!t && this.simulatedEl === t, s = i || this.fallback !== "none", c = !e && !a && (this.state.status === "denied" || this.state.status === "error");
		this.patch({
			status: a ? "ready" : s ? c ? this.state.status : "idle" : "unsupported",
			error: c ? this.state.error : null,
			supported: i,
			allowed: D(this.feature),
			active: a,
			element: pe(o ? t : this.currentEl()),
			supportsVideoOnly: r,
			simulated: o
		});
	}
	patch(e, t = !0) {
		super.patch(e, t);
		let n = this.state.active;
		this.toggleAttribute("active", n);
		for (let e of this.buttons()) e.setAttribute("aria-pressed", String(n)), e.localName.endsWith("-button") && e.toggleAttribute("active", n);
	}
	buttons() {
		let e = new Set(Array.from(this.children)), t = this.isConnected ? this.root() : null;
		for (let n of this.forIds()) {
			let r = t?.getElementById(n) ?? null;
			r && e.add(r);
		}
		return [...e];
	}
	forIds() {
		return this.targets.split(/\s+/).map((e) => e.replace(/^#/, "")).filter(Boolean);
	}
	render() {
		return c`<slot></slot>`;
	}
};
E([f({ type: String })], _e.prototype, "target", void 0), E([f({
	type: String,
	attribute: "navigation-ui"
})], _e.prototype, "navigationUI", void 0), E([f({ type: String })], _e.prototype, "fallback", void 0), _e = E([d(me)], _e);
// src/addons/device/pointer-lock.ts
var ve = "sonic-pointer-lock", ye = class extends O {
	constructor(...e) {
		super(...e), this.target = "", this.unadjustedMovement = !1, this.feature = null, this.state = {
			status: "idle",
			error: null,
			supported: !1,
			allowed: "unknown",
			active: !1,
			element: null,
			dx: 0,
			dy: 0,
			x: 0,
			y: 0,
			raw: !1,
			unadjustedMovement: !1
		}, this.unlistenSettings = null, this.idleTimer = null, this.onChange = () => {
			this.syncState(!0), this.emit("sonic-pointerlock-change", this.getState());
		}, this.onError = () => {
			this.patch({
				status: "denied",
				error: "pointer lock refusé : geste de l'utilisateur requis, refus récent (Échap) ou iframe sans allow-pointer-lock",
				active: !1
			});
		}, this.onMove = (e) => {
			if (!this.isLocked()) return;
			let t = e.movementX || 0, n = e.movementY || 0;
			(t || n) && (this.emit("sonic-pointerlock-move", {
				dx: t,
				dy: n
			}), this.patch({
				dx: this.state.dx + t,
				dy: this.state.dy + n,
				x: this.state.x + t,
				y: this.state.y + n
			}, !1));
		};
	}
	commands() {
		return {
			lock: (e) => this.lock(e),
			unlock: () => this.unlock(),
			toggle: (e) => this.toggle(e),
			reset: () => this.reset()
		};
	}
	connectedCallback() {
		super.connectedCallback(), document.addEventListener("pointerlockchange", this.onChange), document.addEventListener("pointerlockerror", this.onError), document.addEventListener("mousemove", this.onMove), this.patch({
			supported: this.canLock(this.targetEl()),
			status: this.canLock(this.targetEl()) ? "idle" : "unsupported",
			allowed: D(this.feature)
		});
	}
	disconnectedCallback() {
		document.removeEventListener("pointerlockchange", this.onChange), document.removeEventListener("pointerlockerror", this.onError), document.removeEventListener("mousemove", this.onMove), this.idleTimer && clearTimeout(this.idleTimer), this.idleTimer = null, this.isLocked() && document.exitPointerLock?.(), this.unlistenSettings?.(), this.unlistenSettings = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("control") && this.listenSettings(), super.updated(e), e.has("unadjustedMovement") && this.patch({ unadjustedMovement: this.effectiveUnadjusted() });
	}
	effectiveUnadjusted() {
		return this.controlRaw ?? !!this.unadjustedMovement;
	}
	listenSettings() {
		this.unlistenSettings?.(), this.unlistenSettings = null, this.controlRaw = void 0, this.control && (this.unlistenSettings = T(this.control, (e) => {
			this.controlRaw = e && typeof e == "object" ? ue(e.unadjustedMovement) : void 0, this.patch({ unadjustedMovement: this.effectiveUnadjusted() });
		})), this.patch({ unadjustedMovement: this.effectiveUnadjusted() });
	}
	async lock(e = {}) {
		let t = this.targetEl();
		if (!t) return this.patch({
			status: "error",
			error: "cible du verrouillage introuvable"
		}), !1;
		if (!this.canLock(t)) return this.patch({
			status: "unsupported",
			error: "pointer lock non disponible ici",
			supported: !1
		}), !1;
		if (document.pointerLockElement === t) return !0;
		try {
			let n = !1, r;
			if (ue(e.unadjustedMovement) ?? this.effectiveUnadjusted()) try {
				r = await this.request(t, { unadjustedMovement: !0 }), n = !0;
			} catch (e) {
				if (e?.name !== "NotSupportedError") throw e;
				r = await this.request(t);
			}
			else r = await this.request(t);
			return this.state = {
				...this.state,
				raw: n
			}, r && this.syncState(!0), !0;
		} catch (e) {
			return this.fail(e, "pointer lock"), !1;
		}
	}
	async unlock() {
		try {
			return document.exitPointerLock?.(), this.syncState(!0), !0;
		} catch (e) {
			return this.fail(e, "sortie du pointer lock"), !1;
		}
	}
	toggle(e = {}) {
		return this.isLocked() ? this.unlock() : this.lock(e);
	}
	reset() {
		return this.patch({
			x: 0,
			y: 0,
			dx: 0,
			dy: 0
		}), !0;
	}
	async request(e, t) {
		let n = t ? e.requestPointerLock?.(t) : e.requestPointerLock?.();
		return n && typeof n.then == "function" ? (await n, !0) : !1;
	}
	targetEl() {
		if (!this.target.trim()) return document.body;
		try {
			return document.querySelector(this.target);
		} catch {
			return null;
		}
	}
	canLock(e) {
		return !!e && typeof e.requestPointerLock == "function";
	}
	isLocked() {
		return !!document.pointerLockElement;
	}
	syncState(e = !1) {
		let t = this.isLocked(), n = !e && !t && (this.state.status === "denied" || this.state.status === "error");
		this.patch({
			status: this.state.supported ? t ? "ready" : n ? this.state.status : "idle" : "unsupported",
			error: n ? this.state.error : null,
			active: t,
			element: pe(document.pointerLockElement),
			...t && !this.state.active ? {
				x: 0,
				y: 0,
				dx: 0,
				dy: 0
			} : {}
		});
	}
	onPublished() {
		(this.state.dx || this.state.dy) && (this.state = {
			...this.state,
			dx: 0,
			dy: 0
		}, this.idleTimer && clearTimeout(this.idleTimer), this.idleTimer = setTimeout(() => {
			this.idleTimer = null, this.publish(!0);
		}, 1e3 / Math.max(1, Math.min(60, this.rate)) + 16));
	}
};
E([f({ type: String })], ye.prototype, "target", void 0), E([f({
	type: Boolean,
	attribute: "unadjusted-movement"
})], ye.prototype, "unadjustedMovement", void 0), ye = E([d(ve)], ye);
// src/addons/device/wake-lock.ts
var be = "sonic-wake-lock", xe = class extends O {
	constructor(...e) {
		super(...e), this.auto = !1, this.feature = "screen-wake-lock", this.state = {
			status: "idle",
			error: null,
			supported: !1,
			allowed: "unknown",
			active: !1,
			wanted: !1,
			reacquired: 0
		}, this.sentinel = null, this.busy = !1, this.heldBefore = !1, this.onVisibility = () => {
			document.visibilityState === "visible" && this.state.wanted && !this.sentinel && this.acquire();
		}, this.onFirstGesture = () => {
			this.state.active || this.acquire();
		};
	}
	commands() {
		return {
			acquire: () => this.acquire(),
			release: () => this.release(),
			toggle: () => this.toggle()
		};
	}
	api() {
		let e = typeof navigator < "u" ? navigator.wakeLock : void 0;
		return e && typeof e.request == "function" ? e : null;
	}
	connectedCallback() {
		super.connectedCallback(), document.addEventListener("visibilitychange", this.onVisibility);
		let e = !!this.api();
		this.patch({
			supported: e,
			status: e ? "idle" : "unsupported",
			allowed: D(this.feature)
		}), this.auto && e && this.acquire().then((e) => {
			!e && this.isConnected && window.addEventListener("pointerdown", this.onFirstGesture, {
				once: !0,
				capture: !0
			});
		});
	}
	disconnectedCallback() {
		document.removeEventListener("visibilitychange", this.onVisibility), window.removeEventListener("pointerdown", this.onFirstGesture, !0);
		let e = this.sentinel;
		this.sentinel = null, this.state = {
			...this.state,
			wanted: !1
		}, e?.release().catch(() => void 0), super.disconnectedCallback();
	}
	async acquire() {
		let e = this.api();
		if (!e) return this.patch({
			status: "unsupported",
			error: "wake lock non disponible dans ce navigateur",
			supported: !1
		}), !1;
		if (this.patch({ wanted: !0 }), this.sentinel && !this.sentinel.released) return !0;
		if (document.visibilityState === "hidden" || this.busy) return !1;
		this.busy = !0;
		try {
			let t = await e.request("screen");
			if (t.addEventListener("release", () => this.onReleased(t)), this.sentinel = t, !this.state.wanted) return await t.release(), !1;
			let n = this.heldBefore;
			return this.heldBefore = !0, this.patch({
				status: "ready",
				error: null,
				active: !0,
				reacquired: this.state.reacquired + +!!n
			}), !0;
		} catch (e) {
			return this.fail(e, "wake lock"), !1;
		} finally {
			this.busy = !1;
		}
	}
	async release() {
		let e = this.sentinel;
		this.sentinel = null, this.heldBefore = !1, this.patch({
			wanted: !1,
			active: !1,
			status: this.state.supported ? "idle" : "unsupported",
			error: null
		});
		try {
			return await e?.release(), !0;
		} catch (e) {
			return this.fail(e, "wake lock"), !1;
		}
	}
	toggle() {
		return this.state.wanted ? this.release() : this.acquire();
	}
	onReleased(e) {
		this.sentinel === e && (this.sentinel = null, this.patch({
			active: !1,
			status: "idle"
		}));
	}
};
E([f({ type: Boolean })], xe.prototype, "auto", void 0), xe = E([d(be)], xe);
// src/addons/device/orientation.ts
var Se = "sonic-orientation", Ce = [
	"any",
	"natural",
	"landscape",
	"portrait",
	"portrait-primary",
	"portrait-secondary",
	"landscape-primary",
	"landscape-secondary"
], we = [
	"alpha",
	"beta",
	"gamma",
	"ax",
	"ay",
	"az",
	"ra",
	"rb",
	"rg"
], Te = (e) => Math.round(e * 10) / 10, Ee = 2500, De = "aucune mesure des capteurs : appareil sans gyroscope, ou capteurs de mouvement coupés dans les réglages du navigateur pour ce site", Oe = "capteurs en attente d'autorisation : toucher l'écran pour les activer", ke = class extends O {
	constructor(...e) {
		super(...e), this.sensors = !1, this.smoothing = 0, this.feature = "gyroscope", this.defaultCommand = "sensors", this.state = {
			status: "idle",
			error: null,
			supported: !1,
			allowed: "unknown",
			active: !1,
			type: null,
			angle: null,
			locked: !1,
			sensors: !1,
			permission: "n/a",
			receiving: !1,
			alpha: null,
			beta: null,
			gamma: null,
			ax: null,
			ay: null,
			az: null,
			ra: null,
			rb: null,
			rg: null,
			smoothing: 0
		}, this.unlistenSettings = null, this.listening = !1, this.noDataTimer = null, this.wanted = !1, this.starting = null, this.retryArmed = !1, this.lastEventAt = 0, this.stallTimer = null, this.onRetryGesture = () => {
			this.disarmRetry(), this.wanted && this.startSensors();
		}, this.onVisible = () => {
			document.visibilityState === "visible" && this.listening && this.attach();
		}, this.checkStall = () => {
			this.listening && this.state.permission === "prompt" && this.state.receiving && (typeof document > "u" || document.visibilityState !== "hidden") && (performance.now() - this.lastEventAt < 2500 || (this.armRetry(), this.patch({
				receiving: !1,
				error: Oe
			})));
		}, this.onScreenChange = () => {
			let e = this.screenOrientation();
			this.patch({
				type: e?.type ?? null,
				angle: e?.angle ?? null
			});
		}, this.onDeviceOrientation = (e) => {
			let t = {
				alpha: this.smooth("alpha", e.alpha),
				beta: this.smooth("beta", e.beta),
				gamma: this.smooth("gamma", e.gamma)
			}, n = this.markReceiving(Object.values(t));
			this.patch({
				...t,
				...n
			}, "receiving" in n);
		}, this.onDeviceMotion = (e) => {
			let t = e.accelerationIncludingGravity, n = e.rotationRate, r = {
				ax: this.smooth("ax", t?.x),
				ay: this.smooth("ay", t?.y),
				az: this.smooth("az", t?.z),
				ra: this.smooth("ra", n?.alpha),
				rb: this.smooth("rb", n?.beta),
				rg: this.smooth("rg", n?.gamma)
			}, i = this.markReceiving(Object.values(r));
			this.patch({
				...r,
				...i
			}, "receiving" in i);
		};
	}
	commands() {
		return {
			lock: (e) => this.lock(typeof e.type == "string" ? e.type : "landscape"),
			unlock: () => this.unlock(),
			sensors: () => this.startSensors(),
			stop: () => this.stopSensors()
		};
	}
	connectedCallback() {
		super.connectedCallback();
		let e = this.screenOrientation();
		e?.addEventListener?.("change", this.onScreenChange);
		let t = !!e || window.DeviceOrientationEvent !== void 0;
		this.patch({
			supported: t,
			allowed: this.sensorsAllowed(),
			status: t ? "idle" : "unsupported",
			type: e?.type ?? null,
			angle: e?.angle ?? null
		}), document.addEventListener("visibilitychange", this.onVisible), window.addEventListener("pageshow", this.onVisible), (this.sensors || this.wanted) && t && this.startSensors();
	}
	disconnectedCallback() {
		this.screenOrientation()?.removeEventListener?.("change", this.onScreenChange), document.removeEventListener("visibilitychange", this.onVisible), window.removeEventListener("pageshow", this.onVisible), this.detach(), this.disarmRetry(), this.state.sensors && this.patch({
			sensors: !1,
			receiving: !1,
			active: this.state.locked,
			status: this.state.locked ? "ready" : "idle"
		}), this.unlistenSettings?.(), this.unlistenSettings = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("control") && this.listenSettings(), super.updated(e), e.has("smoothing") && this.patch({ smoothing: this.effectiveSmoothing() });
	}
	effectiveSmoothing() {
		let e = this.controlSmoothing ?? this.smoothing;
		return Number.isFinite(e) ? Math.min(.95, Math.max(0, e)) : 0;
	}
	listenSettings() {
		this.unlistenSettings?.(), this.unlistenSettings = null, this.controlSmoothing = void 0, this.control && (this.unlistenSettings = T(this.control, (e) => {
			this.controlSmoothing = e && typeof e == "object" ? de(e.smoothing, 0, .95) : void 0, this.patch({ smoothing: this.effectiveSmoothing() });
		})), this.patch({ smoothing: this.effectiveSmoothing() });
	}
	async lock(e = "landscape") {
		let t = this.screenOrientation();
		if (!t || typeof t.lock != "function") return this.patch({
			status: "unsupported",
			error: "verrouillage d'orientation non disponible ici"
		}), !1;
		if (!Ce.includes(e)) return this.patch({
			status: "error",
			error: `orientation « ${e} » inconnue (${Ce.join(", ")})`
		}), !1;
		try {
			return await t.lock(e), this.patch({
				locked: !0,
				status: "ready",
				error: null,
				active: !0
			}), !0;
		} catch (e) {
			let t = e?.name;
			return t === "SecurityError" || t === "NotAllowedError" ? this.patch({
				status: "denied",
				error: "verrouillage d'orientation refusé : passer en plein écran d'abord (sonic-fullscreen), ou interdit par la page hôte",
				locked: !1
			}) : this.fail(e, "verrouillage d'orientation"), !1;
		}
	}
	unlock() {
		let e = this.screenOrientation();
		try {
			return e?.unlock?.(), this.patch({
				locked: !1,
				active: this.state.sensors,
				status: this.state.sensors ? "ready" : "idle"
			}), !0;
		} catch (e) {
			return this.fail(e, "déverrouillage d'orientation"), !1;
		}
	}
	sensorsAllowed() {
		let e = D("gyroscope"), t = D("accelerometer");
		return e === !0 || t === !0 ? !0 : e === !1 && t === !1 ? !1 : "unknown";
	}
	startSensors() {
		return window.DeviceOrientationEvent === void 0 && window.DeviceMotionEvent === void 0 ? (this.patch({
			status: "unsupported",
			error: "capteurs de mouvement non disponibles ici",
			supported: !!this.screenOrientation()
		}), Promise.resolve(!1)) : (this.wanted = !0, this.listening && this.state.permission !== "prompt" ? Promise.resolve(!0) : (this.starting ||= this.requestAndListen().finally(() => {
			this.starting = null;
		}), this.starting));
	}
	async requestAndListen() {
		let e = this.sensorsAllowed();
		if (e === !1) return this.patch({
			allowed: e,
			status: "denied",
			error: "capteurs de mouvement interdits par la page hôte (Permissions Policy : accelerometer, gyroscope)",
			sensors: !1
		}), !1;
		try {
			let e = window.DeviceOrientationEvent, t = window.DeviceMotionEvent, n = [];
			for (let r of [e, t]) if (typeof r?.requestPermission == "function") try {
				n.push(Promise.resolve(r.requestPermission.call(r)));
			} catch (e) {
				n.push(Promise.reject(e));
			}
			if (n.length) {
				let e = await Promise.allSettled(n), t = e.map((e) => e.status === "fulfilled" ? String(e.value) : "error");
				if (t.includes("denied")) return this.detach(), this.disarmRetry(), this.patch({
					permission: "denied",
					status: "denied",
					error: "capteurs de mouvement refusés (réglages du navigateur pour ce site)",
					sensors: !1,
					receiving: !1
				}), !1;
				if (t.every((e) => e === "error")) {
					if (this.armRetry(), this.listening) return !0;
					let t = e.find((e) => e.status === "rejected")?.reason?.name;
					return this.patch({
						permission: "prompt",
						status: "denied",
						sensors: !1,
						error: t === "NotAllowedError" || t === "SecurityError" ? "capteurs : la permission se demande au toucher d'un bouton (attribut for ou compteur control.sensors)" : "capteurs : la demande de permission a échoué"
					}), !1;
				}
				let r = t.includes("granted");
				this.patch({ permission: r ? "granted" : "prompt" }), r ? this.disarmRetry() : this.armRetry();
			}
			let r = this.listening;
			return this.attach(), this.patch({
				sensors: !0,
				active: !0,
				status: "ready",
				error: null,
				...r ? {} : { receiving: !1 }
			}), r || this.armNoData(), !0;
		} catch (e) {
			return this.fail(e, "capteurs"), !1;
		}
	}
	attach() {
		window.removeEventListener("deviceorientation", this.onDeviceOrientation), window.removeEventListener("devicemotion", this.onDeviceMotion), window.addEventListener("deviceorientation", this.onDeviceOrientation), window.addEventListener("devicemotion", this.onDeviceMotion), this.listening = !0, this.lastEventAt = performance.now(), this.stallTimer ||= setInterval(this.checkStall, 1e3);
	}
	armRetry() {
		this.retryArmed || (this.retryArmed = !0, document.addEventListener("click", this.onRetryGesture, !0));
	}
	disarmRetry() {
		this.retryArmed && (this.retryArmed = !1, document.removeEventListener("click", this.onRetryGesture, !0));
	}
	armNoData() {
		this.noDataTimer && clearTimeout(this.noDataTimer), this.noDataTimer = setTimeout(() => {
			this.noDataTimer = null, this.listening && !this.state.receiving && this.patch({ error: De });
		}, Ee);
	}
	markReceiving(e) {
		return !e.some((e) => e !== null) || (this.lastEventAt = performance.now(), this.state.receiving) ? {} : (this.noDataTimer && clearTimeout(this.noDataTimer), this.noDataTimer = null, this.state.error === "aucune mesure des capteurs : appareil sans gyroscope, ou capteurs de mouvement coupés dans les réglages du navigateur pour ce site" || this.state.error === "capteurs en attente d'autorisation : toucher l'écran pour les activer" ? {
			receiving: !0,
			error: null
		} : { receiving: !0 });
	}
	stopSensors() {
		this.wanted = !1, this.disarmRetry(), this.detach();
		let e = Object.fromEntries(we.map((e) => [e, null]));
		return this.patch({
			...e,
			sensors: !1,
			receiving: !1,
			active: this.state.locked,
			status: this.state.locked ? "ready" : "idle",
			error: this.state.error === "aucune mesure des capteurs : appareil sans gyroscope, ou capteurs de mouvement coupés dans les réglages du navigateur pour ce site" || this.state.error === "capteurs en attente d'autorisation : toucher l'écran pour les activer" ? null : this.state.error
		}), !0;
	}
	detach() {
		window.removeEventListener("deviceorientation", this.onDeviceOrientation), window.removeEventListener("devicemotion", this.onDeviceMotion), this.listening = !1, this.noDataTimer && clearTimeout(this.noDataTimer), this.noDataTimer = null, this.stallTimer && clearInterval(this.stallTimer), this.stallTimer = null;
	}
	screenOrientation() {
		return typeof screen < "u" && screen.orientation ? screen.orientation : null;
	}
	smooth(e, t) {
		if (typeof t != "number" || !Number.isFinite(t)) return null;
		let n = this.state[e], r = this.effectiveSmoothing();
		if (typeof n != "number" || r === 0) return Te(t);
		if (e === "alpha") {
			let e = t - n;
			return e > 180 && (e -= 360), e < -180 && (e += 360), Te((n + e * (1 - r) + 360) % 360);
		}
		return Te(n + (t - n) * (1 - r));
	}
};
E([f({ type: Boolean })], ke.prototype, "sensors", void 0), E([f({ type: Number })], ke.prototype, "smoothing", void 0), ke = E([d(Se)], ke);
// src/addons/device/geolocation.ts
var Ae = "sonic-geolocation", je = 6371008.8, Me = (e) => e * Math.PI / 180;
function Ne(e, t, n, r) {
	let i = Me(e), a = Me(n), o = Me(n - e), s = Me(r - t), c = Math.sin(o / 2) ** 2 + Math.cos(i) * Math.cos(a) * Math.sin(s / 2) ** 2, l = 2 * je * Math.atan2(Math.sqrt(c), Math.sqrt(1 - c)), u = Math.sin(s) * Math.cos(a), d = Math.cos(i) * Math.sin(a) - Math.sin(i) * Math.cos(a) * Math.cos(s);
	return {
		distance: l,
		bearing: (Math.atan2(u, d) * 180 / Math.PI + 360) % 360
	};
}
function Pe(e, t, n, r, i = 50) {
	let a = Array.isArray(n) ? n : [], o = [];
	for (let n of a) {
		let i = Number(n?.lat), a = Number(n?.lon);
		if (!Number.isFinite(i) || !Number.isFinite(a)) continue;
		let { distance: s, bearing: c } = Ne(e, t, i, a);
		s > r || o.push({
			...n,
			lat: i,
			lon: a,
			distance: Math.round(s * 10) / 10,
			bearing: Math.round(c)
		});
	}
	return o.sort((e, t) => e.distance - t.distance), o.slice(0, i);
}
var k = class extends O {
	constructor(...e) {
		super(...e), this.watch = !1, this.highAccuracy = !0, this.maximumAge = 5e3, this.timeout = 2e4, this.places = "", this.radius = 300, this.maxNearby = 30, this.feature = "geolocation", this.defaultCommand = "start", this.state = {
			status: "idle",
			error: null,
			supported: !1,
			allowed: "unknown",
			active: !1,
			watching: !1,
			lat: null,
			lon: null,
			accuracy: null,
			altitude: null,
			heading: null,
			speed: null,
			timestamp: null,
			nearby: [],
			nearest: null
		}, this.watchId = null, this.placeList = [], this.unlistenPlaces = null, this.onPosition = (e) => {
			let t = e.coords, n = (e) => e === null || !Number.isFinite(e) ? null : e;
			this.state = {
				...this.state,
				status: "ready",
				error: null,
				lat: Math.round(t.latitude * 1e7) / 1e7,
				lon: Math.round(t.longitude * 1e7) / 1e7,
				accuracy: n(t.accuracy) === null ? null : Math.round(t.accuracy * 10) / 10,
				altitude: n(t.altitude),
				heading: n(t.heading),
				speed: n(t.speed),
				timestamp: e.timestamp
			}, this.refreshNearby(!1);
		}, this.onError = (e) => {
			e.code === 1 ? this.patch({
				status: "denied",
				error: "géolocalisation refusée (permission ou page hôte)",
				watching: !1,
				active: !1
			}) : e.code === 3 ? this.patch({
				status: this.state.lat === null ? "error" : "ready",
				error: "position pas encore obtenue (délai dépassé)"
			}) : this.patch({
				status: "error",
				error: "position indisponible (signal GPS, réseau)"
			}), e.code === 1 && this.stop();
		};
	}
	commands() {
		return {
			start: () => this.start(),
			stop: () => this.stop(),
			once: () => this.once()
		};
	}
	api() {
		return typeof navigator < "u" && navigator.geolocation ? navigator.geolocation : null;
	}
	connectedCallback() {
		super.connectedCallback();
		let e = !!this.api();
		this.patch({
			supported: e,
			status: e ? "idle" : "unsupported",
			error: e ? null : "géolocalisation non disponible ici"
		}), this.watch && e && this.start();
	}
	disconnectedCallback() {
		this.stop(), this.unlistenPlaces?.(), this.unlistenPlaces = null, super.disconnectedCallback();
	}
	updated(e) {
		super.updated(e), e.has("places") && (this.unlistenPlaces?.(), this.unlistenPlaces = this.places ? T(this.places, (e) => {
			this.placeList = se(e), this.refreshNearby();
		}) : null), (e.has("radius") || e.has("maxNearby")) && this.refreshNearby();
	}
	options() {
		return {
			enableHighAccuracy: this.highAccuracy,
			maximumAge: Math.max(0, this.maximumAge),
			timeout: Math.max(1e3, this.timeout)
		};
	}
	start() {
		let e = this.api();
		return e ? (this.watchId === null && (this.patch({
			status: "requesting",
			error: null,
			watching: !0,
			active: !0
		}), this.watchId = e.watchPosition(this.onPosition, this.onError, this.options())), !0) : (this.patch({
			status: "unsupported",
			error: "géolocalisation non disponible ici"
		}), !1);
	}
	stop() {
		this.watchId !== null && this.api()?.clearWatch(this.watchId), this.watchId = null, this.state.watching && this.patch({
			watching: !1,
			active: !1
		});
	}
	once() {
		let e = this.api();
		return e ? (this.state.status !== "ready" && this.patch({
			status: "requesting",
			error: null
		}), e.getCurrentPosition(this.onPosition, this.onError, this.options()), !0) : (this.patch({
			status: "unsupported",
			error: "géolocalisation non disponible ici"
		}), !1);
	}
	refreshNearby(e = !0) {
		let { lat: t, lon: n } = this.state, r = t === null || n === null ? [] : Pe(t, n, this.placeList, Math.max(1, this.radius), Math.max(1, this.maxNearby));
		this.patch({
			nearby: r,
			nearest: r[0] ?? null
		}, e);
	}
};
E([f({ type: Boolean })], k.prototype, "watch", void 0), E([f({
	type: Boolean,
	attribute: "high-accuracy"
})], k.prototype, "highAccuracy", void 0), E([f({
	type: Number,
	attribute: "maximum-age"
})], k.prototype, "maximumAge", void 0), E([f({ type: Number })], k.prototype, "timeout", void 0), E([f({ type: String })], k.prototype, "places", void 0), E([f({ type: Number })], k.prototype, "radius", void 0), E([f({
	type: Number,
	attribute: "max-nearby"
})], k.prototype, "maxNearby", void 0), k = E([d(Ae)], k);
// src/shared/mediaRef.ts
function Fe(e) {
	for (let t of e) try {
		URL.revokeObjectURL(t);
	} catch {}
}
// src/addons/interactive/registry.ts
var Ie = /* @__PURE__ */ new Map();
function Le(e) {
	Ie.set(e.id, e);
}
function Re(e) {
	Ie.delete(e);
}
function A(e, t) {
	let n = Ie.get(e);
	n && n.dispatch({
		...t,
		t: t.t ?? performance.now()
	});
}
// src/shared/algo/fsm.ts
function ze(e, t) {
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n) return;
		n = n[e];
	}
	return n;
}
function Be(e, t) {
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
function Ve(e, t) {
	if (!e) return !0;
	for (let [n, r] of Object.entries(e)) if (!Be(ze(t, n), r)) return !1;
	return !0;
}
function He(e, t, n, r) {
	let i = e && typeof e == "object" ? e : {}, a = i.states ?? {}, o = typeof t == "string" && t ? t : String(i.initial ?? ""), s = typeof n == "string" ? n : n?.type;
	if (typeof s != "string") return o;
	for (let e of [o, "*"]) {
		let t = a[e]?.on?.[s];
		if (t !== void 0) for (let e of Array.isArray(t) ? t : [t]) {
			if (typeof e == "string") return e;
			if (e && typeof e == "object" && typeof e.target == "string" && Ve(e.when, r)) return e.target;
		}
	}
	return o;
}
// src/shared/algo/grid.ts
var Ue = 65536, We = /* @__PURE__ */ new Map(), Ge = 16;
function Ke(e, t) {
	return e == null ? null : typeof e == "string" ? t === "rows" ? [...e] : [e] : Array.isArray(e) ? e.map((e) => typeof e == "number" ? e : String(e)) : typeof e == "number" ? [e] : null;
}
function qe(e) {
	return JSON.stringify([
		e.walls ?? null,
		e.costs ?? null,
		e.opaque ?? null,
		!!e.diag,
		!!e.cut
	]);
}
function Je(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function j(e, t = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("grille : liste de lignes attendue");
	let n = Je(t), r = typeof e[0] == "string" ? "rows" : "matrix", i = r === "rows" ? e.join("\n") : JSON.stringify(e), a = `${r}|${qe(n)}|${i}`, o = We.get(a);
	if (o) return We.delete(a), We.set(a, o), o;
	let s = e.length, c = 0;
	for (let t of e) {
		let e = r === "rows" ? String(t).length : Array.isArray(t) ? t.length : 0;
		e > c && (c = e);
	}
	if (!c) throw Error("grille : lignes vides");
	if (c * s > 65536) throw Error(`grille trop grande : ${c}×${s} (${Ue} cases au plus)`);
	let l = new Set(Ke(n.walls, r) ?? (r === "rows" ? ["#"] : [1])), u = Ke(n.opaque, r), d = u ? new Set(u) : l, f = n.costs && typeof n.costs == "object" ? n.costs : {}, p = c * s, m = new Int32Array(p), h = new Float32Array(p), g = new Uint8Array(p), _ = [], v = /* @__PURE__ */ new Map(), y = [], b = [], x = Infinity, S = (e) => {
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
	return We.set(a, w), We.size > Ge && We.delete(We.keys().next().value), w;
}
function Ye(e) {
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
function Xe(e) {
	if (Array.isArray(e) && e.length && (Array.isArray(e[0]) || e[0] && typeof e[0] == "object")) {
		let t = [];
		for (let n of e) {
			let e = Ye(n);
			e && t.push(e);
		}
		return t;
	}
	let t = Ye(e);
	return t ? [t] : [];
}
function Ze(e, t, n) {
	return t >= 0 && n >= 0 && t < e.w && n < e.h;
}
var Qe = [
	1,
	0,
	-1,
	0
], $e = [
	0,
	1,
	0,
	-1
], et = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], tt = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function nt(e, t, n) {
	let r = e.w, i = e.h, a = e.cost, o = t % r, s = (t - o) / r, c = e.diag ? 8 : 4;
	for (let t = 0; t < c; t++) {
		let c = o + et[t], l = s + tt[t];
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
function rt(e, t, n) {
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
function it(e, t, n = e.values) {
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
function M(e, t) {
	let n = t % e.w;
	return [n, (t - n) / e.w];
}
// src/shared/algo/ops.ts
function at(e, t, n = {}) {
	if (!Ze(e, t[0], t[1])) return [];
	let r = e.w, i = e.h, a = t[1] * r + t[0], o = n.match === "walkable";
	if (o && e.cost[a] === Infinity) return [];
	let s = e.code[a], c = Math.max(1, Math.min(n.max ?? Infinity, r * i)), l = new Uint8Array(r * i), u = new Int32Array(r * i), d = 0, f = 0;
	u[f++] = a, l[a] = 1;
	let p = n.diag ? 8 : 4;
	for (; d < f && f < c;) {
		let t = u[d++], n = t % r, a = (t - n) / r;
		for (let t = 0; t < p; t++) {
			let d = n + et[t], p = a + tt[t];
			if (d < 0 || p < 0 || d >= r || p >= i) continue;
			let m = p * r + d;
			if (!l[m] && !(o ? e.cost[m] === Infinity : e.code[m] !== s) && (l[m] = 1, u[f++] = m, f >= c)) break;
		}
	}
	return Array.from(u.subarray(0, f));
}
function ot(e, t = {}) {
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
		let n = o(t), r = d.get(n), [i, a] = M(e, t);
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
function st(e, t, n = 4096) {
	let r = e.values.indexOf(t), i = [];
	if (r < 0) return i;
	for (let t = 0; t < e.code.length && i.length < n; t++) e.code[t] === r && i.push(M(e, t));
	return i;
}
function ct(e, t = 3, n = {}) {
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
		if (Ze(e, u, d) && e.code[d * e.w + u] === l) continue;
		let f = 1;
		for (; Ze(e, c + t * f, i + n * f) && e.code[(i + n * f) * e.w + c + t * f] === l;) f++;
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
function lt(e, t, n = "down") {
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
function ut(e) {
	let t = /^\s*B([0-8]*)\s*\/\s*S([0-8]*)\s*$/i.exec(e), n = Array(9).fill(!1), r = Array(9).fill(!1);
	if (!t) throw Error(`règle d'automate invalide : ${e} (ex. B3/S23)`);
	for (let e of t[1]) n[+e] = !0;
	for (let e of t[2]) r[+e] = !0;
	return {
		born: n,
		survive: r
	};
}
function dt(e, t, n, r, i = !1, a = !1) {
	let o = new Uint8Array(t * n);
	for (let s = 0; s < n; s++) for (let c = 0; c < t; c++) {
		let l = 0;
		for (let r = 0; r < 8; r++) {
			let o = c + et[r], u = s + tt[r];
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
function ft(e, t, n = 256) {
	return [Math.max(1, Math.min(n, Math.floor(Number(e) || 0))), Math.max(1, Math.min(n, Math.floor(Number(t) || 0)))];
}
function pt(e, t, n, r = "backtracker") {
	let [i, a] = ft(e, t, 127), o = i * 2 + 1, s = a * 2 + 1, c = new Uint8Array(o * s), l = (e, t) => (2 * t + 1) * o + 2 * e + 1, u = (e, t) => c[l(e, t)] = 1, d = (e, t, n, r) => {
		u(e, t), u(n, r), c[(t + r + 1) * o + (e + n + 1)] = 1;
	}, f = i * a, p = (e) => {
		let t = e % i, n = (e - t) / i, r = [];
		for (let e = 0; e < 4; e++) {
			let o = t + Qe[e], s = n + $e[e];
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
		_t(r, n);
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
function mt(e, t, n, r = .45, i = 4, a = "B5678/S45678", o = !0) {
	let [s, c] = ft(e, t), l = new Uint8Array(s * c);
	for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) l[e * s + t] = +(t === 0 || e === 0 || t === s - 1 || e === c - 1 || n.next() < r);
	let u = ut(a);
	for (let e = 0; e < Math.min(20, i); e++) l = dt(l, s, c, u, !1, !0);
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
					let o = n + Qe[t], u = a + $e[t];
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
function ht(e, t, n, r = {}) {
	let [i, a] = ft(e, t), o = Math.max(3, Math.floor(r.min ?? 4)), s = Math.max(o, Math.floor(r.max ?? 10)), c = Math.max(1, Math.min(8, Math.floor(r.depth ?? 4))), l = new Uint8Array(i * a), u = [], d = (e, t) => {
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
function gt(e, t, n, r, i = 2e3, a = 20) {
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
function _t(e, t) {
	for (let n = e.length - 1; n > 0; n--) {
		let r = t.int(n + 1), i = e[n];
		e[n] = e[r], e[r] = i;
	}
	return e;
}
function vt(e, t) {
	let n = 0;
	for (let t of e) t > 0 && (n += t);
	if (!(n > 0)) return -1;
	let r = t.next() * n;
	for (let t = 0; t < e.length; t++) if (e[t] > 0 && (r -= e[t], r < 0)) return t;
	for (let t = e.length - 1; t >= 0; t--) if (e[t] > 0) return t;
	return -1;
}
function yt(e, t) {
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
var bt = class {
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
}, xt = 1e5, St = /* @__PURE__ */ new WeakMap();
function Ct(e) {
	if (!e || typeof e != "object") throw Error("graphe : objet attendu");
	let t = St.get(e);
	if (t) return t;
	let n = [], r = /* @__PURE__ */ new Map(), i = [], a = (e) => {
		let t = String(e), a = r.get(t);
		return a === void 0 && (a = n.length, r.set(t, a), n.push(t), i.push([])), a;
	}, o = 0, s = (e, t, n, r) => {
		let s = n == null ? 1 : Number(n);
		if (!(s >= 0) || !Number.isFinite(s)) return;
		if (++o > 1e5) throw Error(`graphe trop grand (${xt} arêtes au plus)`);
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
	return St.set(e, l), l;
}
function wt(e, t, n = Infinity, r) {
	let i = e.names.length, a = new Float64Array(i).fill(Infinity), o = new Int32Array(i).fill(-1), s = new bt(64);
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
function Tt(e, t, n) {
	let r = Ct(e), i = r.index.get(String(t)), a = new Set((Array.isArray(n) ? n : [n]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0));
	if (i === void 0 || !a.size) return {
		found: !1,
		path: [],
		cost: null
	};
	let { dist: o, prev: s, end: c } = wt(r, [i], Infinity, a);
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
function Et(e, t, n) {
	let r = Ct(e), { dist: i } = wt(r, (Array.isArray(t) ? t : [t]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0), n), a = {};
	return i.forEach((e, t) => {
		e !== Infinity && (a[r.names[t]] = e);
	}), a;
}
function Dt(e) {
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
var Ot = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function kt(e, t) {
	let n = e[0] - t[0], r = e[1] - t[1];
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
function At(e) {
	return Ot.map(([t, n]) => [e[0] + t, e[1] + n]);
}
function jt(e, t) {
	let n = -e - t, r = Math.round(e), i = Math.round(t), a = Math.round(n), o = Math.abs(r - e), s = Math.abs(i - t), c = Math.abs(a - n);
	return o > s && o > c ? r = -i - a : s > c && (i = -r - a), [r + 0, i + 0];
}
function Mt(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t)));
	if (n === 0) return [[e[0], e[1]]];
	let r = [], i = [e[0] + Ot[4][0] * n, e[1] + Ot[4][1] * n];
	for (let e = 0; e < 6; e++) for (let t = 0; t < n; t++) r.push(i), i = [i[0] + Ot[e][0], i[1] + Ot[e][1]];
	return r;
}
function Nt(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t))), r = [];
	for (let t = 0; t <= n; t++) r.push(...Mt(e, t));
	return r;
}
function Pt(e, t) {
	let n = kt(e, t), r = [], i = e[0] + 1e-6, a = e[1] + 1e-6, o = t[0] + 1e-6, s = t[1] + 1e-6;
	for (let e = 0; e <= n; e++) {
		let t = n === 0 ? 0 : e / n;
		r.push(jt(i + (o - i) * t, a + (s - a) * t));
	}
	return r;
}
function Ft(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? [t * 1.5 * r, t * Math.sqrt(3) * (i + r / 2)] : [t * Math.sqrt(3) * (r + i / 2), t * 1.5 * i];
}
function It(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? jt(2 / 3 * r / t, (-r / 3 + Math.sqrt(3) / 3 * i) / t) : jt((Math.sqrt(3) / 3 * r - i / 3) / t, 2 / 3 * i / t);
}
// src/shared/algo/interp.ts
var Lt = 1.70158, Rt = Lt * 1.525, zt = 2.70158, Bt = 2 * Math.PI / 3, Vt = 2 * Math.PI / 4.5;
function Ht(e) {
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e -= 1.5 / n) * e + .75 : e < 2.5 / n ? t * (e -= 2.25 / n) * e + .9375 : t * (e -= 2.625 / n) * e + .984375;
}
var Ut = {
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
	inBack: (e) => zt * e ** 3 - Lt * e * e,
	outBack: (e) => 1 + zt * (e - 1) ** 3 + Lt * (e - 1) ** 2,
	inOutBack: (e) => e < .5 ? (2 * e) ** 2 * (7.189819 * e - Rt) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (e * 2 - 2) + Rt) + 2) / 2,
	inElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : -(2 ** (10 * e - 10)) * Math.sin((e * 10 - 10.75) * Bt),
	outElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : 2 ** (-10 * e) * Math.sin((e * 10 - .75) * Bt) + 1,
	inOutElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? -(2 ** (20 * e - 10) * Math.sin((20 * e - 11.125) * Vt)) / 2 : 2 ** (-20 * e + 10) * Math.sin((20 * e - 11.125) * Vt) / 2 + 1,
	inBounce: (e) => 1 - Ht(1 - e),
	outBounce: Ht,
	inOutBounce: (e) => e < .5 ? (1 - Ht(1 - 2 * e)) / 2 : (1 + Ht(2 * e - 1)) / 2,
	smoothstep: (e) => e * e * (3 - 2 * e),
	smootherstep: (e) => e * e * e * (e * (e * 6 - 15) + 10)
};
function Wt(e, t) {
	let n = Ut[e];
	if (!n) throw Error(`courbe inconnue : ${e} (${Object.keys(Ut).join(", ")})`);
	return n(Math.min(1, Math.max(0, t)));
}
var Gt = (e, t, n) => e + (t - e) * n;
function Kt(e, t, n, r, i, a = !1) {
	let o = n === t ? 0 : (e - t) / (n - t);
	return a && (o = Math.min(1, Math.max(0, o))), r + (i - r) * o;
}
function qt(e, t, n) {
	let r = Math.abs(n);
	return e < t ? Math.min(t, e + r) : Math.max(t, e - r);
}
function Jt(e, t) {
	let n = (t - e) % 360;
	return n > 180 && (n -= 360), n <= -180 && (n += 360), n;
}
var Yt = (e, t, n) => e + Jt(e, t) * n;
function Xt(e, t, n, r, i, a = Infinity) {
	let o = Math.max(1e-4, r), s = 2 / o, c = s * i, l = 1 / (1 + c + .48 * c * c + .235 * c * c * c), u = e - t, d = a * o;
	u = Math.min(d, Math.max(-d, u));
	let f = e - u, p = (n + s * u) * i, m = (n - s * p) * l, h = f + (u + p) * l;
	return t - e > 0 == h > t && (h = t, m = (h - t) / Math.max(i, 1e-6)), {
		value: h,
		velocity: m
	};
}
// src/shared/algo/sight.ts
function Zt(e, t, n = 4096) {
	let [r, i] = e, [a, o] = t, s = Math.abs(a - r), c = -Math.abs(o - i), l = r < a ? 1 : -1, u = i < o ? 1 : -1, d = s + c, f = [];
	for (let e = 0; e <= n && (f.push([r, i]), r !== a || i !== o); e++) {
		let e = 2 * d;
		e >= c && (d += c, r += l), e <= s && (d += s, i += u);
	}
	return f;
}
function Qt(e, t, n, r = "see") {
	let i = Zt(t, n), a = r === "walk" ? i.length : i.length - 1;
	for (let t = 1; t < a; t++) {
		let [n, a] = i[t];
		if (!Ze(e, n, a)) return !1;
		let o = a * e.w + n;
		if (r === "see" ? e.opaque[o] : e.cost[o] === Infinity) return !1;
	}
	if (r === "walk" && e.diag && !e.cut) for (let t = 1; t < i.length; t++) {
		let [n, r] = i[t - 1], [a, o] = i[t];
		if (n !== a && r !== o && (e.cost[r * e.w + a] === Infinity || e.cost[o * e.w + n] === Infinity)) return !1;
	}
	return !0;
}
var $t = [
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
function en(e, t, n) {
	let r = new Uint8Array(e.w * e.h), [i, a] = t;
	if (!Ze(e, i, a)) return r;
	r[a * e.w + i] = 1;
	let o = Math.max(0, Math.min(512, n)), s = (o + .5) * (o + .5), c = (t, n) => !Ze(e, t, n) || e.opaque[n * e.w + t] === 1, l = (t, n, u, d, f, p, m) => {
		if (n < u) return;
		let h = 0;
		for (let g = t; g <= o; g++) {
			let t = !1;
			for (let _ = -g, v = -g; _ <= 0; _++) {
				let y = (_ - .5) / (v + .5), b = (_ + .5) / (v - .5);
				if (n < b) continue;
				if (u > y) break;
				let x = i + _ * d + v * f, S = a + _ * p + v * m;
				_ * _ + v * v <= s && Ze(e, x, S) && (r[S * e.w + x] = 1), t ? c(x, S) ? h = b : (t = !1, n = h) : c(x, S) && g < o && (t = !0, l(g + 1, n, y, d, f, p, m), h = b);
			}
			if (t) break;
		}
	};
	for (let [e, t, n, r] of $t) l(1, 1, 0, e, t, n, r);
	return r;
}
// src/shared/algo/path.ts
var tn = 65536, nn = new bt(1024), rn = /* @__PURE__ */ new Float64Array(), an = /* @__PURE__ */ new Int32Array(), on = /* @__PURE__ */ new Uint32Array(), sn = /* @__PURE__ */ new Uint32Array(), cn = 0;
function ln(e) {
	rn.length < e && (rn = new Float64Array(e), an = new Int32Array(e), on = new Uint32Array(e), sn = new Uint32Array(e), cn = 0), cn = cn + 1 >>> 0, cn === 0 && (on.fill(0), sn.fill(0), cn = 1);
}
function un(e, t, n, r = tn) {
	let { w: i, h: a, diag: o, cut: s } = e, c = i * a, l = {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	};
	if (!t.length || !n.length) return l;
	ln(c);
	let u = rn, d = an, f = on, p = sn, m = cn, h = n.map((e) => e % i), g = n.map((e) => (e - e % i) / i), _ = new Set(n), v = e.minCost > 0 ? e.minCost : 1, y = (e) => {
		let t = e % i, n = (e - t) / i, r = Infinity;
		for (let e = 0; e < h.length; e++) {
			let i = Math.abs(t - h[e]), a = Math.abs(n - g[e]), s = o ? i + a + (Math.SQRT2 - 2) * Math.min(i, a) : i + a;
			s < r && (r = s);
		}
		return r * v;
	};
	nn.clear();
	for (let e of t) e < 0 || e >= c || (u[e] = 0, d[e] = -1, f[e] = m, nn.push(e, y(e)));
	let b = 0, x = -1;
	for (; nn.size && b < r;) {
		let t = nn.pop();
		if (p[t] === m) continue;
		if (p[t] = m, b++, _.has(t)) {
			x = t;
			break;
		}
		let n = t % i, r = (t - n) / i, c = u[t], l = o ? 8 : 4;
		for (let o = 0; o < l; o++) {
			let l = n + dn[o], h = r + fn[o];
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
			(f[g] !== m || v < u[g]) && (f[g] = m, u[g] = v, d[g] = t, nn.push(g, v + y(g) * 1.0000001));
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
var dn = [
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
function pn(e) {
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
function mn(e, t) {
	return Ze(e, t[0], t[1]) ? t[1] * e.w + t[0] : -1;
}
function hn(e, t, n, r = tn) {
	let i = mn(e, t), a = n.map((t) => mn(e, t)).filter((t) => t >= 0 && e.cost[t] !== Infinity);
	return i < 0 ? {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	} : un(pn(e), [i], a, r);
}
function gn(e, t) {
	if (t.length < 3) return t.slice();
	let n = [t[0]], r = t[0];
	for (let i = 2; i < t.length; i++) Qt(e, M(e, r), M(e, t[i]), "walk") || (r = t[i - 1], n.push(r));
	return n.push(t[t.length - 1]), n;
}
function _n(e, t, n = Infinity) {
	let r = e.w * e.h, i = new Float64Array(r).fill(Infinity), a = new bt(256);
	for (let n of t) {
		let t = mn(e, n);
		t < 0 || e.cost[t] === Infinity || (i[t] = 0, a.push(t, 0));
	}
	for (; a.size;) {
		let t = a.peekPriority(), r = a.pop();
		t > i[r] || nt(e, r, (e, r) => {
			let o = t + r;
			o <= n && o < i[e] && (i[e] = o, a.push(e, o));
		});
	}
	return i;
}
var vn = /* @__PURE__ */ new Map(), yn = 8;
function bn(e, t) {
	let n = `${e.key}|${t.map((e) => e.join(",")).join(";")}`, r = vn.get(n);
	return r ? (vn.delete(n), vn.set(n, r), r) : (r = _n(e, t), vn.set(n, r), vn.size > yn && vn.delete(vn.keys().next().value), r);
}
function xn(e, t, n, r = !1) {
	let i = mn(e, n);
	if (i < 0 || !Number.isFinite(t[i]) || !r && t[i] === 0) return n;
	let a = i, o = r ? -t[i] : t[i], s = Infinity;
	return nt(e, i, (e, n) => {
		let c = t[e];
		if (!Number.isFinite(c)) return;
		let l = r ? -c : c;
		(l < o - 1e-9 || a !== i && Math.abs(l - o) <= 1e-9 && n < s) && (a = e, o = l, s = n);
	}), M(e, a);
}
function Sn(e, t, n) {
	let r = _n(e, [t], n), i = [];
	for (let t = 0; t < r.length; t++) if (r[t] !== Infinity) {
		let [n, a] = M(e, t);
		i.push([
			n,
			a,
			Math.round(r[t] * 1e3) / 1e3
		]);
	}
	return i;
}
// src/shared/algo/rng.ts
var N = class {
	constructor(e) {
		this.seed = Cn(e);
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
function Cn(e) {
	if (typeof e == "string") {
		let t = 2166136261;
		for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
		return t >>> 0;
	}
	let t = Number(e);
	return Number.isFinite(t) ? t >>> 0 : 0;
}
// src/shared/algo/board.ts
var wn = [
	[1, 0],
	[0, 1],
	[1, 1],
	[1, -1]
];
function Tn(e, t, n, r = {}) {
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
	for (let e = 0; e < a; e++) for (let t = 0; t < o; t++) for (let [n, r] of wn) {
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
function En(e, t = e.cells) {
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
function Dn(e, t, n) {
	let r = t[n], i = n % e.w, a = (n - i) / e.w;
	for (let [n, o] of wn) {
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
function On(e, t = e.cells) {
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
function kn(e, t, n) {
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
var An = 1e9;
function jn(e, t = 12, n = 40) {
	let r = e.cells.slice(), i = performance.now(), a = 0, o = !1, s = /* @__PURE__ */ new Map(), c = (t, l, u, d, f) => {
		if (!(++a & 63) && performance.now() - i > n && (o = !0), o) return 0;
		let p = On(e, r);
		if (!p.length) return 0;
		if (l === 0) return kn(e, r, t);
		let m = l > 2 ? r.join("") + t : "";
		if (m) {
			let e = s.get(m);
			if (e && e.d >= l) return e.v;
		}
		let h = -Infinity;
		for (let n of p) {
			r[n] = t;
			let i = Dn(e, r, n) ? An - f : -c(3 - t, l - 1, -d, -u, f + 1);
			if (r[n] = 0, o) return 0;
			if (i > h && (h = i), i > u && (u = i), u >= d) break;
		}
		return m && s.size < 2e5 && s.set(m, {
			d: l,
			v: h
		}), h;
	}, l = On(e, r);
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
		let n = Dn(e, r, t);
		if (r[t] = 0, n) return {
			move: t,
			score: An,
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
function Mn(e, t, n = 3e3, r = 40) {
	let i = On(e), a = (t, n, r, i, a) => ({
		move: t,
		parent: n,
		kids: [],
		untried: a ? [] : On(e, i),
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
			n = i, l[n.move] = n.who, Dn(e, l, n.move) && (r = n.who);
		}
		if (!r && n.untried.length) {
			let i = t.int(n.untried.length), o = n.untried[i];
			n.untried[i] = n.untried[n.untried.length - 1], n.untried.pop();
			let s = 3 - n.who;
			l[o] = s;
			let c = Dn(e, l, o), u = a(o, n, s, l, c);
			n.kids.push(u), n = u, c && (r = s);
		}
		let i = 3 - n.who;
		if (!r) {
			if (e.gravity) for (; !r;) {
				let n = On(e, l);
				if (!n.length) break;
				let a = n[t.int(n.length)];
				l[a] = i, Dn(e, l, a) && (r = i), i = 3 - i;
			}
			else {
				let n = 0;
				for (let e = 0; e < l.length; e++) l[e] || (u[n++] = e);
				for (; !r && n;) {
					let a = t.int(n), o = u[a];
					u[a] = u[--n], l[o] = i, Dn(e, l, o) && (r = i), i = 3 - i;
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
function Nn(e, t, n, r, i = 0, a = "euclid") {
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
function Pn(e) {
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
function Fn(e) {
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
function In(e, t) {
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
var Ln = [
	1,
	0,
	-1,
	0
], Rn = [
	0,
	1,
	0,
	-1
];
function zn(e, t, n, r, i = {}) {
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
			let c = t + Ln[r], u = e + Rn[r];
			i.wrapSample && (c = (c + o) % o, u = (u + a) % a), u < 0 || u >= a || c < 0 || c >= s[u].length || (f[r][n] |= 1 << l.get(s[u][c]));
		}
	}
	let p = d === 32 ? 4294967295 : (1 << d) - 1, m = u.map((e) => Math.log(e)), h = t * n, g = Math.max(1, Math.min(20, i.tries ?? 8)), _ = (e) => (e -= e >>> 1 & 1431655765, e = (e & 858993459) + (e >>> 2 & 858993459), (e + (e >>> 4) & 252645135) * 16843009 >>> 24);
	for (let e = 0; e < g; e++) {
		let e = new Uint32Array(h).fill(p >>> 0), a = 0, o = 0;
		for (let e = 0; e < d; e++) a += u[e], o += u[e] * m[e];
		let s = new Float64Array(h).fill(a), g = new Float64Array(h).fill(o), v = new Uint8Array(h).fill(d), y = new Float64Array(h);
		for (let e = 0; e < h; e++) y[e] = r.next() * 1e-6;
		let b = [], x = (e) => Math.log(s[e]) - g[e] / s[e] + y[e], S = new bt(h * 2), C = !0, w = (t, n) => {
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
					let c = a + Ln[s], l = o + Rn[s];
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
var Bn = (e) => Math.round(e * 100) / 100 + 0;
function Vn(e, t, n = {}) {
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
		let t = Hn(e.map((t, n) => {
			let r = e[(n + 1) % e.length];
			return [(t[0] + r[0]) / 2, (t[1] + r[1]) / 2];
		}));
		if (t.length < 3) continue;
		let n = Wn(t);
		if (Math.abs(n) < S) continue;
		let r = t;
		for (let e = 0; e < C; e++) r = Un(r);
		w.push({
			points: r.map(([e, t]) => [Bn(e * y + b), Bn(t * y + x)]),
			hole: n < 0,
			depth: 0,
			area: Bn(Math.abs(n) * y * y)
		});
	}
	for (let e of w) {
		let t = e.points[0], n = 0;
		for (let r of w) r !== e && r.area > e.area && Gn(t, r.points) && n++;
		e.depth = n;
	}
	return w.sort((e, t) => e.depth - t.depth || t.area - e.area);
}
function Hn(e) {
	let t = e.length, n = [];
	for (let r = 0; r < t; r++) {
		let i = e[(r - 1 + t) % t], a = e[r], o = e[(r + 1) % t];
		(a[0] - i[0]) * (o[1] - a[1]) - (a[1] - i[1]) * (o[0] - a[0]) !== 0 && n.push(a);
	}
	return n;
}
function Un(e) {
	let t = [], n = e.length;
	for (let r = 0; r < n; r++) {
		let i = e[r], a = e[(r + 1) % n];
		t.push([i[0] * .75 + a[0] * .25, i[1] * .75 + a[1] * .25], [i[0] * .25 + a[0] * .75, i[1] * .25 + a[1] * .75]);
	}
	return t;
}
function Wn(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r[0] * i[1] - i[0] * r[1];
	}
	return -t / 2;
}
function Gn(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
// src/shared/algo/jsonata.ts
var P = (e) => Je(e), F = (e, t) => Number.isFinite(Number(e)) && e !== null && e !== "" ? Number(e) : t, Kn = (e, t) => t.map((t) => M(e, t)), I = (e, t) => {
	let n = Ye(e);
	if (!n) throw Error(`${t} : case [x, y] attendue`);
	return n;
}, qn = (e) => Math.round(e * 1e3) / 1e3, L = (e, t) => e.kind === "rows" ? String(t ?? "").slice(0, 1) || " " : typeof t == "number" ? t : String(t);
function Jn(e, t, n, r, i) {
	let a = [];
	for (let o = 0; o < n; o++) {
		let n = "";
		for (let a = 0; a < t; a++) n += e[o * t + a] ? r : i;
		a.push(n);
	}
	return a;
}
function Yn(e, t, n) {
	let r = j(e, n), i = Ye(t);
	if (!(!i || i[0] < 0 || i[1] < 0 || i[0] >= r.w || i[1] >= r.h)) return r.values[r.code[i[1] * r.w + i[0]]];
}
function Xn(e, t, n) {
	let r = j(e), i = /* @__PURE__ */ new Map();
	for (let e of Xe(t)) e[0] >= 0 && e[1] >= 0 && e[0] < r.w && e[1] < r.h && i.set(e[1] * r.w + e[0], L(r, n));
	return rt(e, r, i);
}
function Zn(e, t) {
	let n = j(e);
	return st(n, L(n, t));
}
function Qn(e, t, n) {
	let r = j(e, n), i = P(n);
	return Kn(r, at(r, I(t, "$gridFlood"), {
		diag: !!i.diag,
		match: i.match === "walkable" ? "walkable" : "same",
		max: F(i.max, Infinity)
	}));
}
function $n(e, t, n, r) {
	let i = j(e, r), a = P(r), o = L(i, n), s = at(i, I(t, "$gridFill"), {
		diag: !!a.diag,
		match: a.match === "walkable" ? "walkable" : "same",
		max: F(a.max, Infinity)
	});
	return rt(e, i, new Map(s.map((e) => [e, o])));
}
function er(e, t) {
	let n = j(e, t), r = P(t), i = r.values == null ? null : (Array.isArray(r.values) ? r.values : n.kind === "rows" ? [...String(r.values)] : [r.values]).map((e) => L(n, e)), { labels: a, list: o } = ot(n, {
		diag: !!r.diag,
		values: i
	}), s = o.map((e) => ({ ...e }));
	if (r.cells) {
		let e = s.map(() => []);
		for (let t = 0; t < a.length; t++) a[t] >= 0 && e[a[t]].length < 4096 && e[a[t]].push(M(n, t));
		s.forEach((t, n) => t.cells = e[n]);
	}
	return s;
}
function tr(e, t, n, r) {
	let i = j(e, r), a = P(r), o = hn(i, I(t, "$gridPath"), Xe(n), Math.min(tn, F(a.maxVisits, tn))), s = o.found && a.smooth ? gn(i, o.cells) : o.cells;
	return {
		found: o.found,
		path: Kn(i, s),
		cost: o.found ? qn(o.cost) : null,
		visited: o.visited
	};
}
function nr(e, t, n) {
	let r = j(e, n), i = _n(r, Xe(t), F(P(n).max, Infinity)), a = [];
	for (let e = 0; e < r.h; e++) {
		let t = [];
		for (let n = 0; n < r.w; n++) {
			let a = i[e * r.w + n];
			t.push(a === Infinity ? -1 : qn(a));
		}
		a.push(t);
	}
	return a;
}
function rr(e, t, n, r) {
	let i = j(e, r);
	return xn(i, bn(i, Xe(n)), I(t, "$gridNext"), !!P(r).flee);
}
function ir(e, t, n, r) {
	return Sn(j(e, r), I(t, "$gridReach"), F(n, 0));
}
function ar(e, t) {
	return Zt(I(e, "$gridLine"), I(t, "$gridLine"));
}
function or(e, t, n, r) {
	return Qt(j(e, r), I(t, "$gridSight"), I(n, "$gridSight"), P(r).walk ? "walk" : "see");
}
function sr(e, t, n, r) {
	let i = j(e, r), a = P(r), o = en(i, I(t, "$gridFov"), F(n, 8));
	if (a.as === "mask") {
		let e = String(a.on ?? "1").slice(0, 1) || "1", t = String(a.off ?? "0").slice(0, 1) || "0";
		return Array.isArray(a.into) && a.into.forEach((t, n) => {
			let r = String(t);
			for (let t = 0; t < Math.min(r.length, i.w) && n < i.h; t++) r[t] === e && (o[n * i.w + t] = 1);
		}), Jn(o, i.w, i.h, e, t);
	}
	let s = [];
	for (let e = 0; e < o.length; e++) o[e] && s.push(M(i, e));
	return s;
}
function cr(e, t, n) {
	let r = j(e), i = P(n), a = i.ignore == null ? [] : (Array.isArray(i.ignore) ? i.ignore : r.kind === "rows" ? [...String(i.ignore)] : [i.ignore]).map((e) => L(r, e));
	return ct(r, F(t, 3), {
		diag: !!i.diag,
		ignore: a
	});
}
function lr(e, t, n, r) {
	let i = j(e, r), a = n === "up" || n === "left" || n === "right" ? n : "down", o = lt(i, L(i, t), a);
	return o ? it(i, o) : e;
}
function ur(e, t, n) {
	let r = j(e), i = P(n), a = L(r, i.alive ?? (r.kind === "rows" ? "#" : 1)), o = L(r, i.dead ?? (r.kind === "rows" ? "." : 0)), s = r.values.indexOf(a), c = new Uint8Array(r.w * r.h);
	for (let e = 0; e < c.length; e++) c[e] = +(r.code[e] === s);
	let l = ut(typeof t == "string" && t ? t : "B3/S23"), u = Math.max(1, Math.min(64, Math.floor(F(i.steps, 1))));
	for (let e = 0; e < u; e++) c = dt(c, r.w, r.h, l, !!i.wrap, i.edge === "alive");
	return it(r, c, [o, a]);
}
function dr(e, t) {
	let n = P(t), r = j(e, t), i;
	if (n.values == null) i = (e) => r.cost[e] === Infinity;
	else {
		let e = (Array.isArray(n.values) ? n.values : r.kind === "rows" ? [...String(n.values)] : [n.values]).map((e) => L(r, e)), t = new Set(e.map((e) => r.values.indexOf(e)).filter((e) => e >= 0));
		i = (e) => t.has(r.code[e]);
	}
	let a = Array.isArray(n.offset) ? [F(n.offset[0], 0), F(n.offset[1], 0)] : void 0, o = Vn(r, i, {
		border: n.border === "fill" ? "fill" : "empty",
		smooth: F(n.smooth, 2),
		scale: F(n.scale, 1),
		offset: a,
		minArea: F(n.minArea, 0)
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
			z: F(s.z, 0) + e.depth
		};
		return s.stroke && (n.stroke = s.stroke), s.line != null && (n.line = s.line), s.layer && (n.layer = s.layer), n;
	});
}
function fr(e, t, n, r) {
	return Jn(e, t, n, String(r.floor ?? ".").slice(0, 1) || ".", String(r.wall ?? "#").slice(0, 1) || "#");
}
function pr(e, t, n, r) {
	let i = P(r), a = [
		"backtracker",
		"prim",
		"kruskal",
		"wilson"
	].includes(String(i.algo)) ? i.algo : "backtracker", o = pt(e, t, new N(n), a);
	return fr(o.open, o.w, o.h, i);
}
function mr(e, t, n, r) {
	let i = P(r), a = Math.max(1, Math.min(256, Math.floor(F(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(F(t, 1))));
	return fr(mt(a, o, new N(n), F(i.fill, .45), F(i.steps, 4), typeof i.rule == "string" ? i.rule : void 0, i.keep !== "all"), a, o, i);
}
function hr(e, t, n, r) {
	let i = P(r), a = ht(e, t, new N(n), {
		min: F(i.min, 4),
		max: F(i.max, 10),
		depth: F(i.depth, 4)
	});
	return {
		rows: fr(a.floor, a.w, a.h, i),
		rooms: a.rooms
	};
}
function gr(e, t, n, r, i) {
	return gt(e, t, n, new N(r), F(P(i).max, 2e3));
}
function _r(e, n, i) {
	let o = P(i), s = new N(o.seed ?? 0).next() * 1e3, c = F(o.scale, 1), l = Math.max(1, Math.min(8, Math.floor(F(o.octaves, 4)))), u = F(e, 0) * c + s, d = F(n, 0) * c - s * .7;
	return qn(o.kind === "ridge" ? r(u, d, l) : o.kind === "warp" ? t(u, d, F(o.warp, .8), l) : a(u, d, s * .37, l));
}
function vr(e, t, n) {
	let r = P(n), i = Math.max(1, Math.min(256, Math.floor(F(e, 1)))), a = Math.max(1, Math.min(256, Math.floor(F(t, 1)))), o = F(r.scale, .1), s = Array.isArray(r.levels) ? r.levels.filter(Array.isArray).map((e) => [F(e[0], Infinity), String(e[1] ?? "?").slice(0, 1)]) : null, c = {
		...r,
		scale: o
	}, l = [];
	for (let e = 0; e < a; e++) if (s) {
		let t = "";
		for (let n = 0; n < i; n++) {
			let r = _r(n, e, c), i = s.find(([e]) => r < e) ?? s[s.length - 1];
			t += i ? i[1] : "?";
		}
		l.push(t);
	} else {
		let t = [];
		for (let n = 0; n < i; n++) t.push(_r(n, e, c));
		l.push(t);
	}
	return l;
}
function yr(e, t, n, r, i) {
	if (!Array.isArray(e) || !e.length) throw Error("$genWfc : exemple attendu (lignes de texte)");
	let a = P(i), o = Math.max(1, Math.min(128, Math.floor(F(t, 1)))), s = Math.max(1, Math.min(128, Math.floor(F(n, 1)))), c = Array.isArray(a.fixed) ? a.fixed.map(String) : void 0, l = zn(e.map(String), o, s, new N(r), {
		periodic: !!a.periodic,
		wrapSample: !!a.wrapSample,
		fixed: c,
		tries: F(a.tries, 8)
	});
	if (!l) throw Error(c ? "$genWfc : cases imposées incompatibles avec l'exemple" : "$genWfc : pas de solution trouvée (autre graine, exemple plus riche)");
	return l;
}
function br(e, t, n, r) {
	let i = P(r), a = Math.max(1, Math.min(256, Math.floor(F(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(F(t, 1)))), s = Nn(a, o, new N(n), F(i.count, 8), F(i.relax, 0), i.metric === "manhattan" ? "manhattan" : "euclid"), c = [...String(i.values ?? "abcdefghijklmnopqrstuvwxyz")], l = [];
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
function xr(e, t) {
	if (!Array.isArray(e)) throw Error(`${t} : liste de points [x, y] attendue`);
	return e.map((e) => {
		let t = Array.isArray(e) ? e : [e?.x, e?.y];
		return [F(t[0], 0), F(t[1], 0)];
	});
}
function Sr(e) {
	let t = Pn(xr(e, "$delaunay"));
	return {
		triangles: t,
		edges: Fn(t)
	};
}
function Cr(e) {
	let t = xr(e, "$mst");
	if (t.length < 2) return [];
	let n = t.length === 2 ? [[0, 1]] : Fn(Pn(t));
	if (!n.length) {
		let e = t.map((e, t) => t).sort((e, n) => t[e][0] - t[n][0] || t[e][1] - t[n][1]);
		n = e.slice(1).map((t, n) => [e[n], t]);
	}
	let r = n.map(([e, n]) => [
		e,
		n,
		Math.hypot(t[e][0] - t[n][0], t[e][1] - t[n][1])
	]);
	return In(t.length, r).map(([e, t, n]) => [
		e,
		t,
		qn(n)
	]);
}
function wr(e) {
	return {
		n: e.n == null ? void 0 : F(e.n, 3),
		gravity: !!e.gravity,
		empty: typeof e.empty == "string" ? e.empty : void 0
	};
}
var Tr = (e, t) => [t % e.w, Math.floor(t / e.w)];
function Er(e, t) {
	let n = typeof t.empty == "string" ? t.empty.slice(0, 1) : ".";
	for (let t of Array.isArray(e) ? e : []) for (let e of String(t)) if (e !== n) return e;
	return "x";
}
function Dr(e, t) {
	let n = P(t), r = Tn(e, Er(e, n), void 0, wr(n)), i = En(r);
	return {
		winner: i.who ? r.chars[i.who] : null,
		line: i.line.map((e) => Tr(r, e)),
		draw: !i.who && !On(r).length
	};
}
function Or(e, t) {
	let n = P(t), r = Tn(e, Er(e, n), void 0, wr(n));
	return En(r).who ? [] : On(r).map((e) => Tr(r, e));
}
function kr(e, t, n, r) {
	let i = P(r), a = String(n ?? "x").slice(0, 1), o = Tn(e, a, void 0, wr(i)), s = F(Array.isArray(t) ? t[0] : t, -1), c = -1;
	if (o.gravity) {
		for (let e = o.h - 1; e >= 0; e--) if (s >= 0 && s < o.w && !o.cells[e * o.w + s]) {
			c = e * o.w + s;
			break;
		}
	} else {
		let e = Ye(t);
		e && e[0] >= 0 && e[1] >= 0 && e[0] < o.w && e[1] < o.h && !o.cells[e[1] * o.w + e[0]] && (c = e[1] * o.w + e[0]);
	}
	return c < 0 ? e : rt(e, j(e), /* @__PURE__ */ new Map([[c, a]]));
}
function Ar(e, t, n) {
	let r = P(n), i = Tn(e, String(t ?? "x").slice(0, 1), typeof r.opponent == "string" ? r.opponent : void 0, wr(r));
	if (En(i).who) return null;
	let a = On(i);
	if (!a.length) return null;
	let o = Math.max(1, Math.min(200, F(r.ms, 40))), s;
	if (r.algo === "mcts") {
		let e = i.cells, t = -1;
		for (let n of [1, 2]) {
			for (let r of a) {
				e[r] = n;
				let a = En(i, e).who === n;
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
		} : Mn(i, new N(r.seed ?? 1), Math.max(1, Math.min(1e5, F(r.iterations, 3e3))), o);
	} else s = jn(i, Math.max(1, Math.min(20, F(r.depth, 12))), o);
	if (s.move < 0) return null;
	let c = Math.abs(s.score) >= 1e8 ? s.score > 0 ? "win" : "loss" : qn(s.score);
	return {
		move: Tr(i, s.move),
		column: s.move % i.w,
		score: c,
		depth: s.depth,
		nodes: s.nodes
	};
}
function jr(e, t) {
	let n = new N(t), r = Array.isArray(e) ? e.slice() : [];
	return _t(r, n), {
		value: r,
		seed: n.seed
	};
}
function Mr(e, t, n) {
	let r = new N(t), i = Array.isArray(e) ? e : [];
	if (!i.length) return {
		value: null,
		index: -1,
		seed: r.seed
	};
	let a;
	return a = Array.isArray(n) ? vt(i.map((e, t) => F(n[t], 0)), r) : typeof n == "string" ? vt(i.map((e) => F(e?.[n], 0)), r) : r.int(i.length), {
		value: a >= 0 ? i[a] : null,
		index: a,
		seed: r.seed
	};
}
function Nr(e, t, n) {
	let r = new N(n), i = Array.isArray(e) ? e.slice() : [];
	return i.length || (i = _t(Array.isArray(t) ? t.slice() : [], r)), {
		value: i.length ? i.shift() : null,
		bag: i,
		seed: r.seed
	};
}
function Pr(e, t) {
	let n = new N(t);
	return {
		...yt(String(e ?? ""), n),
		seed: n.seed
	};
}
var Fr = (e, t) => I(e, t);
function Ir(e, t) {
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
function Lr(e) {
	let t = (t, n) => e.registerFunction(t, n);
	t("gridGet", Yn), t("gridSet", Xn), t("gridFind", Zn), t("gridFlood", Qn), t("gridFill", $n), t("gridRegions", er), t("gridPath", tr), t("gridDistance", nr), t("gridNext", rr), t("gridReach", ir), t("gridLine", ar), t("gridSight", or), t("gridFov", sr), t("gridMatches", cr), t("gridFall", lr), t("gridLife", ur), t("gridContours", dr), t("overwrite", Ir), t("genMaze", pr), t("genCave", mr), t("genDungeon", hr), t("genPoisson", gr), t("genNoise", vr), t("noise", _r), t("genWfc", yr), t("genVoronoi", br), t("delaunay", Sr), t("mst", Cr), t("boardWinner", Dr), t("boardMoves", Or), t("boardPlay", kr), t("boardBest", Ar), t("shuffled", jr), t("pick", Mr), t("bag", Nr), t("roll", Pr), t("lerp", (e, t, n) => Gt(F(e, 0), F(t, 0), F(n, 0))), t("remap", (e, t, n, r, i, a) => Kt(F(e, 0), F(t, 0), F(n, 1), F(r, 0), F(i, 1), !!a)), t("ease", (e, t) => Wt(String(e ?? "linear"), F(t, 0))), t("approach", (e, t, n) => qt(F(e, 0), F(t, 0), F(n, 0))), t("angleDelta", (e, t) => Jt(F(e, 0), F(t, 0))), t("angleLerp", (e, t, n) => Yt(F(e, 0), F(t, 0), F(n, 0))), t("damp", (e, t, n, r, i, a) => Xt(F(e, 0), F(t, 0), F(n, 0), F(r, .2), F(i, 1 / 60), F(a, Infinity)));
	let n = Math.PI / 180, r = (e) => Number.isFinite(e) ? Math.round(e * 1e6) / 1e6 + 0 : e;
	t("sin", (e) => r(Math.sin(F(e, 0) * n))), t("cos", (e) => r(Math.cos(F(e, 0) * n))), t("tan", (e) => r(Math.tan(F(e, 0) * n))), t("asin", (e) => r(Math.asin(Math.max(-1, Math.min(1, F(e, 0)))) / n)), t("acos", (e) => r(Math.acos(Math.max(-1, Math.min(1, F(e, 0)))) / n)), t("atan2", (e, t) => r(Math.atan2(F(e, 0), F(t, 0)) / n)), t("polar", (e, t, i, a) => {
		let o = F(e, 0), s = F(t, 0) * n;
		return [r(F(i, 0) + o * Math.cos(s)), r(F(a, 0) + o * Math.sin(s))];
	}), t("fsm", He), t("hexDistance", (e, t) => kt(Fr(e, "$hexDistance"), Fr(t, "$hexDistance"))), t("hexNeighbors", (e) => At(Fr(e, "$hexNeighbors"))), t("hexRing", (e, t) => Mt(Fr(e, "$hexRing"), F(t, 1))), t("hexRange", (e, t) => Nt(Fr(e, "$hexRange"), F(t, 1))), t("hexLine", (e, t) => Pt(Fr(e, "$hexLine"), Fr(t, "$hexLine"))), t("hexToPixel", (e, t, n) => Ft(Fr(e, "$hexToPixel"), F(t, 1), n === "flat" ? "flat" : "pointy").map(qn)), t("hexFromPixel", (e, t, n) => {
		let r = Array.isArray(e) ? e : [0, 0];
		return It([F(r[0], 0), F(r[1], 0)], F(t, 1), n === "flat" ? "flat" : "pointy");
	}), t("graphPath", Tt), t("graphReach", (e, t, n) => Et(e, t, F(n, Infinity))), t("topoSort", Dt);
}
// src/addons/interactive/helpers.ts
function Rr(e) {
	let t = ((Number(e) || 0) >>> 0) + 1831565813 >>> 0, n = t;
	return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), {
		value: ((n ^ n >>> 14) >>> 0) / 4294967296,
		seed: t
	};
}
function zr(e, t) {
	let n = Rr(e), r = Math.max(1, Math.floor(Number(t) || 1));
	return {
		value: Math.floor(n.value * r),
		seed: n.seed
	};
}
function Br(e, t, n) {
	let r = Number(e), i = Number(t), a = Number(n);
	return Math.min(a, Math.max(i, r));
}
function Vr(e) {
	let t = Math.max(0, Math.min(1e4, Math.floor(Number(e) || 0)));
	return Array.from({ length: t }, (e, t) => t);
}
function Hr(e, t, n) {
	let r = String(t ?? "").split(".").filter(Boolean);
	if (!r.length) return n;
	let i = (e) => Array.isArray(e) ? e.slice() : e && typeof e == "object" ? { ...e } : e, a = i(e ?? {}), o = a;
	for (let e = 0; e < r.length - 1; e++) {
		let t = r[e], n = o[t];
		o[t] = i(n ?? (/^\d+$/.test(r[e + 1]) ? [] : {})), o = o[t];
	}
	return o[r[r.length - 1]] = n, a;
}
function Ur(e, t, n = 0) {
	let r = Math.max(0, Math.min(256, Math.floor(Number(e) || 0))), i = Math.max(0, Math.min(256, Math.floor(Number(t) || 0))), a = Number(n) || 0;
	return Array.from({ length: i }, () => Array.from({ length: r }, () => a));
}
function Wr(e) {
	if (!Array.isArray(e) || !e.length) return [];
	let t = e, n = t.length, r = Array.isArray(t[0]) ? t[0].length : 0, i = Array.from({ length: r }, () => Array.from({ length: n }, () => 0));
	for (let e = 0; e < n; e++) {
		let a = t[e];
		if (Array.isArray(a)) for (let t = 0; t < r; t++) i[t][n - 1 - e] = Number(a[t]) || 0;
	}
	return i;
}
function Gr(t) {
	t.registerFunction("rand", Rr), t.registerFunction("randInt", zr), t.registerFunction("clamp", Br), t.registerFunction("range", Vr), t.registerFunction("set", Hr), t.registerFunction("matrix", Ur), t.registerFunction("rotate", Wr), Lr(t), t.registerFunction("mondePlace", i), t.registerFunction("mondeRemove", e), t.registerFunction("mondeParams", n), t.registerFunction("mondeAdd", async (e, t, n) => (await import("./edit-add-C4zb_h2J.js")).mondeAdd(e, t, n)), t.registerFunction("mondeTurn", async (e, t, n, r) => (await import("./edit-add-C4zb_h2J.js")).mondeTurn(e, t, n, r));
}
// src/shared/perf.ts
var Kr = /* @__PURE__ */ new Map(), qr = 0;
function Jr(e, t) {
	if (qr === 0 || !Number.isFinite(t) || t < 0) return;
	let n = Kr.get(e);
	n ? (n.n++, n.sum += t, t > n.max && (n.max = t)) : Kr.set(e, {
		n: 1,
		sum: t,
		max: t
	});
}
function Yr() {
	qr++;
	let e = !1;
	return () => {
		e || (e = !0, qr = Math.max(0, qr - 1), qr === 0 && Kr.clear());
	};
}
function Xr() {
	let e = new Map(Kr);
	return Kr.clear(), e;
}
// src/addons/interactive/store.ts
var Zr = "sonic-store", Qr = 262144, $r = 8, ei = 5, ti = 60, ni = () => new Promise((e) => {
	if (typeof document > "u" || document.hidden) return e();
	let t = setTimeout(e, 60);
	requestAnimationFrame(() => setTimeout(() => (clearTimeout(t), e())));
}), R = class extends o {
	constructor(...e) {
		super(...e), this.id = "", this.dataProvider = "", this.initial = null, this.reducer = "", this.maxStateBytes = Qr, this.budgetMs = $r, this.history = 0, this.persist = "", this.historySkip = "", this.latest = "", this.pending = "", this.saveTimer = null, this.unwatchWrites = null, this.state = null, this.queue = [], this.evals = 0, this.draining = !1, this.compiled = null, this.historyStack = [], this.lastError = null, this.bootAction = "";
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
		this.unwatchWrites?.(), this.unwatchWrites = null, this.saveTimer && (clearTimeout(this.saveTimer), this.saveTimer = null, this.save()), this.id && Re(this.id), super.disconnectedCallback();
	}
	updated(e) {
		if (e.has("id") || e.has("reducer") || e.has("initial") || e.has("dataProvider")) {
			let t = e.get("id");
			typeof t == "string" && t && t !== this.id && Re(t), this.bootstrap();
		}
	}
	dpId() {
		return (this.dataProvider || this.id || "").trim();
	}
	bootstrap() {
		if (!this.id) return;
		this.compileReducer(), this.state = oi(this.restore() ?? this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish(), this.watchExternalWrites(), Le({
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
				Gr(t), t.assign("random", () => {
					throw Error("$random interdit dans un reducer (utiliser $rand)");
				}), t.assign("now", () => {
					throw Error("$now interdit dans un reducer (utiliser $action.t)");
				}), t.assign("shuffle", () => {
					throw Error("$shuffle interdit dans un reducer (utiliser $shuffled(liste, graine))");
				}), this.compiled = t;
			} catch (e) {
				this.fail(ri(e));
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
					e && (y(e, { on: !0 }), await ni());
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
			this.state = ii(this.state, v(e));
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
			Jr(`store:${this.id || "?"}`, a);
			let o = this.evals++ < ei ? Math.max(this.budgetMs, ti) : this.budgetMs;
			if (a > o) {
				this.fail(`budget ${o}ms dépassé (${a.toFixed(1)}ms) : action « ${e.type} » ignorée, augmenter budget-ms`);
				return;
			}
			if (i === void 0) return;
			let s = oi(i);
			if (ci(s) > this.maxStateBytes) {
				this.fail(`état trop gros (max ${this.maxStateBytes} octets)`);
				return;
			}
			this.history > 0 && !this.skipsHistory(e.type) && (this.historyStack.push(this.state), this.historyStack.length > this.history && this.historyStack.shift()), this.state = s, this.lastError = null, this.publish();
		} catch (e) {
			this.fail(ri(e));
		}
	}
	reset() {
		this.state = oi(this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish();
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
E([f({ type: String })], R.prototype, "id", void 0), E([f({ type: String })], R.prototype, "dataProvider", void 0), E([f({ type: Object })], R.prototype, "initial", void 0), E([f({ type: String })], R.prototype, "reducer", void 0), E([f({
	type: Number,
	attribute: "max-state-bytes"
})], R.prototype, "maxStateBytes", void 0), E([f({
	type: Number,
	attribute: "budget-ms"
})], R.prototype, "budgetMs", void 0), E([f({ type: Number })], R.prototype, "history", void 0), E([f({ type: String })], R.prototype, "persist", void 0), E([f({
	type: String,
	attribute: "history-skip"
})], R.prototype, "historySkip", void 0), E([f({ type: String })], R.prototype, "latest", void 0), E([f({ type: String })], R.prototype, "pending", void 0), E([f({
	type: String,
	attribute: "boot-action"
})], R.prototype, "bootAction", void 0), R = E([d(Zr)], R);
function ri(e) {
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
function ii(e, t) {
	if (!e || typeof e != "object" || Array.isArray(e) || !t || typeof t != "object" || Array.isArray(t)) return e;
	let n = { ...t };
	return delete n.lastError, S() === x.Off ? oi(n) : JSON.parse(JSON.stringify(n));
}
function ai(e) {
	if (Array.isArray(e)) return !0;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function oi(e) {
	if (typeof e != "object" || !e) return typeof e == "number" ? Number.isFinite(e) ? e === 0 ? 0 : e : null : e;
	if (Object.isFrozen(e)) return e;
	if (!ai(e)) return oi(JSON.parse(JSON.stringify(e)));
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) {
		let n = e[t];
		e[t] = n === void 0 || typeof n == "function" || typeof n == "symbol" ? null : oi(n);
	}
	else {
		let t = e;
		for (let e of Object.keys(t)) {
			let n = t[e];
			n === void 0 || typeof n == "function" || typeof n == "symbol" ? delete t[e] : t[e] = oi(n);
		}
	}
	return Object.freeze(e);
}
var si = /* @__PURE__ */ new WeakMap();
function ci(e) {
	if (e == null) return 4;
	if (typeof e == "string") return JSON.stringify(e).length;
	if (typeof e != "object") return String(JSON.stringify(e)).length;
	let t = si.get(e);
	if (t !== void 0) return t;
	let n = 2;
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) n += +!!t + ci(e[t]);
	else {
		let t = !0;
		for (let r of Object.keys(e)) n += +!t + JSON.stringify(r).length + 1 + ci(e[r]), t = !1;
	}
	return Object.isFrozen(e) && si.set(e, n), n;
}
// src/addons/interactive/keyboard.ts
var li = "sonic-keyboard", ui = 256, di = 6e4;
function fi(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, ui)) if (typeof r == "string" && r) n[e] = r;
	else if (r && typeof r == "object" && typeof r.type == "string" && r.type) {
		let { type: t, payload: i } = r;
		n[e] = i === void 0 ? { type: t } : {
			type: t,
			payload: i
		};
	}
	return n;
}
function pi(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, ui)) {
		if (!Array.isArray(r) || r.length < 2) continue;
		let [t, i] = [Number(r[0]), Number(r[1])];
		Number.isFinite(t) && Number.isFinite(i) && (n[e] = [Math.min(di, Math.max(0, t)), Math.min(di, Math.max(0, i))]);
	}
	return n;
}
function mi(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = fi(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = pi(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	for (let e of ["keyup", "disabled"]) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = ue(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var z = class extends o {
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
			keymap: fi(this.keymap) ?? {},
			repeat: pi(this.repeat) ?? {},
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
			t && this.unsubs.push(T(t, (t) => {
				let { settings: n, invalid: r } = mi(t);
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
E([f({ type: String })], z.prototype, "target", void 0), E([f({ type: Object })], z.prototype, "keymap", void 0), E([f({ type: String })], z.prototype, "scope", void 0), E([f({ type: Object })], z.prototype, "repeat", void 0), E([f({ type: Boolean })], z.prototype, "keyup", void 0), E([f({
	type: Boolean,
	attribute: "dispatch-event"
})], z.prototype, "dispatchEventFlag", void 0), E([f({ type: Boolean })], z.prototype, "disabled", void 0), E([f({ type: String })], z.prototype, "control", void 0), E([f({ type: String })], z.prototype, "params", void 0), E([f({
	type: String,
	attribute: "out-data-provider"
})], z.prototype, "outDataProvider", void 0), z = E([d(li)], z);
// src/shared/device/rumble.ts
var hi = (e, t) => {
	let n = Number(e);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : t;
};
function gi(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.duration ?? t.ms), r = t.pad, i = r == null || r === "" ? void 0 : Number(r);
	return {
		duration: Number.isFinite(n) && n > 0 ? Math.min(5e3, Math.round(n)) : 200,
		strong: hi(t.strong, .8),
		weak: hi(t.weak, .5),
		pad: i !== void 0 && Number.isInteger(i) && i >= 0 ? i : void 0
	};
}
function _i(e) {
	let t = e;
	if (!t) return !1;
	let n = t.vibrationActuator;
	return n && typeof n.playEffect == "function" ? !Array.isArray(n.effects) || n.effects.includes("dual-rumble") : typeof t.hapticActuators?.[0]?.pulse == "function";
}
async function vi(e, t) {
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
async function yi(e) {
	let t = e, n = t.vibrationActuator;
	try {
		n && typeof n.reset == "function" ? await n.reset() : typeof t.hapticActuators?.[0]?.pulse == "function" && await t.hapticActuators[0].pulse(0, 1);
	} catch {}
}
function bi(e) {
	return e === void 0 ? "Aucune manette visible : appuyer sur un de ses boutons pour la montrer au navigateur." : `Aucune manette n° ${e} : appuyer sur un de ses boutons pour la montrer au navigateur.`;
}
var xi = class {
	constructor(e) {
		this.onChange = e, this.seq = 0, this.running = 0;
	}
	get active() {
		return this.running > 0;
	}
	async play(e, t) {
		let n = ++this.seq, r = e.map((e) => vi(e, t));
		this.running = e.length, this.onChange();
		let i = await Promise.allSettled(r);
		n === this.seq && (this.running = 0, this.onChange());
		let a = i.find((e) => e.status === "rejected");
		if (a) throw a.reason;
	}
	async stop(e) {
		this.seq++, await Promise.all(e.map((e) => yi(e))), this.running = 0, this.onChange();
	}
	reset() {
		this.seq++, this.running = 0;
	}
}, Si = "sonic-gamepad";
function Ci(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.deadzone !== void 0 && t.deadzone !== null && t.deadzone !== "") {
		let e = typeof t.deadzone == "boolean" ? void 0 : de(t.deadzone, 0, .95);
		e === void 0 ? r.push("deadzone") : n.deadzone = e;
	}
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = fi(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = pi(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	return {
		settings: n,
		invalid: r
	};
}
var wi = {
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
}, B = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.keymap = {
			"dpad-left": "left",
			"dpad-right": "right",
			"dpad-up": "rotate",
			"dpad-down": "soft-drop",
			a: "rotate",
			b: "drop",
			start: "pause"
		}, this.deadzone = .25, this.repeat = {}, this.dataProvider = "", this.outDataProvider = "", this.params = "", this.dispatchEventFlag = !1, this.control = "", this.connected = !1, this.raf = 0, this.prev = /* @__PURE__ */ new Map(), this.heldTimers = /* @__PURE__ */ new Map(), this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.published = "", this.unlistenControl = null, this.rumbleTrigger = new le(), this.stopTrigger = new le(), this.rumbleError = null, this.rumbles = new xi(() => this.publishStatus()), this.onConnect = () => this.scan(), this.onDisconnect = () => this.scan();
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
		e && (this.unlistenParams = T(e, (e) => {
			let { settings: t, invalid: n } = Ci(e);
			this.live = t, this.liveInvalid = n, this.publishStatus();
		}));
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, this.rumbleTrigger.reset(), this.stopTrigger.reset();
		let e = this.control.trim();
		e && (this.unlistenControl = T(e, (e) => {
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
		let t = gi(e), n = t.pad ?? 0, r = typeof navigator.getGamepads == "function" ? this.padAt(n) : void 0;
		if (!r) return this.rumbleFailed(bi(n));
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
			keymap: fi(this.keymap) ?? {},
			repeat: pi(this.repeat) ?? {},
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
				supported: _i(i),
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
			let n = wi[r];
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
E([f({ type: String })], B.prototype, "target", void 0), E([f({ type: Object })], B.prototype, "keymap", void 0), E([f({ type: Number })], B.prototype, "deadzone", void 0), E([f({ type: Object })], B.prototype, "repeat", void 0), E([f({ type: String })], B.prototype, "dataProvider", void 0), E([f({
	type: String,
	attribute: "out-data-provider"
})], B.prototype, "outDataProvider", void 0), E([f({ type: String })], B.prototype, "params", void 0), E([f({
	type: Boolean,
	attribute: "dispatch-event"
})], B.prototype, "dispatchEventFlag", void 0), E([f({ type: String })], B.prototype, "control", void 0), E([m()], B.prototype, "connected", void 0), B = E([d(Si)], B);
var V = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t, Ti = (e) => Math.min(1, Math.max(0, e));
function Ei(e, t, n, r) {
	return {
		x: V(e),
		y: V(t),
		nx: V(n ? Ti(e / n) : 0, 4),
		ny: V(r ? Ti(t / r) : 0, 4)
	};
}
var Di = 100, Oi = {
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
function ki(e) {
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e < -Math.PI;) e += 2 * Math.PI;
	return e;
}
var Ai = class {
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
		}, this.multi = !1, this.moved = !1, this.longFired = !1, this.panned = !1, this.lastTap = -Infinity, this.base = null, this.dragging = !1, this.dragDone = !1, this.lastDragMove = -Infinity, this.pendingDrag = null, this.samples = [], this.dragInfo = { ...Oi }, this.lastOpts = null, this.scale = 1, this.rotation = 0;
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
			x: V(e),
			y: V(t),
			u: V(n.width ? e / n.width : 0, 4),
			v: V(n.height ? t / n.height : 0, 4)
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
					cx: V(e.x),
					cy: V(e.y)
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
				let t = this.base.scale * (e.d / this.base.d), n = this.base.rotation + ki(e.a - this.base.a), a = t / this.scale, o = n - this.rotation;
				this.scale = t, this.rotation = n, (a !== 1 || o !== 0) && r.push({
					type: "pinch",
					payload: {
						scale: V(t, 4),
						dScale: V(a, 5),
						rotation: V(n, 4),
						dRotation: V(o, 5),
						cx: V(i.x),
						cy: V(i.y)
					}
				});
			}
		}
		let a = i.x - this.lastCentroid.x, o = i.y - this.lastCentroid.y;
		return this.lastCentroid = i, this.total.dx += a, this.total.dy += o, (Math.hypot(e.x - this.start.x, e.y - this.start.y) > 10 || this.multi) && (this.moved = !0), t.pan && (a !== 0 || o !== 0) && (this.panned = !0, r.push({
			type: "pan",
			payload: {
				dx: V(a),
				dy: V(o),
				x: V(i.x),
				y: V(i.y)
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
			vx: V((n.x - t.x) / r * 1e3),
			vy: V((n.y - t.y) / r * 1e3)
		};
	}
	sample(e) {
		for (this.samples.push({
			x: e.x,
			y: e.y,
			t: e.t
		}); this.samples.length > 2 && e.t - this.samples[0].t > Di;) this.samples.shift();
	}
	dragPayload(e, t, n) {
		let r = this.velocity(), i = {
			...Ei(e, t, n.width, n.height),
			dx: V(e - this.start.x),
			dy: V(t - this.start.y),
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
				payload: Ei(this.start.x, this.start.y, t.width, t.height)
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
		n && (this.sample(n), (this.dragInfo.x !== V(n.x) || this.dragInfo.y !== V(n.y)) && (this.pendingDrag = this.dragPayload(n.x, n.y, e))), this.pendingDrag && r.push({
			type: "drag:move",
			payload: this.pendingDrag
		}), this.pendingDrag = null, this.dragging = !1, this.dragDone = !0;
		let i = {
			...this.dragInfo,
			start: Ei(this.start.x, this.start.y, e.width, e.height)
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
				scale: V(this.scale, 4),
				rotation: V(this.rotation, 4)
			}
		}), this.base = null) : t.pinch && this.pointers.size >= 2 && this.rebase(), this.pointers.size > 0) return this.lastCentroid = this.centroid(), r;
		let i = e.x - this.start.x, a = e.y - this.start.y, o = Math.hypot(i, a), s = Math.max(1, e.t - this.start.t);
		t.pan && this.panned && r.push({
			type: "pan-end",
			payload: {
				dx: V(this.total.dx),
				dy: V(this.total.dy),
				vx: V(this.total.dx / s * 1e3),
				vy: V(this.total.dy / s * 1e3)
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
				let n = Math.abs(i) > Math.abs(a) ? i > 0 ? "swipe-right" : "swipe-left" : a > 0 ? "swipe-down" : "swipe-up", o = Ei(this.start.x, this.start.y, t.width, t.height);
				r.push({
					type: n,
					payload: {
						...o,
						dx: V(i),
						dy: V(a),
						start: o,
						end: Ei(e.x, e.y, t.width, t.height)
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
				scale: V(this.scale, 4),
				dScale: V(r, 5),
				rotation: V(this.rotation, 4),
				dRotation: 0,
				cx: V(t),
				cy: V(n)
			}
		};
	}
	cancel(e) {
		let t = [], n = e ?? this.lastOpts;
		return this.dragging && n && t.push(...this.endDrag(n, !0)), this.dragging = !1, this.base && t.push({
			type: "pinch-end",
			payload: {
				scale: V(this.scale, 4),
				rotation: V(this.rotation, 4)
			}
		}), this.pointers.clear(), this.base = null, t;
	}
	state() {
		let e = this.centroid();
		return {
			active: this.active,
			pointers: this.pointers.size,
			scale: V(this.scale, 4),
			rotation: V(this.rotation, 4),
			panX: V(this.total.dx),
			panY: V(this.total.dy),
			x: V(e.x),
			y: V(e.y),
			drag: { ...this.dragInfo }
		};
	}
};
function ji(e) {
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		if (e && e.type === n.type && n.payload && e.payload) {
			if (n.type === "pan") {
				e.payload = {
					...n.payload,
					dx: V(Number(e.payload.dx) + Number(n.payload.dx)),
					dy: V(Number(e.payload.dy) + Number(n.payload.dy))
				};
				continue;
			}
			if (n.type === "pinch") {
				e.payload = {
					...n.payload,
					dScale: V(Number(e.payload.dScale) * Number(n.payload.dScale), 5),
					dRotation: V(Number(e.payload.dRotation) + Number(n.payload.dRotation), 5)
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
var Mi = /* @__PURE__ */ new Set([
	"pan",
	"pinch",
	"drag",
	"drag:move"
]), Ni = "sonic-gesture", Pi = [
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
], Fi = [
	"drag",
	"pan",
	"pinch",
	"wheel",
	"press",
	"dragEvents"
], Ii = /* @__PURE__ */ new Set([
	"tap",
	"double-tap",
	"long-press"
]);
function Li(e) {
	if (!Ii.has(e.type) || !e.payload || "nx" in e.payload) return e;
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
var Ri = /* @__PURE__ */ new Set([
	"pan",
	"pan-end",
	"pinch-start",
	"pinch",
	"pinch-end"
]);
function zi(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let [e, i, a] of Pi) {
		let o = t[e];
		if (o == null || o === "") continue;
		let s = typeof o == "boolean" ? void 0 : de(o, i, a);
		s === void 0 ? r.push(e) : n[e] = s;
	}
	for (let e of Fi) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = ue(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var H = class extends o {
	constructor(...e) {
		super(...e), this.target = "", this.swipeThreshold = 40, this.longPressMs = 450, this.doubleTapMs = 280, this.drag = !1, this.pan = !1, this.pinch = !1, this.wheel = !1, this.press = !1, this.dragEvents = !1, this.rate = 30, this.scrollAxis = "", this.passthrough = !1, this.stateProvider = "", this.dispatchEventFlag = !1, this.params = "", this.live = {}, this.unlistenParams = null, this.tracker = new Ai(), this.longTimer = null, this.queue = [], this.frame = null, this.pressed = /* @__PURE__ */ new Set(), this.onDown = (e) => {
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
		e && (this.unlistenParams = T(e, (e) => {
			this.live = zi(e).settings;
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
			let e = Li(t);
			Mi.has(e.type) ? (this.queue.push(e), this.frame ??= requestAnimationFrame(() => this.flush())) : (this.flush(), this.emit(e), this.publishState());
		}
	}
	passthroughFilter(e) {
		this.tracker.size >= 2 && (this.multi = !0);
		let t = e.filter((e) => {
			let t = e.payload;
			return e.type === "pinch" && t?.source === "wheel" || this.multi && Ri.has(e.type);
		});
		return this.tracker.size === 0 && (this.multi = !1), t;
	}
	flush() {
		if (this.frame != null && (cancelAnimationFrame(this.frame), this.frame = null), !this.queue.length) return;
		let e = ji(this.queue);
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
E([f({ type: String })], H.prototype, "target", void 0), E([f({
	type: Number,
	attribute: "swipe-threshold"
})], H.prototype, "swipeThreshold", void 0), E([f({
	type: Number,
	attribute: "long-press-ms"
})], H.prototype, "longPressMs", void 0), E([f({
	type: Number,
	attribute: "double-tap-ms"
})], H.prototype, "doubleTapMs", void 0), E([f({ type: Boolean })], H.prototype, "drag", void 0), E([f({ type: Boolean })], H.prototype, "pan", void 0), E([f({ type: Boolean })], H.prototype, "pinch", void 0), E([f({ type: Boolean })], H.prototype, "wheel", void 0), E([f({ type: Boolean })], H.prototype, "press", void 0), E([f({
	type: Boolean,
	attribute: "drag-events"
})], H.prototype, "dragEvents", void 0), E([f({ type: Number })], H.prototype, "rate", void 0), E([f({
	type: String,
	reflect: !0,
	attribute: "scroll"
})], H.prototype, "scrollAxis", void 0), E([f({ type: Boolean })], H.prototype, "passthrough", void 0), E([f({
	type: String,
	attribute: "state-provider"
})], H.prototype, "stateProvider", void 0), E([f({
	type: Boolean,
	attribute: "dispatch-event"
})], H.prototype, "dispatchEventFlag", void 0), E([f({ type: String })], H.prototype, "params", void 0), H = E([d(Ni)], H);
// src/shared/dp-path.ts
function Bi(e) {
	return e.includes(".") ? _(e) : w.get(e);
}
// src/addons/interactive/action.ts
var Vi = "sonic-action", Hi = class extends o {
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
			t = JSON.parse(JSON.stringify(Bi(e).get() ?? null));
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
E([f({ type: String })], Hi.prototype, "target", void 0), E([f({ type: String })], Hi.prototype, "type", void 0), E([f({ type: Object })], Hi.prototype, "payload", void 0), E([f({
	type: String,
	attribute: "payload-from"
})], Hi.prototype, "payloadFrom", void 0), E([f({
	type: String,
	attribute: "hold-repeat"
})], Hi.prototype, "holdRepeat", void 0), E([f({ type: String })], Hi.prototype, "trigger", void 0), E([f({
	type: Boolean,
	attribute: "dispatch-event"
})], Hi.prototype, "dispatchEventFlag", void 0), Hi = E([d(Vi)], Hi);
// src/addons/interactive/ticker.ts
var Ui = "sonic-ticker", Wi = 3e4, U = class extends o {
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
					t < r || (t = this.since ? Math.max(0, r - Wi) : 0, this.emit(1e3));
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
E([f({ type: String })], U.prototype, "target", void 0), E([f({ type: Number })], U.prototype, "interval", void 0), E([f({
	type: String,
	attribute: "interval-key"
})], U.prototype, "intervalKey", void 0), E([f({
	type: String,
	attribute: "running-key"
})], U.prototype, "runningKey", void 0), E([f({ type: String })], U.prototype, "mode", void 0), E([f({ type: Boolean })], U.prototype, "background", void 0), E([f({ type: Boolean })], U.prototype, "patient", void 0), E([f({ type: String })], U.prototype, "since", void 0), E([f({
	type: Boolean,
	attribute: "dispatch-event"
})], U.prototype, "dispatchEventFlag", void 0), U = E([d(Ui)], U);
// src/addons/interactive/trigger-core.ts
function Gi(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = e;
	for (let e of n.split(".")) {
		if (typeof r != "object" || !r || e === "__proto__" || e === "constructor" || e === "prototype") return;
		r = r[e];
	}
	return r;
}
function Ki(e) {
	return typeof e == "string" ? e !== "" && e !== "false" && e !== "0" : !!e;
}
function qi(e, t) {
	let n = (e) => Number(e), r = [];
	t.equals !== "" && r.push(String(e) === t.equals), t.not !== "" && r.push(e != null && String(e) !== t.not);
	let i = (t, r) => {
		let i = typeof e == "number" ? e : e == null || e === "" ? NaN : Number(e);
		return Number.isFinite(i) && Number.isFinite(n(t)) && r(i, n(t));
	};
	return t.gt !== "" && r.push(i(t.gt, (e, t) => e > t)), t.gte !== "" && r.push(i(t.gte, (e, t) => e >= t)), t.lt !== "" && r.push(i(t.lt, (e, t) => e < t)), t.lte !== "" && r.push(i(t.lte, (e, t) => e <= t)), (t.truthy || r.length === 0) && r.push(Ki(e)), r.every(Boolean);
}
var Ji = class {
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
}, Yi = (e) => e < 0 ? 0 : e > 1 ? 1 : e, Xi = .5, Zi = .02, Qi = class {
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
			vel: Yi(Math.abs(this.speed) / e),
			peak: t,
			peakVel: Yi(t / e),
			moving: Math.abs(this.speed) > Zi * e
		};
	}
	update(e, t) {
		this.lastValues = t;
		let n = this.prev ? (e - this.prevT) / 1e3 : 0;
		if (!this.prev || this.prev.length !== t.length || n <= 0 || n > Xi) return this.prev = t, this.prevT = e, this.lastT = e, this.speed = 0, this.accel = 0, this.peaks = [], this.output();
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
function $i(e, t, n, r) {
	let i = Math.round(Math.min(t, n)), a = Math.round(Math.max(t, n)), o = i + Yi(Number.isFinite(e) ? e : 0) * (a - i), s = Math.round(o);
	if (!r || r.length === 0) return Math.max(i, Math.min(a, s));
	let c = new Set(r.map((e) => (Math.round(e) % 12 + 12) % 12)), l = Math.max(i, Math.min(a, s)), u = Infinity;
	for (let e = i; e <= a; e++) {
		if (!c.has((e - i) % 12)) continue;
		let t = Math.abs(e - o);
		t < u && (u = t, l = e);
	}
	return l;
}
function ea(e) {
	let t = e.split(",").map((e) => Number(e.trim()));
	if (t.length === 2 && t.every((e) => Number.isFinite(e) && e >= 0 && e <= 127)) return [t[0], t[1]];
}
function ta(e) {
	let t = e.trim();
	if (!t) return;
	let n = t.split(",").map((e) => Number(e.trim()));
	return n.every((e) => Number.isFinite(e)) ? n : void 0;
}
// src/addons/interactive/trigger.ts
var na = "sonic-trigger", ra = 100, ia = 2e3, aa = [
	"equals",
	"not",
	"gt",
	"gte",
	"lt",
	"lte"
], oa = [
	"gt",
	"gte",
	"lt",
	"lte"
], sa = 36e5;
function ca(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of aa) {
		if (!(e in t)) continue;
		let i = t[e];
		i === null || i === "" ? n[e] = "" : typeof i == "string" || typeof i == "number" && Number.isFinite(i) || typeof i == "boolean" ? n[e] = String(i) : r.push(e);
	}
	let i = ue(t.truthy);
	i !== void 0 && (n.truthy = i);
	let a = de(t.holdMs, 0, sa);
	a !== void 0 && (n.holdMs = a);
	let o = de(t.cooldownMs, 0, sa);
	o !== void 0 && (n.cooldownMs = o), t.mode === "edge" || t.mode === "repeat" ? n.mode = t.mode : t.mode !== void 0 && t.mode !== null && t.mode !== "" && r.push("mode");
	let s = ue(t.disabled);
	return s !== void 0 && (n.disabled = s), {
		settings: n,
		invalid: r
	};
}
var W = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.key = "", this.equals = "", this.not = "", this.gt = "", this.gte = "", this.lt = "", this.lte = "", this.truthy = !1, this.holdMs = 0, this.cooldownMs = 1e3, this.mode = "edge", this.target = "", this.type = "trigger", this.endType = "", this.payload = "", this.disabled = !1, this.emit = "", this.emitProvider = "", this.emitTrigger = "", this.note = "60", this.noteKey = "", this.noteRange = "48,72", this.scale = "", this.velSource = "", this.velKey = "vel", this.velMin = .3, this.durS = .25, this.ch = 0, this.stateProvider = "", this.outDataProvider = "", this.params = "", this.machine = new Ji({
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
		super.connectedCallback(), this.listen(), this.listenVelocity(), this.listenParams(), this.initEmit(), this.timer = window.setInterval(() => this.evaluate(), ra);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenVel?.(), this.unlistenVel = null, this.unlistenParams?.(), this.unlistenParams = null, this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]), this.held = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen(), e.has("velSource") && this.listenVelocity(), e.has("emitTrigger") && this.initEmit(), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("disabled") && this.settings().disabled && this.suspend(), (e.has("stateProvider") || e.has("outDataProvider")) && (this.published = "", this.publish(Gi(this.data, this.key)));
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
		e && (this.unlistenParams = T(e, (e) => {
			let t = this.settings().disabled, { settings: n, invalid: r } = ca(e);
			this.live = n, this.liveInvalid = r, !t && this.settings().disabled && this.suspend(), this.evaluate();
		}));
	}
	configError(e) {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		for (let t of oa) if (e[t] !== "" && !Number.isFinite(Number(e[t]))) return `${t} : nombre attendu (reçu "${e[t]}")`;
		if (this.mode !== "edge" && this.mode !== "repeat" && this.live.mode === void 0) return `mode inconnu : "${String(this.mode)}" (edge | repeat)`;
		let t = this.payload.trim();
		if (t) {
			if (t.length > ia) return `payload trop long (> ${ia} caractères) : ignoré`;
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
		e && (this.unlisten = T(e, (e) => {
			this.data = e, this.evaluate();
		}));
	}
	listenVelocity() {
		this.unlistenVel?.(), this.unlistenVel = null, this.velData = void 0;
		let e = this.velSource.trim();
		e && (this.unlistenVel = T(e, (e) => {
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
		let t = Gi(this.velSource.trim() === this.source.trim() ? this.data : this.velData, this.velKey.trim() || "vel"), n = typeof t == "number" ? t : Number(t), r = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
		return Math.round((e + (1 - e) * r) * 1e3) / 1e3;
	}
	pickNote(e) {
		let t = this.noteKey.trim();
		if (!t) {
			let e = Number(this.note);
			return Number.isFinite(e) && String(this.note).trim() !== "" ? Math.round(e) : this.note.trim() || 60;
		}
		let n = Gi(e, t), r = typeof n == "number" ? n : Number(n), [i, a] = ea(this.noteRange) ?? [48, 72];
		return $i(r, i, a, ta(this.scale));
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
		let n = Gi(this.data, this.key), r = !t.disabled && qi(n, t), i = this.machine.step(e, r), a = this.target.trim();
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
		if (n && n.length <= ia) try {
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
			value: Gi(this.data, this.key) ?? null,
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
E([f({ type: String })], W.prototype, "source", void 0), E([f({ type: String })], W.prototype, "key", void 0), E([f({ type: String })], W.prototype, "equals", void 0), E([f({ type: String })], W.prototype, "not", void 0), E([f({ type: String })], W.prototype, "gt", void 0), E([f({ type: String })], W.prototype, "gte", void 0), E([f({ type: String })], W.prototype, "lt", void 0), E([f({ type: String })], W.prototype, "lte", void 0), E([f({ type: Boolean })], W.prototype, "truthy", void 0), E([f({
	type: Number,
	attribute: "hold-ms"
})], W.prototype, "holdMs", void 0), E([f({
	type: Number,
	attribute: "cooldown-ms"
})], W.prototype, "cooldownMs", void 0), E([f({ type: String })], W.prototype, "mode", void 0), E([f({ type: String })], W.prototype, "target", void 0), E([f({ type: String })], W.prototype, "type", void 0), E([f({
	type: String,
	attribute: "end-type"
})], W.prototype, "endType", void 0), E([f({ type: String })], W.prototype, "payload", void 0), E([f({ type: Boolean })], W.prototype, "disabled", void 0), E([f({ type: String })], W.prototype, "emit", void 0), E([f({
	type: String,
	attribute: "emit-provider"
})], W.prototype, "emitProvider", void 0), E([f({
	type: String,
	attribute: "emit-trigger"
})], W.prototype, "emitTrigger", void 0), E([f({ type: String })], W.prototype, "note", void 0), E([f({
	type: String,
	attribute: "note-key"
})], W.prototype, "noteKey", void 0), E([f({
	type: String,
	attribute: "note-range"
})], W.prototype, "noteRange", void 0), E([f({ type: String })], W.prototype, "scale", void 0), E([f({
	type: String,
	attribute: "vel-source"
})], W.prototype, "velSource", void 0), E([f({
	type: String,
	attribute: "vel-key"
})], W.prototype, "velKey", void 0), E([f({
	type: Number,
	attribute: "vel-min"
})], W.prototype, "velMin", void 0), E([f({
	type: Number,
	attribute: "dur-s"
})], W.prototype, "durS", void 0), E([f({ type: Number })], W.prototype, "ch", void 0), E([f({
	type: String,
	attribute: "state-provider"
})], W.prototype, "stateProvider", void 0), E([f({
	type: String,
	attribute: "out-data-provider"
})], W.prototype, "outDataProvider", void 0), E([f({ type: String })], W.prototype, "params", void 0), W = E([d(na)], W);
// src/addons/interactive/motion.ts
var la = "sonic-motion", ua = 50, da = 6e4, fa = [
	"smoothMs",
	"speedMax",
	"idleMs",
	"peakMs"
];
function pa(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of fa) {
		let i = t[e];
		if (i == null || i === "") continue;
		let a = e === "speedMax" ? de(i, .001, 1e6) : de(i, 0, da);
		a === void 0 || typeof i == "boolean" || typeof i == "object" ? r.push(e) : n[e] = a;
	}
	return {
		settings: n,
		invalid: r
	};
}
var ma = {
	value: 0,
	values: [],
	speed: 0,
	accel: 0,
	vel: 0,
	peak: 0,
	peakVel: 0,
	moving: !1
}, G = class extends o {
	constructor(...e) {
		super(...e), this.source = "", this.keys = "", this.smoothMs = 60, this.speedMax = 2, this.idleMs = 120, this.peakMs = 150, this.outDataProvider = "", this.params = "", this.tracker = new Qi({
			smoothMs: 60,
			speedMax: 2,
			idleMs: 120,
			peakMs: 150
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.last = ma, this.live = {}, this.liveInvalid = [], this.unlistenParams = null;
	}
	static {
		this.styles = s`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenParams(), this.publish(this.last), this.timer = window.setInterval(() => this.idle(), ua);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenParams?.(), this.unlistenParams = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("keys")) && (this.tracker.reset(), this.last = ma, this.listen(), this.publish(this.last)), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("outDataProvider") && (this.published = "", this.publish(this.last));
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = T(e, (e) => {
			let { settings: t, invalid: n } = pa(e);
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
		e && (this.unlisten = T(e, (e) => {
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
			let t = Gi(this.data, e), r = typeof t == "number" ? t : t == null || t === "" ? NaN : Number(t);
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
E([f({ type: String })], G.prototype, "source", void 0), E([f({ type: String })], G.prototype, "keys", void 0), E([f({
	type: Number,
	attribute: "smooth-ms"
})], G.prototype, "smoothMs", void 0), E([f({
	type: Number,
	attribute: "speed-max"
})], G.prototype, "speedMax", void 0), E([f({
	type: Number,
	attribute: "idle-ms"
})], G.prototype, "idleMs", void 0), E([f({
	type: Number,
	attribute: "peak-ms"
})], G.prototype, "peakMs", void 0), E([f({
	type: String,
	attribute: "out-data-provider"
})], G.prototype, "outDataProvider", void 0), E([f({ type: String })], G.prototype, "params", void 0), G = E([d(la)], G);
// src/addons/interactive/matrix.ts
var ha = "sonic-matrix";
function ga(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function _a(e, t) {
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
function va(e) {
	let t = (e ?? "").trim();
	if (!t) return;
	let n = Number(t);
	return Number.isFinite(n) ? n : t;
}
var K = class extends ee(o) {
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
		let e = this.props, t = e ? ga(e, this.key) : void 0;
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
		let e = this.props, t = e ? ga(e, this.ghostKey) : void 0;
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
			let e = this.props, t = e ? ga(e, this.labelKey) : void 0;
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
		}, o = va(this.paintValue);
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
		let n = this.readGrid()[0]?.length ?? 0, r = t.last ? _a(t.last, e) : [e];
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
E([f({ type: String })], K.prototype, "key", void 0), E([f({ type: Number })], K.prototype, "cols", void 0), E([f({ type: Object })], K.prototype, "palette", void 0), E([f({ type: String })], K.prototype, "cell", void 0), E([f({ type: Number })], K.prototype, "gap", void 0), E([f({ type: Number })], K.prototype, "radius", void 0), E([f({
	type: String,
	attribute: "ghost-key"
})], K.prototype, "ghostKey", void 0), E([f({
	type: String,
	attribute: "label-key"
})], K.prototype, "labelKey", void 0), E([f({ type: String })], K.prototype, "target", void 0), E([f({
	type: String,
	reflect: !0
})], K.prototype, "emit", void 0), E([f({
	type: Boolean,
	reflect: !0
})], K.prototype, "paint", void 0), E([f({
	type: String,
	attribute: "paint-value"
})], K.prototype, "paintValue", void 0), E([f({
	type: Boolean,
	attribute: "dispatch-event"
})], K.prototype, "dispatchEventFlag", void 0), E([p("canvas")], K.prototype, "canvas", void 0), K = E([d(ha)], K);
// src/addons/interactive/notify.ts
var ya = "sonic-notify", ba = [
	"success",
	"error",
	"warning",
	"info"
];
function xa(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function Sa(e, t = {}) {
	if (e == null || e === !1 || e === "") return [];
	if (Array.isArray(e)) return e.flatMap((e) => Sa(e, t));
	if (typeof e == "string" || typeof e == "number") return [{
		...t,
		text: String(e).slice(0, 500)
	}];
	if (typeof e != "object") return [];
	let n = e, r = n.text ?? n.message ?? n.content ?? n.error;
	if (typeof r != "string" || !r.trim()) return [];
	let i = typeof n.status == "string" && ba.includes(n.status) ? n.status : t.status;
	return [{
		text: r.slice(0, 500),
		label: typeof n.label == "string" ? n.label.slice(0, 120) : t.label,
		status: i,
		preserve: typeof n.preserve == "boolean" ? n.preserve : t.preserve
	}];
}
var Ca = class extends o {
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
		e && (this.off = T(e, (e) => this.onValue(e)), queueMicrotask(() => {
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
		let n = Sa(e).length === 0;
		if (t === this.last || (this.last = n ? null : t, !this.primed || n)) return;
		let r = {
			status: ba.includes(this.status) ? this.status : void 0,
			label: this.label || void 0,
			preserve: this.preserve || void 0
		};
		for (let t of Sa(e, r)) te.add({
			text: xa(t.text),
			...t.label ? { label: xa(t.label) } : {},
			...t.status ? { status: t.status } : {},
			...t.preserve ? { preserve: !0 } : {}
		});
	}
};
E([f({ type: String })], Ca.prototype, "watch", void 0), E([f({ type: String })], Ca.prototype, "status", void 0), E([f({ type: String })], Ca.prototype, "label", void 0), E([f({ type: Boolean })], Ca.prototype, "preserve", void 0), E([f({ type: Boolean })], Ca.prototype, "initial", void 0), Ca = E([d(ya)], Ca);
// src/addons/interactive/css-vars.ts
var wa = "sonic-css-vars", Ta = /^--sc-[a-z0-9-]{1,40}$/, Ea = "var\\(--sc-[a-z0-9-]{1,40}\\)", Da = "#[0-9a-f]{3,8}", Oa = RegExp(`^(${Da}|rgba?\\(\\s*[0-9.,%\\s/]{3,40}\\)|hsla?\\(\\s*[0-9a-z.,%\\s/]{3,40}\\)|[a-z]{3,24}|${Ea}|color-mix\\(in srgb,\\s*(${Ea}|${Da})\\s+[0-9]{1,3}%,\\s*(${Ea}|${Da}|transparent)\\s*\\))$`, "i"), ka = /^--sc-([a-z]{1,12}-)?rounded(-[a-z0-9]{1,8})?$/, Aa = RegExp(`^(0|[0-9]{1,3}(\\.[0-9]{1,3})?(px|rem|em|%)|${Ea})$`);
function ja(e, t) {
	return e === "color-scheme" ? t === "light" || t === "dark" || t === "light dark" : Ta.test(e) ? typeof t == "number" ? Number.isFinite(t) : typeof t != "string" || t.length > 120 ? !1 : ka.test(e) ? Aa.test(t.trim()) : Oa.test(t.trim()) : !1;
}
var Ma = class extends o {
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
			this.off = T(e, (e) => this.apply(e));
			try {
				this.apply(se(_(e).get?.()));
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
			for (let [r, i] of Object.entries(e)) if (ja(r, i)) {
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
E([f({ type: String })], Ma.prototype, "source", void 0), E([f({ type: Boolean })], Ma.prototype, "global", void 0), Ma = E([d(wa)], Ma);
// src/addons/interactive/slider.ts
var q = class extends o {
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
		n === this.path && this.stop || (this.stop?.(), this.stop = null, this.path = n, n && (this.stop = T(n, (e) => {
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
E([f({ type: String })], q.prototype, "formDataProvider", void 0), E([f({ type: String })], q.prototype, "name", void 0), E([f({ type: String })], q.prototype, "label", void 0), E([f({ type: String })], q.prototype, "unit", void 0), E([f({ type: Number })], q.prototype, "min", void 0), E([f({ type: Number })], q.prototype, "max", void 0), E([f({ type: Number })], q.prototype, "step", void 0), E([f({ type: Number })], q.prototype, "decimals", void 0), E([f({
	type: Boolean,
	reflect: !0
})], q.prototype, "disabled", void 0), E([f({
	type: Boolean,
	attribute: "no-grouping"
})], q.prototype, "noGrouping", void 0), E([f({ type: Number })], q.prototype, "value", void 0), E([f({
	type: Number,
	attribute: "display-factor"
})], q.prototype, "displayFactor", void 0), E([f({
	type: Number,
	attribute: "display-offset"
})], q.prototype, "displayOffset", void 0), E([m()], q.prototype, "current", void 0), q = E([d("sonic-slider")], q);
// src/addons/interactive/drag-core.ts
function Na(e, t, n) {
	return e * e + t * t > n * n;
}
function Pa(e, t, n, r) {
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
function Fa(e, t) {
	return e ? t && e.id === t ? "origin" : e.disabled ? "blocked" : "valid" : "none";
}
function Ia(e, t, n) {
	return e === "valid" ? t ? `→ ${t}` : "→ Déposer ici" : e === "blocked" ? n.blocked : e === "origin" ? n.origin : n.hint;
}
// src/addons/interactive/drag.ts
var La = /* @__PURE__ */ new Set(), Ra = class extends o {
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
		super.connectedCallback(), La.add(this);
	}
	disconnectedCallback() {
		La.delete(this), this.look("idle"), super.disconnectedCallback();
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
E([f({
	type: String,
	attribute: "drop-id"
})], Ra.prototype, "dropId", void 0), E([f({ type: String })], Ra.prototype, "group", void 0), E([f({ type: String })], Ra.prototype, "label", void 0), E([f({ type: Boolean })], Ra.prototype, "disabled", void 0), E([f({
	type: String,
	attribute: "disabled-label"
})], Ra.prototype, "disabledLabel", void 0), Ra = E([d("sonic-drop")], Ra);
function za(e) {
	let t = e;
	for (; t;) {
		if (t instanceof HTMLElement && t.tagName === "SONIC-THEME") return t;
		t = t.parentElement ?? null ?? t.getRootNode().host ?? null;
	}
	return document.body;
}
function Ba(e) {
	let t = e.parentElement;
	for (; t;) {
		let e = getComputedStyle(t);
		if (/(auto|scroll)/.test(e.overflowX) && t.scrollWidth > t.clientWidth || /(auto|scroll)/.test(e.overflowY) && t.scrollHeight > t.clientHeight) return t;
		t = t.parentElement;
	}
	return null;
}
var Va = 48, J = class extends o {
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
			this.active ? (e.preventDefault(), this.follow()) : this.touch ? Na(t, n, 8) && this.reset() : Na(t, n, 5) && this.activate();
		}, this.onUp = (e) => {
			e.pointerId === this.pointerId && this.finish(this.active && this.state === "valid");
		}, this.onCancel = (e) => {
			e.pointerId === this.pointerId && (this.active ? this.finish(!1) : this.reset());
		}, this.onKey = (e) => {
			e.key === "Escape" && this.active && (e.preventDefault(), this.finish(!1));
		}, this.tick = () => {
			if (!this.active) return;
			let e = this.y < Va ? -12 : this.y > innerHeight - Va ? 12 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller, n = e !== 0;
			if (t) {
				let e = t.getBoundingClientRect(), r = this.x < e.left + Va ? -14 : this.x > e.right - Va ? 14 : 0, i = this.y < e.top + Va ? -12 : this.y > e.bottom - Va ? 12 : 0;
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
		this.grabDX = this.startX - e.left, this.grabDY = this.startY - e.top, this.scroller = Ba(this), this.sourceStyle = this.getAttribute("style"), this.setAttribute("style", `${this.sourceStyle ? this.sourceStyle + ";" : ""}opacity:.38;outline:1.5px dashed color-mix(in srgb, var(--sc-base-content, #000) 40%, transparent);outline-offset:-2px;`), this.buildGhost(e);
		for (let e of La) e.group === this.group && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available");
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
		a.style.cssText = "margin-top:6px;font-size:12px;font-weight:500;display:inline-block;padding:2px 6px;border-radius:4px", r.append(i, a), za(this).appendChild(r), this.ghost = r, this.badge = a;
	}
	follow() {
		if (!this.ghost || !this.badge) return;
		let e = this.reduced ? "" : " rotate(1.5deg) scale(1.02)";
		this.ghost.style.transform = `translate(${this.x - this.grabDX}px, ${this.y - this.grabDY}px)${e}`;
		let t = [...La].filter((e) => e.group === this.group && e.isConnected), n = Pa(t.map((e) => e.info()), this.x, this.y, this.group), r = n ? t.find((e) => e.dropId === n.id) ?? null : null, i = Fa(n, this.origin);
		if (r !== this.zone || i !== this.state) {
			let e = this.zone;
			e && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available"), r && r.look(i === "valid" ? "valid" : i === "blocked" ? "blocked" : "origin"), this.zone = r, this.state = i;
			let t = (r?.disabledLabel || "").trim() || this.blockedLabel;
			this.badge.textContent = Ia(i, r?.label ?? "", {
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
		for (let e of La) e.look("idle");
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
E([f({
	type: String,
	attribute: "drag-id"
})], J.prototype, "dragId", void 0), E([f({ type: String })], J.prototype, "group", void 0), E([f({ type: String })], J.prototype, "label", void 0), E([f({ type: String })], J.prototype, "origin", void 0), E([f({
	type: Boolean,
	reflect: !0
})], J.prototype, "disabled", void 0), E([f({ type: String })], J.prototype, "target", void 0), E([f({ type: String })], J.prototype, "type", void 0), E([f({
	type: Number,
	attribute: "hold-delay"
})], J.prototype, "holdDelay", void 0), E([f({ type: String })], J.prototype, "hint", void 0), E([f({
	type: String,
	attribute: "origin-label"
})], J.prototype, "originLabel", void 0), E([f({
	type: String,
	attribute: "blocked-label"
})], J.prototype, "blockedLabel", void 0), J = E([d("sonic-drag")], J);
var Ha = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl|oklch)a?\([\d\s.,%/deg+-]{3,60}\)|var\(--[\w-]{1,60}\))$/i;
function Ua(e) {
	return typeof e == "string" && Ha.test(e.trim()) ? e.trim() : "";
}
var Wa = (e) => typeof e == "string" ? e.trim() : typeof e == "number" && Number.isFinite(e) ? String(e) : "";
function Ga(e) {
	let t = Array.isArray(e) ? e : e && typeof e == "object" ? [e] : [], n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (r.length >= 400) break;
		let t = e && typeof e == "object" ? e : {}, i = Wa(t.from), a = Wa(t.to), o = JSON.stringify([i, a]);
		if (!i || !a || n.has(o)) continue;
		n.add(o);
		let s = Ua(t.color);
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
function Ka(e) {
	let t = e.indexOf(".");
	return t < 0 ? e : e.slice(0, t);
}
function qa(e, t, n) {
	if (t === n) return !0;
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = Ka(t.from);
		r.set(e, [...r.get(e) ?? [], Ka(t.to)]);
	}
	let i = /* @__PURE__ */ new Set([n]), a = [n];
	for (; a.length;) for (let e of r.get(a.pop()) ?? []) {
		if (e === t) return !0;
		i.has(e) || (i.add(e), a.push(e));
	}
	return !1;
}
function Ja(e) {
	let t = Ka(e), n = Number(t), r = Number.isFinite(n) && t !== "" ? n : 0;
	if (!Number.isFinite(n)) for (let e of t) r = (r * 31 + e.charCodeAt(0)) % 9973;
	return `hsl(${Math.round(((r * 137.508 + 15) % 360 + 360) % 360)} 85% 62%)`;
}
var Ya = {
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
}, Xa = (e) => Math.round(e * 10) / 10;
function Za(e, t, n = "", r = "") {
	let i = Math.hypot(t.x - e.x, t.y - e.y), a = (n, r) => {
		if (r) {
			let e = Math.min(140, 16 + i * .4);
			return {
				x: n.x + Ya[r].x * e,
				y: n.y + Ya[r].y * e
			};
		}
		let a = n === e ? t : e;
		return {
			x: n.x + (a.x - n.x) * .25,
			y: Math.max(e.y, t.y) + Math.min(90, 10 + i * .22)
		};
	}, o = a(e, n), s = a(t, r);
	return `M${Xa(e.x)} ${Xa(e.y)}C${Xa(o.x)} ${Xa(o.y)} ${Xa(s.x)} ${Xa(s.y)} ${Xa(t.x)} ${Xa(t.y)}`;
}
function Qa(e, t, n, r = 34) {
	let i = null, a = r;
	for (let r of e) {
		let e = Math.hypot(r.x - t, r.y - n);
		e <= a && (i = r, a = e);
	}
	return i;
}
// src/addons/interactive/cables.ts
var $a = /* @__PURE__ */ new Set(), eo = /* @__PURE__ */ new Set();
function to(e) {
	for (let t of eo) if (t.group === e.group) return t;
}
function no(e, t) {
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
var Y = class extends o {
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
		super.connectedCallback(), $a.add(this), to(this)?.refresh();
	}
	disconnectedCallback() {
		$a.delete(this), to(this)?.lost(this), super.disconnectedCallback();
	}
	updated(e) {
		this.toggleAttribute("absent", !this.jackId), [
			"jackId",
			"group",
			"kind",
			"side",
			"color"
		].some((t) => e.has(t)) && to(this)?.refresh();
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
		(e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), to(this)?.unplugAll(this));
	}
	render() {
		let e = Ua(this.tint) || Ua(this.color) || Ja(this.jackId);
		return c`<button
      type="button"
      style="--c:${e}"
      data-look=${this.look || l}
      aria-label=${`${this.kind === "out" ? "Sortie" : "Entrée"} ${this.label || this.jackId}`}
      aria-pressed=${this.look === "held" ? "true" : "false"}
      ?disabled=${!this.jackId}
      @pointerdown=${(e) => to(this)?.press(this, e)}
      @click=${() => to(this)?.tap(this)}
      @keydown=${(e) => this.onKey(e)}
    ><i part="socket"></i><slot></slot></button>`;
	}
};
E([f({
	type: String,
	attribute: "jack-id"
})], Y.prototype, "jackId", void 0), E([f({
	type: String,
	reflect: !0
})], Y.prototype, "kind", void 0), E([f({ type: String })], Y.prototype, "group", void 0), E([f({ type: String })], Y.prototype, "label", void 0), E([f({ type: String })], Y.prototype, "color", void 0), E([f({ type: String })], Y.prototype, "side", void 0), E([f({ type: Boolean })], Y.prototype, "multiple", void 0), E([f({ type: String })], Y.prototype, "signal", void 0), E([f({ type: Boolean })], Y.prototype, "disabled", void 0), E([f({
	type: String,
	attribute: "disabled-label"
})], Y.prototype, "disabledLabel", void 0), E([m()], Y.prototype, "look", void 0), E([m()], Y.prototype, "tint", void 0), Y = E([d("sonic-jack")], Y);
var ro = 48, X = class extends o {
	constructor(...e) {
		super(...e), this.group = "", this.links = "", this.target = "", this.acyclic = !1, this.flow = !1, this.loopLabel = "Ça ferait une boucle", this.signalLabel = "Prises incompatibles", this.blockedLabel = "Impossible ici", this.wires = [], this.loose = null, this.notice = null, this.noticeTimer = 0, this.list = [], this.stop = null, this.resize = null, this.raf = 0, this.held = null, this.pressed = null, this.dragging = !1, this.x = 0, this.y = 0, this.aim = null, this.scroller = null, this.scrollRaf = 0, this.refresh = () => {
			!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
				this.raf = 0, this.draw();
			}));
		}, this.onMove = (e) => {
			let t = this.pressed;
			if (t && e.pointerId === t.id) {
				if (this.x = e.clientX, this.y = e.clientY, !this.dragging) {
					if (!Na(this.x - t.x, this.y - t.y, 5)) return;
					this.held = null, this.dragging = !0, this.hold(t.jack), this.scroller = Ba(this), document.documentElement.style.cursor = "grabbing", this.scrollRaf = requestAnimationFrame(this.autoScroll);
				}
				e.preventDefault(), this.seek();
			}
		}, this.autoScroll = () => {
			if (!this.dragging) return;
			let e = this.y < ro ? -10 : this.y > innerHeight - ro ? 10 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller;
			if (t) {
				let e = t.getBoundingClientRect();
				t.scrollBy(this.x < e.left + ro ? -10 : this.x > e.right - ro ? 10 : 0, this.y < e.top + ro ? -10 : this.y > e.bottom - ro ? 10 : 0);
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
		super.connectedCallback(), eo.add(this), this.bind(), typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(this.refresh), this.resize.observe(this)), window.addEventListener("resize", this.refresh), window.addEventListener("scroll", this.refresh, {
			capture: !0,
			passive: !0
		});
	}
	disconnectedCallback() {
		this.release(), eo.delete(this), this.stop?.(), this.stop = null, this.resize?.disconnect(), window.removeEventListener("resize", this.refresh), window.removeEventListener("scroll", this.refresh, !0), cancelAnimationFrame(this.raf), this.raf = 0, clearTimeout(this.noticeTimer), this.notice = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("links") && e.get("links") !== void 0 && this.bind(), e.has("group") && this.refresh();
	}
	bind() {
		this.stop?.(), this.stop = null;
		let e = this.links?.trim();
		e && (this.stop = T(e, (e) => {
			this.list = Ga(e), this.refresh();
		}));
	}
	mine() {
		return [...$a].filter((e) => e.group === this.group && e.jackId);
	}
	colorOf(e, t) {
		return e.color || Ua(t?.color) || Ja(e.from);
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
				d: Za(i(r.center()), i(s.center()), r.side, s.side),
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
			d: Za(a(i), a(r), t.fixed.side, this.aim && !n ? this.aim.side : ""),
			color: o ? Ua(o.color) || Ja(o.jackId) : "var(--sc-primary, #2563eb)",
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
		return qa(this.list.filter((e) => (e.from !== t.fixed.jackId || e.to !== t.moved) && (r.multiple || e.to !== r.jackId)), Ka(n.jackId), Ka(r.jackId)) ? this.loopLabel : "";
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
		let t = Qa(this.mine().filter((t) => t.kind === e.seek && t !== e.fixed).map((e) => ({
			jack: e,
			...e.center()
		})).filter((e) => Math.hypot(e.x - this.x, e.y - this.y) < 60 && no(e.jack, e)), this.x, this.y)?.jack ?? null;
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
E([f({ type: String })], X.prototype, "group", void 0), E([f({ type: String })], X.prototype, "links", void 0), E([f({ type: String })], X.prototype, "target", void 0), E([f({ type: Boolean })], X.prototype, "acyclic", void 0), E([f({ type: Boolean })], X.prototype, "flow", void 0), E([f({
	type: String,
	attribute: "loop-label"
})], X.prototype, "loopLabel", void 0), E([f({
	type: String,
	attribute: "signal-label"
})], X.prototype, "signalLabel", void 0), E([f({
	type: String,
	attribute: "blocked-label"
})], X.prototype, "blockedLabel", void 0), E([m()], X.prototype, "wires", void 0), E([m()], X.prototype, "loose", void 0), E([m()], X.prototype, "notice", void 0), X = E([d("sonic-cables")], X);
// src/shared/concorde-compat.ts
var io = Symbol.for("creative-stack.compat.if"), ao = Symbol.for("creative-stack.compat.value"), oo = Symbol("sonicValueFormat"), so = Symbol.for("creative-stack.compat.props");
function co(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function lo(e, t) {
	let n = co(e, t.key);
	return t.equals === "" ? t.not === "" ? t.gt === "" ? t.lt === "" ? !!n : Number(n) < Number(t.lt) : Number(n) > Number(t.gt) : String(n) !== t.not : String(n) === t.equals;
}
var uo = [
	"dataprovider",
	"key",
	"equals",
	"not",
	"truthy",
	"gt",
	"lt"
], fo = /* @__PURE__ */ new WeakMap();
function po(e) {
	return {
		key: e.getAttribute("key") ?? "",
		equals: e.getAttribute("equals") ?? "",
		not: e.getAttribute("not") ?? "",
		truthy: e.hasAttribute("truthy"),
		gt: e.getAttribute("gt") ?? "",
		lt: e.getAttribute("lt") ?? ""
	};
}
function mo(e) {
	return e.getAttribute("dataProvider") || C.getAncestorAttributeValue(e, "dataProvider") || null;
}
function ho(e) {
	let t = fo.get(e);
	t || (t = {
		rule: null,
		publisher: null,
		update: () => {
			let t = fo.get(e);
			t?.rule && t.publisher && t.last !== null && lo(t.publisher.get(), t.rule) === t.last || e.requestUpdate();
		},
		observer: null,
		last: null
	}, fo.set(e, t)), go(t), t.last = null;
	let n = po(e), r = n.key !== "" || n.truthy || n.equals !== "" || n.not !== "" || n.gt !== "" || n.lt !== "" ? mo(e) : null;
	if (r) {
		let e = Bi(r);
		t.rule = n, t.publisher = e, e.onAssign(t.update, !1), e.onInternalMutation(t.update);
	} else t.rule = null;
	!t.observer && typeof MutationObserver < "u" && (t.observer = new MutationObserver(() => {
		ho(e), e.requestUpdate();
	}), t.observer.observe(e, {
		attributes: !0,
		attributeFilter: uo
	}));
}
function go(e) {
	e.publisher &&= (e.publisher.offAssign(e.update), e.publisher.offInternalMutation(e.update), null);
}
function _o(e) {
	let t = fo.get(e);
	t && (go(t), t.observer?.disconnect(), t.observer = null);
}
var vo = /* @__PURE__ */ new WeakSet();
function yo(e) {
	vo.has(e) || (vo.add(e), e.addController({
		hostConnected: () => ho(e),
		hostDisconnected: () => _o(e)
	}));
}
function bo(e) {
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, io)) return;
	t[io] = !0;
	let n = t.render;
	t.render = function() {
		yo(this);
		let e = fo.get(this);
		if (!e?.rule || !e.publisher) return n.call(this);
		let t = lo(e.publisher.get(), e.rule);
		return e.last = t, t ? c`<slot></slot>` : l;
	};
}
function xo(e, t) {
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
function So(e) {
	if (typeof e != "string") return !1;
	let t = e.trim().charAt(0);
	if (t !== "{" && t !== "[") return !1;
	try {
		return JSON.parse(e), !1;
	} catch {
		return !0;
	}
}
function Co(e, t) {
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
function wo(e) {
	let t = Co(e.prototype, "props");
	if (!t?.desc.set) return;
	let { owner: n, desc: r } = t, i = n;
	if (Object.prototype.hasOwnProperty.call(i, so)) return;
	i[so] = !0;
	let a = r.set;
	Object.defineProperty(n, "props", {
		...r,
		set(e) {
			So(e) ? e != this._props && (this._props = e, this.publisher && this.publisher.get() != e && this.publisher.set(e), this.requestUpdate()) : a.call(this, e);
		}
	});
}
function To(e) {
	wo(e);
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, ao)) return;
	t[ao] = !0, Object.prototype.hasOwnProperty.call(t, "format") || Object.defineProperty(t, "format", {
		configurable: !0,
		get() {
			return this[oo] ?? this.getAttribute("format") ?? "";
		},
		set(e) {
			let t = e == null ? void 0 : String(e);
			t !== this[oo] && (this[oo] = t, this.requestUpdate());
		}
	});
	let n = t.render;
	t.render = function() {
		let e = this.getAttribute("format") ?? this[oo] ?? "", t = this.props;
		return !e || typeof t == "object" || t === void 0 ? n.call(this) : c`${xo(t, e)}<slot name="prefix"></slot><slot></slot
      ><slot name="suffix"></slot>`;
	};
}
function Eo(e, t, n) {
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
function Do(e) {
	let t = e.prototype, n = t._handleClosePop;
	if (!n || t.__sonicNestedPop) return;
	t.__sonicNestedPop = !0;
	let r = (t) => {
		let n = e.pops;
		if (!n) return;
		let r = t.composedPath();
		for (let e of [...n]) e.open && Eo(e, r, t.type) && e.hide?.();
	};
	t._handleClosePop = r, e.pops && e.pops.size > 0 && typeof document < "u" && (document.removeEventListener("pointerdown", n), document.removeEventListener("click", n), document.addEventListener("pointerdown", r), document.addEventListener("click", r));
}
var Oo = Symbol.for("creative-stack.compat.states"), ko = Symbol("guardedStateAssign");
function Ao(e, t) {
	if (e === t) return !0;
	let n = (e) => e == null || typeof e != "object" && typeof e != "function";
	return !n(e) || !n(t) || e == null || t == null ? !1 : String(e) === String(t);
}
function jo(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return /new Date\(\)[\s\S]{0,4}\.getTime\(\)|Date\.now\(\)/.test(t);
}
var Mo = /* @__PURE__ */ new WeakMap(), No = 0;
function Po(e) {
	let t = Mo.get(e);
	return t === void 0 && (t = ++No, Mo.set(e, t)), t;
}
function Fo(e) {
	let t = e.onStateAssign;
	if (typeof t != "function" || t[ko]) return;
	let n = ((n) => {
		Ao(e.state, n) || t(n);
	});
	n[ko] = !0, e.onStateAssign = n;
	let r = e.statePublisher;
	e.statePath && r && e.isConnected && (r.offAssign(t), r.onAssign(n, !1));
}
function Io() {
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
	return c`${re(n, (e) => Po(e) + "" + r, (t) => {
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
function Lo(e) {
	let t = e.prototype;
	Object.prototype.hasOwnProperty.call(t, Oo) || (t[Oo] = !0, jo(t.render) && (t.render = function() {
		return Fo(this), Io.call(this);
	}));
}
var Ro = Symbol.for("creative-stack.compat.fill");
function zo(e, t, n) {
	if (typeof e[t] == "function" && typeof n != "function") return !0;
	for (let n = e; n; n = Object.getPrototypeOf(n)) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e) return !!e.get && !e.set;
	}
	return !1;
}
function Bo(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return t.includes("_templateFillListeners_") && !/["']function["']/.test(t);
}
function Vo(e) {
	let t = e;
	return !t || typeof t != "object" ? !1 : Object.prototype.hasOwnProperty.call(t, Ro) ? !0 : !Bo(t.startTemplateFilling) || !Bo(t._publishTemplateFilling_) ? !1 : (t[Ro] = !0, t.startTemplateFilling = function(e) {
		if (this._templateFillListeners_.add(e), typeof this._value_ != "object") return;
		let t = this._value_;
		for (let n in t) {
			let r = n, i = t[n];
			e.propertyMap && e.propertyMap[n] && (r = e.propertyMap[n]), zo(e, r, i) || e[n] !== void 0 && e[n] !== i && (e[r] = i);
		}
	}, t._publishTemplateFilling_ = function(e, t) {
		this._templateFillListeners_.forEach((n) => {
			let r = Object.getOwnPropertyDescriptor(n, e);
			if (r && !r.set && !r.writable) return;
			let i = n.propertyMap && n.propertyMap[e] ? n.propertyMap[e] : e;
			zo(n, i, t) || n[i] !== void 0 && n[i] !== t && (n[i] = t);
		});
	}, !0);
}
var Ho = Symbol.for("creative-stack.compat.subscriber");
function Uo(e) {
	let t = e.prototype;
	if (typeof t.startPublisher != "function" || Object.prototype.hasOwnProperty.call(t, Ho)) return;
	t[Ho] = !0;
	let n = t.startPublisher;
	t.startPublisher = function() {
		return this.publisher && typeof this.publisher == "object" && Vo(Object.getPrototypeOf(this.publisher)), n.call(this);
	};
}
var Wo = [
	"sonic-subscriber",
	"sonic-value",
	"sonic-states",
	"sonic-list",
	"sonic-if"
], Go = s`
  @media (prefers-reduced-motion: no-preference) {
    progress::-webkit-progress-value {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
    progress::-moz-progress-bar {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
  }
`;
function Ko(e) {
	return (Array.isArray(e) ? e.flat(Infinity) : [e]).some((e) => {
		if (e === Go) return !0;
		let t = "";
		try {
			t = typeof e?.cssText == "string" ? e.cssText : typeof CSSStyleSheet < "u" && e instanceof CSSStyleSheet ? [...e.cssRules].map((e) => e.cssText).join("\n") : "";
		} catch {}
		return /(-webkit-progress-value|-moz-progress-bar)[^{]*\{[^}]*transition/.test(t);
	});
}
var qo = Symbol.for("creative-stack.compat.progress");
function Jo(e, t = "sonic-progress") {
	let n = e;
	if (!Object.prototype.hasOwnProperty.call(n, qo) && (n[qo] = !0, Array.isArray(n.elementStyles) && !Ko(n.elementStyles) && (n.elementStyles.push(Go), typeof document < "u" && typeof document.querySelectorAll == "function"))) for (let e of document.querySelectorAll(t)) {
		let t = e.shadowRoot, n = Go.styleSheet;
		if (t) {
			if (n && "adoptedStyleSheets" in t) t.adoptedStyleSheets.includes(n) || (t.adoptedStyleSheets = [...t.adoptedStyleSheets, n]);
			else if (!t.querySelector("style[data-progress-transition]")) {
				let e = document.createElement("style");
				e.setAttribute("data-progress-transition", ""), e.textContent = Go.cssText, t.append(e);
			}
		}
	}
}
var Yo = !1;
function Xo() {
	if (Yo || typeof customElements > "u") return;
	Yo = !0;
	let e = customElements.get("sonic-if");
	e ? bo(e) : customElements.whenDefined("sonic-if").then((e) => bo(e));
	let t = customElements.get("sonic-value");
	t ? To(t) : customElements.whenDefined("sonic-value").then((e) => To(e));
	let n = customElements.get("sonic-pop");
	n ? Do(n) : customElements.whenDefined("sonic-pop").then((e) => Do(e)), Vo(g.prototype);
	for (let e of Wo) {
		let t = customElements.get(e);
		t ? Uo(t) : customElements.whenDefined(e).then((e) => Uo(e));
	}
	let r = customElements.get("sonic-states");
	r ? Lo(r) : customElements.whenDefined("sonic-states").then((e) => Lo(e));
	let i = customElements.get("sonic-progress");
	i ? Jo(i) : customElements.whenDefined("sonic-progress").then((e) => Jo(e));
}
Xo();
// src/addons/device/clipboard.ts
var Zo = "sonic-clipboard", Qo = 1e4, $o = 52428800, es = 2e4;
function ts(e) {
	if (!e) return null;
	for (let t of Array.from(e.files ?? [])) if (t.type.startsWith("image/")) return t;
	for (let t of Array.from(e.items ?? [])) if (t.kind === "file" && t.type.startsWith("image/")) {
		let e = t.getAsFile();
		if (e) return e;
	}
	return null;
}
async function ns(e) {
	try {
		let t = await createImageBitmap(e), n = {
			width: t.width,
			height: t.height
		};
		return t.close?.(), n.width > 0 && n.height > 0 ? n : null;
	} catch {
		return null;
	}
}
async function rs(e) {
	if (e.type === "image/png") return e;
	let t = await createImageBitmap(e), n = document.createElement("canvas");
	return n.width = t.width, n.height = t.height, n.getContext("2d")?.drawImage(t, 0, 0), t.close?.(), new Promise((e, t) => n.toBlob((n) => n ? e(n) : t(/* @__PURE__ */ Error("encodage PNG impossible")), "image/png"));
}
var Z = class extends O {
	constructor(...e) {
		super(...e), this.text = "", this.paste = !1, this.refProvider = "", this.target = "", this.actionType = "paste", this.payload = "", this.fileFrom = "", this.wait = !1, this.ref = null, this.fileUrl = null, this.fileSeen = void 0, this.waiter = null, this.unsubFile = null, this.feature = "clipboard-write", this.defaultCommand = "copy", this.state = {
			status: "idle",
			error: null,
			supported: !1,
			allowed: "unknown",
			active: !1,
			copied: 0,
			text: null,
			images: 0,
			image: null,
			imagesCopied: 0
		}, this.onPaste = (e) => {
			if (!this.paste) return;
			let t = ts(e.clipboardData);
			t && (e.preventDefault(), this.receive(t));
		};
	}
	commands() {
		return {
			copy: (e) => this.fileFrom && typeof e.text != "string" ? this.copyImage() : this.copy(typeof e.text == "string" ? e.text : void 0),
			read: () => this.read(),
			readImage: () => this.readImage(),
			copyImage: () => this.copyImage()
		};
	}
	connectedCallback() {
		super.connectedCallback();
		let e = typeof navigator < "u" && !!navigator.clipboard;
		this.patch({
			supported: e,
			status: e ? "idle" : "unsupported",
			allowed: D(this.feature)
		}), document.addEventListener("paste", this.onPaste);
	}
	disconnectedCallback() {
		document.removeEventListener("paste", this.onPaste), this.unsubFile?.(), this.unsubFile = null, this.waiter?.reject(/* @__PURE__ */ Error("composant retiré")), this.waiter = null, Fe([this.ref?.url ?? ""]), this.ref = null, super.disconnectedCallback();
	}
	updated(e) {
		super.updated(e), e.has("fileFrom") && (this.unsubFile?.(), this.fileSeen = void 0, this.fileUrl = null, this.unsubFile = this.fileFrom ? T(this.fileFrom, (e) => {
			let t = e, n = t && typeof t.url == "string" && /^blob:/.test(t.url) ? t.url : null, r = this.fileSeen === void 0, i = n !== this.fileSeen;
			this.fileSeen = n, this.fileUrl = n, n && i && !r && this.waiter && (this.waiter.resolve(n), this.waiter = null);
		}) : null);
	}
	async receive(e) {
		if (e.size > $o) return this.patch({
			status: "error",
			error: "image trop volumineuse"
		}), !1;
		let t = await ns(e);
		if (!t) return this.patch({
			status: "error",
			error: "image illisible"
		}), !1;
		let n = e.type || "image/png", r = {
			url: URL.createObjectURL(e),
			blob: e,
			mime: n,
			width: t.width,
			height: t.height
		};
		Fe([this.ref?.url ?? ""]), this.ref = r;
		let i = {
			mime: n,
			size: e.size,
			width: t.width,
			height: t.height
		};
		return this.patch({
			status: "idle",
			error: null,
			images: this.state.images + 1,
			image: i
		}), this.refProvider && y(this.refProvider, { ...r }), this.emit("sonic-clipboard-image", i), this.target.trim() && A(this.target.trim(), {
			type: (this.actionType || "paste").trim(),
			payload: {
				...is(this.payload),
				image: i
			}
		}), !0;
	}
	async readImage() {
		if (!navigator.clipboard?.read) return this.patch({
			status: "unsupported",
			error: "lecture d'image du presse-papiers non disponible ici"
		}), !1;
		try {
			for (let e of await navigator.clipboard.read()) {
				let t = e.types.find((e) => e.startsWith("image/"));
				if (t) return await this.receive(await e.getType(t));
			}
			return this.patch({
				status: "error",
				error: "pas d'image dans le presse-papiers"
			}), !1;
		} catch (e) {
			return this.fail(e, "lecture du presse-papiers"), !1;
		}
	}
	async copyImage() {
		let e = globalThis.ClipboardItem;
		if (!navigator.clipboard?.write || typeof e != "function") return this.patch({
			status: "unsupported",
			error: "copie d'image non disponible dans ce navigateur"
		}), !1;
		let t;
		if (this.wait) this.waiter?.reject(/* @__PURE__ */ Error("remplacé")), t = new Promise((e, t) => {
			this.waiter = {
				resolve: e,
				reject: t
			}, setTimeout(() => t(/* @__PURE__ */ Error("aucune image produite")), es);
		}), t.catch(() => void 0);
		else if (this.fileUrl) t = Promise.resolve(this.fileUrl);
		else return this.patch({
			status: "error",
			error: "rien à copier : aucune image dans file-from"
		}), !1;
		let n = t.then(async (e) => rs(await (await fetch(e)).blob()));
		n.catch(() => void 0), this.patch({
			status: "requesting",
			error: null
		});
		try {
			let t;
			try {
				t = new e({ "image/png": n });
			} catch {
				t = new e({ "image/png": await n });
			}
			return await navigator.clipboard.write([t]), this.patch({
				status: "idle",
				error: null,
				imagesCopied: this.state.imagesCopied + 1
			}), this.emit("sonic-clipboard-copied", { kind: "image" }), !0;
		} catch (e) {
			return this.fail(e, "copie de l'image"), !1;
		}
	}
	async copy(e) {
		let t = String(e ?? this.text ?? "");
		if (!navigator.clipboard?.writeText) return this.patch({
			status: "unsupported",
			error: "presse-papiers non disponible (page non sécurisée ?)",
			supported: !1
		}), !1;
		try {
			return await navigator.clipboard.writeText(t), this.patch({
				status: "idle",
				error: null,
				copied: this.state.copied + 1
			}), !0;
		} catch (e) {
			return this.fail(e, "copie"), !1;
		}
	}
	async read() {
		if (!navigator.clipboard?.readText) return this.patch({
			status: "unsupported",
			error: "lecture du presse-papiers non disponible ici"
		}), !1;
		try {
			let e = await navigator.clipboard.readText();
			return this.patch({
				status: "idle",
				error: null,
				text: e.slice(0, Qo)
			}), !0;
		} catch (e) {
			return this.fail(e, "lecture du presse-papiers"), !1;
		}
	}
};
E([f({ type: String })], Z.prototype, "text", void 0), E([f({ type: Boolean })], Z.prototype, "paste", void 0), E([f({
	type: String,
	attribute: "ref-provider"
})], Z.prototype, "refProvider", void 0), E([f({ type: String })], Z.prototype, "target", void 0), E([f({
	type: String,
	attribute: "action-type"
})], Z.prototype, "actionType", void 0), E([f({ type: String })], Z.prototype, "payload", void 0), E([f({
	type: String,
	attribute: "file-from"
})], Z.prototype, "fileFrom", void 0), E([f({ type: Boolean })], Z.prototype, "wait", void 0), Z = E([d(Zo)], Z);
function is(e) {
	if (!e?.trim()) return {};
	try {
		let t = JSON.parse(e);
		return t && typeof t == "object" && !Array.isArray(t) ? t : {};
	} catch {
		return {};
	}
}
function as(e) {
	let t = (e || "").toLowerCase().split(";")[0].trim(), n = /^image\/(jpeg|png|webp|gif|avif|bmp)$/.exec(t);
	return n ? n[1] === "jpeg" ? "jpg" : n[1] : t === "image/svg+xml" ? "svg" : /^audio\/(wav|wave|x-wav)$/.test(t) ? "wav" : t === "audio/mpeg" ? "mp3" : /mp4/.test(t) ? t.startsWith("audio") ? "m4a" : "mp4" : /ogg/.test(t) ? "ogg" : /webm/.test(t) ? "webm" : t === "application/json" ? "json" : t === "application/pdf" ? "pdf" : t === "application/zip" || t === "application/x-zip-compressed" ? "zip" : t === "model/gltf-binary" ? "glb" : t === "model/stl" || t === "application/sla" ? "stl" : t === "model/3mf" ? "3mf" : t === "text/plain" ? "txt" : t === "text/csv" ? "csv" : t === "text/markdown" ? "md" : t === "text/x-gcode" ? "gcode" : t === "text/x-glsl" ? "glsl" : t === "application/x-onnx" ? "onnx" : t ? "bin" : "webm";
}
// src/addons/device/share.ts
var os = "sonic-share", ss = 2e4, cs = 3e4;
function ls(e) {
	if (typeof navigator > "u" || typeof navigator.share != "function" || typeof navigator.canShare != "function" || typeof File > "u") return !1;
	try {
		return navigator.canShare({ files: [new File([""], `x.${as(e)}`, { type: e })] });
	} catch {
		return !1;
	}
}
function us(e) {
	let t = e.trim();
	if (!t) return null;
	try {
		let e = new URL(t, typeof location < "u" ? location.href : void 0);
		return e.protocol === "https:" || e.protocol === "http:" ? e.href : null;
	} catch {
		return null;
	}
}
var Q = class extends O {
	constructor(...e) {
		super(...e), this.title = "", this.text = "", this.url = "", this.fallback = "copy", this.fileFrom = "", this.filename = "creation", this.wait = !1, this.fileRef = null, this.file = null, this.fileSeen = void 0, this.pendingUntil = 0, this.readyUntil = 0, this.unsubFile = null, this.feature = "web-share", this.defaultCommand = "share", this.state = {
			status: "idle",
			error: null,
			supported: !1,
			allowed: "unknown",
			active: !1,
			canShare: !1,
			shared: 0,
			cancelled: 0,
			via: null,
			canShareFiles: !1,
			ready: !1
		};
	}
	commands() {
		let e = (e) => typeof e == "string" ? e : void 0;
		return { share: (t) => this.share({
			title: e(t.title),
			text: e(t.text),
			url: e(t.url)
		}) };
	}
	connectedCallback() {
		super.connectedCallback();
		let e = typeof navigator < "u" && typeof navigator.share == "function", t = typeof navigator < "u" && !!navigator.clipboard?.writeText && this.fallback === "copy", n = e || t;
		this.patch({
			canShare: e,
			supported: n,
			canShareFiles: ls("image/png"),
			status: n ? "idle" : "unsupported",
			allowed: D(this.feature)
		});
	}
	disconnectedCallback() {
		this.unsubFile?.(), this.unsubFile = null, super.disconnectedCallback();
	}
	updated(e) {
		super.updated(e), e.has("fileFrom") && this.listenFile();
	}
	listenFile() {
		this.unsubFile?.(), this.fileSeen = void 0, this.unsubFile = this.fileFrom ? T(this.fileFrom, (e) => {
			let t = e;
			this.fileRef = t && typeof t.url == "string" && /^blob:/.test(t.url) ? {
				url: t.url,
				mime: String(t.mime ?? "")
			} : null;
			let n = this.fileRef?.url ?? null, r = this.fileSeen === void 0, i = n !== this.fileSeen;
			if (this.fileSeen = n, !this.fileRef) {
				this.file = null;
				return;
			}
			i && (this.file = null);
			let a = this.fileRef;
			this.prepare(a).then((e) => {
				if (!e || this.fileRef?.url !== a.url || (this.state.canShareFiles !== ls(e.type) && this.patch({ canShareFiles: ls(e.type) }), !this.wait || r || !i || Date.now() >= this.pendingUntil)) return;
				this.pendingUntil = 0;
				let t = navigator.userActivation;
				t && !t.isActive ? this.markReady() : this.shareFile({}, !0);
			});
		}) : null;
	}
	async prepare(e) {
		if (this.file && this.fileRef?.url === e.url) return this.file;
		try {
			let t = await (await fetch(e.url)).blob(), n = e.mime || t.type || "application/octet-stream", r = `${(this.filename || "creation").replace(/[^\w.-]+/g, "-")}.${as(n)}`, i = new File([t], r, { type: n });
			return this.fileRef?.url === e.url && (this.file = i), i;
		} catch {
			return null;
		}
	}
	markReady() {
		this.readyUntil = Date.now() + cs, this.patch({
			ready: !0,
			status: "idle",
			error: null
		});
	}
	async share(e = {}) {
		if (this.fileFrom) return this.shareFile(e);
		let t = e.title ?? this.title, n = e.text ?? this.text, r = e.url ?? this.url, i;
		if (r) {
			let e = us(r);
			if (!e) return this.patch({
				status: "error",
				error: "partage refusé : seule une URL http(s) est acceptée"
			}), !1;
			i = e;
		}
		if (!t && !n && !i) return this.patch({
			status: "error",
			error: "rien à partager (title, text ou url)"
		}), !1;
		let a = {};
		if (t && (a.title = t), n && (a.text = n), i && (a.url = i), typeof navigator.share == "function" && (typeof navigator.canShare != "function" || navigator.canShare(a))) try {
			return await navigator.share(a), this.patch({
				status: "idle",
				error: null,
				shared: this.state.shared + 1,
				via: "share"
			}), !0;
		} catch (e) {
			if (e?.name === "AbortError") return this.patch({
				status: "idle",
				error: null,
				cancelled: this.state.cancelled + 1
			}), !1;
			if (this.fallback !== "copy" || !navigator.clipboard?.writeText) return this.fail(e, "partage"), !1;
		}
		if (this.fallback === "copy" && navigator.clipboard?.writeText) try {
			return await navigator.clipboard.writeText([n, i].filter(Boolean).join(" ") || t), this.patch({
				status: "idle",
				error: null,
				shared: this.state.shared + 1,
				via: "clipboard"
			}), !0;
		} catch (e) {
			return this.fail(e, "partage"), !1;
		}
		return this.patch({
			status: "unsupported",
			error: "partage non disponible dans ce navigateur"
		}), !1;
	}
	async shareFile(e, t = !1) {
		let n = this.state.ready && Date.now() < this.readyUntil;
		if (this.wait && !n && !t) return this.pendingUntil = Date.now() + ss, this.state.ready && this.patch({ ready: !1 }), this.patch({
			status: "requesting",
			error: null
		}), !0;
		let r = this.file;
		if (!r) return this.patch({
			status: "error",
			error: "rien à partager : aucun fichier prêt dans file-from",
			ready: !1
		}), !1;
		let i = { files: [r] }, a = e.title ?? this.title, o = e.text ?? this.text;
		a && (i.title = a), o && (i.text = o);
		let s = e.url ?? this.url;
		if (s) {
			let e = us(s);
			e && (i.url = e);
		}
		if (typeof navigator.share != "function" || typeof navigator.canShare != "function" || !navigator.canShare(i)) return this.patch({
			status: "unsupported",
			error: "partage de ce fichier non disponible dans ce navigateur",
			ready: !1,
			canShareFiles: !1
		}), !1;
		this.patch({
			ready: !1,
			active: !0
		});
		try {
			return await navigator.share(i), this.patch({
				status: "idle",
				error: null,
				active: !1,
				shared: this.state.shared + 1,
				via: "share"
			}), !0;
		} catch (e) {
			let t = e?.name;
			return t === "AbortError" ? (this.patch({
				status: "idle",
				error: null,
				active: !1,
				cancelled: this.state.cancelled + 1
			}), !1) : t === "NotAllowedError" && this.wait ? (this.patch({ active: !1 }), this.markReady(), !1) : (this.fail(e, "partage"), !1);
		}
	}
};
E([f({ type: String })], Q.prototype, "title", void 0), E([f({ type: String })], Q.prototype, "text", void 0), E([f({ type: String })], Q.prototype, "url", void 0), E([f({ type: String })], Q.prototype, "fallback", void 0), E([f({
	type: String,
	attribute: "file-from"
})], Q.prototype, "fileFrom", void 0), E([f({ type: String })], Q.prototype, "filename", void 0), E([f({ type: Boolean })], Q.prototype, "wait", void 0), Q = E([d(os)], Q);
// src/addons/device/vibrate.ts
var ds = "sonic-vibrate", fs = 20, ps = 5e3;
function ms(e) {
	let t = [];
	return typeof e == "number" ? t = [e] : typeof e == "string" ? t = e.split(/[\s,;]+/).filter(Boolean) : Array.isArray(e) && (t = e), t.slice(0, fs).map((e) => Number(e)).filter((e) => Number.isFinite(e)).map((e) => Math.min(ps, Math.max(0, Math.round(e))));
}
var hs = class extends O {
	constructor(...e) {
		super(...e), this.pattern = "200", this.feature = "vibrate", this.defaultCommand = "vibrate", this.state = {
			status: "idle",
			error: null,
			supported: !1,
			allowed: "unknown",
			active: !1,
			count: 0
		}, this.endTimer = null;
	}
	commands() {
		return {
			vibrate: (e) => this.vibrate(e.pattern),
			stop: () => this.stop()
		};
	}
	connectedCallback() {
		super.connectedCallback();
		let e = typeof navigator < "u" && typeof navigator.vibrate == "function";
		this.patch({
			supported: e,
			status: e ? "idle" : "unsupported",
			allowed: D(this.feature)
		});
	}
	disconnectedCallback() {
		this.endTimer && clearTimeout(this.endTimer), this.endTimer = null, this.state.active && navigator.vibrate?.(0), super.disconnectedCallback();
	}
	vibrate(e) {
		if (typeof navigator > "u" || typeof navigator.vibrate != "function") return this.patch({
			status: "unsupported",
			error: "vibration non disponible sur cet appareil",
			supported: !1
		}), !1;
		let t = ms(e ?? this.pattern);
		if (!t.length) return this.patch({
			status: "error",
			error: "motif de vibration invalide"
		}), !1;
		if (!navigator.vibrate(t)) return this.patch({
			status: "denied",
			error: "vibration refusée : geste récent requis ou interdit par la page hôte",
			active: !1
		}), !1;
		this.endTimer && clearTimeout(this.endTimer);
		let n = t.reduce((e, t) => e + t, 0);
		return this.endTimer = setTimeout(() => {
			this.endTimer = null, this.patch({
				active: !1,
				status: "idle"
			});
		}, n), this.patch({
			status: "ready",
			error: null,
			active: !0,
			count: this.state.count + 1
		}), !0;
	}
	stop() {
		return this.endTimer && clearTimeout(this.endTimer), this.endTimer = null, navigator.vibrate?.(0), this.patch({
			active: !1,
			status: this.state.supported ? "idle" : "unsupported",
			error: null
		}), !0;
	}
};
E([f({ type: String })], hs.prototype, "pattern", void 0), hs = E([d(ds)], hs);
// src/addons/device/page-state.ts
var gs = "sonic-page-state", _s = {
	reducedMotion: "(prefers-reduced-motion: reduce)",
	dark: "(prefers-color-scheme: dark)",
	touch: "(pointer: coarse)",
	hover: "(hover: hover)"
}, vs = class extends O {
	constructor(...e) {
		super(...e), this.feature = null, this.state = {
			status: "ready",
			error: null,
			supported: !0,
			allowed: !0,
			active: !0,
			visible: !0,
			focused: !0,
			online: !0,
			width: 0,
			height: 0,
			dpr: 1,
			reducedMotion: !1,
			colorScheme: "light",
			touch: !1,
			hover: !0
		}, this.mqls = [], this.read = (e) => {
			let t = document.visibilityState !== "hidden";
			this.patch({
				visible: t,
				active: t,
				focused: typeof document.hasFocus != "function" || document.hasFocus(),
				online: typeof navigator.onLine != "boolean" || navigator.onLine,
				width: window.innerWidth,
				height: window.innerHeight,
				dpr: Math.round((window.devicePixelRatio || 1) * 100) / 100,
				reducedMotion: this.media(_s.reducedMotion, !1),
				colorScheme: this.media(_s.dark, !1) ? "dark" : "light",
				touch: this.media(_s.touch, !1),
				hover: this.media(_s.hover, !0)
			}, e === !0 || document.visibilityState === "hidden" || !this.state.visible);
		};
	}
	commands() {
		return {};
	}
	connectedCallback() {
		if (super.connectedCallback(), document.addEventListener("visibilitychange", this.read), window.addEventListener("focus", this.read), window.addEventListener("blur", this.read), window.addEventListener("online", this.read), window.addEventListener("offline", this.read), window.addEventListener("resize", this.read), typeof window.matchMedia == "function") for (let e of Object.values(_s)) {
			let t = window.matchMedia(e);
			t.addEventListener?.("change", this.read), this.mqls.push({
				mql: t,
				handler: this.read
			});
		}
		this.read(!0);
	}
	disconnectedCallback() {
		document.removeEventListener("visibilitychange", this.read), window.removeEventListener("focus", this.read), window.removeEventListener("blur", this.read), window.removeEventListener("online", this.read), window.removeEventListener("offline", this.read), window.removeEventListener("resize", this.read);
		for (let { mql: e, handler: t } of this.mqls) e.removeEventListener?.("change", t);
		this.mqls = [], super.disconnectedCallback();
	}
	media(e, t) {
		return typeof window.matchMedia == "function" ? window.matchMedia(e).matches : t;
	}
};
vs = E([d(gs)], vs);
// src/addons/device/perf.ts
var ys = "sonic-perf", bs = 200;
function xs(e, t) {
	if (!e.length || t <= 0) return {
		fps: 0,
		p95: 0,
		fmax: 0,
		jank: 0
	};
	let n = [...e].sort((e, t) => e - t), r = n[Math.min(n.length - 1, Math.floor(n.length * .95))];
	return {
		fps: Math.round(e.length * 1e4 / t) / 10,
		p95: Math.round(r),
		fmax: Math.round(n[n.length - 1]),
		jank: e.filter((e) => e > 50).length
	};
}
function Ss(e, t = bs) {
	if (!e || typeof e != "object" || Array.isArray(e)) return "";
	let n = [];
	for (let [t, r] of Object.entries(e)) (typeof r == "string" || typeof r == "number" || typeof r == "boolean") && n.push(`${t}=${String(r).replace(/[,\s]+/g, "_")}`);
	return n.join(",").slice(0, t);
}
function Cs(e, t = bs) {
	let n = [], r = 0;
	for (let [i, a] of [...e].sort((e, t) => t[1].sum - e[1].sum)) {
		let e = `${i}:${Math.round(a.sum)}/${a.n}/${Math.round(a.max * 10) / 10}`;
		if (r + e.length + +!!n.length > t) break;
		n.push(e), r += e.length + +(n.length > 1);
	}
	return n.join(" ");
}
function ws() {
	try {
		let e = document.createElement("canvas").getContext("webgl2") ?? document.createElement("canvas").getContext("webgl");
		if (!e) return "nogl";
		let t = e.getExtension("WEBGL_debug_renderer_info"), n = String(e.getParameter(t ? t.UNMASKED_RENDERER_WEBGL : e.RENDERER) ?? "");
		return e.getExtension("WEBGL_lose_context")?.loseContext(), n.slice(0, 60);
	} catch {
		return "?";
	}
}
function Ts() {
	let e = navigator;
	return [
		ws(),
		`dpr${Math.round((window.devicePixelRatio || 1) * 100) / 100}`,
		`${screen.width}x${screen.height}`,
		`c${e.hardwareConcurrency ?? "?"}`,
		`m${e.deviceMemory ?? "?"}`,
		e.userAgent.replace(/Mozilla\/5\.0 /, "")
	].join("|").slice(0, bs);
}
var Es = class extends O {
	constructor(...e) {
		super(...e), this.feature = null, this.state = {
			status: "ready",
			error: null,
			supported: !0,
			allowed: !0,
			active: !0,
			sample: null,
			outbox: []
		}, this.interval = 10, this.keep = 20, this.context = "", this.release = null, this.raf = 0, this.timer = null, this.observers = [], this.frames = [], this.lastFrame = 0, this.windowStart = 0, this.visibleMs = 0, this.visibleSince = 0, this.longMs = null, this.inpMs = null, this.seq = 0, this.runId = Math.random().toString(36).slice(2, 8), this.dev = "", this.onVisibility = () => {
			let e = performance.now();
			document.visibilityState === "hidden" ? (this.visibleSince && (this.visibleMs += e - this.visibleSince), this.visibleSince = 0) : (this.visibleSince = e, this.lastFrame = 0);
		}, this.onFrame = (e) => {
			this.lastFrame && this.frames.push(e - this.lastFrame), this.lastFrame = e, this.raf = requestAnimationFrame(this.onFrame);
		};
	}
	commands() {
		return {};
	}
	connectedCallback() {
		super.connectedCallback(), this.release = Yr(), this.dev = Ts(), this.observe("longtask", (e) => this.longMs = (this.longMs ?? 0) + e.duration), this.observe("event", (e) => this.inpMs = Math.max(this.inpMs ?? 0, e.duration), { durationThreshold: 16 }), document.addEventListener("visibilitychange", this.onVisibility), this.startWindow(), this.raf = requestAnimationFrame(this.onFrame), this.timer = setInterval(() => this.sampleNow(), Math.min(300, Math.max(2, this.interval || 10)) * 1e3);
	}
	disconnectedCallback() {
		cancelAnimationFrame(this.raf), this.timer && clearInterval(this.timer), this.timer = null;
		for (let e of this.observers) e.disconnect();
		this.observers = [], document.removeEventListener("visibilitychange", this.onVisibility), this.release?.(), this.release = null, super.disconnectedCallback();
	}
	observe(e, t, n = {}) {
		if (typeof PerformanceObserver < "u" && PerformanceObserver.supportedEntryTypes?.includes(e)) try {
			let r = new PerformanceObserver((e) => e.getEntries().forEach(t));
			r.observe({
				type: e,
				buffered: !1,
				...n
			}), this.observers.push(r), e === "longtask" && (this.longMs = 0), e === "event" && (this.inpMs = 0);
		} catch {}
	}
	startWindow() {
		let e = performance.now();
		this.frames = [], this.lastFrame = 0, this.windowStart = e, this.visibleMs = 0, this.visibleSince = document.visibilityState === "hidden" ? 0 : e, this.longMs !== null && (this.longMs = 0), this.inpMs !== null && (this.inpMs = 0), Xr();
	}
	sampleNow() {
		let e = performance.now(), t = this.visibleMs + (this.visibleSince ? e - this.visibleSince : 0), n = e - this.windowStart, r = Xr(), i = this.frames, a = this.longMs, o = this.inpMs;
		if (this.startWindow(), t < 1e3) return null;
		let s = performance.memory, c = {
			run: this.runId,
			up: Math.round(e / 1e3),
			vis: Math.round(t / n * 100) / 100,
			...xs(i, t),
			long: a === null ? -1 : Math.round(a),
			inp: o === null ? -1 : Math.round(o),
			heap: s ? Math.round(s.usedJSHeapSize / 1048576) : -1,
			marks: Cs(r),
			dev: this.dev,
			ctx: this.context.trim() ? Ss(v(this.context.trim())) : ""
		}, l = Math.min(100, Math.max(1, this.keep || 20));
		return this.patch({
			sample: c,
			outbox: [...this.state.outbox, {
				id: `${this.runId}-${++this.seq}`,
				data: c
			}].slice(-l)
		}), c;
	}
};
E([f({ type: Number })], Es.prototype, "interval", void 0), E([f({ type: Number })], Es.prototype, "keep", void 0), E([f({ type: String })], Es.prototype, "context", void 0), Es = E([d(ys)], Es);
// src/addons/device/capabilities.ts
var Ds = "sonic-capabilities", Os = [
	"fullscreen",
	"pointerLock",
	"wakeLock",
	"gamepad",
	"midi",
	"orientation",
	"clipboard",
	"share",
	"vibrate",
	"camera",
	"microphone",
	"audio",
	"screen",
	"bluetooth",
	"serial",
	"nfc",
	"hid",
	"usb",
	"xr",
	"speechSynthesis",
	"speechRecognition"
], ks = {
	fullscreen: {
		policy: "fullscreen",
		query: null
	},
	pointerLock: {
		policy: null,
		query: null
	},
	wakeLock: {
		policy: "screen-wake-lock",
		query: "screen-wake-lock"
	},
	gamepad: {
		policy: "gamepad",
		query: null
	},
	midi: {
		policy: "midi",
		query: "midi"
	},
	orientation: {
		policy: "gyroscope",
		query: "gyroscope"
	},
	clipboard: {
		policy: "clipboard-write",
		query: "clipboard-write"
	},
	share: {
		policy: "web-share",
		query: null
	},
	vibrate: {
		policy: "vibrate",
		query: null
	},
	camera: {
		policy: "camera",
		query: "camera"
	},
	microphone: {
		policy: "microphone",
		query: "microphone"
	},
	audio: {
		policy: null,
		query: null
	},
	screen: {
		policy: "display-capture",
		query: null
	},
	bluetooth: {
		policy: "bluetooth",
		query: null
	},
	serial: {
		policy: "serial",
		query: null
	},
	nfc: {
		policy: null,
		query: "nfc"
	},
	hid: {
		policy: "hid",
		query: null
	},
	usb: {
		policy: "usb",
		query: null
	},
	xr: {
		policy: "xr-spatial-tracking",
		query: null
	},
	speechSynthesis: {
		policy: null,
		query: null
	},
	speechRecognition: {
		policy: "microphone",
		query: "microphone"
	}
};
function As() {
	let e = typeof navigator < "u" ? navigator : {}, t = typeof document < "u" ? document : {}, n = typeof window < "u" ? window : {};
	return {
		fullscreen: !!(t.fullscreenEnabled ?? t.webkitFullscreenEnabled),
		pointerLock: typeof Element < "u" && "requestPointerLock" in Element.prototype,
		wakeLock: "wakeLock" in e,
		gamepad: typeof e.getGamepads == "function",
		midi: typeof e.requestMIDIAccess == "function",
		orientation: typeof screen < "u" && !!screen.orientation || n.DeviceOrientationEvent !== void 0,
		clipboard: !!e.clipboard,
		share: typeof e.share == "function",
		vibrate: typeof e.vibrate == "function",
		camera: !!e.mediaDevices?.getUserMedia,
		microphone: !!e.mediaDevices?.getUserMedia,
		audio: n.AudioContext !== void 0 || n.webkitAudioContext !== void 0,
		screen: !!e.mediaDevices?.getDisplayMedia,
		bluetooth: !!e.bluetooth,
		serial: !!e.serial,
		nfc: n.NDEFReader !== void 0,
		hid: !!e.hid,
		usb: !!e.usb,
		xr: !!e.xr,
		speechSynthesis: n.speechSynthesis !== void 0,
		speechRecognition: n.SpeechRecognition !== void 0 || n.webkitSpeechRecognition !== void 0
	};
}
var js = class extends O {
	constructor(...e) {
		super(...e), this.feature = null, this.state = Ms(), this.watched = [], this.token = 0;
	}
	commands() {
		return { refresh: () => this.refresh() };
	}
	connectedCallback() {
		super.connectedCallback(), this.refresh();
	}
	disconnectedCallback() {
		this.unwatch(), this.token++, super.disconnectedCallback();
	}
	async refresh() {
		let e = ++this.token, t = As(), n = Ms();
		for (let e of Os) n[e] = {
			supported: t[e],
			allowed: D(ks[e].policy),
			permission: ks[e].query ? "unknown" : "n/a"
		};
		n.embedded = typeof window < "u" && window.self !== window.top, n.secureContext = typeof window < "u" && window.isSecureContext !== !1, this.state = n, this.publish(!0);
		let r = typeof navigator < "u" ? navigator.permissions : void 0;
		if (r?.query) {
			this.unwatch();
			let i = await Promise.all(Os.filter((e) => ks[e].query && t[e]).map(async (e) => {
				try {
					return {
						key: e,
						status: await r.query({ name: ks[e].query })
					};
				} catch {
					return null;
				}
			}));
			if (e !== this.token) return !0;
			let a = {};
			for (let e of i) {
				if (!e) continue;
				a[e.key] = {
					...n[e.key],
					permission: e.status.state
				};
				let t = () => void this.refresh();
				e.status.addEventListener?.("change", t), this.watched.push({
					status: e.status,
					handler: t
				});
			}
			this.state = {
				...this.state,
				...a
			}, this.publish(!0);
		}
		return !0;
	}
	unwatch() {
		for (let { status: e, handler: t } of this.watched) e.removeEventListener?.("change", t);
		this.watched = [];
	}
};
js = E([d(Ds)], js);
function Ms() {
	let e = {
		supported: !1,
		allowed: "unknown",
		permission: "n/a"
	};
	return {
		status: "ready",
		error: null,
		supported: !0,
		allowed: !0,
		active: !0,
		embedded: !1,
		secureContext: !0,
		...Object.fromEntries(Os.map((t) => [t, { ...e }]))
	};
}
// src/addons/device/nfc.ts
var Ns = "sonic-nfc", Ps = 16, Fs = 1e4, Is = 32768, Ls = 8192;
function Rs() {
	return {
		status: "idle",
		error: null,
		supported: !1,
		allowed: "unknown",
		active: !1,
		scanning: !1,
		writing: !1,
		serial: null,
		records: [],
		count: 0,
		lastWrite: null
	};
}
function zs(e) {
	if (typeof e != "string" || !e.trim() || e.length > 2048) return null;
	try {
		let t = new URL(e.trim());
		return t.protocol === "https:" || t.protocol === "http:" ? t.href : null;
	} catch {
		return null;
	}
}
var Bs = (e) => typeof e == "string" && /^application\/(?:[\w.+-]+\+)?json(?:\s*;.*)?$/i.test(e.trim());
function Vs(e, t = "utf-8") {
	if (e) try {
		let n = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
		return new TextDecoder(t || "utf-8").decode(n);
	} catch {
		return;
	}
}
function Hs(e) {
	let t = {
		recordType: String(e.recordType ?? ""),
		mediaType: e.mediaType ?? null
	}, n = e.data?.byteLength ?? 0;
	if (t.recordType === "text") {
		let n = Vs(e.data, e.encoding ?? "utf-8");
		n !== void 0 && (t.text = n.slice(0, Fs));
	} else if (t.recordType === "url" || t.recordType === "absolute-url") {
		let r = zs(Vs(e.data));
		r ? t.url = r : t.size = n;
	} else if (t.recordType === "mime" && Bs(e.mediaType) && n <= Is) try {
		t.json = JSON.parse(Vs(e.data) ?? "");
	} catch {
		t.size = n;
	}
	else t.size = n;
	return t;
}
function Us(e) {
	let t;
	if (typeof e.text == "string") t = [{
		recordType: "text",
		data: e.text
	}];
	else if (e.url !== void 0) t = [{
		recordType: "url",
		data: e.url
	}];
	else if (Array.isArray(e.records)) t = e.records;
	else return "write : donner text, url ou records";
	if (!t.length) return "write : aucun enregistrement";
	if (t.length > Ps) return `write : ${Ps} enregistrements au plus`;
	let n = [], r = 0;
	for (let e of t) {
		if (!e || typeof e != "object") return "write : enregistrement invalide";
		let t = e;
		if (t.recordType === "text") {
			if (typeof t.data != "string") return "write : un enregistrement text attend data en chaîne";
			n.push({
				recordType: "text",
				data: t.data
			}), r += new TextEncoder().encode(t.data).length;
		} else if (t.recordType === "url") {
			let e = zs(t.data);
			if (!e) return "write : url http ou https attendue";
			n.push({
				recordType: "url",
				data: e
			}), r += e.length;
		} else if (t.recordType === "mime") {
			let e = typeof t.mediaType == "string" ? t.mediaType : "application/json";
			if (!Bs(e)) return "write : seul le type mime application/json est accepté";
			let i;
			try {
				i = JSON.stringify(t.data);
			} catch {
				i = void 0;
			}
			if (i === void 0) return "write : data d'un enregistrement mime doit être une valeur JSON";
			let a = new TextEncoder().encode(i);
			n.push({
				recordType: "mime",
				mediaType: e,
				data: a
			}), r += a.length;
		} else return "write : recordType text, url ou mime seulement";
	}
	return r > Ls ? `write : message trop long (${Ls} octets au plus ; un tag courant en contient bien moins)` : n;
}
var Ws = class extends O {
	constructor(...e) {
		super(...e), this.target = "", this.allowLock = !1, this.noOverwrite = !1, this.feature = null, this.defaultCommand = "scan", this.state = Rs(), this.reader = null, this.scanAbort = null, this.writeAbort = null, this.onReading = (e) => {
			let t = e, n = (t.message?.records ?? []).slice(0, Ps).map(Hs), r = typeof t.serialNumber == "string" && t.serialNumber ? t.serialNumber.slice(0, 64) : null;
			this.patch({
				serial: r,
				records: n,
				count: this.state.count + 1,
				error: null,
				status: "ready"
			});
			let i = this.target.trim();
			i && A(i, {
				type: "nfc:read",
				payload: {
					serial: r,
					records: JSON.parse(JSON.stringify(n))
				}
			}), this.emit("sonic-nfc-read", {
				serial: r,
				records: n
			});
		}, this.onReadingError = () => {
			this.patch({
				error: "tag NFC illisible (format non NDEF ?), réessayer",
				status: "ready"
			});
		};
	}
	commands() {
		return {
			scan: () => this.scan(),
			stop: () => this.stop(),
			write: (e) => this.write(e),
			makeReadOnly: () => this.makeReadOnly()
		};
	}
	ctor() {
		let e = typeof window < "u" ? window.NDEFReader : void 0;
		return typeof e == "function" ? e : null;
	}
	connectedCallback() {
		super.connectedCallback();
		let e = !!this.ctor();
		this.patch({
			supported: e,
			status: e ? "idle" : "unsupported",
			allowed: "unknown"
		});
	}
	disconnectedCallback() {
		this.scanAbort?.abort(), this.writeAbort?.abort(), this.scanAbort = this.writeAbort = null, this.detach(), super.disconnectedCallback();
	}
	unsupported() {
		let e = typeof window > "u" || window.isSecureContext !== !1;
		return this.patch({
			status: "unsupported",
			supported: !!this.ctor(),
			error: e ? "NFC non disponible : Chrome sous Android seulement" : "NFC : page en HTTPS requise"
		}), !1;
	}
	getReader() {
		if (this.reader) return this.reader;
		let e = this.ctor();
		if (!e) return null;
		let t = new e();
		return t.addEventListener("reading", this.onReading), t.addEventListener("readingerror", this.onReadingError), this.reader = t, t;
	}
	detach() {
		this.reader?.removeEventListener("reading", this.onReading), this.reader?.removeEventListener("readingerror", this.onReadingError), this.reader = null;
	}
	nfcFail(e, t) {
		(e?.name ?? "") === "NotReadableError" ? this.patch({
			status: "error",
			error: `${t} : NFC désactivé dans les réglages du téléphone`,
			scanning: !1,
			writing: !1,
			active: !1
		}) : (this.fail(e, t), this.patch({
			scanning: !1,
			writing: !1
		}));
	}
	async scan() {
		if (this.state.scanning) return !0;
		let e = this.getReader();
		if (!e) return this.unsupported();
		let t = new AbortController();
		this.scanAbort = t, this.patch({
			status: "requesting",
			error: null
		});
		try {
			await e.scan({ signal: t.signal });
		} catch (e) {
			return this.scanAbort === t && (this.scanAbort = null), e?.name === "AbortError" || this.nfcFail(e, "lecture NFC"), !1;
		}
		return t.signal.aborted || !this.isConnected ? !1 : (this.patch({
			status: "ready",
			error: null,
			active: !0,
			scanning: !0
		}), !0);
	}
	async stop() {
		return this.scanAbort?.abort(), this.writeAbort?.abort(), this.scanAbort = this.writeAbort = null, this.patch({
			scanning: !1,
			writing: !1,
			active: !1,
			status: this.state.supported ? "idle" : "unsupported"
		}), !0;
	}
	async write(e) {
		let t = this.getReader();
		if (!t) return this.unsupported();
		let n = Us(e);
		if (typeof n == "string") return this.patch({
			status: "error",
			error: n
		}), !1;
		this.writeAbort?.abort();
		let r = new AbortController();
		this.writeAbort = r, this.patch({
			writing: !0,
			error: null,
			status: this.state.scanning ? "ready" : "requesting"
		});
		try {
			await t.write({ records: n }, {
				overwrite: !this.noOverwrite,
				signal: r.signal
			});
		} catch (e) {
			return this.writeAbort === r && (this.writeAbort = null, e?.name === "AbortError" ? (this.patch({
				writing: !1,
				status: this.state.scanning ? "ready" : "idle"
			}), !1) : (this.nfcFail(e, "écriture NFC"), !1));
		}
		return this.writeAbort === r && (this.writeAbort = null), this.patch({
			writing: !1,
			error: null,
			status: "ready",
			lastWrite: {
				records: n.length,
				at: Date.now()
			}
		}), !0;
	}
	async makeReadOnly() {
		if (!this.allowLock) return this.patch({
			status: "error",
			error: "verrouillage du tag refusé : irréversible, ajouter l'attribut allow-lock pour l'autoriser"
		}), !1;
		let e = this.getReader();
		if (!e) return this.unsupported();
		if (typeof e.makeReadOnly != "function") return this.patch({
			status: "unsupported",
			error: "verrouillage du tag non disponible dans ce navigateur"
		}), !1;
		this.patch({
			writing: !0,
			error: null
		});
		try {
			await e.makeReadOnly();
		} catch (e) {
			return this.nfcFail(e, "verrouillage NFC"), !1;
		}
		return this.patch({
			writing: !1,
			status: "ready"
		}), !0;
	}
};
E([f({ type: String })], Ws.prototype, "target", void 0), E([f({
	type: Boolean,
	attribute: "allow-lock"
})], Ws.prototype, "allowLock", void 0), E([f({
	type: Boolean,
	attribute: "no-overwrite"
})], Ws.prototype, "noOverwrite", void 0), Ws = E([d(Ns)], Ws);
// src/shared/pipe/bytes.ts
function Gs(e) {
	let t = e.replace(/0x/gi, "").replace(/[\s,:;-]+/g, "");
	if (!t.length || t.length % 2 || /[^0-9a-f]/i.test(t)) return null;
	let n = new Uint8Array(t.length / 2);
	for (let e = 0; e < n.length; e++) n[e] = parseInt(t.slice(e * 2, e * 2 + 2), 16);
	return n;
}
function Ks(e, t) {
	let n = null;
	return typeof e.hex == "string" ? n = Gs(e.hex) : Array.isArray(e.bytes) ? e.bytes.every((e) => Number.isInteger(e) && e >= 0 && e <= 255) && (n = Uint8Array.from(e.bytes)) : typeof e.text == "string" && (n = new TextEncoder().encode(e.text)), n && n.length > 0 && n.length <= t ? n : null;
}
// src/addons/device/hid.ts
var qs = "sonic-hid", Js = 4096, Ys = 1024, Xs = 64, Zs = 16, Qs = (e) => {
	let t = typeof e == "string" ? /^(0x)?[0-9a-f]{1,4}$/i.test(e.trim()) ? parseInt(e.trim().replace(/^0x/i, ""), 16) : NaN : typeof e == "number" ? e : NaN;
	return Number.isInteger(t) && t >= 0 && t <= 65535 ? t : null;
}, $s = (e) => {
	let t = typeof e == "number" ? e : typeof e == "string" && /^\d{1,3}$/.test(e.trim()) ? Number(e) : NaN;
	return Number.isInteger(t) && t >= 0 && t <= 255 ? t : null;
}, ec = (e) => typeof e == "number" ? e.toString(16).padStart(4, "0") : "";
function tc(e, t) {
	if (!e.trim()) return [];
	let n;
	try {
		n = JSON.parse(e);
	} catch {
		return "filters : JSON invalide";
	}
	let r = Object.keys(t).join(", ");
	if (!Array.isArray(n)) return `filters : tableau de {${r}} attendu`;
	if (n.length > Zs) return `filters : ${Zs} filtres au plus`;
	let i = [];
	for (let e of n) {
		if (!e || typeof e != "object" || Array.isArray(e)) return `filters : tableau de {${r}} attendu`;
		let n = {};
		for (let [i, a] of Object.entries(e)) {
			let e = t[i];
			if (!e || !Object.prototype.hasOwnProperty.call(t, i)) return `filters : clé inconnue ${i} (attendu : ${r})`;
			let o = e === 16 ? Qs(a) : $s(a);
			if (o === null) return `filters : ${i} invalide (${e === 16 ? "0 à ffff, hexadécimal en chaîne ou nombre" : "0 à 255"})`;
			n[i] = o;
		}
		if (!Object.keys(n).length) return "filters : filtre vide (omettre filters pour tout lister)";
		i.push(n);
	}
	return i;
}
function nc(e, t) {
	return !t.length || t.some((t) => Object.entries(t).every(([t, n]) => e[t] === n));
}
function $(e, t, n) {
	return typeof e == "number" && Number.isInteger(e) && e >= t && e <= n ? e : null;
}
var rc = {
	vendorId: 16,
	productId: 16,
	usagePage: 16,
	usage: 16
}, ic = [
	"",
	"gamepad-generic",
	"buttons"
];
function ac() {
	return {
		status: "idle",
		error: null,
		supported: !1,
		allowed: "unknown",
		active: !1,
		device: null,
		last: null,
		reports: [],
		feature: null,
		count: 0
	};
}
var oc = (e, t) => e ? Array.from(new Uint8Array(e.buffer, e.byteOffset, Math.min(e.byteLength, t))) : [];
function sc(e, t) {
	if (e === "buttons") {
		let e = t[0] ?? 0;
		return { buttons: Array.from({ length: 8 }, (t, n) => (e >> n & 1) == 1) };
	}
	return {};
}
var cc = class extends O {
	constructor(...e) {
		super(...e), this.filters = "", this.autoReconnect = !1, this.keep = 16, this.profile = "", this.target = "", this.feature = "hid", this.defaultCommand = "connect", this.state = ac(), this.device = null, this.wanted = !1, this.lastAction = 0, this.pendingAction = null, this.actionTimer = null, this.onInput = (e) => {
			let t = e, n = oc(t.data, Ys), r = {
				reportId: t.reportId ?? 0,
				bytes: n,
				at: Date.now(),
				...sc(this.profile, n)
			}, i = Math.max(0, Math.min(Xs, Math.floor(Number(this.keep) || 0))), a = i ? [...this.state.reports, r].slice(-i) : [];
			this.patch({
				last: r,
				reports: a,
				count: this.state.count + 1
			}, !1), this.queueAction(r);
		}, this.onUnplugged = (e) => {
			let t = e.device;
			this.device && t === this.device && this.release().then(() => {
				this.patch({
					active: !1,
					device: null,
					status: "idle",
					error: this.wanted && this.autoReconnect ? null : "appareil HID débranché"
				}), this.emit("sonic-hid-disconnect", { wanted: !1 });
			});
		}, this.onPlugged = () => {
			this.wanted && this.autoReconnect && !this.device && this.isConnected && this.reopenGranted();
		};
	}
	commands() {
		return {
			connect: (e) => this.connect(e.pick === !0),
			close: () => this.close(),
			sendReport: (e) => this.send(e, !1),
			sendFeatureReport: (e) => this.send(e, !0),
			receiveFeatureReport: (e) => this.receiveFeature(e),
			forget: () => this.forget()
		};
	}
	api() {
		let e = typeof navigator < "u" ? navigator.hid : void 0;
		return e && typeof e.requestDevice == "function" ? e : null;
	}
	connectedCallback() {
		super.connectedCallback();
		let e = this.api();
		this.patch({
			supported: !!e,
			status: e ? "idle" : "unsupported",
			allowed: D(this.feature)
		}), e?.addEventListener("connect", this.onPlugged), e?.addEventListener("disconnect", this.onUnplugged), e && this.autoReconnect && (this.wanted = !0, this.reopenGranted());
	}
	disconnectedCallback() {
		this.wanted = !1;
		let e = this.api();
		e?.removeEventListener("connect", this.onPlugged), e?.removeEventListener("disconnect", this.onUnplugged), this.actionTimer && clearTimeout(this.actionTimer), this.actionTimer = null, this.release(), super.disconnectedCallback();
	}
	plan() {
		return ic.includes(this.profile) ? tc(this.filters, rc) : `profile inconnu : ${this.profile} (gamepad-generic ou buttons)`;
	}
	fits(e, t) {
		return !t.length || (e.collections?.length ? e.collections : [{}]).some((n) => nc({
			vendorId: e.vendorId,
			productId: e.productId,
			usagePage: n.usagePage,
			usage: n.usage
		}, t));
	}
	async reopenGranted() {
		let e = this.api(), t = this.plan();
		if (!e || typeof t == "string") return !1;
		try {
			let n = (await e.getDevices()).filter((e) => this.fits(e, t));
			return n.length !== 1 || !this.wanted || this.device ? !1 : this.open(n[0]);
		} catch {
			return !1;
		}
	}
	async connect(e = !1) {
		let t = this.api();
		if (!t) return this.patch({
			status: "unsupported",
			supported: !1,
			error: "WebHID non disponible dans ce navigateur (Chrome ou Edge sur ordinateur, en HTTPS)"
		}), !1;
		if (this.device) return !0;
		if (this.state.status === "requesting") return !1;
		let n = this.plan();
		if (typeof n == "string") return this.patch({
			status: "error",
			error: n
		}), !1;
		this.wanted = !0, this.patch({
			status: "requesting",
			error: null
		});
		let r;
		try {
			if (!e) {
				let e = (await t.getDevices()).filter((e) => this.fits(e, n));
				e.length === 1 && (r = e[0]);
			}
			r ??= (await t.requestDevice({ filters: n }))[0];
		} catch (e) {
			return this.fail(e, "HID"), !1;
		}
		return r ? this.isConnected ? this.open(r) : !1 : (this.patch({
			status: "idle",
			error: null
		}), !1);
	}
	async open(e) {
		try {
			e.opened || await e.open();
		} catch (e) {
			let t = e?.name ?? "";
			return t === "InvalidStateError" || t === "NotAllowedError" ? this.patch({
				status: "error",
				active: !1,
				error: "ouverture de l'appareil HID impossible : déjà utilisé, ou protégé par le système"
			}) : this.fail(e, "HID"), !1;
		}
		if (!this.isConnected) return e.close().catch(() => void 0), !1;
		this.device = e, e.addEventListener("inputreport", this.onInput);
		let t = (e.collections ?? []).slice(0, 16).map((e) => ({
			usagePage: e.usagePage ?? 0,
			usage: e.usage ?? 0
		}));
		return this.patch({
			status: "ready",
			error: null,
			active: !0,
			count: 0,
			last: null,
			reports: [],
			device: {
				productName: String(e.productName ?? "").slice(0, 128),
				vendorId: ec(e.vendorId),
				productId: ec(e.productId),
				collections: t
			}
		}), this.emit("sonic-hid-connect", { device: this.state.device }), !0;
	}
	async release() {
		let e = this.device;
		this.device = null, e?.removeEventListener("inputreport", this.onInput);
		try {
			e?.opened && await e.close();
		} catch {}
	}
	async close() {
		this.wanted = !1;
		let e = !!this.device;
		return await this.release(), this.patch({
			active: !1,
			device: null,
			status: this.state.supported ? "idle" : "unsupported",
			error: null
		}), e && this.emit("sonic-hid-disconnect", { wanted: !0 }), !0;
	}
	async forget() {
		let e = this.device;
		await this.close();
		try {
			await e?.forget?.();
		} catch {}
		return !0;
	}
	async send(e, t) {
		let n = this.device, r = t ? "sendFeatureReport" : "sendReport";
		if (!n) return this.patch({ error: `${r} : aucun appareil HID ouvert` }), !1;
		let i = $(e.reportId ?? 0, 0, 255);
		if (i === null) return this.patch({ error: `${r} : reportId de 0 à 255` }), !1;
		let a = Ks(e, Js);
		if (!a) return this.patch({ error: `${r} : bytes (0 à 255) ou hex attendu, ${Js} octets au plus` }), !1;
		try {
			await (t ? n.sendFeatureReport(i, a) : n.sendReport(i, a));
		} catch (e) {
			return this.patch({ error: `${r} : ${e instanceof Error && e.message ? e.message : "échec de l'envoi"}` }), !1;
		}
		return this.patch({ error: null }), !0;
	}
	async receiveFeature(e) {
		let t = this.device;
		if (!t) return this.patch({ error: "receiveFeatureReport : aucun appareil HID ouvert" }), !1;
		let n = $(e.reportId ?? 0, 0, 255);
		if (n === null) return this.patch({ error: "receiveFeatureReport : reportId de 0 à 255" }), !1;
		try {
			let e = await t.receiveFeatureReport(n);
			return this.patch({
				error: null,
				feature: {
					reportId: n,
					bytes: oc(e, Ys),
					at: Date.now()
				}
			}), !0;
		} catch (e) {
			return this.patch({ error: `receiveFeatureReport : ${e instanceof Error && e.message ? e.message : "échec de la lecture"}` }), !1;
		}
	}
	queueAction(e) {
		if (!this.target.trim()) return;
		let t = 1e3 / Math.max(1, Math.min(60, this.rate)), n = performance.now();
		if (this.pendingAction = e, this.actionTimer) return;
		let r = t - (n - this.lastAction);
		r <= 0 ? this.flushAction() : this.actionTimer = setTimeout(() => this.flushAction(), r);
	}
	flushAction() {
		this.actionTimer = null;
		let e = this.pendingAction;
		this.pendingAction = null;
		let t = this.target.trim();
		e && t && this.isConnected && (this.lastAction = performance.now(), A(t, {
			type: "hid:input",
			payload: {
				...e,
				bytes: [...e.bytes],
				...e.buttons ? { buttons: [...e.buttons] } : {}
			}
		}));
	}
};
E([f({ type: String })], cc.prototype, "filters", void 0), E([f({
	type: Boolean,
	attribute: "auto-reconnect"
})], cc.prototype, "autoReconnect", void 0), E([f({ type: Number })], cc.prototype, "keep", void 0), E([f({ type: String })], cc.prototype, "profile", void 0), E([f({ type: String })], cc.prototype, "target", void 0), cc = E([d(qs)], cc);
// src/addons/device/usb.ts
var lc = "sonic-usb", uc = 65536, dc = 4096, fc = {
	vendorId: 16,
	productId: 16,
	classCode: 8,
	subclassCode: 8,
	protocolCode: 8
}, pc = [
	"standard",
	"class",
	"vendor"
], mc = [
	"device",
	"interface",
	"endpoint",
	"other"
];
function hc() {
	return {
		status: "idle",
		error: null,
		supported: !1,
		allowed: "unknown",
		active: !1,
		device: null,
		claimed: null,
		last: null,
		lastOut: null,
		transfers: 0
	};
}
function gc(e) {
	if (!e || typeof e != "object") return "setup {requestType, recipient, request, value, index} attendu";
	let t = e;
	if (!pc.includes(t.requestType)) return "setup.requestType : standard, class ou vendor";
	if (!mc.includes(t.recipient)) return "setup.recipient : device, interface, endpoint ou other";
	let n = $(t.request, 0, 255), r = $(t.value ?? 0, 0, 65535), i = $(t.index ?? 0, 0, 65535);
	return n === null ? "setup.request : entier de 0 à 255" : r === null || i === null ? "setup.value et setup.index : entiers de 0 à 65535" : {
		requestType: t.requestType,
		recipient: t.recipient,
		request: n,
		value: r,
		index: i
	};
}
var _c = {
	stall: "endpoint bloqué (stall)",
	babble: "l'appareil a envoyé plus que demandé (babble)"
}, vc = class extends O {
	constructor(...e) {
		super(...e), this.filters = "", this.autoReconnect = !1, this.configuration = 1, this.interfaceNumber = 0, this.target = "", this.feature = "usb", this.defaultCommand = "connect", this.state = hc(), this.device = null, this.claimedInterface = null, this.wanted = !1, this.tail = Promise.resolve(), this.onUnplugged = (e) => {
			let t = e.device;
			this.device && t === this.device && (this.device = null, this.claimedInterface = null, this.patch({
				active: !1,
				device: null,
				claimed: null,
				status: "idle",
				error: this.wanted && this.autoReconnect ? null : "appareil USB débranché"
			}), this.emit("sonic-usb-disconnect", { wanted: !1 }));
		}, this.onPlugged = () => {
			this.wanted && this.autoReconnect && !this.device && this.isConnected && this.reopenGranted();
		};
	}
	commands() {
		return {
			connect: (e) => this.connect(e.pick === !0),
			open: () => this.connect(!1),
			close: () => this.close(),
			transferIn: (e) => this.transferIn(e),
			transferOut: (e) => this.transferOut(e),
			controlTransferIn: (e) => this.controlIn(e),
			controlTransferOut: (e) => this.controlOut(e),
			forget: () => this.forget()
		};
	}
	api() {
		let e = typeof navigator < "u" ? navigator.usb : void 0;
		return e && typeof e.requestDevice == "function" ? e : null;
	}
	connectedCallback() {
		super.connectedCallback();
		let e = this.api();
		this.patch({
			supported: !!e,
			status: e ? "idle" : "unsupported",
			allowed: D(this.feature)
		}), e?.addEventListener("connect", this.onPlugged), e?.addEventListener("disconnect", this.onUnplugged), e && this.autoReconnect && (this.wanted = !0, this.reopenGranted());
	}
	disconnectedCallback() {
		this.wanted = !1;
		let e = this.api();
		e?.removeEventListener("connect", this.onPlugged), e?.removeEventListener("disconnect", this.onUnplugged), this.release(), super.disconnectedCallback();
	}
	plan() {
		return $(this.configuration, 1, 255) === null ? "configuration : entier de 1 à 255" : $(this.interfaceNumber, 0, 255) === null ? "interface : entier de 0 à 255" : tc(this.filters, fc);
	}
	fits(e, t) {
		return nc({
			vendorId: e.vendorId,
			productId: e.productId,
			classCode: e.deviceClass,
			subclassCode: e.deviceSubclass,
			protocolCode: e.deviceProtocol
		}, t);
	}
	async reopenGranted() {
		let e = this.api(), t = this.plan();
		if (!e || typeof t == "string") return !1;
		try {
			let n = (await e.getDevices()).filter((e) => this.fits(e, t));
			return n.length !== 1 || !this.wanted || this.device ? !1 : this.open(n[0]);
		} catch {
			return !1;
		}
	}
	async connect(e = !1) {
		let t = this.api();
		if (!t) return this.patch({
			status: "unsupported",
			supported: !1,
			error: "WebUSB non disponible dans ce navigateur (Chrome ou Edge, en HTTPS)"
		}), !1;
		if (this.device) return !0;
		if (this.state.status === "requesting") return !1;
		let n = this.plan();
		if (typeof n == "string") return this.patch({
			status: "error",
			error: n
		}), !1;
		this.wanted = !0, this.patch({
			status: "requesting",
			error: null
		});
		let r = null;
		try {
			if (!e) {
				let e = (await t.getDevices()).filter((e) => this.fits(e, n));
				e.length === 1 && (r = e[0]);
			}
			r ??= await t.requestDevice({ filters: n });
		} catch (e) {
			return e?.name === "NotFoundError" ? (this.patch({
				status: "idle",
				error: null
			}), !1) : (this.fail(e, "USB"), !1);
		}
		return this.isConnected ? this.open(r) : !1;
	}
	async open(e) {
		let t = this.configuration, n = this.interfaceNumber, r = "ouverture";
		try {
			e.opened || await e.open(), r = "configuration", e.configuration?.configurationValue !== t && await e.selectConfiguration(t), r = "interface", await e.claimInterface(n);
		} catch (i) {
			let a = i?.name ?? "", o;
			return o = r === "interface" && (a === "SecurityError" || a === "NetworkError" || a === "InvalidStateError") ? `interface ${n} indisponible : protégée par le navigateur (HID, stockage, audio, vidéo), inexistante, ou déjà prise par un pilote du système` : r === "configuration" ? `configuration ${t} introuvable sur cet appareil` : a === "SecurityError" || a === "NetworkError" ? "ouverture USB impossible : appareil déjà utilisé ou accès refusé par le système (sous Windows : pilote WinUSB ; sous Linux : règle udev)" : "", o ? this.patch({
				status: "error",
				active: !1,
				error: o
			}) : this.fail(i, "USB"), e.close().catch(() => void 0), !1;
		}
		if (!this.isConnected) return e.close().catch(() => void 0), !1;
		this.device = e, this.claimedInterface = n;
		let i = (e) => String(e ?? "").slice(0, 128);
		return this.patch({
			status: "ready",
			error: null,
			active: !0,
			last: null,
			lastOut: null,
			transfers: 0,
			claimed: {
				configuration: t,
				interface: n
			},
			device: {
				productName: i(e.productName),
				manufacturerName: i(e.manufacturerName),
				vendorId: ec(e.vendorId),
				productId: ec(e.productId),
				serialNumber: i(e.serialNumber)
			}
		}), this.emit("sonic-usb-connect", { device: this.state.device }), !0;
	}
	async release() {
		let e = this.device, t = this.claimedInterface;
		if (this.device = null, this.claimedInterface = null, e) {
			try {
				t !== null && await e.releaseInterface(t);
			} catch {}
			try {
				e.opened && await e.close();
			} catch {}
		}
	}
	async close() {
		this.wanted = !1;
		let e = !!this.device;
		return await this.release(), this.patch({
			active: !1,
			device: null,
			claimed: null,
			status: this.state.supported ? "idle" : "unsupported",
			error: null
		}), e && this.emit("sonic-usb-disconnect", { wanted: !0 }), !0;
	}
	async forget() {
		let e = this.device;
		await this.close();
		try {
			await e?.forget?.();
		} catch {}
		return !0;
	}
	serial(e) {
		let t = this.tail.then(e, e);
		return this.tail = t.catch(() => void 0), t;
	}
	refuse(e) {
		return this.patch({ error: e }), !1;
	}
	transferError(e, t) {
		let n = (t?.name ?? "") === "NetworkError" ? "appareil débranché ou transfert interrompu" : t instanceof Error && t.message ? t.message : "échec du transfert";
		return this.refuse(`${e} : ${n}`);
	}
	received(e, t) {
		let n = t.data ?? null, r = n?.byteLength ?? 0, i = n ? Array.from(new Uint8Array(n.buffer, n.byteOffset, Math.min(r, dc))) : [], a = {
			endpoint: e,
			bytes: i,
			length: r,
			truncated: r > dc,
			status: t.status,
			at: Date.now()
		}, o = t.status === "ok";
		this.patch({
			last: a,
			transfers: this.state.transfers + +!!o,
			error: o ? null : `réception : ${_c[t.status] ?? t.status}`
		});
		let s = this.target.trim();
		return s && A(s, {
			type: "usb:in",
			payload: {
				...a,
				bytes: [...i]
			}
		}), o;
	}
	sent(e, t) {
		let n = t.status === "ok";
		return this.patch({
			lastOut: {
				endpoint: e,
				bytesWritten: t.bytesWritten ?? 0,
				status: t.status,
				at: Date.now()
			},
			transfers: this.state.transfers + +!!n,
			error: n ? null : `envoi : ${_c[t.status] ?? t.status}`
		}), n;
	}
	ready(e) {
		return this.device || this.refuse(`${e} : aucun appareil USB ouvert`), this.device;
	}
	async transferIn(e) {
		let t = this.ready("transferIn");
		if (!t) return !1;
		let n = $(e.endpoint, 1, 15), r = $(e.length ?? 64, 1, uc);
		return n === null ? this.refuse("transferIn : endpoint de 1 à 15") : r === null ? this.refuse(`transferIn : length de 1 à ${uc}`) : this.serial(async () => {
			try {
				return this.received(n, await t.transferIn(n, r));
			} catch (e) {
				return this.transferError("transferIn", e);
			}
		});
	}
	async transferOut(e) {
		let t = this.ready("transferOut");
		if (!t) return !1;
		let n = $(e.endpoint, 1, 15);
		if (n === null) return this.refuse("transferOut : endpoint de 1 à 15");
		let r = Ks(e, uc);
		return r ? this.serial(async () => {
			try {
				return this.sent(n, await t.transferOut(n, r));
			} catch (e) {
				return this.transferError("transferOut", e);
			}
		}) : this.refuse(`transferOut : bytes (0 à 255), hex ou text attendu, ${uc} octets au plus`);
	}
	async controlIn(e) {
		let t = this.ready("controlTransferIn");
		if (!t) return !1;
		let n = gc(e.setup);
		if (typeof n == "string") return this.refuse(`controlTransferIn : ${n}`);
		let r = $(e.length ?? 64, 1, uc);
		return r === null ? this.refuse(`controlTransferIn : length de 1 à ${uc}`) : this.serial(async () => {
			try {
				return this.received("control", await t.controlTransferIn(n, r));
			} catch (e) {
				return this.transferError("controlTransferIn", e);
			}
		});
	}
	async controlOut(e) {
		let t = this.ready("controlTransferOut");
		if (!t) return !1;
		let n = gc(e.setup);
		if (typeof n == "string") return this.refuse(`controlTransferOut : ${n}`);
		let r = e.bytes !== void 0 || e.hex !== void 0 || e.text !== void 0, i = r ? Ks(e, uc) : null;
		return r && !i ? this.refuse(`controlTransferOut : bytes (0 à 255), hex ou text attendu, ${uc} octets au plus`) : this.serial(async () => {
			try {
				return this.sent("control", await (i ? t.controlTransferOut(n, i) : t.controlTransferOut(n)));
			} catch (e) {
				return this.transferError("controlTransferOut", e);
			}
		});
	}
};
E([f({ type: String })], vc.prototype, "filters", void 0), E([f({
	type: Boolean,
	attribute: "auto-reconnect"
})], vc.prototype, "autoReconnect", void 0), E([f({ type: Number })], vc.prototype, "configuration", void 0), E([f({
	type: Number,
	attribute: "interface"
})], vc.prototype, "interfaceNumber", void 0), E([f({ type: String })], vc.prototype, "target", void 0), vc = E([d(lc)], vc);
export { Os as CAPABILITY_KEYS, O as DeviceElement, uc as MAX_USB_TRANSFER, js as SonicCapabilities, Z as SonicClipboard, _e as SonicFullscreen, k as SonicGeolocation, cc as SonicHid, Ws as SonicNfc, ke as SonicOrientation, vs as SonicPageState, Es as SonicPerf, ye as SonicPointerLock, Q as SonicShare, vc as SonicUsb, hs as SonicVibrate, xe as SonicWakeLock, Us as buildNfcMessage, gc as cleanSetup, sc as decodeHidReport, Hs as decodeNfcRecord, pe as describeElement, fe as deviceError, Ne as distanceBearing, Ss as formatContext, Cs as formatMarks, xs as frameStats, Pe as nearbyPlaces, tc as parseDeviceFilters, ms as parsePattern, D as policyAllows, zs as safeNfcUrl, us as safeShareUrl };
