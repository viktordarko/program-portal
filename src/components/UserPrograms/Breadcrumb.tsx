import { Link } from "react-router-dom";

import styles from "./Breadcrumb.module.css";

interface BreadcrumbProps {
  /** What the page in view sits inside, from the outside in. */
  trail: readonly { _id: string; name: string }[];
  current: string;
}

const Breadcrumb = ({ trail, current }: BreadcrumbProps) => (
  <nav aria-label="Breadcrumb">
    <ol className={styles.trail}>
      <li>
        <Link to="/myprograms">My films</Link>
      </li>
      {trail.map(({ _id, name }) => (
        <li key={_id}>
          <Link to={`/myprograms?combo=${_id}`}>{name}</Link>
        </li>
      ))}
      <li aria-current="page">{current}</li>
    </ol>
  </nav>
);

export default Breadcrumb;
