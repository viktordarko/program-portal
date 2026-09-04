import { Cloudinary, CloudinaryImage, Transformation } from "@cloudinary/url-gen";
import { name } from "@cloudinary/url-gen/actions/namedTransformation";

import { CLOUD_NAME } from "@/config/cloudinary";

const UPLOAD = "/image/upload/";

/**
 * A transformation component: one or more `xy_value` pairs joined by commas, such as
 * `t_landingPage`, `f_auto` or `c_fill,w_800`. The prefix is at most three letters, which is
 * what separates it from a folder like `portal` or an id like `logo-white_abc123`.
 */
const TRANSFORMATION = /^[a-z]{1,3}_[^,/]+(?:,[a-z]{1,3}_[^,/]+)*$/u;
const VERSION = /^v\d+$/u;

/**
 * The public id inside a Cloudinary delivery URL.
 *
 * This used to be `imgSrc.split("/").slice(-2).join("/")` — the last two segments — which
 * silently assumed every asset sits exactly one folder deep. An id nested any deeper lost its
 * leading folders and 404'd, and one nested less picked up a transformation as its folder.
 * Parse from the delivery prefix instead and drop what is demonstrably not part of the id.
 */
export const publicIdFromUrl = (imgSrc: string): string => {
  const at = imgSrc.indexOf(UPLOAD);
  // Not a delivery URL. Hand it back untouched: it is already an id, or something we cannot
  // improve by guessing.
  if (at === -1) return imgSrc;

  const segments = imgSrc
    .slice(at + UPLOAD.length)
    .split("/")
    .filter(Boolean);
  while (segments.length > 1) {
    const [first] = segments;
    if (first === undefined || !(TRANSFORMATION.test(first) || VERSION.test(first))) break;
    segments.shift();
  }
  return segments.join("/");
};

const versionFromUrl = (imgSrc: string): string | undefined => imgSrc.match(/\/v(\d+)\//u)?.[1];

export const createCloudinaryImage = (imgSrc: string): CloudinaryImage => {
  const cld = new Cloudinary({ cloud: { cloudName: CLOUD_NAME } });

  return cld
    .image(publicIdFromUrl(imgSrc))
    .addTransformation(new Transformation().namedTransformation(name("landingPage")))
    .setVersion(versionFromUrl(imgSrc) ?? "1");
};
