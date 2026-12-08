import { createLazyFileRoute, Outlet } from "@tanstack/react-router";
import {
  MarketingEyebrow,
  MarketingHeading,
  MarketingText,
} from "@/components/landing/marketing-kit";
import { ProductConsoleMockup } from "@/components/landing/ProductMockups";
import { WebsiteNav } from "@/components/landing/WebsiteNav";

export const Route = createLazyFileRoute("/_auth")({
  component: AuthLayout,
});

/** The website nav over a neutral intro (large screens) beside each page's coss auth card. */
function AuthLayout() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <WebsiteNav />
      <div className="mx-auto grid min-h-svh max-w-7xl items-center gap-10 px-4 pt-24 pb-10 sm:px-6 lg:grid-cols-2 lg:px-8">
        <aside className="hidden flex-col gap-8 lg:flex">
          <div className="flex flex-col gap-4">
            <MarketingEyebrow>Khanect Omni Health</MarketingEyebrow>
            <MarketingHeading level={2}>
              Hospital operations, held in one controlled system.
            </MarketingHeading>
            <MarketingText size="body" tone="muted">
              Sign in to the provider workspace, or create an account connected to your hospital
              tenant.
            </MarketingText>
          </div>
          <ProductConsoleMockup />
        </aside>
        <main className="flex justify-center">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
