import { ExpiryTextProps } from "../interfaces";

export const handleExpiryText = ({
  isExpired,
  programType,
  expiryDate,
  parentExpiryDate,
  parentType,
  customExpiryDate,
}: ExpiryTextProps): string => {
  // Determine which date to display
  let displayDate = expiryDate;

  if (customExpiryDate) {
    if (customExpiryDate === "same") {
      displayDate = parentExpiryDate ?? expiryDate;
    } else if (customExpiryDate === "default") {
      displayDate = expiryDate; // Use the program's original expiry date
    } else {
      displayDate = customExpiryDate; // Use the custom date directly
    }
  } else if (expiryDate === "same" && parentExpiryDate) {
    displayDate = parentExpiryDate;
  }

  // Handle lifetime access cases
  if (displayDate === "Lifetime Access") {
    return programType === "Membership" ? "Valid Membership" : "Lifetime Access";
  }

  // Handle "same as parent" display for non-lifetime cases
  if (
    expiryDate === "same" &&
    (!customExpiryDate || customExpiryDate === "same") &&
    parentExpiryDate &&
    parentExpiryDate !== "Lifetime Access"
  ) {
    return `Same as ${parentType}`;
  }

  // Handle regular expiry dates
  if (!isExpired) {
    return programType === "Program"
      ? `Expires: ${displayDate}`
      : `Valid ${programType} - Expires: ${displayDate}`;
  }

  return programType === "Program"
    ? `Expired: ${displayDate}`
    : `Expired ${programType} - ${displayDate}`;
};
