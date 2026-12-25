import { FILMS } from "@/catalogue/films";
import { CC_BY_SA_4 } from "@/catalogue/licences";
import { site } from "@/config/site";
import type { FilmDetails } from "@/interfaces";
import { formatDirectors } from "@/utilities/film";

import styles from "./index.module.css";

const RENDERER_URL = "https://www.npmjs.com/package/@viktordarko/fullmode-renderer";
const STILLS_URL = `${site.social.repo}/blob/main/scripts/assets/stills.mjs`;

const films: (FilmDetails & { title: string })[] = Object.values(FILMS);

const About = () => (
  <div className={styles.page}>
    <title>{`About and credits | ${site.name}`}</title>
    <meta
      name="description"
      content="What this site is, how it is built, and who made every film in it."
    />
    <header className={styles.intro}>
      <h1>About and credits</h1>
      <p>
        {site.name} is a portfolio project by {site.author}. The films are real and belong to the
        people named below. The cinema around them is invented.
      </p>
    </header>

    <div className={styles.columns}>
      <section>
        <h2>What it shows</h2>
        <p>
          It began as a members&apos; video library built for a client, and was rebuilt around films
          anybody may share. The part worth looking at is the access rules: passes open directors,
          directors open series, series open films, and every step may carry its own date. The app
          works out what each visitor can watch today, and keeps the best answer when two paths
          disagree.
        </p>
      </section>
      <section>
        <h2>How it is built</h2>
        <p>
          React, TypeScript and Vite, with TanStack Query for the data. There is no server: the API
          answers from inside your browser, so notes and progress stay on this device. The landing
          pages are documents drawn by{" "}
          <a href={RENDERER_URL} target="_blank" rel="noreferrer">
            fullmode-renderer
          </a>
          , a package by the same author. Films play from Vimeo and pictures come from Cloudinary.
          The{" "}
          <a href={site.social.repo} target="_blank" rel="noreferrer">
            source code
          </a>{" "}
          is under the MIT License.
        </p>
      </section>
      <section>
        <h2>Your data</h2>
        <p>
          A guest pass collects nothing. Your notes, progress and profile live in this browser and
          go when you clear it. If you create an account, your email address goes to the sign-in
          provider and is used only to let you in; write to{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> to have it deleted.
        </p>
      </section>
    </div>

    <section aria-labelledby="films">
      <h2 id="films">The films</h2>
      <p className={styles.note}>
        Each title links to the film where its makers published it. Pictures on this site are
        frames, posters and production art from the same films. They are openly licensed too, though
        not always on the film&apos;s own terms: two stills from Spring are{" "}
        <a href={CC_BY_SA_4.url} target="_blank" rel="noreferrer">
          {CC_BY_SA_4.name}
        </a>
        . A cropped picture keeps the licence of the whole one.{" "}
        <a href={STILLS_URL} target="_blank" rel="noreferrer">
          The source of every picture
        </a>{" "}
        is listed in the repository.
      </p>
      <ul className={styles.films}>
        {films.map((film) => (
          <li key={film.title} className={styles.film}>
            <h3>
              <a href={film.source} target="_blank" rel="noreferrer">
                {film.title}
              </a>
            </h3>
            <p>
              {formatDirectors(film)}, {film.year}
            </p>
            <p className={styles.attribution}>{film.attribution}</p>
            <a href={film.licence.url} target="_blank" rel="noreferrer">
              {film.licence.name}
            </a>
          </li>
        ))}
      </ul>
    </section>
  </div>
);

export default About;
