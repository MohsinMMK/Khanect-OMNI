import { createLazyFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as v from "valibot";
import { useAppForm } from "../components/forms/form-hook";
import { patientKeys } from "@khanect/data-layer";
import { createPatientServerFn } from "../lib/server-fns/patients";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
import { Alert, AlertDescription } from "@khanect/ui";
import { CircleAlertIcon } from "lucide-react";

// Form-local schema that accepts empty strings for optional fields
// (the UI components use empty string for unselected/unfilled optional inputs).
// Empty strings are stripped before the API call, so the server receives
// the shape expected by CreatePatientInputSchema.
const NewPatientFormSchema = v.object({
  first_name: v.pipe(
    v.string(),
    v.minLength(1, "First name is required"),
    v.maxLength(100, "First name too long"),
  ),
  last_name: v.pipe(
    v.string(),
    v.minLength(1, "Last name is required"),
    v.maxLength(100, "Last name too long"),
  ),
  date_of_birth: v.union([v.literal(""), v.pipe(v.string(), v.isoDate("Use YYYY-MM-DD format"))]),
  gender: v.union([v.literal(""), v.picklist(["male", "female", "other", "prefer_not_to_say"])]),
  phone: v.union([
    v.literal(""),
    v.pipe(
      v.string(),
      v.minLength(10, "Phone number too short"),
      v.maxLength(15, "Phone number too long"),
    ),
  ]),
  email: v.union([v.literal(""), v.pipe(v.string(), v.email("Enter a valid email"))]),
  abha_id: v.union([v.literal(""), v.pipe(v.string(), v.minLength(1))]),
  address: v.union([v.literal(""), v.pipe(v.string(), v.minLength(1))]),
  emergency_contact: v.union([v.literal(""), v.pipe(v.string(), v.minLength(1))]),
});

// No loader needed for creation form
export const Route = createLazyFileRoute("/_authenticated/_admin/patients/new")({
  component: NewPatientPage,
});

function NewPatientPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: unknown) => createPatientServerFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: patientKeys.list() });
      navigate({ to: "/patients" });
    },
    onError: (error) => console.error("Patient creation failed", error),
  });

  const form = useAppForm({
    defaultValues: {
      first_name: "",
      last_name: "",
      date_of_birth: "",
      gender: "" as "male" | "female" | "other" | "prefer_not_to_say" | "",
      phone: "",
      email: "",
      abha_id: "",
      address: "",
      emergency_contact: "",
    },
    validators: {
      onChange: NewPatientFormSchema,
    },
    onSubmit: async ({ value }) => {
      // Strip empty optional strings before sending
      const cleaned = Object.fromEntries(Object.entries(value).filter(([, val]) => val !== ""));
      try {
        await mutation.mutateAsync(cleaned);
      } catch {
        // Logged in onError and shown by the error Alert below; not rethrown, so the
        // failure is not an unhandled rejection.
      }
    },
  });

  return (
    <PageSurface className="max-w-[800px]">
      <PageHeader title="New Patient" description="Enter patient details to create a new record." />

      {mutation.error && (
        <Alert variant="error">
          <CircleAlertIcon />
          <AlertDescription>
            Couldn&apos;t create the patient. Check the details and try again.
          </AlertDescription>
        </Alert>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="flex flex-col gap-6"
      >
        <div className="flex w-full flex-col gap-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <form.AppField name="first_name">
              {(field) => <field.TextField label="First Name" placeholder="Enter first name" />}
            </form.AppField>
            <form.AppField name="last_name">
              {(field) => <field.TextField label="Last Name" placeholder="Enter last name" />}
            </form.AppField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <form.AppField name="date_of_birth">
              {(field) => <field.TextField label="Date of Birth" placeholder="YYYY-MM-DD" />}
            </form.AppField>
            <form.AppField name="gender">
              {(field) => (
                <field.SelectField
                  label="Gender"
                  placeholder="Select gender"
                  options={[
                    { value: "male", label: "Male" },
                    { value: "female", label: "Female" },
                    { value: "other", label: "Other" },
                    { value: "prefer_not_to_say", label: "Prefer not to say" },
                  ]}
                />
              )}
            </form.AppField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <form.AppField name="phone">
              {(field) => (
                <field.TextField label="Phone" type="tel" placeholder="Enter phone number" />
              )}
            </form.AppField>
            <form.AppField name="email">
              {(field) => (
                <field.TextField label="Email" type="email" placeholder="Enter email address" />
              )}
            </form.AppField>
          </div>

          <form.AppField name="abha_id">
            {(field) => <field.TextField label="ABHA ID" placeholder="Enter ABHA ID (optional)" />}
          </form.AppField>

          <form.AppField name="address">
            {(field) => <field.TextField label="Address" placeholder="Enter address (optional)" />}
          </form.AppField>

          <form.AppField name="emergency_contact">
            {(field) => (
              <field.TextField
                label="Emergency Contact"
                placeholder="Enter emergency contact (optional)"
              />
            )}
          </form.AppField>
        </div>

        <form.AppForm>
          <form.SubmitButton label="Create Patient" loadingLabel="Creating..." />
        </form.AppForm>
      </form>
    </PageSurface>
  );
}
