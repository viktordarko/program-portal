import { useUserQuery } from "@/context/useUserQuery";
import { SectionProps } from "@/interfaces";
import { SECTIONS_DATA } from "@/utilities/data";

import LinkHeader from "./LinkHeader";
import styles from "./Sections.module.css";

const Sections = () => {
  const { user } = useUserQuery();
  const isAuthorized = user?.userLevel.isAuthorized;

  //check that user owns the current membership requirement and display only if they do
  return (
    <div className={styles.container}>
      {SECTIONS_DATA.map(
        ({ id, label, authenticatedOnly }: SectionProps) =>
          (!authenticatedOnly || isAuthorized) && (
            <LinkHeader key={id} id={id}>
              {label}
            </LinkHeader>
          ),
      )}
    </div>
  );
};
export default Sections;
