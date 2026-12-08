import { Link } from "@tanstack/react-router";
import {
  ArrowRightIcon,
  CheckIcon,
  GlobeIcon,
  HeartPulseIcon,
  LockKeyholeIcon,
} from "lucide-react";
import {
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@khanect/ui";
import {
  MarketingEyebrow,
  MarketingHeading,
  MarketingSection,
  MarketingText,
} from "./marketing-kit";
import { HospitalPhotoCard, ProductConsoleMockup } from "./ProductMockups";
import { WebsiteNav } from "./WebsiteNav";
import { WebsiteFooter } from "./WebsitePages";

const websiteHighlights = [
  {
    label: "Platform",
    title: "Platform",
    href: "/website/platform",
    cta: "See platform coverage",
    kicker: "Operational surfaces in one place.",
    headline: "One layer for daily hospital work.",
    summary: "Admin, provider, facilities, fulfillment, network, and supervised AI support.",
  },
  {
    label: "Solutions",
    title: "Solutions",
    href: "/website/solutions",
    cta: "Review workflows",
    kicker: "Start from flow, beds, claims, inventory, or compliance.",
    headline: "Move work from queue to resolution.",
    summary: "Admissions, bed turnover, TPA follow-up, ward requests, and compliance review.",
  },
  {
    label: "Roles",
    title: "Roles",
    href: "/website/roles",
    cta: "Compare role workflows",
    kicker: "Show each team its next handoff.",
    headline: "Worklists for each hospital role.",
    summary: "Administrators, doctors, facilities, pharmacy, and group operators.",
  },
  {
    label: "Security",
    title: "Security",
    href: "/website/security",
    cta: "Review trust controls",
    kicker: "Data, access, consent, and AI posture.",
    headline: "Trust controls without overclaiming.",
    summary: "DPDP 2023, tenant isolation, audit logs, consents, anonymization, India residency.",
  },
];

const audiencePaths = [
  "Operations leaders",
  "Doctors",
  "Facilities teams",
  "Pharmacy teams",
  "Finance teams",
  "Group operators",
];

const proofTeasers = [
  {
    icon: HeartPulseIcon,
    title: "Daily control",
    text: "Track flow, beds, claims, ward requests, facilities jobs, and occupancy.",
  },
  {
    icon: GlobeIcon,
    title: "India-ready",
    text: "Keep tenancy, India residency, DPDP 2023, and ABDM readiness visible.",
  },
  {
    icon: LockKeyholeIcon,
    title: "Protected workspace",
    text: "Public pages explain Khanect. Hospital work stays guarded.",
  },
];

const roleTeasers = [
  "Administrator / operations lead",
  "Doctor / provider",
  "Facilities manager",
  "Pharmacy / fulfillment team",
  "Group / platform operator",
];

const workflowProof = ["Bed turnover", "Claims pre-auth", "Ward requisitions"];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <WebsiteNav />
      <main className="pt-16">
        <MarketingSection innerClassName="flex flex-col gap-12">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center">
            <MarketingEyebrow>Hospital operations platform</MarketingEyebrow>
            <MarketingHeading level={1}>Run hospital work from one place.</MarketingHeading>
            <MarketingText size="lead" className="max-w-2xl">
              Coordinate bed turnover, claims pre-auth, ward requisitions, and care flow.
            </MarketingText>
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <Button size="lg" render={<Link to="/request-demo" />}>
                Request demo
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
              <Button size="lg" variant="outline" render={<Link to="/website/solutions" />}>
                See workflows
              </Button>
            </div>
            <MarketingText size="small">
              For operations leads, doctors, facilities, pharmacy, and group teams
            </MarketingText>
          </div>
          <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
            <ProductConsoleMockup />
            <HospitalPhotoCard />
          </div>
        </MarketingSection>

        <MarketingSection muted innerClassName="flex flex-col items-center gap-8 text-center">
          <MarketingText size="small">Built for the teams that own daily risk</MarketingText>
          <ul className="grid w-full grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {audiencePaths.map((path) => (
              <li key={path} className="font-bold text-foreground text-xl/normal">
                {path}
              </li>
            ))}
          </ul>
        </MarketingSection>

        <MarketingSection innerClassName="flex flex-col gap-12">
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div className="flex flex-col gap-4">
              <MarketingEyebrow>Choose your review path</MarketingEyebrow>
              <MarketingHeading level={2}>Start with the pressure point.</MarketingHeading>
            </div>
            <MarketingText className="max-w-2xl">
              Review platform coverage, workflows, roles, or trust controls.
            </MarketingText>
          </div>

          {/* coss Tabs sets `data-[orientation=vertical]:flex-row`; stack the list over the panel below lg. */}
          <Tabs
            defaultValue={websiteHighlights[0].title}
            orientation="vertical"
            className="gap-4 data-[orientation=vertical]:flex-col lg:data-[orientation=vertical]:flex-row"
          >
            <TabsList className="w-full shrink-0 lg:w-80">
              {websiteHighlights.map((item) => (
                <TabsTab
                  key={item.title}
                  value={item.title}
                  className="h-auto flex-col items-start gap-1 p-4 text-left whitespace-normal sm:h-auto"
                >
                  <span className="font-bold text-foreground text-lg">{item.title}</span>
                  <span className="font-normal text-muted-foreground text-sm/normal">
                    {item.kicker}
                  </span>
                </TabsTab>
              ))}
            </TabsList>
            {websiteHighlights.map((item) => (
              <TabsPanel key={item.title} value={item.title}>
                <Card className="h-full justify-between">
                  <CardHeader className="gap-4">
                    <CardDescription>{item.label}</CardDescription>
                    <MarketingHeading level={3} as="h3" className="md:text-[2.5rem]">
                      {item.headline}
                    </MarketingHeading>
                    <MarketingText>{item.summary}</MarketingText>
                  </CardHeader>
                  <CardFooter className="flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                    <Button render={<Link to={item.href} />}>
                      {item.cta}
                      <ArrowRightIcon data-icon="inline-end" />
                    </Button>
                    <Button variant="ghost" render={<Link to="/request-demo" />}>
                      Request demo
                    </Button>
                  </CardFooter>
                </Card>
              </TabsPanel>
            ))}
          </Tabs>
        </MarketingSection>

        <MarketingSection muted innerClassName="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="flex flex-col gap-4">
            <MarketingEyebrow>Workflow proof</MarketingEyebrow>
            <MarketingHeading level={2}>Specific hospital work, stated plainly.</MarketingHeading>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3">
            {workflowProof.map((item) => (
              <li key={item}>
                <Card className="h-full">
                  <CardHeader className="gap-8">
                    <CheckIcon className="size-5 text-foreground" />
                    <CardTitle render={<h3 />} className="font-bold text-xl">
                      {item}
                    </CardTitle>
                  </CardHeader>
                </Card>
              </li>
            ))}
          </ul>
        </MarketingSection>

        <MarketingSection innerClassName="grid gap-6 lg:grid-cols-3">
          {proofTeasers.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.title}>
                <CardHeader className="gap-4">
                  <Icon className="mb-4 size-6 text-muted-foreground" />
                  <CardTitle render={<h3 />} className="font-bold text-2xl">
                    {card.title}
                  </CardTitle>
                  <MarketingText>{card.text}</MarketingText>
                </CardHeader>
              </Card>
            );
          })}
        </MarketingSection>

        <MarketingSection className="pt-0 lg:pt-0">
          <Card>
            <CardPanel className="grid gap-10 p-6 md:p-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
              <div className="flex flex-col gap-4">
                <MarketingEyebrow>Built around hospital roles</MarketingEyebrow>
                <MarketingHeading level={2}>
                  Compare the workflows each team needs.
                </MarketingHeading>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {roleTeasers.map((role) => (
                  <Button
                    key={role}
                    variant="outline"
                    className="justify-between"
                    render={<Link to="/website/roles" />}
                  >
                    {role}
                    <ArrowRightIcon data-icon="inline-end" className="text-muted-foreground" />
                  </Button>
                ))}
              </div>
            </CardPanel>
          </Card>
        </MarketingSection>
      </main>
      <WebsiteFooter />
    </div>
  );
}
