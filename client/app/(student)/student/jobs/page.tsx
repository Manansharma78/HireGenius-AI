"use client";

import { useMemo, useState } from "react";
import StudentLayout from "@/components/layouts/StudentLayout";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Building2,
  SlidersHorizontal,
  ChevronDown,
  Sparkles,
  CheckCircle2,
  X,
} from "lucide-react";

type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
  workMode: string;
  employmentType: string;
  experience: string;
  salary: string;
  skills: string[];
  match: number;
  description: string;
};

const mockJobs: Job[] = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "TechNova",
    location: "Bangalore",
    workMode: "Hybrid",
    employmentType: "Full-time",
    experience: "Fresher",
    salary: "₹6–9 LPA",
    skills: ["React", "JavaScript", "Next.js", "Git"],
    match: 88,
    description:
      "Build modern responsive web applications using React and JavaScript.",
  },
  {
    id: 2,
    title: "Full Stack Developer",
    company: "InnovateLabs",
    location: "Pune",
    workMode: "Remote",
    employmentType: "Full-time",
    experience: "0–2 years",
    salary: "₹7–11 LPA",
    skills: ["React", "Node.js", "MongoDB", "Express"],
    match: 82,
    description:
      "Work across frontend and backend systems to develop scalable applications.",
  },
  {
    id: 3,
    title: "Java Developer",
    company: "CloudCore",
    location: "Hyderabad",
    workMode: "On-site",
    employmentType: "Full-time",
    experience: "Fresher",
    salary: "₹5–8 LPA",
    skills: ["Java", "OOP", "SQL", "Spring Boot"],
    match: 71,
    description:
      "Develop enterprise applications using Java and backend technologies.",
  },
  {
    id: 4,
    title: "Software Engineer",
    company: "DataSphere",
    location: "Gurugram",
    workMode: "Hybrid",
    employmentType: "Full-time",
    experience: "0–2 years",
    salary: "₹8–12 LPA",
    skills: ["Java", "C++", "DSA", "Git"],
    match: 76,
    description:
      "Solve engineering problems and build reliable software systems.",
  },
];

export default function JobsPage() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All locations");
  const [workMode, setWorkMode] = useState("All");
  const [sort, setSort] = useState("Best Match");

  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const filteredJobs = useMemo(() => {
    let jobs = [...mockJobs];

    const searchValue = search.trim().toLowerCase();

    if (searchValue) {
      jobs = jobs.filter((job) => {
        return (
          job.title.toLowerCase().includes(searchValue) ||
          job.company.toLowerCase().includes(searchValue) ||
          job.skills.some((skill) => skill.toLowerCase().includes(searchValue))
        );
      });
    }

    if (location !== "All locations") {
      jobs = jobs.filter((job) => job.location === location);
    }

    if (workMode !== "All") {
      jobs = jobs.filter((job) => job.workMode === workMode);
    }

    if (sort === "Best Match") {
      jobs.sort((a, b) => b.match - a.match);
    }

    if (sort === "Highest Salary") {
      jobs.sort((a, b) => b.salary.localeCompare(a.salary));
    }

    return jobs;
  }, [search, location, workMode, sort]);

  return (
    <StudentLayout>
      <div className="min-h-full bg-slate-50/70 dark:bg-slate-950">
        <main className="mx-auto max-w-[1800px] space-y-8 p-5 sm:p-6 lg:p-8 xl:p-10">
          {/* Header */}
          <section>
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 dark:bg-blue-500/10">
                  <Sparkles size={14} />
                  AI Job Matching
                </div>

                <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  Find your next opportunity
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Discover jobs that match your skills, projects, education and
                  career direction.
                </p>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 dark:border-blue-500/20 dark:bg-blue-500/10">
                <div className="text-xs font-semibold text-blue-500">
                  Profile-based matching
                </div>

                <div className="mt-1 text-sm font-bold text-blue-700 dark:text-blue-300">
                  Your resume will power matching
                </div>
              </div>
            </div>
          </section>

          {/* Search + Filters */}
          <section className="rounded-3xl border border-slate-200/70 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:p-5">
            <div className="grid gap-3 lg:grid-cols-[1fr_200px_180px_180px_auto]">
              {/* Search */}
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search jobs, companies or skills..."
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </div>

              {/* Location */}
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
              >
                <option>All locations</option>
                <option>Bangalore</option>
                <option>Pune</option>
                <option>Hyderabad</option>
                <option>Gurugram</option>
              </select>

              {/* Work mode */}
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
                className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
              >
                <option>All</option>
                <option>Remote</option>
                <option>Hybrid</option>
                <option>On-site</option>
              </select>

              {/* Sort */}
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
              >
                <option>Best Match</option>
                <option>Highest Salary</option>
              </select>

              <button className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5">
                <SlidersHorizontal size={17} />
                Filters
              </button>
            </div>
          </section>

          {/* Results */}
          <section>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  Recommended Jobs
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {filteredJobs.length} opportunities found
                </p>
              </div>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-white/10 dark:bg-slate-900">
                <Search size={32} className="mx-auto text-slate-400" />

                <h3 className="mt-4 font-bold text-slate-900 dark:text-white">
                  No jobs found
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Try changing your search or filters.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 xl:grid-cols-2">
                {filteredJobs.map((job) => (
                  <div
                    key={job.id}
                    className="group rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-white/10 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10">
                          <Building2 size={22} />
                        </div>

                        <div>
                          <h3 className="font-black text-slate-900 dark:text-white">
                            {job.title}
                          </h3>

                          <p className="mt-1 text-sm font-medium text-slate-500">
                            {job.company}
                          </p>
                        </div>
                      </div>

                      {/* Match */}
                      <div className="rounded-2xl bg-green-50 px-3 py-2 text-right dark:bg-green-500/10">
                        <div className="text-lg font-black text-green-600">
                          {job.match}%
                        </div>

                        <div className="text-[10px] font-bold uppercase tracking-wide text-green-600/70">
                          Match
                        </div>
                      </div>
                    </div>

                    {/* Job information */}
                    <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <MapPin size={14} />
                        {job.location}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <BriefcaseBusiness size={14} />
                        {job.workMode}
                      </span>

                      <span>{job.employmentType}</span>

                      <span>{job.experience}</span>
                    </div>

                    <p className="mt-5 text-sm leading-6 text-slate-500 dark:text-slate-400">
                      {job.description}
                    </p>

                    {/* Skills */}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {job.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:bg-white/5 dark:text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Footer */}
                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-white/10">
                      <div>
                        <div className="text-xs text-slate-400">Salary</div>

                        <div className="mt-1 text-sm font-bold text-slate-800 dark:text-white">
                          {job.salary}
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedJob(job)}
                        className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5"
                      >
                        View Job
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Job Details Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-5 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wider text-blue-600">
                  {selectedJob.company}
                </div>

                <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                  {selectedJob.title}
                </h2>
              </div>

              <button
                onClick={() => setSelectedJob(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 rounded-2xl bg-green-50 p-4 dark:bg-green-500/10">
              <div className="flex items-center gap-2 text-sm font-bold text-green-700 dark:text-green-400">
                <CheckCircle2 size={18} />
                {selectedJob.match}% profile match
              </div>

              <p className="mt-1 text-xs text-green-700/70 dark:text-green-400/70">
                Based on your current profile and skills.
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
                <div className="text-xs text-slate-400">Location</div>
                <div className="mt-1 font-bold text-slate-800 dark:text-white">
                  {selectedJob.location}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
                <div className="text-xs text-slate-400">Work Mode</div>
                <div className="mt-1 font-bold text-slate-800 dark:text-white">
                  {selectedJob.workMode}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
                <div className="text-xs text-slate-400">Experience</div>
                <div className="mt-1 font-bold text-slate-800 dark:text-white">
                  {selectedJob.experience}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
                <div className="text-xs text-slate-400">Salary</div>
                <div className="mt-1 font-bold text-slate-800 dark:text-white">
                  {selectedJob.salary}
                </div>
              </div>
            </div>

            <div className="mt-7">
              <h3 className="font-black text-slate-900 dark:text-white">
                Job Description
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
                {selectedJob.description}
              </p>
            </div>

            <div className="mt-7">
              <h3 className="font-black text-slate-900 dark:text-white">
                Required Skills
              </h3>

              <div className="mt-3 flex flex-wrap gap-2">
                {selectedJob.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button
                onClick={() => setSelectedJob(null)}
                className="flex-1 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 dark:border-white/10 dark:text-slate-300"
              >
                Close
              </button>

              <button
                onClick={() => {
                  alert(
                    "Application functionality will be connected when the Applications module is built.",
                  );
                }}
                className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20"
              >
                Apply Now
              </button>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}
