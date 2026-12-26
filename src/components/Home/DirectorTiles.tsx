import { Link } from "react-router-dom";

import { DIRECTOR_IDS, DIRECTORS } from "@/catalogue/directors";
import { WoodTitle } from "@/components/Reused/atoms";
import { cssVars } from "@/utilities/cssVars";

import styles from "./DirectorTiles.module.css";

/** Six names, each on the colour of its own pages. */
const DirectorTiles = () => (
  <section aria-labelledby="directors">
    <h2 id="directors" className={styles.heading}>
      Six people who make films and give them away
    </h2>
    <ul className={styles.tiles}>
      {DIRECTOR_IDS.map((id) => {
        const { lines, palette } = DIRECTORS[id];
        return (
          <li key={id}>
            <Link
              to={`/landing/${id}`}
              className={styles.tile}
              style={cssVars({
                "--ground": palette.ground,
                "--color-text": palette.ink,
                "--focus-ring": palette.ink,
              })}
            >
              <WoodTitle as="h3" lines={lines} />
            </Link>
          </li>
        );
      })}
    </ul>
  </section>
);

export default DirectorTiles;
