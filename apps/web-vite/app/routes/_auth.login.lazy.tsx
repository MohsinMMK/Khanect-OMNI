import { useEffect, useState } from "react";
import { Link, useNavigate, createLazyFileRoute } from "@tanstack/react-router";
import { Eye, EyeSlash } from "@phosphor-icons/react";
import * as v from "valibot";
import { getBrowserTenantSession } from "../lib/auth/browser-session";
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

interface SuperAdminProfile {
  is_super_admin: boolean | null;
}

export const Route = createLazyFileRoute("/_auth/login")({
  component: LoginPage,
});

function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    const redirectAuthenticatedUsers = async () => {
      const session = await getBrowserTenantSession();
      const target = getAuthenticatedHomePath(session?.profile ?? null);

      if (!active || !target) {
        return;
      }

      await navigate({ to: target as any, search: {} as any, replace: true } as any);
    };

    void redirectAuthenticatedUsers();

    return () => {
      active = false;
    };
  }, [navigate]);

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
          .select("is_super_admin")
          .eq("id", activeUser.id)
          .single();

        const profile = data as SuperAdminProfile | null;
        const destination = getAuthenticatedHomePath({
          isSuperAdmin: profile?.is_super_admin === true,
        });

        navigate({
          to: destination as any,
          search: {} as any,
        } as any);
      } catch (err) {
        setServerError(err instanceof Error ? err.message : "Unable to sign in");
      }
    },
  });

  return (
    <div className="p-6 flex flex-col gap-6">
      {/* Heading */}
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-foreground">Sign In Account</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Enter your credentials to access your account.
        </p>
      </div>

      {/* Server error banner */}
      {serverError && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
          {serverError}
        </div>
      )}

      {/* Form */}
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
                <input
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeSlash size={16} /> : <Eye size={16} />}
                </button>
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
          <span className="bg-card px-2 text-muted-foreground">or</span>
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          to={"/signup" as any}
          search={{} as any}
          className="font-semibold text-foreground hover:text-foreground/80 transition-colors"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
