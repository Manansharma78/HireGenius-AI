"use client";

import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";

type Props = {
  title: string;
  value: string;
  color: string;
};

export default function StatsCard({ title, value, color }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{
        y: -8,
        scale: 1.025,
        rotateX: 2,
        rotateY: -2,
      }}
      whileTap={{ scale: 0.98 }}
      transition={{
        duration: 0.35,
        ease: "easeOut",
      }}
      className="hg-3d-card hg-glow group relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.07)] dark:border-white/10 dark:bg-slate-900"
    >
      {/* Background glow */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-blue-500/10 blur-3xl transition-all duration-500 group-hover:bg-cyan-400/20" />

      {/* Top row */}
      <div className="relative flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          {title}
        </p>

        <motion.div
          whileHover={{ rotate: 8, scale: 1.1 }}
          className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 text-blue-600 shadow-sm dark:from-blue-500/10 dark:to-cyan-500/10"
        >
          <TrendingUp size={19} />
        </motion.div>
      </div>

      {/* Value */}
      <div className="relative mt-5 flex items-end justify-between">
        <h2 className={`text-4xl font-black tracking-tight ${color}`}>
          {value}
        </h2>

        <span className="mb-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
          +8.2%
        </span>
      </div>

      {/* Progress */}
      <div className="relative mt-5">
        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "72%" }}
            transition={{
              delay: 0.3,
              duration: 1,
              ease: "easeOut",
            }}
            className="hg-gradient h-full rounded-full"
          />
        </div>
      </div>

      {/* Bottom text */}
      <p className="relative mt-3 text-xs font-medium text-slate-400">
        Compared with your previous activity
      </p>
    </motion.div>
  );
}
