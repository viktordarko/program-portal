import { Link } from "react-router-dom";

import { type DirectorId, DIRECTOR_IDS, DIRECTORS } from "@/catalogue/directors";
import { still, tall } from "@/catalogue/media";
import { PICTURES } from "@/catalogue/pictures";
import { WoodTitle } from "@/components/Reused/atoms";
import Loader from "@/components/Reused/Loader";
import { site } from "@/config/site";
import { useAllPrograms } from "@/hooks/useAllPrograms";
import type { Program } from "@/interfaces";
import { cssVars } from "@/utilities/cssVars";
import { describeProgram } from "@/utilities/film";

import styles from "./styles/LandingIndex.module.css";

type Programs = Record<string, Program>;

const contents = (program: Program | undefined, programs: Programs): Program[] =>
  (program?.programs ?? []).flatMap(({ programId }) => programs[programId] ?? []);

const Entry = ({ program, programs }: { program: Program; programs: Programs }) => (
  <li>
    <Link to={program.details ?? `/program/${program._id}`} className={styles.entry}>
      <span className={styles.entryName}>{program.name}</span>{" "}
      <span className={styles.entryNote}>
        {describeProgram(program, programs)}
        {program.availability === "Coming Soon" && ", coming soon"}
      </span>
    </Link>
  </li>
);

const Director = ({ id, programs }: { id: DirectorId; programs: Programs }) => {
  const director = programs[id];
  const { lines, picture, palette } = DIRECTORS[id];
  if (!director) return null;

  return (
    <section
      id={id}
      className={styles.director}
      style={cssVars({
        "--ground": palette.ground,
        "--ink": palette.ink,
        "--focus-ring": palette.ink,
      })}
    >
      <Link
        to={director.details ?? "/landing"}
        className={styles.portrait}
        aria-hidden="true"
        tabIndex={-1}
      >
        {/* A phone shows the picture on its side, and the upright one would lose its heads. */}
        <picture>
          <source media="(min-width: 800px)" srcSet={tall(picture)} />
          <img src={still(picture)} alt={PICTURES[picture].alt} loading="lazy" />
        </picture>
      </Link>
      <div className={styles.about}>
        <Link to={director.details ?? "/landing"} className={styles.name}>
          <WoodTitle as="h2" lines={lines} />
        </Link>
        <p className={styles.summary}>{director.summary}</p>
        <ul className={styles.entries}>
          {contents(director, programs).map((program) => (
            <Entry key={program._id} program={program} programs={programs} />
          ))}
        </ul>
      </div>
    </section>
  );
};

/** `/landing`: everyone in the festival, what they made, and the seasons that cut across them. */
const LandingIndex = () => {
  const { allPrograms } = useAllPrograms();
  if (!allPrograms) return <Loader />;

  const seasons = Object.values(allPrograms).filter(({ collection }) => collection === "season");

  return (
    <div className={styles.page}>
      <title>{`Directors | ${site.name}`}</title>
      <meta
        name="description"
        content="Six directors who give their films away, and seasons of films chosen by theme."
      />
      <header className={styles.intro}>
        <h1>The directors</h1>
        <p>
          Six people who make films and then give them away. Pick a name, or a season: films chosen
          by theme, some by directors who are only here for that.
        </p>
      </header>
      {DIRECTOR_IDS.map((id) => (
        <Director key={id} id={id} programs={allPrograms} />
      ))}
      <section className={styles.seasons}>
        <h2>Seasons</h2>
        <ul>
          {seasons.map((season) => (
            <li key={season._id}>
              <Link to={season.details ?? "/landing"} className={styles.season}>
                {season.bannerImgSrc && <img src={season.bannerImgSrc} alt="" loading="lazy" />}
                <span className={styles.entryName}>{season.name}</span>
                <span className={styles.seasonSummary}>{season.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default LandingIndex;
