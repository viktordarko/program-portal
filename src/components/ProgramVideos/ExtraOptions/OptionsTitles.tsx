import { clsx } from "clsx";

import { OptionsTitlesProps } from "../interfaces";
import styles from "./OptionsTitles.module.css";

/** The keys are the portal's own vocabulary; these are the words a viewer reads. */
const OPTION_LABELS: Record<string, string> = {
  modules: "Parts",
  summary: "About this",
  "my notes": "Notes",
};

const OptionsTitles = ({
  optionSelected,
  setUserSelectedContent,
  isSummaryValid,
  partsInTabs,
  isTrailerPlaying,
}: OptionsTitlesProps) => {
  const getVisibleOptions = () => {
    const options = ["modules", "summary", "my notes"];

    return options.filter((option) => {
      // Listed beside the film when there is room for that
      if (option === "modules") return partsInTabs;
      // During trailer, hide all except modules
      if (isTrailerPlaying) return false;
      if (option === "summary") return isSummaryValid;
      // Always show "my notes"
      return true;
    });
  };

  return (
    <div className={styles.optionsContainer} id="extra-options-titles">
      {getVisibleOptions().map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={optionSelected === option}
          className={clsx(styles.categoryHeader, optionSelected === option && styles.active)}
          onClick={() => setUserSelectedContent((prev) => ({ ...prev, option }))}
        >
          {OPTION_LABELS[option] ?? option}
        </button>
      ))}
    </div>
  );
};

export default OptionsTitles;
