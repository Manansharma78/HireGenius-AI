"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code2,
  Plus,
  X,
  Sparkles,
  Save,
  Brain,
  Wrench,
  Users,
} from "lucide-react";

import { getResume, saveResume } from "@/lib/resume";

type SkillCategory = "technical" | "soft" | "tools";

type Skills = {
  technical: string[];
  soft: string[];
  tools: string[];
};

const emptySkills: Skills = {
  technical: [],
  soft: [],
  tools: [],
};

const categories: {
  key: SkillCategory;
  title: string;
  description: string;
  icon: typeof Code2;
  placeholder: string;
}[] = [
  {
    key: "technical",
    title: "Technical Skills",
    description: "Programming languages, frameworks and technical abilities.",
    icon: Code2,
    placeholder: "e.g. Java, React, Python",
  },
  {
    key: "soft",
    title: "Soft Skills",
    description: "Communication, leadership and professional strengths.",
    icon: Users,
    placeholder: "e.g. Leadership, Communication",
  },
  {
    key: "tools",
    title: "Tools & Technologies",
    description: "Developer tools, platforms and technologies you use.",
    icon: Wrench,
    placeholder: "e.g. Git, Docker, AWS",
  },
];

export default function SkillsForm() {
  const [skills, setSkills] = useState<Skills>(emptySkills);

  const [inputs, setInputs] = useState<Record<SkillCategory, string>>({
    technical: "",
    soft: "",
    tools: "",
  });

  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load skills from MongoDB
  useEffect(() => {
    let mounted = true;

    const loadSkills = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getResume();

        console.log("RESUME FROM BACKEND:", response.data);

        const resume = response.data?.resume;
        const backendSkills = resume?.skills;

        if (!mounted) return;

        if (backendSkills) {
          const technical = Array.isArray(backendSkills.technical)
            ? backendSkills.technical.filter(
                (skill: unknown): skill is string => typeof skill === "string",
              )
            : [];

          const soft = Array.isArray(backendSkills.soft)
            ? backendSkills.soft.filter(
                (skill: unknown): skill is string => typeof skill === "string",
              )
            : [];

          const tools = Array.isArray(backendSkills.tools)
            ? backendSkills.tools.filter(
                (skill: unknown): skill is string => typeof skill === "string",
              )
            : [];

          setSkills({
            technical,
            soft,
            tools,
          });

          console.log("LOADED SKILLS:", {
            technical,
            soft,
            tools,
          });
        } else {
          setSkills(emptySkills);
        }
      } catch (error) {
        console.error("Failed to load skills:", error);

        if (mounted) {
          setError(
            "Unable to load your saved skills. Please refresh and try again.",
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadSkills();

    return () => {
      mounted = false;
    };
  }, []);

  const addSkill = (category: SkillCategory) => {
    const value = inputs[category].trim();

    if (!value) return;

    const alreadyExists = skills[category].some(
      (skill) => skill.toLowerCase() === value.toLowerCase(),
    );

    if (alreadyExists) {
      setInputs((previous) => ({
        ...previous,
        [category]: "",
      }));

      return;
    }

    setSkills((previous) => ({
      ...previous,
      [category]: [...previous[category], value],
    }));

    setInputs((previous) => ({
      ...previous,
      [category]: "",
    }));

    setSaved(false);
    setError("");
  };

  const removeSkill = (category: SkillCategory, skillToRemove: string) => {
    setSkills((previous) => ({
      ...previous,
      [category]: previous[category].filter((skill) => skill !== skillToRemove),
    }));

    setSaved(false);
    setError("");
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
    category: SkillCategory,
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSkill(category);
    }
  };

  const saveSkills = async () => {
    try {
      setSaving(true);
      setSaved(false);
      setError("");

      const payload = {
        skills: {
          technical: [...skills.technical],
          soft: [...skills.soft],
          tools: [...skills.tools],
        },
      };

      console.log("SAVING SKILLS:", payload);

      const response = await saveResume(payload);
      console.log("SKILLS SAVE RESPONSE:", response.data?.resume?.skills);

      console.log("SAVE RESPONSE:", response.data);

      setSaved(true);

      setTimeout(() => {
        setSaved(false);
      }, 2500);
    } catch (error) {
      console.error("Failed to save skills:", error);

      setError("Unable to save your skills. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const totalSkills =
    skills.technical.length + skills.soft.length + skills.tools.length;

  return (
    <motion.section
      initial={{
        opacity: 0,
        y: 20,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      className="hg-3d-card rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-slate-900 sm:p-8"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Brain size={17} className="text-blue-600" />

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              Section 03
            </span>
          </div>

          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            Skills
          </h2>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Add the skills that best represent your technical abilities,
            professional strengths and tools you know.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10">
          <Sparkles size={13} />
          {totalSkills} skills
        </div>
      </div>

      {loading ? (
        <div className="mt-8 space-y-6">
          <div className="h-40 animate-pulse rounded-3xl bg-slate-100 dark:bg-white/5" />
          <div className="h-40 animate-pulse rounded-3xl bg-slate-100 dark:bg-white/5" />
          <div className="h-40 animate-pulse rounded-3xl bg-slate-100 dark:bg-white/5" />
        </div>
      ) : (
        <>
          <div className="mt-8 space-y-6">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <div
                  key={category.key}
                  className="rounded-3xl border border-slate-200 bg-slate-50/60 p-5 dark:border-white/10 dark:bg-white/[0.03] sm:p-6"
                >
                  {/* Category header */}
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md">
                      <Icon size={20} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">
                        {category.title}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        {category.description}
                      </p>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="mt-5 flex min-h-10 flex-wrap gap-2">
                    <AnimatePresence mode="popLayout">
                      {skills[category.key].map((skill) => (
                        <motion.div
                          key={skill}
                          initial={{
                            opacity: 0,
                            scale: 0.8,
                          }}
                          animate={{
                            opacity: 1,
                            scale: 1,
                          }}
                          exit={{
                            opacity: 0,
                            scale: 0.8,
                          }}
                          layout
                          className="group flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm dark:border-blue-500/20 dark:bg-slate-900 dark:text-slate-200"
                        >
                          {skill}

                          <button
                            type="button"
                            onClick={() => removeSkill(category.key, skill)}
                            className="rounded-md p-0.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                            aria-label={`Remove ${skill}`}
                          >
                            <X size={14} />
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {skills[category.key].length === 0 && (
                      <p className="py-2 text-xs italic text-slate-400">
                        No skills added yet.
                      </p>
                    )}
                  </div>

                  {/* Add skill */}
                  <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={inputs[category.key]}
                      onChange={(event) =>
                        setInputs((previous) => ({
                          ...previous,
                          [category.key]: event.target.value,
                        }))
                      }
                      onKeyDown={(event) => handleKeyDown(event, category.key)}
                      placeholder={category.placeholder}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                    />

                    <motion.button
                      whileHover={{
                        y: -1,
                      }}
                      whileTap={{
                        scale: 0.97,
                      }}
                      type="button"
                      onClick={() => addSkill(category.key)}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-500/20"
                    >
                      <Plus size={17} />
                      Add Skill
                    </motion.button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* AI tip */}
          <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-500/10 dark:bg-blue-500/5">
            <div className="flex items-start gap-3">
              <Sparkles size={17} className="mt-0.5 shrink-0 text-blue-600" />

              <div>
                <p className="text-sm font-bold text-blue-700 dark:text-blue-400">
                  AI Skill Insight
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Later, HireGenius will compare your skills with job
                  requirements and identify missing or high-value skills.
                </p>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Footer */}
          <div className="mt-7 flex flex-col justify-between gap-4 border-t border-slate-100 pt-6 dark:border-white/10 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-400">
              Press Enter to quickly add a skill.
            </p>

            <motion.button
              whileHover={{
                y: -2,
                scale: 1.02,
              }}
              whileTap={{
                scale: 0.97,
              }}
              onClick={saveSkills}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />

              {saving ? "Saving..." : saved ? "Saved!" : "Save Skills"}
            </motion.button>
          </div>
        </>
      )}
    </motion.section>
  );
}
