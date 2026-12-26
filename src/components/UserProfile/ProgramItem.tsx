import { clsx } from "clsx";

import type { ProgramItemProps } from "./interfaces";
import styles from "./ProgramItem.module.css";

const ProgramItem = ({ program, children }: ProgramItemProps) => (
  <div className={styles.wrapper}>
    <p className={clsx(styles.baseParagraph, program.isExpired && styles.expired)}>
      <span className={clsx(styles.details, styles.programName)}>{program.name}</span>
      <span className={styles.details}>{program.expiryText}</span>
    </p>
    {children}
  </div>
);

export default ProgramItem;
