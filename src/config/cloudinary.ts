/**
 * The only file that spells out the Cloudinary host. Every image URL in the app is built here from
 * the cloud name in the environment, so switching accounts is one env var.
 */
export const CLOUD_NAME: string = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "";

if (!CLOUD_NAME && import.meta.env.DEV) {
  console.warn("VITE_CLOUDINARY_CLOUD_NAME is not set; images will not resolve.");
}

export const CDN = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload`;

/**
 * The named transformations the Cloudinary account has to define. It runs with strict
 * transformations on, so nothing else is delivered: `scripts/assets/upload.mjs` creates them.
 */
export type NamedTransformation = "programImage" | "landingPage" | "landingPageMobile";

/** `asset("portal/cards/sintel", "programImage")` → `${CDN}/t_programImage/portal/cards/sintel`. */
export const asset = (publicId: string, transformation: NamedTransformation): string =>
  `${CDN}/t_${transformation}/${publicId}`;
