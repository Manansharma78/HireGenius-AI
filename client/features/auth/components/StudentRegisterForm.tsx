"use client";

import { motion } from "framer-motion";
import {
  GraduationCap,
  CheckCircle,
  Eye,
  EyeOff,
} from "lucide-react";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { registerStudent } from "@/lib/auth";

export default function StudentRegisterForm() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    college: "",
    degree: "",
    branch: "",
    graduationYear: "",
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      const { confirmPassword, ...studentData } = formData;

      const response = await registerStudent(studentData);

      alert(response.data.message);

      router.push("/student/dashboard");
    } catch (error: any) {
      console.log(error);

      console.log("Response:", error.response);

      alert(JSON.stringify(error.response?.data || error.message));
    }
    
  };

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
              <GraduationCap size={42} />
            </div>

            <h1 className="text-5xl font-black leading-tight text-slate-900">
              Join
              <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                {" "}
                HireGenius
              </span>
            </h1>

            <p className="mt-6 text-xl leading-8 text-slate-600">
              Build your AI-powered career with intelligent resume building, ATS
              optimization and smart job matching.
            </p>

            <div className="mt-10 space-y-5">
              <Benefit text="AI Resume Builder" />
              <Benefit text="ATS Resume Scanner" />
              <Benefit text="AI Career Roadmap" />
              <Benefit text="AI Job Matching" />
              <Benefit text="One-click Job Applications" />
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
              Create Student Account
            </h2>

            <p className="mt-2 text-slate-500">
              Start your AI career journey today.
            </p>

            <form onSubmit={handleSubmit} className="mt-10 space-y-5">
              {" "}
              <input
                type="text"
                placeholder="👤 Full Name"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    fullName: e.target.value,
                  })
                }
                className="w-full rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600"
              />
              <input
                type="email"
                placeholder="📧 Email Address"
                value={formData.email}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    email: e.target.value,
                  })
                }
                className="w-full rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600"
              />
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="🔒 Password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      password: e.target.value,
                    })
                  }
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
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value,
                    })
                  }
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
              </div>{" "}
              <input
                type="text"
                placeholder="🏫 College / University"
                value={formData.college}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    college: e.target.value,
                  })
                }
                className="w-full rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600"
              />
              <div className="grid gap-5 md:grid-cols-2">
                <select
                  value={formData.degree}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      degree: e.target.value,
                    })
                  }
                  className="rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600"
                >
                  <option value="">🎓 Degree</option>
                  <option>B.Tech</option>
                  <option>BCA</option>
                  <option>MCA</option>
                  <option>M.Tech</option>
                  <option>B.Sc</option>
                  <option>M.Sc</option>
                </select>

                <input
                  type="text"
                  placeholder="💻 Branch (CSE / IT / ECE...)"
                  value={formData.branch}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      branch: e.target.value,
                    })
                  }
                  className="rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600"
                />
              </div>
              <select
                value={formData.graduationYear}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    graduationYear: e.target.value,
                  })
                }
                className="w-full rounded-2xl border border-slate-300 px-5 py-4 outline-none transition focus:border-blue-600"
              >
                <option value="">📅 Graduation Year</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
                <option value="2027">2027</option>
                <option value="2028">2028</option>
                <option value="2029">2029</option>
                <option value="2030">2030</option>
              </select>
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  required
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
                className="w-full rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 py-4 font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-xl"
              >
                Create Student Account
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
      <CheckCircle className="text-blue-600" size={20} />
      <span className="text-lg text-slate-700">{text}</span>
    </div>
  );
}