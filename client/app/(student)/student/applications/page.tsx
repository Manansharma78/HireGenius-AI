"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import StudentLayout from "@/components/layouts/StudentLayout";
import api from "@/lib/api";
import axios from "axios";
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  RefreshCw,
  Search,
  X,
  XCircle,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";

type JobDetails = {
  _id: string;
  title: string;
  company: string;
  location: string;
  workMode: string;
  employmentType: string;
  description?: string;
};

type Application = {
  _id: string;
  jobId: string | JobDetails | null;
  status: string;
  appliedAt?: string;
  coverLetter?: string;
  resumeUrl?: string;
  createdAt?: string;
  updatedAt?: string;
};

type Filter =
  | "All"
  | "Active"
  | "Shortlisted"
  | "Interview"
  | "Selected"
  | "Rejected"
  | "Withdrawn";

const statusStyles: Record<string, string> = {
  Applied: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
  "Under Review":
    "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  Shortlisted:
    "bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400",
  "Interview Scheduled":
    "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400",
  Selected:
    "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
  Rejected: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
  Withdrawn: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-400",
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message || fallback;
  }

  return fallback;
}

function getJob(application: Application): JobDetails | null {
  if (!application.jobId || typeof application.jobId === "string") {
    return null;
  }

  return application.jobId;
}

function getApplicationDate(application: Application): string {
  const date = application.appliedAt ?? application.createdAt;

  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusIcon(status: string) {
  switch (status) {
    case "Selected":
      return <CheckCircle2 size={15} />;
    case "Rejected":
      return <XCircle size={15} />;
    case "Interview Scheduled":
      return <CalendarDays size={15} />;
    case "Withdrawn":
      return <X size={15} />;
    default:
      return <Clock size={15} />;
  }
}

function isActiveStatus(status: string): boolean {
  return [
    "Applied",
    "Under Review",
    "Shortlisted",
    "Interview Scheduled",
  ].includes(status);
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [withdrawing, setWithdrawing] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedApplication, setSelectedApplication] =
    useState<Application | null>(null);

  const fetchApplications = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/applications/my");
      const payload = response.data;

      const list: Application[] = Array.isArray(payload)
        ? payload
        : (payload.applications ?? payload.data ?? []);

      setApplications(list);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Unable to load your applications."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // Intentional asynchronous data-fetching effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchApplications();
  }, [fetchApplications]);

  const filteredApplications = useMemo(() => {
    let result = [...applications];

    if (filter === "Active") {
      result = result.filter((item) => isActiveStatus(item.status));
    } else if (filter === "Shortlisted") {
      result = result.filter((item) => item.status === "Shortlisted");
    } else if (filter === "Interview") {
      result = result.filter((item) => item.status === "Interview Scheduled");
    } else if (filter !== "All") {
      result = result.filter((item) => item.status === filter);
    }

    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter((item) => {
        const job = getJob(item);

        return (
          job?.title?.toLowerCase().includes(query) ||
          job?.company?.toLowerCase().includes(query) ||
          job?.location?.toLowerCase().includes(query)
        );
      });
    }

    return result.sort(
      (a, b) =>
        new Date(b.appliedAt ?? b.createdAt ?? 0).getTime() -
        new Date(a.appliedAt ?? a.createdAt ?? 0).getTime(),
    );
  }, [applications, filter, search]);

  const stats = useMemo(
    () => ({
      total: applications.length,
      active: applications.filter((item) => isActiveStatus(item.status)).length,
      shortlisted: applications.filter((item) => item.status === "Shortlisted")
        .length,
      interviews: applications.filter(
        (item) => item.status === "Interview Scheduled",
      ).length,
      selected: applications.filter((item) => item.status === "Selected")
        .length,
    }),
    [applications],
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchApplications();
  };

  const handleWithdraw = async (application: Application) => {
    if (withdrawing) return;

    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application?",
    );

    if (!confirmed) return;

    try {
      setWithdrawing(application._id);
      setError("");
      setSuccess("");

      await api.patch(`/applications/my/${application._id}/withdraw`);

      setApplications((previous) =>
        previous.map((item) =>
          item._id === application._id
            ? { ...item, status: "Withdrawn" }
            : item,
        ),
      );

      setSelectedApplication(null);
      setSuccess("Your application has been withdrawn.");
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Unable to withdraw your application."));
    } finally {
      setWithdrawing(null);
    }
  };

  const filters: Filter[] = [
    "All",
    "Active",
    "Shortlisted",
    "Interview",
    "Selected",
    "Rejected",
    "Withdrawn",
  ];

  return (
    <StudentLayout>
      <div className="min-h-full bg-slate-50/70 dark:bg-slate-950">
        <main className="mx-auto max-w-[1800px] space-y-8 p-5 sm:p-6 lg:p-8 xl:p-10">
          {/* Header */}
          <section>
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 dark:bg-blue-500/10">
                  <BriefcaseBusiness size={14} />
                  Application Tracker
                </div>

                <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  My Applications
                </h1>

                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  Track your applications and stay updated on your hiring
                  journey.
                </p>
              </div>

              <button
                onClick={() => void handleRefresh()}
                disabled={refreshing}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </section>

          {/* Error */}
          {error && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
              <span>{error}</span>
              <button
                onClick={() => void handleRefresh()}
                className="font-bold"
              >
                Retry
              </button>
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="flex items-center gap-2 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400">
              <CheckCircle2 size={17} />
              {success}
              <button
                onClick={() => setSuccess("")}
                className="ml-auto"
                aria-label="Dismiss message"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Statistics */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {[
              {
                label: "Total Applications",
                value: stats.total,
                icon: FileText,
                color: "blue",
              },
              {
                label: "Active Applications",
                value: stats.active,
                icon: Clock,
                color: "amber",
              },
              {
                label: "Shortlisted",
                value: stats.shortlisted,
                icon: CheckCircle2,
                color: "purple",
              },
              {
                label: "Interviews",
                value: stats.interviews,
                icon: CalendarDays,
                color: "indigo",
              },
              {
                label: "Selected",
                value: stats.selected,
                icon: CheckCircle2,
                color: "green",
              },
            ].map((stat) => {
              const Icon = stat.icon;

              const colors: Record<string, string> = {
                blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
                amber:
                  "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
                purple:
                  "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
                indigo:
                  "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400",
                green:
                  "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400",
              };

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors[stat.color]}`}
                    >
                      <Icon size={19} />
                    </div>
                    <span className="text-2xl font-black text-slate-900 dark:text-white">
                      {stat.value}
                    </span>
                  </div>
                  <p className="mt-4 text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </section>

          {/* Search and filters */}
          <section className="space-y-4 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by job title, company or location..."
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {filters.map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    filter === item
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>

          {/* Applications */}
          <section>
            <div className="mb-5">
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                Your Applications
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredApplications.length} applications found
              </p>
            </div>

            {loading ? (
              <div className="grid gap-5 xl:grid-cols-2">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-48 animate-pulse rounded-3xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900"
                  />
                ))}
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-white/10 dark:bg-slate-900">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                  <BriefcaseBusiness size={28} />
                </div>

                <h3 className="mt-5 text-lg font-black text-slate-900 dark:text-white">
                  {applications.length === 0
                    ? "No applications yet"
                    : "No matching applications"}
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  {applications.length === 0
                    ? "Your submitted job applications will appear here. Explore available opportunities and start applying."
                    : "Try another search term or change the selected status filter."}
                </p>

                {applications.length === 0 && (
                  <a
                    href="/student/jobs"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20"
                  >
                    Explore Jobs
                    <ArrowUpRight size={16} />
                  </a>
                )}
              </div>
            ) : (
              <div className="grid gap-5 xl:grid-cols-2">
                {filteredApplications.map((application) => {
                  const job = getJob(application);
                  const statusClass =
                    statusStyles[application.status] ?? statusStyles.Applied;

                  return (
                    <div
                      key={application._id}
                      className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-white/10 dark:bg-slate-900"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10">
                            <Building2 size={22} />
                          </div>

                          <div>
                            <h3 className="font-black text-slate-900 dark:text-white">
                              {job?.title ?? "Job details unavailable"}
                            </h3>
                            <p className="mt-1 text-sm font-medium text-slate-500">
                              {job?.company ?? "Company unavailable"}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${statusClass}`}
                        >
                          {getStatusIcon(application.status)}
                          {application.status}
                        </span>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-slate-500">
                        {job?.location && (
                          <span className="flex items-center gap-1.5">
                            <BriefcaseBusiness size={14} />
                            {job.location}
                          </span>
                        )}

                        <span className="flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          Applied {getApplicationDate(application)}
                        </span>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-white/10">
                        <button
                          onClick={() => setSelectedApplication(application)}
                          className="text-sm font-bold text-blue-600 transition hover:text-blue-700 dark:text-blue-400"
                        >
                          View Details
                        </button>

                        {isActiveStatus(application.status) && (
                          <button
                            onClick={() => void handleWithdraw(application)}
                            disabled={withdrawing === application._id}
                            className="rounded-xl border border-red-200 px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-500/20 dark:hover:bg-red-500/10"
                          >
                            {withdrawing === application._id
                              ? "Withdrawing..."
                              : "Withdraw"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Application details modal */}
      {selectedApplication && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-5 backdrop-blur-sm"
          onClick={() => setSelectedApplication(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl dark:bg-slate-900"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wider text-blue-600">
                  Application Details
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                  {getJob(selectedApplication)?.title ??
                    "Job details unavailable"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {getJob(selectedApplication)?.company ??
                    "Company unavailable"}
                </p>
              </div>

              <button
                onClick={() => setSelectedApplication(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-5 dark:bg-white/5">
              <p className="text-xs font-semibold text-slate-400">
                CURRENT APPLICATION STATUS
              </p>
              <div className="mt-3 flex items-center gap-2">
                <span
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${statusStyles[selectedApplication.status] ?? statusStyles.Applied}`}
                >
                  {getStatusIcon(selectedApplication.status)}
                  {selectedApplication.status}
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-white/10">
                <span className="text-sm text-slate-500">Company</span>
                <span className="text-sm font-bold text-slate-800 dark:text-white">
                  {getJob(selectedApplication)?.company ?? "Unavailable"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-white/10">
                <span className="text-sm text-slate-500">Location</span>
                <span className="text-sm font-bold text-slate-800 dark:text-white">
                  {getJob(selectedApplication)?.location ?? "Unavailable"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-white/10">
                <span className="text-sm text-slate-500">Work Mode</span>
                <span className="text-sm font-bold text-slate-800 dark:text-white">
                  {getJob(selectedApplication)?.workMode ?? "Unavailable"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-500">Applied On</span>
                <span className="text-sm font-bold text-slate-800 dark:text-white">
                  {getApplicationDate(selectedApplication)}
                </span>
              </div>
            </div>

            {selectedApplication.coverLetter && (
              <div className="mt-6">
                <h3 className="font-bold text-slate-900 dark:text-white">
                  Cover Letter
                </h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-500 dark:text-slate-400">
                  {selectedApplication.coverLetter}
                </p>
              </div>
            )}

            {selectedApplication.resumeUrl && (
              <a
                href={selectedApplication.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-blue-600 dark:text-blue-400"
              >
                <FileText size={16} />
                View Submitted Resume
                <ArrowUpRight size={15} />
              </a>
            )}

            <div className="mt-8 flex gap-3">
              <button
                onClick={() => setSelectedApplication(null)}
                className="flex-1 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 dark:border-white/10 dark:text-slate-300"
              >
                Close
              </button>

              {isActiveStatus(selectedApplication.status) && (
                <button
                  onClick={() => void handleWithdraw(selectedApplication)}
                  disabled={withdrawing === selectedApplication._id}
                  className="flex-1 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  {withdrawing === selectedApplication._id
                    ? "Withdrawing..."
                    : "Withdraw Application"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}
