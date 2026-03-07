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
    <main className="relative min-h-screen overflow-x-clip bg-background text-foreground">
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
