"use client";

import { motion } from "framer-motion";
import {
  FileText,
  ScanSearch,
  Briefcase,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Clock3,
} from "lucide-react";
import Link from "next/link";

const activities = [
  {
    title: "Resume updated",
    description: "You updated your primary resume.",
    time: "2 hours ago",
    icon: FileText,
    iconStyle: "bg-blue-50 text-blue-600 dark:bg-blue-500/10",
  },
  {
    title: "ATS analysis completed",
    description: "Your resume received an ATS score of 92%.",
    time: "5 hours ago",
    icon: ScanSearch,
    iconStyle: "bg-violet-50 text-violet-600 dark:bg-violet-500/10",
  },
  {
    title: "New job match found",
    description: "A new opportunity matches 96% of your profile.",
    time: "Yesterday",
    icon: Briefcase,
    iconStyle: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10",
  },
  {
    title: "AI career suggestion",
    description: "HireGenius generated a new career recommendation.",
    time: "Yesterday",
    icon: Sparkles,
    iconStyle: "bg-orange-50 text-orange-600 dark:bg-orange-500/10",
  },
];

export default function RecentActivity() {
  return (
    <section className="space-y-5">
      {/* Heading */}
      <div className="flex items-end justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Clock3 size={15} className="text-blue-600" />

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              Activity
            </span>
          </div>

          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Recent Activity
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Keep track of your latest career activity.
          </p>
        </div>

        <Link
          href="/student/profile"
          className="group hidden items-center gap-2 text-sm font-bold text-blue-600 sm:flex"
        >
          View profile
          <ArrowRight
            size={15}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      </div>

      {/* Activity container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="hg-3d-card overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_10px_35px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-slate-900"
      >
        <div className="divide-y divide-slate-100 dark:divide-white/10">
          {activities.map((activity, index) => {
            const Icon = activity.icon;

            return (
              <motion.div
                key={activity.title}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: index * 0.08,
                  duration: 0.4,
                }}
                whileHover={{
                  x: 4,
                }}
                className="group relative flex items-center gap-4 p-5 transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.03]"
              >
                {/* Timeline line */}
                {index !== activities.length - 1 && (
                  <div className="absolute bottom-0 left-[35px] top-[68px] w-px bg-slate-200 dark:bg-white/10" />
                )}

                {/* Icon */}
                <motion.div
                  whileHover={{
                    scale: 1.08,
                    rotate: 4,
                  }}
                  className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${activity.iconStyle}`}
                >
                  <Icon size={19} />
                </motion.div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {activity.title}
                    </h3>

                    <span className="text-[11px] font-medium text-slate-400">
                      {activity.time}
                    </span>
                  </div>

                  <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    {activity.description}
                  </p>
                </div>

                {/* Completion indicator */}
                <div className="hidden shrink-0 sm:block">
                  <CheckCircle2 size={18} className="text-emerald-500" />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4 dark:border-white/10 dark:bg-white/[0.02]">
          <Link
            href="/student/applications"
            className="group flex items-center justify-center gap-2 text-xs font-bold text-slate-500 transition-colors hover:text-blue-600 dark:text-slate-400"
          >
            View all activity
            <ArrowRight
              size={14}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
