/**
 * Every user-facing identity string in one place. Nothing else in `src/` names the site, its author
 * or its contact channels, so a rename is an edit here and nowhere else.
 */
export const site = {
  name: "Commons Cinema",
  shortName: "Commons",
  tagline: "Films you are free to share",
  author: "Victor Vargas",
  /** Where every "email us" link points. */
  contactEmail: "victor.vargas.mx@gmail.com",
  supportEmail: "victor.vargas.mx@gmail.com",
  social: {
    github: "https://github.com/viktordarko",
    /** Source of this very app; the footer links its LICENSE. */
    repo: "https://github.com/viktordarko/program-portal",
    linkedin: "https://www.linkedin.com/in/vicvargast/",
    handle: "@viktordarko",
  },
} as const;
