/**
 * Écrit un petit modèle ONNX (fichier protobuf) à partir d'une description JSON : de quoi exporter un réseau
 * appris dans la page vers un format que relisent ONNX Runtime, PyTorch, Netron… Aucun calcul n'est fait ici.
 * Champs du format : https://github.com/onnx/onnx/blob/main/onnx/onnx.proto
 */

export type OnnxPort = { name: string; shape: (number | string)[] };
export type OnnxAttribute = number | string | number[] | { float: number | number[] };
export type OnnxModel = {
  name?: string;
  /** Texte libre lu par les outils (sens des entrées et sorties…). */
  doc?: string;
  /** Version du jeu d'opérateurs ONNX (défaut 13). */
  opset?: number;
  /** Entrées et sorties en float32 ; une dimension texte (`"N"`) est libre. */
  inputs: OnnxPort[];
  outputs: OnnxPort[];
  /** Poids en float32, valeurs rangées ligne par ligne. */
  tensors?: { name: string; shape: number[]; data: number[] }[];
  /** Opérations dans l'ordre du calcul. Attribut : entier → int, décimal → float, `{float: 1}` force float. */
  nodes: { op: string; inputs: string[]; outputs: string[]; attributes?: Record<string, OnnxAttribute> }[];
};

/** Nombre maximal de poids (16 Mo de fichier). */
export const ONNX_MAX_VALUES = 4 * 1024 * 1024;

const FLOAT = 1;
const utf8 = new TextEncoder();

function varint(value: number): number[] {
  let v = BigInt.asUintN(64, BigInt(value));
  const out: number[] = [];
  do {
    const b = Number(v & 127n);
    v >>= 7n;
    out.push(v ? b | 128 : b);
  } while (v);
  return out;
}

function floats(values: number[]): Uint8Array {
  const view = new DataView(new ArrayBuffer(values.length * 4));
  values.forEach((v, i) => view.setFloat32(i * 4, v, true));
  return new Uint8Array(view.buffer);
}

/** Message protobuf en cours d'écriture. */
class Message {
  private parts: Uint8Array[] = [];

  int(field: number, value: number): this {
    this.parts.push(Uint8Array.from([...varint(field * 8), ...varint(value)]));
    return this;
  }

  float(field: number, value: number): this {
    this.parts.push(Uint8Array.from(varint(field * 8 + 5)), floats([value]));
    return this;
  }

  bytes(field: number, value: Uint8Array | string | Message): this {
    const data = value instanceof Message ? value.done() : typeof value === "string" ? utf8.encode(value) : value;
    this.parts.push(Uint8Array.from([...varint(field * 8 + 2), ...varint(data.length)]), data);
    return this;
  }

  done(): Uint8Array<ArrayBuffer> {
    const out = new Uint8Array(this.parts.reduce((n, p) => n + p.length, 0));
    let at = 0;
    for (const p of this.parts) {
      out.set(p, at);
      at += p.length;
    }
    return out;
  }
}

const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);
const rec = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

function text(v: unknown, what: string): string {
  if (typeof v !== "string" || !v) throw new Error(`onnx : ${what} manquant`);
  return v;
}

function finite(v: unknown, what: string): number {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`onnx : ${what} n'est pas un nombre`);
  return v;
}

function dimension(v: unknown, what: string): number {
  const n = finite(v, what);
  if (!Number.isInteger(n) || n < 1) throw new Error(`onnx : ${what} doit être un entier positif`);
  return n;
}

function port(v: unknown): Message {
  const p = rec(v);
  const name = text(p.name, "nom d'entrée ou de sortie");
  const shape = new Message();
  for (const d of list(p.shape)) {
    shape.bytes(1, typeof d === "string" ? new Message().bytes(2, d) : new Message().int(1, dimension(d, `dimension de ${name}`)));
  }
  return new Message().bytes(1, name).bytes(2, new Message().bytes(1, new Message().int(1, FLOAT).bytes(2, shape)));
}

function attribute(name: string, v: unknown): Message {
  const m = new Message().bytes(1, name);
  const forced = v && typeof v === "object" && !Array.isArray(v) ? (v as { float?: unknown }).float : undefined;
  const value = forced ?? v;
  if (typeof value === "string") return m.bytes(4, value).int(20, 3);
  const what = `attribut ${name}`;
  const values = list(value).map((n) => finite(n, what));
  const whole = forced === undefined && values.every(Number.isInteger);
  if (!Array.isArray(value)) return whole ? m.int(3, values[0]).int(20, 2) : m.float(2, finite(values[0], what)).int(20, 1);
  for (const n of values) whole ? m.int(8, n) : m.float(7, n);
  return m.int(20, whole ? 7 : 6);
}

/** Encode le modèle. Lève une erreur lisible si la description est incomplète ou incohérente. */
export function encodeOnnx(model: unknown): Uint8Array<ArrayBuffer> {
  const o = rec(model);
  const graph = new Message();
  const known = new Set<string>();
  const nodes = list(o.nodes).map(rec);
  if (!nodes.length) throw new Error("onnx : aucun nœud");

  for (const p of list(o.inputs)) known.add(text(rec(p).name, "nom d'entrée"));
  let total = 0;
  const tensors = list(o.tensors).map((v) => {
    const t = rec(v);
    const name = text(t.name, "nom de tenseur");
    const dims = list(t.shape).map((d) => dimension(d, `dimension de ${name}`));
    const data = list(t.data);
    const size = dims.reduce((a, b) => a * b, 1);
    if (data.length !== size) throw new Error(`onnx : ${name} a ${data.length} valeurs au lieu de ${size}`);
    total += size;
    if (total > ONNX_MAX_VALUES) throw new Error("onnx : modèle trop gros");
    known.add(name);
    const m = new Message();
    for (const d of dims) m.int(1, d);
    return m.int(2, FLOAT).bytes(8, name).bytes(9, floats(data.map((n) => finite(n, `une valeur de ${name}`))));
  });

  for (const n of nodes) {
    const op = text(n.op, "op");
    const m = new Message();
    for (const i of list(n.inputs)) {
      // Une entrée facultative absente s'écrit "" en ONNX.
      if (i !== "" && !known.has(text(i, `entrée de ${op}`))) throw new Error(`onnx : ${op} lit « ${String(i)} », inconnu à cet endroit`);
      m.bytes(1, i as string);
    }
    for (const out of list(n.outputs)) {
      known.add(text(out, `sortie de ${op}`));
      m.bytes(2, out as string);
    }
    m.bytes(4, op);
    for (const [k, v] of Object.entries(rec(n.attributes))) m.bytes(5, attribute(k, v));
    graph.bytes(1, m);
  }

  graph.bytes(2, typeof o.name === "string" && o.name ? o.name : "modele");
  for (const t of tensors) graph.bytes(5, t);
  for (const p of list(o.inputs)) graph.bytes(11, port(p));
  if (!list(o.outputs).length) throw new Error("onnx : aucune sortie");
  for (const p of list(o.outputs)) {
    const name = text(rec(p).name, "nom de sortie");
    if (!known.has(name)) throw new Error(`onnx : la sortie « ${name} » n'est calculée par aucun nœud`);
    graph.bytes(12, port(p));
  }

  const file = new Message().int(1, 8).bytes(2, "creative-stack");
  if (typeof o.doc === "string" && o.doc) file.bytes(6, o.doc);
  return file
    .bytes(7, graph)
    .bytes(8, new Message().bytes(1, "").int(2, o.opset === undefined ? 13 : dimension(o.opset, "opset")))
    .done();
}
