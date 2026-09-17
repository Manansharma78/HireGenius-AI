"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  FileText,
  Sparkles,
  Save,
  Link,
  GitBranch,
} from "lucide-react";

import { getResume, saveResume } from "@/lib/resume";

type PersonalInfo = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
  summary: string;
};

const emptyPersonalInfo: PersonalInfo = {
  fullName: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  portfolio: "",
  summary: "",
};

export default function PersonalInfoForm() {
  const [formData, setFormData] =
    useState<PersonalInfo>(emptyPersonalInfo);

  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load saved resume data
  useEffect(() => {
    const loadResume = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getResume();

        const personalInfo = response.data?.resume?.personalInfo;

        if (personalInfo) {
          setFormData({
            fullName: personalInfo.fullName ?? "",
            headline: personalInfo.headline ?? "",
            email: personalInfo.email ?? "",
            phone: personalInfo.phone ?? "",
            location: personalInfo.location ?? "",
            linkedin: personalInfo.linkedin ?? "",
            github: personalInfo.github ?? "",
            portfolio: personalInfo.portfolio ?? "",
            summary: personalInfo.summary ?? "",
          });
        }
      } catch (error) {
        console.error("Failed to load resume:", error);

        setError(
          "Unable to load your saved resume information.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadResume();
  }, []);

  const updateField = (
    field: keyof PersonalInfo,
    value: string,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSaved(false);
    setError("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaved(false);
      setError("");

      await saveResume({
        personalInfo: formData,
      });

      setSaved(true);

      setTimeout(() => {
        setSaved(false);
      }, 2500);
    } catch (error) {
      console.error("Failed to save personal information:", error);

      setError(
        "Unable to save your information. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    {
      name: "fullName" as const,
      label: "Full Name",
      placeholder: "e.g. John Doe",
      icon: User,
      type: "text",
    },
    {
      name: "headline" as const,
      label: "Professional Headline",
      placeholder: "e.g. Full Stack Developer",
      icon: FileText,
      type: "text",
    },
    {
      name: "email" as const,
      label: "Email Address",
      placeholder: "you@example.com",
      icon: Mail,
      type: "email",
    },
    {
      name: "phone" as const,
      label: "Phone Number",
      placeholder: "+91 98765 43210",
      icon: Phone,
      type: "tel",
    },
    {
      name: "location" as const,
      label: "Location",
      placeholder: "e.g. Chandigarh, India",
      icon: MapPin,
      type: "text",
    },
    {
      name: "linkedin" as const,
      label: "LinkedIn",
      placeholder: "linkedin.com/in/yourname",
      icon:  Link,
      type: "url",
    },
    {
      name: "github" as const,
      label: "GitHub",
      placeholder: "github.com/yourusername",
      icon: GitBranch,
      type: "url",
    },
    {
      name: "portfolio" as const,
      label: "Portfolio",
      placeholder: "yourportfolio.com",
      icon: Globe,
      type: "url",
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="hg-3d-card rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-slate-900 sm:p-8"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <User size={17} className="text-blue-600" />

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              Section 01
            </span>
          </div>

          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tell employers who you are and how they can contact you.
          </p>
        </div>

        {/* AI badge */}
        <div className="flex w-fit items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10">
          <Sparkles size={13} />
          AI Ready
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="mt-8 space-y-4">
          <div className="h-12 animate-pulse rounded-2xl bg-slate-100 dark:bg-white/5" />
          <div className="h-12 animate-pulse rounded-2xl bg-slate-100 dark:bg-white/5" />
          <div className="h-12 animate-pulse rounded-2xl bg-slate-100 dark:bg-white/5" />
        </div>
      ) : (
        <>
          {/* Form */}
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {fields.map((field) => {
              const Icon = field.icon;

              return (
                <div key={field.name}>
                  <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                    {field.label}
                  </label>

                  <div className="relative">
                    <Icon
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type={field.type}
                      value={formData[field.name]}
                      onChange={(event) =>
                        updateField(
                          field.name,
                          event.target.value,
                        )
                      }
                      placeholder={field.placeholder}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:hover:border-blue-500/30 dark:focus:bg-white/[0.05]"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Professional Summary
              </label>

              <span className="text-[11px] font-medium text-slate-400">
                {formData.summary.length}/500
              </span>
            </div>

            <textarea
              value={formData.summary}
              onChange={(event) => {
                if (event.target.value.length <= 500) {
                  updateField(
                    "summary",
                    event.target.value,
                  );
                }
              }}
              rows={6}
              placeholder="Write a short professional summary about your skills, experience and career goals..."
              className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:hover:border-blue-500/30 dark:focus:bg-white/[0.05]"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Bottom */}
          <div className="mt-7 flex flex-col justify-between gap-4 border-t border-slate-100 pt-6 dark:border-white/10 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Sparkles size={14} className="text-blue-500" />

              AI will later help optimize this information.
            </div>

            <motion.button
              whileHover={{
                y: -2,
                scale: 1.02,
              }}
              whileTap={{
                scale: 0.97,
              }}
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />

              {saving
                ? "Saving..."
                : saved
                  ? "Saved!"
                  : "Save Information"}
            </motion.button>
          </div>
        </>
      )}
    </motion.section>
  );
}