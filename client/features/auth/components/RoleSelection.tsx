"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { GraduationCap, Building2, ArrowRight } from "lucide-react";

export default function RoleSelection() {
  return (
    <section className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-cyan-50 px-6 py-20">
      <div className="mx-auto max-w-6xl">
        {/* Heading */}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-16 text-center"
        >
          <h1 className="text-5xl font-black text-slate-900">
            How would you like to use
            <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
              {" "}
              HireGenius?
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-xl leading-8 text-slate-600">
            Choose your account type to get the experience designed specifically
            for you.
          </p>
        </motion.div>

        {/* Cards */}

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Student */}

          <motion.div
            whileHover={{
              y: -10,
              scale: 1.02,
            }}
            className="rounded-3xl border border-white/40 bg-white/80 p-10 shadow-xl backdrop-blur-xl"
          >
            <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white">
              <GraduationCap size={42} />
            </div>

            <h2 className="text-3xl font-bold text-slate-900">Student</h2>

            <p className="mt-4 leading-8 text-slate-600">
              Build AI resumes, analyze ATS score, generate career roadmaps,
              discover jobs and track applications.
            </p>

            <div className="mt-8 space-y-3">
              <Feature text="AI Resume Builder" />
              <Feature text="ATS Resume Scanner" />
              <Feature text="AI Career Roadmap" />
              <Feature text="AI Job Matching" />
              <Feature text="Apply for Jobs" />
            </div>

            <Link
              href="/register/student"
              className="mt-10 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 py-4 font-semibold text-white transition hover:scale-[1.02]"
            >
              Continue as Student
              <ArrowRight size={18} />
            </Link>
          </motion.div>

          {/* Recruiter */}

          <motion.div
            whileHover={{
              y: -10,
              scale: 1.02,
            }}
            className="rounded-3xl border border-white/40 bg-white/80 p-10 shadow-xl backdrop-blur-xl"
          >
            <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
              <Building2 size={42} />
            </div>

            <h2 className="text-3xl font-bold text-slate-900">Recruiter</h2>

            <p className="mt-4 leading-8 text-slate-600">
              Post jobs, discover candidates, manage applications and schedule
              interviews effortlessly.
            </p>

            <div className="mt-8 space-y-3">
              <Feature text="Post Jobs" />
              <Feature text="Manage Applicants" />
              <Feature text="Shortlist Candidates" />
              <Feature text="Schedule Interviews" />
              <Feature text="Hiring Dashboard" />
            </div>

            <Link
              href="/register/recruiter"
              className="mt-10 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 py-4 font-semibold text-white transition hover:scale-[1.02]"
            >
              Continue as Recruiter
              <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>

        {/* Bottom */}

        <p className="mt-14 text-center text-slate-500">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-blue-600 hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </section>
  );
}

function Feature({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-2 rounded-full bg-blue-600" />
      <span className="text-slate-700">{text}</span>
    </div>
  );
}
