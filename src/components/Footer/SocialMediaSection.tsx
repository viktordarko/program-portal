import { site } from "@/config/site";
import { GitHubIcon, LinkedInIcon } from "@/utilities/icons";

import styles from "./SocialMediaSection.module.css";

const LINKS = [
  { label: "GitHub", href: site.social.github, icon: GitHubIcon },
  { label: "LinkedIn", href: site.social.linkedin, icon: LinkedInIcon },
].filter(({ href }) => href);

const SocialMediaSection = () => (
  <div className={styles.container}>
    {LINKS.map(({ label, href, icon: Icon }) => (
      <a
        key={label}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${label}, opens in a new tab`}
        className={styles.icon}
      >
        <Icon aria-hidden />
      </a>
    ))}
  </div>
);

export default SocialMediaSection;
