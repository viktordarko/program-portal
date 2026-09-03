/**
 * The only file allowed to spell out the Cloudinary host. Every image URL in the app is
 * built here from the cloud name in the environment, and seed/content JSON carries a
 * `{{CDN}}` placeholder that `expandMedia` fills in at load time — so switching accounts
 * is one env var.
 */
export const CLOUD_NAME: string = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "";

if (!CLOUD_NAME && import.meta.env.DEV) {
  console.warn("VITE_CLOUDINARY_CLOUD_NAME is not set; images will not resolve.");
}

export const CDN = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload`;

/** Named transformations the portal expects to exist in the Cloudinary account. */
export type NamedTransformation =
  | "programImage"
  | "lockedProgram"
  | "logo"
  | "smallLogo"
  | "landingPage"
  | "landingPageMobile"
  | "homebanners";

/** `asset("portal/logo-white", "logo")` → `${CDN}/t_logo/portal/logo-white`. */
export const asset = (publicId: string, transformation?: NamedTransformation): string =>
  transformation ? `${CDN}/t_${transformation}/${publicId}` : `${CDN}/${publicId}`;

/**
 * Replaces every `{{CDN}}` placeholder in a JSON-serialisable value. Round-tripping through
 * JSON only rewrites string contents, so the shape that goes in is the shape that comes out.
 */
export const expandMedia = <T>(value: T): T =>
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- shape-preserving, see above
  JSON.parse(JSON.stringify(value).replaceAll("{{CDN}}", CDN)) as T;
