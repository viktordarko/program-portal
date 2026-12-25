import { Navigate, useParams } from "react-router-dom";

import { useLoggedInUser } from "@/context/useLoggedInUser";

import { filmAccess } from "../Reused/handlers";
import Loader from "../Reused/Loader";
import useAvailablePrograms from "../UserPrograms/hooks/useAvailablePrograms";

/**
 * `/play/:id`, the address every "watch" button on a landing page uses. It asks the engine which
 * chain of passes opens the film for this member and forwards to the player with it; a film they
 * cannot open lands on its own page, which says why.
 */
const Play = () => {
  const { _id } = useParams<{ _id: string }>();
  const loggedInUser = useLoggedInUser();
  const { sortedAllValidProgramInfo } = useAvailablePrograms({ loggedInUser });

  if (!sortedAllValidProgramInfo) return <Loader />;

  const access = filmAccess(sortedAllValidProgramInfo[_id ?? ""]);
  return (
    <Navigate to={access.state === "open" ? access.watchLink : `/program/${_id ?? ""}`} replace />
  );
};

export default Play;
