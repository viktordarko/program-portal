import { clsx } from "clsx";
import { useState } from "react";

import { ChevronDownIcon, ChevronUpIcon } from "@/utilities/icons";

import { handleMainClass } from "./handlers/handleMainClass";
import { ComboDivProps } from "./interfaces";
import NestedPrograms from "./NestedPrograms";
import styles from "./ToggleNestedPrograms.module.css";

const ToggleNestedPrograms = ({ combo }: Pick<ComboDivProps, "combo">) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const mainClass = handleMainClass({ combo });
  return (
    <>
      <button
        className={clsx(styles.toggle, mainClass === "expired" && styles.expired)}
        onClick={() => setIsExpanded((prev) => !prev)}
      >
        {isExpanded ? "Hide Programs" : "Programs Included"}
        {isExpanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
      </button>
      {isExpanded && combo.programs && <NestedPrograms programs={combo.programs} />}
    </>
  );
};
export default ToggleNestedPrograms;
