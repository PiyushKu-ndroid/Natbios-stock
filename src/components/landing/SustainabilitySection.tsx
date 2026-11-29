import React from 'react';
import { RESTORATION_MEDIA } from '../../data/landingData';
import { LazyImage } from '../common/LazyImage';
import { RevealSection } from '../common/RevealSection';

export const SustainabilitySection: React.FC = () => {
  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    const el = document.getElementById(href.slice(1));
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="restoration" className="bg-white py-16 md:py-24 px-4 lg:px-8 max-w-[1400px] mx-auto">
      <RevealSection>
        <div className="bg-bbc-lightGray border border-bbc-border p-10 md:p-16 flex flex-col md:flex-row items-center gap-12 rounded-none">
          <div className="flex-1">
            <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-2">
              Sustainability
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-bbc-black mb-4">
              Restoration in Action
            </h2>
            <p className="text-bbc-muted text-sm md:text-base leading-relaxed mb-8">
              Through our &ldquo;Million Small Ecosystems&rdquo; project, we fund the stabilization
              of riverbanks and protection of forest patches directly from production revenue.
            </p>

            <div className="mb-8">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest mb-2">
                <span className="text-bbc-black">Restored Habitats</span>
                <span className="text-bbc-tag">{RESTORATION_MEDIA.goalPercent}% of 2026 Goal</span>
              </div>
              <div className="w-full bg-white border border-bbc-border h-3 rounded-none overflow-hidden">
                <div
                  className="bg-bbc-accent h-full rounded-none transition-all duration-700"
                  style={{ width: `${RESTORATION_MEDIA.goalPercent}%` }}
                />
              </div>
            </div>

            <a
              href="#masterplan"
              onClick={(e) => handleAnchor(e, '#masterplan')}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-bbc-black border-b-2 border-black pb-1 hover:text-bbc-tag transition-colors"
            >
              <span>Support via Film Pledges</span>
              <i className="fas fa-arrow-right text-[10px]" aria-hidden="true" />
            </a>
          </div>

          <div className="flex-1 w-full">
            <div className="aspect-video img-zoom-container border border-bbc-border">
              <LazyImage
                src={RESTORATION_MEDIA.imageUrl}
                fallbackSrc={RESTORATION_MEDIA.fallbackSrc}
                alt={RESTORATION_MEDIA.alt}
                aspectRatio="16/9"
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      </RevealSection>
    </section>
  );
};

export default SustainabilitySection;
