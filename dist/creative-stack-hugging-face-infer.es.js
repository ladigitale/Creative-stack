import { LitElement as e, css as t, html as n } from "lit";
import { customElement as r, property as i } from "lit/decorators.js";
import { PublisherManager as a, dp as o, set as s } from "@supersoniks/concorde/core/utils/PublisherProxy";
import c from "@supersoniks/concorde/core/utils/Objects";
import { resolveStaticPublisherPath as l } from "@supersoniks/concorde/core/utils/dataProviderKey";
import { deriveStateKey as u } from "@supersoniks/concorde/core/utils/derive";
import { PublisherManager as d } from "@supersoniks/concorde/utils";
// src/addons/hugging-face-infer/hf-config.ts
function f(e) {
	return e;
}
var p = {
	load: "first-use",
	trigger: "mutation",
	debounceMs: 50,
	consentAboveMB: 30,
	allowWasmUpToMB: 50,
	timeoutMs: 6e4,
	maxItems: 2e3,
	maxChars: 2e3,
	persist: !1,
	resultsCacheBytes: 20971520
}, m = null, h = /* @__PURE__ */ new Set();
function g(e) {
	m = {
		...e,
		defaults: {
			...p,
			...e.defaults
		}
	};
	for (let e of h) e(m);
}
function _() {
	return m;
}
function v(e) {
	return h.add(e), () => h.delete(e);
}
// src/addons/hugging-face-infer/hf-worker-runtime.ts
function y(e, t) {
	let n = /* @__PURE__ */ new Map(), r = Promise.resolve(), i = (e) => t.postMessage(e), a = (e, t, n) => i({
		id: e,
		ok: !1,
		error: {
			code: t,
			message: n
		}
	}), o = (e) => {
		let t = String(e?.message ?? e).toLowerCase();
		return e?.code ? String(e.code) : t.includes("quota") ? "quota" : t.includes("failed to fetch") || t.includes("network") || t.includes("404") || t.includes("could not locate") ? "network" : "runtime";
	}, s = (e) => {
		let t = { ...e.options || {} };
		return t.revision = e.revision, t;
	}, c = async () => {
		let e = globalThis.navigator?.gpu;
		if (!e || typeof e.requestAdapter != "function") return !1;
		try {
			return !!await e.requestAdapter();
		} catch {
			return !1;
		}
	}, l = (e) => e && typeof e == "object" && typeof e.tolist == "function" && "dims" in e, u = (e) => e && typeof e == "object" && typeof e.toBlob == "function" && typeof e.width == "number" && typeof e.channels == "number", d = async (e) => {
		if (l(e)) return e.tolist();
		if (u(e)) {
			let t = await e.toBlob("image/png");
			return {
				width: e.width,
				height: e.height,
				channels: e.channels,
				blob: t
			};
		}
		if (Array.isArray(e)) return Promise.all(e.map(d));
		if (e instanceof Blob) return e;
		if (e && typeof e == "object") {
			let t = {};
			for (let n of Object.keys(e)) t[n] = await d(e[n]);
			return t;
		}
		return e;
	}, f = (e) => Array.isArray(e) && e.length === 1 && Array.isArray(e[0]) ? e[0] : e, p = async () => {
		let e = "";
		try {
			return e = URL.createObjectURL(new Blob(["export default 1;"], { type: "text/javascript" })), (await import(
				/* @vite-ignore */
				e
))?.default === 1;
		} catch {
			return !1;
		} finally {
			e && URL.revokeObjectURL(e);
		}
	}, m = /* @__PURE__ */ new Map(), h = async (t, n) => {
		let r = s(t), a = r.dtypeByDevice ?? null;
		delete r.dtypeByDevice, a && a[n] !== void 0 && (r.dtype = a[n]);
		let o = {}, c = (e) => {
			if (e.status !== "progress") return;
			o[e.file] = {
				loaded: e.loaded,
				total: e.total
			};
			let n = Object.values(o), r = n.reduce((e, t) => e + (t.loaded || 0), 0), a = n.reduce((e, t) => e + (t.total || 0), 0);
			i({
				type: "progress",
				alias: t.alias,
				progress: {
					file: e.file,
					loadedBytes: r,
					totalBytes: a,
					percent: a ? Math.round(r / a * 100) : 0
				}
			});
		};
		return e.AutoModelForMaskGeneration.from_pretrained(t.repo, {
			...r,
			device: n,
			progress_callback: c
		});
	}, g = (e) => {
		let t = m.get(e);
		if (!t) {
			let t = /* @__PURE__ */ Error(`Modèle "${e}" non chargé.`);
			throw t.code = "runtime", t;
		}
		return t;
	}, _ = (e) => /device\s*(is\s*)?lost|mapAsync|GPUBuffer|webgpu|OrtRun|out of memory|GPUValidationError/i.test(String(e?.message ?? e)), v = async (e, t) => {
		try {
			return await t(!1);
		} catch (n) {
			if (e.backend === "wasm" || !e.fallbacks?.length || !_(n)) throw n;
			let r = e.fallbacks.shift();
			try {
				await e.model?.dispose?.();
			} catch {}
			return e.model = await h(e.ref, r), e.backend = r, e.image = null, await t(!0);
		}
	}, y = async (t, n) => {
		let r = new e.RawImage(n.data, n.width, n.height, 4), i = await t.processor(r);
		t.image = {
			embeddings: await t.model.get_image_embeddings(i),
			original_sizes: i.original_sizes,
			reshaped_input_sizes: i.reshaped_input_sizes,
			width: n.width,
			height: n.height
		};
	}, b = (e, t, n, r) => {
		let i = new Float32Array(t * n), a = new Float32Array(t * n);
		for (let a = 0; a < n; a++) {
			let n = a * t, o = 0;
			for (let i = 0; i <= Math.min(r, t - 1); i++) o += e[n + i];
			for (let a = 0; a < t; a++) {
				let s = a - r - 1, c = a + r;
				c < t && a > 0 && (o += e[n + c]), s >= 0 && (o -= e[n + s]), i[n + a] = o / (Math.min(t - 1, c) - Math.max(0, a - r) + 1);
			}
		}
		for (let e = 0; e < t; e++) {
			let o = 0;
			for (let a = 0; a <= Math.min(r, n - 1); a++) o += i[a * t + e];
			for (let s = 0; s < n; s++) {
				let c = s - r - 1, l = s + r;
				l < n && s > 0 && (o += i[l * t + e]), c >= 0 && (o -= i[c * t + e]), a[s * t + e] = o / (Math.min(n - 1, l) - Math.max(0, s - r) + 1);
			}
		}
		return a;
	}, x = (e, t, n, r, i, a) => {
		let o = n * r, s = new Float32Array(o), c = new Float32Array(o);
		for (let n = 0; n < o; n++) s[n] = e[n] * t[n], c[n] = e[n] * e[n];
		let l = b(e, n, r, i), u = b(t, n, r, i), d = b(s, n, r, i), f = b(c, n, r, i), p = new Float32Array(o), m = new Float32Array(o);
		for (let e = 0; e < o; e++) {
			let t = f[e] - l[e] * l[e];
			p[e] = (d[e] - l[e] * u[e]) / (t + a), m[e] = u[e] - p[e] * l[e];
		}
		let h = b(p, n, r, i), g = b(m, n, r, i), _ = new Float32Array(o);
		for (let t = 0; t < o; t++) _[t] = h[t] * e[t] + g[t];
		return _;
	}, ee = (e) => {
		let t = e & 32768 ? -1 : 1, n = e >> 10 & 31, r = e & 1023;
		return n === 0 ? t * r * 2 ** -24 : n === 31 ? r ? NaN : t * Infinity : t * (1 + r / 1024) * 2 ** (n - 15);
	}, te = (t) => {
		if (!t || t.type !== "float16") return t;
		let n = t.data, r = new Float32Array(n.length);
		if (n instanceof Uint16Array) for (let e = 0; e < n.length; e++) r[e] = ee(n[e]);
		else for (let e = 0; e < n.length; e++) r[e] = Number(n[e]);
		return new e.Tensor("float32", r, t.dims);
	}, S = async (e, t, n, r) => {
		let i = e.processor.image_processor ?? e.processor, a = e.image, o = { ...a.embeddings }, s = Array.isArray(t) ? t : [];
		if (s.length) {
			let e = i.reshape_input_points([[s.map((e) => [e.x, e.y])]], a.original_sizes, a.reshaped_input_sizes);
			o.input_points = e, o.input_labels = i.add_input_labels([[s.map((e) => e.label === 0 ? 0 : 1)]], e);
		}
		if (n && (o.input_boxes = i.reshape_input_points([[[
			n.x0,
			n.y0,
			n.x1,
			n.y1
		]]], a.original_sizes, a.reshaped_input_sizes, !0)), !o.input_points && !o.input_boxes) return null;
		let c;
		try {
			c = await e.model(o);
		} catch (t) {
			if (!/Unexpected input data type/i.test(String(t?.message ?? t))) throw t;
			for (let e of Object.keys(a.embeddings)) a.embeddings[e] = te(a.embeddings[e]);
			c = await e.model({
				...o,
				...a.embeddings
			});
		}
		c = {
			...c,
			pred_masks: te(c.pred_masks),
			iou_scores: te(c.iou_scores)
		};
		let l = Array.from(c.iou_scores.data).map(Number);
		if (e.backend !== "wasm") {
			let e = c.pred_masks.data, t = l.some((e) => !Number.isFinite(e));
			for (let n = 0; !t && n < e.length; n += 61) Number.isFinite(Number(e[n])) || (t = !0);
			if (t) throw Error("webgpu : sortie invalide du modèle (NaN ou infini)");
		}
		let u = c.pred_masks.dims[2], d = 0;
		for (let e = 1; e < u; e++) (l[e] ?? -Infinity) > (l[d] ?? -Infinity) && (d = e);
		let f = c.pred_masks.slice(null, null, [d, d + 1]), p = (await e.processor.post_process_masks(f, a.original_sizes, a.reshaped_input_sizes, { binarize: !1 }))[0], m = p.dims[p.dims.length - 2], h = p.dims[p.dims.length - 1], g = m * h, _ = p.data, v = new Uint8Array(g);
		for (let e = 0; e < g; e++) v[e] = _[e] > 0 ? 255 : 0;
		if (r && e.raw && e.raw.width === h && e.raw.height === m) {
			let t = Math.max(2, Math.round(Math.max(h, m) / 128)), n = h, r = m, i = -1, a = -1;
			for (let e = 0; e < m; e++) for (let t = 0; t < h; t++) {
				let o = v[e * h + t];
				(t + 1 < h && v[e * h + t + 1] !== o || e + 1 < m && v[(e + 1) * h + t] !== o) && (t < n && (n = t), t > i && (i = t), e < r && (r = e), e > a && (a = e));
			}
			if (i >= 0) {
				let o = 4 * t + 2;
				n = Math.max(0, n - o), r = Math.max(0, r - o), i = Math.min(h - 1, i + o), a = Math.min(m - 1, a + o);
				let s = i - n + 1, c = a - r + 1, l = s * c, u = e.raw.data, d = new Float32Array(l), f = new Float32Array(l);
				for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) {
					let i = (e + r) * h + (t + n), a = i * 4, o = e * s + t;
					d[o] = (.299 * u[a] + .587 * u[a + 1] + .114 * u[a + 2]) / 255, f[o] = v[i] / 255;
				}
				let p = x(d, x(d, f, s, c, t, 1e-4), s, c, t, 1e-4);
				for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) {
					let i = Math.min(1, Math.max(0, (p[e * s + t] - .25) / .5));
					v[(e + r) * h + (t + n)] = Math.round(i * i * (3 - 2 * i) * 255);
				}
			}
		}
		return {
			width: h,
			height: m,
			mask: v,
			score: l[d] ?? 0,
			scores: l.slice(0, u),
			index: d
		};
	}, C = {
		async "sam-load"({ model: t, devices: n }) {
			let r = m.get(t.alias);
			if (r) return {
				backend: r.backend,
				loadMs: 0
			};
			if (!e.AutoModelForMaskGeneration || !e.AutoProcessor || !e.RawImage) {
				let e = /* @__PURE__ */ Error("Cette version de Transformers.js ne gère pas la segmentation interactive.");
				throw e.code = "unsupported", e;
			}
			let i = performance.now(), a = await e.AutoProcessor.from_pretrained(t.repo, { revision: t.revision }), s = [], l = n;
			for (let e = 0; e < l.length; e++) {
				let n = l[e];
				if (n === "webgpu" && !await c()) s.push("webgpu indisponible");
				else try {
					let r = await h(t, n);
					return m.set(t.alias, {
						model: r,
						processor: a,
						backend: n,
						image: null,
						raw: null,
						ref: t,
						fallbacks: l.slice(e + 1)
					}), {
						backend: n,
						loadMs: Math.round(performance.now() - i)
					};
				} catch (e) {
					let t = o(e);
					if (t === "network" || t === "quota") throw e;
					s.push(`${n} : ${String(e?.message ?? e)}`);
				}
			}
			let u = /* @__PURE__ */ Error(`Aucun backend utilisable (${s.join(" ; ") || "aucun autorisé"}).`);
			throw u.code = "unsupported", u;
		},
		async "sam-encode"({ alias: e, image: t }) {
			let n = g(e), r = performance.now();
			return n.raw = t, await v(n, () => y(n, t)), {
				width: t.width,
				height: t.height,
				encodeMs: Math.round(performance.now() - r),
				backend: n.backend
			};
		},
		async "sam-decode"({ alias: e, points: t, box: n, refine: r }) {
			let i = g(e);
			if (!i.image) {
				let e = /* @__PURE__ */ Error("Aucune image encodée.");
				throw e.code = "runtime", e;
			}
			let a = performance.now(), o = await v(i, async (e) => (e && i.raw && await y(i, i.raw), S(i, t, n, r !== !1)));
			return o ? {
				...o,
				decodeMs: Math.round(performance.now() - a),
				backend: i.backend
			} : null;
		},
		async "sam-dispose"({ alias: e }) {
			let t = m.get(e);
			return m.delete(e), await t?.model?.dispose?.(), !0;
		},
		async configure({ env: t }) {
			let n = e.env;
			if (n.allowLocalModels = !1, n.allowRemoteModels = !0, n.useBrowserCache = !0, n.useWasmCache = await p(), n.cacheKey = t.cacheKey, t.remoteHost && (n.remoteHost = t.remoteHost), t.remotePathTemplate && (n.remotePathTemplate = t.remotePathTemplate), t.wasmPaths && n.backends?.onnx?.wasm) {
				let e = t.wasmPaths;
				if (typeof e == "string") {
					let t = e.endsWith("/") ? e : e + "/", n = String(globalThis.navigator?.userAgent ?? ""), r = /Safari\//.test(n) && !/Chrome|Chromium|Android/.test(n), i = Number((/Version\/(\d+)/.exec(n) ?? [])[1] ?? 99), a = r && i < 26 && !globalThis.navigator?.gpu ? "" : ".asyncify";
					e = {
						mjs: `${t}ort-wasm-simd-threaded${a}.mjs`,
						wasm: `${t}ort-wasm-simd-threaded${a}.wasm`
					};
				}
				n.backends.onnx.wasm.wasmPaths = e;
			}
			if (n.backends?.onnx?.wasm) {
				let e = typeof t.numThreads == "number" && t.numThreads >= 1 ? Math.floor(t.numThreads) : void 0;
				if (e === void 0 && t.wasmPaths) {
					let n = typeof t.wasmPaths == "string" ? t.wasmPaths : t.wasmPaths.mjs, r = !0;
					try {
						r = new URL(n, globalThis.location?.href).origin !== globalThis.location?.origin;
					} catch {
						r = !0;
					}
					r && (e = 1);
				}
				e !== void 0 && (n.backends.onnx.wasm.numThreads = e);
			}
			if (t.logLevel && e.LogLevel) {
				let r = e.LogLevel[String(t.logLevel).toUpperCase()];
				r !== void 0 && (n.logLevel = r);
			}
			return { version: n.version ?? null };
		},
		async inspect({ model: t }) {
			let n = e.ModelRegistry, r = s(t), i = !1, a = null;
			try {
				i = !!await n?.is_pipeline_cached?.(t.task, t.repo, r);
			} catch {
				i = !1;
			}
			try {
				let e = await n?.get_pipeline_files?.(t.task, t.repo, r);
				if (e && n?.get_file_metadata) {
					let r = (await Promise.all(e.map((e) => n.get_file_metadata(t.repo, e, { revision: t.revision }).catch(() => null)))).map((e) => e?.size);
					r.every((e) => typeof e == "number") && (a = r.reduce((e, t) => e + t, 0));
				}
			} catch {
				a = null;
			}
			return {
				cached: i,
				totalBytes: a
			};
		},
		async load({ model: t, devices: r }) {
			let a = n.get(t.alias);
			if (a) return {
				backend: a.pipe.__backend,
				loadMs: 0
			};
			let l = performance.now(), u = {}, d = (e) => {
				if (e.status === "progress_total") i({
					type: "progress",
					alias: t.alias,
					progress: {
						loadedBytes: e.loaded,
						totalBytes: e.total,
						percent: Math.round(e.progress ?? 0)
					}
				});
				else if (e.status === "progress") {
					u[e.file] = {
						loaded: e.loaded,
						total: e.total
					};
					let n = Object.values(u), r = n.reduce((e, t) => e + (t.loaded || 0), 0), a = n.reduce((e, t) => e + (t.total || 0), 0);
					i({
						type: "progress",
						alias: t.alias,
						progress: {
							file: e.file,
							loadedBytes: r,
							totalBytes: a,
							percent: a ? Math.round(r / a * 100) : 0
						}
					});
				}
			}, f = [];
			for (let i of r) if (i === "webgpu" && !await c()) f.push("webgpu indisponible");
			else try {
				let r = await e.pipeline(t.task, t.repo, {
					...s(t),
					device: i,
					progress_callback: d
				});
				return r.__backend = i, n.set(t.alias, {
					pipe: r,
					task: t.task
				}), {
					backend: i,
					loadMs: Math.round(performance.now() - l)
				};
			} catch (e) {
				let t = o(e);
				if (t === "network" || t === "quota") throw e;
				f.push(`${i} : ${String(e?.message ?? e)}`);
			}
			let p = /* @__PURE__ */ Error(`Aucun backend utilisable (${f.join(" ; ") || "aucun autorisé"}).`);
			throw p.code = "unsupported", p;
		},
		async run({ request: e }) {
			let t = n.get(e.alias);
			if (!t) {
				let t = /* @__PURE__ */ Error(`Modèle "${e.alias}" non chargé.`);
				throw t.code = "runtime", t;
			}
			let { pipe: r } = t, i = { ...e.call || {} }, a;
			e.positional && (a = i[e.positional], delete i[e.positional]);
			let o = (t) => e.positional ? r(t, a, i) : r(t, i);
			if (e.batch) {
				let t = [];
				for (let n = 0; n < e.inputs.length; n += 32) {
					let r = e.inputs.slice(n, n + 32), i = await d(await o(r));
					t.push(...Array.isArray(i) ? i : [i]);
				}
				return t;
			}
			let s = [];
			for (let n of e.inputs) {
				let e = await d(await o(n));
				s.push(t.task === "feature-extraction" || t.task === "image-feature-extraction" ? f(e) : e);
			}
			return s;
		},
		async clear({ model: t }) {
			let r = e.ModelRegistry;
			if (t) {
				let e = n.get(t.alias);
				return n.delete(t.alias), await e?.pipe?.dispose?.(), await r?.clear_pipeline_cache?.(t.task, t.repo, s(t)), !0;
			}
			for (let e of n.values()) await e.pipe?.dispose?.();
			n.clear();
			let i = e.env.cacheKey;
			return i && typeof caches < "u" && await caches.delete(i), !0;
		}
	};
	t.addEventListener("message", (e) => {
		let t = e.data;
		t && typeof t.id == "number" && C[t.type] && (r = r.then(() => C[t.type](t)).then((e) => i({
			id: t.id,
			ok: !0,
			result: e
		}), (e) => a(t.id, o(e), String(e?.message ?? e))));
	});
}
function b(e) {
	return [
		`const hfWorkerMain = ${y.toString()};`,
		"const pending = [];",
		"const buffer = (event) => pending.push(event);",
		"self.addEventListener(\"message\", buffer);",
		"let lib;",
		"try {",
		`  lib = await import(${JSON.stringify(e)});`,
		"} catch (err) {",
		"  self.postMessage({ type: \"fatal\", message: \"Chargement de Transformers.js impossible : \" + (err && err.message || err) });",
		"  throw err;",
		"}",
		"self.removeEventListener(\"message\", buffer);",
		"hfWorkerMain(lib, {",
		"  postMessage: (message, transfer) => self.postMessage(message, transfer),",
		"  addEventListener: (type, listener) => {",
		"    self.addEventListener(type, listener);",
		"    for (const event of pending.splice(0)) listener(event);",
		"  },",
		"});"
	].join("\n");
}
// src/addons/hugging-face-infer/hf-engine.ts
var x = class extends Error {
	constructor(e, t) {
		super(t), this.code = e, this.name = "HfEngineError";
	}
}, ee = class e {
	constructor(e) {
		this.createWorker = e, this.worker = null, this.nextId = 1, this.pending = /* @__PURE__ */ new Map(), this.progressListeners = /* @__PURE__ */ new Map(), this.fatal = null;
	}
	static fromUrl(t) {
		let n = null, r = new e(() => {
			let e = b(t);
			return n = URL.createObjectURL(new Blob([e], { type: "text/javascript" })), new Worker(n, {
				type: "module",
				name: "concorde-hf"
			});
		}), i = r.dispose.bind(r);
		return r.dispose = () => {
			i(), n && URL.revokeObjectURL(n);
		}, r;
	}
	ensureWorker() {
		if (this.fatal) throw this.fatal;
		if (this.worker) return this.worker;
		let e = this.createWorker();
		return e.addEventListener("message", (e) => this.onMessage(e.data)), e.addEventListener("error", (e) => {
			this.failAll(new x("runtime", `Worker Hugging Face : ${e.message || "erreur de chargement (CSP worker-src / script-src ?)"}`));
		}), this.worker = e, e;
	}
	onMessage(e) {
		if ("type" in e) {
			e.type === "progress" ? this.progressListeners.get(e.alias)?.(e.progress) : e.type === "fatal" && this.failAll(new x("runtime", e.message));
			return;
		}
		let t = this.pending.get(e.id);
		t && (this.pending.delete(e.id), e.ok ? t.resolve(e.result) : t.reject(new x(e.error.code, e.error.message)));
	}
	failAll(e) {
		this.fatal = e;
		for (let t of this.pending.values()) t.reject(e);
		this.pending.clear();
	}
	request(e) {
		let t;
		try {
			t = this.ensureWorker();
		} catch (e) {
			return Promise.reject(e);
		}
		let n = this.nextId++;
		return new Promise((r, i) => {
			this.pending.set(n, {
				resolve: r,
				reject: i
			}), t.postMessage({
				...e,
				id: n
			});
		});
	}
	async configure(e) {
		await this.request({
			type: "configure",
			env: e
		});
	}
	inspect(e) {
		return this.request({
			type: "inspect",
			model: e
		});
	}
	async load(e, t, n) {
		this.progressListeners.set(e.alias, n);
		try {
			return await this.request({
				type: "load",
				model: e,
				devices: t
			});
		} finally {
			this.progressListeners.delete(e.alias);
		}
	}
	run(e) {
		return this.request({
			type: "run",
			request: e
		});
	}
	async clear(e) {
		await this.request({
			type: "clear",
			model: e
		});
	}
	async samLoad(e, t, n) {
		this.progressListeners.set(e.alias, n);
		try {
			return await this.request({
				type: "sam-load",
				model: e,
				devices: t
			});
		} finally {
			this.progressListeners.delete(e.alias);
		}
	}
	samEncode(e, t) {
		return this.request({
			type: "sam-encode",
			alias: e,
			image: t
		});
	}
	samDecode(e, t, n, r = !0) {
		return this.request({
			type: "sam-decode",
			alias: e,
			points: t,
			box: n,
			refine: r
		});
	}
	async samDispose(e) {
		await this.request({
			type: "sam-dispose",
			alias: e
		});
	}
	dispose() {
		this.failAll(new x("runtime", "Moteur arrêté.")), this.worker?.terminate(), this.worker = null;
	}
}, te = "concorde-hf-consent:", S = 1048576;
function C() {
	try {
		return typeof localStorage < "u" ? localStorage : null;
	} catch {
		return null;
	}
}
function w() {
	let e = globalThis.navigator?.connection;
	return e ? e.saveData === !0 || e.effectiveType === "slow-2g" || e.effectiveType === "2g" : !1;
}
var T = class extends Error {
	constructor(e, t) {
		super(t), this.code = e, this.name = "HfError";
	}
}, E = class {
	constructor(e) {
		this.config = e, this.entries = /* @__PURE__ */ new Map(), this.engine = null, this.configured = null;
	}
	get resolvedConfig() {
		return this.config;
	}
	getEngine() {
		if (this.engine) return this.engine;
		let e = this.config.runtime;
		return this.engine = e.source === "engine" ? e.engine : e.source === "worker" ? new ee(e.createWorker) : ee.fromUrl(e.url), this.engine;
	}
	async ready() {
		let e = this.getEngine();
		if (!this.configured) {
			let t = this.config.runtime, n = t.source === "engine" ? void 0 : t.wasmPaths ?? (t.source === "cdn" ? new URL(".", t.url).href : void 0);
			this.configured = e.configure({
				cacheKey: `concorde-hf-${t.version}`,
				remoteHost: this.config.remoteHost,
				remotePathTemplate: this.config.remotePathTemplate,
				wasmPaths: n,
				numThreads: t.source === "engine" ? void 0 : t.numThreads,
				logLevel: this.config.logLevel
			});
		}
		return await this.configured, e;
	}
	dispose() {
		this.engine?.dispose(), this.engine = null, this.configured = null, this.entries.clear();
	}
	hasModel(e) {
		return Object.prototype.hasOwnProperty.call(this.config.models, e);
	}
	model(e) {
		if (!this.hasModel(e)) {
			let t = Object.keys(this.config.models);
			throw new T("not-allowed", `[sonic-hugging-face-infer] modèle "${e}" hors liste blanche` + (t.length ? ` (disponibles : ${t.join(", ")}).` : "."));
		}
		let t = this.config.models[e];
		return {
			alias: e,
			task: t.task,
			repo: t.repo,
			revision: t.revision,
			options: t.options ?? {},
			devices: t.devices ?? ["webgpu", "wasm"],
			engine: t.engine ?? "pipeline",
			sizeBytes: t.sizeBytes,
			label: t.label,
			description: t.description,
			defaults: t.defaults
		};
	}
	entry(e) {
		let t = this.entries.get(e);
		return t || (t = {
			state: {
				phase: "idle",
				size: null
			},
			listeners: /* @__PURE__ */ new Set()
		}, this.entries.set(e, t)), t;
	}
	state(e) {
		return this.entry(e).state;
	}
	subscribe(e, t) {
		let n = this.entry(e);
		return n.listeners.add(t), t(n.state), () => n.listeners.delete(t);
	}
	update(e, t) {
		let n = this.entry(e);
		n.state = {
			...n.state,
			...t
		};
		for (let e of n.listeners) e(n.state);
	}
	inspect(e) {
		let t = this.entry(e);
		if (!t.inspect) {
			let n = this.model(e);
			t.inspect = (async () => {
				this.update(e, { phase: "checking" });
				let t = n.sizeBytes ?? null, r = !1;
				try {
					let e = await (await this.ready()).inspect(n);
					t = e.totalBytes ?? t, r = e.cached;
				} catch {}
				let i = {
					totalBytes: t,
					fromCache: r
				};
				return this.update(e, {
					size: i,
					phase: "idle"
				}), i;
			})();
		}
		return t.inspect;
	}
	consentKey(e) {
		return `${te}${e}@${this.model(e).revision}`;
	}
	storedConsent(e) {
		let t = C()?.getItem(this.consentKey(e));
		return t === "accepted" || t === "declined" ? t : null;
	}
	accept(e) {
		try {
			C()?.setItem(this.consentKey(e), "accepted");
		} catch {}
		let t = this.entry(e);
		t.consent?.resolve(!0), t.consent = void 0, t.state.phase === "declined" && this.update(e, { phase: "idle" });
	}
	decline(e) {
		try {
			C()?.setItem(this.consentKey(e), "declined");
		} catch {}
		let t = this.entry(e);
		t.consent?.resolve(!1), t.consent = void 0, this.update(e, { phase: "declined" });
	}
	revokeConsent(e) {
		try {
			C()?.removeItem(this.consentKey(e));
		} catch {}
		this.entry(e).state.phase === "declined" && this.update(e, { phase: "idle" });
	}
	askConsent(e) {
		let t = this.storedConsent(e);
		if (t) return Promise.resolve(t === "accepted");
		let n = this.entry(e);
		if (!n.consent) {
			let e;
			n.consent = {
				promise: new Promise((t) => e = t),
				resolve: e
			};
		}
		return this.update(e, { phase: "awaiting-consent" }), n.consent.promise;
	}
	ensureLoaded(e, t) {
		let n = this.entry(e);
		if (n.state.phase === "ready") return Promise.resolve();
		if (n.loading) return n.loading;
		let r = this.load(e, t).finally(() => {
			this.entry(e).loading === r && (n.loading = void 0);
		});
		return n.loading = r, r;
	}
	async load(e, t) {
		let n = this.model(e), r = this.config.defaults, i = await this.inspect(e), a = i?.fromCache === !0, o = i?.totalBytes ?? null;
		if (!a && t !== "manual") {
			let n = this.storedConsent(e);
			if (n === "declined" || this.entry(e).state.phase === "declined") throw this.update(e, { phase: "declined" }), new T("declined", "Chargement du modèle refusé par l'utilisateur.");
			let i = o !== null && o > r.consentAboveMB * S;
			if ((t === "consent" || i || w()) && n !== "accepted" && !await this.askConsent(e)) throw this.update(e, { phase: "declined" }), new T("declined", "Chargement du modèle refusé par l'utilisateur.");
		}
		let s = o ?? n.sizeBytes ?? null, c = n.devices.filter((e) => e !== "wasm" || s === null || s <= r.allowWasmUpToMB * S);
		if (!c.length) throw this.update(e, {
			phase: "unsupported",
			error: {
				code: "unsupported",
				message: "Aucune exécution autorisée pour ce modèle."
			}
		}), new T("unsupported", "Aucune exécution autorisée pour ce modèle.");
		if (!a && o) {
			let t = await globalThis.navigator?.storage?.estimate?.().catch(() => null);
			if (t?.quota !== void 0) {
				let n = t.quota - (t.usage ?? 0);
				if (n < o * 1.2) {
					let t = `Espace de stockage insuffisant (${Math.round(n / S)} Mo libres, ${Math.round(o / S)} Mo nécessaires).`;
					throw this.update(e, {
						phase: "error",
						error: {
							code: "quota",
							message: t
						}
					}), new T("quota", t);
				}
			}
		}
		this.update(e, {
			phase: a ? "loading" : "downloading",
			error: void 0,
			progress: void 0
		});
		try {
			let t = await this.ready(), i = (t) => this.update(e, {
				phase: "downloading",
				progress: t
			}), o = {
				alias: n.alias,
				task: n.task,
				repo: n.repo,
				revision: n.revision,
				options: n.options
			}, l;
			if (n.engine === "sam") {
				if (!t.samLoad) throw new x("unsupported", "Ce moteur ne gère pas la segmentation interactive.");
				l = await t.samLoad(o, c, i);
			} else l = await t.load(n, c, i);
			let u;
			r.persist && !a && (u = await globalThis.navigator?.storage?.persist?.().catch(() => !1)), this.update(e, {
				phase: "ready",
				backend: l.backend,
				loadMs: l.loadMs,
				persisted: u,
				size: {
					totalBytes: s,
					fromCache: a
				}
			});
		} catch (t) {
			let n = t instanceof x ? t.code : "runtime", r = t instanceof Error ? t.message : String(t);
			throw this.update(e, {
				phase: n === "unsupported" ? "unsupported" : "error",
				error: {
					code: n,
					message: r
				}
			}), new T(n, r);
		}
	}
	async run(e, t) {
		let n = await this.ready(), r, i = new Promise((e, n) => {
			r = setTimeout(() => n(new T("timeout", `Calcul trop long (> ${t} ms), abandonné.`)), t);
		});
		try {
			return await Promise.race([n.run(e), i]);
		} catch (e) {
			throw e instanceof T ? e : e instanceof x ? new T(e.code, e.message) : new T("runtime", e instanceof Error ? e.message : String(e));
		} finally {
			clearTimeout(r);
		}
	}
	async samCall(e, t, n) {
		if (this.model(e).engine !== "sam") throw new T("not-allowed", `Le modèle "${e}" n'est pas un modèle de segmentation interactive.`);
		if (this.state(e).phase !== "ready") throw new T("runtime", `Modèle "${e}" non chargé.`);
		let r = await this.ready(), i, a = new Promise((e, n) => {
			i = setTimeout(() => n(new T("timeout", `Calcul trop long (> ${t} ms), abandonné.`)), t);
		});
		try {
			let e = n(r);
			if (!e) throw new T("unsupported", "Ce moteur ne gère pas la segmentation interactive.");
			return await Promise.race([e, a]);
		} catch (e) {
			throw e instanceof T ? e : e instanceof x ? new T(e.code, e.message) : new T("runtime", e instanceof Error ? e.message : String(e));
		} finally {
			clearTimeout(i);
		}
	}
	samEncode(e, t, n) {
		return this.samCall(e, n, (n) => n.samEncode?.(e, t));
	}
	samDecode(e, t, n, r, i = !0) {
		return this.samCall(e, r, (r) => r.samDecode?.(e, t, n, i));
	}
	async samRelease(e) {
		if (!this.hasModel(e) || this.model(e).engine !== "sam") return;
		let t = this.entry(e);
		if (t.state.phase === "ready") {
			try {
				await this.engine?.samDispose?.(e);
			} catch {}
			t.loading = void 0, this.update(e, {
				phase: "idle",
				progress: void 0,
				backend: void 0,
				error: void 0
			});
		}
	}
	async clearModel(e) {
		let t = this.model(e);
		await (await this.ready()).clear(t);
		let n = this.entry(e);
		n.inspect = void 0, this.update(e, {
			phase: "idle",
			size: null,
			backend: void 0,
			progress: void 0
		});
	}
	async clearAll() {
		await (await this.ready()).clear();
		for (let e of this.entries.keys()) this.entry(e).inspect = void 0, this.update(e, {
			phase: "idle",
			size: null,
			backend: void 0,
			progress: void 0
		});
	}
}, D = null;
v((e) => {
	D?.dispose(), D = new E(e);
});
function O() {
	if (!D) {
		let e = _();
		e && (D = new E(e));
	}
	return D;
}
// src/shared/audio/dp.ts
function k(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var A = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function j(e, t) {
	let n = o(e), r = null, i = !1, a = (e) => {
		let n = k(e);
		r = A(n), t(n);
	}, s = () => {
		if (i || typeof n.get != "function") return;
		let e = k(n.get()), a = A(e);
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
// src/addons/hugging-face-infer/hf-cache.ts
var ne = "concorde-hf-results", M = "results", re = 64;
async function N(e) {
	let t = globalThis.crypto?.subtle;
	if (t) {
		let n = await t.digest("SHA-256", e);
		return [...new Uint8Array(n)].map((e) => e.toString(16).padStart(2, "0")).join("");
	}
	let n = 2166136261, r = 16777619;
	for (let t = 0; t < e.length; t++) n = Math.imul(n ^ e[t], 16777619) >>> 0, r = Math.imul(r ^ e[e.length - 1 - t], 2166136261) >>> 0;
	return `fnv-${n.toString(16)}${r.toString(16)}-${e.length}`;
}
async function P(e) {
	if (e instanceof Blob) return {
		$blob: await N(new Uint8Array(await e.arrayBuffer())),
		type: e.type
	};
	if (ArrayBuffer.isView(e)) return {
		$typed: e.constructor.name,
		hash: await N(new Uint8Array(e.buffer, e.byteOffset, e.byteLength))
	};
	if (Array.isArray(e)) return Promise.all(e.map(P));
	if (e && typeof e == "object") {
		let t = {};
		for (let n of Object.keys(e).sort()) t[n] = await P(e[n]);
		return t;
	}
	return e;
}
async function ie(e) {
	let t = JSON.stringify(await P(e));
	return N(new TextEncoder().encode(t));
}
function F(e) {
	return e instanceof Blob ? !0 : Array.isArray(e) ? e.some(F) : e && typeof e == "object" ? Object.values(e).some(F) : !1;
}
var I = /* @__PURE__ */ new Map();
function L(e, t) {
	for (I.delete(e), I.set(e, t); I.size > re;) {
		let e = I.keys().next().value;
		if (e === void 0) break;
		I.delete(e);
	}
}
var R = null;
function z() {
	return R || (R = new Promise((e) => {
		try {
			if (typeof indexedDB > "u") return e(null);
			let t = indexedDB.open(ne, 1);
			t.onupgradeneeded = () => {
				t.result.createObjectStore(M, { keyPath: "key" }).createIndex("at", "at");
			}, t.onsuccess = () => e(t.result), t.onerror = () => e(null), t.onblocked = () => e(null);
		} catch {
			e(null);
		}
	}), R);
}
function B(e, t, n) {
	return new Promise((r) => {
		try {
			let i = e.transaction(M, t), a = n(i.objectStore(M));
			i.oncomplete = () => r(a ? a.result : void 0), i.onerror = () => r(void 0), i.onabort = () => r(void 0);
		} catch {
			r(void 0);
		}
	});
}
async function ae(e, t, n) {
	if (I.has(e)) {
		let t = I.get(e);
		return L(e, t), {
			hit: !0,
			value: t
		};
	}
	if (!t) return { hit: !1 };
	let r = await z();
	if (!r) return { hit: !1 };
	let i = await B(r, "readonly", (t) => t.get(e));
	return !i || n && Date.now() - i.at > n ? { hit: !1 } : (L(e, i.value), B(r, "readwrite", (e) => e.put({
		...i,
		at: Date.now()
	})), {
		hit: !0,
		value: i.value
	});
}
async function oe(e, t, n, r) {
	if (L(e, t), !n || F(t)) return;
	let i = await z();
	if (!i) return;
	let a = 0;
	try {
		a = JSON.stringify(t).length;
	} catch {
		return;
	}
	a > r || (await B(i, "readwrite", (n) => n.put({
		key: e,
		value: t,
		bytes: a,
		at: Date.now()
	})), await se(i, r));
}
async function se(e, t) {
	let n = await B(e, "readonly", (e) => e.getAll()) ?? [], r = n.reduce((e, t) => e + t.bytes, 0);
	if (r <= t) return;
	n.sort((e, t) => e.at - t.at);
	let i = [];
	for (let e of n) {
		if (r <= t) break;
		i.push(e.key), r -= e.bytes;
	}
	await B(e, "readwrite", (e) => {
		for (let t of i) e.delete(t);
	});
}
async function V() {
	I.clear();
	let e = await z();
	e && await B(e, "readwrite", (e) => e.clear());
}
// src/addons/hugging-face-infer/hf-input.ts
function H(e) {
	return e === null ? "null" : Array.isArray(e) ? "array" : e instanceof Blob ? "Blob" : ArrayBuffer.isView(e) ? e.constructor.name : typeof e;
}
function ce(e) {
	if (e == null || e === "") return null;
	if (typeof e == "function") return (t) => {
		let n = e(t);
		return typeof n == "string" ? n : null;
	};
	let t = (typeof e == "string" ? e.split("+") : [...e]).map((e) => e.trim()).filter(Boolean).map((e) => e.split("."));
	if (!t.length) return null;
	let n = (e, t) => {
		if (e == null) return [];
		if (!t.length) return typeof e == "string" ? e.trim() ? [e.trim()] : [] : typeof e == "number" ? [String(e)] : Array.isArray(e) ? e.flatMap((e) => n(e, [])) : [];
		if (Array.isArray(e)) return e.flatMap((e) => n(e, t));
		if (typeof e != "object") return [];
		let [r, ...i] = t;
		return n(e[r], i);
	};
	return (e) => {
		let r = t.map((t) => n(e, t).join(", ")).filter((e) => e.length > 0);
		return r.length ? r.join(" — ") : null;
	};
}
function le(e) {
	return e == null ? !0 : typeof e == "string" ? e.trim().length === 0 : Array.isArray(e) ? e.length === 0 : typeof e == "object" && !(e instanceof Blob) && !ArrayBuffer.isView(e) && Object.keys(e).length === 0;
}
function ue(e, t, n) {
	switch (t.kind) {
		case "text": {
			let r = null;
			if (typeof e == "string") r = e.trim();
			else if (e && typeof e == "object" && !Array.isArray(e)) {
				if (!n) return {
					ok: !1,
					reason: "objet reçu sans `options.text` pour en extraire le texte"
				};
				r = n(e);
			} else return {
				ok: !1,
				reason: `texte attendu, reçu ${H(e)}`
			};
			return r ? r.length > t.maxChars ? {
				ok: !0,
				payload: r.slice(0, t.maxChars),
				truncated: !0
			} : {
				ok: !0,
				payload: r,
				truncated: !1
			} : {
				ok: !1,
				reason: "texte vide"
			};
		}
		case "image": return typeof e == "string" && e.trim() ? {
			ok: !0,
			payload: e.trim(),
			truncated: !1
		} : e instanceof Blob ? {
			ok: !0,
			payload: e,
			truncated: !1
		} : {
			ok: !1,
			reason: `image attendue (URL, data URL ou Blob), reçu ${H(e)}`
		};
		case "audio": return e instanceof Float32Array || e instanceof Float64Array ? {
			ok: !0,
			payload: e,
			truncated: !1
		} : typeof e == "string" && e.trim() ? {
			ok: !0,
			payload: e.trim(),
			truncated: !1
		} : {
			ok: !1,
			reason: `audio attendu (Float32Array, Float64Array ou URL), reçu ${H(e)}`
		};
	}
}
function de(e, t) {
	if (le(e)) return { kind: "empty" };
	let n = ce(t.text), r = Array.isArray(e), i = r ? e : [e];
	if (i.length > t.maxItems) return {
		kind: "invalid",
		code: "too-large",
		message: `Entrée trop grosse : ${i.length} éléments (maximum ${t.maxItems}).`
	};
	let a = [], o = [], s = [], c = 0;
	if (i.forEach((e, i) => {
		let l = ue(e, t, n);
		l.ok ? (a.push(l.payload), o.push(i), l.truncated && c++) : s.push(r ? `[${i}] ${l.reason}` : l.reason);
	}), !a.length) return {
		kind: "invalid",
		code: "invalid-input",
		message: `Entrée invalide : ${s.slice(0, 3).join(" ; ")}${s.length > 3 ? ` (+${s.length - 3})` : ""}.`
	};
	let l = [];
	return c && l.push(`${c} texte(s) tronqué(s) à ${t.maxChars} caractères.`), s.length && l.push(`${s.length} élément(s) ignoré(s) : ${s.slice(0, 3).join(" ; ")}.`), {
		kind: "ok",
		many: r,
		length: i.length,
		payloads: a,
		positions: o,
		skipped: i.length - a.length,
		truncated: c,
		warnings: l
	};
}
function fe(e, t) {
	let n = Array(e.length).fill(null);
	return e.positions.forEach((e, r) => {
		n[e] = t[r] ?? null;
	}), n;
}
// src/addons/hugging-face-infer/hf-schema.ts
function pe(e) {
	return e;
}
var U = { type: "boolean" }, W = (e, t) => ({
	type: "number",
	minimum: e,
	maximum: t
}), G = (e, t) => ({
	type: "number",
	integer: !0,
	minimum: e,
	maximum: t
}), K = (e = 500) => ({
	type: "string",
	maxLength: e
}), q = (e = 256) => ({
	type: "array",
	items: G(0),
	maxItems: e
}), me = (e = 64) => ({
	type: "array",
	items: q(),
	maxItems: e
}), he = {
	type: "array",
	items: K(200),
	maxItems: 50
}, ge = { anyOf: [K(200), he] }, _e = { anyOf: [G(1, 50), { type: "null" }] }, ve = {
	max_length: G(1, 1024),
	max_new_tokens: G(1, 1024),
	min_length: G(0, 1024),
	min_new_tokens: G(0, 1024),
	early_stopping: { anyOf: [U, { enum: ["never"] }] },
	max_time: W(0, 120),
	do_sample: U,
	num_beams: G(1, 8),
	num_beam_groups: G(1, 8),
	penalty_alpha: W(0, 1),
	use_cache: U,
	temperature: W(0, 5),
	top_k: G(0, 200),
	top_p: W(0, 1),
	typical_p: W(0, 1),
	epsilon_cutoff: W(0, 1),
	eta_cutoff: W(0, 1),
	diversity_penalty: W(0, 10),
	repetition_penalty: W(0, 10),
	encoder_repetition_penalty: W(0, 10),
	length_penalty: W(-10, 10),
	no_repeat_ngram_size: G(0, 32),
	bad_words_ids: me(),
	force_words_ids: { anyOf: [me(), {
		type: "array",
		items: me(),
		maxItems: 64
	}] },
	renormalize_logits: U,
	forced_bos_token_id: G(0),
	forced_eos_token_id: { anyOf: [G(0), q()] },
	remove_invalid_values: U,
	exponential_decay_length_penalty: {
		type: "tuple",
		prefixItems: [G(0), W()]
	},
	suppress_tokens: q(),
	begin_suppress_tokens: q(),
	forced_decoder_ids: {
		type: "array",
		items: {
			type: "tuple",
			prefixItems: [G(0), G(0)]
		},
		maxItems: 64
	},
	guidance_scale: W(0, 50),
	num_return_sequences: G(1, 8),
	output_attentions: U,
	output_hidden_states: U,
	output_scores: U,
	return_dict_in_generate: U,
	pad_token_id: G(0),
	bos_token_id: G(0),
	eos_token_id: { anyOf: [G(0), q()] },
	encoder_no_repeat_ngram_size: G(0, 32),
	decoder_start_token_id: G(0)
}, ye = pe({
	"feature-extraction": {
		pooling: { enum: [
			"none",
			"mean",
			"cls",
			"first_token",
			"eos",
			"last_token"
		] },
		normalize: U,
		quantize: U,
		precision: { enum: ["binary", "ubinary"] }
	},
	"text-classification": { top_k: _e },
	"zero-shot-classification": {
		candidate_labels: ge,
		hypothesis_template: K(300),
		multi_label: U
	},
	translation: ve,
	"token-classification": {
		ignore_labels: {
			type: "array",
			items: K(100),
			maxItems: 50
		},
		aggregation_strategy: { enum: ["none", "simple"] }
	},
	"fill-mask": { top_k: G(1, 50) },
	"question-answering": {
		context: { anyOf: [K(2e4), {
			type: "array",
			items: K(2e4),
			maxItems: 20
		}] },
		top_k: G(1, 20)
	},
	"image-classification": { top_k: _e },
	"zero-shot-image-classification": {
		candidate_labels: he,
		hypothesis_template: K(300)
	},
	"object-detection": {
		threshold: W(0, 1),
		percentage: U
	},
	"zero-shot-object-detection": {
		candidate_labels: he,
		threshold: W(0, 1),
		top_k: G(1, 100),
		percentage: U
	},
	"image-feature-extraction": { pool: U },
	"image-segmentation": {
		threshold: W(0, 1),
		mask_threshold: W(0, 1),
		overlap_mask_area_threshold: W(0, 1),
		subtask: { anyOf: [K(50), { type: "null" }] },
		label_ids_to_fuse: q(),
		target_sizes: me()
	},
	"depth-estimation": {},
	"background-removal": {},
	"image-to-text": ve,
	"audio-classification": { top_k: G(1, 50) },
	"automatic-speech-recognition": {
		...ve,
		return_timestamps: { anyOf: [U, { enum: ["word"] }] },
		chunk_length_s: W(0, 60),
		stride_length_s: W(0, 30),
		force_full_sequences: U,
		language: K(40),
		task: { enum: ["transcribe", "translate"] },
		num_frames: G(0)
	}
}), be = class extends Error {
	constructor(e) {
		super(e), this.name = "HfOptionsError";
	}
};
function xe(e) {
	return e === null ? "null" : Array.isArray(e) ? "array" : typeof e;
}
function Se(e, t, n) {
	if ("anyOf" in e) {
		let r = e.anyOf.map((e) => Se(e, t, n));
		return r.some((e) => e === null) ? null : r[0];
	}
	if ("enum" in e) return e.enum.includes(t) ? null : `${n} : valeur ${JSON.stringify(t)} non autorisée (attendu : ${e.enum.map((e) => JSON.stringify(e)).join(" | ")}).`;
	switch (e.type) {
		case "boolean": return typeof t == "boolean" ? null : `${n} : booléen attendu, reçu ${xe(t)}.`;
		case "null": return t === null ? null : `${n} : null attendu.`;
		case "string": return typeof t == "string" ? e.maxLength !== void 0 && t.length > e.maxLength ? `${n} : texte trop long (${t.length} > ${e.maxLength}).` : null : `${n} : texte attendu, reçu ${xe(t)}.`;
		case "number": return typeof t != "number" || !Number.isFinite(t) ? `${n} : nombre attendu, reçu ${xe(t)}.` : e.integer && !Number.isInteger(t) ? `${n} : entier attendu.` : e.minimum !== void 0 && t < e.minimum ? `${n} : minimum ${e.minimum}.` : e.maximum !== void 0 && t > e.maximum ? `${n} : maximum ${e.maximum}.` : null;
		case "array":
			if (!Array.isArray(t)) return `${n} : liste attendue, reçu ${xe(t)}.`;
			if (e.maxItems !== void 0 && t.length > e.maxItems) return `${n} : trop d'éléments (${t.length} > ${e.maxItems}).`;
			for (let r = 0; r < t.length; r++) {
				let i = Se(e.items, t[r], `${n}[${r}]`);
				if (i) return i;
			}
			return null;
		case "tuple":
			if (!Array.isArray(t) || t.length !== e.prefixItems.length) return `${n} : liste de ${e.prefixItems.length} éléments attendue.`;
			for (let r = 0; r < t.length; r++) {
				let i = Se(e.prefixItems[r], t[r], `${n}[${r}]`);
				if (i) return i;
			}
			return null;
	}
}
function Ce(e, t) {
	if (t == null) return {};
	if (typeof t != "object" || Array.isArray(t)) throw new be(`[sonic-hugging-face-infer] options.call : objet attendu, reçu ${xe(t)}.`);
	let n = ye[e];
	for (let [r, i] of Object.entries(t)) {
		let t = n[r];
		if (!t) {
			let t = Object.keys(n);
			throw new be(`[sonic-hugging-face-infer] option "${r}" inconnue pour la tâche "${e}"` + (t.length ? ` (autorisées : ${t.join(", ")}).` : " (aucune option)."));
		}
		if (i === void 0) continue;
		let a = Se(t, i, `options.call.${r}`);
		if (a) throw new be(`[sonic-hugging-face-infer] ${a}`);
	}
	return t;
}
function we(e) {
	let t = (e) => {
		if ("anyOf" in e) return { anyOf: e.anyOf.map(t) };
		if ("enum" in e) return { enum: [...e.enum] };
		switch (e.type) {
			case "number": {
				let t = { type: e.integer ? "integer" : "number" };
				return e.minimum !== void 0 && (t.minimum = e.minimum), e.maximum !== void 0 && (t.maximum = e.maximum), t;
			}
			case "string": return e.maxLength === void 0 ? { type: "string" } : {
				type: "string",
				maxLength: e.maxLength
			};
			case "array": return e.maxItems === void 0 ? {
				type: "array",
				items: t(e.items)
			} : {
				type: "array",
				items: t(e.items),
				maxItems: e.maxItems
			};
			case "tuple": return {
				type: "array",
				prefixItems: e.prefixItems.map(t),
				minItems: e.prefixItems.length,
				maxItems: e.prefixItems.length
			};
			default: return { type: e.type };
		}
	}, n = ye[e];
	return {
		$schema: "https://json-schema.org/draft/2020-12/schema",
		type: "object",
		additionalProperties: !1,
		properties: Object.fromEntries(Object.entries(n).map(([e, n]) => [e, t(n)]))
	};
}
// src/shared/mediaRef.ts
function Te(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return t.blob instanceof Blob && (typeof t.width == "number" || typeof t.height == "number" || typeof t.channels == "number" || typeof t.url == "string" || typeof t.blobUrl == "string");
}
function Ee(e) {
	return typeof e == "string" && e.trim() || null;
}
function De(e) {
	if (e == null || e === "") return null;
	if (typeof e == "string") return Ee(e);
	if (typeof e != "object") return null;
	let t = e;
	return Ee(t.url) ?? Ee(t.blobUrl);
}
function Oe(e, t) {
	if (Array.isArray(e)) {
		for (let n = 0; n < e.length; n++) e[n] = Oe(e[n], t);
		return e;
	}
	if (!e || typeof e != "object") return e;
	let n = e;
	if (Te(n)) {
		if (De(n)) return e;
		let r = URL.createObjectURL(n.blob);
		return t.push(r), n.url = r, e;
	}
	for (let e of Object.keys(n)) n[e] = Oe(n[e], t);
	return e;
}
function ke(e) {
	for (let t of e) try {
		URL.revokeObjectURL(t);
	} catch {}
}
// src/addons/hugging-face-infer/types.ts
var Ae = [
	"feature-extraction",
	"text-classification",
	"zero-shot-classification",
	"translation",
	"token-classification",
	"fill-mask",
	"question-answering",
	"image-classification",
	"zero-shot-image-classification",
	"object-detection",
	"zero-shot-object-detection",
	"image-feature-extraction",
	"image-segmentation",
	"depth-estimation",
	"background-removal",
	"image-to-text",
	"audio-classification",
	"automatic-speech-recognition"
], je = {
	"zero-shot-classification": "candidate_labels",
	"zero-shot-image-classification": "candidate_labels",
	"zero-shot-object-detection": "candidate_labels",
	"question-answering": "context"
}, Me = {
	"feature-extraction": "text",
	"text-classification": "text",
	"zero-shot-classification": "text",
	translation: "text",
	"token-classification": "text",
	"fill-mask": "text",
	"question-answering": "text",
	"image-classification": "image",
	"zero-shot-image-classification": "image",
	"object-detection": "image",
	"zero-shot-object-detection": "image",
	"image-feature-extraction": "image",
	"image-segmentation": "image",
	"depth-estimation": "image",
	"background-removal": "image",
	"image-to-text": "image",
	"audio-classification": "audio",
	"automatic-speech-recognition": "audio"
};
// src/shared/dp-path.ts
function Ne(e) {
	return e.includes(".") ? o(e) : d.get(e);
}
// src/addons/hugging-face-infer/hf-controller.ts
var Pe = 1048576, Fe = 5e3, Ie = 1500;
function J(e) {
	let t = e.split("."), n = t.shift(), r = a.get(n);
	return t.length && (r = c.traverse(r, t)), r;
}
function Le(e) {
	return e === !0 || e === 1 || e === "accepted" || e === "true" || e === "1" || e === "on";
}
var Re = {
	checking: "loading",
	"awaiting-consent": "awaiting-consent",
	declined: "declined",
	downloading: "downloading",
	loading: "loading",
	ready: "ready",
	error: "error",
	unsupported: "unsupported",
	idle: "idle"
};
function ze(e, t) {
	switch (e) {
		case "downloading":
		case "loading":
		case "running": return {
			status: "loading",
			error: null
		};
		case "done": return {
			status: t == null || Array.isArray(t) && t.length === 0 ? "empty" : "ready",
			error: null
		};
		case "error":
		case "invalid-input": return {
			status: "error",
			error: null
		};
		default: return {
			status: "empty",
			error: null
		};
	}
}
function Be(e, t) {
	let n = t ?? O();
	if (!n) throw new T("not-allowed", "[sonic-hugging-face-infer] configureHuggingFace() n'a pas été appelé.");
	let r = n.model(e.model), i = r.task, a = n.resolvedConfig.defaults, o = e.load ?? a.load, s = e.trigger ?? a.trigger, c = e.debounceMs ?? a.debounceMs, d = e.emptyValue ?? null, f = e.onInvalid ?? "keep", p = (t, n) => t === void 0 ? n : e.untrusted ? Math.min(t, n) : t, m = p(e.maxItems, a.maxItems), h = p(e.maxChars, a.maxChars), g = p(e.timeoutMs, a.timeoutMs), _ = e.persistResults ?? !1, v = n.resolvedConfig.runtime.version, y = l(e.input), b = l(e.output);
	if (y === b || b.startsWith(y + ".") || y.startsWith(b + ".")) throw Error(`[sonic-hugging-face-infer] la sortie "${b}" chevauche l'entrée "${y}".`);
	let x = e.status ? l(e.status) : null, ee = J(b), te = Ne(u(b)), S = x ? J(x) : null, C = null, w = { ...r.defaults ?? {} };
	try {
		let t = e.untrusted ? Ce(i, e.call) : e.call ?? {};
		w = {
			...w,
			...t
		};
	} catch (e) {
		C = e instanceof Error ? e.message : String(e);
	}
	let E = je[i], D = i === "feature-extraction" && !!w.pooling && w.pooling !== "none", k = "idle", A = n.state(e.model), j, ne, M, re, N = !1, P, F = [], I = 0, L = !1, R = null, z = !1, B = !1, se = () => {
		switch (k) {
			case "empty": return "empty";
			case "invalid-input": return "invalid-input";
			case "running": return "running";
			case "done": return "done";
			case "error": return "error";
			default: return Re[A.phase] ?? "idle";
		}
	}, V = () => {
		if (L) return;
		let e = se();
		if (te.set(ze(e, P)), !S) return;
		let t = ![
			"done",
			"running",
			"empty",
			"invalid-input"
		].includes(e) && A.error ? A.error : void 0, n = {
			state: e,
			status: e,
			model: {
				alias: r.alias,
				task: i,
				repo: r.repo,
				revision: r.revision,
				label: r.label,
				description: r.description
			},
			size: {
				totalBytes: A.size?.totalBytes ?? null,
				totalMB: A.size?.totalBytes == null ? null : Math.round(A.size.totalBytes / Pe),
				fromCache: A.size?.fromCache ?? !1
			},
			progress: A.progress,
			backend: A.backend,
			persisted: A.persisted,
			skipped: M,
			warnings: re,
			timings: {
				loadMs: A.loadMs,
				lastRunMs: ne
			},
			fromResultsCache: N,
			error: j ?? t
		};
		S.set(JSON.parse(JSON.stringify(n)));
	}, H = (e) => {
		ke(F), F = [];
		let t = Oe(e, F);
		P = t, ee.set(t);
	}, ce = async (t) => {
		B = !0, await n.ensureLoaded(e.model, t);
	}, le = async (t) => {
		if (C) return k = "error", j = {
			code: "invalid-input",
			message: C
		}, V(), null;
		let n = de(J(y).get(), {
			kind: Me[i],
			text: e.text,
			maxItems: m,
			maxChars: h
		});
		if (n.kind === "empty") return k = "empty", M = void 0, re = void 0, H(d), V(), null;
		if (n.kind === "invalid") return k = "invalid-input", j = {
			code: n.code,
			message: n.message
		}, f === "clear" && H(d), V(), null;
		if (E && (w[E] === void 0 || w[E] === "")) return k = "invalid-input", j = {
			code: "invalid-input",
			message: `options.call.${E} est requis pour la tâche "${i}".`
		}, V(), null;
		M = n.skipped || void 0, re = n.warnings.length ? n.warnings : void 0;
		let a = await ie({
			payloads: n.payloads,
			positions: n.positions,
			length: n.length,
			many: n.many,
			alias: r.alias,
			repo: r.repo,
			revision: r.revision,
			options: r.options,
			runtime: v,
			call: w
		});
		if (t !== I || L) return null;
		let s = await ae(a, _, e.resultsTtlMs);
		return t !== I || L ? null : s.hit ? (k = "done", N = !0, H(s.value), V(), null) : o === "manual" && A.phase !== "ready" ? (k = "waiting-model", z = !0, V(), null) : {
			input: n,
			key: a
		};
	}, ue = async (e, t, i) => {
		k = "waiting-model", V();
		try {
			await ce(o);
		} catch (t) {
			if (e !== I || L) return;
			k = "waiting-model", P === void 0 && H(d), t instanceof T && t.code !== "runtime" || (j = {
				code: t instanceof T ? t.code : "runtime",
				message: t instanceof Error ? t.message : String(t)
			}), V();
			return;
		}
		if (e !== I || L) return;
		k = "running", V();
		let s = performance.now();
		try {
			let o = await n.run({
				alias: r.alias,
				inputs: t.payloads,
				call: w,
				positional: E,
				batch: D
			}, g);
			if (e !== I || L) return;
			let c = t.many ? fe(t, o) : o[0] ?? null;
			ne = Math.round(performance.now() - s), k = "done", H(c), V(), oe(i, c, _, a.resultsCacheBytes);
		} catch (t) {
			if (e !== I || L) return;
			k = "error", j = {
				code: t instanceof T ? t.code : "runtime",
				message: t instanceof Error ? t.message : String(t)
			}, V();
		}
	}, pe = async () => {
		if (L) return;
		let e = ++I;
		j = void 0, N = !1;
		let t = await le(e);
		t && e === I && !L && await ue(e, t.input, t.key);
	}, U = (e = c) => {
		L || (R && clearTimeout(R), R = setTimeout(() => {
			R = null, pe();
		}, e));
	}, W = [], G = (e, t) => {
		let n = J(e);
		n.onInternalMutation(t), W.push(() => n.offInternalMutation(t));
	};
	if (W.push(n.subscribe(e.model, (e) => {
		A = e, V(), e.phase === "ready" && z && (z = !1, U(0));
	})), s === "mutation" ? G(y, () => U()) : V(), e.triggerProvider) {
		let t = l(e.triggerProvider), n = !0, r = "";
		G(t, () => {
			let e = JSON.stringify(J(t).get() ?? null);
			n ? (n = !1, r = e) : e !== r && (r = e, e !== "null" && U(0));
		});
	}
	if (e.consentProvider) {
		let t = l(e.consentProvider);
		G(t, () => {
			let r = J(t).get();
			Le(r) ? n.accept(e.model) : r === "declined" && n.decline(e.model);
		});
	}
	C && (k = "error", j = {
		code: "invalid-input",
		message: C
	}, V());
	let K = (e) => {
		L || B || ce(e).catch(() => {});
	};
	if (o === "auto") K("auto");
	else if (o === "idle") {
		let e = globalThis.requestIdleCallback;
		e ? e(() => K("idle"), { timeout: Fe }) : setTimeout(() => K("idle"), Ie);
	} else o === "visible" ? e.whenVisible ? e.whenVisible().then(() => K("visible")) : setTimeout(() => K("visible"), Ie) : n.inspect(e.model).catch(() => void 0);
	return {
		stop() {
			if (!L) {
				L = !0, R && clearTimeout(R);
				for (let e of W) e();
				ke(F), F = [];
			}
		},
		run() {
			return R && clearTimeout(R), R = null, pe();
		},
		async load() {
			await ce("manual");
		},
		accept() {
			n.accept(e.model);
		},
		decline() {
			n.decline(e.model);
		}
	};
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function Y(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/hugging-face-infer/hugging-face-infer.ts
var X = class extends e {
	constructor(...e) {
		super(...e), this.model = "", this.inputProvider = "", this.outputProvider = "", this.statusProvider = "", this.triggerProvider = "", this.consentProvider = "", this.options = null, this.params = "", this.load = "", this.trigger = "", this.debounce = null, this.emptyValue = null, this.onInvalid = "keep", this.maxItems = null, this.maxChars = null, this.timeoutMs = null, this.persistResults = !1, this.resultsTtl = null, this.handle = null, this.offConfig = null, this.visible = null, this.fromParams = {}, this.paramsKey = "{}", this.offParams = null, this.paramsError = null, this.whenVisible = () => (this.visible ||= new Promise((e) => {
			let t = this.parentElement ?? this;
			if (typeof IntersectionObserver > "u") return e();
			let n = new IntersectionObserver((t) => {
				t.some((e) => e.isIntersecting) && (n.disconnect(), e());
			});
			n.observe(t);
		}), this.visible);
	}
	static {
		this.styles = [t`
      :host {
        display: contents;
      }
    `];
	}
	connectedCallback() {
		super.connectedCallback(), this.offConfig = v(() => this.restart()), this.hasUpdated && this.listenParams(), this.hasUpdated && this.restart();
	}
	disconnectedCallback() {
		this.handle?.stop(), this.handle = null, this.offConfig?.(), this.offConfig = null, this.offParams?.(), this.offParams = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("params") && this.listenParams(), e.size && this.isConnected && this.restart();
	}
	get effective() {
		return {
			model: this.fromParams.model ?? this.model,
			options: this.fromParams.options === void 0 ? this.options : this.fromParams.options
		};
	}
	listenParams() {
		if (this.offParams?.(), this.offParams = null, this.fromParams = {}, this.paramsKey = "{}", this.paramsError = null, !this.params || !this.isConnected) return;
		let e = !0;
		this.offParams = j(this.params, (t) => {
			let { params: n, error: r } = He(t), i = JSON.stringify(n) + (r ?? "");
			i !== this.paramsKey && (this.paramsKey = i, this.fromParams = n, this.paramsError = r, e || this.restart());
		}), e = !1;
	}
	run() {
		return this.handle?.run() ?? Promise.resolve();
	}
	loadModel() {
		return this.handle?.load() ?? Promise.resolve();
	}
	accept() {
		this.handle?.accept();
	}
	decline() {
		this.handle?.decline();
	}
	configError(e, t, n) {
		if (n && console[n](`[sonic-hugging-face-infer] ${t}`), !this.statusProvider) return;
		let r = {
			state: "error",
			status: "error",
			model: { alias: this.effective.model },
			size: {
				totalBytes: null,
				totalMB: null,
				fromCache: !1
			},
			error: {
				code: e,
				message: t
			}
		};
		s(this.statusProvider, r);
	}
	restart() {
		if (this.handle?.stop(), this.handle = null, !this.isConnected) return;
		let { model: e, options: t } = this.effective;
		if (this.paramsError) return this.configError("config", this.paramsError, "warn");
		if (!e) return this.configError("config", "modèle manquant (attribut model ou params.model)");
		if (!this.inputProvider) return this.configError("config", "inputProvider manquant");
		if (!this.outputProvider) return this.configError("config", "outputProvider manquant");
		if (!O()) return this.configError("config", "configureHuggingFace() n'a pas été appelé : composant inactif.", "warn");
		try {
			this.handle = Be({
				model: e,
				input: this.inputProvider,
				output: this.outputProvider,
				status: this.statusProvider || void 0,
				triggerProvider: this.triggerProvider || void 0,
				consentProvider: this.consentProvider || void 0,
				text: t?.text,
				call: t?.call,
				untrusted: !0,
				load: this.load || void 0,
				trigger: this.trigger || void 0,
				debounceMs: this.debounce ?? void 0,
				emptyValue: this.emptyValue,
				onInvalid: this.onInvalid,
				maxItems: this.maxItems ?? void 0,
				maxChars: this.maxChars ?? void 0,
				timeoutMs: this.timeoutMs ?? void 0,
				persistResults: this.persistResults,
				resultsTtlMs: this.resultsTtl ?? void 0,
				whenVisible: this.whenVisible
			});
		} catch (e) {
			let t = String(e instanceof Error ? e.message : e).replace(/^\[sonic-hugging-face-infer\]\s*/, "");
			this.configError(e instanceof T ? e.code : "config", t, "error");
		}
	}
	render() {
		return n`<slot></slot>`;
	}
};
Y([i({ type: String })], X.prototype, "model", void 0), Y([i({ type: String })], X.prototype, "inputProvider", void 0), Y([i({ type: String })], X.prototype, "outputProvider", void 0), Y([i({ type: String })], X.prototype, "statusProvider", void 0), Y([i({ type: String })], X.prototype, "triggerProvider", void 0), Y([i({ type: String })], X.prototype, "consentProvider", void 0), Y([i({ type: Object })], X.prototype, "options", void 0), Y([i({ type: String })], X.prototype, "params", void 0), Y([i({ type: String })], X.prototype, "load", void 0), Y([i({ type: String })], X.prototype, "trigger", void 0), Y([i({ type: Number })], X.prototype, "debounce", void 0), Y([i({ type: Object })], X.prototype, "emptyValue", void 0), Y([i({ type: String })], X.prototype, "onInvalid", void 0), Y([i({ type: Number })], X.prototype, "maxItems", void 0), Y([i({ type: Number })], X.prototype, "maxChars", void 0), Y([i({ type: Number })], X.prototype, "timeoutMs", void 0), Y([i({ type: Boolean })], X.prototype, "persistResults", void 0), Y([i({ type: Number })], X.prototype, "resultsTtl", void 0), X = Y([r("sonic-hugging-face-infer")], X);
var Ve = X;
function He(e) {
	if (typeof e != "object" || !e || Array.isArray(e)) return {
		params: {},
		error: null
	};
	let t = e, n = {};
	if (typeof t.model == "string" && t.model.trim()) n.model = t.model.trim();
	else if (t.model !== void 0 && t.model !== null && t.model !== "") return {
		params: n,
		error: "params.model doit être un alias (texte)"
	};
	let r = t.options;
	if (typeof r == "string") {
		if (!r.trim()) r = void 0;
		else try {
			r = JSON.parse(r);
		} catch {
			return {
				params: n,
				error: "params.options : JSON illisible"
			};
		}
	}
	if (r === null) n.options = null;
	else if (r !== void 0) {
		if (typeof r != "object" || Array.isArray(r)) return {
			params: n,
			error: "params.options doit être un objet { text, call }"
		};
		let e = r;
		if (e.call !== void 0 && (typeof e.call != "object" || e.call === null || Array.isArray(e.call))) return {
			params: n,
			error: "params.options.call doit être un objet"
		};
		n.options = e;
	}
	return {
		params: n,
		error: null
	};
}
// src/shared/similarity.ts
function Ue(e) {
	return Array.isArray(e) && e.length > 0 && e.every((e) => typeof e == "number" && Number.isFinite(e));
}
function We(e, t) {
	if (!Ue(e) || !Ue(t) || e.length !== t.length) return null;
	let n = 0, r = 0, i = 0;
	for (let a = 0; a < e.length; a++) n += e[a] * t[a], r += e[a] * e[a], i += t[a] * t[a];
	return !r || !i ? null : n / Math.sqrt(r * i);
}
function Ge(e, t, n, r = 10, i = -1) {
	if (!Array.isArray(e) || !Array.isArray(t) || !Ue(n)) return [];
	let a = [];
	return e.forEach((e, r) => {
		let o = We(t[r], n);
		if (o === null || o < i) return;
		let s = e && typeof e == "object" ? e : { value: e };
		a.push({
			...s,
			_score: Math.round(o * 1e4) / 1e4
		});
	}), a.sort((e, t) => t._score - e._score), a.slice(0, Math.max(0, r));
}
// src/addons/hugging-face-infer/hugging-face.ts
function Ke(e) {
	g(e);
	let t = O();
	return {
		models: e.models,
		registry: t,
		infer(e) {
			return Be({
				...e,
				input: e.input,
				output: e.output,
				text: e.text,
				call: e.call,
				untrusted: !1
			}, t);
		},
		async run(e, n, r, i = {}) {
			let a = t.model(e), o = t.resolvedConfig.defaults, s = de(n, {
				kind: Me[a.task],
				text: i.text,
				maxItems: o.maxItems,
				maxChars: o.maxChars
			});
			if (s.kind === "empty") return null;
			if (s.kind === "invalid") throw new T("runtime", s.message);
			let c = {
				...a.defaults ?? {},
				...r ?? {}
			}, l = je[a.task];
			await t.ensureLoaded(e, i.load ?? "first-use");
			let u = await t.run({
				alias: e,
				inputs: s.payloads,
				call: c,
				positional: l,
				batch: a.task === "feature-extraction" && !!c.pooling && c.pooling !== "none"
			}, i.timeoutMs ?? o.timeoutMs);
			return s.many ? fe(s, u) : u[0];
		},
		load: (e) => t.ensureLoaded(e, "manual"),
		state: (e) => t.state(e),
		subscribe: (e, n) => t.subscribe(e, n),
		accept: (e) => t.accept(e),
		decline: (e) => t.decline(e),
		revokeConsent: (e) => t.revokeConsent(e),
		clearModel: (e) => t.clearModel(e),
		async clearAll() {
			await t.clearAll(), await V();
		}
	};
}
// src/shared/ml/mask.ts
function qe(e, t, n, r = 128, i = !1) {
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
function Je(e, t, n, r, i, a) {
	let o = new Uint8ClampedArray(t * n * 4);
	for (let s = 0; s < n; s++) for (let n = 0; n < t; n++) {
		let c = i ? t - 1 - n : n, l = e[s * t + c] ?? 0;
		a && (l = 255 - l);
		let u = (s * t + n) * 4;
		r === "alpha" ? (o[u] = o[u + 1] = o[u + 2] = 255, o[u + 3] = l) : (o[u] = o[u + 1] = o[u + 2] = l, o[u + 3] = 255);
	}
	return o;
}
var Ye = (e) => Number.isFinite(e) && e >= 0 && e <= 1;
function Xe(e) {
	let t, n, r = 1;
	if (typeof e == "string") {
		let i = e.trim().split(/[\s,]+/);
		if (i.length < 2) return null;
		t = Number(i[0]), n = Number(i[1]), i.length > 2 && (r = Number(i[2]));
	} else if (Array.isArray(e)) t = Number(e[0]), n = Number(e[1]), e.length > 2 && (r = Number(e[2]));
	else if (e && typeof e == "object") {
		let i = e;
		t = Number(i.x), n = Number(i.y), "label" in i ? r = i.label : "positive" in i && (r = i.positive === !1 ? 0 : 1);
	} else return null;
	return !Ye(t) || !Ye(n) ? null : {
		x: t,
		y: n,
		label: r === 0 || r === "0" || r === !1 || r === "negative" ? 0 : 1
	};
}
function Ze(e) {
	if (e == null || e === "") return [];
	let t;
	t = typeof e == "string" ? e.split(";").filter((e) => e.trim()) : Array.isArray(e) && e.length && (typeof e[0] == "number" || typeof e[0] == "string") && !String(e[0]).includes(",") ? [e] : Array.isArray(e) ? e : [e];
	let n = [];
	for (let e of t) {
		let t = Xe(e);
		if (t && n.push(t), n.length >= 16) break;
	}
	return n;
}
function Qe(e) {
	let t;
	if (typeof e == "string") t = e.trim().split(/[\s,]+/).map(Number);
	else if (Array.isArray(e)) t = e.map(Number);
	else if (e && typeof e == "object") {
		let n = e;
		if ("w" in n || "h" in n) {
			let e = Number(n.x), r = Number(n.y);
			t = [
				e,
				r,
				e + Number(n.w),
				r + Number(n.h)
			];
		} else t = [
			Number(n.x0),
			Number(n.y0),
			Number(n.x1),
			Number(n.y1)
		];
	} else return null;
	if (t.length < 4 || !t.slice(0, 4).every(Ye)) return null;
	let n = {
		x0: Math.min(t[0], t[2]),
		y0: Math.min(t[1], t[3]),
		x1: Math.max(t[0], t[2]),
		y1: Math.max(t[1], t[3])
	};
	return n.x1 - n.x0 < .002 || n.y1 - n.y0 < .002 ? null : n;
}
function $e(e, t) {
	if (t.kind === "box") {
		let n = Qe([
			t.x0,
			t.y0,
			t.x1,
			t.y1
		]);
		return n ? {
			points: [],
			box: n
		} : e;
	}
	let n = Xe({
		x: t.x,
		y: t.y,
		label: +!t.negative
	});
	return n ? !t.add && !t.negative ? {
		points: [n],
		box: null
	} : e.points.length >= 16 ? e : {
		points: [...e.points, n],
		box: e.box
	} : e;
}
function et(e, t, n, r) {
	let i = (e) => (r ? 1 - e : e) * t, a = e.points.map((e) => ({
		x: i(e.x),
		y: e.y * n,
		label: e.label
	})), o = e.box;
	return {
		points: a,
		box: o ? {
			x0: Math.min(i(o.x0), i(o.x1)),
			y0: o.y0 * n,
			x1: Math.max(i(o.x0), i(o.x1)),
			y1: o.y1 * n
		} : null
	};
}
function Z(e) {
	return e.points.some((e) => e.label === 1) || !!e.box;
}
function tt(e, t, n) {
	let r = Math.min(1, n / Math.max(1, e, t));
	return {
		width: Math.max(1, Math.round(e * r)),
		height: Math.max(1, Math.round(t * r))
	};
}
// src/addons/hugging-face-infer/segment-anything.ts
var nt = {
	present: 0,
	score: 0,
	coverage: 0,
	cx: .5,
	cy: .5,
	x0: 0,
	y0: 0,
	x1: 0,
	y1: 0
}, Q = (e) => Math.round(e * 1e3) / 1e3, $ = class extends e {
	constructor(...e) {
		super(...e), this.for = "", this.model = "sam2-tiny", this.modelFrom = "", this.clickOn = "", this.pointsFrom = "", this.boxFrom = "", this.points = "", this.refresh = "manual", this.fps = 2, this.mode = "alpha", this.invert = !1, this.mirror = "auto", this.load = "first-use", this.consentProvider = "", this.maxSide = 1600, this.refine = "edges", this.outDataProvider = "", this.prompts = {
			points: [],
			box: null
		}, this.state = {
			phase: "idle",
			progress: 0,
			backend: null,
			encoded: !1,
			busy: !1,
			points: [],
			box: null,
			...nt,
			encodeMs: 0,
			decodeMs: 0,
			error: null
		}, this.canvas = null, this.seq = 0, this.encodedToken = void 0, this.encodedSize = {
			width: 0,
			height: 0
		}, this.encodedMirror = !1, this.running = !1, this.again = !1, this.needEncode = !1, this.unsubs = [], this.clickEl = null, this.down = null, this.timer = null, this.generation = 0, this.onContext = (e) => e.preventDefault(), this.onDown = (e) => {
			this.down = this.rel(e);
		}, this.onUp = (e) => {
			let t = this.down;
			this.down = null;
			let n = this.rel(e);
			t && n && (this.prompts = Math.hypot(n.x - t.x, n.y - t.y) > .02 ? $e(this.prompts, {
				kind: "box",
				x0: t.x,
				y0: t.y,
				x1: n.x,
				y1: n.y
			}) : $e(this.prompts, {
				kind: "point",
				x: n.x,
				y: n.y,
				add: e.shiftKey,
				negative: e.altKey || e.button === 2
			}), this.onPrompts());
		}, this.tick = () => {
			this.timer && clearTimeout(this.timer), this.timer = setTimeout(() => {
				if (this.timer = null, this.isConnected && this.refresh === "frames") {
					if (Z(this.prompts) && this.state.phase === "ready") {
						let e = this.grab();
						e && e.token !== this.encodedToken && (this.needEncode = !0, this.schedule());
					}
					this.tick();
				}
			}, 1e3 / Math.max(.1, Math.min(30, Number(this.fps) || 2)));
		}, this.last = null;
	}
	createRenderRoot() {
		return this;
	}
	getFrameCanvas() {
		return this.seq > 0 ? this.canvas : null;
	}
	get frameSeq() {
		return this.seq;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "contents";
	}
	disconnectedCallback() {
		this.detach(), this.generation++, super.disconnectedCallback();
	}
	updated(e) {
		if (!this.isConnected) return;
		let t = e.get("model");
		e.has("model") && typeof t == "string" && t && t !== this.model && (O()?.samRelease(t), this.encodedToken = void 0, this.last = null, this.patch({
			encoded: !1,
			backend: null,
			error: null
		}), this.generation++, this.running = !1, Z(this.prompts) && queueMicrotask(() => this.schedule())), ([...e.keys()].some((e) => [
			"for",
			"model",
			"clickOn",
			"pointsFrom",
			"boxFrom",
			"points",
			"refresh",
			"fps",
			"consentProvider",
			"load",
			"modelFrom"
		].includes(String(e))) || !this.unsubs.length) && this.attach(), (e.has("mode") || e.has("invert")) && this.redraw(), e.has("refine") && e.get("refine") !== void 0 && Z(this.prompts) && this.schedule();
	}
	setPrompts(e) {
		this.prompts = {
			points: Ze(e.points ?? []),
			box: Qe(e.box ?? null)
		}, this.onPrompts();
	}
	getPrompts() {
		return {
			points: this.prompts.points.map((e) => ({ ...e })),
			box: this.prompts.box ? { ...this.prompts.box } : null
		};
	}
	clear() {
		this.prompts = {
			points: [],
			box: null
		}, this.onPrompts();
	}
	encode() {
		this.needEncode = !0, this.schedule();
	}
	accept() {
		O()?.accept(this.model);
	}
	decline() {
		O()?.decline(this.model);
	}
	getState() {
		return this.state;
	}
	attach() {
		this.detach();
		let e = O();
		if (!e) {
			this.patch({
				phase: "unsupported",
				error: {
					code: "not-configured",
					message: "configureHuggingFace() n'a pas été appelé."
				}
			});
			return;
		}
		if (!e.hasModel(this.model) || e.model(this.model).engine !== "sam") {
			this.patch({
				phase: "error",
				error: {
					code: "not-allowed",
					message: `Modèle « ${this.model} » absent de la configuration ou non SAM.`
				}
			});
			return;
		}
		this.unsubs.push(e.subscribe(this.model, (e) => this.patch({
			phase: e.phase,
			progress: e.progress?.percent ?? (e.phase === "ready" ? 100 : 0),
			backend: e.backend ?? null,
			error: e.error ? {
				code: e.error.code,
				message: e.error.message
			} : this.state.error?.code === "not-allowed" ? null : this.state.error
		})));
		let t = this.modelFrom.trim();
		if (t) {
			let e = (e) => {
				typeof e == "string" && e && e !== this.model && (this.model = e);
			};
			this.unsubs.push(j(t, e)), e(o(t).get());
		}
		let n = this.consentProvider.trim();
		if (n) {
			let t = (t) => {
				t === !0 || t === "accepted" || t === "true" || t === this.model ? e.accept(this.model) : (t === "declined" || t === !1) && e.decline(this.model);
			};
			this.unsubs.push(j(n, t));
			let r = o(n).get();
			r != null && r !== "" && t(r);
		}
		let r = this.pointsFrom.trim(), i = this.boxFrom.trim();
		r && this.unsubs.push(j(r, (e) => {
			this.prompts = {
				...this.prompts,
				points: Ze(e)
			}, this.onPrompts();
		})), i && this.unsubs.push(j(i, (e) => {
			this.prompts = {
				...this.prompts,
				box: Qe(e)
			}, this.onPrompts();
		})), !r && !i && this.points.trim() && (this.prompts = {
			points: Ze(this.points),
			box: null
		}, this.onPrompts());
		let a = this.clickOn.trim().replace(/^#/, ""), s = a ? this.lookup(a) : null;
		s && (s.addEventListener("pointerdown", this.onDown), s.addEventListener("pointerup", this.onUp), s.addEventListener("contextmenu", this.onContext), this.clickEl = s), this.load === "auto" && this.ensureModel().catch(() => {}), this.refresh === "frames" && this.tick();
	}
	detach() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.clickEl &&= (this.clickEl.removeEventListener("pointerdown", this.onDown), this.clickEl.removeEventListener("pointerup", this.onUp), this.clickEl.removeEventListener("contextmenu", this.onContext), null), this.timer && clearTimeout(this.timer), this.timer = null;
	}
	lookup(e) {
		return this.getRootNode().getElementById?.(e) ?? document.getElementById(e);
	}
	rel(e) {
		let t = this.clickEl?.getBoundingClientRect();
		return !t || t.width <= 0 || t.height <= 0 ? null : {
			x: Math.min(1, Math.max(0, (e.clientX - t.left) / t.width)),
			y: Math.min(1, Math.max(0, (e.clientY - t.top) / t.height))
		};
	}
	onPrompts() {
		this.patch({
			points: this.prompts.points,
			box: this.prompts.box
		}), Z(this.prompts) ? this.schedule() : this.clearMask();
	}
	async ensureModel() {
		let e = O();
		if (!e) throw new T("runtime", "Non configuré.");
		await e.ensureLoaded(this.model, this.load === "manual" ? "manual" : this.load);
	}
	schedule() {
		this.running ? this.again = !0 : this.run();
	}
	async run() {
		this.running = !0;
		let e = this.generation;
		this.patch({ busy: !0 });
		try {
			do {
				if (this.again = !1, !Z(this.prompts) && !this.needEncode) break;
				if (await this.ensureModel(), e !== this.generation) return;
				let t = O(), n = this.grab();
				if (!n) {
					this.patch({ error: {
						code: "no-image",
						message: "Image source introuvable ou pas encore prête."
					} });
					break;
				}
				if (this.needEncode || n.token !== this.encodedToken || !this.state.encoded) {
					let r = n.read();
					if (!r) break;
					let i = await t.samEncode(this.model, r, 6e4);
					if (e !== this.generation) return;
					this.encodedToken = n.token, this.encodedSize = {
						width: i.width,
						height: i.height
					}, this.encodedMirror = n.mirror, this.needEncode = !1, this.patch({
						encoded: !0,
						encodeMs: i.encodeMs,
						error: null,
						...i.backend ? { backend: i.backend } : {}
					});
				}
				if (!Z(this.prompts)) break;
				let r = et(this.prompts, this.encodedSize.width, this.encodedSize.height, this.encodedMirror), i = await t.samDecode(this.model, r.points, r.box, 3e4, this.refine !== "none");
				if (e !== this.generation) return;
				if (!Z(this.prompts)) break;
				i && this.show(i);
			} while (this.again);
		} catch (e) {
			let t = e instanceof T ? e.code : "runtime";
			this.patch({ error: {
				code: t,
				message: e instanceof Error ? e.message : String(e)
			} });
		} finally {
			this.running = !1, e === this.generation && this.patch({ busy: !1 }), this.again && e === this.generation && (this.again = !1, this.schedule());
		}
	}
	show(e) {
		this.last = e;
		let t = e.mask, n = qe(t, e.width, e.height, 128, this.encodedMirror);
		this.draw(t, e.width, e.height), this.patch({
			present: +(n.coverage > 0),
			score: Q(e.score),
			coverage: Q(n.coverage),
			cx: Q(n.cx),
			cy: Q(n.cy),
			x0: Q(n.x0),
			y0: Q(n.y0),
			x1: Q(n.x1),
			y1: Q(n.y1),
			decodeMs: e.decodeMs,
			error: null,
			...e.backend ? { backend: e.backend } : {}
		});
	}
	redraw() {
		let e = this.last;
		e && Z(this.prompts) && this.draw(e.mask, e.width, e.height);
	}
	draw(e, t, n) {
		this.canvas ||= document.createElement("canvas");
		let r = this.canvas;
		r.width !== t && (r.width = t), r.height !== n && (r.height = n);
		let i = r.getContext("2d");
		if (!i) return;
		let a = i.createImageData(t, n);
		a.data.set(Je(e, t, n, this.mode === "gray" ? "gray" : "alpha", this.encodedMirror, this.invert)), i.putImageData(a, 0, 0), this.seq++;
	}
	clearMask() {
		this.last = null;
		let e = this.canvas, t = e?.getContext("2d");
		e && t && (t.clearRect(0, 0, e.width, e.height), this.seq++), this.patch({ ...nt });
	}
	grab() {
		let e = this.for.trim().replace(/^#/, ""), t = e ? this.lookup(e) : null;
		if (!t) return null;
		let n = null, r = 0, i = 0, a, o = !1, s = t.getFrameSource?.() ?? (t instanceof HTMLVideoElement ? t : null), c = t.getFrameCanvas?.() ?? (t instanceof HTMLCanvasElement ? t : null);
		if (s && s.readyState >= 2 && s.videoWidth > 0 ? (n = s, r = s.videoWidth, i = s.videoHeight, o = !!t.getFrameSource || t instanceof HTMLVideoElement, a = typeof t.frameSeq == "number" ? `s${t.frameSeq}` : `t${s.currentTime}`) : c && c.width > 0 && c.height > 0 ? (n = c, r = c.width, i = c.height, a = typeof t.frameSeq == "number" ? `s${t.frameSeq}` : c) : t instanceof HTMLImageElement && t.complete && t.naturalWidth > 0 && (n = t, r = t.naturalWidth, i = t.naturalHeight, a = `i${t.currentSrc || t.src}`), !n) return null;
		let l = this.mirror === "true" || this.mirror === "auto" && o && n instanceof HTMLVideoElement, u = Math.max(64, Math.min(2048, Number(this.maxSide) || 1600));
		return {
			token: a,
			mirror: l,
			read: () => {
				let e = tt(r, i, u), t = document.createElement("canvas");
				t.width = e.width, t.height = e.height;
				let a = t.getContext("2d", { willReadFrequently: !0 });
				if (!a) return null;
				try {
					return a.drawImage(n, 0, 0, e.width, e.height), {
						width: e.width,
						height: e.height,
						data: a.getImageData(0, 0, e.width, e.height).data
					};
				} catch {
					return this.patch({ error: {
						code: "tainted",
						message: "Image d'une autre origine non lisible (CORS)."
					} }), null;
				}
			}
		};
	}
	patch(e) {
		this.state = {
			...this.state,
			...e
		}, this.outDataProvider && s(this.outDataProvider, this.state), this.dispatchEvent(new CustomEvent("segment-state", {
			detail: this.state,
			bubbles: !0,
			composed: !0
		}));
	}
};
Y([i({
	type: String,
	attribute: "for"
})], $.prototype, "for", void 0), Y([i({ type: String })], $.prototype, "model", void 0), Y([i({
	type: String,
	attribute: "model-from"
})], $.prototype, "modelFrom", void 0), Y([i({
	type: String,
	attribute: "click-on"
})], $.prototype, "clickOn", void 0), Y([i({
	type: String,
	attribute: "points-from"
})], $.prototype, "pointsFrom", void 0), Y([i({
	type: String,
	attribute: "box-from"
})], $.prototype, "boxFrom", void 0), Y([i({ type: String })], $.prototype, "points", void 0), Y([i({ type: String })], $.prototype, "refresh", void 0), Y([i({ type: Number })], $.prototype, "fps", void 0), Y([i({ type: String })], $.prototype, "mode", void 0), Y([i({ type: Boolean })], $.prototype, "invert", void 0), Y([i({ type: String })], $.prototype, "mirror", void 0), Y([i({ type: String })], $.prototype, "load", void 0), Y([i({
	type: String,
	attribute: "consent-provider"
})], $.prototype, "consentProvider", void 0), Y([i({
	type: Number,
	attribute: "max-side"
})], $.prototype, "maxSide", void 0), Y([i({ type: String })], $.prototype, "refine", void 0), Y([i({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), $ = Y([r("sonic-segment-anything")], $);
var rt = $;
// src/addons/hugging-face-infer/index.ts
globalThis.__creativeStackHuggingFace = {
	getHuggingFaceRegistry: O,
	onHuggingFaceConfig: v
};
export { ye as HF_CALL_OPTION_SCHEMAS, p as HF_DEFAULTS, Ae as HF_TASKS, x as HfEngineError, T as HfError, ee as HfWorkerEngine, Ve as SonicHuggingFaceInfer, rt as SonicSegmentAnything, $e as applyGesture, Ke as configureHuggingFace, We as cosine, f as defineHuggingFaceModels, O as getHuggingFaceRegistry, we as hfCallOptionsJsonSchema, v as onHuggingFaceConfig, Qe as parseBox, Ze as parsePoints, Ge as rankBySimilarity, et as toPixels, Ce as validateCallOptions };
