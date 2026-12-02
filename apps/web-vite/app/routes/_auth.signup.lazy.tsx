import { useState, useEffect } from "react";
import { Link, useNavigate, createLazyFileRoute } from "@tanstack/react-router";
import { LoaderCircleIcon } from "lucide-react";
import * as v from "valibot";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Form,
  Input,
  Select,
  SelectPopup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
} from "@khanect/ui";
import { AuthCard } from "../components/auth/AuthCard";
import { PasswordInput } from "../components/auth/PasswordInput";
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
        search: { notice: "check-email" },
      });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Unable to create account");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Create account"
      description="Create an account connected to an active hospital organization."
      action={
        <Link
          to="/login"
          className="text-muted-foreground text-sm hover:text-foreground hover:underline"
        >
          Log in
        </Link>
      }
    >
      <div className="flex flex-col gap-4">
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

        <Form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
          <Field>
            <FieldLabel>Full Name</FieldLabel>
            <Input
              name="fullName"
              type="text"
              placeholder="eg. Dr. Jane Smith"
              autoComplete="name"
              required
            />
            <FieldError />
          </Field>

          <Field>
            <FieldLabel>Email</FieldLabel>
            <Input
              name="email"
              type="email"
              placeholder="eg. john@hospital.com"
              autoComplete="email"
              required
            />
            <FieldError />
          </Field>

          <Field>
            <FieldLabel>Password</FieldLabel>
            <PasswordInput
              name="password"
              placeholder="Enter your password"
              autoComplete="new-password"
              required
            />
            <FieldError />
          </Field>

          <Field>
            <FieldLabel>Organization</FieldLabel>
            {tenantsLoading ? (
              <Skeleton className="h-9 w-full sm:h-8" />
            ) : (
              <Select
                items={tenantItems}
                value={selectedTenant}
                disabled={!!tenantsError || tenants.length === 0}
                onValueChange={(value) => setSelectedTenant(value ?? "")}
              >
                <SelectTrigger className="w-full">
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
              <FieldDescription className="text-destructive">
                No active organizations available for signup.
              </FieldDescription>
            )}
          </Field>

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
        </Form>
      </div>
    </AuthCard>
  );
}
