import { clsx } from "clsx";

import { ProgramItemProps } from "./interfaces";
import styles from "./ProgramItem.module.css";

const ProgramItem = ({ program, mainClass, children }: ProgramItemProps) => {
  return (
    <div className={styles.wrapper}>
      <p className={clsx(styles.baseParagraph, styles[mainClass || ""])}>
        <span className={clsx(styles.details, styles.programName)}>{program.name}</span>
        <span className={styles.details}>- {program.expiryText}</span>
      </p>
      {children}
    </div>
  );
};

export default ProgramItem;
