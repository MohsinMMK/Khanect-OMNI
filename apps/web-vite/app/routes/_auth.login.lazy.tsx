import { useState } from "react";
import { Link, useNavigate, createLazyFileRoute } from "@tanstack/react-router";
import { Eye, EyeSlash } from "@/components/icons/hugeicons";
import * as v from "valibot";
import { Alert, AlertDescription, AlertTitle } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { getAuthenticatedHomePath, waitForBrowserAuthSession } from "../lib/auth/login-flow";
import { createSupabaseBrowserClient } from "../lib/supabase/client";
import { useAppForm } from "../components/forms/form-hook";
import { Field, FieldLabel, FieldError } from "../components/forms/field";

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
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="flex flex-col gap-6 p-6 md:p-8">
      <div>
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.12em] text-[#75758a]">
          Secure access
        </p>
        <h2 className="text-4xl leading-none tracking-[-0.035em] text-black">Sign in account</h2>
        <p className="mt-3 text-sm leading-6 text-[#5f5f68]">
          Enter your credentials to access the protected Khanect workspace.
        </p>
      </div>

      {serverError && (
        <Alert variant="destructive">
          <AlertTitle>Sign-in failed</AlertTitle>
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="flex flex-col gap-4"
      >
        {/* Email field — pre-bound TextField */}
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

        {/* Password field — custom render for show/hide toggle */}
        <form.AppField name="password">
          {(field) => (
            <Field
              data-invalid={
                field.state.meta.isTouched && field.state.meta.errors.length > 0 ? true : undefined
              }
            >
              <div className="flex items-center justify-between">
                <FieldLabel>Password</FieldLabel>
                <a
                  href="/forgot-password"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <Input
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="h-11 rounded-md border-[#d9d9dd] pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-1 top-1/2 -translate-y-1/2"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeSlash data-icon="inline-end" />
                  ) : (
                    <Eye data-icon="inline-end" />
                  )}
                </Button>
              </div>
              {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                <FieldError errors={field.state.meta.errors.map((e) => ({ message: String(e) }))} />
              )}
            </Field>
          )}
        </form.AppField>

        {/* Submit button */}
        <form.AppForm>
          <form.SubmitButton label="Sign In" loadingLabel="Signing in..." />
        </form.AppForm>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2 text-[#75758a]">or</span>
        </div>
      </div>

      <p className="text-center text-sm text-[#5f5f68]">
        Don&apos;t have an account?{" "}
        <Link
          to="/signup"
          className="font-medium text-[#17171c] underline underline-offset-4"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
