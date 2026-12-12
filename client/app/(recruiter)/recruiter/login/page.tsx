"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/lib/api";
import axios from "axios";
import {
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

export default function RecruiterLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const registered = searchParams.get("registered") === "true";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    try {
      setLoading(true);

      await api.post("/recruiter/auth/login", {
        email,
        password,
      });

      router.replace("/recruiter/dashboard");
      router.refresh();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Invalid email or password. Please try again.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-[54px] w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto grid min-h-screen max-w-[1500px] lg:grid-cols-2">
        {/* Left section */}
        <section className="hidden flex-col justify-center px-12 py-16 lg:flex xl:px-20">
          <div className="max-w-lg">
            <div className="mb-8 flex h-[72px] w-[72px] items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-cyan-500 text-white shadow-xl shadow-blue-500/20">
              <Building2 size={34} />
            </div>

            <h1 className="text-4xl font-black tracking-tight text-slate-900">
              Welcome <span className="text-blue-600">Back.</span>
            </h1>

            <p className="mt-5 text-lg leading-8 text-slate-500">
              Continue building your team with intelligent recruitment,
              candidate screening and streamlined hiring workflows.
            </p>

            <div className="mt-10 space-y-6">
              {[
                "Manage all your job listings",
                "Review and shortlist candidates",
                "Track your recruitment pipeline",
                "Schedule candidate interviews",
                "Make smarter hiring decisions",
              ].map((item) => (
                <div key={item} className="flex items-center gap-4">
                  <CheckCircle2 size={20} className="shrink-0 text-blue-600" />
                  <span className="text-base font-medium text-slate-700">
                    {item}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-16 border-t border-slate-100 pt-6">
              <p className="text-xs font-medium tracking-wide text-slate-400">
                HIREGENIUS AI · RECRUITER PLATFORM
              </p>
            </div>
          </div>
        </section>

        {/* Login form */}
        <section className="flex items-center justify-center bg-slate-50 px-5 py-10 sm:px-10 lg:bg-white lg:px-12">
          <div className="w-full max-w-[480px] rounded-3xl bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-10 lg:shadow-[0_15px_60px_rgba(15,23,42,0.08)]">
            <div className="mb-8 lg:hidden">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-cyan-500 text-white">
                <Building2 size={25} />
              </div>
              <h1 className="text-2xl font-black text-slate-900">
                Hire <span className="text-blue-600">Smarter</span>
              </h1>
            </div>

            <h2 className="text-2xl font-black tracking-tight text-slate-900">
              Recruiter Sign In
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Access your recruitment dashboard.
            </p>

            {registered && (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                <CheckCircle2 size={17} />
                Account created successfully. Please sign in.
              </div>
            )}

            {error && (
              <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Company Email
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <div className="relative">
                  <Lock
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className={`${inputClass} pl-11 pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <Link
                  href="/recruiter/forgot-password"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-700 via-blue-600 to-cyan-500 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In to Dashboard
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs text-slate-400">OR</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <p className="text-center text-sm text-slate-500">
              Don&apos;t have a recruiter account?{" "}
              <Link
                href="/recruiter/register"
                className="font-bold text-blue-600 hover:text-blue-700"
              >
                Create Account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
