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
};
function l(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/addons/paint/brush.ts
function u(e) {
	let t = e >>> 0;
	return () => {
		t = t + 1831565813 >>> 0;
		let e = t;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
var d = (e) => e == null || typeof e == "string" && e.trim() === "";
function f(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : NaN;
	if (typeof e == "boolean") return +!!e;
	if (typeof e != "string") return NaN;
	let t = e.trim().replace(/\s/g, "").replace(/%$/, "");
	return !t || !/^[-+]?(\d+([.,]\d*)?|[.,]\d+)(e[-+]?\d+)?$/i.test(t) ? NaN : Number(t.replace(",", "."));
}
var p = (e) => String(typeof e == "string" ? e.trim() : e);
function m(e, t) {
	let n = 0, r = 0;
	for (let i of e) {
		let e = i[t];
		d(e) || (r++, Number.isFinite(f(e)) && n++);
	}
	return {
		share: r ? n / r : 0,
		filled: r
	};
}
function h(e, t) {
	let { share: n } = m(e, t);
	if (n < .95) return "classification";
	let r = /* @__PURE__ */ new Set(), i = !0;
	for (let n of e) {
		let e = f(n[t]);
		Number.isFinite(e) && (r.add(e), Number.isInteger(e) || (i = !1));
	}
	return r.size <= 10 && i ? "classification" : "regression";
}
function g(e, t) {
	if (!e.length) throw Error("aucune ligne");
	let n = /* @__PURE__ */ new Set();
	for (let t of e.slice(0, 200)) for (let e of Object.keys(t)) n.add(e);
	if (!n.has(t.target)) throw Error(`colonne cible introuvable : ${t.target}`);
	let r = t.task && t.task !== "auto" ? t.task : h(e, t.target), i = e.filter((e) => !d(e[t.target]) && (r === "classification" || Number.isFinite(f(e[t.target])))), a = e.length - i.length;
	if (i.length < 10) throw Error("au moins 10 lignes avec une cible valide sont nécessaires");
	let o = {
		name: t.target,
		task: r
	}, s = new Float64Array(i.length);
	if (r === "regression") {
		let e = i.map((e) => f(e[t.target])), n = e.reduce((e, t) => e + t, 0) / e.length, r = Math.sqrt(e.reduce((e, t) => e + (t - n) ** 2, 0) / e.length) || 1;
		o.mean = n, o.std = r, e.forEach((e, t) => s[t] = (e - n) / r);
	} else {
		let e = /* @__PURE__ */ new Map();
		for (let n of i) e.set(p(n[t.target]), (e.get(p(n[t.target])) ?? 0) + 1);
		let n = [...e.entries()].sort((e, t) => t[1] - e[1] || e[0].localeCompare(t[0])).map(([e]) => e);
		if (n.length < 2) throw Error("la cible n'a qu'une seule valeur");
		if (n.length > 20) throw Error(`trop de classes (${n.length} > 20) : choisir une cible numérique ou regrouper`);
		o.classes = n;
		let r = new Map(n.map((e, t) => [e, t]));
		i.forEach((e, n) => s[n] = r.get(p(e[t.target])));
	}
	let c = [], l = [], u = t.features?.length ? t.features : [...n].filter((e) => e !== t.target);
	for (let e of u) {
		if (e === t.target) continue;
		if (!n.has(e)) {
			c.push({
				name: e,
				reason: "introuvable"
			});
			continue;
		}
		let { share: r, filled: a } = m(i, e);
		if (a < i.length * .2) c.push({
			name: e,
			reason: "presque vide"
		});
		else if (r >= .9) {
			let t = i.map((t) => f(t[e])).filter(Number.isFinite), n = t.reduce((e, t) => e + t, 0) / t.length, r = Math.sqrt(t.reduce((e, t) => e + (t - n) ** 2, 0) / t.length);
			if (!(r > 1e-12)) {
				c.push({
					name: e,
					reason: "constante"
				});
				continue;
			}
			l.push({
				name: e,
				kind: "num",
				mean: n,
				std: r
			});
		} else {
			let t = /* @__PURE__ */ new Map();
			for (let n of i) d(n[e]) || t.set(p(n[e]), (t.get(p(n[e])) ?? 0) + 1);
			if (t.size < 2) {
				c.push({
					name: e,
					reason: "constante"
				});
				continue;
			}
			if (t.size > 30) {
				c.push({
					name: e,
					reason: `trop de valeurs distinctes (${t.size}) : identifiant ou texte libre`
				});
				continue;
			}
			l.push({
				name: e,
				kind: "cat",
				values: [...t.entries()].sort((e, t) => t[1] - e[1] || e[0].localeCompare(t[0])).map(([e]) => e)
			});
		}
	}
	let g = l.reduce((e, t) => e + (t.kind === "num" ? 1 : t.values.length), 0);
	if (!l.length) throw Error("aucune colonne exploitable pour prédire");
	if (g > 400) throw Error(`trop de variables après encodage (${g} > 400)`);
	let _ = new Float64Array(i.length * g);
	return i.forEach((e, t) => ee(l, e, _, t * g)), {
		features: l,
		target: o,
		ignored: c,
		X: _,
		y: s,
		n: i.length,
		dim: g,
		droppedRows: a
	};
}
function ee(e, t, n, r) {
	let i = r, a = 0;
	for (let r of e) if (r.kind === "num") {
		let e = f(t[r.name]);
		Number.isFinite(e) ? n[i] = (e - r.mean) / r.std : (n[i] = 0, a++), i++;
	} else {
		let e = d(t[r.name]) ? null : p(t[r.name]), o = e === null ? -1 : r.values.indexOf(e);
		for (let e = 0; e < r.values.length; e++) n[i + e] = +(e === o);
		o < 0 && a++, i += r.values.length;
	}
	return a;
}
function _(e, t, n) {
	let r = Array.from({ length: e }, (e, t) => t), i = u(n);
	for (let t = e - 1; t > 0; t--) {
		let e = Math.floor(i() * (t + 1));
		[r[t], r[e]] = [r[e], r[t]];
	}
	let a = Math.max(1, Math.min(e - 2, Math.round(e * Math.max(.05, Math.min(.5, t)))));
	return {
		test: r.slice(0, a),
		train: r.slice(a)
	};
}
var te = 5e4;
function ne(e) {
	let t = e.split(/\r?\n/, 1)[0] ?? "", n = ",", r = -1;
	for (let e of [
		",",
		";",
		"	",
		"|"
	]) {
		let i = !1, a = 0;
		for (let n of t) n === "\"" ? i = !i : n === e && !i && a++;
		a > r && (r = a, n = e);
	}
	return n;
}
function re(e) {
	if (e.length > 8e6) throw Error("fichier trop gros");
	let t = e.replace(/^﻿/, ""), n = ne(t), r = [], i = "", a = [], o = !1, s = () => {
		a.push(i), i = "";
	}, c = () => {
		s(), (a.length > 1 || a[0] !== "") && r.push(a), a = [];
	};
	for (let e = 0; e < t.length; e++) {
		let a = t[e];
		if (o ? a === "\"" ? t[e + 1] === "\"" ? (i += "\"", e++) : o = !1 : i += a : a === "\"" && i === "" ? o = !0 : a === n ? s() : a === "\n" ? c() : a === "\r" || (i += a), r.length > 50001) throw Error(`plus de ${te} lignes`);
	}
	if ((i !== "" || a.length) && c(), r.length < 2) throw Error("il faut une ligne d'en-tête et au moins une ligne de données");
	let l = r[0].map((e, t) => e.trim() || `col${t + 1}`);
	if (l.length > 200) throw Error("plus de 200 colonnes");
	let u = /* @__PURE__ */ new Map(), d = l.map((e) => {
		let t = u.get(e) ?? 0;
		return u.set(e, t + 1), t ? `${e}_${t + 1}` : e;
	});
	return {
		columns: d,
		rows: r.slice(1).map((e) => {
			let t = {};
			return d.forEach((n, r) => {
				t[n] = (e[r] ?? "").trim();
			}), t;
		})
	};
}
// src/addons/predict/rows.ts
function v(e) {
	let t = e;
	if (t && typeof t == "object" && !Array.isArray(t)) {
		let e = t;
		t = e.rows ?? e.items ?? e.data ?? (typeof e.text == "string" ? e.text : t);
	}
	if (typeof t == "string") {
		if (!t.trim()) return {
			rows: [],
			columns: []
		};
		let { columns: e, rows: n } = re(t);
		return {
			rows: n,
			columns: e
		};
	}
	if (!Array.isArray(t)) throw Error("données attendues : tableau de lignes ou texte CSV");
	if (t.length > 5e4) throw Error(`plus de ${te} lignes`);
	let n = t.filter((e) => !!e && typeof e == "object" && !Array.isArray(e)), r = /* @__PURE__ */ new Set();
	for (let e of n.slice(0, 200)) for (let t of Object.keys(e)) r.add(t);
	return {
		rows: n,
		columns: [...r]
	};
}
// src/addons/predict/net.ts
var y = class {
	constructor(e, t = 1, n = "relu") {
		this.activation = n, this.W = [], this.b = [], this.dims = e;
		let r = u(t), i = () => Math.sqrt(-2 * Math.log(Math.max(r(), 1e-12))) * Math.cos(2 * Math.PI * r());
		for (let t = 0; t + 1 < e.length; t++) {
			let [r, a] = [e[t], e[t + 1]], o = new Float64Array(r * a), s = Math.sqrt((t + 2 < e.length && n === "relu" ? 2 : 1) / r);
			for (let e = 0; e < o.length; e++) o[e] = i() * s;
			this.W.push(o), this.b.push(new Float64Array(a));
		}
	}
	forwardAll(e, t) {
		let n = this.W.length, r = [], i = null;
		for (let a = 0; a < n; a++) {
			let [o, s] = [this.dims[a], this.dims[a + 1]], c = new Float64Array(t.length * s);
			for (let r = 0; r < t.length; r++) {
				let l = r * s;
				for (let e = 0; e < s; e++) c[l + e] = this.b[a][e];
				for (let n = 0; n < o; n++) {
					let u = a === 0 ? e[t[r] * o + n] : i[r * o + n];
					if (u === 0) continue;
					let d = n * s;
					for (let e = 0; e < s; e++) c[l + e] += u * this.W[a][d + e];
				}
				if (a < n - 1) {
					if (this.activation === "tanh") for (let e = 0; e < s; e++) c[l + e] = Math.tanh(c[l + e]);
					else for (let e = 0; e < s; e++) c[l + e] < 0 && (c[l + e] = 0);
				}
			}
			r.push(c), i = c;
		}
		return r;
	}
	predictRaw(e, t) {
		let n = this.forwardAll(e, t);
		return n[n.length - 1];
	}
	loss(e, t, n, r) {
		if (!n.length) return 0;
		let i = this.predictRaw(e, n), a = this.dims[this.dims.length - 1], o = 0;
		for (let e = 0; e < n.length; e++) if (r === "regression") for (let r = 0; r < a; r++) o += .5 * (i[e * a + r] - t[n[e] * a + r]) ** 2;
		else o -= Math.log(Math.max(b(i, e * a, a)[t[n[e]]], 1e-12));
		return o / n.length;
	}
};
function b(e, t, n) {
	let r = -Infinity;
	for (let i = 0; i < n; i++) r = Math.max(r, e[t + i]);
	let i = [], a = 0;
	for (let o = 0; o < n; o++) {
		let n = Math.exp(e[t + o] - r);
		i.push(n), a += n;
	}
	return i.map((e) => e / a);
}
var ie = class {
	constructor(e, t) {
		this.net = e, this.cfg = t, this.t = 0, this.mW = e.W.map((e) => new Float64Array(e.length)), this.vW = e.W.map((e) => new Float64Array(e.length)), this.mB = e.b.map((e) => new Float64Array(e.length)), this.vB = e.b.map((e) => new Float64Array(e.length)), this.r = u(t.seed * 7919 + 13);
	}
	epoch(e, t, n) {
		let r = n.slice();
		for (let e = r.length - 1; e > 0; e--) {
			let t = Math.floor(this.r() * (e + 1));
			[r[e], r[t]] = [r[t], r[e]];
		}
		let i = 0;
		for (let n = 0; n < r.length; n += this.cfg.batch) {
			let a = r.slice(n, n + this.cfg.batch);
			i += this.step(e, t, a) * a.length;
		}
		return i / Math.max(1, r.length);
	}
	step(e, t, n) {
		let r = this.net, i = r.W.length, a = n.length, o = r.forwardAll(e, n), s = r.dims[i], c = new Float64Array(a * s), l = 0, u = o[i - 1];
		for (let e = 0; e < a; e++) if (this.cfg.task === "regression") for (let r = 0; r < s; r++) {
			let i = u[e * s + r] - t[n[e] * s + r];
			c[e * s + r] = i / a, l += .5 * i * i;
		}
		else {
			let r = b(u, e * s, s);
			for (let i = 0; i < s; i++) c[e * s + i] = (r[i] - +(i === t[n[e]])) / a;
			l -= Math.log(Math.max(r[t[n[e]]], 1e-12));
		}
		this.t++;
		for (let t = i - 1; t >= 0; t--) {
			let [i, s] = [r.dims[t], r.dims[t + 1]], l = new Float64Array(i * s), u = new Float64Array(s);
			for (let r = 0; r < a; r++) {
				for (let e = 0; e < s; e++) u[e] += c[r * s + e];
				for (let a = 0; a < i; a++) {
					let u = t === 0 ? e[n[r] * i + a] : o[t - 1][r * i + a];
					if (u !== 0) for (let e = 0; e < s; e++) l[a * s + e] += u * c[r * s + e];
				}
			}
			let d = null;
			if (t > 0) {
				d = new Float64Array(a * i);
				for (let e = 0; e < a; e++) for (let n = 0; n < i; n++) {
					let a = o[t - 1][e * i + n], l = r.activation === "tanh" ? 1 - a * a : +(a > 0);
					if (!l) continue;
					let u = 0;
					for (let i = 0; i < s; i++) u += c[e * s + i] * r.W[t][n * s + i];
					d[e * i + n] = u * l;
				}
			}
			this.update(r.W[t], l, this.mW[t], this.vW[t], !0), this.update(r.b[t], u, this.mB[t], this.vB[t], !1), d && (c = d);
		}
		return l / a;
	}
	update(e, t, n, r, i) {
		let [a, o, s] = [
			.9,
			.999,
			1e-8
		], c = 1 - a ** this.t, l = 1 - o ** this.t;
		for (let u = 0; u < e.length; u++) {
			let d = t[u] + (i ? this.cfg.weightDecay * e[u] : 0);
			n[u] = a * n[u] + (1 - a) * d, r[u] = o * r[u] + (1 - o) * d * d, e[u] -= this.cfg.lr * (n[u] / c) / (Math.sqrt(r[u] / l) + s);
		}
	}
};
// src/addons/predict/metrics.ts
function ae(e, t, n, r) {
	let i = e.predictRaw(t, n), a = r.target;
	if (a.task === "regression") return Array.from({ length: n.length }, (e, t) => i[t] * (a.std ?? 1) + (a.mean ?? 0));
	let o = a.classes.length;
	return Array.from({ length: n.length }, (e, t) => {
		let n = b(i, t * o, o);
		return n.indexOf(Math.max(...n));
	});
}
function x(e, t, n, r) {
	let i = t.target, a = ae(e, t.X, r, t);
	if (i.task === "regression") {
		let e = r.map((e) => t.y[e] * (i.std ?? 1) + (i.mean ?? 0)), o = n.reduce((e, n) => e + t.y[n], 0) / n.length * (i.std ?? 1) + (i.mean ?? 0), s = e.reduce((e, t) => e + t, 0) / e.length, c = 0, l = 0, u = 0, d = 0;
		return e.forEach((e, t) => {
			c += (e - a[t]) ** 2, l += Math.abs(e - a[t]), u += (e - s) ** 2, d += (e - o) ** 2;
		}), {
			task: "regression",
			r2: u > 0 ? 1 - c / u : 0,
			rmse: Math.sqrt(c / e.length),
			mae: l / e.length,
			baselineRmse: Math.sqrt(d / e.length),
			n: e.length
		};
	}
	let o = i.classes.length, s = Array.from({ length: o }, () => Array(o).fill(0)), c = 0;
	r.forEach((e, n) => {
		let r = t.y[e];
		s[r][a[n]]++, r === a[n] && c++;
	});
	let l = Array(o).fill(0);
	for (let e of n) l[t.y[e]]++;
	let u = l.indexOf(Math.max(...l)), d = r.filter((e) => t.y[e] === u).length, f = 0, p = 0;
	for (let e = 0; e < o; e++) {
		let t = s[e][e], n = s.reduce((t, n, r) => t + (r === e ? 0 : n[e]), 0), r = s[e].reduce((t, n, r) => t + (r === e ? 0 : n), 0);
		t + r !== 0 && (p++, f += t + n + r === 0 ? 0 : 2 * t / (2 * t + n + r));
	}
	return {
		task: "classification",
		accuracy: c / r.length,
		baselineAccuracy: d / r.length,
		macroF1: p ? f / p : 0,
		classes: i.classes,
		confusion: s,
		n: r.length
	};
}
var oe = (e) => e.task === "regression" ? e.r2 : e.accuracy;
function se(e, t, n, r, i, a = 3) {
	let o = r.length > 2e3 ? r.slice(0, 2e3) : r, s = oe(x(e, t, n, o)), c = t.X.slice(), l = 0, u = [];
	for (let r of t.features) {
		let d = r.kind === "num" ? 1 : r.values.length, f = 0, p = o.map((e) => Array.from({ length: d }, (n, r) => t.X[e * t.dim + l + r]));
		for (let r = 0; r < a; r++) {
			let r = Array.from({ length: o.length }, (e, t) => t);
			for (let e = r.length - 1; e > 0; e--) {
				let t = Math.floor(i() * (e + 1));
				[r[e], r[t]] = [r[t], r[e]];
			}
			o.forEach((e, n) => {
				for (let i = 0; i < d; i++) c[e * t.dim + l + i] = p[r[n]][i];
			}), f += s - oe(x(e, {
				...t,
				X: c
			}, n, o));
		}
		o.forEach((e, n) => {
			for (let r = 0; r < d; r++) c[e * t.dim + l + r] = p[n][r];
		}), u.push({
			name: r.name,
			drop: Math.max(0, f / a)
		}), l += d;
	}
	let d = u.reduce((e, t) => e + t.drop, 0);
	return u.map((e) => ({
		name: e.name,
		importance: d > 0 ? e.drop / d : 0
	})).sort((e, t) => t.importance - e.importance);
}
// src/addons/predict/model.ts
var ce = "sonic-model/1", S = (e) => Number(e.toPrecision(7));
function le(e, t, n) {
	return {
		format: ce,
		task: t.target.task,
		features: t.features,
		target: t.target,
		dims: e.dims.slice(),
		weights: e.W.map((e) => Array.from(e, S)),
		biases: e.b.map((e) => Array.from(e, S)),
		metrics: n
	};
}
var C = (e) => typeof e == "number" && Number.isFinite(e);
function ue(e) {
	let t = e;
	if (!t || typeof t != "object" || t.format !== "sonic-model/1") throw Error("format de modèle inconnu");
	if (t.task !== "regression" && t.task !== "classification") throw Error("tâche inconnue");
	if (!Array.isArray(t.features) || !t.features.length || t.features.length > 200) throw Error("variables invalides");
	let n = 0;
	for (let e of t.features) {
		if (!e || typeof e.name != "string") throw Error("variable invalide");
		if (e.kind === "num") {
			if (!C(e.mean) || !C(e.std) || e.std <= 0) throw Error(`variable numérique invalide : ${e.name}`);
			n++;
		} else if (e.kind === "cat") {
			if (!Array.isArray(e.values) || !e.values.length || e.values.length > 100 || e.values.some((e) => typeof e != "string")) throw Error(`variable catégorielle invalide : ${e.name}`);
			n += e.values.length;
		} else throw Error(`type de variable inconnu : ${e.name}`);
	}
	let r = t.target;
	if (!r || typeof r.name != "string") throw Error("cible invalide");
	let i = t.task === "classification" ? r.classes?.length ?? 0 : 1;
	if (t.task === "classification" && (i < 2 || i > 50 || r.classes.some((e) => typeof e != "string"))) throw Error("classes invalides");
	if (t.task === "regression" && (!C(r.mean) || !C(r.std))) throw Error("cible numérique invalide");
	let a = t.dims;
	if (!Array.isArray(a) || a.length < 2 || a.length > 4 || a.some((e) => !Number.isInteger(e) || e < 1 || e > 4096)) throw Error("architecture invalide");
	if (a[0] !== n || a[a.length - 1] !== i) throw Error("architecture incohérente avec les variables");
	if (!Array.isArray(t.weights) || !Array.isArray(t.biases) || t.weights.length !== a.length - 1 || t.biases.length !== a.length - 1) throw Error("poids invalides");
	let o = 0, s = new y(a, 1);
	for (let e = 0; e < a.length - 1; e++) {
		let n = t.weights[e], r = t.biases[e];
		if (!Array.isArray(n) || !Array.isArray(r) || n.length !== a[e] * a[e + 1] || r.length !== a[e + 1]) throw Error("taille de poids invalide");
		if (o += n.length + r.length, o > 2e6) throw Error("modèle trop gros");
		if (!n.every(C) || !r.every(C)) throw Error("poids non numériques");
		s.W[e] = Float64Array.from(n), s.b[e] = Float64Array.from(r);
	}
	return {
		model: t,
		net: s
	};
}
function w(e, t, n) {
	let r = new Float64Array(t.dims[0]), i = ee(e.features, n, r, 0), a = t.predictRaw(r, [0]);
	if (e.task === "regression") return {
		task: "regression",
		value: a[0] * e.target.std + e.target.mean,
		missing: i
	};
	let o = e.target.classes, s = b(a, 0, o.length), c = s.indexOf(Math.max(...s));
	return {
		task: "classification",
		label: o[c],
		confidence: s[c],
		probabilities: Object.fromEntries(o.map((e, t) => [e, S(s[t])])),
		missing: i
	};
}
// src/addons/predict/train.ts
var T = {
	epochs: [1, 2e3],
	hidden: [1, 128],
	lr: [1e-4, 1],
	testSplit: [.05, .5]
}, E = (e, [t, n], r) => Number.isFinite(e) ? Math.max(t, Math.min(n, e)) : r, de = class {
	constructor(e, t) {
		this.curve = [], this.epoch = 0, this.stopped = !1, this.ds = g(e, t), this.seed = Number.isFinite(t.seed) ? Math.floor(t.seed) : 1;
		let { train: n, test: r } = _(this.ds.n, E(t.testSplit ?? .2, T.testSplit, .2), this.seed);
		this.train = n, this.test = r, this.kind = t.kind === "linear" ? "linear" : "mlp", this.epochs = Math.round(E(t.epochs ?? 150, T.epochs, 150));
		let i = this.ds.target.task === "regression" ? 1 : this.ds.target.classes.length, a = Math.round(E(t.hidden ?? 16, T.hidden, 16));
		this.net = new y(this.kind === "linear" ? [this.ds.dim, i] : [
			this.ds.dim,
			a,
			i
		], this.seed), this.opt = new ie(this.net, {
			task: this.ds.target.task,
			lr: E(t.learningRate ?? .02, T.lr, .02),
			weightDecay: E(t.weightDecay ?? 1e-4, [0, 1], 1e-4),
			batch: n.length <= 2e3 ? n.length : 256,
			seed: this.seed
		});
	}
	get done() {
		return this.stopped || this.epoch >= this.epochs;
	}
	step() {
		let e = this.opt.epoch(this.ds.X, this.ds.y, this.train);
		this.epoch++;
		let t = {
			epoch: this.epoch,
			epochs: this.epochs,
			trainLoss: e,
			testLoss: this.net.loss(this.ds.X, this.ds.y, this.test, this.ds.target.task)
		};
		return this.curve.push(t), t;
	}
	metrics() {
		return x(this.net, this.ds, this.train, this.test);
	}
	importance() {
		return se(this.net, this.ds, this.train, this.test, u(this.seed + 99));
	}
	model(e = this.metrics()) {
		return le(this.net, this.ds, e);
	}
};
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function D(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/predict/train-element.ts
var fe = [
	"auto",
	"regression",
	"classification"
], pe = ["mlp", "linear"], O = {
	target: "",
	features: [],
	task: "auto",
	kind: "mlp",
	hiddenUnits: 16,
	epochs: 150,
	learningRate: .02,
	testSplit: .2,
	seed: 1
}, me = {
	status: "empty",
	error: null,
	rows: 0,
	columns: [],
	target: "",
	task: null,
	epoch: 0,
	epochs: 0,
	progress: 0,
	curve: [],
	metrics: null,
	importance: [],
	confusion: [],
	ignored: [],
	features: [],
	droppedRows: 0,
	model: null,
	settings: { ...O }
}, k = class extends e {
	constructor(...e) {
		super(...e), this.dataProvider = "", this.target = "", this.task = "auto", this.features = "", this.kind = "mlp", this.hiddenUnits = 16, this.epochs = 150, this.learningRate = .02, this.testSplit = .2, this.seed = 1, this.autoTrain = !1, this.control = "", this.params = "", this.modelDataProvider = "", this.outDataProvider = "", this.rows = [], this.columns = [], this.loadError = null, this.trainer = null, this.timer = 0, this.state = { ...me }, this.triggers = /* @__PURE__ */ new Map(), this.unsubs = [], this.fromControl = {}, this.fromParams = {};
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.listen(), this.publish();
	}
	disconnectedCallback() {
		for (let e of this.unsubs) e();
		this.unsubs = [], clearTimeout(this.timer), super.disconnectedCallback();
	}
	updated(e) {
		e.has("dataProvider") || e.has("control") || e.has("params") ? this.listen() : e.has("target") || e.has("task") ? this.refresh() : [
			"features",
			"kind",
			"hiddenUnits",
			"epochs",
			"learningRate",
			"testSplit",
			"seed"
		].some((t) => e.has(t)) && this.settingsChanged();
	}
	trigger(e) {
		let t = this.triggers.get(e);
		return t || this.triggers.set(e, t = new c()), t;
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.triggers.clear(), this.dataProvider && this.unsubs.push(s(this.dataProvider, (e) => this.load(e))), this.control && this.unsubs.push(s(this.control, (e) => {
			if (!e || typeof e != "object") return;
			let t = e, n = A(t), r = !ge(n, this.fromControl);
			this.fromControl = n, r && this.settingsChanged(), "train" in t && this.trigger("train").feed(t.train) && this.start(), "stop" in t && this.trigger("stop").feed(t.stop) && this.stop();
		})), this.params && this.unsubs.push(s(this.params, (e) => {
			let t = A(e);
			ge(t, this.fromParams) || (this.fromParams = t, this.settingsChanged());
		}));
	}
	load(e) {
		clearTimeout(this.timer), this.trainer = null, this.state.status === "training" && (this.state = {
			...this.state,
			status: "ready"
		});
		try {
			let { rows: t, columns: n } = v(e);
			this.rows = t, this.columns = n, this.loadError = null;
		} catch (e) {
			this.rows = [], this.columns = [], this.loadError = e instanceof Error ? e.message : "données illisibles";
		}
		this.refresh(), this.autoTrain && this.rows.length && !this.loadError && this.start();
	}
	settingsChanged() {
		this.state.status !== "training" && this.state.status !== "done" && this.refresh();
	}
	settings() {
		let e = {
			target: this.target,
			task: this.task,
			kind: this.kind,
			hiddenUnits: this.hiddenUnits,
			epochs: this.epochs,
			learningRate: this.learningRate,
			testSplit: this.testSplit,
			seed: this.seed,
			features: _e(this.features),
			...this.fromControl,
			...this.fromParams
		};
		return {
			target: typeof e.target == "string" ? e.target.trim() : "",
			features: Array.isArray(e.features) ? e.features : [],
			task: fe.includes(e.task) ? e.task : "auto",
			kind: e.kind === "linear" ? "linear" : "mlp",
			hiddenUnits: Math.round(j(e.hiddenUnits, T.hidden, O.hiddenUnits)),
			epochs: Math.round(j(e.epochs, T.epochs, O.epochs)),
			learningRate: j(e.learningRate, T.lr, O.learningRate),
			testSplit: j(e.testSplit, T.testSplit, O.testSplit),
			seed: Number.isFinite(Number(e.seed)) ? Math.floor(Number(e.seed)) : O.seed
		};
	}
	targetName(e = this.settings()) {
		return e.target && this.columns.includes(e.target) ? e.target : this.columns[this.columns.length - 1] ?? "";
	}
	refresh() {
		if (this.state.status === "training") return;
		let e = this.settings(), t = this.targetName(e), n = null;
		t && this.rows.length && (n = e.task === "auto" ? h(this.rows, t) : e.task), this.state = {
			...me,
			status: this.loadError ? "error" : this.rows.length ? "ready" : "empty",
			error: this.loadError,
			rows: this.rows.length,
			columns: this.columns,
			target: t,
			task: n,
			settings: e
		}, this.publish();
	}
	start() {
		if (this.state.status === "training") return;
		let e = this.settings();
		if (!this.rows.length) {
			this.fail(this.loadError ?? "aucune donnée", e);
			return;
		}
		try {
			this.trainer = new de(this.rows, {
				target: this.targetName(e),
				task: e.task,
				features: e.features.length ? e.features : void 0,
				kind: e.kind,
				hidden: e.hiddenUnits,
				epochs: e.epochs,
				learningRate: e.learningRate,
				testSplit: e.testSplit,
				seed: e.seed
			});
		} catch (t) {
			this.fail(t instanceof Error ? t.message : "entraînement impossible", e);
			return;
		}
		let t = this.trainer;
		this.state = {
			...me,
			status: "training",
			settings: e,
			rows: this.rows.length,
			columns: this.columns,
			target: t.ds.target.name,
			task: t.ds.target.task,
			epochs: t.epochs,
			ignored: t.ds.ignored,
			features: t.ds.features.map((e) => e.name),
			droppedRows: t.ds.droppedRows
		}, this.publish(), this.tick(t);
	}
	tick(e) {
		this.timer = window.setTimeout(() => {
			if (e !== this.trainer || this.state.status !== "training") return;
			let t = performance.now();
			try {
				for (; !e.done && performance.now() - t < 12;) e.step();
			} catch (e) {
				this.fail(e instanceof Error ? e.message : "entraînement interrompu");
				return;
			}
			this.state = {
				...this.state,
				epoch: e.epoch,
				progress: e.epoch / e.epochs,
				curve: e.curve.map(he)
			}, e.done ? this.finish(e) : (this.publish(), this.tick(e));
		}, 0);
	}
	finish(e) {
		try {
			let t = e.metrics(), n = e.model(t), r = e.ds.target.classes;
			this.state = {
				...this.state,
				status: "done",
				progress: 1,
				metrics: t,
				importance: e.importance(),
				model: n,
				confusion: t.task === "classification" && r ? t.confusion.flatMap((e, t) => e.map((e, n) => ({
					reel: r[t],
					predit: r[n],
					n: e
				}))) : []
			}, this.modelDataProvider && i(this.modelDataProvider, n);
		} catch (e) {
			this.fail(e instanceof Error ? e.message : "évaluation impossible");
			return;
		}
		this.publish();
	}
	stop(e = !0) {
		clearTimeout(this.timer);
		let t = this.trainer;
		e && t && this.state.status === "training" && (t.stopped = !0, t.epoch > 0 ? this.finish(t) : this.refresh());
	}
	fail(e, t) {
		clearTimeout(this.timer), this.state = {
			...this.state,
			status: "error",
			error: e,
			...t ? { settings: t } : {}
		}, this.publish();
	}
	getState() {
		return this.state;
	}
	publish() {
		this.outDataProvider && i(this.outDataProvider, this.state), this.dispatchEvent(new CustomEvent("train-state", {
			detail: this.state,
			bubbles: !0,
			composed: !0
		}));
	}
};
D([n({
	type: String,
	attribute: "data-provider"
})], k.prototype, "dataProvider", void 0), D([n({ type: String })], k.prototype, "target", void 0), D([n({ type: String })], k.prototype, "task", void 0), D([n({ type: String })], k.prototype, "features", void 0), D([n({ type: String })], k.prototype, "kind", void 0), D([n({
	type: Number,
	attribute: "hidden-units"
})], k.prototype, "hiddenUnits", void 0), D([n({ type: Number })], k.prototype, "epochs", void 0), D([n({
	type: Number,
	attribute: "learning-rate"
})], k.prototype, "learningRate", void 0), D([n({
	type: Number,
	attribute: "test-split"
})], k.prototype, "testSplit", void 0), D([n({ type: Number })], k.prototype, "seed", void 0), D([n({
	type: Boolean,
	attribute: "auto-train"
})], k.prototype, "autoTrain", void 0), D([n({ type: String })], k.prototype, "control", void 0), D([n({ type: String })], k.prototype, "params", void 0), D([n({
	type: String,
	attribute: "model-data-provider"
})], k.prototype, "modelDataProvider", void 0), D([n({
	type: String,
	attribute: "out-data-provider"
})], k.prototype, "outDataProvider", void 0), k = D([t("sonic-train")], k);
var he = (e) => ({
	epoch: e.epoch,
	train: e.trainLoss,
	test: e.testLoss
});
function A(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {};
	typeof t.target == "string" && (n.target = t.target.trim());
	let r = t.features;
	typeof r == "string" ? n.features = _e(r) : Array.isArray(r) && (n.features = r.filter((e) => typeof e == "string" || typeof e == "number").map((e) => String(e).trim()).filter(Boolean)), fe.includes(t.task) && (n.task = t.task), pe.includes(t.kind) && (n.kind = t.kind);
	let i = (e, r, i, a) => {
		let o = l(t[e] ?? t[r], i[0], i[1]);
		o !== void 0 && (n[e] = a ? Math.round(o) : o);
	};
	return i("hiddenUnits", "hidden-units", T.hidden, !0), i("epochs", "epochs", T.epochs, !0), i("learningRate", "learning-rate", T.lr, !1), i("testSplit", "test-split", T.testSplit, !1), i("seed", "seed", [-2147483648, 2147483647], !0), n;
}
function ge(e, t) {
	return JSON.stringify(e) === JSON.stringify(t);
}
var _e = (e) => e ? e.split(",").map((e) => e.trim()).filter(Boolean) : [], j = (e, [t, n], r) => {
	let i = Number(e);
	return Number.isFinite(i) ? Math.min(n, Math.max(t, i)) : r;
}, ve = 5e3, ye = {
	status: "empty",
	error: null,
	task: null,
	target: "",
	inputs: [],
	metrics: null,
	prediction: null,
	predictions: []
}, M = class extends e {
	constructor(...e) {
		super(...e), this.modelFrom = "", this.inputFrom = "", this.outDataProvider = "", this.model = null, this.net = null, this.input = void 0, this.loadError = null, this.state = { ...ye }, this.unsubs = [];
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.listen(), this.compute();
	}
	disconnectedCallback() {
		for (let e of this.unsubs) e();
		this.unsubs = [], super.disconnectedCallback();
	}
	updated(e) {
		(e.has("modelFrom") || e.has("inputFrom")) && this.listen();
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.modelFrom && this.unsubs.push(s(this.modelFrom, (e) => {
			if (this.model = null, this.net = null, this.loadError = null, e && typeof e == "object") try {
				({model: this.model, net: this.net} = ue(e));
			} catch (e) {
				this.loadError = e instanceof Error ? e.message : "modèle invalide";
			}
			this.compute();
		})), this.inputFrom && this.unsubs.push(s(this.inputFrom, (e) => {
			this.input = e, this.compute();
		}));
	}
	compute() {
		let e = this.model, t = this.net;
		if (!e || !t) this.state = {
			...ye,
			status: this.loadError ? "error" : "empty",
			error: this.loadError
		};
		else {
			let n = null, r = [], i = null, a = this.input;
			try {
				Array.isArray(a) ? (a.length > 5e3 && (i = `plus de ${ve} lignes : seules les premières sont prédites`), r = a.slice(0, ve).filter((e) => e && typeof e == "object").map((n) => w(e, t, n))) : a && typeof a == "object" && (n = w(e, t, a));
			} catch (e) {
				i = e instanceof Error ? e.message : "prédiction impossible";
			}
			this.state = {
				status: "ready",
				error: i,
				task: e.task,
				target: e.target.name,
				metrics: e.metrics,
				prediction: n,
				predictions: r,
				inputs: e.features.map((e) => e.kind === "num" ? {
					name: e.name,
					kind: "num"
				} : {
					name: e.name,
					kind: "cat",
					values: e.values
				})
			};
		}
		this.outDataProvider && i(this.outDataProvider, this.state), this.dispatchEvent(new CustomEvent("predict-state", {
			detail: this.state,
			bubbles: !0,
			composed: !0
		}));
	}
	getState() {
		return this.state;
	}
};
D([n({
	type: String,
	attribute: "model-from"
})], M.prototype, "modelFrom", void 0), D([n({
	type: String,
	attribute: "input-from"
})], M.prototype, "inputFrom", void 0), D([n({
	type: String,
	attribute: "out-data-provider"
})], M.prototype, "outDataProvider", void 0), M = D([t("sonic-predict")], M);
// src/shared/live-params.ts
function be(e, t) {
	if (t == null) return;
	if (e.kind === "number") {
		if (typeof t == "boolean") return;
		let n = l(t, e.min, e.max);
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
function N(e, t) {
	let n = t && typeof t == "object" && !Array.isArray(t) ? t : {}, r = {};
	for (let [t, i] of Object.entries(e)) {
		if (!Object.prototype.hasOwnProperty.call(n, t)) continue;
		let e = be(i, n[t]);
		e !== void 0 && (r[t] = e);
	}
	return r;
}
var xe = class {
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
function Se(e, t) {
	let n = e;
	return [...t.keys()].map(String).filter((e) => t.get(e) !== n[e]);
}
function Ce(e, t) {
	let n = e, r = {};
	for (let e of Object.keys(t)) r[e] = n[e];
	return r;
}
function we(e) {
	if (typeof e == "boolean") return e;
	if (e === 1 || e === "true" || e === "1") return !0;
	if (e === 0 || e === "false" || e === "0") return !1;
}
// src/addons/predict/neural-core.ts
var Te = "sonic-neural/1", P = {
	fields: 64,
	examples: 5e3,
	hidden: [1, 64],
	layers: [1, 3],
	epochs: [1, 5e3],
	lr: [1e-4, .2]
};
function F(e) {
	if (typeof e == "boolean") return +!!e;
	if (typeof e == "number") return Number.isFinite(e) ? e : NaN;
	if (typeof e != "string" || !e.trim()) return NaN;
	let t = Number(e);
	return Number.isFinite(t) ? t : NaN;
}
var I = (e, t) => e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, t) ? e[t] : void 0;
function L(e, t) {
	let n = I(e, t);
	return n === void 0 ? t.split(".").reduce(I, e) : n;
}
function Ee(e, t) {
	let n = (e) => !!e && typeof e == "object", r = (e) => Array.isArray(e) ? e.slice() : n(e) ? { ...e } : {}, i = r(Array.isArray(e) ? {} : e);
	for (let [e, n] of Object.entries(t)) {
		let t = e.split(".");
		if (!R(e)) continue;
		let a = i;
		for (let e of t.slice(0, -1)) a = a[e] = r(I(a, e));
		a[t[t.length - 1]] = n;
	}
	return i;
}
var De = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]), R = (e) => e.length > 0 && e.length <= 120 && !e.split(".").some((e) => !e || De.has(e));
function z(e) {
	return [...new Set(e.split(",").map((e) => e.trim()).filter(R))].slice(0, P.fields);
}
function B(e) {
	return !e || typeof e != "object" || Array.isArray(e) ? [] : Object.entries(e).filter(([e, t]) => R(e) && !Number.isNaN(F(t))).map(([e]) => e).slice(0, P.fields);
}
function V(e, t) {
	let n = {};
	for (let r of t) {
		let t = F(L(e, r));
		if (Number.isNaN(t)) return null;
		n[r] = t;
	}
	return n;
}
function Oe(e, t, n) {
	let r = [];
	for (let i of e) {
		if (r.length >= P.examples) break;
		let e = !!I(i, "input") && typeof I(i, "input") == "object", a = e ? I(i, "input") : i, o = e ? I(i, "output") : i, s = V(a, t.length ? t : e ? B(a) : []), c = V(o, n.length ? n : e ? B(o) : []);
		s && c && Object.keys(s).length && Object.keys(c).length && r.push({
			input: s,
			output: c
		});
	}
	return r;
}
function ke(e, t) {
	return e.map((e) => {
		let n = Infinity, r = -Infinity;
		for (let i of t) n = Math.min(n, i[e]), r = Math.max(r, i[e]);
		return {
			name: e,
			min: n,
			max: r
		};
	});
}
var H = (e, t) => e.max > e.min ? 2 * (t - e.min) / (e.max - e.min) - 1 : 0, Ae = (e, t) => e.min + (t + 1) / 2 * (e.max - e.min), U = class {
	constructor(e, t, n) {
		this.net = e, this.inputs = t, this.outputs = n;
	}
	run(e, t = 0) {
		let n = Float64Array.from(this.inputs, (t) => H(t, e[t.name])), r = this.net.predictRaw(n, [0]), i = 1 + 2 * t;
		return Object.fromEntries(this.outputs.map((e, t) => [e.name, Ae(e, Math.min(i, Math.max(-i, r[t])))]));
	}
	get size() {
		return this.net.dims.slice(1).reduce((e, t, n) => e + t * (this.net.dims[n] + 1), 0);
	}
	toModel() {
		let e = (e) => Number(e.toPrecision(7));
		return {
			format: Te,
			activation: this.net.activation,
			inputs: this.inputs,
			outputs: this.outputs,
			dims: this.net.dims.slice(),
			weights: this.net.W.map((t) => Array.from(t, e)),
			biases: this.net.b.map((t) => Array.from(t, e))
		};
	}
	toOnnx(e = 0, t = "Réseau") {
		let { net: n, inputs: r, outputs: i } = this, a = n.W.length - 1, o = (e) => e.map((e) => e.name).join(", "), s = (e) => e.max > e.min, c = [{
			op: "Mul",
			inputs: ["x", "in_scale"],
			outputs: ["x1"]
		}, {
			op: "Add",
			inputs: ["x1", "in_offset"],
			outputs: ["a"]
		}], l = [{
			name: "in_scale",
			shape: [r.length],
			data: r.map((e) => s(e) ? 2 / (e.max - e.min) : 0)
		}, {
			name: "in_offset",
			shape: [r.length],
			data: r.map((e) => s(e) ? -1 - 2 * e.min / (e.max - e.min) : 0)
		}], u = "a";
		return n.W.forEach((e, t) => {
			l.push({
				name: `w${t}`,
				shape: [n.dims[t], n.dims[t + 1]],
				data: Array.from(e)
			}, {
				name: `b${t}`,
				shape: [n.dims[t + 1]],
				data: Array.from(n.b[t])
			}), c.push({
				op: "Gemm",
				inputs: [
					u,
					`w${t}`,
					`b${t}`
				],
				outputs: [`z${t}`]
			}), u = `z${t}`, t < a && (c.push({
				op: n.activation === "tanh" ? "Tanh" : "Relu",
				inputs: [u],
				outputs: [`a${t}`]
			}), u = `a${t}`);
		}), l.push({
			name: "low",
			shape: [],
			data: [-1 - 2 * e]
		}, {
			name: "high",
			shape: [],
			data: [1 + 2 * e]
		}, {
			name: "out_scale",
			shape: [i.length],
			data: i.map((e) => (e.max - e.min) / 2)
		}, {
			name: "out_offset",
			shape: [i.length],
			data: i.map((e) => (e.max + e.min) / 2)
		}), c.push({
			op: "Clip",
			inputs: [
				u,
				"low",
				"high"
			],
			outputs: ["y1"]
		}, {
			op: "Mul",
			inputs: ["y1", "out_scale"],
			outputs: ["y2"]
		}, {
			op: "Add",
			inputs: ["y2", "out_offset"],
			outputs: ["y"]
		}), {
			name: "sonic_neural",
			doc: `${t}. Entrées x : ${o(r)}. Sorties y : ${o(i)}.`,
			inputs: [{
				name: "x",
				shape: ["N", r.length]
			}],
			outputs: [{
				name: "y",
				shape: ["N", i.length]
			}],
			tensors: l,
			nodes: c
		};
	}
};
function W(e) {
	let t = e;
	if (!t || typeof t != "object" || t.format !== "sonic-neural/1") throw Error("format de modèle inconnu");
	if (t.activation !== "tanh" && t.activation !== "relu") throw Error("activation inconnue");
	let n = (e) => typeof e == "number" && Number.isFinite(e), r = (e) => Array.isArray(e) && e.length > 0 && e.length <= P.fields && e.every((e) => e && typeof e.name == "string" && R(e.name) && n(e.min) && n(e.max) && e.max >= e.min);
	if (!r(t.inputs) || !r(t.outputs)) throw Error("champs du modèle invalides");
	let i = t.dims;
	if (!Array.isArray(i) || i.length < 2 || i.length > P.layers[1] + 2 || i.some((e) => !Number.isInteger(e) || e < 1 || e > P.fields)) throw Error("architecture invalide");
	if (i[0] !== t.inputs.length || i[i.length - 1] !== t.outputs.length) throw Error("architecture incohérente avec les champs");
	if (!Array.isArray(t.weights) || !Array.isArray(t.biases) || t.weights.length !== i.length - 1 || t.biases.length !== i.length - 1) throw Error("poids invalides");
	let a = new y(i.slice(), 1, t.activation);
	for (let e = 0; e < i.length - 1; e++) {
		let r = t.weights[e], o = t.biases[e];
		if (!Array.isArray(r) || !Array.isArray(o) || r.length !== i[e] * i[e + 1] || o.length !== i[e + 1] || !r.every(n) || !o.every(n)) throw Error("poids invalides");
		a.W[e] = Float64Array.from(r), a.b[e] = Float64Array.from(o);
	}
	let o = (e) => ({
		name: e.name,
		min: e.min,
		max: e.max
	});
	return new U(a, t.inputs.map(o), t.outputs.map(o));
}
var je = 16, Me = 2e-5, Ne = class {
	constructor(e, t, n, r, i) {
		if (this.settings = r, this.epoch = 0, this.loss = NaN, this.curve = [], !t.length) throw Error("aucune entrée : renseigner inputs");
		if (!n.length) throw Error("aucune sortie : renseigner outputs");
		let a = e.filter((e) => V(e.input, t) && V(e.output, n));
		if (!a.length) throw Error("aucun exemple pour ces champs");
		let o = ke(t, a.map((e) => e.input)), s = ke(n, a.map((e) => e.output)), c = [
			t.length,
			...Array(r.layers).fill(r.hiddenUnits),
			n.length
		], l = new y(c, r.seed, r.activation);
		i && i.net.activation === l.activation && i.net.dims.join() === c.join() && (l.W = i.net.W.map((e) => e.slice()), l.b = i.net.b.map((e) => e.slice())), this.neural = new U(l, o, s), this.X = Float64Array.from(a.flatMap((e) => o.map((t) => H(t, e.input[t.name])))), this.Y = Float64Array.from(a.flatMap((e) => s.map((t) => H(t, e.output[t.name]))));
		let u = Math.max(1, Math.ceil(64 / a.length)), d = a.map((e, t) => t);
		this.order = a.length >= 64 ? d : Array.from({ length: u }, () => d).flat(), this.adam = new ie(l, {
			task: "regression",
			lr: r.learningRate,
			weightDecay: 1e-5,
			batch: je,
			seed: r.seed
		});
	}
	get done() {
		return this.epoch >= this.settings.epochs || this.loss < Me;
	}
	step() {
		if (this.loss = this.adam.epoch(this.X, this.Y, this.order), !Number.isFinite(this.loss)) throw Error("apprentissage instable : baisser learning-rate");
		if (this.epoch++, this.curve.push({
			epoch: this.epoch,
			loss: this.loss
		}), this.curve.length > 200) for (let e = this.curve.length - 2; e > 0; e -= 2) this.curve.splice(e, 1);
	}
	precision() {
		let e = this.X.length / this.neural.inputs.length, t = this.neural.net.predictRaw(this.X, Array.from({ length: e }, (e, t) => t)), n = 0;
		for (let e = 0; e < t.length; e++) n += Math.abs(Math.min(1, Math.max(-1, t[e])) - this.Y[e]) / 2;
		return 1 - n / t.length;
	}
}, Pe = "sonic-neural", G = {
	hiddenUnits: {
		kind: "number",
		min: P.hidden[0],
		max: P.hidden[1],
		int: !0
	},
	layers: {
		kind: "number",
		min: P.layers[0],
		max: P.layers[1],
		int: !0
	},
	activation: {
		kind: "enum",
		values: ["tanh", "relu"]
	},
	learningRate: {
		kind: "number",
		min: P.lr[0],
		max: P.lr[1]
	},
	epochs: {
		kind: "number",
		min: P.epochs[0],
		max: P.epochs[1],
		int: !0
	},
	seed: {
		kind: "number",
		min: -2147483648,
		max: 2147483647,
		int: !0
	},
	smoothMs: {
		kind: "number",
		min: 0,
		max: 5e3
	},
	margin: {
		kind: "number",
		min: 0,
		max: 1
	},
	sampleMs: {
		kind: "number",
		min: 10,
		max: 1e4
	}
}, Fe = [
	"inputFrom",
	"inputs",
	"when",
	"targetFrom",
	"outputs",
	"examples",
	"model",
	"control",
	"params",
	"outDataProvider"
], Ie = [
	"clear",
	"undo",
	"record",
	"reset",
	"train",
	"stop",
	"export"
], K = class extends e {
	constructor(...e) {
		super(...e), this.inputFrom = "", this.inputs = "", this.when = "", this.targetFrom = "", this.outputs = "", this.outDataProvider = "", this.stateProvider = "", this.examples = "", this.model = "", this.exportProvider = "", this.control = "", this.params = "", this.storage = "", this.autoTrain = !1, this.hiddenUnits = 16, this.layers = 1, this.activation = "tanh", this.learningRate = .02, this.epochs = 400, this.seed = 1, this.smoothMs = 0, this.margin = 0, this.sampleMs = 100, this.list = [], this.neural = null, this.trainer = null, this.error = null, this.stale = !1, this.playing = !0, this.recording = !1, this.stats = {
			epoch: 0,
			loss: null,
			precision: null,
			curve: []
		}, this.inputValue = void 0, this.absolute = {}, this.targetValue = void 0, this.goal = null, this.current = null, this.unsubs = [], this.triggers = /* @__PURE__ */ new Map(), this.overlay = new xe(this), this.fromControl = {}, this.fromParams = {}, this.sent = {}, this.exports = 0, this.trainTimer = 0, this.slideTimer = 0, this.recordTimer = 0, this.stateTimer = 0, this.lastState = -Infinity, this.lastSlide = 0, this.pending = !1, this.writing = !1, this.starting = !1, this.seen = {
			shape: "",
			rate: ""
		};
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.hasUpdated && this.start();
	}
	disconnectedCallback() {
		this.unlisten(), this.trainer && (this.stale = !0), this.halt();
		for (let e of [
			this.slideTimer,
			this.recordTimer,
			this.stateTimer
		]) clearTimeout(e);
		this.slideTimer = this.recordTimer = this.stateTimer = 0, this.recording = !1, super.disconnectedCallback();
	}
	willUpdate(e) {
		super.willUpdate(e), this.overlay.guard(e);
	}
	firstUpdated() {
		this.starting = !0, this.start();
	}
	updated(e) {
		if (!this.isConnected || this.starting) {
			this.starting = !1;
			return;
		}
		let t = Se(this, e);
		t.includes("storage") && this.loadStored(), t.some((e) => Fe.includes(e)) && this.listen(), this.settingsChanged(), (t.includes("margin") || t.includes("smoothMs")) && this.schedule(), this.publish();
	}
	start() {
		let e = this.loadStored();
		if (e) for (let e of ["examples", "model"]) this[e].trim() && (this.sent[e] = JSON.stringify(a(r(this[e].trim()).get())));
		this.listen(), this.seen = this.settingKeys(), this.list.length && this.examples.trim() && (e || !this.sent.examples) && (this.sent.examples = JSON.stringify(this.list), i(this.examples.trim(), a(this.list))), this.changedModel(), !this.neural && !this.trainer && this.maybeTrain(), this.publish(!0);
	}
	settingKeys() {
		return {
			shape: [
				this.hiddenUnits,
				this.layers,
				this.activation,
				this.seed
			].join(),
			rate: [this.epochs, this.learningRate].join()
		};
	}
	settingsChanged() {
		let e = this.seen, t = this.seen = this.settingKeys();
		e.shape === t.shape ? e.rate !== t.rate && this.maybeTrain() : this.reshape();
	}
	getState() {
		return this.buildState();
	}
	record() {
		let e = this.names(), t = this.present() ? V(this.source(), e.inputs) : null, n = V(this.targetValue, e.outputs), r = this.targetFrom.trim() ? !e.inputs.length || !t ? "exemple non retenu : entrée absente ou non numérique" : !e.outputs.length || !n ? "exemple non retenu : sortie voulue absente ou non numérique" : this.list.length >= P.examples ? `pas plus de ${P.examples} exemples` : null : "target-from manquant : où lire les sorties voulues ?";
		return r ? (this.error = r, this.publish(), !1) : (this.error = null, this.setExamples([...this.list, {
			input: t,
			output: n
		}]), !0);
	}
	undo() {
		this.list.length && this.setExamples(this.list.slice(0, -1));
	}
	clear() {
		this.error = null, this.forget(), this.setExamples([]);
	}
	reset() {
		this.error = null, this.forget(), this.changedModel(), this.maybeTrain(), this.publish();
	}
	train() {
		this.halt();
		let e = this.names();
		try {
			this.trainer = new Ne(this.list, e.inputs, e.outputs, {
				hiddenUnits: this.hiddenUnits,
				layers: this.layers,
				activation: this.activation,
				learningRate: this.learningRate,
				epochs: this.epochs,
				seed: this.seed
			}, this.neural);
		} catch (e) {
			this.fail(e);
			return;
		}
		this.error = null, this.stale = !1, this.stats = {
			epoch: 0,
			loss: null,
			precision: null,
			curve: []
		}, this.publish(!0), this.tick(this.trainer);
	}
	stop() {
		this.trainer && this.finish(this.trainer);
	}
	predict(e) {
		return this.neural?.run(e, this.margin) ?? null;
	}
	exportOnnx() {
		return this.neural ? (this.exports++, this.error = null, this.exportProvider.trim() && i(this.exportProvider.trim(), {
			name: "reseau",
			onnx: this.neural.toOnnx(this.margin, `sonic-neural, export ${this.exports}`)
		}), this.publish(), !0) : (this.error = "rien à exporter : aucun modèle appris", this.publish(), !1);
	}
	unlisten() {
		for (let e of this.unsubs) e();
		this.unsubs = [];
	}
	on(e, t) {
		e.trim() && this.unsubs.push(s(e.trim(), t));
	}
	listen() {
		if (this.unlisten(), this.triggers.clear(), this.inputValue = this.targetValue = void 0, this.absolute = {}, this.goal = this.current = null, this.on(this.params, (e) => {
			this.fromParams = N(G, e), this.applySettings();
		}), this.params.trim() || (this.fromParams = {}), this.control.trim() || (this.fromControl = {}), this.on(this.control, (e) => this.onControl(e)), this.applySettings(), this.on(this.targetFrom, (e) => {
			this.targetValue = e;
		}), this.inputFrom.trim()) this.on(this.inputFrom, (e) => {
			this.inputValue = e, this.schedule();
		});
		else for (let e of /* @__PURE__ */ new Set([...z(this.inputs), ...z(this.when)])) this.on(e, (t) => {
			this.absolute[e] = t, this.schedule();
		});
		this.on(this.examples, (e) => this.onExamples(e)), this.on(this.model, (e) => this.onModel(e));
	}
	onControl(e) {
		if (!e || typeof e != "object") return;
		let t = e;
		this.fromControl = N(G, t), this.applySettings();
		let n = we(t.play), r = we(t.recording);
		n !== void 0 && n !== this.playing && (this.playing = n, this.current = null, this.schedule(), this.publish()), r !== void 0 && r !== this.recording && (this.recording = r, clearTimeout(this.recordTimer), r ? this.recordLoop() : this.publish());
		for (let e of Ie) {
			if (!(e in t)) continue;
			let n = this.triggers.get(e);
			n || this.triggers.set(e, n = new c()), n.feed(t[e]) && (e === "export" ? this.exportOnnx() : this[e]());
		}
	}
	recordLoop() {
		this.recording && (this.present() && this.record(), this.recordTimer = window.setTimeout(() => this.recordLoop(), Math.max(10, this.sampleMs || 100)));
	}
	onExamples(e) {
		if (this.sent.examples === JSON.stringify(e) || !(typeof e == "string" || Array.isArray(e))) return;
		let t;
		try {
			let { rows: n } = v(e);
			if (t = Oe(n, z(this.inputs), z(this.outputs)), n.length && !t.length) throw Error("aucun exemple utilisable : champs inputs / outputs introuvables");
		} catch (e) {
			this.fail(e);
			return;
		}
		this.sent.examples = JSON.stringify(e), this.error = null, JSON.stringify(t) !== JSON.stringify(this.list) && this.setExamples(t, !1);
	}
	onModel(e) {
		if (e && typeof e == "object" && "format" in e && this.sent.model !== JSON.stringify(e)) {
			try {
				this.neural = W(e);
			} catch (e) {
				this.fail(e);
				return;
			}
			this.sent.model = JSON.stringify(e), this.halt(), this.error = null, this.stale = !1, this.stats = {
				epoch: 0,
				loss: null,
				precision: null,
				curve: []
			}, this.save(), this.schedule(), this.publish();
		}
	}
	applySettings() {
		this.overlay.set({
			...this.fromControl,
			...this.fromParams
		});
	}
	names() {
		let e = this.list[0], t = z(this.inputs), n = z(this.outputs);
		return {
			inputs: t.length ? t : e ? Object.keys(e.input) : B(this.inputValue),
			outputs: n.length ? n : e ? Object.keys(e.output) : B(this.targetValue)
		};
	}
	setExamples(e, t = !0) {
		this.list = e, this.stale = !0, e.length || this.forget(), t && this.examples.trim() && (this.sent.examples = JSON.stringify(e), i(this.examples.trim(), a(e))), this.changedModel(), this.maybeTrain(), this.publish();
	}
	forget() {
		this.halt(), this.neural = null, this.goal = this.current = null, this.stats = {
			epoch: 0,
			loss: null,
			precision: null,
			curve: []
		};
	}
	reshape() {
		this.list.length && (this.stale = !0, this.autoTrain && (this.forget(), this.train()));
	}
	maybeTrain() {
		this.autoTrain && this.list.length && this.train();
	}
	tick(e) {
		this.trainTimer = window.setTimeout(() => {
			if (e !== this.trainer) return;
			let t = performance.now();
			try {
				do
					e.step();
				while (!e.done && performance.now() - t < 8);
			} catch (e) {
				this.halt(), this.fail(e);
				return;
			}
			this.neural = e.neural, this.stats = {
				epoch: e.epoch,
				loss: e.loss,
				precision: e.precision(),
				curve: e.curve.slice()
			}, this.schedule(), e.done ? this.finish(e) : (this.publish(), this.tick(e));
		}, 0);
	}
	finish(e) {
		this.halt(), e.epoch ? this.neural = e.neural : this.stale = !0, this.changedModel(), this.schedule(), this.publish(!0);
	}
	halt() {
		clearTimeout(this.trainTimer), this.trainer = null;
	}
	changedModel() {
		let e = this.model.trim();
		if (e && !this.trainer) {
			let t = this.neural?.toModel() ?? null, n = JSON.stringify(t);
			n !== (this.sent.model ?? "null") && (this.sent.model = n, i(e, t));
		}
		this.save();
	}
	fail(e) {
		this.error = e instanceof Error ? e.message : "erreur inattendue", this.publish();
	}
	source() {
		return this.inputFrom.trim() ? this.inputValue : this.absolute;
	}
	present() {
		let e = this.when.trim();
		if (!e) return !0;
		let t = L(this.source(), e);
		return typeof t == "string" ? t !== "" && t !== "0" && t !== "false" : typeof t == "number" ? t !== 0 && !Number.isNaN(t) : t === !0;
	}
	schedule() {
		this.pending || this.writing || (this.pending = !0, queueMicrotask(() => {
			this.pending = !1, this.isConnected && this.compute();
		}));
	}
	compute() {
		let e = this.neural, t = e && this.present() ? V(this.source(), e.inputs.map((e) => e.name)) : null;
		e && t && (this.goal = e.run(t, this.margin), this.playing && this.slide()), this.publish();
	}
	slide() {
		let e = this.goal;
		if (!e) return;
		if (!(this.smoothMs > 0)) {
			clearTimeout(this.slideTimer), this.slideTimer = 0, this.current = e, this.write();
			return;
		}
		if (this.slideTimer) return;
		if (!this.current) {
			let t = this.outDataProvider.trim() ? a(r(this.outDataProvider.trim()).get()) : null;
			this.current = Object.fromEntries(Object.entries(e).map(([e, n]) => {
				let r = F(L(t, e));
				return [e, Number.isNaN(r) ? n : r];
			}));
		}
		this.lastSlide = performance.now();
		let t = () => {
			this.slideTimer = 0;
			let e = this.goal, n = this.current;
			if (!e || !n || !this.playing) return;
			let r = performance.now(), i = 1 - Math.exp(-3 * (r - this.lastSlide) / Math.max(1, this.smoothMs));
			this.lastSlide = r;
			let a = !1, o = {};
			for (let t of this.neural?.outputs ?? []) {
				let r = e[t.name], s = n[t.name] ?? r, c = Math.abs(r - s) <= Math.max(1e-9, (t.max - t.min) * .001);
				o[t.name] = c ? r : s + (r - s) * i, c || (a = !0);
			}
			this.current = o, this.write(), this.publish(), a && (this.slideTimer = window.setTimeout(t, 16));
		};
		this.slideTimer = window.setTimeout(t, 16);
	}
	write() {
		let e = this.outDataProvider.trim();
		if (!e || !this.current) return;
		let t = a(r(e).get()), n = Ee(t, this.current);
		if (JSON.stringify(n) !== JSON.stringify(t)) {
			this.writing = !0;
			try {
				i(e, n);
			} finally {
				this.writing = !1;
			}
		}
		this.dispatchEvent(new CustomEvent("neural-output", {
			detail: { ...this.current },
			bubbles: !0,
			composed: !0
		}));
	}
	buildState() {
		let e = this.names(), t = this.source(), n = this.present(), r = this.neural, i = (e) => {
			let t = F(e);
			return Number.isNaN(t) ? null : t;
		}, a = (r?.inputs ?? e.inputs.map((e) => ({
			name: e,
			min: 0,
			max: 0
		}))).map((e) => ({
			...e,
			value: i(L(t, e.name)),
			active: +(e.max > e.min)
		})), o = this.epochs;
		return {
			status: this.error ? "error" : this.trainer ? "training" : r ? "done" : this.list.length ? "ready" : "empty",
			error: this.error,
			count: this.list.length,
			stale: this.stale && this.list.length ? 1 : 0,
			present: n && a.length > 0 && a.every((e) => e.value !== null) ? 1 : 0,
			playing: +!!this.playing,
			recording: +!!this.recording,
			epoch: this.stats.epoch,
			epochs: o,
			progress: this.trainer ? this.stats.epoch / o : +!!r,
			loss: this.stats.loss,
			precision: this.stats.precision,
			curve: this.stats.curve,
			inputs: a,
			outputs: (r?.outputs ?? e.outputs.map((e) => ({
				name: e,
				min: 0,
				max: 0
			}))).map((e) => ({
				...e,
				value: this.current?.[e.name] ?? null
			})),
			size: r?.size ?? 0,
			settings: Ce(this, G)
		};
	}
	publish(e = !1) {
		if (!this.isConnected) return;
		let t = this.lastState + 100 - performance.now();
		if (!e && t > 0) {
			this.stateTimer ||= window.setTimeout(() => {
				this.stateTimer = 0, this.publish(!0);
			}, t);
			return;
		}
		clearTimeout(this.stateTimer), this.stateTimer = 0, this.lastState = performance.now();
		let n = this.buildState(), r = JSON.stringify(n);
		r !== this.sent.state && (this.sent.state = r, this.stateProvider.trim() && i(this.stateProvider.trim(), n), this.dispatchEvent(new CustomEvent("neural-state", {
			detail: n,
			bubbles: !0,
			composed: !0
		})));
	}
	storageKey() {
		let e = this.storage.trim();
		return e ? `concorde-neural:${e}` : null;
	}
	loadStored() {
		let e = this.storageKey();
		if (!e) return !1;
		try {
			let t = JSON.parse(localStorage.getItem(e) ?? "null");
			return t ? (Array.isArray(t.examples) && (this.list = Oe(t.examples, z(this.inputs), z(this.outputs))), t.model ? this.neural = W(t.model) : this.stale = this.list.length > 0, this.list.length > 0 || !!this.neural) : !1;
		} catch {
			return !1;
		}
	}
	save() {
		let e = this.storageKey();
		if (e) try {
			!this.list.length && !this.neural ? localStorage.removeItem(e) : localStorage.setItem(e, JSON.stringify({
				examples: this.list,
				model: this.neural?.toModel() ?? null
			}));
		} catch {}
	}
	render() {
		return null;
	}
};
D([n({
	type: String,
	attribute: "input-from"
})], K.prototype, "inputFrom", void 0), D([n({ type: String })], K.prototype, "inputs", void 0), D([n({ type: String })], K.prototype, "when", void 0), D([n({
	type: String,
	attribute: "target-from"
})], K.prototype, "targetFrom", void 0), D([n({ type: String })], K.prototype, "outputs", void 0), D([n({
	type: String,
	attribute: "out-data-provider"
})], K.prototype, "outDataProvider", void 0), D([n({
	type: String,
	attribute: "state-provider"
})], K.prototype, "stateProvider", void 0), D([n({ type: String })], K.prototype, "examples", void 0), D([n({ type: String })], K.prototype, "model", void 0), D([n({
	type: String,
	attribute: "export-provider"
})], K.prototype, "exportProvider", void 0), D([n({ type: String })], K.prototype, "control", void 0), D([n({ type: String })], K.prototype, "params", void 0), D([n({ type: String })], K.prototype, "storage", void 0), D([n({
	type: Boolean,
	attribute: "auto-train"
})], K.prototype, "autoTrain", void 0), D([n({
	type: Number,
	attribute: "hidden-units"
})], K.prototype, "hiddenUnits", void 0), D([n({ type: Number })], K.prototype, "layers", void 0), D([n({ type: String })], K.prototype, "activation", void 0), D([n({
	type: Number,
	attribute: "learning-rate"
})], K.prototype, "learningRate", void 0), D([n({ type: Number })], K.prototype, "epochs", void 0), D([n({ type: Number })], K.prototype, "seed", void 0), D([n({
	type: Number,
	attribute: "smooth-ms"
})], K.prototype, "smoothMs", void 0), D([n({ type: Number })], K.prototype, "margin", void 0), D([n({
	type: Number,
	attribute: "sample-ms"
})], K.prototype, "sampleMs", void 0), K = D([t(Pe)], K);
// src/shared/rng.ts
function q(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t ^= t >>> 16, t = Math.imul(t, 2246822507), t ^= t >>> 13, t = Math.imul(t, 3266489909), t ^= t >>> 16, t >>> 0;
}
var Le = class e {
	constructor(e = 1) {
		this.key = String(e);
		let t = q(this.key);
		this.s0 = t, this.s1 = q(this.key + "/a"), this.s2 = q(this.key + "/b"), this.s3 = 1;
		for (let e = 0; e < 12; e++) this.next();
	}
	fork(t) {
		return new e(`${this.key}/${t}`);
	}
	next() {
		let e = (this.s0 + this.s1 | 0) + this.s3 | 0;
		return this.s3 = this.s3 + 1 | 0, this.s0 = this.s1 ^ this.s1 >>> 9, this.s1 = this.s2 + (this.s2 << 3) | 0, this.s2 = this.s2 << 21 | this.s2 >>> 11, this.s2 = this.s2 + e | 0, (e >>> 0) / 4294967296;
	}
	range(e, t) {
		return e + (t - e) * this.next();
	}
	int(e, t) {
		return Math.floor(this.range(e, t + 1));
	}
	chance(e) {
		return this.next() < e;
	}
	pick(e) {
		return e[Math.floor(this.next() * e.length)];
	}
	weighted(e) {
		let t = e.reduce((e, [, t]) => e + Math.max(0, t), 0), n = this.next() * t;
		for (let [t, r] of e) if (n -= Math.max(0, r), n <= 0) return t;
		return e[e.length - 1][0];
	}
	snapshot() {
		return [
			this.s0,
			this.s1,
			this.s2,
			this.s3
		];
	}
	restore(e) {
		[this.s0, this.s1, this.s2, this.s3] = e;
	}
	normal() {
		let e = 1 - this.next();
		return Math.sqrt(-2 * Math.log(e)) * Math.cos(2 * Math.PI * this.next());
	}
	vary(e, t) {
		return e * (1 + this.range(-t, t));
	}
}, J = {
	rows: 3e3,
	dims: 1024,
	groups: [0, 20],
	neighbors: [2, 100]
}, Re = (e) => e.kind === "cat" ? e.values.length : e.mean.length, ze = (e) => e == null || typeof e == "string" && !e.trim(), Y = (e) => (Array.isArray(e) || ArrayBuffer.isView(e)) && e.length > 0, Be = (e, t) => Object.prototype.hasOwnProperty.call(e, t) ? e[t] : void 0;
function Ve(e) {
	return e.split(",").map((e) => e.trim()).filter(Boolean).map((e) => {
		let t = /^(.*?)\s*\*\s*(\d+(?:\.\d+)?)$/.exec(e);
		return t ? {
			name: t[1],
			weight: Math.min(100, Number(t[2]))
		} : {
			name: e,
			weight: 1
		};
	}).filter((e) => e.weight > 0);
}
function He(e, t = "", n = "") {
	if (e.length > J.rows) throw Error(`pas plus de ${J.rows} lignes (${e.length})`);
	let r = Ve(t), i = [], a = [], o = r.length ? r : [...new Set(e.slice(0, 200).flatMap((e) => Object.keys(e)))].filter((e) => e !== n).map((e) => ({
		name: e,
		weight: 1
	}));
	for (let { name: t, weight: n } of o) {
		let o = e.map((e) => Be(e, t)).filter((e) => !ze(e)), s = (e) => i.push({
			name: t,
			reason: e
		});
		if (!o.length) {
			s("vide");
			continue;
		}
		if (Y(o[0])) {
			let e = o[0].length, r = o.filter((t) => Y(t) && t.length === e && Array.from(t).every((e) => typeof e == "number" && Number.isFinite(e)));
			if (r.length < o.length) {
				s("vecteurs de tailles différentes ou non numériques");
				continue;
			}
			let i = Array.from({ length: e }, (e, t) => r.reduce((e, n) => e + n[t], 0) / r.length), c = Math.sqrt(r.reduce((e, t) => e + i.reduce((e, n, r) => e + (t[r] - n) ** 2, 0), 0) / (r.length * e));
			c > 1e-12 ? a.push({
				name: t,
				weight: n,
				kind: "vec",
				mean: i,
				std: c
			}) : s("constante");
			continue;
		}
		let c = o.map(f).filter((e) => !Number.isNaN(e));
		if (c.length >= o.length * .9) {
			let e = c.reduce((e, t) => e + t, 0) / c.length, r = Math.sqrt(c.reduce((t, n) => t + (n - e) ** 2, 0) / c.length);
			r > 1e-12 ? a.push({
				name: t,
				weight: n,
				kind: "num",
				mean: [e],
				std: r
			}) : s("constante");
			continue;
		}
		if (!r.length) {
			s("texte : à nommer dans fields pour en tenir compte");
			continue;
		}
		let l = [...new Set(o.map((e) => String(e).trim()))].sort();
		l.length < 2 ? s("constante") : l.length > 30 ? s(`trop de valeurs distinctes (${l.length})`) : a.push({
			name: t,
			weight: n,
			kind: "cat",
			mean: [],
			std: 1,
			values: l
		});
	}
	let s = a.reduce((e, t) => e + Re(t), 0);
	if (s > J.dims) throw Error(`trop de dimensions (${s} > ${J.dims})`);
	if (e.length && !s && !i.some((e) => e.reason === "constante")) throw Error("aucune colonne exploitable (nombres ou vecteurs attendus)");
	let c = new Float64Array(e.length * s);
	return e.forEach((e, t) => Ue(a, e, c, t * s)), {
		fields: a,
		ignored: i,
		X: c,
		n: e.length,
		dim: s
	};
}
function Ue(e, t, n, r = 0) {
	let i = r, a = 0;
	for (let r of e) {
		let e = Be(t, r.name), o = Re(r);
		if (r.kind === "cat") {
			let t = ze(e) ? -1 : r.values.indexOf(String(e).trim());
			for (let e = 0; e < o; e++) n[i + e] = e === t ? r.weight : 0;
			t >= 0 && a++;
		} else {
			let t = r.kind === "vec" ? Y(e) && e.length === o ? e : null : Number.isNaN(f(e)) ? null : [f(e)], s = r.weight / Math.sqrt(o) / r.std;
			for (let e = 0; e < o; e++) n[i + e] = t && Number.isFinite(t[e]) ? (t[e] - r.mean[e]) * s : 0;
			t && a++;
		}
		i += o;
	}
	return a;
}
function X(e, t, n, r, i) {
	let a = 0;
	for (let o = 0; o < i; o++) {
		let i = e[t + o] - n[r + o];
		a += i * i;
	}
	return a;
}
function Z(e, t, n, r, i, a, o = -1) {
	let s = [];
	for (let c = 0; c < t; c++) {
		if (c === o) continue;
		let t = X(e, c * n, r, i, n);
		if (s.length === a && t >= s[a - 1].d) continue;
		let l = s.length;
		for (; l > 0 && s[l - 1].d > t;) l--;
		s.splice(l, 0, {
			i: c,
			d: t
		}), s.length > a && s.pop();
	}
	for (let e of s) e.d = Math.sqrt(e.d);
	return s;
}
var We = class {
	constructor(e, t, n = null) {
		this.data = e, this.o = t, this.known = n, this.stage = {
			stage: "neighbors",
			progress: 0
		}, this.done = !1;
		let { n: r, dim: i } = e;
		if (this.result = {
			group: new Int32Array(r),
			centers: new Float64Array(i),
			k: +!!r,
			quality: null,
			outlier: new Float64Array(r).fill(1),
			pos: new Float64Array(r * 2)
		}, n) for (let e = 0; e < r * 2; e++) this.result.pos[e] = Number.isFinite(n[e]) ? n[e] : 0;
		this.work = this.steps();
	}
	step() {
		if (this.done) return;
		let e = this.work.next();
		e.done ? (this.done = !0, this.stage = {
			stage: "map",
			progress: 1
		}) : this.stage = e.value;
	}
	*steps() {
		let { X: e, n: t, dim: n } = this.data, { result: r, o: i } = this, a = new Le(i.seed);
		if (t < 2) return;
		let o = Math.min(t - 1, Math.max(2, Math.round(i.neighbors))), s = [];
		for (let r = 0; r < t; r++) s.push(Z(e, t, n, e, r * n, o, r)), yield {
			stage: "neighbors",
			progress: r / t
		};
		Je(s, r.outlier), yield* this.groups(a.fork("groups")), yield* this.layout(s, a.fork("map"));
	}
	*groups(e) {
		let { X: t, n, dim: r } = this.data, { result: i, o: a } = this, o = Math.min(8, Math.floor(n / 2)), s = a.groups > 0 ? [Math.min(n, a.groups)] : Array.from({ length: Math.max(0, o - 1) }, (e, t) => t + 2), c = Array.from({ length: n }, (e, t) => t);
		for (let t = 0; t < n - 1 && n > 400 && t < 400; t++) {
			let r = t + Math.floor(e.next() * (n - t));
			[c[t], c[r]] = [c[r], c[t]];
		}
		c.length = Math.min(n, 400);
		let l = null;
		for (let [i, a] of s.entries()) {
			let o = null;
			for (let c = 0; c < 4; c++) {
				let l = Ke(t, n, r, a, e.fork(`${a}.${c}`));
				(!o || l.inertia < o.inertia) && (o = l), yield {
					stage: "groups",
					progress: (i + c / 4) / s.length
				};
			}
			let u = a > 1 ? qe(t, r, o.group, a, c) : 0;
			(!l || u > l.quality + .01) && (l = {
				...o,
				k: a,
				quality: u
			}), yield {
				stage: "groups",
				progress: (i + 1) / s.length
			};
		}
		if (!l || l.k === 1 || a.groups <= 0 && l.quality < .1) {
			for (let e = 0; e < n; e++) for (let a = 0; a < r; a++) i.centers[a] += t[e * r + a] / n;
			return;
		}
		let u = Array(l.k).fill(0);
		for (let e of l.group) u[e]++;
		let d = u.map((e, t) => ({
			s: e,
			g: t
		})).filter((e) => e.s).sort((e, t) => t.s - e.s || e.g - t.g).map((e) => e.g);
		i.group = l.group.map((e) => d.indexOf(e)), i.centers = new Float64Array(d.length * r), d.forEach((e, t) => i.centers.set(l.centers.subarray(e * r, (e + 1) * r), t * r)), i.k = d.length, i.quality = l.quality;
	}
	*layout(e, t) {
		let { X: n, n: r, dim: i } = this.data, { o: a, known: o } = this, s = this.result.pos, c = Ye(n, r, i, t.fork("pca"));
		if (a.map === "pca" || r < 4) {
			s.set(c);
			return;
		}
		let l = o ? Array.from({ length: r }, (e, t) => Number.isFinite(o[t * 2]) && Number.isFinite(o[t * 2 + 1])) : [], u = l.filter(Boolean).length >= Math.max(4, r * .3);
		if (u) for (let n = 0; n < r; n++) {
			if (l[n]) continue;
			let r = e[n].find((e) => l[e.i])?.i ?? l.indexOf(!0);
			for (let e = 0; e < 2; e++) s[n * 2 + e] = o[r * 2 + e] + t.range(-.5, .5);
		}
		else {
			let e = 1e-9;
			for (let t of c) e = Math.max(e, Math.abs(t));
			for (let n = 0; n < r * 2; n++) s[n] = c[n] / e * 10 + t.range(-.01, .01);
		}
		let d = Xe(e), { a: f, b: p } = Ze(a.spread), m = r <= 600 ? 400 : 250, h = (e) => Math.max(-4, Math.min(4, e));
		for (let e = 0; e < m; e++) {
			let n = (u && !a.reshape ? .35 : 1) * (1 - e / m);
			for (let [e, i, a] of d) {
				if (t.next() > a) continue;
				let o = s[e * 2] - s[i * 2], c = s[e * 2 + 1] - s[i * 2 + 1], l = o * o + c * c;
				if (l > 0) {
					let t = -2 * f * p * l ** (p - 1) / (1 + f * l ** p), r = h(t * o) * n, a = h(t * c) * n;
					s[e * 2] += r, s[e * 2 + 1] += a, s[i * 2] -= r, s[i * 2 + 1] -= a;
				}
				for (let a = 0; a < 5; a++) {
					let o = a & 1 ? e : i, c = Math.floor(t.next() * r);
					if (c === o) continue;
					let l = s[o * 2] - s[c * 2], u = s[o * 2 + 1] - s[c * 2 + 1], d = l * l + u * u, m = 2 * p / ((.001 + d) * (1 + f * d ** p));
					s[o * 2] += h(m * l) * n, s[o * 2 + 1] += h(m * u) * n;
				}
			}
			yield {
				stage: "map",
				progress: (e + 1) / m
			};
		}
	}
};
function Ge(e) {
	let t = [Infinity, Infinity], n = [-Infinity, -Infinity];
	for (let r = 0; r < e.length; r++) t[r & 1] = Math.min(t[r & 1], e[r]), n[r & 1] = Math.max(n[r & 1], e[r]);
	let r = (r) => {
		let i = r & 1, a = n[i] - t[i];
		return a > 1e-9 ? Math.round((e[r] - t[i]) / a * 1e4) / 1e4 : .5;
	};
	return Array.from({ length: e.length / 2 }, (e, t) => ({
		x: r(t * 2),
		y: r(t * 2 + 1)
	}));
}
function Ke(e, t, n, r, i) {
	let a = new Float64Array(r * n), o = new Int32Array(t).fill(-1), s = new Float64Array(t).fill(Infinity), c = Math.floor(i.next() * t);
	for (let o = 0; o < r; o++) {
		a.set(e.subarray(c * n, (c + 1) * n), o * n);
		let r = 0;
		for (let i = 0; i < t; i++) s[i] = Math.min(s[i], X(e, i * n, a, o * n, n)), r += s[i];
		let l = i.next() * r;
		c = t - 1;
		for (let e = 0; e < t; e++) if ((l -= s[e]) <= 0) {
			c = e;
			break;
		}
	}
	let l = 0;
	for (let i = 0; i < 50; i++) {
		let i = !1;
		l = 0;
		for (let s = 0; s < t; s++) {
			let t = 0, c = Infinity;
			for (let i = 0; i < r; i++) {
				let r = X(e, s * n, a, i * n, n);
				r < c && (c = r, t = i);
			}
			o[s] !== t && (o[s] = t, i = !0), l += c;
		}
		if (!i) break;
		let s = new Float64Array(r), c = new Float64Array(r * n);
		for (let r = 0; r < t; r++) {
			s[o[r]]++;
			for (let t = 0; t < n; t++) c[o[r] * n + t] += e[r * n + t];
		}
		for (let e = 0; e < r; e++) if (s[e]) for (let t = 0; t < n; t++) a[e * n + t] = c[e * n + t] / s[e];
	}
	return {
		group: o,
		centers: a,
		inertia: l
	};
}
function qe(e, t, n, r, i) {
	let a = 0;
	for (let o of i) {
		let s = new Float64Array(r), c = new Float64Array(r);
		for (let r of i) r !== o && (s[n[r]] += Math.sqrt(X(e, o * t, e, r * t, t)), c[n[r]]++);
		if (!c[n[o]]) continue;
		let l = s[n[o]] / c[n[o]], u = Infinity;
		for (let e = 0; e < r; e++) e !== n[o] && c[e] && (u = Math.min(u, s[e] / c[e]));
		u < Infinity && Math.max(l, u) > 0 && (a += (u - l) / Math.max(l, u));
	}
	return a / i.length;
}
function Je(e, t) {
	let n = e.map((e) => e[e.length - 1].d), r = e.map((e) => e.length / Math.max(1e-9, e.reduce((e, t) => e + Math.max(n[t.i], t.d), 0)));
	e.forEach((e, n) => {
		t[n] = Math.min(1e3, e.reduce((e, t) => e + r[t.i], 0) / e.length / r[n]);
	});
}
function Ye(e, t, n, r) {
	let i = new Float64Array(n), a = new Float64Array(t * 2), o = [];
	for (let r = 0; r < t; r++) for (let a = 0; a < n; a++) i[a] += e[r * n + a] / t;
	for (let s = 0; s < Math.min(2, n); s++) {
		let c = Float64Array.from({ length: n }, () => r.range(-1, 1));
		for (let r = 0; r < 30; r++) {
			for (let e of o) {
				let t = c.reduce((t, n, r) => t + n * e[r], 0);
				c = c.map((n, r) => n - t * e[r]);
			}
			let l = Math.hypot(...c) || 1;
			c = c.map((e) => e / l);
			let u = new Float64Array(n);
			for (let r = 0; r < t; r++) {
				let t = 0;
				for (let a = 0; a < n; a++) t += (e[r * n + a] - i[a]) * c[a];
				a[r * 2 + s] = t;
				for (let a = 0; a < n; a++) u[a] += t * (e[r * n + a] - i[a]);
			}
			r < 29 && (c = u);
		}
		o.push(c);
	}
	return a;
}
function Xe(e) {
	let t = /* @__PURE__ */ new Map(), n = e.length;
	return e.forEach((e, r) => {
		let i = e.find((e) => e.d > 0)?.d ?? 0, a = Math.log2(e.length + 1), o = 0, s = Infinity, c = 1;
		for (let t = 0; t < 48; t++) {
			let t = e.reduce((e, t) => e + Math.exp(-Math.max(0, t.d - i) / c), 0);
			if (Math.abs(t - a) < 1e-4) break;
			t > a ? (s = c, c = (o + s) / 2) : (o = c, c = s === Infinity ? c * 2 : (o + s) / 2);
		}
		for (let a of e) {
			let e = Math.exp(-Math.max(0, a.d - i) / Math.max(1e-6, c)), o = Math.min(r, a.i) * n + Math.max(r, a.i), s = t.get(o);
			t.set(o, s === void 0 ? e : e + s - e * s);
		}
	}), [...t].map(([e, t]) => [
		Math.floor(e / n),
		e % n,
		t
	]);
}
function Ze(e) {
	let t = {
		a: 1.58,
		b: .9
	}, n = Infinity;
	for (let r = .6; r <= 2; r += .05) for (let i = -3; i <= 1.5; i += .1) {
		let a = Math.exp(i), o = 0;
		for (let t = .05; t < 3; t += .1) o += (1 / (1 + a * t ** (2 * r)) - (t <= e ? 1 : Math.exp(e - t))) ** 2;
		o < n && (n = o, t = {
			a,
			b: r
		});
	}
	return t;
}
// src/addons/predict/cluster.ts
var Qe = "sonic-cluster", Q = {
	fields: {
		kind: "string",
		max: 4e3
	},
	groups: {
		kind: "number",
		min: J.groups[0],
		max: J.groups[1],
		int: !0
	},
	map: {
		kind: "enum",
		values: ["umap", "pca"]
	},
	neighbors: {
		kind: "number",
		min: J.neighbors[0],
		max: J.neighbors[1],
		int: !0
	},
	spread: {
		kind: "number",
		min: 0,
		max: 1
	},
	isolation: {
		kind: "number",
		min: 1,
		max: 100
	},
	seed: {
		kind: "number",
		min: -2147483648,
		max: 2147483647,
		int: !0
	},
	nearest: {
		kind: "number",
		min: 1,
		max: 50,
		int: !0
	},
	reach: {
		kind: "number",
		min: 0,
		max: 2
	}
}, $e = [
	"fields",
	"groups",
	"map",
	"neighbors",
	"spread",
	"seed"
], et = [
	"dataProvider",
	"idField",
	"control",
	"params",
	"pointFrom",
	"inputFrom"
], $ = class extends e {
	constructor(...e) {
		super(...e), this.dataProvider = "", this.fields = "", this.idField = "id", this.keep = "", this.outDataProvider = "", this.stateProvider = "", this.control = "", this.params = "", this.pointFrom = "", this.inputFrom = "", this.nearProvider = "", this.groups = 0, this.map = "umap", this.neighbors = 12, this.spread = .3, this.isolation = 1.6, this.seed = 1, this.nearest = 5, this.reach = 2, this.rows = [], this.ids = [], this.data = null, this.result = null, this.run_ = null, this.places = [], this.groupInfo = [], this.memory = /* @__PURE__ */ new Map(), this.error = null, this.near = {
			id: null,
			count: 0,
			events: [],
			group: null,
			distance: null,
			x: null,
			y: null,
			outlier: null,
			isolated: 0,
			items: []
		}, this.overlay = new xe(this), this.fromControl = {}, this.fromParams = {}, this.triggers = {
			run: new c(),
			stop: new c()
		}, this.unsubs = [], this.sent = {}, this.timer = 0, this.lastOut = 0, this.seen = "", this.shape = "", this.strike = NaN, this.point = null, this.input = null, this.lastState = 0;
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.hasUpdated && this.listen();
	}
	disconnectedCallback() {
		for (let e of this.unsubs) e();
		this.unsubs = [], (this.run_ || this.timer) && delete this.sent.data, this.halt(), super.disconnectedCallback();
	}
	willUpdate(e) {
		super.willUpdate(e), this.overlay.guard(e);
	}
	updated(e) {
		if (!this.isConnected) return;
		let t = Se(this, e);
		t.some((e) => et.includes(e)) || !this.unsubs.length ? this.listen() : (this.settingsKey() === this.seen ? t.some((e) => [
			"keep",
			"isolation",
			"outDataProvider",
			"stateProvider"
		].includes(e)) && (this.write(), this.publish()) : this.schedule(), (t.includes("nearest") || t.includes("reach")) && this.locate());
	}
	settingsKey() {
		return JSON.stringify($e.map((e) => this[e]));
	}
	getState() {
		return this.buildState();
	}
	getItems() {
		return this.items();
	}
	run() {
		this.memory.clear(), this.compute();
	}
	stop() {
		this.run_ && (this.halt(), this.settle());
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [() => {}], this.triggers = {
			run: new c(),
			stop: new c()
		}, this.fromControl = this.fromParams = {}, this.point = this.input = null;
		let e = (e, t) => {
			e.trim() && this.unsubs.push(s(e.trim(), t));
		}, t = () => this.overlay.set({
			...this.fromControl,
			...this.fromParams
		});
		e(this.params, (e) => {
			this.fromParams = N(Q, e), t();
		}), e(this.control, (e) => {
			let n = e && typeof e == "object" ? e : {};
			this.fromControl = N(Q, n), t();
			for (let e of ["run", "stop"]) e in n && this.triggers[e].feed(n[e]) && this[e]();
		}), t(), e(this.dataProvider, (e) => this.onData(e)), e(this.pointFrom, (e) => {
			this.point = e, this.locate();
		}), e(this.inputFrom, (e) => {
			this.input = e, this.locate();
		}), this.publish();
	}
	onData(e) {
		let t = JSON.stringify(e ?? null) + this.idField;
		if (t === this.sent.data) return;
		this.sent.data = t;
		try {
			this.rows = e == null || e === "" ? [] : v(e).rows;
		} catch (e) {
			this.rows = [], this.fail(e);
			return;
		}
		let n = /* @__PURE__ */ new Set();
		this.ids = this.rows.map((e, t) => {
			let r = e[this.idField], i = String(r == null || r === "" ? t : r), a = i;
			for (let e = 2; n.has(a); e++) a = `${i}#${e}`;
			return n.add(a), a;
		}), this.schedule();
	}
	schedule() {
		this.halt(), this.seen = this.settingsKey(), this.timer = window.setTimeout(() => this.compute(), 30);
	}
	halt() {
		clearTimeout(this.timer), this.timer = 0, this.run_ = null;
	}
	fail(e) {
		this.halt(), this.error = e instanceof Error ? e.message : "erreur inattendue", this.data = this.result = null, this.places = [], this.groupInfo = [], this.write(), this.locate(), this.publish();
	}
	compute() {
		this.halt(), this.seen = this.settingsKey(), this.error = null;
		let e = new Map([...this.memory].map(([e, t]) => [e, t[2]]));
		try {
			this.data = He(this.rows, this.fields, this.idField);
		} catch (e) {
			this.fail(e);
			return;
		}
		let t = new Float64Array(this.rows.length * 2);
		this.ids.forEach((e, n) => {
			let r = this.memory.get(e);
			t[n * 2] = r?.[0] ?? NaN, t[n * 2 + 1] = r?.[1] ?? NaN;
		});
		let n = [
			this.fields,
			this.map,
			this.neighbors,
			this.spread,
			this.seed
		].join("|"), r = n !== this.shape;
		this.shape = n;
		let i = new We(this.data, {
			groups: this.groups,
			map: this.map,
			neighbors: this.neighbors,
			spread: this.spread,
			seed: this.seed,
			reshape: r
		}, this.memory.size ? t : null);
		this.run_ = i, this.publish();
		let a = () => {
			if (this.timer = 0, this.run_ !== i) return;
			let t = performance.now();
			try {
				do
					i.step();
				while (!i.done && performance.now() - t < 10);
			} catch (e) {
				this.fail(e);
				return;
			}
			if (i.stage.stage === "map" || i.done) {
				if (this.result !== i.result && (this.result = i.result, this.sameNames(e)), i.done) {
					this.run_ = null, this.settle();
					return;
				}
				performance.now() - this.lastOut > 80 && this.show();
			}
			this.publish(), this.timer = window.setTimeout(a, 0);
		};
		this.timer = window.setTimeout(a, 0);
	}
	sameNames(e) {
		let t = this.result, n = this.data;
		if (!e.size || t.k < 2) return;
		let r = [];
		t.group.forEach((n, i) => {
			let a = e.get(this.ids[i]);
			if (a === void 0 || a >= t.k) return;
			let o = r.find((e) => e.from === n && e.to === a);
			o ? o.n++ : r.push({
				from: n,
				to: a,
				n: 1
			});
		});
		let i = Array(t.k).fill(-1);
		for (let e of r.sort((e, t) => t.n - e.n)) i[e.from] < 0 && !i.includes(e.to) && (i[e.from] = e.to);
		for (let e = 0; e < t.k; e++) i[e] < 0 && (i[e] = i.includes(e) ? i.map((e, t) => t).find((e) => !i.includes(e)) : e);
		let a = t.centers.slice();
		i.forEach((e, r) => t.centers.set(a.subarray(r * n.dim, (r + 1) * n.dim), e * n.dim)), t.group = t.group.map((e) => i[e]);
	}
	show() {
		this.lastOut = performance.now(), this.places = Ge(this.result.pos), this.describe(), this.write(), this.locate();
	}
	settle() {
		if (this.result) {
			this.show();
			let e = this.result.pos;
			this.memory = new Map(this.ids.map((t, n) => [t, [
				e[n * 2],
				e[n * 2 + 1],
				this.result.group[n]
			]]));
		}
		this.publish();
	}
	describe() {
		let e = this.result, t = this.data.fields.filter((e) => e.kind === "num");
		this.groupInfo = Array.from({ length: e.k }, (n, r) => {
			let i = [...e.group.keys()].filter((t) => e.group[t] === r), a = (e) => i.reduce((t, n) => t + e(n), 0) / Math.max(1, i.length), o = {}, s = [];
			for (let e of t) {
				let t = i.map((t) => f(this.rows[t][e.name])).filter((e) => !Number.isNaN(e));
				if (!t.length) continue;
				let n = t.reduce((e, t) => e + t, 0) / t.length, r = (n - e.mean[0]) / e.std;
				o[e.name] = Number(n.toPrecision(6)), Math.abs(r) >= .5 && s.push({
					field: e.name,
					gap: Number(r.toFixed(2)),
					mean: o[e.name]
				});
			}
			return s.sort((e, t) => Math.abs(t.gap) - Math.abs(e.gap)), {
				group: r,
				count: i.length,
				x: Number(a((e) => this.places[e].x).toFixed(4)),
				y: Number(a((e) => this.places[e].y).toFixed(4)),
				mean: o,
				traits: s.slice(0, 5)
			};
		});
	}
	items() {
		let e = this.result;
		if (!e || this.places.length !== this.ids.length || e.group.length !== this.ids.length) return [];
		let t = this.keep.split(",").map((e) => e.trim()).filter(Boolean);
		return this.ids.map((n, r) => ({
			...Object.fromEntries(t.filter((e) => Object.prototype.hasOwnProperty.call(this.rows[r], e)).map((e) => [e, this.rows[r][e]])),
			id: n,
			...this.places[r],
			group: e.group[r],
			outlier: Number(e.outlier[r].toFixed(3)),
			isolated: +(e.outlier[r] > this.isolation)
		}));
	}
	locate() {
		let e = this.nearProvider.trim();
		if (!e) return;
		let t = {
			...this.near,
			id: null,
			events: [],
			group: null,
			distance: null,
			x: null,
			y: null,
			outlier: null,
			isolated: 0,
			items: []
		}, n = (this.inputFrom.trim() ? this.nearInput() : this.nearPoint()) ?? t, r = f(this.point?.n), o = r > this.strike;
		this.strike = r, n.events = n.id === null ? [] : [{ sample: n.id }], n.count = this.near.count + (n.id !== null && (o || n.id !== this.near.id) ? 1 : 0), JSON.stringify(n) !== JSON.stringify(this.near) && (this.near = n, i(e, a(n)));
	}
	ready() {
		return !!this.result && this.ids.length > 0 && this.places.length === this.ids.length;
	}
	nearPoint() {
		let e = this.point, t = f(e?.x), n = f(e?.y);
		if (!this.ready() || Number.isNaN(t) || Number.isNaN(n)) return null;
		let r = new Float64Array(this.places.length * 2);
		this.places.forEach((e, t) => {
			r[t * 2] = e.x, r[t * 2 + 1] = e.y;
		});
		let i = Z(r, this.places.length, 2, Float64Array.of(t, n), 0, this.nearest);
		if (i[0].d > this.reach) return null;
		let a = i[0].i, o = this.result.outlier[a];
		return {
			id: this.ids[a],
			count: 0,
			events: [],
			group: this.result.group[a],
			distance: Number(i[0].d.toFixed(4)),
			x: t,
			y: n,
			outlier: Number(o.toFixed(3)),
			isolated: +(o > this.isolation),
			items: i.map((e) => this.ids[e.i])
		};
	}
	nearInput() {
		let e = this.data, t = this.result, n = this.input;
		if (!this.ready() || !e || !t || e.n !== this.ids.length || !n || typeof n != "object" || Array.isArray(n)) return null;
		let r = new Float64Array(e.dim);
		if (!Ue(e.fields, n, r)) return null;
		let i = Z(e.X, e.n, e.dim, r, 0, Math.max(this.nearest, Math.min(e.n, this.neighbors))), a = i.map((e) => 1 / (e.d + 1e-6) ** 2), o = a.reduce((e, t) => e + t, 0), s = (e) => Number((i.reduce((t, n, r) => t + this.places[n.i][e] * a[r], 0) / o).toFixed(4)), c = Z(t.centers, t.k, e.dim, r, 0, 1)[0].i, l = (e) => e.reduce((e, t) => e + t.d, 0) / Math.max(1, e.length), u = Math.min(e.n - 1, this.neighbors), d = u > 0 ? i.slice(0, 5).reduce((t, n) => t + l(Z(e.X, e.n, e.dim, e.X, n.i * e.dim, u, n.i)), 0) / Math.min(5, i.length) : 0, f = d > 1e-9 ? l(i.slice(0, u)) / d : 1;
		return {
			id: this.ids[i[0].i],
			count: 0,
			events: [],
			group: c,
			distance: Number(i[0].d.toFixed(4)),
			x: s("x"),
			y: s("y"),
			outlier: Number(f.toFixed(3)),
			isolated: +(f > this.isolation),
			items: i.slice(0, this.nearest).map((e) => this.ids[e.i])
		};
	}
	write() {
		let e = this.items(), t = JSON.stringify(e) + this.outDataProvider;
		t !== this.sent.items && (this.sent.items = t, this.outDataProvider.trim() && i(this.outDataProvider.trim(), a(e)));
	}
	buildState() {
		let e = this.result, t = this.run_, n = !!e && this.places.length > 0;
		return {
			status: this.error ? "error" : t || this.timer ? "running" : this.rows.length ? "done" : "empty",
			error: this.error,
			count: this.rows.length,
			stage: t?.stage.stage ?? null,
			progress: t ? Number(t.stage.progress.toFixed(2)) : +!!this.rows.length,
			fields: this.data?.fields.map((e) => e.name) ?? [],
			ignored: this.data?.ignored ?? [],
			groupCount: n ? e.k : 0,
			groups: n ? this.groupInfo : [],
			isolated: n ? e.outlier.reduce((e, t) => e + +(t > this.isolation), 0) : 0,
			quality: n && e.quality !== null ? Number(e.quality.toFixed(3)) : null,
			settings: Ce(this, Q)
		};
	}
	publish() {
		if (!this.isConnected || this.run_ && performance.now() - this.lastState < 100) return;
		this.lastState = performance.now();
		let e = this.buildState(), t = JSON.stringify(e) + this.stateProvider;
		t !== this.sent.state && (this.sent.state = t, this.stateProvider.trim() && i(this.stateProvider.trim(), a(e)), this.dispatchEvent(new CustomEvent("cluster-state", {
			detail: e,
			bubbles: !0,
			composed: !0
		})));
	}
	render() {
		return null;
	}
};
D([n({
	type: String,
	attribute: "data-provider"
})], $.prototype, "dataProvider", void 0), D([n({ type: String })], $.prototype, "fields", void 0), D([n({
	type: String,
	attribute: "id-field"
})], $.prototype, "idField", void 0), D([n({ type: String })], $.prototype, "keep", void 0), D([n({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), D([n({
	type: String,
	attribute: "state-provider"
})], $.prototype, "stateProvider", void 0), D([n({ type: String })], $.prototype, "control", void 0), D([n({ type: String })], $.prototype, "params", void 0), D([n({
	type: String,
	attribute: "point-from"
})], $.prototype, "pointFrom", void 0), D([n({
	type: String,
	attribute: "input-from"
})], $.prototype, "inputFrom", void 0), D([n({
	type: String,
	attribute: "near-provider"
})], $.prototype, "nearProvider", void 0), D([n({ type: Number })], $.prototype, "groups", void 0), D([n({ type: String })], $.prototype, "map", void 0), D([n({ type: Number })], $.prototype, "neighbors", void 0), D([n({ type: Number })], $.prototype, "spread", void 0), D([n({ type: Number })], $.prototype, "isolation", void 0), D([n({ type: Number })], $.prototype, "seed", void 0), D([n({ type: Number })], $.prototype, "nearest", void 0), D([n({ type: Number })], $.prototype, "reach", void 0), $ = D([t(Qe)], $);
export { Q as CLUSTER_PARAMS, We as ClusterRun, ce as MODEL_FORMAT, Te as NEURAL_FORMAT, G as NEURAL_PARAMS, U as Neural, Ne as NeuralTrainer, $ as SonicCluster, K as SonicNeural, M as SonicPredict, k as SonicTrain, de as Trainer, h as detectTask, Ue as encodeCluster, x as evaluate, ue as loadModel, W as loadNeural, Z as nearestRows, re as parseCsv, se as permutationImportance, Ge as place, w as predictRow, g as prepare, He as prepareCluster, A as readTrainSettings, _ as split, le as toModel };
