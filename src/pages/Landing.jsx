import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  BrainCircuit,
  ShieldAlert,
  BarChart3,
  Lightbulb,
  ArrowRight,
  ScanSearch,
  Cpu,
  Radar,
  CheckCircle2,
} from "lucide-react";
import Hero from "../components/Hero.jsx";
import FeatureCard from "../components/FeatureCard.jsx";
import TiltCard3D from "../components/TiltCard3D.jsx";
import Button from "../components/Button.jsx";

const FEATURES = [
  {
    icon: BrainCircuit,
    title: "AI Pattern Classification",
    description: "Trained NLP + TF-IDF Logistic Regression evaluates linguistic scam patterns in real time.",
  },
  {
    icon: ShieldAlert,
    title: "Social-Engineering Signals",
    description: "Detects urgency pressure, impersonation, shortened links, and OTP or PIN requests.",
  },
  {
    icon: BarChart3,
    title: "Deterministic Risk Score",
    description: "Combines ML output and rule weights into a transparent 0–100 severity rating.",
  },
  {
    icon: Lightbulb,
    title: "Explainable Guidance",
    description: "Every verdict includes plain-language evidence, attack flow steps, and safe actions.",
  },
];

const DEFENSE_LAYERS = [
  {
    id: "ingest",
    step: "01",
    title: "Text & Screenshot OCR Ingestion",
    icon: ScanSearch,
    summary:
      "Accepts raw SMS/chat messages or uploaded screenshots. EasyOCR extracts text from images before passing normalized content downstream.",
    highlights: [
      "Validates text length and image MIME/size limits (max 5 MB)",
      "Negation-aware preprocessing preserves real warning phrases",
      "Never logs private user message content on the server",
    ],
    endpoint: "POST /api/v1/analyze/text · /analyze/screenshot",
  },
  {
    id: "ml",
    step: "02",
    title: "TF-IDF + Logistic Regression Classifier",
    icon: Cpu,
    summary:
      "Transforms cleaned text into n-gram TF-IDF features and computes scam probability and model confidence without black-box opacity.",
    highlights: [
      "Trained scikit-learn TF-IDF vectorizer & classifier",
      "Contributes up to 60 weighted points to the risk score",
      "Reports model confidence separately from the risk index",
    ],
    endpoint: "app/services/ml_service.py",
  },
  {
    id: "risk",
    step: "03",
    title: "Indicator Engine & Risk Synthesis",
    icon: Radar,
    summary:
      "Evaluates 11 social-engineering patterns, synthesizes a deterministic 0–100 score, and builds an attack flow + safety checklist.",
    highlights: [
      "Detects urgency, OTP/PIN requests, suspicious links & impersonation",
      "Maps risk score cleanly to Low, Medium, High, or Critical",
      "Generates plain-language explanation & recommended actions",
    ],
    endpoint: "app/services/risk_engine.py",
  },
];

const STEPS = [
  { number: "01", title: "Submit Content", description: "Paste a suspicious message or upload a screenshot for OCR." },
  { number: "02", title: "AI & Signal Scan", description: "NLP normalization, ML inference, and indicator rules inspect the text." },
  { number: "03", title: "Risk Scoring", description: "Signals are weighted into Low, Medium, High, or Critical risk." },
  { number: "04", title: "Understand & Act", description: "Review the evidence, attack flow, and recommended next steps." },
];

export default function Landing() {
  const [activeLayerId, setActiveLayerId] = useState(DEFENSE_LAYERS[0].id);
  const activeLayer = DEFENSE_LAYERS.find((l) => l.id === activeLayerId) || DEFENSE_LAYERS[0];

  return (
    <>
      <Hero />

      {/* Interactive 3-Layer Defense Architecture Showcase */}
      <section id="architecture" className="container-page py-20 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyanx">
              Layered Security Pipeline
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Transparent detection, layer by layer
            </h2>
          </div>
          <p className="max-w-md text-sm text-ink-dim">
            Select a stage below to inspect how CyberMind AI evaluates suspicious content end-to-end.
          </p>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left selector tabs */}
          <div className="flex flex-col gap-3">
            {DEFENSE_LAYERS.map((layer) => {
              const Icon = layer.icon;
              const isSelected = layer.id === activeLayerId;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveLayerId(layer.id)}
                  className={[
                    "relative flex items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-200",
                    isSelected
                      ? "border-cyanx/45 bg-[#0C1730]/90 shadow-[0_0_28px_-10px_rgba(34,211,238,0.3)]"
                      : "border-line bg-panel/50 hover:border-line hover:bg-panel/80",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                      isSelected
                        ? "border-cyanx/40 bg-cyanx/15 text-cyanx"
                        : "border-line bg-panel-raised text-ink-faint",
                    ].join(" ")}
                  >
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-cyanx">LAYER {layer.step}</span>
                    </div>
                    <p className="mt-1 font-display text-base font-semibold text-ink">
                      {layer.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right interactive stage detail */}
          <div className="glass-card relative overflow-hidden rounded-3xl border border-cyanx/25 p-6 sm:p-8">
            <div
              className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-gradient-to-br from-cyanx/15 to-cyber/20 blur-2xl"
              aria-hidden="true"
            />
            <AnimatePresence mode="wait">
              <motion.div
                key={activeLayer.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="relative flex h-full flex-col justify-between"
              >
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-cyanx/30 bg-cyanx/10 px-3 py-1 font-mono text-[11px] text-cyanx">
                    STAGE {activeLayer.step}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold text-ink sm:text-2xl">
                    {activeLayer.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-dim sm:text-base">
                    {activeLayer.summary}
                  </p>

                  <ul className="mt-6 space-y-3">
                    {activeLayer.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-ink">
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-safe" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-4">
                  <span className="font-mono text-xs text-ink-faint">{activeLayer.endpoint}</span>
                  <Link
                    to="/analyze"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyanx hover:underline"
                  >
                    Test in Workspace
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="container-page py-16 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="mb-10 max-w-xl"
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyanx">
            Core Capabilities
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Engineered for explainable threat clarity
          </h2>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: index * 0.06 }}
            >
              <FeatureCard {...feature} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-t border-line/80 bg-hull/50 py-20">
        <div className="container-page">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
          >
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyber">
              Workflow
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              From suspicious input to verified action
            </h2>
            <p className="mt-2 max-w-lg text-ink-dim">
              Four transparent stages turn suspicious messages or screenshots into clear, actionable protection.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: index * 0.07 }}
              >
                <TiltCard3D className="p-6" intensity={4}>
                  <p className="font-display text-3xl font-bold text-gradient-accent">
                    {step.number}
                  </p>
                  <h3 className="mt-3 font-display text-base font-semibold text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-dim">
                    {step.description}
                  </p>
                </TiltCard3D>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="container-page py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="glass-card relative overflow-hidden rounded-3xl border border-cyanx/25 px-6 py-14 text-center sm:px-12"
        >
          <div
            className="pointer-events-none absolute -top-24 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full bg-gradient-to-r from-cyanx/20 via-signal/20 to-cyber/20 blur-3xl"
            aria-hidden="true"
          />
          <h2 className="relative mx-auto max-w-lg text-2xl font-bold tracking-tight sm:text-3xl">
            Got a message or screenshot that feels off?
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-ink-dim">
            Inspect risk indicators, model confidence, and recommended safety actions in seconds.
          </p>
          <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button as={Link} to="/analyze" size="lg" icon={ArrowRight} iconPosition="right">
              Start Analysis
            </Button>
            <Button as={Link} to="/dashboard" variant="ghost" size="lg">
              Open Dashboard
            </Button>
          </div>
        </motion.div>
      </section>
    </>
  );
}
