import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { formatAssetPrice } from '../../services/galleryService';
import { useGalleryStore } from '../../stores/useGalleryStore';
import { useToastStore } from '../../stores/useToastStore';
import type { GalleryAsset } from '../../types/database';
import { LazyImage } from '../common/LazyImage';

const SAVED_STORAGE_KEY = 'natbios_saved_assets';

function readSavedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

export interface AssetCardProps {
  asset: GalleryAsset;
  index: number;
}

export const AssetCard: React.FC<AssetCardProps> = ({ asset, index }) => {
  const openLightbox = useGalleryStore((s) => s.openLightbox);
  const showToast = useToastStore((s) => s.showToast);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [isSaved, setIsSaved] = useState(() => readSavedIds().has(asset.id));

  const toggleSave = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const ids = readSavedIds();
    const next = !ids.has(asset.id);
    if (next) {
      ids.add(asset.id);
      showToast(`Saved "${asset.title}" to shortlist.`, 'success');
    } else {
      ids.delete(asset.id);
      showToast(`Removed "${asset.title}" from shortlist.`, 'info');
    }
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(Array.from(ids)));
    } catch {
      // ignore storage errors
    }
    setIsSaved(next);
  };

  const hasValidDims =
    typeof asset.width_px === 'number' &&
    asset.width_px > 0 &&
    typeof asset.height_px === 'number' &&
    asset.height_px > 0;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openLightbox(asset);
    }
  };

  return (
    <div className="break-inside-avoid mb-2 sm:mb-5">
      <motion.article
        role="button"
        tabIndex={0}
        aria-label={`View ${asset.title}`}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.24) }}
        whileHover={{ y: -2 }}
        onClick={() => openLightbox(asset)}
        onKeyDown={handleKeyDown}
        className="group relative overflow-hidden rounded-none bg-bbc-lightGray border border-bbc-border cursor-pointer focus:outline-none focus:ring-2 focus:ring-bbc-accent"
      >
        <button
          type="button"
          onClick={toggleSave}
          aria-label={isSaved ? `Remove ${asset.title} from shortlist` : `Save ${asset.title} to shortlist`}
          aria-pressed={isSaved}
          className={`absolute top-2.5 left-2.5 z-20 w-7 h-7 flex items-center justify-center rounded-[4px] border transition-opacity duration-200 ${
            isSaved
              ? 'bg-bbc-accent border-bbc-accent text-bbc-black opacity-100'
              : 'bg-black/65 border-white/25 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-bbc-accent hover:text-bbc-black hover:border-bbc-accent'
          }`}
        >
          <i className={`${isSaved ? 'fa-solid' : 'fa-regular'} fa-heart text-[11px]`} aria-hidden="true" />
        </button>

        {asset.asset_type === 'video' && (
          <span className="rounded-none absolute top-2.5 right-2.5 z-10 bg-black/75 backdrop-blur-sm text-white text-[10px] font-bold tracking-[0.08em] uppercase px-2 py-0.5 inline-flex items-center gap-1">
            <i aria-hidden="true" className="fa-solid fa-play text-[8px] text-bbc-accent" />
            4K VIDEO
          </span>
        )}

        <LazyImage
          src={asset.thumbnail_url || ''}
          alt={asset.title}
          fallbackSrc="/asset/foggyforest.JPG"
          eager={index < 8}
          aspectRatio={hasValidDims ? `${asset.width_px} / ${asset.height_px}` : undefined}
          className={hasValidDims || imgLoaded ? 'w-full' : 'w-full min-h-[200px]'}
          imgClassName="img-zoom"
          onImageLoad={() => setImgLoaded(true)}
        />

        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-3 sm:p-4">
          <h3 className="text-white text-xs sm:text-[13px] font-semibold leading-snug line-clamp-2 mb-1.5">
            {asset.title}
          </h3>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-white/80 truncate">
              {asset.photographer_name || 'NATBIOS Contributor'}
            </span>
            <span className="text-xs font-bold text-bbc-accent shrink-0">
              {formatAssetPrice(asset.price_cents)}
            </span>
          </div>
        </div>
      </motion.article>
    </div>
  );
};

export default AssetCard;
