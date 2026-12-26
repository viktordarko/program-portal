import { useAuth } from "@/context/useAuth";

import styles from "./VerifyEmail.module.css";

/** For an Auth0 account whose address is not verified yet. A guest never sees it. */
const VerifyEmail = () => {
  const { auth0User } = useAuth();
  if (!auth0User || auth0User.email_verified) return null;

  return (
    <section className={styles.notice} aria-labelledby="verify">
      <h2 id="verify">One more step</h2>
      <p>
        Open the message we sent to your inbox and confirm your address, then reload this page. If
        it is not there, look in the spam folder.
      </p>
    </section>
  );
};

export default VerifyEmail;
