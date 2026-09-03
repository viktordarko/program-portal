import { clsx } from "clsx";

import { pressable } from "@/utilities/pressable";

import { OptionsTitlesProps } from "../interfaces";
import styles from "./OptionsTitles.module.css";

const OptionsTitles = ({
  optionSelected,
  setUserSelectedContent,
  isWorkbookValid,
  isHomeworkValid,
  isSummaryValid,
  isMobile,
  isTrailerPlaying,
}: OptionsTitlesProps) => {
  const getVisibleOptions = () => {
    const options = ["modules", "summary", "workbook", "my notes", "homework"];

    return options.filter((option) => {
      // Show modules only on mobile
      if (option === "modules") return isMobile;
      // During trailer, hide all except modules
      if (isTrailerPlaying) return false;
      // Show based on validity
      if (option === "workbook") return isWorkbookValid;
      if (option === "homework") return isHomeworkValid;
      if (option === "summary") return isSummaryValid;
      // Always show "my notes"
      return true;
    });
  };

  return (
    <div className={styles.optionsContainer} id="extra-options-titles">
      {getVisibleOptions().map((option) => (
        <h4
          key={option}
          onClick={() =>
            setUserSelectedContent((prev) => ({
              ...prev,
              option: option,
            }))
          }
          className={clsx(styles.categoryHeader, optionSelected === option && styles.active)}
          {...pressable(() => setUserSelectedContent((prev) => ({ ...prev, option })), {
            pressed: optionSelected === option,
          })}
        >
          {option}
        </h4>
      ))}
    </div>
  );
};

export default OptionsTitles;
