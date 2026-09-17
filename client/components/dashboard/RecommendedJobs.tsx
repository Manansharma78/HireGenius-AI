"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Briefcase,
  MapPin,
  Sparkles,
  Star,
} from "lucide-react";

const jobs = [
  {
    company: "TechNova",
    role: "Frontend Developer",
    location: "Bangalore, India",
    type: "Full-time",
    salary: "₹8–12 LPA",
    match: 96,
    skills: ["React", "Next.js", "TypeScript"],
    logo: "TN",
    gradient: "from-blue-600 to-cyan-500",
  },
  {
    company: "CloudSphere",
    role: "Full Stack Developer",
    location: "Remote, India",
    type: "Full-time",
    salary: "₹10–15 LPA",
    match: 92,
    skills: ["Node.js", "MongoDB", "React"],
    logo: "CS",
    gradient: "from-violet-600 to-indigo-500",
  },
  {
    company: "DataForge",
    role: "Software Engineer",
    location: "Hyderabad, India",
    type: "Full-time",
    salary: "₹9–14 LPA",
    match: 89,
    skills: ["Java", "Spring Boot", "SQL"],
    logo: "DF",
    gradient: "from-emerald-500 to-teal-500",
  },
];

export default function RecommendedJobs() {
  return (
    <section className="space-y-5">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Sparkles size={16} className="text-blue-600" />

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              AI Matching
            </span>
          </div>

          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Recommended Jobs
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Opportunities selected based on your skills and profile.
          </p>
        </div>

        <Link
          href="/student/jobs"
          className="group inline-flex items-center gap-2 text-sm font-bold text-blue-600 transition hover:text-blue-700"
        >
          View all jobs
          <ArrowUpRight
            size={16}
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      {/* Jobs */}
      <div className="grid gap-5 lg:grid-cols-3">
        {jobs.map((job, index) => (
          <motion.div
            key={job.company}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: index * 0.1,
              duration: 0.45,
              ease: "easeOut",
            }}
            whileHover={{
              y: -7,
              rotateX: 1.5,
              rotateY: -1,
            }}
            className="hg-3d-card group"
          >
            <div className="relative h-full overflow-hidden rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-slate-900">
              {/* Background glow */}
              <div
                className={`pointer-events-none absolute -right-16 -top-16 h-36 w-36 rounded-full bg-blue-500/10 blur-3xl transition-all duration-500 group-hover:scale-150 group-hover:opacity-80`}
              />

              {/* Company + bookmark */}
              <div className="relative flex items-start justify-between">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${job.gradient} text-sm font-black text-white shadow-lg`}
                >
                  {job.logo}
                </div>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-400 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 dark:border-white/10 dark:bg-white/5"
                  aria-label={`Save ${job.role}`}
                >
                  <Bookmark size={17} />
                </motion.button>
              </div>

              {/* Job title */}
              <div className="relative mt-6">
                <p className="text-xs font-semibold text-slate-400">
                  {job.company}
                </p>

                <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  {job.role}
                </h3>
              </div>

              {/* Details */}
              <div className="relative mt-4 space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin size={14} />
                  {job.location}
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Briefcase size={14} />
                  {job.type}
                </div>

                <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {job.salary}
                </div>
              </div>

              {/* Skills */}
              <div className="relative mt-5 flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              {/* AI Match */}
              <div className="relative mt-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-3 dark:border-blue-500/10 dark:bg-blue-500/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
                      <Sparkles size={13} />
                    </div>

                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      AI Match
                    </span>
                  </div>

                  <span className="text-sm font-black text-blue-600">
                    {job.match}%
                  </span>
                </div>

                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-blue-100 dark:bg-blue-950">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${job.match}%` }}
                    transition={{
                      delay: 0.4 + index * 0.1,
                      duration: 1,
                      ease: "easeOut",
                    }}
                    className="hg-gradient h-full rounded-full"
                  />
                </div>
              </div>

              {/* Button */}
              <Link
                href="/student/jobs"
                className="group/button mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white transition-all hover:bg-blue-600 dark:bg-white dark:text-slate-900 dark:hover:bg-blue-500 dark:hover:text-white"
              >
                View Opportunity
                <ArrowUpRight
                  size={16}
                  className="transition-transform group-hover/button:-translate-y-0.5 group-hover/button:translate-x-0.5"
                />
              </Link>

              {/* Featured badge */}
              {index === 0 && (
                <div className="absolute right-5 top-5 flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[9px] font-bold text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                  <Star size={10} fill="currentColor" />
                  Top Match
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
