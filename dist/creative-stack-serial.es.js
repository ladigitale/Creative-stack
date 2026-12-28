import { customElement as e, property as t } from "lit/decorators.js";
import { LitElement as n, css as r, html as i } from "lit";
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
};
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function d(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/shared/device/base.ts
function f(e) {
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
function p(e, t) {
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
var m = class extends n {
	constructor(...e) {
		super(...e), this.control = "", this.outDataProvider = "", this.targets = "", this.rate = 30, this.defaultCommand = "toggle", this.triggers = /* @__PURE__ */ new Map(), this.unsubControl = null, this.lastJson = "", this.lastPublish = 0, this.flushTimer = null, this.onClick = (e) => {
			let t = this.targets.split(/\s+/).map((e) => e.replace(/^#/, "")).filter(Boolean);
			if (!t.length) return;
			let n = e.composedPath().find((e) => e instanceof Element && !!e.id && t.includes(e.id));
			n && this.run(this.defaultCommand, this.clickArg(n));
		};
	}
	static {
		this.styles = r`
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
		e.has("control") && (this.unsubControl?.(), this.triggers.clear(), this.unsubControl = this.control ? l(this.control, (e) => this.onControl(e)) : null);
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
		let { status: n, error: r } = p(e, t);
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
		}, i - (r - this.lastPublish)) : (this.lastPublish = r, this.lastJson = n, o(t, this.getState()), this.onPublished());
	}
	onControl(e) {
		if (!e || typeof e != "object") return;
		let t = this.commands();
		for (let n of Object.keys(t)) {
			let t = e[n];
			if (t === void 0) continue;
			let r = this.triggers.get(n);
			r || (r = new u(), this.triggers.set(n, r)), r.feed(t) && this.run(n, t && typeof t == "object" ? t : {});
		}
	}
	clickArg(e) {
		return {};
	}
	render() {
		return i``;
	}
};
d([t({ type: String })], m.prototype, "control", void 0), d([t({
	type: String,
	attribute: "out-data-provider"
})], m.prototype, "outDataProvider", void 0), d([t({
	type: String,
	attribute: "for"
})], m.prototype, "targets", void 0), d([t({ type: Number })], m.prototype, "rate", void 0);
// src/shared/pipe/bytes.ts
function h(e, t = " ") {
	let n = "";
	for (let r = 0; r < e.length; r++) n += (r ? t : "") + (e[r] & 255).toString(16).padStart(2, "0");
	return n;
}
function g(e) {
	let t = e.replace(/0x/gi, "").replace(/[\s,:;-]+/g, "");
	if (!t.length || t.length % 2 || /[^0-9a-f]/i.test(t)) return null;
	let n = new Uint8Array(t.length / 2);
	for (let e = 0; e < n.length; e++) n[e] = parseInt(t.slice(e * 2, e * 2 + 2), 16);
	return n;
}
function _(e, t) {
	let n = null;
	return typeof e.hex == "string" ? n = g(e.hex) : Array.isArray(e.bytes) ? e.bytes.every((e) => Number.isInteger(e) && e >= 0 && e <= 255) && (n = Uint8Array.from(e.bytes)) : typeof e.text == "string" && (n = new TextEncoder().encode(e.text)), n && n.length > 0 && n.length <= t ? n : null;
}
// src/shared/pipe/lines.ts
var v = class {
	constructor(e = 1024) {
		this.maxLength = e, this.pending = "", this.decoder = new TextDecoder("utf-8");
	}
	push(e) {
		this.pending += this.decoder.decode(e, { stream: !0 });
		let t = [];
		for (;;) {
			let e = this.pending.indexOf("\n");
			if (e < 0) break;
			let n = this.pending.slice(0, e).replace(/\r$/, "");
			this.pending = this.pending.slice(e + 1), n && t.push(n.slice(0, this.maxLength));
		}
		for (; this.pending.length > this.maxLength;) t.push(this.pending.slice(0, this.maxLength)), this.pending = this.pending.slice(this.maxLength);
		return t;
	}
	reset() {
		this.pending = "", this.decoder = new TextDecoder("utf-8");
	}
}, y = (e) => new Promise((t) => setTimeout(t, e));
function b(e, t) {
	let n = Math.max(1, Math.floor(t)), r = [];
	for (let t = 0; t < e.length; t += n) r.push(e.subarray(t, Math.min(e.length, t + n)));
	return r;
}
var x = class {
	constructor() {
		this.tail = Promise.resolve(), this.epoch = 0, this.pending = 0;
	}
	run(e) {
		let t = this.epoch;
		this.pending++;
		let n = this.tail.then(async () => {
			try {
				return t === this.epoch ? await e() : null;
			} catch {
				return null;
			} finally {
				this.pending--;
			}
		});
		return this.tail = n, n;
	}
	alive(e) {
		return e === this.epoch;
	}
	token() {
		return this.epoch;
	}
	clear() {
		this.epoch++;
	}
}, S = [{ usbVendorId: 6790 }], C = [{ usbVendorId: 4292 }], w = [{ usbVendorId: 1027 }], T = [{ usbVendorId: 9025 }, { usbVendorId: 10755 }], E = [{ usbVendorId: 12346 }], D = [{ usbVendorId: 1155 }], O = {
	ch340: {
		label: "CH340",
		filters: S,
		baud: 115200
	},
	cp210x: {
		label: "CP210x",
		filters: C,
		baud: 115200
	},
	ftdi: {
		label: "FTDI",
		filters: w,
		baud: 115200
	},
	arduino: {
		label: "Arduino",
		filters: T,
		baud: 115200
	},
	esp32: {
		label: "ESP32",
		filters: [
			...E,
			...C,
			...S
		],
		baud: 115200
	},
	grbl: {
		label: "GRBL",
		filters: [
			...S,
			...C,
			...w,
			...T,
			...E,
			...D
		],
		baud: 115200
	}
};
function k(e) {
	return Object.prototype.hasOwnProperty.call(O, e) ? O[e] : null;
}
var A = (e) => {
	let t = typeof e == "string" ? parseInt(e.replace(/^0x/i, ""), 16) : typeof e == "number" ? e : NaN;
	return Number.isInteger(t) && t >= 0 && t <= 65535 ? t : null;
};
function j(e, t = 16) {
	if (!Array.isArray(e) || e.length > t) return null;
	let n = [];
	for (let t of e) {
		if (!t || typeof t != "object") return null;
		let e = t, r = A(e.usbVendorId ?? e.vendorId);
		if (r === null) return null;
		let i = { usbVendorId: r };
		if (e.usbProductId !== void 0 || e.productId !== void 0) {
			let t = A(e.usbProductId ?? e.productId);
			if (t === null) return null;
			i.usbProductId = t;
		}
		n.push(i);
	}
	return n;
}
function M(e, t) {
	return !t.length || t.some((t) => t.usbVendorId === e.usbVendorId && (t.usbProductId === void 0 || t.usbProductId === e.usbProductId));
}
var N = (e) => typeof e == "number" ? e.toString(16).padStart(4, "0") : "", P = "sonic-serial", F = 4096, I = 1024, L = 64, R = [
	"none",
	"even",
	"odd"
], z = ["none", "hardware"];
function B() {
	return {
		status: "idle",
		error: null,
		supported: !1,
		allowed: "unknown",
		active: !1,
		connected: !1,
		port: null,
		profile: null,
		baud: 0,
		rx: {
			bytes: 0,
			lines: 0
		},
		lastLine: null,
		last: null,
		tx: {
			queued: 0,
			sent: 0,
			n: 0
		},
		reconnecting: !1
	};
}
var V = class extends m {
	constructor(...e) {
		super(...e), this.profile = "", this.filters = "", this.baud = 0, this.dataBits = 8, this.stopBits = 1, this.parity = "none", this.flowControl = "none", this.eol = "lf", this.autoReconnect = !1, this.acceptAll = !1, this.feature = "serial", this.defaultCommand = "connect", this.state = B(), this.port = null, this.reader = null, this.writer = null, this.queue = new x(), this.listeners = /* @__PURE__ */ new Set(), this.splitter = new v(I), this.session = 0, this.wanted = !1, this.lastInfo = null, this.activeProfile = "", this.onUnplugged = (e) => {
			this.port && e.target === this.port && this.lost();
		}, this.onPlugged = () => {
			if (!this.wanted || !this.autoReconnect || this.state.connected || !this.lastInfo || !this.isConnected) return;
			let e = this.lastInfo;
			this.api()?.getPorts().then((t) => {
				let n = t.find((t) => {
					let n = t.getInfo();
					return n.usbVendorId === e.usbVendorId && n.usbProductId === e.usbProductId;
				}), r = this.plan();
				n && typeof r != "string" && !this.state.connected && this.wanted && this.open(n, r);
			}).catch(() => void 0);
		};
	}
	commands() {
		return {
			connect: (e) => this.connect(e.pick === !0),
			disconnect: () => this.disconnect(),
			toggle: () => this.state.connected || this.state.status === "requesting" ? this.disconnect() : this.connect(),
			write: (e) => this.commandWrite(e, !1),
			line: (e) => this.commandWrite(e, !0),
			signals: (e) => this.setSignals(e),
			forget: () => this.forget()
		};
	}
	api() {
		let e = typeof navigator < "u" ? navigator.serial : void 0;
		return e && typeof e.requestPort == "function" ? e : null;
	}
	connectedCallback() {
		super.connectedCallback();
		let e = this.api();
		this.patch({
			supported: !!e,
			status: e ? "idle" : "unsupported",
			allowed: f(this.feature),
			profile: this.profile || null
		}), e?.addEventListener("connect", this.onPlugged), e?.addEventListener("disconnect", this.onUnplugged);
	}
	disconnectedCallback() {
		this.wanted = !1;
		let e = this.api();
		e?.removeEventListener("connect", this.onPlugged), e?.removeEventListener("disconnect", this.onUnplugged), this.closePort(), this.listeners.clear(), super.disconnectedCallback();
	}
	get pipeReady() {
		return this.state.connected && !!this.writer;
	}
	get deviceName() {
		return this.state.port?.name ?? "";
	}
	get pipeProfile() {
		return this.state.connected ? this.activeProfile : "";
	}
	onBytes(e) {
		return this.listeners.add(e), () => this.listeners.delete(e);
	}
	async writeBytes(e, t = {}) {
		let n = this.writer;
		if (!n || !this.state.connected) return !1;
		let r = t.chunkSize && t.chunkSize > 0 ? b(e, t.chunkSize) : [e], i = Math.max(0, t.gapMs ?? 0), a = this.queue.token();
		return this.bumpTx({ queued: this.state.tx.queued + r.length }), await this.queue.run(async () => {
			for (let e = 0; e < r.length; e++) {
				if (!this.queue.alive(a) || this.writer !== n) throw Error("déconnecté");
				await n.write(r[e]), this.bumpTx({
					queued: Math.max(0, this.state.tx.queued - 1),
					sent: this.state.tx.sent + r[e].length
				}), i && e < r.length - 1 && await y(i);
			}
			return !0;
		}) ? (this.bumpTx({ n: this.state.tx.n + 1 }), !0) : (this.bumpTx({ queued: 0 }), !1);
	}
	bumpTx(e) {
		this.patch({ tx: {
			...this.state.tx,
			...e
		} }, !1);
	}
	plan() {
		let e = this.profile ? k(this.profile) : null;
		if (this.profile && !e) return `profil inconnu : ${this.profile}`;
		let t = [...e?.filters ?? []];
		if (this.filters.trim()) {
			let e;
			try {
				e = JSON.parse(this.filters);
			} catch {
				return "filters : JSON invalide";
			}
			let n = j(e);
			if (!n) return "filters : tableau de {usbVendorId, usbProductId} attendu (hexadécimal en chaîne ou nombre)";
			t = t.concat(n);
		}
		if (!t.length && !this.acceptAll) return "aucun filtre : donner profile, filters, ou accept-all";
		let n = Math.round(this.baud > 0 ? this.baud : e?.baud ?? 115200);
		return n >= 300 && n <= 4e6 ? this.dataBits !== 7 && this.dataBits !== 8 ? "data-bits : 7 ou 8" : this.stopBits !== 1 && this.stopBits !== 2 ? "stop-bits : 1 ou 2" : R.includes(this.parity) ? z.includes(this.flowControl) ? {
			filters: this.acceptAll ? [] : t,
			options: {
				baudRate: n,
				dataBits: this.dataBits,
				stopBits: this.stopBits,
				parity: this.parity,
				flowControl: this.flowControl,
				bufferSize: 4096
			},
			label: e?.label ?? "Série"
		} : "flow-control : none ou hardware" : "parity : none, even ou odd" : `baud invalide : ${this.baud}`;
	}
	async connect(e = !1) {
		let t = this.api();
		if (!t) return this.patch({
			status: "unsupported",
			supported: !1,
			error: "port série non disponible dans ce navigateur (Chrome ou Edge, en HTTPS)"
		}), !1;
		if (this.state.connected) return !0;
		if (this.state.status === "requesting") return !1;
		let n = this.plan();
		if (typeof n == "string") return this.patch({
			status: "error",
			error: n
		}), !1;
		this.wanted = !0, this.patch({
			status: "requesting",
			error: null,
			profile: this.profile || null
		});
		let r = null;
		try {
			if (!e) {
				let e = (await t.getPorts()).filter((e) => M(e.getInfo(), n.filters));
				e.length === 1 && (r = e[0]);
			}
			r ??= await t.requestPort(n.filters.length ? { filters: n.filters } : {});
		} catch (e) {
			return e?.name === "NotFoundError" ? (this.patch({
				status: "idle",
				error: null
			}), !1) : (this.fail(e, "port série"), !1);
		}
		return this.isConnected ? this.open(r, n) : !1;
	}
	async open(e, t) {
		await this.closePort();
		let n = ++this.session;
		try {
			await e.open(t.options);
		} catch (e) {
			let t = e?.name ?? "";
			return t === "InvalidStateError" ? this.patch({
				status: "error",
				active: !1,
				error: "port déjà ouvert dans cette page"
			}) : t === "NetworkError" ? this.patch({
				status: "error",
				active: !1,
				error: "ouverture du port impossible : déjà utilisé par un autre logiciel, ou accès refusé par le système (sous Linux : groupe dialout)"
			}) : this.fail(e, "port série"), !1;
		}
		if (n !== this.session || !this.isConnected) return e.close().catch(() => void 0), !1;
		this.port = e, this.writer = e.writable?.getWriter() ?? null, this.splitter.reset();
		let r = e.getInfo();
		this.lastInfo = r, this.activeProfile = this.profile;
		let i = r.usbVendorId === void 0 ? "" : ` ${N(r.usbVendorId)}:${N(r.usbProductId)}`;
		return this.patch({
			status: "ready",
			error: null,
			active: !0,
			connected: !0,
			reconnecting: !1,
			baud: t.options.baudRate,
			port: {
				vendorId: N(r.usbVendorId),
				productId: N(r.usbProductId),
				name: `${t.label}${i}`
			},
			rx: {
				bytes: 0,
				lines: 0
			},
			lastLine: null,
			last: null
		}), this.readLoop(e, n), this.emit("sonic-serial-connect", { port: this.state.port }), !0;
	}
	async readLoop(e, t) {
		let n = 0;
		for (; e.readable && t === this.session && n < 5;) {
			let t = e.readable.getReader();
			this.reader = t;
			try {
				for (;;) {
					let { value: e, done: r } = await t.read();
					if (r) break;
					e?.length && (n = 0, this.onData(e));
				}
				break;
			} catch {
				n++;
			} finally {
				try {
					t.releaseLock();
				} catch {}
				this.reader === t && (this.reader = null);
			}
		}
		t === this.session && this.lost();
	}
	onData(e) {
		let t = this.splitter.push(e), n = e.subarray(Math.max(0, e.length - L));
		this.patch({
			rx: {
				bytes: this.state.rx.bytes + e.length,
				lines: this.state.rx.lines + t.length
			},
			last: {
				hex: h(n),
				at: Date.now()
			},
			...t.length ? { lastLine: t[t.length - 1] } : {}
		}, !1);
		for (let t of this.listeners) try {
			t(e, "rx");
		} catch {}
		for (let e of t) this.emit("sonic-serial-line", { text: e });
	}
	async lost() {
		if (!this.state.connected) return;
		await this.closePort();
		let e = this.wanted && this.autoReconnect && this.isConnected;
		this.patch({
			...this.offline(),
			status: "idle",
			reconnecting: e,
			error: e ? null : "port série déconnecté"
		}), this.emit("sonic-serial-disconnect", { wanted: !1 });
	}
	async disconnect() {
		this.wanted = !1;
		let e = this.state.connected;
		return await this.closePort(), this.patch({
			...this.offline(),
			status: this.state.supported ? "idle" : "unsupported",
			error: null
		}), e && this.emit("sonic-serial-disconnect", { wanted: !0 }), !0;
	}
	async forget() {
		let e = this.port;
		await this.disconnect();
		try {
			await e?.forget?.();
		} catch {}
		return this.lastInfo = null, !0;
	}
	offline() {
		return {
			active: !1,
			connected: !1,
			reconnecting: !1,
			port: null,
			tx: {
				...this.state.tx,
				queued: 0
			}
		};
	}
	async closePort() {
		this.session++, this.queue.clear();
		let e = this.port, t = this.reader, n = this.writer;
		if (this.port = null, this.reader = null, this.writer = null, e) {
			try {
				await t?.cancel();
			} catch {}
			try {
				n?.releaseLock();
			} catch {}
			try {
				await e.close();
			} catch {}
		}
	}
	async commandWrite(e, t) {
		let n = _(e, F);
		if (!n) return this.patch({ error: `${t ? "line" : "write"} : hex, bytes ou text attendu (${F} octets au plus)` }), !1;
		if (t) {
			let e = this.eol === "crlf" ? [13, 10] : this.eol === "cr" ? [13] : [10], t = new Uint8Array(n.length + e.length);
			t.set(n), t.set(e, n.length), n = t;
		}
		let r = await this.writeBytes(n);
		return r && this.state.error && this.patch({ error: null }), r;
	}
	async setSignals(e) {
		let t = this.port;
		if (!t?.setSignals || !this.state.connected) return !1;
		let n = {};
		if (typeof e.dtr == "boolean" && (n.dataTerminalReady = e.dtr), typeof e.rts == "boolean" && (n.requestToSend = e.rts), !Object.keys(n).length) return !1;
		try {
			return await t.setSignals(n), !0;
		} catch {
			return !1;
		}
	}
};
d([t({ type: String })], V.prototype, "profile", void 0), d([t({ type: String })], V.prototype, "filters", void 0), d([t({ type: Number })], V.prototype, "baud", void 0), d([t({
	type: Number,
	attribute: "data-bits"
})], V.prototype, "dataBits", void 0), d([t({
	type: Number,
	attribute: "stop-bits"
})], V.prototype, "stopBits", void 0), d([t({ type: String })], V.prototype, "parity", void 0), d([t({
	type: String,
	attribute: "flow-control"
})], V.prototype, "flowControl", void 0), d([t({ type: String })], V.prototype, "eol", void 0), d([t({
	type: Boolean,
	attribute: "auto-reconnect"
})], V.prototype, "autoReconnect", void 0), d([t({
	type: Boolean,
	attribute: "accept-all"
})], V.prototype, "acceptAll", void 0), V = d([e(P)], V);
// src/shared/pipe/pipe.ts
function H(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.writeBytes == "function" && typeof t.onBytes == "function" && typeof t.pipeReady == "boolean";
}
// src/shared/pipe/fake-pipe.ts
var U = class {
	constructor(e = "FAKE", t = () => null) {
		this.respond = t, this.pipeReady = !0, this.writes = [], this.options = [], this.listeners = /* @__PURE__ */ new Set(), this.deviceName = e;
	}
	async writeBytes(e, t) {
		if (!this.pipeReady) return !1;
		this.writes.push(Uint8Array.from(e)), this.options.push(t);
		let n = this.respond(e);
		return n && queueMicrotask(() => this.emit(Uint8Array.from(n))), !0;
	}
	onBytes(e) {
		return this.listeners.add(e), () => this.listeners.delete(e);
	}
	emit(e, t = "rx") {
		for (let n of this.listeners) n(e, t);
	}
};
export { U as FakePipe, v as LineSplitter, O as SERIAL_PROFILES, V as SonicSerial, j as cleanSerialFilters, k as getSerialProfile, H as isBytePipe, M as matchesFilters };
