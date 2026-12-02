import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  OTPField,
  OTPFieldInput,
  OTPFieldSeparator,
} from "@khanect/ui";

export const VERIFICATION_CODE_LENGTH = 6;
const GROUP_LENGTH = 3;
const SLOT_KEYS = Array.from({ length: VERIFICATION_CODE_LENGTH }, (_, i) => `code-slot-${i}`);

/**
 * A 6-digit verification code in two groups of three: the coss `p-otp-field-3` particle,
 * with the invalid state and error of `p-otp-field-7`.
 */
export function VerificationCodeField({
  value,
  onValueChange,
  onValueComplete,
  error,
  description,
  disabled,
  label = "Verification code",
}: {
  value: string;
  onValueChange: (value: string) => void;
  onValueComplete?: (value: string) => void;
  /** Shown under the slots, and marks every slot invalid. */
  error?: string | null;
  description?: string;
  disabled?: boolean;
  label?: string;
}) {
  const invalid = Boolean(error);
  const slot = (key: string, index: number) => (
    <OTPFieldInput
      key={key}
      aria-invalid={invalid || undefined}
      aria-label={index === 0 ? undefined : `Character ${index + 1} of ${VERIFICATION_CODE_LENGTH}`}
    />
  );

  return (
    <Field invalid={invalid} className="items-center">
      <FieldLabel>{label}</FieldLabel>
      <OTPField
        length={VERIFICATION_CODE_LENGTH}
        inputMode="numeric"
        autoComplete="one-time-code"
        value={value}
        disabled={disabled}
        onValueChange={(next) => onValueChange(next)}
        onValueComplete={onValueComplete ? (next) => onValueComplete(next) : undefined}
      >
        {SLOT_KEYS.slice(0, GROUP_LENGTH).map((key, index) => slot(key, index))}
        <OTPFieldSeparator />
        {SLOT_KEYS.slice(GROUP_LENGTH).map((key, index) => slot(key, index + GROUP_LENGTH))}
      </OTPField>
      {invalid ? <FieldError match>{error}</FieldError> : null}
      {!invalid && description ? <FieldDescription>{description}</FieldDescription> : null}
    </Field>
  );
}
