"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import axios from "axios";
import {
  Building2,
  UserRound,
  Mail,
  Lock,
  Globe,
  Eye,
  EyeOff,
  CheckCircle2,
  Users,
  Sparkles,
  BriefcaseBusiness,
  Loader2,
  AlertCircle,
} from "lucide-react";

export default function RecruiterRegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: "",
    companyName: "",
    email: "",
    password: "",
    confirmPassword: "",
    website: "",
    industry: "",
    companySize: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!agreed) {
      setError("Please accept the Terms and Conditions.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/recruiter/auth/register", {
        fullName: form.fullName,
        companyName: form.companyName,
        email: form.email,
        password: form.password,
        website: form.website,
        industry: form.industry,
        companySize: form.companySize,
      });

      router.push("/recruiter/login?registered=true");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Registration failed. Please try again.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const benefits = [
    "Post Unlimited Jobs",
    "AI Candidate Matching",
    "Manage Applicants",
    "Schedule Interviews",
    "Recruitment Dashboard",
  ];

  const inputClass =
    "h-[52px] w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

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
              Hire <span className="text-blue-600">Smarter</span>
            </h1>

            <p className="mt-5 text-lg leading-8 text-slate-500">
              Find qualified candidates faster using AI-powered recruitment,
              resume screening and interview management.
            </p>

            <div className="mt-10 space-y-6">
              {benefits.map((benefit) => (
                <div key={benefit} className="flex items-center gap-4">
                  <CheckCircle2 size={20} className="shrink-0 text-blue-600" />
                  <span className="text-base font-medium text-slate-700">
                    {benefit}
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

        {/* Right section */}
        <section className="flex items-center justify-center bg-slate-50 px-5 py-10 sm:px-10 lg:bg-white lg:px-12">
          <div className="w-full max-w-[520px] rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-9 lg:shadow-[0_15px_60px_rgba(15,23,42,0.08)]">
            <div className="mb-8 lg:hidden">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-cyan-500 text-white">
                <Building2 size={25} />
              </div>
              <h1 className="text-2xl font-black text-slate-900">
                Hire <span className="text-blue-600">Smarter</span>
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Your AI-powered recruitment workspace.
              </p>
            </div>

            <h2 className="text-2xl font-black tracking-tight text-slate-900">
              Create Recruiter Account
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Start hiring the best talent today.
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div className="relative">
                <UserRound
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  required
                  autoComplete="name"
                  placeholder="Full Name"
                  value={form.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                  className={`${inputClass} pl-11`}
                />
              </div>

              <div className="relative">
                <Building2
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  required
                  placeholder="Company Name"
                  value={form.companyName}
                  onChange={(e) => updateField("companyName", e.target.value)}
                  className={`${inputClass} pl-11`}
                />
              </div>

              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  required
                  type="email"
                  autoComplete="email"
                  placeholder="Company Email"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className={`${inputClass} pl-11`}
                />
              </div>

              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  required
                  minLength={8}
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Password"
                  value={form.password}
                  onChange={(e) => updateField("password", e.target.value)}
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

              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  required
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Confirm Password"
                  value={form.confirmPassword}
                  onChange={(e) =>
                    updateField("confirmPassword", e.target.value)
                  }
                  className={`${inputClass} pl-11 pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <div className="relative">
                <Globe
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  type="url"
                  placeholder="Company Website (Optional)"
                  value={form.website}
                  onChange={(e) => updateField("website", e.target.value)}
                  className={`${inputClass} pl-11`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <select
                  required
                  value={form.industry}
                  onChange={(e) => updateField("industry", e.target.value)}
                  className={`${inputClass} px-3`}
                >
                  <option value="">Industry</option>
                  <option value="Information Technology">IT</option>
                  <option value="Software Development">Software</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Finance">Finance</option>
                  <option value="Education">Education</option>
                  <option value="Manufacturing">Manufacturing</option>
                  <option value="Consulting">Consulting</option>
                  <option value="E-commerce">E-commerce</option>
                  <option value="Other">Other</option>
                </select>

                <select
                  required
                  value={form.companySize}
                  onChange={(e) => updateField("companySize", e.target.value)}
                  className={`${inputClass} px-3`}
                >
                  <option value="">Company Size</option>
                  <option value="1-10">1–10</option>
                  <option value="11-50">11–50</option>
                  <option value="51-200">51–200</option>
                  <option value="201-500">201–500</option>
                  <option value="501-1000">501–1000</option>
                  <option value="1000+">1000+</option>
                </select>
              </div>

              <label className="flex cursor-pointer items-start gap-2 pt-1 text-xs leading-5 text-slate-500">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-blue-600"
                />
                <span>
                  I agree to the{" "}
                  <Link href="/terms" className="font-semibold text-blue-600">
                    Terms & Conditions
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="font-semibold text-blue-600">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              <button
                type="submit"
                disabled={loading || !agreed}
                className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-700 via-blue-600 to-cyan-500 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  "Create Recruiter Account"
                )}
              </button>
            </form>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs text-slate-400">OR</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                href="/recruiter/login"
                className="font-bold text-blue-600 hover:text-blue-700"
              >
                Sign In
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
