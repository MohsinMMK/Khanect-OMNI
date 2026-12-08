"use client";

import {
  ArrowRightIcon,
  BedIcon,
  CalendarCheckIcon,
  CircleCheckIcon,
  HeartPulseIcon,
  HospitalIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { cn } from "@khanect/ui";

const queue = [
  { label: "Emergency triage", value: "12 active", tone: "coral" },
  { label: "Beds ready", value: "38", tone: "green" },
  { label: "Claims pending", value: "7", tone: "blue" },
];

const departments = ["OPD", "IPD", "Lab", "Billing", "Pharmacy"];

export function ProductConsoleMockup({ className }: { className?: string }) {
  return (
    <div className={cn("website-console-card overflow-hidden rounded-[22px]", className)}>
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-[#ff7759]" />
          <span className="size-2 rounded-full bg-[#ffad9b]" />
          <span className="size-2 rounded-full bg-[#edfce9]" />
        </div>
        <span className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-white/70">
          Live operations
        </span>
      </div>

      <div className="grid gap-4 p-5 lg:grid-cols-[0.75fr_1.25fr]">
        <aside className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-[#edfce9] text-[#003c33]">
              <HospitalIcon data-icon="inline-start" />
            </div>
            <div>
              <p className="text-sm text-white">Network command</p>
              <p className="text-xs text-white/50">Hyderabad cluster</p>
            </div>
          </div>
          <div className="space-y-2">
            {departments.map((item, index) => (
              <div
                key={item}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2 text-xs",
                  index === 0 ? "bg-white text-[#17171c]" : "text-white/70",
                )}
              >
                <span>{item}</span>
                <ArrowRightIcon className="size-3" />
              </div>
            ))}
          </div>
        </aside>

        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {queue.map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-[11px] uppercase tracking-[0.08em] text-white/45">{item.label}</p>
                <p className="mt-3 text-2xl text-white">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-white">Agent summary</p>
                <p className="text-xs text-white/45">Generated from hospital events</p>
              </div>
              <span className="rounded-full bg-[#ff7759]/15 px-3 py-1 text-[11px] text-[#ffad9b]">
                ABDM ready
              </span>
            </div>
            <div className="space-y-3">
              {[
                "Shift discharge rounds by 40 minutes to free 11 beds before 6 PM.",
                "Two insurance pre-auth cases need physician notes before submission.",
                "ICU pharmacy stock will cross reorder threshold in 14 hours.",
              ].map((line) => (
                <div key={line} className="flex gap-3 rounded-xl bg-black/20 p-3 text-sm text-white/75">
                  <CircleCheckIcon className="mt-0.5 size-4 shrink-0 text-[#edfce9]" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HospitalPhotoCard({ className }: { className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[22px] bg-[#eeece7]", className)}>
      <div className="relative min-h-[360px] p-6">
        <div className="absolute inset-x-8 top-10 h-36 rounded-[22px] bg-[#003c33]" />
        <div className="absolute bottom-10 left-8 right-8 rounded-[22px] border border-[#d9d9dd] bg-white p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.08em] text-[#75758a]">Care flow</p>
              <p className="mt-1 text-2xl text-[#17171c]">Today at a glance</p>
            </div>
            <HeartPulseIcon className="size-7 text-[#ff7759]" />
          </div>
          <div className="grid gap-3">
            {[
              { icon: CalendarCheckIcon, label: "Scheduled consultations", value: "186" },
              { icon: BedIcon, label: "Beds turning over", value: "42" },
              { icon: ShieldCheckIcon, label: "Consent reviews", value: "9" },
            ].map((row) => {
              const Icon = row.icon;
              return (
                <div
                  key={row.label}
                  className="flex items-center justify-between border-t border-[#e5e7eb] pt-3"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="size-4 text-[#003c33]" />
                    <span className="text-sm text-[#212121]">{row.label}</span>
                  </div>
                  <span className="text-sm text-[#75758a]">{row.value}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AuthProductPanel() {
  return (
    <aside className="hidden min-h-[calc(100svh-6rem)] rounded-[22px] bg-[#003c33] p-6 text-white lg:block">
      <div className="flex h-full flex-col justify-between">
        <div>
          <p className="mb-5 text-xs uppercase tracking-[0.12em] text-white/55">Khanect Omni Health</p>
          <h2 className="max-w-md text-5xl leading-none tracking-[-0.03em] text-white">
            Hospital operations, held in one controlled system.
          </h2>
          <p className="mt-5 max-w-sm text-base leading-7 text-white/65">
            Sign in to the provider workspace, or create an account connected to your hospital
            tenant.
          </p>
        </div>
        <ProductConsoleMockup className="mt-10 shadow-none" />
      </div>
    </aside>
  );
}
