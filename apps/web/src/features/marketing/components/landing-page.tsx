import { LandingHeader } from "./landing-header";
import { LandingClinicalSlice } from "./landing-clinical-slice";
import { LandingFinalCta } from "./landing-final-cta";
import { LandingHero } from "./landing-hero";
import { LandingLeadershipSlice } from "./landing-leadership-slice";
import { LandingOperatingThesis } from "./landing-operating-thesis";
import { LandingOperationsSlice } from "./landing-operations-slice";
import { LandingPlatformTrust } from "./landing-platform-trust";
import { LandingRoleStrip } from "./landing-role-strip";

export function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-80 bg-gradient-to-br from-muted/60 via-background to-background md:h-96"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-24 h-px bg-gradient-to-r from-transparent via-border/70 to-transparent"
      />

      <div className="relative">
        <LandingHeader />
        <LandingHero />
        <LandingOperatingThesis />
        <LandingLeadershipSlice />
        <LandingClinicalSlice />
        <LandingOperationsSlice />
        <LandingPlatformTrust />
        <LandingRoleStrip />
        <LandingFinalCta />
      </div>
    </main>
  );
}
