import { Link } from "react-router-dom";

import type { MembershipConfig } from "@/config/membershipTiers";
import type { Program } from "@/interfaces";
import { runtimeOf } from "@/utilities/catalogueTree";
import { cssVars } from "@/utilities/cssVars";
import { formatRuntime } from "@/utilities/film";
import { formatDay } from "@/utilities/formatDay";

import styles from "./PassTicket.module.css";

export type TicketStatus =
  | { state: "held"; until: string | undefined }
  | { state: "included"; by: string }
  | { state: "none" };

const listFormat = new Intl.ListFormat("en", { type: "conjunction" });

const describeStatus = (status: TicketStatus): string | null => {
  if (status.state === "none") return null;
  if (status.state === "included") return `Included in your ${status.by}`;
  const until = formatDay(status.until);
  return until ? `Yours until ${until}` : "Yours";
};

interface PassTicketProps {
  tier: MembershipConfig;
  program: Program;
  films: ReadonlySet<string>;
  catalogue: Record<string, Program>;
  status: TicketStatus;
}

/** A pass as the ticket it would be: what it opens on the body, how much on the stub. */
const PassTicket = ({ tier, program, films, catalogue, status }: PassTicketProps) => {
  const contents = (program.programs ?? []).flatMap(
    ({ programId }) => catalogue[programId]?.name ?? [],
  );
  const note = describeStatus(status);
  const toCome = [...films].filter((id) => catalogue[id]?.availability === "Coming Soon").length;
  // The passes without a page of their own point back here.
  const hasPage = program.details?.startsWith("/landing/");

  return (
    <li
      className={styles.ticket}
      style={cssVars({
        "--stock": tier.color,
        "--color-text": tier.ink,
        "--focus-ring": tier.ink,
      })}
    >
      <div className={styles.body}>
        {note && <p className={styles.status}>{note}</p>}
        <h2>{program.name}</h2>
        <p className={styles.summary}>{program.summary}</p>
        <p className={styles.contents}>Opens {listFormat.format(contents)}.</p>
        {hasPage && program.details && <Link to={program.details}>Everything on this pass</Link>}
      </div>
      <p className={styles.stub}>
        <span className={styles.count}>{films.size}</span>
        <span>
          films, {formatRuntime(runtimeOf(films, catalogue))}
          {toCome > 0 && `, ${toCome} still to come`}
        </span>
      </p>
    </li>
  );
};

export default PassTicket;
