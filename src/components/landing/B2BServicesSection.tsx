import React from 'react';
import { B2B_SERVICES } from '../../data/landingData';
import { RevealSection } from '../common/RevealSection';

export const B2BServicesSection: React.FC = () => {
  return (
    <section id="b2b" className="bg-white border-b border-bbc-border py-16 md:py-24">
      <RevealSection className="max-w-[1400px] mx-auto px-4 lg:px-8">
        <h2 className="font-serif text-3xl md:text-4xl font-bold text-bbc-black text-center mb-12">
          Corporate &amp; Digital Services
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {B2B_SERVICES.map((svc) => (
            <article
              key={svc.id}
              className="group border border-bbc-border bg-white hover:bg-[#f5f5f5] transition-colors p-8 rounded-none"
            >
              <div className="w-12 h-12 border border-bbc-border bg-bbc-lightGray flex items-center justify-center mb-6 rounded-none">
                <i className={`${svc.iconClass} text-xl text-bbc-black`} aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-bold text-bbc-black mb-3 title-hover">
                {svc.title}
              </h3>
              <p className="text-sm text-bbc-muted leading-relaxed">{svc.description}</p>
            </article>
          ))}
        </div>
      </RevealSection>
    </section>
  );
};

export default B2BServicesSection;
