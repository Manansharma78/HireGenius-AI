"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Users,
  FileText,
  BriefcaseBusiness,
  Eye,
  Mail,
  MapPin,
  RefreshCw,
  X,
  ExternalLink,
  UserRound,
  Filter,
} from "lucide-react";
import api from "@/lib/api";

type Candidate = {
  _id: string;
  fullName?: string;
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  skills?: string[];
  experience?: string | number;
  education?: string;
  resumeUrl?: string;
};

type Job = {
  _id: string;
  title?: string;
  company?: string;
};

type Application = {
  _id: string;
  studentId?: Candidate | string;
  jobId?: Job | string;
  status?: string;
  appliedAt?: string;
  resumeUrl?: string;
  coverLetter?: string;
};

function getObject<T>(value: T | string | undefined): T | null {
  return value && typeof value === "object" ? value : null;
}

function getCandidateName(candidate: Candidate): string {
  return candidate.fullName || candidate.name || "Unknown Candidate";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getApplications(data: unknown): Application[] {
  if (Array.isArray(data)) return data as Application[];

  if (data && typeof data === "object") {
    const response = data as {
      applications?: unknown;
      data?: unknown;
    };

    if (Array.isArray(response.applications)) {
      return response.applications as Application[];
    }

    if (Array.isArray(response.data)) {
      return response.data as Application[];
    }
  }

  return [];
}

export default function RecruiterCandidatesPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedCandidate, setSelectedCandidate] =
    useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCandidates = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/recruiter/applications");
      setApplications(getApplications(response.data));
    } catch {
      setError("Unable to load candidates. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Intentional async data-fetching effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchCandidates();
  }, [fetchCandidates]);
  



  const candidates = useMemo(() => {
    const unique = new Map<string, Application>();

    applications.forEach((application) => {
      const candidate = getObject(application.studentId);

      if (!candidate) return;

      const id = candidate._id;

      if (!id) return;

      const existing = unique.get(id);

      if (!existing) {
        unique.set(id, application);
      }
    });

    return Array.from(unique.values());
  }, [applications]);

  const filteredCandidates = useMemo(() => {
    return candidates.filter((application) => {
      const candidate = getObject(application.studentId);
      if (!candidate) return false;

      const name = getCandidateName(candidate).toLowerCase();
      const email = (candidate.email || "").toLowerCase();
      const skills = (candidate.skills || []).join(" ").toLowerCase();

      const matchesSearch =
        name.includes(search.toLowerCase()) ||
        email.includes(search.toLowerCase()) ||
        skills.includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || application.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [candidates, search, statusFilter]);

  const statuses = [
    "All",
    "Applied",
    "Under Review",
    "Shortlisted",
    "Interview Scheduled",
    "Selected",
    "Rejected",
  ];

  const shortlistedCount = candidates.filter(
    (application) => application.status === "Shortlisted",
  ).length;

  const interviewCount = candidates.filter(
    (application) => application.status === "Interview Scheduled",
  ).length;

  const getCandidateApplicationCount = (candidateId: string) =>
    applications.filter((application) => {
      const candidate = getObject(application.studentId);
      return candidate?._id === candidateId;
    }).length;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Talent Acquisition
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            Candidates
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Discover and manage candidates who have applied to your jobs.
          </p>
        </div>

        <button
          onClick={() => void fetchCandidates()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Candidates"
          value={candidates.length}
          icon={<Users size={21} />}
        />
        <StatCard
          title="Shortlisted"
          value={shortlistedCount}
          icon={<UserRound size={21} />}
        />
        <StatCard
          title="Interviews"
          value={interviewCount}
          icon={<BriefcaseBusiness size={21} />}
        />
        <StatCard
          title="Applications"
          value={applications.length}
          icon={<FileText size={21} />}
        />
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search candidates by name, email or skills..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={17} className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-indigo-400"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status === "All" ? "All statuses" : status}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button onClick={() => void fetchCandidates()}>
            <RefreshCw size={16} />
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="font-semibold text-gray-900">Candidate Directory</h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredCandidates.length} candidates found
            </p>
          </div>
          <Users size={20} className="text-gray-400" />
        </div>

        {loading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-xl bg-gray-100"
              />
            ))}
          </div>
        ) : filteredCandidates.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100">
              <Users size={25} className="text-gray-400" />
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              No candidates found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Candidates will appear here when they apply for your jobs.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredCandidates.map((application) => {
              const candidate = getObject(application.studentId);
              const job = getObject(application.jobId);

              if (!candidate) return null;

              const name = getCandidateName(candidate);
              const resumeUrl = application.resumeUrl || candidate.resumeUrl;

              return (
                <div
                  key={candidate._id}
                  className="flex flex-col justify-between gap-4 px-6 py-5 transition hover:bg-gray-50 lg:flex-row lg:items-center"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 font-semibold text-indigo-700">
                      {getInitials(name)}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-gray-900">
                        {name}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-gray-500">
                        <Mail size={13} />
                        {candidate.email || "Email unavailable"}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(candidate.skills || []).slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="min-w-32">
                      <p className="text-xs text-gray-400">Applied for</p>
                      <p className="mt-1 max-w-40 truncate text-sm font-medium text-gray-700">
                        {job?.title || "Job application"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">Applications</p>
                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {getCandidateApplicationCount(candidate._id)}
                      </p>
                    </div>

                    <StatusBadge status={application.status || "Applied"} />

                    <button
                      onClick={() => setSelectedCandidate(application)}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Eye size={15} />
                      View
                    </button>

                    {resumeUrl && (
                      <a
                        href={resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
                      >
                        <FileText size={15} />
                        Resume
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedCandidate && (
        <CandidateModal
          application={selectedCandidate}
          applications={applications}
          onClose={() => setSelectedCandidate(null)}
        />
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
          {icon}
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Applied: "bg-blue-50 text-blue-700",
    "Under Review": "bg-amber-50 text-amber-700",
    Shortlisted: "bg-emerald-50 text-emerald-700",
    "Interview Scheduled": "bg-purple-50 text-purple-700",
    Selected: "bg-green-50 text-green-700",
    Rejected: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

function CandidateModal({
  application,
  applications,
  onClose,
}: {
  application: Application;
  applications: Application[];
  onClose: () => void;
}) {
  const candidate = getObject(application.studentId);
  const job = getObject(application.jobId);

  if (!candidate) return null;

  const name = getCandidateName(candidate);
  const resumeUrl = application.resumeUrl || candidate.resumeUrl;

  const history = applications.filter((item) => {
    const student = getObject(item.studentId);
    return student?._id === candidate._id;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-100 p-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-600">
              Candidate Profile
            </p>
            <h2 className="mt-1 text-xl font-bold text-gray-900">{name}</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Detail label="Email" value={candidate.email} />
            <Detail label="Phone" value={candidate.phone} />
            <Detail label="Location" value={candidate.location} />
            <Detail
              label="Experience"
              value={
                candidate.experience !== undefined
                  ? String(candidate.experience)
                  : undefined
              }
            />
            <Detail label="Education" value={candidate.education} />
            <Detail label="Current job applied for" value={job?.title} />
          </div>

          <div>
            <h3 className="mb-3 font-semibold text-gray-900">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {candidate.skills?.length ? (
                candidate.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-700"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-sm text-gray-400">
                  No skills information available.
                </p>
              )}
            </div>
          </div>

          <div>
            <h3 className="mb-3 font-semibold text-gray-900">
              Application History
            </h3>
            <div className="space-y-3">
              {history.map((item) => {
                const historyJob = getObject(item.jobId);

                return (
                  <div
                    key={item._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {historyJob?.title || "Job application"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.appliedAt
                          ? new Date(item.appliedAt).toLocaleDateString()
                          : "Application date unavailable"}
                      </p>
                    </div>
                    <StatusBadge status={item.status || "Applied"} />
                  </div>
                );
              })}
            </div>
          </div>

          {application.coverLetter && (
            <div>
              <h3 className="mb-2 font-semibold text-gray-900">Cover Letter</h3>
              <p className="whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-600">
                {application.coverLetter}
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {candidate.email && (
              <a
                href={`mailto:${candidate.email}`}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <Mail size={16} />
                Contact Candidate
                <ExternalLink size={14} />
              </a>
            )}

            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <FileText size={16} />
                View Resume
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-xl bg-gray-50 p-4">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-gray-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}
