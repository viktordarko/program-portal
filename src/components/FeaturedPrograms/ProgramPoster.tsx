import { Program } from "@/interfaces";

import { Button } from "../Reused/atoms";
import styles from "./ProgramPoster.module.css";

const ProgramPoster = ({ program }: { program: Program }) => {
  const { name, details, posterImgSrc } = program;
  return (
    <div className={styles.container}>
      <img src={posterImgSrc} alt={`Program Poster for ${name}`} />
      <div className={styles.overlay}>
        <h3>{name}</h3>
        <Button link={details} withTheme>
          MORE DETAILS
        </Button>
      </div>
    </div>
  );
};

export default ProgramPoster;
