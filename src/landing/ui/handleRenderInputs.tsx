import { Checkbox, FormControlLabel, FormHelperText, TextField } from "@mui/material";
import { Fragment } from "react";

import type { FormRenderProps } from "../types";

/**
 * Kept separate from the portal's own `handleRenderInputs`: this one renders the signup
 * form's four fields against `SignUpFormValues`, while the portal's renders the profile
 * form, including its file input and date picker. Merging them would mean one function
 * typed against the union of two unrelated forms.
 */
export const handleRenderInputs = ({ formFields, register, errors }: FormRenderProps) =>
  formFields.map(({ id, type, label, validation, helperText, disabled, defaultValue }) => {
    const patternMessage =
      validation?.pattern && !(validation.pattern instanceof RegExp)
        ? validation.pattern.message
        : undefined;

    if (type === "checkbox") {
      return (
        <Fragment key={id}>
          <FormControlLabel
            style={{ lineHeight: "1.5", marginTop: ".5rem", width: "100%" }}
            control={<Checkbox {...register(id, validation)} color="primary" size="small" />}
            label={helperText}
            disableTypography
            disabled={disabled}
          />
          {errors[id] && validation?.required && (
            <FormHelperText style={{ color: "red", margin: "0.5rem 1em" }}>
              {typeof errors[id]?.message === "string"
                ? errors[id].message
                : "Checking this checkbox is required"}
            </FormHelperText>
          )}
        </Fragment>
      );
    }

    return (
      <TextField
        key={id}
        id={id}
        label={label}
        {...register(id, validation)}
        variant="filled"
        aria-invalid={Boolean(errors[id])}
        helperText={
          errors[id] && validation?.required
            ? (patternMessage ?? "This field is required")
            : (helperText ?? "")
        }
        defaultValue={defaultValue}
        error={Boolean(errors[id]) && validation?.required === true}
        disabled={disabled}
      />
    );
  });
