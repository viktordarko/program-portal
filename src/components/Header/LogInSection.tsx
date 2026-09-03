import { IS_MOCK_API } from "@/config/api";
import { useGuestMode } from "@/context/guestMode";
import { useAuth } from "@/context/useAuth";
import { useUserQuery } from "@/context/useUserQuery";
import { LoadingIcon } from "@/utilities/icons";

import LoggedParagraph from "./LoggedParagraph";
import Profile from "./Profile";

const LogInSection = () => {
  const { user, isLoading: userLoading } = useUserQuery();
  const { logIn, logOut, isAuthenticated, auth0Loading } = useAuth();
  const { isGuest, enterGuest } = useGuestMode();

  const isLoading = auth0Loading || userLoading;

  return isLoading ? (
    <LoadingIcon />
  ) : (
    <>
      {!isAuthenticated && (
        <>
          <LoggedParagraph onClickFunc={logIn}>Sign In</LoggedParagraph>
          {IS_MOCK_API && <LoggedParagraph onClickFunc={enterGuest}>Guest</LoggedParagraph>}
        </>
      )}
      {isAuthenticated && !user && <LoggedParagraph onClickFunc={logOut}>Sign Out</LoggedParagraph>}
      {isAuthenticated && user && (
        <>
          {isGuest && <LoggedParagraph onClickFunc={logOut}>Exit guest</LoggedParagraph>}
          <Profile loggedInUser={user} />
        </>
      )}
    </>
  );
};

export default LogInSection;
