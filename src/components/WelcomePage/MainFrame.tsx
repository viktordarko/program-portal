import { User } from "@auth0/auth0-react";

import SocialMediaSection from "../Footer/SocialMediaSection";
import { Button } from "../Reused/atoms";
import styles from "./MainFrame.module.css";

const MainFrame = ({ logIn, user }: { logIn: () => void; user: User | undefined }) => {
  return (
    <div className={styles.backgroundImage}>
      <p className={styles.title}>A DEMO OF NESTED PROGRAM ACCESS</p>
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
