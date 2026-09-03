import FeaturedPrograms from "./FeaturedPrograms";
import styles from "./NotFound.module.css";

const NotFound = () => {
  return (
    <div className={styles.main}>
      <h1>
        That page
        <br />
        does not exist.
      </h1>
      <FeaturedPrograms />
    </div>
  );
};

export default NotFound;
