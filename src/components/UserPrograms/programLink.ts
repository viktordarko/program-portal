import type { Program } from "@/interfaces";

import { handleLinkGeneratorVideoPage } from "../Reused/handlers";

/**
 * Where a card leads. The generator answers "" for anything that cannot be opened. A film's own
 * page explains why, so a locked film still leads somewhere; a locked director or season leads to
 * the page that presents it.
 */
export const programLink = (program: Program): string =>
  handleLinkGeneratorVideoPage({ program, locked: program.isExpired }) ||
  (program.film ? `/program/${program._id}` : (program.details ?? ""));
