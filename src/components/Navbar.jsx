import React, { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { ShieldHalf, Menu, X, ScanSearch } from "lucide-react";
import Button from "./Button.jsx";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/analyze", label: "Analyze" },
  { to: "/history", label: "History" },
  { to: "/about", label: "About" },
];

function NavLinkItem({ to, label, onClick }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      onClick={onClick}
      className={({ isActive }) =>
        [
          "relative rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200",
          isActive
            ? "bg-signal/12 text-white shadow-[inset_0_0_0_1px_rgba(96,165,250,0.3)]"
            : "text-ink-dim hover:bg-white/[0.04] hover:text-ink",
        ].join(" ")
      }
    >
      {label}
    </NavLink>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-[#060911]/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group" onClick={() => setMobileOpen(false)}>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-signal-bright/30 bg-gradient-to-br from-signal/20 to-cyber/20 text-signal-bright shadow-glow-sm transition-transform duration-200 group-hover:scale-105">
            <ShieldHalf size={17} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="font-display text-[15px] font-semibold tracking-tight text-ink">
            CyberMind <span className="text-gradient-accent">AI</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLinkItem key={link.to} {...link} />
          ))}
        </nav>

        <div className="hidden md:block">
          <Button as={Link} to="/analyze" variant="primary" size="sm" icon={ScanSearch}>
            Analyze Threat
          </Button>
        </div>

        <button
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-line/70 bg-panel/60 text-ink md:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-[#080C16]/95 px-5 pb-6 pt-3 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1.5 py-2" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <NavLinkItem key={link.to} {...link} onClick={() => setMobileOpen(false)} />
            ))}
          </nav>
          <Button
            as={Link}
            to="/analyze"
            variant="primary"
            size="md"
            icon={ScanSearch}
            className="mt-3 w-full"
            onClick={() => setMobileOpen(false)}
          >
            Analyze Threat
          </Button>
        </div>
      )}
    </header>
  );
}
