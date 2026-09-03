import { useLocation } from "react-router-dom";

import { orDefault } from "@/utilities/orDefault";

const useActiveSection = () => {
  const { pathname } = useLocation();

  const normalizedPath =
    pathname.endsWith("/") && pathname !== "/" ? pathname.slice(0, -1) : pathname;

  const section = normalizedPath.split("/")[1];
  return orDefault(section, "home");
};

export default useActiveSection;
