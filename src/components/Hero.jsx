import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Sparkles, LayoutDashboard, ShieldCheck, ScanSearch, ArrowDown } from "lucide-react";
import Button from "./Button.jsx";
import NetworkBackground from "./NetworkBackground.jsx";
import CyberShield3D from "./CyberShield3D.jsx";

export default function Hero() {
  const heroRef = useRef(null);
  const [scrollVal, setScrollVal] = useState(0);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const copyY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);
  const shieldY = useTransform(scrollYProgress, [0, 1], [0, 32]);

  useEffect(() => {
    return scrollYProgress.on("change", (v) => setScrollVal(v));
  }, [scrollYProgress]);

  return (
    <section
      ref={heroRef}
      className="relative min-h-[calc(100vh-4rem)] overflow-hidden border-b border-line/70 flex items-center"
    >
      <NetworkBackground density={32} />

      {/* Subtle radial cyber grid masked softly toward edges */}
      <div
        className="pointer-events-none absolute inset-0 bg-grid opacity-70"
        style={{
          maskImage: "radial-gradient(ellipse at 65% 45%, black 15%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse at 65% 45%, black 15%, transparent 75%)",
        }}
        aria-hidden="true"
      />

      <div className="container-page relative z-10 grid items-center gap-8 py-14 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
        <motion.div
          style={{ y: copyY, opacity: copyOpacity }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-cyanx/30 bg-[#080F22]/80 px-3.5 py-1.5 text-xs font-medium text-ink-dim backdrop-blur-md shadow-glow-sm">
            <Sparkles size={13} className="text-cyanx" aria-hidden="true" />
            <span>AI-Powered Scam Detection &amp; Risk Intelligence</span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] tracking-tight text-gradient-cyber sm:text-5xl lg:text-[3.6rem]">
            Stay Ahead of Digital Scams with AI.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-dim sm:text-lg">
            CyberMind AI inspects suspicious SMS, chats, and screenshots using NLP, machine
            learning, and social-engineering rules — giving you explainable risk insights before
            you trust or click.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Button as={Link} to="/analyze" size="lg" icon={ScanSearch}>
              Analyze a Message
            </Button>
            <Button as={Link} to="/dashboard" variant="ghost" size="lg" icon={LayoutDashboard}>
              Open Dashboard
            </Button>
          </div>

          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-line/70 pt-6 text-xs text-ink-dim">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-safe" aria-hidden="true" />
              Message &amp; Screenshot OCR
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-cyanx" aria-hidden="true" />
              Explainable 0–100 Risk Gauge
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-cyber" aria-hidden="true" />
              Attack Flow &amp; Safety Actions
            </span>
          </div>

          <a
            href="#architecture"
            className="mt-8 inline-flex items-center gap-2 text-xs font-medium text-ink-faint transition-colors hover:text-cyanx"
          >
            <ArrowDown size={13} aria-hidden="true" />
            Scroll to explore the defense architecture
          </a>
        </motion.div>

        <motion.div
          style={{ y: shieldY }}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <CyberShield3D scrollProgress={scrollVal} />
        </motion.div>
      </div>
    </section>
  );
}
