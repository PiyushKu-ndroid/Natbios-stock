import React from 'react';
import { RevealSection } from '../common/RevealSection';

export const MissionBanner: React.FC = () => {
  return (
    <section
      aria-label="Mission"
      className="bg-black text-white text-center py-10 md:py-12 px-6 border-b border-gray-800"
    >
      <RevealSection className="max-w-4xl mx-auto">
        <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
          &ldquo;We must give more than we take.&rdquo;
        </h2>
        <p className="text-gray-400 text-sm md:text-base font-light max-w-2xl mx-auto">
          Award-winning environmental documentaries, immersive nature tours, and relentless habitat
          protection from Patna, Bihar.
        </p>
      </RevealSection>
    </section>
  );
};

export default MissionBanner;
