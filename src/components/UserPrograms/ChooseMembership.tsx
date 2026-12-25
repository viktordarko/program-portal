import { useMemo } from "react";
import { Link } from "react-router-dom";

import type {
  AvailableProgramsResult,
  ValidProgram,
} from "@/components/Reused/handlers/programProcessing";
import { MEMBERSHIPS_CONFIG } from "@/config/membershipTiers";
import type { Program } from "@/interfaces";

import CardGrid from "./CardGrid";
import styles from "./ChooseMembership.module.css";
import type { ShelfContext } from "./interfaces";
import MembershipStatusUI from "./MembershipStatusUI";

interface Shelf {
  title: string;
  note?: string;
  large?: boolean;
  /** The heading already says how long these last. */
  sameTerm?: boolean;
  programs: Program[];
}

const isPass = ({ _id }: Program) => Boolean(MEMBERSHIPS_CONFIG[_id]);

const isPlayable = ({ film, availability }: ValidProgram) =>
  film !== undefined && availability !== "Coming Soon";

/** The engine's output, sorted into the shelves a member looks for. */
const buildShelves = (
  valid: Record<string, ValidProgram>,
  owned: Record<string, ValidProgram>,
): Shelf[] => {
  const all = Object.values(valid).filter((program) => program.availability !== "Unavailable");
  const open = all.filter((program) => !program.isExpired);

  /** Reached without any pass that is still running: held directly, or kept from one that ended. */
  const standsAlone = ({ _id, isIncludedOnCombo: chain = [] }: ValidProgram) =>
    Boolean(owned[_id]) || !chain.some((id) => owned[id] && !owned[id].isExpired);

  return [
    {
      title: "Showing now",
      large: true,
      programs: open.filter((p) => p.film && p.availability === "Now Playing"),
    },
    { title: "Directors", programs: open.filter((p) => p.collection === "director") },
    { title: "Seasons", programs: open.filter((p) => p.collection === "season") },
    {
      title: "Yours to keep",
      sameTerm: true,
      note: "These do not depend on a pass. You were given them, or a ticket left them behind.",
      programs: open.filter((p) => isPlayable(p) && standsAlone(p)),
    },
    {
      title: "Coming soon",
      programs: open.filter((p) => p.availability === "Coming Soon"),
    },
    {
      title: "Ended",
      note: "Your access to these has run out.",
      programs: Object.values(owned).filter((p) => !isPass(p) && p.isExpired),
    },
  ].filter((shelf) => shelf.programs.length > 0);
};

const ChooseMembership = ({
  sortedParentPrograms,
  sortedAllValidProgramInfo,
  ...context
}: AvailableProgramsResult & ShelfContext) => {
  const shelves = useMemo(
    () => buildShelves(sortedAllValidProgramInfo, sortedParentPrograms),
    [sortedAllValidProgramInfo, sortedParentPrograms],
  );
  const passes = Object.values(sortedParentPrograms).filter((p) => isPass(p) && !p.isExpired);

  return (
    <>
      <div className={styles.passes}>
        <MembershipStatusUI memberships={passes} />
        <Link to="/memberships">See what each pass opens</Link>
      </div>
      {shelves.map(({ title, note, large, sameTerm, programs }) => (
        <section key={title} className={styles.shelf}>
          <h2>{title}</h2>
          {note && <p className={styles.note}>{note}</p>}
          <CardGrid
            programs={programs}
            large={large}
            {...context}
            terms={sameTerm ? {} : context.terms}
          />
        </section>
      ))}
    </>
  );
};

export default ChooseMembership;
