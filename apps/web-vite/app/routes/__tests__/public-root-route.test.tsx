import { describe, it, expect } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

function readAppSource(...segments: string[]) {
  return readFileSync(path.resolve(__dirname, "..", "..", ...segments), "utf8");
}

function marketingWordCount(source: string) {
  const nonCopyPattern =
    /^(?:\.|\/|@)|(?:^|\s)(?:px-|py-|pt-|pb-|mt-|mb-|mx-|my-|max-w-|min-h-|text-|bg-|border|rounded|grid|flex|gap-|items-|justify-|tracking-|leading-|font-|size-|w-|h-|sm:|md:|lg:|xl:|hover:|transition|opacity|shadow|overflow|divide-|first:|shrink|z-|top-|inset|fixed|relative|absolute|sr-only|className)/;
  const strings = source.match(/"[^"{}<>]*[A-Za-z][^"{}<>]*"/g) ?? [];
  return strings
    .map((value) => value.slice(1, -1))
    .filter((value) => !nonCopyPattern.test(value))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
}

describe("public root route", () => {
  it("renders a public landing page instead of redirecting away", () => {
    const routeSource = readRouteSource("index.tsx");
    const lazySource = readRouteSource("index.lazy.tsx");

    expect(routeSource).toContain('createFileRoute("/")');
    expect(routeSource).not.toContain("beforeLoad:");
    expect(lazySource).toContain('createLazyFileRoute("/")');
    expect(lazySource).toContain("import { LandingPage }");
    expect(lazySource).toContain("component: LandingPage");
  });

  it("uses the neutral coss website surface without importing app routes", () => {
    const landingSource = readAppSource("components", "landing", "LandingPage.tsx");
    const navSource = readAppSource("components", "landing", "WebsiteNav.tsx");
    const authLayoutSource = readRouteSource("_auth.lazy.tsx");

    expect(landingSource).toContain("Request demo");
    expect(landingSource).toContain("/request-demo");
    expect(landingSource).toContain("ProductConsoleMockup");
    expect(landingSource).not.toContain("ParticleCanvas");
    expect(landingSource).not.toContain("landing-root");

    expect(navSource).toContain("Request demo");
    expect(navSource).toContain("PRODUCT_NAV_GROUPS");
    expect(navSource).not.toContain("_authenticated");

    expect(authLayoutSource).toContain("ProductConsoleMockup");
    expect(authLayoutSource).not.toContain("AuthProductPanel");
    expect(authLayoutSource).not.toContain("_authenticated");
  });

  it("keeps the homepage minimal and links to public detail pages", () => {
    const landingSource = readAppSource("components", "landing", "LandingPage.tsx");

    expect(marketingWordCount(landingSource)).toBeLessThanOrEqual(190);
    expect(landingSource).toContain("websiteHighlights");
    expect(landingSource).toContain("Run hospital work from one place.");
    expect(landingSource).toContain("See workflows");
    expect(landingSource).toContain(
      "For operations leads, doctors, facilities, pharmacy, and group teams",
    );
    expect(landingSource).toContain("bed turnover");
    expect(landingSource).toContain("claims pre-auth");
    expect(landingSource).toContain("ward requisitions");
    expect(landingSource).toContain("/website/platform");
    expect(landingSource).toContain("/website/solutions");
    expect(landingSource).toContain("/website/roles");
    expect(landingSource).toContain("/website/security");
    expect(landingSource).toContain("/request-demo");
    expect(landingSource).not.toContain("Explore platform");
    expect(landingSource).not.toContain(
      "Run hospital operations without losing control between departments",
    );
    expect(landingSource).not.toContain("moduleGroups.map");
    expect(landingSource).not.toContain("roleWorkflows.map");
    expect(landingSource).not.toContain("Apollo");
    expect(landingSource).not.toContain("Fortis");
    expect(landingSource).not.toContain("KIMS");
  });

  it("adds public detail routes for platform, solutions, roles, security, and request demo", () => {
    const routes = [
      ["website.platform.tsx", 'createFileRoute("/website/platform")', "PlatformPage"],
      ["website.solutions.tsx", 'createFileRoute("/website/solutions")', "SolutionsPage"],
      ["website.roles.tsx", 'createFileRoute("/website/roles")', "RolesPage"],
      ["website.security.tsx", 'createFileRoute("/website/security")', "SecurityPage"],
      ["request-demo.tsx", 'createFileRoute("/request-demo")', "RequestDemoPage"],
    ] as const;

    for (const [file, route, component] of routes) {
      const source = readRouteSource(file);
      expect(source).toContain(route);
      expect(source).toContain(component);
      expect(source).not.toContain("_authenticated");
    }
  });

  it("moves healthcare module detail into public platform and solutions pages", () => {
    const pagesSource = readAppSource("components", "landing", "WebsitePages.tsx");

    expect(marketingWordCount(pagesSource)).toBeLessThanOrEqual(570);
    expect(pagesSource).toContain("What Khanect runs");
    expect(pagesSource).toContain("operational surfaces");
    expect(pagesSource).toContain("Patient administration");
    expect(pagesSource).toContain("Appointments and doctor schedule");
    expect(pagesSource).toContain("Bed board and bed turnover");
    expect(pagesSource).toContain("Billing, claims pre-auth, and TPA reconciliation");
    expect(pagesSource).toContain("Facilities jobs, location map, alerts, and history");
    expect(pagesSource).toContain("Ward requisitions, queue, inventory, and fulfillment alerts");
    expect(pagesSource).toContain("Network occupancy, hospitals, users, and settings");
  });

  it("moves role and trust detail into public roles and security pages", () => {
    const pagesSource = readAppSource("components", "landing", "WebsitePages.tsx");

    expect(pagesSource).toContain("Built around hospital roles");
    expect(pagesSource).toContain("Administrator / operations lead");
    expect(pagesSource).toContain("Doctor / provider");
    expect(pagesSource).toContain("Facilities manager");
    expect(pagesSource).toContain("Pharmacy / fulfillment team");
    expect(pagesSource).toContain("Group / platform operator");

    expect(pagesSource).toContain("DPDP 2023");
    expect(pagesSource).toContain("tenant isolation");
    expect(pagesSource).toContain("audit logs");
    expect(pagesSource).toContain("consents");
    expect(pagesSource).toContain("anonymization");
    expect(pagesSource).toContain("India data residency");
    expect(pagesSource).toContain("supervised operational support");
    expect(pagesSource).toContain("Show us your hospital workflow priorities");
    expect(pagesSource).not.toContain("live ABDM");
    expect(pagesSource).not.toContain("deployed ABDM");
    expect(pagesSource).not.toContain("trusted by");
  });

  it("keeps the website on coss tokens: no brand hex palette or bespoke landing classes", () => {
    for (const file of [
      "LandingPage.tsx",
      "WebsiteNav.tsx",
      "WebsitePages.tsx",
      "ProductMockups.tsx",
      "marketing-kit.tsx",
    ]) {
      const source = readAppSource("components", "landing", file);
      expect(source, file).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(source, file).not.toContain("landing-root");
      expect(source, file).not.toContain("website-console-card");
    }
  });
});
