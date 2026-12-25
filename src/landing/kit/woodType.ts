import type { InlineTextSegment, TextLine } from "@viktordarko/fullmode-renderer";

import { lineWidth, roomAbove } from "@/utilities/lineWidth";

/**
 * Titles set like wood type: every line is as large as it can be and still fit the `--measure` of
 * the block it sits in.
 */
const woodLine = (
  line: string,
  index: number,
  lines: readonly string[],
): readonly InlineTextSegment[] => [
  {
    // The space separates the words for anything that reads the heading as one string.
    text: index === lines.length - 1 ? line : `${line} `,
    style: {
      display: "block",
      fontSize: `calc(var(--measure) / ${lineWidth(line).toFixed(3)})`,
      whiteSpace: "nowrap",
      paddingTop: `${roomAbove(line, lines[index - 1]).toFixed(3)}em`,
    },
  },
];

export const woodType = (lines: readonly string[]): TextLine[] =>
  lines.map((line, index) => woodLine(line, index, lines));

const LINE_HEIGHT = 0.78;

/**
 * The widest these lines can be set without standing taller than `height`, as a CSS length.
 * Short words grow tall when they are set to a width, and would leave the screen at the top.
 */
export const fitted = (lines: readonly string[], width: string, height: string): string => {
  const tallness = lines.reduce(
    (total, line, index) =>
      total + (LINE_HEIGHT + roomAbove(line, lines[index - 1])) / lineWidth(line),
    0,
  );
  return `min(${width}, (${height}) / ${tallness.toFixed(3)})`;
};
