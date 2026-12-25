import { formatDay } from "@/utilities/formatDay";

import type { ExpiryTextProps } from "../interfaces";

const PARENT_NAMES = { Membership: "your pass", Bundle: "the collection it belongs to" } as const;

/** How long somebody keeps something, in the words the profile shows. */
export const handleExpiryText = ({
  isExpired,
  expiryDate,
  parentExpiryDate,
  parentType,
  customExpiryDate,
}: ExpiryTextProps): string => {
  // A custom date belongs to a Pending entry the member was let into. "default" sends it back to
  // the entry's own date, and "same" to its parent's.
  const ownDate =
    customExpiryDate && customExpiryDate !== "default" ? customExpiryDate : expiryDate;
  const followsParent = ownDate === "same";
  const date = followsParent ? (parentExpiryDate ?? ownDate) : ownDate;

  // Checked before `isExpired`: nothing that is kept for life can have ended.
  if (date === "Lifetime Access") return "Yours to keep";
  if (followsParent && parentExpiryDate) {
    return `As long as ${parentType ? PARENT_NAMES[parentType] : "what it belongs to"}`;
  }

  const day = formatDay(date);
  if (!day) return isExpired ? "Ended" : "No end date set";
  return isExpired ? `Ended on ${day}` : `Open until ${day}`;
};
