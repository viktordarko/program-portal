import { handleMainClass } from "./handlers/handleMainClass";
import { ComboDivProps } from "./interfaces";
import ProgramItem from "./ProgramItem";
import ToggleNestedPrograms from "./ToggleNestedPrograms";

const ComboDiv = ({ combo, renderToggle }: ComboDivProps) => {
  const mainClass = handleMainClass({
    combo,
  });

  return (
    <ProgramItem program={combo} mainClass={mainClass}>
      {renderToggle && <ToggleNestedPrograms combo={combo} />}
    </ProgramItem>
  );
};
export default ComboDiv;
