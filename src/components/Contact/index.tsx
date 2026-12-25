import { site } from "@/config/site";

import styles from "./index.module.css";

const mail = (subject: string) =>
  `mailto:${site.contactEmail}?subject=${encodeURIComponent(`${site.name}: ${subject}`)}`;

const Contact = () => (
  <section className={styles.page}>
    <title>{`Contact | ${site.name}`}</title>
    <h1>Contact</h1>
    <dl className={styles.reasons}>
      <div>
        <dt>Your film is shown here</dt>
        <dd>
          Every film plays from its maker&apos;s own Vimeo upload, under the licence printed with
          it. If something about your credit, your licence or your film is wrong, or you would
          rather it were not here, <a href={mail("a film's credit or licence")}>write to me</a> and
          it will be corrected or removed.
        </dd>
      </div>
      <div>
        <dt>Something is broken</dt>
        <dd>
          <a href={`${site.social.repo}/issues`} target="_blank" rel="noreferrer">
            Open an issue on GitHub
          </a>
          , or send <a href={mail("a problem with the site")}>an email</a>.
        </dd>
      </div>
      <div>
        <dt>Anything else</dt>
        <dd>
          <a href={mail("hello")}>{site.contactEmail}</a>
        </dd>
      </div>
    </dl>
  </section>
);

export default Contact;
