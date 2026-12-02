import { Link } from "@tanstack/react-router";
import { LoaderCircleIcon, MailIcon } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import * as v from "valibot";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Field,
  FieldError,
  FieldLabel,
  Form,
  Input,
} from "@khanect/ui";
import {
  RECOVERY_MESSAGES,
  endRecoverySession,
  requestRecoveryCode,
  setNewPassword,
  verifyRecoveryCode,
  type RecoveryAuthClient,
  type RecoveryResult,
} from "../../lib/auth/password-recovery";
import { AuthCard } from "./AuthCard";
import { PasswordInput } from "./PasswordInput";
import { VERIFICATION_CODE_LENGTH, VerificationCodeField } from "./VerificationCodeField";

/** GoTrue lets a user ask for a recovery email once a minute. */
export const RESEND_COOLDOWN_SECONDS = 60;
/** The same minimum the login form enforces. */
export const MIN_PASSWORD_LENGTH = 6;

const emailSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1, "Email is required"),
  v.email("Enter a valid email"),
);

type Step = "email" | "code" | "password";

const STEP_COPY: Record<Step, { title: string; description: string }> = {
  email: {
    title: "Reset password",
    description: "Enter the email you sign in with, and we'll send you a 6-digit code.",
  },
  code: {
    title: "Enter your code",
    description: RECOVERY_MESSAGES.codeSent,
  },
  password: {
    title: "Choose a new password",
    description: `Use at least ${MIN_PASSWORD_LENGTH} characters. You'll sign in again afterwards.`,
  },
};

function SubmitButton({
  pending,
  children,
  disabled,
}: {
  pending: boolean;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending || disabled}>
      {pending ? <LoaderCircleIcon data-icon="inline-start" className="animate-spin" /> : null}
      {children}
    </Button>
  );
}

/**
 * Password reset by a 6-digit code: email → code (coss OTP Field) → new password.
 * `getClient` is called per request so a missing Supabase config shows a safe message.
 */
export function PasswordRecoveryFlow({
  getClient,
  onComplete,
  resendCooldownSeconds = RESEND_COOLDOWN_SECONDS,
}: {
  getClient: () => RecoveryAuthClient;
  /** Called after the password changed and the recovery session ended. */
  onComplete: () => void;
  resendCooldownSeconds?: number;
}) {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const pendingRef = useRef(false);

  // A verified code opens a real (recovery) session. If the user leaves before setting a
  // password, end it, so the reset never leaves them signed in by accident.
  const sessionOpenRef = useRef(false);
  const getClientRef = useRef(getClient);
  getClientRef.current = getClient;
  useEffect(
    () => () => {
      if (!sessionOpenRef.current) return;
      try {
        void endRecoverySession(getClientRef.current());
      } catch {
        // No client means no session to end.
      }
    },
    [],
  );

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  /** Runs one request at a time; a missing client config is reported like an unreachable server. */
  async function run(
    request: (client: RecoveryAuthClient) => Promise<RecoveryResult>,
  ): Promise<RecoveryResult | null> {
    if (pendingRef.current) return null;
    pendingRef.current = true;
    setPending(true);
    setFormError(null);
    try {
      let client: RecoveryAuthClient;
      try {
        client = getClient();
      } catch {
        return { ok: false, message: RECOVERY_MESSAGES.unreachable };
      }
      return await request(client);
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  async function sendCode() {
    const result = await run((client) => requestRecoveryCode(client, email));
    if (!result) return;
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setCode("");
    setCodeError(null);
    setCooldown(resendCooldownSeconds);
    setStep("code");
  }

  async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = v.safeParse(emailSchema, email);
    if (!parsed.success) {
      setEmailError(parsed.issues[0]?.message ?? "Enter a valid email");
      return;
    }
    setEmailError(null);
    setEmail(parsed.output);
    await sendCode();
  }

  async function verify(value: string) {
    if (value.length !== VERIFICATION_CODE_LENGTH) {
      setCodeError(`Enter all ${VERIFICATION_CODE_LENGTH} digits.`);
      return;
    }
    const result = await run((client) => verifyRecoveryCode(client, email, value));
    if (!result) return;
    if (!result.ok) {
      setCodeError(result.message);
      return;
    }
    sessionOpenRef.current = true;
    setStep("password");
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
      return;
    }
    if (password !== confirm) {
      setPasswordError("The passwords do not match");
      return;
    }
    setPasswordError(null);
    const result = await run((client) => setNewPassword(client, password));
    if (!result) return;
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    sessionOpenRef.current = false;
    onComplete();
  }

  function changeEmail() {
    setStep("email");
    setCode("");
    setCodeError(null);
    setFormError(null);
  }

  const copy = STEP_COPY[step];

  return (
    <AuthCard
      title={copy.title}
      description={copy.description}
      footer={
        <span>
          Remembered it?{" "}
          <Link to="/login" className="font-medium text-foreground underline underline-offset-4">
            Back to sign in
          </Link>
        </span>
      }
    >
      <div className="flex flex-col gap-4">
        {formError ? (
          <Alert variant="error">
            <AlertTitle>Something went wrong</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        ) : null}

        {step === "email" ? (
          <Form onSubmit={handleEmailSubmit} className="flex w-full flex-col gap-4" noValidate>
            <Field invalid={Boolean(emailError)}>
              <FieldLabel>Email</FieldLabel>
              <Input
                name="email"
                // Validated by valibot on submit: a native type="email" would make Base UI Form
                // block the submit with the browser's own message instead.
                type="text"
                inputMode="email"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailError(null);
                }}
                placeholder="eg. john@hospital.com"
                autoComplete="email"
                aria-invalid={Boolean(emailError) || undefined}
              />
              {emailError ? <FieldError match>{emailError}</FieldError> : null}
            </Field>
            <SubmitButton pending={pending}>Send code</SubmitButton>
          </Form>
        ) : null}

        {step === "code" ? (
          <Form
            onSubmit={(event) => {
              event.preventDefault();
              void verify(code);
            }}
            className="flex w-full flex-col gap-4"
          >
            <Alert>
              <MailIcon />
              <AlertDescription>
                Sent to <span className="font-medium text-foreground">{email}</span>
              </AlertDescription>
            </Alert>
            <VerificationCodeField
              value={code}
              disabled={pending}
              error={codeError}
              onValueChange={(next) => {
                setCode(next);
                if (codeError) setCodeError(null);
              }}
              onValueComplete={(next) => void verify(next)}
            />
            <SubmitButton pending={pending} disabled={code.length !== VERIFICATION_CODE_LENGTH}>
              Verify code
            </SubmitButton>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={changeEmail}
                disabled={pending}
              >
                Use a different email
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void sendCode()}
                disabled={pending || cooldown > 0}
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
              </Button>
            </div>
          </Form>
        ) : null}

        {step === "password" ? (
          <Form onSubmit={handlePasswordSubmit} className="flex w-full flex-col gap-4" noValidate>
            <Field invalid={Boolean(passwordError)}>
              <FieldLabel>New password</FieldLabel>
              <PasswordInput
                name="new-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setPasswordError(null);
                }}
                autoComplete="new-password"
                placeholder="Enter a new password"
                aria-invalid={Boolean(passwordError) || undefined}
              />
            </Field>
            <Field invalid={Boolean(passwordError)}>
              <FieldLabel>Confirm new password</FieldLabel>
              <PasswordInput
                name="confirm-password"
                value={confirm}
                onChange={(event) => {
                  setConfirm(event.target.value);
                  setPasswordError(null);
                }}
                autoComplete="new-password"
                placeholder="Enter it again"
                aria-invalid={Boolean(passwordError) || undefined}
              />
              {passwordError ? <FieldError match>{passwordError}</FieldError> : null}
            </Field>
            <SubmitButton pending={pending}>Update password</SubmitButton>
          </Form>
        ) : null}
      </div>
    </AuthCard>
  );
}
