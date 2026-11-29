import React from 'react';
import { CAREERS_MEDIA } from '../../data/landingData';
import { useToastStore } from '../../stores/useToastStore';
import { LazyImage } from '../common/LazyImage';
import { MagneticButton } from '../common/MagneticButton';
import { RevealSection } from '../common/RevealSection';

export const CareersSection: React.FC = () => {
  const showToast = useToastStore((s) => s.showToast);

  return (
    <section
      id="careers"
      className="bg-white border-b border-bbc-border py-16 md:py-24 px-4 lg:px-8 max-w-[1400px] mx-auto"
    >
      <RevealSection>
        <div className="bg-bbc-lightGray border border-bbc-border grid grid-cols-1 lg:grid-cols-2 rounded-none">
          <div className="p-8 md:p-14 flex flex-col justify-center">
            <p className="text-[11px] font-bold uppercase tracking-widest text-bbc-tag mb-2">
              Careers
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-bbc-black mb-4">
              Work With Natbios
            </h2>
            <p className="text-bbc-muted text-sm md:text-base leading-relaxed mb-8">
              We are always searching for passionate natural history filmmakers, expedition guides,
              and conservation researchers to join our basecamp in Patna, Bihar.
            </p>
            <div>
              <MagneticButton
                type="button"
                onClick={() =>
                  showToast(
                    'Careers Board Opening — Email reels to natbiosproductions@gmail.com',
                    'info'
                  )
                }
                className="bg-black text-white font-bold uppercase tracking-widest text-xs px-8 py-4 hover:bg-bbc-accent hover:text-black transition-colors"
              >
                View Open Roles
              </MagneticButton>
            </div>
          </div>

          <div className="aspect-video lg:aspect-auto img-zoom-container">
            <LazyImage
              src={CAREERS_MEDIA.imageUrl}
              fallbackSrc={CAREERS_MEDIA.fallbackSrc}
              alt={CAREERS_MEDIA.alt}
              eager
              className="w-full h-full min-h-[260px]"
              imgClassName="img-zoom"
            />
          </div>
        </div>
      </RevealSection>
    </section>
  );
};

export default CareersSection;
