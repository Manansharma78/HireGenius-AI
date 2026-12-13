"use client";

import api from "@/lib/api";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Sparkles,
  Target,
  CheckCircle2,
  AlertTriangle,
  Upload,
  FileUp,
  X,
  Loader2,
} from "lucide-react";

import StudentLayout from "@/components/layouts/StudentLayout";
import axios from "axios";

interface ATSAnalysis {
  id?: string;
  atsScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  skillsMatch: {
    skill: string;
    matched: boolean;
  }[];
  recommendations?: string[];
  atsRecommendations?: string[];
  analyzedAt?: string;
}

interface ApiErrorResponse {
  message?: string;
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return (
      error.response?.data?.message || error.message || "Something went wrong."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong.";
}

export default function ATSPage() {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jobFile, setJobFile] = useState<File | null>(null);

  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const [analysis, setAnalysis] = useState<ATSAnalysis | null>(null);

  const [loading, setLoading] = useState(false);
  const [loadingSaved, setLoadingSaved] = useState(true);
  const [error, setError] = useState("");

  const [resumeExtracting, setResumeExtracting] = useState(false);

  const [jobExtracting, setJobExtracting] = useState(false);

  const allowedTypes = [".pdf", ".docx", ".txt"];

  // =========================================================
  // LOAD SAVED ATS ANALYSIS
  // =========================================================

  useEffect(() => {
    const loadSavedAnalysis = async () => {
      try {
        setLoadingSaved(true);

        const response = await api.get("/ats/latest");

        if (response.data?.success && response.data?.analysis) {
          setAnalysis(response.data.analysis);

          console.log("SAVED ATS ANALYSIS LOADED:", response.data.analysis);
        }
      } catch (error: unknown) {
        // 404 simply means the student has not
        // performed an ATS scan yet.
        if (!axios.isAxiosError(error) || error.response?.status !== 404) {
          console.error("LOAD ATS ANALYSIS FAILED:", getErrorMessage(error));
        }
      } finally {
        setLoadingSaved(false);
      }
    };

    loadSavedAnalysis();
  }, []);

  // =========================================================
  // FILE VALIDATION
  // =========================================================

  const isAllowedFile = (file: File) => {
    const extension = "." + file.name.split(".").pop()?.toLowerCase();

    return allowedTypes.includes(extension);
  };

  // =========================================================
  // FILE EXTRACTION
  // =========================================================

  const extractTextFromFile = async (file: File, type: "resume" | "job") => {
    try {
      if (!isAllowedFile(file)) {
        setError("Please upload a PDF, DOCX, or TXT file.");
        return;
      }

      if (type === "resume") {
        setResumeExtracting(true);
      } else {
        setJobExtracting(true);
      }

      setError("");

      const formData = new FormData();

      formData.append("file", file);

      const response = await api.post("/upload/extract", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Unable to extract file");
      }

      const extractedText = response.data.text;

      if (!extractedText?.trim()) {
        throw new Error("No readable text was found in this file.");
      }

      if (type === "resume") {
        setResumeText(extractedText);
      } else {
        setJobDescription(extractedText);
      }
    } catch (error: unknown) {
      console.error("FILE EXTRACTION ERROR:", getErrorMessage(error));

      if (type === "resume") {
        setResumeFile(null);
        setResumeText("");
      } else {
        setJobFile(null);
        setJobDescription("");
      }

      setError(getErrorMessage(error));
    } finally {
      if (type === "resume") {
        setResumeExtracting(false);
      } else {
        setJobExtracting(false);
      }
    }
  };

  // =========================================================
  // UPLOAD HANDLERS
  // =========================================================

  const handleResumeUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setResumeFile(file);
    setAnalysis(null);

    await extractTextFromFile(file, "resume");

    event.target.value = "";
  };

  const handleJobUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setJobFile(file);
    setAnalysis(null);

    await extractTextFromFile(file, "job");

    event.target.value = "";
  };

  // =========================================================
  // REMOVE FILES
  // =========================================================

  const removeResume = () => {
    setResumeFile(null);
    setResumeText("");
    setAnalysis(null);
    setError("");
  };

  const removeJob = () => {
    setJobFile(null);
    setJobDescription("");
    setAnalysis(null);
    setError("");
  };

  // =========================================================
  // ATS ANALYSIS
  // =========================================================

  const handleAnalyze = async () => {
    if (!resumeFile) {
      setError("Please upload your resume first.");
      return;
    }

    if (!jobFile) {
      setError("Please upload the job description first.");
      return;
    }

    if (resumeExtracting || jobExtracting) {
      setError("Please wait until both files finish processing.");
      return;
    }

    if (!resumeText.trim()) {
      setError("Resume text could not be extracted.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Job description text could not be extracted.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setAnalysis(null);

      const response = await api.post(
        "/ats/analyze",
        {
          resume: resumeText,
          jobDescription,
        },
        {
          timeout: 60000,
        },
      );

      if (!response.data?.success) {
        throw new Error(response.data?.message || "ATS analysis failed");
      }

      setAnalysis(response.data.analysis);
    } catch (error: unknown) {
      console.error("ATS ANALYSIS FAILED:", getErrorMessage(error));

      setError(
        getErrorMessage(error) || "Unable to analyze resume. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // LOADING SAVED RESULT
  // =========================================================

  if (loadingSaved) {
    return (
      <StudentLayout>
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="flex items-center gap-3 text-sm font-semibold text-slate-500">
            <Loader2 size={20} className="animate-spin" />
            Loading ATS analysis...
          </div>
        </div>
      </StudentLayout>
    );
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <StudentLayout>
      <div className="relative min-h-full overflow-hidden bg-slate-50/70 dark:bg-slate-950">
        <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-blue-400/5 blur-3xl" />

        <div className="pointer-events-none absolute right-0 top-40 h-96 w-96 rounded-full bg-cyan-400/5 blur-3xl" />

        <main className="relative mx-auto max-w-[1600px] space-y-8 p-5 sm:p-6 lg:p-8 xl:p-10">
          {/* HEADER */}

          <motion.section
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
          >
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Target size={16} className="text-blue-600" />

                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                    Career Toolkit
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  ATS Scanner
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-base">
                  Upload your resume and a target job description to analyze ATS
                  compatibility.
                </p>
              </div>

              <div className="flex w-fit items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10">
                <Sparkles size={14} />
                AI ATS Scanner
              </div>
            </div>
          </motion.section>

          {/* UPLOAD SECTION */}

          <section className="grid gap-6 lg:grid-cols-2">
            {/* RESUME */}

            <div className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-slate-900 sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10">
                  <FileText size={20} />
                </div>

                <div>
                  <h2 className="font-black text-slate-900 dark:text-white">
                    Upload Resume
                  </h2>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Upload your current resume.
                  </p>
                </div>
              </div>

              {!resumeFile ? (
                <label className="group flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 transition hover:border-blue-400 hover:bg-blue-50/40 dark:border-white/10 dark:bg-white/5">
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={handleResumeUpload}
                    className="hidden"
                  />

                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10">
                    {resumeExtracting ? (
                      <Loader2 size={28} className="animate-spin" />
                    ) : (
                      <Upload size={28} />
                    )}
                  </div>

                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {resumeExtracting
                      ? "Processing resume..."
                      : "Click to upload your resume"}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    PDF, DOCX or TXT
                  </p>
                </label>
              ) : (
                <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-blue-100 bg-blue-50/40 p-6 dark:border-blue-500/20 dark:bg-blue-500/5">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-500/20">
                    <FileText size={28} />
                  </div>

                  <p className="mt-4 max-w-full truncate text-sm font-bold text-slate-800 dark:text-white">
                    {resumeFile.name}
                  </p>

                  {resumeText && (
                    <div className="mt-3 flex items-center gap-1 text-xs font-bold text-green-600">
                      <CheckCircle2 size={14} />
                      Text extracted successfully
                    </div>
                  )}

                  <div className="mt-5 flex gap-3">
                    <label className="cursor-pointer rounded-xl bg-white px-4 py-2 text-xs font-bold text-blue-600 shadow-sm dark:bg-slate-800">
                      <input
                        type="file"
                        accept=".pdf,.docx,.txt"
                        onChange={handleResumeUpload}
                        className="hidden"
                      />
                      Replace
                    </label>

                    <button
                      onClick={removeResume}
                      className="inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50"
                    >
                      <X size={14} />
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* JOB DESCRIPTION */}

            <div className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-slate-900 sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10">
                  <FileUp size={20} />
                </div>

                <div>
                  <h2 className="font-black text-slate-900 dark:text-white">
                    Upload Job Description
                  </h2>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Upload the target job description.
                  </p>
                </div>
              </div>

              {!jobFile ? (
                <label className="group flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 transition hover:border-cyan-400 hover:bg-cyan-50/40 dark:border-white/10 dark:bg-white/5">
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={handleJobUpload}
                    className="hidden"
                  />

                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10">
                    {jobExtracting ? (
                      <Loader2 size={28} className="animate-spin" />
                    ) : (
                      <Upload size={28} />
                    )}
                  </div>

                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {jobExtracting
                      ? "Processing job description..."
                      : "Click to upload job description"}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    PDF, DOCX or TXT
                  </p>
                </label>
              ) : (
                <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-cyan-100 bg-cyan-50/40 p-6 dark:border-cyan-500/20 dark:bg-cyan-500/5">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-600 dark:bg-cyan-500/20">
                    <FileText size={28} />
                  </div>

                  <p className="mt-4 max-w-full truncate text-sm font-bold text-slate-800 dark:text-white">
                    {jobFile.name}
                  </p>

                  {jobDescription && (
                    <div className="mt-3 flex items-center gap-1 text-xs font-bold text-green-600">
                      <CheckCircle2 size={14} />
                      Text extracted successfully
                    </div>
                  )}

                  <div className="mt-5 flex gap-3">
                    <label className="cursor-pointer rounded-xl bg-white px-4 py-2 text-xs font-bold text-cyan-600 shadow-sm dark:bg-slate-800">
                      <input
                        type="file"
                        accept=".pdf,.docx,.txt"
                        onChange={handleJobUpload}
                        className="hidden"
                      />
                      Replace
                    </label>

                    <button
                      onClick={removeJob}
                      className="inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50"
                    >
                      <X size={14} />
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* ERROR */}

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-600 dark:border-red-500/20 dark:bg-red-500/10">
              <div className="flex items-center gap-2">
                <AlertTriangle size={17} />
                {error}
              </div>
            </div>
          )}

          {/* ANALYZE */}

          <div className="flex justify-center">
            <motion.button
              whileHover={{
                y: -2,
                scale: 1.02,
              }}
              whileTap={{
                scale: 0.97,
              }}
              onClick={handleAnalyze}
              disabled={
                loading ||
                resumeExtracting ||
                jobExtracting ||
                !resumeText ||
                !jobDescription
              }
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-7 py-4 text-sm font-black text-white shadow-lg shadow-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Analyzing ATS...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Scan Resume
                </>
              )}
            </motion.button>
          </div>

          {/* RESULTS */}

          <section className="grid gap-6 lg:grid-cols-3">
            {/* SCORE */}

            <div className="rounded-3xl border border-slate-200/70 bg-white p-6 dark:border-white/10 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600 dark:bg-green-500/10">
                  <Target size={20} />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    ATS Score
                  </p>

                  <p className="text-3xl font-black text-slate-900 dark:text-white">
                    {analysis ? `${analysis.atsScore}/100` : "—"}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm text-slate-500">
                Job-specific ATS compatibility score.
              </p>
            </div>

            {/* MATCHED */}

            <div className="rounded-3xl border border-slate-200/70 bg-white p-6 dark:border-white/10 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10">
                  <CheckCircle2 size={20} />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Matched Keywords
                  </p>

                  <p className="text-3xl font-black text-slate-900 dark:text-white">
                    {analysis ? (analysis.matchedKeywords?.length ?? 0) : "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* MISSING */}

            <div className="rounded-3xl border border-slate-200/70 bg-white p-6 dark:border-white/10 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-500 dark:bg-orange-500/10">
                  <AlertTriangle size={20} />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Missing Keywords
                  </p>

                  <p className="text-3xl font-black text-slate-900 dark:text-white">
                    {analysis ? (analysis.missingKeywords?.length ?? 0) : "—"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* DETAILS */}

          {analysis && (
            <section className="grid gap-6 lg:grid-cols-2">
              {/* SKILLS */}

              <div className="rounded-3xl border border-slate-200/70 bg-white p-6 dark:border-white/10 dark:bg-slate-900">
                <h2 className="text-lg font-black text-slate-900 dark:text-white">
                  Skills Match
                </h2>

                <div className="mt-5 space-y-3">
                  {analysis.skillsMatch?.map((item, index) => (
                    <div
                      key={`${item.skill}-${index}`}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-white/5"
                    >
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {item.skill}
                      </span>

                      <span
                        className={
                          item.matched
                            ? "text-xs font-bold text-green-600"
                            : "text-xs font-bold text-red-500"
                        }
                      >
                        {item.matched ? "Matched" : "Missing"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* RECOMMENDATIONS */}

              <div className="rounded-3xl border border-slate-200/70 bg-white p-6 dark:border-white/10 dark:bg-slate-900">
                <h2 className="text-lg font-black text-slate-900 dark:text-white">
                  ATS Recommendations
                </h2>

                <div className="mt-5 space-y-3">
                  {(
                    analysis.atsRecommendations ||
                    analysis.recommendations ||
                    []
                  ).map((recommendation: string, index: number) => (
                    <div
                      key={index}
                      className="flex gap-3 rounded-xl bg-slate-50 p-4 dark:bg-white/5"
                    >
                      <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0 text-blue-600"
                      />

                      <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                        {recommendation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* INFO */}

          <section className="rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 via-indigo-50 to-cyan-50 p-6 dark:border-blue-500/10 dark:from-blue-500/10 dark:via-indigo-500/10 dark:to-cyan-500/10">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md">
                <Sparkles size={20} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">
                  Job-specific ATS analysis
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  The ATS Scanner evaluates your resume against a specific job
                  description and identifies relevant keywords, skills,
                  requirements, and improvements.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </StudentLayout>
  );
}
