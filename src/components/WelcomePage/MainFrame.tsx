import { User } from "@auth0/auth0-react";

import { asset } from "@/config/cloudinary";
import { site } from "@/config/site";
import { cssVars } from "@/utilities/cssVars";

import SocialMediaSection from "../Footer/SocialMediaSection";
import { Button } from "../Reused/atoms";
import styles from "./MainFrame.module.css";

// The hero artwork is chosen per breakpoint in the stylesheet, but the URLs depend on the
// Cloudinary cloud in the environment, so they travel as custom properties from here.
const heroVars = cssVars({
  "--hero-desktop": `url("${asset(site.assets.heroDesktop, "landingPage")}")`,
  "--hero-tablet": `url("${asset(site.assets.heroTablet, "landingPageMobile")}")`,
  "--hero-mobile": `url("${asset(site.assets.heroMobile, "homebanners")}")`,
});

const MainFrame = ({ logIn, user }: { logIn: () => void; user: User | undefined }) => {
  return (
    <div className={styles.backgroundImage} style={heroVars}>
      <p className={styles.title}>{site.tagline}</p>
      {!user && (
        <Button className={styles.styledButton} onClick={logIn}>
          LOGIN / CREATE LOGIN
        </Button>
      )}
      <SocialMediaSection theme="light" />
    </div>
  );
};

export default MainFrame;
