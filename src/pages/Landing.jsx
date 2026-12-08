import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrainCircuit, ShieldAlert, BarChart3, Lightbulb, ArrowRight } from "lucide-react";
import Hero from "../components/Hero.jsx";
import FeatureCard from "../components/FeatureCard.jsx";
import Button from "../components/Button.jsx";
import CinematicIntro from "../components/CinematicIntro.jsx";

const INTRO_SEEN_KEY = "cybermind_intro_seen";

const FEATURES = [
  {
    icon: BrainCircuit,
    title: "AI Pattern Classification",
    description: "Trained NLP + TF-IDF classification evaluates linguistic scam signals in real time.",
  },
  {
    icon: ShieldAlert,
    title: "Social-Engineering Signals",
    description: "Highlights urgency tactics, impersonation, suspicious links, and credential requests.",
  },
  {
    icon: BarChart3,
    title: "Transparent Risk Engine",
    description: "Combines ML output and rule-based indicators into a deterministic 0–100 score.",
  },
  {
    icon: Lightbulb,
    title: "Explainable Insights",
    description: "Pairs every risk verdict with clear evidence, attack flow, and recommended actions.",
  },
];

const STEPS = [
  { number: "01", title: "Submit Content", description: "Paste a suspicious message or upload a screenshot for OCR." },
  { number: "02", title: "AI & Signal Scan", description: "NLP preprocessing, ML inference, and indicator rules inspect the text." },
  { number: "03", title: "Risk Scoring", description: "Signals are weighted into a Low, Medium, High, or Critical risk level." },
  { number: "04", title: "Understand & Act", description: "Review the evidence, attack flow, and safe next steps calmly." },
];

export default function Landing() {
  const navigate = useNavigate();
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return window.sessionStorage.getItem(INTRO_SEEN_KEY) !== "1";
    } catch {
      return false;
    }
  });

  function markIntroSeen() {
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // Ignore storage failures
    }
    setShowIntro(false);
  }

  function handleExploreFromIntro() {
    markIntroSeen();
    navigate("/dashboard");
  }

  return (
    <>
      {showIntro && (
        <CinematicIntro
          onExplore={handleExploreFromIntro}
          onSkip={markIntroSeen}
        />
      )}

      <Hero onReplayIntro={() => setShowIntro(true)} />

      {/* Capabilities */}
      <section className="container-page py-20">
        <div className="mb-10 max-w-xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal-bright">
            Core Capabilities
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Built for clarity under pressure
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-t border-line/80 bg-hull/55 py-20">
        <div className="container-page">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyber">
            Workflow
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            How CyberMind AI works
          </h2>
          <p className="mt-2 max-w-lg text-ink-dim">
            Four transparent stages turn suspicious messages or screenshots into clear, actionable protection.
          </p>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <div
                key={step.number}
                className="glass-card rounded-2xl border border-line p-6"
              >
                <p className="font-display text-3xl font-bold text-gradient-accent">
                  {step.number}
                </p>
                <h3 className="mt-3 font-display text-base font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-dim">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="container-page py-20">
        <div className="glass-card relative overflow-hidden rounded-3xl border border-signal/25 px-6 py-14 text-center sm:px-12">
          <div
            className="pointer-events-none absolute -top-24 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full bg-gradient-to-r from-signal/20 to-cyber/20 blur-3xl"
            aria-hidden="true"
          />
          <h2 className="relative mx-auto max-w-lg text-2xl font-semibold tracking-tight sm:text-3xl">
            Got a message or screenshot that feels off?
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-ink-dim">
            Open the Threat Workspace or Dashboard to inspect risk indicators and safety guidance in seconds.
          </p>
          <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button as={Link} to="/analyze" size="lg" icon={ArrowRight} iconPosition="right">
              Start Analysis
            </Button>
            <Button as={Link} to="/dashboard" variant="ghost" size="lg">
              Open Dashboard
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
