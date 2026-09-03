import styles from "./LoggedParagraph.module.css";

const LoggedParagraph = ({
  onClickFunc,
  children,
}: {
  onClickFunc: () => void;
  children: React.ReactNode;
}) => {
  return (
    <button className={styles.paragraphButton} type="button" onClick={onClickFunc}>
      {children}
    </button>
  );
};
export default LoggedParagraph;
