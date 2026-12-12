"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import api from "@/lib/api";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  MapPin,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";

interface Job {
  _id: string;
  title: string;
  company: string;
  location: string;
  employmentType: string;
  workMode: string;
  experienceRequired: string | number;
  description: string;
  educationRequirements?: string;
  salaryMin?: number;
  salaryMax?: number;
  applicationDeadline?: string;
  requiredSkills?: string[];
  preferredSkills?: string[];
}

interface JobForm {
  title: string;
  company: string;
  location: string;
  employmentType: string;
  workMode: string;
  experienceRequired: string;
  description: string;
  educationRequirements: string;
  salaryMin: string;
  salaryMax: string;
  applicationDeadline: string;
  requiredSkills: string;
  preferredSkills: string;
}

const initialForm: JobForm = {
  title: "",
  company: "",
  location: "",
  employmentType: "Full-time",
  workMode: "On-site",
  experienceRequired: "",
  description: "",
  educationRequirements: "",
  salaryMin: "",
  salaryMax: "",
  applicationDeadline: "",
  requiredSkills: "",
  preferredSkills: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

export default function EditJobPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const jobId = params.id;

  const [form, setForm] = useState<JobForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const fetchJob = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/recruiter/jobs");

      const jobs: Job[] = Array.isArray(response.data)
        ? response.data
        : (response.data.jobs ??
          response.data.data?.jobs ??
          response.data.data ??
          []);

      const job = jobs.find((item) => item._id === jobId);

      if (!job) {
        setError("Job not found or you do not have permission to edit it.");
        return;
      }

      setForm({
        title: job.title ?? "",
        company: job.company ?? "",
        location: job.location ?? "",
        employmentType: job.employmentType ?? "Full-time",
        workMode: job.workMode ?? "On-site",
        experienceRequired: String(job.experienceRequired ?? ""),
        description: job.description ?? "",
        educationRequirements: job.educationRequirements ?? "",
        salaryMin: job.salaryMin != null ? String(job.salaryMin) : "",
        salaryMax: job.salaryMax != null ? String(job.salaryMax) : "",
        applicationDeadline: job.applicationDeadline
          ? new Date(job.applicationDeadline).toISOString().split("T")[0]
          : "",
        requiredSkills: (job.requiredSkills ?? []).join(", "),
        preferredSkills: (job.preferredSkills ?? []).join(", "),
      });
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Unable to load this job. Please try again.",
        );
      } else {
        setError("Something went wrong while loading the job.");
      }
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    // Intentional asynchronous data-fetching effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchJob();
  }, [fetchJob]);

  const updateField = (field: keyof JobForm, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (
      form.salaryMin &&
      form.salaryMax &&
      Number(form.salaryMin) > Number(form.salaryMax)
    ) {
      setError("Minimum salary cannot be greater than maximum salary.");
      return;
    }

    try {
      setSaving(true);

      await api.patch(`/recruiter/jobs/${jobId}`, {
        title: form.title.trim(),
        company: form.company.trim(),
        location: form.location.trim(),
        employmentType: form.employmentType,
        workMode: form.workMode,
        experienceRequired: form.experienceRequired.trim(),
        description: form.description.trim(),
        educationRequirements: form.educationRequirements.trim(),
        salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
        applicationDeadline: form.applicationDeadline || undefined,
        requiredSkills: form.requiredSkills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        preferredSkills: form.preferredSkills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      });

      setSuccess(true);

      setTimeout(() => {
        router.push("/recruiter/jobs");
      }, 1000);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Unable to update job. Please try again.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-blue-600" size={36} />
          <p className="mt-4 text-sm text-slate-500">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (error && !form.title) {
    return (
      <div className="mx-auto max-w-3xl py-16">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle className="mx-auto text-red-500" size={36} />
          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Unable to load job
          </h2>
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <Link
            href="/recruiter/jobs"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
          >
            <ArrowLeft size={16} />
            Back to Jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl pb-12">
      <Link
        href="/recruiter/jobs"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Back to Jobs
      </Link>

      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <BriefcaseBusiness size={23} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Edit Job
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Update your job posting and requirements.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={19} />
          Job updated successfully! Redirecting...
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-7">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <Building2 className="text-blue-600" size={21} />
            <h2 className="text-lg font-bold text-slate-900">
              Basic Information
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Job Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="e.g. Software Engineer"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Company Name *</label>
              <input
                required
                value={form.company}
                onChange={(e) => updateField("company", e.target.value)}
                placeholder="Company name"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Job Location *</label>
              <div className="relative">
                <MapPin
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  required
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="e.g. Bengaluru, India"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Employment Type *</label>
              <select
                required
                value={form.employmentType}
                onChange={(e) => updateField("employmentType", e.target.value)}
                className={inputClass}
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
                <option value="Freelance">Freelance</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Work Mode *</label>
              <select
                required
                value={form.workMode}
                onChange={(e) => updateField("workMode", e.target.value)}
                className={inputClass}
              >
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Experience Required *</label>
              <input
                required
                value={form.experienceRequired}
                onChange={(e) =>
                  updateField("experienceRequired", e.target.value)
                }
                placeholder="e.g. 0-2 years"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 text-lg font-bold text-slate-900">
            Job Description
          </h2>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>Description *</label>
              <textarea
                required
                rows={7}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe the role, responsibilities and expectations..."
                className={`${inputClass} resize-y`}
              />
            </div>

            <div>
              <label className={labelClass}>Education Requirements</label>
              <input
                value={form.educationRequirements}
                onChange={(e) =>
                  updateField("educationRequirements", e.target.value)
                }
                placeholder="e.g. B.Tech, BCA, MCA or equivalent"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 text-lg font-bold text-slate-900">
            Skills & Compensation
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelClass}>Required Skills *</label>
              <input
                required
                value={form.requiredSkills}
                onChange={(e) => updateField("requiredSkills", e.target.value)}
                placeholder="React, Node.js, TypeScript, MongoDB"
                className={inputClass}
              />
              <p className="mt-2 text-xs text-slate-400">
                Separate skills using commas.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Preferred Skills</label>
              <input
                value={form.preferredSkills}
                onChange={(e) => updateField("preferredSkills", e.target.value)}
                placeholder="AWS, Docker, Kubernetes"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Minimum Salary (₹ / year)</label>
              <input
                type="number"
                min="0"
                value={form.salaryMin}
                onChange={(e) => updateField("salaryMin", e.target.value)}
                placeholder="e.g. 400000"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Maximum Salary (₹ / year)</label>
              <input
                type="number"
                min="0"
                value={form.salaryMax}
                onChange={(e) => updateField("salaryMax", e.target.value)}
                placeholder="e.g. 800000"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Application Deadline</label>
              <input
                type="date"
                value={form.applicationDeadline}
                onChange={(e) =>
                  updateField("applicationDeadline", e.target.value)
                }
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            href="/recruiter/jobs"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <X size={17} />
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving || success}
            className="flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-700 to-cyan-500 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
