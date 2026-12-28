import { $ as e, A as t, B as n, C as r, D as i, E as a, F as o, G as s, H as c, I as l, J as u, K as d, L as f, M as p, N as m, O as h, P as g, Q as _, R as v, S as y, T as b, U as x, V as S, W as C, X as w, Y as ee, Z as te, _ as ne, a as re, at as ie, b as ae, c as oe, d as se, et as ce, f as le, g as ue, h as de, i as fe, it as pe, j as me, k as he, l as ge, m as _e, n as ve, nt as ye, o as be, p as xe, q as Se, r as Ce, rt as we, s as Te, tt as Ee, u as T, v as De, w as Oe, x as ke, y as Ae, z as je } from "./edit-G2U2Uwmr.js";
import { LitElement as E, css as D, html as O, nothing as Me, svg as Ne } from "lit";
import { customElement as k, property as A, query as Pe, state as Fe } from "lit/decorators.js";
import * as j from "three";
import { GLTFLoader as Ie } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls as Le } from "three/addons/controls/OrbitControls.js";
import Re from "jsonata";
import { PublisherManager as ze, PublisherProxy as Be, dp as Ve, get as He, set as Ue } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { StrictGetMode as We, getStrictGetMode as Ge } from "@supersoniks/concorde/utils/strictGet";
import { HTML as Ke, PublisherManager as qe } from "@supersoniks/concorde/utils";
import { Subscriber as Je } from "@supersoniks/concorde/mixins";
import { SonicToast as Ye } from "@supersoniks/concorde/toast";
import Xe from "@supersoniks/concorde/core/utils/HTML";
import { repeat as Ze } from "lit/directives/repeat.js";
import { templateContent as Qe } from "lit/directives/template-content.js";
import $e from "@supersoniks/concorde/core/utils/Objects";
import et from "@supersoniks/concorde/core/utils/url-pattern";
import "@supersoniks/concorde/if";
import "@supersoniks/concorde/value";
// src/shared/gestures.ts
function tt(e) {
	return e === "capture" || e === "cooperative" ? e : "auto";
}
function nt(e) {
	if (typeof window > "u" || typeof getComputedStyle != "function") return !1;
	let t = e.parentNode;
	for (; t;) {
		if (t instanceof ShadowRoot) {
			t = t.host;
			continue;
		}
		if (!(t instanceof Element) || t === document.documentElement || t === document.body) break;
		let e = getComputedStyle(t).overflowY;
		if ((e === "auto" || e === "scroll") && t.scrollHeight > t.clientHeight + 1) return !0;
		t = t.parentNode;
	}
	let n = document.scrollingElement ?? document.documentElement;
	return n ? getComputedStyle(document.body ?? n).overflowY !== "hidden" && n.scrollHeight > window.innerHeight + 1 : !1;
}
function rt(e, t) {
	return e === "cooperative" || e === "auto" && nt(t);
}
function it(e, t, n) {
	let r = rt(n, e), i = r ? "pan-y" : "none";
	e.style.touchAction = i;
	for (let e of t) e && (e.style.touchAction = i);
	return r;
}
// src/addons/3d/constants.ts
var M = {
	Orbit: "orbit",
	Perspective: "perspective",
	Ortho: "ortho",
	Map: "map",
	Eye: "yeux"
}, at = "image/jpeg", ot = .85, st = .5, ct = 524288, lt = 2097152, ut = 8 * Math.PI / 180, dt = [
	"src",
	"asset",
	"glb",
	"nodes",
	"camera",
	"fov",
	"exposure",
	"autoRotate",
	"minDistance",
	"maxDistance",
	"minPolar",
	"maxPolar",
	"play",
	"damping",
	"lookAt",
	"splatFx"
], ft = [
	"time",
	"frame",
	"ready",
	"loading",
	"status",
	"error",
	"hovering",
	"pointerX",
	"pointerY",
	"camX",
	"camY",
	"camZ",
	"targetX",
	"targetY",
	"targetZ",
	"zoom",
	"hitX",
	"hitY",
	"hitZ",
	"hitObjectId",
	"frameUrl",
	"snapshot",
	"frameSource",
	"moving"
];
// src/shared/mediaRef.ts
function pt(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.getFrameCanvas == "function" && typeof t.frameSeq == "number";
}
function mt(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.registerFrameConsumer == "function" && typeof t.unregisterFrameConsumer == "function";
}
var ht = class {
	constructor() {
		this.tokens = /* @__PURE__ */ new Map();
	}
	sync(e) {
		let t = /* @__PURE__ */ new Set();
		for (let n of e) n && mt(n) && t.add(n);
		for (let [e, n] of [...this.tokens]) t.has(e) || (mt(e) && e.unregisterFrameConsumer(n), this.tokens.delete(e));
		for (let e of t) {
			if (this.tokens.has(e)) continue;
			let t = {};
			e.registerFrameConsumer(t), this.tokens.set(e, t);
		}
	}
	clear() {
		this.sync([]);
	}
}, gt = "#__sonic_frame_", _t = /* @__PURE__ */ new Map();
function vt(e) {
	if (!e.startsWith(gt)) return null;
	let t = _t.get(e) ?? null;
	return t && !t.isConnected ? (_t.delete(e), null) : t;
}
function yt(e) {
	return typeof e == "string" && e.trim() || null;
}
function bt(e) {
	if (e == null || e === "") return null;
	if (typeof e == "string") return yt(e);
	if (typeof e != "object") return null;
	let t = e;
	return yt(t.url) ?? yt(t.blobUrl);
}
function xt(e) {
	for (let t of e) try {
		URL.revokeObjectURL(t);
	} catch {}
}
async function St(e) {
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
	let n = bt(t);
	return n ? St(n) : null;
}
// src/addons/3d/splats.ts
var Ct = () => import("./spark.module-BagtSSXJ.js"), wt = Ct, Tt = null, Et = null;
function Dt() {
	return Tt ??= wt().then((e) => Et = e, (e) => {
		throw Tt = null, Error(`chargement du moteur de splats impossible : ${String(e?.message ?? e)}`);
	}), Tt;
}
function Ot(e) {
	wt = e ?? Ct, Tt = null, Et = null;
}
var kt = [
	"ply",
	"spz",
	"splat",
	"ksplat",
	"sog"
];
function At(e) {
	let t = /\.([a-z0-9]+)$/i.exec(e.split(/[?#]/)[0])?.[1]?.toLowerCase() ?? "";
	return kt.includes(t) ? t : null;
}
function jt(e) {
	return e === "sog" ? "pcsogszip" : e;
}
var Mt = 4e6;
async function Nt(e, t, n) {
	if (!e.scene || !e.renderer) throw Error("splats : scène 3D indisponible");
	let r = await Dt();
	if (!e.sparkRenderer) {
		let t = !1, n = new r.SparkRenderer({
			renderer: e.renderer,
			onDirty: () => {
				t || (t = !0, requestAnimationFrame(() => {
					t = !1, e.render?.();
				}));
			}
		});
		e.scene.add(n), e.sparkRenderer = n;
	}
	let i = n.format ?? At(t), a = new r.SplatMesh({
		url: t,
		...i ? { fileType: jt(i) } : {},
		maxSplats: Mt
	});
	n.flip && a.quaternion.set(1, 0, 0, 0), a.userData.splat = !0;
	try {
		await a.initialized;
	} catch (e) {
		throw a.dispose?.(), Error(`splats illisibles (${i ?? "format inconnu"}) : ${String(e?.message ?? e)}`);
	}
	return a;
}
function Pt(e) {
	let t = e;
	return !t.userData?.splat || typeof t.getBoundingBox != "function" ? null : (t.updateWorldMatrix(!0, !1), t.getBoundingBox(!0).clone().applyMatrix4(t.matrixWorld));
}
function Ft(e) {
	e.userData?.splat && e.dispose?.();
}
function It(e) {
	let t = e.sparkRenderer;
	t && (t.removeFromParent(), t.dispose?.(), e.sparkRenderer = null);
}
function Lt() {
	return Et?.dyno ?? null;
}
var Rt = {
	create: Nt,
	formatOf: At,
	boundingBox: Pt,
	dispose: Ft,
	disposeRenderer: It,
	loadSpark: Dt,
	setLoader: Ot,
	dynoModule: Lt
}, zt = [
	"gltf",
	"glb",
	"obj",
	"ply",
	"splat",
	"url"
];
function Bt(e) {
	let t = e.split("?")[0].toLowerCase();
	return t.endsWith(".glb") ? "glb" : t.endsWith(".gltf") ? "gltf" : t.endsWith(".obj") ? "obj" : Rt.formatOf(t) ? "splat" : "url";
}
function Vt(e) {
	let t = (e ?? "").trim().toLowerCase();
	return t === M.Perspective || t === M.Ortho || t === M.Orbit || t === M.Map || t === M.Eye ? t : t === "eye" || t === "eyes" || t === "first-person" ? M.Eye : M.Orbit;
}
var Ht = /^data:model\/gltf-binary(?:;[^,]*)?;base64,/i;
function Ut(e) {
	let t = Ht.exec(e);
	return t ? e.slice(t[0].length).trim() : "";
}
function Wt(e) {
	let t = e.trim();
	return (Ut(t) || t).replace(/\s+/g, "");
}
function Gt(e) {
	if (e == null || e === "") return null;
	if (typeof e == "string") {
		let t = e.trim(), n = Ut(t);
		return n ? {
			kind: "glb",
			glb: n
		} : t ? {
			kind: Bt(t),
			url: t
		} : null;
	}
	if (typeof e != "object") return null;
	let t = e, n = bt(t), r = (typeof t.url == "string" ? t.url.trim() : "") || n || "", i = t.blob instanceof Blob ? t.blob : void 0, a = typeof t.glb == "string" ? Wt(t.glb) : "";
	if (!r && !i && !a) return null;
	let o = typeof t.kind == "string" ? t.kind.trim().toLowerCase() : "", s = typeof t.name == "string" ? t.name.trim() : "", c = typeof t.format == "string" ? t.format.trim().toLowerCase() : "", l = Rt.formatOf(`.${c}`) ?? (s ? Rt.formatOf(s) : null), u;
	u = zt.includes(o) ? o : l ? "splat" : r ? Bt(r) : "url";
	let d = { kind: u };
	return l && (d.format = l), t.flip === !0 && (d.flip = !0), a && (d.kind = "glb", d.glb = a), r && (d.url = r), i && (d.blob = i), t.morphTargets && typeof t.morphTargets == "object" && (d.morphTargets = t.morphTargets), d;
}
function Kt(e, t) {
	if (typeof e == "number" && Number.isFinite(e)) return e;
	if (typeof e == "string" && e.trim() !== "") {
		let t = Number(e);
		if (Number.isFinite(t)) return t;
	}
	return t;
}
function qt(e) {
	return e === !0 || e === 1 || e === "1" || e === "true" || e === "on";
}
var N = {
	cameraMode: Vt,
	asset: Gt,
	glb: Wt,
	guessKind: Bt,
	toNum: Kt,
	isFormFlagOn: qt
};
// src/addons/3d/playback.ts
function Jt(e) {
	return !!e.playOffscreen || e.frameConsumerCount > 0;
}
function Yt() {
	return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function Xt(e) {
	return e.xrPresenting || !e.play || !e.ready || !e.inView && !Jt(e) || !e.runtime || Yt() ? !1 : !e.playOnHover || e.hovering;
}
function Zt(e) {
	let t = e.autoRotate && e.play && !Yt() && (!e.playOnHover || e.hovering);
	e.runtime?.setAutoRotate(!!t);
}
function Qt(e) {
	e.raf &&= (cancelAnimationFrame(e.raf), 0);
}
function $t(e, t) {
	e.raf ||= requestAnimationFrame(t);
}
function en(e, t) {
	Zt(e), Xt(e) ? $t(e, t) : (Qt(e), e.ready && e.runtime?.render());
}
var tn = {
	prefersReducedMotion: Yt,
	shouldAnimate: Xt,
	wantsOffscreenPlay: Jt,
	syncAutoRotate: Zt,
	syncPlayback: en,
	stopLoop: Qt
};
// src/addons/3d/asset.ts
function nn(e, t, n) {
	if (e?.glb && e.maxBytes === void 0) {
		let r = "maxGlbBytes" in n ? Number(n.maxGlbBytes) : NaN, i = Number.isFinite(r) ? r : t.maxGlbBytes;
		e.maxBytes = i && i > 0 ? i : ct;
	}
	return e;
}
function rn(e, t) {
	let n = t?.get() ?? {};
	if (e.asset?.url || e.asset?.blob || e.asset?.glb) return nn(e.asset, e, n);
	if (e.glb) return nn(N.asset({ glb: e.glb }), e, n);
	let r = N.asset(e.src);
	if (r) return nn(r, e, n);
	if ("glb" in n && typeof n.glb == "string" && n.glb) return nn(N.asset({ glb: n.glb }), e, n);
	if ("asset" in n) {
		let t = N.asset(n.asset);
		if (t) return nn(t, e, n);
	}
	if ("src" in n) {
		let t = N.asset(n.src);
		if (t) return nn(t, e, n);
	}
	return e.monde && e.monde.trim() || "monde" in n && n.monde ? { empty: !0 } : null;
}
var an = { resolve: rn };
// src/addons/3d/publisher-listen.ts
function on(e, t) {
	return !!(e?._proxies_?.get(t))?.hasListener?.();
}
// src/addons/3d/frame-source.ts
function sn(e) {
	if (!e.ready) return;
	e.outPublisher || e.bindOutPublisher();
	let t = e.outPublisher;
	if (t && on(t, "frameSource")) try {
		t.frameSource?.set({ element: e });
	} catch {}
}
var cn = { maybePublish: sn };
// src/addons/3d/post-channels.ts
function ln(e, t, n) {
	let r = (e ?? "").trim() || (t ?? "").trim();
	if (!r) return n === 0 ? { kind: "scene" } : { kind: "none" };
	if (r.startsWith("#")) return {
		kind: "element",
		key: r
	};
	let i = r.toLowerCase();
	return i === "scene" ? { kind: "scene" } : i === "depth" ? { kind: "depth" } : i === "self" ? { kind: "self" } : i === "none" || i === "null" ? { kind: "none" } : i === "buffer-a" || i === "buffera" || i === "a" ? {
		kind: "buffer",
		buffer: "bufferA"
	} : i === "buffer-b" || i === "bufferb" || i === "b" ? {
		kind: "buffer",
		buffer: "bufferB"
	} : i === "buffer-c" || i === "bufferc" || i === "c" ? {
		kind: "buffer",
		buffer: "bufferC"
	} : i === "buffer-d" || i === "bufferd" || i === "d" ? {
		kind: "buffer",
		buffer: "bufferD"
	} : {
		kind: "url",
		url: r
	};
}
function un(e) {
	return Number.isFinite(e) ? Math.min(1, Math.max(.25, e)) : 1;
}
// src/addons/3d/post-bind.ts
var dn = /* @__PURE__ */ "postImage.postBufferA.postBufferB.postBufferC.postBufferD.postCommon.postImageCh0.postImageCh1.postImageCh2.postImageCh3.postBufferACh0.postBufferACh1.postBufferACh2.postBufferACh3.postBufferBCh0.postBufferBCh1.postBufferBCh2.postBufferBCh3.postBufferCCh0.postBufferCCh1.postBufferCCh2.postBufferCCh3.postBufferDCh0.postBufferDCh1.postBufferDCh2.postBufferDCh3.postScale".split(".");
function fn(e, t) {
	let n = [
		"",
		"",
		"",
		""
	], r = [
		"",
		"",
		"",
		""
	];
	return r = t === "image" ? [
		e.postImageCh0,
		e.postImageCh1,
		e.postImageCh2,
		e.postImageCh3
	] : t === "bufferA" ? [
		e.postBufferACh0,
		e.postBufferACh1,
		e.postBufferACh2,
		e.postBufferACh3
	] : t === "bufferB" ? [
		e.postBufferBCh0,
		e.postBufferBCh1,
		e.postBufferBCh2,
		e.postBufferBCh3
	] : t === "bufferC" ? [
		e.postBufferCCh0,
		e.postBufferCCh1,
		e.postBufferCCh2,
		e.postBufferCCh3
	] : [
		e.postBufferDCh0,
		e.postBufferDCh1,
		e.postBufferDCh2,
		e.postBufferDCh3
	], [
		0,
		1,
		2,
		3
	].map((e) => ln(r[e], n[e], e));
}
function pn(e) {
	if (!e.postImage.trim()) return null;
	let t = {
		common: e.postCommon,
		image: e.postImage,
		bufferA: e.postBufferA,
		bufferB: e.postBufferB,
		bufferC: e.postBufferC,
		bufferD: e.postBufferD
	}, n = /* @__PURE__ */ new Map();
	for (let t of [
		"bufferA",
		"bufferB",
		"bufferC",
		"bufferD",
		"image"
	]) n.set(t, fn(e, t));
	return {
		sources: t,
		channels: n,
		scale: un(e.postScale)
	};
}
function mn(e, t) {
	if (!t.startsWith("#")) return null;
	let n = vt(t);
	if (n) return n;
	let r = t.slice(1);
	if (!r || r.startsWith("__sonic_frame_")) return null;
	let i = e.getRootNode();
	if (i instanceof Document || i instanceof ShadowRoot) {
		let e = i.getElementById(r);
		if (e) return e;
	}
	return typeof document < "u" ? document.getElementById(r) : null;
}
function hn(e) {
	if (e.runtime) {
		e.runtime.setPostElementResolver((t) => mn(e, t));
		try {
			e.runtime.setPostConfig(pn(e)), e.errorMessage.startsWith("Post FX") && (e.errorMessage = "");
		} catch (t) {
			let n = t instanceof Error ? t.message : String(t);
			e.errorMessage = `Post FX: ${n}`;
			let r = t && typeof t == "object" && "pass" in t ? String(t.pass) : "image", i = t && typeof t == "object" && "infoLog" in t ? String(t.infoLog) : "";
			e.dispatchEvent(new CustomEvent("error", {
				detail: {
					message: n,
					pass: r,
					infoLog: i
				},
				bubbles: !0,
				composed: !0
			}));
			try {
				e.runtime.setPostConfig(null);
			} catch {}
		}
	}
}
function gn(e, t, n, r, i = [
	0,
	0,
	0,
	0
]) {
	e.runtime?.setPostFrame({
		time: t,
		timeDelta: n,
		frame: r,
		mouse: i,
		params: [
			e.param0,
			e.param1,
			e.param2,
			e.param3
		]
	});
}
function _n(e) {
	return dn.some((t) => e.has(t));
}
function vn(e, t) {
	let n = !1;
	for (let r of [
		"param0",
		"param1",
		"param2",
		"param3"
	]) if (r in t && typeof t[r] == "number") e[r] = t[r], n = !0;
	else if (r in t && typeof t[r] == "string") {
		let i = Number(t[r]);
		Number.isFinite(i) && (e[r] = i, n = !0);
	}
	for (let r of dn) {
		if (!(r in t)) continue;
		let i = t[r];
		r === "postScale" && (typeof i == "number" || typeof i == "string") ? (e.postScale = un(Number(i)), n = !0) : typeof i == "string" && (e[r] = i, n = !0);
	}
	n && hn(e);
}
var yn = {
	applyConfig: hn,
	syncFrame: gn,
	propsChanged: _n,
	applyFormPost: vn,
	POST_PROP_KEYS: dn
};
// src/addons/3d/status.ts
function bn(e) {
	return e.status === "error" ? e.errorMessage || "Erreur inconnue." : null;
}
function xn(e, t) {
	e.status = t;
	let n = bn(e);
	e.outPublisher || e.bindOutPublisher();
	let r = e.outPublisher;
	if (!r) return;
	let i = `${t}\n${n ?? ""}`;
	if (i !== e.lastStatusSig) {
		e.lastStatusSig = i, e.writingStatus = !0;
		try {
			r.status?.set(t), r.error?.set(n);
		} catch {} finally {
			e.writingStatus = !1;
		}
	}
}
var Sn = {
	set: xn,
	errorOf: bn
};
// src/addons/3d/reload.ts
function Cn(e) {
	return (Number.isFinite(e) ? e : 0) * Math.PI / 180;
}
async function wn(e) {
	if (!e.runtime) return;
	let t = ++e.loadToken;
	e.errorMessage = "", e.lastNodesJson = "", Sn.set(e, "loading");
	try {
		let n = e;
		if (!n.mondeParsed) {
			let e = (n.formPublisher?.get?.() ?? {}).monde;
			if (!e && n.monde?.trim()) try {
				e = JSON.parse(n.monde);
			} catch {
				e = null;
			}
			e && (n.mondeParsed = ue(e));
		}
		if (e.runtime.stageMonde(n.mondeParsed ?? null), await e.runtime.load(an.resolve(e, e.formPublisher)), t !== e.loadToken) return;
		e.ready = !0, e.startTime = performance.now(), e.frame = 0, e.lastFormOrbit = null, e.onFormMutation(), tn.syncAutoRotate(e), e.runtime.render(), e.frameSeq++, e.syncPlayback(), yn.applyConfig(e), cn.maybePublish(e), Sn.set(e, "ready"), e.dispatchEvent(new CustomEvent("ready", {
			detail: { ready: !0 },
			bubbles: !0,
			composed: !0
		}));
	} catch (n) {
		if (t !== e.loadToken) return;
		e.ready = !!e.runtime?.ready, En(e, n), Sn.set(e, "error"), e.syncPlayback();
	}
}
function Tn(e) {
	e.runtime?.setOrbitLimits({
		minDistance: e.minDistance,
		maxDistance: e.maxDistance,
		minPolar: Cn(e.minPolar),
		maxPolar: Cn(e.maxPolar)
	});
}
function En(e, t) {
	let n = t instanceof Error ? t.message : String(t);
	e.errorMessage = n, e.dispatchEvent(new CustomEvent("error", {
		detail: { message: n },
		bubbles: !0,
		composed: !0
	}));
}
var Dn = {
	run: wn,
	applyOrbitLimits: Tn,
	emitError: En,
	degToRad: Cn
};
// src/addons/3d/orbit.ts
function On(e, t) {
	e && (e.minDistance = t.minDistance, e.maxDistance = t.maxDistance, e.minPolarAngle = t.minPolar, e.maxPolarAngle = t.maxPolar);
}
function kn(e, t, n, r) {
	let i = e.controls?.target ?? e.target, a = Number.isFinite(r) ? r : 1;
	a = Math.max(e.limits.minDistance, a), Number.isFinite(e.limits.maxDistance) && (a = Math.min(e.limits.maxDistance, a));
	let o = Math.max(-(Math.PI / 2 - .05), Math.min(Math.PI / 2 - .05, n)), s = a * Math.cos(o);
	e.activeCam.position.set(i.x + s * Math.sin(t), i.y + a * Math.sin(o), i.z + s * Math.cos(t)), e.controls ? (e.controls.target.copy(i), e.controls.update()) : e.activeCam.lookAt(i);
}
function An(e) {
	if (e.bbox.isEmpty()) return;
	let t = new j.Vector3(), n = new j.Vector3();
	e.bbox.getSize(t), e.bbox.getCenter(n), e.target.copy(n);
	let r = Math.max(t.x, t.y, t.z, t.length() * .8, .001), i = Math.tan((e.fov || 45) * Math.PI / 360), a = e.perspCam.aspect > 0 && Number.isFinite(e.perspCam.aspect) ? e.perspCam.aspect : 1, o = e.mode === M.Ortho ? r * 1.8 : r / (2 * i * Math.min(1, a)) * 1.35, s = new j.Vector3(1, .65, 1).normalize();
	if (e.activeCam.position.copy(n).addScaledVector(s, o), e.controls ? (e.controls.target.copy(n), e.controls.update()) : e.activeCam.lookAt(n), e.mode === M.Ortho) {
		let t = r * .75 / Math.min(1, a);
		e.orthoCam.left = -t * a, e.orthoCam.right = t * a, e.orthoCam.top = t, e.orthoCam.bottom = -t, e.orthoCam.updateProjectionMatrix();
	}
}
function jn(e, t, n) {
	if (n.isEmpty()) return !1;
	if (!e) return !0;
	if (t.distanceToSquared(e.pos) > 1e-10) return !1;
	let r = n.getSize(new j.Vector3()), i = Math.max(r.x, r.y, r.z), a = Math.max(e.size.x, e.size.y, e.size.z);
	return a <= 0 || i <= 0 || i / a > 1.25 || a / i > 1.25;
}
function Mn(e, t) {
	let n = { ...e };
	return t.minDistance != null && Number.isFinite(t.minDistance) && (n.minDistance = Math.max(0, t.minDistance)), t.maxDistance != null && Number.isFinite(t.maxDistance) && (n.maxDistance = t.maxDistance <= 0 ? Infinity : Math.max(n.minDistance, t.maxDistance)), t.minPolar != null && Number.isFinite(t.minPolar) && (n.minPolar = Math.max(0, t.minPolar)), t.maxPolar != null && Number.isFinite(t.maxPolar) && (n.maxPolar = Math.min(Math.PI, Math.max(n.minPolar, t.maxPolar))), n;
}
var Nn = 1e-6;
function Pn(e, t) {
	if (!Number.isFinite(t) || t === 0) return !1;
	let n = t < 0, r = e.object;
	if (r.isOrthographicCamera) {
		let t = r.zoom;
		return n ? t < e.maxZoom - Nn : t > e.minZoom + Nn;
	}
	let i = e.getDistance();
	return n ? i > e.minDistance + Nn : !Number.isFinite(e.maxDistance) || i < e.maxDistance - Nn;
}
function Fn(e, t) {
	let n = (n) => {
		let r = t();
		r?.enabled && r.enableZoom && (e.dataset.gestures === "cooperative" && !n.ctrlKey && !n.metaKey ? n.stopImmediatePropagation() : Pn(r, n.deltaY) || n.stopImmediatePropagation());
	};
	return e.addEventListener("wheel", n, {
		capture: !0,
		passive: !0
	}), () => {
		e.removeEventListener("wheel", n, { capture: !0 });
	};
}
var In = {
	applyLimitsToControls: On,
	setSpherical: kn,
	fitToContent: An,
	refitNeeded: jn,
	mergeLimits: Mn,
	wheelAffectsZoom: Pn,
	bindWheelPageScrollRelay: Fn
}, Ln = .02, Rn = .3, zn = .35;
function Bn(e, t, n, r = Rn) {
	if (!e || e.length < 3) return [t, n];
	let i = e.length;
	if (!p(t, n, e)) {
		let r = [t, n], a = Infinity;
		for (let o = 0; o < i; o++) {
			let s = e[o], c = e[(o + 1) % i], l = c[0] - s[0], u = c[1] - s[1], d = Math.max(0, Math.min(1, ((t - s[0]) * l + (n - s[1]) * u) / (l * l + u * u || 1))), f = [s[0] + l * d, s[1] + u * d], p = Math.hypot(f[0] - t, f[1] - n);
			p < a && ([a, r] = [p, f]);
		}
		[t, n] = r;
	}
	for (let a = 0; a < 3; a++) for (let a = 0; a < i; a++) {
		let o = e[a], s = e[(a + 1) % i], c = Math.hypot(s[0] - o[0], s[1] - o[1]);
		if (c < 1e-9) continue;
		let l = ((t - o[0]) * (s[0] - o[0]) + (n - o[1]) * (s[1] - o[1])) / (c * c);
		if (l < -.1 || l > 1.1) continue;
		let u = -(s[1] - o[1]) / c, d = (s[0] - o[0]) / c;
		p((o[0] + s[0]) / 2 + u * .001, (o[1] + s[1]) / 2 + d * .001, e) || ([u, d] = [-u, -d]);
		let f = (t - o[0]) * u + (n - o[1]) * d;
		f < r && (t += u * (r - f), n += d * (r - f));
	}
	return [t, n];
}
var Vn = class {
	constructor() {
		this.height = 1.25, this.glide = null;
	}
	enter(e) {
		let t = e.activeCam, n = e.center.x, r = e.center.z, i = new j.Vector3(0, 0, -1), a = e.contour;
		if (e.entry) i = new j.Vector3(e.entry.nx, 0, e.entry.nz).normalize(), [n, r] = Bn(a, e.entry.x + i.x * .7, e.entry.z + i.z * .7, .45);
		else if (a && a.length >= 3) {
			n = a.reduce((e, t) => e + t[0], 0) / a.length, r = a.reduce((e, t) => e + t[1], 0) / a.length;
			let e = -1;
			for (let t = 0; t < a.length; t++) {
				let o = a[t], s = a[(t + 1) % a.length], c = (o[0] + s[0]) / 2 - n, l = (o[1] + s[1]) / 2 - r, u = Math.hypot(c, l);
				u > e && ([e, i] = [u, new j.Vector3(c, 0, l).normalize()]);
			}
			[n, r] = Bn(a, n - i.x * .6, r - i.z * .6);
		}
		t.position.set(n, this.height, r);
		let o = t.position.clone().addScaledVector(i, Ln);
		o.y -= Ln * .15, e.controls ? (e.controls.target.copy(o), e.controls.update()) : t.lookAt(o), this.glide = null;
	}
	goTo(e, t, n, r = performance.now()) {
		let [i, a] = Bn(e.contour, t, n), o = e.activeCam.position.clone(), s = new j.Vector3(i, this.height, a);
		this.glide = {
			from: o,
			to: s,
			start: r,
			ms: Math.min(1100, 300 + o.distanceTo(s) * 260)
		};
	}
	step(e, t, n = performance.now()) {
		let r = new j.Vector3();
		if (e.activeCam.getWorldDirection(r), r.y = 0, r.lengthSq() < 1e-6) return;
		r.normalize().multiplyScalar(zn * t);
		let i = this.glide ? this.glide.to : e.activeCam.position;
		this.goTo(e, i.x + r.x, i.z + r.z, n);
	}
	turn(e, t) {
		let n = e.controls;
		if (!n) return;
		let r = n.target.clone().sub(e.activeCam.position).applyAxisAngle(new j.Vector3(0, 1, 0), t);
		n.target.copy(e.activeCam.position).add(r), n.update();
	}
	tick(e, t) {
		let n = this.glide;
		if (!n) return !1;
		let r = Math.min(1, (t - n.start) / n.ms), i = r < .5 ? 2 * r * r : 1 - (-2 * r + 2) ** 2 / 2, a = n.from.clone().lerp(n.to, i).sub(e.activeCam.position);
		return e.activeCam.position.add(a), e.controls?.target.add(a), r >= 1 && (this.glide = null), !0;
	}
	get moving() {
		return !!this.glide;
	}
};
// src/addons/3d/demo-content.ts
function Hn() {
	let e = new j.Group();
	e.name = "sonic-3d-demo";
	let t = new j.BoxGeometry(1, 1, 1), n = new j.MeshStandardMaterial({
		color: 3900150,
		metalness: .25,
		roughness: .4
	}), r = new j.Mesh(t, n);
	r.name = "demo-box", r.position.y = .5, e.add(r);
	let i = new j.Mesh(new j.CircleGeometry(2.2, 48), new j.MeshStandardMaterial({
		color: 1710618,
		metalness: 0,
		roughness: .9
	}));
	return i.name = "demo-ground", i.rotation.x = -Math.PI / 2, e.add(i), e;
}
function Un(e) {
	let t = new j.AmbientLight(16777215, .55), n = new j.DirectionalLight(16777215, 1.1);
	n.position.set(4, 6, 3);
	let r = new j.DirectionalLight(11584767, .35);
	r.position.set(-3, 1, -2);
	let i = [
		t,
		n,
		r
	];
	for (let t of i) e.add(t);
	return i;
}
var Wn = {
	create: Hn,
	setupLights: Un
}, Gn = "WebGL indisponible — sonic-3d nécessite WebGL.";
function Kn(e) {
	let t = document.createElement("canvas"), n = t.getContext("webgl2") || t.getContext("webgl");
	if (!n || typeof n.getParameter != "function") throw Error(Gn);
	let r = {
		canvas: e,
		antialias: !0,
		alpha: !0,
		preserveDrawingBuffer: !0,
		powerPreference: "high-performance"
	}, i;
	try {
		i = new j.WebGLRenderer(r);
	} catch (e) {
		let t = e instanceof Error ? e.message : String(e);
		throw Error(`${Gn} (${t})`);
	}
	if (!i.getContext()) throw i.dispose(), Error(Gn);
	return i.setClearAlpha(1), i;
}
// src/addons/3d/boot.ts
function qn(e) {
	let t = e.dprMax ?? 2, n = e.camera ?? M.Orbit, r = e.fov ?? 45, i = e.fit !== !1, a = {
		minDistance: e.minDistance ?? .5,
		maxDistance: e.maxDistance ?? 50,
		minPolar: e.minPolar ?? ut,
		maxPolar: e.maxPolar ?? Math.PI - ut
	}, o = new j.Scene();
	o.background = new j.Color(657930);
	let s = new j.Group();
	o.add(s);
	let c = new j.PerspectiveCamera(r, 1, .01, 2e3);
	c.position.set(2.2, 1.6, 2.8);
	let l = new j.OrthographicCamera(-1, 1, 1, -1, .01, 2e3);
	l.position.set(2.2, 1.6, 2.8);
	let u = Kn(e.canvas);
	return u.outputColorSpace = j.SRGBColorSpace, u.toneMapping = j.ACESFilmicToneMapping, u.toneMappingExposure = e.exposure ?? 1, u.setPixelRatio(1), {
		scene: o,
		renderer: u,
		canvas: e.canvas,
		perspCam: c,
		orthoCam: l,
		activeCam: c,
		root: s,
		lights: Wn.setupLights(o),
		dprMax: t,
		mode: n,
		fov: r,
		fitEnabled: i,
		limits: a,
		autoRotate: !!e.autoRotate
	};
}
// src/addons/3d/pick.ts
function Jn(e, t) {
	if (!e) return !0;
	let n;
	try {
		n = new RegExp(e);
	} catch {
		return !0;
	}
	for (let e = t; e; e = e.parent) if (e.name && n.test(e.name)) return !0;
	return !1;
}
function Yn(e, t, n, r) {
	return e.content ? (e.pointerNdc.set(t * 2 - 1, -(n * 2 - 1)), e.raycaster.setFromCamera(e.pointerNdc, e.activeCam), e.raycaster.intersectObject(e.content, !0).filter((e) => Zn(e.object) && Jn(r, e.object))) : [];
}
function Xn(e, t, n) {
	if (!e) return null;
	let r = t.intersectObject(e, !0).find((e) => Zn(e.object) && Jn(n, e.object));
	return r ? {
		hit: $n(r, n),
		object: r.object
	} : null;
}
function Zn(e) {
	for (let t = e; t; t = t.parent) if (!t.visible) return !1;
	return !0;
}
function Qn(e, t) {
	if (e.name) return e.name;
	let n = null;
	try {
		n = t ? new RegExp(t) : null;
	} catch {
		n = null;
	}
	for (let t = e.parent; t; t = t.parent) if (t.name && (!n || n.test(t.name))) return t.name;
	return e.uuid;
}
function $n(e, t) {
	return {
		x: e.point.x,
		y: e.point.y,
		z: e.point.z,
		objectId: Qn(e.object, t)
	};
}
function er(e, t, n, r) {
	let i = Yn(e, t, n, r);
	return i.length ? $n(i[0], r) : null;
}
function tr(e) {
	if (!e.highlighted) return;
	let t = e.highlighted.material, n = Array.isArray(t) ? t[0] : t;
	n && "emissive" in n && (n.emissive.copy(e.prevEmissive), n.emissiveIntensity = e.prevEmissiveIntensity), e.highlighted = null;
}
function nr(e, t, n, r, i = !0) {
	let a = Yn(e, t, n, r), o = i ? a[0]?.object : void 0, s = o?.isMesh ? o : null;
	if (i || tr(e), s === e.highlighted) return a.length ? $n(a[0], r) : null;
	if (tr(e), !s) return null;
	let c = s.material, l = Array.isArray(c) ? c[0] : c;
	return l && "emissive" in l && (e.highlighted = s, e.prevEmissive.copy(l.emissive), e.prevEmissiveIntensity = l.emissiveIntensity ?? 1, l.emissive.set(3900150), l.emissiveIntensity = .45), $n(a[0], r);
}
var rr = {
	hit: er,
	setHoverAt: nr,
	clearHighlight: tr,
	raycastHits: Yn,
	rayHit: Xn
}, ir = [
	"wood",
	"felt",
	"marble",
	"noise"
], P = 256, ar = .18, or = /* @__PURE__ */ new Map();
function sr(e, t, n) {
	let r = Math.imul(e | 0, 374761393) ^ Math.imul(t | 0, 668265263) ^ Math.imul(n | 0, 1274126177);
	return r = Math.imul(r ^ r >>> 13, 1274126177), ((r ^ r >>> 16) >>> 0) / 4294967295;
}
var cr = (e) => e * e * (3 - 2 * e), lr = (e, t) => (e % t + t) % t;
function ur(e, t, n, r, i) {
	let a = Math.floor(e), o = Math.floor(t), s = cr(e - a), c = cr(t - o), l = (e, t) => sr(lr(a + e, n), lr(o + t, r), i), u = l(0, 0) + (l(1, 0) - l(0, 0)) * s;
	return u + (l(0, 1) + (l(1, 1) - l(0, 1)) * s - u) * c;
}
function dr(e, t, n, r, i) {
	let a = .5, o = 0, s = 0;
	for (let c = 0; c < 4; c++) {
		let l = 2 ** c;
		o += a * ur(e * n * l, t * r * l, n * l, r * l, i + c), s += a, a *= .5;
	}
	return o / s;
}
function fr(e, t, n) {
	switch (e) {
		case "wood": {
			let e = dr(t, n, 3, 2, 11) * 5, r = (.5 + .5 * Math.sin(n * Math.PI * 2 * 9 + e)) ** 1.8, i = ur(t * 6, n * 90, 6, 90, 5), a = dr(t, n, 4, 4, 17);
			return Math.max(.35, 1 - .3 * r - .3 * (i - .5) - .2 * (.6 - a));
		}
		case "felt": {
			let e = sr(t * P | 0, n * P | 0, 3), r = ur(t * 60, n * 60, 60, 60, 4);
			return .72 + .16 * e + .1 * r + .1 * dr(t, n, 5, 5, 9);
		}
		case "marble": {
			let e = dr(t, n, 3, 2, 21), r = dr(t, n, 5, 3, 27), i = Math.abs(Math.sin((t * 3 + n * 1.5 + e * 2.2) * Math.PI)), a = Math.max(0, (.12 - i) / .12) ** 2, o = Math.abs(Math.sin((n * 2 + t * .8 + r * 3.1) * Math.PI * 1.1)), s = Math.max(0, (.3 - o) / .3) * .35;
			return Math.min(1, .55 + .42 * r + .25 * a + s * .15);
		}
		default: return .85 + .15 * sr(t * P | 0, n * P | 0, 1);
	}
}
function pr(e) {
	if (typeof document > "u") return null;
	let t = document.createElement("canvas");
	t.width = P, t.height = P;
	let n = t.getContext("2d");
	if (!n) return null;
	let r = n.createImageData(P, P);
	for (let t = 0; t < P; t++) for (let n = 0; n < P; n++) {
		let i = Math.round(255 * Math.min(1, Math.max(0, fr(e, n / P, t / P)))), a = (t * P + n) * 4;
		r.data[a] = r.data[a + 1] = r.data[a + 2] = i, r.data[a + 3] = 255;
	}
	n.putImageData(r, 0, 0);
	let i = new j.CanvasTexture(t);
	return i.wrapS = i.wrapT = j.RepeatWrapping, i.colorSpace = j.SRGBColorSpace, i.anisotropy = 4, i.needsUpdate = !0, i;
}
function mr(e) {
	return or.has(e) || or.set(e, pr(e)), or.get(e) ?? null;
}
function hr(e) {
	if (!e.startsWith("tex:")) return null;
	let t = e.slice(4);
	return ir.includes(t) ? t : null;
}
function gr(e, t) {
	let n = e.geometry;
	if (!n || n.getAttribute("uv")) return;
	let r = n.getAttribute("position");
	if (!r) return;
	let i = new Float32Array(r.count * 2);
	for (let e = 0; e < r.count; e++) {
		let n = r.getX(e), a = r.getY(e), o = r.getZ(e);
		if (t === "marble") {
			let t = Math.hypot(n, a, o) || 1;
			i[e * 2] = Math.atan2(o, n) / (Math.PI * 2) + .5, i[e * 2 + 1] = Math.acos(Math.max(-1, Math.min(1, a / t))) / Math.PI;
		} else i[e * 2] = n * ar, i[e * 2 + 1] = o * ar;
	}
	n.setAttribute("uv", new j.BufferAttribute(i, 2));
}
function _r(e) {
	e && e.traverse((e) => {
		let t = e;
		if (!t.isMesh) return;
		let n = Array.isArray(t.material) ? t.material : [t.material];
		for (let e of n) {
			let n = hr(e?.name ?? "");
			if (!n || !("map" in e)) continue;
			let r = e;
			if (r.map) continue;
			let i = mr(n);
			i && (gr(t, n), r.map = i, r.needsUpdate = !0);
		}
	});
}
var vr = {
	apply: _r,
	get: mr,
	kindOf: hr,
	ensureUv: gr
};
// src/addons/3d/load.ts
function yr(e) {
	let t = !1;
	e.content?.traverse((e) => {
		e.isLight && (t = !0);
	});
	for (let n of e.lights ?? []) n.visible = !t;
}
function br(e) {
	if (e.blobUrl) {
		try {
			URL.revokeObjectURL(e.blobUrl);
		} catch {}
		e.blobUrl = null;
	}
}
function xr(e) {
	rr.clearHighlight(e), e.content && (e.root.remove(e.content), e.content.traverse((e) => {
		Rt.dispose(e);
		let t = e;
		if (t.isMesh) {
			t.geometry?.dispose();
			let e = Array.isArray(t.material) ? t.material : [t.material];
			for (let t of e) t?.dispose?.();
		}
	}), e.content = null, e.bbox.makeEmpty());
}
function Sr(e) {
	e.bbox.makeEmpty(), e.content && (e.bbox.setFromObject(e.content), e.content.traverse((t) => {
		let n = Rt.boundingBox(t);
		n && !n.isEmpty() && e.bbox.union(n);
	}));
}
function Cr(e, t) {
	e.traverse((e) => {
		let n = e;
		if (n.isMesh && n.morphTargetDictionary && n.morphTargetInfluences) for (let [e, r] of Object.entries(t)) {
			let t = n.morphTargetDictionary[e];
			t !== void 0 && (n.morphTargetInfluences[t] = r);
		}
	});
}
function wr(e, t) {
	let n = Math.min(t && t > 0 ? t : ct, lt), r = e.replace(/\s+/g, ""), i = r.endsWith("==") ? 2 : +!!r.endsWith("="), a = Math.floor(r.length * 3 / 4) - i;
	if (a > n) throw Error(`GLB trop volumineux (${a} o > ${n} o).`);
	let o;
	try {
		o = atob(r);
	} catch {
		throw Error("GLB base64 invalide.");
	}
	let s = new Uint8Array(o.length);
	for (let e = 0; e < o.length; e++) s[e] = o.charCodeAt(e);
	return s.buffer;
}
async function Tr(e, t, n, r) {
	xr(e);
	try {
		let i = t?.url?.trim() ?? "";
		if (!i && t?.blob && (br(e), e.blobUrl = URL.createObjectURL(t.blob), i = e.blobUrl), t?.glb && !i) {
			let i = wr(t.glb, t.maxBytes), a = await e.loader.parseAsync(i, "");
			if (!r(n)) return {
				ready: !1,
				error: null
			};
			e.content = a.scene, e.root.add(e.content), t.morphTargets && Cr(e.content, t.morphTargets);
		} else if (!i && t?.empty) e.content = new j.Group(), e.root.add(e.content);
		else if (!i) e.content = Wn.create(), e.root.add(e.content);
		else {
			let a = t?.kind ?? N.guessKind(i);
			if (a === "splat" || a === "ply") {
				let a = await Rt.create(e, i, {
					format: t?.format,
					flip: t?.flip
				});
				return r(n) ? (e.content = a, e.root.add(a), Sr(e), e.fitEnabled && e.fitToContent(), {
					ready: !0,
					error: null
				}) : (Rt.dispose(a), {
					ready: !1,
					error: null
				});
			}
			if (a === "obj") throw Error(`Format "${a}" non supporté en V1 — utilisez glTF/GLB.`);
			let o = await e.loader.loadAsync(i);
			if (!r(n)) return {
				ready: !1,
				error: null
			};
			e.content = o.scene, e.root.add(e.content), t?.morphTargets && Cr(e.content, t.morphTargets);
		}
		return r(n) ? (vr.apply(e.content), yr(e), Sr(e), e.fitEnabled && e.fitToContent(), {
			ready: !0,
			error: null
		}) : {
			ready: !1,
			error: null
		};
	} catch (t) {
		if (!r(n)) return {
			ready: !1,
			error: null
		};
		let i = t instanceof Error ? t.message : String(t);
		throw e.content = Wn.create(), e.root.add(e.content), Sr(e), e.fitEnabled && e.fitToContent(), t instanceof Error ? t : Error(i);
	}
}
var Er = {
	asset: Tr,
	applyMorphTargets: Cr,
	clearContent: xr,
	updateBBox: Sr,
	revokeBlob: br,
	decodeGlb: wr
};
// src/addons/3d/snapshot.ts
function Dr(e, t) {
	let n = e.activeCam.position, r = e.controls?.target ?? e.target, i = new j.Vector3().subVectors(n, r), a = i.length(), o = Math.atan2(i.x, i.z), s = Math.atan2(i.y, Math.hypot(i.x, i.z)), c = {
		time: t.time,
		frame: t.frame,
		ready: +!!e.ready,
		loading: +!!e.loading,
		hovering: t.hovering,
		pointerX: t.pointerX,
		pointerY: t.pointerY,
		camX: n.x,
		camY: n.y,
		camZ: n.z,
		targetX: r.x,
		targetY: r.y,
		targetZ: r.z,
		fov: e.mode === M.Ortho ? 0 : e.perspCam.fov,
		zoom: e.mode === M.Ortho ? e.orthoCam.zoom : 1,
		distance: a,
		yaw: o,
		pitch: s
	};
	return e.bbox.isEmpty() || (c.bboxMinX = e.bbox.min.x, c.bboxMinY = e.bbox.min.y, c.bboxMinZ = e.bbox.min.z, c.bboxMaxX = e.bbox.max.x, c.bboxMaxY = e.bbox.max.y, c.bboxMaxZ = e.bbox.max.z), t.hit && (c.hitX = t.hit.x, c.hitY = t.hit.y, c.hitZ = t.hit.z, c.hitObjectId = t.hit.objectId), c;
}
var Or = { build: Dr };
// src/addons/3d/ops.ts
async function kr(e, t) {
	let n = ++e.loadToken;
	e._loading = !0, e._ready = !1, e.lastError = null;
	try {
		let r = await Er.asset(e, t, n, (t) => t === e.loadToken);
		if (n !== e.loadToken) return;
		e._ready = r.ready, e._loading = !1;
	} catch (t) {
		if (n !== e.loadToken) return;
		throw e._loading = !1, e._ready = !1, e.lastError = t instanceof Error ? t.message : String(t), t;
	}
}
function Ar(e) {
	In.fitToContent({
		bbox: e.bbox,
		target: e.target,
		activeCam: e.activeCam,
		controls: e.controls,
		mode: e.mode,
		fov: e.fov,
		perspCam: e.perspCam,
		orthoCam: e.orthoCam
	});
}
function jr(e, t) {
	return Or.build({
		activeCam: e.activeCam,
		controls: e.controls,
		target: e.target,
		mode: e.mode,
		perspCam: e.perspCam,
		orthoCam: e.orthoCam,
		bbox: e.bbox,
		ready: e._ready,
		loading: e._loading
	}, t);
}
function Mr(e, t = !1) {
	e.loadToken++, e.unbindWheelRelay?.(), e.unbindWheelRelay = null, e.controls?.dispose(), e.controls = null, Er.clearContent(e), Rt.disposeRenderer(e), Er.revokeBlob(e);
	for (let t of e.lights) e.scene.remove(t);
	e.lights = [], e.renderer.dispose(), t && (e.renderer.getContext()?.getExtension?.("WEBGL_lose_context"))?.loseContext?.(), e._ready = !1;
}
var Nr = {
	runLoad: kr,
	fitToContent: Ar,
	buildSnapshot: jr,
	dispose: Mr,
	pick: (e, t, n, r) => rr.hit(e, t, n, r),
	setHoverAt: (e, t, n, r, i = !0) => rr.setHoverAt(e, t, n, r, i),
	clearHighlight: (e) => rr.clearHighlight(e)
}, Pr = "precision highp float;\nprecision highp int;\nprecision mediump sampler2D;\n\nuniform vec3      iResolution;\nuniform float     iTime;\nuniform float     iTimeDelta;\nuniform float     iFrameRate;\nuniform int       iFrame;\nuniform float     iChannelTime[4];\nuniform vec3      iChannelResolution[4];\nuniform vec4      iMouse;\nuniform vec4      iDate;\nuniform float     iSampleRate;\nuniform sampler2D iChannel0;\nuniform sampler2D iChannel1;\nuniform sampler2D iChannel2;\nuniform sampler2D iChannel3;\nuniform float     uParam0;\nuniform float     uParam1;\nuniform float     uParam2;\nuniform float     uParam3;\n/** Couleurs de l'attribut `colors` (jetons du thème ou couleurs), RGBA 0..1 sRGB ; (0, 0, 0, 0) sans attribut. */\nuniform vec4      uColor0, uColor1, uColor2, uColor3, uColor4, uColor5, uColor6, uColor7;\n/** Near / far caméra (0 dans sonic-shader standalone). */\nuniform float     uNear;\nuniform float     uFar;\n\nout vec4 sonicFragColor;\n\n/** Profondeur linéaire monde depuis une DepthTexture (0–1). */\nfloat sonicLinearDepth(float d) {\n  float z = d * 2.0 - 1.0;\n  float n = max(uNear, 1e-4);\n  float f = max(uFar, n + 1e-4);\n  return (2.0 * n * f) / (f + n - z * (f - n));\n}\n\n", Fr = "\nvoid main() {\n  mainImage(sonicFragColor, gl_FragCoord.xy);\n}\n", Ir = "precision highp float;\nin vec3 position;\nvoid main() {\n  gl_Position = vec4(position.xy, 0.0, 1.0);\n}\n";
function Lr(e, t) {
	return Pr + (e ? e + "\n" : "") + t + "\n" + Fr;
}
function Rr(e, t) {
	return Lr(e, t);
}
// src/addons/3d/post-fx.ts
var zr = class extends Error {
	constructor(e, t, n = "") {
		super(e), this.name = "PostFxCompileError", this.pass = t, this.infoLog = n;
	}
}, Br = [
	"bufferA",
	"bufferB",
	"bufferC",
	"bufferD",
	"image"
], Vr = (() => {
	let e = new Uint8Array([
		0,
		0,
		0,
		255
	]), t = new j.DataTexture(e, 1, 1);
	return t.needsUpdate = !0, t.colorSpace = j.NoColorSpace, t;
})();
function Hr(e, t, n) {
	if (n) {
		let n = new j.DepthTexture(e, t);
		n.format = j.DepthFormat, n.type = j.UnsignedIntType, n.minFilter = j.NearestFilter, n.magFilter = j.NearestFilter;
		let r = new j.WebGLRenderTarget(e, t, {
			minFilter: j.LinearFilter,
			magFilter: j.LinearFilter,
			format: j.RGBAFormat,
			type: j.UnsignedByteType,
			depthTexture: n
		});
		return r.texture.colorSpace = j.NoColorSpace, r.texture.generateMipmaps = !1, r;
	}
	let r = new j.WebGLRenderTarget(e, t, {
		minFilter: j.LinearFilter,
		magFilter: j.LinearFilter,
		format: j.RGBAFormat,
		type: j.UnsignedByteType,
		depthBuffer: !1,
		stencilBuffer: !1
	});
	return r.texture.colorSpace = j.NoColorSpace, r.texture.generateMipmaps = !1, r;
}
function Ur(e, t) {
	return {
		targets: [Hr(e, t, !1), Hr(e, t, !1)],
		index: 0
	};
}
function Wr(e) {
	e.depthTexture?.dispose(), e.dispose();
}
var Gr = class {
	constructor(e) {
		this.sceneRT = null, this.buffers = /* @__PURE__ */ new Map(), this.passes = /* @__PURE__ */ new Map(), this.channels = /* @__PURE__ */ new Map(), this.activePasses = [], this.quadScene = new j.Scene(), this.quadCam = new j.OrthographicCamera(-1, 1, 1, -1, 0, 1), this.width = 0, this.height = 0, this.scale = 1, this.urlTextures = /* @__PURE__ */ new Map(), this.loader = new j.TextureLoader(), this.elementResolver = null, this.elementTextures = /* @__PURE__ */ new Map(), this.elementLastSeq = /* @__PURE__ */ new Map(), this.enabled = !1, this.renderer = e;
		let t = new j.PlaneGeometry(2, 2);
		this.quadMesh = new j.Mesh(t, new j.MeshBasicMaterial()), this.quadScene.add(this.quadMesh), this.quadCam.position.set(0, 0, 1), this.quadCam.lookAt(0, 0, 0);
	}
	get isEnabled() {
		return this.enabled;
	}
	setElementResolver(e) {
		this.elementResolver = e;
	}
	setConfig(e) {
		if (this.clearPasses(), !e?.sources.image.trim()) {
			this.enabled = !1, this.disposeTargets();
			return;
		}
		this.scale = un(e.scale), this.channels = e.channels;
		let t = e.sources;
		for (let e of Br) {
			let n = e === "image" ? t.image : e === "bufferA" ? t.bufferA : e === "bufferB" ? t.bufferB : e === "bufferC" ? t.bufferC : t.bufferD;
			if (n.trim()) try {
				this.passes.set(e, this.compilePass(t.common, n, e)), this.activePasses.push(e);
			} catch (t) {
				throw this.clearPasses(), this.enabled = !1, this.disposeTargets(), t instanceof zr ? t : new zr(t instanceof Error ? t.message : String(t), e);
			}
		}
		this.enabled = this.activePasses.includes("image"), this.enabled ? this.width > 0 && this.height > 0 && this.ensureTargets(this.width, this.height) : (this.clearPasses(), this.disposeTargets());
	}
	resize(e, t) {
		let n = Math.max(1, Math.round(e * this.scale)), r = Math.max(1, Math.round(t * this.scale));
		n === this.width && r === this.height && this.sceneRT || (this.enabled ? this.ensureTargets(n, r) : (this.width = n, this.height = r));
	}
	render(e, t, n) {
		if (this.enabled && !this.sceneRT) {
			let e = new j.Vector2();
			this.renderer.getDrawingBufferSize(e), e.x >= 1 && e.y >= 1 && this.ensureTargets(e.x, e.y);
		}
		if (!this.enabled || !this.sceneRT || this.width < 1 || this.height < 1) this.renderer.setRenderTarget(null), this.renderer.render(e, t);
		else {
			this.renderer.setRenderTarget(this.sceneRT), this.renderer.clear(), this.renderer.render(e, t), this.updateElementTextures();
			for (let e of this.activePasses) e !== "image" && this.drawPass(e, n, !1);
			this.drawPass("image", n, !0);
		}
	}
	dispose() {
		this.clearPasses(), this.disposeTargets();
		for (let e of this.urlTextures.values()) e.dispose();
		this.urlTextures.clear();
		for (let e of this.elementTextures.values()) e.dispose();
		this.elementTextures.clear(), this.quadMesh.geometry.dispose(), this.quadMesh.material.dispose();
	}
	compilePass(e, t, n) {
		let r = Rr(e, t), i = {
			iResolution: { value: new j.Vector3(1, 1, 1) },
			iTime: { value: 0 },
			iTimeDelta: { value: 0 },
			iFrameRate: { value: 60 },
			iFrame: { value: 0 },
			iChannelTime: { value: /* @__PURE__ */ new Float32Array(4) },
			iChannelResolution: { value: /* @__PURE__ */ new Float32Array(12) },
			iMouse: { value: new j.Vector4() },
			iDate: { value: new j.Vector4() },
			iSampleRate: { value: 44100 },
			iChannel0: { value: Vr },
			iChannel1: { value: Vr },
			iChannel2: { value: Vr },
			iChannel3: { value: Vr },
			uParam0: { value: 0 },
			uParam1: { value: 0 },
			uParam2: { value: 0 },
			uParam3: { value: 0 },
			uNear: { value: 0 },
			uFar: { value: 0 }
		}, a = new j.RawShaderMaterial({
			glslVersion: j.GLSL3,
			vertexShader: Ir,
			fragmentShader: r,
			uniforms: i,
			depthTest: !1,
			depthWrite: !1,
			toneMapped: !1,
			side: j.DoubleSide
		}), o = this.validateGlsl(r, n);
		if (o) throw a.dispose(), new zr(`Compile error (${n}): ${o}`, n, o);
		return {
			material: a,
			uniforms: i
		};
	}
	validateGlsl(e, t) {
		let n = this.renderer.getContext();
		if (!n) return null;
		let r = n.createShader(n.VERTEX_SHADER), i = n.createShader(n.FRAGMENT_SHADER);
		if (!r || !i) return "Unable to create shader";
		n.shaderSource(r, `#version 300 es\n${Ir}`), n.shaderSource(i, `#version 300 es\n${e}`), n.compileShader(r), n.compileShader(i);
		let a = "";
		return n.getShaderParameter(r, n.COMPILE_STATUS) || (a += n.getShaderInfoLog(r) || "vertex compile failed"), n.getShaderParameter(i, n.COMPILE_STATUS) || (a += n.getShaderInfoLog(i) || "fragment compile failed"), n.deleteShader(r), n.deleteShader(i), a.trim() || null;
	}
	ensureTargets(e, t) {
		let n = Math.max(1, Math.round(e)), r = Math.max(1, Math.round(t));
		this.disposeTargets(), this.sceneRT = Hr(n, r, !0);
		for (let e of this.activePasses) e !== "image" && this.buffers.set(e, Ur(n, r));
		this.width = n, this.height = r;
	}
	disposeTargets() {
		this.sceneRT &&= (Wr(this.sceneRT), null);
		for (let e of this.buffers.values()) Wr(e.targets[0]), Wr(e.targets[1]);
		this.buffers.clear();
	}
	clearPasses() {
		for (let e of this.passes.values()) e.material.dispose();
		this.passes.clear(), this.activePasses = [];
	}
	drawPass(e, t, n) {
		let r = this.passes.get(e);
		if (!r) return;
		let i = this.channels.get(e) || [
			{ kind: "scene" },
			{ kind: "none" },
			{ kind: "none" },
			{ kind: "none" }
		], a = r.uniforms.iChannelResolution.value;
		for (let t = 0; t < 4; t++) {
			let n = this.resolveChannel(e, i[t]), o = r.uniforms[`iChannel${t}`];
			o.value = n;
			let s = n.image, c = n.image?.width || s?.width || this.width || 1, l = n.image?.height || s?.height || this.height || 1, u = c, d = l;
			if (n === this.sceneRT?.texture) u = this.width, d = this.height;
			else if (n === this.sceneRT?.depthTexture) u = this.width, d = this.height;
			else for (let [e, t] of this.buffers) if (n === t.targets[0].texture || n === t.targets[1].texture) {
				u = this.width, d = this.height;
				break;
			}
			a[t * 3] = u, a[t * 3 + 1] = d, a[t * 3 + 2] = 1;
		}
		r.uniforms.iResolution.value.set(this.width, this.height, 1), r.uniforms.iTime.value = t.time, r.uniforms.iTimeDelta.value = t.timeDelta, r.uniforms.iFrameRate.value = t.timeDelta > 0 ? 1 / t.timeDelta : 60, r.uniforms.iFrame.value = t.frame, r.uniforms.iMouse.value.set(t.mouse[0], t.mouse[1], t.mouse[2], t.mouse[3]);
		let o = /* @__PURE__ */ new Date();
		if (r.uniforms.iDate.value.set(o.getFullYear(), o.getMonth(), o.getDate(), o.getHours() * 3600 + o.getMinutes() * 60 + o.getSeconds() + o.getMilliseconds() * .001), r.uniforms.uParam0.value = t.params[0], r.uniforms.uParam1.value = t.params[1], r.uniforms.uParam2.value = t.params[2], r.uniforms.uParam3.value = t.params[3], r.uniforms.uNear.value = t.near, r.uniforms.uFar.value = t.far, this.quadMesh.material = r.material, n) this.renderer.setRenderTarget(null);
		else {
			let t = this.buffers.get(e);
			if (!t) return;
			let n = 1 - t.index;
			this.renderer.setRenderTarget(t.targets[n]), this.renderer.clear();
		}
		if (this.renderer.render(this.quadScene, this.quadCam), !n) {
			let t = this.buffers.get(e);
			t && (t.index = 1 - t.index);
		}
	}
	resolveChannel(e, t) {
		if (t.kind === "none") return Vr;
		if (t.kind === "scene") return this.sceneRT?.texture ?? Vr;
		if (t.kind === "depth") return this.sceneRT?.depthTexture ?? Vr;
		if (t.kind === "url") return this.getUrlTexture(t.url);
		if (t.kind === "element") return this.getElementTexture(t.key) ?? Vr;
		let n = t.kind === "self" ? e === "image" ? null : e : t.buffer;
		if (!n) return Vr;
		let r = this.buffers.get(n);
		return r ? r.targets[r.index].texture : Vr;
	}
	getUrlTexture(e) {
		let t = this.urlTextures.get(e);
		return t || (t = this.loader.load(e), t.colorSpace = j.NoColorSpace, t.flipY = !0, this.urlTextures.set(e, t), t);
	}
	getElementTexture(e) {
		let t = this.elementResolver?.(e) ?? null;
		if (!t) return null;
		let n = null, r = -1;
		if (pt(t)) n = t.getFrameCanvas(), r = t.frameSeq;
		else if (t instanceof HTMLCanvasElement) n = t, r = (this.elementLastSeq.get(e) ?? 0) + 1;
		else if (t instanceof HTMLVideoElement) {
			if (t.readyState < 2) return this.elementTextures.get(e) ?? null;
			let n = this.elementTextures.get(e);
			return n || (n = new j.VideoTexture(t), n.colorSpace = j.NoColorSpace, this.elementTextures.set(e, n)), n.needsUpdate = !0, n;
		} else if (t instanceof HTMLImageElement) {
			let n = this.urlTextures.get(e);
			return !n && t.complete && t.naturalWidth > 0 && (n = new j.Texture(t), n.needsUpdate = !0, n.colorSpace = j.NoColorSpace, n.flipY = !0, this.urlTextures.set(e, n)), n ?? null;
		}
		if (!n || n.width < 1) return this.elementTextures.get(e) ?? null;
		let i = this.elementTextures.get(e);
		return i ? i.image !== n && (i.image = n) : (i = new j.CanvasTexture(n), i.colorSpace = j.NoColorSpace, i.flipY = !1, this.elementTextures.set(e, i)), this.elementLastSeq.get(e) !== r && (i.needsUpdate = !0, this.elementLastSeq.set(e, r)), i;
	}
	updateElementTextures() {
		for (let [e, t] of this.elementTextures) t instanceof j.VideoTexture ? t.needsUpdate = !0 : this.getElementTexture(e);
	}
};
// src/addons/3d/nodes.ts
function Kr(e) {
	if (typeof e != "string" && !T(e)) return null;
	try {
		return new j.Color(e);
	} catch {
		return null;
	}
}
var qr = class {
	constructor() {
		this.root = null, this.cache = /* @__PURE__ */ new Map(), this.baselines = /* @__PURE__ */ new Map(), this.matBases = /* @__PURE__ */ new Map(), this.cloned = /* @__PURE__ */ new Set(), this.ownMeshes = /* @__PURE__ */ new WeakSet(), this.origMats = /* @__PURE__ */ new Map(), this.tweens = /* @__PURE__ */ new Set(), this.missing = 0;
	}
	get active() {
		return this.tweens.size > 0;
	}
	attach(e) {
		this.dispose(), this.root = e;
	}
	dispose() {
		this.tweens.clear(), this.cache.clear(), this.baselines.clear(), this.matBases.clear();
		for (let e of this.cloned) e.dispose();
		this.cloned.clear(), this.origMats.clear(), this.ownMeshes = /* @__PURE__ */ new WeakSet(), this.root = null, this.missing = 0;
	}
	find(e) {
		if (this.cache.has(e)) return this.cache.get(e) ?? null;
		let t = this.root?.getObjectByName(e) ?? null;
		return this.cache.set(e, t), t;
	}
	baseline(e) {
		let t = this.baselines.get(e);
		return t || (t = {
			position: e.position.clone(),
			rotation: e.rotation.clone(),
			scale: e.scale.clone(),
			visible: e.visible
		}, this.baselines.set(e, t)), t;
	}
	meshesOf(e) {
		let t = [];
		return e.traverse((e) => {
			e.isMesh && t.push(e);
		}), t;
	}
	ownMaterials(e) {
		if (!this.ownMeshes.has(e)) {
			this.origMats.set(e, e.material);
			let t = (Array.isArray(e.material) ? e.material : [e.material]).map((e) => {
				let t = e.clone();
				return this.cloned.add(t), t;
			});
			e.material = Array.isArray(e.material) ? t : t[0], this.ownMeshes.add(e);
		}
		return (Array.isArray(e.material) ? e.material : [e.material]).filter((e) => "emissive" in e);
	}
	matBase(e) {
		let t = this.matBases.get(e);
		return t || (t = {
			color: e.color.clone(),
			emissive: e.emissive.clone(),
			emissiveIntensity: e.emissiveIntensity,
			opacity: e.opacity,
			transparent: e.transparent
		}, this.matBases.set(e, t)), t;
	}
	applyMaterial(e, t, n) {
		let r = t.color === void 0 ? null : Kr(t.color), i = t.emissiveColor === void 0 ? null : Kr(t.emissiveColor);
		if (r || i || T(t.emissive) || T(t.opacity)) for (let a of this.meshesOf(e)) for (let e of this.ownMaterials(a)) this.matBase(e), r && e.color.copy(r), i && e.emissive.copy(i), T(t.emissive) && (!i && e.emissive.getHex() === 0 && e.emissive.set(16777215), n?.to.em || (e.emissiveIntensity = t.emissive)), T(t.opacity) && !n?.to.op && (e.opacity = t.opacity, e.transparent = t.opacity < 1 || this.matBase(e).transparent), e.needsUpdate = !0;
	}
	currentEmissive(e) {
		for (let t of this.meshesOf(e)) {
			let e = this.ownMaterials(t)[0];
			if (e) return e.emissiveIntensity;
		}
		return 0;
	}
	currentOpacity(e) {
		for (let t of this.meshesOf(e)) {
			let e = this.ownMaterials(t)[0];
			if (e) return e.opacity;
		}
		return 1;
	}
	read(e, t) {
		switch (t) {
			case "px": return e.position.x;
			case "py": return e.position.y;
			case "pz": return e.position.z;
			case "rx": return e.rotation.x;
			case "ry": return e.rotation.y;
			case "rz": return e.rotation.z;
			case "sx": return e.scale.x;
			case "sy": return e.scale.y;
			case "sz": return e.scale.z;
			case "em": return this.currentEmissive(e);
			case "op": return this.currentOpacity(e);
		}
	}
	write(e, t, n) {
		switch (t) {
			case "px":
				e.position.x = n;
				break;
			case "py":
				e.position.y = n;
				break;
			case "pz":
				e.position.z = n;
				break;
			case "rx":
				e.rotation.x = n;
				break;
			case "ry":
				e.rotation.y = n;
				break;
			case "rz":
				e.rotation.z = n;
				break;
			case "sx":
				e.scale.x = n;
				break;
			case "sy":
				e.scale.y = n;
				break;
			case "sz":
				e.scale.z = n;
				break;
			case "em":
				for (let t of this.meshesOf(e)) for (let e of this.ownMaterials(t)) e.emissiveIntensity = n;
				break;
			case "op": for (let t of this.meshesOf(e)) for (let e of this.ownMaterials(t)) e.opacity = n, e.transparent = n < 1 || this.matBase(e).transparent;
		}
	}
	targets(e) {
		let t = {};
		if (T(e.x) && (t.px = e.x), T(e.y) && (t.py = e.y), T(e.z) && (t.pz = e.z), T(e.rx) && (t.rx = e.rx), T(e.ry) && (t.ry = e.ry), T(e.rz) && (t.rz = e.rz), T(e.scale)) t.sx = t.sy = t.sz = e.scale;
		else if (Array.isArray(e.scale) && e.scale.length === 3) {
			let [n, r, i] = e.scale;
			T(n) && T(r) && T(i) && (t.sx = n, t.sy = r, t.sz = i);
		}
		return T(e.emissive) && (t.em = e.emissive), T(e.opacity) && (t.op = e.opacity), t;
	}
	reset() {
		this.tweens.clear();
		for (let [e, t] of this.baselines) e.position.copy(t.position), e.rotation.copy(t.rotation), e.scale.copy(t.scale), e.visible = t.visible;
		for (let [e, t] of this.origMats) e.material = t;
		for (let e of this.cloned) e.dispose();
		this.cloned.clear(), this.origMats.clear(), this.matBases.clear(), this.ownMeshes = /* @__PURE__ */ new WeakSet();
	}
	apply(e, t, n = !0) {
		if (!this.root || !e || typeof e != "object") return !1;
		let r = !1;
		e.$reset === !0 && (this.reset(), r = !0), this.missing = 0;
		let i = 0;
		for (let [a, o] of Object.entries(e)) {
			if (a === "$reset") continue;
			let e = se(o);
			if (!e) continue;
			if (++i > 200) break;
			let s = this.find(a);
			s ? r = this.applyOne(s, e, t, n) || r : this.missing++;
		}
		return r;
	}
	applyOne(e, t, n, r) {
		this.baseline(e);
		let i = this.targets(t), a = r && T(t.ease?.ms) ? Math.max(0, t.ease.ms) : 0, o = t.ease?.curve ?? "linear", s = a > 0 && T(t.lift) ? t.lift : 0;
		s && i.py === void 0 && (i.py = e.position.y), typeof t.visible == "boolean" && (e.visible = t.visible);
		let c = Object.keys(i);
		for (let t of this.tweens) if (t.node === e) {
			for (let e of c) delete t.to[e], delete t.from[e];
			Object.keys(t.to).length || this.tweens.delete(t);
		}
		if (a > 0 && c.length) {
			let r = {};
			for (let t of c) r[t] = this.read(e, t);
			let l = {
				node: e,
				start: n,
				ms: a,
				curve: o,
				from: r,
				to: i,
				lift: s
			};
			this.tweens.add(l), this.applyMaterial(e, t, l);
		} else {
			for (let t of c) this.write(e, t, i[t]);
			this.applyMaterial(e, t, null);
		}
		return !0;
	}
	step(e) {
		if (!this.tweens.size) return !1;
		for (let t of [...this.tweens]) {
			let n = t.node, r = t.ms > 0 ? Math.min(1, Math.max(0, (e - t.start) / t.ms)) : 1, i = ge(t.curve, r);
			for (let e of Object.keys(t.to)) {
				let a = t.from[e] ?? 0, o = a + (t.to[e] - a) * i;
				e === "py" && t.lift && (o += t.lift * 4 * r * (1 - r)), this.write(n, e, o);
			}
			r >= 1 && this.tweens.delete(t);
		}
		return !0;
	}
};
// src/addons/3d/tune.ts
function Jr(e, t) {
	e.dprMax = Math.max(1, t || 2);
}
function Yr(e, t) {
	e.renderer.toneMappingExposure = Number.isFinite(t) ? t : 1;
}
function Xr(e, t) {
	e.fov = Number.isFinite(t) && t > 0 ? t : 45, e.perspCam.fov = e.fov, e.perspCam.updateProjectionMatrix();
}
function Zr(e, t) {
	e.fitEnabled = t;
}
function Qr(e, t) {
	e.controls && (e.controls.autoRotate = t);
}
function $r(e, t) {
	if (!e.controls) return;
	let n = Number.isFinite(t) ? Math.max(0, t) : .08;
	e.controls.enableDamping = n > 0, e.controls.dampingFactor = n > 0 ? n : .08;
}
function ei(e) {
	if (!e.controls) return;
	e.controls.autoRotate = !1;
	let t = e.controls.enableDamping, n = e.controls.dampingFactor;
	e.controls.enableDamping = !1, e.controls.update(), e.controls.enableDamping = t, e.controls.dampingFactor = n;
}
function ti(e, t) {
	e.limits = In.mergeLimits(e.limits, t), In.applyLimitsToControls(e.controls, e.limits);
}
function ni(e, t, n, r) {
	In.setSpherical({
		activeCam: e.activeCam,
		controls: e.controls,
		target: e.target,
		limits: e.limits
	}, t, n, r);
}
var ri = {
	setDprMax: Jr,
	setExposure: Yr,
	setFov: Xr,
	setFit: Zr,
	setAutoRotate: Qr,
	setDamping: $r,
	stopMotion: ei,
	setOrbitLimits: ti,
	setOrbitSpherical: ni
};
// src/addons/3d/view.ts
function ii(e, t) {
	e.mode = t;
	let n = e.activeCam.position.clone(), r = e.target.clone();
	if (e.activeCam = t === M.Ortho ? e.orthoCam : e.perspCam, e.activeCam.position.copy(n), e.controls?.dispose(), e.controls = new Le(e.activeCam, e.canvas), e.controls.enableDamping = !0, e.controls.dampingFactor = .08, e.controls.target.copy(r), e.controls.enablePan = !0, t === M.Map && (e.controls.enableRotate = !1, e.controls.screenSpacePanning = !1, e.controls.mouseButtons = {
		LEFT: j.MOUSE.PAN,
		MIDDLE: j.MOUSE.DOLLY,
		RIGHT: j.MOUSE.PAN
	}, e.controls.touches = {
		ONE: j.TOUCH.PAN,
		TWO: j.TOUCH.DOLLY_PAN
	}), t === M.Eye) {
		let t = e.controls;
		t.enablePan = !1, t.enableZoom = !1, t.rotateSpeed = -.3, t.minDistance = t.maxDistance = Ln, t.minPolarAngle = .35, t.maxPolarAngle = Math.PI - .5, t.update();
	} else In.applyLimitsToControls(e.controls, e.limits), e.controls.update(), e.unbindWheelRelay ||= In.bindWheelPageScrollRelay(e.canvas, () => e.controls);
}
function ai(e, t, n) {
	let r = Math.max(1, t), i = Math.max(1, n), a = Math.min(typeof window < "u" && window.devicePixelRatio || 1, e.dprMax);
	e.renderer.setPixelRatio(a), e.renderer.setSize(r, i, !1);
	let o = r / i;
	e.perspCam.aspect = o, e.perspCam.updateProjectionMatrix();
	let s = 1.2;
	e.orthoCam.left = -1.2 * o, e.orthoCam.right = s * o, e.orthoCam.top = s, e.orthoCam.bottom = -1.2, e.orthoCam.updateProjectionMatrix();
}
var oi = {
	applyCameraMode: ii,
	resize: ai
};
// src/shared/procgen-loader.ts
function si(e) {
	globalThis.__creativeStackProcgen ??= e;
}
var ci = null;
function li() {
	let e = globalThis.__creativeStackProcgen;
	return e ? Promise.resolve(e) : (ci ??= import("./creative-stack-procgen.es.js").then((e) => {
		let t = {
			GenKit: e.GenKit,
			GenActor: e.GenActor,
			GenSprite: e.GenSprite
		};
		return si(t), t;
	}), ci);
}
// src/shared/sim/infini-shapes.ts
var ui = /* @__PURE__ */ new WeakMap();
function di(e, t) {
	let n = t.split("~")[0], r = Object.prototype.hasOwnProperty.call(e.prefabs, n) ? e.prefabs[n] : null;
	return [
		n,
		...r?.tags ?? [],
		...r?.famille ? [r.famille] : [],
		"infini",
		"decor"
	];
}
function fi(e, t) {
	let n = ui.get(t);
	if (n) return n;
	let r = [];
	for (let n of t.items) {
		let t = e.models.get(n.model);
		if (!t) continue;
		let i = me(t, [
			n.x,
			n.y,
			n.z
		], [
			0,
			n.ry,
			0
		], [
			n.s,
			n.s,
			n.s
		]);
		if (!i.length) continue;
		let a = h(i);
		r.push({
			name: n.id,
			model: n.model,
			tags: di(e, n.model),
			sensor: !1,
			boxes: i,
			lo: a.lo,
			hi: a.hi
		});
	}
	return ui.set(t, r), r;
}
function pi(e, t = 1) {
	let n = e.spec;
	if (!n) return [];
	let r = Math.floor(e.center[0] / n.tile), i = n.axes === "x" ? 0 : Math.floor(e.center[1] / n.tile), a = [];
	for (let n of e.tiles.values()) Math.abs(n.cx - r) <= t && Math.abs(n.cz - i) <= t && a.push(n);
	return a;
}
function mi(e) {
	let t = e?.infini;
	return !t || !t.relief ? () => 0 : (e, n) => Ae(t, e, n);
}
function hi(e, t, n) {
	if (!e.infini || !t.spec) return;
	let r = pi(t, 1), i = r.map((e) => e.key).sort().join(";"), a = gi.get(t);
	if (!a || a.m !== e || a.sig !== i) {
		gi.set(t, {
			m: e,
			sig: i
		});
		let a = [];
		for (let t of r) a.push(...fi(e, t));
		n.probe?.setExtra(i, a), n.emitters?.setFixed(i, a);
	}
	n.rigid?.syncInfini(t);
}
var gi = /* @__PURE__ */ new WeakMap();
// src/shared/sim/pool.ts
function _i(e) {
	return JSON.stringify([
		e.model,
		e.variants,
		e.behavior,
		e.max,
		e.spawn,
		e.seed,
		e.flock?.altitude ?? null
	]);
}
var vi = class {
	constructor() {
		this.slots = /* @__PURE__ */ new Map(), this.sims = [], this.orderCounts = /* @__PURE__ */ new Map(), this.unit = 1, this.hits = [], this.onHits = null, this.onExpire = null, this.onExit = null;
	}
	get active() {
		for (let e of this.sims) if (e.n > 0 || e.spec.rate > 0) return !0;
		return !1;
	}
	sim(e) {
		return this.slots.get(e)?.sim ?? null;
	}
	mountSpecs(e, t) {
		let n = /* @__PURE__ */ new Map();
		for (let t of e) {
			let e = _i(t), r = this.slots.get(t.id), i;
			r && r.sig === e ? (Object.assign(r.sim.spec, t), i = r) : i = {
				sig: e,
				sim: new Oe(t),
				seeded: !1
			}, n.set(t.id, i);
		}
		this.slots = n, this.sims = [...n.values()].map((e) => e.sim);
		for (let e of [...this.orderCounts.keys()]) n.has(e) || this.orderCounts.delete(e);
		let r = null;
		for (let e of this.slots.values()) e.seeded || (e.seeded = !0, e.sim.seed(r ??= t()));
	}
	ordersWith(e, t) {
		if (!e || typeof e != "object") return !1;
		let n = !1;
		for (let [r, i] of Object.entries(e)) {
			let e = this.slots.get(r);
			if (!e || !i || typeof i != "object") continue;
			let a = i, o = typeof a.n == "number" ? a.n : 0, s = typeof a.clear == "number" ? a.clear : 0, c = a.kill && typeof a.kill == "object" && typeof a.kill.n == "number" ? a.kill.n : 0, l = this.orderCounts.get(r);
			if (this.orderCounts.set(r, {
				n: o,
				clear: s,
				kill: c
			}), l && (s > l.clear && (e.sim.clear(), n = !0), c > l.kill && Array.isArray(a.kill.ids) && (e.sim.kill(a.kill.ids.filter((e) => typeof e == "number")), n = !0), o > l.n)) {
				let r = b(i, this.unit), a = Math.min(16, o - l.n);
				for (let n = 0; n < a; n++) e.sim.emit(r.count ?? 1, t(), r);
				n = !0;
			}
		}
		return n;
	}
	stepWith(e, t) {
		this.hits.length = 0;
		let n = !1;
		for (let r of this.sims) {
			let i = r.expired, a = r.exited;
			r.advance(e, t, this.hits) && (n = !0), r.expired > i && r.spec.events.includes("expire") && this.onExpire?.({
				emitter: r.spec.id,
				count: r.expired - i
			}), r.exited > a && r.spec.events.includes("exit") && this.onExit?.({
				emitter: r.spec.id,
				count: r.exited - a
			});
		}
		return this.hits.length && this.onHits?.(this.hits.slice()), n;
	}
	statsWith(e) {
		let t = {};
		for (let n of this.sims) {
			let r = {
				alive: n.n,
				emitted: n.emitted,
				dropped: n.dropped,
				expired: n.expired,
				ms: Math.round(n.ms * 100) / 100
			};
			if (n.exited && (r.exited = n.exited), n.spec.publish > 0) {
				let t = n.spec.flock?.seek || n.spec.flock?.flee || n.spec.from, i = t ? e(t) : null;
				i && (r.near = n.near(i.x, i.z, n.spec.publish));
			}
			t[n.spec.id] = r;
		}
		return t;
	}
	dispose() {
		this.slots.clear(), this.sims = [], this.orderCounts.clear();
	}
}, yi = class extends vi {
	constructor(...e) {
		super(...e), this.grid = new a(2), this.fixed = new a(2), this.fixedSig = "", this.pair = new i(this.grid, this.fixed), this.ground = () => 0, this.staticBoxes = [], this.needsBoxes = !1, this.poseOf = null;
	}
	set(e, t) {
		this.unit = e.unit, this.ground = mi(e), this.fixedSig = "", this.fixed.clear(), this.needsBoxes = e.emitters.some((e) => e.mask.length > 0 || (e.flock?.avoid.length ?? 0) > 0), this.staticBoxes = this.needsBoxes ? xi(e) : [], this.mountSpecs(e.emitters, () => this.world(t));
	}
	applyOrders(e, t) {
		return this.ordersWith(e, () => this.world(t));
	}
	world(e) {
		return {
			boxes: this.pair,
			emitter: (e) => this.sim(e),
			ground: (e, t) => this.ground(e, t),
			pose: (t) => {
				if (this.poseOf) return this.poseOf(t);
				let n = e.instances.get(t);
				return !n || !n.visible ? null : {
					x: n.t.x,
					y: n.t.y,
					z: n.t.z,
					ry: n.t.ry
				};
			}
		};
	}
	rebuildGrid(e) {
		this.grid.clear();
		for (let e of this.staticBoxes) this.grid.add(e);
		let t = e.monde;
		for (let n of e.instances.values()) {
			if (!n.visible || n.placement.sensor) continue;
			let e = n.t, r = me(n.model, [
				e.x,
				e.y,
				e.z
			], [
				e.rx,
				e.ry,
				e.rz
			], [
				e.sx,
				e.sy,
				e.sz
			]);
			if (!r.length) continue;
			let i = h(r);
			this.grid.add({
				name: n.name,
				tags: bi(t, n.name, n.model.name),
				lo: i.lo,
				hi: i.hi
			});
		}
	}
	setFixed(e, t) {
		if (e !== this.fixedSig) {
			this.fixedSig = e, this.fixed.clear();
			for (let e of t) this.fixed.add(e);
		}
	}
	step(e, t) {
		return this.sims.length ? (this.needsBoxes && this.rebuildGrid(t), this.stepWith(e, this.world(t))) : !1;
	}
	stats(e) {
		return this.statsWith((t) => this.poseOf?.(t) ?? e.instances.get(t)?.t ?? null);
	}
};
function bi(e, t, n) {
	let r = n.split("~")[0], i = e && Object.prototype.hasOwnProperty.call(e.prefabs, r) ? e.prefabs[r] : null, a = [r, ...i?.tags ?? []];
	return t ? a.unshift(t) : a.push("decor"), i?.famille && a.push(i.famille), a;
}
function xi(e) {
	let t = [];
	for (let n of e.place) {
		if (n.name || n.hidden) continue;
		let r = e.models.get(n.model);
		if (!r) continue;
		let i = me(r, n.at, n.rot, n.scale);
		if (!i.length) continue;
		let a = h(i);
		if (t.push({
			name: "",
			tags: bi(e, "", n.model),
			lo: a.lo,
			hi: a.hi
		}), t.length >= 4e3) break;
	}
	return t;
}
function Si(e, t, n, r, i, a, o) {
	let s = Math.cos(i), c = Math.sin(i), l = Math.cos(a), u = Math.sin(a);
	e[0] = s * o, e[1] = 0, e[2] = -c * o, e[3] = 0, e[4] = c * u * o, e[5] = l * o, e[6] = s * u * o, e[7] = 0, e[8] = c * l * o, e[9] = -u * o, e[10] = s * l * o, e[11] = 0, e[12] = t, e[13] = n, e[14] = r, e[15] = 1;
}
// src/addons/3d/emitters3d.ts
var Ci = class extends yi {
	constructor() {
		super(), this.group = new j.Group(), this.drawn = [], this.tmp = we(), this.tmp2 = we(), this.mat = new j.Matrix4(), this.group.name = "monde~emitters";
	}
	mount(e, t, n) {
		this.clearMeshes(), this.set(e, n), this.drawn = this.sims.map((n) => {
			let r = n.spec;
			return {
				sim: n,
				variants: r.variants.map((n) => ({ parts: t(e.models.get(n.model), n.roles).map((e) => {
					let t = new j.InstancedMesh(e.geo, e.mat, r.max);
					t.name = `${r.id}~emit`, t.count = 0, t.frustumCulled = !1, t.instanceMatrix.setUsage(j.DynamicDrawUsage);
					for (let n = 0; n < r.max; n++) t.setColorAt(n, e.color);
					return t.instanceColor && (t.instanceColor.needsUpdate = !0), this.group.add(t), {
						im: t,
						local: e.local
					};
				}) }))
			};
		});
		for (let e of this.drawn) this.draw(e);
	}
	advance(e, t) {
		if (!this.drawn.length) return !1;
		let n = this.step(e, t);
		for (let e of this.drawn) n = this.draw(e) || n;
		return n;
	}
	draw(e) {
		let t = e.sim, n = e.variants.map(() => 0);
		for (let r = 0; r < t.n; r++) {
			let i = e.variants.length > 1 ? t.variant[r] % e.variants.length : 0, a = n[i]++, o = t.size[r];
			Si(this.tmp, t.px[r], t.py[r], t.pz[r], t.heading(r), t.pitch(r), o);
			for (let t of e.variants[i].parts) ie(this.tmp2, this.tmp, t.local), this.mat.fromArray(this.tmp2), t.im.setMatrixAt(a, this.mat);
		}
		let r = !1;
		return e.variants.forEach((e, t) => {
			for (let i of e.parts) (i.im.count !== n[t] || n[t] > 0) && (r = !0), i.im.count = n[t], n[t] > 0 && (i.im.instanceMatrix.needsUpdate = !0);
		}), r;
	}
	clearMeshes() {
		for (let e of this.drawn) for (let t of e.variants) for (let e of t.parts) e.im.dispose();
		this.drawn = [], this.group.clear();
	}
	dispose() {
		this.clearMeshes(), super.dispose();
	}
};
// src/shared/sim/particle-set.ts
function wi(e) {
	return JSON.stringify([e.max, e.seed]);
}
var Ti = class {
	constructor() {
		this.systems = [], this.byId = /* @__PURE__ */ new Map(), this.orders = /* @__PURE__ */ new Map(), this.vent = [
			0,
			0,
			0
		], this.unit = 1, this.now = 0, this.poseOf = null, this.trailed = /* @__PURE__ */ new Set();
	}
	get active() {
		for (let e of this.systems) if (e.alive(this.now)) return !0;
		return !1;
	}
	set(e) {
		this.unit = e.unit, this.vent = e.vent;
		let t = /* @__PURE__ */ new Map();
		for (let n of e.particles) {
			let e = this.byId.get(n.id);
			e && wi(e.spec) === wi(n) ? (Object.assign(e.spec, n), t.set(n.id, e)) : t.set(n.id, new ae(n));
		}
		this.byId = t, this.systems = [...t.values()];
		for (let e of [...this.orders.keys()]) t.has(e) || this.orders.delete(e);
	}
	get(e) {
		return this.byId.get(e);
	}
	source(e) {
		let t = e.from ? this.poseOf?.(e.from) : null, [n, r, i] = e.offset;
		if (t) {
			let e = Math.cos(t.ry), a = Math.sin(t.ry);
			return {
				at: [
					t.x + n * e + i * a,
					t.y + r,
					t.z - n * a + i * e
				],
				yaw: t.ry
			};
		}
		return {
			at: [
				e.at[0] + n,
				e.at[1] + r,
				e.at[2] + i
			],
			yaw: 0
		};
	}
	applyOrders(e) {
		if (!e || typeof e != "object") return !1;
		let t = !1;
		for (let [n, r] of Object.entries(e)) {
			let e = this.byId.get(n);
			if (!e || !r || typeof r != "object") continue;
			let i = typeof r.n == "number" ? r.n : 0, a = this.orders.get(n);
			if (this.orders.set(n, i), a === void 0 || i <= a) continue;
			let o = y(r, this.unit), s = this.source(e.spec);
			for (let t = 0; t < Math.min(8, i - a); t++) this.burst(e, o.at ?? s.at, o, o.at ? 0 : s.yaw);
			t = !0;
		}
		return t;
	}
	burst(e, t, n = {}, r = 0) {
		e.burstAt(this.now, t, n, r), e.spec.then && e.pending.push({
			t: this.now + e.spec.life[1] * .6,
			at: [...t],
			scale: n.scale ?? 1
		});
	}
	impact(e, t) {
		let n = this.byId.get(e);
		n && this.burst(n, [
			t.x,
			t.y,
			t.z
		]);
	}
	trail(e, t, n) {
		let r = this.byId.get(e);
		if (!r || !t.n) return;
		let i = (r.spec.rate > 0 ? r.spec.rate : 30) * n;
		for (let e = 0; e < t.n; e++) {
			let n = Math.floor(i);
			Math.random() < i - n && n++, n > 0 && r.spawn(n, this.now, [
				t.px[e],
				t.py[e],
				t.pz[e]
			], t.heading(e), 1, 0, [
				t.vx[e] * .2,
				t.vy[e] * .2,
				t.vz[e] * .2
			]);
		}
	}
	step(e) {
		this.now += e;
		for (let t of this.systems) {
			let n = t.spec;
			if (n.rate > 0 && !this.trailed.has(n.id)) {
				let r = this.source(n);
				n.mode === "nappe" && !t.filled && t.prefill(t.steady(), this.now, r.at, r.yaw), t.continuous(e, this.now, r.at, r.yaw);
			}
			if (t.pending.length) {
				let e = t.pending.filter((e) => e.t <= this.now);
				if (e.length) {
					t.pending = t.pending.filter((e) => e.t > this.now);
					let r = this.byId.get(n.then);
					if (r && r !== t) for (let t of e) r.burstAt(this.now, t.at, { scale: t.scale });
				}
			}
		}
	}
	lights() {
		let e = [];
		for (let t of this.systems) {
			let n = t.spec.light;
			if (!n) continue;
			let r, i;
			if (t.spec.rate > 0) r = 0, i = this.source(t.spec).at;
			else {
				let e = this.now - t.lastBurst, n = Math.max(.05, t.spec.life[1]);
				if (e > n) continue;
				r = e / n, i = t.lastBurstAt;
			}
			let a = n.intensity[0] + (n.intensity[1] - n.intensity[0]) * r;
			if (!(a <= .01) && (e.push({
				color: n.color,
				intensity: a,
				radius: n.radius,
				at: i
			}), e.length >= 4)) break;
		}
		return e;
	}
	dispose() {
		this.systems = [], this.byId.clear(), this.orders.clear();
	}
}, Ei = {
	disque: 0,
	flocon: 1,
	goutte: 2,
	eclat: 3,
	trait: 4,
	volute: 5
}, Di = "\nattribute vec3 aP0;\nattribute vec3 aV0;\nattribute vec4 aT;\nattribute float aTint;\nuniform float uNow;\nuniform vec3 uAcc;\nuniform float uDrag;\nuniform float uTurb;\nuniform vec2 uSize;\nuniform vec3 uColors[4];\nuniform float uN;\nuniform vec2 uOpacity;\nuniform vec2 uFade;\nuniform float uStretch;\nuniform float uSpin;\nuniform float uFloor;\nuniform float uFloorY;\nuniform float uSizeK;\nuniform float uMinPx;\nuniform float uViewH;\nvarying vec2 vUv;\nvarying vec4 vCol;\nvarying float vSeed;\n\nvec3 posAt(float t) {\n  float f, g;\n  if (uDrag > 1e-4) { f = (1.0 - exp(-uDrag * t)) / uDrag; g = (t - f) / uDrag; }\n  else { f = t; g = 0.5 * t * t; }\n  float sd = aT.z * 6.2831853;\n  float tu = uTurb * t;\n  vec3 p = aP0 + aV0 * f + uAcc * g + vec3(sin(t * 1.7 + sd) * tu * 0.35, sin(t * 2.3 + sd * 1.3) * tu * 0.2, cos(t * 1.9 + sd * 0.7) * tu * 0.35);\n  if (uFloor > 0.5) p.y = max(p.y, uFloorY);\n  return p;\n}\n\nvec3 ramp(float k) {\n  if (uN < 1.5) return uColors[0];\n  float x = clamp(k, 0.0, 0.9999) * (uN - 1.0);\n  float i = floor(x);\n  float f = x - i;\n  vec3 a = i < 0.5 ? uColors[0] : i < 1.5 ? uColors[1] : uColors[2];\n  vec3 b = i < 0.5 ? uColors[1] : i < 1.5 ? uColors[2] : uColors[3];\n  return mix(a, b, f);\n}\n\nvoid main() {\n  float t = uNow - aT.x;\n  float life = aT.y;\n  vUv = position.xy + 0.5;\n  vSeed = aT.z;\n  if (t < 0.0 || t > life) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vCol = vec4(0.0); return; }\n  float k = t / life;\n  vec3 p = posAt(t);\n  float size = max(1e-4, mix(uSize.x, uSize.y, k) * aT.w * uSizeK);\n  vec4 mv = modelViewMatrix * vec4(p, 1.0);\n  // taille minimale à l'écran (pluie, flocons vus de loin) : élargi, et plus transparent d'autant\n  float fade = 1.0;\n  if (uMinPx > 0.0) {\n    float ppm = projectionMatrix[1][1] * uViewH * 0.5 / (projectionMatrix[3][3] > 0.5 ? 1.0 : max(0.01, -mv.z));\n    float minS = uMinPx / max(1e-4, ppm);\n    if (size < minS) { fade = mix(1.0, size / minS, 0.45); size = minS; }\n  }\n  vec2 c = position.xy;\n  float ang = uSpin * t * 6.2831853 + aT.z * 6.2831853;\n  c = mat2(cos(ang), sin(ang), -sin(ang), cos(ang)) * c;\n  if (uStretch > 0.0) {\n    // vitesse à l'âge t (dérivée de la forme close, turbulence négligée), dans le repère de la vue\n    vec3 vel = uDrag > 1e-4 ? aV0 * exp(-uDrag * t) + uAcc * (1.0 - exp(-uDrag * t)) / uDrag : aV0 + uAcc * t;\n    vec2 d = (modelViewMatrix * vec4(vel, 0.0)).xy;\n    float sp = length(d);\n    if (sp > 1e-4) {\n      vec2 dir = d / sp;\n      // repère direct (nrm, dir) : un repère inversé retournait le quad, éliminé comme face arrière\n      vec2 nrm = vec2(dir.y, -dir.x);\n      c = dir * position.y * (1.0 + sp * uStretch / size) + nrm * position.x;\n    }\n  }\n  mv.xy += c * size;\n  gl_Position = projectionMatrix * mv;\n  vec3 col = ramp(k);\n  if (aTint > 0.5) {\n    float n = aTint - 1.0;\n    vec3 tint = vec3(floor(n / 65536.0), mod(floor(n / 256.0), 256.0), mod(n, 256.0)) / 255.0;\n    col = mix(col, tint, 0.75);\n  }\n  // fondus d'entrée et de sortie (fraction de la vie) : un grain de fumée ou de brume ne surgit pas plein\n  float env = 1.0;\n  if (uFade.x > 0.0) env *= smoothstep(0.0, uFade.x, k);\n  if (uFade.y > 0.0) env *= 1.0 - smoothstep(1.0 - uFade.y, 1.0, k);\n  vCol = vec4(col, mix(uOpacity.x, uOpacity.y, k) * fade * env);\n}\n", Oi = "\nuniform float uSprite;\nuniform float uHard;\nuniform float uOpacityK;\nvarying vec2 vUv;\nvarying vec4 vCol;\nvarying float vSeed;\nvoid main() {\n  vec2 q = vUv * 2.0 - 1.0;\n  float d = length(q);\n  float a;\n  if (uSprite < 0.5) a = 1.0 - smoothstep(mix(0.45, 0.9, uHard), 1.0, d);\n  else if (uSprite < 1.5) {\n    float an = atan(q.y, q.x);\n    float r = 0.55 + 0.4 * abs(cos(3.0 * an));\n    a = 1.0 - smoothstep(r - 0.12, r, d);\n  } else if (uSprite < 2.5) {\n    vec2 e = vec2(q.x * 1.6, q.y + 0.25 * (1.0 - q.y * q.y));\n    a = 1.0 - smoothstep(0.75, 0.95, length(e));\n  } else if (uSprite < 3.5) {\n    a = step(abs(q.x) + abs(q.y) * 0.6, 0.9);\n  } else if (uSprite < 4.5) {\n    a = 1.0 - smoothstep(0.5, 1.0, length(vec2(q.x * 2.0, q.y)));\n  } else {\n    float w = 0.75 + 0.25 * sin(atan(q.y, q.x) * 3.0 + vSeed * 20.0);\n    a = pow(max(0.0, 1.0 - d / w), 1.6);\n  }\n  a *= vCol.a * uOpacityK;\n  if (a < 0.01) discard;\n  OUTPUT\n}\n", ki = "gl_FragColor = vec4(vCol.rgb, a);", Ai = "outColor = uAdd > 0.5 ? vec4(vCol.rgb * a, 0.0) : vec4(vCol.rgb * a, a);\n  outData = vec4(0.0);";
function ji(e) {
	return e ? {
		vertexShader: Di.replace(/^attribute /gm, "in ").replace(/^varying /gm, "out "),
		fragmentShader: "precision highp float;\nlayout(location = 0) out vec4 outColor;\nlayout(location = 1) out vec4 outData;\nuniform float uAdd;\n" + Oi.replace(/^varying /gm, "in ").replace("OUTPUT", Ai)
	} : {
		vertexShader: Di,
		fragmentShader: Oi.replace("OUTPUT", ki)
	};
}
function Mi() {
	return new j.PlaneGeometry(1, 1);
}
function Ni(e, t, n = {}) {
	let r = e.spec, i = new j.InstancedBufferGeometry();
	i.index = t.index, i.setAttribute("position", t.getAttribute("position"));
	let a = new j.InstancedBufferAttribute(e.p0, 3).setUsage(j.DynamicDrawUsage), o = new j.InstancedBufferAttribute(e.v0, 3).setUsage(j.DynamicDrawUsage), s = new Float32Array(r.max * 4), c = new j.InstancedBufferAttribute(s, 4).setUsage(j.DynamicDrawUsage), l = new j.InstancedBufferAttribute(e.tint, 1).setUsage(j.DynamicDrawUsage);
	i.setAttribute("aP0", a), i.setAttribute("aV0", o), i.setAttribute("aT", c), i.setAttribute("aTint", l), i.instanceCount = r.max;
	let u = r.blend === "add", d = ji(!!n.mrt), f = new j.ShaderMaterial({
		...n.mrt ? { glslVersion: j.GLSL3 } : {},
		vertexShader: d.vertexShader,
		fragmentShader: d.fragmentShader,
		transparent: !0,
		depthWrite: !1,
		side: j.DoubleSide,
		...n.mrt ? {
			blending: j.CustomBlending,
			blendEquation: j.AddEquation,
			blendSrc: j.OneFactor,
			blendDst: u ? j.OneFactor : j.OneMinusSrcAlphaFactor,
			blendSrcAlpha: j.OneFactor,
			blendDstAlpha: u ? j.OneFactor : j.OneMinusSrcAlphaFactor
		} : { blending: u ? j.AdditiveBlending : j.NormalBlending },
		uniforms: {
			uNow: { value: 0 },
			uAcc: { value: new j.Vector3() },
			uDrag: { value: 0 },
			uTurb: { value: 0 },
			uSize: { value: new j.Vector2() },
			uColors: { value: [
				0,
				1,
				2,
				3
			].map(() => new j.Vector3()) },
			uN: { value: 1 },
			uOpacity: { value: new j.Vector2() },
			uFade: { value: new j.Vector2() },
			uStretch: { value: 0 },
			uSpin: { value: 0 },
			uFloor: { value: 0 },
			uFloorY: { value: n.floorY ?? 0 },
			uSizeK: { value: 1 },
			uMinPx: { value: n.minPx ?? 0 },
			uViewH: { value: 600 },
			uOpacityK: { value: 1 },
			uSprite: { value: 0 },
			uHard: { value: +!!n.hard },
			uAdd: { value: +!!u }
		}
	}), p = new j.Mesh(i, f);
	p.name = `${r.id}~particles`, p.frustumCulled = !1, p.renderOrder = u ? 20 : 10, p.raycast = () => {};
	let m = {
		sys: e,
		mesh: p,
		geo: i,
		mat: f,
		attrs: {
			p0: a,
			v0: o,
			t: c,
			tint: l
		},
		tbuf: s
	};
	return Pi(m, n.vent ?? [
		0,
		0,
		0
	]), e.dirty = [0, r.max], Ii(m), m;
}
function Pi(e, t) {
	let n = e.sys.spec, i = e.mat.uniforms;
	i.uAcc.value.set(...ke(n, t)), i.uDrag.value = n.drag, i.uTurb.value = n.turbulence, i.uSize.value.set(n.size[0], n.size[1]), i.uColors.value.forEach((e, t) => e.set(...r(n.color[Math.min(t, n.color.length - 1)]))), i.uN.value = n.color.length, i.uOpacity.value.set(n.opacity[0], n.opacity[1]), i.uFade.value.set(n.fade[0], n.fade[1]), i.uStretch.value = n.stretch, i.uSpin.value = n.spin, i.uFloor.value = +!!n.floor, i.uSprite.value = Ei[n.sprite];
}
function Fi(e, t) {
	e.mat.uniforms.uNow.value = t, e.mat.uniforms.uOpacityK.value = e.sys.presence(t);
}
function Ii(e) {
	let t = e.sys;
	if (!t.dirty) return;
	let [n, r] = t.dirty;
	t.dirty = null;
	for (let i = n; i < r; i++) e.tbuf[i * 4] = t.born[i], e.tbuf[i * 4 + 1] = t.life[i], e.tbuf[i * 4 + 2] = t.seed[i], e.tbuf[i * 4 + 3] = t.scale[i];
	let { p0: i, v0: a, t: o, tint: s } = e.attrs;
	for (let [e, t] of [
		[i, 3],
		[a, 3],
		[o, 4],
		[s, 1]
	]) {
		let i = n * t, a = r * t, o = e.updateRanges[0];
		o && (i = Math.min(i, o.start), a = Math.max(a, o.start + o.count)), e.clearUpdateRanges(), e.addUpdateRange(i, a - i), e.needsUpdate = !0;
	}
}
function Li(e) {
	e.geo.dispose(), e.mat.dispose();
}
// src/addons/3d/particles3d.ts
var Ri = class extends Ti {
	constructor() {
		super(), this.group = new j.Group(), this.drawn = [], this.lightPool = [], this.group.name = "monde~particles", this.quad = Mi();
	}
	mount(e) {
		this.clearMeshes(), this.set(e);
		let t = +(e.look === "toon");
		if (this.drawn = this.systems.map((e) => {
			let n = Ni(e, this.quad, {
				hard: t > 0,
				vent: this.vent
			});
			return Fi(n, this.now), this.group.add(n.mesh), n;
		}), this.systems.some((e) => e.spec.light)) for (let e = 0; e < 4; e++) {
			let e = new j.PointLight(16777215, 0, 6, 2);
			this.lightPool.push(e), this.group.add(e);
		}
	}
	advance(e) {
		if (!this.drawn.length) return !1;
		this.step(e);
		for (let e of this.drawn) Ii(e), Fi(e, this.now);
		return this.placeLights(), this.active;
	}
	placeLights() {
		if (!this.lightPool.length) return;
		let e = this.lights();
		this.lightPool.forEach((t, n) => {
			let r = e[n];
			r ? (t.color.set(r.color), t.intensity = r.intensity, t.distance = r.radius, t.position.set(r.at[0], r.at[1], r.at[2])) : t.intensity = 0;
		});
	}
	clearMeshes() {
		for (let e of this.drawn) Li(e);
		this.drawn = [], this.group.clear(), this.lightPool = [];
	}
	dispose() {
		this.clearMeshes(), this.quad.dispose(), super.dispose();
	}
}, zi = 12, Bi = class extends ne {
	constructor() {
		super(), this.group = new j.Group(), this.grounds = /* @__PURE__ */ new Map(), this.groundMat = new j.MeshStandardMaterial({
			vertexColors: !0,
			roughness: 1,
			metalness: 0
		}), this.pools = /* @__PURE__ */ new Map(), this.partsOf = null, this.monde = null, this.tmp = we(), this.tmp2 = we(), this.mat = new j.Matrix4(), this.poseOf = null, this.onState = null, this.lastState = 0, this.group.name = "monde~infini";
	}
	mount(e, t) {
		this.monde = e, this.partsOf = t, this.set(e.infini);
		for (let e of this.pools.values()) for (let t of e.parts) t.im.dispose();
		this.pools.clear(), this.group.clear();
		for (let e of this.grounds.values()) e.geometry.dispose();
		this.grounds.clear(), this.changed = !0;
	}
	advance(e) {
		let t = this.spec;
		if (!t || !this.monde) return !1;
		let n = t.follow ? this.poseOf?.(t.follow) : null, r = this.update(n ? n.x : t.center[0], n ? n.z : t.center[1]);
		return r && this.rebuild(), this.onState && e - this.lastState > 250 && (this.lastState = e, this.onState(this.state())), r;
	}
	rebuild() {
		this.spec;
		let e = this.monde;
		for (let [e, t] of this.grounds) this.tiles.has(e) || (t.removeFromParent(), t.geometry.dispose(), this.grounds.delete(e));
		for (let e of this.tiles.values()) this.grounds.has(e.key) || this.grounds.set(e.key, this.groundOf(e));
		let t = /* @__PURE__ */ new Map();
		for (let e of this.tiles.values()) for (let n of e.items) {
			let e = t.get(n.model) ?? [];
			e.push(n), t.set(n.model, e);
		}
		for (let [e, n] of this.pools) if (!t.has(e)) for (let e of n.parts) e.im.count = 0;
		for (let [n, r] of t) {
			let t = e.models.get(n);
			if (!t) continue;
			let i = this.pools.get(n);
			if (!i || i.cap < r.length) {
				let e = Math.max(64, Math.ceil(r.length * 1.5)), a = (i ? i.parts.map((e) => e.part) : this.partsOf(t)).map((t) => {
					let r = new j.InstancedMesh(t.geo, t.mat, e);
					r.name = `${n}~infini`, r.frustumCulled = !1;
					for (let n = 0; n < e; n++) r.setColorAt(n, t.color);
					return r.instanceColor && (r.instanceColor.needsUpdate = !0), {
						im: r,
						local: t.local,
						part: t
					};
				});
				if (i) for (let e of i.parts) e.im.removeFromParent(), e.im.dispose();
				i = {
					model: t,
					parts: a,
					cap: e
				};
				for (let e of a) this.group.add(e.im);
				this.pools.set(n, i);
			}
			r.forEach((e, t) => {
				Si(this.tmp, e.x, e.y, e.z, e.ry, 0, e.s);
				for (let e of i.parts) ie(this.tmp2, this.tmp, e.local), this.mat.fromArray(this.tmp2), e.im.setMatrixAt(t, this.mat);
			});
			for (let e of i.parts) e.im.count = r.length, e.im.instanceMatrix.needsUpdate = !0;
		}
	}
	groundOf(e) {
		let t = this.spec, n = t.tile, r = e.cx * n, i = e.cz * n, a = /* @__PURE__ */ new Float32Array(507), o = /* @__PURE__ */ new Float32Array(507), s = new j.Color();
		for (let e = 0; e < 13; e++) for (let c = 0; c < 13; c++) {
			let l = r + e / zi * n, u = i + c / zi * n, d = (e * 13 + c) * 3;
			a[d] = l, a[d + 1] = Ae(t, l, u), a[d + 2] = u, s.set(De(t, l, u).color), o[d] = s.r, o[d + 1] = s.g, o[d + 2] = s.b;
		}
		let c = [];
		for (let e = 0; e < zi; e++) for (let t = 0; t < zi; t++) {
			let n = e * 13 + t, r = (e + 1) * 13 + t;
			c.push(n, n + 1, r, r, n + 1, r + 1);
		}
		let l = new j.BufferGeometry();
		l.setAttribute("position", new j.BufferAttribute(a, 3)), l.setAttribute("color", new j.BufferAttribute(o, 3)), l.setIndex(c), l.computeVertexNormals();
		let u = new j.Mesh(l, this.groundMat);
		return u.name = `infini~sol~${e.key}`, u.receiveShadow = !0, this.group.add(u), u;
	}
	dispose() {
		for (let e of this.pools.values()) for (let t of e.parts) t.im.dispose();
		this.pools.clear();
		for (let e of this.grounds.values()) e.geometry.dispose();
		this.grounds.clear(), this.groundMat.dispose(), this.group.clear();
	}
}, Vi = new j.Sphere(), Hi = new j.Vector3(), Ui = class {
	constructor() {
		this.max = 512, this.onUpdate = null, this.lastScan = 0, this.want = /* @__PURE__ */ new Map(), this.job = null, this.timer = null, this.pump = () => {
			this.timer = null;
			let e = this.job;
			if (!e) return;
			let t = e.job.step(6);
			if (!t) {
				this.timer = setTimeout(this.pump, 0);
				return;
			}
			let n = e.job.size;
			e.tx.dispose(), e.tx.image = {
				data: t,
				width: n,
				height: n
			}, e.tx.userData.size = n, e.tx.needsUpdate = !0, this.job = null, this.onUpdate?.(), this.next();
		};
	}
	static tag(e, t, n) {
		let r = e.userData;
		r.tex = t, r.base = n, r.size = 128, e.anisotropy = 8;
	}
	scan(e, t, n, r) {
		if (r - this.lastScan < 250) return;
		this.lastScan = r, t.getWorldPosition(Hi);
		let i = t, a = t, o = i.isPerspectiveCamera ? n / (2 * Math.tan(j.MathUtils.degToRad(i.fov) / 2)) : 0, s = a.isOrthographicCamera ? n * a.zoom / Math.max(1e-6, a.top - a.bottom) : 0, c = i.isPerspectiveCamera ? Math.max(.05, i.near) : .05;
		this.want.clear(), e.traverseVisible((e) => {
			let t = e;
			if (!t.isMesh) return;
			let n = t.material;
			if (!n || Array.isArray(n)) return;
			let r = n.map ?? n.bumpMap;
			if (!r?.userData?.tex) return;
			let i = s;
			if (!i) {
				let e = t;
				e.isInstancedMesh ? (e.boundingSphere || e.computeBoundingSphere(), Vi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)) : (t.geometry.boundingSphere || t.geometry.computeBoundingSphere(), Vi.copy(t.geometry.boundingSphere).applyMatrix4(t.matrixWorld));
				let n = Math.max(c, Hi.distanceTo(Vi.center) - Vi.radius);
				i = o / n;
			}
			let a = Se(i, r.userData.tex.scale || 1, this.max);
			a > (this.want.get(r) ?? 0) && this.want.set(r, a);
		}), this.job || this.next();
	}
	next() {
		let e = null, t = 0;
		for (let [n, r] of this.want) {
			let i = n.userData.size ?? 128;
			r > i && r / i > t && (t = r / i, e = n);
		}
		e && (this.job = {
			tx: e,
			job: new S(e.userData.tex, e.userData.base, this.want.get(e))
		}, this.pump());
	}
	dispose() {
		this.timer && clearTimeout(this.timer), this.timer = null, this.job = null, this.want.clear();
	}
}, Wi = 256, Gi = /* @__PURE__ */ new Map();
function Ki(e, t) {
	let n = new j.DataTexture(e, Wi, Wi, j.RGBAFormat);
	return n.wrapS = n.wrapT = j.RepeatWrapping, n.magFilter = j.LinearFilter, n.minFilter = j.LinearMipmapLinearFilter, n.generateMipmaps = !0, n.anisotropy = 8, n.repeat.set(t.scale, t.scale), n.center.set(.5, .5), n.rotation = t.angle * Math.PI / 180, n.needsUpdate = !0, n;
}
var qi = (e) => `${e.kind}|${e.seed}|${e.scale}|${e.angle}`;
function Ji(e, t) {
	let n = Math.round(t * 10) / 10, r = `n|${qi(e)}|${n}`, i = Gi.get(r);
	return i || Gi.set(r, i = Ki(c(C(e, Wi), Wi, .5 + n * 2.5), e)), i;
}
function Yi(e, t) {
	let n = Math.round(t * 10) / 10, r = `o|${qi(e)}|${n}`, i = Gi.get(r);
	return i || Gi.set(r, i = Ki(x(C(e, Wi), Wi, n), e)), i;
}
function Xi(e, t = 0) {
	return t > 8 ? e : e.replace(/^[ \t]*#include +<([\w\d./]+)>/gm, (e, n) => Xi(j.ShaderChunk[n] ?? "", t + 1));
}
var Zi = "\nuniform float pDepth;\nvec2 parallaxUv(vec2 uv) {\n  vec3 vpos = -vViewPosition;\n  vec3 dp1 = dFdx(vpos), dp2 = dFdy(vpos);\n  vec2 duv1 = dFdx(uv), duv2 = dFdy(uv);\n  vec3 N = normalize(cross(dp1, dp2));\n  vec3 dp2perp = cross(dp2, N), dp1perp = cross(N, dp1);\n  vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;\n  vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;\n  float inv = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12));\n  mat3 TBN = mat3(T * inv, B * inv, N);\n  vec3 V = normalize(vViewPosition);\n  vec3 vt = normalize(V * TBN);\n  const int STEPS = 14;\n  float layer = 1.0 / float(STEPS);\n  vec2 P = vt.xy / max(vt.z, 0.25) * pDepth;\n  vec2 dUV = P * layer;\n  vec2 cur = uv;\n  float depthAt = 1.0 - textureGrad(roughnessMap, cur, duv1, duv2).b;\n  float d = 0.0;\n  for (int i = 0; i < STEPS; i++) {\n    if (d >= depthAt) break;\n    cur -= dUV;\n    depthAt = 1.0 - textureGrad(roughnessMap, cur, duv1, duv2).b;\n    d += layer;\n  }\n  vec2 prev = cur + dUV;\n  float after = depthAt - d;\n  float before = (1.0 - textureGrad(roughnessMap, prev, duv1, duv2).b) - d + layer;\n  float w = after / (after - before + 1e-5);\n  return mix(cur, prev, clamp(w, 0.0, 1.0));\n}\n";
function Qi(e, t) {
	let n = t * .08;
	e.onBeforeCompile = (e) => {
		e.uniforms.pDepth = { value: n };
		let t = Xi(e.fragmentShader), r = t.indexOf("void main()");
		if (r < 0) return;
		let i = t.slice(0, r), a = t.slice(r);
		a = a.replace(/\bv(Map|NormalMap|RoughnessMap|AoMap|BumpMap|MetalnessMap)Uv\b/g, "pUv"), a = a.replace(/void main\(\)\s*\{/, "void main() {\n  vec2 pUv = parallaxUv(vMapUv);"), e.fragmentShader = i + Zi + a;
	}, e.customProgramCacheKey = () => "parallax", e.userData.parallax = n;
}
// src/addons/3d/herbes3d.ts
var $i = 8;
function ea(e, t) {
	let n = ee(e, t), r = new j.BufferGeometry();
	return r.setAttribute("position", new j.Float32BufferAttribute(n.pos, 3)), r.setAttribute("normal", new j.Float32BufferAttribute(n.nrm, 3)), r.setAttribute("uv", new j.Float32BufferAttribute(n.uv, 2)), r.setAttribute("head", new j.Float32BufferAttribute(n.head, 1)), r.setAttribute("bh", new j.Float32BufferAttribute(n.bh, 1)), r.setIndex(n.idx), r;
}
function ta(e, t, n) {
	let r = n === "toon" ? new j.MeshToonMaterial({
		color: 16777215,
		side: j.DoubleSide
	}) : new j.MeshStandardMaterial({
		color: 16777215,
		roughness: .85,
		metalness: 0,
		side: j.DoubleSide
	}), i = {
		...t,
		base: { value: new j.Color(e.base) },
		tip: { value: new j.Color(e.tip) },
		sway: { value: e.sway },
		flowerHeads: { value: +!!e.flowers.length }
	};
	return r.onBeforeCompile = (e) => {
		Object.assign(e.uniforms, i), e.vertexShader = e.vertexShader.replace("#include <common>", `#include <common>
uniform float time; uniform vec3 wind; uniform vec4 push[${$i}]; uniform float sway;
attribute float head; attribute float bh; varying float vH; varying float vHead;
${te({
			time: "time",
			wind: "wind.xz",
			sway: "sway",
			push: "push"
		})}`).replace("#include <project_vertex>", "vec4 wp = modelMatrix * instanceMatrix * vec4(transformed, 1.0);\nvec3 root = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;\nfloat hgt = length(vec3(instanceMatrix[1].xyz));\nfloat k = clamp(bh, 0.0, 1.0);\nk = k * k;\nvec2 w = herbeBend(root);\nwp.xz += w * k * hgt;\nwp.y -= dot(w, w) * k * hgt * 0.35;\nvec4 mvPosition = viewMatrix * wp;\ngl_Position = projectionMatrix * mvPosition;\nvH = bh; vHead = head;"), e.fragmentShader = e.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 base; uniform vec3 tip; uniform float flowerHeads; varying float vH; varying float vHead;").replace("#include <color_fragment>", "#include <color_fragment>\nvec3 g = mix(base, tip, smoothstep(0.0, 1.0, vH));\nvec3 headCol = flowerHeads > 0.5 ? diffuseColor.rgb : tip * diffuseColor.rgb;\ndiffuseColor.rgb = mix(g * (flowerHeads > 0.5 ? vec3(1.0) : diffuseColor.rgb), headCol, vHead);");
	}, r.customProgramCacheKey = () => `herbes|${n}`, r;
}
var na = class {
	constructor() {
		this.group = new j.Group(), this.shared = {
			time: { value: 0 },
			wind: { value: new j.Vector3(1.2, 0, .5) },
			push: { value: Array.from({ length: $i }, () => new j.Vector4(0, 0, 0, 0)) }
		}, this.meshes = [], this.sig = "", this.count = 0, this.group.name = "monde~herbes";
	}
	mount(t, n) {
		let r = JSON.stringify([
			t.herbes,
			t.detail,
			t.look,
			n.length
		]), i = t.vent;
		if (Math.hypot(i[0], i[2]) > .01 ? this.shared.wind.value.set(i[0], i[1], i[2]) : this.shared.wind.value.set(1.2, 0, .5), r === this.sig || (this.sig = r, this.clear(), !t.herbes.length)) return;
		let a = _(t.herbes, u[t.detail] ?? u[1]), o = new j.Matrix4(), s = new j.Quaternion(), c = new j.Vector3(), l = new j.Vector3(), d = new j.Vector3(0, 1, 0), f = new j.Color(), p = new j.Color(1, 1, 1);
		t.herbes.forEach((r, i) => {
			let u = e(r, a[i], n), m = u.length / 6;
			if (!m) return;
			let h = new j.InstancedMesh(ea(r.kind, r.width), ta(r, this.shared, t.look), m);
			h.name = `herbes~${i}`, h.castShadow = !1, h.receiveShadow = !0, h.frustumCulled = !1;
			let g = r.flowers.map((e) => new j.Color(e));
			for (let e = 0; e < m; e++) {
				let t = e * 6;
				c.set(u[t], 0, u[t + 1]), s.setFromAxisAngle(d, u[t + 2]);
				let n = u[t + 3];
				l.set(1, n, 1), h.setMatrixAt(e, o.compose(c, s, l));
				let i = w(r, u[t + 4]);
				i.flower >= 0 ? f.copy(g[i.flower]) : f.copy(p).multiplyScalar(i.shade), h.setColorAt(e, f);
			}
			h.instanceMatrix.needsUpdate = !0, h.instanceColor && (h.instanceColor.needsUpdate = !0), this.group.add(h), this.meshes.push(h), this.count += m;
		});
	}
	advance(e, t) {
		if (!this.meshes.length) return !1;
		this.shared.time.value = e;
		let n = this.shared.push.value;
		for (let e = 0; e < $i; e++) {
			let r = t[e];
			r ? n[e].set(r.x, r.z, r.r, 1) : n[e].set(0, 0, 0, 0);
		}
		return !0;
	}
	get active() {
		return this.meshes.length > 0;
	}
	clear() {
		for (let e of this.meshes) e.geometry.dispose(), e.material.dispose(), e.removeFromParent(), e.dispose();
		this.meshes = [], this.count = 0;
	}
	dispose() {
		this.clear(), this.sig = "";
	}
};
function ra(e) {
	let t = [], n = [], { cols: r, rows: i } = e;
	if (e.spec.kind === "jupe") {
		for (let e = 0; e < i; e++) for (let a = 0; a < r; a++) if (t.push(a / r, 1 - e / (i - 1)), e + 1 < i) {
			let t = e * r + a, i = e * r + (a + 1) % r;
			n.push(t, t + r, i, i, t + r, i + r);
		}
		return {
			verts: e.n,
			uv: t,
			idx: n
		};
	}
	if (e.spec.kind === "tissu") {
		for (let e = 0; e < i; e++) for (let a = 0; a < r; a++) if (t.push(a / (r - 1), 1 - e / (i - 1)), e + 1 < i && a + 1 < r) {
			let t = e * r + a;
			n.push(t, t + r, t + 1, t + 1, t + r, t + r + 1);
		}
		return {
			verts: e.n,
			uv: t,
			idx: n
		};
	}
	let a = e.n;
	for (let e = 0; e < a; e++) for (let r = 0; r < 6; r++) if (t.push(r / 6, e / (a - 1)), e + 1 < a) {
		let t = e * 6 + r, i = e * 6 + (r + 1) % 6;
		n.push(t, t + 6, i, i, t + 6, i + 6);
	}
	return {
		verts: a * 6,
		uv: t,
		idx: n
	};
}
function ia(e, t, n = 0) {
	let r = e.pos;
	if (e.spec.kind !== "chaine") {
		if (!(n > 0) || e.spec.kind !== "tissu") {
			t.set(r);
			return;
		}
		let { cols: i, rows: a } = e;
		for (let e = 0; e < a; e++) {
			let o = Math.min(1, n) * (e / Math.max(1, a - 1)), s = e * i, c = e * i + i - 1, l = (r[s * 3] + r[c * 3]) / 2, u = (r[s * 3 + 1] + r[c * 3 + 1]) / 2, d = (r[s * 3 + 2] + r[c * 3 + 2]) / 2;
			for (let n = 0; n < i; n++) {
				let a = (e * i + n) * 3;
				t[a] = r[a] + (l - r[a]) * o, t[a + 1] = r[a + 1] + (u - r[a + 1]) * o, t[a + 2] = r[a + 2] + (d - r[a + 2]) * o;
			}
		}
		return;
	}
	let i = e.n, a = 1, o = 0, s = 0;
	for (let n = 0; n < i; n++) {
		let c = Math.max(0, n - 1), l = Math.min(i - 1, n + 1), u = r[l * 3] - r[c * 3], d = r[l * 3 + 1] - r[c * 3 + 1], f = r[l * 3 + 2] - r[c * 3 + 2], p = Math.hypot(u, d, f) || 1;
		u /= p, d /= p, f /= p;
		let m = a * u + o * d + s * f;
		a -= m * u, o -= m * d, s -= m * f;
		let h = Math.hypot(a, o, s);
		if (h < 1e-4) {
			a = +(Math.abs(u) < .9), o = Math.abs(u) < .9 ? 0 : 1, s = 0;
			let e = a * u + o * d;
			a -= e * u, o -= e * d, s -= e * f, h = Math.hypot(a, o, s) || 1;
		}
		a /= h, o /= h, s /= h;
		let g = d * s - f * o, _ = f * a - u * s, v = u * o - d * a, y = e.radius * (1 - .6 * (n / Math.max(1, i - 1)));
		for (let e = 0; e < 6; e++) {
			let i = e / 6 * Math.PI * 2, c = Math.cos(i) * y, l = Math.sin(i) * y, u = (n * 6 + e) * 3;
			t[u] = r[n * 3] + a * c + g * l, t[u + 1] = r[n * 3 + 1] + o * c + _ * l, t[u + 2] = r[n * 3 + 2] + s * c + v * l;
		}
	}
}
function aa(e) {
	let t = e.per, n = e.strands, r = [], i = [];
	for (let e = 0; e < n; e++) for (let n = 0; n < t; n++) if (r.push(0, n / (t - 1), 1, n / (t - 1)), n + 1 < t) {
		let r = (e * t + n) * 2;
		i.push(r, r + 2, r + 1, r + 1, r + 2, r + 3);
	}
	return {
		verts: n * t * 2,
		uv: r,
		idx: i
	};
}
function oa(e, t, n, r, i) {
	let a = e.pos, o = e.per, s = e.spec.width;
	for (let c = 0; c < e.strands; c++) for (let l = 0; l < o; l++) {
		let u = c * o + l, d = c * o + Math.max(0, l - 1), f = c * o + Math.min(o - 1, l + 1), p = a[f * 3] - a[d * 3], m = a[f * 3 + 1] - a[d * 3 + 1], h = a[f * 3 + 2] - a[d * 3 + 2], g = a[u * 3] - t, _ = a[u * 3 + 1] - n, v = a[u * 3 + 2] - r, y = m * v - h * _, b = h * g - p * v, x = p * _ - m * g, S = Math.hypot(y, b, x) || 1, C = s / 2 * (1 - .45 * (l / (o - 1))), w = e.waveAt(c, l);
		y = y / S * C, b = b / S * C, x = x / S * C;
		let ee = u * 6, te = a[u * 3] + y / Math.max(C, 1e-6) * w, ne = a[u * 3 + 1] + b / Math.max(C, 1e-6) * w, re = a[u * 3 + 2] + x / Math.max(C, 1e-6) * w;
		i[ee] = te - y, i[ee + 1] = ne - b, i[ee + 2] = re - x, i[ee + 3] = te + y, i[ee + 4] = ne + b, i[ee + 5] = re + x;
	}
}
// src/addons/3d/soft3d.ts
function sa(e) {
	let t = [
		Infinity,
		Infinity,
		Infinity
	], n = [
		-Infinity,
		-Infinity,
		-Infinity
	];
	for (let r = 0; r < e.pos.length; r += 3) for (let i = 0; i < 3; i++) t[i] = Math.min(t[i], e.pos[r + i]), n[i] = Math.max(n[i], e.pos[r + i]);
	return {
		c: [
			(t[0] + n[0]) / 2,
			(t[1] + n[1]) / 2,
			(t[2] + n[2]) / 2
		],
		h: [
			(n[0] - t[0]) / 2,
			(n[1] - t[1]) / 2,
			(n[2] - t[2]) / 2
		]
	};
}
function ca(e, t, n, r) {
	let i = n[0] >= n[1] && n[0] >= n[2] ? 0 : n[1] >= n[2] ? 1 : 2, a = [
		0,
		1,
		2
	].filter((e) => e !== i).map((e) => n[e]), o = Math.max(.02, (a[0] + a[1]) / 2), s = Math.min(5, Math.max(1, Math.round(n[i] / o)));
	for (let a = 0; a < s; a++) {
		let c = [
			t[0],
			t[1],
			t[2]
		];
		c[i] = s === 1 ? t[i] : t[i] - n[i] + o + (2 * n[i] - 2 * o) * a / (s - 1), r.push({
			joint: e,
			c,
			r: o
		});
	}
}
var la = [
	[
		/^(torse|dos)$/,
		.17,
		.08
	],
	[
		/^bassin$/,
		.16,
		.04
	],
	[
		/^tete$/,
		.12,
		.1
	],
	[
		/^cou$/,
		.06,
		.03
	],
	[
		/^cuisse[LR]$/,
		.085,
		-.15
	],
	[
		/^mollet[LR]$/,
		.06,
		-.15
	],
	[
		/^bras[LR]$/,
		.06,
		-.1
	]
];
function ua(e) {
	let t = [];
	return e.parts.forEach((e, n) => {
		if (!e.accessory) for (let [r, i, a] of la) r.test(e.name) && t.push({
			joint: n,
			c: [
				0,
				a,
				0
			],
			r: i
		});
	}), t;
}
function da(e, t, n, r) {
	let i = e.parts[t];
	if (!i.soft) return null;
	let a = o(i, n);
	if (!a) return null;
	let s = new ce(i.soft, sa(a)), c = new j.BufferGeometry(), l = ra(s);
	c.setAttribute("position", new j.BufferAttribute(new Float32Array(l.verts * 3), 3)), c.setAttribute("uv", new j.Float32BufferAttribute(l.uv, 2)), c.setIndex(l.idx), r.side = j.DoubleSide;
	let u = new j.Mesh(c, r);
	u.frustumCulled = !1, u.castShadow = !0;
	let d = [];
	return i.soft.collide && e.parts.forEach((e, n) => {
		if (n === t || e.soft || e.hidden || d.length >= 24) return;
		let r = o(e, 0);
		if (!r) return;
		let i = sa(r);
		ca(n, i.c, i.h, d);
	}), {
		part: t,
		sim: s,
		mesh: u,
		colliders: d.slice(0, 24),
		spheres: new Float32Array(Math.min(24, d.length) * 4)
	};
}
var fa = new j.Vector3(), pa = new j.Vector3();
function ma(e, t, n, r, i) {
	let a = t[e.part];
	if (!a) return !1;
	a.updateWorldMatrix(!0, !1), e.mesh.visible = a.visible && ha(a);
	let o = 0;
	for (let n of e.colliders) {
		let r = t[n.joint];
		r && (r.updateWorldMatrix(!0, !1), fa.set(n.c[0], n.c[1], n.c[2]).applyMatrix4(r.matrixWorld), pa.setFromMatrixScale(r.matrixWorld), e.spheres[o] = fa.x, e.spheres[o + 1] = fa.y, e.spheres[o + 2] = fa.z, e.spheres[o + 3] = n.r * Math.max(pa.x, pa.y, pa.z), o += 4);
	}
	if (!e.sim.step(n, a.matrixWorld.elements, r, i, e.colliders.length ? e.spheres : null)) return !1;
	let s = e.mesh.geometry.getAttribute("position");
	return ia(e.sim, s.array), s.needsUpdate = !0, e.mesh.geometry.computeVertexNormals(), !0;
}
function ha(e) {
	for (let t = e; t; t = t.parent) if (!t.visible) return !1;
	return !0;
}
function ga(e) {
	e.mesh.removeFromParent(), e.mesh.geometry.dispose();
}
function _a(e, t, n, r, i) {
	let a = e.parts[t];
	if (!a.hair) return null;
	let s = o(a, n);
	if (!s) return null;
	let c = sa(s), l = new Ee(a.hair, c.c, Math.max(c.h[0], c.h[1], c.h[2])), u = aa(l), d = new j.BufferGeometry();
	d.setAttribute("position", new j.BufferAttribute(new Float32Array(u.verts * 3), 3)), d.setAttribute("uv", new j.Float32BufferAttribute(u.uv, 2)), d.setIndex(u.idx);
	let f = r.clone();
	f.side = j.DoubleSide, f.map = null, i ? f.color.set(i) : "color" in f && f.color.multiplyScalar(.85);
	let p = new j.Mesh(d, f);
	return p.frustumCulled = !1, p.castShadow = !0, {
		part: t,
		sim: l,
		mesh: p
	};
}
function va(e, t, n, r, i) {
	let a = t[e.part];
	if (!a || (a.updateWorldMatrix(!0, !1), e.mesh.visible = ha(a), !e.sim.step(n, a.matrixWorld.elements, r, i))) return !1;
	let o = e.mesh.geometry.getAttribute("position");
	a.updateWorldMatrix(!0, !1);
	let s = a.matrixWorld.elements;
	return oa(e.sim, s[12], s[13], s[14], o.array), o.needsUpdate = !0, e.mesh.geometry.computeVertexNormals(), !0;
}
function ya(e) {
	e.mesh.removeFromParent(), e.mesh.geometry.dispose(), e.mesh.material.dispose();
}
// src/shared/sim/rigid-core.ts
var ba = null;
function xa() {
	try {
		return typeof WebAssembly == "object" && WebAssembly.validate(new Uint8Array([
			0,
			97,
			115,
			109,
			1,
			0,
			0,
			0,
			1,
			5,
			1,
			96,
			0,
			1,
			123,
			3,
			2,
			1,
			0,
			10,
			10,
			1,
			8,
			0,
			65,
			0,
			253,
			15,
			253,
			98,
			11
		]));
	} catch {
		return !1;
	}
}
function Sa() {
	let e = async (e) => {
		let t = e.default ?? e;
		return await t.init(), t;
	};
	return ba ??= xa() ? import("./rapier-CjqJnS_c.js").then(e).catch(() => import("./rapier-BeAcGo0E.js").then(e)) : import("./rapier-BeAcGo0E.js").then(e);
}
function Ca(e, t, n) {
	let r = Math.cos(e / 2), i = Math.cos(t / 2), a = Math.cos(n / 2), o = Math.sin(e / 2), s = Math.sin(t / 2), c = Math.sin(n / 2);
	return {
		x: o * i * a + r * s * c,
		y: r * s * a - o * i * c,
		z: r * i * c + o * s * a,
		w: r * i * a - o * s * c
	};
}
function wa(e) {
	let { x: t, y: n, z: r, w: i } = e, a = 1 - 2 * (n * n + r * r), o = 2 * (t * n - r * i), s = 2 * (t * r + n * i), c = 1 - 2 * (t * t + r * r), l = 2 * (n * r - t * i), u = 2 * (n * r + t * i), d = 1 - 2 * (t * t + n * n), f = Math.asin(Math.max(-1, Math.min(1, s)));
	return Math.abs(s) < .9999999 ? [
		Math.atan2(-l, d),
		f,
		Math.atan2(-o, a)
	] : [
		Math.atan2(u, c),
		f,
		0
	];
}
function Ta(e) {
	let [t, n, r] = e, i = t[0], a = t[1], o = t[2], s = n[0], c = n[1], l = n[2], u = r[0], d = r[1], f = r[2], p = i + c + f;
	if (p > 0) {
		let e = .5 / Math.sqrt(p + 1);
		return {
			w: .25 / e,
			x: (l - d) * e,
			y: (u - o) * e,
			z: (a - s) * e
		};
	}
	if (i > c && i > f) {
		let e = 2 * Math.sqrt(1 + i - c - f);
		return {
			w: (l - d) / e,
			x: .25 * e,
			y: (s + a) / e,
			z: (u + o) / e
		};
	}
	if (c > f) {
		let e = 2 * Math.sqrt(1 + c - i - f);
		return {
			w: (u - o) / e,
			x: (s + a) / e,
			y: .25 * e,
			z: (d + l) / e
		};
	}
	let m = 2 * Math.sqrt(1 + f - i - c);
	return {
		w: (a - s) / m,
		x: (u + o) / m,
		y: (d + l) / m,
		z: .25 * m
	};
}
function Ea(e, t) {
	let { x: n, y: r, z: i, w: a } = e, o = a * t[0] + r * t[2] - i * t[1], s = a * t[1] + i * t[0] - n * t[2], c = a * t[2] + n * t[1] - r * t[0], l = -n * t[0] - r * t[1] - i * t[2];
	return [
		o * a + l * -n + s * -i - c * -r,
		s * a + l * -r + c * -n - o * -i,
		c * a + l * -i + o * -r - s * -n
	];
}
var Da = (e) => ({
	x: -e.x,
	y: -e.y,
	z: -e.z,
	w: e.w
}), Oa = {
	kind: "kinematic",
	mass: 0,
	density: 500,
	friction: .6,
	restitution: .1,
	damping: 0,
	angularDamping: 0,
	gravity: 1,
	ccd: !1,
	lockRot: [
		!1,
		!1,
		!1
	],
	lockPos: [
		!1,
		!1,
		!1
	],
	shape: "auto",
	vel: [
		0,
		0,
		0
	],
	sleep: !0
}, ka = class {
	constructor(e, t) {
		this.bodies = /* @__PURE__ */ new Map(), this.byCollider = /* @__PURE__ */ new Map(), this.labelOf = /* @__PURE__ */ new Map(), this.acc = 0, this.time = 0, this.fresh = /* @__PURE__ */ new Map(), this.firstOrders = !0, this.restSent = !1, this.everAwake = !1, this.contacts = [], this.rested = null, this.issues = [], this.R = e, this.stepDt = t.step, this.contactMin = t.contactMin, this.world = new e.World({
			x: t.gravity[0],
			y: t.gravity[1],
			z: t.gravity[2]
		}), this.world.timestep = this.stepDt, this.queue = new e.EventQueue(!0);
	}
	readPose(e) {
		return null;
	}
	writePose(e, t, n) {}
	beforeStep(e) {}
	addPlaneGround(e = 0) {
		let t = this.world.createRigidBody(this.R.RigidBodyDesc.fixed().setTranslation(0, e - .5, 0)), n = this.world.createCollider(this.R.ColliderDesc.cuboid(2e3, .5, 2e3).setFriction(.8), t);
		this.byCollider.set(n.handle, null);
	}
	colliderDesc(e) {
		let t = this.R;
		return (e.kind === "mesh" && e.pts && e.idx ? t.ColliderDesc.trimesh(e.pts, e.idx, t.TriMeshFlags.FIX_INTERNAL_EDGES | t.TriMeshFlags.MERGE_DUPLICATE_VERTICES) : e.kind === "hull" && e.pts ? t.ColliderDesc.convexHull(e.pts) ?? t.ColliderDesc.cuboid(e.h[0], e.h[1], e.h[2]) : e.kind === "ball" ? t.ColliderDesc.ball(Math.max(e.h[0], e.h[1], e.h[2])) : e.kind === "cyl" ? t.ColliderDesc.cylinder(e.h[1], Math.max(e.h[0], e.h[2])) : e.kind === "capsule" ? t.ColliderDesc.capsule(Math.max(.001, e.h[1] - Math.max(e.h[0], e.h[2])), Math.max(e.h[0], e.h[2])) : t.ColliderDesc.cuboid(e.h[0], e.h[1], e.h[2])).setTranslation(e.c[0], e.c[1], e.c[2]).setRotation(e.q);
	}
	addFixed(e, t = null, n = null, r = .7) {
		let i = this.R.RigidBodyDesc.fixed();
		t && i.setTranslation(t.x, t.y, t.z).setRotation(t.q);
		let a = this.world.createRigidBody(i), o = [];
		for (let t of e) {
			let e = this.world.createCollider(this.colliderDesc(t).setFriction(r), a);
			this.byCollider.set(e.handle, null), n && this.labelOf.set(e.handle, n), o.push(e.handle);
		}
		return o;
	}
	addBody(e, t, n, r, i) {
		let a = this.R;
		if (!r.length) return null;
		let o = t?.kind === "dynamic" ? a.RigidBodyDesc.dynamic().setLinearDamping(t.damping).setAngularDamping(t.angularDamping).setGravityScale(t.gravity).setCcdEnabled(t.ccd).setCanSleep(t.sleep).setLinvel(t.vel[0], t.vel[1], t.vel[2]).enabledRotations(!t.lockRot[0], !t.lockRot[1], !t.lockRot[2]).enabledTranslations(!t.lockPos[0], !t.lockPos[1], !t.lockPos[2]) : t?.kind === "static" ? a.RigidBodyDesc.fixed() : a.RigidBodyDesc.kinematicPositionBased();
		o.setTranslation(n.x, n.y, n.z).setRotation(n.q);
		let s = this.world.createRigidBody(o), c = t ?? Oa, l = {
			name: e,
			spec: t,
			body: s,
			tags: i,
			impulseN: NaN,
			setN: NaN,
			order: null,
			wasAwake: !1,
			fixed: t?.kind === "static"
		}, u = r.map((e) => Math.max(1e-6, e.kind === "ball" ? 4 / 3 * Math.PI * Math.max(...e.h) ** 3 : 8 * e.h[0] * e.h[1] * e.h[2])), d = u.reduce((e, t) => e + t, 0);
		return r.forEach((e, t) => {
			let n = this.colliderDesc(e).setFriction(c.friction).setRestitution(c.restitution);
			c.kind === "dynamic" && (c.mass > 0 ? n.setMass(c.mass * u[t] / d) : n.setDensity(c.density), n.setActiveEvents(a.ActiveEvents.COLLISION_EVENTS | a.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(this.contactMin / this.stepDt));
			let r = this.world.createCollider(n, s);
			this.byCollider.set(r.handle, l);
		}), this.bodies.set(e, l), l;
	}
	addJoint(e) {
		let t = this.R, n = this.bodies.get(e.a);
		if (!n) {
			this.issues.push(`liaison : corps « ${e.a} » introuvable`);
			return;
		}
		let r = e.b ? this.bodies.get(e.b) : null;
		if (e.b && !r) {
			this.issues.push(`liaison : corps « ${e.b} » introuvable`);
			return;
		}
		let i = n.body, a = r?.body ?? this.world.createRigidBody(t.RigidBodyDesc.fixed()), o = i.translation(), s = i.rotation(), c = a.translation(), l = a.rotation(), u = e.at ?? [
			o.x,
			o.y,
			o.z
		], d = (e, t, n) => {
			let r = Ea(Da(t), [
				n[0] - e.x,
				n[1] - e.y,
				n[2] - e.z
			]);
			return {
				x: r[0],
				y: r[1],
				z: r[2]
			};
		}, f = d(o, s, u), p = d(c, l, u), m = Ea(Da(s), e.axis), h = {
			x: m[0],
			y: m[1],
			z: m[2]
		}, g, _ = () => {
			let e = r ? [
				c.x,
				c.y,
				c.z
			] : u;
			return Math.hypot(o.x - e[0], o.y - e[1], o.z - e[2]);
		}, v = {
			x: 0,
			y: 0,
			z: 0
		}, y = r ? {
			x: 0,
			y: 0,
			z: 0
		} : d(c, l, u);
		switch (e.kind) {
			case "hinge":
				g = t.JointData.revolute(f, p, h);
				break;
			case "ball":
				g = t.JointData.spherical(f, p);
				break;
			case "fixed":
				g = t.JointData.fixed(f, {
					x: 0,
					y: 0,
					z: 0,
					w: 1
				}, p, Aa(Da(l), s));
				break;
			case "slider":
				g = t.JointData.prismatic(f, p, h);
				break;
			case "spring":
				g = t.JointData.spring(e.length >= 0 ? e.length : _(), e.stiffness, e.damping, v, y);
				break;
			case "rope": g = t.JointData.rope(e.length >= 0 ? e.length : _(), v, y);
		}
		let b = this.world.createImpulseJoint(g, i, a, !0);
		b.setContactsEnabled(e.collide);
		let x = e.kind === "hinge" ? Math.PI / 180 : 1, S = b;
		e.limits && S.setLimits && S.setLimits(e.limits[0] * x, e.limits[1] * x), e.motor && S.configureMotorVelocity && S.configureMotorVelocity(e.motor.speed * x, e.motor.force);
	}
	applyOrders(e) {
		if (!e || typeof e != "object") return;
		let t = this.firstOrders;
		this.firstOrders = !1;
		let n = (e) => typeof e == "number" && Number.isFinite(e) ? e : void 0, r = (e) => Array.isArray(e) && e.length >= 3 && e.slice(0, 3).every((e) => typeof e == "number" && Number.isFinite(e)) ? [
			e[0],
			e[1],
			e[2]
		] : void 0;
		for (let [i, a] of Object.entries(e)) {
			let e = this.bodies.get(i);
			if (!e || !a || typeof a != "object") continue;
			let o = a, s = e.body, c = e.spec?.kind === "dynamic", l = {
				vx: n(o.vx),
				vy: n(o.vy),
				vz: n(o.vz),
				fx: n(o.fx),
				fy: n(o.fy),
				fz: n(o.fz),
				torque: r(o.torque),
				spin: r(o.spin)
			};
			e.order = Object.values(l).some((e) => e !== void 0) ? l : null, (e.order || o.wake === !0) && s.wakeUp();
			let u = o.set && typeof o.set == "object" ? o.set : null;
			if (u) {
				let r = n(u.n) ?? 0;
				if (!t && r > (Number.isNaN(e.setN) ? 0 : e.setN)) {
					let e = s.translation();
					if (s.setTranslation({
						x: n(u.x) ?? e.x,
						y: n(u.y) ?? e.y,
						z: n(u.z) ?? e.z
					}, !0), u.rx !== void 0 || u.ry !== void 0 || u.rz !== void 0) {
						let [e, t, r] = wa(s.rotation()), i = Math.PI / 180;
						s.setRotation(Ca(n(u.rx) === void 0 ? e : n(u.rx) * i, n(u.ry) === void 0 ? t : n(u.ry) * i, n(u.rz) === void 0 ? r : n(u.rz) * i), !0);
					}
					c && (s.setLinvel({
						x: n(u.vx) ?? 0,
						y: n(u.vy) ?? 0,
						z: n(u.vz) ?? 0
					}, !0), s.setAngvel({
						x: 0,
						y: 0,
						z: 0
					}, !0)), this.restSent = !1;
				}
				e.setN = r;
			}
			let d = o.impulse && typeof o.impulse == "object" ? o.impulse : null;
			if (d) {
				let i = n(d.n) ?? 0;
				if (!t && i > (Number.isNaN(e.impulseN) ? 0 : e.impulseN) && c) {
					let e = [
						n(d.x) ?? 0,
						n(d.y) ?? 0,
						n(d.z) ?? 0
					], t = r(d.toward);
					if (t) {
						let r = s.translation(), i = [
							t[0] - r.x,
							t[1] - r.y,
							t[2] - r.z
						], a = Math.hypot(i[0], i[1], i[2]) || 1, o = n(d.power) ?? 1;
						e = [
							i[0] / a * o,
							i[1] / a * o,
							i[2] / a * o
						];
					}
					let i = r(d.at);
					i ? s.applyImpulseAtPoint({
						x: e[0],
						y: e[1],
						z: e[2]
					}, {
						x: i[0],
						y: i[1],
						z: i[2]
					}, !0) : s.applyImpulse({
						x: e[0],
						y: e[1],
						z: e[2]
					}, !0), this.restSent = !1;
				}
				e.impulseN = i;
			}
		}
	}
	grab(e, t = !1) {
		let n = this.bodies.get(e);
		return !n || n.spec?.kind !== "dynamic" && !(t && n.fixed) ? !1 : (n.body.setBodyType(this.R.RigidBodyType.KinematicPositionBased, !0), !0);
	}
	release(e, t, n) {
		let r = this.bodies.get(e);
		r && (r.fixed ? (n && (r.body.setTranslation({
			x: n.x,
			y: n.y,
			z: n.z
		}, !0), r.body.setRotation(n.q, !0)), r.body.setBodyType(this.R.RigidBodyType.Fixed, !0)) : r.spec?.kind === "dynamic" && (r.body.setBodyType(this.R.RigidBodyType.Dynamic, !0), t && r.body.setLinvel({
			x: t[0],
			y: t[1],
			z: t[2]
		}, !0), this.restSent = !1));
	}
	push(e, t, n) {
		let r = this.bodies.get(e);
		r && r.spec?.kind === "dynamic" && r.body.bodyType() === this.R.RigidBodyType.Dynamic && (r.body.applyImpulseAtPoint({
			x: t[0],
			y: t[1],
			z: t[2]
		}, {
			x: n[0],
			y: n[1],
			z: n[2]
		}, !0), this.restSent = !1);
	}
	hits(e, t) {
		for (let n of e) {
			let e = n.dir ? t(n.emitter) : 0;
			e > 0 && this.push(n.target, [
				n.dir[0] * e,
				n.dir[1] * e,
				n.dir[2] * e
			], [
				n.x,
				n.y,
				n.z
			]);
		}
	}
	isBody(e) {
		return this.bodies.get(e)?.spec?.kind === "dynamic";
	}
	step(e) {
		let t = this.R.RigidBodyType;
		for (let e of this.bodies.values()) {
			let n = e.body.bodyType();
			if (n === t.Dynamic || n === t.Fixed) continue;
			let r = this.readPose(e.name);
			if (!r) continue;
			let i = e.body.translation();
			(i.x !== r.x || i.y !== r.y || i.z !== r.z) && e.body.setNextKinematicTranslation({
				x: r.x,
				y: r.y,
				z: r.z
			}), e.body.setNextKinematicRotation(r.q);
		}
		this.acc = Math.min(this.acc + Math.max(0, e), this.stepDt * 4);
		let n = 0;
		for (; this.acc >= this.stepDt;) {
			this.acc -= this.stepDt;
			for (let e of this.bodies.values()) {
				let t = e.order;
				if (!t || e.spec?.kind !== "dynamic") continue;
				let n = e.body;
				if (t.vx !== void 0 || t.vy !== void 0 || t.vz !== void 0) {
					let e = n.linvel();
					n.setLinvel({
						x: t.vx ?? e.x,
						y: t.vy ?? e.y,
						z: t.vz ?? e.z
					}, !0);
				}
				n.resetForces(!1), n.resetTorques(!1), (t.fx !== void 0 || t.fy !== void 0 || t.fz !== void 0) && n.addForce({
					x: t.fx ?? 0,
					y: t.fy ?? 0,
					z: t.fz ?? 0
				}, !0), t.torque && n.addTorque({
					x: t.torque[0],
					y: t.torque[1],
					z: t.torque[2]
				}, !0), t.spin && n.setAngvel({
					x: t.spin[0] * Math.PI / 180,
					y: t.spin[1] * Math.PI / 180,
					z: t.spin[2] * Math.PI / 180
				}, !0);
			}
			this.beforeStep(this.stepDt), this.world.step(this.queue), this.time += this.stepDt, n++, this.drainContacts();
		}
		let r = [];
		if (!n) return r;
		let i = 0, a = 0;
		for (let e of this.bodies.values()) {
			if (e.spec?.kind !== "dynamic") continue;
			a++;
			let t = e.body, n = t.isSleeping();
			n || i++, (!n || e.wasAwake) && (e.wasAwake = !n, this.writePose(e.name, t.translation(), t.rotation()), r.push(e.name));
		}
		return i ? (this.everAwake = !0, this.restSent = !1) : a && this.everAwake && !this.restSent && (this.restSent = !0, this.rested = this.state().bodies), r;
	}
	drainContacts() {
		let e = this.time, t = (e, t) => e < t ? `${e}|${t}` : `${t}|${e}`;
		this.queue.drainCollisionEvents((n, r, i) => {
			i ? this.fresh.set(t(n, r), e) : this.fresh.delete(t(n, r));
		}), this.queue.drainContactForceEvents((n) => {
			let r = n.collider1(), i = n.collider2(), a = t(r, i), o = this.fresh.get(a);
			if (o === void 0 || e - o > this.stepDt * 3) return;
			let s = n.totalForceMagnitude() * this.stepDt;
			if (s < this.contactMin || this.contacts.length >= 32) return;
			this.fresh.delete(a);
			let c = this.byCollider.get(r) ?? null, l = this.byCollider.get(i) ?? null, u = c?.body.translation(), d = l?.body.translation(), f = u && d ? {
				x: (u.x + d.x) / 2,
				y: (u.y + d.y) / 2,
				z: (u.z + d.z) / 2
			} : u ?? d ?? {
				x: 0,
				y: 0,
				z: 0
			}, p = this.labelOf.get(r), m = this.labelOf.get(i);
			this.contacts.push({
				a: c?.name ?? p?.name ?? "",
				b: l?.name ?? m?.name ?? "",
				tagsA: c?.tags ?? p?.tags ?? ["decor"],
				tagsB: l?.tags ?? m?.tags ?? ["decor"],
				impulse: +s.toFixed(3),
				x: +f.x.toFixed(3),
				y: +f.y.toFixed(3),
				z: +f.z.toFixed(3)
			});
		}), this.fresh.size > 4096 && this.fresh.clear();
	}
	get active() {
		for (let e of this.bodies.values()) if (e.spec?.kind === "dynamic" && !e.body.isSleeping()) return !0;
		return !1;
	}
	state() {
		let e = {}, t = 0;
		for (let n of this.bodies.values()) {
			if (n.spec?.kind !== "dynamic") continue;
			let r = n.body, i = r.translation(), a = r.linvel(), [o, s, c] = wa(r.rotation()), l = (e) => +e.toFixed(3), u = (e) => +(e * 180 / Math.PI).toFixed(1), d = !r.isSleeping();
			d && t++, e[n.name] = {
				x: l(i.x),
				y: l(i.y),
				z: l(i.z),
				rx: u(o),
				ry: u(s),
				rz: u(c),
				vx: l(a.x),
				vy: l(a.y),
				vz: l(a.z),
				awake: d
			};
		}
		return {
			time: +this.time.toFixed(3),
			count: Object.keys(e).length,
			awake: t,
			bodies: e
		};
	}
	dispose() {
		this.queue.free(), this.world.free(), this.bodies.clear(), this.byCollider.clear(), this.labelOf.clear();
	}
};
function Aa(e, t) {
	return {
		x: e.w * t.x + e.x * t.w + e.y * t.z - e.z * t.y,
		y: e.w * t.y - e.x * t.z + e.y * t.w + e.z * t.x,
		z: e.w * t.z + e.x * t.y - e.y * t.x + e.z * t.w,
		w: e.w * t.w - e.x * t.x - e.y * t.y - e.z * t.z
	};
}
// src/shared/sim/rigid.ts
function ja(e, t, n) {
	let r = (e.collider === "none" ? [] : e.collider ? e.collider.map((e) => ({
		box: e,
		kind: e.round ?? "box"
	})) : e.gen ? me(e, [
		0,
		0,
		0
	], [
		0,
		0,
		0
	], [
		1,
		1,
		1
	]).map((e) => ({
		box: e,
		kind: "box"
	})) : he(e).map(({ box: t, part: n }) => ({
		box: t,
		kind: e.parts[n].shape?.kind ?? "box"
	}))).map(({ box: e, kind: n }) => ({
		kind: n,
		box: {
			c: [
				e.c[0] * t[0],
				e.c[1] * t[1],
				e.c[2] * t[2]
			],
			ax: e.ax,
			h: e.h.map((n, r) => n * Math.hypot(e.ax[r][0] * t[0], e.ax[r][1] * t[1], e.ax[r][2] * t[2]))
		}
	}));
	if (!r.length) return [];
	let i = () => {
		let e = [
			Infinity,
			Infinity,
			Infinity
		], t = [
			-Infinity,
			-Infinity,
			-Infinity
		];
		for (let { box: n } of r) for (let r = 0; r < 3; r++) {
			let i = Math.abs(n.ax[0][r]) * n.h[0] + Math.abs(n.ax[1][r]) * n.h[1] + Math.abs(n.ax[2][r]) * n.h[2];
			e[r] = Math.min(e[r], n.c[r] - i), t[r] = Math.max(t[r], n.c[r] + i);
		}
		return {
			kind: "box",
			c: [
				(e[0] + t[0]) / 2,
				(e[1] + t[1]) / 2,
				(e[2] + t[2]) / 2
			],
			q: {
				x: 0,
				y: 0,
				z: 0,
				w: 1
			},
			h: [
				(t[0] - e[0]) / 2,
				(t[1] - e[1]) / 2,
				(t[2] - e[2]) / 2
			]
		};
	};
	return n.shape === "boite" || r.length > 24 ? [i()] : n.shape === "sphere" || n.shape === "capsule" || n.shape === "cylindre" ? [{
		...i(),
		kind: n.shape === "sphere" ? "ball" : n.shape === "cylindre" ? "cyl" : "capsule"
	}] : r.filter(({ box: e }) => e.h[0] + e.h[1] + e.h[2] > 1e-4).map(({ box: e, kind: t }) => {
		let n = Ta(e.ax), r = e.h.map((e) => Math.max(.005, e));
		return {
			kind: t === "sphere" ? "ball" : t === "cylinder" || t === "cone" ? "cyl" : t === "capsule" ? "capsule" : "box",
			c: e.c,
			q: n,
			h: r
		};
	});
}
var Ma = class extends ka {
	constructor(e, t, n) {
		super(e, t.physics), this.monde = t, this.driver = n, this.infiniTiles = /* @__PURE__ */ new Map(), this.infiniHandles = /* @__PURE__ */ new Map();
		let r = t.physics;
		r.ground && !t.infini?.relief && this.addPlaneGround(0);
		for (let e of t.place) {
			if (e.name || e.hidden || e.sensor) continue;
			let n = t.models.get(e.model);
			if (!n) continue;
			let r = me(n, e.at, e.rot, e.scale);
			r.length && this.addFixed(r.slice(0, 24).map((e) => ({
				kind: e.round === "sphere" ? "ball" : "box",
				c: e.c,
				q: Ta(e.ax),
				h: e.h
			})));
		}
		for (let e of n.instances.values()) this.addInstance(e.name);
		for (let e of r.joints) this.addJoint(e);
		if (r.paused) for (let e of this.bodies.values()) e.spec?.kind === "dynamic" && e.body.sleep();
	}
	addInstance(e) {
		let t = this.driver.instances.get(e);
		if (!t || t.placement.sensor || t.placement.hidden) return;
		let n = t.placement.body ?? null, r = t.t, i = ja(t.model, [
			r.sx,
			r.sy,
			r.sz
		], n ?? Oa), a = [...t.placement.tags ?? [], t.placement.model.split("~")[0]];
		this.addBody(e, n, {
			x: r.x,
			y: r.y,
			z: r.z,
			q: Ca(r.rx, r.ry, r.rz)
		}, i, a);
	}
	readPose(e) {
		let t = this.driver.instances.get(e)?.t;
		return t ? {
			x: t.x,
			y: t.y,
			z: t.z,
			q: Ca(t.rx, t.ry, t.rz)
		} : null;
	}
	writePose(e, t, n) {
		let r = this.driver.instances.get(e);
		if (!r) return;
		let [i, a, o] = wa(n);
		Object.assign(r.t, {
			x: t.x,
			y: t.y,
			z: t.z,
			rx: i,
			ry: a,
			rz: o
		}), r.transformDirty = !0;
	}
	syncInfini(e) {
		let t = e.spec;
		if (!t) return;
		let n = this.R, r = pi(e, 1), i = new Set(r.map((e) => e.key));
		for (let [t, n] of this.infiniTiles) if (!i.has(t) || e.tiles.get(t) !== n.userData?.tile) {
			this.world.removeRigidBody(n), this.infiniTiles.delete(t);
			for (let e of this.infiniHandles.get(t) ?? []) this.byCollider.delete(e), this.labelOf.delete(e);
			this.infiniHandles.delete(t);
		}
		for (let e of r) {
			if (this.infiniTiles.has(e.key)) continue;
			let r = t.tile, i = this.world.createRigidBody(n.RigidBodyDesc.fixed().setTranslation((e.cx + .5) * r, 0, (e.cz + .5) * r));
			i.userData = { tile: e };
			let a = [];
			if (this.infiniHandles.set(e.key, a), t.relief) {
				let o = /* @__PURE__ */ new Float32Array(289);
				for (let n = 0; n <= 16; n++) for (let i = 0; i <= 16; i++) o[n * 17 + i] = Ae(t, e.cx * r + n / 16 * r, e.cz * r + i / 16 * r);
				let s = this.world.createCollider(n.ColliderDesc.heightfield(16, 16, o, {
					x: r,
					y: 1,
					z: r
				}).setFriction(.8), i);
				this.byCollider.set(s.handle, null), a.push(s.handle);
			}
			for (let t of fi(this.monde, e)) for (let n of t.boxes.slice(0, 4)) {
				let o = this.colliderDesc({
					kind: n.round === "sphere" ? "ball" : "box",
					c: [
						n.c[0] - (e.cx + .5) * r,
						n.c[1],
						n.c[2] - (e.cz + .5) * r
					],
					q: Ta(n.ax),
					h: n.h
				}), s = this.world.createCollider(o.setFriction(.7), i);
				this.byCollider.set(s.handle, null), this.labelOf.set(s.handle, {
					name: t.name,
					tags: t.tags
				}), a.push(s.handle);
			}
			this.infiniTiles.set(e.key, i);
		}
	}
}, Na = (e) => typeof e == "number" && Number.isFinite(e), Pa = (e) => !!e && typeof e == "object" && !Array.isArray(e), Fa = (e, t) => Array.isArray(e) && e.length >= 3 && e.slice(0, 3).every(Na) ? [
	e[0] * t,
	e[1] * t,
	e[2] * t
] : null, Ia = (e) => Array.isArray(e) ? e.filter((e) => typeof e == "string" && e.length > 0).slice(0, 16) : typeof e == "string" && e ? [e] : [], La = (e) => Math.round(e * 1e3) / 1e3 + 0;
function Ra(e, t) {
	if (!Pa(e)) return null;
	let n = {
		mask: Ia(e.mask),
		ignore: Ia(e.ignore),
		live: e.live === !0
	};
	if (Pa(e.ray)) {
		let r = Fa(e.ray.from, t), i = Fa(e.ray.dir, 1);
		if (r && i) {
			let a = Math.hypot(i[0], i[1], i[2]);
			a > 1e-9 && (n.ray = {
				from: r,
				dir: [
					i[0] / a,
					i[1] / a,
					i[2] / a
				],
				max: Na(e.ray.max) ? Math.max(0, e.ray.max * t) : 100
			});
		}
	}
	if (Pa(e.sphere)) {
		let r = Fa(e.sphere.at, t);
		r && Na(e.sphere.r) && (n.sphere = {
			at: r,
			r: Math.max(0, e.sphere.r * t)
		});
	}
	if (Pa(e.box)) {
		let r = Fa(e.box.lo, t), i = Fa(e.box.hi, t);
		r && i && (n.box = {
			lo: [
				Math.min(r[0], i[0]),
				Math.min(r[1], i[1]),
				Math.min(r[2], i[2])
			],
			hi: [
				Math.max(r[0], i[0]),
				Math.max(r[1], i[1]),
				Math.max(r[2], i[2])
			]
		});
	}
	return n.ray || n.sphere || n.box ? n : null;
}
function za(e, t, n, r) {
	let i = n.split("~")[0], a = e && Object.prototype.hasOwnProperty.call(e.prefabs, i) ? e.prefabs[i] : null, o = [
		i,
		...a?.tags ?? [],
		...r ?? []
	];
	return t ? o.unshift(t) : o.push("decor"), a?.famille && o.push(a.famille), o;
}
function Ba(e, t) {
	let n = e.monde, r = [];
	for (let t of e.instances.values()) {
		if (!t.visible) continue;
		let e = t.t, i = me(t.model, [
			e.x,
			e.y,
			e.z
		], [
			e.rx,
			e.ry,
			e.rz
		], [
			e.sx,
			e.sy,
			e.sz
		]);
		if (!i.length) continue;
		let a = h(i);
		r.push({
			name: t.name,
			model: t.placement.model,
			tags: za(n, t.name, t.placement.model, t.placement.tags),
			sensor: t.placement.sensor === !0,
			boxes: i,
			lo: a.lo,
			hi: a.hi
		});
	}
	return t && r.push(...t), r;
}
function Va(e) {
	let t = [];
	for (let n of e.place) {
		if (n.name || n.hidden) continue;
		let r = e.models.get(n.model);
		if (!r) continue;
		let i = me(r, n.at, n.rot, n.scale);
		if (!i.length) continue;
		let a = h(i);
		if (t.push({
			name: "",
			model: n.model,
			tags: za(e, "", n.model, n.tags),
			sensor: n.sensor === !0,
			boxes: i,
			lo: a.lo,
			hi: a.hi
		}), t.length >= 4e3) break;
	}
	return t;
}
var Ha = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
function Ua(e, t, n, r) {
	let i = 0, a = r, o = -1, s = 1, c = [
		n.c[0] - e[0],
		n.c[1] - e[1],
		n.c[2] - e[2]
	];
	for (let e = 0; e < 3; e++) {
		let r = n.ax[e], l = Ha(r, c), u = Ha(r, t), d = Math.max(n.h[e], 1e-4);
		if (Math.abs(u) > 1e-9) {
			let t = (l + d) / u, n = (l - d) / u;
			if (t > n) {
				let e = t;
				t = n, n = e;
			}
			if (t > i && (i = t, o = e, s = u > 0 ? -1 : 1), n < a && (a = n), i > a) return null;
		} else if (-l - d > 0 || -l + d < 0) return null;
	}
	if (o < 0) return {
		t: 0,
		n: [
			-t[0],
			-t[1],
			-t[2]
		]
	};
	let l = n.ax[o];
	return {
		t: i,
		n: [
			l[0] * s,
			l[1] * s,
			l[2] * s
		]
	};
}
function Wa(e, t) {
	return e.name && t.ignore.includes(e.name) ? !1 : t.mask.length ? e.tags.some((e) => t.mask.includes(e)) || e.sensor && t.mask.includes("sensor") : !e.sensor;
}
function Ga(e, t) {
	return {
		c: [
			(e[0] + t[0]) / 2,
			(e[1] + t[1]) / 2,
			(e[2] + t[2]) / 2
		],
		ax: [
			[
				1,
				0,
				0
			],
			[
				0,
				1,
				0
			],
			[
				0,
				0,
				1
			]
		],
		h: [
			(t[0] - e[0]) / 2,
			(t[1] - e[1]) / 2,
			(t[2] - e[2]) / 2
		]
	};
}
function Ka(e, n, r) {
	if (e.ray) {
		let { from: t, dir: i, max: a } = e.ray, o = null;
		for (let r of n) if (Wa(r, e)) for (let e of r.boxes) {
			let n = Ua(t, i, e, o ? o.t : a);
			n && (!o || n.t < o.t) && (o = {
				...n,
				s: r
			});
		}
		if (i[1] < -1e-6 && (!e.mask.length || e.mask.includes("sol"))) {
			let e = -t[1] / i[1];
			if (e >= 0 && e <= a && (!o || e < o.t)) return {
				n: r,
				hit: !0,
				instance: "",
				model: "sol",
				tags: ["sol"],
				x: La(t[0] + i[0] * e),
				y: 0,
				z: La(t[2] + i[2] * e),
				normal: [
					0,
					1,
					0
				],
				dist: La(e)
			};
		}
		if (!o) return {
			n: r,
			hit: !1
		};
		let s = o.t;
		return {
			n: r,
			hit: !0,
			instance: o.s.name,
			model: o.s.model.split("~")[0],
			tags: o.s.tags,
			x: La(t[0] + i[0] * s),
			y: La(t[1] + i[1] * s),
			z: La(t[2] + i[2] * s),
			normal: o.n.map(La),
			dist: La(s)
		};
	}
	let i = e.sphere ? Ga([
		e.sphere.at[0] - e.sphere.r,
		e.sphere.at[1] - e.sphere.r,
		e.sphere.at[2] - e.sphere.r
	], [
		e.sphere.at[0] + e.sphere.r,
		e.sphere.at[1] + e.sphere.r,
		e.sphere.at[2] + e.sphere.r
	]) : Ga(e.box.lo, e.box.hi), a = [];
	for (let r of n) {
		if (!Wa(r, e)) continue;
		let n = i.c.map((e, t) => e - i.h[t]), o = i.c.map((e, t) => e + i.h[t]);
		if (!(r.hi[0] < n[0] || r.lo[0] > o[0] || r.hi[1] < n[1] || r.lo[1] > o[1] || r.hi[2] < n[2] || r.lo[2] > o[2]) && r.boxes.some((e) => t(i, e) > 0) && (!e.sphere || r.boxes.some((t) => qa(e.sphere.at, t) <= e.sphere.r)) && (a.push({
			instance: r.name,
			model: r.model.split("~")[0],
			tags: r.tags
		}), a.length >= 16)) break;
	}
	let o = a[0];
	return o ? {
		n: r,
		hit: !0,
		instance: o.instance,
		model: o.model,
		tags: o.tags,
		all: a
	} : {
		n: r,
		hit: !1,
		all: []
	};
}
function qa(e, t) {
	let n = [
		e[0] - t.c[0],
		e[1] - t.c[1],
		e[2] - t.c[2]
	], r = 0;
	for (let e = 0; e < 3; e++) {
		let i = Math.abs(Ha(n, t.ax[e])) - t.h[e];
		i > 0 && (r += i * i);
	}
	return Math.sqrt(r);
}
var Ja = class {
	constructor() {
		this.seen = /* @__PURE__ */ new Map(), this.specs = /* @__PURE__ */ new Map(), this.decor = null, this.own = [], this.extraSig = "", this.inside = /* @__PURE__ */ new Map(), this.unit = 1, this.hasSensors = !1;
	}
	set(e) {
		this.unit = e.unit, this.own = Va(e), this.decor = this.own, this.extraSig = "", this.hasSensors = e.place.some((e) => e.sensor);
		for (let t of [...this.inside.keys()]) e.place.some((e) => e.sensor && e.name === t) || this.inside.delete(t);
	}
	setExtra(e, t) {
		e !== this.extraSig && (this.extraSig = e, this.decor = t.length ? [...this.own, ...t] : this.own);
	}
	get busy() {
		return this.hasSensors || [...this.specs.values()].some((e) => e.live);
	}
	apply(e, t) {
		if (!Pa(e)) return null;
		let n = null, r = null;
		for (let [i, a] of Object.entries(e).slice(0, 16)) {
			let e = Ra(a, this.unit);
			if (!e) {
				this.specs.delete(i);
				continue;
			}
			this.specs.set(i, e);
			let o = Pa(a) && Na(a.n) ? a.n : 0, s = this.seen.get(i);
			this.seen.set(i, o), s !== void 0 && o <= s && !e.live || (r ??= Ba(t, this.decor), (n ??= {})[i] = Ka(e, r, o));
		}
		return n;
	}
	step(e) {
		let n = [], r = null;
		if (!this.busy) return {
			results: r,
			events: n
		};
		let i = Ba(e, this.decor);
		for (let [e, t] of this.specs) t.live && ((r ??= {})[e] = Ka(t, i, this.seen.get(e) ?? 0));
		if (this.hasSensors) {
			let e = i.filter((e) => e.name && !e.sensor);
			for (let r of i) {
				if (!r.sensor || !r.name) continue;
				let i = /* @__PURE__ */ new Set();
				for (let n of e) n.hi[0] < r.lo[0] || n.lo[0] > r.hi[0] || n.hi[1] < r.lo[1] || n.lo[1] > r.hi[1] || n.hi[2] < r.lo[2] || n.lo[2] > r.hi[2] || r.boxes.some((e) => n.boxes.some((n) => t(e, n) > 0)) && i.add(n.name);
				let a = this.inside.get(r.name) ?? /* @__PURE__ */ new Set();
				for (let t of i) a.has(t) || n.push({
					type: "enter",
					sensor: r.name,
					instance: t,
					tags: e.find((e) => e.name === t).tags
				});
				for (let t of a) i.has(t) || n.push({
					type: "leave",
					sensor: r.name,
					instance: t,
					tags: e.find((e) => e.name === t)?.tags ?? [t]
				});
				this.inside.set(r.name, i);
			}
		}
		return {
			results: r,
			events: n
		};
	}
};
// src/addons/3d/monde.ts
function Ya(e) {
	let t = new j.BufferGeometry();
	return t.setAttribute("position", new j.BufferAttribute(e.pos, 3)), t.setAttribute("normal", new j.BufferAttribute(e.nrm, 3)), t.setAttribute("uv", new j.BufferAttribute(e.uv, 2)), t.setIndex(new j.BufferAttribute(e.idx, 1)), t.computeBoundingSphere(), t;
}
var Xa = null;
function Za() {
	return Xa || (Xa = new j.DataTexture(new Uint8Array([
		90,
		90,
		90,
		255,
		170,
		170,
		170,
		255,
		255,
		255,
		255,
		255
	]), 3, 1, j.RGBAFormat), Xa.minFilter = Xa.magFilter = j.NearestFilter, Xa.needsUpdate = !0), Xa;
}
var Qa = /* @__PURE__ */ new Map(), $a = /* @__PURE__ */ new WeakMap();
function eo(e, t, n) {
	let r = $a.get(e);
	r || $a.set(e, r = /* @__PURE__ */ new Map());
	let i = t === "exterieur" ? `${t}|${n}` : t, a = r.get(i);
	if (a) return a;
	let o = new j.PMREMGenerator(e), s = t === "studio" ? to() : no(n);
	return a = o.fromScene(s, .03).texture, o.dispose(), s.traverse((e) => {
		let t = e;
		t.geometry?.dispose(), t.material?.dispose?.();
	}), r.size > 6 && r.clear(), r.set(i, a), a;
}
function to() {
	let e = new j.Scene(), t = new j.Mesh(new j.BoxGeometry(10, 6, 10), new j.MeshBasicMaterial({
		color: 9080726,
		side: j.BackSide
	}));
	t.position.y = 2, e.add(t);
	let n = (t, n, r, i, a, o, s) => {
		let c = new j.Mesh(new j.PlaneGeometry(t, n), new j.MeshBasicMaterial({ color: new j.Color(s, s, s) }));
		c.position.set(r, i, a), c.rotation.y = o, c.lookAt(0, 1, 0), e.add(c);
	};
	return n(4, 1.2, 0, 4.9, 0, 0, 6), n(2.4, 3, -4.9, 2.2, 1, Math.PI / 2, 3.5), n(2.4, 3, 4.9, 2.2, -1.5, -Math.PI / 2, 2.5), n(3, 2, .5, 2, -4.9, 0, 2), e;
}
function no(e) {
	let t = new j.Scene(), n = new j.SphereGeometry(10, 32, 16), r = new j.Color(e), i = new j.Color(e).lerp(new j.Color("#ffffff"), .6), a = new j.Color("#4a4a44"), o = n.getAttribute("position"), s = new Float32Array(o.count * 3), c = new j.Color();
	for (let e = 0; e < o.count; e++) {
		let t = o.getY(e) / 10;
		t >= 0 ? c.copy(i).lerp(r, Math.min(1, t * 1.6)) : c.copy(i).lerp(a, Math.min(1, -t * 4)), s[e * 3] = c.r, s[e * 3 + 1] = c.g, s[e * 3 + 2] = c.b;
	}
	n.setAttribute("color", new j.BufferAttribute(s, 3)), t.add(new j.Mesh(n, new j.MeshBasicMaterial({
		vertexColors: !0,
		side: j.BackSide
	})));
	let l = new j.Mesh(new j.SphereGeometry(.6, 16, 8), new j.MeshBasicMaterial({ color: new j.Color(8, 7.5, 6.5) }));
	return l.position.set(5, 7, 3), t.add(l), t;
}
var ro = class {
	constructor(e) {
		this.look = e, this.map = /* @__PURE__ */ new Map(), this.texs = /* @__PURE__ */ new Map(), this.flat = !1, this.owned = /* @__PURE__ */ new Set(), this.imageMats = /* @__PURE__ */ new Map(), this.onLoad = null;
	}
	texture(e, t) {
		let n = s(e, t), r = this.texs.get(n);
		return !r && this.texs.size >= 256 && (t = "#ffffff", n = s(e, t), r = this.texs.get(n)), r || (r = new j.DataTexture(d(e, t), 128, 128, j.RGBAFormat), r.wrapS = r.wrapT = j.RepeatWrapping, r.magFilter = j.LinearFilter, r.minFilter = j.LinearMipmapLinearFilter, r.generateMipmaps = !0, r.colorSpace = j.SRGBColorSpace, r.repeat.set(e.scale, e.scale), r.center.set(.5, .5), r.rotation = e.angle * Math.PI / 180, r.userData.neutral = t === "#ffffff", Ui.tag(r, e, t), r.needsUpdate = !0, this.texs.set(n, r)), r;
	}
	get(e, t, n, r = !1, i = null) {
		let a = `${e}|${t}|${r}|${n ? s(n, "") + n.scale + "/" + n.angle : ""}|${le(i)}`, o = this.map.get(a);
		return o || (o = this.create(e, t, n, r, i), this.map.set(a, o), o);
	}
	create(e, t, n, r = !1, i = null) {
		let a = n ? this.texture(n, r ? "#ffffff" : e) : null, o = new j.Color(r || a ? "#ffffff" : e), s = t > 0 ? new j.Color(e).multiplyScalar(t) : new j.Color(0), c;
		if (this.look === "toon" ? (c = new j.MeshToonMaterial({
			color: o,
			map: a,
			gradientMap: Za(),
			emissive: s
		}), i && (i.opacity < 1 || i.glass > 0) && (c.transparent = !0, c.opacity = Math.min(i.opacity, 1 - i.glass * .6), c.depthWrite = !1)) : c = i && (i.clear > 0 || i.sheen > 0 || i.glass > 0) ? new j.MeshPhysicalMaterial({
			color: o,
			map: a,
			emissive: s,
			roughness: i.rough >= 0 ? i.rough : this.look === "brillant" ? .28 : .72,
			metalness: i.metal,
			clearcoat: i.clear,
			clearcoatRoughness: .08,
			sheen: i.sheen,
			sheenRoughness: .6,
			sheenColor: new j.Color(e).lerp(new j.Color("#ffffff"), .35),
			transmission: i.glass,
			ior: i.ior,
			thickness: i.glass > 0 ? .02 : 0,
			attenuationColor: new j.Color(e),
			attenuationDistance: i.glass > 0 ? .6 : Infinity,
			specularIntensity: 1
		}) : new j.MeshStandardMaterial({
			color: o,
			map: a,
			roughness: i && i.rough >= 0 ? i.rough : this.look === "brillant" ? .28 : .72,
			metalness: i ? i.metal : 0,
			emissive: s
		}), i && !(c instanceof j.MeshToonMaterial) && (i.opacity < 1 && (c.transparent = !0, c.opacity = i.opacity, c.depthWrite = i.opacity > .9), n && i.relief > 0 && (c.normalMap = Ji(n, i.relief), c.normalScale.set(1, 1)), n && (i.wear > 0 || i.ao > 0 || i.depth > 0))) {
			let e = Yi(n, i.wear);
			c.roughnessMap = e, i.ao > 0 && (c.aoMap = e, c.aoMapIntensity = i.ao), i.depth > 0 && !this.flat && Qi(c, i.depth);
		}
		return this.flat && "flatShading" in c && (c.flatShading = !0), this.owned.add(c), c;
	}
	recolor(e, t, n, r) {
		if (r) {
			let n = !(e instanceof j.MeshToonMaterial) && e.bumpMap === e.map && !!e.map;
			e.map = this.texture(r, t), n && !(e instanceof j.MeshToonMaterial) && (e.bumpMap = e.map), e.color.set(e.map.userData.neutral ? t : "#ffffff");
		} else e.color.set(t);
		n > 0 && e.emissive.set(t).multiplyScalar(n), e instanceof j.MeshPhysicalMaterial && (e.sheenColor.set(t).lerp(new j.Color("#ffffff"), .35), e.attenuationColor.set(t)), e.needsUpdate = !!r;
	}
	image(e, t, n) {
		let r = `${t.toFixed(3)}|${n.toFixed(3)}|${e.length}|${e.slice(-48)}|${e}`, i = this.imageMats.get(r);
		if (i) return i;
		let a = Qa.get(e);
		if (!a) {
			let t = this.onLoad;
			if (a = new j.TextureLoader().load(e, () => t?.()), a.colorSpace = j.SRGBColorSpace, a.anisotropy = 4, Qa.set(e, a), Qa.size > 24) {
				let [e, t] = Qa.entries().next().value;
				Qa.delete(e), t.dispose();
			}
		}
		let o = a.clone();
		return o.wrapS = o.wrapT = j.ClampToEdgeWrapping, o.repeat.set(1 / Math.max(.001, t), 1 / Math.max(.001, n)), o.offset.set(.5, .5), o.needsUpdate = !0, i = new j.MeshStandardMaterial({
			color: 16777215,
			map: o,
			roughness: .85,
			metalness: 0
		}), this.imageMats.set(r, i), i;
	}
	dispose() {
		for (let e of this.owned) e.dispose();
		this.owned.clear();
		for (let e of this.imageMats.values()) e.map?.dispose(), e.dispose();
		this.imageMats.clear();
		for (let e of this.texs.values()) e.dispose();
		this.map.clear(), this.texs.clear();
	}
}, io = new j.Matrix4(), ao = new j.CircleGeometry(1, 24).rotateX(-Math.PI / 2), oo = null, so = .06, co = class {
	bufferOf(e) {
		let t = this.buffers.get(e);
		return t || (t = this.oldBuffers.get(e) ?? Ya(e), this.oldBuffers.delete(e), this.buffers.set(e, t)), t;
	}
	constructor() {
		this.driver = new re(), this.group = new j.Group(), this.mats = new ro("doux"), this.built = /* @__PURE__ */ new Map(), this.buffers = /* @__PURE__ */ new Map(), this.oldBuffers = /* @__PURE__ */ new Map(), this.bgSaved = null, this.statics = [], this.monde = null, this.tmp = we(), this.tmp2 = we(), this.pg = null, this.kit = null, this.pgLoad = null, this.jobs = [], this.jobTimer = 0, this.token = 0, this.lastStep = 0, this.genStatics = [], this.spare = /* @__PURE__ */ new Map(), this.onAsync = null, this.onMeasured = null, this.onPlaced = null, this.onContact = null, this.onConflicts = null, this.emitters = new Ci(), this.particles = new Ri(), this.infini = new Bi(), this.herbes = new na(), this.texAdapt = new Ui(), this.probe = new Ja(), this.onQueries = null, this.onSensor = null, this.rigid = null, this.rigidTok = 0, this.lastPhysState = 0, this.onContacts = null, this.onRest = null, this.onPhysics = null, this.pendingForces = null, this.firstForces = null, this.onHits = null, this.onExpire = null, this.onEmitStats = null, this.lastStats = 0, this.marks = null, this.selection = null, this.selName = "", this.fx = null, this.ghost = null, this.envSaved = null, this.group.name = "monde", this.emitters.onHits = (e) => {
			this.rigid?.hits(e, (e) => this.emitters.sims.find((t) => t.spec.id === e)?.spec.push ?? 0);
			for (let t of e) {
				let e = this.emitters.sims.find((e) => e.spec.id === t.emitter)?.spec.burst;
				e && this.particles.impact(e, t);
			}
			this.onHits?.(e);
		}, this.emitters.onExpire = (e) => this.onExpire?.(e), this.emitters.poseOf = (e) => {
			let t = this.driver.instances.get(e);
			return !t || !t.visible ? null : (this.built.has(e) && this.syncT(e), {
				x: t.t.x,
				y: t.t.y,
				z: t.t.z,
				ry: t.t.ry
			});
		}, this.particles.poseOf = this.emitters.poseOf, this.infini.poseOf = this.emitters.poseOf;
	}
	emitParts(e, t) {
		let n = this.monde, r = new Float32Array(e.parts.length * 7);
		for (let e = 6; e < r.length; e += 7) r[e] = 1;
		let i = lo(e, r), a = [];
		return e.parts.forEach((r, s) => {
			let c = o(r, n.detail);
			if (!c || r.hidden) return;
			let l = new j.Color(_e(e, r, t, n.palette));
			r.glow > 0 && l.multiplyScalar(1 + r.glow * .5), a.push({
				geo: this.bufferOf(c),
				mat: this.mats.get(_e(e, r, void 0, n.palette), r.glow, de(n, r), !0, r.finish),
				local: i.slice(s * 16, s * 16 + 16),
				color: l
			});
		}), a;
	}
	applyQueries(e) {
		if (!this.monde) return !1;
		for (let e of this.built.keys()) this.syncT(e);
		let t = this.probe.apply(e, this.driver);
		return t && this.onQueries?.(t), !!t;
	}
	applyTiles(e) {
		this.infini.setEdits(e);
	}
	mountRigid(e) {
		this.rigid?.dispose(), this.rigid = null;
		let t = ++this.rigidTok;
		e.physics && (this.firstForces = this.pendingForces, this.onPhysics?.({ status: "loading" }), Sa().then((n) => {
			if (t === this.rigidTok && this.monde === e) try {
				this.rigid = new Ma(n, e, this.driver);
				for (let t of this.rigid.issues) e.issues.push({
					path: "physique",
					message: t
				});
				let t = this.firstForces ?? this.pendingForces;
				t && this.rigid.applyOrders(t), this.pendingForces && this.pendingForces !== t && this.rigid.applyOrders(this.pendingForces), this.firstForces = null, this.lastStep = 0, this.onAsync?.();
			} catch (e) {
				this.onPhysics?.({
					status: "error",
					error: e instanceof Error ? e.message : String(e)
				});
			}
		}, (e) => this.onPhysics?.({
			status: "error",
			error: `moteur : ${e instanceof Error ? e.message : String(e)}`
		})));
	}
	applyForces(e) {
		return this.pendingForces = e, this.rigid ? (this.rigid.applyOrders(e), !0) : (this.firstForces ??= e, !1);
	}
	stepRigid(e, t) {
		let n = this.rigid;
		if (!n) return !1;
		for (let e of this.built.keys()) n.isBody(e) && this.fx?.name !== e || this.syncT(e);
		let r = n.step(e);
		for (let e of r) {
			let t = this.built.get(e)?.joints[0]?.parent, n = this.driver.instances.get(e)?.t;
			t && n && (t.position.set(n.x, n.y, n.z), t.rotation.set(n.rx, n.ry, n.rz));
		}
		return n.contacts.length && (this.onContacts?.(n.contacts), n.contacts = []), n.rested &&= (this.onRest?.(n.rested), null), this.onPhysics && (r.length || !this.lastPhysState) && t - this.lastPhysState >= 100 && (this.lastPhysState = t, this.onPhysics(n.state())), r.length > 0;
	}
	applyParticles(e) {
		return this.monde ? this.particles.applyOrders(e) : !1;
	}
	get simulating() {
		return this.emitters.active || this.particles.active || !!this.rigid?.active;
	}
	applyEmit(e) {
		return this.monde ? this.emitters.applyOrders(e, this.driver) : !1;
	}
	get issues() {
		return this.monde?.issues ?? [];
	}
	get instanceNames() {
		return [...this.built.keys()];
	}
	set(e, t) {
		this.clear(!0), this.token++, this.monde = e, this.texAdapt.max = e.detail === 0 ? 256 : e.detail === 2 ? 1024 : 512, this.texAdapt.onUpdate = () => this.onAsync?.(), this.kit && (this.kit.setStyle(e.style, e.look, e.traits), this.kit.setFog(e.brume)), this.mats.dispose(), this.mats = new ro(e.look), this.mats.flat = e.facettes, this.mats.onLoad = () => this.onAsync?.(), this.oldBuffers = this.buffers, this.buffers = /* @__PURE__ */ new Map(), this.driver.setMonde(e, t), this.mountRigid(e);
		for (let t of this.driver.instances.values()) this.buildInstance(e, t);
		this.buildStatics(e), this.emitters.mount(e, (e, t) => this.emitParts(e, t), this.driver), this.group.add(this.emitters.group), this.particles.mount(e), this.probe.set(e), this.infini.mount(e, (e) => this.emitParts(e, {})), this.group.add(this.infini.group);
		let n = e.herbes.length ? Va(e).filter((e) => e.lo[1] < .3 && e.hi[1] - e.lo[1] > .15).map((e) => ({
			lo: [e.lo[0], e.lo[2]],
			hi: [e.hi[0], e.hi[2]]
		})) : [];
		this.herbes.mount(e, n), this.group.add(this.herbes.group), this.particles.trailed = new Set(e.emitters.map((e) => e.trail).filter((e) => e));
		for (let t of e.emitters) t.trail && !this.particles.get(t.trail) && e.issues.push({
			path: `emitters.${t.id}.trail`,
			message: `système de particules inconnu « ${t.trail} »`
		}), t.burst && !this.particles.get(t.burst) && e.issues.push({
			path: `emitters.${t.id}.burst`,
			message: `système de particules inconnu « ${t.burst} »`
		});
		this.group.add(this.particles.group);
		for (let e of this.spare.values()) e.actor.dispose();
		this.spare.clear();
		for (let e of this.oldBuffers.values()) e.dispose();
		this.oldBuffers.clear(), this.drawMarks(e.marks), this.drawSelection();
	}
	drawMarks(e) {
		this.marks = this.outline(this.marks, e, 16723245, 10);
	}
	outline(e, t, n, r) {
		if (e && (this.group.remove(e), e.geometry.dispose(), e.material.dispose()), !t.length) return null;
		let i = [], a = [
			0,
			1,
			1,
			3,
			3,
			2,
			2,
			0,
			4,
			5,
			5,
			7,
			7,
			6,
			6,
			4,
			0,
			4,
			1,
			5,
			2,
			6,
			3,
			7
		];
		for (let e of t) {
			let t = (t) => {
				let n = [
					t & 1 ? 1 : -1,
					t & 2 ? 1 : -1,
					t & 4 ? 1 : -1
				];
				return [
					0,
					1,
					2
				].map((t) => e.c[t] + n[0] * e.ax[0][t] * e.h[0] + n[1] * e.ax[1][t] * e.h[1] + n[2] * e.ax[2][t] * e.h[2]);
			};
			for (let e of a) i.push(...t(e));
		}
		let o = new j.BufferGeometry();
		o.setAttribute("position", new j.Float32BufferAttribute(i, 3));
		let s = new j.LineSegments(o, new j.LineBasicMaterial({
			color: n,
			depthTest: !1,
			transparent: !0
		}));
		return s.name = "", s.renderOrder = r, s.raycast = () => {}, this.group.add(s), s;
	}
	select(e) {
		this.selName = e, this.drawSelection();
	}
	grab(e, t = performance.now()) {
		this.rigid?.grab(e), this.fx = {
			name: e,
			phase: "up",
			t0: t,
			from: this.driver.instances.get(e)?.liftY ?? 0
		};
	}
	release(e, t = performance.now()) {
		this.rigid?.release(e), this.fx = {
			name: e,
			phase: "down",
			t0: t,
			from: this.driver.instances.get(e)?.liftY ?? 0
		}, this.showGhost(null);
	}
	fxLift(e) {
		let t = this.fx;
		if (!t) return null;
		let n = e - t.t0;
		if (t.phase === "up") return t.from + (so - t.from) * Math.min(1, n / 140) * (2 - Math.min(1, n / 140));
		let r = n / 320;
		return r >= 1 ? (this.fx = null, 0) : r < .45 ? t.from * (1 - r / .45) ** 2 : .012 * Math.sin(Math.PI * ((r - .45) / .55));
	}
	applyFx(e) {
		let t = this.fx;
		if (!t) return !1;
		let n = this.driver.instances.get(t.name), r = this.fxLift(e);
		return !n || n.carry || r === null || n.liftY === r ? !1 : (n.liftY = r, n.driven = !0, !0);
	}
	showGhost(e) {
		let t = e && this.monde ? this.driver.bodies().find((t) => t.name === e) : void 0;
		if (!t) {
			this.ghost && (this.ghost.visible = !1);
			return;
		}
		if (!this.ghost) {
			let e = new j.MeshBasicMaterial({
				color: 15026253,
				transparent: !0,
				opacity: .32,
				depthTest: !1,
				depthWrite: !1
			});
			this.ghost = new j.Mesh(new j.BoxGeometry(1, 1, 1), e), this.ghost.renderOrder = 12, this.ghost.raycast = () => {}, this.group.add(this.ghost);
		}
		let n = oe(t), r = new j.Matrix4().makeBasis(new j.Vector3(...n.ax[0]), new j.Vector3(...n.ax[1]), new j.Vector3(...n.ax[2]));
		this.ghost.quaternion.setFromRotationMatrix(r);
		let i = this.driver.instances.get(e);
		this.ghost.position.set(n.c[0], n.c[1] + (i && !i.carry ? i.liftY : 0), n.c[2]), this.ghost.scale.set(n.h[0] * 2 + .01, n.h[1] * 2 + .01, n.h[2] * 2 + .01), this.ghost.visible = !0;
	}
	selectionPoint() {
		let e = this.selName, t = e && this.monde ? this.driver.bodies().find((t) => t.name === e) : void 0;
		if (!t) return null;
		let n = oe(t), r = Math.abs(n.ax[0][1]) * n.h[0] + Math.abs(n.ax[1][1]) * n.h[1] + Math.abs(n.ax[2][1]) * n.h[2], i = this.driver.instances.get(e);
		return [
			n.c[0],
			n.c[1] + r + (i && !i.carry ? i.liftY : 0),
			n.c[2]
		];
	}
	drawSelection() {
		let e = this.selName, t = e && this.monde ? this.driver.bodies().find((t) => t.name === e) : void 0;
		if (t) {
			let e = oe(t);
			this.selection = this.outline(this.selection, [{
				...e,
				h: [
					e.h[0] + .02,
					e.h[1] + .02,
					e.h[2] + .02
				]
			}], 3111926, 11);
		} else this.selection = this.outline(this.selection, [], 0, 0);
	}
	applyEnv(e, t, n) {
		let r = t && n ? t.environnement : "aucun";
		r === "aucun" ? this.envSaved &&= (e.environment = this.envSaved.env, e.environmentIntensity = this.envSaved.intensity, null) : (this.envSaved ??= {
			env: e.environment,
			intensity: e.environmentIntensity
		}, e.environment = eo(n, r, t.ciel || "#bcd3e8"), e.environmentIntensity = .7);
	}
	photoEnv(e) {
		let t = e?.environnement ?? "aucun";
		return t === "studio" ? {
			kind: t,
			scene: to(),
			intensity: 1.6
		} : t === "exterieur" ? {
			kind: t,
			scene: no(e?.ciel || "#bcd3e8"),
			intensity: 1.3
		} : {
			kind: t,
			scene: null,
			intensity: .6
		};
	}
	applySky(e, t, n) {
		this.applyEnv(e, t, n), t?.ciel ? (this.bgSaved ??= {
			bg: e.background,
			fog: e.fog
		}, e.background = new j.Color(t.ciel), e.fog = t.brume > 0 ? new j.FogExp2(t.ciel, t.brume * .08) : null) : this.bgSaved &&= (e.background = this.bgSaved.bg, e.fog = this.bgSaved.fog, null);
	}
	buildInstance(e, t) {
		let n = t.placement, r = new j.Object3D();
		r.name = t.name, r.position.set(n.at[0], n.at[1], n.at[2]), r.rotation.set(n.rot[0], n.rot[1], n.rot[2]), r.scale.set(n.scale[0], n.scale[1], n.scale[2]), r.visible = !n.hidden;
		let i = t.model, a = [], c = [], l = /* @__PURE__ */ new Map(), u = [], d = [], f = [];
		if (i.gen) {
			this.buildGenInstance(e, t, r);
			return;
		}
		i.parts.forEach((n, p) => {
			let m = new j.Object3D();
			m.name = `${t.name}_${n.name}`, m.position.set(n.at[0], n.at[1], n.at[2]), m.rotation.set(n.rot[0], n.rot[1], n.rot[2]), m.scale.set(n.scale[0], n.scale[1], n.scale[2]), m.visible = !n.hidden, (n.parent >= 0 ? a[n.parent] : r).add(m), a.push(m);
			let h = o(n, e.detail), g = de(e, n), _ = `${n.color || "@" + n.role}|${n.glow}|${g ? s(g, "") + g.scale + "/" + g.angle : ""}|${le(n.finish)}`;
			u.push(_);
			let v = n.image && Object.prototype.hasOwnProperty.call(e.images, n.image) ? e.images[n.image] : "";
			if (h && v) {
				let t = new j.Mesh(this.bufferOf(h), this.mats.image(v, n.shape?.a[0] ?? 1, n.shape?.a[1] ?? 1));
				uo(t, e, i), m.add(t), c.push(t);
			} else if (h) {
				let r = l.get(_);
				r || l.set(_, r = {
					m: this.mats.create(_e(i, n, t.roles, e.palette), n.glow, g, !1, n.finish),
					part: p
				});
				let a = n.soft ? da(i, p, e.detail, r.m) : null;
				if (a) {
					d.push(a), this.group.add(a.mesh), c.push(a.mesh);
					return;
				}
				let o = n.hair ? _a(i, p, e.detail, r.m, n.hair.color) : null;
				o && (f.push(o), this.group.add(o.mesh));
				let s = new j.Mesh(this.bufferOf(h), r.m);
				uo(s, e, i), m.add(s), c.push(s);
			} else c.push(null);
		});
		let p = null;
		if (e.shadows && !e.castShadows && !t.placement.noShadow) {
			oo ??= new j.MeshBasicMaterial({
				color: 0,
				transparent: !0,
				opacity: .28,
				depthWrite: !1
			}), p = new j.Mesh(ao, oo), p.name = "", p.renderOrder = -1;
			let e = fo(i) * Math.max(n.scale[0], n.scale[2]);
			p.scale.set(e, 1, e), p.position.set(n.at[0], .005, n.at[2]), p.visible = r.visible, this.group.add(p);
		}
		this.group.add(r), this.built.set(t.name, {
			inst: t,
			joints: a,
			meshes: c,
			mats: l,
			matKey: u,
			shadow: p,
			rolesRev: t.rolesRev,
			gen: null,
			...d.length ? { softs: d } : {},
			...f.length ? { hairs: f } : {}
		});
	}
	makeShadow(e, t) {
		if (!e.shadows || e.castShadows) return null;
		oo ??= new j.MeshBasicMaterial({
			color: 0,
			transparent: !0,
			opacity: .28,
			depthWrite: !1
		});
		let n = new j.Mesh(ao, oo);
		return n.name = "", n.renderOrder = -1, n.scale.set(t, 1, t), this.group.add(n), n;
	}
	buildGenInstance(e, t, n) {
		let r = t.model, i = t.placement, a = r.parts.map((e) => {
			let r = new j.Object3D();
			return r.name = `${t.name}_${e.name}`, n.add(r), r;
		});
		for (let e of a) e.matrixAutoUpdate = !1;
		let o = this.makeShadow(e, .35 * Math.max(i.scale[0], i.scale[2]));
		o?.position.set(i.at[0], .005, i.at[2]), this.group.add(n);
		let s = this.spare.get(t.name), c = {
			inst: t,
			joints: a,
			meshes: [],
			mats: /* @__PURE__ */ new Map(),
			matKey: [],
			shadow: o,
			rolesRev: t.rolesRev,
			gen: {
				actor: null,
				bones: r.parts.map((e) => je(e.name)),
				glow: s?.glow ?? 0,
				glowColor: s?.glowColor ?? "",
				step: /* @__PURE__ */ new Map(),
				rootOff: [
					0,
					0,
					0
				]
			}
		};
		this.built.set(t.name, c), this.buildAccessories(e, t, a, c);
		let l = r.gen, u = (a) => {
			if (a.setRoles(t.roles), a.setFinishes(l.finishes ?? null), a.setGlow(c.gen.glow, c.gen.glowColor), n.add(a.object), e.castShadows && a.object.traverse((t) => t instanceof j.Mesh && uo(t, e, r)), c.gen.actor = a, c.rolesRev = t.rolesRev, c.shadow) {
				let e = a.asset.footprint, t = Math.max(.2, Math.min(e.hx, e.hz) * 1.15) * Math.max(i.scale[0], i.scale[2]);
				c.shadow.scale.set(t, 1, t);
			}
		};
		if (s && s.sig === r.sig) {
			this.spare.delete(t.name), u(s.actor);
			return;
		}
		let d = (n) => {
			if (this.built.get(t.name) !== c) return;
			let i = n.build(l, l.rig !== "none");
			this.reportGen(e, r.name, i.issues), i.asset && m(l, i.asset.mesh.pos) && this.onMeasured?.(), i.asset && this.built.get(t.name) === c && u(new this.pg.GenActor(n, i.asset, t.roles, `${l.seed}/${t.name}`));
		};
		this.kit && this.kit.cached(l, l.rig !== "none") ? d(this.kit) : this.withKit(d);
	}
	buildAccessories(e, t, n, r) {
		let i = t.model, a = [], s = [], c = i.parts.map(() => null);
		i.parts.forEach((r, l) => {
			if (!r.accessory) return;
			c[l] = new j.Matrix4().compose(new j.Vector3(...r.at), new j.Quaternion().setFromEuler(new j.Euler(r.rot[0], r.rot[1], r.rot[2])), new j.Vector3(...r.scale));
			let u = n[l];
			u.visible = !1;
			let d = o(r, e.detail);
			if (!d) return;
			let f = this.mats.create(_e(i, r, t.roles, e.palette), r.glow, de(e, r), !1, r.finish);
			if (r.soft) {
				let t = da(i, l, e.detail, f);
				if (t) {
					t.colliders.push(...ua(i)), t.spheres = new Float32Array(Math.min(24, t.colliders.length) * 4), t.colliders.length = Math.min(24, t.colliders.length), a.push(t), this.group.add(t.mesh);
					return;
				}
			}
			if (r.hair) {
				let t = _a(i, l, e.detail, f, r.hair.color);
				t && (s.push(t), this.group.add(t.mesh));
			}
			if (r.hidden) return;
			let p = new j.Mesh(this.bufferOf(d), f);
			uo(p, e, i), u.add(p);
		}), c.some(Boolean) && (r.accLocal = c, a.length && (r.softs = a), s.length && (r.hairs = s));
	}
	poseGenJoints(e) {
		let t = e.gen?.actor;
		if (!t) return;
		let n = e.inst.model.parts;
		t.object.updateMatrix();
		let r = t.object.matrix;
		for (let i = 0; i < n.length; i++) {
			let a = e.joints[i], o = n[i], s = e.accLocal?.[i];
			if (s) {
				let t = o.parent >= 0 ? e.joints[o.parent].matrix : r;
				a.matrix.multiplyMatrices(t, s), a.visible = !0;
			} else {
				let n = e.gen.bones[i], o = n ? t.boneMatrix(n) : null;
				o ? a.matrix.multiplyMatrices(r, io.fromArray(o)) : a.matrix.copy(r);
			}
			a.matrixWorldNeedsUpdate = !0;
		}
	}
	reportGen(e, t, n) {
		if (e === this.monde) for (let r of n.slice(0, 8)) {
			let n = `models.${t}.${r.path}`;
			e.issues.some((e) => e.path === n && e.message === r.message) || e.issues.push({
				path: n,
				message: r.message
			});
		}
	}
	withKit(e) {
		let t = this.token;
		if (this.jobs.push({
			token: t,
			run: () => e(this.kit)
		}), this.kit) return this.schedule();
		this.pgLoad ??= li().then((e) => {
			this.pg = e, this.kit = new e.GenKit(this.monde?.style, this.monde?.look ?? "doux"), this.monde && (this.kit.setStyle(this.monde.style, this.monde.look, this.monde.traits), this.kit.setFog(this.monde.brume)), this.schedule();
		}, (e) => {
			this.pgLoad = null, this.jobs = [], this.monde?.issues.push({
				path: "",
				message: `procgen indisponible : ${e instanceof Error ? e.message : String(e)}`
			}), this.onAsync?.();
		});
	}
	schedule() {
		!this.jobTimer && this.jobs.length && this.kit && (this.jobTimer = setTimeout(() => {
			this.jobTimer = 0;
			let e = performance.now(), t = 0;
			for (; this.jobs.length && (t === 0 || performance.now() - e < 12);) {
				let e = this.jobs.shift();
				if (e.token === this.token) {
					try {
						e.run();
					} catch (e) {
						this.monde?.issues.push({
							path: "",
							message: `procgen : ${e instanceof Error ? e.message : String(e)}`
						});
					}
					t++;
				}
			}
			t && this.onAsync?.(), this.schedule();
		}, 0));
	}
	buildStatics(e) {
		let t = /* @__PURE__ */ new Map();
		for (let n of e.place) {
			if (n.name || n.hidden) continue;
			let e = t.get(n.model) ?? [];
			e.push(n), t.set(n.model, e);
		}
		let n = this.tmp;
		for (let [r, i] of t) {
			let t = e.models.get(r);
			if (t.gen) {
				let n = t.gen, a = /* @__PURE__ */ new Map();
				for (let e of i) {
					let t = JSON.stringify(e.roles);
					a.set(t, [...a.get(t) ?? [], e]);
				}
				for (let t of a.values()) {
					let i = t.map((e) => {
						let t = /* @__PURE__ */ new Float32Array(16);
						return pe(t, e.at[0], e.at[1], e.at[2], e.rot[0], e.rot[1], e.rot[2], e.scale[0], e.scale[1], e.scale[2]), t;
					}), a = (a) => {
						let o = a.build(n, !1);
						if (this.reportGen(e, r, o.issues), o.asset && m(n, o.asset.mesh.pos) && this.onMeasured?.(), !o.asset || e !== this.monde) return;
						let s = a.instanced(o.asset, i, `${r}~decor`, t[0].roles);
						this.group.add(s), this.genStatics.push(s);
					};
					this.kit && this.kit.cached(n, !1) ? a(this.kit) : this.withKit(a);
				}
				continue;
			}
			let a = new Float32Array(t.parts.length * 7);
			for (let e = 6; e < a.length; e += 7) a[e] = 1;
			let s = lo(t, a);
			t.parts.forEach((a, c) => {
				let l = o(a, e.detail);
				if (!l || a.hidden) return;
				let u = new j.InstancedMesh(this.bufferOf(l), this.mats.get(_e(t, a, void 0, e.palette), a.glow, de(e, a), !0, a.finish), i.length);
				u.name = `${r}~decor~${a.name}`, uo(u, e, t);
				let d = new j.Color(), f = new j.Matrix4();
				i.forEach((r, i) => {
					pe(n, r.at[0], r.at[1], r.at[2], r.rot[0], r.rot[1], r.rot[2], r.scale[0], r.scale[1], r.scale[2]), ie(this.tmp2, n, s.subarray(c * 16, c * 16 + 16)), f.fromArray(this.tmp2), u.setMatrixAt(i, f), d.set(_e(t, a, r.roles, e.palette)), a.glow > 0 && d.multiplyScalar(1 + a.glow * .5), u.setColorAt(i, d);
				}), u.instanceMatrix.needsUpdate = !0, u.instanceColor && (u.instanceColor.needsUpdate = !0), u.computeBoundingSphere(), this.group.add(u), this.statics.push(u);
			});
		}
	}
	guardNodes(e) {
		let t = null, n = !1;
		for (let [r, i] of Object.entries(e)) {
			let a = i && typeof i == "object" ? i.collide : void 0;
			if (a === void 0 || a === !1 || !this.driver.instances.has(r)) continue;
			if (!n) {
				for (let e of this.built.keys()) this.syncT(e);
				n = !0;
			}
			let o = this.driver.guard(r, i);
			o && (t ??= { ...e }, t[r] = o.patch, o.walked.hits.length && this.onContact?.({
				objectId: r,
				...o.walked
			}));
		}
		return t ?? e;
	}
	applyNodes(e, t) {
		let n = !1, r = !1;
		for (let [i, a] of Object.entries(e)) {
			if (i === "$reset") continue;
			(this.kit !== null || this.pgLoad) && this.genPartPatch(i, a);
			let e = a && typeof a == "object" ? a.on : void 0, o = a && typeof a == "object" && Array.isArray(a.move);
			if (o) for (let e of this.built.keys()) this.syncT(e);
			else typeof e == "string" ? (this.syncT(i), this.syncT(e.split("@")[0])) : this.driver.instances.get(i)?.carry && this.syncT(this.driver.instances.get(i).carry.support);
			let s = this.driver.apply(i, a, t, !0, !1);
			s && (s.pose || s.roles || s.transform) && (n = !0);
			let c = o ? this.driver.instances.get(i) : void 0;
			c?.placed && this.monde && (this.onPlaced?.(Te(i, c.placed, this.driver.bodies(), this.monde.unit)), r = !0);
		}
		return r && this.refreshConflicts(), n;
	}
	instanceOfObject(e) {
		for (let t = e; t; t = t.parent) {
			if (!t.visible) return "";
			if ((t.name ? this.built.get(t.name)?.joints[0]?.parent : null) === t) return this.driver.movable(t.name) ? t.name : "";
		}
		return "";
	}
	dragTo(e, t, n, r, i, a) {
		if (!this.monde) return null;
		for (let t of this.built.keys()) t !== e && this.syncT(t);
		let o = this.driver.arrangeTo(e, t, n, r, 0, "inOut", {
			...i === void 0 ? {} : { ry: i },
			...a === void 0 ? {} : { bord: a }
		});
		if (!o) return null;
		this.applyFx(r);
		let s = this.driver.instances.get(e);
		return s && this.fx?.name === e && !s.carry && (s.liftY = this.fxLift(r) ?? 0), this.showGhost(o.valid ? null : e), this.follow(), this.refreshConflicts(!0), Te(e, o, this.driver.bodies(), this.monde.unit);
	}
	openingRay(e, t, n) {
		return this.monde && this.driver.isOpening(e) ? be(this.monde.edges, t, n) : null;
	}
	dropped(e) {
		let t = this.driver.instances.get(e);
		t?.placed && this.monde && this.onPlaced?.(Te(e, t.placed, this.driver.bodies(), this.monde.unit)), this.refreshConflicts();
	}
	refreshConflicts(e = !1) {
		for (let e of this.built.keys()) this.syncT(e);
		this.drawSelection();
		let t = this.driver.collisions();
		t && (this.drawMarks(t.marks), e || this.onConflicts?.(t.conflicts));
	}
	srcOf(e) {
		return this.driver.instances.get(e)?.placement.src ?? -1;
	}
	headingOf(e) {
		return this.built.get(e)?.joints[0]?.parent?.rotation.y ?? this.driver.instances.get(e)?.t.ry ?? 0;
	}
	heightOf(e) {
		return this.built.get(e)?.joints[0]?.parent?.position.y ?? 0;
	}
	syncT(e) {
		let t = this.driver.instances.get(e), n = this.built.get(e)?.joints[0]?.parent;
		if (!t || !n) return;
		let r = t.driven && !t.carry ? t.liftY : 0;
		Object.assign(t.t, {
			x: n.position.x,
			y: n.position.y - r,
			z: n.position.z,
			ry: n.rotation.y,
			sx: n.scale.x,
			sy: n.scale.y,
			sz: n.scale.z
		});
	}
	follow() {
		let e = !1;
		for (let t of this.built.values()) {
			let n = t.inst;
			if (!n.driven || n.carry) continue;
			let r = t.joints[0]?.parent;
			if (!r) continue;
			let i = n.t.y + n.liftY;
			(r.position.x !== n.t.x || r.position.y !== i || r.position.z !== n.t.z || r.rotation.y !== n.t.ry) && (r.position.set(n.t.x, i, n.t.z), r.rotation.y = n.t.ry, e = !0);
		}
		for (let t of this.driver.carriedInstances) {
			let n = t.carry, r = this.built.get(t.name)?.joints[0]?.parent, i = n ? this.built.get(n.support)?.joints[0]?.parent : null;
			if (!n || !r || !i) continue;
			let a = i.scale.x || 1, [o, s] = g(n.local[0] * a, n.local[2] * a, i.rotation.y), c = n.move && n.move.lift ? n.move.lift * 4 * this.moveU(n, this.lastStep) * (1 - this.moveU(n, this.lastStep)) : 0, l = i.position.x + o, u = i.position.y + n.local[1] * a + c, d = i.position.z + s, f = i.rotation.y + n.yaw;
			(r.position.x !== l || r.position.y !== u || r.position.z !== d || r.rotation.y !== f) && (r.position.set(l, u, d), r.rotation.y = f, e = !0);
		}
		return e;
	}
	moveU(e, t) {
		return e.move ? Math.max(0, Math.min(1, (t - e.move.start) / e.move.ms)) : 1;
	}
	genPartPatch(e, t) {
		if (!t || typeof t != "object") return;
		let n = t;
		if (n.emissive !== void 0 || n.emissiveColor !== void 0) for (let t = e.lastIndexOf("_"); t > 0; t = e.lastIndexOf("_", t - 1)) {
			let r = this.built.get(e.slice(0, t));
			if (r?.gen) {
				typeof n.emissive == "number" && Number.isFinite(n.emissive) && (r.gen.glow = n.emissive), typeof n.emissiveColor == "string" && (r.gen.glowColor = n.emissiveColor), r.gen.actor?.setGlow(r.gen.glow, r.gen.glowColor);
				return;
			}
		}
	}
	step(e) {
		if (!this.monde) return !1;
		let t = this.driver.step(e);
		this.applyFx(e) && (t = !0);
		let n = this.lastStep ? Math.min(.1, Math.max(0, (e - this.lastStep) / 1e3)) : 0;
		if (this.lastStep = e, this.follow() && (t = !0), this.stepRigid(n, e) && (t = !0), this.herbes.active) {
			let n = [];
			for (let e of this.driver.instances.values()) {
				if (n.length >= 8) break;
				e.visible && n.push({
					x: e.t.x,
					z: e.t.z,
					r: .7 * Math.max(e.t.sx, e.t.sz)
				});
			}
			this.herbes.advance(e / 1e3, n) && (t = !0);
		}
		this.emitters.advance(n, this.driver) && (t = !0);
		for (let e of this.emitters.sims) e.spec.trail && this.particles.trail(e.spec.trail, e, n);
		if (this.particles.advance(n) && (t = !0), this.monde.infini && this.infini.advance(e) && (t = !0), this.monde.infini && hi(this.monde, this.infini, {
			probe: this.probe,
			emitters: this.emitters,
			rigid: this.rigid
		}), this.probe.busy) {
			for (let e of this.built.keys()) this.syncT(e);
			let e = this.probe.step(this.driver);
			e.results && this.onQueries?.(e.results);
			for (let t of e.events) this.onSensor?.(t);
		}
		this.onEmitStats && this.monde.emitters.length && e - this.lastStats >= 100 && (this.lastStats = e, this.onEmitStats(this.emitters.stats(this.driver))), this.kit?.tick(e / 1e3);
		for (let e of this.built.values()) {
			let r = e.inst;
			if (e.gen) t = this.stepGen(e, n) || t, (e.softs || e.hairs) && e.gen.actor && this.stepSofts(e, n) && (t = !0);
			else {
				if (r.poseChanged) {
					r.poseChanged = !1, t = !0;
					let n = r.model.parts, i = r.offs;
					for (let t = 0; t < n.length; t++) {
						let r = n[t], a = e.joints[t], o = t * 7;
						a.position.set(r.at[0] + i[o + 3], r.at[1] + i[o + 4], r.at[2] + i[o + 5]), a.rotation.set(r.rot[0] + i[o], r.rot[1] + i[o + 1], r.rot[2] + i[o + 2]);
						let s = i[o + 6];
						a.scale.set(r.scale[0] * s, r.scale[1] * s, r.scale[2] * s);
					}
				}
				if (e.rolesRev !== r.rolesRev) {
					e.rolesRev = r.rolesRev, t = !0;
					for (let { m: t, part: n } of e.mats.values()) {
						let e = r.model.parts[n];
						this.mats.recolor(t, _e(r.model, e, r.roles, this.monde.palette), e.glow, de(this.monde, e));
					}
				}
				if (e.shadow) {
					let t = e.joints[0]?.parent;
					t && (e.shadow.position.set(t.position.x, .005, t.position.z), e.shadow.visible = t.visible);
				}
				(e.softs || e.hairs) && this.stepSofts(e, n) && (t = !0);
			}
		}
		return t;
	}
	stepSofts(e, t) {
		let n = this.monde.vent, r = Math.hypot(n[0], n[1], n[2]) > .01 ? [
			n[0],
			n[1],
			n[2]
		] : [
			.6,
			0,
			.3
		], i = !1;
		if (e.softs) for (let n of e.softs) ma(n, e.joints, t, [
			0,
			-9.81,
			0
		], r) && (i = !0);
		if (e.hairs) for (let n of e.hairs) va(n, e.joints, t, [
			0,
			-9.81,
			0
		], r) && (i = !0);
		return i;
	}
	stepGen(e, t) {
		let r = e.gen, i = e.inst, a = e.joints[0]?.parent ?? null;
		e.shadow && a && (e.shadow.position.set(a.position.x, .005, a.position.z), e.shadow.visible = a.visible && !!r.actor);
		let o = r.actor;
		if (!o || !a || (e.rolesRev !== i.rolesRev && (e.rolesRev = i.rolesRev, o.setRoles(i.roles)), !o.asset.skeleton)) return !1;
		i.poseChanged = !1;
		let s = i.clip.clip, c = n(s, i.model.clips.get(s)), l = r.step;
		l.clear();
		let u = i.offs, d = r.rootOff;
		d[0] = d[1] = d[2] = 0;
		for (let e = 0; e < r.bones.length; e++) {
			let t = r.bones[e];
			if (!t) continue;
			let n = e * 7;
			(u[n] || u[n + 1] || u[n + 2]) && l.set(t, [
				u[n],
				u[n + 1],
				u[n + 2]
			]), t === "root" && (d[0] = u[n + 3], d[1] = u[n + 4], d[2] = u[n + 5]);
		}
		let f = i.clip.speed ?? 1, p = f === 0 || i.clip.fixed !== null;
		return o.update(p ? 0 : t * f, a, {
			clip: s,
			clipSpeed: c.speed * f,
			action: c.action || void 0,
			bones: l,
			rootOff: d
		}, Math.max(.001, Math.abs(a.scale.x))), e.accLocal && this.poseGenJoints(e), a.visible;
	}
	clear(e = !1) {
		e || (this.rigidTok++, this.rigid?.dispose(), this.rigid = null);
		for (let e of this.spare.values()) e.actor.dispose();
		this.spare.clear();
		for (let t of this.built.values()) {
			if (t.shadow?.removeFromParent(), t.softs) for (let e of t.softs) ga(e);
			if (t.hairs) for (let e of t.hairs) ya(e);
			let n = t.gen?.actor;
			n && (e ? (n.object.removeFromParent(), this.spare.set(t.inst.name, {
				sig: t.inst.model.sig,
				actor: n,
				glow: t.gen.glow,
				glowColor: t.gen.glowColor
			})) : n.dispose());
		}
		for (let e of this.genStatics) {
			e.removeFromParent();
			let t = e.userData.genMats;
			t?.color.dispose(), t?.outline.dispose(), e.traverse((e) => e.isInstancedMesh && e.geometry.dispose());
			let n = e.userData.genAsset;
			n && this.kit?.release(n);
		}
		this.genStatics = [];
		for (let e of this.statics) e.dispose();
		this.statics = [], this.built.clear(), this.group.clear();
	}
	dispose() {
		this.herbes.dispose(), this.rigidTok++, this.rigid?.dispose(), this.rigid = null, this.texAdapt.dispose(), this.clear(), this.token++, this.jobs = [], this.jobTimer && clearTimeout(this.jobTimer), this.jobTimer = 0, this.mats.dispose(), this.kit?.dispose(), this.emitters.dispose(), this.particles.dispose(), this.infini.dispose();
	}
};
function lo(e, t) {
	let n = new Float32Array(e.parts.length * 16), r = we(), i = we();
	return e.parts.forEach((e, a) => {
		let o = a * 7;
		pe(r, e.at[0] + t[o + 3], e.at[1] + t[o + 4], e.at[2] + t[o + 5], e.rot[0], e.rot[1], e.rot[2], e.scale[0], e.scale[1], e.scale[2]), ie(n.subarray(a * 16, a * 16 + 16), e.parent >= 0 ? n.subarray(e.parent * 16, e.parent * 16 + 16) : i, r);
	}), n;
}
function uo(e, t, n) {
	e.receiveShadow = t.castShadows;
	let r = e.material;
	e.castShadow = t.castShadows && !r.transparent && !(r.transmission && r.transmission > 0);
}
function fo(e) {
	let t = .15, n = new Float32Array(e.parts.length * 7);
	for (let e = 6; e < n.length; e += 7) n[e] = 1;
	let r = lo(e, n);
	return e.parts.forEach((e, n) => {
		if (!e.shape) return;
		let i = r[n * 16 + 12], a = r[n * 16 + 14], o = e.shape.a[0] ?? .1;
		t = Math.max(t, Math.min(3, Math.hypot(i, a) + Math.min(o, 1) * .6));
	}), t * .85;
}
var po = null;
function mo() {
	return po ??= import("three-gpu-pathtracer");
}
function ho(e) {
	let t = new j.Mesh(new j.PlaneGeometry(2, 2), e);
	t.frustumCulled = !1;
	let n = new j.Scene();
	n.add(t);
	let r = new j.OrthographicCamera(-1, 1, 1, -1, 0, 1);
	return r.position.z = .5, r.updateMatrixWorld(), {
		quad: t,
		scene: n,
		cam: r,
		mat: e
	};
}
var go = (e) => `${e.etat}|${e.echantillons}|${e.total}|${e.raison ?? ""}`;
function _o() {
	try {
		return typeof matchMedia == "function" && matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches;
	} catch {
		return !1;
	}
}
function vo(e, t, n) {
	let r = e.getDrawingBufferSize(new j.Vector2()), i = Math.max(1, r.x * r.y), a = Math.max(.1, Math.min(t, Math.sqrt((n ? 35e4 : 16e5) / i))), o = i * a * a;
	return {
		scale: a,
		tiles: Math.max(1, Math.min(4, Math.ceil(Math.sqrt(o / (n ? 9e4 : 5e5)))))
	};
}
// src/addons/3d/paint-filter.ts
var yo = "\nvec3 acesTone(vec3 color, float exposure) {\n  const mat3 IN = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));\n  const mat3 OUT = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));\n  color *= exposure / 0.6;\n  color = IN * color;\n  vec3 a = color * (color + 0.0245786) - 0.000090537;\n  vec3 b = color * (0.983729 * color + 0.4329510) + 0.238081;\n  color = OUT * (a / b);\n  return clamp(color, 0.0, 1.0);\n}\n", bo = "\nvarying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }\n", xo = `
${yo}
varying vec2 vUv;
uniform sampler2D tSrc;
uniform float hdr, exposure, dither, levels;
float bayer8(vec2 p) {
  ivec2 q = ivec2(mod(p, 8.0));
  int m[64] = int[64](0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,
    3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21);
  return (float(m[q.y * 8 + q.x]) + 0.5) / 64.0;
}
void main() {
  vec3 c = texture2D(tSrc, vUv).rgb;
  if (hdr > 0.5) c = acesTone(c, exposure);
  if (dither > 0.0) {
    float n = max(levels, 2.0) - 1.0;
    float t = bayer8(gl_FragCoord.xy) - 0.5;
    vec3 q = floor(c * n + 0.5 + t * dither) / n;
    c = mix(c, clamp(q, 0.0, 1.0), clamp(dither, 0.0, 1.0));
  }
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}
`, So = "\nvarying vec2 vUv;\nuniform sampler2D tSrc;\nuniform vec2 px;\nvoid main() {\n  vec3 a = texture2D(tSrc, vUv + px * vec2(-1.0, -1.0)).rgb, b = texture2D(tSrc, vUv + px * vec2(0.0, -1.0)).rgb, c = texture2D(tSrc, vUv + px * vec2(1.0, -1.0)).rgb;\n  vec3 d = texture2D(tSrc, vUv + px * vec2(-1.0, 0.0)).rgb, f = texture2D(tSrc, vUv + px * vec2(1.0, 0.0)).rgb;\n  vec3 g = texture2D(tSrc, vUv + px * vec2(-1.0, 1.0)).rgb, h = texture2D(tSrc, vUv + px * vec2(0.0, 1.0)).rgb, i = texture2D(tSrc, vUv + px * vec2(1.0, 1.0)).rgb;\n  vec3 sx = (c + 2.0 * f + i - a - 2.0 * d - g) / 4.0;\n  vec3 sy = (g + 2.0 * h + i - a - 2.0 * b - c) / 4.0;\n  gl_FragColor = vec4(dot(sx, sx), dot(sy, sy), dot(sx, sy), 1.0);\n}\n", Co = "\nvarying vec2 vUv;\nuniform sampler2D tSrc;\nuniform vec2 dir;\nvoid main() {\n  vec4 s = texture2D(tSrc, vUv) * 0.2270;\n  s += (texture2D(tSrc, vUv + dir * 1.3846) + texture2D(tSrc, vUv - dir * 1.3846)) * 0.3162;\n  s += (texture2D(tSrc, vUv + dir * 3.2308) + texture2D(tSrc, vUv - dir * 3.2308)) * 0.0703;\n  gl_FragColor = s;\n}\n", wo = "\nvarying vec2 vUv;\nuniform sampler2D tSrc;\nuniform sampler2D tTensor;\nuniform vec2 px;\nuniform float radius, q;\nconst int N = 8;\nvoid main() {\n  vec3 t = texture2D(tTensor, vUv).xyz;\n  float E = t.x, G = t.y, F = t.z;\n  float lambda1 = 0.5 * (G + E + sqrt(max(0.0, (G - E) * (G - E) + 4.0 * F * F)));\n  float lambda2 = 0.5 * (G + E - sqrt(max(0.0, (G - E) * (G - E) + 4.0 * F * F)));\n  vec2 v = vec2(lambda1 - E, -F);\n  vec2 dir = length(v) > 0.0 ? normalize(v) : vec2(0.0, 1.0);\n  float phi = -atan(dir.y, dir.x);\n  float A = (lambda1 + lambda2 > 0.0) ? (lambda1 - lambda2) / (lambda1 + lambda2) : 0.0;\n  float alpha = 1.0;\n  float a = radius * clamp((alpha + A) / alpha, 0.1, 2.0);\n  float b = radius * clamp(alpha / (alpha + A), 0.1, 2.0);\n  float cp = cos(phi), sp = sin(phi);\n  mat2 R = mat2(cp, -sp, sp, cp);\n  mat2 S = mat2(0.5 / a, 0.0, 0.0, 0.5 / b);\n  mat2 SR = S * R;\n  int maxX = int(sqrt(a * a * cp * cp + b * b * sp * sp));\n  int maxY = int(sqrt(a * a * sp * sp + b * b * cp * cp));\n  float zeta = 2.0 / radius;\n  float zeroCross = 0.58;\n  float sinZero = sin(zeroCross), eta = (zeta + cos(zeroCross)) / (sinZero * sinZero);\n  vec4 m[N];\n  vec3 s[N];\n  for (int k = 0; k < N; ++k) { m[k] = vec4(0.0); s[k] = vec3(0.0); }\n  for (int y = -maxY; y <= maxY; ++y) {\n    for (int x = -maxX; x <= maxX; ++x) {\n      vec2 vv = SR * vec2(float(x), float(y));\n      if (dot(vv, vv) <= 0.25) {\n        vec3 c = texture2D(tSrc, vUv + vec2(float(x), float(y)) * px).rgb;\n        float sum = 0.0;\n        float w[8];\n        float z, vxx, vyy;\n        vxx = zeta - eta * vv.x * vv.x; vyy = zeta - eta * vv.y * vv.y;\n        z = max(0.0, vv.y + vxx); w[0] = z * z; sum += w[0];\n        z = max(0.0, -vv.x + vyy); w[2] = z * z; sum += w[2];\n        z = max(0.0, -vv.y + vxx); w[4] = z * z; sum += w[4];\n        z = max(0.0, vv.x + vyy); w[6] = z * z; sum += w[6];\n        vv = sqrt(2.0) / 2.0 * vec2(vv.x - vv.y, vv.x + vv.y);\n        vxx = zeta - eta * vv.x * vv.x; vyy = zeta - eta * vv.y * vv.y;\n        z = max(0.0, vv.y + vxx); w[1] = z * z; sum += w[1];\n        z = max(0.0, -vv.x + vyy); w[3] = z * z; sum += w[3];\n        z = max(0.0, -vv.y + vxx); w[5] = z * z; sum += w[5];\n        z = max(0.0, vv.x + vyy); w[7] = z * z; sum += w[7];\n        float g = exp(-3.125 * dot(vv, vv)) / max(sum, 1e-6);\n        for (int k = 0; k < 8; ++k) {\n          float wk = w[k] * g;\n          m[k] += vec4(c * wk, wk);\n          s[k] += c * c * wk;\n        }\n      }\n    }\n  }\n  vec4 outc = vec4(0.0);\n  for (int k = 0; k < N; ++k) {\n    m[k].rgb /= max(m[k].w, 1e-6);\n    s[k] = abs(s[k] / max(m[k].w, 1e-6) - m[k].rgb * m[k].rgb);\n    float sigma2 = s[k].r + s[k].g + s[k].b;\n    // poids très petits aux arêtes franches : jamais de garde qui assombrisse (division exacte)\n    float wk = 1.0 / (1.0 + pow(min(1000.0 * sigma2, 1e4), 0.5 * q));\n    outc += vec4(m[k].rgb * wk, wk);\n  }\n  vec3 res = outc.w > 1e-30 ? outc.rgb / outc.w : texture2D(tSrc, vUv).rgb;\n  gl_FragColor = vec4(clamp(res, 0.0, 1.0), 1.0);\n  #include <colorspace_fragment>\n}\n", To = class {
	constructor() {
		this.scene = new j.Scene(), this.cam = new j.OrthographicCamera(-1, 1, 1, -1, 0, 1), this.w = 1, this.h = 1;
		let e = () => new j.WebGLRenderTarget(1, 1, { type: j.HalfFloatType });
		this.prep = e(), this.tensor = e(), this.tmp = e();
		let t = (e, t) => new j.ShaderMaterial({
			vertexShader: bo,
			fragmentShader: e,
			uniforms: t,
			depthTest: !1,
			depthWrite: !1,
			toneMapped: !1
		});
		this.mats = {
			prep: t(xo, {
				tSrc: { value: null },
				hdr: { value: 0 },
				exposure: { value: 1 },
				dither: { value: 0 },
				levels: { value: 6 }
			}),
			tensor: t(So, {
				tSrc: { value: null },
				px: { value: new j.Vector2() }
			}),
			blur: t(Co, {
				tSrc: { value: null },
				dir: { value: new j.Vector2() }
			}),
			kuwa: t(wo, {
				tSrc: { value: null },
				tTensor: { value: null },
				px: { value: new j.Vector2() },
				radius: { value: 6 },
				q: { value: 8 }
			})
		}, this.quad = new j.Mesh(new j.PlaneGeometry(2, 2), this.mats.prep), this.quad.frustumCulled = !1, this.scene.add(this.quad);
	}
	pass(e, t, n) {
		this.quad.material = t, e.setRenderTarget(n), e.render(this.scene, this.cam);
	}
	render(e, t, n, r = null) {
		let i = r ? new j.Vector2(r.width, r.height) : e.getDrawingBufferSize(new j.Vector2());
		if (i.x !== this.w || i.y !== this.h) {
			this.w = Math.max(1, i.x), this.h = Math.max(1, i.y);
			for (let e of [
				this.prep,
				this.tensor,
				this.tmp
			]) e.setSize(this.w, this.h);
		}
		let a = e.getRenderTarget(), o = new j.Vector2(1 / this.w, 1 / this.h), s = this.mats;
		s.prep.uniforms.tSrc.value = t, s.prep.uniforms.hdr.value = +!!n.hdr, s.prep.uniforms.exposure.value = e.toneMappingExposure, s.prep.uniforms.dither.value = n.dither, s.prep.uniforms.levels.value = n.levels, n.radius <= 0 ? (this.pass(e, s.prep, r), e.setRenderTarget(a)) : (this.pass(e, s.prep, this.prep), s.tensor.uniforms.tSrc.value = this.prep.texture, s.tensor.uniforms.px.value.copy(o), this.pass(e, s.tensor, this.tensor), s.blur.uniforms.tSrc.value = this.tensor.texture, s.blur.uniforms.dir.value.set(o.x * 1.5, 0), this.pass(e, s.blur, this.tmp), s.blur.uniforms.tSrc.value = this.tmp.texture, s.blur.uniforms.dir.value.set(0, o.y * 1.5), this.pass(e, s.blur, this.tensor), s.kuwa.uniforms.tSrc.value = this.prep.texture, s.kuwa.uniforms.tTensor.value = this.tensor.texture, s.kuwa.uniforms.px.value.copy(o), s.kuwa.uniforms.radius.value = Math.max(1, Math.min(12, n.radius)), s.kuwa.uniforms.q.value = Math.max(2, Math.min(16, n.sharpness)), this.pass(e, s.kuwa, r), e.setRenderTarget(a));
	}
	dispose() {
		for (let e of [
			this.prep,
			this.tensor,
			this.tmp
		]) e.dispose();
		for (let e of Object.values(this.mats)) e.dispose();
		this.quad.geometry.dispose();
	}
}, Eo = class {
	constructor(e, t) {
		this.renderer = e, this.redraw = t, this.spec = null, this.mod = null, this.tracer = null, this.proxy = null, this.owned = {
			geos: [],
			mats: [],
			tex: []
		}, this.lastSig = NaN, this.stillSince = 0, this.active = !1, this.failed = "", this.raf = 0, this.lastFrame = 0, this.stateSig = "", this.state = {
			etat: "arret",
			echantillons: 0,
			total: 0
		}, this.envSource = null, this.onState = null, this.startedAt = 0, this.proxySig = NaN, this.paint = null, this.denoise = null, this.painted = null, this.copy = null, this.ownedTargets = [], e.domElement?.addEventListener?.("webglcontextlost", () => {
			this.spec && (this.failed = "le GPU de l'appareil a interrompu le calcul", this.active = !1, this.tracer = null, this.setState({
				etat: "indisponible",
				echantillons: 0,
				total: 0,
				raison: this.failed
			}));
		});
	}
	get enabled() {
		return this.spec !== null;
	}
	configure(e) {
		JSON.stringify(e) !== JSON.stringify(this.spec) && (this.spec = e, this.stop(), this.disposeProxy(), e ? (this.failed = "", this.lastSig = NaN, mo().then((e) => {
			this.mod = e, this.schedule();
		}, (e) => {
			this.failed = `module : ${e instanceof Error ? e.message : String(e)}`, this.setState({
				etat: "indisponible",
				echantillons: 0,
				total: 0,
				raison: this.failed
			});
		})) : (this.setState({
			etat: "arret",
			echantillons: 0,
			total: 0
		}), this.disposeTracer()));
	}
	invalidate() {
		this.lastSig = NaN, this.proxySig = NaN;
	}
	frame(e, t, n, r) {
		if (this.lastFrame = r, !this.spec || this.failed) return !1;
		let i = Do(e, t);
		if (i !== this.lastSig) return this.lastSig = i, this.stillSince = r, this.active && this.stop(), this.setState({
			etat: "attente",
			echantillons: 0,
			total: this.spec.echantillons
		}), this.schedule(), !1;
		if (!this.active) {
			if (!this.mod || r - this.stillSince < this.spec.attente) return this.schedule(), !1;
			try {
				this.start(e, t, n);
			} catch (e) {
				return this.failed = e instanceof Error ? e.message : String(e), this.setState({
					etat: "indisponible",
					echantillons: 0,
					total: 0,
					raison: this.failed
				}), !1;
			}
			if (!this.active) return !1;
		}
		let a = this.tracer, o = this.spec.echantillons, s = a.samples;
		if (a.pausePathTracing = a.samples >= o, a.renderSample(), a.samples < 1 && r - this.startedAt > 3e4) return this.failed = "le GPU de l'appareil ne prend pas en charge le lancer de rayons", this.stop(), this.setState({
			etat: "indisponible",
			echantillons: 0,
			total: 0,
			raison: this.failed
		}), n(), !1;
		let c = a.samples >= o;
		return this.spec.filtre && this.drawFiltered(n, a.samples !== s), this.setState({
			etat: c ? "fini" : "calcul",
			echantillons: Math.min(o, Math.floor(a.samples)),
			total: o
		}), (!c || a.samples < o + 1) && this.schedule(), !0;
	}
	drawFiltered(e, t) {
		let n = this.tracer, r = this.spec, i = this.renderer;
		if (n.samples < 1) {
			e();
			return;
		}
		let a = i.getRenderTarget();
		if (r.filtre === "lisse") {
			if (!this.denoise && this.mod) {
				let e = new this.mod.DenoiseMaterial();
				e.uniforms.sigma.value = 5, e.uniforms.kSigma.value = 2, e.uniforms.threshold.value = .25, this.denoise = ho(e);
			}
			let e = this.denoise;
			e.mat.uniforms.map.value = n.target.texture, i.setRenderTarget(null), i.render(e.scene, e.cam), i.setRenderTarget(a);
			return;
		}
		if (n.samples < r.echantillons) {
			e();
			return;
		}
		this.paint ??= new To();
		let o = n.target.width, s = n.target.height;
		this.painted && this.painted.width === o && this.painted.height === s || (this.painted?.dispose(), this.painted = new j.WebGLRenderTarget(o, s, {
			type: j.HalfFloatType,
			minFilter: j.LinearFilter,
			magFilter: j.LinearFilter
		}), t = !0), t && this.paint.render(i, n.target.texture, {
			radius: r.touche,
			sharpness: 8,
			dither: r.tramage,
			levels: r.niveaux,
			hdr: !0
		}, this.painted), this.copy ||= ho(new j.ShaderMaterial({
			vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
			fragmentShader: "varying vec2 vUv; uniform sampler2D map; void main() { gl_FragColor = texture2D(map, vUv); \n#include <colorspace_fragment>\n }",
			uniforms: { map: { value: null } },
			depthTest: !1,
			depthWrite: !1,
			toneMapped: !1
		})), this.copy.mat.uniforms.map.value = this.painted.texture, i.setRenderTarget(null), i.render(this.copy.scene, this.copy.cam), i.setRenderTarget(a);
	}
	schedule() {
		!this.raf && this.spec && (this.raf = requestAnimationFrame(() => {
			this.raf = 0, performance.now() - this.lastFrame > 12 && this.redraw();
		}));
	}
	start(e, t, n) {
		let r = this.mod;
		if (!this.tracer) {
			let e = new r.WebGLPathTracer(this.renderer);
			e.tiles.set(2, 2), e.minSamples = 3, e.fadeDuration = 400, e.renderDelay = 0, e.filterGlossyFactor = .5, e.textureSize.set(256, 256), this.tracer = e;
		}
		let i = this.tracer, a = this.spec;
		i.bounces = a.rebonds, i.renderToCanvas = !a.filtre;
		let o = vo(this.renderer, a.echelle, _o());
		i.renderScale = o.scale, i.tiles.set(o.tiles, o.tiles), i.rasterizeSceneCallback = () => n();
		let s = ko(e);
		if (this.proxy && s === this.proxySig) i.setCamera(t);
		else {
			this.disposeProxy();
			let n = this.buildProxy(e, r);
			if (!n) return;
			this.proxy = n, this.proxySig = s, i.setScene(n, t);
		}
		this.startedAt = performance.now(), this.active = !0;
	}
	stop() {
		this.active = !1;
	}
	setState(e) {
		let t = go(e);
		t !== this.stateSig && (this.stateSig = t, this.state = e, this.onState?.(e));
	}
	buildProxy(e, t) {
		e.updateMatrixWorld(!0);
		let n = new j.Scene();
		n.background = e.background instanceof j.Color ? e.background.clone() : null;
		let r = /* @__PURE__ */ new Map(), i = 0, a = (e, t, r) => {
			let a = new j.Mesh(e, t);
			a.matrixAutoUpdate = !1, a.matrix.copy(r), a.matrixWorld.copy(r), n.add(a), i += (e.index ? e.index.count : e.getAttribute("position").count) / 3;
		}, o = (e, t) => {
			let n = `${e.uuid}|${t ? t.getHexString() : ""}`, i = r.get(n);
			if (i) return i;
			let a = Mo(e, t);
			return a ? (a !== e && this.owned.mats.push(a), r.set(n, a), a) : null;
		}, s = new j.Matrix4(), c = new j.Color();
		return e.traverseVisible((e) => {
			if (i > 25e5) return;
			let t = e;
			if (t.isDirectionalLight || t.isPointLight || t.isSpotLight) {
				if (t.intensity <= 0) return;
				let e = t.clone();
				e.matrixAutoUpdate = !1, e.matrix.copy(t.matrixWorld), e.matrixWorld.copy(t.matrixWorld);
				let r = e;
				if (r.isDirectionalLight || e.isSpotLight) {
					let e = new j.Object3D();
					e.position.setFromMatrixPosition(t.target.matrixWorld), e.updateMatrixWorld(), r.target = e;
				}
				n.add(e);
				return;
			}
			let r = e;
			if (!r.isMesh || !r.geometry?.getAttribute("position") || r.material === void 0 || Array.isArray(r.material)) return;
			let l = r.material;
			if (l.isShaderMaterial || l.visible === !1 || l.transparent && l.opacity < .02) return;
			let u = r;
			if (u.isInstancedMesh) {
				let e = Ao(u.geometry, this.owned.geos);
				for (let t = 0; t < u.count; t++) {
					let n = null;
					u.instanceColor && (u.getColorAt(t, c), n = c.clone());
					let r = o(l, n);
					if (!r || (u.getMatrixAt(t, s), s.determinant() !== 0 && (a(e, r, new j.Matrix4().multiplyMatrices(u.matrixWorld, s)), i > 25e5))) return;
				}
				return;
			}
			let d = o(l, null);
			if (!d) return;
			let f = r.isSkinnedMesh || r.morphTargetInfluences?.length ? jo(r, this.owned.geos) : Ao(r.geometry, this.owned.geos);
			a(f, d, r.matrixWorld);
		}), i > 25e5 ? (this.failed = `scène trop lourde (${Math.round(i / 1e3)} k triangles)`, this.setState({
			etat: "indisponible",
			echantillons: 0,
			total: 0,
			raison: this.failed
		}), null) : (this.applyEnvironment(n, t), n);
	}
	applyEnvironment(e, t) {
		let n = this.envSource?.() ?? {
			kind: "aucun",
			scene: null,
			intensity: 0
		};
		if (n.scene) {
			let t = new j.WebGLCubeRenderTarget(128, { type: j.HalfFloatType }), r = new j.CubeCamera(.05, 100, t);
			r.position.set(0, 1, 0), r.update(this.renderer, n.scene), n.scene.traverse((e) => {
				let t = e;
				t.geometry?.dispose(), t.material?.dispose?.();
			}), e.environment = t.texture, e.environmentIntensity = n.intensity, this.owned.tex.push(t.texture), this.ownedTargets.push(t);
		} else {
			let r = new t.GradientEquirectTexture(32);
			r.topColor.set(16777215), r.bottomColor.set(14210252), r.update(), e.environment = r, e.environmentIntensity = n.intensity, this.owned.tex.push(r);
		}
	}
	disposeProxy() {
		if (this.proxy || this.owned.geos.length || this.owned.mats.length) {
			for (let e of this.owned.geos) e.dispose();
			for (let e of this.owned.mats) e.dispose();
			for (let e of this.owned.tex) e.dispose();
			for (let e of this.ownedTargets) e.dispose();
			this.owned = {
				geos: [],
				mats: [],
				tex: []
			}, this.ownedTargets = [], this.proxy = null, this.proxySig = NaN;
		}
	}
	disposeTracer() {
		this.tracer?.dispose(), this.tracer = null;
	}
	dispose() {
		this.paint?.dispose(), this.painted?.dispose(), this.denoise?.mat.dispose(), this.copy?.mat.dispose(), this.paint = null, this.painted = null, this.denoise = null, this.copy = null, this.raf && cancelAnimationFrame(this.raf), this.raf = 0, this.spec = null, this.disposeProxy(), this.disposeTracer();
	}
};
function Do(e, t) {
	return (ko(e) * 7 + Oo(t)) % 0xe8d4a51000;
}
function Oo(e) {
	e.updateMatrixWorld();
	let t = 0;
	for (let n of e.matrixWorld.elements) t = (t * 31 + n * 1000.123) % 0xe8d4a51000;
	for (let n of e.projectionMatrix.elements) t = (t * 31 + n * 1000.123) % 0xe8d4a51000;
	return t;
}
function ko(e) {
	let t = 0, n = (e) => {
		t = (t * 31 + e * 1000.123) % 0xe8d4a51000;
	};
	return e.traverseVisible((e) => {
		let t = e;
		if (!t.isMesh && !e.isLight) return;
		let r = e.matrixWorld.elements;
		if (n(r[0] + r[5] * 3 + r[10] * 7 + r[12] * 11 + r[13] * 13 + r[14] * 17 + r[1] * 19 + r[8] * 23), e.isLight) {
			n(e.intensity);
			return;
		}
		n(t.geometry?.id ?? 0);
		let i = t.material;
		if (i && !Array.isArray(i)) {
			if (i.isShaderMaterial) return;
			n(i.id + i.version), i.color && n(i.color.r + i.color.g * 2 + i.color.b * 3), i.emissive && n(i.emissive.r + i.emissive.g + i.emissive.b + (i.emissiveIntensity ?? 0)), n(i.opacity);
		}
		let a = t;
		a.isInstancedMesh && (n(a.count), n(a.instanceMatrix.version), a.instanceColor && n(a.instanceColor.version));
	}), t;
}
function Ao(e, t) {
	if (e.getAttribute("normal") && e.getAttribute("uv")) return e;
	let n = e.clone();
	return n.getAttribute("normal") || n.computeVertexNormals(), n.getAttribute("uv") || n.setAttribute("uv", new j.BufferAttribute(new Float32Array(n.getAttribute("position").count * 2), 2)), t.push(n), n;
}
function jo(e, t) {
	let n = e.geometry, r = n.getAttribute("position"), i = new Float32Array(r.count * 3), a = new j.Vector3(), o = e;
	o.isSkinnedMesh && o.skeleton?.update();
	for (let t = 0; t < r.count; t++) e.getVertexPosition(t, a), i[t * 3] = a.x, i[t * 3 + 1] = a.y, i[t * 3 + 2] = a.z;
	let s = new j.BufferGeometry();
	s.setAttribute("position", new j.BufferAttribute(i, 3));
	let c = n.getAttribute("uv");
	s.setAttribute("uv", c ? c.clone() : new j.BufferAttribute(new Float32Array(r.count * 2), 2));
	let l = n.getAttribute("color");
	return l && s.setAttribute("color", l.clone()), n.index && s.setIndex(n.index.clone()), s.computeVertexNormals(), t.push(s), s;
}
function Mo(e, t) {
	let n = e;
	if (n.isMeshStandardMaterial) {
		if (!t) return e;
		let r = n.clone();
		return r.color.multiply(t), r;
	}
	let r = e;
	if (!("color" in r) || !r.color) return null;
	let i = r.color.clone();
	return t && i.multiply(t), e.isMeshBasicMaterial ? new j.MeshStandardMaterial({
		color: 0,
		emissive: i,
		emissiveMap: r.map ?? null,
		emissiveIntensity: 1,
		transparent: e.transparent,
		opacity: e.opacity,
		side: e.side
	}) : new j.MeshStandardMaterial({
		color: i,
		map: r.map ?? null,
		emissive: r.emissive?.clone() ?? new j.Color(0),
		emissiveIntensity: r.emissiveIntensity ?? 1,
		roughness: .85,
		metalness: 0,
		transparent: e.transparent,
		opacity: e.opacity,
		side: e.side,
		vertexColors: e.vertexColors
	});
}
// src/addons/3d/shadows3d.ts
var No = class {
	constructor(e, t) {
		this.renderer = e, this.key = t, this.on = !1, this.sig = NaN, this.box = new j.Box3(), this.sphere = new j.Sphere(), this.dir = new j.Vector3();
	}
	get enabled() {
		return this.on;
	}
	set(e) {
		let t = this.key;
		if (!t || e === this.on) return;
		this.on = e;
		let n = this.renderer.shadowMap;
		if (n.enabled = e, n.type = j.PCFShadowMap, n.autoUpdate = !1, t.castShadow = e, e) {
			let e = _o() ? 1024 : 2048;
			t.shadow.mapSize.set(e, e), t.shadow.radius = 3, t.shadow.bias = -4e-4, t.shadow.map?.dispose(), t.shadow.map = null;
		}
		this.sig = NaN;
	}
	update(e) {
		let t = this.key;
		if (!this.on || !t) return;
		this.dir.copy(t.position).sub(t.target.position), this.dir.lengthSq() < 1e-8 && this.dir.set(.5, 1, .3), this.dir.normalize();
		let n = (ko(e) + this.dir.x * 7.1 + this.dir.y * 13.3 + this.dir.z * 17.9) % 0xe8d4a51000;
		if (n === this.sig || (this.sig = n, this.box.setFromObject(e, !1), this.box.isEmpty())) return;
		this.box.getBoundingSphere(this.sphere);
		let r = Math.max(.5, this.sphere.radius), i = this.sphere.center;
		t.target.position.copy(i), t.target.updateMatrixWorld(), t.position.copy(i).addScaledVector(this.dir, r * 2 + 1), t.updateMatrixWorld();
		let a = t.shadow.camera;
		a.left = -r, a.right = r, a.top = r, a.bottom = -r, a.near = .05, a.far = r * 4 + 2, a.updateProjectionMatrix(), t.shadow.normalBias = 2 * r / t.shadow.mapSize.x * 1.5, this.renderer.shadowMap.needsUpdate = !0;
	}
}, Po = "\nvarying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }\n", Fo = `
#include <common>
${yo}
uniform float manualTone, exposure;
#include <packing>
varying vec2 vUv;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform sampler2D tBloom;
uniform vec2 res;
uniform float near, far, ortho, time;
uniform float saturation, contrast, brightness, bw, sepia, grain, vignette, pixel, posterize;
uniform float silhouette, outline, bloom, aberration, scanlines, haze, occlusion, projScale;
uniform vec3 tint, outlineColor, sky;

float linDepth(vec2 uv) {
  float d = texture2D(tDepth, uv).x;
  if (ortho > 0.5) return near + d * (far - near);
  return perspectiveDepthToViewZ(d, near, far) * -1.0;
}
float rawDepth(vec2 uv) { return texture2D(tDepth, uv).x; }
float rand2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 uv = vUv;
  if (pixel > 1.0) {
    vec2 cell = pixel / res;
    uv = (floor(uv / cell) + 0.5) * cell;
  }
  vec3 hdr;
  if (aberration > 0.0) {
    vec2 dir = (uv - 0.5) * aberration * 0.012;
    hdr = vec3(texture2D(tColor, uv + dir).r, texture2D(tColor, uv).g, texture2D(tColor, uv - dir).b);
  } else hdr = texture2D(tColor, uv).rgb;
  if (bloom > 0.0) hdr += texture2D(tBloom, uv).rgb * bloom;

  float dRaw = rawDepth(uv);
  bool geo = dRaw < 0.99999;
  if (occlusion > 0.0 && geo) {
    // occlusion à l'écran : 12 échantillons en spirale dans un rayon de 0,5 m projeté, voisins plus proches = recoin
    float z = linDepth(uv);
    float rpx = clamp(0.5 * projScale / max(z, 0.05), 3.0, 60.0);
    float occ = 0.0;
    float ang = rand2(gl_FragCoord.xy) * 6.2831;
    for (int i = 0; i < 12; i++) {
      float t = (float(i) + 0.5) / 12.0;
      float a = ang + float(i) * 2.39996;
      vec2 o = vec2(cos(a), sin(a)) * rpx * t / res;
      float zs = linDepth(uv + o);
      float dz = z - zs;
      occ += clamp(dz / 0.5, 0.0, 1.0) * (1.0 - smoothstep(0.3, 1.2, dz));
    }
    hdr *= 1.0 - occlusion * clamp(occ / 12.0 * 1.6, 0.0, 0.85);
  }
  if (silhouette > 0.0) {
    // aplats : sombres de près, fondus vers le ciel au loin ; le ciel garde sa lumière
    vec3 skyLin = sky;
    if (geo) {
      float z = linDepth(uv);
      float h = 1.0 - exp(-z * haze);
      vec3 sil = mix(vec3(0.006), skyLin * 0.8, clamp(h * h * 1.6, 0.0, 0.9));
      hdr = mix(hdr, sil, silhouette);
    } else {
      float glow = 1.0 - length(vUv - vec2(0.5, 0.62)) * 0.9;
      hdr = mix(hdr, skyLin * (0.75 + 0.45 * glow), silhouette);
    }
  }

  gl_FragColor = vec4(hdr, 1.0);
  // vers une cible intermédiaire (peinture, tramage), three n'applique pas son tone mapping : même courbe à la main
  if (manualTone > 0.5) gl_FragColor.rgb = acesTone(gl_FragColor.rgb, exposure);
  else {
  #include <tonemapping_fragment>
  }
  vec3 c = gl_FragColor.rgb;

  if (outline > 0.0) {
    vec2 px = max(pixel, 1.0) / res;
    float z = linDepth(uv);
    float e = 0.0;
    float zr = linDepth(uv + vec2(px.x, 0.0)), zl = linDepth(uv - vec2(px.x, 0.0));
    float zu = linDepth(uv + vec2(0.0, px.y)), zd = linDepth(uv - vec2(0.0, px.y));
    float m = min(min(zr, zl), min(zu, zd));
    if (geo || m < far * 0.99) e = clamp((max(max(zr, zl), max(zu, zd)) - m) / max(m, 0.05) * 6.0 - 0.25, 0.0, 1.0);
    c = mix(c, outlineColor, e * outline);
  }

  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, saturation);
  c = mix(c, vec3(l), bw);
  vec3 sep = vec3(dot(c, vec3(0.393, 0.769, 0.189)), dot(c, vec3(0.349, 0.686, 0.168)), dot(c, vec3(0.272, 0.534, 0.131)));
  c = mix(c, sep, sepia);
  c *= tint;
  c *= brightness;
  c = (c - 0.5) * contrast + 0.5;
  if (posterize > 1.0) c = floor(c * posterize + 0.5) / posterize;
  if (scanlines > 0.0) c *= 1.0 - scanlines * 0.35 * (0.5 + 0.5 * sin(gl_FragCoord.y * 3.14159));
  if (vignette > 0.0) {
    float v = smoothstep(0.85, 0.2, length(vUv - 0.5) * 1.25);
    c *= mix(1.0, v, vignette);
  }
  if (grain > 0.0) c += (rand2(gl_FragCoord.xy + fract(time) * 117.0) - 0.5) * grain * 0.35;
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
  #include <colorspace_fragment>
}
`, Io = "\nvarying vec2 vUv;\nuniform sampler2D tSrc;\nuniform vec2 dir;\nuniform float threshold;\nuniform float first;\nvec3 pick(vec2 uv) {\n  vec3 c = texture2D(tSrc, uv).rgb;\n  if (first > 0.5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(threshold, threshold + 0.35, l); }\n  return c;\n}\nvoid main() {\n  vec3 s = pick(vUv) * 0.227;\n  s += (pick(vUv + dir * 1.385) + pick(vUv - dir * 1.385)) * 0.316;\n  s += (pick(vUv + dir * 3.231) + pick(vUv - dir * 3.231)) * 0.070;\n  gl_FragColor = vec4(s, 1.0);\n}\n", Lo = class {
	constructor() {
		this.scene = new j.Scene(), this.cam = new j.OrthographicCamera(-1, 1, 1, -1, 0, 1), this.grade = null, this.w = 1, this.h = 1, this.paint = null, this.ldr = null;
		let e = new j.DepthTexture(1, 1);
		e.type = j.UnsignedIntType, this.target = new j.WebGLRenderTarget(1, 1, {
			type: j.HalfFloatType,
			depthTexture: e,
			samples: 4
		}), this.bloomA = new j.WebGLRenderTarget(1, 1, { type: j.HalfFloatType }), this.bloomB = new j.WebGLRenderTarget(1, 1, { type: j.HalfFloatType }), this.mat = new j.ShaderMaterial({
			vertexShader: Po,
			fragmentShader: Fo,
			depthTest: !1,
			depthWrite: !1,
			uniforms: {
				tColor: { value: this.target.texture },
				tDepth: { value: e },
				tBloom: { value: this.bloomA.texture },
				res: { value: new j.Vector2(1, 1) },
				near: { value: .1 },
				far: { value: 100 },
				ortho: { value: 0 },
				time: { value: 0 },
				saturation: { value: 1 },
				contrast: { value: 1 },
				brightness: { value: 1 },
				bw: { value: 0 },
				sepia: { value: 0 },
				grain: { value: 0 },
				vignette: { value: 0 },
				pixel: { value: 0 },
				posterize: { value: 0 },
				silhouette: { value: 0 },
				outline: { value: 0 },
				bloom: { value: 0 },
				aberration: { value: 0 },
				scanlines: { value: 0 },
				haze: { value: .05 },
				manualTone: { value: 0 },
				occlusion: { value: 0 },
				projScale: { value: 500 },
				exposure: { value: 1 },
				tint: { value: new j.Color(1, 1, 1) },
				outlineColor: { value: new j.Color(0, 0, 0) },
				sky: { value: new j.Color(1, 1, 1) }
			}
		}), this.blur = new j.ShaderMaterial({
			vertexShader: Po,
			fragmentShader: Io,
			depthTest: !1,
			depthWrite: !1,
			toneMapped: !1,
			uniforms: {
				tSrc: { value: null },
				dir: { value: new j.Vector2() },
				threshold: { value: .75 },
				first: { value: 0 }
			}
		}), this.quad = new j.Mesh(new j.PlaneGeometry(2, 2), this.mat), this.quad.frustumCulled = !1, this.scene.add(this.quad);
	}
	get enabled() {
		return this.grade !== null;
	}
	set(e, t, n) {
		if (this.grade = e, !e) return;
		let r = this.mat.uniforms;
		r.saturation.value = e.saturation, r.contrast.value = e.contrast, r.brightness.value = e.brightness, r.bw.value = e.bw, r.sepia.value = e.sepia, r.grain.value = e.grain, r.vignette.value = e.vignette, r.pixel.value = e.pixel, r.posterize.value = e.dither > 0 ? 0 : e.posterize, r.silhouette.value = e.silhouette, r.outline.value = e.outline, r.bloom.value = e.bloom, r.aberration.value = e.aberration, r.scanlines.value = e.scanlines, r.occlusion.value = e.occlusion, r.tint.value.set(e.tint || "#ffffff"), r.outlineColor.value.set(e.outlineColor).convertSRGBToLinear(), r.sky.value.set(t || "#d9d7cf"), r.haze.value = .004 + n * .02, this.blur.uniforms.threshold.value = e.bloomThreshold;
	}
	setSize(e, t) {
		this.w = Math.max(1, Math.floor(e)), this.h = Math.max(1, Math.floor(t)), this.target.setSize(this.w, this.h);
		let n = Math.max(1, Math.floor(this.w / 4)), r = Math.max(1, Math.floor(this.h / 4));
		this.bloomA.setSize(n, r), this.bloomB.setSize(n, r), this.mat.uniforms.res.value.set(this.w, this.h);
	}
	render(e, t, n, r) {
		let i = this.grade, a = e.getDrawingBufferSize(new j.Vector2());
		(a.x !== this.w || a.y !== this.h) && this.setSize(a.x, a.y);
		let o = e.getRenderTarget();
		if (e.setRenderTarget(this.target), e.render(t, n), i.bloom > 0) {
			let t = this.blur.uniforms;
			this.quad.material = this.blur;
			let n = (n, r, i, a, o) => {
				t.tSrc.value = n, t.dir.value.set(i / r.width, a / r.height), t.first.value = o, e.setRenderTarget(r), e.render(this.scene, this.cam);
			};
			n(this.target.texture, this.bloomA, 1.5, 0, 1), n(this.bloomA.texture, this.bloomB, 0, 1.5, 0), n(this.bloomB.texture, this.bloomA, 2.5, 0, 0), n(this.bloomA.texture, this.bloomB, 0, 2.5, 0), n(this.bloomB.texture, this.bloomA, 0, 0, 0), this.quad.material = this.mat;
		}
		let s = this.mat.uniforms, c = n;
		s.near.value = c.near ?? .1, s.far.value = c.far ?? 100, s.ortho.value = +!!c.isOrthographicCamera, s.projScale.value = c.isPerspectiveCamera ? this.h / (2 * Math.tan(j.MathUtils.degToRad(c.fov) / 2)) : this.h * (c.zoom ?? 1) / Math.max(1e-6, c.top - c.bottom), s.time.value = r, i.paint > 0 || i.dither > 0 ? (this.ldr ||= new j.WebGLRenderTarget(this.w, this.h, { type: j.HalfFloatType }), (this.ldr.width !== this.w || this.ldr.height !== this.h) && this.ldr.setSize(this.w, this.h), s.manualTone.value = 1, s.exposure.value = e.toneMappingExposure, e.setRenderTarget(this.ldr), e.render(this.scene, this.cam), s.manualTone.value = 0, this.paint ??= new To(), e.setRenderTarget(o), this.paint.render(e, this.ldr.texture, {
			radius: i.paint,
			sharpness: 8,
			dither: i.dither,
			levels: i.posterize > 1 ? i.posterize : 6,
			hdr: !1
		}, o)) : (e.setRenderTarget(o), e.render(this.scene, this.cam));
	}
	dispose() {
		this.paint?.dispose(), this.ldr?.dispose(), this.target.depthTexture?.dispose(), this.target.dispose(), this.bloomA.dispose(), this.bloomB.dispose(), this.mat.dispose(), this.blur.dispose(), this.quad.geometry.dispose();
	}
}, Ro = [
	"dissolution",
	"desintegration",
	"vent",
	"onde",
	"assemblage",
	"pointillisme",
	"pinceau",
	"scan"
], zo = {
	dissolution: 1,
	desintegration: 2,
	vent: 3,
	onde: 4,
	assemblage: 5,
	pointillisme: 6,
	pinceau: 7,
	scan: 8
}, Bo = {
	désintégration: "desintegration",
	explosion: "desintegration",
	"onde de choc": "onde",
	points: "pointillisme",
	"scan laser": "scan"
}, Vo = (e, t, n, r) => {
	let i = typeof e == "string" && e.trim() !== "" ? Number(e) : e;
	return typeof i == "number" && Number.isFinite(i) ? Math.min(n, Math.max(t, i)) : r;
};
function Ho(e) {
	let t = e;
	if (typeof t == "string") {
		let e = t.trim();
		if (!e) return null;
		if (e.startsWith("{")) try {
			t = JSON.parse(e);
		} catch {
			return null;
		}
		else t = { effet: e };
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = t, r = typeof n.effet == "string" ? n.effet.trim().toLowerCase() : "", i = Ro.includes(r) ? r : Bo[r];
	if (!i) return null;
	let a = n.origine, o = Array.isArray(a) && a.length >= 3 && a.slice(0, 3).every((e) => typeof e == "number" && Number.isFinite(e)) ? [
		a[0],
		a[1],
		a[2]
	] : null, s = n.lecture === "aller-retour" || n.lecture === "boucle" || n.lecture === "fixe" ? n.lecture : i === "vent" ? "fixe" : "aller-retour";
	return {
		effet: i,
		t: Vo(n.t, 0, 1, 0),
		intensite: Vo(n.intensite, 0, 2, 1),
		origine: o,
		lecture: s,
		duree: Vo(n.duree, .2, 60, 3)
	};
}
var Uo = "\nfloat sfxH11(float n){ return fract(sin(n*12.9898)*43758.5453); }\nvec3 sfxH31(float n){ return fract(sin(vec3(n,n+1.7,n+3.1)*vec3(12.9898,78.233,37.719))*43758.5453); }\nfloat sfxNoise(vec3 p){\n  vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);\n  float n=i.x+i.y*57.0+i.z*113.0;\n  return mix(mix(mix(sfxH11(n),sfxH11(n+1.0),f.x),mix(sfxH11(n+57.0),sfxH11(n+58.0),f.x),f.y),\n             mix(mix(sfxH11(n+113.0),sfxH11(n+114.0),f.x),mix(sfxH11(n+170.0),sfxH11(n+171.0),f.x),f.y),f.z);\n}\nvec3 sfxNoise3(vec3 p){ return vec3(sfxNoise(p),sfxNoise(p+vec3(31.4,7.1,-5.3)),sfxNoise(p+vec3(-9.2,17.7,23.9)))*2.0-1.0; }\nvec4 sfxQuatFromTo(vec3 a, vec3 b){\n  vec3 c=cross(a,b); float d=dot(a,b);\n  if(d < -0.9999) return vec4(0.0,0.0,1.0,0.0);\n  return normalize(vec4(c, 1.0+d));\n}\nvoid sfxApply(inout vec3 p, inout vec3 sc, inout vec4 q, inout vec4 c, int idx,\n              float t, float k, float time, int fx, vec3 o, vec3 mn, vec3 mx){\n  if(fx==0) return;\n  vec3 C=(mn+mx)*0.5; float S=max(length(mx-mn),1e-3);\n  float H=clamp((p.y-mn.y)/max(mx.y-mn.y,1e-4),0.0,1.0);\n  float r=sfxH11(float(idx)*0.618+0.37);\n  vec3 P=(p-C)/S;\n  if(fx==1){\n    float n=sfxNoise(P*7.0)*0.6+sfxNoise(P*19.0)*0.4;\n    float d=((1.0-H)*0.72+n*0.28)-(t*1.25-0.12);\n    if(d<0.0){\n      float e=clamp(1.0+d/0.18,0.0,1.0);\n      if(e<=0.0){ c.a=0.0; sc*=0.0; return; }\n      p+=vec3(0.0,-d*S*0.9*k,0.0)+sfxNoise3(P*5.0+time*0.6)*S*0.05*(1.0-e)*k;\n      sc=vec3(S*0.0022);\n      c.rgb=mix(vec3(1.0,0.35,0.08),vec3(1.0,0.85,0.4),e)*1.6;\n      c.a=e*e;\n    } else {\n      float g=1.0-smoothstep(0.0,0.05,d);\n      c.rgb+=vec3(1.0,0.45,0.12)*g*1.8*k;\n      sc*=mix(1.0,0.55,g);\n    }\n  } else if(fx==2){\n    float l=clamp((t-(clamp(length(p-o)/S,0.0,1.0)*0.55+r*0.12))/0.38,0.0,1.0);\n    vec3 dir=normalize(p-o+vec3(1e-4));\n    p+=(dir*S*0.7*k+sfxNoise3(P*4.0+r)*S*0.35*k)*l+vec3(0.0,-1.0,0.0)*S*0.9*l*l*k;\n    sc*=1.0-l*0.8;\n    c.rgb=mix(c.rgb,vec3(1.0,0.55,0.25),sin(l*3.14159)*0.7);\n    c.a*=1.0-smoothstep(0.65,1.0,l);\n  } else if(fx==3){\n    float amp=k*S*0.07*H*H;\n    float w=sfxNoise(P*2.2+vec3(time*0.9,0.0,time*0.3));\n    float fl=sfxNoise(P*9.0+vec3(0.0,time*2.6,0.0))-0.5;\n    p+=vec3(1.0,0.0,0.35)*amp*(w*1.6-0.3)+vec3(-0.35,0.25,1.0)*amp*fl*0.8;\n  } else if(fx==4){\n    float d=length(p-o);\n    float b=exp(-pow((d-t*1.3*S)/(S*0.045),2.0))*(1.0-t);\n    vec3 dir=normalize(p-o+vec3(1e-4));\n    p+=dir*b*S*0.035*k+vec3(0.0,1.0,0.0)*b*S*0.05*k;\n    c.rgb+=vec3(0.45,0.85,1.0)*b*1.6*k;\n    sc*=1.0+b*0.6*k;\n  } else if(fx==5){\n    float l=clamp((t-(H*0.5+r*0.2))/0.3,0.0,1.0); l=l*l*(3.0-2.0*l);\n    vec3 s=C+normalize(sfxH31(float(idx)*1.31)-0.5)*S*(0.9+r*0.6);\n    p=mix(s,p,l)+vec3(0.0,sin(l*3.14159)*S*0.18*k,0.0);\n    sc*=mix(0.35,1.0,l);\n    c.rgb=mix(vec3(0.55,0.75,1.0),c.rgb,smoothstep(0.6,1.0,l));\n    c.a*=mix(0.6,1.0,l);\n  } else if(fx==6){\n    if(r>mix(1.0,0.22,t)){ c.a=0.0; sc*=0.0; return; }\n    sc=mix(sc,vec3(S*0.0018*(0.6+k)),t);\n    vec3 post=floor(c.rgb*4.0+0.5)/4.0;\n    float l=dot(post,vec3(0.299,0.587,0.114));\n    c.rgb=mix(c.rgb,clamp(mix(vec3(l),post,1.6),0.0,1.0),t);\n    c.a=mix(c.a,1.0,t);\n  } else if(fx==7){\n    if(r>mix(1.0,0.4,t)){ c.a=0.0; sc*=0.0; return; }\n    vec3 flow=normalize(sfxNoise3(P*2.5)+vec3(0.0,0.6,0.0));\n    float m=(sc.x+sc.y+sc.z)/3.0;\n    vec3 brush=vec3(max(m*5.0,S*0.012)*(0.6+k),max(m*1.2,S*0.003),max(m*0.6,S*0.0015));\n    sc=mix(sc,brush,t);\n    q=normalize(mix(q,sfxQuatFromTo(vec3(1.0,0.0,0.0),flow),t));\n    c.rgb=mix(c.rgb,pow(c.rgb,vec3(0.8))*1.08,t);\n    c.a=mix(c.a,1.0,t);\n  } else if(fx==8){\n    float d=(p.y-mix(mn.y-0.04*S,mx.y+0.04*S,t))/S;\n    float b=exp(-pow(d/0.012,2.0));\n    if(d>0.0){ c.rgb=vec3(0.25,0.9,1.0)*0.55; c.a*=0.22*k; sc*=0.35; }\n    p.x+=b*(r-0.5)*S*0.01*k;\n    c.rgb+=vec3(0.4,1.0,1.0)*b*2.5;\n    sc*=1.0+b*0.5;\n  }\n}";
function Wo(e, t, n) {
	let r = n.get(e);
	if (r) return r;
	if (!t?.Dyno || !t.dynoBlock || typeof e.updateGenerator != "function") return null;
	let i = {
		t: t.dynoFloat(0),
		k: t.dynoFloat(1),
		time: t.dynoFloat(0),
		fx: t.dynoInt(0),
		o: t.dynoVec3(new j.Vector3()),
		mn: t.dynoVec3(new j.Vector3()),
		mx: t.dynoVec3(new j.Vector3(1, 1, 1))
	}, a = new t.Dyno({
		inTypes: {
			gsplat: t.Gsplat,
			t: "float",
			k: "float",
			time: "float",
			fx: "int",
			o: "vec3",
			mn: "vec3",
			mx: "vec3"
		},
		outTypes: { gsplat: t.Gsplat },
		globals: () => [Uo],
		statements: ({ inputs: e, outputs: n }) => t.unindentLines(`
        ${n.gsplat} = ${e.gsplat};
        sfxApply(${n.gsplat}.center, ${n.gsplat}.scales, ${n.gsplat}.quaternion, ${n.gsplat}.rgba, ${n.gsplat}.index,
                 ${e.t}, ${e.k}, ${e.time}, ${e.fx}, ${e.o}, ${e.mn}, ${e.mx});
      `)
	});
	return e.worldModifier = t.dynoBlock({ gsplat: t.Gsplat }, { gsplat: t.Gsplat }, ({ gsplat: e }) => ({ gsplat: a.apply({
		gsplat: e,
		t: i.t,
		k: i.k,
		time: i.time,
		fx: i.fx,
		o: i.o,
		mn: i.mn,
		mx: i.mx
	}).gsplat })), e.updateGenerator(), n.set(e, i), i;
}
var Go = class {
	constructor(e) {
		this.dyno = e, this.cfg = null, this.t = 0, this.dir = 1, this.hold = 0, this.last = -1, this.sig = "", this.uniforms = /* @__PURE__ */ new WeakMap(), this.fitted = /* @__PURE__ */ new Set();
	}
	set(e) {
		let t = e ? `${e.effet}|${e.lecture}|${e.lecture === "fixe" ? e.t : ""}` : "", n = t !== this.sig;
		this.cfg = e, this.sig = t, e && (n || e.lecture === "fixe") && (this.t = e.t, this.dir = 1, this.hold = 0);
	}
	get animating() {
		return !!this.cfg && (this.cfg.lecture !== "fixe" || this.cfg.effet === "vent");
	}
	step(e, t, n) {
		let r = this.last >= 0 ? Math.min(.1, Math.max(0, (n - this.last) / 1e3)) : 0;
		this.last = n;
		let i = this.cfg;
		i && i.lecture !== "fixe" && this.advance(i, r), e && e.traverse((e) => {
			if (!e.userData?.splat) return;
			let r = e;
			if (!i && !this.fitted.has(r)) return;
			let a = Wo(r, this.dyno(), this.uniforms);
			a && (this.fitted.add(r), this.write(a, i, t, n), r.updateVersion?.(), i || this.fitted.delete(r));
		});
	}
	advance(e, t) {
		let n = t / e.duree;
		e.lecture === "boucle" ? (this.t += n, this.t > 1 && --this.t) : this.hold > 0 ? this.hold -= t : (this.t += n * this.dir, (this.dir > 0 && this.t >= 1 || this.dir < 0 && this.t <= 0) && (this.t = Math.min(1, Math.max(0, this.t)), this.dir *= -1, this.hold = Math.min(1, e.duree * .25)));
	}
	write(e, t, n, r) {
		e.fx.value = t ? zo[t.effet] : 0, e.t.value = this.t, e.k.value = t?.intensite ?? 1, e.time.value = r / 1e3, n.isEmpty() || (e.mn.value.copy(n.min), e.mx.value.copy(n.max), t?.origine ? e.o.value.set(t.origine[0], t.origine[1], t.origine[2]) : (n.getCenter(e.o.value), t?.effet !== "desintegration" && (e.o.value.y = n.min.y)));
	}
	clear() {
		this.fitted.clear(), this.uniforms = /* @__PURE__ */ new WeakMap();
	}
}, Ko = {
	parse: Ho,
	FX_ID: zo
}, qo = class {
	constructor(e) {
		this.controls = null, this.unbindWheelRelay = null, this.content = null, this.loader = new Ie(), this.nodes = new qr(), this.monde = new co(), this.splatFx = new Go(() => Rt.dynoModule()), this.mondeData = null, this.grade = new Lo(), this.lightsSaved = null, this.loadToken = 0, this.blobUrl = null, this.bbox = new j.Box3(), this.target = new j.Vector3(), this._ready = !1, this._loading = !1, this.lastError = null, this.raycaster = new j.Raycaster(), this.pointerNdc = new j.Vector2(), this.highlighted = null, this.prevEmissive = new j.Color(), this.prevEmissiveIntensity = 0, this.lastCssW = 1, this.fitPose = null, this.lastCssH = 1, this.damping = .08, this.postFrame = {
			time: 0,
			timeDelta: 1 / 60,
			frame: 0,
			mouse: [
				0,
				0,
				0,
				0
			],
			params: [
				0,
				0,
				0,
				0
			],
			near: .1,
			far: 100
		}, this.lookGoal = null, this.lookT = 0, this.eye = new Vn(), this.eyeCtx = () => ({
			activeCam: this.activeCam,
			controls: this.controls,
			contour: this.mondeData?.contour ?? null,
			entry: this.eyeEntry(),
			center: this.bbox.isEmpty() ? new j.Vector3() : this.bbox.getCenter(new j.Vector3())
		}), this.xrMode = !1, this.xrSaved = null, this.raster = () => {
			this.grade.enabled && !this.postFx.isEnabled ? this.grade.render(this.renderer, this.scene, this.activeCam, performance.now() / 1e3) : this.postFx.isEnabled ? this.postFx.render(this.scene, this.activeCam, this.postFrame) : this.renderer.render(this.scene, this.activeCam);
		}, this.dragPlaneY = 0, this.dragNdc = new j.Vector2(), this.asTuneCtx = () => this, this.asViewCtx = () => this, this.asOpsCtx = () => this, this.monde.onAsync = () => {
			this._ready && (this.content && Er.updateBBox(this), this.render());
		};
		let t = qn(e);
		this.scene = t.scene, this.renderer = t.renderer, this.canvas = t.canvas, this.perspCam = t.perspCam, this.orthoCam = t.orthoCam, this.activeCam = t.activeCam, this.root = t.root, this.lights = t.lights, this.dprMax = t.dprMax, this.mode = t.mode, this.fov = t.fov, this.fitEnabled = t.fitEnabled, this.limits = t.limits, this.postFx = new Gr(this.renderer), this.photo = new Eo(this.renderer, () => this.render()), this.castShadows = new No(this.renderer, this.lights[1]), this.photo.envSource = () => this.monde.photoEnv(this.mondeData), this.applyCameraMode(this.mode), t.autoRotate && this.setAutoRotate(!0), this.canvas, this.perspCam, this.orthoCam, this.root, this.content, this.lights, this.loader, this.loadToken, this.blobUrl, this.dprMax, this.fov, this.fitEnabled, this.limits, this.bbox, this.target, this.raycaster, this.pointerNdc, this.highlighted, this.prevEmissive, this.prevEmissiveIntensity, this.unbindWheelRelay;
	}
	get ready() {
		return this._ready;
	}
	get loading() {
		return this._loading;
	}
	get error() {
		return this.lastError;
	}
	get isLost() {
		return this.renderer.getContext()?.isContextLost?.() ?? !1;
	}
	get hasPostFx() {
		return this.postFx.isEnabled;
	}
	setDprMax(e) {
		ri.setDprMax(this.asTuneCtx(), e);
	}
	setExposure(e) {
		ri.setExposure(this.asTuneCtx(), e);
	}
	setFov(e) {
		ri.setFov(this.asTuneCtx(), e);
	}
	setFit(e) {
		ri.setFit(this.asTuneCtx(), e);
	}
	setAutoRotate(e) {
		ri.setAutoRotate(this.asTuneCtx(), e);
	}
	setDamping(e) {
		this.damping = Number.isFinite(e) ? Math.max(0, e) : .08, ri.setDamping(this.asTuneCtx(), this.damping);
	}
	stopMotion() {
		ri.setAutoRotate(this.asTuneCtx(), !1), ri.stopMotion(this.asTuneCtx());
	}
	setOrbitLimits(e) {
		this.isEye ? this.limits = {
			...this.limits,
			...Object.fromEntries(Object.entries(e).filter(([, e]) => e != null && Number.isFinite(e)))
		} : ri.setOrbitLimits(this.asTuneCtx(), e);
	}
	setLookAt(e, t, n, r = !1) {
		if (!this.controls) return;
		let i = new j.Vector3(e, t, n);
		if (r) {
			let e = i.clone().sub(this.controls.target);
			this.controls.target.add(e), this.activeCam.position.add(e), this.lookGoal = null, this.controls.update();
		} else this.lookGoal = i;
	}
	stepLook(e) {
		let t = this.lookT ? Math.min(.1, (e - this.lookT) / 1e3) : .016;
		if (this.lookT = e, !this.lookGoal || !this.controls) return;
		let n = this.lookGoal.clone().sub(this.controls.target);
		n.lengthSq() < 1e-6 ? this.lookGoal = null : (n.multiplyScalar(1 - Math.exp(-t * 6)), this.controls.target.add(n), this.activeCam.position.add(n));
	}
	setOrbitSpherical(e, t, n) {
		ri.setOrbitSpherical(this.asTuneCtx(), e, t, n);
	}
	applyCameraMode(e) {
		let t = this.mode;
		oi.applyCameraMode(this.asViewCtx(), e), ri.setDamping(this.asTuneCtx(), this.damping), this.perspCam.fov = e === M.Eye ? Math.max(this.fov, 68) : this.fov, this.perspCam.updateProjectionMatrix(), e === M.Eye && this._ready ? this.eye.enter(this.eyeCtx()) : t === M.Eye && e !== t && this._ready && this.fitToContent();
	}
	selectionScreen() {
		if (!this.mondeData) return null;
		let e = this.monde.selectionPoint();
		if (!e) return null;
		let t = new j.Vector3(e[0], e[1], e[2]).project(this.activeCam);
		return t.z > 1 || t.z < -1 ? null : {
			x: (t.x + 1) / 2 * this.lastCssW,
			y: (1 - t.y) / 2 * this.lastCssH
		};
	}
	eyeEntry() {
		let e = this.mondeData;
		if (!e) return null;
		let t = Object.keys(e.openings).find((e) => /^porte/.test(e));
		if (!t) return null;
		let n = e.openings[t], r = e.edges.find((e) => e.bord === n.bord);
		if (!r) return null;
		let i = n.at * e.unit - r.L / 2;
		return {
			x: r.m[0] + r.l[0] * i,
			z: r.m[1] + r.l[1] * i,
			nx: r.n[0],
			nz: r.n[1]
		};
	}
	get isEye() {
		return this.mode === M.Eye;
	}
	setEyeHeight(e) {
		Number.isFinite(e) && e > .3 && e < 3 && (this.eye.height = e);
	}
	eyeGoAt(e, t) {
		if (!this.isEye) return !1;
		this.dragNdc.set(e * 2 - 1, -(t * 2 - 1)), this.raycaster.setFromCamera(this.dragNdc, this.activeCam);
		let n = this.raycaster.ray;
		if (n.direction.y > -.001) return !1;
		let r = -n.origin.y / n.direction.y;
		return this.eye.goTo(this.eyeCtx(), n.origin.x + n.direction.x * r, n.origin.z + n.direction.z * r), !0;
	}
	eyeStep(e) {
		this.isEye && this.eye.step(this.eyeCtx(), e);
	}
	eyeTurn(e) {
		this.isEye && this.eye.turn(this.eyeCtx(), e);
	}
	resize(e, t) {
		if (this.lastCssW = e, this.lastCssH = t, this.xrMode && this.renderer.xr.isPresenting) return;
		if (this.xrMode) {
			this.renderer.setSize(e, t, !1);
			let n = this.activeCam;
			n.isPerspectiveCamera && t > 0 && (n.aspect = e / t, n.updateProjectionMatrix());
			return;
		}
		oi.resize(this.asViewCtx(), e, t);
		let n = this.fitPose;
		n && !this.isEye && this.fitEnabled && this.activeCam.position.distanceToSquared(n.pos) < 1e-10 && Math.abs(Math.min(1, this.perspCam.aspect) - Math.min(1, n.aspect)) > .001 && this.fitToContent();
		let r = Math.min(typeof window < "u" && window.devicePixelRatio || 1, this.dprMax);
		this.postFx.resize(e * r, t * r);
	}
	async load(e) {
		this.nodes.dispose(), await Nr.runLoad(this.asOpsCtx(), e), this.mondeData && this.content && this.mountMonde(this.mondeData, !0), this.nodes.attach(this.content);
	}
	stageMonde(e) {
		this.mondeData = e;
	}
	setMonde(e, t = !0) {
		return this.mondeData = e, !this._ready || !this.content ? !1 : (e ? this.mountMonde(e, t) : (this.monde.clear(), this.monde.group.removeFromParent(), this.monde.applySky(this.scene, null), this.photo.configure(null), this.grade.set(null, "", 0), this.applyLumiere(null)), this.nodes.attach(this.content), !0);
	}
	mountMonde(e, t) {
		let n = this.monde.group.parent !== this.content;
		try {
			this.monde.set(e, performance.now());
		} catch (t) {
			e.issues.push({
				path: "",
				message: `rendu 3D : ${t instanceof Error ? t.message : String(t)}`
			}), this.monde.clear();
		}
		this.monde.group.parent !== this.content && this.content.add(this.monde.group), this.monde.applySky(this.scene, e, this.renderer), this.photo.configure(e.look === "toon" ? null : e.photo), this.grade.set(e.grade, e.ciel, e.brume), this.applyLumiere(e.lumiere), this.photo.invalidate(), Er.updateBBox(this), t && this.fitEnabled && (n || this.needsRefit()) && this.fitToContent();
	}
	needsRefit() {
		return !this.isEye && In.refitNeeded(this.fitPose, this.activeCam.position, this.bbox);
	}
	applyLumiere(e) {
		let [t, n, r] = this.lights;
		if (!t || !n) return;
		if (!e) {
			this.lightsSaved &&= (this.lights.forEach((e, t) => {
				let n = this.lightsSaved[t];
				n && (e.intensity = n.i, e.color.copy(n.c), e.position.copy(n.p), e instanceof j.DirectionalLight && e.position.add(e.target.position));
			}), null);
			return;
		}
		this.lightsSaved ??= this.lights.map((e) => ({
			i: e.intensity,
			c: e.color.clone(),
			p: e instanceof j.DirectionalLight ? e.position.clone().sub(e.target.position) : e.position.clone()
		})), t.intensity = e.ambiante, t.color.set(e.couleurAmbiante), n.intensity = e.intensite, n.color.set(e.couleur);
		let i = j.MathUtils.degToRad(e.hauteur), a = j.MathUtils.degToRad(e.azimut);
		n.position.set(Math.cos(i) * Math.sin(a) * 8, Math.sin(i) * 8, Math.cos(i) * Math.cos(a) * 8).add(n.target.position), r && (r.intensity = e.intensite * .25);
	}
	applyNodes(e, t = !0) {
		if (!this._ready) return !1;
		let n = performance.now(), r = this.mondeData ? this.monde.guardNodes(e) : e, i = this.mondeData ? this.monde.applyNodes(r, n) : !1;
		return this.nodes.apply(r, n, t) || i;
	}
	fitToContent() {
		this.isEye ? this.eye.enter(this.eyeCtx()) : (Nr.fitToContent(this.asOpsCtx()), this.fitPose = this.bbox.isEmpty() ? null : {
			aspect: this.perspCam.aspect,
			pos: this.activeCam.position.clone(),
			size: this.bbox.getSize(new j.Vector3())
		});
	}
	setPostConfig(e) {
		this.postFx.setConfig(e), e && this.lastCssW > 0 && this.resize(this.lastCssW, this.lastCssH);
	}
	setPostElementResolver(e) {
		this.postFx.setElementResolver(e);
	}
	setPostFrame(e) {
		Object.assign(this.postFrame, e);
		let t = this.activeCam;
		"near" in t && "far" in t && (this.postFrame.near = t.near, this.postFrame.far = t.far);
	}
	render() {
		if (this.xrMode) return;
		let e = performance.now();
		this.stepFrame(e), this.photo.enabled && this.photo.frame(this.scene, this.activeCam, this.raster, e) || this.raster();
	}
	setSplatFx(e) {
		this.splatFx.set(e), this._ready && this.render();
	}
	stepFrame(e) {
		this.splatFx.step(this.content, this.bbox, e), this.mondeData && this.monde.step(e), this.nodes.step(e), this.mondeData && this.monde.follow(), this.stepLook(e), this.isEye && this.eye.tick(this.eyeCtx(), e), this.xrMode || this.controls?.update(), this.mondeData && this.monde.texAdapt.scan(this.monde.group, this.activeCam, this.lastCssH * this.renderer.getPixelRatio(), e), this.castShadows.set(!!this.mondeData?.castShadows), this.castShadows.enabled && this.castShadows.update(this.monde.group);
	}
	get isXr() {
		return this.xrMode;
	}
	get camera() {
		return this.activeCam;
	}
	bounds() {
		if (this.bbox.isEmpty()) return null;
		let e = this.bbox.getCenter(new j.Vector3()), { min: t, max: n } = this.bbox;
		return {
			center: [
				e.x,
				e.y,
				e.z
			],
			min: [
				t.x,
				t.y,
				t.z
			],
			max: [
				n.x,
				n.y,
				n.z
			]
		};
	}
	xrBegin() {
		if (this.xrMode) return;
		let e = this.activeCam;
		this.xrSaved = {
			pos: e.position.clone(),
			quat: e.quaternion.clone(),
			scale: e.scale.clone(),
			fov: e.fov ?? 0,
			zoom: e.zoom ?? 1,
			controls: this.controls?.enabled ?? !1
		}, this.controls && (this.controls.enabled = !1), this.xrMode = !0;
	}
	xrEnd() {
		if (!this.xrMode) return;
		this.xrMode = !1;
		let e = this.xrSaved;
		this.xrSaved = null;
		let t = this.activeCam;
		e && (t.position.copy(e.pos), t.quaternion.copy(e.quat), t.scale.copy(e.scale), t.isPerspectiveCamera && (t.fov = e.fov), "zoom" in t && (t.zoom = e.zoom), t.updateMatrix(), t.updateProjectionMatrix?.(), this.controls && (this.controls.enabled = e.controls)), this.resize(this.lastCssW, this.lastCssH), this.render();
	}
	renderXr() {
		this.xrMode && (this.stepFrame(performance.now()), this.renderer.render(this.scene, this.activeCam));
	}
	pickRay(e, t, n) {
		this.raycaster.set(new j.Vector3(...e), new j.Vector3(...t).normalize());
		let r = rr.rayHit(this.content, this.raycaster, n);
		if (!r) return null;
		let i = this.mondeData ? this.monde.instanceOfObject(r.object) : "";
		return i ? {
			...r.hit,
			instance: i,
			src: this.monde.srcOf(i)
		} : r.hit;
	}
	pick(e, t, n) {
		return Nr.pick(this.asOpsCtx(), e, t, n);
	}
	worldInstanceAt(e, t, n) {
		if (!this.mondeData || !this.content) return "";
		let r = null;
		try {
			r = n ? new RegExp(n) : null;
		} catch {
			return "";
		}
		this.dragNdc.set(e * 2 - 1, -(t * 2 - 1)), this.raycaster.setFromCamera(this.dragNdc, this.activeCam);
		for (let e of this.raycaster.intersectObject(this.content, !0)) {
			let t = this.monde.instanceOfObject(e.object);
			if (t && (!r || r.test(t))) return t;
		}
		return "";
	}
	worldSrcOf(e) {
		return this.monde.srcOf(e);
	}
	dragStart(e, t, n) {
		let r = this.worldInstanceAt(e, t, n);
		return r ? (this.dragPlaneY = this.monde.heightOf(r), this.controls && (this.controls.enabled = !1), this.monde.grab(r), r) : "";
	}
	dragMove(e, t, n, r) {
		this.dragNdc.set(t * 2 - 1, -(n * 2 - 1)), this.raycaster.setFromCamera(this.dragNdc, this.activeCam);
		let i = this.raycaster.ray, a = this.monde.openingRay(e, [
			i.origin.x,
			i.origin.y,
			i.origin.z
		], [
			i.direction.x,
			i.direction.y,
			i.direction.z
		]);
		if (a) {
			let t = this.monde.dragTo(e, a.x, a.z, performance.now(), void 0, a.bord);
			return this.render(), t;
		}
		if (Math.abs(i.direction.y) < 1e-4) return null;
		let o = (this.dragPlaneY - i.origin.y) / i.direction.y;
		if (o <= 0) return null;
		let s = this.monde.dragTo(e, i.origin.x + i.direction.x * o, i.origin.z + i.direction.z * o, performance.now(), r);
		return this.render(), s;
	}
	headingOf(e) {
		return this.monde.headingOf(e);
	}
	dragEnd(e, t) {
		this.controls && (this.controls.enabled = !0), this.monde.release(e), t && (this.monde.dropped(e), this.render());
	}
	setHoverAt(e, t, n, r = !0) {
		return Nr.setHoverAt(this.asOpsCtx(), e, t, n, r);
	}
	clearHighlight() {
		Nr.clearHighlight(this.asOpsCtx());
	}
	snapshot(e) {
		return Nr.buildSnapshot(this.asOpsCtx(), e);
	}
	dispose(e = !1) {
		this.splatFx.clear(), this.nodes.dispose(), this.monde.dispose(), this.postFx.dispose(), this.photo.dispose(), this.grade.dispose(), Nr.dispose(this.asOpsCtx(), e);
	}
}, Jo = class {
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
function Yo(e) {
	return typeof e == "boolean" ? e : void 0;
}
function Xo(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/addons/3d/form-fields.ts
function Zo(e, t) {
	"fov" in t && (e.fov = N.toNum(t.fov, e.fov)), "exposure" in t && (e.exposure = N.toNum(t.exposure, e.exposure)), "minDistance" in t && (e.minDistance = N.toNum(t.minDistance, e.minDistance)), "maxDistance" in t && (e.maxDistance = N.toNum(t.maxDistance, e.maxDistance)), "minPolar" in t && (e.minPolar = N.toNum(t.minPolar, e.minPolar)), "maxPolar" in t && (e.maxPolar = N.toNum(t.maxPolar, e.maxPolar)), "autoRotate" in t && (e.autoRotate = N.isFormFlagOn(t.autoRotate)), "camera" in t && typeof t.camera == "string" && (e.camera = N.cameraMode(t.camera)), "play" in t && t.play !== void 0 && t.play !== null && (e.play = N.isFormFlagOn(t.play)), "damping" in t && (e.damping = Xo(t.damping, 0, 1) ?? e.damping);
}
function Qo(e, t) {
	return e ? e.kind === t.kind && (e.url ?? "") === (t.url ?? "") && (e.glb ?? "") === (t.glb ?? "") && e.blob === t.blob && JSON.stringify(e.morphTargets ?? null) === JSON.stringify(t.morphTargets ?? null) : !1;
}
function $o(e, t) {
	let n = !1;
	if ("asset" in t) {
		let r = N.asset(t.asset);
		r && !Qo(e.asset, r) && (e.asset = r, n = !0);
	}
	if ("glb" in t && typeof t.glb == "string") {
		let r = N.glb(t.glb);
		e.glb !== r && (e.glb = r, n = !0);
	}
	return "src" in t && typeof t.src == "string" && !("asset" in t) && !("glb" in t) && e.src !== t.src && (e.src = t.src, n = !0), n;
}
function es(e, t) {
	if (!("nodes" in t) || !e.runtime?.ready) return;
	let n = t.nodes;
	if (!n || typeof n != "object") return;
	let r;
	try {
		r = JSON.stringify(n);
	} catch {
		return;
	}
	if (r === e.lastNodesJson) return;
	e.lastNodesJson = r;
	let i = e.raf !== 0;
	e.runtime.applyNodes(n, i) && e.runtime.render();
}
function ts(e) {
	return "minDistance" in e || "maxDistance" in e || "minPolar" in e || "maxPolar" in e || "camera" in e;
}
function ns(e, t) {
	e.runtime && ("exposure" in t && e.runtime.setExposure(e.exposure), "fov" in t && e.runtime.setFov(e.fov), "camera" in t && e.runtime.applyCameraMode(N.cameraMode(e.camera)), ts(t) && Dn.applyOrbitLimits(e), "autoRotate" in t && tn.syncAutoRotate(e), "lookAt" in t && rs(e, t.lookAt));
}
function rs(e, t) {
	if (!Array.isArray(t) || t.length < 3 || !t.slice(0, 3).every((e) => typeof e == "number" && Number.isFinite(e))) return;
	let n = e, r = t.slice(0, 3).join(",");
	if (n.lastLookAt === r) return;
	let i = n.lastLookAt === void 0;
	n.lastLookAt = r, n.runtime?.setLookAt(t[0], t[1], t[2], i || !n.raf);
}
var is = {
	applyScalars: Zo,
	applyAsset: $o,
	applyNodes: es,
	pushToRuntime: ns
}, as = /* @__PURE__ */ new Map();
function os(e) {
	as.set(e.id, e);
}
function ss(e) {
	as.delete(e);
}
function F(e, t) {
	let n = as.get(e);
	n && n.dispatch({
		...t,
		t: t.t ?? performance.now()
	});
}
// src/shared/algo/fsm.ts
function cs(e, t) {
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n) return;
		n = n[e];
	}
	return n;
}
function ls(e, t) {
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
function us(e, t) {
	if (!e) return !0;
	for (let [n, r] of Object.entries(e)) if (!ls(cs(t, n), r)) return !1;
	return !0;
}
function ds(e, t, n, r) {
	let i = e && typeof e == "object" ? e : {}, a = i.states ?? {}, o = typeof t == "string" && t ? t : String(i.initial ?? ""), s = typeof n == "string" ? n : n?.type;
	if (typeof s != "string") return o;
	for (let e of [o, "*"]) {
		let t = a[e]?.on?.[s];
		if (t !== void 0) for (let e of Array.isArray(t) ? t : [t]) {
			if (typeof e == "string") return e;
			if (e && typeof e == "object" && typeof e.target == "string" && us(e.when, r)) return e.target;
		}
	}
	return o;
}
// src/shared/algo/grid.ts
var fs = 65536, ps = /* @__PURE__ */ new Map(), ms = 16;
function hs(e, t) {
	return e == null ? null : typeof e == "string" ? t === "rows" ? [...e] : [e] : Array.isArray(e) ? e.map((e) => typeof e == "number" ? e : String(e)) : typeof e == "number" ? [e] : null;
}
function gs(e) {
	return JSON.stringify([
		e.walls ?? null,
		e.costs ?? null,
		e.opaque ?? null,
		!!e.diag,
		!!e.cut
	]);
}
function _s(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function I(e, t = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("grille : liste de lignes attendue");
	let n = _s(t), r = typeof e[0] == "string" ? "rows" : "matrix", i = r === "rows" ? e.join("\n") : JSON.stringify(e), a = `${r}|${gs(n)}|${i}`, o = ps.get(a);
	if (o) return ps.delete(a), ps.set(a, o), o;
	let s = e.length, c = 0;
	for (let t of e) {
		let e = r === "rows" ? String(t).length : Array.isArray(t) ? t.length : 0;
		e > c && (c = e);
	}
	if (!c) throw Error("grille : lignes vides");
	if (c * s > 65536) throw Error(`grille trop grande : ${c}×${s} (${fs} cases au plus)`);
	let l = new Set(hs(n.walls, r) ?? (r === "rows" ? ["#"] : [1])), u = hs(n.opaque, r), d = u ? new Set(u) : l, f = n.costs && typeof n.costs == "object" ? n.costs : {}, p = c * s, m = new Int32Array(p), h = new Float32Array(p), g = new Uint8Array(p), _ = [], v = /* @__PURE__ */ new Map(), y = [], b = [], x = Infinity, S = (e) => {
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
	let w = {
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
	return ps.set(a, w), ps.size > ms && ps.delete(ps.keys().next().value), w;
}
function vs(e) {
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
function ys(e) {
	if (Array.isArray(e) && e.length && (Array.isArray(e[0]) || e[0] && typeof e[0] == "object")) {
		let t = [];
		for (let n of e) {
			let e = vs(n);
			e && t.push(e);
		}
		return t;
	}
	let t = vs(e);
	return t ? [t] : [];
}
function bs(e, t, n) {
	return t >= 0 && n >= 0 && t < e.w && n < e.h;
}
var xs = [
	1,
	0,
	-1,
	0
], Ss = [
	0,
	1,
	0,
	-1
], Cs = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], ws = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function Ts(e, t, n) {
	let r = e.w, i = e.h, a = e.cost, o = t % r, s = (t - o) / r, c = e.diag ? 8 : 4;
	for (let t = 0; t < c; t++) {
		let c = o + Cs[t], l = s + ws[t];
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
function Es(e, t, n) {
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
function Ds(e, t, n = e.values) {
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
function Os(e, t) {
	let n = t % e.w;
	return [n, (t - n) / e.w];
}
// src/shared/algo/ops.ts
function ks(e, t, n = {}) {
	if (!bs(e, t[0], t[1])) return [];
	let r = e.w, i = e.h, a = t[1] * r + t[0], o = n.match === "walkable";
	if (o && e.cost[a] === Infinity) return [];
	let s = e.code[a], c = Math.max(1, Math.min(n.max ?? Infinity, r * i)), l = new Uint8Array(r * i), u = new Int32Array(r * i), d = 0, f = 0;
	u[f++] = a, l[a] = 1;
	let p = n.diag ? 8 : 4;
	for (; d < f && f < c;) {
		let t = u[d++], n = t % r, a = (t - n) / r;
		for (let t = 0; t < p; t++) {
			let d = n + Cs[t], p = a + ws[t];
			if (d < 0 || p < 0 || d >= r || p >= i) continue;
			let m = p * r + d;
			if (!l[m] && !(o ? e.cost[m] === Infinity : e.code[m] !== s) && (l[m] = 1, u[f++] = m, f >= c)) break;
		}
	}
	return Array.from(u.subarray(0, f));
}
function As(e, t = {}) {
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
		let n = o(t), r = d.get(n), [i, a] = Os(e, t);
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
function js(e, t, n = 4096) {
	let r = e.values.indexOf(t), i = [];
	if (r < 0) return i;
	for (let t = 0; t < e.code.length && i.length < n; t++) e.code[t] === r && i.push(Os(e, t));
	return i;
}
function Ms(e, t = 3, n = {}) {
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
		if (bs(e, u, d) && e.code[d * e.w + u] === l) continue;
		let f = 1;
		for (; bs(e, c + t * f, i + n * f) && e.code[(i + n * f) * e.w + c + t * f] === l;) f++;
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
function Ns(e, t, n = "down") {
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
function Ps(e) {
	let t = /^\s*B([0-8]*)\s*\/\s*S([0-8]*)\s*$/i.exec(e), n = Array(9).fill(!1), r = Array(9).fill(!1);
	if (!t) throw Error(`règle d'automate invalide : ${e} (ex. B3/S23)`);
	for (let e of t[1]) n[+e] = !0;
	for (let e of t[2]) r[+e] = !0;
	return {
		born: n,
		survive: r
	};
}
function Fs(e, t, n, r, i = !1, a = !1) {
	let o = new Uint8Array(t * n);
	for (let s = 0; s < n; s++) for (let c = 0; c < t; c++) {
		let l = 0;
		for (let r = 0; r < 8; r++) {
			let o = c + Cs[r], u = s + ws[r];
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
function Is(e, t, n = 256) {
	return [Math.max(1, Math.min(n, Math.floor(Number(e) || 0))), Math.max(1, Math.min(n, Math.floor(Number(t) || 0)))];
}
function Ls(e, t, n, r = "backtracker") {
	let [i, a] = Is(e, t, 127), o = i * 2 + 1, s = a * 2 + 1, c = new Uint8Array(o * s), l = (e, t) => (2 * t + 1) * o + 2 * e + 1, u = (e, t) => c[l(e, t)] = 1, d = (e, t, n, r) => {
		u(e, t), u(n, r), c[(t + r + 1) * o + (e + n + 1)] = 1;
	}, f = i * a, p = (e) => {
		let t = e % i, n = (e - t) / i, r = [];
		for (let e = 0; e < 4; e++) {
			let o = t + xs[e], s = n + Ss[e];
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
		Vs(r, n);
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
function Rs(e, t, n, r = .45, i = 4, a = "B5678/S45678", o = !0) {
	let [s, c] = Is(e, t), l = new Uint8Array(s * c);
	for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) l[e * s + t] = +(t === 0 || e === 0 || t === s - 1 || e === c - 1 || n.next() < r);
	let u = Ps(a);
	for (let e = 0; e < Math.min(20, i); e++) l = Fs(l, s, c, u, !1, !0);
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
					let o = n + xs[t], u = a + Ss[t];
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
function zs(e, t, n, r = {}) {
	let [i, a] = Is(e, t), o = Math.max(3, Math.floor(r.min ?? 4)), s = Math.max(o, Math.floor(r.max ?? 10)), c = Math.max(1, Math.min(8, Math.floor(r.depth ?? 4))), l = new Uint8Array(i * a), u = [], d = (e, t) => {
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
function Bs(e, t, n, r, i = 2e3, a = 20) {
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
function Vs(e, t) {
	for (let n = e.length - 1; n > 0; n--) {
		let r = t.int(n + 1), i = e[n];
		e[n] = e[r], e[r] = i;
	}
	return e;
}
function Hs(e, t) {
	let n = 0;
	for (let t of e) t > 0 && (n += t);
	if (!(n > 0)) return -1;
	let r = t.next() * n;
	for (let t = 0; t < e.length; t++) if (e[t] > 0 && (r -= e[t], r < 0)) return t;
	for (let t = e.length - 1; t >= 0; t--) if (e[t] > 0) return t;
	return -1;
}
function Us(e, t) {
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
var Ws = class {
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
}, Gs = 1e5, Ks = /* @__PURE__ */ new WeakMap();
function qs(e) {
	if (!e || typeof e != "object") throw Error("graphe : objet attendu");
	let t = Ks.get(e);
	if (t) return t;
	let n = [], r = /* @__PURE__ */ new Map(), i = [], a = (e) => {
		let t = String(e), a = r.get(t);
		return a === void 0 && (a = n.length, r.set(t, a), n.push(t), i.push([])), a;
	}, o = 0, s = (e, t, n, r) => {
		let s = n == null ? 1 : Number(n);
		if (!(s >= 0) || !Number.isFinite(s)) return;
		if (++o > 1e5) throw Error(`graphe trop grand (${Gs} arêtes au plus)`);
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
	return Ks.set(e, l), l;
}
function Js(e, t, n = Infinity, r) {
	let i = e.names.length, a = new Float64Array(i).fill(Infinity), o = new Int32Array(i).fill(-1), s = new Ws(64);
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
function Ys(e, t, n) {
	let r = qs(e), i = r.index.get(String(t)), a = new Set((Array.isArray(n) ? n : [n]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0));
	if (i === void 0 || !a.size) return {
		found: !1,
		path: [],
		cost: null
	};
	let { dist: o, prev: s, end: c } = Js(r, [i], Infinity, a);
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
function Xs(e, t, n) {
	let r = qs(e), { dist: i } = Js(r, (Array.isArray(t) ? t : [t]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0), n), a = {};
	return i.forEach((e, t) => {
		e !== Infinity && (a[r.names[t]] = e);
	}), a;
}
function Zs(e) {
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
var Qs = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function $s(e, t) {
	let n = e[0] - t[0], r = e[1] - t[1];
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
function ec(e) {
	return Qs.map(([t, n]) => [e[0] + t, e[1] + n]);
}
function tc(e, t) {
	let n = -e - t, r = Math.round(e), i = Math.round(t), a = Math.round(n), o = Math.abs(r - e), s = Math.abs(i - t), c = Math.abs(a - n);
	return o > s && o > c ? r = -i - a : s > c && (i = -r - a), [r + 0, i + 0];
}
function nc(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t)));
	if (n === 0) return [[e[0], e[1]]];
	let r = [], i = [e[0] + Qs[4][0] * n, e[1] + Qs[4][1] * n];
	for (let e = 0; e < 6; e++) for (let t = 0; t < n; t++) r.push(i), i = [i[0] + Qs[e][0], i[1] + Qs[e][1]];
	return r;
}
function rc(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t))), r = [];
	for (let t = 0; t <= n; t++) r.push(...nc(e, t));
	return r;
}
function ic(e, t) {
	let n = $s(e, t), r = [], i = e[0] + 1e-6, a = e[1] + 1e-6, o = t[0] + 1e-6, s = t[1] + 1e-6;
	for (let e = 0; e <= n; e++) {
		let t = n === 0 ? 0 : e / n;
		r.push(tc(i + (o - i) * t, a + (s - a) * t));
	}
	return r;
}
function ac(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? [t * 1.5 * r, t * Math.sqrt(3) * (i + r / 2)] : [t * Math.sqrt(3) * (r + i / 2), t * 1.5 * i];
}
function oc(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? tc(2 / 3 * r / t, (-r / 3 + Math.sqrt(3) / 3 * i) / t) : tc((Math.sqrt(3) / 3 * r - i / 3) / t, 2 / 3 * i / t);
}
// src/shared/algo/interp.ts
var sc = 1.70158, cc = sc * 1.525, lc = 2.70158, uc = 2 * Math.PI / 3, dc = 2 * Math.PI / 4.5;
function fc(e) {
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e -= 1.5 / n) * e + .75 : e < 2.5 / n ? t * (e -= 2.25 / n) * e + .9375 : t * (e -= 2.625 / n) * e + .984375;
}
var pc = {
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
	inBack: (e) => lc * e ** 3 - sc * e * e,
	outBack: (e) => 1 + lc * (e - 1) ** 3 + sc * (e - 1) ** 2,
	inOutBack: (e) => e < .5 ? (2 * e) ** 2 * (7.189819 * e - cc) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (e * 2 - 2) + cc) + 2) / 2,
	inElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : -(2 ** (10 * e - 10)) * Math.sin((e * 10 - 10.75) * uc),
	outElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : 2 ** (-10 * e) * Math.sin((e * 10 - .75) * uc) + 1,
	inOutElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? -(2 ** (20 * e - 10) * Math.sin((20 * e - 11.125) * dc)) / 2 : 2 ** (-20 * e + 10) * Math.sin((20 * e - 11.125) * dc) / 2 + 1,
	inBounce: (e) => 1 - fc(1 - e),
	outBounce: fc,
	inOutBounce: (e) => e < .5 ? (1 - fc(1 - 2 * e)) / 2 : (1 + fc(2 * e - 1)) / 2,
	smoothstep: (e) => e * e * (3 - 2 * e),
	smootherstep: (e) => e * e * e * (e * (e * 6 - 15) + 10)
};
function mc(e, t) {
	let n = pc[e];
	if (!n) throw Error(`courbe inconnue : ${e} (${Object.keys(pc).join(", ")})`);
	return n(Math.min(1, Math.max(0, t)));
}
var hc = (e, t, n) => e + (t - e) * n;
function gc(e, t, n, r, i, a = !1) {
	let o = n === t ? 0 : (e - t) / (n - t);
	return a && (o = Math.min(1, Math.max(0, o))), r + (i - r) * o;
}
function _c(e, t, n) {
	let r = Math.abs(n);
	return e < t ? Math.min(t, e + r) : Math.max(t, e - r);
}
function vc(e, t) {
	let n = (t - e) % 360;
	return n > 180 && (n -= 360), n <= -180 && (n += 360), n;
}
var yc = (e, t, n) => e + vc(e, t) * n;
function bc(e, t, n, r, i, a = Infinity) {
	let o = Math.max(1e-4, r), s = 2 / o, c = s * i, l = 1 / (1 + c + .48 * c * c + .235 * c * c * c), u = e - t, d = a * o;
	u = Math.min(d, Math.max(-d, u));
	let f = e - u, p = (n + s * u) * i, m = (n - s * p) * l, h = f + (u + p) * l;
	return t - e > 0 == h > t && (h = t, m = (h - t) / Math.max(i, 1e-6)), {
		value: h,
		velocity: m
	};
}
// src/shared/algo/sight.ts
function xc(e, t, n = 4096) {
	let [r, i] = e, [a, o] = t, s = Math.abs(a - r), c = -Math.abs(o - i), l = r < a ? 1 : -1, u = i < o ? 1 : -1, d = s + c, f = [];
	for (let e = 0; e <= n && (f.push([r, i]), r !== a || i !== o); e++) {
		let e = 2 * d;
		e >= c && (d += c, r += l), e <= s && (d += s, i += u);
	}
	return f;
}
function Sc(e, t, n, r = "see") {
	let i = xc(t, n), a = r === "walk" ? i.length : i.length - 1;
	for (let t = 1; t < a; t++) {
		let [n, a] = i[t];
		if (!bs(e, n, a)) return !1;
		let o = a * e.w + n;
		if (r === "see" ? e.opaque[o] : e.cost[o] === Infinity) return !1;
	}
	if (r === "walk" && e.diag && !e.cut) for (let t = 1; t < i.length; t++) {
		let [n, r] = i[t - 1], [a, o] = i[t];
		if (n !== a && r !== o && (e.cost[r * e.w + a] === Infinity || e.cost[o * e.w + n] === Infinity)) return !1;
	}
	return !0;
}
var Cc = [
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
function wc(e, t, n) {
	let r = new Uint8Array(e.w * e.h), [i, a] = t;
	if (!bs(e, i, a)) return r;
	r[a * e.w + i] = 1;
	let o = Math.max(0, Math.min(512, n)), s = (o + .5) * (o + .5), c = (t, n) => !bs(e, t, n) || e.opaque[n * e.w + t] === 1, l = (t, n, u, d, f, p, m) => {
		if (n < u) return;
		let h = 0;
		for (let g = t; g <= o; g++) {
			let t = !1;
			for (let _ = -g, v = -g; _ <= 0; _++) {
				let y = (_ - .5) / (v + .5), b = (_ + .5) / (v - .5);
				if (n < b) continue;
				if (u > y) break;
				let x = i + _ * d + v * f, S = a + _ * p + v * m;
				_ * _ + v * v <= s && bs(e, x, S) && (r[S * e.w + x] = 1), t ? c(x, S) ? h = b : (t = !1, n = h) : c(x, S) && g < o && (t = !0, l(g + 1, n, y, d, f, p, m), h = b);
			}
			if (t) break;
		}
	};
	for (let [e, t, n, r] of Cc) l(1, 1, 0, e, t, n, r);
	return r;
}
// src/shared/algo/path.ts
var Tc = 65536, Ec = new Ws(1024), Dc = /* @__PURE__ */ new Float64Array(), Oc = /* @__PURE__ */ new Int32Array(), kc = /* @__PURE__ */ new Uint32Array(), Ac = /* @__PURE__ */ new Uint32Array(), jc = 0;
function Mc(e) {
	Dc.length < e && (Dc = new Float64Array(e), Oc = new Int32Array(e), kc = new Uint32Array(e), Ac = new Uint32Array(e), jc = 0), jc = jc + 1 >>> 0, jc === 0 && (kc.fill(0), Ac.fill(0), jc = 1);
}
function Nc(e, t, n, r = Tc) {
	let { w: i, h: a, diag: o, cut: s } = e, c = i * a, l = {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	};
	if (!t.length || !n.length) return l;
	Mc(c);
	let u = Dc, d = Oc, f = kc, p = Ac, m = jc, h = n.map((e) => e % i), g = n.map((e) => (e - e % i) / i), _ = new Set(n), v = e.minCost > 0 ? e.minCost : 1, y = (e) => {
		let t = e % i, n = (e - t) / i, r = Infinity;
		for (let e = 0; e < h.length; e++) {
			let i = Math.abs(t - h[e]), a = Math.abs(n - g[e]), s = o ? i + a + (Math.SQRT2 - 2) * Math.min(i, a) : i + a;
			s < r && (r = s);
		}
		return r * v;
	};
	Ec.clear();
	for (let e of t) e < 0 || e >= c || (u[e] = 0, d[e] = -1, f[e] = m, Ec.push(e, y(e)));
	let b = 0, x = -1;
	for (; Ec.size && b < r;) {
		let t = Ec.pop();
		if (p[t] === m) continue;
		if (p[t] = m, b++, _.has(t)) {
			x = t;
			break;
		}
		let n = t % i, r = (t - n) / i, c = u[t], l = o ? 8 : 4;
		for (let o = 0; o < l; o++) {
			let l = n + Pc[o], h = r + Fc[o];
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
			(f[g] !== m || v < u[g]) && (f[g] = m, u[g] = v, d[g] = t, Ec.push(g, v + y(g) * 1.0000001));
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
var Pc = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], Fc = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function Ic(e) {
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
function Lc(e, t) {
	return bs(e, t[0], t[1]) ? t[1] * e.w + t[0] : -1;
}
function Rc(e, t, n, r = Tc) {
	let i = Lc(e, t), a = n.map((t) => Lc(e, t)).filter((t) => t >= 0 && e.cost[t] !== Infinity);
	return i < 0 ? {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	} : Nc(Ic(e), [i], a, r);
}
function zc(e, t) {
	if (t.length < 3) return t.slice();
	let n = [t[0]], r = t[0];
	for (let i = 2; i < t.length; i++) Sc(e, Os(e, r), Os(e, t[i]), "walk") || (r = t[i - 1], n.push(r));
	return n.push(t[t.length - 1]), n;
}
function Bc(e, t, n = Infinity) {
	let r = e.w * e.h, i = new Float64Array(r).fill(Infinity), a = new Ws(256);
	for (let n of t) {
		let t = Lc(e, n);
		t < 0 || e.cost[t] === Infinity || (i[t] = 0, a.push(t, 0));
	}
	for (; a.size;) {
		let t = a.peekPriority(), r = a.pop();
		t > i[r] || Ts(e, r, (e, r) => {
			let o = t + r;
			o <= n && o < i[e] && (i[e] = o, a.push(e, o));
		});
	}
	return i;
}
var Vc = /* @__PURE__ */ new Map(), Hc = 8;
function Uc(e, t) {
	let n = `${e.key}|${t.map((e) => e.join(",")).join(";")}`, r = Vc.get(n);
	return r ? (Vc.delete(n), Vc.set(n, r), r) : (r = Bc(e, t), Vc.set(n, r), Vc.size > Hc && Vc.delete(Vc.keys().next().value), r);
}
function Wc(e, t, n, r = !1) {
	let i = Lc(e, n);
	if (i < 0 || !Number.isFinite(t[i]) || !r && t[i] === 0) return n;
	let a = i, o = r ? -t[i] : t[i], s = Infinity;
	return Ts(e, i, (e, n) => {
		let c = t[e];
		if (!Number.isFinite(c)) return;
		let l = r ? -c : c;
		(l < o - 1e-9 || a !== i && Math.abs(l - o) <= 1e-9 && n < s) && (a = e, o = l, s = n);
	}), Os(e, a);
}
function Gc(e, t, n) {
	let r = Bc(e, [t], n), i = [];
	for (let t = 0; t < r.length; t++) if (r[t] !== Infinity) {
		let [n, a] = Os(e, t);
		i.push([
			n,
			a,
			Math.round(r[t] * 1e3) / 1e3
		]);
	}
	return i;
}
// src/shared/algo/rng.ts
var Kc = class {
	constructor(e) {
		this.seed = qc(e);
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
function qc(e) {
	if (typeof e == "string") {
		let t = 2166136261;
		for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
		return t >>> 0;
	}
	let t = Number(e);
	return Number.isFinite(t) ? t >>> 0 : 0;
}
// src/shared/algo/board.ts
var Jc = [
	[1, 0],
	[0, 1],
	[1, 1],
	[1, -1]
];
function Yc(e, t, n, r = {}) {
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
	for (let e = 0; e < a; e++) for (let t = 0; t < o; t++) for (let [n, r] of Jc) {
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
function Xc(e, t = e.cells) {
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
function Zc(e, t, n) {
	let r = t[n], i = n % e.w, a = (n - i) / e.w;
	for (let [n, o] of Jc) {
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
function Qc(e, t = e.cells) {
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
function $c(e, t, n) {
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
var el = 1e9;
function tl(e, t = 12, n = 40) {
	let r = e.cells.slice(), i = performance.now(), a = 0, o = !1, s = /* @__PURE__ */ new Map(), c = (t, l, u, d, f) => {
		if (!(++a & 63) && performance.now() - i > n && (o = !0), o) return 0;
		let p = Qc(e, r);
		if (!p.length) return 0;
		if (l === 0) return $c(e, r, t);
		let m = l > 2 ? r.join("") + t : "";
		if (m) {
			let e = s.get(m);
			if (e && e.d >= l) return e.v;
		}
		let h = -Infinity;
		for (let n of p) {
			r[n] = t;
			let i = Zc(e, r, n) ? el - f : -c(3 - t, l - 1, -d, -u, f + 1);
			if (r[n] = 0, o) return 0;
			if (i > h && (h = i), i > u && (u = i), u >= d) break;
		}
		return m && s.size < 2e5 && s.set(m, {
			d: l,
			v: h
		}), h;
	}, l = Qc(e, r);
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
		let n = Zc(e, r, t);
		if (r[t] = 0, n) return {
			move: t,
			score: el,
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
function nl(e, t, n = 3e3, r = 40) {
	let i = Qc(e), a = (t, n, r, i, a) => ({
		move: t,
		parent: n,
		kids: [],
		untried: a ? [] : Qc(e, i),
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
			n = i, l[n.move] = n.who, Zc(e, l, n.move) && (r = n.who);
		}
		if (!r && n.untried.length) {
			let i = t.int(n.untried.length), o = n.untried[i];
			n.untried[i] = n.untried[n.untried.length - 1], n.untried.pop();
			let s = 3 - n.who;
			l[o] = s;
			let c = Zc(e, l, o), u = a(o, n, s, l, c);
			n.kids.push(u), n = u, c && (r = s);
		}
		let i = 3 - n.who;
		if (!r) {
			if (e.gravity) for (; !r;) {
				let n = Qc(e, l);
				if (!n.length) break;
				let a = n[t.int(n.length)];
				l[a] = i, Zc(e, l, a) && (r = i), i = 3 - i;
			}
			else {
				let n = 0;
				for (let e = 0; e < l.length; e++) l[e] || (u[n++] = e);
				for (; !r && n;) {
					let a = t.int(n), o = u[a];
					u[a] = u[--n], l[o] = i, Zc(e, l, o) && (r = i), i = 3 - i;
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
function rl(e, t, n, r, i = 0, a = "euclid") {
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
function il(e) {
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
function al(e) {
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
function ol(e, t) {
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
var sl = [
	1,
	0,
	-1,
	0
], cl = [
	0,
	1,
	0,
	-1
];
function ll(e, t, n, r, i = {}) {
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
			let c = t + sl[r], u = e + cl[r];
			i.wrapSample && (c = (c + o) % o, u = (u + a) % a), u < 0 || u >= a || c < 0 || c >= s[u].length || (f[r][n] |= 1 << l.get(s[u][c]));
		}
	}
	let p = d === 32 ? 4294967295 : (1 << d) - 1, m = u.map((e) => Math.log(e)), h = t * n, g = Math.max(1, Math.min(20, i.tries ?? 8)), _ = (e) => (e -= e >>> 1 & 1431655765, e = (e & 858993459) + (e >>> 2 & 858993459), (e + (e >>> 4) & 252645135) * 16843009 >>> 24);
	for (let e = 0; e < g; e++) {
		let e = new Uint32Array(h).fill(p >>> 0), a = 0, o = 0;
		for (let e = 0; e < d; e++) a += u[e], o += u[e] * m[e];
		let s = new Float64Array(h).fill(a), g = new Float64Array(h).fill(o), v = new Uint8Array(h).fill(d), y = new Float64Array(h);
		for (let e = 0; e < h; e++) y[e] = r.next() * 1e-6;
		let b = [], x = (e) => Math.log(s[e]) - g[e] / s[e] + y[e], S = new Ws(h * 2), C = !0, w = (t, n) => {
			let r = (e[t] & n) >>> 0;
			if (r === e[t]) return !0;
			for (let n = (e[t] & ~r) >>> 0; n; n &= n - 1) {
				let e = 31 - Math.clz32(n & -n);
				s[t] -= u[e], g[t] -= u[e] * m[e];
			}
			return e[t] = r, v[t] = _(r), r ? (v[t] > 1 && S.push(t, x(t)), b.push(t), !0) : !1;
		}, ee = () => {
			for (; b.length;) {
				let r = b.pop(), a = r % t, o = (r - a) / t;
				for (let s = 0; s < 4; s++) {
					let c = a + sl[s], l = o + cl[s];
					if (i.periodic) c = (c + t) % t, l = (l + n) % n;
					else if (c < 0 || l < 0 || c >= t || l >= n) continue;
					let u = 0, d = e[r];
					for (; d;) {
						let e = 31 - Math.clz32(d & -d);
						u |= f[s][e], d &= d - 1;
					}
					if (!w(l * t + c, u >>> 0)) return !1;
				}
			}
			return !0;
		};
		if (i.fixed && (i.fixed.forEach((e, r) => [...e].forEach((e, i) => {
			if (!C || r >= n || i >= t || e === "?") return;
			let a = l.get(e);
			C = a !== void 0 && w(r * t + i, 1 << a);
		})), C &&= ee(), !C)) return null;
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
			C = w(t, 1 << o) && ee();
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
var ul = (e) => Math.round(e * 100) / 100 + 0;
function dl(e, t, n = {}) {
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
	let y = n.scale ?? 1, [b, x] = n.offset ?? [0, 0], S = n.minArea ?? 0, C = Math.max(0, Math.min(4, Math.floor(n.smooth ?? 2))), w = [];
	for (let e of _) {
		let t = fl(e.map((t, n) => {
			let r = e[(n + 1) % e.length];
			return [(t[0] + r[0]) / 2, (t[1] + r[1]) / 2];
		}));
		if (t.length < 3) continue;
		let n = ml(t);
		if (Math.abs(n) < S) continue;
		let r = t;
		for (let e = 0; e < C; e++) r = pl(r);
		w.push({
			points: r.map(([e, t]) => [ul(e * y + b), ul(t * y + x)]),
			hole: n < 0,
			depth: 0,
			area: ul(Math.abs(n) * y * y)
		});
	}
	for (let e of w) {
		let t = e.points[0], n = 0;
		for (let r of w) r !== e && r.area > e.area && hl(t, r.points) && n++;
		e.depth = n;
	}
	return w.sort((e, t) => e.depth - t.depth || t.area - e.area);
}
function fl(e) {
	let t = e.length, n = [];
	for (let r = 0; r < t; r++) {
		let i = e[(r - 1 + t) % t], a = e[r], o = e[(r + 1) % t];
		(a[0] - i[0]) * (o[1] - a[1]) - (a[1] - i[1]) * (o[0] - a[0]) !== 0 && n.push(a);
	}
	return n;
}
function pl(e) {
	let t = [], n = e.length;
	for (let r = 0; r < n; r++) {
		let i = e[r], a = e[(r + 1) % n];
		t.push([i[0] * .75 + a[0] * .25, i[1] * .75 + a[1] * .25], [i[0] * .25 + a[0] * .75, i[1] * .25 + a[1] * .75]);
	}
	return t;
}
function ml(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r[0] * i[1] - i[0] * r[1];
	}
	return -t / 2;
}
function hl(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
// src/shared/algo/jsonata.ts
var L = (e) => _s(e), R = (e, t) => Number.isFinite(Number(e)) && e !== null && e !== "" ? Number(e) : t, gl = (e, t) => t.map((t) => Os(e, t)), _l = (e, t) => {
	let n = vs(e);
	if (!n) throw Error(`${t} : case [x, y] attendue`);
	return n;
}, vl = (e) => Math.round(e * 1e3) / 1e3, yl = (e, t) => e.kind === "rows" ? String(t ?? "").slice(0, 1) || " " : typeof t == "number" ? t : String(t);
function bl(e, t, n, r, i) {
	let a = [];
	for (let o = 0; o < n; o++) {
		let n = "";
		for (let a = 0; a < t; a++) n += e[o * t + a] ? r : i;
		a.push(n);
	}
	return a;
}
function xl(e, t, n) {
	let r = I(e, n), i = vs(t);
	if (!(!i || i[0] < 0 || i[1] < 0 || i[0] >= r.w || i[1] >= r.h)) return r.values[r.code[i[1] * r.w + i[0]]];
}
function Sl(e, t, n) {
	let r = I(e), i = /* @__PURE__ */ new Map();
	for (let e of ys(t)) e[0] >= 0 && e[1] >= 0 && e[0] < r.w && e[1] < r.h && i.set(e[1] * r.w + e[0], yl(r, n));
	return Es(e, r, i);
}
function Cl(e, t) {
	let n = I(e);
	return js(n, yl(n, t));
}
function wl(e, t, n) {
	let r = I(e, n), i = L(n);
	return gl(r, ks(r, _l(t, "$gridFlood"), {
		diag: !!i.diag,
		match: i.match === "walkable" ? "walkable" : "same",
		max: R(i.max, Infinity)
	}));
}
function Tl(e, t, n, r) {
	let i = I(e, r), a = L(r), o = yl(i, n), s = ks(i, _l(t, "$gridFill"), {
		diag: !!a.diag,
		match: a.match === "walkable" ? "walkable" : "same",
		max: R(a.max, Infinity)
	});
	return Es(e, i, new Map(s.map((e) => [e, o])));
}
function El(e, t) {
	let n = I(e, t), r = L(t), i = r.values == null ? null : (Array.isArray(r.values) ? r.values : n.kind === "rows" ? [...String(r.values)] : [r.values]).map((e) => yl(n, e)), { labels: a, list: o } = As(n, {
		diag: !!r.diag,
		values: i
	}), s = o.map((e) => ({ ...e }));
	if (r.cells) {
		let e = s.map(() => []);
		for (let t = 0; t < a.length; t++) a[t] >= 0 && e[a[t]].length < 4096 && e[a[t]].push(Os(n, t));
		s.forEach((t, n) => t.cells = e[n]);
	}
	return s;
}
function Dl(e, t, n, r) {
	let i = I(e, r), a = L(r), o = Rc(i, _l(t, "$gridPath"), ys(n), Math.min(Tc, R(a.maxVisits, Tc))), s = o.found && a.smooth ? zc(i, o.cells) : o.cells;
	return {
		found: o.found,
		path: gl(i, s),
		cost: o.found ? vl(o.cost) : null,
		visited: o.visited
	};
}
function Ol(e, t, n) {
	let r = I(e, n), i = Bc(r, ys(t), R(L(n).max, Infinity)), a = [];
	for (let e = 0; e < r.h; e++) {
		let t = [];
		for (let n = 0; n < r.w; n++) {
			let a = i[e * r.w + n];
			t.push(a === Infinity ? -1 : vl(a));
		}
		a.push(t);
	}
	return a;
}
function kl(e, t, n, r) {
	let i = I(e, r);
	return Wc(i, Uc(i, ys(n)), _l(t, "$gridNext"), !!L(r).flee);
}
function Al(e, t, n, r) {
	return Gc(I(e, r), _l(t, "$gridReach"), R(n, 0));
}
function jl(e, t) {
	return xc(_l(e, "$gridLine"), _l(t, "$gridLine"));
}
function Ml(e, t, n, r) {
	return Sc(I(e, r), _l(t, "$gridSight"), _l(n, "$gridSight"), L(r).walk ? "walk" : "see");
}
function Nl(e, t, n, r) {
	let i = I(e, r), a = L(r), o = wc(i, _l(t, "$gridFov"), R(n, 8));
	if (a.as === "mask") {
		let e = String(a.on ?? "1").slice(0, 1) || "1", t = String(a.off ?? "0").slice(0, 1) || "0";
		return Array.isArray(a.into) && a.into.forEach((t, n) => {
			let r = String(t);
			for (let t = 0; t < Math.min(r.length, i.w) && n < i.h; t++) r[t] === e && (o[n * i.w + t] = 1);
		}), bl(o, i.w, i.h, e, t);
	}
	let s = [];
	for (let e = 0; e < o.length; e++) o[e] && s.push(Os(i, e));
	return s;
}
function Pl(e, t, n) {
	let r = I(e), i = L(n), a = i.ignore == null ? [] : (Array.isArray(i.ignore) ? i.ignore : r.kind === "rows" ? [...String(i.ignore)] : [i.ignore]).map((e) => yl(r, e));
	return Ms(r, R(t, 3), {
		diag: !!i.diag,
		ignore: a
	});
}
function Fl(e, t, n, r) {
	let i = I(e, r), a = n === "up" || n === "left" || n === "right" ? n : "down", o = Ns(i, yl(i, t), a);
	return o ? Ds(i, o) : e;
}
function Il(e, t, n) {
	let r = I(e), i = L(n), a = yl(r, i.alive ?? (r.kind === "rows" ? "#" : 1)), o = yl(r, i.dead ?? (r.kind === "rows" ? "." : 0)), s = r.values.indexOf(a), c = new Uint8Array(r.w * r.h);
	for (let e = 0; e < c.length; e++) c[e] = +(r.code[e] === s);
	let l = Ps(typeof t == "string" && t ? t : "B3/S23"), u = Math.max(1, Math.min(64, Math.floor(R(i.steps, 1))));
	for (let e = 0; e < u; e++) c = Fs(c, r.w, r.h, l, !!i.wrap, i.edge === "alive");
	return Ds(r, c, [o, a]);
}
function Ll(e, t) {
	let n = L(t), r = I(e, t), i;
	if (n.values == null) i = (e) => r.cost[e] === Infinity;
	else {
		let e = (Array.isArray(n.values) ? n.values : r.kind === "rows" ? [...String(n.values)] : [n.values]).map((e) => yl(r, e)), t = new Set(e.map((e) => r.values.indexOf(e)).filter((e) => e >= 0));
		i = (e) => t.has(r.code[e]);
	}
	let a = Array.isArray(n.offset) ? [R(n.offset[0], 0), R(n.offset[1], 0)] : void 0, o = dl(r, i, {
		border: n.border === "fill" ? "fill" : "empty",
		smooth: R(n.smooth, 2),
		scale: R(n.scale, 1),
		offset: a,
		minArea: R(n.minArea, 0)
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
			z: R(s.z, 0) + e.depth
		};
		return s.stroke && (n.stroke = s.stroke), s.line != null && (n.line = s.line), s.layer && (n.layer = s.layer), n;
	});
}
function Rl(e, t, n, r) {
	return bl(e, t, n, String(r.floor ?? ".").slice(0, 1) || ".", String(r.wall ?? "#").slice(0, 1) || "#");
}
function zl(e, t, n, r) {
	let i = L(r), a = [
		"backtracker",
		"prim",
		"kruskal",
		"wilson"
	].includes(String(i.algo)) ? i.algo : "backtracker", o = Ls(e, t, new Kc(n), a);
	return Rl(o.open, o.w, o.h, i);
}
function Bl(e, t, n, r) {
	let i = L(r), a = Math.max(1, Math.min(256, Math.floor(R(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(R(t, 1))));
	return Rl(Rs(a, o, new Kc(n), R(i.fill, .45), R(i.steps, 4), typeof i.rule == "string" ? i.rule : void 0, i.keep !== "all"), a, o, i);
}
function Vl(e, t, n, r) {
	let i = L(r), a = zs(e, t, new Kc(n), {
		min: R(i.min, 4),
		max: R(i.max, 10),
		depth: R(i.depth, 4)
	});
	return {
		rows: Rl(a.floor, a.w, a.h, i),
		rooms: a.rooms
	};
}
function Hl(e, t, n, r, i) {
	return Bs(e, t, n, new Kc(r), R(L(i).max, 2e3));
}
function Ul(e, t, n) {
	let r = L(n), i = new Kc(r.seed ?? 0).next() * 1e3, a = R(r.scale, 1), o = Math.max(1, Math.min(8, Math.floor(R(r.octaves, 4)))), s = R(e, 0) * a + i, c = R(t, 0) * a - i * .7;
	return vl(r.kind === "ridge" ? f(s, c, o) : r.kind === "warp" ? v(s, c, R(r.warp, .8), o) : l(s, c, i * .37, o));
}
function Wl(e, t, n) {
	let r = L(n), i = Math.max(1, Math.min(256, Math.floor(R(e, 1)))), a = Math.max(1, Math.min(256, Math.floor(R(t, 1)))), o = R(r.scale, .1), s = Array.isArray(r.levels) ? r.levels.filter(Array.isArray).map((e) => [R(e[0], Infinity), String(e[1] ?? "?").slice(0, 1)]) : null, c = {
		...r,
		scale: o
	}, l = [];
	for (let e = 0; e < a; e++) if (s) {
		let t = "";
		for (let n = 0; n < i; n++) {
			let r = Ul(n, e, c), i = s.find(([e]) => r < e) ?? s[s.length - 1];
			t += i ? i[1] : "?";
		}
		l.push(t);
	} else {
		let t = [];
		for (let n = 0; n < i; n++) t.push(Ul(n, e, c));
		l.push(t);
	}
	return l;
}
function Gl(e, t, n, r, i) {
	if (!Array.isArray(e) || !e.length) throw Error("$genWfc : exemple attendu (lignes de texte)");
	let a = L(i), o = Math.max(1, Math.min(128, Math.floor(R(t, 1)))), s = Math.max(1, Math.min(128, Math.floor(R(n, 1)))), c = Array.isArray(a.fixed) ? a.fixed.map(String) : void 0, l = ll(e.map(String), o, s, new Kc(r), {
		periodic: !!a.periodic,
		wrapSample: !!a.wrapSample,
		fixed: c,
		tries: R(a.tries, 8)
	});
	if (!l) throw Error(c ? "$genWfc : cases imposées incompatibles avec l'exemple" : "$genWfc : pas de solution trouvée (autre graine, exemple plus riche)");
	return l;
}
function Kl(e, t, n, r) {
	let i = L(r), a = Math.max(1, Math.min(256, Math.floor(R(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(R(t, 1)))), s = rl(a, o, new Kc(n), R(i.count, 8), R(i.relax, 0), i.metric === "manhattan" ? "manhattan" : "euclid"), c = [...String(i.values ?? "abcdefghijklmnopqrstuvwxyz")], l = [];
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
function ql(e, t) {
	if (!Array.isArray(e)) throw Error(`${t} : liste de points [x, y] attendue`);
	return e.map((e) => {
		let t = Array.isArray(e) ? e : [e?.x, e?.y];
		return [R(t[0], 0), R(t[1], 0)];
	});
}
function Jl(e) {
	let t = il(ql(e, "$delaunay"));
	return {
		triangles: t,
		edges: al(t)
	};
}
function Yl(e) {
	let t = ql(e, "$mst");
	if (t.length < 2) return [];
	let n = t.length === 2 ? [[0, 1]] : al(il(t));
	if (!n.length) {
		let e = t.map((e, t) => t).sort((e, n) => t[e][0] - t[n][0] || t[e][1] - t[n][1]);
		n = e.slice(1).map((t, n) => [e[n], t]);
	}
	let r = n.map(([e, n]) => [
		e,
		n,
		Math.hypot(t[e][0] - t[n][0], t[e][1] - t[n][1])
	]);
	return ol(t.length, r).map(([e, t, n]) => [
		e,
		t,
		vl(n)
	]);
}
function Xl(e) {
	return {
		n: e.n == null ? void 0 : R(e.n, 3),
		gravity: !!e.gravity,
		empty: typeof e.empty == "string" ? e.empty : void 0
	};
}
var Zl = (e, t) => [t % e.w, Math.floor(t / e.w)];
function Ql(e, t) {
	let n = typeof t.empty == "string" ? t.empty.slice(0, 1) : ".";
	for (let t of Array.isArray(e) ? e : []) for (let e of String(t)) if (e !== n) return e;
	return "x";
}
function $l(e, t) {
	let n = L(t), r = Yc(e, Ql(e, n), void 0, Xl(n)), i = Xc(r);
	return {
		winner: i.who ? r.chars[i.who] : null,
		line: i.line.map((e) => Zl(r, e)),
		draw: !i.who && !Qc(r).length
	};
}
function eu(e, t) {
	let n = L(t), r = Yc(e, Ql(e, n), void 0, Xl(n));
	return Xc(r).who ? [] : Qc(r).map((e) => Zl(r, e));
}
function tu(e, t, n, r) {
	let i = L(r), a = String(n ?? "x").slice(0, 1), o = Yc(e, a, void 0, Xl(i)), s = R(Array.isArray(t) ? t[0] : t, -1), c = -1;
	if (o.gravity) {
		for (let e = o.h - 1; e >= 0; e--) if (s >= 0 && s < o.w && !o.cells[e * o.w + s]) {
			c = e * o.w + s;
			break;
		}
	} else {
		let e = vs(t);
		e && e[0] >= 0 && e[1] >= 0 && e[0] < o.w && e[1] < o.h && !o.cells[e[1] * o.w + e[0]] && (c = e[1] * o.w + e[0]);
	}
	return c < 0 ? e : Es(e, I(e), /* @__PURE__ */ new Map([[c, a]]));
}
function nu(e, t, n) {
	let r = L(n), i = Yc(e, String(t ?? "x").slice(0, 1), typeof r.opponent == "string" ? r.opponent : void 0, Xl(r));
	if (Xc(i).who) return null;
	let a = Qc(i);
	if (!a.length) return null;
	let o = Math.max(1, Math.min(200, R(r.ms, 40))), s;
	if (r.algo === "mcts") {
		let e = i.cells, t = -1;
		for (let n of [1, 2]) {
			for (let r of a) {
				e[r] = n;
				let a = Xc(i, e).who === n;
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
		} : nl(i, new Kc(r.seed ?? 1), Math.max(1, Math.min(1e5, R(r.iterations, 3e3))), o);
	} else s = tl(i, Math.max(1, Math.min(20, R(r.depth, 12))), o);
	if (s.move < 0) return null;
	let c = Math.abs(s.score) >= 1e8 ? s.score > 0 ? "win" : "loss" : vl(s.score);
	return {
		move: Zl(i, s.move),
		column: s.move % i.w,
		score: c,
		depth: s.depth,
		nodes: s.nodes
	};
}
function ru(e, t) {
	let n = new Kc(t), r = Array.isArray(e) ? e.slice() : [];
	return Vs(r, n), {
		value: r,
		seed: n.seed
	};
}
function iu(e, t, n) {
	let r = new Kc(t), i = Array.isArray(e) ? e : [];
	if (!i.length) return {
		value: null,
		index: -1,
		seed: r.seed
	};
	let a;
	return a = Array.isArray(n) ? Hs(i.map((e, t) => R(n[t], 0)), r) : typeof n == "string" ? Hs(i.map((e) => R(e?.[n], 0)), r) : r.int(i.length), {
		value: a >= 0 ? i[a] : null,
		index: a,
		seed: r.seed
	};
}
function au(e, t, n) {
	let r = new Kc(n), i = Array.isArray(e) ? e.slice() : [];
	return i.length || (i = Vs(Array.isArray(t) ? t.slice() : [], r)), {
		value: i.length ? i.shift() : null,
		bag: i,
		seed: r.seed
	};
}
function ou(e, t) {
	let n = new Kc(t);
	return {
		...Us(String(e ?? ""), n),
		seed: n.seed
	};
}
var su = (e, t) => _l(e, t);
function cu(e, t) {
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
function lu(e) {
	let t = (t, n) => e.registerFunction(t, n);
	t("gridGet", xl), t("gridSet", Sl), t("gridFind", Cl), t("gridFlood", wl), t("gridFill", Tl), t("gridRegions", El), t("gridPath", Dl), t("gridDistance", Ol), t("gridNext", kl), t("gridReach", Al), t("gridLine", jl), t("gridSight", Ml), t("gridFov", Nl), t("gridMatches", Pl), t("gridFall", Fl), t("gridLife", Il), t("gridContours", Ll), t("overwrite", cu), t("genMaze", zl), t("genCave", Bl), t("genDungeon", Vl), t("genPoisson", Hl), t("genNoise", Wl), t("noise", Ul), t("genWfc", Gl), t("genVoronoi", Kl), t("delaunay", Jl), t("mst", Yl), t("boardWinner", $l), t("boardMoves", eu), t("boardPlay", tu), t("boardBest", nu), t("shuffled", ru), t("pick", iu), t("bag", au), t("roll", ou), t("lerp", (e, t, n) => hc(R(e, 0), R(t, 0), R(n, 0))), t("remap", (e, t, n, r, i, a) => gc(R(e, 0), R(t, 0), R(n, 1), R(r, 0), R(i, 1), !!a)), t("ease", (e, t) => mc(String(e ?? "linear"), R(t, 0))), t("approach", (e, t, n) => _c(R(e, 0), R(t, 0), R(n, 0))), t("angleDelta", (e, t) => vc(R(e, 0), R(t, 0))), t("angleLerp", (e, t, n) => yc(R(e, 0), R(t, 0), R(n, 0))), t("damp", (e, t, n, r, i, a) => bc(R(e, 0), R(t, 0), R(n, 0), R(r, .2), R(i, 1 / 60), R(a, Infinity)));
	let n = Math.PI / 180, r = (e) => Number.isFinite(e) ? Math.round(e * 1e6) / 1e6 + 0 : e;
	t("sin", (e) => r(Math.sin(R(e, 0) * n))), t("cos", (e) => r(Math.cos(R(e, 0) * n))), t("tan", (e) => r(Math.tan(R(e, 0) * n))), t("asin", (e) => r(Math.asin(Math.max(-1, Math.min(1, R(e, 0)))) / n)), t("acos", (e) => r(Math.acos(Math.max(-1, Math.min(1, R(e, 0)))) / n)), t("atan2", (e, t) => r(Math.atan2(R(e, 0), R(t, 0)) / n)), t("polar", (e, t, i, a) => {
		let o = R(e, 0), s = R(t, 0) * n;
		return [r(R(i, 0) + o * Math.cos(s)), r(R(a, 0) + o * Math.sin(s))];
	}), t("fsm", ds), t("hexDistance", (e, t) => $s(su(e, "$hexDistance"), su(t, "$hexDistance"))), t("hexNeighbors", (e) => ec(su(e, "$hexNeighbors"))), t("hexRing", (e, t) => nc(su(e, "$hexRing"), R(t, 1))), t("hexRange", (e, t) => rc(su(e, "$hexRange"), R(t, 1))), t("hexLine", (e, t) => ic(su(e, "$hexLine"), su(t, "$hexLine"))), t("hexToPixel", (e, t, n) => ac(su(e, "$hexToPixel"), R(t, 1), n === "flat" ? "flat" : "pointy").map(vl)), t("hexFromPixel", (e, t, n) => {
		let r = Array.isArray(e) ? e : [0, 0];
		return oc([R(r[0], 0), R(r[1], 0)], R(t, 1), n === "flat" ? "flat" : "pointy");
	}), t("graphPath", Ys), t("graphReach", (e, t, n) => Xs(e, t, R(n, Infinity))), t("topoSort", Zs);
}
// src/addons/interactive/helpers.ts
function uu(e) {
	let t = ((Number(e) || 0) >>> 0) + 1831565813 >>> 0, n = t;
	return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), {
		value: ((n ^ n >>> 14) >>> 0) / 4294967296,
		seed: t
	};
}
function du(e, t) {
	let n = uu(e), r = Math.max(1, Math.floor(Number(t) || 1));
	return {
		value: Math.floor(n.value * r),
		seed: n.seed
	};
}
function fu(e, t, n) {
	let r = Number(e), i = Number(t), a = Number(n);
	return Math.min(a, Math.max(i, r));
}
function pu(e) {
	let t = Math.max(0, Math.min(1e4, Math.floor(Number(e) || 0)));
	return Array.from({ length: t }, (e, t) => t);
}
function mu(e, t, n) {
	let r = String(t ?? "").split(".").filter(Boolean);
	if (!r.length) return n;
	let i = (e) => Array.isArray(e) ? e.slice() : e && typeof e == "object" ? { ...e } : e, a = i(e ?? {}), o = a;
	for (let e = 0; e < r.length - 1; e++) {
		let t = r[e], n = o[t];
		o[t] = i(n ?? (/^\d+$/.test(r[e + 1]) ? [] : {})), o = o[t];
	}
	return o[r[r.length - 1]] = n, a;
}
function hu(e, t, n = 0) {
	let r = Math.max(0, Math.min(256, Math.floor(Number(e) || 0))), i = Math.max(0, Math.min(256, Math.floor(Number(t) || 0))), a = Number(n) || 0;
	return Array.from({ length: i }, () => Array.from({ length: r }, () => a));
}
function gu(e) {
	if (!Array.isArray(e) || !e.length) return [];
	let t = e, n = t.length, r = Array.isArray(t[0]) ? t[0].length : 0, i = Array.from({ length: r }, () => Array.from({ length: n }, () => 0));
	for (let e = 0; e < n; e++) {
		let a = t[e];
		if (Array.isArray(a)) for (let t = 0; t < r; t++) i[t][n - 1 - e] = Number(a[t]) || 0;
	}
	return i;
}
function _u(e) {
	e.registerFunction("rand", uu), e.registerFunction("randInt", du), e.registerFunction("clamp", fu), e.registerFunction("range", pu), e.registerFunction("set", mu), e.registerFunction("matrix", hu), e.registerFunction("rotate", gu), lu(e), e.registerFunction("mondePlace", Ce), e.registerFunction("mondeRemove", fe), e.registerFunction("mondeParams", ve), e.registerFunction("mondeAdd", async (e, t, n) => (await import("./edit-add-GpV1U5IR.js")).mondeAdd(e, t, n)), e.registerFunction("mondeTurn", async (e, t, n, r) => (await import("./edit-add-GpV1U5IR.js")).mondeTurn(e, t, n, r));
}
// src/shared/perf.ts
var vu = /* @__PURE__ */ new Map(), yu = 0;
function bu(e, t) {
	if (yu === 0 || !Number.isFinite(t) || t < 0) return;
	let n = vu.get(e);
	n ? (n.n++, n.sum += t, t > n.max && (n.max = t)) : vu.set(e, {
		n: 1,
		sum: t,
		max: t
	});
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function z(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/interactive/store.ts
var xu = "sonic-store", Su = 262144, Cu = 8, wu = 5, Tu = 60, Eu = () => new Promise((e) => {
	if (typeof document > "u" || document.hidden) return e();
	let t = setTimeout(e, 60);
	requestAnimationFrame(() => setTimeout(() => (clearTimeout(t), e())));
}), B = class extends E {
	constructor(...e) {
		super(...e), this.id = "", this.dataProvider = "", this.initial = null, this.reducer = "", this.maxStateBytes = Su, this.budgetMs = Cu, this.history = 0, this.persist = "", this.historySkip = "", this.latest = "", this.pending = "", this.saveTimer = null, this.unwatchWrites = null, this.state = null, this.queue = [], this.evals = 0, this.draining = !1, this.compiled = null, this.historyStack = [], this.lastError = null, this.bootAction = "";
	}
	static {
		this.styles = D`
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
		this.unwatchWrites?.(), this.unwatchWrites = null, this.saveTimer && (clearTimeout(this.saveTimer), this.saveTimer = null, this.save()), this.id && ss(this.id), super.disconnectedCallback();
	}
	updated(e) {
		if (e.has("id") || e.has("reducer") || e.has("initial") || e.has("dataProvider")) {
			let t = e.get("id");
			typeof t == "string" && t && t !== this.id && ss(t), this.bootstrap();
		}
	}
	dpId() {
		return (this.dataProvider || this.id || "").trim();
	}
	bootstrap() {
		if (!this.id) return;
		this.compileReducer(), this.state = Au(this.restore() ?? this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish(), this.watchExternalWrites(), os({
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
				let t = Re(e);
				_u(t), t.assign("random", () => {
					throw Error("$random interdit dans un reducer (utiliser $rand)");
				}), t.assign("now", () => {
					throw Error("$now interdit dans un reducer (utiliser $action.t)");
				}), t.assign("shuffle", () => {
					throw Error("$shuffle interdit dans un reducer (utiliser $shuffled(liste, graine))");
				}), this.compiled = t;
			} catch (e) {
				this.fail(Du(e));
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
					e && (Ue(e, { on: !0 }), await Eu());
					let t = this.queue.shift();
					await this.apply(t), e && Ue(e, { on: !1 });
				}
			} finally {
				this.draining = !1;
			}
		}
	}
	syncFromProvider() {
		let e = this.dpId();
		if (e) try {
			this.state = Ou(this.state, He(e));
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
			bu(`store:${this.id || "?"}`, a);
			let o = this.evals++ < wu ? Math.max(this.budgetMs, Tu) : this.budgetMs;
			if (a > o) {
				this.fail(`budget ${o}ms dépassé (${a.toFixed(1)}ms) : action « ${e.type} » ignorée, augmenter budget-ms`);
				return;
			}
			if (i === void 0) return;
			let s = Au(i);
			if (Mu(s) > this.maxStateBytes) {
				this.fail(`état trop gros (max ${this.maxStateBytes} octets)`);
				return;
			}
			this.history > 0 && !this.skipsHistory(e.type) && (this.historyStack.push(this.state), this.historyStack.length > this.history && this.historyStack.shift()), this.state = s, this.lastError = null, this.publish();
		} catch (e) {
			this.fail(Du(e));
		}
	}
	reset() {
		this.state = Au(this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish();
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
		Ue(e, t), this.scheduleSave();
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
			let t = ze.get(e), n = !0, r = () => {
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
		F(this.id, e);
	}
	render() {
		return O``;
	}
};
z([A({ type: String })], B.prototype, "id", void 0), z([A({ type: String })], B.prototype, "dataProvider", void 0), z([A({ type: Object })], B.prototype, "initial", void 0), z([A({ type: String })], B.prototype, "reducer", void 0), z([A({
	type: Number,
	attribute: "max-state-bytes"
})], B.prototype, "maxStateBytes", void 0), z([A({
	type: Number,
	attribute: "budget-ms"
})], B.prototype, "budgetMs", void 0), z([A({ type: Number })], B.prototype, "history", void 0), z([A({ type: String })], B.prototype, "persist", void 0), z([A({
	type: String,
	attribute: "history-skip"
})], B.prototype, "historySkip", void 0), z([A({ type: String })], B.prototype, "latest", void 0), z([A({ type: String })], B.prototype, "pending", void 0), z([A({
	type: String,
	attribute: "boot-action"
})], B.prototype, "bootAction", void 0), B = z([k(xu)], B);
function Du(e) {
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
function Ou(e, t) {
	if (!e || typeof e != "object" || Array.isArray(e) || !t || typeof t != "object" || Array.isArray(t)) return e;
	let n = { ...t };
	return delete n.lastError, Ge() === We.Off ? Au(n) : JSON.parse(JSON.stringify(n));
}
function ku(e) {
	if (Array.isArray(e)) return !0;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function Au(e) {
	if (typeof e != "object" || !e) return typeof e == "number" ? Number.isFinite(e) ? e === 0 ? 0 : e : null : e;
	if (Object.isFrozen(e)) return e;
	if (!ku(e)) return Au(JSON.parse(JSON.stringify(e)));
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) {
		let n = e[t];
		e[t] = n === void 0 || typeof n == "function" || typeof n == "symbol" ? null : Au(n);
	}
	else {
		let t = e;
		for (let e of Object.keys(t)) {
			let n = t[e];
			n === void 0 || typeof n == "function" || typeof n == "symbol" ? delete t[e] : t[e] = Au(n);
		}
	}
	return Object.freeze(e);
}
var ju = /* @__PURE__ */ new WeakMap();
function Mu(e) {
	if (e == null) return 4;
	if (typeof e == "string") return JSON.stringify(e).length;
	if (typeof e != "object") return String(JSON.stringify(e)).length;
	let t = ju.get(e);
	if (t !== void 0) return t;
	let n = 2;
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) n += +!!t + Mu(e[t]);
	else {
		let t = !0;
		for (let r of Object.keys(e)) n += +!t + JSON.stringify(r).length + 1 + Mu(e[r]), t = !1;
	}
	return Object.isFrozen(e) && ju.set(e, n), n;
}
// src/shared/audio/dp.ts
function Nu(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var Pu = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function V(e, t) {
	let n = Ve(e), r = null, i = !1, a = (e) => {
		let n = Nu(e);
		r = Pu(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = Nu(n.get()), a = Pu(e);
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
// src/addons/interactive/keyboard.ts
var Fu = "sonic-keyboard", Iu = 256, Lu = 6e4;
function Ru(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, Iu)) if (typeof r == "string" && r) n[e] = r;
	else if (r && typeof r == "object" && typeof r.type == "string" && r.type) {
		let { type: t, payload: i } = r;
		n[e] = i === void 0 ? { type: t } : {
			type: t,
			payload: i
		};
	}
	return n;
}
function zu(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, Iu)) {
		if (!Array.isArray(r) || r.length < 2) continue;
		let [t, i] = [Number(r[0]), Number(r[1])];
		Number.isFinite(t) && Number.isFinite(i) && (n[e] = [Math.min(Lu, Math.max(0, t)), Math.min(Lu, Math.max(0, i))]);
	}
	return n;
}
function Bu(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = Ru(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = zu(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	for (let e of ["keyup", "disabled"]) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = Yo(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var H = class extends E {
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
		this.styles = D`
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
			keymap: Ru(this.keymap) ?? {},
			repeat: zu(this.repeat) ?? {},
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
			t && this.unsubs.push(V(t, (t) => {
				let { settings: n, invalid: r } = Bu(t);
				e === "control" ? this.fromControl = n : this.fromParams = n, this.invalid[e] = r, this.settings().disabled && this.releaseAll(), this.publish();
			}));
		}
	}
	publish() {
		let e = this.outDataProvider.trim();
		if (!e) return;
		let t = this.getState(), n = JSON.stringify(t);
		n !== this.published && (this.published = n, Ue(e, t));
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
		}, n === "repeat" && this.publish(), this.target && F(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return this.scope === "focus" ? O`<slot></slot>` : O``;
	}
};
z([A({ type: String })], H.prototype, "target", void 0), z([A({ type: Object })], H.prototype, "keymap", void 0), z([A({ type: String })], H.prototype, "scope", void 0), z([A({ type: Object })], H.prototype, "repeat", void 0), z([A({ type: Boolean })], H.prototype, "keyup", void 0), z([A({
	type: Boolean,
	attribute: "dispatch-event"
})], H.prototype, "dispatchEventFlag", void 0), z([A({ type: Boolean })], H.prototype, "disabled", void 0), z([A({ type: String })], H.prototype, "control", void 0), z([A({ type: String })], H.prototype, "params", void 0), z([A({
	type: String,
	attribute: "out-data-provider"
})], H.prototype, "outDataProvider", void 0), H = z([k(Fu)], H);
// src/shared/device/rumble.ts
var Vu = (e, t) => {
	let n = Number(e);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : t;
};
function Hu(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.duration ?? t.ms), r = t.pad, i = r == null || r === "" ? void 0 : Number(r);
	return {
		duration: Number.isFinite(n) && n > 0 ? Math.min(5e3, Math.round(n)) : 200,
		strong: Vu(t.strong, .8),
		weak: Vu(t.weak, .5),
		pad: i !== void 0 && Number.isInteger(i) && i >= 0 ? i : void 0
	};
}
function Uu(e) {
	let t = e;
	if (!t) return !1;
	let n = t.vibrationActuator;
	return n && typeof n.playEffect == "function" ? !Array.isArray(n.effects) || n.effects.includes("dual-rumble") : typeof t.hapticActuators?.[0]?.pulse == "function";
}
async function Wu(e, t) {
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
async function Gu(e) {
	let t = e, n = t.vibrationActuator;
	try {
		n && typeof n.reset == "function" ? await n.reset() : typeof t.hapticActuators?.[0]?.pulse == "function" && await t.hapticActuators[0].pulse(0, 1);
	} catch {}
}
function Ku(e) {
	return e === void 0 ? "Aucune manette visible : appuyer sur un de ses boutons pour la montrer au navigateur." : `Aucune manette n° ${e} : appuyer sur un de ses boutons pour la montrer au navigateur.`;
}
var qu = class {
	constructor(e) {
		this.onChange = e, this.seq = 0, this.running = 0;
	}
	get active() {
		return this.running > 0;
	}
	async play(e, t) {
		let n = ++this.seq, r = e.map((e) => Wu(e, t));
		this.running = e.length, this.onChange();
		let i = await Promise.allSettled(r);
		n === this.seq && (this.running = 0, this.onChange());
		let a = i.find((e) => e.status === "rejected");
		if (a) throw a.reason;
	}
	async stop(e) {
		this.seq++, await Promise.all(e.map((e) => Gu(e))), this.running = 0, this.onChange();
	}
	reset() {
		this.seq++, this.running = 0;
	}
}, Ju = "sonic-gamepad";
function Yu(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.deadzone !== void 0 && t.deadzone !== null && t.deadzone !== "") {
		let e = typeof t.deadzone == "boolean" ? void 0 : Xo(t.deadzone, 0, .95);
		e === void 0 ? r.push("deadzone") : n.deadzone = e;
	}
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = Ru(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = zu(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	return {
		settings: n,
		invalid: r
	};
}
var Xu = {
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
}, U = class extends E {
	constructor(...e) {
		super(...e), this.target = "", this.keymap = {
			"dpad-left": "left",
			"dpad-right": "right",
			"dpad-up": "rotate",
			"dpad-down": "soft-drop",
			a: "rotate",
			b: "drop",
			start: "pause"
		}, this.deadzone = .25, this.repeat = {}, this.dataProvider = "", this.outDataProvider = "", this.params = "", this.dispatchEventFlag = !1, this.control = "", this.connected = !1, this.raf = 0, this.prev = /* @__PURE__ */ new Map(), this.heldTimers = /* @__PURE__ */ new Map(), this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.published = "", this.unlistenControl = null, this.rumbleTrigger = new Jo(), this.stopTrigger = new Jo(), this.rumbleError = null, this.rumbles = new qu(() => this.publishStatus()), this.onConnect = () => this.scan(), this.onDisconnect = () => this.scan();
	}
	static {
		this.styles = D`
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
		e && (this.unlistenParams = V(e, (e) => {
			let { settings: t, invalid: n } = Yu(e);
			this.live = t, this.liveInvalid = n, this.publishStatus();
		}));
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, this.rumbleTrigger.reset(), this.stopTrigger.reset();
		let e = this.control.trim();
		e && (this.unlistenControl = V(e, (e) => {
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
		let t = Hu(e), n = t.pad ?? 0, r = typeof navigator.getGamepads == "function" ? this.padAt(n) : void 0;
		if (!r) return this.rumbleFailed(Ku(n));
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
			keymap: Ru(this.keymap) ?? {},
			repeat: zu(this.repeat) ?? {},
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
				supported: Uu(i),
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
			for (let n of e) Ue(n, t);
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
			let n = Xu[r];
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
		t && (n.repeat = !0), this.target && F(this.target, n), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: n,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return O``;
	}
};
z([A({ type: String })], U.prototype, "target", void 0), z([A({ type: Object })], U.prototype, "keymap", void 0), z([A({ type: Number })], U.prototype, "deadzone", void 0), z([A({ type: Object })], U.prototype, "repeat", void 0), z([A({ type: String })], U.prototype, "dataProvider", void 0), z([A({
	type: String,
	attribute: "out-data-provider"
})], U.prototype, "outDataProvider", void 0), z([A({ type: String })], U.prototype, "params", void 0), z([A({
	type: Boolean,
	attribute: "dispatch-event"
})], U.prototype, "dispatchEventFlag", void 0), z([A({ type: String })], U.prototype, "control", void 0), z([Fe()], U.prototype, "connected", void 0), U = z([k(Ju)], U);
var W = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t, Zu = (e) => Math.min(1, Math.max(0, e));
function Qu(e, t, n, r) {
	return {
		x: W(e),
		y: W(t),
		nx: W(n ? Zu(e / n) : 0, 4),
		ny: W(r ? Zu(t / r) : 0, 4)
	};
}
var $u = 100, ed = {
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
function td(e) {
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e < -Math.PI;) e += 2 * Math.PI;
	return e;
}
var nd = class {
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
		}, this.multi = !1, this.moved = !1, this.longFired = !1, this.panned = !1, this.lastTap = -Infinity, this.base = null, this.dragging = !1, this.dragDone = !1, this.lastDragMove = -Infinity, this.pendingDrag = null, this.samples = [], this.dragInfo = { ...ed }, this.lastOpts = null, this.scale = 1, this.rotation = 0;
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
			x: W(e),
			y: W(t),
			u: W(n.width ? e / n.width : 0, 4),
			v: W(n.height ? t / n.height : 0, 4)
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
					cx: W(e.x),
					cy: W(e.y)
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
				let t = this.base.scale * (e.d / this.base.d), n = this.base.rotation + td(e.a - this.base.a), a = t / this.scale, o = n - this.rotation;
				this.scale = t, this.rotation = n, (a !== 1 || o !== 0) && r.push({
					type: "pinch",
					payload: {
						scale: W(t, 4),
						dScale: W(a, 5),
						rotation: W(n, 4),
						dRotation: W(o, 5),
						cx: W(i.x),
						cy: W(i.y)
					}
				});
			}
		}
		let a = i.x - this.lastCentroid.x, o = i.y - this.lastCentroid.y;
		return this.lastCentroid = i, this.total.dx += a, this.total.dy += o, (Math.hypot(e.x - this.start.x, e.y - this.start.y) > 10 || this.multi) && (this.moved = !0), t.pan && (a !== 0 || o !== 0) && (this.panned = !0, r.push({
			type: "pan",
			payload: {
				dx: W(a),
				dy: W(o),
				x: W(i.x),
				y: W(i.y)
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
			vx: W((n.x - t.x) / r * 1e3),
			vy: W((n.y - t.y) / r * 1e3)
		};
	}
	sample(e) {
		for (this.samples.push({
			x: e.x,
			y: e.y,
			t: e.t
		}); this.samples.length > 2 && e.t - this.samples[0].t > $u;) this.samples.shift();
	}
	dragPayload(e, t, n) {
		let r = this.velocity(), i = {
			...Qu(e, t, n.width, n.height),
			dx: W(e - this.start.x),
			dy: W(t - this.start.y),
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
				payload: Qu(this.start.x, this.start.y, t.width, t.height)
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
		n && (this.sample(n), (this.dragInfo.x !== W(n.x) || this.dragInfo.y !== W(n.y)) && (this.pendingDrag = this.dragPayload(n.x, n.y, e))), this.pendingDrag && r.push({
			type: "drag:move",
			payload: this.pendingDrag
		}), this.pendingDrag = null, this.dragging = !1, this.dragDone = !0;
		let i = {
			...this.dragInfo,
			start: Qu(this.start.x, this.start.y, e.width, e.height)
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
				scale: W(this.scale, 4),
				rotation: W(this.rotation, 4)
			}
		}), this.base = null) : t.pinch && this.pointers.size >= 2 && this.rebase(), this.pointers.size > 0) return this.lastCentroid = this.centroid(), r;
		let i = e.x - this.start.x, a = e.y - this.start.y, o = Math.hypot(i, a), s = Math.max(1, e.t - this.start.t);
		t.pan && this.panned && r.push({
			type: "pan-end",
			payload: {
				dx: W(this.total.dx),
				dy: W(this.total.dy),
				vx: W(this.total.dx / s * 1e3),
				vy: W(this.total.dy / s * 1e3)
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
				let n = Math.abs(i) > Math.abs(a) ? i > 0 ? "swipe-right" : "swipe-left" : a > 0 ? "swipe-down" : "swipe-up", o = Qu(this.start.x, this.start.y, t.width, t.height);
				r.push({
					type: n,
					payload: {
						...o,
						dx: W(i),
						dy: W(a),
						start: o,
						end: Qu(e.x, e.y, t.width, t.height)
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
				scale: W(this.scale, 4),
				dScale: W(r, 5),
				rotation: W(this.rotation, 4),
				dRotation: 0,
				cx: W(t),
				cy: W(n)
			}
		};
	}
	cancel(e) {
		let t = [], n = e ?? this.lastOpts;
		return this.dragging && n && t.push(...this.endDrag(n, !0)), this.dragging = !1, this.base && t.push({
			type: "pinch-end",
			payload: {
				scale: W(this.scale, 4),
				rotation: W(this.rotation, 4)
			}
		}), this.pointers.clear(), this.base = null, t;
	}
	state() {
		let e = this.centroid();
		return {
			active: this.active,
			pointers: this.pointers.size,
			scale: W(this.scale, 4),
			rotation: W(this.rotation, 4),
			panX: W(this.total.dx),
			panY: W(this.total.dy),
			x: W(e.x),
			y: W(e.y),
			drag: { ...this.dragInfo }
		};
	}
};
function rd(e) {
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		if (e && e.type === n.type && n.payload && e.payload) {
			if (n.type === "pan") {
				e.payload = {
					...n.payload,
					dx: W(Number(e.payload.dx) + Number(n.payload.dx)),
					dy: W(Number(e.payload.dy) + Number(n.payload.dy))
				};
				continue;
			}
			if (n.type === "pinch") {
				e.payload = {
					...n.payload,
					dScale: W(Number(e.payload.dScale) * Number(n.payload.dScale), 5),
					dRotation: W(Number(e.payload.dRotation) + Number(n.payload.dRotation), 5)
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
var id = /* @__PURE__ */ new Set([
	"pan",
	"pinch",
	"drag",
	"drag:move"
]), ad = "sonic-gesture", od = [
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
], sd = [
	"drag",
	"pan",
	"pinch",
	"wheel",
	"press",
	"dragEvents"
], cd = /* @__PURE__ */ new Set([
	"tap",
	"double-tap",
	"long-press"
]);
function ld(e) {
	if (!cd.has(e.type) || !e.payload || "nx" in e.payload) return e;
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
var ud = /* @__PURE__ */ new Set([
	"pan",
	"pan-end",
	"pinch-start",
	"pinch",
	"pinch-end"
]);
function dd(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let [e, i, a] of od) {
		let o = t[e];
		if (o == null || o === "") continue;
		let s = typeof o == "boolean" ? void 0 : Xo(o, i, a);
		s === void 0 ? r.push(e) : n[e] = s;
	}
	for (let e of sd) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = Yo(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var G = class extends E {
	constructor(...e) {
		super(...e), this.target = "", this.swipeThreshold = 40, this.longPressMs = 450, this.doubleTapMs = 280, this.drag = !1, this.pan = !1, this.pinch = !1, this.wheel = !1, this.press = !1, this.dragEvents = !1, this.rate = 30, this.scrollAxis = "", this.passthrough = !1, this.stateProvider = "", this.dispatchEventFlag = !1, this.params = "", this.live = {}, this.unlistenParams = null, this.tracker = new nd(), this.longTimer = null, this.queue = [], this.frame = null, this.pressed = /* @__PURE__ */ new Set(), this.onDown = (e) => {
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
		this.styles = D`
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
		e && (this.unlistenParams = V(e, (e) => {
			this.live = dd(e).settings;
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
			let e = ld(t);
			id.has(e.type) ? (this.queue.push(e), this.frame ??= requestAnimationFrame(() => this.flush())) : (this.flush(), this.emit(e), this.publishState());
		}
	}
	passthroughFilter(e) {
		this.tracker.size >= 2 && (this.multi = !0);
		let t = e.filter((e) => {
			let t = e.payload;
			return e.type === "pinch" && t?.source === "wheel" || this.multi && ud.has(e.type);
		});
		return this.tracker.size === 0 && (this.multi = !1), t;
	}
	flush() {
		if (this.frame != null && (cancelAnimationFrame(this.frame), this.frame = null), !this.queue.length) return;
		let e = rd(this.queue);
		this.queue = [];
		for (let t of e) this.emit(t);
		this.publishState();
	}
	publishState() {
		this.stateProvider && Ue(this.stateProvider, this.tracker.state());
	}
	emit(e) {
		this.target && F(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
		return O`<slot></slot>`;
	}
};
z([A({ type: String })], G.prototype, "target", void 0), z([A({
	type: Number,
	attribute: "swipe-threshold"
})], G.prototype, "swipeThreshold", void 0), z([A({
	type: Number,
	attribute: "long-press-ms"
})], G.prototype, "longPressMs", void 0), z([A({
	type: Number,
	attribute: "double-tap-ms"
})], G.prototype, "doubleTapMs", void 0), z([A({ type: Boolean })], G.prototype, "drag", void 0), z([A({ type: Boolean })], G.prototype, "pan", void 0), z([A({ type: Boolean })], G.prototype, "pinch", void 0), z([A({ type: Boolean })], G.prototype, "wheel", void 0), z([A({ type: Boolean })], G.prototype, "press", void 0), z([A({
	type: Boolean,
	attribute: "drag-events"
})], G.prototype, "dragEvents", void 0), z([A({ type: Number })], G.prototype, "rate", void 0), z([A({
	type: String,
	reflect: !0,
	attribute: "scroll"
})], G.prototype, "scrollAxis", void 0), z([A({ type: Boolean })], G.prototype, "passthrough", void 0), z([A({
	type: String,
	attribute: "state-provider"
})], G.prototype, "stateProvider", void 0), z([A({
	type: Boolean,
	attribute: "dispatch-event"
})], G.prototype, "dispatchEventFlag", void 0), z([A({ type: String })], G.prototype, "params", void 0), G = z([k(ad)], G);
// src/shared/dp-path.ts
function fd(e) {
	return e.includes(".") ? Ve(e) : qe.get(e);
}
// src/addons/interactive/action.ts
var pd = "sonic-action", md = class extends E {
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
		this.styles = D`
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
		e && (t.repeat = !0), this.target && F(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
			t = JSON.parse(JSON.stringify(fd(e).get() ?? null));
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
		return O`<slot
      @click=${this.onClick}
      @pointerdown=${this.onPointerDown}
      @touchstart=${this.onTouchStart}
      @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerUp}
    ></slot>`;
	}
};
z([A({ type: String })], md.prototype, "target", void 0), z([A({ type: String })], md.prototype, "type", void 0), z([A({ type: Object })], md.prototype, "payload", void 0), z([A({
	type: String,
	attribute: "payload-from"
})], md.prototype, "payloadFrom", void 0), z([A({
	type: String,
	attribute: "hold-repeat"
})], md.prototype, "holdRepeat", void 0), z([A({ type: String })], md.prototype, "trigger", void 0), z([A({
	type: Boolean,
	attribute: "dispatch-event"
})], md.prototype, "dispatchEventFlag", void 0), md = z([k(pd)], md);
// src/addons/interactive/ticker.ts
var hd = "sonic-ticker", gd = 3e4, _d = class extends E {
	constructor(...e) {
		super(...e), this.target = "", this.interval = 500, this.intervalKey = "", this.runningKey = "", this.mode = "interval", this.background = !1, this.patient = !1, this.since = "", this.dispatchEventFlag = !1, this.timer = null, this.raf = 0, this.last = 0, this.acc = 0, this.onVis = () => {
			this.background && this.mode === "interval" || (document.hidden ? this.stop() : this.restart());
		};
	}
	static {
		this.styles = D`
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
					t < r || (t = this.since ? Math.max(0, r - gd) : 0, this.emit(1e3));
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
			let t = He(this.target), n = this.path(t, this.intervalKey);
			typeof n == "number" && Number.isFinite(n) && (e = n);
		} catch {}
		return Math.max(16, e);
	}
	isRunning() {
		if (!this.runningKey || !this.target) return !0;
		try {
			let e = He(this.target);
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
		this.target && F(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return O``;
	}
};
z([A({ type: String })], _d.prototype, "target", void 0), z([A({ type: Number })], _d.prototype, "interval", void 0), z([A({
	type: String,
	attribute: "interval-key"
})], _d.prototype, "intervalKey", void 0), z([A({
	type: String,
	attribute: "running-key"
})], _d.prototype, "runningKey", void 0), z([A({ type: String })], _d.prototype, "mode", void 0), z([A({ type: Boolean })], _d.prototype, "background", void 0), z([A({ type: Boolean })], _d.prototype, "patient", void 0), z([A({ type: String })], _d.prototype, "since", void 0), z([A({
	type: Boolean,
	attribute: "dispatch-event"
})], _d.prototype, "dispatchEventFlag", void 0), _d = z([k(hd)], _d);
// src/addons/interactive/trigger-core.ts
function vd(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = e;
	for (let e of n.split(".")) {
		if (typeof r != "object" || !r || e === "__proto__" || e === "constructor" || e === "prototype") return;
		r = r[e];
	}
	return r;
}
function yd(e) {
	return typeof e == "string" ? e !== "" && e !== "false" && e !== "0" : !!e;
}
function bd(e, t) {
	let n = (e) => Number(e), r = [];
	t.equals !== "" && r.push(String(e) === t.equals), t.not !== "" && r.push(e != null && String(e) !== t.not);
	let i = (t, r) => {
		let i = typeof e == "number" ? e : e == null || e === "" ? NaN : Number(e);
		return Number.isFinite(i) && Number.isFinite(n(t)) && r(i, n(t));
	};
	return t.gt !== "" && r.push(i(t.gt, (e, t) => e > t)), t.gte !== "" && r.push(i(t.gte, (e, t) => e >= t)), t.lt !== "" && r.push(i(t.lt, (e, t) => e < t)), t.lte !== "" && r.push(i(t.lte, (e, t) => e <= t)), (t.truthy || r.length === 0) && r.push(yd(e)), r.every(Boolean);
}
var xd = class {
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
}, Sd = (e) => e < 0 ? 0 : e > 1 ? 1 : e, Cd = .5, wd = .02, Td = class {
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
			vel: Sd(Math.abs(this.speed) / e),
			peak: t,
			peakVel: Sd(t / e),
			moving: Math.abs(this.speed) > wd * e
		};
	}
	update(e, t) {
		this.lastValues = t;
		let n = this.prev ? (e - this.prevT) / 1e3 : 0;
		if (!this.prev || this.prev.length !== t.length || n <= 0 || n > Cd) return this.prev = t, this.prevT = e, this.lastT = e, this.speed = 0, this.accel = 0, this.peaks = [], this.output();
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
function Ed(e, t, n, r) {
	let i = Math.round(Math.min(t, n)), a = Math.round(Math.max(t, n)), o = i + Sd(Number.isFinite(e) ? e : 0) * (a - i), s = Math.round(o);
	if (!r || r.length === 0) return Math.max(i, Math.min(a, s));
	let c = new Set(r.map((e) => (Math.round(e) % 12 + 12) % 12)), l = Math.max(i, Math.min(a, s)), u = Infinity;
	for (let e = i; e <= a; e++) {
		if (!c.has((e - i) % 12)) continue;
		let t = Math.abs(e - o);
		t < u && (u = t, l = e);
	}
	return l;
}
function Dd(e) {
	let t = e.split(",").map((e) => Number(e.trim()));
	if (t.length === 2 && t.every((e) => Number.isFinite(e) && e >= 0 && e <= 127)) return [t[0], t[1]];
}
function Od(e) {
	let t = e.trim();
	if (!t) return;
	let n = t.split(",").map((e) => Number(e.trim()));
	return n.every((e) => Number.isFinite(e)) ? n : void 0;
}
// src/addons/interactive/trigger.ts
var kd = "sonic-trigger", Ad = 100, jd = 2e3, Md = [
	"equals",
	"not",
	"gt",
	"gte",
	"lt",
	"lte"
], Nd = [
	"gt",
	"gte",
	"lt",
	"lte"
], Pd = 36e5;
function Fd(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of Md) {
		if (!(e in t)) continue;
		let i = t[e];
		i === null || i === "" ? n[e] = "" : typeof i == "string" || typeof i == "number" && Number.isFinite(i) || typeof i == "boolean" ? n[e] = String(i) : r.push(e);
	}
	let i = Yo(t.truthy);
	i !== void 0 && (n.truthy = i);
	let a = Xo(t.holdMs, 0, Pd);
	a !== void 0 && (n.holdMs = a);
	let o = Xo(t.cooldownMs, 0, Pd);
	o !== void 0 && (n.cooldownMs = o), t.mode === "edge" || t.mode === "repeat" ? n.mode = t.mode : t.mode !== void 0 && t.mode !== null && t.mode !== "" && r.push("mode");
	let s = Yo(t.disabled);
	return s !== void 0 && (n.disabled = s), {
		settings: n,
		invalid: r
	};
}
var K = class extends E {
	constructor(...e) {
		super(...e), this.source = "", this.key = "", this.equals = "", this.not = "", this.gt = "", this.gte = "", this.lt = "", this.lte = "", this.truthy = !1, this.holdMs = 0, this.cooldownMs = 1e3, this.mode = "edge", this.target = "", this.type = "trigger", this.endType = "", this.payload = "", this.disabled = !1, this.emit = "", this.emitProvider = "", this.emitTrigger = "", this.note = "60", this.noteKey = "", this.noteRange = "48,72", this.scale = "", this.velSource = "", this.velKey = "vel", this.velMin = .3, this.durS = .25, this.ch = 0, this.stateProvider = "", this.outDataProvider = "", this.params = "", this.machine = new xd({
			holdMs: 0,
			cooldownMs: 1e3,
			mode: "edge"
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.velData = void 0, this.unlistenVel = null, this.emitCount = 0, this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.held = null, this.lastNote = null, this.lastVel = 0;
	}
	static {
		this.styles = D`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenVelocity(), this.listenParams(), this.initEmit(), this.timer = window.setInterval(() => this.evaluate(), Ad);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenVel?.(), this.unlistenVel = null, this.unlistenParams?.(), this.unlistenParams = null, this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]), this.held = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen(), e.has("velSource") && this.listenVelocity(), e.has("emitTrigger") && this.initEmit(), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("disabled") && this.settings().disabled && this.suspend(), (e.has("stateProvider") || e.has("outDataProvider")) && (this.published = "", this.publish(vd(this.data, this.key)));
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
		e && (this.unlistenParams = V(e, (e) => {
			let t = this.settings().disabled, { settings: n, invalid: r } = Fd(e);
			this.live = n, this.liveInvalid = r, !t && this.settings().disabled && this.suspend(), this.evaluate();
		}));
	}
	configError(e) {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		for (let t of Nd) if (e[t] !== "" && !Number.isFinite(Number(e[t]))) return `${t} : nombre attendu (reçu "${e[t]}")`;
		if (this.mode !== "edge" && this.mode !== "repeat" && this.live.mode === void 0) return `mode inconnu : "${String(this.mode)}" (edge | repeat)`;
		let t = this.payload.trim();
		if (t) {
			if (t.length > jd) return `payload trop long (> ${jd} caractères) : ignoré`;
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
		return O``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = V(e, (e) => {
			this.data = e, this.evaluate();
		}));
	}
	listenVelocity() {
		this.unlistenVel?.(), this.unlistenVel = null, this.velData = void 0;
		let e = this.velSource.trim();
		e && (this.unlistenVel = V(e, (e) => {
			this.velData = e;
		}));
	}
	initEmit() {
		let e = this.emitTrigger.trim();
		e && Ue(e, this.emitCount);
	}
	velocity() {
		let e = Math.min(1, Math.max(0, Number(this.velMin) || 0));
		if (!this.velSource.trim()) return e > 0 ? e : .8;
		let t = vd(this.velSource.trim() === this.source.trim() ? this.data : this.velData, this.velKey.trim() || "vel"), n = typeof t == "number" ? t : Number(t), r = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
		return Math.round((e + (1 - e) * r) * 1e3) / 1e3;
	}
	pickNote(e) {
		let t = this.noteKey.trim();
		if (!t) {
			let e = Number(this.note);
			return Number.isFinite(e) && String(this.note).trim() !== "" ? Math.round(e) : this.note.trim() || 60;
		}
		let n = vd(e, t), r = typeof n == "number" ? n : Number(n), [i, a] = Dd(this.noteRange) ?? [48, 72];
		return Ed(r, i, a, Od(this.scale));
	}
	emitEvents(e) {
		let t = this.emitProvider.trim();
		if (!t || !e.length) return;
		Ue(t, e);
		let n = this.emitTrigger.trim();
		n && Ue(n, ++this.emitCount);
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
		let n = vd(this.data, this.key), r = !t.disabled && bd(n, t), i = this.machine.step(e, r), a = this.target.trim();
		for (let e of i) e === "fire" ? this.emitFire(this.data) : this.emitEnd(), a && (e === "fire" ? F(a, {
			type: this.type || "trigger",
			payload: this.buildPayload(n)
		}) : this.endType.trim() && F(a, {
			type: this.endType.trim(),
			payload: { value: n }
		}));
		this.publish(n);
	}
	buildPayload(e) {
		let t = {}, n = this.payload.trim();
		if (n && n.length <= jd) try {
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
			value: vd(this.data, this.key) ?? null,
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
			for (let e of t) Ue(e, n);
		}
	}
};
z([A({ type: String })], K.prototype, "source", void 0), z([A({ type: String })], K.prototype, "key", void 0), z([A({ type: String })], K.prototype, "equals", void 0), z([A({ type: String })], K.prototype, "not", void 0), z([A({ type: String })], K.prototype, "gt", void 0), z([A({ type: String })], K.prototype, "gte", void 0), z([A({ type: String })], K.prototype, "lt", void 0), z([A({ type: String })], K.prototype, "lte", void 0), z([A({ type: Boolean })], K.prototype, "truthy", void 0), z([A({
	type: Number,
	attribute: "hold-ms"
})], K.prototype, "holdMs", void 0), z([A({
	type: Number,
	attribute: "cooldown-ms"
})], K.prototype, "cooldownMs", void 0), z([A({ type: String })], K.prototype, "mode", void 0), z([A({ type: String })], K.prototype, "target", void 0), z([A({ type: String })], K.prototype, "type", void 0), z([A({
	type: String,
	attribute: "end-type"
})], K.prototype, "endType", void 0), z([A({ type: String })], K.prototype, "payload", void 0), z([A({ type: Boolean })], K.prototype, "disabled", void 0), z([A({ type: String })], K.prototype, "emit", void 0), z([A({
	type: String,
	attribute: "emit-provider"
})], K.prototype, "emitProvider", void 0), z([A({
	type: String,
	attribute: "emit-trigger"
})], K.prototype, "emitTrigger", void 0), z([A({ type: String })], K.prototype, "note", void 0), z([A({
	type: String,
	attribute: "note-key"
})], K.prototype, "noteKey", void 0), z([A({
	type: String,
	attribute: "note-range"
})], K.prototype, "noteRange", void 0), z([A({ type: String })], K.prototype, "scale", void 0), z([A({
	type: String,
	attribute: "vel-source"
})], K.prototype, "velSource", void 0), z([A({
	type: String,
	attribute: "vel-key"
})], K.prototype, "velKey", void 0), z([A({
	type: Number,
	attribute: "vel-min"
})], K.prototype, "velMin", void 0), z([A({
	type: Number,
	attribute: "dur-s"
})], K.prototype, "durS", void 0), z([A({ type: Number })], K.prototype, "ch", void 0), z([A({
	type: String,
	attribute: "state-provider"
})], K.prototype, "stateProvider", void 0), z([A({
	type: String,
	attribute: "out-data-provider"
})], K.prototype, "outDataProvider", void 0), z([A({ type: String })], K.prototype, "params", void 0), K = z([k(kd)], K);
// src/addons/interactive/motion.ts
var Id = "sonic-motion", Ld = 50, Rd = 6e4, zd = [
	"smoothMs",
	"speedMax",
	"idleMs",
	"peakMs"
];
function Bd(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of zd) {
		let i = t[e];
		if (i == null || i === "") continue;
		let a = e === "speedMax" ? Xo(i, .001, 1e6) : Xo(i, 0, Rd);
		a === void 0 || typeof i == "boolean" || typeof i == "object" ? r.push(e) : n[e] = a;
	}
	return {
		settings: n,
		invalid: r
	};
}
var Vd = {
	value: 0,
	values: [],
	speed: 0,
	accel: 0,
	vel: 0,
	peak: 0,
	peakVel: 0,
	moving: !1
}, Hd = class extends E {
	constructor(...e) {
		super(...e), this.source = "", this.keys = "", this.smoothMs = 60, this.speedMax = 2, this.idleMs = 120, this.peakMs = 150, this.outDataProvider = "", this.params = "", this.tracker = new Td({
			smoothMs: 60,
			speedMax: 2,
			idleMs: 120,
			peakMs: 150
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.last = Vd, this.live = {}, this.liveInvalid = [], this.unlistenParams = null;
	}
	static {
		this.styles = D`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenParams(), this.publish(this.last), this.timer = window.setInterval(() => this.idle(), Ld);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenParams?.(), this.unlistenParams = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("keys")) && (this.tracker.reset(), this.last = Vd, this.listen(), this.publish(this.last)), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("outDataProvider") && (this.published = "", this.publish(this.last));
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = V(e, (e) => {
			let { settings: t, invalid: n } = Bd(e);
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
		return O``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = V(e, (e) => {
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
			let t = vd(this.data, e), r = typeof t == "number" ? t : t == null || t === "" ? NaN : Number(t);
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
		i !== this.published && (this.published = i, Ue(t, r));
	}
};
z([A({ type: String })], Hd.prototype, "source", void 0), z([A({ type: String })], Hd.prototype, "keys", void 0), z([A({
	type: Number,
	attribute: "smooth-ms"
})], Hd.prototype, "smoothMs", void 0), z([A({
	type: Number,
	attribute: "speed-max"
})], Hd.prototype, "speedMax", void 0), z([A({
	type: Number,
	attribute: "idle-ms"
})], Hd.prototype, "idleMs", void 0), z([A({
	type: Number,
	attribute: "peak-ms"
})], Hd.prototype, "peakMs", void 0), z([A({
	type: String,
	attribute: "out-data-provider"
})], Hd.prototype, "outDataProvider", void 0), z([A({ type: String })], Hd.prototype, "params", void 0), Hd = z([k(Id)], Hd);
// src/addons/interactive/matrix.ts
var Ud = "sonic-matrix";
function Wd(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function Gd(e, t) {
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
function Kd(e) {
	let t = (e ?? "").trim();
	if (!t) return;
	let n = Number(t);
	return Number.isFinite(n) ? n : t;
}
var q = class extends Je(E) {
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
		this.styles = D`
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
		let e = this.props, t = e ? Wd(e, this.key) : void 0;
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
		let e = this.props, t = e ? Wd(e, this.ghostKey) : void 0;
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
			let e = this.props, t = e ? Wd(e, this.labelKey) : void 0;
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
		}, o = Kd(this.paintValue);
		o !== void 0 && (a.paint = o);
		let s = {
			type: "matrix:cell",
			payload: a
		};
		this.target && F(this.target, s), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: s,
			bubbles: !0,
			composed: !0
		}));
	}
	paintTo(e) {
		let t = this.stroke;
		if (!t) return;
		let n = this.readGrid()[0]?.length ?? 0, r = t.last ? Gd(t.last, e) : [e];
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
		return O`<canvas
      @click=${this.onClick}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onUp}
    ></canvas>`;
	}
};
z([A({ type: String })], q.prototype, "key", void 0), z([A({ type: Number })], q.prototype, "cols", void 0), z([A({ type: Object })], q.prototype, "palette", void 0), z([A({ type: String })], q.prototype, "cell", void 0), z([A({ type: Number })], q.prototype, "gap", void 0), z([A({ type: Number })], q.prototype, "radius", void 0), z([A({
	type: String,
	attribute: "ghost-key"
})], q.prototype, "ghostKey", void 0), z([A({
	type: String,
	attribute: "label-key"
})], q.prototype, "labelKey", void 0), z([A({ type: String })], q.prototype, "target", void 0), z([A({
	type: String,
	reflect: !0
})], q.prototype, "emit", void 0), z([A({
	type: Boolean,
	reflect: !0
})], q.prototype, "paint", void 0), z([A({
	type: String,
	attribute: "paint-value"
})], q.prototype, "paintValue", void 0), z([A({
	type: Boolean,
	attribute: "dispatch-event"
})], q.prototype, "dispatchEventFlag", void 0), z([Pe("canvas")], q.prototype, "canvas", void 0), q = z([k(Ud)], q);
// src/addons/interactive/notify.ts
var qd = "sonic-notify", Jd = [
	"success",
	"error",
	"warning",
	"info"
];
function Yd(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function Xd(e, t = {}) {
	if (e == null || e === !1 || e === "") return [];
	if (Array.isArray(e)) return e.flatMap((e) => Xd(e, t));
	if (typeof e == "string" || typeof e == "number") return [{
		...t,
		text: String(e).slice(0, 500)
	}];
	if (typeof e != "object") return [];
	let n = e, r = n.text ?? n.message ?? n.content ?? n.error;
	if (typeof r != "string" || !r.trim()) return [];
	let i = typeof n.status == "string" && Jd.includes(n.status) ? n.status : t.status;
	return [{
		text: r.slice(0, 500),
		label: typeof n.label == "string" ? n.label.slice(0, 120) : t.label,
		status: i,
		preserve: typeof n.preserve == "boolean" ? n.preserve : t.preserve
	}];
}
var Zd = class extends E {
	constructor(...e) {
		super(...e), this.watch = "", this.status = "", this.label = "", this.preserve = !1, this.initial = !1, this.off = null, this.last = null, this.primed = !1;
	}
	static {
		this.styles = D`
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
		e && (this.off = V(e, (e) => this.onValue(e)), queueMicrotask(() => {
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
		let n = Xd(e).length === 0;
		if (t === this.last || (this.last = n ? null : t, !this.primed || n)) return;
		let r = {
			status: Jd.includes(this.status) ? this.status : void 0,
			label: this.label || void 0,
			preserve: this.preserve || void 0
		};
		for (let t of Xd(e, r)) Ye.add({
			text: Yd(t.text),
			...t.label ? { label: Yd(t.label) } : {},
			...t.status ? { status: t.status } : {},
			...t.preserve ? { preserve: !0 } : {}
		});
	}
};
z([A({ type: String })], Zd.prototype, "watch", void 0), z([A({ type: String })], Zd.prototype, "status", void 0), z([A({ type: String })], Zd.prototype, "label", void 0), z([A({ type: Boolean })], Zd.prototype, "preserve", void 0), z([A({ type: Boolean })], Zd.prototype, "initial", void 0), Zd = z([k(qd)], Zd);
// src/addons/interactive/css-vars.ts
var Qd = "sonic-css-vars", $d = /^--sc-[a-z0-9-]{1,40}$/, ef = "var\\(--sc-[a-z0-9-]{1,40}\\)", tf = "#[0-9a-f]{3,8}", nf = RegExp(`^(${tf}|rgba?\\(\\s*[0-9.,%\\s/]{3,40}\\)|hsla?\\(\\s*[0-9a-z.,%\\s/]{3,40}\\)|[a-z]{3,24}|${ef}|color-mix\\(in srgb,\\s*(${ef}|${tf})\\s+[0-9]{1,3}%,\\s*(${ef}|${tf}|transparent)\\s*\\))$`, "i"), rf = /^--sc-([a-z]{1,12}-)?rounded(-[a-z0-9]{1,8})?$/, af = RegExp(`^(0|[0-9]{1,3}(\\.[0-9]{1,3})?(px|rem|em|%)|${ef})$`);
function of(e, t) {
	return e === "color-scheme" ? t === "light" || t === "dark" || t === "light dark" : $d.test(e) ? typeof t == "number" ? Number.isFinite(t) : typeof t != "string" || t.length > 120 ? !1 : rf.test(e) ? af.test(t.trim()) : nf.test(t.trim()) : !1;
}
var sf = class extends E {
	constructor(...e) {
		super(...e), this.source = "", this.global = !1, this.off = null, this.applied = /* @__PURE__ */ new Set();
	}
	static {
		this.styles = D`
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
			this.off = V(e, (e) => this.apply(e));
			try {
				this.apply(Nu(Ve(e).get?.()));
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
			for (let [r, i] of Object.entries(e)) if (of(r, i)) {
				for (let e of n) e.style.setProperty(r, typeof i == "string" ? i.trim() : String(i));
				t.add(r);
			}
		}
		for (let e of this.applied) if (!t.has(e)) for (let t of n) t.style.removeProperty(e);
		this.applied = t;
	}
	render() {
		return O`<slot></slot>`;
	}
};
z([A({ type: String })], sf.prototype, "source", void 0), z([A({ type: Boolean })], sf.prototype, "global", void 0), sf = z([k(Qd)], sf);
// src/addons/interactive/slider.ts
var J = class extends E {
	constructor(...e) {
		super(...e), this.formDataProvider = "", this.name = "", this.label = "", this.unit = "", this.min = 0, this.max = 100, this.step = 1, this.decimals = -1, this.disabled = !1, this.noGrouping = !1, this.value = NaN, this.displayFactor = 1, this.displayOffset = 0, this.current = null, this.stop = null, this.path = "";
	}
	static {
		this.styles = D`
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
		return this.formDataProvider?.trim() || Xe.getAncestorAttributeValue(this, "formDataProvider") || Xe.getAncestorAttributeValue(this, "dataProvider") || "";
	}
	bind() {
		let e = this.providerId(), t = this.name?.trim(), n = e && t ? `${e}.${t}` : "";
		n === this.path && this.stop || (this.stop?.(), this.stop = null, this.path = n, n && (this.stop = V(n, (e) => {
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
		this.current = n, Ve(this.path).set(n), this.dispatchEvent(new CustomEvent("sonic-slider", {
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
		return O`
      <div class="head" part="head">
        ${this.label ? O`<span class="lab" part="label">${this.label}</span>` : Me}
        <span class="val" part="value">${i}${this.unit ? O`<span class="unit">${a}</span>` : Me}</span>
      </div>
      <input part="input" type="range" .min=${String(this.min)} .max=${String(this.max)} .step=${String(this.step)} .value=${String(t)}
        ?disabled=${this.disabled} aria-label=${this.label || this.name} aria-valuetext=${i + a} @input=${(e) => this.onInput(e)} />
    `;
	}
};
z([A({ type: String })], J.prototype, "formDataProvider", void 0), z([A({ type: String })], J.prototype, "name", void 0), z([A({ type: String })], J.prototype, "label", void 0), z([A({ type: String })], J.prototype, "unit", void 0), z([A({ type: Number })], J.prototype, "min", void 0), z([A({ type: Number })], J.prototype, "max", void 0), z([A({ type: Number })], J.prototype, "step", void 0), z([A({ type: Number })], J.prototype, "decimals", void 0), z([A({
	type: Boolean,
	reflect: !0
})], J.prototype, "disabled", void 0), z([A({
	type: Boolean,
	attribute: "no-grouping"
})], J.prototype, "noGrouping", void 0), z([A({ type: Number })], J.prototype, "value", void 0), z([A({
	type: Number,
	attribute: "display-factor"
})], J.prototype, "displayFactor", void 0), z([A({
	type: Number,
	attribute: "display-offset"
})], J.prototype, "displayOffset", void 0), z([Fe()], J.prototype, "current", void 0), J = z([k("sonic-slider")], J);
// src/addons/interactive/drag-core.ts
function cf(e, t, n) {
	return e * e + t * t > n * n;
}
function lf(e, t, n, r) {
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
function uf(e, t) {
	return e ? t && e.id === t ? "origin" : e.disabled ? "blocked" : "valid" : "none";
}
function df(e, t, n) {
	return e === "valid" ? t ? `→ ${t}` : "→ Déposer ici" : e === "blocked" ? n.blocked : e === "origin" ? n.origin : n.hint;
}
// src/addons/interactive/drag.ts
var ff = /* @__PURE__ */ new Set(), pf = class extends E {
	constructor(...e) {
		super(...e), this.dropId = "", this.group = "", this.label = "", this.disabled = !1, this.disabledLabel = "", this.saved = null;
	}
	static {
		this.styles = D`
    :host {
      display: block;
      position: relative;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), ff.add(this);
	}
	disconnectedCallback() {
		ff.delete(this), this.look("idle"), super.disconnectedCallback();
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
		return O`<slot></slot>`;
	}
};
z([A({
	type: String,
	attribute: "drop-id"
})], pf.prototype, "dropId", void 0), z([A({ type: String })], pf.prototype, "group", void 0), z([A({ type: String })], pf.prototype, "label", void 0), z([A({ type: Boolean })], pf.prototype, "disabled", void 0), z([A({
	type: String,
	attribute: "disabled-label"
})], pf.prototype, "disabledLabel", void 0), pf = z([k("sonic-drop")], pf);
function mf(e) {
	let t = e;
	for (; t;) {
		if (t instanceof HTMLElement && t.tagName === "SONIC-THEME") return t;
		t = t.parentElement ?? null ?? t.getRootNode().host ?? null;
	}
	return document.body;
}
function hf(e) {
	let t = e.parentElement;
	for (; t;) {
		let e = getComputedStyle(t);
		if (/(auto|scroll)/.test(e.overflowX) && t.scrollWidth > t.clientWidth || /(auto|scroll)/.test(e.overflowY) && t.scrollHeight > t.clientHeight) return t;
		t = t.parentElement;
	}
	return null;
}
var gf = 48, Y = class extends E {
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
			this.active ? (e.preventDefault(), this.follow()) : this.touch ? cf(t, n, 8) && this.reset() : cf(t, n, 5) && this.activate();
		}, this.onUp = (e) => {
			e.pointerId === this.pointerId && this.finish(this.active && this.state === "valid");
		}, this.onCancel = (e) => {
			e.pointerId === this.pointerId && (this.active ? this.finish(!1) : this.reset());
		}, this.onKey = (e) => {
			e.key === "Escape" && this.active && (e.preventDefault(), this.finish(!1));
		}, this.tick = () => {
			if (!this.active) return;
			let e = this.y < gf ? -12 : this.y > innerHeight - gf ? 12 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller, n = e !== 0;
			if (t) {
				let e = t.getBoundingClientRect(), r = this.x < e.left + gf ? -14 : this.x > e.right - gf ? 14 : 0, i = this.y < e.top + gf ? -12 : this.y > e.bottom - gf ? 12 : 0;
				(r || i) && (t.scrollBy(r, i), n = !0);
			}
			n && this.follow(), this.raf = requestAnimationFrame(this.tick);
		};
	}
	static {
		this.styles = D`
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
		this.grabDX = this.startX - e.left, this.grabDY = this.startY - e.top, this.scroller = hf(this), this.sourceStyle = this.getAttribute("style"), this.setAttribute("style", `${this.sourceStyle ? this.sourceStyle + ";" : ""}opacity:.38;outline:1.5px dashed color-mix(in srgb, var(--sc-base-content, #000) 40%, transparent);outline-offset:-2px;`), this.buildGhost(e);
		for (let e of ff) e.group === this.group && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available");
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
		a.style.cssText = "margin-top:6px;font-size:12px;font-weight:500;display:inline-block;padding:2px 6px;border-radius:4px", r.append(i, a), mf(this).appendChild(r), this.ghost = r, this.badge = a;
	}
	follow() {
		if (!this.ghost || !this.badge) return;
		let e = this.reduced ? "" : " rotate(1.5deg) scale(1.02)";
		this.ghost.style.transform = `translate(${this.x - this.grabDX}px, ${this.y - this.grabDY}px)${e}`;
		let t = [...ff].filter((e) => e.group === this.group && e.isConnected), n = lf(t.map((e) => e.info()), this.x, this.y, this.group), r = n ? t.find((e) => e.dropId === n.id) ?? null : null, i = uf(n, this.origin);
		if (r !== this.zone || i !== this.state) {
			let e = this.zone;
			e && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available"), r && r.look(i === "valid" ? "valid" : i === "blocked" ? "blocked" : "origin"), this.zone = r, this.state = i;
			let t = (r?.disabledLabel || "").trim() || this.blockedLabel;
			this.badge.textContent = df(i, r?.label ?? "", {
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
			this.target && this.type && F(this.target, {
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
		for (let e of ff) e.look("idle");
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
		return O`<slot></slot>`;
	}
};
z([A({
	type: String,
	attribute: "drag-id"
})], Y.prototype, "dragId", void 0), z([A({ type: String })], Y.prototype, "group", void 0), z([A({ type: String })], Y.prototype, "label", void 0), z([A({ type: String })], Y.prototype, "origin", void 0), z([A({
	type: Boolean,
	reflect: !0
})], Y.prototype, "disabled", void 0), z([A({ type: String })], Y.prototype, "target", void 0), z([A({ type: String })], Y.prototype, "type", void 0), z([A({
	type: Number,
	attribute: "hold-delay"
})], Y.prototype, "holdDelay", void 0), z([A({ type: String })], Y.prototype, "hint", void 0), z([A({
	type: String,
	attribute: "origin-label"
})], Y.prototype, "originLabel", void 0), z([A({
	type: String,
	attribute: "blocked-label"
})], Y.prototype, "blockedLabel", void 0), Y = z([k("sonic-drag")], Y);
var _f = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl|oklch)a?\([\d\s.,%/deg+-]{3,60}\)|var\(--[\w-]{1,60}\))$/i;
function vf(e) {
	return typeof e == "string" && _f.test(e.trim()) ? e.trim() : "";
}
var yf = (e) => typeof e == "string" ? e.trim() : typeof e == "number" && Number.isFinite(e) ? String(e) : "";
function bf(e) {
	let t = Array.isArray(e) ? e : e && typeof e == "object" ? [e] : [], n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (r.length >= 400) break;
		let t = e && typeof e == "object" ? e : {}, i = yf(t.from), a = yf(t.to), o = JSON.stringify([i, a]);
		if (!i || !a || n.has(o)) continue;
		n.add(o);
		let s = vf(t.color);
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
function xf(e) {
	let t = e.indexOf(".");
	return t < 0 ? e : e.slice(0, t);
}
function Sf(e, t, n) {
	if (t === n) return !0;
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = xf(t.from);
		r.set(e, [...r.get(e) ?? [], xf(t.to)]);
	}
	let i = /* @__PURE__ */ new Set([n]), a = [n];
	for (; a.length;) for (let e of r.get(a.pop()) ?? []) {
		if (e === t) return !0;
		i.has(e) || (i.add(e), a.push(e));
	}
	return !1;
}
function Cf(e) {
	let t = xf(e), n = Number(t), r = Number.isFinite(n) && t !== "" ? n : 0;
	if (!Number.isFinite(n)) for (let e of t) r = (r * 31 + e.charCodeAt(0)) % 9973;
	return `hsl(${Math.round(((r * 137.508 + 15) % 360 + 360) % 360)} 85% 62%)`;
}
var wf = {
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
}, Tf = (e) => Math.round(e * 10) / 10;
function Ef(e, t, n = "", r = "") {
	let i = Math.hypot(t.x - e.x, t.y - e.y), a = (n, r) => {
		if (r) {
			let e = Math.min(140, 16 + i * .4);
			return {
				x: n.x + wf[r].x * e,
				y: n.y + wf[r].y * e
			};
		}
		let a = n === e ? t : e;
		return {
			x: n.x + (a.x - n.x) * .25,
			y: Math.max(e.y, t.y) + Math.min(90, 10 + i * .22)
		};
	}, o = a(e, n), s = a(t, r);
	return `M${Tf(e.x)} ${Tf(e.y)}C${Tf(o.x)} ${Tf(o.y)} ${Tf(s.x)} ${Tf(s.y)} ${Tf(t.x)} ${Tf(t.y)}`;
}
function Df(e, t, n, r = 34) {
	let i = null, a = r;
	for (let r of e) {
		let e = Math.hypot(r.x - t, r.y - n);
		e <= a && (i = r, a = e);
	}
	return i;
}
// src/addons/interactive/cables.ts
var Of = /* @__PURE__ */ new Set(), kf = /* @__PURE__ */ new Set();
function Af(e) {
	for (let t of kf) if (t.group === e.group) return t;
}
function jf(e, t) {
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
var X = class extends E {
	constructor(...e) {
		super(...e), this.jackId = "", this.kind = "in", this.group = "", this.label = "", this.color = "", this.side = "", this.multiple = !1, this.signal = "", this.disabled = !1, this.disabledLabel = "", this.look = "", this.tint = "";
	}
	static {
		this.styles = D`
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
		super.connectedCallback(), Of.add(this), Af(this)?.refresh();
	}
	disconnectedCallback() {
		Of.delete(this), Af(this)?.lost(this), super.disconnectedCallback();
	}
	updated(e) {
		this.toggleAttribute("absent", !this.jackId), [
			"jackId",
			"group",
			"kind",
			"side",
			"color"
		].some((t) => e.has(t)) && Af(this)?.refresh();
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
		(e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), Af(this)?.unplugAll(this));
	}
	render() {
		let e = vf(this.tint) || vf(this.color) || Cf(this.jackId);
		return O`<button
      type="button"
      style="--c:${e}"
      data-look=${this.look || Me}
      aria-label=${`${this.kind === "out" ? "Sortie" : "Entrée"} ${this.label || this.jackId}`}
      aria-pressed=${this.look === "held" ? "true" : "false"}
      ?disabled=${!this.jackId}
      @pointerdown=${(e) => Af(this)?.press(this, e)}
      @click=${() => Af(this)?.tap(this)}
      @keydown=${(e) => this.onKey(e)}
    ><i part="socket"></i><slot></slot></button>`;
	}
};
z([A({
	type: String,
	attribute: "jack-id"
})], X.prototype, "jackId", void 0), z([A({
	type: String,
	reflect: !0
})], X.prototype, "kind", void 0), z([A({ type: String })], X.prototype, "group", void 0), z([A({ type: String })], X.prototype, "label", void 0), z([A({ type: String })], X.prototype, "color", void 0), z([A({ type: String })], X.prototype, "side", void 0), z([A({ type: Boolean })], X.prototype, "multiple", void 0), z([A({ type: String })], X.prototype, "signal", void 0), z([A({ type: Boolean })], X.prototype, "disabled", void 0), z([A({
	type: String,
	attribute: "disabled-label"
})], X.prototype, "disabledLabel", void 0), z([Fe()], X.prototype, "look", void 0), z([Fe()], X.prototype, "tint", void 0), X = z([k("sonic-jack")], X);
var Mf = 48, Z = class extends E {
	constructor(...e) {
		super(...e), this.group = "", this.links = "", this.target = "", this.acyclic = !1, this.flow = !1, this.loopLabel = "Ça ferait une boucle", this.signalLabel = "Prises incompatibles", this.blockedLabel = "Impossible ici", this.wires = [], this.loose = null, this.notice = null, this.noticeTimer = 0, this.list = [], this.stop = null, this.resize = null, this.raf = 0, this.held = null, this.pressed = null, this.dragging = !1, this.x = 0, this.y = 0, this.aim = null, this.scroller = null, this.scrollRaf = 0, this.refresh = () => {
			!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
				this.raf = 0, this.draw();
			}));
		}, this.onMove = (e) => {
			let t = this.pressed;
			if (t && e.pointerId === t.id) {
				if (this.x = e.clientX, this.y = e.clientY, !this.dragging) {
					if (!cf(this.x - t.x, this.y - t.y, 5)) return;
					this.held = null, this.dragging = !0, this.hold(t.jack), this.scroller = hf(this), document.documentElement.style.cursor = "grabbing", this.scrollRaf = requestAnimationFrame(this.autoScroll);
				}
				e.preventDefault(), this.seek();
			}
		}, this.autoScroll = () => {
			if (!this.dragging) return;
			let e = this.y < Mf ? -10 : this.y > innerHeight - Mf ? 10 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller;
			if (t) {
				let e = t.getBoundingClientRect();
				t.scrollBy(this.x < e.left + Mf ? -10 : this.x > e.right - Mf ? 10 : 0, this.y < e.top + Mf ? -10 : this.y > e.bottom - Mf ? 10 : 0);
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
		this.styles = D`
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
		super.connectedCallback(), kf.add(this), this.bind(), typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(this.refresh), this.resize.observe(this)), window.addEventListener("resize", this.refresh), window.addEventListener("scroll", this.refresh, {
			capture: !0,
			passive: !0
		});
	}
	disconnectedCallback() {
		this.release(), kf.delete(this), this.stop?.(), this.stop = null, this.resize?.disconnect(), window.removeEventListener("resize", this.refresh), window.removeEventListener("scroll", this.refresh, !0), cancelAnimationFrame(this.raf), this.raf = 0, clearTimeout(this.noticeTimer), this.notice = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("links") && e.get("links") !== void 0 && this.bind(), e.has("group") && this.refresh();
	}
	bind() {
		this.stop?.(), this.stop = null;
		let e = this.links?.trim();
		e && (this.stop = V(e, (e) => {
			this.list = bf(e), this.refresh();
		}));
	}
	mine() {
		return [...Of].filter((e) => e.group === this.group && e.jackId);
	}
	colorOf(e, t) {
		return e.color || vf(t?.color) || Cf(e.from);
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
				d: Ef(i(r.center()), i(s.center()), r.side, s.side),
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
			d: Ef(a(i), a(r), t.fixed.side, this.aim && !n ? this.aim.side : ""),
			color: o ? vf(o.color) || Cf(o.jackId) : "var(--sc-primary, #2563eb)",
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
		return Sf(this.list.filter((e) => (e.from !== t.fixed.jackId || e.to !== t.moved) && (r.multiple || e.to !== r.jackId)), xf(n.jackId), xf(r.jackId)) ? this.loopLabel : "";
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
		this.target && F(this.target, {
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
		let t = Df(this.mine().filter((t) => t.kind === e.seek && t !== e.fixed).map((e) => ({
			jack: e,
			...e.center()
		})).filter((e) => Math.hypot(e.x - this.x, e.y - this.y) < 60 && jf(e.jack, e)), this.x, this.y)?.jack ?? null;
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
		return Ne`<g class=${n ? "cable refused" : "cable"}>
      <path class="under" d=${e}></path><path class="wire" d=${e} style="stroke:${t}"></path>
      ${this.flow ? Ne`<path class="flow" d=${e}></path>` : Me}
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
		return O`<slot></slot>
      <svg aria-hidden="true">${this.wires.map((e) => this.cable(e.d, e.color))}${e ? this.cable(e.d, e.color, e.refused) : Me}</svg>
      ${t ? O`<div class=${t.refused ? "tip refused" : "tip"} role="status" style="left:${t.x}%;top:${t.y}px;transform:translate(-${t.x}%,-100%)">${t.text}</div>` : Me}`;
	}
};
z([A({ type: String })], Z.prototype, "group", void 0), z([A({ type: String })], Z.prototype, "links", void 0), z([A({ type: String })], Z.prototype, "target", void 0), z([A({ type: Boolean })], Z.prototype, "acyclic", void 0), z([A({ type: Boolean })], Z.prototype, "flow", void 0), z([A({
	type: String,
	attribute: "loop-label"
})], Z.prototype, "loopLabel", void 0), z([A({
	type: String,
	attribute: "signal-label"
})], Z.prototype, "signalLabel", void 0), z([A({
	type: String,
	attribute: "blocked-label"
})], Z.prototype, "blockedLabel", void 0), z([Fe()], Z.prototype, "wires", void 0), z([Fe()], Z.prototype, "loose", void 0), z([Fe()], Z.prototype, "notice", void 0), Z = z([k("sonic-cables")], Z);
// src/shared/concorde-compat.ts
var Nf = Symbol.for("creative-stack.compat.if"), Pf = Symbol.for("creative-stack.compat.value"), Ff = Symbol("sonicValueFormat"), If = Symbol.for("creative-stack.compat.props");
function Lf(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function Rf(e, t) {
	let n = Lf(e, t.key);
	return t.equals === "" ? t.not === "" ? t.gt === "" ? t.lt === "" ? !!n : Number(n) < Number(t.lt) : Number(n) > Number(t.gt) : String(n) !== t.not : String(n) === t.equals;
}
var zf = [
	"dataprovider",
	"key",
	"equals",
	"not",
	"truthy",
	"gt",
	"lt"
], Bf = /* @__PURE__ */ new WeakMap();
function Vf(e) {
	return {
		key: e.getAttribute("key") ?? "",
		equals: e.getAttribute("equals") ?? "",
		not: e.getAttribute("not") ?? "",
		truthy: e.hasAttribute("truthy"),
		gt: e.getAttribute("gt") ?? "",
		lt: e.getAttribute("lt") ?? ""
	};
}
function Hf(e) {
	return e.getAttribute("dataProvider") || Ke.getAncestorAttributeValue(e, "dataProvider") || null;
}
function Uf(e) {
	let t = Bf.get(e);
	t || (t = {
		rule: null,
		publisher: null,
		update: () => {
			let t = Bf.get(e);
			t?.rule && t.publisher && t.last !== null && Rf(t.publisher.get(), t.rule) === t.last || e.requestUpdate();
		},
		observer: null,
		last: null
	}, Bf.set(e, t)), Wf(t), t.last = null;
	let n = Vf(e), r = n.key !== "" || n.truthy || n.equals !== "" || n.not !== "" || n.gt !== "" || n.lt !== "" ? Hf(e) : null;
	if (r) {
		let e = fd(r);
		t.rule = n, t.publisher = e, e.onAssign(t.update, !1), e.onInternalMutation(t.update);
	} else t.rule = null;
	!t.observer && typeof MutationObserver < "u" && (t.observer = new MutationObserver(() => {
		Uf(e), e.requestUpdate();
	}), t.observer.observe(e, {
		attributes: !0,
		attributeFilter: zf
	}));
}
function Wf(e) {
	e.publisher &&= (e.publisher.offAssign(e.update), e.publisher.offInternalMutation(e.update), null);
}
function Gf(e) {
	let t = Bf.get(e);
	t && (Wf(t), t.observer?.disconnect(), t.observer = null);
}
var Kf = /* @__PURE__ */ new WeakSet();
function qf(e) {
	Kf.has(e) || (Kf.add(e), e.addController({
		hostConnected: () => Uf(e),
		hostDisconnected: () => Gf(e)
	}));
}
function Jf(e) {
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, Nf)) return;
	t[Nf] = !0;
	let n = t.render;
	t.render = function() {
		qf(this);
		let e = Bf.get(this);
		if (!e?.rule || !e.publisher) return n.call(this);
		let t = Rf(e.publisher.get(), e.rule);
		return e.last = t, t ? O`<slot></slot>` : Me;
	};
}
function Yf(e, t) {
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
function Xf(e) {
	if (typeof e != "string") return !1;
	let t = e.trim().charAt(0);
	if (t !== "{" && t !== "[") return !1;
	try {
		return JSON.parse(e), !1;
	} catch {
		return !0;
	}
}
function Zf(e, t) {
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
function Qf(e) {
	let t = Zf(e.prototype, "props");
	if (!t?.desc.set) return;
	let { owner: n, desc: r } = t, i = n;
	if (Object.prototype.hasOwnProperty.call(i, If)) return;
	i[If] = !0;
	let a = r.set;
	Object.defineProperty(n, "props", {
		...r,
		set(e) {
			Xf(e) ? e != this._props && (this._props = e, this.publisher && this.publisher.get() != e && this.publisher.set(e), this.requestUpdate()) : a.call(this, e);
		}
	});
}
function $f(e) {
	Qf(e);
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, Pf)) return;
	t[Pf] = !0, Object.prototype.hasOwnProperty.call(t, "format") || Object.defineProperty(t, "format", {
		configurable: !0,
		get() {
			return this[Ff] ?? this.getAttribute("format") ?? "";
		},
		set(e) {
			let t = e == null ? void 0 : String(e);
			t !== this[Ff] && (this[Ff] = t, this.requestUpdate());
		}
	});
	let n = t.render;
	t.render = function() {
		let e = this.getAttribute("format") ?? this[Ff] ?? "", t = this.props;
		return !e || typeof t == "object" || t === void 0 ? n.call(this) : O`${Yf(t, e)}<slot name="prefix"></slot><slot></slot
      ><slot name="suffix"></slot>`;
	};
}
function ep(e, t, n) {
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
function tp(e) {
	let t = e.prototype, n = t._handleClosePop;
	if (!n || t.__sonicNestedPop) return;
	t.__sonicNestedPop = !0;
	let r = (t) => {
		let n = e.pops;
		if (!n) return;
		let r = t.composedPath();
		for (let e of [...n]) e.open && ep(e, r, t.type) && e.hide?.();
	};
	t._handleClosePop = r, e.pops && e.pops.size > 0 && typeof document < "u" && (document.removeEventListener("pointerdown", n), document.removeEventListener("click", n), document.addEventListener("pointerdown", r), document.addEventListener("click", r));
}
var np = Symbol.for("creative-stack.compat.states"), rp = Symbol("guardedStateAssign");
function ip(e, t) {
	if (e === t) return !0;
	let n = (e) => e == null || typeof e != "object" && typeof e != "function";
	return !n(e) || !n(t) || e == null || t == null ? !1 : String(e) === String(t);
}
function ap(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return /new Date\(\)[\s\S]{0,4}\.getTime\(\)|Date\.now\(\)/.test(t);
}
var op = /* @__PURE__ */ new WeakMap(), sp = 0;
function cp(e) {
	let t = op.get(e);
	return t === void 0 && (t = ++sp, op.set(e, t)), t;
}
function lp(e) {
	let t = e.onStateAssign;
	if (typeof t != "function" || t[rp]) return;
	let n = ((n) => {
		ip(e.state, n) || t(n);
	});
	n[rp] = !0, e.onStateAssign = n;
	let r = e.statePublisher;
	e.statePath && r && e.isConnected && (r.offAssign(t), r.onAssign(n, !1));
}
function up() {
	let e = this.state;
	(!Array.isArray(e) && $e.isObject(e) || e == null) && (e = "");
	let t = this.handleStates(e);
	if (t.length > 0) return O`${t}`;
	let n = [];
	for (let t of this.templatePartsList) {
		let r = t.getAttribute(this.templateValueAttribute), i = e;
		if (this.inverted && (i = r, r = e), r == "" && (r = this.inverted ? ".*?" : "^$"), new RegExp(r).test(i + "")) n.push(t), t.removeAttribute("mode");
		else {
			let e = new et(r);
			e.names.length > 0 && e.match(i) && (t.setAttribute("mode", "patternMatching"), n.push(t));
		}
	}
	let r = String(e);
	return O`${Ze(n, (e) => cp(e) + "" + r, (t) => {
		if (t?.hasAttribute("dataProviderExpression")) {
			let n = t.getAttribute("dataProviderExpression"), r = "", i = e, a = t.getAttribute(this.templateValueAttribute);
			if (this.inverted && (i = a, a = e), a == "" && (a = this.inverted ? "*" : "^$"), t.getAttribute("mode") == "patternMatching") {
				let e = new et(a);
				r = new et(n).stringify(e.match(i));
			} else {
				let e = new RegExp(a), t = (i + "").match(e);
				t && (r = t.shift()?.replace(e, n));
			}
			return O`<div style="display:contents" dataProvider="${r}">
          ${Qe(t)}
        </div>`;
		}
		return Qe(t);
	})}`;
}
function dp(e) {
	let t = e.prototype;
	Object.prototype.hasOwnProperty.call(t, np) || (t[np] = !0, ap(t.render) && (t.render = function() {
		return lp(this), up.call(this);
	}));
}
var fp = Symbol.for("creative-stack.compat.fill");
function pp(e, t, n) {
	if (typeof e[t] == "function" && typeof n != "function") return !0;
	for (let n = e; n; n = Object.getPrototypeOf(n)) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e) return !!e.get && !e.set;
	}
	return !1;
}
function mp(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return t.includes("_templateFillListeners_") && !/["']function["']/.test(t);
}
function hp(e) {
	let t = e;
	return !t || typeof t != "object" ? !1 : Object.prototype.hasOwnProperty.call(t, fp) ? !0 : !mp(t.startTemplateFilling) || !mp(t._publishTemplateFilling_) ? !1 : (t[fp] = !0, t.startTemplateFilling = function(e) {
		if (this._templateFillListeners_.add(e), typeof this._value_ != "object") return;
		let t = this._value_;
		for (let n in t) {
			let r = n, i = t[n];
			e.propertyMap && e.propertyMap[n] && (r = e.propertyMap[n]), pp(e, r, i) || e[n] !== void 0 && e[n] !== i && (e[r] = i);
		}
	}, t._publishTemplateFilling_ = function(e, t) {
		this._templateFillListeners_.forEach((n) => {
			let r = Object.getOwnPropertyDescriptor(n, e);
			if (r && !r.set && !r.writable) return;
			let i = n.propertyMap && n.propertyMap[e] ? n.propertyMap[e] : e;
			pp(n, i, t) || n[i] !== void 0 && n[i] !== t && (n[i] = t);
		});
	}, !0);
}
var gp = Symbol.for("creative-stack.compat.subscriber");
function _p(e) {
	let t = e.prototype;
	if (typeof t.startPublisher != "function" || Object.prototype.hasOwnProperty.call(t, gp)) return;
	t[gp] = !0;
	let n = t.startPublisher;
	t.startPublisher = function() {
		return this.publisher && typeof this.publisher == "object" && hp(Object.getPrototypeOf(this.publisher)), n.call(this);
	};
}
var vp = [
	"sonic-subscriber",
	"sonic-value",
	"sonic-states",
	"sonic-list",
	"sonic-if"
], yp = D`
  @media (prefers-reduced-motion: no-preference) {
    progress::-webkit-progress-value {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
    progress::-moz-progress-bar {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
  }
`;
function bp(e) {
	return (Array.isArray(e) ? e.flat(Infinity) : [e]).some((e) => {
		if (e === yp) return !0;
		let t = "";
		try {
			t = typeof e?.cssText == "string" ? e.cssText : typeof CSSStyleSheet < "u" && e instanceof CSSStyleSheet ? [...e.cssRules].map((e) => e.cssText).join("\n") : "";
		} catch {}
		return /(-webkit-progress-value|-moz-progress-bar)[^{]*\{[^}]*transition/.test(t);
	});
}
var xp = Symbol.for("creative-stack.compat.progress");
function Sp(e, t = "sonic-progress") {
	let n = e;
	if (!Object.prototype.hasOwnProperty.call(n, xp) && (n[xp] = !0, Array.isArray(n.elementStyles) && !bp(n.elementStyles) && (n.elementStyles.push(yp), typeof document < "u" && typeof document.querySelectorAll == "function"))) for (let e of document.querySelectorAll(t)) {
		let t = e.shadowRoot, n = yp.styleSheet;
		if (t) {
			if (n && "adoptedStyleSheets" in t) t.adoptedStyleSheets.includes(n) || (t.adoptedStyleSheets = [...t.adoptedStyleSheets, n]);
			else if (!t.querySelector("style[data-progress-transition]")) {
				let e = document.createElement("style");
				e.setAttribute("data-progress-transition", ""), e.textContent = yp.cssText, t.append(e);
			}
		}
	}
}
var Cp = !1;
function wp() {
	if (Cp || typeof customElements > "u") return;
	Cp = !0;
	let e = customElements.get("sonic-if");
	e ? Jf(e) : customElements.whenDefined("sonic-if").then((e) => Jf(e));
	let t = customElements.get("sonic-value");
	t ? $f(t) : customElements.whenDefined("sonic-value").then((e) => $f(e));
	let n = customElements.get("sonic-pop");
	n ? tp(n) : customElements.whenDefined("sonic-pop").then((e) => tp(e)), hp(Be.prototype);
	for (let e of vp) {
		let t = customElements.get(e);
		t ? _p(t) : customElements.whenDefined(e).then((e) => _p(e));
	}
	let r = customElements.get("sonic-states");
	r ? dp(r) : customElements.whenDefined("sonic-states").then((e) => dp(e));
	let i = customElements.get("sonic-progress");
	i ? Sp(i) : customElements.whenDefined("sonic-progress").then((e) => Sp(e));
}
wp();
// src/addons/3d/monde-bind.ts
var Tp = (e) => setTimeout(e, 0);
function Ep(e, t) {
	if ("monde" in t && t.monde) return t.monde;
	let n = e.monde?.trim();
	if (!n) return null;
	try {
		return JSON.parse(n);
	} catch {
		return { invalide: n.length };
	}
}
function Dp(e, t) {
	let n = e.outDataProvider?.trim();
	if (!n || n === e.dataProvider?.trim()) return;
	e.outPublisher || e.bindOutPublisher();
	let r = e.outPublisher;
	try {
		r?.mondeInfo?.set(xe(t));
	} catch {}
}
function Op(e) {
	if (!e.runtime) return;
	e.runtime.monde.select(e.selectedName ?? ""), e.runtime.monde.onPlaced = (t) => {
		let n = e.outDataProvider?.trim();
		if (n && n !== e.dataProvider?.trim()) {
			e.outPublisher || e.bindOutPublisher();
			try {
				e.outPublisher?.placed?.set(t);
			} catch {}
		}
	}, e.runtime.monde.onContact = (t) => {
		let n = e.outDataProvider?.trim();
		if (n && n !== e.dataProvider?.trim()) {
			e.outPublisher || e.bindOutPublisher();
			try {
				e.outPublisher?.contact?.set({
					...t,
					t: Date.now()
				});
			} catch {}
		}
	};
	let t = (t, n) => {
		let r = e.outDataProvider?.trim();
		if (r && r !== e.dataProvider?.trim()) {
			e.outPublisher || e.bindOutPublisher();
			try {
				e.outPublisher?.[t]?.set(n);
			} catch {}
		}
	};
	e.runtime.monde.onHits = (n) => {
		let r = {
			hits: n.slice(0, 64),
			t: Date.now()
		};
		e.target && Tp(() => F(e.target, {
			type: "hit",
			payload: r
		})), e.dispatchEvent?.(new CustomEvent("monde-hit", {
			detail: r,
			bubbles: !0,
			composed: !0
		})), t("hits", r);
	}, e.runtime.monde.onExpire = (t) => {
		e.target && Tp(() => F(e.target, {
			type: "expire",
			payload: t
		}));
	}, e.runtime.monde.onEmitStats = (e) => t("emitters", e), e.runtime.photo.onState = (e) => t("photo", e), e.runtime.monde.onPhysics = (e) => t("physique", e), e.runtime.monde.onContacts = (t) => {
		for (let n of t.slice(0, 16)) e.target && Tp(() => F(e.target, {
			type: "contact",
			payload: n
		})), e.dispatchEvent?.(new CustomEvent("monde-contact", {
			detail: n,
			bubbles: !0,
			composed: !0
		}));
	}, e.runtime.monde.onRest = (t) => {
		e.target && Tp(() => F(e.target, {
			type: "rest",
			payload: { bodies: t }
		}));
	}, e.runtime.monde.infini.onState = (e) => t("infini", e), e.runtime.monde.infini.onEnter = (t) => {
		e.target && Tp(() => F(e.target, {
			type: "tileEnter",
			payload: t
		}));
	}, e.runtime.monde.onQueries = (n) => {
		e.queriesOut = {
			...e.queriesOut ?? {},
			...n
		}, t("queries", e.queriesOut);
	}, e.runtime.monde.onSensor = (t) => {
		let { type: n, ...r } = t;
		e.target && Tp(() => F(e.target, {
			type: n,
			payload: r
		})), e.dispatchEvent?.(new CustomEvent(`monde-${n}`, {
			detail: r,
			bubbles: !0,
			composed: !0
		}));
	}, e.runtime.monde.onConflicts = (t) => {
		if (!e.mondeParsed) return;
		let n = e.outDataProvider?.trim();
		if (!n || n === e.dataProvider?.trim()) return;
		e.outPublisher || e.bindOutPublisher();
		let r = xe(e.mondeParsed);
		delete r.conflicts, t.length && (r.conflicts = t.slice(0, 50));
		try {
			e.outPublisher?.mondeInfo?.set(r);
		} catch {}
	}, e.runtime.monde.onMeasured = () => {
		e.mondeRemeasure ||= setTimeout(() => {
			if (e.mondeRemeasure = 0, !e.runtime || !e.mondeRef) return;
			let t = ue(e.mondeRef, e.mondeParsed);
			e.mondeParsed = t, Dp(e, t), e.runtime.setMonde(t) && (e.lastNodesJson = "", is.applyNodes(e, e.formPublisher?.get?.() ?? {}), e.runtime.render());
		}, 120);
	};
}
function kp(e, t) {
	let n = Ep(e, t);
	e.mondeRef = n;
	let r = n ? String(ye(JSON.stringify(n, (e, t) => e === "view2d" ? void 0 : t))) : "";
	if (r === e.mondeSig) return;
	e.mondeSig = r;
	let i = n ? ue(n, e.mondeParsed) : null;
	i && n && typeof n == "object" && "invalide" in n && i.issues.push({
		path: "",
		message: "attribut monde : JSON invalide"
	});
	let a = !e.mondeParsed && !!i;
	e.mondeParsed = i, i && Dp(e, i), e.runtime && (Op(e), a && an.resolve(e, e.formPublisher)?.empty ? (e.runtime.stageMonde(i), Dn.run(e)) : e.runtime.setMonde(i) && (e.lastNodesJson = "", is.applyNodes(e, t), e.runtime.render()));
}
function Ap(e, t) {
	let n = t.selection, r = typeof n == "object" && n ? n.valueOf() : n, i = typeof r == "string" ? r : "";
	i !== e.selectedName && (e.selectedName = i, e.runtime?.monde.select(i), e.runtime?.render());
}
function jp(e, t) {
	if (!("emit" in t) || !e.runtime?.ready) return;
	let n;
	try {
		n = JSON.stringify(t.emit);
	} catch {
		return;
	}
	n && n !== e.lastEmitJson && (e.lastEmitJson = n, e.runtime.monde.applyEmit(JSON.parse(n)) && e.runtime.render());
}
function Mp(e, t) {
	if (!("fx" in t) || !e.runtime?.ready) return;
	let n;
	try {
		n = JSON.stringify(t.fx);
	} catch {
		return;
	}
	n && n !== e.lastFxJson && (e.lastFxJson = n, e.runtime.monde.applyParticles(JSON.parse(n)) && e.runtime.render());
}
function Np(e, t) {
	if (!("queries" in t) || !e.runtime?.ready) return;
	let n;
	try {
		n = JSON.stringify(t.queries);
	} catch {
		return;
	}
	n && n !== e.lastQueriesJson && (e.lastQueriesJson = n, e.runtime.monde.applyQueries(JSON.parse(n)));
}
function Pp(e, t) {
	if (!("forces" in t) || !e.runtime?.ready) return;
	let n;
	try {
		n = JSON.stringify(t.forces);
	} catch {
		return;
	}
	n && n !== e.lastForcesJson && (e.lastForcesJson = n, e.runtime.monde.applyForces(JSON.parse(n)) && e.runtime.render());
}
function Fp(e, t) {
	if ("tiles" in t && e.runtime?.ready) try {
		e.runtime.monde.applyTiles(JSON.parse(JSON.stringify(t.tiles))), e.runtime.render();
	} catch {}
}
var Ip = {
	sync: kp,
	hook: Op,
	select: Ap,
	emit: jp,
	fx: Mp,
	queries: Np,
	tiles: Fp,
	forces: Pp
};
// src/addons/3d/splat-fx-bind.ts
function Lp(e, t) {
	let n = Ko.parse(t), r = n ? JSON.stringify(n) : "";
	r !== e.splatFxSig && (e.splatFxSig = r, e.splatFxCfg = n, e.runtime?.setSplatFx(n));
}
function Rp(e, t) {
	"splatFx" in t && Lp(e, t.splatFx);
}
function zp(e) {
	!e.splatFxCfg && !e.splatFxSig && e.splatFx ? Lp(e, e.splatFx) : e.splatFxCfg && e.runtime?.setSplatFx(e.splatFxCfg);
}
var Bp = {
	apply: Lp,
	fromData: Rp,
	restore: zp
};
// src/addons/3d/ensure.ts
function Vp(e) {
	return e.renderRoot?.querySelector("canvas") ?? null;
}
async function Hp(e) {
	if (e.releasing || e.runtime) return;
	let t = Vp(e);
	if (t) try {
		e.runtime = new qo({
			canvas: t,
			dprMax: e.dprMax,
			camera: N.cameraMode(e.camera),
			fov: e.fov,
			exposure: e.exposure,
			autoRotate: !1,
			fit: e.fit,
			minDistance: e.minDistance,
			maxDistance: e.maxDistance,
			minPolar: Dn.degToRad(e.minPolar),
			maxPolar: Dn.degToRad(e.maxPolar)
		}), e.runtime.setEyeHeight(e.eyeHeight), Ip.hook(e), e.runtime.setDamping(e.damping), Bp.restore(e), Dn.applyOrbitLimits(e), Gp(e), await Dn.run(e);
	} catch (t) {
		Dn.emitError(e, t), Sn.set(e, "error");
	}
}
function Up(e) {
	e.loadToken++, tn.stopLoop(e), e.ready = !1, e.releasing = !0, e.runtime?.dispose(!1), e.runtime = null, e.releasing = !1;
}
function Wp(e) {
	Kp(e);
	let t = Jt(e);
	!e.inView && e.releaseOffscreen && !t ? Up(e) : (!e.runtime || e.runtime.isLost) && (e.inView || t || !e.releaseOffscreen) ? Hp(e) : e.syncPlayback();
}
function Gp(e) {
	if (!e.runtime) return;
	let t = e.getBoundingClientRect(), n = Math.max(t.width, e.clientWidth, 1), r = Math.max(t.height, e.clientHeight, 1);
	e.runtime.resize(n, r), Kp(e), e.ready && e.runtime.render();
}
function Kp(e) {
	let t = e, n = (t.renderRoot ?? t).querySelector?.("canvas"), r = it(t, [n], tt(t.gestures));
	n && (n.dataset.gestures = r ? "cooperative" : "capture");
}
var qp = {
	ensureRuntime: Hp,
	releaseRuntime: Up,
	syncVisibility: Wp,
	syncSize: Gp,
	syncGestures: Kp
};
// src/addons/3d/form-params.ts
function Jp(e, t) {
	return !e || Math.abs(e.yaw - t.yaw) > 1e-4 || Math.abs(e.pitch - t.pitch) > 1e-4 || Math.abs(e.distance - t.distance) > 1e-4;
}
function Yp(e, t) {
	let n = e.runtime.snapshot({
		time: 0,
		frame: e.frame,
		hovering: +!!e.hovering,
		pointerX: e.pointerX,
		pointerY: e.pointerY
	});
	return {
		yaw: "yaw" in t ? N.toNum(t.yaw, n.yaw) : n.yaw,
		pitch: "pitch" in t ? N.toNum(t.pitch, n.pitch) : n.pitch,
		distance: "distance" in t ? N.toNum(t.distance, n.distance) : n.distance
	};
}
function Xp(e, t) {
	if (!e.runtime || !("distance" in t || "yaw" in t || "pitch" in t)) return;
	let n = Yp(e, t), r = e.lastFormOrbit;
	Jp(r, n) && (e.lastFormOrbit = n, e.autoRotate && r && (e.autoRotate = !1, tn.syncAutoRotate(e)), e.runtime.setOrbitSpherical(n.yaw, n.pitch, n.distance), e.runtime.render());
}
function Zp(e, t) {
	is.applyScalars(e, t);
	let n = is.applyAsset(e, t);
	Ip.sync(e, t), Ip.select(e, t), Bp.fromData(e, t), e.runtime && (is.pushToRuntime(e, t), Xp(e, t), is.applyNodes(e, t), Ip.emit(e, t), Ip.fx(e, t), Ip.queries(e, t), Ip.tiles(e, t), Ip.forces(e, t), yn.applyFormPost(e, t)), n && Dn.run(e);
}
var Qp = {
	applyFormParams: Zp,
	applyFormOrbit: Xp
};
// src/addons/3d/form-bind.ts
function $p(e, t) {
	return t?.trim() || Xe.getAncestorAttributeValue(e, "dataProvider") || Xe.getAncestorAttributeValue(e, "formDataProvider") || "";
}
function em(e, t, n) {
	return t?.trim() || $p(e, n);
}
var tm = {
	resolveFormProviderId: $p,
	resolveOutProviderId: em,
	asset: an,
	formParams: Qp
};
// src/addons/3d/life.ts
function nm(e) {
	let t = e.aspectRatio.trim();
	t ? e.style.setProperty("--sonic-3d-ar", t.includes("/") ? t : t.replace(":", " / ")) : e.style.removeProperty("--sonic-3d-ar");
}
var rm = /* @__PURE__ */ new WeakMap();
function im(e) {
	let t = e?.nodes;
	return t && typeof t.onAssign == "function" && typeof t.offAssign == "function" ? t : null;
}
function am(e) {
	e.formPublisher &&= (e.formPublisher.offInternalMutation(e.onFormMutation), rm.get(e.formPublisher)?.offAssign(e.onFormMutation), rm.delete(e.formPublisher), null);
}
function om(e) {
	am(e);
	let t = tm.resolveFormProviderId(e, e.dataProvider);
	if (!t) return;
	e.formPublisher = fd(t), e.formPublisher.onInternalMutation(e.onFormMutation);
	let n = im(e.formPublisher);
	n && (n.onAssign(e.onFormMutation), rm.set(e.formPublisher, n)), e.onFormMutation();
}
function sm(e) {
	let t = tm.resolveOutProviderId(e, e.outDataProvider, e.dataProvider);
	e.outPublisher = t ? fd(t) : null;
}
function cm(e) {
	nm(e), e.resizeObserver = new ResizeObserver(() => qp.syncSize(e)), e.resizeObserver.observe(e), e.intersectionObserver = new IntersectionObserver((t) => {
		e.inView = t.some((e) => e.isIntersecting), qp.syncVisibility(e);
	}, { threshold: 0 }), e.intersectionObserver.observe(e), om(e), sm(e), requestAnimationFrame(() => {
		(e.inView || !e.releaseOffscreen || Jt(e)) && qp.ensureRuntime(e);
	});
}
var lm = {
	applyAspectRatio: nm,
	unbindFormProvider: am,
	bindFormProvider: om,
	bindOutPublisher: sm,
	firstUpdated: cm
}, um = ["frameUrl", "snapshot"];
function dm(e) {
	if (!e.outPublisher) return !1;
	if (e.frameOut) return !0;
	for (let t of um) if (on(e.outPublisher, t)) return !0;
	return !1;
}
function fm(e, t) {
	return {
		url: URL.createObjectURL(t),
		blob: t,
		width: e.width,
		height: e.height,
		mime: t.type || "image/jpeg"
	};
}
function pm(e) {
	return new Promise((t) => {
		if (typeof e.toBlob != "function") {
			t(null);
			return;
		}
		let n = (n) => {
			t(n ? fm(e, n) : null);
		};
		try {
			e.toBlob(n, at, ot);
		} catch {
			t(null);
		}
	});
}
function mm(e, t) {
	let n = e.outPublisher;
	if (n) {
		try {
			n.frameUrl.set(t.url);
		} catch {}
		try {
			n.snapshot.set(t);
		} catch {}
	}
}
function hm(e, t) {
	if (e.snapshotBusy || !e.runtime || !dm(e)) return;
	let n = Math.max(80, Number.isFinite(e.snapshotInterval) && e.snapshotInterval > 0 ? e.snapshotInterval : 250);
	if (t - e.lastSnapshotAt < n) return;
	e.lastSnapshotAt = t, e.snapshotBusy = !0;
	let r = ++e.snapshotSeq, i = e.runtime.renderer.domElement;
	pm(i).then((t) => {
		e.snapshotBusy = !1, !t || r !== e.snapshotSeq ? t && xt([t.url]) : (xt(e.frameUrls), e.frameUrls = [t.url], mm(e, t));
	});
}
function gm(e) {
	e.snapshotSeq++, e.snapshotBusy = !1, xt(e.frameUrls), e.frameUrls = [];
}
var _m = {
	wantsFrameCapture: dm,
	maybeCapture: hm,
	revokeAll: gm,
	FRAME_KEYS: um
};
// src/addons/3d/out-publish.ts
function vm(e) {
	if (e.outEventListeners > 0 || e.frameOut && e.outPublisher) return !0;
	if (!e.outPublisher) return !1;
	for (let t of ft) if (on(e.outPublisher, t)) return !0;
	return !1;
}
function ym(e, t) {
	return !(!dt.includes(t) || !e.formPublisher || e.formPublisher !== e.outPublisher);
}
function bm(e, t) {
	let n = {
		...e.runtime?.snapshot({
			time: t,
			frame: e.frame,
			hovering: +!!e.hovering,
			pointerX: e.pointerX,
			pointerY: e.pointerY,
			hit: e.lastHit
		}) ?? {
			time: t,
			frame: e.frame,
			ready: 0,
			loading: 0,
			hovering: +!!e.hovering,
			pointerX: e.pointerX,
			pointerY: e.pointerY,
			camX: 0,
			camY: 0,
			camZ: 0,
			targetX: 0,
			targetY: 0,
			targetZ: 0,
			fov: e.fov,
			zoom: 1,
			distance: 0,
			yaw: 0,
			pitch: 0
		},
		moving: e.moving
	};
	e.status && (n.status = e.status, n.error = Sn.errorOf(e));
	let r = e.runtime?.nodes.missing;
	return r !== void 0 && (n.nodesMissing = r), n;
}
function xm(e, t) {
	let n = e.outPublisher;
	if (n) {
		for (let [r, i] of Object.entries(t)) if (i !== void 0 && !ym(e, r) && !_m.FRAME_KEYS.includes(r)) try {
			n[r].set(i);
		} catch {}
	}
}
function Sm(e, t, n) {
	if (e.outPublisher || e.bindOutPublisher(), !vm(e) || !e.runtime) return;
	let r = Math.max(16, e.outInterval || 80);
	if (t - e.lastOutAt >= r) {
		e.lastOutAt = t;
		let r = bm(e, n);
		xm(e, r);
		let i = {
			detail: r,
			bubbles: !0,
			composed: !0
		};
		e.dispatchEvent(new CustomEvent("out", i));
	}
	_m.maybeCapture(e, t);
}
var Cm = {
	hasOutConsumers: vm,
	maybePublish: Sm,
	buildOutput: bm,
	shouldSkipFormControlOutWrite: ym
}, wm = Math.PI / 2, Tm = Math.PI / 12;
function Em(e, t) {
	let n = (e) => {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		let n = e.key.toLowerCase(), r = n === "r" ? e.shiftKey ? -wm : wm : n === "q" ? Tm : n === "e" ? -Tm : 0;
		r && (e.preventDefault(), t(r));
	}, r = (e) => {
		e.deltaY && (e.preventDefault(), e.stopPropagation(), t(e.deltaY > 0 ? -Tm : Tm));
	};
	return window.addEventListener("keydown", n), e.addEventListener("wheel", r, {
		passive: !1,
		capture: !0
	}), () => {
		window.removeEventListener("keydown", n), e.removeEventListener("wheel", r, { capture: !0 });
	};
}
function Dm(e) {
	let t = Math.atan2(Math.sin(e), Math.cos(e));
	return Math.abs(t) < 1e-9 ? 0 : t;
}
// src/addons/3d/pointer.ts
var Om = 4;
function km(e, t) {
	let n = e.getBoundingClientRect(), r = Math.max(n.width, 1), i = Math.max(n.height, 1);
	return {
		x: (t.clientX - n.left) / r,
		y: (t.clientY - n.top) / i
	};
}
function Am(e, t) {
	let n = km(e, t);
	if (e.pointerX = n.x, e.pointerY = n.y, e.dragging && e.runtime) {
		if (!e.dragging.last && Math.hypot(t.clientX - e.dragging.cx, t.clientY - e.dragging.cy) < Om) return;
		e.dragging.x = n.x, e.dragging.y = n.y;
		let r = e.runtime.dragMove(e.dragging.name, n.x, n.y, e.dragging.ry);
		r && (e.dragging.last = r);
	} else e.pick && e.runtime?.ready && e.runtime.setHoverAt(n.x, n.y, e.pickNames, !e.target);
}
function jm(e) {
	return typeof e.composedPath == "function" && e.composedPath().some((e) => e instanceof HTMLElement && e.hasAttribute("data-overlay"));
}
function Mm(e, t) {
	if (jm(t)) {
		e.tapStart = null, e.eyeTap = null;
		return;
	}
	let n = km(e, t);
	if (e.pointerX = n.x, e.pointerY = n.y, e.drag && e.runtime?.ready && t.button === 0 && (!e.dragSelected || e.selectedName)) {
		let r = e.dragSelected ? `^${(e.selectedName ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$` : e.drag, i = e.dragSelected ? e.runtime.worldInstanceAt(n.x, n.y) : "", a = !e.dragSelected || i === e.selectedName ? e.runtime.dragStart(n.x, n.y, r) : "";
		if (a && e.dragSelected && !Nm(e.drag, a) && (e.runtime.dragEnd(a, !1), a = ""), a) {
			let r = {
				name: a,
				last: null,
				id: t.pointerId,
				x: n.x,
				y: n.y,
				cx: t.clientX,
				cy: t.clientY,
				ry: e.keepHeading ? e.runtime.headingOf(a) : void 0,
				stop: () => {}
			};
			r.stop = Em(e, (t) => {
				let n = e.runtime;
				if (!n) return;
				r.ry = Dm((r.ry ?? n.headingOf(a)) + t);
				let i = n.dragMove(a, r.x, r.y, r.ry);
				i && (r.last = i);
			}), e.dragging = r, t.stopPropagation();
			try {
				e.setPointerCapture?.(t.pointerId);
			} catch {}
		}
	}
	if (e.runtime?.isEye && t.button === 0 && (e.eyeTap = {
		x: t.clientX,
		y: t.clientY,
		t: performance.now()
	}), !e.pick || !e.runtime || t.button !== 0) return;
	e.tapStart = {
		x: t.clientX,
		y: t.clientY,
		t: performance.now()
	};
	let r = e.runtime.pick(n.x, n.y, e.pickNames);
	e.lastHit = r, r && e.dispatchEvent(new CustomEvent("pick", {
		detail: r,
		bubbles: !0,
		composed: !0
	}));
}
function Nm(e, t) {
	try {
		return new RegExp(e).test(t);
	} catch {
		return !1;
	}
}
function Pm(e, t, n) {
	let r = e.runtime;
	if (!r) return {};
	let i = r.worldInstanceAt?.(t, n) ?? "";
	return i ? {
		instance: i,
		src: r.worldSrcOf?.(i) ?? -1
	} : {};
}
function Fm(e, t) {
	let n = e.dragging;
	if (n) {
		e.dragging = null, n.stop(), e.runtime?.dragEnd(n.name, !!n.last);
		try {
			e.releasePointerCapture?.(n.id);
		} catch {}
		if (n.last) {
			e.target && F(e.target, {
				type: "place",
				payload: n.last
			}), e.dispatchEvent(new CustomEvent("place", {
				detail: n.last,
				bubbles: !0,
				composed: !0
			})), e.tapStart = null;
			return;
		}
	}
	if (jm(t)) return;
	let r = e.tapStart ?? e.eyeTap ?? null;
	if (e.tapStart = null, e.eyeTap = null, !r || t.button !== 0 || !e.runtime?.ready || Math.hypot(t.clientX - r.x, t.clientY - r.y) >= 6 || performance.now() - r.t >= 400) return;
	let i = km(e, t);
	if (e.runtime.isEye && !e.runtime.worldInstanceAt(i.x, i.y) && e.runtime.eyeGoAt(i.x, i.y), !e.pick || !e.target) return;
	let a = e.runtime.pick(i.x, i.y, e.pickNames), o = e.pickActionType || "pick";
	a ? F(e.target, {
		type: o,
		payload: {
			objectId: a.objectId,
			x: a.x,
			y: a.y,
			z: a.z,
			...Pm(e, i.x, i.y)
		}
	}) : e.pickEmpty && F(e.target, {
		type: o,
		payload: { objectId: null }
	});
}
function Im(e, t) {
	if (jm(t)) return;
	let n = e.runtime;
	n?.isEye && t.deltaY && (t.preventDefault(), n.eyeStep(t.deltaY < 0 ? 1 : -1));
}
function Lm(e, t) {
	if (jm(t)) return;
	let n = e.runtime;
	if (!n?.isEye || e.dragging || t.ctrlKey || t.metaKey || t.altKey) return;
	let r = t.key.toLowerCase();
	if (r === "arrowup" || r === "z" || r === "w") n.eyeStep(1);
	else if (r === "arrowdown" || r === "s") n.eyeStep(-1);
	else if (r === "arrowleft" || r === "q" || r === "a") n.eyeTurn(Math.PI / 8);
	else if (r === "arrowright" || r === "d") n.eyeTurn(-Math.PI / 8);
	else return;
	t.preventDefault();
}
function Rm(e) {
	e.runtime?.ready && (e.runtime.fitToContent(), e.runtime.render());
}
function zm(e) {
	e.hovering = !0, e.syncPlayback();
}
function Bm(e) {
	e.hovering = !1, e.runtime?.clearHighlight(), e.syncPlayback();
}
var Vm = {
	onWheel: Im,
	onKeyDown: Lm,
	onMove: Am,
	onDown: Mm,
	onUp: Fm,
	onDblClick: Rm,
	onEnter: zm,
	onLeave: Bm
}, Q = class extends E {
	constructor(...e) {
		super(...e), this.src = "", this.asset = null, this.glb = "", this.monde = "", this.splatFx = "", this.splatFxCfg = null, this.splatFxSig = "", this.mondeRef = void 0, this.mondeSig = "", this.mondeParsed = null, this.maxGlbBytes = ct, this.target = "", this.pickActionType = "pick", this.pickNames = "", this.pickEmpty = !1, this.drag = "", this.dragSelected = !1, this.keepHeading = !1, this.camera = M.Orbit, this.viewProvider = "", this.eyeHeight = 1.25, this.fov = 45, this.exposure = 1, this.minDistance = st, this.maxDistance = 50, this.minPolar = 8, this.maxPolar = 172, this.autoRotate = !1, this.gestures = "auto", this.fit = !0, this.pick = !1, this.play = !0, this.playOnHover = !1, this.playOffscreen = !1, this.releaseOffscreen = !0, this.damping = .08, this.dprMax = 2, this.aspectRatio = "", this.dataProvider = "", this.outDataProvider = "", this.outInterval = 80, this.snapshotInterval = 250, this.frameOut = !1, this.postImage = "", this.postBufferA = "", this.postBufferB = "", this.postBufferC = "", this.postBufferD = "", this.postCommon = "", this.postImageCh0 = "", this.postImageCh1 = "", this.postImageCh2 = "", this.postImageCh3 = "", this.postBufferACh0 = "", this.postBufferACh1 = "", this.postBufferACh2 = "", this.postBufferACh3 = "", this.postBufferBCh0 = "", this.postBufferBCh1 = "", this.postBufferBCh2 = "", this.postBufferBCh3 = "", this.postBufferCCh0 = "", this.postBufferCCh1 = "", this.postBufferCCh2 = "", this.postBufferCCh3 = "", this.postBufferDCh0 = "", this.postBufferDCh1 = "", this.postBufferDCh2 = "", this.postBufferDCh3 = "", this.param0 = 0, this.param1 = 0, this.param2 = 0, this.param3 = 0, this.postScale = 1;
	}
};
z([A()], Q.prototype, "src", void 0), z([A({ attribute: !1 })], Q.prototype, "asset", void 0), z([A()], Q.prototype, "glb", void 0), z([A()], Q.prototype, "monde", void 0), z([A({ attribute: "splat-fx" })], Q.prototype, "splatFx", void 0), z([A({
	type: Number,
	attribute: "max-glb-bytes"
})], Q.prototype, "maxGlbBytes", void 0), z([A({ type: String })], Q.prototype, "target", void 0), z([A({
	type: String,
	attribute: "pick-action-type"
})], Q.prototype, "pickActionType", void 0), z([A({
	type: String,
	attribute: "pick-names"
})], Q.prototype, "pickNames", void 0), z([A({
	type: Boolean,
	attribute: "pick-empty"
})], Q.prototype, "pickEmpty", void 0), z([A({ type: String })], Q.prototype, "drag", void 0), z([A({
	type: Boolean,
	attribute: "drag-selected"
})], Q.prototype, "dragSelected", void 0), z([A({
	type: Boolean,
	attribute: "keep-heading"
})], Q.prototype, "keepHeading", void 0), z([A({ reflect: !0 })], Q.prototype, "camera", void 0), z([A({
	type: String,
	attribute: "view-provider"
})], Q.prototype, "viewProvider", void 0), z([A({
	type: Number,
	attribute: "eye-height"
})], Q.prototype, "eyeHeight", void 0), z([A({ type: Number })], Q.prototype, "fov", void 0), z([A({ type: Number })], Q.prototype, "exposure", void 0), z([A({
	type: Number,
	attribute: "min-distance"
})], Q.prototype, "minDistance", void 0), z([A({
	type: Number,
	attribute: "max-distance"
})], Q.prototype, "maxDistance", void 0), z([A({
	type: Number,
	attribute: "min-polar"
})], Q.prototype, "minPolar", void 0), z([A({
	type: Number,
	attribute: "max-polar"
})], Q.prototype, "maxPolar", void 0), z([A({
	type: Boolean,
	attribute: "auto-rotate"
})], Q.prototype, "autoRotate", void 0), z([A({ type: String })], Q.prototype, "gestures", void 0), z([A({ type: Boolean })], Q.prototype, "fit", void 0), z([A({ type: Boolean })], Q.prototype, "pick", void 0), z([A({
	type: Boolean,
	reflect: !0
})], Q.prototype, "play", void 0), z([A({
	type: Boolean,
	attribute: "play-on-hover"
})], Q.prototype, "playOnHover", void 0), z([A({
	type: Boolean,
	attribute: "play-offscreen"
})], Q.prototype, "playOffscreen", void 0), z([A({
	type: Boolean,
	attribute: "release-offscreen"
})], Q.prototype, "releaseOffscreen", void 0), z([A({ type: Number })], Q.prototype, "damping", void 0), z([A({
	type: Number,
	attribute: "dpr-max"
})], Q.prototype, "dprMax", void 0), z([A({
	type: String,
	attribute: "aspect-ratio"
})], Q.prototype, "aspectRatio", void 0), z([A({ type: String })], Q.prototype, "dataProvider", void 0), z([A({
	type: String,
	attribute: "out-data-provider"
})], Q.prototype, "outDataProvider", void 0), z([A({
	type: Number,
	attribute: "out-interval"
})], Q.prototype, "outInterval", void 0), z([A({
	type: Number,
	attribute: "snapshot-interval"
})], Q.prototype, "snapshotInterval", void 0), z([A({
	type: Boolean,
	attribute: "frame-out"
})], Q.prototype, "frameOut", void 0), z([A({ attribute: "post-image" })], Q.prototype, "postImage", void 0), z([A({ attribute: "post-buffer-a" })], Q.prototype, "postBufferA", void 0), z([A({ attribute: "post-buffer-b" })], Q.prototype, "postBufferB", void 0), z([A({ attribute: "post-buffer-c" })], Q.prototype, "postBufferC", void 0), z([A({ attribute: "post-buffer-d" })], Q.prototype, "postBufferD", void 0), z([A({ attribute: "post-common" })], Q.prototype, "postCommon", void 0), z([A({ attribute: "post-image-ch0" })], Q.prototype, "postImageCh0", void 0), z([A({ attribute: "post-image-ch1" })], Q.prototype, "postImageCh1", void 0), z([A({ attribute: "post-image-ch2" })], Q.prototype, "postImageCh2", void 0), z([A({ attribute: "post-image-ch3" })], Q.prototype, "postImageCh3", void 0), z([A({ attribute: "post-buffer-a-ch0" })], Q.prototype, "postBufferACh0", void 0), z([A({ attribute: "post-buffer-a-ch1" })], Q.prototype, "postBufferACh1", void 0), z([A({ attribute: "post-buffer-a-ch2" })], Q.prototype, "postBufferACh2", void 0), z([A({ attribute: "post-buffer-a-ch3" })], Q.prototype, "postBufferACh3", void 0), z([A({ attribute: "post-buffer-b-ch0" })], Q.prototype, "postBufferBCh0", void 0), z([A({ attribute: "post-buffer-b-ch1" })], Q.prototype, "postBufferBCh1", void 0), z([A({ attribute: "post-buffer-b-ch2" })], Q.prototype, "postBufferBCh2", void 0), z([A({ attribute: "post-buffer-b-ch3" })], Q.prototype, "postBufferBCh3", void 0), z([A({ attribute: "post-buffer-c-ch0" })], Q.prototype, "postBufferCCh0", void 0), z([A({ attribute: "post-buffer-c-ch1" })], Q.prototype, "postBufferCCh1", void 0), z([A({ attribute: "post-buffer-c-ch2" })], Q.prototype, "postBufferCCh2", void 0), z([A({ attribute: "post-buffer-c-ch3" })], Q.prototype, "postBufferCCh3", void 0), z([A({ attribute: "post-buffer-d-ch0" })], Q.prototype, "postBufferDCh0", void 0), z([A({ attribute: "post-buffer-d-ch1" })], Q.prototype, "postBufferDCh1", void 0), z([A({ attribute: "post-buffer-d-ch2" })], Q.prototype, "postBufferDCh2", void 0), z([A({ attribute: "post-buffer-d-ch3" })], Q.prototype, "postBufferDCh3", void 0), z([A({ type: Number })], Q.prototype, "param0", void 0), z([A({ type: Number })], Q.prototype, "param1", void 0), z([A({ type: Number })], Q.prototype, "param2", void 0), z([A({ type: Number })], Q.prototype, "param3", void 0), z([A({
	type: Number,
	attribute: "post-scale"
})], Q.prototype, "postScale", void 0);
// src/addons/3d/styles.ts
var Hm = D`
  :host {
    display: block;
    position: relative;
    width: 100%;
    max-width: 100%;
    height: auto;
    aspect-ratio: var(--sonic-3d-ar, 16 / 9);
    overflow: hidden;
    background: #0a0a0a;
    color: #f87171;
    font: 12px/1.4 ui-monospace, monospace;
    touch-action: none;
    cursor: grab;
  }
  :host(:active) {
    cursor: grabbing;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }
  /* bulle de la sélection : posée au-dessus de l'objet, centrée, au-dessus du canvas */
  .anchor {
    position: absolute;
    left: 0;
    top: 0;
    z-index: 2;
    width: 0;
    height: 0;
    pointer-events: none;
    color: var(--sonic-3d-overlay-color, #1f2328);
    font: var(--sonic-3d-overlay-font, 14px/1.4 system-ui, sans-serif);
    cursor: auto;
  }
  .anchor[hidden] {
    display: none;
  }
  .bubble {
    position: absolute;
    left: 0;
    bottom: 10px;
    transform: translateX(-50%);
    pointer-events: auto;
    white-space: nowrap;
  }
  .err {
    position: absolute;
    inset: 0;
    z-index: 1;
    padding: 0.75rem;
    background: rgba(0, 0, 0, 0.85);
    white-space: pre-wrap;
    overflow: auto;
    pointer-events: none;
  }
`;
// src/addons/3d/view-provider.ts
function Um(e) {
	let t = e.viewPub?.get?.();
	if (!t || typeof t != "object") return;
	let n = typeof t.camera == "string" ? t.camera : String(t.camera?.valueOf?.() ?? "");
	n && n !== "undefined" && n !== e.camera && (e.camera = n);
	let r = Number(t.eyeHeight?.valueOf?.() ?? t.eyeHeight);
	Number.isFinite(r) && e.runtime?.setEyeHeight(r);
}
function Wm(e) {
	Gm(e), e.viewProvider && (e.viewPub = fd(e.viewProvider), e.onViewMutation = () => Um(e), e.viewPub.onInternalMutation(e.onViewMutation), Um(e));
}
function Gm(e) {
	e.viewPub && e.onViewMutation && e.viewPub.offInternalMutation(e.onViewMutation), e.viewPub = null;
}
var Km = {
	bind: Wm,
	unbind: Gm,
	read: Um
};
// src/addons/3d/updated.ts
function qm(e, t) {
	return t.some((t) => e.has(t));
}
function Jm(e, t) {
	e.runtime && (t.has("camera") && e.runtime.applyCameraMode(N.cameraMode(e.camera)), (t.has("camera") || t.has("gestures")) && qp.syncGestures(e), t.has("eyeHeight") && e.runtime.setEyeHeight(e.eyeHeight), t.has("viewProvider") && t.get("viewProvider") !== void 0 && Km.bind(e), t.has("camera") && N.cameraMode(e.camera) === "yeux" && !e.hasAttribute("tabindex") && e.setAttribute("tabindex", "0"), t.has("fov") && e.runtime.setFov(e.fov), t.has("exposure") && e.runtime.setExposure(e.exposure), t.has("dprMax") && (e.runtime.setDprMax(e.dprMax), qp.syncSize(e)), t.has("fit") && e.runtime.setFit(e.fit), qm(t, [
		"minDistance",
		"maxDistance",
		"minPolar",
		"maxPolar",
		"camera"
	]) && Dn.applyOrbitLimits(e));
}
function Ym(e, t) {
	t.has("aspectRatio") && lm.applyAspectRatio(e), (t.has("dataProvider") || t.has("outDataProvider")) && (lm.bindFormProvider(e), lm.bindOutPublisher(e));
}
function Xm(e, t) {
	if (Ym(e, t), e.runtime) {
		if (Jm(e, t), (t.has("autoRotate") || t.has("play")) && tn.syncAutoRotate(e), (t.has("play") || t.has("playOnHover") || t.has("playOffscreen")) && e.syncPlayback(), (t.has("playOffscreen") || t.has("releaseOffscreen")) && qp.syncVisibility(e), t.has("damping") && e.runtime && e.runtime.setDamping(e.damping), t.has("splatFx") && Bp.apply(e, e.splatFx), (t.has("src") || t.has("asset") || t.has("glb")) && Dn.run(e), t.has("monde")) {
			let t = e;
			Ip.sync(e, t.formPublisher?.get?.() ?? {});
		}
		yn.propsChanged(t) && yn.applyConfig(e);
	}
}
var Zm = { updated: Xm };
// src/addons/3d/wire.ts
function Qm(e) {
	e.addEventListener("pointermove", e.onPointerMove), e.addEventListener("pointerdown", e.onPointerDown, !0), e.addEventListener("pointerup", e.onPointerUp), e.addEventListener("dblclick", e.onDblClick), e.addEventListener("pointerleave", e.onPointerLeave), e.addEventListener("pointerenter", e.onPointerEnter), e.addEventListener("wheel", e.onWheel, { passive: !1 }), e.addEventListener("keydown", e.onKeyDown), lm.bindFormProvider(e), Km.bind(e), lm.bindOutPublisher(e);
}
function $m(e) {
	e.removeEventListener("pointermove", e.onPointerMove), e.removeEventListener("pointerdown", e.onPointerDown, !0), e.removeEventListener("pointerup", e.onPointerUp), e.removeEventListener("dblclick", e.onDblClick), e.removeEventListener("pointerleave", e.onPointerLeave), e.removeEventListener("pointerenter", e.onPointerEnter), e.removeEventListener("wheel", e.onWheel), e.removeEventListener("keydown", e.onKeyDown), lm.unbindFormProvider(e), Km.unbind(e), tn.stopLoop(e), e.resizeObserver?.disconnect(), e.intersectionObserver?.disconnect(), e.loadToken++, e.ready = !1, e.releasing = !0, _m.revokeAll(e), e.runtime?.dispose(!0), e.runtime = null, e.outPublisher = null, e.releasing = !1;
}
var eh = {
	connect: Qm,
	disconnect: $m
}, th = 8, nh = class extends Q {
	constructor(...e) {
		super(...e), this.errorMessage = "", this.status = "idle", this.writingStatus = !1, this.lastStatusSig = "", this.runtime = null, this.raf = 0, this.startTime = 0, this.frame = 0, this.hovering = !1, this.pointerX = .5, this.pointerY = .5, this.lastHit = null, this.outEventListeners = 0, this.inView = !0, this.ready = !1, this.releasing = !1, this.loadToken = 0, this.resizeObserver = null, this.intersectionObserver = null, this.formPublisher = null, this.outPublisher = null, this.lastOutAt = 0, this.lastSnapshotAt = 0, this.snapshotBusy = !1, this.frameUrls = [], this.snapshotSeq = 0, this.frameSeq = 0, this.lastDrawAt = 0, this.lastFormOrbit = null, this.lastNodesJson = "", this.tapStart = null, this.xrPresenting = !1, this.frameConsumers = /* @__PURE__ */ new Set(), this.moving = 0, this.stillFrames = 0, this.lastMotionYaw = NaN, this.lastMotionPitch = NaN, this.lastMotionDist = NaN, this.onFormMutation = () => {
			if (this.writingStatus) return;
			let e = this.formPublisher?.get() ?? {};
			tm.formParams.applyFormParams(this, e);
		}, this.syncAutoRotate = () => tn.syncAutoRotate(this), this.syncPlayback = () => tn.syncPlayback(this, this.loop), this.bindOutPublisher = () => {
			let e = this.outPublisher;
			lm.bindOutPublisher(this), this.outPublisher && this.outPublisher !== e && this.status !== "idle" && (this.lastStatusSig = "", Sn.set(this, this.status));
		}, this.loop = () => {
			this.raf = requestAnimationFrame(this.loop), this.drawFrame(performance.now()), this.playOnHover && !this.hovering && !this.autoRotate && tn.stopLoop(this);
		}, this.onPointerMove = (e) => Vm.onMove(this, e), this.onPointerDown = (e) => Vm.onDown(this, e), this.onPointerUp = (e) => Vm.onUp(this, e), this.onDblClick = () => Vm.onDblClick(this), this.onWheel = (e) => Vm.onWheel(this, e), this.onKeyDown = (e) => Vm.onKeyDown(this, e), this.onPointerEnter = () => Vm.onEnter(this), this.onPointerLeave = () => Vm.onLeave(this), this.anchorEl = null, this.anchorSig = "";
	}
	static {
		this.styles = Hm;
	}
	get frameConsumerCount() {
		return this.frameConsumers.size;
	}
	connectedCallback() {
		super.connectedCallback(), this.pointerX, this.pointerY, this.lastHit, this.inView, this.releasing, this.loadToken, this.resizeObserver, this.intersectionObserver, this.formPublisher, this.outPublisher, this.lastOutAt, this.lastSnapshotAt, this.snapshotBusy, this.frameUrls, this.snapshotSeq, this.lastFormOrbit, this.syncAutoRotate, this.syncPlayback, this.bindOutPublisher, this.onPointerMove, this.onPointerDown, this.onPointerUp, this.tapStart, this.lastNodesJson, this.onDblClick, this.onPointerEnter, this.onPointerLeave, this.onFormMutation, this.errorMessage, eh.connect(this);
	}
	addEventListener(e, t, n) {
		e === "out" && t && this.outEventListeners++, super.addEventListener(e, t, n);
	}
	removeEventListener(e, t, n) {
		e === "out" && t && (this.outEventListeners = Math.max(0, this.outEventListeners - 1)), super.removeEventListener(e, t, n);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), eh.disconnect(this);
	}
	firstUpdated() {
		lm.firstUpdated(this);
	}
	updated(e) {
		Zm.updated(this, e);
	}
	drawFrame(e) {
		if (!this.runtime || !this.ready) return;
		this.frame++;
		let t = (e - this.startTime) / 1e3, n = Math.max(0, (e - this.lastDrawAt) / 1e3);
		this.lastDrawAt = e, yn.syncFrame(this, t, n, this.frame), this.runtime.render(), this.placeAnchor(), this.frameSeq++, this.trackMotion(t), Cm.maybePublish(this, e, t);
	}
	registerFrameConsumer(e = {}) {
		this.frameConsumers.add(e), qp.syncVisibility(this);
	}
	unregisterFrameConsumer(e = {}) {
		this.frameConsumers.delete(e), qp.syncVisibility(this);
	}
	stopMotion() {
		this.autoRotate = !1, this.runtime?.stopMotion(), this.stillFrames = th, this.moving !== 0 && (this.moving = 0, this.dispatchEvent(new CustomEvent("rest", {
			detail: { moving: 0 },
			bubbles: !0,
			composed: !0
		}))), this.syncPlayback();
	}
	trackMotion(e) {
		if (!this.runtime) return;
		let t = this.runtime.snapshot({
			time: e,
			frame: this.frame,
			hovering: +!!this.hovering,
			pointerX: this.pointerX,
			pointerY: this.pointerY,
			hit: this.lastHit
		}), n = 1e-5, r = Number.isFinite(this.lastMotionYaw) && Math.abs(t.yaw - this.lastMotionYaw) < n && Math.abs(t.pitch - this.lastMotionPitch) < n && Math.abs(t.distance - this.lastMotionDist) < n && !this.autoRotate;
		this.lastMotionYaw = t.yaw, this.lastMotionPitch = t.pitch, this.lastMotionDist = t.distance, r ? (this.stillFrames++, this.stillFrames >= th && this.moving !== 0 && (this.moving = 0, this.dispatchEvent(new CustomEvent("rest", {
			detail: {
				moving: 0,
				yaw: t.yaw,
				pitch: t.pitch
			},
			bubbles: !0,
			composed: !0
		})))) : (this.stillFrames = 0, this.moving = 1);
	}
	getXrHost() {
		let e = this.runtime;
		return !e || !this.ready ? null : {
			renderer: e.renderer,
			scene: e.scene,
			camera: e.camera,
			pause: () => {
				this.xrPresenting = !0, tn.stopLoop(this), e.xrBegin();
			},
			resume: () => {
				this.xrPresenting && (this.xrPresenting = !1, e.xrEnd(), this.syncPlayback());
			},
			render: () => {
				this.xrPresenting && this.runtime === e && (this.frame++, e.renderXr(), this.frameSeq++, Cm.maybePublish(this, performance.now(), (performance.now() - this.startTime) / 1e3));
			},
			bounds: () => e.bounds(),
			pickRay: (t, n) => e.pickRay(t, n, this.pickNames),
			tap: (e) => {
				if (e && (this.lastHit = e, this.dispatchEvent(new CustomEvent("pick", {
					detail: e,
					bubbles: !0,
					composed: !0
				}))), !this.pick || !this.target) return;
				let t = this.pickActionType || "pick";
				if (e) {
					let { objectId: n, x: r, y: i, z: a, instance: o, src: s } = e;
					F(this.target, {
						type: t,
						payload: {
							objectId: n,
							x: r,
							y: i,
							z: a,
							...o ? {
								instance: o,
								src: s
							} : {}
						}
					});
				} else this.pickEmpty && F(this.target, {
					type: t,
					payload: { objectId: null }
				});
			}
		};
	}
	getFrameCanvas() {
		return !this.runtime || !this.ready ? null : this.runtime.renderer.domElement;
	}
	placeAnchor() {
		let e = this.anchorEl ??= this.renderRoot.querySelector(".anchor");
		if (!e || !this.runtime) return;
		let t = this.runtime.selectionScreen();
		if (t) {
			let e = this.clientWidth, n = this.clientHeight;
			t.x = Math.max(Math.min(110, e / 2), Math.min(e - Math.min(110, e / 2), t.x)), t.y = Math.max(60, Math.min(n - 20, t.y));
		}
		let n = t ? `${Math.round(t.x)},${Math.round(t.y)}` : "";
		n !== this.anchorSig && (this.anchorSig = n, t ? (e.hidden = !1, e.style.transform = `translate(${Math.round(t.x)}px, ${Math.round(t.y)}px)`) : e.hidden = !0);
	}
	render() {
		return O`
      <canvas part="canvas"></canvas>
      <div class="anchor" part="selection-anchor" data-overlay hidden><div class="bubble"><slot name="selection"></slot></div></div>
      ${this.errorMessage ? O`<div class="err" part="error">${this.errorMessage}</div>` : null}
    `;
	}
};
z([Fe()], nh.prototype, "errorMessage", void 0), nh = z([k("sonic-3d")], nh);
// src/shared/device/base.ts
function rh(e) {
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
function ih(e, t) {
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
var ah = class extends E {
	constructor(...e) {
		super(...e), this.control = "", this.outDataProvider = "", this.targets = "", this.rate = 30, this.defaultCommand = "toggle", this.triggers = /* @__PURE__ */ new Map(), this.unsubControl = null, this.lastJson = "", this.lastPublish = 0, this.flushTimer = null, this.onClick = (e) => {
			let t = this.targets.split(/\s+/).map((e) => e.replace(/^#/, "")).filter(Boolean);
			if (!t.length) return;
			let n = e.composedPath().find((e) => e instanceof Element && !!e.id && t.includes(e.id));
			n && this.run(this.defaultCommand, this.clickArg(n));
		};
	}
	static {
		this.styles = D`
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
		e.has("control") && (this.unsubControl?.(), this.triggers.clear(), this.unsubControl = this.control ? V(this.control, (e) => this.onControl(e)) : null);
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
		let { status: n, error: r } = ih(e, t);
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
		}, i - (r - this.lastPublish)) : (this.lastPublish = r, this.lastJson = n, Ue(t, this.getState()), this.onPublished());
	}
	onControl(e) {
		if (!e || typeof e != "object") return;
		let t = this.commands();
		for (let n of Object.keys(t)) {
			let t = e[n];
			if (t === void 0) continue;
			let r = this.triggers.get(n);
			r || (r = new Jo(), this.triggers.set(n, r)), r.feed(t) && this.run(n, t && typeof t == "object" ? t : {});
		}
	}
	clickArg(e) {
		return {};
	}
	render() {
		return O``;
	}
};
z([A({ type: String })], ah.prototype, "control", void 0), z([A({
	type: String,
	attribute: "out-data-provider"
})], ah.prototype, "outDataProvider", void 0), z([A({
	type: String,
	attribute: "for"
})], ah.prototype, "targets", void 0), z([A({ type: Number })], ah.prototype, "rate", void 0);
// src/addons/3d/magic-window.ts
function oh(e, t, n, r, i = new j.Quaternion()) {
	let a = j.MathUtils.DEG2RAD, o = new j.Euler(t * a, e * a, -n * a, "YXZ");
	return i.setFromEuler(o), i.multiply(new j.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2)), i.multiply(new j.Quaternion().setFromAxisAngle(new j.Vector3(0, 0, 1), -r * a)), i;
}
function sh(e) {
	let t = new j.Vector3(0, 0, -1).applyQuaternion(e);
	return Math.atan2(-t.x, -t.z);
}
function ch(e, t = 1.6) {
	if (!e) return [
		0,
		t,
		0
	];
	let n = e.max[1] - e.min[1], r = e.min[1] + Math.min(t, Math.max(.1, n * .64));
	return [
		e.center[0],
		r,
		e.center[2]
	];
}
function lh() {
	let e = (typeof window < "u" ? window.DeviceOrientationEvent : void 0) ?? void 0;
	if (!e || typeof e.requestPermission != "function") return Promise.resolve(!0);
	try {
		return e.requestPermission().then((e) => e === "granted", () => !1);
	} catch {
		return Promise.resolve(!1);
	}
}
var uh = class {
	constructor(e, t, n = 1.6) {
		this.host = e, this.el = t, this.eye = n, this.sensors = !1, this.yaw = 0, this.pitch = 0, this.yawOffset = null, this.device = null, this.raf = 0, this.drag = null, this.running = !1, this.onExit = null, this.wasFullscreen = !1, this.savedRadius = "", this.onFullscreen = () => {
			let e = !!document.fullscreenElement;
			this.wasFullscreen && !e && this.onExit?.(), this.wasFullscreen = e;
		}, this.tick = () => {
			if (!this.running) return;
			this.raf = requestAnimationFrame(this.tick);
			let e = this.host.camera;
			this.orientation(e.quaternion), e.updateMatrixWorld(), this.host.render();
		}, this.onOrientation = (e) => {
			let { alpha: t, beta: n, gamma: r } = e;
			if (t === null || n === null || r === null || !this.device && t === 0 && n === 0 && r === 0) return;
			let i = typeof screen < "u" && screen.orientation?.angle || window.orientation || 0, a = oh(t, n, r, Number(i) || 0);
			this.yawOffset === null && (this.yawOffset = 0 - sh(a), this.yaw = sh(this.host.camera.quaternion)), this.device = a, this.sensors = !0;
		}, this.onDown = (e) => {
			this.drag = {
				id: e.pointerId,
				x: e.clientX,
				y: e.clientY
			};
			try {
				this.el.setPointerCapture(e.pointerId);
			} catch {}
		}, this.onMove = (e) => {
			if (!this.drag || e.pointerId !== this.drag.id) return;
			let t = e.clientX - this.drag.x, n = e.clientY - this.drag.y;
			this.drag.x = e.clientX, this.drag.y = e.clientY;
			let r = Math.PI / Math.max(200, this.el.clientWidth || 600);
			this.yaw += t * r, this.device || (this.pitch = j.MathUtils.clamp(this.pitch + n * r, -1.4, 1.4));
		}, this.onUp = () => {
			this.drag = null;
		};
	}
	start() {
		if (this.running) return;
		this.running = !0;
		let e = this.fullscreenTarget();
		e && (this.savedRadius = e.style.borderRadius, e.style.borderRadius = "0");
		try {
			e?.requestFullscreen?.({ navigationUI: "hide" })?.catch?.(() => {});
		} catch {}
		document.addEventListener("fullscreenchange", this.onFullscreen);
		let t = this.host.camera;
		this.yaw = sh(t.quaternion), this.pitch = 0, this.host.pause(), t.position.set(...ch(this.host.bounds(), this.eye)), t.isPerspectiveCamera && t.fov < 60 && (t.fov = 70, t.updateProjectionMatrix()), window.addEventListener("deviceorientation", this.onOrientation), this.el.addEventListener("pointerdown", this.onDown), this.el.addEventListener("pointermove", this.onMove), this.el.addEventListener("pointerup", this.onUp), this.el.addEventListener("pointercancel", this.onUp), this.el.style.touchAction = "none", this.tick();
	}
	stop() {
		if (!this.running) return;
		this.running = !1, document.removeEventListener("fullscreenchange", this.onFullscreen);
		let e = this.fullscreenTarget();
		e && (e.style.borderRadius = this.savedRadius), document.fullscreenElement && document.fullscreenElement === this.fullscreenTarget() && document.exitFullscreen?.().catch(() => {}), cancelAnimationFrame(this.raf), window.removeEventListener("deviceorientation", this.onOrientation), this.el.removeEventListener("pointerdown", this.onDown), this.el.removeEventListener("pointermove", this.onMove), this.el.removeEventListener("pointerup", this.onUp), this.el.removeEventListener("pointercancel", this.onUp), this.el.style.touchAction = "", this.host.resume();
	}
	fullscreenTarget() {
		let e = this.el.getRootNode();
		return (e instanceof ShadowRoot ? e.host : null) ?? this.el;
	}
	orientation(e = new j.Quaternion()) {
		if (this.device) {
			let t = new j.Quaternion().setFromAxisAngle(new j.Vector3(0, 1, 0), (this.yawOffset ?? 0) + this.yaw);
			return e.copy(t).multiply(this.device);
		}
		return e.setFromEuler(new j.Euler(this.pitch, this.yaw, 0, "YXZ"));
	}
}, dh = "sonic-xr", fh = /* @__PURE__ */ new Set([
	"hand-tracking",
	"hit-test",
	"dom-overlay"
]), ph = 1.4;
function mh() {
	let e = (typeof navigator < "u" ? navigator.xr : void 0) ?? null;
	return e && typeof e.requestSession == "function" ? e : null;
}
function hh(e) {
	let t = Array.isArray(e) ? e : typeof e == "string" ? e.replace(/[[\]]/g, " ").trim().split(/[\s,;]+/) : null;
	if (!t || t.length !== 3) return null;
	let n = t.map((e) => Number(e));
	return n.every((e) => Number.isFinite(e)) ? n : null;
}
function gh(e) {
	return [...new Set(e.split(/[\s,]+/).filter((e) => fh.has(e)))];
}
function _h(e, t, n, r) {
	let i = e?.center ?? [
		0,
		0,
		0
	], a = 1 + (e ? Math.hypot(e.max[0] - e.min[0], e.max[1] - e.min[1], e.max[2] - e.min[2]) : 1) * t / 2, o = n === "local-floor" ? ph : 0;
	return [
		r[0] - i[0] * t,
		o + r[1] - i[1] * t,
		-a + r[2] - i[2] * t
	];
}
function vh() {
	let e = globalThis.XRWebGLBinding;
	if (!e) return () => {};
	let t = e.prototype, n = Object.getOwnPropertyDescriptor(t, "createProjectionLayer");
	return !n || !n.configurable ? () => {} : (delete t.createProjectionLayer, () => {
		Object.prototype.hasOwnProperty.call(t, "createProjectionLayer") || Object.defineProperty(t, "createProjectionLayer", n);
	});
}
var yh = "sonic-xr:ar-refused";
function bh() {
	try {
		return typeof localStorage < "u" && localStorage.getItem(yh) === "1";
	} catch {
		return !1;
	}
}
function xh() {
	try {
		localStorage.setItem(yh, "1");
	} catch {}
}
function Sh(e, t, n = 1) {
	let r = Number(t);
	if (t !== "auto" && t !== "" && Number.isFinite(r) && r > 0) return r;
	if (t !== "auto") return Math.max(.001, n);
	if (!e) return 1;
	let i = Math.max(e.max[0] - e.min[0], e.max[2] - e.min[2], .001);
	return Math.min(1, .6 / i);
}
function Ch(e, t, n) {
	let r = e?.center ?? [
		0,
		0,
		0
	], i = e?.min[1] ?? 0;
	return [
		n[0] - r[0] * t,
		n[1] - i * t,
		n[2] - r[2] * t
	];
}
var $ = class extends ah {
	constructor(...e) {
		super(...e), this.target = "", this.mode = "auto", this.reference = "local-floor", this.features = "", this.overlay = "", this.offset = "", this.scale = 1, this.reticle = !1, this.store = "", this.fallback = "magic", this.arScale = "auto", this.arHide = "plafond", this.arHidden = [], this.eye = 1.6, this.magicWin = null, this.fallbackLevel = {
			vr: 0,
			ar: 0
		}, this.feature = "xr-spatial-tracking", this.state = {
			status: "idle",
			error: null,
			supported: !1,
			allowed: "unknown",
			active: !1,
			mode: null,
			modes: {
				vr: !1,
				ar: !1,
				magic: !0
			},
			magic: !1,
			sensors: !1,
			blend: null,
			layer: null,
			detail: null,
			presenting: !1,
			reference: null,
			hit: null,
			inputs: []
		}, this.session = null, this.host = null, this.saved = null, this.hitSource = null, this.reticleMesh = null, this.lastHit = null, this.overlayEl = null, this.lastFrame = null, this.refSpace = null, this.onKey = (e) => {
			e.key === "Escape" && this.stopMagic();
		}, this.onEnd = () => void this.teardown(!1), this.onBeforeSelect = (e) => e.preventDefault(), this.onXrFrame = (e, t) => {
			this.lastFrame = t ?? null, t && this.hitSource && t.getHitTestResults && this.trackHit(t), this.host?.render();
		}, this.onInputs = () => this.patch({ inputs: this.readInputs() }), this.onSelect = (e) => {
			let t = this.host;
			if (!t) return;
			if (this.state.mode === "ar" && this.lastHit && e.inputSource?.targetRayMode === "screen") {
				this.place();
				return;
			}
			let n = e.inputSource, r = e.frame ?? this.lastFrame, i = n?.targetRaySpace, a = r && i ? r.getPose(i, this.refSpace) : null, o = null;
			if (a) {
				let { position: e, orientation: n } = a.transform, r = new j.Vector3(0, 0, -1).applyQuaternion(new j.Quaternion(n.x, n.y, n.z, n.w));
				t.scene.updateMatrixWorld(!0), o = t.pickRay([
					e.x,
					e.y,
					e.z
				], [
					r.x,
					r.y,
					r.z
				]);
			}
			let s = o ? t.scene.worldToLocal(new j.Vector3(o.x, o.y, o.z)) : null, c = o && s ? {
				...o,
				x: wh(s.x),
				y: wh(s.y),
				z: wh(s.z)
			} : null;
			t.tap(c);
			let l = {
				objectId: c?.objectId ?? null,
				...c?.instance ? {
					instance: c.instance,
					src: c.src
				} : {},
				point: c ? [
					c.x,
					c.y,
					c.z
				] : null,
				hand: n?.handedness ?? "none",
				mode: this.state.mode,
				hit: this.state.hit
			};
			this.store && F(this.store, {
				type: "xr:select",
				payload: l
			}), this.emit("sonic-xr-select", l);
		};
	}
	commands() {
		return {
			enter: (e) => e.mode === "magic" ? this.startMagic() : this.enter(e),
			exit: () => this.exit(),
			toggle: (e) => {
				if (this.session || this.magicWin) return this.exit();
				let t = this.state.modes.vr || this.state.modes.ar;
				return e.mode === "magic" || !t && e.mode === void 0 && this.fallback !== "none" ? this.startMagic() : this.enter(e);
			},
			magic: () => this.magicWin ? this.stopMagic() : this.startMagic(),
			place: () => this.place()
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.probe();
	}
	clickArg(e) {
		let t = e.getAttribute("data-xr-mode");
		return t === "vr" || t === "ar" || t === "magic" ? { mode: t } : {};
	}
	startMagic() {
		if (this.magicWin) return !0;
		if (this.session) return this.patch({
			status: "error",
			error: "une session immersive est déjà ouverte"
		}), !1;
		let e = this.targetHost();
		if (!e) return this.patch({
			status: "error",
			error: "scène sonic-3d introuvable ou pas encore prête (target)"
		}), !1;
		let t = lh(), n = new uh(e, e.renderer.domElement, Number(this.eye) || 1.6);
		return n.onExit = () => this.stopMagic(), this.magicWin = n, n.start(), document.addEventListener("keydown", this.onKey), this.patch({
			status: "ready",
			error: null,
			active: !0,
			magic: !0,
			sensors: !1,
			mode: null
		}), t.then(() => {
			setTimeout(() => {
				this.magicWin === n && this.patch({ sensors: n.sensors });
			}, 600);
		}), this.emit("sonic-xr-change", this.getState()), !0;
	}
	stopMagic() {
		let e = this.magicWin;
		return e && (this.magicWin = null, e.stop(), document.removeEventListener("keydown", this.onKey), this.patch({
			status: "idle",
			active: !1,
			magic: !1,
			sensors: !1
		}), this.emit("sonic-xr-change", this.getState())), !0;
	}
	disconnectedCallback() {
		this.stopMagic(), this.exit(), super.disconnectedCallback();
	}
	async probe() {
		let e = mh(), t = rh(this.feature);
		if (!e) {
			this.patch({
				supported: !1,
				allowed: t,
				...this.fallback === "none" ? {
					status: "unsupported",
					error: "WebXR non disponible dans ce navigateur (HTTPS requis)"
				} : {}
			});
			return;
		}
		let n = async (t) => {
			try {
				return !!await e.isSessionSupported(t);
			} catch {
				return !1;
			}
		}, [r, i] = await Promise.all([n("immersive-vr"), n("immersive-ar")]), a = i && !bh(), o = !r && !a;
		this.patch({
			supported: !0,
			allowed: t,
			modes: {
				vr: r,
				ar: a,
				magic: !0
			},
			...this.session || this.magicWin ? {} : o && this.fallback === "none" ? {
				status: "unsupported",
				error: "aucun casque ni mode AR disponible sur cet appareil"
			} : {
				status: "idle",
				error: null
			}
		});
	}
	wantedMode(e) {
		let t = e.mode ?? this.mode;
		return t === "vr" || t === "ar" ? t : this.state.modes.ar ? "ar" : "vr";
	}
	root() {
		let e = this.isConnected ? this.getRootNode() : document;
		return e instanceof ShadowRoot || e instanceof Document ? e : document;
	}
	byId(e) {
		let t = e.trim().replace(/^#/, "");
		if (!/^[\w-]+$/.test(t)) return null;
		let n = this.root() === document ? [document] : [this.root(), document];
		for (let e of n) {
			let n = e.getElementById(t);
			if (n) return n;
		}
		return null;
	}
	targetHost() {
		let e = this.byId(this.target);
		return typeof e?.getXrHost == "function" ? e.getXrHost() : null;
	}
	enter(e = {}) {
		if (this.session) return !0;
		let t = mh();
		if (!t) return this.patch({
			status: "unsupported",
			error: "WebXR non disponible dans ce navigateur (HTTPS requis)",
			supported: !1
		}), !1;
		let n = this.targetHost();
		if (!n) return this.patch({
			status: "error",
			error: "scène sonic-3d introuvable ou pas encore prête (target)"
		}), !1;
		let r = this.wantedMode(e), i = gh(this.features), a = ["local-floor", ...i.filter((e) => e !== "dom-overlay" && e !== "hit-test")];
		r === "ar" && a.push("hit-test");
		let o = { optionalFeatures: a };
		if (r === "ar" && i.includes("dom-overlay")) {
			let e = this.byId(this.overlay);
			e && (a.push("dom-overlay"), o.domOverlay = { root: e }, this.overlayEl = e, e.addEventListener("beforexrselect", this.onBeforeSelect));
		}
		let s = this.state.detail && this.fallbackLevel[r] > 0 ? [this.state.detail] : [];
		this.patch({
			status: "requesting",
			error: null,
			detail: null,
			mode: r
		});
		let c = r === "ar" ? "immersive-ar" : "immersive-vr", l = [o];
		o.domOverlay && l.push({ optionalFeatures: a.filter((e) => e !== "dom-overlay") }), r === "ar" && l.push({ optionalFeatures: ["hit-test"] }), l.push({});
		let u = "réalité " + (r === "ar" ? "augmentée" : "virtuelle"), d = Math.min(this.fallbackLevel[r], l.length - 1), f = (e) => {
			let a;
			try {
				a = t.requestSession(c, l[e]);
			} catch (t) {
				return p(t, e);
			}
			return a.then((t) => (e > 0 && l[e].domOverlay === void 0 && this.cleanupOverlay(), this.start(t, n, r, i)), (t) => p(t, e));
		}, p = (e, t) => {
			let n = e?.name ?? "Error", i = e instanceof Error ? e.message : String(e);
			s.push(`${n}: ${i}`), this.cleanupOverlay();
			let a = n === "NotSupportedError" || n === "TypeError";
			return a && t + 1 < l.length ? (this.fallbackLevel[r] = t + 1, this.patch({
				status: "error",
				error: `${u} : ce navigateur refuse une des options demandées. Touchez de nouveau pour réessayer avec moins d'options.`,
				mode: null,
				detail: s.join(" | ")
			}), !1) : (this.fail(e, u), a && r === "ar" ? (xh(), this.fallbackLevel.ar = 0, this.patch({
				mode: null,
				detail: s.join(" | "),
				modes: {
					...this.state.modes,
					ar: !1
				},
				error: "réalité augmentée indisponible sur ce téléphone (non certifié ARCore, ou « Services Google Play pour la RA » absent) ; « Regarder autour » reste possible"
			}), !1) : (this.patch({
				mode: null,
				detail: s.join(" | ")
			}), !1));
		};
		return f(d);
	}
	async start(e, t, n, r) {
		this.session = e, this.host = t;
		try {
			let r = this.reference === "local" ? "local" : "local-floor";
			try {
				await e.requestReferenceSpace(r);
			} catch {
				r = "local";
			}
			let { renderer: i, scene: a } = t;
			i.xr.enabled = !0, i.xr.setReferenceSpaceType(r), this.saved = {
				position: a.position.clone(),
				scale: a.scale.clone(),
				background: a.background,
				clearAlpha: i.getClearAlpha()
			}, t.pause();
			let o = n === "ar" ? vh() : () => {};
			try {
				await i.xr.setSession(e);
			} finally {
				o();
			}
			this.refSpace = i.xr.getReferenceSpace(), n === "ar" && (a.background = null, i.setClearAlpha(0));
			let s = t.bounds();
			if (n === "ar") {
				let e = Sh(s, this.arScale, Number(this.scale) || 1);
				a.scale.setScalar(e);
				let t = hh(this.offset) ?? [
					0,
					0,
					0
				], n = [
					t[0],
					(r === "local-floor" ? .75 : -.6) + t[1],
					-.9 + t[2]
				];
				a.position.set(...Ch(s, e, n)), this.hideForAr(a);
			} else {
				let e = Math.max(.001, Number(this.scale) || 1);
				a.scale.setScalar(e), a.position.set(..._h(s, e, r, hh(this.offset) ?? [
					0,
					0,
					0
				]));
			}
			if (a.updateMatrixWorld(!0), e.addEventListener("end", this.onEnd), e.addEventListener("select", this.onSelect), e.addEventListener("inputsourceschange", this.onInputs), n === "ar" && e.requestHitTestSource) {
				try {
					let t = await e.requestReferenceSpace("viewer");
					this.hitSource = await e.requestHitTestSource({ space: t }) ?? null;
				} catch {
					this.hitSource = null;
				}
				this.hitSource && this.addReticle();
			}
			i.setAnimationLoop(this.onXrFrame);
			let c = i.xr, l = c.getBaseLayer?.(), u = globalThis.XRWebGLLayer;
			return this.patch({
				status: "ready",
				error: null,
				active: !0,
				presenting: !0,
				mode: n,
				reference: r,
				inputs: this.readInputs(),
				blend: c.getEnvironmentBlendMode?.() ?? null,
				layer: l ? u && l instanceof u ? "webgl" : "projection" : null
			}), this.emit("sonic-xr-change", this.getState()), !0;
		} catch (e) {
			return this.fail(e, "session XR"), await this.teardown(!0), !1;
		}
	}
	async exit() {
		if (this.magicWin) return this.stopMagic();
		let e = this.session;
		if (!e) return !0;
		try {
			await e.end();
		} catch {}
		return this.session === e && await this.teardown(!1), !0;
	}
	place() {
		let e = this.host;
		if (!e || !this.lastHit) return this.patch({ error: "aucun point visé : viser une surface en réalité augmentée (features=\"hit-test\")" }), !1;
		let t = e.scene.scale.x;
		return e.scene.position.set(...Ch(e.bounds(), t, this.lastHit)), e.scene.updateMatrixWorld(!0), this.patch({ error: null }), this.emit("sonic-xr-place", {
			x: this.lastHit[0],
			y: this.lastHit[1],
			z: this.lastHit[2]
		}), !0;
	}
	hideForAr(e) {
		let t = new Set(this.arHide.split(/[\s,]+/).filter(Boolean));
		t.size && e.traverse((e) => {
			t.has(e.name) && e.visible && (e.visible = !1, this.arHidden.push(e));
		});
	}
	showHidden() {
		for (let e of this.arHidden) e.visible = !0;
		this.arHidden = [];
	}
	async teardown(e) {
		let t = this.session, n = this.host;
		this.session = null, this.host = null, this.showHidden(), t?.removeEventListener("end", this.onEnd), t?.removeEventListener("select", this.onSelect), t?.removeEventListener("inputsourceschange", this.onInputs);
		try {
			this.hitSource?.cancel();
		} catch {}
		if (this.hitSource = null, this.lastHit = null, this.lastFrame = null, this.refSpace = null, this.cleanupOverlay(), n) {
			let { renderer: e, scene: t } = n;
			e.setAnimationLoop(null), this.reticleMesh &&= (t.remove(this.reticleMesh), this.reticleMesh.geometry.dispose(), this.reticleMesh.material.dispose(), null), this.saved && (t.position.copy(this.saved.position), t.scale.copy(this.saved.scale), t.background = this.saved.background, e.setClearAlpha(this.saved.clearAlpha), t.updateMatrixWorld(!0)), e.xr.enabled = !1, n.resume();
		}
		this.saved = null, this.patch(e ? {
			active: !1,
			presenting: !1,
			hit: null,
			inputs: [],
			mode: null
		} : {
			status: "idle",
			error: null,
			active: !1,
			presenting: !1,
			hit: null,
			inputs: [],
			mode: null,
			reference: null
		}), e || this.emit("sonic-xr-change", this.getState());
	}
	cleanupOverlay() {
		this.overlayEl?.removeEventListener("beforexrselect", this.onBeforeSelect), this.overlayEl = null;
	}
	trackHit(e) {
		let t = e.getHitTestResults(this.hitSource)[0]?.getPose(this.refSpace), n = this.host;
		if (!t) {
			this.reticleMesh && (this.reticleMesh.visible = !1), this.lastHit && (this.lastHit = null, this.patch({ hit: null }, !1));
			return;
		}
		let r = t.transform.position;
		if (this.lastHit = [
			r.x,
			r.y,
			r.z
		], this.reticleMesh && n) {
			let e = n.scene.worldToLocal(new j.Vector3(r.x, r.y, r.z));
			this.reticleMesh.position.copy(e), this.reticleMesh.scale.setScalar(1 / n.scene.scale.x), this.reticleMesh.visible = !0;
		}
		this.patch({ hit: {
			x: wh(r.x),
			y: wh(r.y),
			z: wh(r.z)
		} }, !1);
	}
	addReticle() {
		let e = this.host;
		if (!e) return;
		let t = new j.Mesh(new j.RingGeometry(.07, .09, 32).rotateX(-Math.PI / 2), new j.MeshBasicMaterial({
			color: 16777215,
			transparent: !0,
			opacity: .85,
			depthTest: !1
		}));
		t.name = "sonic-xr-reticle", t.visible = !1, t.renderOrder = 999, e.scene.add(t), this.reticleMesh = t;
	}
	readInputs() {
		return (this.session?.inputSources ? [...this.session.inputSources] : []).map((e) => ({
			handedness: e.handedness ?? "none",
			mode: e.targetRayMode ?? "tracked-pointer",
			hand: !!e.hand
		}));
	}
};
z([A({ type: String })], $.prototype, "target", void 0), z([A({ type: String })], $.prototype, "mode", void 0), z([A({ type: String })], $.prototype, "reference", void 0), z([A({ type: String })], $.prototype, "features", void 0), z([A({ type: String })], $.prototype, "overlay", void 0), z([A({ type: String })], $.prototype, "offset", void 0), z([A({ type: Number })], $.prototype, "scale", void 0), z([A({ type: Boolean })], $.prototype, "reticle", void 0), z([A({ type: String })], $.prototype, "store", void 0), z([A({ type: String })], $.prototype, "fallback", void 0), z([A({
	type: String,
	attribute: "ar-scale"
})], $.prototype, "arScale", void 0), z([A({
	type: String,
	attribute: "ar-hide"
})], $.prototype, "arHide", void 0), z([A({ type: Number })], $.prototype, "eye", void 0), $ = z([k(dh)], $);
function wh(e) {
	return Math.round(e * 1e3) / 1e3;
}
export { ht as FrameConsumerRegistry, nh as Sonic3d, M as Sonic3dCameraMode, $ as SonicXr, bh as arRefusedHere, Sh as arScaleFor, St as cloneMediaRef, _m as frameCapture, _h as framePosition, cn as frameSource, vh as hideProjectionLayers, mt as isFrameConsumerHost, pt as isFrameSource, gh as parseFeatures, hh as parseVec3, Ch as placePosition, bt as toMediaUrl, Jt as wantsOffscreenPlay };
