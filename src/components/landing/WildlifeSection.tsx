import React from 'react';
import { WILDLIFE_CARDS } from '../../data/landingData';
import { LazyImage } from '../common/LazyImage';
import { MagneticButton } from '../common/MagneticButton';
import { RevealSection } from '../common/RevealSection';

export const WildlifeSection: React.FC = () => {
  const handleAnchor = (e: React.MouseEvent<HTMLElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    const el = document.getElementById(href.slice(1));
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="animals" className="bg-white py-16 md:py-24 px-4 lg:px-8 max-w-[1400px] mx-auto">
      <RevealSection>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-bbc-black border-l-4 border-black pl-4 mb-3">
              Wildlife of Eastern India
            </h2>
            <p className="text-bbc-muted text-sm md:text-base pl-5">
              A deep dive into the extraordinary biodiversity of Bihar. From the deep waters of the
              Ganges to the dense canopies of Valmiki.
            </p>
          </div>
          <MagneticButton
            href="#species-index"
            onClick={(e) => handleAnchor(e, '#species-index')}
            className="border border-bbc-black text-bbc-black font-bold uppercase tracking-widest text-[11px] px-5 py-3 hover:bg-bbc-black hover:text-white transition-colors shrink-0"
          >
            View Species Index
          </MagneticButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {WILDLIFE_CARDS.map((card) => (
            <a
              key={card.id}
              href={card.href}
              onClick={(e) => handleAnchor(e, card.href)}
              className="group block border border-bbc-border bg-white rounded-none"
            >
              <div className="aspect-[4/3] img-zoom-container">
                <LazyImage
                  src={card.imageUrl}
                  fallbackSrc={card.fallbackSrc}
                  alt={card.title}
                  aspectRatio="4/3"
                  className="w-full h-full"
                  imgClassName="img-zoom"
                />
              </div>
              <div className="p-6">
                <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-2">
                  {card.category}
                </p>
                <h3 className="font-serif text-xl font-bold text-bbc-black mb-2 title-hover">
                  {card.title}
                </h3>
                <p className="text-sm text-bbc-muted leading-relaxed">{card.description}</p>
              </div>
            </a>
          ))}
        </div>
      </RevealSection>
    </section>
  );
};

export default WildlifeSection;
