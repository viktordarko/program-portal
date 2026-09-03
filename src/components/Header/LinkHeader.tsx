import { clsx } from "clsx";
import { Link } from "react-router-dom";

import useActiveSection from "./hooks/useActiveSection";
import styles from "./LinkHeader.module.css";

interface LinkHeaderProps {
  id: string;
  children: React.ReactNode;
  mobile?: boolean;
}

const LinkHeader = ({ id, children, mobile = false }: LinkHeaderProps) => {
  const activeSection = useActiveSection();

  return (
    <Link
      key={id}
      to={`/${id}`}
      className={clsx(
        styles.navHeader,
        mobile && styles.mobile,
        activeSection?.startsWith(id) && styles.active,
      )}
    >
      {children}
    </Link>
  );
};
export default LinkHeader;
