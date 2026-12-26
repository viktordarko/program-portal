import { TextField } from "@mui/material";

import { InputPropsMainForm } from "@/interfaces";

import FileInputWithPreview from "../FormRelated/FileInputWithPreview";

export const handleRenderInputs = ({ formFields, register, control, errors }: InputPropsMainForm) =>
  formFields.map(({ id, label, validation, defaultValue }) =>
    id === "picture" ? (
      <FileInputWithPreview key={id} id={id} control={control} defaultValue={defaultValue} />
    ) : (
      <TextField
        key={id}
        id={id}
        label={label}
        {...register(id, validation)}
        variant="filled"
        helperText={errors[id] ? "This field is required" : ""}
        defaultValue={defaultValue}
        error={!!errors[id]}
      />
    ),
  );
