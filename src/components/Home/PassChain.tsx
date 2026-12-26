import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { cssVars } from "@/utilities/cssVars";

import styles from "./PassChain.module.css";

interface Ring {
  kind: string;
  name: string;
  to: string;
  ground: string;
  ink: string;
}

/** One real path through the catalogue, from the outside in. */
const CHAIN: readonly Ring[] = [
  {
    kind: "Pass",
    name: "Festival Pass",
    to: "/landing/festival-pass",
    ground: "#c8283a",
    ink: "#ffffff",
  },
  {
    kind: "Director",
    name: "Hjalti Hjálmarsson",
    to: "/landing/hjalti-hjalmarsson",
    ground: "#4b1d7a",
    ink: "#ffe9f6",
  },
  {
    kind: "Series",
    name: "Solo shorts",
    to: "/landing/solo-shorts",
    ground: "#ff7a5c",
    ink: "#26102b",
  },
  {
    kind: "Film",
    name: "Coffee Run",
    to: "/landing/coffee-run",
    ground: "#1b0d3a",
    ink: "#ffd7f0",
  },
];

const nest = ([ring, ...inside]: readonly Ring[]): ReactNode =>
  ring && (
    <li
      className={styles.ring}
      style={cssVars({
        "--ground": ring.ground,
        "--color-text": ring.ink,
        "--focus-ring": ring.ink,
      })}
    >
      <span className={styles.kind}>{ring.kind}</span>
      <Link to={ring.to} className={styles.name}>
        {ring.name}
      </Link>
      {inside.length > 0 && <ol>{nest(inside)}</ol>}
    </li>
  );

const PassChain = () => (
  <section className={styles.section} aria-labelledby="pass-chain">
    <div className={styles.words}>
      <h2 id="pass-chain">One pass, four doors deep</h2>
      <p>
        A pass opens directors and seasons. A director opens series. A series opens films. Whatever
        date is on the pass travels all the way in, unless something on the way says otherwise.
      </p>
      <p>
        Some films stay when the pass runs out, some close with their season, and one waits for a
        confirmed seat. The guest pass has one of each.
      </p>
      <Link to="/memberships">Compare the passes</Link>
      <Link to="/about">How it is built</Link>
    </div>
    <ol className={styles.chain}>{nest(CHAIN)}</ol>
  </section>
);

export default PassChain;
