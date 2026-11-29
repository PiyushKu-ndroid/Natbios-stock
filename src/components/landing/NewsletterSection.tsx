import React, { useState } from 'react';
import { leadsService } from '../../services/leadsService';
import { useToastStore } from '../../stores/useToastStore';
import { RevealSection } from '../common/RevealSection';

export const NewsletterSection: React.FC = () => {
  const showToast = useToastStore((s) => s.showToast);
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const res = await leadsService.submitLead('newsletter', { email });
    setSubmitting(false);
    showToast(res.message, res.ok ? 'success' : 'error');
    if (res.ok) {
      setEmail('');
    }
  };

  return (
    <section id="newsletter" className="bg-bbc-lightGray border-b border-bbc-border py-16 md:py-20">
      <RevealSection className="max-w-[1400px] mx-auto px-4 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-bbc-black mb-2">
            Natbios Newsletter
          </h2>
          <p className="text-bbc-muted text-sm md:text-base">Delivered direct to your inbox.</p>
        </div>

        <div className="lg:col-span-7">
          <p className="text-sm text-bbc-darkGray mb-4">
            Sign up to receive news, updates, and exclusive field notes from Natbios Productions.
          </p>
          <form onSubmit={handleSubmit} noValidate className="flex flex-col sm:flex-row gap-0 mb-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address*"
              aria-label="Newsletter Email Address"
              className="flex-1 min-w-0 px-4 py-3.5 bg-white border border-bbc-border text-sm text-bbc-black placeholder:text-bbc-muted focus:outline-none focus:border-bbc-black rounded-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-black text-white font-bold uppercase tracking-widest text-xs px-8 py-3.5 hover:bg-bbc-accent hover:text-black transition-colors rounded-none shrink-0"
            >
              {submitting ? 'Signing Up...' : 'Sign Up'}
            </button>
          </form>
          <p className="text-[11px] text-bbc-muted">
            Your information will be used in accordance with our privacy policy.
          </p>
        </div>
      </RevealSection>
    </section>
  );
};

export default NewsletterSection;
