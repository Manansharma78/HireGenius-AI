"use client";

import { ReactNode, useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Menu, Bell, UserCircle2, CheckCheck, Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

import Sidebar from "./Sidebar";
import TopNavbar from "./TopNavbar";
import MobileSidebar from "./MobileSidebar";

interface StudentLayoutProps {
  children: ReactNode;
}

interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export default function StudentLayout({ children }: StudentLayoutProps) {
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await api.get("/notifications/student");

      setNotifications(response.data.notifications ?? []);
      setUnreadCount(response.data.unreadCount ?? 0);
    } catch (error) {
      console.error("Unable to fetch student notifications:", error);
    }
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await api.get("/notifications/student");
      setUnreadCount(response.data.unreadCount ?? 0);
    } catch {
      // Preserve the current count if the request fails.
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

  const toggleNotifications = () => {
    const nextState = !notificationOpen;
    setNotificationOpen(nextState);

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
      console.error("Unable to mark all notifications as read:", error);
    }
  };

  const handleNotificationClick = async (notification: NotificationItem) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    setNotificationOpen(false);
    router.push(notification.link || "/applications");
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* DESKTOP SIDEBAR */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* MOBILE SIDEBAR */}
      <MobileSidebar
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* MAIN APPLICATION */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* MOBILE HEADER */}
        <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/80 lg:hidden">
          <div className="flex items-center">
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 shadow-sm transition hover:border-blue-200 hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </motion.button>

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

          {/* MOBILE ACTIONS */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.92 }}
                onClick={toggleNotifications}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 shadow-sm transition hover:border-blue-200 hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                aria-label="Notifications"
              >
                <Bell size={18} />

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </motion.button>

              {notificationOpen && (
                <NotificationDropdown
                  notifications={notifications}
                  unreadCount={unreadCount}
                  onMarkAll={markAllAsRead}
                  onClick={handleNotificationClick}
                  onClose={() => setNotificationOpen(false)}
                />
              )}
            </div>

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

        {/* DESKTOP NAVBAR */}
        <div className="hidden lg:block">
          <TopNavbar />
        </div>

        {/* PAGE CONTENT */}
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

function NotificationDropdown({
  notifications,
  unreadCount,
  onMarkAll,
  onClick,
  onClose,
}: {
  notifications: NotificationItem[];
  unreadCount: number;
  onMarkAll: () => void;
  onClick: (notification: NotificationItem) => void;
  onClose: () => void;
}) {
  return (
    <>
      <button
        className="fixed inset-0 z-40 cursor-default"
        onClick={onClose}
        aria-label="Close notifications"
      />

      <div className="absolute right-0 z-50 mt-3 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 dark:border-white/10">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Notifications
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {unreadCount} unread notifications
            </p>
          </div>

          <button
            onClick={onMarkAll}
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
              <Bell className="mx-auto mb-3 text-slate-300" size={30} />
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
                onClick={() => onClick(notification)}
                className={`w-full border-b border-slate-100 px-4 py-4 text-left transition hover:bg-slate-50 dark:border-white/5 dark:hover:bg-white/5 ${
                  !notification.isRead ? "bg-blue-50/60 dark:bg-blue-500/5" : ""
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
                    <p className="text-sm font-bold text-slate-800 dark:text-white">
                      {notification.title}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {notification.message}
                    </p>

                    <p className="mt-2 flex items-center gap-1 text-[10px] text-slate-400">
                      <Clock size={11} />
                      {new Date(notification.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </>
  );
}
