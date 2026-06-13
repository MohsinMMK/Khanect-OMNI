import { useState, useEffect } from "react";
import { Link, useNavigate, createLazyFileRoute } from "@tanstack/react-router";
import { Eye, EyeSlash, CircleNotch } from "@/components/icons/hugeicons";
import * as v from "valibot";
import { Alert, AlertDescription, AlertTitle } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Label } from "@khanect/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import { createSupabaseBrowserClient } from "../lib/supabase/client";

// Simple Valibot schema for form validation
const signupSchema = v.object({
  fullName: v.pipe(v.string(), v.minLength(2, "Full name must be at least 2 characters")),
  email: v.pipe(v.string(), v.minLength(1, "Email is required"), v.email("Enter a valid email")),
  password: v.pipe(v.string(), v.minLength(6, "Password must be at least 6 characters")),
  tenantId: v.pipe(v.string(), v.minLength(1, "Please select an organization")),
});

interface ActiveTenant {
  id: string;
  name: string;
}

export const Route = createLazyFileRoute("/_auth/signup")({
  component: SignupPage,
});

function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [tenants, setTenants] = useState<ActiveTenant[]>([]);
  const [tenantsLoading, setTenantsLoading] = useState(true);
  const [tenantsError, setTenantsError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState("");
  const navigate = useNavigate();

  // Load active tenants on mount
  useEffect(() => {
    let mounted = true;

    async function loadTenants() {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase
          .from("tenants")
          .select("id, name")
          .eq("is_active", true)
          .order("name");

        if (error) throw error;

        if (!mounted) return;
        const activeTenants = (data ?? []) as ActiveTenant[];
        setTenants(activeTenants);
        if (activeTenants.length === 1) {
          setSelectedTenant(activeTenants[0].id);
        }
      } catch (err) {
        if (!mounted) return;
        setTenantsError(err instanceof Error ? err.message : "Failed to load organizations");
      } finally {
        if (mounted) setTenantsLoading(false);
      }
    }

    void loadTenants();
    return () => {
      mounted = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const fullName = formData.get("fullName") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const tenantId = selectedTenant;

    // Client-side validation
    const result = v.safeParse(signupSchema, { fullName, email, password, tenantId });
    if (!result.success) {
      setServerError(result.issues[0]?.message || "Invalid input");
      setIsSubmitting(false);
      return;
    }

    try {
      const supabase = createSupabaseBrowserClient();

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            tenant_id: tenantId,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        throw error;
      }

      navigate({
        to: "/login",
        search: { message: "Check your email to confirm your account" },
      });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Unable to create account");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8">
      {/* Heading */}
      <div>
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.12em] text-[#75758a]">
          Tenant onboarding
        </p>
        <h2 className="text-4xl leading-none tracking-[-0.035em] text-black">Sign up account</h2>
        <p className="mt-3 text-sm leading-6 text-[#5f5f68]">
          Create an account connected to an active hospital organization.
        </p>
      </div>

      {serverError && (
        <Alert variant="destructive">
          <AlertTitle>Sign-up failed</AlertTitle>
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}
      {tenantsError && (
        <Alert variant="destructive">
          <AlertTitle>Organization lookup failed</AlertTitle>
          <AlertDescription>{tenantsError}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="fullName">Full Name</Label>
          <Input
            id="fullName"
            name="fullName"
            type="text"
            placeholder="eg. Dr. Jane Smith"
            autoComplete="name"
            required
            className="h-11 rounded-md border-[#d9d9dd]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="eg. john@hospital.com"
            autoComplete="email"
            required
            className="h-11 rounded-md border-[#d9d9dd]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="new-password"
              required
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
              {showPassword ? <EyeSlash data-icon="inline-end" /> : <Eye data-icon="inline-end" />}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tenantId">Organization</Label>
          {tenantsLoading ? (
            <div className="h-11 w-full animate-pulse rounded-md bg-[#eeece7]" />
          ) : (
            <Select
              value={selectedTenant}
              disabled={!!tenantsError || tenants.length === 0}
              onValueChange={(value) => setSelectedTenant(value ?? "")}
            >
              <SelectTrigger id="tenantId" className="h-11 w-full rounded-md border-[#d9d9dd]">
                <SelectValue placeholder="Select organization" />
              </SelectTrigger>
              <SelectContent>
                {tenants.map((tenant) => (
                  <SelectItem key={tenant.id} value={tenant.id}>
                    {tenant.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {!tenantsLoading && !tenantsError && tenants.length === 0 && (
            <p className="text-xs text-destructive">
              No active organizations available for signup.
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting || tenantsLoading || !!tenantsError || tenants.length === 0}
          size="lg"
          className="mt-2 w-full rounded-full bg-[#17171c] text-white hover:bg-[#17171c]/90"
        >
          {isSubmitting ? (
            <>
              <CircleNotch data-icon="inline-start" />
              Creating account…
            </>
          ) : (
            "Sign Up"
          )}
        </Button>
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
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-medium text-[#17171c] underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
