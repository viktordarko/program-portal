import ComboDiv from "./ComboDiv";
import { NestedProgramsProps } from "./interfaces";
import styles from "./NestedPrograms.module.css";

const NestedPrograms = ({ programs }: NestedProgramsProps) => {
  return (
    <div className={styles.container}>
      {programs.map((program) => (
        <ComboDiv
          key={program._id}
          combo={program}
          renderToggle={!!(program?.programs && program.programs.length > 0)}
        />
      ))}
    </div>
  );
};
export default NestedPrograms;
