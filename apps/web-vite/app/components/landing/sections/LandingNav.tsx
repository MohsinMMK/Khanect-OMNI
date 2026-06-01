"use client";

import { useState, useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { List, X, ArrowRight } from "@/components/icons/hugeicons";
import { cn } from "@khanect/ui";
import gsap from "gsap";
import { useReducedMotion } from "../hooks/useReducedMotion";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Demo", href: "#demo" },
  { label: "Pricing", href: "#pricing" },
];

const SECTION_IDS = ["features", "demo", "pricing"];

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const navRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active section tracking — single observer
  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      Boolean,
    ) as HTMLElement[];
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.3 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    gsap.fromTo(
      ".mobile-nav-link",
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.08, duration: 0.5, ease: "power3.out", delay: 0.1 },
    );
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const scrollTo = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <header
        ref={navRef}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 h-[72px] flex items-center transition-all duration-500",
          scrolled ? "border-b" : "bg-transparent",
        )}
        style={{
          background: scrolled ? "oklch(0.04 0.008 240 / 0.7)" : "transparent",
          backdropFilter: scrolled ? "blur(24px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(24px)" : "none",
          borderColor: "var(--land-border)",
        }}
      >
        {/* Meridian line when scrolled */}
        {scrolled && (
          <div className="absolute bottom-0 left-0 right-0 h-px overflow-hidden">
            <div
              className="h-full w-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, var(--land-primary) 50%, transparent 100%)",
                opacity: 0.3,
              }}
            />
          </div>
        )}

        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-[clamp(1rem,4vw,3rem)]">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div
              className="flex size-8 items-center justify-center rounded-lg text-sm font-bold select-none transition-transform duration-300 group-hover:scale-105"
              style={{
                background: "var(--land-primary)",
                color: "var(--land-bg)",
                animation: reducedMotion ? "none" : "heartbeat 3s ease-in-out infinite",
              }}
            >
              K
            </div>
            <span
              className="text-[15px] font-semibold tracking-tight"
              style={{ color: "var(--land-text)" }}
            >
              Khanect
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href.replace("#", "");
              return (
                <button
                  key={link.href}
                  onClick={() => scrollTo(link.href)}
                  className={cn(
                    "relative text-sm font-medium transition-colors duration-200 group",
                    isActive
                      ? "text-[var(--land-text)]"
                      : "text-[var(--land-text-dim)] hover:text-[var(--land-text)]",
                  )}
                >
                  {link.label}
                  {/* Underline draw animation */}
                  <span
                    className="absolute -bottom-1 left-0 h-[1.5px] bg-[var(--land-primary)] transition-all duration-300 ease-out group-hover:w-full"
                    style={{ width: isActive ? "100%" : "0%" }}
                  />
                </button>
              );
            })}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm font-medium text-[var(--land-text-dim)] hover:text-[var(--land-text)] transition-colors duration-200"
            >
              Sign in
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 hover:opacity-90"
              style={{
                background: "var(--land-primary)",
                color: "var(--land-bg)",
              }}
            >
              Get started
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden flex items-center justify-center size-10 rounded-lg"
            style={{ color: "var(--land-text)" }}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="size-6" /> : <List className="size-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-8 md:hidden"
          style={{ background: "var(--land-bg)" }}
        >
          {/* Meridian line down center */}
          <div
            className="absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2"
            style={{
              background:
                "linear-gradient(180deg, transparent 0%, var(--land-primary) 20%, var(--land-primary) 80%, transparent 100%)",
              opacity: 0.2,
            }}
          />

          {NAV_LINKS.map((link) => (
            <button
              key={link.href}
              onClick={() => scrollTo(link.href)}
              className="mobile-nav-link text-2xl font-semibold text-[var(--land-text)] hover:text-[var(--land-primary)] transition-colors"
            >
              {link.label}
            </button>
          ))}
          <Link
            to="/login"
            onClick={() => setMobileOpen(false)}
            className="mobile-nav-link mt-4 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-lg font-semibold"
            style={{
              background: "var(--land-primary)",
              color: "var(--land-bg)",
            }}
          >
            Get started
            <ArrowRight className="size-5" />
          </Link>
        </div>
      )}
    </>
  );
}
