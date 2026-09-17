"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw, WifiOff } from "lucide-react";

import { getStudentProfile } from "@/lib/auth";
import { getResume, getLatestATS } from "@/lib/resume";

import StudentLayout from "@/components/layouts/StudentLayout";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import WelcomeBanner from "@/components/dashboard/WelcomeBanner";
import StatsCard from "@/components/dashboard/StatsCard";
import QuickActions from "@/components/dashboard/QuickActions";
import RecommendedJobs from "@/components/dashboard/RecommendedJobs";
import RecentActivity from "@/components/dashboard/RecentActivity";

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

  education?: any[];

  skills?: {
    technical?: string[];
    soft?: string[];
    tools?: string[];
  };

  experience?: any[];
  projects?: any[];
  certifications?: any[];
  achievements?: any[];

  aiAnalysis?: {
    resumeScore?: number;

    strengths?: string[];
    weaknesses?: string[];
    suggestions?: string[];

    analyzedAt?: string;
  };
};

type ATSAnalysis = {
  atsScore?: number;

  matchedKeywords?: string[];
  missingKeywords?: string[];

  skillsMatch?: {
    skill: string;
    matched: boolean;
  }[];

  recommendations?: string[];

  analyzedAt?: string;
};

export default function StudentDashboard() {
  const [student, setStudent] = useState<any>(null);

  const [resume, setResume] = useState<ResumeData | null>(null);

  const [atsAnalysis, setATSAnalysis] = useState<ATSAnalysis | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  /* =====================================================
     FETCH DASHBOARD DATA
  ===================================================== */

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(false);

      const [studentResponse, resumeResponse, atsResponse] = await Promise.all([
        getStudentProfile(),
        getResume(),
        getLatestATS(),
      ]);

      setStudent(studentResponse.data.student);

      const resumeData = resumeResponse.data?.resume ?? null;

      setResume(resumeData);

      /*
       * ATS is completely separate from Resume Analysis.
       *
       * Resume Score:
       * resume.aiAnalysis.resumeScore
       *
       * ATS Score:
       * latest ATS scanner result
       */

      setATSAnalysis(atsResponse.data?.analysis ?? null);

      console.log("DASHBOARD RESUME:", resumeData);

      console.log("DASHBOARD ATS:", atsResponse.data?.analysis ?? null);
    } catch (error) {
      console.error("Dashboard loading error:", error);

      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  /* =====================================================
     RESUME COMPLETION
     7 SECTIONS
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

    /* ---------------------------------------------------
       1. PERSONAL INFORMATION
    --------------------------------------------------- */

    const personal = resume.personalInfo;

    const personalComplete =
      !!personal && hasText(personal.fullName) && hasText(personal.email);

    if (personalComplete) {
      completed++;
    }

    /* ---------------------------------------------------
       2. EDUCATION
    --------------------------------------------------- */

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

    /* ---------------------------------------------------
       3. SKILLS
    --------------------------------------------------- */

    const technical = resume.skills?.technical ?? [];

    const soft = resume.skills?.soft ?? [];

    const tools = resume.skills?.tools ?? [];

    const skillsComplete =
      technical.some(hasText) || soft.some(hasText) || tools.some(hasText);

    if (skillsComplete) {
      completed++;
    }

    /* ---------------------------------------------------
       4. EXPERIENCE
    --------------------------------------------------- */

    const experienceComplete =
      Array.isArray(resume.experience) &&
      resume.experience.some(
        (experience) =>
          hasText(experience.company) && hasText(experience.jobTitle),
      );

    if (experienceComplete) {
      completed++;
    }

    /* ---------------------------------------------------
       5. PROJECTS
    --------------------------------------------------- */

    const projectsComplete =
      Array.isArray(resume.projects) &&
      resume.projects.some(
        (project) => hasText(project.name) && hasText(project.description),
      );

    if (projectsComplete) {
      completed++;
    }

    /* ---------------------------------------------------
       6. CERTIFICATIONS
    --------------------------------------------------- */

    const certificationsComplete =
      Array.isArray(resume.certifications) &&
      resume.certifications.some(
        (certification) =>
          hasText(certification.name) && hasText(certification.organization),
      );

    if (certificationsComplete) {
      completed++;
    }

    /* ---------------------------------------------------
       7. ACHIEVEMENTS
    --------------------------------------------------- */

    const achievementsComplete =
      Array.isArray(resume.achievements) &&
      resume.achievements.some(
        (achievement) =>
          hasText(achievement.title) && hasText(achievement.organization),
      );

    if (achievementsComplete) {
      completed++;
    }

    const total = 7;

    return {
      completed,
      total,
      percentage: Math.round((completed / total) * 100),
    };
  };

  const resumeProgress = calculateResumeProgress();

  /* =====================================================
     REAL RESUME SCORE
     
     This is NOT completion percentage.
     
     Source:
     Resume.aiAnalysis.resumeScore
  ===================================================== */

  const resumeScore =
    typeof resume?.aiAnalysis?.resumeScore === "number"
      ? resume.aiAnalysis.resumeScore
      : null;

  /* =====================================================
     REAL ATS SCORE
     
     This is completely independent of Resume Score.
     
     Source:
     Latest ATS Scanner result
  ===================================================== */

  const atsScore =
    typeof atsAnalysis?.atsScore === "number" ? atsAnalysis.atsScore : null;

  /* =====================================================
     AI SUGGESTIONS
     
     Comes from Resume AI Analysis.
  ===================================================== */

  const suggestionCount = resume?.aiAnalysis?.suggestions?.length ?? 0;

  /* =====================================================
     LOADING STATE
  ===================================================== */

  if (loading) {
    return (
      <StudentLayout>
        <DashboardSkeleton />
      </StudentLayout>
    );
  }

  /* =====================================================
     ERROR STATE
  ===================================================== */

  if (error || !student) {
    return (
      <StudentLayout>
        <div className="flex min-h-[70vh] items-center justify-center p-6">
          <motion.div
            initial={{
              opacity: 0,
              y: 20,
              scale: 0.96,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            transition={{ duration: 0.4 }}
            className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-slate-200/70 bg-white p-8 text-center shadow-2xl dark:border-white/10 dark:bg-slate-900"
          >
            <motion.div
              initial={{
                scale: 0.8,
              }}
              animate={{
                scale: 1,
              }}
              transition={{
                delay: 0.1,
                type: "spring",
                stiffness: 180,
              }}
              className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-500/10"
            >
              <WifiOff size={28} />
            </motion.div>

            <div className="relative mt-6">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                Unable to load dashboard
              </h1>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
                We couldn't retrieve your profile information. Please check your
                connection and try again.
              </p>
            </div>

            <motion.button
              whileHover={{
                y: -2,
                scale: 1.02,
              }}
              whileTap={{
                scale: 0.97,
              }}
              onClick={fetchDashboard}
              className="relative mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:shadow-xl"
            >
              <RefreshCw size={17} />
              Try Again
            </motion.button>

            <div className="mt-6 flex items-center justify-center gap-2 text-[11px] font-medium text-slate-400">
              <AlertTriangle size={13} />
              HireGenius couldn't reach the server
            </div>
          </motion.div>
        </div>
      </StudentLayout>
    );
  }

  /* =====================================================
     DASHBOARD
  ===================================================== */

  return (
    <StudentLayout>
      <div className="relative min-h-full overflow-hidden bg-slate-50/70 dark:bg-slate-950">
        {/* Ambient background */}

        <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-blue-400/5 blur-3xl" />

        <div className="pointer-events-none absolute right-0 top-96 h-96 w-96 rounded-full bg-cyan-400/5 blur-3xl" />

        <motion.main
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            duration: 0.5,
          }}
          className="relative mx-auto max-w-[1800px] space-y-10 p-5 sm:p-6 lg:p-8 xl:p-10"
        >
          {/* =================================================
              WELCOME
          ================================================= */}

          <WelcomeBanner />

          {/* =================================================
              STATS
          ================================================= */}

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {/* ---------------------------------------------
                RESUME SCORE
                --------------------------------------------- */}

            <StatsCard
              title="Resume Score"
              value={resumeScore !== null ? `${resumeScore}%` : "—"}
              color="text-blue-600"
            />

            {/* ---------------------------------------------
                ATS SCORE

                Completely separate from Resume Score.
                --------------------------------------------- */}

            <StatsCard
              title="ATS Score"
              value={atsScore !== null ? `${atsScore}%` : "—"}
              color="text-green-600"
            />

            {/* ---------------------------------------------
                APPLICATIONS

                Still 0 until Application backend exists.
                --------------------------------------------- */}

            <StatsCard title="Applications" value="0" color="text-purple-600" />

            {/* ---------------------------------------------
                AI SUGGESTIONS

                Number of suggestions generated by
                Resume AI Analysis.
                --------------------------------------------- */}

            <StatsCard
              title="AI Suggestions"
              value={`${suggestionCount}`}
              color="text-orange-500"
            />
          </div>

          {/* =================================================
              RESUME PROGRESS
          ================================================= */}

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
            className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-slate-900 sm:p-8"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  Resume Progress
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Complete all sections to build your professional resume.
                </p>
              </div>

              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 dark:bg-blue-500/10">
                {resumeProgress.completed} / {resumeProgress.total} sections
              </span>
            </div>

            <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
              <motion.div
                initial={{
                  width: 0,
                }}
                animate={{
                  width: `${resumeProgress.percentage}%`,
                }}
                transition={{
                  duration: 0.8,
                  ease: "easeOut",
                }}
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500"
              />
            </div>

            <div className="mt-3 text-right text-xs font-bold text-slate-400">
              {resumeProgress.percentage}% complete
            </div>
          </motion.section>

          {/* =================================================
              QUICK ACTIONS
          ================================================= */}

          <QuickActions />

          {/* =================================================
              RECOMMENDED JOBS
          ================================================= */}

          <RecommendedJobs />

          {/* =================================================
              RECENT ACTIVITY
          ================================================= */}

          <RecentActivity />
        </motion.main>
      </div>
    </StudentLayout>
  );
}
