import React, { useEffect, useState } from "react";
import { ShieldHalf, ArrowRight, SkipForward } from "lucide-react";
import NetworkBackground from "./NetworkBackground.jsx";
import Button from "./Button.jsx";

const SEQUENCE_WORDS = [
  "CYBERMIND AI",
  "DETECT",
  "ANALYZE",
  "UNDERSTAND",
  "PROTECT",
];

// Elegant, unhurried pacing
const LOGO_DURATION_MS = 1350;
const WORD_DURATION_MS = 1450;

export default function CinematicIntro({ onExplore, onSkip }) {
  const [phase, setPhase] = useState("logo"); // "logo" | "words" | "reveal"
  const [wordIndex, setWordIndex] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setPhase("reveal");
      return;
    }

    const logoTimer = setTimeout(() => {
      setPhase("words");
      setWordIndex(0);
    }, LOGO_DURATION_MS);

    return () => clearTimeout(logoTimer);
  }, []);

  useEffect(() => {
    if (phase !== "words") return undefined;

    const timer = setTimeout(() => {
      if (wordIndex < SEQUENCE_WORDS.length - 1) {
        setWordIndex((prev) => prev + 1);
      } else {
        setPhase("reveal");
      }
    }, WORD_DURATION_MS);

    return () => clearTimeout(timer);
  }, [phase, wordIndex]);

  function handleSkip() {
    setExiting(true);
    setTimeout(() => {
      onSkip();
    }, 320);
  }

  function handleExplore() {
    setExiting(true);
    setTimeout(() => {
      onExplore();
    }, 350);
  }

  return (
    <div
      className={[
        "fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#050811] px-6 transition-opacity duration-500",
        exiting ? "opacity-0 pointer-events-none" : "opacity-100",
      ].join(" ")}
      role="dialog"
      aria-modal="true"
      aria-label="CyberMind AI introduction"
    >
      <NetworkBackground density={38} />

      {/* Subtle radial ring aura behind center stage */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-signal/15 bg-gradient-to-tr from-signal/5 via-transparent to-cyber/10 blur-[2px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyber/15"
        aria-hidden="true"
      />

      {/* Skip Intro button */}
      <div className="absolute right-5 top-5 z-20 sm:right-8 sm:top-8">
        <button
          onClick={handleSkip}
          className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-panel/60 px-4 py-2 text-xs font-medium text-ink-dim backdrop-blur-md transition-all hover:border-signal-bright/60 hover:text-white"
        >
          <span>Skip Intro</span>
          <SkipForward size={13} aria-hidden="true" />
        </button>
      </div>

      {/* Center Stage */}
      <div className="relative z-10 flex max-w-3xl flex-col items-center text-center">
        {/* Stage 1: Logo reveal */}
        {phase === "logo" && (
          <div className="animate-cm-logo flex flex-col items-center">
            <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border border-signal-bright/30 bg-gradient-to-br from-signal/20 via-panel to-cyber/20 shadow-glow">
              <ShieldHalf size={44} className="text-signal-bright" strokeWidth={1.75} />
              <span className="absolute -inset-2 -z-10 rounded-3xl bg-gradient-to-r from-signal/25 to-cyber/25 blur-xl" />
            </div>
            <p className="mt-6 font-mono text-xs uppercase tracking-[0.35em] text-signal-bright/80">
              Initializing Neural Shield
            </p>
          </div>
        )}

        {/* Stage 2: Sequential Words */}
        {phase === "words" && (
          <div key={SEQUENCE_WORDS[wordIndex]} className="animate-cm-word flex flex-col items-center">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-signal/30 bg-signal/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.22em] text-signal-bright">
              <span className="h-1.5 w-1.5 rounded-full bg-signal-bright" />
              0{wordIndex + 1} / 0{SEQUENCE_WORDS.length}
            </span>
            <h2
              className="font-display text-4xl font-bold tracking-[0.12em] text-gradient-cyber sm:text-6xl md:text-7xl"
              style={{
                textShadow:
                  "0 0 36px rgba(61, 127, 255, 0.32), 0 0 64px rgba(139, 92, 246, 0.2)",
              }}
            >
              {SEQUENCE_WORDS[wordIndex]}
            </h2>

            {/* Sequence progress pips */}
            <div className="mt-8 flex items-center gap-2" aria-hidden="true">
              {SEQUENCE_WORDS.map((word, idx) => (
                <span
                  key={word}
                  className={[
                    "h-1.5 rounded-full transition-all duration-500",
                    idx === wordIndex
                      ? "w-8 bg-gradient-to-r from-signal-bright to-cyber"
                      : idx < wordIndex
                      ? "w-2 bg-signal/60"
                      : "w-2 bg-line",
                  ].join(" ")}
                />
              ))}
            </div>
          </div>
        )}

        {/* Stage 3: Main Headline, Subtitle & Primary CTA */}
        {phase === "reveal" && (
          <div className="animate-cm-logo flex flex-col items-center">
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-signal-bright/30 bg-panel/70 px-4 py-1.5 text-xs font-medium text-ink-dim backdrop-blur-md shadow-glow-sm">
              <ShieldHalf size={14} className="text-signal-bright" aria-hidden="true" />
              <span className="font-display tracking-wide text-ink">
                CYBERMIND <span className="text-gradient-accent font-semibold">AI</span>
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold leading-[1.12] tracking-tight text-gradient-cyber sm:text-5xl md:text-6xl">
              Think Before You Trust.
              <br />
              Detect Before You Click.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-dim sm:text-lg">
              Intelligent scam detection. Clear risk insights. Safer digital communication.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Button
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                onClick={handleExplore}
                className="px-8 py-4 text-base shadow-glow"
              >
                Explore CyberMind AI
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
