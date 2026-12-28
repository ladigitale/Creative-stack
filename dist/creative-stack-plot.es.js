import { a as e, c as t, l as n, o as r, r as i, t as a, u as o } from "./rng-CXeFfYAc.js";
import { LitElement as s, css as c, html as l, nothing as u, svg as d } from "lit";
import { customElement as f, property as p, query as m, state as h } from "lit/decorators.js";
import { PublisherManager as g, PublisherProxy as _, dp as v, get as y, set as b } from "@supersoniks/concorde/core/utils/PublisherProxy";
import x from "jsonata";
import { StrictGetMode as S, getStrictGetMode as C } from "@supersoniks/concorde/utils/strictGet";
import { HTML as w, PublisherManager as T } from "@supersoniks/concorde/utils";
import { Subscriber as E } from "@supersoniks/concorde/mixins";
import { SonicToast as ee } from "@supersoniks/concorde/toast";
import te from "@supersoniks/concorde/core/utils/HTML";
import { repeat as ne } from "lit/directives/repeat.js";
import { templateContent as re } from "lit/directives/template-content.js";
import D from "@supersoniks/concorde/core/utils/Objects";
import ie from "@supersoniks/concorde/core/utils/url-pattern";
import "@supersoniks/concorde/if";
import "@supersoniks/concorde/value";
// src/shared/audio/dp.ts
function ae(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var O = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function k(e, t) {
	let n = v(e), r = null, i = !1, a = (e) => {
		let n = ae(e);
		r = O(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = ae(n.get()), a = O(e);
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
// src/addons/plot/scales.ts
function oe(e, t) {
	let [n, r] = e, [i, a] = t, o = r - n, s = ((e) => o === 0 ? (i + a) / 2 : i + (e - n) / o * (a - i));
	return s.domain = e, s.range = t, s;
}
function se(e, t) {
	if (!(e > 0) || !(t > 0)) return 1;
	let n = e / t, r = 10 ** Math.floor(Math.log10(n)), i = n / r;
	return (i >= 7.5 ? 10 : i >= 3.5 ? 5 : i >= 1.5 ? 2 : 1) * r;
}
function ce(e, t, n = 5) {
	if (!Number.isFinite(e) || !Number.isFinite(t)) return {
		domain: [0, 1],
		ticks: [
			0,
			.5,
			1
		]
	};
	if (e === t) {
		let n = e === 0 ? 1 : Math.abs(e) * .1;
		e -= n, t += n;
	}
	let r = se(t - e, n), i = Math.floor(e / r + 1e-9) * r, a = Math.ceil(t / r - 1e-9) * r, o = [];
	for (let e = i, t = 0; e <= a + r * 1e-9 && t < 200; e = i + ++t * r) o.push(Math.abs(e) < r * 1e-9 ? 0 : +e.toPrecision(12));
	return {
		domain: [o[0], o[o.length - 1]],
		ticks: o
	};
}
function le(e, t, n, r, i = 55) {
	let a = Math.max(2, Math.round(n / i));
	for (; a > 2;) {
		let { ticks: o } = ce(e, t, a), s = Math.max(...o.map((e) => r(e).length)) * 7 + 24;
		if (Math.max(s, i) * (o.length - 1) <= n) break;
		a--;
	}
	return a;
}
function ue(e, t, n = 5) {
	let r = se(t - e, n), i = [];
	for (let n = Math.ceil(e / r - 1e-9) * r, a = 0; n <= t + r * 1e-9 && a < 200; n = Math.ceil(e / r - 1e-9) * r + ++a * r) i.push(+n.toPrecision(12));
	return i;
}
function de(e, t, n = .2) {
	let r = e.length, [i, a] = t, o = r ? (a - i) / Math.max(1, r - n + n * 2) : 0, s = o * (1 - n), c = i + o * n, l = new Map(e.map((e, t) => [e, t])), u = ((e) => c + (l.get(e) ?? 0) * o);
	return u.keys = e, u.bandwidth = s, u.step = o, u.center = (e) => u(e) + s / 2, u;
}
var fe = 1e3, A = 60 * fe, j = 60 * A, M = 24 * j, pe = [
	fe,
	5 * fe,
	15 * fe,
	30 * fe,
	A,
	5 * A,
	15 * A,
	30 * A,
	j,
	3 * j,
	6 * j,
	12 * j,
	M,
	2 * M,
	7 * M,
	14 * M
];
function me(e, t, n = 6) {
	let r = t - e;
	if (!(r > 0)) return [e];
	let i = r / Math.max(1, n);
	if (i <= 14 * M) {
		let n = pe.find((e) => e >= i) ?? 14 * M, r = [];
		for (let i = Math.ceil(e / n) * n; i <= t; i += n) r.push(i);
		return r;
	}
	let a = i <= 45 * M ? 1 : i <= 100 * M ? 3 : i <= 200 * M ? 6 : 12, o = Math.max(1, Math.round(i / (365 * M))), s = [], c = new Date(e);
	if (a < 12) {
		let n = c.getUTCFullYear(), r = Math.floor(c.getUTCMonth() / a) * a;
		for (let i = 0; i < 500; i++) {
			let i = Date.UTC(n, r, 1);
			if (i > t) break;
			i >= e && s.push(i), r += a, r >= 12 && (r -= 12, n++);
		}
	} else for (let n = Math.ceil(c.getUTCFullYear() / o) * o, r = 0; r < 500; n += o, r++) {
		let r = Date.UTC(n, 0, 1);
		if (r > t) break;
		r >= e && s.push(r);
	}
	return s;
}
function he(e, t = "fr", n = 0) {
	let r = (e ?? "").trim(), i = (e) => e == null ? "" : String(e);
	try {
		if (r === "none") return i;
		if (r === "integer") {
			let e = new Intl.NumberFormat(t, { maximumFractionDigits: 0 });
			return (t) => Number.isFinite(Number(t)) ? e.format(Number(t)) : i(t);
		}
		if (r === "compact") {
			let e = new Intl.NumberFormat(t, {
				notation: "compact",
				maximumFractionDigits: 1
			});
			return (t) => Number.isFinite(Number(t)) ? e.format(Number(t)) : i(t);
		}
		if (r === "percent") {
			let e = new Intl.NumberFormat(t, {
				style: "percent",
				maximumFractionDigits: 1
			});
			return (t) => Number.isFinite(Number(t)) ? e.format(Number(t)) : i(t);
		}
		if (/^currency:[A-Za-z]{3}$/.test(r)) {
			let e = new Intl.NumberFormat(t, {
				style: "currency",
				currency: r.slice(9).toUpperCase(),
				maximumFractionDigits: 2
			});
			return (t) => Number.isFinite(Number(t)) ? e.format(Number(t)) : i(t);
		}
		if (r === "date" || r === "datetime" || r === "auto-date") {
			let e = r === "datetime" ? {
				dateStyle: "medium",
				timeStyle: "short"
			} : r === "date" ? { dateStyle: "medium" } : n >= 300 * M ? { year: "numeric" } : n >= 25 * M ? {
				month: "short",
				year: "numeric"
			} : n >= M ? {
				day: "numeric",
				month: "short"
			} : n >= A ? {
				hour: "2-digit",
				minute: "2-digit"
			} : {
				hour: "2-digit",
				minute: "2-digit",
				second: "2-digit"
			}, a = new Intl.DateTimeFormat(t, {
				...e,
				timeZone: "UTC"
			});
			return (e) => {
				let t = typeof e == "number" ? e : Date.parse(String(e));
				return Number.isFinite(t) ? a.format(t) : i(e);
			};
		}
		let e = new Intl.NumberFormat(t, { maximumFractionDigits: 3 });
		return (t) => typeof t == "number" || typeof t == "string" && t.trim() !== "" && Number.isFinite(Number(t)) ? e.format(Number(t)) : i(t);
	} catch {
		return i;
	}
}
function N(e) {
	if (e instanceof Date) return e.getTime();
	if (typeof e != "string" || !/^\d{4}-\d{2}(-\d{2})?([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/.test(e.trim())) return NaN;
	let t = e.trim();
	return Date.parse(/^\d{4}-\d{2}$/.test(t) ? `${t}-01` : t);
}
function ge(e, t = "linear") {
	if (!e.length) return "";
	let n = (e) => +e.toFixed(2), r = `M${n(e[0][0])},${n(e[0][1])}`;
	if (e.length === 1) return r;
	if (t === "step") {
		for (let t = 1; t < e.length; t++) r += `H${n(e[t][0])}V${n(e[t][1])}`;
		return r;
	}
	if (t === "linear" || e.length === 2) {
		for (let t = 1; t < e.length; t++) r += `L${n(e[t][0])},${n(e[t][1])}`;
		return r;
	}
	let i = e.length, a = [], o = [];
	for (let t = 0; t < i - 1; t++) a.push(e[t + 1][0] - e[t][0]), o.push(a[t] === 0 ? 0 : (e[t + 1][1] - e[t][1]) / a[t]);
	let s = [o[0]];
	for (let e = 1; e < i - 1; e++) s.push(o[e - 1] * o[e] <= 0 ? 0 : (o[e - 1] + o[e]) / 2);
	s.push(o[i - 2]);
	for (let e = 0; e < i - 1; e++) {
		if (o[e] === 0) {
			s[e] = 0, s[e + 1] = 0;
			continue;
		}
		let t = s[e] / o[e], n = s[e + 1] / o[e], r = Math.hypot(t, n);
		r > 3 && (s[e] = 3 * t * o[e] / r, s[e + 1] = 3 * n * o[e] / r);
	}
	for (let t = 0; t < i - 1; t++) {
		let i = a[t] / 3;
		r += `C${n(e[t][0] + i)},${n(e[t][1] + s[t] * i)},${n(e[t + 1][0] - i)},${n(e[t + 1][1] - s[t + 1] * i)},${n(e[t + 1][0])},${n(e[t + 1][1])}`;
	}
	return r;
}
function P(e, t, n, r, i, a) {
	let o = (e) => +e.toFixed(2);
	a - i >= Math.PI * 2 - 1e-6 && (a = i + Math.PI * 2 - 1e-4);
	let s = (n, r) => `${o(e + n * Math.sin(r))},${o(t - n * Math.cos(r))}`, c = +(a - i > Math.PI);
	return n <= .01 ? `M${e},${t}L${s(r, i)}A${o(r)},${o(r)} 0 ${c} 1 ${s(r, a)}Z` : `M${s(r, i)}A${o(r)},${o(r)} 0 ${c} 1 ${s(r, a)}L${s(n, a)}A${o(n)},${o(n)} 0 ${c} 0 ${s(n, i)}Z`;
}
// src/addons/plot/spec.ts
var _e = [
	"line",
	"area",
	"bar",
	"barh",
	"scatter",
	"pie",
	"donut",
	"histogram",
	"heatmap",
	"sparkline"
], ve = /^(none|number|integer|compact|percent|date|datetime|auto-date|currency:[A-Za-z]{3})$/, ye = /^(primary|info|success|warning|danger|neutral|#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6})$/, be = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/, xe = (e, t = 120) => {
	if (typeof e != "string") return;
	let n = e.trim();
	return n && n.length <= t && !/[\u0000-\u001f]/.test(n) ? n : void 0;
}, Se = (e) => typeof e == "number" && Number.isFinite(e) ? e : void 0;
function Ce(e) {
	let t = [], n = e && typeof e == "object" && !Array.isArray(e) ? e : {};
	e != null && n !== e && t.push("le descripteur doit être un objet");
	let r = "line";
	n.type !== void 0 && (_e.includes(n.type) ? r = n.type : t.push(`type inconnu : ${String(n.type).slice(0, 40)} (${_e.join(", ")})`));
	let i = { type: r }, a = xe(n.x);
	a && (i.x = a);
	let o = (Array.isArray(n.y) ? n.y : n.y === void 0 ? [] : [n.y]).map((e) => xe(e)).filter((e) => !!e).slice(0, 12);
	o.length && (i.y = o);
	for (let e of [
		"series",
		"value",
		"size",
		"title",
		"xLabel",
		"yLabel"
	]) {
		let t = xe(n[e], e === "title" ? 200 : 120);
		t && (i[e] = t);
	}
	for (let e of [
		"stack",
		"points",
		"grid",
		"legend"
	]) typeof n[e] == "boolean" && (i[e] = n[e]);
	n.curve !== void 0 && (n.curve === "linear" || n.curve === "monotone" || n.curve === "step" ? i.curve = n.curve : t.push("curve : linear, monotone ou step")), n.aggregate !== void 0 && (n.aggregate === "sum" || n.aggregate === "mean" || n.aggregate === "count" || n.aggregate === "min" || n.aggregate === "max" ? i.aggregate = n.aggregate : t.push("aggregate : sum, mean, count, min ou max")), n.xType !== void 0 && (n.xType === "linear" || n.xType === "time" || n.xType === "band" ? i.xType = n.xType : t.push("xType : linear, time ou band"));
	let s = Se(n.bins);
	s !== void 0 && (i.bins = Math.min(60, Math.max(2, Math.round(s))));
	for (let e of ["yMin", "yMax"]) {
		let t = Se(n[e]);
		t !== void 0 && (i[e] = t);
	}
	let c = Se(n.height);
	if (c !== void 0 && (i.height = Math.min(1200, Math.max(24, c))), typeof n.locale == "string" && be.test(n.locale) && (i.locale = n.locale), n.format && typeof n.format == "object") {
		let e = {};
		for (let r of [
			"x",
			"y",
			"value"
		]) {
			let i = n.format[r];
			i !== void 0 && (typeof i == "string" && ve.test(i) ? e[r] = i : t.push(`format.${r} refusé (formats nommés uniquement, pas de fonction)`));
		}
		i.format = e;
	}
	if (Array.isArray(n.rules)) {
		let e = [];
		for (let t of n.rules.slice(0, 8)) {
			let n = t && typeof t == "object" ? Se(t.value) : void 0;
			if (n === void 0) continue;
			let r = xe(t.label, 60);
			e.push(r ? {
				value: n,
				label: r
			} : { value: n });
		}
		i.rules = e;
	}
	return Array.isArray(n.colors) && (i.colors = n.colors.filter((e) => typeof e == "string" && ye.test(e)).slice(0, 24), i.colors.length !== n.colors.length && t.push("colors : jetons (primary, info…) ou #hex uniquement")), {
		spec: i,
		errors: t
	};
}
function F(e, t) {
	if (!t || typeof e != "object" || !e) return;
	let n = e;
	if (t in n) return n[t];
	let r = e;
	for (let e of t.split(".")) {
		if (typeof r != "object" || !r) return;
		r = r[e];
	}
	return r;
}
// src/addons/plot/layout.ts
var we = [
	"primary",
	"info",
	"success",
	"warning",
	"danger"
];
function Te(e, t) {
	let n = t?.[e % (t.length || 1)];
	if (n) return n.startsWith("#") ? n : n === "neutral" ? "var(--sc-base-500)" : `var(--sc-${n})`;
	let r = we[e % we.length], i = Math.floor(e / we.length);
	return i === 0 ? `var(--sc-${r})` : `color-mix(in oklab, var(--sc-${r}) ${i === 1 ? 62 : 40}%, var(--sc-base-content))`;
}
var Ee = (e) => typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : NaN, I = (e) => e == null ? "" : String(e);
function De(e) {
	return Array.isArray(e) ? e.filter((e) => !!e && typeof e == "object") : [];
}
function Oe(e, t) {
	let n = e.y ?? [], r = (t, n) => e.aggregate === "count" ? 1 : Ee(F(t, n)), i = (t, n) => ({
		xv: F(t, e.x),
		y: r(t, n),
		row: t,
		size: e.size ? Ee(F(t, e.size)) : void 0
	}), a;
	if (n.length > 1 || n.length === 1 && !e.series) a = n.map((e) => ({
		name: e,
		pts: t.map((t) => i(t, e))
	}));
	else {
		let r = n[0] ?? e.value;
		if (e.series) {
			let n = /* @__PURE__ */ new Map();
			for (let a of t) {
				let t = I(F(a, e.series)) || "—", o = n.get(t);
				o || n.set(t, o = []), o.push(i(a, r));
			}
			a = [...n].map(([e, t]) => ({
				name: e,
				pts: t
			}));
		} else a = [{
			name: e.aggregate === "count" ? "effectif" : r ?? "valeur",
			pts: t.map((e) => i(e, r))
		}];
	}
	return e.aggregate ? a.map((t) => ({
		name: t.name,
		pts: ke(t.pts, e.aggregate)
	})) : a;
}
function ke(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = I(t.xv), r = n.get(e);
		r || n.set(e, r = []), r.push(t);
	}
	return [...n.values()].map((e) => {
		let n = e.map((e) => e.y).filter(Number.isFinite), r = n.length ? t === "count" ? n.length : t === "mean" ? n.reduce((e, t) => e + t, 0) / n.length : t === "min" ? Math.min(...n) : t === "max" ? Math.max(...n) : n.reduce((e, t) => e + t, 0) : NaN;
		return {
			...e[0],
			y: r
		};
	});
}
function Ae(e, t) {
	if (e.xType) return e.xType;
	if (e.type === "bar" || e.type === "barh") return "band";
	let n = t.flatMap((e) => e.pts.map((e) => e.xv)).filter((e) => e != null && e !== "");
	return n.length ? n.every((e) => typeof e == "number" || typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e))) ? "linear" : n.every((e) => Number.isFinite(N(e))) ? "time" : "band" : "band";
}
var je = (e, t) => e === "time" ? typeof t == "number" ? t : N(t) : Ee(t);
function Me(e, t, n, r) {
	let i = e, a = De(t), o = i.locale ?? "fr", s = Math.max(40, Math.round(n)), c = Math.max(24, Math.round(r)), l = {
		width: s,
		height: c,
		inner: {
			x: 0,
			y: 0,
			w: s,
			h: c
		},
		xAxis: null,
		yAxis: null,
		gridX: [],
		gridY: [],
		marks: [],
		overlay: [],
		legend: [],
		scale: null,
		hits: [],
		summary: "",
		empty: !1,
		pick: () => null
	}, u = [], d = he(i.format?.value ?? i.format?.y, o), f = (e) => l.hits.push(e) - 1, p = () => (l.pick = (e, t) => Ie(l, u, e, t), l);
	if (!a.length) return l.empty = !0, l.summary = "Graphique sans données", p();
	if (i.type === "pie" || i.type === "donut") return Ne(i, a, l, f, u, d, o), p();
	if (i.type === "heatmap") return Pe(i, a, l, f, u, d, o), p();
	if (i.type === "histogram") return Fe(i, a, l, f, u, o), p();
	let m = Oe(i, a), h = Ae(i, m), g = i.type === "barh", _ = i.type === "bar" || g, v = i.type === "sparkline", y = m.map((e, t) => Te(t, i.colors));
	m.length > 1 && i.legend !== !1 && !v && (l.legend = m.map((e, t) => ({
		name: e.name,
		color: y[t]
	})));
	let b = m.reduce((e, t) => e + t.pts.length, 0);
	l.summary = `${i.title ? i.title + " : " : ""}${i.type}, ${m.length} série${m.length > 1 ? "s" : ""}, ${b} points`;
	let x = [], S = /* @__PURE__ */ new Set();
	if (h === "band") for (let e of m) for (let t of e.pts) {
		let e = I(t.xv);
		S.has(e) || (S.add(e), x.push(e));
	}
	let C = !!i.stack && (_ || i.type === "area") && m.length > 1, w = (e) => h === "band" ? I(e.xv) : String(je(h, e.xv)), T = Infinity, E = -Infinity, ee = /* @__PURE__ */ new Map(), te = /* @__PURE__ */ new Map();
	if (C) m.forEach((e, t) => {
		let n = [];
		for (let t of e.pts) {
			let e = w(t), r = ee.get(e) ?? {
				pos: 0,
				neg: 0
			}, i = Number.isFinite(t.y) ? t.y : 0;
			n.push(i >= 0 ? r.pos : r.neg), i >= 0 ? r.pos += i : r.neg += i, ee.set(e, r), E = Math.max(E, r.pos), T = Math.min(T, r.neg);
		}
		te.set(String(t), n);
	});
	else for (let e of m) for (let t of e.pts) Number.isFinite(t.y) && (T = Math.min(T, t.y), E = Math.max(E, t.y));
	Number.isFinite(T) || (T = 0, E = 1), (_ || i.type === "area") && (T = Math.min(T, 0), E = Math.max(E, 0)), i.yMin !== void 0 && (T = i.yMin), i.yMax !== void 0 && (E = i.yMax);
	let ne = he(i.format?.y, o), re = ce(T, E, g ? le(T, E, s, ne, 80) : Math.max(2, Math.round(c / 55))), D = [i.yMin ?? re.domain[0], i.yMax ?? re.domain[1]], ie = re.ticks.filter((e) => e >= D[0] - 1e-9 && e <= D[1] + 1e-9), ae = (e) => Math.max(0, ...e.map((e) => e.length)) * 6.3 + 10, O = 8, k = 8, se = 8, fe = 8;
	v ? (O = k = 3, se = fe = 4) : (g ? (O = Math.min(s * .4, ae(x)) + (i.yLabel, 0), fe = 24 + (i.yLabel ? 16 : 0)) : (O = ae(ie.map((e) => ne(e))) + (i.yLabel ? 16 : 0), fe = 24 + (i.xLabel ? 16 : 0)), g && i.xLabel && (O += 16), k = 12);
	let A = O, j = se, M = Math.max(10, s - O - k), pe = Math.max(10, c - se - fe);
	l.inner = {
		x: A,
		y: j,
		w: M,
		h: pe
	};
	let N = oe(D, g ? [A, A + M] : [j + pe, j]), P = g ? [j, j + pe] : [A, A + M], _e = he(i.format?.x, o), ve = null, ye = null, be = [];
	if (h === "band") {
		ye = de(x, P, _ ? .25 : 0);
		let e = ye;
		ve = (t) => _ ? e.center(I(t.xv)) : x.length <= 1 ? (P[0] + P[1]) / 2 : P[0] + x.indexOf(I(t.xv)) / (x.length - 1) * (P[1] - P[0]);
		let t = (t) => _ ? e.center(t) : x.length <= 1 ? (P[0] + P[1]) / 2 : P[0] + x.indexOf(t) / (x.length - 1) * (P[1] - P[0]), n = g ? 99 : Math.max(0, ...x.map((e) => e.length)), r = g ? Math.max(1, Math.floor(pe / 16)) : Math.max(1, Math.floor(M / (n * 6.3 + 12))), i = Math.ceil(x.length / r);
		be = x.map((e, t) => ({
			k: e,
			i: t
		})).filter(({ i: e }) => e % i === 0).map(({ k: e }) => ({
			pos: t(e),
			label: _e(e)
		}));
	} else {
		let e = m.flatMap((e) => e.pts.map((e) => je(h, e.xv))).filter(Number.isFinite), t = Math.min(...e), n = Math.max(...e);
		e.length || (t = 0, n = 1), t === n && (--t, n += 1);
		let r, a;
		if (h === "time") a = [t, n], r = me(t, n, Math.max(2, Math.round(M / 90))), _e = he(i.format?.x ?? "auto-date", o, r.length > 1 ? r[1] - r[0] : n - t);
		else {
			let e = le(t, n, M, _e, 70), o = ce(t, n, e);
			a = i.type === "scatter" ? o.domain : [t, n], r = ue(a[0], a[1], e);
		}
		let s = oe(a, P);
		ve = (e) => s(je(h, e.xv)), be = r.map((e) => ({
			pos: s(e),
			label: _e(e)
		})), l.gridX = be.map((e) => e.pos);
	}
	let xe = {
		ticks: ie.map((e) => ({
			pos: N(e),
			label: ne(e)
		})),
		title: g ? i.xLabel : i.yLabel
	}, Se = {
		ticks: be,
		title: g ? i.yLabel : i.xLabel
	};
	v ? (l.gridX = [], l.gridY = []) : g ? (l.xAxis = xe, l.yAxis = Se, l.gridX = i.grid === !1 ? [] : xe.ticks.map((e) => e.pos), l.gridY = []) : (l.xAxis = Se, l.yAxis = xe, l.gridY = i.grid === !1 ? [] : xe.ticks.map((e) => e.pos), i.grid !== !0 && (l.gridX = []));
	let Ce = (e, t) => g ? [t, e] : [e, t];
	N(Math.min(Math.max(0, D[0]), D[1]));
	let F = (e) => h === "band" ? e.pts : [...e.pts].sort((e, t) => je(h, e.xv) - je(h, t.xv));
	if (_) {
		let e = m.length, t = ye.bandwidth;
		m.forEach((n, r) => {
			n.pts.forEach((i, a) => {
				if (!Number.isFinite(i.y)) return;
				let o = I(i.xv), s = ye(o), c = C ? te.get(String(r))[a] ?? 0 : 0, d = N(C ? c : 0), p = N(C ? c + i.y : i.y), m = C ? t : t / e, h = C ? s : s + r * m, _ = Math.max(1, m - (C || e === 1 ? 0 : 2)), v = Math.min(d, p), b = Math.max(1, Math.abs(d - p)), x = g ? {
					x: v,
					y: h,
					w: b,
					h: _
				} : {
					x: h,
					y: v,
					w: _,
					h: b
				}, S = f({
					series: r,
					seriesName: n.name,
					label: _e(o),
					value: i.y,
					valueLabel: ne(i.y),
					row: i.row,
					x: g ? v + b : h + _ / 2,
					y: g ? h + _ / 2 : v
				});
				l.marks.push({
					k: "rect",
					...x,
					fill: y[r],
					r: 2,
					hit: S
				}), u.push({
					t: "rect",
					...x,
					hit: S
				});
			});
		});
	} else if (i.type === "scatter") {
		let e = m.flatMap((e) => e.pts.map((e) => e.size)).filter((e) => Number.isFinite(e)), t = Math.min(...e), n = Math.max(...e);
		m.forEach((e, r) => {
			for (let a of e.pts) {
				if (!Number.isFinite(a.y)) continue;
				let o = ve(a);
				if (!Number.isFinite(o)) continue;
				let s = N(a.y), c = i.size && Number.isFinite(a.size) && n > t ? 3 + Math.sqrt((a.size - t) / (n - t)) * 9 : 4, d = f({
					series: r,
					seriesName: e.name,
					label: _e(h === "band" ? I(a.xv) : je(h, a.xv)),
					value: a.y,
					valueLabel: ne(a.y),
					row: a.row,
					x: o,
					y: s
				});
				l.overlay.push({
					k: "dot",
					cx: o,
					cy: s,
					r: c,
					fill: y[r],
					hit: d
				}), u.push({
					t: "dot",
					cx: o,
					cy: s,
					r: c,
					hit: d,
					xOnly: !1
				});
			}
		});
	} else {
		let e = N(Math.min(Math.max(0, D[0]), D[1]));
		m.forEach((t, n) => {
			let r = F(t), a = [[]];
			r.forEach((e, r) => {
				if (!Number.isFinite(e.y)) {
					a[a.length - 1].length && a.push([]);
					return;
				}
				let i = ve(e), o = C ? te.get(String(n))[t.pts.indexOf(e)] ?? 0 : 0, s = C ? o + e.y : e.y;
				a[a.length - 1].push([
					i,
					N(s),
					e,
					N(o)
				]);
			});
			for (let r of a) {
				if (!r.length) continue;
				let a = ge(r.map((e) => Ce(e[0], e[1])), i.curve);
				if (i.type === "area") {
					let t = C ? [...r].reverse().map((e) => Ce(e[0], e[3])) : [Ce(r[r.length - 1][0], e), Ce(r[0][0], e)];
					l.marks.push({
						k: "path",
						d: `${a}L${t.map((e) => e.join(",")).join("L")}Z`,
						fill: y[n],
						op: .28
					});
				}
				if (l.overlay.push({
					k: "path",
					d: a,
					stroke: y[n],
					sw: v ? 1.5 : 2
				}), i.points === !0 || v && r.length) {
					let e = i.points === !0;
					for (let t of e ? r : [r[r.length - 1]]) l.overlay.push({
						k: "dot",
						cx: Ce(t[0], t[1])[0],
						cy: Ce(t[0], t[1])[1],
						r: 3,
						fill: y[n]
					});
				}
				for (let e of r) {
					let r = e[2], i = _e(h === "band" ? I(r.xv) : je(h, r.xv)), a = f({
						series: n,
						seriesName: t.name,
						label: i,
						value: r.y,
						valueLabel: ne(r.y),
						row: r.row,
						x: e[0],
						y: e[1]
					});
					u.push({
						t: "dot",
						cx: e[0],
						cy: e[1],
						r: 3,
						hit: a,
						xOnly: !0
					});
				}
			}
		});
	}
	for (let e of i.rules ?? []) {
		if (e.value < D[0] || e.value > D[1]) continue;
		let t = N(e.value), n = g ? `M${t},${j}V${j + pe}` : `M${A},${t}H${A + M}`;
		l.overlay.push({
			k: "path",
			d: n,
			stroke: "var(--sc-base-content)",
			sw: 1,
			dash: "4 3",
			op: .55
		}), e.label && l.overlay.push(g ? {
			k: "text",
			x: t + 3,
			y: j + 10,
			text: e.label,
			anchor: "start",
			cls: "rule"
		} : {
			k: "text",
			x: A + M - 2,
			y: t - 4,
			text: e.label,
			anchor: "end",
			cls: "rule"
		});
	}
	return p();
}
function Ne(e, t, n, r, i, a, o) {
	let s = e.value ?? e.y?.[0], c = /* @__PURE__ */ new Map();
	for (let n of t) {
		let t = Ee(F(n, s));
		if (!Number.isFinite(t) || t <= 0) continue;
		let r = I(F(n, e.x)) || "—", i = c.get(r);
		i ? i.v += t : c.set(r, {
			v: t,
			row: n
		});
	}
	let l = [...c.values()].reduce((e, t) => e + t.v, 0);
	if (n.summary = `${e.title ? e.title + " : " : ""}${e.type}, ${c.size} secteurs`, !(l > 0)) {
		n.empty = !0;
		return;
	}
	let { width: u, height: d } = n, f = u / 2, p = d / 2, m = Math.max(10, Math.min(u, d) / 2 - 4), h = e.type === "donut" ? m * .6 : 0, g = he("percent", o), _ = 0;
	[...c].forEach(([t, o], s) => {
		let c = o.v / l * Math.PI * 2, u = Te(s, e.colors);
		n.legend.push({
			name: t,
			color: u
		});
		let d = _ + c / 2, v = r({
			series: s,
			seriesName: t,
			label: t,
			value: o.v,
			valueLabel: a(o.v),
			share: o.v / l,
			row: o.row,
			x: f + (m + h) / 2 * Math.sin(d),
			y: p - (m + h) / 2 * Math.cos(d)
		});
		n.marks.push({
			k: "arc",
			d: P(f, p, h, m, _, _ + c),
			fill: u,
			hit: v
		}), i.push({
			t: "arc",
			cx: f,
			cy: p,
			r0: h,
			r1: m,
			a0: _,
			a1: _ + c,
			hit: v
		}), c > .35 && m > 60 && n.overlay.push({
			k: "text",
			x: f + (m + h) / 2 * Math.sin(d),
			y: p - (m + h) / 2 * Math.cos(d) + 4,
			text: g(o.v / l),
			anchor: "middle",
			cls: "slice"
		}), _ += c;
	}), e.type === "donut" && n.overlay.push({
		k: "text",
		x: f,
		y: p + 5,
		text: a(l),
		anchor: "middle",
		cls: "total"
	});
}
function Pe(e, t, n, r, i, a, o) {
	let s = e.y?.[0], c = e.value, l = [], u = [], d = [];
	for (let n of t) {
		let t = I(F(n, e.x)), r = I(F(n, s)), i = Ee(F(n, c));
		Number.isFinite(i) && (l.includes(t) || l.push(t), u.includes(r) || u.push(r), d.push({
			x: t,
			y: r,
			v: i,
			row: n
		}));
	}
	if (n.summary = `${e.title ? e.title + " : " : ""}carte de chaleur, ${l.length} × ${u.length}`, !d.length) {
		n.empty = !0;
		return;
	}
	let f = he(e.format?.x, o), p = Math.min(n.width * .3, Math.max(0, ...u.map((e) => e.length)) * 6.3 + 10), m = p, h = Math.max(10, n.width - p - 8), g = Math.max(10, n.height - 6 - 24);
	n.inner = {
		x: m,
		y: 6,
		w: h,
		h: g
	};
	let _ = de(l, [m, m + h], .06), v = de(u, [6, 6 + g], .06), y = d.map((e) => e.v), b = Math.min(...y), x = Math.max(...y);
	n.scale = {
		min: a(b),
		max: a(x)
	};
	for (let e of d) {
		let t = x === b ? 1 : (e.v - b) / (x - b), o = {
			x: _(e.x),
			y: v(e.y),
			w: _.bandwidth,
			h: v.bandwidth
		}, s = r({
			series: 0,
			seriesName: `${e.y}`,
			label: f(e.x),
			value: e.v,
			valueLabel: a(e.v),
			row: e.row,
			x: o.x + o.w / 2,
			y: o.y
		});
		n.marks.push({
			k: "rect",
			...o,
			fill: `color-mix(in oklab, var(--sc-primary) ${Math.round(8 + t * 92)}%, var(--sc-base-100))`,
			r: 2,
			hit: s
		}), i.push({
			t: "rect",
			...o,
			hit: s
		});
	}
	let S = Math.max(1, Math.floor(h / (Math.max(0, ...l.map((e) => e.length)) * 6.3 + 12))), C = Math.ceil(l.length / S), w = Math.ceil(u.length / Math.max(1, Math.floor(g / 16)));
	n.xAxis = {
		ticks: l.filter((e, t) => t % C === 0).map((e) => ({
			pos: _.center(e),
			label: f(e)
		})),
		title: e.xLabel
	}, n.yAxis = {
		ticks: u.filter((e, t) => t % w === 0).map((e) => ({
			pos: v.center(e),
			label: e
		})),
		title: e.yLabel
	};
}
function Fe(e, t, n, r, i, a) {
	let o = t.map((t) => Ee(F(t, e.x))).filter(Number.isFinite);
	if (n.summary = `${e.title ? e.title + " : " : ""}histogramme, ${o.length} valeurs`, !o.length) {
		n.empty = !0;
		return;
	}
	let s = Math.min(...o), c = Math.max(...o), l = e.bins ?? Math.min(40, Math.max(3, Math.ceil(Math.log2(o.length) + 1))), u = ce(s, c === s ? s + 1 : c, l), [d, f] = u.domain, p = (f - d) / l, m = Array(l).fill(0);
	for (let e of o) m[Math.min(l - 1, Math.max(0, Math.floor((e - d) / p)))]++;
	let h = ce(0, Math.max(...m), 4), g = he(e.format?.x, a), _ = he(e.format?.y ?? "integer", a), v = e.yLabel ?? "effectif", y = Math.max(...h.ticks.map((e) => _(e).length)) * 6.3 + 10 + 16, b = Math.max(10, n.width - y - 12), x = Math.max(10, n.height - 8 - 24 - (e.xLabel ? 16 : 0));
	n.inner = {
		x: y,
		y: 8,
		w: b,
		h: x
	};
	let S = oe([d, f], [y, y + b]), C = oe(h.domain, [8 + x, 8]), w = Te(0, e.colors);
	m.forEach((t, a) => {
		let o = S(d + a * p), s = S(d + (a + 1) * p), c = {
			x: o + .5,
			y: C(t),
			w: Math.max(1, s - o - 1),
			h: Math.max(0, 8 + x - C(t))
		}, l = r({
			series: 0,
			seriesName: e.x ?? "valeur",
			label: `${g(d + a * p)} – ${g(d + (a + 1) * p)}`,
			value: t,
			valueLabel: _(t),
			row: null,
			x: c.x + c.w / 2,
			y: c.y
		});
		n.marks.push({
			k: "rect",
			...c,
			fill: w,
			r: 1,
			hit: l
		}), i.push({
			t: "rect",
			...c,
			hit: l
		});
	}), n.xAxis = {
		ticks: u.ticks.map((e) => ({
			pos: S(e),
			label: g(e)
		})),
		title: e.xLabel
	}, n.yAxis = {
		ticks: h.ticks.map((e) => ({
			pos: C(e),
			label: _(e)
		})),
		title: v
	}, n.gridY = e.grid === !1 ? [] : n.yAxis.ticks.map((e) => e.pos);
}
function Ie(e, t, n, r) {
	for (let i of t) if (i.t === "rect" && n >= i.x && n <= i.x + i.w && r >= i.y && r <= i.y + i.h) return e.hits[i.hit];
	for (let i of t) {
		if (i.t !== "arc") continue;
		let t = n - i.cx, a = r - i.cy, o = Math.hypot(t, a);
		if (o < i.r0 || o > i.r1) continue;
		let s = Math.atan2(t, -a);
		if (s < 0 && (s += Math.PI * 2), s >= i.a0 && s <= i.a1) return e.hits[i.hit];
	}
	let i = null, a = Infinity, o = t.filter((e) => e.t === "dot" && e.xOnly);
	if (o.length) {
		let t = Infinity;
		for (let e of o) t = Math.min(t, Math.abs(e.cx - n));
		if (t <= 40) {
			for (let s of o) if (Math.abs(s.cx - n) <= t + .5) {
				let t = Math.abs(s.cy - r);
				t < a && (a = t, i = e.hits[s.hit]);
			}
		}
		if (i) return i;
	}
	for (let o of t) if (o.t === "dot" && !o.xOnly) {
		let t = Math.hypot(o.cx - n, o.cy - r);
		t <= o.r + 14 && t < a && (a = t, i = e.hits[o.hit]);
	}
	return i;
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function L(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/plot/plot.ts
var Le = "sonic-plot", Re = {
	heading: "title",
	"x-label": "xLabel",
	"y-label": "yLabel"
}, ze = {
	"format-x": "x",
	formatX: "x",
	"format-y": "y",
	formatY: "y",
	"format-value": "value",
	formatValue: "value"
};
function Be(e) {
	let t = {}, n = null;
	for (let [r, i] of Object.entries(e)) r in ze ? (n ??= {})[ze[r]] = i : t[Re[r] ?? r] = i;
	return n && (t.format = {
		...t.format && typeof t.format == "object" ? t.format : {},
		...n
	}), t;
}
var Ve = (e) => ({
	series: e.seriesName,
	label: e.label,
	value: e.value,
	...e.share === void 0 ? {} : { share: e.share },
	row: e.row
}), R = class extends s {
	constructor(...e) {
		super(...e), this.spec = null, this.specDataProvider = "", this.dataProvider = "", this.data = null, this.type = "", this.x = "", this.y = "", this.series = "", this.value = "", this.size = "", this.heading = "", this.xLabel = "", this.yLabel = "", this.curve = "", this.aggregate = "", this.stack = !1, this.points = !1, this.bins = 0, this.height = 0, this.formatX = "", this.formatY = "", this.formatValue = "", this.outDataProvider = "", this.width = 0, this.rows = [], this.dpSpec = null, this.hover = null, this.selected = null, this.cursor = -1, this.ro = null, this.unsubs = [], this.lastError = null, this.stateValue = {
			hover: null,
			selected: null,
			count: 0,
			status: "idle",
			error: null
		}, this.publishedKey = "", this.onMove = (e) => (t) => {
			let [n, r] = this.svgPoint(t), i = e.pick(n, r);
			i !== this.hover && (this.hover = i);
		}, this.onClick = (e) => (t) => {
			let [n, r] = this.svgPoint(t), i = e.pick(n, r);
			this.selected = i && this.selected && this.selected.row === i.row && this.selected.series === i.series && this.selected.label === i.label ? null : i;
		}, this.onKey = (e) => (t) => {
			let n = e.hits.length;
			if (n) {
				if (t.key === "ArrowRight" || t.key === "ArrowDown") this.cursor = (this.cursor + 1) % n;
				else if (t.key === "ArrowLeft" || t.key === "ArrowUp") this.cursor = (this.cursor - 1 + n) % n;
				else if (t.key === "Enter" || t.key === " ") {
					this.cursor >= 0 && (this.selected = this.selected === e.hits[this.cursor] ? null : e.hits[this.cursor]), t.preventDefault();
					return;
				} else if (t.key === "Escape") {
					this.cursor = -1, this.hover = null;
					return;
				} else return;
				t.preventDefault(), this.hover = e.hits[this.cursor];
			}
		};
	}
	static {
		this.styles = c`
    :host {
      display: block;
      position: relative;
      font-family: var(--sc-font-family-base, system-ui, sans-serif);
      color: var(--sc-base-content, currentColor);
      font-size: 12px;
    }
    .title {
      font-weight: 600;
      font-size: 13px;
      margin: 0 0 6px;
    }
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 14px;
      margin: 0 0 6px;
      padding: 0;
      list-style: none;
    }
    .legend li {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .legend i {
      width: 10px;
      height: 10px;
      border-radius: 2px;
      display: inline-block;
    }
    svg {
      display: block;
      width: 100%;
      overflow: visible;
      outline: none;
    }
    svg:focus-visible {
      outline: 2px solid var(--sc-primary, currentColor);
      outline-offset: 2px;
    }
    .grid {
      stroke: var(--sc-base-300, #ddd);
      stroke-width: 1;
      shape-rendering: crispEdges;
    }
    .axis {
      stroke: var(--sc-base-400, #bbb);
      stroke-width: 1;
      shape-rendering: crispEdges;
    }
    text {
      fill: var(--sc-base-content, currentColor);
      font-size: 11px;
      opacity: 0.75;
    }
    text.title-axis {
      opacity: 0.9;
    }
    text.rule,
    text.slice {
      opacity: 0.9;
    }
    text.slice {
      fill: var(--sc-primary-content, #fff);
      font-weight: 600;
    }
    text.total {
      font-size: 15px;
      font-weight: 600;
      opacity: 1;
    }
    .sel {
      stroke: var(--sc-base-content, currentColor);
      stroke-width: 2;
      fill: none;
      pointer-events: none;
    }
    .wrap {
      position: relative;
    }
    .tip {
      position: absolute;
      pointer-events: none;
      z-index: 2;
      transform: translate(-50%, calc(-100% - 8px));
      background: var(--sc-base-900, #222);
      color: var(--sc-base, #fff);
      padding: 4px 8px;
      border-radius: var(--sc-rounded-sm, 4px);
      box-shadow: var(--sc-shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.3));
      white-space: nowrap;
      line-height: 1.35;
    }
    .tip b {
      font-weight: 600;
    }
    .ramp {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 4px;
    }
    .ramp span.bar {
      flex: 0 0 120px;
      height: 8px;
      border-radius: 4px;
      background: linear-gradient(90deg, color-mix(in oklab, var(--sc-primary) 8%, var(--sc-base-100)), var(--sc-primary));
    }
    .empty {
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0.6;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.ro = new ResizeObserver((e) => {
			let t = Math.round(e[0]?.contentRect.width ?? 0);
			t && t !== this.width && (this.width = t);
		}), this.ro.observe(this), this.width = Math.round(this.getBoundingClientRect().width) || this.width;
	}
	disconnectedCallback() {
		this.ro?.disconnect(), this.ro = null;
		for (let e of this.unsubs) e();
		this.unsubs = [], super.disconnectedCallback();
	}
	willUpdate(e) {
		(e.has("dataProvider") || e.has("specDataProvider")) && this.listen();
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.dataProvider && this.unsubs.push(k(this.dataProvider, (e) => {
			let t = e;
			this.rows = Array.isArray(e) ? e : t && typeof t == "object" ? t.rows ?? t.items ?? t.data ?? [] : [], this.selected = null;
		})), this.specDataProvider && this.unsubs.push(k(this.specDataProvider, (e) => this.dpSpec = e));
	}
	effectiveSpec() {
		let e = [], t = (t, n) => {
			let r = t;
			if (typeof r == "string") {
				if (!r.trim()) return {};
				try {
					r = JSON.parse(r);
				} catch {
					return e.push(`${n} : JSON invalide`), {};
				}
			}
			return r && typeof r == "object" && !Array.isArray(r) ? r : {};
		}, n = this.dpSpec !== null && this.dpSpec !== void 0, r = { ...n ? {} : t(this.spec, "spec") };
		if (this.type && (r.type = this.type), this.x && (r.x = this.x), this.y && (r.y = this.y), this.series && (r.series = this.series), this.value && (r.value = this.value), this.size && (r.size = this.size), this.heading && (r.title = this.heading), this.xLabel && (r.xLabel = this.xLabel), this.yLabel && (r.yLabel = this.yLabel), this.curve && (r.curve = this.curve), this.aggregate && (r.aggregate = this.aggregate), this.stack && (r.stack = !0), this.points && (r.points = !0), this.bins && (r.bins = this.bins), this.height && (r.height = this.height), (this.formatX || this.formatY || this.formatValue) && (r.format = {
			...r.format,
			...this.formatX && { x: this.formatX },
			...this.formatY && { y: this.formatY },
			...this.formatValue && { value: this.formatValue }
		}), n) {
			let e = Be(t(this.dpSpec, "spec-data-provider"));
			for (let [t, n] of Object.entries(e)) n !== void 0 && (t === "format" && n && typeof n == "object" && r.format && typeof r.format == "object" ? r.format = {
				...r.format,
				...n
			} : r[t] = n);
		}
		typeof r.y == "string" && (r.y = r.y.split(",").map((e) => e.trim()).filter(Boolean));
		let i = Ce(r);
		return {
			spec: i.spec,
			errors: [...e, ...i.errors]
		};
	}
	model(e) {
		if (this.width < 20) return null;
		let t = this.data ?? this.rows, n = e.height ?? (e.type === "sparkline" ? 40 : e.type === "pie" || e.type === "donut" ? Math.min(this.width, 320) : Math.max(180, Math.min(420, Math.round(this.width * .55))));
		return Me(e, t, this.width, n);
	}
	publish(e) {
		let t = this.data ?? this.rows, n = Array.isArray(t) ? t.length : 0, r = {
			hover: this.hover ? Ve(this.hover) : null,
			selected: this.selected ? Ve(this.selected) : null,
			count: n,
			status: e ? "error" : n ? "ready" : "idle",
			error: e
		};
		this.stateValue = r, this.publishedKey = `${r.status}|${e ?? ""}|${n}`;
		let i = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		i && b(i, r);
	}
	updated(e) {
		let t = this.data ?? this.rows, n = Array.isArray(t) ? t.length : 0, r = `${this.lastError ? "error" : n ? "ready" : "idle"}|${this.lastError ?? ""}|${n}`;
		(e.has("hover") || e.has("selected") || e.has("rows") || e.has("data") || e.has("outDataProvider") || r !== this.publishedKey) && this.publish(this.lastError);
	}
	svgPoint(e) {
		let t = this.renderRoot.querySelector("svg")?.getBoundingClientRect();
		return t ? [e.clientX - t.left, e.clientY - t.top] : [0, 0];
	}
	mark(e) {
		switch (e.k) {
			case "path": return d`<path d=${e.d} fill=${e.fill ?? "none"} stroke=${e.stroke ?? "none"} stroke-width=${e.sw ?? 0} stroke-dasharray=${e.dash ?? u} opacity=${e.op ?? 1} stroke-linejoin="round" stroke-linecap="round" />`;
			case "rect": return d`<rect x=${e.x} y=${e.y} width=${e.w} height=${e.h} rx=${e.r ?? 0} fill=${e.fill} />`;
			case "dot": return d`<circle cx=${e.cx} cy=${e.cy} r=${e.r} fill=${e.fill} stroke="var(--sc-base, #fff)" stroke-width="1.5" />`;
			case "arc": return d`<path d=${e.d} fill=${e.fill} stroke="var(--sc-base, #fff)" stroke-width="1" />`;
			case "text": return d`<text x=${e.x} y=${e.y} text-anchor=${e.anchor ?? "start"} class=${e.cls ?? ""}>${e.text}</text>`;
		}
	}
	marker(e) {
		return e ? d`<circle class="sel" cx=${e.x} cy=${e.y} r="7" />` : u;
	}
	render() {
		let { spec: e, errors: t } = this.effectiveSpec();
		this.lastError = t.length ? t.join(" ; ") : null;
		let n = this.model(e);
		if (!n) return l`<div style="min-height:24px"></div>`;
		let r = e.type === "pie" || e.type === "donut", i = e.type === "sparkline", { inner: a } = n, o = n.xAxis, s = n.yAxis, c = this.hover;
		return l`
      ${e.title && !i ? l`<div class="title" part="title">${e.title}</div>` : u}
      ${n.legend.length && e.legend !== !1 ? l`<ul class="legend" part="legend">${n.legend.map((e) => l`<li><i style="background:${e.color}"></i>${e.name}</li>`)}</ul>` : u}
      <div class="wrap">
      ${n.empty ? l`<div class="empty" style="height:${e.height ?? 120}px" part="empty">Aucune donnée</div>` : l`<svg
            viewBox="0 0 ${n.width} ${n.height}"
            height=${n.height}
            role="img"
            aria-label=${n.summary}
            tabindex="0"
            @pointermove=${this.onMove(n)}
            @pointerleave=${() => this.hover = null}
            @click=${this.onClick(n)}
            @keydown=${this.onKey(n)}
            @blur=${() => this.cursor = -1}
          >
            ${n.gridY.map((e) => d`<line class="grid" x1=${a.x} x2=${a.x + a.w} y1=${e} y2=${e} />`)}
            ${n.gridX.map((e) => d`<line class="grid" x1=${e} x2=${e} y1=${a.y} y2=${a.y + a.h} />`)}
            ${n.marks.map((e) => this.mark(e))}
            ${!r && !i && o ? d`<line class="axis" x1=${a.x} x2=${a.x + a.w} y1=${a.y + a.h} y2=${a.y + a.h} />` : u}
            ${!r && !i && s ? d`<line class="axis" x1=${a.x} x2=${a.x} y1=${a.y} y2=${a.y + a.h} />` : u}
            ${o ? o.ticks.map((e) => d`<text x=${e.pos} y=${a.y + a.h + 15} text-anchor="middle">${e.label}</text>`) : u}
            ${s ? s.ticks.map((e) => d`<text x=${a.x - 6} y=${e.pos + 4} text-anchor="end">${e.label}</text>`) : u}
            ${o?.title ? d`<text class="title-axis" x=${a.x + a.w / 2} y=${n.height - 3} text-anchor="middle">${o.title}</text>` : u}
            ${s?.title ? d`<text class="title-axis" transform=${`translate(11 ${a.y + a.h / 2}) rotate(-90)`} text-anchor="middle">${s.title}</text>` : u}
            ${n.overlay.map((e) => this.mark(e))}
            ${this.marker(this.selected)}${this.marker(c)}
          </svg>`}
      ${c ? l`<div class="tip" part="tooltip" style="left:${c.x}px;top:${c.y}px">
            ${n.legend.length || r ? l`<b>${c.seriesName}</b> · ` : u}${c.label} <b>${c.valueLabel}</b>${c.share === void 0 ? u : l` (${Math.round(c.share * 1e3) / 10} %)`}
          </div>` : u}
      </div>
      ${n.scale ? l`<div class="ramp" part="scale"><span>${n.scale.min}</span><span class="bar"></span><span>${n.scale.max}</span></div>` : u}
    `;
	}
};
L([p({ type: Object })], R.prototype, "spec", void 0), L([p({
	type: String,
	attribute: "spec-data-provider"
})], R.prototype, "specDataProvider", void 0), L([p({
	type: String,
	attribute: "data-provider"
})], R.prototype, "dataProvider", void 0), L([p({ type: Array })], R.prototype, "data", void 0), L([p({ type: String })], R.prototype, "type", void 0), L([p({ type: String })], R.prototype, "x", void 0), L([p({ type: String })], R.prototype, "y", void 0), L([p({ type: String })], R.prototype, "series", void 0), L([p({ type: String })], R.prototype, "value", void 0), L([p({ type: String })], R.prototype, "size", void 0), L([p({ type: String })], R.prototype, "heading", void 0), L([p({
	type: String,
	attribute: "x-label"
})], R.prototype, "xLabel", void 0), L([p({
	type: String,
	attribute: "y-label"
})], R.prototype, "yLabel", void 0), L([p({ type: String })], R.prototype, "curve", void 0), L([p({ type: String })], R.prototype, "aggregate", void 0), L([p({ type: Boolean })], R.prototype, "stack", void 0), L([p({ type: Boolean })], R.prototype, "points", void 0), L([p({ type: Number })], R.prototype, "bins", void 0), L([p({ type: Number })], R.prototype, "height", void 0), L([p({
	type: String,
	attribute: "format-x"
})], R.prototype, "formatX", void 0), L([p({
	type: String,
	attribute: "format-y"
})], R.prototype, "formatY", void 0), L([p({
	type: String,
	attribute: "format-value"
})], R.prototype, "formatValue", void 0), L([p({
	type: String,
	attribute: "out-data-provider"
})], R.prototype, "outDataProvider", void 0), L([h()], R.prototype, "width", void 0), L([h()], R.prototype, "rows", void 0), L([h()], R.prototype, "dpSpec", void 0), L([h()], R.prototype, "hover", void 0), L([h()], R.prototype, "selected", void 0), L([h()], R.prototype, "cursor", void 0), R = L([f(Le)], R);
// src/shared/gestures.ts
function He(e) {
	return e === "capture" || e === "cooperative" ? e : "auto";
}
function Ue(e) {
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
function We(e, t) {
	return e === "cooperative" || e === "auto" && Ue(t);
}
function Ge(e, t, n) {
	let r = We(n, e), i = r ? "pan-y" : "none";
	e.style.touchAction = i;
	for (let e of t) e && (e.style.touchAction = i);
	return r;
}
function Ke(e, t) {
	return e && !t.ctrlKey && !t.metaKey;
}
// src/addons/interactive/registry.ts
var qe = /* @__PURE__ */ new Map();
function Je(e) {
	qe.set(e.id, e);
}
function Ye(e) {
	qe.delete(e);
}
function z(e, t) {
	let n = qe.get(e);
	n && n.dispatch({
		...t,
		t: t.t ?? performance.now()
	});
}
// src/shared/algo/fsm.ts
function Xe(e, t) {
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n) return;
		n = n[e];
	}
	return n;
}
function Ze(e, t) {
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
function Qe(e, t) {
	if (!e) return !0;
	for (let [n, r] of Object.entries(e)) if (!Ze(Xe(t, n), r)) return !1;
	return !0;
}
function $e(e, t, n, r) {
	let i = e && typeof e == "object" ? e : {}, a = i.states ?? {}, o = typeof t == "string" && t ? t : String(i.initial ?? ""), s = typeof n == "string" ? n : n?.type;
	if (typeof s != "string") return o;
	for (let e of [o, "*"]) {
		let t = a[e]?.on?.[s];
		if (t !== void 0) for (let e of Array.isArray(t) ? t : [t]) {
			if (typeof e == "string") return e;
			if (e && typeof e == "object" && typeof e.target == "string" && Qe(e.when, r)) return e.target;
		}
	}
	return o;
}
// src/shared/algo/grid.ts
var et = 65536, tt = /* @__PURE__ */ new Map(), nt = 16;
function rt(e, t) {
	return e == null ? null : typeof e == "string" ? t === "rows" ? [...e] : [e] : Array.isArray(e) ? e.map((e) => typeof e == "number" ? e : String(e)) : typeof e == "number" ? [e] : null;
}
function it(e) {
	return JSON.stringify([
		e.walls ?? null,
		e.costs ?? null,
		e.opaque ?? null,
		!!e.diag,
		!!e.cut
	]);
}
function at(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function B(e, t = {}) {
	if (!Array.isArray(e) || !e.length) throw Error("grille : liste de lignes attendue");
	let n = at(t), r = typeof e[0] == "string" ? "rows" : "matrix", i = r === "rows" ? e.join("\n") : JSON.stringify(e), a = `${r}|${it(n)}|${i}`, o = tt.get(a);
	if (o) return tt.delete(a), tt.set(a, o), o;
	let s = e.length, c = 0;
	for (let t of e) {
		let e = r === "rows" ? String(t).length : Array.isArray(t) ? t.length : 0;
		e > c && (c = e);
	}
	if (!c) throw Error("grille : lignes vides");
	if (c * s > 65536) throw Error(`grille trop grande : ${c}×${s} (${et} cases au plus)`);
	let l = new Set(rt(n.walls, r) ?? (r === "rows" ? ["#"] : [1])), u = rt(n.opaque, r), d = u ? new Set(u) : l, f = n.costs && typeof n.costs == "object" ? n.costs : {}, p = c * s, m = new Int32Array(p), h = new Float32Array(p), g = new Uint8Array(p), _ = [], v = /* @__PURE__ */ new Map(), y = [], b = [], x = Infinity, S = (e) => {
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
	return tt.set(a, w), tt.size > nt && tt.delete(tt.keys().next().value), w;
}
function ot(e) {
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
function st(e) {
	if (Array.isArray(e) && e.length && (Array.isArray(e[0]) || e[0] && typeof e[0] == "object")) {
		let t = [];
		for (let n of e) {
			let e = ot(n);
			e && t.push(e);
		}
		return t;
	}
	let t = ot(e);
	return t ? [t] : [];
}
function ct(e, t, n) {
	return t >= 0 && n >= 0 && t < e.w && n < e.h;
}
var lt = [
	1,
	0,
	-1,
	0
], ut = [
	0,
	1,
	0,
	-1
], dt = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], ft = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function pt(e, t, n) {
	let r = e.w, i = e.h, a = e.cost, o = t % r, s = (t - o) / r, c = e.diag ? 8 : 4;
	for (let t = 0; t < c; t++) {
		let c = o + dt[t], l = s + ft[t];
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
function mt(e, t, n) {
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
function ht(e, t, n = e.values) {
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
function gt(e, t) {
	let n = t % e.w;
	return [n, (t - n) / e.w];
}
// src/shared/algo/ops.ts
function _t(e, t, n = {}) {
	if (!ct(e, t[0], t[1])) return [];
	let r = e.w, i = e.h, a = t[1] * r + t[0], o = n.match === "walkable";
	if (o && e.cost[a] === Infinity) return [];
	let s = e.code[a], c = Math.max(1, Math.min(n.max ?? Infinity, r * i)), l = new Uint8Array(r * i), u = new Int32Array(r * i), d = 0, f = 0;
	u[f++] = a, l[a] = 1;
	let p = n.diag ? 8 : 4;
	for (; d < f && f < c;) {
		let t = u[d++], n = t % r, a = (t - n) / r;
		for (let t = 0; t < p; t++) {
			let d = n + dt[t], p = a + ft[t];
			if (d < 0 || p < 0 || d >= r || p >= i) continue;
			let m = p * r + d;
			if (!l[m] && !(o ? e.cost[m] === Infinity : e.code[m] !== s) && (l[m] = 1, u[f++] = m, f >= c)) break;
		}
	}
	return Array.from(u.subarray(0, f));
}
function vt(e, t = {}) {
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
		let n = o(t), r = d.get(n), [i, a] = gt(e, t);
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
function yt(e, t, n = 4096) {
	let r = e.values.indexOf(t), i = [];
	if (r < 0) return i;
	for (let t = 0; t < e.code.length && i.length < n; t++) e.code[t] === r && i.push(gt(e, t));
	return i;
}
function bt(e, t = 3, n = {}) {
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
		if (ct(e, u, d) && e.code[d * e.w + u] === l) continue;
		let f = 1;
		for (; ct(e, c + t * f, i + n * f) && e.code[(i + n * f) * e.w + c + t * f] === l;) f++;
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
function xt(e, t, n = "down") {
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
function St(e) {
	let t = /^\s*B([0-8]*)\s*\/\s*S([0-8]*)\s*$/i.exec(e), n = Array(9).fill(!1), r = Array(9).fill(!1);
	if (!t) throw Error(`règle d'automate invalide : ${e} (ex. B3/S23)`);
	for (let e of t[1]) n[+e] = !0;
	for (let e of t[2]) r[+e] = !0;
	return {
		born: n,
		survive: r
	};
}
function Ct(e, t, n, r, i = !1, a = !1) {
	let o = new Uint8Array(t * n);
	for (let s = 0; s < n; s++) for (let c = 0; c < t; c++) {
		let l = 0;
		for (let r = 0; r < 8; r++) {
			let o = c + dt[r], u = s + ft[r];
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
function wt(e, t, n = 256) {
	return [Math.max(1, Math.min(n, Math.floor(Number(e) || 0))), Math.max(1, Math.min(n, Math.floor(Number(t) || 0)))];
}
function Tt(e, t, n, r = "backtracker") {
	let [i, a] = wt(e, t, 127), o = i * 2 + 1, s = a * 2 + 1, c = new Uint8Array(o * s), l = (e, t) => (2 * t + 1) * o + 2 * e + 1, u = (e, t) => c[l(e, t)] = 1, d = (e, t, n, r) => {
		u(e, t), u(n, r), c[(t + r + 1) * o + (e + n + 1)] = 1;
	}, f = i * a, p = (e) => {
		let t = e % i, n = (e - t) / i, r = [];
		for (let e = 0; e < 4; e++) {
			let o = t + lt[e], s = n + ut[e];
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
		kt(r, n);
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
function Et(e, t, n, r = .45, i = 4, a = "B5678/S45678", o = !0) {
	let [s, c] = wt(e, t), l = new Uint8Array(s * c);
	for (let e = 0; e < c; e++) for (let t = 0; t < s; t++) l[e * s + t] = +(t === 0 || e === 0 || t === s - 1 || e === c - 1 || n.next() < r);
	let u = St(a);
	for (let e = 0; e < Math.min(20, i); e++) l = Ct(l, s, c, u, !1, !0);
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
					let o = n + lt[t], u = a + ut[t];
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
function Dt(e, t, n, r = {}) {
	let [i, a] = wt(e, t), o = Math.max(3, Math.floor(r.min ?? 4)), s = Math.max(o, Math.floor(r.max ?? 10)), c = Math.max(1, Math.min(8, Math.floor(r.depth ?? 4))), l = new Uint8Array(i * a), u = [], d = (e, t) => {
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
function Ot(e, t, n, r, i = 2e3, a = 20) {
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
function kt(e, t) {
	for (let n = e.length - 1; n > 0; n--) {
		let r = t.int(n + 1), i = e[n];
		e[n] = e[r], e[r] = i;
	}
	return e;
}
function At(e, t) {
	let n = 0;
	for (let t of e) t > 0 && (n += t);
	if (!(n > 0)) return -1;
	let r = t.next() * n;
	for (let t = 0; t < e.length; t++) if (e[t] > 0 && (r -= e[t], r < 0)) return t;
	for (let t = e.length - 1; t >= 0; t--) if (e[t] > 0) return t;
	return -1;
}
function jt(e, t) {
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
var Mt = class {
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
}, Nt = 1e5, Pt = /* @__PURE__ */ new WeakMap();
function Ft(e) {
	if (!e || typeof e != "object") throw Error("graphe : objet attendu");
	let t = Pt.get(e);
	if (t) return t;
	let n = [], r = /* @__PURE__ */ new Map(), i = [], a = (e) => {
		let t = String(e), a = r.get(t);
		return a === void 0 && (a = n.length, r.set(t, a), n.push(t), i.push([])), a;
	}, o = 0, s = (e, t, n, r) => {
		let s = n == null ? 1 : Number(n);
		if (!(s >= 0) || !Number.isFinite(s)) return;
		if (++o > 1e5) throw Error(`graphe trop grand (${Nt} arêtes au plus)`);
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
	return Pt.set(e, l), l;
}
function It(e, t, n = Infinity, r) {
	let i = e.names.length, a = new Float64Array(i).fill(Infinity), o = new Int32Array(i).fill(-1), s = new Mt(64);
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
function Lt(e, t, n) {
	let r = Ft(e), i = r.index.get(String(t)), a = new Set((Array.isArray(n) ? n : [n]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0));
	if (i === void 0 || !a.size) return {
		found: !1,
		path: [],
		cost: null
	};
	let { dist: o, prev: s, end: c } = It(r, [i], Infinity, a);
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
function Rt(e, t, n) {
	let r = Ft(e), { dist: i } = It(r, (Array.isArray(t) ? t : [t]).map((e) => r.index.get(String(e))).filter((e) => e !== void 0), n), a = {};
	return i.forEach((e, t) => {
		e !== Infinity && (a[r.names[t]] = e);
	}), a;
}
function zt(e) {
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
var Bt = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function Vt(e, t) {
	let n = e[0] - t[0], r = e[1] - t[1];
	return (Math.abs(n) + Math.abs(r) + Math.abs(n + r)) / 2;
}
function Ht(e) {
	return Bt.map(([t, n]) => [e[0] + t, e[1] + n]);
}
function Ut(e, t) {
	let n = -e - t, r = Math.round(e), i = Math.round(t), a = Math.round(n), o = Math.abs(r - e), s = Math.abs(i - t), c = Math.abs(a - n);
	return o > s && o > c ? r = -i - a : s > c && (i = -r - a), [r + 0, i + 0];
}
function Wt(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t)));
	if (n === 0) return [[e[0], e[1]]];
	let r = [], i = [e[0] + Bt[4][0] * n, e[1] + Bt[4][1] * n];
	for (let e = 0; e < 6; e++) for (let t = 0; t < n; t++) r.push(i), i = [i[0] + Bt[e][0], i[1] + Bt[e][1]];
	return r;
}
function Gt(e, t) {
	let n = Math.max(0, Math.min(200, Math.floor(t))), r = [];
	for (let t = 0; t <= n; t++) r.push(...Wt(e, t));
	return r;
}
function Kt(e, t) {
	let n = Vt(e, t), r = [], i = e[0] + 1e-6, a = e[1] + 1e-6, o = t[0] + 1e-6, s = t[1] + 1e-6;
	for (let e = 0; e <= n; e++) {
		let t = n === 0 ? 0 : e / n;
		r.push(Ut(i + (o - i) * t, a + (s - a) * t));
	}
	return r;
}
function qt(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? [t * 1.5 * r, t * Math.sqrt(3) * (i + r / 2)] : [t * Math.sqrt(3) * (r + i / 2), t * 1.5 * i];
}
function Jt(e, t, n = "pointy") {
	let [r, i] = e;
	return n === "flat" ? Ut(2 / 3 * r / t, (-r / 3 + Math.sqrt(3) / 3 * i) / t) : Ut((Math.sqrt(3) / 3 * r - i / 3) / t, 2 / 3 * i / t);
}
// src/shared/algo/interp.ts
var Yt = 1.70158, Xt = Yt * 1.525, Zt = 2.70158, Qt = 2 * Math.PI / 3, $t = 2 * Math.PI / 4.5;
function en(e) {
	let t = 7.5625, n = 2.75;
	return e < 1 / n ? t * e * e : e < 2 / n ? t * (e -= 1.5 / n) * e + .75 : e < 2.5 / n ? t * (e -= 2.25 / n) * e + .9375 : t * (e -= 2.625 / n) * e + .984375;
}
var tn = {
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
	inBack: (e) => Zt * e ** 3 - Yt * e * e,
	outBack: (e) => 1 + Zt * (e - 1) ** 3 + Yt * (e - 1) ** 2,
	inOutBack: (e) => e < .5 ? (2 * e) ** 2 * (7.189819 * e - Xt) / 2 : ((2 * e - 2) ** 2 * (3.5949095 * (e * 2 - 2) + Xt) + 2) / 2,
	inElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : -(2 ** (10 * e - 10)) * Math.sin((e * 10 - 10.75) * Qt),
	outElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : 2 ** (-10 * e) * Math.sin((e * 10 - .75) * Qt) + 1,
	inOutElastic: (e) => e === 0 ? 0 : e === 1 ? 1 : e < .5 ? -(2 ** (20 * e - 10) * Math.sin((20 * e - 11.125) * $t)) / 2 : 2 ** (-20 * e + 10) * Math.sin((20 * e - 11.125) * $t) / 2 + 1,
	inBounce: (e) => 1 - en(1 - e),
	outBounce: en,
	inOutBounce: (e) => e < .5 ? (1 - en(1 - 2 * e)) / 2 : (1 + en(2 * e - 1)) / 2,
	smoothstep: (e) => e * e * (3 - 2 * e),
	smootherstep: (e) => e * e * e * (e * (e * 6 - 15) + 10)
};
function nn(e, t) {
	let n = tn[e];
	if (!n) throw Error(`courbe inconnue : ${e} (${Object.keys(tn).join(", ")})`);
	return n(Math.min(1, Math.max(0, t)));
}
var rn = (e, t, n) => e + (t - e) * n;
function an(e, t, n, r, i, a = !1) {
	let o = n === t ? 0 : (e - t) / (n - t);
	return a && (o = Math.min(1, Math.max(0, o))), r + (i - r) * o;
}
function on(e, t, n) {
	let r = Math.abs(n);
	return e < t ? Math.min(t, e + r) : Math.max(t, e - r);
}
function sn(e, t) {
	let n = (t - e) % 360;
	return n > 180 && (n -= 360), n <= -180 && (n += 360), n;
}
var cn = (e, t, n) => e + sn(e, t) * n;
function ln(e, t, n, r, i, a = Infinity) {
	let o = Math.max(1e-4, r), s = 2 / o, c = s * i, l = 1 / (1 + c + .48 * c * c + .235 * c * c * c), u = e - t, d = a * o;
	u = Math.min(d, Math.max(-d, u));
	let f = e - u, p = (n + s * u) * i, m = (n - s * p) * l, h = f + (u + p) * l;
	return t - e > 0 == h > t && (h = t, m = (h - t) / Math.max(i, 1e-6)), {
		value: h,
		velocity: m
	};
}
// src/shared/algo/sight.ts
function un(e, t, n = 4096) {
	let [r, i] = e, [a, o] = t, s = Math.abs(a - r), c = -Math.abs(o - i), l = r < a ? 1 : -1, u = i < o ? 1 : -1, d = s + c, f = [];
	for (let e = 0; e <= n && (f.push([r, i]), r !== a || i !== o); e++) {
		let e = 2 * d;
		e >= c && (d += c, r += l), e <= s && (d += s, i += u);
	}
	return f;
}
function dn(e, t, n, r = "see") {
	let i = un(t, n), a = r === "walk" ? i.length : i.length - 1;
	for (let t = 1; t < a; t++) {
		let [n, a] = i[t];
		if (!ct(e, n, a)) return !1;
		let o = a * e.w + n;
		if (r === "see" ? e.opaque[o] : e.cost[o] === Infinity) return !1;
	}
	if (r === "walk" && e.diag && !e.cut) for (let t = 1; t < i.length; t++) {
		let [n, r] = i[t - 1], [a, o] = i[t];
		if (n !== a && r !== o && (e.cost[r * e.w + a] === Infinity || e.cost[o * e.w + n] === Infinity)) return !1;
	}
	return !0;
}
var fn = [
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
function pn(e, t, n) {
	let r = new Uint8Array(e.w * e.h), [i, a] = t;
	if (!ct(e, i, a)) return r;
	r[a * e.w + i] = 1;
	let o = Math.max(0, Math.min(512, n)), s = (o + .5) * (o + .5), c = (t, n) => !ct(e, t, n) || e.opaque[n * e.w + t] === 1, l = (t, n, u, d, f, p, m) => {
		if (n < u) return;
		let h = 0;
		for (let g = t; g <= o; g++) {
			let t = !1;
			for (let _ = -g, v = -g; _ <= 0; _++) {
				let y = (_ - .5) / (v + .5), b = (_ + .5) / (v - .5);
				if (n < b) continue;
				if (u > y) break;
				let x = i + _ * d + v * f, S = a + _ * p + v * m;
				_ * _ + v * v <= s && ct(e, x, S) && (r[S * e.w + x] = 1), t ? c(x, S) ? h = b : (t = !1, n = h) : c(x, S) && g < o && (t = !0, l(g + 1, n, y, d, f, p, m), h = b);
			}
			if (t) break;
		}
	};
	for (let [e, t, n, r] of fn) l(1, 1, 0, e, t, n, r);
	return r;
}
// src/shared/algo/path.ts
var mn = 65536, hn = new Mt(1024), gn = /* @__PURE__ */ new Float64Array(), _n = /* @__PURE__ */ new Int32Array(), vn = /* @__PURE__ */ new Uint32Array(), yn = /* @__PURE__ */ new Uint32Array(), bn = 0;
function xn(e) {
	gn.length < e && (gn = new Float64Array(e), _n = new Int32Array(e), vn = new Uint32Array(e), yn = new Uint32Array(e), bn = 0), bn = bn + 1 >>> 0, bn === 0 && (vn.fill(0), yn.fill(0), bn = 1);
}
function Sn(e, t, n, r = mn) {
	let { w: i, h: a, diag: o, cut: s } = e, c = i * a, l = {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	};
	if (!t.length || !n.length) return l;
	xn(c);
	let u = gn, d = _n, f = vn, p = yn, m = bn, h = n.map((e) => e % i), g = n.map((e) => (e - e % i) / i), _ = new Set(n), v = e.minCost > 0 ? e.minCost : 1, y = (e) => {
		let t = e % i, n = (e - t) / i, r = Infinity;
		for (let e = 0; e < h.length; e++) {
			let i = Math.abs(t - h[e]), a = Math.abs(n - g[e]), s = o ? i + a + (Math.SQRT2 - 2) * Math.min(i, a) : i + a;
			s < r && (r = s);
		}
		return r * v;
	};
	hn.clear();
	for (let e of t) e < 0 || e >= c || (u[e] = 0, d[e] = -1, f[e] = m, hn.push(e, y(e)));
	let b = 0, x = -1;
	for (; hn.size && b < r;) {
		let t = hn.pop();
		if (p[t] === m) continue;
		if (p[t] = m, b++, _.has(t)) {
			x = t;
			break;
		}
		let n = t % i, r = (t - n) / i, c = u[t], l = o ? 8 : 4;
		for (let o = 0; o < l; o++) {
			let l = n + Cn[o], h = r + wn[o];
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
			(f[g] !== m || v < u[g]) && (f[g] = m, u[g] = v, d[g] = t, hn.push(g, v + y(g) * 1.0000001));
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
var Cn = [
	1,
	0,
	-1,
	0,
	1,
	-1,
	-1,
	1
], wn = [
	0,
	1,
	0,
	-1,
	1,
	1,
	-1,
	-1
];
function Tn(e) {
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
function En(e, t) {
	return ct(e, t[0], t[1]) ? t[1] * e.w + t[0] : -1;
}
function Dn(e, t, n, r = mn) {
	let i = En(e, t), a = n.map((t) => En(e, t)).filter((t) => t >= 0 && e.cost[t] !== Infinity);
	return i < 0 ? {
		found: !1,
		cells: [],
		cost: Infinity,
		visited: 0
	} : Sn(Tn(e), [i], a, r);
}
function On(e, t) {
	if (t.length < 3) return t.slice();
	let n = [t[0]], r = t[0];
	for (let i = 2; i < t.length; i++) dn(e, gt(e, r), gt(e, t[i]), "walk") || (r = t[i - 1], n.push(r));
	return n.push(t[t.length - 1]), n;
}
function kn(e, t, n = Infinity) {
	let r = e.w * e.h, i = new Float64Array(r).fill(Infinity), a = new Mt(256);
	for (let n of t) {
		let t = En(e, n);
		t < 0 || e.cost[t] === Infinity || (i[t] = 0, a.push(t, 0));
	}
	for (; a.size;) {
		let t = a.peekPriority(), r = a.pop();
		t > i[r] || pt(e, r, (e, r) => {
			let o = t + r;
			o <= n && o < i[e] && (i[e] = o, a.push(e, o));
		});
	}
	return i;
}
var An = /* @__PURE__ */ new Map(), jn = 8;
function Mn(e, t) {
	let n = `${e.key}|${t.map((e) => e.join(",")).join(";")}`, r = An.get(n);
	return r ? (An.delete(n), An.set(n, r), r) : (r = kn(e, t), An.set(n, r), An.size > jn && An.delete(An.keys().next().value), r);
}
function Nn(e, t, n, r = !1) {
	let i = En(e, n);
	if (i < 0 || !Number.isFinite(t[i]) || !r && t[i] === 0) return n;
	let a = i, o = r ? -t[i] : t[i], s = Infinity;
	return pt(e, i, (e, n) => {
		let c = t[e];
		if (!Number.isFinite(c)) return;
		let l = r ? -c : c;
		(l < o - 1e-9 || a !== i && Math.abs(l - o) <= 1e-9 && n < s) && (a = e, o = l, s = n);
	}), gt(e, a);
}
function Pn(e, t, n) {
	let r = kn(e, [t], n), i = [];
	for (let t = 0; t < r.length; t++) if (r[t] !== Infinity) {
		let [n, a] = gt(e, t);
		i.push([
			n,
			a,
			Math.round(r[t] * 1e3) / 1e3
		]);
	}
	return i;
}
// src/shared/algo/rng.ts
var V = class {
	constructor(e) {
		this.seed = Fn(e);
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
function Fn(e) {
	if (typeof e == "string") {
		let t = 2166136261;
		for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
		return t >>> 0;
	}
	let t = Number(e);
	return Number.isFinite(t) ? t >>> 0 : 0;
}
// src/shared/algo/board.ts
var In = [
	[1, 0],
	[0, 1],
	[1, 1],
	[1, -1]
];
function Ln(e, t, n, r = {}) {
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
	for (let e = 0; e < a; e++) for (let t = 0; t < o; t++) for (let [n, r] of In) {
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
function Rn(e, t = e.cells) {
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
function zn(e, t, n) {
	let r = t[n], i = n % e.w, a = (n - i) / e.w;
	for (let [n, o] of In) {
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
function Bn(e, t = e.cells) {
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
function Vn(e, t, n) {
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
var Hn = 1e9;
function Un(e, t = 12, n = 40) {
	let r = e.cells.slice(), i = performance.now(), a = 0, o = !1, s = /* @__PURE__ */ new Map(), c = (t, l, u, d, f) => {
		if (!(++a & 63) && performance.now() - i > n && (o = !0), o) return 0;
		let p = Bn(e, r);
		if (!p.length) return 0;
		if (l === 0) return Vn(e, r, t);
		let m = l > 2 ? r.join("") + t : "";
		if (m) {
			let e = s.get(m);
			if (e && e.d >= l) return e.v;
		}
		let h = -Infinity;
		for (let n of p) {
			r[n] = t;
			let i = zn(e, r, n) ? Hn - f : -c(3 - t, l - 1, -d, -u, f + 1);
			if (r[n] = 0, o) return 0;
			if (i > h && (h = i), i > u && (u = i), u >= d) break;
		}
		return m && s.size < 2e5 && s.set(m, {
			d: l,
			v: h
		}), h;
	}, l = Bn(e, r);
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
		let n = zn(e, r, t);
		if (r[t] = 0, n) return {
			move: t,
			score: Hn,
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
function Wn(e, t, n = 3e3, r = 40) {
	let i = Bn(e), a = (t, n, r, i, a) => ({
		move: t,
		parent: n,
		kids: [],
		untried: a ? [] : Bn(e, i),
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
			n = i, l[n.move] = n.who, zn(e, l, n.move) && (r = n.who);
		}
		if (!r && n.untried.length) {
			let i = t.int(n.untried.length), o = n.untried[i];
			n.untried[i] = n.untried[n.untried.length - 1], n.untried.pop();
			let s = 3 - n.who;
			l[o] = s;
			let c = zn(e, l, o), u = a(o, n, s, l, c);
			n.kids.push(u), n = u, c && (r = s);
		}
		let i = 3 - n.who;
		if (!r) {
			if (e.gravity) for (; !r;) {
				let n = Bn(e, l);
				if (!n.length) break;
				let a = n[t.int(n.length)];
				l[a] = i, zn(e, l, a) && (r = i), i = 3 - i;
			}
			else {
				let n = 0;
				for (let e = 0; e < l.length; e++) l[e] || (u[n++] = e);
				for (; !r && n;) {
					let a = t.int(n), o = u[a];
					u[a] = u[--n], l[o] = i, zn(e, l, o) && (r = i), i = 3 - i;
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
function Gn(e, t, n, r, i = 0, a = "euclid") {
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
function Kn(e) {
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
function qn(e) {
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
function Jn(e, t) {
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
var Yn = [
	1,
	0,
	-1,
	0
], Xn = [
	0,
	1,
	0,
	-1
];
function Zn(e, t, n, r, i = {}) {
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
			let c = t + Yn[r], u = e + Xn[r];
			i.wrapSample && (c = (c + o) % o, u = (u + a) % a), u < 0 || u >= a || c < 0 || c >= s[u].length || (f[r][n] |= 1 << l.get(s[u][c]));
		}
	}
	let p = d === 32 ? 4294967295 : (1 << d) - 1, m = u.map((e) => Math.log(e)), h = t * n, g = Math.max(1, Math.min(20, i.tries ?? 8)), _ = (e) => (e -= e >>> 1 & 1431655765, e = (e & 858993459) + (e >>> 2 & 858993459), (e + (e >>> 4) & 252645135) * 16843009 >>> 24);
	for (let e = 0; e < g; e++) {
		let e = new Uint32Array(h).fill(p >>> 0), a = 0, o = 0;
		for (let e = 0; e < d; e++) a += u[e], o += u[e] * m[e];
		let s = new Float64Array(h).fill(a), g = new Float64Array(h).fill(o), v = new Uint8Array(h).fill(d), y = new Float64Array(h);
		for (let e = 0; e < h; e++) y[e] = r.next() * 1e-6;
		let b = [], x = (e) => Math.log(s[e]) - g[e] / s[e] + y[e], S = new Mt(h * 2), C = !0, w = (t, n) => {
			let r = (e[t] & n) >>> 0;
			if (r === e[t]) return !0;
			for (let n = (e[t] & ~r) >>> 0; n; n &= n - 1) {
				let e = 31 - Math.clz32(n & -n);
				s[t] -= u[e], g[t] -= u[e] * m[e];
			}
			return e[t] = r, v[t] = _(r), r ? (v[t] > 1 && S.push(t, x(t)), b.push(t), !0) : !1;
		}, T = () => {
			for (; b.length;) {
				let r = b.pop(), a = r % t, o = (r - a) / t;
				for (let s = 0; s < 4; s++) {
					let c = a + Yn[s], l = o + Xn[s];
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
		})), C &&= T(), !C)) return null;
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
			C = w(t, 1 << o) && T();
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
var Qn = (e) => Math.round(e * 100) / 100 + 0;
function $n(e, t, n = {}) {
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
		let t = er(e.map((t, n) => {
			let r = e[(n + 1) % e.length];
			return [(t[0] + r[0]) / 2, (t[1] + r[1]) / 2];
		}));
		if (t.length < 3) continue;
		let n = nr(t);
		if (Math.abs(n) < S) continue;
		let r = t;
		for (let e = 0; e < C; e++) r = tr(r);
		w.push({
			points: r.map(([e, t]) => [Qn(e * y + b), Qn(t * y + x)]),
			hole: n < 0,
			depth: 0,
			area: Qn(Math.abs(n) * y * y)
		});
	}
	for (let e of w) {
		let t = e.points[0], n = 0;
		for (let r of w) r !== e && r.area > e.area && rr(t, r.points) && n++;
		e.depth = n;
	}
	return w.sort((e, t) => e.depth - t.depth || t.area - e.area);
}
function er(e) {
	let t = e.length, n = [];
	for (let r = 0; r < t; r++) {
		let i = e[(r - 1 + t) % t], a = e[r], o = e[(r + 1) % t];
		(a[0] - i[0]) * (o[1] - a[1]) - (a[1] - i[1]) * (o[0] - a[0]) !== 0 && n.push(a);
	}
	return n;
}
function tr(e) {
	let t = [], n = e.length;
	for (let r = 0; r < n; r++) {
		let i = e[r], a = e[(r + 1) % n];
		t.push([i[0] * .75 + a[0] * .25, i[1] * .75 + a[1] * .25], [i[0] * .25 + a[0] * .75, i[1] * .25 + a[1] * .75]);
	}
	return t;
}
function nr(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = e[(n + 1) % e.length];
		t += r[0] * i[1] - i[0] * r[1];
	}
	return -t / 2;
}
function rr(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let [a, o] = t[r], [s, c] = t[i];
		o > e[1] != c > e[1] && e[0] < (s - a) * (e[1] - o) / (c - o) + a && (n = !n);
	}
	return n;
}
// src/shared/algo/jsonata.ts
var H = (e) => at(e), U = (e, t) => Number.isFinite(Number(e)) && e !== null && e !== "" ? Number(e) : t, ir = (e, t) => t.map((t) => gt(e, t)), ar = (e, t) => {
	let n = ot(e);
	if (!n) throw Error(`${t} : case [x, y] attendue`);
	return n;
}, or = (e) => Math.round(e * 1e3) / 1e3, sr = (e, t) => e.kind === "rows" ? String(t ?? "").slice(0, 1) || " " : typeof t == "number" ? t : String(t);
function cr(e, t, n, r, i) {
	let a = [];
	for (let o = 0; o < n; o++) {
		let n = "";
		for (let a = 0; a < t; a++) n += e[o * t + a] ? r : i;
		a.push(n);
	}
	return a;
}
function lr(e, t, n) {
	let r = B(e, n), i = ot(t);
	if (!(!i || i[0] < 0 || i[1] < 0 || i[0] >= r.w || i[1] >= r.h)) return r.values[r.code[i[1] * r.w + i[0]]];
}
function ur(e, t, n) {
	let r = B(e), i = /* @__PURE__ */ new Map();
	for (let e of st(t)) e[0] >= 0 && e[1] >= 0 && e[0] < r.w && e[1] < r.h && i.set(e[1] * r.w + e[0], sr(r, n));
	return mt(e, r, i);
}
function dr(e, t) {
	let n = B(e);
	return yt(n, sr(n, t));
}
function fr(e, t, n) {
	let r = B(e, n), i = H(n);
	return ir(r, _t(r, ar(t, "$gridFlood"), {
		diag: !!i.diag,
		match: i.match === "walkable" ? "walkable" : "same",
		max: U(i.max, Infinity)
	}));
}
function pr(e, t, n, r) {
	let i = B(e, r), a = H(r), o = sr(i, n), s = _t(i, ar(t, "$gridFill"), {
		diag: !!a.diag,
		match: a.match === "walkable" ? "walkable" : "same",
		max: U(a.max, Infinity)
	});
	return mt(e, i, new Map(s.map((e) => [e, o])));
}
function mr(e, t) {
	let n = B(e, t), r = H(t), i = r.values == null ? null : (Array.isArray(r.values) ? r.values : n.kind === "rows" ? [...String(r.values)] : [r.values]).map((e) => sr(n, e)), { labels: a, list: o } = vt(n, {
		diag: !!r.diag,
		values: i
	}), s = o.map((e) => ({ ...e }));
	if (r.cells) {
		let e = s.map(() => []);
		for (let t = 0; t < a.length; t++) a[t] >= 0 && e[a[t]].length < 4096 && e[a[t]].push(gt(n, t));
		s.forEach((t, n) => t.cells = e[n]);
	}
	return s;
}
function hr(e, t, n, r) {
	let i = B(e, r), a = H(r), o = Dn(i, ar(t, "$gridPath"), st(n), Math.min(mn, U(a.maxVisits, mn))), s = o.found && a.smooth ? On(i, o.cells) : o.cells;
	return {
		found: o.found,
		path: ir(i, s),
		cost: o.found ? or(o.cost) : null,
		visited: o.visited
	};
}
function gr(e, t, n) {
	let r = B(e, n), i = kn(r, st(t), U(H(n).max, Infinity)), a = [];
	for (let e = 0; e < r.h; e++) {
		let t = [];
		for (let n = 0; n < r.w; n++) {
			let a = i[e * r.w + n];
			t.push(a === Infinity ? -1 : or(a));
		}
		a.push(t);
	}
	return a;
}
function _r(e, t, n, r) {
	let i = B(e, r);
	return Nn(i, Mn(i, st(n)), ar(t, "$gridNext"), !!H(r).flee);
}
function vr(e, t, n, r) {
	return Pn(B(e, r), ar(t, "$gridReach"), U(n, 0));
}
function yr(e, t) {
	return un(ar(e, "$gridLine"), ar(t, "$gridLine"));
}
function br(e, t, n, r) {
	return dn(B(e, r), ar(t, "$gridSight"), ar(n, "$gridSight"), H(r).walk ? "walk" : "see");
}
function xr(e, t, n, r) {
	let i = B(e, r), a = H(r), o = pn(i, ar(t, "$gridFov"), U(n, 8));
	if (a.as === "mask") {
		let e = String(a.on ?? "1").slice(0, 1) || "1", t = String(a.off ?? "0").slice(0, 1) || "0";
		return Array.isArray(a.into) && a.into.forEach((t, n) => {
			let r = String(t);
			for (let t = 0; t < Math.min(r.length, i.w) && n < i.h; t++) r[t] === e && (o[n * i.w + t] = 1);
		}), cr(o, i.w, i.h, e, t);
	}
	let s = [];
	for (let e = 0; e < o.length; e++) o[e] && s.push(gt(i, e));
	return s;
}
function Sr(e, t, n) {
	let r = B(e), i = H(n), a = i.ignore == null ? [] : (Array.isArray(i.ignore) ? i.ignore : r.kind === "rows" ? [...String(i.ignore)] : [i.ignore]).map((e) => sr(r, e));
	return bt(r, U(t, 3), {
		diag: !!i.diag,
		ignore: a
	});
}
function Cr(e, t, n, r) {
	let i = B(e, r), a = n === "up" || n === "left" || n === "right" ? n : "down", o = xt(i, sr(i, t), a);
	return o ? ht(i, o) : e;
}
function wr(e, t, n) {
	let r = B(e), i = H(n), a = sr(r, i.alive ?? (r.kind === "rows" ? "#" : 1)), o = sr(r, i.dead ?? (r.kind === "rows" ? "." : 0)), s = r.values.indexOf(a), c = new Uint8Array(r.w * r.h);
	for (let e = 0; e < c.length; e++) c[e] = +(r.code[e] === s);
	let l = St(typeof t == "string" && t ? t : "B3/S23"), u = Math.max(1, Math.min(64, Math.floor(U(i.steps, 1))));
	for (let e = 0; e < u; e++) c = Ct(c, r.w, r.h, l, !!i.wrap, i.edge === "alive");
	return ht(r, c, [o, a]);
}
function Tr(e, t) {
	let n = H(t), r = B(e, t), i;
	if (n.values == null) i = (e) => r.cost[e] === Infinity;
	else {
		let e = (Array.isArray(n.values) ? n.values : r.kind === "rows" ? [...String(n.values)] : [n.values]).map((e) => sr(r, e)), t = new Set(e.map((e) => r.values.indexOf(e)).filter((e) => e >= 0));
		i = (e) => t.has(r.code[e]);
	}
	let a = Array.isArray(n.offset) ? [U(n.offset[0], 0), U(n.offset[1], 0)] : void 0, o = $n(r, i, {
		border: n.border === "fill" ? "fill" : "empty",
		smooth: U(n.smooth, 2),
		scale: U(n.scale, 1),
		offset: a,
		minArea: U(n.minArea, 0)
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
			z: U(s.z, 0) + e.depth
		};
		return s.stroke && (n.stroke = s.stroke), s.line != null && (n.line = s.line), s.layer && (n.layer = s.layer), n;
	});
}
function Er(e, t, n, r) {
	return cr(e, t, n, String(r.floor ?? ".").slice(0, 1) || ".", String(r.wall ?? "#").slice(0, 1) || "#");
}
function Dr(e, t, n, r) {
	let i = H(r), a = [
		"backtracker",
		"prim",
		"kruskal",
		"wilson"
	].includes(String(i.algo)) ? i.algo : "backtracker", o = Tt(e, t, new V(n), a);
	return Er(o.open, o.w, o.h, i);
}
function Or(e, t, n, r) {
	let i = H(r), a = Math.max(1, Math.min(256, Math.floor(U(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(U(t, 1))));
	return Er(Et(a, o, new V(n), U(i.fill, .45), U(i.steps, 4), typeof i.rule == "string" ? i.rule : void 0, i.keep !== "all"), a, o, i);
}
function kr(e, t, n, r) {
	let i = H(r), a = Dt(e, t, new V(n), {
		min: U(i.min, 4),
		max: U(i.max, 10),
		depth: U(i.depth, 4)
	});
	return {
		rows: Er(a.floor, a.w, a.h, i),
		rooms: a.rooms
	};
}
function Ar(e, t, n, r, i) {
	return Ot(e, t, n, new V(r), U(H(i).max, 2e3));
}
function jr(t, n, a) {
	let o = H(a), s = new V(o.seed ?? 0).next() * 1e3, c = U(o.scale, 1), l = Math.max(1, Math.min(8, Math.floor(U(o.octaves, 4)))), u = U(t, 0) * c + s, d = U(n, 0) * c - s * .7;
	return or(o.kind === "ridge" ? e(u, d, l) : o.kind === "warp" ? r(u, d, U(o.warp, .8), l) : i(u, d, s * .37, l));
}
function Mr(e, t, n) {
	let r = H(n), i = Math.max(1, Math.min(256, Math.floor(U(e, 1)))), a = Math.max(1, Math.min(256, Math.floor(U(t, 1)))), o = U(r.scale, .1), s = Array.isArray(r.levels) ? r.levels.filter(Array.isArray).map((e) => [U(e[0], Infinity), String(e[1] ?? "?").slice(0, 1)]) : null, c = {
		...r,
		scale: o
	}, l = [];
	for (let e = 0; e < a; e++) if (s) {
		let t = "";
		for (let n = 0; n < i; n++) {
			let r = jr(n, e, c), i = s.find(([e]) => r < e) ?? s[s.length - 1];
			t += i ? i[1] : "?";
		}
		l.push(t);
	} else {
		let t = [];
		for (let n = 0; n < i; n++) t.push(jr(n, e, c));
		l.push(t);
	}
	return l;
}
function Nr(e, t, n, r, i) {
	if (!Array.isArray(e) || !e.length) throw Error("$genWfc : exemple attendu (lignes de texte)");
	let a = H(i), o = Math.max(1, Math.min(128, Math.floor(U(t, 1)))), s = Math.max(1, Math.min(128, Math.floor(U(n, 1)))), c = Array.isArray(a.fixed) ? a.fixed.map(String) : void 0, l = Zn(e.map(String), o, s, new V(r), {
		periodic: !!a.periodic,
		wrapSample: !!a.wrapSample,
		fixed: c,
		tries: U(a.tries, 8)
	});
	if (!l) throw Error(c ? "$genWfc : cases imposées incompatibles avec l'exemple" : "$genWfc : pas de solution trouvée (autre graine, exemple plus riche)");
	return l;
}
function Pr(e, t, n, r) {
	let i = H(r), a = Math.max(1, Math.min(256, Math.floor(U(e, 1)))), o = Math.max(1, Math.min(256, Math.floor(U(t, 1)))), s = Gn(a, o, new V(n), U(i.count, 8), U(i.relax, 0), i.metric === "manhattan" ? "manhattan" : "euclid"), c = [...String(i.values ?? "abcdefghijklmnopqrstuvwxyz")], l = [];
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
function Fr(e, t) {
	if (!Array.isArray(e)) throw Error(`${t} : liste de points [x, y] attendue`);
	return e.map((e) => {
		let t = Array.isArray(e) ? e : [e?.x, e?.y];
		return [U(t[0], 0), U(t[1], 0)];
	});
}
function Ir(e) {
	let t = Kn(Fr(e, "$delaunay"));
	return {
		triangles: t,
		edges: qn(t)
	};
}
function Lr(e) {
	let t = Fr(e, "$mst");
	if (t.length < 2) return [];
	let n = t.length === 2 ? [[0, 1]] : qn(Kn(t));
	if (!n.length) {
		let e = t.map((e, t) => t).sort((e, n) => t[e][0] - t[n][0] || t[e][1] - t[n][1]);
		n = e.slice(1).map((t, n) => [e[n], t]);
	}
	let r = n.map(([e, n]) => [
		e,
		n,
		Math.hypot(t[e][0] - t[n][0], t[e][1] - t[n][1])
	]);
	return Jn(t.length, r).map(([e, t, n]) => [
		e,
		t,
		or(n)
	]);
}
function Rr(e) {
	return {
		n: e.n == null ? void 0 : U(e.n, 3),
		gravity: !!e.gravity,
		empty: typeof e.empty == "string" ? e.empty : void 0
	};
}
var zr = (e, t) => [t % e.w, Math.floor(t / e.w)];
function Br(e, t) {
	let n = typeof t.empty == "string" ? t.empty.slice(0, 1) : ".";
	for (let t of Array.isArray(e) ? e : []) for (let e of String(t)) if (e !== n) return e;
	return "x";
}
function Vr(e, t) {
	let n = H(t), r = Ln(e, Br(e, n), void 0, Rr(n)), i = Rn(r);
	return {
		winner: i.who ? r.chars[i.who] : null,
		line: i.line.map((e) => zr(r, e)),
		draw: !i.who && !Bn(r).length
	};
}
function Hr(e, t) {
	let n = H(t), r = Ln(e, Br(e, n), void 0, Rr(n));
	return Rn(r).who ? [] : Bn(r).map((e) => zr(r, e));
}
function Ur(e, t, n, r) {
	let i = H(r), a = String(n ?? "x").slice(0, 1), o = Ln(e, a, void 0, Rr(i)), s = U(Array.isArray(t) ? t[0] : t, -1), c = -1;
	if (o.gravity) {
		for (let e = o.h - 1; e >= 0; e--) if (s >= 0 && s < o.w && !o.cells[e * o.w + s]) {
			c = e * o.w + s;
			break;
		}
	} else {
		let e = ot(t);
		e && e[0] >= 0 && e[1] >= 0 && e[0] < o.w && e[1] < o.h && !o.cells[e[1] * o.w + e[0]] && (c = e[1] * o.w + e[0]);
	}
	return c < 0 ? e : mt(e, B(e), /* @__PURE__ */ new Map([[c, a]]));
}
function Wr(e, t, n) {
	let r = H(n), i = Ln(e, String(t ?? "x").slice(0, 1), typeof r.opponent == "string" ? r.opponent : void 0, Rr(r));
	if (Rn(i).who) return null;
	let a = Bn(i);
	if (!a.length) return null;
	let o = Math.max(1, Math.min(200, U(r.ms, 40))), s;
	if (r.algo === "mcts") {
		let e = i.cells, t = -1;
		for (let n of [1, 2]) {
			for (let r of a) {
				e[r] = n;
				let a = Rn(i, e).who === n;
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
		} : Wn(i, new V(r.seed ?? 1), Math.max(1, Math.min(1e5, U(r.iterations, 3e3))), o);
	} else s = Un(i, Math.max(1, Math.min(20, U(r.depth, 12))), o);
	if (s.move < 0) return null;
	let c = Math.abs(s.score) >= 1e8 ? s.score > 0 ? "win" : "loss" : or(s.score);
	return {
		move: zr(i, s.move),
		column: s.move % i.w,
		score: c,
		depth: s.depth,
		nodes: s.nodes
	};
}
function Gr(e, t) {
	let n = new V(t), r = Array.isArray(e) ? e.slice() : [];
	return kt(r, n), {
		value: r,
		seed: n.seed
	};
}
function Kr(e, t, n) {
	let r = new V(t), i = Array.isArray(e) ? e : [];
	if (!i.length) return {
		value: null,
		index: -1,
		seed: r.seed
	};
	let a;
	return a = Array.isArray(n) ? At(i.map((e, t) => U(n[t], 0)), r) : typeof n == "string" ? At(i.map((e) => U(e?.[n], 0)), r) : r.int(i.length), {
		value: a >= 0 ? i[a] : null,
		index: a,
		seed: r.seed
	};
}
function qr(e, t, n) {
	let r = new V(n), i = Array.isArray(e) ? e.slice() : [];
	return i.length || (i = kt(Array.isArray(t) ? t.slice() : [], r)), {
		value: i.length ? i.shift() : null,
		bag: i,
		seed: r.seed
	};
}
function Jr(e, t) {
	let n = new V(t);
	return {
		...jt(String(e ?? ""), n),
		seed: n.seed
	};
}
var Yr = (e, t) => ar(e, t);
function Xr(e, t) {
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
function Zr(e) {
	let t = (t, n) => e.registerFunction(t, n);
	t("gridGet", lr), t("gridSet", ur), t("gridFind", dr), t("gridFlood", fr), t("gridFill", pr), t("gridRegions", mr), t("gridPath", hr), t("gridDistance", gr), t("gridNext", _r), t("gridReach", vr), t("gridLine", yr), t("gridSight", br), t("gridFov", xr), t("gridMatches", Sr), t("gridFall", Cr), t("gridLife", wr), t("gridContours", Tr), t("overwrite", Xr), t("genMaze", Dr), t("genCave", Or), t("genDungeon", kr), t("genPoisson", Ar), t("genNoise", Mr), t("noise", jr), t("genWfc", Nr), t("genVoronoi", Pr), t("delaunay", Ir), t("mst", Lr), t("boardWinner", Vr), t("boardMoves", Hr), t("boardPlay", Ur), t("boardBest", Wr), t("shuffled", Gr), t("pick", Kr), t("bag", qr), t("roll", Jr), t("lerp", (e, t, n) => rn(U(e, 0), U(t, 0), U(n, 0))), t("remap", (e, t, n, r, i, a) => an(U(e, 0), U(t, 0), U(n, 1), U(r, 0), U(i, 1), !!a)), t("ease", (e, t) => nn(String(e ?? "linear"), U(t, 0))), t("approach", (e, t, n) => on(U(e, 0), U(t, 0), U(n, 0))), t("angleDelta", (e, t) => sn(U(e, 0), U(t, 0))), t("angleLerp", (e, t, n) => cn(U(e, 0), U(t, 0), U(n, 0))), t("damp", (e, t, n, r, i, a) => ln(U(e, 0), U(t, 0), U(n, 0), U(r, .2), U(i, 1 / 60), U(a, Infinity)));
	let n = Math.PI / 180, r = (e) => Number.isFinite(e) ? Math.round(e * 1e6) / 1e6 + 0 : e;
	t("sin", (e) => r(Math.sin(U(e, 0) * n))), t("cos", (e) => r(Math.cos(U(e, 0) * n))), t("tan", (e) => r(Math.tan(U(e, 0) * n))), t("asin", (e) => r(Math.asin(Math.max(-1, Math.min(1, U(e, 0)))) / n)), t("acos", (e) => r(Math.acos(Math.max(-1, Math.min(1, U(e, 0)))) / n)), t("atan2", (e, t) => r(Math.atan2(U(e, 0), U(t, 0)) / n)), t("polar", (e, t, i, a) => {
		let o = U(e, 0), s = U(t, 0) * n;
		return [r(U(i, 0) + o * Math.cos(s)), r(U(a, 0) + o * Math.sin(s))];
	}), t("fsm", $e), t("hexDistance", (e, t) => Vt(Yr(e, "$hexDistance"), Yr(t, "$hexDistance"))), t("hexNeighbors", (e) => Ht(Yr(e, "$hexNeighbors"))), t("hexRing", (e, t) => Wt(Yr(e, "$hexRing"), U(t, 1))), t("hexRange", (e, t) => Gt(Yr(e, "$hexRange"), U(t, 1))), t("hexLine", (e, t) => Kt(Yr(e, "$hexLine"), Yr(t, "$hexLine"))), t("hexToPixel", (e, t, n) => qt(Yr(e, "$hexToPixel"), U(t, 1), n === "flat" ? "flat" : "pointy").map(or)), t("hexFromPixel", (e, t, n) => {
		let r = Array.isArray(e) ? e : [0, 0];
		return Jt([U(r[0], 0), U(r[1], 0)], U(t, 1), n === "flat" ? "flat" : "pointy");
	}), t("graphPath", Lt), t("graphReach", (e, t, n) => Rt(e, t, U(n, Infinity))), t("topoSort", zt);
}
// src/addons/interactive/helpers.ts
function Qr(e) {
	let t = ((Number(e) || 0) >>> 0) + 1831565813 >>> 0, n = t;
	return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), {
		value: ((n ^ n >>> 14) >>> 0) / 4294967296,
		seed: t
	};
}
function $r(e, t) {
	let n = Qr(e), r = Math.max(1, Math.floor(Number(t) || 1));
	return {
		value: Math.floor(n.value * r),
		seed: n.seed
	};
}
function ei(e, t, n) {
	let r = Number(e), i = Number(t), a = Number(n);
	return Math.min(a, Math.max(i, r));
}
function ti(e) {
	let t = Math.max(0, Math.min(1e4, Math.floor(Number(e) || 0)));
	return Array.from({ length: t }, (e, t) => t);
}
function ni(e, t, n) {
	let r = String(t ?? "").split(".").filter(Boolean);
	if (!r.length) return n;
	let i = (e) => Array.isArray(e) ? e.slice() : e && typeof e == "object" ? { ...e } : e, a = i(e ?? {}), o = a;
	for (let e = 0; e < r.length - 1; e++) {
		let t = r[e], n = o[t];
		o[t] = i(n ?? (/^\d+$/.test(r[e + 1]) ? [] : {})), o = o[t];
	}
	return o[r[r.length - 1]] = n, a;
}
function ri(e, t, n = 0) {
	let r = Math.max(0, Math.min(256, Math.floor(Number(e) || 0))), i = Math.max(0, Math.min(256, Math.floor(Number(t) || 0))), a = Number(n) || 0;
	return Array.from({ length: i }, () => Array.from({ length: r }, () => a));
}
function ii(e) {
	if (!Array.isArray(e) || !e.length) return [];
	let t = e, n = t.length, r = Array.isArray(t[0]) ? t[0].length : 0, i = Array.from({ length: r }, () => Array.from({ length: n }, () => 0));
	for (let e = 0; e < n; e++) {
		let a = t[e];
		if (Array.isArray(a)) for (let t = 0; t < r; t++) i[t][n - 1 - e] = Number(a[t]) || 0;
	}
	return i;
}
function ai(e) {
	e.registerFunction("rand", Qr), e.registerFunction("randInt", $r), e.registerFunction("clamp", ei), e.registerFunction("range", ti), e.registerFunction("set", ni), e.registerFunction("matrix", ri), e.registerFunction("rotate", ii), Zr(e), e.registerFunction("mondePlace", n), e.registerFunction("mondeRemove", o), e.registerFunction("mondeParams", t), e.registerFunction("mondeAdd", async (e, t, n) => (await import("./edit-add-JSjpaUP7.js")).mondeAdd(e, t, n)), e.registerFunction("mondeTurn", async (e, t, n, r) => (await import("./edit-add-JSjpaUP7.js")).mondeTurn(e, t, n, r));
}
// src/shared/perf.ts
var oi = /* @__PURE__ */ new Map(), si = 0;
function ci(e, t) {
	if (si === 0 || !Number.isFinite(t) || t < 0) return;
	let n = oi.get(e);
	n ? (n.n++, n.sum += t, t > n.max && (n.max = t)) : oi.set(e, {
		n: 1,
		sum: t,
		max: t
	});
}
// src/addons/interactive/store.ts
var li = "sonic-store", ui = 262144, di = 8, fi = 5, pi = 60, mi = () => new Promise((e) => {
	if (typeof document > "u" || document.hidden) return e();
	let t = setTimeout(e, 60);
	requestAnimationFrame(() => setTimeout(() => (clearTimeout(t), e())));
}), W = class extends s {
	constructor(...e) {
		super(...e), this.id = "", this.dataProvider = "", this.initial = null, this.reducer = "", this.maxStateBytes = ui, this.budgetMs = di, this.history = 0, this.persist = "", this.historySkip = "", this.latest = "", this.pending = "", this.saveTimer = null, this.unwatchWrites = null, this.state = null, this.queue = [], this.evals = 0, this.draining = !1, this.compiled = null, this.historyStack = [], this.lastError = null, this.bootAction = "";
	}
	static {
		this.styles = c`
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
		this.unwatchWrites?.(), this.unwatchWrites = null, this.saveTimer && (clearTimeout(this.saveTimer), this.saveTimer = null, this.save()), this.id && Ye(this.id), super.disconnectedCallback();
	}
	updated(e) {
		if (e.has("id") || e.has("reducer") || e.has("initial") || e.has("dataProvider")) {
			let t = e.get("id");
			typeof t == "string" && t && t !== this.id && Ye(t), this.bootstrap();
		}
	}
	dpId() {
		return (this.dataProvider || this.id || "").trim();
	}
	bootstrap() {
		if (!this.id) return;
		this.compileReducer(), this.state = vi(this.restore() ?? this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish(), this.watchExternalWrites(), Je({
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
				let t = x(e);
				ai(t), t.assign("random", () => {
					throw Error("$random interdit dans un reducer (utiliser $rand)");
				}), t.assign("now", () => {
					throw Error("$now interdit dans un reducer (utiliser $action.t)");
				}), t.assign("shuffle", () => {
					throw Error("$shuffle interdit dans un reducer (utiliser $shuffled(liste, graine))");
				}), this.compiled = t;
			} catch (e) {
				this.fail(hi(e));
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
					e && (b(e, { on: !0 }), await mi());
					let t = this.queue.shift();
					await this.apply(t), e && b(e, { on: !1 });
				}
			} finally {
				this.draining = !1;
			}
		}
	}
	syncFromProvider() {
		let e = this.dpId();
		if (e) try {
			this.state = gi(this.state, y(e));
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
			ci(`store:${this.id || "?"}`, a);
			let o = this.evals++ < fi ? Math.max(this.budgetMs, pi) : this.budgetMs;
			if (a > o) {
				this.fail(`budget ${o}ms dépassé (${a.toFixed(1)}ms) : action « ${e.type} » ignorée, augmenter budget-ms`);
				return;
			}
			if (i === void 0) return;
			let s = vi(i);
			if (bi(s) > this.maxStateBytes) {
				this.fail(`état trop gros (max ${this.maxStateBytes} octets)`);
				return;
			}
			this.history > 0 && !this.skipsHistory(e.type) && (this.historyStack.push(this.state), this.historyStack.length > this.history && this.historyStack.shift()), this.state = s, this.lastError = null, this.publish();
		} catch (e) {
			this.fail(hi(e));
		}
	}
	reset() {
		this.state = vi(this.clone(this.initial)), this.historyStack = [], this.lastError = null, this.publish();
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
		b(e, t), this.scheduleSave();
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
			let t = g.get(e), n = !0, r = () => {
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
		z(this.id, e);
	}
	render() {
		return l``;
	}
};
L([p({ type: String })], W.prototype, "id", void 0), L([p({ type: String })], W.prototype, "dataProvider", void 0), L([p({ type: Object })], W.prototype, "initial", void 0), L([p({ type: String })], W.prototype, "reducer", void 0), L([p({
	type: Number,
	attribute: "max-state-bytes"
})], W.prototype, "maxStateBytes", void 0), L([p({
	type: Number,
	attribute: "budget-ms"
})], W.prototype, "budgetMs", void 0), L([p({ type: Number })], W.prototype, "history", void 0), L([p({ type: String })], W.prototype, "persist", void 0), L([p({
	type: String,
	attribute: "history-skip"
})], W.prototype, "historySkip", void 0), L([p({ type: String })], W.prototype, "latest", void 0), L([p({ type: String })], W.prototype, "pending", void 0), L([p({
	type: String,
	attribute: "boot-action"
})], W.prototype, "bootAction", void 0), W = L([f(li)], W);
function hi(e) {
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
function gi(e, t) {
	if (!e || typeof e != "object" || Array.isArray(e) || !t || typeof t != "object" || Array.isArray(t)) return e;
	let n = { ...t };
	return delete n.lastError, C() === S.Off ? vi(n) : JSON.parse(JSON.stringify(n));
}
function _i(e) {
	if (Array.isArray(e)) return !0;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function vi(e) {
	if (typeof e != "object" || !e) return typeof e == "number" ? Number.isFinite(e) ? e === 0 ? 0 : e : null : e;
	if (Object.isFrozen(e)) return e;
	if (!_i(e)) return vi(JSON.parse(JSON.stringify(e)));
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) {
		let n = e[t];
		e[t] = n === void 0 || typeof n == "function" || typeof n == "symbol" ? null : vi(n);
	}
	else {
		let t = e;
		for (let e of Object.keys(t)) {
			let n = t[e];
			n === void 0 || typeof n == "function" || typeof n == "symbol" ? delete t[e] : t[e] = vi(n);
		}
	}
	return Object.freeze(e);
}
var yi = /* @__PURE__ */ new WeakMap();
function bi(e) {
	if (e == null) return 4;
	if (typeof e == "string") return JSON.stringify(e).length;
	if (typeof e != "object") return String(JSON.stringify(e)).length;
	let t = yi.get(e);
	if (t !== void 0) return t;
	let n = 2;
	if (Array.isArray(e)) for (let t = 0; t < e.length; t++) n += +!!t + bi(e[t]);
	else {
		let t = !0;
		for (let r of Object.keys(e)) n += +!t + JSON.stringify(r).length + 1 + bi(e[r]), t = !1;
	}
	return Object.isFrozen(e) && yi.set(e, n), n;
}
// src/shared/media/control.ts
var xi = class {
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
function Si(e) {
	return typeof e == "boolean" ? e : void 0;
}
function Ci(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// src/addons/interactive/keyboard.ts
var wi = "sonic-keyboard", Ti = 256, Ei = 6e4;
function Di(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, Ti)) if (typeof r == "string" && r) n[e] = r;
	else if (r && typeof r == "object" && typeof r.type == "string" && r.type) {
		let { type: t, payload: i } = r;
		n[e] = i === void 0 ? { type: t } : {
			type: t,
			payload: i
		};
	}
	return n;
}
function Oi(e) {
	let t = e;
	if (typeof t == "string") try {
		t = JSON.parse(t);
	} catch {
		return null;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return null;
	let n = {};
	for (let [e, r] of Object.entries(t).slice(0, Ti)) {
		if (!Array.isArray(r) || r.length < 2) continue;
		let [t, i] = [Number(r[0]), Number(r[1])];
		Number.isFinite(t) && Number.isFinite(i) && (n[e] = [Math.min(Ei, Math.max(0, t)), Math.min(Ei, Math.max(0, i))]);
	}
	return n;
}
function ki(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = Di(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = Oi(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	for (let e of ["keyup", "disabled"]) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = Si(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var Ai = class extends s {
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
		this.styles = c`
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
			keymap: Di(this.keymap) ?? {},
			repeat: Oi(this.repeat) ?? {},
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
			t && this.unsubs.push(k(t, (t) => {
				let { settings: n, invalid: r } = ki(t);
				e === "control" ? this.fromControl = n : this.fromParams = n, this.invalid[e] = r, this.settings().disabled && this.releaseAll(), this.publish();
			}));
		}
	}
	publish() {
		let e = this.outDataProvider.trim();
		if (!e) return;
		let t = this.getState(), n = JSON.stringify(t);
		n !== this.published && (this.published = n, b(e, t));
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
		}, n === "repeat" && this.publish(), this.target && z(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return this.scope === "focus" ? l`<slot></slot>` : l``;
	}
};
L([p({ type: String })], Ai.prototype, "target", void 0), L([p({ type: Object })], Ai.prototype, "keymap", void 0), L([p({ type: String })], Ai.prototype, "scope", void 0), L([p({ type: Object })], Ai.prototype, "repeat", void 0), L([p({ type: Boolean })], Ai.prototype, "keyup", void 0), L([p({
	type: Boolean,
	attribute: "dispatch-event"
})], Ai.prototype, "dispatchEventFlag", void 0), L([p({ type: Boolean })], Ai.prototype, "disabled", void 0), L([p({ type: String })], Ai.prototype, "control", void 0), L([p({ type: String })], Ai.prototype, "params", void 0), L([p({
	type: String,
	attribute: "out-data-provider"
})], Ai.prototype, "outDataProvider", void 0), Ai = L([f(wi)], Ai);
// src/shared/device/rumble.ts
var ji = (e, t) => {
	let n = Number(e);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : t;
};
function Mi(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.duration ?? t.ms), r = t.pad, i = r == null || r === "" ? void 0 : Number(r);
	return {
		duration: Number.isFinite(n) && n > 0 ? Math.min(5e3, Math.round(n)) : 200,
		strong: ji(t.strong, .8),
		weak: ji(t.weak, .5),
		pad: i !== void 0 && Number.isInteger(i) && i >= 0 ? i : void 0
	};
}
function Ni(e) {
	let t = e;
	if (!t) return !1;
	let n = t.vibrationActuator;
	return n && typeof n.playEffect == "function" ? !Array.isArray(n.effects) || n.effects.includes("dual-rumble") : typeof t.hapticActuators?.[0]?.pulse == "function";
}
async function Pi(e, t) {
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
async function Fi(e) {
	let t = e, n = t.vibrationActuator;
	try {
		n && typeof n.reset == "function" ? await n.reset() : typeof t.hapticActuators?.[0]?.pulse == "function" && await t.hapticActuators[0].pulse(0, 1);
	} catch {}
}
function Ii(e) {
	return e === void 0 ? "Aucune manette visible : appuyer sur un de ses boutons pour la montrer au navigateur." : `Aucune manette n° ${e} : appuyer sur un de ses boutons pour la montrer au navigateur.`;
}
var Li = class {
	constructor(e) {
		this.onChange = e, this.seq = 0, this.running = 0;
	}
	get active() {
		return this.running > 0;
	}
	async play(e, t) {
		let n = ++this.seq, r = e.map((e) => Pi(e, t));
		this.running = e.length, this.onChange();
		let i = await Promise.allSettled(r);
		n === this.seq && (this.running = 0, this.onChange());
		let a = i.find((e) => e.status === "rejected");
		if (a) throw a.reason;
	}
	async stop(e) {
		this.seq++, await Promise.all(e.map((e) => Fi(e))), this.running = 0, this.onChange();
	}
	reset() {
		this.seq++, this.running = 0;
	}
}, Ri = "sonic-gamepad";
function zi(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	if (t.deadzone !== void 0 && t.deadzone !== null && t.deadzone !== "") {
		let e = typeof t.deadzone == "boolean" ? void 0 : Ci(t.deadzone, 0, .95);
		e === void 0 ? r.push("deadzone") : n.deadzone = e;
	}
	if (t.keymap !== void 0 && t.keymap !== null) {
		let e = Di(t.keymap);
		e ? n.keymap = e : r.push("keymap");
	}
	if (t.repeat !== void 0 && t.repeat !== null) {
		let e = Oi(t.repeat);
		e ? n.repeat = e : r.push("repeat");
	}
	return {
		settings: n,
		invalid: r
	};
}
var Bi = {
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
}, Vi = class extends s {
	constructor(...e) {
		super(...e), this.target = "", this.keymap = {
			"dpad-left": "left",
			"dpad-right": "right",
			"dpad-up": "rotate",
			"dpad-down": "soft-drop",
			a: "rotate",
			b: "drop",
			start: "pause"
		}, this.deadzone = .25, this.repeat = {}, this.dataProvider = "", this.outDataProvider = "", this.params = "", this.dispatchEventFlag = !1, this.control = "", this.connected = !1, this.raf = 0, this.prev = /* @__PURE__ */ new Map(), this.heldTimers = /* @__PURE__ */ new Map(), this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.published = "", this.unlistenControl = null, this.rumbleTrigger = new xi(), this.stopTrigger = new xi(), this.rumbleError = null, this.rumbles = new Li(() => this.publishStatus()), this.onConnect = () => this.scan(), this.onDisconnect = () => this.scan();
	}
	static {
		this.styles = c`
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
		e && (this.unlistenParams = k(e, (e) => {
			let { settings: t, invalid: n } = zi(e);
			this.live = t, this.liveInvalid = n, this.publishStatus();
		}));
	}
	listenControl() {
		this.unlistenControl?.(), this.unlistenControl = null, this.rumbleTrigger.reset(), this.stopTrigger.reset();
		let e = this.control.trim();
		e && (this.unlistenControl = k(e, (e) => {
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
		let t = Mi(e), n = t.pad ?? 0, r = typeof navigator.getGamepads == "function" ? this.padAt(n) : void 0;
		if (!r) return this.rumbleFailed(Ii(n));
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
			keymap: Di(this.keymap) ?? {},
			repeat: Oi(this.repeat) ?? {},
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
				supported: Ni(i),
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
			for (let n of e) b(n, t);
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
			let n = Bi[r];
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
		t && (n.repeat = !0), this.target && z(this.target, n), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: n,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return l``;
	}
};
L([p({ type: String })], Vi.prototype, "target", void 0), L([p({ type: Object })], Vi.prototype, "keymap", void 0), L([p({ type: Number })], Vi.prototype, "deadzone", void 0), L([p({ type: Object })], Vi.prototype, "repeat", void 0), L([p({ type: String })], Vi.prototype, "dataProvider", void 0), L([p({
	type: String,
	attribute: "out-data-provider"
})], Vi.prototype, "outDataProvider", void 0), L([p({ type: String })], Vi.prototype, "params", void 0), L([p({
	type: Boolean,
	attribute: "dispatch-event"
})], Vi.prototype, "dispatchEventFlag", void 0), L([p({ type: String })], Vi.prototype, "control", void 0), L([h()], Vi.prototype, "connected", void 0), Vi = L([f(Ri)], Vi);
var G = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t, Hi = (e) => Math.min(1, Math.max(0, e));
function Ui(e, t, n, r) {
	return {
		x: G(e),
		y: G(t),
		nx: G(n ? Hi(e / n) : 0, 4),
		ny: G(r ? Hi(t / r) : 0, 4)
	};
}
var Wi = 100, Gi = {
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
function Ki(e) {
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e < -Math.PI;) e += 2 * Math.PI;
	return e;
}
var qi = class {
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
		}, this.multi = !1, this.moved = !1, this.longFired = !1, this.panned = !1, this.lastTap = -Infinity, this.base = null, this.dragging = !1, this.dragDone = !1, this.lastDragMove = -Infinity, this.pendingDrag = null, this.samples = [], this.dragInfo = { ...Gi }, this.lastOpts = null, this.scale = 1, this.rotation = 0;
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
			x: G(e),
			y: G(t),
			u: G(n.width ? e / n.width : 0, 4),
			v: G(n.height ? t / n.height : 0, 4)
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
					cx: G(e.x),
					cy: G(e.y)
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
				let t = this.base.scale * (e.d / this.base.d), n = this.base.rotation + Ki(e.a - this.base.a), a = t / this.scale, o = n - this.rotation;
				this.scale = t, this.rotation = n, (a !== 1 || o !== 0) && r.push({
					type: "pinch",
					payload: {
						scale: G(t, 4),
						dScale: G(a, 5),
						rotation: G(n, 4),
						dRotation: G(o, 5),
						cx: G(i.x),
						cy: G(i.y)
					}
				});
			}
		}
		let a = i.x - this.lastCentroid.x, o = i.y - this.lastCentroid.y;
		return this.lastCentroid = i, this.total.dx += a, this.total.dy += o, (Math.hypot(e.x - this.start.x, e.y - this.start.y) > 10 || this.multi) && (this.moved = !0), t.pan && (a !== 0 || o !== 0) && (this.panned = !0, r.push({
			type: "pan",
			payload: {
				dx: G(a),
				dy: G(o),
				x: G(i.x),
				y: G(i.y)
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
			vx: G((n.x - t.x) / r * 1e3),
			vy: G((n.y - t.y) / r * 1e3)
		};
	}
	sample(e) {
		for (this.samples.push({
			x: e.x,
			y: e.y,
			t: e.t
		}); this.samples.length > 2 && e.t - this.samples[0].t > Wi;) this.samples.shift();
	}
	dragPayload(e, t, n) {
		let r = this.velocity(), i = {
			...Ui(e, t, n.width, n.height),
			dx: G(e - this.start.x),
			dy: G(t - this.start.y),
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
				payload: Ui(this.start.x, this.start.y, t.width, t.height)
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
		n && (this.sample(n), (this.dragInfo.x !== G(n.x) || this.dragInfo.y !== G(n.y)) && (this.pendingDrag = this.dragPayload(n.x, n.y, e))), this.pendingDrag && r.push({
			type: "drag:move",
			payload: this.pendingDrag
		}), this.pendingDrag = null, this.dragging = !1, this.dragDone = !0;
		let i = {
			...this.dragInfo,
			start: Ui(this.start.x, this.start.y, e.width, e.height)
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
				scale: G(this.scale, 4),
				rotation: G(this.rotation, 4)
			}
		}), this.base = null) : t.pinch && this.pointers.size >= 2 && this.rebase(), this.pointers.size > 0) return this.lastCentroid = this.centroid(), r;
		let i = e.x - this.start.x, a = e.y - this.start.y, o = Math.hypot(i, a), s = Math.max(1, e.t - this.start.t);
		t.pan && this.panned && r.push({
			type: "pan-end",
			payload: {
				dx: G(this.total.dx),
				dy: G(this.total.dy),
				vx: G(this.total.dx / s * 1e3),
				vy: G(this.total.dy / s * 1e3)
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
				let n = Math.abs(i) > Math.abs(a) ? i > 0 ? "swipe-right" : "swipe-left" : a > 0 ? "swipe-down" : "swipe-up", o = Ui(this.start.x, this.start.y, t.width, t.height);
				r.push({
					type: n,
					payload: {
						...o,
						dx: G(i),
						dy: G(a),
						start: o,
						end: Ui(e.x, e.y, t.width, t.height)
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
				scale: G(this.scale, 4),
				dScale: G(r, 5),
				rotation: G(this.rotation, 4),
				dRotation: 0,
				cx: G(t),
				cy: G(n)
			}
		};
	}
	cancel(e) {
		let t = [], n = e ?? this.lastOpts;
		return this.dragging && n && t.push(...this.endDrag(n, !0)), this.dragging = !1, this.base && t.push({
			type: "pinch-end",
			payload: {
				scale: G(this.scale, 4),
				rotation: G(this.rotation, 4)
			}
		}), this.pointers.clear(), this.base = null, t;
	}
	state() {
		let e = this.centroid();
		return {
			active: this.active,
			pointers: this.pointers.size,
			scale: G(this.scale, 4),
			rotation: G(this.rotation, 4),
			panX: G(this.total.dx),
			panY: G(this.total.dy),
			x: G(e.x),
			y: G(e.y),
			drag: { ...this.dragInfo }
		};
	}
};
function Ji(e) {
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		if (e && e.type === n.type && n.payload && e.payload) {
			if (n.type === "pan") {
				e.payload = {
					...n.payload,
					dx: G(Number(e.payload.dx) + Number(n.payload.dx)),
					dy: G(Number(e.payload.dy) + Number(n.payload.dy))
				};
				continue;
			}
			if (n.type === "pinch") {
				e.payload = {
					...n.payload,
					dScale: G(Number(e.payload.dScale) * Number(n.payload.dScale), 5),
					dRotation: G(Number(e.payload.dRotation) + Number(n.payload.dRotation), 5)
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
var Yi = /* @__PURE__ */ new Set([
	"pan",
	"pinch",
	"drag",
	"drag:move"
]), Xi = "sonic-gesture", Zi = [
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
], Qi = [
	"drag",
	"pan",
	"pinch",
	"wheel",
	"press",
	"dragEvents"
], $i = /* @__PURE__ */ new Set([
	"tap",
	"double-tap",
	"long-press"
]);
function ea(e) {
	if (!$i.has(e.type) || !e.payload || "nx" in e.payload) return e;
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
var ta = /* @__PURE__ */ new Set([
	"pan",
	"pan-end",
	"pinch-start",
	"pinch",
	"pinch-end"
]);
function na(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let [e, i, a] of Zi) {
		let o = t[e];
		if (o == null || o === "") continue;
		let s = typeof o == "boolean" ? void 0 : Ci(o, i, a);
		s === void 0 ? r.push(e) : n[e] = s;
	}
	for (let e of Qi) {
		if (t[e] === void 0 || t[e] === null) continue;
		let i = Si(t[e]);
		i === void 0 ? r.push(e) : n[e] = i;
	}
	return {
		settings: n,
		invalid: r
	};
}
var K = class extends s {
	constructor(...e) {
		super(...e), this.target = "", this.swipeThreshold = 40, this.longPressMs = 450, this.doubleTapMs = 280, this.drag = !1, this.pan = !1, this.pinch = !1, this.wheel = !1, this.press = !1, this.dragEvents = !1, this.rate = 30, this.scrollAxis = "", this.passthrough = !1, this.stateProvider = "", this.dispatchEventFlag = !1, this.params = "", this.live = {}, this.unlistenParams = null, this.tracker = new qi(), this.longTimer = null, this.queue = [], this.frame = null, this.pressed = /* @__PURE__ */ new Set(), this.onDown = (e) => {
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
		this.styles = c`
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
		e && (this.unlistenParams = k(e, (e) => {
			this.live = na(e).settings;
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
			let e = ea(t);
			Yi.has(e.type) ? (this.queue.push(e), this.frame ??= requestAnimationFrame(() => this.flush())) : (this.flush(), this.emit(e), this.publishState());
		}
	}
	passthroughFilter(e) {
		this.tracker.size >= 2 && (this.multi = !0);
		let t = e.filter((e) => {
			let t = e.payload;
			return e.type === "pinch" && t?.source === "wheel" || this.multi && ta.has(e.type);
		});
		return this.tracker.size === 0 && (this.multi = !1), t;
	}
	flush() {
		if (this.frame != null && (cancelAnimationFrame(this.frame), this.frame = null), !this.queue.length) return;
		let e = Ji(this.queue);
		this.queue = [];
		for (let t of e) this.emit(t);
		this.publishState();
	}
	publishState() {
		this.stateProvider && b(this.stateProvider, this.tracker.state());
	}
	emit(e) {
		this.target && z(this.target, e), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
		return l`<slot></slot>`;
	}
};
L([p({ type: String })], K.prototype, "target", void 0), L([p({
	type: Number,
	attribute: "swipe-threshold"
})], K.prototype, "swipeThreshold", void 0), L([p({
	type: Number,
	attribute: "long-press-ms"
})], K.prototype, "longPressMs", void 0), L([p({
	type: Number,
	attribute: "double-tap-ms"
})], K.prototype, "doubleTapMs", void 0), L([p({ type: Boolean })], K.prototype, "drag", void 0), L([p({ type: Boolean })], K.prototype, "pan", void 0), L([p({ type: Boolean })], K.prototype, "pinch", void 0), L([p({ type: Boolean })], K.prototype, "wheel", void 0), L([p({ type: Boolean })], K.prototype, "press", void 0), L([p({
	type: Boolean,
	attribute: "drag-events"
})], K.prototype, "dragEvents", void 0), L([p({ type: Number })], K.prototype, "rate", void 0), L([p({
	type: String,
	reflect: !0,
	attribute: "scroll"
})], K.prototype, "scrollAxis", void 0), L([p({ type: Boolean })], K.prototype, "passthrough", void 0), L([p({
	type: String,
	attribute: "state-provider"
})], K.prototype, "stateProvider", void 0), L([p({
	type: Boolean,
	attribute: "dispatch-event"
})], K.prototype, "dispatchEventFlag", void 0), L([p({ type: String })], K.prototype, "params", void 0), K = L([f(Xi)], K);
// src/shared/dp-path.ts
function ra(e) {
	return e.includes(".") ? v(e) : T.get(e);
}
// src/addons/interactive/action.ts
var ia = "sonic-action", aa = class extends s {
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
		this.styles = c`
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
		e && (t.repeat = !0), this.target && z(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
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
			t = JSON.parse(JSON.stringify(ra(e).get() ?? null));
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
		return l`<slot
      @click=${this.onClick}
      @pointerdown=${this.onPointerDown}
      @touchstart=${this.onTouchStart}
      @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerUp}
    ></slot>`;
	}
};
L([p({ type: String })], aa.prototype, "target", void 0), L([p({ type: String })], aa.prototype, "type", void 0), L([p({ type: Object })], aa.prototype, "payload", void 0), L([p({
	type: String,
	attribute: "payload-from"
})], aa.prototype, "payloadFrom", void 0), L([p({
	type: String,
	attribute: "hold-repeat"
})], aa.prototype, "holdRepeat", void 0), L([p({ type: String })], aa.prototype, "trigger", void 0), L([p({
	type: Boolean,
	attribute: "dispatch-event"
})], aa.prototype, "dispatchEventFlag", void 0), aa = L([f(ia)], aa);
// src/addons/interactive/ticker.ts
var oa = "sonic-ticker", sa = 3e4, ca = class extends s {
	constructor(...e) {
		super(...e), this.target = "", this.interval = 500, this.intervalKey = "", this.runningKey = "", this.mode = "interval", this.background = !1, this.patient = !1, this.since = "", this.dispatchEventFlag = !1, this.timer = null, this.raf = 0, this.last = 0, this.acc = 0, this.onVis = () => {
			this.background && this.mode === "interval" || (document.hidden ? this.stop() : this.restart());
		};
	}
	static {
		this.styles = c`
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
					t < r || (t = this.since ? Math.max(0, r - sa) : 0, this.emit(1e3));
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
			let t = y(this.target), n = this.path(t, this.intervalKey);
			typeof n == "number" && Number.isFinite(n) && (e = n);
		} catch {}
		return Math.max(16, e);
	}
	isRunning() {
		if (!this.runningKey || !this.target) return !0;
		try {
			let e = y(this.target);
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
		this.target && z(this.target, t), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return l``;
	}
};
L([p({ type: String })], ca.prototype, "target", void 0), L([p({ type: Number })], ca.prototype, "interval", void 0), L([p({
	type: String,
	attribute: "interval-key"
})], ca.prototype, "intervalKey", void 0), L([p({
	type: String,
	attribute: "running-key"
})], ca.prototype, "runningKey", void 0), L([p({ type: String })], ca.prototype, "mode", void 0), L([p({ type: Boolean })], ca.prototype, "background", void 0), L([p({ type: Boolean })], ca.prototype, "patient", void 0), L([p({ type: String })], ca.prototype, "since", void 0), L([p({
	type: Boolean,
	attribute: "dispatch-event"
})], ca.prototype, "dispatchEventFlag", void 0), ca = L([f(oa)], ca);
// src/addons/interactive/trigger-core.ts
function la(e, t) {
	let n = t.trim();
	if (!n) return e;
	let r = e;
	for (let e of n.split(".")) {
		if (typeof r != "object" || !r || e === "__proto__" || e === "constructor" || e === "prototype") return;
		r = r[e];
	}
	return r;
}
function ua(e) {
	return typeof e == "string" ? e !== "" && e !== "false" && e !== "0" : !!e;
}
function da(e, t) {
	let n = (e) => Number(e), r = [];
	t.equals !== "" && r.push(String(e) === t.equals), t.not !== "" && r.push(e != null && String(e) !== t.not);
	let i = (t, r) => {
		let i = typeof e == "number" ? e : e == null || e === "" ? NaN : Number(e);
		return Number.isFinite(i) && Number.isFinite(n(t)) && r(i, n(t));
	};
	return t.gt !== "" && r.push(i(t.gt, (e, t) => e > t)), t.gte !== "" && r.push(i(t.gte, (e, t) => e >= t)), t.lt !== "" && r.push(i(t.lt, (e, t) => e < t)), t.lte !== "" && r.push(i(t.lte, (e, t) => e <= t)), (t.truthy || r.length === 0) && r.push(ua(e)), r.every(Boolean);
}
var fa = class {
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
}, pa = (e) => e < 0 ? 0 : e > 1 ? 1 : e, ma = .5, ha = .02, ga = class {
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
			vel: pa(Math.abs(this.speed) / e),
			peak: t,
			peakVel: pa(t / e),
			moving: Math.abs(this.speed) > ha * e
		};
	}
	update(e, t) {
		this.lastValues = t;
		let n = this.prev ? (e - this.prevT) / 1e3 : 0;
		if (!this.prev || this.prev.length !== t.length || n <= 0 || n > ma) return this.prev = t, this.prevT = e, this.lastT = e, this.speed = 0, this.accel = 0, this.peaks = [], this.output();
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
function _a(e, t, n, r) {
	let i = Math.round(Math.min(t, n)), a = Math.round(Math.max(t, n)), o = i + pa(Number.isFinite(e) ? e : 0) * (a - i), s = Math.round(o);
	if (!r || r.length === 0) return Math.max(i, Math.min(a, s));
	let c = new Set(r.map((e) => (Math.round(e) % 12 + 12) % 12)), l = Math.max(i, Math.min(a, s)), u = Infinity;
	for (let e = i; e <= a; e++) {
		if (!c.has((e - i) % 12)) continue;
		let t = Math.abs(e - o);
		t < u && (u = t, l = e);
	}
	return l;
}
function va(e) {
	let t = e.split(",").map((e) => Number(e.trim()));
	if (t.length === 2 && t.every((e) => Number.isFinite(e) && e >= 0 && e <= 127)) return [t[0], t[1]];
}
function ya(e) {
	let t = e.trim();
	if (!t) return;
	let n = t.split(",").map((e) => Number(e.trim()));
	return n.every((e) => Number.isFinite(e)) ? n : void 0;
}
// src/addons/interactive/trigger.ts
var ba = "sonic-trigger", xa = 100, Sa = 2e3, Ca = [
	"equals",
	"not",
	"gt",
	"gte",
	"lt",
	"lte"
], wa = [
	"gt",
	"gte",
	"lt",
	"lte"
], Ta = 36e5;
function Ea(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of Ca) {
		if (!(e in t)) continue;
		let i = t[e];
		i === null || i === "" ? n[e] = "" : typeof i == "string" || typeof i == "number" && Number.isFinite(i) || typeof i == "boolean" ? n[e] = String(i) : r.push(e);
	}
	let i = Si(t.truthy);
	i !== void 0 && (n.truthy = i);
	let a = Ci(t.holdMs, 0, Ta);
	a !== void 0 && (n.holdMs = a);
	let o = Ci(t.cooldownMs, 0, Ta);
	o !== void 0 && (n.cooldownMs = o), t.mode === "edge" || t.mode === "repeat" ? n.mode = t.mode : t.mode !== void 0 && t.mode !== null && t.mode !== "" && r.push("mode");
	let s = Si(t.disabled);
	return s !== void 0 && (n.disabled = s), {
		settings: n,
		invalid: r
	};
}
var q = class extends s {
	constructor(...e) {
		super(...e), this.source = "", this.key = "", this.equals = "", this.not = "", this.gt = "", this.gte = "", this.lt = "", this.lte = "", this.truthy = !1, this.holdMs = 0, this.cooldownMs = 1e3, this.mode = "edge", this.target = "", this.type = "trigger", this.endType = "", this.payload = "", this.disabled = !1, this.emit = "", this.emitProvider = "", this.emitTrigger = "", this.note = "60", this.noteKey = "", this.noteRange = "48,72", this.scale = "", this.velSource = "", this.velKey = "vel", this.velMin = .3, this.durS = .25, this.ch = 0, this.stateProvider = "", this.outDataProvider = "", this.params = "", this.machine = new fa({
			holdMs: 0,
			cooldownMs: 1e3,
			mode: "edge"
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.velData = void 0, this.unlistenVel = null, this.emitCount = 0, this.live = {}, this.liveInvalid = [], this.unlistenParams = null, this.held = null, this.lastNote = null, this.lastVel = 0;
	}
	static {
		this.styles = c`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenVelocity(), this.listenParams(), this.initEmit(), this.timer = window.setInterval(() => this.evaluate(), xa);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenVel?.(), this.unlistenVel = null, this.unlistenParams?.(), this.unlistenParams = null, this.held !== null && this.emitEvents([{
			type: "noteOff",
			note: this.held
		}]), this.held = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("source") && this.listen(), e.has("velSource") && this.listenVelocity(), e.has("emitTrigger") && this.initEmit(), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("disabled") && this.settings().disabled && this.suspend(), (e.has("stateProvider") || e.has("outDataProvider")) && (this.published = "", this.publish(la(this.data, this.key)));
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
		e && (this.unlistenParams = k(e, (e) => {
			let t = this.settings().disabled, { settings: n, invalid: r } = Ea(e);
			this.live = n, this.liveInvalid = r, !t && this.settings().disabled && this.suspend(), this.evaluate();
		}));
	}
	configError(e) {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		for (let t of wa) if (e[t] !== "" && !Number.isFinite(Number(e[t]))) return `${t} : nombre attendu (reçu "${e[t]}")`;
		if (this.mode !== "edge" && this.mode !== "repeat" && this.live.mode === void 0) return `mode inconnu : "${String(this.mode)}" (edge | repeat)`;
		let t = this.payload.trim();
		if (t) {
			if (t.length > Sa) return `payload trop long (> ${Sa} caractères) : ignoré`;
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
		return l``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = k(e, (e) => {
			this.data = e, this.evaluate();
		}));
	}
	listenVelocity() {
		this.unlistenVel?.(), this.unlistenVel = null, this.velData = void 0;
		let e = this.velSource.trim();
		e && (this.unlistenVel = k(e, (e) => {
			this.velData = e;
		}));
	}
	initEmit() {
		let e = this.emitTrigger.trim();
		e && b(e, this.emitCount);
	}
	velocity() {
		let e = Math.min(1, Math.max(0, Number(this.velMin) || 0));
		if (!this.velSource.trim()) return e > 0 ? e : .8;
		let t = la(this.velSource.trim() === this.source.trim() ? this.data : this.velData, this.velKey.trim() || "vel"), n = typeof t == "number" ? t : Number(t), r = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
		return Math.round((e + (1 - e) * r) * 1e3) / 1e3;
	}
	pickNote(e) {
		let t = this.noteKey.trim();
		if (!t) {
			let e = Number(this.note);
			return Number.isFinite(e) && String(this.note).trim() !== "" ? Math.round(e) : this.note.trim() || 60;
		}
		let n = la(e, t), r = typeof n == "number" ? n : Number(n), [i, a] = va(this.noteRange) ?? [48, 72];
		return _a(r, i, a, ya(this.scale));
	}
	emitEvents(e) {
		let t = this.emitProvider.trim();
		if (!t || !e.length) return;
		b(t, e);
		let n = this.emitTrigger.trim();
		n && b(n, ++this.emitCount);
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
		let n = la(this.data, this.key), r = !t.disabled && da(n, t), i = this.machine.step(e, r), a = this.target.trim();
		for (let e of i) e === "fire" ? this.emitFire(this.data) : this.emitEnd(), a && (e === "fire" ? z(a, {
			type: this.type || "trigger",
			payload: this.buildPayload(n)
		}) : this.endType.trim() && z(a, {
			type: this.endType.trim(),
			payload: { value: n }
		}));
		this.publish(n);
	}
	buildPayload(e) {
		let t = {}, n = this.payload.trim();
		if (n && n.length <= Sa) try {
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
			value: la(this.data, this.key) ?? null,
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
			for (let e of t) b(e, n);
		}
	}
};
L([p({ type: String })], q.prototype, "source", void 0), L([p({ type: String })], q.prototype, "key", void 0), L([p({ type: String })], q.prototype, "equals", void 0), L([p({ type: String })], q.prototype, "not", void 0), L([p({ type: String })], q.prototype, "gt", void 0), L([p({ type: String })], q.prototype, "gte", void 0), L([p({ type: String })], q.prototype, "lt", void 0), L([p({ type: String })], q.prototype, "lte", void 0), L([p({ type: Boolean })], q.prototype, "truthy", void 0), L([p({
	type: Number,
	attribute: "hold-ms"
})], q.prototype, "holdMs", void 0), L([p({
	type: Number,
	attribute: "cooldown-ms"
})], q.prototype, "cooldownMs", void 0), L([p({ type: String })], q.prototype, "mode", void 0), L([p({ type: String })], q.prototype, "target", void 0), L([p({ type: String })], q.prototype, "type", void 0), L([p({
	type: String,
	attribute: "end-type"
})], q.prototype, "endType", void 0), L([p({ type: String })], q.prototype, "payload", void 0), L([p({ type: Boolean })], q.prototype, "disabled", void 0), L([p({ type: String })], q.prototype, "emit", void 0), L([p({
	type: String,
	attribute: "emit-provider"
})], q.prototype, "emitProvider", void 0), L([p({
	type: String,
	attribute: "emit-trigger"
})], q.prototype, "emitTrigger", void 0), L([p({ type: String })], q.prototype, "note", void 0), L([p({
	type: String,
	attribute: "note-key"
})], q.prototype, "noteKey", void 0), L([p({
	type: String,
	attribute: "note-range"
})], q.prototype, "noteRange", void 0), L([p({ type: String })], q.prototype, "scale", void 0), L([p({
	type: String,
	attribute: "vel-source"
})], q.prototype, "velSource", void 0), L([p({
	type: String,
	attribute: "vel-key"
})], q.prototype, "velKey", void 0), L([p({
	type: Number,
	attribute: "vel-min"
})], q.prototype, "velMin", void 0), L([p({
	type: Number,
	attribute: "dur-s"
})], q.prototype, "durS", void 0), L([p({ type: Number })], q.prototype, "ch", void 0), L([p({
	type: String,
	attribute: "state-provider"
})], q.prototype, "stateProvider", void 0), L([p({
	type: String,
	attribute: "out-data-provider"
})], q.prototype, "outDataProvider", void 0), L([p({ type: String })], q.prototype, "params", void 0), q = L([f(ba)], q);
// src/addons/interactive/motion.ts
var Da = "sonic-motion", Oa = 50, ka = 6e4, Aa = [
	"smoothMs",
	"speedMax",
	"idleMs",
	"peakMs"
];
function ja(e) {
	let t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = {}, r = [];
	for (let e of Aa) {
		let i = t[e];
		if (i == null || i === "") continue;
		let a = e === "speedMax" ? Ci(i, .001, 1e6) : Ci(i, 0, ka);
		a === void 0 || typeof i == "boolean" || typeof i == "object" ? r.push(e) : n[e] = a;
	}
	return {
		settings: n,
		invalid: r
	};
}
var Ma = {
	value: 0,
	values: [],
	speed: 0,
	accel: 0,
	vel: 0,
	peak: 0,
	peakVel: 0,
	moving: !1
}, Na = class extends s {
	constructor(...e) {
		super(...e), this.source = "", this.keys = "", this.smoothMs = 60, this.speedMax = 2, this.idleMs = 120, this.peakMs = 150, this.outDataProvider = "", this.params = "", this.tracker = new ga({
			smoothMs: 60,
			speedMax: 2,
			idleMs: 120,
			peakMs: 150
		}), this.unlisten = null, this.timer = null, this.data = void 0, this.published = "", this.last = Ma, this.live = {}, this.liveInvalid = [], this.unlistenParams = null;
	}
	static {
		this.styles = c`
    :host {
      display: contents;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.listen(), this.listenParams(), this.publish(this.last), this.timer = window.setInterval(() => this.idle(), Oa);
	}
	disconnectedCallback() {
		this.unlisten?.(), this.unlisten = null, this.unlistenParams?.(), this.unlistenParams = null, this.timer !== null && clearInterval(this.timer), this.timer = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("source") || e.has("keys")) && (this.tracker.reset(), this.last = Ma, this.listen(), this.publish(this.last)), e.has("params") && e.get("params") !== void 0 && this.isConnected && this.listenParams(), e.has("outDataProvider") && (this.published = "", this.publish(this.last));
	}
	listenParams() {
		this.unlistenParams?.(), this.unlistenParams = null, this.live = {}, this.liveInvalid = [];
		let e = this.params.trim();
		e && (this.unlistenParams = k(e, (e) => {
			let { settings: t, invalid: n } = ja(e);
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
		return l``;
	}
	listen() {
		this.unlisten?.(), this.unlisten = null, this.data = void 0;
		let e = this.source.trim();
		e && (this.unlisten = k(e, (e) => {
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
			let t = la(this.data, e), r = typeof t == "number" ? t : t == null || t === "" ? NaN : Number(t);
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
		i !== this.published && (this.published = i, b(t, r));
	}
};
L([p({ type: String })], Na.prototype, "source", void 0), L([p({ type: String })], Na.prototype, "keys", void 0), L([p({
	type: Number,
	attribute: "smooth-ms"
})], Na.prototype, "smoothMs", void 0), L([p({
	type: Number,
	attribute: "speed-max"
})], Na.prototype, "speedMax", void 0), L([p({
	type: Number,
	attribute: "idle-ms"
})], Na.prototype, "idleMs", void 0), L([p({
	type: Number,
	attribute: "peak-ms"
})], Na.prototype, "peakMs", void 0), L([p({
	type: String,
	attribute: "out-data-provider"
})], Na.prototype, "outDataProvider", void 0), L([p({ type: String })], Na.prototype, "params", void 0), Na = L([f(Da)], Na);
// src/addons/interactive/matrix.ts
var Pa = "sonic-matrix";
function Fa(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function Ia(e, t) {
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
function La(e) {
	let t = (e ?? "").trim();
	if (!t) return;
	let n = Number(t);
	return Number.isFinite(n) ? n : t;
}
var J = class extends E(s) {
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
		this.styles = c`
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
		let e = this.props, t = e ? Fa(e, this.key) : void 0;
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
		let e = this.props, t = e ? Fa(e, this.ghostKey) : void 0;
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
			let e = this.props, t = e ? Fa(e, this.labelKey) : void 0;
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
		}, o = La(this.paintValue);
		o !== void 0 && (a.paint = o);
		let s = {
			type: "matrix:cell",
			payload: a
		};
		this.target && z(this.target, s), this.dispatchEventFlag && this.dispatchEvent(new CustomEvent("sonic-action", {
			detail: s,
			bubbles: !0,
			composed: !0
		}));
	}
	paintTo(e) {
		let t = this.stroke;
		if (!t) return;
		let n = this.readGrid()[0]?.length ?? 0, r = t.last ? Ia(t.last, e) : [e];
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
		return l`<canvas
      @click=${this.onClick}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onUp}
    ></canvas>`;
	}
};
L([p({ type: String })], J.prototype, "key", void 0), L([p({ type: Number })], J.prototype, "cols", void 0), L([p({ type: Object })], J.prototype, "palette", void 0), L([p({ type: String })], J.prototype, "cell", void 0), L([p({ type: Number })], J.prototype, "gap", void 0), L([p({ type: Number })], J.prototype, "radius", void 0), L([p({
	type: String,
	attribute: "ghost-key"
})], J.prototype, "ghostKey", void 0), L([p({
	type: String,
	attribute: "label-key"
})], J.prototype, "labelKey", void 0), L([p({ type: String })], J.prototype, "target", void 0), L([p({
	type: String,
	reflect: !0
})], J.prototype, "emit", void 0), L([p({
	type: Boolean,
	reflect: !0
})], J.prototype, "paint", void 0), L([p({
	type: String,
	attribute: "paint-value"
})], J.prototype, "paintValue", void 0), L([p({
	type: Boolean,
	attribute: "dispatch-event"
})], J.prototype, "dispatchEventFlag", void 0), L([m("canvas")], J.prototype, "canvas", void 0), J = L([f(Pa)], J);
// src/addons/interactive/notify.ts
var Ra = "sonic-notify", za = [
	"success",
	"error",
	"warning",
	"info"
];
function Ba(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function Va(e, t = {}) {
	if (e == null || e === !1 || e === "") return [];
	if (Array.isArray(e)) return e.flatMap((e) => Va(e, t));
	if (typeof e == "string" || typeof e == "number") return [{
		...t,
		text: String(e).slice(0, 500)
	}];
	if (typeof e != "object") return [];
	let n = e, r = n.text ?? n.message ?? n.content ?? n.error;
	if (typeof r != "string" || !r.trim()) return [];
	let i = typeof n.status == "string" && za.includes(n.status) ? n.status : t.status;
	return [{
		text: r.slice(0, 500),
		label: typeof n.label == "string" ? n.label.slice(0, 120) : t.label,
		status: i,
		preserve: typeof n.preserve == "boolean" ? n.preserve : t.preserve
	}];
}
var Ha = class extends s {
	constructor(...e) {
		super(...e), this.watch = "", this.status = "", this.label = "", this.preserve = !1, this.initial = !1, this.off = null, this.last = null, this.primed = !1;
	}
	static {
		this.styles = c`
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
		e && (this.off = k(e, (e) => this.onValue(e)), queueMicrotask(() => {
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
		let n = Va(e).length === 0;
		if (t === this.last || (this.last = n ? null : t, !this.primed || n)) return;
		let r = {
			status: za.includes(this.status) ? this.status : void 0,
			label: this.label || void 0,
			preserve: this.preserve || void 0
		};
		for (let t of Va(e, r)) ee.add({
			text: Ba(t.text),
			...t.label ? { label: Ba(t.label) } : {},
			...t.status ? { status: t.status } : {},
			...t.preserve ? { preserve: !0 } : {}
		});
	}
};
L([p({ type: String })], Ha.prototype, "watch", void 0), L([p({ type: String })], Ha.prototype, "status", void 0), L([p({ type: String })], Ha.prototype, "label", void 0), L([p({ type: Boolean })], Ha.prototype, "preserve", void 0), L([p({ type: Boolean })], Ha.prototype, "initial", void 0), Ha = L([f(Ra)], Ha);
// src/addons/interactive/css-vars.ts
var Ua = "sonic-css-vars", Wa = /^--sc-[a-z0-9-]{1,40}$/, Ga = "var\\(--sc-[a-z0-9-]{1,40}\\)", Ka = "#[0-9a-f]{3,8}", qa = RegExp(`^(${Ka}|rgba?\\(\\s*[0-9.,%\\s/]{3,40}\\)|hsla?\\(\\s*[0-9a-z.,%\\s/]{3,40}\\)|[a-z]{3,24}|${Ga}|color-mix\\(in srgb,\\s*(${Ga}|${Ka})\\s+[0-9]{1,3}%,\\s*(${Ga}|${Ka}|transparent)\\s*\\))$`, "i"), Ja = /^--sc-([a-z]{1,12}-)?rounded(-[a-z0-9]{1,8})?$/, Ya = RegExp(`^(0|[0-9]{1,3}(\\.[0-9]{1,3})?(px|rem|em|%)|${Ga})$`);
function Xa(e, t) {
	return e === "color-scheme" ? t === "light" || t === "dark" || t === "light dark" : Wa.test(e) ? typeof t == "number" ? Number.isFinite(t) : typeof t != "string" || t.length > 120 ? !1 : Ja.test(e) ? Ya.test(t.trim()) : qa.test(t.trim()) : !1;
}
var Za = class extends s {
	constructor(...e) {
		super(...e), this.source = "", this.global = !1, this.off = null, this.applied = /* @__PURE__ */ new Set();
	}
	static {
		this.styles = c`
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
			this.off = k(e, (e) => this.apply(e));
			try {
				this.apply(ae(v(e).get?.()));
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
			for (let [r, i] of Object.entries(e)) if (Xa(r, i)) {
				for (let e of n) e.style.setProperty(r, typeof i == "string" ? i.trim() : String(i));
				t.add(r);
			}
		}
		for (let e of this.applied) if (!t.has(e)) for (let t of n) t.style.removeProperty(e);
		this.applied = t;
	}
	render() {
		return l`<slot></slot>`;
	}
};
L([p({ type: String })], Za.prototype, "source", void 0), L([p({ type: Boolean })], Za.prototype, "global", void 0), Za = L([f(Ua)], Za);
// src/addons/interactive/slider.ts
var Y = class extends s {
	constructor(...e) {
		super(...e), this.formDataProvider = "", this.name = "", this.label = "", this.unit = "", this.min = 0, this.max = 100, this.step = 1, this.decimals = -1, this.disabled = !1, this.noGrouping = !1, this.value = NaN, this.displayFactor = 1, this.displayOffset = 0, this.current = null, this.stop = null, this.path = "";
	}
	static {
		this.styles = c`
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
		return this.formDataProvider?.trim() || te.getAncestorAttributeValue(this, "formDataProvider") || te.getAncestorAttributeValue(this, "dataProvider") || "";
	}
	bind() {
		let e = this.providerId(), t = this.name?.trim(), n = e && t ? `${e}.${t}` : "";
		n === this.path && this.stop || (this.stop?.(), this.stop = null, this.path = n, n && (this.stop = k(n, (e) => {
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
		this.current = n, v(this.path).set(n), this.dispatchEvent(new CustomEvent("sonic-slider", {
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
		return l`
      <div class="head" part="head">
        ${this.label ? l`<span class="lab" part="label">${this.label}</span>` : u}
        <span class="val" part="value">${i}${this.unit ? l`<span class="unit">${a}</span>` : u}</span>
      </div>
      <input part="input" type="range" .min=${String(this.min)} .max=${String(this.max)} .step=${String(this.step)} .value=${String(t)}
        ?disabled=${this.disabled} aria-label=${this.label || this.name} aria-valuetext=${i + a} @input=${(e) => this.onInput(e)} />
    `;
	}
};
L([p({ type: String })], Y.prototype, "formDataProvider", void 0), L([p({ type: String })], Y.prototype, "name", void 0), L([p({ type: String })], Y.prototype, "label", void 0), L([p({ type: String })], Y.prototype, "unit", void 0), L([p({ type: Number })], Y.prototype, "min", void 0), L([p({ type: Number })], Y.prototype, "max", void 0), L([p({ type: Number })], Y.prototype, "step", void 0), L([p({ type: Number })], Y.prototype, "decimals", void 0), L([p({
	type: Boolean,
	reflect: !0
})], Y.prototype, "disabled", void 0), L([p({
	type: Boolean,
	attribute: "no-grouping"
})], Y.prototype, "noGrouping", void 0), L([p({ type: Number })], Y.prototype, "value", void 0), L([p({
	type: Number,
	attribute: "display-factor"
})], Y.prototype, "displayFactor", void 0), L([p({
	type: Number,
	attribute: "display-offset"
})], Y.prototype, "displayOffset", void 0), L([h()], Y.prototype, "current", void 0), Y = L([f("sonic-slider")], Y);
// src/addons/interactive/drag-core.ts
function Qa(e, t, n) {
	return e * e + t * t > n * n;
}
function $a(e, t, n, r) {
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
function eo(e, t) {
	return e ? t && e.id === t ? "origin" : e.disabled ? "blocked" : "valid" : "none";
}
function to(e, t, n) {
	return e === "valid" ? t ? `→ ${t}` : "→ Déposer ici" : e === "blocked" ? n.blocked : e === "origin" ? n.origin : n.hint;
}
// src/addons/interactive/drag.ts
var no = /* @__PURE__ */ new Set(), ro = class extends s {
	constructor(...e) {
		super(...e), this.dropId = "", this.group = "", this.label = "", this.disabled = !1, this.disabledLabel = "", this.saved = null;
	}
	static {
		this.styles = c`
    :host {
      display: block;
      position: relative;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), no.add(this);
	}
	disconnectedCallback() {
		no.delete(this), this.look("idle"), super.disconnectedCallback();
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
		return l`<slot></slot>`;
	}
};
L([p({
	type: String,
	attribute: "drop-id"
})], ro.prototype, "dropId", void 0), L([p({ type: String })], ro.prototype, "group", void 0), L([p({ type: String })], ro.prototype, "label", void 0), L([p({ type: Boolean })], ro.prototype, "disabled", void 0), L([p({
	type: String,
	attribute: "disabled-label"
})], ro.prototype, "disabledLabel", void 0), ro = L([f("sonic-drop")], ro);
function io(e) {
	let t = e;
	for (; t;) {
		if (t instanceof HTMLElement && t.tagName === "SONIC-THEME") return t;
		t = t.parentElement ?? null ?? t.getRootNode().host ?? null;
	}
	return document.body;
}
function ao(e) {
	let t = e.parentElement;
	for (; t;) {
		let e = getComputedStyle(t);
		if (/(auto|scroll)/.test(e.overflowX) && t.scrollWidth > t.clientWidth || /(auto|scroll)/.test(e.overflowY) && t.scrollHeight > t.clientHeight) return t;
		t = t.parentElement;
	}
	return null;
}
var oo = 48, X = class extends s {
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
			this.active ? (e.preventDefault(), this.follow()) : this.touch ? Qa(t, n, 8) && this.reset() : Qa(t, n, 5) && this.activate();
		}, this.onUp = (e) => {
			e.pointerId === this.pointerId && this.finish(this.active && this.state === "valid");
		}, this.onCancel = (e) => {
			e.pointerId === this.pointerId && (this.active ? this.finish(!1) : this.reset());
		}, this.onKey = (e) => {
			e.key === "Escape" && this.active && (e.preventDefault(), this.finish(!1));
		}, this.tick = () => {
			if (!this.active) return;
			let e = this.y < oo ? -12 : this.y > innerHeight - oo ? 12 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller, n = e !== 0;
			if (t) {
				let e = t.getBoundingClientRect(), r = this.x < e.left + oo ? -14 : this.x > e.right - oo ? 14 : 0, i = this.y < e.top + oo ? -12 : this.y > e.bottom - oo ? 12 : 0;
				(r || i) && (t.scrollBy(r, i), n = !0);
			}
			n && this.follow(), this.raf = requestAnimationFrame(this.tick);
		};
	}
	static {
		this.styles = c`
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
		this.grabDX = this.startX - e.left, this.grabDY = this.startY - e.top, this.scroller = ao(this), this.sourceStyle = this.getAttribute("style"), this.setAttribute("style", `${this.sourceStyle ? this.sourceStyle + ";" : ""}opacity:.38;outline:1.5px dashed color-mix(in srgb, var(--sc-base-content, #000) 40%, transparent);outline-offset:-2px;`), this.buildGhost(e);
		for (let e of no) e.group === this.group && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available");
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
		a.style.cssText = "margin-top:6px;font-size:12px;font-weight:500;display:inline-block;padding:2px 6px;border-radius:4px", r.append(i, a), io(this).appendChild(r), this.ghost = r, this.badge = a;
	}
	follow() {
		if (!this.ghost || !this.badge) return;
		let e = this.reduced ? "" : " rotate(1.5deg) scale(1.02)";
		this.ghost.style.transform = `translate(${this.x - this.grabDX}px, ${this.y - this.grabDY}px)${e}`;
		let t = [...no].filter((e) => e.group === this.group && e.isConnected), n = $a(t.map((e) => e.info()), this.x, this.y, this.group), r = n ? t.find((e) => e.dropId === n.id) ?? null : null, i = eo(n, this.origin);
		if (r !== this.zone || i !== this.state) {
			let e = this.zone;
			e && e.look(e.dropId === this.origin ? "origin" : e.disabled ? "idle" : "available"), r && r.look(i === "valid" ? "valid" : i === "blocked" ? "blocked" : "origin"), this.zone = r, this.state = i;
			let t = (r?.disabledLabel || "").trim() || this.blockedLabel;
			this.badge.textContent = to(i, r?.label ?? "", {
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
			this.target && this.type && z(this.target, {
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
		for (let e of no) e.look("idle");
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
		return l`<slot></slot>`;
	}
};
L([p({
	type: String,
	attribute: "drag-id"
})], X.prototype, "dragId", void 0), L([p({ type: String })], X.prototype, "group", void 0), L([p({ type: String })], X.prototype, "label", void 0), L([p({ type: String })], X.prototype, "origin", void 0), L([p({
	type: Boolean,
	reflect: !0
})], X.prototype, "disabled", void 0), L([p({ type: String })], X.prototype, "target", void 0), L([p({ type: String })], X.prototype, "type", void 0), L([p({
	type: Number,
	attribute: "hold-delay"
})], X.prototype, "holdDelay", void 0), L([p({ type: String })], X.prototype, "hint", void 0), L([p({
	type: String,
	attribute: "origin-label"
})], X.prototype, "originLabel", void 0), L([p({
	type: String,
	attribute: "blocked-label"
})], X.prototype, "blockedLabel", void 0), X = L([f("sonic-drag")], X);
var so = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl|oklch)a?\([\d\s.,%/deg+-]{3,60}\)|var\(--[\w-]{1,60}\))$/i;
function co(e) {
	return typeof e == "string" && so.test(e.trim()) ? e.trim() : "";
}
var lo = (e) => typeof e == "string" ? e.trim() : typeof e == "number" && Number.isFinite(e) ? String(e) : "";
function uo(e) {
	let t = Array.isArray(e) ? e : e && typeof e == "object" ? [e] : [], n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (r.length >= 400) break;
		let t = e && typeof e == "object" ? e : {}, i = lo(t.from), a = lo(t.to), o = JSON.stringify([i, a]);
		if (!i || !a || n.has(o)) continue;
		n.add(o);
		let s = co(t.color);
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
function fo(e) {
	let t = e.indexOf(".");
	return t < 0 ? e : e.slice(0, t);
}
function po(e, t, n) {
	if (t === n) return !0;
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = fo(t.from);
		r.set(e, [...r.get(e) ?? [], fo(t.to)]);
	}
	let i = /* @__PURE__ */ new Set([n]), a = [n];
	for (; a.length;) for (let e of r.get(a.pop()) ?? []) {
		if (e === t) return !0;
		i.has(e) || (i.add(e), a.push(e));
	}
	return !1;
}
function mo(e) {
	let t = fo(e), n = Number(t), r = Number.isFinite(n) && t !== "" ? n : 0;
	if (!Number.isFinite(n)) for (let e of t) r = (r * 31 + e.charCodeAt(0)) % 9973;
	return `hsl(${Math.round(((r * 137.508 + 15) % 360 + 360) % 360)} 85% 62%)`;
}
var ho = {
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
}, go = (e) => Math.round(e * 10) / 10;
function _o(e, t, n = "", r = "") {
	let i = Math.hypot(t.x - e.x, t.y - e.y), a = (n, r) => {
		if (r) {
			let e = Math.min(140, 16 + i * .4);
			return {
				x: n.x + ho[r].x * e,
				y: n.y + ho[r].y * e
			};
		}
		let a = n === e ? t : e;
		return {
			x: n.x + (a.x - n.x) * .25,
			y: Math.max(e.y, t.y) + Math.min(90, 10 + i * .22)
		};
	}, o = a(e, n), s = a(t, r);
	return `M${go(e.x)} ${go(e.y)}C${go(o.x)} ${go(o.y)} ${go(s.x)} ${go(s.y)} ${go(t.x)} ${go(t.y)}`;
}
function vo(e, t, n, r = 34) {
	let i = null, a = r;
	for (let r of e) {
		let e = Math.hypot(r.x - t, r.y - n);
		e <= a && (i = r, a = e);
	}
	return i;
}
// src/addons/interactive/cables.ts
var yo = /* @__PURE__ */ new Set(), bo = /* @__PURE__ */ new Set();
function xo(e) {
	for (let t of bo) if (t.group === e.group) return t;
}
function So(e, t) {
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
var Z = class extends s {
	constructor(...e) {
		super(...e), this.jackId = "", this.kind = "in", this.group = "", this.label = "", this.color = "", this.side = "", this.multiple = !1, this.signal = "", this.disabled = !1, this.disabledLabel = "", this.look = "", this.tint = "";
	}
	static {
		this.styles = c`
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
		super.connectedCallback(), yo.add(this), xo(this)?.refresh();
	}
	disconnectedCallback() {
		yo.delete(this), xo(this)?.lost(this), super.disconnectedCallback();
	}
	updated(e) {
		this.toggleAttribute("absent", !this.jackId), [
			"jackId",
			"group",
			"kind",
			"side",
			"color"
		].some((t) => e.has(t)) && xo(this)?.refresh();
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
		(e.key === "Delete" || e.key === "Backspace") && (e.preventDefault(), xo(this)?.unplugAll(this));
	}
	render() {
		let e = co(this.tint) || co(this.color) || mo(this.jackId);
		return l`<button
      type="button"
      style="--c:${e}"
      data-look=${this.look || u}
      aria-label=${`${this.kind === "out" ? "Sortie" : "Entrée"} ${this.label || this.jackId}`}
      aria-pressed=${this.look === "held" ? "true" : "false"}
      ?disabled=${!this.jackId}
      @pointerdown=${(e) => xo(this)?.press(this, e)}
      @click=${() => xo(this)?.tap(this)}
      @keydown=${(e) => this.onKey(e)}
    ><i part="socket"></i><slot></slot></button>`;
	}
};
L([p({
	type: String,
	attribute: "jack-id"
})], Z.prototype, "jackId", void 0), L([p({
	type: String,
	reflect: !0
})], Z.prototype, "kind", void 0), L([p({ type: String })], Z.prototype, "group", void 0), L([p({ type: String })], Z.prototype, "label", void 0), L([p({ type: String })], Z.prototype, "color", void 0), L([p({ type: String })], Z.prototype, "side", void 0), L([p({ type: Boolean })], Z.prototype, "multiple", void 0), L([p({ type: String })], Z.prototype, "signal", void 0), L([p({ type: Boolean })], Z.prototype, "disabled", void 0), L([p({
	type: String,
	attribute: "disabled-label"
})], Z.prototype, "disabledLabel", void 0), L([h()], Z.prototype, "look", void 0), L([h()], Z.prototype, "tint", void 0), Z = L([f("sonic-jack")], Z);
var Co = 48, Q = class extends s {
	constructor(...e) {
		super(...e), this.group = "", this.links = "", this.target = "", this.acyclic = !1, this.flow = !1, this.loopLabel = "Ça ferait une boucle", this.signalLabel = "Prises incompatibles", this.blockedLabel = "Impossible ici", this.wires = [], this.loose = null, this.notice = null, this.noticeTimer = 0, this.list = [], this.stop = null, this.resize = null, this.raf = 0, this.held = null, this.pressed = null, this.dragging = !1, this.x = 0, this.y = 0, this.aim = null, this.scroller = null, this.scrollRaf = 0, this.refresh = () => {
			!this.raf && this.isConnected && (this.raf = requestAnimationFrame(() => {
				this.raf = 0, this.draw();
			}));
		}, this.onMove = (e) => {
			let t = this.pressed;
			if (t && e.pointerId === t.id) {
				if (this.x = e.clientX, this.y = e.clientY, !this.dragging) {
					if (!Qa(this.x - t.x, this.y - t.y, 5)) return;
					this.held = null, this.dragging = !0, this.hold(t.jack), this.scroller = ao(this), document.documentElement.style.cursor = "grabbing", this.scrollRaf = requestAnimationFrame(this.autoScroll);
				}
				e.preventDefault(), this.seek();
			}
		}, this.autoScroll = () => {
			if (!this.dragging) return;
			let e = this.y < Co ? -10 : this.y > innerHeight - Co ? 10 : 0;
			e && window.scrollBy(0, e);
			let t = this.scroller;
			if (t) {
				let e = t.getBoundingClientRect();
				t.scrollBy(this.x < e.left + Co ? -10 : this.x > e.right - Co ? 10 : 0, this.y < e.top + Co ? -10 : this.y > e.bottom - Co ? 10 : 0);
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
		this.styles = c`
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
		super.connectedCallback(), bo.add(this), this.bind(), typeof ResizeObserver == "function" && (this.resize = new ResizeObserver(this.refresh), this.resize.observe(this)), window.addEventListener("resize", this.refresh), window.addEventListener("scroll", this.refresh, {
			capture: !0,
			passive: !0
		});
	}
	disconnectedCallback() {
		this.release(), bo.delete(this), this.stop?.(), this.stop = null, this.resize?.disconnect(), window.removeEventListener("resize", this.refresh), window.removeEventListener("scroll", this.refresh, !0), cancelAnimationFrame(this.raf), this.raf = 0, clearTimeout(this.noticeTimer), this.notice = null, super.disconnectedCallback();
	}
	updated(e) {
		e.has("links") && e.get("links") !== void 0 && this.bind(), e.has("group") && this.refresh();
	}
	bind() {
		this.stop?.(), this.stop = null;
		let e = this.links?.trim();
		e && (this.stop = k(e, (e) => {
			this.list = uo(e), this.refresh();
		}));
	}
	mine() {
		return [...yo].filter((e) => e.group === this.group && e.jackId);
	}
	colorOf(e, t) {
		return e.color || co(t?.color) || mo(e.from);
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
				d: _o(i(r.center()), i(s.center()), r.side, s.side),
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
			d: _o(a(i), a(r), t.fixed.side, this.aim && !n ? this.aim.side : ""),
			color: o ? co(o.color) || mo(o.jackId) : "var(--sc-primary, #2563eb)",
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
		return po(this.list.filter((e) => (e.from !== t.fixed.jackId || e.to !== t.moved) && (r.multiple || e.to !== r.jackId)), fo(n.jackId), fo(r.jackId)) ? this.loopLabel : "";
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
		this.target && z(this.target, {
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
		let t = vo(this.mine().filter((t) => t.kind === e.seek && t !== e.fixed).map((e) => ({
			jack: e,
			...e.center()
		})).filter((e) => Math.hypot(e.x - this.x, e.y - this.y) < 60 && So(e.jack, e)), this.x, this.y)?.jack ?? null;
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
		return d`<g class=${n ? "cable refused" : "cable"}>
      <path class="under" d=${e}></path><path class="wire" d=${e} style="stroke:${t}"></path>
      ${this.flow ? d`<path class="flow" d=${e}></path>` : u}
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
		return l`<slot></slot>
      <svg aria-hidden="true">${this.wires.map((e) => this.cable(e.d, e.color))}${e ? this.cable(e.d, e.color, e.refused) : u}</svg>
      ${t ? l`<div class=${t.refused ? "tip refused" : "tip"} role="status" style="left:${t.x}%;top:${t.y}px;transform:translate(-${t.x}%,-100%)">${t.text}</div>` : u}`;
	}
};
L([p({ type: String })], Q.prototype, "group", void 0), L([p({ type: String })], Q.prototype, "links", void 0), L([p({ type: String })], Q.prototype, "target", void 0), L([p({ type: Boolean })], Q.prototype, "acyclic", void 0), L([p({ type: Boolean })], Q.prototype, "flow", void 0), L([p({
	type: String,
	attribute: "loop-label"
})], Q.prototype, "loopLabel", void 0), L([p({
	type: String,
	attribute: "signal-label"
})], Q.prototype, "signalLabel", void 0), L([p({
	type: String,
	attribute: "blocked-label"
})], Q.prototype, "blockedLabel", void 0), L([h()], Q.prototype, "wires", void 0), L([h()], Q.prototype, "loose", void 0), L([h()], Q.prototype, "notice", void 0), Q = L([f("sonic-cables")], Q);
// src/shared/concorde-compat.ts
var wo = Symbol.for("creative-stack.compat.if"), To = Symbol.for("creative-stack.compat.value"), Eo = Symbol("sonicValueFormat"), Do = Symbol.for("creative-stack.compat.props");
function Oo(e, t) {
	if (!t) return e;
	let n = e;
	for (let e of t.split(".").filter(Boolean)) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function ko(e, t) {
	let n = Oo(e, t.key);
	return t.equals === "" ? t.not === "" ? t.gt === "" ? t.lt === "" ? !!n : Number(n) < Number(t.lt) : Number(n) > Number(t.gt) : String(n) !== t.not : String(n) === t.equals;
}
var Ao = [
	"dataprovider",
	"key",
	"equals",
	"not",
	"truthy",
	"gt",
	"lt"
], jo = /* @__PURE__ */ new WeakMap();
function Mo(e) {
	return {
		key: e.getAttribute("key") ?? "",
		equals: e.getAttribute("equals") ?? "",
		not: e.getAttribute("not") ?? "",
		truthy: e.hasAttribute("truthy"),
		gt: e.getAttribute("gt") ?? "",
		lt: e.getAttribute("lt") ?? ""
	};
}
function No(e) {
	return e.getAttribute("dataProvider") || w.getAncestorAttributeValue(e, "dataProvider") || null;
}
function Po(e) {
	let t = jo.get(e);
	t || (t = {
		rule: null,
		publisher: null,
		update: () => {
			let t = jo.get(e);
			t?.rule && t.publisher && t.last !== null && ko(t.publisher.get(), t.rule) === t.last || e.requestUpdate();
		},
		observer: null,
		last: null
	}, jo.set(e, t)), Fo(t), t.last = null;
	let n = Mo(e), r = n.key !== "" || n.truthy || n.equals !== "" || n.not !== "" || n.gt !== "" || n.lt !== "" ? No(e) : null;
	if (r) {
		let e = ra(r);
		t.rule = n, t.publisher = e, e.onAssign(t.update, !1), e.onInternalMutation(t.update);
	} else t.rule = null;
	!t.observer && typeof MutationObserver < "u" && (t.observer = new MutationObserver(() => {
		Po(e), e.requestUpdate();
	}), t.observer.observe(e, {
		attributes: !0,
		attributeFilter: Ao
	}));
}
function Fo(e) {
	e.publisher &&= (e.publisher.offAssign(e.update), e.publisher.offInternalMutation(e.update), null);
}
function Io(e) {
	let t = jo.get(e);
	t && (Fo(t), t.observer?.disconnect(), t.observer = null);
}
var Lo = /* @__PURE__ */ new WeakSet();
function Ro(e) {
	Lo.has(e) || (Lo.add(e), e.addController({
		hostConnected: () => Po(e),
		hostDisconnected: () => Io(e)
	}));
}
function zo(e) {
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, wo)) return;
	t[wo] = !0;
	let n = t.render;
	t.render = function() {
		Ro(this);
		let e = jo.get(this);
		if (!e?.rule || !e.publisher) return n.call(this);
		let t = ko(e.publisher.get(), e.rule);
		return e.last = t, t ? l`<slot></slot>` : u;
	};
}
function Bo(e, t) {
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
function Vo(e) {
	if (typeof e != "string") return !1;
	let t = e.trim().charAt(0);
	if (t !== "{" && t !== "[") return !1;
	try {
		return JSON.parse(e), !1;
	} catch {
		return !0;
	}
}
function Ho(e, t) {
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
function Uo(e) {
	let t = Ho(e.prototype, "props");
	if (!t?.desc.set) return;
	let { owner: n, desc: r } = t, i = n;
	if (Object.prototype.hasOwnProperty.call(i, Do)) return;
	i[Do] = !0;
	let a = r.set;
	Object.defineProperty(n, "props", {
		...r,
		set(e) {
			Vo(e) ? e != this._props && (this._props = e, this.publisher && this.publisher.get() != e && this.publisher.set(e), this.requestUpdate()) : a.call(this, e);
		}
	});
}
function Wo(e) {
	Uo(e);
	let t = e.prototype;
	if (Object.prototype.hasOwnProperty.call(t, To)) return;
	t[To] = !0, Object.prototype.hasOwnProperty.call(t, "format") || Object.defineProperty(t, "format", {
		configurable: !0,
		get() {
			return this[Eo] ?? this.getAttribute("format") ?? "";
		},
		set(e) {
			let t = e == null ? void 0 : String(e);
			t !== this[Eo] && (this[Eo] = t, this.requestUpdate());
		}
	});
	let n = t.render;
	t.render = function() {
		let e = this.getAttribute("format") ?? this[Eo] ?? "", t = this.props;
		return !e || typeof t == "object" || t === void 0 ? n.call(this) : l`${Bo(t, e)}<slot name="prefix"></slot><slot></slot
      ><slot name="suffix"></slot>`;
	};
}
function Go(e, t, n) {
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
function Ko(e) {
	let t = e.prototype, n = t._handleClosePop;
	if (!n || t.__sonicNestedPop) return;
	t.__sonicNestedPop = !0;
	let r = (t) => {
		let n = e.pops;
		if (!n) return;
		let r = t.composedPath();
		for (let e of [...n]) e.open && Go(e, r, t.type) && e.hide?.();
	};
	t._handleClosePop = r, e.pops && e.pops.size > 0 && typeof document < "u" && (document.removeEventListener("pointerdown", n), document.removeEventListener("click", n), document.addEventListener("pointerdown", r), document.addEventListener("click", r));
}
var qo = Symbol.for("creative-stack.compat.states"), Jo = Symbol("guardedStateAssign");
function Yo(e, t) {
	if (e === t) return !0;
	let n = (e) => e == null || typeof e != "object" && typeof e != "function";
	return !n(e) || !n(t) || e == null || t == null ? !1 : String(e) === String(t);
}
function Xo(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return /new Date\(\)[\s\S]{0,4}\.getTime\(\)|Date\.now\(\)/.test(t);
}
var Zo = /* @__PURE__ */ new WeakMap(), Qo = 0;
function $o(e) {
	let t = Zo.get(e);
	return t === void 0 && (t = ++Qo, Zo.set(e, t)), t;
}
function es(e) {
	let t = e.onStateAssign;
	if (typeof t != "function" || t[Jo]) return;
	let n = ((n) => {
		Yo(e.state, n) || t(n);
	});
	n[Jo] = !0, e.onStateAssign = n;
	let r = e.statePublisher;
	e.statePath && r && e.isConnected && (r.offAssign(t), r.onAssign(n, !1));
}
function ts() {
	let e = this.state;
	(!Array.isArray(e) && D.isObject(e) || e == null) && (e = "");
	let t = this.handleStates(e);
	if (t.length > 0) return l`${t}`;
	let n = [];
	for (let t of this.templatePartsList) {
		let r = t.getAttribute(this.templateValueAttribute), i = e;
		if (this.inverted && (i = r, r = e), r == "" && (r = this.inverted ? ".*?" : "^$"), new RegExp(r).test(i + "")) n.push(t), t.removeAttribute("mode");
		else {
			let e = new ie(r);
			e.names.length > 0 && e.match(i) && (t.setAttribute("mode", "patternMatching"), n.push(t));
		}
	}
	let r = String(e);
	return l`${ne(n, (e) => $o(e) + "" + r, (t) => {
		if (t?.hasAttribute("dataProviderExpression")) {
			let n = t.getAttribute("dataProviderExpression"), r = "", i = e, a = t.getAttribute(this.templateValueAttribute);
			if (this.inverted && (i = a, a = e), a == "" && (a = this.inverted ? "*" : "^$"), t.getAttribute("mode") == "patternMatching") {
				let e = new ie(a);
				r = new ie(n).stringify(e.match(i));
			} else {
				let e = new RegExp(a), t = (i + "").match(e);
				t && (r = t.shift()?.replace(e, n));
			}
			return l`<div style="display:contents" dataProvider="${r}">
          ${re(t)}
        </div>`;
		}
		return re(t);
	})}`;
}
function ns(e) {
	let t = e.prototype;
	Object.prototype.hasOwnProperty.call(t, qo) || (t[qo] = !0, Xo(t.render) && (t.render = function() {
		return es(this), ts.call(this);
	}));
}
var rs = Symbol.for("creative-stack.compat.fill");
function is(e, t, n) {
	if (typeof e[t] == "function" && typeof n != "function") return !0;
	for (let n = e; n; n = Object.getPrototypeOf(n)) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e) return !!e.get && !e.set;
	}
	return !1;
}
function as(e) {
	if (typeof e != "function") return !1;
	let t = Function.prototype.toString.call(e);
	return t.includes("_templateFillListeners_") && !/["']function["']/.test(t);
}
function os(e) {
	let t = e;
	return !t || typeof t != "object" ? !1 : Object.prototype.hasOwnProperty.call(t, rs) ? !0 : !as(t.startTemplateFilling) || !as(t._publishTemplateFilling_) ? !1 : (t[rs] = !0, t.startTemplateFilling = function(e) {
		if (this._templateFillListeners_.add(e), typeof this._value_ != "object") return;
		let t = this._value_;
		for (let n in t) {
			let r = n, i = t[n];
			e.propertyMap && e.propertyMap[n] && (r = e.propertyMap[n]), is(e, r, i) || e[n] !== void 0 && e[n] !== i && (e[r] = i);
		}
	}, t._publishTemplateFilling_ = function(e, t) {
		this._templateFillListeners_.forEach((n) => {
			let r = Object.getOwnPropertyDescriptor(n, e);
			if (r && !r.set && !r.writable) return;
			let i = n.propertyMap && n.propertyMap[e] ? n.propertyMap[e] : e;
			is(n, i, t) || n[i] !== void 0 && n[i] !== t && (n[i] = t);
		});
	}, !0);
}
var ss = Symbol.for("creative-stack.compat.subscriber");
function cs(e) {
	let t = e.prototype;
	if (typeof t.startPublisher != "function" || Object.prototype.hasOwnProperty.call(t, ss)) return;
	t[ss] = !0;
	let n = t.startPublisher;
	t.startPublisher = function() {
		return this.publisher && typeof this.publisher == "object" && os(Object.getPrototypeOf(this.publisher)), n.call(this);
	};
}
var ls = [
	"sonic-subscriber",
	"sonic-value",
	"sonic-states",
	"sonic-list",
	"sonic-if"
], us = c`
  @media (prefers-reduced-motion: no-preference) {
    progress::-webkit-progress-value {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
    progress::-moz-progress-bar {
      transition: width var(--sc-progress-transition, 180ms) ease-out, inline-size var(--sc-progress-transition, 180ms) ease-out;
    }
  }
`;
function ds(e) {
	return (Array.isArray(e) ? e.flat(Infinity) : [e]).some((e) => {
		if (e === us) return !0;
		let t = "";
		try {
			t = typeof e?.cssText == "string" ? e.cssText : typeof CSSStyleSheet < "u" && e instanceof CSSStyleSheet ? [...e.cssRules].map((e) => e.cssText).join("\n") : "";
		} catch {}
		return /(-webkit-progress-value|-moz-progress-bar)[^{]*\{[^}]*transition/.test(t);
	});
}
var fs = Symbol.for("creative-stack.compat.progress");
function ps(e, t = "sonic-progress") {
	let n = e;
	if (!Object.prototype.hasOwnProperty.call(n, fs) && (n[fs] = !0, Array.isArray(n.elementStyles) && !ds(n.elementStyles) && (n.elementStyles.push(us), typeof document < "u" && typeof document.querySelectorAll == "function"))) for (let e of document.querySelectorAll(t)) {
		let t = e.shadowRoot, n = us.styleSheet;
		if (t) {
			if (n && "adoptedStyleSheets" in t) t.adoptedStyleSheets.includes(n) || (t.adoptedStyleSheets = [...t.adoptedStyleSheets, n]);
			else if (!t.querySelector("style[data-progress-transition]")) {
				let e = document.createElement("style");
				e.setAttribute("data-progress-transition", ""), e.textContent = us.cssText, t.append(e);
			}
		}
	}
}
var ms = !1;
function hs() {
	if (ms || typeof customElements > "u") return;
	ms = !0;
	let e = customElements.get("sonic-if");
	e ? zo(e) : customElements.whenDefined("sonic-if").then((e) => zo(e));
	let t = customElements.get("sonic-value");
	t ? Wo(t) : customElements.whenDefined("sonic-value").then((e) => Wo(e));
	let n = customElements.get("sonic-pop");
	n ? Ko(n) : customElements.whenDefined("sonic-pop").then((e) => Ko(e)), os(_.prototype);
	for (let e of ls) {
		let t = customElements.get(e);
		t ? cs(t) : customElements.whenDefined(e).then((e) => cs(e));
	}
	let r = customElements.get("sonic-states");
	r ? ns(r) : customElements.whenDefined("sonic-states").then((e) => ns(e));
	let i = customElements.get("sonic-progress");
	i ? ps(i) : customElements.whenDefined("sonic-progress").then((e) => ps(e));
}
hs();
// src/addons/plot/force.ts
var gs = 2e3, _s = 1e4, vs = 300, ys = (e) => {
	let t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : NaN;
	return Number.isFinite(t) ? t : void 0;
}, bs = (e) => e == null || typeof e == "object" ? void 0 : String(e);
function xs(e) {
	let t = [], n = [], r = [], i = /* @__PURE__ */ new Map(), a = 0, o = (e) => {
		let t = i.get(e);
		if (t) return t;
		if (n.length >= 2e3) return a++, null;
		let r = { id: e };
		return n.push(r), i.set(e, r), r;
	};
	if (!e || typeof e != "object") return {
		nodes: n,
		links: r,
		errors: t
	};
	let s = e, c = Array.isArray(s.links) ? s.links : Array.isArray(s.edges) ? s.edges : null, l = Array.isArray(s.nodes) || c !== null, u = s.directed === !0;
	if (l) {
		let e = Array.isArray(s.nodes) ? s.nodes : [];
		for (let t of e) {
			let e = t && typeof t == "object" ? t : { id: t }, n = bs(e.id);
			if (n === void 0 || n === "" || i.has(n)) continue;
			let r = o(n);
			if (!r) continue;
			let a = bs(e.label);
			a !== void 0 && (r.label = a);
			let s = bs(e.group);
			s !== void 0 && (r.group = s);
			let c = ys(e.size);
			c !== void 0 && c > 0 && (r.size = c);
			let l = ys(e.x), u = ys(e.y);
			l !== void 0 && u !== void 0 && (r.x = l, r.y = u), e.fixed === !0 && (r.fixed = !0);
		}
		let a = n.slice(), l = (e) => {
			if (e && typeof e == "object") return bs(e.id);
			let t = bs(e);
			if (t !== void 0) return !i.has(t) && typeof e == "number" && Number.isInteger(e) && e >= 0 && e < a.length ? a[e].id : t;
		};
		for (let e of c ?? []) {
			if (r.length >= 1e4) {
				t.push(`trop de liens : ${_s} au plus`);
				break;
			}
			let n, i, a = {};
			if (Array.isArray(e)) {
				n = l(e[0]), i = l(e[1]);
				let t = ys(e[2]);
				t !== void 0 && (a.weight = t), u && (a.directed = !0);
			} else if (e && typeof e == "object") {
				let t = e;
				n = l(t.source ?? t.from), i = l(t.target ?? t.to);
				let r = ys(t.weight ?? t.value);
				r !== void 0 && (a.weight = r);
				let o = bs(t.label);
				o !== void 0 && (a.label = o), (t.directed === !0 || u && t.directed !== !1) && (a.directed = !0);
			}
			n !== void 0 && i !== void 0 && n !== "" && i !== "" && o(n) && o(i) && r.push({
				source: n,
				target: i,
				...a
			});
		}
	} else for (let [e, t] of Object.entries(s)) {
		if (!o(e)) continue;
		let n = (t, n) => {
			r.length >= 1e4 || !o(t) || r.push({
				source: e,
				target: t,
				directed: !0,
				...n !== void 0 && n !== 1 ? { weight: n } : {}
			});
		};
		if (Array.isArray(t)) for (let e of t) {
			let t = bs(e);
			t && n(t);
		}
		else if (t && typeof t == "object") for (let [e, r] of Object.entries(t)) n(e, ys(r));
	}
	return a && t.push(`trop de nœuds : ${gs} au plus (${a} ignorés)`), {
		nodes: n,
		links: r,
		errors: t
	};
}
var Ss = (e, t, n) => Math.min(n, Math.max(t, e)), Cs = (e) => Ss(e.size ?? 6, 2, 40), ws = class {
	constructor(e = {}) {
		this.nodes = [], this.links = [], this.alpha = 1, this.alphaTarget = 0, this.index = /* @__PURE__ */ new Map(), this.ticks = 0, this.rng = new a(e.seed ?? 1), this.charge = e.charge ?? -60, this.linkDistance = e.linkDistance ?? 40, this.gravity = Ss(e.gravity ?? .06, 0, 1), this.padding = e.collidePadding ?? 2, this.alphaMin = e.alphaMin ?? .002, this.alphaDecay = 1 - this.alphaMin ** (1 / 300), this.velocityDecay = Ss(e.velocityDecay ?? .4, 0, 1);
		let t = e.theta ?? .9;
		this.theta2 = t * t;
	}
	setGraph(e) {
		let t = new Map(this.nodes.map((e) => [e.id, e])), n = /* @__PURE__ */ new Map();
		e.nodes.forEach((e, t) => n.set(e.id, t));
		let r = /* @__PURE__ */ new Map();
		for (let t of e.links) (r.get(t.source) ?? r.set(t.source, []).get(t.source)).push(t.target), (r.get(t.target) ?? r.set(t.target, []).get(t.target)).push(t.source);
		let i = 0, a = 10 * Math.sqrt(e.nodes.length + 1) + 20, o = [], s = this.rng.fork("place");
		e.nodes.forEach((e, n) => {
			let c = t.get(e.id), l = Cs(e), u = e.fixed && e.x !== void 0 && e.y !== void 0;
			if (c) {
				i++, o.push({
					...c,
					index: n,
					r: l,
					fx: u ? e.x : c.fx,
					fy: u ? e.y : c.fy
				});
				return;
			}
			let d, f, p = (r.get(e.id) ?? []).map((e) => t.get(e)).find(Boolean), m = s.fork(e.id);
			if (e.x !== void 0 && e.y !== void 0) d = e.x, f = e.y;
			else if (p) {
				let e = m.next() * Math.PI * 2;
				d = p.x + Math.cos(e) * this.linkDistance * .5, f = p.y + Math.sin(e) * this.linkDistance * .5;
			} else {
				let e = m.next() * Math.PI * 2, t = Math.sqrt(m.next()) * a;
				d = Math.cos(e) * t, f = Math.sin(e) * t;
			}
			o.push({
				id: e.id,
				index: n,
				x: d,
				y: f,
				vx: 0,
				vy: 0,
				r: l,
				fx: u ? d : null,
				fy: u ? f : null
			});
		}), this.nodes = o, this.index = n;
		let c = Array(o.length).fill(0), l = [];
		for (let t of e.links) {
			let e = n.get(t.source), r = n.get(t.target);
			e !== void 0 && r !== void 0 && e !== r && (c[e]++, c[r]++, l.push([
				e,
				r,
				t.weight ?? 1
			]));
		}
		return this.links = l.map(([e, t, n]) => ({
			s: e,
			t,
			strength: Ss(1 / Math.min(c[e], c[t]) * Ss(Math.abs(n), .25, 3), 0, 1),
			bias: c[e] / (c[e] + c[t]),
			distance: this.linkDistance + (o[e].r + o[t].r) * .5
		})), i;
	}
	indexOf(e) {
		return this.index.get(e);
	}
	reheat(e = 1) {
		this.alpha = Math.max(this.alpha, Ss(e, 0, 1));
	}
	get settled() {
		return this.alpha < this.alphaMin && this.alphaTarget < this.alphaMin;
	}
	energy() {
		let e = 0;
		for (let t of this.nodes) e += t.vx * t.vx + t.vy * t.vy;
		return e;
	}
	tick(e = 1) {
		for (let t = 0; t < e; t++) {
			this.alpha += (this.alphaTarget - this.alpha) * this.alphaDecay, this.ticks++, this.forceLinks(), this.forceCharge(), this.forceGravity(), this.forceCollide();
			let e = 1 - this.velocityDecay;
			for (let t of this.nodes) t.fx !== null && t.fy !== null ? (t.x = t.fx, t.y = t.fy, t.vx = t.vy = 0) : (t.vx *= e, t.vy *= e, t.x += t.vx, t.y += t.vy);
		}
	}
	jiggle() {
		return (this.rng.next() - .5) * 1e-6;
	}
	forceLinks() {
		let e = this.nodes;
		for (let t of this.links) {
			let n = e[t.s], r = e[t.t], i = r.x + r.vx - n.x - n.vx || this.jiggle(), a = r.y + r.vy - n.y - n.vy || this.jiggle(), o = Math.sqrt(i * i + a * a);
			o = (o - t.distance) / o * this.alpha * t.strength, i *= o, a *= o, r.vx -= i * t.bias, r.vy -= a * t.bias, n.vx += i * (1 - t.bias), n.vy += a * (1 - t.bias);
		}
	}
	forceCharge() {
		let e = this.nodes, t = this.charge * this.alpha;
		if (!t || e.length < 2) return;
		if (e.length <= 300) {
			for (let n = 0; n < e.length; n++) {
				let r = e[n];
				for (let i = n + 1; i < e.length; i++) {
					let n = e[i], a = n.x - r.x, o = n.y - r.y;
					!a && !o && (a = this.jiggle(), o = this.jiggle());
					let s = t / Math.max(a * a + o * o, 1);
					r.vx += a * s, r.vy += o * s, n.vx -= a * s, n.vy -= o * s;
				}
			}
			return;
		}
		let n = this.quadtree();
		for (let r of e) this.applyQuad(n, r, t);
	}
	quadtree() {
		let e = this.nodes, t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
		for (let a of e) a.x < t && (t = a.x), a.y < n && (n = a.y), a.x > r && (r = a.x), a.y > i && (i = a.y);
		let a = Math.max(r - t, i - n, 1), o = (t, n, r, i, a) => {
			let s = 0, c = 0;
			for (let n of t) s += e[n].x, c += e[n].y;
			let l = {
				x0: n,
				y0: r,
				size: i,
				count: t.length,
				cx: s / t.length,
				cy: c / t.length,
				kids: null,
				pts: null
			};
			if (t.length <= 1 || a >= 16) return l.pts = t, l;
			let u = i / 2, d = [
				[],
				[],
				[],
				[]
			];
			for (let i of t) d[+(e[i].x >= n + u) + (e[i].y >= r + u ? 2 : 0)].push(i);
			return l.kids = [], d.forEach((e, t) => {
				e.length && l.kids.push(o(e, n + (t & 1 ? u : 0), r + (t & 2 ? u : 0), u, a + 1));
			}), l;
		};
		return o(e.map((e, t) => t), t, n, a, 0);
	}
	applyQuad(e, t, n) {
		let r = e.cx - t.x, i = e.cy - t.y, a = r * r + i * i;
		if (e.kids && e.size * e.size / Math.max(a, 1e-9) < this.theta2) {
			let o = n * e.count / Math.max(a, 1);
			t.vx += r * o, t.vy += i * o;
		} else if (e.kids) for (let r of e.kids) this.applyQuad(r, t, n);
		else for (let r of e.pts) {
			let e = this.nodes[r];
			if (e === t) continue;
			let i = e.x - t.x, a = e.y - t.y;
			!i && !a && (i = this.jiggle(), a = this.jiggle());
			let o = n / Math.max(i * i + a * a, 1);
			t.vx += i * o, t.vy += a * o;
		}
	}
	forceGravity() {
		let e = this.gravity * this.alpha;
		if (e) for (let t of this.nodes) t.vx -= t.x * e, t.vy -= t.y * e;
	}
	forceCollide() {
		let e = this.nodes;
		if (e.length < 2) return;
		let t = 0;
		for (let n of e) t = Math.max(t, n.r + this.padding);
		let n = t * 2, r = /* @__PURE__ */ new Map(), i = (e, t) => `${Math.floor(e / n)},${Math.floor(t / n)}`;
		e.forEach((e, t) => {
			let n = i(e.x + e.vx, e.y + e.vy);
			(r.get(n) ?? r.set(n, []).get(n)).push(t);
		});
		for (let t = 0; t < e.length; t++) {
			let i = e[t], a = i.x + i.vx, o = i.y + i.vy, s = Math.floor(a / n), c = Math.floor(o / n);
			for (let n = -1; n <= 1; n++) for (let l = -1; l <= 1; l++) {
				let u = r.get(`${s + n},${c + l}`);
				if (u) for (let n of u) {
					if (n <= t) continue;
					let r = e[n], s = i.r + r.r + this.padding * 2, c = a - (r.x + r.vx) || this.jiggle(), l = o - (r.y + r.vy) || this.jiggle(), u = c * c + l * l;
					if (u >= s * s) continue;
					u = Math.sqrt(u);
					let d = (s - u) / u * .7;
					c *= d, l *= d;
					let f = r.r * r.r, p = f / (i.r * i.r + f);
					i.vx += c * p, i.vy += l * p, r.vx -= c * (1 - p), r.vy -= l * (1 - p);
				}
			}
		}
	}
}, Ts = [
	"force",
	"circle",
	"grid",
	"tree"
], Es = (e) => Ts.includes(e) ? e : "force";
function Ds(e, t, n = {}) {
	let r = /* @__PURE__ */ new Map(), i = t.nodes, a = n.spacing ?? 50;
	if (!i.length) return r;
	if (e === "circle") {
		let e = i.length === 1 ? 0 : Math.max(a * 1.5, i.length * a / (2 * Math.PI));
		return i.forEach((t, n) => {
			let a = -Math.PI / 2 + n / i.length * Math.PI * 2;
			r.set(t.id, [Math.cos(a) * e, Math.sin(a) * e]);
		}), r;
	}
	if (e === "grid") {
		let e = Math.ceil(Math.sqrt(i.length)), t = Math.ceil(i.length / e);
		return i.forEach((n, i) => r.set(n.id, [(i % e - (e - 1) / 2) * a, (Math.floor(i / e) - (t - 1) / 2) * a])), r;
	}
	let o = new Map(i.map((e) => [e.id, []])), s = /* @__PURE__ */ new Set();
	for (let e of t.links) o.get(e.source)?.push(e.target), o.get(e.target)?.push(e.source), s.add(e.target);
	let c = [];
	n.root && o.has(n.root) && c.push(n.root);
	let l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = (e) => {
		u.set(e, 0), l.set(e, []);
		let t = [e];
		for (let e = 0; e < t.length; e++) {
			let n = t[e];
			for (let e of o.get(n) ?? []) u.has(e) || (u.set(e, u.get(n) + 1), l.get(n).push(e), l.set(e, []), t.push(e));
		}
	};
	c[0] && d(c[0]);
	let f = [...i.filter((e) => !s.has(e.id)), ...i];
	for (let e of f) u.has(e.id) || (c.push(e.id), d(e.id));
	let p = 0, m = /* @__PURE__ */ new Map(), h = (e) => {
		let t = l.get(e) ?? [], n;
		if (!t.length) n = p++;
		else {
			let e = t.map(h);
			n = (e[0] + e[e.length - 1]) / 2;
		}
		return m.set(e, n), n;
	};
	for (let e of c) h(e), p += .5;
	let g = 0;
	for (let e of u.values()) g = Math.max(g, e);
	let _ = Math.max(p - 1.5, 0);
	for (let e of i) r.set(e.id, [(m.get(e.id) - _ / 2) * a, (u.get(e.id) - g / 2) * a * 1.4]);
	return r;
}
// src/addons/plot/graph.ts
var Os = "sonic-graph", ks = 500, As = {
	nodes: /* @__PURE__ */ new Set(),
	links: /* @__PURE__ */ new Set()
}, js = (e, t) => `${e}\u0000${t}`;
function Ms(e) {
	if (e == null || e === "") return As;
	let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = (e) => e.filter((e) => e != null && typeof e != "object").map(String);
	if (typeof e == "string" || typeof e == "number") t.add(String(e));
	else if (Array.isArray(e)) for (let n of r(e)) t.add(n);
	else if (typeof e == "object") {
		let i = e;
		if (Array.isArray(i.path)) {
			let e = r(i.path);
			e.forEach((r, i) => {
				t.add(r), i && (n.add(js(e[i - 1], r)), n.add(js(r, e[i - 1])));
			});
		}
		if (Array.isArray(i.ids)) for (let e of r(i.ids)) t.add(e);
		i.id !== void 0 && i.id !== null && typeof i.id != "object" && t.add(String(i.id));
	}
	return {
		nodes: t,
		links: n
	};
}
var Ns = (e, t) => Number.isFinite(e) && e !== 0 ? e : t, $ = class extends s {
	constructor(...e) {
		super(...e), this.dataProvider = "", this.data = null, this.layout = "force", this.seed = "1", this.root = "", this.charge = 0, this.linkDistance = 0, this.gravity = -1, this.height = 0, this.directed = !1, this.pin = !1, this.labels = "auto", this.target = "", this.action = "", this.selection = "", this.publishPositions = !1, this.outDataProvider = "", this.gestures = "auto", this.width = 0, this.raw = null, this.sel = As, this.hoverId = null, this.frame = 0, this.stateValue = {
			status: "idle",
			error: null,
			nodes: 0,
			links: 0,
			layout: "force",
			alpha: 0,
			settled: !0,
			hover: null,
			selected: null
		}, this.graph = {
			nodes: [],
			links: [],
			errors: []
		}, this.nodeIn = /* @__PURE__ */ new Map(), this.sim = null, this.simKey = "", this.dataKey = "", this.activeLayout = "force", this.pinned = /* @__PURE__ */ new Set(), this.selectedId = null, this.view = {
			k: 1,
			tx: 0,
			ty: 0
		}, this.userView = !1, this.raf = 0, this.lastPublish = 0, this.lastPublishedKey = "", this.ro = null, this.unsubs = [], this.coop = !1, this.pointers = /* @__PURE__ */ new Map(), this.drag = null, this.pan = null, this.pinch = null, this.groups = /* @__PURE__ */ new Map(), this.maxWeight = 1, this.weightsVary = !1, this.onDown = (e) => {
			let t = e.currentTarget, [n, r] = this.local(e);
			this.pointers.set(e.pointerId, {
				x: n,
				y: r
			});
			try {
				t.setPointerCapture?.(e.pointerId);
			} catch {}
			if (this.pointers.size === 2) {
				this.releaseDrag(!1), this.pan = null;
				let [e, t] = [...this.pointers.values()];
				this.pinch = {
					d: Math.hypot(e.x - t.x, e.y - t.y) || 1,
					k: this.view.k,
					cx: (e.x + t.x) / 2,
					cy: (e.y + t.y) / 2,
					tx: this.view.tx,
					ty: this.view.ty
				};
				return;
			}
			if (this.pointers.size > 2) return;
			let i = this.nodeAt(e), a = this.sim;
			if (i >= 0 && a?.nodes[i]) {
				let t = a.nodes[i];
				this.drag = {
					id: e.pointerId,
					node: i,
					sx: n,
					sy: r,
					moved: !1
				}, t.fx = t.x, t.fy = t.y, this.hoverId = t.id;
			} else this.pan = {
				id: e.pointerId,
				sx: n,
				sy: r,
				tx: this.view.tx,
				ty: this.view.ty
			};
		}, this.onMove = (e) => {
			let [t, n] = this.local(e), r = this.pointers.get(e.pointerId);
			if (r && (r.x = t, r.y = n), this.pinch && this.pointers.size >= 2) {
				let [e, t] = [...this.pointers.values()], n = Math.hypot(e.x - t.x, e.y - t.y) || 1, r = this.pinch, i = Math.min(8, Math.max(.05, r.k * n / r.d)), a = (e.x + t.x) / 2, o = (e.y + t.y) / 2, s = (r.cx - r.tx) / r.k, c = (r.cy - r.ty) / r.k;
				this.view = {
					k: i,
					tx: a - s * i,
					ty: o - c * i
				}, this.userView = !0, this.frame++;
				return;
			}
			let i = this.drag;
			if (i && i.id === e.pointerId) {
				if (!i.moved && Math.hypot(t - i.sx, n - i.sy) < 4) return;
				i.moved = !0;
				let e = this.sim?.nodes[i.node];
				if (!e) return;
				let [r, a] = this.toWorld(t, n);
				e.fx = e.x = r, e.fy = e.y = a, this.activeLayout === "force" && this.sim && (this.sim.alphaTarget = .3, this.sim.reheat(.3), this.start()), this.userView = !0, this.frame++;
				return;
			}
			let a = this.pan;
			if (a && a.id === e.pointerId) this.view = {
				...this.view,
				tx: a.tx + t - a.sx,
				ty: a.ty + n - a.sy
			}, Math.hypot(t - a.sx, n - a.sy) > 2 && (this.userView = !0), this.frame++;
			else if (!this.pointers.size) {
				let t = this.nodeAt(e), n = t >= 0 ? this.sim?.nodes[t]?.id ?? null : null;
				n !== this.hoverId && (this.hoverId = n);
			}
		}, this.onUp = (e) => {
			if (this.pointers.delete(e.pointerId), this.pinch) {
				this.pointers.size < 2 && (this.pinch = null);
				return;
			}
			let t = this.drag;
			t && t.id === e.pointerId && (!t.moved && e.type === "pointerup" && this.tap(t.node), this.releaseDrag(t.moved)), this.pan?.id === e.pointerId && (this.pan = null), e.pointerType !== "mouse" && (this.hoverId = null);
		}, this.onWheel = (e) => {
			if (Ke(this.coop, e)) return;
			e.preventDefault();
			let [t, n] = this.local(e), r = Math.exp(-Math.max(-50, Math.min(50, e.deltaY * (e.deltaMode === 1 ? 16 : 1))) * .002);
			this.zoomAt(t, n, this.view.k * r);
		}, this.onDbl = (e) => {
			this.nodeAt(e) >= 0 || (this.userView = !1, this.frame++);
		};
	}
	static {
		this.styles = c`
    :host {
      display: block;
      position: relative;
      font-family: var(--sc-font-family-base, system-ui, sans-serif);
      color: var(--sc-base-content, currentColor);
      font-size: 12px;
      user-select: none;
      -webkit-user-select: none;
    }
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 14px;
      margin: 0 0 6px;
      padding: 0;
      list-style: none;
    }
    .legend li {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .legend i {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      display: inline-block;
    }
    svg {
      display: block;
      width: 100%;
      overflow: hidden;
      outline: none;
      cursor: grab;
    }
    svg.panning {
      cursor: grabbing;
    }
    svg:focus-visible {
      outline: 2px solid var(--sc-primary, currentColor);
      outline-offset: 2px;
    }
    .link {
      stroke: var(--sc-base-400, #bbb);
      stroke-linecap: round;
      fill: none;
    }
    .arrow {
      fill: var(--sc-base-400, #bbb);
    }
    .link.hl {
      stroke: var(--sc-primary, currentColor);
    }
    .arrow.hl {
      fill: var(--sc-primary, currentColor);
    }
    .node {
      stroke: var(--sc-base, #fff);
      stroke-width: 1.5;
      cursor: pointer;
    }
    .node.sel {
      stroke: var(--sc-base-content, currentColor);
      stroke-width: 3;
    }
    .node.pinned {
      stroke-dasharray: 2 2;
    }
    .dim {
      opacity: 0.18;
    }
    text {
      fill: var(--sc-base-content, currentColor);
      font-size: 11px;
      pointer-events: none;
      paint-order: stroke;
      stroke: var(--sc-base, #fff);
      stroke-width: 3px;
      stroke-linejoin: round;
    }
    text.link-label {
      font-size: 10px;
      opacity: 0.75;
    }
    text.strong {
      font-weight: 600;
    }
    .empty {
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0.6;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), typeof ResizeObserver == "function" && (this.ro = new ResizeObserver((e) => {
			let t = Math.round(e[0]?.contentRect.width ?? 0);
			t && t !== this.width && (this.width = t);
		}), this.ro.observe(this)), this.width = Math.round(this.getBoundingClientRect().width) || this.width || 600;
	}
	disconnectedCallback() {
		this.ro?.disconnect(), this.ro = null;
		for (let e of this.unsubs) e();
		this.unsubs = [], this.stop(), super.disconnectedCallback();
	}
	willUpdate(e) {
		(e.has("dataProvider") || e.has("selection")) && this.listen(), e.has("data") || e.has("raw") || e.has("directed") ? this.loadGraph() : [
			"layout",
			"seed",
			"root",
			"charge",
			"linkDistance",
			"gravity"
		].some((t) => e.has(t)) && this.loadGraph(!0);
	}
	listen() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.dataProvider && this.unsubs.push(k(this.dataProvider, (e) => this.raw = e)), this.selection ? this.unsubs.push(k(this.selection, (e) => this.sel = Ms(e))) : this.sel = As;
	}
	height_() {
		return this.height > 0 ? this.height : 360;
	}
	loadGraph(e = !1) {
		let t = xs(ae(this.data ?? this.raw));
		if (this.directed) for (let e of t.links) e.directed = !0;
		let n = JSON.stringify(t);
		if (!e && this.sim && n === this.dataKey && this.layoutKey() === this.simKey) return;
		this.dataKey = n, this.graph = t, this.nodeIn = new Map(t.nodes.map((e) => [e.id, e])), this.groups = /* @__PURE__ */ new Map();
		for (let e of t.nodes) e.group !== void 0 && !this.groups.has(e.group) && this.groups.set(e.group, this.groups.size);
		let r = t.links.map((e) => Math.abs(e.weight ?? 1));
		this.maxWeight = Math.max(1e-9, ...r, 0), this.weightsVary = r.some((e) => e !== r[0]);
		let i = Es(this.layout), a = this.layoutKey();
		(e || a !== this.simKey || !this.sim) && (this.sim = new ws({
			seed: this.seed || 1,
			charge: Ns(this.charge, -60),
			linkDistance: Ns(this.linkDistance, 40),
			gravity: this.gravity >= 0 ? this.gravity : .06
		}), this.simKey = a, this.userView = !1, this.pinned.clear()), this.activeLayout = i;
		let o = this.sim, s = o.setGraph(t);
		for (let e of o.nodes) {
			let t = this.nodeIn.get(e.id);
			t.fixed && t.x !== void 0 && t.y !== void 0 || this.pinned.has(e.id) || (e.fx = e.fy = null);
		}
		for (let e of [...this.pinned]) this.nodeIn.has(e) || this.pinned.delete(e);
		if (this.hoverId && !this.nodeIn.has(this.hoverId) && (this.hoverId = null), i === "force") o.alpha = 0, o.reheat(s ? .5 : 1), s || this.warm(30), this.start();
		else {
			let e = Ds(i, t, {
				root: this.root || void 0,
				spacing: Ns(this.linkDistance, 50)
			});
			for (let t of o.nodes) {
				let n = e.get(t.id), r = t.fx !== null && t.fy !== null;
				t.x = r ? t.fx : n[0], t.y = r ? t.fy : n[1], t.vx = t.vy = 0;
			}
			o.alpha = 0, this.stop();
		}
		this.frame++;
	}
	layoutKey() {
		return `${Es(this.layout)}|${this.seed}|${this.charge}|${this.linkDistance}|${this.gravity}|${this.root}`;
	}
	warm(e) {
		let t = this.sim;
		if (!t) return;
		let n = performance.now();
		for (; !t.settled && performance.now() - n < e;) t.tick(5);
	}
	settle(e = 1e3) {
		let t = this.sim;
		if (t && this.activeLayout === "force") {
			for (let n = 0; n < e && !t.settled; n++) t.tick();
			this.frame++;
		}
	}
	positions(e = Infinity) {
		let t = {}, n = 0;
		for (let r of this.sim?.nodes ?? []) {
			if (n++ >= e) break;
			t[r.id] = [Math.round(r.x * 10) / 10, Math.round(r.y * 10) / 10];
		}
		return t;
	}
	start() {
		if (this.raf || !this.isConnected) return;
		let e = () => {
			this.raf = 0;
			let t = this.sim;
			!t || this.activeLayout !== "force" || t.settled ? this.frame++ : (t.tick(t.nodes.length > 1e3 ? 1 : 2), this.frame++, this.raf = Ps(e));
		};
		this.raf = Ps(e);
	}
	stop() {
		this.raf && Fs(this.raf), this.raf = 0;
	}
	fit() {
		let e = this.sim?.nodes ?? [], t = this.width || 600, n = this.height_();
		if (!e.length) {
			this.view = {
				k: 1,
				tx: t / 2,
				ty: n / 2
			};
			return;
		}
		let r = Infinity, i = Infinity, a = -Infinity, o = -Infinity;
		for (let t of e) r = Math.min(r, t.x - t.r), i = Math.min(i, t.y - t.r), a = Math.max(a, t.x + t.r), o = Math.max(o, t.y + t.r);
		let s = Math.min(2, (t - 48) / Math.max(a - r, 1), (n - 48) / Math.max(o - i, 1));
		this.view = {
			k: s,
			tx: t / 2 - (r + a) / 2 * s,
			ty: n / 2 - (i + o) / 2 * s
		};
	}
	local(e) {
		let t = this.renderRoot.querySelector("svg")?.getBoundingClientRect();
		return t ? [e.clientX - t.left, e.clientY - t.top] : [e.clientX, e.clientY];
	}
	toWorld(e, t) {
		let { k: n, tx: r, ty: i } = this.view;
		return [(e - r) / n, (t - i) / n];
	}
	zoomAt(e, t, n) {
		let r = this.view, i = Math.min(8, Math.max(.05, n)), [a, o] = this.toWorld(e, t);
		this.view = {
			k: i,
			tx: e - a * i,
			ty: t - o * i
		}, this.userView = !0, r.k !== i && this.frame++;
	}
	nodeAt(e) {
		let t = e.target?.getAttribute?.("data-i");
		return t == null ? -1 : Number(t);
	}
	releaseDrag(e) {
		let t = this.drag;
		if (this.drag = null, !t) return;
		let n = this.sim?.nodes[t.node];
		if (!n) return;
		let r = this.nodeIn.get(n.id), i = !!(r?.fixed && r.x !== void 0 && r.y !== void 0);
		e && this.pin && this.pinned.add(n.id), !i && !this.pinned.has(n.id) && (n.fx = n.fy = null), this.sim && (this.sim.alphaTarget = 0), this.frame++;
	}
	tap(e) {
		let t = this.sim?.nodes[e];
		t && (this.selectedId = t.id, this.target && z(this.target, {
			type: this.action || "graph:select",
			payload: {
				id: t.id,
				node: { ...this.nodeIn.get(t.id) }
			}
		}), this.frame++);
	}
	publish(e = !1) {
		let t = this.sim, n = this.graph, r = n.errors.length ? n.errors.join(" ; ") : null, i = {
			status: r ? "error" : n.nodes.length ? "ready" : "idle",
			error: r,
			nodes: n.nodes.length,
			links: n.links.length,
			layout: this.activeLayout,
			alpha: Math.round((t?.alpha ?? 0) * 1e3) / 1e3,
			settled: this.activeLayout !== "force" || !t || t.settled,
			hover: this.hoverId,
			selected: this.selectedId
		};
		this.publishPositions && (i.positions = this.positions(500));
		let a = `${i.status}|${i.error}|${i.nodes}|${i.links}|${i.layout}|${i.settled}|${i.hover}|${i.selected}`, o = performance.now();
		if (!e && a === this.lastPublishedKey && (i.settled || o - this.lastPublish < 250)) return;
		this.lastPublishedKey = a, this.lastPublish = o, this.stateValue = i;
		let s = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		s && b(s, i);
	}
	firstUpdated() {
		this.coop = Ge(this, [this.renderRoot.querySelector("svg")], He(this.gestures));
	}
	updated(e) {
		e.has("gestures") && (this.coop = Ge(this, [this.renderRoot.querySelector("svg")], He(this.gestures))), this.publish(e.has("outDataProvider") || e.has("publishPositions"));
	}
	color(e) {
		return Te(e === void 0 ? 0 : this.groups.get(e) ?? 0);
	}
	render() {
		let e = this.height_(), t = this.width || 600, n = this.sim, r = n?.nodes ?? [];
		if (!r.length) return l`<div class="empty" style="height:${e}px" part="empty">Aucun nœud</div>`;
		this.userView || this.fit();
		let { k: i, tx: a, ty: o } = this.view, s = (e) => e * i + a, c = (e) => e * i + o, f = this.graph, p = (e) => n.indexOf(e), m = this.hoverId, h = null;
		if (m) {
			h = /* @__PURE__ */ new Set([m]);
			for (let e of f.links) e.source === m && h.add(e.target), e.target === m && h.add(e.source);
		}
		let g = this.sel, _ = this.labels === "always" || this.labels !== "none" && r.length <= 100, v = this.labels !== "none" && (this.labels === "always" || f.links.length <= 60), y = [], b = [];
		for (let e of f.links) {
			let t = p(e.source), n = p(e.target);
			if (t === void 0 || n === void 0) continue;
			let a = r[t], o = r[n], l = s(a.x), u = c(a.y), f = s(o.x), _ = c(o.y), x = f - l, S = _ - u, C = Math.hypot(x, S);
			if (C < 1e-6) continue;
			let w = x / C, T = S / C, E = g.links.has(js(e.source, e.target)), ee = !h || h.has(e.source) && h.has(e.target) && (e.source === m || e.target === m), te = `${E ? "hl" : ""} ${ee ? "" : "dim"}`, ne = this.weightsVary ? 1 + 3 * Math.sqrt(Math.abs(e.weight ?? 1) / this.maxWeight) : 1.5, re = a.r * i, D = o.r * i, ie = l + w * re, ae = u + T * re, O = f - w * D, k = _ - T * D;
			if (e.directed) {
				let e = 6 + ne * 1.5, t = 3 + ne, n = O, r = k;
				O = n - w * e, k = r - T * e, y.push(d`<line class="link ${te}" x1=${ie} y1=${ae} x2=${O} y2=${k} stroke-width=${ne} />`), y.push(d`<path class="arrow ${te}" d=${`M${n},${r}L${O - T * t},${k + w * t}L${O + T * t},${k - w * t}Z`} />`);
			} else y.push(d`<line class="link ${te}" x1=${ie} y1=${ae} x2=${O} y2=${k} stroke-width=${ne} />`);
			e.label && (v || m && ee && h) && b.push(d`<text class="link-label ${ee ? "" : "dim"}" x=${(l + f) / 2} y=${(u + _) / 2 - 3} text-anchor="middle">${e.label}</text>`);
		}
		let x = [], S = [];
		r.forEach((e, t) => {
			let n = this.nodeIn.get(e.id), r = s(e.x), a = c(e.y), o = Math.max(1.5, e.r * i), l = g.nodes.has(e.id), u = h ? !h.has(e.id) : !1, f = this.pinned.has(e.id);
			x.push(d`<circle class="node ${l ? "sel" : ""} ${f ? "pinned" : ""} ${u ? "dim" : ""}" data-i=${t} cx=${r} cy=${a} r=${o} fill=${this.color(n?.group)}><title>${n?.label ?? e.id}</title></circle>`), (_ || l || h && h.has(e.id)) && S.push(d`<text class="${l || e.id === m ? "strong" : ""} ${u ? "dim" : ""}" x=${r} y=${a + o + 12} text-anchor="middle">${n?.label ?? e.id}</text>`);
		});
		let C = this.groups.size > 1 ? [...this.groups.entries()] : [], w = `Graphe, ${f.nodes.length} nœud${f.nodes.length > 1 ? "s" : ""}, ${f.links.length} lien${f.links.length > 1 ? "s" : ""}`;
		return l`
      ${C.length ? l`<ul class="legend" part="legend">${C.map(([e, t]) => l`<li><i style="background:${Te(t)}"></i>${e}</li>`)}</ul>` : u}
      <svg
        class=${this.pan && this.userView ? "panning" : ""}
        viewBox="0 0 ${t} ${e}"
        height=${e}
        role="img"
        aria-label=${w}
        tabindex="0"
        @pointerdown=${this.onDown}
        @pointermove=${this.onMove}
        @pointerup=${this.onUp}
        @pointercancel=${this.onUp}
        @pointerleave=${() => {
			this.pointers.size || (this.hoverId = null);
		}}
        @wheel=${this.onWheel}
        @dblclick=${this.onDbl}
      >
        <g part="links">${y}</g>
        <g part="nodes">${x}</g>
        <g part="labels">${b}${S}</g>
      </svg>
    `;
	}
};
L([p({
	type: String,
	attribute: "data-provider"
})], $.prototype, "dataProvider", void 0), L([p({ type: Object })], $.prototype, "data", void 0), L([p({ type: String })], $.prototype, "layout", void 0), L([p({ type: String })], $.prototype, "seed", void 0), L([p({ type: String })], $.prototype, "root", void 0), L([p({ type: Number })], $.prototype, "charge", void 0), L([p({
	type: Number,
	attribute: "link-distance"
})], $.prototype, "linkDistance", void 0), L([p({ type: Number })], $.prototype, "gravity", void 0), L([p({ type: Number })], $.prototype, "height", void 0), L([p({ type: Boolean })], $.prototype, "directed", void 0), L([p({ type: Boolean })], $.prototype, "pin", void 0), L([p({ type: String })], $.prototype, "labels", void 0), L([p({ type: String })], $.prototype, "target", void 0), L([p({ type: String })], $.prototype, "action", void 0), L([p({ type: String })], $.prototype, "selection", void 0), L([p({
	type: Boolean,
	attribute: "publish-positions"
})], $.prototype, "publishPositions", void 0), L([p({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), L([p({ type: String })], $.prototype, "gestures", void 0), L([h()], $.prototype, "width", void 0), L([h()], $.prototype, "raw", void 0), L([h()], $.prototype, "sel", void 0), L([h()], $.prototype, "hoverId", void 0), L([h()], $.prototype, "frame", void 0), $ = L([f(Os)], $);
var Ps = (e) => typeof requestAnimationFrame == "function" ? requestAnimationFrame(e) : setTimeout(e, 16), Fs = (e) => typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(e) : clearTimeout(e);
export { vs as BARNES_HUT_FROM, ws as ForceSim, Ts as LAYOUTS, _s as MAX_LINKS, gs as MAX_NODES, ks as MAX_PUBLISHED_POSITIONS, _e as PLOT_TYPES, $ as SonicGraph, R as SonicPlot, P as arcPath, de as band, Me as buildChart, F as field, ge as linePath, oe as linear, he as makeFormatter, ce as niceTicks, Cs as nodeRadius, xs as normalizeGraph, Ce as normalizeSpec, N as parseDate, Ms as readSelection, Es as sanitizeLayout, Te as seriesColor, Ds as staticLayout, ue as ticksIn, me as timeTicks };
