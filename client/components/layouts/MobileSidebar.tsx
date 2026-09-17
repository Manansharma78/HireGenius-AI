"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  ScanSearch,
  Briefcase,
  Route,
  ClipboardList,
  User,
  Settings,
  LogOut,
  Sparkles,
  X,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    href: "/student/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Resume Builder",
    href: "/student/resume",
    icon: FileText,
  },
  {
    name: "ATS Scanner",
    href: "/student/ats",
    icon: ScanSearch,
  },
  {
    name: "Job Matching",
    href: "/student/jobs",
    icon: Briefcase,
  },
  {
    name: "Career Roadmap",
    href: "/student/roadmap",
    icon: Route,
  },
  {
    name: "Applications",
    href: "/student/applications",
    icon: ClipboardList,
  },
  {
    name: "Profile",
    href: "/student/profile",
    icon: User,
  },
  {
    name: "Settings",
    href: "/student/settings",
    icon: Settings,
  },
];

interface MobileSidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function MobileSidebar({ open, onClose }: MobileSidebarProps) {
  const pathname = usePathname();

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm lg:hidden"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{
              type: "spring",
              stiffness: 320,
              damping: 30,
            }}
            className="fixed inset-y-0 left-0 z-[60] flex w-[290px] flex-col overflow-hidden border-r border-white/10 bg-white/95 shadow-2xl backdrop-blur-2xl dark:bg-slate-950/95 lg:hidden"
          >
            {/* Ambient glow */}
            <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl" />

            {/* Header */}
            <div className="relative flex items-center justify-between border-b border-slate-200/70 px-5 py-5 dark:border-white/10">
              <Link
                href="/student/dashboard"
                onClick={onClose}
                className="flex items-center gap-3"
              >
                <div className="hg-gradient flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-lg shadow-blue-500/20">
                  <Sparkles size={22} />
                </div>

                <div>
                  <h1 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
                    HireGenius
                  </h1>

                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    AI Recruitment
                  </p>
                </div>
              </Link>

              <motion.button
                whileHover={{ scale: 1.08, rotate: 5 }}
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-white/10"
                aria-label="Close menu"
              >
                <X size={20} />
              </motion.button>
            </div>

            {/* Navigation */}
            <nav className="relative flex-1 space-y-2 overflow-y-auto px-3 py-6">
              <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Workspace
              </p>

              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onClose}
                    className="relative block"
                  >
                    {active && (
                      <motion.div
                        layoutId="mobile-sidebar-active"
                        className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500 shadow-lg shadow-blue-500/20"
                      />
                    )}

                    <motion.div
                      whileTap={{ scale: 0.97 }}
                      className={`relative z-10 flex items-center gap-3 rounded-2xl px-4 py-3.5 ${
                        active
                          ? "text-white"
                          : "text-slate-600 hover:bg-slate-100 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-white/5"
                      }`}
                    >
                      <Icon size={20} strokeWidth={active ? 2.4 : 2} />

                      <span className="text-sm font-semibold">{item.name}</span>

                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
                      )}
                    </motion.div>
                  </Link>
                );
              })}
            </nav>

            {/* AI assistant */}
            <div className="px-3 pb-3">
              <div className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-indigo-50 to-cyan-50 p-4 dark:border-blue-500/10 dark:from-blue-500/10 dark:via-indigo-500/10 dark:to-cyan-500/10">
                <div className="relative flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md">
                    <Sparkles size={17} />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      AI Career Assistant
                    </p>

                    <p className="mt-1 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
                      Get personalized career insights.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* User */}
            <div className="border-t border-slate-200/70 p-3 dark:border-white/10">
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-white/5">
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 font-bold text-white shadow-md">
                  M
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-950" />
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Student
                  </p>

                  <p className="text-[11px] font-medium text-emerald-600">
                    ● Online
                  </p>
                </div>

                <button
                  className="ml-auto rounded-xl p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                  aria-label="Logout"
                >
                  <LogOut size={18} />
                </button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
