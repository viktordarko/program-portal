import { useMemo } from "react";

import RichTextDisplay from "./RichTextDisplay";
import styles from "./TextComponent.module.css";

const TextComponent = ({ text }: { text: string }) => {
  const { resolvedTitle, resolvedBody } = useMemo(() => {
    const [headingLine, ...restText] = (text ?? "").split("\n");
    const bodyText = restText.join("\n");
    return { resolvedTitle: headingLine, resolvedBody: bodyText };
  }, [text]);

  return (
    <div className={styles.container}>
      {resolvedTitle && <h2 className={styles.title}>{resolvedTitle}</h2>}
      {resolvedBody && resolvedBody.length > 5 && <RichTextDisplay body={resolvedBody} />}
    </div>
  );
};

export default TextComponent;
