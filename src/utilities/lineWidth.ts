/**
 * The width of a line of capitals in the display face, so that a title can be set to a measure.
 *
 * CSS cannot size text to a width, so the width of each letter is written down here, in thousandths
 * of an em, read from Sofia Sans Extra Condensed at weight 900. A line then takes `measure / width`
 * as its font size, and the browser does the rest at any viewport. The landing pages
 * (`src/landing/kit/woodType.ts`) and the portal's `WoodTitle` both set type this way.
 */
// oxfmt-ignore
const LETTERS: Readonly<Record<string, number>> = {
    A: 463, B: 440, C: 468, D: 469, E: 395, F: 389, G: 473, H: 480, I: 216, J: 216, K: 462,
    L: 361, M: 582, N: 481, O: 472, P: 421, Q: 472, R: 452, S: 408, T: 404, U: 472, V: 464,
    W: 645, X: 446, Y: 446, Z: 404, Á: 463,
    0: 439, 1: 383, 2: 398, 3: 411, 4: 455, 5: 417, 6: 438, 7: 409, 8: 442, 9: 437,
    " ": 126, ".": 247, ",": 269, ":": 237, "’": 269, "'": 187, "&": 473, "-": 343,
};

/** The width of a line in ems. A letter missing from the table counts as an average one. */
export const lineWidth = (line: string): number =>
  Array.from(line.toUpperCase()).reduce((total, letter) => total + (LETTERS[letter] ?? 460), 0) /
  1000;

/**
 * The room a line needs over it, in ems of its own size, which the tight line height does not leave:
 * for an accent on its capitals, and for whatever hangs down from the line before it.
 */
export const roomAbove = (line: string, previous?: string): number =>
  (/[ÁÉÍÓÚ]/iu.test(line) ? 0.15 : 0) +
  (previous && /[JQ,]/iu.test(previous) ? (0.12 * lineWidth(line)) / lineWidth(previous) : 0);
