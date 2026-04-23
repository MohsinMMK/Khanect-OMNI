"use client";

import { Link } from "@tanstack/react-router";
import { ArrowRight } from "@phosphor-icons/react";

const FOOTER_LINKS = {
  Product: ["Features", "Pricing", "Integrations", "Changelog", "Roadmap"],
  Resources: ["Documentation", "API Reference", "Guides", "Blog", "Status"],
  Company: ["About", "Careers", "Contact", "Privacy", "Terms"],
};

export function Footer() {
  return (
    <footer className="border-t px-[clamp(1rem,4vw,3rem)] pt-16 pb-8" style={{ borderColor: "oklch(1 0 0 / 6%)", background: "oklch(0.06 0.01 230)" }}>
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="flex size-7 items-center justify-center rounded-md text-xs font-bold select-none bg-[oklch(0.72_0.18_165)] text-[oklch(0.06_0.01_230)]">
                K
              </div>
              <span className="text-sm font-semibold" style={{ color: "oklch(0.97 0.005 90)" }}>
                Khanect Health
              </span>
            </Link>
            <p className="text-sm leading-relaxed max-w-xs mb-6" style={{ color: "oklch(0.55 0.012 220)" }}>
              The unified healthcare operating system for Indian hospitals. Built with care in Hyderabad.
            </p>

            {/* Newsletter */}
            <div className="flex gap-2 max-w-xs">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 rounded-lg border bg-transparent px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-[oklch(0.72_0.18_165)] transition-all placeholder:text-[oklch(0.4_0.01_220)]"
                style={{ borderColor: "oklch(1 0 0 / 10%)", color: "oklch(0.97 0.005 90)" }}
              />
              <button
                className="flex items-center justify-center size-9 rounded-lg bg-[oklch(0.72_0.18_165)] text-[oklch(0.06_0.01_230)] hover:opacity-90 transition-opacity"
                aria-label="Subscribe"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-sm font-semibold mb-4" style={{ color: "oklch(0.97 0.005 90)" }}>
                {title}
              </h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm transition-colors duration-200 hover:text-[oklch(0.97_0.005_90)]"
                      style={{ color: "oklch(0.55 0.012 220)" }}
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-8 border-t"
          style={{ borderColor: "oklch(1 0 0 / 6%)" }}
        >
          <p className="text-xs" style={{ color: "oklch(0.45 0.012 220)" }}>
            © 2025 Khanect Health. All rights reserved.
          </p>
          <p className="text-xs" style={{ color: "oklch(0.45 0.012 220)" }}>
            Made with care in Hyderabad, India
          </p>
        </div>
      </div>
    </footer>
  );
}
