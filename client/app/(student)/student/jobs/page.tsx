"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import StudentLayout from "@/components/layouts/StudentLayout";
import api from "@/lib/api";
import axios from "axios";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Building2,
  Sparkles,
  CheckCircle2,
  X,
  Clock,
  RefreshCw,
} from "lucide-react";

type Job = {
  _id: string;
  title: string;
  company: string;
  location: string;
  workMode: string;
  employmentType: string;
  experienceRequired: string;
  salaryMin?: number;
  salaryMax?: number;
  requiredSkills: string[];
  preferredSkills: string[];
  description: string;
  applicationDeadline?: string;
  createdAt?: string;
};

type Application = {
  _id: string;
  jobId: string | { _id: string };
  status: string;
};

type ApiList<T> = {
  data?: T[];
  jobs?: T[];
  applications?: T[];
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message || fallback;
  }

  return fallback;
}

function getJobId(jobId: Application["jobId"]): string {
  return typeof jobId === "string" ? jobId : (jobId?._id ?? "");
}

function formatSalary(min?: number, max?: number): string {
  if (!min && !max) return "Not disclosed";

  const format = (value: number) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1).replace(/\.0$/, "")} LPA`;
    }

    return `₹${value.toLocaleString("en-IN")}`;
  };

  if (min && max) return `${format(min)} – ${format(max)}`;
  if (min) return `From ${format(min)}`;
  return `Up to ${format(max!)}`;
}

function extractList<T>(response: unknown, key: "jobs" | "applications"): T[] {
  if (Array.isArray(response)) return response as T[];

  if (response && typeof response === "object") {
    const payload = response as ApiList<T>;
    const list = payload[key] ?? payload.data;

    if (Array.isArray(list)) return list;
  }

  return [];
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All locations");
  const [workMode, setWorkMode] = useState("All");
  const [sort, setSort] = useState("Newest");

  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [jobsResponse, applicationsResponse] = await Promise.all([
        api.get("/jobs"),
        api.get("/applications/my"),
      ]);

      setJobs(extractList<Job>(jobsResponse.data, "jobs"));
      setApplications(
        extractList<Application>(applicationsResponse.data, "applications"),
      );
      setError("");
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Unable to load jobs. Please try again."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Loading data from the backend is an intentional effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchData();
  }, [fetchData]);
  const locations = useMemo(
    () => [...new Set(jobs.map((job) => job.location).filter(Boolean))],
    [jobs],
  );

  const appliedJobIds = useMemo(
    () =>
      new Set(applications.map((application) => getJobId(application.jobId))),
    [applications],
  );

  const filteredJobs = useMemo(() => {
    let result = [...jobs];
    const searchValue = search.trim().toLowerCase();

    if (searchValue) {
      result = result.filter((job) => {
        const searchable = [
          job.title,
          job.company,
          job.location,
          job.description,
          ...job.requiredSkills,
          ...job.preferredSkills,
        ]
          .join(" ")
          .toLowerCase();

        return searchable.includes(searchValue);
      });
    }

    if (location !== "All locations") {
      result = result.filter((job) => job.location === location);
    }

    if (workMode !== "All") {
      result = result.filter((job) => job.workMode === workMode);
    }

    if (sort === "Newest") {
      result.sort(
        (a, b) =>
          new Date(b.createdAt ?? 0).getTime() -
          new Date(a.createdAt ?? 0).getTime(),
      );
    }

    if (sort === "Highest Salary") {
      result.sort(
        (a, b) =>
          (b.salaryMax ?? b.salaryMin ?? 0) - (a.salaryMax ?? a.salaryMin ?? 0),
      );
    }

    return result;
  }, [jobs, search, location, workMode, sort]);

  const handleApply = async (job: Job) => {
    if (appliedJobIds.has(job._id) || applying) return;

    try {
      setApplying(job._id);
      setError("");
      setSuccess("");

      const response = await api.post(`/applications/jobs/${job._id}/apply`);

      const responseData = response.data as {
        application?: Application;
        data?: Application;
      };

      const newApplication = responseData.application ?? responseData.data;

      setApplications((previous) => [
        ...previous,
        newApplication
          ? {
              ...newApplication,
              jobId: job._id,
              status: newApplication.status || "Applied",
            }
          : {
              _id: `${job._id}-${Date.now()}`,
              jobId: job._id,
              status: "Applied",
            },
      ]);

      setSuccess(`Application submitted for ${job.title}.`);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Unable to submit your application."));
    } finally {
      setApplying(null);
    }
  };

  return (
    <StudentLayout>
      <div className="min-h-full bg-slate-50/70 dark:bg-slate-950">
        <main className="mx-auto max-w-[1800px] space-y-8 p-5 sm:p-6 lg:p-8 xl:p-10">
          <section>
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 dark:bg-blue-500/10">
                  <Sparkles size={14} />
                  Job Matching
                </div>

                <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  Find your next opportunity
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Explore opportunities published by recruiters and apply
                  directly through HireGenius.
                </p>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 dark:border-blue-500/20 dark:bg-blue-500/10">
                <div className="text-xs font-semibold text-blue-500">
                  Live opportunities
                </div>
                <div className="mt-1 text-sm font-bold text-blue-700 dark:text-blue-300">
                  {jobs.length} active job listings
                </div>
              </div>
            </div>
          </section>

          {error && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
              <span>{error}</span>
              <button
                onClick={() => {
                  setLoading(true);
                  void fetchData();
                }}
                className="flex shrink-0 items-center gap-2 font-bold"
              >
                <RefreshCw size={15} />
                Retry
              </button>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400">
              <CheckCircle2 size={18} />
              {success}
              <button
                onClick={() => setSuccess("")}
                className="ml-auto"
                aria-label="Dismiss success message"
              >
                <X size={17} />
              </button>
            </div>
          )}

          <section className="rounded-3xl border border-slate-200/70 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:p-5">
            <div className="grid gap-3 lg:grid-cols-[1fr_200px_180px_180px]">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search jobs, companies or skills..."
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </div>

              <select
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
              >
                <option value="All locations">All locations</option>
                {locations.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={workMode}
                onChange={(event) => setWorkMode(event.target.value)}
                className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
              >
                <option value="All">All work modes</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>

              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
              >
                <option value="Newest">Newest</option>
                <option value="Highest Salary">Highest Salary</option>
              </select>
            </div>
          </section>

          <section>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  Available Jobs
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {filteredJobs.length} opportunities found
                </p>
              </div>
            </div>

            {loading ? (
              <div className="grid gap-5 xl:grid-cols-2">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-64 animate-pulse rounded-3xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900"
                  />
                ))}
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-white/10 dark:bg-slate-900">
                <Search size={32} className="mx-auto text-slate-400" />
                <h3 className="mt-4 font-bold text-slate-900 dark:text-white">
                  No jobs found
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Try changing your search or filters.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 xl:grid-cols-2">
                {filteredJobs.map((job) => {
                  const hasApplied = appliedJobIds.has(job._id);

                  return (
                    <div
                      key={job._id}
                      className="group rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-white/10 dark:bg-slate-900"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10">
                            <Building2 size={22} />
                          </div>

                          <div>
                            <h3 className="font-black text-slate-900 dark:text-white">
                              {job.title}
                            </h3>
                            <p className="mt-1 text-sm font-medium text-slate-500">
                              {job.company}
                            </p>
                          </div>
                        </div>

                        {hasApplied && (
                          <div className="flex items-center gap-1.5 rounded-xl bg-green-50 px-3 py-2 text-xs font-bold text-green-600 dark:bg-green-500/10">
                            <CheckCircle2 size={14} />
                            Applied
                          </div>
                        )}
                      </div>

                      <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <MapPin size={14} />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <BriefcaseBusiness size={14} />
                          {job.workMode}
                        </span>
                        <span>{job.employmentType}</span>
                        <span>{job.experienceRequired}</span>
                      </div>

                      <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                        {job.description}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {(job.requiredSkills ?? []).slice(0, 6).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:bg-white/5 dark:text-slate-300"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-white/10">
                        <div>
                          <div className="text-xs text-slate-400">Salary</div>
                          <div className="mt-1 text-sm font-bold text-slate-800 dark:text-white">
                            {formatSalary(job.salaryMin, job.salaryMax)}
                          </div>
                        </div>

                        <button
                          onClick={() => setSelectedJob(job)}
                          className="rounded-xl bg-linear-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5"
                        >
                          View Job
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>

      {selectedJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-5 backdrop-blur-sm"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl dark:bg-slate-900"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wider text-blue-600">
                  {selectedJob.company}
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                  {selectedJob.title}
                </h2>
              </div>

              <button
                onClick={() => setSelectedJob(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
                aria-label="Close job details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
                <div className="text-xs text-slate-400">Location</div>
                <div className="mt-1 font-bold text-slate-800 dark:text-white">
                  {selectedJob.location}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
                <div className="text-xs text-slate-400">Work Mode</div>
                <div className="mt-1 font-bold text-slate-800 dark:text-white">
                  {selectedJob.workMode}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
                <div className="text-xs text-slate-400">Experience</div>
                <div className="mt-1 font-bold text-slate-800 dark:text-white">
                  {selectedJob.experienceRequired}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
                <div className="text-xs text-slate-400">Salary</div>
                <div className="mt-1 font-bold text-slate-800 dark:text-white">
                  {formatSalary(selectedJob.salaryMin, selectedJob.salaryMax)}
                </div>
              </div>
            </div>

            {selectedJob.applicationDeadline && (
              <div className="mt-5 flex items-center gap-2 text-sm text-slate-500">
                <Clock size={16} />
                Application deadline:{" "}
                {new Date(selectedJob.applicationDeadline).toLocaleDateString()}
              </div>
            )}

            <div className="mt-7">
              <h3 className="font-black text-slate-900 dark:text-white">
                Job Description
              </h3>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-500 dark:text-slate-400">
                {selectedJob.description}
              </p>
            </div>

            <div className="mt-7">
              <h3 className="font-black text-slate-900 dark:text-white">
                Required Skills
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {(selectedJob.requiredSkills ?? []).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {(selectedJob.preferredSkills ?? []).length > 0 && (
              <div className="mt-6">
                <h3 className="font-black text-slate-900 dark:text-white">
                  Preferred Skills
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedJob.preferredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 dark:bg-white/5 dark:text-slate-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 flex gap-3">
              <button
                onClick={() => setSelectedJob(null)}
                className="flex-1 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 dark:border-white/10 dark:text-slate-300"
              >
                Close
              </button>

              <button
                disabled={
                  appliedJobIds.has(selectedJob._id) ||
                  applying === selectedJob._id
                }
                onClick={() => void handleApply(selectedJob)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition disabled:cursor-not-allowed disabled:opacity-60"
              >
                {applying === selectedJob._id
                  ? "Applying..."
                  : appliedJobIds.has(selectedJob._id)
                    ? "Already Applied"
                    : "Apply Now"}
              </button>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}
