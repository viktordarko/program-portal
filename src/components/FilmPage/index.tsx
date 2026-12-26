import { Link } from "react-router-dom";

import { COLLECTION_BY_ID } from "@/catalogue/collections";
import { site } from "@/config/site";
import type { FilmDetails, Program } from "@/interfaces";
import { cssVars } from "@/utilities/cssVars";
import { formatDirectors, formatRuntime, mayBeAltered, sourceLabel } from "@/utilities/film";
import { formatDay } from "@/utilities/formatDay";

import { Button } from "../Reused/atoms";
import { type FilmAccess, LIFETIME } from "../Reused/handlers";
import BillingBlock from "./BillingBlock";
import styles from "./index.module.css";

const LOCKED_COPY: Record<Exclude<FilmAccess["state"], "open">, string> = {
  soon: "This film is not on Vimeo yet, so it cannot play here. You can already see it where it was made.",
  ended: "Your ticket for this film has ended. The film itself is still free to watch.",
  none: "This film is not part of the passes you hold. It is still free to watch.",
};

/** The page behind `details` is the film's own, or the one of the series it belongs to. */
const nameOfPage = (details: string, filmId: string): string => {
  const slug = details.replace(/^\/landing\//u, "");
  if (slug === filmId) return "Read about the film";
  const collection = COLLECTION_BY_ID[slug];
  return collection ? `More from ${collection.title}` : "Read more";
};

interface FilmPageProps {
  program: Program;
  film: FilmDetails;
  access: FilmAccess;
  /** How long the film stays open, when that is not as long as the member's pass. */
  term: string | undefined;
  /** Whether any pass opens it. Some films only ever came with a ticket. */
  isOnAPass: boolean;
}

/** One film: its poster, what it is, who made it, and the way in. */
const FilmPage = ({ program, film, access, term, isOnAPass }: FilmPageProps) => (
  <article
    className={styles.page}
    style={cssVars({
      "--still":
        program.squareImgSrc && mayBeAltered(film) ? `url("${program.squareImgSrc}")` : undefined,
    })}
  >
    <title>{`${program.name} | ${site.name}`}</title>
    <div className={styles.layout}>
      {program.posterImgSrc && (
        <img
          className={styles.poster}
          src={program.posterImgSrc}
          alt={`Still from ${program.name}`}
          width={800}
          height={1200}
        />
      )}
      <div className={styles.copy}>
        <h1>{program.name}</h1>
        <p className={styles.facts}>
          {formatDirectors(film)}, {film.year}, {formatRuntime(film.runtime)}
        </p>
        <p className={styles.synopsis}>{film.synopsis}</p>
        {film.advisory && <p className={styles.advisory}>{film.advisory}</p>}
        {access.state === "open" ? (
          <>
            <Button link={access.watchLink} isInternalLink theme="solid">
              Watch the film
            </Button>
            {term === LIFETIME && <p>Yours to keep, even after your pass ends.</p>}
            {formatDay(term) && <p>Open to you until {formatDay(term)}.</p>}
          </>
        ) : (
          <div className={styles.locked}>
            <p>{LOCKED_COPY[access.state]}</p>
            <Button link={film.source} theme="light">
              {sourceLabel(film)}
            </Button>
            {access.state !== "soon" && isOnAPass && (
              <Link className={styles.more} to="/memberships">
                See what each pass opens
              </Link>
            )}
          </div>
        )}
        {program.details && (
          <Link className={styles.more} to={program.details}>
            {nameOfPage(program.details, program._id)}
          </Link>
        )}
      </div>
    </div>
    <BillingBlock film={film} />
  </article>
);

export default FilmPage;
