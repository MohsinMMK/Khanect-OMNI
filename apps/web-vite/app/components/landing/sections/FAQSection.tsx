"use client";

import { ScrollReveal } from "../effects/ScrollReveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@khanect/ui";

const FAQS = [
  {
    question: "How does Khanect OMNI handle patient data security?",
    answer:
      "All patient data is encrypted at rest and in transit. We comply with India's DPDP Act 2023, and all data is stored within Indian borders on DigitalOcean's Bangalore region. Row-level security ensures complete tenant isolation between hospitals.",
  },
  {
    question: "Is ABDM integration mandatory?",
    answer:
      "No. ABDM integration is available as an optional module. You can start with core features and enable ABHA-based health record connectivity whenever you're ready. Our team handles the technical integration.",
  },
  {
    question: "Can we migrate from our existing HMS?",
    answer:
      "Yes. We provide dedicated migration support including data mapping, ETL pipelines, and validation checks. Most migrations complete within 2-4 weeks depending on data volume and complexity.",
  },
  {
    question: "What happens if we exceed our plan limits?",
    answer:
      "We never hard-block usage. You'll receive usage alerts at 80% and 100% of your plan limits, with flexible upgrade options. Our team proactively reaches out to ensure you're on the right plan.",
  },
  {
    question: "Do you offer on-premise deployment?",
    answer:
      "Yes, our Enterprise plan includes on-premise or private cloud deployment options. This is popular with large hospital networks that require full infrastructure control.",
  },
  {
    question: "How long does implementation take?",
    answer:
      "Most hospitals are operational within 1-2 weeks. This includes account setup, staff onboarding, data import, and initial configuration. Our implementation team guides you through every step.",
  },
];

export function FAQSection() {
  return (
    <section className="py-24 px-[clamp(1rem,4vw,3rem)]" style={{ background: "oklch(0.06 0.01 230)" }}>
      <div className="mx-auto max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-20">
          {/* Left: Heading */}
          <ScrollReveal className="lg:col-span-2">
            <h2
              className="font-bold tracking-tight mb-4"
              style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)", color: "oklch(0.97 0.005 90)" }}
            >
              Frequently asked{" "}
              <span style={{ color: "oklch(0.72 0.18 165)" }}>questions.</span>
            </h2>
            <p className="text-base" style={{ color: "oklch(0.55 0.012 220)" }}>
              Everything you need to know. Can&apos;t find what you&apos;re looking for?{" "}
              <a
                href="mailto:support@khanect.com"
                className="underline underline-offset-4 hover:text-[oklch(0.72_0.18_165)] transition-colors"
                style={{ color: "oklch(0.72 0.18 165)" }}
              >
                Contact us
              </a>
              .
            </p>
          </ScrollReveal>

          {/* Right: Accordion */}
          <ScrollReveal className="lg:col-span-3" delay={0.2}>
            <Accordion defaultValue={["item-0"]} className="w-full">
              {FAQS.map((faq, i) => (
                <AccordionItem
                  key={i}
                  value={`item-${i}`}
                  className="border-b"
                  style={{ borderColor: "oklch(1 0 0 / 8%)" }}
                >
                  <AccordionTrigger
                    className="py-5 text-left text-sm font-semibold hover:no-underline transition-colors"
                    style={{ color: "oklch(0.97 0.005 90)" }}
                  >
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent
                    className="pb-5 text-sm leading-relaxed"
                    style={{ color: "oklch(0.65 0.012 220)" }}
                  >
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
