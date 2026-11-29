import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { HERO_SLIDES } from '../../data/landingData';
import { LazyImage } from '../common/LazyImage';
import { MagneticButton } from '../common/MagneticButton';

export const HeroSection: React.FC = () => {
  const heroRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const handleAnchorScroll = (e: React.MouseEvent<HTMLElement>, targetId: string) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative h-[64vh] md:h-[68vh] min-h-[460px] w-full flex items-end pb-10 md:pb-14 overflow-hidden bg-bbc-black"
    >
      <motion.div
        style={shouldReduceMotion ? undefined : { y: parallaxY }}
        className="hero-slides will-change-transform"
        aria-hidden="true"
      >
        {HERO_SLIDES.map((slide, index) => (
          <div
            key={slide.id}
            className={`hero-slide ${index === activeIndex ? 'active' : ''}`}
          >
            <LazyImage
              src={slide.src}
              fallbackSrc={slide.fallbackSrc}
              alt={slide.alt}
              eager
              className="w-full h-full bg-bbc-black"
              imgClassName="w-full h-full object-cover"
            />
          </div>
        ))}
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#050B14] via-black/40 to-transparent z-[2]"
      />

      <div className="relative z-[3] max-w-[1400px] mx-auto px-4 lg:px-8 w-full">
        <div className="max-w-3xl">
          <p className="text-bbc-accent text-[11px] font-bold uppercase tracking-[0.3em] mb-3">
            NATBIOS PRODUCTIONS
          </p>
          <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-4">
            Buying Back The Earth.
          </h1>
          <p className="text-gray-200 text-base md:text-lg font-light max-w-2xl mb-8 leading-relaxed">
            Home to India&apos;s most immersive documentary library, cinematic showreels, and the
            largest 4K stock archive of Eastern India&apos;s biodiversity.
          </p>

          <div className="flex flex-wrap gap-4">
            <MagneticButton
              href="#films"
              onClick={(e) => handleAnchorScroll(e, 'films')}
              className="bg-bbc-accent text-black font-bold uppercase tracking-widest text-[13px] px-8 py-4 hover:bg-white transition-colors"
            >
              View Showreels
            </MagneticButton>
            <MagneticButton
              href="#masterplan"
              onClick={(e) => handleAnchorScroll(e, 'masterplan')}
              className="border border-white text-white font-bold uppercase tracking-widest text-[13px] px-8 py-4 hover:bg-white hover:text-black transition-colors"
            >
              Explore Master Plan
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
