import React from 'react';
import { EXPEDITIONS } from '../../data/landingData';
import { LazyImage } from '../common/LazyImage';
import { RevealSection } from '../common/RevealSection';

export const ExpeditionsSection: React.FC = () => {
  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    const el = document.getElementById(href.slice(1));
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="expeditions"
      className="bg-white py-16 md:py-24 px-4 lg:px-8 max-w-[1400px] mx-auto"
    >
      <RevealSection>
        <div className="flex items-end justify-between mb-10 gap-4">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-bbc-black border-l-4 border-black pl-4">
            Immersive Expeditions
          </h2>
          <a
            href="#contact"
            onClick={(e) => handleAnchor(e, '#contact')}
            className="text-xs font-bold uppercase tracking-widest text-bbc-black border-b-2 border-black pb-1 hover:text-bbc-tag transition-colors shrink-0"
          >
            Book Now
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {EXPEDITIONS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => handleAnchor(e, item.href)}
              className="group flex flex-col justify-between border border-bbc-border bg-white rounded-none"
            >
              <div>
                <div className="relative aspect-square img-zoom-container">
                  <LazyImage
                    src={item.imageUrl}
                    fallbackSrc={item.fallbackSrc}
                    alt={item.title}
                    aspectRatio="1/1"
                    className="w-full h-full"
                    imgClassName="img-zoom"
                  />
                  {item.badge && (
                    <span className="absolute top-3 left-3 bg-bbc-accent text-black text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-none z-[2]">
                      {item.badge}
                    </span>
                  )}
                </div>

                <div className="p-6">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-1.5">
                    {item.location}
                  </p>
                  <h3 className="font-serif text-xl font-bold text-bbc-black mb-2 title-hover">
                    {item.title}
                  </h3>
                  <p className="text-sm text-bbc-muted leading-relaxed">{item.description}</p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2">
                {item.isBookingHighlight ? (
                  <span className="inline-block bg-black text-bbc-accent text-[11px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-none">
                    {item.priceLabel}
                  </span>
                ) : (
                  <span className="text-xs font-bold uppercase tracking-widest text-bbc-black">
                    {item.priceLabel}
                  </span>
                )}
              </div>
            </a>
          ))}
        </div>
      </RevealSection>
    </section>
  );
};

export default ExpeditionsSection;
