"use client";

import { Link } from "@tanstack/react-router";
import { ArrowRight } from "@/components/icons/hugeicons";

const FOOTER_LINKS = {
  Product: ["Features", "Pricing", "Integrations", "Changelog", "Roadmap"],
  Resources: ["Documentation", "API Reference", "Guides", "Blog", "Status"],
  Company: ["About", "Careers", "Contact", "Privacy", "Terms"],
};

export function Footer() {
  return (
    <footer
      className="border-t land-border-subtle px-[clamp(1rem,4vw,3rem)] pt-16 pb-8"
      style={{ background: "var(--land-bg)" }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="flex size-7 items-center justify-center rounded-md text-xs font-bold select-none bg-[var(--land-primary)] text-[var(--land-bg)]">
                K
              </div>
              <span className="text-sm font-semibold" style={{ color: "var(--land-text)" }}>
                Khanect Health
              </span>
            </Link>
            <p
              className="text-sm leading-relaxed max-w-xs mb-6"
              style={{ color: "var(--land-text-faint)" }}
            >
              The unified healthcare operating system for Indian hospitals. Built with care in
              Hyderabad.
            </p>

            {/* Newsletter */}
            <div className="flex gap-2 max-w-xs">
              <input
                type="email"
                placeholder="Enter your email"
                aria-label="Email for newsletter"
                className="flex-1 rounded-lg border land-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-[var(--land-primary)] transition-all placeholder:text-[var(--land-text-faint)]"
                style={{ color: "var(--land-text)" }}
              />
              <button
                className="flex items-center justify-center size-9 rounded-lg bg-[var(--land-primary)] text-[var(--land-bg)] hover:opacity-90 transition-opacity"
                aria-label="Subscribe"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-sm font-semibold mb-4" style={{ color: "var(--land-text)" }}>
                {title}
              </h4>
              <ul className="flex flex-col gap-2.5">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm transition-colors duration-200 hover:text-[var(--land-text)]"
                      style={{ color: "var(--land-text-faint)" }}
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
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-8 border-t land-border-subtle">
          <p className="text-xs" style={{ color: "var(--land-text-faint)" }}>
            © 2025 Khanect Health. All rights reserved.
          </p>
          <p className="text-xs" style={{ color: "var(--land-text-faint)" }}>
            Made with care in Hyderabad, India
          </p>
        </div>
      </div>
    </footer>
  );
}
