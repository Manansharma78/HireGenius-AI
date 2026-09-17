"use client";

const companies = [
  {
    name: "Google",
    logo: "/logos/google.svg",
  },
  {
    name: "Microsoft",
    logo: "/logos/microsoft.svg",
  },
  {
    name: "Amazon",
    logo: "/logos/amazon.svg",
  },
  {
    name: "Netflix",
    logo: "/logos/netflix.svg",
  },
  {
    name: "Apple",
    logo: "/logos/apple.svg",
  },
  {
    name: "Infosys",
    logo: "/logos/infosys.svg",
  },
  {
    name: "Accenture",
    logo: "/logos/accenture.svg",
  },
];

export default function TrustedCompanies() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-blue-50/40 to-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <p className="mb-12 text-center text-lg font-medium text-slate-500">
          Helping students prepare for careers at
        </p>

        <div className="relative w-full overflow-hidden">
          {/* Left fade */}
          <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-32 bg-gradient-to-r from-slate-50 via-slate-50/90 to-transparent" />

          {/* Right fade */}
          <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-32 bg-gradient-to-l from-white via-white/90 to-transparent" />

          <div className="trusted-companies-track flex w-max items-center">
            {/* FIRST SET */}
            {companies.map((company) => (
              <div
                key={`first-${company.name}`}
                className="mx-14 flex shrink-0 items-center justify-center transition-transform duration-300 hover:scale-110"
              >
                <img
                  src={company.logo}
                  alt={`${company.name} logo`}
                  className="h-10 w-auto object-contain"
                />
              </div>
            ))}

            {/* SECOND SET */}
            {companies.map((company) => (
              <div
                key={`second-${company.name}`}
                className="mx-14 flex shrink-0 items-center justify-center transition-transform duration-300 hover:scale-110"
              >
                <img
                  src={company.logo}
                  alt={`${company.name} logo`}
                  className="h-10 w-auto object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .trusted-companies-track {
          animation: trustedCompaniesScroll 22s linear infinite;
          will-change: transform;
        }

        .trusted-companies-track:hover {
          animation-play-state: paused;
        }

        @keyframes trustedCompaniesScroll {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </section>
  );
}
