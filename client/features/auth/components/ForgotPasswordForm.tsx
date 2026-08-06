"use client";

import { motion } from "framer-motion";
import { ShieldCheck, CheckCircle } from "lucide-react";

export default function ForgotPasswordForm() {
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
              <ShieldCheck size={42} />
            </div>

            <h1 className="text-5xl font-black leading-tight text-slate-900">
              Reset
              <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                {" "}
                Password
              </span>
            </h1>

            <p className="mt-6 text-xl leading-8 text-slate-600">
              Forgot your password? Don't worry. We'll send a secure password
              reset link to your registered email.
            </p>

            <div className="mt-10 space-y-5">
              <Benefit text="Secure Password Reset" />
              <Benefit text="Instant Email Verification" />
              <Benefit text="Encrypted Authentication" />
              <Benefit text="Safe Account Recovery" />
              <Benefit text="Continue Your Journey" />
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
              Forgot Password
            </h2>

            <p className="mt-2 text-slate-500">
              Enter your registered email address.
            </p>

            <form className="mt-10 space-y-5">
              <input
                type="email"
                placeholder="📧 Email Address"
                className="w-full rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600"
              />

              <button
                type="submit"
                className="w-full rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 py-4 font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-xl"
              >
                Send Reset Link
              </button>
            </form>

            <p className="mt-8 text-center text-slate-500">
              Remember your password?{" "}
              <a
                href="/login"
                className="font-semibold text-blue-600 hover:underline"
              >
                Back to Login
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
      <CheckCircle className="text-blue-600" size={20} />
      <span className="text-lg text-slate-700">{text}</span>
    </div>
  );
}