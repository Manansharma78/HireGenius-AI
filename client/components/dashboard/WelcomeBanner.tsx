"use client";

import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  Target,
  FileText,
} from "lucide-react";

export default function WelcomeBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="hg-3d-card hg-glow relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-indigo-700 to-cyan-600 p-8 text-white shadow-2xl shadow-blue-500/20 md:p-10"
    >
      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-300/20 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />

      {/* Decorative grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative z-10 flex flex-col justify-between gap-10 lg:flex-row lg:items-center">
        {/* Left */}
        <div className="max-w-2xl">
          {/* AI status */}
          <motion.div
            initial={{ opacity: 0, x: -20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="relative mb-6 inline-flex items-center overflow-hidden rounded-2xl border border-cyan-300/20 bg-slate-950/70 px-4 py-2.5 shadow-[0_0_35px_rgba(34,211,238,0.12)] backdrop-blur-xl"
          >
            {/* Animated scanning light */}
            <motion.div
              className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-cyan-300/20 to-transparent"
              animate={{ x: [-80, 280] }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                ease: "linear",
                repeatDelay: 1,
              }}
            />

            {/* AI Core */}
            <div className="relative mr-3 flex h-7 w-7 items-center justify-center">
              {/* Outer rotating ring */}
              <motion.div
                className="absolute inset-0 rounded-full border border-cyan-300/40 border-t-cyan-300"
                animate={{ rotate: 360 }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />

              {/* Second ring */}
              <motion.div
                className="absolute inset-1 rounded-full border border-blue-400/30 border-b-blue-300"
                animate={{ rotate: -360 }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />

              {/* Core glow */}
              <motion.div
                className="h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_15px_5px_rgba(34,211,238,0.5)]"
                animate={{
                  scale: [1, 1.35, 1],
                  opacity: [0.8, 1, 0.8],
                }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />

              {/* Orbiting particle */}
              <motion.span
                className="absolute h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                animate={{
                  rotate: 360,
                }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{
                  transformOrigin: "14px 14px",
                }}
              />
            </div>

            {/* Text */}
            <div className="relative flex items-center gap-2">
              <span className="text-[11px] font-black tracking-[0.18em] text-white">
                HIREGENIUS
              </span>

              <span className="text-[10px] font-bold text-cyan-300">AI</span>

              <span className="h-1 w-1 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.9)]" />

              <motion.span
                animate={{ opacity: [0.45, 1, 0.45] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="text-[10px] font-semibold tracking-wider text-cyan-100"
              >
                INTELLIGENCE ACTIVE
              </motion.span>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
            className="text-sm font-semibold text-blue-100"
          >
            Welcome back 👋
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-2 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl"
          >
            Ready to land your
            <span className="block text-cyan-200">dream job?</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 }}
            className="mt-5 max-w-xl text-sm leading-6 text-blue-100 sm:text-base"
          >
            Build a stronger resume, improve your ATS score and let AI guide you
            toward opportunities that match your skills.
          </motion.p>

          {/* CTA */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            whileHover={{
              scale: 1.03,
              y: -2,
            }}
            whileTap={{ scale: 0.97 }}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 shadow-xl shadow-blue-950/20 transition-all hover:bg-blue-50"
          >
            Continue your journey
            <ArrowRight size={17} />
          </motion.button>
        </div>

        {/* Right AI panel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: 3 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{
            delay: 0.25,
            duration: 0.6,
            type: "spring",
            stiffness: 100,
          }}
          className="relative mx-auto w-full max-w-[280px] lg:mx-0"
        >
          {/* Main AI orb */}
          <motion.div
            animate={{
              y: [0, -8, 0],
              rotate: [0, 2, 0],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative mx-auto flex h-36 w-36 items-center justify-center rounded-[2.5rem] border border-white/20 bg-white/10 shadow-2xl shadow-cyan-950/20 backdrop-blur-xl"
          >
            <div className="absolute inset-4 rounded-[2rem] bg-gradient-to-br from-white/20 to-transparent" />

            <motion.div
              animate={{
                scale: [1, 1.08, 1],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-white to-cyan-100 text-blue-700 shadow-xl"
            >
              <Sparkles size={38} />
            </motion.div>
          </motion.div>

          {/* Floating stat cards */}
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -left-5 top-5 flex items-center gap-2 rounded-2xl border border-white/20 bg-white/15 px-3 py-2 shadow-xl backdrop-blur-xl"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400/20">
              <TrendingUp size={16} />
            </div>

            <div>
              <p className="text-[10px] text-blue-100">ATS Score</p>
              <p className="text-sm font-bold">92%</p>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{
              duration: 4.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -bottom-2 -right-4 flex items-center gap-2 rounded-2xl border border-white/20 bg-white/15 px-3 py-2 shadow-xl backdrop-blur-xl"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-300/20">
              <Target size={16} />
            </div>

            <div>
              <p className="text-[10px] text-blue-100">Match Rate</p>
              <p className="text-sm font-bold">96%</p>
            </div>
          </motion.div>

          {/* Small floating icon */}
          <motion.div
            animate={{
              rotate: [0, 8, -8, 0],
              y: [0, -4, 0],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -right-2 top-0 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/15 shadow-lg backdrop-blur-xl"
          >
            <FileText size={18} />
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
