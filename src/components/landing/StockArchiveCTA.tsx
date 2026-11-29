import React from 'react';
import { Link } from 'react-router-dom';
import { ARCHIVE_CTA_BG } from '../../data/landingData';
import { LazyImage } from '../common/LazyImage';
import { RevealSection } from '../common/RevealSection';

export const StockArchiveCTA: React.FC = () => {
  return (
    <section
      id="archive"
      className="relative bg-gray-900 text-white min-h-[40vh] md:min-h-[50vh] flex items-center justify-center overflow-hidden py-16 px-4 lg:px-8"
    >
      <div aria-hidden="true" className="absolute inset-0 opacity-40 pointer-events-none">
        <LazyImage
          src={ARCHIVE_CTA_BG.imageUrl}
          fallbackSrc={ARCHIVE_CTA_BG.fallbackSrc}
          alt={ARCHIVE_CTA_BG.alt}
          eager
          className="w-full h-full bg-gray-900"
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/60 pointer-events-none"
      />

      <RevealSection className="relative z-[2] max-w-3xl mx-auto text-center">
        <h2 className="font-serif text-3xl md:text-5xl font-bold text-white mb-4">
          The Stock Archive
        </h2>
        <p className="text-gray-200 text-sm md:text-base leading-relaxed mb-8">
          A premium 4K video vault (10,000+ clips) of Indian wildlife, aerials, and landscapes.
          Strict Rule: No automated checkouts.
        </p>
        <Link
          to="/gallery"
          className="rounded-none inline-flex items-center gap-2 bg-bbc-accent text-black font-bold uppercase tracking-widest text-xs px-8 py-4 hover:bg-white transition-colors"
        >
          <span>Browse Stock Gallery &rarr;</span>
        </Link>
      </RevealSection>
    </section>
  );
};

export default StockArchiveCTA;
