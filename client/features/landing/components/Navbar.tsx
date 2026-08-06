"use client";
import Link from "next/link";
import Logo from "@/components/common/Logo";
import { navigation } from "../constants/navigation";
import { Link as ScrollLink } from "react-scroll";


export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/20 bg-white/60 backdrop-blur-2xl transition-all duration-300">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-8">
        {/* Logo */}
        <Logo />

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          {navigation.map((item) => (
            <ScrollLink
              key={item.name}
              to={item.href.replace("#", "")}
              spy={true}
              smooth={true}
              duration={700}
              offset={-80}
              className="relative cursor-pointer font-medium text-slate-700 transition-colors duration-300 hover:text-blue-600 after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-blue-600 after:transition-all after:duration-300 hover:after:w-full"
              activeClass="text-blue-600"
            >
              {item.name}
            </ScrollLink>
          ))}
        </nav>

        {/* Right Buttons */}
        <div className="hidden items-center gap-4 md:flex">
          <Link
            href="/login"
            className="rounded-xl border border-slate-300 bg-white/60 px-5 py-2.5 font-medium text-slate-700 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-blue-600 hover:text-blue-600 hover:shadow-lg"
          >
            Sign In
          </Link>

          <Link
            href="/register"
            className="rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 px-6 py-2.5 font-semibold text-white shadow-[0_15px_40px_rgba(37,99,235,0.35)] transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:shadow-[0_20px_50px_rgba(37,99,235,0.45)]"
          >
            Get started
          </Link>
        </div>

        {/* Mobile Menu Button (Temporary) */}
        <button className="rounded-lg border border-slate-300 p-2 md:hidden">
          ☰
        </button>
      </div>
    </header>
  );
}
