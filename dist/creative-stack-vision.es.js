import { customElement as e, property as t, query as n } from "lit/decorators.js";
import { LitElement as r, css as i, html as a } from "lit";
import { dp as o, set as s } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/addons/vision/mp-engine.ts
var c = "0.10.21", l = {
	mediapipeBundleUrl: `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${c}/vision_bundle.mjs`,
	mediapipeWasmUrl: `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${c}/wasm`,
	initTimeoutMs: 45e3,
	detectTimeoutMs: 3e3
}, u = { ...l };
function d() {
	return u;
}
function f(e) {
	return u = {
		...u,
		...e
	}, u;
}
function p() {
	u = { ...l };
}
var m = {
	hand: "HandLandmarker",
	gesture: "GestureRecognizer",
	face: "FaceLandmarker",
	pose: "PoseLandmarker",
	detect: "ObjectDetector",
	segment: "ImageSegmenter",
	interactive: "InteractiveSegmenter",
	embed: "ImageEmbedder"
};
function ee(e, t = 0) {
	if (t > 6 || e == null) return e ?? void 0;
	if (typeof e == "number" || typeof e == "string" || typeof e == "boolean" || e instanceof Uint8ClampedArray || e instanceof Uint8Array) return e;
	if (ArrayBuffer.isView(e)) return Array.from(e);
	if (Array.isArray(e)) return e.map((e) => ee(e, t + 1));
	if (typeof e == "object") {
		let n = {};
		for (let [r, i] of Object.entries(e)) typeof i != "function" && (n[r] = ee(i, t + 1));
		return n;
	}
}
async function te(e) {
	let { mediapipeBundleUrl: t, mediapipeWasmUrl: n } = d(), r = await import(
		/* @vite-ignore */
		t
), i = await r.FilesetResolver.forVisionTasks(n), a = r[m[e.task]];
	if (!a) throw Error(`Tâche MediaPipe inconnue : ${e.task}`);
	let o = (t) => a.createFromOptions(i, {
		baseOptions: {
			modelAssetBuffer: e.model.slice(),
			delegate: t
		},
		...e.task === "interactive" ? {} : { runningMode: "VIDEO" },
		...e.options
	}), s = e.delegate === "cpu" ? "cpu" : "gpu", c;
	try {
		c = await o(s === "gpu" ? "GPU" : "CPU");
	} catch (t) {
		if (e.delegate !== "auto") throw t;
		s = "cpu", c = await o("CPU");
	}
	return {
		backend: s,
		thread: "main",
		detect: async (t, n, r) => {
			let i = ne(t);
			return e.task === "interactive" ? {
				masks: ie(c, t, r),
				size: i
			} : e.task === "segment" ? {
				masks: re(c.segmentForVideo(t, n)),
				size: i
			} : e.task === "embed" ? {
				embeddings: ae(c.embedForVideo(t, n)),
				size: i
			} : {
				...ee(c.detectForVideo(t, n)),
				size: i
			};
		},
		close: () => c.close()
	};
}
function ne(e) {
	let t = e;
	return {
		width: t.videoWidth || t.width || 0,
		height: t.videoHeight || t.height || 0
	};
}
function re(e) {
	let t = e, n = [];
	for (let e of t?.confidenceMasks ?? []) {
		let t = e.getAsFloat32Array(), r = new Uint8ClampedArray(t.length);
		for (let e = 0; e < t.length; e++) r[e] = t[e] * 255;
		n.push({
			width: e.width,
			height: e.height,
			data: r
		}), e.close();
	}
	return t?.close?.(), n;
}
function ie(e, t, n) {
	if (!n || !e.segment) return [];
	let r, i = e.segment(t, { keypoint: {
		x: n.x,
		y: n.y
	} }, (e) => {
		r = e;
	});
	return re(r ?? i);
}
function ae(e) {
	let t = e, n = [];
	for (let e of t?.embeddings ?? []) e.floatEmbedding && n.push({
		floatEmbedding: Array.from(e.floatEmbedding),
		headIndex: e.headIndex ?? 0
	});
	return t?.close?.(), n;
}
var oe = "\"use strict\";\nlet task = null;\nconst CLASSES = { hand: \"HandLandmarker\", gesture: \"GestureRecognizer\", face: \"FaceLandmarker\", pose: \"PoseLandmarker\", detect: \"ObjectDetector\", segment: \"ImageSegmenter\", interactive: \"InteractiveSegmenter\", embed: \"ImageEmbedder\" };\nlet kind = \"hand\";\nconst readMasks = (r) => {\n  const out = [];\n  for (const mk of (r && r.confidenceMasks) || []) {\n    const f = mk.getAsFloat32Array();\n    const data = new Uint8ClampedArray(f.length);\n    for (let i = 0; i < f.length; i++) data[i] = f[i] * 255;\n    out.push({ width: mk.width, height: mk.height, data });\n    mk.close();\n  }\n  if (r && r.close) r.close();\n  return out;\n};\nconst readInteractive = (t, frame, point) => {\n  if (!point || !t.segment) return [];\n  let res;\n  const returned = t.segment(frame, { keypoint: { x: point.x, y: point.y } }, (r) => { res = r; });\n  return readMasks(res || returned);\n};\nconst readEmbeddings = (r) => {\n  const out = [];\n  for (const e of (r && r.embeddings) || []) if (e.floatEmbedding) out.push({ floatEmbedding: Array.from(e.floatEmbedding), headIndex: e.headIndex || 0 });\n  if (r && r.close) r.close();\n  return out;\n};\nconst plain = (v, d) => {\n  d = d || 0;\n  if (d > 6 || v === null || v === undefined) return v === null ? null : undefined;\n  const t = typeof v;\n  if (t === \"number\" || t === \"string\" || t === \"boolean\") return v;\n  if (v instanceof Uint8ClampedArray || v instanceof Uint8Array) return v;\n  if (ArrayBuffer.isView(v)) return Array.from(v);\n  if (Array.isArray(v)) return v.map((x) => plain(x, d + 1));\n  if (t === \"object\") {\n    const o = {};\n    for (const k of Object.keys(v)) if (typeof v[k] !== \"function\") o[k] = plain(v[k], d + 1);\n    return o;\n  }\n  return undefined;\n};\nself.onmessage = async (e) => {\n  const m = e.data;\n  try {\n    if (m.type === \"init\") {\n      const mp = await import(m.bundleUrl);\n      const fileset = await mp.FilesetResolver.forVisionTasks(m.wasmUrl);\n      const Task = mp[CLASSES[m.task]];\n      if (!Task) throw new Error(\"Tâche MediaPipe inconnue : \" + m.task);\n      kind = m.task;\n      const make = (delegate) =>\n        Task.createFromOptions(fileset, Object.assign({ baseOptions: { modelAssetBuffer: m.model.slice(), delegate } }, m.task === \"interactive\" ? {} : { runningMode: \"VIDEO\" }, m.options));\n      let backend = m.delegate === \"cpu\" ? \"cpu\" : \"gpu\";\n      try {\n        task = await make(backend === \"gpu\" ? \"GPU\" : \"CPU\");\n      } catch (err) {\n        if (m.delegate !== \"auto\") throw err;\n        backend = \"cpu\";\n        task = await make(\"CPU\");\n      }\n      self.postMessage({ type: \"ready\", backend });\n    } else if (m.type === \"detect\") {\n      try {\n        const size = { width: m.bitmap.width, height: m.bitmap.height };\n        const out = kind === \"interactive\" ? { masks: readInteractive(task, m.bitmap, m.point) } : kind === \"segment\" ? { masks: readMasks(task.segmentForVideo(m.bitmap, m.ts)) } : kind === \"embed\" ? { embeddings: readEmbeddings(task.embedForVideo(m.bitmap, m.ts)) } : plain(task.detectForVideo(m.bitmap, m.ts));\n        out.size = size;\n        self.postMessage({ type: \"result\", id: m.id, result: out });\n      } finally {\n        if (m.bitmap && m.bitmap.close) m.bitmap.close();\n      }\n    } else if (m.type === \"close\") {\n      if (task) task.close();\n      task = null;\n    }\n  } catch (err) {\n    self.postMessage({ type: \"error\", id: m.id, message: String((err && err.message) || err) });\n  }\n};\n";
async function se(e) {
	let t = d(), n = null, r;
	if (t.createWorker) r = t.createWorker();
	else {
		if (typeof Worker > "u" || typeof OffscreenCanvas > "u" || typeof createImageBitmap > "u") throw Error("Worker, OffscreenCanvas ou createImageBitmap indisponible.");
		n = URL.createObjectURL(new Blob([oe], { type: "text/javascript" })), r = new Worker(n, { name: `sonic-${e.task}-tracker` });
	}
	let i = /* @__PURE__ */ new Map(), a = 1, o = !1, s = null, c = (e) => {
		s?.reject(e), s = null;
		for (let t of i.values()) clearTimeout(t.timer), t.reject(e);
		i.clear();
	};
	r.onmessage = (e) => {
		let t = e.data;
		if (t.type === "ready") s?.resolve(t.backend ?? "cpu"), s = null;
		else if (t.type === "result" && t.id !== void 0) {
			let e = i.get(t.id);
			if (!e) return;
			i.delete(t.id), clearTimeout(e.timer), e.resolve(t.result ?? {});
		} else if (t.type === "error") {
			let e = Error(t.message ?? "erreur du worker");
			if (t.id !== void 0 && i.has(t.id)) {
				let n = i.get(t.id);
				i.delete(t.id), clearTimeout(n.timer), n.reject(e);
			} else c(e);
		}
	}, r.onerror = (e) => c(Error(e.message || "erreur du worker"));
	let l = () => {
		if (!o) {
			o = !0;
			try {
				r.postMessage({ type: "close" });
			} catch {}
			r.terminate(), n && URL.revokeObjectURL(n), c(/* @__PURE__ */ Error("moteur fermé"));
		}
	}, u;
	try {
		u = await new Promise((n, i) => {
			let a = setTimeout(() => i(/* @__PURE__ */ Error("initialisation du worker trop longue")), t.initTimeoutMs);
			s = {
				resolve: (e) => (clearTimeout(a), n(e)),
				reject: (e) => (clearTimeout(a), i(e))
			};
			let o = e.model.slice();
			r.postMessage({
				type: "init",
				bundleUrl: t.mediapipeBundleUrl,
				wasmUrl: t.mediapipeWasmUrl,
				model: o,
				task: e.task,
				options: e.options,
				delegate: e.delegate
			}, [o.buffer]);
		});
	} catch (e) {
		throw l(), e;
	}
	return {
		backend: u,
		thread: "worker",
		async detect(e, n, s) {
			if (o) throw Error("moteur fermé");
			let c = await createImageBitmap(e), l = a++;
			return new Promise((e, a) => {
				let o = setTimeout(() => {
					i.delete(l), a(/* @__PURE__ */ Error("détection trop longue"));
				}, t.detectTimeoutMs);
				i.set(l, {
					resolve: e,
					reject: a,
					timer: o
				}), r.postMessage({
					type: "detect",
					id: l,
					ts: n,
					bitmap: c,
					point: s
				}, [c]);
			});
		},
		close: l
	};
}
var h = async (e) => {
	if (e.thread !== "main") try {
		return await se(e);
	} catch (t) {
		if (e.thread === "worker") throw t;
	}
	return te(e);
}, ce = (e) => e?.map((e) => ({
	x: e.x,
	y: e.y,
	z: e.z
}));
function le(e, t) {
	let n = [], r = e.landmarks ?? [], i = e.handedness ?? e.handednesses ?? [];
	for (let a = 0; a < r.length; a++) {
		let o = ce(r[a]);
		if (!o || o.length < 21) continue;
		let s = i[a]?.[0], c = s?.score ?? 1;
		if (c < t) continue;
		let l = e.gestures?.[a]?.[0];
		n.push({
			landmarks: o,
			world: ce(e.worldLandmarks?.[a]),
			label: s?.categoryName ?? s?.displayName,
			score: c,
			gesture: l?.categoryName && l.categoryName !== "None" ? l.categoryName : void 0,
			gestureScore: l?.score
		});
	}
	return n;
}
var ue = async (e) => {
	let t = await (d().createMpEngine ?? h)({
		task: e.gestures ? "gesture" : "hand",
		model: e.model,
		options: {
			numHands: e.maxHands,
			minHandDetectionConfidence: e.minScore,
			minHandPresenceConfidence: e.minScore,
			minTrackingConfidence: e.minScore
		},
		delegate: e.delegate,
		thread: e.thread
	});
	return {
		backend: t.backend,
		thread: t.thread,
		close: () => t.close(),
		detect: async (n, r) => le(await t.detect(n, r), e.minScore)
	};
}, g = (e) => e < 0 ? 0 : e > 1 ? 1 : e, _ = (e, t) => Math.hypot(e.x - t.x, e.y - t.y);
function de(e) {
	return e.map((e) => ({
		x: 1 - e.x,
		y: e.y,
		z: e.z
	}));
}
function fe(e) {
	let t = [
		0,
		5,
		9,
		13,
		17
	], n = 0, r = 0, i = 0;
	for (let a of t) n += e[a].x, r += e[a].y, i += e[a].z;
	return {
		x: n / t.length,
		y: r / t.length,
		z: i / t.length
	};
}
function pe(e) {
	return Math.max(_(e[0], e[9]), 1e-4);
}
function me(e) {
	return g(1 - _(e[4], e[8]) / (.8 * pe(e)));
}
function he(e) {
	let t = [
		[8, 5],
		[12, 9],
		[16, 13],
		[20, 17]
	], n = 0;
	for (let [r, i] of t) n += _(e[r], e[0]) / Math.max(_(e[i], e[0]), 1e-4);
	return n /= t.length, g((n - 1) / .9);
}
function ge(e) {
	let t = e[9].x - e[0].x, n = e[9].y - e[0].y;
	return g(.5 + Math.atan2(t, -n) / Math.PI);
}
function _e(e) {
	let t = fe(e);
	return {
		x: t.x,
		y: t.y,
		z: t.z,
		tipX: e[8].x,
		tipY: e[8].y,
		pinch: me(e),
		openness: he(e),
		roll: ge(e)
	};
}
var ve = [
	"thumb",
	"index",
	"middle",
	"ring",
	"pinky"
], ye = [
	"thumb",
	"index",
	"middle",
	"ring",
	"pinky",
	"pinchMiddle",
	"pinchRing",
	"pinchPinky",
	"spread"
], be = {
	thumb: [
		1,
		2,
		3,
		4
	],
	index: [
		5,
		6,
		7,
		8
	],
	middle: [
		9,
		10,
		11,
		12
	],
	ring: [
		13,
		14,
		15,
		16
	],
	pinky: [
		17,
		18,
		19,
		20
	]
};
function xe(e, t, n) {
	let r = e.x - t.x, i = e.y - t.y, a = e.z - t.z, o = n.x - t.x, s = n.y - t.y, c = n.z - t.z, l = Math.hypot(r, i, a) * Math.hypot(o, s, c);
	if (l < 1e-12) return 180;
	let u = (r * o + i * s + a * c) / l;
	return Math.acos(u < -1 ? -1 : u > 1 ? 1 : u) * 180 / Math.PI;
}
function v(e, t) {
	let [n, r, i, a] = be[t], o = (xe(e[n], e[r], e[i]) + xe(e[r], e[i], e[a])) / 2, [s, c] = t === "thumb" ? [130, 165] : [95, 165];
	return g((o - s) / (c - s));
}
function Se(e, t) {
	let n = t && t.length >= 21 ? t : e, r = pe(e), i = (t) => g(1 - _(e[4], e[t]) / (.8 * r)), a = (_(e[8], e[12]) + _(e[12], e[16]) + _(e[16], e[20])) / 3 / r;
	return {
		thumb: v(n, "thumb"),
		index: v(n, "index"),
		middle: v(n, "middle"),
		ring: v(n, "ring"),
		pinky: v(n, "pinky"),
		pinchMiddle: i(12),
		pinchRing: i(16),
		pinchPinky: i(20),
		spread: g((a - .2) / .45)
	};
}
function Ce(e) {
	return ve.reduce((t, n) => t + +(e[n] > .55), 0);
}
function we(e, t, n = .35) {
	if (e.length === 0) return [];
	if (e.length >= 2) {
		let t = e.map((e, t) => ({
			i: t,
			x: e.x
		})).sort((e, t) => e.x - t.x), n = Array(e.length).fill("right");
		return n[t[0].i] = "left", n;
	}
	let r = e[0], i = null;
	for (let e of ["left", "right"]) {
		let a = t[e];
		if (!a) continue;
		let o = Math.hypot(a.x - r.x, a.y - r.y);
		o <= n && (!i || o < i.d) && (i = {
			role: e,
			d: o
		});
	}
	if (i) return [i.role];
	let a = r.label?.toLowerCase();
	return a === "left" || a === "right" ? [a] : [r.x < .5 ? "left" : "right"];
}
// src/shared/ml/map-expr.ts
var Te = {
	min: Math.min,
	max: Math.max,
	abs: Math.abs,
	pow: Math.pow,
	sqrt: Math.sqrt,
	floor: Math.floor,
	round: Math.round,
	log2: Math.log2,
	sign: Math.sign,
	clamp: (e, t, n) => Math.min(Math.max(e, t), n),
	mix: (e, t, n) => e + (t - e) * n
};
function Ee(e) {
	let t = [], n = /\s*(?:(\d+(?:\.\d+)?(?:e[+-]?\d+)?)|([A-Za-z_][A-Za-z0-9_.]*)|(&&|\|\||==|!=|<=|>=|[-+*/%<>!?:(),]))/giy, r = 0;
	for (; r < e.length;) {
		n.lastIndex = r;
		let i = n.exec(e);
		if (!i) {
			if (/^\s*$/.test(e.slice(r))) break;
			throw Error(`caractère inattendu « ${e.slice(r).trim()[0]} »`);
		}
		r = n.lastIndex, i[1] === void 0 ? i[2] === void 0 ? t.push({
			k: "op",
			v: i[3]
		}) : t.push({
			k: "id",
			v: i[2]
		}) : t.push({
			k: "num",
			v: i[1]
		});
	}
	return t.push({
		k: "end",
		v: ""
	}), t;
}
var De = class {
	constructor(e) {
		this.toks = e, this.i = 0, this.or = () => this.binLevel(() => this.and(), ["||"]), this.and = () => this.binLevel(() => this.eq(), ["&&"]), this.eq = () => this.binLevel(() => this.cmp(), ["==", "!="]), this.cmp = () => this.binLevel(() => this.add(), [
			"<",
			">",
			"<=",
			">="
		]), this.add = () => this.binLevel(() => this.mul(), ["+", "-"]), this.mul = () => this.binLevel(() => this.unary(), [
			"*",
			"/",
			"%"
		]);
	}
	peek() {
		return this.toks[this.i];
	}
	eat(e) {
		let t = this.toks[this.i];
		if (e !== void 0 && t.v !== e) throw Error(`« ${e} » attendu`);
		return this.i++, t;
	}
	isOp(e) {
		let t = this.peek();
		return t.k === "op" && t.v === e;
	}
	parseAll() {
		let e = this.ternary();
		if (this.peek().k !== "end") throw Error(`« ${this.peek().v} » inattendu`);
		return e;
	}
	ternary() {
		let e = this.or();
		if (this.isOp("?")) {
			this.eat("?");
			let t = this.ternary();
			return this.eat(":"), {
				t: "cond",
				c: e,
				a: t,
				b: this.ternary()
			};
		}
		return e;
	}
	binLevel(e, t) {
		let n = e();
		for (; this.peek().k === "op" && t.includes(this.peek().v);) n = {
			t: "bin",
			op: this.eat().v,
			a: n,
			b: e()
		};
		return n;
	}
	unary() {
		return this.isOp("-") || this.isOp("!") ? {
			t: "un",
			op: this.eat().v,
			a: this.unary()
		} : this.primary();
	}
	primary() {
		let e = this.eat();
		if (e.k === "num") return {
			t: "num",
			v: Number(e.v)
		};
		if (e.k === "id") {
			if (this.isOp("(")) {
				if (!(e.v in Te)) throw Error(`fonction inconnue « ${e.v} »`);
				this.eat("(");
				let t = [];
				if (!this.isOp(")")) for (t.push(this.ternary()); this.isOp(",");) this.eat(","), t.push(this.ternary());
				return this.eat(")"), {
					t: "call",
					fn: e.v,
					args: t
				};
			}
			return {
				t: "path",
				v: e.v.split(".")
			};
		}
		if (e.k === "op" && e.v === "(") {
			let e = this.ternary();
			return this.eat(")"), e;
		}
		throw Error(`« ${e.v || "fin"} » inattendu`);
	}
};
function Oe(e) {
	let t = [];
	try {
		for (let n of e.split(";")) {
			let e = n.trim();
			if (!e) continue;
			let r = e.indexOf("=");
			if (r <= 0 || e[r + 1] === "=") throw Error(`affectation attendue (clé=expression) dans « ${e} »`);
			let i = e.slice(0, r).trim();
			if (!/^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/.test(i)) throw Error(`clé invalide « ${i} »`);
			if (i.split(".").some((e) => e === "__proto__" || e === "constructor" || e === "prototype")) throw Error(`clé interdite « ${i} »`);
			t.push({
				key: i,
				node: new De(Ee(e.slice(r + 1))).parseAll()
			});
		}
	} catch (e) {
		return {
			ok: !1,
			error: e instanceof Error ? e.message : String(e)
		};
	}
	return {
		ok: !0,
		assigns: t
	};
}
function ke(e, t) {
	let n = e;
	for (let e of t) {
		if (typeof n != "object" || !n) return 0;
		n = n[e];
	}
	return typeof n == "number" ? Number.isFinite(n) ? n : 0 : typeof n == "boolean" ? +!!n : 0;
}
function y(e, t) {
	switch (e.t) {
		case "num": return e.v;
		case "path": return ke(t, e.v);
		case "un": return e.op === "-" ? -y(e.a, t) : +!y(e.a, t);
		case "cond": return y(e.c, t) ? y(e.a, t) : y(e.b, t);
		case "call": return Te[e.fn](...e.args.map((e) => y(e, t)));
		case "bin": {
			if (e.op === "&&") return y(e.a, t) && y(e.b, t) ? 1 : 0;
			if (e.op === "||") return y(e.a, t) || y(e.b, t) ? 1 : 0;
			let n = y(e.a, t), r = y(e.b, t);
			switch (e.op) {
				case "+": return n + r;
				case "-": return n - r;
				case "*": return n * r;
				case "/": return r === 0 ? 0 : n / r;
				case "%": return r === 0 ? 0 : n % r;
				case "<": return +(n < r);
				case ">": return +(n > r);
				case "<=": return +(n <= r);
				case ">=": return +(n >= r);
				case "==": return +(n === r);
				case "!=": return n === r ? 0 : 1;
			}
			return 0;
		}
	}
}
function b(e, t) {
	let n = {};
	if (!e.ok) return n;
	for (let r of e.assigns) {
		let e = y(r.node, t);
		n[r.key] = Number.isFinite(e) ? e : 0;
	}
	return n;
}
function x(e, t, n) {
	let r = t.split(".");
	if (r.some((e) => e === "__proto__" || e === "constructor" || e === "prototype")) return;
	let i = e;
	for (let e = 0; e < r.length - 1; e++) {
		let t = i[r[e]];
		typeof t == "object" && t || (i[r[e]] = {}), i = i[r[e]];
	}
	i[r[r.length - 1]] = n;
}
// src/shared/ml/one-euro.ts
var Ae = class {
	constructor(e = 1, t = 8, n = 1) {
		this.minCutoff = e, this.beta = t, this.dCutoff = n, this.xPrev = null, this.dxPrev = 0, this.tPrev = 0;
	}
	reset() {
		this.xPrev = null, this.dxPrev = 0;
	}
	filter(e, t) {
		if (this.xPrev === null) return this.xPrev = e, this.tPrev = t, e;
		let n = Math.max((t - this.tPrev) / 1e3, .001);
		this.tPrev = t;
		let r = (e - this.xPrev) / n, i = je(this.dCutoff, n);
		this.dxPrev = i * r + (1 - i) * this.dxPrev;
		let a = je(this.minCutoff + this.beta * Math.abs(this.dxPrev), n);
		return this.xPrev = a * e + (1 - a) * this.xPrev, this.xPrev;
	}
};
function je(e, t) {
	return 1 / (1 + 1 / (2 * Math.PI * e) / t);
}
function Me(e) {
	let t = Math.max(0, Math.min(1, Number.isFinite(e) ? e : 0));
	return t === 0 ? null : new Ae(.1 + 3 * (1 - t), 8, 1);
}
var S = class {
	constructor(e) {
		this.smooth = e, this.filters = /* @__PURE__ */ new Map();
	}
	apply(e, t, n) {
		if (!(this.smooth > 0)) return t;
		let r = this.filters.get(e);
		if (!r) {
			let n = Me(this.smooth);
			if (!n) return t;
			r = n, this.filters.set(e, r);
		}
		return r.filter(t, n);
	}
	reset() {
		this.filters.clear();
	}
}, Ne = [
	"x",
	"y",
	"z",
	"tipX",
	"tipY",
	"pinch",
	"openness",
	"roll",
	...ye
], Pe = {
	present: 0,
	x: .5,
	y: .5,
	z: 0,
	tipX: .5,
	tipY: .5,
	pinch: 0,
	openness: 0,
	roll: .5,
	thumb: 0,
	index: 0,
	middle: 0,
	ring: 0,
	pinky: 0,
	pinchMiddle: 0,
	pinchRing: 0,
	pinchPinky: 0,
	spread: 0,
	fingerCount: 0,
	gesture: "",
	gestureScore: 0
}, Fe = class {
	constructor(e) {
		this.roles = {
			left: this.blank(),
			right: this.blank()
		}, this.memory = {}, this.opts = { ...e };
	}
	configure(e) {
		let t = e.smooth !== void 0 && e.smooth !== this.opts.smooth;
		if (this.opts = {
			...this.opts,
			...e
		}, t) for (let e of ["left", "right"]) this.roles[e].filters = {};
	}
	reset() {
		this.roles = {
			left: this.blank(),
			right: this.blank()
		}, this.memory = {};
	}
	blank() {
		return {
			last: { ...Pe },
			lastSeen: -Infinity,
			filters: {}
		};
	}
	smoothed(e, t, n, r) {
		if (this.opts.smooth <= 0) return n;
		let i = e.filters[t];
		if (!i) {
			if (i = Me(this.opts.smooth) ?? void 0, !i) return n;
			e.filters[t] = i;
		}
		return i.filter(n, r);
	}
	update(e, t) {
		let n = e.map((e) => {
			let t = this.opts.mirror ? de(e.landmarks) : e.landmarks, n = e.world && this.opts.mirror ? e.world.map((e) => ({
				x: -e.x,
				y: e.y,
				z: e.z
			})) : e.world;
			return {
				raw: e,
				landmarks: t,
				world: n,
				m: {
					..._e(t),
					...Se(t, n)
				}
			};
		}), r = we(n.map((e) => ({
			x: e.m.x,
			y: e.m.y,
			label: e.raw.label
		})), this.memory), i = /* @__PURE__ */ new Set(), a = [];
		n.forEach((e, n) => {
			let o = r[n];
			if (i.has(o)) return;
			i.add(o);
			let s = this.roles[o], c = {
				...Pe,
				present: 1,
				gesture: e.raw.gesture ?? "",
				gestureScore: e.raw.gestureScore ?? 0
			};
			for (let n of Ne) c[n] = this.smoothed(s, n, e.m[n], t);
			c.fingerCount = Ce(c), s.last = c, s.lastSeen = t, this.memory[o] = {
				x: e.m.x,
				y: e.m.y
			}, a.push({
				role: o,
				score: e.raw.score,
				label: e.raw.label,
				gesture: e.raw.gesture,
				landmarks: e.landmarks,
				world: e.world
			});
		});
		for (let e of ["left", "right"]) {
			if (i.has(e)) continue;
			let n = this.roles[e];
			t - n.lastSeen <= this.opts.holdMs && n.last.present === 1 || n.last.present === 1 && (n.last = {
				...n.last,
				present: 0
			}, n.filters = {}, delete this.memory[e]);
		}
		let o = {
			count: e.length,
			left: { ...this.roles.left.last },
			right: { ...this.roles.right.last },
			hands: a
		};
		if (this.opts.map && this.opts.map.ok) for (let [e, t] of Object.entries(b(this.opts.map, o))) x(o, e, t);
		return o;
	}
}, Ie = class {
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
function Le(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/shared/live-params.ts
var C = {
	kind: "enum",
	values: ["true", "false"]
}, Re = {
	kind: "enum",
	values: [
		"auto",
		"true",
		"false"
	]
};
function ze(e, t) {
	if (t == null) return;
	if (e.kind === "number") {
		if (typeof t == "boolean") return;
		let n = Le(t, e.min, e.max);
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
function w(e, t) {
	let n = t && typeof t == "object" && !Array.isArray(t) ? t : {}, r = {};
	for (let [t, i] of Object.entries(e)) {
		if (!Object.prototype.hasOwnProperty.call(n, t)) continue;
		let e = ze(i, n[t]);
		e !== void 0 && (r[t] = e);
	}
	return r;
}
var Be = class {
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
function Ve(e, t) {
	let n = e;
	return [...t.keys()].map(String).filter((e) => t.get(e) !== n[e]);
}
function He(e, t) {
	let n = e, r = {};
	for (let e of Object.keys(t)) r[e] = n[e];
	return r;
}
function Ue(e) {
	if (typeof e == "boolean") return e;
	if (e === 1 || e === "true" || e === "1") return !0;
	if (e === 0 || e === "false" || e === "0") return !1;
}
// src/shared/audio/dp.ts
function We(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var Ge = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function T(e, t) {
	let n = o(e), r = null, i = !1, a = (e) => {
		let n = We(e);
		r = Ge(n), t(n);
	}, s = () => {
		if (i || typeof n.get != "function") return;
		let e = We(n.get()), a = Ge(e);
		if (a !== r) {
			r = a, i = !0;
			try {
				t(e);
			} finally {
				i = !1;
			}
		}
	};
	return n.onAssign(a), n.onInternalMutation?.(s), () => {
		n.offAssign(a), n.offInternalMutation?.(s);
	};
}
// src/shared/ml/model-fetch.ts
var E = class extends Error {
	constructor(e, t) {
		super(t), this.code = e, this.name = "ModelFetchError";
	}
};
function Ke(e) {
	let t = e.trim().toLowerCase().replace(/^sha256[-:]/, "");
	return /^[0-9a-f]{64}$/.test(t) ? t : null;
}
async function qe(e) {
	let t = globalThis.crypto?.subtle;
	if (!t) throw new E("download-failed", "WebCrypto indisponible : impossible de vérifier l'empreinte.");
	let n = await t.digest("SHA-256", e);
	return [...new Uint8Array(n)].map((e) => e.toString(16).padStart(2, "0")).join("");
}
async function Je(e, t) {
	let n = t.sha256 ? Ke(t.sha256) : null;
	if (t.sha256 && !n) throw new E("invalid-hash", "model-sha256 : 64 caractères hexadécimaux attendus.");
	let r = t.fetchImpl ?? fetch, i;
	try {
		i = await r(e, {
			credentials: "omit",
			referrerPolicy: "no-referrer"
		});
	} catch (e) {
		throw new E("download-failed", `Téléchargement impossible : ${e instanceof Error ? e.message : String(e)}`);
	}
	if (!i.ok) throw new E("download-failed", `Téléchargement impossible : HTTP ${i.status}.`);
	let a = Number(i.headers.get("content-length")), o = Number.isFinite(a) && a > 0 ? a : null;
	if (o !== null && o > t.maxBytes) throw new E("too-large", `Modèle trop gros (${Math.round(o / 1048576)} Mo, plafond ${Math.round(t.maxBytes / 1048576)} Mo).`);
	let s;
	if (i.body) {
		let e = i.body.getReader(), n = [], r = 0;
		for (;;) {
			let { done: i, value: a } = await e.read();
			if (i) break;
			if (r += a.byteLength, r > t.maxBytes) throw e.cancel(), new E("too-large", `Modèle trop gros (plafond ${Math.round(t.maxBytes / 1048576)} Mo).`);
			n.push(a), t.onProgress?.({
				loaded: r,
				total: o
			});
		}
		s = new Uint8Array(r);
		let a = 0;
		for (let e of n) s.set(e, a), a += e.byteLength;
	} else {
		if (s = new Uint8Array(await i.arrayBuffer()), s.byteLength > t.maxBytes) throw new E("too-large", "Modèle trop gros.");
		t.onProgress?.({
			loaded: s.byteLength,
			total: s.byteLength
		});
	}
	if (n && await qe(s) !== n) throw new E("hash-mismatch", "L'empreinte du modèle ne correspond pas à model-sha256.");
	return s;
}
// src/shared/ml/trust.ts
var D = "https://storage.googleapis.com/mediapipe-models/", O = {
	level: "origins",
	aliases: {
		"hand-landmarker": `${D}hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
		"gesture-recognizer": `${D}gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task`,
		"face-landmarker": `${D}face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
		"pose-landmarker": `${D}pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
		"pose-landmarker-full": `${D}pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task`,
		"object-detector": `${D}object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite`,
		"selfie-segmenter": `${D}image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite`,
		"hair-segmenter": `${D}image_segmenter/hair_segmenter/float32/latest/hair_segmenter.tflite`,
		"selfie-multiclass": `${D}image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite`,
		"deeplab-v3": `${D}image_segmenter/deeplab_v3/float32/latest/deeplab_v3.tflite`,
		"interactive-segmenter": "https://storage.googleapis.com/mediapipe-tasks/interactive_segmenter/ptm_512_hdt_ptm_woid.tflite",
		"image-embedder": `${D}image_embedder/mobilenet_v3_small/float32/1/mobilenet_v3_small.tflite`,
		"pose-landmarker-heavy": `${D}pose_landmarker/pose_landmarker_heavy/float16/1/pose_landmarker_heavy.task`
	},
	origins: [
		D,
		"https://huggingface.co/",
		"https://cdn.jsdelivr.net/"
	],
	maxBytes: 67108864
};
function Ye(e, t) {
	let n = (e ?? "").trim();
	if (!n) return {
		error: "invalid-model",
		message: "Modèle manquant."
	};
	if (Object.prototype.hasOwnProperty.call(t, n)) return {
		kind: "alias",
		alias: n,
		url: t[n]
	};
	let r;
	try {
		r = new URL(n);
	} catch {
		return {
			error: "invalid-model",
			message: `Modèle inconnu : « ${n} » (ni alias ni URL).`
		};
	}
	return r.protocol === "https:" ? r.username || r.password ? {
		error: "invalid-model",
		message: "Une URL de modèle ne doit pas contenir d'identifiants."
	} : {
		kind: "url",
		url: r.toString(),
		origin: r.origin
	} : {
		error: "insecure-url",
		message: "Seules les URL https sont acceptées pour un modèle."
	};
}
function Xe(e, t) {
	let n, r;
	try {
		n = new URL(e), r = new URL(t);
	} catch {
		return !1;
	}
	if (n.origin !== r.origin) return !1;
	let i = r.pathname.endsWith("/") ? r.pathname : `${r.pathname}/`;
	return n.pathname === r.pathname || n.pathname.startsWith(i);
}
function Ze(e, t) {
	let n = Ye(e, t.aliases);
	return "error" in n ? {
		allowed: !1,
		code: n.error,
		message: n.message
	} : n.kind === "alias" ? {
		allowed: !0,
		ref: n,
		needsConsent: !1,
		consentKey: `alias:${n.alias}`
	} : t.origins.some((e) => Xe(n.url, e)) ? {
		allowed: !0,
		ref: n,
		needsConsent: !0,
		consentKey: `origin:${n.origin}`
	} : t.level === "open" ? {
		allowed: !0,
		ref: n,
		needsConsent: !0,
		consentKey: `url:${n.url}`
	} : {
		allowed: !1,
		code: "origin-not-allowed",
		message: `Origine non approuvée : ${n.origin}. L'artefact doit la déclarer (capabilities.ml) ou l'app passer en niveau « open ».`
	};
}
function Qe(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) if (typeof n == "string") try {
		let e = new URL(n);
		e.protocol === "https:" && !e.username && !e.password && t.push(e.origin + e.pathname);
	} catch {}
	return t;
}
var $e = "concorde-ml-consent:";
function et() {
	let e = () => {
		try {
			return typeof localStorage < "u" ? localStorage : null;
		} catch {
			return null;
		}
	};
	return {
		get(t) {
			let n = e()?.getItem($e + t);
			return n === "accepted" || n === "declined" ? n : null;
		},
		set(t, n) {
			try {
				e()?.setItem($e + t, n);
			} catch {}
		},
		clear(t) {
			try {
				e()?.removeItem($e + t);
			} catch {}
		}
	};
}
function tt(e) {
	return e === !0 || e === "accepted" || e === "true" || e === 1 ? "accepted" : e === "declined" || e === "false" || e === !1 || e === 0 ? "declined" : null;
}
var k = {
	...O,
	aliases: { ...O.aliases },
	origins: [...O.origins]
}, nt = et();
function rt() {
	return k;
}
function it() {
	return nt;
}
function at(e) {
	return k = {
		level: e.level ?? k.level,
		maxBytes: e.maxBytes ?? k.maxBytes,
		aliases: {
			...k.aliases,
			...e.aliases ?? {}
		},
		origins: e.replaceOrigins ? Qe(e.origins) : [.../* @__PURE__ */ new Set([...k.origins, ...Qe(e.origins)])]
	}, e.consent && (nt = e.consent), k;
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function A(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/vision/tracker-base.ts
var ot = {
	idle: "idle",
	"awaiting-consent": "requesting",
	downloading: "requesting",
	loading: "requesting",
	declined: "denied",
	ready: "ready",
	error: "error",
	unsupported: "unsupported"
}, st = 150, ct = [
	"model",
	"modelSha256",
	"delegate",
	"minScore",
	"engine",
	"thread"
], lt = [
	"smooth",
	"holdMs",
	"mirror",
	"map"
], j = class extends r {
	constructor(...e) {
		super(...e), this.for = "", this.model = "", this.modelSha256 = "", this.thread = "auto", this.engine = "mediapipe", this.fps = 30, this.delegate = "auto", this.mirror = "auto", this.smooth = .5, this.holdMs = 150, this.minScore = .5, this.map = "", this.outputProvider = "", this.statusProvider = "", this.consentProvider = "", this.load = "first-use", this.params = "", this.control = "", this.trackerEngine = null, this.loading = !1, this.busy = !1, this.raf = 0, this.idleHandle = null, this.lastRun = -Infinity, this.lastToken = null, this.lastTs = 0, this.fpsEma = 0, this.lastOutput = null, this.unlistenConsent = null, this.decision = null, this.overlay = new Be(this), this.fromControl = {}, this.fromParams = {}, this.unlistenDp = [], this.loadTrigger = new Ie(), this.reloadTimer = null, this.reloadPending = !1, this.settled = !1, this.status = {
			phase: "idle",
			error: null,
			backend: null,
			thread: null,
			download: null,
			fps: 0,
			latencyMs: 0,
			model: null,
			consent: null,
			active: !0
		}, this.onFrame = (e) => {
			this.raf = requestAnimationFrame(this.onFrame), this.status.active && (this.load !== "first-use" && this.load !== "visible" || this.trackerEngine || this.loading || this.status.phase !== "idle" || !this.frame() || this.loadModel(), e - this.lastRun < 1e3 / Math.max(1, this.fps) - 2 || this.processFrame(e));
		}, this.publishQueued = !1;
	}
	extraReloadKeys() {
		return [];
	}
	hasCustomEngine() {
		return !1;
	}
	paramSpecs() {
		return {
			minScore: {
				kind: "number",
				min: 0,
				max: 1
			},
			smooth: {
				kind: "number",
				min: 0,
				max: 1
			},
			holdMs: {
				kind: "number",
				min: 0,
				max: 1e4,
				int: !0
			},
			fps: {
				kind: "number",
				min: 1,
				max: 120
			},
			mirror: Re
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.syncCore(), this.syncConsentListener(), this.listenSettings(), this.load === "auto" ? this.loadModel() : this.load === "idle" && this.scheduleIdle(), this.publishStatus(), this.raf = requestAnimationFrame(this.onFrame);
	}
	disconnectedCallback() {
		cancelAnimationFrame(this.raf), this.idleHandle !== null && (typeof cancelIdleCallback == "function" && typeof this.idleHandle == "number" ? cancelIdleCallback(this.idleHandle) : clearTimeout(this.idleHandle), this.idleHandle = null), this.unlistenConsent?.(), this.unlistenConsent = null, this.unlistenSettings(), this.reloadTimer && clearTimeout(this.reloadTimer), this.reloadTimer = null, this.reloadPending = !1, this.closeEngine(), super.disconnectedCallback();
	}
	willUpdate(e) {
		super.willUpdate(e), this.overlay.guard(e);
	}
	updated(e) {
		if (!this.isConnected) return;
		let t = Ve(this, e);
		t.some((e) => lt.includes(e)) && this.syncCore(), e.has("consentProvider") && this.syncConsentListener(), (e.has("params") || e.has("control")) && this.listenSettings();
		let n = [...ct, ...this.extraReloadKeys()];
		this.settled && (this.trackerEngine || this.loading) && t.some((e) => n.includes(e)) && this.scheduleReload(), this.settled = !0;
		let r = this.paramSpecs();
		t.some((e) => e in r) && this.publishStatus();
	}
	getState() {
		return {
			...this.status,
			status: ot[this.status.phase],
			settings: He(this, this.paramSpecs())
		};
	}
	setActive(e) {
		this.status.active !== e && this.patch({ active: e });
	}
	getOutput() {
		return this.lastOutput;
	}
	async loadModel() {
		if (this.trackerEngine || this.loading) return;
		let e = Ze(this.model.trim() || this.defaultModel(), rt());
		if (!e.allowed) {
			this.patch({
				phase: "error",
				error: {
					code: e.code,
					message: e.message
				},
				consent: null
			});
			return;
		}
		this.decision = e;
		let t = e.ref;
		if (this.patch({
			model: {
				url: t.url,
				origin: new URL(t.url).origin
			},
			error: null
		}), e.needsConsent) {
			let n = it(), r = this.consentProvider ? tt(ut(this.consentProvider)) : null;
			r && n.set(e.consentKey, r);
			let i = r ?? n.get(e.consentKey);
			if (i === "declined") {
				this.patch({
					phase: "declined",
					consent: null
				});
				return;
			}
			if (i !== "accepted") {
				this.patch({
					phase: "awaiting-consent",
					consent: {
						key: e.consentKey,
						origin: new URL(t.url).origin,
						url: t.url
					}
				});
				return;
			}
		}
		if (this.engine !== "mediapipe" && !this.hasCustomEngine()) this.patch({
			phase: "unsupported",
			error: {
				code: "unsupported-engine",
				message: `Moteur « ${this.engine} » non disponible.`
			},
			consent: null
		});
		else {
			this.loading = !0;
			try {
				this.patch({
					phase: "downloading",
					consent: null,
					download: {
						loaded: 0,
						total: null
					}
				});
				let e = await Je(t.url, {
					maxBytes: rt().maxBytes,
					sha256: this.modelSha256.trim() || void 0,
					fetchImpl: d().fetchImpl,
					onProgress: (e) => this.patch({ download: e })
				});
				if (!this.isConnected) return;
				this.patch({
					phase: "loading",
					download: null
				});
				let n = await this.createEngine(e);
				if (!this.isConnected) {
					n.close();
					return;
				}
				this.trackerEngine = n, this.patch({
					phase: "ready",
					backend: n.backend,
					thread: n.thread,
					error: null
				});
			} catch (e) {
				let t = e instanceof E ? e.code : "load-failed";
				this.patch({
					phase: "error",
					download: null,
					error: {
						code: t,
						message: e instanceof Error ? e.message : String(e)
					}
				});
			} finally {
				this.loading = !1;
			}
			this.reloadPending && this.isConnected && (this.reloadPending = !1, this.scheduleReload());
		}
	}
	accept() {
		this.answerConsent("accepted");
	}
	decline() {
		this.answerConsent("declined");
	}
	async processFrame(e) {
		let t = this.trackerEngine;
		if (!t || this.busy || !this.status.active) return null;
		let n = this.frame();
		if (!n || n.token === this.lastToken) return null;
		this.lastToken = n.token;
		let r = Math.max(Math.round(e), this.lastTs + 1);
		this.lastTs = r, this.busy = !0;
		let i = performance.now(), a;
		try {
			a = await t.detect(n.image, r);
		} catch (e) {
			return t === this.trackerEngine && (this.patch({
				phase: "error",
				error: {
					code: "detect-failed",
					message: e instanceof Error ? e.message : String(e)
				}
			}), this.closeEngine()), null;
		} finally {
			this.busy = !1;
		}
		if (t !== this.trackerEngine) return null;
		let o = performance.now() - i, c = this.mirror === "true" || this.mirror === "auto" && n.native, l = {
			frameSeq: n.seq,
			frameTime: n.time,
			capturedAt: i,
			latencyMs: Math.round(o * 10) / 10
		}, u = Object.assign({}, this.toOutput(a, e, c), l);
		this.lastOutput = u;
		let d = e - this.lastRun;
		Number.isFinite(d) && d > 0 && (this.fpsEma = this.fpsEma ? this.fpsEma * .9 + 1e3 / d * .1 : 1e3 / d), this.lastRun = e, this.status = {
			...this.status,
			fps: Math.round(this.fpsEma * 10) / 10,
			latencyMs: Math.round(o * 10) / 10
		};
		let f = (this.outputProvider || this.id).trim();
		return f && s(f, u), this.publishStatus(), u;
	}
	scheduleIdle() {
		let e = () => {
			this.idleHandle = null, this.loadModel();
		};
		this.idleHandle = typeof requestIdleCallback == "function" ? requestIdleCallback(e, { timeout: 2e3 }) : setTimeout(e, 200);
	}
	source() {
		let e = this.for.trim().replace(/^#/, "");
		return e ? this.getRootNode().getElementById?.(e) ?? document.getElementById(e) : null;
	}
	frame() {
		let e = this.source();
		if (!e) return null;
		let t = e.getFrameSource?.();
		if (t && t.readyState >= 2 && t.videoWidth > 0) return {
			image: t,
			native: !0,
			token: t.currentTime,
			seq: typeof e.frameSeq == "number" ? e.frameSeq : null,
			time: t.currentTime
		};
		let n = e.getFrameCanvas?.();
		return n && typeof e.frameSeq == "number" && n.width > 0 ? {
			image: n,
			native: !1,
			token: e.frameSeq,
			seq: e.frameSeq,
			time: null
		} : null;
	}
	syncCore() {
		let e = this.map.trim() ? Oe(this.map) : null;
		e && !e.ok ? this.patch({ error: {
			code: "invalid-map",
			message: `map : ${e.error}`
		} }) : this.status.error?.code === "invalid-map" && this.patch({ error: null }), this.configureCore({
			smooth: this.smooth,
			holdMs: this.holdMs,
			map: e
		});
	}
	listenSettings() {
		this.unlistenSettings(), this.loadTrigger.reset();
		let e = this.control.trim();
		e && this.unlistenDp.push(T(e, (e) => {
			let t = e && typeof e == "object" ? e : {}, n = Ue(t.active);
			n !== void 0 && this.setActive(n), this.loadTrigger.feed(t.load) && this.loadModel(), this.fromControl = w(this.paramSpecs(), t), this.applySettings();
		}));
		let t = this.params.trim();
		t && this.unlistenDp.push(T(t, (e) => {
			this.fromParams = w(this.paramSpecs(), e), this.applySettings();
		}));
	}
	unlistenSettings() {
		this.unlistenDp.forEach((e) => e()), this.unlistenDp = [];
	}
	applySettings() {
		this.overlay.set({
			...this.fromControl,
			...this.fromParams
		});
	}
	scheduleReload() {
		this.loading ? this.reloadPending = !0 : (this.reloadTimer && clearTimeout(this.reloadTimer), this.reloadTimer = setTimeout(() => {
			this.reloadTimer = null, this.isConnected && (this.loading ? this.reloadPending = !0 : this.trackerEngine && (this.closeEngine(), this.loadModel()));
		}, st));
	}
	syncConsentListener() {
		this.unlistenConsent?.(), this.unlistenConsent = null, this.consentProvider && (this.unlistenConsent = T(this.consentProvider, (e) => {
			let t = tt(e);
			t && this.answerConsent(t);
		}));
	}
	answerConsent(e) {
		let t = this.status.consent?.key ?? this.decision?.consentKey;
		t && it().set(t, e), e === "declined" ? this.patch({
			phase: "declined",
			consent: null
		}) : this.trackerEngine || this.loadModel();
	}
	closeEngine() {
		try {
			this.trackerEngine?.close();
		} catch {}
		this.trackerEngine = null, this.lastToken = null, this.resetCore(), this.status.phase === "ready" && (this.status = {
			...this.status,
			phase: "idle"
		});
	}
	patch(e) {
		this.status = {
			...this.status,
			...e
		}, this.publishStatus();
	}
	publishStatus() {
		let e = (this.statusProvider || (this.id ? `${this.id}State` : "")).trim();
		e && !this.publishQueued && (this.publishQueued = !0, queueMicrotask(() => {
			this.publishQueued = !1, s(e, this.getState());
		}));
	}
	render() {
		return null;
	}
};
A([t({
	type: String,
	attribute: "for"
})], j.prototype, "for", void 0), A([t({ type: String })], j.prototype, "model", void 0), A([t({
	type: String,
	attribute: "model-sha256"
})], j.prototype, "modelSha256", void 0), A([t({ type: String })], j.prototype, "thread", void 0), A([t({ type: String })], j.prototype, "engine", void 0), A([t({ type: Number })], j.prototype, "fps", void 0), A([t({ type: String })], j.prototype, "delegate", void 0), A([t({ type: String })], j.prototype, "mirror", void 0), A([t({ type: Number })], j.prototype, "smooth", void 0), A([t({
	type: Number,
	attribute: "hold-ms"
})], j.prototype, "holdMs", void 0), A([t({
	type: Number,
	attribute: "min-score"
})], j.prototype, "minScore", void 0), A([t({ type: String })], j.prototype, "map", void 0), A([t({ type: String })], j.prototype, "outputProvider", void 0), A([t({ type: String })], j.prototype, "statusProvider", void 0), A([t({ type: String })], j.prototype, "consentProvider", void 0), A([t({ type: String })], j.prototype, "load", void 0), A([t({ type: String })], j.prototype, "params", void 0), A([t({ type: String })], j.prototype, "control", void 0);
function ut(e) {
	try {
		return o(e).get();
	} catch {
		return;
	}
}
// src/addons/vision/hand-tracker.ts
var dt = "sonic-hand-tracker", M = class extends j {
	constructor(...e) {
		super(...e), this.maxHands = 2, this.gestures = "true", this.core = new Fe({
			smooth: .5,
			holdMs: 150,
			mirror: !0
		});
	}
	defaultModel() {
		return this.gestures === "false" ? "hand-landmarker" : "gesture-recognizer";
	}
	extraReloadKeys() {
		return ["gestures", "maxHands"];
	}
	paramSpecs() {
		return {
			...super.paramSpecs(),
			maxHands: {
				kind: "number",
				min: 1,
				max: 2,
				int: !0
			},
			gestures: C
		};
	}
	hasCustomEngine() {
		return !!(d().createEngine || d().createMpEngine);
	}
	async createEngine(e) {
		return await (d().createEngine ?? ue)({
			model: e,
			gestures: this.gestures !== "false",
			maxHands: Math.max(1, Math.min(2, Math.round(this.maxHands) || 2)),
			minScore: this.minScore,
			delegate: this.delegate,
			thread: this.thread
		});
	}
	toOutput(e, t, n) {
		return this.core.configure({ mirror: n }), this.core.update(e, t);
	}
	configureCore(e) {
		this.core.configure(e);
	}
	resetCore() {
		this.core.reset();
	}
};
A([t({
	type: Number,
	attribute: "max-hands"
})], M.prototype, "maxHands", void 0), A([t({ type: String })], M.prototype, "gestures", void 0), M = A([e(dt)], M);
// src/shared/ml/face.ts
var N = (e, t, n) => e < t ? t : e > n ? n : e, ft = (e, t) => ({
	x: (e.x + t.x) / 2,
	y: (e.y + t.y) / 2,
	z: (e.z + t.z) / 2
});
function pt(e) {
	return e.map((e) => ({
		x: 1 - e.x,
		y: e.y,
		z: e.z
	}));
}
function mt(e) {
	let t = e[1], n = e[234], r = e[454], i = ft(e[33], e[133]), a = ft(e[263], e[362]), o = ft(i, a), s = e[152], c = Math.max(Math.hypot(r.x - n.x, r.y - n.y), 1e-4), l = ft(n, r), u = N((t.x - l.x) / c * 2, -1, 1), d = Math.max(Math.hypot(s.x - o.x, s.y - o.y), 1e-4), f = N(-((t.y - o.y) / d - .5) * 4, -1, 1), p = N(Math.atan2(a.y - i.y, a.x - i.x) / (Math.PI / 4), -1, 1);
	return {
		x: t.x,
		y: t.y,
		z: t.z,
		size: c,
		yaw: u,
		pitch: f,
		roll: p
	};
}
var P = (e, t) => e[t] ?? 0, F = (...e) => e.reduce((e, t) => e + t, 0) / e.length;
function ht(e, t) {
	let n = t ? "Left" : "Right", r = t ? "Right" : "Left", i = N(F(P(e, `eyeLookOut${r}`), P(e, `eyeLookIn${n}`)) - F(P(e, `eyeLookOut${n}`), P(e, `eyeLookIn${r}`)), -1, 1), a = N(F(P(e, "eyeLookUpLeft"), P(e, "eyeLookUpRight")) - F(P(e, "eyeLookDownLeft"), P(e, "eyeLookDownRight")), -1, 1);
	return {
		mouthOpen: P(e, "jawOpen"),
		smile: F(P(e, "mouthSmileLeft"), P(e, "mouthSmileRight")),
		pucker: P(e, "mouthPucker"),
		browUp: F(P(e, "browInnerUp"), P(e, "browOuterUpLeft"), P(e, "browOuterUpRight")),
		browDown: F(P(e, "browDownLeft"), P(e, "browDownRight")),
		blinkLeft: P(e, `eyeBlink${n}`),
		blinkRight: P(e, `eyeBlink${r}`),
		gazeX: i,
		gazeY: a
	};
}
// src/addons/vision/face-state.ts
var gt = [
	"x",
	"y",
	"z",
	"size",
	"yaw",
	"pitch",
	"roll",
	"mouthOpen",
	"smile",
	"pucker",
	"browUp",
	"browDown",
	"blinkLeft",
	"blinkRight",
	"gazeX",
	"gazeY"
], _t = {
	x: .5,
	y: .5,
	z: 0,
	size: 0,
	yaw: 0,
	pitch: 0,
	roll: 0,
	mouthOpen: 0,
	smile: 0,
	pucker: 0,
	browUp: 0,
	browDown: 0,
	blinkLeft: 0,
	blinkRight: 0,
	gazeX: 0,
	gazeY: 0
}, vt = class {
	constructor(e) {
		this.last = { ..._t }, this.lastBlend = {}, this.present = 0, this.lastSeen = -Infinity, this.opts = { ...e }, this.smoother = new S(e.smooth);
	}
	configure(e) {
		e.smooth !== void 0 && e.smooth !== this.opts.smooth && (this.smoother = new S(e.smooth)), this.opts = {
			...this.opts,
			...e
		};
	}
	reset() {
		this.smoother.reset(), this.last = { ..._t }, this.lastBlend = {}, this.present = 0, this.lastSeen = -Infinity;
	}
	update(e, t) {
		let n = [];
		if (e.length > 0) {
			let r = e[0], i = {
				...mt(this.opts.mirror ? pt(r.landmarks) : r.landmarks),
				...ht(r.blendshapes, this.opts.mirror)
			}, a = { ..._t };
			for (let e of gt) a[e] = this.smoother.apply(e, i[e], t);
			this.last = a, this.lastBlend = r.blendshapes, this.present = 1, this.lastSeen = t;
			for (let t of e) {
				let e = { blend: t.blendshapes };
				this.opts.landmarks && (e.landmarks = this.opts.mirror ? pt(t.landmarks) : t.landmarks), n.push(e);
			}
		} else this.present === 1 && t - this.lastSeen > this.opts.holdMs && (this.present = 0, this.smoother.reset());
		let r = {
			...this.last,
			present: this.present,
			count: e.length,
			blend: { ...this.lastBlend },
			faces: n
		};
		if (this.opts.map && this.opts.map.ok) for (let [e, t] of Object.entries(b(this.opts.map, r))) x(r, e, t);
		return r;
	}
};
// src/addons/vision/landmarkers.ts
function yt(e) {
	let t = [], n = e.faceLandmarks ?? [];
	for (let r = 0; r < n.length; r++) {
		let i = n[r];
		if (!i || i.length < 468) continue;
		let a = {};
		for (let t of e.faceBlendshapes?.[r]?.categories ?? []) t.categoryName && typeof t.score == "number" && (a[t.categoryName] = t.score);
		t.push({
			landmarks: i.map((e) => ({
				x: e.x,
				y: e.y,
				z: e.z
			})),
			blendshapes: a
		});
	}
	return t;
}
function bt(e) {
	let t = [], n = e.landmarks ?? [];
	for (let r = 0; r < n.length; r++) {
		let i = n[r];
		if (!i || i.length < 33) continue;
		let a = i.map((e) => ({
			x: e.x,
			y: e.y,
			z: e.z,
			visibility: e.visibility ?? 1
		})), o = e.worldLandmarks?.[r];
		t.push({
			landmarks: a,
			world: o?.map((e) => ({
				x: e.x,
				y: e.y,
				z: e.z
			}))
		});
	}
	return t;
}
var I = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
function xt(e, t = 0) {
	let n = e.size;
	if (!n || n.width <= 0 || n.height <= 0) return [];
	let r = [];
	for (let i of e.detections ?? []) {
		let e = i.boundingBox, a = i.categories?.[0];
		if (!e || !a) continue;
		let o = a.score ?? 0;
		if (o < t) continue;
		let s = I(e.originX / n.width), c = I(e.originY / n.height);
		r.push({
			label: a.categoryName ?? a.displayName ?? "",
			score: o,
			x: s,
			y: c,
			w: I((e.originX + e.width) / n.width) - s,
			h: I((e.originY + e.height) / n.height) - c
		});
	}
	return r.sort((e, t) => t.score - e.score);
}
// src/addons/vision/face-tracker.ts
var St = "sonic-face-tracker", L = class extends j {
	constructor(...e) {
		super(...e), this.maxFaces = 1, this.landmarks = "false", this.core = new vt({
			smooth: .5,
			holdMs: 150,
			mirror: !0
		});
	}
	defaultModel() {
		return "face-landmarker";
	}
	extraReloadKeys() {
		return ["maxFaces"];
	}
	paramSpecs() {
		return {
			...super.paramSpecs(),
			maxFaces: {
				kind: "number",
				min: 1,
				max: 2,
				int: !0
			},
			landmarks: C
		};
	}
	hasCustomEngine() {
		return !!d().createMpEngine;
	}
	async createEngine(e) {
		let t = await (d().createMpEngine ?? h)({
			task: "face",
			model: e,
			options: {
				numFaces: Math.max(1, Math.min(2, Math.round(this.maxFaces) || 1)),
				minFaceDetectionConfidence: this.minScore,
				minFacePresenceConfidence: this.minScore,
				minTrackingConfidence: this.minScore,
				outputFaceBlendshapes: !0
			},
			delegate: this.delegate,
			thread: this.thread
		});
		return {
			backend: t.backend,
			thread: t.thread,
			close: () => t.close(),
			detect: async (e, n) => yt(await t.detect(e, n))
		};
	}
	toOutput(e, t, n) {
		return this.core.configure({
			mirror: n,
			landmarks: this.landmarks === "true"
		}), this.core.update(e, t);
	}
	configureCore(e) {
		this.core.configure(e);
	}
	resetCore() {
		this.core.reset();
	}
};
A([t({
	type: Number,
	attribute: "max-faces"
})], L.prototype, "maxFaces", void 0), A([t({ type: String })], L.prototype, "landmarks", void 0), L = A([e(St)], L);
// src/shared/ml/pose.ts
var Ct = /* @__PURE__ */ "nose.leftEyeInner.leftEye.leftEyeOuter.rightEyeInner.rightEye.rightEyeOuter.leftEar.rightEar.mouthLeft.mouthRight.leftShoulder.rightShoulder.leftElbow.rightElbow.leftWrist.rightWrist.leftPinky.rightPinky.leftIndex.rightIndex.leftThumb.rightThumb.leftHip.rightHip.leftKnee.rightKnee.leftAnkle.rightAnkle.leftHeel.rightHeel.leftFootIndex.rightFootIndex".split(".");
function wt(e) {
	return e.startsWith("left") ? "right" + e.slice(4) : e.startsWith("right") ? "left" + e.slice(5) : e;
}
var Tt = (e, t, n) => e < t ? t : e > n ? n : e, Et = (e, t) => Math.hypot(e.x - t.x, e.y - t.y), Dt = (e, t) => ({
	x: (e.x + t.x) / 2,
	y: (e.y + t.y) / 2
});
function Ot(e) {
	return e.map((e) => ({
		x: 1 - e.x,
		y: e.y,
		z: e.z,
		visibility: e.visibility
	}));
}
function kt(e, t) {
	let n = {};
	return Ct.forEach((r, i) => {
		e[i] && (n[t ? wt(r) : r] = e[i]);
	}), n;
}
var At = [
	"elbowLeft",
	"elbowRight",
	"kneeLeft",
	"kneeRight",
	"squat"
];
function jt(e, t, n) {
	let r = e.x - t.x, i = e.y - t.y, a = e.z - t.z, o = n.x - t.x, s = n.y - t.y, c = n.z - t.z, l = Math.hypot(r, i, a) * Math.hypot(o, s, c);
	if (l < 1e-12) return 180;
	let u = (r * o + i * s + a * c) / l;
	return Math.acos(u < -1 ? -1 : u > 1 ? 1 : u) * 180 / Math.PI;
}
function Mt(e) {
	let t = (e, t, n) => e && t && n ? Tt((jt(e, t, n) - 45) / 135, 0, 1) : 1, n = t(e.leftHip, e.leftKnee, e.leftAnkle), r = t(e.rightHip, e.rightKnee, e.rightAnkle);
	return {
		elbowLeft: t(e.leftShoulder, e.leftElbow, e.leftWrist),
		elbowRight: t(e.rightShoulder, e.rightElbow, e.rightWrist),
		kneeLeft: n,
		kneeRight: r,
		squat: 1 - (n + r) / 2
	};
}
function Nt(e) {
	let t = Dt(e.leftShoulder, e.rightShoulder), n = Dt(e.leftHip, e.rightHip), r = Math.max(Math.hypot(t.x - n.x, t.y - n.y), 1e-4), i = Math.max(Et(e.leftShoulder, e.rightShoulder), 1e-4), a = (e, t) => Tt(.5 + (t.y - e.y) / r / 2, 0, 1);
	return {
		x: n.x,
		y: n.y,
		raiseLeft: a(e.leftWrist, e.leftShoulder),
		raiseRight: a(e.rightWrist, e.rightShoulder),
		span: Et(e.leftWrist, e.rightWrist) / i,
		lean: Tt((t.x - n.x) / r, -1, 1),
		...Mt(e)
	};
}
// src/addons/vision/pose-state.ts
var Pt = [
	"x",
	"y",
	"raiseLeft",
	"raiseRight",
	"span",
	"lean",
	...At
], Ft = () => {
	let e = {};
	for (let t of Ct) e[t] = {
		x: .5,
		y: .5,
		z: 0,
		v: 0
	};
	return e;
}, It = {
	x: .5,
	y: .5,
	raiseLeft: .5,
	raiseRight: .5,
	span: 0,
	lean: 0,
	elbowLeft: 1,
	elbowRight: 1,
	kneeLeft: 1,
	kneeRight: 1,
	squat: 0
}, Lt = class {
	constructor(e) {
		this.joints = Ft(), this.metrics = { ...It }, this.present = 0, this.lastSeen = -Infinity, this.opts = { ...e }, this.smoother = new S(e.smooth);
	}
	configure(e) {
		e.smooth !== void 0 && e.smooth !== this.opts.smooth && (this.smoother = new S(e.smooth)), this.opts = {
			...this.opts,
			...e
		};
	}
	reset() {
		this.smoother.reset(), this.joints = Ft(), this.metrics = { ...It }, this.present = 0, this.lastSeen = -Infinity;
	}
	update(e, t) {
		let n = [];
		if (e.length > 0) {
			let r = e[0], i = kt(this.opts.mirror ? Ot(r.landmarks) : r.landmarks, !this.opts.mirror), a = Ft();
			for (let e of Ct) {
				let n = i[e];
				n && (a[e] = {
					x: this.smoother.apply(`${e}.x`, n.x, t),
					y: this.smoother.apply(`${e}.y`, n.y, t),
					z: this.smoother.apply(`${e}.z`, n.z, t),
					v: n.visibility
				});
			}
			this.joints = a;
			let o = Nt(i);
			if (r.world && r.world.length >= 33) {
				let e = kt(r.world.map((e) => ({
					...e,
					visibility: 1
				})), !this.opts.mirror);
				Object.assign(o, Mt(e));
			}
			let s = { ...It };
			for (let e of Pt) s[e] = this.smoother.apply(e, o[e], t);
			this.metrics = s, this.present = 1, this.lastSeen = t;
			for (let t of e) n.push({
				landmarks: (this.opts.mirror ? Ot(t.landmarks) : t.landmarks).map(({ x: e, y: t, z: n }) => ({
					x: e,
					y: t,
					z: n
				})),
				world: t.world
			});
		} else this.present === 1 && t - this.lastSeen > this.opts.holdMs && (this.present = 0, this.smoother.reset());
		let r = {
			...this.metrics,
			present: this.present,
			count: e.length,
			joints: this.joints,
			poses: n
		};
		if (this.opts.map && this.opts.map.ok) for (let [e, t] of Object.entries(b(this.opts.map, r))) x(r, e, t);
		return r;
	}
}, Rt = "sonic-pose-tracker", R = class extends j {
	constructor(...e) {
		super(...e), this.maxPoses = 1, this.core = new Lt({
			smooth: .5,
			holdMs: 150,
			mirror: !0
		});
	}
	defaultModel() {
		return "pose-landmarker";
	}
	extraReloadKeys() {
		return ["maxPoses"];
	}
	paramSpecs() {
		return {
			...super.paramSpecs(),
			maxPoses: {
				kind: "number",
				min: 1,
				max: 4,
				int: !0
			}
		};
	}
	hasCustomEngine() {
		return !!d().createMpEngine;
	}
	async createEngine(e) {
		let t = await (d().createMpEngine ?? h)({
			task: "pose",
			model: e,
			options: {
				numPoses: Math.max(1, Math.min(4, Math.round(this.maxPoses) || 1)),
				minPoseDetectionConfidence: this.minScore,
				minPosePresenceConfidence: this.minScore,
				minTrackingConfidence: this.minScore
			},
			delegate: this.delegate,
			thread: this.thread
		});
		return {
			backend: t.backend,
			thread: t.thread,
			close: () => t.close(),
			detect: async (e, n) => bt(await t.detect(e, n))
		};
	}
	toOutput(e, t, n) {
		return this.core.configure({ mirror: n }), this.core.update(e, t);
	}
	configureCore(e) {
		this.core.configure(e);
	}
	resetCore() {
		this.core.reset();
	}
};
A([t({
	type: Number,
	attribute: "max-poses"
})], R.prototype, "maxPoses", void 0), R = A([e(Rt)], R);
// src/shared/ml/tracking.ts
var zt = (e) => e.toLowerCase().replace(/[^a-z0-9]+/g, "_");
function Bt(e, t) {
	if (!(e.w > 0 && e.h > 0 && t.w > 0 && t.h > 0)) return 0;
	let n = Math.min(e.x + e.w, t.x + t.w) - Math.max(e.x, t.x), r = Math.min(e.y + e.h, t.y + t.h) - Math.max(e.y, t.y);
	if (n <= 0 || r <= 0) return 0;
	let i = n * r;
	return i / (e.w * e.h + t.w * t.h - i);
}
var Vt = class {
	constructor(e = {}) {
		this.tracks = [], this.next = 1, this.opts = {
			iou: .3,
			maxAgeMs: 500,
			...e
		};
	}
	configure(e) {
		this.opts = {
			...this.opts,
			...e
		};
	}
	reset() {
		this.tracks = [], this.next = 1;
	}
	alive() {
		return new Set(this.tracks.map((e) => e.id));
	}
	update(e, t) {
		let n = Math.max(.01, Math.min(.99, this.opts.iou)), r = [];
		e.forEach((e, t) => {
			let i = zt(e.label);
			this.tracks.forEach((a, o) => {
				if (a.key !== i) return;
				let s = Bt(a, e);
				s >= n && r.push({
					t: o,
					d: t,
					v: s
				});
			});
		}), r.sort((e, t) => t.v - e.v);
		let i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map();
		for (let e of r) i.has(e.t) || a.has(e.d) || (i.add(e.t), a.set(e.d, this.tracks[e.t]));
		let o = e.map((e, n) => {
			let r = a.get(n);
			return r || (r = {
				id: this.next++,
				key: zt(e.label),
				x: e.x,
				y: e.y,
				w: e.w,
				h: e.h,
				firstSeen: t,
				lastSeen: t
			}, this.tracks.push(r)), r.x = e.x, r.y = e.y, r.w = e.w, r.h = e.h, r.lastSeen = t, {
				id: r.id,
				ageMs: Math.max(0, Math.round(t - r.firstSeen))
			};
		});
		return this.tracks = this.tracks.filter((e) => t - e.lastSeen <= this.opts.maxAgeMs), o;
	}
}, Ht = {
	label: "",
	score: 0,
	x: 0,
	y: 0,
	w: 0,
	h: 0,
	cx: .5,
	cy: .5
};
function z(e) {
	return e.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "objet";
}
var Ut = class {
	constructor(e) {
		this.last = null, this.lastSeen = -Infinity, this.ids = new Vt(), this.smoothers = /* @__PURE__ */ new Map(), this.opts = { ...e }, this.configure({});
	}
	configure(e) {
		this.opts = {
			...this.opts,
			...e
		}, this.ids.configure({
			...this.opts.trackIou === void 0 ? {} : { iou: this.opts.trackIou },
			...this.opts.trackMaxAgeMs === void 0 ? {} : { maxAgeMs: this.opts.trackMaxAgeMs }
		});
	}
	reset() {
		this.last = null, this.lastSeen = -Infinity, this.ids.reset(), this.smoothers.clear();
	}
	update(e, t) {
		if (e.length === 0 && this.last && t - this.lastSeen <= this.opts.holdMs) return this.last;
		let n = e.map((e) => {
			let t = this.opts.mirror ? 1 - (e.x + e.w) : e.x;
			return {
				label: e.label,
				score: e.score,
				x: t,
				y: e.y,
				w: e.w,
				h: e.h,
				cx: t + e.w / 2,
				cy: e.y + e.h / 2
			};
		});
		this.opts.track ? this.identify(n, t) : this.smoothers.size && this.smoothers.clear();
		let r = {};
		for (let e of n) {
			let t = z(e.label);
			r[t] = (r[t] ?? 0) + 1;
		}
		let i = n[0] ?? Ht, a = {
			present: +!!n.length,
			count: n.length,
			...i,
			labels: r,
			objects: n
		};
		if (this.opts.track && (a.ids = n.map((e) => e.id)), n.length && (this.lastSeen = t), this.opts.map && this.opts.map.ok) for (let [e, t] of Object.entries(b(this.opts.map, a))) x(a, e, t);
		return this.last = n.length ? a : null, a;
	}
	identify(e, t) {
		let n = this.ids.update(e, t), r = this.opts.smooth ?? 0;
		e.forEach((e, i) => {
			if (e.id = n[i].id, e.ageMs = n[i].ageMs, !(r > 0)) return;
			let a = this.smoothers.get(e.id);
			a ? a.smooth = r : this.smoothers.set(e.id, a = new S(r)), e.x = a.apply("x", e.x, t), e.y = a.apply("y", e.y, t), e.w = a.apply("w", e.w, t), e.h = a.apply("h", e.h, t), e.cx = e.x + e.w / 2, e.cy = e.y + e.h / 2;
		});
		let i = this.ids.alive();
		for (let e of [...this.smoothers.keys()]) i.has(e) || this.smoothers.delete(e);
	}
}, Wt = "sonic-object-detector", B = class extends j {
	constructor(...e) {
		super(...e), this.maxResults = 5, this.categories = "", this.track = "false", this.trackIou = .3, this.trackMaxAgeMs = 500, this.core = new Ut({
			holdMs: 150,
			mirror: !0
		}), this.smoothValue = 0;
	}
	defaultModel() {
		return "object-detector";
	}
	extraReloadKeys() {
		return ["maxResults", "categories"];
	}
	paramSpecs() {
		return {
			...super.paramSpecs(),
			categories: {
				kind: "string",
				max: 1e3
			},
			maxResults: {
				kind: "number",
				min: 1,
				max: 20,
				int: !0
			},
			track: C,
			trackIou: {
				kind: "number",
				min: 0,
				max: 1
			},
			trackMaxAgeMs: {
				kind: "number",
				min: 0,
				max: 6e4,
				int: !0
			}
		};
	}
	hasCustomEngine() {
		return !!d().createMpEngine;
	}
	async createEngine(e) {
		let t = d().createMpEngine ?? h, n = this.categories.split(",").map((e) => e.trim()).filter(Boolean), r = this.minScore, i = await t({
			task: "detect",
			model: e,
			options: {
				maxResults: Math.max(1, Math.min(20, Math.round(this.maxResults) || 5)),
				scoreThreshold: r,
				...n.length ? { categoryAllowlist: n } : {}
			},
			delegate: this.delegate,
			thread: this.thread
		});
		return {
			backend: i.backend,
			thread: i.thread,
			close: () => i.close(),
			detect: async (e, t) => xt(await i.detect(e, t), r)
		};
	}
	toOutput(e, t, n) {
		return this.core.configure({
			mirror: n,
			track: this.track === "true",
			trackIou: Number(this.trackIou) || .3,
			trackMaxAgeMs: Number(this.trackMaxAgeMs) || 500,
			smooth: this.smoothValue
		}), this.core.update(e, t);
	}
	configureCore(e) {
		this.smoothValue = e.smooth, this.core.configure({
			holdMs: e.holdMs,
			map: e.map,
			smooth: e.smooth
		});
	}
	resetCore() {
		this.core.reset();
	}
};
A([t({
	type: Number,
	attribute: "max-results"
})], B.prototype, "maxResults", void 0), A([t({ type: String })], B.prototype, "categories", void 0), A([t({ type: String })], B.prototype, "track", void 0), A([t({
	type: Number,
	attribute: "track-iou"
})], B.prototype, "trackIou", void 0), A([t({
	type: Number,
	attribute: "track-max-age-ms"
})], B.prototype, "trackMaxAgeMs", void 0), B = A([e(Wt)], B);
// src/shared/ml/mask.ts
function Gt(e, t, n, r = 128, i = !1) {
	let a = 0, o = 0, s = 0, c = t, l = n, u = -1, d = -1;
	for (let i = 0; i < n; i++) {
		let n = i * t;
		for (let f = 0; f < t; f++) e[n + f] >= r && (a++, o += f, s += i, f < c && (c = f), f > u && (u = f), i < l && (l = i), i > d && (d = i));
	}
	if (a === 0 || t === 0 || n === 0) return {
		coverage: 0,
		cx: .5,
		cy: .5,
		x0: 0,
		y0: 0,
		x1: 0,
		y1: 0
	};
	let f = (o / a + .5) / t, p = c / t, m = (u + 1) / t;
	return {
		coverage: a / (t * n),
		cx: i ? 1 - f : f,
		cy: (s / a + .5) / n,
		x0: i ? 1 - m : p,
		y0: l / n,
		x1: i ? 1 - p : m,
		y1: (d + 1) / n
	};
}
function Kt(e, t, n, r, i, a) {
	let o = new Uint8ClampedArray(t * n * 4);
	for (let s = 0; s < n; s++) for (let n = 0; n < t; n++) {
		let c = i ? t - 1 - n : n, l = e[s * t + c] ?? 0;
		a && (l = 255 - l);
		let u = (s * t + n) * 4;
		r === "alpha" ? (o[u] = o[u + 1] = o[u + 2] = 255, o[u + 3] = l) : (o[u] = o[u + 1] = o[u + 2] = l, o[u + 3] = 255);
	}
	return o;
}
// src/shared/ml/segment-classes.ts
var qt = {
	"selfie-segmenter": ["background", "person"],
	"hair-segmenter": ["background", "hair"],
	"selfie-multiclass": [
		"background",
		"hair",
		"body-skin",
		"face-skin",
		"clothes",
		"others"
	],
	"deeplab-v3": [
		"background",
		"aeroplane",
		"bicycle",
		"bird",
		"boat",
		"bottle",
		"bus",
		"car",
		"cat",
		"chair",
		"cow",
		"dining-table",
		"dog",
		"horse",
		"motorbike",
		"person",
		"potted-plant",
		"sheep",
		"sofa",
		"train",
		"tv"
	]
};
function Jt(e) {
	return (e ?? "").split(/[\s,]+/).map((e) => e.trim()).filter(Boolean);
}
function Yt(e, t, n) {
	let r = Jt(e);
	if (r.length > 0) return r.length === n ? r : [];
	let i = qt[t.trim()];
	return i && i.length === n ? i : [];
}
function Xt(e, t, n) {
	let r = (e) => e.toLowerCase().replace(/[-_\s]/g, ""), i = new Map(t.map((e, t) => [r(e), t])), a = [], o = [];
	for (let t of Jt(e)) {
		let e = i.get(r(t)), s = /^\d+$/.test(t) ? Number(t) : -1, c = e === void 0 ? s >= 0 && s < n ? s : -1 : e;
		c < 0 ? o.push(t) : a.includes(c) || a.push(c);
	}
	return {
		indices: a,
		unknown: o
	};
}
function Zt(e, t) {
	if (t < 2) return [];
	let n = Math.max(0, e.findIndex((e) => e.toLowerCase() === "background"));
	return Array.from({ length: t }, (e, t) => t).filter((e) => e !== n);
}
function Qt(e, t) {
	let n = t.map((t) => e[t]).filter((e) => !!e && e.width > 0 && e.height > 0);
	if (n.length === 0) return null;
	let { width: r, height: i } = n[0], a = n.filter((e) => e.width === r && e.height === i && e.data.length >= r * i);
	if (a.length === 0) return null;
	let o = new Uint8ClampedArray(r * i);
	for (let e of a) for (let t = 0; t < o.length; t++) e.data[t] > o[t] && (o[t] = e.data[t]);
	return {
		width: r,
		height: i,
		data: o
	};
}
// src/addons/vision/segmenter.ts
var $t = "sonic-segmenter", V = {
	coverage: 0,
	cx: .5,
	cy: .5,
	x0: 0,
	y0: 0,
	x1: 0,
	y1: 0
}, en = [
	"coverage",
	"cx",
	"cy",
	"x0",
	"y0",
	"x1",
	"y1"
], H = class extends j {
	constructor(...e) {
		super(...e), this.mode = "gray", this.invert = "false", this.threshold = .5, this.maskIndex = "auto", this.classes = "", this.labels = "", this.classStats = "false", this.canvas = null, this.seq = 0, this.smoother = new S(.5), this.hold = 150, this.lastSeen = -Infinity, this.last = {
			present: 0,
			...V
		}, this.compiled = null;
	}
	getFrameCanvas() {
		return this.seq > 0 ? this.canvas : null;
	}
	get frameSeq() {
		return this.seq;
	}
	defaultModel() {
		return "selfie-segmenter";
	}
	extraReloadKeys() {
		return [];
	}
	paramSpecs() {
		return {
			...super.paramSpecs(),
			threshold: {
				kind: "number",
				min: 0,
				max: 1
			},
			mode: {
				kind: "enum",
				values: ["gray", "alpha"]
			},
			invert: C,
			maskIndex: {
				kind: "string",
				pattern: /^(auto|\d{1,3})$/
			},
			classes: {
				kind: "string",
				max: 1e3
			},
			labels: {
				kind: "string",
				max: 4e3
			},
			classStats: C
		};
	}
	hasCustomEngine() {
		return !!d().createMpEngine;
	}
	async createEngine(e) {
		let t = await (d().createMpEngine ?? h)({
			task: "segment",
			model: e,
			options: {
				outputConfidenceMasks: !0,
				outputCategoryMask: !1
			},
			delegate: this.delegate,
			thread: this.thread
		});
		return {
			backend: t.backend,
			thread: t.thread,
			close: () => t.close(),
			detect: async (e, n) => (await t.detect(e, n)).masks ?? []
		};
	}
	pickMask(e) {
		if (e.length === 0) return null;
		let t = Number(this.maskIndex);
		return this.maskIndex !== "auto" && Number.isInteger(t) && e[t] ? e[t] : e.length > 1 ? e[e.length - 1] : e[0];
	}
	selectMask(e, t) {
		let n = [], r = [];
		return this.classes.trim() ? {indices: n, unknown: r} = Xt(this.classes, t, e.length) : t.length > 2 && (n = Zt(t, e.length)), {
			mask: (n.length ? Qt(e, n) : null) ?? this.pickMask(e),
			unknown: r
		};
	}
	classOutput(e, t, n) {
		let r = {}, i = Math.round(this.threshold * 255);
		return e.forEach((e, a) => {
			let o = Gt(e.data, e.width, e.height, i, n);
			r[t[a] ?? String(a)] = {
				coverage: tn(o.coverage),
				cx: tn(o.cx),
				cy: tn(o.cy)
			};
		}), r;
	}
	toOutput(e, t, n) {
		let r = Yt(this.labels, this.model.trim() || this.defaultModel(), e.length), { mask: i, unknown: a } = this.selectMask(e, r);
		if (i && i.width > 0 && i.height > 0) {
			let e = Gt(i.data, i.width, i.height, Math.round(this.threshold * 255), n), r = this.invert === "true";
			if (this.draw(i, n, r), e.coverage > .005) {
				let n = {
					present: 1,
					...V
				};
				for (let r of en) n[r] = this.smoother.apply(r, e[r], t);
				this.last = n, this.lastSeen = t;
			} else t - this.lastSeen > this.hold && (this.last = {
				present: 0,
				...V
			}, this.smoother.reset());
		}
		let o = { ...this.last };
		if (a.length && (o.unknownClasses = a), this.classStats === "true" && e.length > 1 && (o.classes = this.classOutput(e, r, n)), this.compiled && this.compiled.ok) for (let [e, t] of Object.entries(b(this.compiled, o))) x(o, e, t);
		return o;
	}
	draw(e, t, n) {
		this.canvas ||= document.createElement("canvas");
		let r = this.canvas;
		r.width !== e.width && (r.width = e.width), r.height !== e.height && (r.height = e.height);
		let i = r.getContext("2d");
		if (!i) return;
		let a = Kt(e.data, e.width, e.height, this.mode === "alpha" ? "alpha" : "gray", t, n), o = i.createImageData(e.width, e.height);
		o.data.set(a), i.putImageData(o, 0, 0), this.seq++;
	}
	clearMask() {
		let e = this.canvas, t = e?.getContext("2d");
		e && t && (t.clearRect(0, 0, e.width, e.height), this.seq++), this.smoother.reset(), this.last = {
			present: 0,
			...V
		}, this.lastSeen = -Infinity;
	}
	configureCore(e) {
		this.smoother.smooth !== e.smooth && (this.smoother = new S(e.smooth)), this.hold = e.holdMs, this.compiled = e.map;
	}
	resetCore() {
		this.smoother.reset(), this.last = {
			present: 0,
			...V
		}, this.lastSeen = -Infinity, this.seq = 0;
	}
};
A([t({ type: String })], H.prototype, "mode", void 0), A([t({ type: String })], H.prototype, "invert", void 0), A([t({ type: Number })], H.prototype, "threshold", void 0), A([t({
	type: String,
	attribute: "mask-index"
})], H.prototype, "maskIndex", void 0), A([t({ type: String })], H.prototype, "classes", void 0), A([t({ type: String })], H.prototype, "labels", void 0), A([t({
	type: String,
	attribute: "class-stats"
})], H.prototype, "classStats", void 0), H = A([e($t)], H);
var tn = (e) => Math.round(e * 1e3) / 1e3, nn = "sonic-click-segmenter";
function rn(e) {
	let t, n;
	if (typeof e == "string") {
		let r = e.trim().split(/[\s,]+/).map(Number);
		if (r.length < 2) return null;
		[t, n] = r;
	} else if (Array.isArray(e)) t = Number(e[0]), n = Number(e[1]);
	else if (e && typeof e == "object") t = Number(e.x), n = Number(e.y);
	else return null;
	return !Number.isFinite(t) || !Number.isFinite(n) || t < 0 || t > 1 || n < 0 || n > 1 ? null : {
		x: t,
		y: n
	};
}
var U = class extends H {
	constructor(...e) {
		super(...e), this.point = "", this.pointFrom = "", this.clickOn = "", this.live = "true", this.fps = 8, this.pt = null, this.unlistenPoint = null, this.clickEl = null, this.onClick = (e) => {
			let t = this.clickEl, n = e;
			if (!t || typeof n.clientX != "number") return;
			let r = t.getBoundingClientRect();
			r.width <= 0 || r.height <= 0 || this.setPoint(rn({
				x: (n.clientX - r.left) / r.width,
				y: (n.clientY - r.top) / r.height
			}));
		};
	}
	defaultModel() {
		return "interactive-segmenter";
	}
	paramSpecs() {
		return {
			...super.paramSpecs(),
			live: C
		};
	}
	setPoint(e) {
		!e && !this.pt || e && this.pt && e.x === this.pt.x && e.y === this.pt.y || (this.pt = e, e || this.clearMask());
	}
	getPoint() {
		return this.pt ? { ...this.pt } : null;
	}
	disconnectedCallback() {
		this.detachInputs(), super.disconnectedCallback();
	}
	updated(e) {
		super.updated(e), this.isConnected && (e.has("point") || e.has("pointFrom") || e.has("clickOn") || this.clickEl === null) && this.attachInputs();
	}
	attachInputs() {
		this.detachInputs();
		let e = this.pointFrom.trim();
		e ? this.unlistenPoint = T(e, (e) => this.setPoint(rn(e))) : (this.point.trim() || !this.clickOn.trim()) && this.setPoint(rn(this.point));
		let t = this.clickOn.trim().replace(/^#/, ""), n = t ? document.getElementById(t) ?? null : null;
		n && (n.addEventListener("pointerdown", this.onClick), this.clickEl = n);
	}
	detachInputs() {
		this.unlistenPoint?.(), this.unlistenPoint = null, this.clickEl?.removeEventListener("pointerdown", this.onClick), this.clickEl = null;
	}
	isMirrored(e) {
		return this.mirror === "true" || this.mirror === "auto" && typeof HTMLVideoElement < "u" && e instanceof HTMLVideoElement;
	}
	async createEngine(e) {
		let t = await (d().createMpEngine ?? h)({
			task: "interactive",
			model: e,
			options: {},
			delegate: this.delegate,
			thread: this.thread
		}), n = null;
		return {
			backend: t.backend,
			thread: t.thread,
			close: () => t.close(),
			detect: async (e, r) => {
				let i = this.pt;
				if (!i) return [];
				let a = {
					x: this.isMirrored(e) ? 1 - i.x : i.x,
					y: i.y
				}, o = `${a.x},${a.y}`;
				if (this.live === "false" && n?.key === o) return n.masks;
				let s = (await t.detect(e, r, a)).masks ?? [];
				return n = {
					key: o,
					masks: s
				}, s;
			}
		};
	}
	toOutput(e, t, n) {
		return {
			...super.toOutput(e, t, n),
			point: this.pt ? { ...this.pt } : null
		};
	}
};
A([t({ type: String })], U.prototype, "point", void 0), A([t({
	type: String,
	attribute: "point-from"
})], U.prototype, "pointFrom", void 0), A([t({
	type: String,
	attribute: "click-on"
})], U.prototype, "clickOn", void 0), A([t({ type: String })], U.prototype, "live", void 0), A([t({ type: Number })], U.prototype, "fps", void 0), U = A([e(nn)], U);
// src/shared/ml/shapes.ts
var an = [
	[0, 1],
	[1, 2],
	[2, 3],
	[3, 4],
	[0, 5],
	[5, 6],
	[6, 7],
	[7, 8],
	[5, 9],
	[9, 10],
	[10, 11],
	[11, 12],
	[9, 13],
	[13, 14],
	[14, 15],
	[15, 16],
	[13, 17],
	[17, 18],
	[18, 19],
	[19, 20],
	[0, 17]
], on = [
	[0, 1],
	[1, 2],
	[2, 3],
	[3, 7],
	[0, 4],
	[4, 5],
	[5, 6],
	[6, 8],
	[9, 10],
	[11, 12],
	[11, 13],
	[13, 15],
	[15, 17],
	[15, 19],
	[15, 21],
	[17, 19],
	[12, 14],
	[14, 16],
	[16, 18],
	[16, 20],
	[16, 22],
	[18, 20],
	[11, 23],
	[12, 24],
	[23, 24],
	[23, 25],
	[24, 26],
	[25, 27],
	[26, 28],
	[27, 29],
	[28, 30],
	[29, 31],
	[30, 32],
	[27, 31],
	[28, 32]
], sn = {
	oval: [
		10,
		338,
		297,
		332,
		284,
		251,
		389,
		356,
		454,
		323,
		361,
		288,
		397,
		365,
		379,
		378,
		400,
		377,
		152,
		148,
		176,
		149,
		150,
		136,
		172,
		58,
		132,
		93,
		234,
		127,
		162,
		21,
		54,
		103,
		67,
		109
	],
	lips: [
		61,
		146,
		91,
		181,
		84,
		17,
		314,
		405,
		321,
		375,
		291,
		409,
		270,
		269,
		267,
		0,
		37,
		39,
		40,
		185
	],
	eyeA: [
		263,
		249,
		390,
		373,
		374,
		380,
		381,
		382,
		362,
		398,
		384,
		385,
		386,
		387,
		388,
		466
	],
	eyeB: [
		33,
		7,
		163,
		144,
		145,
		153,
		154,
		155,
		133,
		173,
		157,
		158,
		159,
		160,
		161,
		246
	],
	browA: [
		336,
		296,
		334,
		293,
		300
	],
	browB: [
		107,
		66,
		105,
		63,
		70
	]
}, cn = (e) => !!e && typeof e.x == "number" && typeof e.y == "number" && Number.isFinite(e.x) && Number.isFinite(e.y);
function ln(e) {
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (!cn(n)) return null;
		t.push({
			x: n.x,
			y: n.y
		});
	}
	return t;
}
function un(e) {
	if (!e || typeof e != "object") return null;
	let t = e;
	return Array.isArray(t.poses) ? "pose" : Array.isArray(t.faces) ? "face" : Array.isArray(t.hands) ? "hands" : Array.isArray(t.objects) ? "objects" : null;
}
function dn(e, t, n) {
	let r = [];
	for (let [i, a] of t) e[i] && e[a] && r.push({
		type: "line",
		pts: [e[i], e[a]],
		role: n
	});
	return r;
}
function fn(e, t, n = {
	points: !0,
	bones: !0
}) {
	let r = t === "auto" ? un(e) : t;
	if (!r || !e || typeof e != "object") return [];
	let i = e, a = [];
	if (r === "hands") {
		let e = Array.isArray(i.hands) ? i.hands : [];
		for (let t of e) {
			let e = ln(t?.landmarks);
			!e || e.length < 21 || (n.bones && a.push(...dn(e, an, t.role)), n.points && a.push({
				type: "dots",
				pts: e,
				role: t.role
			}));
		}
	} else r === "pose" ? (Array.isArray(i.poses) ? i.poses : []).forEach((e, t) => {
		let r = ln(e?.landmarks);
		if (!r || r.length < 33) return;
		let i = `p${t}`;
		n.bones && a.push(...dn(r, on, i)), n.points && a.push({
			type: "dots",
			pts: r,
			role: i
		});
	}) : r === "objects" ? (Array.isArray(i.objects) ? i.objects : []).forEach((e, t) => {
		let n = e;
		if (![
			n?.x,
			n?.y,
			n?.w,
			n?.h
		].every((e) => typeof e == "number" && Number.isFinite(e))) return;
		let r = typeof n.score == "number" ? ` ${Math.round(n.score * 100)}%` : "";
		a.push({
			type: "rect",
			x: n.x,
			y: n.y,
			w: n.w,
			h: n.h,
			role: `o${t}`,
			label: `${typeof n.label == "string" ? n.label : ""}${r}`.trim()
		});
	}) : r === "face" && (Array.isArray(i.faces) ? i.faces : []).forEach((e, t) => {
		let r = ln(e?.landmarks);
		if (!r || r.length < 468) return;
		let i = `f${t}`;
		if (n.bones) for (let [e, t] of Object.entries(sn)) {
			let n = t.map((e) => r[e]).filter(Boolean);
			a.push({
				type: "line",
				pts: n,
				role: i,
				closed: e === "oval" || e === "lips" || e.startsWith("eye")
			});
		}
		n.points && a.push({
			type: "dots",
			pts: r,
			role: i,
			small: !0
		});
	});
	return a;
}
// src/addons/vision/landmarks-overlay.ts
var pn = "sonic-landmarks-overlay", W = class extends r {
	constructor(...e) {
		super(...e), this.source = "", this.kind = "auto", this.background = "", this.mirror = "auto", this.width = 640, this.height = 480, this.fill = "", this.color = "#f2b45c", this.color2 = "#5cc8f2", this.lineWidth = 3, this.pointRadius = 4, this.points = "true", this.bones = "true", this.data = null, this.unlisten = null, this.raf = 0;
	}
	static {
		this.styles = i`
    :host {
      display: block;
      position: relative;
      line-height: 0;
    }
    canvas {
      width: 100%;
      height: auto;
      display: block;
      border-radius: inherit;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen();
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, cancelAnimationFrame(this.raf), this.raf = 0, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen(), e.has("background") && this.schedule(), this.schedule();
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = null;
		let e = this.source.trim();
		e && (this.unlisten = T(e, (e) => {
			this.data = e, this.schedule();
		}));
	}
	schedule() {
		!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
			this.raf = 0, this.draw(), this.background.trim() && this.schedule();
		}));
	}
	backgroundImage() {
		let e = this.background.trim().replace(/^#/, "");
		if (!e) return null;
		let t = this.getRootNode().getElementById?.(e) ?? document.getElementById(e), n = t?.getFrameSource?.();
		if (n && n.readyState >= 2 && n.videoWidth > 0) return {
			image: n,
			width: n.videoWidth,
			height: n.videoHeight,
			native: !0
		};
		let r = t?.getFrameCanvas?.();
		return r && r.width > 0 && r.height > 0 ? {
			image: r,
			width: r.width,
			height: r.height,
			native: !1
		} : null;
	}
	draw() {
		let e = this.canvas, t = e?.getContext("2d");
		if (!e || !t) return 0;
		let n = this.backgroundImage(), r = n ? n.width : Math.max(1, Math.round(this.width) || 640), i = n ? n.height : Math.max(1, Math.round(this.height) || 480);
		if (e.width !== r && (e.width = r), e.height !== i && (e.height = i), t.clearRect(0, 0, r, i), this.fill && (t.fillStyle = this.fill, t.fillRect(0, 0, r, i)), n) {
			let e = this.mirror === "true" || this.mirror === "auto" && n.native;
			t.save(), e && (t.translate(r, 0), t.scale(-1, 1)), t.drawImage(n.image, 0, 0, r, i), t.restore();
		}
		let a = fn(this.data, this.kind, {
			points: this.points !== "false",
			bones: this.bones !== "false"
		}), o = (e) => e.role === "right" || e.role && /^[pfo][1-9]/.test(e.role) ? this.color2 : this.color;
		t.lineWidth = Math.max(.5, this.lineWidth), t.lineJoin = "round", t.lineCap = "round";
		for (let e of a) {
			let n = o(e);
			if (e.type === "rect") t.strokeStyle = n, t.strokeRect(e.x * r, e.y * i, e.w * r, e.h * i), e.label && (t.fillStyle = n, t.font = `${Math.max(10, Math.round(i / 32))}px system-ui, sans-serif`, t.fillText(e.label, e.x * r + 4, Math.max(12, e.y * i - 4)));
			else if (e.type === "line") {
				if (e.pts.length < 2) continue;
				t.strokeStyle = n, t.beginPath(), t.moveTo(e.pts[0].x * r, e.pts[0].y * i);
				for (let n = 1; n < e.pts.length; n++) t.lineTo(e.pts[n].x * r, e.pts[n].y * i);
				e.closed && t.closePath(), t.stroke();
			} else {
				t.fillStyle = n;
				let a = Math.max(.5, e.small ? this.pointRadius / 3 : this.pointRadius);
				for (let n of e.pts) t.beginPath(), t.arc(n.x * r, n.y * i, a, 0, Math.PI * 2), t.fill();
			}
		}
		return a.length;
	}
	render() {
		return a`<canvas width=${this.width} height=${this.height} part="canvas"></canvas>`;
	}
};
A([t({ type: String })], W.prototype, "source", void 0), A([t({ type: String })], W.prototype, "kind", void 0), A([t({ type: String })], W.prototype, "background", void 0), A([t({ type: String })], W.prototype, "mirror", void 0), A([t({ type: Number })], W.prototype, "width", void 0), A([t({ type: Number })], W.prototype, "height", void 0), A([t({ type: String })], W.prototype, "fill", void 0), A([t({ type: String })], W.prototype, "color", void 0), A([t({ type: String })], W.prototype, "color2", void 0), A([t({
	type: Number,
	attribute: "line-width"
})], W.prototype, "lineWidth", void 0), A([t({
	type: Number,
	attribute: "point-radius"
})], W.prototype, "pointRadius", void 0), A([t({ type: String })], W.prototype, "points", void 0), A([t({ type: String })], W.prototype, "bones", void 0), A([n("canvas")], W.prototype, "canvas", void 0), W = A([e(pn)], W);
// src/shared/media/urls.ts
function mn(e, t) {
	let n = String(e ?? "").trim();
	return !n || /^(javascript|vbscript|file):/i.test(n) ? !1 : /^data:/i.test(n) ? RegExp(`^data:${t}/`, "i").test(n) : /^blob:/i.test(n) ? !0 : /^[a-z][a-z0-9+.-]*:/i.test(n) ? /^https:/i.test(n) : !n.startsWith("//");
}
// src/shared/ml/face-mesh-data.ts
var hn = new Float32Array([
	.5,
	.6525,
	.5,
	.5475,
	.5,
	.6024,
	.4821,
	.472,
	.5002,
	.5272,
	.4999,
	.4983,
	.4995,
	.4011,
	.2897,
	.3808,
	.5,
	.3124,
	.5,
	.2699,
	.5,
	.1071,
	.5,
	.6662,
	.5,
	.6792,
	.5,
	.6923,
	.5,
	.6953,
	.5,
	.7059,
	.5,
	.7194,
	.5,
	.737,
	.5,
	.7814,
	.4998,
	.563,
	.4738,
	.5739,
	.1049,
	.2541,
	.3659,
	.4096,
	.3388,
	.413,
	.3111,
	.4095,
	.2747,
	.3891,
	.3934,
	.4037,
	.3452,
	.344,
	.3701,
	.3461,
	.3193,
	.3473,
	.2979,
	.3536,
	.2478,
	.4108,
	.3969,
	.8428,
	.2801,
	.3756,
	.1063,
	.4,
	.2099,
	.3914,
	.3558,
	.5344,
	.4718,
	.6504,
	.4742,
	.6802,
	.4398,
	.6572,
	.4146,
	.6665,
	.4504,
	.6809,
	.4288,
	.6827,
	.375,
	.7278,
	.4867,
	.5476,
	.4853,
	.5274,
	.2578,
	.3145,
	.4012,
	.4552,
	.4298,
	.5486,
	.4214,
	.5337,
	.2769,
	.5321,
	.4834,
	.4996,
	.3372,
	.2829,
	.2964,
	.2932,
	.1693,
	.1938,
	.4476,
	.3026,
	.3924,
	.3539,
	.3545,
	.6968,
	.0673,
	.7301,
	.4427,
	.5728,
	.4571,
	.5848,
	.382,
	.6947,
	.3924,
	.6942,
	.2771,
	.2719,
	.4226,
	.5632,
	.3859,
	.2814,
	.3831,
	.2558,
	.3314,
	.1197,
	.2299,
	.232,
	.3645,
	.1891,
	.2296,
	.2995,
	.1733,
	.2787,
	.4729,
	.6662,
	.4468,
	.6685,
	.4228,
	.6739,
	.4453,
	.5801,
	.3881,
	.694,
	.403,
	.7065,
	.4036,
	.694,
	.46,
	.5571,
	.4312,
	.6924,
	.4522,
	.6924,
	.4754,
	.6924,
	.4658,
	.7792,
	.4723,
	.7362,
	.4731,
	.7179,
	.4731,
	.7046,
	.473,
	.6953,
	.4279,
	.6953,
	.4265,
	.7035,
	.4232,
	.7118,
	.4183,
	.7201,
	.3901,
	.6396,
	.014,
	.56,
	.4999,
	.5801,
	.4132,
	.6954,
	.4096,
	.7018,
	.4681,
	.6015,
	.4227,
	.586,
	.4631,
	.5938,
	.3721,
	.4734,
	.3346,
	.4961,
	.4117,
	.547,
	.2422,
	.1477,
	.2908,
	.2014,
	.3273,
	.2565,
	.3995,
	.7489,
	.4417,
	.2617,
	.4298,
	.1878,
	.4122,
	.1089,
	.289,
	.399,
	.2189,
	.4354,
	.4128,
	.399,
	.2571,
	.3554,
	.4277,
	.438,
	.4483,
	.5369,
	.1786,
	.4576,
	.2473,
	.4572,
	.2863,
	.4677,
	.3328,
	.4607,
	.3688,
	.4472,
	.399,
	.4327,
	.4764,
	.4058,
	.1892,
	.5239,
	.229,
	.349,
	.4907,
	.5624,
	.4047,
	.4851,
	.0195,
	.4016,
	.4262,
	.4204,
	.397,
	.5488,
	.2665,
	.377,
	.4391,
	.519,
	.0323,
	.6444,
	.4191,
	.3872,
	.4628,
	.5057,
	.239,
	.7797,
	.1982,
	.8319,
	.1076,
	.5408,
	.1836,
	.7403,
	.1344,
	.3337,
	.3858,
	.8832,
	.491,
	.5794,
	.3824,
	.5086,
	.1744,
	.3977,
	.3188,
	.3962,
	.3434,
	.4006,
	.3961,
	.7102,
	.1879,
	.5885,
	.431,
	.9441,
	.319,
	.8983,
	.2662,
	.8697,
	.5,
	.1906,
	.5,
	.9545,
	.3662,
	.3988,
	.3932,
	.3955,
	.4104,
	.3911,
	.195,
	.3421,
	.3887,
	.3623,
	.366,
	.356,
	.3434,
	.3554,
	.3188,
	.3583,
	.3014,
	.3632,
	.0581,
	.3191,
	.3014,
	.3874,
	.5,
	.6184,
	.4158,
	.6242,
	.4457,
	.5661,
	.4658,
	.6206,
	.4999,
	.3515,
	.2887,
	.8199,
	.3353,
	.8528,
	.4405,
	.9024,
	.1283,
	.7919,
	.4088,
	.3739,
	.4556,
	.4518,
	.4999,
	.909,
	.3754,
	.9242,
	.1142,
	.615,
	.4487,
	.6953,
	.448,
	.7046,
	.4471,
	.7158,
	.4448,
	.7308,
	.43,
	.7668,
	.4068,
	.6857,
	.4007,
	.6811,
	.3924,
	.6777,
	.3679,
	.6639,
	.2479,
	.6013,
	.4528,
	.4208,
	.4364,
	.3599,
	.4162,
	.3687,
	.4134,
	.6924,
	.228,
	.6836,
	.4683,
	.3527,
	.4114,
	.8043,
	.5,
	.4698,
	.4792,
	.4427,
	.5,
	.4396,
	.4321,
	.4936,
	.4999,
	.8669,
	.4999,
	.8217,
	.4565,
	.8192,
	.3445,
	.7454,
	.3789,
	.574,
	.3743,
	.7802,
	.3197,
	.5707,
	.3572,
	.6043,
	.2953,
	.6216,
	.4478,
	.8625,
	.411,
	.5087,
	.314,
	.7753,
	.3541,
	.8126,
	.3245,
	.704,
	.1891,
	.6463,
	.2798,
	.7147,
	.1338,
	.6827,
	.3368,
	.6447,
	.4299,
	.4665,
	.4555,
	.5486,
	.4371,
	.5589,
	.4673,
	.5299,
	.4147,
	.3352,
	.377,
	.3228,
	.3441,
	.3202,
	.3129,
	.3223,
	.2835,
	.3332,
	.2412,
	.3828,
	.103,
	.4688,
	.2676,
	.4246,
	.2979,
	.4332,
	.3334,
	.4339,
	.3664,
	.4261,
	.396,
	.4167,
	.4201,
	.4102,
	.0076,
	.4808,
	.4329,
	.5695,
	.4586,
	.4791,
	.4735,
	.5457,
	.4761,
	.5638,
	.4685,
	.5551,
	.434,
	.5824,
	.4835,
	.563,
	.4825,
	.5778,
	.4265,
	.3898,
	.439,
	.3965,
	.4501,
	.4004,
	.2897,
	.3683,
	.2767,
	.3634,
	.5179,
	.4719,
	.7103,
	.3808,
	.5262,
	.5739,
	.8951,
	.2541,
	.6341,
	.4096,
	.6612,
	.413,
	.6889,
	.4095,
	.7253,
	.3891,
	.6066,
	.4037,
	.6548,
	.344,
	.6299,
	.3461,
	.6807,
	.3473,
	.7021,
	.3536,
	.7522,
	.4108,
	.6029,
	.8429,
	.7199,
	.3756,
	.8937,
	.4,
	.7901,
	.3914,
	.644,
	.5345,
	.5282,
	.6504,
	.5258,
	.6802,
	.5602,
	.6572,
	.5854,
	.6665,
	.5496,
	.6809,
	.5712,
	.6827,
	.6249,
	.7281,
	.5131,
	.5473,
	.5151,
	.5273,
	.7422,
	.3145,
	.5986,
	.455,
	.5703,
	.5486,
	.5786,
	.5336,
	.7231,
	.5321,
	.5164,
	.4996,
	.6628,
	.2829,
	.7036,
	.2933,
	.8307,
	.1938,
	.5524,
	.3026,
	.6076,
	.3539,
	.6454,
	.6967,
	.9327,
	.7301,
	.5573,
	.5728,
	.5429,
	.5848,
	.618,
	.6947,
	.6076,
	.6942,
	.7229,
	.272,
	.5774,
	.5632,
	.6141,
	.2814,
	.6169,
	.2559,
	.6685,
	.1199,
	.7701,
	.232,
	.6355,
	.1892,
	.7704,
	.2996,
	.8267,
	.2788,
	.5271,
	.6662,
	.5532,
	.6685,
	.5772,
	.6739,
	.5547,
	.5801,
	.6119,
	.694,
	.597,
	.7065,
	.5964,
	.694,
	.54,
	.5571,
	.5688,
	.6924,
	.5478,
	.6924,
	.5246,
	.6924,
	.5341,
	.7791,
	.5277,
	.7362,
	.5269,
	.7179,
	.5269,
	.7046,
	.527,
	.6953,
	.5721,
	.6953,
	.5735,
	.7035,
	.5768,
	.7118,
	.5817,
	.7201,
	.6099,
	.6399,
	.986,
	.56,
	.5868,
	.6954,
	.5904,
	.7018,
	.5319,
	.6015,
	.5773,
	.5859,
	.5369,
	.5938,
	.6275,
	.4734,
	.6656,
	.496,
	.5884,
	.5469,
	.7578,
	.1477,
	.7092,
	.2015,
	.6727,
	.2566,
	.6004,
	.749,
	.5583,
	.2617,
	.5703,
	.1879,
	.5882,
	.109,
	.711,
	.399,
	.7811,
	.4354,
	.5872,
	.3989,
	.7429,
	.3554,
	.5722,
	.4377,
	.5519,
	.5366,
	.8214,
	.4576,
	.7527,
	.4572,
	.7138,
	.4676,
	.6671,
	.4607,
	.6311,
	.4472,
	.6009,
	.4325,
	.5235,
	.4056,
	.8107,
	.5239,
	.771,
	.349,
	.5091,
	.5627,
	.5953,
	.485,
	.9805,
	.4016,
	.5735,
	.42,
	.603,
	.5487,
	.7335,
	.377,
	.5606,
	.519,
	.9677,
	.6444,
	.581,
	.3872,
	.5377,
	.5054,
	.761,
	.7798,
	.8018,
	.8319,
	.8924,
	.5408,
	.8164,
	.7403,
	.8656,
	.3337,
	.6141,
	.8832,
	.509,
	.5794,
	.6179,
	.5083,
	.8256,
	.3977,
	.6812,
	.3962,
	.6566,
	.4006,
	.6039,
	.7102,
	.8121,
	.5885,
	.568,
	.9446,
	.681,
	.8983,
	.7338,
	.8697,
	.6338,
	.3988,
	.6068,
	.3955,
	.5897,
	.3911,
	.805,
	.3421,
	.6113,
	.3623,
	.634,
	.356,
	.6566,
	.3554,
	.6812,
	.3583,
	.6986,
	.3632,
	.9419,
	.3191,
	.6986,
	.3874,
	.5842,
	.6241,
	.5543,
	.5661,
	.5342,
	.6206,
	.7112,
	.82,
	.6646,
	.8529,
	.5591,
	.9026,
	.8717,
	.7919,
	.5912,
	.3739,
	.5443,
	.4516,
	.6246,
	.9242,
	.8858,
	.615,
	.5513,
	.6953,
	.552,
	.7046,
	.5529,
	.7158,
	.5552,
	.7308,
	.5699,
	.767,
	.5932,
	.6857,
	.5993,
	.6811,
	.6076,
	.6777,
	.6319,
	.6635,
	.752,
	.6013,
	.5472,
	.4204,
	.5635,
	.3598,
	.5838,
	.3687,
	.5866,
	.6924,
	.7719,
	.6836,
	.5316,
	.3525,
	.5884,
	.8044,
	.5208,
	.4426,
	.568,
	.4935,
	.5433,
	.8193,
	.6553,
	.7455,
	.621,
	.574,
	.6256,
	.7803,
	.6802,
	.5707,
	.6428,
	.6043,
	.7047,
	.6215,
	.552,
	.8626,
	.5891,
	.5086,
	.6859,
	.7754,
	.6457,
	.8126,
	.6753,
	.704,
	.8109,
	.6463,
	.7201,
	.7147,
	.8662,
	.6827,
	.6632,
	.6446,
	.5701,
	.4663,
	.5446,
	.5484,
	.5628,
	.5588,
	.532,
	.5301,
	.5853,
	.3352,
	.623,
	.3228,
	.6559,
	.3202,
	.6871,
	.3223,
	.7165,
	.3332,
	.7588,
	.3828,
	.897,
	.4688,
	.7324,
	.4245,
	.7021,
	.4332,
	.6665,
	.4339,
	.6335,
	.4261,
	.6039,
	.4166,
	.5797,
	.4099,
	.9924,
	.4808,
	.5672,
	.5694,
	.5414,
	.4789,
	.5266,
	.5461,
	.5239,
	.5638,
	.5315,
	.5551,
	.566,
	.5823,
	.5163,
	.5631,
	.5175,
	.5779,
	.5736,
	.3898,
	.5607,
	.3953,
	.5498,
	.3998,
	.7103,
	.3683,
	.7233,
	.3634
]), G = new Uint16Array([
	127,
	34,
	139,
	11,
	0,
	37,
	232,
	231,
	120,
	72,
	37,
	39,
	128,
	121,
	47,
	232,
	121,
	128,
	104,
	69,
	67,
	175,
	171,
	148,
	157,
	154,
	155,
	118,
	50,
	101,
	73,
	39,
	40,
	9,
	151,
	108,
	48,
	115,
	131,
	194,
	204,
	211,
	74,
	40,
	185,
	80,
	42,
	183,
	40,
	92,
	186,
	230,
	229,
	118,
	202,
	212,
	214,
	83,
	18,
	17,
	76,
	61,
	146,
	160,
	29,
	30,
	56,
	157,
	173,
	106,
	204,
	194,
	135,
	214,
	192,
	203,
	165,
	98,
	21,
	71,
	68,
	51,
	45,
	4,
	144,
	24,
	23,
	77,
	146,
	91,
	205,
	50,
	187,
	201,
	200,
	18,
	91,
	106,
	182,
	90,
	91,
	181,
	85,
	84,
	17,
	206,
	203,
	36,
	148,
	171,
	140,
	92,
	40,
	39,
	193,
	189,
	244,
	159,
	158,
	28,
	247,
	246,
	161,
	236,
	3,
	196,
	54,
	68,
	104,
	193,
	168,
	8,
	117,
	228,
	31,
	189,
	193,
	55,
	98,
	97,
	99,
	126,
	47,
	100,
	166,
	79,
	218,
	155,
	154,
	26,
	209,
	49,
	131,
	135,
	136,
	150,
	47,
	126,
	217,
	223,
	52,
	53,
	45,
	51,
	134,
	211,
	170,
	140,
	67,
	69,
	108,
	43,
	106,
	91,
	230,
	119,
	120,
	226,
	130,
	247,
	63,
	53,
	52,
	238,
	20,
	242,
	46,
	70,
	156,
	78,
	62,
	96,
	46,
	53,
	63,
	143,
	34,
	227,
	173,
	155,
	133,
	123,
	117,
	111,
	44,
	125,
	19,
	236,
	134,
	51,
	216,
	206,
	205,
	154,
	153,
	22,
	39,
	37,
	167,
	200,
	201,
	208,
	36,
	142,
	100,
	57,
	212,
	202,
	20,
	60,
	99,
	28,
	158,
	157,
	35,
	226,
	113,
	160,
	159,
	27,
	204,
	202,
	210,
	113,
	225,
	46,
	43,
	202,
	204,
	62,
	76,
	77,
	137,
	123,
	116,
	41,
	38,
	72,
	203,
	129,
	142,
	64,
	98,
	240,
	49,
	102,
	64,
	41,
	73,
	74,
	212,
	216,
	207,
	42,
	74,
	184,
	169,
	170,
	211,
	170,
	149,
	176,
	105,
	66,
	69,
	122,
	6,
	168,
	123,
	147,
	187,
	96,
	77,
	90,
	65,
	55,
	107,
	89,
	90,
	180,
	101,
	100,
	120,
	63,
	105,
	104,
	93,
	137,
	227,
	15,
	86,
	85,
	129,
	102,
	49,
	14,
	87,
	86,
	55,
	8,
	9,
	100,
	47,
	121,
	145,
	23,
	22,
	88,
	89,
	179,
	6,
	122,
	196,
	88,
	95,
	96,
	138,
	172,
	136,
	215,
	58,
	172,
	115,
	48,
	219,
	42,
	80,
	81,
	195,
	3,
	51,
	43,
	146,
	61,
	171,
	175,
	199,
	81,
	82,
	38,
	53,
	46,
	225,
	144,
	163,
	110,
	246,
	33,
	7,
	52,
	65,
	66,
	229,
	228,
	117,
	34,
	127,
	234,
	107,
	108,
	69,
	109,
	108,
	151,
	48,
	64,
	235,
	62,
	78,
	191,
	129,
	209,
	126,
	111,
	35,
	143,
	163,
	161,
	246,
	117,
	123,
	50,
	222,
	65,
	52,
	19,
	125,
	141,
	221,
	55,
	65,
	3,
	195,
	197,
	25,
	7,
	33,
	220,
	237,
	44,
	70,
	71,
	139,
	122,
	193,
	245,
	247,
	130,
	33,
	71,
	21,
	162,
	153,
	158,
	159,
	170,
	169,
	150,
	188,
	174,
	196,
	216,
	186,
	92,
	144,
	160,
	161,
	2,
	97,
	167,
	141,
	125,
	241,
	164,
	167,
	37,
	72,
	38,
	12,
	145,
	159,
	160,
	38,
	82,
	13,
	63,
	68,
	71,
	226,
	35,
	111,
	158,
	153,
	154,
	101,
	50,
	205,
	206,
	92,
	165,
	209,
	198,
	217,
	165,
	167,
	97,
	220,
	115,
	218,
	133,
	112,
	243,
	239,
	238,
	241,
	214,
	135,
	169,
	190,
	173,
	133,
	171,
	208,
	32,
	125,
	44,
	237,
	86,
	87,
	178,
	85,
	86,
	179,
	84,
	85,
	180,
	83,
	84,
	181,
	201,
	83,
	182,
	137,
	93,
	132,
	76,
	62,
	183,
	61,
	76,
	184,
	57,
	61,
	185,
	212,
	57,
	186,
	214,
	207,
	187,
	34,
	143,
	156,
	79,
	239,
	237,
	123,
	137,
	177,
	44,
	1,
	4,
	201,
	194,
	32,
	64,
	102,
	129,
	213,
	215,
	138,
	59,
	166,
	219,
	242,
	99,
	97,
	2,
	94,
	141,
	75,
	59,
	235,
	24,
	110,
	228,
	25,
	130,
	226,
	23,
	24,
	229,
	22,
	23,
	230,
	26,
	22,
	231,
	112,
	26,
	232,
	189,
	190,
	243,
	221,
	56,
	190,
	28,
	56,
	221,
	27,
	28,
	222,
	29,
	27,
	223,
	30,
	29,
	224,
	247,
	30,
	225,
	238,
	79,
	20,
	166,
	59,
	75,
	60,
	75,
	240,
	147,
	177,
	215,
	20,
	79,
	166,
	187,
	147,
	213,
	112,
	233,
	244,
	233,
	128,
	245,
	128,
	114,
	188,
	114,
	217,
	174,
	131,
	115,
	220,
	217,
	198,
	236,
	198,
	131,
	134,
	177,
	132,
	58,
	143,
	35,
	124,
	110,
	163,
	7,
	228,
	110,
	25,
	356,
	389,
	368,
	11,
	302,
	267,
	452,
	350,
	349,
	302,
	303,
	269,
	357,
	343,
	277,
	452,
	453,
	357,
	333,
	332,
	297,
	175,
	152,
	377,
	384,
	398,
	382,
	347,
	348,
	330,
	303,
	304,
	270,
	9,
	336,
	337,
	278,
	279,
	360,
	418,
	262,
	431,
	304,
	408,
	409,
	310,
	415,
	407,
	270,
	409,
	410,
	450,
	348,
	347,
	422,
	430,
	434,
	313,
	314,
	17,
	306,
	307,
	375,
	387,
	388,
	260,
	286,
	414,
	398,
	335,
	406,
	418,
	364,
	367,
	416,
	423,
	358,
	327,
	251,
	284,
	298,
	281,
	5,
	4,
	373,
	374,
	253,
	307,
	320,
	321,
	425,
	427,
	411,
	421,
	313,
	18,
	321,
	405,
	406,
	320,
	404,
	405,
	315,
	16,
	17,
	426,
	425,
	266,
	377,
	400,
	369,
	322,
	391,
	269,
	417,
	465,
	464,
	386,
	257,
	258,
	466,
	260,
	388,
	456,
	399,
	419,
	284,
	332,
	333,
	417,
	285,
	8,
	346,
	340,
	261,
	413,
	441,
	285,
	327,
	460,
	328,
	355,
	371,
	329,
	392,
	439,
	438,
	382,
	341,
	256,
	429,
	420,
	360,
	364,
	394,
	379,
	277,
	343,
	437,
	443,
	444,
	283,
	275,
	440,
	363,
	431,
	262,
	369,
	297,
	338,
	337,
	273,
	375,
	321,
	450,
	451,
	349,
	446,
	342,
	467,
	293,
	334,
	282,
	458,
	461,
	462,
	276,
	353,
	383,
	308,
	324,
	325,
	276,
	300,
	293,
	372,
	345,
	447,
	382,
	398,
	362,
	352,
	345,
	340,
	274,
	1,
	19,
	456,
	248,
	281,
	436,
	427,
	425,
	381,
	256,
	252,
	269,
	391,
	393,
	200,
	199,
	428,
	266,
	330,
	329,
	287,
	273,
	422,
	250,
	462,
	328,
	258,
	286,
	384,
	265,
	353,
	342,
	387,
	259,
	257,
	424,
	431,
	430,
	342,
	353,
	276,
	273,
	335,
	424,
	292,
	325,
	307,
	366,
	447,
	345,
	271,
	303,
	302,
	423,
	266,
	371,
	294,
	455,
	460,
	279,
	278,
	294,
	271,
	272,
	304,
	432,
	434,
	427,
	272,
	407,
	408,
	394,
	430,
	431,
	395,
	369,
	400,
	334,
	333,
	299,
	351,
	417,
	168,
	352,
	280,
	411,
	325,
	319,
	320,
	295,
	296,
	336,
	319,
	403,
	404,
	330,
	348,
	349,
	293,
	298,
	333,
	323,
	454,
	447,
	15,
	16,
	315,
	358,
	429,
	279,
	14,
	15,
	316,
	285,
	336,
	9,
	329,
	349,
	350,
	374,
	380,
	252,
	318,
	402,
	403,
	6,
	197,
	419,
	318,
	319,
	325,
	367,
	364,
	365,
	435,
	367,
	397,
	344,
	438,
	439,
	272,
	271,
	311,
	195,
	5,
	281,
	273,
	287,
	291,
	396,
	428,
	199,
	311,
	271,
	268,
	283,
	444,
	445,
	373,
	254,
	339,
	263,
	466,
	249,
	282,
	334,
	296,
	449,
	347,
	346,
	264,
	447,
	454,
	336,
	296,
	299,
	338,
	10,
	151,
	278,
	439,
	455,
	292,
	407,
	415,
	358,
	371,
	355,
	340,
	345,
	372,
	390,
	249,
	466,
	346,
	347,
	280,
	442,
	443,
	282,
	19,
	94,
	370,
	441,
	442,
	295,
	248,
	419,
	197,
	263,
	255,
	359,
	440,
	275,
	274,
	300,
	383,
	368,
	351,
	412,
	465,
	263,
	467,
	466,
	301,
	368,
	389,
	380,
	374,
	386,
	395,
	378,
	379,
	412,
	351,
	419,
	436,
	426,
	322,
	373,
	390,
	388,
	2,
	164,
	393,
	370,
	462,
	461,
	164,
	0,
	267,
	302,
	11,
	12,
	374,
	373,
	387,
	268,
	12,
	13,
	293,
	300,
	301,
	446,
	261,
	340,
	385,
	384,
	381,
	330,
	266,
	425,
	426,
	423,
	391,
	429,
	355,
	437,
	391,
	327,
	326,
	440,
	457,
	438,
	341,
	382,
	362,
	459,
	457,
	461,
	434,
	430,
	394,
	414,
	463,
	362,
	396,
	369,
	262,
	354,
	461,
	457,
	316,
	403,
	402,
	315,
	404,
	403,
	314,
	405,
	404,
	313,
	406,
	405,
	421,
	418,
	406,
	366,
	401,
	361,
	306,
	408,
	407,
	291,
	409,
	408,
	287,
	410,
	409,
	432,
	436,
	410,
	434,
	416,
	411,
	264,
	368,
	383,
	309,
	438,
	457,
	352,
	376,
	401,
	274,
	275,
	4,
	421,
	428,
	262,
	294,
	327,
	358,
	433,
	416,
	367,
	289,
	455,
	439,
	462,
	370,
	326,
	2,
	326,
	370,
	305,
	460,
	455,
	254,
	449,
	448,
	255,
	261,
	446,
	253,
	450,
	449,
	252,
	451,
	450,
	256,
	452,
	451,
	341,
	453,
	452,
	413,
	464,
	463,
	441,
	413,
	414,
	258,
	442,
	441,
	257,
	443,
	442,
	259,
	444,
	443,
	260,
	445,
	444,
	467,
	342,
	445,
	459,
	458,
	250,
	289,
	392,
	290,
	290,
	328,
	460,
	376,
	433,
	435,
	250,
	290,
	392,
	411,
	416,
	433,
	341,
	463,
	464,
	453,
	464,
	465,
	357,
	465,
	412,
	343,
	412,
	399,
	360,
	363,
	440,
	437,
	399,
	456,
	420,
	456,
	363,
	401,
	435,
	288,
	372,
	383,
	353,
	339,
	255,
	249,
	448,
	261,
	255,
	133,
	243,
	190,
	133,
	155,
	112,
	33,
	246,
	247,
	33,
	130,
	25,
	398,
	384,
	286,
	362,
	398,
	414,
	362,
	463,
	341,
	263,
	359,
	467,
	263,
	249,
	255,
	466,
	467,
	260,
	75,
	60,
	166,
	238,
	239,
	79,
	162,
	127,
	139,
	72,
	11,
	37,
	121,
	232,
	120,
	73,
	72,
	39,
	114,
	128,
	47,
	233,
	232,
	128,
	103,
	104,
	67,
	152,
	175,
	148,
	173,
	157,
	155,
	119,
	118,
	101,
	74,
	73,
	40,
	107,
	9,
	108,
	49,
	48,
	131,
	32,
	194,
	211,
	184,
	74,
	185,
	191,
	80,
	183,
	185,
	40,
	186,
	119,
	230,
	118,
	210,
	202,
	214,
	84,
	83,
	17,
	77,
	76,
	146,
	161,
	160,
	30,
	190,
	56,
	173,
	182,
	106,
	194,
	138,
	135,
	192,
	129,
	203,
	98,
	54,
	21,
	68,
	5,
	51,
	4,
	145,
	144,
	23,
	90,
	77,
	91,
	207,
	205,
	187,
	83,
	201,
	18,
	181,
	91,
	182,
	180,
	90,
	181,
	16,
	85,
	17,
	205,
	206,
	36,
	176,
	148,
	140,
	165,
	92,
	39,
	245,
	193,
	244,
	27,
	159,
	28,
	30,
	247,
	161,
	174,
	236,
	196,
	103,
	54,
	104,
	55,
	193,
	8,
	111,
	117,
	31,
	221,
	189,
	55,
	240,
	98,
	99,
	142,
	126,
	100,
	219,
	166,
	218,
	112,
	155,
	26,
	198,
	209,
	131,
	169,
	135,
	150,
	114,
	47,
	217,
	224,
	223,
	53,
	220,
	45,
	134,
	32,
	211,
	140,
	109,
	67,
	108,
	146,
	43,
	91,
	231,
	230,
	120,
	113,
	226,
	247,
	105,
	63,
	52,
	241,
	238,
	242,
	124,
	46,
	156,
	95,
	78,
	96,
	70,
	46,
	63,
	116,
	143,
	227,
	116,
	123,
	111,
	1,
	44,
	19,
	3,
	236,
	51,
	207,
	216,
	205,
	26,
	154,
	22,
	165,
	39,
	167,
	199,
	200,
	208,
	101,
	36,
	100,
	43,
	57,
	202,
	242,
	20,
	99,
	56,
	28,
	157,
	124,
	35,
	113,
	29,
	160,
	27,
	211,
	204,
	210,
	124,
	113,
	46,
	106,
	43,
	204,
	96,
	62,
	77,
	227,
	137,
	116,
	73,
	41,
	72,
	36,
	203,
	142,
	235,
	64,
	240,
	48,
	49,
	64,
	42,
	41,
	74,
	214,
	212,
	207,
	183,
	42,
	184,
	210,
	169,
	211,
	140,
	170,
	176,
	104,
	105,
	69,
	193,
	122,
	168,
	50,
	123,
	187,
	89,
	96,
	90,
	66,
	65,
	107,
	179,
	89,
	180,
	119,
	101,
	120,
	68,
	63,
	104,
	234,
	93,
	227,
	16,
	15,
	85,
	209,
	129,
	49,
	15,
	14,
	86,
	107,
	55,
	9,
	120,
	100,
	121,
	153,
	145,
	22,
	178,
	88,
	179,
	197,
	6,
	196,
	89,
	88,
	96,
	135,
	138,
	136,
	138,
	215,
	172,
	218,
	115,
	219,
	41,
	42,
	81,
	5,
	195,
	51,
	57,
	43,
	61,
	208,
	171,
	199,
	41,
	81,
	38,
	224,
	53,
	225,
	24,
	144,
	110,
	105,
	52,
	66,
	118,
	229,
	117,
	227,
	34,
	234,
	66,
	107,
	69,
	10,
	109,
	151,
	219,
	48,
	235,
	183,
	62,
	191,
	142,
	129,
	126,
	116,
	111,
	143,
	7,
	163,
	246,
	118,
	117,
	50,
	223,
	222,
	52,
	94,
	19,
	141,
	222,
	221,
	65,
	196,
	3,
	197,
	45,
	220,
	44,
	156,
	70,
	139,
	188,
	122,
	245,
	139,
	71,
	162,
	145,
	153,
	159,
	149,
	170,
	150,
	122,
	188,
	196,
	206,
	216,
	92,
	163,
	144,
	161,
	164,
	2,
	167,
	242,
	141,
	241,
	0,
	164,
	37,
	11,
	72,
	12,
	144,
	145,
	160,
	12,
	38,
	13,
	70,
	63,
	71,
	31,
	226,
	111,
	157,
	158,
	154,
	36,
	101,
	205,
	203,
	206,
	165,
	126,
	209,
	217,
	98,
	165,
	97,
	237,
	220,
	218,
	237,
	239,
	241,
	210,
	214,
	169,
	140,
	171,
	32,
	241,
	125,
	237,
	179,
	86,
	178,
	180,
	85,
	179,
	181,
	84,
	180,
	182,
	83,
	181,
	194,
	201,
	182,
	177,
	137,
	132,
	184,
	76,
	183,
	185,
	61,
	184,
	186,
	57,
	185,
	216,
	212,
	186,
	192,
	214,
	187,
	139,
	34,
	156,
	218,
	79,
	237,
	147,
	123,
	177,
	45,
	44,
	4,
	208,
	201,
	32,
	98,
	64,
	129,
	192,
	213,
	138,
	235,
	59,
	219,
	141,
	242,
	97,
	97,
	2,
	141,
	240,
	75,
	235,
	229,
	24,
	228,
	31,
	25,
	226,
	230,
	23,
	229,
	231,
	22,
	230,
	232,
	26,
	231,
	233,
	112,
	232,
	244,
	189,
	243,
	189,
	221,
	190,
	222,
	28,
	221,
	223,
	27,
	222,
	224,
	29,
	223,
	225,
	30,
	224,
	113,
	247,
	225,
	99,
	60,
	240,
	213,
	147,
	215,
	60,
	20,
	166,
	192,
	187,
	213,
	243,
	112,
	244,
	244,
	233,
	245,
	245,
	128,
	188,
	188,
	114,
	174,
	134,
	131,
	220,
	174,
	217,
	236,
	236,
	198,
	134,
	215,
	177,
	58,
	156,
	143,
	124,
	25,
	110,
	7,
	31,
	228,
	25,
	264,
	356,
	368,
	0,
	11,
	267,
	451,
	452,
	349,
	267,
	302,
	269,
	350,
	357,
	277,
	350,
	452,
	357,
	299,
	333,
	297,
	396,
	175,
	377,
	381,
	384,
	382,
	280,
	347,
	330,
	269,
	303,
	270,
	151,
	9,
	337,
	344,
	278,
	360,
	424,
	418,
	431,
	270,
	304,
	409,
	272,
	310,
	407,
	322,
	270,
	410,
	449,
	450,
	347,
	432,
	422,
	434,
	18,
	313,
	17,
	291,
	306,
	375,
	259,
	387,
	260,
	424,
	335,
	418,
	434,
	364,
	416,
	391,
	423,
	327,
	301,
	251,
	298,
	275,
	281,
	4,
	254,
	373,
	253,
	375,
	307,
	321,
	280,
	425,
	411,
	200,
	421,
	18,
	335,
	321,
	406,
	321,
	320,
	405,
	314,
	315,
	17,
	423,
	426,
	266,
	396,
	377,
	369,
	270,
	322,
	269,
	413,
	417,
	464,
	385,
	386,
	258,
	248,
	456,
	419,
	298,
	284,
	333,
	168,
	417,
	8,
	448,
	346,
	261,
	417,
	413,
	285,
	326,
	327,
	328,
	277,
	355,
	329,
	309,
	392,
	438,
	381,
	382,
	256,
	279,
	429,
	360,
	365,
	364,
	379,
	355,
	277,
	437,
	282,
	443,
	283,
	281,
	275,
	363,
	395,
	431,
	369,
	299,
	297,
	337,
	335,
	273,
	321,
	348,
	450,
	349,
	359,
	446,
	467,
	283,
	293,
	282,
	250,
	458,
	462,
	300,
	276,
	383,
	292,
	308,
	325,
	283,
	276,
	293,
	264,
	372,
	447,
	346,
	352,
	340,
	354,
	274,
	19,
	363,
	456,
	281,
	426,
	436,
	425,
	380,
	381,
	252,
	267,
	269,
	393,
	421,
	200,
	428,
	371,
	266,
	329,
	432,
	287,
	422,
	290,
	250,
	328,
	385,
	258,
	384,
	446,
	265,
	342,
	386,
	387,
	257,
	422,
	424,
	430,
	445,
	342,
	276,
	422,
	273,
	424,
	306,
	292,
	307,
	352,
	366,
	345,
	268,
	271,
	302,
	358,
	423,
	371,
	327,
	294,
	460,
	331,
	279,
	294,
	303,
	271,
	304,
	436,
	432,
	427,
	304,
	272,
	408,
	395,
	394,
	431,
	378,
	395,
	400,
	296,
	334,
	299,
	6,
	351,
	168,
	376,
	352,
	411,
	307,
	325,
	320,
	285,
	295,
	336,
	320,
	319,
	404,
	329,
	330,
	349,
	334,
	293,
	333,
	366,
	323,
	447,
	316,
	15,
	315,
	331,
	358,
	279,
	317,
	14,
	316,
	8,
	285,
	9,
	277,
	329,
	350,
	253,
	374,
	252,
	319,
	318,
	403,
	351,
	6,
	419,
	324,
	318,
	325,
	397,
	367,
	365,
	288,
	435,
	397,
	278,
	344,
	439,
	310,
	272,
	311,
	248,
	195,
	281,
	375,
	273,
	291,
	175,
	396,
	199,
	312,
	311,
	268,
	276,
	283,
	445,
	390,
	373,
	339,
	295,
	282,
	296,
	448,
	449,
	346,
	356,
	264,
	454,
	337,
	336,
	299,
	337,
	338,
	151,
	294,
	278,
	455,
	308,
	292,
	415,
	429,
	358,
	355,
	265,
	340,
	372,
	388,
	390,
	466,
	352,
	346,
	280,
	295,
	442,
	282,
	354,
	19,
	370,
	285,
	441,
	295,
	195,
	248,
	197,
	457,
	440,
	274,
	301,
	300,
	368,
	417,
	351,
	465,
	251,
	301,
	389,
	385,
	380,
	386,
	394,
	395,
	379,
	399,
	412,
	419,
	410,
	436,
	322,
	387,
	373,
	388,
	326,
	2,
	393,
	354,
	370,
	461,
	393,
	164,
	267,
	268,
	302,
	12,
	386,
	374,
	387,
	312,
	268,
	13,
	298,
	293,
	301,
	265,
	446,
	340,
	380,
	385,
	381,
	280,
	330,
	425,
	322,
	426,
	391,
	420,
	429,
	437,
	393,
	391,
	326,
	344,
	440,
	438,
	458,
	459,
	461,
	364,
	434,
	394,
	428,
	396,
	262,
	274,
	354,
	457,
	317,
	316,
	402,
	316,
	315,
	403,
	315,
	314,
	404,
	314,
	313,
	405,
	313,
	421,
	406,
	323,
	366,
	361,
	292,
	306,
	407,
	306,
	291,
	408,
	291,
	287,
	409,
	287,
	432,
	410,
	427,
	434,
	411,
	372,
	264,
	383,
	459,
	309,
	457,
	366,
	352,
	401,
	1,
	274,
	4,
	418,
	421,
	262,
	331,
	294,
	358,
	435,
	433,
	367,
	392,
	289,
	439,
	328,
	462,
	326,
	94,
	2,
	370,
	289,
	305,
	455,
	339,
	254,
	448,
	359,
	255,
	446,
	254,
	253,
	449,
	253,
	252,
	450,
	252,
	256,
	451,
	256,
	341,
	452,
	414,
	413,
	463,
	286,
	441,
	414,
	286,
	258,
	441,
	258,
	257,
	442,
	257,
	259,
	443,
	259,
	260,
	444,
	260,
	467,
	445,
	309,
	459,
	250,
	305,
	289,
	290,
	305,
	290,
	460,
	401,
	376,
	435,
	309,
	250,
	392,
	376,
	411,
	433,
	453,
	341,
	464,
	357,
	453,
	465,
	343,
	357,
	412,
	437,
	343,
	399,
	344,
	360,
	440,
	420,
	437,
	456,
	360,
	420,
	363,
	361,
	401,
	288,
	265,
	372,
	353,
	390,
	339,
	249,
	339,
	448,
	255
]), gn = [
	10,
	338,
	297,
	332,
	284,
	251,
	389,
	356,
	454,
	323,
	361,
	288,
	397,
	365,
	379,
	378,
	400,
	377,
	152,
	148,
	176,
	149,
	150,
	136,
	172,
	58,
	132,
	93,
	234,
	127,
	162,
	21,
	54,
	103,
	67,
	109
], _n = [
	50,
	280,
	205,
	425,
	117,
	346,
	151,
	9
], vn = /* @__PURE__ */ new Map();
function yn(e) {
	let t = Math.max(1, Math.min(30, Math.round(e) || 1)), n = vn.get(t);
	if (n) return n;
	let r = Array.from({ length: 468 }, () => []);
	for (let e = 0; e < G.length; e += 3) {
		let t = G[e], n = G[e + 1], i = G[e + 2];
		r[t].push(n, i), r[n].push(t, i), r[i].push(t, n);
	}
	let i = (/* @__PURE__ */ new Int32Array(468)).fill(-1), a = [];
	for (let e of gn) i[e] = 0, a.push(e);
	for (let e = 0; e < a.length; e++) {
		let t = a[e];
		for (let e of r[t]) i[e] === -1 && (i[e] = i[t] + 1, a.push(e));
	}
	let o = /* @__PURE__ */ new Float32Array(468);
	for (let e = 0; e < 468; e++) {
		let n = i[e] < 0 ? 1 : Math.min(1, i[e] / t);
		o[e] = n * n * (3 - 2 * n);
	}
	return vn.set(t, o), o;
}
function bn(e) {
	if (!Array.isArray(e) || e.length < 468) return !1;
	let t = e[0];
	return !!t && Number.isFinite(t.x) && Number.isFinite(t.y);
}
function xn(e, t) {
	for (let n = 0; n < 468; n++) e[n * 2] = t[n].x * 2 - 1, e[n * 2 + 1] = 1 - t[n].y * 2;
}
function Sn(e, t, n) {
	for (let r = 0; r < 468; r++) e[r * 2] = n ? 1 - t[r].x : t[r].x, e[r * 2 + 1] = t[r].y;
}
function Cn(e) {
	e.set(hn.subarray(0, 936));
}
function wn(e, t, n, r, i = 1) {
	if (t < 1 || n < 1 || e.length < t * n * 4) return null;
	let a = 0, o = 0, s = 0, c = 0;
	for (let l of r) {
		if (!Number.isFinite(l.x) || !Number.isFinite(l.y)) continue;
		let r = Math.round(l.x * (t - 1)), u = Math.round(l.y * (n - 1));
		for (let l = -i; l <= i; l++) for (let d = -i; d <= i; d++) {
			let i = r + d, f = u + l;
			if (i < 0 || f < 0 || i >= t || f >= n) continue;
			let p = (f * t + i) * 4;
			a += e[p], o += e[p + 1], s += e[p + 2], c++;
		}
	}
	return c ? [
		a / (c * 255),
		o / (c * 255),
		s / (c * 255)
	] : null;
}
function Tn(e, t, n) {
	if (!e || !t) return [
		1,
		1,
		1
	];
	let r = Math.max(0, Math.min(1, n)), i = (e, t) => 1 + (Math.max(.5, Math.min(2, (t + .02) / (e + .02))) - 1) * r;
	return [
		i(e[0], t[0]),
		i(e[1], t[1]),
		i(e[2], t[2])
	];
}
function En(e, t, n) {
	let r = Math.max(0, Math.min(1, n));
	return [
		e[0] + (t[0] - e[0]) * r,
		e[1] + (t[1] - e[1]) * r,
		e[2] + (t[2] - e[2]) * r
	];
}
function Dn(e, t) {
	return t < 2 ? -1 : e % 2 == 0 ? e + 1 < t ? e + 1 : -1 : e - 1;
}
var On = G, kn = "sonic-face-mesh", An = {
	opacity: {
		kind: "number",
		min: 0,
		max: 1
	},
	feather: {
		kind: "number",
		min: 0,
		max: 20
	},
	colorMatch: {
		kind: "number",
		min: 0,
		max: 1
	},
	face: {
		kind: "enum",
		values: [
			"all",
			"0",
			"1"
		]
	},
	mirror: Re
}, jn = "attribute vec2 aPos;attribute vec2 aUv;attribute float aFeather;varying vec2 vUv;varying float vF;\nvoid main(){gl_Position=vec4(aPos,0.0,1.0);vUv=aUv;vF=aFeather;}", Mn = "precision mediump float;varying vec2 vUv;varying float vF;uniform sampler2D uTex;uniform vec3 uGain;uniform float uOpacity;\nvoid main(){vec4 t=texture2D(uTex,vUv);gl_FragColor=vec4(clamp(t.rgb*uGain,0.0,1.0),t.a*vF*uOpacity);}", Nn = "attribute vec2 aPos;uniform float uFlip;varying vec2 vUv;\nvoid main(){gl_Position=vec4(aPos,0.0,1.0);vec2 uv=vec2(aPos.x*0.5+0.5,0.5-aPos.y*0.5);vUv=vec2(mix(uv.x,1.0-uv.x,uFlip),uv.y);}", Pn = "precision mediump float;varying vec2 vUv;uniform sampler2D uTex;\nvoid main(){gl_FragColor=vec4(texture2D(uTex,vUv).rgb,1.0);}", K = class extends r {
	constructor(...e) {
		super(...e), this.source = "", this.background = "", this.texture = "", this.textureSource = "", this.textureLandmarks = "", this.mirror = "auto", this.face = "all", this.feather = 6, this.colorMatch = .8, this.opacity = 1, this.width = 640, this.height = 480, this.outDataProvider = "", this.params = "", this.faces = [], this.texFaces = [], this.unlistenFaces = null, this.unlistenTex = null, this.unlistenParams = null, this.overlay = new Be(this), this.raf = 0, this.seq = 0, this.tick = 0, this.gains = [], this.lastState = "", this.gl = null, this.glFailed = !1, this.meshProg = null, this.quadProg = null, this.bgTex = null, this.texTex = null, this.bufPos = null, this.bufUv = null, this.bufFeather = null, this.bufIdx = null, this.bufQuad = null, this.featherRings = -1, this.pos = /* @__PURE__ */ new Float32Array(936), this.uv = /* @__PURE__ */ new Float32Array(936), this.textureImage = null, this.textureDirty = !1, this.textureError = "", this.scratch = null, this.onContextLost = (e) => {
			e.preventDefault(), this.releaseGl(), this.schedule();
		};
	}
	static {
		this.styles = i`
    :host {
      display: block;
      position: relative;
      line-height: 0;
    }
    canvas {
      width: 100%;
      height: auto;
      display: block;
      border-radius: inherit;
    }
  `;
	}
	get frameSeq() {
		return this.seq;
	}
	getFrameCanvas() {
		return this.canvas && this.canvas.width > 0 && this.seq > 0 ? this.canvas : null;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenParams(), this.loadTexture(), this.lastState || this.publish({
			ready: !1,
			mode: "none",
			faces: 0,
			drawn: 0,
			...this.textureError ? { error: this.textureError } : {}
		});
	}
	disconnectedCallback() {
		this.unlistenFaces?.(), this.unlistenTex?.(), this.unlistenFaces = this.unlistenTex = null, this.unlistenParams?.(), this.unlistenParams = null, cancelAnimationFrame(this.raf), this.raf = 0, this.releaseGl(), super.disconnectedCallback();
	}
	willUpdate(e) {
		super.willUpdate(e), this.overlay.guard(e);
	}
	updated(e) {
		e.has("params") && this.listenParams(), (e.has("source") || e.has("textureLandmarks")) && this.listen(), e.has("texture") && this.loadTexture(), this.schedule();
	}
	render() {
		return a`<canvas @webglcontextlost=${this.onContextLost}></canvas>`;
	}
	listen() {
		this.unlistenFaces?.(), this.unlistenTex?.(), this.unlistenFaces = this.unlistenTex = null, this.faces = [], this.texFaces = [];
		let e = this.source.trim();
		e && (this.unlistenFaces = T(e, (e) => {
			this.faces = Fn(e), this.schedule();
		}));
		let t = this.textureLandmarks.trim();
		t && (this.unlistenTex = T(t, (e) => {
			this.texFaces = Fn(e), this.schedule();
		}));
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null;
		let e = this.params.trim();
		e && (this.unlistenParams = T(e, (e) => {
			this.overlay.set(w(An, e)), this.schedule();
		}));
	}
	loadTexture() {
		this.textureImage = null, this.textureError = "";
		let e = this.texture.trim();
		if (!e) return;
		if (!mn(e, "image")) {
			this.textureError = "URL de texture refusée";
			return;
		}
		let t = new Image();
		t.crossOrigin = "anonymous", t.onload = () => {
			this.texture.trim() === e && (this.textureImage = t, this.textureDirty = !0, this.schedule());
		}, t.onerror = () => {
			this.textureError = "texture illisible", this.schedule();
		}, t.src = e;
	}
	schedule() {
		!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
			this.raf = 0, this.draw(), (this.background.trim() || this.textureSource.trim()) && this.schedule();
		}));
	}
	frameOf(e) {
		let t = e.trim().replace(/^#/, "");
		if (!t) return null;
		let n = this.getRootNode().getElementById?.(t) ?? document.getElementById(t), r = n?.getFrameSource?.();
		if (r && r.readyState >= 2 && r.videoWidth > 0) return {
			image: r,
			width: r.videoWidth,
			height: r.videoHeight,
			flip: this.mirror === "true" || this.mirror === "auto"
		};
		let i = n?.getFrameCanvas?.();
		return i && i.width > 0 && i.height > 0 ? {
			image: i,
			width: i.width,
			height: i.height,
			flip: this.mirror === "true"
		} : null;
	}
	resolveMode() {
		return this.textureImage ? "canonical" : this.textureSource.trim() && this.textureLandmarks.trim() ? this.texFaces.length ? "portrait" : "none" : this.background.trim() && this.faces.length >= 2 ? "swap" : "none";
	}
	initGl() {
		if (this.gl) return !0;
		if (this.glFailed || !this.canvas) return !1;
		let e = this.canvas.getContext("webgl", {
			alpha: !0,
			premultipliedAlpha: !1,
			preserveDrawingBuffer: !0,
			antialias: !0
		});
		if (!e) return this.glFailed = !0, !1;
		try {
			this.meshProg = In(e, jn, Mn), this.quadProg = In(e, Nn, Pn);
		} catch {
			return this.glFailed = !0, !1;
		}
		return this.gl = e, this.bgTex = Ln(e), this.texTex = Ln(e), this.bufPos = e.createBuffer(), this.bufUv = e.createBuffer(), this.bufFeather = e.createBuffer(), this.bufIdx = e.createBuffer(), this.bufQuad = e.createBuffer(), e.bindBuffer(e.ELEMENT_ARRAY_BUFFER, this.bufIdx), e.bufferData(e.ELEMENT_ARRAY_BUFFER, On, e.STATIC_DRAW), e.bindBuffer(e.ARRAY_BUFFER, this.bufQuad), e.bufferData(e.ARRAY_BUFFER, new Float32Array([
			-1,
			-1,
			1,
			-1,
			-1,
			1,
			1,
			1
		]), e.STATIC_DRAW), this.featherRings = -1, this.textureDirty = !0, !0;
	}
	releaseGl() {
		this.gl = null, this.meshProg = this.quadProg = null, this.bgTex = this.texTex = null, this.bufPos = this.bufUv = this.bufFeather = this.bufIdx = this.bufQuad = null;
	}
	draw() {
		let e = this.canvas;
		if (!e) return 0;
		let t = this.frameOf(this.background), n = t ? t.width : Math.max(1, Math.round(this.width) || 640), r = t ? t.height : Math.max(1, Math.round(this.height) || 480);
		if (e.width !== n && (e.width = n), e.height !== r && (e.height = r), !this.initGl() || !this.gl) return this.publish({
			ready: !1,
			mode: "none",
			faces: this.faces.length,
			drawn: 0,
			error: "WebGL indisponible"
		}), 0;
		let i = this.gl;
		i.viewport(0, 0, n, r), i.clearColor(0, 0, 0, 0), i.clear(i.COLOR_BUFFER_BIT), i.disable(i.DEPTH_TEST), i.disable(i.BLEND), this.tick++, t && this.drawBackground(i, t);
		let a = this.resolveMode(), o = 0;
		if (a !== "none") {
			let e = a === "portrait" ? this.frameOf(this.textureSource) : null;
			if (a === "portrait" && !e) return this.publish({
				ready: !0,
				mode: "none",
				faces: this.faces.length,
				drawn: 0
			}), 0;
			a === "canonical" && this.uploadTextureImage(i), a === "portrait" && e && this.upload(i, this.texTex, e.image);
			let n = this.tick % 3 == 1 && this.colorMatch > 0 && t ? this.pixels(t) : null, r = this.tick % 3 == 1 && this.colorMatch > 0 ? a === "portrait" && e ? this.pixels(e) : a === "canonical" && this.textureImage ? this.pixels({
				image: this.textureImage,
				width: this.textureImage.naturalWidth,
				height: this.textureImage.naturalHeight,
				flip: !1
			}) : n : null;
			this.useMesh(i);
			let s = this.face === "0" ? [0] : this.face === "1" ? [1] : this.faces.map((e, t) => t);
			for (let c of s) {
				let s = this.faces[c];
				if (!s) continue;
				let l = !1, u = null;
				if (a === "canonical") Cn(this.uv);
				else if (a === "portrait") {
					if (u = this.texFaces[0] ?? null, !u) continue;
					l = !!e?.flip, Sn(this.uv, u, l);
				} else {
					let e = Dn(c, this.faces.length);
					if (u = e >= 0 ? this.faces[e] : null, !u) continue;
					l = !!t?.flip, Sn(this.uv, u, l);
				}
				if (xn(this.pos, s), n && (a !== "canonical" || r)) {
					let e = wn(n.data, n.w, n.h, _n.map((e) => s[e]), 1), t = a === "canonical" ? _n.map((e) => ({
						x: hn[e * 2],
						y: hn[e * 2 + 1]
					})) : u ? _n.map((e) => u[e]) : null, i = Tn(t && r ? wn(r.data, r.w, r.h, t, 1) : null, e, this.colorMatch);
					this.gains[c] = En(this.gains[c] ?? [
						1,
						1,
						1
					], i, this.gains[c] ? .3 : 1);
				}
				this.drawMesh(i, a === "portrait" || a === "canonical" ? this.texTex : this.bgTex, this.gains[c] ?? [
					1,
					1,
					1
				]), o++;
			}
		}
		return this.seq++, this.publish({
			ready: !0,
			mode: a,
			faces: this.faces.length,
			drawn: o,
			...this.textureError ? { error: this.textureError } : {}
		}), o;
	}
	drawBackground(e, t) {
		if (!this.quadProg || !this.bgTex) return;
		this.upload(e, this.bgTex, t.image), e.useProgram(this.quadProg);
		let n = e.getAttribLocation(this.quadProg, "aPos");
		e.bindBuffer(e.ARRAY_BUFFER, this.bufQuad), e.enableVertexAttribArray(n), e.vertexAttribPointer(n, 2, e.FLOAT, !1, 0, 0), e.activeTexture(e.TEXTURE0), e.bindTexture(e.TEXTURE_2D, this.bgTex), e.uniform1i(e.getUniformLocation(this.quadProg, "uTex"), 0), e.uniform1f(e.getUniformLocation(this.quadProg, "uFlip"), +!!t.flip), e.drawArrays(e.TRIANGLE_STRIP, 0, 4), e.disableVertexAttribArray(n);
	}
	useMesh(e) {
		if (e.useProgram(this.meshProg), e.enable(e.BLEND), e.blendFuncSeparate(e.SRC_ALPHA, e.ONE_MINUS_SRC_ALPHA, e.ONE, e.ONE_MINUS_SRC_ALPHA), this.featherRings !== Math.round(this.feather)) {
			this.featherRings = Math.round(this.feather);
			let t = this.featherRings > 0 ? yn(this.featherRings) : (/* @__PURE__ */ new Float32Array(468)).fill(1);
			e.bindBuffer(e.ARRAY_BUFFER, this.bufFeather), e.bufferData(e.ARRAY_BUFFER, t, e.STATIC_DRAW);
		}
	}
	drawMesh(e, t, n) {
		let r = this.meshProg;
		if (!r) return;
		let i = (t, n, i, a) => {
			let o = e.getAttribLocation(r, t);
			return e.bindBuffer(e.ARRAY_BUFFER, n), a && e.bufferData(e.ARRAY_BUFFER, a, e.DYNAMIC_DRAW), e.enableVertexAttribArray(o), e.vertexAttribPointer(o, i, e.FLOAT, !1, 0, 0), o;
		}, a = i("aPos", this.bufPos, 2, this.pos), o = i("aUv", this.bufUv, 2, this.uv), s = i("aFeather", this.bufFeather, 1);
		e.activeTexture(e.TEXTURE0), e.bindTexture(e.TEXTURE_2D, t), e.uniform1i(e.getUniformLocation(r, "uTex"), 0), e.uniform3f(e.getUniformLocation(r, "uGain"), n[0], n[1], n[2]), e.uniform1f(e.getUniformLocation(r, "uOpacity"), Math.max(0, Math.min(1, this.opacity))), e.bindBuffer(e.ELEMENT_ARRAY_BUFFER, this.bufIdx), e.drawElements(e.TRIANGLES, On.length, e.UNSIGNED_SHORT, 0), e.disableVertexAttribArray(a), e.disableVertexAttribArray(o), e.disableVertexAttribArray(s);
	}
	upload(e, t, n) {
		e.bindTexture(e.TEXTURE_2D, t);
		try {
			e.texImage2D(e.TEXTURE_2D, 0, e.RGBA, e.RGBA, e.UNSIGNED_BYTE, n);
		} catch {}
	}
	uploadTextureImage(e) {
		this.textureDirty && this.textureImage && (this.upload(e, this.texTex, this.textureImage), this.textureDirty = !1);
	}
	pixels(e) {
		try {
			if (!this.scratch) {
				let e = document.createElement("canvas"), t = e.getContext("2d", { willReadFrequently: !0 });
				if (!t) return null;
				this.scratch = {
					canvas: e,
					ctx: t
				};
			}
			let { canvas: t, ctx: n } = this.scratch, r = Math.max(1, Math.round(96 * e.height / Math.max(1, e.width)));
			t.width !== 96 && (t.width = 96), t.height !== r && (t.height = r), n.save(), e.flip && (n.translate(96, 0), n.scale(-1, 1)), n.drawImage(e.image, 0, 0, 96, r), n.restore();
			let i = n.getImageData(0, 0, 96, r);
			return {
				data: new Uint8ClampedArray(i.data),
				w: 96,
				h: r
			};
		} catch {
			return null;
		}
	}
	publish(e) {
		if (!this.outDataProvider) return;
		let { error: t, ...n } = e, r = {
			status: t && !e.ready ? "error" : e.ready ? "ready" : "idle",
			error: t ?? null,
			...n,
			settings: He(this, An)
		}, i = JSON.stringify(r);
		i !== this.lastState && (this.lastState = i, s(this.outDataProvider, r));
	}
};
A([t({ type: String })], K.prototype, "source", void 0), A([t({ type: String })], K.prototype, "background", void 0), A([t({ type: String })], K.prototype, "texture", void 0), A([t({
	type: String,
	attribute: "texture-source"
})], K.prototype, "textureSource", void 0), A([t({
	type: String,
	attribute: "texture-landmarks"
})], K.prototype, "textureLandmarks", void 0), A([t({ type: String })], K.prototype, "mirror", void 0), A([t({ type: String })], K.prototype, "face", void 0), A([t({ type: Number })], K.prototype, "feather", void 0), A([t({
	type: Number,
	attribute: "color-match"
})], K.prototype, "colorMatch", void 0), A([t({ type: Number })], K.prototype, "opacity", void 0), A([t({ type: Number })], K.prototype, "width", void 0), A([t({ type: Number })], K.prototype, "height", void 0), A([t({
	type: String,
	attribute: "out-data-provider"
})], K.prototype, "outDataProvider", void 0), A([t({ type: String })], K.prototype, "params", void 0), A([n("canvas")], K.prototype, "canvas", void 0), K = A([e(kn)], K);
function Fn(e) {
	let t = e?.faces;
	if (!Array.isArray(t)) return [];
	let n = e.present;
	if (n === !1 || n === "false") return [];
	let r = [];
	for (let e of t) bn(e?.landmarks) && r.push(e.landmarks);
	return r;
}
function In(e, t, n) {
	let r = (t, n) => {
		let r = e.createShader(t);
		if (!r) throw Error("shader");
		if (e.shaderSource(r, n), e.compileShader(r), !e.getShaderParameter(r, e.COMPILE_STATUS)) throw Error(e.getShaderInfoLog(r) ?? "shader");
		return r;
	}, i = e.createProgram();
	if (!i) throw Error("program");
	if (e.attachShader(i, r(e.VERTEX_SHADER, t)), e.attachShader(i, r(e.FRAGMENT_SHADER, n)), e.linkProgram(i), !e.getProgramParameter(i, e.LINK_STATUS)) throw Error(e.getProgramInfoLog(i) ?? "link");
	return i;
}
function Ln(e) {
	let t = e.createTexture();
	return e.bindTexture(e.TEXTURE_2D, t), e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL, 0), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_S, e.CLAMP_TO_EDGE), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_T, e.CLAMP_TO_EDGE), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MIN_FILTER, e.LINEAR), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MAG_FILTER, e.LINEAR), t;
}
// src/shared/ml/composite.ts
var q = (e) => e < 0 ? 0 : e > 1 ? 1 : e, J = (e) => typeof e == "number" && Number.isFinite(e);
function Rn(e) {
	let t = e?.objects;
	if (!Array.isArray(t)) return [];
	let n = [];
	for (let e of t) {
		let t = e;
		!t || !J(t.x) || !J(t.y) || !J(t.w) || !J(t.h) || t.w <= 0 || t.h <= 0 || n.push({
			label: String(t.label ?? ""),
			score: J(t.score) ? t.score : 0,
			x: t.x,
			y: t.y,
			w: t.w,
			h: t.h,
			...J(t.id) ? { id: t.id } : {}
		});
	}
	return n;
}
function zn(e) {
	return e.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}
function Bn(e, t, n, r, i = 0) {
	let a = t.split(",").map((e) => zn(e)).filter(Boolean);
	return e.filter((e) => e.score >= n && (a.length === 0 || a.includes(zn(e.label))) && (!(i > 0) || e.id === i)).sort((e, t) => t.score - e.score).slice(0, Math.max(0, Math.floor(r)));
}
function Vn(e, t, n, r, i) {
	let a = Math.max(0, Math.min(1, i));
	return e.map((e) => {
		let i = e.w * a, o = e.h * a, s = Math.max(0, e.x - i), c = Math.max(0, e.y - o), l = Math.min(1, e.x + e.w + i), u = Math.min(1, e.y + e.h + o);
		return {
			kind: r,
			x: s * t,
			y: c * n,
			w: (l - s) * t,
			h: (u - c) * n
		};
	});
}
function Hn(e, t, n) {
	let r = Math.max(0, Math.min(1, t)), i = q(e.x - e.w * r), a = q(e.y - e.h * r), o = q(e.x + e.w + e.w * r), s = q(e.y + e.h + e.h * r), c = o - i;
	return {
		x: n ? 1 - o : i,
		y: a,
		w: c,
		h: s - a
	};
}
function Un(e, t, n, r) {
	if (e <= 0 || t <= 0 || n <= 0 || r <= 0) return {
		sx: 0,
		sy: 0,
		sw: Math.max(e, 0),
		sh: Math.max(t, 0)
	};
	let i = e / t, a = n / r;
	if (i > a) {
		let n = t * a;
		return {
			sx: (e - n) / 2,
			sy: 0,
			sw: n,
			sh: t
		};
	}
	let o = e / a;
	return {
		sx: 0,
		sy: (t - o) / 2,
		sw: e,
		sh: o
	};
}
function Wn(e) {
	return 2 + Math.round(q(e) * 30);
}
function Gn(e) {
	return 4 + Math.round(q(e) * 60);
}
function Kn(e) {
	return 1 + Math.round(q(e) * 12);
}
function qn(e) {
	let t = String(e ?? "").trim();
	return t.length > 60 ? "" : /^#[0-9a-f]{3,8}$/i.test(t) || /^(rgb|hsl)a?\([0-9.,%\s/a-z-]+\)$/i.test(t) && !/[;{}<>"']/.test(t) || /^[a-z]{3,20}$/i.test(t) ? t : "";
}
function Jn(e) {
	for (let t = 0; t + 3 < e.length; t += 4) {
		let n = e[t];
		e[t] = e[t + 1] = e[t + 2] = 255, e[t + 3] = n;
	}
}
var Yn = [
	"blur",
	"pixelate",
	"color",
	"image",
	"source",
	"cutout",
	"fill"
];
function Xn(e) {
	return Yn.includes(e) ? e : "blur";
}
function Zn(e, t, n, r = 32) {
	let i = t, a = n, o = -1, s = -1;
	for (let c = 0; c < n; c++) for (let n = 0; n < t; n++) e[(c * t + n) * 4 + 3] > r && (n < i && (i = n), n > o && (o = n), c < a && (a = c), c > s && (s = c));
	return o < 0 || t === 0 || n === 0 ? null : {
		x0: i / t,
		y0: a / n,
		x1: (o + 1) / t,
		y1: (s + 1) / n
	};
}
function Qn(e, t) {
	let n = (e.x1 - e.x0) * t, r = (e.y1 - e.y0) * t;
	return {
		x0: q(e.x0 - n),
		y0: q(e.y0 - r),
		x1: q(e.x1 + n),
		y1: q(e.y1 + r)
	};
}
function $n(e, t, n) {
	if (!e || n <= 0) return t;
	let r = Math.min(.95, n), i = (e, t) => e * r + t * (1 - r);
	return {
		x0: i(e.x0, t.x0),
		y0: i(e.y0, t.y0),
		x1: i(e.x1, t.x1),
		y1: i(e.y1, t.y1)
	};
}
function er(e, t, n, r) {
	let i = Math.min(64, Math.round(Math.abs(r)));
	if (i === 0 || t <= 0 || n <= 0) return;
	let a = r > 0, o = new Uint8Array(t * n), s = (e, t) => a ? t > e ? t : e : t < e ? t : e;
	for (let r = 0; r < n; r++) for (let n = 0; n < t; n++) {
		let a = e[(r * t + n) * 4 + 3];
		for (let o = -i; o <= i; o++) {
			let i = n + o < 0 ? 0 : n + o >= t ? t - 1 : n + o;
			a = s(a, e[(r * t + i) * 4 + 3]);
		}
		o[r * t + n] = a;
	}
	for (let r = 0; r < n; r++) for (let a = 0; a < t; a++) {
		let c = o[r * t + a];
		for (let e = -i; e <= i; e++) {
			let i = r + e < 0 ? 0 : r + e >= n ? n - 1 : r + e;
			c = s(c, o[i * t + a]);
		}
		e[(r * t + a) * 4 + 3] = c;
	}
}
// src/shared/similarity.ts
function tr(e) {
	return Array.isArray(e) && e.length > 0 && e.every((e) => typeof e == "number" && Number.isFinite(e));
}
function nr(e, t) {
	if (!tr(e) || !tr(t) || e.length !== t.length) return null;
	let n = 0, r = 0, i = 0;
	for (let a = 0; a < e.length; a++) n += e[a] * t[a], r += e[a] * e[a], i += t[a] * t[a];
	return !r || !i ? null : n / Math.sqrt(r * i);
}
// src/addons/vision/embed-state.ts
function rr(e, t = 0) {
	let n = e.embeddings ?? [], r = (n.find((e) => (e.headIndex ?? 0) === t) ?? (t === 0 ? n[0] : void 0))?.floatEmbedding;
	return !Array.isArray(r) || r.length === 0 ? null : r.every((e) => typeof e == "number" && Number.isFinite(e)) ? r : null;
}
function ir(e) {
	let t = Array.isArray(e) ? e : e?.vector;
	return !Array.isArray(t) || t.length === 0 ? null : t.every((e) => typeof e == "number" && Number.isFinite(e)) ? t : null;
}
function ar(e) {
	let t = 0;
	for (let n of e) t += n * n;
	let n = Math.sqrt(t);
	return n === 0 ? {
		vec: e.slice(),
		norm: 0
	} : {
		vec: e.map((e) => e / n),
		norm: n
	};
}
var or = (e) => Math.round(e * 1e4) / 1e4, sr = {
	present: 0,
	dim: 0,
	vector: [],
	norm: 0,
	similarity: 0
}, cr = class {
	constructor(e) {
		this.smoothed = null, this.norm = 0, this.lastSeen = -Infinity, this.present = 0, this.opts = { ...e };
	}
	configure(e) {
		this.opts = {
			...this.opts,
			...e
		};
	}
	reset() {
		this.smoothed = null, this.norm = 0, this.lastSeen = -Infinity, this.present = 0;
	}
	update(e, t) {
		if (e && e.length > 0) {
			let { vec: n, norm: r } = ar(e), i = this.smoothed, a = Math.max(0, Math.min(.95, this.opts.smooth * .9));
			if (i && i.length === n.length && a > 0) {
				let e = n.map((e, t) => e * (1 - a) + i[t] * a);
				this.smoothed = ar(e).vec;
			} else this.smoothed = n;
			this.norm = r, this.present = 1, this.lastSeen = t;
		} else this.present === 1 && t - this.lastSeen > this.opts.holdMs && (this.present = 0, this.smoothed = null, this.norm = 0);
		let n = this.smoothed ? this.smoothed.map(or) : [], r = this.present === 1 && this.smoothed ? {
			present: 1,
			dim: n.length,
			vector: n,
			norm: or(this.norm),
			similarity: or(nr(this.smoothed, this.opts.reference ?? null) ?? 0)
		} : {
			...sr,
			vector: []
		};
		if (this.opts.map && this.opts.map.ok) for (let [e, t] of Object.entries(b(this.opts.map, r))) x(r, e, t);
		return r;
	}
}, lr = "sonic-image-embedder", ur = 8, Y = (e) => (e ?? "").trim();
function dr(e) {
	let t = e.trim().split(/[\s,]+/).map(Number);
	if (t.length !== 4 || !t.every(Number.isFinite)) return null;
	let [n, r, i, a] = t;
	if (i <= 0 || a <= 0) return null;
	let o = Math.max(0, Math.min(1, n)), s = Math.max(0, Math.min(1, r)), c = Math.max(0, Math.min(1, n + i)), l = Math.max(0, Math.min(1, r + a));
	return c > o && l > s ? {
		x: o,
		y: s,
		w: c - o,
		h: l - s
	} : null;
}
var X = class extends j {
	constructor() {
		super(), this.reference = "", this.head = 0, this.crop = "", this.cropLabels = "", this.cropId = 0, this.cropMinScore = .4, this.cropPad = .1, this.region = "", this.core = new cr({
			smooth: 0,
			holdMs: 150
		}), this.refVector = null, this.boxes = [], this.unlisten = [], this.scratch = null, this.fps = 5, this.smooth = .3, this.holdMs = 300;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen();
	}
	disconnectedCallback() {
		this.unlistenAll(), super.disconnectedCallback();
	}
	updated(e) {
		super.updated(e), (e.has("reference") || e.has("crop")) && this.listen(), e.has("reference") && this.core.configure({ reference: this.refVector });
	}
	unlistenAll() {
		for (let e of this.unlisten) e();
		this.unlisten = [];
	}
	listen() {
		this.unlistenAll(), this.refVector = null, this.boxes = [];
		let e = Y(this.reference);
		e && this.unlisten.push(T(e, (e) => {
			this.refVector = ir(e), this.core.configure({ reference: this.refVector });
		}));
		let t = Y(this.crop);
		t && this.unlisten.push(T(t, (e) => this.boxes = Rn(e)));
	}
	defaultModel() {
		return "image-embedder";
	}
	extraReloadKeys() {
		return ["head"];
	}
	paramSpecs() {
		return {
			...super.paramSpecs(),
			cropLabels: {
				kind: "string",
				max: 1e3
			},
			cropMinScore: {
				kind: "number",
				min: 0,
				max: 1
			},
			cropPad: {
				kind: "number",
				min: 0,
				max: 1
			},
			cropId: {
				kind: "number",
				min: 0,
				max: 1e9,
				int: !0
			},
			region: {
				kind: "string",
				max: 100
			},
			head: {
				kind: "number",
				min: 0,
				max: 16,
				int: !0
			}
		};
	}
	hasCustomEngine() {
		return !!d().createMpEngine;
	}
	zoneFor(e) {
		if (Y(this.crop)) {
			let t = Bn(this.boxes, Y(this.cropLabels), Number(this.cropMinScore) || 0, 1, Number(this.cropId) || 0);
			return t.length === 0 ? null : Hn(t[0], Number(this.cropPad) || 0, e);
		}
		let t = Y(this.region);
		if (t) {
			let n = dr(t);
			return n ? {
				x: e ? 1 - (n.x + n.w) : n.x,
				y: n.y,
				w: n.w,
				h: n.h
			} : null;
		}
	}
	cropped(e, t) {
		let n = e, r = n.videoWidth || n.width || 0, i = n.videoHeight || n.height || 0, a = Math.round(t.w * r), o = Math.round(t.h * i);
		if (a < ur || o < ur) return null;
		this.scratch ||= document.createElement("canvas");
		let s = this.scratch;
		s.width !== a && (s.width = a), s.height !== o && (s.height = o);
		let c = s.getContext("2d");
		return c ? (c.drawImage(e, Math.round(t.x * r), Math.round(t.y * i), a, o, 0, 0, a, o), s) : null;
	}
	async createEngine(e) {
		let t = await (d().createMpEngine ?? h)({
			task: "embed",
			model: e,
			options: {
				l2Normalize: !1,
				quantize: !1
			},
			delegate: this.delegate,
			thread: this.thread
		}), n = Math.max(0, Math.round(this.head) || 0);
		return {
			backend: t.backend,
			thread: t.thread,
			close: () => t.close(),
			detect: async (e, r) => {
				let i = typeof HTMLVideoElement < "u" && e instanceof HTMLVideoElement, a = this.mirror === "true" || this.mirror === "auto" && i, o = this.zoneFor(a);
				if (o === null) return null;
				let s = o ? this.cropped(e, o) : e;
				return s ? rr(await t.detect(s, r), n) : null;
			}
		};
	}
	toOutput(e, t) {
		return this.core.update(e, t);
	}
	configureCore(e) {
		this.core.configure({
			smooth: e.smooth,
			holdMs: e.holdMs,
			map: e.map,
			reference: this.refVector
		});
	}
	resetCore() {
		this.core.reset();
	}
};
A([t({ type: String })], X.prototype, "reference", void 0), A([t({ type: Number })], X.prototype, "head", void 0), A([t({ type: String })], X.prototype, "crop", void 0), A([t({
	type: String,
	attribute: "crop-labels"
})], X.prototype, "cropLabels", void 0), A([t({
	type: Number,
	attribute: "crop-id"
})], X.prototype, "cropId", void 0), A([t({
	type: Number,
	attribute: "crop-min-score"
})], X.prototype, "cropMinScore", void 0), A([t({
	type: Number,
	attribute: "crop-pad"
})], X.prototype, "cropPad", void 0), A([t({ type: String })], X.prototype, "region", void 0), X = A([e(lr)], X);
// src/shared/ml/inpaint.ts
function fr(e, t) {
	let n = e * t;
	return {
		w: e,
		h: t,
		r: new Float32Array(n),
		g: new Float32Array(n),
		b: new Float32Array(n),
		wt: new Float32Array(n)
	};
}
function pr(e, t, n, r) {
	let i = n * r;
	if (n < 1 || r < 1 || e.length < i * 4 || t.length < i) return 0;
	let a = fr(n, r), o = 0;
	for (let n = 0; n < i; n++) t[n] || (a.r[n] = e[n * 4], a.g[n] = e[n * 4 + 1], a.b[n] = e[n * 4 + 2], a.wt[n] = 1, o++);
	if (o === 0 || o === i) return 0;
	let s = [a];
	for (; s[s.length - 1].w > 1 || s[s.length - 1].h > 1;) {
		let e = s[s.length - 1], t = fr(Math.ceil(e.w / 2), Math.ceil(e.h / 2));
		for (let n = 0; n < e.h; n++) for (let r = 0; r < e.w; r++) {
			let i = n * e.w + r, a = (n >> 1) * t.w + (r >> 1);
			t.r[a] += e.r[i], t.g[a] += e.g[i], t.b[a] += e.b[i], t.wt[a] += e.wt[i];
		}
		s.push(t);
	}
	for (let e = s.length - 2; e >= 0; e--) {
		let t = s[e], n = s[e + 1], r = (e, t) => {
			let r = Math.max(0, Math.min(n.w - 1, e)), i = Math.max(0, Math.min(n.h - 1, t)) * n.w + r, a = n.wt[i];
			return a > 0 ? [
				n.r[i] / a,
				n.g[i] / a,
				n.b[i] / a
			] : null;
		};
		for (let e = 0; e < t.h; e++) for (let n = 0; n < t.w; n++) {
			let i = e * t.w + n;
			if (t.wt[i] > 0) continue;
			let a = (n + .5) / 2 - .5, o = (e + .5) / 2 - .5, s = Math.floor(a), c = Math.floor(o), l = a - s, u = o - c, d = 0, f = 0, p = 0, m = 0;
			for (let [e, t, n] of [
				[
					0,
					0,
					(1 - l) * (1 - u)
				],
				[
					1,
					0,
					l * (1 - u)
				],
				[
					0,
					1,
					(1 - l) * u
				],
				[
					1,
					1,
					l * u
				]
			]) {
				if (n <= 0) continue;
				let i = r(s + e, c + t);
				i && (d += i[0] * n, f += i[1] * n, p += i[2] * n, m += n);
			}
			m <= 0 || (t.r[i] = d / m, t.g[i] = f / m, t.b[i] = p / m, t.wt[i] = 1);
		}
	}
	let c = 0;
	for (let n = 0; n < i; n++) !t[n] || a.wt[n] <= 0 || (e[n * 4] = Math.round(a.r[n] / a.wt[n]), e[n * 4 + 1] = Math.round(a.g[n] / a.wt[n]), e[n * 4 + 2] = Math.round(a.b[n] / a.wt[n]), e[n * 4 + 3] = 255, c++);
	return c;
}
function mr(e, t, n, r = !1) {
	let i = new Uint8Array(t * n);
	for (let t = 0; t < i.length; t++) {
		let n = e[t * 4 + 3] > 24;
		i[t] = n === r ? 0 : 1;
	}
	return i;
}
function hr(e, t, n) {
	let r = new Uint8Array(e);
	for (let i = 0; i < n; i++) for (let a = 0; a < t; a++) if (e[i * t + a]) for (let e = -1; e <= 1; e++) for (let o = -1; o <= 1; o++) {
		let s = a + o, c = i + e;
		s >= 0 && s < t && c >= 0 && c < n && (r[c * t + s] = 1);
	}
	return r;
}
// src/addons/vision/mask-replace.ts
var gr = "sonic-mask-replace", Z = (e) => Math.round(e * 1e4) / 1e4, _r = {
	effect: {
		kind: "enum",
		values: Yn
	},
	amount: {
		kind: "number",
		min: 0,
		max: 1
	},
	target: {
		kind: "enum",
		values: ["background", "subject"]
	},
	color: {
		kind: "string",
		max: 100
	},
	image: {
		kind: "string",
		max: 2e6
	},
	withSource: {
		kind: "string",
		max: 200
	},
	feather: {
		kind: "number",
		min: 0,
		max: 1
	},
	grow: {
		kind: "number",
		min: -24,
		max: 24,
		int: !0
	},
	smooth: {
		kind: "number",
		min: 0,
		max: .9
	},
	minScore: {
		kind: "number",
		min: 0,
		max: 1
	},
	labels: {
		kind: "string",
		max: 1e3
	},
	maxObjects: {
		kind: "number",
		min: 0,
		max: 50,
		int: !0
	},
	objectId: {
		kind: "number",
		min: 0,
		max: 1e9,
		int: !0
	},
	shape: {
		kind: "enum",
		values: ["ellipse", "rect"]
	},
	pad: {
		kind: "number",
		min: 0,
		max: 1
	},
	crop: C,
	mirror: Re,
	fps: {
		kind: "number",
		min: 1,
		max: 120
	}
}, Q = class extends r {
	constructor(...e) {
		super(...e), this.source = "", this.mask = "", this.detections = "", this.labels = "", this.minScore = .4, this.maxObjects = 5, this.objectId = 0, this.shape = "ellipse", this.pad = .05, this.target = "background", this.effect = "blur", this.amount = .5, this.color = "#101820", this.image = "", this.withSource = "", this.feather = .3, this.grow = 0, this.crop = "false", this.smooth = .4, this.mirror = "auto", this.fps = 30, this.width = 640, this.height = 480, this.outDataProvider = "", this.params = "", this.boxes = [], this.unlisten = null, this.unlistenParams = null, this.overlay = new Be(this), this.raf = 0, this.seq = 0, this.lastDraw = -Infinity, this.lastState = "", this.imageEl = null, this.imageError = "", this.layers = {}, this.acc = null, this.box = null;
	}
	static {
		this.styles = i`
    :host {
      display: block;
      position: relative;
      line-height: 0;
    }
    canvas {
      width: 100%;
      height: auto;
      display: block;
      border-radius: inherit;
    }
  `;
	}
	get frameSeq() {
		return this.seq;
	}
	getFrameCanvas() {
		return this.canvas && this.canvas.width > 0 && this.seq > 0 ? this.canvas : null;
	}
	connectedCallback() {
		if (super.connectedCallback(), this.listen(), this.listenParams(), this.loadImage(), !this.lastState) {
			let e = this.target === "subject" ? "subject" : "background";
			this.publish({
				ready: !1,
				effect: Xn(this.effect),
				target: e,
				mask: !1,
				regions: 0,
				box: null,
				...this.imageError ? { error: this.imageError } : {}
			});
		}
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenParams?.(), this.unlistenParams = null, cancelAnimationFrame(this.raf), this.raf = 0, super.disconnectedCallback();
	}
	willUpdate(e) {
		super.willUpdate(e), this.overlay.guard(e);
	}
	updated(e) {
		let t = Ve(this, e);
		e.has("detections") && this.listen(), e.has("params") && this.listenParams(), t.includes("image") && this.loadImage(), this.schedule();
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null;
		let e = this.params.trim();
		e && (this.unlistenParams = T(e, (e) => this.overlay.set(w(_r, e))));
	}
	render() {
		return a`<canvas></canvas>`;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.boxes = [];
		let e = this.detections.trim();
		e && (this.unlisten = T(e, (e) => {
			this.boxes = Rn(e);
		}));
	}
	loadImage() {
		this.imageEl = null, this.imageError = "";
		let e = this.image.trim();
		if (!e) return;
		if (!mn(e, "image")) {
			this.imageError = "URL d'image refusée";
			return;
		}
		let t = new Image();
		t.crossOrigin = "anonymous", t.onload = () => {
			this.image.trim() === e && (this.imageEl = t);
		}, t.onerror = () => {
			this.imageError = "image illisible";
		}, t.src = e;
	}
	schedule() {
		!this.raf && this.isConnected && this.source.trim() && (this.raf = requestAnimationFrame((e) => {
			this.raf = 0;
			let t = 1e3 / Math.max(1, Number(this.fps) || 30);
			e - this.lastDraw >= t - 1 && (this.lastDraw = e, this.draw()), this.schedule();
		}));
	}
	elOf(e) {
		let t = e.trim().replace(/^#/, "");
		return t ? this.getRootNode().getElementById?.(t) ?? document.getElementById(t) : null;
	}
	frameOf(e) {
		let t = this.elOf(e), n = t?.getFrameSource?.();
		if (n && n.readyState >= 2 && n.videoWidth > 0) return {
			image: n,
			width: n.videoWidth,
			height: n.videoHeight,
			flip: this.mirror === "true" || this.mirror === "auto"
		};
		let r = t?.getFrameCanvas?.();
		return r && r.width > 0 && r.height > 0 ? {
			image: r,
			width: r.width,
			height: r.height,
			flip: this.mirror === "true"
		} : null;
	}
	layer(e, t, n) {
		let r = this.layers[e];
		if (!r) {
			let t = document.createElement("canvas"), n = t.getContext("2d");
			if (!n) return null;
			r = this.layers[e] = {
				canvas: t,
				ctx: n
			};
		}
		return r.canvas.width !== t && (r.canvas.width = t), r.canvas.height !== n && (r.canvas.height = n), r;
	}
	drawFlipped(e, t, n, r) {
		t.flip ? (e.save(), e.translate(n, 0), e.scale(-1, 1), e.drawImage(t.image, 0, 0, n, r), e.restore()) : e.drawImage(t.image, 0, 0, n, r);
	}
	drawCover(e, t, n, r) {
		let i = Un(t.width, t.height, n, r);
		t.flip ? (e.save(), e.translate(n, 0), e.scale(-1, 1), e.drawImage(t.image, i.sx, i.sy, i.sw, i.sh, 0, 0, n, r), e.restore()) : e.drawImage(t.image, i.sx, i.sy, i.sw, i.sh, 0, 0, n, r);
	}
	buildMask(e, t) {
		let n = this.layer("region", e, t);
		if (!n) return null;
		let r = n.ctx;
		r.globalCompositeOperation = "source-over", r.clearRect(0, 0, e, t);
		let i = !1, a = this.mask.trim();
		if (a) {
			let n = this.elOf(a), o = n?.getFrameCanvas?.();
			if (o && o.width > 0 && o.height > 0) {
				i = !0;
				let a = o;
				if (n?.mode !== "alpha") {
					let e = this.layer("gray", o.width, o.height), t = e?.ctx;
					if (e && t) {
						t.globalCompositeOperation = "source-over", t.clearRect(0, 0, o.width, o.height), t.drawImage(o, 0, 0);
						let n = t.getImageData(0, 0, o.width, o.height);
						Jn(n.data), t.putImageData(n, 0, 0), a = e.canvas;
					}
				}
				r.drawImage(a, 0, 0, e, t);
			} else if (!this.detections.trim()) return null;
		}
		let o = this.detections.trim() ? Bn(this.boxes, this.labels, Number(this.minScore) || 0, Number(this.maxObjects) || 0, Number(this.objectId) || 0) : [];
		if (o.length) {
			r.fillStyle = "#fff";
			for (let n of Vn(o, e, t, this.shape === "rect" ? "rect" : "ellipse", Number(this.pad) || 0)) r.beginPath(), n.kind === "ellipse" ? r.ellipse(n.x + n.w / 2, n.y + n.h / 2, n.w / 2, n.h / 2, 0, 0, Math.PI * 2) : r.rect(n.x, n.y, n.w, n.h), r.fill();
		}
		if (!a && !this.detections.trim()) return null;
		let s = n.canvas, c = Math.max(-24, Math.min(24, Math.round(Number(this.grow) || 0)));
		c !== 0 && this.growRegion(n, e, t, c);
		let l = Kn(Number(this.feather) || 0);
		if (l > 1) {
			let n = this.layer("feather", Math.max(1, Math.round(e / l)), Math.max(1, Math.round(t / l))), r = this.layer("soft", e, t);
			n && r && (n.ctx.imageSmoothingEnabled = !0, n.ctx.clearRect(0, 0, n.canvas.width, n.canvas.height), n.ctx.drawImage(s, 0, 0, n.canvas.width, n.canvas.height), r.ctx.imageSmoothingEnabled = !0, r.ctx.globalCompositeOperation = "source-over", r.ctx.clearRect(0, 0, e, t), r.ctx.drawImage(n.canvas, 0, 0, e, t), s = r.canvas);
		}
		let u = Math.max(0, Math.min(.9, Number(this.smooth) || 0));
		if (u > 0) {
			let n = this.layer("acc2", e, t), r = this.acc && this.acc.canvas.width === e && this.acc.canvas.height === t ? this.acc : null;
			if (n) {
				n.ctx.globalCompositeOperation = "source-over", n.ctx.globalAlpha = 1, n.ctx.clearRect(0, 0, e, t), r && (n.ctx.globalAlpha = u, n.ctx.drawImage(r.canvas, 0, 0)), n.ctx.globalCompositeOperation = "lighter", n.ctx.globalAlpha = r ? 1 - u : 1, n.ctx.drawImage(s, 0, 0), n.ctx.globalAlpha = 1, n.ctx.globalCompositeOperation = "source-over";
				let i = this.layers.acc ?? null;
				this.layers.acc = n, this.layers.acc2 = i, this.acc = n, s = n.canvas;
			}
		} else this.acc = null;
		return {
			canvas: s,
			regions: o.length,
			fromSource: i
		};
	}
	growRegion(e, t, n, r) {
		let i = Math.max(8, Math.min(320, t)), a = Math.max(6, Math.round(i * n / t)), o = this.layer("grow", i, a);
		if (!o) return;
		o.ctx.globalCompositeOperation = "source-over", o.ctx.imageSmoothingEnabled = !0, o.ctx.clearRect(0, 0, i, a), o.ctx.drawImage(e.canvas, 0, 0, i, a);
		let s;
		try {
			s = o.ctx.getImageData(0, 0, i, a);
		} catch {
			return;
		}
		er(s.data, i, a, Math.sign(r) * Math.max(1, Math.round(Math.abs(r) * i / t))), o.ctx.putImageData(s, 0, 0), e.ctx.globalCompositeOperation = "source-over", e.ctx.imageSmoothingEnabled = !0, e.ctx.clearRect(0, 0, t, n), e.ctx.drawImage(o.canvas, 0, 0, t, n);
	}
	drawFill(e, t, n, r, i, a) {
		let o = Math.max(8, Math.min(80, n)), s = Math.max(6, Math.round(o * r / n)), c = this.layer("fillsrc", o, s), l = this.layer("fillmask", o, s);
		if (!c || !l) return !1;
		c.ctx.globalCompositeOperation = "source-over", c.ctx.clearRect(0, 0, o, s), this.drawFlipped(c.ctx, t, o, s), l.ctx.globalCompositeOperation = "source-over", l.ctx.clearRect(0, 0, o, s), l.ctx.drawImage(i, 0, 0, o, s);
		let u, d;
		try {
			u = c.ctx.getImageData(0, 0, o, s), d = l.ctx.getImageData(0, 0, o, s);
		} catch {
			return !1;
		}
		let f = hr(mr(d.data, o, s, a === "background"), o, s);
		return pr(u.data, f, o, s), c.ctx.putImageData(u, 0, 0), e.imageSmoothingEnabled = !0, e.drawImage(c.canvas, 0, 0, n, r), !0;
	}
	drawEffect(e, t, n, r, i, a = "background") {
		let o = Xn(this.effect);
		if (o === "cutout" || o === "fill" && i && this.drawFill(e, t, n, r, i, a)) return;
		if (o === "color") {
			e.fillStyle = qn(this.color) || "#101820", e.fillRect(0, 0, n, r);
			return;
		}
		if (o === "image" && this.imageEl) {
			this.drawCover(e, {
				image: this.imageEl,
				width: this.imageEl.naturalWidth,
				height: this.imageEl.naturalHeight,
				flip: !1
			}, n, r);
			return;
		}
		if (o === "source") {
			let t = this.frameOf(this.withSource);
			if (t) {
				this.drawCover(e, t, n, r);
				return;
			}
		}
		let s = o === "pixelate", c = s ? Gn(Number(this.amount) || 0) : Wn(Number(this.amount) || 0), l = this.layer("small", Math.max(1, Math.round(n / c)), Math.max(1, Math.round(r / c)));
		l && (l.ctx.imageSmoothingEnabled = !0, l.ctx.clearRect(0, 0, l.canvas.width, l.canvas.height), this.drawFlipped(l.ctx, t, l.canvas.width, l.canvas.height), e.imageSmoothingEnabled = !s, e.drawImage(l.canvas, 0, 0, n, r), e.imageSmoothingEnabled = !0);
	}
	draw() {
		let e = this.canvas;
		if (!e) return !1;
		let t = this.frameOf(this.source), n = Xn(this.effect), r = this.target === "subject" ? "subject" : "background";
		if (!t) return this.publish({
			ready: !1,
			effect: n,
			target: r,
			mask: !1,
			regions: 0,
			box: null
		}), !1;
		let i = t.width, a = t.height;
		e.width !== i && (e.width = i), e.height !== a && (e.height = a);
		let o = e.getContext("2d");
		if (!o) return this.publish({
			ready: !1,
			effect: n,
			target: r,
			mask: !1,
			regions: 0,
			box: null,
			error: "Canvas 2D indisponible"
		}), !1;
		o.globalCompositeOperation = "source-over", o.globalAlpha = 1, o.clearRect(0, 0, i, a);
		let s = this.buildMask(i, a);
		if (!s) return this.drawFlipped(o, t, i, a), this.seq++, this.publish({
			ready: !0,
			effect: n,
			target: r,
			mask: !1,
			regions: 0,
			box: null,
			...this.imageError ? { error: this.imageError } : {}
		}), !0;
		let c = this.layer("keep", i, a);
		if (!c) return this.drawFlipped(o, t, i, a), this.seq++, !0;
		c.ctx.globalCompositeOperation = "source-over", c.ctx.clearRect(0, 0, i, a), this.drawFlipped(c.ctx, t, i, a), c.ctx.globalCompositeOperation = r === "background" ? "destination-in" : "destination-out", c.ctx.drawImage(s.canvas, 0, 0, i, a), c.ctx.globalCompositeOperation = "source-over";
		let l = Math.max(1, Math.round(64 * a / i)), u = this.layer("bounds", 64, l);
		if (u) {
			u.ctx.globalCompositeOperation = "source-over", u.ctx.clearRect(0, 0, 64, l), u.ctx.drawImage(s.canvas, 0, 0, 64, l);
			let e = Zn(u.ctx.getImageData(0, 0, 64, l).data, 64, l, 48);
			this.box = e ? $n(this.box, Qn(e, .02), Math.max(0, Math.min(.9, Number(this.smooth) || 0))) : null;
		}
		let d = this.crop === "true" && r === "background" ? this.layer("full", i, a) : null, f = d ? d.ctx : o;
		if (d && (d.ctx.globalCompositeOperation = "source-over", d.ctx.clearRect(0, 0, i, a)), this.drawEffect(f, t, i, a, s.canvas, r), f.drawImage(c.canvas, 0, 0), d) {
			let t = this.box, n = t ? Math.round(t.x0 * i) : 0, r = t ? Math.round(t.y0 * a) : 0, o = t ? Math.max(1, Math.round((t.x1 - t.x0) * i)) : 1, s = t ? Math.max(1, Math.round((t.y1 - t.y0) * a)) : 1;
			e.width !== o && (e.width = o), e.height !== s && (e.height = s);
			let c = e.getContext("2d");
			c && (c.clearRect(0, 0, o, s), t && c.drawImage(d.canvas, n, r, o, s, 0, 0, o, s));
		}
		this.seq++;
		let p = this.box;
		return this.publish({
			ready: !0,
			effect: n,
			target: r,
			mask: s.fromSource,
			regions: s.regions,
			box: p ? {
				x: Z(p.x0),
				y: Z(p.y0),
				w: Z(p.x1 - p.x0),
				h: Z(p.y1 - p.y0),
				cx: Z((p.x0 + p.x1) / 2),
				cy: Z((p.y0 + p.y1) / 2)
			} : null,
			...this.imageError ? { error: this.imageError } : {}
		}), !0;
	}
	publish(e) {
		let t = this.outDataProvider.trim();
		if (!t) return;
		let { error: n, ...r } = e, i = {
			status: n && !e.ready ? "error" : e.ready ? "ready" : "idle",
			error: n ?? null,
			...r,
			settings: He(this, _r)
		}, a = JSON.stringify(i);
		a !== this.lastState && (this.lastState = a, s(t, i));
	}
};
A([t({ type: String })], Q.prototype, "source", void 0), A([t({ type: String })], Q.prototype, "mask", void 0), A([t({ type: String })], Q.prototype, "detections", void 0), A([t({ type: String })], Q.prototype, "labels", void 0), A([t({
	type: Number,
	attribute: "min-score"
})], Q.prototype, "minScore", void 0), A([t({
	type: Number,
	attribute: "max-objects"
})], Q.prototype, "maxObjects", void 0), A([t({
	type: Number,
	attribute: "object-id"
})], Q.prototype, "objectId", void 0), A([t({ type: String })], Q.prototype, "shape", void 0), A([t({ type: Number })], Q.prototype, "pad", void 0), A([t({ type: String })], Q.prototype, "target", void 0), A([t({ type: String })], Q.prototype, "effect", void 0), A([t({ type: Number })], Q.prototype, "amount", void 0), A([t({ type: String })], Q.prototype, "color", void 0), A([t({ type: String })], Q.prototype, "image", void 0), A([t({
	type: String,
	attribute: "with-source"
})], Q.prototype, "withSource", void 0), A([t({ type: Number })], Q.prototype, "feather", void 0), A([t({ type: Number })], Q.prototype, "grow", void 0), A([t({ type: String })], Q.prototype, "crop", void 0), A([t({ type: Number })], Q.prototype, "smooth", void 0), A([t({ type: String })], Q.prototype, "mirror", void 0), A([t({ type: Number })], Q.prototype, "fps", void 0), A([t({ type: Number })], Q.prototype, "width", void 0), A([t({ type: Number })], Q.prototype, "height", void 0), A([t({
	type: String,
	attribute: "out-data-provider"
})], Q.prototype, "outDataProvider", void 0), A([t({ type: String })], Q.prototype, "params", void 0), A([n("canvas")], Q.prototype, "canvas", void 0), Q = A([e(gr)], Q);
// src/shared/ml/features.ts
var vr = (e, t) => Array.isArray(e) && e.length >= t && e.every((e) => !!e && typeof e.x == "number" && typeof e.y == "number");
function yr(e) {
	if (!vr(e, 21)) return null;
	let t = e[0], n = Math.hypot(e[9].x - t.x, e[9].y - t.y);
	if (!(n > 1e-4)) return null;
	let r = [];
	for (let i = 0; i < 21; i++) r.push((e[i].x - t.x) / n, (e[i].y - t.y) / n);
	return r;
}
function br(e) {
	if (!vr(e, 33)) return null;
	let t = {
		x: (e[23].x + e[24].x) / 2,
		y: (e[23].y + e[24].y) / 2
	}, n = {
		x: (e[11].x + e[12].x) / 2,
		y: (e[11].y + e[12].y) / 2
	}, r = Math.hypot(n.x - t.x, n.y - t.y);
	if (!(r > 1e-4)) return null;
	let i = [];
	for (let n = 0; n < 33; n++) i.push((e[n].x - t.x) / r, (e[n].y - t.y) / r);
	return i;
}
function xr(e) {
	if (!e || typeof e != "object") return null;
	let t = Object.keys(e).sort();
	if (t.length < 5) return null;
	let n = [];
	for (let r of t) {
		let t = e[r];
		if (typeof t != "number" || !Number.isFinite(t)) return null;
		n.push(t);
	}
	return n;
}
function Sr(e, t = "auto", n = "any") {
	if (!e || typeof e != "object") return null;
	let r = e, i = t === "auto" ? Array.isArray(r.poses) ? "pose" : Array.isArray(r.hands) ? "hand" : Array.isArray(r.vector) ? "embed" : r.blend ? "face" : null : t;
	if (i === "hand") {
		let e = Array.isArray(r.hands) ? r.hands : [], t = n === "any" ? e[0] : e.find((e) => e?.role === n);
		return t ? yr(t.landmarks) : null;
	}
	if (i === "pose") {
		let e = Array.isArray(r.poses) ? r.poses : [];
		return e[0] ? br(e[0].landmarks) : null;
	}
	return i === "face" ? r.present === 0 ? null : xr(r.blend) : i === "embed" ? r.present === 0 || !Array.isArray(r.vector) || r.vector.length === 0 ? null : r.vector.every((e) => typeof e == "number" && Number.isFinite(e)) ? r.vector.slice() : null : null;
}
// src/shared/ml/knn.ts
var Cr = (e, t) => {
	let n = 0;
	for (let r = 0; r < e.length; r++) {
		let i = e[r] - t[r];
		n += i * i;
	}
	return Math.sqrt(n);
}, wr = class {
	constructor(e = 3, t = 2e3) {
		this.k = e, this.maxExamples = t, this.examples = [], this.dim = 0;
	}
	get size() {
		return this.examples.length;
	}
	counts() {
		let e = {};
		for (let t of this.examples) e[t.label] = (e[t.label] ?? 0) + 1;
		return e;
	}
	add(e, t) {
		if (!e || t.length === 0) return !1;
		for (let e = 0; e < t.length; e++) if (!Number.isFinite(t[e])) return !1;
		if (this.examples.length === 0) this.dim = t.length;
		else if (t.length !== this.dim) return !1;
		if (this.examples.push({
			label: e,
			vec: Array.from(t)
		}), this.examples.length > this.maxExamples) {
			let e = this.counts(), t = Object.entries(e).sort((e, t) => t[1] - e[1])[0][0], n = this.examples.findIndex((e) => e.label === t);
			this.examples.splice(n, 1);
		}
		return !0;
	}
	clear(e) {
		this.examples = e ? this.examples.filter((t) => t.label !== e) : [], this.examples.length === 0 && (this.dim = 0);
	}
	classify(e) {
		if (this.examples.length === 0 || e.length !== this.dim) return null;
		let t = this.examples.map((t) => ({
			label: t.label,
			d: Cr(t.vec, e)
		})).sort((e, t) => e.d - t.d), n = {};
		for (let e of t) e.label in n || (n[e.label] = e.d);
		let r = t.slice(0, Math.max(1, Math.min(this.k, t.length))), i = {}, a = 0;
		for (let e of r) {
			let t = 1 / (e.d + 1e-6);
			i[e.label] = (i[e.label] ?? 0) + t, a += t;
		}
		let o = {};
		for (let e of Object.keys(n)) o[e] = (i[e] ?? 0) / a;
		let s = Object.entries(o).sort((e, t) => t[1] - e[1])[0][0];
		return {
			label: s,
			confidence: o[s],
			scores: o,
			distances: n,
			nearest: t[0].d
		};
	}
	serialize() {
		return {
			v: 1,
			dim: this.dim,
			examples: this.examples.map((e) => ({
				label: e.label,
				vec: e.vec
			}))
		};
	}
	load(e) {
		let t = e;
		if (!t || t.v !== 1 || typeof t.dim != "number" || !Array.isArray(t.examples)) return !1;
		let n = [];
		for (let e of t.examples) {
			if (!e || typeof e.label != "string" || !Array.isArray(e.vec) || e.vec.length !== t.dim || e.vec.some((e) => typeof e != "number" || !Number.isFinite(e))) return !1;
			n.push({
				label: e.label,
				vec: e.vec
			});
		}
		return this.examples = n.slice(-this.maxExamples), this.dim = n.length ? t.dim : 0, !0;
	}
}, Tr = "sonic-example-classifier", Er = {
	k: {
		kind: "number",
		min: 1,
		max: 50,
		int: !0
	},
	minConfidence: {
		kind: "number",
		min: 0,
		max: 1
	},
	maxDistance: {
		kind: "number",
		min: 0,
		max: 1e6
	},
	window: {
		kind: "number",
		min: 1,
		max: 100,
		int: !0
	},
	samples: {
		kind: "number",
		min: 1,
		max: 1e3,
		int: !0
	},
	sampleMs: {
		kind: "number",
		min: 0,
		max: 1e4,
		int: !0
	},
	features: {
		kind: "enum",
		values: [
			"auto",
			"hand",
			"pose",
			"face",
			"embed"
		]
	},
	hand: {
		kind: "enum",
		values: [
			"any",
			"left",
			"right"
		]
	}
}, Dr = {
	status: "idle",
	error: null,
	settings: {},
	present: 0,
	label: "",
	raw: "",
	confidence: 0,
	scores: {},
	match: {},
	counts: {},
	total: 0,
	recording: 0,
	recordingLabel: "",
	samplesLeft: 0
}, $ = class extends r {
	constructor(...e) {
		super(...e), this.source = "", this.features = "auto", this.hand = "any", this.control = "", this.params = "", this.outputProvider = "", this.k = 3, this.samples = 20, this.sampleMs = 50, this.window = 5, this.minConfidence = .6, this.maxDistance = 0, this.storage = "", this.knn = new wr(3), this.recent = [], this.recLabel = "", this.left = 0, this.lastSample = -Infinity, this.lastOutput = { ...Dr }, this.unlistenSource = null, this.unlistenControl = null, this.unlistenParams = null, this.overlay = new Be(this), this.fromControl = {}, this.fromParams = {}, this.received = !1, this.error = null, this.seen = {}, this.ctlLabel = "";
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.loadStored(), this.listenSource(), this.listenControl(), this.listenParams(), this.publish();
	}
	disconnectedCallback() {
		this.unlistenSource?.(), this.unlistenControl?.(), this.unlistenParams?.(), this.unlistenSource = this.unlistenControl = this.unlistenParams = null, super.disconnectedCallback();
	}
	willUpdate(e) {
		super.willUpdate(e), this.overlay.guard(e);
	}
	updated(e) {
		this.isConnected && (e.has("source") && this.listenSource(), e.has("control") && this.listenControl(), e.has("params") && this.listenParams(), e.has("storage") && this.loadStored(), Ve(this, e).some((e) => e in Er) && this.publish());
	}
	getOutput() {
		return this.lastOutput;
	}
	record(e) {
		e.trim() && (this.error = null, this.recLabel = e.trim(), this.left = Math.max(1, Math.round(this.samples) || 20), this.lastSample = -Infinity, this.publish());
	}
	clear(e) {
		this.knn.clear(e || void 0), this.recent = [], this.error = null, this.save(), this.publish();
	}
	ingest(e, t) {
		this.knn.k = Math.max(1, Math.round(this.k) || 3), this.received = !0;
		let n = Sr(e, this.features, this.hand);
		if (!n) {
			let e = this.knn.counts();
			return this.recent = [], this.lastOutput = {
				...Dr,
				...this.meta(),
				counts: e,
				total: this.knn.size,
				recording: +(this.left > 0),
				recordingLabel: this.left > 0 ? this.recLabel : "",
				samplesLeft: this.left
			}, this.emit(), this.lastOutput;
		}
		this.left > 0 && t - this.lastSample >= Math.max(0, this.sampleMs) && (this.knn.add(this.recLabel, n) ? (this.left--, this.lastSample = t, this.left === 0 && this.save()) : (this.left = 0, this.error = "exemples d'une autre dimension (autre type de source) : enregistrement arrêté"));
		let r = this.knn.counts(), i = this.knn.classify(n), a = "", o = 0, s = {};
		if (i) {
			a = i.label, o = i.confidence, s = Object.fromEntries(Object.entries(i.scores).map(([e, t]) => [z(e), t]));
			let e = this.maxDistance > 0 && i.nearest > this.maxDistance;
			this.recent.push({
				label: e || i.confidence < this.minConfidence ? "" : i.label,
				confidence: i.confidence
			});
		} else this.recent.push({
			label: "",
			confidence: 0
		});
		let c = Math.max(1, Math.round(this.window) || 5);
		this.recent.length > c && this.recent.splice(0, this.recent.length - c);
		let l = /* @__PURE__ */ new Map();
		for (let e of this.recent) l.set(e.label, (l.get(e.label) ?? 0) + 1);
		let u = [...l.entries()].sort((e, t) => t[1] - e[1])[0][0], d = {};
		for (let e of Object.keys(r)) d[z(e)] = +(e === u && u !== "");
		return this.lastOutput = {
			...this.meta(),
			present: 1,
			label: u,
			raw: a,
			confidence: o,
			scores: s,
			match: d,
			counts: r,
			total: this.knn.size,
			recording: +(this.left > 0),
			recordingLabel: this.left > 0 ? this.recLabel : "",
			samplesLeft: this.left
		}, this.emit(), this.lastOutput;
	}
	listenSource() {
		this.unlistenSource?.(), this.unlistenSource = null;
		let e = this.source.trim();
		e && (this.unlistenSource = T(e, (e) => void this.ingest(e, performance.now())));
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, this.seen = {}, this.fromControl = {};
		let e = this.control.trim();
		if (!e) this.applySettings();
		else {
			this.unlistenControl = T(e, (e) => this.onControl(e));
			try {
				this.onControl(o(e).get());
			} catch {}
		}
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.fromParams = {};
		let e = this.params.trim();
		e ? this.unlistenParams = T(e, (e) => {
			this.fromParams = w(Er, e), this.applySettings();
		}) : this.applySettings();
	}
	applySettings() {
		this.overlay.set({
			...this.fromControl,
			...this.fromParams
		});
	}
	meta() {
		return {
			status: this.error ? "error" : this.received ? "ready" : "idle",
			error: this.error,
			settings: He(this, Er)
		};
	}
	onControl(e) {
		if (!e || typeof e != "object") return;
		this.fromControl = w(Er, e), this.applySettings();
		let t = e;
		typeof t.label == "string" && (this.ctlLabel = t.label);
		let n = (e) => {
			let n = typeof t[e] == "number" ? t[e] : void 0;
			if (n === void 0) return !1;
			let r = this.seen[e];
			return this.seen[e] = n, r !== void 0 && n > r;
		};
		n("clearAll") && this.clear(), n("clear") && this.clear(this.ctlLabel.trim() || void 0), n("record") && this.record(this.ctlLabel);
	}
	emit() {
		let e = (this.outputProvider || this.id).trim();
		e && s(e, this.lastOutput);
	}
	publish() {
		this.lastOutput = {
			...this.lastOutput,
			...this.meta(),
			counts: this.knn.counts(),
			total: this.knn.size,
			recording: +(this.left > 0),
			recordingLabel: this.left > 0 ? this.recLabel : "",
			samplesLeft: this.left
		}, this.emit();
	}
	storageKey() {
		let e = this.storage.trim();
		return e ? `concorde-ml-examples:${e}` : null;
	}
	loadStored() {
		let e = this.storageKey();
		if (e) try {
			let t = localStorage.getItem(e);
			t && this.knn.load(JSON.parse(t));
		} catch {}
	}
	save() {
		let e = this.storageKey();
		if (e) try {
			localStorage.setItem(e, JSON.stringify(this.knn.serialize()));
		} catch {}
	}
	render() {
		return null;
	}
};
A([t({ type: String })], $.prototype, "source", void 0), A([t({ type: String })], $.prototype, "features", void 0), A([t({ type: String })], $.prototype, "hand", void 0), A([t({ type: String })], $.prototype, "control", void 0), A([t({ type: String })], $.prototype, "params", void 0), A([t({ type: String })], $.prototype, "outputProvider", void 0), A([t({ type: Number })], $.prototype, "k", void 0), A([t({ type: Number })], $.prototype, "samples", void 0), A([t({
	type: Number,
	attribute: "sample-ms"
})], $.prototype, "sampleMs", void 0), A([t({ type: Number })], $.prototype, "window", void 0), A([t({
	type: Number,
	attribute: "min-confidence"
})], $.prototype, "minConfidence", void 0), A([t({
	type: Number,
	attribute: "max-distance"
})], $.prototype, "maxDistance", void 0), A([t({ type: String })], $.prototype, "storage", void 0), $ = A([e(Tr)], $);
export { O as DEFAULT_POLICY, Ut as DetectorCore, cr as EmbedderCore, vt as FaceTrackerCore, Fe as HandTrackerCore, Lt as PoseTrackerCore, U as SonicClickSegmenter, $ as SonicExampleClassifier, K as SonicFaceMesh, L as SonicFaceTracker, M as SonicHandTracker, X as SonicImageEmbedder, W as SonicLandmarksOverlay, Q as SonicMaskReplace, j as SonicMlTracker, B as SonicObjectDetector, R as SonicPoseTracker, H as SonicSegmenter, at as configureMl, f as configureVision, ue as createMediaPipeEngine, h as createMediaPipeMpEngine, Ze as decideTrust, xt as detectionsFromMediaPipe, yt as facesFromMediaPipe, rt as getMlPolicy, d as getVisionConfig, le as handsFromMediaPipe, z as labelKey, Qe as normalizeOrigins, rn as parsePoint, dr as parseRegion, ee as plainResult, bt as posesFromMediaPipe, p as resetVisionConfig };
