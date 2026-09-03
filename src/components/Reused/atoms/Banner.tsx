import styles from "./Banner.module.css";
const Banner = ({ ...props }) => {
  return <img className={styles.main} alt="Banner" {...props} />;
};

export default Banner;
