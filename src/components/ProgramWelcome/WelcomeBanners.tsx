import { clsx } from "clsx";

import { BufferPageProgramInfo, Program } from "@/interfaces";
import { ArrowDownIcon } from "@/utilities/icons";

import AdvancedCloudinaryImage from "./AdvancedCloudinaryImage";
import styles from "./WelcomeBanners.module.css";

const WelcomeBanners = ({ program }: { program: Program & BufferPageProgramInfo }) => {
  const mainImage = program.bannerImgSrc ?? "";
  const backgroundImage = program.backgroundImgSrc ?? mainImage;

  return (
    <div className={styles.container}>
      <AdvancedCloudinaryImage
        src={backgroundImage}
        alt={`Blurred banner for ${program.name}`}
        className={styles.backgroundImage}
      />
      <div className={clsx(styles.overlay, !program.backgroundImgSrc && styles.blur)}>
        <AdvancedCloudinaryImage
          src={mainImage}
          alt={`Banner for ${program.name}`}
          className={styles.mainImage}
        />
        <ArrowDownIcon className={styles.arrowDown} />
      </div>
    </div>
  );
};
export default WelcomeBanners;
