// Custom minimalist stepped-ladder icon for es-autonomo-fee (#f5f3ec & #d9a441 on #2f5746 sage).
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

function inRoundedRect(u, v, x, y, w, h, r) {
  const cx = Math.max(x + r, Math.min(x + w - r, u));
  const cy = Math.max(y + r, Math.min(y + h - r, v));
  return u >= x && u <= x + w && v >= y && v <= y + h && Math.hypot(u - cx, v - cy) <= r + 0.001;
}

mkdirSync('icons', { recursive: true });
const heights = [0.22, 0.34, 0.48, 0.62, 0.74];
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const padX = n * 0.16;
  const totalW = n - padX * 2;
  const slotW = totalW / heights.length;
  const barW = slotW * 0.68;
  const baseBottom = n * 0.78;
  const maxH = n * 0.56;
  const r = Math.max(2, n * 0.025);
  const dashY = n * 0.66;
  const dashH = Math.max(2, n * 0.024);

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      let color = 0x2f5746;

      // Subtle dashed Tarifa Plana horizontal guide
      if (Math.abs(v - dashY) <= dashH && u >= padX && u <= n - padX) {
        const seg = Math.floor((u - padX) / (n * 0.065));
        if (seg % 2 === 0) color = 0xd9a441;
      }

      // 5 rising stepped bars representing the 15-tier RETA quota ladder
      for (let i = 0; i < heights.length; i++) {
        const bx = padX + i * slotW + (slotW - barW) / 2;
        const bh = maxH * heights[i];
        const by = baseBottom - bh;
        if (inRoundedRect(u, v, bx, by, barW, bh, r)) {
          color = i === 2 ? 0xd9a441 : 0xf5f3ec;
          break;
        }
      }

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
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
