/**
 * Every user-facing identity string in one place. Nothing else in `src/` names the site,
 * its author, or its contact channels, so a rename is an edit here and nowhere else.
 */
export const site = {
  name: "Program Portal",
  shortName: "Portal",
  /** Shown under the hero on the memberships page. */
  tagline: "A DEMO OF NESTED PROGRAM ACCESS",
  /** Used in consent copy and the legal notice. */
  legalName: "Program Portal (demo)",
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
  /** Cloudinary public ids (without transformation) — see README "Assets". */
  assets: {
    logo: "portal/logo-white",
    logoSquare: "portal/logo-square-white",
    heroDesktop: "portal/hero-desktop",
    heroTablet: "portal/hero-tablet",
    heroMobile: "portal/hero-mobile",
    gateBanner: "portal/gate-banner",
  },
} as const;
