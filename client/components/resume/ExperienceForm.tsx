"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BriefcaseBusiness,
  Plus,
  Trash2,
  CalendarDays,
  MapPin,
  Sparkles,
  Save,
  WandSparkles,
} from "lucide-react";

import { getResume, saveResume } from "@/lib/resume";

type Experience = {
  id: number;
  company: string;
  jobTitle: string;
  employmentType: string;
  location: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  responsibilities: string;
  achievements: string;
};

const employmentTypes = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Freelance",
  "Apprenticeship",
];

export default function ExperienceForm() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load experience from MongoDB
  useEffect(() => {
    let mounted = true;

    const loadExperience = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getResume();

        console.log("RESUME FROM BACKEND:", response.data);

        const resume = response.data?.resume;
        const backendExperience = resume?.experience;

        if (!mounted) return;

        if (Array.isArray(backendExperience)) {
          const loadedExperience: Experience[] = backendExperience.map(
            (experience: any) => ({
              id:
                typeof experience.id === "number" ? experience.id : Date.now(),

              company: experience.company ?? "",
              jobTitle: experience.jobTitle ?? "",
              employmentType: experience.employmentType ?? "Internship",
              location: experience.location ?? "",
              startDate: experience.startDate ?? "",
              endDate: experience.endDate ?? "",
              currentlyWorking: experience.currentlyWorking ?? false,
              responsibilities: experience.responsibilities ?? "",
              achievements: experience.achievements ?? "",
            }),
          );

          setExperiences(loadedExperience);

          console.log("LOADED EXPERIENCE:", loadedExperience);
        } else {
          setExperiences([]);
        }
      } catch (error) {
        console.error("Failed to load experience:", error);

        if (mounted) {
          setError("Unable to load your saved experience.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadExperience();

    return () => {
      mounted = false;
    };
  }, []);

  const addExperience = () => {
    const newExperience: Experience = {
      id: Date.now(),
      company: "",
      jobTitle: "",
      employmentType: "Internship",
      location: "",
      startDate: "",
      endDate: "",
      currentlyWorking: false,
      responsibilities: "",
      achievements: "",
    };

    setExperiences((previous) => [...previous, newExperience]);

    setSaved(false);
    setError("");
  };

  const updateExperience = (
    id: number,
    field: keyof Experience,
    value: string | boolean,
  ) => {
    setExperiences((previous) =>
      previous.map((experience) =>
        experience.id === id
          ? {
              ...experience,
              [field]: value,
              ...(field === "currentlyWorking" && value === true
                ? { endDate: "" }
                : {}),
            }
          : experience,
      ),
    );

    setSaved(false);
    setError("");
  };

  const removeExperience = (id: number) => {
    setExperiences((previous) =>
      previous.filter((experience) => experience.id !== id),
    );

    setSaved(false);
    setError("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaved(false);
      setError("");

      const payload = {
        experience: experiences,
      };

      console.log("SAVING EXPERIENCE:", payload);

      const response = await saveResume(payload);

      console.log(
        "EXPERIENCE SAVE RESPONSE:",
        response.data?.resume?.experience,
      );

      console.log("SAVE RESPONSE:", response.data);

      setSaved(true);

      setTimeout(() => {
        setSaved(false);
      }, 2500);
    } catch (error) {
      console.error("Failed to save experience:", error);

      setError("Unable to save your experience. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="hg-3d-card rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-slate-900 sm:p-8"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <BriefcaseBusiness size={17} className="text-blue-600" />

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              Section 04
            </span>
          </div>

          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            Experience
          </h2>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Add internships, jobs, freelance work, or other professional
            experience.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10">
          <Sparkles size={13} />
          {experiences.length} experience
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="mt-8 space-y-6">
          <div className="h-64 animate-pulse rounded-3xl bg-slate-100 dark:bg-white/5" />
        </div>
      ) : (
        <>
          {/* Empty state */}
          {experiences.length === 0 && (
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.98,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-white/10 dark:bg-white/[0.03]"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10">
                <BriefcaseBusiness size={27} />
              </div>

              <h3 className="mt-5 font-bold text-slate-900 dark:text-white">
                No experience added yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-5 text-slate-500 dark:text-slate-400">
                Add your internships, jobs, freelance work, or other
                professional experience.
              </p>

              <motion.button
                whileHover={{
                  y: -2,
                  scale: 1.02,
                }}
                whileTap={{
                  scale: 0.97,
                }}
                onClick={addExperience}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20"
              >
                <Plus size={17} />
                Add Experience
              </motion.button>
            </motion.div>
          )}

          {/* Experience entries */}
          <div className="mt-8 space-y-6">
            <AnimatePresence>
              {experiences.map((experience, index) => (
                <motion.div
                  key={experience.id}
                  initial={{
                    opacity: 0,
                    y: 20,
                    scale: 0.98,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                  }}
                  exit={{
                    opacity: 0,
                    height: 0,
                    scale: 0.98,
                  }}
                  className="rounded-3xl border border-slate-200 bg-slate-50/60 p-5 dark:border-white/10 dark:bg-white/[0.03] sm:p-6"
                >
                  {/* Entry header */}
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md">
                        <BriefcaseBusiness size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          Experience {index + 1}
                        </p>

                        <p className="text-[11px] text-slate-400">
                          Professional experience
                        </p>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{
                        scale: 1.08,
                      }}
                      whileTap={{
                        scale: 0.9,
                      }}
                      onClick={() => removeExperience(experience.id)}
                      className="rounded-xl p-2.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                      aria-label="Delete experience"
                    >
                      <Trash2 size={17} />
                    </motion.button>
                  </div>

                  {/* Fields */}
                  <div className="grid gap-5 md:grid-cols-2">
                    {/* Company */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Company / Organization
                      </label>

                      <input
                        type="text"
                        value={experience.company}
                        onChange={(event) =>
                          updateExperience(
                            experience.id,
                            "company",
                            event.target.value,
                          )
                        }
                        placeholder="e.g. Google"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      />
                    </div>

                    {/* Job title */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Job Title
                      </label>

                      <input
                        type="text"
                        value={experience.jobTitle}
                        onChange={(event) =>
                          updateExperience(
                            experience.id,
                            "jobTitle",
                            event.target.value,
                          )
                        }
                        placeholder="e.g. Software Engineering Intern"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      />
                    </div>

                    {/* Employment type */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Employment Type
                      </label>

                      <select
                        value={experience.employmentType}
                        onChange={(event) =>
                          updateExperience(
                            experience.id,
                            "employmentType",
                            event.target.value,
                          )
                        }
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition-all hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      >
                        {employmentTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Location */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Location
                      </label>

                      <div className="relative">
                        <MapPin
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="text"
                          value={experience.location}
                          onChange={(event) =>
                            updateExperience(
                              experience.id,
                              "location",
                              event.target.value,
                            )
                          }
                          placeholder="e.g. Bengaluru, India / Remote"
                          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Start date */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Start Date
                      </label>

                      <div className="relative">
                        <CalendarDays
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="month"
                          value={experience.startDate}
                          onChange={(event) =>
                            updateExperience(
                              experience.id,
                              "startDate",
                              event.target.value,
                            )
                          }
                          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                        />
                      </div>
                    </div>

                    {/* End date */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        End Date
                      </label>

                      <div className="relative">
                        <CalendarDays
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="month"
                          value={experience.endDate}
                          disabled={experience.currentlyWorking}
                          onChange={(event) =>
                            updateExperience(
                              experience.id,
                              "endDate",
                              event.target.value,
                            )
                          }
                          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Current job */}
                    <div className="md:col-span-2">
                      <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]">
                        <input
                          type="checkbox"
                          checked={experience.currentlyWorking}
                          onChange={(event) =>
                            updateExperience(
                              experience.id,
                              "currentlyWorking",
                              event.target.checked,
                            )
                          }
                          className="h-4 w-4 accent-blue-600"
                        />

                        <div>
                          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                            I currently work here
                          </p>

                          <p className="mt-0.5 text-xs text-slate-400">
                            End date will be disabled.
                          </p>
                        </div>
                      </label>
                    </div>

                    {/* Responsibilities */}
                    <div className="md:col-span-2">
                      <div className="mb-2 flex items-center justify-between">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                          Responsibilities
                        </label>

                        <span className="text-[11px] text-slate-400">
                          What did you do?
                        </span>
                      </div>

                      <textarea
                        rows={5}
                        value={experience.responsibilities}
                        onChange={(event) =>
                          updateExperience(
                            experience.id,
                            "responsibilities",
                            event.target.value,
                          )
                        }
                        placeholder={`Example:
• Developed responsive web applications using React
• Built REST APIs using Node.js and Express
• Collaborated with the development team`}
                        className="w-full resize-none rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      />
                    </div>

                    {/* Achievements */}
                    <div className="md:col-span-2">
                      <div className="mb-2 flex items-center gap-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                          Achievements / Impact
                        </label>

                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:bg-blue-500/10">
                          AI Enhanced
                        </span>
                      </div>

                      <textarea
                        rows={5}
                        value={experience.achievements}
                        onChange={(event) =>
                          updateExperience(
                            experience.id,
                            "achievements",
                            event.target.value,
                          )
                        }
                        placeholder={`Example:
• Improved application performance by 30%
• Reduced API response time by 40%
• Increased user engagement by 20%`}
                        className="w-full resize-none rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      />
                    </div>
                  </div>

                  {/* AI helper */}
                  <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-500/10 dark:bg-blue-500/5">
                    <div className="flex items-start gap-3">
                      <WandSparkles
                        size={17}
                        className="mt-0.5 shrink-0 text-blue-600"
                      />

                      <div>
                        <p className="text-sm font-bold text-blue-700 dark:text-blue-400">
                          AI bullet-point optimization
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                          Later, HireGenius will transform your basic
                          responsibilities into measurable, ATS-friendly
                          achievement bullets.
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Add another */}
          {experiences.length > 0 && (
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={addExperience}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-blue-200 bg-blue-50/50 py-4 text-sm font-bold text-blue-600 transition hover:bg-blue-50 dark:border-blue-500/20 dark:bg-blue-500/5 dark:hover:bg-blue-500/10"
            >
              <Plus size={18} />
              Add Another Experience
            </motion.button>
          )}

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Footer */}
          {experiences.length > 0 && (
            <div className="mt-7 flex flex-col justify-between gap-4 border-t border-slate-100 pt-6 dark:border-white/10 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Sparkles size={14} className="text-blue-500" />
                AI will later optimize your experience for ATS and impact.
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

                {saving ? "Saving..." : saved ? "Saved!" : "Save Experience"}
              </motion.button>
            </div>
          )}
        </>
      )}
    </motion.section>
  );
}
