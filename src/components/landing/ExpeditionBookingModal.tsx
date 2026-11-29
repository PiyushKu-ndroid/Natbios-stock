import React, { useEffect, useState } from 'react';
import { leadsService } from '../../services/leadsService';
import { useToastStore } from '../../stores/useToastStore';
import type { ExpeditionItem } from '../../types/landing';
import { LazyImage } from '../common/LazyImage';

export interface ExpeditionBookingModalProps {
  expedition: ExpeditionItem | null;
  onClose: () => void;
}

export const ExpeditionBookingModal: React.FC<ExpeditionBookingModalProps> = ({
  expedition,
  onClose,
}) => {
  const showToast = useToastStore((s) => s.showToast);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [guests, setGuests] = useState('2');
  const [preferredMonth, setPreferredMonth] = useState('June 2026');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!expedition) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [expedition, onClose]);

  if (!expedition) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const res = await leadsService.submitLead('waitlist', {
      name,
      email,
      reason: `Expedition: ${expedition.title} (${preferredMonth}, ${guests} guests)`,
    });
    setSubmitting(false);
    if (res.ok) {
      showToast(`Inquiry received for ${expedition.title}. Our field team will email you shortly.`, 'success');
      setName('');
      setEmail('');
      onClose();
    } else {
      showToast(res.message, 'error');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[190] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="expedition-modal-title"
        className="w-full max-w-[720px] bg-white border border-bbc-border grid grid-cols-1 md:grid-cols-12 overflow-hidden shadow-2xl"
      >
        <div className="md:col-span-5 relative bg-bbc-black min-h-[200px]">
          <LazyImage
            src={expedition.imageUrl}
            fallbackSrc={expedition.fallbackSrc}
            alt={expedition.title}
            eager
            className="w-full h-full"
            imgClassName="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-5 flex flex-col justify-end text-white">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-bbc-accent mb-1">
              {expedition.location}
            </p>
            <h3 id="expedition-modal-title" className="font-serif text-xl font-bold leading-snug">
              {expedition.title}
            </h3>
            <p className="text-xs text-white/80 mt-2 font-semibold">{expedition.priceLabel}</p>
          </div>
        </div>

        <div className="md:col-span-7 p-6 sm:p-8 text-bbc-black">
          <div className="flex items-center justify-between border-b border-bbc-border pb-3 mb-5">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-bbc-muted">
              Expedition Booking Inquiry
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking modal"
              className="border border-bbc-border px-2.5 py-1 text-xs font-bold uppercase hover:border-bbc-black"
            >
              &times; Close
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 border border-bbc-border text-sm focus:outline-none focus:border-bbc-black"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                  Preferred Month
                </label>
                <select
                  value={preferredMonth}
                  onChange={(e) => setPreferredMonth(e.target.value)}
                  className="w-full px-3 py-2.5 border border-bbc-border text-sm bg-white focus:outline-none focus:border-bbc-black"
                >
                  <option value="June 2026">June 2026</option>
                  <option value="October 2026">October 2026</option>
                  <option value="December 2026">December 2026</option>
                  <option value="February 2027">February 2027</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
                  Group Size
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-full px-3 py-2.5 border border-bbc-border text-sm bg-white focus:outline-none focus:border-bbc-black"
                >
                  <option value="1">1 Explorer</option>
                  <option value="2">2 Explorers</option>
                  <option value="4">3–4 Explorers</option>
                  <option value="6+">5+ Private Group</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-[6px] bg-bbc-accent text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-widest text-xs py-3.5 transition-colors mt-2"
            >
              {submitting ? 'Sending Inquiry…' : 'Request Expedition Slot'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ExpeditionBookingModal;
