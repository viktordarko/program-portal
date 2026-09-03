import { LoggedInUser, Program } from "@/interfaces";

import { Button } from "../Reused/atoms";
import AdvancedCloudinaryImage from "./AdvancedCloudinaryImage";
import VimeoEmbed from "./VimeoEmbed";
import styles from "./WelcomeAnimation.module.css";

const WelcomeAnimation = ({
  loggedInUser,
  program,
  switchPage,
}: {
  loggedInUser: LoggedInUser;
  program: Program;
  switchPage: (page: string) => void;
}) => {
  const programAnimation = program.videoTrailer ?? undefined;
  const programName = program.name;

  const userNameToDisplay =
    loggedInUser.nickname && loggedInUser.nickname.length > 0
      ? loggedInUser.nickname
      : loggedInUser.given_name;

  return (
    <div className={styles.container}>
      <section className={styles.header}>
        <h1 className={styles.title}>Welcome</h1>
        <span className={styles.line}></span>
      </section>
      <section className={styles.intro}>
        {programAnimation && <VimeoEmbed programAnimation={programAnimation} />}
        {!programAnimation && (
          <AdvancedCloudinaryImage
            src={program.bannerImgSrc ?? ""}
            alt={`Banner for ${program.name}`}
            className={styles.mainImage}
          />
        )}
        <p>
          {userNameToDisplay}, welcome to the {programName} program.
        </p>
        <p>Here is a short introduction.</p>
        <div className={styles.button}>
          <Button onClick={() => switchPage("share")} theme="light">
            I&apos;m ready
          </Button>
        </div>
      </section>
    </div>
  );
};
export default WelcomeAnimation;
