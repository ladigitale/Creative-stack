import { LitElement as e, css as t, html as n } from "lit";
import { customElement as r, property as i, state as a } from "lit/decorators.js";
import o from "@supersoniks/concorde/core/utils/HTML";
import { dp as s } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { PublisherManager as c } from "@supersoniks/concorde/utils";
var l = /^[0-9a-fA-F]*$/;
function u(e) {
	let t = typeof e == "number" ? e : typeof e == "string" ? Number(e) : NaN;
	return !Number.isInteger(t) || t < 1 || t > 1024 ? 0 : t;
}
function d(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return !1;
	let t = e;
	return !u(t.width) || !u(t.height) ? !1 : Array.isArray(t.data) || typeof t.hex == "string" || typeof t.nibbles == "string";
}
function f(e) {
	if (!d(e)) return null;
	let t = e, n = u(t.width), r = u(t.height), i = Number(t.channels ?? 4), a = Number.isInteger(i) && i >= 1 && i <= 4 ? i : 4, o = n * r * a, s = new Uint8Array(o);
	if (Array.isArray(t.data)) {
		let e = t.data, n = Math.min(o, e.length);
		for (let t = 0; t < n; t++) {
			let n = Number(e[t]);
			s[t] = Number.isFinite(n) ? Math.max(0, Math.min(255, Math.round(n))) : 0;
		}
	} else if (typeof t.hex == "string") {
		let e = t.hex;
		if (!l.test(e)) return null;
		let n = Math.min(o, Math.floor(e.length / 2));
		for (let t = 0; t < n; t++) s[t] = parseInt(e.substr(t * 2, 2), 16);
	} else {
		let e = t.nibbles;
		if (!l.test(e)) return null;
		let n = Math.min(o, e.length);
		for (let t = 0; t < n; t++) s[t] = parseInt(e[t], 16) * 17;
	}
	let c = new Uint8Array(n * r * 4);
	for (let e = 0; e < n * r; e++) for (let t = 0; t < 4; t++) c[e * 4 + t] = t < a ? s[e * a + t] : t === 3 ? 255 : 0;
	return {
		width: n,
		height: r,
		bytes: c
	};
}
function ee(e, t) {
	if (e.width !== t.width || e.height !== t.height || e.bytes.length !== t.bytes.length) return !1;
	for (let n = 0; n < e.bytes.length; n++) if (e.bytes[n] !== t.bytes[n]) return !1;
	return !0;
}
var te = "dp-data:";
function p(e) {
	return typeof e == "string" && e.startsWith("dp-data:");
}
function m(e) {
	let t = [], n = 0, r = "";
	for (let i of String(e ?? "")) i === "(" && n++, i === ")" && (n = Math.max(0, n - 1)), n === 0 && (i === "," || /\s/.test(i)) ? (r.trim() && t.push(r.trim()), r = "") : r += i;
	return r.trim() && t.push(r.trim()), t.slice(0, 8);
}
var ne = (e) => Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : 0;
function h(e, t) {
	let n = e.trim();
	return n.endsWith("%") ? ne(parseFloat(n) / 100) : ne(parseFloat(n) / t);
}
function g(e) {
	let t = String(e ?? "").trim().toLowerCase();
	if (!t) return null;
	let n = /^#([0-9a-f]{3,8})$/.exec(t);
	if (n) {
		let e = n[1];
		if ((e.length === 3 || e.length === 4) && (e = [...e].map((e) => e + e).join("")), e.length !== 6 && e.length !== 8) return null;
		let t = (t) => parseInt(e.slice(t, t + 2), 16) / 255;
		return [
			t(0),
			t(2),
			t(4),
			e.length === 8 ? t(6) : 1
		];
	}
	let r = /^(rgba?|color)\((.*)\)$/.exec(t);
	if (!r) return null;
	let i = r[2].trim(), a = 1, o = i.split("/");
	if (o.length === 2 && (i = o[0], a = h(o[1], 1)), r[1] === "color") {
		let e = i.trim().split(/\s+/);
		return e[0] !== "srgb" || e.length < 4 ? null : [
			h(e[1], 1),
			h(e[2], 1),
			h(e[3], 1),
			a
		];
	}
	let s = i.split(/[\s,]+/).filter(Boolean);
	return s.length < 3 ? null : (s.length >= 4 && o.length === 1 && (a = h(s[3], 1)), [
		h(s[0], 255),
		h(s[1], 255),
		h(s[2], 255),
		a
	]);
}
var _;
function re(e) {
	if (_ === void 0) try {
		let e = document.createElement("canvas");
		e.width = e.height = 1, _ = e.getContext("2d", { willReadFrequently: !0 });
	} catch {
		_ = null;
	}
	if (!_) return null;
	_.clearRect(0, 0, 1, 1), _.fillStyle = "#000", _.fillStyle = e, _.fillRect(0, 0, 1, 1);
	let t = _.getImageData(0, 0, 1, 1).data;
	return [
		t[0] / 255,
		t[1] / 255,
		t[2] / 255,
		t[3] / 255
	];
}
function ie(e, t) {
	let n = /* @__PURE__ */ new Float32Array(32), r = [];
	return e.forEach((e, i) => {
		t.style.color = "", t.style.color = e.startsWith("--") ? `var(${e})` : e;
		let a = getComputedStyle(t).color;
		r.push(a);
		let o = g(a) ?? re(a) ?? [
			0,
			0,
			0,
			1
		];
		n.set(o, i * 4);
	}), {
		values: n,
		sig: r.join("|")
	};
}
// src/shared/mediaRef.ts
function v(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getFrameCanvas == "function" && typeof t.frameSeq == "number";
}
function ae(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.registerFrameConsumer == "function" && typeof t.unregisterFrameConsumer == "function";
}
var oe = class {
	constructor() {
		this.tokens = /* @__PURE__ */ new Map();
	}
	sync(e) {
		let t = /* @__PURE__ */ new Set();
		for (let n of e) n && ae(n) && t.add(n);
		for (let [e, n] of [...this.tokens]) t.has(e) || (ae(e) && e.unregisterFrameConsumer(n), this.tokens.delete(e));
		for (let e of t) {
			if (this.tokens.has(e)) continue;
			let t = {};
			e.registerFrameConsumer(t), this.tokens.set(e, t);
		}
	}
	clear() {
		this.sync([]);
	}
}, se = "#__sonic_frame_", ce = 0, y = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new WeakMap();
function le(e) {
	let t = b.get(e);
	if (t) return t;
	let n = `${se}${++ce}`;
	return y.set(n, e), b.set(e, n), n;
}
function ue(e) {
	if (!e.startsWith(se)) return null;
	let t = y.get(e) ?? null;
	return t && !t.isConnected ? (y.delete(e), null) : t;
}
function x(e) {
	if (e == null) return null;
	if (typeof e == "string") {
		let t = e.trim();
		return t ? t.startsWith("#") ? t : `#${t}` : null;
	}
	return typeof Element < "u" && e instanceof Element ? e.id ? `#${e.id}` : le(e) : null;
}
function S(e) {
	return typeof e == "string" && e.trim() || null;
}
function C(e) {
	if (e == null || e === "") return null;
	if (typeof e == "string") return S(e);
	if (typeof e != "object") return null;
	let t = e;
	return S(t.url) ?? S(t.blobUrl);
}
function w(e) {
	for (let t of e) try {
		URL.revokeObjectURL(t);
	} catch {}
}
async function de(e) {
	if (e == null) return null;
	if (typeof e == "string") {
		let t = e.trim();
		if (!t) return null;
		try {
			let e = await (await fetch(t)).blob();
			return {
				url: URL.createObjectURL(e),
				blob: e,
				mime: e.type || void 0
			};
		} catch {
			return null;
		}
	}
	if (typeof e != "object") return null;
	let t = e;
	if (t.blob instanceof Blob) return {
		url: URL.createObjectURL(t.blob),
		blob: t.blob,
		width: t.width,
		height: t.height,
		mime: t.mime || t.blob.type || void 0
	};
	let n = C(t);
	return n ? de(n) : null;
}
// src/shared/media/control.ts
var fe = class {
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
function pe(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/shared/audio/dp.ts
function me(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var he = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function ge(e, t) {
	let n = s(e), r = null, i = !1, a = (e) => {
		let n = me(e);
		r = he(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = me(n.get()), a = he(e);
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
// src/addons/shader/shadertoy-prelude.ts
var _e = "#version 300 es\n", ve = "precision highp float;\nprecision highp int;\nprecision mediump sampler2D;\n\nuniform vec3      iResolution;\nuniform float     iTime;\nuniform float     iTimeDelta;\nuniform float     iFrameRate;\nuniform int       iFrame;\nuniform float     iChannelTime[4];\nuniform vec3      iChannelResolution[4];\nuniform vec4      iMouse;\nuniform vec4      iDate;\nuniform float     iSampleRate;\nuniform sampler2D iChannel0;\nuniform sampler2D iChannel1;\nuniform sampler2D iChannel2;\nuniform sampler2D iChannel3;\nuniform float     uParam0;\nuniform float     uParam1;\nuniform float     uParam2;\nuniform float     uParam3;\n/** Couleurs de l'attribut `colors` (jetons du thème ou couleurs), RGBA 0..1 sRGB ; (0, 0, 0, 0) sans attribut. */\nuniform vec4      uColor0, uColor1, uColor2, uColor3, uColor4, uColor5, uColor6, uColor7;\n/** Near / far caméra (0 dans sonic-shader standalone). */\nuniform float     uNear;\nuniform float     uFar;\n\nout vec4 sonicFragColor;\n\n/** Profondeur linéaire monde depuis une DepthTexture (0–1). */\nfloat sonicLinearDepth(float d) {\n  float z = d * 2.0 - 1.0;\n  float n = max(uNear, 1e-4);\n  float f = max(uFar, n + 1e-4);\n  return (2.0 * n * f) / (f + n - z * (f - n));\n}\n\n", ye = "\nvoid main() {\n  mainImage(sonicFragColor, gl_FragCoord.xy);\n}\n", be = "#version 300 es\nprecision highp float;\nlayout(location = 0) in vec2 aPos;\nvoid main() {\n  gl_Position = vec4(aPos, 0.0, 1.0);\n}\n";
function xe(e, t) {
	return ve + (e ? e + "\n" : "") + t + "\n" + ye;
}
function Se(e, t, n = !1) {
	let r = xe(e, t);
	return _e + (n ? r.replace("precision mediump sampler2D;", "precision highp sampler2D;") : r);
}
// src/addons/shader/types.ts
function T(e) {
	let t = (e ?? "").trim().toLowerCase();
	return t === "rgba16f" || t === "rgba16" || t === "half" ? "rgba16f" : t === "rgba32f" || t === "rgba32" || t === "float" ? "rgba32f" : "rgba8";
}
function Ce(e) {
	if (e == null) return "auto";
	let t = e.trim().toLowerCase();
	return t === "auto" ? "auto" : t !== "false" && t !== "0";
}
function we(e) {
	for (let t of e) for (let e of t) if (e.kind === "self") return !0;
	return !1;
}
function Te(e, t) {
	return e === !1 ? !1 : e === !0 || !t;
}
function E(e) {
	if (e === "" || e == null) return null;
	if (typeof e == "number") return e === 0 || e === 1 || e === 2 || e === 3 ? e : null;
	let t = e.trim().toLowerCase();
	return t === "0" || t === "param0" ? 0 : t === "1" || t === "param1" ? 1 : t === "2" || t === "param2" ? 2 : t === "3" || t === "param3" ? 3 : null;
}
function D(e) {
	if (e === "" || e == null) return null;
	let t = e.trim().toLowerCase();
	return t === "none" || t === "off" || t === "false" ? null : t === "image" ? "image" : t === "buffer-a" || t === "buffera" || t === "a" ? "bufferA" : t === "buffer-b" || t === "bufferb" || t === "b" ? "bufferB" : t === "buffer-c" || t === "bufferc" || t === "c" ? "bufferC" : t === "buffer-d" || t === "bufferd" || t === "d" ? "bufferD" : null;
}
function Ee(e, t, n, r = {}) {
	let i = Math.max(0, Math.min(1, r.threshold ?? .5)), a = Math.max(0, Math.floor(r.maxCount ?? 8)), o = Math.max(1, Math.floor(r.minDistance ?? 16));
	if (a === 0 || t < 1 || n < 1 || e.length < t * n * 4) return [];
	let s = e instanceof Float32Array, c = s ? i : i * 255, l = (e) => s ? e : e / 255, u = [];
	for (let r = 1; r < n - 1; r++) for (let n = 1; n < t - 1; n++) {
		let i = e[(r * t + n) * 4];
		if (i < c) continue;
		let a = !0;
		for (let o = -1; o <= 1 && a; o++) for (let s = -1; s <= 1; s++) if ((s !== 0 || o !== 0) && e[((r + o) * t + (n + s)) * 4] > i) {
			a = !1;
			break;
		}
		a && u.push({
			x: n,
			y: r,
			score: l(i)
		});
	}
	u.sort((e, t) => t.score - e.score);
	let d = [], f = o * o;
	for (let e of u) {
		if (d.length >= a) break;
		let t = !0;
		for (let n of d) {
			let r = e.x - n.x, i = e.y - n.y;
			if (r * r + i * i < f) {
				t = !1;
				break;
			}
		}
		t && d.push(e);
	}
	return d;
}
function O(e, t, n, r, i = 128) {
	if (t < 1 || n < 1) return null;
	let a = typeof e.w == "number" && typeof e.h == "number" && Number.isFinite(e.w) && Number.isFinite(e.h) && e.w > 0 && e.h > 0, o, s, c, l;
	if (a) o = Math.floor(e.x * t), s = Math.floor(e.y * n), c = Math.max(1, Math.round(e.w * t)), l = Math.max(1, Math.round(e.h * n));
	else {
		let a = Math.min(i, Math.max(1, Math.floor(e.patch ?? r))), u = e.x * t, d = e.y * n;
		c = a, l = a, o = Math.floor(u - a / 2), s = Math.floor(d - a / 2);
	}
	return o < 0 && (c += o, o = 0), s < 0 && (l += s, s = 0), o + c > t && (c = t - o), s + l > n && (l = n - s), c < 1 || l < 1 ? null : (c = Math.min(c, i), l = Math.min(l, i), {
		x: o,
		y: s,
		w: c,
		h: l
	});
}
function k(e) {
	let t = Math.floor(e.length / 4);
	if (t < 1) return {
		r: 0,
		g: 0,
		b: 0,
		a: 0,
		luma: 0
	};
	let n = e instanceof Float32Array, r = 0, i = 0, a = 0, o = 0;
	for (let n = 0; n < t; n++) {
		let t = n * 4;
		r += e[t], i += e[t + 1], a += e[t + 2], o += e[t + 3];
	}
	let s = n ? t : t * 255;
	return r /= s, i /= s, a /= s, o /= s, {
		r,
		g: i,
		b: a,
		a: o,
		luma: .2126 * r + .7152 * i + .0722 * a
	};
}
function A(e) {
	if (e instanceof Uint8Array) return e;
	let t = new Uint8Array(e.length);
	for (let n = 0; n < e.length; n++) t[n] = Math.max(0, Math.min(255, Math.round(e[n] * 255)));
	return t;
}
var j = class extends Error {
	constructor(e, t, n) {
		super(e), this.pass = t, this.infoLog = n, this.name = "ShaderCompileError";
	}
}, M = N(_e + ve);
function N(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) e.charCodeAt(n) === 10 && t++;
	return t;
}
function P(e, t, n) {
	if (e <= M) return {
		pass: "prelude",
		line: e
	};
	let r = n ? N(n + "\n") : 0, i = e - M;
	return i <= r ? {
		pass: "common",
		line: i
	} : {
		pass: t,
		line: i - r
	};
}
var De = /^\s*(?:ERROR|WARNING):\s*\d+:(\d+):\s*(.*)$/i, Oe = /^\s*\d+:(\d+)\((\d+)\):\s*(error|warning)\s*:\s*(.*)$/i, ke = /compilation terminated|compilation errors?\.\s*No code generated/i;
function F(e, t, n) {
	let r = [];
	for (let i of String(e ?? "").split(/\r?\n/)) {
		let e = i.trim();
		if (!e || ke.test(e)) continue;
		let a = null, o = null, s = e, c = De.exec(e), l = c ? null : Oe.exec(e);
		if (c) {
			if (/^\s*WARNING/i.test(e)) continue;
			a = Number(c[1]), s = c[2].trim();
		} else if (l) {
			if (l[3].toLowerCase() === "warning") continue;
			a = Number(l[1]), o = Number(l[2]), s = l[4].trim();
		}
		if (a !== null && Number.isFinite(a) && a > 0) {
			let e = P(a, t, n);
			r.push({
				pass: e.pass,
				line: e.line,
				column: o,
				message: s
			});
		} else r.push({
			pass: t,
			line: null,
			column: null,
			message: s
		});
	}
	return r.length || r.push({
		pass: t,
		line: null,
		column: null,
		message: String(e ?? "").trim() || "erreur de compilation"
	}), r;
}
function I(e) {
	switch (e) {
		case "bufferA": return "buffer A";
		case "bufferB": return "buffer B";
		case "bufferC": return "buffer C";
		case "bufferD": return "buffer D";
		default: return e;
	}
}
function Ae(e) {
	return e.pass === "runtime" ? e.message : `${e.line === null ? I(e.pass) : `${I(e.pass)}, ligne ${e.line}${e.column === null ? "" : `:${e.column}`}`} : ${e.message}`;
}
function L(e, t) {
	let n = [];
	if (e instanceof j) {
		let r = e.passErrors?.length ? e.passErrors : [{
			pass: e.pass === "link" ? "image" : e.pass,
			kind: e.pass === "link" ? "link" : /^Compile error/.test(e.message) ? "compile" : "other",
			message: e.message,
			infoLog: e.infoLog
		}];
		for (let e of r) {
			let r = e.infoLog || e.message;
			e.pass === "vertex" ? n.push({
				pass: "vertex",
				line: null,
				column: null,
				message: r
			}) : e.kind === "compile" && e.infoLog ? n.push(...F(e.infoLog, e.pass, t)) : e.kind === "link" ? n.push({
				pass: e.pass,
				line: null,
				column: null,
				message: `édition de liens : ${r}`
			}) : n.push({
				pass: e.pass,
				line: null,
				column: null,
				message: r
			});
		}
	} else {
		let t = e instanceof Error ? e.message : String(e);
		n.push({
			pass: "runtime",
			line: null,
			column: null,
			message: t
		});
	}
	return {
		error: n.length ? Ae(n[0]) : "erreur",
		errors: n
	};
}
var je = {
	image: "image",
	"buffer-a": "bufferA",
	"buffer-b": "bufferB",
	"buffer-c": "bufferC",
	"buffer-d": "bufferD"
};
function R(e) {
	let t = e.split(";").map((e) => e.trim()).filter(Boolean);
	if (!t.length || t.length > 64) return null;
	let n = [], r = 0;
	for (let e of t) {
		let [t, ...i] = e.split(/[\s,]+/), a = je[t.toLowerCase()], [o, s, c, l] = i.map(Number);
		if (!a || i.length !== 4 || ![
			o,
			s,
			c,
			l
		].every(Number.isInteger) || o < 0 || s < 0 || c < 1 || l < 1) return null;
		r += c * l, n.push({
			pass: a,
			x: o,
			y: s,
			width: c,
			height: l
		});
	}
	return r <= 65536 ? n : null;
}
var Me = [
	"status",
	"error",
	"errors",
	"passes",
	"activeBufferFormat",
	"playing"
], Ne = {
	status: "idle",
	error: null,
	errors: [],
	passes: [],
	activeBufferFormat: "rgba8",
	playing: !1
}, z = [
	"image",
	"bufferA",
	"bufferB",
	"bufferC",
	"bufferD",
	"common"
];
function Pe(e) {
	if (typeof e == "boolean") return e;
	if (typeof e == "number" && Number.isFinite(e)) return e !== 0;
	if (e === "true") return !0;
	if (e === "false") return !1;
}
function Fe(e) {
	let t = e && typeof e == "object" ? e : {}, n = {}, r = [], i = (e) => t[e] !== void 0 && t[e] !== null;
	for (let e of [
		"play",
		"playOnHover",
		"mouse"
	]) {
		if (!i(e)) continue;
		let a = Pe(t[e]);
		a === void 0 ? r.push(e) : n[e] = a;
	}
	i("mouseMode") && (t.mouseMode === "direct" || t.mouseMode === "target" ? n.mouseMode = t.mouseMode : r.push("mouseMode"));
	let a = {
		mouseSpeed: [0, 100],
		hoverSpeed: [0, 100],
		dprMax: [.25, 4],
		maxFps: [0, 240]
	};
	for (let e of Object.keys(a)) {
		if (!i(e)) continue;
		let o = pe(t[e], a[e][0], a[e][1]);
		o === void 0 ? r.push(e) : n[e] = o;
	}
	for (let e of [
		"param0",
		"param1",
		"param2",
		"param3"
	]) {
		if (!i(e)) continue;
		let a = typeof t[e] == "number" ? t[e] : typeof t[e] == "string" && t[e] !== "" ? Number(t[e]) : NaN;
		Number.isFinite(a) ? n[e] = a : r.push(e);
	}
	if (i("readRegion") && (typeof t.readRegion == "string" && R(t.readRegion) ? n.readRegion = t.readRegion : r.push("readRegion")), i("bufferFormat")) {
		let e = String(t.bufferFormat).trim().toLowerCase(), i = T(e);
		i !== "rgba8" || e === "rgba8" || e === "" ? n.bufferFormat = i : r.push("bufferFormat");
	}
	for (let e of z) {
		if (!i(e)) continue;
		let a = t[e];
		if (typeof a != "string" || a.length > 2e5) r.push(e);
		else if (e === "image" && !a.trim()) continue;
		else n[e] = a;
	}
	return {
		live: n,
		invalid: r
	};
}
// src/shared/perf.ts
var Ie = /* @__PURE__ */ new Map(), Le = 0;
function Re() {
	return Le > 0;
}
function ze(e, t) {
	if (Le === 0 || !Number.isFinite(t) || t < 0) return;
	let n = Ie.get(e);
	n ? (n.n++, n.sum += t, t > n.max && (n.max = t)) : Ie.set(e, {
		n: 1,
		sum: t,
		max: t
	});
}
// src/addons/shader/gl-runtime.ts
var Be = [
	"bufferA",
	"bufferB",
	"bufferC",
	"bufferD",
	"image"
], Ve = [
	"bufferA",
	"bufferB",
	"bufferC",
	"bufferD"
];
function He(e, t, n) {
	if (!e) return {
		upload: !1,
		texSource: null
	};
	if (typeof HTMLImageElement < "u" && e instanceof HTMLImageElement) {
		let r = e.currentSrc || e.src || "";
		return !r || !e.complete || e.naturalWidth < 1 ? {
			upload: !1,
			texSource: null
		} : n === r && t > 0 ? {
			upload: !1,
			texSource: null,
			nextSrc: r
		} : {
			upload: !0,
			texSource: e,
			nextSrc: r
		};
	}
	if (typeof HTMLVideoElement < "u" && e instanceof HTMLVideoElement) return e.readyState < 2 || e.videoWidth < 1 ? {
		upload: !1,
		texSource: null
	} : {
		upload: !0,
		texSource: e
	};
	if (typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement) return e.width < 1 || e.height < 1 ? {
		upload: !1,
		texSource: null
	} : {
		upload: !0,
		texSource: e
	};
	if (v(e)) {
		if (e.frameSeq === t) return {
			upload: !1,
			texSource: null
		};
		let n = e.getFrameCanvas();
		return !n || n.width < 1 || n.height < 1 ? {
			upload: !1,
			texSource: null
		} : {
			upload: !0,
			texSource: n
		};
	}
	return {
		upload: !1,
		texSource: null
	};
}
function Ue(e) {
	return /\.(webm|mp4|ogg|mov)(\?|#|$)/i.test(e);
}
function We(e) {
	return typeof HTMLVideoElement < "u" && e instanceof HTMLVideoElement ? {
		width: e.videoWidth || 1,
		height: e.videoHeight || 1
	} : typeof HTMLImageElement < "u" && e instanceof HTMLImageElement ? {
		width: e.naturalWidth || e.width || 1,
		height: e.naturalHeight || e.height || 1
	} : "width" in e && "height" in e ? {
		width: Math.max(1, Number(e.width) || 1),
		height: Math.max(1, Number(e.height) || 1)
	} : {
		width: 1,
		height: 1
	};
}
function Ge(e, t, n, r) {
	let i = e.createShader(t);
	if (!i) throw new j("Unable to create shader", r, "");
	return e.shaderSource(i, n), e.compileShader(i), i;
}
function Ke(e, t, n) {
	if (e.getShaderParameter(t, e.COMPILE_STATUS)) return;
	let r = e.getShaderInfoLog(t) || "";
	throw e.deleteShader(t), new j(`Compile error (${n}): ${r}`, n, r);
}
function qe(e, t, n) {
	let r = e.createProgram();
	if (!r) throw new j("Unable to create program", "link", "");
	return e.attachShader(r, t), e.attachShader(r, n), e.linkProgram(r), r;
}
function Je(e, t, n) {
	if (e.getProgramParameter(t, e.LINK_STATUS)) return;
	let r = e.getProgramInfoLog(t) || "";
	throw e.deleteProgram(t), new j(`Link error (${n}): ${r}`, "link", r);
}
function Ye(e, t) {
	return {
		iResolution: e.getUniformLocation(t, "iResolution"),
		iTime: e.getUniformLocation(t, "iTime"),
		iTimeDelta: e.getUniformLocation(t, "iTimeDelta"),
		iFrameRate: e.getUniformLocation(t, "iFrameRate"),
		iFrame: e.getUniformLocation(t, "iFrame"),
		iMouse: e.getUniformLocation(t, "iMouse"),
		iDate: e.getUniformLocation(t, "iDate"),
		iSampleRate: e.getUniformLocation(t, "iSampleRate"),
		iChannelTime: e.getUniformLocation(t, "iChannelTime[0]") || e.getUniformLocation(t, "iChannelTime"),
		iChannelResolution: e.getUniformLocation(t, "iChannelResolution[0]") || e.getUniformLocation(t, "iChannelResolution"),
		iChannel: [
			0,
			1,
			2,
			3
		].map((n) => e.getUniformLocation(t, `iChannel${n}`)),
		uColor: [
			0,
			1,
			2,
			3,
			4,
			5,
			6,
			7
		].map((n) => e.getUniformLocation(t, `uColor${n}`)),
		uParam: [
			0,
			1,
			2,
			3
		].map((n) => e.getUniformLocation(t, `uParam${n}`))
	};
}
var B = !1;
function V(e, t) {
	let n = T(t);
	if (n === "rgba8") return {
		requested: n,
		active: "rgba8",
		internal: e.RGBA8,
		format: e.RGBA,
		type: e.UNSIGNED_BYTE,
		filter: e.LINEAR,
		float: !1
	};
	if (!e.getExtension("EXT_color_buffer_float")) return B || (B = !0, console.warn(`[sonic-shader] buffer-format="${n}" indisponible (pas d'EXT_color_buffer_float) → rgba8`)), V(e, "rgba8");
	if (n === "rgba16f") return {
		requested: n,
		active: "rgba16f",
		internal: e.RGBA16F,
		format: e.RGBA,
		type: e.HALF_FLOAT,
		filter: e.LINEAR,
		float: !0
	};
	let r = !!e.getExtension("OES_texture_float_linear");
	return {
		requested: n,
		active: "rgba32f",
		internal: e.RGBA32F,
		format: e.RGBA,
		type: e.FLOAT,
		filter: r ? e.LINEAR : e.NEAREST,
		float: !0
	};
}
function Xe() {
	B = !1;
}
function H(e, t, n, r) {
	let i = r ?? {
		requested: "rgba8",
		active: "rgba8",
		internal: e.RGBA8,
		format: e.RGBA,
		type: e.UNSIGNED_BYTE,
		filter: e.LINEAR,
		float: !1
	}, a = e.createTexture();
	if (!a) throw Error("Unable to create texture");
	return e.bindTexture(e.TEXTURE_2D, a), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MIN_FILTER, i.filter), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MAG_FILTER, i.filter), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_S, e.CLAMP_TO_EDGE), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_T, e.CLAMP_TO_EDGE), e.texImage2D(e.TEXTURE_2D, 0, i.internal, t, n, 0, i.format, i.type, null), a;
}
function Ze(e, t) {
	let n = e.createFramebuffer();
	if (!n) throw Error("Unable to create framebuffer");
	e.bindFramebuffer(e.FRAMEBUFFER, n), e.framebufferTexture2D(e.FRAMEBUFFER, e.COLOR_ATTACHMENT0, e.TEXTURE_2D, t, 0);
	let r = e.checkFramebufferStatus(e.FRAMEBUFFER);
	if (r !== e.FRAMEBUFFER_COMPLETE) throw Error(`Incomplete framebuffer: ${r}`);
	return e.bindFramebuffer(e.FRAMEBUFFER, null), n;
}
function U(e, t, n, r) {
	let i = [H(e, t, n, r), H(e, t, n, r)];
	return {
		textures: i,
		framebuffers: [Ze(e, i[0]), Ze(e, i[1])],
		index: 0
	};
}
var Qe = 16777216;
function W(e, t) {
	for (let n of t.textures) e.deleteTexture(n);
	for (let n of t.framebuffers) e.deleteFramebuffer(n);
}
function $e(e, t) {
	let n = (e ?? "").trim();
	if (!n) {
		let e = (t ?? "").trim();
		return e.startsWith("#") ? {
			kind: "element",
			key: e
		} : p(e) ? {
			kind: "data",
			key: e
		} : e ? {
			kind: "url",
			url: e
		} : { kind: "none" };
	}
	if (n.startsWith("#")) return {
		kind: "element",
		key: n
	};
	if (p(n)) return {
		kind: "data",
		key: n
	};
	let r = n.toLowerCase();
	return r === "self" ? { kind: "self" } : r === "buffer-a" || r === "buffera" || r === "a" ? {
		kind: "buffer",
		buffer: "bufferA"
	} : r === "buffer-b" || r === "bufferb" || r === "b" ? {
		kind: "buffer",
		buffer: "bufferB"
	} : r === "buffer-c" || r === "bufferc" || r === "c" ? {
		kind: "buffer",
		buffer: "bufferC"
	} : r === "buffer-d" || r === "bufferd" || r === "d" ? {
		kind: "buffer",
		buffer: "bufferD"
	} : r === "none" || r === "null" ? { kind: "none" } : {
		kind: "url",
		url: n
	};
}
var G = class {
	constructor(e) {
		this.perfLabel = "", this.timerQueries = [], this.vao = null, this.vertexShader = null, this.programs = /* @__PURE__ */ new Map(), this.buffers = /* @__PURE__ */ new Map(), this.external = /* @__PURE__ */ new Map(), this.width = 0, this.height = 0, this.passChannels = /* @__PURE__ */ new Map(), this.activePasses = [], this.blackTexture = null, this.elementResolver = null;
		let t = e.getContext("webgl2", {
			antialias: !1,
			alpha: !0,
			premultipliedAlpha: !1,
			preserveDrawingBuffer: !0,
			powerPreference: "default"
		});
		if (!t || t.isContextLost()) throw Error("WebGL2 not available");
		this.canvas = e, this.gl = t, this.bufferFmt = V(t, "rgba8"), this.initGeometry(), this.blackTexture = H(t, 1, 1), t.bindTexture(t.TEXTURE_2D, this.blackTexture), t.texImage2D(t.TEXTURE_2D, 0, t.RGBA8, 1, 1, 0, t.RGBA, t.UNSIGNED_BYTE, new Uint8Array([
			0,
			0,
			0,
			255
		]));
	}
	get activeBufferFormat() {
		return this.bufferFmt.active;
	}
	setBufferFormat(e) {
		let t = V(this.gl, e);
		if (t.active === this.bufferFmt.active && t.filter === this.bufferFmt.filter) return this.bufferFmt = t, t.active;
		if (this.bufferFmt = t, this.width >= 1 && this.height >= 1) for (let e of Ve) {
			let t = this.buffers.get(e);
			t && W(this.gl, t), this.programs.has(e) ? this.buffers.set(e, U(this.gl, this.width, this.height, this.bufferFmt)) : this.buffers.delete(e);
		}
		return t.active;
	}
	get isLost() {
		return this.gl.isContextLost();
	}
	initGeometry() {
		let e = this.gl, t = e.createVertexArray();
		if (!t) throw Error("Unable to create VAO");
		this.vao = t, e.bindVertexArray(t);
		let n = e.createBuffer();
		e.bindBuffer(e.ARRAY_BUFFER, n), e.bufferData(e.ARRAY_BUFFER, new Float32Array([
			-1,
			-1,
			3,
			-1,
			-1,
			3
		]), e.STATIC_DRAW), e.enableVertexAttribArray(0), e.vertexAttribPointer(0, 2, e.FLOAT, !1, 0, 0), e.bindVertexArray(null);
	}
	get maxSide() {
		let e = this.gl, t = e.getParameter(e.MAX_VIEWPORT_DIMS), n = [
			e.getParameter(e.MAX_TEXTURE_SIZE),
			e.getParameter(e.MAX_RENDERBUFFER_SIZE),
			t?.[0],
			t?.[1]
		].map(Number).filter((e) => Number.isFinite(e) && e > 0);
		return Math.min(8192, ...n);
	}
	fitSize(e, t) {
		let n = Math.max(1, Math.floor(e)), r = Math.max(1, Math.floor(t)), i = this.maxSide, a = Math.min(1, i / n, i / r, Math.sqrt(Qe / (n * r)));
		return a < 1 && (n = Math.max(1, Math.floor(n * a)), r = Math.max(1, Math.floor(r * a))), [n, r];
	}
	resize(e, t) {
		let [n, r] = this.fitSize(e, t);
		if (n !== this.width || r !== this.height) {
			this.width = n, this.height = r, this.canvas.width = n, this.canvas.height = r;
			for (let e of Ve) {
				let t = this.buffers.get(e);
				t && W(this.gl, t), this.programs.has(e) && this.buffers.set(e, U(this.gl, n, r, this.bufferFmt));
			}
		}
	}
	setSources(e, t) {
		this.finishSources(this.startSources(e), t);
	}
	async setSourcesAsync(e, t, n) {
		let r = this.startSources(e), i = this.gl.getExtension("KHR_parallel_shader_compile");
		if (i) {
			let e = () => this.gl.isContextLost() || r.passes.every((e) => this.gl.getProgramParameter(e.program, i.COMPLETION_STATUS_KHR)), t = performance.now();
			for (; !e() && performance.now() - t < 2e4 && (await new Promise((e) => setTimeout(e, 16)), !n?.aborted););
		}
		if (n?.aborted) {
			for (let e of r.passes) this.gl.deleteShader(e.fs), this.gl.deleteProgram(e.program);
			this.gl.deleteShader(r.vs);
		} else this.finishSources(r, t);
	}
	startSources(e) {
		if (this.gl.isContextLost()) throw Error("WebGL context lost");
		let t = Ge(this.gl, this.gl.VERTEX_SHADER, be, "vertex"), n = [];
		for (let r of Be) {
			let i = r === "image" ? e.image : e[r];
			if (!i?.trim()) continue;
			let a = Ge(this.gl, this.gl.FRAGMENT_SHADER, Se(e.common || "", i, this.bufferFmt.float), r);
			n.push({
				pass: r,
				fs: a,
				program: qe(this.gl, t, a)
			});
		}
		return {
			vs: t,
			passes: n
		};
	}
	finishSources(e, t) {
		if (this.gl.isContextLost()) throw Error("WebGL context lost");
		this.disposePrograms(), this.passChannels = t, this.activePasses = [];
		try {
			Ke(this.gl, e.vs, "vertex");
		} catch (t) {
			for (let t of e.passes) this.gl.deleteShader(t.fs), this.gl.deleteProgram(t.program);
			throw t;
		}
		this.vertexShader = e.vs;
		let n = [];
		for (let { pass: t, fs: r, program: i } of e.passes) {
			try {
				try {
					Ke(this.gl, r, t);
				} catch (e) {
					throw this.gl.deleteProgram(i), e;
				}
				try {
					Je(this.gl, i, t);
				} finally {
					this.gl.deleteShader(r);
				}
			} catch (e) {
				if (!(e instanceof j)) throw e;
				n.push({
					err: e,
					pass: t
				});
				continue;
			}
			if (this.programs.set(t, {
				program: i,
				uniforms: Ye(this.gl, i)
			}), this.activePasses.push(t), t !== "image" && this.width > 0) {
				let e = this.buffers.get(t);
				e && W(this.gl, e), this.buffers.set(t, U(this.gl, this.width, this.height, this.bufferFmt));
			}
		}
		if (n.length) {
			let e = n[0].err;
			throw e.passErrors = n.map(({ err: e, pass: t }) => ({
				pass: t,
				kind: e.pass === "link" ? "link" : "compile",
				message: e.message,
				infoLog: e.infoLog
			})), e;
		}
		if (!this.programs.has("image")) throw new j("image pass is required", "image", "Missing image shader source");
	}
	getActivePasses() {
		return [...this.activePasses];
	}
	setPassChannels(e) {
		if (this.gl.isContextLost()) throw Error("WebGL context lost");
		this.passChannels = e;
	}
	async ensureTextures(e) {
		let t = [...new Set(e.filter(Boolean))];
		await Promise.all(t.map((e) => this.loadTexture(e)));
	}
	ensureElementTexture(e) {
		if (this.external.has(e)) return;
		let t = this.gl, n = t.createTexture();
		n && (t.bindTexture(t.TEXTURE_2D, n), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MIN_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MAG_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE), t.texImage2D(t.TEXTURE_2D, 0, t.RGBA8, 1, 1, 0, t.RGBA, t.UNSIGNED_BYTE, new Uint8Array([
			0,
			0,
			0,
			255
		])), this.external.set(e, {
			texture: n,
			width: 1,
			height: 1,
			url: e,
			lastSeq: 0
		}));
	}
	updateElementTextures(e) {
		let t = this.gl;
		for (let [n, r] of this.external) {
			let i = r.video ?? r.source ?? null;
			n.startsWith("#") && e && (i = e(n), r.source = i), typeof HTMLVideoElement < "u" && i instanceof HTMLVideoElement && (r.video = i);
			let a = He(i, r.lastSeq, r.lastSrc);
			if (!a.upload || !a.texSource) continue;
			let o = We(a.texSource);
			t.bindTexture(t.TEXTURE_2D, r.texture), t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL, 1), r.width === o.width && r.height === o.height && r.lastSeq > 0 ? t.texSubImage2D(t.TEXTURE_2D, 0, 0, 0, t.RGBA, t.UNSIGNED_BYTE, a.texSource) : (t.texImage2D(t.TEXTURE_2D, 0, t.RGBA8, t.RGBA, t.UNSIGNED_BYTE, a.texSource), r.width = o.width, r.height = o.height), t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL, 0), r.lastSeq = v(i) ? i.frameSeq : (r.lastSeq || 0) + 1, a.nextSrc !== void 0 && (r.lastSrc = a.nextSrc);
		}
	}
	liveSources() {
		let e = [], t = !1;
		for (let [n, r] of this.external) r.video && (t = !0), n.startsWith("#") && e.push(n);
		return {
			keys: e,
			video: t
		};
	}
	updateVideoTextures() {
		this.updateElementTextures();
	}
	setVideosPlaying(e) {
		for (let t of this.external.values()) {
			let n = t.video || (typeof HTMLVideoElement < "u" && t.source instanceof HTMLVideoElement ? t.source : null);
			n && (e ? n.play().catch(() => {}) : n.pause());
		}
	}
	setDataTexture(e, t) {
		let n = this.gl, r = this.external.get(e);
		if (!r) {
			let t = n.createTexture();
			if (!t) return;
			n.bindTexture(n.TEXTURE_2D, t), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MIN_FILTER, n.NEAREST), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MAG_FILTER, n.NEAREST), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_S, n.CLAMP_TO_EDGE), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_T, n.CLAMP_TO_EDGE), r = {
				texture: t,
				width: 0,
				height: 0,
				url: e,
				lastSeq: 0
			}, this.external.set(e, r);
		}
		let { width: i, height: a, bytes: o } = t, s = i * 4, c = new Uint8Array(o.length);
		for (let e = 0; e < a; e++) c.set(o.subarray(e * s, (e + 1) * s), (a - 1 - e) * s);
		n.bindTexture(n.TEXTURE_2D, r.texture), n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL, 0), n.pixelStorei(n.UNPACK_ALIGNMENT, 1), r.width === i && r.height === a ? n.texSubImage2D(n.TEXTURE_2D, 0, 0, 0, i, a, n.RGBA, n.UNSIGNED_BYTE, c) : n.texImage2D(n.TEXTURE_2D, 0, n.RGBA8, i, a, 0, n.RGBA, n.UNSIGNED_BYTE, c), n.pixelStorei(n.UNPACK_ALIGNMENT, 4), r.width = i, r.height = a, r.lastSeq += 1;
	}
	getTextureSize(e) {
		let t = this.external.get(e);
		return !t || t.width < 1 || t.height < 1 ? null : {
			width: t.width,
			height: t.height
		};
	}
	loadTexture(e) {
		return this.external.get(e) ? Promise.resolve() : Ue(e) ? this.loadVideoTexture(e) : new Promise((t, n) => {
			let r = new Image();
			r.crossOrigin = "anonymous", r.onload = () => {
				let i = this.gl, a = i.createTexture();
				a ? (i.bindTexture(i.TEXTURE_2D, a), i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, 1), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MIN_FILTER, i.LINEAR), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MAG_FILTER, i.LINEAR), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_S, i.CLAMP_TO_EDGE), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_T, i.CLAMP_TO_EDGE), i.texImage2D(i.TEXTURE_2D, 0, i.RGBA8, i.RGBA, i.UNSIGNED_BYTE, r), i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, 0), this.external.set(e, {
					texture: a,
					width: r.naturalWidth || r.width,
					height: r.naturalHeight || r.height,
					url: e,
					lastSeq: 0
				}), t()) : n(/* @__PURE__ */ Error("Unable to create texture"));
			}, r.onerror = () => n(/* @__PURE__ */ Error(`Failed to load texture: ${e}`)), r.src = e;
		});
	}
	loadVideoTexture(e) {
		return new Promise((t, n) => {
			let r = document.createElement("video");
			r.crossOrigin = "anonymous", r.muted = !0, r.loop = !0, r.playsInline = !0, r.preload = "auto";
			let i = !1;
			r.addEventListener("loadeddata", () => {
				if (i || !r.videoWidth) return;
				i = !0;
				let a = this.gl, o = a.createTexture();
				o ? (a.bindTexture(a.TEXTURE_2D, o), a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL, 1), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_MIN_FILTER, a.LINEAR), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_MAG_FILTER, a.LINEAR), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_WRAP_S, a.CLAMP_TO_EDGE), a.texParameteri(a.TEXTURE_2D, a.TEXTURE_WRAP_T, a.CLAMP_TO_EDGE), a.texImage2D(a.TEXTURE_2D, 0, a.RGBA8, a.RGBA, a.UNSIGNED_BYTE, r), a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL, 0), this.external.set(e, {
					texture: o,
					width: r.videoWidth,
					height: r.videoHeight,
					url: e,
					video: r,
					lastSeq: 0
				}), r.play().catch(() => {}), t()) : n(/* @__PURE__ */ Error("Unable to create texture"));
			}), r.addEventListener("error", () => {
				i || (i = !0, n(/* @__PURE__ */ Error(`Failed to load video: ${e}`)));
			}), r.src = e, r.load();
		});
	}
	resolveChannel(e, t) {
		let n = {
			texture: this.blackTexture,
			width: 1,
			height: 1
		};
		if (t.kind === "none") return n;
		if (t.kind === "url" || t.kind === "element" || t.kind === "data") {
			let e = t.kind === "url" ? t.url : t.key, r = this.external.get(e);
			return r ? {
				texture: r.texture,
				width: r.width,
				height: r.height
			} : n;
		}
		let r = t.kind === "self" ? e === "image" ? null : e : t.buffer;
		if (!r) return n;
		let i = this.buffers.get(r);
		return i ? {
			texture: i.textures[i.index],
			width: this.width,
			height: this.height
		} : n;
	}
	bindChannels(e, t) {
		let n = this.gl, r = this.passChannels.get(e) || [
			{ kind: "none" },
			{ kind: "none" },
			{ kind: "none" },
			{ kind: "none" }
		], i = [];
		for (let a = 0; a < 4; a++) {
			let o = this.resolveChannel(e, r[a]);
			n.activeTexture(n.TEXTURE0 + a), n.bindTexture(n.TEXTURE_2D, o.texture), t.iChannel[a] && n.uniform1i(t.iChannel[a], a), i.push(o.width, o.height, 1);
		}
		t.iChannelResolution && n.uniform3fv(t.iChannelResolution, i), t.iChannelTime && n.uniform1fv(t.iChannelTime, [
			0,
			0,
			0,
			0
		]);
	}
	setCommonUniforms(e, t) {
		let n = this.gl, r = this.width, i = this.height;
		if (e.iResolution && n.uniform3f(e.iResolution, r, i, 1), e.iTime && n.uniform1f(e.iTime, t.time), e.iTimeDelta && n.uniform1f(e.iTimeDelta, t.timeDelta), e.iFrameRate && n.uniform1f(e.iFrameRate, t.timeDelta > 0 ? 1 / t.timeDelta : 60), e.iFrame && n.uniform1i(e.iFrame, t.frame), e.iMouse && n.uniform4f(e.iMouse, t.mouse[0], t.mouse[1], t.mouse[2], t.mouse[3]), e.iDate) {
			let t = /* @__PURE__ */ new Date();
			n.uniform4f(e.iDate, t.getFullYear(), t.getMonth(), t.getDate(), t.getHours() * 3600 + t.getMinutes() * 60 + t.getSeconds() + t.getMilliseconds() * .001);
		}
		e.iSampleRate && n.uniform1f(e.iSampleRate, 44100);
		for (let r = 0; r < 4; r++) e.uParam[r] && n.uniform1f(e.uParam[r], t.params[r]);
		if (t.colors) {
			let r = t.colors;
			for (let t = 0; t < 8; t++) {
				let i = e.uColor?.[t];
				i && n.uniform4f(i, r[t * 4], r[t * 4 + 1], r[t * 4 + 2], r[t * 4 + 3]);
			}
		}
	}
	setElementResolver(e) {
		this.elementResolver = e;
	}
	render(e) {
		let t = this.gl;
		if (!this.vao || this.width < 1 || this.height < 1) return;
		let n = this.perfLabel ? this.timer() : null;
		this.updateElementTextures(this.elementResolver ?? void 0), t.bindVertexArray(this.vao), t.viewport(0, 0, this.width, this.height), t.disable(t.DEPTH_TEST), t.disable(t.BLEND);
		for (let r of this.activePasses) {
			if (r === "image") continue;
			let i = this.programs.get(r), a = this.buffers.get(r);
			if (!i || !a) continue;
			let o = 1 - a.index;
			t.bindFramebuffer(t.FRAMEBUFFER, a.framebuffers[o]), t.viewport(0, 0, this.width, this.height), t.useProgram(i.program), this.setCommonUniforms(i.uniforms, e), this.bindChannels(r, i.uniforms), this.timed(n, r, () => t.drawArrays(t.TRIANGLES, 0, 3)), a.index = o;
		}
		let r = this.programs.get("image");
		r && (t.bindFramebuffer(t.FRAMEBUFFER, null), t.viewport(0, 0, this.width, this.height), t.useProgram(r.program), this.setCommonUniforms(r.uniforms, e), this.bindChannels("image", r.uniforms), this.timed(n, "image", () => t.drawArrays(t.TRIANGLES, 0, 3)), t.bindVertexArray(null));
	}
	timer() {
		let e = this.gl;
		this.timerExt === void 0 && (this.timerExt = e.getExtension("EXT_disjoint_timer_query_webgl2") ?? null);
		let t = this.timerExt;
		if (!t) return null;
		let n = e.getParameter(t.GPU_DISJOINT_EXT);
		return this.timerQueries = this.timerQueries.filter(({ q: t, name: r }) => !e.getQueryParameter(t, e.QUERY_RESULT_AVAILABLE) || (n || ze(r, e.getQueryParameter(t, e.QUERY_RESULT) / 1e6), e.deleteQuery(t), !1)), t;
	}
	timed(e, t, n) {
		let r = e && this.timerQueries.length < 32 ? this.gl.createQuery() : null;
		!e || !r ? n() : (this.gl.beginQuery(e.TIME_ELAPSED_EXT, r), n(), this.gl.endQuery(e.TIME_ELAPSED_EXT), this.timerQueries.push({
			q: r,
			name: `${this.perfLabel}:${t}`
		}));
	}
	readRect(e, t, n, r) {
		return this.readFramebufferRect(null, e, t, n, r);
	}
	readBufferRect(e, t, n, r, i) {
		if (e === "image") return this.readRect(t, n, r, i);
		let a = this.buffers.get(e);
		return a ? this.readFramebufferRect(a.framebuffers[a.index], t, n, r, i, this.bufferFmt.float) : null;
	}
	readPixel(e, t) {
		let n = this.readRect(Math.floor(e), Math.floor(t), 1, 1);
		return !n || n.data.length < 4 ? [
			0,
			0,
			0,
			0
		] : [
			n.data[0],
			n.data[1],
			n.data[2],
			n.data[3]
		];
	}
	readFramebufferRect(e, t, n, r, i, a = !1) {
		let o = this.gl;
		if (o.isContextLost() || this.width < 1 || this.height < 1) return null;
		let s = Math.floor(t), c = Math.floor(n), l = Math.floor(r), u = Math.floor(i);
		if (l < 1 || u < 1 || (s < 0 && (l += s, s = 0), c < 0 && (u += c, c = 0), s + l > this.width && (l = this.width - s), c + u > this.height && (u = this.height - c), l < 1 || u < 1)) return null;
		o.bindFramebuffer(o.FRAMEBUFFER, e);
		let d;
		return a ? (d = new Float32Array(l * u * 4), o.readPixels(s, c, l, u, o.RGBA, o.FLOAT, d)) : (d = new Uint8Array(l * u * 4), o.readPixels(s, c, l, u, o.RGBA, o.UNSIGNED_BYTE, d)), o.bindFramebuffer(o.FRAMEBUFFER, null), {
			x: s,
			y: c,
			width: l,
			height: u,
			data: d
		};
	}
	get size() {
		return {
			width: this.width,
			height: this.height
		};
	}
	disposePrograms() {
		for (let e of this.programs.values()) this.gl.deleteProgram(e.program);
		this.programs.clear(), this.activePasses = [], this.vertexShader &&= (this.gl.deleteShader(this.vertexShader), null);
	}
	dispose(e = !0) {
		for (let { q: e } of this.timerQueries) this.gl.deleteQuery(e);
		if (this.timerQueries = [], this.gl.isContextLost()) this.programs.clear(), this.buffers.clear(), this.external.clear(), this.blackTexture = null, this.vao = null, this.vertexShader = null;
		else {
			this.disposePrograms();
			for (let e of this.buffers.values()) W(this.gl, e);
			this.buffers.clear();
			for (let e of this.external.values()) e.video && (e.video.pause(), e.video.removeAttribute("src"), e.video.load()), this.gl.deleteTexture(e.texture);
			this.external.clear(), this.blackTexture &&= (this.gl.deleteTexture(this.blackTexture), null), this.vao &&= (this.gl.deleteVertexArray(this.vao), null), e && this.gl.getExtension("WEBGL_lose_context")?.loseContext();
		}
	}
};
// src/shared/dp-path.ts
function K(e) {
	return e.includes(".") ? s(e) : c.get(e);
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function q(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/shader/shader.ts
var et = "sonic-shader", tt = 128, nt = [
	"image",
	"bufferA",
	"bufferB",
	"bufferC",
	"bufferD",
	"common",
	"bufferFormat"
], rt = [
	"channel0",
	"channel1",
	"channel2",
	"channel3",
	"imageCh0",
	"imageCh1",
	"imageCh2",
	"imageCh3",
	"bufferACh0",
	"bufferACh1",
	"bufferACh2",
	"bufferACh3",
	"bufferBCh0",
	"bufferBCh1",
	"bufferBCh2",
	"bufferBCh3",
	"bufferCCh0",
	"bufferCCh1",
	"bufferCCh2",
	"bufferCCh3",
	"bufferDCh0",
	"bufferDCh1",
	"bufferDCh2",
	"bufferDCh3"
], it = [
	"time",
	"frame",
	"mouseX",
	"mouseY",
	"hovering"
], at = [
	"param0",
	"param1",
	"param2",
	"param3"
], J = [
	"channel0",
	"channel1",
	"channel2",
	"channel3",
	"imageCh0",
	"imageCh1",
	"imageCh2",
	"imageCh3",
	"bufferACh0",
	"bufferACh1",
	"bufferACh2",
	"bufferACh3",
	"bufferBCh0",
	"bufferBCh1",
	"bufferBCh2",
	"bufferBCh3",
	"bufferCCh0",
	"bufferCCh1",
	"bufferCCh2",
	"bufferCCh3",
	"bufferDCh0",
	"bufferDCh1",
	"bufferDCh2",
	"bufferDCh3"
], ot = [
	"sampleR",
	"sampleG",
	"sampleB",
	"sampleA",
	"sampleLuma"
], st = [
	"extracts",
	"extractCount",
	"extractSeq"
];
function ct() {
	return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function Y(e, t) {
	if (typeof e == "number" && Number.isFinite(e)) return e;
	if (typeof e == "string" && e.trim() !== "") {
		let t = Number(e);
		if (Number.isFinite(t)) return t;
	}
	return t;
}
function lt(e) {
	if (e === null || e === "") return "";
	if (typeof e == "string") return e.trim();
	let t = C(e);
	if (t) return t;
	if (e && typeof e == "object") {
		let t = e.element;
		return x(t) || void 0;
	}
	return "";
}
function ut(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (!n || typeof n != "object") continue;
		let e = n, r = Y(e.x, NaN), i = Y(e.y, NaN);
		if (!Number.isFinite(r) || !Number.isFinite(i)) continue;
		let a = {
			x: r,
			y: i,
			source: "manual"
		};
		typeof e.id == "string" && e.id && (a.id = e.id), "w" in e && (a.w = Y(e.w, 0)), "h" in e && (a.h = Y(e.h, 0)), "patch" in e && (a.patch = Y(e.patch, 16)), t.push(a);
	}
	return t;
}
var X = 4;
async function dt(e, t, n) {
	if (typeof document > "u" || t < 1 || n < 1) return null;
	try {
		let r = document.createElement("canvas");
		r.width = t, r.height = n;
		let i = r.getContext("2d");
		if (!i) return null;
		let a = i.createImageData(t, n), o = a.data;
		for (let r = 0; r < n; r++) {
			let i = (n - 1 - r) * t * X, a = r * t * X;
			for (let n = 0; n < t * X; n++) o[a + n] = e[i + n];
		}
		i.putImageData(a, 0, 0);
		let s = await new Promise((e) => {
			try {
				r.toBlob((t) => e(t), "image/png");
			} catch {
				e(null);
			}
		});
		return s ? URL.createObjectURL(s) : r.toDataURL("image/png") || null;
	} catch {
		return null;
	}
}
function Z(e, t) {
	for (let n = e; n >= 1 && n > e - 64; n--) {
		let e = n / t * 64;
		if (Math.abs(e - Math.round(e)) < 1e-6) return n;
	}
	return e;
}
function ft(e, t, n) {
	let r = (e) => (Math.round(e * n) - e * n) / n, i = r(e), a = r(t);
	return Math.abs(i) < 1e-4 && Math.abs(a) < 1e-4 ? "" : `translate(${i.toFixed(4)}px, ${a.toFixed(4)}px)`;
}
function pt(e) {
	let t = /^\s*(\d+)\s*[x×]\s*(\d+)\s*$/i.exec(e || "");
	if (!t) return null;
	let n = (e) => Math.round(Math.min(8192, Math.max(16, e)));
	return [n(Number(t[1])), n(Number(t[2]))];
}
function Q(e, t) {
	e.blobUrl = t, e.url = t;
}
var $ = class extends e {
	constructor(...e) {
		super(...e), this.image = "", this.bufferA = "", this.bufferB = "", this.bufferC = "", this.bufferD = "", this.common = "", this.channel0 = "", this.channel1 = "", this.channel2 = "", this.channel3 = "", this.imageCh0 = "", this.imageCh1 = "", this.imageCh2 = "", this.imageCh3 = "", this.bufferACh0 = "", this.bufferACh1 = "", this.bufferACh2 = "", this.bufferACh3 = "", this.bufferBCh0 = "", this.bufferBCh1 = "", this.bufferBCh2 = "", this.bufferBCh3 = "", this.bufferCCh0 = "", this.bufferCCh1 = "", this.bufferCCh2 = "", this.bufferCCh3 = "", this.bufferDCh0 = "", this.bufferDCh1 = "", this.bufferDCh2 = "", this.bufferDCh3 = "", this.play = !0, this.playOnHover = !1, this.mouse = !0, this.mouseMode = "direct", this.mouseSpeed = 8, this.hoverParam = "", this.hoverSpeed = 10, this.releaseOffscreen = "auto", this.dprMax = 2, this.maxFps = 0, this.renderSize = "", this.control = "", this.readRegionSpec = "", this.bufferFormat = "rgba8", this.activeBufferFormat = "rgba8", this.colors = "", this.param0 = 0, this.param1 = 0, this.param2 = 0, this.param3 = 0, this.dataProvider = "", this.outDataProvider = "", this.params = "", this.sample = !1, this.outInterval = 80, this.extract = !1, this.extractInterval = 0, this.extractSource = "image", this.extractMask = "none", this.extractThreshold = .5, this.extractMax = 8, this.extractPatch = 16, this.extractBitmaps = !1, this.extractDataProvider = "", this.aspectRatio = "", this.errorMessage = "", this.stateValue = {
			...Ne,
			errors: [],
			passes: []
		}, this.lastStateJson = "", this.live = {}, this.liveInvalidKey = "", this.unsubParams = null, this.liveRebuildTimer = null, this.runtime = null, this.raf = 0, this.startTime = 0, this.lastTime = 0, this.frame = 0, this.frameSeq = 0, this.mouseVec = [
			0,
			0,
			0,
			0
		], this.mouseTarget = [0, 0], this.mouseFollow = [0, 0], this.mouseHasPointer = !1, this.pointerDown = !1, this.hovering = !1, this.hoverGoal = 0, this.hoverMix = 0, this.leaveRaf = 0, this.outEventListeners = 0, this.extractEventListeners = 0, this.releasing = !1, this.inView = !0, this.resizeObserver = null, this.devBox = null, this.devObserver = null, this.intersectionObserver = null, this.rebuildToken = 0, this.rebindToken = 0, this.frameConsumers = new oe(), this.ready = !1, this.formPublisher = null, this.outPublisher = null, this.extractPublisher = null, this.lastOutAt = 0, this.lastExtractAt = 0, this.manualRois = [], this.lastBlobUrls = [], this.pendingRevokeUrls = [], this.extractRunning = !1, this.extractSeq = 0, this.channelUnsubs = [], this.dataTextures = /* @__PURE__ */ new Map(), this.dataSeq = 0, this.onFormMutation = () => {
			let e = { ...this.formPublisher?.get() ?? {} }, t = this.formPublisher;
			if (t) for (let n of J) {
				let r = t[n], i = typeof r?.get == "function" ? r.get() : void 0;
				(typeof i == "string" ? i.trim() !== "" : i && typeof i == "object" && Object.keys(i).length > 0) && (e[n] = i);
			}
			this.applyFormParams(e);
		}, this.onContextLost = (e) => {
			e.preventDefault(), this.releasing || (this.rebuildToken++, this.rebindToken++, this.stopLoop(), this.ready = !1, this.runtime = null, this.publishState({
				status: "idle",
				error: null,
				errors: [],
				passes: [],
				playing: !1
			}), clearTimeout(this.recoverTimer), this.recoverTimer = window.setTimeout(() => this.recover(), 1500));
		}, this.onContextRestored = () => {
			clearTimeout(this.recoverTimer), this.recoverTries = 0, !this.releasing && this.inView && this.ensureRuntime();
		}, this.recoverTimer = 0, this.recoverTries = 0, this.renderedSize = "", this.controlUnsub = null, this.saveTrigger = new fe(), this.readTrigger = new fe(), this.readSeq = 0, this.lastUrl = null, this.loop = () => {
			if (this.raf = requestAnimationFrame(this.loop), this.renderSize.trim().toLowerCase() === "channel0") {
				let e = this.fixedRenderSize();
				e && e.join("x") !== this.renderedSize && (this.syncSize(), this.applyAspectRatio());
			}
			if (this.staticKeys) {
				let e = this.frameSig(this.staticKeys);
				e !== this.lastFrameSig && (this.lastFrameSig = e, this.drawFrame(performance.now()));
			} else {
				let e = performance.now(), t = this.live.maxFps ?? this.maxFps;
				(!(t > 0) || e - this.lastCapDraw >= 1e3 / t - 3) && (this.lastCapDraw = e, this.drawFrame(e));
			}
			this.effPlayOnHover && !this.hovering && this.hoverSettled() && (this.stopLoop(), this.runtime?.setVideosPlaying(!1), this.notePlaying(!1));
		}, this.staticKeys = null, this.lastCapDraw = 0, this.lastFrameSig = "", this.colorSig = "", this.colorCheckedAt = -Infinity, this.onPointerMove = (e) => {
			if (!this.effMouse) return;
			let { x: t, y: n } = this.localPointer(e);
			this.setPointerTarget(t, n), this.pointerDown && (this.mouseVec[2] = t, this.mouseVec[3] = n);
		}, this.onPointerDown = (e) => {
			if (!this.effMouse) return;
			this.pointerDown = !0, this.setPointerCapture?.(e.pointerId);
			let { x: t, y: n } = this.localPointer(e);
			this.setPointerTarget(t, n, !0), this.mouseVec[2] = t, this.mouseVec[3] = n;
		}, this.onPointerUp = (e) => {
			if (!this.effMouse) return;
			this.pointerDown = !1;
			let { x: t, y: n } = this.localPointer(e);
			this.setPointerTarget(t, n), this.mouseVec[2] = -Math.abs(this.mouseVec[2]), this.mouseVec[3] = -Math.abs(this.mouseVec[3]);
		}, this.onPointerEnter = () => {
			this.leaveRaf &&= (cancelAnimationFrame(this.leaveRaf), 0), this.hovering = !0, this.hoverGoal = 1, this.syncPlayback();
		}, this.onPointerLeave = () => {
			this.leaveRaf && cancelAnimationFrame(this.leaveRaf), this.leaveRaf = requestAnimationFrame(() => {
				this.leaveRaf = 0, this.isConnected && !this.matches(":hover") && (this.hovering = !1, this.hoverGoal = 0, this.pointerDown = !1, this.syncPlayback());
			});
		};
	}
	static {
		this.styles = t`
    :host {
      display: block;
      position: relative;
      width: 100%;
      max-width: 100%;
      height: auto;
      aspect-ratio: var(--sonic-shader-ar, 16 / 9);
      overflow: hidden;
      background: #0a0a0a;
      color: #f87171;
      font: 12px/1.4 ui-monospace, monospace;
    }
    canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      touch-action: none;
    }
    .color-probe {
      display: none;
    }
    .err {
      position: absolute;
      inset: 0;
      z-index: 1;
      padding: 0.75rem;
      background: rgba(0, 0, 0, 0.85);
      white-space: pre-wrap;
      overflow: auto;
    }
  `;
	}
	setDataChannel(e, t) {
		let n = te + e, r = this.dataTextures.get(n);
		r && ee(r, t) && this[e] === n || (this.dataTextures.set(n, t), this.dataSeq++, this.runtime && !this.runtime.isLost && this.runtime.setDataTexture(n, t), this[e] !== n && (this[e] = n));
	}
	uploadDataTextures(e) {
		if (this.runtime && !this.runtime.isLost) for (let t of e.values()) for (let e of t) {
			if (e.kind !== "data") continue;
			let t = this.dataTextures.get(e.key);
			t && this.runtime.setDataTexture(e.key, t);
		}
	}
	connectedCallback() {
		super.connectedCallback(), this.control && this.hasUpdated && this.listenControl(), this.addEventListener("pointermove", this.onPointerMove), this.addEventListener("pointerdown", this.onPointerDown), this.addEventListener("pointerup", this.onPointerUp), this.addEventListener("pointerleave", this.onPointerLeave), this.addEventListener("pointerenter", this.onPointerEnter), this.bindFormProvider(), this.bindOutPublisher(), this.bindExtractPublisher(), this.listenParams(), this.lastStateJson = "", this.publishState({});
	}
	addEventListener(e, t, n) {
		e === "out" && t && this.outEventListeners++, e === "extract" && t && this.extractEventListeners++, super.addEventListener(e, t, n);
	}
	removeEventListener(e, t, n) {
		e === "out" && t && (this.outEventListeners = Math.max(0, this.outEventListeners - 1)), e === "extract" && t && (this.extractEventListeners = Math.max(0, this.extractEventListeners - 1)), super.removeEventListener(e, t, n);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.recoverTimer), this.controlUnsub?.(), this.controlUnsub = null, this.removeEventListener("pointermove", this.onPointerMove), this.removeEventListener("pointerdown", this.onPointerDown), this.removeEventListener("pointerup", this.onPointerUp), this.removeEventListener("pointerleave", this.onPointerLeave), this.removeEventListener("pointerenter", this.onPointerEnter), this.leaveRaf &&= (cancelAnimationFrame(this.leaveRaf), 0), this.unbindFormProvider(), this.unsubParams?.(), this.unsubParams = null, this.liveRebuildTimer && clearTimeout(this.liveRebuildTimer), this.liveRebuildTimer = null, this.unbindContextEvents(), this.revokeBlobUrls();
		for (let e of this.pendingRevokeUrls) try {
			URL.revokeObjectURL(e);
		} catch {}
		this.pendingRevokeUrls = [], this.stopLoop(), this.frameConsumers.clear(), this.resizeObserver?.disconnect(), this.devObserver?.disconnect(), this.devObserver = null, this.devBox = null, this.intersectionObserver?.disconnect(), this.rebuildToken++, this.rebindToken++, this.ready = !1, this.releasing = !0, this.runtime?.dispose(!0), this.runtime = null, this.outPublisher = null, this.releasing = !1;
	}
	firstUpdated() {
		this.resizeObserver = new ResizeObserver(() => this.syncSize()), this.resizeObserver.observe(this), this.intersectionObserver = new IntersectionObserver((e) => {
			this.inView = e.some((e) => e.isIntersecting), this.syncVisibility();
		}, { threshold: 0 }), this.intersectionObserver.observe(this), this.bindFormProvider(), this.bindOutPublisher(), this.bindExtractPublisher(), requestAnimationFrame(() => {
			(this.inView || !this.wantsReleaseOffscreen()) && this.ensureRuntime();
		});
	}
	updated(e) {
		if (e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), (e.has("dataProvider") || e.has("outDataProvider")) && this.isConnected && (this.bindOutPublisher(), this.lastStateJson = "", this.publishState({})), e.has("control") && this.listenControl(), e.has("colors") && this.refreshColors(performance.now(), !0), !this.runtime) return;
		let t = nt.some((t) => e.has(t)), n = rt.some((t) => e.has(t));
		t ? this.rebuild() : n && this.rebindChannels(), (e.has("play") || e.has("playOnHover")) && this.syncPlayback(), (e.has("dprMax") || e.has("renderSize") || e.has("channel0") && this.renderSize.trim().toLowerCase() === "channel0") && this.syncSize(), (e.has("releaseOffscreen") || n) && this.syncVisibility(), (e.has("dataProvider") || e.has("outDataProvider") || e.has("extractDataProvider")) && (this.bindFormProvider(), this.bindOutPublisher(), this.bindExtractPublisher()), e.has("aspectRatio") && this.applyAspectRatio();
	}
	applyAspectRatio(e) {
		let t = this.aspectRatio.trim();
		if (t) {
			this.style.setProperty("--sonic-shader-ar", t.includes("/") ? t : t.replace(":", " / "));
			return;
		}
		let n = typeof this.channel0 == "string" ? this.channel0.trim() : "";
		if (!e && n.startsWith("#")) {
			let e = this.lookupElement(n), t = e && v(e) ? e.getFrameCanvas() : null;
			t && t.width > 0 && t.height > 0 ? this.style.setProperty("--sonic-shader-ar", `${t.width} / ${t.height}`) : this.style.removeProperty("--sonic-shader-ar");
			return;
		}
		let r = e || this.channel0, i = r && !p(r) ? this.runtime?.getTextureSize(r) : null;
		i ? this.style.setProperty("--sonic-shader-ar", `${i.width} / ${i.height}`) : this.style.removeProperty("--sonic-shader-ar");
	}
	resolveFormProviderId() {
		let e = this.dataProvider?.trim();
		if (e) return e;
		let t = (e) => {
			let t = o.getAncestorAttributeValue(this, e) || "";
			return t.startsWith("__subscriber__") ? "" : t;
		};
		return t("dataProvider") || t("formDataProvider");
	}
	unbindFormProvider() {
		this.formPublisher &&= (this.formPublisher.offInternalMutation(this.onFormMutation), null);
		for (let e of this.channelUnsubs) e();
		this.channelUnsubs = [];
	}
	bindChannelPublishers() {
		let e = this.formPublisher;
		if (!e) return;
		let t = !1, n = () => {
			t || (t = !0, queueMicrotask(() => {
				t = !1, this.onFormMutation();
			}));
		};
		for (let t of J) {
			let r = e[t];
			r && typeof r.onAssign == "function" && typeof r.offAssign == "function" && (r.onAssign(n, !1), this.channelUnsubs.push(() => r.offAssign?.(n)));
		}
	}
	bindFormProvider() {
		this.unbindFormProvider();
		let e = this.resolveFormProviderId();
		e && (this.formPublisher = K(e), this.formPublisher.onInternalMutation(this.onFormMutation), this.bindChannelPublishers(), this.onFormMutation());
	}
	resolveOutProviderId() {
		return this.outDataProvider?.trim() || this.resolveFormProviderId();
	}
	bindOutPublisher() {
		let e = this.resolveOutProviderId();
		this.outPublisher = e ? K(e) : null;
	}
	resolveExtractProviderId() {
		return this.extractDataProvider?.trim() || this.resolveOutProviderId();
	}
	bindExtractPublisher() {
		let e = this.resolveExtractProviderId();
		this.extractPublisher = e ? K(e) : null;
	}
	applyFormParams(e) {
		let t = e && typeof e == "object" ? e : {}, n = E(this.hoverParam);
		n !== 0 && (this.param0 = Y(t.param0, this.param0)), n !== 1 && (this.param1 = Y(t.param1, this.param1)), n !== 2 && (this.param2 = Y(t.param2, this.param2)), n !== 3 && (this.param3 = Y(t.param3, this.param3)), "mouseSpeed" in t && (this.mouseSpeed = Y(t.mouseSpeed, this.mouseSpeed)), "hoverSpeed" in t && (this.hoverSpeed = Y(t.hoverSpeed, this.hoverSpeed)), "extractThreshold" in t && (this.extractThreshold = Y(t.extractThreshold, this.extractThreshold)), "extractMax" in t && (this.extractMax = Y(t.extractMax, this.extractMax)), "extractPatch" in t && (this.extractPatch = Y(t.extractPatch, this.extractPatch)), "rois" in t && (this.manualRois = ut(t.rois));
		for (let e of J) {
			if (!(e in t) || t[e] === null || t[e] === void 0 || t[e] === "") continue;
			let n = f(t[e]);
			if (n) {
				this.setDataChannel(e, n);
				continue;
			}
			let r = lt(t[e]);
			r !== void 0 && this[e] !== r && (this[e] = r);
		}
	}
	listenParams() {
		this.unsubParams?.(), this.unsubParams = null;
		let e = this.params?.trim();
		e ? this.unsubParams = ge(e, (e) => {
			let { live: t, invalid: n } = Fe(e), r = n.join(",");
			r && r !== this.liveInvalidKey && console.warn(`[sonic-shader] params : valeur refusée pour ${r}`), this.liveInvalidKey = r, this.applyLive(t);
		}) : Object.keys(this.live).length && this.applyLive({});
	}
	applyLive(e) {
		let t = this.liveSnapshot();
		this.live = e;
		let n = this.liveSnapshot();
		(t.play !== n.play || t.playOnHover !== n.playOnHover) && this.syncPlayback(), t.dprMax !== n.dprMax && this.syncSize(), t.mouseMode !== n.mouseMode && n.mouseMode === "direct" && this.mouseHasPointer && this.setPointerTarget(this.mouseTarget[0], this.mouseTarget[1], !0), !n.mouse && t.mouse && (this.pointerDown = !1), t.program !== n.program && this.scheduleLiveRebuild();
	}
	liveSnapshot() {
		return {
			play: this.effPlay,
			playOnHover: this.effPlayOnHover,
			mouse: this.effMouse,
			mouseMode: this.effMouseMode,
			dprMax: this.effDprMax,
			program: JSON.stringify([this.effSources(), this.effBufferFormat])
		};
	}
	scheduleLiveRebuild() {
		this.liveRebuildTimer && clearTimeout(this.liveRebuildTimer), this.liveRebuildTimer = setTimeout(() => {
			this.liveRebuildTimer = null, this.isConnected && (this.runtime ? this.rebuild() : this.effSources().image.trim() || this.publishState({
				status: "idle",
				error: null,
				errors: [],
				passes: []
			}));
		}, 120);
	}
	get effPlay() {
		return this.live.play ?? this.play;
	}
	get effPlayOnHover() {
		return this.live.playOnHover ?? this.playOnHover;
	}
	get effMouse() {
		return this.live.mouse ?? this.mouse;
	}
	get effMouseMode() {
		return this.live.mouseMode ?? this.mouseMode;
	}
	get effMouseSpeed() {
		return this.live.mouseSpeed ?? this.mouseSpeed;
	}
	get effHoverSpeed() {
		return this.live.hoverSpeed ?? this.hoverSpeed;
	}
	get effDprMax() {
		let e = this.live.dprMax ?? this.dprMax;
		return Number.isFinite(e) && e > 0 ? e : 2;
	}
	get effBufferFormat() {
		return this.live.bufferFormat ?? T(this.bufferFormat);
	}
	effSources() {
		let e = {};
		for (let t of z) e[t] = this.live[t] ?? this[t];
		return e;
	}
	publishState(e) {
		let t = {
			...this.stateValue,
			...e,
			activeBufferFormat: this.activeBufferFormat
		}, n = JSON.stringify(t);
		if (this.stateValue = t, n === this.lastStateJson) return;
		this.lastStateJson = n, this.outPublisher || this.bindOutPublisher();
		let r = this.outPublisher;
		if (r) {
			let e = JSON.parse(n);
			try {
				let t = r.get?.() ?? {}, n = t && typeof t == "object" && !Array.isArray(t) ? t : {};
				r.set({
					...n,
					...e
				});
			} catch {
				for (let t of Me) try {
					r[t].set(e[t]);
				} catch {}
			}
		}
		this.dispatchEvent(new CustomEvent("shader-state", {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	notePlaying(e) {
		this.stateValue.playing !== e && this.publishState({ playing: e });
	}
	effectiveParams() {
		let e = [
			this.live.param0 ?? this.param0,
			this.live.param1 ?? this.param1,
			this.live.param2 ?? this.param2,
			this.live.param3 ?? this.param3
		], t = E(this.hoverParam);
		return t !== null && (e[t] = this.hoverMix), e;
	}
	releaseRuntime() {
		this.rebuildToken++, this.rebindToken++, this.stopLoop(), this.ready = !1, this.releasing = !0, this.unbindContextEvents(), this.runtime?.dispose(!1), this.runtime = null, this.releasing = !1, this.stateValue.status === "error" ? this.notePlaying(!1) : this.publishState({
			status: "idle",
			passes: [],
			playing: !1
		});
	}
	getCanvas() {
		return this.renderRoot?.querySelector("canvas") ?? null;
	}
	getFrameCanvas() {
		return !this.ready || !this.runtime || this.runtime.isLost ? null : this.getCanvas();
	}
	lookupElement(e) {
		if (!e.startsWith("#")) return null;
		let t = ue(e);
		if (t) return t;
		let n = e.slice(1);
		if (!n || n.startsWith("__sonic_frame_")) return null;
		let r = this.getRootNode();
		if (r instanceof Document || r instanceof ShadowRoot) {
			let e = r.getElementById(n);
			if (e) return e;
		}
		return typeof document < "u" ? document.getElementById(n) : null;
	}
	bindContextEvents() {
		let e = this.getCanvas();
		e?.addEventListener("webglcontextlost", this.onContextLost), e?.addEventListener("webglcontextrestored", this.onContextRestored);
	}
	unbindContextEvents() {
		let e = this.getCanvas();
		e?.removeEventListener("webglcontextlost", this.onContextLost), e?.removeEventListener("webglcontextrestored", this.onContextRestored);
	}
	freshCanvas(e) {
		this.unbindContextEvents();
		let t = document.createElement("canvas");
		return t.setAttribute("part", "canvas"), e.replaceWith(t), t;
	}
	recover() {
		if (!this.isConnected || this.releasing || this.runtime && !this.runtime.isLost) return;
		if (this.recoverTries >= 3) {
			this.emitError(/* @__PURE__ */ Error("WebGL indisponible : contexte perdu (mémoire graphique) ; recharger la page"));
			return;
		}
		this.recoverTries++;
		let e = this.getCanvas();
		e && this.freshCanvas(e), (this.inView || !this.wantsReleaseOffscreen()) && this.ensureRuntime(), this.recoverTimer = window.setTimeout(() => {
			(!this.runtime || this.runtime.isLost) && this.recover();
		}, 2e3 * this.recoverTries);
	}
	async ensureRuntime() {
		if (this.runtime && !this.runtime.isLost || (this.runtime = null, await this.updateComplete, !this.isConnected || !this.inView && this.wantsReleaseOffscreen())) return;
		let e = this.getCanvas();
		if (e) try {
			this.errorMessage = "";
			try {
				this.runtime = new G(e);
			} catch {
				this.runtime = new G(this.freshCanvas(e));
			}
			this.runtime.setElementResolver((e) => this.lookupElement(e)), this.activeBufferFormat = this.runtime.setBufferFormat(this.effBufferFormat), this.bindContextEvents(), this.syncSize(), await this.rebuild(), this.runtime && !this.runtime.isLost && (this.recoverTries = 0);
		} catch (e) {
			this.emitError(e);
		}
	}
	syncVisibility() {
		!this.inView && this.wantsReleaseOffscreen() ? this.releaseRuntime() : this.inView && (!this.runtime || this.runtime.isLost) ? this.ensureRuntime() : this.syncPlayback();
	}
	fixedRenderSize() {
		let e = (this.renderSize || "").trim().toLowerCase();
		if (!e) return null;
		let t = (e) => Math.round(Math.min(8192, Math.max(16, e)));
		if (e === "channel0") {
			let e = this.channel0;
			if (e && typeof e == "object") {
				let { width: n, height: r } = e;
				if (typeof n == "number" && typeof r == "number" && n > 0 && r > 0) return [t(n), t(r)];
			}
			let n = typeof e == "string" ? e.trim() : "";
			if (!n) return null;
			if (!n.startsWith("#")) {
				let e = this.runtime?.getTextureSize(n);
				return e && e.width > 0 && e.height > 0 ? [t(e.width), t(e.height)] : null;
			}
			let r = this.lookupElement(n), i = r && v(r) ? r.getFrameCanvas() : null;
			return i && i.width > 0 && i.height > 0 ? [t(i.width), t(i.height)] : null;
		}
		return pt(e);
	}
	listenControl() {
		this.controlUnsub?.(), this.controlUnsub = null, this.saveTrigger.reset(), this.readTrigger.reset(), this.control && (this.controlUnsub = ge(this.control, (e) => {
			let t = e && typeof e == "object" ? e : {};
			this.saveTrigger.feed(t.save ?? 0) && this.save(), this.readTrigger.feed(t.read ?? 0) && this.readValues();
		}));
	}
	readValues() {
		let e = this.live.readRegion ?? this.readRegionSpec, t = R(e);
		if (!t) return console.warn(`[sonic-shader] read-region invalide : « ${e} »`), null;
		if (!this.runtime || !this.ready) return null;
		let n = [];
		for (let e of t) {
			let t = this.runtime.readBufferRect(e.pass, e.x, e.y, e.width, e.height);
			if (!t || t.width !== e.width || t.height !== e.height) return console.warn(`[sonic-shader] read-region hors du rendu : ${e.pass} ${e.x} ${e.y} ${e.width} ${e.height}`), null;
			let r = t.data instanceof Float32Array ? 1 : 1 / 255;
			n.push({
				...e,
				values: Array.from(t.data, (e) => Number.isFinite(e) ? e * r : null)
			});
		}
		let r = {
			seq: ++this.readSeq,
			zones: n
		};
		return this.publishState({ read: r }), r;
	}
	async save() {
		let e = this.getFrameCanvas();
		if (!e) return null;
		this.drawFrame(performance.now());
		let t = await new Promise((t) => {
			try {
				e.toBlob((e) => t(e), "image/png");
			} catch {
				t(null);
			}
		});
		return t ? (this.lastUrl && URL.revokeObjectURL(this.lastUrl), this.lastUrl = URL.createObjectURL(t), this.publishState({ last: {
			url: this.lastUrl,
			mime: "image/png",
			width: e.width,
			height: e.height,
			size: t.size
		} }), this.lastUrl) : null;
	}
	watchDevicePixels(e) {
		if (this.devBox?.el !== e && typeof ResizeObserver < "u") {
			this.devObserver?.disconnect(), this.devObserver = null, this.devBox = {
				el: e,
				w: 0,
				h: 0
			};
			try {
				let t = new ResizeObserver((t) => {
					let n = t[t.length - 1]?.devicePixelContentBoxSize?.[0], r = this.devBox;
					if (!n || !r || r.el !== e) return;
					let i = Math.round(n.inlineSize), a = Math.round(n.blockSize);
					i < 1 || a < 1 || i === r.w && a === r.h || (r.w = i, r.h = a, this.syncSize());
				});
				t.observe(e, { box: "device-pixel-content-box" }), this.devObserver = t;
			} catch {}
		}
	}
	syncSize() {
		if (!this.runtime) return;
		let e = this.fixedRenderSize();
		if (e) {
			this.renderedSize = e.join("x"), this.runtime.resize(e[0], e[1]);
			let t = this.getCanvas();
			t && (t.style.width = "", t.style.height = ""), this.ready && this.drawFrame(performance.now());
			return;
		}
		this.renderedSize = "";
		let t = this.getBoundingClientRect(), n = Math.max(t.width, this.clientWidth, 1), r = Math.max(t.height, this.clientHeight, 1), i = window.devicePixelRatio || 1, a = Math.min(i, this.effDprMax), o = this.getCanvas(), s = i <= this.effDprMax;
		o && s && this.watchDevicePixels(o);
		let c = this.devBox, l = s && o && c?.el === o && c.w > 0 && Math.abs(c.w - n * i) <= 2 && Math.abs(c.h - r * i) <= 2 ? c : null;
		if (l && o) this.runtime.resize(l.w, l.h), o.style.width = "", o.style.height = "", o.style.transform = "";
		else {
			let e = Math.max(1, Math.floor(n * a)), c = Math.max(1, Math.floor(r * a)), l = s ? Z(e, i) : e, u = s ? Z(c, i) : c;
			this.runtime.resize(l, u), o && (o.style.width = s ? `${l / i}px` : "", o.style.height = s ? `${u / i}px` : "", o.style.transform = s ? ft(t.left, t.top, i) : "");
		}
		this.ready && this.drawFrame(performance.now());
	}
	buildChannels(e) {
		let t = [
			this.channel0,
			this.channel1,
			this.channel2,
			this.channel3
		], n = e === "image" ? [
			this.imageCh0,
			this.imageCh1,
			this.imageCh2,
			this.imageCh3
		] : e === "bufferA" ? [
			this.bufferACh0,
			this.bufferACh1,
			this.bufferACh2,
			this.bufferACh3
		] : e === "bufferB" ? [
			this.bufferBCh0,
			this.bufferBCh1,
			this.bufferBCh2,
			this.bufferBCh3
		] : e === "bufferC" ? [
			this.bufferCCh0,
			this.bufferCCh1,
			this.bufferCCh2,
			this.bufferCCh3
		] : [
			this.bufferDCh0,
			this.bufferDCh1,
			this.bufferDCh2,
			this.bufferDCh3
		];
		return [
			0,
			1,
			2,
			3
		].map((e) => $e(n[e], t[e]));
	}
	collectUrls(e) {
		let t = [];
		for (let n of e.values()) for (let e of n) e.kind === "url" && t.push(e.url);
		return t;
	}
	collectElementKeys(e) {
		let t = [];
		for (let n of e.values()) for (let e of n) e.kind === "element" && t.push(e.key);
		return [...new Set(t)];
	}
	syncFrameConsumers(e) {
		let t = this.collectElementKeys(e).map((e) => this.lookupElement(e));
		this.frameConsumers.sync(t);
	}
	collectPassChannels() {
		let e = /* @__PURE__ */ new Map();
		for (let t of [
			"bufferA",
			"bufferB",
			"bufferC",
			"bufferD",
			"image"
		]) e.set(t, this.buildChannels(t));
		return e;
	}
	wantsReleaseOffscreen() {
		return Te(this.releaseOffscreen, we(this.collectPassChannels().values()));
	}
	async rebindChannels() {
		if (!this.runtime || this.runtime.isLost || !this.effSources().image.trim()) return;
		if (!this.ready) {
			this.rebuild();
			return;
		}
		let e = ++this.rebindToken, t = this.collectPassChannels();
		try {
			let n = this.collectUrls(t);
			await this.runtime.ensureTextures(n);
			for (let e of this.collectElementKeys(t)) this.runtime.ensureElementTexture(e);
			if (this.uploadDataTextures(t), e !== this.rebindToken || !this.runtime || this.runtime.isLost) return;
			this.syncFrameConsumers(t);
			let r = this.channel0.startsWith("#") ? "" : this.channel0 || n[0];
			this.applyAspectRatio(r), this.runtime.setPassChannels(t), this.syncSize();
		} catch (t) {
			if (e !== this.rebindToken) return;
			this.emitError(t);
		}
	}
	async rebuild() {
		if (!this.runtime || this.runtime.isLost) return;
		let e = this.effSources();
		if (!e.image.trim()) {
			this.stateValue.status !== "ready" && this.publishState({
				status: "idle",
				error: null,
				errors: [],
				passes: []
			});
			return;
		}
		this.rebindToken++;
		let t = ++this.rebuildToken, n = () => this.rebuildToken;
		this.errorMessage = "", this.publishState({
			status: "compiling",
			error: null,
			errors: [],
			passes: [],
			...this.stateValue.read ? { read: null } : {}
		});
		let r = this.collectPassChannels();
		try {
			this.syncSize(), this.activeBufferFormat = this.runtime.setBufferFormat(this.effBufferFormat);
			let i = this.collectUrls(r);
			await this.runtime.ensureTextures(i);
			for (let e of this.collectElementKeys(r)) this.runtime.ensureElementTexture(e);
			if (this.uploadDataTextures(r), t !== this.rebuildToken || !this.runtime || this.runtime.isLost) return;
			this.syncFrameConsumers(r);
			let a = this.channel0.startsWith("#") ? "" : this.channel0 || i[0];
			this.applyAspectRatio(a), this.syncSize();
			let o = this.runtime;
			if (typeof o.setSourcesAsync == "function" ? await o.setSourcesAsync(e, r, { get aborted() {
				return t !== n();
			} }) : o.setSources(e, r), t !== this.rebuildToken || !this.runtime || this.runtime.isLost) return;
			this.staticKeys = gt(e, r), this.lastFrameSig = "", this.ready = !0, this.publishState({
				status: "ready",
				error: null,
				errors: [],
				passes: this.runtime.getActivePasses?.() ?? []
			}), this.startTime = performance.now(), this.lastTime = this.startTime, this.frame = 0, this.drawFrame(this.startTime), this.syncPlayback();
		} catch (n) {
			if (t !== this.rebuildToken) return;
			this.ready = !1, this.stopLoop(), this.notePlaying(!1), this.emitError(n, e.common);
		}
	}
	emitError(e, t = this.effSources().common) {
		let n = e instanceof j || e instanceof Error ? e.message : String(e);
		this.errorMessage = n;
		let r = L(e, t || "");
		this.publishState({
			status: "error",
			error: r.error,
			errors: r.errors,
			passes: []
		}), this.dispatchEvent(new CustomEvent("error", {
			detail: {
				message: n,
				pass: e instanceof j ? e.pass : void 0,
				infoLog: e instanceof j ? e.infoLog : void 0,
				errors: r.errors
			},
			bubbles: !0,
			composed: !0
		}));
	}
	shouldAnimate() {
		return !this.effPlay || !this.ready || !this.inView || ct() || !this.runtime ? !1 : !this.effPlayOnHover || this.hovering || !this.hoverSettled();
	}
	hoverSettled() {
		return E(this.hoverParam) === null || Math.abs(this.hoverMix - this.hoverGoal) < .002;
	}
	syncPlayback() {
		this.shouldAnimate() ? (this.runtime?.setVideosPlaying(!0), this.raf || (this.lastTime = performance.now(), this.loop()), this.notePlaying(!0)) : (this.stopLoop(), this.runtime?.setVideosPlaying(!1), this.ready && this.drawFrame(performance.now()), this.notePlaying(!1));
	}
	frameSig(e) {
		let t = this.runtime?.liveSources?.() ?? {
			keys: [],
			video: !1
		};
		if (t.video) return String(Math.random());
		let n = [.../* @__PURE__ */ new Set([...e, ...t.keys])].map((e) => {
			let t = this.lookupElement(e);
			return t && v(t) ? t.frameSeq : NaN;
		});
		if (n.some((e) => Number.isNaN(e))) return String(Math.random());
		let r = this.getCanvas();
		return this.refreshColors(performance.now()), JSON.stringify([
			this.effectiveParams(),
			this.mouseVec,
			this.hoverMix,
			r?.width,
			r?.height,
			n,
			this.colorSig,
			this.dataSeq
		]);
	}
	stopLoop() {
		this.raf &&= (cancelAnimationFrame(this.raf), 0);
	}
	refreshColors(e, t = !1) {
		if (!t && e - this.colorCheckedAt < 500) return !1;
		this.colorCheckedAt = e;
		let n = m(this.colors);
		if (!n.length) {
			let e = !!this.colorValues;
			return this.colorValues = void 0, this.colorSig = "", e;
		}
		let r = this.renderRoot?.querySelector?.(".color-probe");
		if (!r) return !1;
		let { values: i, sig: a } = ie(n, r);
		return a === this.colorSig && this.colorValues ? !1 : (this.colorSig = a, this.colorValues = i, !0);
	}
	drawFrame(e) {
		if (!this.runtime || !this.ready) return;
		this.refreshColors(e);
		let t = (e - this.startTime) / 1e3, n = Math.max(0, (e - this.lastTime) / 1e3);
		this.lastTime = e, this.advanceMouseFollow(n), this.advanceHover(n);
		let r = this.effectiveParams(), i = Re(), a = i ? performance.now() : 0;
		this.runtime.perfLabel = i ? this.perfName() : "", this.runtime.render({
			time: t,
			timeDelta: n,
			frame: this.frame++,
			mouse: this.mouseVec,
			params: r,
			colors: this.colorValues
		}), i && ze(`${this.perfName()}:cpu`, performance.now() - a), this.frameSeq++, this.maybePublishOut(e, t, r), this.maybeExtract(e, t);
	}
	perfName() {
		return `gl:${(this.id || this.dataProvider || "shader").trim()}`;
	}
	round3(e) {
		return Math.round(e * 1e3) / 1e3;
	}
	buildOutput(e, t, n = !1) {
		let { width: r, height: i } = this.runtime?.size ?? {
			width: 1,
			height: 1
		}, a = this.mouseHasPointer, o = a && r > 0 ? this.mouseVec[0] / r : .5, s = a && i > 0 ? this.mouseVec[1] / i : .5, c = t ?? this.effectiveParams(), l = {
			time: this.round3(e),
			frame: this.frame,
			mouseX: this.round3(o),
			mouseY: this.round3(s),
			hovering: +!!this.hovering,
			param0: this.round3(c[0]),
			param1: this.round3(c[1]),
			param2: this.round3(c[2]),
			param3: this.round3(c[3])
		};
		if (n && this.runtime) {
			let e = a ? this.mouseVec[0] : r * .5, t = a ? this.mouseVec[1] : i * .5, [n, o, s, c] = this.runtime.readPixel(e, t), u = n / 255, d = o / 255, f = s / 255, ee = c / 255;
			l.sampleR = this.round3(u), l.sampleG = this.round3(d), l.sampleB = this.round3(f), l.sampleA = this.round3(ee), l.sampleLuma = this.round3(.2126 * u + .7152 * d + .0722 * f);
		}
		return l;
	}
	publisherFieldHasListener(e) {
		return !!(this.outPublisher?._proxies_?.get(e))?.hasListener?.();
	}
	hasOutConsumers() {
		if (this.outEventListeners > 0) return !0;
		if (!this.outPublisher) return !1;
		for (let e of it) if (this.publisherFieldHasListener(e)) return !0;
		for (let e of ot) if (this.publisherFieldHasListener(e)) return !0;
		return !1;
	}
	shouldSkipParamOutWrite(e) {
		if (!at.includes(e) || !this.formPublisher || this.formPublisher !== this.outPublisher) return !1;
		let t = E(this.hoverParam);
		return t === null || Number(e.slice(5)) !== t;
	}
	needsSampleRead() {
		return this.sample && this.hasOutConsumers();
	}
	maybePublishOut(e, t, n) {
		if (this.outPublisher || this.bindOutPublisher(), !this.hasOutConsumers()) return;
		let r = Math.max(16, this.outInterval || 80);
		if (e - this.lastOutAt < r) return;
		this.lastOutAt = e;
		let i = this.buildOutput(t, n, this.needsSampleRead()), a = this.outPublisher;
		if (a) {
			for (let [e, t] of Object.entries(i)) if (t !== void 0 && !this.shouldSkipParamOutWrite(e)) try {
				a[e].set(t);
			} catch {}
		}
		this.dispatchEvent(new CustomEvent("out", {
			detail: i,
			bubbles: !0,
			composed: !0
		}));
	}
	revokeBlobUrls() {
		for (let e of this.lastBlobUrls) try {
			URL.revokeObjectURL(e);
		} catch {}
		this.lastBlobUrls = [];
	}
	scheduleRevokePreviousBlobs(e) {
		let t = e.filter((e) => e.startsWith("blob:"));
		if (t.length === 0) return;
		this.pendingRevokeUrls.push(...t);
		let n = t;
		window.setTimeout(() => {
			for (let e of n) {
				try {
					URL.revokeObjectURL(e);
				} catch {}
				let t = this.pendingRevokeUrls.indexOf(e);
				t >= 0 && this.pendingRevokeUrls.splice(t, 1);
			}
		}, 1500);
	}
	publisherHasFieldListener(e, t) {
		return !!(e?._proxies_?.get(t))?.hasListener?.();
	}
	hasExtractConsumers() {
		if (this.extractEventListeners > 0) return !0;
		let e = this.extractPublisher;
		if (!e) return !1;
		for (let t of st) if (this.publisherHasFieldListener(e, t)) return !0;
		return !1;
	}
	syncManualRoisFromPublishers() {
		let e = (e) => {
			if (e?.get) try {
				let t = e.get() ?? {};
				"rois" in t && (this.manualRois = ut(t.rois));
			} catch {}
		};
		e(this.formPublisher), this.extractPublisher && this.extractPublisher !== this.formPublisher && e(this.extractPublisher);
	}
	resolveExtractInterval() {
		return this.extractInterval > 0 ? Math.max(16, this.extractInterval) : Math.max(16, this.outInterval || 100);
	}
	async readRegion(e) {
		return !this.runtime || !this.ready ? null : await this.buildExtractItem(e, "manual", void 0);
	}
	async extractNow() {
		let e = (performance.now() - this.startTime) / 1e3;
		return this.runExtract(e);
	}
	async maybeExtract(e, t) {
		this.extract && this.ready && this.runtime && (this.extractPublisher || this.bindExtractPublisher(), this.hasExtractConsumers() && (e - this.lastExtractAt < this.resolveExtractInterval() || this.extractRunning || (this.lastExtractAt = e, await this.runExtract(t))));
	}
	async runExtract(e) {
		let t = {
			frame: this.frame,
			time: this.round3(e),
			items: []
		};
		if (!this.runtime || !this.ready) return t;
		this.extractRunning = !0;
		try {
			this.syncManualRoisFromPublishers();
			let { width: n, height: r } = this.runtime.size, i = this.manualRois.map((e) => ({
				...e,
				source: "manual"
			})), a = D(this.extractMask);
			if (a) {
				let e = this.runtime.readBufferRect(a, 0, 0, n, r);
				if (e) {
					let t = Ee(e.data, e.width, e.height, {
						threshold: this.extractThreshold,
						maxCount: Math.max(0, Math.floor(this.extractMax)),
						minDistance: Math.max(8, Math.floor(Math.min(this.extractPatch / 3, 16)))
					}), a = t[0]?.score || 1;
					for (let e = 0; e < t.length; e++) {
						let o = t[e];
						i.push({
							id: `detect-${e}`,
							x: (o.x + .5) / n,
							y: (o.y + .5) / r,
							patch: this.extractPatch,
							source: "detect",
							score: a > 0 ? o.score / a : o.score
						});
					}
				}
			}
			let o = [], s = 0, c = D(this.extractSource) ?? "image";
			for (let e of i) {
				let t = e.source === "detect" ? "detect" : "manual";
				if (t === "detect") {
					if (s >= Math.max(0, Math.floor(this.extractMax))) continue;
					s++;
				}
				let i = O(e, n, r, this.extractPatch, tt);
				if (!i) continue;
				let a = c === "image" ? this.runtime.readRect(i.x, i.y, i.w, i.h) : this.runtime.readBufferRect(c, i.x, i.y, i.w, i.h);
				if (!a) continue;
				let l = A(a.data), u = k(a.data), d = {
					id: e.id || `${t}-${i.x}-${i.y}`,
					x: this.round3(a.x / n),
					y: this.round3(a.y / r),
					w: this.round3(a.width / n),
					h: this.round3(a.height / r),
					meanR: this.round3(u.r),
					meanG: this.round3(u.g),
					meanB: this.round3(u.b),
					meanA: this.round3(u.a),
					meanLuma: this.round3(u.luma),
					source: t
				};
				typeof e.score == "number" && (d.score = this.round3(e.score)), o.push({
					item: d,
					rgba: l,
					width: a.width,
					height: a.height
				});
			}
			if (this.extractBitmaps) {
				let e = this.rebuildToken;
				for (let n of o) {
					if (e !== this.rebuildToken || !this.isConnected) {
						for (let e of o) e.item.blobUrl && w([e.item.blobUrl]);
						return t;
					}
					let r = await dt(n.rgba, n.width, n.height);
					if (e !== this.rebuildToken || !this.isConnected) {
						r && w([r]);
						for (let e of o) e.item.blobUrl && w([e.item.blobUrl]);
						return t;
					}
					r && Q(n.item, r);
				}
			}
			if (!this.isConnected) {
				for (let e of o) e.item.blobUrl && w([e.item.blobUrl]);
				return t;
			}
			let l = o.map((e) => e.item), u = {
				frame: this.frame,
				time: this.round3(e),
				items: l
			};
			return this.publishExtract(u), u;
		} finally {
			this.extractRunning = !1;
		}
	}
	async buildExtractItem(e, t, n) {
		if (!this.runtime) return null;
		let { width: r, height: i } = this.runtime.size, a = O(e, r, i, this.extractPatch, tt);
		if (!a) return null;
		let o = D(this.extractSource) ?? "image", s = o === "image" ? this.runtime.readRect(a.x, a.y, a.w, a.h) : this.runtime.readBufferRect(o, a.x, a.y, a.w, a.h);
		if (!s) return null;
		let c = k(s.data), l = {
			id: e.id || `${t}-${a.x}-${a.y}`,
			x: this.round3(s.x / r),
			y: this.round3(s.y / i),
			w: this.round3(s.width / r),
			h: this.round3(s.height / i),
			meanR: this.round3(c.r),
			meanG: this.round3(c.g),
			meanB: this.round3(c.b),
			meanA: this.round3(c.a),
			meanLuma: this.round3(c.luma),
			source: t
		};
		if (typeof n == "number" && (l.score = this.round3(n)), this.extractBitmaps) {
			let e = this.rebuildToken, t = await dt(A(s.data), s.width, s.height);
			if (e !== this.rebuildToken || !this.isConnected) return t && w([t]), null;
			t && Q(l, t);
		}
		return l;
	}
	publishExtract(e) {
		this.scheduleRevokePreviousBlobs(this.lastBlobUrls), this.lastBlobUrls = [];
		for (let t of e.items) t.blobUrl && this.lastBlobUrls.push(t.blobUrl);
		this.extractSeq++, this.extractPublisher || this.bindExtractPublisher();
		let t = this.extractPublisher;
		if (t) try {
			let n = t.get?.() ?? {};
			t.set({
				...n,
				rois: Array.isArray(n.rois) ? n.rois : this.manualRois,
				extracts: e.items,
				extractCount: e.items.length,
				extractSeq: this.extractSeq
			});
		} catch {
			try {
				t.extracts.set(e.items), t.extractCount.set(e.items.length), t.extractSeq.set(this.extractSeq);
			} catch {}
		}
		this.dispatchEvent(new CustomEvent("extract", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	advanceMouseFollow(e) {
		if (!this.effMouse || this.effMouseMode !== "target" || !this.mouseHasPointer) return;
		let t = Math.max(0, this.effMouseSpeed), n = t <= 0 || e <= 0 ? 1 : 1 - Math.exp(-t * e);
		this.mouseFollow[0] += (this.mouseTarget[0] - this.mouseFollow[0]) * n, this.mouseFollow[1] += (this.mouseTarget[1] - this.mouseFollow[1]) * n, this.mouseVec[0] = this.mouseFollow[0], this.mouseVec[1] = this.mouseFollow[1];
	}
	advanceHover(e) {
		if (E(this.hoverParam) === null) return;
		let t = Math.max(0, this.effHoverSpeed), n = t <= 0 || e <= 0 ? 1 : 1 - Math.exp(-t * e), r = this.hoverMix + (this.hoverGoal - this.hoverMix) * n;
		this.hoverMix = Math.abs(r - this.hoverGoal) < .002 ? this.hoverGoal : r;
	}
	localPointer(e) {
		let t = this.getBoundingClientRect(), n = Math.min(window.devicePixelRatio || 1, this.effDprMax);
		return {
			x: (e.clientX - t.left) * n,
			y: (t.height - (e.clientY - t.top)) * n
		};
	}
	setPointerTarget(e, t, n = !1) {
		this.mouseTarget[0] = e, this.mouseTarget[1] = t, (!this.mouseHasPointer || n || this.effMouseMode === "direct") && (this.mouseHasPointer = !0, this.mouseFollow[0] = e, this.mouseFollow[1] = t, this.mouseVec[0] = e, this.mouseVec[1] = t);
	}
	render() {
		return n`
      <canvas part="canvas"></canvas>
      <span class="color-probe" aria-hidden="true"></span>
      ${this.errorMessage ? n`<div class="err" part="error">${this.errorMessage}</div>` : null}
    `;
	}
};
q([i()], $.prototype, "image", void 0), q([i({ attribute: "buffer-a" })], $.prototype, "bufferA", void 0), q([i({ attribute: "buffer-b" })], $.prototype, "bufferB", void 0), q([i({ attribute: "buffer-c" })], $.prototype, "bufferC", void 0), q([i({ attribute: "buffer-d" })], $.prototype, "bufferD", void 0), q([i()], $.prototype, "common", void 0), q([i()], $.prototype, "channel0", void 0), q([i()], $.prototype, "channel1", void 0), q([i()], $.prototype, "channel2", void 0), q([i()], $.prototype, "channel3", void 0), q([i({ attribute: "image-ch0" })], $.prototype, "imageCh0", void 0), q([i({ attribute: "image-ch1" })], $.prototype, "imageCh1", void 0), q([i({ attribute: "image-ch2" })], $.prototype, "imageCh2", void 0), q([i({ attribute: "image-ch3" })], $.prototype, "imageCh3", void 0), q([i({ attribute: "buffer-a-ch0" })], $.prototype, "bufferACh0", void 0), q([i({ attribute: "buffer-a-ch1" })], $.prototype, "bufferACh1", void 0), q([i({ attribute: "buffer-a-ch2" })], $.prototype, "bufferACh2", void 0), q([i({ attribute: "buffer-a-ch3" })], $.prototype, "bufferACh3", void 0), q([i({ attribute: "buffer-b-ch0" })], $.prototype, "bufferBCh0", void 0), q([i({ attribute: "buffer-b-ch1" })], $.prototype, "bufferBCh1", void 0), q([i({ attribute: "buffer-b-ch2" })], $.prototype, "bufferBCh2", void 0), q([i({ attribute: "buffer-b-ch3" })], $.prototype, "bufferBCh3", void 0), q([i({ attribute: "buffer-c-ch0" })], $.prototype, "bufferCCh0", void 0), q([i({ attribute: "buffer-c-ch1" })], $.prototype, "bufferCCh1", void 0), q([i({ attribute: "buffer-c-ch2" })], $.prototype, "bufferCCh2", void 0), q([i({ attribute: "buffer-c-ch3" })], $.prototype, "bufferCCh3", void 0), q([i({ attribute: "buffer-d-ch0" })], $.prototype, "bufferDCh0", void 0), q([i({ attribute: "buffer-d-ch1" })], $.prototype, "bufferDCh1", void 0), q([i({ attribute: "buffer-d-ch2" })], $.prototype, "bufferDCh2", void 0), q([i({ attribute: "buffer-d-ch3" })], $.prototype, "bufferDCh3", void 0), q([i({
	type: Boolean,
	reflect: !0
})], $.prototype, "play", void 0), q([i({
	type: Boolean,
	attribute: "play-on-hover"
})], $.prototype, "playOnHover", void 0), q([i({ type: Boolean })], $.prototype, "mouse", void 0), q([i({
	type: String,
	attribute: "mouse-mode"
})], $.prototype, "mouseMode", void 0), q([i({
	type: Number,
	attribute: "mouse-speed"
})], $.prototype, "mouseSpeed", void 0), q([i({ attribute: "hover-param" })], $.prototype, "hoverParam", void 0), q([i({
	type: Number,
	attribute: "hover-speed"
})], $.prototype, "hoverSpeed", void 0), q([i({
	attribute: "release-offscreen",
	converter: {
		fromAttribute: (e) => Ce(e),
		toAttribute: (e) => e === "auto" ? "auto" : e === !1 ? "false" : ""
	}
})], $.prototype, "releaseOffscreen", void 0), q([i({
	type: Number,
	attribute: "dpr-max"
})], $.prototype, "dprMax", void 0), q([i({
	type: Number,
	attribute: "max-fps"
})], $.prototype, "maxFps", void 0), q([i({
	type: String,
	attribute: "render-size"
})], $.prototype, "renderSize", void 0), q([i({ type: String })], $.prototype, "control", void 0), q([i({
	type: String,
	attribute: "read-region"
})], $.prototype, "readRegionSpec", void 0), q([i({ attribute: "buffer-format" })], $.prototype, "bufferFormat", void 0), q([i({
	attribute: "active-buffer-format",
	reflect: !0
})], $.prototype, "activeBufferFormat", void 0), q([i({ type: String })], $.prototype, "colors", void 0), q([i({
	type: Number,
	attribute: "param0"
})], $.prototype, "param0", void 0), q([i({
	type: Number,
	attribute: "param1"
})], $.prototype, "param1", void 0), q([i({
	type: Number,
	attribute: "param2"
})], $.prototype, "param2", void 0), q([i({
	type: Number,
	attribute: "param3"
})], $.prototype, "param3", void 0), q([i({ type: String })], $.prototype, "dataProvider", void 0), q([i({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), q([i({ type: String })], $.prototype, "params", void 0), q([i({ type: Boolean })], $.prototype, "sample", void 0), q([i({
	type: Number,
	attribute: "out-interval"
})], $.prototype, "outInterval", void 0), q([i({ type: Boolean })], $.prototype, "extract", void 0), q([i({
	type: Number,
	attribute: "extract-interval"
})], $.prototype, "extractInterval", void 0), q([i({
	type: String,
	attribute: "extract-source"
})], $.prototype, "extractSource", void 0), q([i({
	type: String,
	attribute: "extract-mask"
})], $.prototype, "extractMask", void 0), q([i({
	type: Number,
	attribute: "extract-threshold"
})], $.prototype, "extractThreshold", void 0), q([i({
	type: Number,
	attribute: "extract-max"
})], $.prototype, "extractMax", void 0), q([i({
	type: Number,
	attribute: "extract-patch"
})], $.prototype, "extractPatch", void 0), q([i({
	type: Boolean,
	attribute: "extract-bitmaps"
})], $.prototype, "extractBitmaps", void 0), q([i({
	type: String,
	attribute: "extract-data-provider"
})], $.prototype, "extractDataProvider", void 0), q([i({
	type: String,
	attribute: "aspect-ratio"
})], $.prototype, "aspectRatio", void 0), q([a()], $.prototype, "errorMessage", void 0), $ = q([r(et)], $);
var mt = /\b(iTime|iTimeDelta|iFrame|iFrameRate|iDate|iChannelTime)\b/, ht = /\.(mp4|webm|mov|m4v|ogv|m3u8)(\?|#|$)/i;
function gt(e, t) {
	let n = (e) => e.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ");
	if (mt.test(n(e.common)) || mt.test(n(e.image)) || [
		e.bufferA,
		e.bufferB,
		e.bufferC,
		e.bufferD
	].some((e) => e && e.trim())) return null;
	let r = [];
	for (let e of t.get("image") ?? []) {
		if (e.kind === "buffer" || e.kind === "self" || e.kind === "url" && (ht.test(e.url) || /^(mic|camera|webcam)/i.test(e.url))) return null;
		e.kind === "element" && r.push(e.key);
	}
	return r;
}
export { j as ShaderCompileError, G as ShaderToyRuntime, $ as SonicShader, Se as buildFragmentSource, lt as channelFormValue, we as channelsUseSelf, de as cloneMediaRef, L as describeShaderError, Ee as findPeaks, v as isFrameSource, Z as layoutExactSide, P as mapGlslLine, k as meanRgba, x as mediaElementKey, T as parseBufferFormat, $e as parseChannelSource, m as parseColorList, g as parseCssColor, D as parseExtractPass, F as parseGlslInfoLog, E as parseHoverParam, Ce as parseReleaseOffscreen, pt as parseRenderSize, Fe as readShaderParams, Xe as resetBufferFormatWarnFlag, V as resolveBufferGlFormat, A as rgbaToUint8, O as roiToPixels, Te as shouldReleaseWhenOffscreen, He as shouldUploadElementFrame, ft as snapTransform, gt as staticFrameKeys, C as toMediaUrl };
