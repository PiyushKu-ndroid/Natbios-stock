import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CREATOR_SPOTLIGHT, TEAM_MEMBERS } from '../../data/landingData';
import type { TeamMember } from '../../types/landing';
import { LazyImage } from '../common/LazyImage';
import { RevealSection } from '../common/RevealSection';

interface TeamBioDetails {
  intro: string;
  bio: string;
  focus: string[];
  baseLocation: string;
}

const TEAM_BIOS: Record<string, TeamBioDetails> = {
  'team-rahul': {
    intro: 'Documenting Eastern India’s endangered fauna and mentoring the next wave of field storytellers.',
    bio: 'Rahul leads wildlife direction and long-form conservation storytelling at NATBIOS. From tracking Bengal tigers in Valmiki’s sal corridors to mentoring young naturalists across Bihar, his work bridges scientific field observation with visual cinema.',
    focus: ['Wildlife Direction', 'Tiger Corridors', 'Field Mentorship'],
    baseLocation: 'Patna & Valmiki, Bihar',
  },
  'team-mj': {
    intro: 'Natural history cinematographer capturing raw animal behaviour in remote wetlands and forests.',
    bio: 'Mritunjay (MJ) specializes in patience-driven natural history camerawork — spending weeks along the Ganga, Gandak, and Bhimbandh forests to film rare avian flyways, nocturnal firefly synchrony, and riverine biodiversity in 4K.',
    focus: ['4K Natural History', 'Avian & River Ecology', 'Time-Lapse'],
    baseLocation: 'Bihar & Eastern Himalayas',
  },
  'team-suraj': {
    intro: 'High-altitude adventure photographer and expedition lead guiding immersive field journeys.',
    bio: 'Suraj plans and leads NATBIOS’s field expeditions across rugged escarpments, Himalayan passes, and floodplains. He ensures every expedition combines safe wilderness logistics with authentic documentary photography.',
    focus: ['Expedition Logistics', 'Mountain & Plateau Landscapes', 'Field Safety'],
    baseLocation: 'Kaimur & Himalayas',
  },
};

export const TeamSection: React.FC = () => {
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  useEffect(() => {
    if (!selectedMember) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMember(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedMember]);

  const activeBio = selectedMember ? TEAM_BIOS[selectedMember.id] : null;

  return (
    <section id="team" className="bg-bbc-black text-white py-16 md:py-24 border-b border-gray-800">
      <RevealSection className="max-w-[1400px] mx-auto px-4 lg:px-8">
        <h2 className="font-serif text-3xl md:text-4xl font-bold text-white border-l-4 border-bbc-accent pl-4 mb-12">
          The Team Behind The Lens
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {TEAM_MEMBERS.map((member) => (
            <button
              key={member.id}
              type="button"
              onClick={() => setSelectedMember(member)}
              className="group text-left border border-gray-800 bg-[#1a1a1a] hover:border-bbc-accent/70 transition-colors rounded-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-bbc-accent"
            >
              <div className="relative aspect-[3/4] img-zoom-container">
                <LazyImage
                  src={member.imageUrl}
                  fallbackSrc={member.fallbackSrc}
                  alt={member.name}
                  aspectRatio="3/4"
                  className="w-full h-full bg-bbc-darkGray"
                  imgClassName="img-zoom grayscale-[70%] group-hover:grayscale-0 transition-[filter,transform] duration-500"
                />
                <span className="absolute bottom-3 right-3 bg-black/75 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  View Bio &rarr;
                </span>
              </div>
              <div className="p-6">
                <h3 className="font-serif text-xl font-bold text-white mb-1 title-hover">
                  {member.name}
                </h3>
                <p className="text-xs font-bold uppercase tracking-widest text-bbc-accent">
                  {member.role}
                </p>
              </div>
            </button>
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
                className="rounded-[6px] inline-flex items-center gap-2 bg-bbc-accent text-black font-bold uppercase tracking-widest text-xs px-5 py-3 hover:bg-white transition-colors"
              >
                <i className="fab fa-youtube" aria-hidden="true" />
                <span>YouTube</span>
              </a>
              <a
                href={CREATOR_SPOTLIGHT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-[6px] inline-flex items-center gap-2 border border-white text-white font-bold uppercase tracking-widest text-xs px-5 py-3 hover:bg-white hover:text-black transition-colors"
              >
                <i className="fab fa-instagram" aria-hidden="true" />
                <span>Instagram</span>
              </a>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* Team Member Bio Modal */}
      <AnimatePresence>
        {selectedMember && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[190] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedMember(null);
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="team-bio-title"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="w-full max-w-[780px] bg-[#141414] border border-gray-800 text-white grid grid-cols-1 md:grid-cols-12 overflow-hidden shadow-2xl"
            >
              <div className="md:col-span-5 bg-bbc-darkGray aspect-[3/4] md:aspect-auto">
                <LazyImage
                  src={selectedMember.imageUrl}
                  fallbackSrc={selectedMember.fallbackSrc}
                  alt={selectedMember.name}
                  eager
                  className="w-full h-full min-h-[280px]"
                  imgClassName="w-full h-full object-cover"
                />
              </div>

              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-bbc-accent">
                      NATBIOS Creator Profile
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedMember(null)}
                      aria-label="Close bio modal"
                      className="border border-gray-700 px-2.5 py-1 text-xs font-bold uppercase text-gray-300 hover:border-white hover:text-white transition-colors"
                    >
                      &times; Close
                    </button>
                  </div>

                  <h3 id="team-bio-title" className="font-serif text-3xl font-bold text-white mb-1">
                    {selectedMember.name}
                  </h3>
                  <p className="text-xs font-bold uppercase tracking-widest text-bbc-accent mb-4">
                    {selectedMember.role}
                  </p>

                  {activeBio && (
                    <>
                      <p className="text-sm font-medium text-white/90 leading-relaxed mb-3">
                        {activeBio.intro}
                      </p>
                      <p className="text-sm text-gray-400 leading-relaxed mb-5">
                        {activeBio.bio}
                      </p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {activeBio.focus.map((tag) => (
                          <span
                            key={tag}
                            className="border border-gray-700 bg-white/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-gray-400">
                        <i className="fa-solid fa-location-dot text-bbc-accent mr-1.5" aria-hidden="true" />
                        Base: {activeBio.baseLocation}
                      </p>
                    </>
                  )}
                </div>

                <div className="pt-4 border-t border-gray-800 flex flex-wrap gap-3">
                  <Link
                    to="/gallery"
                    onClick={() => setSelectedMember(null)}
                    className="rounded-[6px] bg-bbc-accent text-black hover:bg-white font-bold uppercase tracking-widest text-xs px-5 py-3 transition-colors"
                  >
                    Browse Stock Archive &rarr;
                  </Link>
                  <Link
                    to="/#expeditions"
                    onClick={() => setSelectedMember(null)}
                    className="rounded-[6px] border border-gray-600 text-white hover:border-white font-bold uppercase tracking-widest text-xs px-5 py-3 transition-colors"
                  >
                    Expeditions
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default TeamSection;
