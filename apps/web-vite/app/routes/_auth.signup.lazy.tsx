import { useState, useEffect } from "react";
import { Link, useNavigate, createLazyFileRoute } from "@tanstack/react-router";
import { EyeIcon, EyeOffIcon, LoaderCircleIcon } from "lucide-react";
import * as v from "valibot";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Input,
  Label,
  Select,
  SelectPopup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
} from "@khanect/ui";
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
  const tenantItems = tenants.map((tenant) => ({ label: tenant.name, value: tenant.id }));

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
      <div>
        <p className="mb-1 text-sm text-muted-foreground">Tenant onboarding</p>
        <h1 className="font-heading text-2xl font-medium tracking-tight text-foreground">
          Create account
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create an account connected to an active hospital organization.
        </p>
      </div>

      {serverError && (
        <Alert variant="error">
          <AlertTitle>Sign-up failed</AlertTitle>
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}
      {tenantsError && (
        <Alert variant="error">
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
              className="pr-10"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-1 top-1/2 -translate-y-1/2"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOffIcon data-icon="inline-end" /> : <EyeIcon data-icon="inline-end" />}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tenantId">Organization</Label>
          {tenantsLoading ? (
            <Skeleton className="h-9 w-full" />
          ) : (
            <Select
              items={tenantItems}
              value={selectedTenant}
              disabled={!!tenantsError || tenants.length === 0}
              onValueChange={(value) => setSelectedTenant(value ?? "")}
            >
              <SelectTrigger id="tenantId" className="w-full">
                <SelectValue placeholder="Select organization" />
              </SelectTrigger>
              <SelectPopup>
                {tenantItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectPopup>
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
          className="mt-2 w-full"
        >
          {isSubmitting ? (
            <>
              <LoaderCircleIcon data-icon="inline-start" />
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
          <span className="bg-card px-2 text-muted-foreground">or</span>
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-foreground underline underline-offset-4">
          Log in
        </Link>
      </p>
    </div>
  );
}
