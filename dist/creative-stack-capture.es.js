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
}, l = [
	{
		name: "haut",
		label: "Au-dessus",
		minBeta: -90,
		maxBeta: 40
	},
	{
		name: "plongee",
		label: "En plongée",
		minBeta: 40,
		maxBeta: 70
	},
	{
		name: "hauteur",
		label: "À hauteur",
		minBeta: 70,
		maxBeta: 180
	}
];
function u(e) {
	return (e % 360 + 360) % 360;
}
function d(e, t) {
	return Math.floor(u(e) / (360 / t)) % t;
}
function f(e) {
	for (let t = 0; t < l.length; t++) if (e >= l[t].minBeta && e < l[t].maxBeta) return t;
	return l.length - 1;
}
function p(e, t) {
	let n = Math.abs(u(e) - u(t));
	return n > 180 ? 360 - n : n;
}
function m(e, t, n) {
	let r = Math.max(4, Math.min(72, Math.round(t) || 24)), i = l.map(() => Array(r).fill(0));
	for (let t of e) t.heading == null || t.pitch == null || t.blurry || i[f(t.pitch)][d(t.heading, r)]++;
	let a = l.map((e, t) => {
		let n = i[t].reduce((e, t) => e + t, 0), a = i[t].filter((e) => e > 0).length;
		return {
			name: e.name,
			label: e.label,
			filled: i[t],
			count: n,
			ratio: a / r
		};
	}), o = i.reduce((e, t) => e + t.filter((e) => e > 0).length, 0), s = null, c = null;
	if (n && n.heading != null && n.pitch != null) {
		s = d(n.heading, r);
		let e = i[f(n.pitch)];
		for (let t = 0; t < r; t++) {
			let n = (s + t) % r;
			if (!e[n]) {
				c = n;
				break;
			}
		}
	}
	return {
		sectors: r,
		rings: a,
		ratio: o / (r * l.length),
		here: s,
		next: c
	};
}
var h = /* @__PURE__ */ new Set([
	"file_name",
	"id",
	"seq",
	"url",
	"mime",
	"width",
	"height",
	"bytes",
	"t",
	"taken_at"
]);
function g(e) {
	let t = {};
	if (!e || typeof e != "object" || Array.isArray(e)) return t;
	for (let [n, r] of Object.entries(e)) {
		if (Object.keys(t).length >= 16) break;
		/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(n) && !h.has(n) && (typeof r == "string" ? t[n] = r.slice(0, 200) : (typeof r == "number" && Number.isFinite(r) || typeof r == "boolean") && (t[n] = r));
	}
	return t;
}
function _(e, t = "capture") {
	return e.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || t;
}
function v(e) {
	return /png/.test(e) ? "png" : /webp/.test(e) ? "webp" : "jpg";
}
function y(e, t) {
	let n = _(t.name), r = Math.max(4, String(e.length).length);
	return e.map((e, i) => {
		let a = t.labelKey && e.meta[t.labelKey] !== void 0 && e.meta[t.labelKey] !== "" ? _(String(e.meta[t.labelKey]), "sans-etiquette") : "", o = String(i + 1).padStart(r, "0");
		return `images/${a ? a + "/" : ""}${n}-${o}.${v(e.mime)}`;
	});
}
function b(e, t) {
	if (e == null || !Number.isFinite(e)) return null;
	let n = 10 ** t;
	return Math.round(e * n) / n;
}
function x(e, t) {
	let n = {
		file_name: t,
		...e.meta
	};
	return n.taken_at = new Date(e.t).toISOString(), n.width = e.width, n.height = e.height, e.heading != null && (n.heading = b(e.heading, 1)), e.pitch != null && (n.pitch = b(e.pitch, 1)), e.roll != null && (n.roll = b(e.roll, 1)), e.lat != null && e.lon != null && (n.latitude = b(e.lat, 6), n.longitude = b(e.lon, 6), e.accuracy != null && (n.gps_accuracy_m = b(e.accuracy, 0))), e.sharpness != null && (n.sharpness = b(e.sharpness, 1)), n.blurry = e.blurry, n;
}
function S(e, t, n) {
	let r = _(e.name);
	return [
		`# ${e.name || r}`,
		"",
		`${t} photo${t > 1 ? "s" : ""} prise${t > 1 ? "s" : ""} le ${e.created.toISOString().slice(0, 10)}, avec l'orientation du téléphone et une mesure de netteté.`,
		"",
		"- `images/` : les photos" + (n.length ? `, rangées par étiquette (${n.slice(0, 12).join(", ")}${n.length > 12 ? "…" : ""})` : "") + ".",
		"- `metadata.jsonl` : une ligne par photo (`file_name`, cap `heading`, inclinaison `pitch`, roulis `roll`, netteté `sharpness`, `blurry`, position si elle a été demandée, champs saisis).",
		"- `capture.json` : les mêmes informations en un seul document.",
		"",
		"## Entraîner un modèle (Hugging Face)",
		"",
		"```python",
		"from datasets import load_dataset",
		`ds = load_dataset("imagefolder", data_dir="${r}")`,
		"```",
		"",
		"Les sous-dossiers de `images/` deviennent la colonne `label` ; les colonnes de `metadata.jsonl` s'ajoutent.",
		"",
		"## Reconstruire l'objet en 3D (photogrammétrie, Gaussian splats)",
		"",
		"```bash",
		"colmap automatic_reconstructor --workspace_path . --image_path images",
		"ns-process-data images --data images --output-dir nerfstudio",
		"```",
		"",
		"COLMAP calcule la position de chaque prise ; nerfstudio (`ns-train splatfacto`) ou Postshot en tirent des Gaussian splats.",
		"L'orientation du téléphone n'est qu'indicative : elle aide à vérifier qu'on a fait le tour de l'objet."
	].join("\n") + "\n";
}
function C(e, t, n) {
	let r = e.map((e, n) => ({
		f: e,
		d: t[n]
	})).filter((e) => e.d && (n.includeBlurry || !e.f.blurry)), i = r.map((e) => e.f), a = y(i, n), o = _(n.name), s = new TextEncoder(), c = i.map((e, t) => x(e, a[t])), l = n.labelKey ? [...new Set(i.map((e) => e.meta[n.labelKey]).filter((e) => e !== void 0 && e !== "").map(String))] : [], u = r.map((e, t) => ({
		name: `${o}/${a[t]}`,
		data: e.d,
		date: new Date(e.f.t)
	}));
	return u.push({
		name: `${o}/metadata.jsonl`,
		data: s.encode(c.map((e) => JSON.stringify(e)).join("\n") + (c.length ? "\n" : "")),
		date: n.created
	}), u.push({
		name: `${o}/capture.json`,
		data: s.encode(JSON.stringify({
			format: "sonic-capture/1",
			name: n.name || o,
			created: n.created.toISOString(),
			count: i.length,
			labels: l,
			frames: c
		}, null, 1)),
		date: n.created
	}), u.push({
		name: `${o}/README.md`,
		data: s.encode(S(n, i.length, l)),
		date: n.created
	}), u;
}
// src/addons/capture/quality.ts
function w(e, t, n) {
	if (t < 3 || n < 3 || e.length < t * n) return 0;
	let r = 0, i = 0, a = 0;
	for (let o = 1; o < n - 1; o++) for (let n = 1; n < t - 1; n++) {
		let s = o * t + n, c = e[s - 1] + e[s + 1] + e[s - t] + e[s + t] - 4 * e[s];
		r += c, i += c * c, a++;
	}
	let o = r / a;
	return Math.max(0, i / a - o * o);
}
function T(e, t, n) {
	let r = new Uint8Array(t * n);
	for (let t = 0, n = 0; t < r.length; t++, n += 4) r[t] = (e[n] * 299 + e[n + 1] * 587 + e[n + 2] * 114) / 1e3;
	return r;
}
function E(e) {
	if (!e.length) return 0;
	let t = 0;
	for (let n = 0; n < e.length; n++) t += e[n];
	return t / e.length;
}
// src/addons/capture/zip.ts
var D = 65535, ee = 4294967295, O = null;
function k() {
	if (O) return O;
	O = /* @__PURE__ */ new Uint32Array(256);
	for (let e = 0; e < 256; e++) {
		let t = e;
		for (let e = 0; e < 8; e++) t = t & 1 ? 3988292384 ^ t >>> 1 : t >>> 1;
		O[e] = t >>> 0;
	}
	return O;
}
function A(e) {
	let t = k(), n = 4294967295;
	for (let r = 0; r < e.length; r++) n = t[(n ^ e[r]) & 255] ^ n >>> 8;
	return (n ^ 4294967295) >>> 0;
}
function j(e) {
	let t = Math.min(2107, Math.max(1980, e.getFullYear()));
	return {
		time: e.getHours() << 11 | e.getMinutes() << 5 | e.getSeconds() >> 1,
		date: t - 1980 << 9 | e.getMonth() + 1 << 5 | e.getDate()
	};
}
function M(e) {
	return e.replace(/\\/g, "/").split("/").map((e) => e.replace(/[\u0000-\u001f\u007f:*?"<>|]/g, "_").trim()).filter((e) => e && e !== "." && e !== "..").join("/") || "fichier";
}
function N(e) {
	if (e.length > D) throw Error(`archive : ${D} fichiers au plus`);
	let t = new TextEncoder(), n = e.map((e) => {
		let n = t.encode(M(e.name)), { time: r, date: i } = j(e.date ?? /* @__PURE__ */ new Date());
		return {
			name: n,
			data: e.data,
			crc: A(e.data),
			time: r,
			date: i
		};
	}), r = n.reduce((e, t) => e + 30 + t.name.length + t.data.length, 0) + n.reduce((e, t) => e + 46 + t.name.length, 0) + 22;
	if (r > ee) throw Error("archive : 4 Go au plus");
	let i = new Uint8Array(r), a = new DataView(i.buffer), o = 0, s = [];
	for (let e of n) s.push(o), a.setUint32(o, 67324752, !0), a.setUint16(o + 4, 20, !0), a.setUint16(o + 6, 2048, !0), a.setUint16(o + 8, 0, !0), a.setUint16(o + 10, e.time, !0), a.setUint16(o + 12, e.date, !0), a.setUint32(o + 14, e.crc, !0), a.setUint32(o + 18, e.data.length, !0), a.setUint32(o + 22, e.data.length, !0), a.setUint16(o + 26, e.name.length, !0), a.setUint16(o + 28, 0, !0), i.set(e.name, o + 30), i.set(e.data, o + 30 + e.name.length), o += 30 + e.name.length + e.data.length;
	let c = o;
	return n.forEach((e, t) => {
		a.setUint32(o, 33639248, !0), a.setUint16(o + 4, 798, !0), a.setUint16(o + 6, 20, !0), a.setUint16(o + 8, 2048, !0), a.setUint16(o + 10, 0, !0), a.setUint16(o + 12, e.time, !0), a.setUint16(o + 14, e.date, !0), a.setUint32(o + 16, e.crc, !0), a.setUint32(o + 20, e.data.length, !0), a.setUint32(o + 24, e.data.length, !0), a.setUint16(o + 28, e.name.length, !0), a.setUint16(o + 30, 0, !0), a.setUint16(o + 32, 0, !0), a.setUint16(o + 34, 0, !0), a.setUint16(o + 36, 0, !0), a.setUint32(o + 38, 33188 << 16 >>> 0, !0), a.setUint32(o + 42, s[t], !0), i.set(e.name, o + 46), o += 46 + e.name.length;
	}), a.setUint32(o, 101010256, !0), a.setUint16(o + 4, 0, !0), a.setUint16(o + 6, 0, !0), a.setUint16(o + 8, n.length, !0), a.setUint16(o + 10, n.length, !0), a.setUint32(o + 12, o - c, !0), a.setUint32(o + 16, c, !0), a.setUint16(o + 20, 0, !0), i;
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function P(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
var F = 2e3, I = 419430400, L = 1073741824, R = 256, z = 450;
function B(e) {
	let t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : NaN;
	return Number.isFinite(t) ? t : null;
}
function te(e) {
	let t = e && typeof e == "object" ? e : {}, n = B(t.alpha), r = B(t.beta), i = B(t.gamma);
	return {
		heading: n == null ? null : u(360 - n),
		pitch: r,
		roll: i
	};
}
async function ne(e) {
	if (typeof createImageBitmap != "function") return {
		sharpness: null,
		level: null,
		width: 0,
		height: 0
	};
	try {
		let t = await createImageBitmap(e), n = t.width, r = t.height, i = Math.min(R, n), a = Math.max(3, Math.round(r * i / Math.max(1, n))), o = (typeof OffscreenCanvas == "function" ? new OffscreenCanvas(i, a) : Object.assign(document.createElement("canvas"), {
			width: i,
			height: a
		})).getContext("2d", { willReadFrequently: !0 });
		if (!o) return t.close(), {
			sharpness: null,
			level: null,
			width: n,
			height: r
		};
		o.drawImage(t, 0, 0, i, a), t.close();
		let s = T(o.getImageData(0, 0, i, a).data, i, a);
		return {
			sharpness: w(s, i, a),
			level: E(s),
			width: n,
			height: r
		};
	} catch {
		return {
			sharpness: null,
			level: null,
			width: 0,
			height: 0
		};
	}
}
var V = class extends e {
	constructor(...e) {
		super(...e), this.source = "", this.orientationFrom = "", this.geoFrom = "", this.metaFrom = "", this.labelKey = "label", this.name = "capture", this.sectors = 24, this.minSharpness = 40, this.rejectBlurry = !1, this.includeBlurry = !1, this.maxFrames = 300, this.maxBytes = I, this.cameraControl = "", this.autoStep = 15, this.auto = !1, this.control = "", this.outDataProvider = "", this.exportProvider = "", this.frames = [], this.seen = /* @__PURE__ */ new Set(), this.pose = {
			heading: null,
			pitch: null,
			roll: null
		}, this.geo = {
			lat: null,
			lon: null,
			accuracy: null
		}, this.meta = {}, this.autoOn = !1, this.lastAutoHeading = null, this.lastAutoAt = 0, this.queue = Promise.resolve(), this.pending = 0, this.seq = 0, this.error = null, this.exporting = !1, this.exports = 0, this.exportInfo = null, this.exportUrl = "", this.unsubs = [], this.triggers = {
			clear: new c(),
			remove: new c(),
			export: new c()
		};
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.autoOn = this.auto, this.listen(), this.publish();
	}
	disconnectedCallback() {
		for (let e of this.unsubs) e();
		this.unsubs = [];
		for (let e of this.frames) URL.revokeObjectURL(e.url);
		this.frames = [], this.exportUrl && URL.revokeObjectURL(this.exportUrl), this.exportUrl = "", super.disconnectedCallback();
	}
	updated(e) {
		[
			"source",
			"orientationFrom",
			"geoFrom",
			"metaFrom",
			"control"
		].some((t) => e.has(t)) && this.listen(), e.has("auto") && e.get("auto") !== void 0 && (this.autoOn = this.auto, this.publish());
	}
	limits() {
		return {
			maxFrames: Math.max(1, Math.min(F, Math.round(Number(this.maxFrames) || 300))),
			maxBytes: Math.max(1048576, Math.min(L, Math.round(Number(this.maxBytes) || 419430400)))
		};
	}
	listen() {
		for (let e of this.unsubs) e();
		if (this.unsubs = [], this.source) {
			let e = a(r(this.source).get?.());
			e && typeof e == "object" && typeof e.url == "string" && this.seen.add(e.url), this.unsubs.push(s(this.source, (e) => this.onSource(e)));
		}
		this.orientationFrom && this.unsubs.push(s(this.orientationFrom, (e) => {
			this.pose = te(e), this.onPose();
		})), this.geoFrom && this.unsubs.push(s(this.geoFrom, (e) => {
			let t = e && typeof e == "object" ? e : {};
			this.geo = {
				lat: B(t.lat),
				lon: B(t.lon),
				accuracy: B(t.accuracy)
			};
		})), this.metaFrom && this.unsubs.push(s(this.metaFrom, (e) => {
			this.meta = g(e);
		})), this.control && this.unsubs.push(s(this.control, (e) => this.onControl(e)));
	}
	onSource(e) {
		let t = e && typeof e == "object" ? e : null, n = t && typeof t.url == "string" ? t.url : "";
		if (!n || this.seen.has(n)) return;
		if (this.seen.add(n), !/^(blob:|data:image\/)/.test(n)) {
			this.fail("source : seules les images produites dans la page (blob: ou data:image) sont acceptées");
			return;
		}
		let r = { ...this.pose }, i = { ...this.geo }, a = { ...this.meta }, o = Date.now(), s = t?.blob instanceof Blob ? t.blob : null;
		this.pending++, this.publish(), this.queue = this.queue.then(() => this.add(n, s, r, i, a, o)).finally(() => {
			this.pending--, this.publish();
		});
	}
	async add(e, t, n, r, i, a) {
		let o = this.limits();
		if (this.frames.length >= o.maxFrames) {
			this.fail(`${o.maxFrames} photos au plus : exportez puis videz le jeu`);
			return;
		}
		let s;
		try {
			s = t ?? await (await fetch(e)).blob();
		} catch {
			this.fail("photo illisible (déjà libérée par la caméra ?)");
			return;
		}
		if (!/^image\/(jpeg|png|webp)$/.test(s.type)) {
			this.fail(`format refusé : ${s.type || "inconnu"} (JPEG, PNG ou WebP)`);
			return;
		}
		if (this.frames.reduce((e, t) => e + t.bytes, 0) + s.size > o.maxBytes) {
			this.fail(`${Math.round(o.maxBytes / 1e6)} Mo au plus : exportez puis videz le jeu`);
			return;
		}
		let c = await ne(s), l = c.sharpness != null && c.sharpness < Math.max(0, Number(this.minSharpness) || 0);
		if (l && this.rejectBlurry) {
			this.fail("photo floue écartée : tenez le téléphone immobile une seconde");
			return;
		}
		this.seq++;
		let u = {
			id: `p${a.toString(36)}${this.seq.toString(36)}`,
			seq: this.seq,
			url: URL.createObjectURL(s),
			mime: s.type,
			width: c.width,
			height: c.height,
			bytes: s.size,
			t: a,
			heading: n.heading,
			pitch: n.pitch,
			roll: n.roll,
			lat: r.lat,
			lon: r.lon,
			accuracy: r.accuracy,
			sharpness: c.sharpness,
			level: c.level,
			blurry: l,
			meta: i,
			blob: s
		};
		this.frames.push(u), this.error = null;
	}
	onPose() {
		if (this.autoOn && this.cameraControl && this.pose.heading != null && this.pending === 0) {
			let e = performance.now(), t = Math.max(2, Math.min(90, Number(this.autoStep) || 15));
			if ((this.lastAutoHeading == null || p(this.pose.heading, this.lastAutoHeading) >= t) && e - this.lastAutoAt >= z) {
				this.lastAutoAt = e, this.lastAutoHeading = this.pose.heading;
				let t = a(r(this.cameraControl).get?.()) ?? {}, n = B(t.snapshot) ?? 0;
				i(this.cameraControl, {
					...t && typeof t == "object" ? t : {},
					snapshot: n + 1
				});
			}
		}
		this.publish();
	}
	onControl(e) {
		let t = e && typeof e == "object" ? e : {};
		if (typeof t.auto == "boolean" && t.auto !== this.autoOn && (this.autoOn = t.auto, this.lastAutoHeading = null), this.triggers.clear.feed(t.clear) && this.clear(), this.triggers.remove.feed(t.remove)) {
			let e = t.remove?.id;
			typeof e == "string" && this.removeFrame(e);
		}
		this.triggers.export.feed(t.export) && this.exportZip(), this.publish();
	}
	clear() {
		for (let e of this.frames) URL.revokeObjectURL(e.url);
		this.frames = [], this.error = null, this.lastAutoHeading = null, this.publish();
	}
	removeFrame(e) {
		let t = this.frames.findIndex((t) => t.id === e);
		t < 0 || (URL.revokeObjectURL(this.frames[t].url), this.frames.splice(t, 1), this.publish());
	}
	async exportZip() {
		if (!this.exporting) {
			if (await this.queue, !this.frames.length) this.fail("aucune photo à exporter");
			else {
				this.exporting = !0, this.publish();
				try {
					let e = this.frames.slice(), t = await Promise.all(e.map(async (e) => new Uint8Array(await e.blob.arrayBuffer()))), n = /* @__PURE__ */ new Date(), r = C(e.map(({ blob: e, ...t }) => t), t, {
						name: this.name || "capture",
						labelKey: this.labelKey,
						includeBlurry: this.includeBlurry || this.rejectBlurry,
						created: n
					}), a = N(r), o = new Blob([a], { type: "application/zip" });
					this.exportUrl && URL.revokeObjectURL(this.exportUrl), this.exportUrl = URL.createObjectURL(o);
					let s = `${_(this.name || "capture")}-${n.toISOString().slice(0, 10)}.zip`;
					this.exports++, this.exportInfo = {
						name: s,
						bytes: o.size,
						files: r.length
					}, this.error = null, this.exportProvider && i(this.exportProvider, {
						url: this.exportUrl,
						name: s,
						mime: "application/zip"
					});
				} catch (e) {
					this.error = e instanceof Error ? e.message : "export impossible";
				} finally {
					this.exporting = !1, this.publish();
				}
			}
		}
	}
	fail(e) {
		this.error = e, this.publish();
	}
	getState() {
		let e = this.limits(), t = this.frames.map(({ blob: e, ...t }) => t), n = m(t, this.sectors, this.pose), r = this.pose;
		return {
			status: this.error ? "error" : this.exporting ? "exporting" : this.pending > 0 ? "busy" : t.length ? "ready" : "idle",
			error: this.error,
			count: t.length,
			bytes: t.reduce((e, t) => e + t.bytes, 0),
			sharp: t.filter((e) => !e.blurry).length,
			blurry: t.filter((e) => e.blurry).length,
			frames: t,
			last: t[t.length - 1] ?? null,
			coverage: n,
			pose: {
				heading: r.heading == null ? null : Math.round(r.heading),
				pitch: r.pitch == null ? null : Math.round(r.pitch),
				ring: r.pitch == null ? null : l[f(r.pitch)].name,
				sector: r.heading == null ? null : d(r.heading, n.sectors)
			},
			auto: this.autoOn,
			exports: this.exports,
			export: this.exportInfo,
			limits: e
		};
	}
	publish() {
		let e = this.getState();
		this.outDataProvider && i(this.outDataProvider, e), this.dispatchEvent(new CustomEvent("capture-state", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
};
P([n({ type: String })], V.prototype, "source", void 0), P([n({
	type: String,
	attribute: "orientation-from"
})], V.prototype, "orientationFrom", void 0), P([n({
	type: String,
	attribute: "geo-from"
})], V.prototype, "geoFrom", void 0), P([n({
	type: String,
	attribute: "meta-from"
})], V.prototype, "metaFrom", void 0), P([n({
	type: String,
	attribute: "label-key"
})], V.prototype, "labelKey", void 0), P([n({ type: String })], V.prototype, "name", void 0), P([n({ type: Number })], V.prototype, "sectors", void 0), P([n({
	type: Number,
	attribute: "min-sharpness"
})], V.prototype, "minSharpness", void 0), P([n({
	type: Boolean,
	attribute: "reject-blurry"
})], V.prototype, "rejectBlurry", void 0), P([n({
	type: Boolean,
	attribute: "include-blurry"
})], V.prototype, "includeBlurry", void 0), P([n({
	type: Number,
	attribute: "max-frames"
})], V.prototype, "maxFrames", void 0), P([n({
	type: Number,
	attribute: "max-bytes"
})], V.prototype, "maxBytes", void 0), P([n({
	type: String,
	attribute: "camera-control"
})], V.prototype, "cameraControl", void 0), P([n({
	type: Number,
	attribute: "auto-step"
})], V.prototype, "autoStep", void 0), P([n({ type: Boolean })], V.prototype, "auto", void 0), P([n({ type: String })], V.prototype, "control", void 0), P([n({
	type: String,
	attribute: "out-data-provider"
})], V.prototype, "outDataProvider", void 0), P([n({
	type: String,
	attribute: "export-provider"
})], V.prototype, "exportProvider", void 0), V = P([t("sonic-capture-set")], V);
// src/addons/capture/keyframes.ts
function H(e, t) {
	if (!Number.isFinite(e) || e <= 0 || t < 1) return [];
	let n = Math.max(e * .5, e - .05) / t;
	return Array.from({ length: t }, (e, t) => Math.round((t + .5) * n * 1e3) / 1e3);
}
function U(e, t) {
	if (!e || !t || e.length !== t.length || !e.length) return Infinity;
	let n = 0;
	for (let r = 0; r < e.length; r++) n += Math.abs(e[r] - t[r]);
	return n / e.length;
}
function W(e, t, n, r) {
	let i = Math.max(1, Math.min(t, Math.round(r))), a = Math.max(1, Math.round(n * i / Math.max(1, t))), o = new Uint8Array(i * a);
	for (let r = 0; r < a; r++) {
		let s = Math.floor(r * n / a), c = Math.max(s + 1, Math.floor((r + 1) * n / a));
		for (let n = 0; n < i; n++) {
			let a = Math.floor(n * t / i), l = Math.max(a + 1, Math.floor((n + 1) * t / i)), u = 0, d = 0;
			for (let n = s; n < c; n++) for (let r = a; r < l; r++) u += e[n * t + r], d++;
			o[r * i + n] = d ? Math.round(u / d) : 0;
		}
	}
	return {
		data: o,
		width: i,
		height: a
	};
}
function G(e, t) {
	let n = e.length, r = Math.max(1, Math.min(n, Math.round(t.count) || 1)), i = Math.max(0, Number(t.minSharpness) || 0), a = Math.max(0, Number(t.minChange) || 0), o = [], s = 0;
	for (let t = 0; t < r; t++) {
		let a = Math.floor(t * n / r), c = Math.floor((t + 1) * n / r), l = -1, u = -Infinity;
		for (let t = a; t < c; t++) {
			let n = e[t].sharpness ?? 0;
			n > u && (u = n, l = t);
		}
		l < 0 || (i > 0 && e[l].sharpness != null && u < i ? s++ : o.push(l));
	}
	let c = [], l = 0;
	for (let t of o) {
		let n = c.length ? e[c[c.length - 1]] : null;
		n && a > 0 && U(n.thumb, e[t].thumb) < a ? l++ : c.push(t);
	}
	return {
		picked: c,
		blurry: s,
		still: l
	};
}
// src/addons/capture/video-frames.ts
var K, q = 256, J = 48, Y = 2e4, X = 8e3;
function Z(e, t) {
	let n = typeof OffscreenCanvas == "function" ? new OffscreenCanvas(e, t) : Object.assign(document.createElement("canvas"), {
		width: e,
		height: t
	});
	return {
		canvas: n,
		ctx: n.getContext("2d", { willReadFrequently: !0 })
	};
}
async function re(e, t) {
	return "convertToBlob" in e ? e.convertToBlob({
		type: "image/jpeg",
		quality: t
	}) : new Promise((n) => e.toBlob((e) => n(e), "image/jpeg", t));
}
function Q(e, t, n, r = "error") {
	return new Promise((i, a) => {
		let o = (n) => {
			clearTimeout(l), e.removeEventListener(t, s), e.removeEventListener(r, c), n();
		}, s = () => o(i), c = () => o(() => a(Error(r))), l = setTimeout(() => o(() => a(/* @__PURE__ */ Error("timeout"))), n);
		e.addEventListener(t, s), e.addEventListener(r, c);
	});
}
var $ = K = class extends e {
	constructor(...e) {
		super(...e), this.source = "", this.control = "", this.auto = !1, this.count = 120, this.density = 3, this.minSharpness = 40, this.minChange = 3, this.maxWidth = 1600, this.quality = .92, this.start = 0, this.end = 0, this.name = "", this.frameProvider = "", this.outDataProvider = "", this.ref = null, this.lastUrl = "", this.state = K.empty(), this.urls = [], this.run = 0, this.unsubs = [], this.triggers = {
			extract: new c(),
			stop: new c(),
			clear: new c()
		};
	}
	static empty() {
		return {
			status: "idle",
			error: null,
			progress: 0,
			video: null,
			candidates: 0,
			scanned: 0,
			picked: 0,
			blurry: 0,
			still: 0,
			extracted: 0,
			frames: [],
			last: null,
			runs: 0
		};
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.listen(), this.publish();
	}
	disconnectedCallback() {
		this.run++;
		for (let e of this.unsubs) e();
		this.unsubs = [], this.revoke(), super.disconnectedCallback();
	}
	updated(e) {
		["source", "control"].some((t) => e.has(t) && e.get(t) !== void 0) && this.listen();
	}
	stateKey() {
		return this.outDataProvider || `${this.id || "videoFrames"}State`;
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.source && this.unsubs.push(s(this.source, (e) => this.onSource(e))), this.control && this.unsubs.push(s(this.control, (e) => this.onControl(e)));
	}
	onSource(e) {
		let t = e && typeof e == "object" ? e : typeof e == "string" ? { url: e } : null, n = t && typeof t.url == "string" ? t.url : "";
		n && n !== this.lastUrl && (this.lastUrl = n, /^(blob:|data:video\/)/.test(n) ? (this.ref = {
			url: n,
			name: typeof t?.name == "string" ? t.name : ""
		}, this.state = {
			...K.empty(),
			runs: this.state.runs,
			frames: this.state.frames,
			last: this.state.last,
			extracted: this.state.extracted
		}, this.publish(), this.auto && this.extract()) : this.fail("source : seules les vidéos ouvertes ou filmées dans la page (blob:) sont acceptées"));
	}
	onControl(e) {
		let t = e && typeof e == "object" ? e : {};
		this.triggers.stop.feed(t.stop) && this.stop(), this.triggers.clear.feed(t.clear) && this.clear(), this.triggers.extract.feed(t.extract) && this.extract();
	}
	stop() {
		[
			"loading",
			"scanning",
			"extracting"
		].includes(this.state.status) && (this.run++, this.state = {
			...this.state,
			status: "stopped"
		}, this.publish());
	}
	clear() {
		this.run++, this.revoke(), this.state = {
			...K.empty(),
			runs: this.state.runs,
			video: this.state.video
		}, this.publish();
	}
	revoke() {
		for (let e of this.urls) URL.revokeObjectURL(e);
		this.urls = [];
	}
	opts() {
		let e = (e, t, n, r) => {
			let i = Number(e);
			return Math.min(r, Math.max(n, Number.isFinite(i) && i !== 0 ? i : t));
		};
		return {
			count: Math.round(e(this.count, 120, 8, 300)),
			density: Math.round(e(this.density, 3, 1, 8)),
			minSharpness: Math.max(0, Number(this.minSharpness) || 0),
			minChange: Math.max(0, Math.min(255, Number(this.minChange) || 0)),
			maxWidth: Math.round(e(this.maxWidth, 1600, 160, 3840)),
			quality: e(this.quality, .92, .5, 1)
		};
	}
	async extract() {
		let e = this.ref;
		if (!e) {
			this.fail("aucune vidéo : ouvrez ou filmez une vidéo d'abord");
			return;
		}
		if (typeof document > "u") {
			this.fail("vidéo illisible ici");
			return;
		}
		let t = ++this.run, n = () => t === this.run && this.isConnected, r = this.opts();
		this.revoke(), this.state = {
			...K.empty(),
			status: "loading",
			runs: this.state.runs + 1
		}, this.publish();
		let a = document.createElement("video");
		a.muted = !0, a.playsInline = !0, a.preload = "auto";
		try {
			let t = Q(a, "loadeddata", Y);
			a.src = e.url;
			try {
				await t;
			} catch {
				throw Error("vidéo illisible dans ce navigateur (essayez MP4 H.264 ou WebM)");
			}
			if (!n()) return;
			let o = await this.duration(a);
			if (!n()) return;
			let s = a.videoWidth, c = a.videoHeight;
			if (!o || !s || !c) throw Error("vidéo vide ou sans image");
			let l = Math.max(0, Math.min(o, Number(this.start) || 0)), u = (Number(this.end) > l ? Math.min(o, Number(this.end)) : o) - l;
			if (u <= .2) throw Error("partie utile trop courte");
			let d = H(u, Math.min(900, r.count * r.density)).map((e) => l + e);
			this.state = {
				...this.state,
				status: "scanning",
				video: {
					name: e.name,
					duration: o,
					width: s,
					height: c
				},
				candidates: d.length
			}, this.publish();
			let f = Math.min(q, s), p = Math.max(3, Math.round(c * f / s)), m = Z(f, p);
			if (!m.ctx) throw Error("canvas indisponible");
			let h = [];
			for (let e = 0; e < d.length; e++) {
				if (await this.seek(a, d[e]), !n()) return;
				m.ctx.drawImage(a, 0, 0, f, p);
				let t = null, r = null;
				try {
					let e = T(m.ctx.getImageData(0, 0, f, p).data, f, p);
					t = w(e, f, p), r = W(e, f, p, J).data;
				} catch {}
				h.push({
					t: d[e],
					sharpness: t,
					thumb: r
				}), (e % 4 == 3 || e === d.length - 1) && (this.state = {
					...this.state,
					scanned: e + 1,
					progress: (e + 1) / d.length * .6
				}, this.publish());
			}
			let g = G(h, {
				count: r.count,
				minSharpness: r.minSharpness,
				minChange: r.minChange
			});
			if (!g.picked.length) throw Error("aucune image assez nette : filmez plus lentement, avec plus de lumière");
			this.state = {
				...this.state,
				status: "extracting",
				picked: g.picked.length,
				blurry: g.blurry,
				still: g.still
			}, this.publish();
			let v = Math.min(r.maxWidth, s), y = Math.round(c * v / s), b = Z(v, y);
			if (!b.ctx) throw Error("canvas indisponible");
			let x = _(this.name || e.name.replace(/\.[a-z0-9]+$/i, "") || "video"), S = [];
			for (let e = 0; e < g.picked.length; e++) {
				let t = h[g.picked[e]];
				if (await this.seek(a, t.t), !n()) return;
				b.ctx.drawImage(a, 0, 0, v, y);
				let o = await re(b.canvas, r.quality);
				if (!n()) return;
				if (!o) throw Error("encodage JPEG impossible");
				let s = URL.createObjectURL(o);
				this.urls.push(s);
				let c = {
					url: s,
					name: `${x}-${String(e + 1).padStart(4, "0")}.jpg`,
					t: Math.round(t.t * 1e3) / 1e3,
					sharpness: t.sharpness == null ? null : Math.round(t.sharpness),
					width: v,
					height: y
				};
				S.push(c), this.frameProvider && i(this.frameProvider, {
					url: s,
					name: c.name,
					mime: "image/jpeg",
					width: v,
					height: y,
					t: c.t
				}), this.state = {
					...this.state,
					extracted: S.length,
					frames: S.slice(),
					last: c,
					progress: .6 + (e + 1) / g.picked.length * .4
				}, this.publish();
			}
			this.state = {
				...this.state,
				status: "done",
				progress: 1,
				error: null
			}, this.publish();
		} catch (e) {
			n() && this.fail(e instanceof Error ? e.message : "extraction impossible");
		} finally {
			a.removeAttribute("src"), a.load();
		}
	}
	async duration(e) {
		if (Number.isFinite(e.duration) && e.duration > 0) return e.duration;
		let t = Q(e, "durationchange", X).catch(() => void 0);
		return e.currentTime = 1e7, await t, await this.seek(e, 0), Number.isFinite(e.duration) ? e.duration : 0;
	}
	async seek(e, t) {
		if (Math.abs(e.currentTime - t) < 1e-4 && e.readyState >= 2) return;
		let n = Q(e, "seeked", X);
		e.currentTime = t;
		try {
			await n;
		} catch {
			throw Error("la vidéo ne se laisse pas parcourir (format non indexé ?)");
		}
	}
	fail(e) {
		this.state = {
			...this.state,
			status: "error",
			error: e
		}, this.publish();
	}
	getState() {
		return {
			...this.state,
			frames: this.state.frames.slice()
		};
	}
	publish() {
		let e = this.getState();
		i(this.stateKey(), e), this.dispatchEvent(new CustomEvent("video-frames-state", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
};
P([n({ type: String })], $.prototype, "source", void 0), P([n({ type: String })], $.prototype, "control", void 0), P([n({ type: Boolean })], $.prototype, "auto", void 0), P([n({ type: Number })], $.prototype, "count", void 0), P([n({ type: Number })], $.prototype, "density", void 0), P([n({
	type: Number,
	attribute: "min-sharpness"
})], $.prototype, "minSharpness", void 0), P([n({
	type: Number,
	attribute: "min-change"
})], $.prototype, "minChange", void 0), P([n({
	type: Number,
	attribute: "max-width"
})], $.prototype, "maxWidth", void 0), P([n({ type: Number })], $.prototype, "quality", void 0), P([n({ type: Number })], $.prototype, "start", void 0), P([n({ type: Number })], $.prototype, "end", void 0), P([n({ type: String })], $.prototype, "name", void 0), P([n({
	type: String,
	attribute: "frame-provider"
})], $.prototype, "frameProvider", void 0), P([n({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), $ = K = P([t("sonic-video-frames")], $);
export { l as RINGS, V as SonicCaptureSet, $ as SonicVideoFrames, H as candidateTimes, g as cleanMeta, m as coverage, A as crc32, C as datasetEntries, y as fileNames, p as headingDelta, w as laplacianVariance, U as meanAbsDiff, E as meanLevel, x as metadataRow, G as pickKeyframes, f as ringOf, M as safeZipPath, d as sectorOf, W as shrinkGray, _ as slug, T as toGray, N as zipStore };
