import { Checkbox, FormControlLabel, TextField, ThemeProvider } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { Controller } from "react-hook-form";

import { InputPropsMainForm } from "@/interfaces";
import datePickerTheme from "@/styles/datePickerTheme";

import FileInputWithPreview from "../FormRelated/FileInputWithPreview";

export const handleRenderInputs = ({
  formFields,
  register,
  control,
  errors,
}: InputPropsMainForm) => {
  return formFields.map(({ id, label, validation, helperText, disabled, defaultValue }) => {
    if (id === "picture") {
      return (
        <FileInputWithPreview key={id} id={id} control={control} defaultValue={defaultValue} />
      );
    }
    if (id === "birthday") {
      return (
        <Controller
          key={id}
          name={id}
          control={control}
          defaultValue={defaultValue ? dayjs(defaultValue).toISOString() : undefined}
          render={({ field: { onChange, value } }) => (
            <ThemeProvider theme={datePickerTheme}>
              <DatePicker
                // `dayjs(undefined)` returns the current date rather than an invalid one,
                // so `dayjs(value) || null` was always truthy and a member who had never
                // set a birthday saw today's date sitting in the field as if it were saved.
                value={value ? dayjs(value) : null}
                onChange={(date) => onChange(date?.isValid() ? dayjs(date).toISOString() : null)}
                label={label}
              />
            </ThemeProvider>
          )}
        />
      );
    } else if (id === "emailConsent") {
      return (
        <FormControlLabel
          key={id}
          control={<Checkbox {...register(id)} defaultChecked color="primary" />}
          label={helperText}
          disableTypography
        />
      );
    }
    return (
      <TextField
        key={id}
        id={id}
        label={label}
        {...register(id, validation)}
        variant="filled"
        helperText={
          errors[id] && validation?.required ? "This field is required" : (helperText ?? "")
        }
        defaultValue={defaultValue}
        error={!!errors[id] && validation?.required}
        disabled={disabled ?? false}
      />
    );
  });
};
