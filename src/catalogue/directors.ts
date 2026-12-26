import type { CollectionId } from "./collections";
import type { UprightName } from "./pictures";

/** The colours one director's pages are printed in. Each is taken from their own films. */
export interface Palette {
  ground: string;
  ink: string;
  accent: string;
  accentInk: string;
}

interface Director {
  /** The name as it is set in wood type, one word to a line. */
  lines: readonly string[];
  picture: UprightName;
  palette: Palette;
}

/** In the order they appear everywhere: animation first, then the documentaries. */
export const DIRECTORS = {
  "pablo-vazquez": {
    lines: ["Pablo", "Vazquez"],
    picture: "koro-fence",
    palette: { ground: "#f58a2c", ink: "#1c1206", accent: "#0f2f4a", accentInk: "#ffffff" },
  },
  "hjalti-hjalmarsson": {
    lines: ["Hjalti", "Hjálmarsson"],
    picture: "coffee-date",
    palette: { ground: "#4b1d7a", ink: "#ffe9f6", accent: "#ff6f9c", accentInk: "#2a0b1f" },
  },
  "colin-levy": {
    lines: ["Colin", "Levy"],
    picture: "sintel-scales",
    palette: { ground: "#6b1410", ink: "#ffe3cc", accent: "#f2a03d", accentInk: "#2b0a05" },
  },
  "andy-goralczyk": {
    lines: ["Andy", "Goralczyk"],
    picture: "spring-spirit",
    palette: { ground: "#0c5c6b", ink: "#e7fbff", accent: "#ff6b57", accentInk: "#21060a" },
  },
  "vincent-moon": {
    lines: ["Vincent", "Moon"],
    picture: "moon-dusk",
    palette: { ground: "#8c2f2a", ink: "#ffe8dc", accent: "#f1b24a", accentInk: "#2a0e08" },
  },
  "sam-muirhead": {
    lines: ["Sam", "Muirhead"],
    picture: "muirhead-printer",
    palette: { ground: "#1f6b4a", ink: "#f1f7e6", accent: "#ffd84d", accentInk: "#14331f" },
  },
} as const satisfies Partial<Record<CollectionId, Director>>;

export type DirectorId = keyof typeof DIRECTORS;

// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the keys of the object above
export const DIRECTOR_IDS = Object.keys(DIRECTORS) as DirectorId[];
