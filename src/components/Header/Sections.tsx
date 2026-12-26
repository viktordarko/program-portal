import { useAuth } from "@/context/useAuth";
import { SECTIONS_DATA } from "@/utilities/data";

import LinkHeader from "./LinkHeader";

/** The navigation links, shared by the desktop bar and the mobile menu. */
const Sections = ({ mobile = false }: { mobile?: boolean }) => {
  const { isAuthenticated } = useAuth();

  return SECTIONS_DATA.map(
    ({ id, label, authenticatedOnly }) =>
      (!authenticatedOnly || isAuthenticated) && (
        <LinkHeader key={id} id={id} mobile={mobile}>
          {label}
        </LinkHeader>
      ),
  );
};
export default Sections;
