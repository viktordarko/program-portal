import "react-lazy-load-image-component/src/effects/blur.css";
import { clsx } from "clsx";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { Link } from "react-router-dom";

import { handleLinkGeneratorVideoPage } from "../Reused/handlers";
import { GenerateImageProps, ProgramComponentProps } from "./interfaces";
import styles from "./Program.module.css";

const generateImgSrc = ({ program: source, disabled: isDisabled }: GenerateImageProps) => {
  const imgSrc = source.bannerImgSrc;
  if (!imgSrc || !isDisabled) {
    return imgSrc;
  }
  return imgSrc.replace("t_programImage/", "t_lockedProgram/");
};

const Program = ({ program, locked, gridArea, scrollPosition }: ProgramComponentProps) => {
  const link = handleLinkGeneratorVideoPage({ program, locked });
  const disabled = link === "" || locked;
  return (
    <Link
      to={link}
      onClick={disabled ? (e) => e.preventDefault() : undefined}
      title={disabled ? "You don’t have access to this program." : undefined}
      aria-disabled={disabled}
      className={clsx(styles.imageWrapper, gridArea, disabled && styles.disabled)}
    >
      <LazyLoadImage
        className={styles.thumbnail}
        alt={program.name}
        src={generateImgSrc({ program, disabled })}
        scrollPosition={scrollPosition}
        effect="blur"
        useIntersectionObserver={true}
        wrapperClassName={styles.centeredImage}
      />
      <p className={styles.name}>{program.name}</p>
    </Link>
  );
};

export default Program;
