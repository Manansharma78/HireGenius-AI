"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderKanban,
  Plus,
  Trash2,
  CalendarDays,
  ExternalLink,
  Sparkles,
  Save,
  WandSparkles,
  Code2,
} from "lucide-react";

import { getResume, saveResume } from "@/lib/resume";

type Project = {
  id: number;
  name: string;
  description: string;
  technologies: string;
  liveUrl: string;
  startDate: string;
  endDate: string;
  contributions: string;
};

export default function ProjectsForm() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load projects from MongoDB
  useEffect(() => {
    let mounted = true;

    const loadProjects = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getResume();

        console.log("RESUME FROM BACKEND:", response.data);

        const resume = response.data?.resume;
        const backendProjects = resume?.projects;

        if (!mounted) return;

        if (Array.isArray(backendProjects)) {
          const loadedProjects: Project[] = backendProjects.map(
            (project: any) => ({
              id: typeof project.id === "number" ? project.id : Date.now(),

              name: project.name ?? "",
              description: project.description ?? "",
              technologies: project.technologies ?? "",
              githubUrl: project.githubUrl ?? "",
              liveUrl: project.liveUrl ?? "",
              startDate: project.startDate ?? "",
              endDate: project.endDate ?? "",
              contributions: project.contributions ?? "",
            }),
          );

          setProjects(loadedProjects);

          console.log("LOADED PROJECTS:", loadedProjects);
        } else {
          setProjects([]);
        }
      } catch (error) {
        console.error("Failed to load projects:", error);

        if (mounted) {
          setError("Unable to load your saved projects.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadProjects();

    return () => {
      mounted = false;
    };
  }, []);

  const addProject = () => {
    const newProject: Project = {
      id: Date.now(),
      name: "",
      description: "",
      technologies: "",
      liveUrl: "",
      startDate: "",
      endDate: "",
      contributions: "",
    };

    setProjects((previous) => [...previous, newProject]);

    setSaved(false);
    setError("");
  };

  const updateProject = (id: number, field: keyof Project, value: string) => {
    setProjects((previous) =>
      previous.map((project) =>
        project.id === id
          ? {
              ...project,
              [field]: value,
            }
          : project,
      ),
    );

    setSaved(false);
    setError("");
  };

  const removeProject = (id: number) => {
    setProjects((previous) => previous.filter((project) => project.id !== id));

    setSaved(false);
    setError("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaved(false);
      setError("");

      const payload = {
        projects: projects,
      };

      console.log("SAVING PROJECTS:", payload);

      const response = await saveResume(payload);

      console.log("PROJECTS SAVE RESPONSE:", response.data?.resume?.projects);

      console.log("SAVE RESPONSE:", response.data);

      setSaved(true);

      setTimeout(() => {
        setSaved(false);
      }, 2500);
    } catch (error) {
      console.error("Failed to save projects:", error);

      setError("Unable to save your projects. Please try again.");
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
            <FolderKanban size={17} className="text-blue-600" />

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              Section 05
            </span>
          </div>

          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            Projects
          </h2>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Showcase the projects that demonstrate your technical skills,
            problem-solving ability, and real-world experience.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10">
          <Sparkles size={13} />
          {projects.length} projects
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
          {projects.length === 0 && (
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
                <FolderKanban size={27} />
              </div>

              <h3 className="mt-5 font-bold text-slate-900 dark:text-white">
                No projects added yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-5 text-slate-500 dark:text-slate-400">
                Add your strongest academic, personal, freelance, or open-source
                projects.
              </p>

              <motion.button
                whileHover={{
                  y: -2,
                  scale: 1.02,
                }}
                whileTap={{
                  scale: 0.97,
                }}
                onClick={addProject}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20"
              >
                <Plus size={17} />
                Add Project
              </motion.button>
            </motion.div>
          )}

          {/* Projects */}
          <div className="mt-8 space-y-6">
            <AnimatePresence>
              {projects.map((project, index) => (
                <motion.div
                  key={project.id}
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
                  {/* Project header */}
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md">
                        <Code2 size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          Project {index + 1}
                        </p>

                        <p className="text-[11px] text-slate-400">
                          Technical project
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
                      onClick={() => removeProject(project.id)}
                      className="rounded-xl p-2.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                      aria-label="Delete project"
                    >
                      <Trash2 size={17} />
                    </motion.button>
                  </div>

                  {/* Fields */}
                  <div className="grid gap-5 md:grid-cols-2">
                    {/* Project name */}
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Project Name
                      </label>

                      <input
                        type="text"
                        value={project.name}
                        onChange={(event) =>
                          updateProject(project.id, "name", event.target.value)
                        }
                        placeholder="e.g. HireGenius AI Recruitment Platform"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      />
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Project Description
                      </label>

                      <textarea
                        rows={4}
                        value={project.description}
                        onChange={(event) =>
                          updateProject(
                            project.id,
                            "description",
                            event.target.value,
                          )
                        }
                        placeholder="Briefly explain what the project does and what problem it solves."
                        className="w-full resize-none rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      />
                    </div>

                    {/* Technologies */}
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Technologies / Tech Stack
                      </label>

                      <input
                        type="text"
                        value={project.technologies}
                        onChange={(event) =>
                          updateProject(
                            project.id,
                            "technologies",
                            event.target.value,
                          )
                        }
                        placeholder="e.g. React, Next.js, Node.js, MongoDB, AWS"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      />
                    </div>

                    {/* GitHub */}
                    

                    {/* Live URL */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Live Demo URL
                      </label>

                      <div className="relative">
                        <ExternalLink
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="url"
                          value={project.liveUrl}
                          onChange={(event) =>
                            updateProject(
                              project.id,
                              "liveUrl",
                              event.target.value,
                            )
                          }
                          placeholder="https://your-project.com"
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
                          value={project.startDate}
                          onChange={(event) =>
                            updateProject(
                              project.id,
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
                          value={project.endDate}
                          onChange={(event) =>
                            updateProject(
                              project.id,
                              "endDate",
                              event.target.value,
                            )
                          }
                          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Contributions */}
                    <div className="md:col-span-2">
                      <div className="mb-2 flex items-center gap-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                          Key Contributions / Impact
                        </label>

                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:bg-blue-500/10">
                          AI Enhanced
                        </span>
                      </div>

                      <textarea
                        rows={5}
                        value={project.contributions}
                        onChange={(event) =>
                          updateProject(
                            project.id,
                            "contributions",
                            event.target.value,
                          )
                        }
                        placeholder={`Example:
• Built authentication system using JWT
• Improved API response time by 35%
• Designed responsive dashboard for 1,000+ users`}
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
                          AI project optimization
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                          Later, HireGenius will analyze your project and create
                          concise, measurable, ATS-friendly bullet points.
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Add another */}
          {projects.length > 0 && (
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={addProject}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-blue-200 bg-blue-50/50 py-4 text-sm font-bold text-blue-600 transition hover:bg-blue-50 dark:border-blue-500/20 dark:bg-blue-500/5 dark:hover:bg-blue-500/10"
            >
              <Plus size={18} />
              Add Another Project
            </motion.button>
          )}

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Footer */}
          {projects.length > 0 && (
            <div className="mt-7 flex flex-col justify-between gap-4 border-t border-slate-100 pt-6 dark:border-white/10 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Sparkles size={14} className="text-blue-500" />
                AI will later optimize your projects for ATS and impact.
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

                {saving ? "Saving..." : saved ? "Saved!" : "Save Projects"}
              </motion.button>
            </div>
          )}
        </>
      )}
    </motion.section>
  );
}
