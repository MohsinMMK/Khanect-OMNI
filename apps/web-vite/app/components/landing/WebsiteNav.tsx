"use client";

import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRightIcon, ChevronDownIcon, MenuIcon, XIcon } from "lucide-react";
import { cn } from "@khanect/ui";

export const PRODUCT_NAV_GROUPS = [
  {
    label: "Platform",
    href: "/website/platform",
    items: ["Command center", "Clinical workflows", "Hospital network"],
  },
  {
    label: "Solutions",
    href: "/website/solutions",
    items: ["Operations", "Care teams", "Finance"],
  },
  {
    label: "Roles",
    href: "/website/roles",
    items: ["Administrators", "Providers", "Facilities"],
  },
  {
    label: "Security",
    href: "/website/security",
    items: ["DPDP 2023", "RLS isolation", "India residency"],
  },
];

export function WebsiteNav({ className }: { className?: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200",
        scrolled ? "border-[#d9d9dd] bg-white/95 backdrop-blur" : "border-transparent bg-white",
        className,
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3" aria-label="Khanect home">
          <span className="flex size-8 items-center justify-center rounded-md bg-black text-sm font-medium text-white">
            K
          </span>
          <span className="text-[15px] font-medium text-[#17171c]">Khanect</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Website navigation">
          {PRODUCT_NAV_GROUPS.map((group) => (
            <div key={group.label} className="group relative">
              <a
                href={group.href}
                className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm text-[#212121] transition-colors hover:bg-[#eeece7]"
              >
                {group.label}
                <ChevronDownIcon className="size-3.5 text-[#75758a]" />
              </a>
              <div className="pointer-events-none absolute left-0 top-full w-64 translate-y-2 rounded-2xl border border-[#d9d9dd] bg-white p-2 opacity-0 shadow-sm transition duration-150 group-hover:pointer-events-auto group-hover:translate-y-3 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-3 group-focus-within:opacity-100">
                {group.items.map((item) => (
                  <a
                    key={item}
                    href={group.href}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-[#212121] hover:bg-[#eeece7]"
                  >
                    {item}
                    <ArrowRightIcon className="size-3 text-[#93939f]" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <Link to="/login" className="text-sm text-[#212121] underline-offset-4 hover:underline">
            Sign in
          </Link>
          <a
            href="/request-demo"
            className="inline-flex items-center gap-2 rounded-full bg-[#17171c] px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            Request demo
            <ArrowRightIcon className="size-3.5" />
          </a>
        </div>

        <button
          type="button"
          className="flex size-10 items-center justify-center rounded-full border border-[#d9d9dd] text-[#17171c] lg:hidden"
          onClick={() => setMobileOpen((value) => !value)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 top-[72px] z-40 overflow-y-auto bg-white px-4 pb-10 pt-6 lg:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile website navigation">
            {PRODUCT_NAV_GROUPS.map((group) => (
              <a
                key={group.label}
                href={group.href}
                onClick={() => {
                  setMobileOpen(false);
                }}
                className="flex items-center justify-between border-b border-[#d9d9dd] py-5 text-left text-2xl text-[#17171c]"
              >
                {group.label}
                <ArrowRightIcon className="size-5 text-[#75758a]" />
              </a>
            ))}
          </nav>
          <div className="mt-8 flex flex-col gap-3">
            <a
              href="/request-demo"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#17171c] px-5 py-3 text-sm font-medium text-white"
            >
              Request demo
              <ArrowRightIcon className="size-4" />
            </a>
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center rounded-full border border-[#17171c] px-5 py-3 text-sm font-medium text-[#17171c]"
            >
              Sign in
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
