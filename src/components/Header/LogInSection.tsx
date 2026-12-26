import { useLocation, useNavigate } from "react-router-dom";

import { IS_MOCK_API } from "@/config/api";
import { AUTH0_ENABLED } from "@/config/auth";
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

  const { pathname } = useLocation();
  const navigate = useNavigate();

  const isLoading = auth0Loading || userLoading;

  // From the front page the way in leads to the films. Anywhere else the visitor is reading
  // something, and stays there.
  const comeIn = () => {
    enterGuest();
    if (pathname === "/") void navigate("/myprograms");
  };

  return isLoading ? (
    <LoadingIcon />
  ) : (
    <>
      {!isAuthenticated && (
        <>
          {AUTH0_ENABLED && <LoggedParagraph onClickFunc={logIn}>Sign in</LoggedParagraph>}
          {IS_MOCK_API && <LoggedParagraph onClickFunc={comeIn}>Enter as guest</LoggedParagraph>}
        </>
      )}
      {isAuthenticated && !user && <LoggedParagraph onClickFunc={logOut}>Sign out</LoggedParagraph>}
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
