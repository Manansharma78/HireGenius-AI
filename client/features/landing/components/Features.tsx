"use client";

import { motion } from "framer-motion";
import { features } from "../data/Features";

export default function Features() {
  return (
    <section
      id="features"
      className="relative py-32 bg-gradient-to-b from-white via-slate-50 to-white"
    >
      <div className="mx-auto max-w-7xl px-6">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mb-20 text-center"
        >
          <h2 className="text-5xl font-black text-slate-900">
            Everything You Need
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-xl text-slate-500">
            Build resumes, analyze skills, generate career roadmaps and land
            your dream job with AI.
          </p>
        </motion.div>

        {/* Feature Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.1,
                }}
                viewport={{ once: true }}
                whileHover={{
                  y: -10,
                  scale: 1.03,
                }}
                className={`group relative overflow-hidden rounded-3xl border border-white/30 bg-white/70 p-8 backdrop-blur-xl shadow-lg transition-all duration-300 hover:shadow-2xl ${
                  feature.large ? "md:col-span-2 lg:col-span-2" : ""
                }`}
              >
                {/* Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-cyan-400/10 opacity-0 transition duration-500 group-hover:opacity-100" />

                <div className="relative z-10">
                  {/* Icon */}
                  <motion.div
                    whileHover={{
                      rotate: 8,
                      scale: 1.1,
                    }}
                    className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg"
                  >
                    <Icon size={32} />
                  </motion.div>

                  {/* Title */}
                  <h3 className="text-2xl font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  {/* Description */}
                  <p className="mt-4 leading-8 text-slate-600">
                    {feature.description}
                  </p>

                  {/* AI Career Roadmap Preview */}
                  {feature.large && (
                    <div className="mt-8 space-y-4 rounded-2xl bg-slate-50 p-5">
                      <div className="flex items-center justify-between">
                        <span>HTML & CSS</span>
                        <span className="text-green-500">✓</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span>JavaScript</span>
                        <span className="text-green-500">✓</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span>React</span>
                        <span className="text-yellow-500">⏳</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span>Next.js</span>
                        <span className="text-slate-400">○</span>
                      </div>

                      <div className="mt-4 h-2 rounded-full bg-slate-200">
                        <div className="h-2 w-2/3 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500"></div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
