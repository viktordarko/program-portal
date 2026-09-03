import { Banner, WelcomeDiv } from "@/components/Reused/atoms/";

import styles from "./AuthorizedUser.module.css";

const AuthorizedUser = ({
  requirement,
  images,
}: {
  requirement: { name: string };
  images: { bannerImgSrc: string };
}) => {
  return (
    <>
      <h2 className={styles.header} id="authorized">
        {requirement.name}
      </h2>
      <WelcomeDiv>
        <h3 className="together">You are signed in</h3>
        <h3 className="bold">Welcome to {requirement.name}</h3>
      </WelcomeDiv>
      <Banner
        src={images.bannerImgSrc}
        alt={`${requirement.name} banner`}
        style={{ paddingBottom: "4em", width: "100%" }}
      />
    </>
  );
};

export default AuthorizedUser;
