"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { TypeAnimation } from "react-type-animation";

import AuroraBackground from "@/components/effects/AuroraBackground";
import DashboardPreview from "./DashboardPreview";
import Spotlight from "@/components/effects/Spotlight";

import { fadeLeft, fadeRight, fadeUp } from "../../../animation/variants";
import GridPattern from "@/components/effects/GridPattern";
import FloatingOrbs from "@/components/effects/FloatingOrbs";
import CountUp from "react-countup";

export default function Hero() {
  return (
    <section
      id="home"
      className="scroll-mt-24 relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-cyan-50"
    >
      {/* Premium Background */}
      <AuroraBackground />
      <Spotlight />
      <GridPattern />
      <FloatingOrbs />

      {/* Hero */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-between gap-16 px-6 py-24 lg:flex-row">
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
            className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50/80 px-5 py-2 text-sm font-medium text-blue-700 shadow-sm backdrop-blur-md"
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
                "Apply For Jobs",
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
            Build ATS-friendly resumes,connect with recruiters, and land your
            dream job using intelligent recruitment tools.
          </p>

          {/* Buttons */}
          <div className="mt-12 flex flex-wrap gap-5">
            <Link
              href="/register"
              className="rounded-2xl bg-linear-to-r from-blue-600 to-indigo-600 px-8 py-4 font-semibold text-white shadow-xl transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:shadow-2xl"
            >
              Create Free Account
            </Link>

            <button
              onClick={() => {
                document.getElementById("features")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="rounded-2xl border border-slate-300 bg-white/80 px-8 py-4 font-semibold text-slate-700 backdrop-blur-md transition-all duration-300 hover:border-blue-600 hover:text-blue-600 hover:shadow-lg"
            >
              Explore Features
            </button>
          </div>

          {/* Stats */}
          <div className="mt-16 flex flex-wrap gap-12">
            <div>
              <h2 className="text-4xl font-bold text-slate-900">
                <CountUp end={10000} duration={2.5} separator="," />+
              </h2>
              <p className="text-slate-500">Students</p>
            </div>

            <div>
              <h2 className="text-4xl font-bold text-slate-900">
                <CountUp end={250} duration={2.5} />+
              </h2>
              <p className="text-slate-500">Recruiters</p>
            </div>

            <div>
              <h2 className="text-4xl font-bold text-slate-900">
                <CountUp end={95} duration={2.5} />%
              </h2>
              <p className="text-slate-500">Success Rate</p>
            </div>
          </div>
        </motion.div>

        {/* RIGHT */}
        <motion.div
          variants={fadeRight}
          initial="hidden"
          animate="visible"
          className="flex flex-1 justify-center lg:justify-end"
        >
          <motion.div
            initial={{ rotateX: 0, rotateY: 0 }}
            whileHover={{
              rotateX: -8,
              rotateY: 8,
              scale: 1.04,
            }}
            animate={{
              y: [0, -15, 0],
            }}
            transition={{
              y: {
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
              },
              rotateX: {
                duration: 0.35,
              },
              rotateY: {
                duration: 0.35,
              },
              scale: {
                duration: 0.35,
              },
            }}
            style={{
              transformStyle: "preserve-3d",
            }}
          >
            <DashboardPreview />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
