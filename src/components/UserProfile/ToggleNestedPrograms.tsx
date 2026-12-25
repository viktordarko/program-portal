import { clsx } from "clsx";
import { useState } from "react";

import { ChevronDownIcon, ChevronUpIcon } from "@/utilities/icons";

import { ComboDivProps } from "./interfaces";
import NestedPrograms from "./NestedPrograms";
import styles from "./ToggleNestedPrograms.module.css";

const ToggleNestedPrograms = ({ combo }: Pick<ComboDivProps, "combo">) => {
  const [isExpanded, setIsExpanded] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-expanded={isExpanded}
        className={clsx(styles.toggle, combo.isExpired && styles.expired)}
        onClick={() => setIsExpanded((prev) => !prev)}
      >
        {isExpanded ? "Hide what it opens" : "What it opens"}
        {isExpanded ? <ChevronUpIcon aria-hidden /> : <ChevronDownIcon aria-hidden />}
      </button>
      {isExpanded && combo.programs && <NestedPrograms programs={combo.programs} />}
    </>
  );
};
export default ToggleNestedPrograms;
