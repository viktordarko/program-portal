import { Link } from "react-router-dom";

import { Banner, NeonContainer, WelcomeDiv } from "@/components/Reused/atoms/";
import { ACCESS_GATE } from "@/config/accessGate";

import styles from "./NotAuthorized.module.css";

const NotAuthorized = () => {
  const { requirement, images } = ACCESS_GATE;
  const isInternalLink = requirement.details.startsWith("/");

  return (
    <>
      <WelcomeDiv id="not-authorized">
        <h3 className="together">Current access is limited to {requirement.name} members.</h3>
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
          {isInternalLink ? (
            <Link to={requirement.details} className={styles.btn2}>
              <span>click here</span>
            </Link>
          ) : (
            <a
              href={requirement.details}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btn2}
            >
              <span>click here</span>
            </a>
          )}
        </NeonContainer>
        <NeonContainer borderless>
          <p>
            To contact the team directly from this page
            <Link to="/contact"> click here</Link>.
          </p>
        </NeonContainer>
      </div>
    </>
  );
};

export default NotAuthorized;
