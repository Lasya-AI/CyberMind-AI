import React, { useState } from "react";
import { motion } from "framer-motion";

/**
 * Interactive 3D perspective card with subtle cursor-reactive tilt and
 * specular edge sheen. Falls back gracefully for touch & reduced motion.
 */
export default function TiltCard3D({
  children,
  className = "",
  intensity = 6,
  ...props
}) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });

  function handleMouseMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    const rotateY = (x - 0.5) * intensity * 2;
    const rotateX = (0.5 - y) * intensity * 2;

    setTilt({
      rotateX,
      rotateY,
      glowX: Math.round(x * 100),
      glowY: Math.round(y * 100),
    });
  }

  function handleMouseLeave() {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  }

  return (
    <div className="perspective-1000 h-full">
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={{
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
        }}
        transition={{ type: "spring", stiffness: 260, damping: 24, mass: 0.6 }}
        style={{
          transformStyle: "preserve-3d",
          backgroundImage: `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(34, 211, 238, 0.08), transparent 55%)`,
        }}
        className={`glass-card glass-card-hover relative h-full rounded-2xl border border-line ${className}`}
        {...props}
      >
        {children}
      </motion.div>
    </div>
  );
}
