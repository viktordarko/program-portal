import { Program } from "@/interfaces";

/** Where a card leads: into a collection, or to the page of a film. Nowhere when it is locked. */
export const handleLinkGeneratorVideoPage = ({
  program,
  locked,
}: {
  program: Program;
  locked: boolean | undefined;
}): string => {
  if (program.availability === "Coming Soon" || locked) return "";
  if (program.programs?.length) return `?combo=${program._id}`;
  return `/program/${program._id}`;
};
