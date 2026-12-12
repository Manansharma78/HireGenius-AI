"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import axios from "axios";
import {
  Plus,
  Search,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  Users,
  Pencil,
  Trash2,
  Power,
  RefreshCw,
  AlertCircle,
  Building2,
} from "lucide-react";

type Job = {
  _id: string;
  title: string;
  company: string;
  location: string;
  employmentType: string;
  workMode: string;
  experienceRequired: string;
  description: string;
  requiredSkills: string[];
  salaryMin?: number;
  salaryMax?: number;
  isActive: boolean;
  applicationDeadline?: string;
  createdAt?: string;
};

type Filter = "All" | "Active" | "Inactive";

function extractJobs(data: unknown): Job[] {
  if (Array.isArray(data)) return data as Job[];

  if (data && typeof data === "object") {
    const payload = data as {
      jobs?: Job[];
      data?: Job[];
    };

    return payload.jobs ?? payload.data ?? [];
  }

  return [];
}

function getError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message;
  }
  return "Something went wrong.";
}

function formatSalary(min?: number, max?: number) {
  if (!min && !max) return "Not disclosed";

  const format = (value: number) =>
    value >= 100000
      ? `₹${(value / 100000).toFixed(1)} LPA`
      : `₹${value.toLocaleString("en-IN")}`;

  if (min && max) return `${format(min)} – ${format(max)}`;
  return min ? `From ${format(min)}` : `Up to ${format(max!)}`;
}

export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [processing, setProcessing] = useState<string | null>(null);

  const fetchJobs = useCallback(async () => {
    try {
      const response = await api.get("/recruiter/jobs");
      setJobs(extractJobs(response.data));
      setError("");
    } catch (err: unknown) {
      setError(getError(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // Intentional asynchronous data-fetching effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchJobs();
  }, [fetchJobs]);

  const filteredJobs = useMemo(() => {
    let result = [...jobs];

    if (filter === "Active") {
      result = result.filter((job) => job.isActive);
    } else if (filter === "Inactive") {
      result = result.filter((job) => !job.isActive);
    }

    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter((job) =>
        [
          job.title,
          job.company,
          job.location,
          job.employmentType,
          ...(job.requiredSkills ?? []),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query),
      );
    }

    return result.sort(
      (a, b) =>
        new Date(b.createdAt ?? 0).getTime() -
        new Date(a.createdAt ?? 0).getTime(),
    );
  }, [jobs, filter, search]);

  const activeCount = jobs.filter((job) => job.isActive).length;
  const inactiveCount = jobs.length - activeCount;

  const handleToggle = async (job: Job) => {
    try {
      setProcessing(job._id);
      setError("");

      await api.patch(`/recruiter/jobs/${job._id}/toggle`);

      setJobs((previous) =>
        previous.map((item) =>
          item._id === job._id ? { ...item, isActive: !item.isActive } : item,
        ),
      );
    } catch (err: unknown) {
      setError(getError(err));
    } finally {
      setProcessing(null);
    }
  };

  const handleDelete = async (job: Job) => {
    const confirmed = window.confirm(
      `Delete "${job.title}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setProcessing(job._id);
      setError("");

      await api.delete(`/recruiter/jobs/${job._id}`);

      setJobs((previous) => previous.filter((item) => item._id !== job._id));
    } catch (err: unknown) {
      setError(getError(err));
    } finally {
      setProcessing(null);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchJobs();
  };

  return (
    <div className="min-h-full bg-slate-50/70 p-5 dark:bg-slate-950 sm:p-6 lg:p-8">
      <main className="mx-auto max-w-[1800px] space-y-8">
        {/* Header */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <BriefcaseBusiness size={14} />
              Recruitment
            </div>

            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              Job Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Create and manage your company&apos;s job opportunities.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => void handleRefresh()}
              disabled={refreshing}
              className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              href="/recruiter/jobs/create"
              className="flex h-11 items-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-cyan-500 px-5 text-sm font-bold text-white shadow-lg shadow-blue-500/20"
            >
              <Plus size={17} />
              Post a Job
            </Link>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10">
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
        <section className="grid gap-4 sm:grid-cols-3">
          {[
            {
              label: "Total Jobs",
              value: jobs.length,
              icon: BriefcaseBusiness,
              color: "blue",
            },
            {
              label: "Active Jobs",
              value: activeCount,
              icon: Building2,
              color: "green",
            },
            {
              label: "Inactive Jobs",
              value: inactiveCount,
              icon: Power,
              color: "amber",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            const colors: Record<string, string> = {
              blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
              green:
                "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400",
              amber:
                "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
            };

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors[stat.color]}`}
                  >
                    <Icon size={21} />
                  </div>
                  <span className="text-3xl font-black text-slate-900 dark:text-white">
                    {loading ? "—" : stat.value}
                  </span>
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-500">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </section>

        {/* Search and filters */}
        <section className="rounded-2xl border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-slate-900">
          <div className="flex flex-col justify-between gap-4 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search job title, location or skills..."
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </div>

            <div className="flex gap-2">
              {(["All", "Active", "Inactive"] as Filter[]).map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    filter === item
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-400"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Job listings */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                Your Job Listings
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredJobs.length} jobs found
              </p>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-5 xl:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-56 animate-pulse rounded-3xl bg-white dark:bg-slate-900"
                />
              ))}
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-white/10 dark:bg-slate-900">
              <BriefcaseBusiness size={35} className="mx-auto text-slate-400" />
              <h3 className="mt-4 text-lg font-black text-slate-900 dark:text-white">
                {jobs.length === 0 ? "No jobs posted yet" : "No jobs found"}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {jobs.length === 0
                  ? "Create your first job listing to start receiving applications."
                  : "Try changing your search or filters."}
              </p>

              {jobs.length === 0 && (
                <Link
                  href="/recruiter/jobs/create"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white"
                >
                  <Plus size={16} />
                  Create Your First Job
                </Link>
              )}
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {filteredJobs.map((job) => (
                <article
                  key={job._id}
                  className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10">
                        <BriefcaseBusiness size={22} />
                      </div>
                      <div>
                        <h3 className="font-black text-slate-900 dark:text-white">
                          {job.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {job.company}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold ${
                        job.isActive
                          ? "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400"
                          : "bg-slate-100 text-slate-500 dark:bg-white/10"
                      }`}
                    >
                      {job.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <MapPin size={14} />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <BriefcaseBusiness size={14} />
                      {job.workMode}
                    </span>
                    <span>{job.employmentType}</span>
                  </div>

                  <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {job.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {(job.requiredSkills ?? []).slice(0, 5).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:bg-white/5 dark:text-slate-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-white/10">
                    <div>
                      <p className="text-xs text-slate-400">Salary</p>
                      <p className="mt-1 text-sm font-bold text-slate-800 dark:text-white">
                        {formatSalary(job.salaryMin, job.salaryMax)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/recruiter/applications?jobId=${job._id}`}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                      >
                        <Users size={14} />
                        Applicants
                      </Link>

                      <Link
                        href={`/recruiter/jobs/${job._id}`}
                        className="flex items-center gap-1.5 rounded-xl border border-blue-200 px-3 py-2.5 text-xs font-bold text-blue-600 hover:bg-blue-50 dark:border-blue-500/20 dark:text-blue-400"
                      >
                        <Pencil size={14} />
                        Edit
                      </Link>

                      <button
                        onClick={() => void handleToggle(job)}
                        disabled={processing === job._id}
                        title={job.isActive ? "Deactivate job" : "Activate job"}
                        className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/5"
                      >
                        <Power size={15} />
                      </button>

                      <button
                        onClick={() => void handleDelete(job)}
                        disabled={processing === job._id}
                        title="Delete job"
                        className="rounded-xl border border-red-200 p-2.5 text-red-500 hover:bg-red-50 disabled:opacity-50 dark:border-red-500/20 dark:hover:bg-red-500/10"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {job.applicationDeadline && (
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
                      <CalendarDays size={13} />
                      Deadline:{" "}
                      {new Date(job.applicationDeadline).toLocaleDateString(
                        "en-IN",
                      )}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
