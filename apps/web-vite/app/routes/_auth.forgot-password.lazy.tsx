import { createLazyFileRoute, useNavigate } from "@tanstack/react-router";
import { PasswordRecoveryFlow } from "../components/auth/PasswordRecoveryFlow";
import { createSupabaseBrowserClient } from "../lib/supabase/client";

export const Route = createLazyFileRoute("/_auth/forgot-password")({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const navigate = useNavigate();

  return (
    <PasswordRecoveryFlow
      getClient={createSupabaseBrowserClient}
      onComplete={() => navigate({ to: "/login", search: { notice: "password-updated" } })}
    />
  );
}
