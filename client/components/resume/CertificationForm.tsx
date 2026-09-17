"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  Plus,
  Trash2,
  CalendarDays,
  ExternalLink,
  Sparkles,
  Save,
  WandSparkles,
  ShieldCheck,
} from "lucide-react";

import { getResume, saveResume } from "@/lib/resume";

type Certification = {
  id: number;
  name: string;
  organization: string;
  issueDate: string;
  expiryDate: string;
  noExpiry: boolean;
  credentialId: string;
  credentialUrl: string;
};

export default function CertificationsForm() {
  const [certifications, setCertifications] = useState<Certification[]>([]);

  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load certifications from MongoDB
  useEffect(() => {
    let mounted = true;

    const loadCertifications = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getResume();

        console.log("RESUME FROM BACKEND:", response.data);

        const resume = response.data?.resume;
        const backendCertifications = resume?.certifications;

        if (!mounted) return;

        if (Array.isArray(backendCertifications)) {
          const loadedCertifications: Certification[] =
            backendCertifications.map((certification: any) => ({
              id:
                typeof certification.id === "number"
                  ? certification.id
                  : Date.now(),

              name: certification.name ?? "",
              organization: certification.organization ?? "",
              issueDate: certification.issueDate ?? "",
              expiryDate: certification.expiryDate ?? "",
              noExpiry: certification.noExpiry ?? false,
              credentialId: certification.credentialId ?? "",
              credentialUrl: certification.credentialUrl ?? "",
            }));

          setCertifications(loadedCertifications);

          console.log("LOADED CERTIFICATIONS:", loadedCertifications);
        } else {
          setCertifications([]);
        }
      } catch (error) {
        console.error("Failed to load certifications:", error);

        if (mounted) {
          setError("Unable to load your saved certifications.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadCertifications();

    return () => {
      mounted = false;
    };
  }, []);

  const addCertification = () => {
    const newCertification: Certification = {
      id: Date.now(),
      name: "",
      organization: "",
      issueDate: "",
      expiryDate: "",
      noExpiry: false,
      credentialId: "",
      credentialUrl: "",
    };

    setCertifications((previous) => [...previous, newCertification]);

    setSaved(false);
    setError("");
  };

  const updateCertification = (
    id: number,
    field: keyof Certification,
    value: string | boolean,
  ) => {
    setCertifications((previous) =>
      previous.map((certification) =>
        certification.id === id
          ? {
              ...certification,
              [field]: value,
              ...(field === "noExpiry" && value === true
                ? { expiryDate: "" }
                : {}),
            }
          : certification,
      ),
    );

    setSaved(false);
    setError("");
  };

  const removeCertification = (id: number) => {
    setCertifications((previous) =>
      previous.filter((certification) => certification.id !== id),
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
        certifications,
      };

      console.log("SAVING CERTIFICATIONS:", payload);

      const response = await saveResume(payload);

      console.log(
        "CERTIFICATIONS SAVE RESPONSE:",
        response.data?.resume?.certifications,
      );

      console.log("SAVE RESPONSE:", response.data);

      setSaved(true);

      setTimeout(() => {
        setSaved(false);
      }, 2500);
    } catch (error) {
      console.error("Failed to save certifications:", error);

      setError("Unable to save your certifications. Please try again.");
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
            <Award size={17} className="text-blue-600" />

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              Section 06
            </span>
          </div>

          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            Certifications
          </h2>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Add certifications, professional credentials, and verified
            achievements that strengthen your profile.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10">
          <Sparkles size={13} />
          {certifications.length} certifications
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="mt-8">
          <div className="h-64 animate-pulse rounded-3xl bg-slate-100 dark:bg-white/5" />
        </div>
      ) : (
        <>
          {/* Empty state */}
          {certifications.length === 0 && (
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
                <Award size={27} />
              </div>

              <h3 className="mt-5 font-bold text-slate-900 dark:text-white">
                No certifications added yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-5 text-slate-500 dark:text-slate-400">
                Add certifications from platforms, universities, organizations,
                or professional institutions.
              </p>

              <motion.button
                whileHover={{
                  y: -2,
                  scale: 1.02,
                }}
                whileTap={{
                  scale: 0.97,
                }}
                onClick={addCertification}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20"
              >
                <Plus size={17} />
                Add Certification
              </motion.button>
            </motion.div>
          )}

          {/* Certification entries */}
          <div className="mt-8 space-y-6">
            <AnimatePresence>
              {certifications.map((certification, index) => (
                <motion.div
                  key={certification.id}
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
                        <ShieldCheck size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          Certification {index + 1}
                        </p>

                        <p className="text-[11px] text-slate-400">
                          Professional credential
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
                      onClick={() => removeCertification(certification.id)}
                      className="rounded-xl p-2.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                      aria-label="Delete certification"
                    >
                      <Trash2 size={17} />
                    </motion.button>
                  </div>

                  {/* Fields */}
                  <div className="grid gap-5 md:grid-cols-2">
                    {/* Name */}
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Certification Name
                      </label>

                      <input
                        type="text"
                        value={certification.name}
                        onChange={(event) =>
                          updateCertification(
                            certification.id,
                            "name",
                            event.target.value,
                          )
                        }
                        placeholder="e.g. AWS Certified Cloud Practitioner"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      />
                    </div>

                    {/* Organization */}
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Issuing Organization
                      </label>

                      <input
                        type="text"
                        value={certification.organization}
                        onChange={(event) =>
                          updateCertification(
                            certification.id,
                            "organization",
                            event.target.value,
                          )
                        }
                        placeholder="e.g. Amazon Web Services"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      />
                    </div>

                    {/* Issue date */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Issue Date
                      </label>

                      <div className="relative">
                        <CalendarDays
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="month"
                          value={certification.issueDate}
                          onChange={(event) =>
                            updateCertification(
                              certification.id,
                              "issueDate",
                              event.target.value,
                            )
                          }
                          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Expiry date */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Expiry Date
                      </label>

                      <div className="relative">
                        <CalendarDays
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="month"
                          value={certification.expiryDate}
                          disabled={certification.noExpiry}
                          onChange={(event) =>
                            updateCertification(
                              certification.id,
                              "expiryDate",
                              event.target.value,
                            )
                          }
                          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                        />
                      </div>
                    </div>

                    {/* No expiry */}
                    <div className="md:col-span-2">
                      <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]">
                        <input
                          type="checkbox"
                          checked={certification.noExpiry}
                          onChange={(event) =>
                            updateCertification(
                              certification.id,
                              "noExpiry",
                              event.target.checked,
                            )
                          }
                          className="h-4 w-4 accent-blue-600"
                        />

                        <div>
                          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                            This certification does not expire
                          </p>

                          <p className="mt-0.5 text-xs text-slate-400">
                            Expiry date will be disabled.
                          </p>
                        </div>
                      </label>
                    </div>

                    {/* Credential ID */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Credential ID
                      </label>

                      <input
                        type="text"
                        value={certification.credentialId}
                        onChange={(event) =>
                          updateCertification(
                            certification.id,
                            "credentialId",
                            event.target.value,
                          )
                        }
                        placeholder="e.g. ABC123456"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                      />
                    </div>

                    {/* Credential URL */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        Credential URL
                      </label>

                      <div className="relative">
                        <ExternalLink
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="url"
                          value={certification.credentialUrl}
                          onChange={(event) =>
                            updateCertification(
                              certification.id,
                              "credentialUrl",
                              event.target.value,
                            )
                          }
                          placeholder="https://..."
                          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                        />
                      </div>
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
                          AI certification optimization
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                          Later, HireGenius will evaluate how relevant each
                          certification is to your target roles and highlight
                          the most valuable credentials.
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Add another */}
          {certifications.length > 0 && (
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={addCertification}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-blue-200 bg-blue-50/50 py-4 text-sm font-bold text-blue-600 transition hover:bg-blue-50 dark:border-blue-500/20 dark:bg-blue-500/5 dark:hover:bg-blue-500/10"
            >
              <Plus size={18} />
              Add Another Certification
            </motion.button>
          )}

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Footer */}
          {certifications.length > 0 && (
            <div className="mt-7 flex flex-col justify-between gap-4 border-t border-slate-100 pt-6 dark:border-white/10 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Sparkles size={14} className="text-blue-500" />
                AI will later evaluate certification relevance.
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
                    : "Save Certifications"}
              </motion.button>
            </div>
          )}
        </>
      )}
    </motion.section>
  );
}
