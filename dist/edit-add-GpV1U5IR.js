import { a as e, g as t, r as n, s as r, t as i } from "./edit-G2U2Uwmr.js";
// src/shared/monde/edit-add.ts
var a = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function o(o, l, u) {
	if (!a(o) || !a(l) || typeof l.model != "string" || !l.model) return o;
	let d = typeof l.name == "string" && l.name ? l.name : i(o, l.model), f = Array.isArray(o.place) ? o.place : [], p = {
		...l,
		name: d
	};
	delete p.on, delete p.against;
	let m = {
		...o,
		place: [...f, p]
	}, h = t(m), g = 0, _ = 0;
	if (Array.isArray(u) && typeof u[0] == "number" && typeof u[u.length - 1] == "number") [g, _] = [u[0], u[u.length - 1]];
	else if (h.contour?.length) for (let [e, t] of h.contour) g += e / h.contour.length, _ += t / h.contour.length;
	let v = new e();
	v.setMonde(h, 0), v.step(0);
	let y = String(l.model).split("~")[0], b = Object.prototype.hasOwnProperty.call(h.prefabs, y) ? h.prefabs[y] : null, x = v.instances.get(d), S = Array.isArray(l.at) && l.at.length >= 3;
	x && b?.pose === "mur" && !S && x.t.y < .05 && (b.famille === "decoration" ? x.t.y = s : b.famille === "luminaire" && (x.t.y = c));
	let C = v.arrangeTo(d, g, _, 0);
	return C ? n(m, r(d, C, v.bodies(), h.unit)) : m;
}
var s = 1.2, c = 1.7;
function l(i, o, s, c) {
	if (!a(i) || typeof o != "string" || !o) return i;
	let l = t(i), u = new e();
	u.setMonde(l, 0), u.step(0);
	let d = u.instances.has(o) ? o : [...u.instances.values()].find((e) => e.placement.src === c)?.name ?? "", f = d ? u.instances.get(d) : void 0;
	if (!f || !u.movable(d)) return i;
	let p = typeof s == "number" && isFinite(s) ? s : 90, m = u.arrangeTo(d, f.t.x, f.t.z, 0, 0, "inOut", { ry: f.t.ry + p * Math.PI / 180 });
	return m ? n(i, r(d, m, u.bodies(), l.unit)) : i;
}
export { o as mondeAdd, l as mondeTurn };
