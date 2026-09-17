"use client";

import { motion } from "framer-motion";
import {
  Building2,
  CheckCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { useState } from "react";

export default function RecruiterRegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <section className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <div className="mx-auto flex min-h-screen max-w-7xl items-center px-6 py-20">
        {/* LEFT */}

        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden flex-1 lg:block"
        >
          <div className="max-w-lg">
            <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white">
              <Building2 size={42} />
            </div>

            <h1 className="text-5xl font-black leading-tight text-slate-900">
              Hire
              <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                {" "}
                Smarter
              </span>
            </h1>

            <p className="mt-6 text-xl leading-8 text-slate-600">
              Find qualified candidates faster using AI-powered recruitment,
              resume screening and interview management.
            </p>

            <div className="mt-10 space-y-5">
              <Benefit text="Post Unlimited Jobs" />
              <Benefit text="AI Candidate Matching" />
              <Benefit text="Manage Applicants" />
              <Benefit text="Schedule Interviews" />
              <Benefit text="Recruitment Dashboard" />
            </div>
          </div>
        </motion.div>

        {/* RIGHT */}

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-1 justify-center"
        >
          <div className="w-full max-w-xl rounded-3xl bg-white p-10 shadow-2xl">
            <h2 className="text-3xl font-bold text-slate-900">
              Create Recruiter Account
            </h2>

            <p className="mt-2 text-slate-500">
              Start hiring the best talent today.
            </p>

            <form className="mt-10 space-y-5">
              <input
                type="text"
                placeholder="👤 Full Name"
                className="w-full rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600"
              />

              <input
                type="text"
                placeholder="🏢 Company Name"
                className="w-full rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600"
              />

              <input
                type="email"
                placeholder="📧 Company Email"
                className="w-full rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600"
              />

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="🔒 Password"
                  className="w-full rounded-2xl border border-slate-300 px-5 py-4 pr-12 outline-none transition focus:border-blue-600"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-blue-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="🔒 Confirm Password"
                  className="w-full rounded-2xl border border-slate-300 px-5 py-4 pr-12 outline-none transition focus:border-blue-600"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-blue-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>

              <input
                type="url"
                placeholder="🌐 Company Website (Optional)"
                className="w-full rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600"
              />

              <div className="grid gap-5 md:grid-cols-2">
                <select className="rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600">
                  <option value="">🏭 Industry</option>
                  <option>Technology</option>
                  <option>Finance</option>
                  <option>Healthcare</option>
                  <option>Education</option>
                  <option>Retail</option>
                  <option>Manufacturing</option>
                  <option>Other</option>
                </select>

                <select className="rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600">
                  <option value="">👥 Company Size</option>
                  <option>1-10 Employees</option>
                  <option>11-50 Employees</option>
                  <option>51-200 Employees</option>
                  <option>201-500 Employees</option>
                  <option>500+ Employees</option>
                </select>
              </div>

              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 rounded border-slate-300"
                />

                <p className="text-sm text-slate-600">
                  I agree to the{" "}
                  <a
                    href="#"
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    Terms & Conditions
                  </a>{" "}
                  and{" "}
                  <a
                    href="#"
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    Privacy Policy
                  </a>
                  .
                </p>
              </div>

              <button
                type="submit"
                className="w-full rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500 py-4 font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-xl"
              >
                Create Recruiter Account
              </button>
            </form>

            <div className="my-8 flex items-center">
              <div className="h-px flex-1 bg-slate-300"></div>

              <span className="mx-4 text-sm text-slate-500">OR</span>

              <div className="h-px flex-1 bg-slate-300"></div>
            </div>

            <p className="text-center text-slate-500">
              Already have an account?{" "}
              <a
                href="/login"
                className="font-semibold text-blue-600 hover:underline"
              >
                Sign In
              </a>
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Benefit({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3">
      <CheckCircle
        className="text-blue-600"
        size={20}
      />
      <span className="text-lg text-slate-700">
        {text}
      </span>
    </div>
  );
}

