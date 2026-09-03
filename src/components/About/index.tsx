import { site } from "@/config/site";

import styles from "./index.module.css";

const RENDERER_URL = "https://www.npmjs.com/package/@viktordarko/fullmode-renderer";

const About = () => {
  return (
    <div className={styles.main}>
      <section>
        <h2>What this is</h2>
        <p>
          {site.name} is a portfolio project built from an application originally delivered for a
          client. All programs, memberships, products, images and videos here are placeholders;
          nothing is for sale and no content is delivered. The backend is mocked inside the browser
          so the app runs without a server.
        </p>
      </section>
      <section>
        <h2>License</h2>
        <p>
          The source code is released under the MIT License by {site.author}. See the{" "}
          <a href={`${site.social.repo}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
            LICENSE
          </a>{" "}
          file in the repository.
        </p>
      </section>
      <section>
        <h2>Credits</h2>
        <p>
          Landing pages are rendered by{" "}
          <a href={RENDERER_URL} target="_blank" rel="noreferrer">
            @viktordarko/fullmode-renderer
          </a>
          , an open npm package by the same author. Video playback uses the Vimeo player; images are
          served by Cloudinary.
        </p>
      </section>
      <section>
        <h2>Your data</h2>
        <p>
          Signing in creates an account with the identity provider using your email address. It is
          used only to show you the demo: no marketing, no sharing, and the account is deleted on
          request at <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>. Notes,
          progress and profile edits are stored in your own browser.
        </p>
      </section>
    </div>
  );
};

export default About;
