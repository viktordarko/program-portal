import { clsx } from "clsx";
import { Link } from "react-router-dom";

import { describeProgram } from "@/utilities/film";
import { formatDay } from "@/utilities/formatDay";

import { LIFETIME } from "../Reused/handlers";
import type { ProgramComponentProps } from "./interfaces";
import styles from "./Program.module.css";
import { programLink } from "./programLink";

const Program = ({ program, catalogue, terms }: ProgramComponentProps) => {
  const isComingSoon = program.availability === "Coming Soon";
  const isLocked = Boolean(program.isExpired);
  const link = programLink(program);
  const term = isComingSoon ? undefined : terms[program._id];
  const lastDay = formatDay(term);

  const content = (
    <>
      <span className={styles.frame}>
        {program.bannerImgSrc && (
          <img className={styles.thumbnail} alt="" src={program.bannerImgSrc} loading="lazy" />
        )}
        {(isLocked || isComingSoon) && (
          <span className={styles.badge}>{isComingSoon ? "Coming soon" : "Locked"}</span>
        )}
      </span>
      <span className={styles.name}>{program.name}</span>
      <span className={styles.meta}>
        {describeProgram(program, catalogue)}
        {term === LIFETIME && <span className={styles.term}>Yours to keep</span>}
        {lastDay && <span className={styles.term}>Until {lastDay}</span>}
      </span>
    </>
  );

  const className = clsx(styles.card, isLocked && styles.locked);
  return link ? (
    <Link to={link} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
};

export default Program;
