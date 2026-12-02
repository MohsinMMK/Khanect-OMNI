import { useState } from "react";
import { Link, useNavigate, createLazyFileRoute } from "@tanstack/react-router";
import { CircleCheckIcon, ShieldCheckIcon } from "lucide-react";
import * as v from "valibot";
import { Alert, AlertDescription, AlertTitle, Form } from "@khanect/ui";
import { AuthCard } from "../components/auth/AuthCard";
import { PasswordInput } from "../components/auth/PasswordInput";
import { LOGIN_NOTICES } from "../lib/auth/login-notices";
import { getAuthenticatedHomePath, waitForBrowserAuthSession } from "../lib/auth/login-flow";
import { createSupabaseBrowserClient } from "../lib/supabase/client";
import { useAppForm } from "../components/forms/form-hook";
import { Field, FieldLabel, FieldErrors } from "../components/forms/field";

// Route-local login schema — not in data-layer because this is a UI auth form,
// not a data mutation. Login calls Supabase Auth directly (no server function).
const loginSchema = v.object({
  email: v.pipe(v.string(), v.minLength(1, "Email is required"), v.email("Enter a valid email")),
  password: v.pipe(v.string(), v.minLength(6, "Password must be at least 6 characters")),
});

interface LoginProfile {
  is_super_admin: boolean | null;
  status: string | null;
}

export const Route = createLazyFileRoute("/_auth/login")({
  component: LoginPage,
});

function LoginPage() {
  const { notice } = Route.useSearch();
  const [serverError, setServerError] = useState<string | null>(null);
  const navigate = useNavigate();

  const form = useAppForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onChange: loginSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        const supabase = createSupabaseBrowserClient();

        const {
          data: { user, session },
          error,
        } = await supabase.auth.signInWithPassword({
          email: value.email,
          password: value.password,
        });

        if (error) {
          throw error;
        }

        const activeSession = session ?? (await waitForBrowserAuthSession(supabase));
        const activeUser = user ?? activeSession?.user;

        if (!activeUser) {
          throw new Error("Sign-in succeeded, but the browser session could not be restored.");
        }

        const { data } = await supabase
          .from("profiles")
          .select("is_super_admin, status")
          .eq("id", activeUser.id)
          .single();

        const profile = data as LoginProfile | null;

        // Block revoked/suspended/inactive users at login
        const blockedStatuses = ["revoked", "suspended", "inactive"];
        if (profile?.status && blockedStatuses.includes(profile.status)) {
          await supabase.auth.signOut();
          throw new Error("Account access revoked. Contact your administrator.");
        }

        const destination = getAuthenticatedHomePath({
          isSuperAdmin: profile?.is_super_admin === true,
        });

        navigate({ to: destination ?? "/dashboard" });
      } catch (err) {
        setServerError(err instanceof Error ? err.message : "Unable to sign in");
      }
    },
  });

  return (
    <AuthCard
      title="Sign in"
      description="Enter your credentials to access the protected Khanect workspace."
      action={
        <Link
          to="/signup"
          className="text-muted-foreground text-sm hover:text-foreground hover:underline"
        >
          Sign up
        </Link>
      }
      footer={
        <span className="flex gap-1.5">
          <ShieldCheckIcon aria-hidden="true" className="size-3 h-lh shrink-0" />
          Your credentials are sent over an encrypted connection.
        </span>
      }
    >
      <div className="flex flex-col gap-4">
        {notice ? (
          <Alert>
            <CircleCheckIcon />
            <AlertTitle>{LOGIN_NOTICES[notice].title}</AlertTitle>
            <AlertDescription>{LOGIN_NOTICES[notice].description}</AlertDescription>
          </Alert>
        ) : null}

        {serverError && (
          <Alert variant="error">
            <AlertTitle>Sign-in failed</AlertTitle>
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <Form
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
          className="flex w-full flex-col gap-4"
        >
          <form.AppField name="email">
            {(field) => (
              <field.TextField
                label="Email"
                type="email"
                placeholder="eg. john@hospital.com"
                autoComplete="email"
              />
            )}
          </form.AppField>

          <form.AppField name="password">
            {(field) => {
              const invalid = field.state.meta.isTouched && field.state.meta.errors.length > 0;
              return (
                <Field invalid={invalid}>
                  <div className="flex w-full items-center justify-between gap-2">
                    <FieldLabel>Password</FieldLabel>
                    <Link
                      to="/forgot-password"
                      className="text-muted-foreground text-xs hover:text-foreground hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <PasswordInput
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    aria-invalid={invalid}
                  />
                  {invalid && <FieldErrors errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.AppField>

          <form.AppForm>
            <form.SubmitButton label="Sign In" loadingLabel="Signing in..." />
          </form.AppForm>
        </Form>
      </div>
    </AuthCard>
  );
}
