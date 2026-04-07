import { useParams, createLazyFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, CheckCircle, XCircle } from "@/components/icons/phosphor";
import { useState } from "react";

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
    // In the actual implementation, this would call the ABDM service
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
    <div className="p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <ShieldCheck className="text-primary" size={24} />
        </div>
        <h2 className="text-xl font-semibold text-foreground">ABDM Consent Request</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Review and manage your health data consent
        </p>
      </div>

      {/* Consent ID */}
      <div className="rounded-lg border border-border bg-muted/50 p-3">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">Consent ID</p>
        <p className="text-sm font-mono text-foreground mt-1 break-all">{id}</p>
      </div>

      {/* Consent Details Placeholder */}
      {consentState === "pending" && (
        <>
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-foreground">Request Details</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>A healthcare provider is requesting access to your health records.</p>
              <ul className="list-disc list-inside space-y-1 ml-1">
                <li>Access type: View and download</li>
                <li>Data categories: prescriptions, lab reports, discharge summaries</li>
                <li>Valid until: 30 days from approval</li>
              </ul>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleDeny}
              disabled={isSubmitting}
              className="flex-1 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2"
            >
              <XCircle size={16} />
              Deny
            </button>
            <button
              onClick={handleApprove}
              disabled={isSubmitting}
              className="flex-1 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2"
            >
              <CheckCircle size={16} />
              {isSubmitting ? "Processing..." : "Approve"}
            </button>
          </div>
        </>
      )}

      {/* Approved State */}
      {consentState === "approved" && (
        <div className="text-center py-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mb-4">
            <CheckCircle className="text-success" size={32} />
          </div>
          <h3 className="text-lg font-medium text-foreground">Consent Approved</h3>
          <p className="text-sm text-muted-foreground mt-2">
            You have granted access to your health records. The provider will be notified.
          </p>
          <Link
            to={"/login" as any}
            search={{} as any}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 mt-6"
          >
            Go to Login
          </Link>
        </div>
      )}

      {/* Denied State */}
      {consentState === "denied" && (
        <div className="text-center py-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
            <XCircle className="text-destructive" size={32} />
          </div>
          <h3 className="text-lg font-medium text-foreground">Consent Denied</h3>
          <p className="text-sm text-muted-foreground mt-2">
            You have declined to share your health records with this provider.
          </p>
          <Link
            to={"/login" as any}
            search={{} as any}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 mt-6"
          >
            Go to Login
          </Link>
        </div>
      )}

      {/* Footer */}
      <p className="text-xs text-muted-foreground text-center">
        This consent request is part of the Ayushman Bharat Digital Mission (ABDM) framework. Your
        data is protected under the DPDP Act 2023.
      </p>
    </div>
  );
}
