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
}, l = class extends Error {
	constructor(e, t) {
		super(t), this.status = e;
	}
}, u = ["dataset.zip", "points.ply"], d = class {
	constructor(e) {
		this.opts = e, this.f = e.fetch ?? ((...e) => globalThis.fetch(...e));
	}
	url(e = "") {
		let t = (this.opts.api ?? "").replace(/\/+$/, ""), n = this.opts.linkToken ? `?k=${encodeURIComponent(this.opts.linkToken)}` : "";
		return `${t}/api/public/artifacts/${encodeURIComponent(this.opts.artifact)}/reconstructions${e}${n}`;
	}
	fileUrl(e, t) {
		return this.url(`/${e}/files/${t}`);
	}
	async upload(e, t, n) {
		let r = await this.call("POST", "", JSON.stringify({ size: e.size }), "application/json", n), i = {
			id: r.id,
			state: "uploading",
			received: 0,
			parts: r.parts
		};
		for (let a = 0; a < r.parts; a++) {
			let o = e.slice(a * r.partBytes, Math.min(e.size, (a + 1) * r.partBytes));
			i = await this.call("POST", `/${r.id}/parts/${a}`, o, "application/octet-stream", n), t?.((a + 1) / r.parts);
		}
		return i;
	}
	async status(e, t) {
		return await this.call("GET", `/${e}`, void 0, void 0, t);
	}
	async call(e, t, n, r, i) {
		let a = await this.f(this.url(t), {
			method: e,
			headers: r ? { "Content-Type": r } : void 0,
			body: n,
			signal: i
		}), o = null;
		try {
			o = await a.json();
		} catch {
			o = null;
		}
		if (!a.ok) {
			let e = o && typeof o == "object" ? o.detail ?? o.message ?? o.error : null;
			throw new l(a.status, typeof e == "string" && e ? e : `erreur ${a.status}`);
		}
		return o;
	}
};
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function f(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/reconstruct/reconstruct.ts
var p = 3e3, m = 167772160, h = /^[a-z0-9][a-z0-9-]{2,63}$/, g = /^[a-f0-9]{32}$/, _ = {
	idle: "Prêt",
	uploading: "Envoi des photos",
	queued: "En file d’attente",
	start: "Démarrage",
	photos: "Préparation des photos",
	points: "Recherche des points d’intérêt",
	appariement: "Appariement des photos",
	reconstruction: "Placement des photos en 3D",
	export: "Export des résultats",
	done: "Reconstruction terminée",
	failed: "Échec de la reconstruction",
	expired: "Résultat expiré",
	error: "Erreur"
};
function v(e, t) {
	return e === "running" && t && _[t] ? _[t] : _[e] ?? e;
}
function y(e, t, n) {
	return e === "done" ? 1 : e === "uploading" ? .15 * t : e === "queued" ? .15 : e === "running" ? .15 + .85 * Math.max(0, Math.min(1, n)) : 0;
}
function b() {
	return {
		status: "idle",
		step: null,
		label: _.idle,
		progress: 0,
		uploaded: 0,
		position: null,
		images: null,
		placed: null,
		stats: null,
		error: null,
		id: null,
		expiresAt: null,
		asset: null,
		dataset: null,
		points: null
	};
}
var x = class extends e {
	constructor(...e) {
		super(...e), this.api = "", this.artifact = "", this.linkToken = "", this.source = "", this.control = "", this.autoSend = !1, this.poll = p, this.outDataProvider = "", this.state = b(), this.zip = null, this.seenZip = /* @__PURE__ */ new Set(), this.unsubs = [], this.triggers = {
			send: new c(),
			forget: new c()
		}, this.timer = null, this.abort = null, this.busy = !1;
	}
	createRenderRoot() {
		return this;
	}
	get out() {
		return this.outDataProvider || `${this.id || "reconstruct"}State`;
	}
	get storageKey() {
		return `sonic-reconstruct:${this.artifact}:${this.id || "reconstruct"}`;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.listen(), this.publish(), queueMicrotask(() => this.resume());
	}
	disconnectedCallback() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.stopPolling(), this.abort?.abort(), this.abort = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("control")) && this.listen(), (e.has("artifact") || e.has("api")) && e.get("artifact") !== void 0 && this.resume();
	}
	client() {
		return !h.test(this.artifact) || this.api && !/^https?:\/\//i.test(this.api) ? null : new d({
			api: this.api,
			artifact: this.artifact,
			linkToken: this.linkToken || void 0
		});
	}
	listen() {
		for (let e of this.unsubs) e();
		if (this.unsubs = [], this.source) {
			let e = a(r(this.source).get?.());
			e && typeof e == "object" && typeof e.url == "string" && this.onSource(e, !1), this.unsubs.push(s(this.source, (e) => this.onSource(e, !0)));
		}
		this.control && (this.triggers.send.reset(), this.triggers.forget.reset(), this.unsubs.push(s(this.control, (e) => this.onControl(e))));
	}
	onSource(e, t) {
		let n = e && typeof e == "object" ? e : null, i = n && typeof n.url == "string" ? n.url : "";
		if (!i) return;
		let a = r(this.source).get?.(), o = a?.blob instanceof Blob ? a.blob : n?.blob instanceof Blob ? n.blob : null;
		this.zip = {
			url: i,
			blob: o,
			name: typeof n?.name == "string" ? n.name : "photos.zip"
		}, t && this.autoSend && !this.seenZip.has(i) && this.send(), this.seenZip.add(i);
	}
	onControl(e) {
		let t = e && typeof e == "object" ? e : {};
		this.triggers.send.feed(t.send) && this.send(), this.triggers.forget.feed(t.forget) && this.forget();
	}
	async send() {
		if (this.busy || this.state.status === "uploading") return;
		let e = this.client();
		if (!e) {
			this.fail("envoi indisponible ici (aperçu, ou artefact non publié)");
			return;
		}
		if (!this.zip) {
			this.fail("aucun ZIP à envoyer : exportez d’abord le jeu de photos");
			return;
		}
		if (!/^(blob:|data:application\/zip)/.test(this.zip.url) && !this.zip.blob) {
			this.fail("source : seul un ZIP produit dans la page est envoyé");
			return;
		}
		this.busy = !0, this.stopPolling(), this.abort?.abort();
		let t = new AbortController();
		this.abort = t;
		try {
			let n = this.zip.blob ?? await (await fetch(this.zip.url)).blob();
			if (n.size > m) throw Error(`ZIP trop lourd (${Math.round(n.size / 1e6)} Mo, 160 Mo au plus) : moins de photos`);
			this.state = {
				...b(),
				status: "uploading",
				label: _.uploading
			}, this.publish();
			let r = await e.upload(n, (e) => {
				this.state = {
					...this.state,
					uploaded: e,
					progress: y("uploading", e, 0)
				}, this.publish();
			}, t.signal);
			this.remember(r.id), this.apply(e, r);
		} catch (e) {
			t.signal.aborted || this.fail(e instanceof Error ? e.message : String(e));
		} finally {
			this.busy = !1;
		}
	}
	forget() {
		this.stopPolling(), this.abort?.abort(), this.remember(null), this.state = b(), this.publish();
	}
	resume() {
		if (this.state.id || this.busy) return;
		let e = null;
		try {
			e = globalThis.localStorage?.getItem(this.storageKey) ?? null;
		} catch {
			e = null;
		}
		let t = this.client();
		e && g.test(e) && t && (this.state = {
			...this.state,
			id: e,
			status: "queued",
			label: _.queued
		}, this.publish(), this.refresh(t, e));
	}
	remember(e) {
		try {
			e ? globalThis.localStorage?.setItem(this.storageKey, e) : globalThis.localStorage?.removeItem(this.storageKey);
		} catch {}
	}
	async refresh(e, t) {
		try {
			this.apply(e, await e.status(t));
		} catch (n) {
			if (n instanceof l && n.status === 404) {
				this.remember(null), this.state = {
					...b(),
					status: "expired",
					label: _.expired,
					error: n.message
				}, this.publish();
				return;
			}
			this.schedule(e, t, Math.max(p, this.pollMs() * 3));
		}
	}
	apply(e, t) {
		let n = t.state, r = t.step ?? null, i = n === "uploading" ? t.parts ? (t.received ?? 0) / t.parts : 0 : 1, a = n === "done", o = new Set(t.files ?? []), s = a && o.has("points.ply") ? e.fileUrl(t.id, "points.ply") : "", c = a && o.has("dataset.zip") ? e.fileUrl(t.id, "dataset.zip") : "", l = t.id.slice(0, 8);
		this.state = {
			status: n,
			step: r,
			label: v(n, r),
			progress: y(n, i, t.progress ?? 0),
			uploaded: i,
			position: t.position ?? null,
			images: t.images ?? null,
			placed: t.placed ?? null,
			stats: t.stats ?? null,
			error: t.error ?? null,
			id: t.id,
			expiresAt: t.expiresAt ?? null,
			asset: s ? {
				kind: "splat",
				format: "ply",
				url: s,
				name: `reconstruction-${l}-points.ply`,
				flip: !0
			} : null,
			points: s ? {
				url: s,
				name: `reconstruction-${l}-points.ply`,
				mime: "application/octet-stream"
			} : null,
			dataset: c ? {
				url: c,
				name: `reconstruction-${l}-colmap.zip`,
				mime: "application/zip"
			} : null
		}, this.publish(), n === "queued" || n === "running" || n === "uploading" ? this.schedule(e, t.id, this.pollMs()) : this.stopPolling();
	}
	pollMs() {
		return Math.max(1e3, Math.min(6e4, Number(this.poll) || 3e3));
	}
	schedule(e, t, n) {
		this.stopPolling(), this.isConnected && (this.timer = setTimeout(() => {
			this.timer = null, this.refresh(e, t);
		}, n));
	}
	stopPolling() {
		this.timer && clearTimeout(this.timer), this.timer = null;
	}
	fail(e) {
		this.state = {
			...this.state,
			status: "error",
			label: _.error,
			error: e
		}, this.publish();
	}
	publish() {
		i(this.out, { ...this.state });
	}
};
f([n({ type: String })], x.prototype, "api", void 0), f([n({ type: String })], x.prototype, "artifact", void 0), f([n({
	type: String,
	attribute: "link-token"
})], x.prototype, "linkToken", void 0), f([n({ type: String })], x.prototype, "source", void 0), f([n({ type: String })], x.prototype, "control", void 0), f([n({
	type: Boolean,
	attribute: "auto-send"
})], x.prototype, "autoSend", void 0), f([n({ type: Number })], x.prototype, "poll", void 0), f([n({
	type: String,
	attribute: "out-data-provider"
})], x.prototype, "outDataProvider", void 0), x = f([t("sonic-reconstruct")], x);
export { u as RESULT_FILES, l as ReconstructApiError, d as ReconstructClient, x as SonicReconstruct, v as labelOf, y as overallProgress };
