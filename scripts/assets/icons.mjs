/**
 * The site's own mark: the icons a browser, a phone or an installed app shows. Run it with
 * `pnpm assets:icons`; what it writes to `public/favicons` is committed.
 *
 * The mark is the wordmark in one letter, a C and the red spot that follows the name.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "../..");
const PUBLIC = path.join(ROOT, "public");
const ICONS = path.join(PUBLIC, "favicons");
const DARK = "#15151d";
const VELVET = "#c8283a";

/** `corner` rounds the tile; phones cut their own shape, so theirs is left square. */
const mark = ({
  corner = 0,
  scale = 1,
} = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="${corner}" fill="${DARK}"/>
  <g transform="translate(32 32) scale(${scale})">
    <path d="M13.8 -13.8A19.5 19.5 0 1 0 13.8 13.8" fill="none" stroke="#fff" stroke-width="11"/>
    <circle r="6.5" fill="${VELVET}"/>
  </g>
</svg>
`;

const png = (svg, size, name) =>
  sharp(Buffer.from(svg), { density: 72 * (size / 32) })
    .resize(size, size)
    .png()
    .toFile(path.join(ICONS, name));

await mkdir(ICONS, { recursive: true });
await writeFile(path.join(ICONS, "favicon.svg"), mark({ corner: 12 }));
await png(mark({ corner: 12 }), 96, "favicon-96x96.png");
await png(mark({ scale: 0.88 }), 180, "apple-touch-icon.png");
// Maskable: everything that matters stays inside the middle 80%.
await png(mark({ scale: 0.8 }), 192, "web-app-manifest-192x192.png");
await png(mark({ scale: 0.8 }), 512, "web-app-manifest-512x512.png");
