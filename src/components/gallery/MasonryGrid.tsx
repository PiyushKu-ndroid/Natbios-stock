import React from 'react';
import { useGalleryStore } from '../../stores/useGalleryStore';
import { AssetCard } from './AssetCard';

const SKELETON_HEIGHTS = [
  'h-56',
  'h-72',
  'h-48',
  'h-64',
  'h-60',
  'h-80',
  'h-52',
  'h-[17rem]',
];

export const MasonryGrid: React.FC = () => {
  const assets = useGalleryStore((s) => s.assets);
  const loading = useGalleryStore((s) => s.loading);
  const error = useGalleryStore((s) => s.error);
  const hasMore = useGalleryStore((s) => s.hasMore);
  const activeTag = useGalleryStore((s) => s.activeTag);
  const searchQuery = useGalleryStore((s) => s.searchQuery);
  const fetchAssets = useGalleryStore((s) => s.fetchAssets);
  const setActiveTag = useGalleryStore((s) => s.setActiveTag);
  const setSearchQuery = useGalleryStore((s) => s.setSearchQuery);
  const loadMore = useGalleryStore((s) => s.loadMore);

  const hasActiveFilters = Boolean(activeTag || searchQuery.trim());

  const handleClearFilters = () => {
    if (activeTag) {
      useGalleryStore.setState({ activeTag: null });
    }
    if (searchQuery.trim()) {
      void setSearchQuery('');
    } else {
      void setActiveTag(null);
    }
  };

  return (
    <main className="w-full min-w-0 max-w-[1400px] mx-auto px-4 sm:px-8 pb-20">
      <div
        aria-live="polite"
        className="flex items-center justify-between gap-4 border-b border-bbc-border pb-3 mb-6 text-[11px] font-bold uppercase tracking-[0.12em] text-bbc-muted min-w-0"
      >
        <span className="min-w-0 break-all">
          {loading && assets.length === 0
            ? hasActiveFilters
              ? 'Searching archive…'
              : 'Loading archive…'
            : `${assets.length} ${assets.length === 1 ? 'Asset' : 'Assets'}${
                activeTag ? ` · ${activeTag}` : ''
              }${searchQuery.trim() ? ` · "${searchQuery.trim()}"` : ''}`}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="rounded-none text-bbc-black hover:text-bbc-accentDark underline underline-offset-4 transition-colors"
          >
            Clear filters
          </button>
        )}
      </div>

      {loading && assets.length === 0 && (
        <div
          aria-label="Loading stock assets"
          className="columns-2 md:columns-3 lg:columns-4 gap-2 sm:gap-5"
        >
          {SKELETON_HEIGHTS.map((heightClass, idx) => (
            <div key={idx} className="break-inside-avoid mb-2 sm:mb-5">
              <div
                className={`rounded-none w-full ${heightClass} shimmer border border-bbc-border`}
              />
            </div>
          ))}
        </div>
      )}

      {!loading && error && assets.length === 0 && (
        <div className="rounded-none border border-bbc-border bg-bbc-lightGray px-6 py-12 text-center max-w-lg mx-auto my-8">
          <i
            aria-hidden="true"
            className="fa-solid fa-triangle-exclamation text-2xl text-bbc-black mb-3"
          />
          <h2 className="font-serif text-2xl font-bold text-bbc-black mb-2">
            Unable to Load Archive
          </h2>
          <p className="text-sm text-bbc-muted mb-6">{error}</p>
          <button
            type="button"
            onClick={() => void fetchAssets(true)}
            className="rounded-none bg-bbc-black text-white hover:bg-bbc-accent hover:text-bbc-black font-bold uppercase tracking-[0.1em] text-xs px-6 py-3 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && assets.length === 0 && (
        <div className="rounded-none border border-bbc-border bg-bbc-lightGray px-6 py-14 text-center max-w-lg mx-auto my-8">
          <i
            aria-hidden="true"
            className="fa-regular fa-images text-3xl text-bbc-muted mb-4"
          />
          <h2 className="font-serif text-2xl font-bold text-bbc-black mb-2">
            No results found. Try a different search.
          </h2>
          <p className="text-sm text-bbc-muted mb-6">
            {hasActiveFilters
              ? 'No media matched your active tag or keyword filter.'
              : 'The stock archive currently has no active items to display.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="rounded-none bg-bbc-accent text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.1em] text-xs px-6 py-3 transition-colors"
            >
              Clear filters
            </button>
          )}
          <div className="mt-6 pt-5 border-t border-bbc-border">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-bbc-muted mb-3">
              Popular Categories
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {['wildlife', 'landscape', 'nature', 'aerial', '4k-video'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => void setActiveTag(tag)}
                  className="rounded-none border border-bbc-border bg-white text-bbc-black hover:bg-bbc-black hover:text-white text-[10px] font-bold uppercase tracking-[0.1em] px-3 py-1.5 transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {assets.length > 0 && (
        <div className="columns-2 md:columns-3 lg:columns-4 gap-2 sm:gap-5">
          {assets.map((asset, index) => (
            <AssetCard key={asset.id} asset={asset} index={index} />
          ))}
        </div>
      )}

      {!loading && !error && hasMore && assets.length > 0 && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => void loadMore()}
            className="rounded-none border border-bbc-black bg-white text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.12em] text-xs px-8 py-3.5 transition-colors"
          >
            Load more
          </button>
        </div>
      )}

      {!loading && error && assets.length > 0 && (
        <div
          role="alert"
          className="mt-10 flex flex-col items-center gap-3 text-center"
        >
          <p className="text-xs text-red-700 font-semibold">{error}</p>
          <button
            type="button"
            onClick={() => void loadMore()}
            className="rounded-none border border-bbc-black bg-white text-bbc-black hover:bg-bbc-black hover:text-white font-bold uppercase tracking-[0.12em] text-xs px-8 py-3 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {loading && assets.length > 0 && (
        <div className="mt-10 flex justify-center">
          <span className="rounded-none border border-bbc-border bg-bbc-lightGray text-bbc-muted font-bold uppercase tracking-[0.12em] text-xs px-8 py-3.5">
            Loading more…
          </span>
        </div>
      )}
    </main>
  );
};

export default MasonryGrid;
