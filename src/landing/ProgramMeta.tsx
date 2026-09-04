import { site } from "@/config/site";

/**
 * Document head for a landing page. React 19 hoists `<title>` and `<meta>` rendered anywhere
 * in the tree, so this needs no head-management library; the originals used one because they
 * also had an edge function writing the same tags server-side.
 */
const ProgramMeta = ({
  programName,
  programImage,
}: {
  programName: string;
  programImage?: string;
}) => (
  <>
    <title>{`${programName} | ${site.name}`}</title>
    <meta property="og:title" content={`${programName} | ${site.name}`} />
    {programImage && <meta property="og:image" content={programImage} />}
    <meta property="og:image:alt" content={`${programName} banner image`} />
  </>
);

export default ProgramMeta;
