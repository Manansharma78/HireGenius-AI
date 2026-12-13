"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import api from "@/lib/api";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  FileText,
  Download,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Clock3,
  Loader2,
  AlertCircle,
  GraduationCap,
  Building2,
  RefreshCw,
  Trash2,
} from "lucide-react";

type ApplicationStatus =
  | "Applied"
  | "Under Review"
  | "Shortlisted"
  | "Interview Scheduled"
  | "Selected"
  | "Rejected"
  | "Withdrawn";

interface Candidate {
  _id?: string;
  fullName?: string;
  name?: string;
  email?: string;
  phone?: string;
  skills?: string[];
  education?: string;
  experience?: string;
  resumeUrl?: string;
  profileImage?: string;
}

interface Job {
  _id?: string;
  title?: string;
  company?: string;
  location?: string;
  employmentType?: string;
  workMode?: string;
  description?: string;
}

interface Application {
  _id: string;
  studentId?: Candidate | string;
  jobId?: Job | string;
  status: ApplicationStatus;
  coverLetter?: string;
  resumeUrl?: string;
  appliedAt?: string;
  createdAt?: string;
  updatedAt?: string;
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
  Applied: "bg-blue-50 text-blue-700 border-blue-200",
  "Under Review": "bg-amber-50 text-amber-700 border-amber-200",
  Shortlisted: "bg-violet-50 text-violet-700 border-violet-200",
  "Interview Scheduled": "bg-cyan-50 text-cyan-700 border-cyan-200",
  Selected: "bg-green-50 text-green-700 border-green-200",
  Rejected: "bg-red-50 text-red-700 border-red-200",
  Withdrawn: "bg-slate-100 text-slate-600 border-slate-200",
};

function getCandidate(application: Application): Candidate {
  return typeof application.studentId === "object" &&
    application.studentId !== null
    ? application.studentId
    : {};
}

function getJob(application: Application): Job {
  return typeof application.jobId === "object" && application.jobId !== null
    ? application.jobId
    : {};
}

function getName(candidate: Candidate) {
  return candidate.fullName || candidate.name || "Unknown Candidate";
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatDate(date?: string) {
  if (!date) return "Not available";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Not available";
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const applicationId = params.id;

  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchApplication = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/recruiter/applications/${applicationId}`,
      );
      const data = response.data;
      const result: Application =
        data.application ?? data.data?.application ?? data.data ?? data;

      if (!result?._id)
        throw new Error("Invalid application response from server.");
      setApplication(result);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Unable to load application details.",
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    // Intentional asynchronous data-fetching effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchApplication();
  }, [fetchApplication]);

  const updateStatus = async (status: ApplicationStatus) => {
    if (!application) return;

    try {
      setUpdating(true);
      setError("");
      setSuccess("");

      await api.patch(`/recruiter/applications/${application._id}/status`, {
        status,
      });
      setApplication((previous) =>
        previous ? { ...previous, status } : previous,
      );
      setSuccess(`Application status updated to ${status}.`);
    } catch (err: unknown) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message ||
              "Unable to update application status."
          : "Something went wrong while updating the status.",
      );
    } finally {
      setUpdating(false);
    }
  };

  const deleteApplication = async () => {
    if (!application || deleting) return;

    const confirmed = window.confirm(
      `Delete ${getName(getCandidate(application))}'s application for ${getJob(application).title || "this job"}? It will be removed from active application lists.`,
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await api.delete(`/recruiter/applications/${application._id}`);

      router.push("/recruiter/applications");
      router.refresh();
    } catch (err: unknown) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Unable to delete this application."
          : "Something went wrong while deleting the application.",
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 size={38} className="mx-auto animate-spin text-blue-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading application details...
          </p>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="mx-auto max-w-3xl py-16">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle size={38} className="mx-auto text-red-500" />
          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Application not found
          </h2>
          <p className="mt-2 text-sm text-red-600">
            {error || "This application could not be loaded."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => void fetchApplication()}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold"
            >
              <RefreshCw size={16} /> Retry
            </button>
            <Link
              href="/recruiter/applications"
              className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
            >
              Back to Applications
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const candidate = getCandidate(application);
  const job = getJob(application);
  const name = getName(candidate);
  const rawResumeUrl = application.resumeUrl || candidate.resumeUrl || "";

  const resumeUrl = rawResumeUrl
    ? rawResumeUrl.startsWith("http://") || rawResumeUrl.startsWith("https://")
      ? rawResumeUrl
      : `http://localhost:5000${rawResumeUrl.startsWith("/") ? "" : "/"}${rawResumeUrl}`
    : "";
  const applicationDate = application.appliedAt || application.createdAt;

  const timeline = [
    { label: "Application submitted", date: applicationDate, completed: true },
    {
      label: "Last updated",
      date: application.updatedAt,
      completed: Boolean(application.updatedAt),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-12">
      <div>
        <Link
          href="/recruiter/applications"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={17} /> Back to Applications
        </Link>

        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Candidate Review
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
              Application Details
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Review candidate information and manage their application.
            </p>
          </div>
          <button
            onClick={() => void fetchApplication()}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" /> {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} /> {success}
        </div>
      )}

      <div className="grid gap-7 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              {candidate.profileImage ? (
                <img
                  src={candidate.profileImage}
                  alt={name}
                  className="h-20 w-20 rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-2xl font-black text-blue-700">
                  {getInitials(name) || "?"}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl font-black text-slate-900">{name}</h2>
                <p className="mt-2 flex items-center gap-2 break-all text-sm text-slate-500">
                  <Mail size={15} /> {candidate.email || "Email not available"}
                </p>
                {candidate.phone && (
                  <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                    <Phone size={15} /> {candidate.phone}
                  </p>
                )}
              </div>
              <span
                className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-bold ${statusStyles[application.status] || statusStyles.Applied}`}
              >
                {application.status}
              </span>
            </div>
            <div className="mt-8 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Education
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <GraduationCap size={17} className="text-blue-600" />{" "}
                  {candidate.education || "Not provided"}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Experience
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <BriefcaseBusiness size={16} className="text-blue-600" />{" "}
                  {candidate.experience || "Not provided"}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Skills & Expertise
            </h2>
            {candidate.skills?.length ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {candidate.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-400">
                No skills information available.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Building2 size={21} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Job Applied For
                </h2>
                <p className="text-xs text-slate-500">Position details</p>
              </div>
            </div>
            <h3 className="mt-6 text-xl font-bold text-slate-900">
              {job.title || "Job details unavailable"}
            </h3>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
              {job.company && (
                <span className="flex items-center gap-2">
                  <Building2 size={15} /> {job.company}
                </span>
              )}
              {job.location && (
                <span className="flex items-center gap-2">
                  <MapPin size={15} /> {job.location}
                </span>
              )}
              {job.employmentType && (
                <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold">
                  {job.employmentType}
                </span>
              )}
              {job.workMode && (
                <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold">
                  {job.workMode}
                </span>
              )}
            </div>
            {job.description && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <h4 className="text-sm font-bold text-slate-800">
                  Job Description
                </h4>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                  {job.description}
                </p>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <FileText size={21} className="text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">Cover Letter</h2>
            </div>
            {application.coverLetter ? (
              <p className="mt-5 whitespace-pre-wrap rounded-xl bg-slate-50 p-5 text-sm leading-8 text-slate-600">
                {application.coverLetter}
              </p>
            ) : (
              <p className="mt-4 text-sm text-slate-400">
                No cover letter was submitted.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <FileText size={21} className="text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">Resume</h2>
            </div>
            {resumeUrl ? (
              <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600">
                    <FileText size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Candidate Resume
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Submitted with application
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <ExternalLink size={15} /> View
                  </a>
                  <a
                    href={resumeUrl}
                    download
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    <Download size={15} /> Download
                  </a>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-400">
                No resume URL is available for this application.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Manage Application
            </h2>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Update the candidate&apos;s current hiring stage.
            </p>
            <label className="mb-2 mt-6 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Current Status
            </label>
            <select
              value={application.status}
              disabled={updating || deleting}
              onChange={(e) =>
                void updateStatus(e.target.value as ApplicationStatus)
              }
              className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none focus:border-blue-500 disabled:opacity-50"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            {updating && (
              <p className="mt-3 flex items-center gap-2 text-xs text-blue-600">
                <Loader2 size={14} className="animate-spin" /> Updating
                status...
              </p>
            )}

            <div className="mt-6 space-y-3">
              <button
                disabled={
                  updating || deleting || application.status === "Shortlisted"
                }
                onClick={() => void updateStatus("Shortlisted")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-bold text-white transition hover:bg-violet-700 disabled:opacity-50"
              >
                <CheckCircle2 size={17} /> Shortlist Candidate
              </button>
              <button
                disabled={
                  updating ||
                  deleting ||
                  application.status === "Interview Scheduled"
                }
                onClick={() => void updateStatus("Interview Scheduled")}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 py-3 text-sm font-bold text-cyan-700 transition hover:bg-cyan-100 disabled:opacity-50"
              >
                <CalendarDays size={17} /> Mark Interview Scheduled
              </button>
              <button
                disabled={
                  updating || deleting || application.status === "Selected"
                }
                onClick={() => void updateStatus("Selected")}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 py-3 text-sm font-bold text-green-700 transition hover:bg-green-100 disabled:opacity-50"
              >
                <CheckCircle2 size={17} /> Select Candidate
              </button>
              <button
                disabled={
                  updating || deleting || application.status === "Rejected"
                }
                onClick={() => void updateStatus("Rejected")}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
              >
                <XCircle size={17} /> Reject Candidate
              </button>
            </div>

            <div className="mt-7 border-t border-slate-100 pt-6">
              <h3 className="text-sm font-bold text-slate-900">
                Remove Application
              </h3>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                This removes the application from active lists. The original
                record and resume are retained.
              </p>
              <button
                onClick={() => void deleteApplication()}
                disabled={deleting || updating}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-3 text-sm font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Trash2 size={17} />
                )}
                {deleting ? "Deleting..." : "Delete Application"}
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Application Timeline
            </h2>
            <div className="mt-6 space-y-6">
              {timeline.map((item) => (
                <div key={item.label} className="flex gap-3">
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${item.completed ? "bg-green-50 text-green-600" : "bg-slate-100 text-slate-400"}`}
                  >
                    {item.completed ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <Clock3 size={17} />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {formatDate(item.date)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Application ID
              </p>
              <p className="mt-2 break-all font-mono text-xs text-slate-600">
                {application._id}
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
              <CalendarDays size={14} /> Submitted {formatDate(applicationDate)}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">
              Candidate Contact
            </h2>
            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-3">
                <Mail size={17} className="text-slate-400" />
                <span className="break-all text-sm text-slate-600">
                  {candidate.email || "Email unavailable"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={17} className="text-slate-400" />
                <span className="text-sm text-slate-600">
                  {candidate.phone || "Phone unavailable"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <UserRound size={17} className="text-slate-400" />
                <span className="text-sm text-slate-600">{name}</span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
