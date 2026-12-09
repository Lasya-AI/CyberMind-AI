import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";

/**
 * Razor-thin scroll telemetry progress bar fixed beneath the top edge.
 */
export default function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-cyanx via-signal to-cyber shadow-[0_0_12px_rgba(34,211,238,0.8)]"
      aria-hidden="true"
    />
  );
}
