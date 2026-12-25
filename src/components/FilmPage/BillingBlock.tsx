import type { FilmDetails } from "@/interfaces";

import styles from "./BillingBlock.module.css";

/**
 * The wall of condensed credits at the foot of a film poster. Here it also does the legal work:
 * these films may be shown by anyone, provided the makers are named and the licence is linked.
 */
const BillingBlock = ({ film }: { film: FilmDetails }) => (
  <footer className={styles.block}>
    <p className={styles.credits}>
      {film.credits.map(({ role, names }) => (
        <span key={role} className={styles.credit}>
          {/* The space does not break, so a role never ends a line without its name. */}
          <span className={styles.role}>{role}</span>
          {`\u00A0${names} `}
        </span>
      ))}
    </p>
    <p className={styles.licence}>
      {film.attribution}. Shared under{" "}
      <a href={film.licence.url} target="_blank" rel="license noreferrer">
        {film.licence.name}
      </a>
      .{" "}
      <a href={film.source} target="_blank" rel="noreferrer">
        Original page
      </a>
    </p>
  </footer>
);

export default BillingBlock;
