import { LitElement as e } from "lit";
import { customElement as t, property as n } from "lit/decorators.js";
import { dp as r, get as i, set as a } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/audio/dp.ts
function o(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var s = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function c(e, t) {
	let n = r(e), i = null, a = !1, c = (e) => {
		let n = o(e);
		i = s(n), t(n);
	}, l = () => {
		if (a || typeof n.get != "function") return;
		let e = o(n.get()), r = s(e);
		if (r !== i) {
			i = r, a = !0;
			try {
				t(e);
			} finally {
				a = !1;
			}
		}
	};
	return n.onAssign(c), n.onInternalMutation?.(l), () => {
		n.offAssign(c), n.offInternalMutation?.(l);
	};
}
// src/shared/media/control.ts
var l = class {
	feed(e) {
		let t = typeof e == "number" ? e : Number(e?.n);
		if (!Number.isFinite(t)) return !1;
		let n = this.last;
		return this.last = t, n !== void 0 && t > n;
	}
	reset() {
		this.last = void 0;
	}
}, u = /* @__PURE__ */ new Set([
	"select",
	"with",
	"from",
	"values",
	"pivot",
	"unpivot",
	"summarize",
	"describe",
	"show",
	"table"
]), d = /* @__PURE__ */ new Set(/* @__PURE__ */ "attach.detach.copy.install.load.export.import.pragma.set.reset.call.checkpoint.create.drop.alter.insert.update.delete.truncate.vacuum.use.begin.commit.rollback.prepare.execute.deallocate.secret.macro.update_extensions.force".split(".")), f = /^(read_\w+|\w+_scan|parquet_\w+|glob|sniff_csv|getenv|query_table|query|duckdb_secrets|duckdb_settings|duckdb_extensions|load_extension|current_setting|which_secret|iceberg_\w+|delta_\w+|postgres_\w+|mysql_\w+|sqlite_\w+)$/i, p = 2e4;
function m(e) {
	let t = [], n = 0, r = e.length;
	for (; n < r;) {
		let i = e[n];
		if (/\s/.test(i)) n++;
		else if (i === "-" && e[n + 1] === "-") for (; n < r && e[n] !== "\n";) n++;
		else if (i === "/" && e[n + 1] === "*") {
			let t = e.indexOf("*/", n + 2);
			if (t < 0) return null;
			n = t + 2;
		} else if (i === "'" || i === "\"") {
			let a = n, o = "";
			n++;
			let s = !1;
			for (; n < r;) {
				if (e[n] === i) {
					if (e[n + 1] === i) {
						o += i, n += 2;
						continue;
					}
					s = !0, n++;
					break;
				}
				o += e[n++];
			}
			if (!s) return null;
			t.push({
				kind: i === "'" ? "string" : "quoted",
				text: o,
				start: a,
				end: n
			});
		} else if (i === "$" && /[A-Za-z_]/.test(e[n + 1] ?? "")) {
			let i = n;
			for (n++; n < r && /\w/.test(e[n]);) n++;
			t.push({
				kind: "param",
				text: e.slice(i + 1, n),
				start: i,
				end: n
			});
		} else {
			if (i === "$" && e[n + 1] === "$") return null;
			if (/[A-Za-z_]/.test(i)) {
				let i = n;
				for (; n < r && /[\w$]/.test(e[n]);) n++;
				t.push({
					kind: "word",
					text: e.slice(i, n),
					start: i,
					end: n
				});
			} else if (/\d/.test(i) || i === "." && /\d/.test(e[n + 1] ?? "")) {
				let i = n;
				for (; n < r && /[\d._eE]/.test(e[n]);) n++;
				t.push({
					kind: "number",
					text: e.slice(i, n),
					start: i,
					end: n
				});
			} else t.push({
				kind: "symbol",
				text: i,
				start: n,
				end: n + 1
			}), n++;
		}
	}
	return t;
}
var h = /^[a-z][a-z0-9+.-]*:\/\/|^(s3|gcs|gs|r2|az|azure|abfss|hf|http|https|file|md|motherduck):/i;
function g(e) {
	if (typeof e != "string" || !e.trim()) return {
		ok: !1,
		error: "requête vide"
	};
	if (e.length > 2e4) return {
		ok: !1,
		error: `requête trop longue (${p} caractères au plus)`
	};
	let t = m(e);
	if (!t) return {
		ok: !1,
		error: "chaîne ou commentaire non fermé"
	};
	let n = t.filter((e) => e.kind === "symbol" && e.text === ";");
	if (n.length > 1 || n.length === 1 && t[t.length - 1] !== n[0]) return {
		ok: !1,
		error: "une seule instruction par requête"
	};
	let r = n.length ? t.slice(0, -1) : t, i = r.find((e) => e.kind !== "symbol" || e.text !== "(");
	if (!i || i.kind !== "word" || !u.has(i.text.toLowerCase())) return {
		ok: !1,
		error: "seules les lectures sont acceptées (SELECT, WITH, FROM, PIVOT, SUMMARIZE, DESCRIBE…)"
	};
	let a = /* @__PURE__ */ new Set();
	for (let e = 0; e < r.length; e++) {
		let t = r[e];
		if (t.kind === "word") {
			let n = t.text.toLowerCase(), i = r[e - 1], a = i && (i.kind === "symbol" && i.text === "." || i.kind === "word" && i.text.toLowerCase() === "as");
			if (d.has(n) && !a) return {
				ok: !1,
				error: `« ${t.text.toUpperCase()} » n'est pas permis : la requête ne fait que lire les tables déclarées`
			};
			let o = r[e + 1];
			if (o && o.kind === "symbol" && o.text === "(" && f.test(t.text)) return {
				ok: !1,
				error: `fonction « ${t.text} » non permise : les tables viennent de l'attribut tables`
			};
		} else if (t.kind === "string") {
			if (h.test(t.text.trim())) return {
				ok: !1,
				error: "adresse ou chemin de fichier interdit dans la requête : déclarer la source dans tables"
			};
			if (/\.(csv|tsv|parquet|json|jsonl|ndjson|xlsx|db|duckdb|sqlite|arrow)(\W|$)/i.test(t.text) && _(r, e)) return {
				ok: !1,
				error: "lecture d'un fichier interdite dans la requête : déclarer la source dans tables"
			};
		} else t.kind === "param" && a.add(t.text);
	}
	return {
		ok: !0,
		tokens: t,
		params: [...a]
	};
}
function _(e, t) {
	let n = e[t - 1];
	return !!n && n.kind === "word" && [
		"from",
		"join",
		"table",
		"describe",
		"summarize",
		"pivot",
		"unpivot"
	].includes(n.text.toLowerCase());
}
function v(e, t = 0) {
	return e == null ? "NULL" : typeof e == "boolean" ? e ? "TRUE" : "FALSE" : typeof e == "number" ? Number.isFinite(e) ? String(e) : "NULL" : typeof e == "bigint" ? e.toString() : Array.isArray(e) ? t > 2 ? "NULL" : `[${e.slice(0, 1e4).map((e) => v(e, t + 1)).join(", ")}]` : typeof e == "object" ? v(JSON.stringify(e)) : `'${String(e).replace(/'/g, "''").replace(/\u0000/g, "")}'`;
}
function y(e, t, n) {
	let r = "", i = 0, a = /* @__PURE__ */ new Set();
	for (let o of t) {
		if (o.kind !== "param") continue;
		r += e.slice(i, o.start);
		let t = Object.prototype.hasOwnProperty.call(n, o.text);
		t || a.add(o.text), r += v(t ? n[o.text] : null), i = o.end;
	}
	return r += e.slice(i), {
		sql: r,
		missing: [...a]
	};
}
function b(e) {
	return /^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(e) && !d.has(e.toLowerCase()) && !u.has(e.toLowerCase());
}
// src/addons/sql/engine.ts
var x = "1.32.0", S = `https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@${x}`, ee = `${S}/+esm`, C = `${S}/dist/`, w = null;
function te() {
	return w ??= import(
		/* @vite-ignore */
		ee
).catch((e) => {
		throw w = null, Error(`chargement du moteur SQL impossible (réseau ou CSP) : ${String(e?.message ?? e)}`);
	}), w;
}
var T = (e) => `"${e.replace(/"/g, "\"\"")}"`, E = (e) => `'${e.replace(/'/g, "''")}'`;
function D(e, t, n = !1) {
	switch (t) {
		case "parquet": return `read_parquet(${E(e)})`;
		case "tsv": return `read_csv(${E(e)}, delim = '\t', header = true)`;
		case "json": return `read_json_auto(${E(e)})`;
		default: return n ? `read_csv_auto(${E(e)}, delim = ';', decimal_separator = ',')` : `read_csv_auto(${E(e)})`;
	}
}
function O(e) {
	let t = e.replace(/^\uFEFF/, "").split(/\r?\n/, 1)[0] ?? "", n = (t.match(/;/g) ?? []).length;
	return n > 0 && n >= (t.match(/,/g) ?? []).length;
}
function k(e) {
	let t = e.toUpperCase();
	return /^(DECIMAL|NUMERIC|HUGEINT|UHUGEINT|INT128|UINT128)/.test(t) ? "DOUBLE" : /^(DATE|TIME|TIMESTAMP|INTERVAL|UUID|BLOB|BYTEA|BIT|ENUM|UNION|VARINT|BIGNUM)/.test(t) ? "VARCHAR" : null;
}
function A(e, t, n) {
	let r = e.trim().replace(/;\s*$/, "");
	return `SELECT ${t.length ? t.map((e) => {
		let t = k(e.type);
		return t ? `CAST(__q.${T(e.name)} AS ${t}) AS ${T(e.name)}` : `__q.${T(e.name)}`;
	}).join(", ") : "*"} FROM (${r}) AS __q LIMIT ${Math.max(0, Math.floor(n)) + 1}`;
}
function j(e, t = 0) {
	if (e == null) return null;
	if (typeof e == "bigint") {
		let t = Number(e);
		return Number.isSafeInteger(t) ? t : e.toString();
	}
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (typeof e != "object") return e;
	if (t > 8) return null;
	if (e instanceof Date) return e.toISOString();
	if (ArrayBuffer.isView(e)) return e instanceof BigInt64Array || e instanceof BigUint64Array ? Array.from(e, (e) => j(e, t + 1)) : e instanceof DataView ? null : Array.from(e);
	let n = e;
	if (typeof n.toArray == "function" && !Array.isArray(e)) return n.toArray().map((e) => j(e, t + 1));
	if (Array.isArray(e)) return e.map((e) => j(e, t + 1));
	if (typeof n.toJSON == "function") {
		let r = n.toJSON();
		if (r !== e) return j(r, t + 1);
	}
	let r = {};
	for (let [n, i] of Object.entries(e)) r[n] = j(i, t + 1);
	return r;
}
function M(e, t) {
	let n = e.schema.fields.map((e) => ({
		name: e.name,
		type: String(e.type)
	})), r = e.toArray(), i = r.length > t, a = r.slice(0, t).map((e) => {
		let t = e.toJSON(), r = {};
		for (let e of n) r[e.name] = j(t[e.name]);
		return r;
	});
	return {
		columns: n,
		rows: a,
		count: a.length,
		truncated: i
	};
}
var N = 0, P = async (e) => {
	e("moteur");
	let t = await te(), n = await t.selectBundle({
		mvp: {
			mainModule: `${C}duckdb-mvp.wasm`,
			mainWorker: `${C}duckdb-browser-mvp.worker.js`
		},
		eh: {
			mainModule: `${C}duckdb-eh.wasm`,
			mainWorker: `${C}duckdb-browser-eh.worker.js`
		}
	}), r = URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(n.mainWorker)});`], { type: "text/javascript" })), i = new Worker(r), a = new t.AsyncDuckDB(new t.VoidLogger(), i);
	try {
		await a.instantiate(n.mainModule);
	} catch (e) {
		throw i.terminate(), URL.revokeObjectURL(r), e;
	}
	URL.revokeObjectURL(r);
	let o = await a.connect();
	return e(""), {
		async load(e, t) {
			let n = `__src_${++N}`;
			if (await o.query(`DROP TABLE IF EXISTS ${T(e)}`), t.kind === "rows") {
				await a.registerFileText(`${n}.json`, JSON.stringify(t.rows, (e, t) => typeof t == "bigint" ? t.toString() : t));
				try {
					t.rows.length ? await o.insertJSONFromPath(`${n}.json`, { name: e }) : await o.query(`CREATE TABLE ${T(e)} (vide INTEGER)`);
				} finally {
					await a.dropFile(`${n}.json`);
				}
			} else {
				let r = `${n}.${t.format}`;
				t.kind === "text" ? await a.registerFileText(r, t.text) : await a.registerFileBuffer(r, t.bytes);
				try {
					let n = t.format === "csv" && O(t.kind === "text" ? t.text : new TextDecoder().decode(t.bytes.subarray(0, 4096)));
					await o.query(`CREATE TABLE ${T(e)} AS SELECT * FROM ${D(r, t.format, n)}`);
				} finally {
					await a.dropFile(r);
				}
			}
			let r = await o.query(`SELECT count(*) AS n FROM ${T(e)}`);
			return {
				rows: Number(j(r.toArray()[0]?.toJSON().n) ?? 0),
				columns: (await o.query(`DESCRIBE ${T(e)}`)).toArray().map((e) => {
					let t = e.toJSON();
					return {
						name: String(t.column_name),
						type: String(t.column_type)
					};
				})
			};
		},
		async drop(e) {
			await o.query(`DROP TABLE IF EXISTS ${T(e)}`);
		},
		async query(e, t) {
			let n = e.trim().replace(/;\s*$/, ""), r = [];
			try {
				r = (await o.query(`DESCRIBE SELECT * FROM (${n}) AS __q`)).toArray().map((e) => {
					let t = e.toJSON();
					return {
						name: String(t.column_name),
						type: String(t.column_type)
					};
				});
			} catch {
				return M(await o.query(n), t);
			}
			let i = M(await o.query(A(n, r, t)), t);
			return {
				...i,
				columns: i.columns.map((e, t) => ({
					name: e.name,
					type: r[t]?.type ?? e.type
				}))
			};
		},
		async terminate() {
			try {
				await o.close();
			} catch {}
			await a.terminate();
		}
	};
}, F = P;
function I(e) {
	F = e ?? P;
}
function L(e) {
	return F(e);
}
// src/addons/sql/inputs.ts
var R = [
	"csv",
	"tsv",
	"json",
	"parquet"
], ne = 52428800, re = 209715200, z = 2e5;
function B(e) {
	let t = [], n = e;
	if (typeof n == "string") {
		let e = n.trim();
		if (!e) return {
			specs: [],
			errors: t
		};
		try {
			n = JSON.parse(e);
		} catch {
			return {
				specs: [],
				errors: ["tables : JSON invalide ({\"nom\": \"cheminDataProvider\"})"]
			};
		}
	}
	if (!n || typeof n != "object" || Array.isArray(n)) return {
		specs: [],
		errors: n == null ? t : ["tables : objet attendu ({\"nom\": source})"]
	};
	let r = [];
	for (let [e, i] of Object.entries(n)) {
		if (r.length >= 16) {
			t.push("tables : 16 au plus");
			break;
		}
		if (!b(e)) t.push(`table « ${e} » : nom invalide (lettres, chiffres, _)`);
		else if (typeof i == "string" && i.trim()) r.push({
			name: e,
			dp: i.trim()
		});
		else if (Array.isArray(i)) r.push({
			name: e,
			rows: i.filter(V).slice(0, z)
		});
		else if (i && typeof i == "object") {
			let n = i, a = typeof n.format == "string" && R.includes(n.format.toLowerCase()) ? n.format.toLowerCase() : void 0, o = typeof n.dp == "string" ? n.dp.trim() : typeof n.from == "string" ? n.from.trim() : "", s = typeof n.url == "string" ? n.url.trim() : "";
			o ? r.push({
				name: e,
				dp: o,
				format: a
			}) : s ? H(s) ? r.push({
				name: e,
				url: s,
				format: a
			}) : t.push(`table « ${e} » : seules les adresses https sont acceptées`) : Array.isArray(n.rows) ? r.push({
				name: e,
				rows: n.rows.filter(V).slice(0, z),
				format: a
			}) : t.push(`table « ${e} » : source attendue (chemin de DataProvider, {url}, {rows})`);
		} else t.push(`table « ${e} » : source attendue (chemin de DataProvider, {url}, {rows})`);
	}
	return {
		specs: r,
		errors: t
	};
}
var V = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function H(e) {
	try {
		let t = new URL(e);
		return t.protocol === "https:" && !t.username && !t.password;
	} catch {
		return !1;
	}
}
function U(e = "", t = "") {
	let n = t.toLowerCase();
	if (n.includes("parquet")) return "parquet";
	if (n.includes("tab-separated")) return "tsv";
	if (n.includes("csv")) return "csv";
	if (n.includes("json")) return "json";
	let r = e.split(/[?#]/)[0].toLowerCase(), i = /\.([a-z0-9]+)$/.exec(r)?.[1] ?? "";
	return i === "parquet" || i === "pq" ? "parquet" : i === "tsv" || i === "tab" ? "tsv" : i === "csv" || i === "txt" ? "csv" : i === "json" || i === "jsonl" || i === "ndjson" || i === "geojson" ? "json" : null;
}
function W(e) {
	let t = e.trimStart();
	if (t.startsWith("[") || t.startsWith("{")) return "json";
	let n = t.split(/\r?\n/, 1)[0] ?? "";
	return (n.match(/\t/g)?.length ?? 0) > (n.match(/,/g)?.length ?? 0) && (n.match(/\t/g)?.length ?? 0) > (n.match(/;/g)?.length ?? 0) ? "tsv" : "csv";
}
function G(e, t) {
	if (e == null || e === "") return null;
	if (Array.isArray(e)) return { input: {
		kind: "rows",
		rows: e.filter(V).slice(0, z)
	} };
	if (typeof e == "string") {
		if (!e.trim()) return null;
		let n = t ?? W(e);
		return n === "parquet" ? { error: "un texte ne peut pas être lu comme Parquet" } : { input: {
			kind: "text",
			text: e,
			format: n
		} };
	}
	if (typeof e != "object") return { error: "source illisible (lignes, texte CSV / JSON ou fichier attendus)" };
	let n = e;
	if (!Object.keys(n).length) return null;
	for (let e of [
		"rows",
		"items",
		"data"
	]) if (Array.isArray(n[e])) return { input: {
		kind: "rows",
		rows: n[e].filter(V).slice(0, z)
	} };
	let r = typeof n.name == "string" ? n.name : "", i = typeof n.mime == "string" ? n.mime : "", a = t ?? U(r, i);
	if (typeof n.text == "string" && n.text.trim() && a !== "parquet") return { input: {
		kind: "text",
		text: n.text,
		format: a ?? W(n.text)
	} };
	let o = typeof n.url == "string" ? n.url : typeof n.blobUrl == "string" ? n.blobUrl : "";
	return o && (o.startsWith("blob:") || H(o)) ? { fetch: {
		url: o,
		name: r,
		format: a ?? U(o)
	} } : o ? { error: "adresse refusée : blob: ou https seulement" } : n.name === null && n.text === null ? null : { error: "source illisible (lignes, texte CSV / JSON ou fichier attendus)" };
}
async function ie(e, t, n) {
	let r = await fetch(e, {
		signal: n,
		credentials: "omit",
		redirect: "follow"
	});
	if (!r.ok) throw Error(`source ${r.status} ${r.statusText || ""}`.trim());
	let i = Number(r.headers.get("content-length") ?? NaN);
	if (Number.isFinite(i) && i > t) throw Error(`source trop lourde (${Math.round(i / 1e6)} Mo, ${Math.round(t / 1e6)} Mo au plus)`);
	let a = r.body?.getReader();
	if (!a) {
		let e = new Uint8Array(await r.arrayBuffer());
		if (e.byteLength > t) throw Error(`source trop lourde (${Math.round(t / 1e6)} Mo au plus)`);
		return {
			bytes: e,
			mime: r.headers.get("content-type") ?? ""
		};
	}
	let o = [], s = 0;
	for (;;) {
		let { done: e, value: n } = await a.read();
		if (e) break;
		if (s += n.byteLength, s > t) throw await a.cancel(), Error(`source trop lourde (${Math.round(t / 1e6)} Mo au plus)`);
		o.push(n);
	}
	let c = new Uint8Array(s), l = 0;
	for (let e of o) c.set(e, l), l += e.byteLength;
	return {
		bytes: c,
		mime: r.headers.get("content-type") ?? ""
	};
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function K(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/sql/sql.ts
var q = {
	status: "idle",
	error: null,
	step: "",
	rows: [],
	columns: [],
	count: 0,
	truncated: !1,
	results: {},
	tables: {},
	missing: [],
	ms: 0,
	runs: 0,
	engine: `duckdb-wasm@${x}`
}, J = 5e4;
function Y(e) {
	let t = e;
	if (typeof t == "string") {
		if (!t.trim()) return {
			list: [],
			errors: []
		};
		try {
			t = JSON.parse(t);
		} catch {
			return {
				list: [],
				errors: ["queries : JSON invalide ({\"nom\": \"SELECT …\"})"]
			};
		}
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return {
		list: [],
		errors: t == null ? [] : ["queries : objet attendu ({\"nom\": \"SELECT …\"})"]
	};
	let n = [], r = [];
	for (let [e, i] of Object.entries(t)) {
		if (n.length >= 12) {
			r.push("queries : 12 au plus");
			break;
		}
		b(e) ? typeof i != "string" || !i.trim() ? r.push(`queries : « ${e} » sans requête`) : n.push([e, i]) : r.push(`queries : nom « ${e} » invalide`);
	}
	return {
		list: n,
		errors: r
	};
}
var X = class extends Error {}, Z = class extends e {
	constructor(...e) {
		super(...e), this.tables = "", this.query = "", this.queryFrom = "", this.queries = "", this.params = "", this.control = "", this.manual = !1, this.maxRows = 1e3, this.maxBytes = ne, this.timeoutMs = 2e4, this.outDataProvider = "", this.stateValue = { ...q }, this.engine = null, this.enginePromise = null, this.specs = [], this.specErrors = [], this.values = /* @__PURE__ */ new Map(), this.dirty = /* @__PURE__ */ new Set(), this.loaded = /* @__PURE__ */ new Set(), this.paramValues = {}, this.unsubs = [], this.ctrlUnsub = null, this.queryUnsub = null, this.liveQuery = "", this.trigger = new l(), this.busy = !1, this.again = !1, this.pending = null, this.gone = !1, this.runs = 0, this.abort = null, this.tableInfo = {};
	}
	createRenderRoot() {
		return this;
	}
	connectedCallback() {
		super.connectedCallback(), this.style.display = "none", this.gone = !1;
	}
	disconnectedCallback() {
		this.gone = !0, this.unsubs.forEach((e) => e()), this.unsubs = [], this.ctrlUnsub?.(), this.ctrlUnsub = null, this.queryUnsub?.(), this.queryUnsub = null, this.pending && clearTimeout(this.pending), this.pending = null, this.abort?.abort(), this.dropEngine(), super.disconnectedCallback();
	}
	updated(e) {
		if ((e.has("tables") || e.has("params")) && this.listenSources(), e.has("control") && this.listenControl(), e.has("queryFrom") && this.listenQuery(), [
			"query",
			"queries",
			"maxRows",
			"manual"
		].some((t) => e.has(t)) && this.schedule(), e.has("maxBytes")) {
			for (let e of this.specs) e.url && this.dirty.add(e.name);
			this.schedule();
		}
	}
	listenSources() {
		this.unsubs.forEach((e) => e()), this.unsubs = [];
		let { specs: e, errors: t } = B(this.tables), n = new Set(e.map((e) => e.name));
		for (let e of this.loaded) n.has(e) || this.dirty.add(e);
		this.specs = e, this.specErrors = t, this.values.clear();
		for (let t of e) this.dirty.add(t.name), t.dp && (this.values.set(t.name, o(i(t.dp))), this.unsubs.push(c(t.dp, (e) => {
			Q(e) !== Q(this.values.get(t.name)) && (this.values.set(t.name, e), this.dirty.add(t.name), this.schedule());
		})));
		if (this.paramValues = {}, this.params) {
			let e = (e) => e && typeof e == "object" && !Array.isArray(e) ? e : {};
			this.paramValues = e(o(i(this.params))), this.unsubs.push(c(this.params, (t) => {
				let n = e(t);
				Q(n) !== Q(this.paramValues) && (this.paramValues = n, this.schedule());
			}));
		}
		this.schedule();
	}
	listenControl() {
		this.ctrlUnsub?.(), this.ctrlUnsub = null, this.trigger.reset(), this.control && (this.ctrlUnsub = c(this.control, (e) => {
			this.trigger.feed(e) && this.schedule(!0);
		}));
	}
	listenQuery() {
		if (this.queryUnsub?.(), this.queryUnsub = null, this.liveQuery = "", !this.queryFrom) return;
		let e = (e) => {
			let t = o(e);
			if (typeof t == "string") return t;
			if (t && typeof t == "object") {
				let e = t, n = typeof e.query == "string" ? e.query : e.sql;
				if (typeof n == "string") return n;
			}
			return "";
		};
		this.liveQuery = e(i(this.queryFrom)), this.queryUnsub = c(this.queryFrom, (t) => {
			let n = e(t);
			n !== this.liveQuery && (this.liveQuery = n, this.schedule());
		}), this.schedule();
	}
	schedule(e = !1) {
		!this.gone && this.isConnected && (this.manual && !e ? this.publish({ tables: this.tableInfo }) : this.busy ? this.again = !0 : (this.pending && clearTimeout(this.pending), this.pending = setTimeout(() => {
			this.pending = null, this.run();
		}, 40)));
	}
	async run() {
		if (this.gone) return;
		if (this.busy) {
			this.again = !0;
			return;
		}
		let e = Y(this.queries), t = (this.liveQuery.trim() || this.query).trim();
		if (!t && !e.list.length) {
			this.publish({
				...q,
				error: this.specErrors[0] ?? e.errors[0] ?? null,
				status: this.specErrors.length || e.errors.length ? "error" : "idle",
				tables: this.tableInfo,
				runs: this.runs
			});
			return;
		}
		let n = /* @__PURE__ */ new Map();
		t && n.set("", g(t));
		for (let [t, r] of e.list) n.set(t, g(r));
		this.busy = !0;
		let r = performance.now(), i = new AbortController();
		this.abort = i;
		let a = null, o = new Promise((e, t) => {
			let n = Math.max(1e3, Math.min(6e5, Number(this.timeoutMs) || 2e4));
			a = setTimeout(() => t(new X(`passe trop longue (plus de ${Math.round(n / 1e3)} s)`)), n);
		});
		try {
			await Promise.race([this.pass(t, e.list, n, i.signal, r, [...this.specErrors, ...e.errors]), o]);
		} catch (e) {
			e instanceof X && (i.abort(), this.dropEngine()), this.gone || this.publish({
				status: "error",
				step: "",
				error: String(e?.message ?? e),
				ms: Math.round(performance.now() - r),
				tables: this.tableInfo
			});
		} finally {
			a && clearTimeout(a), this.busy = !1, this.abort === i && (this.abort = null), this.again && !this.gone && (this.again = !1, this.schedule(!0));
		}
	}
	async pass(e, t, n, r, i, a) {
		let o = await this.ensureEngine();
		if (this.gone) return;
		let s = Math.max(1024, Math.min(re, Number(this.maxBytes) || 52428800)), c = new Map(this.specs.map((e) => [e.name, e]));
		for (let e of [...this.dirty]) {
			if (r.aborted || this.gone) return;
			let t = c.get(e);
			if (!t) await o.drop(e), this.loaded.delete(e), delete this.tableInfo[e], this.dirty.delete(e);
			else {
				this.publish({
					status: "loading",
					step: `table ${e}`,
					error: null
				});
				try {
					let n = await this.inputFor(t, s, r);
					if (!n) await o.drop(e), this.loaded.delete(e), this.tableInfo[e] = {
						rows: 0,
						columns: [],
						error: null,
						empty: !0
					};
					else {
						let t = await o.load(e, n);
						this.loaded.add(e), this.tableInfo[e] = {
							...t,
							error: null
						};
					}
				} catch (t) {
					if (r.aborted) throw t;
					this.tableInfo[e] = {
						rows: 0,
						columns: [],
						error: String(t?.message ?? t)
					}, this.loaded.delete(e);
					try {
						await o.drop(e);
					} catch {}
				}
				this.dirty.delete(e);
			}
		}
		let l = Math.max(1, Math.min(J, Math.floor(Number(this.maxRows) || 1e3))), u = /* @__PURE__ */ new Set(), d = async (e, t) => {
			let r = n.get(e);
			if (!r || !r.ok) return {
				rows: [],
				columns: [],
				count: 0,
				truncated: !1,
				error: r && !r.ok ? r.error : "requête vide"
			};
			let i = y(t, r.tokens, this.paramValues);
			i.missing.forEach((e) => u.add(e));
			try {
				return {
					...await o.query(i.sql, l),
					error: null
				};
			} catch (e) {
				return {
					rows: [],
					columns: [],
					count: 0,
					truncated: !1,
					error: this.emptyTableError($(e))
				};
			}
		};
		this.publish({
			status: "running",
			step: "requête",
			error: null,
			tables: this.tableInfo
		});
		let f = {};
		for (let [e, n] of t) {
			if (r.aborted || this.gone) return;
			f[e] = await d(e, n);
		}
		let p = e ? await d("", e) : null;
		if (r.aborted || this.gone) return;
		this.runs++;
		let m = Object.entries(this.tableInfo).find(([, e]) => e.error), h = p?.error ?? Object.entries(f).map(([e, t]) => t.error ? `${e} : ${t.error}` : "").find(Boolean) ?? (m ? `table ${m[0]} : ${m[1].error}` : null) ?? a[0] ?? null;
		this.publish({
			status: h ? "error" : "ready",
			error: h,
			step: "",
			rows: p?.rows ?? [],
			columns: p?.columns ?? [],
			count: p?.count ?? 0,
			truncated: p?.truncated ?? !1,
			results: f,
			tables: { ...this.tableInfo },
			missing: [...u],
			ms: Math.round(performance.now() - i),
			runs: this.runs
		});
	}
	emptyTableError(e) {
		let t = /Table with name ("?)(\w+)\1 does not exist/i.exec(e), n = t ? this.tableInfo[t[2]] : void 0;
		return n?.empty ? `table ${t[2]} : pas encore de données (fichier à ouvrir ou DataProvider vide)` : n?.error ? `table ${t[2]} : chargement impossible (${n.error})` : e;
	}
	async inputFor(e, t, n) {
		if (e.rows) return {
			kind: "rows",
			rows: e.rows
		};
		if (e.url) return this.fetched(e.url, e.format ?? U(e.url), t, n);
		let r = G(this.values.get(e.name), e.format);
		if (!r) return null;
		if ("error" in r) throw Error(r.error);
		return "input" in r ? r.input : this.fetched(r.fetch.url, r.fetch.format, t, n);
	}
	async fetched(e, t, n, r) {
		let { bytes: i, mime: a } = await ie(e, n, r), o = t ?? U("", a);
		if (o === "parquet") return {
			kind: "bytes",
			bytes: i,
			format: "parquet"
		};
		let s = new TextDecoder().decode(i);
		return {
			kind: "text",
			text: s,
			format: o ?? W(s)
		};
	}
	ensureEngine() {
		if (this.engine) return Promise.resolve(this.engine);
		if (!this.enginePromise) {
			this.publish({
				status: "loading",
				step: "moteur",
				error: null
			}), this.loaded.clear();
			for (let e of this.specs) this.dirty.add(e.name);
			this.enginePromise = L((e) => !this.gone && e && this.publish({ step: e })).then((e) => {
				if (this.gone) throw e.terminate(), Error("composant retiré");
				return this.engine = e, e;
			}, (e) => {
				throw this.enginePromise = null, e;
			});
		}
		return this.enginePromise;
	}
	dropEngine() {
		let e = this.engine;
		this.engine = null, this.enginePromise = null, this.loaded.clear();
		for (let e of this.specs) this.dirty.add(e.name);
		e && e.terminate().catch(() => void 0);
	}
	publish(e) {
		this.stateValue = {
			...this.stateValue,
			...e
		}, this.outDataProvider && a(this.outDataProvider, this.stateValue), this.dispatchEvent(new CustomEvent("sql-state", {
			detail: this.stateValue,
			bubbles: !0,
			composed: !0
		}));
	}
};
K([n({ type: String })], Z.prototype, "tables", void 0), K([n({ type: String })], Z.prototype, "query", void 0), K([n({
	type: String,
	attribute: "query-from"
})], Z.prototype, "queryFrom", void 0), K([n({ type: String })], Z.prototype, "queries", void 0), K([n({ type: String })], Z.prototype, "params", void 0), K([n({ type: String })], Z.prototype, "control", void 0), K([n({ type: Boolean })], Z.prototype, "manual", void 0), K([n({
	type: Number,
	attribute: "max-rows"
})], Z.prototype, "maxRows", void 0), K([n({
	type: Number,
	attribute: "max-bytes"
})], Z.prototype, "maxBytes", void 0), K([n({
	type: Number,
	attribute: "timeout-ms"
})], Z.prototype, "timeoutMs", void 0), K([n({
	type: String,
	attribute: "out-data-provider"
})], Z.prototype, "outDataProvider", void 0), Z = K([t("sonic-sql")], Z);
function Q(e) {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
}
function $(e) {
	return String(e?.message ?? e).replace(/^Error:\s*/, "").split("\n").filter((e) => e.trim() && !/^\s*at /.test(e)).slice(0, 4).join("\n").slice(0, 600);
}
export { x as DUCKDB_VERSION, J as MAX_ROWS_LIMIT, p as MAX_SQL_CHARS, Z as SonicSql, y as bindParams, k as castFor, g as checkQuery, $ as cleanError, L as createSqlEngine, U as formatOf, G as inputOf, O as isSemicolonCsv, b as isTableName, Y as parseQueries, B as parseTables, j as plainValue, D as readExpr, I as setSqlEngineFactory, W as sniffText, v as sqlLiteral, m as tokenize, A as wrapQuery };
