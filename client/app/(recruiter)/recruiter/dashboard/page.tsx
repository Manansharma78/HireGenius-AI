"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import axios from "axios";
import {
  BriefcaseBusiness,
  Users,
  FileText,
  UserCheck,
  Plus,
  ArrowUpRight,
  Clock,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Activity,
} from "lucide-react";

type Job = {
  _id: string;
  title: string;
  company?: string;
  location?: string;
  isActive?: boolean;
  createdAt?: string;
};

type Person = {
  _id?: string;
  fullName?: string;
  name?: string;
  email?: string;
};

type Application = {
  _id: string;
  status: string;
  appliedAt?: string;
  createdAt?: string;
  jobId?: string | Job | null;
  studentId?: string | Person | null;
};

type ApiList<T> = {
  data?: T[];
  jobs?: T[];
  applications?: T[];
};

function extractList<T>(response: unknown, key: "jobs" | "applications"): T[] {
  if (Array.isArray(response)) return response as T[];

  if (response && typeof response === "object") {
    const payload = response as ApiList<T>;
    const list = payload[key] ?? payload.data;

    if (Array.isArray(list)) return list;
  }

  return [];
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      error.message ||
      "Unable to load dashboard data."
    );
  }

  return "Unable to load dashboard data.";
}

function getJob(application: Application): Job | null {
  if (!application.jobId || typeof application.jobId === "string") {
    return null;
  }

  return application.jobId;
}

function getPerson(application: Application): Person | null {
  if (!application.studentId || typeof application.studentId === "string") {
    return null;
  }

  return application.studentId;
}

function getDate(date?: string): string {
  if (!date) return "Recently";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const statusColors: Record<string, string> = {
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

export default function RecruiterDashboardPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const [jobsResponse, applicationsResponse] = await Promise.all([
        api.get("/recruiter/jobs"),
        api.get("/recruiter/applications"),
      ]);

      setJobs(extractList<Job>(jobsResponse.data, "jobs"));
      setApplications(
        extractList<Application>(applicationsResponse.data, "applications"),
      );
      setError("");
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // Intentional asynchronous dashboard data-fetching effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchDashboard();
  }, [fetchDashboard]);

  const stats = useMemo(() => {
    const activeJobs = jobs.filter((job) => job.isActive !== false).length;

    return {
      totalJobs: jobs.length,
      activeJobs,
      totalApplications: applications.length,
      shortlisted: applications.filter(
        (application) => application.status === "Shortlisted",
      ).length,
      interviews: applications.filter(
        (application) => application.status === "Interview Scheduled",
      ).length,
      selected: applications.filter(
        (application) => application.status === "Selected",
      ).length,
      underReview: applications.filter(
        (application) => application.status === "Under Review",
      ).length,
    };
  }, [jobs, applications]);

  const recentApplications = useMemo(
    () =>
      [...applications]
        .sort(
          (a, b) =>
            new Date(b.appliedAt ?? b.createdAt ?? 0).getTime() -
            new Date(a.appliedAt ?? a.createdAt ?? 0).getTime(),
        )
        .slice(0, 6),
    [applications],
  );

  const recentJobs = useMemo(
    () =>
      [...jobs]
        .sort(
          (a, b) =>
            new Date(b.createdAt ?? 0).getTime() -
            new Date(a.createdAt ?? 0).getTime(),
        )
        .slice(0, 5),
    [jobs],
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboard();
  };

  const statCards = [
    {
      label: "Total Jobs",
      value: stats.totalJobs,
      description: `${stats.activeJobs} active listings`,
      icon: BriefcaseBusiness,
      color: "blue",
    },
    {
      label: "Applications",
      value: stats.totalApplications,
      description: "Applications received",
      icon: FileText,
      color: "purple",
    },
    {
      label: "Shortlisted",
      value: stats.shortlisted,
      description: "Candidates shortlisted",
      icon: UserCheck,
      color: "green",
    },
    {
      label: "Interviews",
      value: stats.interviews,
      description: "Interviews scheduled",
      icon: CalendarDays,
      color: "amber",
    },
  ];

  const iconColors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    purple:
      "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
    green:
      "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400",
    amber:
      "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  };

  return (
    <div className="min-h-full bg-slate-50/70 p-5 dark:bg-slate-950 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1800px] space-y-8">
        {/* Header */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <Activity size={14} />
              Recruitment Overview
            </div>

            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Recruiter Dashboard
            </h1>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Manage your hiring pipeline and discover top talent.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => void handleRefresh()}
              disabled={refreshing}
              className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              href="/recruiter/jobs/create"
              className="flex h-11 items-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-cyan-500 px-5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5"
            >
              <Plus size={17} />
              Post a Job
            </Link>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
            <span className="flex items-center gap-2">
              <AlertCircle size={17} />
              {error}
            </span>

            <button onClick={() => void handleRefresh()} className="font-bold">
              Retry
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconColors[stat.color]}`}
                  >
                    <Icon size={22} />
                  </div>

                  <span className="text-3xl font-black text-slate-900 dark:text-white">
                    {loading ? "—" : stat.value}
                  </span>
                </div>

                <h3 className="mt-5 text-sm font-bold text-slate-800 dark:text-white">
                  {stat.label}
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </section>

        {/* Secondary metrics */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock size={17} />
              Under Review
            </div>
            <p className="mt-3 text-2xl font-black text-slate-900 dark:text-white">
              {loading ? "—" : stats.underReview}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle2 size={17} />
              Selected Candidates
            </div>
            <p className="mt-3 text-2xl font-black text-slate-900 dark:text-white">
              {loading ? "—" : stats.selected}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BriefcaseBusiness size={17} />
              Active Job Listings
            </div>
            <p className="mt-3 text-2xl font-black text-slate-900 dark:text-white">
              {loading ? "—" : stats.activeJobs}
            </p>
          </div>
        </section>

        {/* Recent applications */}
        <section className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:p-6">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Recent Applications
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Latest candidates applying to your jobs
              </p>
            </div>

            <Link
              href="/recruiter/applications"
              className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              View All
              <ArrowUpRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-white/5"
                />
              ))}
            </div>
          ) : recentApplications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center dark:border-white/10">
              <Users size={30} className="mx-auto text-slate-400" />
              <h3 className="mt-3 font-bold text-slate-900 dark:text-white">
                No applications yet
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Applications will appear here when candidates apply to your
                jobs.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-bold uppercase tracking-wide text-slate-400 dark:border-white/10">
                    <th className="pb-4">Candidate</th>
                    <th className="pb-4">Position</th>
                    <th className="pb-4">Applied On</th>
                    <th className="pb-4">Status</th>
                    <th className="pb-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {recentApplications.map((application) => {
                    const person = getPerson(application);
                    const job = getJob(application);

                    return (
                      <tr
                        key={application._id}
                        className="border-b border-slate-50 last:border-0 dark:border-white/5"
                      >
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-xs font-black text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                              {(person?.fullName ?? person?.name ?? "C")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div>
                              <p className="text-sm font-bold text-slate-800 dark:text-white">
                                {person?.fullName ??
                                  person?.name ??
                                  "Candidate"}
                              </p>
                              <p className="text-xs text-slate-400">
                                {person?.email ?? "Email unavailable"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                          {job?.title ?? "Job details unavailable"}
                        </td>

                        <td className="py-4 text-xs text-slate-500">
                          {getDate(
                            application.appliedAt ?? application.createdAt,
                          )}
                        </td>

                        <td className="py-4">
                          <span
                            className={`inline-flex rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${statusColors[application.status] ?? statusColors.Applied}`}
                          >
                            {application.status}
                          </span>
                        </td>

                        <td className="py-4">
                          <Link
                            href={`/recruiter/applications/${application._id}`}
                            className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
                          >
                            Review
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent jobs */}
        <section className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:p-6">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Your Recent Jobs
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Manage your published opportunities
              </p>
            </div>

            <Link
              href="/recruiter/jobs"
              className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              Manage Jobs
              <ArrowUpRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-white/5"
                />
              ))}
            </div>
          ) : recentJobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center dark:border-white/10">
              <BriefcaseBusiness size={30} className="mx-auto text-slate-400" />
              <h3 className="mt-3 font-bold text-slate-900 dark:text-white">
                No jobs posted yet
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Publish your first job to start receiving applications.
              </p>

              <Link
                href="/recruiter/jobs/create"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white"
              >
                <Plus size={16} />
                Create Job
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentJobs.map((job) => (
                <div
                  key={job._id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-100 p-4 transition hover:bg-slate-50 dark:border-white/5 dark:hover:bg-white/5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                      <BriefcaseBusiness size={18} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                        {job.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        {job.location ?? "Location not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                        job.isActive === false
                          ? "bg-slate-100 text-slate-500 dark:bg-white/10"
                          : "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400"
                      }`}
                    >
                      {job.isActive === false ? "Inactive" : "Active"}
                    </span>

                    <Link
                      href={`/recruiter/jobs/${job._id}`}
                      className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Manage
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
