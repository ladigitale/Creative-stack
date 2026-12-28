import { LitElement as e, css as t, html as n, nothing as r } from "lit";
import { customElement as i, property as a, state as o } from "lit/decorators.js";
import { dp as s, get as c, set as l } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/audio/dp.ts
function u(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var d = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function f(e, t) {
	let n = s(e), r = null, i = !1, a = (e) => {
		let n = u(e);
		r = d(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = u(n.get()), a = d(e);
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
// src/addons/typst/vendor/typst_ts_web_compiler.js
var p = {
	"return this": function() {
		return globalThis;
	},
	"return 0": () => 0,
	"return true": () => !0,
	"path|return path": (e) => e
};
function m(e, t) {
	let n = e ? `${e}|${t}` : t;
	if (Object.prototype.hasOwnProperty.call(p, n)) return p[n];
	let r = /^throw new Error\('([^'\\]*)'\)$/.exec(t), i = r ? r[1] : "fonction générée refusée (pas d'évaluation de code)";
	return () => {
		throw Error(i);
	};
}
var h;
function g(e) {
	T === w.length && w.push(w.length + 1);
	let t = T;
	return T = w[t], w[t] = e, t;
}
function _(e, t) {
	if (!(e instanceof t)) throw Error(`expected instance of ${t.name}`);
}
var ee = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => e.dtor(e.a, e.b));
function te(e) {
	let t = typeof e;
	if (t == "number" || t == "boolean" || e == null) return `${e}`;
	if (t == "string") return `"${e}"`;
	if (t == "symbol") {
		let t = e.description;
		return t == null ? "Symbol" : `Symbol(${t})`;
	}
	if (t == "function") {
		let t = e.name;
		return typeof t == "string" && t.length > 0 ? `Function(${t})` : "Function";
	}
	if (Array.isArray(e)) {
		let t = e.length, n = "[";
		t > 0 && (n += te(e[0]));
		for (let r = 1; r < t; r++) n += ", " + te(e[r]);
		return n += "]", n;
	}
	let n = /\[object ([^\]]+)\]/.exec(toString.call(e)), r;
	if (n && n.length > 1) r = n[1];
	else return toString.call(e);
	if (r == "Object") try {
		return "Object(" + JSON.stringify(e) + ")";
	} catch {
		return "Object";
	}
	return e instanceof Error ? `${e.name}: ${e.message}\n${e.stack}` : r;
}
function ne(e) {
	e < 132 || (w[e] = T, T = e);
}
function re(e, t) {
	e >>>= 0;
	let n = y(), r = [];
	for (let i = e; i < e + 4 * t; i += 4) r.push(O(n.getUint32(i, !0)));
	return r;
}
function ie(e, t) {
	return e >>>= 0, se().subarray(e / 4, e / 4 + t);
}
function ae(e, t) {
	return e >>>= 0, x().subarray(e / 1, e / 1 + t);
}
var v = null;
function y() {
	return (v === null || v.buffer.detached === !0 || v.buffer.detached === void 0 && v.buffer !== h.memory.buffer) && (v = new DataView(h.memory.buffer)), v;
}
function b(e, t) {
	return e >>>= 0, he(e, t);
}
var oe = null;
function se() {
	return (oe === null || oe.byteLength === 0) && (oe = new Uint32Array(h.memory.buffer)), oe;
}
var ce = null;
function x() {
	return (ce === null || ce.byteLength === 0) && (ce = new Uint8Array(h.memory.buffer)), ce;
}
function S(e) {
	return w[e];
}
function C(e, t) {
	try {
		return e.apply(this, t);
	} catch (e) {
		h.__wbindgen_export3(g(e));
	}
}
var w = Array(128).fill(void 0);
w.push(void 0, null, !0, !1);
var T = w.length;
function E(e) {
	return e == null;
}
function le(e, t, n, r) {
	let i = {
		a: e,
		b: t,
		cnt: 1,
		dtor: n
	}, a = (...e) => {
		i.cnt++;
		let t = i.a;
		i.a = 0;
		try {
			return r(t, i.b, ...e);
		} finally {
			i.a = t, a._wbg_cb_unref();
		}
	};
	return a._wbg_cb_unref = () => {
		--i.cnt === 0 && (i.dtor(i.a, i.b), i.a = 0, ee.unregister(i));
	}, ee.register(a, i, i), a;
}
function ue(e, t) {
	let n = t(e.length * 1, 1) >>> 0;
	return x().set(e, n / 1), A = e.length, n;
}
function de(e, t) {
	let n = t(e.length * 4, 4) >>> 0, r = y();
	for (let t = 0; t < e.length; t++) r.setUint32(n + 4 * t, g(e[t]), !0);
	return A = e.length, n;
}
function D(e, t, n) {
	if (n === void 0) {
		let n = k.encode(e), r = t(n.length, 1) >>> 0;
		return x().subarray(r, r + n.length).set(n), A = n.length, r;
	}
	let r = e.length, i = t(r, 1) >>> 0, a = x(), o = 0;
	for (; o < r; o++) {
		let t = e.charCodeAt(o);
		if (t > 127) break;
		a[i + o] = t;
	}
	if (o !== r) {
		o !== 0 && (e = e.slice(o)), i = n(i, r, r = o + e.length * 3, 1) >>> 0;
		let t = x().subarray(i + o, i + r), a = k.encodeInto(e, t);
		o += a.written, i = n(i, r, o, 1) >>> 0;
	}
	return A = o, i;
}
function O(e) {
	let t = S(e);
	return ne(e), t;
}
var fe = new TextDecoder("utf-8", {
	ignoreBOM: !0,
	fatal: !0
});
fe.decode();
var pe = 2146435072, me = 0;
function he(e, t) {
	return me += t, me >= pe && (fe = new TextDecoder("utf-8", {
		ignoreBOM: !0,
		fatal: !0
	}), fe.decode(), me = t), fe.decode(x().subarray(e, e + t));
}
var k = new TextEncoder();
"encodeInto" in k || (k.encodeInto = function(e, t) {
	let n = k.encode(e);
	return t.set(n), {
		read: e.length,
		written: n.length
	};
});
var A = 0;
function ge(e, t, n) {
	h.__wasm_bindgen_func_elem_944(e, t, g(n));
}
function _e(e, t, n, r) {
	h.__wasm_bindgen_func_elem_37350(e, t, g(n), g(r));
}
var ve = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => h.__wbg_incrserver_free(e >>> 0, 1)), ye = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => h.__wbg_proxycontext_free(e >>> 0, 1)), be = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => h.__wbg_typstcompileworld_free(e >>> 0, 1)), xe = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => h.__wbg_typstcompiler_free(e >>> 0, 1)), Se = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => h.__wbg_typstcompilerbuilder_free(e >>> 0, 1)), Ce = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => h.__wbg_typstfontresolver_free(e >>> 0, 1)), we = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => h.__wbg_typstfontresolverbuilder_free(e >>> 0, 1)), Te = class e {
	static __wrap(t) {
		t >>>= 0;
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, ve.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, ve.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		h.__wbg_incrserver_free(e, 0);
	}
	set_attach_debug_info(e) {
		h.incrserver_set_attach_debug_info(this.__wbg_ptr, e);
	}
	current() {
		try {
			let n = h.__wbindgen_add_to_stack_pointer(-16);
			h.incrserver_current(n, this.__wbg_ptr);
			var e = y().getInt32(n + 0, !0), t = y().getInt32(n + 4, !0);
			let r;
			return e !== 0 && (r = ae(e, t).slice(), h.__wbindgen_export4(e, t * 1, 1)), r;
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	reset() {
		h.incrserver_reset(this.__wbg_ptr);
	}
};
Symbol.dispose && (Te.prototype[Symbol.dispose] = Te.prototype.free);
var Ee = class e {
	static __wrap(t) {
		t >>>= 0;
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, ye.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, ye.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		h.__wbg_proxycontext_free(e, 0);
	}
	constructor(e) {
		let t = h.proxycontext_new(g(e));
		return this.__wbg_ptr = t >>> 0, ye.register(this, this.__wbg_ptr, this), this;
	}
	get context() {
		return O(h.proxycontext_context(this.__wbg_ptr));
	}
	untar(e, t) {
		try {
			let r = h.__wbindgen_add_to_stack_pointer(-16), i = ue(e, h.__wbindgen_export), a = A;
			h.proxycontext_untar(r, this.__wbg_ptr, i, a, g(t));
			var n = y().getInt32(r + 0, !0);
			if (y().getInt32(r + 4, !0)) throw O(n);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
};
Symbol.dispose && (Ee.prototype[Symbol.dispose] = Ee.prototype.free);
var De = class e {
	static __wrap(t) {
		t >>>= 0;
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, be.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, be.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		h.__wbg_typstcompileworld_free(e, 0);
	}
	compile(e, t) {
		try {
			let i = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstcompileworld_compile(i, this.__wbg_ptr, e, t);
			var n = y().getInt32(i + 0, !0), r = y().getInt32(i + 4, !0);
			if (y().getInt32(i + 8, !0)) throw O(r);
			return O(n);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	title(e) {
		try {
			let i = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstcompileworld_title(i, this.__wbg_ptr, e);
			var t = y().getInt32(i + 0, !0), n = y().getInt32(i + 4, !0), r = y().getInt32(i + 8, !0);
			if (y().getInt32(i + 12, !0)) throw O(r);
			let a;
			return t !== 0 && (a = b(t, n).slice(), h.__wbindgen_export4(t, n * 1, 1)), a;
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	get_artifact(e, t) {
		try {
			let i = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstcompileworld_get_artifact(i, this.__wbg_ptr, e, t);
			var n = y().getInt32(i + 0, !0), r = y().getInt32(i + 4, !0);
			if (y().getInt32(i + 8, !0)) throw O(r);
			return O(n);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	query(e, t, n) {
		let r, i;
		try {
			let p = h.__wbindgen_add_to_stack_pointer(-16), m = D(t, h.__wbindgen_export, h.__wbindgen_export2), g = A;
			var a = E(n) ? 0 : D(n, h.__wbindgen_export, h.__wbindgen_export2), o = A;
			h.typstcompileworld_query(p, this.__wbg_ptr, e, m, g, a, o);
			var s = y().getInt32(p + 0, !0), c = y().getInt32(p + 4, !0), l = y().getInt32(p + 8, !0), u = y().getInt32(p + 12, !0), d = s, f = c;
			if (u) throw d = 0, f = 0, O(l);
			return r = d, i = f, b(d, f);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16), h.__wbindgen_export4(r, i, 1);
		}
	}
	incr_compile(e, t) {
		try {
			let i = h.__wbindgen_add_to_stack_pointer(-16);
			_(e, Te), h.typstcompileworld_incr_compile(i, this.__wbg_ptr, e.__wbg_ptr, t);
			var n = y().getInt32(i + 0, !0), r = y().getInt32(i + 4, !0);
			if (y().getInt32(i + 8, !0)) throw O(r);
			return O(n);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
};
Symbol.dispose && (De.prototype[Symbol.dispose] = De.prototype.free);
var Oe = class e {
	static __wrap(t) {
		t >>>= 0;
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, xe.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, xe.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		h.__wbg_typstcompiler_free(e, 0);
	}
	reset() {
		try {
			let t = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstcompiler_reset(t, this.__wbg_ptr);
			var e = y().getInt32(t + 0, !0);
			if (y().getInt32(t + 4, !0)) throw O(e);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	set_fonts(e) {
		try {
			let n = h.__wbindgen_add_to_stack_pointer(-16);
			_(e, Ae), h.typstcompiler_set_fonts(n, this.__wbg_ptr, e.__wbg_ptr);
			var t = y().getInt32(n + 0, !0);
			if (y().getInt32(n + 4, !0)) throw O(t);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	set_inputs(e) {
		try {
			let n = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstcompiler_set_inputs(n, this.__wbg_ptr, g(e));
			var t = y().getInt32(n + 0, !0);
			if (y().getInt32(n + 4, !0)) throw O(t);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	add_source(e, t) {
		let n = D(e, h.__wbindgen_export, h.__wbindgen_export2), r = A, i = D(t, h.__wbindgen_export, h.__wbindgen_export2), a = A;
		return h.typstcompiler_add_source(this.__wbg_ptr, n, r, i, a) !== 0;
	}
	map_shadow(e, t) {
		let n = D(e, h.__wbindgen_export, h.__wbindgen_export2), r = A, i = ue(t, h.__wbindgen_export), a = A;
		return h.typstcompiler_map_shadow(this.__wbg_ptr, n, r, i, a) !== 0;
	}
	unmap_shadow(e) {
		let t = D(e, h.__wbindgen_export, h.__wbindgen_export2), n = A;
		return h.typstcompiler_unmap_shadow(this.__wbg_ptr, t, n) !== 0;
	}
	reset_shadow() {
		h.typstcompiler_reset_shadow(this.__wbg_ptr);
	}
	get_loaded_fonts() {
		try {
			let r = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstcompiler_get_loaded_fonts(r, this.__wbg_ptr);
			var e = y().getInt32(r + 0, !0), t = y().getInt32(r + 4, !0), n = re(e, t).slice();
			return h.__wbindgen_export4(e, t * 4, 4), n;
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	get_ast(e) {
		let t, n;
		try {
			let l = h.__wbindgen_add_to_stack_pointer(-16), u = D(e, h.__wbindgen_export, h.__wbindgen_export2), d = A;
			h.typstcompiler_get_ast(l, this.__wbg_ptr, u, d);
			var r = y().getInt32(l + 0, !0), i = y().getInt32(l + 4, !0), a = y().getInt32(l + 8, !0), o = y().getInt32(l + 12, !0), s = r, c = i;
			if (o) throw s = 0, c = 0, O(a);
			return t = s, n = c, b(s, c);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16), h.__wbindgen_export4(t, n, 1);
		}
	}
	get_semantic_token_legend() {
		try {
			let n = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstcompiler_get_semantic_token_legend(n, this.__wbg_ptr);
			var e = y().getInt32(n + 0, !0), t = y().getInt32(n + 4, !0);
			if (y().getInt32(n + 8, !0)) throw O(t);
			return O(e);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	get_semantic_tokens(e, t, n) {
		try {
			let l = h.__wbindgen_add_to_stack_pointer(-16), u = D(e, h.__wbindgen_export, h.__wbindgen_export2), d = A;
			var r = E(t) ? 0 : D(t, h.__wbindgen_export, h.__wbindgen_export2), i = A, a = E(n) ? 0 : D(n, h.__wbindgen_export, h.__wbindgen_export2), o = A;
			h.typstcompiler_get_semantic_tokens(l, this.__wbg_ptr, u, d, r, i, a, o);
			var s = y().getInt32(l + 0, !0), c = y().getInt32(l + 4, !0);
			if (y().getInt32(l + 8, !0)) throw O(c);
			return O(s);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	snapshot(e, t, n) {
		try {
			let d = h.__wbindgen_add_to_stack_pointer(-16);
			var r = E(e) ? 0 : D(e, h.__wbindgen_export, h.__wbindgen_export2), i = A, a = E(t) ? 0 : D(t, h.__wbindgen_export, h.__wbindgen_export2), o = A, s = E(n) ? 0 : de(n, h.__wbindgen_export), c = A;
			h.typstcompiler_snapshot(d, this.__wbg_ptr, r, i, a, o, s, c);
			var l = y().getInt32(d + 0, !0), u = y().getInt32(d + 4, !0);
			if (y().getInt32(d + 8, !0)) throw O(u);
			return De.__wrap(l);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	get_artifact(e, t) {
		try {
			let i = h.__wbindgen_add_to_stack_pointer(-16), a = D(e, h.__wbindgen_export, h.__wbindgen_export2), o = A;
			h.typstcompiler_get_artifact(i, this.__wbg_ptr, a, o, t);
			var n = y().getInt32(i + 0, !0), r = y().getInt32(i + 4, !0);
			if (y().getInt32(i + 8, !0)) throw O(r);
			return O(n);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	compile(e, t, n, r) {
		try {
			let u = h.__wbindgen_add_to_stack_pointer(-16);
			var i = E(e) ? 0 : D(e, h.__wbindgen_export, h.__wbindgen_export2), a = A, o = E(t) ? 0 : de(t, h.__wbindgen_export), s = A;
			let d = D(n, h.__wbindgen_export, h.__wbindgen_export2), f = A;
			h.typstcompiler_compile(u, this.__wbg_ptr, i, a, o, s, d, f, r);
			var c = y().getInt32(u + 0, !0), l = y().getInt32(u + 4, !0);
			if (y().getInt32(u + 8, !0)) throw O(l);
			return O(c);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	query(e, t, n, r) {
		let i, a;
		try {
			let _ = h.__wbindgen_add_to_stack_pointer(-16), ee = D(e, h.__wbindgen_export, h.__wbindgen_export2), te = A;
			var o = E(t) ? 0 : de(t, h.__wbindgen_export), s = A;
			let ne = D(n, h.__wbindgen_export, h.__wbindgen_export2), re = A;
			var c = E(r) ? 0 : D(r, h.__wbindgen_export, h.__wbindgen_export2), l = A;
			h.typstcompiler_query(_, this.__wbg_ptr, ee, te, o, s, ne, re, c, l);
			var u = y().getInt32(_ + 0, !0), d = y().getInt32(_ + 4, !0), f = y().getInt32(_ + 8, !0), p = y().getInt32(_ + 12, !0), m = u, g = d;
			if (p) throw m = 0, g = 0, O(f);
			return i = m, a = g, b(m, g);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16), h.__wbindgen_export4(i, a, 1);
		}
	}
	create_incr_server() {
		try {
			let n = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstcompiler_create_incr_server(n, this.__wbg_ptr);
			var e = y().getInt32(n + 0, !0), t = y().getInt32(n + 4, !0);
			if (y().getInt32(n + 8, !0)) throw O(t);
			return Te.__wrap(e);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	incr_compile(e, t, n, r) {
		try {
			let c = h.__wbindgen_add_to_stack_pointer(-16), l = D(e, h.__wbindgen_export, h.__wbindgen_export2), u = A;
			var i = E(t) ? 0 : de(t, h.__wbindgen_export), a = A;
			_(n, Te), h.typstcompiler_incr_compile(c, this.__wbg_ptr, l, u, i, a, n.__wbg_ptr, r);
			var o = y().getInt32(c + 0, !0), s = y().getInt32(c + 4, !0);
			if (y().getInt32(c + 8, !0)) throw O(s);
			return O(o);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
};
Symbol.dispose && (Oe.prototype[Symbol.dispose] = Oe.prototype.free);
var ke = class {
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, Se.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		h.__wbg_typstcompilerbuilder_free(e, 0);
	}
	constructor() {
		try {
			let n = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstcompilerbuilder_new(n);
			var e = y().getInt32(n + 0, !0), t = y().getInt32(n + 4, !0);
			if (y().getInt32(n + 8, !0)) throw O(t);
			return this.__wbg_ptr = e >>> 0, Se.register(this, this.__wbg_ptr, this), this;
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	set_dummy_access_model() {
		try {
			let t = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstcompilerbuilder_set_dummy_access_model(t, this.__wbg_ptr);
			var e = y().getInt32(t + 0, !0);
			if (y().getInt32(t + 4, !0)) throw O(e);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	set_access_model(e, t, n, r, i) {
		return O(h.typstcompilerbuilder_set_access_model(this.__wbg_ptr, g(e), g(t), g(n), g(r), g(i)));
	}
	set_package_registry(e, t) {
		return O(h.typstcompilerbuilder_set_package_registry(this.__wbg_ptr, g(e), g(t)));
	}
	add_raw_font(e) {
		return O(h.typstcompilerbuilder_add_raw_font(this.__wbg_ptr, g(e)));
	}
	add_lazy_font(e, t) {
		return O(h.typstcompilerbuilder_add_lazy_font(this.__wbg_ptr, g(e), g(t)));
	}
	build() {
		let e = this.__destroy_into_raw();
		return O(h.typstcompilerbuilder_build(e));
	}
};
Symbol.dispose && (ke.prototype[Symbol.dispose] = ke.prototype.free);
var Ae = class e {
	static __wrap(t) {
		t >>>= 0;
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, Ce.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, Ce.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		h.__wbg_typstfontresolver_free(e, 0);
	}
};
Symbol.dispose && (Ae.prototype[Symbol.dispose] = Ae.prototype.free);
var je = class {
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, we.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		h.__wbg_typstfontresolverbuilder_free(e, 0);
	}
	constructor() {
		try {
			let n = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstfontresolverbuilder_new(n);
			var e = y().getInt32(n + 0, !0), t = y().getInt32(n + 4, !0);
			if (y().getInt32(n + 8, !0)) throw O(t);
			return this.__wbg_ptr = e >>> 0, we.register(this, this.__wbg_ptr, this), this;
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	get_font_info(e) {
		try {
			let r = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstfontresolverbuilder_get_font_info(r, this.__wbg_ptr, g(e));
			var t = y().getInt32(r + 0, !0), n = y().getInt32(r + 4, !0);
			if (y().getInt32(r + 8, !0)) throw O(n);
			return O(t);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	add_raw_font(e) {
		try {
			let n = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstfontresolverbuilder_add_raw_font(n, this.__wbg_ptr, g(e));
			var t = y().getInt32(n + 0, !0);
			if (y().getInt32(n + 4, !0)) throw O(t);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	add_lazy_font(e, t) {
		try {
			let r = h.__wbindgen_add_to_stack_pointer(-16);
			h.typstfontresolverbuilder_add_lazy_font(r, this.__wbg_ptr, g(e), g(t));
			var n = y().getInt32(r + 0, !0);
			if (y().getInt32(r + 4, !0)) throw O(n);
		} finally {
			h.__wbindgen_add_to_stack_pointer(16);
		}
	}
	build() {
		let e = this.__destroy_into_raw();
		return O(h.typstfontresolverbuilder_build(e));
	}
};
Symbol.dispose && (je.prototype[Symbol.dispose] = je.prototype.free);
var Me = /* @__PURE__ */ new Set([
	"basic",
	"cors",
	"default"
]);
async function Ne(e, t) {
	if (typeof Response == "function" && e instanceof Response) {
		if (typeof WebAssembly.instantiateStreaming == "function") try {
			return await WebAssembly.instantiateStreaming(e, t);
		} catch (t) {
			if (e.ok && Me.has(e.type) && e.headers.get("Content-Type") !== "application/wasm") console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", t);
			else throw t;
		}
		let n = await e.arrayBuffer();
		return await WebAssembly.instantiate(n, t);
	}
	{
		let n = await WebAssembly.instantiate(e, t);
		return n instanceof WebAssembly.Instance ? {
			instance: n,
			module: e
		} : n;
	}
}
function Pe() {
	let e = {};
	return e.wbg = {}, e.wbg.__wbg_Error_52673b7de5a0ca89 = function(e, t) {
		return g(Error(b(e, t)));
	}, e.wbg.__wbg_Number_2d1dcfcf4ec51736 = function(e) {
		return Number(S(e));
	}, e.wbg.__wbg___wbindgen_bigint_get_as_i64_6e32f5e6aff02e1d = function(e, t) {
		let n = S(t), r = typeof n == "bigint" ? n : void 0;
		y().setBigInt64(e + 8, E(r) ? BigInt(0) : r, !0), y().setInt32(e + 0, !E(r), !0);
	}, e.wbg.__wbg___wbindgen_boolean_get_dea25b33882b895b = function(e) {
		let t = S(e), n = typeof t == "boolean" ? t : void 0;
		return E(n) ? 16777215 : +!!n;
	}, e.wbg.__wbg___wbindgen_debug_string_adfb662ae34724b6 = function(e, t) {
		let n = D(te(S(t)), h.__wbindgen_export, h.__wbindgen_export2), r = A;
		y().setInt32(e + 4, r, !0), y().setInt32(e + 0, n, !0);
	}, e.wbg.__wbg___wbindgen_in_0d3e1e8f0c669317 = function(e, t) {
		return S(e) in S(t);
	}, e.wbg.__wbg___wbindgen_is_bigint_0e1a2e3f55cfae27 = function(e) {
		return typeof S(e) == "bigint";
	}, e.wbg.__wbg___wbindgen_is_function_8d400b8b1af978cd = function(e) {
		return typeof S(e) == "function";
	}, e.wbg.__wbg___wbindgen_is_object_ce774f3490692386 = function(e) {
		let t = S(e);
		return typeof t == "object" && !!t;
	}, e.wbg.__wbg___wbindgen_is_string_704ef9c8fc131030 = function(e) {
		return typeof S(e) == "string";
	}, e.wbg.__wbg___wbindgen_is_undefined_f6b95eab589e0269 = function(e) {
		return S(e) === void 0;
	}, e.wbg.__wbg___wbindgen_jsval_eq_b6101cc9cef1fe36 = function(e, t) {
		return S(e) === S(t);
	}, e.wbg.__wbg___wbindgen_jsval_loose_eq_766057600fdd1b0d = function(e, t) {
		return S(e) == S(t);
	}, e.wbg.__wbg___wbindgen_number_get_9619185a74197f95 = function(e, t) {
		let n = S(t), r = typeof n == "number" ? n : void 0;
		y().setFloat64(e + 8, E(r) ? 0 : r, !0), y().setInt32(e + 0, !E(r), !0);
	}, e.wbg.__wbg___wbindgen_string_get_a2a31e16edf96e42 = function(e, t) {
		let n = S(t), r = typeof n == "string" ? n : void 0;
		var i = E(r) ? 0 : D(r, h.__wbindgen_export, h.__wbindgen_export2), a = A;
		y().setInt32(e + 4, a, !0), y().setInt32(e + 0, i, !0);
	}, e.wbg.__wbg___wbindgen_throw_dd24417ed36fc46e = function(e, t) {
		throw Error(b(e, t));
	}, e.wbg.__wbg__wbg_cb_unref_87dfb5aaa0cbcea7 = function(e) {
		S(e)._wbg_cb_unref();
	}, e.wbg.__wbg_call_3020136f7a2d6e44 = function() {
		return C(function(e, t, n) {
			return g(S(e).call(S(t), S(n)));
		}, arguments);
	}, e.wbg.__wbg_call_78f94eb02ec7f9b2 = function() {
		return C(function(e, t, n, r, i) {
			return g(S(e).call(S(t), S(n), S(r), S(i)));
		}, arguments);
	}, e.wbg.__wbg_call_abb4ff46ce38be40 = function() {
		return C(function(e, t) {
			return g(S(e).call(S(t)));
		}, arguments);
	}, e.wbg.__wbg_done_62ea16af4ce34b24 = function(e) {
		return S(e).done;
	}, e.wbg.__wbg_entries_83c79938054e065f = function(e) {
		return g(Object.entries(S(e)));
	}, e.wbg.__wbg_error_7534b8e9a36f1ab4 = function(e, t) {
		let n, r;
		try {
			n = e, r = t, console.error(b(e, t));
		} finally {
			h.__wbindgen_export4(n, r, 1);
		}
	}, e.wbg.__wbg_error_85faeb8919b11cc6 = function(e, t, n) {
		console.error(S(e), S(t), S(n));
	}, e.wbg.__wbg_getTimezoneOffset_45389e26d6f46823 = function(e) {
		return S(e).getTimezoneOffset();
	}, e.wbg.__wbg_get_6b7bd52aca3f9671 = function(e, t) {
		let n = S(e)[t >>> 0];
		return g(n);
	}, e.wbg.__wbg_get_af9dab7e9603ea93 = function() {
		return C(function(e, t) {
			return g(Reflect.get(S(e), S(t)));
		}, arguments);
	}, e.wbg.__wbg_get_with_ref_key_1dc361bd10053bfe = function(e, t) {
		let n = S(e)[S(t)];
		return g(n);
	}, e.wbg.__wbg_info_ce6bcc489c22f6f0 = function(e) {
		console.info(S(e));
	}, e.wbg.__wbg_instanceof_ArrayBuffer_f3320d2419cd0355 = function(e) {
		let t;
		try {
			t = S(e) instanceof ArrayBuffer;
		} catch {
			t = !1;
		}
		return t;
	}, e.wbg.__wbg_instanceof_Map_084be8da74364158 = function(e) {
		let t;
		try {
			t = S(e) instanceof Map;
		} catch {
			t = !1;
		}
		return t;
	}, e.wbg.__wbg_instanceof_Uint8Array_da54ccc9d3e09434 = function(e) {
		let t;
		try {
			t = S(e) instanceof Uint8Array;
		} catch {
			t = !1;
		}
		return t;
	}, e.wbg.__wbg_isArray_51fd9e6422c0a395 = function(e) {
		return Array.isArray(S(e));
	}, e.wbg.__wbg_isSafeInteger_ae7d3f054d55fa16 = function(e) {
		return Number.isSafeInteger(S(e));
	}, e.wbg.__wbg_iterator_27b7c8b35ab3e86b = function() {
		let e = Symbol.iterator;
		return g(e);
	}, e.wbg.__wbg_length_22ac23eaec9d8053 = function(e) {
		return S(e).length;
	}, e.wbg.__wbg_length_d45040a40c570362 = function(e) {
		return S(e).length;
	}, e.wbg.__wbg_new_1ba21ce319a06297 = function() {
		return g({});
	}, e.wbg.__wbg_new_25f239778d6112b9 = function() {
		return g([]);
	}, e.wbg.__wbg_new_6421f6084cc5bc5a = function(e) {
		return g(new Uint8Array(S(e)));
	}, e.wbg.__wbg_new_8a6f238a6ece86ea = function() {
		return g(/* @__PURE__ */ Error());
	}, e.wbg.__wbg_new_b2db8aa2650f793a = function(e) {
		return g(new Date(S(e)));
	}, e.wbg.__wbg_new_df1173567d5ff028 = function(e, t) {
		return g(Error(b(e, t)));
	}, e.wbg.__wbg_new_ff12d2b041fb48f1 = function(e, t) {
		try {
			var n = {
				a: e,
				b: t
			};
			return g(new Promise((e, t) => {
				let r = n.a;
				n.a = 0;
				try {
					return _e(r, n.b, e, t);
				} finally {
					n.a = r;
				}
			}));
		} finally {
			n.a = n.b = 0;
		}
	}, e.wbg.__wbg_new_from_slice_db0691b69e9d3891 = function(e, t) {
		return g(new Uint32Array(ie(e, t)));
	}, e.wbg.__wbg_new_from_slice_f9c22b9153b26992 = function(e, t) {
		return g(new Uint8Array(ae(e, t)));
	}, e.wbg.__wbg_new_no_args_cb138f77cf6151ee = function(e, t) {
		return g(m(null, b(e, t)));
	}, e.wbg.__wbg_new_with_args_df9e7125ffe55248 = function(e, t, n, r) {
		return g(m(b(e, t), b(n, r)));
	}, e.wbg.__wbg_next_138a17bbf04e926c = function(e) {
		let t = S(e).next;
		return g(t);
	}, e.wbg.__wbg_next_3cfe5c0fe2a4cc53 = function() {
		return C(function(e) {
			return g(S(e).next());
		}, arguments);
	}, e.wbg.__wbg_now_69d776cd24f5215b = function() {
		return Date.now();
	}, e.wbg.__wbg_prototypesetcall_dfe9b766cdc1f1fd = function(e, t, n) {
		Uint8Array.prototype.set.call(ae(e, t), S(n));
	}, e.wbg.__wbg_proxycontext_new = function(e) {
		return g(Ee.__wrap(e));
	}, e.wbg.__wbg_push_7d9be8f38fc13975 = function(e, t) {
		return S(e).push(S(t));
	}, e.wbg.__wbg_queueMicrotask_9b549dfce8865860 = function(e) {
		let t = S(e).queueMicrotask;
		return g(t);
	}, e.wbg.__wbg_queueMicrotask_fca69f5bfad613a5 = function(e) {
		queueMicrotask(S(e));
	}, e.wbg.__wbg_resolve_fd5bfbaa4ce36e1e = function(e) {
		return g(Promise.resolve(S(e)));
	}, e.wbg.__wbg_set_3f1d0b984ed272ed = function(e, t, n) {
		S(e)[O(t)] = O(n);
	}, e.wbg.__wbg_set_781438a03c0c3c81 = function() {
		return C(function(e, t, n) {
			return Reflect.set(S(e), S(t), S(n));
		}, arguments);
	}, e.wbg.__wbg_set_7df433eea03a5c14 = function(e, t, n) {
		S(e)[t >>> 0] = O(n);
	}, e.wbg.__wbg_stack_0ed75d68575b0f3c = function(e, t) {
		let n = S(t).stack, r = D(n, h.__wbindgen_export, h.__wbindgen_export2), i = A;
		y().setInt32(e + 4, i, !0), y().setInt32(e + 0, r, !0);
	}, e.wbg.__wbg_static_accessor_GLOBAL_769e6b65d6557335 = function() {
		let e = typeof global > "u" ? null : global;
		return E(e) ? 0 : g(e);
	}, e.wbg.__wbg_static_accessor_GLOBAL_THIS_60cf02db4de8e1c1 = function() {
		let e = typeof globalThis > "u" ? null : globalThis;
		return E(e) ? 0 : g(e);
	}, e.wbg.__wbg_static_accessor_SELF_08f5a74c69739274 = function() {
		let e = typeof self > "u" ? null : self;
		return E(e) ? 0 : g(e);
	}, e.wbg.__wbg_static_accessor_WINDOW_a8924b26aa92d024 = function() {
		let e = typeof window > "u" ? null : window;
		return E(e) ? 0 : g(e);
	}, e.wbg.__wbg_then_4f95312d68691235 = function(e, t) {
		return g(S(e).then(S(t)));
	}, e.wbg.__wbg_typstcompiler_new = function(e) {
		return g(Oe.__wrap(e));
	}, e.wbg.__wbg_typstfontresolver_new = function(e) {
		return g(Ae.__wrap(e));
	}, e.wbg.__wbg_value_57b7b035e117f7ee = function(e) {
		let t = S(e).value;
		return g(t);
	}, e.wbg.__wbindgen_cast_2241b6af4c4b2941 = function(e, t) {
		return g(b(e, t));
	}, e.wbg.__wbindgen_cast_3334ea73b4b28ba3 = function(e, t) {
		return g(le(e, t, h.__wasm_bindgen_func_elem_957, ge));
	}, e.wbg.__wbindgen_cast_4625c577ab2ec9ee = function(e) {
		return g(BigInt.asUintN(64, e));
	}, e.wbg.__wbindgen_cast_9ae0607507abb057 = function(e) {
		return g(e);
	}, e.wbg.__wbindgen_cast_d6cd19b81560fd6e = function(e) {
		return g(e);
	}, e.wbg.__wbindgen_object_clone_ref = function(e) {
		return g(S(e));
	}, e.wbg.__wbindgen_object_drop_ref = function(e) {
		O(e);
	}, e;
}
function Fe(e, t) {
	return h = e.exports, Ie.__wbindgen_wasm_module = t, v = null, oe = null, ce = null, h;
}
async function Ie(e) {
	if (h !== void 0) return h;
	e !== void 0 && (Object.getPrototypeOf(e) === Object.prototype ? {module_or_path: e} = e : console.warn("using deprecated parameters for the initialization function; pass a single object instead")), e === void 0 && (e = Le("typst_ts_web_compiler_bg.wasm", import.meta.url));
	let t = Pe();
	(typeof e == "string" || typeof Request == "function" && e instanceof Request || typeof URL == "function" && e instanceof URL) && (e = fetch(e));
	let { instance: n, module: r } = await Ne(await e, t);
	return Fe(n, r);
}
var Le = async function(e, t) {
	throw Error("Cannot import wasm module without importer: " + e + " " + t);
}, Re = {
	"return this": function() {
		return globalThis;
	},
	"return 0": () => 0,
	"return true": () => !0,
	"path|return path": (e) => e
};
function ze(e, t) {
	let n = e ? `${e}|${t}` : t;
	if (Object.prototype.hasOwnProperty.call(Re, n)) return Re[n];
	let r = /^throw new Error\('([^'\\]*)'\)$/.exec(t), i = r ? r[1] : "fonction générée refusée (pas d'évaluation de code)";
	return () => {
		throw Error(i);
	};
}
var j;
function M(e) {
	G === W.length && W.push(W.length + 1);
	let t = G;
	if (G = W[t], typeof G != "number") throw Error("corrupt heap");
	return W[t] = e, t;
}
function N(e) {
	if (typeof e != "boolean") throw Error(`expected a boolean argument, found ${typeof e}`);
}
function P(e, t) {
	if (!(e instanceof t)) throw Error(`expected instance of ${t.name}`);
}
function F(e) {
	if (typeof e != "number") throw Error(`expected a number argument, found ${typeof e}`);
}
var Be = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => e.dtor(e.a, e.b));
function Ve(e) {
	let t = typeof e;
	if (t == "number" || t == "boolean" || e == null) return `${e}`;
	if (t == "string") return `"${e}"`;
	if (t == "symbol") {
		let t = e.description;
		return t == null ? "Symbol" : `Symbol(${t})`;
	}
	if (t == "function") {
		let t = e.name;
		return typeof t == "string" && t.length > 0 ? `Function(${t})` : "Function";
	}
	if (Array.isArray(e)) {
		let t = e.length, n = "[";
		t > 0 && (n += Ve(e[0]));
		for (let r = 1; r < t; r++) n += ", " + Ve(e[r]);
		return n += "]", n;
	}
	let n = /\[object ([^\]]+)\]/.exec(toString.call(e)), r;
	if (n && n.length > 1) r = n[1];
	else return toString.call(e);
	if (r == "Object") try {
		return "Object(" + JSON.stringify(e) + ")";
	} catch {
		return "Object";
	}
	return e instanceof Error ? `${e.name}: ${e.message}\n${e.stack}` : r;
}
function He(e) {
	e < 132 || (W[e] = G, G = e);
}
function Ue(e, t) {
	return e >>>= 0, V().subarray(e / 1, e / 1 + t);
}
var I = null;
function L() {
	return (I === null || I.buffer.detached === !0 || I.buffer.detached === void 0 && I.buffer !== j.memory.buffer) && (I = new DataView(j.memory.buffer)), I;
}
function R(e, t) {
	return e >>>= 0, $e(e, t);
}
var z = null;
function We() {
	return (z === null || z.byteLength === 0) && (z = new Uint32Array(j.memory.buffer)), z;
}
var B = null;
function V() {
	return (B === null || B.byteLength === 0) && (B = new Uint8Array(j.memory.buffer)), B;
}
function H(e) {
	return W[e];
}
function U(e, t) {
	try {
		return e.apply(this, t);
	} catch (e) {
		j.__wbindgen_export3(M(e));
	}
}
var W = Array(128).fill(void 0);
W.push(void 0, null, !0, !1);
var G = W.length;
function K(e) {
	return e == null;
}
function q(e, t) {
	try {
		return e.apply(this, t);
	} catch (e) {
		let t = function() {
			try {
				return e instanceof Error ? `${e.message}\n\nStack:\n${e.stack}` : e.toString();
			} catch {
				return "<failed to stringify thrown value>";
			}
		}();
		throw console.error("wasm-bindgen: imported JS function that was not marked as `catch` threw an error:", t), e;
	}
}
function Ge(e, t, n, r) {
	let i = {
		a: e,
		b: t,
		cnt: 1,
		dtor: n
	}, a = (...e) => {
		i.cnt++;
		try {
			return r(i.a, i.b, ...e);
		} finally {
			a._wbg_cb_unref();
		}
	};
	return a._wbg_cb_unref = () => {
		--i.cnt === 0 && (i.dtor(i.a, i.b), i.a = 0, Be.unregister(i));
	}, Be.register(a, i, i), a;
}
function Ke(e, t, n, r) {
	let i = {
		a: e,
		b: t,
		cnt: 1,
		dtor: n
	}, a = (...e) => {
		i.cnt++;
		let t = i.a;
		i.a = 0;
		try {
			return r(t, i.b, ...e);
		} finally {
			i.a = t, a._wbg_cb_unref();
		}
	};
	return a._wbg_cb_unref = () => {
		--i.cnt === 0 && (i.dtor(i.a, i.b), i.a = 0, Be.unregister(i));
	}, Be.register(a, i, i), a;
}
function qe(e, t) {
	let n = t(e.length * 4, 4) >>> 0;
	return We().set(e, n / 4), X = e.length, n;
}
function Je(e, t) {
	let n = t(e.length * 1, 1) >>> 0;
	return V().set(e, n / 1), X = e.length, n;
}
function Ye(e, t) {
	let n = t(e.length * 4, 4) >>> 0, r = L();
	for (let t = 0; t < e.length; t++) r.setUint32(n + 4 * t, M(e[t]), !0);
	return X = e.length, n;
}
function J(e, t, n) {
	if (typeof e != "string") throw Error(`expected a string argument, found ${typeof e}`);
	if (n === void 0) {
		let n = et.encode(e), r = t(n.length, 1) >>> 0;
		return V().subarray(r, r + n.length).set(n), X = n.length, r;
	}
	let r = e.length, i = t(r, 1) >>> 0, a = V(), o = 0;
	for (; o < r; o++) {
		let t = e.charCodeAt(o);
		if (t > 127) break;
		a[i + o] = t;
	}
	if (o !== r) {
		o !== 0 && (e = e.slice(o)), i = n(i, r, r = o + e.length * 3, 1) >>> 0;
		let t = V().subarray(i + o, i + r), a = et.encodeInto(e, t);
		if (a.read !== e.length) throw Error("failed to pass whole string");
		o += a.written, i = n(i, r, o, 1) >>> 0;
	}
	return X = o, i;
}
function Y(e) {
	let t = H(e);
	return He(e), t;
}
var Xe = new TextDecoder("utf-8", {
	ignoreBOM: !0,
	fatal: !0
});
Xe.decode();
var Ze = 2146435072, Qe = 0;
function $e(e, t) {
	return Qe += t, Qe >= Ze && (Xe = new TextDecoder("utf-8", {
		ignoreBOM: !0,
		fatal: !0
	}), Xe.decode(), Qe = t), Xe.decode(V().subarray(e, e + t));
}
var et = new TextEncoder();
"encodeInto" in et || (et.encodeInto = function(e, t) {
	let n = et.encode(e);
	return t.set(n), {
		read: e.length,
		written: n.length
	};
});
var X = 0;
function tt(e, t, n) {
	F(e), F(t), j.__wasm_bindgen_func_elem_1056(e, t, M(n));
}
function nt(e, t) {
	F(e), F(t), j.__wasm_bindgen_func_elem_1035(e, t);
}
function rt(e, t, n) {
	F(e), F(t), j.__wasm_bindgen_func_elem_1034(e, t, M(n));
}
function it(e, t, n, r) {
	F(e), F(t), j.__wasm_bindgen_func_elem_3555(e, t, M(n), M(r));
}
var at = ["nonzero", "evenodd"], ot = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => j.__wbg_createsessionoptions_free(e >>> 0, 1)), st = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => j.__wbg_incrdomdocclient_free(e >>> 0, 1)), ct = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => j.__wbg_pageinfo_free(e >>> 0, 1)), lt = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => j.__wbg_pagesinfo_free(e >>> 0, 1)), ut = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => j.__wbg_renderpageimageoptions_free(e >>> 0, 1)), dt = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => j.__wbg_rendersession_free(e >>> 0, 1)), ft = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => j.__wbg_rendersessionoptions_free(e >>> 0, 1)), pt = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => j.__wbg_typstrenderer_free(e >>> 0, 1)), mt = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => j.__wbg_typstrendererbuilder_free(e >>> 0, 1)), ht = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => j.__wbg_typstworker_free(e >>> 0, 1)), gt = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => j.__wbg_workerbridge_free(e >>> 0, 1)), _t = class {
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, ot.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		j.__wbg_createsessionoptions_free(e, 0);
	}
	constructor() {
		let e = j.createsessionoptions_new();
		return this.__wbg_ptr = e >>> 0, ot.register(this, this.__wbg_ptr, this), this;
	}
	set format(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr);
		let t = J(e, j.__wbindgen_export, j.__wbindgen_export2), n = X;
		j.createsessionoptions_set_format(this.__wbg_ptr, t, n);
	}
	set artifact_content(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr);
		let t = Je(e, j.__wbindgen_export), n = X;
		j.createsessionoptions_set_artifact_content(this.__wbg_ptr, t, n);
	}
};
Symbol.dispose && (_t.prototype[Symbol.dispose] = _t.prototype.free);
var vt = class e {
	constructor() {
		throw Error("cannot invoke `new` directly");
	}
	static __wrap(t) {
		t >>>= 0;
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, st.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, st.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		j.__wbg_incrdomdocclient_free(e, 0);
	}
	bind_functions(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr), j.incrdomdocclient_bind_functions(this.__wbg_ptr, M(e));
	}
	relayout(e, t, n, r) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), Y(j.incrdomdocclient_relayout(this.__wbg_ptr, e, t, n, r));
	}
	need_repaint(e, t, n, r, i, a) {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let c = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr), F(e), F(a), j.incrdomdocclient_need_repaint(c, this.__wbg_ptr, e, t, n, r, i, a);
			var o = L().getInt32(c + 0, !0), s = L().getInt32(c + 4, !0);
			if (L().getInt32(c + 8, !0)) throw Y(s);
			return o !== 0;
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	repaint(e, t, n, r, i, a) {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let c = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr), F(e), F(a), j.incrdomdocclient_repaint(c, this.__wbg_ptr, e, t, n, r, i, a);
			var o = L().getInt32(c + 0, !0), s = L().getInt32(c + 4, !0);
			if (L().getInt32(c + 8, !0)) throw Y(s);
			return Y(o);
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
};
Symbol.dispose && (vt.prototype[Symbol.dispose] = vt.prototype.free);
var yt = class e {
	constructor() {
		throw Error("cannot invoke `new` directly");
	}
	static __wrap(t) {
		t >>>= 0;
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, ct.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, ct.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		j.__wbg_pageinfo_free(e, 0);
	}
	get page_off() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), j.pageinfo_page_off(this.__wbg_ptr) >>> 0;
	}
	get width_pt() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), j.pageinfo_width_pt(this.__wbg_ptr);
	}
	get height_pt() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), j.pageinfo_height_pt(this.__wbg_ptr);
	}
};
Symbol.dispose && (yt.prototype[Symbol.dispose] = yt.prototype.free);
var bt = class e {
	constructor() {
		throw Error("cannot invoke `new` directly");
	}
	static __wrap(t) {
		t >>>= 0;
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, lt.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, lt.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		j.__wbg_pagesinfo_free(e, 0);
	}
	get page_count() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), j.pagesinfo_page_count(this.__wbg_ptr) >>> 0;
	}
	page_by_number(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr), F(e);
		let t = j.pagesinfo_page_by_number(this.__wbg_ptr, e);
		return t === 0 ? void 0 : yt.__wrap(t);
	}
	page(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr), F(e);
		let t = j.pagesinfo_page(this.__wbg_ptr, e);
		return yt.__wrap(t);
	}
	width() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), j.pagesinfo_width(this.__wbg_ptr);
	}
	height() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), j.pagesinfo_height(this.__wbg_ptr);
	}
};
Symbol.dispose && (bt.prototype[Symbol.dispose] = bt.prototype.free);
var xt = class e {
	static __unwrap(t) {
		return t instanceof e ? t.__destroy_into_raw() : 0;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, ut.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		j.__wbg_renderpageimageoptions_free(e, 0);
	}
	constructor() {
		let e = j.renderpageimageoptions_new();
		return this.__wbg_ptr = e >>> 0, ut.register(this, this.__wbg_ptr, this), this;
	}
	get pixel_per_pt() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr);
		let e = j.renderpageimageoptions_pixel_per_pt(this.__wbg_ptr);
		return e === 4294967297 ? void 0 : e;
	}
	set pixel_per_pt(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr), K(e) || F(e), j.renderpageimageoptions_set_pixel_per_pt(this.__wbg_ptr, K(e) ? 4294967297 : Math.fround(e));
	}
	get background_color() {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let n = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr), j.renderpageimageoptions_background_color(n, this.__wbg_ptr);
			var e = L().getInt32(n + 0, !0), t = L().getInt32(n + 4, !0);
			let r;
			return e !== 0 && (r = R(e, t).slice(), j.__wbindgen_export4(e, t * 1, 1)), r;
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	set background_color(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr);
		var t = K(e) ? 0 : J(e, j.__wbindgen_export, j.__wbindgen_export2), n = X;
		j.renderpageimageoptions_set_background_color(this.__wbg_ptr, t, n);
	}
	get page_off() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), j.renderpageimageoptions_page_off(this.__wbg_ptr) >>> 0;
	}
	set page_off(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr), F(e), j.renderpageimageoptions_set_page_off(this.__wbg_ptr, e);
	}
	get cache_key() {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let n = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr), j.renderpageimageoptions_cache_key(n, this.__wbg_ptr);
			var e = L().getInt32(n + 0, !0), t = L().getInt32(n + 4, !0);
			let r;
			return e !== 0 && (r = R(e, t).slice(), j.__wbindgen_export4(e, t * 1, 1)), r;
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	set cache_key(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr);
		var t = K(e) ? 0 : J(e, j.__wbindgen_export, j.__wbindgen_export2), n = X;
		j.renderpageimageoptions_set_cache_key(this.__wbg_ptr, t, n);
	}
	get data_selection() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr);
		let e = j.renderpageimageoptions_data_selection(this.__wbg_ptr);
		return e === 4294967297 ? void 0 : e;
	}
	set data_selection(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr), K(e) || F(e), j.renderpageimageoptions_set_data_selection(this.__wbg_ptr, K(e) ? 4294967297 : e >>> 0);
	}
};
Symbol.dispose && (xt.prototype[Symbol.dispose] = xt.prototype.free);
var Z = class e {
	constructor() {
		throw Error("cannot invoke `new` directly");
	}
	static __wrap(t) {
		t >>>= 0;
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, dt.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, dt.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		j.__wbg_rendersession_free(e, 0);
	}
	render_in_window(e, t, n, r) {
		let i, a;
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let c = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr), j.rendersession_render_in_window(c, this.__wbg_ptr, e, t, n, r);
			var o = L().getInt32(c + 0, !0), s = L().getInt32(c + 4, !0);
			return i = o, a = s, R(o, s);
		} finally {
			j.__wbindgen_add_to_stack_pointer(16), j.__wbindgen_export4(i, a, 1);
		}
	}
	get pixel_per_pt() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr);
		let e = j.rendersession_pixel_per_pt(this.__wbg_ptr);
		return e === 4294967297 ? void 0 : e;
	}
	set pixel_per_pt(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr), K(e) || F(e), j.rendersession_set_pixel_per_pt(this.__wbg_ptr, K(e) ? 4294967297 : Math.fround(e));
	}
	get background_color() {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let n = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr), j.rendersession_background_color(n, this.__wbg_ptr);
			var e = L().getInt32(n + 0, !0), t = L().getInt32(n + 4, !0);
			let r;
			return e !== 0 && (r = R(e, t).slice(), j.__wbindgen_export4(e, t * 1, 1)), r;
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	set background_color(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr);
		var t = K(e) ? 0 : J(e, j.__wbindgen_export, j.__wbindgen_export2), n = X;
		j.rendersession_set_background_color(this.__wbg_ptr, t, n);
	}
	get pages_info() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr);
		let e = j.rendersession_pages_info(this.__wbg_ptr);
		return bt.__wrap(e);
	}
	get doc_width() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), j.rendersession_doc_width(this.__wbg_ptr);
	}
	get doc_height() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), j.rendersession_doc_height(this.__wbg_ptr);
	}
	source_span(e) {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let i = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr);
			let a = qe(e, j.__wbindgen_export), o = X;
			j.rendersession_source_span(i, this.__wbg_ptr, a, o);
			var t = L().getInt32(i + 0, !0), n = L().getInt32(i + 4, !0), r = L().getInt32(i + 8, !0);
			if (L().getInt32(i + 12, !0)) throw Y(r);
			let s;
			return t !== 0 && (s = R(t, n).slice(), j.__wbindgen_export4(t, n * 1, 1)), s;
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
};
Symbol.dispose && (Z.prototype[Symbol.dispose] = Z.prototype.free);
var St = class {
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, ft.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		j.__wbg_rendersessionoptions_free(e, 0);
	}
	constructor() {
		let e = j.rendersessionoptions_new();
		return this.__wbg_ptr = e >>> 0, ft.register(this, this.__wbg_ptr, this), this;
	}
	get pixel_per_pt() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr);
		let e = j.rendersession_pixel_per_pt(this.__wbg_ptr);
		return e === 4294967297 ? void 0 : e;
	}
	set pixel_per_pt(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr), K(e) || F(e), j.rendersession_set_pixel_per_pt(this.__wbg_ptr, K(e) ? 4294967297 : Math.fround(e));
	}
	get background_color() {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let n = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr), j.rendersessionoptions_background_color(n, this.__wbg_ptr);
			var e = L().getInt32(n + 0, !0), t = L().getInt32(n + 4, !0);
			let r;
			return e !== 0 && (r = R(e, t).slice(), j.__wbindgen_export4(e, t * 1, 1)), r;
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	set background_color(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr);
		var t = K(e) ? 0 : J(e, j.__wbindgen_export, j.__wbindgen_export2), n = X;
		j.rendersessionoptions_set_background_color(this.__wbg_ptr, t, n);
	}
	get format() {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let n = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr), j.rendersessionoptions_format(n, this.__wbg_ptr);
			var e = L().getInt32(n + 0, !0), t = L().getInt32(n + 4, !0);
			let r;
			return e !== 0 && (r = R(e, t).slice(), j.__wbindgen_export4(e, t * 1, 1)), r;
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	set format(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		F(this.__wbg_ptr);
		var t = K(e) ? 0 : J(e, j.__wbindgen_export, j.__wbindgen_export2), n = X;
		j.rendersessionoptions_set_format(this.__wbg_ptr, t, n);
	}
};
Symbol.dispose && (St.prototype[Symbol.dispose] = St.prototype.free);
var Ct = class e {
	static __wrap(t) {
		t >>>= 0;
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, pt.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, pt.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		j.__wbg_typstrenderer_free(e, 0);
	}
	constructor() {
		let e = j.typstrenderer_new();
		return this.__wbg_ptr = e >>> 0, pt.register(this, this.__wbg_ptr, this), this;
	}
	create_session(e) {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let r = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr);
			let i = 0;
			if (!K(e)) {
				if (P(e, _t), e.__wbg_ptr === 0) throw Error("Attempt to use a moved value");
				i = e.__destroy_into_raw();
			}
			j.typstrenderer_create_session(r, this.__wbg_ptr, i);
			var t = L().getInt32(r + 0, !0), n = L().getInt32(r + 4, !0);
			if (L().getInt32(r + 8, !0)) throw Y(n);
			return Z.__wrap(t);
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	reset(e) {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let n = j.__wbindgen_add_to_stack_pointer(-16);
			if (F(this.__wbg_ptr), P(e, Z), e.__wbg_ptr === 0) throw Error("Attempt to use a moved value");
			j.typstrenderer_reset(n, this.__wbg_ptr, e.__wbg_ptr);
			var t = L().getInt32(n + 0, !0);
			if (L().getInt32(n + 4, !0)) throw Y(t);
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	manipulate_data(e, t, n) {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let i = j.__wbindgen_add_to_stack_pointer(-16);
			if (F(this.__wbg_ptr), P(e, Z), e.__wbg_ptr === 0) throw Error("Attempt to use a moved value");
			let a = J(t, j.__wbindgen_export, j.__wbindgen_export2), o = X, s = Je(n, j.__wbindgen_export), c = X;
			j.typstrenderer_manipulate_data(i, this.__wbg_ptr, e.__wbg_ptr, a, o, s, c);
			var r = L().getInt32(i + 0, !0);
			if (L().getInt32(i + 4, !0)) throw Y(r);
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	session_from_artifact(e, t) {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let i = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr);
			let a = Je(e, j.__wbindgen_export), o = X, s = J(t, j.__wbindgen_export, j.__wbindgen_export2), c = X;
			j.typstrenderer_session_from_artifact(i, this.__wbg_ptr, a, o, s, c);
			var n = L().getInt32(i + 0, !0), r = L().getInt32(i + 4, !0);
			if (L().getInt32(i + 8, !0)) throw Y(r);
			return Z.__wrap(n);
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	load_glyph_pack(e) {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let n = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr), j.typstrenderer_load_glyph_pack(n, this.__wbg_ptr, M(e));
			var t = L().getInt32(n + 0, !0);
			if (L().getInt32(n + 4, !0)) throw Y(t);
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	render_svg_diff(e, t, n, r, i) {
		let a, o;
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let l = j.__wbindgen_add_to_stack_pointer(-16);
			if (F(this.__wbg_ptr), P(e, Z), e.__wbg_ptr === 0) throw Error("Attempt to use a moved value");
			j.typstrenderer_render_svg_diff(l, this.__wbg_ptr, e.__wbg_ptr, t, n, r, i);
			var s = L().getInt32(l + 0, !0), c = L().getInt32(l + 4, !0);
			return a = s, o = c, R(s, c);
		} finally {
			j.__wbindgen_add_to_stack_pointer(16), j.__wbindgen_export4(a, o, 1);
		}
	}
	svg_data(e, t) {
		let n, r;
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let u = j.__wbindgen_add_to_stack_pointer(-16);
			if (F(this.__wbg_ptr), P(e, Z), e.__wbg_ptr === 0) throw Error("Attempt to use a moved value");
			K(t) || F(t), j.typstrenderer_svg_data(u, this.__wbg_ptr, e.__wbg_ptr, K(t) ? 4294967297 : t >>> 0);
			var i = L().getInt32(u + 0, !0), a = L().getInt32(u + 4, !0), o = L().getInt32(u + 8, !0), s = L().getInt32(u + 12, !0), c = i, l = a;
			if (s) throw c = 0, l = 0, Y(o);
			return n = c, r = l, R(c, l);
		} finally {
			j.__wbindgen_add_to_stack_pointer(16), j.__wbindgen_export4(n, r, 1);
		}
	}
	get_customs(e) {
		if (this.__wbg_ptr == 0 || (F(this.__wbg_ptr), P(e, Z), e.__wbg_ptr === 0)) throw Error("Attempt to use a moved value");
		return Y(j.typstrenderer_get_customs(this.__wbg_ptr, e.__wbg_ptr));
	}
	render_svg(e, t) {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let i = j.__wbindgen_add_to_stack_pointer(-16);
			if (F(this.__wbg_ptr), P(e, Z), e.__wbg_ptr === 0) throw Error("Attempt to use a moved value");
			j.typstrenderer_render_svg(i, this.__wbg_ptr, e.__wbg_ptr, M(t));
			var n = L().getInt32(i + 0, !0), r = L().getInt32(i + 4, !0);
			if (L().getInt32(i + 8, !0)) throw Y(r);
			return n !== 0;
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	create_worker(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), Y(j.typstrenderer_create_worker(this.__wbg_ptr, M(e)));
	}
	create_worker_bridge() {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let n = this.__destroy_into_raw(), r = j.__wbindgen_add_to_stack_pointer(-16);
			F(n), j.typstrenderer_create_worker_bridge(r, n);
			var e = L().getInt32(r + 0, !0), t = L().getInt32(r + 4, !0);
			if (L().getInt32(r + 8, !0)) throw Y(t);
			return Et.__wrap(e);
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	render_page_to_canvas(e, t, n) {
		if (this.__wbg_ptr == 0 || (F(this.__wbg_ptr), P(e, Z), e.__wbg_ptr === 0)) throw Error("Attempt to use a moved value");
		let r = 0;
		if (!K(n)) {
			if (P(n, xt), n.__wbg_ptr === 0) throw Error("Attempt to use a moved value");
			r = n.__destroy_into_raw();
		}
		return Y(j.typstrenderer_render_page_to_canvas(this.__wbg_ptr, e.__wbg_ptr, M(t), r));
	}
	mount_dom(e, t) {
		if (this.__wbg_ptr == 0 || (F(this.__wbg_ptr), P(e, Z), e.__wbg_ptr === 0)) throw Error("Attempt to use a moved value");
		return Y(j.typstrenderer_mount_dom(this.__wbg_ptr, e.__wbg_ptr, M(t)));
	}
};
Symbol.dispose && (Ct.prototype[Symbol.dispose] = Ct.prototype.free);
var wt = class {
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, mt.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		j.__wbg_typstrendererbuilder_free(e, 0);
	}
	constructor() {
		try {
			let n = j.__wbindgen_add_to_stack_pointer(-16);
			j.typstrendererbuilder_new(n);
			var e = L().getInt32(n + 0, !0), t = L().getInt32(n + 4, !0);
			if (L().getInt32(n + 8, !0)) throw Y(t);
			return this.__wbg_ptr = e >>> 0, mt.register(this, this.__wbg_ptr, this), this;
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	build() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		let e = this.__destroy_into_raw();
		return F(e), Y(j.typstrendererbuilder_build(e));
	}
	add_glyph_pack(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), Y(j.typstrendererbuilder_add_glyph_pack(this.__wbg_ptr, M(e)));
	}
	add_raw_font(e) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), Y(j.typstrendererbuilder_add_raw_font(this.__wbg_ptr, M(e)));
	}
	add_lazy_font(e, t) {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), Y(j.typstrendererbuilder_add_lazy_font(this.__wbg_ptr, M(e), M(t)));
	}
};
Symbol.dispose && (wt.prototype[Symbol.dispose] = wt.prototype.free);
var Tt = class {
	constructor() {
		throw Error("cannot invoke `new` directly");
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, ht.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		j.__wbg_typstworker_free(e, 0);
	}
	manipulate_data(e, t) {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let i = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr);
			let a = J(e, j.__wbindgen_export, j.__wbindgen_export2), o = X;
			j.typstworker_manipulate_data(i, this.__wbg_ptr, a, o, M(t));
			var n = L().getInt32(i + 0, !0), r = L().getInt32(i + 4, !0);
			if (L().getInt32(i + 8, !0)) throw Y(r);
			return Y(n);
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
	get_pages_info() {
		if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
		return F(this.__wbg_ptr), Y(j.typstworker_get_pages_info(this.__wbg_ptr));
	}
	render_canvas(e, t, n) {
		try {
			if (this.__wbg_ptr == 0) throw Error("Attempt to use a moved value");
			let a = j.__wbindgen_add_to_stack_pointer(-16);
			F(this.__wbg_ptr);
			let o = Je(e, j.__wbindgen_export), s = X, c = Ye(t, j.__wbindgen_export), l = X, u = Ye(n, j.__wbindgen_export), d = X;
			j.typstworker_render_canvas(a, this.__wbg_ptr, o, s, c, l, u, d);
			var r = L().getInt32(a + 0, !0), i = L().getInt32(a + 4, !0);
			if (L().getInt32(a + 8, !0)) throw Y(i);
			return Y(r);
		} finally {
			j.__wbindgen_add_to_stack_pointer(16);
		}
	}
};
Symbol.dispose && (Tt.prototype[Symbol.dispose] = Tt.prototype.free);
var Et = class e {
	constructor() {
		throw Error("cannot invoke `new` directly");
	}
	static __wrap(t) {
		t >>>= 0;
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, gt.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, gt.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		j.__wbg_workerbridge_free(e, 0);
	}
};
Symbol.dispose && (Et.prototype[Symbol.dispose] = Et.prototype.free);
var Dt = /* @__PURE__ */ new Set([
	"basic",
	"cors",
	"default"
]);
async function Ot(e, t) {
	if (typeof Response == "function" && e instanceof Response) {
		if (typeof WebAssembly.instantiateStreaming == "function") try {
			return await WebAssembly.instantiateStreaming(e, t);
		} catch (t) {
			if (e.ok && Dt.has(e.type) && e.headers.get("Content-Type") !== "application/wasm") console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", t);
			else throw t;
		}
		let n = await e.arrayBuffer();
		return await WebAssembly.instantiate(n, t);
	}
	{
		let n = await WebAssembly.instantiate(e, t);
		return n instanceof WebAssembly.Instance ? {
			instance: n,
			module: e
		} : n;
	}
}
function kt() {
	let e = {};
	return e.wbg = {}, e.wbg.__wbg___wbindgen_debug_string_adfb662ae34724b6 = function(e, t) {
		let n = J(Ve(H(t)), j.__wbindgen_export, j.__wbindgen_export2), r = X;
		L().setInt32(e + 4, r, !0), L().setInt32(e + 0, n, !0);
	}, e.wbg.__wbg___wbindgen_is_function_8d400b8b1af978cd = function(e) {
		let t = typeof H(e) == "function";
		return N(t), t;
	}, e.wbg.__wbg___wbindgen_is_undefined_f6b95eab589e0269 = function(e) {
		let t = H(e) === void 0;
		return N(t), t;
	}, e.wbg.__wbg___wbindgen_jsval_eq_b6101cc9cef1fe36 = function(e, t) {
		let n = H(e) === H(t);
		return N(n), n;
	}, e.wbg.__wbg___wbindgen_string_get_a2a31e16edf96e42 = function(e, t) {
		let n = H(t), r = typeof n == "string" ? n : void 0;
		var i = K(r) ? 0 : J(r, j.__wbindgen_export, j.__wbindgen_export2), a = X;
		L().setInt32(e + 4, a, !0), L().setInt32(e + 0, i, !0);
	}, e.wbg.__wbg___wbindgen_throw_dd24417ed36fc46e = function(e, t) {
		throw Error(R(e, t));
	}, e.wbg.__wbg__wbg_cb_unref_87dfb5aaa0cbcea7 = function() {
		return q(function(e) {
			H(e)._wbg_cb_unref();
		}, arguments);
	}, e.wbg.__wbg_appendChild_7465eba84213c75f = function() {
		return U(function(e, t) {
			return M(H(e).appendChild(H(t)));
		}, arguments);
	}, e.wbg.__wbg_call_3020136f7a2d6e44 = function() {
		return U(function(e, t, n) {
			return M(H(e).call(H(t), H(n)));
		}, arguments);
	}, e.wbg.__wbg_call_78f94eb02ec7f9b2 = function() {
		return U(function(e, t, n, r, i) {
			return M(H(e).call(H(t), H(n), H(r), H(i)));
		}, arguments);
	}, e.wbg.__wbg_call_abb4ff46ce38be40 = function() {
		return U(function(e, t) {
			return M(H(e).call(H(t)));
		}, arguments);
	}, e.wbg.__wbg_call_c8baa5c5e72d274e = function() {
		return U(function(e, t, n, r) {
			return M(H(e).call(H(t), H(n), H(r)));
		}, arguments);
	}, e.wbg.__wbg_clearRect_c2909c2f38887f82 = function() {
		return q(function(e, t, n, r, i) {
			H(e).clearRect(t, n, r, i);
		}, arguments);
	}, e.wbg.__wbg_clientWidth_dbc9540f4ebdce2a = function() {
		return q(function(e) {
			let t = H(e).clientWidth;
			return F(t), t;
		}, arguments);
	}, e.wbg.__wbg_clip_35de02bb25d222d9 = function() {
		return q(function(e, t) {
			H(e).clip(H(t));
		}, arguments);
	}, e.wbg.__wbg_clip_afc9a92171eee96e = function() {
		return q(function(e, t) {
			H(e).clip(H(t));
		}, arguments);
	}, e.wbg.__wbg_cloneNode_c9c45b24b171a776 = function() {
		return U(function(e) {
			return M(H(e).cloneNode());
		}, arguments);
	}, e.wbg.__wbg_content_ad90fa08b8c037c5 = function() {
		return q(function(e) {
			let t = H(e).content;
			return M(t);
		}, arguments);
	}, e.wbg.__wbg_createElement_da4ed2b219560fc6 = function() {
		return U(function(e, t, n) {
			return M(H(e).createElement(R(t, n)));
		}, arguments);
	}, e.wbg.__wbg_createImageBitmap_15b94d7a7277d0be = function() {
		return U(function(e, t) {
			return M(H(e).createImageBitmap(H(t)));
		}, arguments);
	}, e.wbg.__wbg_createImageBitmap_4772db6cb0dff013 = function() {
		return U(function(e, t) {
			return M(H(e).createImageBitmap(H(t)));
		}, arguments);
	}, e.wbg.__wbg_createObjectURL_7d9f7f8f41373850 = function() {
		return U(function(e, t) {
			let n = J(URL.createObjectURL(H(t)), j.__wbindgen_export, j.__wbindgen_export2), r = X;
			L().setInt32(e + 4, r, !0), L().setInt32(e + 0, n, !0);
		}, arguments);
	}, e.wbg.__wbg_document_5b745e82ba551ca5 = function() {
		return q(function(e) {
			let t = H(e).document;
			return K(t) ? 0 : M(t);
		}, arguments);
	}, e.wbg.__wbg_drawImage_2859dfb229439d8c = function() {
		return U(function(e, t, n, r, i, a) {
			H(e).drawImage(H(t), n, r, i, a);
		}, arguments);
	}, e.wbg.__wbg_drawImage_6949f7679b2a9758 = function() {
		return U(function(e, t, n, r, i, a) {
			H(e).drawImage(H(t), n, r, i, a);
		}, arguments);
	}, e.wbg.__wbg_drawImage_c2aacfe3133aedb7 = function() {
		return U(function(e, t, n, r) {
			H(e).drawImage(H(t), n, r);
		}, arguments);
	}, e.wbg.__wbg_drawImage_c40aff4a38206f4a = function() {
		return U(function(e, t, n, r, i, a) {
			H(e).drawImage(H(t), n, r, i, a);
		}, arguments);
	}, e.wbg.__wbg_drawImage_c4f2c6d2bcfa9463 = function() {
		return U(function(e, t, n, r) {
			H(e).drawImage(H(t), n, r);
		}, arguments);
	}, e.wbg.__wbg_drawImage_de5946f9cc23c2b9 = function() {
		return U(function(e, t, n, r) {
			H(e).drawImage(H(t), n, r);
		}, arguments);
	}, e.wbg.__wbg_drawImage_e2012c2a2d434ee2 = function() {
		return U(function(e, t, n, r, i, a) {
			H(e).drawImage(H(t), n, r, i, a);
		}, arguments);
	}, e.wbg.__wbg_error_7534b8e9a36f1ab4 = function() {
		return q(function(e, t) {
			let n, r;
			try {
				n = e, r = t, console.error(R(e, t));
			} finally {
				j.__wbindgen_export4(n, r, 1);
			}
		}, arguments);
	}, e.wbg.__wbg_fillRect_84131220403e26a4 = function() {
		return q(function(e, t, n, r, i) {
			H(e).fillRect(t, n, r, i);
		}, arguments);
	}, e.wbg.__wbg_fillRect_e0efe328740308e7 = function() {
		return q(function(e, t, n, r, i) {
			H(e).fillRect(t, n, r, i);
		}, arguments);
	}, e.wbg.__wbg_fill_2f2cb4f3f75aadd4 = function() {
		return q(function(e, t, n) {
			H(e).fill(H(t), at[n]);
		}, arguments);
	}, e.wbg.__wbg_fill_38a7d7455451c001 = function() {
		return q(function(e, t, n) {
			H(e).fill(H(t), at[n]);
		}, arguments);
	}, e.wbg.__wbg_fill_3d82e52894462c95 = function() {
		return q(function(e, t) {
			H(e).fill(H(t));
		}, arguments);
	}, e.wbg.__wbg_fill_f1043be5324533f3 = function() {
		return q(function(e, t) {
			H(e).fill(H(t));
		}, arguments);
	}, e.wbg.__wbg_firstElementChild_54d515b19cee5ae7 = function() {
		return q(function(e) {
			let t = H(e).firstElementChild;
			return K(t) ? 0 : M(t);
		}, arguments);
	}, e.wbg.__wbg_firstElementChild_e207b33aaa4a86df = function() {
		return q(function(e) {
			let t = H(e).firstElementChild;
			return K(t) ? 0 : M(t);
		}, arguments);
	}, e.wbg.__wbg_getAttribute_80900eec94cb3636 = function() {
		return q(function(e, t, n, r) {
			let i = H(t).getAttribute(R(n, r));
			var a = K(i) ? 0 : J(i, j.__wbindgen_export, j.__wbindgen_export2), o = X;
			L().setInt32(e + 4, o, !0), L().setInt32(e + 0, a, !0);
		}, arguments);
	}, e.wbg.__wbg_getContext_01f42b234e833f0a = function() {
		return U(function(e, t, n) {
			let r = H(e).getContext(R(t, n));
			return K(r) ? 0 : M(r);
		}, arguments);
	}, e.wbg.__wbg_getContext_2f210d0a58d43d95 = function() {
		return U(function(e, t, n) {
			let r = H(e).getContext(R(t, n));
			return K(r) ? 0 : M(r);
		}, arguments);
	}, e.wbg.__wbg_get_af9dab7e9603ea93 = function() {
		return U(function(e, t) {
			return M(Reflect.get(H(e), H(t)));
		}, arguments);
	}, e.wbg.__wbg_globalCompositeOperation_03e6a5201c8ee369 = function() {
		return U(function(e, t) {
			let n = H(t).globalCompositeOperation, r = J(n, j.__wbindgen_export, j.__wbindgen_export2), i = X;
			L().setInt32(e + 4, i, !0), L().setInt32(e + 0, r, !0);
		}, arguments);
	}, e.wbg.__wbg_globalCompositeOperation_d52c6e6666e4be00 = function() {
		return U(function(e, t) {
			let n = H(t).globalCompositeOperation, r = J(n, j.__wbindgen_export, j.__wbindgen_export2), i = X;
			L().setInt32(e + 4, i, !0), L().setInt32(e + 0, r, !0);
		}, arguments);
	}, e.wbg.__wbg_height_3a0b31e52a5b7f17 = function() {
		return q(function(e) {
			let t = H(e).height;
			return F(t), t;
		}, arguments);
	}, e.wbg.__wbg_incrdomdocclient_new = function() {
		return q(function(e) {
			return M(vt.__wrap(e));
		}, arguments);
	}, e.wbg.__wbg_instanceof_CanvasRenderingContext2d_d070139aaac1459f = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof CanvasRenderingContext2D;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_instanceof_Element_6f7ba982258cfc0f = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof Element;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_instanceof_HtmlCanvasElement_c4251b1b6a15edcc = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof HTMLCanvasElement;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_instanceof_HtmlDivElement_a55b9d453d2d8037 = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof HTMLDivElement;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_instanceof_HtmlElement_20a3acb594113d73 = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof HTMLElement;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_instanceof_HtmlTemplateElement_702a22ea7e74d089 = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof HTMLTemplateElement;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_instanceof_ImageBitmap_e44697c70dffc0fe = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof ImageBitmap;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_instanceof_OffscreenCanvasRenderingContext2d_52996da29a2bf2f5 = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof OffscreenCanvasRenderingContext2D;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_instanceof_OffscreenCanvas_8fb961f5ea27473f = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof OffscreenCanvas;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_instanceof_Promise_eca6c43a2610558d = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof Promise;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_instanceof_SvgGraphicsElement_16c442d1a36270b3 = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof SVGGraphicsElement;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_instanceof_SvgsvgElement_27a38efc9750b6fa = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof SVGSVGElement;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_instanceof_Window_b5cf7783caa68180 = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof Window;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_instanceof_WorkerGlobalScope_9a3411db21c65a54 = function() {
		return q(function(e) {
			let t;
			try {
				t = H(e) instanceof WorkerGlobalScope;
			} catch {
				t = !1;
			}
			let n = t;
			return N(n), n;
		}, arguments);
	}, e.wbg.__wbg_lastElementChild_6b90fe10adf639a2 = function() {
		return q(function(e) {
			let t = H(e).lastElementChild;
			return K(t) ? 0 : M(t);
		}, arguments);
	}, e.wbg.__wbg_length_22ac23eaec9d8053 = function() {
		return q(function(e) {
			let t = H(e).length;
			return F(t), t;
		}, arguments);
	}, e.wbg.__wbg_log_1d990106d99dacb7 = function() {
		return q(function(e) {
			console.log(H(e));
		}, arguments);
	}, e.wbg.__wbg_log_fd6486c6d5396ce5 = function() {
		return q(function(e, t) {
			console.log(H(e), H(t));
		}, arguments);
	}, e.wbg.__wbg_measureText_a465ecc06491802d = function() {
		return U(function(e, t, n) {
			return M(H(e).measureText(R(t, n)));
		}, arguments);
	}, e.wbg.__wbg_new_1ba21ce319a06297 = function() {
		return q(function() {
			return M({});
		}, arguments);
	}, e.wbg.__wbg_new_25f239778d6112b9 = function() {
		return q(function() {
			return M([]);
		}, arguments);
	}, e.wbg.__wbg_new_2884ddbcda091bc1 = function() {
		return U(function() {
			return M(new Image());
		}, arguments);
	}, e.wbg.__wbg_new_8a6f238a6ece86ea = function() {
		return q(function() {
			return M(/* @__PURE__ */ Error());
		}, arguments);
	}, e.wbg.__wbg_new_9468dd6e5df427f6 = function() {
		return U(function(e, t) {
			return M(new OffscreenCanvas(e >>> 0, t >>> 0));
		}, arguments);
	}, e.wbg.__wbg_new_df1173567d5ff028 = function() {
		return q(function(e, t) {
			return M(Error(R(e, t)));
		}, arguments);
	}, e.wbg.__wbg_new_ff12d2b041fb48f1 = function() {
		return q(function(e, t) {
			try {
				var n = {
					a: e,
					b: t
				};
				return M(new Promise((e, t) => {
					let r = n.a;
					n.a = 0;
					try {
						return it(r, n.b, e, t);
					} finally {
						n.a = r;
					}
				}));
			} finally {
				n.a = n.b = 0;
			}
		}, arguments);
	}, e.wbg.__wbg_new_from_slice_f9c22b9153b26992 = function() {
		return q(function(e, t) {
			return M(new Uint8Array(Ue(e, t)));
		}, arguments);
	}, e.wbg.__wbg_new_no_args_cb138f77cf6151ee = function() {
		return q(function(e, t) {
			return M(ze(null, R(e, t)));
		}, arguments);
	}, e.wbg.__wbg_new_with_length_aa5eaf41d35235e5 = function() {
		return q(function(e) {
			return M(new Uint8Array(e >>> 0));
		}, arguments);
	}, e.wbg.__wbg_new_with_path_string_3aea637e78135c46 = function() {
		return U(function(e, t) {
			return M(new Path2D(R(e, t)));
		}, arguments);
	}, e.wbg.__wbg_new_with_u8_array_sequence_and_options_d4def9ec0588c7ec = function() {
		return U(function(e, t) {
			return M(new Blob(H(e), H(t)));
		}, arguments);
	}, e.wbg.__wbg_nextElementSibling_c745ee48314963c0 = function() {
		return q(function(e) {
			let t = H(e).nextElementSibling;
			return K(t) ? 0 : M(t);
		}, arguments);
	}, e.wbg.__wbg_push_7d9be8f38fc13975 = function() {
		return q(function(e, t) {
			let n = H(e).push(H(t));
			return F(n), n;
		}, arguments);
	}, e.wbg.__wbg_putImageData_c280ca107c4b7828 = function() {
		return U(function(e, t, n, r) {
			H(e).putImageData(H(t), n, r);
		}, arguments);
	}, e.wbg.__wbg_putImageData_e96eabf0e9610ed3 = function() {
		return U(function(e, t, n, r) {
			H(e).putImageData(H(t), n, r);
		}, arguments);
	}, e.wbg.__wbg_queueMicrotask_9b549dfce8865860 = function() {
		return q(function(e) {
			let t = H(e).queueMicrotask;
			return M(t);
		}, arguments);
	}, e.wbg.__wbg_queueMicrotask_fca69f5bfad613a5 = function() {
		return q(function(e) {
			queueMicrotask(H(e));
		}, arguments);
	}, e.wbg.__wbg_removeProperty_c2e16faee2834bef = function() {
		return U(function(e, t, n, r) {
			let i = J(H(t).removeProperty(R(n, r)), j.__wbindgen_export, j.__wbindgen_export2), a = X;
			L().setInt32(e + 4, a, !0), L().setInt32(e + 0, i, !0);
		}, arguments);
	}, e.wbg.__wbg_remove_32f69ffabcbc4072 = function() {
		return q(function(e) {
			H(e).remove();
		}, arguments);
	}, e.wbg.__wbg_renderpageimageoptions_unwrap = function() {
		return q(function(e) {
			let t = xt.__unwrap(H(e));
			return F(t), t;
		}, arguments);
	}, e.wbg.__wbg_replaceWith_923cfb1b2f584408 = function() {
		return U(function(e, t) {
			H(e).replaceWith(H(t));
		}, arguments);
	}, e.wbg.__wbg_resolve_fd5bfbaa4ce36e1e = function() {
		return q(function(e) {
			return M(Promise.resolve(H(e)));
		}, arguments);
	}, e.wbg.__wbg_restore_352c39c9bbeedc91 = function() {
		return q(function(e) {
			H(e).restore();
		}, arguments);
	}, e.wbg.__wbg_restore_6486cb1a7aa3af7b = function() {
		return q(function(e) {
			H(e).restore();
		}, arguments);
	}, e.wbg.__wbg_revokeObjectURL_88db3468842ff09e = function() {
		return U(function(e, t) {
			URL.revokeObjectURL(R(e, t));
		}, arguments);
	}, e.wbg.__wbg_save_131c8dc648f702b6 = function() {
		return q(function(e) {
			H(e).save();
		}, arguments);
	}, e.wbg.__wbg_save_b8767cfd2ee7f600 = function() {
		return q(function(e) {
			H(e).save();
		}, arguments);
	}, e.wbg.__wbg_setAttribute_34747dd193f45828 = function() {
		return U(function(e, t, n, r, i) {
			H(e).setAttribute(R(t, n), R(r, i));
		}, arguments);
	}, e.wbg.__wbg_setLineDash_7e3aad159aa2710c = function() {
		return U(function(e, t) {
			H(e).setLineDash(H(t));
		}, arguments);
	}, e.wbg.__wbg_setLineDash_cfbc3a6bfddeee62 = function() {
		return U(function(e, t) {
			H(e).setLineDash(H(t));
		}, arguments);
	}, e.wbg.__wbg_setProperty_f27b2c05323daf8a = function() {
		return U(function(e, t, n, r, i) {
			H(e).setProperty(R(t, n), R(r, i));
		}, arguments);
	}, e.wbg.__wbg_setTransform_9de588d9f080f5bc = function() {
		return U(function(e, t, n, r, i, a, o) {
			H(e).setTransform(t, n, r, i, a, o);
		}, arguments);
	}, e.wbg.__wbg_setTransform_c55eca1193bf5ea1 = function() {
		return U(function(e, t, n, r, i, a, o) {
			H(e).setTransform(t, n, r, i, a, o);
		}, arguments);
	}, e.wbg.__wbg_set_169e13b608078b7b = function() {
		return q(function(e, t, n) {
			H(e).set(Ue(t, n));
		}, arguments);
	}, e.wbg.__wbg_set_781438a03c0c3c81 = function() {
		return U(function(e, t, n) {
			let r = Reflect.set(H(e), H(t), H(n));
			return N(r), r;
		}, arguments);
	}, e.wbg.__wbg_set_7df433eea03a5c14 = function() {
		return q(function(e, t, n) {
			H(e)[t >>> 0] = Y(n);
		}, arguments);
	}, e.wbg.__wbg_set_fillStyle_b26e462a87b14315 = function() {
		return q(function(e, t, n) {
			H(e).fillStyle = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_fillStyle_c9a0550307cd4671 = function() {
		return q(function(e, t, n) {
			H(e).fillStyle = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_font_6d67b15564a1e344 = function() {
		return q(function(e, t, n) {
			H(e).font = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_globalCompositeOperation_418a0b97ba91a947 = function() {
		return U(function(e, t, n) {
			H(e).globalCompositeOperation = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_globalCompositeOperation_7e16c72877ba5f86 = function() {
		return U(function(e, t, n) {
			H(e).globalCompositeOperation = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_height_6f8f8ef4cb40e496 = function() {
		return q(function(e, t) {
			H(e).height = t >>> 0;
		}, arguments);
	}, e.wbg.__wbg_set_innerHTML_f1d03f780518a596 = function() {
		return q(function(e, t, n) {
			H(e).innerHTML = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_lineCap_74b37c7ff968f854 = function() {
		return q(function(e, t, n) {
			H(e).lineCap = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_lineCap_791e7648138cc371 = function() {
		return q(function(e, t, n) {
			H(e).lineCap = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_lineDashOffset_85f21a63ddf34d2c = function() {
		return q(function(e, t) {
			H(e).lineDashOffset = t;
		}, arguments);
	}, e.wbg.__wbg_set_lineDashOffset_f032b4e2a273a2f5 = function() {
		return q(function(e, t) {
			H(e).lineDashOffset = t;
		}, arguments);
	}, e.wbg.__wbg_set_lineJoin_196c6ac02fd494c3 = function() {
		return q(function(e, t, n) {
			H(e).lineJoin = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_lineJoin_a136f09dd803e0cc = function() {
		return q(function(e, t, n) {
			H(e).lineJoin = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_lineWidth_ed39767bf75d602d = function() {
		return q(function(e, t) {
			H(e).lineWidth = t;
		}, arguments);
	}, e.wbg.__wbg_set_lineWidth_feda4b79a15c660b = function() {
		return q(function(e, t) {
			H(e).lineWidth = t;
		}, arguments);
	}, e.wbg.__wbg_set_miterLimit_b12c03757937d228 = function() {
		return q(function(e, t) {
			H(e).miterLimit = t;
		}, arguments);
	}, e.wbg.__wbg_set_miterLimit_d891f47e244a915c = function() {
		return q(function(e, t) {
			H(e).miterLimit = t;
		}, arguments);
	}, e.wbg.__wbg_set_onerror_e7e40c62a55a0770 = function() {
		return q(function(e, t) {
			H(e).onerror = H(t);
		}, arguments);
	}, e.wbg.__wbg_set_onload_5e2862e3453854de = function() {
		return q(function(e, t) {
			H(e).onload = H(t);
		}, arguments);
	}, e.wbg.__wbg_set_src_84f27c5105946dce = function() {
		return q(function(e, t, n) {
			H(e).src = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_strokeStyle_25d5381be570e780 = function() {
		return q(function(e, t, n) {
			H(e).strokeStyle = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_strokeStyle_697a576d2d3fbeaa = function() {
		return q(function(e, t, n) {
			H(e).strokeStyle = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_type_7ce650670a34c68f = function() {
		return q(function(e, t, n) {
			H(e).type = R(t, n);
		}, arguments);
	}, e.wbg.__wbg_set_width_7ff7a22c6e9f423e = function() {
		return q(function(e, t) {
			H(e).width = t >>> 0;
		}, arguments);
	}, e.wbg.__wbg_stack_0ed75d68575b0f3c = function() {
		return q(function(e, t) {
			let n = H(t).stack, r = J(n, j.__wbindgen_export, j.__wbindgen_export2), i = X;
			L().setInt32(e + 4, i, !0), L().setInt32(e + 0, r, !0);
		}, arguments);
	}, e.wbg.__wbg_static_accessor_GLOBAL_769e6b65d6557335 = function() {
		return q(function() {
			let e = typeof global > "u" ? null : global;
			return K(e) ? 0 : M(e);
		}, arguments);
	}, e.wbg.__wbg_static_accessor_GLOBAL_THIS_60cf02db4de8e1c1 = function() {
		return q(function() {
			let e = typeof globalThis > "u" ? null : globalThis;
			return K(e) ? 0 : M(e);
		}, arguments);
	}, e.wbg.__wbg_static_accessor_SELF_08f5a74c69739274 = function() {
		return q(function() {
			let e = typeof self > "u" ? null : self;
			return K(e) ? 0 : M(e);
		}, arguments);
	}, e.wbg.__wbg_static_accessor_WINDOW_a8924b26aa92d024 = function() {
		return q(function() {
			let e = typeof window > "u" ? null : window;
			return K(e) ? 0 : M(e);
		}, arguments);
	}, e.wbg.__wbg_stringify_655a6390e1f5eb6b = function() {
		return U(function(e) {
			return M(JSON.stringify(H(e)));
		}, arguments);
	}, e.wbg.__wbg_stroke_41b0736a6a0b61aa = function() {
		return q(function(e, t) {
			H(e).stroke(H(t));
		}, arguments);
	}, e.wbg.__wbg_stroke_7cfe6d60a6c48303 = function() {
		return q(function(e, t) {
			H(e).stroke(H(t));
		}, arguments);
	}, e.wbg.__wbg_style_521a717da50e53c6 = function() {
		return q(function(e) {
			let t = H(e).style;
			return M(t);
		}, arguments);
	}, e.wbg.__wbg_then_429f7caf1026411d = function() {
		return q(function(e, t, n) {
			return M(H(e).then(H(t), H(n)));
		}, arguments);
	}, e.wbg.__wbg_then_4f95312d68691235 = function() {
		return q(function(e, t) {
			return M(H(e).then(H(t)));
		}, arguments);
	}, e.wbg.__wbg_transferToImageBitmap_7048556ff33da7ed = function() {
		return U(function(e) {
			return M(H(e).transferToImageBitmap());
		}, arguments);
	}, e.wbg.__wbg_typstrenderer_new = function() {
		return q(function(e) {
			return M(Ct.__wrap(e));
		}, arguments);
	}, e.wbg.__wbg_warn_6e567d0d926ff881 = function() {
		return q(function(e) {
			console.warn(H(e));
		}, arguments);
	}, e.wbg.__wbg_width_c3f96f2ca7ab208d = function() {
		return q(function(e) {
			return H(e).width;
		}, arguments);
	}, e.wbg.__wbg_width_f13d2e86324fc226 = function() {
		return q(function(e) {
			let t = H(e).width;
			return F(t), t;
		}, arguments);
	}, e.wbg.__wbindgen_cast_2241b6af4c4b2941 = function() {
		return q(function(e, t) {
			return M(R(e, t));
		}, arguments);
	}, e.wbg.__wbindgen_cast_34ce245e5be1ba8b = function() {
		return q(function(e, t) {
			return M(Ge(e, t, j.__wasm_bindgen_func_elem_1022, nt));
		}, arguments);
	}, e.wbg.__wbindgen_cast_b2e692da0ea8478a = function() {
		return q(function(e, t) {
			return M(Ke(e, t, j.__wasm_bindgen_func_elem_1077, tt));
		}, arguments);
	}, e.wbg.__wbindgen_cast_d3d3bd81840cfbdd = function() {
		return q(function(e, t) {
			return M(Ge(e, t, j.__wasm_bindgen_func_elem_1022, rt));
		}, arguments);
	}, e.wbg.__wbindgen_cast_d6cd19b81560fd6e = function() {
		return q(function(e) {
			return M(e);
		}, arguments);
	}, e.wbg.__wbindgen_object_clone_ref = function(e) {
		return M(H(e));
	}, e.wbg.__wbindgen_object_drop_ref = function(e) {
		Y(e);
	}, e;
}
function At(e, t) {
	return j = e.exports, jt.__wbindgen_wasm_module = t, I = null, z = null, B = null, j;
}
async function jt(e) {
	if (j !== void 0) return j;
	e !== void 0 && (Object.getPrototypeOf(e) === Object.prototype ? {module_or_path: e} = e : console.warn("using deprecated parameters for the initialization function; pass a single object instead")), e === void 0 && (e = Mt("typst_ts_renderer_bg.wasm", import.meta.url));
	let t = kt();
	(typeof e == "string" || typeof Request == "function" && e instanceof Request || typeof URL == "function" && e instanceof URL) && (e = fetch(e));
	let { instance: n, module: r } = await Ot(await e, t);
	return At(n, r);
}
var Mt = async function(e, t) {
	throw Error("Cannot import wasm module without importer: " + e + " " + t);
}, Nt = "0.7.0", Pt = "https://cdn.jsdelivr.net/npm/@myriaddreamin/", Ft = `${Pt}typst-ts-web-compiler@${Nt}/pkg/typst_ts_web_compiler_bg.wasm`, It = `${Pt}typst-ts-renderer@${Nt}/pkg/typst_ts_renderer_bg.wasm`, Lt = "https://cdn.jsdelivr.net/gh/typst/typst-assets@v0.13.1/files/fonts/", Rt = "https://cdn.jsdelivr.net/gh/typst/typst-dev-assets@v0.13.1/files/fonts/", zt = [
	...[
		"Regular",
		"Bold",
		"Italic",
		"BoldItalic"
	].map((e) => `${Lt}LibertinusSerif-${e}.otf`),
	`${Lt}NewCMMath-Regular.otf`,
	`${Lt}DejaVuSansMono.ttf`,
	`${Lt}DejaVuSansMono-Bold.ttf`,
	...[
		"Regular",
		"Medium",
		"Bold",
		"Light"
	].map((e) => `${Rt}IBMPlexSans-${e}.ttf`)
], Bt = [
	"Libertinus Serif",
	"New Computer Modern Math",
	"DejaVu Sans Mono",
	"IBM Plex Sans"
], Vt = "/main.typ", Ht = 0, Ut = 1, Wt = 3, Gt = 7, Kt = async () => ({
	compiler: Ft,
	renderer: It,
	fonts: await Promise.all(zt.map(async (e) => {
		let t = await fetch(e);
		if (!t.ok) throw Error(`police indisponible (HTTP ${t.status}) : ${e.split("/").pop()}`);
		return new Uint8Array(await t.arrayBuffer());
	}))
});
function qt(e) {
	let t = /^(\d+):(\d+)/.exec(e ?? "");
	return t ? {
		line: Number(t[1]),
		column: Number(t[2])
	} : {
		line: 0,
		column: 0
	};
}
function Jt(e, t) {
	return Array.isArray(e) ? e.slice(0, 50).map((e) => {
		let { line: n, column: r } = qt(String(e.range ?? "")), i = !e.path || e.path === Vt;
		return {
			severity: /warn/i.test(String(e.severity)) ? "warning" : "error",
			line: i ? Math.max(1, n + 1 - t) : n + 1,
			column: r + 1,
			message: String(e.message ?? "erreur"),
			path: i ? "" : String(e.path).replace(/^\//, "")
		};
	}) : [];
}
var Yt = class {
	constructor(e, t) {
		this.compiler = e, this.renderer = t, this.shadows = /* @__PURE__ */ new Set(), this.queue = Promise.resolve();
	}
	compile(e) {
		let t = this.queue.then(() => this.run(e));
		return this.queue = t.catch(() => void 0), t;
	}
	run(e) {
		let t = e.prelude ?? "", n = t ? t.split("\n").length - 1 : 0, r = this.compiler;
		r.reset();
		for (let e of this.shadows) r.unmap_shadow(e);
		this.shadows.clear();
		for (let [t, n] of Object.entries(e.files ?? {})) {
			let e = `/${t.replace(/^\/+/, "")}`;
			r.map_shadow(e, n), this.shadows.add(e);
		}
		r.add_source(Vt, t + e.source);
		let i = r.snapshot(void 0, Vt, Object.entries(e.inputs ?? {}));
		try {
			let t = {
				pdf: null,
				svg: null,
				pages: 0,
				title: null,
				diagnostics: []
			}, r = i.get_artifact(Ht, Wt);
			if (t.diagnostics = Jt(r.diagnostics, n), !r.result) return t;
			try {
				t.title = i.title(0) ?? null;
			} catch {
				t.title = null;
			}
			e.pdf !== !1 && (t.pdf = i.get_artifact(Ut, Wt).result ?? null);
			let a = new _t();
			a.format = "vector", a.artifact_content = r.result;
			let o = this.renderer.create_session(a);
			try {
				t.pages = o.pages_info.page_count, e.svg !== !1 && (t.svg = this.renderer.svg_data(o, Gt));
			} finally {
				o.free();
			}
			return t;
		} finally {
			i.free();
		}
	}
}, Xt = Kt, Zt = null;
function Qt() {
	return Zt ??= (async () => {
		let e = await Xt();
		await Promise.all([Ie({ module_or_path: e.compiler }), jt({ module_or_path: e.renderer })]);
		let t = new ke();
		t.set_dummy_access_model();
		for (let n of e.fonts) await t.add_raw_font(n);
		return new Yt(await t.build(), await new wt().build());
	})().catch((e) => {
		throw Zt = null, Error(`chargement du moteur Typst impossible (réseau ou CSP) : ${String(e?.message ?? e)}`);
	}), Zt;
}
function $t(e) {
	Xt = e ?? Kt, Zt = null;
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function Q(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/typst/typst.ts
var en = {
	status: "idle",
	error: null,
	diagnostics: [],
	warnings: [],
	title: null,
	pages: 0,
	pdf: null,
	stale: !1,
	ms: 0,
	runs: 0,
	engine: `typst.ts ${Nt}`,
	fonts: Bt
}, tn = 1e6, nn = 24, rn = 10485760, an = "#let data = json(bytes(sys.inputs.at(\"data\", default: \"null\")))\n";
function on(e) {
	if (typeof e == "string") return e.trim() ? e : null;
	if (Array.isArray(e) && typeof e[0] == "string") return on(e[0]);
	if (e && typeof e == "object") {
		let t = e;
		for (let e of [
			"text",
			"typst",
			"source",
			"data"
		]) if (typeof t[e] == "string" && t[e].trim()) return t[e];
	}
	return null;
}
function sn(e) {
	let t = typeof e == "string" ? e : e && typeof e == "object" ? e.url : null;
	return typeof t == "string" && /^(blob:|https:|data:)/i.test(t) ? t : null;
}
function cn(e) {
	return String(e ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "document";
}
function ln(e) {
	let t = e.replace(/^\/+/, "");
	return !/^[\w][\w./-]{0,120}$/.test(t) || t.split("/").includes("..") ? null : t;
}
function un(e) {
	return `${e.path ? `${e.path}, ` : ""}ligne ${e.line}, colonne ${e.column} : ${e.message}`;
}
var $ = class extends e {
	constructor(...e) {
		super(...e), this.data = "", this.source = "", this.inputs = "", this.files = "", this.name = "", this.preview = !0, this.debounce = 250, this.label = "Document", this.outDataProvider = "", this.image = "", this.stateValue = { ...en }, this.unsubs = [], this.timer = null, this.seq = 0, this.urls = [], this.fileCache = /* @__PURE__ */ new Map(), this.gone = !1;
	}
	static {
		this.styles = t`
    :host {
      display: block;
    }
    .doc {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    img {
      display: block;
      width: 100%;
      max-width: var(--typst-max-width, 100%);
      height: auto;
      background: #fff;
      box-shadow: var(--typst-shadow, 0 1px 3px rgb(0 0 0 / 0.18), 0 8px 24px rgb(0 0 0 / 0.08));
      border-radius: 2px;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.gone = !1;
	}
	disconnectedCallback() {
		this.gone = !0, this.unsubs.forEach((e) => e()), this.unsubs = [], this.timer && clearTimeout(this.timer), this.revoke(this.urls), this.urls = [], super.disconnectedCallback();
	}
	getState() {
		return this.stateValue;
	}
	updated(e) {
		e.has("source") || e.has("inputs") || e.has("files") ? this.listen() : [
			"data",
			"name",
			"preview"
		].some((t) => e.has(t)) && this.schedule(0);
	}
	listen() {
		this.unsubs.forEach((e) => e()), this.unsubs = [];
		for (let e of [
			this.source,
			this.inputs,
			this.files
		]) e && this.unsubs.push(f(e, () => this.schedule()));
		this.schedule(0);
	}
	schedule(e = this.debounce) {
		this.timer && clearTimeout(this.timer), this.timer = setTimeout(() => {
			this.timer = null, this.compile();
		}, Math.max(0, Number(e) || 0));
	}
	patch(e) {
		this.stateValue = {
			...this.stateValue,
			...e
		}, this.outDataProvider && l(this.outDataProvider, this.stateValue);
	}
	async readText() {
		if (this.source) {
			let e = u(c(this.source)), t = on(e);
			if (t) return t;
			let n = sn(e);
			if (n) {
				let e = await fetch(n);
				if (!e.ok) throw Error(`fichier Typst illisible (HTTP ${e.status})`);
				return await e.text();
			}
		}
		return this.data.trim() ? this.data : null;
	}
	async readFiles() {
		let e = {}, t = [];
		if (!this.files) return {
			files: e,
			warnings: t
		};
		let n = u(c(this.files));
		if (!n || typeof n != "object" || Array.isArray(n)) return {
			files: e,
			warnings: t
		};
		let r = Object.entries(n).slice(0, 24);
		return await Promise.all(r.map(async ([n, r]) => {
			let i = ln(n);
			if (!i) {
				t.push(`fichier ignoré (nom) : ${n.slice(0, 40)}`);
				return;
			}
			let a = r && typeof r == "object" && typeof r.text == "string" ? r.text : null;
			if (a !== null) {
				e[i] = new TextEncoder().encode(a);
				return;
			}
			let o = sn(r);
			if (!o) {
				t.push(`fichier ignoré (ni url ni text) : ${i}`);
				return;
			}
			let s = this.fileCache.get(o);
			if (s) e[i] = s;
			else try {
				let t = await fetch(o);
				if (!t.ok) throw Error(`HTTP ${t.status}`);
				let n = new Uint8Array(await t.arrayBuffer());
				if (n.byteLength > 10485760) throw Error("plus de 10 Mo");
				this.fileCache.set(o, n), e[i] = n;
			} catch (e) {
				t.push(`fichier ${i} illisible : ${String(e?.message ?? e)}`);
			}
		})), {
			files: e,
			warnings: t
		};
	}
	async compile() {
		let e = ++this.seq, t = performance.now(), n;
		try {
			n = await this.readText();
		} catch (t) {
			e === this.seq && this.fail(t);
			return;
		}
		if (e !== this.seq || this.gone) return;
		if (!n) {
			this.setImage(""), this.patch({
				...en,
				runs: this.stateValue.runs
			});
			return;
		}
		if (n.length > 1e6) {
			this.fail(/* @__PURE__ */ Error("texte Typst trop long (1 Mo au plus)"));
			return;
		}
		let r = this.stateValue.status === "idle" || this.stateValue.status === "error" && !this.stateValue.runs;
		this.patch({ status: r ? "loading" : "compiling" });
		let i;
		try {
			i = await Qt();
		} catch (t) {
			e === this.seq && this.fail(t);
			return;
		}
		let { files: a, warnings: o } = await this.readFiles();
		if (e !== this.seq || this.gone) return;
		let s = this.inputs ? u(c(this.inputs)) : null, l;
		try {
			l = await i.compile({
				source: n,
				prelude: an,
				inputs: { data: JSON.stringify(s ?? null) },
				files: a,
				svg: this.preview,
				pdf: !0
			});
		} catch (t) {
			e === this.seq && this.fail(t);
			return;
		}
		if (e !== this.seq || this.gone) return;
		let d = l.diagnostics.filter((e) => e.severity === "error"), f = [...o, ...l.diagnostics.filter((e) => e.severity === "warning").map(un)].slice(0, 12);
		if (d.length || !l.pdf) {
			this.patch({
				status: "error",
				error: d.length ? un(d[0]) : "compilation sans résultat",
				diagnostics: l.diagnostics,
				warnings: f,
				stale: !!this.stateValue.pdf,
				ms: Math.round(performance.now() - t)
			});
			return;
		}
		let p = this.urls;
		this.urls = [];
		let m = cn(this.name || l.title), h = this.blobUrl(l.pdf, "application/pdf");
		l.svg ? this.setImage(this.blobUrl(new TextEncoder().encode(l.svg), "image/svg+xml")) : this.setImage(""), this.revoke(p.filter((e) => e !== this.image)), this.patch({
			status: "ready",
			error: null,
			diagnostics: l.diagnostics,
			warnings: f,
			title: l.title,
			pages: l.pages,
			pdf: {
				url: h,
				name: `${m}.pdf`,
				mime: "application/pdf",
				size: l.pdf.byteLength
			},
			stale: !1,
			ms: Math.round(performance.now() - t),
			runs: this.stateValue.runs + 1
		});
	}
	blobUrl(e, t) {
		let n = URL.createObjectURL(new Blob([e], { type: t }));
		return this.urls.push(n), n;
	}
	setImage(e) {
		this.image = e;
	}
	revoke(e) {
		for (let t of e) try {
			URL.revokeObjectURL(t);
		} catch {}
	}
	fail(e) {
		this.patch({
			status: "error",
			error: String(e?.message ?? e),
			stale: !!this.stateValue.pdf
		});
	}
	render() {
		return !this.preview || !this.image ? r : n`<div class="doc"><img part="page" src=${this.image} alt=${this.stateValue.title || this.label} /></div>`;
	}
};
Q([a({ type: String })], $.prototype, "data", void 0), Q([a({ type: String })], $.prototype, "source", void 0), Q([a({ type: String })], $.prototype, "inputs", void 0), Q([a({ type: String })], $.prototype, "files", void 0), Q([a({ type: String })], $.prototype, "name", void 0), Q([a({ type: Boolean })], $.prototype, "preview", void 0), Q([a({ type: Number })], $.prototype, "debounce", void 0), Q([a({ type: String })], $.prototype, "label", void 0), Q([a({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), Q([o()], $.prototype, "image", void 0), $ = Q([i("sonic-typst")], $);
export { nn as MAX_FILES, rn as MAX_FILE_BYTES, tn as MAX_SOURCE, $ as SonicTypst, Ft as TYPST_COMPILER_WASM, Bt as TYPST_FAMILIES, zt as TYPST_FONTS, an as TYPST_PRELUDE, It as TYPST_RENDERER_WASM, Nt as TYPST_TS_VERSION, Yt as TypstEngine, un as describeDiagnostic, sn as fileUrlOf, Qt as loadTypst, cn as safeBaseName, ln as safeFilePath, $t as setTypstLoader, on as typstTextOf };
