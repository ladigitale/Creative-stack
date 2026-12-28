import { dp as e } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { PublisherManager as t } from "@supersoniks/concorde/utils";
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function n(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/shared/audio/dp.ts
function r(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var i = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function a(t, n) {
	let a = e(t), o = null, s = !1, c = (e) => {
		let t = r(e);
		o = i(t), n(t);
	}, l = () => {
		if (s || typeof a.get != "function") return;
		let e = r(a.get()), t = i(e);
		if (t !== o) {
			o = t, s = !0;
			try {
				n(e);
			} finally {
				s = !1;
			}
		}
	};
	return a.onAssign(c), a.onInternalMutation?.(l), () => {
		a.offAssign(c), a.offInternalMutation?.(l);
	};
}
// src/shared/dp-path.ts
function o(n) {
	return n.includes(".") ? e(n) : t.get(n);
}
export { n as i, a as n, r, o as t };
