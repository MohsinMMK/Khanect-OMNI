import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const TRUST_CARDS = [
  {
    title: "Multi-tenant control",
    description:
      "Tenant-aware boundaries keep hospital environments isolated without splitting the operating layer.",
    detail:
      "The platform stays usable across facilities, roles, and service lines with shared governance.",
    footer: "Operational separation built in",
  },
  {
    title: "Role-based access",
    description:
      "Leadership, providers, and support teams each see the controls and data they actually need.",
    detail:
      "Access stays aligned to workflow responsibilities instead of exposing the full system to every role.",
    footer: "Least-friction access model",
  },
  {
    title: "Auditability",
    description:
      "Status changes, escalations, and execution proof stay attached to the work instead of living in chat threads.",
    detail:
      "Teams can review who acted, what changed, and when the operating state moved.",
    footer: "Audit-ready activity trail",
  },
  {
    title: "India-hosted posture",
    description:
      "The deployment narrative stays grounded in local operational expectations for hospitals in India.",
    detail:
      "Hosting posture and operating controls can be framed for healthcare buyers who need local confidence.",
    footer: "Built for local buyer confidence",
  },
  {
    title: "ABDM-aware direction",
    description:
      "The product story leaves room for ABDM-aligned workflows without overselling unsupported claims.",
    detail:
      "It signals awareness of the ecosystem while keeping the trust message accurate and implementation-led.",
    footer: "Standards-aware positioning",
  },
] as const;

export function LandingPlatformTrust() {
  return (
    <section
      id="security"
      aria-labelledby="landing-trust-heading"
      className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 pb-12 md:pb-16"
    >
      <div className="flex max-w-3xl flex-col gap-4">
        <Badge
          variant="outline"
          className="border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300"
        >
          Platform trust
        </Badge>
        <div className="flex flex-col gap-3">
          <h2
            id="landing-trust-heading"
            className="text-2xl font-semibold tracking-tight md:text-3xl"
          >
            Platform trust
          </h2>
          <p className="text-sm text-muted-foreground md:text-base">
            The interface proves operational maturity, but the buying decision
            still depends on what sits underneath it.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {TRUST_CARDS.map((trustCard) => (
          <Card key={trustCard.title} size="sm" className="h-full justify-between">
            <CardHeader>
              <CardTitle>{trustCard.title}</CardTitle>
              <CardDescription>{trustCard.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm leading-6 text-foreground">
                {trustCard.detail}
              </p>
            </CardContent>
            <CardFooter className="text-xs text-muted-foreground">
              {trustCard.footer}
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}
