/**
 * Archive ZIP « stockée » (sans compression : les JPEG et PNG ne gagnent rien à la recompression),
 * écrite d'un bloc. Noms en UTF-8 (bit 11), dates DOS, CRC-32. Ni ZIP64 ni chiffrement : au plus
 * 65 535 fichiers et 4 Go au total, largement au-delà d'un jeu de photos pris au téléphone.
 */

export type ZipEntry = { name: string; data: Uint8Array; date?: Date };

const MAX_ENTRIES = 0xffff;
const MAX_TOTAL = 0xffffffff;

let table: Uint32Array | null = null;
function crcTable(): Uint32Array {
  if (table) return table;
  table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
}

export function crc32(data: Uint8Array): number {
  const t = crcTable();
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = t[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function dosTime(d: Date): { time: number; date: number } {
  const y = Math.min(2107, Math.max(1980, d.getFullYear()));
  return {
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
    date: ((y - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  };
}

/** Chemin sûr dans l'archive : barres obliques, sans `..`, sans racine ni caractère de contrôle. */
export function safeZipPath(name: string): string {
  const parts = name.replace(/\\/g, "/").split("/")
    .map((p) => p.replace(/[\u0000-\u001f\u007f:*?"<>|]/g, "_").trim())
    .filter((p) => p && p !== "." && p !== "..");
  return parts.join("/") || "fichier";
}

/** Assemble l'archive. Lève une erreur au-delà de 65 535 fichiers ou de 4 Go. */
export function zipStore(entries: ZipEntry[]): Uint8Array {
  if (entries.length > MAX_ENTRIES) throw new Error(`archive : ${MAX_ENTRIES} fichiers au plus`);
  const enc = new TextEncoder();
  const prepared = entries.map((e) => {
    const name = enc.encode(safeZipPath(e.name));
    const { time, date } = dosTime(e.date ?? new Date());
    return { name, data: e.data, crc: crc32(e.data), time, date };
  });
  const localSize = prepared.reduce((s, p) => s + 30 + p.name.length + p.data.length, 0);
  const centralSize = prepared.reduce((s, p) => s + 46 + p.name.length, 0);
  const total = localSize + centralSize + 22;
  if (total > MAX_TOTAL) throw new Error("archive : 4 Go au plus");
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  let o = 0;
  const offsets: number[] = [];
  for (const p of prepared) {
    offsets.push(o);
    dv.setUint32(o, 0x04034b50, true);
    dv.setUint16(o + 4, 20, true); // version nécessaire
    dv.setUint16(o + 6, 0x0800, true); // noms UTF-8
    dv.setUint16(o + 8, 0, true); // stocké
    dv.setUint16(o + 10, p.time, true);
    dv.setUint16(o + 12, p.date, true);
    dv.setUint32(o + 14, p.crc, true);
    dv.setUint32(o + 18, p.data.length, true);
    dv.setUint32(o + 22, p.data.length, true);
    dv.setUint16(o + 26, p.name.length, true);
    dv.setUint16(o + 28, 0, true);
    out.set(p.name, o + 30);
    out.set(p.data, o + 30 + p.name.length);
    o += 30 + p.name.length + p.data.length;
  }
  const cdStart = o;
  prepared.forEach((p, i) => {
    dv.setUint32(o, 0x02014b50, true);
    dv.setUint16(o + 4, 0x031e, true); // fait par : Unix, 3.0
    dv.setUint16(o + 6, 20, true);
    dv.setUint16(o + 8, 0x0800, true);
    dv.setUint16(o + 10, 0, true);
    dv.setUint16(o + 12, p.time, true);
    dv.setUint16(o + 14, p.date, true);
    dv.setUint32(o + 16, p.crc, true);
    dv.setUint32(o + 20, p.data.length, true);
    dv.setUint32(o + 24, p.data.length, true);
    dv.setUint16(o + 28, p.name.length, true);
    dv.setUint16(o + 30, 0, true); // extra
    dv.setUint16(o + 32, 0, true); // commentaire
    dv.setUint16(o + 34, 0, true); // disque
    dv.setUint16(o + 36, 0, true); // attributs internes
    dv.setUint32(o + 38, (0o100644 << 16) >>> 0, true); // fichier ordinaire rw-r--r--
    dv.setUint32(o + 42, offsets[i], true);
    out.set(p.name, o + 46);
    o += 46 + p.name.length;
  });
  dv.setUint32(o, 0x06054b50, true);
  dv.setUint16(o + 4, 0, true);
  dv.setUint16(o + 6, 0, true);
  dv.setUint16(o + 8, prepared.length, true);
  dv.setUint16(o + 10, prepared.length, true);
  dv.setUint32(o + 12, o - cdStart, true);
  dv.setUint32(o + 16, cdStart, true);
  dv.setUint16(o + 20, 0, true);
  return out;
}
