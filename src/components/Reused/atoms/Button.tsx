import { clsx } from "clsx";
import { Link } from "react-router-dom";

import styles from "./Button.module.css";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  theme?: string;
  withTheme?: boolean;
  className?: string;
  link?: string | { pathname: string; search: string };
  isInternalLink?: boolean;
}

const Button = ({
  withTheme,
  theme,
  className,
  link,
  isInternalLink = false,
  ...props
}: ButtonProps) => {
  const combinedClassName = clsx(
    styles.button,
    withTheme && styles.withTheme,
    theme && styles[theme],
    className,
  );

  if (link) {
    if (isInternalLink) {
      return (
        <Link to={link} className={combinedClassName}>
          {props.children}
        </Link>
      );
    } else if (typeof link === "string") {
      return (
        <a href={link} target="_blank" rel="noreferrer" className={combinedClassName}>
          {props.children}
        </a>
      );
    }
  }

  return <button {...props} className={combinedClassName} />;
};

export default Button;
