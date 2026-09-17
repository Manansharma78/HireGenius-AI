"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Search,
  Moon,
  Sun,
  UserCircle2,
  ChevronDown,
  Sparkles,
  CheckCircle2,
  Briefcase,
} from "lucide-react";

export default function TopNavbar() {
  const [darkMode, setDarkMode] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setDarkMode(isDark);
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;

    setDarkMode(newMode);

    if (newMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-[76px] items-center justify-between border-b border-slate-200/70 bg-white/75 px-6 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/75">
      {/* Background glow */}
      <div className="pointer-events-none absolute left-1/3 top-0 h-20 w-40 rounded-full bg-blue-500/5 blur-3xl" />

      {/* Search */}
      <div className="relative z-10 w-full max-w-xl">
        <Search
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="text"
          placeholder="Search jobs, resumes, applications..."
          className="hg-focus w-full rounded-2xl border border-slate-200/80 bg-slate-50/80 py-3 pl-11 pr-12 text-sm text-slate-900 shadow-sm outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 hover:bg-white focus:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:border-blue-500/30 dark:focus:bg-white/10"
        />

        <div className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-400 shadow-sm sm:block dark:border-white/10 dark:bg-slate-900">
          Ctrl K
        </div>
      </div>

      {/* Right side */}
      <div className="relative z-10 ml-4 flex items-center gap-2">
        {/* AI indicator */}
        <motion.div
          whileHover={{ scale: 1.04 }}
          className="mr-2 hidden items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 lg:flex dark:border-blue-500/20 dark:bg-blue-500/10"
        >
          <Sparkles size={14} />
          AI Active
        </motion.div>

        {/* Notifications */}
        <div className="relative">
          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setProfileOpen(false);
            }}
            className="relative rounded-xl border border-slate-200/70 bg-slate-50/80 p-3 text-slate-600 shadow-sm transition-all hover:border-blue-200 hover:bg-white hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
          >
            <Bell size={19} />

            {/* Notification dot */}
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500 dark:border-slate-950" />
          </motion.button>

          <AnimatePresence>
            {notificationsOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                className="absolute right-0 mt-3 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 dark:border-white/10">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">
                      Notifications
                    </h3>

                    <p className="text-xs text-slate-500">
                      Your latest updates
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-600 dark:bg-blue-500/10">
                    2 New
                  </span>
                </div>

                <div className="space-y-1 p-2">
                  <div className="flex gap-3 rounded-xl p-3 transition hover:bg-slate-50 dark:hover:bg-white/5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10">
                      <CheckCircle2 size={18} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Resume analysis completed
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Your ATS score is 92%.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3 rounded-xl p-3 transition hover:bg-slate-50 dark:hover:bg-white/5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10">
                      <Briefcase size={18} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        New job matches
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        5 jobs match your profile.
                      </p>
                    </div>
                  </div>
                </div>

                <button className="w-full border-t border-slate-100 px-4 py-3 text-center text-xs font-semibold text-blue-600 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5">
                  View all notifications
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Theme */}
        <motion.button
          whileHover={{ y: -2, rotate: 8 }}
          whileTap={{ scale: 0.94 }}
          onClick={toggleDarkMode}
          className="rounded-xl border border-slate-200/70 bg-slate-50/80 p-3 text-slate-600 shadow-sm transition-all hover:border-blue-200 hover:bg-white hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
          title="Toggle theme"
        >
          <AnimatePresence mode="wait" initial={false}>
            {darkMode ? (
              <motion.div
                key="sun"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
              >
                <Sun size={19} />
              </motion.div>
            ) : (
              <motion.div
                key="moon"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
              >
                <Moon size={19} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Profile */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2 rounded-2xl border border-blue-100 bg-blue-50/70 p-1.5 pr-3 shadow-sm transition-all hover:border-blue-200 hover:shadow-md dark:border-blue-500/20 dark:bg-blue-500/10"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md">
              <UserCircle2 size={23} />
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                Student
              </p>

              <p className="text-[10px] text-emerald-600">Online</p>
            </div>

            <ChevronDown size={15} className="hidden text-slate-400 sm:block" />
          </motion.button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                className="absolute right-0 mt-3 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-white/10 dark:bg-slate-900"
              >
                <div className="mb-2 rounded-xl bg-gradient-to-r from-blue-50 to-cyan-50 p-3 dark:from-blue-500/10 dark:to-cyan-500/10">
                  <p className="font-bold text-slate-900 dark:text-white">
                    Student Account
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Manage your HireGenius profile
                  </p>
                </div>

                <button
                  onClick={() => {
                    setProfileOpen(false);
                    window.location.href = "/student/profile";
                  }}
                  className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-white/5"
                >
                  View Profile
                </button>

                <button
                  onClick={() => {
                    setProfileOpen(false);
                    window.location.href = "/student/settings";
                  }}
                  className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-white/5"
                >
                  Settings
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
