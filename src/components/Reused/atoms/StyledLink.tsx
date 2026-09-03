import { Link, LinkProps } from "react-router-dom";

import styles from "./StyledLink.module.css";

const StyledLink = (props: LinkProps) => <Link className={styles.secondary} {...props} />;

export default StyledLink;
