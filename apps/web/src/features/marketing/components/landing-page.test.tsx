import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LandingPage } from "./landing-page";

describe("LandingPage", () => {
  it("renders the buyer-led CTA hierarchy and core sections", () => {
    render(<LandingPage />);

    const primaryNavigation = screen.getByRole("navigation", {
      name: /primary/i,
    });
    const mainRegion = screen.getByRole("main");
    const brandLink = screen.getByRole("link", { name: /khanect omni health/i });
    const landingHeader = brandLink.closest("header");
    const platformLink = screen.getByRole("link", { name: /platform/i });
    const workflowsLink = screen.getByRole("link", { name: /workflows/i });
    const securityLink = screen.getByRole("link", { name: /security/i });
    const contactSalesLinks = screen.getAllByRole("link", {
      name: /contact sales/i,
    });
    const heroRegion = screen.getByRole("region", {
      name: /operate a modern hospital with less friction/i,
    });
    const heroIntro = heroRegion.querySelector(".max-w-3xl");
    const heroProductSurface = heroRegion.querySelector(".max-w-5xl");
    const bookDemoLink = within(heroRegion).getByRole("link", {
      name: /book a demo/i,
    });
    const signInLink = within(primaryNavigation).getByRole("link", {
      name: /sign in/i,
    });
    const operatingThesisRegion = screen.getByRole("region", {
      name: /why this platform exists/i,
    });
    const leadershipSection = screen.getByRole("region", {
      name: /leadership visibility/i,
    });
    const clinicalSection = screen.getByRole("region", {
      name: /clinical workflow/i,
    });
    const operationsSection = screen.getByRole("region", {
      name: /fulfillment and facilities/i,
    });
    const trustSection = screen.getByRole("region", {
      name: /platform trust/i,
    });
    const roleStripSection = screen.getByRole("region", {
      name: /built for every hospital role/i,
    });
    const finalCtaSection = screen.getByRole("region", {
      name: /see the operating layer in action/i,
    });
    const finalCtaBookDemoLink = within(finalCtaSection).getByRole("link", {
      name: /book a demo/i,
    });
    const finalCtaSignInLink = within(finalCtaSection).getByRole("link", {
      name: /sign in/i,
    });

    expect(primaryNavigation).toBeInTheDocument();
    expect(mainRegion).toHaveClass("overflow-x-clip");
    expect(
      mainRegion.querySelector('[class*="from-emerald-500/"][class*="md:h-96"]'),
    ).not.toBeInTheDocument();
    expect(
      mainRegion.querySelector('[class*="top-24"][class*="h-px"][class*="via-border/70"]'),
    ).not.toBeInTheDocument();
    expect(landingHeader).toHaveClass("sticky");
    expect(landingHeader).toHaveClass("top-0");
    expect(landingHeader).toHaveClass("z-50");
    expect(primaryNavigation).toHaveClass("flex-wrap");
    expect(primaryNavigation.parentElement).toHaveClass("flex-col");
    expect(platformLink).toHaveAttribute("href", "#platform");
    expect(workflowsLink).toHaveAttribute("href", "#workflows");
    expect(securityLink).toHaveAttribute("href", "#security");
    expect(brandLink).toHaveClass("min-h-11");
    expect(platformLink).toHaveClass("min-h-11");
    expect(workflowsLink).toHaveClass("min-h-11");
    expect(securityLink).toHaveClass("min-h-11");
    expect(contactSalesLinks).toHaveLength(3);
    contactSalesLinks.forEach((contactSalesLink) => {
      expect(contactSalesLink).toHaveAttribute("href", "#contact-sales");
      expect(contactSalesLink).toHaveClass("min-h-11");
    });
    expect(bookDemoLink).toHaveAttribute("href", "#workflows");
    expect(bookDemoLink).toHaveClass("min-h-11");
    expect(finalCtaBookDemoLink).toHaveAttribute("href", "#workflows");
    expect(finalCtaBookDemoLink).toHaveClass("min-h-11");
    expect(signInLink).toHaveAttribute("href", "/login");
    expect(signInLink).toHaveClass("min-h-11");
    expect(finalCtaSignInLink).toHaveAttribute("href", "/login");
    expect(finalCtaSignInLink).toHaveClass("min-h-11");
    expect(document.getElementById("platform")).toBeInTheDocument();
    expect(document.getElementById("workflows")).toBeInTheDocument();
    expect(document.getElementById("security")).toBeInTheDocument();
    expect(document.getElementById("contact-sales")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /contact sales/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /book a demo/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /operate a modern hospital with less friction/i,
      }),
    ).toBeInTheDocument();
    expect(heroRegion).toHaveClass("flex-col");
    expect(heroRegion).toHaveClass("relative");
    expect(heroRegion).toHaveClass("overflow-hidden");
    expect(heroRegion).toHaveClass("pt-6");
    expect(heroRegion).toHaveClass("md:pt-8");
    expect(heroRegion).toHaveClass("pb-12");
    expect(heroRegion).toHaveClass("md:pb-16");
    expect(
      heroRegion.querySelector('[class*="from-emerald-500/"][class*="to-transparent"]'),
    ).toBeInTheDocument();
    expect(heroIntro).toHaveClass("mx-auto");
    expect(heroIntro).toHaveClass("max-w-3xl");
    expect(heroIntro).toHaveClass("items-center");
    expect(heroIntro).toHaveClass("text-center");
    expect(heroProductSurface).toHaveClass("mx-auto");
    expect(heroProductSurface).toHaveClass("max-w-5xl");
    expect(within(heroRegion).getByText(/one platform for visibility, clinical flow/i)).toHaveClass(
      "mx-auto",
    );
    expect(document.getElementById("contact-sales")).toHaveClass("justify-center");
    expect(heroRegion.querySelectorAll('[data-slot="card"]')).toHaveLength(1);
    expect(heroRegion.querySelector('[data-slot="card"]')).toHaveClass(
      "border-emerald-500/15",
    );
    expect(within(heroRegion).getByText(/role-based workflows/i)).toBeInTheDocument();
    expect(within(heroRegion).getByText(/auditability/i)).toBeInTheDocument();
    expect(within(heroRegion).getByText(/india-hosted posture/i)).toBeInTheDocument();
    expect(
      within(heroRegion).getByText(/^hospital operating system$/i),
    ).toHaveClass("bg-emerald-500/10");
    expect(
      within(heroRegion).getByText(/^hospital operating system$/i),
    ).toHaveClass("border-emerald-500/20");
    expect(
      within(heroRegion).getByText(/^hospital operating system$/i),
    ).toHaveClass("text-emerald-700");
    expect(
      within(heroRegion).getByRole("heading", {
        level: 3,
        name: /hospital command view/i,
      }),
    ).toBeInTheDocument();
    expect(within(heroRegion).getByText(/live hospital state/i)).toHaveClass(
      "bg-emerald-500/10",
    );
    expect(within(heroRegion).getByText(/live hospital state/i)).toHaveClass(
      "border-emerald-500/20",
    );
    expect(within(heroRegion).getByText(/live hospital state/i)).toHaveClass(
      "text-emerald-700",
    );
    expect(within(heroRegion).queryByText(/bed occupancy/i)).not.toBeInTheDocument();
    expect(within(heroRegion).queryByText(/queue watch/i)).not.toBeInTheDocument();
    expect(within(heroRegion).queryByText(/escalations/i)).not.toBeInTheDocument();
    expect(within(heroRegion).getByText(/^labs ready$/i)).toHaveClass(
      "bg-emerald-500/10",
    );
    expect(within(heroRegion).getByText(/^labs ready$/i)).toHaveClass(
      "border-emerald-500/20",
    );
    expect(within(heroRegion).getByText(/^labs ready$/i)).toHaveClass(
      "text-emerald-700",
    );
    expect(within(heroRegion).getByText(/leadership visibility/i)).toBeInTheDocument();
    expect(within(heroRegion).getByText(/provider workflow/i)).toBeInTheDocument();
    expect(within(heroRegion).getByText(/fulfillment coordination/i)).toBeInTheDocument();
    expect(within(heroRegion).getByText(/facilities execution/i)).toBeInTheDocument();
    expect(
      within(heroRegion).getByText(/recent operational activity/i),
    ).toBeInTheDocument();
    expect(
      within(heroRegion).queryByText(/role-aware preview/i),
    ).not.toBeInTheDocument();
    expect(
      within(operatingThesisRegion).getByRole("heading", {
        level: 2,
        name: /why this platform exists/i,
      }),
    ).toBeInTheDocument();
    expect(
      within(operatingThesisRegion).getByText(
        /one platform for visibility, clinical flow/i,
      ),
    ).toBeInTheDocument();
    expect(
      within(operatingThesisRegion).getByText(
        /leadership sees pressure points before slowdowns cascade/i,
      ),
    ).toBeInTheDocument();
    expect(
      within(operatingThesisRegion).getByText(
        /teams move from alert to action without switching systems/i,
      ),
    ).toBeInTheDocument();
    expect(
      within(operatingThesisRegion).getByText(
        /diagnostics, pharmacy, and support teams work from one live state/i,
      ),
    ).toBeInTheDocument();
    expect(
      within(operatingThesisRegion).getByText(/clearer visibility/i),
    ).toBeInTheDocument();
    expect(
      within(operatingThesisRegion).getByText(/faster care operations/i),
    ).toBeInTheDocument();
    expect(
      within(operatingThesisRegion).getByText(/lower coordination drag/i),
    ).toBeInTheDocument();
    expect(operatingThesisRegion.querySelectorAll('[data-slot="card"]')).toHaveLength(1);
    expect(
      within(operatingThesisRegion).queryByText(/shared signal/i, {
        selector: '[data-slot="card-footer"]',
      }),
    ).not.toBeInTheDocument();
    expect(
      within(operatingThesisRegion).queryByText(/speed gain/i, {
        selector: '[data-slot="card-footer"]',
      }),
    ).not.toBeInTheDocument();
    expect(
      within(operatingThesisRegion).queryByText(/operational effect/i, {
        selector: '[data-slot="card-footer"]',
      }),
    ).not.toBeInTheDocument();
    expect(
      within(operatingThesisRegion).getByText(/shared signal/i),
    ).toBeInTheDocument();
    expect(
      within(operatingThesisRegion).getByText(/speed gain/i),
    ).toBeInTheDocument();
    expect(
      within(operatingThesisRegion).getByText(/operational effect/i),
    ).toBeInTheDocument();
    expect(operatingThesisRegion).toHaveClass("lg:grid-cols-[minmax(0,0.35fr)_minmax(0,0.65fr)]");
    expect(operatingThesisRegion.firstElementChild).toHaveClass("max-w-sm");
    expect(operatingThesisRegion.firstElementChild).toHaveClass("gap-5");
    expect(operatingThesisRegion.firstElementChild).toHaveClass("lg:py-3");
    operatingThesisRegion
      .querySelectorAll('[data-slot="card-content"] > div')
      .forEach((operatingOutcomeRow) => {
        expect(operatingOutcomeRow).toHaveClass("py-4");
      });
    expect(
      operatingThesisRegion.querySelector('[class*="md:grid-cols-[minmax(0,1fr)_auto]"]'),
    ).not.toBeInTheDocument();
    expect(
      operatingThesisRegion.querySelectorAll('[class*="md:text-right"]'),
    ).toHaveLength(0);
    const leadershipHeading = within(leadershipSection).getByRole("heading", {
      level: 2,
      name: /leadership visibility/i,
    });

    expect(leadershipHeading).toBeInTheDocument();
    expect(leadershipSection).toHaveClass(
      "lg:grid-cols-[minmax(0,0.65fr)_minmax(0,0.35fr)]",
    );
    expect(leadershipSection.firstElementChild).toHaveClass("lg:order-2");
    expect(leadershipSection.firstElementChild).toHaveClass("max-w-sm");
    expect(leadershipSection.firstElementChild).toHaveClass("gap-5");
    expect(leadershipSection.firstElementChild).toHaveClass("lg:py-3");
    expect(leadershipSection.lastElementChild).toHaveClass("lg:order-1");
    expect(
      leadershipSection.querySelector('[data-slot="card"]'),
    ).toHaveClass("justify-between");
    expect(
      leadershipSection.querySelector('[data-slot="card-content"]'),
    ).toHaveClass("flex-1");
    expect(
      within(clinicalSection).getByRole("heading", {
        level: 2,
        name: /clinical workflow/i,
      }),
    ).toBeInTheDocument();
    expect(
      within(clinicalSection).getByText(/^provider flow$/i, {
        selector: '[data-slot="badge"]',
      }),
    ).toHaveClass("border-transparent");
    expect(clinicalSection).toHaveClass(
      "lg:grid-cols-[minmax(0,0.35fr)_minmax(0,0.65fr)]",
    );
    expect(clinicalSection).toHaveClass("lg:items-stretch");
    expect(clinicalSection).not.toHaveClass("lg:items-start");
    expect(clinicalSection.firstElementChild).toHaveClass("max-w-sm");
    expect(clinicalSection.firstElementChild).toHaveClass("h-full");
    expect(clinicalSection.firstElementChild).toHaveClass("gap-5");
    expect(clinicalSection.firstElementChild).toHaveClass("lg:py-3");
    expect(
      clinicalSection.querySelector('[data-slot="card"]'),
    ).toHaveClass("h-full");
    expect(
      clinicalSection.querySelector('[data-slot="card"]'),
    ).toHaveClass("justify-between");
    expect(
      clinicalSection.querySelector('[data-slot="card-content"]'),
    ).toHaveClass("flex-1");
    expect(clinicalSection.querySelectorAll('[data-slot="card"]')).toHaveLength(1);
    expect(
      within(clinicalSection).getByText(/provider starts with context first/i),
    ).toBeInTheDocument();
    expect(
      within(clinicalSection).getByText(/orders, documentation, and next actions stay aligned/i),
    ).toBeInTheDocument();
    expect(
      within(clinicalSection).getByText(/history, labs, and follow-up risk/i),
    ).toBeInTheDocument();
    expect(
      within(operationsSection).getByRole("heading", {
        level: 2,
        name: /fulfillment and facilities/i,
      }),
    ).toBeInTheDocument();
    expect(operationsSection).not.toHaveClass("lg:grid-cols-[minmax(0,0.65fr)_minmax(0,0.35fr)]");
    expect(operationsSection).toHaveClass("flex");
    expect(operationsSection).toHaveClass("flex-col");
    expect(operationsSection.firstElementChild).toHaveClass("mx-auto");
    expect(operationsSection.firstElementChild).toHaveClass("items-center");
    expect(operationsSection.firstElementChild).toHaveClass("text-center");
    expect(operationsSection.firstElementChild).toHaveClass("max-w-3xl");
    expect(operationsSection.firstElementChild).toHaveClass("gap-5");
    const operationsCardGrid = operationsSection.lastElementChild;
    const facilitiesExecutionCard = within(operationsSection).getByText(
      /^facilities execution$/i,
      {
        selector: '[data-slot="badge"]',
      },
    ).closest('[data-slot="card"]');

    expect(operationsCardGrid).not.toBeNull();
    expect(operationsCardGrid).toHaveClass("lg:grid-cols-2");
    expect(operationsCardGrid?.firstElementChild).toHaveClass("h-full");
    expect(operationsCardGrid?.lastElementChild).toHaveClass("h-full");
    expect(facilitiesExecutionCard).toHaveClass("justify-between");
    expect(
      facilitiesExecutionCard?.querySelector('[data-slot="card-content"]'),
    ).toHaveClass("flex-1");
    expect(
      within(operationsSection)
        .getByRole("heading", {
          level: 2,
          name: /fulfillment and facilities/i,
        })
        .compareDocumentPosition(
          within(operationsSection).getByText(/^service queue$/i),
        ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      within(operationsSection).getByText(
        /ward sanitation ticket closed with photo proof/i,
      ),
    ).toBeInTheDocument();
    expect(
      within(trustSection).getByText(/^platform trust$/i, {
        selector: '[data-slot="badge"]',
      }),
    ).toHaveClass(
      "bg-emerald-500/10",
    );
    expect(
      within(trustSection).getByText(/^platform trust$/i, {
        selector: '[data-slot="badge"]',
      }),
    ).toHaveClass(
      "border-emerald-500/20",
    );
    expect(
      within(trustSection).getByText(/^platform trust$/i, {
        selector: '[data-slot="badge"]',
      }),
    ).toHaveClass(
      "text-emerald-700",
    );
    expect(trustSection).toHaveClass("flex");
    expect(trustSection).toHaveClass("flex-col");
    expect(trustSection.querySelectorAll('[data-slot="card"]')).toHaveLength(5);
    trustSection.querySelectorAll('[data-slot="card"]').forEach((trustCard) => {
      expect(trustCard).toHaveClass("justify-between");
      expect(trustCard.querySelector('[data-slot="card-content"]')).toHaveClass("flex-1");
    });
    expect(within(trustSection).getByText(/multi-tenant control/i)).toBeInTheDocument();
    expect(within(trustSection).getByText(/abdm-aware direction/i)).toBeInTheDocument();
    expect(roleStripSection).toHaveClass("flex");
    expect(roleStripSection).toHaveClass("flex-col");
    expect(roleStripSection.querySelectorAll('[data-slot="card"]')).toHaveLength(4);
    roleStripSection.querySelectorAll('[data-slot="card"]').forEach((roleCard) => {
      expect(roleCard).toHaveClass("justify-between");
      expect(roleCard.querySelector('[data-slot="card-content"]')).toHaveClass("flex-1");
    });
    expect(within(roleStripSection).getByText(/^leadership$/i)).toBeInTheDocument();
    expect(within(roleStripSection).getByText(/^providers$/i)).toBeInTheDocument();
    expect(within(roleStripSection).getByText(/^ops teams$/i)).toBeInTheDocument();
    expect(within(roleStripSection).getByText(/^staff$/i)).toBeInTheDocument();
    expect(finalCtaSection.querySelectorAll('[data-slot="card"]')).toHaveLength(1);
    expect(finalCtaSection.querySelector('[data-slot="card"]')).toHaveClass(
      "border-emerald-500/15",
    );
    expect(finalCtaSection.querySelector('[data-slot="card"]')).toHaveClass(
      "from-emerald-500/[0.08]",
    );
    expect(finalCtaSection.querySelector('[data-slot="card"]')).toHaveClass(
      "justify-between",
    );
    expect(
      finalCtaSection.querySelector('[data-slot="card-content"]'),
    ).toHaveClass("flex-1");
    expect(
      within(finalCtaSection).getByRole("link", { name: /contact sales/i }),
    ).toBeInTheDocument();
  });
});
