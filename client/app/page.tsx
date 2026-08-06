import Navbar from "@/features/landing/components/Navbar";
import Hero from "@/features/landing/components/Hero";
import TrustedCompanies from "@/features/landing/components/TrustedCompanies";
import Features from "@/features/landing/components/Features";
import CareerRoadmap from "@/features/landing/components/CareerRoadmap";
import Pricing from "@/features/landing/components/Pricing";
import Footer from "@/features/landing/components/Footer";
import FAQ from "@/features/landing/components/FAQ";

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <TrustedCompanies />
      <Features />
      <CareerRoadmap />
      <Pricing/>
      <FAQ/>
      <Footer/>
      {/* <HowItWorks />
      <Pricing />
      <FAQ />
      <Footer /> */}
    </>
  );
}
