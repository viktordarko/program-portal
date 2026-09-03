import { useUserQuery } from "@/context/useUserQuery";
import { HeaderMenuProps, SectionProps } from "@/interfaces";
import { MOBILE_SECTIONS_DATA } from "@/utilities/data";

import LinkHeader from "./LinkHeader";
import styles from "./MobileMenu.module.css";

const MobileMenu = ({ handleMenuClick, menuRef }: HeaderMenuProps) => {
  const { user } = useUserQuery();
  const isAuthorized = user?.userLevel.isAuthorized;

  return (
    <div className={styles.menu} onClick={() => handleMenuClick(false)} ref={menuRef}>
      {MOBILE_SECTIONS_DATA.map(
        ({ id, label, authenticatedOnly }: SectionProps) =>
          (!authenticatedOnly || isAuthorized) && (
            <LinkHeader key={id} id={id} mobile>
              {label}
            </LinkHeader>
          ),
      )}
    </div>
  );
};

export default MobileMenu;
