"use client";

import { motion } from "framer-motion";

function SkeletonBox({ className = "" }: { className?: string }) {
  return (
    <div
      className={`hg-shimmer rounded-2xl bg-slate-200/70 dark:bg-white/10 ${className}`}
    />
  );
}

export default function DashboardSkeleton() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50/70 dark:bg-slate-950">
      {/* Ambient background */}
      <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-blue-400/5 blur-3xl" />

      <div className="pointer-events-none absolute right-0 top-96 h-96 w-96 rounded-full bg-cyan-400/5 blur-3xl" />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative mx-auto max-w-[1800px] space-y-10 p-5 sm:p-6 lg:p-8 xl:p-10"
      >
        {/* Welcome skeleton */}
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-200 to-slate-300 p-8 dark:from-slate-800 dark:to-slate-900 md:p-10">
          <div className="max-w-2xl space-y-5">
            <SkeletonBox className="h-7 w-44" />

            <SkeletonBox className="h-12 w-full max-w-xl" />

            <SkeletonBox className="h-5 w-full max-w-lg" />
            <SkeletonBox className="h-5 w-4/5 max-w-lg" />

            <SkeletonBox className="mt-6 h-12 w-48" />
          </div>

          {/* AI orb */}
          <div className="absolute right-10 top-1/2 hidden -translate-y-1/2 lg:block">
            <div className="flex h-40 w-40 items-center justify-center rounded-[2.5rem] bg-slate-300/70 dark:bg-slate-700/50">
              <div className="h-20 w-20 rounded-3xl bg-slate-200/80 dark:bg-slate-600/50" />
            </div>
          </div>
        </div>

        {/* Stats skeletons */}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <SkeletonBox className="h-4 w-28" />
                <SkeletonBox className="h-10 w-10 rounded-2xl" />
              </div>

              <SkeletonBox className="mt-5 h-10 w-24" />

              <SkeletonBox className="mt-5 h-2 w-full rounded-full" />

              <SkeletonBox className="mt-3 h-3 w-40" />
            </motion.div>
          ))}
        </div>

        {/* Quick actions */}
        <div>
          <SkeletonBox className="h-6 w-36" />
          <SkeletonBox className="mt-2 h-4 w-64" />

          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900"
              >
                <SkeletonBox className="h-14 w-14 rounded-2xl" />

                <SkeletonBox className="mt-7 h-5 w-36" />

                <SkeletonBox className="mt-3 h-4 w-full" />
                <SkeletonBox className="mt-2 h-4 w-4/5" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Recommended jobs */}
        <div>
          <div className="flex items-end justify-between">
            <div>
              <SkeletonBox className="h-6 w-44" />
              <SkeletonBox className="mt-2 h-4 w-72" />
            </div>

            <SkeletonBox className="hidden h-4 w-24 sm:block" />
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.05 }}
                className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900"
              >
                <div className="flex justify-between">
                  <SkeletonBox className="h-14 w-14 rounded-2xl" />
                  <SkeletonBox className="h-9 w-9 rounded-xl" />
                </div>

                <SkeletonBox className="mt-6 h-3 w-20" />
                <SkeletonBox className="mt-2 h-6 w-44" />

                <SkeletonBox className="mt-5 h-3 w-36" />
                <SkeletonBox className="mt-2 h-3 w-28" />
                <SkeletonBox className="mt-2 h-3 w-24" />

                <div className="mt-5 flex gap-2">
                  <SkeletonBox className="h-6 w-16 rounded-lg" />
                  <SkeletonBox className="h-6 w-20 rounded-lg" />
                  <SkeletonBox className="h-6 w-16 rounded-lg" />
                </div>

                <SkeletonBox className="mt-6 h-16 w-full rounded-2xl" />

                <SkeletonBox className="mt-5 h-11 w-full rounded-xl" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Activity */}
        <div>
          <SkeletonBox className="h-6 w-40" />
          <SkeletonBox className="mt-2 h-4 w-64" />

          <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200/70 bg-white dark:border-white/10 dark:bg-slate-900">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-4 border-b border-slate-100 p-5 last:border-0 dark:border-white/10"
              >
                <SkeletonBox className="h-11 w-11 shrink-0 rounded-2xl" />

                <div className="flex-1">
                  <SkeletonBox className="h-4 w-40" />
                  <SkeletonBox className="mt-2 h-3 w-64 max-w-full" />
                </div>

                <SkeletonBox className="hidden h-3 w-20 sm:block" />
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
