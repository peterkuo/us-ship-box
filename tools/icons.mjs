// Geometric Muji-style parcel box icon on #345747 sage background with #f5f3ec ink.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay;
  const wx = px - ax, wy = py - ay;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

mkdirSync('icons', { recursive: true });

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const cx = n / 2;
  const cy = n / 2;
  const r = n * 0.28;
  const top = [cx, cy - r];
  const right = [cx + r * 0.866, cy - r * 0.5];
  const bottomRight = [cx + r * 0.866, cy + r * 0.5];
  const bottom = [cx, cy + r];
  const bottomLeft = [cx - r * 0.866, cy + r * 0.5];
  const left = [cx - r * 0.866, cy - r * 0.5];
  const center = [cx, cy];
  const tapeA = [cx - r * 0.433, cy - r * 0.75];
  const tapeB = [cx + r * 0.433, cy - r * 0.25];
  const stroke = Math.max(2, n * 0.032);

  const edges = [
    [top, right], [right, bottomRight], [bottomRight, bottom],
    [bottom, bottomLeft], [bottomLeft, left], [left, top],
    [left, center], [right, center], [center, bottom],
    [tapeA, tapeB]
  ];

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let minDist = Infinity;
      for (const [a, b] of edges) {
        const d = distToSegment(x + 0.5, y + 0.5, a[0], a[1], b[0], b[1]);
        if (d < minDist) minDist = d;
      }
      const ink = minDist < stroke;
      data.writeUIntBE(ink ? 0xf5f3ec : 0x345747, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
