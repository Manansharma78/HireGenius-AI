"use client";

import { ReactNode, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import api from "@/lib/api";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  FileText,
  // CalendarDays,
  ChartNoAxesCombined,
  // Building2,
  // Settings,
  LogOut,
  Menu,
  X,
  Sparkles,
  ChevronRight,
  Bell,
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


const navigation = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        href: "/recruiter/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "RECRUITMENT",
    items: [
      {
        label: "Job Management",
        href: "/recruiter/jobs",
        icon: BriefcaseBusiness,
      },
      {
        label: "Applications",
        href: "/recruiter/applications",
        icon: FileText,
      },
      {
        label: "Candidates",
        href: "/recruiter/candidates",
        icon: Users,
      },
    ],
  },
];


export default function RecruiterLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const isAuthPage =
    pathname === "/recruiter/register" || pathname === "/recruiter/login";

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await api.get("/notifications/recruiter");
      setUnreadCount(response.data.unreadCount ?? 0);
    } catch {
      // Keep the existing count if the request fails.
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await api.get("/notifications/recruiter");
      setNotifications(response.data.notifications ?? []);
      setUnreadCount(response.data.unreadCount ?? 0);
    } catch (error) {
      console.error("Unable to fetch notifications:", error);
    }
  }, []);

  useEffect(() => {
    if (isAuthPage) return;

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
  }, [isAuthPage, fetchUnreadCount]);

  const toggleNotifications = () => {
    const nextState = !notificationOpen;
    setNotificationOpen(nextState);

    if (nextState) {
      void fetchNotifications();
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/recruiter/${id}/read`);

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
      await api.patch("/notifications/recruiter/read-all");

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
    router.push(notification.link || "/recruiter/applications");
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await api.post("/recruiter/auth/logout");
    } catch {
      // Continue to login even if logout request fails.
    } finally {
      router.replace("/recruiter/login");
      router.refresh();
    }
  };

  if (isAuthPage) {
    return <>{children}</>;
  }

  const sidebar = (
    <aside className="flex h-full w-[260px] flex-col border-r border-slate-200 bg-white dark:border-white/10 dark:bg-slate-950">
      <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6 dark:border-white/10">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/20">
          <Sparkles size={21} />
        </div>

        <div>
          <h1 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
            HireGenius<span className="text-blue-600">.</span>
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[2px] text-slate-400">
            Recruiter Portal
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.5px] text-slate-400">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== "/recruiter/dashboard" &&
                    pathname.startsWith(`${item.href}/`));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold transition ${
                      active
                        ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon size={18} />
                      {item.label}
                    </span>

                    {active && <ChevronRight size={16} />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-100 p-4 dark:border-white/10">
        <button
          onClick={() => void handleLogout()}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-500/10"
        >
          <LogOut size={18} />
          {loggingOut ? "Signing out..." : "Sign Out"}
        </button>

        <div className="mt-3 rounded-xl bg-slate-50 p-3 dark:bg-white/5">
          <p className="text-xs font-bold text-slate-700 dark:text-white">
            HireGenius AI
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            Recruit smarter. Hire better.
          </p>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-40 lg:block">
        {sidebar}
      </div>

      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/90 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-xs text-slate-400">Recruiter Workspace</p>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {navigation
                  .flatMap((group) => group.items)
                  .find(
                    (item) =>
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`),
                  )?.label ?? "Recruiter Portal"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={toggleNotifications}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
                aria-label="Notifications"
              >
                <Bell size={21} />

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-950">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <>
                  <button
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setNotificationOpen(false)}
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
                              <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500">
                                {!notification.isRead ? null : (
                                  <span className="block h-2 w-2 rounded-full bg-slate-200 dark:bg-slate-700" />
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-slate-800 dark:text-white">
                                  {notification.title}
                                </p>
                                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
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

                    <div className="border-t border-slate-100 px-4 py-3 dark:border-white/10">
                      <button
                        onClick={() => {
                          setNotificationOpen(false);
                          router.push("/recruiter/applications");
                        }}
                        className="w-full text-center text-xs font-bold text-blue-600 hover:text-blue-700"
                      >
                        View Applications
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-slate-800 dark:text-white">
                Recruiter
              </p>
              <p className="text-xs text-slate-400">Workspace</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-cyan-500 text-sm font-black text-white">
              R
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-76px)]">{children}</main>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          />

          <div className="absolute inset-y-0 left-0">
            {sidebar}
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-5 rounded-lg p-2 text-slate-500"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
