import type { FilmDetails } from "@/interfaces";

type Licence = FilmDetails["licence"];

const creativeCommons = (terms: string, version: string): Licence => ({
  name: `CC ${terms.toUpperCase()} ${version}`,
  url: `https://creativecommons.org/licenses/${terms}/${version}/`,
});

export const CC_BY_25 = creativeCommons("by", "2.5");
export const CC_BY_3 = creativeCommons("by", "3.0");
export const CC_BY_4 = creativeCommons("by", "4.0");
export const CC_BY_SA_3 = creativeCommons("by-sa", "3.0");
/** No film: two stills from Spring. */
export const CC_BY_SA_4 = creativeCommons("by-sa", "4.0");
/** May be shown and shared, but not altered. Its stills are never cropped on this site. */
export const CC_BY_ND_2 = creativeCommons("by-nd", "2.0");
/** May be shown and shared, but not sold. */
export const CC_BY_NC_SA_3 = creativeCommons("by-nc-sa", "3.0");
