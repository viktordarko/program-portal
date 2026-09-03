import TextareaAutosize from "@mui/material/TextareaAutosize";

import styles from "./StyledTextArea.module.css";

const StyledTextArea = ({ ...props }) => {
  return <TextareaAutosize className={styles.styledTextArea} {...props} />;
};

export default StyledTextArea;
