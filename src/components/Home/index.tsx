import { useNavigate } from "react-router-dom";

import { tall } from "@/catalogue/media";
import { Button, WoodTitle } from "@/components/Reused/atoms";
import { IS_MOCK_API } from "@/config/api";
import { site } from "@/config/site";
import { useGuestMode } from "@/context/guestMode";
import { useAuth } from "@/context/useAuth";

import DirectorTiles from "./DirectorTiles";
import styles from "./index.module.css";
import NowShowing from "./NowShowing";
import PassChain from "./PassChain";

/** The lobby: what this place is, what is on, who made it, and how a pass opens a film. */
const Home = () => {
  const { isAuthenticated, logIn } = useAuth();
  const { enterGuest } = useGuestMode();
  const navigate = useNavigate();

  const enter = () => {
    if (IS_MOCK_API) {
      enterGuest();
      void navigate("/myprograms");
    } else {
      logIn();
    }
  };

  return (
    <>
      <title>{`${site.name} | ${site.tagline}`}</title>
      <section className={styles.hero}>
        <div className={styles.words}>
          <WoodTitle
            as="h1"
            lines={["Films you", "are free", "to share"]}
            className={styles.title}
          />
          <p className={styles.lead}>
            Animated shorts and documentaries, given away by the people who made them. Come in and
            watch: no account, and nothing to pay.
          </p>
          <div className={styles.actions}>
            {isAuthenticated ? (
              <Button theme="light" link="/myprograms" isInternalLink>
                My films
              </Button>
            ) : (
              <Button theme="light" type="button" onClick={enter}>
                {IS_MOCK_API ? "Enter as guest" : "Sign in"}
              </Button>
            )}
            <Button link="/landing" isInternalLink>
              Meet the directors
            </Button>
          </div>
        </div>
        <div className={styles.triptych} aria-hidden="true">
          <img src={tall("sintel-scales")} alt="" />
          <img src={tall("koro-fence")} alt="" />
          <img src={tall("spring-spirit")} alt="" />
        </div>
      </section>
      <NowShowing />
      <DirectorTiles />
      <PassChain />
    </>
  );
};

export default Home;
