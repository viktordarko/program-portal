import { clsx } from "clsx";

import styles from "./CardGrid.module.css";
import type { CardGridProps } from "./interfaces";
import ProgramCard from "./Program";

const CardGrid = ({ programs, large = false, ...context }: CardGridProps) => (
  <div className={clsx(styles.cards, large && styles.large)}>
    {programs.map((program) => (
      <ProgramCard key={program._id} program={program} {...context} />
    ))}
  </div>
);

export default CardGrid;
