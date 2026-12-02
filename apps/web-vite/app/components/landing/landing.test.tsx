import type { ReactNode } from "react";
import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("@tanstack/react-router", () => ({
  // Clicks stay in the test document: no navigation in jsdom.
  Link: ({
    to,
    children,
    onClick,
    ...rest
  }: {
    to: string;
    children?: ReactNode;
    onClick?: (e: React.MouseEvent) => void;
  }) => (
    <a
      href={to}
      {...rest}
      onClick={(e) => {
        e.preventDefault();
        onClick?.(e);
      }}
    >
      {children}
    </a>
  ),
}));

import { LandingPage } from "./LandingPage";
import {
  MarketingEyebrow,
  MarketingHeading,
  MarketingSection,
  MarketingText,
} from "./marketing-kit";
import { RequestDemoPage } from "./WebsitePages";
import { PRODUCT_NAV_GROUPS, WebsiteNav } from "./WebsiteNav";

function classesOf(html: string, tag: string): string[] {
  const open = html.match(new RegExp(`<${tag}[^>]*>`))?.[0] ?? "";
  return (open.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/);
}

describe("marketing kit (Cal Sans typography guide)", () => {
  it.each([
    [1, "h1", ["text-[2.5rem]", "md:text-[4rem]"]],
    [2, "h2", ["text-[2rem]", "md:text-[2.5rem]"]],
    [3, "h3", ["text-2xl"]],
  ] as const)("level %i renders an %s, bold, at the guide sizes", (level, tag, sizes) => {
    const html = renderToStaticMarkup(<MarketingHeading level={level}>Heading</MarketingHeading>);
    // leading-tight must survive tailwind-merge (it drops a line height placed before a font size).
    expect(classesOf(html, tag)).toEqual(
      expect.arrayContaining(["font-bold", "text-foreground", "leading-tight", ...sizes]),
    );
  });

  it("can render a heading size on another tag", () => {
    const html = renderToStaticMarkup(
      <MarketingHeading level={3} as="p">
        Footer line
      </MarketingHeading>,
    );
    expect(html.startsWith("<p")).toBe(true);
    expect(classesOf(html, "p")).toContain("text-2xl");
  });

  it.each([
    ["lead", "text-xl/normal"],
    ["body", "text-base/normal"],
    ["small", "text-sm/normal"],
  ] as const)("text size %s is %s (150%% line height)", (size, cls) => {
    const html = renderToStaticMarkup(<MarketingText size={size}>Body</MarketingText>);
    expect(classesOf(html, "p")).toEqual(expect.arrayContaining([cls, "text-muted-foreground"]));
  });

  it("text can use the foreground tone", () => {
    const html = renderToStaticMarkup(<MarketingText tone="default">Body</MarketingText>);
    expect(classesOf(html, "p")).toContain("text-foreground");
  });

  it("never sets letter-spacing or uppercase eyebrows", () => {
    const html = renderToStaticMarkup(
      <MarketingSection muted>
        <MarketingEyebrow>Eyebrow</MarketingEyebrow>
        <MarketingHeading level={1}>Title</MarketingHeading>
        <MarketingText size="lead">Lead</MarketingText>
      </MarketingSection>,
    );
    expect(html).not.toMatch(/tracking-|uppercase/);
    expect(classesOf(html, "section")).toContain("bg-muted");
  });
});

describe("WebsiteNav", () => {
  it("links the logo home and the actions to sign-in and request demo", () => {
    render(<WebsiteNav />);
    expect(screen.getByRole("link", { name: "Khanect home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: /Request demo/ })).toHaveAttribute(
      "href",
      "/request-demo",
    );
  });

  it("shows one menu trigger per product group on desktop", () => {
    render(<WebsiteNav />);
    const nav = screen.getByRole("navigation", { name: "Website navigation" });
    for (const group of PRODUCT_NAV_GROUPS) {
      expect(within(nav).getByRole("button", { name: group.label })).toBeInTheDocument();
    }
  });

  it("opens a group menu of links to the group page", async () => {
    const user = userEvent.setup();
    render(<WebsiteNav />);
    await user.click(screen.getByRole("button", { name: "Security" }));
    const item = await screen.findByRole("menuitem", { name: "DPDP 2023" });
    expect(item).toHaveAttribute("href", "/website/security");
  });

  it("opens a mobile drawer listing every group page and the actions", async () => {
    const user = userEvent.setup();
    render(<WebsiteNav />);
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const drawerNav = await screen.findByRole("navigation", { name: "Mobile website navigation" });
    for (const group of PRODUCT_NAV_GROUPS) {
      expect(within(drawerNav).getByRole("link", { name: group.label })).toHaveAttribute(
        "href",
        group.href,
      );
    }
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
    expect(within(dialog).getByRole("link", { name: /Request demo/ })).toHaveAttribute(
      "href",
      "/request-demo",
    );

    await user.click(within(drawerNav).getByRole("link", { name: "Roles" }));
    await vi.waitFor(() =>
      expect(screen.queryByRole("navigation", { name: "Mobile website navigation" })).toBeNull(),
    );
  });
});

describe("LandingPage", () => {
  it("renders the hero as the page heading", () => {
    render(<LandingPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Run hospital work from one place." }),
    ).toBeInTheDocument();
  });

  it("switches the review path with coss Tabs", async () => {
    const user = userEvent.setup();
    render(<LandingPage />);
    expect(
      screen.getByRole("heading", { name: "One layer for daily hospital work." }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Solutions/ }));

    expect(
      screen.getByRole("heading", { name: "Move work from queue to resolution." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Review workflows/ })).toHaveAttribute(
      "href",
      "/website/solutions",
    );
  });
});

describe("RequestDemoPage", () => {
  it("labels every field of the demo form", () => {
    render(<RequestDemoPage />);
    for (const label of ["Name", "Work email", "Hospital or group", "Role"]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
    expect(screen.getByLabelText("Work email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Which workflow should we cover first?").tagName).toBe("TEXTAREA");
  });

  it("does not submit (no endpoint takes demo requests yet)", () => {
    render(<RequestDemoPage />);
    const buttons = screen.getAllByRole("button", { name: /Request demo/ });
    const formButton = buttons.find((button) => button.closest("form"));
    expect(formButton).toHaveAttribute("type", "button");
  });
});
