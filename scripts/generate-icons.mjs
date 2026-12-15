import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ICONS_DIR = path.join(ROOT, 'src-tauri', 'icons');
fs.mkdirSync(ICONS_DIR, { recursive: true });

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[n] = c >>> 0;
}
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const pngChunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4); crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
};
function renderParamRgba(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const c = (size - 1) / 2, maxR = size * 0.46;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const norm = Math.hypot(x - c, y - c) / maxR, idx = (y * size + x) * 4;
    if (norm > 1.05) continue;
    let r = 6, g = 22, b = 26, a = 255;
    if (Math.abs(norm - 0.88) < 0.08) { const k = 1 - Math.abs(norm - 0.88) / 0.08; r += (120 - r) * k; g += (255 - g) * k; b += (226 - b) * k; }
    if (Math.abs(norm - 0.58) < 0.065) { const k = 1 - Math.abs(norm - 0.58) / 0.065; r += (40 - r) * k; g += (196 - g) * k; b += (184 - b) * k; }
    if (norm < 0.34) { const k = 1 - norm / 0.34; r += (230 - r) * k; g += (255 - g) * k; b += (250 - b) * k; }
    if (norm > 0.98) a = Math.max(0, Math.min(255, Math.round(255 * (1.05 - norm) / 0.07)));
    rgba[idx] = Math.round(r); rgba[idx + 1] = Math.round(g); rgba[idx + 2] = Math.round(b); rgba[idx + 3] = a;
  }
  return rgba;
}
function encodePng(size, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  const stride = size * 4, raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) { raw[y * (stride + 1)] = 0; rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride); }
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', zlib.deflateSync(raw, { level: 9 })), pngChunk('IEND', Buffer.alloc(0))]);
}
function encodeIco(entries) {
  const header = Buffer.alloc(6); header.writeUInt16LE(1, 2); header.writeUInt16LE(entries.length, 4);
  const dir = Buffer.alloc(entries.length * 16); let offset = 6 + dir.length;
  entries.forEach((e, i) => {
    const p = i * 16; dir[p] = e.size >= 256 ? 0 : e.size; dir[p + 1] = e.size >= 256 ? 0 : e.size;
    dir.writeUInt16LE(1, p + 4); dir.writeUInt16LE(32, p + 6); dir.writeUInt32LE(e.png.length, p + 8); dir.writeUInt32LE(offset, p + 12);
    offset += e.png.length;
  });
  return Buffer.concat([header, dir, ...entries.map((e) => e.png)]);
}
const p32 = encodePng(32, renderParamRgba(32)), p128 = encodePng(128, renderParamRgba(128)), p256 = encodePng(256, renderParamRgba(256));
fs.writeFileSync(path.join(ICONS_DIR, '32x32.png'), p32);
fs.writeFileSync(path.join(ICONS_DIR, '128x128.png'), p128);
fs.writeFileSync(path.join(ICONS_DIR, '128x128@2x.png'), p256);
fs.writeFileSync(path.join(ICONS_DIR, 'icon.png'), p256);
fs.writeFileSync(path.join(ICONS_DIR, 'icon.ico'), encodeIco([{ size: 32, png: p32 }, { size: 128, png: p128 }, { size: 256, png: p256 }]));
