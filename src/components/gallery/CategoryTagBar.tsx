import React from 'react';
import { useGalleryStore } from '../../stores/useGalleryStore';

const FALLBACK_CATEGORY_TAGS: string[] = [
  'architecture',
  'aerial',
  'abstract',
  'animals',
  'automotive',
  'business',
  'cityscape',
  'fashion',
  'food',
  'landscape',
  'nature',
  'people',
  'portrait',
  'sports',
  'technology',
  'travel',
  'underwater',
  'vintage',
  'wildlife',
  '4k-video',
];

export const CategoryTagBar: React.FC = () => {
  const tags = useGalleryStore((s) => s.tags);
  const activeTag = useGalleryStore((s) => s.activeTag);
  const setActiveTag = useGalleryStore((s) => s.setActiveTag);

  const tagNames =
    tags.length > 0
      ? tags
          .map((t) => t.name)
          .filter(
            (name) =>
              typeof name === 'string' &&
              name.trim().length > 0 &&
              name.trim().toLowerCase() !== 'all'
          )
          .slice(0, 20)
      : FALLBACK_CATEGORY_TAGS;

  return (
    <nav
      aria-label="Category filters"
      className="w-full min-w-0 max-w-[1400px] mx-auto px-4 sm:px-8 py-6 md:py-7"
    >
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        <button
          type="button"
          aria-pressed={activeTag === null}
          onClick={() => void setActiveTag(null)}
          className={`rounded-none shrink-0 whitespace-nowrap px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] uppercase border transition-colors ${
            activeTag === null
              ? 'bg-bbc-black text-white border-bbc-black'
              : 'bg-white text-bbc-muted border-bbc-border hover:bg-bbc-black hover:text-white hover:border-bbc-black'
          }`}
        >
          ALL
        </button>

        {tagNames.map((tagName) => {
          const isActive = activeTag?.toLowerCase() === tagName.toLowerCase();
          return (
            <button
              key={tagName}
              type="button"
              aria-pressed={isActive}
              onClick={() => void setActiveTag(tagName)}
              className={`rounded-none shrink-0 whitespace-nowrap px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] uppercase border ${
                isActive
                  ? 'bg-bbc-black text-white border-bbc-black'
                  : 'bg-white text-bbc-muted border-bbc-border hover:bg-bbc-black hover:text-white hover:border-bbc-black transition-colors'
              }`}
            >
              {tagName.toUpperCase()}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default CategoryTagBar;
