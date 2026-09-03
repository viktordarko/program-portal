import { clsx } from "clsx";

import { ContactPageInfo } from "@/interfaces";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  ThreadsIcon,
  YoutubeIcon,
} from "@/utilities/icons";

import styles from "./SocialMediaSection.module.css";

const SocialMediaSection = ({ theme }: { theme: "light" | "dark" }) => {
  const icons: ContactPageInfo[] = [
    {
      id: "instagram",
      icon: InstagramIcon,
      contactInfo: "https://www.instagram.com/example/",
      color: "dd2a7b",
      label: "Instagram",
      thickness: "7",
    },
    {
      id: "facebook1",
      icon: FacebookIcon,
      contactInfo: "https://www.facebook.com/example",
      color: "blue",
      label: "Facebook page",
      thickness: "8",
    },
    {
      id: "facebook2",
      icon: FacebookIcon,
      contactInfo: "https://www.facebook.com/example.profile",
      color: "blue",
      label: "Facebook profile",
      thickness: "8",
    },
    {
      id: "youtube",
      icon: YoutubeIcon,
      contactInfo: "https://www.youtube.com/@example",
      color: "red",
      label: "Youtube",
      thickness: "8",
    },
    {
      id: "linkedin",
      icon: LinkedInIcon,
      contactInfo: "https://www.linkedin.com/in/example",
      color: "blue",
      label: "LinkedIn",
      thickness: "8",
    },
    {
      id: "threads",
      icon: ThreadsIcon,
      contactInfo: "https://www.threads.net/@example",
      color: "888b8d",
      label: "Threads",
      thickness: "3",
    },
  ];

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
