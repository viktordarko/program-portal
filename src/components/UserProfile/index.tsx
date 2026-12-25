import { useState } from "react";
import { Navigate } from "react-router-dom";

import { IS_MOCK_API } from "@/config/api";
import { site } from "@/config/site";
import { useAuth } from "@/context/useAuth";
import { useUserQuery } from "@/context/useUserQuery";

import Loader from "../Reused/Loader";
import DemoDataReset from "./DemoDataReset";
import FormComponent from "./FormComponent";
import styles from "./index.module.css";
import ProgramDetails from "./ProgramDetails";

const UserProfile = () => {
  const { user } = useUserQuery({ throwOnError: true });
  const { logOut, isAuthenticated, auth0Loading } = useAuth();
  const [timesReset, setTimesReset] = useState(0);

  if (!auth0Loading && !isAuthenticated) {
    return <Navigate to="/enter" replace state={{ from: "/userprofile" }} />;
  }
  if (!user) return <Loader />;

  return (
    <div className={styles.container}>
      <title>{`Your profile | ${site.name}`}</title>
      <h1 className={styles.title}>Your profile</h1>
      <h2 className={styles.title}>What you hold</h2>
      <ProgramDetails loggedInUser={user} />
      <h2 className={styles.title}>Your details</h2>
      {/* The fields take their values once, so a reset profile needs a new form. */}
      <FormComponent key={timesReset} loggedInUser={user} logOut={logOut} />
      {IS_MOCK_API && (
        <>
          <h2 className={styles.title}>Demo data</h2>
          <DemoDataReset onReset={() => setTimesReset((times) => times + 1)} />
        </>
      )}
    </div>
  );
};

export default UserProfile;
