import React, { useState } from 'react';
import { FILM_SHOWCASES } from '../../data/landingData';
import { LazyImage } from '../common/LazyImage';
import { MagneticButton } from '../common/MagneticButton';
import { RevealSection } from '../common/RevealSection';

export const FilmShowcases: React.FC = () => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const supportsHover = () => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(hover: hover)').matches;
  };

  return (
    <section id="films" className="bg-white py-16 md:py-24 px-4 lg:px-8 max-w-[1400px] mx-auto">
      <RevealSection>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-bbc-black border-l-4 border-black pl-4 mb-2">
              Showcases
            </h2>
            <p className="text-bbc-muted text-sm md:text-base pl-5">
              Watch NATBIOS documentaries, showreels, and field stories on YouTube.
            </p>
          </div>
          <MagneticButton
            href="https://www.youtube.com/@Natbiosindia"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex border border-bbc-black text-bbc-black font-bold uppercase tracking-widest text-[11px] px-5 py-3 hover:bg-bbc-black hover:text-white transition-colors"
          >
            Watch Featured Video
          </MagneticButton>
        </div>

        <div className="flex overflow-x-auto md:grid md:grid-cols-4 gap-6 snap-x scrollbar-none max-w-full">
          {FILM_SHOWCASES.map((film) => {
            const isHovered = hoveredId === film.id;
            return (
              <a
                key={film.id}
                href={film.url}
                target="_blank"
                rel="noopener noreferrer"
                onPointerEnter={() => {
                  if (supportsHover()) {
                    setHoveredId(film.id);
                  }
                }}
                onPointerLeave={() => setHoveredId(null)}
                className="group min-w-[260px] md:min-w-0 snap-start block rounded-none"
              >
                <div className="relative aspect-video img-zoom-container bg-bbc-black mb-4">
                  <LazyImage
                    src={film.thumbnailUrl}
                    fallbackSrc={film.fallbackSrc}
                    alt={film.title}
                    aspectRatio="16/9"
                    className="w-full h-full"
                    imgClassName="img-zoom"
                  />

                  {isHovered && (
                    <div className="absolute inset-0 z-[1] pointer-events-none">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${film.youtubeId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${film.youtubeId}&playsinline=1`}
                        title={`${film.title} muted preview`}
                        allow="autoplay; encrypted-media"
                        className="w-full h-full border-0"
                      />
                    </div>
                  )}

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 z-[2] bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none"
                  >
                    <i className="fas fa-play-circle text-4xl text-white" />
                  </div>
                </div>

                <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-1">
                  {film.eyebrow}
                </p>
                <h3 className="font-serif text-lg font-bold text-bbc-black title-hover">
                  {film.title}
                </h3>
              </a>
            );
          })}
        </div>
      </RevealSection>
    </section>
  );
};

export default FilmShowcases;
