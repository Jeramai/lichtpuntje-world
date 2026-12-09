import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { PAPER } from "../shared/manifest";

const OUT = new URL("../public/", import.meta.url).pathname;
const SPARK = "M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z";
const ACCENT = "#E5482D";

const sparks = (fill: string, scale = 1) =>
  `<g transform="translate(50 50) scale(${scale}) translate(-50 -50)">` +
  `<path transform="translate(13.6 23.8) scale(2.6)" d="${SPARK}" fill="${fill}"/>` +
  `<path transform="translate(63.6 13.8) scale(0.95)" d="${SPARK}" fill="${fill}"/></g>`;
const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${body}</svg>`;
const icon = (scale: number) => svg(`<rect width="100" height="100" fill="${PAPER}"/>${sparks(ACCENT, scale)}`);

const png = (source: string, size: number, name: string) =>
  sharp(Buffer.from(source), { density: (72 * size * 4) / 100 })
    .resize(size, size)
    .png()
    .toFile(`${OUT}${name}`);

writeFileSync(`${OUT}icon.svg`, `${icon(1)}\n`);
await png(icon(1), 192, "icon-192.png");
await png(icon(1), 512, "icon-512.png");
await png(icon(0.74), 512, "icon-maskable-512.png");
await png(icon(1), 180, "apple-touch-icon.png");
// Android paints the badge in one colour, so it must be a white shape on transparent.
await png(svg(sparks("#fff", 1.12)), 96, "badge-96.png");
await png(svg(sparks(ACCENT, 1.12)), 192, "notification-192.png");
