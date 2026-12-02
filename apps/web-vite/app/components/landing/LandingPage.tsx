"use client";

import { useState } from "react";
import {
  ArrowRightIcon,
  CheckIcon,
  GlobeIcon,
  HeartPulseIcon,
  LockKeyholeIcon,
} from "lucide-react";
import { HospitalPhotoCard, ProductConsoleMockup } from "./ProductMockups";
import { WebsiteNav } from "./WebsiteNav";
import { WebsiteFooter, websiteHighlights } from "./WebsitePages";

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

const detailPageLinks = [
  "/website/platform",
  "/website/solutions",
  "/website/roles",
  "/website/security",
  "/request-demo",
];

export function LandingPage() {
  const [activeHighlight, setActiveHighlight] = useState(websiteHighlights[0]);

  return (
    <div className="landing-root min-h-screen bg-white text-[#212121]">
      <span className="sr-only">{detailPageLinks.join(" ")}</span>
      <WebsiteNav />
      <main>
        <section className="px-4 pb-16 pt-32 sm:px-6 lg:px-8 lg:pb-20">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-5xl text-center">
              <p className="mb-8 font-mono text-sm uppercase tracking-[0.08em] text-[#75758a]">
                Hospital operations platform
              </p>
              <h1 className="text-[clamp(4rem,11vw,9.5rem)] font-normal leading-[0.88] tracking-[-0.055em] text-black">
                Run hospital work from one place.
              </h1>
              <p className="mx-auto mt-8 max-w-2xl text-lg leading-8 text-[#5f5f68]">
                Coordinate bed turnover, claims pre-auth, ward requisitions, and care flow.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <a
                  href="/request-demo"
                  className="inline-flex items-center gap-2 rounded-full bg-[#17171c] px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
                >
                  Request demo
                  <ArrowRightIcon className="size-4" />
                </a>
                <a
                  href="/website/solutions"
                  className="text-sm font-medium text-[#17171c] underline underline-offset-4"
                >
                  See workflows
                </a>
              </div>
              <p className="mt-5 text-sm leading-6 text-[#75758a]">
                For operations leads, doctors, facilities, pharmacy, and group teams
              </p>
            </div>

            <div className="mt-12 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
              <ProductConsoleMockup />
              <HospitalPhotoCard />
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl text-center">
            <p className="text-sm text-[#75758a]">Built for the teams that own daily risk</p>
            <div className="mt-10 grid grid-cols-2 gap-8 text-xl text-[#17171c] sm:grid-cols-3 lg:grid-cols-6">
              {audiencePaths.map((path) => (
                <div key={path} className="font-medium tracking-[-0.02em] opacity-75">
                  {path}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mb-12 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <p className="mb-5 font-mono text-sm uppercase tracking-[0.08em] text-[#75758a]">
                  Choose your review path
                </p>
                <h2 className="text-5xl leading-none tracking-[-0.035em] text-black md:text-7xl">
                  Start with the pressure point.
                </h2>
              </div>
              <p className="max-w-2xl text-base leading-7 text-[#5f5f68]">
                Review platform coverage, workflows, roles, or trust controls.
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-[0.75fr_1.25fr]">
              <div className="grid gap-2">
                {websiteHighlights.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setActiveHighlight(item)}
                    className={`rounded-[22px] border p-5 text-left transition ${
                      activeHighlight.title === item.title
                        ? "border-[#17171c] bg-[#17171c] text-white"
                        : "border-[#d9d9dd] bg-white text-[#17171c] hover:bg-[#eeece7]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-2xl tracking-[-0.02em]">{item.title}</span>
                      <ArrowRightIcon className="size-4 shrink-0" />
                    </div>
                    <p
                      className={`mt-3 text-sm leading-6 ${
                        activeHighlight.title === item.title ? "text-white/65" : "text-[#5f5f68]"
                      }`}
                    >
                      {item.kicker}
                    </p>
                  </button>
                ))}
              </div>

              <article className="flex min-h-[420px] flex-col justify-between rounded-[22px] bg-[#eeece7] p-6 md:p-8">
                <div>
                  <p className="mb-5 font-mono text-xs uppercase tracking-[0.08em] text-[#75758a]">
                    {activeHighlight.label}
                  </p>
                  <h3 className="max-w-2xl text-5xl leading-none tracking-[-0.035em] text-black md:text-6xl">
                    {activeHighlight.headline}
                  </h3>
                  <p className="mt-6 max-w-2xl text-base leading-7 text-[#5f5f68]">
                    {activeHighlight.summary}
                  </p>
                </div>
                <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <a
                    href={activeHighlight.href}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#17171c] px-5 py-3 text-sm font-medium text-white"
                  >
                    {activeHighlight.cta}
                    <ArrowRightIcon className="size-4" />
                  </a>
                  <a
                    href="/request-demo"
                    className="text-sm font-medium text-[#17171c] underline underline-offset-4"
                  >
                    Request demo
                  </a>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="bg-[#003c33] px-4 py-24 text-white sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="mb-5 font-mono text-sm uppercase tracking-[0.08em] text-white/55">
                Workflow proof
              </p>
              <h2 className="text-5xl leading-none tracking-[-0.035em] text-white md:text-7xl">
                Specific hospital work, stated plainly.
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {["Bed turnover", "Claims pre-auth", "Ward requisitions"].map((item) => (
                <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                  <CheckIcon className="mb-10 size-5 text-[#ffad9b]" />
                  <h3 className="text-xl tracking-[-0.02em] text-white">{item}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-24 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-3">
            {proofTeasers.map((card) => {
              const Icon = card.icon;
              return (
                <article key={card.title} className="border-t border-[#d9d9dd] pt-6">
                  <Icon className="mb-10 size-6 text-[#003c33]" />
                  <h3 className="text-2xl tracking-[-0.02em] text-[#17171c]">{card.title}</h3>
                  <p className="mt-4 text-base leading-7 text-[#5f5f68]">{card.text}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="px-4 pb-24 sm:px-6 lg:px-8">
          <div className="mx-auto rounded-[22px] bg-[#071829] p-6 text-white md:p-10 lg:max-w-7xl lg:p-14">
            <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
              <div>
                <p className="mb-5 text-sm text-[#ffad9b]">Built around hospital roles</p>
                <h2 className="text-5xl leading-none tracking-[-0.035em] md:text-6xl">
                  Compare the workflows each team needs.
                </h2>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {roleTeasers.map((role) => (
                  <a
                    key={role}
                    href="/website/roles"
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/80"
                  >
                    {role}
                    <ArrowRightIcon className="size-4 text-white/45" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <WebsiteFooter />
    </div>
  );
}
