"use client";

import { motion } from "framer-motion";

export default function FloatingOrbs() {
  return (
    <>
      <motion.div
        animate={{
          x: [0, 60, 0],
          y: [0, -40, 0],
        }}
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute left-20 top-32 h-24 w-24 rounded-full bg-blue-400/30 blur-xl"
      />

      <motion.div
        animate={{
          x: [0, -50, 0],
          y: [0, 50, 0],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute right-24 top-60 h-32 w-32 rounded-full bg-indigo-400/30 blur-2xl"
      />

      <motion.div
        animate={{
          y: [0, -60, 0],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-20 left-1/2 h-20 w-20 -translate-x-1/2 rounded-full bg-cyan-400/30 blur-xl"
      />
    </>
  );
}
