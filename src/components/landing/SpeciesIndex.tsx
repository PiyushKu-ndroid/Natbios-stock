import React from 'react';
import { SPECIES_INDEX } from '../../data/landingData';
import { useToastStore } from '../../stores/useToastStore';
import { MagneticButton } from '../common/MagneticButton';
import { RevealSection } from '../common/RevealSection';

export const SpeciesIndex: React.FC = () => {
  const showToast = useToastStore((s) => s.showToast);

  return (
    <section
      id="species-index"
      className="bg-bbc-lightGray border-y border-bbc-border py-16 md:py-24"
    >
      <RevealSection className="max-w-[1400px] mx-auto px-4 lg:px-8">
        <div className="max-w-3xl mb-12">
          <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-2">
            Database
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-bbc-black border-l-4 border-black pl-4 mb-3">
            Regional Species Index
          </h2>
          <p className="text-bbc-muted text-sm md:text-base pl-5">
            A comprehensive, scientific checklist of the fauna of Bihar, aggregated from the
            Zoological Survey of India (ZSI), Valmiki Tiger Reserve (VTR) census data, and Gangetic
            riverine biological surveys.
          </p>
        </div>

        <div className="space-y-10">
          {SPECIES_INDEX.map((group) => (
            <div
              key={group.id}
              className="bg-white border border-bbc-border p-6 md:p-8 rounded-none"
            >
              <h3 className="font-serif text-xl md:text-2xl font-bold text-bbc-darkGray pb-4 mb-6 border-b border-bbc-border">
                {group.title}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {group.subgroups.map((sub) => (
                  <div key={sub.title}>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-bbc-tag mb-4">
                      {sub.title}
                    </h4>
                    <ul className="space-y-2.5">
                      {sub.species.map((sp) => (
                        <li
                          key={sp.scientificName}
                          className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 pb-2 border-b border-bbc-border/60 last:border-b-0"
                        >
                          <span className="text-sm font-medium text-bbc-black">
                            {sp.commonName}
                          </span>
                          <span className="text-[11px] font-serif italic text-bbc-muted">
                            {sp.scientificName}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <MagneticButton
            type="button"
            onClick={() => showToast('Request Sent', 'success')}
            className="border border-bbc-tag text-bbc-tag font-bold uppercase tracking-widest text-xs px-8 py-4 hover:bg-bbc-black hover:text-white hover:border-bbc-black transition-colors"
          >
            Request Full ZSI Research Data
          </MagneticButton>
        </div>
      </RevealSection>
    </section>
  );
};

export default SpeciesIndex;
