import { LitElement as e } from "lit";
import { customElement as t, property as n } from "lit/decorators.js";
import { dp as r, set as i } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/audio/dp.ts
function a(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var o = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function s(e, t) {
	let n = r(e), i = null, s = !1, c = (e) => {
		let n = a(e);
		i = o(n), t(n);
	}, l = () => {
		if (s || typeof n.get != "function") return;
		let e = a(n.get()), r = o(e);
		if (r !== i) {
			i = r, s = !0;
			try {
				t(e);
			} finally {
				s = !1;
			}
		}
	};
	return n.onAssign(c), n.onInternalMutation?.(l), () => {
		n.offAssign(c), n.offInternalMutation?.(l);
	};
}
// src/shared/media/control.ts
var c = class {
	feed(e) {
		let t = typeof e == "number" ? e : Number(e?.n);
		if (!Number.isFinite(t)) return !1;
		let n = this.last;
		return this.last = t, n !== void 0 && t > n;
	}
	reset() {
		this.last = void 0;
	}
}, l = "3ca94d94f76848c984021f44f781beee7978c874", u = {
	sha256: "892aece163dff1801c9836a94b3778f8784f3090e67425d1755b44207e8c58db",
	bytes: 24703365,
	downloadBytes: 8011168,
	urls: [`https://cdn.jsdelivr.net/gh/ladigitale/creative-stack@${l}/brush_js_bg.wasm.gz`, `https://raw.githubusercontent.com/ladigitale/creative-stack/${l}/brush_js_bg.wasm.gz`]
};
// src/addons/splat-train/brush.ts
async function d(e) {
	let t = await crypto.subtle.digest("SHA-256", e);
	return Array.from(new Uint8Array(t), (e) => e.toString(16).padStart(2, "0")).join("");
}
async function f(e, t) {
	let n = await fetch(e, {
		mode: "cors",
		credentials: "omit"
	});
	if (!n.ok) throw Error(`moteur Brush indisponible (${n.status})`);
	let r = Number(n.headers.get("Content-Length")) || u.downloadBytes || u.bytes;
	if (!n.body) return n.arrayBuffer();
	let i = n.body.getReader(), a = [], o = 0;
	for (;;) {
		let { done: e, value: n } = await i.read();
		if (e) break;
		a.push(n), o += n.byteLength, t?.(o, r);
	}
	let s = new Uint8Array(o), c = 0;
	for (let e of a) s.set(e, c), c += e.byteLength;
	return s.buffer;
}
async function p(e) {
	if (typeof DecompressionStream > "u") throw Error("navigateur trop ancien pour décompresser le moteur Brush");
	let t = new Uint8Array(e);
	if (t[0] !== 31 || t[1] !== 139) return e;
	let n = new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip"));
	return new Response(n).arrayBuffer();
}
var m = null, h = (e) => (m || (m = (async () => {
	let t = null, n = null;
	for (let r of u.urls) try {
		let n = await f(r, e), i = /\.gz(?:$|\?)/.test(r) ? await p(n) : n;
		if (await d(i) !== u.sha256) throw Error("empreinte du moteur Brush incorrecte");
		t = i;
		break;
	} catch (e) {
		n = e;
	}
	if (!t) throw n instanceof Error ? n : /* @__PURE__ */ Error("moteur Brush indisponible");
	let r = await import("./brush_js-B9S0LcT_.js");
	return await r.default({ module_or_path: t }), r;
})(), m.catch(() => {
	m = null;
})), m);
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function g(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/splat-train/splat-train.ts
var _ = {
	iterations: 3e3,
	maxResolution: 640,
	shDegree: 1,
	maxSplats: 3e5,
	previewEvery: 500
}, v = {
	iterations: [100, 3e4],
	maxResolution: [128, 1920],
	shDegree: [0, 3],
	maxSplats: [1e3, 3e6],
	previewEvery: [0, 3e4]
}, y = 10, b = 250, x = 18e4, S = "le moteur Brush s’est arrêté : carte graphique ou navigateur incompatible (essayez Chrome ou Edge à jour sur ordinateur)";
async function C(e) {
	let t = e;
	if (!t) return "WebGPU indisponible : Chrome ou Edge récent sur ordinateur, ou Chrome Android";
	if (typeof t.requestAdapter != "function") return null;
	let n;
	try {
		n = await t.requestAdapter();
	} catch {
		n = null;
	}
	if (!n) return "aucune carte graphique WebGPU utilisable : mettez à jour le navigateur ou les pilotes, ou essayez sur un autre appareil";
	let r = Number(n.limits?.maxStorageBuffersPerShaderStage);
	return Number.isFinite(r) && r < 12 ? `carte graphique trop limitée pour l’entraînement (${r} tampons de calcul sur 12 requis) : essayez sur un ordinateur avec Chrome ou Edge à jour` : null;
}
function w(e, [t, n], r) {
	let i = Math.round(Number(e));
	return Number.isFinite(i) ? Math.min(n, Math.max(t, i)) : r;
}
function T() {
	return {
		status: "idle",
		phase: null,
		error: null,
		engine: 0,
		iter: 0,
		total: 0,
		progress: 0,
		splats: 0,
		psnr: null,
		ssim: null,
		views: null,
		elapsedMs: 0,
		stepsPerSecond: null,
		previews: 0,
		asset: null,
		ply: null,
		bytes: null
	};
}
function E(e, t) {
	return {
		...e,
		"total-train-iters": t.iterations,
		"max-resolution": t.maxResolution,
		"sh-degree": t.shDegree,
		"max-splats": t.maxSplats,
		"growth-stop-iter": Math.max(1, Math.round(t.iterations / 2)),
		"eval-every": Math.max(100, Math.round(t.iterations / 5))
	};
}
function D(e) {
	let t = typeof e == "string" ? e : e && typeof e == "object" ? e.url : "", n = typeof t == "string" ? t.trim() : "";
	return /^(https:\/\/|blob:)/i.test(n) ? n : "";
}
var O = class extends e {
	constructor(...e) {
		super(...e), this.source = "", this.control = "", this.auto = !1, this.iterations = _.iterations, this.maxResolution = _.maxResolution, this.shDegree = _.shDegree, this.maxSplats = _.maxSplats, this.previewEvery = _.previewEvery, this.flip = !1, this.name = "splats", this.settings = "", this.outDataProvider = "", this.loader = h, this.stallMs = x, this.state = T(), this.url = "", this.unsubs = [], this.triggers = {
			start: new c(),
			stop: new c(),
			export: new c()
		}, this.paused = !1, this.resume = null, this.run = 0, this.checks = 0, this.training = null, this.app = null, this.kinds = {}, this.lastPublish = 0, this.lastPreviewIter = 0, this.plyUrl = "", this.exporting = null, this.pumping = null;
	}
	createRenderRoot() {
		return this;
	}
	get out() {
		return this.outDataProvider || `${this.id || "splatTrain"}State`;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.listen(), this.publish(!0);
	}
	disconnectedCallback() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.stop(!1), this.plyUrl && URL.revokeObjectURL(this.plyUrl), this.plyUrl = "", super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("control")) && this.listen();
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [];
		for (let e of this.source.split(",").map((e) => e.trim()).filter(Boolean)) this.unsubs.push(s(e, (e) => {
			let t = D(e);
			t && t !== this.url && (this.url = t, this.auto && this.start());
		}));
		if (this.control) {
			for (let e of Object.values(this.triggers)) e.reset();
			this.unsubs.push(s(this.control, (e) => {
				let t = e && typeof e == "object" ? e : {};
				this.triggers.start.feed(t.start) && this.start(), this.triggers.stop.feed(t.stop) && this.stop(!0), this.triggers.export.feed(t.export) && this.exportPly(), typeof t.pause == "boolean" && this.setPaused(t.pause);
			}));
		}
	}
	opts() {
		let e = this.settings ? a(r(this.settings).get?.()) : null, t = e && typeof e == "object" ? e : {}, n = (e, n) => w(t[e] ?? n, v[e], _[e]);
		return {
			iterations: n("iterations", this.iterations),
			maxResolution: n("maxResolution", this.maxResolution),
			shDegree: n("shDegree", this.shDegree),
			maxSplats: n("maxSplats", this.maxSplats),
			previewEvery: n("previewEvery", this.previewEvery)
		};
	}
	async start() {
		if (!this.url) {
			this.fail("aucun jeu à entraîner : attendre la fin de la reconstruction");
			return;
		}
		let e = ++this.checks, t = await C(globalThis.navigator?.gpu);
		if (e !== this.checks) return;
		if (t) {
			this.stop(!1), this.state = {
				...T(),
				status: "unsupported",
				error: t
			}, this.publish(!0);
			return;
		}
		this.stop(!1);
		let n = ++this.run, r = this.opts();
		this.paused = !1, this.lastPreviewIter = 0, this.state = {
			...T(),
			status: "loading",
			phase: "moteur",
			total: r.iterations,
			asset: this.state.asset,
			ply: this.state.ply,
			bytes: this.state.bytes
		}, this.publish(!0);
		try {
			let e = await this.loader((e, t) => {
				n === this.run && (this.state = {
					...this.state,
					engine: t > 0 ? Math.min(1, e / t) : 0
				}, this.publish(!1));
			});
			if (n !== this.run) return;
			if (this.kinds = A(e), !this.app) {
				let t = new e.BrushApp();
				await this.guarded(t.init()), this.app = t;
			}
			if (n !== this.run) return;
			this.state = {
				...this.state,
				engine: 1,
				phase: "donnees"
			}, this.publish(!0);
			let t = this.app.startTrainingFromUrl(this.url, async (e) => E(e, r));
			this.training = t, await this.pump(n, t, r.previewEvery);
		} catch (e) {
			n === this.run && this.fail(e instanceof Error ? e.message : String(e));
		}
	}
	async pump(e, t, n) {
		this.pumping = t;
		try {
			await this.loop(e, t, n);
		} finally {
			this.pumping = null, e !== this.run && k(t);
		}
	}
	async loop(e, t, n) {
		let r = performance.now();
		for (;;) {
			for (; this.paused && e === this.run;) await new Promise((e) => {
				this.resume = e;
			});
			if (e !== this.run) return;
			let i = await this.guarded(t.trainSteps(y));
			if (e !== this.run) {
				for (let e of i) e.free?.();
				return;
			}
			if (i.length === 0) break;
			for (let e of i) this.apply(e);
			let a = performance.now() - r;
			this.state.iter > 0 && a > 0 && (this.state.stepsPerSecond = Math.round(this.state.iter / a * 1e4) / 10), this.publish(!1), n > 0 && this.state.iter - this.lastPreviewIter >= n && (this.lastPreviewIter = this.state.iter, await this.exportPly());
		}
		e === this.run && (await this.exportPly(), this.state = {
			...this.state,
			status: "done",
			phase: null,
			progress: 1
		}, this.publish(!0));
	}
	guarded(e) {
		return new Promise((t, n) => {
			let r = null, i = () => {
				r && clearTimeout(r), globalThis.removeEventListener?.("error", a);
			}, a = (e) => {
				let t = e.error;
				typeof WebAssembly < "u" && t instanceof WebAssembly.RuntimeError && (i(), n(/* @__PURE__ */ Error(S)));
			};
			r = setTimeout(() => {
				i(), n(/* @__PURE__ */ Error(`${S} (aucune réponse depuis ${Math.round(this.stallMs / 1e3)} s)`));
			}, this.stallMs), globalThis.addEventListener?.("error", a), e.then((e) => {
				i(), t(e);
			}, (e) => {
				i(), n(e);
			});
		});
	}
	apply(e) {
		let t = this.kinds[e.kind] ?? "", n = this.state;
		switch (t) {
			case "DatasetLoaded":
				n.views = e.trainViews ?? n.views;
				break;
			case "SplatsUpdated":
			case "RefineStep":
				e.numSplats != null && (n.splats = e.numSplats);
				break;
			case "TrainStep":
				n.status !== "training" && (n.status = "training", n.phase = "entrainement"), e.iter != null && (n.iter = e.iter), e.elapsedMs != null && (n.elapsedMs = Math.round(e.elapsedMs)), n.progress = n.total > 0 ? Math.min(1, n.iter / n.total) : 0;
				break;
			case "EvalResult":
				e.psnr != null && (n.psnr = Math.round(e.psnr * 100) / 100), e.ssim != null && (n.ssim = Math.round(e.ssim * 1e3) / 1e3);
				break;
			case "Warning": e.text && console.warn("[sonic-splat-train]", e.text);
		}
		e.free?.();
	}
	async exportPly() {
		if (this.exporting) return this.exporting;
		let e = this.training;
		if (e) return this.exporting = (async () => {
			let t = e.currentSplats();
			if (t) try {
				let e = await this.guarded(t.exportPly()), n = new Blob([e], { type: "application/octet-stream" });
				this.plyUrl && URL.revokeObjectURL(this.plyUrl), this.plyUrl = URL.createObjectURL(n);
				let r = `${(this.name || "splats").replace(/[^\w-]+/g, "-")}-${this.state.iter}.ply`;
				this.state = {
					...this.state,
					splats: t.numSplats || this.state.splats,
					previews: this.state.previews + 1,
					asset: {
						kind: "splat",
						format: "ply",
						url: this.plyUrl,
						name: r,
						...this.flip ? { flip: !0 } : {}
					},
					ply: {
						url: this.plyUrl,
						name: r,
						mime: "application/octet-stream"
					},
					bytes: n.size
				}, this.publish(!0);
			} finally {
				t.free?.();
			}
		})().finally(() => {
			this.exporting = null;
		}), this.exporting;
	}
	setPaused(e) {
		if (this.paused = e, (this.state.status === "training" || this.state.status === "paused") && (this.state = {
			...this.state,
			status: e ? "paused" : "training"
		}, this.publish(!0)), !e && this.resume) {
			let e = this.resume;
			this.resume = null, e();
		}
	}
	stop(e) {
		let t = this.training !== null || this.state.status === "loading";
		if (this.run++, this.checks++, this.paused = !1, this.resume) {
			let e = this.resume;
			this.resume = null, e();
		}
		let n = this.training;
		this.training = null, n && n !== this.pumping && !this.exporting && k(n), e && t && (this.state = {
			...this.state,
			status: "stopped",
			phase: null
		}, this.publish(!0));
	}
	fail(e) {
		this.training = null, this.state = {
			...this.state,
			status: "error",
			phase: null,
			error: e
		}, this.publish(!0);
	}
	publish(e) {
		let t = performance.now();
		!e && t - this.lastPublish < b || (this.lastPublish = t, i(this.out, { ...this.state }));
	}
};
g([n({ type: String })], O.prototype, "source", void 0), g([n({ type: String })], O.prototype, "control", void 0), g([n({ type: Boolean })], O.prototype, "auto", void 0), g([n({ type: Number })], O.prototype, "iterations", void 0), g([n({
	type: Number,
	attribute: "max-resolution"
})], O.prototype, "maxResolution", void 0), g([n({
	type: Number,
	attribute: "sh-degree"
})], O.prototype, "shDegree", void 0), g([n({
	type: Number,
	attribute: "max-splats"
})], O.prototype, "maxSplats", void 0), g([n({
	type: Number,
	attribute: "preview-every"
})], O.prototype, "previewEvery", void 0), g([n({ type: Boolean })], O.prototype, "flip", void 0), g([n({ type: String })], O.prototype, "name", void 0), g([n({ type: String })], O.prototype, "settings", void 0), g([n({
	type: String,
	attribute: "out-data-provider"
})], O.prototype, "outDataProvider", void 0), O = g([t("sonic-splat-train")], O);
function k(e) {
	try {
		e.free?.();
	} catch {}
}
function A(e) {
	let t = {};
	for (let [n, r] of Object.entries(e.BrushMessageKind)) typeof r == "number" && (t[r] = n);
	return t;
}
export { _ as DEFAULTS, O as SonicSplatTrain, E as brushConfig, D as datasetUrl, T as emptyTrainState, h as loadBrush };
