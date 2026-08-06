"use client";

import { motion } from "framer-motion";

export default function Spotlight() {
  return (
    <>
      <motion.div
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.25, 0.5, 0.25],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute left-1/2 top-[-250px] -z-10 h-[900px] w-[900px] -translate-x-1/2 rounded-full bg-blue-500/20 blur-[180px]"
      />

      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.15, 0.3, 0.15],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute right-[-200px] top-20 -z-10 h-[600px] w-[600px] rounded-full bg-violet-500/20 blur-[170px]"
      />
    </>
  );
}
