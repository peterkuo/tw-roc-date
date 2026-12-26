// Minimalist tactile sliding-ruler icon for tw-roc-date (deep pine #345747 & warm paper #f5f3ec).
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

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0x345747;
  const fg = 0xf5f3ec;
  const soft = 0xa9bcb0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      let color = bg;

      // Outer rounded ruler frame (horizontal minimalist scale)
      const inBar = nx >= 0.16 && nx <= 0.84 && ny >= 0.36 && ny <= 0.64;
      const inBarBorder = inBar && (nx < 0.19 || nx > 0.81 || ny < 0.395 || ny > 0.605);
      // Scale tick marks along top of bar
      const tickX = Math.abs(((nx - 0.22) * 10) - Math.round((nx - 0.22) * 10));
      const inTick = nx >= 0.21 && nx <= 0.79 && tickX < 0.12 && ny >= 0.395 && ny <= 0.47;
      // Tactile slider thumb notch near 62% mark
      const inThumb = nx >= 0.54 && nx <= 0.66 && ny >= 0.24 && ny <= 0.76;
      const inThumbCut = nx >= 0.585 && nx <= 0.615 && ny >= 0.33 && ny <= 0.67;

      if (inThumb) {
        color = inThumbCut ? bg : fg;
      } else if (inBarBorder) {
        color = fg;
      } else if (inTick) {
        color = soft;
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
