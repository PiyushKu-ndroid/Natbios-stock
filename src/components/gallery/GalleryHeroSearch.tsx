import React, { useEffect, useState } from 'react';
import { useGalleryStore } from '../../stores/useGalleryStore';

export const GalleryHeroSearch: React.FC = () => {
  const searchQuery = useGalleryStore((s) => s.searchQuery);
  const setSearchQuery = useGalleryStore((s) => s.setSearchQuery);

  const [inputValue, setInputValue] = useState(searchQuery);

  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void setSearchQuery(inputValue.trim());
  };

  const handleClear = () => {
    setInputValue('');
    if (searchQuery !== '') {
      void setSearchQuery('');
    }
  };

  return (
    <header className="w-full min-w-0 max-w-[1400px] mx-auto px-4 sm:px-8 pt-12 pb-8 md:pt-20 md:pb-11 border-b border-bbc-border text-left">
      <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-bbc-muted mb-3">
        NATBIOS Productions / Stock Archive
      </p>
      <h1 className="font-serif font-bold text-4xl sm:text-5xl md:text-7xl leading-[1.08] text-bbc-black mb-8">
        India, in its
        <br />
        <em>wildest detail.</em>
      </h1>

      <form
        role="search"
        onSubmit={handleSubmit}
        className="flex items-stretch max-w-[720px] w-full border border-bbc-border bg-white rounded-none focus-within:border-bbc-accent transition-colors"
      >
        <label htmlFor="gallery-search-input" className="sr-only">
          Search photos and videos
        </label>
        <div className="relative flex-1 min-w-0 flex items-center">
          <i
            aria-hidden="true"
            className="fa-solid fa-magnifying-glass text-bbc-muted text-xs pl-4 pr-2 shrink-0"
          />
          <input
            id="gallery-search-input"
            type="search"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search wildlife, landscapes, aerials, 4K video..."
            autoComplete="off"
            spellCheck={false}
            className="appearance-none rounded-none w-full min-w-0 bg-white px-2 py-3.5 text-sm text-bbc-black placeholder:text-bbc-muted focus:outline-none"
          />
          {inputValue.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="rounded-none px-3 py-2 text-bbc-muted hover:text-bbc-black transition-colors shrink-0"
            >
              <i aria-hidden="true" className="fa-solid fa-xmark text-xs" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="rounded-none bg-bbc-black text-white hover:bg-bbc-accent hover:text-bbc-black font-bold uppercase tracking-[0.1em] text-[11px] px-5 sm:px-7 py-3.5 transition-colors shrink-0"
        >
          Search
        </button>
      </form>
    </header>
  );
};

export default GalleryHeroSearch;
