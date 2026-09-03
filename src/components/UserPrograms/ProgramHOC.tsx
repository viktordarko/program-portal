import { ComponentType } from "react";
import { trackWindowScroll } from "react-lazy-load-image-component";

import { ProgramComponentProps } from "./interfaces";
import Program from "./Program";

const ProgramHOC: ComponentType<Omit<ProgramComponentProps, "scrollPosition">> =
  trackWindowScroll(Program);

export default ProgramHOC;
