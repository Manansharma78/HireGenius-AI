"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GraduationCap,
  Plus,
  Trash2,
  CalendarDays,
  School,
  BookOpen,
  Award,
  Save,
  Sparkles,
} from "lucide-react";

import { getResume, saveResume } from "@/lib/resume";

type Education = {
  id: number;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startYear: string;
  endYear: string;
  grade: string;
  description: string;
};

export default function EducationForm() {
  const [education, setEducation] = useState<Education[]>([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load education from MongoDB
  useEffect(() => {
    const loadEducation = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getResume();

        const savedEducation = response.data?.resume?.education;

        if (Array.isArray(savedEducation)) {
          setEducation(savedEducation);
        }
      } catch (error) {
        console.error("Failed to load education:", error);

        setError(
          "Unable to load your saved education. Please refresh and try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadEducation();
  }, []);

  const addEducation = () => {
    const newEducation: Education = {
      id: Date.now(),
      institution: "",
      degree: "",
      fieldOfStudy: "",
      startYear: "",
      endYear: "",
      grade: "",
      description: "",
    };

    setEducation((previous) => [...previous, newEducation]);
    setSaved(false);
    setError("");
  };

  const updateEducation = (
    id: number,
    field: keyof Education,
    value: string,
  ) => {
    setEducation((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    );

    setSaved(false);
    setError("");
  };

  const removeEducation = (id: number) => {
    setEducation((previous) => previous.filter((item) => item.id !== id));

    setSaved(false);
    setError("");
  };

  const saveEducation = async () => {
    try {
      setSaving(true);
      setSaved(false);
      setError("");

      await saveResume({
        education,
      });

      setSaved(true);

      setTimeout(() => {
        setSaved(false);
      }, 2500);
    } catch (error) {
      console.error("Failed to save education:", error);

      setError("Unable to save your education. Please try again.");
    } finally {
      setSaving(false);
    }
  };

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
            <GraduationCap size={17} className="text-blue-600" />

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              Section 02
            </span>
          </div>

          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            Education
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Add your academic background, degrees and achievements.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10">
          <Sparkles size={13} />
          AI Ready
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="mt-8 space-y-4">
          <div className="h-32 animate-pulse rounded-3xl bg-slate-100 dark:bg-white/5" />
        </div>
      ) : (
        <>
          {/* Empty state */}
          {education.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-white/10 dark:bg-white/[0.03]"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10">
                <GraduationCap size={27} />
              </div>

              <h3 className="mt-5 font-bold text-slate-900 dark:text-white">
                No education added yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-5 text-slate-500 dark:text-slate-400">
                Add your college, university, school or other relevant
                educational qualifications.
              </p>

              <motion.button
                whileHover={{
                  y: -2,
                  scale: 1.02,
                }}
                whileTap={{
                  scale: 0.97,
                }}
                onClick={addEducation}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20"
              >
                <Plus size={17} />
                Add Education
              </motion.button>
            </motion.div>
          )}

          {/* Education entries */}
          <div className="mt-8 space-y-6">
            <AnimatePresence>
              {education.map((item, index) => (
                <motion.div
                  key={item.id}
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
                  className="relative rounded-3xl border border-slate-200 bg-slate-50/60 p-5 dark:border-white/10 dark:bg-white/[0.03] sm:p-6"
                >
                  {/* Entry header */}
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md">
                        <GraduationCap size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          Education {index + 1}
                        </p>

                        <p className="text-[11px] text-slate-400">
                          Academic qualification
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
                      onClick={() => removeEducation(item.id)}
                      className="rounded-xl p-2.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                      aria-label="Delete education"
                    >
                      <Trash2 size={17} />
                    </motion.button>
                  </div>

                  {/* Fields */}
                  <div className="grid gap-5 md:grid-cols-2">
                    {/* Institution */}
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Institution
                      </label>

                      <div className="relative">
                        <School
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="text"
                          value={item.institution}
                          onChange={(event) =>
                            updateEducation(
                              item.id,
                              "institution",
                              event.target.value,
                            )
                          }
                          placeholder="e.g. Chitkara University"
                          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Degree */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Degree
                      </label>

                      <div className="relative">
                        <GraduationCap
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="text"
                          value={item.degree}
                          onChange={(event) =>
                            updateEducation(
                              item.id,
                              "degree",
                              event.target.value,
                            )
                          }
                          placeholder="e.g. B.Tech"
                          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Field */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Field of Study
                      </label>

                      <div className="relative">
                        <BookOpen
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="text"
                          value={item.fieldOfStudy}
                          onChange={(event) =>
                            updateEducation(
                              item.id,
                              "fieldOfStudy",
                              event.target.value,
                            )
                          }
                          placeholder="e.g. Computer Science"
                          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Start year */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Start Year
                      </label>

                      <div className="relative">
                        <CalendarDays
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="text"
                          value={item.startYear}
                          onChange={(event) =>
                            updateEducation(
                              item.id,
                              "startYear",
                              event.target.value,
                            )
                          }
                          placeholder="e.g. 2023"
                          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                        />
                      </div>
                    </div>

                    {/* End year */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        End Year
                      </label>

                      <div className="relative">
                        <CalendarDays
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="text"
                          value={item.endYear}
                          onChange={(event) =>
                            updateEducation(
                              item.id,
                              "endYear",
                              event.target.value,
                            )
                          }
                          placeholder="e.g. 2027 or Present"
                          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Grade */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        CGPA / Percentage
                      </label>

                      <div className="relative">
                        <Award
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="text"
                          value={item.grade}
                          onChange={(event) =>
                            updateEducation(
                              item.id,
                              "grade",
                              event.target.value,
                            )
                          }
                          placeholder="e.g. 8.5 CGPA"
                          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Description
                        <span className="ml-2 font-normal text-slate-400">
                          Optional
                        </span>
                      </label>

                      <textarea
                        rows={4}
                        value={item.description}
                        onChange={(event) =>
                          updateEducation(
                            item.id,
                            "description",
                            event.target.value,
                          )
                        }
                        placeholder="Add relevant coursework, achievements, activities or academic highlights..."
                        className="w-full resize-none rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Add another */}
          {education.length > 0 && (
            <motion.button
              whileHover={{
                y: -2,
              }}
              whileTap={{
                scale: 0.98,
              }}
              onClick={addEducation}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-blue-200 bg-blue-50/50 py-4 text-sm font-bold text-blue-600 transition hover:bg-blue-50 dark:border-blue-500/20 dark:bg-blue-500/5 dark:hover:bg-blue-500/10"
            >
              <Plus size={18} />
              Add Another Education
            </motion.button>
          )}

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Footer */}
          {education.length > 0 && (
            <div className="mt-7 flex flex-col justify-between gap-4 border-t border-slate-100 pt-6 dark:border-white/10 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Sparkles size={14} className="text-blue-500" />
                AI will later use your education to improve job matching.
              </div>

              <motion.button
                whileHover={{
                  y: -2,
                  scale: 1.02,
                }}
                whileTap={{
                  scale: 0.97,
                }}
                onClick={saveEducation}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} />

                {saving ? "Saving..." : saved ? "Saved!" : "Save Education"}
              </motion.button>
            </div>
          )}
        </>
      )}
    </motion.section>
  );
}
