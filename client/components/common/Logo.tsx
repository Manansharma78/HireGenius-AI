import Link from "next/link";

export default function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-3 transition-transform duration-300 hover:scale-105"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 text-lg font-bold text-white shadow-lg">
        H
      </div>

      <div className="leading-none">
        <h1 className="text-xl font-extrabold text-slate-900">HireGenius</h1>

        <p className="text-xs uppercase tracking-widest text-blue-600">
          AI Recruitment
        </p>
      </div>
    </Link>
  );
}
