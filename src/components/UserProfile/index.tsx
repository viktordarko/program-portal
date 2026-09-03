import { IS_MOCK_API } from "@/config/api";
import { useAuth } from "@/context/useAuth";
import { useUserQuery } from "@/context/useUserQuery";

import Loader from "../Reused/Loader";
import DemoDataReset from "./DemoDataReset";
import FormComponent from "./FormComponent";
import InactiveDetails from "./InactiveDetails";
import styles from "./index.module.css";
import ProgramDetails from "./ProgramDetails";

const UserProfile = () => {
  const { isLoading, user } = useUserQuery();
  const { logOut } = useAuth();

  if (isLoading || !user) {
    return <Loader />;
  }

  const { isActive, deactivateReason } = user;
  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Manage your profile:</h2>
      <FormComponent loggedInUser={user} logOut={logOut} />
      {IS_MOCK_API && (
        <>
          <h2 className={styles.title}>Demo data:</h2>
          <DemoDataReset />
        </>
      )}
      <h2 className={styles.title}>{isActive ? "Your programs:" : "Your account is inactive"}</h2>
      {isActive ? (
        <ProgramDetails loggedInUser={user} />
      ) : (
        <InactiveDetails deactivateReason={deactivateReason} />
      )}
    </div>
  );
};

export default UserProfile;
