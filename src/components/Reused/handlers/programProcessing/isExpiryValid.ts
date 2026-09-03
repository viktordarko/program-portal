import dayjs from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";

import { ExpiryDateType, YYYYMMDD } from "@/interfaces";

import {
  AvailabilityResponse,
  DetermineAvailabilityAndExpiryProps,
  DetermineChildAvailabilityProps,
  ResolveExpiryProps,
  ValidateExpiryDateProps,
} from ".";

dayjs.extend(isSameOrAfter);

export const establishCeiling = ({
  isExpired,
  resolvedExpiryDate,
  existingCeiling,
}: {
  isExpired: boolean;
  resolvedExpiryDate: Exclude<ExpiryDateType, null>;
  existingCeiling?: YYYYMMDD;
}): YYYYMMDD | undefined => {
  // If parent is not expired, propagate existing ceiling
  if (!isExpired) {
    return existingCeiling;
  }

  // If parent is expired with Lifetime Access, propagate existing ceiling
  if (resolvedExpiryDate === "Lifetime Access") {
    console.warn("Inconsistent state: lifetime program marked expired");
    return existingCeiling;
  }

  // If parent is expired with unresolved date, propagate existing ceiling
  if (resolvedExpiryDate === "same" || resolvedExpiryDate === "default") {
    console.warn("Expired program with unresolved expiry - ceiling not established");
    return existingCeiling;
  }

  // Parent is expired with finite date - use it as ceiling
  return resolvedExpiryDate;
};

const isBlockedByPostExpiryLock = (
  linkAddedAt: YYYYMMDD | undefined,
  accessCeilingDate: Exclude<ExpiryDateType, null> | undefined,
): boolean => {
  // Only apply if we have both a ceiling and an addedAt date
  if (!accessCeilingDate || !linkAddedAt) {
    return false;
  }

  // Only apply if ceiling is a resolved, finite date
  if (
    accessCeilingDate === "Lifetime Access" ||
    accessCeilingDate === "same" ||
    accessCeilingDate === "default"
  ) {
    return false;
  }

  const ceilingDate = dayjs(accessCeilingDate);
  const addedDate = dayjs(linkAddedAt);

  // Block if content was added after the expired parent's ceiling date
  return addedDate.isAfter(ceilingDate, "day");
};

export const isExpiryValid = ({ expiryDate }: ValidateExpiryDateProps) => {
  const isLifetime = expiryDate === "Lifetime Access";
  const inheritsExpiryFromParent = expiryDate === "same";
  const isDefault = expiryDate === "default";

  const isValidExpiryDate =
    isLifetime || inheritsExpiryFromParent || isDefault || !isNaN(Date.parse(expiryDate));

  const isExpired =
    !isValidExpiryDate ||
    (!isLifetime &&
      !inheritsExpiryFromParent &&
      !isDefault &&
      !dayjs(expiryDate).isSameOrAfter(dayjs(), "day"));

  return { isValid: isValidExpiryDate, isExpired, inheritsExpiryFromParent };
};

const resolveInheritedExpiry = ({
  expiryDate,
  parentIsExpired,
  originalAvailability = "Available",
}: ResolveExpiryProps): AvailabilityResponse => {
  // If we have explicit parent expiry information, use it
  if (parentIsExpired !== undefined) {
    return {
      availability: originalAvailability,
      isExpired: parentIsExpired,
      resolvedExpiryDate: expiryDate,
    };
  }

  // Fallback to checking the expiry date directly
  const { isExpired: isParentExpired } = isExpiryValid({
    expiryDate,
  });
  return {
    availability: originalAvailability,
    isExpired: isParentExpired,
    resolvedExpiryDate: expiryDate,
  };
};

export const determineAvailabilityAndExpiry = ({
  programId,
  availability,
  expiryDate,
  userProgram,
  customExpiryDates,
  parentExpiryDate,
  parentIsExpired,
  programDefaultExpiry,
  accessCeilingDate,
  linkAddedAt,
}: DetermineAvailabilityAndExpiryProps): AvailabilityResponse => {
  // Priority 0: Post-Expiry Content Lock
  // If parent is expired and this content was added after parent's expiry, block access

  if (isBlockedByPostExpiryLock(linkAddedAt, accessCeilingDate)) {
    return {
      availability: "Unavailable",
      isExpired: true,
      resolvedExpiryDate: expiryDate,
    };
  }

  // Helper to get the parent's expiry date
  const getParentExpiry = () => parentExpiryDate ?? userProgram.expiryDate;

  // Helper to process an expiry date (handles inheritance and validation)
  const processExpiryDate = (
    dateToProcess: Exclude<ExpiryDateType, null>,
    availabilityStatus: AvailabilityResponse["availability"] = "Available",
  ): AvailabilityResponse => {
    const { isExpired, inheritsExpiryFromParent } = isExpiryValid({
      expiryDate: dateToProcess,
    });

    if (inheritsExpiryFromParent) {
      return resolveInheritedExpiry({
        expiryDate: getParentExpiry(),
        parentIsExpired,
        originalAvailability: availabilityStatus,
      });
    }

    return {
      availability: availabilityStatus,
      isExpired,
      resolvedExpiryDate: dateToProcess,
    };
  };

  // Resolve "default" expiry date to the program's document expiry
  let resolvedExpiryDate = expiryDate;
  if (expiryDate === "default" && programDefaultExpiry) {
    resolvedExpiryDate = programDefaultExpiry;
  }

  // A catalog record missing its (nominally required) `availability` used to return
  // "not expired" unconditionally, without ever comparing the date to today. Treat it as
  // Available and run the same expiry check every other path runs.
  if (!availability) {
    if (resolvedExpiryDate === "default") {
      return { availability: "Available", isExpired: true, resolvedExpiryDate: "default" };
    }
    return processExpiryDate(resolvedExpiryDate);
  }

  if (availability === "Pending") {
    const customExpiryDate = customExpiryDates?.[programId];
    if (!customExpiryDate)
      return {
        availability: "Unavailable",
        isExpired: true,
        resolvedExpiryDate,
      };

    // Handle "same" - inherit parent's expiry
    if (customExpiryDate === "same") {
      return resolveInheritedExpiry({
        expiryDate: getParentExpiry(),
        parentIsExpired,
      });
    }

    // Handle "default" in customExpiryDates
    if (customExpiryDate === "default") {
      // When "default", we must use the program's resolved expiry date
      // If it is again "default", we have to use now the program's document expiry
      if (resolvedExpiryDate === "default") {
        resolvedExpiryDate = programDefaultExpiry ?? "default";
      }
      if (resolvedExpiryDate === "default") {
        return {
          availability: "Unavailable",
          isExpired: true,
          resolvedExpiryDate: "default",
        };
      }
      return processExpiryDate(resolvedExpiryDate);
    }

    // Use the custom expiry date
    return processExpiryDate(customExpiryDate);
  }

  // Handle non-pending programs
  // If resolvedExpiryDate is still "default", it means we couldn't resolve it
  if (resolvedExpiryDate === "default") {
    return {
      availability,
      isExpired: true,
      resolvedExpiryDate: "default",
    };
  }

  return processExpiryDate(resolvedExpiryDate, availability);
};

export const determineChildAvailability = ({
  included,
  program,
  userProgram,
  customExpiryDates,
  parentExpiryDate,
  parentIsExpired,
  accessCeilingDate,
}: DetermineChildAvailabilityProps): AvailabilityResponse => {
  return determineAvailabilityAndExpiry({
    programId: included.programId,
    availability: included.availability ?? "Available",
    expiryDate: included.expiryDate,
    userProgram,
    customExpiryDates,
    parentExpiryDate,
    parentIsExpired,
    programDefaultExpiry: program.expiryDate ?? undefined,
    accessCeilingDate,
    linkAddedAt: included.addedAt,
  });
};
