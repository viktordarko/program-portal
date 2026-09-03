import { createContext, useContext } from "react";

import { IS_MOCK_API } from "@/config/api";

/**
 * Guest mode lets a visitor open the portal without an Auth0 account. The flag lives in
 * localStorage so a reload keeps the guest signed in; `useAuth` reads the context and
 * presents the guest to the rest of the app exactly as it would an Auth0 user.
 *
 * It only exists against the mock API: a real server would reject the guest bearer.
 */
export const GUEST_FLAG_KEY = "demo:guest";

export interface GuestModeValue {
  isGuest: boolean;
  enterGuest: () => void;
  exitGuest: () => void;
}

const noop = () => {};

export const GuestModeContext = createContext<GuestModeValue>({
  isGuest: false,
  enterGuest: noop,
  exitGuest: noop,
});

export const useGuestMode = (): GuestModeValue => useContext(GuestModeContext);

export const readGuestFlag = (): boolean => {
  if (!IS_MOCK_API) return false;
  try {
    return localStorage.getItem(GUEST_FLAG_KEY) === "1";
  } catch {
    return false;
  }
};

export const writeGuestFlag = (on: boolean): void => {
  try {
    if (on) localStorage.setItem(GUEST_FLAG_KEY, "1");
    else localStorage.removeItem(GUEST_FLAG_KEY);
  } catch {
    // Storage blocked: the flag then lives in React state for this tab only.
  }
};
