"use client";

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
import { ProductConsoleMockup } from "./ProductMockups";
import { WebsiteNav } from "./WebsiteNav";

export const websiteHighlights = [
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
    <div className="landing-root min-h-screen bg-white text-[#212121]">
      <WebsiteNav />
      <main className="pt-[72px]">{children}</main>
      <WebsiteFooter />
    </div>
  );
}

function PageHero({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <section className="px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
        <div>
          <p className="mb-6 font-mono text-sm uppercase tracking-[0.08em] text-[#75758a]">
            {eyebrow}
          </p>
          <h1 className="text-6xl leading-[0.9] tracking-[-0.05em] text-black md:text-8xl">
            {title}
          </h1>
        </div>
        <p className="max-w-2xl text-lg leading-8 text-[#5f5f68]">{text}</p>
      </div>
    </section>
  );
}

export function WebsiteFooter() {
  return (
    <footer className="bg-[#17171c] px-4 py-14 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-4 text-sm text-[#ffad9b]">Khanect</p>
          <h2 className="max-w-xl text-4xl leading-none tracking-[-0.03em]">
            Public pages explain Khanect. Hospital work stays protected.
          </h2>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href="/request-demo"
            className="rounded-full bg-white px-5 py-3 text-sm font-medium text-[#17171c]"
          >
            Request demo
          </a>
          <Link
            to="/login"
            className="rounded-full border border-white/30 px-5 py-3 text-sm font-medium text-white"
          >
            Sign in
          </Link>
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
      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-2">
          {moduleGroups.map((group) => {
            const Icon = group.icon;
            return (
              <article key={group.name} className="rounded-[22px] border border-[#d9d9dd] p-6">
                <div className="mb-8 flex size-12 items-center justify-center rounded-full bg-[#eeece7] text-[#003c33]">
                  <Icon className="size-6" />
                </div>
                <h2 className="text-3xl tracking-[-0.03em] text-[#17171c]">{group.name}</h2>
                <p className="mt-4 text-base leading-7 text-[#5f5f68]">{group.summary}</p>
                <div className="mt-6 grid gap-2 sm:grid-cols-2">
                  {group.items.map((item) => (
                    <div key={item} className="rounded-full border border-[#e5e7eb] px-4 py-2 text-sm">
                      {item}
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>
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
      <section className="bg-[#003c33] px-4 py-24 text-white sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-5">
          {solutionGroups.map((solution) => (
            <article key={solution.title} className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
              <h2 className="text-3xl leading-tight tracking-[-0.03em]">{solution.title}</h2>
              <p className="mt-5 text-sm leading-6 text-white/65">{solution.text}</p>
              <div className="mt-8 grid gap-2">
                {solution.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-white/10 px-3 py-2 text-xs text-white/80">
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="mb-5 font-mono text-sm uppercase tracking-[0.08em] text-[#75758a]">
              Product proof
            </p>
            <h2 className="text-5xl leading-none tracking-[-0.035em] text-black md:text-7xl">
              Operational proof without live patient records.
            </h2>
          </div>
          <ProductConsoleMockup />
        </div>
      </section>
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
      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-5">
          {roleWorkflows.map((item) => (
            <article
              key={item.role}
              className="flex min-h-[320px] flex-col justify-between rounded-[22px] bg-[#eeece7] p-5"
            >
              <div>
                <UsersIcon className="mb-8 size-6 text-[#003c33]" />
                <h2 className="text-2xl leading-tight tracking-[-0.02em] text-[#17171c]">
                  {item.role}
                </h2>
                <p className="mt-4 text-sm leading-6 text-[#5f5f68]">{item.outcome}</p>
              </div>
              <p className="mt-8 border-t border-[#d9d9dd] pt-4 font-mono text-xs leading-5 tracking-[0.04em] text-[#75758a]">
                {item.workflow}
              </p>
            </article>
          ))}
        </div>
      </section>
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
      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto rounded-[22px] bg-[#eeece7] p-6 md:p-10 lg:max-w-7xl lg:p-14">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <div className="mb-8 flex size-14 items-center justify-center rounded-full bg-white text-[#003c33]">
                <ShieldCheckIcon className="size-7" />
              </div>
              <h2 className="text-5xl leading-none tracking-[-0.035em] text-black md:text-6xl">
                DPDP 2023, tenant isolation, and supervised AI.
              </h2>
            </div>
            <div className="divide-y divide-[#d9d9dd]">
              {trustBlocks.map((item) => (
                <div key={item} className="flex gap-4 py-5 first:pt-0">
                  <CheckIcon className="mt-1 size-4 shrink-0 text-[#003c33]" />
                  <p className="text-lg leading-7 text-[#212121]">{item}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            {[
              "Audit logs and consents support compliance checks.",
              "Anonymization and India residency support DPDP review.",
              "ABDM readiness avoids deployed-integration claims.",
            ].map((text) => (
              <article key={text} className="rounded-2xl bg-white p-5">
                <LockKeyholeIcon className="mb-8 size-6 text-[#003c33]" />
                <p className="text-base leading-7 text-[#212121]">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </WebsiteFrame>
  );
}

export function RequestDemoPage() {
  return (
    <WebsiteFrame>
      <section className="bg-[#071829] px-4 py-24 text-white sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="mb-5 text-sm text-[#ffad9b]">Request demo</p>
            <h1 className="text-6xl leading-none tracking-[-0.045em] md:text-8xl">
              Show us your hospital workflow priorities.
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-white/65">
              Choose patient flow, bed turnover, claims pre-auth, ward requisitions, compliance,
              inventory, or network occupancy.
            </p>
          </div>
          <form className="rounded-[22px] bg-white p-5 text-[#17171c] md:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <input className="rounded-md border border-[#d9d9dd] px-4 py-3 text-sm" placeholder="Name" />
              <input className="rounded-md border border-[#d9d9dd] px-4 py-3 text-sm" placeholder="Work email" />
              <input className="rounded-md border border-[#d9d9dd] px-4 py-3 text-sm" placeholder="Hospital or group" />
              <input className="rounded-md border border-[#d9d9dd] px-4 py-3 text-sm" placeholder="Role" />
            </div>
            <textarea
              className="mt-4 min-h-28 w-full rounded-md border border-[#d9d9dd] px-4 py-3 text-sm"
              placeholder="Which workflow should we cover first?"
            />
            <button
              type="button"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#17171c] px-6 py-3 text-sm font-medium text-white"
            >
              Request demo
              <ArrowRightIcon className="size-4" />
            </button>
          </form>
        </div>
      </section>
    </WebsiteFrame>
  );
}
