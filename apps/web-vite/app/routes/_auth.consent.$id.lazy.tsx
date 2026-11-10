import { useParams, createLazyFileRoute, Link } from "@tanstack/react-router";
import { CircleCheckIcon, CircleXIcon, ShieldCheckIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@khanect/ui";

export const Route = createLazyFileRoute("/_auth/consent/$id")({
  component: ConsentPage,
});

function ConsentPage() {
  const { id } = useParams({ from: "/_auth/consent/$id" });
  const [consentState, setConsentState] = useState<"pending" | "approved" | "denied">("pending");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleApprove() {
    setIsSubmitting(true);
    // Placeholder for ABDM consent approval API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setConsentState("approved");
    setIsSubmitting(false);
  }

  async function handleDeny() {
    setIsSubmitting(true);
    // Placeholder for ABDM consent denial
    await new Promise((resolve) => setTimeout(resolve, 500));
    setConsentState("denied");
    setIsSubmitting(false);
  }

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8">
      <div className="text-center">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10">
          <ShieldCheckIcon className="size-6 text-primary" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          ABDM Consent Request
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review and manage your health data consent
        </p>
      </div>

      <div className="rounded-lg border border-border bg-muted/50 p-3">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Consent ID</p>
        <p className="mt-1 break-all font-mono text-sm text-foreground">{id}</p>
      </div>

      {consentState === "pending" && (
        <>
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-foreground">Request Details</h2>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <p className="text-muted-foreground">A healthcare provider is requesting access to your health records.</p>
              <ul className="ml-1 list-inside list-disc">
                <li>Access type: View and download</li>
                <li>Data categories: prescriptions, lab reports, discharge summaries</li>
                <li>Valid until: 30 days from approval</li>
              </ul>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleDeny}
              disabled={isSubmitting}
            >
              <CircleXIcon data-icon="inline-start" />
              Deny
            </Button>
            <Button className="flex-1" onClick={handleApprove} disabled={isSubmitting}>
              <CircleCheckIcon data-icon="inline-start" />
              {isSubmitting ? "Processing..." : "Approve"}
            </Button>
          </div>
        </>
      )}

      {consentState === "approved" && (
        <div className="py-4 text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-primary/10">
            <CircleCheckIcon className="size-8 text-primary" />
          </div>
          <h2 className="text-lg font-medium text-foreground">Consent Approved</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            You have granted access to your health records. The provider will be notified.
          </p>
          <Button className="mt-6" render={<Link to="/login" />}>
            Go to Login
          </Button>
        </div>
      )}

      {consentState === "denied" && (
        <div className="py-4 text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-destructive/10">
            <CircleXIcon className="size-8 text-destructive" />
          </div>
          <h2 className="text-lg font-medium text-foreground">Consent Denied</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            You have declined to share your health records with this provider.
          </p>
          <Button className="mt-6" render={<Link to="/login" />}>
            Go to Login
          </Button>
        </div>
      )}

      <p className="text-center text-xs text-muted-foreground">
        This consent request is part of the Ayushman Bharat Digital Mission (ABDM) framework. Your
        data is protected under the DPDP Act 2023.
      </p>
    </div>
  );
}
