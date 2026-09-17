"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getResume } from "@/lib/resume";
import { Download, ArrowLeft, ExternalLink } from "lucide-react";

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

  education?: {
    id: number;
    institution?: string;
    degree?: string;
    fieldOfStudy?: string;
    startYear?: string;
    endYear?: string;
    grade?: string;
    description?: string;
  }[];

  skills?: {
    technical?: string[];
    soft?: string[];
    tools?: string[];
  };

  experience?: {
    id: number;
    company?: string;
    jobTitle?: string;
    employmentType?: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    currentlyWorking?: boolean;
    responsibilities?: string;
    achievements?: string;
  }[];

  projects?: {
    id: number;
    name?: string;
    description?: string;
    technologies?: string;
    githubUrl?: string;
    liveUrl?: string;
    startDate?: string;
    endDate?: string;
    contributions?: string;
  }[];

  certifications?: {
    id: number;
    name?: string;
    organization?: string;
    issueDate?: string;
    expiryDate?: string;
    noExpiry?: boolean;
    credentialId?: string;
    credentialUrl?: string;
  }[];

  achievements?: {
    id: number;
    title?: string;
    organization?: string;
    date?: string;
    position?: string;
    description?: string;
    credentialUrl?: string;
  }[];
};

export default function ResumePreview() {
  const router = useRouter();

  const [resume, setResume] = useState<ResumeData | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadResume = async () => {
      try {
        const response = await getResume();

        console.log("RESUME PREVIEW DATA:", response.data);

        setResume(response.data?.resume ?? null);
      } catch (error) {
        console.error("Failed to load resume preview:", error);
      } finally {
        setLoading(false);
      }
    };

    loadResume();
  }, []);

  const handleDownload = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex min-h-[600px] items-center justify-center bg-slate-100">
        <div className="text-sm font-medium text-slate-500">
          Loading resume...
        </div>
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="flex min-h-[600px] items-center justify-center bg-slate-100 px-6">
        <div className="rounded-2xl border border-slate-200 bg-white px-8 py-6 text-center shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            No resume data found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Complete your resume sections first.
          </p>

          <button
            type="button"
            onClick={() => router.push("/student/resume")}
            className="mt-5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white"
          >
            Back to Resume Builder
          </button>
        </div>
      </div>
    );
  }

  const personal = resume.personalInfo ?? {};

  const skills = resume.skills ?? {};

  return (
    <div className="min-h-full bg-slate-100 dark:bg-slate-950">
      {/* =====================================================
          PREVIEW CONTROLS
      ===================================================== */}

      <div className="resume-controls mx-auto flex w-full max-w-[850px] items-center justify-between gap-3 px-6 py-5 sm:px-0">
        <button
          type="button"
          onClick={() => router.push("/student/resume")}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:text-blue-600 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300"
        >
          <ArrowLeft size={16} />
          Back to Builder
        </button>

        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-0.5 hover:shadow-xl"
        >
          <Download size={16} />
          Download Resume
        </button>
      </div>

      {/* =====================================================
          RESUME DOCUMENT
      ===================================================== */}

      <div className="flex justify-center px-4 pb-10 sm:px-6">
        <article
          id="resume-document"
          className="w-full max-w-[850px] bg-white px-8 py-10 text-slate-900 shadow-xl sm:px-12 sm:py-12"
        >
          {/* =====================================================
              HEADER
          ===================================================== */}

          <header className="border-b-2 border-slate-900 pb-5">
            <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-[34px]">
              {personal.fullName || "Your Name"}
            </h1>

            {personal.headline && (
              <p className="mt-1.5 text-base font-semibold text-slate-600">
                {personal.headline}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-slate-600">
              {personal.email && (
                <a
                  href={`mailto:${personal.email}`}
                  className="hover:text-blue-600"
                >
                  {personal.email}
                </a>
              )}

              {personal.phone && (
                <a
                  href={`tel:${personal.phone}`}
                  className="hover:text-blue-600"
                >
                  {personal.phone}
                </a>
              )}

              {personal.location && <span>{personal.location}</span>}

              {personal.linkedin && (
                <ResumeLink href={personal.linkedin} label="LinkedIn" />
              )}

              {personal.github && (
                <ResumeLink href={personal.github} label="GitHub" />
              )}

              {personal.portfolio && (
                <ResumeLink href={personal.portfolio} label="Portfolio" />
              )}
            </div>
          </header>

          {/* =====================================================
              PROFESSIONAL SUMMARY
          ===================================================== */}

          {personal.summary && (
            <ResumeSection title="Professional Summary">
              <p className="text-[13px] leading-[1.65] text-slate-700">
                {personal.summary}
              </p>
            </ResumeSection>
          )}

          {/* =====================================================
              SKILLS
          ===================================================== */}

          {skills.technical?.length ||
          skills.soft?.length ||
          skills.tools?.length ? (
            <ResumeSection title="Skills">
              <div className="space-y-1 text-[13px] leading-6 text-slate-700">
                {skills.technical && skills.technical.length > 0 && (
                  <div>
                    <span className="font-bold text-slate-900">Technical:</span>{" "}
                    {skills.technical.join(", ")}
                  </div>
                )}

                {skills.soft && skills.soft.length > 0 && (
                  <div>
                    <span className="font-bold text-slate-900">
                      Soft Skills:
                    </span>{" "}
                    {skills.soft.join(", ")}
                  </div>
                )}

                {skills.tools && skills.tools.length > 0 && (
                  <div>
                    <span className="font-bold text-slate-900">Tools:</span>{" "}
                    {skills.tools.join(", ")}
                  </div>
                )}
              </div>
            </ResumeSection>
          ) : null}

          {/* =====================================================
              EXPERIENCE
          ===================================================== */}

          {resume.experience && resume.experience.length > 0 && (
            <ResumeSection title="Experience">
              <div className="space-y-5">
                {resume.experience.map((experience) => (
                  <div
                    key={experience.id}
                    className="resume-entry break-inside-avoid"
                  >
                    <div className="flex flex-col justify-between gap-1 sm:flex-row sm:gap-4">
                      <div>
                        <h3 className="text-[14px] font-bold text-slate-900">
                          {experience.jobTitle}
                        </h3>

                        <p className="text-[13px] font-semibold text-slate-700">
                          {experience.company}

                          {experience.employmentType &&
                            ` • ${experience.employmentType}`}
                        </p>
                      </div>

                      <div className="shrink-0 text-[11px] font-medium text-slate-500 sm:text-right">
                        {(experience.startDate ||
                          experience.endDate ||
                          experience.currentlyWorking) && (
                          <div>
                            {experience.startDate}

                            {experience.startDate && " – "}

                            {experience.currentlyWorking
                              ? "Present"
                              : experience.endDate}
                          </div>
                        )}

                        {experience.location && (
                          <div className="mt-0.5">{experience.location}</div>
                        )}
                      </div>
                    </div>

                    {experience.responsibilities && (
                      <BulletList text={experience.responsibilities} />
                    )}

                    {experience.achievements && (
                      <BulletList text={experience.achievements} />
                    )}
                  </div>
                ))}
              </div>
            </ResumeSection>
          )}

          {/* =====================================================
              PROJECTS
          ===================================================== */}

          {resume.projects && resume.projects.length > 0 && (
            <ResumeSection title="Projects">
              <div className="space-y-5">
                {resume.projects.map((project) => (
                  <div
                    key={project.id}
                    className="resume-entry break-inside-avoid"
                  >
                    <div className="flex flex-col justify-between gap-1 sm:flex-row sm:gap-4">
                      <div>
                        <h3 className="text-[14px] font-bold text-slate-900">
                          {project.name}
                        </h3>

                        {project.technologies && (
                          <p className="text-[11px] font-medium text-slate-500">
                            {project.technologies}
                          </p>
                        )}
                      </div>

                      {(project.startDate || project.endDate) && (
                        <div className="shrink-0 text-[11px] text-slate-500 sm:text-right">
                          {project.startDate}

                          {project.startDate && " – "}

                          {project.endDate}
                        </div>
                      )}
                    </div>

                    {project.description && (
                      <p className="mt-1.5 text-[13px] leading-[1.6] text-slate-700">
                        {project.description}
                      </p>
                    )}

                    {project.contributions && (
                      <BulletList text={project.contributions} />
                    )}

                    {(project.githubUrl || project.liveUrl) && (
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
                        {project.githubUrl && (
                          <ResumeLink href={project.githubUrl} label="GitHub" />
                        )}

                        {project.liveUrl && (
                          <ResumeLink
                            href={project.liveUrl}
                            label="Live Demo"
                          />
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ResumeSection>
          )}

          {/* =====================================================
              EDUCATION
          ===================================================== */}

          {resume.education && resume.education.length > 0 && (
            <ResumeSection title="Education">
              <div className="space-y-4">
                {resume.education.map((education) => (
                  <div
                    key={education.id}
                    className="resume-entry break-inside-avoid"
                  >
                    <div className="flex flex-col justify-between gap-1 sm:flex-row sm:gap-4">
                      <div>
                        <h3 className="text-[14px] font-bold text-slate-900">
                          {education.degree}
                        </h3>

                        <p className="text-[13px] font-semibold text-slate-700">
                          {education.institution}
                        </p>

                        {education.fieldOfStudy && (
                          <p className="text-[12px] text-slate-600">
                            {education.fieldOfStudy}
                          </p>
                        )}
                      </div>

                      {(education.startYear || education.endYear) && (
                        <div className="shrink-0 text-[11px] text-slate-500 sm:text-right">
                          {education.startYear}

                          {education.startYear && " – "}

                          {education.endYear}
                        </div>
                      )}
                    </div>

                    {education.grade && (
                      <p className="mt-1 text-[11px] text-slate-500">
                        Grade: {education.grade}
                      </p>
                    )}

                    {education.description && (
                      <p className="mt-1.5 text-[13px] leading-[1.6] text-slate-700">
                        {education.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </ResumeSection>
          )}

          {/* =====================================================
              CERTIFICATIONS
          ===================================================== */}

          {resume.certifications && resume.certifications.length > 0 && (
            <ResumeSection title="Certifications">
              <div className="space-y-3">
                {resume.certifications.map((certification) => (
                  <div
                    key={certification.id}
                    className="resume-entry break-inside-avoid"
                  >
                    <div className="flex flex-col justify-between gap-1 sm:flex-row sm:gap-4">
                      <div>
                        <h3 className="text-[13px] font-bold text-slate-900">
                          {certification.name}
                        </h3>

                        <p className="text-[12px] text-slate-600">
                          {certification.organization}
                        </p>
                      </div>

                      {certification.issueDate && (
                        <span className="text-[11px] text-slate-500">
                          {certification.issueDate}
                        </span>
                      )}
                    </div>

                    {certification.credentialId && (
                      <p className="mt-1 text-[11px] text-slate-500">
                        Credential ID: {certification.credentialId}
                      </p>
                    )}

                    {certification.credentialUrl && (
                      <div className="mt-1">
                        <ResumeLink
                          href={certification.credentialUrl}
                          label="Credential"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ResumeSection>
          )}

          {/* =====================================================
              ACHIEVEMENTS
          ===================================================== */}

          {resume.achievements && resume.achievements.length > 0 && (
            <ResumeSection title="Achievements">
              <div className="space-y-4">
                {resume.achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className="resume-entry break-inside-avoid"
                  >
                    <div className="flex flex-col justify-between gap-1 sm:flex-row sm:gap-4">
                      <div>
                        <h3 className="text-[13px] font-bold text-slate-900">
                          {achievement.title}
                        </h3>

                        <p className="text-[12px] text-slate-600">
                          {achievement.organization}

                          {achievement.position && ` • ${achievement.position}`}
                        </p>
                      </div>

                      {achievement.date && (
                        <span className="shrink-0 text-[11px] text-slate-500">
                          {achievement.date}
                        </span>
                      )}
                    </div>

                    {achievement.description && (
                      <BulletList text={achievement.description} />
                    )}

                    {achievement.credentialUrl && (
                      <div className="mt-1">
                        <ResumeLink
                          href={achievement.credentialUrl}
                          label="Credential"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ResumeSection>
          )}
        </article>
      </div>

      {/* =====================================================
          PRINT STYLES
      ===================================================== */}

      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 0;
          }

          html,
          body {
            background: white !important;
          }

          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          .resume-controls {
            display: none !important;
          }

          #resume-document {
            width: 210mm !important;
            max-width: 210mm !important;
            min-height: 297mm;
            margin: 0 !important;
            padding: 15mm 18mm !important;
            box-shadow: none !important;
          }

          .resume-entry {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          section {
            break-inside: auto;
          }

          h1,
          h2,
          h3 {
            break-after: avoid;
            page-break-after: avoid;
          }

          a {
            color: inherit !important;
            text-decoration: none !important;
          }
        }
      `}</style>
    </div>
  );
}

/* ============================================================
   SECTION
============================================================ */

function ResumeSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6">
      <div className="mb-3 flex items-center gap-3">
        <h2 className="text-[13px] font-black uppercase tracking-[0.12em] text-slate-950">
          {title}
        </h2>

        <div className="h-px flex-1 bg-slate-300" />
      </div>

      {children}
    </section>
  );
}

/* ============================================================
   BULLET LIST
============================================================ */

function BulletList({ text }: { text: string }) {
  const items = text
    .split(/\n|•|;/)
    .map((item) => item.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);

  if (items.length === 0) {
    return null;
  }

  return (
    <ul className="mt-2 space-y-1 pl-5 text-[12.5px] leading-[1.55] text-slate-700">
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="list-disc pl-0.5">
          {item}
        </li>
      ))}
    </ul>
  );
}

/* ============================================================
   CLICKABLE LINK
============================================================ */

function ResumeLink({ href, label }: { href: string; label: string }) {
  const normalizedHref =
    href.startsWith("http://") || href.startsWith("https://")
      ? href
      : `https://${href}`;

  return (
    <a
      href={normalizedHref}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-medium text-slate-600 transition-colors hover:text-blue-600"
    >
      {label}
      <ExternalLink size={10} strokeWidth={2} />
    </a>
  );
}
