import { clsx } from "clsx";

import { cssVars } from "@/utilities/cssVars";
import { lineWidth, roomAbove } from "@/utilities/lineWidth";

import styles from "./WoodTitle.module.css";

interface WoodTitleProps {
  lines: readonly string[];
  as?: "h1" | "h2" | "h3" | "span";
  className?: string;
}

/** A title whose every line fills the width it is given, like the wood type on an old poster. */
const WoodTitle = ({ lines, as: Tag = "h2", className }: WoodTitleProps) => (
  <Tag className={clsx(styles.title, className)}>
    {lines.map((line, index) => (
      <span
        key={line}
        className={styles.line}
        style={cssVars({
          "--line-width": lineWidth(line).toFixed(3),
          "--room-above": `${roomAbove(line, lines[index - 1]).toFixed(3)}em`,
        })}
      >
        {/* The space separates the words for anything that reads the heading as one string. */}
        {index === lines.length - 1 ? line : `${line} `}
      </span>
    ))}
  </Tag>
);

export default WoodTitle;
