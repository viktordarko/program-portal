import { useCallback, useMemo, useState } from "react";

import { IS_MOCK_API } from "@/config/api";

import { GuestModeContext, GuestModeValue, readGuestFlag, writeGuestFlag } from "./guestMode";

const GuestModeProvider = ({ children }: { children: React.ReactNode }) => {
  const [isGuest, setIsGuest] = useState(readGuestFlag);

  const enterGuest = useCallback(() => {
    if (!IS_MOCK_API) return;
    writeGuestFlag(true);
    setIsGuest(true);
  }, []);

  const exitGuest = useCallback(() => {
    writeGuestFlag(false);
    setIsGuest(false);
  }, []);

  const value = useMemo<GuestModeValue>(
    () => ({ isGuest, enterGuest, exitGuest }),
    [isGuest, enterGuest, exitGuest],
  );

  return <GuestModeContext value={value}>{children}</GuestModeContext>;
};

export default GuestModeProvider;
