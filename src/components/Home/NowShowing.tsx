import { Link } from "react-router-dom";

import { Button } from "@/components/Reused/atoms";
import { useAllPrograms } from "@/hooks/useAllPrograms";
import { useWatchFilm } from "@/hooks/useWatchFilm";
import { formatDirectors, formatRuntime } from "@/utilities/film";

import styles from "./NowShowing.module.css";

/** The three posters the house has put up. */
const NowShowing = () => {
  const { allPrograms, featuredPrograms } = useAllPrograms();
  const watch = useWatchFilm();

  const films = [featuredPrograms?.[1], featuredPrograms?.[2], featuredPrograms?.[3]].flatMap(
    (id) => (id ? (allPrograms?.[id] ?? []) : []),
  );

  return (
    <section className={styles.section} aria-labelledby="now-showing">
      <h2 id="now-showing">Showing now</h2>
      <ul className={styles.posters}>
        {films.map(({ _id, name, details, posterImgSrc, film }) => (
          <li key={_id} className={styles.film}>
            <Link to={details ?? `/program/${_id}`} className={styles.link}>
              {posterImgSrc && <img src={posterImgSrc} alt="" width={800} height={1200} />}
              <span className={styles.name}>{name}</span>
            </Link>
            {film && (
              <p className={styles.facts}>
                {formatDirectors(film)}, {film.year}, {formatRuntime(film.runtime)}
              </p>
            )}
            <Button type="button" theme="solid" className={styles.watch} onClick={() => watch(_id)}>
              Watch {name}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default NowShowing;
