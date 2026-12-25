import { asset } from "@/config/cloudinary";

import type { CatalogueId } from "./collections";
import type { FilmId } from "./films";
import type { PictureName, UprightName } from "./pictures";

/** Public addresses of the pictures `scripts/assets/stills.mjs` describes, one helper per folder. */

/** A whole frame, up to 1920 wide. */
export const still = (name: PictureName): string => asset(`portal/stills/${name}`, "landingPage");
/** The same frame cropped upright for phones, 4:5. */
export const tall = (name: UprightName): string =>
  asset(`portal/tall/${name}`, "landingPageMobile");
/** The 16:9 card of a catalogue entry. */
export const card = (id: CatalogueId): string => asset(`portal/cards/${id}`, "programImage");
/** The 2:3 poster of a film. */
export const poster = (id: FilmId): string => asset(`portal/posters/${id}`, "programImage");
