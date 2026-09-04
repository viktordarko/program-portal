import { clsx } from "clsx";

import generalStyles from "../styles/SignUpPage.module.css";
import type { ImageAsset, ThemeVariant } from "../types";
import styles from "./Success.module.css";

interface SuccessProps {
  image?: ImageAsset;
  successParagraphs?: readonly string[];
  themeVariant?: ThemeVariant;
}

/** An `afterimage:` prefix moves a paragraph below the image, which is where a sign-off reads best. */
const AFTER_IMAGE = "afterimage:";

const Success = ({ image, successParagraphs, themeVariant }: SuccessProps) => {
  const paragraphs = successParagraphs ?? [
    "You are on the list.",
    "This is a portfolio demo, so nothing was sent and the address never left your browser.",
  ];

  const beforeImage = paragraphs.filter((paragraph) => !paragraph.startsWith(AFTER_IMAGE));
  const afterImage = paragraphs
    .filter((paragraph) => paragraph.startsWith(AFTER_IMAGE))
    .map((paragraph) => paragraph.slice(AFTER_IMAGE.length));

  return (
    <div
      className={clsx(
        styles.container,
        themeVariant === "light" && styles.lightTheme,
        !successParagraphs?.length && styles.alignEnd,
      )}
    >
      <div className={generalStyles.borderlessContainer}>
        {beforeImage.map((paragraph) => (
          <p className={generalStyles.introParagraphs} key={paragraph}>
            {paragraph}
          </p>
        ))}
      </div>
      {image && <img className={styles.image} src={image.url} alt={image.alt} />}
      {afterImage.length > 0 && (
        <div className={generalStyles.borderlessContainer}>
          {afterImage.map((paragraph) => (
            <p className={generalStyles.introParagraphs} key={paragraph}>
              {paragraph}
            </p>
          ))}
        </div>
      )}
    </div>
  );
};

export default Success;
