import React from 'react';
import { CREATOR_SPOTLIGHT, TEAM_MEMBERS } from '../../data/landingData';
import { LazyImage } from '../common/LazyImage';
import { RevealSection } from '../common/RevealSection';

export const TeamSection: React.FC = () => {
  return (
    <section id="team" className="bg-bbc-black text-white py-16 md:py-24 border-b border-gray-800">
      <RevealSection className="max-w-[1400px] mx-auto px-4 lg:px-8">
        <h2 className="font-serif text-3xl md:text-4xl font-bold text-white border-l-4 border-bbc-accent pl-4 mb-12">
          The Team Behind The Lens
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {TEAM_MEMBERS.map((member) => (
            <article
              key={member.id}
              className="group border border-gray-800 bg-[#1a1a1a] rounded-none"
            >
              <div className="aspect-[3/4] img-zoom-container">
                <LazyImage
                  src={member.imageUrl}
                  fallbackSrc={member.fallbackSrc}
                  alt={member.name}
                  aspectRatio="3/4"
                  className="w-full h-full bg-bbc-darkGray"
                  imgClassName="img-zoom"
                />
              </div>
              <div className="p-6">
                <h3 className="font-serif text-xl font-bold text-white mb-1">{member.name}</h3>
                <p className="text-xs font-bold uppercase tracking-widest text-bbc-accent">
                  {member.role}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="bg-[#1a1a1a] border border-gray-800 grid grid-cols-1 lg:grid-cols-12 rounded-none">
          <div className="lg:col-span-5 relative aspect-video lg:aspect-auto img-zoom-container group">
            <LazyImage
              src={CREATOR_SPOTLIGHT.imageUrl}
              fallbackSrc={CREATOR_SPOTLIGHT.fallbackSrc}
              alt={CREATOR_SPOTLIGHT.title}
              className="w-full h-full min-h-[240px] bg-bbc-darkGray"
              imgClassName="img-zoom"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-black/30 flex items-center justify-center pointer-events-none"
            >
              <i className="fab fa-youtube text-4xl text-white/90" />
            </div>
          </div>

          <div className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-center">
            <p className="text-bbc-accent text-[11px] font-bold uppercase tracking-widest mb-2">
              {CREATOR_SPOTLIGHT.eyebrow}
            </p>
            <h3 className="font-serif text-2xl md:text-3xl font-bold text-white mb-4">
              {CREATOR_SPOTLIGHT.title}
            </h3>
            <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-6">
              {CREATOR_SPOTLIGHT.description}
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href={CREATOR_SPOTLIGHT.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-none inline-flex items-center gap-2 bg-bbc-accent text-black font-bold uppercase tracking-widest text-xs px-5 py-3 hover:bg-white transition-colors"
              >
                <i className="fab fa-youtube" aria-hidden="true" />
                <span>YouTube</span>
              </a>
              <a
                href={CREATOR_SPOTLIGHT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-none inline-flex items-center gap-2 border border-white text-white font-bold uppercase tracking-widest text-xs px-5 py-3 hover:bg-white hover:text-black transition-colors"
              >
                <i className="fab fa-instagram" aria-hidden="true" />
                <span>Instagram</span>
              </a>
            </div>
          </div>
        </div>
      </RevealSection>
    </section>
  );
};

export default TeamSection;
