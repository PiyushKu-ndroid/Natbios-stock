import React, { useState } from 'react';
import { MASTER_PLAN_STEPS, WAITLIST_MEDIA } from '../../data/landingData';
import { leadsService } from '../../services/leadsService';
import { useToastStore } from '../../stores/useToastStore';
import { LazyImage } from '../common/LazyImage';
import { MagneticButton } from '../common/MagneticButton';
import { RevealSection } from '../common/RevealSection';

export const MasterPlanSection: React.FC = () => {
  const showToast = useToastStore((s) => s.showToast);

  const [pledgeName, setPledgeName] = useState('');
  const [pledgeEmail, setPledgeEmail] = useState('');
  const [pledgeProject, setPledgeProject] = useState('');
  const [pledgeSubmitting, setPledgeSubmitting] = useState(false);

  const [waitlistName, setWaitlistName] = useState('');
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistReason, setWaitlistReason] = useState('');
  const [waitlistSubmitting, setWaitlistSubmitting] = useState(false);

  const handlePledgeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pledgeSubmitting) return;
    setPledgeSubmitting(true);
    const res = await leadsService.submitLead('pledge', {
      fullName: pledgeName,
      email: pledgeEmail,
      projectTitle: pledgeProject,
    });
    setPledgeSubmitting(false);
    showToast(res.message, res.ok ? 'success' : 'error');
    if (res.ok) {
      setPledgeName('');
      setPledgeEmail('');
      setPledgeProject('');
    }
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (waitlistSubmitting) return;
    setWaitlistSubmitting(true);
    const res = await leadsService.submitLead('waitlist', {
      fullName: waitlistName,
      email: waitlistEmail,
      reason: waitlistReason,
    });
    setWaitlistSubmitting(false);
    showToast(res.message, res.ok ? 'success' : 'error');
    if (res.ok) {
      setWaitlistName('');
      setWaitlistEmail('');
      setWaitlistReason('');
    }
  };

  return (
    <section id="masterplan" className="bg-bbc-black text-white py-16 md:py-24">
      <RevealSection className="max-w-[1400px] mx-auto px-4 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-bbc-accent text-[11px] font-bold uppercase tracking-[0.3em] mb-3">
            The Mechanism
          </p>
          <h2 className="font-serif text-3xl md:text-5xl font-bold uppercase tracking-wide mb-4">
            FROM LENS TO LAND
          </h2>
          <p className="text-gray-300 text-sm md:text-base font-light leading-relaxed">
            We use the lens to acquire the land. Your viewership directly funds the re-acquisition
            of the very Earth we film.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {MASTER_PLAN_STEPS.map((step) => (
            <div key={step.stepNumber} className="text-center px-4">
              <div
                className={`w-20 h-20 mx-auto rounded-none border ${
                  step.isAccent ? 'border-bbc-accent' : 'border-gray-700'
                } flex items-center justify-center mb-6`}
              >
                <i
                  className={`${step.iconClass} text-2xl ${
                    step.isAccent ? 'text-bbc-accent' : 'text-white'
                  }`}
                  aria-hidden="true"
                />
              </div>
              <h3 className="font-serif text-xl font-bold mb-3">{step.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form
            onSubmit={handlePledgeSubmit}
            className="bg-[#111111] border border-gray-800 p-8 rounded-none flex flex-col justify-between"
          >
            <div>
              <p className="text-bbc-accent text-[11px] font-bold uppercase tracking-widest mb-2">
                For Filmmakers
              </p>
              <h3 className="font-serif text-2xl font-bold mb-2">Pledge a Project</h3>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                Pitch your environmental documentary to NATBIOS. If greenlit, your budget goes toward
                restoring the land.
              </p>

              <div className="space-y-4 mb-6">
                <input
                  type="text"
                  required
                  value={pledgeName}
                  onChange={(e) => setPledgeName(e.target.value)}
                  placeholder="Full Name"
                  aria-label="Pledge Full Name"
                  className="w-full px-4 py-3 bg-bbc-black border border-gray-700 text-white placeholder:text-gray-500 text-sm focus:outline-none focus:border-bbc-accent rounded-none"
                />
                <input
                  type="email"
                  required
                  value={pledgeEmail}
                  onChange={(e) => setPledgeEmail(e.target.value)}
                  placeholder="Email Address"
                  aria-label="Pledge Email Address"
                  className="w-full px-4 py-3 bg-bbc-black border border-gray-700 text-white placeholder:text-gray-500 text-sm focus:outline-none focus:border-bbc-accent rounded-none"
                />
                <input
                  type="text"
                  required
                  value={pledgeProject}
                  onChange={(e) => setPledgeProject(e.target.value)}
                  placeholder="Project Title"
                  aria-label="Project Title"
                  className="w-full px-4 py-3 bg-bbc-black border border-gray-700 text-white placeholder:text-gray-500 text-sm focus:outline-none focus:border-bbc-accent rounded-none"
                />
              </div>
            </div>

            <MagneticButton
              type="submit"
              disabled={pledgeSubmitting}
              className="w-full bg-white text-black font-bold uppercase tracking-widest text-xs py-4 hover:bg-bbc-accent transition-colors"
            >
              {pledgeSubmitting ? 'Submitting...' : 'Submit Pledge'}
            </MagneticButton>
          </form>

          <form
            onSubmit={handleWaitlistSubmit}
            className="relative overflow-hidden bg-[#111111] border border-gray-800 p-8 rounded-none flex flex-col justify-between"
          >
            <div aria-hidden="true" className="absolute inset-0 opacity-20 pointer-events-none">
              <LazyImage
                src={WAITLIST_MEDIA.imageUrl}
                fallbackSrc={WAITLIST_MEDIA.fallbackSrc}
                alt={WAITLIST_MEDIA.alt}
                className="w-full h-full bg-[#111111]"
              />
            </div>

            <div className="relative z-[1]">
              <p className="text-bbc-accent text-[11px] font-bold uppercase tracking-widest mb-2">
                For Residents
              </p>
              <h3 className="font-serif text-2xl font-bold mb-2">Eco-Village Waitlist</h3>
              <p className="text-gray-300 text-sm mb-6 leading-relaxed">
                Join the waitlist to secure a lease in our zero-pollution, restored native forests.
              </p>

              <div className="space-y-4 mb-6">
                <input
                  type="text"
                  required
                  value={waitlistName}
                  onChange={(e) => setWaitlistName(e.target.value)}
                  placeholder="Full Name"
                  aria-label="Waitlist Full Name"
                  className="w-full px-4 py-3 bg-bbc-black/90 border border-gray-700 text-white placeholder:text-gray-500 text-sm focus:outline-none focus:border-bbc-accent rounded-none"
                />
                <input
                  type="email"
                  required
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  placeholder="Email Address"
                  aria-label="Waitlist Email Address"
                  className="w-full px-4 py-3 bg-bbc-black/90 border border-gray-700 text-white placeholder:text-gray-500 text-sm focus:outline-none focus:border-bbc-accent rounded-none"
                />
                <select
                  required
                  value={waitlistReason}
                  onChange={(e) => setWaitlistReason(e.target.value)}
                  aria-label="Why NATBIOS Eco-Village?"
                  className="w-full px-4 py-3 bg-bbc-black/90 border border-gray-700 text-white text-sm focus:outline-none focus:border-bbc-accent rounded-none"
                >
                  <option value="" disabled>
                    Why NATBIOS Eco-Village?
                  </option>
                  <option value="Remote Work">Remote Work</option>
                  <option value="Conservation">Conservation</option>
                  <option value="Health">Health &amp; Wellness</option>
                </select>
              </div>
            </div>

            <MagneticButton
              type="submit"
              disabled={waitlistSubmitting}
              className="relative z-[1] w-full bg-bbc-accent text-black font-bold uppercase tracking-widest text-xs py-4 hover:bg-white transition-colors"
            >
              {waitlistSubmitting ? 'Joining...' : 'Join Waitlist'}
            </MagneticButton>
          </form>
        </div>
      </RevealSection>
    </section>
  );
};

export default MasterPlanSection;
