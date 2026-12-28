import { LitElement as e, css as t, html as n } from "lit";
import { customElement as r, property as i } from "lit/decorators.js";
import { dp as a, set as o } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/audio/dp.ts
function s(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var c = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function l(e, t) {
	let n = a(e), r = null, i = !1, o = (e) => {
		let n = s(e);
		r = c(n), t(n);
	}, l = () => {
		if (i || typeof n.get != "function") return;
		let e = s(n.get()), a = c(e);
		if (a !== r) {
			r = a, i = !0;
			try {
				t(e);
			} finally {
				i = !1;
			}
		}
	};
	return n.onAssign(o), n.onInternalMutation?.(l), () => {
		n.offAssign(o), n.offInternalMutation?.(l);
	};
}
// src/shared/media/control.ts
var u = class {
	feed(e) {
		let t = typeof e == "number" ? e : Number(e?.n);
		if (!Number.isFinite(t)) return !1;
		let n = this.last;
		return this.last = t, n !== void 0 && t > n;
	}
	reset() {
		this.last = void 0;
	}
}, d = (e, t) => {
	let n = Number(e);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : t;
};
function f(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.duration ?? t.ms), r = t.pad, i = r == null || r === "" ? void 0 : Number(r);
	return {
		duration: Number.isFinite(n) && n > 0 ? Math.min(5e3, Math.round(n)) : 200,
		strong: d(t.strong, .8),
		weak: d(t.weak, .5),
		pad: i !== void 0 && Number.isInteger(i) && i >= 0 ? i : void 0
	};
}
function p(e) {
	let t = e;
	if (!t) return !1;
	let n = t.vibrationActuator;
	return n && typeof n.playEffect == "function" ? !Array.isArray(n.effects) || n.effects.includes("dual-rumble") : typeof t.hapticActuators?.[0]?.pulse == "function";
}
async function m(e, t) {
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
async function h(e) {
	let t = e, n = t.vibrationActuator;
	try {
		n && typeof n.reset == "function" ? await n.reset() : typeof t.hapticActuators?.[0]?.pulse == "function" && await t.hapticActuators[0].pulse(0, 1);
	} catch {}
}
function g(e) {
	return e === void 0 ? "Aucune manette visible : appuyer sur un de ses boutons pour la montrer au navigateur." : `Aucune manette n° ${e} : appuyer sur un de ses boutons pour la montrer au navigateur.`;
}
var _ = class {
	constructor(e) {
		this.onChange = e, this.seq = 0, this.running = 0;
	}
	get active() {
		return this.running > 0;
	}
	async play(e, t) {
		let n = ++this.seq, r = e.map((e) => m(e, t));
		this.running = e.length, this.onChange();
		let i = await Promise.allSettled(r);
		n === this.seq && (this.running = 0, this.onChange());
		let a = i.find((e) => e.status === "rejected");
		if (a) throw a.reason;
	}
	async stop(e) {
		this.seq++, await Promise.all(e.map((e) => h(e))), this.running = 0, this.onChange();
	}
	reset() {
		this.seq++, this.running = 0;
	}
};
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function v(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/controller/controller.ts
var y = "sonic-controller", b = [
	"a",
	"b",
	"x",
	"y",
	"lb",
	"rb",
	"lt",
	"rt",
	"select",
	"start",
	"ls",
	"rs",
	"up",
	"down",
	"left",
	"right",
	"home"
], x = (e) => Math.round(e * 100) / 100;
function S(e, t, n) {
	let r = Math.hypot(e, t);
	if (r < n || r === 0) return [0, 0];
	let i = Math.min(1, (r - n) / (1 - n)) / r;
	return [x(e * i), x(t * i)];
}
var C = class extends e {
	constructor(...e) {
		super(...e), this.store = "", this.keymap = {}, this.release = !1, this.analogAction = "", this.deadzone = .15, this.player = "all", this.rate = 30, this.control = "", this.outDataProvider = "", this.repeat = {}, this.stick4 = !1, this.raf = 0, this.prev = /* @__PURE__ */ new Map(), this.held = /* @__PURE__ */ new Map(), this.lastAnalog = /* @__PURE__ */ new Map(), this.lastAnalogAt = 0, this.lastPublish = 0, this.lastJson = "", this.rumbleTrigger = new u(), this.stopTrigger = new u(), this.rumbles = new _(() => this.patchRumble()), this.unsub = null, this.state = {
			status: "idle",
			count: 0,
			pads: [],
			error: null,
			rumble: {
				supported: !1,
				active: !1
			}
		}, this.scan = () => {
			let e = this.pads().length > 0;
			e && !this.raf && (this.raf = requestAnimationFrame(this.loop)), e || (cancelAnimationFrame(this.raf), this.raf = 0, this.state = {
				...this.state,
				status: "idle",
				count: 0,
				pads: [],
				rumble: {
					supported: !1,
					active: this.rumbles.active
				}
			}, this.publish(!0));
		}, this.loop = () => {
			this.raf = requestAnimationFrame(this.loop), this.poll();
		};
	}
	static {
		this.styles = t`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), typeof navigator > "u" || typeof navigator.getGamepads != "function" ? (this.state = {
			...this.state,
			status: "unsupported",
			count: 0,
			pads: []
		}, this.publish(!0)) : (this.hasUpdated && this.listenControl(), window.addEventListener("gamepadconnected", this.scan), window.addEventListener("gamepaddisconnected", this.scan), this.scan());
	}
	disconnectedCallback() {
		window.removeEventListener("gamepadconnected", this.scan), window.removeEventListener("gamepaddisconnected", this.scan), cancelAnimationFrame(this.raf), this.raf = 0, this.unsub?.(), this.unsub = null, this.rumbles.reset(), super.disconnectedCallback();
	}
	updated(e) {
		e.has("control") && this.listenControl();
	}
	listenControl() {
		this.unsub?.(), this.rumbleTrigger.reset(), this.stopTrigger.reset(), this.unsub = this.control ? l(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e;
			this.stopTrigger.feed(t.stopRumble) && this.stopRumble(), this.rumbleTrigger.feed(t.rumble) && this.rumbleWith(t.rumble);
		}) : null;
	}
	getState() {
		return JSON.parse(JSON.stringify(this.state));
	}
	rumble(e = 200, t = .8, n = .5) {
		this.rumbleWith({
			duration: e,
			strong: t,
			weak: n
		});
	}
	async rumbleWith(e = {}) {
		let t = f(e), n = typeof navigator.getGamepads == "function" ? this.pads() : [], r = t.pad === void 0 ? n : n.filter((e) => e.index === t.pad);
		if (!r.length) return this.rumbleFailed(g(t.pad));
		try {
			return this.state = {
				...this.state,
				error: null
			}, await this.rumbles.play(r, t), !0;
		} catch (e) {
			return this.rumbleFailed(e instanceof Error ? e.message : String(e));
		}
	}
	async stopRumble() {
		await this.rumbles.stop(typeof navigator.getGamepads == "function" ? this.pads() : []);
	}
	rumbleFailed(e) {
		return this.state = {
			...this.state,
			error: e
		}, this.publish(!0), !1;
	}
	patchRumble() {
		this.state = {
			...this.state,
			rumble: {
				...this.state.rumble,
				active: this.rumbles.active
			}
		}, this.publish(!0);
	}
	pads() {
		let e = [...navigator.getGamepads?.() ?? []].filter((e) => !!e && e.connected !== !1);
		if (this.player === "all" || this.player === "") return e.slice(0, 4);
		let t = Number(this.player);
		return e.filter((e) => e.index === t);
	}
	poll() {
		let e = this.pads();
		if (!e.length) {
			this.scan();
			return;
		}
		let t = performance.now(), n = [];
		for (let r of e) {
			let e = (e) => r.buttons[e], i = (t) => e(t) ? Math.max(e(t).value ?? 0, +!!e(t).pressed) : 0, [a, o] = S(r.axes[0] ?? 0, r.axes[1] ?? 0, this.deadzone), [s, c] = S(r.axes[2] ?? 0, r.axes[3] ?? 0, this.deadzone), l = /* @__PURE__ */ new Set();
			b.forEach((t, n) => {
				e(n)?.pressed && l.add(t);
			});
			let u = !this.stick4 || Math.abs(a) >= Math.abs(o), d = !this.stick4 || Math.abs(o) > Math.abs(a);
			u && a < -.5 && l.add("ls-left"), u && a > .5 && l.add("ls-right"), d && o < -.5 && l.add("ls-up"), d && o > .5 && l.add("ls-down");
			let f = {
				index: r.index,
				id: r.id,
				mapping: r.mapping || "",
				lx: a,
				ly: o,
				rx: s,
				ry: c,
				lt: x(i(6)),
				rt: x(i(7)),
				pressed: [...l]
			};
			n.push(f);
			let p = this.prev.get(r.index) ?? /* @__PURE__ */ new Set();
			for (let e of l) {
				let n = `${r.index}:${e}`;
				if (p.has(e)) {
					let i = this.held.get(n), a = this.repeatFor(e);
					i !== void 0 && a && t >= i && (this.fire(e, r.index, !1), this.held.set(n, Math.max(i + a[1], t + Math.min(a[1], 16))));
				} else {
					this.fire(e, r.index, !1);
					let i = this.repeatFor(e);
					i && this.held.set(n, t + i[0]);
				}
			}
			for (let e of p) l.has(e) || (this.held.delete(`${r.index}:${e}`), this.fire(e, r.index, !0));
			if (this.prev.set(r.index, l), this.analogAction && this.store) {
				let e = {
					pad: r.index,
					lx: a,
					ly: o,
					rx: s,
					ry: c,
					lt: f.lt,
					rt: f.rt
				}, n = JSON.stringify(e);
				n !== this.lastAnalog.get(r.index) && t - this.lastAnalogAt >= 1e3 / Math.max(1, Math.min(120, this.rate)) && (this.lastAnalog.set(r.index, n), this.lastAnalogAt = t, this.storeEl()?.dispatchAction({
					type: this.analogAction,
					payload: e
				}));
			}
		}
		this.state = {
			...this.state,
			status: "ready",
			count: n.length,
			pads: n,
			rumble: {
				supported: e.some((e) => p(e)),
				active: this.rumbles.active
			}
		}, this.publish(!1);
	}
	repeatFor(e) {
		let t = this.keymap?.[e];
		if (!t) return null;
		let n = typeof t == "string" ? t : t.type, r = this.repeat;
		if (typeof r == "string") try {
			r = r.trim() ? JSON.parse(r) : {};
		} catch {
			return null;
		}
		let i = r && typeof r == "object" ? r[n] : void 0;
		if (!Array.isArray(i) || i.length < 2) return null;
		let a = Number(i[0]), o = Number(i[1]);
		return !Number.isFinite(a) || !Number.isFinite(o) ? null : [Math.min(5e3, Math.max(0, a)), Math.min(5e3, Math.max(30, o))];
	}
	fire(e, t, n) {
		let r = this.keymap?.[e];
		if (!r || !this.store || n && !this.release) return;
		let i = typeof r == "string" ? {
			type: r,
			payload: void 0
		} : {
			type: r.type,
			payload: r.payload
		}, a = i.payload === void 0 ? { pad: t } : i.payload;
		this.storeEl()?.dispatchAction({
			type: n ? `${i.type}:up` : i.type,
			payload: a
		});
	}
	storeEl() {
		let e = this.store.replace(/^#/, "");
		if (!e) return null;
		let t = this.getRootNode().getElementById?.(e) ?? document.getElementById(e);
		return t && typeof t.dispatchAction == "function" ? t : null;
	}
	publish(e) {
		let t = performance.now();
		if (!e && t - this.lastPublish < 1e3 / Math.max(1, Math.min(60, this.rate))) return;
		let n = JSON.stringify(this.state);
		if (!e && n === this.lastJson) return;
		this.lastPublish = t, this.lastJson = n;
		let r = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		r && o(r, this.getState());
	}
	render() {
		return n``;
	}
};
v([i({ type: String })], C.prototype, "store", void 0), v([i({ type: Object })], C.prototype, "keymap", void 0), v([i({ type: Boolean })], C.prototype, "release", void 0), v([i({
	type: String,
	attribute: "analog-action"
})], C.prototype, "analogAction", void 0), v([i({ type: Number })], C.prototype, "deadzone", void 0), v([i({ type: String })], C.prototype, "player", void 0), v([i({ type: Number })], C.prototype, "rate", void 0), v([i({ type: String })], C.prototype, "control", void 0), v([i({
	type: String,
	attribute: "out-data-provider"
})], C.prototype, "outDataProvider", void 0), v([i({ type: Object })], C.prototype, "repeat", void 0), v([i({
	type: Boolean,
	attribute: "stick-4way"
})], C.prototype, "stick4", void 0), C = v([r(y)], C);
export { b as BUTTONS, C as SonicController, S as deadzone };
