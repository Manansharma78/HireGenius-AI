"use client";

import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-20">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-4">
        {/* Brand */}

        <div>
          <h2 className="text-3xl font-black bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
            HireGenius
          </h2>

          <p className="mt-5 leading-7 text-slate-500">
            AI-powered recruitment platform helping students build resumes,
            discover career paths and land their dream jobs.
          </p>
        </div>

        {/* Product */}

        <div>
          <h3 className="mb-5 text-lg font-bold text-slate-900">Product</h3>

          <div className="space-y-3">
            <Link
              href="#features"
              className="block text-slate-500 hover:text-blue-600"
            >
              Features
            </Link>

            <Link
              href="#pricing"
              className="block text-slate-500 hover:text-blue-600"
            >
              Pricing
            </Link>

            <Link
              href="/register"
              className="block text-slate-500 hover:text-blue-600"
            >
              Get Started
            </Link>
          </div>
        </div>

        {/* Resources */}

        <div>
          <h3 className="mb-5 text-lg font-bold text-slate-900">Resources</h3>

          <div className="space-y-3">
            <Link
              href="https://github.com"
              className="block text-slate-500 hover:text-blue-600"
            >
              GitHub
            </Link>

            <Link
              href="https://linkedin.com"
              className="block text-slate-500 hover:text-blue-600"
            >
              LinkedIn
            </Link>
          </div>
        </div>

        {/* Contact */}

        <div>
          <h3 className="mb-5 text-lg font-bold text-slate-900">Contact</h3>

          <p className="text-slate-500">contact@hiregenius.ai</p>

          <p className="mt-4 text-sm text-slate-400">
            © 2026 HireGenius
            <br />
            All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
