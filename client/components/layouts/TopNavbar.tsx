"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

import {
  Bell,
  Search,
  Moon,
  Sun,
  UserCircle2,
  ChevronDown,
  Sparkles,
  CheckCheck,
  Clock,
} from "lucide-react";

interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export default function TopNavbar() {
  const router = useRouter();

  const [darkMode, setDarkMode] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDarkMode(document.documentElement.classList.contains("dark"));
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await api.get("/notifications/student");

      setNotifications(response.data.notifications ?? []);
      setUnreadCount(response.data.unreadCount ?? 0);
    } catch (error) {
      console.error("Unable to fetch notifications:", error);
    }
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await api.get("/notifications/student");
      setUnreadCount(response.data.unreadCount ?? 0);
    } catch {
      // Preserve the current unread count.
    }
  }, []);

  useEffect(() => {
    const initialFetch = window.setTimeout(() => {
      void fetchUnreadCount();
    }, 0);

    const interval = window.setInterval(() => {
      void fetchUnreadCount();
    }, 30000);

    return () => {
      window.clearTimeout(initialFetch);
      window.clearInterval(interval);
    };
  }, [fetchUnreadCount]);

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

  const toggleNotifications = () => {
    const nextState = !notificationsOpen;

    setNotificationsOpen(nextState);
    setProfileOpen(false);

    if (nextState) {
      void fetchNotifications();
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/student/${id}/read`);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      console.error("Unable to mark notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/student/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true })),
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Unable to mark all as read:", error);
    }
  };

  const handleNotificationClick = async (notification: NotificationItem) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    setNotificationsOpen(false);
    router.push(notification.link || "/applications");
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
            onClick={toggleNotifications}
            className="relative rounded-xl border border-slate-200/70 bg-slate-50/80 p-3 text-slate-600 shadow-sm transition-all hover:border-blue-200 hover:bg-white hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
            aria-label="Notifications"
          >
            <Bell size={19} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-950">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {notificationsOpen && (
              <>
                <button
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setNotificationsOpen(false)}
                  aria-label="Close notifications"
                />

                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  className="absolute right-0 z-50 mt-3 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 dark:border-white/10">
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">
                        Notifications
                      </h3>

                      <p className="text-xs text-slate-500">
                        {unreadCount} unread notifications
                      </p>
                    </div>

                    <button
                      onClick={() => void markAllAsRead()}
                      disabled={unreadCount === 0}
                      className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-40"
                    >
                      <CheckCheck size={15} />
                      Mark all read
                    </button>
                  </div>

                  <div className="max-h-[380px] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-5 py-12 text-center">
                        <Bell
                          className="mx-auto mb-3 text-slate-300"
                          size={30}
                        />

                        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                          You&apos;re all caught up!
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          New notifications will appear here.
                        </p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <button
                          key={notification._id}
                          onClick={() =>
                            void handleNotificationClick(notification)
                          }
                          className={`w-full border-b border-slate-100 px-4 py-4 text-left transition hover:bg-slate-50 dark:border-white/5 dark:hover:bg-white/5 ${
                            !notification.isRead
                              ? "bg-blue-50/60 dark:bg-blue-500/5"
                              : ""
                          }`}
                        >
                          <div className="flex gap-3">
                            <span
                              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                notification.isRead
                                  ? "bg-slate-200 dark:bg-slate-700"
                                  : "bg-blue-500"
                              }`}
                            />

                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                {notification.title}
                              </p>

                              <p className="mt-1 text-xs leading-5 text-slate-500">
                                {notification.message}
                              </p>

                              <p className="mt-2 flex items-center gap-1 text-[10px] text-slate-400">
                                <Clock size={11} />
                                {new Date(
                                  notification.createdAt,
                                ).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setNotificationsOpen(false);
                      router.push("/applications");
                    }}
                    className="w-full border-t border-slate-100 px-4 py-3 text-center text-xs font-semibold text-blue-600 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5"
                  >
                    View Applications
                  </button>
                </motion.div>
              </>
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
                    router.push("/student/profile");
                  }}
                  className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-white/5"
                >
                  View Profile
                </button>

                <button
                  onClick={() => {
                    setProfileOpen(false);
                    router.push("/student/settings");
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
