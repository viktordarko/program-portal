import type { ProgramContent } from "@viktordarko/fullmode-renderer";

/**
 * A landing page's document. `ProgramContent` is the renderer's own published contract, so a page is
 * typed by the package that renders it rather than by a copy that can drift.
 */
export type LandingPageData = ProgramContent & {
  /** One sentence for search results and link previews. */
  description: string;
  /** The same page with stills where films would run, for visitors who asked for less motion. */
  quietStructure?: ProgramContent["structure"];
};
