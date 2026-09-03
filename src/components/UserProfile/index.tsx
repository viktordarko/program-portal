import { useAuth } from "@/context/useAuth";
import { useUserQuery } from "@/context/useUserQuery";

import Loader from "../Reused/Loader";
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
