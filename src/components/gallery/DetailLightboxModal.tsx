import React, { useEffect, useState } from 'react';
import { formatAssetPrice, formatFileBytes } from '../../services/galleryService';
import { useAuthStore } from '../../stores/useAuthStore';
import { useGalleryStore } from '../../stores/useGalleryStore';
import { LazyImage } from '../common/LazyImage';
import { CheckoutModal } from './CheckoutModal';

export const DetailLightboxModal: React.FC = () => {
  const selectedAsset = useGalleryStore((s) => s.selectedAsset);
  const closeLightbox = useGalleryStore((s) => s.closeLightbox);
  const setActiveTag = useGalleryStore((s) => s.setActiveTag);

  const user = useAuthStore((s) => s.user);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const authModalOpen = useAuthStore((s) => s.authModalOpen);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState<'standard' | 'extended'>('standard');

  useEffect(() => {
    setVideoFailed(false);
    setSelectedLicense(
      selectedAsset?.license_type === 'extended' ? 'extended' : 'standard'
    );
  }, [selectedAsset?.id, selectedAsset?.license_type]);

  useEffect(() => {
    if (!selectedAsset) {
      setCheckoutOpen(false);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !checkoutOpen && !authModalOpen) {
        closeLightbox();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedAsset, checkoutOpen, authModalOpen, closeLightbox]);

  if (!selectedAsset) return null;

  const formattedFileSize = formatFileBytes(selectedAsset.file_size_bytes);
  const dimensions =
    selectedAsset.width_px && selectedAsset.height_px
      ? `${selectedAsset.width_px} × ${selectedAsset.height_px} px`
      : null;
  const camera =
    selectedAsset.camera_make || selectedAsset.camera_model
      ? [selectedAsset.camera_make, selectedAsset.camera_model].filter(Boolean).join(' ')
      : null;
  const duration =
    typeof selectedAsset.duration_secs === 'number' &&
    Number.isFinite(selectedAsset.duration_secs) &&
    selectedAsset.duration_secs > 0
      ? `${selectedAsset.duration_secs}s`
      : null;

  const validTags = Array.isArray(selectedAsset.tags)
    ? selectedAsset.tags.filter(
        (tag): tag is string =>
          typeof tag === 'string' &&
          tag.trim().length > 0 &&
          tag.trim().toLowerCase() !== 'null'
      )
    : [];

  const specs: Array<{ label: string; value: string }> = [
    ...(dimensions ? [{ label: 'Dimensions', value: dimensions }] : []),
    ...(formattedFileSize ? [{ label: 'File Size', value: formattedFileSize }] : []),
    {
      label: 'Media Type',
      value: selectedAsset.asset_type === 'video' ? '4K Video' : 'High-Res Photo',
    },
    ...(camera ? [{ label: 'Camera', value: camera }] : []),
    ...(selectedAsset.focal_length_mm
      ? [{ label: 'Focal Length', value: `${selectedAsset.focal_length_mm}mm` }]
      : []),
    ...(selectedAsset.iso ? [{ label: 'ISO', value: String(selectedAsset.iso) }] : []),
    ...(selectedAsset.aperture
      ? [{ label: 'Aperture', value: `f/${selectedAsset.aperture}` }]
      : []),
    ...(duration ? [{ label: 'Duration', value: duration }] : []),
  ];

  const isFree = selectedAsset.price_cents <= 0;
  const effectivePriceCents = isFree
    ? 0
    : selectedLicense === 'extended' && selectedAsset.license_type !== 'extended'
      ? Math.round(selectedAsset.price_cents * 2)
      : selectedLicense === 'standard' && selectedAsset.license_type === 'extended'
        ? Math.round(selectedAsset.price_cents / 2)
        : selectedAsset.price_cents;

  const checkoutAsset = {
    ...selectedAsset,
    price_cents: effectivePriceCents,
    license_type: isFree ? 'standard' : selectedLicense,
  };

  const ctaLabel = isFree
    ? 'Download Free'
    : `Buy for ${formatAssetPrice(effectivePriceCents)}`;

  const handleBuyClick = () => {
    if (!user) {
      openAuthModal('login');
      return;
    }
    setCheckoutOpen(true);
  };

  const handleTagClick = (tag: string) => {
    closeLightbox();
    void setActiveTag(tag);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[180] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeLightbox();
          }
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-asset-title"
          className="rounded-none bg-white w-full max-w-[980px] max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-[1fr_340px] border border-bbc-border shadow-2xl"
        >
          <div className="relative bg-black min-h-[280px] md:min-h-[480px] flex items-center justify-center overflow-hidden rounded-none">
            {selectedAsset.asset_type === 'video' &&
            !videoFailed &&
            selectedAsset.preview_url ? (
              <video
                key={selectedAsset.id}
                src={selectedAsset.preview_url}
                poster={selectedAsset.thumbnail_url || undefined}
                controls
                autoPlay
                muted
                loop
                playsInline
                controlsList="nodownload"
                onContextMenu={(e) => e.preventDefault()}
                onError={() => setVideoFailed(true)}
                className="w-full h-full max-h-[75vh] object-contain bg-black"
              />
            ) : (
              <>
                <LazyImage
                  src={selectedAsset.preview_url || selectedAsset.thumbnail_url || ''}
                  alt={selectedAsset.title}
                  fallbackSrc="/asset/foggyforest.JPG"
                  eager
                  className="w-full h-full max-h-[75vh] !bg-black"
                  imgClassName="!object-contain max-h-[75vh]"
                />
                {selectedAsset.asset_type === 'video' && (
                  <span className="absolute bottom-3 left-3 z-20 bg-black/80 border border-white/20 text-white text-[10px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 inline-flex items-center gap-1.5">
                    <i className="fa-solid fa-film text-bbc-accent" aria-hidden="true" />
                    4K Video &bull; Re-upload for preview clip
                  </span>
                )}
              </>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(-30deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 48px)',
              }}
            >
              <span className="font-serif font-bold uppercase tracking-[0.25em] text-white/20 text-lg sm:text-2xl -rotate-[30deg] whitespace-nowrap">
                NATBIOS STOCK PREVIEW
              </span>
            </div>
          </div>

          <div className="bg-white p-6 md:p-7 flex flex-col justify-between gap-5 text-bbc-black">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-bbc-border mb-5">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-bbc-muted">
                  Stock Asset Details
                </span>
                <button
                  type="button"
                  aria-label="Close lightbox"
                  onClick={closeLightbox}
                  className="rounded-none inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-bbc-black hover:text-bbc-muted px-2 py-1 border border-bbc-border transition-colors"
                >
                  <i aria-hidden="true" className="fa-solid fa-xmark" />
                  Close
                </button>
              </div>

              <h2
                id="lightbox-asset-title"
                className="font-serif text-2xl font-bold text-bbc-black leading-snug mb-1.5"
              >
                {selectedAsset.title}
              </h2>
              <p className="text-xs text-bbc-muted mb-4">
                by{' '}
                <strong className="text-bbc-black font-semibold">
                  {selectedAsset.photographer_name || 'NATBIOS Contributor'}
                </strong>
              </p>

              {selectedAsset.description && (
                <p className="text-sm text-bbc-muted leading-relaxed mb-5">
                  {selectedAsset.description}
                </p>
              )}

              {validTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {validTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleTagClick(tag)}
                      className="rounded-none border border-bbc-border bg-bbc-lightGray hover:bg-bbc-black hover:text-white hover:border-bbc-black text-bbc-black text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-1 transition-colors"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}

              <dl className="grid grid-cols-2 gap-3 border-y border-bbc-border py-4">
                {specs.map((spec) => (
                  <div key={spec.label}>
                    <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-bbc-muted">
                      {spec.label}
                    </dt>
                    <dd className="text-xs font-semibold text-bbc-black mt-0.5">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="pt-2">
              {!isFree && (
                <div className="grid grid-cols-2 gap-2 mb-4" role="radiogroup" aria-label="License tier">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selectedLicense === 'standard'}
                    onClick={() => setSelectedLicense('standard')}
                    className={`rounded-[4px] border p-2.5 text-left transition-colors ${
                      selectedLicense === 'standard'
                        ? 'border-bbc-black bg-bbc-lightGray'
                        : 'border-bbc-border bg-white hover:border-bbc-black'
                    }`}
                  >
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-bbc-black">
                      Standard
                    </span>
                    <span className="block text-[11px] text-bbc-muted">Web &amp; Social</span>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selectedLicense === 'extended'}
                    onClick={() => setSelectedLicense('extended')}
                    className={`rounded-[4px] border p-2.5 text-left transition-colors ${
                      selectedLicense === 'extended'
                        ? 'border-bbc-black bg-bbc-lightGray'
                        : 'border-bbc-border bg-white hover:border-bbc-black'
                    }`}
                  >
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-bbc-black">
                      Extended (2&times;)
                    </span>
                    <span className="block text-[11px] text-bbc-muted">Broadcast &amp; Print</span>
                  </button>
                </div>
              )}

              <div className="flex items-baseline justify-between mb-4">
                <div>
                  <span className="font-serif text-3xl font-bold text-bbc-black">
                    {formatAssetPrice(effectivePriceCents)}
                  </span>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-bbc-muted mt-0.5">
                    {isFree ? 'free' : selectedLicense} license
                  </span>
                </div>
                <span className="rounded-none bg-bbc-accent text-bbc-black text-[10px] font-bold uppercase tracking-[0.1em] px-2.5 py-1">
                  Instant License
                </span>
              </div>

              <button
                type="button"
                onClick={handleBuyClick}
                className="rounded-none w-full bg-bbc-black text-white hover:bg-bbc-accent hover:text-bbc-black font-bold uppercase tracking-[0.14em] text-xs py-3.5 px-6 transition-colors"
              >
                {ctaLabel}
              </button>
            </div>
          </div>
        </div>
      </div>

      <CheckoutModal
        asset={checkoutAsset}
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onNavigateAccount={() => {
          setCheckoutOpen(false);
          closeLightbox();
        }}
      />
    </>
  );
};

export default DetailLightboxModal;
