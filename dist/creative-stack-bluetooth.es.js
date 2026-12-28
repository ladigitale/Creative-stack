import { c as e, i as t, o as n, r, s as i, t as a } from "./noise-BsKzUg1X.js";
import { customElement as o, property as s, query as c, state as l } from "lit/decorators.js";
import { LitElement as u, css as d, html as f, nothing as p, svg as m } from "lit";
import { PublisherManager as h, PublisherProxy as g, dp as _, get as v, set as y } from "@supersoniks/concorde/core/utils/PublisherProxy";
import b from "jsonata";
import { StrictGetMode as x, getStrictGetMode as S } from "@supersoniks/concorde/utils/strictGet";
import { HTML as C, PublisherManager as ee } from "@supersoniks/concorde/utils";
import { Subscriber as te } from "@supersoniks/concorde/mixins";
import { SonicToast as ne } from "@supersoniks/concorde/toast";
import re from "@supersoniks/concorde/core/utils/HTML";
import { repeat as ie } from "lit/directives/repeat.js";
import { templateContent as ae } from "lit/directives/template-content.js";
import oe from "@supersoniks/concorde/core/utils/Objects";
import se from "@supersoniks/concorde/core/utils/url-pattern";
import "@supersoniks/concorde/if";
import "@supersoniks/concorde/value";
// src/shared/audio/dp.ts
function ce(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var le = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function w(e, t) {
	let n = _(e), r = null, i = !1, a = (e) => {
		let n = ce(e);
		r = le(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = ce(n.get()), a = le(e);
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
var ue = class {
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
function de(e) {
	return typeof e == "boolean" ? e : void 0;
}
function fe(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function T(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/shared/device/base.ts
function pe(e) {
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
function me(e, t) {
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
var he = class extends u {
	constructor(...e) {
		super(...e), this.control = "", this.outDataProvider = "", this.targets = "", this.rate = 30, this.defaultCommand = "toggle", this.triggers = /* @__PURE__ */ new Map(), this.unsubControl = null, this.lastJson = "", this.lastPublish = 0, this.flushTimer = null, this.onClick = (e) => {
			let t = this.targets.split(/\s+/).map((e) => e.replace(/^#/, "")).filter(Boolean);
			if (!t.length) return;
			let n = e.composedPath().find((e) => e instanceof Element && !!e.id && t.includes(e.id));
			n && this.run(this.defaultCommand, this.clickArg(n));
		};
	}
	static {
		this.styles = d`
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
		e.has("control") && (this.unsubControl?.(), this.triggers.clear(), this.unsubControl = this.control ? w(this.control, (e) => this.onControl(e)) : null);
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
		let { status: n, error: r } = me(e, t);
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
			r || (r = new ue(), this.triggers.set(n, r)), r.feed(t) && this.run(n, t && typeof t == "object" ? t : {});
		}
	}
	clickArg(e) {
		return {};
	}
	render() {
		return f``;
	}
};
T([s({ type: String })], he.prototype, "control", void 0), T([s({
	type: String,
	attribute: "out-data-provider"
})], he.prototype, "outDataProvider", void 0), T([s({
	type: String,
	attribute: "for"
})], he.prototype, "targets", void 0), T([s({ type: Number })], he.prototype, "rate", void 0);
// src/shared/pipe/bytes.ts
function ge(e, t = " ") {
	let n = "";
	for (let r = 0; r < e.length; r++) n += (r ? t : "") + (e[r] & 255).toString(16).padStart(2, "0");
	return n;
}
function _e(e) {
	let t = e.replace(/0x/gi, "").replace(/[\s,:;-]+/g, "");
	if (!t.length || t.length % 2 || /[^0-9a-f]/i.test(t)) return null;
	let n = new Uint8Array(t.length / 2);
	for (let e = 0; e < n.length; e++) n[e] = parseInt(t.slice(e * 2, e * 2 + 2), 16);
	return n;
}
function ve(...e) {
	let t = new Uint8Array(e.reduce((e, t) => e + t.length, 0)), n = 0;
	for (let r of e) t.set(r, n), n += r.length;
	return t;
}
function ye(e, t) {
	if (e.length < t.length) return !1;
	for (let n = 0; n < t.length; n++) if (e[n] !== t[n]) return !1;
	return !0;
}
function be(e, t) {
	outer: for (let n = 0; n + t.length <= e.length; n++) {
		for (let r = 0; r < t.length; r++) if (e[n + r] !== t[r]) continue outer;
		return n;
	}
	return -1;
}
function xe(e) {
	try {
		return new TextDecoder("utf-8", { fatal: !0 }).decode(e);
	} catch {
		return;
	}
}
function Se(e, t) {
	let n = null;
	return typeof e.hex == "string" ? n = _e(e.hex) : Array.isArray(e.bytes) ? e.bytes.every((e) => Number.isInteger(e) && e >= 0 && e <= 255) && (n = Uint8Array.from(e.bytes)) : typeof e.text == "string" && (n = new TextEncoder().encode(e.text)), n && n.length > 0 && n.length <= t ? n : null;
}
// src/shared/bluetooth/profiles.ts
var Ce = "6e400001-b5a3-f393-e0a9-e50e24dcca9e", we = "49535343-fe7d-4ae5-8fa9-9fafd205e455", Te = "03b80e5a-ede8-4b33-a751-6ce34ec4c700", Ee = "e7810a71-73ae-499d-8c15-faa9aef0c3f2", De = (e, t) => ({
	filters: [{ services: [e] }],
	channels: { rx: `${e}/${t}` },
	notify: ["rx"],
	chunkSize: 20,
	gapMs: 0,
	validated: !1,
	source: "Bluetooth SIG"
}), Oe = {
	luck: {
		filters: [{ namePrefix: "FICHERO" }, { namePrefix: "D11s_" }],
		channels: {
			tx: "18f0/2af1",
			rx: "18f0/2af0"
		},
		notify: ["rx"],
		chunkSize: 200,
		gapMs: 20,
		forbidden: [
			[
				16,
				255,
				224
			],
			[
				16,
				255,
				255
			],
			[
				16,
				255,
				4
			],
			[
				16,
				255,
				18
			]
		],
		validated: !0,
		source: "github.com/0xMH/fichero-printer (D11s, micrologiciel 2.4.6)"
	},
	escpos: {
		filters: [{ services: ["18f0"] }],
		channels: {
			tx: "18f0/2af1",
			rx: "18f0/2af0"
		},
		notify: ["rx"],
		chunkSize: 100,
		gapMs: 20,
		validated: !1,
		source: "ESC/POS"
	},
	"uart-nus": {
		filters: [{ services: [Ce] }],
		channels: {
			tx: `${Ce}/6e400002-b5a3-f393-e0a9-e50e24dcca9e`,
			rx: `${Ce}/6e400003-b5a3-f393-e0a9-e50e24dcca9e`
		},
		notify: ["rx"],
		chunkSize: 20,
		gapMs: 0,
		validated: !1,
		source: "Nordic UART Service"
	},
	"uart-issc": {
		filters: [{ services: [we] }],
		channels: {
			tx: `${we}/49535343-8841-43f4-a8d4-ecbe34729bb3`,
			rx: `${we}/49535343-1e4d-4bd9-ba61-23c647249616`
		},
		notify: ["rx"],
		chunkSize: 20,
		gapMs: 0,
		validated: !1,
		source: "Microchip Transparent UART"
	},
	"uart-hm10": {
		filters: [{ services: ["ffe0"] }],
		channels: {
			tx: "ffe0/ffe1",
			rx: "ffe0/ffe1"
		},
		notify: ["rx"],
		chunkSize: 20,
		gapMs: 0,
		validated: !1,
		source: "HM-10"
	},
	cat: {
		filters: [
			"GB0",
			"GT01",
			"YT01",
			"MX0",
			"MX10",
			"X5"
		].map((e) => ({ namePrefix: e })),
		channels: {
			tx: "ae30/ae01",
			rx: "ae30/ae02"
		},
		notify: ["rx"],
		chunkSize: 20,
		gapMs: 10,
		validated: !1,
		source: "github.com/rbaron/catprinter, github.com/NaitLee/Cat-Printer"
	},
	phomemo: {
		filters: [
			"M02",
			"M110",
			"M120",
			"M200",
			"T02",
			"D30",
			"D35"
		].map((e) => ({ namePrefix: e })),
		channels: {
			tx: "ff00/ff02",
			rx: "ff00/ff03"
		},
		notify: ["rx"],
		chunkSize: 128,
		gapMs: 20,
		validated: !1,
		source: "github.com/vivier/phomemo-tools, github.com/transcriptionstream/phomymo"
	},
	niimbot: {
		filters: [{ services: [Ee] }, ...[
			"D11",
			"D10",
			"B1",
			"B2",
			"B3",
			"M2"
		].map((e) => ({ namePrefix: e }))],
		channels: {
			tx: `${Ee}/bef8d6c9-9c21-4c9e-b632-bd58c1009f9f`,
			rx: `${Ee}/bef8d6c9-9c21-4c9e-b632-bd58c1009f9f`
		},
		notify: ["rx"],
		chunkSize: 200,
		gapMs: 0,
		validated: !1,
		source: "printers.niim.blue"
	},
	midi: {
		filters: [{ services: [Te] }],
		channels: {
			tx: `${Te}/7772e5db-3868-4112-a1a9-f2669d106bf3`,
			rx: `${Te}/7772e5db-3868-4112-a1a9-f2669d106bf3`
		},
		notify: ["rx"],
		chunkSize: 20,
		gapMs: 0,
		validated: !1,
		source: "BLE MIDI"
	},
	"heart-rate": De("heart_rate", "heart_rate_measurement"),
	battery: De("battery_service", "battery_level"),
	csc: De("cycling_speed_and_cadence", "csc_measurement"),
	"cycling-power": De("cycling_power", "cycling_power_measurement")
};
function ke(e) {
	return Object.prototype.hasOwnProperty.call(Oe, e) ? Oe[e] : null;
}
// src/shared/pipe/queue.ts
var Ae = (e) => new Promise((t) => setTimeout(t, e));
function je(e, t) {
	let n = Math.max(1, Math.floor(t)), r = [];
	for (let t = 0; t < e.length; t += n) r.push(e.subarray(t, Math.min(e.length, t + n)));
	return r;
}
var Me = class {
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
}, Ne = "-0000-1000-8000-00805f9b34fb", Pe = {
	heart_rate: "180d",
	heart_rate_measurement: "2a37",
	battery_service: "180f",
	battery_level: "2a19",
	device_information: "180a",
	cycling_speed_and_cadence: "1816",
	csc_measurement: "2a5b",
	cycling_power: "1818",
	cycling_power_measurement: "2a63",
	fitness_machine: "1826",
	environmental_sensing: "181a"
};
function Fe(e) {
	let t = String(e ?? "").trim().toLowerCase();
	return Pe[t] && (t = Pe[t]), /^(0x)?[0-9a-f]{4}$/.test(t) ? `0000${t.replace(/^0x/, "")}${Ne}` : /^[0-9a-f]{8}$/.test(t) ? `${t}${Ne}` : /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(t) ? t : null;
}
var Ie = [
	"fe59",
	"00001530-1212-efde-1523-785feabcd123",
	"f000ffc0-0451-4000-b000-000000000000",
	"1812",
	"fffd"
].map((e) => Fe(e));
function Le(e) {
	return Ie.includes(e);
}
function Re(e) {
	if (typeof e != "string") return null;
	let [t, n, r] = e.split("/"), i = Fe(t ?? ""), a = Fe(n ?? "");
	return i && a && r === void 0 ? {
		service: i,
		characteristic: a
	} : null;
}
// src/addons/interactive/registry.ts
var ze = /* @__PURE__ */ new Map();
function Be(e) {
	ze.set(e.id, e);
}
function Ve(e) {
	ze.delete(e);
}
function E(e, t) {
	let n = ze.get(e);
	n && n.dispatch({
		...t,
		t: t.t ?? performance.now()
	});
}
// src/shared/algo/fsm.ts
function He(e, t) {
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n) return;
		n = n[e];
	}
	return n;
}
function Ue(e, t) {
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
function We(e, t) {
	if (!e) return !0;
	for (let [n, r] of Object.entries(e)) if (!Ue(He(t, n), r)) return !1;
	return !0;
}
function Ge(e, t, n, r) {
	let i = e && typeof e == "object" ? e : {}, a = i.states ?? {}, o = typeof t == "string" && t ? t : String(i.initial ?? ""), s = typeof n == "string" ? n : n?.type;
	if (typeof s != "string") return o;
	for (let e of [o, "*"]) {
		let t = a[e]?.on?.[s];
		if (t !== void 0) for (let e of Array.isArray(t) ? t : [t]) {
			if (typeof e == "string") return e;
			if (e && typeof e == "object" && typeof e.target == "string" && We(e.when, r)) return e.target;
		}
	}
	return o;
}
// src/shared/algo/grid.ts
var Ke = 65536, qe = /* @__PURE__ */ new Map(), Je = 16;
function Ye(e, t) {
	return e == null ? null : typeof e == "string" ? t === "rows" ? [...e] : [e] : Array.isArray(e) ? e.map((e) => typeof e == "number" ? e : String(e)) : typeof e == "number" ? [e] : null;
}
function Xe(e) {
	return JSON.stringify([
		e.walls ?? null,
		e.costs ?? null,
		e.opaque ?? null,
		!!e.diag,
		!!e.cut
	]);
}
function Ze(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function D(e, t = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("grille : liste de lignes attendue");
	let n = Ze(t), r = typeof e[0] == "string" ? "rows" : "matrix", i = r === "rows" ? e.join("\n") : JSON.stringify(e), a = `${r}|${Xe(n)}|${i}`, o = qe.get(a);
	if (o) return qe.delete(a), qe.set(a, o), o;
	let s = e.length, c = 0;
	for (let t of e) {
		let e = r === "rows" ? String(t).length : Array.isArray(t) ? t.length : 0;
		e > c && (c = e);
	}
	if (!c) throw Error("grille : lignes vides");
	if (c * s > 65536) throw Error(`grille trop grande : ${c}×${s} (${Ke} cases au plus)`);
	let l = new Set(Ye(n.walls, r) ?? (r === "rows" ? ["#"] : [1])), u = Ye(n.opaque, r), d = u ? new Set(u) : l, f = n.costs && typeof n.costs == "object" ? n.costs : {}, p = c * s, m = new Int32Array(p), h = new Float32Array(p), g = new Uint8Array(p), _ = [], v = /* @__PURE__ */ new Map(), y = [], b = [], x = Infinity, S = (e) => {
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
	let ee = {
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
	return qe.set(a, ee), qe.size > Je && qe.delete(qe.keys().next().value), ee;
}
function Qe(e) {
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
function $e(e) {
	if (Array.isArray(e) && e.length && (Array.isArray(e[0]) || e[0] && typeof e[0] == "object")) {
		let t = [];
		for (let n of e) {
			let e = Qe(n);
			e && t.push(e);
		}
		return t;
	}
	let t = Qe(e);
	return t ? [t] : [];
}
function et(e, t, n) {
	return t >= 0 && n >= 0 && t < e.w && n < e.h;
}
var tt = [
	1,
	0,
	-1,
	0
], nt = [
	0,
	1,
	0,
	-1
], rt = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], it = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function at(e, t, n) {
	let r = e.w, i = e.h, a = e.cost, o = t % r, s = (t - o) / r, c = e.diag ? 8 : 4;
	for (let t = 0; t < c; t++) {
		let c = o + rt[t], l = s + it[t];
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
function ot(e, t, n) {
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
function st(e, t, n = e.values) {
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
function ct(e, t) {
	let n = t % e.w;
	return [n, (t - n) / e.w];
}
// src/shared/algo/ops.ts
function lt(e, t, n = {}) {
	if (!et(e, t[0], t[1])) return [];
	let r = e.w, i = e.h, a = t[1] * r + t[0], o = n.match === "walkable";
	if (o && e.cost[a] === Infinity) return [];
	let s = e.code[a], c = Math.max(1, Math.min(n.max ?? Infinity, r * i)), l = new Uint8Array(r * i), u = new Int32Array(r * i), d = 0, f = 0;
	u[f++] = a, l[a] = 1;
	let p = n.diag ? 8 : 4;
	for (; d < f && f < c;) {
		let t = u[d++], n = t % r, a = (t - n) / r;
		for (let t = 0; t < p; t++) {
			let d = n + rt[t], p = a + it[t];
			if (d < 0 || p < 0 || d >= r || p >= i) continue;
			let m = p * r + d;
			if (!l[m] && !(o ? e.cost[m] === Infinity : e.code[m] !== s) && (l[m] = 1, u[f++] = m, f >= c)) break;
		}
	}
	return Array.from(u.subarray(0, f));
}
function ut(e, t = {}) {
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
		let n = o(t), r = d.get(n), [i, a] = ct(e, t);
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
function dt(e, t, n = 4096) {
	let r = e.values.indexOf(t), i = [];
	if (r < 0) return i;
	for (let t = 0; t < e.code.length && i.length < n; t++) e.code[t] === r && i.push(ct(e, t));
	return i;
}
function ft(e, t = 3, n = {}) {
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
		if (et(e, u, d) && e.code[d * e.w + u] === l) continue;
		let f = 1;
		for (; et(e, c + t * f, i + n * f) && e.code[(i + n * f) * e.w + c + t * f] === l;) f++;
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
function pt(e, t, n = "down") {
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
function mt(e) {
	let t = /^\s*B([0-8]*)\s*\/\s*S([0-8]*)\s*$/i.exec(e), n = Array(9).fill(!1), r = Array(9).fill(!1);
	if (!t) throw Error(`règle d'automate invalide : ${e} (ex. B3/S23)`);
	for (let e of t[1]) n[+e] = !0;
	for (let e of t[2]) r[+e] = !0;
	return {
		born: n,
		survive: r
	};
}
function ht(e, t, n, r, i = !1, a = !1) {
	let o = new Uint8Array(t * n);
	for (let s = 0; s < n; s++) for (let c = 0; c < t; c++) {
		let l = 0;
		for (let r = 0; r < 8; r++) {
			let o = c + rt[r], u = s + it[r];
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
function gt(e, t, n = 256) {
	return [Math.max(1, Math.min(n, Math.floor(Number(e) || 0))), Math.max(1, Math.min(n, Math.floor(Number(t) || 0)))];
}
function _t(e, t, n, r = "backtracker") {
	let [i, a] = gt(e, t, 127), o = i * 2 + 1, s = a * 2 + 1, c = new Uint8Array(o * s), l = (e, t) => (2 * t + 1) * o + 2 * e + 1, u = (e, t) => c[l(e, t)] = 1, d = (e, t, n, r) => {
		u(e, t), u(n, r), c[(t + r + 1) * o + (e + n + 1)] = 1;
	}, f = i * a, p = (e) => {
		let t = e % i, n = (e - t) / i, r = [];
		for (let e = 0; e < 4; e++) {
			let o = t + tt[e], s = n + nt[e];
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
		xt(r, n);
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
function vt(e, t, n, r = .45, i = 4, a = "B5678/S45678", o = !0) {
	let [s, c] = gt(e, t), l = new Uint8Array(s * c);
	for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) l[e * s + t] = +(t === 0 || e === 0 || t === s - 1 || e === c - 1 || n.next() < r);
	let u = mt(a);
	for (let e = 0; e < Math.min(20, i); e++) l = ht(l, s, c, u, !1, !0);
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
					let o = n + tt[t], u = a + nt[t];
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
function yt(e, t, n, r = {}) {
	let [i, a] = gt(e, t), o = Math.max(3, Math.floor(r.min ?? 4)), s = Math.max(o, Math.floor(r.max ?? 10)), c = Math.max(1, Math.min(8, Math.floor(r.depth ?? 4))), l = new Uint8Array(i * a), u = [], d = (e, t) => {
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
function bt(e, t, n, r, i = 2e3, a = 20) {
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
function xt(e, t) {
	for (let n = e.length - 1; n > 0; n--) {
		let r = t.int(n + 1), i = e[n];
		e[n] = e[r], e[r] = i;
	}
	return e;
}
function St(e, t) {
	let n = 0;
	for (let t of e) t > 0 && (n += t);
	if (!(n > 0)) return -1;
	let r = t.next() * n;
	for (let t = 0; t < e.length; t++) if (e[t] > 0 && (r -= e[t], r < 0)) return t;
	for (let t = e.length - 1; t >= 0; t--) if (e[t] > 0) return t;
	return -1;
}
function Ct(e, t) {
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
var wt = class {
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
}, Tt = 1e5, Et = /* @__PURE__ */ new WeakMap();
function Dt(e) {
	if (!e || typeof e != "object") throw Error("graphe : objet attendu");
	let t = Et.get(e);
	if (t) return t;
	let n = [], r = /* @__PURE__ */ new Map(), i = [], a = (e) => {
		let t = String(e), a = r.get(t);
		return a === void 0 && (a = n.length, r.set(t, a), n.push(t), i.push([])), a;
	}, o = 0, s = (e, t, n, r) => {
		let s = n == null ? 1 : Number(n);
		if (!(s >= 0) || !Number.isFinite(s)) return;
		if (++o > 1e5) throw Error(`graphe trop grand (${Tt} arêtes au plus)`);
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
	return Et.set(e, l), l;
}
function Ot(e, t, n = Infinity, r) {
	let i = e.names.length, a = new Float64Array(i).fill(Infinity), o = new Int32Array(i).fill(-1), s = new wt(64);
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
function kt(e, t, n) {
	let r = Dt(e), i = r.index.get(String(t)), a = new Set((Array.isArray(n) ? n : [n]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0));
	if (i === void 0 || !a.size) return {
		found: !1,
		path: [],
		cost: null
	};
	let { dist: o, prev: s, end: c } = Ot(r, [i], Infinity, a);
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
function At(e, t, n) {
	let r = Dt(e), { dist: i } = Ot(r, (Array.isArray(t) ? t : [t]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0), n), a = {};
	return i.forEach((e, t) => {
		e !== Infinity && (a[r.names[t]] = e);
	}), a;
}
function jt(e) {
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
var Mt = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function Nt(e, t) {
	let n = e[0] - t[0], r = e[1] - t[1];
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
function Pt(e) {
	return Mt.map(([t, n]) => [e[0] + t, e[1] + n]);
}
function Ft(e, t) {
	let n = -e - t, r = Math.round(e), i = Math.round(t), a = Math.round(n), o = Math.abs(r - e), s = Math.abs(i - t), c = Math.abs(a - n);
	return o > s && o > c ? r = -i - a : s > c && (i = -r - a), [r + 0, i + 0];
}
function It(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t)));
	if (n === 0) return [[e[0], e[1]]];
	let r = [], i = [e[0] + Mt[4][0] * n, e[1] + Mt[4][1] * n];
	for (let e = 0; e < 6; e++) for (let t = 0; t < n; t++) r.push(i), i = [i[0] + Mt[e][0], i[1] + Mt[e][1]];
	return r;
}
function Lt(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t))), r = [];
	for (let t = 0; t <= n; t++) r.push(...It(e, t));
	return r;
}
function Rt(e, t) {
	let n = Nt(e, t), r = [], i = e[0] + 1e-6, a = e[1] + 1e-6, o = t[0] + 1e-6, s = t[1] + 1e-6;
	for (let e = 0; e <= n; e++) {
		let t = n === 0 ? 0 : e / n;
		r.push(Ft(i + (o - i) * t, a + (s - a) * t));
	}
	return r;
}
function zt(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? [t * 1.5 * r, t * Math.sqrt(3) * (i + r / 2)] : [t * Math.sqrt(3) * (r + i / 2), t * 1.5 * i];
}
function Bt(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? Ft(2 / 3 * r / t, (-r / 3 + Math.sqrt(3) / 3 * i) / t) : Ft((Math.sqrt(3) / 3 * r - i / 3) / t, 2 / 3 * i / t);
}
// src/shared/algo/interp.ts
var Vt = 1.70158, Ht = Vt * 1.525, Ut = 2.70158, Wt = 2 * Math.PI / 3, Gt = 2 * Math.PI / 4.5;
function Kt(e) {
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e -= 1.5 / n) * e + .75 : e < 2.5 / n ? t * (e -= 2.25 / n) * e + .9375 : t * (e -= 2.625 / n) * e + .984375;
}
var qt = {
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
	inBack: (e) => Ut * e ** 3 - Vt * e * e,
	outBack: (e) => 1 + Ut * (e - 1) ** 3 + Vt * (e - 1) ** 2,
	inOutBack: (e) => e < .5 ? (2 * e) ** 2 * (7.189819 * e - Ht) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (e * 2 - 2) + Ht) + 2) / 2,
	inElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : -(2 ** (10 * e - 10)) * Math.sin((e * 10 - 10.75) * Wt),
	outElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : 2 ** (-10 * e) * Math.sin((e * 10 - .75) * Wt) + 1,
	inOutElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? -(2 ** (20 * e - 10) * Math.sin((20 * e - 11.125) * Gt)) / 2 : 2 ** (-20 * e + 10) * Math.sin((20 * e - 11.125) * Gt) / 2 + 1,
	inBounce: (e) => 1 - Kt(1 - e),
	outBounce: Kt,
	inOutBounce: (e) => e < .5 ? (1 - Kt(1 - 2 * e)) / 2 : (1 + Kt(2 * e - 1)) / 2,
	smoothstep: (e) => e * e * (3 - 2 * e),
	smootherstep: (e) => e * e * e * (e * (e * 6 - 15) + 10)
};
function Jt(e, t) {
	let n = qt[e];
	if (!n) throw Error(`courbe inconnue : ${e} (${Object.keys(qt).join(", ")})`);
	return n(Math.min(1, Math.max(0, t)));
}
var Yt = (e, t, n) => e + (t - e) * n;
function Xt(e, t, n, r, i, a = !1) {
	let o = n === t ? 0 : (e - t) / (n - t);
	return a && (o = Math.min(1, Math.max(0, o))), r + (i - r) * o;
}
function Zt(e, t, n) {
	let r = Math.abs(n);
	return e < t ? Math.min(t, e + r) : Math.max(t, e - r);
}
function Qt(e, t) {
	let n = (t - e) % 360;
	return n > 180 && (n -= 360), n <= -180 && (n += 360), n;
}
var $t = (e, t, n) => e + Qt(e, t) * n;
function en(e, t, n, r, i, a = Infinity) {
	let o = Math.max(1e-4, r), s = 2 / o, c = s * i, l = 1 / (1 + c + .48 * c * c + .235 * c * c * c), u = e - t, d = a * o;
	u = Math.min(d, Math.max(-d, u));
	let f = e - u, p = (n + s * u) * i, m = (n - s * p) * l, h = f + (u + p) * l;
	return t - e > 0 == h > t && (h = t, m = (h - t) / Math.max(i, 1e-6)), {
		value: h,
		velocity: m
	};
}
// src/shared/algo/sight.ts
function tn(e, t, n = 4096) {
	let [r, i] = e, [a, o] = t, s = Math.abs(a - r), c = -Math.abs(o - i), l = r < a ? 1 : -1, u = i < o ? 1 : -1, d = s + c, f = [];
	for (let e = 0; e <= n && (f.push([r, i]), r !== a || i !== o); e++) {
		let e = 2 * d;
		e >= c && (d += c, r += l), e <= s && (d += s, i += u);
	}
	return f;
}
function nn(e, t, n, r = "see") {
	let i = tn(t, n), a = r === "walk" ? i.length : i.length - 1;
	for (let t = 1; t < a; t++) {
		let [n, a] = i[t];
		if (!et(e, n, a)) return !1;
		let o = a * e.w + n;
		if (r === "see" ? e.opaque[o] : e.cost[o] === Infinity) return !1;
	}
	if (r === "walk" && e.diag && !e.cut) for (let t = 1; t < i.length; t++) {
		let [n, r] = i[t - 1], [a, o] = i[t];
		if (n !== a && r !== o && (e.cost[r * e.w + a] === Infinity || e.cost[o * e.w + n] === Infinity)) return !1;
	}
	return !0;
}
var rn = [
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
function an(e, t, n) {
	let r = new Uint8Array(e.w * e.h), [i, a] = t;
	if (!et(e, i, a)) return r;
	r[a * e.w + i] = 1;
	let o = Math.max(0, Math.min(512, n)), s = (o + .5) * (o + .5), c = (t, n) => !et(e, t, n) || e.opaque[n * e.w + t] === 1, l = (t, n, u, d, f, p, m) => {
		if (n < u) return;
		let h = 0;
		for (let g = t; g <= o; g++) {
			let t = !1;
			for (let _ = -g, v = -g; _ <= 0; _++) {
				let y = (_ - .5) / (v + .5), b = (_ + .5) / (v - .5);
				if (n < b) continue;
				if (u > y) break;
				let x = i + _ * d + v * f, S = a + _ * p + v * m;
				_ * _ + v * v <= s && et(e, x, S) && (r[S * e.w + x] = 1), t ? c(x, S) ? h = b : (t = !1, n = h) : c(x, S) && g < o && (t = !0, l(g + 1, n, y, d, f, p, m), h = b);
			}
			if (t) break;
		}
	};
	for (let [e, t, n, r] of rn) l(1, 1, 0, e, t, n, r);
	return r;
}
// src/shared/algo/path.ts
var on = 65536, sn = new wt(1024), cn = /* @__PURE__ */ new Float64Array(), ln = /* @__PURE__ */ new Int32Array(), un = /* @__PURE__ */ new Uint32Array(), dn = /* @__PURE__ */ new Uint32Array(), fn = 0;
function pn(e) {
	cn.length < e && (cn = new Float64Array(e), ln = new Int32Array(e), un = new Uint32Array(e), dn = new Uint32Array(e), fn = 0), fn = fn + 1 >>> 0, fn === 0 && (un.fill(0), dn.fill(0), fn = 1);
}
function mn(e, t, n, r = on) {
	let { w: i, h: a, diag: o, cut: s } = e, c = i * a, l = {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	};
	if (!t.length || !n.length) return l;
	pn(c);
	let u = cn, d = ln, f = un, p = dn, m = fn, h = n.map((e) => e % i), g = n.map((e) => (e - e % i) / i), _ = new Set(n), v = e.minCost > 0 ? e.minCost : 1, y = (e) => {
		let t = e % i, n = (e - t) / i, r = Infinity;
		for (let e = 0; e < h.length; e++) {
			let i = Math.abs(t - h[e]), a = Math.abs(n - g[e]), s = o ? i + a + (Math.SQRT2 - 2) * Math.min(i, a) : i + a;
			s < r && (r = s);
		}
		return r * v;
	};
	sn.clear();
	for (let e of t) e < 0 || e >= c || (u[e] = 0, d[e] = -1, f[e] = m, sn.push(e, y(e)));
	let b = 0, x = -1;
	for (; sn.size && b < r;) {
		let t = sn.pop();
		if (p[t] === m) continue;
		if (p[t] = m, b++, _.has(t)) {
			x = t;
			break;
		}
		let n = t % i, r = (t - n) / i, c = u[t], l = o ? 8 : 4;
		for (let o = 0; o < l; o++) {
			let l = n + hn[o], h = r + gn[o];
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
			(f[g] !== m || v < u[g]) && (f[g] = m, u[g] = v, d[g] = t, sn.push(g, v + y(g) * 1.0000001));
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
var hn = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], gn = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function _n(e) {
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
function vn(e, t) {
	return et(e, t[0], t[1]) ? t[1] * e.w + t[0] : -1;
}
function yn(e, t, n, r = on) {
	let i = vn(e, t), a = n.map((t) => vn(e, t)).filter((t) => t >= 0 && e.cost[t] !== Infinity);
	return i < 0 ? {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	} : mn(_n(e), [i], a, r);
}
function bn(e, t) {
	if (t.length < 3) return t.slice();
	let n = [t[0]], r = t[0];
	for (let i = 2; i < t.length; i++) nn(e, ct(e, r), ct(e, t[i]), "walk") || (r = t[i - 1], n.push(r));
	return n.push(t[t.length - 1]), n;
}
function xn(e, t, n = Infinity) {
	let r = e.w * e.h, i = new Float64Array(r).fill(Infinity), a = new wt(256);
	for (let n of t) {
		let t = vn(e, n);
		t < 0 || e.cost[t] === Infinity || (i[t] = 0, a.push(t, 0));
	}
	for (; a.size;) {
		let t = a.peekPriority(), r = a.pop();
		t > i[r] || at(e, r, (e, r) => {
			let o = t + r;
			o <= n && o < i[e] && (i[e] = o, a.push(e, o));
		});
	}
	return i;
}
var Sn = /* @__PURE__ */ new Map(), Cn = 8;
function wn(e, t) {
	let n = `${e.key}|${t.map((e) => e.join(",")).join(";")}`, r = Sn.get(n);
	return r ? (Sn.delete(n), Sn.set(n, r), r) : (r = xn(e, t), Sn.set(n, r), Sn.size > Cn && Sn.delete(Sn.keys().next().value), r);
}
function Tn(e, t, n, r = !1) {
	let i = vn(e, n);
	if (i < 0 || !Number.isFinite(t[i]) || !r && t[i] === 0) return n;
	let a = i, o = r ? -t[i] : t[i], s = Infinity;
	return at(e, i, (e, n) => {
		let c = t[e];
		if (!Number.isFinite(c)) return;
		let l = r ? -c : c;
		(l < o - 1e-9 || a !== i && Math.abs(l - o) <= 1e-9 && n < s) && (a = e, o = l, s = n);
	}), ct(e, a);
}
function En(e, t, n) {
	let r = xn(e, [t], n), i = [];
	for (let t = 0; t < r.length; t++) if (r[t] !== Infinity) {
		let [n, a] = ct(e, t);
		i.push([
			n,
			a,
			Math.round(r[t] * 1e3) / 1e3
		]);
	}
	return i;
}
// src/shared/algo/rng.ts
var O = class {
	constructor(e) {
		this.seed = Dn(e);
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
function Dn(e) {
	if (typeof e == "string") {
		let t = 2166136261;
		for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
		return t >>> 0;
	}
	let t = Number(e);
	return Number.isFinite(t) ? t >>> 0 : 0;
}
// src/shared/algo/board.ts
var On = [
	[1, 0],
	[0, 1],
	[1, 1],
	[1, -1]
];
function kn(e, t, n, r = {}) {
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
	for (let e = 0; e < a; e++) for (let t = 0; t < o; t++) for (let [n, r] of On) {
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
function An(e, t = e.cells) {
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
function jn(e, t, n) {
	let r = t[n], i = n % e.w, a = (n - i) / e.w;
	for (let [n, o] of On) {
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
function Mn(e, t = e.cells) {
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
function Nn(e, t, n) {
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
var Pn = 1e9;
function Fn(e, t = 12, n = 40) {
	let r = e.cells.slice(), i = performance.now(), a = 0, o = !1, s = /* @__PURE__ */ new Map(), c = (t, l, u, d, f) => {
		if (!(++a & 63) && performance.now() - i > n && (o = !0), o) return 0;
		let p = Mn(e, r);
		if (!p.length) return 0;
		if (l === 0) return Nn(e, r, t);
		let m = l > 2 ? r.join("") + t : "";
		if (m) {
			let e = s.get(m);
			if (e && e.d >= l) return e.v;
		}
		let h = -Infinity;
		for (let n of p) {
			r[n] = t;
			let i = jn(e, r, n) ? Pn - f : -c(3 - t, l - 1, -d, -u, f + 1);
			if (r[n] = 0, o) return 0;
			if (i > h && (h = i), i > u && (u = i), u >= d) break;
		}
		return m && s.size < 2e5 && s.set(m, {
			d: l,
			v: h
		}), h;
	}, l = Mn(e, r);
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
		let n = jn(e, r, t);
		if (r[t] = 0, n) return {
			move: t,
			score: Pn,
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
function In(e, t, n = 3e3, r = 40) {
	let i = Mn(e), a = (t, n, r, i, a) => ({
		move: t,
		parent: n,
		kids: [],
		untried: a ? [] : Mn(e, i),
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
			n = i, l[n.move] = n.who, jn(e, l, n.move) && (r = n.who);
		}
		if (!r && n.untried.length) {
			let i = t.int(n.untried.length), o = n.untried[i];
			n.untried[i] = n.untried[n.untried.length - 1], n.untried.pop();
			let s = 3 - n.who;
			l[o] = s;
			let c = jn(e, l, o), u = a(o, n, s, l, c);
			n.kids.push(u), n = u, c && (r = s);
		}
		let i = 3 - n.who;
		if (!r) {
			if (e.gravity) for (; !r;) {
				let n = Mn(e, l);
				if (!n.length) break;
				let a = n[t.int(n.length)];
				l[a] = i, jn(e, l, a) && (r = i), i = 3 - i;
			}
			else {
				let n = 0;
				for (let e = 0; e < l.length; e++) l[e] || (u[n++] = e);
				for (; !r && n;) {
					let a = t.int(n), o = u[a];
					u[a] = u[--n], l[o] = i, jn(e, l, o) && (r = i), i = 3 - i;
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
function Ln(e, t, n, r, i = 0, a = "euclid") {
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
function Rn(e) {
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
function zn(e) {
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
function Bn(e, t) {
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
var Vn = [
	1,
	0,
	-1,
	0
], Hn = [
	0,
	1,
	0,
	-1
];
function Un(e, t, n, r, i = {}) {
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
			let c = t + Vn[r], u = e + Hn[r];
			i.wrapSample && (c = (c + o) % o, u = (u + a) % a), u < 0 || u >= a || c < 0 || c >= s[u].length || (f[r][n] |= 1 << l.get(s[u][c]));
		}
	}
	let p = d === 32 ? 4294967295 : (1 << d) - 1, m = u.map((e) => Math.log(e)), h = t * n, g = Math.max(1, Math.min(20, i.tries ?? 8)), _ = (e) => (e -= e >>> 1 & 1431655765, e = (e & 858993459) + (e >>> 2 & 858993459), (e + (e >>> 4) & 252645135) * 16843009 >>> 24);
	for (let e = 0; e < g; e++) {
		let e = new Uint32Array(h).fill(p >>> 0), a = 0, o = 0;
		for (let e = 0; e < d; e++) a += u[e], o += u[e] * m[e];
		let s = new Float64Array(h).fill(a), g = new Float64Array(h).fill(o), v = new Uint8Array(h).fill(d), y = new Float64Array(h);
		for (let e = 0; e < h; e++) y[e] = r.next() * 1e-6;
		let b = [], x = (e) => Math.log(s[e]) - g[e] / s[e] + y[e], S = new wt(h * 2), C = !0, ee = (t, n) => {
			let r = (e[t] & n) >>> 0;
			if (r === e[t]) return !0;
			for (let n = (e[t] & ~r) >>> 0; n; n &= n - 1) {
				let e = 31 - Math.clz32(n & -n);
				s[t] -= u[e], g[t] -= u[e] * m[e];
			}
			return e[t] = r, v[t] = _(r), r ? (v[t] > 1 && S.push(t, x(t)), b.push(t), !0) : !1;
		}, te = () => {
			for (; b.length;) {
				let r = b.pop(), a = r % t, o = (r - a) / t;
				for (let s = 0; s < 4; s++) {
					let c = a + Vn[s], l = o + Hn[s];
					if (i.periodic) c = (c + t) % t, l = (l + n) % n;
					else if (c < 0 || l < 0 || c >= t || l >= n) continue;
					let u = 0, d = e[r];
					for (; d;) {
						let e = 31 - Math.clz32(d & -d);
						u |= f[s][e], d &= d - 1;
					}
					if (!ee(l * t + c, u >>> 0)) return !1;
				}
			}
			return !0;
		};
		if (i.fixed && (i.fixed.forEach((e, r) => [...e].forEach((e, i) => {
			if (!C || r >= n || i >= t || e === "?") return;
			let a = l.get(e);
			C = a !== void 0 && ee(r * t + i, 1 << a);
		})), C &&= te(), !C)) return null;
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
			C = ee(t, 1 << o) && te();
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
var Wn = (e) => Math.round(e * 100) / 100 + 0;
function Gn(e, t, n = {}) {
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
	let y = n.scale ?? 1, [b, x] = n.offset ?? [0, 0], S = n.minArea ?? 0, C = Math.max(0, Math.min(4, Math.floor(n.smooth ?? 2))), ee = [];
	for (let e of _) {
		let t = Kn(e.map((t, n) => {
			let r = e[(n + 1) % e.length];
			return [(t[0] + r[0]) / 2, (t[1] + r[1]) / 2];
		}));
		if (t.length < 3) continue;
		let n = Jn(t);
		if (Math.abs(n) < S) continue;
		let r = t;
		for (let e = 0; e < C; e++) r = qn(r);
		ee.push({
			points: r.map(([e, t]) => [Wn(e * y + b), Wn(t * y + x)]),
			hole: n < 0,
			depth: 0,
			area: Wn(Math.abs(n) * y * y)
		});
	}
	for (let e of ee) {
		let t = e.points[0], n = 0;
		for (let r of ee) r !== e && r.area > e.area && Yn(t, r.points) && n++;
		e.depth = n;
	}
	return ee.sort((e, t) => e.depth - t.depth || t.area - e.area);
}
function Kn(e) {
	let t = e.length, n = [];
	for (let r = 0; r < t; r++) {
		let i = e[(r - 1 + t) % t], a = e[r], o = e[(r + 1) % t];
		(a[0] - i[0]) * (o[1] - a[1]) - (a[1] - i[1]) * (o[0] - a[0]) !== 0 && n.push(a);
	}
	return n;
}
function qn(e) {
	let t = [], n = e.length;
	for (let r = 0; r < n; r++) {
		let i = e[r], a = e[(r + 1) % n];
		t.push([i[0] * .75 + a[0] * .25, i[1] * .75 + a[1] * .25], [i[0] * .25 + a[0] * .75, i[1] * .25 + a[1] * .75]);
	}
	return t;
}
function Jn(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r[0] * i[1] - i[0] * r[1];
	}
	return -t / 2;
}
function Yn(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
// src/shared/algo/jsonata.ts
var k = (e) => Ze(e), A = (e, t) => Number.isFinite(Number(e)) && e !== null && e !== "" ? Number(e) : t, Xn = (e, t) => t.map((t) => ct(e, t)), j = (e, t) => {
	let n = Qe(e);
	if (!n) throw Error(`${t} : case [x, y] attendue`);
	return n;
}, Zn = (e) => Math.round(e * 1e3) / 1e3, Qn = (e, t) => e.kind === "rows" ? String(t ?? "").slice(0, 1) || " " : typeof t == "number" ? t : String(t);
function $n(e, t, n, r, i) {
	let a = [];
	for (let o = 0; o < n; o++) {
		let n = "";
		for (let a = 0; a < t; a++) n += e[o * t + a] ? r : i;
		a.push(n);
	}
	return a;
}
function er(e, t, n) {
	let r = D(e, n), i = Qe(t);
	if (!(!i || i[0] < 0 || i[1] < 0 || i[0] >= r.w || i[1] >= r.h)) return r.values[r.code[i[1] * r.w + i[0]]];
}
function tr(e, t, n) {
	let r = D(e), i = /* @__PURE__ */ new Map();
	for (let e of $e(t)) e[0] >= 0 && e[1] >= 0 && e[0] < r.w && e[1] < r.h && i.set(e[1] * r.w + e[0], Qn(r, n));
	return ot(e, r, i);
}
function nr(e, t) {
	let n = D(e);
	return dt(n, Qn(n, t));
}
function rr(e, t, n) {
	let r = D(e, n), i = k(n);
	return Xn(r, lt(r, j(t, "$gridFlood"), {
		diag: !!i.diag,
		match: i.match === "walkable" ? "walkable" : "same",
		max: A(i.max, Infinity)
	}));
}
function ir(e, t, n, r) {
	let i = D(e, r), a = k(r), o = Qn(i, n), s = lt(i, j(t, "$gridFill"), {
		diag: !!a.diag,
		match: a.match === "walkable" ? "walkable" : "same",
		max: A(a.max, Infinity)
	});
	return ot(e, i, new Map(s.map((e) => [e, o])));
}
function ar(e, t) {
	let n = D(e, t), r = k(t), i = r.values == null ? null : (Array.isArray(r.values) ? r.values : n.kind === "rows" ? [...String(r.values)] : [r.values]).map((e) => Qn(n, e)), { labels: a, list: o } = ut(n, {
		diag: !!r.diag,
		values: i
	}), s = o.map((e) => ({ ...e }));
	if (r.cells) {
		let e = s.map(() => []);
		for (let t = 0; t < a.length; t++) a[t] >= 0 && e[a[t]].length < 4096 && e[a[t]].push(ct(n, t));
		s.forEach((t, n) => t.cells = e[n]);
	}
	return s;
}
function or(e, t, n, r) {
	let i = D(e, r), a = k(r), o = yn(i, j(t, "$gridPath"), $e(n), Math.min(on, A(a.maxVisits, on))), s = o.found && a.smooth ? bn(i, o.cells) : o.cells;
	return {
		found: o.found,
		path: Xn(i, s),
		cost: o.found ? Zn(o.cost) : null,
		visited: o.visited
	};
}
function sr(e, t, n) {
	let r = D(e, n), i = xn(r, $e(t), A(k(n).max, Infinity)), a = [];
	for (let e = 0; e < r.h; e++) {
		let t = [];
		for (let n = 0; n < r.w; n++) {
			let a = i[e * r.w + n];
			t.push(a === Infinity ? -1 : Zn(a));
		}
		a.push(t);
	}
	return a;
}
function cr(e, t, n, r) {
	let i = D(e, r);
	return Tn(i, wn(i, $e(n)), j(t, "$gridNext"), !!k(r).flee);
}
function lr(e, t, n, r) {
	return En(D(e, r), j(t, "$gridReach"), A(n, 0));
}
function ur(e, t) {
	return tn(j(e, "$gridLine"), j(t, "$gridLine"));
}
function dr(e, t, n, r) {
	return nn(D(e, r), j(t, "$gridSight"), j(n, "$gridSight"), k(r).walk ? "walk" : "see");
}
function fr(e, t, n, r) {
	let i = D(e, r), a = k(r), o = an(i, j(t, "$gridFov"), A(n, 8));
	if (a.as === "mask") {
		let e = String(a.on ?? "1").slice(0, 1) || "1", t = String(a.off ?? "0").slice(0, 1) || "0";
		return Array.isArray(a.into) && a.into.forEach((t, n) => {
			let r = String(t);
			for (let t = 0; t < Math.min(r.length, i.w) && n < i.h; t++) r[t] === e && (o[n * i.w + t] = 1);
		}), $n(o, i.w, i.h, e, t);
	}
	let s = [];
	for (let e = 0; e < o.length; e++) o[e] && s.push(ct(i, e));
	return s;
}
function pr(e, t, n) {
	let r = D(e), i = k(n), a = i.ignore == null ? [] : (Array.isArray(i.ignore) ? i.ignore : r.kind === "rows" ? [...String(i.ignore)] : [i.ignore]).map((e) => Qn(r, e));
	return ft(r, A(t, 3), {
		diag: !!i.diag,
		ignore: a
	});
}
function mr(e, t, n, r) {
	let i = D(e, r), a = n === "up" || n === "left" || n === "right" ? n : "down", o = pt(i, Qn(i, t), a);
	return o ? st(i, o) : e;
}
function hr(e, t, n) {
	let r = D(e), i = k(n), a = Qn(r, i.alive ?? (r.kind === "rows" ? "#" : 1)), o = Qn(r, i.dead ?? (r.kind === "rows" ? "." : 0)), s = r.values.indexOf(a), c = new Uint8Array(r.w * r.h);
	for (let e = 0; e < c.length; e++) c[e] = +(r.code[e] === s);
	let l = mt(typeof t == "string" && t ? t : "B3/S23"), u = Math.max(1, Math.min(64, Math.floor(A(i.steps, 1))));
	for (let e = 0; e < u; e++) c = ht(c, r.w, r.h, l, !!i.wrap, i.edge === "alive");
	return st(r, c, [o, a]);
}
function gr(e, t) {
	let n = k(t), r = D(e, t), i;
	if (n.values == null) i = (e) => r.cost[e] === Infinity;
	else {
		let e = (Array.isArray(n.values) ? n.values : r.kind === "rows" ? [...String(n.values)] : [n.values]).map((e) => Qn(r, e)), t = new Set(e.map((e) => r.values.indexOf(e)).filter((e) => e >= 0));
		i = (e) => t.has(r.code[e]);
	}
	let a = Array.isArray(n.offset) ? [A(n.offset[0], 0), A(n.offset[1], 0)] : void 0, o = Gn(r, i, {
		border: n.border === "fill" ? "fill" : "empty",
		smooth: A(n.smooth, 2),
		scale: A(n.scale, 1),
		offset: a,
		minArea: A(n.minArea, 0)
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
			z: A(s.z, 0) + e.depth
		};
		return s.stroke && (n.stroke = s.stroke), s.line != null && (n.line = s.line), s.layer && (n.layer = s.layer), n;
	});
}
function _r(e, t, n, r) {
	return $n(e, t, n, String(r.floor ?? ".").slice(0, 1) || ".", String(r.wall ?? "#").slice(0, 1) || "#");
}
function vr(e, t, n, r) {
	let i = k(r), a = [
		"backtracker",
		"prim",
		"kruskal",
		"wilson"
	].includes(String(i.algo)) ? i.algo : "backtracker", o = _t(e, t, new O(n), a);
	return _r(o.open, o.w, o.h, i);
}
function yr(e, t, n, r) {
	let i = k(r), a = Math.max(1, Math.min(256, Math.floor(A(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(A(t, 1))));
	return _r(vt(a, o, new O(n), A(i.fill, .45), A(i.steps, 4), typeof i.rule == "string" ? i.rule : void 0, i.keep !== "all"), a, o, i);
}
function br(e, t, n, r) {
	let i = k(r), a = yt(e, t, new O(n), {
		min: A(i.min, 4),
		max: A(i.max, 10),
		depth: A(i.depth, 4)
	});
	return {
		rows: _r(a.floor, a.w, a.h, i),
		rooms: a.rooms
	};
}
function xr(e, t, n, r, i) {
	return bt(e, t, n, new O(r), A(k(i).max, 2e3));
}
function Sr(e, n, i) {
	let o = k(i), s = new O(o.seed ?? 0).next() * 1e3, c = A(o.scale, 1), l = Math.max(1, Math.min(8, Math.floor(A(o.octaves, 4)))), u = A(e, 0) * c + s, d = A(n, 0) * c - s * .7;
	return Zn(o.kind === "ridge" ? r(u, d, l) : o.kind === "warp" ? t(u, d, A(o.warp, .8), l) : a(u, d, s * .37, l));
}
function Cr(e, t, n) {
	let r = k(n), i = Math.max(1, Math.min(256, Math.floor(A(e, 1)))), a = Math.max(1, Math.min(256, Math.floor(A(t, 1)))), o = A(r.scale, .1), s = Array.isArray(r.levels) ? r.levels.filter(Array.isArray).map((e) => [A(e[0], Infinity), String(e[1] ?? "?").slice(0, 1)]) : null, c = {
		...r,
		scale: o
	}, l = [];
	for (let e = 0; e < a; e++) if (s) {
		let t = "";
		for (let n = 0; n < i; n++) {
			let r = Sr(n, e, c), i = s.find(([e]) => r < e) ?? s[s.length - 1];
			t += i ? i[1] : "?";
		}
		l.push(t);
	} else {
		let t = [];
		for (let n = 0; n < i; n++) t.push(Sr(n, e, c));
		l.push(t);
	}
	return l;
}
function wr(e, t, n, r, i) {
	if (!Array.isArray(e) || !e.length) throw Error("$genWfc : exemple attendu (lignes de texte)");
	let a = k(i), o = Math.max(1, Math.min(128, Math.floor(A(t, 1)))), s = Math.max(1, Math.min(128, Math.floor(A(n, 1)))), c = Array.isArray(a.fixed) ? a.fixed.map(String) : void 0, l = Un(e.map(String), o, s, new O(r), {
		periodic: !!a.periodic,
		wrapSample: !!a.wrapSample,
		fixed: c,
		tries: A(a.tries, 8)
	});
	if (!l) throw Error(c ? "$genWfc : cases imposées incompatibles avec l'exemple" : "$genWfc : pas de solution trouvée (autre graine, exemple plus riche)");
	return l;
}
function Tr(e, t, n, r) {
	let i = k(r), a = Math.max(1, Math.min(256, Math.floor(A(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(A(t, 1)))), s = Ln(a, o, new O(n), A(i.count, 8), A(i.relax, 0), i.metric === "manhattan" ? "manhattan" : "euclid"), c = [...String(i.values ?? "abcdefghijklmnopqrstuvwxyz")], l = [];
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
function Er(e, t) {
	if (!Array.isArray(e)) throw Error(`${t} : liste de points [x, y] attendue`);
	return e.map((e) => {
		let t = Array.isArray(e) ? e : [e?.x, e?.y];
		return [A(t[0], 0), A(t[1], 0)];
	});
}
function Dr(e) {
	let t = Rn(Er(e, "$delaunay"));
	return {
		triangles: t,
		edges: zn(t)
	};
}
function Or(e) {
	let t = Er(e, "$mst");
	if (t.length < 2) return [];
	let n = t.length === 2 ? [[0, 1]] : zn(Rn(t));
	if (!n.length) {
		let e = t.map((e, t) => t).sort((e, n) => t[e][0] - t[n][0] || t[e][1] - t[n][1]);
		n = e.slice(1).map((t, n) => [e[n], t]);
	}
	let r = n.map(([e, n]) => [
		e,
		n,
		Math.hypot(t[e][0] - t[n][0], t[e][1] - t[n][1])
	]);
	return Bn(t.length, r).map(([e, t, n]) => [
		e,
		t,
		Zn(n)
	]);
}
function kr(e) {
	return {
		n: e.n == null ? void 0 : A(e.n, 3),
		gravity: !!e.gravity,
		empty: typeof e.empty == "string" ? e.empty : void 0
	};
}
var Ar = (e, t) => [t % e.w, Math.floor(t / e.w)];
function jr(e, t) {
	let n = typeof t.empty == "string" ? t.empty.slice(0, 1) : ".";
	for (let t of Array.isArray(e) ? e : []) for (let e of String(t)) if (e !== n) return e;
	return "x";
}
function Mr(e, t) {
	let n = k(t), r = kn(e, jr(e, n), void 0, kr(n)), i = An(r);
	return {
		winner: i.who ? r.chars[i.who] : null,
		line: i.line.map((e) => Ar(r, e)),
		draw: !i.who && !Mn(r).length
	};
}
function Nr(e, t) {
	let n = k(t), r = kn(e, jr(e, n), void 0, kr(n));
	return An(r).who ? [] : Mn(r).map((e) => Ar(r, e));
}
function Pr(e, t, n, r) {
	let i = k(r), a = String(n ?? "x").slice(0, 1), o = kn(e, a, void 0, kr(i)), s = A(Array.isArray(t) ? t[0] : t, -1), c = -1;
	if (o.gravity) {
		for (let e = o.h - 1; e >= 0; e--) if (s >= 0 && s < o.w && !o.cells[e * o.w + s]) {
			c = e * o.w + s;
			break;
		}
	} else {
		let e = Qe(t);
		e && e[0] >= 0 && e[1] >= 0 && e[0] < o.w && e[1] < o.h && !o.cells[e[1] * o.w + e[0]] && (c = e[1] * o.w + e[0]);
	}
	return c < 0 ? e : ot(e, D(e), /* @__PURE__ */ new Map([[c, a]]));
}
function Fr(e, t, n) {
	let r = k(n), i = kn(e, String(t ?? "x").slice(0, 1), typeof r.opponent == "string" ? r.opponent : void 0, kr(r));
	if (An(i).who) return null;
	let a = Mn(i);
	if (!a.length) return null;
	let o = Math.max(1, Math.min(200, A(r.ms, 40))), s;
	if (r.algo === "mcts") {
		let e = i.cells, t = -1;
		for (let n of [1, 2]) {
			for (let r of a) {
				e[r] = n;
				let a = An(i, e).who === n;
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
		} : In(i, new O(r.seed ?? 1), Math.max(1, Math.min(1e5, A(r.iterations, 3e3))), o);
	} else s = Fn(i, Math.max(1, Math.min(20, A(r.depth, 12))), o);
	if (s.move < 0) return null;
	let c = Math.abs(s.score) >= 1e8 ? s.score > 0 ? "win" : "loss" : Zn(s.score);
	return {
		move: Ar(i, s.move),
		column: s.move % i.w,
		score: c,
		depth: s.depth,
		nodes: s.nodes
	};
}
function Ir(e, t) {
	let n = new O(t), r = Array.isArray(e) ? e.slice() : [];
	return xt(r, n), {
		value: r,
		seed: n.seed
	};
}
function Lr(e, t, n) {
	let r = new O(t), i = Array.isArray(e) ? e : [];
	if (!i.length) return {
		value: null,
		index: -1,
		seed: r.seed
	};
	let a;
	return a = Array.isArray(n) ? St(i.map((e, t) => A(n[t], 0)), r) : typeof n == "string" ? St(i.map((e) => A(e?.[n], 0)), r) : r.int(i.length), {
		value: a >= 0 ? i[a] : null,
		index: a,
		seed: r.seed
	};
}
function Rr(e, t, n) {
	let r = new O(n), i = Array.isArray(e) ? e.slice() : [];
	return i.length || (i = xt(Array.isArray(t) ? t.slice() : [], r)), {
		value: i.length ? i.shift() : null,
		bag: i,
		seed: r.seed
	};
}
function zr(e, t) {
	let n = new O(t);
	return {
		...Ct(String(e ?? ""), n),
		seed: n.seed
	};
}
var Br = (e, t) => j(e, t);
function Vr(e, t) {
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
function Hr(e) {
	let t = (t, n) => e.registerFunction(t, n);
	t("gridGet", er), t("gridSet", tr), t("gridFind", nr), t("gridFlood", rr), t("gridFill", ir), t("gridRegions", ar), t("gridPath", or), t("gridDistance", sr), t("gridNext", cr), t("gridReach", lr), t("gridLine", ur), t("gridSight", dr), t("gridFov", fr), t("gridMatches", pr), t("gridFall", mr), t("gridLife", hr), t("gridContours", gr), t("overwrite", Vr), t("genMaze", vr), t("genCave", yr), t("genDungeon", br), t("genPoisson", xr), t("genNoise", Cr), t("noise", Sr), t("genWfc", wr), t("genVoronoi", Tr), t("delaunay", Dr), t("mst", Or), t("boardWinner", Mr), t("boardMoves", Nr), t("boardPlay", Pr), t("boardBest", Fr), t("shuffled", Ir), t("pick", Lr), t("bag", Rr), t("roll", zr), t("lerp", (e, t, n) => Yt(A(e, 0), A(t, 0), A(n, 0))), t("remap", (e, t, n, r, i, a) => Xt(A(e, 0), A(t, 0), A(n, 1), A(r, 0), A(i, 1), !!a)), t("ease", (e, t) => Jt(String(e ?? "linear"), A(t, 0))), t("approach", (e, t, n) => Zt(A(e, 0), A(t, 0), A(n, 0))), t("angleDelta", (e, t) => Qt(A(e, 0), A(t, 0))), t("angleLerp", (e, t, n) => $t(A(e, 0), A(t, 0), A(n, 0))), t("damp", (e, t, n, r, i, a) => en(A(e, 0), A(t, 0), A(n, 0), A(r, .2), A(i, 1 / 60), A(a, Infinity)));
	let n = Math.PI / 180, r = (e) => Number.isFinite(e) ? Math.round(e * 1e6) / 1e6 + 0 : e;
	t("sin", (e) => r(Math.sin(A(e, 0) * n))), t("cos", (e) => r(Math.cos(A(e, 0) * n))), t("tan", (e) => r(Math.tan(A(e, 0) * n))), t("asin", (e) => r(Math.asin(Math.max(-1, Math.min(1, A(e, 0)))) / n)), t("acos", (e) => r(Math.acos(Math.max(-1, Math.min(1, A(e, 0)))) / n)), t("atan2", (e, t) => r(Math.atan2(A(e, 0), A(t, 0)) / n)), t("polar", (e, t, i, a) => {
		let o = A(e, 0), s = A(t, 0) * n;
		return [r(A(i, 0) + o * Math.cos(s)), r(A(a, 0) + o * Math.sin(s))];
	}), t("fsm", Ge), t("hexDistance", (e, t) => Nt(Br(e, "$hexDistance"), Br(t, "$hexDistance"))), t("hexNeighbors", (e) => Pt(Br(e, "$hexNeighbors"))), t("hexRing", (e, t) => It(Br(e, "$hexRing"), A(t, 1))), t("hexRange", (e, t) => Lt(Br(e, "$hexRange"), A(t, 1))), t("hexLine", (e, t) => Rt(Br(e, "$hexLine"), Br(t, "$hexLine"))), t("hexToPixel", (e, t, n) => zt(Br(e, "$hexToPixel"), A(t, 1), n === "flat" ? "flat" : "pointy").map(Zn)), t("hexFromPixel", (e, t, n) => {
		let r = Array.isArray(e) ? e : [0, 0];
		return Bt([A(r[0], 0), A(r[1], 0)], A(t, 1), n === "flat" ? "flat" : "pointy");
	}), t("graphPath", kt), t("graphReach", (e, t, n) => At(e, t, A(n, Infinity))), t("topoSort", jt);
}
// src/addons/interactive/helpers.ts
function Ur(e) {
	let t = ((Number(e) || 0) >>> 0) + 1831565813 >>> 0, n = t;
	return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), {
		value: ((n ^ n >>> 14) >>> 0) / 4294967296,
		seed: t
	};
}
function Wr(e, t) {
	let n = Ur(e), r = Math.max(1, Math.floor(Number(t) || 1));
	return {
		value: Math.floor(n.value * r),
		seed: n.seed
	};
}
function Gr(e, t, n) {
	let r = Number(e), i = Number(t), a = Number(n);
	return Math.min(a, Math.max(i, r));
}
function Kr(e) {
	let t = Math.max(0, Math.min(1e4, Math.floor(Number(e) || 0)));
	return Array.from({ length: t }, (e, t) => t);
}
function qr(e, t, n) {
	let r = String(t ?? "").split(".").filter(Boolean);
	if (!r.length) return n;
	let i = (e) => Array.isArray(e) ? e.slice() : e && typeof e == "object" ? { ...e } : e, a = i(e ?? {}), o = a;
	for (let e = 0; e < r.length - 1; e++) {
		let t = r[e], n = o[t];
		o[t] = i(n ?? (/^\d+$/.test(r[e + 1]) ? [] : {})), o = o[t];
	}
	return o[r[r.length - 1]] = n, a;
}
function Jr(e, t, n = 0) {
	let r = Math.max(0, Math.min(256, Math.floor(Number(e) || 0))), i = Math.max(0, Math.min(256, Math.floor(Number(t) || 0))), a = Number(n) || 0;
	return Array.from({ length: i }, () => Array.from({ length: r }, () => a));
}
function Yr(e) {
	if (!Array.isArray(e) || !e.length) return [];
	let t = e, n = t.length, r = Array.isArray(t[0]) ? t[0].length : 0, i = Array.from({ length: r }, () => Array.from({ length: n }, () => 0));
	for (let e = 0; e < n; e++) {
		let a = t[e];
		if (Array.isArray(a)) for (let t = 0; t < r; t++) i[t][n - 1 - e] = Number(a[t]) || 0;
	}
	return i;
}
function Xr(t) {
	t.registerFunction("rand", Ur), t.registerFunction("randInt", Wr), t.registerFunction("clamp", Gr), t.registerFunction("range", Kr), t.registerFunction("set", qr), t.registerFunction("matrix", Jr), t.registerFunction("rotate", Yr), Hr(t), t.registerFunction("mondePlace", i), t.registerFunction("mondeRemove", e), t.registerFunction("mondeParams", n), t.registerFunction("mondeAdd", async (e, t, n) => (await import("./edit-add-C4zb_h2J.js")).mondeAdd(e, t, n)), t.registerFunction("mondeTurn", async (e, t, n, r) => (await import("./edit-add-C4zb_h2J.js")).mondeTurn(e, t, n, r));
}
// src/shared/perf.ts
var Zr = /* @__PURE__ */ new Map(), Qr = 0;
function $r(e, t) {
	if (Qr === 0 || !Number.isFinite(t) || t < 0) return;
	let n = Zr.get(e);
	n ? (n.n++, n.sum += t, t > n.max && (n.max = t)) : Zr.set(e, {
		n: 1,
		sum: t,
		max: t
	});
}
// src/addons/interactive/store.ts
var ei = "sonic-store", ti = 262144, ni = 8, ri = 5, ii = 60, ai = () => new Promise((e) => {
	if (typeof document > "u" || document.hidden) return e();
	let t = setTimeout(e, 60);
	requestAnimationFrame(() => setTimeout(() => (clearTimeout(t), e())));
}), M = class extends u {
	constructor(...e) {
		super(...e), this.id = "", this.dataProvider = "", this.initial = null, this.reducer = "", this.maxStateBytes = ti, this.budgetMs = ni, this.history = 0, this.persist = "", this.historySkip = "", this.latest = "", this.pending = "", this.saveTimer = null, this.unwatchWrites = null, this.state = null, this.queue = [], this.evals = 0, this.draining = !1, this.compiled = null, this.historyStack = [], this.lastError = null, this.bootAction = "";
	}
	static {
		this.styles = d`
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
		this.unwatchWrites?.(), this.unwatchWrites = null, this.saveTimer && (clearTimeout(this.saveTimer), this.saveTimer = null, this.save()), this.id && Ve(this.id), super.disconnectedCallback();
	}
	updated(e) {
		if (e.has("id") || e.has("reducer") || e.has("initial") || e.has("dataProvider")) {
			let t = e.get("id");
			typeof t == "string" && t && t !== this.id && Ve(t), this.bootstrap();
		}
	}
	dpId() {
		return (this.dataProvider || this.id || "").trim();
	}
	bootstrap() {
		if (!this.id) return;
		this.compileReducer(), this.state = li(this.restore() ?? this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish(), this.watchExternalWrites(), Be({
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
				Xr(t), t.assign("random", () => {
					throw Error("$random interdit dans un reducer (utiliser $rand)");
				}), t.assign("now", () => {
					throw Error("$now interdit dans un reducer (utiliser $action.t)");
				}), t.assign("shuffle", () => {
					throw Error("$shuffle interdit dans un reducer (utiliser $shuffled(liste, graine))");
				}), this.compiled = t;
			} catch (e) {
				this.fail(oi(e));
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
					e && (y(e, { on: !0 }), await ai());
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
			this.state = si(this.state, v(e));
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
			$r(`store:${this.id || "?"}`, a);
			let o = this.evals++ < ri ? Math.max(this.budgetMs, ii) : this.budgetMs;
			if (a > o) {
				this.fail(`budget ${o}ms dépassé (${a.toFixed(1)}ms) : action « ${e.type} » ignorée, augmenter budget-ms`);
				return;
			}
			if (i === void 0) return;
			let s = li(i);
			if (di(s) > this.maxStateBytes) {
				this.fail(`état trop gros (max ${this.maxStateBytes} octets)`);
				return;
			}
			this.history > 0 && !this.skipsHistory(e.type) && (this.historyStack.push(this.state), this.historyStack.length > this.history && this.historyStack.shift()), this.state = s, this.lastError = null, this.publish();
		} catch (e) {
			this.fail(oi(e));
		}
	}
	reset() {
		this.state = li(this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish();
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
		E(this.id, e);
	}
	render() {
		return f``;
	}
};
T([s({ type: String })], M.prototype, "id", void 0), T([s({ type: String })], M.prototype, "dataProvider", void 0), T([s({ type: Object })], M.prototype, "initial", void 0), T([s({ type: String })], M.prototype, "reducer", void 0), T([s({
	type: Number,
	attribute: "max-state-bytes"
})], M.prototype, "maxStateBytes", void 0), T([s({
	type: Number,
	attribute: "budget-ms"
})], M.prototype, "budgetMs", void 0), T([s({ type: Number })], M.prototype, "history", void 0), T([s({ type: String })], M.prototype, "persist", void 0), T([s({
	type: String,
	attribute: "history-skip"
})], M.prototype, "historySkip", void 0), T([s({ type: String })], M.prototype, "latest", void 0), T([s({ type: String })], M.prototype, "pending", void 0), T([s({
	type: String,
	attribute: "boot-action"
})], M.prototype, "bootAction", void 0), M = T([o(ei)], M);
function oi(e) {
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
function si(e, t) {
	if (!e || typeof e != "object" || Array.isArray(e) || !t || typeof t != "object" || Array.isArray(t)) return e;
	let n = { ...t };
	return delete n.lastError, S() === x.Off ? li(n) : JSON.parse(JSON.stringify(n));
}
function ci(e) {
	if (Array.isArray(e)) return !0;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function li(e) {
	if (typeof e != "object" || !e) return typeof e == "number" ? Number.isFinite(e) ? e === 0 ? 0 : e : null : e;
	if (Object.isFrozen(e)) return e;
	if (!ci(e)) return li(JSON.parse(JSON.stringify(e)));
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) {
		let n = e[t];
		e[t] = n === void 0 || typeof n == "function" || typeof n == "symbol" ? null : li(n);
	}
	else {
		let t = e;
		for (let e of Object.keys(t)) {
			let n = t[e];
			n === void 0 || typeof n == "function" || typeof n == "symbol" ? delete t[e] : t[e] = li(n);
		}
	}
	return Object.freeze(e);
}
var ui = /* @__PURE__ */ new WeakMap();
function di(e) {
	if (e == null) return 4;
	if (typeof e == "string") return JSON.stringify(e).length;
	if (typeof e != "object") return String(JSON.stringify(e)).length;
	let t = ui.get(e);
	if (t !== void 0) return t;
	let n = 2;
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) n += +!!t + di(e[t]);
	else {
		let t = !0;
		for (let r of Object.keys(e)) n += +!t + JSON.stringify(r).length + 1 + di(e[r]), t = !1;
	}
	return Object.isFrozen(e) && ui.set(e, n), n;
}
// src/addons/interactive/keyboard.ts
var fi = "sonic-keyboard", pi = 256, mi = 6e4;
function hi(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, pi)) if (typeof r == "string" && r) n[e] = r;
	else if (r && typeof r == "object" && typeof r.type == "string" && r.type) {
		let { type: t, payload: i } = r;
		n[e] = i === void 0 ? { type: t } : {
			type: t,
			payload: i
		};
	}
	return n;
}
function gi(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, pi)) {
		if (!Array.isArray(r) || r.length < 2) continue;
		let [t, i] = [Number(r[0]), Number(r[1])];
		Number.isFinite(t) && Number.isFinite(i) && (n[e] = [Math.min(mi, Math.max(0, t)), Math.min(mi, Math.max(0, i))]);
	}
	return n;
}
function _i(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = hi(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = gi(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	for (let e of ["keyup", "disabled"]) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = de(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var N = class extends u {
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
		this.styles = d`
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
			keymap: hi(this.keymap) ?? {},
			repeat: gi(this.repeat) ?? {},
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
			t && this.unsubs.push(w(t, (t) => {
				let { settings: n, invalid: r } = _i(t);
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
		}, n === "repeat" && this.publish(), this.target && E(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return this.scope === "focus" ? f`<slot></slot>` : f``;
	}
};
T([s({ type: String })], N.prototype, "target", void 0), T([s({ type: Object })], N.prototype, "keymap", void 0), T([s({ type: String })], N.prototype, "scope", void 0), T([s({ type: Object })], N.prototype, "repeat", void 0), T([s({ type: Boolean })], N.prototype, "keyup", void 0), T([s({
	type: Boolean,
	attribute: "dispatch-event"
})], N.prototype, "dispatchEventFlag", void 0), T([s({ type: Boolean })], N.prototype, "disabled", void 0), T([s({ type: String })], N.prototype, "control", void 0), T([s({ type: String })], N.prototype, "params", void 0), T([s({
	type: String,
	attribute: "out-data-provider"
})], N.prototype, "outDataProvider", void 0), N = T([o(fi)], N);
// src/shared/device/rumble.ts
var vi = (e, t) => {
	let n = Number(e);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : t;
};
function yi(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.duration ?? t.ms), r = t.pad, i = r == null || r === "" ? void 0 : Number(r);
	return {
		duration: Number.isFinite(n) && n > 0 ? Math.min(5e3, Math.round(n)) : 200,
		strong: vi(t.strong, .8),
		weak: vi(t.weak, .5),
		pad: i !== void 0 && Number.isInteger(i) && i >= 0 ? i : void 0
	};
}
function bi(e) {
	let t = e;
	if (!t) return !1;
	let n = t.vibrationActuator;
	return n && typeof n.playEffect == "function" ? !Array.isArray(n.effects) || n.effects.includes("dual-rumble") : typeof t.hapticActuators?.[0]?.pulse == "function";
}
async function xi(e, t) {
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
async function Si(e) {
	let t = e, n = t.vibrationActuator;
	try {
		n && typeof n.reset == "function" ? await n.reset() : typeof t.hapticActuators?.[0]?.pulse == "function" && await t.hapticActuators[0].pulse(0, 1);
	} catch {}
}
function Ci(e) {
	return e === void 0 ? "Aucune manette visible : appuyer sur un de ses boutons pour la montrer au navigateur." : `Aucune manette n° ${e} : appuyer sur un de ses boutons pour la montrer au navigateur.`;
}
var wi = class {
	constructor(e) {
		this.onChange = e, this.seq = 0, this.running = 0;
	}
	get active() {
		return this.running > 0;
	}
	async play(e, t) {
		let n = ++this.seq, r = e.map((e) => xi(e, t));
		this.running = e.length, this.onChange();
		let i = await Promise.allSettled(r);
		n === this.seq && (this.running = 0, this.onChange());
		let a = i.find((e) => e.status === "rejected");
		if (a) throw a.reason;
	}
	async stop(e) {
		this.seq++, await Promise.all(e.map((e) => Si(e))), this.running = 0, this.onChange();
	}
	reset() {
		this.seq++, this.running = 0;
	}
}, Ti = "sonic-gamepad";
function Ei(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.deadzone !== void 0 && t.deadzone !== null && t.deadzone !== "") {
		let e = typeof t.deadzone == "boolean" ? void 0 : fe(t.deadzone, 0, .95);
		e === void 0 ? r.push("deadzone") : n.deadzone = e;
	}
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = hi(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = gi(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	return {
		settings: n,
		invalid: r
	};
}
var Di = {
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
}, P = class extends u {
	constructor(...e) {
		super(...e), this.target = "", this.keymap = {
			"dpad-left": "left",
			"dpad-right": "right",
			"dpad-up": "rotate",
			"dpad-down": "soft-drop",
			a: "rotate",
			b: "drop",
			start: "pause"
		}, this.deadzone = .25, this.repeat = {}, this.dataProvider = "", this.outDataProvider = "", this.params = "", this.dispatchEventFlag = !1, this.control = "", this.connected = !1, this.raf = 0, this.prev = /* @__PURE__ */ new Map(), this.heldTimers = /* @__PURE__ */ new Map(), this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.published = "", this.unlistenControl = null, this.rumbleTrigger = new ue(), this.stopTrigger = new ue(), this.rumbleError = null, this.rumbles = new wi(() => this.publishStatus()), this.onConnect = () => this.scan(), this.onDisconnect = () => this.scan();
	}
	static {
		this.styles = d`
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
		e && (this.unlistenParams = w(e, (e) => {
			let { settings: t, invalid: n } = Ei(e);
			this.live = t, this.liveInvalid = n, this.publishStatus();
		}));
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, this.rumbleTrigger.reset(), this.stopTrigger.reset();
		let e = this.control.trim();
		e && (this.unlistenControl = w(e, (e) => {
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
		let t = yi(e), n = t.pad ?? 0, r = typeof navigator.getGamepads == "function" ? this.padAt(n) : void 0;
		if (!r) return this.rumbleFailed(Ci(n));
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
			keymap: hi(this.keymap) ?? {},
			repeat: gi(this.repeat) ?? {},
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
				supported: bi(i),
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
			let n = Di[r];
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
		t && (n.repeat = !0), this.target && E(this.target, n), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: n,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return f``;
	}
};
T([s({ type: String })], P.prototype, "target", void 0), T([s({ type: Object })], P.prototype, "keymap", void 0), T([s({ type: Number })], P.prototype, "deadzone", void 0), T([s({ type: Object })], P.prototype, "repeat", void 0), T([s({ type: String })], P.prototype, "dataProvider", void 0), T([s({
	type: String,
	attribute: "out-data-provider"
})], P.prototype, "outDataProvider", void 0), T([s({ type: String })], P.prototype, "params", void 0), T([s({
	type: Boolean,
	attribute: "dispatch-event"
})], P.prototype, "dispatchEventFlag", void 0), T([s({ type: String })], P.prototype, "control", void 0), T([l()], P.prototype, "connected", void 0), P = T([o(Ti)], P);
var F = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t, Oi = (e) => Math.min(1, Math.max(0, e));
function ki(e, t, n, r) {
	return {
		x: F(e),
		y: F(t),
		nx: F(n ? Oi(e / n) : 0, 4),
		ny: F(r ? Oi(t / r) : 0, 4)
	};
}
var Ai = 100, ji = {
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
function Mi(e) {
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e < -Math.PI;) e += 2 * Math.PI;
	return e;
}
var Ni = class {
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
		}, this.multi = !1, this.moved = !1, this.longFired = !1, this.panned = !1, this.lastTap = -Infinity, this.base = null, this.dragging = !1, this.dragDone = !1, this.lastDragMove = -Infinity, this.pendingDrag = null, this.samples = [], this.dragInfo = { ...ji }, this.lastOpts = null, this.scale = 1, this.rotation = 0;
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
				let t = this.base.scale * (e.d / this.base.d), n = this.base.rotation + Mi(e.a - this.base.a), a = t / this.scale, o = n - this.rotation;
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
		}); this.samples.length > 2 && e.t - this.samples[0].t > Ai;) this.samples.shift();
	}
	dragPayload(e, t, n) {
		let r = this.velocity(), i = {
			...ki(e, t, n.width, n.height),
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
				payload: ki(this.start.x, this.start.y, t.width, t.height)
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
			start: ki(this.start.x, this.start.y, e.width, e.height)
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
				let n = Math.abs(i) > Math.abs(a) ? i > 0 ? "swipe-right" : "swipe-left" : a > 0 ? "swipe-down" : "swipe-up", o = ki(this.start.x, this.start.y, t.width, t.height);
				r.push({
					type: n,
					payload: {
						...o,
						dx: F(i),
						dy: F(a),
						start: o,
						end: ki(e.x, e.y, t.width, t.height)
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
function Pi(e) {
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
var Fi = /* @__PURE__ */ new Set([
	"pan",
	"pinch",
	"drag",
	"drag:move"
]), Ii = "sonic-gesture", Li = [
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
], Ri = [
	"drag",
	"pan",
	"pinch",
	"wheel",
	"press",
	"dragEvents"
], zi = /* @__PURE__ */ new Set([
	"tap",
	"double-tap",
	"long-press"
]);
function Bi(e) {
	if (!zi.has(e.type) || !e.payload || "nx" in e.payload) return e;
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
var Vi = /* @__PURE__ */ new Set([
	"pan",
	"pan-end",
	"pinch-start",
	"pinch",
	"pinch-end"
]);
function Hi(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let [e, i, a] of Li) {
		let o = t[e];
		if (o == null || o === "") continue;
		let s = typeof o == "boolean" ? void 0 : fe(o, i, a);
		s === void 0 ? r.push(e) : n[e] = s;
	}
	for (let e of Ri) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = de(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var I = class extends u {
	constructor(...e) {
		super(...e), this.target = "", this.swipeThreshold = 40, this.longPressMs = 450, this.doubleTapMs = 280, this.drag = !1, this.pan = !1, this.pinch = !1, this.wheel = !1, this.press = !1, this.dragEvents = !1, this.rate = 30, this.scrollAxis = "", this.passthrough = !1, this.stateProvider = "", this.dispatchEventFlag = !1, this.params = "", this.live = {}, this.unlistenParams = null, this.tracker = new Ni(), this.longTimer = null, this.queue = [], this.frame = null, this.pressed = /* @__PURE__ */ new Set(), this.onDown = (e) => {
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
		this.styles = d`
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
		e && (this.unlistenParams = w(e, (e) => {
			this.live = Hi(e).settings;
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
			let e = Bi(t);
			Fi.has(e.type) ? (this.queue.push(e), this.frame ??= requestAnimationFrame(() => this.flush())) : (this.flush(), this.emit(e), this.publishState());
		}
	}
	passthroughFilter(e) {
		this.tracker.size >= 2 && (this.multi = !0);
		let t = e.filter((e) => {
			let t = e.payload;
			return e.type === "pinch" && t?.source === "wheel" || this.multi && Vi.has(e.type);
		});
		return this.tracker.size === 0 && (this.multi = !1), t;
	}
	flush() {
		if (this.frame != null && (cancelAnimationFrame(this.frame), this.frame = null), !this.queue.length) return;
		let e = Pi(this.queue);
		this.queue = [];
		for (let t of e) this.emit(t);
		this.publishState();
	}
	publishState() {
		this.stateProvider && y(this.stateProvider, this.tracker.state());
	}
	emit(e) {
		this.target && E(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
		return f`<slot></slot>`;
	}
};
T([s({ type: String })], I.prototype, "target", void 0), T([s({
	type: Number,
	attribute: "swipe-threshold"
})], I.prototype, "swipeThreshold", void 0), T([s({
	type: Number,
	attribute: "long-press-ms"
})], I.prototype, "longPressMs", void 0), T([s({
	type: Number,
	attribute: "double-tap-ms"
})], I.prototype, "doubleTapMs", void 0), T([s({ type: Boolean })], I.prototype, "drag", void 0), T([s({ type: Boolean })], I.prototype, "pan", void 0), T([s({ type: Boolean })], I.prototype, "pinch", void 0), T([s({ type: Boolean })], I.prototype, "wheel", void 0), T([s({ type: Boolean })], I.prototype, "press", void 0), T([s({
	type: Boolean,
	attribute: "drag-events"
})], I.prototype, "dragEvents", void 0), T([s({ type: Number })], I.prototype, "rate", void 0), T([s({
	type: String,
	reflect: !0,
	attribute: "scroll"
})], I.prototype, "scrollAxis", void 0), T([s({ type: Boolean })], I.prototype, "passthrough", void 0), T([s({
	type: String,
	attribute: "state-provider"
})], I.prototype, "stateProvider", void 0), T([s({
	type: Boolean,
	attribute: "dispatch-event"
})], I.prototype, "dispatchEventFlag", void 0), T([s({ type: String })], I.prototype, "params", void 0), I = T([o(Ii)], I);
// src/shared/dp-path.ts
function Ui(e) {
	return e.includes(".") ? _(e) : ee.get(e);
}
// src/addons/interactive/action.ts
var Wi = "sonic-action", Gi = class extends u {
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
		this.styles = d`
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
		e && (t.repeat = !0), this.target && E(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
			t = JSON.parse(JSON.stringify(Ui(e).get() ?? null));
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
		return f`<slot
      @click=${this.onClick}
      @pointerdown=${this.onPointerDown}
      @touchstart=${this.onTouchStart}
      @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerUp}
    ></slot>`;
	}
};
T([s({ type: String })], Gi.prototype, "target", void 0), T([s({ type: String })], Gi.prototype, "type", void 0), T([s({ type: Object })], Gi.prototype, "payload", void 0), T([s({
	type: String,
	attribute: "payload-from"
})], Gi.prototype, "payloadFrom", void 0), T([s({
	type: String,
	attribute: "hold-repeat"
})], Gi.prototype, "holdRepeat", void 0), T([s({ type: String })], Gi.prototype, "trigger", void 0), T([s({
	type: Boolean,
	attribute: "dispatch-event"
})], Gi.prototype, "dispatchEventFlag", void 0), Gi = T([o(Wi)], Gi);
// src/addons/interactive/ticker.ts
var Ki = "sonic-ticker", qi = 3e4, L = class extends u {
	constructor(...e) {
		super(...e), this.target = "", this.interval = 500, this.intervalKey = "", this.runningKey = "", this.mode = "interval", this.background = !1, this.patient = !1, this.since = "", this.dispatchEventFlag = !1, this.timer = null, this.raf = 0, this.last = 0, this.acc = 0, this.onVis = () => {
			this.background && this.mode === "interval" || (document.hidden ? this.stop() : this.restart());
		};
	}
	static {
		this.styles = d`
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
					t < r || (t = this.since ? Math.max(0, r - qi) : 0, this.emit(1e3));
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
		this.target && E(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return f``;
	}
};
T([s({ type: String })], L.prototype, "target", void 0), T([s({ type: Number })], L.prototype, "interval", void 0), T([s({
	type: String,
	attribute: "interval-key"
})], L.prototype, "intervalKey", void 0), T([s({
	type: String,
	attribute: "running-key"
})], L.prototype, "runningKey", void 0), T([s({ type: String })], L.prototype, "mode", void 0), T([s({ type: Boolean })], L.prototype, "background", void 0), T([s({ type: Boolean })], L.prototype, "patient", void 0), T([s({ type: String })], L.prototype, "since", void 0), T([s({
	type: Boolean,
	attribute: "dispatch-event"
})], L.prototype, "dispatchEventFlag", void 0), L = T([o(Ki)], L);
// src/addons/interactive/trigger-core.ts
function Ji(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = e;
	for (let e of n.split(".")) {
		if (typeof r != "object" || !r || e === "__proto__" || e === "constructor" || e === "prototype") return;
		r = r[e];
	}
	return r;
}
function Yi(e) {
	return typeof e == "string" ? e !== "" && e !== "false" && e !== "0" : !!e;
}
function Xi(e, t) {
	let n = (e) => Number(e), r = [];
	t.equals !== "" && r.push(String(e) === t.equals), t.not !== "" && r.push(e != null && String(e) !== t.not);
	let i = (t, r) => {
		let i = typeof e == "number" ? e : e == null || e === "" ? NaN : Number(e);
		return Number.isFinite(i) && Number.isFinite(n(t)) && r(i, n(t));
	};
	return t.gt !== "" && r.push(i(t.gt, (e, t) => e > t)), t.gte !== "" && r.push(i(t.gte, (e, t) => e >= t)), t.lt !== "" && r.push(i(t.lt, (e, t) => e < t)), t.lte !== "" && r.push(i(t.lte, (e, t) => e <= t)), (t.truthy || r.length === 0) && r.push(Yi(e)), r.every(Boolean);
}
var Zi = class {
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
}, Qi = (e) => e < 0 ? 0 : e > 1 ? 1 : e, $i = .5, ea = .02, ta = class {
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
			vel: Qi(Math.abs(this.speed) / e),
			peak: t,
			peakVel: Qi(t / e),
			moving: Math.abs(this.speed) > ea * e
		};
	}
	update(e, t) {
		this.lastValues = t;
		let n = this.prev ? (e - this.prevT) / 1e3 : 0;
		if (!this.prev || this.prev.length !== t.length || n <= 0 || n > $i) return this.prev = t, this.prevT = e, this.lastT = e, this.speed = 0, this.accel = 0, this.peaks = [], this.output();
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
function na(e, t, n, r) {
	let i = Math.round(Math.min(t, n)), a = Math.round(Math.max(t, n)), o = i + Qi(Number.isFinite(e) ? e : 0) * (a - i), s = Math.round(o);
	if (!r || r.length === 0) return Math.max(i, Math.min(a, s));
	let c = new Set(r.map((e) => (Math.round(e) % 12 + 12) % 12)), l = Math.max(i, Math.min(a, s)), u = Infinity;
	for (let e = i; e <= a; e++) {
		if (!c.has((e - i) % 12)) continue;
		let t = Math.abs(e - o);
		t < u && (u = t, l = e);
	}
	return l;
}
function ra(e) {
	let t = e.split(",").map((e) => Number(e.trim()));
	if (t.length === 2 && t.every((e) => Number.isFinite(e) && e >= 0 && e <= 127)) return [t[0], t[1]];
}
function ia(e) {
	let t = e.trim();
	if (!t) return;
	let n = t.split(",").map((e) => Number(e.trim()));
	return n.every((e) => Number.isFinite(e)) ? n : void 0;
}
// src/addons/interactive/trigger.ts
var aa = "sonic-trigger", oa = 100, sa = 2e3, ca = [
	"equals",
	"not",
	"gt",
	"gte",
	"lt",
	"lte"
], la = [
	"gt",
	"gte",
	"lt",
	"lte"
], ua = 36e5;
function da(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of ca) {
		if (!(e in t)) continue;
		let i = t[e];
		i === null || i === "" ? n[e] = "" : typeof i == "string" || typeof i == "number" && Number.isFinite(i) || typeof i == "boolean" ? n[e] = String(i) : r.push(e);
	}
	let i = de(t.truthy);
	i !== void 0 && (n.truthy = i);
	let a = fe(t.holdMs, 0, ua);
	a !== void 0 && (n.holdMs = a);
	let o = fe(t.cooldownMs, 0, ua);
	o !== void 0 && (n.cooldownMs = o), t.mode === "edge" || t.mode === "repeat" ? n.mode = t.mode : t.mode !== void 0 && t.mode !== null && t.mode !== "" && r.push("mode");
	let s = de(t.disabled);
	return s !== void 0 && (n.disabled = s), {
		settings: n,
		invalid: r
	};
}
var R = class extends u {
	constructor(...e) {
		super(...e), this.source = "", this.key = "", this.equals = "", this.not = "", this.gt = "", this.gte = "", this.lt = "", this.lte = "", this.truthy = !1, this.holdMs = 0, this.cooldownMs = 1e3, this.mode = "edge", this.target = "", this.type = "trigger", this.endType = "", this.payload = "", this.disabled = !1, this.emit = "", this.emitProvider = "", this.emitTrigger = "", this.note = "60", this.noteKey = "", this.noteRange = "48,72", this.scale = "", this.velSource = "", this.velKey = "vel", this.velMin = .3, this.durS = .25, this.ch = 0, this.stateProvider = "", this.outDataProvider = "", this.params = "", this.machine = new Zi({
			holdMs: 0,
			cooldownMs: 1e3,
			mode: "edge"
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.velData = void 0, this.unlistenVel = null, this.emitCount = 0, this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.held = null, this.lastNote = null, this.lastVel = 0;
	}
	static {
		this.styles = d`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenVelocity(), this.listenParams(), this.initEmit(), this.timer = window.setInterval(() => this.evaluate(), oa);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenVel?.(), this.unlistenVel = null, this.unlistenParams?.(), this.unlistenParams = null, this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]), this.held = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen(), e.has("velSource") && this.listenVelocity(), e.has("emitTrigger") && this.initEmit(), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("disabled") && this.settings().disabled && this.suspend(), (e.has("stateProvider") || e.has("outDataProvider")) && (this.published = "", this.publish(Ji(this.data, this.key)));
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
		e && (this.unlistenParams = w(e, (e) => {
			let t = this.settings().disabled, { settings: n, invalid: r } = da(e);
			this.live = n, this.liveInvalid = r, !t && this.settings().disabled && this.suspend(), this.evaluate();
		}));
	}
	configError(e) {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		for (let t of la) if (e[t] !== "" && !Number.isFinite(Number(e[t]))) return `${t} : nombre attendu (reçu "${e[t]}")`;
		if (this.mode !== "edge" && this.mode !== "repeat" && this.live.mode === void 0) return `mode inconnu : "${String(this.mode)}" (edge | repeat)`;
		let t = this.payload.trim();
		if (t) {
			if (t.length > sa) return `payload trop long (> ${sa} caractères) : ignoré`;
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
		return f``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = w(e, (e) => {
			this.data = e, this.evaluate();
		}));
	}
	listenVelocity() {
		this.unlistenVel?.(), this.unlistenVel = null, this.velData = void 0;
		let e = this.velSource.trim();
		e && (this.unlistenVel = w(e, (e) => {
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
		let t = Ji(this.velSource.trim() === this.source.trim() ? this.data : this.velData, this.velKey.trim() || "vel"), n = typeof t == "number" ? t : Number(t), r = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
		return Math.round((e + (1 - e) * r) * 1e3) / 1e3;
	}
	pickNote(e) {
		let t = this.noteKey.trim();
		if (!t) {
			let e = Number(this.note);
			return Number.isFinite(e) && String(this.note).trim() !== "" ? Math.round(e) : this.note.trim() || 60;
		}
		let n = Ji(e, t), r = typeof n == "number" ? n : Number(n), [i, a] = ra(this.noteRange) ?? [48, 72];
		return na(r, i, a, ia(this.scale));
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
		let n = Ji(this.data, this.key), r = !t.disabled && Xi(n, t), i = this.machine.step(e, r), a = this.target.trim();
		for (let e of i) e === "fire" ? this.emitFire(this.data) : this.emitEnd(), a && (e === "fire" ? E(a, {
			type: this.type || "trigger",
			payload: this.buildPayload(n)
		}) : this.endType.trim() && E(a, {
			type: this.endType.trim(),
			payload: { value: n }
		}));
		this.publish(n);
	}
	buildPayload(e) {
		let t = {}, n = this.payload.trim();
		if (n && n.length <= sa) try {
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
			value: Ji(this.data, this.key) ?? null,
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
T([s({ type: String })], R.prototype, "source", void 0), T([s({ type: String })], R.prototype, "key", void 0), T([s({ type: String })], R.prototype, "equals", void 0), T([s({ type: String })], R.prototype, "not", void 0), T([s({ type: String })], R.prototype, "gt", void 0), T([s({ type: String })], R.prototype, "gte", void 0), T([s({ type: String })], R.prototype, "lt", void 0), T([s({ type: String })], R.prototype, "lte", void 0), T([s({ type: Boolean })], R.prototype, "truthy", void 0), T([s({
	type: Number,
	attribute: "hold-ms"
})], R.prototype, "holdMs", void 0), T([s({
	type: Number,
	attribute: "cooldown-ms"
})], R.prototype, "cooldownMs", void 0), T([s({ type: String })], R.prototype, "mode", void 0), T([s({ type: String })], R.prototype, "target", void 0), T([s({ type: String })], R.prototype, "type", void 0), T([s({
	type: String,
	attribute: "end-type"
})], R.prototype, "endType", void 0), T([s({ type: String })], R.prototype, "payload", void 0), T([s({ type: Boolean })], R.prototype, "disabled", void 0), T([s({ type: String })], R.prototype, "emit", void 0), T([s({
	type: String,
	attribute: "emit-provider"
})], R.prototype, "emitProvider", void 0), T([s({
	type: String,
	attribute: "emit-trigger"
})], R.prototype, "emitTrigger", void 0), T([s({ type: String })], R.prototype, "note", void 0), T([s({
	type: String,
	attribute: "note-key"
})], R.prototype, "noteKey", void 0), T([s({
	type: String,
	attribute: "note-range"
})], R.prototype, "noteRange", void 0), T([s({ type: String })], R.prototype, "scale", void 0), T([s({
	type: String,
	attribute: "vel-source"
})], R.prototype, "velSource", void 0), T([s({
	type: String,
	attribute: "vel-key"
})], R.prototype, "velKey", void 0), T([s({
	type: Number,
	attribute: "vel-min"
})], R.prototype, "velMin", void 0), T([s({
	type: Number,
	attribute: "dur-s"
})], R.prototype, "durS", void 0), T([s({ type: Number })], R.prototype, "ch", void 0), T([s({
	type: String,
	attribute: "state-provider"
})], R.prototype, "stateProvider", void 0), T([s({
	type: String,
	attribute: "out-data-provider"
})], R.prototype, "outDataProvider", void 0), T([s({ type: String })], R.prototype, "params", void 0), R = T([o(aa)], R);
// src/addons/interactive/motion.ts
var fa = "sonic-motion", pa = 50, ma = 6e4, ha = [
	"smoothMs",
	"speedMax",
	"idleMs",
	"peakMs"
];
function ga(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of ha) {
		let i = t[e];
		if (i == null || i === "") continue;
		let a = e === "speedMax" ? fe(i, .001, 1e6) : fe(i, 0, ma);
		a === void 0 || typeof i == "boolean" || typeof i == "object" ? r.push(e) : n[e] = a;
	}
	return {
		settings: n,
		invalid: r
	};
}
var _a = {
	value: 0,
	values: [],
	speed: 0,
	accel: 0,
	vel: 0,
	peak: 0,
	peakVel: 0,
	moving: !1
}, z = class extends u {
	constructor(...e) {
		super(...e), this.source = "", this.keys = "", this.smoothMs = 60, this.speedMax = 2, this.idleMs = 120, this.peakMs = 150, this.outDataProvider = "", this.params = "", this.tracker = new ta({
			smoothMs: 60,
			speedMax: 2,
			idleMs: 120,
			peakMs: 150
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.last = _a, this.live = {}, this.liveInvalid = [], this.unlistenParams = null;
	}
	static {
		this.styles = d`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenParams(), this.publish(this.last), this.timer = window.setInterval(() => this.idle(), pa);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenParams?.(), this.unlistenParams = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("keys")) && (this.tracker.reset(), this.last = _a, this.listen(), this.publish(this.last)), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("outDataProvider") && (this.published = "", this.publish(this.last));
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = w(e, (e) => {
			let { settings: t, invalid: n } = ga(e);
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
		return f``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = w(e, (e) => {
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
			let t = Ji(this.data, e), r = typeof t == "number" ? t : t == null || t === "" ? NaN : Number(t);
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
T([s({ type: String })], z.prototype, "source", void 0), T([s({ type: String })], z.prototype, "keys", void 0), T([s({
	type: Number,
	attribute: "smooth-ms"
})], z.prototype, "smoothMs", void 0), T([s({
	type: Number,
	attribute: "speed-max"
})], z.prototype, "speedMax", void 0), T([s({
	type: Number,
	attribute: "idle-ms"
})], z.prototype, "idleMs", void 0), T([s({
	type: Number,
	attribute: "peak-ms"
})], z.prototype, "peakMs", void 0), T([s({
	type: String,
	attribute: "out-data-provider"
})], z.prototype, "outDataProvider", void 0), T([s({ type: String })], z.prototype, "params", void 0), z = T([o(fa)], z);
// src/addons/interactive/matrix.ts
var va = "sonic-matrix";
function ya(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function ba(e, t) {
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
function xa(e) {
	let t = (e ?? "").trim();
	if (!t) return;
	let n = Number(t);
	return Number.isFinite(n) ? n : t;
}
var B = class extends te(u) {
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
		this.styles = d`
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
		let e = this.props, t = e ? ya(e, this.key) : void 0;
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
		let e = this.props, t = e ? ya(e, this.ghostKey) : void 0;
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
			let e = this.props, t = e ? ya(e, this.labelKey) : void 0;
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
		}, o = xa(this.paintValue);
		o !== void 0 && (a.paint = o);
		let s = {
			type: "matrix:cell",
			payload: a
		};
		this.target && E(this.target, s), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: s,
			bubbles: !0,
			composed: !0
		}));
	}
	paintTo(e) {
		let t = this.stroke;
		if (!t) return;
		let n = this.readGrid()[0]?.length ?? 0, r = t.last ? ba(t.last, e) : [e];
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
		return f`<canvas
      @click=${this.onClick}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onUp}
    ></canvas>`;
	}
};
T([s({ type: String })], B.prototype, "key", void 0), T([s({ type: Number })], B.prototype, "cols", void 0), T([s({ type: Object })], B.prototype, "palette", void 0), T([s({ type: String })], B.prototype, "cell", void 0), T([s({ type: Number })], B.prototype, "gap", void 0), T([s({ type: Number })], B.prototype, "radius", void 0), T([s({
	type: String,
	attribute: "ghost-key"
})], B.prototype, "ghostKey", void 0), T([s({
	type: String,
	attribute: "label-key"
})], B.prototype, "labelKey", void 0), T([s({ type: String })], B.prototype, "target", void 0), T([s({
	type: String,
	reflect: !0
})], B.prototype, "emit", void 0), T([s({
	type: Boolean,
	reflect: !0
})], B.prototype, "paint", void 0), T([s({
	type: String,
	attribute: "paint-value"
})], B.prototype, "paintValue", void 0), T([s({
	type: Boolean,
	attribute: "dispatch-event"
})], B.prototype, "dispatchEventFlag", void 0), T([c("canvas")], B.prototype, "canvas", void 0), B = T([o(va)], B);
// src/addons/interactive/notify.ts
var Sa = "sonic-notify", Ca = [
	"success",
	"error",
	"warning",
	"info"
];
function wa(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function Ta(e, t = {}) {
	if (e == null || e === !1 || e === "") return [];
	if (Array.isArray(e)) return e.flatMap((e) => Ta(e, t));
	if (typeof e == "string" || typeof e == "number") return [{
		...t,
		text: String(e).slice(0, 500)
	}];
	if (typeof e != "object") return [];
	let n = e, r = n.text ?? n.message ?? n.content ?? n.error;
	if (typeof r != "string" || !r.trim()) return [];
	let i = typeof n.status == "string" && Ca.includes(n.status) ? n.status : t.status;
	return [{
		text: r.slice(0, 500),
		label: typeof n.label == "string" ? n.label.slice(0, 120) : t.label,
		status: i,
		preserve: typeof n.preserve == "boolean" ? n.preserve : t.preserve
	}];
}
var Ea = class extends u {
	constructor(...e) {
		super(...e), this.watch = "", this.status = "", this.label = "", this.preserve = !1, this.initial = !1, this.off = null, this.last = null, this.primed = !1;
	}
	static {
		this.styles = d`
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
		e && (this.off = w(e, (e) => this.onValue(e)), queueMicrotask(() => {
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
		let n = Ta(e).length === 0;
		if (t === this.last || (this.last = n ? null : t, !this.primed || n)) return;
		let r = {
			status: Ca.includes(this.status) ? this.status : void 0,
			label: this.label || void 0,
			preserve: this.preserve || void 0
		};
		for (let t of Ta(e, r)) ne.add({
			text: wa(t.text),
			...t.label ? { label: wa(t.label) } : {},
			...t.status ? { status: t.status } : {},
			...t.preserve ? { preserve: !0 } : {}
		});
	}
};
T([s({ type: String })], Ea.prototype, "watch", void 0), T([s({ type: String })], Ea.prototype, "status", void 0), T([s({ type: String })], Ea.prototype, "label", void 0), T([s({ type: Boolean })], Ea.prototype, "preserve", void 0), T([s({ type: Boolean })], Ea.prototype, "initial", void 0), Ea = T([o(Sa)], Ea);
// src/addons/interactive/css-vars.ts
var Da = "sonic-css-vars", Oa = /^--sc-[a-z0-9-]{1,40}$/, ka = "var\\(--sc-[a-z0-9-]{1,40}\\)", Aa = "#[0-9a-f]{3,8}", ja = RegExp(`^(${Aa}|rgba?\\(\\s*[0-9.,%\\s/]{3,40}\\)|hsla?\\(\\s*[0-9a-z.,%\\s/]{3,40}\\)|[a-z]{3,24}|${ka}|color-mix\\(in srgb,\\s*(${ka}|${Aa})\\s+[0-9]{1,3}%,\\s*(${ka}|${Aa}|transparent)\\s*\\))$`, "i"), Ma = /^--sc-([a-z]{1,12}-)?rounded(-[a-z0-9]{1,8})?$/, Na = RegExp(`^(0|[0-9]{1,3}(\\.[0-9]{1,3})?(px|rem|em|%)|${ka})$`);
function Pa(e, t) {
	return e === "color-scheme" ? t === "light" || t === "dark" || t === "light dark" : Oa.test(e) ? typeof t == "number" ? Number.isFinite(t) : typeof t != "string" || t.length > 120 ? !1 : Ma.test(e) ? Na.test(t.trim()) : ja.test(t.trim()) : !1;
}
var Fa = class extends u {
	constructor(...e) {
		super(...e), this.source = "", this.global = !1, this.off = null, this.applied = /* @__PURE__ */ new Set();
	}
	static {
		this.styles = d`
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
			this.off = w(e, (e) => this.apply(e));
			try {
				this.apply(ce(_(e).get?.()));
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
			for (let [r, i] of Object.entries(e)) if (Pa(r, i)) {
				for (let e of n) e.style.setProperty(r, typeof i == "string" ? i.trim() : String(i));
				t.add(r);
			}
		}
		for (let e of this.applied) if (!t.has(e)) for (let t of n) t.style.removeProperty(e);
		this.applied = t;
	}
	render() {
		return f`<slot></slot>`;
	}
};
T([s({ type: String })], Fa.prototype, "source", void 0), T([s({ type: Boolean })], Fa.prototype, "global", void 0), Fa = T([o(Da)], Fa);
// src/addons/interactive/slider.ts
var V = class extends u {
	constructor(...e) {
		super(...e), this.formDataProvider = "", this.name = "", this.label = "", this.unit = "", this.min = 0, this.max = 100, this.step = 1, this.decimals = -1, this.disabled = !1, this.noGrouping = !1, this.value = NaN, this.displayFactor = 1, this.displayOffset = 0, this.current = null, this.stop = null, this.path = "";
	}
	static {
		this.styles = d`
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
		return this.formDataProvider?.trim() || re.getAncestorAttributeValue(this, "formDataProvider") || re.getAncestorAttributeValue(this, "dataProvider") || "";
	}
	bind() {
		let e = this.providerId(), t = this.name?.trim(), n = e && t ? `${e}.${t}` : "";
		n === this.path && this.stop || (this.stop?.(), this.stop = null, this.path = n, n && (this.stop = w(n, (e) => {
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
		return f`
      <div class="head" part="head">
        ${this.label ? f`<span class="lab" part="label">${this.label}</span>` : p}
        <span class="val" part="value">${i}${this.unit ? f`<span class="unit">${a}</span>` : p}</span>
      </div>
      <input part="input" type="range" .min=${String(this.min)} .max=${String(this.max)} .step=${String(this.step)} .value=${String(t)}
        ?disabled=${this.disabled} aria-label=${this.label || this.name} aria-valuetext=${i + a} @input=${(e) => this.onInput(e)} />
    `;
	}
};
T([s({ type: String })], V.prototype, "formDataProvider", void 0), T([s({ type: String })], V.prototype, "name", void 0), T([s({ type: String })], V.prototype, "label", void 0), T([s({ type: String })], V.prototype, "unit", void 0), T([s({ type: Number })], V.prototype, "min", void 0), T([s({ type: Number })], V.prototype, "max", void 0), T([s({ type: Number })], V.prototype, "step", void 0), T([s({ type: Number })], V.prototype, "decimals", void 0), T([s({
	type: Boolean,
	reflect: !0
})], V.prototype, "disabled", void 0), T([s({
	type: Boolean,
	attribute: "no-grouping"
})], V.prototype, "noGrouping", void 0), T([s({ type: Number })], V.prototype, "value", void 0), T([s({
	type: Number,
	attribute: "display-factor"
})], V.prototype, "displayFactor", void 0), T([s({
	type: Number,
	attribute: "display-offset"
})], V.prototype, "displayOffset", void 0), T([l()], V.prototype, "current", void 0), V = T([o("sonic-slider")], V);
// src/addons/interactive/drag-core.ts
function Ia(e, t, n) {
	return e * e + t * t > n * n;
}
function La(e, t, n, r) {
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
function Ra(e, t) {
	return e ? t && e.id === t ? "origin" : e.disabled ? "blocked" : "valid" : "none";
}
function za(e, t, n) {
	return e === "valid" ? t ? `→ ${t}` : "→ Déposer ici" : e === "blocked" ? n.blocked : e === "origin" ? n.origin : n.hint;
}
// src/addons/interactive/drag.ts
var Ba = /* @__PURE__ */ new Set(), Va = class extends u {
	constructor(...e) {
		super(...e), this.dropId = "", this.group = "", this.label = "", this.disabled = !1, this.disabledLabel = "", this.saved = null;
	}
	static {
		this.styles = d`
    :host {
      display: block;
      position: relative;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), Ba.add(this);
	}
	disconnectedCallback() {
		Ba.delete(this), this.look("idle"), super.disconnectedCallback();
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
		return f`<slot></slot>`;
	}
};
T([s({
	type: String,
	attribute: "drop-id"
})], Va.prototype, "dropId", void 0), T([s({ type: String })], Va.prototype, "group", void 0), T([s({ type: String })], Va.prototype, "label", void 0), T([s({ type: Boolean })], Va.prototype, "disabled", void 0), T([s({
	type: String,
	attribute: "disabled-label"
})], Va.prototype, "disabledLabel", void 0), Va = T([o("sonic-drop")], Va);
function Ha(e) {
	let t = e;
	for (; t;) {
		if (t instanceof HTMLElement && t.tagName === "SONIC-THEME") return t;
		t = t.parentElement ?? null ?? t.getRootNode().host ?? null;
	}
	return document.body;
}
function Ua(e) {
	let t = e.parentElement;
	for (; t;) {
		let e = getComputedStyle(t);
		if (/(auto|scroll)/.test(e.overflowX) && t.scrollWidth > t.clientWidth || /(auto|scroll)/.test(e.overflowY) && t.scrollHeight > t.clientHeight) return t;
		t = t.parentElement;
	}
	return null;
}
var Wa = 48, H = class extends u {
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
			this.active ? (e.preventDefault(), this.follow()) : this.touch ? Ia(t, n, 8) && this.reset() : Ia(t, n, 5) && this.activate();
		}, this.onUp = (e) => {
			e.pointerId === this.pointerId && this.finish(this.active && this.state === "valid");
		}, this.onCancel = (e) => {
			e.pointerId === this.pointerId && (this.active ? this.finish(!1) : this.reset());
		}, this.onKey = (e) => {
			e.key === "Escape" && this.active && (e.preventDefault(), this.finish(!1));
		}, this.tick = () => {
			if (!this.active) return;
			let e = this.y < Wa ? -12 : this.y > innerHeight - Wa ? 12 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller, n = e !== 0;
			if (t) {
				let e = t.getBoundingClientRect(), r = this.x < e.left + Wa ? -14 : this.x > e.right - Wa ? 14 : 0, i = this.y < e.top + Wa ? -12 : this.y > e.bottom - Wa ? 12 : 0;
				(r || i) && (t.scrollBy(r, i), n = !0);
			}
			n && this.follow(), this.raf = requestAnimationFrame(this.tick);
		};
	}
	static {
		this.styles = d`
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
		this.grabDX = this.startX - e.left, this.grabDY = this.startY - e.top, this.scroller = Ua(this), this.sourceStyle = this.getAttribute("style"), this.setAttribute("style", `${this.sourceStyle ? this.sourceStyle + ";" : ""}opacity:.38;outline:1.5px dashed color-mix(in srgb, var(--sc-base-content, #000) 40%, transparent);outline-offset:-2px;`), this.buildGhost(e);
		for (let e of Ba) e.group === this.group && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available");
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
		a.style.cssText = "margin-top:6px;font-size:12px;font-weight:500;display:inline-block;padding:2px 6px;border-radius:4px", r.append(i, a), Ha(this).appendChild(r), this.ghost = r, this.badge = a;
	}
	follow() {
		if (!this.ghost || !this.badge) return;
		let e = this.reduced ? "" : " rotate(1.5deg) scale(1.02)";
		this.ghost.style.transform = `translate(${this.x - this.grabDX}px, ${this.y - this.grabDY}px)${e}`;
		let t = [...Ba].filter((e) => e.group === this.group && e.isConnected), n = La(t.map((e) => e.info()), this.x, this.y, this.group), r = n ? t.find((e) => e.dropId === n.id) ?? null : null, i = Ra(n, this.origin);
		if (r !== this.zone || i !== this.state) {
			let e = this.zone;
			e && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available"), r && r.look(i === "valid" ? "valid" : i === "blocked" ? "blocked" : "origin"), this.zone = r, this.state = i;
			let t = (r?.disabledLabel || "").trim() || this.blockedLabel;
			this.badge.textContent = za(i, r?.label ?? "", {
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
			this.target && this.type && E(this.target, {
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
		for (let e of Ba) e.look("idle");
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
		return f`<slot></slot>`;
	}
};
T([s({
	type: String,
	attribute: "drag-id"
})], H.prototype, "dragId", void 0), T([s({ type: String })], H.prototype, "group", void 0), T([s({ type: String })], H.prototype, "label", void 0), T([s({ type: String })], H.prototype, "origin", void 0), T([s({
	type: Boolean,
	reflect: !0
})], H.prototype, "disabled", void 0), T([s({ type: String })], H.prototype, "target", void 0), T([s({ type: String })], H.prototype, "type", void 0), T([s({
	type: Number,
	attribute: "hold-delay"
})], H.prototype, "holdDelay", void 0), T([s({ type: String })], H.prototype, "hint", void 0), T([s({
	type: String,
	attribute: "origin-label"
})], H.prototype, "originLabel", void 0), T([s({
	type: String,
	attribute: "blocked-label"
})], H.prototype, "blockedLabel", void 0), H = T([o("sonic-drag")], H);
var Ga = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl|oklch)a?\([\d\s.,%/deg+-]{3,60}\)|var\(--[\w-]{1,60}\))$/i;
function Ka(e) {
	return typeof e == "string" && Ga.test(e.trim()) ? e.trim() : "";
}
var qa = (e) => typeof e == "string" ? e.trim() : typeof e == "number" && Number.isFinite(e) ? String(e) : "";
function Ja(e) {
	let t = Array.isArray(e) ? e : e && typeof e == "object" ? [e] : [], n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (r.length >= 400) break;
		let t = e && typeof e == "object" ? e : {}, i = qa(t.from), a = qa(t.to), o = JSON.stringify([i, a]);
		if (!i || !a || n.has(o)) continue;
		n.add(o);
		let s = Ka(t.color);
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
function Ya(e) {
	let t = e.indexOf(".");
	return t < 0 ? e : e.slice(0, t);
}
function Xa(e, t, n) {
	if (t === n) return !0;
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = Ya(t.from);
		r.set(e, [...r.get(e) ?? [], Ya(t.to)]);
	}
	let i = /* @__PURE__ */ new Set([n]), a = [n];
	for (; a.length;) for (let e of r.get(a.pop()) ?? []) {
		if (e === t) return !0;
		i.has(e) || (i.add(e), a.push(e));
	}
	return !1;
}
function Za(e) {
	let t = Ya(e), n = Number(t), r = Number.isFinite(n) && t !== "" ? n : 0;
	if (!Number.isFinite(n)) for (let e of t) r = (r * 31 + e.charCodeAt(0)) % 9973;
	return `hsl(${Math.round(((r * 137.508 + 15) % 360 + 360) % 360)} 85% 62%)`;
}
var Qa = {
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
}, $a = (e) => Math.round(e * 10) / 10;
function eo(e, t, n = "", r = "") {
	let i = Math.hypot(t.x - e.x, t.y - e.y), a = (n, r) => {
		if (r) {
			let e = Math.min(140, 16 + i * .4);
			return {
				x: n.x + Qa[r].x * e,
				y: n.y + Qa[r].y * e
			};
		}
		let a = n === e ? t : e;
		return {
			x: n.x + (a.x - n.x) * .25,
			y: Math.max(e.y, t.y) + Math.min(90, 10 + i * .22)
		};
	}, o = a(e, n), s = a(t, r);
	return `M${$a(e.x)} ${$a(e.y)}C${$a(o.x)} ${$a(o.y)} ${$a(s.x)} ${$a(s.y)} ${$a(t.x)} ${$a(t.y)}`;
}
function to(e, t, n, r = 34) {
	let i = null, a = r;
	for (let r of e) {
		let e = Math.hypot(r.x - t, r.y - n);
		e <= a && (i = r, a = e);
	}
	return i;
}
// src/addons/interactive/cables.ts
var no = /* @__PURE__ */ new Set(), ro = /* @__PURE__ */ new Set();
function io(e) {
	for (let t of ro) if (t.group === e.group) return t;
}
function ao(e, t) {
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
var U = class extends u {
	constructor(...e) {
		super(...e), this.jackId = "", this.kind = "in", this.group = "", this.label = "", this.color = "", this.side = "", this.multiple = !1, this.signal = "", this.disabled = !1, this.disabledLabel = "", this.look = "", this.tint = "";
	}
	static {
		this.styles = d`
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
		super.connectedCallback(), no.add(this), io(this)?.refresh();
	}
	disconnectedCallback() {
		no.delete(this), io(this)?.lost(this), super.disconnectedCallback();
	}
	updated(e) {
		this.toggleAttribute("absent", !this.jackId), [
			"jackId",
			"group",
			"kind",
			"side",
			"color"
		].some((t) => e.has(t)) && io(this)?.refresh();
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
		(e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), io(this)?.unplugAll(this));
	}
	render() {
		let e = Ka(this.tint) || Ka(this.color) || Za(this.jackId);
		return f`<button
      type="button"
      style="--c:${e}"
      data-look=${this.look || p}
      aria-label=${`${this.kind === "out" ? "Sortie" : "Entrée"} ${this.label || this.jackId}`}
      aria-pressed=${this.look === "held" ? "true" : "false"}
      ?disabled=${!this.jackId}
      @pointerdown=${(e) => io(this)?.press(this, e)}
      @click=${() => io(this)?.tap(this)}
      @keydown=${(e) => this.onKey(e)}
    ><i part="socket"></i><slot></slot></button>`;
	}
};
T([s({
	type: String,
	attribute: "jack-id"
})], U.prototype, "jackId", void 0), T([s({
	type: String,
	reflect: !0
})], U.prototype, "kind", void 0), T([s({ type: String })], U.prototype, "group", void 0), T([s({ type: String })], U.prototype, "label", void 0), T([s({ type: String })], U.prototype, "color", void 0), T([s({ type: String })], U.prototype, "side", void 0), T([s({ type: Boolean })], U.prototype, "multiple", void 0), T([s({ type: String })], U.prototype, "signal", void 0), T([s({ type: Boolean })], U.prototype, "disabled", void 0), T([s({
	type: String,
	attribute: "disabled-label"
})], U.prototype, "disabledLabel", void 0), T([l()], U.prototype, "look", void 0), T([l()], U.prototype, "tint", void 0), U = T([o("sonic-jack")], U);
var oo = 48, W = class extends u {
	constructor(...e) {
		super(...e), this.group = "", this.links = "", this.target = "", this.acyclic = !1, this.flow = !1, this.loopLabel = "Ça ferait une boucle", this.signalLabel = "Prises incompatibles", this.blockedLabel = "Impossible ici", this.wires = [], this.loose = null, this.notice = null, this.noticeTimer = 0, this.list = [], this.stop = null, this.resize = null, this.raf = 0, this.held = null, this.pressed = null, this.dragging = !1, this.x = 0, this.y = 0, this.aim = null, this.scroller = null, this.scrollRaf = 0, this.refresh = () => {
			!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
				this.raf = 0, this.draw();
			}));
		}, this.onMove = (e) => {
			let t = this.pressed;
			if (t && e.pointerId === t.id) {
				if (this.x = e.clientX, this.y = e.clientY, !this.dragging) {
					if (!Ia(this.x - t.x, this.y - t.y, 5)) return;
					this.held = null, this.dragging = !0, this.hold(t.jack), this.scroller = Ua(this), document.documentElement.style.cursor = "grabbing", this.scrollRaf = requestAnimationFrame(this.autoScroll);
				}
				e.preventDefault(), this.seek();
			}
		}, this.autoScroll = () => {
			if (!this.dragging) return;
			let e = this.y < oo ? -10 : this.y > innerHeight - oo ? 10 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller;
			if (t) {
				let e = t.getBoundingClientRect();
				t.scrollBy(this.x < e.left + oo ? -10 : this.x > e.right - oo ? 10 : 0, this.y < e.top + oo ? -10 : this.y > e.bottom - oo ? 10 : 0);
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
		this.styles = d`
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
		super.connectedCallback(), ro.add(this), this.bind(), typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(this.refresh), this.resize.observe(this)), window.addEventListener("resize", this.refresh), window.addEventListener("scroll", this.refresh, {
			capture: !0,
			passive: !0
		});
	}
	disconnectedCallback() {
		this.release(), ro.delete(this), this.stop?.(), this.stop = null, this.resize?.disconnect(), window.removeEventListener("resize", this.refresh), window.removeEventListener("scroll", this.refresh, !0), cancelAnimationFrame(this.raf), this.raf = 0, clearTimeout(this.noticeTimer), this.notice = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("links") && e.get("links") !== void 0 && this.bind(), e.has("group") && this.refresh();
	}
	bind() {
		this.stop?.(), this.stop = null;
		let e = this.links?.trim();
		e && (this.stop = w(e, (e) => {
			this.list = Ja(e), this.refresh();
		}));
	}
	mine() {
		return [...no].filter((e) => e.group === this.group && e.jackId);
	}
	colorOf(e, t) {
		return e.color || Ka(t?.color) || Za(e.from);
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
				d: eo(i(r.center()), i(s.center()), r.side, s.side),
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
			d: eo(a(i), a(r), t.fixed.side, this.aim && !n ? this.aim.side : ""),
			color: o ? Ka(o.color) || Za(o.jackId) : "var(--sc-primary, #2563eb)",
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
		return Xa(this.list.filter((e) => (e.from !== t.fixed.jackId || e.to !== t.moved) && (r.multiple || e.to !== r.jackId)), Ya(n.jackId), Ya(r.jackId)) ? this.loopLabel : "";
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
		this.target && E(this.target, {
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
		let t = to(this.mine().filter((t) => t.kind === e.seek && t !== e.fixed).map((e) => ({
			jack: e,
			...e.center()
		})).filter((e) => Math.hypot(e.x - this.x, e.y - this.y) < 60 && ao(e.jack, e)), this.x, this.y)?.jack ?? null;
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
		return m`<g class=${n ? "cable refused" : "cable"}>
      <path class="under" d=${e}></path><path class="wire" d=${e} style="stroke:${t}"></path>
      ${this.flow ? m`<path class="flow" d=${e}></path>` : p}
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
		return f`<slot></slot>
      <svg aria-hidden="true">${this.wires.map((e) => this.cable(e.d, e.color))}${e ? this.cable(e.d, e.color, e.refused) : p}</svg>
      ${t ? f`<div class=${t.refused ? "tip refused" : "tip"} role="status" style="left:${t.x}%;top:${t.y}px;transform:translate(-${t.x}%,-100%)">${t.text}</div>` : p}`;
	}
};
T([s({ type: String })], W.prototype, "group", void 0), T([s({ type: String })], W.prototype, "links", void 0), T([s({ type: String })], W.prototype, "target", void 0), T([s({ type: Boolean })], W.prototype, "acyclic", void 0), T([s({ type: Boolean })], W.prototype, "flow", void 0), T([s({
	type: String,
	attribute: "loop-label"
})], W.prototype, "loopLabel", void 0), T([s({
	type: String,
	attribute: "signal-label"
})], W.prototype, "signalLabel", void 0), T([s({
	type: String,
	attribute: "blocked-label"
})], W.prototype, "blockedLabel", void 0), T([l()], W.prototype, "wires", void 0), T([l()], W.prototype, "loose", void 0), T([l()], W.prototype, "notice", void 0), W = T([o("sonic-cables")], W);
// src/shared/concorde-compat.ts
var so = Symbol.for("creative-stack.compat.if"), co = Symbol.for("creative-stack.compat.value"), lo = Symbol("sonicValueFormat"), uo = Symbol.for("creative-stack.compat.props");
function fo(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function po(e, t) {
	let n = fo(e, t.key);
	return t.equals === "" ? t.not === "" ? t.gt === "" ? t.lt === "" ? !!n : Number(n) < Number(t.lt) : Number(n) > Number(t.gt) : String(n) !== t.not : String(n) === t.equals;
}
var mo = [
	"dataprovider",
	"key",
	"equals",
	"not",
	"truthy",
	"gt",
	"lt"
], ho = /* @__PURE__ */ new WeakMap();
function go(e) {
	return {
		key: e.getAttribute("key") ?? "",
		equals: e.getAttribute("equals") ?? "",
		not: e.getAttribute("not") ?? "",
		truthy: e.hasAttribute("truthy"),
		gt: e.getAttribute("gt") ?? "",
		lt: e.getAttribute("lt") ?? ""
	};
}
function _o(e) {
	return e.getAttribute("dataProvider") || C.getAncestorAttributeValue(e, "dataProvider") || null;
}
function vo(e) {
	let t = ho.get(e);
	t || (t = {
		rule: null,
		publisher: null,
		update: () => {
			let t = ho.get(e);
			t?.rule && t.publisher && t.last !== null && po(t.publisher.get(), t.rule) === t.last || e.requestUpdate();
		},
		observer: null,
		last: null
	}, ho.set(e, t)), yo(t), t.last = null;
	let n = go(e), r = n.key !== "" || n.truthy || n.equals !== "" || n.not !== "" || n.gt !== "" || n.lt !== "" ? _o(e) : null;
	if (r) {
		let e = Ui(r);
		t.rule = n, t.publisher = e, e.onAssign(t.update, !1), e.onInternalMutation(t.update);
	} else t.rule = null;
	!t.observer && typeof MutationObserver < "u" && (t.observer = new MutationObserver(() => {
		vo(e), e.requestUpdate();
	}), t.observer.observe(e, {
		attributes: !0,
		attributeFilter: mo
	}));
}
function yo(e) {
	e.publisher &&= (e.publisher.offAssign(e.update), e.publisher.offInternalMutation(e.update), null);
}
function bo(e) {
	let t = ho.get(e);
	t && (yo(t), t.observer?.disconnect(), t.observer = null);
}
var xo = /* @__PURE__ */ new WeakSet();
function So(e) {
	xo.has(e) || (xo.add(e), e.addController({
		hostConnected: () => vo(e),
		hostDisconnected: () => bo(e)
	}));
}
function Co(e) {
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, so)) return;
	t[so] = !0;
	let n = t.render;
	t.render = function() {
		So(this);
		let e = ho.get(this);
		if (!e?.rule || !e.publisher) return n.call(this);
		let t = po(e.publisher.get(), e.rule);
		return e.last = t, t ? f`<slot></slot>` : p;
	};
}
function wo(e, t) {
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
function To(e) {
	if (typeof e != "string") return !1;
	let t = e.trim().charAt(0);
	if (t !== "{" && t !== "[") return !1;
	try {
		return JSON.parse(e), !1;
	} catch {
		return !0;
	}
}
function Eo(e, t) {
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
function Do(e) {
	let t = Eo(e.prototype, "props");
	if (!t?.desc.set) return;
	let { owner: n, desc: r } = t, i = n;
	if (Object.prototype.hasOwnProperty.call(i, uo)) return;
	i[uo] = !0;
	let a = r.set;
	Object.defineProperty(n, "props", {
		...r,
		set(e) {
			To(e) ? e != this._props && (this._props = e, this.publisher && this.publisher.get() != e && this.publisher.set(e), this.requestUpdate()) : a.call(this, e);
		}
	});
}
function Oo(e) {
	Do(e);
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, co)) return;
	t[co] = !0, Object.prototype.hasOwnProperty.call(t, "format") || Object.defineProperty(t, "format", {
		configurable: !0,
		get() {
			return this[lo] ?? this.getAttribute("format") ?? "";
		},
		set(e) {
			let t = e == null ? void 0 : String(e);
			t !== this[lo] && (this[lo] = t, this.requestUpdate());
		}
	});
	let n = t.render;
	t.render = function() {
		let e = this.getAttribute("format") ?? this[lo] ?? "", t = this.props;
		return !e || typeof t == "object" || t === void 0 ? n.call(this) : f`${wo(t, e)}<slot name="prefix"></slot><slot></slot
      ><slot name="suffix"></slot>`;
	};
}
function ko(e, t, n) {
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
function Ao(e) {
	let t = e.prototype, n = t._handleClosePop;
	if (!n || t.__sonicNestedPop) return;
	t.__sonicNestedPop = !0;
	let r = (t) => {
		let n = e.pops;
		if (!n) return;
		let r = t.composedPath();
		for (let e of [...n]) e.open && ko(e, r, t.type) && e.hide?.();
	};
	t._handleClosePop = r, e.pops && e.pops.size > 0 && typeof document < "u" && (document.removeEventListener("pointerdown", n), document.removeEventListener("click", n), document.addEventListener("pointerdown", r), document.addEventListener("click", r));
}
var jo = Symbol.for("creative-stack.compat.states"), Mo = Symbol("guardedStateAssign");
function No(e, t) {
	if (e === t) return !0;
	let n = (e) => e == null || typeof e != "object" && typeof e != "function";
	return !n(e) || !n(t) || e == null || t == null ? !1 : String(e) === String(t);
}
function Po(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return /new Date\(\)[\s\S]{0,4}\.getTime\(\)|Date\.now\(\)/.test(t);
}
var Fo = /* @__PURE__ */ new WeakMap(), Io = 0;
function Lo(e) {
	let t = Fo.get(e);
	return t === void 0 && (t = ++Io, Fo.set(e, t)), t;
}
function Ro(e) {
	let t = e.onStateAssign;
	if (typeof t != "function" || t[Mo]) return;
	let n = ((n) => {
		No(e.state, n) || t(n);
	});
	n[Mo] = !0, e.onStateAssign = n;
	let r = e.statePublisher;
	e.statePath && r && e.isConnected && (r.offAssign(t), r.onAssign(n, !1));
}
function zo() {
	let e = this.state;
	(!Array.isArray(e) && oe.isObject(e) || e == null) && (e = "");
	let t = this.handleStates(e);
	if (t.length > 0) return f`${t}`;
	let n = [];
	for (let t of this.templatePartsList) {
		let r = t.getAttribute(this.templateValueAttribute), i = e;
		if (this.inverted && (i = r, r = e), r == "" && (r = this.inverted ? ".*?" : "^$"), new RegExp(r).test(i + "")) n.push(t), t.removeAttribute("mode");
		else {
			let e = new se(r);
			e.names.length > 0 && e.match(i) && (t.setAttribute("mode", "patternMatching"), n.push(t));
		}
	}
	let r = String(e);
	return f`${ie(n, (e) => Lo(e) + "" + r, (t) => {
		if (t?.hasAttribute("dataProviderExpression")) {
			let n = t.getAttribute("dataProviderExpression"), r = "", i = e, a = t.getAttribute(this.templateValueAttribute);
			if (this.inverted && (i = a, a = e), a == "" && (a = this.inverted ? "*" : "^$"), t.getAttribute("mode") == "patternMatching") {
				let e = new se(a);
				r = new se(n).stringify(e.match(i));
			} else {
				let e = new RegExp(a), t = (i + "").match(e);
				t && (r = t.shift()?.replace(e, n));
			}
			return f`<div style="display:contents" dataProvider="${r}">
          ${ae(t)}
        </div>`;
		}
		return ae(t);
	})}`;
}
function Bo(e) {
	let t = e.prototype;
	Object.prototype.hasOwnProperty.call(t, jo) || (t[jo] = !0, Po(t.render) && (t.render = function() {
		return Ro(this), zo.call(this);
	}));
}
var Vo = Symbol.for("creative-stack.compat.fill");
function Ho(e, t, n) {
	if (typeof e[t] == "function" && typeof n != "function") return !0;
	for (let n = e; n; n = Object.getPrototypeOf(n)) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e) return !!e.get && !e.set;
	}
	return !1;
}
function Uo(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return t.includes("_templateFillListeners_") && !/["']function["']/.test(t);
}
function Wo(e) {
	let t = e;
	return !t || typeof t != "object" ? !1 : Object.prototype.hasOwnProperty.call(t, Vo) ? !0 : !Uo(t.startTemplateFilling) || !Uo(t._publishTemplateFilling_) ? !1 : (t[Vo] = !0, t.startTemplateFilling = function(e) {
		if (this._templateFillListeners_.add(e), typeof this._value_ != "object") return;
		let t = this._value_;
		for (let n in t) {
			let r = n, i = t[n];
			e.propertyMap && e.propertyMap[n] && (r = e.propertyMap[n]), Ho(e, r, i) || e[n] !== void 0 && e[n] !== i && (e[r] = i);
		}
	}, t._publishTemplateFilling_ = function(e, t) {
		this._templateFillListeners_.forEach((n) => {
			let r = Object.getOwnPropertyDescriptor(n, e);
			if (r && !r.set && !r.writable) return;
			let i = n.propertyMap && n.propertyMap[e] ? n.propertyMap[e] : e;
			Ho(n, i, t) || n[i] !== void 0 && n[i] !== t && (n[i] = t);
		});
	}, !0);
}
var Go = Symbol.for("creative-stack.compat.subscriber");
function Ko(e) {
	let t = e.prototype;
	if (typeof t.startPublisher != "function" || Object.prototype.hasOwnProperty.call(t, Go)) return;
	t[Go] = !0;
	let n = t.startPublisher;
	t.startPublisher = function() {
		return this.publisher && typeof this.publisher == "object" && Wo(Object.getPrototypeOf(this.publisher)), n.call(this);
	};
}
var qo = [
	"sonic-subscriber",
	"sonic-value",
	"sonic-states",
	"sonic-list",
	"sonic-if"
], Jo = d`
  @media (prefers-reduced-motion: no-preference) {
    progress::-webkit-progress-value {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
    progress::-moz-progress-bar {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
  }
`;
function Yo(e) {
	return (Array.isArray(e) ? e.flat(Infinity) : [e]).some((e) => {
		if (e === Jo) return !0;
		let t = "";
		try {
			t = typeof e?.cssText == "string" ? e.cssText : typeof CSSStyleSheet < "u" && e instanceof CSSStyleSheet ? [...e.cssRules].map((e) => e.cssText).join("\n") : "";
		} catch {}
		return /(-webkit-progress-value|-moz-progress-bar)[^{]*\{[^}]*transition/.test(t);
	});
}
var Xo = Symbol.for("creative-stack.compat.progress");
function Zo(e, t = "sonic-progress") {
	let n = e;
	if (!Object.prototype.hasOwnProperty.call(n, Xo) && (n[Xo] = !0, Array.isArray(n.elementStyles) && !Yo(n.elementStyles) && (n.elementStyles.push(Jo), typeof document < "u" && typeof document.querySelectorAll == "function"))) for (let e of document.querySelectorAll(t)) {
		let t = e.shadowRoot, n = Jo.styleSheet;
		if (t) {
			if (n && "adoptedStyleSheets" in t) t.adoptedStyleSheets.includes(n) || (t.adoptedStyleSheets = [...t.adoptedStyleSheets, n]);
			else if (!t.querySelector("style[data-progress-transition]")) {
				let e = document.createElement("style");
				e.setAttribute("data-progress-transition", ""), e.textContent = Jo.cssText, t.append(e);
			}
		}
	}
}
var Qo = !1;
function $o() {
	if (Qo || typeof customElements > "u") return;
	Qo = !0;
	let e = customElements.get("sonic-if");
	e ? Co(e) : customElements.whenDefined("sonic-if").then((e) => Co(e));
	let t = customElements.get("sonic-value");
	t ? Oo(t) : customElements.whenDefined("sonic-value").then((e) => Oo(e));
	let n = customElements.get("sonic-pop");
	n ? Ao(n) : customElements.whenDefined("sonic-pop").then((e) => Ao(e)), Wo(g.prototype);
	for (let e of qo) {
		let t = customElements.get(e);
		t ? Ko(t) : customElements.whenDefined(e).then((e) => Ko(e));
	}
	let r = customElements.get("sonic-states");
	r ? Bo(r) : customElements.whenDefined("sonic-states").then((e) => Bo(e));
	let i = customElements.get("sonic-progress");
	i ? Zo(i) : customElements.whenDefined("sonic-progress").then((e) => Zo(e));
}
$o();
var es = [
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
], ts = (e) => `${es[e % 12]}${Math.floor(e / 12) - 1}`;
function ns(e) {
	if (e < 240) {
		let t = e & 240;
		return t === 192 || t === 208 ? 1 : 2;
	}
	return e === 241 || e === 243 ? 1 : e === 242 ? 2 : e === 246 ? 0 : -1;
}
var rs = (e) => Math.round(e * 1e3) / 1e3;
function is(e, t) {
	let n = e[0];
	if (n === 240) return {
		type: "sysex",
		data: e,
		t
	};
	if (n === 250) return {
		type: "start",
		data: e,
		t
	};
	if (n === 251) return {
		type: "continue",
		data: e,
		t
	};
	if (n === 252) return {
		type: "stop",
		data: e,
		t
	};
	if (n === void 0 || n < 128 || n >= 240) return null;
	let r = (n & 15) + 1, i = (e[1] ?? 0) & 127, a = (e[2] ?? 0) & 127;
	switch (n & 240) {
		case 144: return {
			type: a ? "noteon" : "noteoff",
			channel: r,
			note: i,
			name: ts(i),
			velocity: rs(a / 127),
			data: e,
			t
		};
		case 128: return {
			type: "noteoff",
			channel: r,
			note: i,
			name: ts(i),
			velocity: rs(a / 127),
			data: e,
			t
		};
		case 160: return {
			type: "aftertouch",
			channel: r,
			note: i,
			name: ts(i),
			value: rs(a / 127),
			data: e,
			t
		};
		case 176: return {
			type: "cc",
			channel: r,
			cc: i,
			value: rs(a / 127),
			data: e,
			t
		};
		case 192: return {
			type: "program",
			channel: r,
			program: i,
			data: e,
			t
		};
		case 208: return {
			type: "aftertouch",
			channel: r,
			value: rs(i / 127),
			data: e,
			t
		};
		default: {
			let n = i | a << 7;
			return {
				type: "pitchbend",
				channel: r,
				value: n === 8192 ? 0 : rs(Math.max(-1, (n - 8192) / (n > 8192 ? 8191 : 8192))),
				data: e,
				t
			};
		}
	}
}
var as = class {
	constructor() {
		this.running = 0, this.sysex = null, this.lastLow = 0;
	}
	reset() {
		this.running = 0, this.sysex = null;
	}
	feed(e) {
		let t = [], n = e.length;
		if (n < 2 || (e[0] & 192) != 128) return t;
		let r = e[0] & 63, i = r << 7 | this.lastLow, a = 1, o = () => {
			for (; a < n && !(e[a] & 128);) a++;
		}, s = (r) => {
			let o = ns(r);
			if (o < 0) return !1;
			let s = [r];
			for (let t = 0; t < o; t++) {
				if (a >= n || e[a] & 128) return !1;
				s.push(e[a++]);
			}
			return t.push({
				data: s,
				t: i
			}), !0;
		}, c = () => {
			for (; a < n && !(e[a] & 128);) {
				let t = e[a++];
				this.sysex && (this.sysex.length >= 1024 ? this.sysex = null : this.sysex.push(t));
			}
		};
		for (this.sysex && !(e[1] & 128) && c(); a < n;) {
			let l = e[a];
			if (l & 128) {
				if (this.lastLow = l & 127, i = r << 7 | this.lastLow, a++, a >= n) break;
				let u = e[a];
				if (!(u & 128)) {
					if (this.sysex) {
						c();
						continue;
					}
					this.running && s(this.running) || o();
					continue;
				}
				if (a++, u >= 248) {
					t.push({
						data: [u],
						t: i
					});
					continue;
				}
				if (u === 247) {
					this.sysex && t.push({
						data: [...this.sysex, 247],
						t: i
					}), this.sysex = null;
					continue;
				}
				if (this.sysex = null, u === 240) {
					this.running = 0, this.sysex = [240], c();
					continue;
				}
				this.running = u < 240 ? u : 0, s(u) || o();
			} else {
				if (this.sysex) {
					c();
					continue;
				}
				this.running && s(this.running) || o();
			}
		}
		return t;
	}
	events(e) {
		let t = [];
		for (let n of this.feed(e)) {
			let e = is(n.data, n.t);
			e && t.push(e);
		}
		return t;
	}
};
function os(e) {
	let t = [], n = 0;
	for (; n < e.length;) {
		let r = e[n];
		if (!Number.isInteger(r) || r < 128 || r > 255 || r === 240 || r === 247) return null;
		if (r >= 248) {
			t.push([r]), n++;
			continue;
		}
		let i = ns(r);
		if (i < 0) return null;
		let a = [r];
		for (let t = 0; t < i; t++) {
			let r = e[n + 1 + t];
			if (!Number.isInteger(r) || r < 0 || r > 127) return null;
			a.push(r);
		}
		t.push(a), n += 1 + i;
	}
	return t.length ? t : null;
}
function ss(e, t, n = 20) {
	let r = Math.max(0, Math.floor(t)) & 8191, i = 128 | r >> 7 & 63, a = 128 | r & 127, o = [], s = [i];
	for (let t of e) s.length > 1 && s.length + 1 + t.length > n && (o.push(Uint8Array.from(s)), s = [i]), s.push(a, ...t);
	return s.length > 1 && o.push(Uint8Array.from(s)), o;
}
function cs(e, t) {
	if (t.type === "noteon" && t.note !== void 0 && t.channel !== void 0) {
		let n = e.filter((e) => e.note !== t.note || e.channel !== t.channel);
		return n.push({
			note: t.note,
			name: t.name ?? ts(t.note),
			channel: t.channel,
			velocity: t.velocity ?? 0
		}), n.length > 64 ? n.slice(n.length - 64) : n;
	}
	return t.type === "noteoff" ? e.filter((e) => e.note !== t.note || e.channel !== t.channel) : t.type === "cc" && (t.cc === 120 || t.cc === 123) ? e.filter((e) => e.channel !== t.channel) : e;
}
// src/addons/bluetooth/bluetooth.ts
var ls = "sonic-bluetooth", us = 512, ds = 16, fs = 16, ps = 64, ms = [
	"read",
	"write",
	"writeWithoutResponse",
	"notify",
	"indicate"
];
function hs() {
	return {
		status: "idle",
		error: null,
		supported: !1,
		allowed: "unknown",
		active: !1,
		available: "unknown",
		connected: !1,
		device: null,
		profile: null,
		services: [],
		channels: [],
		values: {},
		rx: 0,
		tx: {
			queued: 0,
			sent: 0,
			n: 0
		},
		reconnecting: !1,
		midi: null
	};
}
function gs(e) {
	if (!Array.isArray(e) || e.length > ds) return null;
	let t = [];
	for (let n of e) {
		if (!n || typeof n != "object") return null;
		let e = n, r = {};
		if (typeof e.name == "string" && e.name && e.name.length <= ps && (r.name = e.name), typeof e.namePrefix == "string" && e.namePrefix && e.namePrefix.length <= ps && (r.namePrefix = e.namePrefix), Array.isArray(e.services)) {
			let t = e.services.map((e) => Fe(String(e)));
			if (t.some((e) => !e) || t.length > fs) return null;
			t.length && (r.services = t);
		}
		if (!Object.keys(r).length) return null;
		t.push(r);
	}
	return t;
}
var _s = 4, G = class extends he {
	constructor(...e) {
		super(...e), this.profile = "", this.filters = "", this.services = "", this.channels = "", this.notify = "", this.chunkSizeAttr = 0, this.gapMsAttr = -1, this.autoReconnect = !1, this.acceptAll = !1, this.target = "", this.feature = "bluetooth", this.defaultCommand = "connect", this.state = hs(), this.device = null, this.chars = /* @__PURE__ */ new Map(), this.listening = /* @__PURE__ */ new Map(), this.queue = new Me(), this.listeners = /* @__PURE__ */ new Set(), this.wanted = !1, this.retryTimer = null, this.retryDelay = 1e3, this.forbidden = [], this.activeProfile = "", this.chunk = 20, this.gap = 0, this.midiDecoder = null, this.onGattDisconnected = () => {
			let e = this.device;
			if (!e) return;
			this.queue.clear();
			for (let e of this.listening.values()) e();
			this.listening.clear(), this.chars.clear();
			let t = this.wanted && this.autoReconnect && this.isConnected;
			if (this.patch({
				...this.offline(),
				device: t ? this.state.device : null,
				status: "idle",
				reconnecting: t,
				error: t ? null : "appareil déconnecté"
			}), this.emit("sonic-bluetooth-disconnect", { wanted: !1 }), !t) {
				e.removeEventListener("gattserverdisconnected", this.onGattDisconnected), this.device = null;
				return;
			}
			let n = () => {
				this.retryTimer = setTimeout(async () => {
					if (this.retryTimer = null, this.device !== e || !this.wanted || !this.isConnected) return;
					let t = this.plan();
					typeof t != "string" && await this.open(t) || this.device === e && this.wanted && (this.retryDelay = Math.min(3e4, this.retryDelay * 2), this.patch({
						status: "idle",
						reconnecting: !0,
						error: null
					}), n());
				}, this.retryDelay);
			};
			n();
		};
	}
	commands() {
		return {
			connect: () => this.connect(),
			disconnect: () => this.disconnect(),
			toggle: () => this.state.connected || this.state.status === "requesting" ? this.disconnect() : this.connect(),
			write: (e) => this.commandWrite(e),
			read: (e) => this.commandRead(e),
			subscribe: (e) => this.subscribe(String(e.channel ?? "")),
			unsubscribe: (e) => this.unsubscribe(String(e.channel ?? "")),
			forget: () => this.forget(),
			midiSend: (e) => this.midiSend(e)
		};
	}
	api() {
		let e = typeof navigator < "u" ? navigator.bluetooth : void 0;
		return e && typeof e.requestDevice == "function" ? e : null;
	}
	connectedCallback() {
		super.connectedCallback();
		let e = this.api();
		this.patch({
			supported: !!e,
			status: e ? "idle" : "unsupported",
			allowed: pe(this.feature),
			profile: this.profile || null
		}), e?.getAvailability?.().then((e) => this.isConnected && this.patch({ available: e }), () => void 0);
	}
	disconnectedCallback() {
		this.wanted = !1, this.closeDevice(), this.listeners.clear(), super.disconnectedCallback();
	}
	get pipeReady() {
		return this.state.connected && this.chars.has("tx");
	}
	get deviceName() {
		return this.state.device?.name ?? "";
	}
	get pipeProfile() {
		return this.state.connected ? this.activeProfile : "";
	}
	onBytes(e) {
		return this.listeners.add(e), () => this.listeners.delete(e);
	}
	async writeBytes(e, t = {}) {
		let n = t.channel || "tx", r = this.chars.get(n);
		if (!r || !this.state.connected) return !1;
		if (this.forbidden.some((t) => ye(e, t))) return this.patch({ error: "écriture refusée : commande interdite pour ce profil" }), !1;
		let i = Math.min(us, Math.max(1, Math.floor(t.chunkSize ?? this.chunk))), a = Math.max(0, t.gapMs ?? this.gap), o = je(e, i), s = this.queue.token();
		this.bumpTx({ queued: this.state.tx.queued + o.length });
		let c = t.response === !0 || !r.properties.writeWithoutResponse;
		return await this.queue.run(async () => {
			for (let e = 0; e < o.length; e++) {
				if (!this.queue.alive(s) || !this.state.connected) throw Error("déconnecté");
				if (c && r.writeValueWithResponse) await r.writeValueWithResponse(o[e]);
				else if (!c && r.writeValueWithoutResponse) await r.writeValueWithoutResponse(o[e]);
				else if (r.writeValue) await r.writeValue(o[e]);
				else throw Error("caractéristique non inscriptible");
				this.bumpTx({
					queued: Math.max(0, this.state.tx.queued - 1),
					sent: this.state.tx.sent + o[e].length
				}), a && e < o.length - 1 && await Ae(a);
			}
			return !0;
		}) ? (this.bumpTx({ n: this.state.tx.n + 1 }, !0), !0) : (this.bumpTx({ queued: 0 }), !1);
	}
	bumpTx(e, t = !1) {
		this.patch({ tx: {
			...this.state.tx,
			...e
		} }, t);
	}
	plan() {
		let e = this.profile.split(/[\s,]+/).filter(Boolean).slice(0, _s), t = [];
		for (let n of e) {
			let e = ke(n);
			if (!e) return `profil inconnu : ${n}`;
			t.push({
				name: n,
				profile: e
			});
		}
		t.length || t.push({
			name: null,
			profile: null
		});
		let n = {};
		if (this.channels.trim()) {
			let e;
			try {
				e = JSON.parse(this.channels);
			} catch {
				return "channels : JSON invalide";
			}
			if (!e || typeof e != "object" || Array.isArray(e)) return "channels : objet attendu";
			for (let [t, r] of Object.entries(e)) {
				if (!/^[a-zA-Z][a-zA-Z0-9_-]{0,31}$/.test(t) || typeof r != "string") return `channels : alias ou valeur invalide (${t})`;
				n[t] = r;
			}
		}
		let r = [], i = [];
		for (let { name: e, profile: a } of t) {
			let t = {};
			for (let [e, r] of Object.entries({
				...a?.channels ?? {},
				...n
			})) {
				let n = Re(r);
				if (!n) return `canal invalide : ${e} (forme service/caractéristique)`;
				t[e] = n;
			}
			let o = (this.notify.trim() ? this.notify.split(/\s+/) : a?.notify ?? (t.rx ? ["rx"] : [])).filter((e) => t[e]);
			r.push({
				name: e,
				profile: a,
				channels: t,
				notify: o
			});
			for (let e of a?.filters ?? []) i.push({
				...e,
				...e.services ? { services: e.services.map((e) => Fe(e)) } : {}
			});
		}
		if (this.filters.trim()) {
			let e;
			try {
				e = JSON.parse(this.filters);
			} catch {
				return "filters : JSON invalide";
			}
			let t = gs(e);
			if (!t) return "filters : tableau de {name | namePrefix | services} attendu";
			i = i.concat(t);
		}
		let a = new Set(r.flatMap((e) => Object.values(e.channels).map((e) => e.service)));
		for (let e of this.services.split(/\s+/).filter(Boolean)) {
			let t = Fe(e);
			if (!t) return `service invalide : ${e}`;
			a.add(t);
		}
		for (let e of i) for (let t of e.services ?? []) a.add(t);
		if (a.size > fs) return "trop de services";
		for (let e of a) if (Le(e)) return `service refusé : ${e}`;
		if (!a.size) return "aucun service : donner profile, channels ou services";
		let o = { optionalServices: [...a] };
		if (this.acceptAll) o.acceptAllDevices = !0;
		else if (i.length) o.filters = i;
		else return "aucun filtre : donner profile, filters, ou accept-all";
		return {
			options: o,
			variants: r
		};
	}
	async connect() {
		let e = this.api();
		if (!e) return this.patch({
			status: "unsupported",
			supported: !1,
			error: "Bluetooth non disponible dans ce navigateur (Chrome ou Edge, en HTTPS)"
		}), !1;
		if (this.state.connected) return !0;
		if (this.state.status === "requesting") return !1;
		let t = this.plan();
		if (typeof t == "string") return this.patch({
			status: "error",
			error: t
		}), !1;
		this.wanted = !0, this.patch({
			status: "requesting",
			error: null,
			profile: this.profile || null
		});
		let n;
		try {
			n = await e.requestDevice(t.options);
		} catch (e) {
			return e?.name === "NotFoundError" ? (this.patch({
				status: "idle",
				error: null
			}), !1) : (this.fail(e, "Bluetooth"), !1);
		}
		return this.isConnected ? (this.closeDevice(), this.device = n, n.addEventListener("gattserverdisconnected", this.onGattDisconnected), this.open(t)) : !1;
	}
	async open(e) {
		let t = this.device;
		if (!t?.gatt) return this.patch({
			status: "error",
			error: "appareil sans serveur GATT"
		}), !1;
		try {
			let n = await t.gatt.connect();
			this.chars.clear();
			let r = [], i = /* @__PURE__ */ new Map();
			for (let t of e.options.optionalServices ?? []) try {
				let e = await n.getPrimaryService(t);
				i.set(t, e);
				let a = await e.getCharacteristics?.().catch(() => []) ?? [];
				r.push({
					uuid: t,
					characteristics: a.map((e) => ({
						uuid: e.uuid,
						props: ms.filter((t) => e.properties?.[t])
					}))
				});
			} catch {}
			let a = (e, t) => Object.entries(e.channels).some(([e, n]) => (!t || e === t) && i.has(n.service)), o = e.variants.find((e) => a(e, "tx")) ?? e.variants.find((e) => a(e)) ?? e.variants[0];
			this.activeProfile = o.name ?? "";
			for (let [e, t] of Object.entries(o.channels)) {
				let n = i.get(t.service);
				if (n) try {
					this.chars.set(e, await n.getCharacteristic(t.characteristic));
				} catch {}
			}
			if (this.device !== t || !this.isConnected) return !1;
			this.forbidden = o.profile?.forbidden ?? [], this.chunk = this.chunkSizeAttr > 0 ? this.chunkSizeAttr : o.profile?.chunkSize ?? 20, this.gap = this.gapMsAttr >= 0 ? this.gapMsAttr : o.profile?.gapMs ?? 0, this.retryDelay = 1e3, this.midiDecoder = o.name === "midi" ? new as() : null, this.patch({
				midi: this.midiDecoder ? {
					last: this.state.midi?.last ?? null,
					notes: [],
					n: this.state.midi?.n ?? 0,
					sent: this.state.midi?.sent ?? 0
				} : null,
				status: "ready",
				error: this.chars.size || !Object.keys(o.channels).length ? null : "aucun canal trouvé sur cet appareil",
				active: !0,
				connected: !0,
				reconnecting: !1,
				profile: o.name,
				device: {
					id: t.id,
					name: (t.name ?? "").slice(0, ps)
				},
				services: r,
				channels: [...this.chars.keys()],
				values: {}
			});
			for (let e of o.notify) await this.subscribe(e);
			return this.emit("sonic-bluetooth-connect", { device: this.state.device }), !0;
		} catch (e) {
			return this.device === t && this.fail(e, "connexion Bluetooth"), !1;
		}
	}
	async disconnect() {
		this.wanted = !1;
		let e = this.state.connected;
		return this.closeDevice(), this.patch({
			...this.offline(),
			status: this.state.supported ? "idle" : "unsupported",
			error: null
		}), e && this.emit("sonic-bluetooth-disconnect", { wanted: !0 }), !0;
	}
	async forget() {
		let e = this.device;
		await this.disconnect();
		try {
			await e?.forget?.();
		} catch {}
		return !0;
	}
	offline() {
		return this.midiDecoder?.reset(), {
			...this.state.midi ? { midi: {
				...this.state.midi,
				notes: []
			} } : {},
			active: !1,
			connected: !1,
			reconnecting: !1,
			channels: [],
			services: [],
			device: null,
			tx: {
				...this.state.tx,
				queued: 0
			}
		};
	}
	closeDevice() {
		this.retryTimer && clearTimeout(this.retryTimer), this.retryTimer = null, this.queue.clear();
		for (let e of this.listening.values()) e();
		this.listening.clear(), this.chars.clear(), this.midiDecoder = null;
		let e = this.device;
		if (this.device = null, e) {
			e.removeEventListener("gattserverdisconnected", this.onGattDisconnected);
			try {
				e.gatt?.connected && e.gatt.disconnect();
			} catch {}
		}
	}
	async subscribe(e) {
		let t = this.chars.get(e);
		if (!t) return !1;
		if (this.listening.has(e)) return !0;
		let n = (t) => {
			let n = t.target.value;
			if (!n) return;
			let r = new Uint8Array(n.buffer.slice(n.byteOffset, n.byteOffset + n.byteLength));
			this.store(e, r, !0), this.midiDecoder && e === "rx" && this.onMidi(r);
			for (let t of this.listeners) try {
				t(r, e);
			} catch {}
			this.emit("sonic-bluetooth-data", {
				channel: e,
				bytes: Array.from(r)
			});
		};
		return await this.queue.run(async () => (await t.startNotifications(), !0)) ? (t.addEventListener("characteristicvaluechanged", n), this.listening.set(e, () => {
			t.removeEventListener("characteristicvaluechanged", n), t.stopNotifications().catch(() => void 0);
		}), !0) : !1;
	}
	async unsubscribe(e) {
		let t = this.listening.get(e);
		return t ? (t(), this.listening.delete(e), !0) : !1;
	}
	store(e, t, n) {
		let r = this.state.values[e], i = {
			hex: ge(t),
			bytes: Array.from(t),
			n: (r?.n ?? 0) + 1,
			at: Date.now()
		}, a = xe(t);
		a !== void 0 && (i.text = a), this.patch({
			values: {
				...this.state.values,
				[e]: i
			},
			rx: this.state.rx + +!!n
		}, !1);
	}
	onMidi(e) {
		let t = this.midiDecoder?.events(e) ?? [];
		if (!t.length || !this.state.midi) return;
		let { notes: n, n: r } = this.state.midi, i = this.target.trim().replace(/^#/, "");
		for (let e of t) n = cs(n, e), r++, i && E(i, {
			type: "midi:message",
			payload: e
		});
		this.patch({ midi: {
			...this.state.midi,
			last: t[t.length - 1],
			notes: n,
			n: r
		} }, !1);
	}
	async midiSend(e) {
		if (!this.midiDecoder || !this.state.midi) return this.patch({ error: "midiSend : appareil MIDI non connecté (profile=\"midi\")" }), !1;
		let t = Se({
			hex: e.hex,
			bytes: e.bytes
		}, 256), n = t ? os(t) : null;
		if (!n) return this.patch({ error: "midiSend : messages MIDI complets attendus dans bytes ou hex (SysEx refusé, 256 octets au plus)" }), !1;
		let r = Math.min(us, Math.max(5, this.chunk));
		for (let e of ss(n, typeof performance < "u" ? performance.now() : Date.now(), r)) if (!await this.writeBytes(e, { chunkSize: e.length })) return !1;
		return this.patch({
			error: null,
			midi: {
				...this.state.midi,
				sent: this.state.midi.sent + n.length
			}
		}), !0;
	}
	async commandRead(e) {
		let t = String(e.channel ?? "rx"), n = this.chars.get(t);
		if (!n) return !1;
		let r = await this.queue.run(() => n.readValue());
		return r ? (this.store(t, new Uint8Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength)), !1), !0) : !1;
	}
	async commandWrite(e) {
		let t = Se(e, us);
		if (!t) return this.patch({ error: `write : hex, bytes ou text attendu (${us} octets au plus)` }), !1;
		if (this.forbidden.some((e) => be(t, e) >= 0)) return this.patch({ error: "écriture refusée : commande interdite pour ce profil" }), !1;
		let n = await this.writeBytes(t, {
			channel: typeof e.channel == "string" ? e.channel : "tx",
			response: e.response === !0
		});
		return n && this.state.error && this.patch({ error: null }), n;
	}
};
T([s({ type: String })], G.prototype, "profile", void 0), T([s({ type: String })], G.prototype, "filters", void 0), T([s({ type: String })], G.prototype, "services", void 0), T([s({ type: String })], G.prototype, "channels", void 0), T([s({ type: String })], G.prototype, "notify", void 0), T([s({
	type: Number,
	attribute: "chunk-size"
})], G.prototype, "chunkSizeAttr", void 0), T([s({
	type: Number,
	attribute: "gap-ms"
})], G.prototype, "gapMsAttr", void 0), T([s({
	type: Boolean,
	attribute: "auto-reconnect"
})], G.prototype, "autoReconnect", void 0), T([s({
	type: Boolean,
	attribute: "accept-all"
})], G.prototype, "acceptAll", void 0), T([s({ type: String })], G.prototype, "target", void 0), G = T([o(ls)], G);
// src/shared/pipe/pipe.ts
function vs(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.writeBytes == "function" && typeof t.onBytes == "function" && typeof t.pipeReady == "boolean";
}
// src/shared/mediaRef.ts
function ys(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getFrameCanvas == "function" && typeof t.frameSeq == "number";
}
// src/shared/raster1bit.ts
var bs = [
	"threshold",
	"floyd",
	"atkinson",
	"bayer",
	"jarvis",
	"stucki",
	"burkes",
	"sierra",
	"sierra-lite",
	"random",
	"adaptive"
];
function xs(e, t, n) {
	let r = new Float32Array(t * n);
	for (let t = 0, n = 0; t < r.length; t++, n += 4) {
		let i = e[n + 3] / 255, a = .299 * e[n] + .587 * e[n + 1] + .114 * e[n + 2];
		r[t] = a * i + 255 * (1 - i);
	}
	return r;
}
var Ss = [
	0,
	8,
	2,
	10,
	12,
	4,
	14,
	6,
	3,
	11,
	1,
	9,
	15,
	7,
	13,
	5
], Cs = (e, t) => t.map(([t, n, r]) => [
	t,
	n,
	r / e
]), ws = {
	floyd: Cs(16, [
		[
			1,
			0,
			7
		],
		[
			-1,
			1,
			3
		],
		[
			0,
			1,
			5
		],
		[
			1,
			1,
			1
		]
	]),
	atkinson: Cs(8, [
		[
			1,
			0,
			1
		],
		[
			2,
			0,
			1
		],
		[
			-1,
			1,
			1
		],
		[
			0,
			1,
			1
		],
		[
			1,
			1,
			1
		],
		[
			0,
			2,
			1
		]
	]),
	jarvis: Cs(48, [
		[
			1,
			0,
			7
		],
		[
			2,
			0,
			5
		],
		[
			-2,
			1,
			3
		],
		[
			-1,
			1,
			5
		],
		[
			0,
			1,
			7
		],
		[
			1,
			1,
			5
		],
		[
			2,
			1,
			3
		],
		[
			-2,
			2,
			1
		],
		[
			-1,
			2,
			3
		],
		[
			0,
			2,
			5
		],
		[
			1,
			2,
			3
		],
		[
			2,
			2,
			1
		]
	]),
	stucki: Cs(42, [
		[
			1,
			0,
			8
		],
		[
			2,
			0,
			4
		],
		[
			-2,
			1,
			2
		],
		[
			-1,
			1,
			4
		],
		[
			0,
			1,
			8
		],
		[
			1,
			1,
			4
		],
		[
			2,
			1,
			2
		],
		[
			-2,
			2,
			1
		],
		[
			-1,
			2,
			2
		],
		[
			0,
			2,
			4
		],
		[
			1,
			2,
			2
		],
		[
			2,
			2,
			1
		]
	]),
	burkes: Cs(32, [
		[
			1,
			0,
			8
		],
		[
			2,
			0,
			4
		],
		[
			-2,
			1,
			2
		],
		[
			-1,
			1,
			4
		],
		[
			0,
			1,
			8
		],
		[
			1,
			1,
			4
		],
		[
			2,
			1,
			2
		]
	]),
	sierra: Cs(32, [
		[
			1,
			0,
			5
		],
		[
			2,
			0,
			3
		],
		[
			-2,
			1,
			2
		],
		[
			-1,
			1,
			4
		],
		[
			0,
			1,
			5
		],
		[
			1,
			1,
			4
		],
		[
			2,
			1,
			2
		],
		[
			-1,
			2,
			2
		],
		[
			0,
			2,
			3
		],
		[
			1,
			2,
			2
		]
	]),
	"sierra-lite": Cs(4, [
		[
			1,
			0,
			2
		],
		[
			-1,
			1,
			1
		],
		[
			0,
			1,
			1
		]
	])
};
function Ts(e, t, n, r) {
	let i = Math.max(0, Math.round(r));
	if (!i) return Float32Array.from(e);
	let a = (e, t) => e < 0 ? 0 : e >= t ? t - 1 : e, o = new Float32Array(e.length), s = new Float32Array(e.length), c = i * 2 + 1;
	for (let r = 0; r < n; r++) {
		let n = r * t, s = 0;
		for (let r = -i; r <= i; r++) s += e[n + a(r, t)];
		for (let r = 0; r < t; r++) o[n + r] = s / c, s += e[n + a(r + i + 1, t)] - e[n + a(r - i, t)];
	}
	for (let e = 0; e < t; e++) {
		let r = 0;
		for (let s = -i; s <= i; s++) r += o[a(s, n) * t + e];
		for (let l = 0; l < n; l++) s[l * t + e] = r / c, r += o[a(l + i + 1, n) * t + e] - o[a(l - i, n) * t + e];
	}
	return s;
}
function Es(e, t, n, r = "threshold", i = 128) {
	let a = new Uint8Array(t * n), o = Math.min(255, Math.max(0, i));
	if (r === "bayer") {
		for (let r = 0; r < n; r++) for (let n = 0; n < t; n++) {
			let i = ((Ss[(r & 3) * 4 + (n & 3)] + .5) / 16 - .5) * 255 + o;
			a[r * t + n] = +(e[r * t + n] < i);
		}
		return {
			width: t,
			height: n,
			bits: a
		};
	}
	if (r === "random") {
		let r = 2654435769;
		for (let t = 0; t < a.length; t++) {
			r = r + 1831565813 >>> 0;
			let n = Math.imul(r ^ r >>> 15, r | 1);
			n ^= n + Math.imul(n ^ n >>> 7, n | 61);
			let i = (((n ^ n >>> 14) >>> 0) / 4294967296 - .5) * 255 + o;
			a[t] = +(e[t] < i);
		}
		return {
			width: t,
			height: n,
			bits: a
		};
	}
	if (r === "adaptive") {
		let r = Ts(e, t, n, Math.max(3, Math.round(Math.max(t, n) / 40))), i = 10 + (o - 128) * .25;
		for (let t = 0; t < a.length; t++) a[t] = +(e[t] < r[t] - i);
		return {
			width: t,
			height: n,
			bits: a
		};
	}
	let s = ws[r];
	if (s) {
		let r = Float32Array.from(e);
		for (let e = 0; e < n; e++) for (let i = 0; i < t; i++) {
			let c = e * t + i, l = r[c], u = l < o;
			a[c] = +!!u;
			let d = l - (u ? 0 : 255);
			for (let [a, o, c] of s) {
				let s = i + a, l = e + o;
				s >= 0 && s < t && l < n && (r[l * t + s] += d * c);
			}
		}
		return {
			width: t,
			height: n,
			bits: a
		};
	}
	for (let t = 0; t < a.length; t++) a[t] = +(e[t] < o);
	return {
		width: t,
		height: n,
		bits: a
	};
}
function Ds(e, t) {
	let n = (Math.round(t / 90) % 4 + 4) % 4, { width: r, height: i, bits: a } = e;
	if (n === 0) return {
		width: r,
		height: i,
		bits: Uint8Array.from(a)
	};
	let [o, s] = n === 2 ? [r, i] : [i, r], c = new Uint8Array(o * s);
	for (let e = 0; e < i; e++) for (let t = 0; t < r; t++) {
		let s, l;
		n === 1 ? (s = i - 1 - e, l = t) : n === 2 ? (s = r - 1 - t, l = i - 1 - e) : (s = e, l = r - 1 - t), c[l * o + s] = a[e * r + t];
	}
	return {
		width: o,
		height: s,
		bits: c
	};
}
function Os(e, t) {
	if (e.width === t) return e;
	let n = new Uint8Array(t * e.height), r = Math.floor((t - e.width) / 2);
	for (let i = 0; i < e.height; i++) for (let a = 0; a < e.width; a++) {
		let o = a + r;
		o >= 0 && o < t && (n[i * t + o] = e.bits[i * e.width + a]);
	}
	return {
		width: t,
		height: e.height,
		bits: n
	};
}
function ks(e) {
	let t = Math.ceil(e.width / 8), n = new Uint8Array(t * e.height);
	for (let r = 0; r < e.height; r++) for (let i = 0; i < e.width; i++) e.bits[r * e.width + i] && (n[r * t + (i >> 3)] |= 128 >> (i & 7));
	return {
		bytesPerRow: t,
		rows: e.height,
		data: n
	};
}
function As(e) {
	let t = 0;
	for (let n = 0; n < e.bits.length; n++) t += e.bits[n];
	return e.bits.length ? t / e.bits.length : 0;
}
function js(e, t, n, r, i) {
	if (i === "stretch" || !e || !t) return {
		x: 0,
		y: 0,
		w: n,
		h: r
	};
	let a = i === "cover" ? Math.max(n / e, r / t) : Math.min(n / e, r / t), o = e * a, s = t * a;
	return {
		x: (n - o) / 2,
		y: (r - s) / 2,
		w: o,
		h: s
	};
}
// src/addons/bluetooth/printer/protocol.ts
var Ms = {
	printing: !1,
	cover: "unknown",
	paper: "unknown",
	overheated: !1,
	lowBattery: !1,
	charging: !1
}, Ns = class {
	constructor(e, t = 1) {
		this.pipe = e, this.timeScale = t, this.buffer = /* @__PURE__ */ new Uint8Array(), this.waiter = null, this.off = e.onBytes((e) => {
			this.buffer = ve(this.buffer, e);
			let t = this.waiter;
			this.waiter = null, t?.();
		});
	}
	close() {
		this.off(), this.waiter?.(), this.waiter = null;
	}
	wait(e) {
		return this.timeScale > 0 && e > 0 ? Ae(e * this.timeScale) : Promise.resolve();
	}
	send(e, t) {
		return this.pipe.writeBytes(Uint8Array.from(e), t);
	}
	async request(e, t = 2e3, n) {
		if (this.buffer = /* @__PURE__ */ new Uint8Array(), !await this.send(e)) return null;
		let r = Date.now() + t * Math.max(this.timeScale, .01);
		for (; !this.buffer.length || n && !n(this.buffer);) {
			let e = r - Date.now();
			if (e <= 0 || !this.pipe.pipeReady) break;
			await new Promise((t) => {
				let n = setTimeout(() => {
					this.waiter === r && (this.waiter = null), t();
				}, e), r = () => {
					clearTimeout(n), t();
				};
				this.waiter = r;
			});
		}
		return n || await this.wait(50), this.buffer;
	}
}, K = {
	retract: 160,
	feed: 161,
	line: 162,
	state: 163,
	quality: 164,
	lattice: 166,
	info: 168,
	flow: 174,
	energy: 175,
	speed: 189,
	mode: 190
}, Ps = 384, Fs = [
	170,
	85,
	23,
	56,
	68,
	95,
	95,
	95,
	68,
	56,
	44
], Is = [
	170,
	85,
	23,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	23
];
function Ls(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		t ^= e[n] & 255;
		for (let e = 0; e < 8; e++) t = t & 128 ? (t << 1 ^ 7) & 255 : t << 1 & 255;
	}
	return t;
}
function q(e, t = [0]) {
	let n = t.length;
	if (n > 65535) throw Error("trame trop longue");
	let r = new Uint8Array(8 + n);
	r.set([
		81,
		120,
		e & 255,
		0,
		n & 255,
		n >> 8 & 255
	], 0);
	for (let e = 0; e < n; e++) r[6 + e] = t[e];
	return r[6 + n] = Ls(t), r[7 + n] = 255, r;
}
function Rs(e) {
	let t = [], n = 0;
	for (; n + 8 <= e.length;) {
		if (e[n] !== 81 || e[n + 1] !== 120) {
			n++;
			continue;
		}
		let r = e[n + 4] | e[n + 5] << 8, i = n + 6 + r;
		if (i + 2 > e.length) break;
		let a = Uint8Array.from(Array.prototype.slice.call(e, n + 6, i));
		e[i] === Ls(a) && e[i + 1] === 255 ? (t.push({
			cmd: e[n + 2],
			data: a
		}), n = i + 2) : n++;
	}
	return t;
}
function zs(e) {
	let t = 0;
	for (let n = 0; n < 8; n++) t |= (e >> n & 1) << 7 - n;
	return t;
}
function Bs(e, t = 48) {
	let n = new Uint8Array(t);
	for (let r = 0; r < Math.min(e.length, t); r++) n[r] = zs(e[r]);
	return q(K.line, n);
}
function Vs(e) {
	let t = Math.round(e);
	return t <= 0 ? 8192 : t >= 2 ? 20480 : 12288;
}
var Hs = (e) => [e & 255, e >> 8 & 255];
function Us(e) {
	return {
		...Ms,
		paper: e & 1 ? "out" : "ok",
		cover: e & 2 ? "open" : "closed",
		overheated: !!(e & 4),
		lowBattery: !!(e & 8)
	};
}
function Ws(e, t = 90) {
	let n = [
		q(K.state, [0]),
		q(K.quality, [51]),
		q(K.lattice, Fs),
		q(K.energy, Hs(Vs(e.density))),
		q(K.mode, [0]),
		q(K.speed, [e.density >= 2 ? 25 : 35])
	], r = [];
	for (let t = 0; t < e.rows; t++) r.push(Bs(e.data.subarray(t * e.bytesPerRow, (t + 1) * e.bytesPerRow)));
	return {
		head: n,
		lines: r,
		tail: [
			q(K.speed, [35]),
			q(K.feed, Hs(t)),
			q(K.lattice, Is),
			q(K.state, [0])
		]
	};
}
function Gs(e, t) {
	let n = [], r = [], i = 0, a = () => {
		if (!r.length) return;
		let e = new Uint8Array(i), t = 0;
		for (let n of r) e.set(n, t), t += n.length;
		n.push(e), r = [], i = 0;
	};
	for (let n of e) i && i + n.length > t && a(), r.push(n), i += n.length;
	return a(), n;
}
var Ks = 4, qs = 15;
function Js() {
	let e = "imprimante déconnectée", t = async (e) => {
		let t = await e.request(q(K.state, [0]), 1e3, (e) => Rs(e).some((e) => e.cmd === K.state)), n = t ? Rs(t).find((e) => e.cmd === K.state) : void 0;
		return n && n.data.length ? Us(n.data[0]) : null;
	};
	return {
		id: "cat",
		async info(e) {
			return {
				model: null,
				firmware: null,
				battery: null,
				status: await t(e)
			};
		},
		async print(n, r, i) {
			if (r.bytesPerRow > 48) return "image trop large pour la tête (384 points)";
			let a = await t(n);
			if (a?.paper === "out") return "plus de papier";
			if (a?.cover === "open") return "capot ouvert";
			if (a?.overheated) return "imprimante en surchauffe";
			let o = !1, s = n.pipe.onBytes((e) => {
				for (let t of Rs(e)) t.cmd === K.flow && t.data.length && (o = t.data[0] !== 0);
			}), c = async () => {
				let e = Date.now() + 1e4 * Math.max(n.timeScale, .01);
				for (; o && n.pipe.pipeReady && Date.now() < e;) await new Promise((e) => setTimeout(e, 20));
				return o = !1, n.pipe.pipeReady;
			};
			try {
				let { head: t, lines: a, tail: s } = Ws(r);
				for (let r of t) {
					if (!await n.send(r)) return e;
					await n.wait(qs);
				}
				i(.05);
				let l = Gs(a, Ks * a[0]?.length || 1);
				for (let t = 0; t < l.length; t++) {
					if (o && !await c() || !await n.send(l[t])) return e;
					await n.wait(qs), t % 8 == 0 && i(.05 + .85 * (t / l.length));
				}
				for (let t of s) {
					if (!await n.send(t)) return e;
					await n.wait(qs);
				}
				return i(1), null;
			} finally {
				s();
			}
		},
		feed: (e) => e.send(q(K.feed, Hs(80)))
	};
}
// src/addons/bluetooth/printer/luck.ts
var J = {
	getModel: [
		16,
		255,
		32,
		240
	],
	getFirmware: [
		16,
		255,
		32,
		241
	],
	getBattery: [
		16,
		255,
		80,
		241
	],
	getStatus: [
		16,
		255,
		64
	],
	setDensity: (e) => [
		16,
		255,
		16,
		0,
		Math.min(2, Math.max(0, Math.round(e)))
	],
	setPaper: (e) => [
		16,
		255,
		132,
		e === "black-mark" ? 1 : e === "continuous" ? 2 : 0
	],
	wake: Array(12).fill(0),
	formFeed: [29, 12],
	enable: {
		aiyin: [
			16,
			255,
			254,
			1
		],
		lujiang: [
			16,
			255,
			241,
			3
		]
	},
	stop: {
		aiyin: [
			16,
			255,
			254,
			69
		],
		lujiang: [
			16,
			255,
			241,
			69
		]
	}
};
function Ys(e, t) {
	return [
		29,
		118,
		48,
		0,
		e & 255,
		e >> 8 & 255,
		t & 255,
		t >> 8 & 255
	];
}
function Xs(e) {
	return {
		printing: !!(e & 1),
		cover: e & 2 ? "open" : "closed",
		paper: e & 4 ? "out" : "ok",
		lowBattery: !!(e & 8),
		overheated: !!(e & 80),
		charging: !!(e & 32)
	};
}
function Zs(e) {
	if (e.length < 2 || e[0] !== 255) return null;
	let t = e[1], n = [
		t & 1 && "surchauffe",
		t & 2 && "capot ouvert",
		t & 4 && "plus de papier",
		t & 8 && "batterie faible"
	].filter(Boolean);
	return n.length ? n.join(", ") : "erreur de l'imprimante";
}
function Qs(e) {
	return e.cover === "open" ? "capot ouvert" : e.paper === "out" ? "plus de papier" : e.overheated ? "imprimante en surchauffe" : null;
}
var $s = (e) => {
	if (!e?.length) return null;
	let t = Array.from(e, (e) => e >= 32 && e < 127 ? String.fromCharCode(e) : "").join("").trim();
	return t ? t.slice(0, 40) : null;
}, ec = [79, 75];
function tc(e) {
	return {
		id: `luck-${e}`,
		async info(e) {
			let t = $s(await e.request(J.getModel)), n = $s(await e.request(J.getFirmware)), r = await e.request(J.getBattery), i = await e.request(J.getStatus);
			return {
				model: t,
				firmware: n,
				battery: r && r.length >= 2 ? Math.min(100, r[r.length - 1]) : null,
				status: i?.length ? Xs(i[i.length - 1]) : null
			};
		},
		async print(t, n, r) {
			let i = "imprimante déconnectée", a = await t.request(J.getStatus);
			if (a === null) return i;
			if (a.length) {
				let e = Qs(Xs(a[a.length - 1]));
				if (e) return e;
			}
			if (await t.request(J.setDensity(n.density)) === null || (await t.wait(100), await t.request(J.setPaper(n.paper)) === null) || (await t.wait(50), !await t.send(J.wake)) || (await t.wait(50), !await t.send(J.enable[e]))) return i;
			await t.wait(50), r(.1);
			let o = new Uint8Array(8 + n.data.length);
			if (o.set(Ys(n.bytesPerRow, n.rows), 0), o.set(n.data, 8), !await t.send(o) || (r(.7), await t.wait(500), !await t.send(J.formFeed))) return i;
			await t.wait(300), r(.85);
			let s = await t.request(J.stop[e], 6e4, (e) => e.includes(170) || be(e, ec) >= 0 || e[0] === 255);
			return s === null ? i : Zs(s) || (s.length ? (r(1), null) : "pas de confirmation de l'imprimante");
		},
		feed: (e) => e.send(J.formFeed)
	};
}
// src/addons/bluetooth/printer/escpos.ts
var nc = [27, 64], rc = 255;
function ic() {
	return {
		id: "escpos",
		async info() {
			return {
				model: null,
				firmware: null,
				battery: null,
				status: null
			};
		},
		async print(e, t, n) {
			let r = "imprimante déconnectée";
			if (!await e.send(nc)) return r;
			await e.wait(50);
			for (let i = 0; i < t.rows; i += rc) {
				let a = Math.min(rc, t.rows - i), o = t.data.subarray(i * t.bytesPerRow, (i + a) * t.bytesPerRow), s = new Uint8Array(8 + o.length);
				if (s.set(Ys(t.bytesPerRow, a), 0), s.set(o, 8), !await e.send(s)) return r;
				n(Math.min(.95, (i + a) / t.rows));
			}
			return await e.send([
				27,
				74,
				80
			]) ? (n(1), null) : r;
		},
		feed: (e) => e.send([
			27,
			74,
			80
		])
	};
}
// src/addons/bluetooth/printer/niimbot.ts
var Y = {
	printStart: 1,
	pageStart: 3,
	setPageSize: 19,
	printQuantity: 21,
	printClear: 32,
	setDensity: 33,
	setLabelType: 35,
	printerInfo: 64,
	printIndexedRow: 131,
	printEmptyRow: 132,
	printBitmapRow: 133,
	printStatus: 163,
	printerStatusData: 165,
	connect: 193,
	heartbeat: 220,
	pageEnd: 227,
	printEnd: 243
}, X = {
	notSupported: 0,
	printStart: 2,
	pageStart: 4,
	setPageSize: 20,
	printQuantity: 22,
	printClear: 48,
	setDensity: 49,
	setLabelType: 51,
	printStatus: 179,
	printerStatusData: 181,
	connect: 194,
	heartbeatAdvanced2: 217,
	printError: 219,
	heartbeatAdvanced1: 221,
	heartbeatBasic: 222,
	heartbeatPrinterInfo: 223,
	pageIndex: 224,
	pageEnd: 228,
	printEnd: 244
}, ac = {
	modelId: 8,
	softwareVersion: 9,
	battery: 10
}, oc = [
	"d110",
	"b1",
	"d11v1",
	"b21v1",
	"v4"
], sc = (e, t) => ({
	name: e,
	widthPx: 96,
	dpi: 203,
	density: [
		1,
		3,
		2
	],
	task: t,
	labelMm: [30, 12]
}), cc = (e, t) => ({
	name: e,
	widthPx: 384,
	dpi: 203,
	density: [
		1,
		5,
		3
	],
	task: t,
	labelMm: [50, 30]
}), lc = {
	512: sc("D11", "d11v1"),
	514: sc("D11S", "d11v1"),
	528: {
		name: "D11_H",
		widthPx: 136,
		headPx: 142,
		dpi: 300,
		density: [
			1,
			5,
			3
		],
		task: "v4",
		labelMm: [30, 12]
	},
	2304: sc("D110", "d110"),
	2305: sc("D110", "d110"),
	2320: {
		...sc("D110_M", "b1"),
		density: [
			1,
			5,
			3
		]
	},
	2560: {
		name: "D101",
		widthPx: 192,
		dpi: 203,
		density: [
			1,
			3,
			2
		],
		task: "b1",
		labelMm: [40, 25]
	},
	1792: sc("B16", "d110"),
	3584: sc("B18", "d110"),
	3585: sc("B18S", "d110"),
	768: cc("B21", "b21v1"),
	771: cc("B21_C2B", "b1"),
	775: cc("B21_C2B", "b1"),
	776: cc("B21S_C2B", "d110"),
	777: cc("B21S", "d110"),
	4096: cc("B1", "b1"),
	4098: cc("B1_SE", "b1")
};
function uc(e, t) {
	if (e === null || !Object.prototype.hasOwnProperty.call(lc, e)) return null;
	let n = lc[e];
	return e === 512 && (t === 1 || t === 2) ? {
		...n,
		task: "d110"
	} : e === 2320 && t >= 4 ? {
		...n,
		task: "v4"
	} : n;
}
function dc(e, t = [1]) {
	let n = t.length;
	if (n > 255) throw Error("paquet Niimbot trop long");
	let r = +(e === Y.connect), i = new Uint8Array(r + 7 + n);
	r && (i[0] = 3), i[r] = 85, i[r + 1] = 85, i[r + 2] = e, i[r + 3] = n;
	let a = e ^ n;
	for (let e = 0; e < n; e++) i[r + 4 + e] = t[e], a ^= t[e];
	return i[r + 4 + n] = a & 255, i[r + 5 + n] = 170, i[r + 6 + n] = 170, i;
}
function fc(e) {
	let t = [], n = 0;
	for (; n + 7 <= e.length;) {
		if (e[n] !== 85 || e[n + 1] !== 85) {
			n++;
			continue;
		}
		let r = e[n + 2], i = e[n + 3], a = n + 4 + i;
		if (a + 3 > e.length) break;
		let o = r ^ i;
		for (let t = n + 4; t < a; t++) o ^= e[t];
		e[a] === (o & 255) && e[a + 1] === 170 && e[a + 2] === 170 ? (t.push({
			cmd: r,
			data: e.slice(n + 4, a)
		}), n = a + 3) : n++;
	}
	return t;
}
var Z = (e) => [e >> 8 & 255, e & 255];
function pc(e, t, n = "auto") {
	let r = Math.floor(t / 8 / 3), i = n === "auto" && r > 0 && e.length <= r * 3, a = [
		0,
		0,
		0
	], o = 0;
	for (let t = 0; t < e.length; t++) {
		let n = e[t], s = 0;
		for (; n;) s += n & 1, n >>= 1;
		o += s, i && (a[Math.min(2, Math.floor(t / r))] = Math.min(255, a[Math.min(2, Math.floor(t / r))] + s));
	}
	return i ? {
		total: o,
		parts: a
	} : {
		total: o,
		parts: [
			0,
			o & 255,
			o >> 8 & 255
		]
	};
}
function mc(e, t, n = "auto") {
	let r = [], i = e.bytesPerRow, a = (t, n) => {
		for (let r = 0; r < i; r++) if (e.data[t * i + r] !== e.data[n * i + r]) return !1;
		return !0;
	}, o = 0;
	for (; o < e.rows;) {
		let s = 1;
		for (; o + s < e.rows && s < 255 && a(o, o + s);) s++;
		let c = e.data.subarray(o * i, (o + 1) * i), l = pc(c, t, n);
		if (l.total === 0) r.push(dc(Y.printEmptyRow, [...Z(o), s]));
		else if (l.total <= 6) {
			let e = [];
			for (let t = 0; t < i; t++) for (let n = 0; n < 8; n++) c[t] & 128 >> n && e.push(...Z(t * 8 + n));
			r.push(dc(Y.printIndexedRow, [
				...Z(o),
				...l.parts,
				s,
				...e
			]));
		} else r.push(dc(Y.printBitmapRow, [
			...Z(o),
			...l.parts,
			s,
			...c
		]));
		o += s;
	}
	return r;
}
var hc = {
	1: "capot ouvert",
	2: "plus de papier",
	3: "batterie faible",
	4: "problème de batterie",
	5: "impression annulée sur l'imprimante",
	6: "données refusées par l'imprimante",
	7: "imprimante en surchauffe",
	8: "sortie du papier anormale",
	9: "imprimante occupée",
	10: "tête d'impression absente",
	11: "imprimante trop froide",
	12: "tête d'impression mal fixée",
	16: "étiquettes non reconnues",
	17: "type d'étiquette refusé",
	19: "noirceur refusée",
	24: "dimensions d'étiquette refusées",
	28: "étiquettes à vérifier",
	30: "noirceur non prise en charge",
	50: "page refusée",
	52: "l'imprimante n'a pas reçu toutes les données"
};
function gc(e) {
	return hc[e] ?? `erreur ${e} de l'imprimante`;
}
var _c = {
	gap: 1,
	"black-mark": 2,
	continuous: 3
};
function vc(e, t) {
	let n = Math.round(e);
	return n <= 0 ? t[0] : n >= 2 ? t[1] : t[2];
}
function yc(e, t) {
	let n = e.data, r = null, i = null, a = null;
	if (e.cmd === X.heartbeatAdvanced2 && n.length >= 9) a = n[2], r = n[4] === 0, i = n[5] === 0;
	else if (e.cmd === X.heartbeatAdvanced1) {
		if (n.length === 10) r = n[8] === 0, a = n[9];
		else if (n.length === 13) r = n[9] === 0, a = n[10], i = n[11] === 0;
		else if (n.length === 19) r = n[15] === 0, a = n[16], i = n[17] === 0;
		else if (n.length === 20) i = n[18] === 0;
		else return null;
		r !== null && t !== null && [
			512,
			514,
			513,
			2304,
			1792,
			3584,
			5120,
			2560,
			3840,
			4352,
			272,
			273,
			274
		].includes(t) && (r = !r);
	} else return null;
	return a !== null && a <= 4 && (a *= 25), {
		battery: a === null ? null : Math.min(100, a),
		status: {
			...Ms,
			cover: r === null ? "unknown" : r ? "closed" : "open",
			paper: i === null ? "unknown" : i ? "ok" : "out"
		}
	};
}
function bc(e = "") {
	let t = {
		modelId: null,
		protocolVersion: 0,
		model: null
	}, n = "imprimante déconnectée", r = async (e, t, r, i, a = 2e3) => {
		let o = (e) => fc(e).find((e) => i.includes(e.cmd) || e.cmd === X.printError || e.cmd === X.notSupported), s = await e.request(dc(t, r), a, (e) => !!o(e));
		if (s === null) return n;
		let c = o(s);
		return c ? c.cmd === X.printError ? gc(c.data[0] ?? 0) : c.cmd === X.notSupported ? "commande refusée par l'imprimante (essayer une autre variante : protocol=\"niimbot-b1\", \"niimbot-d110\"…)" : c : "pas de réponse de l'imprimante";
	}, i = async (e, t) => {
		let n = await r(e, Y.printerInfo, [t], [Y.printerInfo + t], 1500);
		return typeof n == "string" ? null : n.data;
	}, a = async (e) => {
		let n = t.protocolVersion >= 3 ? 4 : 1, i = await r(e, Y.heartbeat, [n], [
			X.heartbeatAdvanced1,
			X.heartbeatAdvanced2,
			X.heartbeatBasic,
			X.heartbeatPrinterInfo
		], 1e3);
		return typeof i == "string" ? null : yc(i, t.modelId);
	};
	return {
		id: e ? `niimbot-${e}` : "niimbot",
		async info(e) {
			let n = await r(e, Y.connect, [1], [X.connect], 2e3);
			if (t.protocolVersion = 0, typeof n != "string") {
				if (n.data[0] === 2) t.protocolVersion = 1;
				else if (n.data[0] === 3) {
					let n = await r(e, Y.printerStatusData, [1], [X.printerStatusData], 1500);
					if (typeof n != "string" && n.data.length >= 13) {
						let e = n.data[11] * 100 + n.data[12];
						t.protocolVersion = e >= 302 ? 5 : e >= 300 ? 4 : e >= 204 ? 3 : 0;
					}
				}
			}
			let o = await i(e, ac.modelId);
			t.modelId = o?.length === 1 ? o[0] << 8 : o && o.length >= 2 ? o[0] << 8 | o[1] : null, t.model = uc(t.modelId, t.protocolVersion);
			let s = await i(e, ac.softwareVersion), c = await i(e, ac.battery), l = await a(e), u = c?.length === 1 ? Math.min(100, c[0] <= 4 ? c[0] * 25 : c[0]) : l?.battery ?? null;
			return {
				model: t.model?.name ?? (t.modelId === null ? null : `Niimbot ${t.modelId}`),
				firmware: s?.length === 2 ? ((s[0] * 256 + s[1]) / 100).toFixed(2) : null,
				battery: u,
				status: l?.status ?? null
			};
		},
		async print(i, a, o) {
			let s = e || t.model?.task || (t.protocolVersion >= 4 ? "v4" : "d110"), c = t.model?.headPx ?? t.model?.widthPx ?? a.bytesPerRow * 8, l = vc(a.density, t.model?.density ?? [
				1,
				3,
				2
			]), u = a.bytesPerRow * 8, d = !1, f = async (e, t, n, a = 2e3) => {
				let o = await r(i, e, t, [n], a);
				return typeof o == "string" ? o : null;
			}, p = async () => {
				let e = await r(i, Y.printEnd, [1], [X.printEnd], 2e3);
				return s === "v4" && await i.send(dc(Y.heartbeat, [1])), typeof e != "string" && e.data[0] === 1;
			}, m = await (async () => {
				let e, t = s === "v4" ? [[
					Y.setLabelType,
					[_c[a.paper]],
					X.setLabelType
				], [
					Y.setDensity,
					[l],
					X.setDensity
				]] : [[
					Y.setDensity,
					[l],
					X.setDensity
				], [
					Y.setLabelType,
					[_c[a.paper]],
					X.setLabelType
				]];
				for (let [n, r, i] of t) if (e = await f(n, r, i)) return e;
				let m = s === "b1" ? [
					0,
					1,
					0,
					0,
					0,
					0,
					0
				] : s === "v4" ? [
					0,
					1,
					0,
					0,
					0,
					0,
					0,
					1,
					0
				] : [1];
				if (e = await f(Y.printStart, m, X.printStart)) return e;
				if (d = !0, o(.1), s === "v4") {
					if (!await i.send(dc(Y.printStatus, [1]))) return n;
					if (await i.wait(20), e = await f(Y.setPageSize, [
						...Z(a.rows),
						...Z(u),
						0,
						1,
						0,
						0,
						0,
						0,
						0,
						0,
						0
					], X.setPageSize)) return e;
				} else {
					if ((s === "d110" || s === "d11v1") && (e = await f(Y.printClear, [1], X.printClear)) || (e = await f(Y.pageStart, [1], X.pageStart))) return e;
					let t = s === "d11v1" ? Z(a.rows) : s === "b1" ? [
						...Z(a.rows),
						...Z(u),
						0,
						1
					] : [...Z(a.rows), ...Z(u)];
					if ((e = await f(Y.setPageSize, t, X.setPageSize)) || (s === "d110" || s === "d11v1") && (e = await f(Y.printQuantity, [0, 1], X.printQuantity))) return e;
				}
				let h = mc(a, c, s === "b21v1" ? "total" : "auto");
				for (let e = 0; e < h.length; e++) {
					if (!await i.send(h[e], { chunkSize: 512 })) return n;
					await i.wait(10), e % 16 == 0 && o(.1 + .6 * (e / h.length));
				}
				if (e = await f(Y.pageEnd, [1], X.pageEnd, 1e4)) return e;
				if (o(.75), s === "d11v1") {
					let e = (e) => fc(e).find((e) => e.cmd === X.printError || e.cmd === X.pageIndex && e.data.length === 2 && (e.data[0] << 8 | e.data[1]) >= 1), t = await i.request([], 15e3, (t) => !!e(t));
					if (t === null) return n;
					let r = e(t);
					return r?.cmd === X.printError ? gc(r.data[0] ?? 0) : r ? null : "l'imprimante n'a pas confirmé la fin de l'impression";
				}
				let g = Date.now() + 6e4 * Math.max(i.timeScale, .01);
				for (;;) {
					if (await i.wait(s === "b21v1" ? 500 : 300), s === "b21v1") {
						if (await p()) return d = !1, null;
					} else {
						let e = await r(i, Y.printStatus, [1], [X.printStatus], 5e3);
						if (typeof e == "string") return e;
						if (e.data.length === 10 && e.data[6]) return gc(e.data[6]);
						if (e.data.length >= 4) {
							let t = e.data[0] << 8 | e.data[1];
							if (o(.75 + .25 * Math.min(1, ((e.data[2] ?? 0) + (e.data[3] ?? 0)) / 200)), t >= 1) return null;
						}
					}
					if (Date.now() > g || !i.pipe.pipeReady) return i.pipe.pipeReady ? "l'imprimante n'a pas confirmé la fin de l'impression" : n;
				}
			})();
			return d && await p(), m || o(1), m;
		},
		feed: () => Promise.resolve(!1)
	};
}
// src/addons/bluetooth/printer/phomemo.ts
var xc = [
	"m02",
	"m110",
	"d30"
], Q = {
	init: [27, 64],
	center: [
		27,
		97,
		1
	],
	m02Head: [
		31,
		17,
		2,
		4
	],
	m02Tail: [
		31,
		17,
		8,
		31,
		17,
		14,
		31,
		17,
		7,
		31,
		17,
		9
	],
	feed: (e) => [
		27,
		100,
		Math.min(255, Math.max(0, Math.round(e)))
	],
	speed: (e) => [
		27,
		78,
		13,
		Math.min(5, Math.max(1, Math.round(e)))
	],
	density: (e) => [
		27,
		78,
		4,
		Math.min(15, Math.max(1, Math.round(e)))
	],
	paper: (e) => [
		31,
		17,
		e === "continuous" ? 11 : e === "black-mark" ? 38 : 10
	],
	m110Tail: [
		31,
		240,
		5,
		0,
		31,
		240,
		3,
		0
	],
	d30Head: [
		31,
		17,
		36,
		0
	]
}, Sc = 128, Cc = 255;
function wc(e) {
	let t = e.toUpperCase();
	return /^(M110|M120|M200|M220|M221)/.test(t) ? "m110" : /^(D30|D35|D50|Q30)/.test(t) ? "d30" : "m02";
}
var Tc = (e) => Math.round(e) <= 0 ? 6 : Math.round(e) >= 2 ? 14 : 10;
function Ec(e, t = Cc) {
	let n = [];
	for (let r = 0; r < e.rows; r += t) {
		let i = Math.min(t, e.rows - r), a = e.data.subarray(r * e.bytesPerRow, (r + i) * e.bytesPerRow), o = new Uint8Array(8 + a.length);
		o.set(Ys(e.bytesPerRow, i), 0), o.set(a, 8), n.push(o);
	}
	return n;
}
function Dc(e, t) {
	let n = [];
	return e === "m02" ? (n.push([
		...Q.init,
		...Q.center,
		...Q.m02Head
	]), n.push(...Ec(t)), n.push([
		...Q.feed(2),
		...Q.feed(2),
		...Q.m02Tail
	])) : e === "m110" ? (n.push([
		...Q.speed(5),
		...Q.density(Tc(t.density)),
		...Q.paper(t.paper)
	]), n.push(...Ec(t, 65535)), n.push([...Q.m110Tail])) : (n.push([...Q.d30Head, ...Q.init]), n.push(...Ec(t, 65535))), n;
}
function Oc(e = "") {
	return {
		id: e ? `phomemo-${e}` : "phomemo",
		async info() {
			return {
				model: null,
				firmware: null,
				battery: null,
				status: null
			};
		},
		async print(t, n, r) {
			let i = Dc(e || wc(t.pipe.deviceName), n);
			for (let e = 0; e < i.length; e++) {
				if (!await t.send(i[e], { chunkSize: 128 })) return "imprimante déconnectée";
				await t.wait(30), r(Math.min(.95, (e + 1) / i.length));
			}
			return r(1), null;
		},
		feed: (e) => e.send(Q.feed(4), { chunkSize: 128 })
	};
}
// src/addons/bluetooth/printer/models.ts
var kc = [
	"luck-aiyin",
	"luck-lujiang",
	"escpos",
	"niimbot",
	"niimbot-d110",
	"niimbot-b1",
	"niimbot-d11v1",
	"niimbot-b21v1",
	"niimbot-v4",
	"cat",
	"phomemo",
	"phomemo-m02",
	"phomemo-m110",
	"phomemo-d30"
];
function Ac(e) {
	return e === "luck-aiyin" ? tc("aiyin") : e === "luck-lujiang" ? tc("lujiang") : e === "escpos" ? ic() : e === "niimbot" ? bc() : e === "cat" ? Js() : e === "phomemo" ? Oc() : e.startsWith("phomemo-") && xc.includes(e.slice(8)) ? Oc(e.slice(8)) : e.startsWith("niimbot-") && oc.includes(e.slice(8)) ? bc(e.slice(8)) : null;
}
var jc = {
	protocol: "cat",
	widthPx: 384,
	dpi: 203,
	labelMm: [60, 48]
}, Mc = [
	["FICHERO", {
		protocol: "luck-aiyin",
		widthPx: 96,
		dpi: 203,
		labelMm: [30, 12]
	}],
	["D11s_", {
		protocol: "luck-aiyin",
		widthPx: 96,
		dpi: 203,
		labelMm: [30, 12]
	}],
	...[
		"D11-",
		"D11S-",
		"D110",
		"B16",
		"B18"
	].map((e) => [e, {
		protocol: "niimbot",
		widthPx: 96,
		dpi: 203,
		labelMm: [30, 12]
	}]),
	["D101", {
		protocol: "niimbot",
		widthPx: 192,
		dpi: 203,
		labelMm: [40, 25]
	}],
	["D11_H", {
		protocol: "niimbot",
		widthPx: 136,
		dpi: 300,
		labelMm: [30, 12]
	}],
	...[
		"B1-",
		"B1_",
		"B21",
		"B3S"
	].map((e) => [e, {
		protocol: "niimbot",
		widthPx: 384,
		dpi: 203,
		labelMm: [50, 30]
	}]),
	...[
		"GB01",
		"GB02",
		"GB03",
		"GT01",
		"YT01",
		"MX05",
		"MX06",
		"MX07",
		"MX08",
		"MX09",
		"MX10",
		"X5"
	].map((e) => [e, jc]),
	...["M02", "T02"].map((e) => [e, {
		protocol: "phomemo-m02",
		widthPx: 384,
		dpi: 203,
		labelMm: [60, 48]
	}]),
	...[
		"M110",
		"M120",
		"M200"
	].map((e) => [e, {
		protocol: "phomemo-m110",
		widthPx: 384,
		dpi: 203,
		labelMm: [40, 30]
	}]),
	...["D30", "D35"].map((e) => [e, {
		protocol: "phomemo-d30",
		widthPx: 96,
		dpi: 203,
		labelMm: [40, 12]
	}])
], Nc = {
	D11s: {
		protocol: "luck-aiyin",
		widthPx: 96,
		dpi: 203,
		labelMm: [30, 12]
	},
	...Object.fromEntries(Object.values(lc).map((e) => [e.name, {
		protocol: "niimbot",
		widthPx: e.widthPx,
		dpi: e.dpi,
		labelMm: e.labelMm
	}]))
}, Pc = {
	"luck-aiyin": {
		protocol: "luck-aiyin",
		widthPx: 96,
		dpi: 203,
		labelMm: [30, 12]
	},
	"luck-lujiang": {
		protocol: "luck-lujiang",
		widthPx: 96,
		dpi: 203,
		labelMm: [30, 12]
	},
	escpos: {
		protocol: "escpos",
		widthPx: 384,
		dpi: 203,
		labelMm: [60, 48]
	},
	...Object.fromEntries([
		"niimbot",
		"niimbot-d110",
		"niimbot-b1",
		"niimbot-d11v1",
		"niimbot-b21v1",
		"niimbot-v4"
	].map((e) => [e, {
		protocol: e,
		widthPx: 96,
		dpi: 203,
		labelMm: [30, 12]
	}])),
	cat: jc,
	phomemo: {
		protocol: "phomemo",
		widthPx: 384,
		dpi: 203,
		labelMm: [60, 48]
	},
	"phomemo-m02": {
		protocol: "phomemo-m02",
		widthPx: 384,
		dpi: 203,
		labelMm: [60, 48]
	},
	"phomemo-m110": {
		protocol: "phomemo-m110",
		widthPx: 384,
		dpi: 203,
		labelMm: [40, 30]
	},
	"phomemo-d30": {
		protocol: "phomemo-d30",
		widthPx: 96,
		dpi: 203,
		labelMm: [40, 12]
	}
};
function Fc(e) {
	return e === "niimbot" ? "niimbot" : e === "cat" ? "cat" : e === "phomemo" ? "phomemo" : "luck-aiyin";
}
function Ic(e, t) {
	let n = (e) => e.startsWith("niimbot") ? "niimbot" : e.startsWith("phomemo") ? "phomemo" : e;
	return n(e) === n(t);
}
function Lc(e) {
	let t = null;
	for (let n of Mc) e.startsWith(n[0]) && (!t || n[0].length > t[0].length) && (t = n);
	return t ? t[1] : null;
}
function Rc(e) {
	return e && Object.prototype.hasOwnProperty.call(Nc, e) ? Nc[e] : null;
}
// src/addons/bluetooth/label-printer.ts
var zc = "sonic-label-printer", Bc = 50, Vc = 1e3, Hc = [
	"contain",
	"cover",
	"stretch"
], Uc = [
	"gap",
	"black-mark",
	"continuous"
];
function Wc(e, t, n) {
	return Math.min(n, Math.max(t, e));
}
function Gc(e) {
	if (Array.isArray(e) && e.length === 2 && e.every((e) => Number.isFinite(Number(e)) && Number(e) > 0)) return [Number(e[0]), Number(e[1])];
	if (typeof e != "string") return null;
	let t = e.trim().match(/^(\d+(?:[.,]\d+)?)\s*[x×*]\s*(\d+(?:[.,]\d+)?)$/i);
	if (!t) return null;
	let n = Number(t[1].replace(",", ".")), r = Number(t[2].replace(",", "."));
	return n > 0 && r > 0 ? [n, r] : null;
}
function Kc(e, t) {
	let n = t.dpi / 25.4, r = (e) => Math.round(e * (Math.abs(n - 8) < .05 ? 8 : n));
	return {
		along: Wc(r(Math.min(e[0], Vc)), 8, 65535),
		across: Wc(r(e[1]), 8, t.widthPx)
	};
}
function qc(e, t, n, r = !1) {
	return Os(Ds(e, (t === "landscape" ? 90 : 0) + (r ? 180 : 0)), n);
}
var $ = class extends he {
	constructor(...e) {
		super(...e), this.transport = "", this.source = "", this.protocol = "auto", this.widthPx = 0, this.labelMm = "", this.orientation = "landscape", this.fit = "contain", this.dither = "threshold", this.threshold = 128, this.density = 1, this.paper = "gap", this.copies = 1, this.flip = !1, this.showPreview = !1, this.timeScale = 1, this.feature = null, this.defaultCommand = "print", this.state = this.initial(), this.frameSeq = 0, this.previewCanvas = null, this.live = {}, this.pipe = null, this.link = null, this.impl = null, this.model = null, this.cancelled = !1, this.watch = null, this.transportKey = "", this.lastSourceSeq = -1, this.busy = !1, this.unsubLive = null;
	}
	static {
		this.styles = d`
    :host {
      display: none;
    }
    :host([show-preview]) {
      display: inline-block;
      line-height: 0;
    }
    canvas {
      display: block;
      width: 100%;
      height: auto;
      image-rendering: pixelated;
      background: #fff;
    }
  `;
	}
	initial() {
		return {
			status: "idle",
			error: null,
			supported: !0,
			allowed: "unknown",
			active: !1,
			protocol: null,
			model: null,
			firmware: null,
			head: null,
			battery: null,
			charging: !1,
			paper: "unknown",
			cover: "unknown",
			overheated: !1,
			printing: !1,
			progress: 0,
			copy: 0,
			copies: 0,
			jobs: 0,
			preview: null,
			issues: [],
			settings: this.settings([])
		};
	}
	commands() {
		return {
			print: (e) => this.print(e),
			preview: () => this.renderPreview() !== null,
			feed: () => this.feed(),
			refresh: () => this.refresh(),
			cancel: () => this.cancel()
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.patch({ settings: this.settings([]) }), this.watch = setInterval(() => this.tick(), 250);
	}
	disconnectedCallback() {
		this.watch && clearInterval(this.watch), this.watch = null, this.cancelled = !0, this.unsubLive?.(), this.unsubLive = null, this.detach(), super.disconnectedCallback();
	}
	updated(e) {
		super.updated(e), [
			"labelMm",
			"orientation",
			"fit",
			"dither",
			"threshold",
			"density",
			"paper",
			"copies",
			"widthPx",
			"protocol"
		].some((t) => e.has(t)) && (this.lastSourceSeq = -1, this.patch({ settings: this.settings([]) }));
	}
	readLive(e) {
		if (!e || typeof e != "object") return;
		let t = e, n = {}, r = Gc(t.labelMm);
		r && (n.labelMm = r), (t.orientation === "landscape" || t.orientation === "portrait") && (n.orientation = t.orientation), Hc.includes(t.fit) && (n.fit = t.fit), bs.includes(t.dither) && (n.dither = t.dither);
		for (let e of [
			"threshold",
			"density",
			"copies"
		]) Number.isFinite(Number(t[e])) && t[e] !== null && t[e] !== "" && (n[e] = Number(t[e]));
		Uc.includes(t.paper) && (n.paper = t.paper), JSON.stringify(n) !== JSON.stringify(this.live) && (this.live = n, this.lastSourceSeq = -1, this.patch({ settings: this.settings([]) }));
	}
	settings(e) {
		let t = this.currentModel(), n = (t, n, r, i) => n.includes(t) ? t : (t && e.push(`${i} inconnu : ${t}`), r), r = {
			labelMm: Gc(this.labelMm) ?? t.labelMm,
			orientation: n(this.orientation, ["landscape", "portrait"], "landscape", "orientation"),
			fit: n(this.fit, Hc, "contain", "fit"),
			dither: n(this.dither, bs, "threshold", "dither"),
			threshold: this.threshold,
			density: this.density,
			paper: n(this.paper, Uc, "gap", "paper"),
			copies: this.copies
		};
		this.labelMm && !Gc(this.labelMm) && e.push(`label-mm invalide : ${this.labelMm} (forme "30x12")`);
		let i = {
			...r,
			...this.live
		}, a = (t, n, r, a) => {
			let o = Number.isFinite(i[t]) ? i[t] : n, s = Wc(a ? Math.round(o) : o, n, r);
			s !== i[t] && e.push(`${t} ramené à ${s}`), i[t] = s;
		};
		a("threshold", 0, 255, !1), a("density", 0, 2, !0), a("copies", 1, Bc, !0);
		let o = t.widthPx / t.dpi * 25.4;
		return i.labelMm[1] > o + .5 && e.push(`largeur d'étiquette ramenée à ${Math.round(o)} mm (tête de ${t.widthPx} points)`), i;
	}
	currentModel() {
		let e = this.model ?? Pc[kc.includes(this.protocol) ? this.protocol : "luck-aiyin"], t = Math.round(this.widthPx);
		return t >= 8 && t <= 2400 ? {
			...e,
			widthPx: t - t % 8
		} : e;
	}
	byId(e) {
		if (!e.startsWith("#")) return null;
		let t = e.slice(1);
		return this.getRootNode().getElementById?.(t) ?? document.getElementById(t);
	}
	tick() {
		let e = this.byId(this.transport), t = vs(e) ? e : null, n = !!t?.pipeReady, r = `${t ? "1" : "0"}${n ? "1" : "0"}`;
		(r !== this.transportKey || n && t !== this.pipe) && (this.transportKey = r, n && t ? this.attach(t) : (this.detach(), this.patch({
			status: "idle",
			active: !1,
			printing: !1,
			error: this.transport && !t ? "transport introuvable (transport=\"#id\" d'un sonic-bluetooth)" : null
		})));
		let i = this.byId(this.source);
		ys(i) && i.frameSeq !== this.lastSourceSeq && !this.state.printing && (this.lastSourceSeq = i.frameSeq, this.renderPreview());
	}
	detach() {
		this.link?.close(), this.link = null, this.pipe = null, this.impl = null, this.model = null;
	}
	async attach(e) {
		this.detach(), this.pipe = e;
		let t = [], n = Lc(e.deviceName), r = this.protocol;
		r !== "auto" && r || (r = n?.protocol ?? Fc(e.pipeProfile), n || t.push(`modèle non reconnu (« ${e.deviceName} ») : protocole ${r} supposé, préciser protocol et width-px`));
		let i = Ac(r);
		if (!i) {
			this.patch({
				status: "error",
				error: `protocole inconnu : ${r} (disponibles : ${kc.join(", ")})`,
				active: !1
			});
			return;
		}
		this.impl = i, this.model = n && Ic(n.protocol, r) ? n : Pc[r];
		let a = new Ns(e, this.timeScale);
		this.link = a;
		let o = await i.info(a);
		if (this.link !== a) return;
		this.model = Rc(o.model) ?? this.model;
		let s = this.currentModel();
		this.lastSourceSeq = -1, this.patch({
			status: "ready",
			error: null,
			active: !0,
			protocol: i.id,
			model: o.model,
			firmware: o.firmware,
			head: {
				widthPx: s.widthPx,
				dpi: s.dpi
			},
			battery: o.battery,
			charging: o.status?.charging ?? !1,
			paper: o.status?.paper ?? "unknown",
			cover: o.status?.cover ?? "unknown",
			overheated: o.status?.overheated ?? !1,
			issues: t,
			settings: this.settings(t)
		});
	}
	async refresh() {
		if (!this.link || !this.impl || this.state.printing) return !1;
		let e = await this.impl.info(this.link);
		return this.patch({
			battery: e.battery,
			model: e.model ?? this.state.model,
			firmware: e.firmware ?? this.state.firmware,
			charging: e.status?.charging ?? !1,
			paper: e.status?.paper ?? "unknown",
			cover: e.status?.cover ?? "unknown",
			overheated: e.status?.overheated ?? !1
		}), !0;
	}
	async feed() {
		return !this.link || !this.impl || this.state.printing ? !1 : this.impl.feed(this.link);
	}
	cancel() {
		return this.cancelled = !0, !0;
	}
	sourceImage() {
		let e = this.byId(this.source);
		return e ? ys(e) ? e.getFrameCanvas() : e instanceof HTMLCanvasElement || e instanceof HTMLImageElement && e.complete && e.naturalWidth ? e : null : null;
	}
	designBitmap(e) {
		let t = this.sourceImage();
		if (!t) return null;
		let { along: n, across: r } = Kc(e.labelMm, this.currentModel()), [i, a] = e.orientation === "landscape" ? [n, r] : [r, n], o = document.createElement("canvas");
		o.width = i, o.height = a;
		let s = o.getContext("2d", { willReadFrequently: !0 });
		if (!s) return null;
		s.fillStyle = "#fff", s.fillRect(0, 0, i, a);
		let c = t.naturalWidth || t.width, l = t.naturalHeight || t.height;
		if (!c || !l) return null;
		let u = js(c, l, i, a, e.fit);
		s.imageSmoothingEnabled = !0, s.imageSmoothingQuality = "high";
		try {
			s.drawImage(t, u.x, u.y, u.w, u.h);
			let n = s.getImageData(0, 0, i, a).data;
			return Es(xs(n, i, a), i, a, e.dither, e.threshold);
		} catch {
			return null;
		}
	}
	renderPreview() {
		let e = [...this.state.issues.filter((e) => e.startsWith("modèle non reconnu"))], t = this.settings(e), n = this.designBitmap(t);
		if (!n) return this.patch({
			preview: null,
			settings: t,
			issues: e
		}), null;
		let r = this.previewCanvas ?? document.createElement("canvas");
		this.previewCanvas || (this.previewCanvas = r, this.requestUpdate()), r.width = n.width, r.height = n.height;
		let i = r.getContext("2d");
		if (i) {
			let e = i.createImageData(n.width, n.height);
			for (let t = 0; t < n.bits.length; t++) {
				let r = n.bits[t] ? 0 : 255;
				e.data[t * 4] = e.data[t * 4 + 1] = e.data[t * 4 + 2] = r, e.data[t * 4 + 3] = 255;
			}
			i.putImageData(e, 0, 0);
		}
		this.frameSeq++;
		let a = Math.round(As(n) * 1e3) / 1e3;
		return a === 0 && e.push("aperçu vide : rien à imprimer (image blanche, ou trop claire pour ce seuil)"), this.patch({
			preview: {
				width: n.width,
				height: n.height,
				ink: a
			},
			settings: t,
			issues: e
		}), n;
	}
	render() {
		return this.showPreview && this.previewCanvas ? f`${this.previewCanvas}` : f``;
	}
	getFrameCanvas() {
		return this.previewCanvas && this.previewCanvas.width ? this.previewCanvas : null;
	}
	async printBitmap(e, t = this.settings([])) {
		let n = this.link, r = this.impl;
		if (!n || !r || !this.pipe?.pipeReady) return this.patch({
			status: "error",
			error: "imprimante non connectée"
		}), !1;
		if (this.busy) return !1;
		this.busy = !0, this.cancelled = !1;
		let i = ks(qc(e, t.orientation, this.currentModel().widthPx, this.flip));
		this.patch({
			status: "ready",
			error: null,
			printing: !0,
			progress: 0,
			copy: 0,
			copies: t.copies
		});
		let a = null;
		try {
			for (let e = 1; e <= t.copies && !this.cancelled && (this.patch({
				copy: e,
				progress: 0
			}), a = await r.print(n, {
				...i,
				density: t.density,
				paper: t.paper
			}, (e) => this.patch({ progress: Math.round(e * 100) / 100 }, !1)), !a); e++);
		} finally {
			this.busy = !1;
		}
		return a ? (this.patch({
			status: "error",
			error: a,
			printing: !1
		}), this.emit("sonic-label-printer-error", { error: a }), this.refresh(), !1) : (this.patch({
			printing: !1,
			progress: 1,
			jobs: this.state.jobs + 1
		}), this.emit("sonic-label-printer-done", { copies: this.state.copy }), !0);
	}
	async print(e = {}) {
		let t = this.settings([]), n = Number(e.copies);
		Number.isFinite(n) && n >= 1 && (t.copies = Wc(Math.round(n), 1, Bc));
		let r = this.renderPreview();
		return r ? As(r) ? this.printBitmap(r, t) : (this.patch({ error: "rien à imprimer : l'aperçu est vide" }), !1) : (this.patch({
			status: this.link ? "ready" : "error",
			error: "source introuvable ou image pas encore prête"
		}), !1);
	}
	willUpdate(e) {
		e.has("control") && (this.unsubLive?.(), this.live = {}, this.unsubLive = this.control ? w(this.control, (e) => this.readLive(e)) : null);
	}
};
T([s({ type: String })], $.prototype, "transport", void 0), T([s({ type: String })], $.prototype, "source", void 0), T([s({ type: String })], $.prototype, "protocol", void 0), T([s({
	type: Number,
	attribute: "width-px"
})], $.prototype, "widthPx", void 0), T([s({
	type: String,
	attribute: "label-mm"
})], $.prototype, "labelMm", void 0), T([s({ type: String })], $.prototype, "orientation", void 0), T([s({ type: String })], $.prototype, "fit", void 0), T([s({ type: String })], $.prototype, "dither", void 0), T([s({ type: Number })], $.prototype, "threshold", void 0), T([s({ type: Number })], $.prototype, "density", void 0), T([s({ type: String })], $.prototype, "paper", void 0), T([s({ type: Number })], $.prototype, "copies", void 0), T([s({ type: Boolean })], $.prototype, "flip", void 0), T([s({
	type: Boolean,
	attribute: "show-preview",
	reflect: !0
})], $.prototype, "showPreview", void 0), T([s({
	type: Number,
	attribute: "time-scale"
})], $.prototype, "timeScale", void 0), $ = T([o(zc)], $);
// src/shared/pipe/fake-pipe.ts
var Jc = class {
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
export { as as BleMidiDecoder, K as CAT, Ps as CAT_WIDTH_PX, Jc as FakePipe, J as LUCK, Y as NIIM, lc as NIIMBOT_MODELS, oc as NIIMBOT_TASKS, X as NIIM_IN, Q as PHOMEMO, Sc as PHOMEMO_CHUNK, xc as PHOMEMO_VARIANTS, Oe as PROFILES, kc as PROTOCOLS, Ns as PrinterLink, G as SonicBluetooth, $ as SonicLabelPrinter, Vs as catEnergy, q as catFrame, Ws as catJob, Bs as catLine, Js as catProtocol, Ls as crc8, Ac as createProtocol, ss as encodeBleMidi, ic as escposProtocol, Fe as expandUuid, _e as fromHex, ke as getProfile, Gs as groupFrames, vs as isBytePipe, Kc as labelPixels, tc as luckProtocol, is as midiEvent, Lc as modelFromName, pc as niimbotCounts, vc as niimbotDensity, gc as niimbotError, uc as niimbotModel, dc as niimbotPacket, bc as niimbotProtocol, mc as niimbotRows, Rs as parseCatFrames, Us as parseCatState, Gc as parseLabelMm, Zs as parseLuckError, Xs as parseLuckStatus, yc as parseNiimbotHeartbeat, fc as parseNiimbotPackets, Tc as phomemoDensity, Dc as phomemoJob, Oc as phomemoProtocol, Ec as phomemoRaster, wc as phomemoVariant, Ys as rasterHeader, zs as reverseBits, os as splitMidi, ge as toHex, qc as toPrintBitmap, cs as trackNotes };
