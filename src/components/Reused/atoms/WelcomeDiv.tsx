import styles from "./WelcomeDiv.module.css";
const WelcomeDiv = ({ ...props }) => {
  return <div {...props} className={styles.main} />;
};

export default WelcomeDiv;
