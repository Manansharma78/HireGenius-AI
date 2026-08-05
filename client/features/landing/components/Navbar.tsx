import Link from "next/link";
import Logo from "@/components/common/Logo";
import { navigation } from "../constants/navigation";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/70 bg-white/80 backdrop-blur-lg">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <Logo />

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="relative font-medium text-slate-700 transition-colors duration-300 hover:text-blue-600 after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-blue-600 after:transition-all after:duration-300 hover:after:w-full"
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {/* Right Buttons */}
        <div className="hidden items-center gap-4 md:flex">
          <Link
            href="/login"
            className="rounded-xl border border-slate-300 px-5 py-2.5 font-medium text-slate-700 transition-all duration-300 hover:border-blue-600 hover:text-blue-600"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-5 py-2.5 font-medium text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
          >
            Register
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
