"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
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
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { logoutStudent } from "@/lib/auth";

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

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logoutStudent();
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  };

  return (
    <motion.aside
      initial={{ x: -40, opacity: 0 }}
      animate={{
        x: 0,
        opacity: 1,
        width: collapsed ? 88 : 280,
      }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="sticky top-0 flex h-screen shrink-0 flex-col overflow-hidden border-r border-slate-200/70 bg-white/80 shadow-[8px_0_40px_rgba(15,23,42,0.06)] backdrop-blur-2xl"
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-blue-400/10 blur-3xl" />

      {/* Logo */}
      <div className="relative flex items-center justify-between border-b border-slate-200/70 px-5 py-6">
        <Link
          href="/student/dashboard"
          className="flex min-w-0 items-center gap-3"
        >
          <motion.div
            whileHover={{ rotate: 5, scale: 1.05 }}
            className="hg-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg shadow-blue-500/20"
          >
            <Sparkles size={22} />
          </motion.div>

          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="min-w-0"
            >
              <h1 className="truncate text-lg font-black tracking-tight text-slate-900">
                HireGenius
              </h1>

              <p className="truncate text-xs font-medium text-slate-500">
                AI Recruitment
              </p>
            </motion.div>
          )}
        </Link>

        {/* Collapse button */}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-7 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-md transition-colors hover:text-blue-600"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </motion.button>
      </div>

      {/* Navigation */}
      <nav className="relative flex-1 space-y-2 overflow-y-auto px-3 py-6">
        {!collapsed && (
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
            Workspace
          </p>
        )}

        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              title={collapsed ? item.name : undefined}
              className="relative block"
            >
              {active && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500 shadow-lg shadow-blue-500/20"
                  transition={{
                    type: "spring",
                    stiffness: 400,
                    damping: 30,
                  }}
                />
              )}

              <motion.div
                whileHover={{
                  x: active ? 0 : 3,
                }}
                whileTap={{ scale: 0.98 }}
                className={`relative z-10 flex items-center ${
                  collapsed ? "justify-center" : "gap-3"
                } rounded-2xl px-3 py-3.5 transition-colors ${
                  active
                    ? "text-white"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-blue-600"
                }`}
              >
                <Icon
                  size={20}
                  strokeWidth={active ? 2.4 : 2}
                  className="shrink-0"
                />

                {!collapsed && (
                  <span className="text-sm font-semibold">{item.name}</span>
                )}

                {!collapsed && active && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="ml-auto h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* AI Assistant card */}
      {!collapsed && (
        <div className="px-3 pb-3">
          <motion.div
            whileHover={{ y: -2 }}
            className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-indigo-50 to-cyan-50 p-4"
          >
            <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-blue-400/20 blur-2xl" />

            <div className="relative flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md">
                <Sparkles size={17} />
              </div>

              <div>
                <p className="text-xs font-bold text-slate-900">
                  AI Career Assistant
                </p>

                <p className="mt-1 text-[11px] leading-4 text-slate-500">
                  Get personalized career insights.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* User / Logout */}
      <div className="border-t border-slate-200/70 p-3">
        <div
          className={`flex items-center ${
            collapsed ? "justify-center" : "gap-3"
          } rounded-2xl bg-slate-50/80 p-3`}
        >
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 font-bold text-white shadow-md">
            M
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
          </div>

          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-900">
                Student
              </p>

              <p className="text-[11px] font-medium text-emerald-600">
                ● Online
              </p>
            </div>
          )}

          {!collapsed && (
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={handleLogout}
              disabled={loggingOut}
              title="Logout"
              className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
            >
              <LogOut size={18} />
            </motion.button>
          )}
        </div>

        {collapsed && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLogout}
            disabled={loggingOut}
            title="Logout"
            className="mt-2 flex w-full items-center justify-center rounded-xl p-3 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
          >
            <LogOut size={19} />
          </motion.button>
        )}
      </div>
    </motion.aside>
  );
}
