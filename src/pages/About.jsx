
import React from "react";
import { motion } from "framer-motion";
import { ArrowDown, ShieldAlert } from "lucide-react";

import PageHeader from "../components/PageHeader.jsx";

const TECH_AREAS = [
  {
    name: "AI Orchestration",
    description:
      "Coordinates the fixed NLP, ML, indicator, and risk pipeline.",
  },
  {
    name: "Machine Learning",
    description:
      "Classifies text using a trained TF-IDF + Logistic Regression model.",
  },
  {
    name: "NLP & OCR",
    description:
      "Cleans raw text and extracts text from screenshots via EasyOCR.",
  },
  {
    name: "Cybersecurity Rules",
    description:
      "Detects social-engineering indicators like urgency, links, and credential requests.",
  },
  {
    name: "Explainable Output",
    description:
      "Generates plain-language explanations, attack flows, and safety guidance.",
  },
];

const ARCHITECTURE_STEPS = [
  "Message or Screenshot Input",
  "NLP Cleaning / EasyOCR Extraction",
  "TF-IDF + Logistic Regression Model",
  "Rule-Based Indicator Engine",
  "Deterministic Risk Scoring (0–100)",
  "Explainable Result & Safety Actions",
];

const cardClass =
  "glass-card relative z-0 min-w-0 rounded-2xl border border-line p-6";

export default function About() {
  return (
    <div className="container-page relative isolate min-w-0 py-12 sm:py-14">
      <PageHeader
        eyebrow="System Overview"
        title="About CyberMind AI"
        description="An AI-powered digital scam detection and risk analysis prototype focused on transparent, explainable verdicts."
      />

      <div className="relative z-0 grid min-w-0 items-start gap-8 lg:grid-cols-2">
        {/* LEFT COLUMN */}
        <div className="min-w-0 space-y-6">
          <section className={cardClass}>
            <h2 className="font-display text-lg font-semibold text-ink">
              Why it exists
            </h2>

            <p className="mt-2.5 break-words text-sm leading-relaxed text-ink-dim">
              Digital scams rely on urgency, fear, and impersonation to rush
              people into clicking links or sharing OTPs and PINs. CyberMind
              AI slows that moment down — turning a suspicious message or
              screenshot into clear evidence and calm safety guidance.
            </p>
          </section>

          <section className={cardClass}>
            <h2 className="font-display text-lg font-semibold text-ink">
              How the pipeline works
            </h2>

            <p className="mt-2.5 break-words text-sm leading-relaxed text-ink-dim">
              Submitted text (or text extracted from an uploaded screenshot
              via EasyOCR) is normalized and classified by a trained TF-IDF
              + Logistic Regression model. The classifier output is combined
              with explainable rule-based indicators into a deterministic
              0–100 risk score, while model confidence is reported separately.
            </p>
          </section>

          <section className={cardClass}>
            <h2 className="font-display text-lg font-semibold text-ink">
              Core technologies
            </h2>

            <ul className="mt-4 space-y-3.5">
              {TECH_AREAS.map((area) => (
                <li
                  key={area.name}
                  className="flex min-w-0 items-start gap-3"
                >
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gradient-to-r from-cyanx to-cyber" />

                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium text-ink">
                      {area.name}
                    </p>

                    <p className="mt-0.5 break-words text-xs leading-relaxed text-ink-dim">
                      {area.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* RIGHT COLUMN: ARCHITECTURE */}
        <section className="glass-card relative z-0 h-fit min-w-0 rounded-2xl border border-cyanx/25 p-6">
          <h2 className="mb-6 font-display text-base font-semibold text-ink">
            Backend Analysis Pipeline
          </h2>

          <div className="flex min-w-0 flex-col items-center">
            {ARCHITECTURE_STEPS.map((step, index) => {
              const isLast = index === ARCHITECTURE_STEPS.length - 1;

              return (
                <React.Fragment key={step}>
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.3,
                      delay: index * 0.05,
                    }}
                    className="flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-line bg-panel-raised/85 px-4 py-3 text-sm font-medium text-ink"
                  >
                    <span className="min-w-0 break-words">{step}</span>

                    <span className="shrink-0 font-mono text-[11px] text-cyanx">
                      0{index + 1}
                    </span>
                  </motion.div>

                  {!isLast && (
                    <div className="py-1.5 text-cyanx/60">
                      <ArrowDown size={15} aria-hidden="true" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </section>
      </div>

      {/* ACADEMIC NOTICE */}
      <div className="relative z-10 mt-10 flex min-w-0 items-start gap-3 rounded-2xl border border-caution/35 bg-caution/[0.07] p-5">
        <ShieldAlert
          size={18}
          className="mt-0.5 shrink-0 text-caution"
          aria-hidden="true"
        />

        <p className="min-w-0 break-words text-sm leading-relaxed text-ink-dim">
          <span className="font-semibold text-caution">
            Academic prototype notice:{" "}
          </span>
          CyberMind AI is an academic AIML prototype and should not be treated
          as a certified security or threat-intelligence service. Always verify
          suspicious banking or account requests through official channels.
        </p>
      </div>
    </div>
  );
}
