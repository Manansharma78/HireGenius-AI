"use client";

import { motion } from "framer-motion";

export default function AuroraBackground() {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden">
      {/* Base Gradient */}
      <div className="absolute inset-0 bg-linear-to-br from-blue-50 via-white to-cyan-50" />

      {/* Left Glow */}
      <motion.div
        animate={{
          x: [0, 80, 0],
          y: [0, -60, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -left-40 top-0 h-162.5 w-162.5 rounded-full bg-blue-500/30 blur-[180px]"
      />

      {/* Right Glow */}
      <motion.div
        animate={{
          x: [0, -70, 0],
          y: [0, 50, 0],
        }}
        transition={{
          duration: 24,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -right-40 top-20 h-150 w-150 rounded-full bg-indigo-500/25 blur-[180px]"
      />

      {/* Bottom Glow */}
      <motion.div
        animate={{
          y: [0, -40, 0],
          x: [0, 40, 0],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -bottom-62.5 left-1/2 h-137.5 w-137.5 -translate-x-1/2 rounded-full bg-cyan-400/25 blur-[180px]"
      />

      {/* Extra Purple */}
      <motion.div
        animate={{
          x: [0, 50, 0],
          y: [0, 40, 0],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute left-1/3 top-40 h-87.5 w-87.5 rounded-full bg-violet-500/20 blur-[150px]"
      />
    </div>
  );
}
