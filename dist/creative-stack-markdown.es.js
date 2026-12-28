import { LitElement as e, css as t, html as n, nothing as r } from "lit";
import { customElement as i, property as a, state as o } from "lit/decorators.js";
import { repeat as s } from "lit/directives/repeat.js";
import { dp as c, set as l } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { ref as u } from "lit/directives/ref.js";
// \0rolldown/runtime.js
var d = Object.defineProperty, f = (e, t) => {
	let n = {};
	for (var r in e) d(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t || d(n, Symbol.toStringTag, { value: "Module" }), n;
};
// src/shared/audio/dp.ts
function p(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var m = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function h(e, t) {
	let n = c(e), r = null, i = !1, a = (e) => {
		let n = p(e);
		r = m(n), t(n);
	}, o = () => {
		if (i || typeof n.get != "function") return;
		let e = p(n.get()), a = m(e);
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
// src/shared/media/control.ts
var g = class {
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
function _(e, t, n) {
	if (e == null || e === "") return;
	let r = Number(e);
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : void 0;
}
// node_modules/mdurl/lib/decode.mjs
var v = {};
function y(e) {
	let t = v[e];
	if (t) return t;
	t = v[e] = [];
	for (let e = 0; e < 128; e++) {
		let n = String.fromCharCode(e);
		t.push(n);
	}
	for (let n = 0; n < e.length; n++) {
		let r = e.charCodeAt(n);
		t[r] = "%" + ("0" + r.toString(16).toUpperCase()).slice(-2);
	}
	return t;
}
function b(e, t) {
	typeof t != "string" && (t = b.defaultChars);
	let n = y(t);
	return e.replace(/(%[a-f0-9]{2})+/gi, function(e) {
		let t = "";
		for (let r = 0, i = e.length; r < i; r += 3) {
			let a = parseInt(e.slice(r + 1, r + 3), 16);
			if (a < 128) t += n[a];
			else {
				if ((a & 224) == 192 && r + 3 < i) {
					let n = parseInt(e.slice(r + 4, r + 6), 16);
					if ((n & 192) == 128) {
						let e = a << 6 & 1984 | n & 63;
						t += e < 128 ? "��" : String.fromCharCode(e), r += 3;
						continue;
					}
				}
				if ((a & 240) == 224 && r + 6 < i) {
					let n = parseInt(e.slice(r + 4, r + 6), 16), i = parseInt(e.slice(r + 7, r + 9), 16);
					if ((n & 192) == 128 && (i & 192) == 128) {
						let e = a << 12 & 61440 | n << 6 & 4032 | i & 63;
						t += e < 2048 || e >= 55296 && e <= 57343 ? "���" : String.fromCharCode(e), r += 6;
						continue;
					}
				}
				if ((a & 248) == 240 && r + 9 < i) {
					let n = parseInt(e.slice(r + 4, r + 6), 16), i = parseInt(e.slice(r + 7, r + 9), 16), o = parseInt(e.slice(r + 10, r + 12), 16);
					if ((n & 192) == 128 && (i & 192) == 128 && (o & 192) == 128) {
						let e = a << 18 & 1835008 | n << 12 & 258048 | i << 6 & 4032 | o & 63;
						e < 65536 || e > 1114111 ? t += "����" : (e -= 65536, t += String.fromCharCode(55296 + (e >> 10), 56320 + (e & 1023))), r += 9;
						continue;
					}
				}
				t += "�";
			}
		}
		return t;
	});
}
b.defaultChars = ";/?:@&=+$,#", b.componentChars = "";
// node_modules/mdurl/lib/encode.mjs
var x = {};
function S(e) {
	let t = x[e];
	if (t) return t;
	t = x[e] = [];
	for (let e = 0; e < 128; e++) {
		let n = String.fromCharCode(e);
		/^[0-9a-z]$/i.test(n) ? t.push(n) : t.push("%" + ("0" + e.toString(16).toUpperCase()).slice(-2));
	}
	for (let n = 0; n < e.length; n++) t[e.charCodeAt(n)] = e[n];
	return t;
}
function C(e, t, n) {
	typeof t != "string" && (n = t, t = C.defaultChars), n === void 0 && (n = !0);
	let r = S(t), i = "";
	for (let t = 0, a = e.length; t < a; t++) {
		let o = e.charCodeAt(t);
		if (n && o === 37 && t + 2 < a && /^[0-9a-f]{2}$/i.test(e.slice(t + 1, t + 3))) i += e.slice(t, t + 3), t += 2;
		else if (o < 128) i += r[o];
		else if (o >= 55296 && o <= 57343) {
			if (o >= 55296 && o <= 56319 && t + 1 < a) {
				let n = e.charCodeAt(t + 1);
				if (n >= 56320 && n <= 57343) {
					i += encodeURIComponent(e[t] + e[t + 1]), t++;
					continue;
				}
			}
			i += "%EF%BF%BD";
		} else i += encodeURIComponent(e[t]);
	}
	return i;
}
C.defaultChars = ";/?:@&=+$,-_.!~*'()#", C.componentChars = "-_.!~*'()";
// node_modules/mdurl/lib/format.mjs
function ee(e) {
	let t = "";
	return t += e.protocol || "", t += e.slashes ? "//" : "", t += e.auth ? e.auth + "@" : "", e.hostname && e.hostname.indexOf(":") !== -1 ? t += "[" + e.hostname + "]" : t += e.hostname || "", t += e.port ? ":" + e.port : "", t += e.pathname || "", t += e.search || "", t += e.hash || "", t;
}
// node_modules/mdurl/lib/parse.mjs
function w() {
	this.protocol = null, this.slashes = null, this.auth = null, this.port = null, this.hostname = null, this.hash = null, this.search = null, this.pathname = null;
}
var te = /^([a-z0-9.+-]+:)/i, ne = /:[0-9]*$/, re = /^(\/\/?(?!\/)[^\?\s]*)(\?[^\s]*)?$/, ie = [
	"%",
	"/",
	"?",
	";",
	"#",
	"'",
	"{",
	"}",
	"|",
	"\\",
	"^",
	"`",
	"<",
	">",
	"\"",
	"`",
	" ",
	"\r",
	"\n",
	"	"
], ae = [
	"/",
	"?",
	"#"
], oe = 255, se = /^[+a-z0-9A-Z_-]{0,63}$/, ce = /^([+a-z0-9A-Z_-]{0,63})(.*)$/, le = {
	javascript: !0,
	"javascript:": !0
}, ue = {
	http: !0,
	https: !0,
	ftp: !0,
	gopher: !0,
	file: !0,
	"http:": !0,
	"https:": !0,
	"ftp:": !0,
	"gopher:": !0,
	"file:": !0
};
function de(e, t) {
	if (e && e instanceof w) return e;
	let n = new w();
	return n.parse(e, t), n;
}
w.prototype.parse = function(e, t) {
	let n, r, i, a = e;
	if (a = a.trim(), !t && e.split("#").length === 1) {
		let e = re.exec(a);
		if (e) return this.pathname = e[1], e[2] && (this.search = e[2]), this;
	}
	let o = te.exec(a);
	if (o && (o = o[0], n = o.toLowerCase(), this.protocol = o, a = a.substr(o.length)), (t || o || a.match(/^\/\/[^@\/]+@[^@\/]+/)) && (i = a.substr(0, 2) === "//", i && !(o && le[o]) && (a = a.substr(2), this.slashes = !0)), !le[o] && (i || o && !ue[o])) {
		let e = -1;
		for (let t = 0; t < ae.length; t++) r = a.indexOf(ae[t]), r !== -1 && (e === -1 || r < e) && (e = r);
		let t, n;
		n = e === -1 ? a.lastIndexOf("@") : a.lastIndexOf("@", e), n !== -1 && (t = a.slice(0, n), a = a.slice(n + 1), this.auth = t), e = -1;
		for (let t = 0; t < ie.length; t++) r = a.indexOf(ie[t]), r !== -1 && (e === -1 || r < e) && (e = r);
		e === -1 && (e = a.length), a[e - 1] === ":" && e--;
		let i = a.slice(0, e);
		a = a.slice(e), this.parseHost(i), this.hostname = this.hostname || "";
		let o = this.hostname[0] === "[" && this.hostname[this.hostname.length - 1] === "]";
		if (!o) {
			let e = this.hostname.split(/\./);
			for (let t = 0, n = e.length; t < n; t++) {
				let n = e[t];
				if (n && !n.match(se)) {
					let r = "";
					for (let e = 0, t = n.length; e < t; e++) n.charCodeAt(e) > 127 ? r += "x" : r += n[e];
					if (!r.match(se)) {
						let r = e.slice(0, t), i = e.slice(t + 1), o = n.match(ce);
						o && (r.push(o[1]), i.unshift(o[2])), i.length && (a = i.join(".") + a), this.hostname = r.join(".");
						break;
					}
				}
			}
		}
		this.hostname.length > oe && (this.hostname = ""), o && (this.hostname = this.hostname.substr(1, this.hostname.length - 2));
	}
	let s = a.indexOf("#");
	s !== -1 && (this.hash = a.substr(s), a = a.slice(0, s));
	let c = a.indexOf("?");
	return c !== -1 && (this.search = a.substr(c), a = a.slice(0, c)), a && (this.pathname = a), ue[n] && this.hostname && !this.pathname && (this.pathname = ""), this;
}, w.prototype.parseHost = function(e) {
	let t = ne.exec(e);
	t && (t = t[0], t !== ":" && (this.port = t.substr(1)), e = e.substr(0, e.length - t.length)), e && (this.hostname = e);
};
// node_modules/mdurl/index.mjs
var fe = /* @__PURE__ */ f({
	decode: () => b,
	encode: () => C,
	format: () => ee,
	parse: () => de
}), pe = /* @__PURE__ */ f({
	Any: () => me,
	Cc: () => he,
	Cf: () => ge,
	P: () => _e,
	S: () => ve,
	Z: () => ye
}), me = /[\0-\uD7FF\uE000-\uFFFF]|[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/, he = /[\0-\x1F\x7F-\x9F]/, ge = /[\xAD\u0600-\u0605\u061C\u06DD\u070F\u0890\u0891\u08E2\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF\uFFF9-\uFFFB]|\uD804[\uDCBD\uDCCD]|\uD80D[\uDC30-\uDC3F]|\uD82F[\uDCA0-\uDCA3]|\uD834[\uDD73-\uDD7A]|\uDB40[\uDC01\uDC20-\uDC7F]/, _e = /[!-#%-\*,-\/:;\?@\[-\]_\{\}\xA1\xA7\xAB\xB6\xB7\xBB\xBF\u037E\u0387\u055A-\u055F\u0589\u058A\u05BE\u05C0\u05C3\u05C6\u05F3\u05F4\u0609\u060A\u060C\u060D\u061B\u061D-\u061F\u066A-\u066D\u06D4\u0700-\u070D\u07F7-\u07F9\u0830-\u083E\u085E\u0964\u0965\u0970\u09FD\u0A76\u0AF0\u0C77\u0C84\u0DF4\u0E4F\u0E5A\u0E5B\u0F04-\u0F12\u0F14\u0F3A-\u0F3D\u0F85\u0FD0-\u0FD4\u0FD9\u0FDA\u104A-\u104F\u10FB\u1360-\u1368\u1400\u166E\u169B\u169C\u16EB-\u16ED\u1735\u1736\u17D4-\u17D6\u17D8-\u17DA\u1800-\u180A\u1944\u1945\u1A1E\u1A1F\u1AA0-\u1AA6\u1AA8-\u1AAD\u1B4E\u1B4F\u1B5A-\u1B60\u1B7D-\u1B7F\u1BFC-\u1BFF\u1C3B-\u1C3F\u1C7E\u1C7F\u1CC0-\u1CC7\u1CD3\u2010-\u2027\u2030-\u2043\u2045-\u2051\u2053-\u205E\u207D\u207E\u208D\u208E\u2308-\u230B\u2329\u232A\u2768-\u2775\u27C5\u27C6\u27E6-\u27EF\u2983-\u2998\u29D8-\u29DB\u29FC\u29FD\u2CF9-\u2CFC\u2CFE\u2CFF\u2D70\u2E00-\u2E2E\u2E30-\u2E4F\u2E52-\u2E5D\u3001-\u3003\u3008-\u3011\u3014-\u301F\u3030\u303D\u30A0\u30FB\uA4FE\uA4FF\uA60D-\uA60F\uA673\uA67E\uA6F2-\uA6F7\uA874-\uA877\uA8CE\uA8CF\uA8F8-\uA8FA\uA8FC\uA92E\uA92F\uA95F\uA9C1-\uA9CD\uA9DE\uA9DF\uAA5C-\uAA5F\uAADE\uAADF\uAAF0\uAAF1\uABEB\uFD3E\uFD3F\uFE10-\uFE19\uFE30-\uFE52\uFE54-\uFE61\uFE63\uFE68\uFE6A\uFE6B\uFF01-\uFF03\uFF05-\uFF0A\uFF0C-\uFF0F\uFF1A\uFF1B\uFF1F\uFF20\uFF3B-\uFF3D\uFF3F\uFF5B\uFF5D\uFF5F-\uFF65]|\uD800[\uDD00-\uDD02\uDF9F\uDFD0]|\uD801\uDD6F|\uD802[\uDC57\uDD1F\uDD3F\uDE50-\uDE58\uDE7F\uDEF0-\uDEF6\uDF39-\uDF3F\uDF99-\uDF9C]|\uD803[\uDD6E\uDEAD\uDED0\uDF55-\uDF59\uDF86-\uDF89]|\uD804[\uDC47-\uDC4D\uDCBB\uDCBC\uDCBE-\uDCC1\uDD40-\uDD43\uDD74\uDD75\uDDC5-\uDDC8\uDDCD\uDDDB\uDDDD-\uDDDF\uDE38-\uDE3D\uDEA9\uDFD4\uDFD5\uDFD7\uDFD8]|\uD805[\uDC4B-\uDC4F\uDC5A\uDC5B\uDC5D\uDCC6\uDDC1-\uDDD7\uDE41-\uDE43\uDE60-\uDE6C\uDEB9\uDF3C-\uDF3E]|\uD806[\uDC3B\uDD44-\uDD46\uDDE2\uDE3F-\uDE46\uDE9A-\uDE9C\uDE9E-\uDEA2\uDF00-\uDF09\uDFE1]|\uD807[\uDC41-\uDC45\uDC70\uDC71\uDEF7\uDEF8\uDF43-\uDF4F\uDFFF]|\uD809[\uDC70-\uDC74]|\uD80B[\uDFF1\uDFF2]|\uD81A[\uDE6E\uDE6F\uDEF5\uDF37-\uDF3B\uDF44]|\uD81B[\uDD6D-\uDD6F\uDE97-\uDE9A\uDFE2]|\uD82F\uDC9F|\uD836[\uDE87-\uDE8B]|\uD839\uDDFF|\uD83A[\uDD5E\uDD5F]/, ve = /[\$\+<->\^`\|~\xA2-\xA6\xA8\xA9\xAC\xAE-\xB1\xB4\xB8\xD7\xF7\u02C2-\u02C5\u02D2-\u02DF\u02E5-\u02EB\u02ED\u02EF-\u02FF\u0375\u0384\u0385\u03F6\u0482\u058D-\u058F\u0606-\u0608\u060B\u060E\u060F\u06DE\u06E9\u06FD\u06FE\u07F6\u07FE\u07FF\u0888\u09F2\u09F3\u09FA\u09FB\u0AF1\u0B70\u0BF3-\u0BFA\u0C7F\u0D4F\u0D79\u0E3F\u0F01-\u0F03\u0F13\u0F15-\u0F17\u0F1A-\u0F1F\u0F34\u0F36\u0F38\u0FBE-\u0FC5\u0FC7-\u0FCC\u0FCE\u0FCF\u0FD5-\u0FD8\u109E\u109F\u1390-\u1399\u166D\u17DB\u1940\u19DE-\u19FF\u1B61-\u1B6A\u1B74-\u1B7C\u1FBD\u1FBF-\u1FC1\u1FCD-\u1FCF\u1FDD-\u1FDF\u1FED-\u1FEF\u1FFD\u1FFE\u2044\u2052\u207A-\u207C\u208A-\u208C\u20A0-\u20C1\u2100\u2101\u2103-\u2106\u2108\u2109\u2114\u2116-\u2118\u211E-\u2123\u2125\u2127\u2129\u212E\u213A\u213B\u2140-\u2144\u214A-\u214D\u214F\u218A\u218B\u2190-\u2307\u230C-\u2328\u232B-\u2429\u2440-\u244A\u249C-\u24E9\u2500-\u2767\u2794-\u27C4\u27C7-\u27E5\u27F0-\u2982\u2999-\u29D7\u29DC-\u29FB\u29FE-\u2B73\u2B76-\u2BFF\u2CE5-\u2CEA\u2E50\u2E51\u2E80-\u2E99\u2E9B-\u2EF3\u2F00-\u2FD5\u2FF0-\u2FFF\u3004\u3012\u3013\u3020\u3036\u3037\u303E\u303F\u309B\u309C\u3190\u3191\u3196-\u319F\u31C0-\u31E5\u31EF\u3200-\u321E\u322A-\u3247\u3250\u3260-\u327F\u328A-\u32B0\u32C0-\u33FF\u4DC0-\u4DFF\uA490-\uA4C6\uA700-\uA716\uA720\uA721\uA789\uA78A\uA828-\uA82B\uA836-\uA839\uAA77-\uAA79\uAB5B\uAB6A\uAB6B\uFB29\uFBB2-\uFBD2\uFD40-\uFD4F\uFD90\uFD91\uFDC8-\uFDCF\uFDFC-\uFDFF\uFE62\uFE64-\uFE66\uFE69\uFF04\uFF0B\uFF1C-\uFF1E\uFF3E\uFF40\uFF5C\uFF5E\uFFE0-\uFFE6\uFFE8-\uFFEE\uFFFC\uFFFD]|\uD800[\uDD37-\uDD3F\uDD79-\uDD89\uDD8C-\uDD8E\uDD90-\uDD9C\uDDA0\uDDD0-\uDDFC]|\uD802[\uDC77\uDC78\uDEC8]|\uD803[\uDD8E\uDD8F\uDED1-\uDED8]|\uD805\uDF3F|\uD807[\uDFD5-\uDFF1]|\uD81A[\uDF3C-\uDF3F\uDF45]|\uD82F\uDC9C|\uD833[\uDC00-\uDCEF\uDCFA-\uDCFC\uDD00-\uDEB3\uDEBA-\uDED0\uDEE0-\uDEF0\uDF50-\uDFC3]|\uD834[\uDC00-\uDCF5\uDD00-\uDD26\uDD29-\uDD64\uDD6A-\uDD6C\uDD83\uDD84\uDD8C-\uDDA9\uDDAE-\uDDEA\uDE00-\uDE41\uDE45\uDF00-\uDF56]|\uD835[\uDEC1\uDEDB\uDEFB\uDF15\uDF35\uDF4F\uDF6F\uDF89\uDFA9\uDFC3]|\uD836[\uDC00-\uDDFF\uDE37-\uDE3A\uDE6D-\uDE74\uDE76-\uDE83\uDE85\uDE86]|\uD838[\uDD4F\uDEFF]|\uD83B[\uDCAC\uDCB0\uDD2E\uDEF0\uDEF1]|\uD83C[\uDC00-\uDC2B\uDC30-\uDC93\uDCA0-\uDCAE\uDCB1-\uDCBF\uDCC1-\uDCCF\uDCD1-\uDCF5\uDD0D-\uDDAD\uDDE6-\uDE02\uDE10-\uDE3B\uDE40-\uDE48\uDE50\uDE51\uDE60-\uDE65\uDF00-\uDFFF]|\uD83D[\uDC00-\uDED8\uDEDC-\uDEEC\uDEF0-\uDEFC\uDF00-\uDFD9\uDFE0-\uDFEB\uDFF0]|\uD83E[\uDC00-\uDC0B\uDC10-\uDC47\uDC50-\uDC59\uDC60-\uDC87\uDC90-\uDCAD\uDCB0-\uDCBB\uDCC0\uDCC1\uDCD0-\uDCD8\uDD00-\uDE57\uDE60-\uDE6D\uDE70-\uDE7C\uDE80-\uDE8A\uDE8E-\uDEC6\uDEC8\uDECD-\uDEDC\uDEDF-\uDEEA\uDEEF-\uDEF8\uDF00-\uDF92\uDF94-\uDFEF\uDFFA]/, ye = /[ \xA0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/, be = [
	8364,
	0,
	8218,
	402,
	8222,
	8230,
	8224,
	8225,
	710,
	8240,
	352,
	8249,
	338,
	0,
	381,
	0,
	0,
	8216,
	8217,
	8220,
	8221,
	8226,
	8211,
	8212,
	732,
	8482,
	353,
	8250,
	339,
	0,
	382,
	376
];
function xe(e) {
	return e === 0 || e >= 55296 && e <= 57343 || e > 1114111;
}
function Se(e) {
	return xe(e) ? 65533 : e >= 128 && e <= 159 && be[e - 128] || e;
}
function Ce(e) {
	return e - 1 >>> 0 < 127 || e - 160 >>> 0 < 55136 ? String.fromCharCode(e) : String.fromCodePoint(Se(e));
}
// node_modules/entities/dist/internal/decode-shared.js
var T = /* #__PURE__ */ (() => {
	let e = /* @__PURE__ */ new Uint8Array(127), t = 0;
	for (let n = 33; n <= 126; n++) n !== 34 && n !== 36 && n !== 92 && (e[n] = t++);
	return e;
})();
function we(e, t, n, r, i, a) {
	let o = e.length, s = a * 90, c = 0, l = () => {
		let t = T[e.charCodeAt(c++)];
		return t < a ? t : t * 91 - s + T[e.charCodeAt(c++)];
	}, u = n - r, d = n + i, f = new Int32Array(d);
	f.fill(-1, r, a), f.fill(-1, a + u, d);
	let p = new Int32Array(d), m = new Int32Array(d);
	function h(t, n) {
		let r = 0, i = n, a = n + t;
		for (; i < a;) {
			let t = T[e.charCodeAt(c++)];
			if (t < 89) r += t, f[i++] = r;
			else if (t === 89) {
				let t = T[e.charCodeAt(c++)] + 2;
				for (; t--;) f[i++] = ++r;
			} else {
				let t = T[e.charCodeAt(c++)];
				r += 89 + (t < 90 ? t * 91 + T[e.charCodeAt(c++)] : T[e.charCodeAt(c++)] * 8281 + T[e.charCodeAt(c++)] * 91 + T[e.charCodeAt(c++)]), f[i++] = r;
			}
		}
	}
	h(r, 0), h(u, a);
	let g = new Int32Array(i * 2), _ = 0, v = 0;
	function y(e, t) {
		for (let n = 0; n < e; n++) {
			let e = t + n, r = l(), i = l();
			g[v * 2] = r, g[v * 2 + 1] = i, v += 1, p[e] = _;
			let a = (f[r] < 0 ? m[r] : 1) + (f[i] < 0 ? m[i] : 1);
			m[e] = a, _ += a;
		}
	}
	y(i - a + r, a + u), y(a - r, r);
	let b = new Uint16Array(_), x = 0;
	for (let e = 0; e < v; e++) for (let t = 0; t < 2; t++) {
		let n = g[e * 2 + t], r = f[n];
		if (r < 0) {
			let e = p[n], t = e + m[n];
			for (; e < t;) b[x++] = b[e++];
		} else b[x++] = r;
	}
	let S = new Uint16Array(t), C = 0;
	for (; c < o;) {
		let t = T[e.charCodeAt(c++)];
		t >= a && (t = t * 91 - s + T[e.charCodeAt(c++)]);
		let n = f[t];
		if (n < 0) {
			let e = p[t], n = e + m[t];
			for (; e < n;) S[C++] = b[e++];
		} else S[C++] = n;
	}
	return S;
}
// node_modules/entities/dist/generated/decode-data-html.js
var Te = /* #__PURE__ */ we("!}.&u%}'&}*'~!6*)%&,~!J~!J~%L~y<~!R,~~%Lu~~#GD~~#|)1#%}^%}2%+#.##%##%}&%##%'#%##&%#%#'%#&#%#&#'#%%#&#%##%#)%''%&%#%#'%#%%#%%}%%%#%#&(23#%%#&-%0%('1#(##%#'##+%'*.:1}#%#6-+(%'%%#%%%}#L'2351&('%}&/N'(0(/*-%(%%}#'+&T%7.2}#&%&#%#36/5##%&%%#&#%%#))2%%##%&&'0~!#*+&'%1~!%).'3q?&%'1~!.##%6(~!+%%%(Gw'rT~!E#<nA%#jZ~!H%(~!42##~!*31&~!G%U~#)5~#`3~!J~!Z~%]~%Y~%C~!q~!u~#kz~%#~!6'~!D~!U~!?~#T~!c%~!G#'~%7|~!G~!J~!G&~#pb~(Df}#%}*&}#%##%##%##&#-}&'#'&%#.++}%mI,#,@&(}*%}*'%&##&#%##%}&0}#.},U},%}+%}&%}#%##&}B%(}(%}+%)})%##%#&}&%##%&}<%}>%#%&}*%}(%}9%}/%})%}*%}*%}?&}&%}3%}&*#%})%#%#)}#&#-#+*%E%%'%'#%}#*V##&##I}#&&##%&%#&&Qf%%))w/0+&%#(#.%-''''++++7}>%4'',##1,#%#&%##&#'##&#*#9)%&%}#*}%,#+P(%A&%#'&##wSD',9E00#y#@}(+}&%&>~!#~!X}#*}(&&}(&}(,%}%&#+&}#&}I%#%}%)#(},'%#*}4%%#%}(''}#/##(##),%-##%%)#&}(.}&%#&}%%}*&#%},&&}&%}#%*'#%})%}D&}&%}-&}6&#&}-,%}#%})-(~+`~,=?~I9'9%~!,#%})%})%}@%}?%}(~!?~#<~#pP~#BG~#=1#%K+~#?#~%;)~#A~#mF1~#A'~'X%'~#lR~#N~'N~#r~#m#-~#i'?%#'%~#B%##%,%#~#_%#0%~#]732~,w~2+#:&#%&'0%&>%}#>##F+)#%&&#(+_}4&}-%}(&}@&}O7Fdf0@+/v4}&WU##&/0#&'('B#%}.%}'+#%}#%%&#&%#%##+#&#)#6#'#.},%}c%},%#%##%&#&%#&~#>'*-.%##%##%}#%%}%'~#)D1}#%*&~#_%%'(~#S2%'.}#~#=##*'*-%}&'%'##&&~'E%.#&~#M4}%%##&'%#~#O1##%&#'+~#<B%##%%'%+~#;#@%}#&%#&&%#(~#H1}'%'##&&~#?A}&'~#D#%32}'&&&&~#[}'(#%}'~#;C})&}%%#%~#=&%,3}%'(#%%~#^'#&&)#%'~#Y%-~#d-%'~#^%%&#&&&}#~#b~2t*&'~&(~&@~0%~e~3}%*''0})&}+~!9##-}#%-hD*)1fC#%/&/fB#40~!+#)*4~!+~!K'&:~!/*7~!.#~!H~!L':~%x&~!H#~!*~%1~!I#~!+A~#p'~!F~~#-#~,,(~.Z~!V~%;'B'mq-W~!N~%I%#&&#&}#%},%%}'%}+X#%}#&}(%}'%}<%}#%}%%'}'%}:~![)9@~%>~#UA%-%##&~!C%~!-.9:~!1~!-^2/:a~!y,D*J#-5)/4~%23,~#G~!L1~!0X3`~!2+~!!0-~&E~!W~!o,>Y&]~%cZx_&~#O*9#A#'#+I'%#)~!0B*-5A+-((F&*M#)(-7-5+'-3a5Vi~!Y~!?+[)%3),ERHm~!+:D,VG.+)?fB%%*(%)'(#&80%1'8`K8?`+'Z#&O&'H5#*9)A%%5&3))0%39+.*7#()&&*=4@**L)<'_&*+..;(#*+)./&0#3)%')-8(4ixD(&.}%,('aI:,)%,k2231T)I'#/-W7,/'Q#.'Y24+h')37</31&83##&0#),H(?'&?/1##%#&&#%''-%&&&#(&''&#.-'%#%%(,')*'&#&#'##%(%(#%('#&##%%%%('%#%#%%#%#&%##h>w+v<ayvyvcg.uuhKr}g/v|g>u9i[~>g5uI~=RvdwEg;v/g;uk!!TTSx]@RT!U!#!@VBRUU!'UTe-d0c`e&gSdicedFcrdTaqb.kYcAohdYd@a3e+d}dMdtd.aJ#bqcK`dle/e.e'dwdPdodddjbEb}ogd^ofdpduc6j?l%d{drdqc)d7bacOdQ%T#Y)X.sR[yH>6Vyv3[xwLu>vo'!*.[yBacahoj>6Rew3[xqdZa#!a&#^(X-[yG>6Vyu3[xvg3sEr|g.u/Ri9db0T#^(Xa)!-[y;>6Vylg4wKs{JwNZt3@3r=c4Z([xlg;wKt!cpq's@v7A'*a(a+!-a#[y<3Dt?3Dt'>6Vym3[xmg9rxsNJwLZt4~?r?db1T#`-!(Xa,!0[yS>6Vz%NuQs.g4wKtnJwNZtS@3r>c4Z([y%g;wKtrdga8!a(!#&T*Y-Xa#!a0<or[yc3Dtq>6Vz43[y3JwNZtf@3s!Ju}!%Dti:pm3c_%X#tjB5pkd6q!r]u?voC'*-a.a2!0a&a+[yI3DtI3Ds~3DtH>6Vyw3[xx;:s#~<5pKJwNZtE@3r~d`a)!a2T#a.(!+U.X1[yT3Dt`3Dtv>6Vz&3[y&g9rxwzcxstPu.<rAJwLZtT~?r@dZa%!a.&^*Za(/Reu[ya>6Vz23[y1g3sEr}wkg{NuQRg{ci(U#5@b`~,cg#U(2WnH5wugcRh7dX#T(Y,a'Ta!!a,[yZ<]mj>6Vz,3[y+Pv#5ReZKu+=,%!H}7ABwkaS?Rh:BcW(X#<]mrj:ubv/ARekdg%!(!a.*Ta(Y.X1!#sP>Rl*Dt6[y>>6Vyo3Wf*jOvuumvuRgRJuq*!:9<B@bX~3jVv&v@s@5Re[d/rQt{uAvo&a&a*)a2!,0Wf!3Dt0=Bs'>6Re}3[xy~<5s%JwJZt1~Gs)c;&!#2sJkNuXvzq7rxu,Re8dka4!a8(aEZ+a@Y.X1Xa)[yd=Bs(3DtP>6Vz53[y4cX#X&Re:avRe9~<5s&JwJZtQ~Gs*i^rzvdRg+Jv{%!2sbB@bX}kdga,!Za?&^*T1/!a'Dt+[y6>6Vyf3Wf%g/u;s4hGu6?Rh-JvZ,!c%#&RoX54Rivj7uyvf8RgTKvZB%*!2sGh<vu5Rgq<=C::9bb~#dZ#T&Ta6Y.X*Dt>[y93Wf)coZ(T,6VyifluvRgC@95@B@bX~/hFu34cC#T,k/unq8w8Q5RkUklwQuzunq8w8Q5Rk8d/rJu?v8w9)-&!a0a;a&aIWejg3sEr/h1s<DtDJvyZqY5aws3Jvy!&Wei~Hr1:au5@Bag>23E~5c:Z&bX};kKv?w&unuVu5Rjc;>bs)#~@:Rh.=ay<a]C;b`}Vd6s/t{uAvoaxa()!a,a7%-a#a2Dt,[yF2Wo[>6Vyt3[xuNuPRi&NuPwpi#RoWh?vf8Ri%Jv]!%Ri:KvxD!.'2WeAjZu`q9rxu,Re7woeAg-unLq(qA_/*2Wg_g3u5q^9:4E}/jTrxrzv=Wkkd~0UX#^^Xa-a1a5T&a=U1a'*aEa]!a*aPaA-adok[y54Rn>;:p3~Dp5g9rpsFNvZqjg3uJp4~<5p0Pw;5qlJwNZt*@3p1Pw:5p/Ou!5p2JvG'!6Vye=<qnJvh_[xhg3v,Rh3kOwOw-sDuev/Re^dha[a%!%!a+#Ta7)-5TaCaO!aka!a)sf[yb2>Rl!9ARiq5E}Qg=ucRkBE|oJrJ_@Wk~@Wk{JrJ_@Wk|@WkyJrJ_@Wk}@WkzJvO_[y2g-vMRmiKuYC!)&>Ri;>Ri<@3RkNc](X#@9Rk=g5vuRmhKvDB!+'=]meg3u4Rmgd)#Y'Vz3CARmfd`a+!%T'!+#Ta1Ta6TaM-sTDt9[yA9sYd'%Y#s[[xpj:ueunaXRgEjRq,v-vuqdd2'`#6Rev<32@5>:2<E}5xIo9a*X#Y(;5RePJvD_g>vyRgNj8w)v8<wggs:RgXiZt|vjx,hSq3ah!-(~@:Ro/Ou!5RhWj^v(pyw8unRhUdx-UY#^Ua.a3a70!)%UX1TaDa)'omRiRRhE[y:3Dsz=Br,>6Vyj3[xkg6ruwjcqsrPw;5r*Ku]D'Zt-@3r(~?r.i[vwv]dU1a--U#`a4(g/vsRhPOu!5RhLj:rmu9Wo!~@:wdh@g/vsRiTjXuvvNr}:RhBj^v(pyw8unRn]dz1UYa'a+^Y(!aETZalaRY.Ta?a4[yDJw1!#qLsW>6Vyrfzq-pLflpwRe|Js>%!Dt@3Dt&Jvy_[xs~HrnjMuwpsw'RecKu+D#'!t<~Grl~?rjg5u-x,gwp{ah!-(~@:Rg~Ou!5Rh'jXuvvNr}:Rh#cW#X/c;&!#2sLi[v7u7RgpJv)(!iLrxu,Re6j7v@s@5Se[e7d`aW!Za(a`T.a#!a3!&aDa-!9)Dt_=6s+3[x~~DR|h~DS6avhGun5RkZj3w)v-]mkKunB!&*]kb97R|i<ARk<c:Z(6Vy}Juh'!wziMRoS:F|vkLuauJv5vtvQRh1d='T+Y#VyO~DR|jcF#T'7R|g97R|kJv3'!ay<Rj,Jvh&!:ReXcsa6*a+#a#_aIRf9aLRf?c,Z&Rf5Rf7c.Z&Rf;Rf>cQ#%T'p-Rf8Rf=ct#%'(*!,p,Rf4p+Rf6Rf:Rf<d~'Ua%U*^UYa(!a,-!#a4YaTalaEX0a8a<Weo3Dt/3Dsx=Br93Wen~Dr;~<5p<JwNZt2@3p=Pw:5p;Ou!5r3c7&!#:p>3Ds}KvGB)_6Vyk2sM=<r7x'eovA(!hFu1ARf}cV#X&@r5j6rvwQa^Rf3c=Za'wkghJv__g;unRggA53B9=b^}%j6uduo5Jq;!(hIv%2Re`Ou4ARe_e%a#^^^Xa&!a*a2!&a6YaP!*ad!#a:aE/5Rn?[y@>6Vyp;:pE~DrY~<5pBJwNZt8@3pCh=rt3rWPw:5pAJup_[xoNuPpF9c!#'45pD5ARn)d8#X'X*3@rU72s]h>v<<sSjJpqvewOJq/(!hNw'5ReBk0s2u3w/w'5ReE5@Jq.!a+JQ!&WeU23d(#Y&RjG5]jBk!u7w&u0udARjEe#+^^^Ub#!a2/a`Z(agT1!a-a;|@TaG!aS[yV=Re~fow'RguNuPRe?bz#'>RoUWeL>:Cbb|?JwPZtVg6ruRmzJvD'!6Vz(g/vmRh~Jvy_[y(g9voRgyx*cy(#2>Ri2B9b]~9kIw9u7rluJu3Rg]dI#a%UY'@=p%CAx.gQZ&RhwwygtRm{x5g_Z'+ABqR9Woa=Bp&dV#^*Xa'!&@o{g4v]Rk;Jv{!%Rk[wkkiA5RkiwwfUB=x,fUuqC&*!>RfTg8v0RfV~ARfSd;rJsAuAv9wR'ae+/aO!a@aza/a#[yQ@Wg!2Wemg3sEr0JvB_g>uvReWg2v+Re=KupB_+[y!2AbY~-~Hr2AJwD!(h<~El>h<~El?Kun@+_:9b`}Kg-v/Ri3g;vtwyk_9]k_d=&T#*U.6qh@Ab`|K9:H|CJv[!&3Dtex'fDwC%!Rf[9WlMd[(^X,!a%Z06Vz!@WgBg=v~Rgvg,QRe@awd,#Y+jTv|Q~EfWj]uNr|~FRfXdy#Y&^Ua%!aO.!(a)Ua;=!a@aKap!a-,a!Ta]a[rSa]p?[y82sK=Bq~;:p:~<5p8Pw:5p7d'#Y'Wf(;RnRi[u4w&RgJJvG'!6Vyh=<r#ijuuv/sIKuYD'ZtG@3p9~Gr&d2#`(g<vtRgFj`u5w&rqpxRf2CJuY!+:wfnTOu!5Rg}jNs1ucv&RfwJvA!&3@q|BDcC#T,k/unq8w8Q5RkTklwQuzunq8w8Q5Rk9dga#!a'!a=#a0!:+Tb*b@aO.a4!aba8aFJv^}?!VyR~Dr<g;u%Rn.~<5p[x'e`wNZtR@3p]Pw:5pZhNvjBp.woe_g5u-r4JwF!%DtO3:ooc7&!#:p^3DtpLuGw(!+%)Dtk6Vz#2sd=<r8d'#Y([y#<x3gJt`w@!)%}MRiowzikRij=]ilxAf3,U(#B2Rf#g0v-Rm[ck{`U#]giKv3>)!&6Ri154s,KuGB_%@r68r:dJ|t`#X(9<E|u2@H|rx3gJu?w'!+'1Nu7Reg4=H~+9<wxgY95Rm]xLggZ-`(X}U2:Ri4h<uOawRmsJv__5@bb{jbV~3dka#a'a]!,#a+U=a>b6a3b%!/aKa/)!arwve^VyJ;:pR~DpTg3uJpS~<5pOPw;5qmPw:5pNOu!5pQJvG'!6Vyx=<qoJvA!{~Jup!%@qk7Rn/KvyD!}''[xz;>wkh'?Rh,x8gyt`w5D!&),(SgyccRgztJ@3pPB5p#d'(Y#<]mmifubw&RgoJvE&!82s^JvF&!8Rf,ADb]~;x=h'rNu]vK!,%'*0RnORh)4Rh*AqQg-vaRnNg;wHwkh'ba~4cE#Ta*x3gctyw@'!+%RnFRnD<4Rn@hFvK5RnCxWg[#`&a0Ua()`1Rm75Rg[c]%X#qi8Rg^NvdRj>BwzgZauwji7Rm6A4wgg]d1#&(*,.0a#Rm;Rm<Rm=Rm>Rm?Rm@RmARmBe%#^^^Xaea?aC/b+(,!a+a#!a/!>a&Ta<aKbD!2wphBRnk[yPw}hE|.=Br-3Dtm>6Vy~g6urRf.x,hPrNav!%'RnqRo%Ro#Nu;q[Pw;5r+JwNZtM@3r)d'#Y'Weh;xChL#`&RnmRnoKu}>%(!Rne~Bs-;2wjcussJv+'!aYSO}6@B<5?ba~8LrNvj!.%*ROwungw~ng~:9;Ri^>wtnig;wHRnixDh@|(UZ.x1h@|)!#:2<H|*xHn]#-UX'3Ro)z=iT}6ARns=Bwsn_wpnaRncw]aR(#UXa&Ua*a/=]iPd'#Y&Ro'WnXf{QRm2hNvj]nZd`'T~&1`{|`#9b]{}c:'!#Wl{>@=be}]?cl{{U#:5Abb}Jds#^YaF!a*b4a#a3aPa>&Tb!bH!*a_!Eau?/a&RjY<]gj>6Vz*;:pe~DrZg,QRj1JwNZtX@wihspcJvZ&!VyX9WmOJu|!|N2WmHJvh&!]ht~Bpbcn&T(!#RmQ<s7Nu;padH#X'`+WmJ@>RmKCARhnKup=!)&Wf+:RhqNuPpf9c!#'45pd5AwghpARn(Ls@w!%,)!RmP@Wfe<E|IJva!&WmNg8vsRmLd`*.`#Y'Xa!axRn*]hrA8Rhug5s@rXg8u!RmMd8#X'X*3@rV72smdI*#UY&RmICARho~GsgxVgd)Ta'U-Y&Xa!T#RnEWnA@Wffg1uDRi0hFvK5RnBxGnG&#`%owp)@wsf+bX}Ze-*1!a*^^^Ua|!#a.aq&Ya2!a>.a6!a:aO`aJDtL[y`@Wg#>6Vz12@wzoYRoZNuPRi!NuPRhzg=ucRi,@=b`{Yg=ucRi-ACJvB!&Sh[ebSh]ebi`wUuFRm4Jw2_[y0JvB!.<Ju(!&SoG}6Shd}6<Ju(!&SoH}6She}6Kur@._g5vHRieJvx!{L2G{Kx6gd'T#?Rh82Wi5cZ#X(g1w)Rm5dW-Y(Ta#!a)!#aYa=wnfE=su2>>bU{0j9udv:<svj8uQv-7RgHdE%#^'sq9sp=>Bb_{TJv`!&g/r|snj6v(us5d,#Y(56H}[978H}]Jw5!&g1rushJvB!+j;v{u5?zDhd}6}bj;v{u5?zDhe}6}ce*#`(^^^a[aea!=!a6a*aoXb1a.!aAbL!b>,b'aL!aV@Wf|2Wlg3[y/JwNZt^@3piPw:5pgJunZou3@rsJva&!Vy_g<v~Rm#JvG'!6Vz0=<r{Ju{%!:pj@WfsiXuJu3Rm:JvZ&!WfA~Bph@c4Z&Dtwax5rubx(#:awRk1@d,#Y&RfjRfid1#,Y(@Wfp2Wlrg5s@ryKu[@!,'=]ig9wlk?Rk>g5u-rqJvy'!@9RkQcH(T#=>Ri~@<wkj(Wj(KuZB*!&<7rw@9RkRcH(T#=>Ri}@<wkj)Wj)dg(Ta2Xa9X#`-!a*CARhg@@=I}d9x;c~#X%so=<sj>2@@=aybb}XjWv0Q~EfEj3vLv;<d,#Y(56H}`978H}_dgaPaFa'a/!#a3Y0a_a;a|!1(a7-[yE3[xt;:pJNvZrrg3uJrvJwNZt=@3pIh=rt3rxPw:5pGOu!5rpJvG'!6Vys=<rz@c4Z&Dt(ax5rtJvZ!&~BpH@wsfNg-vaRlNci*U#=<wei<F}a5@Jq.!a*JQ!%@qZ23d(#Y&RjH5]jCk!u7w&u0udARjFd/prq=tyvpaEa(a:.!a1aZ(@@=I}:9wpd%=<sX55w_h}@@=I{t=ay<aU@@=I}T=ay<2@@=I})?C9:9au@9Cb]}DP~=x-fAZ(2Wl1=ay<aU@@=I}>5@d##Y+jTv|vV~EfFj]uNpn~FRfGdgaK!Z2&!a8a-Tb({E!acTbM*!a(DtY[yYd'%Y#sl[y*hHvh>Re5x2c{Z}.j4uCvcawRiMd+#X+_x&d!},<5RkX;2Hzw@x,gavfB-!{CcF&T#Roe;RodwWbBg5urRgaKvHC*_6Vz+<4opieuew&Rmq@d]&Y)X,T#X0Rh}<BqP=4qS9:ReMg/ujReNJw0!/<Jui%!bd{kawwnemRelAxUa?a3#*.&UX(Ya+a/RhvRnQ<o}9Wmtd-#Y&RgSRmw9;Rmxay=Rmyg-vaRmuxEhSrNu,v-voC!%(aR.a(a7+1Ro1>Ro5CE{A9b]{@;5x#eO{:g;urRi+KrNA!%(Ro3>Ro79;Ri_Ku@>{;&!x%gX|{KunA_+g5QRj/g3u5Rj#g>uERj%wio/xRhS&!,!#^1U}wba{8>>@=be}qC@:D5ba{7Ku+A&!}x?ba}t>>@=be}se(aA^^^Uat!b0#{pa+awUazbGa#aLb9bgaWac'a5TbS=Br!d1#`%scp_Jvl!#rT>Re0JvX&!VyN=H{Fcm#U&:pY=ReaJv2&!]h0=]nUJvG'!6Vy|=<r%JrM_=]h2@Wlud'#)U'Wf'b]{i=]h/Jvh!&~BpWg=v]RnMx+ny#'Nu;pVwjnu=]nwxJnx,T#`&Reqwjnt=]nvieu9vrRjLLuYwP(#+!th@wih5pX~Gr'g5v/Rh4KunA'!-CARnP@wwiN:Rm_9x'cvw>!|l=<saKvAA!0&3@q}>w^e1bp#&Re2Re3BDx7gH#T|f5H|eKuZ>!%(:qNAH{]Jv6!+3B2B9=b^{X<5<B92:E{ZLvhwA(a;a%!igQuyRmad+#Y}m@3Rh5d8#X'X*:AqUAHzmaxwbh<aXRnVcF}RT#Nw&cj#U(BWnug/vsRntdka)(a3+.Zb7aYYan1!bVa@Xa}[y^@b[{G=H{+hFu73Rj&Pv#5ReQcK%T#sig1v{Rj'Ku+D#'!t]~Grm~?rkKuMB!01d5#`'Vy.ta3Dtu~Hroc8#'{^45s85AwZbP&!#Rn!wghxWn#KvEA!)&2RlA2RlBx:h|#(T,=]j09Wobz>x]z/@awRoTd+#Y(az]hFhCrm4d,#Y+jTv|Q~EfMj]uNr|~FRfOdCa!Xa9_X#@<plJvf!%b`{(9;Rgwc;.!#2x7cw#T|UDb]|T5Ju={(!=@E{&Jv)&!Ab`{'awJvf!~*>>@=be{#KuY>!+&4Ezyi[ugv&RjIdea+T)#UXa&T-T&a!Rh9auRmW=]kLg5vuRn+g3u4Rn-Ow6ARn,hHus5xNk?#UX(U~)/g8v0RkD~AwkkF?Ri.OuNBwkkA?Ri/d|a2`a*^UYa.!aBTZaTa'Xa;!(!2!-a#b2[yC>6Vyq3[xr2Wi?g1rusVh%s?DtF~<5rbJs;%!DtBfswKtCj[uvuSsEu3RgVx3o:u+wN'*Zt;@3rd~Grh~?rfg8w)Lq)qE&-a%!>bI|`jWv0vV~EfCjTv|vV~Ef@j]uNpn~FRfBcK#T']gWNu7x,k7q4ai(0!hHv8<RhmkMu9vrsBuev/RhlCJvB!,g<v{wchh~@:Rhji[vrv{wchi~@:RhkdS&a5UY#Ta!RgPwwiI5BwciI~@:Rh`x'iJvj'!5]iJPu8Bwch]~@:Rhach)U#h3rp]gLh@t|Ax,hTq3ah!-(~@:Ro0Ou!5RhXj^v(pyw8unRhVd|)`,^UYas!a?/a2Z'a^Ta{Tb7Ta(a#!a,Wf&9sZ3DtAadamov=Bqt3[xig8vsRm~>waiL2b`{QJv*_Ouv2qgj<v]v2BqfdR'X*X#Y-@3qr~Gqv~?p6hHv-]glPup5Lq+q?_%*b_{qF{n9b^{rOu4ARhpKvCD!+&~Bqp:5Dbb}nwoiKl&unuTuBv]v+ueunaXRf0=Jvh!0nKufu8v1w&w7q%w&uHrz:Rgnj5w,uxDJq/(!hNw'5ReCk0s2u3w/w'5ReFd>Za&!*UaA=<wkgsRnSJv^!%Refifw3vyRgOKu_B'!,<]gkiiu:w&Rh<=C@a^<B57@2F{[<B5@aW:=3away9A5aW=<B=C@a^<B57@2F{Ie-#`(^^^bCara.b8aza6!/bZ,!adTbnTbOb+aFaS!aAT9@Wf~2Wli3Dtl2@d,#Y&RfnRfmJwJZtN~GqyJva&!VyMg<v~Rm%iXuJu3Rm9Jv[_=]ih9wlkDRkCd1#`(@Wg>2Wls3cH#T(@<Rj*=>Ri|b~'#23s9h<~El.d'#Y&Dtxi^rzvdRl#d*#U%(o|B2s`hJwSaxRmDKv4B&!1:Rmdd5#`'Vx}to~Hq{x'f1v3(!BA5ba|bJv_&!Wfug1v]ReIdO+U/Y#&G}-8wze=Rh{g1v]ReHg/uQRf/by#)ibQwERl/cH#T(@<Rj+=>Ri{cNu+vlax-!(#a0qa9<Rii2;;bU{H;x<i=&X#Rk`<4wwi=C9H~8xAI(Y#<azRi@45wXI<B9;5bb~7dL(X#Xa(+!aL6Vy{g5QqOau:5au2@ay547EzbxOcU(UX-T#Ta#:Cbb|A?wjh/b_|SOw6ARgtihr}u7Rhy<d1#T)X1@@=I|~=ay<2@@=aybb}Sj3vLv;<d,#Y(56H}A978H}@dGpvs@uAu`vcw9*!aFa+ai%(b!aXa8.a?a[ozWey=sU2@G}Nch&U#Rf_WexKu+D#'!t:~Gr`~?r^j]uNr|~FRg*j^psurwJt|RmcKv)@&!)7Rkv~Br[@wxfO:Rl3co#U'6Rezj_q#vIuavjRltwzeyh@vr5JqD0!>aY?C9:9au@9Cb]}9cl#U*5;5<H||jbuus1ucv&Rfvg1v~d/pppzqFr^a--a~!aMat1(hFv;Wiz@@=Izoj5uuv-7Rix~Cw`fk2WlVcZ#X,k)u3vWs@u2]ktg;wEx'fBq(_2Wg/jTv|vV~EfoJv]!15x'hzqG!(P~EfU~CRl_j6v(us5x4i-#T(2WmZ?C2F|d>Kq<aj1!*jTqIsBv=Wl`~Cw`fi2WlWj`v0u*~>RlR=c>Z,k#u3vWs@u2]kr<c1Z+jTqIsBv=Wla~Cw`fm2WlXdmb3!a{(arZa`bkTa%TbQTa-a9+c'!aM!/[yL=Bqug.w'RifhFvyDRj.g>vgwyk^9]k^Jv3_@WfbAARkhJw2_[x|JvB_wkoIRoKwkoJRoLd'(Y#<]gm=<9<H|yd'%_X#skDtb3awwqkgNulRkgdB#^',9:p'hJwSaxRmEBwVb8@4=H|qLu+w50&!)@3qs~?pU>Awwn;;Rn=c:Z'ARn<=<qwKvC@!/&~BqqJv6!&]eVb^z^xRge'/a%+^`#Sge}6<4Rn3=]n0Pw2>Rn8Jw0!&>Rn:>Rn6cY#a7+!a&=<wkaNw~h3z_c5Z{=wjh#=]nLKv^D!&)Vyz=bW|swYb<WetcG#T(2wxa@qVx@gD#Y&b^|V5JwG&!5bb|pg/w&RgD@x=kHs=uAvn!a%%/'+RmSRh694Ro`g-vaRmRhHv-]mlxCcS#`&ba~.5cD#Ta)P~=d,#Y(56H{>978H{Dd_#{2^Y%_+qbbb{6g3sERhsbU{?dfa.,`a(Xa<!aiX#(55RiG54RiHcI#T'WiU3RiVNvdwtfcRlKNvdd,#Y&RlHRlExQgf.1*^T'X#Sgf}6Wn4=]hfPrk>Rn7Jw0!&>Rn5>Rn9Lunw?&a2!,5<oq@@wqfdRlJj5Q~=d,#Y(~ARfcOuN]fdDKw;ay(}i!547E}j?cI#T(@5bV}iCbV}hdv(^^Tb?a40,b##Tbo!a*bR!a<b|a/!aKai!aU[yK=]o^g:v>ReGJwPZtK<7Rh+h<~El,Pv#5ReR@awwxjCg,ulRjDJv6&!]j!z?aQeeg>w=Sh<eeJw;!&axEzOg,Qosc!#*:wkeJ]eJ>x'h-u(!%Ro.w~h.zPdNZ(X,Ya![x{;9ReY;wkgxRiF:x?ap#Y&RmUg<s2Rkod]+UY0TZ'!a&A9sw<=bczLNvuw{gqzNhJwSaxRmCKuLay!#&s_Rf-55b^{uJvZa!!c%#(55Ri654wmiu5RiuawLu,vp!+}^%b_}Y9;wkgxba}o>A9:=b^}zKuh=a''!3awRk3c*'!#aHRk6c+Z&Rk5Rk4Jv)&!awRjSawd9*`#0?C2@EzMj8u<uJ5RmbjQrquJu3x,k>uq@_+=ayb^|W~ARkEOuN]k@7dhzV^X/X&a-#zRzSb`zXcJzTT#2WkVKvDBzW!%FzY9;5bbzWjQrquJu3Jw3%!b`zU=ayb^zQd:#X(T-a!6Vyywxh}=b]{Jg=u1RiAdGp~qHtzv!w(wA+a+a;<!aJaYai'anasb(=azRmV:Cbb{MLq2vb!%')RjuRjrRjtRjqx3jnqCw3!%')Rk(Rk+Rk&Rk)Lq2vb!%')Rj{RjxRjzRjwLq2vb!%')RjsRjpRjfRjex3jcqCw3!%')Rk'Rk*RjkRjl9<CbbzfOu4ARhxLq2vb!%')RjyRjvRjhRjgx=joq*uKvb!%')+-Rk.Rk%Rj~Rk-Rk#Rj}x=jdq*uKvb!%')+-Rk,Rk!Rj|RjmRjjRjidAq&qKs@uAv8Aa.'*-a@a&0!aM@a5[y73Dsy3Ds|3Dt):wxgI2sHJwJZt.~Gqxwsf0ikrzt}Rl0Jvy_[xj~HqzKv_A|D!&WfP8axRoVcf,U#k(v]v+ueunaXRf1Ju}'!g8u#Ri=jQw!sCunLprq>!,')~<5qeGzq9F{W=c##%s5au:5aU3CBE|;d4#X(D!a&6Vygx(b;#(=]ed?C2F{N<capoq2r[a&!aPa9,'Pw;5s:@@=I|,55w_h|@@=IzcP~=x'fCqB_2Wl2>aU@@=I|1OuNBc1Z+jTqIsBv=Wlc~Cw`fl2WlZ~AcTa%!Z+jTqIsBv=Wlb~Cw`fh2WlYk+uNqJsBv=WlSg,u3dca3#UXaMYa)TaB-=cM|7T#<bI}l5@B932:aV2G{BOuNBJq:|M!5Ezt=<B=C@a^<B57@2F{v>cB{/T#=ay<bI{3Jv6!a.6BKq0ah&+!5E}HP~Ef{978BaU@@=Iza<7d#.Y#978BaU@@=IzH~AJq0!(@@=IzG978BaU@@=IzFe,aU*Y&^^^bvJb,b:bFad!a,c2Ta>aL.bo6!a#CbTa'T#Re{2Wlh2@G{yg6t~Ro_NvdRfticuRQRllJv3&!x&c|zs@Jw3!%RflwpfkRlpKuL;%(!Re<@G|C2GzdhIvuBwgjAg-u0RjAKQB%!(GzZ@G|5NuuRl7d='T+Y#Vy[g<v~Rm!==G|>JvA!)@wma=]m1ifuaw&RmnLs@vT'!|/+[y,g:v>ReTJw1!#qX=x!eC{bLu+wT&)ZtZauq_~Graci&U#F|89:r_Lupvq!.)&2RlG8RfaC=x!eF{_h?rpWlmd&'!#X|&]k::xJey#`'T|+<E|&2@H|%dE#(^,g;u.RiEg6vjRiC9xCkA{O|zY#g=ucRmXKs0@!&*@G|m@awRknJuh!,3d(}gY}eJvj!%Rm):Jw3!%Rm+Rm-Ls0w(&!a(a#@b[|6cZ#X'7RkxWgAOu4ARn'dH'U#Y*Vz-Wm'CARm}d]*#a%^a*T'aK!a<9bV{PC=p*Jw4!&SgxcbB5r]idw(wBRmF7xFkt#&`(Rm/Rm8E|!JuY_9:Rl5=wrgr2:bbxd@xXfB(a*#T+!.X0X1Ta/a'T&RlDRfL>RlyARl9b[z[>RfZ:RlL:RfRwlg/ARl;9;RlxKv,A/!%7s69<74=BA5ba{-8Bde#`a<XaKYa1,a'P~=wxfB2bZ}}?C972@@=I}r8@55B9;5bb}G978B2@@=aybb}3j3vLv;<Jw3&!>Rfk=ayb^}4~Ad1#`*@@=aybb{w2@>==<bbz]dx+UY#^UaF!a9!bB'Ya1.!ajXa#%olRhD[y=3Dt#Ov5BrHKuMB%!(Rf^Wep~HrJwkiQjKr|~FRg)Ku+D#'!t5~GrF~?rDdV)UY,Z/_7RkuG{<~BrBg,rlsO:235B@bX}|d?a1!#`(6Vyn5@d##Y+jTv|vV~EfIj]uNpn~FRfH7Lq2vb1!a9-978BaU@@=Iz9978BbU}#~AJq0!(@@=Iz8978BaU@@=Iz7~AJQ|}!978BbU}!JvkaK!AdUa21-U#`a+(g/vsRn~Ou!5RPj:rmu9WhOjXuvvNr}:RhAj^v(pyw8unRn[kPr}p|u7vwv]RiSBd;pppzq@qHQa?(b.!a.a`@.|xa(hFv;Wiyj5uuv-7Riw~Cw`fg2WlU978BbU|wOuNBJqG!(P~EfD~CRlQcZ#X,k)u3vWs@u2]ksg;wEx'f@q1_2Wg.j]uNpn~FRfqJv]!15x'h{qG!(@@=IzK~CRl^j6v(us5x4i,#T(2WmY?C2F{1>Kq<aj1!*jTqIsBv=Wld~Cw`fj2Wl[j`v0u*~>RlT=c>Z,k#u3vWs@u2]kq<c1Z+jTqIsBv=Wle~Cw`fn2Wl]dn1#c(a(b^a2!b/bAT(bj!aDa7bu,a_a{c0!2T0g:v>ReD2@G{42@G{5~DpM~<5rc=Bx6i>{RT#RnI@zCx]y]z:2Jv[!zr5Awyk]9]k]dD(Y+X#6Vz.g=wKtgwhaCwgmTWj2Lu,w%_+/[y-B;b^xeg3u3Rj-2@bX{*KrJ<!+'@Wg(g?QRlC@Jv`!%b[zIwsfII}8JQ_@w|kW|=Jv(%!AqcOuNBJvEzh!bYzjLs@wP#(0!oy@>RkdJwMZtc3Dtd@BcG#T'9bWxg2@2Fznd*#Y+;2x'c}w<zizixNgwa#Z'U+!/!a'!a+w~g~z6wcn{Rn}wcnzRn|5Rh%=]nJg5vuRmvNvdRlvcprJu}w*az*a#!%.a.'Bot9qT]kj@Wg'ay2Gzv@Jv`!%b[zEwsfHI}1;ck#Ux`<Cbbx_Lu+w!a&0*!wko*wwo,So,}6Juqxf!E}PigQuyRm`d3(`#8>Rn%:A5B;bZ~%KvhCa!a2!x>k7#Uxb@b{#xaRk7Jw0!)>wwhlShl}6>wwhmShm}6CJvB!.x'hhvj{!!5Bwkhhbaz}x'hivjz~!5Bwkhibaz|xEhTrNu,v-vpD!a%&/)a3a.,%Ro2t[CE{)@3re9b]{%wjo09:rgc:Z&Ro6=<riifuaw&RmoKrNA!%(Ro4>Ro89;Ri`dSaL'UYzxZb)7Rka3xRhT&!,!#^1U}vbaz{>>@=be}yC@:D5bazzKu+A&!}{?ba}y>>@=be}wxBh[t`u~vJvr!%a!a()a,a0a4RoC=]o;Ju(!%RoGRhdwjh`=]oAg>w#Ro?g5vuRo=NvdRl|Ku]C.!&;RoEJvB!%RoORoMBx'h[v+_?w~h`}~5?w~hd~!xKh]oiptu-utv.vp!#%&a30a@a'a+(a/aOp(o~p!RoDJu(!%RoHRhewjha=]oBNvdRl}g>w#Ro@g5vuRo>c[#X']o<CauRoRAd-#Y':RkpauRoQKu]C.!&;RoFJvB!%RoNRoPBx'h]v+_?w~ha}t5?w~he}ue!/UbhYacXaW^Tc&a;b:a-c/#b&aja1(!cL+!bKbt!bmcRc9aIc?8[yW3Dtt94Rg`Jv}!&SiRMzBhEebShEMNuPRe>x7gL#TzuwjirRipc<Z&>on;>z=h-MSh.Mwqczx'a7vj&!>Re4@=ResJt__NuPRi*NuPRi)j]uNr|~FRfzKrJ>_+@Wfy@Wf]2WocKrJ<!+'@Wg%g/QRl@@Jv`!&awRl<wsfFIzgLu(w*!.*&ShBMwvhIRhI9;RhNx1hK'!#Sn]Mx1hK~0!#:2<H~7cNu+w7D*'1ZtW>Rn1~?rOc:Z&Rn2=<rQ<7wjh&=BSnLMc]#X(6Vz)w[b=a!U#9wzgMc3#&(RgMRitRis<x,gKt`ax!&+SioM=BSilMc3#&(RgKRinRimKurB,!&SiQMzBhDebShDM6BJQ!(P~Efx978B2@@=I}WLrJw!!,a*&@G}O@9wkibRid@@x'fKwC!&SlDMSfLMjUv~Q~EfKKv3@a+!(hFv-]mpx/hYZ(C5RiWz<o/MwkhY?So/M@x,gbvfB*&!SgEM:SoeeehFu3:Rgbda(,^TZa)X/7Sg[eb:2RgI~BrMC@wgkc:wwkcRerx3h(uUvK!&*,SnOM4Sh*MArRg;wHRh(x=h;rJvPwI!a4',a'0@Wg&=BSh/Mg>w=Rh=g3w*wwgGRgGcW(X#;Sg}M2Gzk@Jv`!&awRl=wsfGIz`dKZ*T'Y-:RhR7RhQg5u-p`j6v(us5d,#Y+~Awkia?RicOuNBwkibba}Ld6p~tyu_vbAa'a+!a/'a3aEa8a!>Sh,ebJv{!&Sh@ebSaReb9;SgwebNuPRi(NvdRl)NuPRi'hHu^<Rm^Jvv_@Wl(g;u1Si/ebKu'B&!*Sh?eb@Wl'z@aPeb95Si.ebcpputyvjB)!,&a+0a%ShAMWeK@G}C@WfJ9;RhMwvhH9w{ia}ix,hJvRA1(!zAn[MRhHx1hJ~*!#hFv(BSn[MBJQ!(@@=I~'978B2@@=I}2db.Ua<'X}+T#a0XaG2G}E;wkg|wuh!Rh!x,hZu,@)!&So0MVy)C5RiXACJvB!&5RiY5RiZg8w)cG}*T#2@bU}=KsA>(!a.3wkhZba~(x,h^u(A!&(SoCMRhb5Bz=h[eb?w~hb~6x,h_u(A!&(SoDMRhc5Bz=h]eb?w~hc~6e)aA1T#T,^^^c-bMb&blcPaP(a/!0!bA=b5c@a(!bfbrc#2afwmhARnjwchORnp2Wlf3DtsNvdRl-2@wpa<]m0bx(#:awRk2@Jw3!%RfhwpfgRlnKQB%!(G{V@G|'NuuRl6d='T+Y#VyUg<v~Rl~==G|<Jv+'!aYShC}6@B<5?ba~8@Jw3'!g2QRljhLrpWlOd+#Y'g.w'rIg>w*wgj@g-u0Rj@Lu+wT&)ZtUauq]~GrGci&U#F|39:rELrNvj!.%*RhCwunfw~nf~:9;Ri]>wtnhg;wHRnhx3hDs@v~!/+'@Wfr@9RkSNu&Rlo=@<5GzoKs0@_+@Wl+@awRkmJuh!-3d(}pY#qWJvj!%Rm(:Jw3!%Rm,Rm*de&!1U-U#`)Re;@G|.@9Ri82@wjfvRlq=@<5GzpLvOvr!).&2RlF8Rf`C=x!eE{.Jw3_g2QRlkhLrpWlPde(!#U{s,UXa*Ta'[y'g:v>ReS;x0PZ&RnlRnn~HrKJw1}f!=x!eB|2w]aP(#Xa&a*Ta.Ua2a7=]iOd'#Y&Ro&WnWg;u.RiDg6vjRiBNvdRlzhNvj]nYJuW_2Wm3x)kFze{9d])!a.!,Y01!#&aC!a3RndC=ox~BrC@2b^{pg,rlse7x'ksuq!%Rm.E{xidw(wBRmGx9o+)X#wwo-So-}69:Rl4@xSf@a#XZ'X)X,Ta(/ARl8b[xc>RfY:RlI:RfQwlg.ARl:9;Rlwdn'#^XafaQa1X1TaHTa)@b[{zcZ#X'7RkwWg@Ou4ARn&x)kG#{,g7u/RkGdH'U#Y*Vz'Wm&CARm|bx#(A]gUbUzJj9Q~=d,#Y(56H}l978H{U7d,0#U*2>ABb_xZ978BbU{e~AJQ{g!978BbU{hxMh?ad{oUYZ.x1h?{l!#:2<H{mx3n[t{vl!,&a%3Ro(z=iS}6ARnr=Bwsn^wvn`Rnbd`*T}B0!#^X'BG{c9b]{a>>@=be}F?JvS!&BG{d7BG}(Bde#`a1X,Ya@!a'P~=wxf@2bZ}I56B2@@=aybb}08@55B9;5bb}<j3vLv;<Jw3&!>Rfg=ayb^}&OuNBKuLA!)a!P~=x#fD{f2@>==<bbzl?C972@@=Ix^d6rSu,v7w*C(0a)a6#B+a%!sQ[y?3Dt%3[xn~<5rLOu!5p@Ku+D#'!t7~GrP~?rNKvlaya7'!h+v-5qMg=t|cd,U#5AAaa5Abb{S@52B5@a[@52B5Gx[iXueu;d<#`a(!/549C;ag>23ExY5@Dah89b^~689Jv)!~2b[~1Lv'w(%*!a#bX|aPrmawRe]keu7uhv-q6rxu,q`xTo]/a5aU!bNaDXbi!b-!ao!b<bwA!#5@B932:aV2G|:d-)Y#hJrL>RhG<7@C5<H|_=Cau:5aj5@B932:bJ|ng>vIbs)#?C2F|9jPv0w.vISh-MKvUaz(.!9ABbb|[5;5<H|Eg>unwfh;9:4E|YjQsBt|vjx'hYq3!(?C2F|J:2<BaY?C2F|GOu!5x,g|p{ah!-(?C2F|c9:4E|OjXuvvNr}:Rh&i[w*t|cd+U#jJvsu)vsSn~Mkfrmu9p}u7vwv]So!McW#Xa!ax5@A5aY:5;5<H|>kJv~vYrquJu3x4ib#T)2@SmZM?C2F|Bj:rmu9@xPhI(a*a#U#`a3-5Abb|L~@:RhK9:4E|0@52B5G|#C::aY?C2F|-:2<BaY?C2F|.5Jvk!a)javYrquJu3x4ia#T)2@SmYM?C2F|HAxPhH(!a#U#`a*-5Abb|4~@:RhJ9:4E|R@52B5G|F:2<BaY?C2F|Sc^#Xa2j=Qq5CJvB!-g<v{z;hhM?C2F|Zi[vrv{z;hiM?C2F|XKsA>!a)-g<v{z;h[eb?C2F|]i[vrv{z;h]eb?C2F|^iZu.vix,hZq3ah!.(?C2F|QOu!5ShXM:2<BaY?C2F|P", 13494, 2713, 49, 25, 61), E;
(function(e) {
	e[e.VALUE_LENGTH = 49152] = "VALUE_LENGTH", e[e.FLAG13 = 8192] = "FLAG13", e[e.BRANCH_LENGTH = 8064] = "BRANCH_LENGTH", e[e.JUMP_TABLE = 127] = "JUMP_TABLE", e[e.VALUE_MASK = 8191] = "VALUE_MASK";
})(E ||= {});
// node_modules/entities/dist/decode.js
var D;
(function(e) {
	e[e.AMP = 38] = "AMP", e[e.NUM = 35] = "NUM", e[e.SEMI = 59] = "SEMI", e[e.EQUALS = 61] = "EQUALS", e[e.ZERO = 48] = "ZERO", e[e.NINE = 57] = "NINE", e[e.LOWER_A = 97] = "LOWER_A", e[e.LOWER_X = 120] = "LOWER_X";
})(D ||= {});
var Ee = 32, De = 21, Oe = 2097151, ke = 2047, Ae = 0;
function je(e) {
	let t = e >>> De;
	return t === ke ? Ae : t;
}
function Me(e) {
	return e - D.ZERO >>> 0 <= 9;
}
function Ne(e) {
	return (e | Ee) - D.LOWER_A >>> 0 <= 5;
}
function Pe(e) {
	return (e | Ee) - D.LOWER_A >>> 0 <= 25;
}
function Fe(e) {
	return e === D.EQUALS || Pe(e) || Me(e);
}
var Ie;
(function(e) {
	e[e.EntityStart = 0] = "EntityStart", e[e.NumericStart = 1] = "NumericStart", e[e.NumericDecimal = 2] = "NumericDecimal", e[e.NumericHex = 3] = "NumericHex", e[e.NamedEntity = 4] = "NamedEntity";
})(Ie ||= {});
var Le;
(function(e) {
	e[e.Legacy = 0] = "Legacy", e[e.Strict = 1] = "Strict", e[e.Attribute = 2] = "Attribute";
})(Le ||= {});
function Re(e, t, n, r) {
	let i = (t & E.BRANCH_LENGTH) >> 7, a = t & E.JUMP_TABLE;
	if (a) {
		if (i === 0) return r === a ? n : -1;
		let t = r - a;
		if (t >>> 0 >= i) return -1;
		let o = e[n + t];
		return o === 0 ? -1 : n + i + o - 1 & 65535;
	}
	if (i === 0) return -1;
	let o = i + 1 >> 1, s = n + o + i;
	for (let t = 0; t < i; t++) {
		let i = e[n + (t >> 1)] >> ((t & 1) << 3) & 255;
		if (i === r) return s + e[n + o + t] & 65535;
		if (i > r) return -1;
	}
	return -1;
}
function ze(e, t, n) {
	return n === 1 ? String.fromCharCode(e[t] & E.VALUE_MASK) : n === 2 ? String.fromCharCode(e[t + 1]) : String.fromCharCode(e[t + 1], e[t + 2]);
}
function Be(e, t, n) {
	let r = t + 1, i = 0, a = r;
	if (r < n && (e.charCodeAt(r) | Ee) === D.LOWER_X) for (r += 1, a = r; r < n;) {
		let t = e.charCodeAt(r);
		if (Me(t)) i = i * 16 + (t - D.ZERO);
		else if (Ne(t)) i = i * 16 + ((t | Ee) - D.LOWER_A + 10);
		else break;
		r += 1;
	}
	else for (; r < n;) {
		let t = e.charCodeAt(r) - D.ZERO;
		if (t >>> 0 > 9) break;
		i = i * 10 + t, r += 1;
	}
	if (r === a) return 0;
	r < n && e.charCodeAt(r) === D.SEMI && (r += 1), i > 1114111 && (i = 1114112);
	let o = r - t;
	return o >= ke && (Ae = o, o = ke), o << De | i;
}
function Ve(e, t, n) {
	let r = Te, i = e.indexOf("&");
	if (i < 0) return e;
	let a = e.length, o = 0, s = "", c = r[0], l = c & E.JUMP_TABLE, u = (c & E.BRANCH_LENGTH) >> 7;
	do {
		let c = i + 1, d = e.charCodeAt(c), f, p;
		if (d === D.NUM) {
			let n = Be(e, c, a);
			f = je(n), t && f > 0 && e.charCodeAt(c + f - 1) !== D.SEMI && (f = 0), p = f === 0 ? "" : Ce(n & Oe);
		} else if (Pe(d)) {
			f = 0, p = "";
			let n = d - l, i;
			if (n >>> 0 < u) {
				let e = r[1 + n];
				i = e === 0 ? -1 : u + e & 65535;
			} else i = -1;
			let o = 0, s = 0, m = i < 0 ? 0 : r[i], h = c + 1;
			trie: for (; h < a;) {
				for (; (m & (E.VALUE_LENGTH | E.FLAG13)) === 0 && (m & E.JUMP_TABLE) !== 0;) {
					let t = m & E.JUMP_TABLE, n = (m & E.BRANCH_LENGTH) >> 7;
					if (n === 0) {
						if (e.charCodeAt(h) !== t) break trie;
						i += 1;
					} else {
						let a = e.charCodeAt(h) - t;
						if (a >>> 0 >= n) break trie;
						let o = r[i + 1 + a];
						if (o === 0) break trie;
						i = i + n + o & 65535;
					}
					if (m = r[i], h += 1, h >= a) break trie;
				}
				if ((m & (E.VALUE_LENGTH | E.FLAG13)) === E.FLAG13) {
					let t = (m & E.BRANCH_LENGTH) >> 7;
					if (e.charCodeAt(h) !== (m & E.JUMP_TABLE)) break;
					h += 1;
					let n = t - 1, a = i + 1, o = 0;
					for (; o + 1 < n; o += 2) {
						let t = r[a];
						if (e.charCodeAt(h) !== (t & 255) || (h += 1, e.charCodeAt(h) !== (t >> 8 & 255))) break trie;
						h += 1, a += 1;
					}
					if (o < n) {
						if (e.charCodeAt(h) !== (r[a] & 255)) break;
						h += 1;
					}
					i += 1 + (t >> 1), m = r[i];
					continue;
				}
				let n = m >>> 14, l = e.charCodeAt(h);
				if (n !== 0) {
					if (l === D.SEMI) {
						f = h - c + 1, p = n === 1 ? String.fromCharCode(m & E.VALUE_MASK) : ze(r, i, n);
						break;
					}
					if (!t && (m & E.FLAG13) === 0 && (f = h - c, o = i, s = n), n === 1) break;
				}
				let u = Re(r, m, i + (n || 1), l);
				if (u < 0) break;
				i = u, m = r[i], h += 1;
			}
			if (p === "") {
				let e = m >>> 14;
				e !== 0 && !t && (m & E.FLAG13) === 0 && (f = h - c, o = i, s = e), f > 0 && (p = ze(r, o, s));
			}
		} else f = 0, p = "";
		f === 0 || n && d !== D.NUM && e.charCodeAt(c + f - 1) !== D.SEMI && c + f < a && Fe(e.charCodeAt(c + f)) ? i = c : (o < i && (s += e.slice(o, i)), s += p, i = o = c + f), e.charCodeAt(i) !== D.AMP && (i = e.indexOf("&", i));
	} while (i >= 0);
	return s + e.slice(o);
}
function He(e) {
	return Ve(e, !0, !1);
}
// node_modules/linkify-it/build/index.mjs
var Ue = class {
	src_Any = me.source;
	src_Cc = he.source;
	src_Z = ye.source;
	src_P = _e.source;
	src_ZPCc = [
		this.src_Z,
		this.src_P,
		this.src_Cc
	].join("|");
	src_ZCc = [this.src_Z, this.src_Cc].join("|");
	cache = {};
	opts = {
		maxLength: 1e4,
		urlAuth: !1,
		schema_names: []
	};
	constructor(e = {}) {
		this.opts = {
			...this.opts,
			...e
		};
	}
	set(e = {}) {
		return this.opts = {
			...this.opts,
			...e
		}, this.cache = {}, this;
	}
	escapeRE(e) {
		return e.replace(/[.?*+^$[\]\\(){}|-]/g, "\\$&");
	}
	nestedPairRE(e, t, n = 4) {
		let r = this.escapeRE(e), i = this.escapeRE(t), a = `(?:(?!${this.src_ZCc}|${r}|${i}).)`, o = `${r}${a}{0,1000}${i}`;
		for (let e = 2; e <= n; e++) o = `${r}(?:${a}|${o}){0,1000}${i}`;
		return o;
	}
	get_text_separators() {
		return this.cache.text_separators ??= /[><\uff5c]/;
	}
	get_pseudo_letter() {
		return this.cache.src_pseudo_letter ??= RegExp(`(?:(?!${this.get_text_separators().source}|${this.src_ZPCc})${this.src_Any})`);
	}
	get_ipv4_addr() {
		return this.cache.src_ip4 ??= /* @__PURE__ */ RegExp("(?:(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]|[0-9])[.]){3}(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]|[0-9])");
	}
	get_ipv6_addr() {
		let e = "[0-9A-Fa-f]{1,4}", t = `(?:(?:${e}:${e})|${this.get_ipv4_addr().source})`;
		return this.cache.src_ip6_addr ??= RegExp(`(?:(?:${e}:){6}${t}|::(?:${e}:){5}${t}|(?:${e})?::(?:${e}:){4}${t}|(?:(?:${e}:){0,1}${e})?::(?:${e}:){3}${t}|(?:(?:${e}:){0,2}${e})?::(?:${e}:){2}${t}|(?:(?:${e}:){0,3}${e})?::${e}:${t}|(?:(?:${e}:){0,4}${e})?::${t}|(?:(?:${e}:){0,5}${e})?::${e}|(?:(?:${e}:){0,6}${e})?::)`);
	}
	get_ipv6_url_host() {
		return this.cache.src_ip6_host ??= RegExp(`\\[${this.get_ipv6_addr().source}\\]`);
	}
	get_ipv6_mail_host() {
		return this.cache.src_ipv6_mail_host ??= RegExp(`\\[IPv6:${this.get_ipv6_addr().source}\\]`);
	}
	get_auth() {
		return this.cache.src_auth ??= RegExp(`(?:(?:(?!${this.src_ZCc}|[@/\\[\\]()]).){1,50}@)?`);
	}
	get_port() {
		return this.cache.src_port ??= /* @__PURE__ */ RegExp("(?::(?:6(?:[0-4]\\d{3}|5(?:[0-4]\\d{2}|5(?:[0-2]\\d|3[0-5])))|[1-5]?\\d{1,4}))?");
	}
	get_host_terminator() {
		return this.cache.src_host_terminator ??= RegExp(`(?=$|${this.get_text_separators().source}|${this.src_ZPCc})(?!${this.opts["---"] ? "-(?!--)|" : "-|"}_|:\\d|\\.-|\\.(?!$|${this.src_ZPCc}))`);
	}
	get_path_terminator() {
		return this.cache.src_path_terminator ??= RegExp(`${this.src_ZPCc}|${this.get_text_separators().source}`);
	}
	get_path() {
		return this.cache.src_path ??= RegExp(`(?:[/?#](?:${this.nestedPairRE("[", "]")}|${this.nestedPairRE("(", ")")}|${this.nestedPairRE("{", "}")}|\\"(?:(?!${this.src_ZCc}|["]).){1,100}\\"|\\'(?:(?!${this.src_ZCc}|[']).){1,100}\\'|\\'(?=${this.get_pseudo_letter().source}|[-])|\\.{2,20}[:]?[a-zA-Z0-9%/&]|\\.(?!${this.src_ZCc}|[.]|$)|` + (this.opts["---"] ? "\\-(?!--(?:[^-]|$))(?:-{0,19})|" : "\\-{1,20}|") + `,(?!${this.src_ZCc}|$)|;(?!${this.src_ZCc}|$)|\\!{1,20}(?!${this.src_ZCc}|[!]|$)|\\?(?!${this.src_ZCc}|[?]|$)|` + this.get_path_extra().source + `[\\\\/:%@#&=_~*]|(?!${this.get_path_terminator().source}).){1,${this.opts.maxLength}}|\\/)?`);
	}
	get_mail_name() {
		return this.cache.src_mail_name ??= /* @__PURE__ */ RegExp("[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9](?:[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9]|[.](?=[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9])){0,63}");
	}
	get_xn() {
		return this.cache.src_xn ??= /* @__PURE__ */ RegExp("xn--[a-z0-9\\-]{1,59}");
	}
	get_tld() {
		if (this.cache.tld) return this.cache.tld;
		let e = [...new Set(this.opts.tlds || [])].sort().reverse().join("|");
		return this.cache.tld = RegExp(`${e || "$#none#$"}|${this.get_xn().source}`), this.cache.tld;
	}
	get_domain_root() {
		return this.cache.src_domain_root ??= RegExp("(?:" + this.get_xn().source + `|${this.get_pseudo_letter().source}{1,63})`);
	}
	get_domain() {
		return this.cache.src_domain ??= RegExp("(?:" + this.get_xn().source + `|(?:${this.get_pseudo_letter().source})|(?:${this.get_pseudo_letter().source}(?:-|${this.get_pseudo_letter().source}){0,61}${this.get_pseudo_letter().source}))`);
	}
	get_url_host_port() {
		return this.cache.url_host_port ??= RegExp("(?:" + this.get_ipv6_url_host().source + `|(?:(?:(?:${this.get_domain().source})\\.){0,10}${this.get_domain().source}))` + this.get_port().source + this.get_host_terminator().source);
	}
	get_fuzzy_url_host_port() {
		return this.cache.fuzzy_url_host_port ??= RegExp("(?:" + (this.opts.fuzzyIP ? this.get_ipv4_addr().source + "|" : "") + `(?:(?:(?:${this.get_domain().source})\\.){1,10}(?:${this.get_tld().source})))` + this.get_host_terminator().source);
	}
	get_mail_host() {
		return this.cache.src_mail_host ??= RegExp("(?:" + this.get_ipv6_mail_host().source + `|(?:(?:(?:${this.get_domain().source})\\.){0,4}${this.get_domain().source}))` + this.get_host_terminator().source);
	}
	get_fuzzy_mail_host() {
		return this.cache.src_fuzzy_mail_host ??= RegExp("(?:" + this.get_ipv6_mail_host().source + `|(?:(?:(?:${this.get_domain().source})[.]){1,4}${this.get_domain_root().source}))` + this.get_host_terminator().source);
	}
	get_path_extra() {
		return this.cache.src_path_extra ??= /* @__PURE__ */ RegExp("");
	}
	get_fuzzy_mail_host_search() {
		return this.cache.mail_fuzzy_host_search ??= RegExp(`@${this.get_fuzzy_mail_host().source}`, "ig");
	}
	get_fuzzy_link_search() {
		return this.cache.link_fuzzy_search ??= RegExp(`(^|(?![.:/\\-_@])(?:[$+<=>^\`|\uff5c]|${this.src_ZPCc}))(?:(?![$+<=>^\`|\uff5c])${this.get_fuzzy_url_host_port().source}${this.get_path().source})`, "ig");
	}
	get_http_validator() {
		return this.cache.http_validator ??= RegExp("\\/\\/" + (this.opts.urlAuth ? this.get_auth().source : "") + this.get_url_host_port().source + this.get_path().source, "iy");
	}
	get_relative_proto_validator() {
		return this.cache.relative_proto_validator ??= RegExp((this.opts.urlAuth ? this.get_auth().source : "") + `(?:localhost|${this.get_ipv6_url_host().source}|(?:(?:${this.get_domain().source})[.]){1,10}${this.get_domain_root().source})` + this.get_port().source + this.get_host_terminator().source + this.get_path().source, "iy");
	}
	get_mail_name_validator() {
		return this.cache.mail_name_validator ??= RegExp(`(?:^|${this.get_text_separators().source}|"|\\(|${this.src_ZCc})(${this.get_mail_name().source})$`);
	}
	get_mailto_validator() {
		return this.cache.mailto_validator ??= RegExp(`${this.get_mail_name().source}@${this.get_mail_host().source}`, "iy");
	}
	get_schema_names() {
		return this.cache.schema_names ??= new RegExp((this.opts.schema_names || []).map((e) => this.escapeRE(e)).join("|"));
	}
	get_schema_search() {
		return this.cache.schema_search ??= RegExp(`(^|(?!_)(?:[><\uff5c]|${this.src_ZPCc}))(${this.get_schema_names().source})`, "ig");
	}
	get_schema_at_start() {
		return this.cache.schema_at_start ??= RegExp(`^${this.get_schema_search().source}`, "i");
	}
}, We = {
	validate: (e, t, n) => {
		let r = n.re.get_http_validator();
		r.lastIndex = t;
		let i = r.exec(e);
		return i ? i[0].length : 0;
	},
	normalize: (e, t) => t.normalize(e)
}, Ge = {
	"http:": We,
	"https:": We,
	"ftp:": We,
	"//": {
		validate: function(e, t, n) {
			let r = n.re.get_relative_proto_validator();
			r.lastIndex = t;
			let i = r.exec(e);
			return i ? t >= 3 && e[t - 3] === ":" || t >= 3 && e[t - 3] === "/" ? 0 : i[0].length : 0;
		},
		normalize: (e, t) => t.normalize(e)
	},
	"mailto:": {
		validate: function(e, t, n) {
			let r = n.re.get_mailto_validator();
			r.lastIndex = t;
			let i = r.exec(e);
			return i ? i[0].length : 0;
		},
		normalize: (e, t) => t.normalize(e)
	}
}, Ke = "a:cdefgilmnoqrstuwxz|b:abdefghijmnorstvwyz|c:acdfghiklmnoruvwxyz|d:ejkmoz|e:cegrstu|f:ijkmor|g:abdefghilmnpqrstuwy|h:kmnrtu|i:delmnoqrst|j:emop|k:eghimnprwyz|l:abcikrstuvy|m:acdeghklmnopqrstuvwxyz|n:acefgilopruz|o:m|p:aefghklmnrstwy|q:a|r:eosuw|s:abcdeghijklmnortuvxyz|t:cdfghjklmnortvwz|u:agksyz|v:aceginu|w:fs|y:et|z:amw", qe = "biz|com|edu|gov|net|org|pro|web|xxx|aero|asia|coop|info|museum|name|shop|рф";
function Je() {
	let e = qe.split("|");
	return Ke.split("|").forEach((t) => {
		let n = t.indexOf(":"), r = t.slice(0, n);
		for (let i of t.slice(n + 1)) e.push(r + i);
	}), e;
}
var Ye = {
	fuzzyLink: !1,
	fuzzyEmail: !0,
	fuzzyIP: !1,
	"---": !1,
	tlds: Je(),
	urlAuth: !1,
	maxLength: 1e4
}, Xe = class {
	schema;
	index;
	lastIndex;
	raw;
	text;
	url;
	constructor(e, t, n, r) {
		let i = e.slice(n, r);
		this.schema = t.toLowerCase(), this.index = n, this.lastIndex = r, this.raw = i, this.text = i, this.url = i;
	}
}, Ze = class {
	__opts__;
	__schemas__;
	re;
	constructor(e = {}) {
		let { rebuilder: t, ...n } = e;
		this.__opts__ = {
			...Ye,
			...n
		}, this.__schemas__ = { ...Ge }, this.re = t || new Ue(), this.re.set({
			...this.__opts__,
			schema_names: Object.keys(this.__schemas__)
		});
	}
	add(e, t = null) {
		if (!t) delete this.__schemas__[e];
		else {
			let n = {
				normalize: (e, t) => t.normalize(e),
				...t
			};
			this.__schemas__[e] = n;
		}
		return this.re.set({
			...this.__opts__,
			schema_names: Object.keys(this.__schemas__)
		}), this;
	}
	set(e = {}) {
		return this.__opts__ = {
			...this.__opts__,
			...e
		}, this.re.set({
			...this.__opts__,
			schema_names: Object.keys(this.__schemas__)
		}), this;
	}
	test(e) {
		if (!e.length) return !1;
		let t, n;
		for (n = this.re.get_schema_search(), n.lastIndex = 0; (t = n.exec(e)) !== null;) if (this.testSchemaAt(e, t[2], n.lastIndex)) return !0;
		if (this.__opts__.fuzzyLink && this.__schemas__["http:"] && (n = this.re.get_fuzzy_link_search(), n.lastIndex = 0, n.exec(e) !== null)) return !0;
		if (this.__opts__.fuzzyEmail && this.__schemas__["mailto:"] && e.indexOf("@") >= 0) {
			let n = this.re.get_fuzzy_mail_host_search(), r = this.re.get_mail_name_validator();
			for (n.lastIndex = 0; (t = n.exec(e)) !== null;) {
				let n = e.slice(Math.max(0, t.index - 65), t.index);
				if (r.test(n)) return !0;
			}
		}
		return !1;
	}
	testSchemaAt(e, t, n) {
		return this.__schemas__[t.toLowerCase()] ? this.__schemas__[t.toLowerCase()].validate(e.slice(0, n + this.__opts__.maxLength), n, this) : 0;
	}
	match(e) {
		let t = [], n = this.re.get_schema_search(), r, i, a, o, s, c, l = !1, u = !1, d = !1, f = 0;
		if (!e.length) return null;
		for (n.lastIndex = 0, this.__opts__.fuzzyLink && this.__schemas__["http:"] && (r = this.re.get_fuzzy_link_search(), r.lastIndex = 0), this.__opts__.fuzzyEmail && this.__schemas__["mailto:"] && (i = this.re.get_fuzzy_mail_host_search(), i.lastIndex = 0, a = this.re.get_mail_name_validator());;) {
			let p = Math.max(f - 1, 0);
			if (i && a && !d && (!s || s.index < f)) for (i.lastIndex < p && (i.lastIndex = p);;) {
				let t = i.exec(e);
				if (!t) {
					d = !0, s = void 0;
					break;
				}
				let n = a.exec(e.slice(Math.max(0, t.index - 65), t.index));
				if (n) {
					if (s = {
						schema: "mailto:",
						index: t.index - n[1].length,
						lastIndex: t.index + t[0].length
					}, s.index >= f) break;
					i.lastIndex < p && (i.lastIndex = p);
				}
			}
			if (r && !u && (!o || o.index < f)) for (r.lastIndex < p && (r.lastIndex = p);;) {
				let t = r.exec(e);
				if (!t) {
					u = !0, o = void 0;
					break;
				}
				if (o = {
					schema: "",
					index: t.index + t[1].length,
					lastIndex: t.index + t[0].length
				}, o.index >= f) break;
				r.lastIndex < p && (r.lastIndex = p);
			}
			let m = s;
			(!m || o && (o.index < m.index || o.index === m.index && o.lastIndex > m.lastIndex)) && (m = o);
			let h;
			if (!l) for (;;) {
				if (!c) {
					n.lastIndex < p && (n.lastIndex = p);
					let t = n.exec(e);
					if (!t) {
						l = !0;
						break;
					}
					c = {
						schema: t[2],
						index: t.index + t[1].length,
						lastIndex: t.index + t[0].length
					};
				}
				if (c.index < f) {
					c = void 0;
					continue;
				}
				if (m && c.index > m.index) break;
				let t = c;
				c = void 0;
				let r = this.testSchemaAt(e, t.schema, t.lastIndex);
				if (r) {
					h = {
						schema: t.schema,
						index: t.index,
						lastIndex: t.lastIndex + r
					};
					break;
				}
			}
			let g = h;
			if ((!g || s && (s.index < g.index || s.index === g.index && s.lastIndex > g.lastIndex)) && (g = s), (!g || o && (o.index < g.index || o.index === g.index && o.lastIndex > g.lastIndex)) && (g = o), !g) break;
			g === s ? s = void 0 : g === o && (o = void 0);
			let _ = new Xe(e, g.schema, g.index, g.lastIndex);
			_.schema ? this.__schemas__[_.schema].normalize(_, this) : this.normalize(_), t.push(_), f = g.lastIndex;
		}
		return t.length ? t : null;
	}
	matchAtStart(e) {
		if (!e.length) return null;
		let t = this.re.get_schema_at_start().exec(e);
		if (!t) return null;
		let n = this.testSchemaAt(e, t[2], t[0].length);
		if (!n) return null;
		let r = new Xe(e, t[2], t.index + t[1].length, t.index + t[0].length + n);
		return this.__schemas__[r.schema].normalize(r, this), r;
	}
	tlds(e, t = !1) {
		return e = Array.isArray(e) ? e : [e], t ? this.__opts__.tlds = this.__opts__.tlds.concat(e) : this.__opts__.tlds = e, this.re.set({
			...this.__opts__,
			schema_names: Object.keys(this.__schemas__)
		}), this;
	}
	normalize(e) {
		e.schema || (e.url = `http://${e.url}`), e.schema === "mailto:" && !/^mailto:/i.test(e.url) && (e.url = `mailto:${e.url}`);
	}
}, O = 2147483647, k = 36, Qe = 1, $e = 26, et = 38, tt = 700, nt = 72, rt = 128, it = "-", at = /^xn--/, ot = /[^\0-\x7F]/, st = /[\x2E\u3002\uFF0E\uFF61]/g, ct = {
	overflow: "Overflow: input needs wider integers to process",
	"not-basic": "Illegal input >= 0x80 (not a basic code point)",
	"invalid-input": "Invalid input"
}, lt = 35, A = Math.floor, ut = String.fromCharCode;
function j(e) {
	throw RangeError(ct[e]);
}
function dt(e, t) {
	let n = [], r = e.length;
	for (; r--;) n[r] = t(e[r]);
	return n;
}
function ft(e, t) {
	let n = e.split("@"), r = "";
	n.length > 1 && (r = n[0] + "@", e = n[1]), e = e.replace(st, ".");
	let i = dt(e.split("."), t).join(".");
	return r + i;
}
function pt(e) {
	let t = [], n = 0, r = e.length;
	for (; n < r;) {
		let i = e.charCodeAt(n++);
		if (i >= 55296 && i <= 56319 && n < r) {
			let r = e.charCodeAt(n++);
			(r & 64512) == 56320 ? t.push(((i & 1023) << 10) + (r & 1023) + 65536) : (t.push(i), n--);
		} else t.push(i);
	}
	return t;
}
var mt = (e) => String.fromCodePoint(...e), ht = function(e) {
	return e >= 48 && e < 58 ? 26 + (e - 48) : e >= 65 && e < 91 ? e - 65 : e >= 97 && e < 123 ? e - 97 : k;
}, gt = function(e, t) {
	return e + 22 + 75 * (e < 26) - ((t != 0) << 5);
}, _t = function(e, t, n) {
	let r = 0;
	for (e = n ? A(e / tt) : e >> 1, e += A(e / t); e > 455; r += k) e = A(e / lt);
	return A(r + 36 * e / (e + et));
}, vt = function(e) {
	let t = [], n = e.length, r = 0, i = rt, a = nt, o = e.lastIndexOf(it);
	o < 0 && (o = 0);
	for (let n = 0; n < o; ++n) e.charCodeAt(n) >= 128 && j("not-basic"), t.push(e.charCodeAt(n));
	for (let s = o > 0 ? o + 1 : 0; s < n;) {
		let o = r;
		for (let t = 1, i = k;; i += k) {
			s >= n && j("invalid-input");
			let o = ht(e.charCodeAt(s++));
			o >= k && j("invalid-input"), o > A((O - r) / t) && j("overflow"), r += o * t;
			let c = i <= a ? Qe : i >= a + $e ? $e : i - a;
			if (o < c) break;
			let l = k - c;
			t > A(O / l) && j("overflow"), t *= l;
		}
		let c = t.length + 1;
		a = _t(r - o, c, o == 0), A(r / c) > O - i && j("overflow"), i += A(r / c), r %= c, t.splice(r++, 0, i);
	}
	return String.fromCodePoint(...t);
}, yt = function(e) {
	let t = [];
	e = pt(e);
	let n = e.length, r = rt, i = 0, a = nt;
	for (let n of e) n < 128 && t.push(ut(n));
	let o = t.length, s = o;
	for (o && t.push(it); s < n;) {
		let n = O;
		for (let t of e) t >= r && t < n && (n = t);
		let c = s + 1;
		n - r > A((O - i) / c) && j("overflow"), i += (n - r) * c, r = n;
		for (let n of e) if (n < r && ++i > O && j("overflow"), n === r) {
			let e = i;
			for (let n = k;; n += k) {
				let r = n <= a ? Qe : n >= a + $e ? $e : n - a;
				if (e < r) break;
				let i = e - r, o = k - r;
				t.push(ut(gt(r + i % o, 0))), e = A(i / o);
			}
			t.push(ut(gt(e, 0))), a = _t(i, c, s === o), i = 0, ++s;
		}
		++i, ++r;
	}
	return t.join("");
}, bt = {
	version: "2.3.1",
	ucs2: {
		decode: pt,
		encode: mt
	},
	decode: vt,
	encode: yt,
	toASCII: function(e) {
		return ft(e, function(e) {
			return ot.test(e) ? "xn--" + yt(e) : e;
		});
	},
	toUnicode: function(e) {
		return ft(e, function(e) {
			return at.test(e) ? vt(e.slice(4).toLowerCase()) : e;
		});
	}
}, xt = Object.defineProperty, St = (e, t) => {
	let n = {};
	for (var r in e) xt(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t || xt(n, Symbol.toStringTag, { value: "Module" }), n;
}, Ct = /* @__PURE__ */ St({
	arrayReplaceAt: () => Tt,
	asciiTrim: () => B,
	callable: () => wt,
	escapeHtml: () => P,
	escapeRE: () => Lt,
	fromCodePoint: () => M,
	isMdAsciiPunct: () => R,
	isPunctChar: () => Rt,
	isPunctCharCode: () => L,
	isSpace: () => F,
	isValidEntityCode: () => Et,
	isWhiteSpace: () => I,
	lib: () => Bt,
	normalizeReference: () => z,
	unescapeAll: () => N,
	unescapeMd: () => jt
});
function wt(e) {
	let t = function(...n) {
		return Reflect.construct(e, n, new.target && new.target !== t ? new.target : e);
	};
	return Object.defineProperty(t, "name", { value: e.name }), Object.setPrototypeOf(t, e), t.prototype = e.prototype, t;
}
function Tt(e, t, n) {
	return [].concat(e.slice(0, t), n, e.slice(t + 1));
}
function Et(e) {
	return !(e >= 55296 && e <= 57343 || e >= 64976 && e <= 65007 || (e & 65535) == 65535 || (e & 65535) == 65534 || e >= 0 && e <= 8 || e === 11 || e >= 14 && e <= 31 || e >= 127 && e <= 159 || e > 1114111);
}
function M(e) {
	if (e > 65535) {
		e -= 65536;
		let t = 55296 + (e >> 10), n = 56320 + (e & 1023);
		return String.fromCharCode(t, n);
	}
	return String.fromCharCode(e);
}
var Dt = /\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g, Ot = RegExp(`${Dt.source}|&([a-z#][a-z0-9]{1,31});`, "gi"), kt = /^#((?:x[a-f0-9]{1,8}|[0-9]{1,8}))$/i;
function At(e, t) {
	if (t.charCodeAt(0) === 35 && kt.test(t)) {
		let n = t[1].toLowerCase() === "x" ? parseInt(t.slice(2), 16) : parseInt(t.slice(1), 10);
		return Et(n) ? M(n) : e;
	}
	let n = He(e);
	return n === e ? e : n;
}
function jt(e) {
	return e.indexOf("\\") < 0 ? e : e.replace(Dt, "$1");
}
function N(e) {
	return e.indexOf("\\") < 0 && e.indexOf("&") < 0 ? e : e.replace(Ot, function(e, t, n) {
		return t || At(e, n);
	});
}
var Mt = /[&<>"]/, Nt = /[&<>"]/g, Pt = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;"
};
function Ft(e) {
	return Pt[e];
}
function P(e) {
	return Mt.test(e) ? e.replace(Nt, Ft) : e;
}
var It = /[.?*+^$[\]\\(){}|-]/g;
function Lt(e) {
	return e.replace(It, "\\$&");
}
function F(e) {
	switch (e) {
		case 9:
		case 32: return !0;
	}
	return !1;
}
function I(e) {
	if (e >= 8192 && e <= 8202) return !0;
	switch (e) {
		case 9:
		case 10:
		case 11:
		case 12:
		case 13:
		case 32:
		case 160:
		case 5760:
		case 8239:
		case 8287:
		case 12288: return !0;
	}
	return !1;
}
function Rt(e) {
	return _e.test(e) || ve.test(e);
}
function L(e) {
	return Rt(M(e));
}
function R(e) {
	switch (e) {
		case 33:
		case 34:
		case 35:
		case 36:
		case 37:
		case 38:
		case 39:
		case 40:
		case 41:
		case 42:
		case 43:
		case 44:
		case 45:
		case 46:
		case 47:
		case 58:
		case 59:
		case 60:
		case 61:
		case 62:
		case 63:
		case 64:
		case 91:
		case 92:
		case 93:
		case 94:
		case 95:
		case 96:
		case 123:
		case 124:
		case 125:
		case 126: return !0;
		default: return !1;
	}
}
function z(e) {
	return e = e.trim().replace(/\s+/g, " "), e.toLowerCase().toUpperCase();
}
function zt(e) {
	return e === 32 || e === 9 || e === 10 || e === 13;
}
function B(e) {
	let t = 0;
	for (; t < e.length && zt(e.charCodeAt(t)); t++);
	let n = e.length - 1;
	for (; n >= t && zt(e.charCodeAt(n)); n--);
	return e.slice(t, n + 1);
}
var Bt = {
	mdurl: fe,
	ucmicro: pe
};
function Vt(e, t, n) {
	let r, i, a, o, s = e.posMax, c = e.pos;
	for (e.pos = t + 1, r = 1; e.pos < s;) {
		if (a = e.src.charCodeAt(e.pos), a === 93 && (r--, r === 0)) {
			i = !0;
			break;
		}
		if (o = e.pos, e.md.inline.skipToken(e), a === 91) {
			if (o === e.pos - 1) r++;
			else if (n) return e.pos = c, -1;
		}
	}
	let l = -1;
	return i && (l = e.pos), e.pos = c, l;
}
function Ht(e, t, n) {
	let r, i = t, a = {
		ok: !1,
		pos: 0,
		str: ""
	};
	if (e.charCodeAt(i) === 60) {
		for (i++; i < n;) {
			if (r = e.charCodeAt(i), r === 10 || r === 60) return a;
			if (r === 62) return a.pos = i + 1, a.str = N(e.slice(t + 1, i)), a.ok = !0, a;
			r === 92 && i + 1 < n ? i += 2 : i++;
		}
		return a;
	}
	let o = 0;
	for (; i < n && (r = e.charCodeAt(i), !(r === 32 || r < 32 || r === 127));) if (r === 92 && i + 1 < n) {
		if (e.charCodeAt(i + 1) === 32) {
			i++;
			continue;
		}
		i += 2;
	} else {
		if (r === 40 && (o++, o > 32)) return a;
		if (r === 41) {
			if (o === 0) break;
			o--;
		}
		i++;
	}
	return t === i || o !== 0 || (a.str = N(e.slice(t, i)), a.pos = i, a.ok = !0), a;
}
function Ut(e, t, n, r) {
	let i, a = t, o = {
		ok: !1,
		can_continue: !1,
		pos: 0,
		str: "",
		marker: 0
	};
	if (r) o.str = r.str, o.marker = r.marker;
	else {
		if (a >= n) return o;
		let r = e.charCodeAt(a);
		if (r !== 34 && r !== 39 && r !== 40) return o;
		t++, a++, r === 40 && (r = 41), o.marker = r;
	}
	for (; a < n;) {
		if (i = e.charCodeAt(a), i === o.marker) return o.pos = a + 1, o.str += N(e.slice(t, a)), o.ok = !0, o;
		if (i === 40 && o.marker === 41) return o;
		i === 92 && a + 1 < n && a++, a++;
	}
	return o.can_continue = !0, o.str += N(e.slice(t, a)), o;
}
var Wt = /* @__PURE__ */ St({
	parseLinkDestination: () => Ht,
	parseLinkLabel: () => Vt,
	parseLinkTitle: () => Ut
});
function V(e) {
	"@babel/helpers - typeof";
	return V = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, V(e);
}
function Gt(e, t) {
	if (V(e) != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (V(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function Kt(e) {
	var t = Gt(e, "string");
	return V(t) == "symbol" ? t : t + "";
}
function H(e, t, n) {
	return (t = Kt(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
var U = class {
	constructor(e, t, n) {
		H(this, "map", null), H(this, "level", 0), H(this, "children", null), H(this, "content", ""), H(this, "markup", ""), H(this, "info", ""), H(this, "block", !1), H(this, "hidden", !1), this.type = e, this.tag = t, this.attrs = null, this.nesting = n, this.meta = null;
	}
	attrIndex(e) {
		if (!this.attrs) return -1;
		let t = this.attrs;
		for (let n = 0, r = t.length; n < r; n++) if (t[n][0] === e) return n;
		return -1;
	}
	attrPush(e) {
		this.attrs ? this.attrs.push(e) : this.attrs = [e];
	}
	attrSet(e, t) {
		let n = this.attrIndex(e), r = [e, t];
		n < 0 ? this.attrPush(r) : this.attrs[n] = r;
	}
	attrGet(e) {
		let t = this.attrIndex(e), n = null;
		return t >= 0 && (n = this.attrs[t][1]), n;
	}
	attrJoin(e, t) {
		let n = this.attrIndex(e);
		n < 0 ? this.attrPush([e, t]) : this.attrs[n][1] = `${this.attrs[n][1]} ${t}`;
	}
}, W = class {
	constructor() {
		H(this, "__rules__", []), H(this, "__cache__", null);
	}
	__find__(e) {
		for (let t = 0; t < this.__rules__.length; t++) if (this.__rules__[t].name === e) return t;
		return -1;
	}
	__compile__() {
		let e = /* @__PURE__ */ new Set();
		this.__rules__.forEach((t) => {
			t.enabled && t.alt.forEach((t) => {
				t && e.add(t);
			});
		}), this.__cache__ = Object.create(null), this.__cache__[""] = [], this.__rules__.forEach((e) => {
			e.enabled && this.__cache__[""].push(e.fn);
		}), e.forEach((e) => {
			this.__cache__[e] = [], this.__rules__.forEach((t) => {
				t.enabled && t.alt.indexOf(e) >= 0 && this.__cache__[e].push(t.fn);
			});
		});
	}
	at(e, t, n = {}) {
		let r = this.__find__(e);
		if (r === -1) throw Error(`Parser rule not found: ${e}`);
		this.__rules__[r].fn = t, this.__rules__[r].alt = n.alt || [], this.__cache__ = null;
	}
	before(e, t, n, r = {}) {
		let i = this.__find__(e);
		if (i === -1) throw Error(`Parser rule not found: ${e}`);
		this.__rules__.splice(i, 0, {
			name: t,
			enabled: !0,
			fn: n,
			alt: r.alt || []
		}), this.__cache__ = null;
	}
	after(e, t, n, r = {}) {
		let i = this.__find__(e);
		if (i === -1) throw Error(`Parser rule not found: ${e}`);
		this.__rules__.splice(i + 1, 0, {
			name: t,
			enabled: !0,
			fn: n,
			alt: r.alt || []
		}), this.__cache__ = null;
	}
	push(e, t, n = {}) {
		this.__rules__.push({
			name: e,
			enabled: !0,
			fn: t,
			alt: n.alt || []
		}), this.__cache__ = null;
	}
	enable(e, t = !1) {
		Array.isArray(e) || (e = [e]);
		let n = [];
		return e.forEach((e) => {
			let r = this.__find__(e);
			if (r < 0) {
				if (t) return;
				throw Error(`Rules manager: invalid rule name ${e}`);
			}
			this.__rules__[r].enabled = !0, n.push(e);
		}), this.__cache__ = null, n;
	}
	enableOnly(e, t = !1) {
		Array.isArray(e) || (e = [e]), this.__rules__.forEach((e) => {
			e.enabled = !1;
		}), this.enable(e, t);
	}
	disable(e, t = !1) {
		Array.isArray(e) || (e = [e]);
		let n = [];
		return e.forEach((e) => {
			let r = this.__find__(e);
			if (r < 0) {
				if (t) return;
				throw Error(`Rules manager: invalid rule name ${e}`);
			}
			this.__rules__[r].enabled = !1, n.push(e);
		}), this.__cache__ = null, n;
	}
	getRules(e) {
		return this.__cache__ || this.__compile__(), this.__cache__[e] || [];
	}
}, G = {};
G.code_inline = function(e, t, n, r, i) {
	let a = e[t];
	return `<code${i.renderAttrs(a)}>${P(a.content)}</code>`;
}, G.code_block = function(e, t, n, r, i) {
	let a = e[t];
	return `<pre${i.renderAttrs(a)}><code>${P(e[t].content)}</code></pre>\n`;
}, G.fence = function(e, t, n, r, i) {
	let a = e[t], o = a.info ? N(a.info).trim() : "", s = "", c = "";
	if (o) {
		let e = o.split(/(\s+)/g);
		s = e[0], c = e.slice(2).join("");
	}
	let l;
	if (l = n.highlight && n.highlight(a.content, s, c) || P(a.content), l.indexOf("<pre") === 0) return l + "\n";
	if (o) {
		let e = a.attrIndex("class"), t = a.attrs ? a.attrs.slice() : [];
		e < 0 ? t.push(["class", `${n.langPrefix}${s}`]) : (t[e] = [t[e][0], t[e][1]], t[e][1] += ` ${n.langPrefix}${s}`);
		let r = { attrs: t };
		return `<pre><code${i.renderAttrs(r)}>${l}</code></pre>\n`;
	}
	return `<pre><code${i.renderAttrs(a)}>${l}</code></pre>\n`;
}, G.image = function(e, t, n, r, i) {
	let a = e[t];
	return a.attrs[a.attrIndex("alt")][1] = i.renderInlineAsText(a.children, n, r), i.renderToken(e, t, n);
}, G.hardbreak = function(e, t, n) {
	return n.xhtmlOut ? "<br />\n" : "<br>\n";
}, G.softbreak = function(e, t, n) {
	return n.breaks ? n.xhtmlOut ? "<br />\n" : "<br>\n" : "\n";
}, G.text = function(e, t) {
	return P(e[t].content);
}, G.html_block = function(e, t) {
	return e[t].content;
}, G.html_inline = function(e, t) {
	return e[t].content;
};
var qt = class {
	constructor() {
		H(this, "rules", Object.assign({}, G));
	}
	renderAttrs(e) {
		let t, n, r;
		if (!e.attrs) return "";
		for (r = "", t = 0, n = e.attrs.length; t < n; t++) r += ` ${P(e.attrs[t][0])}="${P(String(e.attrs[t][1]))}"`;
		return r;
	}
	renderToken(e, t, n) {
		let r = e[t], i = "";
		if (r.hidden) return "";
		let a = t - 1;
		for (; a >= 0 && e[a].hidden && e[a].nesting === 0;) a--;
		r.block && r.nesting !== -1 && a >= 0 && e[a].hidden && e[a].nesting === -1 && (i += "\n"), i += (r.nesting === -1 ? "</" : "<") + r.tag, i += this.renderAttrs(r), r.nesting === 0 && n.xhtmlOut && (i += " /");
		let o = !1;
		if (r.block && (o = !0, r.nesting === 1)) {
			let n = t + 1;
			for (; n < e.length && e[n].hidden && e[n].nesting === 0;) n++;
			if (n < e.length) {
				let t = e[n];
				(t.type === "inline" || t.hidden || t.nesting === -1 && t.tag === r.tag) && (o = !1);
			}
		}
		return i += o ? ">\n" : ">", i;
	}
	renderInline(e, t, n) {
		let r = "", i = this.rules;
		for (let a = 0, o = e.length; a < o; a++) {
			let o = e[a].type;
			i[o] === void 0 ? r += this.renderToken(e, a, t) : r += i[o](e, a, t, n, this);
		}
		return r;
	}
	renderInlineAsText(e, t, n) {
		let r = "";
		for (let i = 0, a = e.length; i < a; i++) switch (e[i].type) {
			case "text":
			case "code_inline":
				r += e[i].content;
				break;
			case "image":
				r += this.renderInlineAsText(e[i].children, t, n);
				break;
			case "html_inline":
			case "html_block":
				r += e[i].content;
				break;
			case "softbreak":
			case "hardbreak": r += "\n";
		}
		return r;
	}
	render(e, t, n) {
		let r = "", i = this.rules;
		for (let a = 0, o = e.length; a < o; a++) {
			let o = e[a].type;
			o === "inline" ? r += this.renderInline(e[a].children, t, n) : i[o] === void 0 ? r += this.renderToken(e, a, t) : r += i[o](e, a, t, n, this);
		}
		return r;
	}
}, Jt = class {
	constructor(e, t, n) {
		H(this, "tokens", []), H(this, "inlineMode", !1), H(this, "Token", U), this.src = e, this.env = n, this.md = t;
	}
}, Yt = /\r\n?/g, Xt = /\0/g;
function Zt(e) {
	let t;
	t = e.src.replace(Yt, "\n"), t = t.replace(Xt, "�"), e.src = t;
}
function Qt(e) {
	let t;
	e.inlineMode ? (t = new e.Token("inline", "", 0), t.content = e.src, t.map = [0, 1], t.children = [], e.tokens.push(t)) : e.md.block.parse(e.src, e.md, e.env, e.tokens);
}
function $t(e) {
	let t = e.tokens, n = 0;
	for (let e = 0; e < t.length; e++) t[e].type !== "reference_definition" && (e !== n && (t[n] = t[e]), n++);
	t.length !== n && (t.length = n);
}
function en(e) {
	let t = e.tokens;
	for (let n = 0, r = t.length; n < r; n++) {
		let r = t[n];
		r.type === "inline" && e.md.inline.parse(r.content, e.md, e.env, r.children);
	}
}
function tn(e) {
	return /^<a[>\s]/i.test(e);
}
function nn(e) {
	return /^<\/a\s*>/i.test(e);
}
function rn(e) {
	let t = e.tokens;
	if (e.md.options.linkify) for (let n = 0, r = t.length; n < r; n++) {
		if (t[n].type !== "inline" || !e.md.linkify.test(t[n].content)) continue;
		let r = t[n].children, i = [], a = 0;
		for (let t = r.length - 1; t >= 0; t--) {
			let n = r[t];
			if (n.type === "link_close") for (t--; r[t].level !== n.level && r[t].type !== "link_open";) t--;
			else if (n.type === "html_inline" && (tn(n.content) && a > 0 && a--, nn(n.content) && a++), !(a > 0) && n.type === "text" && e.md.linkify.test(n.content)) {
				let a = n.content, o = e.md.linkify.match(a), s = [], c = n.level, l = 0;
				o.length > 0 && o[0].index === 0 && t > 0 && r[t - 1].type === "text_special" && (o = o.slice(1));
				for (let t = 0; t < o.length; t++) {
					let n = o[t].url, r = e.md.normalizeLink(n);
					if (!e.md.validateLink(r)) continue;
					let i = o[t].text;
					i = o[t].schema ? o[t].schema === "mailto:" && !/^mailto:/i.test(i) ? e.md.normalizeLinkText(`mailto:${i}`).replace(/^mailto:/, "") : e.md.normalizeLinkText(i) : e.md.normalizeLinkText(`http://${i}`).replace(/^http:\/\//, "");
					let u = o[t].index;
					if (u > l) {
						let t = new e.Token("text", "", 0);
						t.content = a.slice(l, u), t.level = c, s.push(t);
					}
					let d = new e.Token("link_open", "a", 1);
					d.attrs = [["href", r]], d.level = c++, d.markup = "linkify", d.info = "auto", s.push(d);
					let f = new e.Token("text", "", 0);
					f.content = i, f.level = c, s.push(f);
					let p = new e.Token("link_close", "a", -1);
					p.level = --c, p.markup = "linkify", p.info = "auto", s.push(p), l = o[t].lastIndex;
				}
				if (l < a.length) {
					let t = new e.Token("text", "", 0);
					t.content = a.slice(l), t.level = c, s.push(t);
				}
				i.push({
					index: t,
					nodes: s
				});
			}
		}
		if (i.length > 0) {
			let e = r.length;
			for (let t of i) e += t.nodes.length - 1;
			let a = Array(e), o = 0, s = 0;
			i.reverse();
			for (let e = 0; e < r.length; e++) {
				let t = i[o];
				if (t?.index === e) {
					for (let e of t.nodes) a[s++] = e;
					o++;
				} else a[s++] = r[e];
			}
			t[n].children = a;
		}
	}
}
var an = /\+-|\.\.|\?\?\?\?|!!!!|,,|--/, on = /\((c|tm|r)\)/i, sn = /\((c|tm|r)\)/gi, cn = {
	c: "©",
	r: "®",
	tm: "™"
};
function ln(e, t) {
	return cn[t.toLowerCase()];
}
function un(e) {
	let t = 0;
	for (let n = e.length - 1; n >= 0; n--) {
		let r = e[n];
		r.type === "text" && !t && (r.content = r.content.replace(sn, ln)), r.type === "link_open" && r.info === "auto" && t--, r.type === "link_close" && r.info === "auto" && t++;
	}
}
function dn(e) {
	let t = 0;
	for (let n = e.length - 1; n >= 0; n--) {
		let r = e[n];
		r.type === "text" && !t && an.test(r.content) && (r.content = r.content.replace(/\+-/g, "±").replace(/\.{2,}/g, "…").replace(/([?!])…/g, "$1..").replace(/([?!]){4,}/g, "$1$1$1").replace(/,{2,}/g, ",").replace(/(^|[^-])---(?=[^-]|$)/gm, "$1—").replace(/(^|\s)--(?=\s|$)/gm, "$1–").replace(/(^|[^-\s])--(?=[^-\s]|$)/gm, "$1–")), r.type === "link_open" && r.info === "auto" && t--, r.type === "link_close" && r.info === "auto" && t++;
	}
}
function fn(e) {
	let t;
	if (e.md.options.typographer) for (t = e.tokens.length - 1; t >= 0; t--) e.tokens[t].type === "inline" && (on.test(e.tokens[t].content) && un(e.tokens[t].children), an.test(e.tokens[t].content) && dn(e.tokens[t].children));
}
var pn = /['"]/, mn = /['"]/g, hn = "’", gn = 1e3;
function _n(e, t, n) {
	for (; e.length > n;) {
		let n = e.pop();
		n.isSingleQuote ? t.single = n.prevSameQuoteIdx : t.double = n.prevSameQuoteIdx;
	}
}
function vn(e, t, n, r) {
	e[t] || (e[t] = []), e[t].push({
		pos: n,
		ch: r
	});
}
function yn(e, t) {
	let n = "", r = 0;
	t.sort((e, t) => e.pos - t.pos);
	for (let i = 0; i < t.length; i++) {
		let a = t[i];
		n += e.slice(r, a.pos) + a.ch, r = a.pos + 1;
	}
	return n + e.slice(r);
}
function bn(e, t) {
	let n, r = [], i = {
		single: -1,
		double: -1
	}, a = {};
	for (let o = 0; o < e.length; o++) {
		let s = e[o], c = e[o].level;
		for (n = r.length - 1; n >= 0 && !(r[n].level <= c); n--);
		if (_n(r, i, n + 1), s.type !== "text") continue;
		let l = s.content, u = 0, d = l.length;
		OUTER: for (; u < d;) {
			mn.lastIndex = u;
			let s = mn.exec(l);
			if (!s) break;
			let f = !0, p = !0;
			u = s.index + 1;
			let m = s[0] === "'", h = 32;
			if (s.index - 1 >= 0) h = l.charCodeAt(s.index - 1);
			else for (n = o - 1; n >= 0 && e[n].type !== "softbreak" && e[n].type !== "hardbreak"; n--) if (e[n].content) {
				h = e[n].content.charCodeAt(e[n].content.length - 1);
				break;
			}
			let g = 32;
			if (u < d) g = l.charCodeAt(u);
			else for (n = o + 1; n < e.length && e[n].type !== "softbreak" && e[n].type !== "hardbreak"; n++) if (e[n].content) {
				g = e[n].content.charCodeAt(0);
				break;
			}
			let _ = R(h) || L(h), v = R(g) || L(g), y = I(h), b = I(g);
			if (b ? f = !1 : v && (y || _ || (f = !1)), y ? p = !1 : _ && (b || v || (p = !1)), g === 34 && s[0] === "\"" && h >= 48 && h <= 57 && (p = f = !1), f && p && (f = _, p = v), !f && !p) m && vn(a, o, s.index, hn);
			else {
				if (p && (n = m ? i.single : i.double, n >= 0 && r[n].level === c)) {
					let e = r[n], c, l;
					m ? (c = t.md.options.quotes[2], l = t.md.options.quotes[3]) : (c = t.md.options.quotes[0], l = t.md.options.quotes[1]), vn(a, o, s.index, l), vn(a, e.tokenIdx, e.contentPos, c), _n(r, i, n);
					continue OUTER;
				}
				if (f) {
					if (r.length >= gn) return;
					r.push({
						tokenIdx: o,
						contentPos: s.index,
						isSingleQuote: m,
						level: c,
						prevSameQuoteIdx: m ? i.single : i.double
					}), m ? i.single = r.length - 1 : i.double = r.length - 1;
				} else p && m && vn(a, o, s.index, hn);
			}
		}
	}
	Object.keys(a).forEach(function(t) {
		let n = Number(t);
		e[n].content = yn(e[n].content, a[t]);
	});
}
function xn(e) {
	if (e.md.options.typographer) for (let t = e.tokens.length - 1; t >= 0; t--) e.tokens[t].type === "inline" && pn.test(e.tokens[t].content) && bn(e.tokens[t].children, e);
}
function Sn(e) {
	let t, n, r = e.length;
	for (t = 0; t < r; t++) e[t].type === "text_special" && (e[t].type = "text");
	for (t = n = 0; t < r; t++) e[t].type === "text" && t + 1 < r && e[t + 1].type === "text" ? e[t + 1].content = e[t].content + e[t + 1].content : (t !== n && (e[n] = e[t]), n++);
	t !== n && (e.length = n);
}
function Cn(e) {
	let t, n, r = e.tokens, i = r.length;
	for (let e = 0; e < i; e++) {
		if (r[e].type !== "inline") continue;
		let i = r[e].children, a = i.length;
		for (t = 0; t < a; t++) i[t].type === "text_special" && (i[t].type = "text"), i[t].children && Sn(i[t].children);
		for (t = n = 0; t < a; t++) i[t].type === "text" && t + 1 < a && i[t + 1].type === "text" ? i[t + 1].content = i[t].content + i[t + 1].content : (t !== n && (i[n] = i[t]), n++);
		t !== n && (i.length = n);
	}
}
var wn = [
	["normalize", Zt],
	["block", Qt],
	["strip_references", $t],
	["inline", en],
	["linkify", rn],
	["replacements", fn],
	["smartquotes", xn],
	["text_join", Cn]
], Tn = class {
	constructor() {
		H(this, "ruler", new W()), H(this, "State", Jt);
		for (let e = 0; e < wn.length; e++) this.ruler.push(wn[e][0], wn[e][1]);
	}
	process(e) {
		let t = this.ruler.getRules("");
		for (let n = 0, r = t.length; n < r; n++) t[n](e);
	}
}, En = class {
	constructor(e, t, n, r) {
		H(this, "bMarks", []), H(this, "eMarks", []), H(this, "tShift", []), H(this, "sCount", []), H(this, "bsCount", []), H(this, "blkIndent", 0), H(this, "line", 0), H(this, "lineMax", 0), H(this, "tight", !1), H(this, "listIndent", -1), H(this, "parentType", "root"), H(this, "level", 0), H(this, "Token", U), this.src = e, this.md = t, this.env = n, this.tokens = r;
		let i = this.src;
		for (let e = 0, t = 0, n = 0, r = 0, a = i.length, o = !1; t < a; t++) {
			let s = i.charCodeAt(t);
			if (!o) {
				if (F(s)) {
					n++, s === 9 ? r += 4 - r % 4 : r++;
					continue;
				}
				o = !0;
			}
			(s === 10 || t === a - 1) && (s !== 10 && t++, this.bMarks.push(e), this.eMarks.push(t), this.tShift.push(n), this.sCount.push(r), this.bsCount.push(0), o = !1, n = 0, r = 0, e = t + 1);
		}
		this.bMarks.push(i.length), this.eMarks.push(i.length), this.tShift.push(0), this.sCount.push(0), this.bsCount.push(0), this.lineMax = this.bMarks.length - 1;
	}
	push(e, t, n) {
		let r = new U(e, t, n);
		return r.block = !0, n < 0 && this.level--, r.level = this.level, n > 0 && this.level++, this.tokens.push(r), r;
	}
	isEmpty(e) {
		return this.bMarks[e] + this.tShift[e] >= this.eMarks[e];
	}
	skipEmptyLines(e) {
		for (let t = this.lineMax; e < t && !(this.bMarks[e] + this.tShift[e] < this.eMarks[e]); e++);
		return e;
	}
	skipSpaces(e) {
		for (let t = this.src.length; e < t && F(this.src.charCodeAt(e)); e++);
		return e;
	}
	skipSpacesBack(e, t) {
		if (e <= t) return e;
		for (; e > t;) if (!F(this.src.charCodeAt(--e))) return e + 1;
		return e;
	}
	skipChars(e, t) {
		for (let n = this.src.length; e < n && this.src.charCodeAt(e) === t; e++);
		return e;
	}
	skipCharsBack(e, t, n) {
		if (e <= n) return e;
		for (; e > n;) if (t !== this.src.charCodeAt(--e)) return e + 1;
		return e;
	}
	getLines(e, t, n, r) {
		if (e >= t) return "";
		let i = Array(t - e);
		for (let a = 0, o = e; o < t; o++, a++) {
			let e = 0, s = this.bMarks[o], c = s, l;
			for (l = o + 1 < t || r ? this.eMarks[o] + 1 : this.eMarks[o]; c < l && e < n;) {
				let t = this.src.charCodeAt(c);
				if (F(t)) t === 9 ? e += 4 - (e + this.bsCount[o]) % 4 : e++;
				else if (c - s < this.tShift[o]) e++;
				else break;
				c++;
			}
			e > n ? i[a] = Array(e - n + 1).join(" ") + this.src.slice(c, l) : i[a] = this.src.slice(c, l);
		}
		return i.join("");
	}
}, Dn = 65536;
function On(e, t) {
	let n = e.bMarks[t] + e.tShift[t], r = e.eMarks[t];
	return e.src.slice(n, r);
}
function kn(e) {
	let t = [], n = e.length, r = 0, i = e.charCodeAt(r), a = !1, o = 0, s = "";
	for (; r < n;) i === 124 && (a ? (s += e.substring(o, r - 1), o = r) : (t.push(s + e.substring(o, r)), s = "", o = r + 1)), a = i === 92, r++, i = e.charCodeAt(r);
	return t.push(s + e.substring(o)), t;
}
function An(e, t, n, r) {
	if (t + 2 > n) return !1;
	let i = t + 1;
	if (e.sCount[i] < e.blkIndent || e.sCount[i] - e.blkIndent >= 4) return !1;
	let a = e.bMarks[i] + e.tShift[i];
	if (a >= e.eMarks[i]) return !1;
	let o = e.src.charCodeAt(a++);
	if (o !== 124 && o !== 45 && o !== 58 || a >= e.eMarks[i]) return !1;
	let s = e.src.charCodeAt(a++);
	if (s !== 124 && s !== 45 && s !== 58 && !F(s) || o === 45 && F(s)) return !1;
	for (; a < e.eMarks[i];) {
		let t = e.src.charCodeAt(a);
		if (t !== 124 && t !== 45 && t !== 58 && !F(t)) return !1;
		a++;
	}
	let c = On(e, t + 1), l = c.split("|"), u = [];
	for (let e = 0; e < l.length; e++) {
		let t = l[e].trim();
		if (!t) {
			if (e === 0 || e === l.length - 1) continue;
			return !1;
		}
		if (!/^:?-+:?$/.test(t)) return !1;
		t.charCodeAt(t.length - 1) === 58 ? u.push(t.charCodeAt(0) === 58 ? "center" : "right") : t.charCodeAt(0) === 58 ? u.push("left") : u.push("");
	}
	if (c = On(e, t).trim(), c.indexOf("|") === -1 || e.sCount[t] - e.blkIndent >= 4) return !1;
	l = kn(c), l.length && l[0] === "" && l.shift(), l.length && l[l.length - 1] === "" && l.pop();
	let d = l.length;
	if (d === 0 || d !== u.length) return !1;
	if (r) return !0;
	let f = e.parentType;
	e.parentType = "table";
	let p = e.md.block.ruler.getRules("blockquote"), m = e.push("table_open", "table", 1), h = [t, 0];
	m.map = h;
	let g = e.push("thead_open", "thead", 1);
	g.map = [t, t + 1];
	let _ = e.push("tr_open", "tr", 1);
	_.map = [t, t + 1];
	for (let t = 0; t < l.length; t++) {
		let n = e.push("th_open", "th", 1);
		u[t] && (n.attrs = [["style", `text-align:${u[t]}`]]);
		let r = e.push("inline", "", 0);
		r.content = l[t].trim(), r.children = [], e.push("th_close", "th", -1);
	}
	e.push("tr_close", "tr", -1), e.push("thead_close", "thead", -1);
	let v, y = 0;
	for (i = t + 2; i < n && !(e.sCount[i] < e.blkIndent); i++) {
		let r = !1;
		for (let t = 0, a = p.length; t < a; t++) if (p[t](e, i, n, !0)) {
			r = !0;
			break;
		}
		if (r || (c = On(e, i).trim(), !c) || e.sCount[i] - e.blkIndent >= 4 || (l = kn(c), l.length && l[0] === "" && l.shift(), l.length && l[l.length - 1] === "" && l.pop(), y += d - l.length, y > Dn)) break;
		if (i === t + 2) {
			let n = e.push("tbody_open", "tbody", 1);
			n.map = v = [t + 2, 0];
		}
		let a = e.push("tr_open", "tr", 1);
		a.map = [i, i + 1];
		for (let t = 0; t < d; t++) {
			let n = e.push("td_open", "td", 1);
			u[t] && (n.attrs = [["style", `text-align:${u[t]}`]]);
			let r = e.push("inline", "", 0);
			r.content = l[t] ? l[t].trim() : "", r.children = [], e.push("td_close", "td", -1);
		}
		e.push("tr_close", "tr", -1);
	}
	return v && (e.push("tbody_close", "tbody", -1), v[1] = i), e.push("table_close", "table", -1), h[1] = i, e.parentType = f, e.line = i, !0;
}
function jn(e, t, n) {
	if (e.sCount[t] - e.blkIndent < 4) return !1;
	let r = t + 1, i = r;
	for (; r < n;) if (e.isEmpty(r)) r++;
	else if (e.sCount[r] - e.blkIndent >= 4) r++, i = r;
	else break;
	e.line = i;
	let a = e.push("code_block", "code", 0);
	return a.content = e.getLines(t, i, 4 + e.blkIndent, !1) + "\n", a.map = [t, e.line], !0;
}
function Mn(e, t, n, r) {
	let i = e.bMarks[t] + e.tShift[t], a = e.eMarks[t];
	if (e.sCount[t] - e.blkIndent >= 4 || i + 3 > a) return !1;
	let o = e.src.charCodeAt(i);
	if (o !== 126 && o !== 96) return !1;
	let s = i;
	i = e.skipChars(i, o);
	let c = i - s;
	if (c < 3) return !1;
	let l = e.src.slice(s, i), u = e.src.slice(i, a);
	if (o === 96 && u.indexOf(String.fromCharCode(o)) >= 0) return !1;
	if (r) return !0;
	let d = t, f = !1;
	for (; d++, !(d >= n || (i = s = e.bMarks[d] + e.tShift[d], a = e.eMarks[d], i < a && e.sCount[d] < e.blkIndent));) if (e.src.charCodeAt(i) === o && !(e.sCount[d] - e.blkIndent >= 4) && (i = e.skipChars(i, o), !(i - s < c) && (i = e.skipSpaces(i), !(i < a)))) {
		f = !0;
		break;
	}
	c = e.sCount[t], e.line = d + +!!f;
	let p = e.push("fence", "code", 0);
	return p.info = u, p.content = e.getLines(t + 1, d, c, !0), p.markup = l, p.map = [t, e.line], !0;
}
function Nn(e, t, n, r) {
	let i = e.bMarks[t] + e.tShift[t], a = e.eMarks[t], o = e.lineMax;
	if (e.sCount[t] - e.blkIndent >= 4 || e.src.charCodeAt(i) !== 62) return !1;
	if (r) return !0;
	let s = [], c = [], l = [], u = [], d = e.md.block.ruler.getRules("blockquote"), f = e.parentType;
	e.parentType = "blockquote";
	let p = !1, m;
	for (m = t; m < n; m++) {
		let t = e.sCount[m] < e.blkIndent;
		if (i = e.bMarks[m] + e.tShift[m], a = e.eMarks[m], i >= a) break;
		if (e.src.charCodeAt(i++) === 62 && !t) {
			let t = e.sCount[m] + 1, n, r;
			e.src.charCodeAt(i) === 32 ? (i++, t++, r = !1, n = !0) : e.src.charCodeAt(i) === 9 ? (n = !0, (e.bsCount[m] + t) % 4 == 3 ? (i++, t++, r = !1) : r = !0) : n = !1;
			let o = t;
			for (s.push(e.bMarks[m]), e.bMarks[m] = i; i < a;) {
				let t = e.src.charCodeAt(i);
				if (F(t)) t === 9 ? o += 4 - (o + e.bsCount[m] + +!!r) % 4 : o++;
				else break;
				i++;
			}
			p = i >= a, c.push(e.bsCount[m]), e.bsCount[m] = e.sCount[m] + 1 + +!!n, l.push(e.sCount[m]), e.sCount[m] = o - t, u.push(e.tShift[m]), e.tShift[m] = i - e.bMarks[m];
			continue;
		}
		if (p) break;
		let r = !1;
		for (let t = 0, i = d.length; t < i; t++) if (d[t](e, m, n, !0)) {
			r = !0;
			break;
		}
		if (r) {
			e.lineMax = m, e.blkIndent !== 0 && (s.push(e.bMarks[m]), c.push(e.bsCount[m]), u.push(e.tShift[m]), l.push(e.sCount[m]), e.sCount[m] -= e.blkIndent);
			break;
		}
		s.push(e.bMarks[m]), c.push(e.bsCount[m]), u.push(e.tShift[m]), l.push(e.sCount[m]), e.sCount[m] = -1;
	}
	let h = e.blkIndent;
	e.blkIndent = 0;
	let g = e.push("blockquote_open", "blockquote", 1);
	g.markup = ">";
	let _ = [t, 0];
	g.map = _, e.md.block.tokenize(e, t, m);
	let v = e.push("blockquote_close", "blockquote", -1);
	v.markup = ">", e.lineMax = o, e.parentType = f, _[1] = e.line;
	for (let n = 0; n < u.length; n++) e.bMarks[n + t] = s[n], e.tShift[n + t] = u[n], e.sCount[n + t] = l[n], e.bsCount[n + t] = c[n];
	return e.blkIndent = h, !0;
}
function Pn(e, t, n, r) {
	let i = e.eMarks[t];
	if (e.sCount[t] - e.blkIndent >= 4) return !1;
	let a = e.bMarks[t] + e.tShift[t], o = e.src.charCodeAt(a++);
	if (o !== 42 && o !== 45 && o !== 95) return !1;
	let s = 1;
	for (; a < i;) {
		let t = e.src.charCodeAt(a++);
		if (t !== o && !F(t)) return !1;
		t === o && s++;
	}
	if (s < 3) return !1;
	if (r) return !0;
	e.line = t + 1;
	let c = e.push("hr", "hr", 0);
	return c.map = [t, e.line], c.markup = Array(s + 1).join(String.fromCharCode(o)), !0;
}
function Fn(e, t) {
	let n = e.eMarks[t], r = e.bMarks[t] + e.tShift[t], i = e.src.charCodeAt(r++);
	return i !== 42 && i !== 45 && i !== 43 || r < n && !F(e.src.charCodeAt(r)) ? -1 : r;
}
function In(e, t) {
	let n = e.bMarks[t] + e.tShift[t], r = e.eMarks[t], i = n;
	if (i + 1 >= r) return -1;
	let a = e.src.charCodeAt(i++);
	if (a < 48 || a > 57) return -1;
	for (;;) {
		if (i >= r) return -1;
		if (a = e.src.charCodeAt(i++), a >= 48 && a <= 57) {
			if (i - n >= 10) return -1;
		} else {
			if (a === 41 || a === 46) break;
			return -1;
		}
	}
	return i < r && (a = e.src.charCodeAt(i), !F(a)) ? -1 : i;
}
function Ln(e, t) {
	let n = e.level + 2;
	for (let r = t + 2, i = e.tokens.length - 2; r < i; r++) e.tokens[r].level === n && e.tokens[r].type === "paragraph_open" && (e.tokens[r + 2].hidden = !0, e.tokens[r].hidden = !0, r += 2);
}
function Rn(e, t, n, r) {
	let i, a, o, s, c = t, l = !0;
	if (e.sCount[c] - e.blkIndent >= 4 || e.listIndent >= 0 && e.sCount[c] - e.listIndent >= 4 && e.sCount[c] < e.blkIndent) return !1;
	let u = !1;
	r && e.parentType === "paragraph" && e.sCount[c] >= e.blkIndent && (u = !0);
	let d, f, p;
	if ((p = In(e, c)) >= 0) {
		if (d = !0, o = e.bMarks[c] + e.tShift[c], f = Number(e.src.slice(o, p - 1)), u && f !== 1) return !1;
	} else if ((p = Fn(e, c)) >= 0) d = !1;
	else return !1;
	if (u && e.skipSpaces(p) >= e.eMarks[c]) return !1;
	if (r) return !0;
	let m = e.src.charCodeAt(p - 1), h = e.tokens.length;
	d ? (s = e.push("ordered_list_open", "ol", 1), f !== 1 && (s.attrs = [["start", f]])) : s = e.push("bullet_list_open", "ul", 1);
	let g = [c, 0];
	s.map = g, s.markup = String.fromCharCode(m);
	let _ = !1, v = e.md.block.ruler.getRules("list"), y = e.parentType;
	for (e.parentType = "list"; c < n;) {
		a = p, i = e.eMarks[c];
		let t = e.sCount[c] + p - (e.bMarks[c] + e.tShift[c]), r = t;
		for (; a < i;) {
			let t = e.src.charCodeAt(a);
			if (t === 9) r += 4 - (r + e.bsCount[c]) % 4;
			else if (t === 32) r++;
			else break;
			a++;
		}
		let u = a, f;
		f = u >= i ? 1 : r - t, f > 4 && (f = 1);
		let h = t + f;
		s = e.push("list_item_open", "li", 1), s.markup = String.fromCharCode(m);
		let g = [c, 0];
		s.map = g, d && (s.info = e.src.slice(o, p - 1));
		let y = e.tight, b = e.tShift[c], x = e.sCount[c], S = e.listIndent;
		if (e.listIndent = e.blkIndent, e.blkIndent = h, e.tight = !0, e.tShift[c] = u - e.bMarks[c], e.sCount[c] = r, u >= i && e.isEmpty(c + 1) ? e.line = Math.min(e.line + 2, n) : e.md.block.tokenize(e, c, n), (!e.tight || _) && (l = !1), _ = e.line - c > 1 && e.isEmpty(e.line - 1), e.blkIndent = e.listIndent, e.listIndent = S, e.tShift[c] = b, e.sCount[c] = x, e.tight = y, s = e.push("list_item_close", "li", -1), s.markup = String.fromCharCode(m), c = e.line, g[1] = c, c >= n || e.sCount[c] < e.blkIndent || e.sCount[c] - e.blkIndent >= 4) break;
		let C = !1;
		for (let t = 0, r = v.length; t < r; t++) if (v[t](e, c, n, !0)) {
			C = !0;
			break;
		}
		if (C) break;
		if (d) {
			if (p = In(e, c), p < 0) break;
			o = e.bMarks[c] + e.tShift[c];
		} else if (p = Fn(e, c), p < 0) break;
		if (m !== e.src.charCodeAt(p - 1)) break;
	}
	return s = d ? e.push("ordered_list_close", "ol", -1) : e.push("bullet_list_close", "ul", -1), s.markup = String.fromCharCode(m), g[1] = c, e.line = c, e.parentType = y, l && Ln(e, h), !0;
}
var zn = 999;
function Bn(e) {
	let t = e.length;
	for (let n = 0; n < e.length - 1; n++) {
		let r = e.charCodeAt(n);
		if (r < 55296 || r > 56319) continue;
		let i = e.charCodeAt(n + 1);
		i >= 56320 && i <= 57343 && (t--, n++);
	}
	return t;
}
function K(e, t) {
	return Math.min(e.eMarks[t] + 1, e.src.length);
}
function Vn(e, t) {
	let n = e.lineMax;
	if (t >= n || e.isEmpty(t)) return -1;
	let r = !1;
	if (e.sCount[t] - e.blkIndent > 3 && (r = !0), e.sCount[t] < 0 && (r = !0), !r) {
		let r = e.md.block.ruler.getRules("reference"), i = e.parentType;
		e.parentType = "reference";
		let a = !1;
		for (let i = 0, o = r.length; i < o; i++) if (r[i](e, t, n, !0)) {
			a = !0;
			break;
		}
		if (e.parentType = i, a) return -1;
	}
	return e.bMarks[t] + e.tShift[t];
}
function Hn(e, t, n, r) {
	let i = e.src, a = e.bMarks[t] + e.tShift[t], o = t + 1;
	if (e.sCount[t] - e.blkIndent >= 4 || i.charCodeAt(a) !== 91) return !1;
	let s = K(e, t), c = "", l = -1, u = ++a;
	for (; a < s;) {
		if (c.length + a - u > zn * 2) return !1;
		let t = i.charCodeAt(a);
		if (t === 91) return !1;
		if (t === 93) {
			l = a;
			break;
		}
		if (t === 92 && (t = i.charCodeAt(++a)), t === 10 && a < s) {
			let t = Vn(e, o);
			if (t < 0) return !1;
			c += i.slice(u, s), a = u = t, s = K(e, o++);
		} else a++;
	}
	if (l < 0 || i.charCodeAt(l + 1) !== 58 || (c += i.slice(u, l), c.length > zn && Bn(c) > zn)) return !1;
	for (a = l + 2; a < s;) {
		let t = i.charCodeAt(a);
		if (t === 10) {
			let t = Vn(e, o);
			if (t < 0) break;
			a = t, s = K(e, o++);
		} else if (F(t)) a++;
		else break;
	}
	let d = e.md.helpers.parseLinkDestination(i, a, s);
	if (!d.ok) return !1;
	let f = e.md.normalizeLink(d.str);
	if (!e.md.validateLink(f)) return !1;
	a = d.pos;
	let p = a, m = s, h = o;
	for (; a < s;) {
		let t = i.charCodeAt(a);
		if (t === 10) {
			let t = Vn(e, o);
			if (t < 0) break;
			a = t, s = K(e, o++);
		} else if (F(t)) a++;
		else break;
	}
	let g = a, _ = e.md.helpers.parseLinkTitle(i, a, s);
	for (; _.can_continue;) {
		let t = Vn(e, o);
		if (t < 0) break;
		a = t, s = K(e, o++), _ = e.md.helpers.parseLinkTitle(i, a, s, _);
	}
	let v;
	for (g !== p && _.ok ? (v = _.str, a = _.pos) : (v = "", a = p, s = m, o = h); a < s && F(i.charCodeAt(a));) a++;
	if (a < s && i.charCodeAt(a) !== 10 && v) for (v = "", a = p, s = m, o = h; a < s && F(i.charCodeAt(a));) a++;
	if (a < s && i.charCodeAt(a) !== 10) return !1;
	let y = z(c);
	if (!y) return !1;
	/* istanbul ignore if */
	if (r) return !0;
	e.env.references === void 0 && (e.env.references = {}), e.env.references[y] === void 0 && (e.env.references[y] = {
		title: v,
		href: f
	});
	let b = e.push("reference_definition", "", 0);
	b.map = [t, o], b.hidden = !0;
	let x = Object.create(null);
	return x.label = y, b.meta = x, e.line = o, !0;
}
var Un = /* @__PURE__ */ "address.article.aside.base.basefont.blockquote.body.caption.center.col.colgroup.dd.details.dialog.dir.div.dl.dt.fieldset.figcaption.figure.footer.form.frame.frameset.h1.h2.h3.h4.h5.h6.head.header.hr.html.iframe.legend.li.link.main.menu.menuitem.nav.noframes.ol.optgroup.option.p.param.search.section.summary.table.tbody.td.tfoot.th.thead.title.tr.track.ul".split("."), Wn = "<[A-Za-z][A-Za-z0-9\\-]*(?:\\s+[a-zA-Z_:][a-zA-Z0-9:._-]*(?:\\s*=\\s*(?:[^\"'=<>`\\x00-\\x20]+|'[^']*'|\"[^\"]*\"))?)*\\s*\\/?>", Gn = "<\\/[A-Za-z][A-Za-z0-9\\-]*\\s*>";
RegExp(`^(?:${Wn}|${Gn}|<!---?>|<!--(?:[^-]|-[^-]|--[^>])*-->|<[?][\\s\\S]*?[?]>|<![A-Za-z][^>]*>|<!\\[CDATA\\[[\\s\\S]*?\\]\\]>)`);
var Kn = RegExp(`^(?:${Wn}|${Gn})`), q = [
	[
		/^<(script|pre|style|textarea)(?=(\s|>|$))/i,
		/<\/(script|pre|style|textarea)>/i,
		!0
	],
	[
		/^<!--/,
		/-->/,
		!0
	],
	[
		/^<\?/,
		/\?>/,
		!0
	],
	[
		/^<![A-Za-z]/,
		/>/,
		!0
	],
	[
		/^<!\[CDATA\[/,
		/\]\]>/,
		!0
	],
	[
		RegExp(`^</?(${Un.join("|")})(?=(\\s|/?>|$))`, "i"),
		/^$/,
		!0
	],
	[
		RegExp(`${Kn.source}\\s*$`),
		/^$/,
		!1
	]
];
function qn(e, t, n, r) {
	let i = e.bMarks[t] + e.tShift[t], a = e.eMarks[t];
	if (e.sCount[t] - e.blkIndent >= 4 || !e.md.options.html || e.src.charCodeAt(i) !== 60) return !1;
	let o = e.src.slice(i, a), s = 0;
	for (; s < q.length && !q[s][0].test(o); s++);
	if (s === q.length) return !1;
	if (r) return q[s][2];
	let c = t + 1, l = q[s][1].test("");
	if (!q[s][1].test(o)) {
		for (; c < n && !(e.sCount[c] < e.blkIndent && (l || !e.isEmpty(c))); c++) if (i = e.bMarks[c] + e.tShift[c], a = e.eMarks[c], o = e.src.slice(i, a), q[s][1].test(o)) {
			o.length !== 0 && c++;
			break;
		}
	}
	e.line = c;
	let u = e.push("html_block", "", 0);
	return u.map = [t, c], u.content = e.getLines(t, c, e.blkIndent, !0), !0;
}
function Jn(e, t, n, r) {
	let i = e.bMarks[t] + e.tShift[t], a = e.eMarks[t];
	if (e.sCount[t] - e.blkIndent >= 4) return !1;
	let o = e.src.charCodeAt(i);
	if (o !== 35 || i >= a) return !1;
	let s = 1;
	for (o = e.src.charCodeAt(++i); o === 35 && i < a && s <= 6;) s++, o = e.src.charCodeAt(++i);
	if (s > 6 || i < a && !F(o)) return !1;
	if (r) return !0;
	a = e.skipSpacesBack(a, i);
	let c = e.skipCharsBack(a, 35, i);
	c > i && F(e.src.charCodeAt(c - 1)) && (a = c), e.line = t + 1;
	let l = e.push("heading_open", `h${s}`, 1);
	l.markup = "########".slice(0, s), l.map = [t, e.line];
	let u = e.push("inline", "", 0);
	u.content = B(e.src.slice(i, a)), u.map = [t, e.line], u.children = [];
	let d = e.push("heading_close", `h${s}`, -1);
	return d.markup = "########".slice(0, s), !0;
}
function Yn(e, t, n) {
	let r = e.md.block.ruler.getRules("paragraph");
	if (e.sCount[t] - e.blkIndent >= 4) return !1;
	let i = e.parentType;
	e.parentType = "paragraph";
	let a = 0, o, s = t + 1;
	for (; s < n && !e.isEmpty(s); s++) {
		if (e.sCount[s] - e.blkIndent > 3) continue;
		if (e.sCount[s] >= e.blkIndent) {
			let t = e.bMarks[s] + e.tShift[s], n = e.eMarks[s];
			if (t < n && (o = e.src.charCodeAt(t), (o === 45 || o === 61) && (t = e.skipChars(t, o), t = e.skipSpaces(t), t >= n))) {
				a = o === 61 ? 1 : 2;
				break;
			}
		}
		if (e.sCount[s] < 0) continue;
		let t = !1;
		for (let i = 0, a = r.length; i < a; i++) if (r[i](e, s, n, !0)) {
			t = !0;
			break;
		}
		if (t) break;
	}
	if (!a) return e.parentType = i, !1;
	let c = B(e.getLines(t, s, e.blkIndent, !1));
	e.line = s + 1;
	let l = e.push("heading_open", `h${a}`, 1);
	l.markup = String.fromCharCode(o), l.map = [t, e.line];
	let u = e.push("inline", "", 0);
	u.content = c, u.map = [t, e.line - 1], u.children = [];
	let d = e.push("heading_close", `h${a}`, -1);
	return d.markup = String.fromCharCode(o), e.parentType = i, !0;
}
function Xn(e, t, n) {
	let r = e.md.block.ruler.getRules("paragraph"), i = e.parentType, a = t + 1;
	for (e.parentType = "paragraph"; a < n && !e.isEmpty(a); a++) {
		if (e.sCount[a] - e.blkIndent > 3 || e.sCount[a] < 0) continue;
		let t = !1;
		for (let i = 0, o = r.length; i < o; i++) if (r[i](e, a, n, !0)) {
			t = !0;
			break;
		}
		if (t) break;
	}
	let o = B(e.getLines(t, a, e.blkIndent, !1));
	e.line = a;
	let s = e.push("paragraph_open", "p", 1);
	s.map = [t, e.line];
	let c = e.push("inline", "", 0);
	return c.content = o, c.map = [t, e.line], c.children = [], e.push("paragraph_close", "p", -1), e.parentType = i, !0;
}
var Zn = [
	[
		"table",
		An,
		["paragraph", "reference"]
	],
	["code", jn],
	[
		"fence",
		Mn,
		[
			"paragraph",
			"reference",
			"blockquote",
			"list"
		]
	],
	[
		"blockquote",
		Nn,
		[
			"paragraph",
			"reference",
			"blockquote",
			"list"
		]
	],
	[
		"hr",
		Pn,
		[
			"paragraph",
			"reference",
			"blockquote",
			"list"
		]
	],
	[
		"list",
		Rn,
		[
			"paragraph",
			"reference",
			"blockquote"
		]
	],
	["reference", Hn],
	[
		"html_block",
		qn,
		[
			"paragraph",
			"reference",
			"blockquote"
		]
	],
	[
		"heading",
		Jn,
		[
			"paragraph",
			"reference",
			"blockquote"
		]
	],
	["lheading", Yn],
	["paragraph", Xn]
], Qn = class {
	constructor() {
		H(this, "ruler", new W()), H(this, "State", En);
		for (let e = 0; e < Zn.length; e++) this.ruler.push(Zn[e][0], Zn[e][1], { alt: (Zn[e][2] || []).slice() });
	}
	tokenize(e, t, n) {
		let r = this.ruler.getRules(""), i = r.length, a = e.md.options.maxNesting, o = t, s = !1;
		for (; o < n && (e.line = o = e.skipEmptyLines(o), !(o >= n || e.sCount[o] < e.blkIndent));) {
			if (e.level >= a) {
				e.line = n;
				break;
			}
			let t = e.line, c = !1;
			for (let a = 0; a < i; a++) if (c = r[a](e, o, n, !1), c) {
				if (t >= e.line) throw Error("block rule didn't increment state.line");
				break;
			}
			if (!c) throw Error("none of the block rules matched");
			e.tight = !s, e.isEmpty(e.line - 1) && (s = !0), o = e.line, o < n && e.isEmpty(o) && (s = !0, o++, e.line = o);
		}
	}
	parse(e, t, n, r) {
		if (!e) return;
		let i = new this.State(e, t, n, r);
		this.tokenize(i, i.line, i.lineMax);
	}
}, $n = class {
	constructor(e, t, n, r) {
		H(this, "pos", 0), H(this, "level", 0), H(this, "pending", ""), H(this, "pendingLevel", 0), H(this, "cache", {}), H(this, "backticks", {}), H(this, "backticksScanned", !1), H(this, "skipHtmlSpecial", !1), H(this, "linkLevel", 0), H(this, "delimiters", []), H(this, "_prev_delimiters", []), H(this, "Token", U), this.src = e, this.env = n, this.md = t, this.tokens = r, this.tokens_meta = Array(r.length), this.posMax = this.src.length;
	}
	pushPending() {
		let e = new U("text", "", 0);
		return e.content = this.pending, e.level = this.pendingLevel, this.tokens.push(e), this.pending = "", e;
	}
	push(e, t, n) {
		this.pending && this.pushPending();
		let r = new U(e, t, n), i;
		return n < 0 && (this.level--, this.delimiters = this._prev_delimiters.pop()), r.level = this.level, n > 0 && (this.level++, this._prev_delimiters.push(this.delimiters), this.delimiters = [], i = { delimiters: this.delimiters }), this.pendingLevel = this.level, this.tokens.push(r), this.tokens_meta.push(i), r;
	}
	scanDelims(e, t) {
		let n = this.posMax, r = this.src.charCodeAt(e), i;
		if (e === 0) i = 32;
		else if (e === 1) i = this.src.charCodeAt(0), (i & 63488) == 55296 && (i = 65533);
		else if (i = this.src.charCodeAt(e - 1), (i & 64512) == 56320) {
			let t = this.src.charCodeAt(e - 2);
			i = (t & 64512) == 55296 ? 65536 + (t - 55296 << 10) + (i - 56320) : 65533;
		} else (i & 64512) == 55296 && (i = 65533);
		let a = e;
		for (; a < n && this.src.charCodeAt(a) === r;) a++;
		let o = a - e, s = a < n ? this.src.charCodeAt(a) : 32;
		if ((s & 64512) == 55296) {
			let e = this.src.charCodeAt(a + 1);
			s = (e & 64512) == 56320 ? 65536 + (s - 55296 << 10) + (e - 56320) : 65533;
		} else (s & 64512) == 56320 && (s = 65533);
		let c = R(i) || L(i), l = R(s) || L(s), u = I(i), d = I(s), f = !d && (!l || u || c), p = !u && (!c || d || l);
		return {
			can_open: f && (t || !p || c),
			can_close: p && (t || !f || l),
			length: o
		};
	}
};
function er(e) {
	switch (e) {
		case 10:
		case 33:
		case 35:
		case 36:
		case 37:
		case 38:
		case 42:
		case 43:
		case 45:
		case 58:
		case 60:
		case 61:
		case 62:
		case 64:
		case 91:
		case 92:
		case 93:
		case 94:
		case 95:
		case 96:
		case 123:
		case 125:
		case 126: return !0;
		default: return !1;
	}
}
function tr(e, t) {
	let n = e.pos;
	for (; n < e.posMax && !er(e.src.charCodeAt(n));) n++;
	return n !== e.pos && (t || (e.pending += e.src.slice(e.pos, n)), e.pos = n, !0);
}
function nr(e) {
	return e >= 65 && e <= 90 || e >= 97 && e <= 122;
}
function rr(e) {
	return e >= 65 && e <= 90 || e >= 97 && e <= 122 || e >= 48 && e <= 57 || e === 43 || e === 45 || e === 46;
}
function ir(e, t) {
	if (!e.md.options.linkify || e.linkLevel > 0) return !1;
	let n = e.pos, r = e.posMax;
	if (n + 3 > r || e.src.charCodeAt(n) !== 58 || e.src.charCodeAt(n + 1) !== 47 || e.src.charCodeAt(n + 2) !== 47) return !1;
	let i = n - Math.min(10, e.pending.length, n), a = n;
	for (; a > i && rr(e.src.charCodeAt(a - 1));) a--;
	if (a === n || !nr(e.src.charCodeAt(a))) return !1;
	let o = n - a, s = e.md.linkify.matchAtStart(e.src.slice(a));
	if (!s) return !1;
	let c = s.url;
	if (c.length <= o) return !1;
	let l = c.length;
	for (; l > 0 && c.charCodeAt(l - 1) === 42;) l--;
	l !== c.length && (c = c.slice(0, l));
	let u = e.md.normalizeLink(c);
	if (!e.md.validateLink(u)) return !1;
	if (!t) {
		e.pending = e.pending.slice(0, -o);
		let t = e.push("link_open", "a", 1);
		t.attrs = [["href", u]], t.markup = "linkify", t.info = "auto";
		let n = e.push("text", "", 0);
		n.content = e.md.normalizeLinkText(c);
		let r = e.push("link_close", "a", -1);
		r.markup = "linkify", r.info = "auto";
	}
	return e.pos += c.length - o, !0;
}
function ar(e, t) {
	let n = e.pos;
	if (e.src.charCodeAt(n) !== 10) return !1;
	let r = e.pending.length - 1, i = e.posMax;
	if (!t) {
		if (r >= 0 && e.pending.charCodeAt(r) === 32) {
			if (r >= 1 && e.pending.charCodeAt(r - 1) === 32) {
				let t = r - 1;
				for (; t >= 1 && e.pending.charCodeAt(t - 1) === 32;) t--;
				e.pending = e.pending.slice(0, t), e.push("hardbreak", "br", 0);
			} else e.pending = e.pending.slice(0, -1), e.push("softbreak", "br", 0);
		} else e.push("softbreak", "br", 0);
	}
	for (n++; n < i && F(e.src.charCodeAt(n));) n++;
	return e.pos = n, !0;
}
var or = [];
for (let e = 0; e < 256; e++) or.push(0);
"\\!\"#$%&'()*+,./:;<=>?@[]^_`{|}~-".split("").forEach(function(e) {
	or[e.charCodeAt(0)] = 1;
});
function sr(e, t) {
	let n = e.pos, r = e.posMax;
	if (e.src.charCodeAt(n) !== 92 || (n++, n >= r)) return !1;
	let i = e.src.charCodeAt(n);
	if (i === 10) {
		for (t || e.push("hardbreak", "br", 0), n++; n < r && (i = e.src.charCodeAt(n), F(i));) n++;
		return e.pos = n, !0;
	}
	if (i === 32) {
		if (!t) {
			let t = e.push("text_special", "", 0);
			t.content = "\\", t.markup = "\\", t.info = "escape";
		}
		return e.pos = n, !0;
	}
	let a = e.src[n];
	if (i >= 55296 && i <= 56319 && n + 1 < r) {
		let t = e.src.charCodeAt(n + 1);
		t >= 56320 && t <= 57343 && (a += e.src[n + 1], n++);
	}
	let o = "\\" + a;
	if (!t) {
		let t = e.push("text_special", "", 0);
		t.content = i < 256 && or[i] !== 0 ? a : o, t.markup = o, t.info = "escape";
	}
	return e.pos = n + 1, !0;
}
function cr(e) {
	let t = {}, n = 0;
	for (; (n = e.indexOf("`", n)) !== -1;) {
		let r = n;
		for (; e.charCodeAt(++n) === 96;);
		t[n - r] = r;
	}
	return t;
}
function lr(e, t) {
	let n = e.pos;
	if (e.src.charCodeAt(n) !== 96) return !1;
	let r = e.posMax, i = n + 1;
	for (; i < r && e.src.charCodeAt(i) === 96;) i++;
	let a = e.src.slice(n, i), o = a.length;
	if (e.backticksScanned ||= (e.backticks = cr(e.src), !0), (e.backticks[o] ?? -1) >= i) {
		let n = i, s;
		for (; (s = e.src.indexOf("`", n)) !== -1 && s < r;) {
			for (n = s + 1; e.src.charCodeAt(n) === 96;) n++;
			if (n > r) break;
			if (n - s === o) {
				if (!t) {
					let t = e.push("code_inline", "code", 0);
					t.markup = a;
					let n = e.src.slice(i, s).replace(/\n/g, " ");
					n.startsWith(" ") && n.endsWith(" ") && /[^ ]/.test(n) && (n = n.slice(1, -1)), t.content = n;
				}
				return e.pos = n, !0;
			}
		}
	}
	return t || (e.pending += a), e.pos = i, !0;
}
function ur(e, t) {
	let n = e.pos, r = e.src.charCodeAt(n);
	if (t || r !== 126) return !1;
	let i = e.scanDelims(e.pos, !0), a = i.length, o = String.fromCharCode(r);
	if (a < 2) return !1;
	let s;
	a % 2 && (s = e.push("text", "", 0), s.content = o, a--);
	for (let t = 0; t < a; t += 2) s = e.push("text", "", 0), s.content = o + o, e.delimiters.push({
		marker: r,
		length: 0,
		token: e.tokens.length - 1,
		end: -1,
		open: i.can_open,
		close: i.can_close
	});
	return e.pos += i.length, !0;
}
function dr(e, t) {
	let n, r = [], i = t.length;
	for (let a = 0; a < i; a++) {
		let i = t[a];
		if (i.marker !== 126 || i.end === -1) continue;
		let o = t[i.end];
		n = e.tokens[i.token], n.type = "s_open", n.tag = "s", n.nesting = 1, n.markup = "~~", n.content = "", n = e.tokens[o.token], n.type = "s_close", n.tag = "s", n.nesting = -1, n.markup = "~~", n.content = "", e.tokens[o.token - 1].type === "text" && e.tokens[o.token - 1].content === "~" && r.push(o.token - 1);
	}
	for (; r.length;) {
		let t = r.pop(), i = t + 1;
		for (; i < e.tokens.length && e.tokens[i].type === "s_close";) i++;
		i--, t !== i && (n = e.tokens[i], e.tokens[i] = e.tokens[t], e.tokens[t] = n);
	}
}
function fr(e) {
	let t = e.tokens_meta, n = e.tokens_meta.length;
	dr(e, e.delimiters);
	for (let r = 0; r < n; r++) {
		let n = t[r]?.delimiters;
		n && dr(e, n);
	}
}
var pr = {
	tokenize: ur,
	postProcess: fr
};
function mr(e, t) {
	let n = e.pos, r = e.src.charCodeAt(n);
	if (t || r !== 95 && r !== 42) return !1;
	let i = e.scanDelims(e.pos, r === 42);
	for (let t = 0; t < i.length; t++) {
		let t = e.push("text", "", 0);
		t.content = String.fromCharCode(r), e.delimiters.push({
			marker: r,
			length: i.length,
			token: e.tokens.length - 1,
			end: -1,
			open: i.can_open,
			close: i.can_close
		});
	}
	return e.pos += i.length, !0;
}
function hr(e, t) {
	let n = t.length;
	for (let r = n - 1; r >= 0; r--) {
		let n = t[r];
		if (n.marker !== 95 && n.marker !== 42 || n.end === -1) continue;
		let i = t[n.end], a = r > 0 && t[r - 1].end === n.end + 1 && t[r - 1].marker === n.marker && t[r - 1].token === n.token - 1 && t[n.end + 1].token === i.token + 1, o = String.fromCharCode(n.marker), s = e.tokens[n.token];
		s.type = a ? "strong_open" : "em_open", s.tag = a ? "strong" : "em", s.nesting = 1, s.markup = a ? o + o : o, s.content = "";
		let c = e.tokens[i.token];
		c.type = a ? "strong_close" : "em_close", c.tag = a ? "strong" : "em", c.nesting = -1, c.markup = a ? o + o : o, c.content = "", a && (e.tokens[t[r - 1].token].content = "", e.tokens[t[n.end + 1].token].content = "", r--);
	}
}
function gr(e) {
	let t = e.tokens_meta, n = e.tokens_meta.length;
	hr(e, e.delimiters);
	for (let r = 0; r < n; r++) {
		let n = t[r]?.delimiters;
		n && hr(e, n);
	}
}
var _r = {
	tokenize: mr,
	postProcess: gr
};
function vr(e, t) {
	let n, r, i, a, o = "", s = "", c = e.pos, l = !0;
	if (e.src.charCodeAt(e.pos) !== 91) return !1;
	let u = e.pos, d = e.posMax, f = e.pos + 1, p = e.md.helpers.parseLinkLabel(e, e.pos, !0);
	if (p < 0) return !1;
	let m = p + 1;
	if (m < d && e.src.charCodeAt(m) === 40) {
		for (l = !1, m++; m < d && (n = e.src.charCodeAt(m), F(n) || n === 10); m++);
		if (m >= d) return !1;
		if (c = m, i = e.md.helpers.parseLinkDestination(e.src, m, e.posMax), i.ok) {
			for (o = e.md.normalizeLink(i.str), e.md.validateLink(o) ? m = i.pos : o = "", c = m; m < d && (n = e.src.charCodeAt(m), F(n) || n === 10); m++);
			if (i = e.md.helpers.parseLinkTitle(e.src, m, e.posMax), m < d && c !== m && i.ok) for (s = i.str, m = i.pos; m < d && (n = e.src.charCodeAt(m), F(n) || n === 10); m++);
		}
		(m >= d || e.src.charCodeAt(m) !== 41) && (l = !0), m++;
	}
	if (l) {
		if (e.env.references === void 0) return !1;
		if (m < d && e.src.charCodeAt(m) === 91 ? (c = m + 1, m = e.md.helpers.parseLinkLabel(e, m), m >= 0 ? r = e.src.slice(c, m++) : m = p + 1) : m = p + 1, r ||= e.src.slice(f, p), r = z(r), a = e.env.references[r], !a) return e.pos = u, !1;
		o = a.href, s = a.title;
	}
	if (!t) {
		e.pos = f, e.posMax = p;
		let t = e.push("link_open", "a", 1), n = [["href", o]];
		if (t.attrs = n, s && n.push(["title", s]), r) {
			let e = Object.create(null);
			e.label = r, t.meta = e;
		}
		e.linkLevel++, e.md.inline.tokenize(e), e.linkLevel--, e.push("link_close", "a", -1);
	}
	return e.pos = m, e.posMax = d, !0;
}
function yr(e, t) {
	let n, r, i, a, o, s, c, l, u = "", d = e.pos, f = e.posMax;
	if (e.src.charCodeAt(e.pos) !== 33 || e.src.charCodeAt(e.pos + 1) !== 91) return !1;
	let p = e.pos + 2, m = e.md.helpers.parseLinkLabel(e, e.pos + 1, !1);
	if (m < 0) return !1;
	if (a = m + 1, a < f && e.src.charCodeAt(a) === 40) {
		for (a++; a < f && (n = e.src.charCodeAt(a), F(n) || n === 10); a++);
		if (a >= f) return !1;
		for (l = a, s = e.md.helpers.parseLinkDestination(e.src, a, e.posMax), s.ok && (u = e.md.normalizeLink(s.str), e.md.validateLink(u) ? a = s.pos : u = ""), l = a; a < f && (n = e.src.charCodeAt(a), F(n) || n === 10); a++);
		if (s = e.md.helpers.parseLinkTitle(e.src, a, e.posMax), a < f && l !== a && s.ok) for (c = s.str, a = s.pos; a < f && (n = e.src.charCodeAt(a), F(n) || n === 10); a++);
		else c = "";
		if (a >= f || e.src.charCodeAt(a) !== 41) return e.pos = d, !1;
		a++;
	} else {
		if (e.env.references === void 0) return !1;
		if (a < f && e.src.charCodeAt(a) === 91 ? (l = a + 1, a = e.md.helpers.parseLinkLabel(e, a), a >= 0 ? i = e.src.slice(l, a++) : a = m + 1) : a = m + 1, i ||= e.src.slice(p, m), i = z(i), o = e.env.references[i], !o) return e.pos = d, !1;
		u = o.href, c = o.title;
	}
	if (!t) {
		r = e.src.slice(p, m);
		let t = [];
		e.md.inline.parse(r, e.md, e.env, t);
		let n = e.push("image", "img", 0), a = [["src", u], ["alt", ""]];
		if (n.attrs = a, n.children = t, n.content = r, c && a.push(["title", c]), i) {
			let e = Object.create(null);
			e.label = i, n.meta = e;
		}
	}
	return e.pos = a, e.posMax = f, !0;
}
var br = /^([a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)$/, xr = /^([a-zA-Z][a-zA-Z0-9+.-]{1,31}):([^<>\x00-\x20]*)$/;
function Sr(e, t) {
	let n = e.pos;
	if (e.src.charCodeAt(n) !== 60) return !1;
	let r = e.pos, i = e.posMax;
	for (;;) {
		if (++n >= i) return !1;
		let t = e.src.charCodeAt(n);
		if (t === 60) return !1;
		if (t === 62) break;
	}
	let a = e.src.slice(r + 1, n);
	if (xr.test(a)) {
		let n = e.md.normalizeLink(a);
		if (!e.md.validateLink(n)) return !1;
		if (!t) {
			let t = e.push("link_open", "a", 1);
			t.attrs = [["href", n]], t.markup = "autolink", t.info = "auto";
			let r = e.push("text", "", 0);
			r.content = e.md.normalizeLinkText(a);
			let i = e.push("link_close", "a", -1);
			i.markup = "autolink", i.info = "auto";
		}
		return e.pos += a.length + 2, !0;
	}
	if (br.test(a)) {
		let n = e.md.normalizeLink(`mailto:${a}`);
		if (!e.md.validateLink(n)) return !1;
		if (!t) {
			let t = e.push("link_open", "a", 1);
			t.attrs = [["href", n]], t.markup = "autolink", t.info = "auto";
			let r = e.push("text", "", 0);
			r.content = e.md.normalizeLinkText(a);
			let i = e.push("link_close", "a", -1);
			i.markup = "autolink", i.info = "auto";
		}
		return e.pos += a.length + 2, !0;
	}
	return !1;
}
function Cr(e) {
	return /^<a[>\s]/i.test(e);
}
function wr(e) {
	return /^<\/a\s*>/i.test(e);
}
function Tr(e) {
	let t = e | 32;
	return t >= 97 && t <= 122;
}
function Er(e, t) {
	let n = e.src, r, i;
	if (n.startsWith("<!--", t)) {
		if (n.startsWith(">", t + 4)) return t + 5;
		if (n.startsWith("->", t + 4)) return t + 6;
		r = t + 4, i = "-->";
	} else if (n.startsWith("<![CDATA[", t)) r = t + 9, i = "]]>";
	else if (n.charCodeAt(t + 1) === 63) r = t + 2, i = "?>";
	else if (Tr(n.charCodeAt(t + 2))) r = t + 3, i = ">";
	else return -1;
	if (e.skipHtmlSpecial) return -1;
	let a = n.indexOf(i, r);
	return a < 0 ? (e.skipHtmlSpecial = !0, -1) : a + i.length;
}
function Dr(e, t) {
	if (!e.md.options.html) return !1;
	let n = e.posMax, r = e.pos;
	if (e.src.charCodeAt(r) !== 60 || r + 2 >= n) return !1;
	let i, a = e.src.charCodeAt(r + 1);
	if (a === 33 || a === 63) i = Er(e, r);
	else if (a === 47 || Tr(a)) {
		let t = e.src.slice(r).match(Kn);
		i = t ? r + t[0].length : -1;
	} else return !1;
	if (i < 0) return !1;
	if (!t) {
		let t = e.push("html_inline", "", 0);
		t.content = e.src.slice(r, i), Cr(t.content) && e.linkLevel++, wr(t.content) && e.linkLevel--;
	}
	return e.pos = i, !0;
}
var Or = /^&#((?:x[a-f0-9]{1,6}|[0-9]{1,7}));/i, kr = /^&([a-z][a-z0-9]{1,31});/i;
function Ar(e, t) {
	let n = e.pos, r = e.posMax;
	if (e.src.charCodeAt(n) !== 38 || n + 1 >= r) return !1;
	if (e.src.charCodeAt(n + 1) === 35) {
		let r = e.src.slice(n).match(Or);
		if (r) {
			if (!t) {
				let t = r[1][0].toLowerCase() === "x" ? parseInt(r[1].slice(1), 16) : parseInt(r[1], 10), n = e.push("text_special", "", 0);
				n.content = Et(t) ? M(t) : M(65533), n.markup = r[0], n.info = "entity";
			}
			return e.pos += r[0].length, !0;
		}
	} else {
		let r = e.src.slice(n).match(kr);
		if (r) {
			let n = He(r[0]);
			if (n !== r[0]) {
				if (!t) {
					let t = e.push("text_special", "", 0);
					t.content = n, t.markup = r[0], t.info = "entity";
				}
				return e.pos += r[0].length, !0;
			}
		}
	}
	return !1;
}
function jr(e) {
	let t = {}, n = e.length;
	if (!n) return;
	let r = 0, i = -2, a = [];
	for (let o = 0; o < n; o++) {
		let n = e[o];
		if (a.push(0), (e[r].marker !== n.marker || i !== n.token - 1) && (r = o), i = n.token, n.length = n.length || 0, !n.close) continue;
		t.hasOwnProperty(n.marker) || (t[n.marker] = [
			-1,
			-1,
			-1,
			-1,
			-1,
			-1
		]);
		let s = t[n.marker][(n.open ? 3 : 0) + n.length % 3], c = r - a[r] - 1, l = c;
		for (; c > s; c -= a[c] + 1) {
			let t = e[c];
			if (t.marker === n.marker && t.open && t.end < 0) {
				let r = !1;
				if ((t.close || n.open) && (t.length + n.length) % 3 == 0 && (t.length % 3 != 0 || n.length % 3 != 0) && (r = !0), !r) {
					let r = c > 0 && !e[c - 1].open ? a[c - 1] + 1 : 0;
					a[o] = o - c + r, a[c] = r, n.open = !1, t.end = o, t.close = !1, l = -1, i = -2;
					break;
				}
			}
		}
		l !== -1 && (t[n.marker][(n.open ? 3 : 0) + (n.length || 0) % 3] = l);
	}
}
function Mr(e) {
	let t = e.tokens_meta, n = e.tokens_meta.length;
	jr(e.delimiters);
	for (let e = 0; e < n; e++) {
		let n = t[e]?.delimiters;
		n && jr(n);
	}
}
function Nr(e) {
	let t, n, r = 0, i = e.tokens, a = e.tokens.length;
	for (t = n = 0; t < a; t++) i[t].nesting < 0 && r--, i[t].level = r, i[t].nesting > 0 && r++, i[t].type === "text" && t + 1 < a && i[t + 1].type === "text" ? i[t + 1].content = i[t].content + i[t + 1].content : (t !== n && (i[n] = i[t]), n++);
	t !== n && (i.length = n);
}
var Pr = [
	["text", tr],
	["linkify", ir],
	["newline", ar],
	["escape", sr],
	["backticks", lr],
	["strikethrough", pr.tokenize],
	["emphasis", _r.tokenize],
	["link", vr],
	["image", yr],
	["autolink", Sr],
	["html_inline", Dr],
	["entity", Ar]
], Fr = [
	["balance_pairs", Mr],
	["strikethrough", pr.postProcess],
	["emphasis", _r.postProcess],
	["fragments_join", Nr]
], Ir = class {
	constructor() {
		H(this, "ruler", new W()), H(this, "ruler2", new W()), H(this, "State", $n);
		for (let e = 0; e < Pr.length; e++) this.ruler.push(Pr[e][0], Pr[e][1]);
		for (let e = 0; e < Fr.length; e++) this.ruler2.push(Fr[e][0], Fr[e][1]);
	}
	skipToken(e) {
		let t = e.pos, n = this.ruler.getRules(""), r = n.length, i = e.md.options.maxNesting, a = e.cache;
		if (a[t] !== void 0) {
			e.pos = a[t];
			return;
		}
		let o = !1;
		if (e.level < i) {
			for (let i = 0; i < r; i++) if (e.level++, o = n[i](e, !0), e.level--, o) {
				if (t >= e.pos) throw Error("inline rule didn't increment state.pos");
				break;
			}
		} else e.pos = e.posMax;
		o || e.pos++, a[t] = e.pos;
	}
	tokenize(e) {
		let t = this.ruler.getRules(""), n = t.length, r = e.posMax, i = e.md.options.maxNesting;
		for (; e.pos < r;) {
			let a = e.pos, o = !1;
			if (e.level < i) {
				for (let r = 0; r < n; r++) if (o = t[r](e, !1), o) {
					if (a >= e.pos) throw Error("inline rule didn't increment state.pos");
					break;
				}
			}
			if (o) {
				if (e.pos >= r) break;
			} else e.pending += e.src[e.pos++];
		}
		e.pending && e.pushPending();
	}
	parse(e, t, n, r) {
		let i = new this.State(e, t, n, r);
		this.tokenize(i);
		let a = this.ruler2.getRules(""), o = a.length;
		for (let e = 0; e < o; e++) a[e](i);
	}
}, Lr = {
	default: {
		options: {
			html: !1,
			xhtmlOut: !1,
			breaks: !1,
			langPrefix: "language-",
			linkify: !1,
			typographer: !1,
			quotes: "“”‘’",
			highlight: null,
			maxNesting: 100
		},
		components: {
			core: {},
			block: {},
			inline: {}
		}
	},
	zero: {
		options: {
			html: !1,
			xhtmlOut: !1,
			breaks: !1,
			langPrefix: "language-",
			linkify: !1,
			typographer: !1,
			quotes: "“”‘’",
			highlight: null,
			maxNesting: 20
		},
		components: {
			core: { rules: [
				"normalize",
				"block",
				"strip_references",
				"inline",
				"text_join"
			] },
			block: { rules: ["paragraph"] },
			inline: {
				rules: ["text"],
				rules2: ["balance_pairs", "fragments_join"]
			}
		}
	},
	commonmark: {
		options: {
			html: !0,
			xhtmlOut: !0,
			breaks: !1,
			langPrefix: "language-",
			linkify: !1,
			typographer: !1,
			quotes: "“”‘’",
			highlight: null,
			maxNesting: 20
		},
		components: {
			core: { rules: [
				"normalize",
				"block",
				"strip_references",
				"inline",
				"text_join"
			] },
			block: { rules: [
				"blockquote",
				"code",
				"fence",
				"heading",
				"hr",
				"html_block",
				"lheading",
				"list",
				"reference",
				"paragraph"
			] },
			inline: {
				rules: [
					"autolink",
					"backticks",
					"emphasis",
					"entity",
					"escape",
					"html_inline",
					"image",
					"link",
					"newline",
					"text"
				],
				rules2: [
					"balance_pairs",
					"emphasis",
					"fragments_join"
				]
			}
		}
	}
}, Rr = /^(vbscript|javascript|file|data):/, zr = /^data:image\/(gif|png|jpeg|webp);/, Br = [
	"http:",
	"https:",
	"mailto:"
], J = class {
	validateLink(e) {
		let t = e.trim().toLowerCase();
		return !Rr.test(t) || zr.test(t);
	}
	normalizeLink(e) {
		let t = de(e, !0);
		if (t.hostname && (!t.protocol || Br.indexOf(t.protocol) >= 0)) try {
			t.hostname = bt.toASCII(t.hostname);
		} catch {}
		return t.auth &&= C(t.auth), t.hostname &&= C(t.hostname), t.pathname &&= C(t.pathname), t.search &&= C(t.search), t.hash &&= C(t.hash), ee(t);
	}
	normalizeLinkText(e) {
		let t = de(e, !0);
		if (t.hostname && (!t.protocol || Br.indexOf(t.protocol) >= 0)) try {
			t.hostname = bt.toUnicode(t.hostname);
		} catch {}
		return b(ee(t), b.defaultChars + "%");
	}
	constructor(...e) {
		H(this, "inline", new Ir()), H(this, "block", new Qn()), H(this, "core", new Tn()), H(this, "renderer", new qt()), H(this, "linkify", new Ze()), H(this, "utils", Ct), H(this, "helpers", Object.assign({}, Wt));
		let [t, n] = e;
		typeof t == "string" ? (this.configure(t), n && this.set(n)) : (this.configure("default"), this.set(t || {}));
	}
	set(e) {
		return Object.assign(this.options, e), this;
	}
	configure(e) {
		let t;
		if (typeof e == "string") {
			let n = e;
			if (t = Lr[n], !t) throw Error(`Wrong 'markdown-it' preset "${n}", check name`);
		} else t = e;
		if (!t) throw Error("Wrong `markdown-it` preset, can't be empty");
		t.options && (this.options = { ...t.options });
		let n = t.components;
		if (n) {
			[
				"core",
				"block",
				"inline"
			].forEach((e) => {
				let t = n[e]?.rules;
				t && this[e].ruler.enableOnly(t);
			});
			let e = n.inline?.rules2;
			e && this.inline.ruler2.enableOnly(e);
		}
		return this;
	}
	enable(e, t = !1) {
		let n = [];
		Array.isArray(e) || (e = [e]), [
			"core",
			"block",
			"inline"
		].forEach((t) => {
			n = n.concat(this[t].ruler.enable(e, !0));
		}), n = n.concat(this.inline.ruler2.enable(e, !0));
		let r = e.filter((e) => n.indexOf(e) < 0);
		if (r.length && !t) throw Error(`MarkdownIt. Failed to enable unknown rule(s): ${r}`);
		return this;
	}
	disable(e, t = !1) {
		let n = [];
		Array.isArray(e) || (e = [e]), [
			"core",
			"block",
			"inline"
		].forEach((t) => {
			n = n.concat(this[t].ruler.disable(e, !0));
		}), n = n.concat(this.inline.ruler2.disable(e, !0));
		let r = e.filter((e) => n.indexOf(e) < 0);
		if (r.length && !t) throw Error(`MarkdownIt. Failed to disable unknown rule(s): ${r}`);
		return this;
	}
	use(e, ...t) {
		return e.apply(e, [this, ...t]), this;
	}
	parse(e, t) {
		if (typeof e != "string") throw Error("Input data should be a String");
		let n = new this.core.State(e, this, t);
		return this.core.process(n), n.tokens;
	}
	render(e, t = {}) {
		return this.renderer.render(this.parse(e, t), this.options, t);
	}
	parseInline(e, t) {
		let n = new this.core.State(e, this, t);
		return n.inlineMode = !0, this.core.process(n), n.tokens;
	}
	renderInline(e, t = {}) {
		return this.renderer.render(this.parseInline(e, t), this.options, t);
	}
};
H(J, "Token", U), H(J, "Ruler", W), H(J, "Renderer", qt), H(J, "ParserCore", Tn), H(J, "StateCore", Jt), H(J, "ParserBlock", Qn), H(J, "StateBlock", En), H(J, "ParserInline", Ir), H(J, "StateInline", $n);
var Vr = wt(J);
// node_modules/markdown-it-footnote/index.mjs
function Hr(e, t, n, r) {
	let i = Number(e[t].meta.id + 1).toString(), a = "";
	return typeof r.docId == "string" && (a = `-${r.docId}-`), a + i;
}
function Ur(e, t) {
	let n = Number(e[t].meta.id + 1).toString();
	return e[t].meta.subId > 0 && (n += `:${e[t].meta.subId}`), `[${n}]`;
}
function Wr(e, t, n, r, i) {
	let a = i.rules.footnote_anchor_name(e, t, n, r, i), o = i.rules.footnote_caption(e, t, n, r, i), s = a;
	return e[t].meta.subId > 0 && (s += `:${e[t].meta.subId}`), `<sup class="footnote-ref"><a href="#fn${a}" id="fnref${s}">${o}</a></sup>`;
}
function Gr(e, t, n) {
	return (n.xhtmlOut ? "<hr class=\"footnotes-sep\" />\n" : "<hr class=\"footnotes-sep\">\n") + "<section class=\"footnotes\">\n<ol class=\"footnotes-list\">\n";
}
function Kr() {
	return "</ol>\n</section>\n";
}
function qr(e, t, n, r, i) {
	let a = i.rules.footnote_anchor_name(e, t, n, r, i);
	return e[t].meta.subId > 0 && (a += `:${e[t].meta.subId}`), `<li id="fn${a}" class="footnote-item">`;
}
function Jr() {
	return "</li>\n";
}
function Yr(e, t, n, r, i) {
	let a = i.rules.footnote_anchor_name(e, t, n, r, i);
	return e[t].meta.subId > 0 && (a += `:${e[t].meta.subId}`), ` <a href="#fnref${a}" class="footnote-backref">\u21a9\uFE0E</a>`;
}
function Xr(e) {
	let t = e.helpers.parseLinkLabel, n = e.utils.isSpace;
	e.renderer.rules.footnote_ref = Wr, e.renderer.rules.footnote_block_open = Gr, e.renderer.rules.footnote_block_close = Kr, e.renderer.rules.footnote_open = qr, e.renderer.rules.footnote_close = Jr, e.renderer.rules.footnote_anchor = Yr, e.renderer.rules.footnote_caption = Ur, e.renderer.rules.footnote_anchor_name = Hr;
	function r(e, t, r, i) {
		let a = e.bMarks[t] + e.tShift[t], o = e.eMarks[t];
		if (a + 4 > o || e.src.charCodeAt(a) !== 91 || e.src.charCodeAt(a + 1) !== 94) return !1;
		let s;
		for (s = a + 2; s < o; s++) {
			if (e.src.charCodeAt(s) === 32) return !1;
			if (e.src.charCodeAt(s) === 93) break;
		}
		if (s === a + 2 || s + 1 >= o || e.src.charCodeAt(++s) !== 58) return !1;
		if (i) return !0;
		s++, e.env.footnotes || (e.env.footnotes = {}), e.env.footnotes.refs || (e.env.footnotes.refs = {});
		let c = e.src.slice(a + 2, s - 2);
		e.env.footnotes.refs[`:${c}`] = -1;
		let l = new e.Token("footnote_reference_open", "", 1);
		l.meta = { label: c }, l.level = e.level++, e.tokens.push(l);
		let u = e.bMarks[t], d = e.tShift[t], f = e.sCount[t], p = e.parentType, m = s, h = e.sCount[t] + s - (e.bMarks[t] + e.tShift[t]), g = h;
		for (; s < o;) {
			let t = e.src.charCodeAt(s);
			if (n(t)) t === 9 ? g += 4 - g % 4 : g++;
			else break;
			s++;
		}
		e.tShift[t] = s - m, e.sCount[t] = g - h, e.bMarks[t] = m, e.blkIndent += 4, e.parentType = "footnote", e.sCount[t] < e.blkIndent && (e.sCount[t] += e.blkIndent), e.md.block.tokenize(e, t, r, !0), e.parentType = p, e.blkIndent -= 4, e.tShift[t] = d, e.sCount[t] = f, e.bMarks[t] = u;
		let _ = new e.Token("footnote_reference_close", "", -1);
		return _.level = --e.level, e.tokens.push(_), !0;
	}
	function i(e, n) {
		let r = e.posMax, i = e.pos;
		if (i + 2 >= r || e.src.charCodeAt(i) !== 94 || e.src.charCodeAt(i + 1) !== 91) return !1;
		let a = i + 2, o = t(e, i + 1);
		if (o < 0) return !1;
		if (!n) {
			e.env.footnotes || (e.env.footnotes = {}), e.env.footnotes.list || (e.env.footnotes.list = []);
			let t = e.env.footnotes.list.length, n = [];
			e.md.inline.parse(e.src.slice(a, o), e.md, e.env, n);
			let r = e.push("footnote_ref", "", 0);
			r.meta = { id: t }, e.env.footnotes.list[t] = {
				content: e.src.slice(a, o),
				tokens: n
			};
		}
		return e.pos = o + 1, e.posMax = r, !0;
	}
	function a(e, t) {
		let n = e.posMax, r = e.pos;
		if (r + 3 > n || !e.env.footnotes || !e.env.footnotes.refs || e.src.charCodeAt(r) !== 91 || e.src.charCodeAt(r + 1) !== 94) return !1;
		let i;
		for (i = r + 2; i < n; i++) {
			if (e.src.charCodeAt(i) === 32 || e.src.charCodeAt(i) === 10) return !1;
			if (e.src.charCodeAt(i) === 93) break;
		}
		if (i === r + 2 || i >= n) return !1;
		i++;
		let a = e.src.slice(r + 2, i - 1);
		if (e.env.footnotes.refs[`:${a}`] === void 0) return !1;
		if (!t) {
			e.env.footnotes.list || (e.env.footnotes.list = []);
			let t;
			e.env.footnotes.refs[`:${a}`] < 0 ? (t = e.env.footnotes.list.length, e.env.footnotes.list[t] = {
				label: a,
				count: 0
			}, e.env.footnotes.refs[`:${a}`] = t) : t = e.env.footnotes.refs[`:${a}`];
			let n = e.env.footnotes.list[t].count;
			e.env.footnotes.list[t].count++;
			let r = e.push("footnote_ref", "", 0);
			r.meta = {
				id: t,
				subId: n,
				label: a
			};
		}
		return e.pos = i, e.posMax = n, !0;
	}
	function o(e) {
		let t, n, r, i = !1, a = {};
		if (!e.env.footnotes || (e.tokens = e.tokens.filter(function(e) {
			return e.type === "footnote_reference_open" ? (i = !0, n = [], r = e.meta.label, !1) : e.type === "footnote_reference_close" ? (i = !1, a[":" + r] = n, !1) : (i && n.push(e), !i);
		}), !e.env.footnotes.list)) return;
		let o = e.env.footnotes.list;
		e.tokens.push(new e.Token("footnote_block_open", "", 1));
		for (let n = 0, r = o.length; n < r; n++) {
			let r = new e.Token("footnote_open", "", 1);
			if (r.meta = {
				id: n,
				label: o[n].label
			}, e.tokens.push(r), o[n].tokens) {
				t = [];
				let r = new e.Token("paragraph_open", "p", 1);
				r.block = !0, t.push(r);
				let i = new e.Token("inline", "", 0);
				i.children = o[n].tokens, i.content = o[n].content, t.push(i);
				let a = new e.Token("paragraph_close", "p", -1);
				a.block = !0, t.push(a);
			} else o[n].label && (t = a[`:${o[n].label}`]);
			t && (e.tokens = e.tokens.concat(t));
			let i;
			i = e.tokens[e.tokens.length - 1].type === "paragraph_close" ? e.tokens.pop() : null;
			let s = o[n].count > 0 ? o[n].count : 1;
			for (let t = 0; t < s; t++) {
				let r = new e.Token("footnote_anchor", "", 0);
				r.meta = {
					id: n,
					subId: t,
					label: o[n].label
				}, e.tokens.push(r);
			}
			i && e.tokens.push(i), e.tokens.push(new e.Token("footnote_close", "", -1));
		}
		e.tokens.push(new e.Token("footnote_block_close", "", -1));
	}
	e.block.ruler.before("reference", "footnote_def", r, { alt: ["paragraph", "reference"] }), e.inline.ruler.after("image", "footnote_inline", i), e.inline.ruler.after("footnote_inline", "footnote_ref", a), e.core.ruler.after("inline", "footnote_tail", o);
}
// src/addons/markdown/parse.ts
var Zr = [
	"gfm",
	"highlight",
	"math",
	"copy",
	"vars",
	"toc",
	"anchors"
], Qr = [
	"gfm",
	"copy",
	"anchors"
];
function $r(e) {
	let t = String(e ?? "").split(/[\s,]+/).map((e) => e.trim().toLowerCase()).filter(Boolean), n = [], r = [];
	for (let e of t) Zr.includes(e) ? n.includes(e) || n.push(e) : r.push(e);
	return {
		features: n,
		unknown: r
	};
}
function ei(e, t) {
	let n = String(e ?? "").trim();
	if (!n || /[\u0000-\u001f\u007f]/.test(n)) return null;
	let r = /^([a-z][a-z0-9+.-]*):/i.exec(n)?.[1]?.toLowerCase();
	return t === "image" ? r === "https" || r === "blob" || r === "data" && /^data:image\/(png|jpe?g|gif|webp|avif);/i.test(n) ? n : null : r ? r === "https" || r === "http" || r === "mailto" ? n : null : n.startsWith("//") ? null : n;
}
function ti(e) {
	let t = e.trim();
	if (t === "" || t === "~" || t === "null") return null;
	if (t === "true") return !0;
	if (t === "false") return !1;
	if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
	if (t.startsWith("\"") && t.endsWith("\"") && t.length >= 2 || t.startsWith("'") && t.endsWith("'") && t.length >= 2) {
		let e = t.slice(1, -1);
		return t[0] === "\"" ? e.replace(/\\"/g, "\"").replace(/\\n/g, "\n") : e.replace(/''/g, "'");
	}
	if (t.startsWith("[") && t.endsWith("]")) {
		let e = t.slice(1, -1).trim();
		return e ? e.split(",").map((e) => ti(e)) : [];
	}
	return t.replace(/\s+#.*$/, "");
}
function ni(e) {
	let t = {}, n = null;
	for (let r of e.split(/\r?\n/)) {
		if (!r.trim() || r.trim().startsWith("#")) continue;
		let e = /^\s+-\s*(.*)$/.exec(r) ?? (n ? /^-\s*(.*)$/.exec(r) : null);
		if (e && n) {
			t[n].push(ti(e[1]));
			continue;
		}
		let i = /^([A-Za-z_][\w.-]{0,63})\s*:(.*)$/.exec(r);
		if (!i) {
			n = null;
			continue;
		}
		if (Object.keys(t).length >= 100) break;
		let [, a, o] = i;
		a === "__proto__" || a === "constructor" || a === "prototype" ? n = null : o.trim() === "" ? (t[a] = [], n = a) : (t[a] = ti(o), n = null);
	}
	return t;
}
function ri(e) {
	let t = /^---[ \t]*\r?\n([\s\S]*?)\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/.exec(e);
	return t ? {
		frontmatter: ni(t[1]),
		body: e.slice(t[0].length),
		offset: t[0].length
	} : {
		frontmatter: null,
		body: e,
		offset: 0
	};
}
var ii = /\{\{\s*([A-Za-z_][\w.-]{0,63})\s*(?:\|([^{}\n]{0,500}))?\}\}/g, ai = 1e4;
function oi(e) {
	return e.replace(/\\\{\{/g, "{");
}
function Y(e) {
	return e.split("{").join("{{").split("").join("{");
}
function si(e) {
	let t = {};
	if (!e || typeof e != "object" || Array.isArray(e)) return t;
	for (let [n, r] of Object.entries(e)) r != null && typeof r != "object" && (t[n] = String(r).slice(0, ai));
	return t;
}
function ci(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e.matchAll(ii)) {
		let e = r[1], i = r[2] === void 0 ? null : r[2].trim(), a = n.get(e);
		if (a) {
			a.default === null && i !== null && (a.default = i);
			continue;
		}
		if (n.size >= 100) break;
		let o = Object.prototype.hasOwnProperty.call(t, e) ? t[e] : null;
		n.set(e, {
			name: e,
			default: i,
			value: o,
			filled: o !== null && o !== ""
		});
	}
	return [...n.values()];
}
function li(e, t, n) {
	let r = Object.prototype.hasOwnProperty.call(n, e) ? n[e] : void 0;
	return r !== void 0 && r !== "" ? r : t;
}
function ui(e, t, n) {
	return Y(n ? e.replace(ii, (e, n, r) => {
		let i = li(n, r === void 0 ? null : r.trim(), t);
		return i === null ? `{{${n}}}` : i;
	}) : e);
}
function di(e) {
	let t = [], n = 0;
	for (let r of e.matchAll(ii)) {
		let i = r.index ?? 0;
		i > n && t.push(e.slice(n, i)), t.push({
			name: r[1],
			default: r[2] === void 0 ? null : r[2].trim()
		}), n = i + r[0].length;
	}
	return n < e.length && t.push(e.slice(n)), t;
}
function fi(e) {
	e.inline.ruler.after("escape", "math_inline", ((e, t) => {
		let { src: n, pos: r, posMax: i } = e;
		if (n.charCodeAt(r) !== 36 || n.charCodeAt(r + 1) === 36) return !1;
		let a = n[r + 1];
		if (!a || /\s/.test(a)) return !1;
		let o = r + 1;
		for (; o <= i;) {
			if (o = n.indexOf("$", o), o < 0 || o > i) return !1;
			if (n[o - 1] === "\\") o++;
			else break;
		}
		if (o === r + 1 || /\s/.test(n[o - 1]) || /\d/.test(n[o + 1] ?? "")) return !1;
		if (!t) {
			let t = e.push("math_inline", "math", 0);
			t.content = n.slice(r + 1, o), t.markup = "$";
		}
		return e.pos = o + 1, !0;
	})), e.block.ruler.before("fence", "math_block", ((e, t, n, r) => {
		let i = e.bMarks[t] + e.tShift[t], a = e.eMarks[t];
		if (e.sCount[t] - e.blkIndent >= 4 || e.src.slice(i, i + 2) !== "$$") return !1;
		let o = e.src.slice(i + 2, a);
		if (r) return !0;
		let s = "", c = t, l = !1, u = /^(.*)\$\$\s*$/.exec(o);
		if (u && o.trim().length > 2) s = u[1], l = !0;
		else for (s = o, c = t + 1; c < n; c++) {
			let t = e.bMarks[c] + e.tShift[c], n = e.eMarks[c], r = e.src.slice(t, n);
			if (e.sCount[c] < e.blkIndent && r) break;
			let i = /^(.*)\$\$\s*$/.exec(r);
			if (i) {
				s += (s ? "\n" : "") + i[1], l = !0;
				break;
			}
			s += (s ? "\n" : "") + e.src.slice(e.bMarks[c], n);
		}
		let d = l ? c + 1 : c;
		e.line = d;
		let f = e.push("math_block", "math", 0);
		return f.block = !0, f.content = s.trim(), f.map = [t, d], f.markup = "$$", f.meta = { closed: l }, !0;
	}), { alt: [
		"paragraph",
		"reference",
		"blockquote",
		"list"
	] });
}
var pi = /* @__PURE__ */ new Map();
function mi(e) {
	let t = e.includes("gfm"), n = e.includes("math"), r = `${t}|${n}`, i = pi.get(r);
	return i || (i = Vr("default", {
		html: !1,
		linkify: t,
		typographer: !1,
		breaks: !1
	}), t || i.disable(["table", "strikethrough"]), t && i.use(Xr), n && i.use(fi), i.validateLink = () => !0, pi.set(r, i), i);
}
function hi(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return (t >>> 0).toString(36);
}
function gi(e) {
	let t = [0];
	for (let n = 0; n < e.length; n++) e.charCodeAt(n) === 10 && t.push(n + 1);
	return t;
}
function _i(e, t, n) {
	let r = gi(t), i = [], a = [], o = 0;
	for (let t of e) o === 0 && (a = []), a.push(t), o += t.nesting, o === 0 && i.push({
		tokens: a,
		line: a[0].map ? a[0].map[0] : null
	});
	return o !== 0 && a.length && i.push({
		tokens: a,
		line: a[0].map ? a[0].map[0] : null
	}), i.map((e, a) => {
		let o = e.line === null ? t.length : r[e.line] ?? t.length, s = i.slice(a + 1).find((e) => e.line !== null)?.line, c = s == null ? t.length : r[s] ?? t.length, l = e.line === null ? e.tokens.map((e) => e.type + e.content).join("|") : t.slice(o, c);
		return {
			key: `${n + o}:${hi(l)}${e.line === null ? `:${a}` : ""}`,
			start: n + o,
			tokens: e.tokens
		};
	});
}
var vi = class {
	constructor() {
		this.src = "", this.key = "", this.stable = [], this.hot = [], this.hotStart = 0, this.refs = {}, this.incr = !1, this.fullParses = 0, this.partialParses = 0;
	}
	get blocks() {
		return this.hot.length ? this.stable.concat(this.hot) : this.stable;
	}
	update(e, t, n) {
		let r = `${t.includes("gfm")}|${t.includes("math")}`;
		if (e === this.src && r === this.key && n === this.incr) return this.blocks;
		let i = mi(t), a = n && this.incr && r === this.key && this.src && e.startsWith(this.src) && e.length >= this.hotStart;
		if (!a) {
			if (this.key = r, this.src = e, this.fullParses++, this.incr = n, !n) {
				let t = {}, n = _i(i.parse(e, t), e, 0);
				return this.stable = n, this.hot = [], this.hotStart = e.length, this.refs = { ...t.references ?? {} }, this.stable;
			}
			this.stable = [], this.refs = {}, this.hotStart = 0;
		}
		this.src = e, a && this.partialParses++;
		let o = e.slice(this.hotStart), s = { references: { ...this.refs } }, c = i.parse(o, s), l = c.findIndex((e) => e.type === "footnote_block_open");
		l >= 0 && (c = c.slice(0, l));
		let u = _i(c, o, this.hotStart);
		if (this.refs = {
			...this.refs,
			...s.references ?? {}
		}, u.length > 1) {
			let e = u[u.length - 1];
			this.stable = this.stable.concat(u.slice(0, -1)), this.hot = [e], this.hotStart = e.start;
		} else this.hot = u;
		return this.blocks;
	}
	reset() {
		this.src = "", this.key = "", this.stable = [], this.hot = [], this.hotStart = 0, this.refs = {}, this.incr = !1;
	}
};
function yi(e) {
	return e.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/[\s-]+/g, "-").replace(/^-|-$/g, "") || "section";
}
function bi(e) {
	if (!e) return "";
	if (!e.children) return Y(e.content);
	let t = "";
	for (let n of e.children) n.type === "text" || n.type === "code_inline" || n.type === "text_special" || n.type === "math_inline" ? t += n.content : n.type === "softbreak" || n.type === "hardbreak" ? t += " " : n.type === "image" && (t += bi(n));
	return Y(t);
}
function xi(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = [], a = [], o = [], s = null;
	for (let c of e) {
		let e = c.tokens;
		for (let c = 0; c < e.length; c++) {
			let l = e[c];
			if (l.type === "heading_open") {
				let a = bi(e[c + 1]), o = (t ? `${t}-` : "") + yi(a), u = (r.get(o) ?? 0) + 1;
				r.set(o, u);
				let d = u === 1 ? o : `${o}-${u}`;
				l.meta = {
					...l.meta ?? {},
					slug: d
				};
				let f = Math.min(6, Number(l.tag.slice(1)) + n);
				s === null && l.tag === "h1" && (s = a), i.push({
					level: f,
					text: a,
					id: d
				});
			} else if (l.type === "fence" || l.type === "code_block") {
				let e = Y(l.info ?? "").trim(), t = Y(l.content.replace(/\n$/, ""));
				a.push({
					index: a.length,
					lang: e.split(/\s+/)[0] || null,
					info: e,
					text: t,
					lines: t ? t.split("\n").length : 0
				});
			} else if (l.type === "inline" && l.children) {
				let e = l.children;
				for (let t = 0; t < e.length; t++) {
					if (e[t].type !== "link_open") continue;
					let n = ei(String(e[t].attrGet("href") ?? ""), "link"), r = "";
					for (let n = t + 1; n < e.length && e[n].type !== "link_close"; n++) (e[n].type === "text" || e[n].type === "code_inline") && (r += e[n].content);
					n && o.push({
						text: Y(r),
						href: n,
						external: /^(https?|mailto):/i.test(n)
					});
				}
			}
		}
	}
	return {
		toc: i,
		code: a,
		links: o,
		h1: s
	};
}
function Si(e) {
	return e.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)?.length ?? 0;
}
function Ci(e) {
	let t = e.replace(/^\s*\n/, "").replace(/\s+$/, "").split("\n"), n = Math.min(...t.filter((e) => e.trim()).map((e) => /^[ \t]*/.exec(e)[0].length));
	return Number.isFinite(n) && n > 0 ? t.map((e) => e.slice(n)).join("\n") : t.join("\n");
}
// src/addons/markdown/engines.ts
var wi = "1.30.0", Ti = "0.19.1", Ei = `https://cdn.jsdelivr.net/npm/prismjs@${wi}/components/prism-`, Di = `https://cdn.jsdelivr.net/npm/katex@${Ti}/dist/katex.min.js`, Oi = "sha384-a1WQdjRj162i159OYq041X6I4K8NenkrI09LlPmiHg0YOb7CR+wJOraXwK9abpnE", ki = {
	core: { sri: "sha384-zLRFO4dwowZvh8kzutOb5AWhH7f39HeJp+N7PtHF1SQtTBnifRx0AtmvTYs3F4YV" },
	markup: { sri: "sha384-HkMr0bZB9kBW4iVtXn6nd35kO/L/dQtkkUBkL9swzTEDMdIe5ExJChVDSnC79aNA" },
	css: { sri: "sha384-0mV13Neu0xhJFylI+HV43C+XiR13bGSeL7D0/7e6hK7sJgvyvK6HVjeQwmvXTstY" },
	clike: { sri: "sha384-7LHwxHIDSHTBleLmgDWZbC/IMJsfYfFVOihKhvsrxYW4j47YQcRwZja4ToFE3bA8" },
	javascript: {
		sri: "sha384-D44bgYYKvaiDh4cOGlj1dbSDpSctn2FSUj118HZGmZEShZcO2v//Q5vvhNy206pp",
		requires: ["clike"]
	},
	typescript: {
		sri: "sha384-PeOqKNW/piETaCg8rqKFy+Pm6KEk7e36/5YZE5XO/OaFdO+/Aw3O8qZ9qDPKVUgx",
		requires: ["javascript"]
	},
	jsx: {
		sri: "sha384-nnKpKrv4RkNTjD3hNwkWsmHW8LBti5JWyAWAgeo8iC4QkFQn2Yn2Kj4mOTTNoI9V",
		requires: ["markup", "javascript"]
	},
	tsx: {
		sri: "sha384-ZzE8Y/KUKzSD+AEsQQvM2PdJSEVs/T/6LE/nSetJ0ReWEE/ZgpKNBSUkTRI3Dc7E",
		requires: ["jsx", "typescript"]
	},
	json: { sri: "sha384-RhrmFFMb0ZCHImjFMpR/UE3VEtIVTCtNrtKQqXCzqXZNJala02N3UbVhi+qzw3CY" },
	scss: {
		sri: "sha384-kRWiSF1UhVO7HGkpK3GX+OGmVHxBjCBwRxc9EIP3tqScIgDEAizIeCWds1M6ratq",
		requires: ["css"]
	},
	bash: { sri: "sha384-9WmlN8ABpoFSSHvBGGjhvB3E/D8UkNB9HpLJjBQFC2VSQsM1odiQDv4NbEo+7l15" },
	python: { sri: "sha384-WJdEkJKrbsqw0evQ4GB6mlsKe5cGTxBOw4KAEIa52ZLB7DDpliGkwdme/HMa5n1m" },
	"markup-templating": {
		sri: "sha384-LMCbF6eKAywctm2tlnguxYpyYDf0/Z3ecx60ugk8J/pydfawrC24sn2gumP8MWBN",
		requires: ["markup"]
	},
	php: {
		sri: "sha384-+grZ1BKjM0uVvu5qwWIjfNJct1eZpnnIv7QAo1Qva9uEWA584H7dSk7sZSgwbvT7",
		requires: ["markup-templating"]
	},
	sql: { sri: "sha384-/MKWdycCDliku23mP5sYXbZNuXrzgmQO/jsVxwPFn99dVOaXRyKsqDjarqpueGAp" },
	yaml: { sri: "sha384-AKAiycghK0jDCjD+aavMHzDkLzRR7Yzcwh3+xL/295cvyVMe+cxQfyQC8xxGGcI8" },
	markdown: {
		sri: "sha384-s888ApkYHxfPsp8n81g77Unl/0XYnYltLvWbwqKHcheRE8/dZPlT4IjW3mRGv/Hd",
		requires: ["markup"]
	},
	diff: { sri: "sha384-5MjMyjeLq48jKCQkz3wbIdVG8+jWbG3Dlh9oy9LkluQL7zDQghWEa+UYZiYi5qRJ" },
	c: {
		sri: "sha384-gaD4ncierlmWk42Z3BmTp37/z+Dqt8V4Wf74UjTvFeo+M+SgnEI6Ysd98pWhksQv",
		requires: ["clike"]
	},
	cpp: {
		sri: "sha384-NiOrAquf32LSG3Vuig99LKS03EZPUuM8a51NOp+XXsqx08hUVo3wbNWALY7K/2J8",
		requires: ["c"]
	},
	java: {
		sri: "sha384-DioAMZB4yk91W6LuFit5wJDh8c5Ov09f/MBvja94y0PodMqTpTZeBeejqpRUru7D",
		requires: ["clike"]
	},
	rust: { sri: "sha384-JyDgFjMbyrE/TGiEUSXW3CLjQOySrsoiUNAlXTFdIsr/XUfaB7E+eYlR+tGQ9bCO" },
	go: {
		sri: "sha384-YxCco6ByOY5rJ3jD18514fa8w5so07zigIyV6tZa3CWSE5vYrbDSuFkZ5zOknnZ6",
		requires: ["clike"]
	},
	glsl: {
		sri: "sha384-pVTxhwiBtNI5Ft7QtXG/tusDcSM4EdV8GKzHytqK5M+rMWbpPRCvDGqjoF70fa21",
		requires: ["c"]
	},
	csharp: {
		sri: "sha384-nMKYzg6yfy0qgpaRpVhHvZp0gT5sgvmZYlFC0XAKZSp+zFUB9rE6zsdmIEiou4bV",
		requires: ["clike"]
	},
	ini: { sri: "sha384-IzgZExoq7muPnVEjP/MVubbALJ4d+D++YULBQxvKKWLSoXut91gFAg36n+5WAFf6" },
	toml: { sri: "sha384-Uh6n44GRSQeQSMIIfAjlbqojWR7F5KALTHNsspuLDrNCsXpDPRdZbJ5A42AP/cA4" },
	docker: { sri: "sha384-44ggPevoK6FC5kDMdbbWoMCAFkSCwaRoXXtKMkslR2lf8Ra3OSzCRrFIyeK+TQBi" }
}, Ai = {
	js: "javascript",
	javascript: "javascript",
	mjs: "javascript",
	cjs: "javascript",
	ts: "typescript",
	typescript: "typescript",
	jsx: "jsx",
	tsx: "tsx",
	html: "markup",
	xml: "markup",
	svg: "markup",
	markup: "markup",
	vue: "markup",
	css: "css",
	scss: "scss",
	json: "json",
	jsonc: "json",
	json5: "json",
	sh: "bash",
	bash: "bash",
	shell: "bash",
	zsh: "bash",
	console: "bash",
	py: "python",
	python: "python",
	php: "php",
	sql: "sql",
	yaml: "yaml",
	yml: "yaml",
	md: "markdown",
	markdown: "markdown",
	diff: "diff",
	patch: "diff",
	c: "c",
	h: "c",
	cpp: "cpp",
	"c++": "cpp",
	hpp: "cpp",
	java: "java",
	rust: "rust",
	rs: "rust",
	go: "go",
	glsl: "glsl",
	frag: "glsl",
	vert: "glsl",
	wgsl: "glsl",
	cs: "csharp",
	csharp: "csharp",
	ini: "ini",
	toml: "toml",
	dockerfile: "docker",
	docker: "docker"
};
function ji(e) {
	return e ? Ai[e.toLowerCase()] ?? null : null;
}
var Mi = Object.keys(Ai);
function Ni(e, t) {
	return new Promise((n, r) => {
		let i = document.createElement("script");
		i.src = e, i.integrity = t, i.crossOrigin = "anonymous", i.async = !1, i.onload = () => n(), i.onerror = () => r(/* @__PURE__ */ Error(`Chargement impossible : ${e}`)), document.head.appendChild(i);
	});
}
var Pi = null, Fi = null;
function Ii(e) {
	Pi = e, X = null, Ri.clear();
}
function Li(e) {
	Fi = e, Z = null;
}
var X = null, Ri = /* @__PURE__ */ new Map();
function zi() {
	return Pi ?? window.Prism;
}
function Bi() {
	return Pi ? Promise.resolve(Pi) : (X ??= (async () => {
		let e = window;
		e.Prism = e.Prism ?? {}, e.Prism.manual = !0, e.Prism.tokenize || await Ni(`${Ei}core.min.js`, ki.core.sri);
		let t = zi();
		if (!t?.tokenize) throw Error("Prism indisponible");
		return t;
	})(), X.catch(() => {
		X = null;
	}), X);
}
function Vi(e) {
	let t = Ri.get(e);
	return t || (t = (async () => {
		let t = await Bi();
		for (let t of ki[e]?.requires ?? []) await Vi(t);
		if (t.languages[e]) return;
		let n = ki[e];
		if (!n) throw Error(`Langage inconnu : ${e}`);
		await Ni(`${Ei}${e}.min.js`, n.sri);
	})(), t.catch(() => Ri.delete(e)), Ri.set(e, t), t);
}
function Hi(e) {
	let t = zi();
	return t?.tokenize ? t.languages[e] ?? null : null;
}
function Ui(e, t) {
	let n = Hi(t), r = zi();
	return n && r ? r.tokenize(e, n) : null;
}
function Wi(e) {
	return Hi(e) ? Promise.resolve() : Vi(e);
}
var Z = null;
function Gi() {
	return Fi ?? window.katex ?? null;
}
function Ki() {
	let e = Gi();
	return e ? Promise.resolve(e) : (Z ??= Ni(Di, Oi).then(() => {
		let e = Gi();
		if (!e) throw Error("KaTeX indisponible");
		return e;
	}), Z.catch(() => {
		Z = null;
	}), Z);
}
var qi = {
	output: "mathml",
	throwOnError: !1,
	trust: !1,
	strict: "ignore",
	maxSize: 50,
	maxExpand: 500
};
// src/addons/markdown/render.ts
function Ji(e) {
	let t = [], n = [t];
	for (let t of e) {
		let e = n[n.length - 1];
		if (t.nesting === 1) {
			let r = {
				t,
				kids: []
			};
			e.push(r), n.push(r.kids);
		} else t.nesting === -1 ? n.length > 1 && n.pop() : e.push({
			t,
			kids: []
		});
	}
	return t;
}
var Yi = /^\[([ xX])\][ \t]/;
function Xi(e, t) {
	return Math.max(1, Math.min(6, Number(e.slice(1)) + t));
}
function Zi(e, t, i, a) {
	let o = a.anchors && t ? n`<a class="anchor" href="#${t}" aria-label="Lien vers cette section"></a>` : r;
	switch (e) {
		case 1: return n`<h1 id=${t} part="heading h1">${i}${o}</h1>`;
		case 2: return n`<h2 id=${t} part="heading h2">${i}${o}</h2>`;
		case 3: return n`<h3 id=${t} part="heading h3">${i}${o}</h3>`;
		case 4: return n`<h4 id=${t} part="heading h4">${i}${o}</h4>`;
		case 5: return n`<h5 id=${t} part="heading h5">${i}${o}</h5>`;
		default: return n`<h6 id=${t} part="heading h6">${i}${o}</h6>`;
	}
}
function Qi(e) {
	let t = e.kids.reduce((e, t) => e + String(t.t.content ?? "").length, 0);
	return t > 0 && t <= 24 ? "short" : r;
}
function $i(e) {
	let t = /text-align:\s*(left|right|center)/.exec(String(e.attrGet("style") ?? ""));
	return t ? `text-align:${t[1]}` : r;
}
function ea(e, t) {
	return !t.vars || !e.includes("{{") ? Y(e) : di(e).map((e) => {
		if (typeof e == "string") return Y(e);
		let r = li(e.name, e.default, t.values);
		return r === null ? n`<span class="var missing" part="var" data-var=${e.name} title="Variable ${e.name} sans valeur">${e.name}</span>` : n`<span class="var" part="var" data-var=${e.name} title="Variable ${e.name}">${r}</span>`;
	});
}
function ta(e, t, n) {
	let r = `${e.idPrefix ? `${e.idPrefix}-` : ""}${n}${t.id + 1}`;
	return t.subId ? `${r}-${t.subId}` : r;
}
function na(e, t) {
	return e.map((e) => ra(e, t));
}
function ra(e, t) {
	let i = e.t, a = () => na(e.kids, t);
	switch (i.type) {
		case "text": return ea(i.content, t);
		case "text_special": return i.content === "" ? "{" : Y(i.content);
		case "softbreak": return "\n";
		case "hardbreak": return n`<br />`;
		case "code_inline": return n`<code part="code-inline">${ea(i.content, t)}</code>`;
		case "em_open": return n`<em>${a()}</em>`;
		case "strong_open": return n`<strong>${a()}</strong>`;
		case "s_open": return n`<s>${a()}</s>`;
		case "link_open": {
			let e = ei(String(i.attrGet("href") ?? ""), "link");
			if (!e) return a();
			let o = i.attrGet("title");
			return /^(https?|mailto):/i.test(e) ? n`<a href=${e} title=${o ?? r} target=${t.linkTarget} rel="noopener noreferrer">${a()}</a>` : n`<a href=${e} title=${o ?? r}>${a()}</a>`;
		}
		case "image": {
			let e = bi(i), t = ei(String(i.attrGet("src") ?? ""), "image");
			if (!t) return e ? `[${e}]` : r;
			let a = i.attrGet("title");
			return n`<img src=${t} alt=${e} title=${a ?? r} loading="lazy" decoding="async" referrerpolicy="no-referrer" part="image" />`;
		}
		case "math_inline": return t.math ? n`<span class="math" part="math" ${u(t.mathRef(i.content, !1))}></span>` : `$${i.content}$`;
		case "footnote_ref": {
			let e = i.meta;
			return n`<sup class="footnote-ref"><a href="#${ta(t, { id: e.id }, "fn")}" id=${ta(t, e, "fnref")}>[${e.id + 1}]</a></sup>`;
		}
		default: return e.kids.length ? a() : i.content ? Y(i.content) : r;
	}
}
function ia(e) {
	if (typeof e == "string") return e;
	if (Array.isArray(e)) return e.map((e) => ia(e));
	let t = e.alias ? Array.isArray(e.alias) ? e.alias : [e.alias] : [], r = [
		"token",
		e.type,
		...t
	].map((e) => e.replace(/[^\w-]/g, "")).join(" ");
	return n`<span class=${r}>${ia(e.content)}</span>`;
}
function aa(e, t) {
	let i = Y(e.info ?? "").trim().split(/\s+/)[0] || "", a = e.content.replace(/\n$/, ""), o = t.vars && new RegExp(ii.source).test(a), s = Y(a);
	if (o) s = ea(a, t);
	else if (t.highlight && i) {
		let e = ji(i);
		if (e) {
			let n = Ui(Y(a), e);
			n ? s = ia(n) : t.requestLanguage(e);
		}
	}
	let c = i ? `language-${i.replace(/[^\w+-]/g, "")}` : "", l = t.copy ? n`<button type="button" class="copy" part="copy-button" aria-label="Copier le code"
        @click=${(e) => t.onCopy(ui(a, t.values, t.vars), e.currentTarget)}>
        <span class="l-copy">Copier</span><span class="l-done">Copié</span></button>` : r;
	return n`<div class="code" part="code">${i || t.copy ? n`<div class="code-head"><span class="lang">${i}</span>${l}</div>` : r}<pre><code class=${c}>${s}</code></pre></div>`;
}
function oa(e, t) {
	let r = e.kids[0], i = r?.t.type === "paragraph_open" ? r.kids[0] : void 0, a = i?.t.type === "inline" ? i.t.children?.[0] : void 0, o = a && a.type === "text" ? Yi.exec(a.content) : null;
	if (!o || !i || !a) return n`<li>${la(e.kids, t)}</li>`;
	let s = o[1] !== " ", c = la(e.kids.slice(1), t), l = i.t.children ?? [], u = na(Ji([{
		...a,
		content: a.content.slice(o[0].length)
	}, ...l.slice(1)]), t);
	return n`<li class="task"><label><input type="checkbox" disabled .checked=${s} /> <span>${u}</span></label>${c}</li>`;
}
function sa(e, t) {
	let i = e.t, a = () => la(e.kids, t);
	switch (i.type) {
		case "paragraph_open": return i.hidden ? a() : n`<p>${a()}</p>`;
		case "inline": return na(Ji(i.children ?? []), t);
		case "heading_open": return Zi(Xi(i.tag, t.headingOffset), String(i.meta?.slug ?? ""), a(), t);
		case "blockquote_open": return n`<blockquote part="blockquote">${a()}</blockquote>`;
		case "bullet_list_open": return n`<ul class=${e.kids.some((e) => e.t.type === "list_item_open" && ca(e)) ? "tasks" : ""}>${a()}</ul>`;
		case "ordered_list_open": {
			let e = Number(i.attrGet("start") ?? 1);
			return n`<ol start=${Number.isFinite(e) && e !== 1 ? e : r}>${a()}</ol>`;
		}
		case "list_item_open": return oa(e, t);
		case "table_open": return n`<div class="table" part="table"><table>${a()}</table></div>`;
		case "thead_open": return n`<thead>${a()}</thead>`;
		case "tbody_open": return n`<tbody>${a()}</tbody>`;
		case "tr_open": return n`<tr>${a()}</tr>`;
		case "th_open": return n`<th scope="col" class=${Qi(e)} style=${$i(i)}>${a()}</th>`;
		case "td_open": return n`<td class=${Qi(e)} style=${$i(i)}>${a()}</td>`;
		case "hr": return n`<hr />`;
		case "fence":
		case "code_block": return aa(i, t);
		case "math_block": return t.math ? n`<div class="math-block" part="math" ${u(t.mathRef(i.content, !0))}></div>` : n`<p>$$${i.content}$$</p>`;
		case "footnote_block_open": return n`<section class="footnotes" role="doc-endnotes" part="footnotes"><hr /><ol>${a()}</ol></section>`;
		case "footnote_open": return n`<li id=${ta(t, i.meta, "fn")}>${a()}</li>`;
		case "footnote_anchor": {
			let e = i.meta;
			return n` <a href="#${ta(t, e, "fnref")}" class="footnote-backref" aria-label="Retour au texte">↩︎</a>`;
		}
		default: return e.kids.length ? a() : i.content ? n`<p>${Y(i.content)}</p>` : r;
	}
}
function ca(e) {
	let t = e.kids[0], n = (t?.t.type === "paragraph_open" ? t.kids[0] : void 0)?.t.children?.[0];
	return !!n && n.type === "text" && Yi.test(n.content);
}
function la(e, t) {
	return e.map((e) => sa(e, t));
}
function ua(e, t) {
	return la(Ji(e), t);
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function Q(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/markdown/markdown.ts
var da = 2e5, fa = 2e6, pa = [
	"copy",
	"copy-rendered",
	"scroll-to",
	"refresh"
];
function ma(e, t = fa) {
	let n = e && typeof e == "object" && !Array.isArray(e) ? e : {}, r = {}, i = [], a = (e) => n[e] !== void 0 && n[e] !== null;
	if (a("text") && ((typeof n.text == "string" || typeof n.text == "number") && String(n.text).length <= t ? r.text = String(n.text) : i.push("text")), a("features")) {
		let e = Array.isArray(n.features) ? n.features.join(" ") : n.features, { features: t, unknown: a } = $r(e);
		typeof e == "string" && !a.length ? r.features = t : i.push("features");
	}
	if (a("linkTarget") && (n.linkTarget === "_blank" || n.linkTarget === "_self" ? r.linkTarget = n.linkTarget : i.push("linkTarget")), a("headingOffset")) {
		let e = typeof n.headingOffset == "boolean" ? void 0 : _(n.headingOffset, 0, 5);
		e === void 0 ? i.push("headingOffset") : r.headingOffset = Math.round(e);
	}
	return a("streaming") && (typeof n.streaming == "boolean" ? r.streaming = n.streaming : i.push("streaming")), {
		settings: r,
		invalid: i
	};
}
function ha(e) {
	if (typeof e == "string") return {
		text: e,
		done: null
	};
	if (typeof e == "number") return {
		text: String(e),
		done: null
	};
	if (e && typeof e == "object" && !Array.isArray(e)) {
		let t = e;
		if (typeof t.text == "string" || typeof t.text == "number") return {
			text: String(t.text),
			done: typeof t.done == "boolean" ? t.done : null
		};
	}
	return null;
}
var ga = (e) => typeof requestAnimationFrame == "function" ? requestAnimationFrame(e) : setTimeout(e, 16), _a = (e) => {
	typeof cancelAnimationFrame == "function" && cancelAnimationFrame(e), clearTimeout(e);
}, $ = class extends e {
	constructor(...e) {
		super(...e), this.text = "", this.source = "", this.src = "", this.refresh = 0, this.streaming = !1, this.features = Qr.join(" "), this.vars = "", this.linkTarget = "_blank", this.headingOffset = 0, this.maxLength = da, this.control = "", this.params = "", this.outDataProvider = "", this.announce = "", this.doc = new vi(), this.blocks = [], this.slotText = "", this.dpText = null, this.remoteText = null, this.remoteLoading = !1, this.remoteError = null, this.values = {}, this.live = {}, this.liveInvalid = [], this.unsubs = [], this.trigger = new g(), this.lastAction = null, this.frame = 0, this.refreshTimer = null, this.fetchSeq = 0, this.lastPublish = 0, this.publishTimer = null, this.cache = /* @__PURE__ */ new Map(), this.cacheVersion = "", this.engineVersion = 0, this.pendingLangs = /* @__PURE__ */ new Set(), this.mathDone = /* @__PURE__ */ new WeakMap(), this.stateCache = null, this.body = "", this.protectedBody = "", this.frontmatter = null, this.truncated = !1, this.extracted = {
			toc: [],
			code: [],
			links: [],
			h1: null
		}, this.listenKey = null, this.remoteKey = null, this.onClick = (e) => {
			let t = e.composedPath().find((e) => e instanceof HTMLAnchorElement)?.getAttribute("href") ?? "";
			!t.startsWith("#") || t.length < 2 || (e.preventDefault(), this.scrollToId(decodeURIComponent(t.slice(1))));
		};
	}
	static {
		this.styles = t`
    :host {
      display: block;
      color: var(--sc-base-content, #1f2937);
      font-family: var(--sc-font-family-base, system-ui, sans-serif);
      line-height: 1.6;
      max-width: var(--sc-markdown-measure, 72ch);
      overflow-wrap: anywhere;
    }
    :host([hidden]) { display: none; }
    .root > :first-child { margin-top: 0; }
    .root > :last-child { margin-bottom: 0; }
    h1, h2, h3, h4, h5, h6 {
      font-family: var(--sc-font-family-headings, inherit);
      line-height: 1.25;
      margin: 1.6em 0 0.6em;
      scroll-margin-top: var(--sc-markdown-scroll-offset, 1rem);
    }
    h1 { font-size: 2em; } h2 { font-size: 1.5em; } h3 { font-size: 1.25em; } h4 { font-size: 1.05em; }
    h5, h6 { font-size: 1em; }
    .anchor { margin-left: 0.4em; color: var(--sc-base-400, #9ca3af); text-decoration: none; opacity: 0; transition: opacity 0.15s; }
    .anchor::before { content: "#"; }
    h1:hover .anchor, h2:hover .anchor, h3:hover .anchor, h4:hover .anchor, h5:hover .anchor, h6:hover .anchor, .anchor:focus { opacity: 1; }
    p, ul, ol, blockquote, .table, .code, .math-block { margin: 0 0 1em; }
    a { color: var(--sc-primary, #2563eb); }
    ul, ol { padding-left: 1.5em; }
    li + li { margin-top: 0.25em; }
    li.task { list-style: none; }
    li.task label { display: inline-flex; gap: 0.5em; align-items: baseline; margin-left: -1.4em; }
    blockquote {
      padding: 0.25em 1em;
      border-left: 3px solid var(--sc-base-300, #d1d5db);
      color: color-mix(in oklab, var(--sc-base-content, #1f2937) 75%, transparent);
    }
    hr { border: 0; border-top: 1px solid var(--sc-base-300, #d1d5db); margin: 2em 0; }
    img { max-width: 100%; height: auto; border-radius: var(--sc-rounded-sm, 4px); }
    code, pre {
      font-family: var(--sc-font-family-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
      font-size: 0.9em;
    }
    :not(pre) > code {
      padding: 0.1em 0.35em;
      border-radius: var(--sc-rounded-sm, 4px);
      background: color-mix(in oklab, var(--sc-base-content, #1f2937) 8%, transparent);
    }
    .code {
      border-radius: var(--sc-markdown-code-radius, min(var(--sc-rounded-lg, 8px), 10px));
      background: color-mix(in oklab, var(--sc-base-content, #1f2937) 5%, var(--sc-base, #fff));
      border: 1px solid color-mix(in oklab, var(--sc-base-content, #1f2937) 10%, transparent);
      overflow: hidden;
    }
    .code-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0.25em 0.5em 0.25em 0.9em;
      font-size: 0.8em;
      color: var(--sc-base-500, #6b7280);
      border-bottom: 1px solid color-mix(in oklab, var(--sc-base-content, #1f2937) 8%, transparent);
    }
    pre { margin: 0; padding: 0.9em; overflow-x: auto; overscroll-behavior-x: contain; line-height: 1.5; tab-size: 2; white-space: var(--sc-markdown-code-wrap, pre); }
    pre code { overflow-wrap: var(--sc-markdown-code-break, normal); }
    .copy {
      font: inherit; cursor: pointer; border: 0; background: transparent; color: inherit;
      padding: 0.25em 0.5em; border-radius: var(--sc-rounded-sm, 4px);
    }
    .copy:hover, .copy:focus-visible { background: color-mix(in oklab, var(--sc-base-content, #1f2937) 10%, transparent); color: var(--sc-base-content, #1f2937); }
    .copy .l-done, .copy[data-copied] .l-copy { display: none; }
    .copy[data-copied] .l-done { display: inline; color: var(--sc-primary, #2563eb); }
    .table { overflow-x: auto; overscroll-behavior-x: contain; }
    table { border-collapse: collapse; width: 100%; font-variant-numeric: tabular-nums; }
    th, td { padding: 0.45em 0.75em; border-bottom: 1px solid color-mix(in oklab, var(--sc-base-content, #1f2937) 12%, transparent); text-align: left; vertical-align: top; }
    /* Pas de mot coupé dans une cellule : le tableau défile plutôt que d'écraser ses colonnes. */
    th, td { overflow-wrap: normal; word-break: normal; hyphens: manual; }
    th.short, td.short { white-space: nowrap; }
    th { font-weight: 600; border-bottom-width: 2px; }
    .var {
      padding: 0 0.3em; border-radius: var(--sc-rounded-sm, 4px);
      background: color-mix(in oklab, var(--sc-primary, #2563eb) 14%, transparent);
      color: var(--sc-base-content, #1f2937);
    }
    .var.missing {
      background: transparent;
      outline: 1px dashed color-mix(in oklab, var(--sc-primary, #2563eb) 60%, transparent);
      color: var(--sc-primary, #2563eb);
    }
    .var.missing::before { content: "{{"; opacity: 0.5; }
    .var.missing::after { content: "}}"; opacity: 0.5; }
    .toc { margin: 0 0 1.5em; padding: 0.75em 1em; border-radius: var(--sc-rounded-lg, 8px); background: color-mix(in oklab, var(--sc-base-content, #1f2937) 4%, transparent); font-size: 0.9em; }
    .toc + * { margin-top: 0; }
    .toc ul { list-style: none; margin: 0; padding: 0; }
    .toc a { text-decoration: none; }
    .math-block { overflow-x: auto; text-align: center; }
    .footnotes { font-size: 0.875em; color: color-mix(in oklab, var(--sc-base-content, #1f2937) 80%, transparent); }
    .footnote-ref a, .footnote-backref { text-decoration: none; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    /* Coloration (classes Prism) aux couleurs du thème */
    .token.comment, .token.prolog, .token.doctype, .token.cdata { color: var(--sc-base-500, #6b7280); font-style: italic; }
    .token.punctuation { color: color-mix(in oklab, var(--sc-base-content, #1f2937) 70%, transparent); }
    .token.keyword, .token.atrule, .token.important, .token.rule { color: var(--sc-primary, #2563eb); }
    .token.string, .token.char, .token.attr-value, .token.regex, .token.inserted { color: var(--sc-success, #15803d); }
    .token.number, .token.boolean, .token.constant, .token.symbol { color: var(--sc-warning, #b45309); }
    .token.function, .token.class-name, .token.builtin { color: var(--sc-info, #0e7490); }
    .token.tag, .token.selector, .token.deleted { color: var(--sc-danger, #b91c1c); }
    .token.attr-name, .token.property, .token.variable { color: color-mix(in oklab, var(--sc-primary, #2563eb) 60%, var(--sc-base-content, #1f2937)); }
    .token.operator, .token.entity, .token.url { color: inherit; }
    .token.bold { font-weight: 600; } .token.italic { font-style: italic; }
    /* Écran étroit (téléphone) : titres, retraits et marges resserrés. */
    @media (max-width: 34rem) {
      h1 { font-size: 1.65em; } h2 { font-size: 1.35em; } h3 { font-size: 1.15em; }
      ul, ol { padding-left: 1.2em; }
      th, td { padding: 0.4em 0.55em; }
      pre { padding: 0.7em 0.75em; font-size: 0.85em; }
      blockquote { padding: 0.2em 0.75em; }
    }
    @media (prefers-reduced-motion: reduce) { .anchor { transition: none; } }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), this.slotText ||= Ci(this.textContent ?? ""), this.listenAll(), this.syncRemote(), this.schedule();
	}
	disconnectedCallback() {
		for (let e of this.unsubs) e();
		this.unsubs = [], this.listenKey = null, this.remoteKey = null, this.stopRefresh(), this.frame && _a(this.frame), this.frame = 0, this.publishTimer && clearTimeout(this.publishTimer), this.publishTimer = null, super.disconnectedCallback();
	}
	updated(e) {
		this.isConnected && (this.listenKeyNow() !== this.listenKey && this.listenAll(), this.remoteKeyNow() !== this.remoteKey && this.syncRemote(), [
			"text",
			"streaming",
			"features",
			"linkTarget",
			"headingOffset",
			"maxLength",
			"id"
		].some((t) => e.has(t)) && this.schedule());
	}
	listenKeyNow() {
		return [
			this.source,
			this.vars,
			this.control,
			this.params
		].map((e) => e.trim()).join("");
	}
	remoteKeyNow() {
		return `${this.src.trim()}\u0001${this.refresh}`;
	}
	settings() {
		let e = $r(this.features), t = this.live.linkTarget ?? this.linkTarget, n = this.live.headingOffset ?? Number(this.headingOffset);
		return {
			features: this.live.features ?? (e.features.length || !this.features.trim() ? e.features : Qr),
			linkTarget: t === "_self" ? "_self" : "_blank",
			headingOffset: Number.isFinite(n) ? Math.max(0, Math.min(5, Math.round(n))) : 0,
			streaming: this.live.streaming ?? this.streaming
		};
	}
	configError() {
		if (this.liveInvalid.length) return `params : valeur refusée pour ${this.liveInvalid.join(", ")}`;
		let e = this.live.features ? [] : $r(this.features).unknown;
		return e.length ? `features inconnues : ${e.join(", ")}` : this.live.linkTarget === void 0 && this.linkTarget !== "_blank" && this.linkTarget !== "_self" ? `link-target "${this.linkTarget}" (_blank | _self)` : null;
	}
	maxLen() {
		let e = Number(this.maxLength);
		return Number.isFinite(e) && e > 0 ? Math.min(fa, Math.round(e)) : da;
	}
	sourceKind() {
		return this.live.text === void 0 ? this.source.trim() ? "source" : this.src.trim() ? "src" : this.text ? "text" : "slot" : "text";
	}
	rawText() {
		if (this.live.text !== void 0) return this.live.text;
		switch (this.sourceKind()) {
			case "source": return this.dpText?.text ?? "";
			case "src": return this.remoteText ?? "";
			case "text": return this.text;
			default: return this.slotText;
		}
	}
	isStreaming() {
		return this.settings().streaming ? this.sourceKind() !== "source" || this.dpText?.done !== !0 : !1;
	}
	listenAll() {
		this.listenKey = this.listenKeyNow();
		for (let e of this.unsubs) e();
		this.unsubs = [], this.trigger.reset(), this.live = {}, this.liveInvalid = [], this.dpText = null, this.values = {};
		let e = this.source.trim();
		e && this.unsubs.push(h(e, (e) => {
			let t = ha(e), n = this.dpText?.done === !0;
			this.dpText = t, t && t.done === !1 && n && this.doc.reset(), this.schedule();
		}));
		let t = this.vars.trim();
		t && this.unsubs.push(h(t, (e) => {
			this.values = si(e), this.invalidate(), this.schedule();
		}));
		let n = this.params.trim();
		n && this.unsubs.push(h(n, (e) => {
			let { settings: t, invalid: n } = ma(e, this.maxLen());
			this.live = t, this.liveInvalid = n, this.invalidate(), this.schedule();
		}));
		let r = this.control.trim();
		r && this.unsubs.push(h(r, (e) => {
			if (!this.trigger.feed(e)) return;
			let t = e && typeof e == "object" ? e : {};
			this.runAction(String(t.action ?? "copy"), t, Number(t.n));
		}));
	}
	stopRefresh() {
		this.refreshTimer && clearInterval(this.refreshTimer), this.refreshTimer = null;
	}
	syncRemote() {
		if (this.remoteKey = this.remoteKeyNow(), this.stopRefresh(), !this.src.trim()) {
			this.remoteText = null, this.remoteError = null;
			return;
		}
		this.fetchRemote();
		let e = Number(this.refresh);
		Number.isFinite(e) && e > 0 && (this.refreshTimer = setInterval(() => void this.fetchRemote(), Math.max(10, e) * 1e3));
	}
	async fetchRemote() {
		let e = this.src.trim(), t = ++this.fetchSeq;
		if (!/^https:\/\//i.test(e)) this.remoteError = "src : seules les URL https: sont acceptées", this.schedule();
		else {
			this.remoteLoading = !0, this.schedule();
			try {
				let n = await fetch(e, {
					credentials: "omit",
					redirect: "follow"
				});
				if (!n.ok) throw Error(`HTTP ${n.status}`);
				let r = await n.text();
				if (t !== this.fetchSeq) return;
				this.remoteText = r, this.remoteError = null;
			} catch (e) {
				if (t !== this.fetchSeq) return;
				this.remoteError = `src : ${e.message || "échec du chargement"}`;
			} finally {
				t === this.fetchSeq && (this.remoteLoading = !1, this.schedule());
			}
		}
	}
	schedule() {
		this.frame ||= ga(() => {
			this.frame = 0, this.process();
		});
	}
	flush() {
		this.frame && _a(this.frame), this.frame = 0, this.process();
	}
	invalidate() {
		this.cache.clear();
	}
	process() {
		let e = this.settings(), t = this.rawText(), n = this.maxLen();
		this.truncated = t.length > n, this.truncated && (t = t.slice(0, n));
		let r = ri(t);
		this.frontmatter = r.frontmatter, this.body = r.body, this.protectedBody = oi(r.body);
		let i = this.isStreaming();
		this.blocks = this.doc.update(this.protectedBody, e.features, i);
		let a = this.id ? this.id.replace(/[^\w-]/g, "") : "";
		this.extracted = xi(this.blocks, a, e.headingOffset), this.stateCache = null, this.requestUpdate(), this.publish(i);
	}
	ctxKey(e) {
		return [
			e.features.join(","),
			e.linkTarget,
			e.headingOffset,
			this.id,
			this.engineVersion
		].join("|");
	}
	ctx(e) {
		return {
			headingOffset: e.headingOffset,
			linkTarget: e.linkTarget,
			idPrefix: this.id ? this.id.replace(/[^\w-]/g, "") : "",
			copy: e.features.includes("copy"),
			vars: e.features.includes("vars"),
			highlight: e.features.includes("highlight"),
			math: e.features.includes("math"),
			anchors: e.features.includes("anchors"),
			values: this.values,
			onCopy: (e, t) => void this.copyText(e, t),
			requestLanguage: (e) => this.loadLanguage(e),
			mathRef: (e, t) => (n) => this.renderMath(n, e, t)
		};
	}
	loadLanguage(e) {
		this.pendingLangs.has(e) || (this.pendingLangs.add(e), Wi(e).then(() => {
			this.engineVersion++, this.invalidate(), this.requestUpdate();
		}, () => {}));
	}
	renderMath(e, t, n) {
		if (!(e instanceof HTMLElement)) return;
		let r = `${n ? "D" : "I"}${t}`;
		if (this.mathDone.get(e) === r) return;
		let i = Gi();
		if (i) {
			try {
				i.render(t, e, {
					...qi,
					displayMode: n
				}), e.removeAttribute("data-pending");
			} catch {
				e.textContent = t;
			}
			this.mathDone.set(e, r);
		} else e.textContent = n ? t : `$${t}$`, e.setAttribute("data-pending", ""), Ki().then(() => {
			this.engineVersion++, this.invalidate(), this.requestUpdate();
		}, () => {});
	}
	render() {
		let e = this.settings(), t = this.ctxKey(e) + "|" + JSON.stringify(this.values);
		t !== this.cacheVersion && (this.cache.clear(), this.cacheVersion = t);
		let i = this.ctx(e), a = this.blocks.length ? this.blocks[this.blocks.length - 1].key : "", o = this.isStreaming(), c = /* @__PURE__ */ new Set(), l = s(this.blocks, (e) => e.key, (e) => {
			if (c.add(e.key), o && e.key === a) return ua(e.tokens, i);
			let t = this.cache.get(e.key);
			return t || (t = ua(e.tokens, i), this.cache.set(e.key, t)), t;
		});
		if (this.cache.size > this.blocks.length * 2 + 50) for (let e of [...this.cache.keys()]) !c.has(e) && !this.blocks.some((t) => t.key === e) && this.cache.delete(e);
		let u = e.features.includes("toc") && this.extracted.toc.length > 1 ? this.renderToc() : r;
		return n`<div class="root" part="root" aria-busy=${o ? "true" : "false"} @click=${this.onClick}>${u}${l}</div>
      <div class="sr-only" aria-live="polite">${this.announce || r}</div>`;
	}
	renderToc() {
		let e = this.extracted.toc, t = Math.min(...e.map((e) => e.level));
		return n`<nav class="toc" part="toc" aria-label="Sommaire"><ul>${e.map((e) => n`<li style="margin-left:${(e.level - t) * 1}em"><a href="#${e.id}">${e.text}</a></li>`)}</ul></nav>`;
	}
	findId(e) {
		let t = this.renderRoot, n = this.id ? this.id.replace(/[^\w-]/g, "") + "-" : "", r = (e) => typeof CSS < "u" && CSS.escape ? CSS.escape(e) : e.replace(/[^\w-]/g, "\\$&");
		return t.querySelector(`#${r(e)}`) ?? (n ? t.querySelector(`#${r(n + e)}`) : null);
	}
	scrollToId(e) {
		let t = this.findId(e);
		if (!t) return !1;
		let n = typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
		return t.scrollIntoView?.({
			behavior: n ? "auto" : "smooth",
			block: "start"
		}), !0;
	}
	async writeClipboard(e) {
		if (!navigator.clipboard?.writeText) throw Error("presse-papiers indisponible");
		await navigator.clipboard.writeText(e);
	}
	async copyText(e, t) {
		try {
			return await this.writeClipboard(e), t && (t.setAttribute("data-copied", ""), setTimeout(() => t.removeAttribute("data-copied"), 1500)), this.announce = "Copié dans le presse-papiers", setTimeout(() => {
				this.announce = "";
			}, 1500), !0;
		} catch {
			return this.announce = "Copie impossible", !1;
		}
	}
	async runAction(e, t, n) {
		if (!pa.includes(e)) {
			this.lastAction = {
				n,
				action: e,
				ok: !1,
				error: `action inconnue (${pa.join(" | ")})`
			}, this.stateCache = null, this.publish(!1, !0);
			return;
		}
		this.flush(), await this.updateComplete;
		let r = !1, i;
		try {
			switch (e) {
				case "copy":
					r = await this.copyText(this.getState().resolved);
					break;
				case "copy-rendered": {
					let e = this.renderRoot.querySelector(".root");
					r = await this.copyText((e?.innerText || e?.textContent || "").trim());
					break;
				}
				case "scroll-to":
					r = this.scrollToId(String(t.id ?? "")), r || (i = `id introuvable : ${String(t.id ?? "")}`);
					break;
				case "refresh": this.src.trim() ? (await this.fetchRemote(), r = !this.remoteError, i = this.remoteError ?? void 0) : (this.doc.reset(), this.invalidate(), this.flush(), r = !0);
			}
		} catch (e) {
			i = e.message;
		}
		r || i || e !== "copy" && e !== "copy-rendered" || (i = "presse-papiers indisponible ou refusé"), this.lastAction = {
			n,
			action: e,
			ok: r,
			...i ? { error: i } : {}
		}, this.stateCache = null, this.publish(!1, !0);
	}
	getState() {
		if (this.stateCache) return this.stateCache;
		let e = this.settings(), t = e.features.includes("vars"), n = t ? ci(this.protectedBody, this.values) : [], r = this.sourceKind(), i = this.rawText(), a = this.configError() ?? (r === "src" ? this.remoteError : null), o;
		o = a ? "error" : r === "src" && this.remoteLoading && this.remoteText === null ? "loading" : i.trim() ? this.isStreaming() ? "streaming" : "ready" : "idle";
		let s = Si(Y(this.body)), c = this.frontmatter && typeof this.frontmatter.title == "string" ? this.frontmatter.title : null;
		return this.stateCache = {
			status: o,
			error: a,
			source: r,
			length: i.length,
			truncated: this.truncated,
			stats: {
				words: s,
				readingMinutes: s ? Math.max(1, Math.ceil(s / 230)) : 0,
				blocks: this.blocks.length
			},
			frontmatter: this.frontmatter,
			title: c ?? this.extracted.h1,
			toc: this.extracted.toc,
			code: this.extracted.code,
			links: this.extracted.links,
			vars: n,
			missingVars: n.filter((e) => !e.filled && e.default === null).map((e) => e.name),
			resolved: ui(this.protectedBody, this.values, t),
			lastAction: this.lastAction,
			settings: e
		}, this.stateCache;
	}
	publish(e, t = !1) {
		if (!this.outDataProvider) return;
		let n = Date.now(), r = () => {
			this.publishTimer = null, this.lastPublish = Date.now(), l(this.outDataProvider, this.getState());
		};
		t || !e || n - this.lastPublish >= 100 ? (this.publishTimer &&= (clearTimeout(this.publishTimer), null), r()) : this.publishTimer ||= setTimeout(r, 100 - (n - this.lastPublish));
	}
};
Q([a({ type: String })], $.prototype, "text", void 0), Q([a({ type: String })], $.prototype, "source", void 0), Q([a({ type: String })], $.prototype, "src", void 0), Q([a({ type: Number })], $.prototype, "refresh", void 0), Q([a({ type: Boolean })], $.prototype, "streaming", void 0), Q([a({ type: String })], $.prototype, "features", void 0), Q([a({ type: String })], $.prototype, "vars", void 0), Q([a({
	type: String,
	attribute: "link-target"
})], $.prototype, "linkTarget", void 0), Q([a({
	type: Number,
	attribute: "heading-offset"
})], $.prototype, "headingOffset", void 0), Q([a({
	type: Number,
	attribute: "max-length"
})], $.prototype, "maxLength", void 0), Q([a({ type: String })], $.prototype, "control", void 0), Q([a({ type: String })], $.prototype, "params", void 0), Q([a({
	type: String,
	attribute: "out-data-provider"
})], $.prototype, "outDataProvider", void 0), Q([o()], $.prototype, "announce", void 0), $ = Q([i("sonic-markdown")], $);
export { Qr as DEFAULT_FEATURES, Zr as FEATURES, Ti as KATEX_VERSION, vi as MarkdownDoc, Mi as PRISM_LANGUAGES, wi as PRISM_VERSION, $ as SonicMarkdown, Si as countWords, ci as extractVars, $r as parseFeatures, ni as parseFrontmatterYaml, ji as prismLanguage, ma as readMarkdownParams, ha as readSource, ui as resolveVars, ei as safeUrl, Li as setKatex, Ii as setPrism, yi as slugify, ri as splitFrontmatter };
