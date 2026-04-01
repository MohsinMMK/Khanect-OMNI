import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import { TextField } from "./fields/TextField";
import { SelectField } from "./fields/SelectField";
import { SubmitButton } from "./fields/SubmitButton";

export const { fieldContext, formContext, useFieldContext, useFormContext } =
  createFormHookContexts();

export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField, SelectField },
  formComponents: { SubmitButton },
});
