import { ThemeProvider } from "@mui/material/styles";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";

import { darkFormTheme, lightFormTheme } from "../lib/formTheme";
import type { FormFieldConfig, SignUpFormValues, ThemeVariant } from "../types";
import styles from "./Form.module.css";
import { handleRenderInputs } from "./handleRenderInputs";

interface FormProps {
  children: ReactNode;
  formFields: readonly FormFieldConfig[];
  onSubmit: (data: SignUpFormValues) => void;
  themeVariant?: ThemeVariant;
}

const Form = ({ formFields, onSubmit, children, themeVariant = "dark" }: FormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
  } = useForm<SignUpFormValues>();

  return (
    <ThemeProvider theme={themeVariant === "dark" ? darkFormTheme : lightFormTheme}>
      <form className={styles.styledForm} onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
        {handleRenderInputs({ control, errors, formFields, register, themeVariant })}
        <div className={styles.buttonsDiv}>{children}</div>
      </form>
    </ThemeProvider>
  );
};

export default Form;
