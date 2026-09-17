"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  FileText,
  ScanSearch,
  Briefcase,
  Route,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

const actions = [
  {
    title: "Resume Builder",
    description: "Create a professional, ATS-friendly resume.",
    href: "/student/resume",
    icon: FileText,
    gradient: "from-blue-600 to-cyan-500",
    glow: "bg-blue-500/20",
  },
  {
    title: "ATS Scanner",
    description: "Analyze your resume and improve your ATS score.",
    href: "/student/ats",
    icon: ScanSearch,
    gradient: "from-violet-600 to-indigo-500",
    glow: "bg-violet-500/20",
  },
  {
    title: "Job Matching",
    description: "Discover opportunities matched to your skills.",
    href: "/student/jobs",
    icon: Briefcase,
    gradient: "from-emerald-500 to-teal-500",
    glow: "bg-emerald-500/20",
  },
  {
    title: "Career Roadmap",
    description: "Generate an AI-powered path toward your goals.",
    href: "/student/roadmap",
    icon: Route,
    gradient: "from-orange-500 to-pink-500",
    glow: "bg-orange-500/20",
  },
];

export default function QuickActions() {
  return (
    <section>
      {/* Section heading */}
      <div className="mb-5 flex items-end justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Sparkles size={16} className="text-blue-600" />

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              AI Workspace
            </span>
          </div>

          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Quick Actions
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Jump directly into your career tools.
          </p>
        </div>
      </div>

      {/* Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: index * 0.08,
                duration: 0.45,
                ease: "easeOut",
              }}
              whileHover={{
                y: -8,
                scale: 1.025,
                rotateX: 2,
                rotateY: -2,
              }}
              whileTap={{ scale: 0.97 }}
              className="hg-3d-card group"
            >
              <Link href={item.href} className="block h-full">
                <div className="relative h-full min-h-[220px] overflow-hidden rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] transition-all duration-300 dark:border-white/10 dark:bg-slate-900">
                  {/* Background glow */}
                  <div
                    className={`pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full ${item.glow} opacity-50 blur-3xl transition-all duration-500 group-hover:scale-150 group-hover:opacity-80`}
                  />

                  {/* Top row */}
                  <div className="relative flex items-start justify-between">
                    <motion.div
                      whileHover={{
                        scale: 1.08,
                        rotate: 5,
                      }}
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${item.gradient} text-white shadow-lg`}
                    >
                      <Icon size={27} />
                    </motion.div>

                    <motion.div
                      whileHover={{
                        x: 3,
                        y: -3,
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400 transition-colors group-hover:border-blue-200 group-hover:bg-blue-50 group-hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-500 dark:group-hover:bg-blue-500/10"
                    >
                      <ArrowUpRight size={17} />
                    </motion.div>
                  </div>

                  {/* Content */}
                  <div className="relative mt-7">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm leading-5 text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>

                  {/* Bottom indicator */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 overflow-hidden">
                    <motion.div
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "0%" }}
                      transition={{ duration: 0.4 }}
                      className={`h-full bg-gradient-to-r ${item.gradient}`}
                    />
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
