
import React from "react";
import { Link } from "react-router-dom";
import { MYSTERION_ROOT } from "@/features/mysterion/routes";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeatureSection from "@/components/FeatureSection";
import DualitySection from "@/components/DualitySection";
import DashboardSection from "@/components/DashboardSection";
import PresaleSection from "@/components/PresaleSection";
import GitHubSection from "@/components/GitHubSection";
import WalletSection from "@/components/WalletSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <HeroSection />
        <section aria-labelledby="living-knowledge-title" className="border-y border-forest-200 bg-forest-50">
          <div className="container flex flex-wrap items-center justify-between gap-4 py-6">
            <div>
              <h2 id="living-knowledge-title" className="font-display text-xl font-semibold text-forest-900">Mysterion: Living Knowledge</h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-700">
                Five reading paths through time, resonance, and renewal, with interactive models you can explore.
              </p>
            </div>
            <Link to={MYSTERION_ROOT} className="inline-flex min-h-11 items-center rounded-md bg-forest-800 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest-700">
              Explore Living Knowledge
            </Link>
          </div>
        </section>
        <FeatureSection />
        <DualitySection />
        <DashboardSection />
        <WalletSection />
        <GitHubSection />
        <PresaleSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
