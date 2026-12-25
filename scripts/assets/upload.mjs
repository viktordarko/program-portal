/**
 * Puts the pictures `pnpm assets:build` makes on Cloudinary, under the ids the site asks for, and
 * defines the three named transformations they are delivered with. Name folders to send only those.
 *
 *   CLOUDINARY_URL=cloudinary://<key>:<secret>@<cloud> pnpm assets:upload [folder …]
 *
 * The address is on the account's dashboard, under API Keys. Pass it on the command line or export
 * it in the shell: it holds a secret, so it does not belong in `.env`, and nothing here prints it.
 * Running it again replaces what is there, so an upload that was cut short can simply be repeated.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const SOURCE = path.join(ROOT, "assets-to-upload");
const AT_ONCE = 6;
/** The folders `build.mjs` fills. Anything else lying in `assets-to-upload` stays here. */
const FOLDERS = ["stills", "tall", "cards", "posters"];

/** The names `src/config/cloudinary.ts` knows. Nothing is cropped here: the files already are. */
const TRANSFORMATIONS = {
  programImage: "c_limit,w_960/f_auto/q_auto",
  landingPage: "c_limit,w_1920/f_auto/q_auto",
  landingPageMobile: "c_limit,w_1080/f_auto/q_auto",
};

const account = () => {
  const { protocol, username, password, hostname } = URL.parse(process.env.CLOUDINARY_URL) ?? {};
  if (protocol !== "cloudinary:" || !username || !password || !hostname) {
    console.error("Set CLOUDINARY_URL to cloudinary://<key>:<secret>@<cloud> and run this again.");
    process.exit(1);
  }
  const credentials = `${decodeURIComponent(username)}:${decodeURIComponent(password)}`;
  return {
    api: `https://api.cloudinary.com/v1_1/${hostname}`,
    cloud: hostname,
    authorization: `Basic ${Buffer.from(credentials).toString("base64")}`,
  };
};

const { api, cloud, authorization } = account();

/** Resolves to the answer, whatever its status; the caller decides which ones are a failure. */
const send = (method, address, body) =>
  fetch(`${api}/${address}`, { method, body, headers: { authorization } });

const reason = async (response) => {
  const answer = await response.json().catch(() => null);
  return `${response.status} ${answer?.error?.message ?? response.statusText}`;
};

const define = async (name, transformation) => {
  const address = `transformations/${name}`;
  const created = await send(
    "POST",
    address,
    new URLSearchParams({ transformation, allowed_for_strict: "true" }),
  );
  if (created.ok) return "created";
  // It exists already: bring its definition up to date instead.
  const updated = await send(
    "PUT",
    address,
    new URLSearchParams({ unsafe_update: transformation, allowed_for_strict: "true" }),
  );
  if (updated.ok) return "updated";
  throw new Error(`${name}: ${await reason(updated)}`);
};

const upload = async (file) => {
  const id = path
    .relative(SOURCE, file)
    .replace(/\.\w+$/u, "")
    .split(path.sep)
    .join("/");
  const form = new FormData();
  form.set("file", new Blob([await readFile(file)]), path.basename(file));
  form.set("public_id", id);
  form.set("overwrite", "true");
  form.set("invalidate", "true");
  const response = await send("POST", "image/upload", form);
  if (!response.ok) throw new Error(`${id}: ${await reason(response)}`);
};

const asked = process.argv.slice(2);
const unknown = asked.filter((folder) => !FOLDERS.includes(folder));
if (unknown.length > 0) {
  console.error(`No such folder: ${unknown.join(", ")}. There is ${FOLDERS.join(", ")}.`);
  process.exit(1);
}
const folders = asked.length > 0 ? asked : FOLDERS;
const files = (await readdir(path.join(SOURCE, "portal"), { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name.endsWith(".webp"))
  .map((entry) => path.join(entry.parentPath, entry.name))
  .filter((file) => {
    const [, folder] = path.relative(SOURCE, file).split(path.sep);
    return folders.includes(folder);
  });
if (files.length === 0) {
  console.error("Nothing to upload. Run `pnpm assets:build` first.");
  process.exit(1);
}

for (const [name, transformation] of Object.entries(TRANSFORMATIONS)) {
  console.log(`${name}: ${await define(name, transformation)}`);
}

const failed = [];
const queue = [...files];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    for (let file = queue.shift(); file; file = queue.shift()) {
      await upload(file).catch((error) => failed.push(error.message));
    }
  }),
);

console.log(`${files.length - failed.length} of ${files.length} files are on ${cloud}.`);
if (failed.length > 0) {
  console.error(failed.join("\n"));
  process.exitCode = 1;
}
