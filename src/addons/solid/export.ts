/**
 * Exports des solides : STL binaire (impression), 3MF (impression, avec couleurs et pièces nommées), GLB
 * (aperçu dans `sonic-3d`, facettes nettes) et SVG d'une coupe (découpe laser avec `sonic-gcode`).
 * Fonctions pures sur des maillages déjà calculés.
 */

export type MeshData = {
  /** Positions xyz par sommet (mm). */
  positions: Float32Array;
  /** Triangles : 3 indices par triangle. */
  indices: Uint32Array;
};
export type ExportPart = { name: string; color: string; mesh: MeshData };

/** Maillage manifold (`getMesh()`) → positions xyz seules. */
export function meshOf(m: { numProp: number; vertProperties: Float32Array; triVerts: Uint32Array }): MeshData {
  const n = m.vertProperties.length / m.numProp;
  if (m.numProp === 3) return { positions: m.vertProperties.slice(), indices: m.triVerts.slice() };
  const positions = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    positions[i * 3] = m.vertProperties[i * m.numProp];
    positions[i * 3 + 1] = m.vertProperties[i * m.numProp + 1];
    positions[i * 3 + 2] = m.vertProperties[i * m.numProp + 2];
  }
  return { positions, indices: m.triVerts.slice() };
}

function normal(p: Float32Array, a: number, b: number, c: number): [number, number, number] {
  const ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2];
  const vx = p[c * 3] - p[a * 3], vy = p[c * 3 + 1] - p[a * 3 + 1], vz = p[c * 3 + 2] - p[a * 3 + 2];
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  const l = Math.hypot(nx, ny, nz) || 1;
  return [nx / l, ny / l, nz / l];
}

/* ------------------------------------------------------------------ STL */

/** STL binaire de toutes les pièces réunies. */
export function toStl(parts: ExportPart[], title = "creative-stack solid"): Uint8Array {
  const tris = parts.reduce((s, p) => s + p.mesh.indices.length / 3, 0);
  const buf = new ArrayBuffer(84 + tris * 50);
  const dv = new DataView(buf);
  const head = new TextEncoder().encode(title.slice(0, 79));
  new Uint8Array(buf, 0, 80).set(head);
  dv.setUint32(80, tris, true);
  let o = 84;
  for (const { mesh } of parts) {
    const p = mesh.positions, ix = mesh.indices;
    for (let t = 0; t < ix.length; t += 3) {
      const [a, b, c] = [ix[t], ix[t + 1], ix[t + 2]];
      const n = normal(p, a, b, c);
      for (const v of n) { dv.setFloat32(o, v, true); o += 4; }
      for (const k of [a, b, c]) {
        dv.setFloat32(o, p[k * 3], true);
        dv.setFloat32(o + 4, p[k * 3 + 1], true);
        dv.setFloat32(o + 8, p[k * 3 + 2], true);
        o += 12;
      }
      o += 2;
    }
  }
  return new Uint8Array(buf);
}

/* ------------------------------------------------------------------ GLB */

function rgb(color: string): [number, number, number] {
  const h = /^#([0-9a-f]{6})$/i.exec(color)?.[1] ?? "8c8c8c";
  const lin = (x: number) => {
    const c = x / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return [lin(parseInt(h.slice(0, 2), 16)), lin(parseInt(h.slice(2, 4), 16)), lin(parseInt(h.slice(4, 6), 16))];
}

/**
 * GLB : un nœud par pièce, facettes nettes (sommets dédoublés, normale par face), matériau PBR de la couleur.
 * Le repère glTF a Y vers le haut : l'objet (Z vers le haut) est tourné de -90° autour de X.
 */
export function toGlb(parts: ExportPart[]): Uint8Array {
  const chunks: Uint8Array[] = [];
  let offset = 0;
  const bufferViews: Record<string, unknown>[] = [];
  const accessors: Record<string, unknown>[] = [];
  const meshes: Record<string, unknown>[] = [];
  const materials: Record<string, unknown>[] = [];
  const nodes: Record<string, unknown>[] = [];
  const push = (data: Uint8Array, target: number) => {
    const pad = (4 - (data.byteLength % 4)) % 4;
    bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: data.byteLength, target });
    chunks.push(data);
    if (pad) chunks.push(new Uint8Array(pad));
    offset += data.byteLength + pad;
    return bufferViews.length - 1;
  };
  parts.forEach((part, pi) => {
    const p = part.mesh.positions, ix = part.mesh.indices;
    const nTri = ix.length / 3;
    const pos = new Float32Array(nTri * 9), nor = new Float32Array(nTri * 9);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let t = 0; t < nTri; t++) {
      const tri = [ix[t * 3], ix[t * 3 + 1], ix[t * 3 + 2]];
      const n = normal(p, tri[0], tri[1], tri[2]);
      for (let k = 0; k < 3; k++) {
        const v = tri[k];
        for (let a = 0; a < 3; a++) {
          const x = p[v * 3 + a];
          pos[t * 9 + k * 3 + a] = x;
          nor[t * 9 + k * 3 + a] = n[a];
          if (x < min[a]) min[a] = x;
          if (x > max[a]) max[a] = x;
        }
      }
    }
    if (!nTri) { min.fill(0); max.fill(0); }
    const bvP = push(new Uint8Array(pos.buffer), 34962);
    const bvN = push(new Uint8Array(nor.buffer), 34962);
    accessors.push({ bufferView: bvP, componentType: 5126, count: nTri * 3, type: "VEC3", min, max });
    accessors.push({ bufferView: bvN, componentType: 5126, count: nTri * 3, type: "VEC3" });
    const [r, g, b] = rgb(part.color);
    materials.push({ name: part.name, pbrMetallicRoughness: { baseColorFactor: [r, g, b, 1], metallicFactor: 0, roughnessFactor: 0.55 }, doubleSided: false });
    meshes.push({ name: part.name, primitives: [{ attributes: { POSITION: accessors.length - 2, NORMAL: accessors.length - 1 }, material: pi, mode: 4 }] });
    nodes.push({ name: part.name, mesh: pi });
  });
  // Nœud racine : Z vers le haut → Y vers le haut, millimètres → mètres (glTF est en mètres).
  nodes.push({ name: "solid", children: parts.map((_, i) => i), rotation: [-Math.SQRT1_2, 0, 0, Math.SQRT1_2], scale: [0.001, 0.001, 0.001] });
  const json = {
    asset: { version: "2.0", generator: "creative-stack solid" },
    scene: 0,
    scenes: [{ nodes: [nodes.length - 1] }],
    nodes, meshes, materials, accessors, bufferViews,
    buffers: [{ byteLength: offset }],
  };
  let jsonBytes = new TextEncoder().encode(JSON.stringify(json));
  const jpad = (4 - (jsonBytes.byteLength % 4)) % 4;
  if (jpad) {
    const j = new Uint8Array(jsonBytes.byteLength + jpad);
    j.set(jsonBytes);
    j.fill(0x20, jsonBytes.byteLength);
    jsonBytes = j;
  }
  const total = 12 + 8 + jsonBytes.byteLength + 8 + offset;
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true); // glTF
  dv.setUint32(4, 2, true);
  dv.setUint32(8, total, true);
  dv.setUint32(12, jsonBytes.byteLength, true);
  dv.setUint32(16, 0x4e4f534a, true); // JSON
  out.set(jsonBytes, 20);
  let o = 20 + jsonBytes.byteLength;
  dv.setUint32(o, offset, true);
  dv.setUint32(o + 4, 0x004e4942, true); // BIN
  o += 8;
  for (const c of chunks) {
    out.set(c, o);
    o += c.byteLength;
  }
  return out;
}

/* ------------------------------------------------------------------ 3MF */

const esc = (s: string) => s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "\"": "&quot;", "'": "&apos;" })[c] as string);
const fmt = (x: number) => (Math.round(x * 10000) / 10000).toString();

/** 3MF : une pièce = un objet nommé, avec sa couleur (matériaux de base) ; unité : millimètre. */
export function to3mf(parts: ExportPart[]): Uint8Array {
  const mats = parts.map((p) => `<base name="${esc(p.name)}" displaycolor="${p.color.toUpperCase()}FF"/>`).join("");
  const objects: string[] = [];
  const items: string[] = [];
  parts.forEach((p, i) => {
    const id = i + 2;
    const pos = p.mesh.positions, ix = p.mesh.indices;
    const v: string[] = [];
    for (let k = 0; k < pos.length; k += 3) v.push(`<vertex x="${fmt(pos[k])}" y="${fmt(pos[k + 1])}" z="${fmt(pos[k + 2])}"/>`);
    const t: string[] = [];
    for (let k = 0; k < ix.length; k += 3) t.push(`<triangle v1="${ix[k]}" v2="${ix[k + 1]}" v3="${ix[k + 2]}"/>`);
    objects.push(`<object id="${id}" name="${esc(p.name)}" type="model" pid="1" pindex="${i}"><mesh><vertices>${v.join("")}</vertices><triangles>${t.join("")}</triangles></mesh></object>`);
    items.push(`<item objectid="${id}"/>`);
  });
  const model = `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="fr-FR" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Application">creative-stack solid</metadata><resources><basematerials id="1">${mats}</basematerials>${objects.join("")}</resources><build>${items.join("")}</build></model>`;
  const types = `<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>`;
  const rels = `<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>`;
  const enc = new TextEncoder();
  return zipStore([
    { name: "[Content_Types].xml", data: enc.encode(types) },
    { name: "_rels/.rels", data: enc.encode(rels) },
    { name: "3D/3dmodel.model", data: enc.encode(model) },
  ]);
}

let crcTable: Uint32Array | null = null;
export function crc32(data: Uint8Array): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = crcTable[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Archive ZIP sans compression (méthode « stored »), suffisante pour un 3MF. */
export function zipStore(files: { name: string; data: Uint8Array }[]): Uint8Array {
  const enc = new TextEncoder();
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const crc = crc32(f.data);
    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // noms en UTF-8
    lv.setUint16(8, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, f.data.length, true);
    lv.setUint32(22, f.data.length, true);
    lv.setUint16(26, name.length, true);
    local.set(name, 30);
    const central = new Uint8Array(46 + name.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, f.data.length, true);
    cv.setUint32(24, f.data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    central.set(name, 46);
    locals.push(local, f.data);
    centrals.push(central);
    offset += local.length + f.data.length;
  }
  const cdSize = centrals.reduce((s, c) => s + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  const all = [...locals, ...centrals, end];
  const out = new Uint8Array(all.reduce((s, c) => s + c.length, 0));
  let o = 0;
  for (const c of all) {
    out.set(c, o);
    o += c.length;
  }
  return out;
}

/* ------------------------------------------------------------------ SVG d'une coupe */

/** Contours (mm, Y vers le haut) → SVG en millimètres, Y retourné, cadré sur la forme avec une marge. */
export function polygonsToSvg(polys: [number, number][][], opts: { margin?: number; fill?: string; stroke?: string } = {}): { svg: string; width: number; height: number } {
  const m = opts.margin ?? 2;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const r of polys) for (const [x, y] of r) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  if (!Number.isFinite(minX)) { minX = minY = 0; maxX = maxY = 0; }
  const w = maxX - minX + 2 * m, h = maxY - minY + 2 * m;
  const d = polys.filter((r) => r.length >= 3).map((r) => `M${r.map(([x, y]) => `${fmt(x - minX + m)} ${fmt(maxY - y + m)}`).join("L")}Z`).join("");
  const fill = opts.fill ?? "#000000";
  const stroke = opts.stroke ? ` stroke="${esc(opts.stroke)}" stroke-width="0.1"` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${fmt(w)}mm" height="${fmt(h)}mm" viewBox="0 0 ${fmt(w)} ${fmt(h)}"><path d="${d}" fill="${esc(fill)}" fill-rule="evenodd"${stroke}/></svg>`;
  return { svg, width: w, height: h };
}
