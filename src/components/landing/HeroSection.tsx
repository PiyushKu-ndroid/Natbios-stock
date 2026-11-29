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
      className="relative h-[82vh] md:h-[86vh] min-h-[540px] w-full flex items-end pb-12 md:pb-20 overflow-hidden bg-bbc-black"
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
        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/55 z-[2]"
      />

      <div className="relative z-[3] max-w-[1400px] mx-auto px-4 lg:px-8 w-full flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="max-w-3xl">
          <p className="text-bbc-accent text-[11px] font-bold uppercase tracking-[0.3em] mb-3">
            NATBIOS PRODUCTIONS
          </p>
          <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.06] mb-4">
            Buying Back The Earth.
          </h1>
          <p className="text-gray-200 text-sm md:text-base font-light max-w-xl mb-8 leading-relaxed">
            We must give more than we take. India&apos;s most immersive documentary library and 4K
            wildlife stock archive.
          </p>

          <div className="flex flex-wrap gap-4">
            <MagneticButton
              href="#films"
              onClick={(e) => handleAnchorScroll(e, 'films')}
              className="bg-bbc-accent text-black font-bold uppercase tracking-widest text-[12px] px-7 py-3.5 hover:bg-white transition-colors"
            >
              View Showreels &rarr;
            </MagneticButton>
            <MagneticButton
              href="#masterplan"
              onClick={(e) => handleAnchorScroll(e, 'masterplan')}
              className="border border-white/60 bg-black/25 backdrop-blur-sm text-white font-bold uppercase tracking-widest text-[12px] px-7 py-3.5 hover:bg-white hover:text-black transition-colors"
            >
              Explore Master Plan
            </MagneticButton>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-3 pb-1">
          <a
            href="https://www.youtube.com/@Natbiosindia"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="NATBIOS YouTube"
            className="w-10 h-10 rounded-[9999px] border border-white/35 bg-black/25 backdrop-blur-sm text-white hover:bg-bbc-accent hover:text-black hover:border-bbc-accent flex items-center justify-center transition-colors"
          >
            <i className="fab fa-youtube text-sm" aria-hidden="true" />
          </a>
          <a
            href="https://instagram.com/mjwildlifeindia"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="NATBIOS Instagram"
            className="w-10 h-10 rounded-[9999px] border border-white/35 bg-black/25 backdrop-blur-sm text-white hover:bg-bbc-accent hover:text-black hover:border-bbc-accent flex items-center justify-center transition-colors"
          >
            <i className="fab fa-instagram text-sm" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
