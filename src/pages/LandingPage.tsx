import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SeoHead } from '../components/common/SeoHead';
import { ScrollToTopButton } from '../components/common/ScrollToTopButton';
import { B2BServicesSection } from '../components/landing/B2BServicesSection';
import { CareersSection } from '../components/landing/CareersSection';
import { ExpeditionsSection } from '../components/landing/ExpeditionsSection';
import { FieldNotesSection } from '../components/landing/FieldNotesSection';
import { FilmShowcases } from '../components/landing/FilmShowcases';
import { HeroSection } from '../components/landing/HeroSection';
import { LandingFooter } from '../components/landing/LandingFooter';
import { LandingHeader } from '../components/landing/LandingHeader';
import { MasterPlanSection } from '../components/landing/MasterPlanSection';
import { MissionBanner } from '../components/landing/MissionBanner';
import { NatureHabitats } from '../components/landing/NatureHabitats';
import { NewsletterSection } from '../components/landing/NewsletterSection';
import { PodcastSection } from '../components/landing/PodcastSection';
import { ShopSection } from '../components/landing/ShopSection';
import { SpeciesIndex } from '../components/landing/SpeciesIndex';
import { StockArchiveCTA } from '../components/landing/StockArchiveCTA';
import { SustainabilitySection } from '../components/landing/SustainabilitySection';
import { TeamSection } from '../components/landing/TeamSection';
import { WildlifeSection } from '../components/landing/WildlifeSection';

export const LandingPage: React.FC = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const targetId = hash.slice(1);
    const timer = window.setTimeout(() => {
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
    return () => window.clearTimeout(timer);
  }, [hash]);

  return (
    <>
      <SeoHead
        title="NATBIOS Productions | Environmental Documentaries & Eco-Tourism"
        description="NATBIOS Productions Pvt Ltd. Award-winning environmental documentaries, immersive nature tours, and relentless habitat protection."
        path="/"
        image="/asset/hero/himalayas.JPG"
      />
      <LandingHeader />
      <main className="min-h-screen bg-white text-bbc-black">
        <HeroSection />
        <MissionBanner />
        <FilmShowcases />
        <NatureHabitats />
        <WildlifeSection />
        <SpeciesIndex />
        <ExpeditionsSection />
        <MasterPlanSection />
        <SustainabilitySection />
        <FieldNotesSection />
        <TeamSection />
        <B2BServicesSection />
        <PodcastSection />
        <StockArchiveCTA />
        <ShopSection />
        <CareersSection />
        <NewsletterSection />
      </main>
      <LandingFooter />
      <ScrollToTopButton />
    </>
  );
};

export default LandingPage;
