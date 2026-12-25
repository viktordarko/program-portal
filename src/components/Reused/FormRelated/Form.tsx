import { useForm } from "react-hook-form";

import { DataForForm, FormFields } from "@/interfaces";
import MuiThemed from "@/styles/MuiThemed";

import { handleRenderInputs } from "../handlers/handleRenderInputs";
import styles from "./Form.module.css";

const Form = ({
  formFields,
  onSubmit,
  children,
}: {
  formFields: FormFields[];
  onSubmit: (data: DataForForm, dirtyFields?: Record<string, boolean>) => void;
  children: React.ReactNode;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, dirtyFields },
    control,
  } = useForm<DataForForm>();

  return (
    <MuiThemed>
      <form
        className={styles.main}
        onSubmit={(event) => void handleSubmit((data) => onSubmit(data, dirtyFields))(event)}
      >
        {handleRenderInputs({ formFields, register, control, errors })}
        <div className={styles.actions}>{children}</div>
      </form>
    </MuiThemed>
  );
};

export default Form;
