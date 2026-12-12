"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import axios from "axios";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  MapPin,
  GraduationCap,
  Wallet,
  CalendarDays,
  Loader2,
  AlertCircle,
  Plus,
  X,
} from "lucide-react";

type JobForm = {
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
};

export default function CreateJobPage() {
  const router = useRouter();

  const [form, setForm] = useState<JobForm>({
    title: "",
    company: "",
    location: "",
    employmentType: "Full-time",
    workMode: "On-site",
    experienceRequired: "Fresher",
    description: "",
    educationRequirements: "",
    salaryMin: "",
    salaryMax: "",
    applicationDeadline: "",
  });

  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [preferredSkills, setPreferredSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [preferredInput, setPreferredInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field: keyof JobForm, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const addSkill = (type: "required" | "preferred") => {
    const value =
      type === "required" ? skillInput.trim() : preferredInput.trim();

    if (!value) return;

    if (type === "required") {
      if (!requiredSkills.includes(value)) {
        setRequiredSkills((previous) => [...previous, value]);
      }
      setSkillInput("");
    } else {
      if (!preferredSkills.includes(value)) {
        setPreferredSkills((previous) => [...previous, value]);
      }
      setPreferredInput("");
    }
  };

  const removeSkill = (type: "required" | "preferred", skill: string) => {
    if (type === "required") {
      setRequiredSkills((previous) =>
        previous.filter((item) => item !== skill),
      );
    } else {
      setPreferredSkills((previous) =>
        previous.filter((item) => item !== skill),
      );
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!requiredSkills.length) {
      setError("Add at least one required skill.");
      return;
    }

    if (
      form.salaryMin &&
      form.salaryMax &&
      Number(form.salaryMin) > Number(form.salaryMax)
    ) {
      setError("Minimum salary cannot exceed maximum salary.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...form,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
        applicationDeadline: form.applicationDeadline || undefined,
        requiredSkills,
        preferredSkills,
      };

      await api.post("/recruiter/jobs", payload);

      router.push("/recruiter/jobs");
      router.refresh();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Unable to create job listing.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white";

  const labelClass =
    "mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300";

  return (
    <div className="min-h-full bg-slate-50/70 p-5 dark:bg-slate-950 sm:p-6 lg:p-8">
      <main className="mx-auto max-w-5xl space-y-7">
        {/* Header */}
        <div>
          <Link
            href="/recruiter/jobs"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Job Management
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <BriefcaseBusiness size={23} />
            </div>

            <div>
              <h1 className="text-3xl font-black text-slate-900 dark:text-white">
                Create a Job
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Publish an opportunity and start receiving applications.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic information */}
          <section className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:p-8">
            <div className="mb-7">
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Basic Information
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Provide the essential details about the position.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>Job Title *</label>
                <input
                  required
                  maxLength={120}
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. Full Stack Developer"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Company Name *</label>
                <div className="relative">
                  <Building2
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    required
                    value={form.company}
                    onChange={(e) => updateField("company", e.target.value)}
                    placeholder="Company name"
                    className={`${inputClass} pl-11`}
                  />
                </div>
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
                    placeholder="e.g. Mohali, Punjab"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Employment Type *</label>
                <select
                  required
                  value={form.employmentType}
                  onChange={(e) =>
                    updateField("employmentType", e.target.value)
                  }
                  className={inputClass}
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Internship</option>
                  <option>Contract</option>
                  <option>Freelance</option>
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
                  <option>On-site</option>
                  <option>Remote</option>
                  <option>Hybrid</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Experience Required *</label>
                <select
                  required
                  value={form.experienceRequired}
                  onChange={(e) =>
                    updateField("experienceRequired", e.target.value)
                  }
                  className={inputClass}
                >
                  <option>Fresher</option>
                  <option>0-1 years</option>
                  <option>1-2 years</option>
                  <option>2-3 years</option>
                  <option>3-5 years</option>
                  <option>5-8 years</option>
                  <option>8+ years</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Education Requirements</label>
                <div className="relative">
                  <GraduationCap
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={form.educationRequirements}
                    onChange={(e) =>
                      updateField("educationRequirements", e.target.value)
                    }
                    placeholder="e.g. B.Tech, BCA, MCA"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Description */}
          <section className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:p-8">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Job Description
            </h2>
            <p className="mb-5 mt-1 text-sm text-slate-500">
              Explain the responsibilities and expectations.
            </p>

            <label className={labelClass}>Description *</label>
            <textarea
              required
              minLength={20}
              rows={8}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Describe the role, responsibilities, qualifications and expectations..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
            />
          </section>

          {/* Skills */}
          <section className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:p-8">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Required Skills
            </h2>
            <p className="mb-5 mt-1 text-sm text-slate-500">
              Add skills candidates must possess.
            </p>

            <div className="flex gap-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill("required");
                  }
                }}
                placeholder="e.g. React, Node.js, TypeScript"
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => addSkill("required")}
                className="flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white"
              >
                <Plus size={17} />
                Add
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {requiredSkills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill("required", skill)}
                    aria-label={`Remove ${skill}`}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>

            <div className="mb-5 mt-8">
              <h3 className="font-bold text-slate-800 dark:text-white">
                Preferred Skills
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Optional additional skills.
              </p>
            </div>

            <div className="flex gap-2">
              <input
                value={preferredInput}
                onChange={(e) => setPreferredInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill("preferred");
                  }
                }}
                placeholder="Add preferred skill"
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => addSkill("preferred")}
                className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-600 dark:border-white/10 dark:text-slate-300"
              >
                <Plus size={17} />
                Add
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {preferredSkills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 dark:bg-white/5 dark:text-slate-300"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill("preferred", skill)}
                    aria-label={`Remove ${skill}`}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          </section>

          {/* Compensation and deadline */}
          <section className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:p-8">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Compensation & Deadline
            </h2>
            <p className="mb-6 mt-1 text-sm text-slate-500">
              Salary is optional. Leave it blank if not disclosed.
            </p>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Minimum Salary (₹ / year)</label>
                <div className="relative">
                  <Wallet
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="number"
                    min="0"
                    value={form.salaryMin}
                    onChange={(e) => updateField("salaryMin", e.target.value)}
                    placeholder="300000"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Maximum Salary (₹ / year)</label>
                <div className="relative">
                  <Wallet
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="number"
                    min="0"
                    value={form.salaryMax}
                    onChange={(e) => updateField("salaryMax", e.target.value)}
                    placeholder="600000"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Application Deadline</label>
                <div className="relative">
                  <CalendarDays
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={form.applicationDeadline}
                    onChange={(e) =>
                      updateField("applicationDeadline", e.target.value)
                    }
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Link
              href="/recruiter/jobs"
              className="flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-7 text-sm font-bold text-slate-600 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-cyan-500 px-8 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Plus size={18} />
                  Publish Job
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
