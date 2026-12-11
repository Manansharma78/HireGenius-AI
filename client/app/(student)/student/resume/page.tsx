"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FileText,
  Sparkles,
  WandSparkles,
  Eye,
  BrainCircuit,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { getResume, analyzeResume } from "@/lib/resume";

import StudentLayout from "@/components/layouts/StudentLayout";
import PersonalInfoForm from "@/components/resume/PersonalInfoForm";
import EducationForm from "@/components/resume/EducationForm";
import SkillsForm from "@/components/resume/SkillsForm";
import ExperienceForm from "@/components/resume/ExperienceForm";
import ProjectsForm from "@/components/resume/ProjectsForm";
import CertificationsForm from "@/components/resume/CertificationForm";
import AchievementsForm from "@/components/resume/AchievementsForm";

type EducationItem = {
  institution?: string;
  degree?: string;
  fieldOfStudy?: string;
};

type ExperienceItem = {
  company?: string;
  jobTitle?: string;
};

type ProjectItem = {
  name?: string;
  description?: string;
};

type CertificationItem = {
  name?: string;
  organization?: string;
};

type AchievementItem = {
  title?: string;
  organization?: string;
};

type ResumeData = {
  personalInfo?: {
    fullName?: string;
    headline?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    github?: string;
    portfolio?: string;
    summary?: string;
  };

  education?: EducationItem[];

  skills?: {
    technical?: string[];
    soft?: string[];
    tools?: string[];
  };

  experience?: ExperienceItem[];
  projects?: ProjectItem[];
  certifications?: CertificationItem[];
  achievements?: AchievementItem[];

  aiAnalysis?: {
    resumeScore: number;
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
    missingContent: string[];
    analyzedAt?: string;
  };
};

export default function ResumeBuilderPage() {
  const router = useRouter();

  const [resume, setResume] = useState<ResumeData | null>(null);

  const [loading, setLoading] = useState(true);

  const [analyzing, setAnalyzing] = useState(false);

  const [analysisError, setAnalysisError] = useState("");

  /* =====================================================
     AI RESUME ANALYSIS
  ===================================================== */

  const handleAnalyzeResume = async () => {
    try {
      setAnalyzing(true);
      setAnalysisError("");

      console.log("STARTING AI RESUME ANALYSIS...");

      const response = await analyzeResume();

      console.log("AI ANALYSIS RESPONSE:", response.status, response.data);

      if (response.data?.analysis) {
        setResume((previous) => ({
          ...(previous ?? {}),
          aiAnalysis: response.data.analysis,
        }));
      } else {
        throw new Error("No analysis returned from server");
      }
    } catch (error: unknown) {
      const apiError = error as {
        code?: string;
        message?: string;
        response?: {
          data?: {
            message?: string;
          };
        };
      };

      console.error(
        "AI ANALYSIS FAILED:",
        apiError.response?.data || apiError.message || error,
      );

      setAnalysisError(
        apiError.code === "ECONNABORTED"
          ? "AI analysis took too long. Please try again."
          : apiError.response?.data?.message ||
              apiError.message ||
              "Unable to analyze your resume. Please try again.",
      );
    } finally {
      setAnalyzing(false);
    }
  };

  /* =====================================================
     INITIAL LOAD
  ===================================================== */

  useEffect(() => {
    let isMounted = true;

    const fetchResume = async () => {
      try {
        console.log("FETCHING RESUME...");

        const response = await getResume();

        console.log("FULL RESUME RESPONSE:", response.data);

        /*
         * Support the normal backend response:
         *
         * {
         *   success: true,
         *   resume: {...}
         * }
         *
         * Also safely handle a direct resume object.
         */

        const loadedResume =
          response.data?.resume ??
          response.data?.data?.resume ??
          response.data?.data ??
          null;

        console.log("LOADED RESUME:", loadedResume);

        if (isMounted) {
          setResume(loadedResume);
        }
      } catch (error: unknown) {
        console.error("FAILED TO LOAD RESUME:", error);

        if (isMounted) {
          setResume(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }

        console.log("RESUME LOADING FINISHED");
      }
    };

    void fetchResume();

    return () => {
      isMounted = false;
    };
  }, []);

  /* =====================================================
     RESUME PROGRESS
  ===================================================== */

  const calculateResumeProgress = () => {
    if (!resume) {
      return {
        completed: 0,
        total: 7,
        percentage: 0,
      };
    }

    let completed = 0;

    const hasText = (value: unknown) =>
      typeof value === "string" && value.trim().length > 0;

    /* =====================================================
       1. PERSONAL INFORMATION
    ===================================================== */

    const personal = resume.personalInfo;

    const personalComplete =
      !!personal && hasText(personal.fullName) && hasText(personal.email);

    if (personalComplete) {
      completed++;
    }

    /* =====================================================
       2. EDUCATION
    ===================================================== */

    const educationComplete =
      Array.isArray(resume.education) &&
      resume.education.some(
        (education) =>
          hasText(education.institution) &&
          hasText(education.degree) &&
          hasText(education.fieldOfStudy),
      );

    if (educationComplete) {
      completed++;
    }

    /* =====================================================
       3. SKILLS
    ===================================================== */

    const technical = resume.skills?.technical ?? [];

    const soft = resume.skills?.soft ?? [];

    const tools = resume.skills?.tools ?? [];

    const skillsComplete =
      technical.some(hasText) || soft.some(hasText) || tools.some(hasText);

    if (skillsComplete) {
      completed++;
    }

    /* =====================================================
       4. EXPERIENCE
    ===================================================== */

    const experienceComplete =
      Array.isArray(resume.experience) &&
      resume.experience.some(
        (experience) =>
          hasText(experience.company) && hasText(experience.jobTitle),
      );

    if (experienceComplete) {
      completed++;
    }

    /* =====================================================
       5. PROJECTS
    ===================================================== */

    const projectsComplete =
      Array.isArray(resume.projects) &&
      resume.projects.some(
        (project) => hasText(project.name) && hasText(project.description),
      );

    if (projectsComplete) {
      completed++;
    }

    /* =====================================================
       6. CERTIFICATIONS
    ===================================================== */

    const certificationsComplete =
      Array.isArray(resume.certifications) &&
      resume.certifications.some(
        (certification) =>
          hasText(certification.name) && hasText(certification.organization),
      );

    if (certificationsComplete) {
      completed++;
    }

    /* =====================================================
       7. ACHIEVEMENTS
    ===================================================== */

    const achievementsComplete =
      Array.isArray(resume.achievements) &&
      resume.achievements.some(
        (achievement) =>
          hasText(achievement.title) && hasText(achievement.organization),
      );

    if (achievementsComplete) {
      completed++;
    }

    return {
      completed,
      total: 7,
      percentage: Math.round((completed / 7) * 100),
    };
  };

  const resumeProgress = calculateResumeProgress();

  return (
    <StudentLayout>
      <div className="relative min-h-full overflow-hidden bg-slate-50/70 dark:bg-slate-950">
        {/* =====================================================
            AMBIENT BACKGROUND
        ===================================================== */}

        <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-blue-400/5 blur-3xl" />

        <div className="pointer-events-none absolute right-0 top-40 h-96 w-96 rounded-full bg-cyan-400/5 blur-3xl" />

        <main className="relative mx-auto max-w-[1600px] space-y-8 p-5 sm:p-6 lg:p-8 xl:p-10">
          {/* =====================================================
              HEADER
          ===================================================== */}

          <motion.section
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.5,
            }}
          >
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <FileText size={16} className="text-blue-600" />

                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                    Career Toolkit
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  Resume Builder
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-base">
                  Build a professional, ATS-friendly resume and let AI help you
                  make every section stronger.
                </p>
              </div>

              {/* HEADER ACTIONS */}

              <div className="flex flex-wrap items-center gap-3">
                {/* Preview */}

                <motion.button
                  whileHover={{
                    y: -2,
                    scale: 1.02,
                  }}
                  whileTap={{
                    scale: 0.97,
                  }}
                  onClick={() => router.push("/student/resume/preview")}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:shadow-xl"
                >
                  <Eye size={15} />
                  Preview Resume
                </motion.button>

                {/* Analyze */}

                <motion.button
                  whileHover={{
                    y: -2,
                    scale: 1.02,
                  }}
                  whileTap={{
                    scale: 0.97,
                  }}
                  onClick={handleAnalyzeResume}
                  disabled={analyzing}
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-xs font-bold text-blue-600 shadow-sm transition-all hover:border-blue-400 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-blue-500/30 dark:bg-slate-900 dark:text-blue-400 dark:hover:bg-blue-500/10"
                >
                  {analyzing ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <BrainCircuit size={15} />
                  )}

                  {analyzing ? "Analyzing..." : "Analyze Resume"}
                </motion.button>

                {/* AI Badge */}

                <div className="flex w-fit items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10">
                  <Sparkles size={14} />
                  AI Resume Assistant Ready
                </div>
              </div>
            </div>
          </motion.section>

          {/* =====================================================
              RESUME PROGRESS
          ===================================================== */}

          <motion.section
            initial={{
              opacity: 0,
              y: 15,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.05,
            }}
            className="hg-3d-card rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-slate-900 sm:p-8"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  Resume Progress
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Complete each section to build your professional resume.
                </p>
              </div>

              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 dark:bg-blue-500/10">
                {loading
                  ? "Loading..."
                  : `${resumeProgress.completed} / ${resumeProgress.total} sections`}
              </span>
            </div>

            <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
              <motion.div
                initial={{
                  width: 0,
                }}
                animate={{
                  width: loading ? "0%" : `${resumeProgress.percentage}%`,
                }}
                transition={{
                  duration: 0.8,
                  ease: "easeOut",
                }}
                className="hg-gradient h-full rounded-full"
              />
            </div>

            <div className="mt-3 text-right text-xs font-bold text-slate-400">
              {loading
                ? "Loading resume..."
                : `${resumeProgress.percentage}% complete`}
            </div>
          </motion.section>

          {/* =====================================================
              AI ERROR
          ===================================================== */}

          {analysisError && (
            <motion.div
              initial={{
                opacity: 0,
                y: 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
            >
              <AlertCircle size={18} className="shrink-0" />

              <span>{analysisError}</span>
            </motion.div>
          )}

          {/* =====================================================
              AI RESUME ANALYSIS
          ===================================================== */}

          {resume?.aiAnalysis && (
            <motion.section
              initial={{
                opacity: 0,
                y: 15,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="hg-3d-card rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-slate-900 sm:p-8"
            >
              {/* Analysis Header */}

              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <BrainCircuit size={18} className="text-blue-600" />

                    <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                      AI Analysis
                    </span>
                  </div>

                  <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                    Resume Analysis
                  </h2>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    AI has analyzed the quality and completeness of your resume.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold text-green-600">
                  <CheckCircle2 size={15} />
                  Analysis Complete
                </div>
              </div>

              {/* =====================================================
                  RESUME SCORE
              ===================================================== */}

              <div className="mt-7">
                <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-6 dark:border-blue-500/20 dark:bg-blue-500/10">
                  <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                    Resume Score
                  </p>

                  <div className="mt-2 flex items-end gap-2">
                    <span className="text-5xl font-black text-blue-600">
                      {resume.aiAnalysis.resumeScore}
                    </span>

                    <span className="mb-1 text-sm font-bold text-slate-400">
                      / 100
                    </span>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-white dark:bg-white/10">
                    <motion.div
                      initial={{
                        width: 0,
                      }}
                      animate={{
                        width: `${Math.max(
                          0,
                          Math.min(100, resume.aiAnalysis.resumeScore),
                        )}%`,
                      }}
                      transition={{
                        duration: 0.8,
                      }}
                      className="hg-gradient h-full rounded-full"
                    />
                  </div>
                </div>
              </div>

              {/* =====================================================
                  STRENGTHS / WEAKNESSES
              ===================================================== */}

              <div className="mt-6 grid gap-5 lg:grid-cols-2">
                {/* Strengths */}

                <div className="rounded-2xl border border-slate-200 p-5 dark:border-white/10">
                  <h3 className="font-black text-slate-900 dark:text-white">
                    Strengths
                  </h3>

                  <ul className="mt-4 space-y-3">
                    {(resume.aiAnalysis.strengths ?? []).map((item, index) => (
                      <li
                        key={index}
                        className="flex gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300"
                      >
                        <CheckCircle2
                          size={17}
                          className="mt-1 shrink-0 text-green-500"
                        />

                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses */}

                <div className="rounded-2xl border border-slate-200 p-5 dark:border-white/10">
                  <h3 className="font-black text-slate-900 dark:text-white">
                    Areas to Improve
                  </h3>

                  <ul className="mt-4 space-y-3">
                    {(resume.aiAnalysis.weaknesses ?? []).map((item, index) => (
                      <li
                        key={index}
                        className="flex gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300"
                      >
                        <AlertCircle
                          size={17}
                          className="mt-1 shrink-0 text-orange-500"
                        />

                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* =====================================================
                  AI SUGGESTIONS
              ===================================================== */}

              <div className="mt-6 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 p-5 dark:border-blue-500/20 dark:from-blue-500/10 dark:to-cyan-500/10">
                <h3 className="font-black text-slate-900 dark:text-white">
                  AI Suggestions
                </h3>

                <ul className="mt-4 space-y-3">
                  {(resume.aiAnalysis.suggestions ?? []).map((item, index) => (
                    <li
                      key={index}
                      className="flex gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300"
                    >
                      <Sparkles
                        size={16}
                        className="mt-1 shrink-0 text-blue-500"
                      />

                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* =====================================================
                  MISSING CONTENT
              ===================================================== */}

              {(resume.aiAnalysis.missingContent ?? []).length > 0 && (
                <div className="mt-6">
                  <h3 className="font-black text-slate-900 dark:text-white">
                    Missing Content
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {(resume.aiAnalysis.missingContent ?? []).map(
                      (item, index) => (
                        <span
                          key={index}
                          className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400"
                        >
                          {item}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              )}
            </motion.section>
          )}

          {/* =====================================================
              SECTION 1 — PERSONAL INFORMATION
          ===================================================== */}

          <PersonalInfoForm />

          {/* =====================================================
              SECTION 2 — EDUCATION
          ===================================================== */}

          <EducationForm />

          {/* =====================================================
              SECTION 3 — SKILLS
          ===================================================== */}

          <SkillsForm />

          {/* =====================================================
              SECTION 4 — EXPERIENCE
          ===================================================== */}

          <ExperienceForm />

          {/* =====================================================
              SECTION 5 — PROJECTS
          ===================================================== */}

          <ProjectsForm />

          {/* =====================================================
              SECTION 6 — CERTIFICATIONS
          ===================================================== */}

          <CertificationsForm />

          {/* =====================================================
              SECTION 7 — ACHIEVEMENTS
          ===================================================== */}

          <AchievementsForm />

          {/* =====================================================
              AI NOTICE
          ===================================================== */}

          <motion.div
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.2,
            }}
            className="rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 via-indigo-50 to-cyan-50 p-6 dark:border-blue-500/10 dark:from-blue-500/10 dark:via-indigo-500/10 dark:to-cyan-500/10"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md">
                <WandSparkles size={20} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">
                  AI optimization comes after your resume content
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  HireGenius will analyze your resume content and transform your
                  information into practical, ATS-friendly improvements.
                </p>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    </StudentLayout>
  );
}
