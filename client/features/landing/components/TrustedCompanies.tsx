"use client";

import Marquee from "react-fast-marquee";

import { FaGoogle, FaMicrosoft, FaAmazon, FaApple } from "react-icons/fa";

import { SiNetflix, SiAccenture, SiInfosys } from "react-icons/si";


const companies = [
  { name: "Google", icon: FaGoogle },
  { name: "Microsoft", icon: FaMicrosoft },
  { name: "Amazon", icon: FaAmazon },
  { name: "Netflix", icon: SiNetflix },
  { name: "Apple", icon: FaApple },
  { name: "Infosys", icon: SiInfosys },
  { name: "Accenture", icon: SiAccenture },
];

export default function TrustedCompanies() {
  return (
    <section className="relative py-24 bg-gradient-to-b from-slate-50 via-blue-50/40 to-white">
      <div className="mx-auto max-w-7xl px-6">
        <p className="mb-12 text-center text-lg font-medium text-slate-500">
          Helping students prepare for careers at
        </p>

        <Marquee speed={40} pauseOnHover gradient={false}>
          {companies.map((company) => {
            const Icon = company.icon;

            return (
              <div
                key={company.name}
                className="mx-12 flex items-center gap-3 text-slate-400 transition-all duration-300 hover:scale-110 hover:text-blue-600"
              >
                <Icon size={36} />

                <span className="text-xl font-semibold">{company.name}</span>
              </div>
            );
          })}
        </Marquee>
      </div>
    </section>
  );
}
