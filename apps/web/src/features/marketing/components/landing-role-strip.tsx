import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const ROLE_STRIP_CARDS = [
  {
    title: "Leadership",
    description: "Capacity, queue pressure, and escalations in one operating view.",
    footer: "Command visibility",
  },
  {
    title: "Providers",
    description: "Patient context, schedule changes, and next actions in one flow.",
    footer: "Care flow",
  },
  {
    title: "Ops teams",
    description: "Diagnostics, pharmacy, and service work visible before delays cascade.",
    footer: "Queue coordination",
  },
  {
    title: "Staff",
    description: "Facilities and support teams close work with evidence, not guesswork.",
    footer: "Execution proof",
  },
] as const;

export function LandingRoleStrip() {
  return (
    <section
      aria-labelledby="landing-role-strip-heading"
      className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-6 pb-12 md:pb-16"
    >
      <div className="flex flex-col gap-3">
        <Badge variant="outline">Cross-role fit</Badge>
        <h2
          id="landing-role-strip-heading"
          className="text-2xl font-semibold tracking-tight md:text-3xl"
        >
          Built for every hospital role
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {ROLE_STRIP_CARDS.map((roleCard) => (
          <Card key={roleCard.title} size="sm" className="h-full justify-between">
            <CardHeader>
              <CardTitle>{roleCard.title}</CardTitle>
              <CardDescription>{roleCard.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm leading-6 text-muted-foreground">
                One operating layer, translated into the right context for each
                role.
              </p>
            </CardContent>
            <CardFooter className="text-xs text-muted-foreground">
              {roleCard.footer}
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}
