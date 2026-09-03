import { ModifiedProgramWithExpiryDetails } from "@/interfaces";

export const handleMainClass = ({ combo }: { combo: ModifiedProgramWithExpiryDetails }) => {
  if (combo.isExpired) {
    return "expired";
  }

  if (combo.expiryDate === "Lifetime Access" || combo.expiryText === "Lifetime Access") {
    return "lifetimeChild";
  } else if (combo.expiryText?.startsWith("Valid")) {
    return "lifetime";
  }
  return "";
};
