import React from "react";
import { Link } from "react-router-dom";
import { ShieldHalf } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-line/80 bg-[#060911]/80 backdrop-blur-md">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-signal-bright/25 bg-gradient-to-br from-signal/20 to-cyber/20 text-signal-bright">
            <ShieldHalf size={15} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="font-display text-sm font-semibold">
            CyberMind <span className="text-gradient-accent">AI</span>
          </span>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-dim" aria-label="Footer">
          <Link to="/" className="hover:text-ink transition-colors">Home</Link>
          <Link to="/dashboard" className="hover:text-ink transition-colors">Dashboard</Link>
          <Link to="/analyze" className="hover:text-ink transition-colors">Analyze</Link>
          <Link to="/history" className="hover:text-ink transition-colors">History</Link>
          <Link to="/about" className="hover:text-ink transition-colors">About</Link>
        </nav>

        <p className="text-xs text-ink-faint max-w-sm leading-relaxed">
          CyberMind AI is an academic prototype built for an AIML project.
          It provides explainable risk estimates, not certified threat intelligence.
        </p>
      </div>
    </footer>
  );
}
