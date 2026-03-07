import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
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
      className="mx-auto grid w-full max-w-7xl gap-8 px-6 py-12 md:gap-10 md:py-16 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] xl:items-center xl:gap-12"
    >
      <div className="flex flex-col gap-6 xl:py-6">
        <Badge variant="secondary">Hospital operating system</Badge>

        <div className="flex flex-col gap-4">
          <h1
            id="landing-hero-heading"
            className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight md:text-5xl"
          >
            Operate a modern hospital with less friction.
          </h1>
          <p className="max-w-2xl text-base text-muted-foreground md:text-lg">
            One platform for visibility, clinical flow, service coordination, and
            operational control.
          </p>
        </div>

        <div id="contact-sales" className="flex flex-wrap items-center gap-3">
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

        <div className="flex flex-wrap gap-2.5">
          {HERO_TRUST_CUES.map((heroTrustCue) => (
            <Badge key={heroTrustCue} variant="outline">
              {heroTrustCue}
            </Badge>
          ))}
        </div>
      </div>

      <div className="xl:pl-4">
        <LandingProductMosaic />
      </div>
    </section>
  );
}
