import { clsx } from "clsx";

import styles from "./NeonContainer.module.css";

interface NeonContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  borderless?: boolean;
  wider?: boolean;
}

const NeonContainer = ({ borderless, wider, ...props }: NeonContainerProps) => {
  return (
    <div
      className={clsx(styles.container, borderless && styles.borderless, wider && styles.wider)}
      {...props}
    />
  );
};
export default NeonContainer;
