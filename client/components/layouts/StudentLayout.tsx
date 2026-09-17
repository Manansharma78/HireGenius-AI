"use client";

import { ReactNode, useState } from "react";
import { motion } from "framer-motion";
import { Menu, Bell, UserCircle2 } from "lucide-react";

import Sidebar from "./Sidebar";
import TopNavbar from "./TopNavbar";
import MobileSidebar from "./MobileSidebar";

interface StudentLayoutProps {
  children: ReactNode;
}

export default function StudentLayout({ children }: StudentLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* =====================================================
          DESKTOP SIDEBAR
      ===================================================== */}

      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* =====================================================
          MOBILE SIDEBAR
      ===================================================== */}

      <MobileSidebar
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* =====================================================
          MAIN APPLICATION
      ===================================================== */}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* =================================================
            MOBILE HEADER
        ================================================= */}

        <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/80 lg:hidden">
          {/* Left side */}
          <div className="flex items-center">
            {/* Menu */}
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 shadow-sm transition hover:border-blue-200 hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </motion.button>

            {/* Logo */}
            <div className="ml-3 flex items-center gap-2">
              <div className="hg-gradient flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-md">
                <span className="text-sm font-black">H</span>
              </div>

              <div>
                <p className="text-sm font-black text-slate-900 dark:text-white">
                  HireGenius
                </p>

                <p className="text-[10px] font-medium text-slate-400">
                  AI Recruitment
                </p>
              </div>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Notification */}
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.92 }}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 shadow-sm transition hover:border-blue-200 hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
              aria-label="Notifications"
            >
              <Bell size={18} />

              {/* Notification indicator */}
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500 dark:border-slate-950" />
            </motion.button>

            {/* Profile */}
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.92 }}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md"
              aria-label="Profile"
            >
              <UserCircle2 size={21} />
            </motion.button>
          </div>
        </div>

        {/* =================================================
            DESKTOP NAVBAR
        ================================================= */}

        <div className="hidden lg:block">
          <TopNavbar />
        </div>

        {/* =================================================
            PAGE CONTENT
        ================================================= */}

        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="min-w-0 flex-1 overflow-x-hidden"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
