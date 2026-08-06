"use client";

import { motion } from "framer-motion";
import { roadmapSteps } from "../data/Roadmap";

export default function CareerRoadmap() {
  return (
    <section id="roadmap" className="scroll-mt-24 py-32">
      <div className="mx-auto max-w-7xl px-6">
        {/* Heading */}

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-20 text-center"
        >
          <h2 className="text-5xl font-black text-slate-900">
            Your AI Career Roadmap
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-xl text-slate-500">
            Let AI guide your learning journey from your current skills to your
            dream job.
          </p>
        </motion.div>

        {/* Timeline */}

        <div className="relative mx-auto max-w-4xl">
          {/* Vertical Line */}

          <div className="absolute left-8 top-0 h-full w-1 rounded-full bg-blue-200"></div>

          <div className="space-y-10">
            {roadmapSteps.map((step, index) => {
              const Icon = step.icon;

              return (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, x: -40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.1,
                  }}
                  className="relative flex items-start gap-8"
                >
                  {/* Circle */}

                  <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-xl">
                    <Icon size={28} />
                  </div>

                  {/* Card */}

                  <div className="group relative flex-1 overflow-hidden rounded-3xl border border-white/30 bg-white/70 p-6 backdrop-blur-xl shadow-lg transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] hover:shadow-[0_30px_70px_rgba(37,99,235,0.25)]">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-cyan-500/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <h3 className="text-2xl font-bold">{step.title}</h3>

                    <p className="mt-3 text-slate-600">{step.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
