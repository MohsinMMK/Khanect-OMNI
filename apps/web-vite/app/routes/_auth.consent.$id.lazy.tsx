import { useParams, createLazyFileRoute, Link } from "@tanstack/react-router";
import { CircleCheckIcon, CircleXIcon, ShieldCheckIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@khanect/ui";
import { AuthCard } from "../components/auth/AuthCard";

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
    <AuthCard
      title="ABDM Consent Request"
      description="Review and manage your health data consent"
      footer="This consent request is part of the Ayushman Bharat Digital Mission (ABDM) framework. Your data is protected under the DPDP Act 2023."
    >
      <div className="flex flex-col gap-4">
        <Alert>
          <ShieldCheckIcon />
          <AlertTitle>Consent ID</AlertTitle>
          <AlertDescription className="break-all font-mono">{id}</AlertDescription>
        </Alert>

        {consentState === "pending" && (
          <>
            <div className="flex flex-col gap-3">
              <h2 className="font-medium text-foreground text-sm">Request Details</h2>
              <div className="flex flex-col gap-2 text-muted-foreground text-sm">
                <p className="text-muted-foreground">
                  A healthcare provider is requesting access to your health records.
                </p>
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
          <ConsentOutcome
            icon={<CircleCheckIcon />}
            title="Consent Approved"
            description="You have granted access to your health records. The provider will be notified."
          />
        )}

        {consentState === "denied" && (
          <ConsentOutcome
            icon={<CircleXIcon className="text-destructive" />}
            title="Consent Denied"
            description="You have declined to share your health records with this provider."
          />
        )}
      </div>
    </AuthCard>
  );
}

function ConsentOutcome({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Empty className="px-0 py-4 md:py-4">
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle role="heading" aria-level={2}>
          {title}
        </EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button render={<Link to="/login" />}>Go to Login</Button>
      </EmptyContent>
    </Empty>
  );
}
