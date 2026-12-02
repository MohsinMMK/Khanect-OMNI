import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRightIcon,
  BedIcon,
  ChartColumnIcon,
  CheckIcon,
  ClipboardListIcon,
  HeartPulseIcon,
  HospitalIcon,
  LockKeyholeIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
  Field,
  FieldLabel,
  Form,
  Input,
  Textarea,
} from "@khanect/ui";
import { KhanectLogo } from "@/components/brand/KhanectLogo";
import {
  MarketingEyebrow,
  MarketingHeading,
  MarketingSection,
  MarketingText,
} from "./marketing-kit";
import { ProductConsoleMockup } from "./ProductMockups";
import { WebsiteNav } from "./WebsiteNav";

const moduleGroups = [
  {
    name: "Administrative command center",
    icon: ChartColumnIcon,
    summary: "Patient movement, schedules, billing, documents, and tasks.",
    items: [
      "Patient administration",
      "Appointments and doctor schedule",
      "Bed board and bed turnover",
      "Billing, claims pre-auth, and TPA reconciliation",
    ],
  },
  {
    name: "Provider workspace",
    icon: HeartPulseIcon,
    summary: "Schedule, patient context, notes, and next care steps.",
    items: [
      "Doctor schedule and patient context",
      "Visits, notes, and follow-ups",
      "Care coordination across departments",
    ],
  },
  {
    name: "Facilities operations",
    icon: BedIcon,
    summary: "Bed readiness, service jobs, alerts, and history.",
    items: [
      "Facilities jobs, location map, alerts, and history",
      "Bed board visibility",
      "Housekeeping and maintenance work",
    ],
  },
  {
    name: "Fulfillment and inventory",
    icon: ClipboardListIcon,
    summary: "Ward requests, stock movement, and fulfillment follow-up.",
    items: [
      "Ward requisitions, queue, inventory, and fulfillment alerts",
      "Pharmacy and store coordination",
      "Issue tracking from request to delivery",
    ],
  },
  {
    name: "Platform network oversight",
    icon: HospitalIcon,
    summary: "Occupancy, hospitals, users, and settings.",
    items: [
      "Network occupancy, hospitals, users, and settings",
      "Hospital administration",
      "Group-level monitoring",
    ],
  },
  {
    name: "Supervised AI support",
    icon: SparklesIcon,
    summary: "Supervised summaries and alerts for blocked work.",
    items: [
      "AI assistant for operational context",
      "Workflow insights and smart alerts",
      "Human-supervised summaries",
    ],
  },
];

const solutionGroups = [
  {
    title: "Patient flow",
    text: "Keep registration, appointments, referrals, and discharge dependencies visible.",
    tags: ["Patient administration", "Appointments", "Doctor schedule"],
  },
  {
    title: "Beds and facilities",
    text: "Make bed turnover, room readiness, alerts, and job history visible.",
    tags: ["Bed board", "Bed turnover", "Facilities jobs"],
  },
  {
    title: "Billing and TPA",
    text: "Connect claims pre-auth, TPA reconciliation, and billing worklists.",
    tags: ["Claims pre-auth", "TPA reconciliation", "Billing"],
  },
  {
    title: "Ward requisitions and inventory",
    text: "Track ward requisitions, fulfillment queues, inventory, and alerts.",
    tags: ["Ward requisitions", "Fulfillment queue", "Inventory"],
  },
  {
    title: "Compliance operations",
    text: "Review consents, audit logs, anonymization, and retention posture.",
    tags: ["Consent review", "Audit logs", "Anonymization"],
  },
];

const roleWorkflows = [
  {
    role: "Administrator / operations lead",
    outcome: "Sees beds, load, billing, tasks, and compliance early.",
    workflow: "Patients -> Beds -> Billing -> Statistics",
  },
  {
    role: "Doctor / provider",
    outcome: "Uses schedule, patient context, notes, and care coordination.",
    workflow: "Schedule -> Patient context -> Care",
  },
  {
    role: "Facilities manager",
    outcome: "Runs jobs, room readiness, alerts, and service history.",
    workflow: "Jobs -> Bed Board -> Alerts",
  },
  {
    role: "Pharmacy / fulfillment team",
    outcome: "Tracks ward requests, queues, inventory, and fulfillment.",
    workflow: "Queue -> Requisitions -> Inventory",
  },
  {
    role: "Group / platform operator",
    outcome: "Reviews hospitals, users, occupancy, and settings.",
    workflow: "Hospitals -> Network -> Users",
  },
];

const trustBlocks = [
  "DPDP 2023 workflows for consents, audit logs, and anonymization.",
  "Hospital-level tenant isolation with row-level security.",
  "India data residency posture for patient data.",
  "ABDM readiness without overclaiming integrations.",
  "AI framed as supervised operational support.",
];

function WebsiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <WebsiteNav />
      <main className="pt-16">{children}</main>
      <WebsiteFooter />
    </div>
  );
}

function PageHero({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <MarketingSection innerClassName="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
      <div className="flex flex-col gap-4">
        <MarketingEyebrow>{eyebrow}</MarketingEyebrow>
        <MarketingHeading level={1}>{title}</MarketingHeading>
      </div>
      <MarketingText size="lead" className="max-w-2xl">
        {text}
      </MarketingText>
    </MarketingSection>
  );
}

export function WebsiteFooter() {
  return (
    <footer className="border-t bg-background px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-4">
          <KhanectLogo />
          <MarketingHeading level={3} as="p" className="max-w-xl">
            Public pages explain Khanect. Hospital work stays protected.
          </MarketingHeading>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button render={<Link to="/request-demo" />}>Request demo</Button>
          <Button variant="outline" render={<Link to="/login" />}>
            Sign in
          </Button>
        </div>
      </div>
    </footer>
  );
}

export function PlatformPage() {
  return (
    <WebsiteFrame>
      <PageHero
        eyebrow="What Khanect runs"
        title="The operational surfaces hospitals cannot drop."
        text="Patient administration, provider work, beds, facilities, fulfillment, network oversight, and supervised AI support."
      />
      <MarketingSection className="pt-0 lg:pt-0" innerClassName="grid gap-5 lg:grid-cols-2">
        {moduleGroups.map((group) => {
          const Icon = group.icon;
          return (
            <Card key={group.name}>
              <CardHeader className="gap-4">
                <Icon className="mb-4 size-6 text-muted-foreground" />
                <CardTitle render={<h2 />} className="font-bold text-2xl">
                  {group.name}
                </CardTitle>
                <MarketingText>{group.summary}</MarketingText>
              </CardHeader>
              <CardPanel>
                {/* A list, not Badges: the items are phrases, and a no-wrap Badge would widen the page at 375px. */}
                <ul className="flex flex-col gap-2 text-foreground text-sm/normal">
                  {group.items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <CheckIcon
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardPanel>
            </Card>
          );
        })}
      </MarketingSection>
    </WebsiteFrame>
  );
}

export function SolutionsPage() {
  return (
    <WebsiteFrame>
      <PageHero
        eyebrow="Healthcare workflows"
        title="Workflows hospitals need moving."
        text="Patient flow, bed turnover, billing, TPA follow-up, ward requisitions, inventory, and compliance."
      />
      <MarketingSection muted innerClassName="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
        {solutionGroups.map((solution) => (
          <Card key={solution.title}>
            <CardHeader className="gap-4">
              <CardTitle render={<h2 />} className="font-bold text-2xl">
                {solution.title}
              </CardTitle>
              <MarketingText size="small">{solution.text}</MarketingText>
            </CardHeader>
            <CardPanel className="flex flex-wrap gap-2">
              {solution.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </CardPanel>
          </Card>
        ))}
      </MarketingSection>
      <MarketingSection innerClassName="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
        <div className="flex flex-col gap-4">
          <MarketingEyebrow>Product proof</MarketingEyebrow>
          <MarketingHeading level={2}>
            Operational proof without live patient records.
          </MarketingHeading>
        </div>
        <ProductConsoleMockup />
      </MarketingSection>
    </WebsiteFrame>
  );
}

export function RolesPage() {
  return (
    <WebsiteFrame>
      <PageHero
        eyebrow="Built around hospital roles"
        title="Each team sees its work."
        text="Administrators, doctors, facilities, pharmacy, fulfillment, and group operators."
      />
      <MarketingSection
        className="pt-0 lg:pt-0"
        innerClassName="grid gap-4 md:grid-cols-2 lg:grid-cols-5"
      >
        {roleWorkflows.map((item) => (
          <Card key={item.role} className="justify-between">
            <CardHeader className="gap-4">
              <UsersIcon className="mb-4 size-6 text-muted-foreground" />
              <CardTitle render={<h2 />} className="font-bold text-2xl">
                {item.role}
              </CardTitle>
              <MarketingText size="small">{item.outcome}</MarketingText>
            </CardHeader>
            <CardFooter className="border-t">
              <code className="text-muted-foreground text-xs">{item.workflow}</code>
            </CardFooter>
          </Card>
        ))}
      </MarketingSection>
    </WebsiteFrame>
  );
}

export function SecurityPage() {
  return (
    <WebsiteFrame>
      <PageHero
        eyebrow="Trust controls"
        title="Controls buyers can review."
        text="DPDP 2023, tenant boundaries, audit logs, consents, anonymization, India data residency, ABDM readiness, and supervised AI."
      />
      <MarketingSection muted innerClassName="flex flex-col gap-12">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="flex flex-col gap-6">
            <ShieldCheckIcon className="size-8 text-muted-foreground" />
            <MarketingHeading level={2}>
              DPDP 2023, tenant isolation, and supervised AI.
            </MarketingHeading>
          </div>
          <Card>
            <CardPanel>
              <ul className="flex flex-col">
                {trustBlocks.map((item) => (
                  <li
                    key={item}
                    className="flex gap-4 border-t py-4 first:border-t-0 first:pt-0 last:pb-0"
                  >
                    <CheckIcon className="mt-1 size-4 shrink-0 text-foreground" />
                    <MarketingText tone="default">{item}</MarketingText>
                  </li>
                ))}
              </ul>
            </CardPanel>
          </Card>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            "Audit logs and consents support compliance checks.",
            "Anonymization and India residency support DPDP review.",
            "ABDM readiness avoids deployed-integration claims.",
          ].map((text) => (
            <Card key={text}>
              <CardHeader className="gap-6">
                <LockKeyholeIcon className="size-6 text-muted-foreground" />
                <MarketingText tone="default">{text}</MarketingText>
              </CardHeader>
            </Card>
          ))}
        </div>
      </MarketingSection>
    </WebsiteFrame>
  );
}

const demoFields = [
  { id: "demo-name", label: "Name", type: "text", autoComplete: "name" },
  { id: "demo-email", label: "Work email", type: "email", autoComplete: "email" },
  {
    id: "demo-organization",
    label: "Hospital or group",
    type: "text",
    autoComplete: "organization",
  },
  { id: "demo-role", label: "Role", type: "text", autoComplete: "organization-title" },
];

export function RequestDemoPage() {
  return (
    <WebsiteFrame>
      <MarketingSection innerClassName="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="flex flex-col gap-6">
          <MarketingEyebrow>Request demo</MarketingEyebrow>
          <MarketingHeading level={1}>Show us your hospital workflow priorities.</MarketingHeading>
          <MarketingText className="max-w-md">
            Choose patient flow, bed turnover, claims pre-auth, ward requisitions, compliance,
            inventory, or network occupancy.
          </MarketingText>
        </div>
        <Card>
          <CardPanel>
            {/* No endpoint takes demo requests yet, so the form does not submit (unchanged in Stage 7). */}
            <Form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
              <div className="grid gap-4 sm:grid-cols-2">
                {demoFields.map((field) => (
                  <Field key={field.id}>
                    <FieldLabel htmlFor={field.id}>{field.label}</FieldLabel>
                    <Input
                      id={field.id}
                      name={field.id}
                      type={field.type}
                      autoComplete={field.autoComplete}
                    />
                  </Field>
                ))}
              </div>
              <Field>
                <FieldLabel htmlFor="demo-workflow">
                  Which workflow should we cover first?
                </FieldLabel>
                <Textarea id="demo-workflow" name="demo-workflow" className="min-h-28" />
              </Field>
              <Button type="button" size="lg" className="self-start">
                Request demo
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </Form>
          </CardPanel>
        </Card>
      </MarketingSection>
    </WebsiteFrame>
  );
}
