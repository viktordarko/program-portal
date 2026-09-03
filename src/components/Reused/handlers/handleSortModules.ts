import { SPECIAL_MODULE_NAMES } from "@/utilities/data";

import { handleCamelCase } from "./handleCamelCase";

const programsExceptions = new Set(
  SPECIAL_MODULE_NAMES.map((moduleName) => handleCamelCase(moduleName)),
);

const getNumber = (str: string) => Number(str.replaceAll(/[^\d-]/gu, "").replace("-", "."));

export const handleSortModules = (modules: string[]) => {
  return modules.toSorted((a: string, b: string) => {
    if (programsExceptions.has(a) || programsExceptions.has(b)) {
      if (a === "welcomeCall" || b === "lastModule") {
        return -1;
      }
      if (a === "lastModule" || b === "welcomeCall") {
        return 1;
      }
    }

    const aIsModule = a.startsWith("module");
    const bIsModule = b.startsWith("module");
    const aIsBonus = a.startsWith("bonusCall");
    const bIsBonus = b.startsWith("bonusCall");

    if ((aIsModule && bIsModule) || (aIsBonus && bIsBonus)) {
      return getNumber(a) - getNumber(b);
    }

    if (aIsModule && bIsBonus) {
      const aNumber = getNumber(a);
      const bNumber = getNumber(b);
      if (aNumber === bNumber) return -1;
      return aNumber - bNumber;
    }

    if (aIsBonus && bIsModule) {
      const aNumber = getNumber(a);
      const bNumber = getNumber(b);
      if (aNumber === bNumber) return 1;
      return aNumber - bNumber;
    }

    return 0; // Default case
  });
};
