import { Link } from "react-router-dom";

import { LoggedInUser } from "@/interfaces";
import { PersonOutlineIcon } from "@/utilities/icons";

import styles from "./Profile.module.css";
const Profile = ({ loggedInUser }: { loggedInUser: LoggedInUser }) => {
  return (
    <Link className={styles.link} to="/userprofile">
      {loggedInUser.picture ? (
        <img src={loggedInUser.picture} alt={loggedInUser.nickname} />
      ) : (
        <PersonOutlineIcon />
      )}
    </Link>
  );
};

export default Profile;
