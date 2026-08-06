"use client";

import CountUp from "react-countup";
import { Briefcase, CalendarDays, Sparkles, TrendingUp } from "lucide-react";

export default function DashboardPreview() {
  return (
    <div
      className="
    group
    relative
    w-full
    max-w-xl
    overflow-hidden
    rounded-[32px]
    border
    border-white/40
    bg-white/70
    backdrop-blur-3xl
    shadow-[0_35px_100px_rgba(37,99,235,0.18)]
    transition-all
    duration-500
    hover:-translate-y-2
    hover:scale-[1.02]
    hover:shadow-[0_45px_120px_rgba(59,130,246,0.28)]
  "
    >
      {/* Gradient Border Glow */}
      <div className="absolute inset-0 rounded-[32px] bg-gradient-to-br from-blue-500/10 via-transparent to-cyan-400/10 pointer-events-none" />
      {/* Browser Header */}
      <div className="flex items-center justify-between border-b border-slate-200/70 px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-red-400"></div>
          <div className="h-3 w-3 rounded-full bg-yellow-400"></div>
          <div className="h-3 w-3 rounded-full bg-green-400"></div>
        </div>

        <h2 className="font-semibold text-slate-700">HireGenius AI</h2>

        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
          Live
        </span>
      </div>

      <div className="relative z-10 space-y-6 p-6">
        {/* Welcome */}
        <div>
          <h3 className="text-xl font-bold text-slate-900">Welcome Back 👋</h3>

          <p className="text-sm text-slate-500">
            Your career dashboard is looking great today.
          </p>
        </div>

        {/* Resume Card */}
        <div className="rounded-3xl bg-linear-to-r from-blue-600 via-indigo-600 to-cyan-500 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Resume Score</p>

              <h2 className="mt-2 text-5xl font-bold">
                <CountUp end={92} duration={2} />%
              </h2>
            </div>

            <Sparkles size={36} />
          </div>

          {/* Progress */}

          <div className="mt-6 h-3 rounded-full bg-white/30">
            <div className="h-3 w-[92%] rounded-full bg-white"></div>
          </div>

          <div className="mt-3 flex items-center gap-2 text-sm">
            <TrendingUp size={16} />

            <span>+12% from last week</span>
          </div>
        </div>

        {/* Stats */}

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Applications</p>

            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              <CountUp end={26} />
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">AI Match</p>

            <h2 className="mt-2 text-3xl font-bold text-green-600">
              <CountUp end={96} />%
            </h2>
          </div>
        </div>

        {/* Recent Applications */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center gap-2">
            <Briefcase size={18} />

            <h3 className="font-semibold">Recent Applications</h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span>Google</span>

              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700">
                Applied
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span>Microsoft</span>

              <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs text-yellow-700">
                Interview
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span>Amazon</span>

              <span className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-700">
                Review
              </span>
            </div>
          </div>
        </div>

        {/* Upcoming Interview */}

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <div>
            <p className="text-sm text-slate-500">Upcoming Interview</p>

            <h3 className="mt-2 font-semibold">Tomorrow • 10:30 AM</h3>
          </div>

          <CalendarDays className="text-blue-600" size={34} />
        </div>
      </div>
    </div>
  );
}
