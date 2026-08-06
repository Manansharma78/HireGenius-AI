"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";

export default function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-24 py-32">
      <div className="mx-auto max-w-7xl px-6">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mx-auto mb-20 max-w-3xl text-center"
        >
          <h2 className="text-5xl font-black text-slate-900">
            Choose Your Plan
          </h2>

          <p className="mt-6 text-xl leading-8 text-slate-500">
            Start free and unlock unlimited AI-powered career tools with Premium
            whenever you're ready.
          </p>
        </motion.div>

        {/* Pricing Cards */}

        <div className="grid gap-8 lg:grid-cols-2">
          {/* ================= FREE ================= */}

          <motion.div
            whileHover={{
              y: -10,
              scale: 1.02,
            }}
            transition={{ duration: 0.3 }}
            className="rounded-3xl border border-slate-200 bg-white p-10 shadow-xl"
          >
            <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
              FREE
            </span>

            <h3 className="mt-8 text-5xl font-black text-slate-900">₹0</h3>

            <p className="mt-2 text-slate-500">
              Perfect for students getting started.
            </p>

            <div className="mt-10 space-y-4">
              {[
                "2 AI Resume Builds / month",
                "2 ATS Resume Scans / month",
                "1 AI Career Roadmap / month",
                "2 AI Job Matches / month",
                "Basic Resume Analytics",
                "Apply to Jobs",
                "Email Notifications",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <Check size={18} className="text-green-600" />

                  <span className="text-slate-700">{item}</span>
                </div>
              ))}
            </div>

            <button className="mt-10 w-full rounded-2xl border border-blue-600 py-4 font-semibold text-blue-600 transition-all duration-300 hover:bg-blue-600 hover:text-white">
              Get Started Free
            </button>
          </motion.div>

          {/* ================= PREMIUM ================= */}

          <motion.div
            whileHover={{
              y: -10,
              scale: 1.03,
            }}
            transition={{ duration: 0.3 }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-500 p-10 text-white shadow-[0_25px_70px_rgba(37,99,235,0.35)]"
          >
            {/* Glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-cyan-300/10" />

            <div className="relative z-10">
              <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold backdrop-blur-md">
                ⭐ MOST POPULAR
              </span>

              <h3 className="mt-8 text-5xl font-black">₹299</h3>

              <p className="mt-2 text-blue-100">per month</p>

              <p className="mt-6 text-white/90">
                Everything in Free, plus unlimited AI features.
              </p>

              <div className="mt-10 space-y-4">
                {[
                  "Unlimited AI Resume Builder",
                  "Unlimited ATS Analysis",
                  "Unlimited Career Roadmaps",
                  "Unlimited AI Job Matching",
                  "Advanced Resume Analytics",
                  "Priority AI Processing",
                  "Unlimited Job Applications",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <Check size={18} className="text-white" />

                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <button className="mt-10 w-full rounded-2xl bg-white py-4 font-semibold text-blue-700 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
                Go Premium
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
