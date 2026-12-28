import { LitElement as e, css as t, html as n } from "lit";
import { customElement as r, property as i, state as a } from "lit/decorators.js";
import o from "@supersoniks/concorde/core/utils/HTML";
import { PublisherManager as s } from "@supersoniks/concorde/utils";
import { dp as c } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/mediaRef.ts
function l(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getFrameCanvas == "function" && typeof t.frameSeq == "number";
}
function u(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.registerFrameConsumer == "function" && typeof t.unregisterFrameConsumer == "function";
}
var d = class {
	constructor() {
		this.tokens = /* @__PURE__ */ new Map();
	}
	sync(e) {
		let t = /* @__PURE__ */ new Set();
		for (let n of e) n && u(n) && t.add(n);
		for (let [e, n] of [...this.tokens]) t.has(e) || (u(e) && e.unregisterFrameConsumer(n), this.tokens.delete(e));
		for (let e of t) {
			if (this.tokens.has(e)) continue;
			let t = {};
			e.registerFrameConsumer(t), this.tokens.set(e, t);
		}
	}
	clear() {
		this.sync([]);
	}
}, f = "#__sonic_frame_", p = 0, m = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new WeakMap();
function ee(e) {
	let t = h.get(e);
	if (t) return t;
	let n = `${f}${++p}`;
	return m.set(n, e), h.set(e, n), n;
}
function te(e) {
	if (!e.startsWith(f)) return null;
	let t = m.get(e) ?? null;
	return t && !t.isConnected ? (m.delete(e), null) : t;
}
function ne(e) {
	if (e == null) return null;
	if (typeof e == "string") {
		let t = e.trim();
		return t ? t.startsWith("#") ? t : `#${t}` : null;
	}
	return typeof Element < "u" && e instanceof Element ? e.id ? `#${e.id}` : ee(e) : null;
}
function g(e) {
	return typeof e == "string" && e.trim() || null;
}
function re(e) {
	if (e == null || e === "") return null;
	if (typeof e == "string") return g(e);
	if (typeof e != "object") return null;
	let t = e;
	return g(t.url) ?? g(t.blobUrl);
}
function ie(e) {
	for (let t of e) try {
		URL.revokeObjectURL(t);
	} catch {}
}
// src/addons/webgpu/canvas2d-fallback.ts
var ae = 4, oe = .001, se = .45, ce = "rgb(38, 89, 217)", _ = class e {
	constructor(e, t) {
		this.backend = "canvas2d", this.images = [
			null,
			null,
			null,
			null
		], this.channelUrls = [
			"",
			"",
			"",
			""
		], this.channelSizes = [
			null,
			null,
			null,
			null
		], this.channelLoadTokens = [
			0,
			0,
			0,
			0
		], this.disposed = !1, this.canvas = e, this.ctx = t;
	}
	static create(t) {
		let n = t.getContext("2d", { alpha: !0 });
		if (!n) throw Error("Canvas2D indisponible");
		return new e(t, n);
	}
	async setShader(e) {
		this.assertAlive();
	}
	async setChannel(e, t) {
		this.assertAlive();
		let n = t.trim();
		if (this.channelUrls[e] === n && this.images[e]) return;
		this.channelUrls[e] = n;
		let r = ++this.channelLoadTokens[e];
		if (!n) {
			this.images[e] = null, this.channelSizes[e] = null;
			return;
		}
		let i = await le(n);
		r !== this.channelLoadTokens[e] || this.disposed || (this.images[e] = i, this.channelSizes[e] = {
			width: i.naturalWidth,
			height: i.naturalHeight
		});
	}
	getTextureSize(e) {
		let t = this.channelUrls.indexOf(e.trim());
		return t < 0 ? null : this.channelSizes[t];
	}
	resize(e, t) {
		this.assertAlive();
		let n = Math.max(1, Math.floor(e)), r = Math.max(1, Math.floor(t));
		(this.canvas.width !== n || this.canvas.height !== r) && (this.canvas.width = n, this.canvas.height = r);
	}
	draw(e) {
		this.assertAlive();
		let { ctx: t, canvas: n } = this, r = n.width, i = n.height;
		t.clearRect(0, 0, r, i);
		let a = this.images[0], o = Math.min(1, Math.max(0, e.params[0] ?? 0));
		if (a) t.drawImage(a, 0, 0, r, i), o > oe && (t.save(), t.globalAlpha = o * se, t.fillStyle = ce, t.fillRect(0, 0, r, i), t.restore());
		else {
			let e = t.createLinearGradient(0, 0, r, i);
			e.addColorStop(0, `rgb(38,${Math.round(40 + o * 80)},80)`), e.addColorStop(1, `rgb(90,${Math.round(60 + o * 40)},120)`), t.fillStyle = e, t.fillRect(0, 0, r, i);
		}
	}
	dispose(e = !1) {
		if (!this.disposed) {
			this.disposed = !0;
			for (let e = 0; e < ae; e++) this.channelLoadTokens[e]++;
			this.images = [
				null,
				null,
				null,
				null
			];
		}
	}
	assertAlive() {
		if (this.disposed) throw Error("Canvas2D fallback disposed");
	}
};
async function le(e) {
	let t = new Image();
	return t.crossOrigin = "anonymous", await new Promise((n, r) => {
		t.onload = () => n(), t.onerror = () => r(/* @__PURE__ */ Error(`Failed to load texture: ${e}`)), t.src = e;
	}), t;
}
// src/addons/webgpu/helpers.ts
var v = "[sonic-webgpu]", ue = [
	"time",
	"frame",
	"mouseX",
	"mouseY",
	"hovering"
], de = [
	"param0",
	"param1",
	"param2",
	"param3"
], y = [
	"channel0",
	"channel1",
	"channel2",
	"channel3"
], fe = ["frameUrl", "snapshot"];
function pe() {
	return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function b(e, t) {
	if (typeof e == "number" && Number.isFinite(e)) return e;
	if (typeof e == "string" && e.trim() !== "") {
		let t = Number(e);
		if (Number.isFinite(t)) return t;
	}
	return t;
}
function me(e) {
	if (e === null || e === "") return "";
	if (typeof e == "string") return e.trim();
	let t = re(e);
	if (t) return t;
	if (e && typeof e == "object") {
		let t = e.element;
		return ne(t) || void 0;
	}
	return "";
}
// src/shared/dp-path.ts
function he(e) {
	return e.includes(".") ? c(e) : s.get(e);
}
// src/addons/webgpu/form-bind.ts
function x(e) {
	return e.dataProvider?.trim() || o.getAncestorAttributeValue(e, "dataProvider") || o.getAncestorAttributeValue(e, "formDataProvider") || "";
}
function ge(e) {
	e.formPublisher &&= (e.formPublisher.offInternalMutation(e.onFormMutation), null);
}
function _e(e) {
	ge(e);
	let t = x(e);
	t && (e.formPublisher = he(t), e.formPublisher.onInternalMutation(e.onFormMutation), e.onFormMutation());
}
function ve(e) {
	let t = e.outDataProvider?.trim() || x(e) || "";
	e.outPublisher = t ? he(t) : null;
}
function ye(e, t) {
	for (let n of y) {
		if (!(n in t)) continue;
		let r = me(t[n]);
		r !== void 0 && e[n] !== r && (e[n] = r);
	}
	for (let n of de) {
		if (!(n in t)) continue;
		let r = b(t[n], NaN);
		Number.isFinite(r) && e[n] !== r && (e[n] = r);
	}
	if ("targetX" in t || "targetY" in t) {
		let n = b(t.targetX, NaN), r = b(t.targetY, NaN);
		Number.isFinite(n) && Number.isFinite(r) && n >= 0 && n <= 1 && r >= 0 && r <= 1 ? (e.remoteTarget = {
			x: n,
			y: r
		}, be(e)) : (e.remoteTarget = null, e.mouseVec[0] = 0, e.mouseVec[1] = 0);
	}
}
function be(e) {
	if (!e.remoteTarget || !e.runtime || e.mouseActive && e.hovering) return;
	let t = e.runtime.canvas.width, n = e.runtime.canvas.height;
	t < 2 || n < 2 || (e.mouseVec[0] = e.remoteTarget.x * t, e.mouseVec[1] = (1 - e.remoteTarget.y) * n);
}
var S = {
	resolveFormProviderId: x,
	unbindFormProvider: ge,
	bindFormProvider: _e,
	bindOutPublisher: ve,
	applyFormParams: ye,
	applyRemoteMouse: be
};
function xe(e) {
	return typeof e == "string" && e.startsWith("dp-data:");
}
// src/addons/shader/shadertoy-prelude.ts
var Se = "#version 300 es\n", Ce = "precision highp float;\nprecision highp int;\nprecision mediump sampler2D;\n\nuniform vec3      iResolution;\nuniform float     iTime;\nuniform float     iTimeDelta;\nuniform float     iFrameRate;\nuniform int       iFrame;\nuniform float     iChannelTime[4];\nuniform vec3      iChannelResolution[4];\nuniform vec4      iMouse;\nuniform vec4      iDate;\nuniform float     iSampleRate;\nuniform sampler2D iChannel0;\nuniform sampler2D iChannel1;\nuniform sampler2D iChannel2;\nuniform sampler2D iChannel3;\nuniform float     uParam0;\nuniform float     uParam1;\nuniform float     uParam2;\nuniform float     uParam3;\n/** Couleurs de l'attribut `colors` (jetons du thème ou couleurs), RGBA 0..1 sRGB ; (0, 0, 0, 0) sans attribut. */\nuniform vec4      uColor0, uColor1, uColor2, uColor3, uColor4, uColor5, uColor6, uColor7;\n/** Near / far caméra (0 dans sonic-shader standalone). */\nuniform float     uNear;\nuniform float     uFar;\n\nout vec4 sonicFragColor;\n\n/** Profondeur linéaire monde depuis une DepthTexture (0–1). */\nfloat sonicLinearDepth(float d) {\n  float z = d * 2.0 - 1.0;\n  float n = max(uNear, 1e-4);\n  float f = max(uFar, n + 1e-4);\n  return (2.0 * n * f) / (f + n - z * (f - n));\n}\n\n", we = "\nvoid main() {\n  mainImage(sonicFragColor, gl_FragCoord.xy);\n}\n", Te = "#version 300 es\nprecision highp float;\nlayout(location = 0) in vec2 aPos;\nvoid main() {\n  gl_Position = vec4(aPos, 0.0, 1.0);\n}\n";
function Ee(e, t) {
	return Ce + (e ? e + "\n" : "") + t + "\n" + we;
}
function De(e, t, n = !1) {
	let r = Ee(e, t);
	return Se + (n ? r.replace("precision mediump sampler2D;", "precision highp sampler2D;") : r);
}
// src/shared/perf.ts
var Oe = /* @__PURE__ */ new Map(), ke = 0;
function Ae(e, t) {
	if (ke === 0 || !Number.isFinite(t) || t < 0) return;
	let n = Oe.get(e);
	n ? (n.n++, n.sum += t, t > n.max && (n.max = t)) : Oe.set(e, {
		n: 1,
		sum: t,
		max: t
	});
}
// src/addons/shader/types.ts
function je(e) {
	let t = (e ?? "").trim().toLowerCase();
	return t === "rgba16f" || t === "rgba16" || t === "half" ? "rgba16f" : t === "rgba32f" || t === "rgba32" || t === "float" ? "rgba32f" : "rgba8";
}
var C = class extends Error {
	constructor(e, t, n) {
		super(e), this.pass = t, this.infoLog = n, this.name = "ShaderCompileError";
	}
}, Me = [
	"bufferA",
	"bufferB",
	"bufferC",
	"bufferD",
	"image"
], Ne = [
	"bufferA",
	"bufferB",
	"bufferC",
	"bufferD"
];
function w(e, t, n) {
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
	if (l(e)) {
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
function Pe(e) {
	return /\.(webm|mp4|ogg|mov)(\?|#|$)/i.test(e);
}
function Fe(e) {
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
function T(e, t, n, r) {
	let i = e.createShader(t);
	if (!i) throw new C("Unable to create shader", r, "");
	return e.shaderSource(i, n), e.compileShader(i), i;
}
function E(e, t, n) {
	if (e.getShaderParameter(t, e.COMPILE_STATUS)) return;
	let r = e.getShaderInfoLog(t) || "";
	throw e.deleteShader(t), new C(`Compile error (${n}): ${r}`, n, r);
}
function Ie(e, t, n) {
	let r = e.createProgram();
	if (!r) throw new C("Unable to create program", "link", "");
	return e.attachShader(r, t), e.attachShader(r, n), e.linkProgram(r), r;
}
function Le(e, t, n) {
	if (e.getProgramParameter(t, e.LINK_STATUS)) return;
	let r = e.getProgramInfoLog(t) || "";
	throw e.deleteProgram(t), new C(`Link error (${n}): ${r}`, "link", r);
}
function Re(e, t) {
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
var ze = !1;
function D(e, t) {
	let n = je(t);
	if (n === "rgba8") return {
		requested: n,
		active: "rgba8",
		internal: e.RGBA8,
		format: e.RGBA,
		type: e.UNSIGNED_BYTE,
		filter: e.LINEAR,
		float: !1
	};
	if (!e.getExtension("EXT_color_buffer_float")) return ze || (ze = !0, console.warn(`[sonic-shader] buffer-format="${n}" indisponible (pas d'EXT_color_buffer_float) → rgba8`)), D(e, "rgba8");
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
function O(e, t, n, r) {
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
function Be(e, t) {
	let n = e.createFramebuffer();
	if (!n) throw Error("Unable to create framebuffer");
	e.bindFramebuffer(e.FRAMEBUFFER, n), e.framebufferTexture2D(e.FRAMEBUFFER, e.COLOR_ATTACHMENT0, e.TEXTURE_2D, t, 0);
	let r = e.checkFramebufferStatus(e.FRAMEBUFFER);
	if (r !== e.FRAMEBUFFER_COMPLETE) throw Error(`Incomplete framebuffer: ${r}`);
	return e.bindFramebuffer(e.FRAMEBUFFER, null), n;
}
function k(e, t, n, r) {
	let i = [O(e, t, n, r), O(e, t, n, r)];
	return {
		textures: i,
		framebuffers: [Be(e, i[0]), Be(e, i[1])],
		index: 0
	};
}
var Ve = 16777216;
function A(e, t) {
	for (let n of t.textures) e.deleteTexture(n);
	for (let n of t.framebuffers) e.deleteFramebuffer(n);
}
function j(e, t) {
	let n = (e ?? "").trim();
	if (!n) {
		let e = (t ?? "").trim();
		return e.startsWith("#") ? {
			kind: "element",
			key: e
		} : xe(e) ? {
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
	if (xe(n)) return {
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
var He = class {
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
		this.canvas = e, this.gl = t, this.bufferFmt = D(t, "rgba8"), this.initGeometry(), this.blackTexture = O(t, 1, 1), t.bindTexture(t.TEXTURE_2D, this.blackTexture), t.texImage2D(t.TEXTURE_2D, 0, t.RGBA8, 1, 1, 0, t.RGBA, t.UNSIGNED_BYTE, new Uint8Array([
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
		let t = D(this.gl, e);
		if (t.active === this.bufferFmt.active && t.filter === this.bufferFmt.filter) return this.bufferFmt = t, t.active;
		if (this.bufferFmt = t, this.width >= 1 && this.height >= 1) for (let e of Ne) {
			let t = this.buffers.get(e);
			t && A(this.gl, t), this.programs.has(e) ? this.buffers.set(e, k(this.gl, this.width, this.height, this.bufferFmt)) : this.buffers.delete(e);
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
		let n = Math.max(1, Math.floor(e)), r = Math.max(1, Math.floor(t)), i = this.maxSide, a = Math.min(1, i / n, i / r, Math.sqrt(Ve / (n * r)));
		return a < 1 && (n = Math.max(1, Math.floor(n * a)), r = Math.max(1, Math.floor(r * a))), [n, r];
	}
	resize(e, t) {
		let [n, r] = this.fitSize(e, t);
		if (n !== this.width || r !== this.height) {
			this.width = n, this.height = r, this.canvas.width = n, this.canvas.height = r;
			for (let e of Ne) {
				let t = this.buffers.get(e);
				t && A(this.gl, t), this.programs.has(e) && this.buffers.set(e, k(this.gl, n, r, this.bufferFmt));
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
		let t = T(this.gl, this.gl.VERTEX_SHADER, Te, "vertex"), n = [];
		for (let r of Me) {
			let i = r === "image" ? e.image : e[r];
			if (!i?.trim()) continue;
			let a = T(this.gl, this.gl.FRAGMENT_SHADER, De(e.common || "", i, this.bufferFmt.float), r);
			n.push({
				pass: r,
				fs: a,
				program: Ie(this.gl, t, a)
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
			E(this.gl, e.vs, "vertex");
		} catch (t) {
			for (let t of e.passes) this.gl.deleteShader(t.fs), this.gl.deleteProgram(t.program);
			throw t;
		}
		this.vertexShader = e.vs;
		let n = [];
		for (let { pass: t, fs: r, program: i } of e.passes) {
			try {
				try {
					E(this.gl, r, t);
				} catch (e) {
					throw this.gl.deleteProgram(i), e;
				}
				try {
					Le(this.gl, i, t);
				} finally {
					this.gl.deleteShader(r);
				}
			} catch (e) {
				if (!(e instanceof C)) throw e;
				n.push({
					err: e,
					pass: t
				});
				continue;
			}
			if (this.programs.set(t, {
				program: i,
				uniforms: Re(this.gl, i)
			}), this.activePasses.push(t), t !== "image" && this.width > 0) {
				let e = this.buffers.get(t);
				e && A(this.gl, e), this.buffers.set(t, k(this.gl, this.width, this.height, this.bufferFmt));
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
		if (!this.programs.has("image")) throw new C("image pass is required", "image", "Missing image shader source");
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
			let a = w(i, r.lastSeq, r.lastSrc);
			if (!a.upload || !a.texSource) continue;
			let o = Fe(a.texSource);
			t.bindTexture(t.TEXTURE_2D, r.texture), t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL, 1), r.width === o.width && r.height === o.height && r.lastSeq > 0 ? t.texSubImage2D(t.TEXTURE_2D, 0, 0, 0, t.RGBA, t.UNSIGNED_BYTE, a.texSource) : (t.texImage2D(t.TEXTURE_2D, 0, t.RGBA8, t.RGBA, t.UNSIGNED_BYTE, a.texSource), r.width = o.width, r.height = o.height), t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL, 0), r.lastSeq = l(i) ? i.frameSeq : (r.lastSeq || 0) + 1, a.nextSrc !== void 0 && (r.lastSrc = a.nextSrc);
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
		return this.external.get(e) ? Promise.resolve() : Pe(e) ? this.loadVideoTexture(e) : new Promise((t, n) => {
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
		return this.timerQueries = this.timerQueries.filter(({ q: t, name: r }) => !e.getQueryParameter(t, e.QUERY_RESULT_AVAILABLE) || (n || Ae(r, e.getQueryParameter(t, e.QUERY_RESULT) / 1e6), e.deleteQuery(t), !1)), t;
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
			for (let e of this.buffers.values()) A(this.gl, e);
			this.buffers.clear();
			for (let e of this.external.values()) e.video && (e.video.pause(), e.video.removeAttribute("src"), e.video.load()), this.gl.deleteTexture(e.texture);
			this.external.clear(), this.blackTexture &&= (this.gl.deleteTexture(this.blackTexture), null), this.vao &&= (this.gl.deleteVertexArray(this.vao), null), e && this.gl.getExtension("WEBGL_lose_context")?.loseContext();
		}
	}
}, Ue = {
	common: "",
	image: "\nvoid mainImage(out vec4 fragColor, in vec2 fragCoord) {\n  vec2 uv = fragCoord / iResolution.xy;\n  vec4 c = texture(iChannel0, uv);\n  float has = step(0.001, c.a + c.r + c.g + c.b);\n  // Souris en UV (origine bas-gauche, comme fragCoord)\n  vec2 muv = iMouse.xy / max(iResolution.xy, vec2(1.0));\n  float m = length(uv - muv);\n  // Halo souris toujours visible + mix global via uParam0\n  float glow = exp(-m * 8.0) * (0.35 + 0.65 * uParam0);\n  vec4 tint = vec4(0.15, 0.45, 0.95, 1.0);\n  vec4 mixed = mix(c, tint, clamp(uParam0 * 0.35 + glow, 0.0, 1.0));\n  float g = 0.15 + 0.25 * uv.y;\n  vec4 grad = vec4(g, g * 0.85 + 0.08 * uParam0, 0.35 + 0.4 * uv.x, 1.0);\n  fragColor = mix(grad, mixed, has);\n}\n",
	bufferA: "",
	bufferB: "",
	bufferC: "",
	bufferD: ""
}, M = class e {
	constructor(e, t) {
		this.backend = "webgl2", this.channelUrls = [
			"",
			"",
			"",
			""
		], this.lastTime = 0, this.disposed = !1, this.channelQueue = Promise.resolve(), this.elementResolver = null, this.canvas = e, this.toy = t, this.applySources();
	}
	static create(t) {
		let n = new He(t);
		return new e(t, n);
	}
	setElementResolver(e) {
		this.elementResolver = e, this.toy.setElementResolver(e);
	}
	async setShader(e) {
		this.assertAlive();
	}
	async setChannel(e, t) {
		return this.channelQueue = this.channelQueue.then(() => this.setChannelNow(e, t)), this.channelQueue;
	}
	async setChannelNow(e, t) {
		this.assertAlive();
		let n = t.trim();
		if (this.channelUrls[e] === n) {
			if (n.startsWith("#")) {
				this.toy.ensureElementTexture(n);
				return;
			}
			n && !this.toy.getTextureSize(n) && await this.toy.ensureTextures([n]);
		} else this.channelUrls[e] = n, this.applySources(), await this.ensureChannelAssets();
	}
	async setChannels(e) {
		return this.channelQueue = this.channelQueue.then(async () => {
			this.assertAlive(), this.channelUrls = [
				e[0].trim(),
				e[1].trim(),
				e[2].trim(),
				e[3].trim()
			], this.applySources(), await this.ensureChannelAssets();
		}), this.channelQueue;
	}
	getTextureSize(e) {
		return this.toy.getTextureSize(e.trim());
	}
	resize(e, t) {
		this.assertAlive(), this.toy.resize(e, t);
	}
	updateLiveChannels(e) {
		this.assertAlive(), this.toy.updateElementTextures(e);
	}
	draw(e) {
		if (this.assertAlive(), this.toy.isLost) return;
		this.elementResolver && this.toy.updateElementTextures(this.elementResolver);
		let t = this.lastTime > 0 ? Math.max(0, e.time - this.lastTime) : 0;
		this.lastTime = e.time;
		let n = {
			time: e.time,
			timeDelta: t,
			frame: Math.floor(e.frame),
			mouse: e.mouse,
			params: e.params
		};
		this.toy.render(n);
	}
	dispose(e = !0) {
		this.disposed || (this.disposed = !0, this.toy.dispose(e));
	}
	async ensureChannelAssets() {
		let e = this.channelUrls.filter((e) => e && !e.startsWith("#"));
		e.length && await this.toy.ensureTextures(e);
		for (let e of this.channelUrls) e.startsWith("#") && this.toy.ensureElementTexture(e);
	}
	applySources() {
		let e = /* @__PURE__ */ new Map([["image", [
			j(this.channelUrls[0], ""),
			j(this.channelUrls[1], ""),
			j(this.channelUrls[2], ""),
			j(this.channelUrls[3], "")
		]]]);
		this.toy.setSources(Ue, e);
	}
	assertAlive() {
		if (this.disposed) throw Error("WebGL2 fallback disposed");
	}
}, N = class extends Error {
	constructor(e, t, n) {
		super(e), this.infoLog = t, this.messages = n, this.name = "WebGpuCompileError";
	}
};
function P(e) {
	let t = String(e ?? "auto").trim().toLowerCase();
	return t === "webgpu" || t === "webgl2" || t === "auto" ? t : "auto";
}
function F(e) {
	let t = String(e ?? "").trim().toLowerCase();
	return t === "particles" || t === "image" ? t : "";
}
// src/addons/webgpu/wgsl-prelude.ts
var I = "fn mainImage(uv: vec2f, fragCoord: vec2f) -> vec4f {\n  _ = fragCoord;\n  let c = iChannel0(uv);\n  if (c.a > 0.001 || c.r + c.g + c.b > 0.001) {\n    return c;\n  }\n  let g = 0.15 + 0.25 * uv.y;\n  return vec4f(g, g * 0.85 + 0.08 * u.params.x, 0.35 + 0.4 * uv.x, 1.0);\n}", L = "struct SonicUniforms {\n  resolution: vec2f,\n  time: f32,\n  frame: f32,\n  mouse: vec4f,\n  params: vec4f,\n}\n\n@group(0) @binding(0) var<uniform> u: SonicUniforms;\n@group(0) @binding(1) var channel0Tex: texture_2d<f32>;\n@group(0) @binding(2) var channel1Tex: texture_2d<f32>;\n@group(0) @binding(3) var channel2Tex: texture_2d<f32>;\n@group(0) @binding(4) var channel3Tex: texture_2d<f32>;\n@group(0) @binding(5) var texSampler: sampler;\n\nfn iChannel0(uv: vec2f) -> vec4f {\n  return textureSample(channel0Tex, texSampler, uv);\n}\nfn iChannel1(uv: vec2f) -> vec4f {\n  return textureSample(channel1Tex, texSampler, uv);\n}\nfn iChannel2(uv: vec2f) -> vec4f {\n  return textureSample(channel2Tex, texSampler, uv);\n}\nfn iChannel3(uv: vec2f) -> vec4f {\n  return textureSample(channel3Tex, texSampler, uv);\n}\n\nstruct VsOut {\n  @builtin(position) position: vec4f,\n  @location(0) uv: vec2f,\n}\n\n@vertex\nfn vs_main(@builtin(vertex_index) vi: u32) -> VsOut {\n  var pos = array<vec2f, 3>(\n    vec2f(-1.0, -1.0),\n    vec2f(3.0, -1.0),\n    vec2f(-1.0, 3.0),\n  );\n  var out: VsOut;\n  out.position = vec4f(pos[vi], 0.0, 1.0);\n  out.uv = pos[vi] * 0.5 + vec2f(0.5);\n  return out;\n}\n\n@fragment\nfn fs_main(in: VsOut) -> @location(0) vec4f {\n  let fragCoord = vec2f(in.uv.x * u.resolution.x, in.uv.y * u.resolution.y);\n  return mainImage(in.uv, fragCoord);\n}";
function R(e) {
	let t = e.trim() || I;
	if (!/\bfn\s+mainImage\s*\(/.test(t)) throw Error("WGSL invalide : définir `fn mainImage(uv: vec2f, fragCoord: vec2f) -> vec4f`.");
	return `${L}\n\n${t}\n`;
}
function z(e, t) {
	if (!Number.isFinite(e) || e < 1) return null;
	let n = L.split("\n").length + 1, r = /^\s*/.exec(t)?.[0] ?? "", i = t.trim() ? (r.match(/\n/g) ?? []).length : 0, a = e - n;
	return a >= 1 ? a + i : null;
}
// src/addons/webgpu/gpu-runtime.ts
var B = 64, V = 4;
function H(e, t, n) {
	return !e || e.width !== t || e.height !== n;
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
async function U(e = navigator.gpu) {
	return await e.requestAdapter({ powerPreference: "high-performance" }) ?? await e.requestAdapter({ powerPreference: "low-power" }) ?? await e.requestAdapter();
}
async function Ge(e) {
	let t = e.createTexture({
		size: [1, 1],
		format: "rgba8unorm",
		usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT
	});
	return e.queue.writeTexture({ texture: t }, new Uint8Array([
		0,
		0,
		0,
		0
	]), { bytesPerRow: 4 }, [1, 1]), t;
}
var W = class e {
	constructor(e, t, n, r) {
		this.backend = "webgpu", this.pipeline = null, this.channelTextures = [
			null,
			null,
			null,
			null
		], this.channelViews = [
			null,
			null,
			null,
			null
		], this.channelSizes = [
			null,
			null,
			null,
			null
		], this.channelUrls = [
			"",
			"",
			"",
			""
		], this.channelLastSeq = [
			0,
			0,
			0,
			0
		], this.channelLastSrc = [
			void 0,
			void 0,
			void 0,
			void 0
		], this.placeholder = null, this.placeholderView = null, this.bindGroup = null, this.disposed = !1, this.channelLoadTokens = [
			0,
			0,
			0,
			0
		], this.canvas = e, this.device = t, this.context = n, this.format = r, this.uniformBuffer = t.createBuffer({
			size: B,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		}), this.sampler = t.createSampler({
			magFilter: "linear",
			minFilter: "linear",
			addressModeU: "clamp-to-edge",
			addressModeV: "clamp-to-edge"
		});
	}
	static async probe() {
		let e = navigator.gpu;
		if (!e) return "WebGPU indisponible (pas de navigator.gpu)";
		try {
			let t = await U(e);
			return t ? ((await t.requestDevice()).destroy(), null) : "WebGPU adapter indisponible";
		} catch (e) {
			return e instanceof Error ? e.message : String(e);
		}
	}
	static async create(t) {
		let n = navigator.gpu;
		if (!n) throw Error("WebGPU indisponible (pas de navigator.gpu)");
		let r = await U(n);
		if (!r) throw Error("WebGPU adapter indisponible");
		let i = await r.requestDevice(), a = t.getContext("webgpu");
		if (!a) throw i.destroy(), Error("WebGPU canvas context indisponible");
		let o = navigator.gpu.getPreferredCanvasFormat();
		a.configure({
			device: i,
			format: o,
			alphaMode: "premultiplied"
		});
		let s = new e(t, i, a, o);
		return s.placeholder = await Ge(i), s.placeholderView = s.placeholder.createView(), s;
	}
	async setShader(e) {
		this.assertAlive();
		let t;
		try {
			t = R(e);
		} catch (e) {
			throw new N(e instanceof Error ? e.message : String(e));
		}
		let n = this.device.createShaderModule({ code: t }), r = (await n.getCompilationInfo()).messages.filter((e) => e.type === "error");
		if (r.length) throw new N("WGSL compile error", r.map((e) => e.message).join("\n"), r.map((t) => {
			let n = z(t.lineNum, e);
			return {
				line: n,
				column: n !== null && t.linePos > 0 ? t.linePos : null,
				message: t.message
			};
		}));
		this.pipeline = this.device.createRenderPipeline({
			layout: "auto",
			vertex: {
				module: n,
				entryPoint: "vs_main"
			},
			fragment: {
				module: n,
				entryPoint: "fs_main",
				targets: [{ format: this.format }]
			},
			primitive: { topology: "triangle-list" }
		}), this.bindGroup = null;
	}
	async setChannel(e, t) {
		this.assertAlive();
		let n = t.trim();
		if (n.startsWith("#")) {
			this.bindElementChannel(e, n);
			return;
		}
		if (this.channelUrls[e] === n && this.channelTextures[e]) return;
		this.channelUrls[e] = n, this.channelLastSeq[e] = 0, this.channelLastSrc[e] = void 0;
		let r = ++this.channelLoadTokens[e];
		if (!n) {
			this.destroyChannel(e), this.bindGroup = null;
			return;
		}
		let i = await Ke(n);
		r !== this.channelLoadTokens[e] || this.disposed || this.uploadExternal(e, i, !1);
	}
	updateLiveChannels(e) {
		this.assertAlive();
		for (let t = 0; t < V; t++) {
			let n = this.channelUrls[t];
			if (!n.startsWith("#")) continue;
			let r = e(n), i = w(r, this.channelLastSeq[t], this.channelLastSrc[t]);
			i.upload && i.texSource && (this.uploadExternal(t, i.texSource, !0), l(r) ? this.channelLastSeq[t] = r.frameSeq : this.channelLastSeq[t] = (this.channelLastSeq[t] || 0) + 1, i.nextSrc !== void 0 && (this.channelLastSrc[t] = i.nextSrc));
		}
	}
	getTextureSize(e) {
		let t = this.channelUrls.indexOf(e.trim());
		return t < 0 ? null : this.channelSizes[t];
	}
	resize(e, t) {
		this.assertAlive();
		let n = Math.max(1, Math.floor(e)), r = Math.max(1, Math.floor(t));
		(this.canvas.width !== n || this.canvas.height !== r) && (this.canvas.width = n, this.canvas.height = r, this.context.configure({
			device: this.device,
			format: this.format,
			alphaMode: "premultiplied"
		}));
	}
	draw(e) {
		if (this.assertAlive(), !this.pipeline || !this.placeholderView) return;
		this.writeUniforms(e), this.bindGroup ||= this.device.createBindGroup({
			layout: this.pipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: this.uniformBuffer }
				},
				{
					binding: 1,
					resource: this.channelViews[0] ?? this.placeholderView
				},
				{
					binding: 2,
					resource: this.channelViews[1] ?? this.placeholderView
				},
				{
					binding: 3,
					resource: this.channelViews[2] ?? this.placeholderView
				},
				{
					binding: 4,
					resource: this.channelViews[3] ?? this.placeholderView
				},
				{
					binding: 5,
					resource: this.sampler
				}
			]
		});
		let t = this.device.createCommandEncoder(), n = t.beginRenderPass({ colorAttachments: [{
			view: this.context.getCurrentTexture().createView(),
			clearValue: {
				r: 0,
				g: 0,
				b: 0,
				a: 1
			},
			loadOp: "clear",
			storeOp: "store"
		}] });
		n.setPipeline(this.pipeline), n.setBindGroup(0, this.bindGroup), n.draw(3), n.end(), this.device.queue.submit([t.finish()]);
	}
	dispose(e = !1) {
		if (!this.disposed) {
			this.disposed = !0;
			for (let e = 0; e < V; e++) this.channelLoadTokens[e]++, this.destroyChannel(e);
			this.placeholder?.destroy(), this.placeholder = null, this.placeholderView = null, this.uniformBuffer.destroy(), this.pipeline = null, this.bindGroup = null;
			try {
				this.context.unconfigure();
			} catch {}
			if (e) try {
				this.device.destroy();
			} catch {}
		}
	}
	bindElementChannel(e, t) {
		if (!(this.channelUrls[e] === t && this.channelTextures[e]) && (this.channelUrls[e] = t, this.channelLastSeq[e] = 0, this.channelLastSrc[e] = void 0, this.channelLoadTokens[e]++, !this.channelTextures[e])) {
			let t = this.device.createTexture({
				size: [1, 1],
				format: "rgba8unorm",
				usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT
			});
			this.device.queue.writeTexture({ texture: t }, new Uint8Array([
				0,
				0,
				0,
				255
			]), { bytesPerRow: 4 }, [1, 1]), this.channelTextures[e] = t, this.channelViews[e] = t.createView(), this.channelSizes[e] = {
				width: 1,
				height: 1
			}, this.bindGroup = null;
		}
	}
	uploadExternal(e, t, n) {
		let { width: r, height: i } = We(t), a = Math.max(1, r), o = Math.max(1, i), s = this.channelTextures[e];
		if (s && !H(this.channelSizes[e], a, o)) {
			this.device.queue.copyExternalImageToTexture({
				source: t,
				flipY: n
			}, { texture: s }, [a, o]);
			return;
		}
		let c = this.device.createTexture({
			size: [a, o],
			format: "rgba8unorm",
			usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT
		});
		this.device.queue.copyExternalImageToTexture({
			source: t,
			flipY: n
		}, { texture: c }, [a, o]), this.destroyChannel(e), this.channelTextures[e] = c, this.channelViews[e] = c.createView(), this.channelSizes[e] = {
			width: a,
			height: o
		}, this.bindGroup = null;
	}
	writeUniforms(e) {
		let t = /* @__PURE__ */ new ArrayBuffer(B), n = new Float32Array(t);
		n[0] = e.width, n[1] = e.height, n[2] = e.time, n[3] = e.frame, n[4] = e.mouse[0], n[5] = e.mouse[1], n[6] = e.mouse[2], n[7] = e.mouse[3], n[8] = e.params[0], n[9] = e.params[1], n[10] = e.params[2], n[11] = e.params[3], this.device.queue.writeBuffer(this.uniformBuffer, 0, t);
	}
	destroyChannel(e) {
		this.channelTextures[e]?.destroy(), this.channelTextures[e] = null, this.channelViews[e] = null, this.channelSizes[e] = null;
	}
	assertAlive() {
		if (this.disposed) throw Error("WebGPU runtime disposed");
	}
};
async function Ke(e) {
	let t = await fetch(e);
	if (!t.ok) throw Error(`Failed to load texture: ${e}`);
	let n = await t.blob();
	return createImageBitmap(n);
}
// src/addons/webgpu/out-frame.ts
function G(e, t) {
	let n = e;
	for (let [e, r] of Object.entries(t)) if (r !== void 0) try {
		n[e]?.set?.(r);
	} catch {}
}
function qe(e) {
	if (e.outEventListeners > 0 || e.frameOut && e.outPublisher) return !0;
	let t = e.outPublisher;
	if (!t?._proxies_) return !1;
	for (let e of [...ue, ...fe]) if (t._proxies_.get(e)?.hasListener?.()) return !0;
	return !1;
}
function Je(e, t, n) {
	if (!qe(e) || t - e.lastOutAt < e.outInterval) return;
	e.lastOutAt = t;
	let r = {
		time: n,
		frame: e.frame,
		mouseX: e.mouseVec[0],
		mouseY: e.mouseVec[1],
		hovering: e.hovering,
		param0: e.param0,
		param1: e.param1,
		param2: e.param2,
		param3: e.param3,
		backend: e.runtime?.backend
	};
	e.dispatchEvent(new CustomEvent("out", {
		detail: r,
		bubbles: !0,
		composed: !0
	}));
	let i = e.outPublisher;
	if (i) {
		let t = S.resolveFormProviderId(e) === (e.outDataProvider?.trim() || S.resolveFormProviderId(e)), n = {
			time: r.time,
			frame: r.frame,
			mouseX: r.mouseX,
			mouseY: r.mouseY,
			hovering: r.hovering
		};
		if (!t) for (let e of de) n[e] = r[e];
		G(i, n);
	}
	e.frameOut && Ye(e);
}
async function Ye(e) {
	if (e.frameOutBusy || !e.runtime) return;
	let t = e.runtime.canvas;
	if (t.width < 1 || t.height < 1) return;
	e.frameOutBusy = !0;
	let n = ++e.frameOutSeq, r = t.width, i = t.height;
	try {
		let a = await new Promise((e) => {
			try {
				t.toBlob((t) => e(t), "image/png");
			} catch {
				e(null);
			}
		});
		if (n !== e.frameOutSeq || !a || !e.outPublisher) return;
		let o = URL.createObjectURL(a);
		Xe(e), e.lastFrameUrl = o, G(e.outPublisher, {
			frameUrl: o,
			snapshot: {
				url: o,
				width: r,
				height: i,
				mime: "image/png"
			}
		});
	} finally {
		n === e.frameOutSeq && (e.frameOutBusy = !1);
	}
}
function Xe(e) {
	e.lastFrameUrl &&= (ie([e.lastFrameUrl]), "");
}
var K = {
	hasOutConsumer: qe,
	writeKeys: G,
	maybePublishOut: Je,
	publishFrameSnapshot: Ye,
	revokeFrameUrl: Xe
}, q = 1200, J = 4, Ze = 4, Qe = 64, $e = 6, et = 16, tt = "\nstruct Uniforms {\n  resolution: vec2f,\n  time: f32,\n  dt: f32,\n  mouse: vec2f,\n  _pad: vec2f,\n  params: vec4f,\n}\n", nt = `
${tt}
struct Particle {
  pos: vec2f,
  vel: vec2f,
}
const COUNT: u32 = ${q}u;
@group(0) @binding(0) var<uniform> u: Uniforms;
@group(0) @binding(1) var<storage, read_write> particles: array<Particle, COUNT>;

@compute @workgroup_size(${Qe})
fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x;
  if (i >= COUNT) { return; }
  var p = particles[i];
  let speed = 0.35 + u.params.x * 2.2;
  let attract = u.params.y;
  let damp = 0.98;
  var force = vec2f(0.0);
  if (attract > 0.001 && length(u.mouse) > 0.5) {
    let toM = u.mouse - p.pos;
    let d = max(length(toM), 12.0);
    force += normalize(toM) * (attract * 6000.0 / (d * d));
  }
  let c = u.resolution * 0.5;
  let toC = p.pos - c;
  force += vec2f(-toC.y, toC.x) * 0.0025 * speed;
  let stepDt = max(u.dt, 0.008);
  p.vel = (p.vel + force * stepDt) * damp;
  p.pos += p.vel * stepDt * 60.0 * speed;
  if (p.pos.x < 0.0) { p.pos.x += u.resolution.x; }
  if (p.pos.x > u.resolution.x) { p.pos.x -= u.resolution.x; }
  if (p.pos.y < 0.0) { p.pos.y += u.resolution.y; }
  if (p.pos.y > u.resolution.y) { p.pos.y -= u.resolution.y; }
  particles[i] = p;
}
`, rt = `
${tt}
struct Particle {
  pos: vec2f,
  vel: vec2f,
}
const COUNT: u32 = ${q}u;
struct VsOut {
  @builtin(position) position: vec4f,
  @location(0) speed: f32,
  @location(1) local: vec2f,
}
@group(0) @binding(0) var<uniform> u: Uniforms;
@group(0) @binding(1) var<storage, read> particles: array<Particle, COUNT>;

@vertex
fn vs_main(@builtin(vertex_index) vi: u32) -> VsOut {
  let i = vi / 6u;
  let c = vi % 6u;
  var local = vec2f(0.0);
  if (c == 0u) { local = vec2f(-1.0, -1.0); }
  else if (c == 1u) { local = vec2f(1.0, -1.0); }
  else if (c == 2u) { local = vec2f(-1.0, 1.0); }
  else if (c == 3u) { local = vec2f(-1.0, 1.0); }
  else if (c == 4u) { local = vec2f(1.0, -1.0); }
  else { local = vec2f(1.0, 1.0); }

  let p = particles[i];
  let radius = 2.8;
  let pos = p.pos + local * radius;
  let ndc = (pos / max(u.resolution, vec2f(1.0))) * 2.0 - vec2f(1.0);
  var out: VsOut;
  out.position = vec4f(ndc.x, -ndc.y, 0.0, 1.0);
  out.speed = length(p.vel);
  out.local = local;
  return out;
}

@fragment
fn fs_main(in: VsOut) -> @location(0) vec4f {
  let d = length(in.local);
  if (d > 1.0) { discard; }
  let soft = 1.0 - smoothstep(0.55, 1.0, d);
  let t = clamp(in.speed * 0.08, 0.0, 1.0);
  let col = mix(vec3f(0.25, 0.65, 1.0), vec3f(1.0, 0.5, 0.2), t);
  return vec4f(col * soft, soft);
}
`, it = class e {
	constructor(e, t) {
		this.device = null, this.context = null, this.format = "bgra8unorm", this.uniformBuffer = null, this.particleBuffer = null, this.computePipeline = null, this.renderPipeline = null, this.bindGroup = null, this.ctx2d = null, this.lastTime = 0, this.disposed = !1, this.seeded = !1, this.canvas = e, this.backend = t, this.cpu = new Float32Array(q * J);
	}
	static async create(t) {
		let n = navigator.gpu;
		if (n) try {
			let r = await U(n);
			if (r) {
				let i = await r.requestDevice(), a = t.getContext("webgpu");
				if (a) {
					let r = n.getPreferredCanvasFormat();
					a.configure({
						device: i,
						format: r,
						alphaMode: "premultiplied"
					});
					let o = new e(t, "webgpu");
					return o.device = i, o.context = a, o.format = r, o.initGpu(), o;
				}
				i.destroy();
			}
		} catch {}
		let r = t.getContext("2d", { alpha: !0 });
		if (!r) throw Error("Particles: ni WebGPU ni Canvas2D");
		let i = new e(t, "canvas2d");
		return i.ctx2d = r, i;
	}
	async setShader(e) {}
	async setChannel(e, t) {}
	getTextureSize(e) {
		return null;
	}
	resize(e, t) {
		let n = Math.max(1, Math.floor(e)), r = Math.max(1, Math.floor(t));
		(this.canvas.width !== n || this.canvas.height !== r) && (this.canvas.width = n, this.canvas.height = r, this.context && this.device && this.context.configure({
			device: this.device,
			format: this.format,
			alphaMode: "premultiplied"
		}), this.seed(n, r));
	}
	draw(e) {
		if (this.disposed || e.width < 2 || e.height < 2) return;
		this.seeded || this.seed(e.width, e.height);
		let t = this.lastTime > 0 ? Math.min(.05, Math.max(.001, e.time - this.lastTime)) : .016;
		this.lastTime = e.time, this.backend === "webgpu" ? this.drawGpu(e, t) : this.drawCpu(e, t);
	}
	dispose(e = !0) {
		if (!this.disposed) {
			this.disposed = !0, this.uniformBuffer?.destroy(), this.particleBuffer?.destroy();
			try {
				this.context?.unconfigure();
			} catch {}
			this.device?.destroy(), this.device = null;
		}
	}
	initGpu() {
		let e = this.device;
		this.uniformBuffer = e.createBuffer({
			size: 64,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		}), this.particleBuffer = e.createBuffer({
			size: q * J * Ze,
			usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
		});
		let t = e.createShaderModule({ code: nt }), n = e.createShaderModule({ code: rt });
		this.computePipeline = e.createComputePipeline({
			layout: "auto",
			compute: {
				module: t,
				entryPoint: "cs_main"
			}
		}), this.renderPipeline = e.createRenderPipeline({
			layout: "auto",
			vertex: {
				module: n,
				entryPoint: "vs_main"
			},
			fragment: {
				module: n,
				entryPoint: "fs_main",
				targets: [{
					format: this.format,
					blend: {
						color: {
							srcFactor: "src-alpha",
							dstFactor: "one-minus-src-alpha",
							operation: "add"
						},
						alpha: {
							srcFactor: "one",
							dstFactor: "one-minus-src-alpha",
							operation: "add"
						}
					}
				}]
			},
			primitive: { topology: "triangle-list" }
		});
	}
	ensureBindGroups() {
		let e = this.device;
		this.computePipeline && this.renderPipeline && (this.bindGroup ||= e.createBindGroup({
			layout: this.computePipeline.getBindGroupLayout(0),
			entries: [{
				binding: 0,
				resource: { buffer: this.uniformBuffer }
			}, {
				binding: 1,
				resource: { buffer: this.particleBuffer }
			}]
		}));
	}
	drawGpu(e, t) {
		let n = this.device, r = this.context;
		if (!this.computePipeline || !this.renderPipeline) return;
		let i = {
			...e,
			mouse: [
				e.mouse[0],
				e.height - e.mouse[1],
				e.mouse[2],
				e.height - e.mouse[3]
			]
		};
		this.writeUniforms(i, t), this.ensureBindGroups();
		let a = n.createBindGroup({
			layout: this.renderPipeline.getBindGroupLayout(0),
			entries: [{
				binding: 0,
				resource: { buffer: this.uniformBuffer }
			}, {
				binding: 1,
				resource: { buffer: this.particleBuffer }
			}]
		}), o = n.createCommandEncoder(), s = o.beginComputePass();
		s.setPipeline(this.computePipeline), s.setBindGroup(0, this.bindGroup), s.dispatchWorkgroups(Math.ceil(q / Qe)), s.end();
		let c = o.beginRenderPass({ colorAttachments: [{
			view: r.getCurrentTexture().createView(),
			clearValue: {
				r: .04,
				g: .05,
				b: .08,
				a: 1
			},
			loadOp: "clear",
			storeOp: "store"
		}] });
		c.setPipeline(this.renderPipeline), c.setBindGroup(0, a), c.draw(q * $e), c.end(), n.queue.submit([o.finish()]);
	}
	drawCpu(e, t) {
		let n = this.ctx2d, r = e.width, i = e.height, a = .35 + e.params[0] * 2.2, o = e.params[1], s = e.mouse[0], c = i - e.mouse[1];
		for (let e = 0; e < q; e++) {
			let n = e * J, l = this.cpu[n], u = this.cpu[n + 1], d = this.cpu[n + 2], f = this.cpu[n + 3], p = 0, m = 0;
			if (o > .001 && (s > .5 || c > .5)) {
				let e = s - l, t = c - u, n = Math.max(Math.hypot(e, t), 8), r = o * 4e3 / (n * n);
				p += e / n * r, m += t / n * r;
			}
			let h = r * .5, ee = i * .5;
			p += -(u - ee) * 8e-4 * a, m += (l - h) * 8e-4 * a, d = (d + p * t) * .985, f = (f + m * t) * .985, l += d * t * 60 * a, u += f * t * 60 * a, l < 0 && (l += r), l > r && (l -= r), u < 0 && (u += i), u > i && (u -= i), this.cpu[n] = l, this.cpu[n + 1] = u, this.cpu[n + 2] = d, this.cpu[n + 3] = f;
		}
		n.fillStyle = "rgb(10, 12, 20)", n.fillRect(0, 0, r, i);
		for (let e = 0; e < q; e++) {
			let t = e * J, r = Math.hypot(this.cpu[t + 2], this.cpu[t + 3]), i = Math.min(1, r * .08);
			n.fillStyle = `rgba(${Math.round(51 + i * 204)},${Math.round(140 - i * 25)},${Math.round(255 - i * 204)},0.85)`, n.fillRect(this.cpu[t], this.cpu[t + 1], 2, 2);
		}
	}
	writeUniforms(e, t) {
		let n = new Float32Array(et);
		n[0] = e.width, n[1] = e.height, n[2] = e.time, n[3] = t, n[4] = e.mouse[0], n[5] = e.mouse[1], n[6] = 0, n[7] = 0, n[8] = e.params[0], n[9] = e.params[1], n[10] = e.params[2], n[11] = e.params[3], this.device.queue.writeBuffer(this.uniformBuffer, 0, n.buffer, n.byteOffset, n.byteLength);
	}
	seed(e, t) {
		for (let n = 0; n < q; n++) {
			let r = n * J;
			this.cpu[r] = Math.random() * e, this.cpu[r + 1] = Math.random() * t, this.cpu[r + 2] = (Math.random() - .5) * 2, this.cpu[r + 3] = (Math.random() - .5) * 2;
		}
		this.device && this.particleBuffer && this.device.queue.writeBuffer(this.particleBuffer, 0, this.cpu.buffer, this.cpu.byteOffset, this.cpu.byteLength), this.seeded = !0;
	}
};
// src/addons/webgpu/pointer.ts
function Y(e, t) {
	if (!e.mouseActive || !e.runtime) return;
	let n = e.getBoundingClientRect();
	if (n.width < 1 || n.height < 1) return;
	let r = e.runtime.canvas.width / Math.max(n.width, 1), i = (t.clientX - n.left) * r, a = (n.height - (t.clientY - n.top)) * r;
	if (e.mouseVec[0] = i, e.mouseVec[1] = a, !e.raf && e.ready && e.runtime) {
		let t = e.startTime ? (performance.now() - e.startTime) / 1e3 : 0;
		e.runtime.draw({
			width: e.runtime.canvas.width,
			height: e.runtime.canvas.height,
			time: t,
			frame: e.frame,
			mouse: e.mouseVec,
			params: [
				e.param0,
				e.param1,
				e.param2,
				e.param3
			]
		});
	}
}
function at(e, t) {
	Y(e, t);
}
function ot(e, t) {
	Y(e, t), e.mouseVec[2] = e.mouseVec[0], e.mouseVec[3] = e.mouseVec[1];
}
function st(e) {
	e.mouseVec[2] = 0, e.mouseVec[3] = 0;
}
function ct(e) {
	e.hovering = !0;
}
function lt(e) {
	e.hovering = !1, e.mouseVec[2] = 0, e.mouseVec[3] = 0;
}
var X = {
	pointerToMouse: Y,
	onMove: at,
	onDown: ot,
	onUp: st,
	onEnter: ct,
	onLeave: lt
};
// src/shared/audio/dp.ts
function ut(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var dt = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function ft(e, t) {
	let n = c(e), r = null, i = !1, a = (e) => {
		let n = ut(e);
		r = dt(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = ut(n.get()), a = dt(e);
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
function pt(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/addons/webgpu/state.ts
var mt = {
	status: "idle",
	error: null,
	errors: [],
	activeBackend: null,
	backendLog: [],
	notice: null,
	playing: !1
};
function ht(e) {
	if (typeof e == "boolean") return e;
	if (typeof e == "number" && Number.isFinite(e)) return e !== 0;
	if (e === "true") return !0;
	if (e === "false") return !1;
}
function gt(e) {
	let t = e && typeof e == "object" ? e : {}, n = {}, r = [], i = (e) => t[e] !== void 0 && t[e] !== null;
	for (let e of ["play", "mouse"]) {
		if (!i(e)) continue;
		let a = ht(t[e]);
		a === void 0 ? r.push(e) : n[e] = a;
	}
	if (i("backend")) {
		let e = String(t.backend).trim().toLowerCase();
		e === "auto" || e === "webgpu" || e === "webgl2" ? n.backend = e : r.push("backend");
	}
	if (i("dprMax")) {
		let e = pt(t.dprMax, .25, 4);
		e === void 0 ? r.push("dprMax") : n.dprMax = e;
	}
	return i("shader") && (typeof t.shader != "string" || t.shader.length > 2e5 ? r.push("shader") : t.shader.trim() && (n.shader = t.shader)), {
		live: n,
		invalid: r
	};
}
function _t(e) {
	return e.line === null ? "" : `ligne ${e.line}${e.column === null ? "" : `:${e.column}`} : `;
}
function Z(e) {
	if (e instanceof N) {
		let t = e.messages?.length ? e.messages.map((e) => ({ ...e })) : [{
			line: null,
			column: null,
			message: e.infoLog || e.message
		}], n = `${_t(t[0])}${t[0].message}`;
		return {
			error: /^WGSL/i.test(n) ? n : `WGSL : ${n}`,
			errors: t
		};
	}
	let t = e instanceof Error ? e.message : String(e);
	return {
		error: t,
		errors: [{
			line: null,
			column: null,
			message: t
		}]
	};
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function Q(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/webgpu/webgpu.ts
var vt = "sonic-webgpu", $ = class extends e {
	constructor(...e) {
		super(...e), this.shader = "", this.kernel = "", this.backendPrefer = "auto", this.activeBackend = "", this.channel0 = "", this.channel1 = "", this.channel2 = "", this.channel3 = "", this.play = !0, this.mouse = !0, this.releaseOffscreen = !1, this.dprMax = 2, this.param0 = 0, this.param1 = 0, this.param2 = 0, this.param3 = 0, this.dataProvider = "", this.outDataProvider = "", this.outInterval = 80, this.frameOut = !1, this.aspectRatio = "", this.params = "", this.errorMessage = "", this.fallbackNotice = "", this.stateValue = {
			...mt,
			errors: [],
			backendLog: []
		}, this.lastStateJson = "", this.live = {}, this.liveInvalidKey = "", this.unsubParams = null, this.liveTimer = null, this.liveRestart = !1, this.liveRecompile = !1, this.rebootPending = !1, this.canvasEl = null, this.runtime = null, this.raf = 0, this.startTime = 0, this.frame = 0, this.frameSeq = 0, this.mouseVec = [
			0,
			0,
			0,
			0
		], this.remoteTarget = null, this.hovering = !1, this.outEventListeners = 0, this.releasing = !1, this.inView = !0, this.resizeObserver = null, this.intersectionObserver = null, this.rebuildToken = 0, this.frameConsumers = new d(), this.ready = !1, this.boot = null, this.formPublisher = null, this.outPublisher = null, this.lastOutAt = 0, this.lastFrameUrl = "", this.frameOutBusy = !1, this.frameOutSeq = 0, this.onFormMutation = () => {
			let e = this.formPublisher?.get() ?? {};
			S.applyFormParams(this, e);
		}, this.onPointerMove = (e) => X.onMove(this, e), this.onPointerDown = (e) => X.onDown(this, e), this.onPointerUp = () => X.onUp(this), this.onPointerEnter = () => X.onEnter(this), this.onPointerLeave = () => X.onLeave(this);
	}
	static {
		this.styles = t`
    :host {
      display: block;
      position: relative;
      width: 100%;
      max-width: 100%;
      height: auto;
      aspect-ratio: var(--sonic-webgpu-ar, 16 / 9);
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
    .stage {
      position: absolute;
      inset: 0;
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
    .notice {
      position: absolute;
      left: 0.5rem;
      bottom: 0.5rem;
      z-index: 1;
      padding: 0.25rem 0.5rem;
      border-radius: 0.25rem;
      background: rgba(0, 0, 0, 0.65);
      color: #fbbf24;
      font-size: 11px;
      pointer-events: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.addEventListener("pointermove", this.onPointerMove), this.addEventListener("pointerdown", this.onPointerDown), this.addEventListener("pointerup", this.onPointerUp), this.addEventListener("pointerleave", this.onPointerLeave), this.addEventListener("pointerenter", this.onPointerEnter), this.bindFormProvider(), this.bindOutPublisher(), this.listenParams(), this.lastStateJson = "", this.publishState({});
	}
	addEventListener(e, t, n) {
		e === "out" && t && this.outEventListeners++, super.addEventListener(e, t, n);
	}
	removeEventListener(e, t, n) {
		e === "out" && t && (this.outEventListeners = Math.max(0, this.outEventListeners - 1)), super.removeEventListener(e, t, n);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.removeEventListener("pointermove", this.onPointerMove), this.removeEventListener("pointerdown", this.onPointerDown), this.removeEventListener("pointerup", this.onPointerUp), this.removeEventListener("pointerleave", this.onPointerLeave), this.removeEventListener("pointerenter", this.onPointerEnter), this.unbindFormProvider(), this.unsubParams?.(), this.unsubParams = null, this.liveTimer && clearTimeout(this.liveTimer), this.liveTimer = null, this.liveRestart = !1, this.liveRecompile = !1, this.rebootPending = !1, this.revokeFrameUrl(), this.frameConsumers.clear(), this.frameOutSeq++, this.frameOutBusy = !1, this.resizeObserver?.disconnect(), this.intersectionObserver?.disconnect(), this.rebuildToken++, this.releasing = !0, this.releaseRuntime(), this.outPublisher = null, this.releasing = !1;
	}
	firstUpdated() {
		this.ensureCanvas(), this.resizeObserver = new ResizeObserver(() => {
			this.syncSize(), this.ready && this.runtime && this.syncPlayback();
		}), this.resizeObserver.observe(this), this.intersectionObserver = new IntersectionObserver((e) => {
			this.inView = e.some((e) => e.isIntersecting), this.syncVisibility();
		}, {
			threshold: 0,
			rootMargin: "80px 0px"
		}), this.intersectionObserver.observe(this), this.bindFormProvider(), this.bindOutPublisher(), requestAnimationFrame(() => {
			this.ensureRuntime();
		});
	}
	updated(e) {
		e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), (e.has("dataProvider") || e.has("outDataProvider")) && this.isConnected && (this.bindOutPublisher(), this.lastStateJson = "", this.publishState({})), e.has("fallbackNotice") && this.publishState({ notice: this.fallbackNotice || null }), e.has("mouse") && this.syncCursor(), (e.has("backendPrefer") || e.has("kernel")) && (this.runtime || this.boot) ? this.restartRuntime() : this.runtime && (["shader", ...y].some((t) => e.has(t)) && (e.has("shader") && this.noteShaderOnFallback(), this.rebuild()), e.has("play") && this.syncPlayback(), (e.has("dataProvider") || e.has("outDataProvider")) && (this.bindFormProvider(), this.bindOutPublisher()), e.has("aspectRatio") && this.applyAspectRatio());
	}
	listenParams() {
		this.unsubParams?.(), this.unsubParams = null;
		let e = this.params?.trim();
		e ? this.unsubParams = ft(e, (e) => {
			let { live: t, invalid: n } = gt(e), r = n.join(",");
			r && r !== this.liveInvalidKey && console.warn(`${v} params : valeur refusée pour ${r}`), this.liveInvalidKey = r, this.applyLive(t);
		}) : Object.keys(this.live).length && this.applyLive({});
	}
	applyLive(e) {
		let t = {
			play: this.effPlay,
			mouse: this.mouseActive,
			backend: this.effBackend,
			dprMax: this.effDprMax,
			shader: this.effShader
		};
		this.live = e, t.play !== this.effPlay && this.syncPlayback(), t.mouse !== this.mouseActive && (this.syncCursor(), this.mouseActive || X.onUp(this)), t.dprMax !== this.effDprMax && this.syncSize(), t.backend !== this.effBackend && (this.liveRestart = !0), t.shader !== this.effShader && (this.liveRecompile = !0), (this.liveRestart || this.liveRecompile) && (this.liveTimer && clearTimeout(this.liveTimer), this.liveTimer = setTimeout(() => this.flushLive(), 150));
	}
	flushLive() {
		this.liveTimer = null;
		let e = this.liveRestart, t = this.liveRecompile;
		this.liveRestart = !1, this.liveRecompile = !1, this.isConnected && (e ? this.restartRuntime() : t && this.runtime && (this.noteShaderOnFallback(), this.rebuild()));
	}
	restartRuntime() {
		this.boot && !this.runtime ? this.rebootPending = !0 : (this.releaseRuntime(), this.activeBackend = "", this.publishState({
			status: "compiling",
			error: null,
			errors: [],
			activeBackend: null,
			notice: null,
			playing: !1
		}), this.ensureRuntime());
	}
	noteShaderOnFallback() {
		this.runtime?.backend === "webgl2" && (this.fallbackNotice = this.effShader.trim() ? "WebGL2 (fallback) — WGSL ignoré, canaux/params OK" : "WebGL2 (fallback)");
	}
	syncCursor() {
		this.canvasEl && (this.canvasEl.style.cursor = this.mouseActive ? "crosshair" : "default");
	}
	get effPlay() {
		return this.live.play ?? this.play;
	}
	get mouseActive() {
		return this.live.mouse ?? this.mouse;
	}
	get effBackend() {
		return this.live.backend ?? P(this.backendPrefer);
	}
	get effDprMax() {
		let e = this.live.dprMax ?? this.dprMax;
		return Number.isFinite(e) && e > 0 ? e : 2;
	}
	get effShader() {
		return this.live.shader ?? this.shader;
	}
	publishState(e) {
		let t = {
			...this.stateValue,
			...e
		}, n = JSON.stringify(t);
		if (this.stateValue = t, n === this.lastStateJson) return;
		this.lastStateJson = n, this.outPublisher || this.bindOutPublisher();
		let r = this.outPublisher;
		if (r) {
			let e = JSON.parse(n);
			K.writeKeys(r, e);
		}
		this.dispatchEvent(new CustomEvent("webgpu-state", {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	notePlaying(e) {
		this.stateValue.playing !== e && this.publishState({ playing: e });
	}
	applyAspectRatio(e) {
		let t = this.aspectRatio.trim();
		if (t) {
			this.style.setProperty("--sonic-webgpu-ar", t.includes("/") ? t : t.replace(":", " / "));
			return;
		}
		let n = e || this.channel0, r = n ? this.runtime?.getTextureSize(n) : null;
		r ? this.style.setProperty("--sonic-webgpu-ar", `${r.width} / ${r.height}`) : this.style.removeProperty("--sonic-webgpu-ar");
	}
	unbindFormProvider() {
		S.unbindFormProvider(this);
	}
	bindFormProvider() {
		S.bindFormProvider(this);
	}
	bindOutPublisher() {
		S.bindOutPublisher(this);
	}
	applyRemoteMouse() {
		S.applyRemoteMouse(this);
	}
	ensureRuntime() {
		return this.runtime || this.releasing ? this.boot ?? Promise.resolve() : (this.boot ||= this.bootRuntime().finally(() => {
			this.boot = null, this.rebootPending && (this.rebootPending = !1, this.isConnected && this.restartRuntime());
		}), this.boot);
	}
	async bootRuntime() {
		this.ensureCanvas(), this.publishState({
			status: "compiling",
			error: null,
			errors: []
		});
		let e = this.effBackend, t = F(this.kernel), n = [];
		try {
			let r = null;
			if (t === "particles") try {
				r = await it.create(this.ensureCanvas()), n.push(`particles:${r.backend}`);
			} catch (e) {
				let t = e instanceof Error ? e.message : String(e);
				throw Error(`particles:${t}`);
			}
			else {
				let t = () => {
					try {
						return r = M.create(this.ensureCanvas()), n.push("webgl2:ok"), !0;
					} catch (e) {
						let t = e instanceof Error ? e.message : String(e);
						return n.push(`webgl2:${t}`), console.warn(`${v} WebGL2 failed:`, t), this.replaceCanvas(), !1;
					}
				}, i = async () => {
					if (navigator.gpu === void 0) return n.push("webgpu:no-navigator.gpu"), !1;
					let e = await W.probe();
					if (e) return n.push(`webgpu:probe:${e}`), !1;
					try {
						return r = await W.create(this.ensureCanvas()), n.push("webgpu:ok"), !0;
					} catch (e) {
						let t = e instanceof Error ? e.message : String(e);
						return n.push(`webgpu:create:${t}`), console.warn(`${v} WebGPU failed:`, t), this.replaceCanvas(), !1;
					}
				};
				if (e === "webgpu") {
					if (!await i()) throw Error(n.join(" → ") || "WebGPU indisponible");
				} else if (e === "webgl2") {
					if (!t()) throw Error(n.join(" → ") || "WebGL2 indisponible");
				} else if (!(this.effShader.trim() ? await i() || t() : t() || await i())) try {
					r = _.create(this.ensureCanvas()), n.push("canvas2d:ok");
				} catch (e) {
					let t = e instanceof Error ? e.message : String(e);
					throw Error([...n, `canvas2d:${t}`].join(" → "));
				}
			}
			if (!r) throw Error(n.join(" → ") || "Aucun backend GPU");
			if (this.releasing) {
				r.dispose(!0);
				return;
			}
			this.runtime = r, this.runtime.setElementResolver?.((e) => this.lookupElement(e));
			let i = r.backend;
			this.activeBackend = i;
			let a = "";
			t === "particles" ? a = i === "webgpu" ? "Compute particles (WebGPU)" : "Particles (Canvas2D fallback)" : i === "webgl2" && this.effShader.trim() ? a = "WebGL2 — WGSL ignoré (canaux/params OK)" : i === "canvas2d" && (a = `Canvas2D — ${n.filter((e) => !e.endsWith(":ok")).join(" · ") || "GPU indisponible"}`), this.fallbackNotice = a, this.errorMessage = "", this.publishState({
				activeBackend: i,
				backendLog: [...n],
				notice: a || null
			}), console.info(`${v} backend:`, i, "kernel:", t, n), this.dispatchEvent(new CustomEvent("backend", {
				detail: {
					backend: i,
					prefer: e,
					kernel: t,
					log: n
				},
				bubbles: !0,
				composed: !0
			})), await this.rebuild();
		} catch (e) {
			this.errorMessage = e instanceof Error ? e.message : String(e), this.activeBackend = "", this.fallbackNotice = "", console.error(`${v} boot failed:`, this.errorMessage, n), this.publishState({
				status: "error",
				...Z(e),
				activeBackend: null,
				backendLog: [...n],
				notice: null,
				playing: !1
			}), this.dispatchEvent(new CustomEvent("error", {
				detail: {
					message: this.errorMessage,
					log: n
				},
				bubbles: !0,
				composed: !0
			}));
		}
	}
	ensureCanvas() {
		if (this.canvasEl?.isConnected) return this.canvasEl;
		let e = this.renderRoot.querySelector(".stage") ?? this.renderRoot, t = e.querySelector?.("canvas");
		return t || (t = document.createElement("canvas"), t.setAttribute("part", "canvas"), e.appendChild(t)), t.style.touchAction = "none", t.style.cursor = this.mouseActive ? "crosshair" : "default", this.canvasEl = t, t;
	}
	replaceCanvas() {
		let e = this.renderRoot.querySelector(".stage") ?? this.renderRoot;
		this.canvasEl?.parentNode && this.canvasEl.parentNode.removeChild(this.canvasEl);
		let t = document.createElement("canvas");
		return t.setAttribute("part", "canvas"), e.appendChild(t), this.canvasEl = t, t;
	}
	lookupElement(e) {
		if (!e.startsWith("#")) return null;
		let t = te(e);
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
	releaseRuntime() {
		this.stopLoop(), this.ready = !1, this.runtime?.dispose(!0), this.runtime = null, this.canvasEl?.parentNode && this.canvasEl.parentNode.removeChild(this.canvasEl), this.canvasEl = null;
	}
	syncFrameConsumers() {
		let e = [
			this.channel0,
			this.channel1,
			this.channel2,
			this.channel3
		];
		this.frameConsumers.sync(e.filter((e) => e.startsWith("#")).map((e) => this.lookupElement(e)));
	}
	async rebuild() {
		if (!this.runtime) return;
		let e = ++this.rebuildToken;
		this.ready = !1, this.publishState({
			status: "compiling",
			error: null,
			errors: []
		});
		try {
			if (await this.runtime.setShader(this.effShader), e !== this.rebuildToken || (this.runtime instanceof M ? await this.runtime.setChannels([
				this.channel0,
				this.channel1,
				this.channel2,
				this.channel3
			]) : await Promise.all([
				this.runtime.setChannel(0, this.channel0),
				this.runtime.setChannel(1, this.channel1),
				this.runtime.setChannel(2, this.channel2),
				this.runtime.setChannel(3, this.channel3)
			]), e !== this.rebuildToken)) return;
			this.syncFrameConsumers(), this.errorMessage = "", this.ready = !0, this.publishState({
				status: "ready",
				error: null,
				errors: []
			}), this.syncSize(), this.applyAspectRatio(this.channel0), this.startTime = performance.now(), this.frame = 0, this.syncPlayback();
		} catch (t) {
			let n = t instanceof N ? t.infoLog ? `${t.message}\n${t.infoLog}` : t.message : t instanceof Error ? t.message : String(t);
			if (e !== this.rebuildToken) return;
			this.errorMessage = n;
			let r = Z(t);
			this.publishState({
				status: "error",
				...r,
				playing: !1
			}), this.dispatchEvent(new CustomEvent("error", {
				detail: {
					message: n,
					infoLog: t instanceof N ? t.infoLog : void 0,
					errors: r.errors
				},
				bubbles: !0,
				composed: !0
			}));
		}
	}
	syncSize() {
		if (!this.runtime) return;
		let e = this.getBoundingClientRect(), t = Math.min(typeof devicePixelRatio == "number" ? devicePixelRatio : 1, this.effDprMax);
		this.runtime.resize(e.width * t, e.height * t);
	}
	syncVisibility() {
		!this.inView && this.releaseOffscreen ? (this.stopLoop(), this.notePlaying(!1)) : this.runtime ? (this.syncSize(), this.syncPlayback()) : this.ensureRuntime();
	}
	shouldPlay() {
		return this.effPlay && !!this.runtime && this.ready && !this.errorMessage && !pe() && (this.inView || !this.releaseOffscreen);
	}
	syncPlayback() {
		!this.ready || !this.runtime ? this.notePlaying(!1) : (this.shouldPlay() ? this.startLoop() : this.stopLoop(), this.notePlaying(this.shouldPlay()));
	}
	startLoop() {
		if (this.raf) return;
		let e = (t) => {
			if (this.raf = 0, this.runtime && this.ready) {
				this.syncSize();
				let e = this.runtime.canvas.width, n = this.runtime.canvas.height;
				if (e >= 2 && n >= 2) try {
					this.startTime ||= t;
					let r = (t - this.startTime) / 1e3;
					this.applyRemoteMouse(), this.runtime instanceof W && this.runtime.updateLiveChannels((e) => this.lookupElement(e)), this.runtime.draw({
						width: e,
						height: n,
						time: r,
						frame: this.frame,
						mouse: this.mouseVec,
						params: [
							this.param0,
							this.param1,
							this.param2,
							this.param3
						]
					}), this.frame++, this.frameSeq++, this.maybePublishOut(t, r);
				} catch (e) {
					console.warn(`${v} frame skip:`, e);
				}
			}
			this.shouldPlay() ? this.raf = requestAnimationFrame(e) : this.notePlaying(!1);
		};
		this.raf = requestAnimationFrame(e);
	}
	stopLoop() {
		this.raf &&= (cancelAnimationFrame(this.raf), 0);
	}
	maybePublishOut(e, t) {
		K.maybePublishOut(this, e, t);
	}
	getFrameCanvas() {
		return !this.ready || this.errorMessage ? null : this.canvasEl;
	}
	revokeFrameUrl() {
		K.revokeFrameUrl(this);
	}
	render() {
		return n`
      <div class="stage" part="stage"></div>
      ${this.errorMessage ? n`<div class="err" part="error">${this.errorMessage}</div>` : this.fallbackNotice ? n`<div class="notice" part="notice">${this.fallbackNotice}</div>` : null}
    `;
	}
};
Q([i()], $.prototype, "shader", void 0), Q([i({ type: String })], $.prototype, "kernel", void 0), Q([i({
	type: String,
	attribute: "backend"
})], $.prototype, "backendPrefer", void 0), Q([i({
	type: String,
	reflect: !0,
	attribute: "active-backend"
})], $.prototype, "activeBackend", void 0), Q([i()], $.prototype, "channel0", void 0), Q([i()], $.prototype, "channel1", void 0), Q([i()], $.prototype, "channel2", void 0), Q([i()], $.prototype, "channel3", void 0), Q([i({
	type: Boolean,
	reflect: !0
})], $.prototype, "play", void 0), Q([i({ type: Boolean })], $.prototype, "mouse", void 0), Q([i({
	type: Boolean,
	attribute: "release-offscreen"
})], $.prototype, "releaseOffscreen", void 0), Q([i({
	type: Number,
	attribute: "dpr-max"
})], $.prototype, "dprMax", void 0), Q([i({
	type: Number,
	attribute: "param0"
})], $.prototype, "param0", void 0), Q([i({
	type: Number,
	attribute: "param1"
})], $.prototype, "param1", void 0), Q([i({
	type: Number,
	attribute: "param2"
})], $.prototype, "param2", void 0), Q([i({
	type: Number,
	attribute: "param3"
})], $.prototype, "param3", void 0), Q([i({ type: String })], $.prototype, "dataProvider", void 0), Q([i({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), Q([i({
	type: Number,
	attribute: "out-interval"
})], $.prototype, "outInterval", void 0), Q([i({
	type: Boolean,
	attribute: "frame-out"
})], $.prototype, "frameOut", void 0), Q([i({
	type: String,
	attribute: "aspect-ratio"
})], $.prototype, "aspectRatio", void 0), Q([i({ type: String })], $.prototype, "params", void 0), Q([a()], $.prototype, "errorMessage", void 0), Q([a()], $.prototype, "fallbackNotice", void 0), $ = Q([r(vt)], $);
export { _ as Canvas2dFallbackRuntime, I as DEFAULT_MAIN_IMAGE, it as ParticlesRuntime, $ as SonicWebGpu, M as WebGl2FallbackRuntime, N as WebGpuCompileError, W as WebGpuRuntime, R as buildWgslSource, me as channelFormValue, H as channelTextureNeedsRecreate, Z as describeWebGpuError, P as parseBackendPrefer, F as parseKernel, gt as readWebGpuParams, z as wgslUserLine };
