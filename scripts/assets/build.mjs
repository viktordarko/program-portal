/**
 * Builds `assets-to-upload/portal/` from the list in `stills.mjs`.
 *
 *   pnpm assets:build
 *
 * Sources are fetched once into `assets-to-upload/sources/` and kept, so a second run is offline.
 * Taking a frame out of a film needs `ffmpeg` on the path; everything else needs only this repo.
 */
import { execFile } from "node:child_process";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

import sharp from "sharp";

import { CARDS, POSTERS, STILLS } from "./stills.mjs";

const run = promisify(execFile);
const ROOT = path.resolve(import.meta.dirname, "../../assets-to-upload");
const SOURCES = path.join(ROOT, "sources");
const OUT = path.join(ROOT, "portal");

const CARD = { width: 1280, height: 720 };
const POSTER = { width: 800, height: 1200 };
const TALL = { width: 1080, height: 1350 };
const DARK = "#0d0d12";

const fetchSource = async (name, { from, at }) => {
  const known = (await readdir(SOURCES)).find((file) => path.parse(file).name === name);
  if (known) return path.join(SOURCES, known);

  if (at !== undefined) {
    const file = path.join(SOURCES, `${name}.png`);
    await run("ffmpeg", ["-v", "error", "-ss", String(at), "-i", from, "-frames:v", "1", file]);
    return file;
  }
  const response = await fetch(from, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!response.ok) throw new Error(`${name}: ${response.status} from ${from}`);
  const type = response.headers.get("content-type")?.split("/")[1]?.split(";")[0] ?? "img";
  const file = path.join(SOURCES, `${name}.${type}`);
  await writeFile(file, Buffer.from(await response.arrayBuffer()));
  return file;
};

/** The piece of the source the still is made of: without its letterbox (`trim`), or just `part`. */
const open = async (name, piece) => {
  const still = STILLS[name];
  const image = sharp(await fetchSource(name, still));
  const source = await image.metadata();
  const { trim = 0, part = piece ?? { left: 0, top: trim, width: 1, height: 1 - trim * 2 } } =
    still;
  const width = Math.round(source.width * part.width);
  const height = Math.round(source.height * part.height);
  const buffer = await image
    .extract({
      left: Math.round(source.width * part.left),
      top: Math.round(source.height * part.top),
      width,
      height,
    })
    .toBuffer();
  return { buffer, width, height, still };
};

/** Fills `size`, keeping `focus` in view; a `whole` still is fitted inside it instead. */
const crop = async (name, size, { ground, part, mirror } = {}) => {
  const { buffer, width, height, still } = await open(name, part);
  if (mirror) {
    const missing = Math.max(0, Math.round((width * size.height) / size.width) - height);
    const top = Math.floor(missing / 2);
    const taller = await sharp(buffer)
      .extend({ top, bottom: missing - top, extendWith: "mirror" })
      .toBuffer();
    return sharp(taller).resize(size.width, size.height);
  }
  if (ground || still.whole) {
    return sharp(buffer).resize({ ...size, fit: "contain", background: ground ?? DARK });
  }
  const ratio = size.width / size.height;
  const cropWidth = Math.min(width, Math.round(height * ratio));
  const cropHeight = Math.min(height, Math.round(width / ratio));
  const left = Math.min(
    Math.max(Math.round(width * (still.focus ?? 0.5) - cropWidth / 2), 0),
    width - cropWidth,
  );
  const top = Math.round((height - cropHeight) / 2);
  return sharp(buffer)
    .extract({ left, top, width: cropWidth, height: cropHeight })
    .resize(size.width, size.height);
};

const save = async (image, folder, name) => {
  await mkdir(path.join(OUT, folder), { recursive: true });
  await image
    .flatten({ background: DARK })
    .webp({ quality: 84 })
    .toFile(path.join(OUT, folder, `${name}.webp`));
};

await mkdir(SOURCES, { recursive: true });
// Only the folders this script owns: anything else under `portal/` was put there by hand.
for (const folder of ["stills", "tall", "cards", "posters"]) {
  await rm(path.join(OUT, folder), { recursive: true, force: true });
}

for (const name of Object.keys(STILLS)) {
  const { buffer, still } = await open(name);
  await save(sharp(buffer).resize({ width: 1920, withoutEnlargement: true }), "stills", name);
  if (!still.whole) await save(await crop(name, TALL), "tall", name);
}
for (const [id, name] of Object.entries(CARDS)) {
  await save(await crop(name, CARD), "cards", id);
}
for (const [id, { still, ...options }] of Object.entries(POSTERS)) {
  await save(await crop(still, POSTER, options), "posters", id);
}

console.log(
  `${Object.keys(STILLS).length} stills, ${Object.keys(CARDS).length} cards, ${Object.keys(POSTERS).length} posters in ${path.relative(process.cwd(), OUT)}`,
);
