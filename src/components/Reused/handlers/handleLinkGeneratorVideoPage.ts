import { Program } from "@/interfaces";

export const handleLinkGeneratorVideoPage = ({
  program,
  locked,
}: {
  program: Program;
  locked: boolean | undefined;
}): string => {
  if (program.availability === "Coming Soon" || locked) {
    return "";
  }
  if (program.programs?.length) {
    return `?combo=${program._id}`;
  }
  if (program.isIncludedOnCombo) {
    const string = program.isIncludedOnCombo.join(",");
    return `/program/${program._id}?combo=${string}&page=welcome`;
  }
  return `/program/${program._id}?page=welcome`;
};
