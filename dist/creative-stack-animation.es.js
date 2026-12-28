import { LitElement as e, css as t, html as n } from "lit";
import { customElement as r, property as i } from "lit/decorators.js";
import { dp as a, get as o, set as s } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/audio/dp.ts
function c(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var l = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function u(e, t) {
	let n = a(e), r = null, i = !1, o = (e) => {
		let n = c(e);
		r = l(n), t(n);
	}, s = () => {
		if (i || typeof n.get != "function") return;
		let e = c(n.get()), a = l(e);
		if (a !== r) {
			r = a, i = !0;
			try {
				t(e);
			} finally {
				i = !1;
			}
		}
	};
	return n.onAssign(o), n.onInternalMutation?.(s), () => {
		n.offAssign(o), n.offInternalMutation?.(s);
	};
}
// src/addons/animation/attrs.ts
var d = {
	fromAttribute(e) {
		if (e === null) return !1;
		let t = e.trim().toLowerCase();
		return t !== "false" && t !== "0";
	},
	toAttribute(e) {
		return e ? "" : null;
	}
}, f = {
	fromAttribute(e) {
		if (e === null || e.trim() === "") return null;
		try {
			return JSON.parse(e);
		} catch {
			return null;
		}
	},
	toAttribute(e) {
		return e == null ? null : JSON.stringify(e);
	}
};
function p() {
	try {
		return typeof window < "u" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	} catch {
		return !1;
	}
}
// src/addons/animation/clock-core.ts
var m = class {
	constructor() {
		this.t = 0, this.playing = !1, this.rate = 1, this.direction = 1, this.mode = "once", this.duration = 1;
	}
	advance(e) {
		if (!this.playing || !(e > 0) || !(this.duration > 0)) return !1;
		let t = this.t, n = this.playing, r = this.t + e * this.rate * this.direction / this.duration;
		if (this.mode === "loop") r = (r % 1 + 1) % 1;
		else if (this.mode === "pingpong") {
			let e = 0;
			for (; (r > 1 || r < 0) && e++ < 8;) r = r > 1 ? 2 - r : -r, this.direction = this.direction === 1 ? -1 : 1;
			r = Math.min(1, Math.max(0, r));
		} else r >= 1 && this.rate * this.direction > 0 ? (r = 1, this.playing = !1) : r <= 0 && this.rate * this.direction < 0 && (r = 0, this.playing = !1);
		return this.t = r, r !== t || this.playing !== n;
	}
	seek(e) {
		this.t = Math.min(1, Math.max(0, Number.isFinite(e) ? e : 0));
	}
	play() {
		this.mode === "once" && (this.rate * this.direction > 0 && this.t >= 1 ? this.t = 0 : this.rate * this.direction < 0 && this.t <= 0 && (this.t = 1)), this.playing = !0;
	}
	pause() {
		this.playing = !1;
	}
	snapshot(e) {
		return {
			t: this.t,
			time: this.t * this.duration,
			duration: this.duration,
			playing: this.playing,
			rate: this.rate,
			direction: this.direction,
			origin: e
		};
	}
};
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function h(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/animation/clock.ts
var g = "sonic-clock", _ = 0;
function ee(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (typeof e == "string" && e.trim() !== "") {
		let t = Number(e);
		return Number.isFinite(t) ? t : null;
	}
	return null;
}
var v = class extends e {
	constructor(...e) {
		super(...e), this.dataProvider = "", this.duration = 1, this.mode = "once", this.rate = 1, this.autoplay = !1, this.onHidden = "freeze", this.core = new m(), this.origin = `clock-${++_}`, this.raf = 0, this.last = 0, this.writing = !1, this.written = {}, this.unsubs = [], this.started = !1, this.onVisibility = () => {
			!document.hidden && this.onHidden !== "catch-up" && (this.last = performance.now());
		}, this.tick = (e) => {
			if (this.raf = 0, !this.isConnected) return;
			let t = Math.max(0, (e - this.last) / 1e3);
			this.last = e, this.core.advance(t), this.publish(), this.core.playing && (this.raf = requestAnimationFrame(this.tick));
		};
	}
	static {
		this.styles = t`
    :host {
      display: none;
    }
  `;
	}
	getState() {
		return this.core.snapshot(this.origin);
	}
	play() {
		this.core.play(), this.publish(), this.loop();
	}
	pause() {
		this.core.pause(), this.publish();
	}
	seek(e) {
		this.core.seek(e), this.publish();
	}
	connectedCallback() {
		super.connectedCallback(), document.addEventListener("visibilitychange", this.onVisibility), this.setup();
	}
	disconnectedCallback() {
		document.removeEventListener("visibilitychange", this.onVisibility), this.teardown(), super.disconnectedCallback();
	}
	updated(e) {
		this.isConnected && (e.has("dataProvider") ? (this.teardown(), this.setup()) : (e.has("duration") || e.has("mode") || e.has("rate")) && (this.configureCore(), this.publish()));
	}
	configureCore() {
		this.core.duration = Number.isFinite(this.duration) && this.duration > 0 ? this.duration : 1, this.core.mode = this.mode === "loop" || this.mode === "pingpong" ? this.mode : "once", this.core.rate = Number.isFinite(this.rate) ? this.rate : 1;
	}
	setup() {
		this.configureCore();
		let e = this.dataProvider.trim();
		e && this.unsubs.push(u(`${e}.t`, (e) => {
			let t = ee(e);
			this.writing || t === null || Math.abs(t - this.core.t) < 1e-9 || (this.core.seek(t), this.core.pause(), this.publish());
		}), u(`${e}.playing`, (e) => {
			this.writing || typeof e != "boolean" || e === this.core.playing || (e ? this.core.play() : this.core.pause(), this.publish(), this.loop());
		}), u(`${e}.rate`, (e) => {
			let t = ee(e);
			this.writing || t === null || t === this.core.rate || (this.core.rate = t, this.publish());
		})), this.written = {}, this.autoplay && !this.started && (this.started = !0, this.core.play()), this.publish(), this.loop();
	}
	teardown() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.raf && cancelAnimationFrame(this.raf), this.raf = 0;
	}
	loop() {
		!this.raf && this.core.playing && (this.last = performance.now(), this.raf = requestAnimationFrame(this.tick));
	}
	publish() {
		let e = this.dataProvider.trim();
		if (!e) return;
		let t = this.core.snapshot(this.origin);
		this.writing = !0;
		try {
			for (let [n, r] of Object.entries(t)) this.written[n] !== r && s(`${e}.${n}`, r);
		} finally {
			this.writing = !1;
		}
		this.written = t;
	}
	render() {
		return n``;
	}
};
h([i({ type: String })], v.prototype, "dataProvider", void 0), h([i({ type: Number })], v.prototype, "duration", void 0), h([i({ type: String })], v.prototype, "mode", void 0), h([i({ type: Number })], v.prototype, "rate", void 0), h([i({ converter: d })], v.prototype, "autoplay", void 0), h([i({
	type: String,
	attribute: "on-hidden"
})], v.prototype, "onHidden", void 0), v = h([r(g)], v);
// src/addons/animation/timeline-core.ts
var y = {
	maxDepth: 8,
	maxTargets: 200,
	maxDuration: 600
}, te = [
	"opacity",
	"x",
	"y",
	"scale",
	"rotate",
	"blur"
];
function ne(e) {
	return te.includes(e) || /^--[A-Za-z0-9_-]+$/.test(e);
}
function re(e, t, n, r) {
	let i = 3 * e, a = 3 * (n - e) - i, o = 1 - i - a, s = 3 * t, c = 3 * (r - t) - s, l = 1 - s - c, u = (e) => ((o * e + a) * e + i) * e, d = (e) => ((l * e + c) * e + s) * e, f = (e) => (3 * o * e + 2 * a) * e + i;
	return (e) => {
		if (e <= 0) return 0;
		if (e >= 1) return 1;
		let t = e;
		for (let n = 0; n < 8; n++) {
			let n = u(t) - e;
			if (Math.abs(n) < 1e-6) return d(t);
			let r = f(t);
			if (Math.abs(r) < 1e-6) break;
			t -= n / r;
		}
		let n = 0, r = 1;
		t = e;
		for (let i = 0; i < 24; i++) {
			let i = u(t);
			if (Math.abs(i - e) < 1e-6) break;
			i < e ? n = t : r = t, t = (n + r) / 2;
		}
		return d(t);
	};
}
function ie(e) {
	if (Array.isArray(e) && e.length === 4 && e.every((e) => typeof e == "number")) return re(e[0], e[1], e[2], e[3]);
	switch (e) {
		case "easeIn": return (e) => e * e;
		case "easeOut": return (e) => 1 - (1 - e) * (1 - e);
		case "easeInOut": return (e) => e < .5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2;
		default: return (e) => e;
	}
}
var b = (e, t) => typeof e == "number" && Number.isFinite(e) ? e : t;
function x(e, t = {}) {
	let n = {
		duration: 0,
		tweens: [],
		texts: [],
		sets: [],
		labels: []
	}, r = t.countTargets ?? (() => 1), i = 0, a = (e) => Math.max(1, e.reduce((e, t) => e + Math.max(0, r(t)), 0)), o = (e, t, r, s) => {
		if (!e || typeof e != "object" || s > y.maxDepth) return 0;
		switch (e.type) {
			case "tween":
			case "text": {
				let o = e, s = Array.isArray(o.targets) ? o.targets.filter((e) => typeof e == "string") : [], c = Math.max(0, b(o.delay, 0)), l = Math.max(0, b(o.duration, .5)), u = Math.max(0, a(s) - 1) * r, d = {
					start: t + c,
					duration: l,
					targets: s,
					staggerEach: r,
					ease: ie(o.ease)
				};
				if (e.type === "tween") n.tweens.push({
					...d,
					props: e.props ?? {}
				});
				else {
					let t = e;
					n.texts.push({
						...d,
						mode: t.mode === "type" ? "type" : "count",
						from: b(t.from, 0),
						to: b(t.to, 100),
						decimals: Math.max(0, Math.min(6, Math.round(b(t.decimals, 0)))),
						prefix: typeof t.prefix == "string" ? t.prefix : "",
						suffix: typeof t.suffix == "string" ? t.suffix : ""
					});
				}
				let f = c + l + u;
				return i = Math.max(i, t + f), f;
			}
			case "seq": {
				let n = 0;
				for (let i of e.nodes ?? []) n += o(i, t + n, r, s + 1);
				return n;
			}
			case "par": {
				let n = 0;
				for (let i of e.nodes ?? []) n = Math.max(n, o(i, t, r, s + 1));
				return n;
			}
			case "stagger": {
				let n = Math.max(0, b(e.each, .1)), r = 0;
				return (e.nodes ?? []).forEach((e, i) => {
					r = Math.max(r, i * n + o(e, t + i * n, n, s + 1));
				}), r;
			}
			case "set": {
				let r = t + Math.max(0, b(e.at, 0));
				return typeof e.path == "string" && e.path && n.sets.push({
					at: r,
					path: e.path,
					value: e.value
				}), i = Math.max(i, r), 0;
			}
			case "label": {
				let r = t + Math.max(0, b(e.at, 0));
				return typeof e.name == "string" && e.name && n.labels.push({
					at: r,
					name: e.name
				}), i = Math.max(i, r), 0;
			}
			default: return 0;
		}
	};
	return o(e, 0, 0, 1), n.duration = Math.min(y.maxDuration, i), n.labels.sort((e, t) => e.at - t.at), n.sets.sort((e, t) => e.at - t.at), n;
}
var S = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
function ae(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = (e) => {
		let t = r.get(e);
		return t || r.set(e, t = { props: {} }), t;
	}, a = /* @__PURE__ */ new Map(), o = (e, n, r, i, o) => {
		let s = a.get(e);
		s || a.set(e, s = /* @__PURE__ */ new Map());
		let c = s.get(n), l = r <= t;
		c ? l ? (!c.started || r > c.start || r === c.start && i >= c.order) && s.set(n, {
			start: r,
			value: o,
			started: l,
			order: i
		}) : !c.started && r < c.start && s.set(n, {
			start: r,
			value: o,
			started: l,
			order: i
		}) : s.set(n, {
			start: r,
			value: o,
			started: l,
			order: i
		});
	}, s = 0, c = (e) => {
		let t = [];
		for (let r of e) for (let e of n(r)) t.includes(e) || t.push(e);
		return t;
	}, l = (e, n, r) => r(n <= 0 ? +(t >= e) : S((t - e) / n));
	for (let t of e.tweens) s++, c(t.targets).forEach((e, n) => {
		let r = t.start + n * t.staggerEach, i = l(r, t.duration, t.ease);
		for (let [n, a] of Object.entries(t.props)) {
			if (!Array.isArray(a) || a.length !== 2) continue;
			let [t, c] = a;
			typeof t == "number" && typeof c == "number" && o(e, n, r, s, t + (c - t) * i);
		}
	});
	for (let [e, t] of a) {
		let n = i(e);
		for (let [e, r] of t) n.props[e] = r.value;
	}
	let u = /* @__PURE__ */ new Map();
	for (let n of e.texts) s++, c(n.targets).forEach((e, r) => {
		let i = n.start + r * n.staggerEach, a = l(i, n.duration, n.ease), o = n.mode === "type" ? {
			mode: "type",
			progress: a
		} : {
			mode: "count",
			value: n.from + (n.to - n.from) * a,
			decimals: n.decimals,
			prefix: n.prefix,
			suffix: n.suffix
		}, c = i <= t, d = u.get(e);
		(!d || c && (!d.started || i >= d.start) || !c && !d.started && i < d.start) && u.set(e, {
			start: i,
			state: o,
			started: c,
			order: s
		});
	});
	for (let [e, t] of u) i(e).text = t.state;
	return r;
}
function oe(e, t) {
	let n = "";
	for (let r of e.labels) r.at <= t && (n = r.name);
	return n;
}
function se(e, t, n) {
	return n <= t ? [] : e.sets.filter((e) => e.at > t && e.at <= n);
}
var C = /* @__PURE__ */ new WeakMap(), w = (e) => Math.round(e * 1e4) / 1e4;
function ce(e, t) {
	let n = e.style;
	if (!n) return;
	let r = t.props;
	"opacity" in r && (n.opacity = String(w(r.opacity)));
	let i = [];
	("x" in r || "y" in r) && i.push(`translate(${w(r.x ?? 0)}px, ${w(r.y ?? 0)}px)`), "rotate" in r && i.push(`rotate(${w(r.rotate)}deg)`), "scale" in r && i.push(`scale(${w(r.scale)})`), i.length && (n.transform = i.join(" ")), "blur" in r && (n.filter = `blur(${w(Math.max(0, r.blur))}px)`);
	for (let [e, t] of Object.entries(r)) e.startsWith("--") && n.setProperty(e, String(w(t)));
	if (t.text) {
		C.has(e) || C.set(e, e.textContent ?? "");
		let n = t.text, r;
		if (n.mode === "type") {
			let t = C.get(e) ?? "";
			r = t.slice(0, Math.round(t.length * S(n.progress)));
		} else r = `${n.prefix}${n.value.toFixed(n.decimals)}${n.suffix}`;
		e.textContent !== r && (e.textContent = r);
	}
}
function le(e, t = "clamp") {
	let n = typeof e == "number" ? e : Number(e);
	return Number.isFinite(n) ? t === "wrap" ? (n % 1 + 1) % 1 : S(n) : 0;
}
// src/addons/animation/validate.ts
var ue = [
	"linear",
	"easeIn",
	"easeOut",
	"easeInOut"
], de = [
	"tween",
	"text",
	"seq",
	"par",
	"stagger",
	"set",
	"label"
], fe = ["clamp", "wrap"], T = (e, t, n, r, i) => e.issues.push({
	path: t,
	field: n,
	message: r,
	fix: i
}), E = (e) => typeof e == "number" && Number.isFinite(e);
function D(e) {
	return String(e ?? "").split(".")[0];
}
function pe(e, t, n) {
	n !== void 0 && (typeof n == "string" && ue.includes(n) || Array.isArray(n) && n.length === 4 && n.every(E) || T(e, t, "ease", `ease « ${JSON.stringify(n)} » inconnu.`, `Utilise ${ue.join(", ")} ou un tableau [x1, y1, x2, y2].`));
}
function me(e, t, n) {
	if (!Array.isArray(n) || n.length === 0 || !n.every((e) => typeof e == "string" && e)) T(e, t, "targets", "targets doit être un tableau non vide de chaînes.", "Écris par exemple \"targets\": [\"title\"].");
	else {
		n.length > y.maxTargets && T(e, t, "targets", `Plus de ${y.maxTargets} cibles.`, "Utilise \"children:<nodeId>\" ou \"group:<nom>\" au lieu d'énumérer les cibles.");
		for (let r of n) {
			if (e.targetsSeen.push(r), !e.ids) continue;
			let n = /^(children|group):(.+)$/.exec(r);
			if (n && n[1] === "group") continue;
			let i = n ? n[2] : r;
			i !== "@self" && (e.ids.has(i) || T(e, t, "targets", `La cible « ${i} » n'existe pas dans le descripteur.`, `Ajoute "nodeId": "${i}" (et "attributes": {"id": "${i}"}) au nœud à animer, ou corrige l'orthographe.`));
		}
	}
}
function he(e, t, n, r) {
	if (!t || typeof t != "object") {
		T(e, n, "node", "Nœud absent ou invalide.", "Un nœud est un objet avec un champ \"type\".");
		return;
	}
	if (r > y.maxDepth) {
		T(e, n, "depth", `Arbre plus profond que ${y.maxDepth} niveaux.`, "Aplatis la structure (par exemple avec un seul seq contenant des par).");
		return;
	}
	let i = t;
	if (typeof i.type != "string" || !de.includes(i.type)) T(e, n, "type", `type « ${String(i.type)} » inconnu.`, `Utilise ${de.join(", ")}.`);
	else switch (i.type) {
		case "tween": {
			me(e, `${n}.targets`, i.targets);
			let t = i.props;
			if (!t || typeof t != "object" || Object.keys(t).length === 0) T(e, `${n}.props`, "props", "props est vide ou absent.", "Écris par exemple \"props\": {\"opacity\": [0, 1]}.");
			else for (let [r, i] of Object.entries(t)) {
				let t = `${n}.props.${r}`;
				ne(r) ? Array.isArray(i) && i.length === 2 && i.every(E) || T(e, t, r, `Valeurs de « ${r} » invalides : ${JSON.stringify(i)}.`, `Écris deux nombres [départ, arrivée] sans unité, par exemple "${r}": [0, 1].`) : T(e, t, r, `Propriété « ${r} » non animable${/^(width|height|top|left|right|bottom)$/.test(r) ? " (propriété de mise en page, trop coûteuse en v1)" : ""}.`, "Utilise opacity, x, y, scale, rotate, blur, ou une variable CSS \"--nom\".");
			}
			for (let t of ["duration", "delay"]) i[t] !== void 0 && (!E(i[t]) || i[t] < 0) && T(e, `${n}.${t}`, t, `${t} doit être un nombre de secondes ≥ 0.`, `Écris "${t}": 0.5.`);
			pe(e, `${n}.ease`, i.ease);
			break;
		}
		case "text":
			me(e, `${n}.targets`, i.targets), i.mode !== "count" && i.mode !== "type" && T(e, `${n}.mode`, "mode", `mode « ${String(i.mode)} » inconnu.`, "Utilise \"count\" ou \"type\"."), i.mode !== "count" || E(i.from) && E(i.to) || T(e, n, "from/to", "Un texte \"count\" demande from et to numériques.", "Écris \"from\": 0, \"to\": 1200."), pe(e, `${n}.ease`, i.ease);
			break;
		case "seq":
		case "par":
		case "stagger":
			if (!Array.isArray(i.nodes) || i.nodes.length === 0) {
				T(e, `${n}.nodes`, "nodes", `${i.type} sans enfants.`, "Ajoute un tableau \"nodes\" avec au moins un nœud.");
				break;
			}
			i.type === "stagger" && i.each !== void 0 && (!E(i.each) || i.each < 0) && T(e, `${n}.each`, "each", "each doit être un nombre de secondes ≥ 0.", "Écris \"each\": 0.1."), i.nodes.forEach((t, i) => he(e, t, `${n}.nodes[${i}]`, r + 1));
			break;
		case "set":
			typeof i.path != "string" || !i.path ? T(e, `${n}.path`, "path", "set sans chemin DataProvider.", "Écris \"path\": \"mon-dp.valeur\".") : e.timeSource && D(i.path) === D(e.timeSource) && T(e, `${n}.path`, "path", `set écrit dans le DataProvider du temps (« ${D(e.timeSource)} ») : boucle possible.`, "Écris dans un autre DataProvider que celui de timeSource.");
			break;
		case "label": typeof i.name == "string" && i.name || T(e, `${n}.name`, "name", "label sans nom.", "Écris \"name\": \"intro\".");
	}
}
function O(e, t = {}) {
	let n = t.path ?? "timeline", r = {
		issues: [],
		ids: t.knownIds ? new Set(t.knownIds) : null,
		timeSource: "",
		targetsSeen: []
	};
	if (!e || typeof e != "object" || Array.isArray(e)) return T(r, n, "descriptor", "Le descripteur doit être un objet JSON.", "Écris {\"timeSource\": \"clock-main.t\", \"root\": {...}}."), r.issues;
	let i = e;
	return i.timeSource !== void 0 && (typeof i.timeSource != "string" || !i.timeSource) ? T(r, `${n}.timeSource`, "timeSource", "timeSource doit être un chemin DataProvider.", "Écris \"timeSource\": \"clock-main.t\".") : typeof i.timeSource == "string" && (r.timeSource = i.timeSource), i.outOfRange !== void 0 && !fe.includes(i.outOfRange) && T(r, `${n}.outOfRange`, "outOfRange", `outOfRange « ${String(i.outOfRange)} » inconnu.`, "Utilise \"clamp\" ou \"wrap\"."), i.smooth !== void 0 && (!E(i.smooth) || i.smooth < 0) && T(r, `${n}.smooth`, "smooth", "smooth doit être un nombre ≥ 0.", "Écris \"smooth\": 0.08 (secondes) ou 0."), i.duration !== void 0 && (!E(i.duration) || i.duration <= 0 || i.duration > y.maxDuration) && T(r, `${n}.duration`, "duration", `duration doit être entre 0 et ${y.maxDuration} s.`, "Écris \"duration\": 3."), i.root ? (he(r, i.root, `${n}.root`, 1), r.issues.length || x(i.root).duration >= y.maxDuration && T(r, `${n}.root`, "duration", `Durée totale ≥ ${y.maxDuration} s.`, "Raccourcis les durées ou les délais."), r.issues) : (T(r, `${n}.root`, "root", "root absent.", "Ajoute \"root\": {\"type\": \"seq\", \"nodes\": [...]}."), r.issues);
}
function ge(e) {
	let t = /* @__PURE__ */ new Set(), n = (e) => {
		e && typeof e == "object" && (e.nodeId && t.add(e.nodeId), e.attributes?.id && t.add(e.attributes.id), e.attributes?.["data-node-id"] && t.add(e.attributes["data-node-id"]), (e.nodes ?? []).forEach(n));
	};
	return (e.nodes ?? []).forEach(n), Object.values(e.nodeById ?? {}).forEach(n), t;
}
function _e(e) {
	if (typeof e != "string") return e;
	try {
		return JSON.parse(e);
	} catch {
		return;
	}
}
function ve(e) {
	let t = [];
	if (!e || typeof e != "object") return t;
	let n = e, r = ge(n), i = /* @__PURE__ */ new Map(), a = [
		"reveal",
		"fade",
		"slide-up",
		"count-up",
		"typewriter"
	], o = (e, n) => {
		if (!e || typeof e != "object") return;
		let s = e.attributes ?? {};
		if (e.tagName === "sonic-timeline") {
			let e = s.descriptor, i = _e(e);
			if (e === void 0 && !s["descriptor-dp"]) t.push({
				path: `${n}.attributes`,
				field: "descriptor",
				message: "sonic-timeline sans descripteur.",
				fix: "Ajoute l'attribut \"descriptor\" (JSON en chaîne) ou \"descriptor-dp\"."
			});
			else if (e !== void 0 && i === void 0) t.push({
				path: `${n}.attributes.descriptor`,
				field: "descriptor",
				message: "descriptor n'est pas un JSON valide.",
				fix: "Fournis une chaîne JSON valide (guillemets doubles échappés)."
			});
			else if (i !== void 0) {
				!i.timeSource && !s["time-source"] && t.push({
					path: `${n}.attributes`,
					field: "timeSource",
					message: "Aucun timeSource : la timeline ne bougera jamais.",
					fix: "Ajoute \"timeSource\": \"clock-main.t\" au descripteur (ou l'attribut \"time-source\")."
				});
				let e = s["nodes-out"] ? void 0 : r;
				t.push(...O(i, {
					knownIds: e,
					path: `${n}.attributes.descriptor`
				}));
			}
		} else if (e.tagName === "sonic-animate") a.includes(String(s.recipe)) || t.push({
			path: `${n}.attributes.recipe`,
			field: "recipe",
			message: `recipe « ${String(s.recipe)} » inconnue.`,
			fix: `Utilise ${a.join(", ")}.`
		});
		else if (e.tagName === "sonic-clock") {
			let e = s.dataProvider ?? s.dataprovider ?? s["data-provider"];
			e ? i.set(e, [...i.get(e) ?? [], n]) : t.push({
				path: `${n}.attributes`,
				field: "dataProvider",
				message: "sonic-clock sans dataProvider.",
				fix: "Ajoute \"dataProvider\": \"clock-main\"."
			});
		}
		(e.nodes ?? []).forEach((e, t) => o(e, `${n}.nodes[${t}]`));
	};
	(n.nodes ?? []).forEach((e, t) => o(e, `nodes[${t}]`));
	for (let [e, n] of i) n.length > 1 && t.push({
		path: n[1],
		field: "dataProvider",
		message: `Deux horloges écrivent dans « ${e} » (${n.join(", ")}).`,
		fix: "Donne un dataProvider différent à chaque sonic-clock."
	});
	return t;
}
// src/addons/animation/runner.ts
var ye = Math.PI / 180, k = (e) => Math.round(e * 1e4) / 1e4;
function be(e) {
	let t = {};
	return "x" in e && (t.x = k(e.x)), "y" in e && (t.y = k(e.y)), "rotate" in e && (t.rz = k(e.rotate * ye)), "scale" in e && (t.scale = k(e.scale)), "opacity" in e && (t.opacity = k(e.opacity)), t;
}
var A = (e) => e.replace(/\\/g, "\\\\").replace(/"/g, "\\\""), xe = /^(children|group):(.+)$/, j = class {
	constructor(e, t = {}) {
		this.host = e, this.options = t, this.descriptor = null, this.compiled = null, this.cache = /* @__PURE__ */ new Map(), this.observer = null, this.refreshQueued = !1, this.target = 0, this.shown = 0, this.lastTime = -1, this.label = "", this.raf = 0, this.lastFrame = 0, this.issues = [], this.warned = /* @__PURE__ */ new Set(), this.disposed = !1, this.lastNodes = "", this.nodeTargets = /* @__PURE__ */ new Map(), this.frame = (e) => {
			if (this.raf = 0, this.disposed) return;
			let t = this.descriptor?.smooth ?? 0, n = Math.min(.25, Math.max(0, (e - this.lastFrame) / 1e3));
			this.lastFrame = e;
			let r = t > 0 ? 1 - Math.exp(-n / t) : 1;
			this.shown += (this.target - this.shown) * r, Math.abs(this.target - this.shown) < 1e-4 && (this.shown = this.target), this.render(), this.shown !== this.target && (this.raf = requestAnimationFrame(this.frame));
		};
	}
	configure(e) {
		this.descriptor = e, this.compiled = null, this.cache.clear(), this.lastTime = -1, this.label = "", this.issues = e ? O(e) : [];
		for (let e of this.issues) {
			let t = `${e.path}|${e.message}`;
			this.warned.has(t) || (this.warned.add(t), console.warn(`[sonic-animation] ${e.path} : ${e.message} ${e.fix}`));
		}
		e && !this.issues.length ? (this.compiled = x(e.root, { countTargets: (e) => this.resolve(e).length }), this.observe()) : this.unobserve(), this.emit(), this.compiled && this.render();
	}
	get duration() {
		let e = this.descriptor?.duration;
		return typeof e == "number" && e > 0 ? e : this.compiled?.duration ?? 0;
	}
	get state() {
		let e = this.duration;
		return {
			status: this.issues.length ? "error" : this.compiled ? "ready" : "idle",
			progress: this.shown,
			time: this.shown * e,
			duration: e,
			currentLabel: this.label,
			issues: this.issues
		};
	}
	setProgress(e) {
		this.compiled && (this.target = le(e, this.descriptor?.outOfRange ?? "clamp"), (this.descriptor?.smooth ?? 0) > 0 && !this.reduced() ? this.raf ||= (this.lastFrame = performance.now(), requestAnimationFrame(this.frame)) : (this.shown = this.target, this.render()));
	}
	refresh() {
		this.descriptor && this.compiled && !this.disposed && (this.cache.clear(), this.compiled = x(this.descriptor.root, { countTargets: (e) => this.resolve(e).length }), this.render(), this.emit());
	}
	dispose() {
		this.disposed = !0, this.unobserve(), this.raf && cancelAnimationFrame(this.raf), this.raf = 0, this.cache.clear();
	}
	reduced() {
		return this.options.reducedMotion ?? p();
	}
	render() {
		let e = this.compiled;
		if (!e) return;
		let t = this.duration, n = this.reduced() ? t : this.shown * t, r = ae(e, n, (e) => this.resolve(e)), i = this.options.nodesOut?.trim();
		if (i) {
			let e = {};
			for (let [t, n] of r) e[t.nodeName] = be(n.props);
			let t = JSON.stringify(e);
			if (t !== this.lastNodes) {
				this.lastNodes = t;
				try {
					(this.options.write ?? s)(`${i}.nodes`, e);
				} catch {}
			}
		} else for (let [e, t] of r) ce(e, t);
		n < this.lastTime && (this.lastTime = n);
		for (let t of se(e, this.lastTime, n)) try {
			(this.options.write ?? s)(t.path, t.value);
		} catch {}
		this.lastTime = n;
		let a = oe(e, n), o = a !== this.label;
		this.label = a, (o || this.options.onState) && this.emit();
	}
	emit() {
		this.options.onState?.(this.state);
	}
	root() {
		return this.host.getRootNode();
	}
	resolve(e) {
		let t = this.cache.get(e);
		if (t) return t;
		if (this.options.nodesOut?.trim()) {
			let t = this.nodeTargets.get(e);
			!t && !xe.test(e) && e !== "@self" && this.nodeTargets.set(e, t = { nodeName: e });
			let n = t ? [t] : [];
			return this.cache.set(e, n), n;
		}
		let n = this.root(), r = [], i = xe.exec(e);
		try {
			if (i && i[1] === "group") r = [...n.querySelectorAll(`[data-anim-group="${A(i[2])}"]`)];
			else {
				let t = i ? i[2] : e, a = t === "@self" ? [this.host] : [...n.querySelectorAll(`[data-node-id="${A(t)}"], [id="${A(t)}"]`)];
				r = i ? a.flatMap((e) => [...e.children]) : a;
			}
		} catch {
			r = [];
		}
		return this.cache.set(e, r), r;
	}
	observe() {
		if (this.observer || typeof MutationObserver > "u" || this.options.nodesOut?.trim()) return;
		let e = this.root();
		this.observer = new MutationObserver(() => {
			this.refreshQueued || (this.refreshQueued = !0, setTimeout(() => {
				this.refreshQueued = !1, this.refreshIfTargetsChanged();
			}, 0));
		}), this.observer.observe(e, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"id",
				"data-node-id",
				"data-anim-group"
			]
		});
	}
	unobserve() {
		this.observer?.disconnect(), this.observer = null;
	}
	refreshIfTargetsChanged() {
		if (this.disposed || !this.compiled) return;
		let e = new Map(this.cache);
		this.cache.clear();
		let t = !1;
		for (let [n, r] of e) {
			let e = this.resolve(n);
			(e.length !== r.length || e.some((e, t) => e !== r[t])) && (t = !0);
		}
		t && this.refresh();
	}
}, Se = "sonic-timeline", M = class extends e {
	constructor(...e) {
		super(...e), this.descriptor = null, this.descriptorDp = "", this.timeSource = "", this.outOfRange = "", this.nodesOut = "", this.outDataProvider = "", this.runner = null, this.unsubs = [], this.remote = null, this.published = {}, this.timeUnsub = null;
	}
	static {
		this.styles = t`
    :host {
      display: none;
    }
  `;
	}
	getState() {
		return this.runner?.state ?? null;
	}
	connectedCallback() {
		super.connectedCallback(), this.createRunner();
	}
	createRunner() {
		this.runner?.dispose(), this.runner = new j(this, {
			onState: (e) => this.publish(e),
			nodesOut: this.nodesOut.trim() || void 0
		}), this.rebuild();
	}
	disconnectedCallback() {
		this.clearSubs(), this.timeUnsub?.(), this.timeUnsub = null, this.runner?.dispose(), this.runner = null, super.disconnectedCallback();
	}
	updated(e) {
		if (this.runner) {
			if (e.has("nodesOut") && e.get("nodesOut") !== void 0) return this.createRunner();
			[
				"descriptor",
				"descriptorDp",
				"timeSource",
				"outOfRange",
				"smooth",
				"duration"
			].some((t) => e.has(t)) && this.rebuild();
		}
	}
	clearSubs() {
		for (let e of this.unsubs) e();
		this.unsubs = [];
	}
	effective() {
		let e = this.remote ?? this.descriptor;
		if (!e || typeof e != "object") return null;
		let t = { ...e };
		return this.timeSource.trim() && (t.timeSource = this.timeSource.trim()), (this.outOfRange === "clamp" || this.outOfRange === "wrap") && (t.outOfRange = this.outOfRange), typeof this.smooth == "number" && (t.smooth = this.smooth), typeof this.duration == "number" && (t.duration = this.duration), t;
	}
	rebuild() {
		if (!this.runner) return;
		this.clearSubs(), this.published = {};
		let e = this.descriptorDp.trim();
		if (e) {
			this.unsubs.push(u(e, (e) => {
				this.remote = e && typeof e == "object" ? e : null, this.configure();
			}));
			try {
				let t = c(o(e));
				this.remote = t && typeof t == "object" ? t : null;
			} catch {
				this.remote = null;
			}
		} else this.remote = null;
		this.configure();
	}
	configure() {
		if (!this.runner) return;
		this.timeUnsub?.(), this.timeUnsub = null;
		let e = this.effective();
		this.runner.configure(e);
		let t = e?.timeSource?.trim();
		if (t && this.runner.state.status === "ready") {
			this.timeUnsub = u(t, (e) => this.runner?.setProgress(e));
			try {
				let e = c(o(t));
				typeof e == "number" && this.runner.setProgress(e);
			} catch {}
		}
	}
	publish(e) {
		let t = this.outDataProvider.trim();
		if (!t) return;
		let n = {
			status: e.status,
			progress: e.progress,
			time: e.time,
			duration: e.duration,
			currentLabel: e.currentLabel,
			issues: e.issues
		};
		for (let [e, r] of Object.entries(n)) {
			if (e === "issues") {
				let e = JSON.stringify(r);
				if (this.published.issuesSig === e) continue;
				this.published.issuesSig = e;
			} else if (this.published[e] === r) continue;
			else this.published[e] = r;
			s(`${t}.${e}`, r);
		}
	}
	render() {
		return n``;
	}
};
h([i({ converter: f })], M.prototype, "descriptor", void 0), h([i({
	type: String,
	attribute: "descriptor-dp"
})], M.prototype, "descriptorDp", void 0), h([i({
	type: String,
	attribute: "time-source"
})], M.prototype, "timeSource", void 0), h([i({
	type: String,
	attribute: "out-of-range"
})], M.prototype, "outOfRange", void 0), h([i({ type: Number })], M.prototype, "smooth", void 0), h([i({ type: Number })], M.prototype, "duration", void 0), h([i({
	type: String,
	attribute: "nodes-out"
})], M.prototype, "nodesOut", void 0), h([i({
	type: String,
	attribute: "out-data-provider"
})], M.prototype, "outDataProvider", void 0), M = h([r(Se)], M);
// src/shared/media/control.ts
var Ce = class {
	feed(e) {
		let t = typeof e == "number" ? e : Number(e?.n);
		if (!Number.isFinite(t)) return !1;
		let n = this.last;
		return this.last = t, n !== void 0 && t > n;
	}
	reset() {
		this.last = void 0;
	}
}, N = [
	"reveal",
	"fade",
	"slide-up",
	"count-up",
	"typewriter"
], P = "children:@self", F = (e, t) => ({
	type: "stagger",
	each: t.stagger,
	nodes: [{
		type: "tween",
		targets: [P],
		props: e,
		duration: t.duration,
		ease: t.ease ?? "easeOut"
	}]
}), we = {
	reveal: {
		duration: .6,
		stagger: .08,
		build: (e) => F({
			opacity: [0, 1],
			y: [16, 0]
		}, e)
	},
	fade: {
		duration: .5,
		stagger: 0,
		build: (e) => F({ opacity: [0, 1] }, e)
	},
	"slide-up": {
		duration: .6,
		stagger: .08,
		build: (e) => F({
			opacity: [0, 1],
			y: [40, 0]
		}, e)
	},
	"count-up": {
		duration: 1.2,
		stagger: 0,
		build: (e) => ({
			type: "text",
			mode: "count",
			targets: [P],
			from: e.from ?? 0,
			to: e.to ?? 100,
			decimals: e.decimals ?? 0,
			prefix: e.prefix ?? "",
			suffix: e.suffix ?? "",
			duration: e.duration,
			ease: e.ease ?? "easeOut"
		})
	},
	typewriter: {
		duration: 1.5,
		stagger: 0,
		build: (e) => ({
			type: "text",
			mode: "type",
			targets: [P],
			duration: e.duration,
			ease: e.ease ?? "linear"
		})
	}
};
function Te(e) {
	return typeof e == "string" && N.includes(e);
}
function Ee(e, t = {}) {
	let n = we[e], r = t.duration && t.duration > 0 ? t.duration : n.duration, i = t.stagger !== void 0 && t.stagger >= 0 ? t.stagger : n.stagger;
	return {
		outOfRange: "clamp",
		root: n.build({
			...t,
			duration: r,
			stagger: i
		})
	};
}
// src/addons/animation/animate.ts
var De = "sonic-animate", Oe = 33, I = class extends e {
	constructor(...e) {
		super(...e), this.recipe = "", this.trigger = "viewport", this.once = !0, this.timeSource = "", this.watch = "", this.control = "", this.outDataProvider = "", this.runner = null, this.core = new m(), this.raf = 0, this.last = 0, this.played = !1, this.unsubs = [], this.io = null, this.counter = new Ce(), this.unlistenControl = null, this.runs = 0, this.error = null, this.published = "", this.lastPublish = 0, this.tick = (e) => {
			this.raf = 0, this.runner && (this.core.advance(Math.max(0, (e - this.last) / 1e3)), this.last = e, this.runner?.setProgress(this.core.t), this.core.playing && (this.raf = requestAnimationFrame(this.tick)), this.publish(!this.core.playing));
		}, this.onSlotChange = () => this.observeChildren();
	}
	static {
		this.styles = t`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listenControl(), this.build();
	}
	disconnectedCallback() {
		this.teardown(), this.unlistenControl?.(), this.unlistenControl = null, super.disconnectedCallback();
	}
	updated(e) {
		if (!this.isConnected || (e.has("control") && e.get("control") !== void 0 && this.listenControl(), e.has("outDataProvider") && (this.published = "", this.publish(!0)), !this.runner && !e.has("recipe"))) return;
		let t = /* @__PURE__ */ new Set([
			"once",
			"control",
			"outDataProvider"
		]);
		e.size && [...e.keys()].some((e) => !t.has(String(e))) && this.build();
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, this.counter.reset();
		let e = this.control.trim();
		e && (this.unlistenControl = u(e, (e) => {
			this.counter.feed(e) && this.start();
		}));
	}
	getState() {
		let e = this.runner?.state, t = e ? Math.round(e.progress * 1e4) / 1e4 : 0;
		return {
			status: this.error ? "error" : this.runner ? this.timeSource.trim() ? "ready" : this.core.playing ? "running" : this.played ? "ready" : "idle" : "idle",
			error: this.error,
			progress: t,
			done: t >= 1,
			runs: this.runs,
			duration: this.runner?.duration ?? 0
		};
	}
	publish(e = !1) {
		let t = this.outDataProvider.trim();
		if (!t) return;
		let n = performance.now();
		if (!e && n - this.lastPublish < Oe) return;
		let r = this.getState(), i = JSON.stringify(r);
		i !== this.published && (this.published = i, this.lastPublish = n, s(t, r));
	}
	start() {
		this.runner && (this.played = !0, this.runs++, this.timeSource.trim() ? this.publish(!0) : p() ? (this.core.pause(), this.runner.setProgress(1), this.publish(!0)) : (this.core.duration = this.runner.duration > 0 ? this.runner.duration : .5, this.core.mode = "once", this.core.rate = 1, this.core.t = 0, this.core.play(), this.runner.setProgress(0), this.publish(!0), this.raf ||= (this.last = performance.now(), requestAnimationFrame(this.tick))));
	}
	reset() {
		this.core.pause(), this.core.t = 0, this.played = !1, this.runner?.setProgress(0), this.publish(!0);
	}
	teardown() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.io?.disconnect(), this.io = null, this.raf && cancelAnimationFrame(this.raf), this.raf = 0, this.runner?.dispose(), this.runner = null;
	}
	build() {
		if (this.teardown(), !Te(this.recipe)) {
			console.warn(`[sonic-animate] recipe « ${this.recipe} » inconnue. Utilise ${N.join(", ")}.`), this.error = `recipe « ${this.recipe} » inconnue (${N.join(", ")})`, this.publish(!0);
			return;
		}
		this.error = null;
		let e = this.ease === "linear" || this.ease === "easeIn" || this.ease === "easeOut" || this.ease === "easeInOut" ? this.ease : void 0, t = Ee(this.recipe, {
			duration: this.duration,
			stagger: this.stagger,
			ease: e,
			from: this.from,
			to: this.to,
			decimals: this.decimals,
			prefix: this.textPrefix,
			suffix: this.textSuffix
		});
		this.runner = new j(this), this.runner.configure(t);
		let n = this.timeSource.trim();
		n ? (this.unsubs.push(u(n, (e) => {
			this.runner?.setProgress(e), this.publish();
		})), this.publish(!0)) : (this.publish(!0), this.armTrigger());
	}
	armTrigger() {
		let e = [
			"viewport",
			"load",
			"data",
			"manual"
		].includes(this.trigger) ? this.trigger : "viewport";
		if (e === "load") requestAnimationFrame(() => this.start());
		else if (e === "data") {
			let e = this.watch.trim();
			e && this.unsubs.push(u(e, () => this.start()));
		} else e === "viewport" && this.watchViewport();
	}
	watchViewport() {
		typeof IntersectionObserver > "u" ? requestAnimationFrame(() => this.start()) : (this.io = new IntersectionObserver((e) => {
			e.some((e) => e.isIntersecting) ? this.played && this.once || this.start() : !this.once && this.played && this.reset();
		}, { threshold: .1 }), this.observeChildren());
	}
	observeChildren() {
		if (this.io) {
			this.io.disconnect();
			for (let e of Array.from(this.children)) this.io.observe(e);
		}
	}
	render() {
		return n`<slot @slotchange=${this.onSlotChange}></slot>`;
	}
};
h([i({ type: String })], I.prototype, "recipe", void 0), h([i({ type: String })], I.prototype, "trigger", void 0), h([i({ type: Number })], I.prototype, "duration", void 0), h([i({ type: Number })], I.prototype, "stagger", void 0), h([i({ converter: d })], I.prototype, "once", void 0), h([i({
	type: String,
	attribute: "time-source"
})], I.prototype, "timeSource", void 0), h([i({ type: String })], I.prototype, "watch", void 0), h([i({ type: Number })], I.prototype, "from", void 0), h([i({ type: Number })], I.prototype, "to", void 0), h([i({ type: Number })], I.prototype, "decimals", void 0), h([i({
	type: String,
	attribute: "text-prefix"
})], I.prototype, "textPrefix", void 0), h([i({
	type: String,
	attribute: "text-suffix"
})], I.prototype, "textSuffix", void 0), h([i({ type: String })], I.prototype, "ease", void 0), h([i({ type: String })], I.prototype, "control", void 0), h([i({
	type: String,
	attribute: "out-data-provider"
})], I.prototype, "outDataProvider", void 0), I = h([r(De)], I);
// src/shared/ml/one-euro.ts
var ke = class {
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
		let r = (e - this.xPrev) / n, i = Ae(this.dCutoff, n);
		this.dxPrev = i * r + (1 - i) * this.dxPrev;
		let a = Ae(this.minCutoff + this.beta * Math.abs(this.dxPrev), n);
		return this.xPrev = a * e + (1 - a) * this.xPrev, this.xPrev;
	}
};
function Ae(e, t) {
	return 1 / (1 + 1 / (2 * Math.PI * e) / t);
}
function je(e) {
	let t = Math.max(0, Math.min(1, Number.isFinite(e) ? e : 0));
	return t === 0 ? null : new ke(.1 + 3 * (1 - t), 8, 1);
}
var Me = class {
	constructor(e) {
		this.smooth = e, this.filters = /* @__PURE__ */ new Map();
	}
	apply(e, t, n) {
		if (!(this.smooth > 0)) return t;
		let r = this.filters.get(e);
		if (!r) {
			let n = je(this.smooth);
			if (!n) return t;
			r = n, this.filters.set(e, r);
		}
		return r.filter(t, n);
	}
	reset() {
		this.filters.clear();
	}
}, L = Math.PI / 180;
function R(e) {
	let t = e % 360;
	return t > 180 ? t -= 360 : t <= -180 && (t += 360), t;
}
function z(e) {
	return {
		x: -Math.sin(e * L),
		y: Math.cos(e * L)
	};
}
function B(e) {
	return {
		x: Math.cos(e * L),
		y: Math.sin(e * L)
	};
}
function Ne(e, t, n = 1) {
	let r = e * n;
	return Math.hypot(r, t) < 1e-9 ? null : R(Math.atan2(-r, t) / L);
}
var Pe = class {
	constructor(e, t = {}) {
		this.errors = [], this.byName = /* @__PURE__ */ new Map(), this.bindWorld = /* @__PURE__ */ new Map(), this.scale = Number.isFinite(t.scale) && t.scale > 0 ? t.scale : 1;
		let n = /* @__PURE__ */ new Set(), r = [];
		for (let t of e.slice(0, 64)) t.name ? n.has(t.name) ? this.errors.push(`os "${t.name}" déclaré deux fois`) : (n.add(t.name), r.push(t)) : this.errors.push("un os sans nom est ignoré");
		e.length > 64 && this.errors.push(`${e.length} os : 64 au plus`);
		let i = /* @__PURE__ */ new Set(), a = [], o = !0;
		for (; o;) {
			o = !1;
			for (let e of r) i.has(e.name) || (e.parent === null || i.has(e.parent)) && (i.add(e.name), a.push(e), o = !0);
		}
		for (let e of r) i.has(e.name) || this.errors.push(n.has(e.parent) ? `os "${e.name}" : cycle de parents` : `os "${e.name}" : parent "${e.parent}" inconnu`);
		this.specs = a, this.order = a.map((e) => e.name);
		for (let e of a) {
			this.byName.set(e.name, e);
			let t = e.parent === null ? 0 : this.bindWorld.get(e.parent);
			this.bindWorld.set(e.name, t + e.angle);
		}
	}
	has(e) {
		return this.byName.has(e);
	}
	solve(e, t = {}, n) {
		let r = Number.isFinite(n) && n > 0 ? n : this.scale, i = /* @__PURE__ */ new Map(), a = [];
		for (let n of this.specs) {
			let o = n.parent === null ? null : i.get(n.parent), s = o ? o.angle : 0, c = t[n.name], l = 0;
			c && Number.isFinite(c.world) ? l = R(c.world - s - n.angle) : c && Number.isFinite(c.delta) && (l = c.delta), l = Math.max(n.min, Math.min(n.max, l));
			let u = s + n.angle + l, d = e.x, f = e.y;
			if (o) {
				let e = o.length * n.at, t = z(s), i = B(s), a = n.offset * r;
				d = o.x + t.x * e + i.x * a, f = o.y + t.y * e + i.y * a;
			}
			let p = n.length * r, m = z(u), h = {
				name: n.name,
				x: d,
				y: f,
				x2: d + m.x * p,
				y2: f + m.y * p,
				angle: R(u),
				rz: R(u - this.bindWorld.get(n.name)) * L,
				length: p
			};
			i.set(n.name, h), a.push(h);
		}
		return a;
	}
}, V = (e, t) => {
	if (e === void 0 || e.trim() === "") return t;
	let n = Number(e);
	return Number.isFinite(n) ? n : t;
};
function Fe(e) {
	let t = (e.name ?? "").trim();
	return t ? {
		name: t,
		parent: (e.parent ?? "").trim() || null,
		length: Math.max(0, V(e.length, 100)),
		angle: V(e.angle, 0),
		at: Math.max(0, Math.min(1, V(e.at, 1))),
		offset: V(e.offset, 0),
		min: V(e.min, -180),
		max: V(e.max, 180)
	} : null;
}
var Ie = [
	{
		name: "bassin",
		length: "0"
	},
	{
		name: "torse",
		parent: "bassin",
		angle: "180",
		length: "110",
		aim: "leftHip+rightHip>leftShoulder+rightShoulder"
	},
	{
		name: "tete",
		parent: "torse",
		angle: "0",
		length: "50",
		aim: "leftShoulder+rightShoulder>leftEar+rightEar | leftShoulder+rightShoulder>nose"
	},
	{
		name: "bras-gauche",
		parent: "torse",
		angle: "180",
		length: "65",
		offset: "42",
		aim: "leftShoulder>leftElbow"
	},
	{
		name: "avant-bras-gauche",
		parent: "bras-gauche",
		length: "60",
		aim: "leftElbow>leftWrist"
	},
	{
		name: "main-gauche",
		parent: "avant-bras-gauche",
		length: "28",
		aim: "leftWrist>leftIndex | leftWrist>leftPinky"
	},
	{
		name: "bras-droit",
		parent: "torse",
		angle: "180",
		length: "65",
		offset: "-42",
		aim: "rightShoulder>rightElbow"
	},
	{
		name: "avant-bras-droit",
		parent: "bras-droit",
		length: "60",
		aim: "rightElbow>rightWrist"
	},
	{
		name: "main-droite",
		parent: "avant-bras-droit",
		length: "28",
		aim: "rightWrist>rightIndex | rightWrist>rightPinky"
	},
	{
		name: "cuisse-gauche",
		parent: "bassin",
		offset: "-24",
		length: "85",
		aim: "leftHip>leftKnee"
	},
	{
		name: "mollet-gauche",
		parent: "cuisse-gauche",
		length: "80",
		aim: "leftKnee>leftAnkle"
	},
	{
		name: "cuisse-droite",
		parent: "bassin",
		offset: "24",
		length: "85",
		aim: "rightHip>rightKnee"
	},
	{
		name: "mollet-droit",
		parent: "cuisse-droite",
		length: "80",
		aim: "rightKnee>rightAnkle"
	}
], Le = "sonic-skeleton", H = (e) => Math.round(e * 100) / 100 + 0, Re = (e) => Math.round(e * 1e4) / 1e4 + 0, U = class extends e {
	static {
		this.styles = t`
    :host {
      display: none;
    }
  `;
	}
};
U = h([r("sonic-bone")], U);
var ze = (e, t) => {
	if (e === void 0 || e.trim() === "") return t;
	let n = Number(e);
	return Number.isFinite(n) ? n : t;
};
function Be(e) {
	let t = [];
	for (let n of (e ?? "").split("|")) {
		let e = n.split(">").map((e) => e.trim());
		if (e.length !== 2) continue;
		let r = (e) => e.split("+").map((e) => e.trim()).filter(Boolean), i = r(e[0]), a = r(e[1]);
		i.length && a.length && t.push([i, a]);
	}
	return t;
}
function Ve(e) {
	let t = (e.name ?? "").trim();
	if (!t) return {
		config: null,
		error: "un os sans nom est ignoré"
	};
	(e.parent ?? "").trim();
	let n = (e.attach ?? "").split(/[\s,]+/).filter(Boolean);
	return { config: {
		spec: Fe(e),
		aim: Be(e.aim),
		angleFrom: (e["angle-from"] ?? "").trim(),
		angleAddFrom: (e["angle-add-from"] ?? "").trim(),
		angleScale: ze(e["angle-scale"], 1),
		angleOffset: ze(e["angle-offset"], 0),
		nodes: [t, ...n.filter((e) => e !== t)]
	} };
}
var W = { humain: Ie }, G = class extends e {
	constructor(...e) {
		super(...e), this.source = "", this.preset = "", this.nodesOut = "", this.width = 800, this.height = 450, this.aspect = 4 / 3, this.scale = 1, this.root = "", this.x = NaN, this.y = NaN, this.rest = "", this.fit = "", this.minVisibility = .5, this.smooth = .4, this.holdMs = 600, this.easeMs = 300, this.rig = null, this.configs = [], this.errors = [], this.pose = null, this.values = /* @__PURE__ */ new Map(), this.unsubs = [], this.observer = null, this.smoother = new Me(.4), this.lastWorld = /* @__PURE__ */ new Map(), this.lastRoot = null, this.driven = /* @__PURE__ */ new Set(), this.lastSig = "", this.lastRestSig = "", this.lastFit = null, this.measuredRest = null, this.queued = !1, this.holdTimer = null, this.states = [], this.present = 0, this.lastStatusSig = "";
	}
	static {
		this.styles = t`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.observer = new MutationObserver(() => this.rebuild()), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0
		}), this.rebuild();
	}
	disconnectedCallback() {
		this.observer?.disconnect(), this.observer = null, this.unlisten(), this.holdTimer && clearTimeout(this.holdTimer), this.holdTimer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("nodesOut") && (this.lastSig = this.lastRestSig = ""), e.has("source") || e.has("preset") || e.has("scale") || e.has("fit") ? this.rebuild() : e.size && this.schedule();
	}
	getState() {
		return {
			status: this.errors.length ? "error" : this.configs.length ? "ready" : "idle",
			error: this.errors[0] ?? null,
			bones: this.configs.map((e) => e.spec.name),
			errors: [...this.errors],
			present: this.present
		};
	}
	publishStatus(e) {
		let { status: t, error: n, errors: r } = this.getState(), i = JSON.stringify([
			e,
			t,
			r
		]);
		i !== this.lastStatusSig && (this.lastStatusSig = i, s(`${e}.status`, t), s(`${e}.error`, n), s(`${e}.errors`, r));
	}
	getBones() {
		return this.states;
	}
	rebuild() {
		let e = [], t = /* @__PURE__ */ new Map(), n = [], r = (r, i) => {
			let a = (r.name ?? "").trim();
			if (!a) {
				e.push("un os sans nom est ignoré");
				return;
			}
			let o = t.get(a);
			o && !i ? e.push(`os "${a}" déclaré deux fois`) : (o || n.push(a), t.set(a, {
				...o ?? {},
				...r
			}));
		}, i = (this.preset ?? "").trim().toLowerCase();
		if (i) {
			let t = W[i];
			if (t) for (let e of t) r(e, !1);
			else e.push(`preset "${i}" inconnu (${Object.keys(W).join(", ")})`);
		}
		let a = /* @__PURE__ */ new Set();
		for (let t of this.querySelectorAll("sonic-bone")) {
			let n = Object.fromEntries([...t.attributes].map((e) => [e.name, e.value])), i = (n.name ?? "").trim();
			i && a.has(i) ? e.push(`os "${i}" déclaré deux fois`) : (i && a.add(i), r(n, !0));
		}
		let o = [];
		for (let r of n) {
			let { config: n, error: i } = Ve(t.get(r));
			i ? e.push(i) : n && o.push(n);
		}
		o.length > 64 && e.push(`${o.length} os : 64 au plus`);
		let s = new Pe(o.map((e) => e.spec), { scale: this.scale });
		e.push(...s.errors), this.configs = o.filter((e) => s.has(e.spec.name)), this.rig = s, this.errors = e, this.lastWorld.clear(), this.driven.clear(), this.lastSig = "", this.lastRestSig = "", this.lastFit = null, this.measuredRest = null, this.listen(), this.schedule();
	}
	unlisten() {
		for (let e of this.unsubs) e();
		this.unsubs = [];
	}
	listen() {
		this.unlisten(), this.values.clear(), this.pose = null;
		let e = (this.source ?? "").trim();
		e && this.unsubs.push(u(e, (e) => {
			this.pose = e && typeof e == "object" ? e : null, this.schedule();
		}));
		for (let e of new Set(this.configs.flatMap((e) => [e.angleFrom, e.angleAddFrom]).filter(Boolean))) this.unsubs.push(u(e, (t) => {
			let n = typeof t == "number" ? t : typeof t == "string" && t.trim() !== "" ? Number(t) : NaN;
			Number.isFinite(n) ? this.values.set(e, n) : this.values.delete(e), this.schedule();
		}));
	}
	schedule() {
		this.queued || (this.queued = !0, queueMicrotask(() => {
			this.queued = !1, this.isConnected && this.solveAt(performance.now());
		}));
	}
	joint(e, t) {
		let n = this.pose;
		if (!n || n.present === 0) return null;
		let r = n.joints?.[e];
		if (!r || !Number.isFinite(r.x) || !Number.isFinite(r.y)) return null;
		let i = Number.isFinite(r.v) ? r.v : 1;
		return i < (Number(this.minVisibility) || 0) ? null : (this.smoother.smooth !== this.smooth && (this.smoother = new Me(Number(this.smooth) || 0)), {
			x: this.smoother.apply(`${e}.x`, r.x, t),
			y: this.smoother.apply(`${e}.y`, r.y, t),
			v: i
		});
	}
	group(e, t) {
		let n = 0, r = 0;
		for (let i of e) {
			let e = this.joint(i, t);
			if (!e) return null;
			n += e.x, r += e.y;
		}
		return {
			x: n / e.length,
			y: r / e.length
		};
	}
	fitScale(e) {
		let t = (this.fit ?? "").trim() === "true" ? "torse" : (this.fit ?? "").trim();
		if (!t) return null;
		let n = this.configs.find((e) => e.spec.name === t);
		if (!n || n.spec.length <= 0) return null;
		let r = Number(this.width) || 800, i = Number(this.height) || 450;
		for (let [t, a] of n.aim) {
			let o = this.group(t, e), s = o ? this.group(a, e) : null;
			if (o && s) {
				let e = Math.hypot((s.x - o.x) * r, (s.y - o.y) * i);
				if (e > 1) return Math.max(.05, Math.min(20, e / n.spec.length));
			}
		}
		return null;
	}
	solveAt(e) {
		let t = this.rig;
		if (!t) return !1;
		let n = Math.max(0, Number(this.holdMs) || 0), r = Number(this.aspect) > 0 ? Number(this.aspect) : 4 / 3, i = {}, a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = !1;
		for (let t of this.configs) {
			let c = t.spec.name, l = null;
			for (let [n, i] of t.aim) {
				let t = this.group(n, e), a = t ? this.group(i, e) : null;
				if (t && a && (l = Ne(a.x - t.x, a.y - t.y, r), l !== null)) break;
			}
			if (l !== null) {
				this.lastWorld.set(c, {
					angle: l,
					t: e
				}), i[c] = { world: l }, a.add(c), o.add(c);
				continue;
			}
			let u = this.lastWorld.get(c);
			if (u && e - u.t <= n) {
				i[c] = { world: u.angle }, a.add(c), o.add(c), s = !0;
				continue;
			}
			this.lastWorld.delete(c);
			let d = t.angleFrom ? this.values.get(t.angleFrom) : void 0;
			d !== void 0 && (i[c] = { delta: d * t.angleScale + t.angleOffset }, a.add(c));
		}
		this.holdTimer && clearTimeout(this.holdTimer), this.holdTimer = null, s && (this.holdTimer = setTimeout(() => this.isConnected && this.solveAt(performance.now()), n + 20));
		let c = Number(this.width) || 800, l = Number(this.height) || 450, u = {
			x: Number.isFinite(this.x) ? this.x : c / 2,
			y: Number.isFinite(this.y) ? this.y : l * .55
		}, d = ((this.root ?? "").trim() || ((this.preset ?? "").trim().toLowerCase() === "humain" && (this.source ?? "").trim() ? "leftHip+rightHip" : "")).split("+").map((e) => e.trim()).filter(Boolean);
		if (d.length) {
			let t = this.group(d, e);
			t ? (u = {
				x: t.x * c,
				y: t.y * l
			}, this.lastRoot = {
				...u,
				t: e
			}) : this.lastRoot && e - this.lastRoot.t <= n && (u = {
				x: this.lastRoot.x,
				y: this.lastRoot.y
			});
		}
		let f;
		if ((this.fit ?? "").trim()) {
			let t = this.fitScale(e);
			t !== null && (this.lastFit = t), this.lastFit !== null && (f = this.lastFit);
		}
		let p = t.solve(u, i, f), m = /* @__PURE__ */ new Map();
		for (let e of this.configs) {
			let t = e.angleAddFrom ? this.values.get(e.angleAddFrom) : void 0;
			t !== void 0 && m.set(e.spec.name, t * e.angleScale);
		}
		if (o.size > 0 && (this.measuredRest = p), m.size > 0) {
			let e = new Map(p.map((e) => [e.name, e])), n = {};
			for (let r of t.specs) {
				let t = e.get(r.name);
				if (!t) continue;
				let i = r.parent ? e.get(r.parent) : null, a = R(t.angle - (i ? i.angle : 0) - r.angle);
				n[r.name] = { delta: a + (m.get(r.name) ?? 0) };
			}
			p = t.solve(u, n, f);
		}
		this.states = p, this.present = +(a.size > 0);
		let h = [...this.driven].some((e) => !a.has(e));
		return this.driven = a, this.publish(p, h, f);
	}
	publishRest(e, t) {
		let n = this.rig;
		if (!n) return;
		let r = Number(this.width) || 800, i = Number(this.height) || 450, a = {
			x: Number.isFinite(this.x) ? this.x : r / 2,
			y: Number.isFinite(this.y) ? this.y : i * .55
		}, o = {}, c = (this.rest ?? "").trim() === "pose" && this.measuredRest ? this.measuredRest : null;
		for (let e of c ?? n.solve(a, {}, t)) o[e.name] = {
			x: H(e.x),
			y: H(e.y),
			x2: H(e.x2),
			y2: H(e.y2),
			angle: H(e.angle),
			length: H(e.length)
		};
		let l = JSON.stringify(o);
		l !== this.lastRestSig && (this.lastRestSig = l, s(`${e}.rest`, o));
	}
	publish(e, t, n) {
		let r = (this.nodesOut ?? "").trim();
		if (!r) return !1;
		this.publishStatus(r);
		let i = {}, a = {}, o = new Map(this.configs.map((e) => [e.spec.name, e.nodes]));
		for (let t of e) {
			let e = {
				x: H(t.x),
				y: H(t.y),
				rz: Re(t.rz)
			};
			for (let n of o.get(t.name) ?? [t.name]) i[n] = { ...e };
			a[t.name] = {
				x: H(t.x),
				y: H(t.y),
				x2: H(t.x2),
				y2: H(t.y2),
				angle: H(t.angle),
				rz: Re(t.rz),
				length: H(t.length)
			};
		}
		this.publishRest(r, n);
		let c = JSON.stringify([i, this.present]);
		if (c === this.lastSig) return !1;
		if (this.lastSig = c, t) {
			let e = Math.max(0, Number(this.easeMs) || 0);
			if (e > 0) for (let t of Object.values(i)) t.ease = {
				ms: e,
				curve: "inOut"
			};
		}
		return s(`${r}.nodes`, i), s(`${r}.bones`, a), s(`${r}.present`, this.present), !0;
	}
};
h([i({ type: String })], G.prototype, "source", void 0), h([i({ type: String })], G.prototype, "preset", void 0), h([i({
	type: String,
	attribute: "nodes-out"
})], G.prototype, "nodesOut", void 0), h([i({ type: Number })], G.prototype, "width", void 0), h([i({ type: Number })], G.prototype, "height", void 0), h([i({ type: Number })], G.prototype, "aspect", void 0), h([i({ type: Number })], G.prototype, "scale", void 0), h([i({ type: String })], G.prototype, "root", void 0), h([i({ type: Number })], G.prototype, "x", void 0), h([i({ type: Number })], G.prototype, "y", void 0), h([i({ type: String })], G.prototype, "rest", void 0), h([i({ type: String })], G.prototype, "fit", void 0), h([i({
	type: Number,
	attribute: "min-visibility"
})], G.prototype, "minVisibility", void 0), h([i({ type: Number })], G.prototype, "smooth", void 0), h([i({
	type: Number,
	attribute: "hold-ms"
})], G.prototype, "holdMs", void 0), h([i({
	type: Number,
	attribute: "ease-ms"
})], G.prototype, "easeMs", void 0), G = h([r(Le)], G);
// src/shared/face-anim.ts
var K = (e, t) => Math.hypot(e.x - t.x, e.y - t.y);
function He(e, t, n, r = .5) {
	let i = (i) => {
		let a = e[i];
		return !a || !Number.isFinite(a.x) || !Number.isFinite(a.y) || (Number.isFinite(a.v) ? a.v : 1) < r || a.x < 0 || a.x > 1 || a.y < 0 || a.y > 1 ? null : {
			x: a.x * t,
			y: a.y * n
		};
	}, a = i("leftEye"), o = i("rightEye"), s = i("mouthLeft"), c = i("mouthRight"), l = (e, t) => {
		let [n, r] = e.x <= t.x ? [e, t] : [t, e];
		return Math.atan2(r.y - n.y, r.x - n.x);
	}, u = a && o ? l(a, o) : s && c ? l(s, c) : 0, d = a && o ? K(a, o) : 0, f = [];
	for (let e of ["left", "right"]) {
		let t = i(`${e}Eye`);
		if (!t) continue;
		let n = i(`${e}EyeInner`), r = i(`${e}EyeOuter`), a = n && r ? K(n, r) * 1.15 : 0;
		d > 0 && (a = a > 0 ? Math.min(Math.max(a, d * .32), d * .6) : d * .42), a >= 4 && f.push({
			cx: t.x,
			cy: t.y,
			w: a,
			angle: u
		});
	}
	let p = null;
	return s && c && K(s, c) >= 4 && (p = {
		cx: (s.x + c.x) / 2,
		cy: (s.y + c.y) / 2,
		w: K(s, c),
		angle: l(s, c)
	}), !f.length && !p ? null : {
		eyes: f,
		mouth: p
	};
}
function Ue(e, t) {
	let n = e * .55, r = -1.05 * n, i = -.45 * n, a = i + (.5 * n - i) * Math.max(0, Math.min(1, t)), o = e * .7;
	return {
		src: [
			-o,
			r,
			2 * o,
			i - r
		],
		dst: [
			-o,
			r,
			2 * o,
			a - r
		]
	};
}
function We(e, t) {
	let n = e * .32 * Math.max(0, Math.min(1, t)), r = e * .85;
	return {
		gap: n,
		lower: [
			-r,
			-e * .04,
			2 * r,
			e * .95
		]
	};
}
function Ge(e, t = 1, n = 170) {
	let r = 0, i = 0, a = (e) => {
		let n = Math.sin((e + 1) * 12.9898 + t * 78.233) * 43758.5453;
		return n - Math.floor(n);
	}, o = Math.max(0, e - 12e3);
	for (; r < o && i < 1e5;) r += 2500 + a(i++) * 3e3;
	for (; i < 1e5;) {
		let t = r;
		if (e < t) return 0;
		let o = (e - t) / n;
		if (o < 1) return Math.sin(o * Math.PI);
		if (a(i + 5e3) < .18) {
			let r = (e - t - n * 1.6) / n;
			if (r >= 0 && r < 1) return Math.sin(r * Math.PI);
		}
		r += 2500 + a(i++) * 3e3;
	}
	return 0;
}
function Ke(e, t, n, r) {
	let i = r.ctx;
	i.setTransform(1, 0, 0, 1, 0, 0), i.clearRect(0, 0, n, n), i.translate(n / 2, n / 2), i.rotate(-t.angle), i.translate(-t.cx, -t.cy), i.drawImage(e, 0, 0), i.setTransform(1, 0, 0, 1, 0, 0);
}
function qe(e, t, n, r, i) {
	let a = e.ctx;
	a.save(), a.globalCompositeOperation = "destination-in", a.translate(t, n), a.scale(1, i / r);
	let o = a.createRadialGradient(0, 0, r * .55, 0, 0, r);
	o.addColorStop(0, "rgba(0,0,0,1)"), o.addColorStop(1, "rgba(0,0,0,0)"), a.fillStyle = o, a.fillRect(-r, -r, 2 * r, 2 * r), a.restore();
}
function Je(e, t, n, r) {
	e.save(), e.translate(n.cx, n.cy), e.rotate(n.angle), e.drawImage(t, -r / 2, -r / 2), e.restore();
}
function Ye(e, t, n, r, i, a) {
	if (e.setTransform(1, 0, 0, 1, 0, 0), e.clearRect(0, 0, t.width, t.height), e.drawImage(t, 0, 0), r > .02) for (let i of n.eyes) {
		let n = Math.ceil(i.w * 3), o = a("eyeSrc", n, n), s = a("eyeLid", n, n);
		if (!o || !s) continue;
		Ke(t, i, n, o);
		let { src: c, dst: l } = Ue(i.w, r), u = n / 2;
		s.ctx.setTransform(1, 0, 0, 1, 0, 0), s.ctx.clearRect(0, 0, n, n), s.ctx.drawImage(o.canvas, u + c[0], u + c[1], c[2], c[3], u + l[0], u + l[1], l[2], l[3]), r > .55 && (s.ctx.fillStyle = `rgba(35,22,20,${.45 * (r - .55) / .45})`, s.ctx.fillRect(u + l[0] + l[2] * .12, u + l[1] + l[3] - i.w * .035, l[2] * .76, i.w * .05)), qe(s, u, u + (l[1] + l[3] / 2) * .6, i.w * .72, Math.max(i.w * .42, l[3] * .62)), Je(e, s.canvas, i, n);
	}
	let o = n.mouth;
	if (o && i > .02) {
		let n = Math.ceil(o.w * 3.2), r = a("mouthSrc", n, n), s = a("mouthLow", n, n);
		if (r && s) {
			Ke(t, o, n, r);
			let a = n / 2, { gap: c, lower: l } = We(o.w, i), u = s.ctx;
			u.setTransform(1, 0, 0, 1, 0, 0), u.clearRect(0, 0, n, n), u.fillStyle = "rgb(48,16,18)", u.beginPath(), u.ellipse(a, a + c * .45, o.w * .42, Math.max(1, c * .62), 0, 0, Math.PI * 2), u.fill(), u.drawImage(r.canvas, a + l[0], a + l[1], l[2], l[3], a + l[0], a + l[1] + c, l[2], l[3]), qe(s, a, a + o.w * .35, o.w * .95, o.w * .75 + c), Je(e, s.canvas, o, n);
		}
	}
}
// src/shared/puppet.ts
var q = (e, t) => Math.hypot(e.x - t.x, e.y - t.y), J = {
	torse: .56,
	tete: .36,
	bras: .17,
	"avant-bras": .14,
	main: .12,
	cuisse: .26,
	mollet: .17,
	pied: .14
}, Y = {
	cuisse: 0,
	mollet: .1,
	pied: .2,
	torse: 1,
	tete: 2,
	bras: 3,
	"avant-bras": 4,
	main: 5
}, Xe = [["gauche", "left"], ["droit", "right"]], X = (e, t) => t === "droit" && (e === "main" || e === "cuisse") ? `${e}-droite` : `${e}-${t}`;
function Ze(e, t, n, r, i) {
	let a = i.minVisibility ?? .5, o = (e) => {
		let o = i.extra?.[e];
		if (o !== void 0) return o;
		let s = t[e];
		return !s || !Number.isFinite(s.x) || !Number.isFinite(s.y) || (Number.isFinite(s.v) ? s.v : 1) < a || s.x < -.03 || s.x > 1.03 || s.y < -.03 || s.y > 1.03 ? null : {
			x: s.x * n,
			y: s.y * r
		};
	}, s;
	if (typeof i.unit == "number") s = i.unit;
	else {
		let e = o(i.unit[0]), t = o(i.unit[1]);
		if (!e || !t) return null;
		s = q(e, t);
	}
	if (!(s >= 8)) return null;
	let c = [], l = [], u = /* @__PURE__ */ new Set();
	for (let t of e) {
		let e = t.parent ?? null, n = o(t.from), r = n;
		if (t.to !== void 0) {
			if (typeof t.to == "string") r = o(t.to);
			else {
				let e = o(t.to[0]), n = o(t.to[1]);
				r = e && n ? {
					x: (e.x + n.x) / 2,
					y: (e.y + n.y) / 2
				} : e ?? n;
			}
		}
		let i = t.sprite ?? t.to !== void 0;
		if (!n || !r || e !== null && !u.has(e) || i && q(n, r) <= 2) {
			i && l.push(t.name);
			continue;
		}
		let a = t.extend ?? 1, d = a === 1 ? r : {
			x: n.x + (r.x - n.x) * a,
			y: n.y + (r.y - n.y) * a
		};
		c.push({
			name: t.name,
			parent: e,
			cap: t.cap && u.has(t.cap) ? t.cap : null,
			start: n,
			end: d,
			radius: i ? Math.max(6, (t.radius ?? .15) * s) : 0,
			z: t.z ?? 0,
			sprite: i
		}), u.add(t.name);
	}
	return {
		bones: c,
		body: s,
		missing: l
	};
}
var Qe = (() => {
	let e = [
		{
			name: "bassin",
			from: "_hip",
			sprite: !1
		},
		{
			name: "torse",
			parent: "bassin",
			from: "_hip",
			to: "_neck",
			radius: J.torse,
			z: Y.torse
		},
		{
			name: "tete",
			parent: "torse",
			cap: "torse",
			from: "_neck",
			to: "_top",
			radius: J.tete,
			z: Y.tete
		}
	];
	for (let [t, n] of Xe) {
		let r = n, i = X("bras", t), a = X("avant-bras", t), o = X("mollet", t), s = X("cuisse", t);
		e.push({
			name: i,
			parent: "torse",
			cap: "torse",
			from: `${r}Shoulder`,
			to: `${r}Elbow`,
			radius: J.bras,
			z: Y.bras
		}, {
			name: a,
			parent: i,
			cap: i,
			from: `${r}Elbow`,
			to: `${r}Wrist`,
			radius: J["avant-bras"],
			z: Y["avant-bras"]
		}, {
			name: X("main", t),
			parent: a,
			cap: a,
			from: `${r}Wrist`,
			to: `_knuckle${r}`,
			extend: 1.6,
			radius: J.main,
			z: Y.main
		}, {
			name: s,
			parent: "bassin",
			cap: "torse",
			from: `${r}Hip`,
			to: `${r}Knee`,
			radius: J.cuisse,
			z: Y.cuisse
		}, {
			name: o,
			parent: s,
			cap: s,
			from: `${r}Knee`,
			to: `${r}Ankle`,
			radius: J.mollet,
			z: Y.mollet
		}, {
			name: X("pied", t),
			parent: o,
			cap: o,
			from: `${r}Ankle`,
			to: `${r}FootIndex`,
			radius: J.pied,
			z: Y.pied
		});
	}
	return e;
})();
function $e(e, t, n, r = {}) {
	let i = r.minVisibility ?? .5, a = (r) => {
		let a = e[r];
		return !a || !Number.isFinite(a.x) || !Number.isFinite(a.y) || (Number.isFinite(a.v) ? a.v : 1) < i || a.x < -.03 || a.x > 1.03 || a.y < -.03 || a.y > 1.03 ? null : {
			x: a.x * t,
			y: a.y * n
		};
	}, o = (e, t) => e && t ? {
		x: (e.x + t.x) / 2,
		y: (e.y + t.y) / 2
	} : null, s = a("leftShoulder"), c = a("rightShoulder");
	if (!s || !c) return null;
	let l = q(s, c);
	if (l < 8) return null;
	let u = o(s, c), d = o(a("leftHip"), a("rightHip"));
	if (!d) {
		let e = -(c.y - s.y) / l, t = (c.x - s.x) / l;
		t < 0 && (e = -e, t = -t), d = {
			x: u.x + e * l * 1.35,
			y: u.y + t * l * 1.35
		};
	}
	let f = o(a("leftEar"), a("rightEar")), p = f ?? a("nose"), m = null;
	if (p && p.y < u.y) {
		let e = f ? 1.8 : 1.55;
		m = {
			x: u.x + (p.x - u.x) * e,
			y: u.y + (p.y - u.y) * e
		};
	}
	let h = {
		_hip: d,
		_neck: u,
		_top: m
	};
	for (let [, e] of Xe) h[`_knuckle${e}`] = o(a(`${e}Index`), a(`${e}Pinky`)) ?? a(`${e}Index`);
	return Ze(Qe, e, t, n, {
		minVisibility: i,
		unit: l,
		extra: h
	});
}
var et = (e) => .55 * e.radius + 4;
function tt(e, t, n, r, i = 24) {
	let a = new Int16Array(t * n).fill(-1), o = r.map((e, t) => ({
		b: e,
		i: t
	})).filter(({ b: e }) => e.sprite).map(({ b: e, i: t }) => {
		let n = e.end.x - e.start.x, r = e.end.y - e.start.y, i = Math.hypot(n, r) || 1;
		return {
			i: t,
			sx: e.start.x,
			sy: e.start.y,
			ux: n / i,
			uy: r / i,
			len: i,
			r: e.radius
		};
	});
	for (let r = 0; r < n; r++) for (let n = 0; n < t; n++) {
		let s = r * t + n;
		if (e[s * 4 + 3] < i) continue;
		let c = -1, l = Infinity, u = Infinity;
		for (let e of o) {
			let t = n - e.sx, i = r - e.sy, a = t * e.ux + i * e.uy, o = Math.abs(t * e.uy - i * e.ux), s = a < 0 ? -a : a > e.len ? a - e.len : 0, d = Math.max(o - e.r, s);
			(d < l || d === l && o < u) && (l = d, u = o, c = e.i);
		}
		a[s] = c;
	}
	return a;
}
function nt(e, t, n, r, i) {
	let a = new Map(r.map((e, t) => [e.name, t])), o = [];
	for (let e = 0; e < r.length; e++) {
		let t = r[e];
		if (!t.sprite || !t.cap) continue;
		let n = a.get(t.cap);
		if (n === void 0 || !r[n].sprite) continue;
		let i = et(t);
		o.push({
			child: e,
			other: n,
			cx: t.start.x,
			cy: t.start.y,
			r2: i * i
		});
	}
	let s = r.map((e) => e.sprite ? new Uint8Array(t * n) : null), c = r.map(() => ({
		x0: t,
		y0: n,
		x1: -1,
		y1: -1
	})), l = (e, n, r) => {
		s[e][r * t + n] = 1;
		let i = c[e];
		n < i.x0 && (i.x0 = n), r < i.y0 && (i.y0 = r), n > i.x1 && (i.x1 = n), r > i.y1 && (i.y1 = r);
	};
	for (let e = 0; e < n; e++) for (let n = 0; n < t; n++) {
		let r = i[e * t + n];
		if (!(r < 0)) {
			l(r, n, e);
			for (let t of o) {
				let i = n - t.cx, a = e - t.cy;
				i * i + a * a > t.r2 || (r === t.other ? l(t.child, n, e) : r === t.child && l(t.other, n, e));
			}
		}
	}
	let u = [];
	for (let i = 0; i < r.length; i++) {
		let a = r[i], o = s[i], l = c[i];
		if (!a.sprite || !o || l.x1 < 0) continue;
		let d = Math.max(0, l.x0 - 1), f = Math.max(0, l.y0 - 1), p = Math.min(t - 1, l.x1 + 1), m = Math.min(n - 1, l.y1 + 1), h = p - d + 1, g = m - f + 1, _ = new Uint8ClampedArray(h * g * 4);
		for (let n = f; n <= m; n++) for (let r = d; r <= p; r++) {
			if (!o[n * t + r]) continue;
			let i = (n * t + r) * 4, a = ((n - f) * h + (r - d)) * 4;
			_[a] = e[i], _[a + 1] = e[i + 1], _[a + 2] = e[i + 2], _[a + 3] = e[i + 3];
		}
		u.push({
			name: a.name,
			z: a.z,
			x: d,
			y: f,
			w: h,
			h: g,
			data: _,
			pivot: {
				x: a.start.x - d,
				y: a.start.y - f
			}
		});
	}
	return u;
}
var rt = class {
	constructor(e) {
		this.local = /* @__PURE__ */ new Map(), this.bind = /* @__PURE__ */ new Map(), this.len = /* @__PURE__ */ new Map(), this.order = e;
		let t = new Map(e.map((e) => [e.name, e])), n = (e) => Ne(e.end.x - e.start.x, e.end.y - e.start.y) ?? 0;
		for (let r of e) {
			this.len.set(r.name, q(r.start, r.end));
			let e = r.parent === null ? 0 : n(r);
			this.bind.set(r.name, e);
			let i = r.parent ? t.get(r.parent) : null;
			if (!i) {
				this.local.set(r.name, {
					along: 0,
					off: 0,
					rel: e
				});
				continue;
			}
			let a = this.bind.get(i.name), o = r.start.x - i.start.x, s = r.start.y - i.start.y, c = z(a), l = B(a);
			this.local.set(r.name, {
				along: o * c.x + s * c.y,
				off: o * l.x + s * l.y,
				rel: R(e - a)
			});
		}
	}
	solve(e = {}, t = {
		x: 0,
		y: 0
	}) {
		let n = {}, r = /* @__PURE__ */ new Map();
		for (let i of this.order) {
			let a = this.local.get(i.name), o = (Number.isFinite(e[i.name]) ? e[i.name] : 0) * 180 / Math.PI, s = i.parent ? r.get(i.parent) : null, c, l, u;
			if (!s) c = i.start.x + t.x, l = i.start.y + t.y, u = a.rel + o;
			else {
				let e = z(s.angle), t = B(s.angle);
				c = s.x + e.x * a.along + t.x * a.off, l = s.y + e.y * a.along + t.y * a.off, u = s.angle + a.rel + o;
			}
			r.set(i.name, {
				x: c,
				y: l,
				angle: u
			}), n[i.name] = {
				x: c,
				y: l,
				rz: R(u - this.bind.get(i.name)) * Math.PI / 180
			};
		}
		return n;
	}
	frames(e = {}, t = {
		x: 0,
		y: 0
	}) {
		let n = this.solve(e, t), r = {};
		for (let e of this.order) {
			let t = n[e.name], i = R(t.rz * 180 / Math.PI + this.bind.get(e.name)), a = z(i), o = this.len.get(e.name);
			r[e.name] = {
				x: t.x,
				y: t.y,
				x2: t.x + a.x * o,
				y2: t.y + a.y * o,
				angle: i,
				rz: t.rz,
				length: o
			};
		}
		return r;
	}
};
function it(e) {
	let t = null;
	for (let n of e) if (n.sprite) for (let e of [n.start, n.end]) {
		let r = n.radius;
		t = t ? {
			x0: Math.min(t.x0, e.x - r),
			y0: Math.min(t.y0, e.y - r),
			x1: Math.max(t.x1, e.x + r),
			y1: Math.max(t.y1, e.y + r)
		} : {
			x0: e.x - r,
			y0: e.y - r,
			x1: e.x + r,
			y1: e.y + r
		};
	}
	return t;
}
function at(e, t, n, r, i = 2.5) {
	let a = Math.max(1, e.x1 - e.x0), o = Math.max(1, e.y1 - e.y0), s = r === "auto" ? Math.min(t / (a * 1.15), n / (o * 1.1)) : r;
	s = Math.max(1, Math.min(i, Number.isFinite(s) ? s : 1));
	let c = t / (2 * s), l = n / (2 * s), u = (e, t, n) => t > n ? (t + n) / 2 : Math.max(t, Math.min(n, e));
	return {
		x: u((e.x0 + e.x1) / 2, c, t - c),
		y: u((e.y0 + e.y1) / 2, l, n - l),
		zoom: s
	};
}
// src/addons/animation/puppet.ts
var ot = "sonic-puppet", Z = (e) => Math.round(e * 100) / 100 + 0, Q = (e) => Math.round(e * 1e4) / 1e4 + 0, $ = class extends e {
	constructor(...e) {
		super(...e), this.source = "", this.pose = "", this.frame = "", this.capture = "", this.nodesOut = "", this.drive = "", this.drivePrefix = "", this.width = 800, this.height = 600, this.layer = "", this.armature = "", this.unit = "", this.mode = "skin", this.face = "", this.zoom = "", this.cameraDrive = "", this.blink = "true", this.minVisibility = .5, this.settleMs = 350, this.timeoutMs = 2500, this.radii = /* @__PURE__ */ new Map(), this.poseValue = null, this.driveValue = null, this.on = !1, this.startedAt = 0, this.timer = null, this.unsubs = [], this.rig = null, this.fitScale = 1, this.offset = {
			x: 0,
			y: 0
		}, this.queued = !1, this.phase = "idle", this.partNames = [], this.body = null, this.camValue = null, this.faceInfo = null, this.base = null, this.out = null, this.faceLayers = {}, this.faceRaf = 0, this.faceKey = "", this.seq = 0, this.faceT0 = 0, this.faceLayer = (e, t, n) => {
			let r = this.faceLayers[e];
			if (!r) {
				let t = document.createElement("canvas"), n = t.getContext("2d");
				r = n ? {
					canvas: t,
					ctx: n
				} : null, this.faceLayers[e] = r;
			}
			return r && (r.canvas.width !== t || r.canvas.height !== n) && (r.canvas.width = t, r.canvas.height = n), r;
		};
	}
	static {
		this.styles = t`
    :host {
      display: none;
    }
  `;
	}
	get frameSeq() {
		return this.seq;
	}
	getFrameCanvas() {
		return this.out && this.seq > 0 ? this.out : null;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen();
	}
	disconnectedCallback() {
		this.unlisten(), this.stopTimer(), this.stopFace(), super.disconnectedCallback();
	}
	updated(e) {
		e.has("pose") || e.has("capture") || e.has("drive") || e.has("cameraDrive") ? this.listen() : e.size && this.scheduleNodes();
	}
	getPhase() {
		return this.phase;
	}
	unlisten() {
		for (let e of this.unsubs) e();
		this.unsubs = [];
	}
	listen() {
		this.unlisten();
		let e = (this.pose ?? "").trim();
		e && this.unsubs.push(u(e, (e) => {
			this.poseValue = e && typeof e == "object" ? e : null;
		}));
		let t = (this.drive ?? "").trim();
		t && this.unsubs.push(u(t, (e) => {
			this.driveValue = e && typeof e == "object" ? e : null, this.scheduleNodes();
		}));
		let n = (this.cameraDrive ?? "").trim();
		n && this.unsubs.push(u(n, (e) => {
			this.camValue = e && typeof e == "object" ? e : null, this.publishCamera();
		}));
		let r = (this.capture ?? "").trim();
		r && this.unsubs.push(u(r, (e) => {
			let t = e === !0 || e === "true" || e === 1 || e === "1";
			t !== this.on && (this.on = t, t ? this.begin() : this.clear());
		}));
	}
	lookup(e) {
		let t = e.trim().replace(/^#/, "");
		return t ? this.getRootNode().getElementById?.(t) ?? document.getElementById(t) ?? null : null;
	}
	begin() {
		this.stopTimer(), this.startedAt = performance.now(), this.setPhase("waiting"), this.timer = setInterval(() => this.poll(), 60);
	}
	stopTimer() {
		this.timer && clearInterval(this.timer), this.timer = null;
	}
	aligned() {
		let e = (this.frame ?? "").trim() ? this.lookup(this.frame) : null;
		return !e || typeof e.frameSeq != "number" || this.poseValue?.frameSeq === e.frameSeq;
	}
	poll(e = performance.now()) {
		if (!this.on || this.phase !== "waiting") return;
		let t = e - this.startedAt;
		!(t >= Math.max(0, Number(this.settleMs) || 0) && this.poseValue && this.poseValue.present !== 0 && this.aligned()) && t < Math.max(0, Number(this.timeoutMs) || 0) || (this.stopTimer(), this.measure());
	}
	readPixels() {
		let e = ((this.source ?? "").trim() ? this.lookup(this.source) : null)?.getFrameCanvas?.();
		if (!e || e.width <= 0 || e.height <= 0) return null;
		let t = e.getContext("2d", { willReadFrequently: !0 });
		if (!t) return null;
		let n = t.getImageData(0, 0, e.width, e.height);
		return {
			data: n.data,
			width: n.width,
			height: n.height
		};
	}
	encode(e) {
		let t = document.createElement("canvas");
		t.width = e.w, t.height = e.h;
		let n = t.getContext("2d");
		return n ? (n.putImageData(new ImageData(e.data, e.w, e.h), 0, 0), t.toDataURL("image/png")) : "";
	}
	fail(e) {
		this.rig = null, this.partNames = [];
		let t = (this.nodesOut ?? "").trim();
		t && (s(`${t}.sprites`, []), s(`${t}.nodes`, {})), this.setPhase("error", { error: e });
	}
	parseArmature() {
		try {
			let e = JSON.parse(this.armature);
			return !Array.isArray(e) || e.length > 64 ? null : e.every((e) => e && typeof e == "object" && typeof e.name == "string" && e.name && typeof e.from == "string") ? e : null;
		} catch {
			return null;
		}
	}
	parseUnit() {
		let e = (this.unit ?? "").trim();
		if (!e) return null;
		if (Number.isFinite(Number(e))) return Number(e);
		let [t, n] = e.split(",").map((e) => e.trim());
		return t && n ? [t, n] : null;
	}
	measure() {
		let e = this.readPixels();
		if (!e) return this.fail("source"), !1;
		let t = this.poseValue?.joints ?? null;
		if (!t || this.poseValue?.present === 0) return this.fail("pose"), !1;
		let n = Number(this.minVisibility) || .5, r;
		if ((this.armature ?? "").trim()) {
			let i = this.parseArmature();
			if (!i) return this.fail("armature"), !1;
			r = Ze(i, t, e.width, e.height, {
				minVisibility: n,
				unit: this.parseUnit() ?? ["", ""]
			});
		} else r = $e(t, e.width, e.height, { minVisibility: n });
		if (!r) return this.fail("corps"), !1;
		let i = Number(this.width) || 800, a = Number(this.height) || 600, o = Math.min(i / e.width, a / e.height);
		this.fitScale = o, this.offset = {
			x: (i - e.width * o) / 2,
			y: (a - e.height * o) / 2
		}, this.rig = new rt(r.bones);
		let c = it(r.bones);
		if (this.body = c ? {
			x0: this.offset.x + c.x0 * o,
			y0: this.offset.y + c.y0 * o,
			x1: this.offset.x + c.x1 * o,
			y1: this.offset.y + c.y1 * o
		} : null, this.radii = new Map(r.bones.map((e) => [e.name, e.radius * o])), this.skinMode()) {
			this.partNames = r.bones.filter((e) => e.sprite).map((e) => e.name);
			let e = (this.nodesOut ?? "").trim();
			return e && (s(`${e}.sprites`, []), s(`${e}.rest`, this.sceneFrames(this.rig.frames(), !0))), this.publishNodes(), this.setPhase("ready", {
				parts: this.partNames,
				missing: r.missing,
				body: Z(r.body)
			}), !0;
		}
		let l = tt(e.data, e.width, e.height, r.bones), u = nt(e.data, e.width, e.height, r.bones, l);
		if (!u.length) return this.rig = null, this.fail("silhouette"), !1;
		this.partNames = u.map((e) => e.name);
		let d = (this.layer ?? "").trim(), f = u.map((e) => ({
			name: e.name,
			shape: "image",
			src: this.encode(e),
			w: Z(e.w * o),
			h: Z(e.h * o),
			pivot: `${Q(e.pivot.x / e.w)},${Q(e.pivot.y / e.h)}`,
			z: e.z,
			...d ? { layer: d } : {}
		})), p = (this.nodesOut ?? "").trim();
		return p && s(`${p}.sprites`, f), this.publishNodes(), this.setPhase("ready", {
			parts: this.partNames,
			missing: r.missing,
			body: Z(r.body)
		}), !0;
	}
	skinMode() {
		return (this.mode ?? "skin").trim() !== "pieces";
	}
	sceneFrames(e, t) {
		let n = this.fitScale, r = {};
		for (let i of this.partNames) {
			let a = e[i];
			a && a.length > 0 && (r[i] = {
				x: Z(this.offset.x + a.x * n),
				y: Z(this.offset.y + a.y * n),
				x2: Z(this.offset.x + a.x2 * n),
				y2: Z(this.offset.y + a.y2 * n),
				angle: Z(a.angle),
				length: Z(a.length * n),
				...t ? { radius: Z(this.radii.get(i) ?? 0) } : { rz: Q(a.rz) }
			});
		}
		return r;
	}
	publishCamera() {
		let e = (this.nodesOut ?? "").trim(), t = (this.zoom ?? "").trim();
		if (!e || !t) return;
		let n = Number(this.width) || 800, r = Number(this.height) || 600, i = t === "auto" ? "auto" : Number(t), a = this.body && this.rig ? at(this.body, n, r, i === "auto" ? "auto" : Number.isFinite(i) ? i : 1) : {
			x: n / 2,
			y: r / 2,
			zoom: 1
		}, o = Number(this.camValue?.x), c = Number(this.camValue?.y);
		s(`${e}.camera`, {
			x: Z(a.x + (Number.isFinite(o) ? o - n / 2 : 0)),
			y: Z(a.y + (Number.isFinite(c) ? c - r / 2 : 0)),
			zoom: Q(a.zoom)
		});
	}
	clear() {
		this.stopTimer(), this.rig = null, this.body = null, this.publishCamera(), this.partNames = [];
		let e = (this.nodesOut ?? "").trim();
		e && (s(`${e}.sprites`, []), s(`${e}.nodes`, {}), s(`${e}.rest`, {}), s(`${e}.bones`, {}), s(`${e}.present`, 0)), this.setPhase("idle");
	}
	setPhase(e, t = {}) {
		this.phase = e, e === "ready" ? this.startFace() : this.stopFace();
		let n = (this.nodesOut ?? "").trim();
		n && s(`${n}.status`, {
			phase: e,
			error: "",
			parts: [],
			missing: [],
			body: 0,
			...t
		});
	}
	faceOn() {
		return (this.face ?? "").trim() === "true";
	}
	captureBase() {
		let e = ((this.source ?? "").trim() ? this.lookup(this.source) : null)?.getFrameCanvas?.();
		if (!e || e.width <= 0) return null;
		let t = document.createElement("canvas");
		t.width = e.width, t.height = e.height;
		let n = t.getContext("2d");
		return n ? (n.drawImage(e, 0, 0), t) : null;
	}
	startFace() {
		if (this.stopFace(), !this.faceOn()) return;
		let e = this.poseValue?.joints ?? null;
		if (this.base = this.captureBase(), !this.base || !e) return;
		this.faceInfo = He(e, this.base.width, this.base.height, Number(this.minVisibility) || .5), this.out = this.out ?? document.createElement("canvas"), this.out.width = this.base.width, this.out.height = this.base.height, this.faceKey = "", this.faceT0 = performance.now(), this.renderFace(this.faceT0);
		let t = (e) => {
			this.faceRaf = requestAnimationFrame(t), this.renderFace(e);
		};
		this.faceRaf = requestAnimationFrame(t);
	}
	stopFace() {
		this.faceRaf && cancelAnimationFrame(this.faceRaf), this.faceRaf = 0, this.base = null, this.faceInfo = null, this.out && (this.out.width = 0, this.seq = 0);
	}
	driveY(e) {
		let t = Number(this.driveValue?.[this.key(e)]?.y);
		return Number.isFinite(t) ? Math.max(0, Math.min(1, t)) : 0;
	}
	renderFace(e) {
		let t = this.base, n = this.out;
		if (!t || !n) return;
		let r = (this.blink ?? "true").trim() === "false" ? 0 : Ge(e - this.faceT0), i = Math.max(r, this.driveY("paupieres")), a = this.driveY("bouche"), o = `${Math.round(i * 50)}|${Math.round(a * 50)}`;
		if (o === this.faceKey && this.seq > 0) return;
		let s = n.getContext("2d");
		s && (this.faceKey = o, this.faceInfo ? Ye(s, t, this.faceInfo, i, a, this.faceLayer) : (s.clearRect(0, 0, n.width, n.height), s.drawImage(t, 0, 0)), this.seq++);
	}
	scheduleNodes() {
		this.queued || (this.queued = !0, queueMicrotask(() => {
			this.queued = !1, this.isConnected && this.publishNodes();
		}));
	}
	key(e) {
		return `${(this.drivePrefix ?? "").trim()}${e.replace(/-/g, "_")}`;
	}
	publishNodes() {
		let e = (this.nodesOut ?? "").trim();
		if (!e || !this.rig) return;
		let t = {}, n = this.driveValue;
		for (let e of ["bassin", ...this.partNames]) {
			let r = n?.[this.key(e)]?.rz, i = typeof r == "number" ? r : typeof r == "string" && r.trim() !== "" ? Number(r) : NaN;
			Number.isFinite(i) && (t[e] = i);
		}
		let r = n?.[this.key("bassin")], i = {
			x: (Number(r?.x) || 0) / this.fitScale,
			y: (Number(r?.y) || 0) / this.fitScale
		}, a = this.rig.frames(t, i), o = {};
		for (let e of this.partNames) {
			let t = a[e];
			t && (o[e] = {
				x: Z(this.offset.x + t.x * this.fitScale),
				y: Z(this.offset.y + t.y * this.fitScale),
				rz: Q(t.rz)
			});
		}
		s(`${e}.nodes`, o), this.publishCamera(), this.skinMode() && (s(`${e}.bones`, this.sceneFrames(a, !1)), s(`${e}.present`, 1));
	}
};
h([i({ type: String })], $.prototype, "source", void 0), h([i({ type: String })], $.prototype, "pose", void 0), h([i({ type: String })], $.prototype, "frame", void 0), h([i({ type: String })], $.prototype, "capture", void 0), h([i({
	type: String,
	attribute: "nodes-out"
})], $.prototype, "nodesOut", void 0), h([i({ type: String })], $.prototype, "drive", void 0), h([i({
	type: String,
	attribute: "drive-prefix"
})], $.prototype, "drivePrefix", void 0), h([i({ type: Number })], $.prototype, "width", void 0), h([i({ type: Number })], $.prototype, "height", void 0), h([i({ type: String })], $.prototype, "layer", void 0), h([i({ type: String })], $.prototype, "armature", void 0), h([i({ type: String })], $.prototype, "unit", void 0), h([i({ type: String })], $.prototype, "mode", void 0), h([i({ type: String })], $.prototype, "face", void 0), h([i({ type: String })], $.prototype, "zoom", void 0), h([i({
	type: String,
	attribute: "camera-drive"
})], $.prototype, "cameraDrive", void 0), h([i({ type: String })], $.prototype, "blink", void 0), h([i({
	type: Number,
	attribute: "min-visibility"
})], $.prototype, "minVisibility", void 0), h([i({
	type: Number,
	attribute: "settle-ms"
})], $.prototype, "settleMs", void 0), h([i({
	type: Number,
	attribute: "timeout-ms"
})], $.prototype, "timeoutMs", void 0), $ = h([r(ot)], $);
export { m as ClockCore, Ie as HUMAN_PRESET, y as LIMITS, W as PRESETS, we as RECIPES, N as RECIPE_NAMES, I as SonicAnimate, U as SonicBone, v as SonicClock, $ as SonicPuppet, G as SonicSkeleton, M as SonicTimeline, j as TimelineRunner, ce as applyState, Ee as buildRecipe, ge as collectSduiIds, x as compileTimeline, ae as evaluate, ne as isAnimatableProp, Te as isRecipe, oe as labelAt, le as normalizeProgress, Be as parseAim, Ve as parseBone, ie as resolveEase, se as setsCrossed, ve as validateSduiAnimation, O as validateTimelineDescriptor };
