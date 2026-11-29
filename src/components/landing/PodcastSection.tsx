import React from 'react';
import { PODCAST_INFO } from '../../data/landingData';
import { useToastStore } from '../../stores/useToastStore';
import { LazyImage } from '../common/LazyImage';
import { RevealSection } from '../common/RevealSection';

export const PodcastSection: React.FC = () => {
  const showToast = useToastStore((s) => s.showToast);

  return (
    <section
      id="podcast"
      className="bg-bbc-black text-white border-b border-gray-800 py-16 md:py-24"
    >
      <RevealSection className="max-w-[1400px] mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative aspect-video img-zoom-container border border-gray-800 group rounded-none">
            <LazyImage
              src={PODCAST_INFO.imageUrl}
              fallbackSrc={PODCAST_INFO.fallbackSrc}
              alt={PODCAST_INFO.title}
              aspectRatio="16/9"
              className="w-full h-full bg-bbc-darkGray"
              imgClassName="img-zoom"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-black/35 flex items-center justify-center pointer-events-none"
            >
              <div className="w-16 h-16 border border-bbc-accent bg-bbc-black/80 flex items-center justify-center rounded-none">
                <i className="fas fa-microphone-alt text-2xl text-bbc-accent" />
              </div>
            </div>
          </div>

          <div>
            <p className="text-bbc-accent text-[11px] font-bold uppercase tracking-widest mb-2">
              {PODCAST_INFO.eyebrow}
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-white mb-4">
              {PODCAST_INFO.title}
            </h2>
            <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-8">
              {PODCAST_INFO.description}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-gray-400 mr-1">
                Subscribe:
              </span>
              {PODCAST_INFO.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  aria-label={link.label}
                  onClick={(e) => {
                    if (link.href.startsWith('#')) {
                      e.preventDefault();
                      showToast(`${link.label} feed coming soon`, 'info');
                    }
                  }}
                  className="rounded-none inline-flex items-center gap-2 border border-gray-700 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:border-bbc-accent hover:text-bbc-accent transition-colors"
                >
                  <i className={link.iconClass} aria-hidden="true" />
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </RevealSection>
    </section>
  );
};

export default PodcastSection;
