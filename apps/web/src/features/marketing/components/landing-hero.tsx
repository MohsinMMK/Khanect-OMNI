import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

import { LandingProductMosaic } from "./landing-product-mosaic";

const HERO_TRUST_CUES = [
  "Role-based workflows",
  "Auditability",
  "India-hosted posture",
] as const;

export function LandingHero() {
  return (
    <section
      id="platform"
      aria-labelledby="landing-hero-heading"
      className="relative mx-auto flex w-full max-w-7xl flex-col gap-8 overflow-hidden px-6 pt-6 pb-12 md:gap-10 md:pt-8 md:pb-16"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 inset-y-0 -z-10 bg-gradient-to-b from-emerald-500/[0.08] via-muted/20 via-45% to-transparent"
      />

      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        <Badge
          variant="outline"
          className="border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300"
        >
          Hospital operating system
        </Badge>

        <div className="flex flex-col gap-4">
          <h1
            id="landing-hero-heading"
            className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight md:text-5xl"
          >
            Operate a modern hospital with less friction.
          </h1>
          <p className="mx-auto max-w-2xl text-base text-muted-foreground md:text-lg">
            One platform for visibility, clinical flow, service coordination, and
            operational control.
          </p>
        </div>

        <div
          id="contact-sales"
          className="flex flex-wrap items-center justify-center gap-3"
        >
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
        </div>

        <div className="flex flex-wrap justify-center gap-2.5">
          {HERO_TRUST_CUES.map((heroTrustCue) => (
            <Badge key={heroTrustCue} variant="outline">
              {heroTrustCue}
            </Badge>
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl">
        <LandingProductMosaic />
      </div>
    </section>
  );
}
