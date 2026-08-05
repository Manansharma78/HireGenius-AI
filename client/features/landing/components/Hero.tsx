"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { TypeAnimation } from "react-type-animation";

import DashboardPreview from "./DashboardPreview";


import {
  fadeLeft,
  fadeRight,
  fadeUp,
  floating,
} from "../../../animation/variants";


export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-white">
      {/* ================= Background ================= */}

      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-0 top-20 h-112.5 w-112.5 rounded-full bg-blue-500/20 blur-[130px]" />

        <div className="absolute right-0 top-40 h-125 w-125 rounded-full bg-indigo-500/20 blur-[140px]" />

        <div className="absolute bottom-0 left-1/2 h-87.5 w-87.5 -translate-x-1/2 rounded-full bg-cyan-400/20 blur-[120px]" />
      </div>

      {/* ================= Hero ================= */}

      <div className="mx-auto flex min-h-[92vh] max-w-7xl flex-col items-center justify-between gap-16 px-6 py-24 lg:flex-row">
        {/* LEFT */}

        <motion.div
          variants={fadeLeft}
          initial="hidden"
          animate="visible"
          className="flex-1"
        >
          {/* Badge */}

          <motion.div
            variants={fadeUp}
            className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-5 py-2 text-sm font-medium text-blue-700 shadow-sm"
          >
            🚀 AI Powered Recruitment Platform
          </motion.div>

          {/* Heading */}

          <h1 className="mt-8 text-6xl font-black leading-[1.05] text-slate-900 md:text-7xl">
            Find Your
            <br />
            <span className="bg-linear-to-r from-blue-600 via-indigo-500 to-cyan-500 bg-clip-text text-transparent">
              Dream Job
            </span>
            <br />
            with AI
          </h1>

          {/* Animated Text */}

          <div className="mt-6 h-12 text-2xl font-semibold text-blue-600">
            <TypeAnimation
              sequence={[
                "Resume Analysis",
                2000,

                "ATS Optimization",
                2000,

                "Interview Preparation",
                2000,

                "AI Job Matching",
                2000,
              ]}
              wrapper="span"
              speed={45}
              repeat={Infinity}
            />
          </div>

          {/* Description */}

          <p className="mt-8 max-w-2xl text-xl leading-9 text-slate-600">
            Build ATS-friendly resumes, practice AI interviews, connect with
            recruiters, and land your dream job using intelligent recruitment
            tools.
          </p>

          {/* Buttons */}

          <div className="mt-12 flex flex-wrap gap-5">
            <Link
              href="/register"
              className="rounded-2xl bg-linear-to-r from-blue-600 to-indigo-600 px-8 py-4 font-semibold text-white shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
            >
              Get Started
            </Link>

            <Link
              href="/features"
              className="rounded-2xl border border-slate-300 bg-white px-8 py-4 font-semibold text-slate-700 transition-all duration-300 hover:border-blue-600 hover:text-blue-600 hover:shadow-lg"
            >
              Watch Demo
            </Link>
          </div>

          {/* Stats */}

          <div className="mt-16 flex flex-wrap gap-12">
            <div>
              <h2 className="text-4xl font-bold text-slate-900">10K+</h2>
              <p className="text-slate-500">Students</p>
            </div>

            <div>
              <h2 className="text-4xl font-bold text-slate-900">250+</h2>
              <p className="text-slate-500">Recruiters</p>
            </div>

            <div>
              <h2 className="text-4xl font-bold text-slate-900">95%</h2>
              <p className="text-slate-500">Success Rate</p>
            </div>
          </div>
        </motion.div>

        {/* RIGHT */}
        {/* RIGHT */}

        <motion.div
          variants={fadeRight}
          initial="hidden"
          animate="visible"
          className="flex flex-1 justify-center lg:justify-end"
        >
          <motion.div
            animate={{
              y: [0, -15, 0],
              rotate: [0, 1.2, 0, -1.2, 0],
              scale: [1, 1.01, 1],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              repeatType: "mirror",
              ease: "easeInOut",
            }}
          >
            <DashboardPreview />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
