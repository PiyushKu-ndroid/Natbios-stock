import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { checkoutService } from '../../services/checkoutService';
import { formatAssetPrice } from '../../services/galleryService';
import { useAuthStore } from '../../stores/useAuthStore';
import { useToastStore } from '../../stores/useToastStore';
import type { CheckoutReceipt, GalleryAsset } from '../../types/database';
import { LazyImage } from '../common/LazyImage';

export interface CheckoutModalProps {
  asset: GalleryAsset | null;
  isOpen: boolean;
  onClose: () => void;
  onNavigateAccount?: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  asset,
  isOpen,
  onClose,
  onNavigateAccount,
}) => {
  const user = useAuthStore((s) => s.user);
  const showToast = useToastStore((s) => s.showToast);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<CheckoutReceipt | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setSubmitting(false);
      setErrorMsg(null);
      setReceipt(null);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !asset) return null;

  const handleConfirm = async () => {
    if (!user) {
      setErrorMsg('Authentication required to complete checkout.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const result = await checkoutService.startRazorpayCheckout(asset, user.email);
      if (result.mode === 'free') {
        window.open(result.downloadUrl, '_blank', 'noopener,noreferrer');
        showToast(`Downloading "${asset.title}"…`, 'success');
        onClose();
      } else {
        onClose();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to start payment.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[190] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
        className="rounded-none bg-white w-full max-w-[480px] border border-bbc-border p-6 sm:p-8 shadow-2xl text-bbc-black"
      >
        <div className="flex items-center justify-between border-b border-bbc-border pb-4 mb-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-bbc-muted">
              License Checkout
            </p>
            <h3 id="checkout-modal-title" className="font-serif text-2xl font-bold mt-1">
              {receipt ? 'Reservation Confirmed' : 'Order Summary'}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close checkout"
            onClick={onClose}
            className="rounded-none border border-bbc-border px-2.5 py-1.5 text-xs font-bold uppercase hover:border-bbc-black transition-colors"
          >
            <i aria-hidden="true" className="fa-solid fa-xmark" />
          </button>
        </div>

        {!receipt ? (
          <>
            <div className="flex gap-4 border border-bbc-border bg-bbc-lightGray p-3.5 mb-5">
              <div className="w-20 h-20 shrink-0 bg-bbc-black overflow-hidden">
                <LazyImage
                  src={asset.thumbnail_url || ''}
                  alt={asset.title}
                  fallbackSrc="/asset/foggyforest.JPG"
                  eager
                  className="w-full h-full"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-serif text-base font-bold text-bbc-black line-clamp-2">
                  {asset.title}
                </h4>
                <p className="text-xs text-bbc-muted mt-1">
                  by {asset.photographer_name || 'NATBIOS Contributor'}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-bbc-muted">
                    {asset.license_type || 'standard'} license
                  </span>
                  <span className="font-serif text-lg font-bold text-bbc-black">
                    {formatAssetPrice(asset.price_cents)}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-none border-l-4 border-bbc-accent bg-bbc-lightGray p-3.5 text-xs text-bbc-black leading-relaxed mb-5">
              <strong className="uppercase tracking-[0.08em] block mb-1">
                Non-Destructive Demo Checkout
              </strong>
              No real payment or external card charge is processed. Confirming reserves this
              license receipt locally in your NATBIOS account portal.
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-semibold text-red-700 mb-4">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleConfirm()}
                className="rounded-none flex-1 bg-bbc-accent text-bbc-black hover:bg-bbc-black hover:text-white disabled:opacity-60 font-bold uppercase tracking-[0.12em] text-xs py-3.5 px-5 transition-colors"
              >
                {submitting ? 'Reserving…' : 'Confirm Reservation'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-none border border-bbc-border text-bbc-black hover:border-bbc-black font-bold uppercase tracking-[0.12em] text-xs py-3.5 px-5 transition-colors"
              >
                Cancel
              </button>
            </div>
          </>
        ) : (
          <div>
            <div className="rounded-none border border-bbc-border bg-bbc-lightGray p-4 mb-5 space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="uppercase tracking-[0.08em] text-bbc-muted font-bold">
                  Order ID
                </span>
                <span className="font-mono font-semibold text-bbc-black">{receipt.orderId}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="uppercase tracking-[0.08em] text-bbc-muted font-bold">
                  Status
                </span>
                <span className="rounded-none bg-bbc-accent text-bbc-black font-bold uppercase tracking-[0.08em] px-2 py-0.5">
                  {receipt.status}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="uppercase tracking-[0.08em] text-bbc-muted font-bold">
                  License
                </span>
                <span className="uppercase font-semibold">{receipt.licenseType}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="uppercase tracking-[0.08em] text-bbc-muted font-bold">
                  Amount
                </span>
                <span className="font-serif text-base font-bold text-bbc-black">
                  {receipt.amountFormatted}
                </span>
              </div>
            </div>

            <p className="text-xs text-bbc-muted leading-relaxed mb-6">{receipt.message}</p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/account"
                onClick={() => onNavigateAccount?.()}
                className="rounded-none flex-1 text-center bg-bbc-black text-white hover:bg-bbc-accent hover:text-bbc-black font-bold uppercase tracking-[0.12em] text-xs py-3.5 px-5 transition-colors"
              >
                View in My Account
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="rounded-none border border-bbc-border text-bbc-black hover:border-bbc-black font-bold uppercase tracking-[0.12em] text-xs py-3.5 px-5 transition-colors"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutModal;
