import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

import { useGuestMode } from "@/context/guestMode";
import { useAuth } from "@/context/useAuth";

/**
 * Starts a film from the lit side of the site. A visitor without a pass is handed the guest's on
 * the way, so a "watch" button always leads to a film and never to a form.
 */
export const useWatchFilm = (): ((filmId: string) => void) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { enterGuest } = useGuestMode();

  return useCallback(
    (filmId) => {
      if (!isAuthenticated) enterGuest();
      void navigate(`/play/${filmId}`);
    },
    [enterGuest, isAuthenticated, navigate],
  );
};
