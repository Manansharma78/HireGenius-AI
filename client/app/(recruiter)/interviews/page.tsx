"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  Users,
  Video,
  Phone,
  MapPin,
  Plus,
  Search,
  RefreshCw,
  X,
  Pencil,
  Trash2,
  CheckCircle2,
  CalendarCheck,
  BriefcaseBusiness,
  ExternalLink,
} from "lucide-react";
import api from "../../../lib/api";

type Candidate = {
  _id: string;
  fullName?: string;
  name?: string;
  email?: string;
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
};

type Interview = {
  _id: string;
  applicationId?: Application | string;
  studentId?: Candidate | string;
  jobId?: Job | string;
  title: string;
  scheduledAt: string;
  duration: number;
  type: "Online" | "Phone" | "In-person";
  meetingLink?: string;
  location?: string;
  interviewer?: string;
  notes?: string;
  status: "Scheduled" | "Completed" | "Cancelled" | "Rescheduled";
};

type InterviewForm = {
  applicationId: string;
  title: string;
  scheduledAt: string;
  duration: number;
  type: "Online" | "Phone" | "In-person";
  meetingLink: string;
  location: string;
  interviewer: string;
  notes: string;
};

const emptyForm: InterviewForm = {
  applicationId: "",
  title: "Technical Interview",
  scheduledAt: "",
  duration: 30,
  type: "Online",
  meetingLink: "",
  location: "",
  interviewer: "",
  notes: "",
};

function objectOf<T>(value: T | string | undefined): T | null {
  return value && typeof value === "object" ? value : null;
}

function getName(candidate: Candidate | null): string {
  return candidate?.fullName || candidate?.name || "Unknown Candidate";
}

function getList<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];

  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;

    if (Array.isArray(record[key])) return record[key] as T[];
    if (Array.isArray(record.data)) return record.data as T[];
  }

  return [];
}

function toLocalInput(date: Date): string {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function RecruiterInterviewsPage() {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Interview | null>(null);
  const [form, setForm] = useState<InterviewForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [interviewResponse, applicationResponse] = await Promise.all([
        api.get("/recruiter/interviews"),
        api.get("/recruiter/applications"),
      ]);

      setInterviews(getList<Interview>(interviewResponse.data, "interviews"));
      setApplications(
        getList<Application>(applicationResponse.data, "applications"),
      );
    } catch {
      setError("Unable to load interviews. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Intentional asynchronous data-fetching effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchData();
  }, [fetchData]);

  const now = new Date();

  const upcoming = interviews.filter(
    (item) => item.status === "Scheduled" && new Date(item.scheduledAt) >= now,
  );

  const completed = interviews.filter((item) => item.status === "Completed");

  const filtered = useMemo(() => {
    return interviews.filter((item) => {
      const candidate = objectOf(item.studentId);
      const job = objectOf(item.jobId);

      const query = search.toLowerCase();

      const matchesSearch =
        getName(candidate).toLowerCase().includes(query) ||
        (candidate?.email || "").toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        (job?.title || "").toLowerCase().includes(query);

      const matchesFilter = filter === "All" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [interviews, search, filter]);

  const updateForm = <K extends keyof InterviewForm>(
    key: K,
    value: InterviewForm[K],
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...emptyForm,
      scheduledAt: toLocalInput(new Date(Date.now() + 86400000)),
    });
    setModalOpen(true);
  };

  const openEdit = (interview: Interview) => {
    const application = objectOf(interview.applicationId);

    setEditing(interview);
    setForm({
      applicationId:
        typeof interview.applicationId === "string"
          ? interview.applicationId
          : application?._id || "",
      title: interview.title,
      scheduledAt: toLocalInput(new Date(interview.scheduledAt)),
      duration: interview.duration,
      type: interview.type,
      meetingLink: interview.meetingLink || "",
      location: interview.location || "",
      interviewer: interview.interviewer || "",
      notes: interview.notes || "",
    });
    setModalOpen(true);
  };

  const saveInterview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving) return;

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        duration: Number(form.duration),
      };

      if (editing) {
        await api.patch(`/recruiter/interviews/${editing._id}`, {
          title: payload.title,
          scheduledAt: payload.scheduledAt,
          duration: payload.duration,
          type: payload.type,
          meetingLink: payload.meetingLink,
          location: payload.location,
          interviewer: payload.interviewer,
          notes: payload.notes,
        });
      } else {
        await api.post("/recruiter/interviews", payload);
      }

      setModalOpen(false);
      setEditing(null);
      await fetchData();
    } catch {
      setError("Unable to save interview. Check the details and try again.");
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (
    interview: Interview,
    status: Interview["status"],
  ) => {
    try {
      await api.patch(`/recruiter/interviews/${interview._id}`, { status });
      await fetchData();
    } catch {
      setError("Unable to update interview status.");
    }
  };

  const deleteInterview = async (interview: Interview) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this interview?",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/recruiter/interviews/${interview._id}`);
      await fetchData();
    } catch {
      setError("Unable to delete interview.");
    }
  };

  const selectedApplication = applications.find(
    (application) => application._id === form.applicationId,
  );

  const applicationCandidate = selectedApplication
    ? objectOf(selectedApplication.studentId)
    : null;

  const applicationJob = selectedApplication
    ? objectOf(selectedApplication.jobId)
    : null;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Talent Acquisition
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            Interview Management
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Schedule, organize and manage candidate interviews.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => void fetchData()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus size={17} />
            Schedule Interview
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          title="Total Interviews"
          value={interviews.length}
          icon={<CalendarDays />}
        />
        <Stat title="Upcoming" value={upcoming.length} icon={<Clock />} />
        <Stat
          title="Completed"
          value={completed.length}
          icon={<CheckCircle2 />}
        />
        <Stat
          title="Candidates"
          value={
            new Set(
              interviews
                .map((item) => {
                  const candidate = objectOf(item.studentId);
                  return candidate?._id;
                })
                .filter(Boolean),
            ).size
          }
          icon={<Users />}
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
              placeholder="Search candidate, job or interview..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-indigo-400"
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-400"
          >
            {["All", "Scheduled", "Completed", "Cancelled", "Rescheduled"].map(
              (status) => (
                <option key={status} value={status}>
                  {status === "All" ? "All statuses" : status}
                </option>
              ),
            )}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="font-semibold text-gray-900">Interview Schedule</h2>
            <p className="mt-1 text-xs text-gray-500">
              {filtered.length} interviews found
            </p>
          </div>
          <CalendarCheck className="text-gray-400" size={21} />
        </div>

        {loading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-24 animate-pulse rounded-xl bg-gray-100"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <CalendarDays size={35} className="mx-auto text-gray-300" />
            <h3 className="mt-4 font-semibold text-gray-900">
              No interviews found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Schedule an interview with one of your applicants to get started.
            </p>
            <button
              onClick={openCreate}
              className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Schedule your first interview
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filtered.map((interview) => {
              const candidate = objectOf(interview.studentId);
              const job = objectOf(interview.jobId);
              const date = new Date(interview.scheduledAt);

              return (
                <div
                  key={interview._id}
                  className="flex flex-col justify-between gap-5 px-6 py-5 hover:bg-gray-50 lg:flex-row lg:items-center"
                >
                  <div className="flex min-w-0 gap-4">
                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                      <span className="text-lg font-bold">
                        {date.getDate()}
                      </span>
                      <span className="text-[10px] font-semibold uppercase">
                        {date.toLocaleDateString("en", { month: "short" })}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-semibold text-gray-900">
                        {interview.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {getName(candidate)}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {candidate?.email || "Candidate email unavailable"}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock size={13} />
                          {date.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <span className="flex items-center gap-1">
                          <BriefcaseBusiness size={13} />
                          {job?.title || "Job interview"}
                        </span>
                        <span className="flex items-center gap-1">
                          {interview.type === "Online" ? (
                            <Video size={13} />
                          ) : interview.type === "Phone" ? (
                            <Phone size={13} />
                          ) : (
                            <MapPin size={13} />
                          )}
                          {interview.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={interview.status} />

                    {interview.meetingLink && interview.type === "Online" && (
                      <a
                        href={interview.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                        title="Open meeting link"
                      >
                        <ExternalLink size={16} />
                      </a>
                    )}

                    {interview.status === "Scheduled" && (
                      <button
                        onClick={() =>
                          void updateStatus(interview, "Completed")
                        }
                        className="rounded-lg border border-emerald-200 p-2 text-emerald-700 hover:bg-emerald-50"
                        title="Mark completed"
                      >
                        <CheckCircle2 size={16} />
                      </button>
                    )}

                    {interview.status !== "Completed" &&
                      interview.status !== "Cancelled" && (
                        <button
                          onClick={() => openEdit(interview)}
                          className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                          title="Edit interview"
                        >
                          <Pencil size={16} />
                        </button>
                      )}

                    {interview.status === "Scheduled" && (
                      <button
                        onClick={() =>
                          void updateStatus(interview, "Cancelled")
                        }
                        className="rounded-lg border border-amber-200 p-2 text-amber-700 hover:bg-amber-50"
                        title="Cancel interview"
                      >
                        <X size={16} />
                      </button>
                    )}

                    <button
                      onClick={() => void deleteInterview(interview)}
                      className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                      title="Delete interview"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModalOpen(false);
          }}
        >
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editing ? "Edit Interview" : "Schedule Interview"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter the interview details below.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveInterview} className="space-y-5 p-6">
              {!editing && (
                <Field label="Select Candidate Application">
                  <select
                    required
                    value={form.applicationId}
                    onChange={(event) =>
                      updateForm("applicationId", event.target.value)
                    }
                    className="form-control"
                  >
                    <option value="">Choose an application</option>
                    {applications.map((application) => {
                      const candidate = objectOf(application.studentId);
                      const job = objectOf(application.jobId);

                      return (
                        <option key={application._id} value={application._id}>
                          {getName(candidate)} — {job?.title || "Job"}
                        </option>
                      );
                    })}
                  </select>
                </Field>
              )}

              {selectedApplication && (
                <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-800">
                  <p className="font-semibold">
                    {getName(applicationCandidate)}
                  </p>
                  <p className="mt-1">
                    {applicationCandidate?.email || "No email available"}
                  </p>
                  <p className="mt-1">
                    {applicationJob?.title || "Job application"}
                  </p>
                </div>
              )}

              <Field label="Interview Title">
                <input
                  required
                  value={form.title}
                  onChange={(event) => updateForm("title", event.target.value)}
                  placeholder="Technical Interview"
                  className="form-control"
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Date and Time">
                  <input
                    type="datetime-local"
                    required
                    min={toLocalInput(new Date())}
                    value={form.scheduledAt}
                    onChange={(event) =>
                      updateForm("scheduledAt", event.target.value)
                    }
                    className="form-control"
                  />
                </Field>

                <Field label="Duration">
                  <select
                    value={form.duration}
                    onChange={(event) =>
                      updateForm("duration", Number(event.target.value))
                    }
                    className="form-control"
                  >
                    {[15, 30, 45, 60, 90, 120].map((duration) => (
                      <option key={duration} value={duration}>
                        {duration} minutes
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Interview Type">
                <select
                  value={form.type}
                  onChange={(event) =>
                    updateForm(
                      "type",
                      event.target.value as InterviewForm["type"],
                    )
                  }
                  className="form-control"
                >
                  <option value="Online">Online</option>
                  <option value="Phone">Phone</option>
                  <option value="In-person">In-person</option>
                </select>
              </Field>

              {form.type === "Online" && (
                <Field label="Meeting Link">
                  <input
                    required
                    type="url"
                    value={form.meetingLink}
                    onChange={(event) =>
                      updateForm("meetingLink", event.target.value)
                    }
                    placeholder="https://meet.google.com/..."
                    className="form-control"
                  />
                </Field>
              )}

              {form.type === "In-person" && (
                <Field label="Interview Location">
                  <input
                    required
                    value={form.location}
                    onChange={(event) =>
                      updateForm("location", event.target.value)
                    }
                    placeholder="Office address"
                    className="form-control"
                  />
                </Field>
              )}

              <Field label="Interviewer">
                <input
                  value={form.interviewer}
                  onChange={(event) =>
                    updateForm("interviewer", event.target.value)
                  }
                  placeholder="Interviewer name"
                  className="form-control"
                />
              </Field>

              <Field label="Interview Notes">
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(event) => updateForm("notes", event.target.value)}
                  placeholder="Agenda, instructions or additional notes..."
                  className="form-control resize-none"
                />
              </Field>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || (!editing && applications.length === 0)}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editing
                      ? "Save Changes"
                      : "Schedule Interview"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .form-control {
          width: 100%;
          border: 1px solid #e5e7eb;
          border-radius: 0.75rem;
          padding: 0.75rem 0.875rem;
          font-size: 0.875rem;
          outline: none;
          background: white;
        }
        .form-control:focus {
          border-color: #818cf8;
          box-shadow: 0 0 0 3px #eef2ff;
        }
      `}</style>
    </div>
  );
}

function Stat({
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

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Scheduled: "bg-blue-50 text-blue-700",
    Completed: "bg-emerald-50 text-emerald-700",
    Cancelled: "bg-red-50 text-red-700",
    Rescheduled: "bg-amber-50 text-amber-700",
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
