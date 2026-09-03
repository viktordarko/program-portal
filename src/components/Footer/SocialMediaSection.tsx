import { clsx } from "clsx";

import { site } from "@/config/site";
import { ContactPageInfo } from "@/interfaces";
import { GitHubIcon, LinkedInIcon } from "@/utilities/icons";

import styles from "./SocialMediaSection.module.css";

const SocialMediaSection = ({ theme }: { theme: "light" | "dark" }) => {
  const icons: ContactPageInfo[] = [
    {
      id: "github",
      icon: GitHubIcon,
      contactInfo: site.social.github,
      color: "888b8d",
      label: "GitHub",
      thickness: "3",
    },
    {
      id: "linkedin",
      icon: LinkedInIcon,
      contactInfo: site.social.linkedin,
      color: "blue",
      label: "LinkedIn",
      thickness: "8",
    },
  ].filter((icon) => icon.contactInfo);

  return (
    <div className={clsx(styles.container, theme && styles[`theme-${theme}`])} id="social-media">
      {icons.map((icon) => (
        <a
          key={icon.id}
          href={icon.contactInfo}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={icon.label}
          className={clsx(
            styles.icon,
            styles[`color-${icon.color}`],
            styles[`thickness-${icon.thickness}`],
          )}
        >
          <icon.icon />
        </a>
      ))}
    </div>
  );
};

export default SocialMediaSection;
