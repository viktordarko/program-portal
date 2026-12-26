import { site } from "@/config/site";

/**
 * Document head for a landing page. React 19 hoists `<title>` and `<meta>` rendered anywhere in the
 * tree, so this needs no head-management library.
 */
const ProgramMeta = ({
  programName,
  description,
  programImage,
}: {
  programName: string;
  description?: string;
  programImage?: string | undefined;
}) => {
  const title = `${programName} | ${site.name}`;
  return (
    <>
      <title>{title}</title>
      <meta property="og:title" content={title} />
      {description && (
        <>
          <meta name="description" content={description} />
          <meta property="og:description" content={description} />
        </>
      )}
      {programImage && <meta property="og:image" content={programImage} />}
    </>
  );
};

export default ProgramMeta;
