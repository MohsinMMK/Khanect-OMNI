"use client";

import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { List, X, ArrowRight } from "@phosphor-icons/react";
import { cn } from "@khanect/ui/lib/utils";
import gsap from "gsap";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Demo", href: "#demo" },
  { label: "Pricing", href: "#pricing" },
];

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      gsap.fromTo(
        ".mobile-nav-link",
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.08, duration: 0.5, ease: "power3.out", delay: 0.1 }
      );
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const scrollTo = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 h-[72px] flex items-center transition-all duration-500",
          scrolled
            ? "bg-[oklch(0.06_0.01_230_/0.7)] backdrop-blur-xl border-b border-[oklch(1_0_0_/6%)]"
            : "bg-transparent"
        )}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-[clamp(1rem,4vw,3rem)]">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex size-8 items-center justify-center rounded-lg text-sm font-bold select-none bg-[oklch(0.72_0.18_165)] text-[oklch(0.06_0.01_230)] transition-transform duration-300 group-hover:scale-105">
              K
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-[oklch(0.97_0.005_90)]">
              Khanect
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollTo(link.href)}
                className="text-sm font-medium text-[oklch(0.72_0.012_220)] hover:text-[oklch(0.97_0.005_90)] transition-colors duration-200"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm font-medium text-[oklch(0.72_0.012_220)] hover:text-[oklch(0.97_0.005_90)] transition-colors duration-200"
            >
              Sign in
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold bg-[oklch(0.72_0.18_165)] text-[oklch(0.06_0.01_230)] hover:opacity-90 transition-opacity duration-200"
            >
              Get started
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden flex items-center justify-center size-10 rounded-lg text-[oklch(0.97_0.005_90)]"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="size-6" /> : <List className="size-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-[oklch(0.06_0.01_230)] flex flex-col items-center justify-center gap-8 md:hidden">
          {NAV_LINKS.map((link) => (
            <button
              key={link.href}
              onClick={() => scrollTo(link.href)}
              className="mobile-nav-link text-2xl font-semibold text-[oklch(0.97_0.005_90)] hover:text-[oklch(0.72_0.18_165)] transition-colors"
            >
              {link.label}
            </button>
          ))}
          <Link
            to="/login"
            onClick={() => setMobileOpen(false)}
            className="mobile-nav-link mt-4 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-lg font-semibold bg-[oklch(0.72_0.18_165)] text-[oklch(0.06_0.01_230)]"
          >
            Get started
            <ArrowRight className="size-5" />
          </Link>
        </div>
      )}
    </>
  );
}
