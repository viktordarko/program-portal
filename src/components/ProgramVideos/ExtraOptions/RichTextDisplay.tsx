import styles from "./RichTextDisplay.module.css";

const RichTextDisplay = ({ body }: { body: string }) => {
  const lines = body.split("\n").filter((line) => line.trim() !== "");

  return (
    <div className={styles.textContainer}>
      {lines.map((line, index) => {
        const isHeading = line.length < 60; // heuristic: shorter lines are likely headings
        return isHeading ? (
          <h5 key={index} className={styles.subtitle}>
            {line}
          </h5>
        ) : (
          <p key={index} className={styles.paragraph}>
            {line}
          </p>
        );
      })}
    </div>
  );
};

export default RichTextDisplay;
