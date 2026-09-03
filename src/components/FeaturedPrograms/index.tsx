import { useAllPrograms } from "@/hooks/useAllPrograms";
import { Program } from "@/interfaces";

import { Button } from "../Reused/atoms";
import Loader from "../Reused/Loader";
import styles from "./index.module.css";
import ProgramPoster from "./ProgramPoster";

const FeaturedPrograms = () => {
  const { featuredPrograms, allPrograms } = useAllPrograms();
  if (!featuredPrograms || !allPrograms) {
    return <Loader />;
  }

  const featuredProgramsObjects = Object.values(featuredPrograms).filter((id) => id !== null);

  // Build object of featured programs using O(1) lookups
  const foundFeaturedProgramsObject: Record<string, Program> = {};
  featuredProgramsObjects.forEach((programId) => {
    const program = allPrograms[programId];
    if (program) {
      foundFeaturedProgramsObject[programId] = program;
    }
  });

  return (
    <div className={styles.wrapper}>
      <h1>These are our Featured Programs:</h1>
      <div className={styles.programsContainer}>
        {Object.values(foundFeaturedProgramsObject).map((program) => (
          <div className={styles.programCard} key={program._id}>
            <ProgramPoster program={program} />
            <Button link={program.registration} withTheme theme="light">
              REGISTER NOW
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeaturedPrograms;
