import { Link } from "react-router-dom";

import { Banner, NeonContainer, WelcomeDiv } from "@/components/Reused/atoms/";
import { selectedProgram } from "@/utilities/programdata";

import styles from "./NotAuthorized.module.css";

const NotAuthorized = () => {
  const { requirement, images } = selectedProgram;

  return (
    <>
      <WelcomeDiv id="not-authorized">
        <h3 className="together">Current access is limited to our {requirement.name} clients.</h3>
      </WelcomeDiv>
      <div className={styles.welcome}>
        <Banner
          src={images.bannerImgSrc}
          alt={`${requirement.name} banner`}
          style={{ width: "80%" }}
        />
        <NeonContainer>
          <p>Please make sure you are registered to {requirement.name}, </p>
          <p>to learn more</p>
          <a
            href={requirement.details}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.btn2}
          >
            <span>click here</span>
          </a>
        </NeonContainer>
        <NeonContainer borderless>
          <p>
            To contact the team directly from this page
            <Link to="/contact"> click here </Link>or click the chat bubble on the bottom right
            corner!
          </p>
        </NeonContainer>
      </div>
    </>
  );
};

export default NotAuthorized;
