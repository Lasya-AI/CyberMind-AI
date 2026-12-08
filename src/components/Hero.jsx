import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Play } from "lucide-react";
import Button from "./Button.jsx";
import NetworkBackground from "./NetworkBackground.jsx";
import CyberIllustration from "./CyberIllustration.jsx";

export default function Hero({ onReplayIntro }) {
  return (
    <section className="relative overflow-hidden border-b border-line/80 bg-grid">
      <NetworkBackground density={28} />

      <div className="container-page relative z-10 grid gap-12 py-20 sm:py-28 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
        <div className="animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-signal-bright/25 bg-panel/75 px-3.5 py-1.5 text-xs font-medium text-ink-dim backdrop-blur-md">
            <Sparkles size={13} className="text-signal-bright" aria-hidden="true" />
            <span>AI-Powered Digital Scam Detection</span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-gradient-cyber sm:text-5xl lg:text-[3.35rem]">
            Think Before You Trust.
            <br />
            Detect Before You Click.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-dim sm:text-lg">
            Intelligent scam detection. Clear risk insights. Safer digital communication.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Button as={Link} to="/dashboard" size="lg" icon={ArrowRight} iconPosition="right">
              Explore CyberMind AI
            </Button>
            <Button as={Link} to="/analyze" variant="ghost" size="lg">
              Analyze Content
            </Button>
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-ink-faint transition-colors hover:text-signal-bright"
              >
                <Play size={12} aria-hidden="true" />
                Replay Intro
              </button>
            )}
          </div>
        </div>

        <div className="animate-fade-up [animation-delay:140ms]">
          <CyberIllustration />
        </div>
      </div>
    </section>
  );
}
