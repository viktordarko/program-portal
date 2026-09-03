import { motion } from "motion/react";
import { useSearchParams } from "react-router-dom";

import { BufferPageProgramInfo, Program } from "@/interfaces";

import { Button } from "../Reused/atoms";
import DownloadArrowButton from "../Reused/atoms/DownloadArrowButton";
import ListConnect from "./ListConnect";
import styles from "./ShareAndSocials.module.css";

const ShareAndSocials = ({ program }: { program: Program & BufferPageProgramInfo }) => {
  const [searchParams] = useSearchParams();

  const watchLinkLocation = {
    pathname: `/program/watch/${program._id}`,
    search: searchParams.toString(),
  };

  return (
    <motion.div
      className={styles.wrapper}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      <div className={styles.imageContainer}>
        <img
          className={styles.image}
          src={program.imInImgSrc ?? program.posterImgSrc}
          alt="Example Image"
        />
        {program.imInDownloadLink && <DownloadArrowButton downloadUrl={program.imInDownloadLink} />}
      </div>
      <div className={styles.textContainer}>
        <h1>THIS IS {program.name}</h1>
        <p>
          Your access is ready. You can start watching right away and pick up where you left off at
          any time.
        </p>
        <p>Here are a few steps to help you get started and stay connected:</p>
        <ListConnect program={program} />
        <p>Contact us if you need help with your access.</p>
        <Button
          link={watchLinkLocation}
          isInternalLink
          className={styles.button}
          withTheme
          theme="dark"
        >
          Start Watching The Program
        </Button>
      </div>
    </motion.div>
  );
};
export default ShareAndSocials;
