import React, { useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldHalf,
  Menu,
  X,
  ScanSearch,
  Home,
  LayoutDashboard,
  History,
  Info,
} from "lucide-react";
import Button from "./Button.jsx";

const NAV_LINKS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/analyze", label: "Analyze", icon: ScanSearch },
  { to: "/history", label: "History", icon: History },
  { to: "/about", label: "About", icon: Info },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-[#040711]/82 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5 group"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyanx/35 bg-gradient-to-br from-cyanx/20 via-signal/20 to-cyber/20 text-cyanx shadow-glow-sm transition-transform duration-200 group-hover:scale-105">
            <ShieldHalf size={17} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="font-display text-[15px] font-semibold tracking-tight text-ink">
            CyberMind <span className="text-gradient-accent">AI</span>
          </span>
        </Link>

        {/* Desktop navigation with Framer Motion active pill */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive =
              link.to === "/" ? pathname === "/" : pathname.startsWith(link.to);

            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={[
                  "relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-200",
                  isActive ? "text-white" : "text-ink-dim hover:text-ink",
                ].join(" ")}
              >
                {isActive && (
                  <motion.span
                    layoutId="cm-nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-lg border border-cyanx/35 bg-gradient-to-r from-cyanx/12 via-signal/12 to-cyber/12 shadow-[0_0_16px_-4px_rgba(34,211,238,0.28)]"
                  />
                )}
                <Icon size={14} className={isActive ? "text-cyanx" : "text-ink-faint"} aria-hidden="true" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="hidden md:block">
          <Button as={Link} to="/analyze" variant="primary" size="sm" icon={ScanSearch}>
            Analyze Threat
          </Button>
        </div>

        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-line/80 bg-panel/70 text-ink md:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-line bg-[#060A16]/95 px-5 pb-6 pt-3 backdrop-blur-xl md:hidden"
          >
            <nav className="flex flex-col gap-1.5 py-2" aria-label="Mobile">
              {NAV_LINKS.map((link) => {
                const Icon = link.icon;
                const isActive =
                  link.to === "/" ? pathname === "/" : pathname.startsWith(link.to);
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === "/"}
                    onClick={() => setMobileOpen(false)}
                    className={[
                      "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "border border-cyanx/35 bg-cyanx/10 text-white"
                        : "text-ink-dim hover:bg-white/[0.04] hover:text-ink",
                    ].join(" ")}
                  >
                    <Icon size={15} className={isActive ? "text-cyanx" : "text-ink-faint"} aria-hidden="true" />
                    {link.label}
                  </NavLink>
                );
              })}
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
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
