import styles from "./NoContentContainer.module.css";

const NoContentContainer = ({ ...props }) => {
  return <div className={styles.container} {...props} />;
};
export default NoContentContainer;
