import {
  processUserProgramsForAvailability,
  type ValidProgram,
} from "@/components/Reused/handlers/programProcessing";
import type { LoggedInUser, Program } from "@/interfaces";

/**
 * Watch-page entitlement, the one decision the portal made on the server.
 *
 * `GET /api/get-videos/:id?combo=a,b,c` answered 403 when the combo chain was structurally
 * wrong (the target not inside the first combo, or a combo not inside its parent), 402
 * when the member did not own the top of the chain or the grant had expired or was still
 * pending, 204 when the program had no modules, and 200 otherwise.
 *
 * The structural checks are reproduced as the server wrote them. The entitlement check
 * then reuses the client's own engine instead of a second implementation of the expiry
 * rules: whatever the grid renders as playable must resolve to 200 or 204 here, because
 * `useGetVideos` reacts to a 403 by re-navigating to the same route — a mock that ever
 * disagreed with a playable card would send the page into a loop.
 */
export type AccessStatus = 200 | 204 | 402 | 403;

export interface AccessDecision {
  status: AccessStatus;
  message: string;
}

const denied = (message: string): AccessDecision => ({ status: 402, message });
const forbidden = (message: string): AccessDecision => ({ status: 403, message });

/** Mirrors the engine: a Pending grant without its custom date and Rule-0 locks are Unavailable. */
const playable = (entry: ValidProgram | undefined): boolean =>
  !!entry &&
  !entry.isExpired &&
  entry.availability !== "Unavailable" &&
  entry.availability !== "Pending";

const contains = (combo: Program | undefined, programId: string): boolean =>
  combo?.programs?.some((entry) => entry.programId === programId) ?? false;

export const decideVideoAccess = ({
  user,
  catalog,
  programId,
  combo,
}: {
  user: LoggedInUser;
  catalog: Record<string, Program>;
  programId: string;
  combo: string;
}): AccessDecision => {
  const target = catalog[programId];
  if (!target) return denied(`Program "${programId}" does not exist.`);

  const hierarchy = combo
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  if (hierarchy.length > 0) {
    for (const id of hierarchy) {
      if (!catalog[id]) return forbidden(`Combo "${id}" does not exist.`);
    }
    const immediate = hierarchy[0];
    const top = hierarchy.at(-1);
    if (!immediate || !top) return forbidden("Malformed combo.");

    if (!user.programs[top]) return denied(`You do not own "${top}".`);

    if (!contains(catalog[immediate], programId)) {
      return forbidden(`Program "${programId}" not found in combo "${immediate}".`);
    }
    for (let level = 0; level < hierarchy.length - 1; level++) {
      const child = hierarchy[level];
      const parent = hierarchy[level + 1];
      if (child && parent && !contains(catalog[parent], child)) {
        return forbidden(`Combo "${child}" not found in parent combo "${parent}".`);
      }
    }

    const { sortedAllValidProgramInfo } = processUserProgramsForAvailability(user, catalog);
    if (!playable(sortedAllValidProgramInfo[programId])) {
      return denied("Access to this program has expired or is not active yet.");
    }
  } else {
    if (!user.programs[programId]) return denied(`You do not own "${target.name}" directly.`);
    const { sortedParentPrograms } = processUserProgramsForAvailability(user, catalog);
    if (!playable(sortedParentPrograms[programId])) {
      return denied("Access to this program has expired.");
    }
  }

  if (!target.modules || Object.keys(target.modules).length === 0) {
    return { status: 204, message: "Program videos not found" };
  }
  return { status: 200, message: "OK" };
};
