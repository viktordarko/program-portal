import type { Program } from "@/interfaces";

import CardGrid from "./CardGrid";
import type { ProgramsGridProps } from "./interfaces";
import styles from "./ProgramsGrid.module.css";

const GROUPS: readonly { title: string; has: (program: Program) => boolean }[] = [
  { title: "Showing now", has: (p) => !p.isExpired && p.availability === "Now Playing" },
  { title: "In the library", has: (p) => !p.isExpired && p.availability === "Available" },
  { title: "Coming soon", has: (p) => !p.isExpired && p.availability === "Coming Soon" },
  { title: "Ended", has: (p) => Boolean(p.isExpired) && p.availability !== "Unavailable" },
];

/** The titles of one collection, or of one search, by when they can be watched. */
const ProgramsGrid = ({ programs, ...context }: ProgramsGridProps) =>
  GROUPS.map(({ title, has }) => {
    const group = programs.filter((program) => has(program));
    return (
      group.length > 0 && (
        <section key={title} className={styles.group}>
          <h2>{title}</h2>
          <CardGrid programs={group} {...context} />
        </section>
      )
    );
  });

export default ProgramsGrid;
