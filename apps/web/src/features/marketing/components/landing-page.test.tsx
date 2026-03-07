import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LandingPage } from "./landing-page";

describe("LandingPage", () => {
  it("renders the buyer-led CTA hierarchy and core sections", () => {
    render(<LandingPage />);

    const primaryNavigation = screen.getByRole("navigation", {
      name: /primary/i,
    });
    const brandLink = screen.getByRole("link", { name: /khanect omni health/i });
    const platformLink = screen.getByRole("link", { name: /platform/i });
    const workflowsLink = screen.getByRole("link", { name: /workflows/i });
    const securityLink = screen.getByRole("link", { name: /security/i });
    const contactSalesLinks = screen.getAllByRole("link", {
      name: /contact sales/i,
    });
    const heroRegion = screen.getByRole("region", {
      name: /operate a modern hospital with less friction/i,
    });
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
    expect(within(heroRegion).getByText(/role-based workflows/i)).toBeInTheDocument();
    expect(within(heroRegion).getByText(/auditability/i)).toBeInTheDocument();
    expect(within(heroRegion).getByText(/india-hosted posture/i)).toBeInTheDocument();
    expect(within(heroRegion).getByText(/leadership visibility/i)).toBeInTheDocument();
    expect(within(heroRegion).getByText(/provider workflow/i)).toBeInTheDocument();
    expect(within(heroRegion).getByText(/fulfillment coordination/i)).toBeInTheDocument();
    expect(within(heroRegion).getByText(/facilities execution/i)).toBeInTheDocument();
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
      within(operatingThesisRegion).getByText(/clearer visibility/i),
    ).toBeInTheDocument();
    expect(
      within(operatingThesisRegion).getByText(/faster care operations/i),
    ).toBeInTheDocument();
    expect(
      within(operatingThesisRegion).getByText(/lower coordination drag/i),
    ).toBeInTheDocument();
    expect(
      within(leadershipSection).getByRole("heading", {
        level: 2,
        name: /leadership visibility/i,
      }),
    ).toBeInTheDocument();
    expect(
      within(clinicalSection).getByRole("heading", {
        level: 2,
        name: /clinical workflow/i,
      }),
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
    expect(within(trustSection).getByText(/multi-tenant control/i)).toBeInTheDocument();
    expect(within(trustSection).getByText(/abdm-aware direction/i)).toBeInTheDocument();
    expect(within(roleStripSection).getByText(/^leadership$/i)).toBeInTheDocument();
    expect(within(roleStripSection).getByText(/^providers$/i)).toBeInTheDocument();
    expect(within(roleStripSection).getByText(/^ops teams$/i)).toBeInTheDocument();
    expect(within(roleStripSection).getByText(/^staff$/i)).toBeInTheDocument();
    expect(
      within(finalCtaSection).getByRole("link", { name: /contact sales/i }),
    ).toBeInTheDocument();
  });
});
