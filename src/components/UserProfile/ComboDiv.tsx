import type { ComboDivProps } from "./interfaces";
import ProgramItem from "./ProgramItem";
import ToggleNestedPrograms from "./ToggleNestedPrograms";

const ComboDiv = ({ combo, renderToggle }: ComboDivProps) => (
  <ProgramItem program={combo}>
    {renderToggle && <ToggleNestedPrograms combo={combo} />}
  </ProgramItem>
);
export default ComboDiv;
