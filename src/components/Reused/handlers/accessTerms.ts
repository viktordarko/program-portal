import type { LoggedInUser, ModifiedProgramWithExpiryDetails, Program } from "@/interfaces";

import { processUserProgramsForDisplay } from "./programProcessing";

export const LIFETIME = "Lifetime Access";

/**
 * How long each title stays open, where that is not simply as long as the member's pass: the last
 * day of whatever closes sooner, and `LIFETIME` for whatever is theirs to keep.
 *
 * A film can be reached through several passes and tickets, and stays open while any of them does,
 * so the one that counts is the one that lasts longest. Titles that last as long as the pass are
 * left out: the pass already says when it ends.
 */
export const accessTerms = (
  loggedInUser: LoggedInUser,
  allPrograms: Record<string, Program>,
): Record<string, string> => {
  const held = processUserProgramsForDisplay(loggedInUser, allPrograms);
  const last = new Map<string, string>();

  const visit = ({ _id, expiryDate, isExpired, programs }: ModifiedProgramWithExpiryDetails) => {
    if (!isExpired) {
      const known = last.get(_id);
      if (!known || expiryDate === LIFETIME || (known !== LIFETIME && expiryDate > known)) {
        last.set(_id, expiryDate);
      }
    }
    for (const nested of programs ?? []) visit(nested);
  };
  // The ended ones too: a ticket that has run out may leave a film behind for longer.
  for (const program of [
    ...held.nonExpiredMemberships,
    ...held.nonExpiredCombos,
    ...held.nonExpiredPrograms,
    ...held.lifetimeAccessPrograms,
    ...held.expiredMemberships,
    ...held.expiredCombos,
  ]) {
    visit(program);
  }

  const passEnds = held.nonExpiredMemberships
    .map(({ expiryDate }) => expiryDate)
    .toSorted()
    .at(-1);

  return Object.fromEntries(
    [...last].filter(
      ([, term]) =>
        term === LIFETIME || (/^\d{4}-\d{2}-\d{2}/u.test(term) && (!passEnds || term < passEnds)),
    ),
  );
};
