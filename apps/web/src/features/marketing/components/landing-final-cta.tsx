import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function LandingFinalCta() {
  return (
    <section
      aria-labelledby="landing-final-cta-heading"
      className="mx-auto w-full max-w-7xl px-6 pb-16 md:pb-20"
    >
      <Card className="justify-between border-emerald-500/15 bg-gradient-to-br from-emerald-500/[0.08] via-background to-background">
        <CardHeader>
          <Badge variant="secondary">Leadership CTA</Badge>
          <CardTitle
            id="landing-final-cta-heading"
            className="text-2xl font-semibold tracking-tight md:text-3xl"
          >
            See the operating layer in action
          </CardTitle>
          <CardDescription className="max-w-3xl">
            Bring leadership visibility, clinical flow, and service execution
            into one hospital operating system.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          <p className="max-w-3xl text-sm leading-6 text-foreground md:text-base">
            The fastest proof is to walk through the real product story: how the
            same system supports leadership, providers, fulfillment, and
            facilities without fragmenting operational control.
          </p>
        </CardContent>
        <div data-slot="card-footer" className="flex flex-wrap items-center gap-3 px-4 pb-4 pt-0 group-data-[size=sm]/card:px-3">
          <Link
            href="#contact-sales"
            className={cn(buttonVariants({ size: "lg" }), "min-h-11")}
          >
            Contact sales
          </Link>
          <Link
            href="#workflows"
            className={cn(
              buttonVariants({ size: "lg", variant: "outline" }),
              "min-h-11",
            )}
          >
            Book a demo
          </Link>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ size: "lg", variant: "ghost" }),
              "min-h-11",
            )}
          >
            Sign in
          </Link>
        </div>
      </Card>
    </section>
  );
}
