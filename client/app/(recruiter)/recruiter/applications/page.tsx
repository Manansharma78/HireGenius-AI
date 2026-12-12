"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import axios from "axios";
import api from "@/lib/api";
import {
  Search,
  Users,
  Clock3,
  CheckCircle2,
  XCircle,
  Eye,
  Download,
  RefreshCw,
  Loader2,
  AlertCircle,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  Filter,
  ChevronRight,
  X,
  Mail,
  FileText,
  UserRound,
} from "lucide-react";

type ApplicationStatus =
  | "Applied"
  | "Under Review"
  | "Shortlisted"
  | "Interview Scheduled"
  | "Selected"
  | "Rejected"
  | "Withdrawn";

interface Applicant {
  _id?: string;
  fullName?: string;
  name?: string;
  email?: string;
  phone?: string;
  profileImage?: string;
  skills?: string[];
  education?: string;
  experience?: string;
  resumeUrl?: string;
}

interface Job {
  _id?: string;
  title?: string;
  company?: string;
  location?: string;
}

interface Application {
  _id: string;
  studentId?: Applicant | string;
  jobId?: Job | string;
  recruiterId?: string;
  status: ApplicationStatus;
  coverLetter?: string;
  resumeUrl?: string;
  appliedAt?: string;
  createdAt?: string;
}

const statuses: ApplicationStatus[] = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Selected",
  "Rejected",
  "Withdrawn",
];

const statusStyles: Record<ApplicationStatus, string> = {
  Applied: "bg-blue-50 text-blue-700 border-blue-100",
  "Under Review": "bg-amber-50 text-amber-700 border-amber-100",
  Shortlisted: "bg-violet-50 text-violet-700 border-violet-100",
  "Interview Scheduled": "bg-cyan-50 text-cyan-700 border-cyan-100",
  Selected: "bg-green-50 text-green-700 border-green-100",
  Rejected: "bg-red-50 text-red-700 border-red-100",
  Withdrawn: "bg-slate-100 text-slate-600 border-slate-200",
};

const getApplicant = (application: Application): Applicant => {
  return typeof application.studentId === "object" &&
    application.studentId !== null
    ? application.studentId
    : {};
};

const getJob = (application: Application): Job => {
  return typeof application.jobId === "object" && application.jobId !== null
    ? application.jobId
    : {};
};

const getApplicantName = (application: Application) => {
  const applicant = getApplicant(application);
  return applicant.fullName || applicant.name || "Unknown Candidate";
};

const getApplicantEmail = (application: Application) => {
  return getApplicant(application).email || "No email provided";
};

const getJobTitle = (application: Application) => {
  return getJob(application).title || "Job posting";
};

const getResumeUrl = (application: Application) => {
  return application.resumeUrl || getApplicant(application).resumeUrl || "";
};

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[status] || statusStyles.Applied}`}
    >
      {status}
    </span>
  );
}

export default function RecruiterApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedApplication, setSelectedApplication] =
    useState<Application | null>(null);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/recruiter/applications");

      const data = response.data;

      const list: Application[] = Array.isArray(data)
        ? data
        : (data.applications ?? data.data?.applications ?? data.data ?? []);

      setApplications(list);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Unable to load applications. Please try again.",
        );
      } else {
        setError("Something went wrong while loading applications.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Intentional asynchronous data-fetching effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchApplications();
  }, [fetchApplications]);

  const updateStatus = async (
    applicationId: string,
    status: ApplicationStatus,
  ) => {
    try {
      setUpdatingId(applicationId);
      setError("");

      await api.patch(`/recruiter/applications/${applicationId}/status`, {
        status,
      });

      setApplications((previous) =>
        previous.map((application) =>
          application._id === applicationId
            ? { ...application, status }
            : application,
        ),
      );

      setSelectedApplication((previous) =>
        previous?._id === applicationId ? { ...previous, status } : previous,
      );
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Unable to update application status.",
        );
      } else {
        setError("Something went wrong while updating the application.");
      }
    } finally {
      setUpdatingId("");
    }
  };

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const name = getApplicantName(application).toLowerCase();
      const email = getApplicantEmail(application).toLowerCase();
      const job = getJobTitle(application).toLowerCase();

      const matchesSearch =
        name.includes(search.toLowerCase()) ||
        email.includes(search.toLowerCase()) ||
        job.includes(search.toLowerCase());

      const matchesFilter = filter === "All" || application.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [applications, search, filter]);

  const stats = useMemo(
    () => ({
      total: applications.length,
      applied: applications.filter((a) => a.status === "Applied").length,
      review: applications.filter((a) => a.status === "Under Review").length,
      shortlisted: applications.filter((a) => a.status === "Shortlisted")
        .length,
      selected: applications.filter((a) => a.status === "Selected").length,
      rejected: applications.filter((a) => a.status === "Rejected").length,
    }),
    [applications],
  );

  const statCards = [
    {
      label: "Total Applications",
      value: stats.total,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "New Applications",
      value: stats.applied,
      icon: Clock3,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Shortlisted",
      value: stats.shortlisted,
      icon: CheckCircle2,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      label: "Selected",
      value: stats.selected,
      icon: CheckCircle2,
      color: "text-green-600",
      bg: "bg-green-50",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 size={36} className="mx-auto animate-spin text-blue-600" />
          <p className="mt-4 text-sm text-slate-500">Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            RECRUITMENT MANAGEMENT
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
            Applications
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review candidates and manage your hiring pipeline.
          </p>
        </div>

        <button
          onClick={() => void fetchApplications()}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <p className="mt-3 text-3xl font-black text-slate-900">
                    {stat.value}
                  </p>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
                >
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidates, emails or job titles..."
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={18} className="text-slate-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="h-12 min-w-[190px] rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="All">All Applications</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
          <span>
            Showing {filteredApplications.length} of {applications.length}{" "}
            applications
          </span>
          <button
            onClick={() => {
              setSearch("");
              setFilter("All");
            }}
            className="font-semibold text-blue-600 hover:underline"
          >
            Clear filters
          </button>
        </div>
      </div>

      {/* Applications table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Candidate Applications
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Review and manage submitted applications.
            </p>
          </div>
          <Users size={21} className="text-slate-400" />
        </div>

        {filteredApplications.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Users size={30} />
            </div>
            <h3 className="mt-5 text-lg font-bold text-slate-900">
              No applications found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {applications.length === 0
                ? "Applications will appear here when candidates apply for your jobs."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Candidate</th>
                    <th className="px-6 py-4 font-semibold">Applied For</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredApplications.map((application) => {
                    const name = getApplicantName(application);
                    const email = getApplicantEmail(application);
                    const resume = getResumeUrl(application);
                    const date = application.appliedAt || application.createdAt;

                    return (
                      <tr
                        key={application._id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                              {getInitials(name) || "?"}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-slate-900">
                                {name}
                              </p>
                              <p className="mt-1 truncate text-xs text-slate-500">
                                {email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <p className="text-sm font-semibold text-slate-800">
                            {getJobTitle(application)}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {getJob(application).company || "Company"}
                          </p>
                        </td>

                        <td className="px-6 py-5 text-sm text-slate-500">
                          {date ? new Date(date).toLocaleDateString() : "—"}
                        </td>

                        <td className="px-6 py-5">
                          <StatusBadge status={application.status} />
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() =>
                                setSelectedApplication(application)
                              }
                              title="View candidate"
                              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Eye size={17} />
                            </button>

                            {resume && (
                              <a
                                href={resume}
                                target="_blank"
                                rel="noreferrer"
                                title="View resume"
                                className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                              >
                                <Download size={17} />
                              </a>
                            )}

                            <Link
                              href={`/recruiter/applications/${application._id}`}
                              title="Application details"
                              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                            >
                              <ChevronRight size={17} />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-slate-100 lg:hidden">
              {filteredApplications.map((application) => {
                const name = getApplicantName(application);
                const resume = getResumeUrl(application);
                const date = application.appliedAt || application.createdAt;

                return (
                  <div key={application._id} className="p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                        {getInitials(name) || "?"}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-slate-900">{name}</h3>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {getApplicantEmail(application)}
                        </p>
                        <p className="mt-3 text-sm font-semibold text-slate-700">
                          {getJobTitle(application)}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <StatusBadge status={application.status} />
                          <span className="text-xs text-slate-400">
                            {date
                              ? new Date(date).toLocaleDateString()
                              : "Date unavailable"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => setSelectedApplication(application)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-xs font-semibold text-slate-700"
                      >
                        <Eye size={15} />
                        View
                      </button>

                      {resume && (
                        <a
                          href={resume}
                          target="_blank"
                          rel="noreferrer"
                          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-xs font-semibold text-slate-700"
                        >
                          <Download size={15} />
                          Resume
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Candidate details modal */}
      {selectedApplication && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedApplication(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                  Candidate Profile
                </p>
                <h2 className="mt-1 text-xl font-black text-slate-900">
                  Application Details
                </h2>
              </div>

              <button
                onClick={() => setSelectedApplication(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-xl font-black text-blue-700">
                  {getInitials(getApplicantName(selectedApplication))}
                </div>

                <div className="min-w-0">
                  <h3 className="text-xl font-bold text-slate-900">
                    {getApplicantName(selectedApplication)}
                  </h3>
                  <p className="mt-1 break-all text-sm text-slate-500">
                    {getApplicantEmail(selectedApplication)}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                    <BriefcaseBusiness size={15} />
                    APPLIED FOR
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-800">
                    {getJobTitle(selectedApplication)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                    <CalendarDays size={15} />
                    APPLICATION DATE
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-800">
                    {selectedApplication.appliedAt ||
                    selectedApplication.createdAt
                      ? new Date(
                          selectedApplication.appliedAt ||
                            selectedApplication.createdAt!,
                        ).toLocaleDateString()
                      : "Not available"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                    <Mail size={15} />
                    EMAIL
                  </div>
                  <p className="mt-2 break-all text-sm font-bold text-slate-800">
                    {getApplicantEmail(selectedApplication)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                    <MapPin size={15} />
                    JOB LOCATION
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-800">
                    {getJob(selectedApplication).location || "Not specified"}
                  </p>
                </div>
              </div>

              {getApplicant(selectedApplication).phone && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Phone
                  </p>
                  <p className="mt-2 text-sm text-slate-700">
                    {getApplicant(selectedApplication).phone}
                  </p>
                </div>
              )}

              {getApplicant(selectedApplication).skills &&
                getApplicant(selectedApplication).skills!.length > 0 && (
                  <div>
                    <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-400">
                      Skills
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {getApplicant(selectedApplication).skills!.map(
                        (skill) => (
                          <span
                            key={skill}
                            className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                          >
                            {skill}
                          </span>
                        ),
                      )}
                    </div>
                  </div>
                )}

              {selectedApplication.coverLetter && (
                <div>
                  <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                    <FileText size={15} />
                    Cover Letter
                  </p>
                  <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                    {selectedApplication.coverLetter}
                  </p>
                </div>
              )}

              {getResumeUrl(selectedApplication) && (
                <a
                  href={getResumeUrl(selectedApplication)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                >
                  <Download size={17} />
                  View / Download Resume
                </a>
              )}

              <div className="border-t border-slate-100 pt-5">
                <label className="mb-2 block text-sm font-bold text-slate-800">
                  Update Application Status
                </label>

                <select
                  value={selectedApplication.status}
                  disabled={updatingId === selectedApplication._id}
                  onChange={(e) =>
                    void updateStatus(
                      selectedApplication._id,
                      e.target.value as ApplicationStatus,
                    )
                  }
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none focus:border-blue-500"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {updatingId === selectedApplication._id && (
                  <p className="mt-2 flex items-center gap-2 text-xs text-blue-600">
                    <Loader2 size={14} className="animate-spin" />
                    Updating status...
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  disabled={
                    updatingId === selectedApplication._id ||
                    selectedApplication.status === "Shortlisted"
                  }
                  onClick={() =>
                    void updateStatus(selectedApplication._id, "Shortlisted")
                  }
                  className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-bold text-white transition hover:bg-violet-700 disabled:opacity-50"
                >
                  <CheckCircle2 size={17} />
                  Shortlist
                </button>

                <button
                  disabled={
                    updatingId === selectedApplication._id ||
                    selectedApplication.status === "Rejected"
                  }
                  onClick={() =>
                    void updateStatus(selectedApplication._id, "Rejected")
                  }
                  className="flex items-center justify-center gap-2 rounded-xl bg-red-50 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                >
                  <XCircle size={17} />
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
