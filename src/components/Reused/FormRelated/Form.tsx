import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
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

  // LocalizationProvider moved here from App.tsx: the birthday DatePicker is the only
  // consumer, and hoisting it to the root pulled @mui/x-date-pickers into the first load.
  return (
    <MuiThemed>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <form
          className={styles.main}
          onSubmit={(event) => void handleSubmit((data) => onSubmit(data, dirtyFields))(event)}
        >
          {handleRenderInputs({ formFields, register, control, errors })}
          <div className="g-buttons-container">{children}</div>
        </form>
      </LocalizationProvider>
    </MuiThemed>
  );
};

export default Form;
